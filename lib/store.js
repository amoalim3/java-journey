const fs = require("fs");
const fsp = require("fs/promises");
const path = require("path");
const crypto = require("crypto");
const { initDb, run, get, all } = require("./db");

const ROOT = path.join(__dirname, "..");
const LEGACY_JSON_PATH = path.join(ROOT, "data", "app-db.json");
const SESSION_TTL_MS = 1000 * 60 * 60 * 24 * 7;

function getDefaultState() {
  return {
    completedLessons: [],
    streak: 0,
    lastStudyDate: "",
    activeLessonId: "variables",
    assessmentBestScore: 0,
    assessmentCompleted: false,
    practiceMastery: {}
  };
}

function normalizeState(state) {
  return {
    ...getDefaultState(),
    ...(state || {}),
    completedLessons: Array.isArray(state?.completedLessons) ? state.completedLessons : [],
    practiceMastery: state?.practiceMastery && typeof state.practiceMastery === "object" ? state.practiceMastery : {}
  };
}

function mapUserRow(row) {
  if (!row) {
    return null;
  }
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    picture: row.picture || "",
    provider: row.provider,
    createdAt: row.created_at,
    lastLoginAt: row.last_login_at
  };
}

function mapAuthUserRow(row) {
  if (!row) {
    return null;
  }
  return {
    ...mapUserRow(row),
    passwordHash: row.password_hash || ""
  };
}

function mapStateRow(row) {
  if (!row) {
    return getDefaultState();
  }
  let completedLessons = [];
  let practiceMastery = {};
  try {
    completedLessons = JSON.parse(row.completed_lessons || "[]");
  } catch {
    completedLessons = [];
  }
  try {
    practiceMastery = JSON.parse(row.practice_mastery_json || "{}");
  } catch {
    practiceMastery = {};
  }
  return normalizeState({
    completedLessons,
    streak: Number(row.streak || 0),
    lastStudyDate: row.last_study_date || "",
    activeLessonId: row.active_lesson_id || "variables",
    assessmentBestScore: Number(row.assessment_best_score || 0),
    assessmentCompleted: Boolean(row.assessment_completed),
    practiceMastery
  });
}

async function createSchema() {
  await run(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      picture TEXT NOT NULL DEFAULT '',
      provider TEXT NOT NULL,
      password_hash TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL,
      last_login_at TEXT NOT NULL
    )
  `);
  await run(`
    CREATE TABLE IF NOT EXISTS states (
      user_id TEXT PRIMARY KEY,
      completed_lessons TEXT NOT NULL,
      streak INTEGER NOT NULL DEFAULT 0,
      last_study_date TEXT NOT NULL DEFAULT '',
      active_lesson_id TEXT NOT NULL DEFAULT 'variables',
      assessment_best_score INTEGER NOT NULL DEFAULT 0,
      assessment_completed INTEGER NOT NULL DEFAULT 0,
      practice_mastery_json TEXT NOT NULL DEFAULT '{}',
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    )
  `);
  await run(`
    CREATE TABLE IF NOT EXISTS sessions (
      token TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      expires_at INTEGER NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    )
  `);
}

async function ensureUserColumns() {
  const columns = await all("PRAGMA table_info(users)");
  const names = new Set(columns.map((column) => column.name));
  if (!names.has("password_hash")) {
    await run("ALTER TABLE users ADD COLUMN password_hash TEXT NOT NULL DEFAULT ''");
  }
}

async function ensureStateColumns() {
  const columns = await all("PRAGMA table_info(states)");
  const names = new Set(columns.map((column) => column.name));
  if (!names.has("assessment_best_score")) {
    await run("ALTER TABLE states ADD COLUMN assessment_best_score INTEGER NOT NULL DEFAULT 0");
  }
  if (!names.has("assessment_completed")) {
    await run("ALTER TABLE states ADD COLUMN assessment_completed INTEGER NOT NULL DEFAULT 0");
  }
  if (!names.has("practice_mastery_json")) {
    await run("ALTER TABLE states ADD COLUMN practice_mastery_json TEXT NOT NULL DEFAULT '{}'");
  }
}

async function migrateLegacyJsonIfNeeded() {
  let legacyExists = false;
  try {
    await fsp.access(LEGACY_JSON_PATH);
    legacyExists = true;
  } catch {
    legacyExists = false;
  }
  if (!legacyExists) {
    return;
  }

  const countRow = await get("SELECT COUNT(*) AS count FROM users");
  if ((countRow?.count || 0) > 0) {
    return;
  }

  const raw = await fsp.readFile(LEGACY_JSON_PATH, "utf8");
  let legacy;
  try {
    legacy = JSON.parse(raw);
  } catch {
    legacy = { users: [], states: {}, sessions: {} };
  }

  for (const user of legacy.users || []) {
    await run(
      `INSERT OR REPLACE INTO users (id, name, email, picture, provider, created_at, last_login_at)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        user.id,
        user.name || "Student",
        (user.email || "").toLowerCase(),
        user.picture || "",
        user.provider || "email",
        user.createdAt || new Date().toISOString(),
        user.lastLoginAt || new Date().toISOString()
      ]
    );
  }

  for (const [userId, state] of Object.entries(legacy.states || {})) {
    await upsertState(userId, state);
  }

  for (const [token, session] of Object.entries(legacy.sessions || {})) {
    if (session?.userId && session?.expiresAt) {
      await run(
        "INSERT OR REPLACE INTO sessions (token, user_id, expires_at) VALUES (?, ?, ?)",
        [token, session.userId, Number(session.expiresAt)]
      );
    }
  }
}

async function initStore() {
  await initDb();
  await createSchema();
  await ensureUserColumns();
  await ensureStateColumns();
  await migrateLegacyJsonIfNeeded();
}

async function getUserByEmail(email) {
  const row = await get("SELECT * FROM users WHERE email = ?", [email.toLowerCase()]);
  return mapUserRow(row);
}

async function getAuthUserByEmail(email) {
  const row = await get("SELECT * FROM users WHERE email = ?", [email.toLowerCase()]);
  return mapAuthUserRow(row);
}

async function getUserById(userId) {
  const row = await get("SELECT * FROM users WHERE id = ?", [userId]);
  return mapUserRow(row);
}

async function createUser(user) {
  const nextUser = {
    id: crypto.randomUUID(),
    name: user.name || "Student",
    email: (user.email || "").toLowerCase(),
    picture: user.picture || "",
    provider: user.provider || "email",
    passwordHash: user.passwordHash || "",
    createdAt: new Date().toISOString(),
    lastLoginAt: new Date().toISOString()
  };
  await run(
    `INSERT INTO users (id, name, email, picture, provider, password_hash, created_at, last_login_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      nextUser.id,
      nextUser.name,
      nextUser.email,
      nextUser.picture,
      nextUser.provider,
      nextUser.passwordHash,
      nextUser.createdAt,
      nextUser.lastLoginAt
    ]
  );
  return mapUserRow({
    id: nextUser.id,
    name: nextUser.name,
    email: nextUser.email,
    picture: nextUser.picture,
    provider: nextUser.provider,
    created_at: nextUser.createdAt,
    last_login_at: nextUser.lastLoginAt
  });
}

async function updateUser(user) {
  const nextUser = {
    ...user,
    email: (user.email || "").toLowerCase(),
    picture: user.picture || "",
    passwordHash: user.passwordHash || "",
    lastLoginAt: new Date().toISOString()
  };
  await run(
    `UPDATE users
     SET name = ?, email = ?, picture = ?, provider = ?, password_hash = ?, last_login_at = ?
     WHERE id = ?`,
    [
      nextUser.name,
      nextUser.email,
      nextUser.picture,
      nextUser.provider,
      nextUser.passwordHash,
      nextUser.lastLoginAt,
      nextUser.id
    ]
  );
  return mapUserRow({
    id: nextUser.id,
    name: nextUser.name,
    email: nextUser.email,
    picture: nextUser.picture,
    provider: nextUser.provider,
    created_at: nextUser.createdAt,
    last_login_at: nextUser.lastLoginAt
  });
}

async function getState(userId) {
  const row = await get("SELECT * FROM states WHERE user_id = ?", [userId]);
  return mapStateRow(row);
}

async function upsertState(userId, state) {
  const nextState = normalizeState(state);
  await run(
    `INSERT INTO states (user_id, completed_lessons, streak, last_study_date, active_lesson_id, assessment_best_score, assessment_completed, practice_mastery_json)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)
     ON CONFLICT(user_id) DO UPDATE SET
       completed_lessons = excluded.completed_lessons,
       streak = excluded.streak,
       last_study_date = excluded.last_study_date,
       active_lesson_id = excluded.active_lesson_id,
       assessment_best_score = excluded.assessment_best_score,
       assessment_completed = excluded.assessment_completed,
       practice_mastery_json = excluded.practice_mastery_json`,
    [
      userId,
      JSON.stringify(nextState.completedLessons),
      nextState.streak,
      nextState.lastStudyDate,
      nextState.activeLessonId,
      Number(nextState.assessmentBestScore || 0),
      nextState.assessmentCompleted ? 1 : 0,
      JSON.stringify(nextState.practiceMastery || {})
    ]
  );
  return nextState;
}

async function pruneSessions() {
  await run("DELETE FROM sessions WHERE expires_at <= ?", [Date.now()]);
}

async function createSession(userId) {
  const token = crypto.randomBytes(32).toString("hex");
  await run(
    "INSERT INTO sessions (token, user_id, expires_at) VALUES (?, ?, ?)",
    [token, userId, Date.now() + SESSION_TTL_MS]
  );
  return token;
}

async function getSessionByToken(token) {
  const row = await get("SELECT * FROM sessions WHERE token = ?", [token]);
  return row
    ? { token: row.token, userId: row.user_id, expiresAt: Number(row.expires_at) }
    : null;
}

async function deleteSession(token) {
  await run("DELETE FROM sessions WHERE token = ?", [token]);
}

async function getCurrentSession(token) {
  await pruneSessions();
  if (!token) {
    return { user: null, state: getDefaultState(), token: null };
  }

  const session = await getSessionByToken(token);
  if (!session || session.expiresAt <= Date.now()) {
    await deleteSession(token);
    return { user: null, state: getDefaultState(), token: null };
  }

  const user = await getUserById(session.userId);
  if (!user) {
    await deleteSession(token);
    return { user: null, state: getDefaultState(), token: null };
  }

  const state = await getState(user.id);
  return { user, state, token };
}

function getConfiguredGoogleClientId() {
  try {
    const configSource = fs.readFileSync(path.join(ROOT, "config.js"), "utf8");
    const match = configSource.match(/googleClientId:\s*"([^"]*)"/);
    return match ? match[1] : "";
  } catch {
    return "";
  }
}

module.exports = {
  SESSION_TTL_MS,
  getDefaultState,
  initStore,
  getUserByEmail,
  getAuthUserByEmail,
  getUserById,
  createUser,
  updateUser,
  getState,
  upsertState,
  pruneSessions,
  createSession,
  deleteSession,
  getCurrentSession,
  getConfiguredGoogleClientId
};
