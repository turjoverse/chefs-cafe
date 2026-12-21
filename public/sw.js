/* Chefs Cafe service worker: lets customers reopen the app and browse the menu offline.
 * Staff pages (/admin, /staff, /login) are never cached. */
const CACHE = "chefs-cafe-v1";
const PAGES = ["/", "/track"];
const PRIVATE = ["/admin", "/staff", "/login"];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE).then((cache) => cache.addAll(PAGES)).then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);

  // Page navigations: network first, fall back to the cached page (or the menu).
  if (req.mode === "navigate") {
    if (url.origin === self.location.origin && PRIVATE.some((p) => url.pathname.startsWith(p))) return;
    event.respondWith(
      fetch(req)
        .then((res) => {
          if (res.ok && url.origin === self.location.origin) {
            const copy = res.clone();
            caches.open(CACHE).then((c) => c.put(req, copy));
          }
          return res;
        })
        .catch(() => caches.match(req).then((hit) => hit || caches.match("/")))
    );
    return;
  }

  // Hashed build assets: cache first. Food photos: stale-while-revalidate.
  const isAsset = url.origin === self.location.origin && url.pathname.startsWith("/_next/static/");
  const isPhoto = req.destination === "image";
  if (isAsset || isPhoto) {
    event.respondWith(
      caches.match(req).then((hit) => {
        const refresh = fetch(req)
          .then((res) => {
            if (res.ok || res.type === "opaque") {
              const copy = res.clone();
              caches.open(CACHE).then((c) => c.put(req, copy));
            }
            return res;
          })
          .catch(() => hit);
        return hit || refresh;
      })
    );
  }
});
