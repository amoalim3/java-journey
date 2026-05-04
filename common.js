window.JavaJourney = (() => {
  const lessons = window.lessons || [];
  const config = window.JavaJourneyConfig || {};
  const isLocalhost = ["localhost", "127.0.0.1"].includes(window.location.hostname);
  const apiBaseUrl = (config.apiBaseUrl || "").replace(/\/$/, "");

  const defaults = {
    completedLessons: [],
    streak: 0,
    lastStudyDate: "",
    activeLessonId: lessons[0]?.id || "",
    assessmentBestScore: 0,
    assessmentCompleted: false,
    practiceMastery: {}
  };

  let cachedUser = null;
  let cachedState = { ...defaults };
  let sessionBootstrapped = false;

  async function clearLocalDevCaches() {
    try {
      if ("serviceWorker" in navigator) {
        const registrations = await navigator.serviceWorker.getRegistrations();
        await Promise.all(registrations.map((registration) => registration.unregister()));
      }
    } catch {
      // Ignore service worker cleanup failures in development.
    }

    try {
      if ("caches" in window) {
        const names = await window.caches.keys();
        await Promise.all(names.map((name) => window.caches.delete(name)));
      }
    } catch {
      // Ignore cache cleanup failures in development.
    }
  }

  if ("serviceWorker" in navigator && window.location.protocol.startsWith("http")) {
    if (isLocalhost) {
      clearLocalDevCaches();
    } else {
      window.addEventListener("load", () => {
        navigator.serviceWorker.register("sw.js").catch(() => {
          // Ignore offline cache registration failures in development.
        });
      });
    }
  }

  async function api(path, options = {}) {
    const response = await window.fetch(`${apiBaseUrl}${path}`, {
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
        ...(options.headers || {})
      },
      ...options
    });

    if (response.status === 204) {
      return null;
    }

    let payload = null;
    try {
      payload = await response.json();
    } catch {
      payload = null;
    }

    if (!response.ok) {
      const message = payload?.error || `Request failed with status ${response.status}`;
      throw new Error(message);
    }

    return payload;
  }

  function normalizeState(state) {
    return {
      ...defaults,
      ...(state || {}),
      completedLessons: Array.isArray(state?.completedLessons) ? state.completedLessons : defaults.completedLessons,
      practiceMastery: state?.practiceMastery && typeof state.practiceMastery === "object" ? state.practiceMastery : {}
    };
  }

  async function bootstrapSession() {
    if (sessionBootstrapped) {
      return { user: cachedUser, state: loadState() };
    }

    try {
      const payload = await api("/api/session", { method: "GET" });
      cachedUser = payload?.user || null;
      cachedState = normalizeState(payload?.state);
    } catch {
      cachedUser = null;
      cachedState = { ...defaults };
    }

    sessionBootstrapped = true;
    return { user: cachedUser, state: loadState() };
  }

  function loadState() {
    return { ...cachedState };
  }

  async function saveState(nextState) {
    const payload = await api("/api/state", {
      method: "PUT",
      body: JSON.stringify({ state: normalizeState(nextState) })
    });
    cachedState = normalizeState(payload?.state);
    return loadState();
  }

  function getUser() {
    return cachedUser ? { ...cachedUser } : null;
  }

  async function signIn(user) {
    const payload = await api("/api/auth/email", {
      method: "POST",
      body: JSON.stringify(user)
    });
    cachedUser = payload?.user || null;
    cachedState = normalizeState(payload?.state);
    sessionBootstrapped = true;
    return getUser();
  }

  async function signInWithGoogleCredential(credential) {
    const payload = await api("/api/auth/google", {
      method: "POST",
      body: JSON.stringify({ credential })
    });
    cachedUser = payload?.user || null;
    cachedState = normalizeState(payload?.state);
    sessionBootstrapped = true;
    return getUser();
  }

  async function signOut() {
    if (window.google?.accounts?.id) {
      window.google.accounts.id.disableAutoSelect();
    }
    try {
      await api("/api/logout", { method: "POST" });
    } catch {
      // Keep the client usable even if logout fails server-side.
    }
    cachedUser = null;
    cachedState = { ...defaults };
    sessionBootstrapped = true;
  }

  function requireAuth() {
    if (!cachedUser) {
      window.location.href = "index.html";
      return false;
    }
    return true;
  }

  function getLessonById(id) {
    return lessons.find((lesson) => lesson.id === id) || lessons[0];
  }

  function isUnlocked(state, lessonId) {
    const index = lessons.findIndex((lesson) => lesson.id === lessonId);
    return index <= 0 || state.completedLessons.includes(lessons[index - 1].id);
  }

  function getUnlockedCount(state) {
    return lessons.filter((lesson) => isUnlocked(state, lesson.id)).length;
  }

  function getProgress(state) {
    return Math.round((state.completedLessons.length / lessons.length) * 100);
  }

  async function setActiveLessonId(lessonId) {
    const state = loadState();
    state.activeLessonId = lessonId;
    return saveState(state);
  }

  async function markLessonComplete(lessonId) {
    const state = loadState();
    if (!state.completedLessons.includes(lessonId)) {
      state.completedLessons.push(lessonId);
    }
    return saveState(state);
  }

  async function logDailyStudy() {
    const state = loadState();
    const today = new Date().toISOString().slice(0, 10);
    if (state.lastStudyDate !== today) {
      state.streak += 1;
      state.lastStudyDate = today;
    }
    return saveState(state);
  }

  function getActiveLessonFromUrl() {
    const params = new URLSearchParams(window.location.search);
    const requested = params.get("lesson");
    return getLessonById(requested || cachedState.activeLessonId);
  }

  function lessonHref(page, lessonId) {
    return `${page}?lesson=${encodeURIComponent(lessonId)}`;
  }

  function isAssessmentUnlocked(state) {
    return normalizeState(state).completedLessons.length >= lessons.length;
  }

  async function saveAssessmentResult(scorePercent) {
    const state = loadState();
    state.assessmentBestScore = Math.max(Number(state.assessmentBestScore || 0), Math.round(scorePercent));
    state.assessmentCompleted = true;
    return saveState(state);
  }

  async function savePracticeMastery(lessonId, mastery) {
    const state = loadState();
    state.practiceMastery = {
      ...(state.practiceMastery || {}),
      [lessonId]: {
        ...(state.practiceMastery?.[lessonId] || {}),
        ...(mastery || {}),
        updatedAt: new Date().toISOString()
      }
    };
    return saveState(state);
  }

  function getTopicMastery(state, lessonId) {
    return Math.max(0, Math.min(100, Number(normalizeState(state).practiceMastery?.[lessonId]?.score || 0)));
  }

  function getMasterySummary(state) {
    const normalized = normalizeState(state);
    const entries = lessons.map((lesson) => ({
      id: lesson.id,
      title: lesson.title,
      score: getTopicMastery(normalized, lesson.id)
    }));
    const attempted = entries.filter((entry) => entry.score > 0);
    const strongest = attempted.length ? attempted.reduce((best, entry) => entry.score > best.score ? entry : best, attempted[0]) : null;
    const weakest = attempted.length ? attempted.reduce((best, entry) => entry.score < best.score ? entry : best, attempted[0]) : null;
    return {
      strongest,
      weakest,
      attemptedCount: attempted.length,
      average: attempted.length ? Math.round(attempted.reduce((sum, entry) => sum + entry.score, 0) / attempted.length) : 0
    };
  }

  async function runJavaCode(code) {
    return api("/api/run-java", {
      method: "POST",
      body: JSON.stringify({ code })
    });
  }

  function getGoogleClientId() {
    return config.googleClientId || "";
  }

  function getAppConfig() {
    return { ...config };
  }

  function syncLessonNav(lessonId) {
    document.querySelectorAll('a[href="lessons.html"]').forEach((node) => {
      node.href = lessonHref("lessons.html", lessonId);
    });
    document.querySelectorAll('a[href="practice.html"]').forEach((node) => {
      node.href = lessonHref("practice.html", lessonId);
    });
    document.querySelectorAll('a[href="projects.html"]').forEach((node) => {
      node.href = lessonHref("projects.html", lessonId);
    });
    document.querySelectorAll('a[href="assessment.html"]').forEach((node) => {
      node.href = "assessment.html";
    });
  }

  function initTopbarAccount() {
    const user = getUser();
    const greeting = document.getElementById("user-greeting");
    const accountGroup = document.querySelector(".topbar-account-group");
    if (accountGroup) {
      const userLabel = accountGroup.querySelector(".topbar-account-user");
      if (userLabel) {
        userLabel.remove();
      }
    }
    if (greeting) {
      greeting.textContent = "Profile";
      if ("href" in greeting) {
        greeting.href = "profile.html";
      }
      greeting.setAttribute("aria-label", "Open profile");
      greeting.classList.add("topbar-profile-button");
    }

    document.querySelectorAll("#sign-out, [data-sign-out]").forEach((signOutButton) => {
      if (signOutButton.dataset.bound) {
        return;
      }
      signOutButton.dataset.bound = "true";
      signOutButton.addEventListener("click", async () => {
        await signOut();
        window.location.href = "index.html";
      });
    });

    const currentPage = window.location.pathname.split("/").pop() || "index.html";
    document.querySelectorAll(".topbar-nav .nav-link").forEach((node) => {
      const href = node.getAttribute("href");
      node.classList.toggle("active", href === currentPage);
    });
  }

  return {
    lessons,
    bootstrapSession,
    loadState,
    saveState,
    getUser,
    signIn,
    signInWithGoogleCredential,
    signOut,
    getGoogleClientId,
    getAppConfig,
    requireAuth,
    getLessonById,
    getActiveLessonFromUrl,
    setActiveLessonId,
    markLessonComplete,
    logDailyStudy,
    getProgress,
    getUnlockedCount,
    isUnlocked,
    isAssessmentUnlocked,
    saveAssessmentResult,
    savePracticeMastery,
    getTopicMastery,
    getMasterySummary,
    runJavaCode,
    lessonHref,
    syncLessonNav,
    initTopbarAccount
  };
})();
