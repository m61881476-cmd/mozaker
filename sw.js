/* مذاكِر — service worker: نسخة كاملة من البرنامج للشغل من غير نت + كاش للخطوط */
const VERSION = 'mozaker-3.74.1';
/* رسالة «بعد الامتحان» وإشعارها (js/brief.js) */
try { importScripts('./js/brief.js'); } catch (e) { /* */ }
const RUNTIME = 'mozaker-runtime-v1';
const SHELL = [
  './', './index.html', './manifest.webmanifest', './favicon.ico', './css/app.css',
  './js/engine.js', './js/ui.js', './js/figs.js', './js/license.js', './js/keys.js', './js/content/free.js', './js/content/trial.js', './js/sub.js', './content/paid.mz', './js/extra.js', './js/sanad.js', './js/journey.js', './js/asgsol.js', './js/whatsnew.js', './js/thanks.js', './js/mizan.js', './js/season.js', './js/snowpull.js', './js/lawintro.js', './js/brief.js', './js/gate.js', './js/track.js', './data/news.json', './js/board.js', './js/app.js', './js/study.js', './js/models.js', './js/exam.js', './js/think.js', './js/voice.js', './js/examday.js', './js/launch.js', './js/recite.js', './js/share.js', './js/app2.js',
  './icons/char.png', './icons/cat-laugh.jpg', './icons/sanad-lawyer.png', './icons/sanad-accountant.png', './icons/sanad-engineer.png', './icons/sanad-hero.png', './icons/sanad-marketer.png', './icons/sanad-statistician.png', './icons/sanad-economist.png', './icons/icon-192.png', './icons/icon-512.png', './icons/maskable-512.png', './icons/apple-touch-icon.png', './icons/favicon-32.png', './icons/badge-96.png'
];
const CDN = /^https:\/\/(fonts\.googleapis\.com|fonts\.gstatic\.com)\//;
self.addEventListener('install', e => { e.waitUntil(caches.open(VERSION).then(c => c.addAll(SHELL.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting())); });
self.addEventListener('message', e => { if (e.data && e.data.type === 'SKIP_WAITING') self.skipWaiting(); });
self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(k => k !== VERSION && k !== RUNTIME && k !== 'mz-meta').map(k => caches.delete(k)));
    await self.clients.claim();
  })());
});
self.addEventListener('fetch', e => {
  const req = e.request; if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin === self.location.origin) {
    if (/\/(lectures|try)\//.test(url.pathname)) return; // صفحات الامتحان المجاني وفيديوهات الدروس: من النت على طول (الصوت بيتطلب على أجزاء)
    if (/\/data\/[^/]+\.json$/.test(url.pathname) || /\/content\/paid\.mz$/.test(url.pathname)) {
      e.respondWith((async () => { try { const res = await fetch(req, { cache: 'no-store' }); if (res.ok) { const copy = res.clone(); caches.open(VERSION).then(c => c.put(url.pathname.endsWith('.mz') ? './content/paid.mz' : req.url.split('?')[0], copy)); } return res; } catch (err) { return (await caches.match(req, { ignoreSearch: true })) || new Response('{}', { status: 504 }); } })());
      return;
    }
    if (req.mode === 'navigate') { e.respondWith((async () => (await caches.match('./index.html')) || fetch(req))()); return; }
    e.respondWith((async () => {
      const hit = await caches.match(req, { ignoreSearch: true }); if (hit) return hit;
      const res = await fetch(req); if (res.ok) { const copy = res.clone(); caches.open(VERSION).then(c => c.put(req, copy)); } return res;
    })());
    return;
  }
  if (CDN.test(req.url)) {
    e.respondWith((async () => {
      const cache = await caches.open(RUNTIME); const hit = await cache.match(req); if (hit) return hit;
      try { const res = await fetch(req); if (res.ok || res.type === 'opaque') cache.put(req, res.clone()).catch(() => {}); return res; } catch (err) { return new Response('', { status: 504 }); }
    })());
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
    await self.registration.showNotification(n.title, { body: n.body, icon: 'icons/icon-192.png', badge: 'icons/badge-96.png', lang: 'ar', dir: 'rtl', tag: 'mz-brief', data: { url: './#home' } });
    await B.meta('notified-' + c.id, 1);
  })());
});
