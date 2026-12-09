/* Service worker AppNgaji: halaman yang pernah dibuka tetap bisa dibaca saat offline. */
const VERSI = "appngaji-v1";
const HALAMAN = `${VERSI}-halaman`;
const ASET = `${VERSI}-aset`;
const AWAL = ["/", "/offline/"];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(HALAMAN)
      .then((c) => c.addAll(AWAL))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => !k.startsWith(VERSI)).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  // Aset berversi (JS, CSS, font, ikon): ambil dari cache dulu
  if (url.pathname.startsWith("/_next/static/") || url.pathname.startsWith("/icons/")) {
    event.respondWith(
      caches.match(req).then(
        (hit) =>
          hit ||
          fetch(req).then((res) => {
            if (res.ok) {
              const salinan = res.clone();
              caches.open(ASET).then((c) => c.put(req, salinan));
            }
            return res;
          }),
      ),
    );
    return;
  }

  // Halaman: jaringan dulu, lalu cache, lalu halaman offline
  if (req.mode === "navigate") {
    event.respondWith(
      fetch(req)
        .then((res) => {
          if (res.ok) {
            const salinan = res.clone();
            caches.open(HALAMAN).then((c) => c.put(req, salinan));
          }
          return res;
        })
        .catch(() =>
          caches
            .match(req, { ignoreSearch: true })
            .then((hit) => hit || caches.match("/offline/")),
        ),
    );
  }
});
