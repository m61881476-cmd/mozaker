/* ☃️ سَنَد (بكسل آرت) بيعمل رجل التلج، فوق صفحة «امتحني» على طول (من غير سحب).
   - بيظهر في صفحة اختيار الامتحان بس (#quiz من غير run/result)، ولحد آخر يوم الجمعة 25/12 بتوقيت القاهرة.
   - المشهد بيشتغل لوحده أول ما الصفحة تفتح: كورة تحت، الراس، البرنيطة، الجزرة، ونطّة فرحة، وبيتعاد كل شوية.
     ولو دوست عليه بيتعاد من الأول. ولو الجهاز على «تقليل الحركة» بيظهر المشهد خلصان من غير حركة.
   - ?at=… بيجرّب أي وقت. */
(function () {
  'use strict';
  const U = self.UI, App = self.App; if (!U || !App) return;
  const RM = matchMedia('(prefers-reduced-motion: reduce)');
  const CELL = 3, GW = 64, GH = 30, GROUND = 27;   /* شبكة البكسل */
  const END = Date.parse('2026-12-26T00:00:00+02:00');   /* آخر يوم الجمعة 25/12 (القاهرة) */
  const at = () => { try { const m = /[?&]at=([^&#]+)/.exec(location.search); const t = m ? Date.parse(decodeURIComponent(m[1])) : NaN; return isNaN(t) ? Date.now() : t; } catch (e) { return Date.now(); } };

  const C = {
    G: '#ffcf3f', H: '#1d1a22', S: '#c9784d', E: '#111', J: '#0f8a63', L: '#f3efe0', B: '#ffcf3f', P: '#23303a',
    W: '#f4f8ff', w: '#c4d8f6', o: '#7d9fd3', K: '#2b2b2b', k: '#4a4a4a', O: '#e8792f', D: '#111'
  };
  /* سند: 12×16. فريم 0 عادي، فريم 1 إيده اليمين فوق (بيرمي/بيحط) */
  const SANAD = [[
    '..HHH.HHHH..',
    '.HHHHHHHHHH.',
    '.HHHHHHHHHH.',
    '.HHSSSSSSHH.',
    '.HGGGSSGGGH.',
    '.SGEGGGGEGS.',
    '.SGGGSSGGGS.',
    '.SSSSSSSSSS.',
    '..SSSSSSSS..',
    '.JJJJLLJJJJ.',
    'JJJJJBJJJJJJ',
    'JJJJJJJJJJJJ',
    'SJJJJBJJJJJS',
    '.JJJJJJJJJJ.',
    '..PPP..PPP..',
    '..PPP..PPP..'
  ], [
    '..HHH.HHHH.S',
    '.HHHHHHHHHHJ',
    '.HHHHHHHHHHJ',
    '.HHSSSSSSHHJ',
    '.HGGGSSGGGHJ',
    '.SGEGGGGEGSJ',
    '.SGGGSSGGGSJ',
    '.SSSSSSSSSSJ',
    '..SSSSSSSS..',
    '.JJJJLLJJJJ.',
    'JJJJJBJJJJJ.',
    'JJJJJJJJJJJ.',
    'SJJJJBJJJJ..',
    '.JJJJJJJJJJ.',
    '..PPP..PPP..',
    '..PPP..PPP..'
  ]];
  const HAT = ['.KKKKK.', '.KKKKK.', '.KkkkK.', 'KKKKKKK'];

  let cv, ctx, raf = 0, dpr = 1, t0 = 0;
  const px = (x, y, c) => { ctx.fillStyle = c; ctx.fillRect(Math.round(x) * CELL * dpr, Math.round(y) * CELL * dpr, CELL * dpr, CELL * dpr); };
  function sprite(rows, x, y) { rows.forEach((r, j) => { for (let i = 0; i < r.length; i++) { const k = r[i]; if (k !== '.') px(x + i, y + j, C[k]); } }); }
  function ball(cx, by, r) {   /* كورة تلج قاعدها على by، بحدود زرقا عشان تبان في الوضع الفاتح */
    const cy = by - r, R = r * r + r * 0.6, inn = (x, y) => x * x + y * y <= R;
    for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) {
      if (!inn(x, y)) continue;
      const edge = !inn(x + 1, y) || !inn(x - 1, y) || !inn(x, y + 1) || !inn(x, y - 1);
      px(cx + x, cy + y, edge ? C.o : (x + y > r * 0.55) ? C.w : C.W);
    }
  }
  const ease = t => 1 - Math.pow(1 - Math.min(1, Math.max(0, t)), 3);
  const bounce = t => { t = Math.min(1, Math.max(0, t)); if (t < .7) return (t / .7) * (t / .7); const u = (t - .85) / .15; return 1 - .12 * (1 - u * u); };

  /* المشهد عند الزمن t (ms). pull: لو لسه بيسحب (0..1) */
  const SX = 19, MX = 40;   /* مكان سند ورجل التلج */
  const flakes = Array.from({ length: 14 }, (_, i) => ({ x: (i * 37) % GW, s: .004 + (i % 5) * .0015, o: i * 13 }));
  function draw(t, pull) {
    ctx.clearRect(0, 0, cv.width, cv.height);
    /* تلج بيقع */
    const tt = performance.now();
    flakes.forEach(f => { const y = ((tt * f.s + f.o) % (GH + 4)) - 2; px((f.x + Math.sin((tt / 900) + f.o) * 1.5 + GW) % GW, y, 'rgba(220,232,255,.55)'); });
    /* الأرض */
    for (let x = 6; x < GW - 6; x++) px(x, GROUND + 1, (x % 3) ? C.W : C.w);
    if (pull != null) {   /* لسه بيسحب: سند نازل من فوق */
      const y = -16 + (GROUND - 15 + 16) * ease(pull);
      sprite(SANAD[0], SX, y);
      return;
    }
    const T = [0, 380, 820, 1200, 1650, 2050, 2650];
    /* سند */
    let sy = GROUND - 15, fr = 0;
    if (t < T[1]) sy = (GROUND - 15) - 3 * (1 - bounce(t / T[1]));
    if ((t > T[1] && t < T[1] + 220) || (t > T[2] && t < T[2] + 200) || (t > T[3] && t < T[3] + 300) || (t > T[4] && t < T[4] + 300)) fr = 1;
    if (t > T[5]) { const h = (t - T[5]) % 300; sy -= Math.sin(Math.PI * h / 300) * 3; fr = ((t - T[5]) % 600) < 300 ? 1 : 0; }
    /* الكورة الكبيرة: بتتدحرج من عند سند */
    if (t > T[1]) { const k = ease((t - T[1]) / 420); ball(SX + 12 + (MX - SX - 12) * k, GROUND + 1, 2 + Math.round(3 * k)); }
    /* الراس: بتقع من فوق */
    if (t > T[2]) { const k = bounce((t - T[2]) / 380); ball(MX, (GROUND - 9) * k + (-6) * (1 - k), 3); }
    /* البرنيطة: طايرة في قوس من إيد سند */
    if (t > T[3]) {
      const k = ease((t - T[3]) / 420), x = SX + 11 + (MX - 3 - SX - 11) * k, y = (GROUND - 15) + (-3) * k - 9 * Math.sin(Math.PI * k);
      sprite(HAT, x, y);
    }
    /* العين والجزرة */
    if (t > T[3] + 420) { px(MX - 1, GROUND - 13, C.D); px(MX + 1, GROUND - 13, C.D); }
    if (t > T[4]) { const k = ease((t - T[4]) / 300); px(MX - 1 - Math.round(3 * (1 - k)), GROUND - 11, C.O); if (k > .6) px(MX - 2, GROUND - 11, C.O); }
    sprite(SANAD[fr], SX, sy);
    /* ✨ في الآخر */
    if (t > T[5] + 150) { const a = ((t - T[5]) / 200) % 2 < 1; if (a) { px(MX + 6, GROUND - 18, '#ffd76a'); px(MX - 7, GROUND - 15, '#ffd76a'); } else { px(MX + 5, GROUND - 16, '#ffd76a'); px(MX + 7, GROUND - 13, '#ffd76a'); } }
    /* بلونة كلام */
    if (t > T[5] + 300) {
      ctx.direction = 'rtl'; ctx.font = 'bold ' + (11 * dpr) + 'px ' + getComputedStyle(document.body).fontFamily;
      ctx.fillStyle = getComputedStyle(document.body).color; ctx.textAlign = 'center';
      ctx.fillText('يلا نمتحن ☃️', (SX + 6) * CELL * dpr, 4 * CELL * dpr + 8 * dpr);
    }
  }
  const DUR = 3400, GAP = 2600;   /* مدة المشهد، والوقفة قبل ما يتعاد */

  function mount(view) {
    cancelAnimationFrame(raf);
    const card = document.createElement('div'); card.className = 'snowcard tap'; card.setAttribute('role', 'img'); card.setAttribute('aria-label', 'سند بيعمل رجل التلج');
    cv = document.createElement('canvas'); card.appendChild(cv);
    dpr = Math.min(3, window.devicePixelRatio || 1);
    cv.width = GW * CELL * dpr; cv.height = GH * CELL * dpr;
    cv.style.width = GW * CELL + 'px'; cv.style.height = GH * CELL + 'px';
    ctx = cv.getContext('2d'); ctx.imageSmoothingEnabled = false;
    const nav = view.querySelector('.nav'); nav ? nav.after(card) : view.prepend(card);
    card.addEventListener('click', () => { t0 = performance.now(); if (U.haptic) try { U.haptic(8); } catch (e) {} });
    t0 = performance.now() + 250;
    const loop = now => {
      if (!card.isConnected) return;
      if (RM.matches) { draw(DUR, null); return; }
      let t = now - t0; if (t > DUR + GAP) { t0 = now; t = 0; }
      draw(Math.max(0, t), null);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
  }
  const prev = App.afterRender;
  App.afterRender = (view, r) => {
    if (prev) prev(view, r);
    if (r && r.name === 'quiz' && !r.q.run && !r.q.result && !r.q.go && at() < END) mount(view);
  };
  const play = () => { t0 = performance.now(); };
  self.MZSnow = { play };
})();
