/* مذاكِر — service worker: نسخة كاملة من البرنامج للشغل من غير نت + كاش للخطوط */
const VERSION = 'mozaker-4.2.1';
/* رسالة «بعد الامتحان» وإشعارها (js/brief.js) */
try { importScripts('./js/brief.js'); } catch (e) { /* */ }
const SHELL = [
  './', './index.html', './manifest.webmanifest', './favicon.ico', './css/app.css', './css/fonts.css', './css/vault.css', './js/boot.js', './js/pre.js', './js/shell.js', './css/f/plex-arabic-400.woff2', './css/f/plex-latin-400.woff2', './css/f/plex-arabic-600.woff2', './css/f/plex-latin-600.woff2', './css/f/plex-arabic-700.woff2', './css/f/plex-latin-700.woff2', './css/f/messiri-arabic-700.woff2', './css/f/messiri-latin-700.woff2',
  './js/viewport.js', './js/engine.js', './js/ui.js', './js/figs.js', './js/license.js', './js/keys.js', './js/content/free.js', './js/content/trial.js', './js/sub.js', './js/extra.js', './js/sanad.js', './js/journey.js', './js/whatsnew.js', './js/thanks.js', './js/mizan.js', './js/season.js', './js/snowpull.js', './js/family.js', './js/quizhub.js', './js/offer.js', './js/brief.js', './js/gate.js', './js/track.js', './data/news.json', './js/board.js', './js/app.js', './js/study.js', './js/models.js', './js/exam.js', './js/think.js', './js/voice.js', './js/examday.js', './js/launch.js', './js/recite.js', './js/share.js', './js/app2.js',
  './icons/char.png', './icons/cat-laugh.jpg', './icons/sanad-lawyer.png', './icons/sanad-accountant.png', './icons/sanad-engineer.png', './icons/f/sanad.webp', './icons/f/law1.webp', './icons/f/law2.webp', './icons/f/mkt1.webp', './icons/f/mkt2.webp', './icons/f/stat1.webp', './icons/f/stat2.webp', './icons/f/eco1.webp', './icons/sanad-marketer.png', './icons/sanad-statistician.png', './icons/sanad-economist.png', './icons/icon-192.png', './icons/icon-512.png', './icons/maskable-512.png', './icons/apple-touch-icon.png', './icons/favicon-32.png', './icons/badge-96.png'
];
self.addEventListener('install', e => { e.waitUntil(caches.open(VERSION).then(c => c.addAll(SHELL.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting())); });
self.addEventListener('message', e => { if (e.data && e.data.type === 'SKIP_WAITING') self.skipWaiting(); });
self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(k => k !== VERSION && k !== 'mz-meta').map(k => caches.delete(k)));
    await self.clients.claim();
  })());
});
self.addEventListener('fetch', e => {
  const req = e.request; if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin === self.location.origin) {
    if (/\/(lectures|try)\//.test(url.pathname)) return; // صفحات الامتحان المجاني وفيديوهات الدروس: من النت على طول (الصوت بيتطلب على أجزاء)
    if (/\/data\/[^/]+\.json$/.test(url.pathname) || /\/content\/(p\/)?[\w-]+\.mz$/.test(url.pathname)) {
      e.respondWith((async () => { try { const res = await fetch(req, { cache: 'no-store' }); if (res.ok) { const copy = res.clone(); caches.open(VERSION).then(c => c.put(req.url.split('?')[0], copy)); } return res; } catch (err) { return (await caches.match(req, { ignoreSearch: true })) || new Response('{}', { status: 504 }); } })());
      return;
    }
    if (req.mode === 'navigate') { e.respondWith((async () => (await caches.match('./index.html')) || fetch(req))()); return; }
    e.respondWith((async () => {
      const hit = await caches.match(req, { ignoreSearch: true }); if (hit) return hit;
      const res = await fetch(req); if (res.ok) { const copy = res.clone(); caches.open(VERSION).then(c => c.put(req, copy)); } return res;
    })());
    return;
  }
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil((async () => { const all = await self.clients.matchAll({ type: 'window', includeUncontrolled: true }); if (all.length) return all[0].focus(); return self.clients.openWindow((e.notification.data && e.notification.data.url) || './#plan?tab=timer'); })());
});
/* أندرويد (مذاكِر متثبّت والإشعارات شغالة): شيك في الخلفية كل كام ساعة، ولو امتحان خلص من غير ما تفتح: إشعار «خلّصت … 👏» مرة واحدة */
self.addEventListener('periodicsync', e => {
  if (e.tag !== 'mz-brief' || !self.MZBrief) return;
  e.waitUntil((async () => {
    if (Notification.permission !== 'granted') return;
    const B = self.MZBrief, p = (await B.meta('profile')) || {};
    if (p.year && p.year !== '2') return;
    const c = B.card(p.name || ''); if (!c || await B.meta('notified-' + c.id)) return;
    const n = B.notice(c);
    await self.registration.showNotification(n.title, { body: n.body, icon: 'icons/icon-192.png', badge: 'icons/badge-96.png', lang: 'ar', dir: 'rtl', tag: 'mz-brief', data: { url: './#chat' } });
    await B.meta('notified-' + c.id, 1);
  })());
});
