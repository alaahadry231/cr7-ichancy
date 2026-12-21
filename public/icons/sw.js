self.addEventListener("install", () => {
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener("fetch", (event) => {
  // تمرير الطلبات مباشرة لضمان تحديث البيانات فوراً وعدم تخزين نتائج قديمة
  event.respondWith(fetch(event.request));
});