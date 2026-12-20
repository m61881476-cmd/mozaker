/* رسالة «بعد الامتحان» (سنة تانية): كارت بسيط برسمة بخط الإيد، عنوان عريض، سطرين، ونقطة بالخطوة الجاية.
   بيظهر فوق في الرئيسية وأول المحادثة مع سَنَد أول ما الامتحان يخلص (الساعة 12)، لحد ما تقفله أو تدوس على النقطة،
   ومابيفضلش أكتر من 3 أيام. وللي مثبّت مذاكِر ومشغّل الإشعارات: إشعار «خلّصت … 👏».
   الجزء الأول من غير DOM عشان sw.js بيستخدمه برضه (importScripts). */
(function (G) {
  'use strict';
  const EXAMS = [
    { id: 'acc', n: 'المحاسبة', d: '2026-12-19' },
    { id: 'prod', n: 'الإنتاج', d: '2026-12-22', href: 'try/prod-hub.html', go: 'ادخل غرفة امتحان الإنتاج', note: 'عد تنازلي، و3 امتحانات بالشرح، وكروت القوانين وفخاخ الدكتور.' },
    { id: 'law', n: 'القانون', d: '2026-12-26' },
    { id: 'mkt', n: 'التسويق', d: '2026-12-29' },
    { id: 'stat', n: 'الإحصاء', d: '2027-01-02' },
    { id: 'eco', n: 'الاقتصاد', d: '2027-01-05' }
  ];
  const H = 36e5, KEEP = 72 * H;
  const endOf = x => new Date(x.d + 'T12:00:00+02:00').getTime();
  const DAYS = ['الأحد', 'الاتنين', 'التلات', 'الأربع', 'الخميس', 'الجمعة', 'السبت'];
  const cairo = t => new Date(new Date(t).toLocaleString('en-US', { timeZone: 'Africa/Cairo' }));
  function daysTo(x, now) { const a = cairo(endOf(x)), b = cairo(now); a.setHours(0, 0, 0, 0); b.setHours(0, 0, 0, 0); return Math.round((a - b) / (24 * H)); }
  function when(x, now) {
    const k = daysTo(x, now), dt = new Date(x.d + 'T12:00:00+02:00'), day = DAYS[dt.getUTCDay()] + ' ' + dt.getUTCDate() + '/' + (dt.getUTCMonth() + 1);
    if (k <= 0) return 'النهارده الساعة 10';
    return (k === 1 ? 'بكرة' : k === 2 ? 'بعد بكرة' : 'بعد ' + k + (k <= 10 ? ' أيام' : ' يوم')) + '، ' + day + ' الساعة 10';
  }
  /** آخر امتحان خلص في آخر 3 أيام */
  function last(now) { return EXAMS.filter(x => endOf(x) <= now && now - endOf(x) < KEEP).sort((a, b) => endOf(b) - endOf(a))[0]; }
  /** الكارت: { id, art, title, text, b: { t, d, href } } — أو مفيش */
  function card(name, now, force) {
    now = now || Date.now();
    const s = force ? EXAMS.find(x => x.id === force) : last(now); if (!s) return null;
    const nm = name ? ' يا ' + name : '', i = EXAMS.indexOf(s), nx = EXAMS[i + 1];
    if (!nx) return { id: 'done-' + s.id, art: 'flag', title: 'خلّصت الترم كله' + nm + '! 🎉', text: s.n + ' كان آخر امتحان. ارتاح وافرح بنفسك، إنت تعبت وتستاهل.', b: null };
    return {
      id: 'done-' + s.id, art: 'done', next: nx.id,
      title: 'خلّصت ' + s.n + nm + '! 👏',
      text: 'امتحان ' + s.n + ' خلص خلاص. خد ساعة راحة واتغدّى، وبعدها نبدأ ' + nx.n + ' على مهلنا.',
      b: { t: nx.go || 'ابدأ مراجعة ' + nx.n + ' النهائية', d: 'امتحان ' + nx.n + ' ' + when(nx, now) + '. ' + (nx.note || 'ابدأ بالملخص، وبعده أسئلة التسخين، وبعدين النموذج.'), href: nx.href || '' }
    };
  }
  const notice = c => ({ title: c.title, body: c.b ? c.text.split('.')[0] + '. الجاي: ' + c.b.t : c.text });
  /* اللي اتبعتله إشعار، والاسم والسنة عشان sw.js يعرفهم: في كاش mz-meta */
  const META = 'mz-meta', key = k => new URL(k, (G.registration && G.registration.scope) || location.href).href;
  async function meta(k, v) {
    try {
      const c = await caches.open(META);
      if (v === undefined) { const r = await c.match(key(k)); return r ? r.json() : null; }
      await c.put(key(k), new Response(JSON.stringify(v)));
    } catch (e) { return null; }
  }
  G.MZBrief = { EXAMS, card, notice, endOf, meta };
})(self);

/* ---------- الشكل (الصفحة بس) ---------- */
(function () {
  'use strict';
  if (typeof document === 'undefined' || !self.App) return;
  const B = self.MZBrief, U = self.UI || {}, Router = U.Router;
  const ACK = 'mz:briefAck', SEEN = 'mz:briefSeen';
  const get = k => { try { return JSON.parse(localStorage.getItem(k) || '[]'); } catch (e) { return []; } };
  const add = (k, id) => { try { localStorage.setItem(k, JSON.stringify([...new Set([...get(k), id])].slice(-30))); } catch (e) { /* */ } };
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const D = () => U.Store && U.Store.data;
  const name = () => { const d = D(); return d && d.name ? String(d.name).split(' ')[0] : ''; };
  const force = () => { const m = /[?&]brief=(\w+)/.exec(location.search); return m ? m[1] : ''; };
  const standalone = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  const perm = () => ('Notification' in self) ? Notification.permission : 'unsupported';
  function current() {
    if (App.YEAR !== '2' || !D()) return null;
    const c = B.card(name(), Date.now(), force());
    if (!c || (!force() && get(ACK).includes(c.id))) return null;
    return c;
  }
  const L = (c, d) => '<path class="ln ' + c + '" pathLength="1" d="' + d + '"/>';
  const ART = {
    done: '<path class="fl" d="M78 40c11 0 20 9 20 20s-9 20-20 20-20-9-20-20 9-20 20-20Z"/>' + L('a1', 'M22 8c16-1 34-1 46 0l10 10c1 16 1 38 0 56-18 1-38 1-56 0-1-20-1-46 0-66Z') + L('a2', 'M68 8c1 4 1 7 0 10 3 0 7 0 10 0') + L('a3', 'M31 26c9-1 18-1 26 0M31 38c8-1 16-1 22 0M31 50c6-1 11-1 16 0') + L('a4', 'M70 60l6 6 12-13'),
    flag: '<path class="fl" d="M62 12c10 2 18-3 28 0v20c-10-3-18 2-28 0Z"/>' + L('a1', 'M8 78c20-18 40-26 56-26s34 8 50 26') + L('a2', 'M62 54V10') + L('a3', 'M62 12c10 2 18-3 28 0v20c-10-3-18 2-28 0') + L('a4', 'M24 40l3-6 3 6M98 46l2-4 2 4')
  };
  const wave = '<svg viewBox="0 0 120 8" preserveAspectRatio="none"><path d="M0 4 Q 5 0 10 4 T 20 4 T 30 4 T 40 4 T 50 4 T 60 4 T 70 4 T 80 4 T 90 4 T 100 4 T 110 4 T 120 4"/></svg>';
  function html(c, fresh) {
    const t = new Date(B.endOf(B.EXAMS.find(x => 'done-' + x.id === c.id) || B.EXAMS[0])).toLocaleTimeString('ar-EG', { hour: 'numeric', minute: '2-digit', timeZone: 'Africa/Cairo' });
    const ask = standalone() && perm() === 'default';
    return '<div class="bc-wrap" data-bc="' + esc(c.id) + '">' + (fresh ? '<div class="bc-new" aria-hidden="true">' + wave + '<span>جديد</span>' + wave + '</div>' : '')
      + '<p class="bc-when">من سَنَد · بعد الامتحان ' + esc(t) + '</p>'
      + '<article class="bc' + (fresh ? ' draw' : '') + '"><button class="bc-x" aria-label="اقفل الرسالة"><svg viewBox="0 0 20 20" width="14" height="14"><path d="M5 5l10 10M15 5 5 15" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg></button>'
      + '<svg class="bc-art" viewBox="0 0 120 84" width="104" height="73" aria-hidden="true">' + (ART[c.art] || ART.done) + '</svg>'
      + '<h3>' + esc(c.title) + '</h3><p class="bc-tx">' + esc(c.text) + '</p>'
      + (c.b ? '<ul><li><a class="bc-bt" href="' + esc(c.b.href || (c.next && App.SUBJ && App.SUBJ.some(s => s.id === c.next) ? '#subject/' + c.next : '#finals')) + '">' + esc(c.b.t) + '</a><span>' + esc(c.b.d) + '</span></li></ul>' : '')
      + (ask ? '<button class="bc-bell">🔔 فعّل الإشعارات عشان توصلك الرسالة الجاية</button>' : '')
      + '</article></div>';
  }
  function bind(wrap, c) {
    const done = () => { add(ACK, c.id); document.querySelectorAll('[data-bc="' + c.id + '"]').forEach(w => { w.classList.add('out'); setTimeout(() => w.remove(), 260); }); };
    wrap.querySelector('.bc-x').onclick = () => { try { U.haptic && U.haptic(); } catch (e) { /* */ } done(); };
    const a = wrap.querySelector('.bc-bt'); if (a) a.addEventListener('click', () => add(ACK, c.id));
    const bell = wrap.querySelector('.bc-bell');
    if (bell) bell.onclick = async () => { bell.remove(); try { const r = await Notification.requestPermission(); if (r === 'granted') { regSync(); show('تمام يا ' + (name() || 'صاحبي') + ' 🔔', 'من هنا هبعتلك بعد كل امتحان والجديد في مذاكِر.'); } } catch (e) { /* */ } };
  }
  function put(where, c) {
    if (!where || where.querySelector('[data-bc]')) return;
    const fresh = !get(SEEN).includes(c.id); add(SEEN, c.id);
    where.insertAdjacentHTML('afterbegin', html(c, fresh));
    bind(where.querySelector('[data-bc]'), c);
    B.meta('notified-' + c.id, 1);
  }
  function place(view, r) {
    const c = current(); if (!c || !r || !view) return;
    if (r.name === 'home') { const h = view.querySelector('.hero'); if (h) { const box = document.createElement('div'); box.className = 'bc-home'; h.before(box); put(box, c); } }
    if (r.name === 'chat') put(view.querySelector('#chatBox'), c);
  }
  const prev = App.afterRender;
  App.afterRender = (view, r) => { if (prev) prev(view, r); place(view, r); };
  /* الصفحة اللي اترسمت قبل ما الملف ده يتحمّل */
  setTimeout(() => { if (Router && Router.cur) place(document.getElementById('view'), Router.cur); }, 0);
  /* بعد «امسح المحادثة» الكارت بيرجع أول الشات لو لسه ماتقفلش */
  new MutationObserver(() => { if (!Router || !Router.cur || Router.cur.name !== 'chat') return; const box = document.getElementById('chatBox'); if (box && box.children.length && !box.querySelector('[data-bc]')) { const c = current(); if (c) put(box, c); } }).observe(document.getElementById('view') || document.body, { childList: true, subtree: true });

  /* ---------- الإشعارات (للي مثبّت مذاكِر) ---------- */
  async function show(title, body) {
    if (perm() !== 'granted') return;
    try { const reg = await navigator.serviceWorker.ready; await reg.showNotification(title, { body, icon: 'icons/icon-192.png', badge: 'icons/badge-96.png', lang: 'ar', dir: 'rtl', tag: 'mz-brief' }); } catch (e) { /* */ }
  }
  function regSync() { try { navigator.serviceWorker.ready.then(r => r.periodicSync && r.periodicSync.register('mz-brief', { minInterval: 12 * 36e5 })).catch(() => {}); } catch (e) { /* */ } }
  function boot() {
    B.meta('profile', { name: name(), year: App.YEAR });
    if (!standalone() || App.YEAR !== '2') return;
    if (perm() === 'granted') regSync();
    /* مفتوح في الخلفية ساعة ما الامتحان يخلص: إشعار على طول */
    const now = Date.now(), nx = B.EXAMS.map(B.endOf).filter(t => t > now && t - now < 864e5).sort((a, b) => a - b)[0];
    if (nx) setTimeout(async () => {
      if (!document.hidden) return;
      const c = B.card(name()); if (!c || get(ACK).includes(c.id) || await B.meta('notified-' + c.id)) return;
      const n = B.notice(c); await show(n.title, n.body); B.meta('notified-' + c.id, 1);
    }, nx - now + 6e4);
  }
  if (D()) setTimeout(boot, 1500);
  else { const a = App.after; App.after = f => { if (a) a(f); setTimeout(boot, 1500); }; }
})();
