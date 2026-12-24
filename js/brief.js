/* رسالة «بعد الامتحان» (سنة تانية): كارت بسيط برسمة بخط الإيد، عنوان عريض، سطرين، ونقطة بالخطوة الجاية.
   بيظهر أول المحادثة مع سَنَد أول ما الامتحان يخلص (الساعة 12)، **مرة واحدة بس**: في الفتحة دي للبرنامج،
   ولما تفتحه تاني مابيرجعش (وتقدر تقفله قبلها). وللي مثبّت مذاكِر ومشغّل الإشعارات: إشعار «خلّصت … 👏».
   الجزء الأول من غير DOM عشان sw.js بيستخدمه برضه (importScripts). */
(function (G) {
  'use strict';
  const EXAMS = [
    { id: 'acc', n: 'المحاسبة', e: '🧾', c: '#34c759', d: '2026-12-19' },
    { id: 'prod', n: 'الإنتاج', e: '🏭', c: '#ff9500', d: '2026-12-22', href: 'try/prod-hub.html', go: 'ادخل غرفة امتحان الإنتاج', note: 'عد تنازلي، و3 امتحانات بالشرح، وكروت القوانين وفخاخ الدكتور.' },
    { id: 'law', n: 'القانون', e: '⚖️', c: '#af52de', d: '2026-12-26', href: 'try/law-court.html', go: 'ادخل محكمة القانون', note: 'المراجعة النهائية الكاملة، والخطة لحد السبت، والمقالي العشرة بإجاباتها (للمشتركين).' },
    { id: 'mkt', n: 'التسويق', e: '📣', c: '#ff2d55', d: '2026-12-29' },
    { id: 'stat', n: 'الإحصاء', e: '📊', c: '#30b0c7', d: '2027-01-02' },
    { id: 'eco', n: 'الاقتصاد', e: '📈', c: '#007aff', d: '2027-01-05' }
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
  /** المادة اللي شغالين عليها دلوقتي: أقرب امتحان لسه ماخلصش */
  /* ?at=… في العنوان بيجرّب أي وقت (للصفحة بس) */
  const nowAt = () => { try { const m = /[?&]at=([^&#]+)/.exec(G.location && G.location.search || ''); const t = m ? Date.parse(decodeURIComponent(m[1])) : NaN; return isNaN(t) ? Date.now() : t; } catch (e) { return Date.now(); } };
  const current = now => EXAMS.filter(x => endOf(x) > (now || nowAt())).sort((a, b) => endOf(a) - endOf(b))[0];
  /** كارت المادة الحالية (على طول): علامتها، جاهزة ولا بتتجهز (data/focus.json)، «بالتوفيق» يوم الامتحان، و«خلّصت …» بعد الساعة 12 */
  function focus(name, ready, now) {
    now = now || Date.now(); ready = ready || {};
    const nm = name ? ' يا ' + name : '', cur = current(now), done = last(now);
    if (!cur) return done ? { id: 'end', art: 'flag', title: 'خلّصت الترم كله' + nm + '! 🎉', text: done.n + ' كان آخر امتحان. ارتاح وافرح بنفسك، إنت تعبت وتستاهل.', b: null } : null;
    const ok = ready[cur.id] != null ? !!ready[cur.id] : cur.id === 'prod', k = daysTo(cur, now), w = when(cur, now);
    const dt = new Date(cur.d + 'T12:00:00+02:00'), day = DAYS[dt.getUTCDay()] + ' ' + dt.getUTCDate() + '/' + (dt.getUTCMonth() + 1);
    const base = { tag: cur.e + ' امتحان ' + cur.n + ' · ' + day, color: cur.c, status: ok ? 'ready' : 'prep', next: cur.id,
      b: { t: cur.go || (ok ? 'ادخل مراجعة ' + cur.n + ' النهائية' : 'اسأل سَنَد عن ' + cur.n), d: cur.note || (ok ? 'الملخص، وأسئلة التسخين، والنموذج، والأسئلة المتوقعة.' : 'شكل الامتحان، والملغي، وأهم الأسئلة المتوقعة.'), href: cur.href || '', say: ok ? '' : 'شكل امتحان ' + cur.n + ' إيه؟' } };
    const st10 = new Date(cur.d + 'T10:00:00+02:00').getTime();
    if (k <= 0 && now >= st10) return Object.assign(base, { id: 'in-' + cur.id, art: 'spark', status: undefined, title: 'معاك بقلبنا' + nm + ' 🤍', text: 'امتحان ' + cur.n + ' شغال دلوقتي. اقفل الموبايل وركّز في ورقتك، ومستنيينك بعد الساعة 12.' });
    if (k <= 0) return Object.assign(base, { id: 'luck-' + cur.id, art: 'spark', title: 'بالتوفيق النهارده' + nm + ' 🍀', text: 'امتحان ' + cur.n + ' الساعة 10. بص على غلطاتك بس، واشرب مية، وانزل بدري.' });
    /* ليلة الامتحان: مفيش «خلّصت …» قديمة، بس «بكرة» */
    if (k === 1 && cairo(now).getHours() >= 18) return Object.assign(base, { id: 'eve-' + cur.id, art: 'book', title: 'بكرة امتحان ' + cur.n + nm + ' 🌙', text: (ok ? 'كل حاجة جاهزة ليك. ' : '') + 'الليلة راجع غلطاتك والمقالي بس، ونام بدري. الامتحان بكرة الساعة 10.' });
    const prep = ok ? cur.n + ' جاهز: الخطة والمحاكاة والأسئلة المتوقعة مستنياك. الامتحان ' + w + '.' : 'يلا نجهز لامتحان ' + cur.n + ' (' + w + '). بجهزلك الخطة والمحاكاة والأسئلة المتوقعة، وأول ما يخلصوا هتلاقيهم هنا.';
    /* «خلّصت …» بس في نفس يوم الامتحان اللي خلص، مش لحد الامتحان اللي بعده */
    if (done && now - endOf(done) < 12 * H) return Object.assign(base, { id: 'after-' + done.id + '-' + cur.id + '-' + (ok ? 1 : 0), art: 'done', title: 'خلّصت ' + done.n + nm + '! 👏', text: prep });
    return Object.assign(base, { id: 'now-' + cur.id + '-' + (ok ? 1 : 0), art: 'book', title: ok ? cur.n + ' جاهز' + nm + ' ✅' : 'يلا نجهز لامتحان ' + cur.n, text: ok ? 'الخطة والمحاكاة والأسئلة المتوقعة مستنياك. الامتحان ' + w + '.' : prep });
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
  G.MZBrief = { EXAMS, card, focus, current, notice, endOf, meta, when };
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
  /* «جاهز» لكل مادة من data/focus.json (الروتين بيقلبه true أول ما الخطة والمحاكاة يترفعوا)، وآخر نسخة محفوظة على الجهاز */
  let READY = (() => { try { return JSON.parse(localStorage.getItem('mz:focusReady') || 'null') || { prod: true }; } catch (e) { return { prod: true }; } })();
  const at = () => { const m = /[?&]at=([^&#]+)/.exec(location.search); const t = m ? Date.parse(decodeURIComponent(m[1])) : NaN; return isNaN(t) ? Date.now() : t; };
  function current() {
    if (App.YEAR !== '2' || !D()) return null;
    const c = B.focus(name(), READY, at());
    /* من غير الباقة الكاملة: مفيش لينك لمراجعة نهائية ولا كلام إنها مستنياه */
    if (c && !(self.Sub && Sub.vip()) && c.status) { delete c.status; if (/^now-/.test(c.id)) c.title = 'الجاي: ' + (c.tag || '').replace(/^\S+\s/, '').split(' · ')[0]; const paid = self.Sub && Sub.on(); if (/^(now|after|eve)-/.test(c.id)) c.text = paid ? 'راجع ملخصات الدروس وحل أسئلة كل درس، وركّز على اللي غلطت فيه.' : 'ملخصات المنهج وأسئلته بشرحها جاهزة في الاشتراك.'; c.b = paid ? { t: 'ذاكر الدروس', d: 'ملخص وأسئلة وشرح على السبورة لكل درس.', href: '#subject/' + c.next } : { t: 'شوف الباقات', d: 'مرة واحدة لحد آخر الترم.', href: '#subscribe' }; }
    if (!c || get(ACK).includes(c.id)) return null;
    /* مرة واحدة بس: لو اتشافت قبل كده في فتحة تانية للبرنامج، خلاص مابترجعش */
    if (get(SEEN).includes(c.id) && !nowSeen().includes(c.id)) return null;
    return c;
  }
  const nowSeen = () => { try { return JSON.parse(sessionStorage.getItem('mz:bcNow') || '[]'); } catch (e) { return []; } };
  const markNow = id => { try { const a = nowSeen(); if (!a.includes(id)) { a.push(id); sessionStorage.setItem('mz:bcNow', JSON.stringify(a)); } } catch (e) { /* */ } };
  async function loadReady() {
    try {
      const r = await fetch('data/focus.json', { cache: 'no-store' }); if (!r.ok) return;
      const j = await r.json(); if (!j || !j.ready) return;
      const changed = JSON.stringify(j.ready) !== JSON.stringify(READY);
      READY = j.ready; localStorage.setItem('mz:focusReady', JSON.stringify(READY));
      const c = current(), w = document.querySelector('[data-bc]');
      if (changed && (!c || !w || w.dataset.bc !== c.id)) refresh();
    } catch (e) { /* من غير نت: آخر نسخة */ }
  }
  function refresh() { document.querySelectorAll('[data-bc]').forEach(w => w.remove()); document.querySelectorAll('.bc-home').forEach(w => w.remove()); if (Router && Router.cur) place(document.getElementById('view'), Router.cur); }
  const L = (c, d) => '<path class="ln ' + c + '" pathLength="1" d="' + d + '"/>';
  const ART = {
    done: '<path class="fl" d="M78 40c11 0 20 9 20 20s-9 20-20 20-20-9-20-20 9-20 20-20Z"/>' + L('a1', 'M22 8c16-1 34-1 46 0l10 10c1 16 1 38 0 56-18 1-38 1-56 0-1-20-1-46 0-66Z') + L('a2', 'M68 8c1 4 1 7 0 10 3 0 7 0 10 0') + L('a3', 'M31 26c9-1 18-1 26 0M31 38c8-1 16-1 22 0M31 50c6-1 11-1 16 0') + L('a4', 'M70 60l6 6 12-13'),
    flag: '<path class="fl" d="M62 12c10 2 18-3 28 0v20c-10-3-18 2-28 0Z"/>' + L('a1', 'M8 78c20-18 40-26 56-26s34 8 50 26') + L('a2', 'M62 54V10') + L('a3', 'M62 12c10 2 18-3 28 0v20c-10-3-18 2-28 0') + L('a4', 'M24 40l3-6 3 6M98 46l2-4 2 4')
  };
  ART.book = '<path class="fl" d="M60 22c-10-6-24-8-40-6v48c16-2 30 0 40 6Z"/>' + L('a1', 'M60 22c-10-6-24-8-40-6v48c16-2 30 0 40 6 10-6 24-8 40-6V16c-16-2-30 0-40 6Z') + L('a2', 'M60 22v48') + L('a3', 'M70 32c8-2 14-2 20-1M70 44c8-2 14-2 20-1') + L('a4', 'M12 78c32-3 64-3 96 0');
  ART.spark = '<path class="fl" d="M60 12c3 16 10 23 26 26-16 3-23 10-26 26-3-16-10-23-26-26 16-3 23-10 26-26Z"/>' + L('a1', 'M60 12c3 16 10 23 26 26-16 3-23 10-26 26-3-16-10-23-26-26 16-3 23-10 26-26Z') + L('a2', 'M94 54c1 6 4 9 10 10-6 1-9 4-10 10-1-6-4-9-10-10 6-1 9-4 10-10Z') + L('a3', 'M24 52c1 5 3 7 8 8-5 1-7 3-8 8-1-5-3-7-8-8 5-1 7-3 8-8Z') + L('a4', 'M14 80c30-3 62-3 92 0');
  const wave = '<svg viewBox="0 0 120 8" preserveAspectRatio="none"><path d="M0 4 Q 5 0 10 4 T 20 4 T 30 4 T 40 4 T 50 4 T 60 4 T 70 4 T 80 4 T 90 4 T 100 4 T 110 4 T 120 4"/></svg>';
  function html(c, fresh) {
    const ask = standalone() && perm() === 'default';
    return '<div class="bc-wrap" data-bc="' + esc(c.id) + '">' + (fresh ? '<div class="bc-new" aria-hidden="true">' + wave + '<span>جديد</span>' + wave + '</div>' : '')
      + '<p class="bc-when">من سَنَد</p>'
      + '<article class="bc' + (fresh ? ' draw' : '') + '"><button class="bc-x" aria-label="اقفل الرسالة"><svg viewBox="0 0 20 20" width="14" height="14"><path d="M5 5l10 10M15 5 5 15" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg></button>'
      + (c.tag ? '<div class="bc-top"><span class="bc-tag" style="--c:' + esc(c.color || '#d97757') + '">' + esc(c.tag) + '</span>' + (c.status ? '<span class="bc-st ' + c.status + '">' + (c.status === 'ready' ? 'جاهز ✓' : 'بيتجهز…') + '</span>' : '') + '</div>' : '')
      + '<svg class="bc-art" viewBox="0 0 120 84" width="104" height="73" aria-hidden="true">' + (ART[c.art] || ART.done) + '</svg>'
      + '<h3>' + esc(c.title) + '</h3><p class="bc-tx">' + esc(c.text) + '</p>'
      + (c.b ? '<ul><li><a class="bc-bt" href="' + esc(c.b.href || (c.b.say ? '#chat' : c.next && App.SUBJ && App.SUBJ.some(s => s.id === c.next) ? '#subject/' + c.next : '#finals')) + '"' + (c.b.say ? ' data-bsay="' + esc(c.b.say) + '"' : '') + '>' + esc(c.b.t) + '</a><span>' + esc(c.b.d) + '</span></li></ul>' : '')
      + (ask ? '<button class="bc-bell">🔔 فعّل الإشعارات عشان توصلك الرسالة الجاية</button>' : '')
      + '</article></div>';
  }
  function bind(wrap, c) {
    const done = () => { add(ACK, c.id); document.querySelectorAll('[data-bc="' + c.id + '"]').forEach(w => { w.classList.add('out'); setTimeout(() => w.remove(), 260); }); };
    wrap.querySelector('.bc-x').onclick = () => { try { U.haptic && U.haptic(); } catch (e) { /* */ } done(); };
    const a = wrap.querySelector('.bc-bt'); if (a && a.dataset.bsay) a.addEventListener('click', e => { e.preventDefault(); App.pendingSay = a.dataset.bsay; Router.go('chat'); });
    const bell = wrap.querySelector('.bc-bell');
    if (bell) bell.onclick = async () => { bell.remove(); try { const r = await Notification.requestPermission(); if (r === 'granted') { regSync(); show('تمام يا ' + (name() || 'صاحبي') + ' 🔔', 'من هنا هبعتلك بعد كل امتحان والجديد في مذاكِر.'); } } catch (e) { /* */ } };
  }
  function put(where, c) {
    if (!where || where.querySelector('[data-bc]')) return;
    const fresh = !get(SEEN).includes(c.id); add(SEEN, c.id); markNow(c.id);
    where.insertAdjacentHTML('afterbegin', html(c, fresh));
    bind(where.querySelector('[data-bc]'), c);
    if (/^after-/.test(c.id)) B.meta('notified-done-' + c.id.split('-')[1], 1);
  }
  function place(view, r) {
    const c = current(); if (!c || !r || !view) return;
    /* شكل دُفعة: الجواب في المحادثة بس (المحادثة هي البداية)، مش متكرر في «المذاكرة» */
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
    loadReady(); setInterval(loadReady, 5 * 6e4);
    /* الكارت بيتقلب لوحده بعد الساعة 12 حتى لو الصفحة مفتوحة */
    setInterval(() => { const c = current(), w = document.querySelector('[data-bc]'); if ((c && (!w || w.dataset.bc !== c.id)) || (!c && w)) refresh(); }, 6e4);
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
