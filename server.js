const http = require("http");
const fs = require("fs");
const fsp = require("fs/promises");
const path = require("path");
const crypto = require("crypto");
const { spawn } = require("child_process");
const { URL } = require("url");
const {
  SESSION_TTL_MS,
  initStore,
  getCurrentSession,
  getAuthUserByEmail,
  getUserByEmail,
  createUser,
  updateUser,
  getState,
  upsertState,
  createSession,
  deleteSession,
  getConfiguredGoogleClientId
} = require("./lib/store");

const HOST = "127.0.0.1";
const PORT = Number(process.env.PORT || 3000);
const ROOT = __dirname;
const RATE_WINDOW_MS = 1000 * 60 * 10;
const RATE_LIMIT = 40;
const rateBuckets = new Map();
const JAVA_RUNTIME_ROOT = path.join(ROOT, "data", "java-runtime");
const ALLOWED_ORIGINS = new Set([
  `http://${HOST}:${PORT}`,
  `http://localhost:${PORT}`
]);

const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".svg": "image/svg+xml",
  ".ico": "image/x-icon"
};

function applySecurityHeaders(response) {
  response.setHeader("X-Content-Type-Options", "nosniff");
  response.setHeader("X-Frame-Options", "DENY");
  response.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
  response.setHeader("Permissions-Policy", "camera=(), microphone=(), geolocation=()");
  response.setHeader(
    "Content-Security-Policy",
    [
      "default-src 'self'",
      "script-src 'self' https://accounts.google.com",
      "style-src 'self' https://fonts.googleapis.com",
      "font-src 'self' https://fonts.gstatic.com",
      "img-src 'self' data: https://*.googleusercontent.com https://lh3.googleusercontent.com",
      "connect-src 'self' https://www.googleapis.com https://accounts.google.com",
      "frame-src https://accounts.google.com",
      "base-uri 'self'",
      "form-action 'self'",
      "object-src 'none'"
    ].join("; ")
  );
}

function applyCorsHeaders(request, response) {
  const origin = request.headers.origin;
  if (origin && ALLOWED_ORIGINS.has(origin)) {
    response.setHeader("Access-Control-Allow-Origin", origin);
    response.setHeader("Access-Control-Allow-Credentials", "true");
    response.setHeader("Access-Control-Allow-Headers", "Content-Type");
    response.setHeader("Access-Control-Allow-Methods", "GET,POST,PUT,OPTIONS");
    response.setHeader("Vary", "Origin");
  }
}

function getClientIp(request) {
  const forwarded = request.headers["x-forwarded-for"];
  if (typeof forwarded === "string" && forwarded) {
    return forwarded.split(",")[0].trim();
  }
  return request.socket.remoteAddress || "unknown";
}

function isRateLimited(request) {
  const ip = getClientIp(request);
  const now = Date.now();
  const bucket = rateBuckets.get(ip) || { count: 0, resetAt: now + RATE_WINDOW_MS };
  if (bucket.resetAt <= now) {
    bucket.count = 0;
    bucket.resetAt = now + RATE_WINDOW_MS;
  }
  bucket.count += 1;
  rateBuckets.set(ip, bucket);
  return bucket.count > RATE_LIMIT;
}

function validateEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${hash}`;
}

function verifyPassword(password, storedHash) {
  const [salt, hash] = String(storedHash || "").split(":");
  if (!salt || !hash) {
    return false;
  }
  const candidate = crypto.scryptSync(password, salt, 64);
  const expected = Buffer.from(hash, "hex");
  if (candidate.length !== expected.length) {
    return false;
  }
  return crypto.timingSafeEqual(candidate, expected);
}

function sanitizeStatePayload(input) {
  const practiceMastery = input?.practiceMastery && typeof input.practiceMastery === "object"
    ? Object.fromEntries(
      Object.entries(input.practiceMastery).slice(0, 100).map(([lessonId, value]) => [
        String(lessonId).slice(0, 64),
        {
          score: Number.isFinite(Number(value?.score)) ? Math.max(0, Math.min(100, Number(value.score))) : 0,
          quizCorrect: Number.isFinite(Number(value?.quizCorrect)) ? Math.max(0, Number(value.quizCorrect)) : 0,
          quizTotal: Number.isFinite(Number(value?.quizTotal)) ? Math.max(0, Number(value.quizTotal)) : 0,
          output: typeof value?.output === "string" ? value.output.slice(0, 24) : "idle",
          match: typeof value?.match === "string" ? value.match.slice(0, 24) : "idle",
          bug: typeof value?.bug === "string" ? value.bug.slice(0, 24) : "idle",
          challenge: typeof value?.challenge === "string" ? value.challenge.slice(0, 24) : "idle",
          updatedAt: typeof value?.updatedAt === "string" ? value.updatedAt.slice(0, 40) : ""
        }
      ])
    )
    : {};
  const nextState = {
    completedLessons: Array.isArray(input?.completedLessons) ? input.completedLessons.filter((item) => typeof item === "string").slice(0, 100) : [],
    streak: Number.isFinite(Number(input?.streak)) ? Math.max(0, Number(input.streak)) : 0,
    lastStudyDate: typeof input?.lastStudyDate === "string" ? input.lastStudyDate.slice(0, 32) : "",
    activeLessonId: typeof input?.activeLessonId === "string" && input.activeLessonId ? input.activeLessonId.slice(0, 64) : "variables",
    assessmentBestScore: Number.isFinite(Number(input?.assessmentBestScore)) ? Math.max(0, Math.min(100, Number(input.assessmentBestScore))) : 0,
    assessmentCompleted: Boolean(input?.assessmentCompleted),
    practiceMastery
  };
  return nextState;
}

function getCookieMap(request) {
  const header = request.headers.cookie || "";
  return Object.fromEntries(
    header
      .split(";")
      .map((chunk) => chunk.trim())
      .filter(Boolean)
      .map((chunk) => {
        const index = chunk.indexOf("=");
        return [chunk.slice(0, index), decodeURIComponent(chunk.slice(index + 1))];
      })
  );
}

function sendJson(response, statusCode, payload) {
  applySecurityHeaders(response);
  response.writeHead(statusCode, {
    "Content-Type": "application/json; charset=utf-8"
  });
  response.end(JSON.stringify(payload));
}

function sendNoContent(response) {
  applySecurityHeaders(response);
  response.writeHead(204);
  response.end();
}

function sendError(response, statusCode, message) {
  sendJson(response, statusCode, { error: message });
}

function setSessionCookie(response, token) {
  const cookie = [
    `session_id=${encodeURIComponent(token)}`,
    "HttpOnly",
    "Path=/",
    "SameSite=Lax",
    `Max-Age=${Math.floor(SESSION_TTL_MS / 1000)}`
  ].join("; ");
  response.setHeader("Set-Cookie", cookie);
}

function clearSessionCookie(response) {
  response.setHeader("Set-Cookie", "session_id=; HttpOnly; Path=/; SameSite=Lax; Max-Age=0");
}

function fileExists(filePath) {
  try {
    return fs.existsSync(filePath);
  } catch {
    return false;
  }
}

function findJavaTool(toolName) {
  const suffix = process.platform === "win32" ? ".exe" : "";
  const candidates = [];
  if (process.env.JAVA_HOME) {
    candidates.push(path.join(process.env.JAVA_HOME, "bin", `${toolName}${suffix}`));
  }
  const userProfile = process.env.USERPROFILE || process.env.HOME || "";
  if (userProfile) {
    const jdksDir = path.join(userProfile, ".jdks");
    if (fileExists(jdksDir)) {
      for (const entry of fs.readdirSync(jdksDir, { withFileTypes: true })) {
        if (entry.isDirectory()) {
          candidates.push(path.join(jdksDir, entry.name, "bin", `${toolName}${suffix}`));
        }
      }
    }
  }
  candidates.push(
    path.join("C:\\Program Files\\JetBrains\\IntelliJ IDEA Community Edition 2022.3.2\\jbr\\bin", `${toolName}${suffix}`),
    path.join("C:\\Program Files\\Java", "jdk", "bin", `${toolName}${suffix}`),
    path.join("C:\\Program Files (x86)\\Java", "jdk", "bin", `${toolName}${suffix}`)
  );
  return candidates.find(fileExists) || null;
}

const JAVAC_PATH = findJavaTool("javac");
const JAVA_PATH = findJavaTool("java") || "java";

async function readJsonBody(request) {
  const chunks = [];
  for await (const chunk of request) {
    chunks.push(chunk);
  }
  const raw = Buffer.concat(chunks).toString("utf8");
  return raw ? JSON.parse(raw) : {};
}

function runProcess(command, args, options = {}) {
  return new Promise((resolve) => {
    const child = spawn(command, args, {
      cwd: options.cwd,
      windowsHide: true
    });
    let stdout = "";
    let stderr = "";
    let timedOut = false;
    const limit = options.limit || 12000;
    const timeoutMs = options.timeoutMs || 8000;

    const trim = (value) => value.slice(0, limit);
    const timer = setTimeout(() => {
      timedOut = true;
      child.kill();
    }, timeoutMs);

    child.stdout.on("data", (chunk) => {
      stdout = trim(stdout + chunk.toString("utf8"));
    });
    child.stderr.on("data", (chunk) => {
      stderr = trim(stderr + chunk.toString("utf8"));
    });
    child.on("error", (error) => {
      clearTimeout(timer);
      resolve({ ok: false, code: -1, stdout, stderr: trim(`${stderr}\n${error.message}`.trim()), timedOut });
    });
    child.on("close", (code) => {
      clearTimeout(timer);
      resolve({ ok: !timedOut && code === 0, code: code ?? -1, stdout, stderr, timedOut });
    });
  });
}

async function executeJavaCode(code) {
  if (!JAVAC_PATH) {
    return {
      ok: false,
      stage: "setup",
      stdout: "",
      stderr: "Java compiler is not configured on this machine yet. Install a JDK or set JAVA_HOME to enable real code execution."
    };
  }

  const normalizedCode = String(code || "").replace(/\r\n/g, "\n");
  if (!normalizedCode.trim()) {
    return {
      ok: false,
      stage: "validation",
      stdout: "",
      stderr: "Add some Java code before running it."
    };
  }
  if (normalizedCode.length > 20000) {
    return {
      ok: false,
      stage: "validation",
      stdout: "",
      stderr: "This code block is too large to run in the built-in workspace."
    };
  }

  const classMatch = normalizedCode.match(/public\s+class\s+([A-Za-z_][A-Za-z0-9_]*)/);
  if (!classMatch) {
    return {
      ok: false,
      stage: "validation",
      stdout: "",
      stderr: "Your code needs one public class so Java knows which file to compile."
    };
  }

  const className = classMatch[1];
  const runId = `${Date.now()}-${crypto.randomBytes(4).toString("hex")}`;
  const runDir = path.join(JAVA_RUNTIME_ROOT, runId);
  const sourcePath = path.join(runDir, `${className}.java`);

  await fsp.mkdir(runDir, { recursive: true });
  await fsp.writeFile(sourcePath, normalizedCode, "utf8");

  try {
    const compile = await runProcess(JAVAC_PATH, [sourcePath], { cwd: runDir, timeoutMs: 10000 });
    if (!compile.ok) {
      return {
        ok: false,
        stage: "compile",
        stdout: compile.stdout,
        stderr: compile.timedOut ? "Compilation timed out. Check for very large or stuck code." : compile.stderr || "Compilation failed."
      };
    }

    const runtime = await runProcess(JAVA_PATH, ["-cp", runDir, className], { cwd: runDir, timeoutMs: 6000 });
    return {
      ok: runtime.ok,
      stage: runtime.ok ? "run" : "runtime",
      stdout: runtime.stdout,
      stderr: runtime.timedOut ? "Program timed out. Check for an infinite loop or code waiting for input." : runtime.stderr
    };
  } finally {
    await fsp.rm(runDir, { recursive: true, force: true }).catch(() => {});
  }
}

function decodeJwtSection(section) {
  const normalized = section.replace(/-/g, "+").replace(/_/g, "/");
  return JSON.parse(Buffer.from(normalized, "base64").toString("utf8"));
}

async function verifyGoogleCredential(credential) {
  const [headerSegment, payloadSegment, signatureSegment] = String(credential || "").split(".");
  if (!headerSegment || !payloadSegment || !signatureSegment) {
    throw new Error("Invalid Google credential.");
  }

  const header = decodeJwtSection(headerSegment);
  const payload = decodeJwtSection(payloadSegment);
  const clientId = getConfiguredGoogleClientId();

  if (!clientId) {
    throw new Error("Google client ID is not configured on the server.");
  }
  if (payload.aud !== clientId) {
    throw new Error("Google token audience does not match this app.");
  }
  if (!["accounts.google.com", "https://accounts.google.com"].includes(payload.iss)) {
    throw new Error("Google token issuer is invalid.");
  }
  if (!payload.exp || Number(payload.exp) * 1000 < Date.now()) {
    throw new Error("Google token has expired.");
  }

  const certsResponse = await fetch("https://www.googleapis.com/oauth2/v3/certs");
  if (!certsResponse.ok) {
    throw new Error("Could not fetch Google signing keys.");
  }
  const certsPayload = await certsResponse.json();
  const jwk = (certsPayload.keys || []).find((key) => key.kid === header.kid);
  if (!jwk) {
    throw new Error("Matching Google signing key was not found.");
  }

  const verifier = crypto.createVerify("RSA-SHA256");
  verifier.update(`${headerSegment}.${payloadSegment}`);
  verifier.end();
  const publicKey = crypto.createPublicKey({ key: jwk, format: "jwk" });
  const validSignature = verifier.verify(publicKey, Buffer.from(signatureSegment, "base64url"));
  if (!validSignature) {
    throw new Error("Google token signature is invalid.");
  }

  return {
    email: payload.email || "",
    name: payload.name || payload.given_name || "Student",
    picture: payload.picture || "",
    provider: "google"
  };
}

async function handleSession(request, response) {
  const cookies = getCookieMap(request);
  const session = await getCurrentSession(cookies.session_id);
  if (!session.user) {
    return sendError(response, 401, "Not signed in.");
  }
  return sendJson(response, 200, { user: session.user, state: session.state });
}

async function handleEmailAuth(request, response) {
  const body = await readJsonBody(request);
  const name = String(body.name || "").trim();
  const email = String(body.email || "").trim().toLowerCase();
  const password = String(body.password || "");

  if (!name || !email || !password) {
    return sendError(response, 400, "Name, email, and password are required.");
  }
  if (name.length > 80) {
    return sendError(response, 400, "Name is too long.");
  }
  if (!validateEmail(email)) {
    return sendError(response, 400, "Please enter a valid email address.");
  }
  if (password.length < 6) {
    return sendError(response, 400, "Password must be at least 6 characters.");
  }

  let user = await getAuthUserByEmail(email);
  if (!user) {
    user = await createUser({
      name,
      email,
      picture: "",
      provider: "email",
      passwordHash: hashPassword(password)
    });
  } else {
    if (user.provider === "google" && !user.passwordHash) {
      return sendError(response, 400, "This account uses Google sign-in. Please continue with Google.");
    }

    const hasPassword = Boolean(user.passwordHash);
    if (hasPassword && !verifyPassword(password, user.passwordHash)) {
      return sendError(response, 401, "Incorrect email or password.");
    }

    user = await updateUser({
      ...user,
      name,
      provider: "email",
      passwordHash: hasPassword ? user.passwordHash : hashPassword(password)
    });
  }

  const state = await upsertState(user.id, await getState(user.id));
  const sessionToken = await createSession(user.id);
  setSessionCookie(response, sessionToken);
  return sendJson(response, 200, { user, state });
}

async function handleGoogleAuth(request, response) {
  const body = await readJsonBody(request);
  const credential = String(body.credential || "");
  if (!credential) {
    return sendError(response, 400, "Google credential is required.");
  }

  let googleUser;
  try {
    googleUser = await verifyGoogleCredential(credential);
  } catch (error) {
    return sendError(response, 401, error.message);
  }

  let user = await getUserByEmail(googleUser.email);
  if (!user) {
    user = await createUser(googleUser);
  } else {
    user = await updateUser({ ...user, ...googleUser, provider: "google" });
  }

  const state = await upsertState(user.id, await getState(user.id));
  const sessionToken = await createSession(user.id);
  setSessionCookie(response, sessionToken);
  return sendJson(response, 200, { user, state });
}

async function handleStateGet(request, response) {
  const cookies = getCookieMap(request);
  const session = await getCurrentSession(cookies.session_id);
  if (!session.user) {
    return sendError(response, 401, "Not signed in.");
  }
  return sendJson(response, 200, { state: session.state });
}

async function handleStatePut(request, response) {
  const cookies = getCookieMap(request);
  const session = await getCurrentSession(cookies.session_id);
  if (!session.user) {
    return sendError(response, 401, "Not signed in.");
  }

  const body = await readJsonBody(request);
  const nextState = body.state;
  if (!nextState || typeof nextState !== "object") {
    return sendError(response, 400, "A state payload is required.");
  }

  const state = await upsertState(session.user.id, sanitizeStatePayload(nextState));
  return sendJson(response, 200, { state });
}

async function handleRunJava(request, response) {
  const cookies = getCookieMap(request);
  const session = await getCurrentSession(cookies.session_id);
  if (!session.user) {
    return sendError(response, 401, "Not signed in.");
  }

  const body = await readJsonBody(request);
  const code = typeof body.code === "string" ? body.code : "";
  const result = await executeJavaCode(code);
  const statusCode = result.ok ? 200 : result.stage === "setup" ? 503 : 200;
  return sendJson(response, statusCode, result);
}

async function handleLogout(request, response) {
  const cookies = getCookieMap(request);
  if (cookies.session_id) {
    await deleteSession(cookies.session_id);
  }
  clearSessionCookie(response);
  return sendNoContent(response);
}

function isSafeFilePath(filePath) {
  return filePath.startsWith(ROOT) && !path.relative(ROOT, filePath).startsWith("..");
}

async function serveStatic(request, response, pathname) {
  const requestedPath = pathname === "/" ? "/index.html" : pathname;
  const filePath = path.join(ROOT, requestedPath);
  if (!isSafeFilePath(filePath)) {
    return sendError(response, 403, "Forbidden.");
  }

  let stats;
  try {
    stats = await fsp.stat(filePath);
  } catch {
    return sendError(response, 404, "Not found.");
  }

  if (stats.isDirectory()) {
    return serveStatic(request, response, path.join(requestedPath, "index.html"));
  }

  const extension = path.extname(filePath).toLowerCase();
  const mimeType = MIME_TYPES[extension] || "application/octet-stream";
  applySecurityHeaders(response);
  response.writeHead(200, {
    "Content-Type": mimeType,
    "Cache-Control": "no-store, no-cache, must-revalidate, max-age=0",
    Pragma: "no-cache",
    Expires: "0"
  });
  fs.createReadStream(filePath).pipe(response);
}

async function handleRequest(request, response) {
  applyCorsHeaders(request, response);
  const url = new URL(request.url, `http://${request.headers.host}`);

  try {
    if (request.method === "OPTIONS") {
      applySecurityHeaders(response);
      response.writeHead(204);
      response.end();
      return;
    }
    if (request.method === "GET" && url.pathname === "/health") {
      return sendJson(response, 200, { ok: true, service: "java-journey", database: "sqlite" });
    }
    if (url.pathname.startsWith("/api/auth/") && isRateLimited(request)) {
      return sendError(response, 429, "Too many authentication attempts. Please try again later.");
    }
    if (request.method === "GET" && url.pathname === "/api/session") {
      return await handleSession(request, response);
    }
    if (request.method === "POST" && url.pathname === "/api/auth/email") {
      return await handleEmailAuth(request, response);
    }
    if (request.method === "POST" && url.pathname === "/api/auth/google") {
      return await handleGoogleAuth(request, response);
    }
    if (request.method === "POST" && url.pathname === "/api/logout") {
      return await handleLogout(request, response);
    }
    if (request.method === "GET" && url.pathname === "/api/state") {
      return await handleStateGet(request, response);
    }
    if (request.method === "PUT" && url.pathname === "/api/state") {
      return await handleStatePut(request, response);
    }
    if (request.method === "POST" && url.pathname === "/api/run-java") {
      return await handleRunJava(request, response);
    }

    return await serveStatic(request, response, url.pathname);
  } catch (error) {
    console.error(error);
    return sendError(response, 500, "Server error.");
  }
}

async function start() {
  await initStore();
  const server = http.createServer((request, response) => {
    handleRequest(request, response);
  });

  return new Promise((resolve) => {
    server.listen(PORT, HOST, () => {
      console.log(`Java Journey server running at http://${HOST}:${PORT}`);
      resolve(server);
    });
  });
}

if (require.main === module) {
  start();
}

module.exports = {
  start,
  handleRequest
};
