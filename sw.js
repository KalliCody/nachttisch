// Speichert die Seite auf dem iPhone, damit sie auch ohne Internet startet.
// Nach einer Änderung an der Seite: die Zahl bei VERSION um 1 erhöhen.
var VERSION = "nachttisch-3";
var DATEIEN = ["./", "index.html", "manifest.json", "icon-180.png", "icon-512.png"];

self.addEventListener("install", function (e) {
  e.waitUntil(caches.open(VERSION).then(function (c) { return c.addAll(DATEIEN); }));
  self.skipWaiting();
});

self.addEventListener("activate", function (e) {
  e.waitUntil(caches.keys().then(function (namen) {
    return Promise.all(namen.filter(function (n) { return n !== VERSION; })
                            .map(function (n) { return caches.delete(n); }));
  }));
  self.clients.claim();
});

// Erst im Internet nachsehen (für Updates), sonst die gespeicherte Kopie nehmen.
self.addEventListener("fetch", function (e) {
  e.respondWith(
    fetch(e.request).then(function (antwort) {
      var kopie = antwort.clone();
      caches.open(VERSION).then(function (c) { c.put(e.request, kopie); });
      return antwort;
    }).catch(function () { return caches.match(e.request); })
  );
});
