const CACHE = 'vocab-v1';

self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(CACHE).then(c => c.addAll(['/', '/index.html']))
  );
  self.skipWaiting();
});

self.addEventListener('activate', e => {
  e.waitUntil(clients.claim());
});

self.addEventListener('fetch', e => {
  e.respondWith(
    caches.match(e.request).then(r => r || fetch(e.request))
  );
});

// Daily notification at 19:45 MEZ (18:45 UTC)
self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(clients.openWindow('/'));
});

function scheduleDaily() {
  const now = new Date();
  const target = new Date();
  target.setUTCHours(17, 45, 0, 0); // 19:45 MEZ (UTC+2 in summer)
  if (target <= now) target.setUTCDate(target.getUTCDate() + 1);
  const delay = target - now;
  setTimeout(async () => {
    const reg = await self.registration;
    reg.showNotification('Daily English 📚', {
      body: 'Zeit für deine täglichen 15 Minuten Englisch!',
      icon: 'icon-192.png',
      badge: 'icon-192.png',
      tag: 'daily-reminder',
      renotify: true,
      requireInteraction: false
    });
    scheduleDaily(); // reschedule for next day
  }, delay);
}

self.addEventListener('activate', () => scheduleDaily());
