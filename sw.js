// Solfège Trainer offline copy. Touches only its own caches (names starting "solfege-quiz-"),
// because every app on one GitHub Pages address shares a single cache store.
const PREFIX = "solfege-quiz-", CACHE = PREFIX + "v1";
const FILES = ["./", "index.html", "manifest.json", "icon-192.png", "icon-512.png", "apple-touch-icon.png"];
const fill = () => caches.open(CACHE).then(c => Promise.all(FILES.map(f => fetch(f, {cache: "no-cache"}).then(r => r.ok && c.put(f, r)).catch(() => {}))));
self.addEventListener("install", e => { e.waitUntil(fill().then(() => self.skipWaiting())); });
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith(PREFIX) && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== location.origin || !u.pathname.startsWith(new URL("./", location).pathname)) return;
  e.respondWith(caches.open(CACHE).then(async c => {
    const hit = await c.match(e.request, {ignoreSearch: true});
    const net = fetch(e.request, {cache: "no-cache"}).then(r => { if (r.ok) c.put(e.request, r.clone()); return r; });
    if (hit) { e.waitUntil(net.catch(() => {})); return hit; }   // saved copy first, refresh behind
    return net;
  }));
});
