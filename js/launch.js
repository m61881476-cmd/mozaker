/* 🚀 شيت الإطلاق الكبير + 🎁 الهدية
   - شيت غامق من تحت: فوق لقطات ملوّنة بتتقلب بسرعة (ورقة امتحان، موجة صوت، خطة)، وبعدها سَنَد لابس شتوي وبيتزحلق قدام الهرم.
     تحتها «جديد»، العنوان، سطر، و3 نقط، وزرار كبير و«بعدين». «بعدين» بيرجّعه الفتحة الجاية، والـ X أو الزرار بيقفلوه خالص.
   - الهدية: تجربة مجانية لمادة الامتحان الحالية بس (Sub.trial)، لحد ما امتحانها يخلص. وكارت صغير في الرئيسية والمراجعات.
   - ?launch يعرض الشيت للتجربة. مفيش إشعارات من هنا. */
(function () {
  'use strict';
  const U = self.UI, App = self.App; if (!U || !App) return;
  const { esc, Store, Router, haptic } = U;
  const D = () => Store.data;
  const ID = 'launch-3690';
  const reduced = () => document.documentElement.dataset.motion === 'reduce' || matchMedia('(prefers-reduced-motion:reduce)').matches;
  const SUBN = { prod: 'الإنتاج', law: 'القانون', mkt: 'التسويق', stat: 'الإحصاء', eco: 'الاقتصاد', acc: 'المحاسبة' };
  const trialSid = () => (self.Sub && Sub.openToday && Sub.openToday()[0]) || '';
  const isSub = () => !!(self.Sub && Sub.on && Sub.on());
  const untilTxt = sid => { const t = self.Sub && Sub.trialUntil && Sub.trialUntil(sid); if (!t) return ''; const d = new Date(t), c = new Date(d.toLocaleString('en-US', { timeZone: 'Africa/Cairo' })), h = c.getHours(); return 'لحد الساعة ' + (h > 12 ? h - 12 : h) + (h >= 12 ? ' الضهر' : ' الصبح') + ' (نهاية الامتحان)'; };

  /* ================= المشهد: سَنَد بيتزحلق قدام الهرم ================= */
  const IMG = new Image(); IMG.src = 'icons/char.png';
  function ride(canvas, opts) {
    opts = opts || {};
    const g = canvas.getContext('2d'), dpr = Math.min(2, devicePixelRatio || 1);
    let W = 0, Hh = 0, raf = 0, t0 = 0, stop = false;
    const size = () => { const r = canvas.getBoundingClientRect(); W = r.width; Hh = r.height; canvas.width = W * dpr; canvas.height = Hh * dpr; g.setTransform(dpr, 0, 0, dpr, 0, 0); };
    size();
    const rnd = (a, b) => a + Math.random() * (b - a);
    const stars = Array.from({ length: 70 }, () => ({ x: Math.random(), y: Math.random() * 0.55, r: rnd(0.4, 1.4), p: Math.random() * 6 }));
    const snow = Array.from({ length: 90 }, () => ({ x: Math.random(), y: Math.random(), v: rnd(0.02, 0.06), r: rnd(0.8, 2.2), s: Math.random() * 6 }));
    const wins = Array.from({ length: 46 }, (_, i) => ({ b: i % 9, y: Math.random(), on: Math.random() > 0.35 }));
    const spray = [];
    /* الأرض: منحدر ثلج من فوق شمال لتحت يمين، فيه مطب صغير */
    const slope = x => Hh * (0.66 + 0.16 * (x / W)) - Math.max(0, 14 * Math.sin(Math.PI * Math.min(1, Math.max(0, (x - W * 0.55) / (W * 0.14)))));
    function sky(t) {
      const gr = g.createLinearGradient(0, 0, 0, Hh);
      gr.addColorStop(0, '#0d1240'); gr.addColorStop(0.45, '#3b1f73'); gr.addColorStop(0.72, '#c2456f'); gr.addColorStop(0.86, '#ff9a5a'); gr.addColorStop(1, '#ffd29a');
      g.fillStyle = gr; g.fillRect(0, 0, W, Hh);
      /* شفق أخضر بيتموّج */
      g.save(); g.globalAlpha = 0.33; g.globalCompositeOperation = 'lighter';
      for (let k = 0; k < 3; k++) {
        const a = g.createLinearGradient(0, Hh * 0.08, 0, Hh * 0.4); a.addColorStop(0, 'rgba(60,255,190,0)'); a.addColorStop(0.5, k === 1 ? 'rgba(90,200,255,.55)' : 'rgba(60,255,190,.6)'); a.addColorStop(1, 'rgba(60,255,190,0)');
        g.fillStyle = a; g.beginPath(); g.moveTo(0, Hh * 0.18);
        for (let x = 0; x <= W; x += 12) g.lineTo(x, Hh * (0.16 + 0.06 * k) + Math.sin(x / 70 + t * 0.6 + k * 2) * 12 + Math.sin(x / 31 + t * 1.1) * 5);
        g.lineTo(W, Hh * 0.42); g.lineTo(0, Hh * 0.42); g.closePath(); g.fill();
      }
      g.restore();
      stars.forEach(s => { g.globalAlpha = 0.5 + 0.5 * Math.sin(t * 2 + s.p); g.fillStyle = '#fff'; g.fillRect(s.x * W, s.y * Hh, s.r, s.r); });
      g.globalAlpha = 1;
      /* القمر */
      g.fillStyle = '#fff6d8'; g.beginPath(); g.arc(W * 0.8, Hh * 0.2, Math.min(W, Hh) * 0.06, 0, 7); g.fill();
      g.fillStyle = 'rgba(255,246,216,.15)'; g.beginPath(); g.arc(W * 0.8, Hh * 0.2, Math.min(W, Hh) * 0.11, 0, 7); g.fill();
    }
    function pyramids() {
      const base = Hh * 0.7;
      [[0.18, 0.2, '#7a3b52', '#f2a65a'], [0.42, 0.27, '#6a2f4d', '#ffb86b'], [0.62, 0.15, '#7a3b52', '#f2a65a']].forEach(([cx, hw, c1, c2]) => {
        const x = W * cx, w = W * hw, h = w * 0.62;
        g.fillStyle = c1; g.beginPath(); g.moveTo(x - w / 2, base); g.lineTo(x, base - h); g.lineTo(x + w / 2, base); g.closePath(); g.fill();
        g.fillStyle = c2; g.globalAlpha = 0.55; g.beginPath(); g.moveTo(x, base - h); g.lineTo(x + w / 2, base); g.lineTo(x + w * 0.12, base); g.closePath(); g.fill(); g.globalAlpha = 1;
        g.fillStyle = '#fff'; g.globalAlpha = 0.85; g.beginPath(); g.moveTo(x, base - h); g.lineTo(x - w * 0.07, base - h + w * 0.045); g.lineTo(x + w * 0.07, base - h + w * 0.045); g.closePath(); g.fill(); g.globalAlpha = 1;
      });
      /* المدينة بشبابيك منوّرة */
      for (let b = 0; b < 9; b++) { const x = W * (0.66 + b * 0.04), h = Hh * (0.06 + (b * 37 % 9) / 100); g.fillStyle = '#2a1840'; g.fillRect(x, Hh * 0.7 - h, W * 0.035, h); }
      wins.forEach(w => { if (!w.on) return; const x = W * (0.665 + w.b * 0.04) + (w.y * 7 | 0) % 3 * 3, h = Hh * (0.06 + (w.b * 37 % 9) / 100); g.fillStyle = '#ffd36a'; g.fillRect(x, Hh * 0.7 - h * (0.2 + w.y * 0.7), 2.5, 2.5); });
    }
    function ground() {
      g.fillStyle = '#f4f7ff'; g.beginPath(); g.moveTo(0, Hh);
      for (let x = 0; x <= W; x += 6) g.lineTo(x, slope(x)); g.lineTo(W, Hh); g.closePath(); g.fill();
      g.fillStyle = 'rgba(150,170,230,.35)'; g.beginPath();
      for (let x = 0; x <= W; x += 6) g.lineTo(x, slope(x) + 7); g.lineTo(W, Hh); g.lineTo(0, Hh); g.closePath(); g.fill();
      /* شجر صنوبر عليه تلج */
      [0.08, 0.3, 0.9].forEach(fx => { const x = W * fx, y = slope(x); g.fillStyle = '#1f5a4a'; g.beginPath(); g.moveTo(x, y - 34); g.lineTo(x - 12, y - 4); g.lineTo(x + 12, y - 4); g.closePath(); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(x, y - 34); g.lineTo(x - 5, y - 22); g.lineTo(x + 5, y - 22); g.closePath(); g.fill(); });
    }
    function sanad(t) {
      const loop = 6.5, p = ((t % loop) / loop), x = -60 + p * (W + 120), y0 = slope(Math.max(0, Math.min(W, x)));
      const jump = Math.max(0, Math.sin(Math.PI * Math.min(1, Math.max(0, (x - W * 0.62) / (W * 0.2))))) * 34;
      const y = y0 - jump, h = Math.min(86, Hh * 0.3), w = h * 268 / 360, ang = 0.16 + (jump ? -0.25 * Math.sin(t * 6) : 0) + Math.sin(t * 5) * 0.03;
      if (!jump && x > 0 && x < W) for (let i = 0; i < 2; i++) spray.push({ x: x - w * 0.2, y: y - 4, vx: rnd(-90, -30), vy: rnd(-70, -20), l: 1 });
      g.save(); g.translate(x, y); g.rotate(ang);
      /* اللوح */
      g.fillStyle = '#ff7a1a'; g.beginPath(); g.roundRect ? g.roundRect(-w * 0.75, -6, w * 1.5, 8, 4) : g.rect(-w * 0.75, -6, w * 1.5, 8); g.fill();
      g.fillStyle = '#ffd23f'; g.fillRect(-w * 0.5, -4, w, 2);
      /* سَنَد (الرسمة نفسها) */
      g.imageSmoothingEnabled = false;
      if (IMG.complete && IMG.naturalWidth) g.drawImage(IMG, -w / 2, -h - 4, w, h);
      const px = v => v * h / 360, X = v => -w / 2 + px(v), Y = v => -h - 4 + px(v);
      /* طاقية صوف حمرا ببومبوم */
      g.fillStyle = '#e2384d'; g.fillRect(X(30), Y(4), px(208), px(62)); g.fillStyle = '#fff'; g.fillRect(X(30), Y(56), px(208), px(16));
      g.fillStyle = '#ffffff'; g.beginPath(); g.arc(X(134), Y(-6), px(22), 0, 7); g.fill();
      g.fillStyle = '#b8233a'; for (let i = 0; i < 6; i++) g.fillRect(X(46 + i * 34), Y(14), px(10), px(36));
      /* نضارة تزلج */
      g.fillStyle = '#20243a'; g.fillRect(X(40), Y(112), px(188), px(14)); g.fillStyle = '#5fd0ff'; g.fillRect(X(58), Y(104), px(66), px(42)); g.fillRect(X(144), Y(104), px(66), px(42));
      g.fillStyle = 'rgba(255,255,255,.6)'; g.fillRect(X(64), Y(110), px(18), px(10)); g.fillRect(X(150), Y(110), px(18), px(10));
      /* كوفية بتطير */
      g.fillStyle = '#2bb673'; g.fillRect(X(46), Y(186), px(176), px(26));
      const fl = Math.sin(t * 9) * px(10); g.beginPath(); g.moveTo(X(46), Y(190)); g.lineTo(X(-40), Y(176) + fl); g.lineTo(X(-30), Y(206) + fl); g.lineTo(X(46), Y(210)); g.closePath(); g.fill();
      g.fillStyle = '#ffd23f'; g.fillRect(X(70), Y(192), px(14), px(14)); g.fillRect(X(160), Y(192), px(14), px(14));
      g.restore();
    }
    function particles(dt) {
      for (let i = spray.length - 1; i >= 0; i--) { const s = spray[i]; s.x += s.vx * dt; s.y += s.vy * dt; s.vy += 160 * dt; s.l -= dt * 1.6; if (s.l <= 0) { spray.splice(i, 1); continue; } g.globalAlpha = s.l; g.fillStyle = '#fff'; g.fillRect(s.x, s.y, 3, 3); }
      g.globalAlpha = 1;
      snow.forEach(s => { s.y += s.v * dt * 4; if (s.y > 1) { s.y = -0.02; s.x = Math.random(); } g.globalAlpha = 0.85; g.fillStyle = '#fff'; g.beginPath(); g.arc((s.x + Math.sin(s.y * 6 + s.s) * 0.01) * W, s.y * Hh, s.r, 0, 7); g.fill(); });
      g.globalAlpha = 1;
    }
    let last = 0;
    function frame(n) {
      if (stop) return; if (!t0) t0 = n; const t = (n - t0) / 1000, dt = Math.min(0.05, last ? (n - last) / 1000 : 0.016); last = n;
      if (canvas.getBoundingClientRect().width !== W) size();
      sky(t); pyramids(); ground(); sanad(opts.still ? 2.6 : t); particles(dt);
      if (!opts.still) raf = requestAnimationFrame(frame);
    }
    if (reduced()) opts.still = true;
    const go = () => { raf = requestAnimationFrame(frame); };
    if (IMG.complete) go(); else IMG.onload = go;
    return { stop() { stop = true; cancelAnimationFrame(raf); } };
  }

  /* ================= اللقطات الملوّنة السريعة (زي إطلاق الموديلات) ================= */
  const CUTS = [
    { bg: 'radial-gradient(120% 90% at 30% 20%,#ffcf6b 0%,#ff6a3d 38%,#c3245f 70%,#3a0f4a 100%)', svg: '<svg viewBox="0 0 200 140"><g class="lc-paper"><rect x="58" y="16" width="84" height="108" rx="8" fill="#fffaf0"/><rect x="70" y="30" width="44" height="6" rx="3" fill="#ff7a1a"/><g stroke="#ddd3c4" stroke-width="4" stroke-linecap="round"><path d="M88 52h40M88 70h40M88 88h40M88 106h28"/></g><g fill="none" stroke="#1db954" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" class="lc-ticks"><path d="M70 52l5 5 8-10"/><path d="M70 70l5 5 8-10"/><path d="M70 88l5 5 8-10"/></g></g></svg>' },
    { bg: 'radial-gradient(120% 90% at 70% 30%,#7ef9ff 0%,#18b6c9 35%,#1050c8 68%,#120a4a 100%)', svg: '<svg viewBox="0 0 200 140"><circle cx="100" cy="70" r="46" fill="#fff" opacity=".16"/><circle cx="100" cy="70" r="34" fill="#ff8a4c"/><g fill="#fff" class="lc-bars"><rect x="80" y="58" width="6" height="24" rx="3"/><rect x="91" y="50" width="6" height="40" rx="3"/><rect x="102" y="44" width="6" height="52" rx="3"/><rect x="113" y="54" width="6" height="32" rx="3"/></g></svg>' },
    { bg: 'radial-gradient(120% 90% at 40% 70%,#d8ff8a 0%,#3ccf7a 35%,#0f8a73 65%,#08243a 100%)', svg: '<svg viewBox="0 0 200 140"><rect x="52" y="24" width="96" height="92" rx="12" fill="#fffef6"/><rect x="52" y="24" width="96" height="22" rx="12" fill="#ff5a5f"/><g fill="#d7dfd2"><rect x="64" y="56" width="14" height="12" rx="3"/><rect x="84" y="56" width="14" height="12" rx="3"/><rect x="104" y="56" width="14" height="12" rx="3"/><rect x="124" y="56" width="14" height="12" rx="3"/><rect x="64" y="76" width="14" height="12" rx="3"/><rect x="104" y="76" width="14" height="12" rx="3"/><rect x="124" y="76" width="14" height="12" rx="3"/><rect x="64" y="96" width="14" height="12" rx="3"/><rect x="84" y="96" width="14" height="12" rx="3"/></g><rect x="84" y="76" width="14" height="12" rx="3" fill="#ff7a1a" class="lc-day"/></svg>' }
  ];

  function points(sid) {
    const P = [
      ['🎙️', 'كلّم سند بصوتك: يقرالك السؤال، تحسبه إنت، ويصحّحلك خطوة خطوة.'],
      ['🧠', 'يوم الامتحان سند بيركّز في مادتك: الميعاد، والمقالي بإجابته النموذجية، وصح وخطأ السؤال التاني.'],
      ['🗓️', 'بعد كل امتحان بيقلب لوحده على المادة الجاية بخطتها لحد يومها.']
    ];
    if (sid) P.push(['🔒', 'باقي المواد للمشتركين، والهدية بتخلص لوحدها مع نهاية الامتحان.']);
    return P;
  }

  let el = null, R = null;
  function pending() { const d = D(); return d && !(d.launched || {})[ID]; }
  function done(how) { const d = D(); d.launched = d.launched || {}; d.launched[ID] = how || 1; Store.save(); }
  function close(permanent) {
    if (!el) return; if (permanent) done(permanent); if (R) R.stop(); R = null;
    const e = el; el = null; e.classList.add('out'); setTimeout(() => e.remove(), 340);
    setTimeout(() => { if (!explain()) App.afterLaunch && App.afterLaunch(); }, 450);
  }
  function show(force) {
    if (el || (!force && !pending())) return;
    if (document.querySelector('.sheet.on,.tour,.award-pop.on,.lock,.nag,.wn-root')) { if (!force) return; }
    const sid = trialSid(), sub = isSub(), n = esc((D() && (D().nick || D().name) || '').split(' ')[0]);
    el = document.createElement('div'); el.className = 'ln-root';
    el.innerHTML = '<div class="ln-scrim"></div><div class="ln-sheet" role="dialog" aria-modal="true" aria-labelledby="ln-t" tabindex="-1">'
      + '<div class="ln-hero"><div class="ln-cut"></div><canvas class="ln-ride" aria-hidden="true"></canvas><button class="ln-x" aria-label="اقفل"><svg viewBox="0 0 20 20" width="17" height="17"><path d="M4.5 4.5l11 11M15.5 4.5l-11 11" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/></svg></button></div>'
      + '<div class="ln-tx"><span class="ln-tag" style="--i:0">' + (sid ? 'جديد · هدية 🎁' : 'جديد') + '</span>'
      + '<h2 id="ln-t" style="--i:1">' + (sid && !sub ? 'هدية لكل الدفعة' + (n ? ' يا ' + n : '') + ': ' + esc(SUBN[sid]) + ' مفتوح ببلاش' : 'مذاكِر بقى أقوى قبل امتحاناتك') + '</h2>'
      + '<p style="--i:2">' + (sid ? (sub ? (self.Sub && Sub.vip() ? 'إنت VIP وكل حاجة مفتوحة ليك 🤍' : 'إنت مشترك 🤍 وكمان النهارده <b>المراجعة النهائية والنماذج والماراثون بتاعة ' + esc(SUBN[sid]) + '</b> مفتوحة ليك هدية.') + ' والنهارده ' + esc(SUBN[sid]) + ' مفتوح لصحابك ببلاش، ابعتلهم مذاكِر.' : 'المراجعة النهائية، والنماذج، والماراثون، وسند بصوته. كله في ' + esc(SUBN[sid]) + ' ' + esc(untilTxt(sid)) + '.') : 'سند بقى بيكلمك بصوته، وبيركّز معاك في امتحانك، وبيقلب لوحده على اللي بعده.') + '</p>'
      + '<ul>' + points(sub ? '' : sid).map((p, k) => '<li style="--i:' + (k + 3) + '"><span class="ln-ic">' + p[0] + '</span><span>' + p[1] + '</span></li>').join('') + '</ul></div>'
      + '<div class="ln-act"><button class="ln-go">' + (sid && !sub ? '🎁 افتح ' + esc(SUBN[sid]) + ' ببلاش' : 'يلا نذاكر') + '</button><button class="ln-later">بعدين</button></div></div>';
    document.body.appendChild(el);
    const cut = el.querySelector('.ln-cut'), cv = el.querySelector('.ln-ride');
    /* اللقطات الملوّنة، وبعدها الزحلقة */
    let k = 0;
    const next = () => {
      if (!el) return;
      if (k < CUTS.length && !reduced()) { const c = CUTS[k++]; cut.style.background = c.bg; cut.innerHTML = c.svg; cut.classList.remove('in'); void cut.offsetWidth; cut.classList.add('in'); setTimeout(next, 1150); }
      else { cut.classList.add('gone'); cv.classList.add('on'); R = ride(cv); }
    };
    next();
    haptic();
    el.querySelector('.ln-x').onclick = () => close('x');
    el.querySelector('.ln-later').onclick = () => close(false);
    el.querySelector('.ln-go').onclick = () => { close('go'); if (sid && !sub) location.hash = '#final/' + sid; else Router.go('home'); };
    el.querySelector('.ln-scrim').onclick = () => close(false);
    setTimeout(() => { const s = el && el.querySelector('.ln-sheet'); s && s.focus(); }, 60);
  }
  addEventListener('keydown', e => { if (el && e.key === 'Escape') close(false); });

  /* ================= الشرح التوضيحي: جولة قصيرة مرة واحدة، سَنَد بيشاور على الجديد ================= */
  function explain(force) {
    const d = D(), T = App.Tour; if (!d || !T || T.on) return false;
    if (!force && (d.launched || {})[ID + '-tour']) return false;
    if (!Router.cur || Router.cur.name !== 'home') { if (!force) return false; }
    d.launched = d.launched || {}; d.launched[ID + '-tour'] = 1; Store.save();
    const sid = trialSid(), sub = isSub();
    T.custom = [
      { mood: 'cheer', prop: 'wave', t: () => 'تعالى أوريك الجديد في <b>30 ثانية</b> 👋' },
      sid && !sub ? { sel: '.trialcard', mood: 'happy', prop: 'stick', t: () => '🎁 <b>هديتك هنا:</b> ' + esc(SUBN[sid]) + ' مفتوح ببلاش ' + esc(untilTxt(sid)) + '. ادخل المراجعة النهائية أو رحلة المراجعة من الزرارين دول.' } : null,
      { sel: '#sbar', mood: 'think', prop: 'think', t: () => 'اسألني هنا أي حاجة ✍️ يوم الامتحان هركّز في مادتك بس: قول «الامتحان الساعة كام؟» أو «سمّعلي المقالي» أو «امتحني صح وغلط».' },
      { sel: '#sbarQ', mood: 'nod', prop: 'stick', t: () => 'و⚡ دي <b>اختصارات سريعة</b>: أسئلة جاهزة بدوسة من غير ما تكتب.' },
      { mood: 'cheer', prop: 'mic', last: true, btn: 'افتح الشات 🎙️', go: 'chat', t: () => 'ولو عايز تذاكر بصوتك 🎙️ افتح الشات ودوس <b>المايك</b>، وقول «اشرحلي سؤال 1». هقرالك السؤال، تحسبه إنت، وأصححلك خطوة خطوة. يلا بينا 💪' }
    ].filter(Boolean);
    setTimeout(() => T.start(), 250);
    return true;
  }

  /* ================= كارت الهدية في الرئيسية والمراجعات ================= */
  App.trialCard = () => {
    const sid = trialSid(); if (!sid || isSub()) return '';
    return '<div class="card trialcard mb"><canvas class="tc-ride" aria-hidden="true"></canvas><div class="tc-in"><span class="tc-tag">🎁 هدية للدفعة</span><b>' + esc(SUBN[sid]) + ' مفتوح ليك ببلاش</b><span class="note">' + esc(untilTxt(sid)) + '. المراجعة النهائية والنماذج والماراثون كلهم.</span>'
      + '<div class="btns"><a class="btn sm" href="#final/' + sid + '">المراجعة النهائية</a>' + (App.journeyOf && App.journeyOf(sid) ? '<a class="btn sm tint" href="#journey/' + sid + '">رحلة المراجعة</a>' : '<a class="btn sm tint" href="#finals">النماذج</a>') + '</div></div></div>';
  };
  const rides = new Set();
  const mountRides = root => { (root || document).querySelectorAll('canvas.tc-ride:not([data-on])').forEach(c => { c.dataset.on = 1; rides.add(ride(c, { still: false })); }); };

  /* ================= بعد ما الهدية تخلص: كارت لغير المشتركين «جربت؟ كمّل» (جوه التطبيق بس، مفيش إشعار) ================= */
  const nowT = () => { try { const m = /[?&]at=([^&#]+)/.exec(location.search || ''); const t = m ? Date.parse(decodeURIComponent(m[1])) : NaN; return isNaN(t) ? Date.now() : t; } catch (e) { return Date.now(); } };
  const ENDED = 'prod';
  function afterCard() {
    if (isSub() || !self.Sub || !Sub.trialUntil) return '';
    const u = Date.parse(Sub.trialUntil(ENDED) || ''), t = nowT(); if (!u || t < u || t - u > 5 * 864e5) return '';
    const d = D(); if ((d.launched || {})['after-' + ENDED]) return '';
    const used = !!((d.launched || {})[ID] === 'go' || (d.journey || {})[ENDED] || Object.keys(d.marathon || {}).includes(ENDED));
    const P = Sub.PRICE || 99;
    return '<div class="card mb aftcard"><button class="aft-x" aria-label="اقفل">×</button><span class="tc-tag">🎓 خلّصت الإنتاج</span>'
      + '<b>' + (used ? 'جربت مراجعة الإنتاج ببلاش، إيه رأيك؟ 👀' : 'الهدية خلصت مع الامتحان 🤍') + '</b>'
      + '<span class="note">الجاي: <b>القانون السبت 26/12</b>، وبعده التسويق والإحصاء والاقتصاد. الاشتراك <b>' + P + ' ج للترم كامل</b> بيفتح كل المواد وفصولها وامتحاناتها لحد آخر الترم.</span>'
      + '<div class="btns"><a class="btn sm" href="#subscribe">اشترك وكمّل</a></div></div>';
  }
  document.addEventListener('click', e => { const x = e.target.closest('.aft-x'); if (!x) return; const d = D(); d.launched = d.launched || {}; d.launched['after-' + ENDED] = 1; Store.save(); const c = x.closest('.aftcard'); c && c.remove(); });

  /* بيظهر أول ما الرئيسية تترسم (بعد كارت المادة)، وقبل «الجديد» */
  let tried = false;
  const prev = App.afterRender;
  App.afterRender = (view, r) => {
    if (prev) prev(view, r);
    rides.forEach(x => x.stop()); rides.clear();
    if (r && (r.name === 'home') && trialSid() && !isSub() && view && !view.querySelector('.trialcard')) {
      const hero = view.querySelector('.hero, .fcard, .card'); const h = App.trialCard();
      if (h) { if (hero) hero.insertAdjacentHTML('afterend', h); else view.insertAdjacentHTML('afterbegin', h); }
    }
    if (r && r.name === 'home' && view && !view.querySelector('.aftcard')) { const h = afterCard(); if (h) { const hero = view.querySelector('.hero, .fcard, .card'); if (hero) hero.insertAdjacentHTML('afterend', h); else view.insertAdjacentHTML('afterbegin', h); } }
    if (view) mountRides(view);
    if (r && (r.name === 'home' || r.name === 'chat') && !tried) { tried = true; setTimeout(() => { try { if (D() && D().tourDone !== false && !(App.Family && App.Family.pending())) show(); } catch (e) {} }, 700); }
    /* لو الشيت اتقفل وهو برا الرئيسية: الشرح التوضيحي أول ما يرجع لها */
    else if (r && r.name === 'home' && !el && !pending() && D() && !(App.Family && App.Family.pending()) && !(D().launched || {})[ID + '-tour']) setTimeout(() => { if (!document.querySelector('.ln-root,.wn,.sheet.on,.tour')) explain(); }, 900);
  };
  try { if (/[?&]launch\b/.test(location.search)) setTimeout(() => show(true), 1200); } catch (e) {}

  App.Launch = { show, close, pending, ride, explain, ID };
})();
