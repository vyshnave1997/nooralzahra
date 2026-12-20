/* Service worker of the staff console (scope: /crm only; the public website doesn't use it).
   It keeps nothing but the offline page: chats and customers are never stored on the device. */
const CACHE = 'noor-crm-1';
const OFFLINE = '/crm-offline.html';

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll([OFFLINE, '/crm-icons/192.png'])).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith('noor-crm-') && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});
self.addEventListener('fetch', (e) => {
  if (e.request.mode !== 'navigate') return;
  e.respondWith(fetch(e.request).catch(() => caches.match(OFFLINE)));
});
// Alerts shown by the console: clicking one opens that chat.
self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  e.waitUntil(
    self.clients.matchAll({ type: 'window' }).then((list) => {
      const c = list.find((w) => new URL(w.url).pathname.startsWith('/crm'));
      if (!c) return self.clients.openWindow('/crm#chats');
      c.postMessage({ type: 'open-chat', id: e.notification.tag });
      return c.focus();
    }),
  );
});
