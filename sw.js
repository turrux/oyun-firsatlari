const C = "oyun-v1";
const FILES = ["./", "index.html", "games.json", "manifest.webmanifest", "icon-192.png"];
self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(C).then((c) => c.addAll(FILES).catch(() => {})).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((x) => x !== C).map((x) => caches.delete(x)))).then(() => self.clients.claim()));
});
// Önce internetten dener (hep güncel kalsın), internet yoksa son kaydedilen hâli açar
self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET") return;
  const u = new URL(e.request.url);
  if (u.origin !== location.origin) return;
  e.respondWith(
    fetch(e.request)
      .then((r) => { const cp = r.clone(); caches.open(C).then((c) => c.put(u.origin + u.pathname, cp)); return r; })
      .catch(() => caches.match(u.origin + u.pathname).then((r) => r || caches.match("./")))
  );
});

// ---- Telefon bildirimleri ----
self.addEventListener("push", (e) => {
  let d = {};
  try { d = e.data.json(); } catch {}
  e.waitUntil(self.registration.showNotification(d.t || "Oyun Fırsatları", { body: d.b || "", icon: "icon-192.png", badge: "icon-192.png", tag: d.g, data: { u: d.u || "./" } }));
});
self.addEventListener("notificationclick", (e) => {
  e.notification.close();
  const u = (e.notification.data && e.notification.data.u) || "./";
  e.waitUntil(self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((cl) => {
    for (const c of cl) { if ("focus" in c) { if (u.startsWith(self.location.origin)) c.navigate(u).catch(() => {}); return c.focus(); } }
    return self.clients.openWindow(u);
  }));
});
