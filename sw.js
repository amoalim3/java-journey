const CACHE_NAME = "java-journey-v2";
const APP_SHELL = [
  "/",
  "/index.html",
  "/dashboard.html",
  "/lessons.html",
  "/practice.html",
  "/projects.html",
  "/progress.html",
  "/styles.css",
  "/common.js",
  "/signin.js",
  "/dashboard.js",
  "/lessons-page.js",
  "/practice-page.js",
  "/projects-page.js",
  "/progress-page.js",
  "/lessons.js",
  "/lesson-content.js",
  "/manifest.json",
  "/privacy.html",
  "/support.html"
];

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.addAll(APP_SHELL)));
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key)))
    )
  );
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET" || request.url.includes("/api/")) {
    return;
  }

  const url = new URL(request.url);

  if (url.pathname.endsWith("/config.js") || url.pathname === "/config.js") {
    event.respondWith(fetch(request));
    return;
  }

  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request)
        .then((response) => {
          const copy = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
          return response;
        })
        .catch(() => caches.match(request).then((cached) => cached || caches.match("/index.html")))
    );
    return;
  }

  event.respondWith(
    caches.match(request).then((cached) => {
      if (cached) {
        return cached;
      }
      return fetch(request).then((response) => {
        if (!response || response.status !== 200 || response.type !== "basic") {
          return response;
        }
        const copy = response.clone();
        caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
        return response;
      });
    })
  );
});
