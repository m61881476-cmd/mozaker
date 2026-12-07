/* مذاكِر — البورد: شرح بيتكتب ويترسم قدامك (سطور، معادلات، جداول، رسومات بيانية) ومعاه صوت عربي وكلام مكتوب تحته.
   الدرس = مشاهد، وكل مشهد خطوات: [النوع، المحتوى، الكلام المنطوق، خيارات] */
(function () {
  'use strict';
  const E = self.Engine, U = self.UI;
  const { $, $$, esc, icon, Store, Router, header, Char, haptic } = U;
  const D = () => Store.data;
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const NS = 'http://www.w3.org/2000/svg';

  /* المواد اللي ليها سبورة بيضا بالقلم + صوت بشري متسجل */
  const WB_SUBJ = ['acc'], NV_SUBJ = ['acc', 'law', 'eco']; /* NV_SUBJ: المواد اللي ليها صوت مسجل (lectures/voice/<المادة>) */
  /* ---------- الدروس المتاحة ---------- */
  const scenesOf = lid => { for (const s of App.BUILT || []) if (s.boards && s.boards[lid]) return s.boards[lid]; return null; };
  const norm = st => Array.isArray(st) ? { k: st[0], v: st[1], say: st[2] || '', o: st[3] || {} } : st;

  /* ---------- الصوت ---------- */
  const LAT = { yd: 'واي دي', y: 'واي', c: 'سي', i: 'آي', g: 'جي', s: 'إس', t: 'تي', r: 'آر', b: 'بي', a: 'إيه', k: 'كيه', l: 'إل', d: 'دي', m: 'إم', e: 'إي', x: 'إكس', p: 'بي', mlr: 'إم إل آر', is: 'آي إس', lm: 'إل إم', gdp: 'جي دي بي', gnp: 'جي إن بي', ndp: 'إن دي بي', ms: 'إم إس', md: 'إم دي', mpc: 'إم بي سي', mps: 'إم بي إس', apc: 'إيه بي سي', aps: 'إيه بي إس', ad: 'إيه دي', as: 'إيه إس', m1: 'إم واحد', m2: 'إم اتنين' };
  /** يجهز النص للنطق: الرموز تتقري بالعربي */
  function speakable(t) {
    return String(t || '').replace(/[«»*]/g, '').replace(/Ā|A̅/g, ' إيه بار ').replace(/Δ/g, ' التغير في ')
      .replace(/(\d)\s*[−-]\s*(\d)/g, '$1 ناقص $2').replace(/[\u{1F000}-\u{1FAFF}\u2600-\u27BF\u2460-\u24FF\u2B00-\u2BFF\uFE0F\u200D✓✗]/gu, ' ').replace(/←/g, '، ').replace(/ح\//g, 'حساب ').replace(/=/g, ' يساوي ').replace(/\+/g, ' زائد ').replace(/[×*]/g, ' في ').replace(/÷/g, ' على ').replace(/%/g, ' في المية ').replace(/−/g, ' ناقص ')
      .replace(/[A-Za-z][A-Za-z0-9]*/g, w => LAT[w.toLowerCase()] || w).replace(/\s+/g, ' ').trim();
  }
  /* صوت بشري (Neural) متسجل مسبقًا لكل جملة: lectures/voice/<المادة>/<hash>.mp3 + index.json {hash: ms} */
  const NV = { base: 'lectures/voice/', maps: {}, el: null, sid: null };
  NV.hash = t => { let h = 0x811c9dc5; for (let i = 0; i < t.length; i++) { h ^= t.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; } return ('0000000' + h.toString(16)).slice(-8); };
  NV.load = sid => { if (NV.maps[sid] !== undefined) return Promise.resolve(NV.maps[sid]); NV.maps[sid] = null; return fetch(NV.base + sid + '/index.json').then(r => r.ok ? r.json() : null).then(m => (NV.maps[sid] = m)).catch(() => null); };
  NV.audio = () => NV.el || (NV.el = new Audio());
  NV.unlock = () => { try { const a = NV.audio(); a.muted = true; a.src = NV.base + 'silence.mp3'; const p = a.play(); p && p.catch(() => {}); setTimeout(() => { a.muted = false; }, 60); } catch (e) {} };
  NV.ms = (sid, text) => { const m = NV.maps[sid]; return m ? m[NV.hash(text)] || 0 : 0; };
  NV.say = (sid, text, rate) => new Promise(res => {
    const ms = NV.ms(sid, text); if (!ms) return res(false);
    const a = NV.audio(); let done = false; const fin = ok => { if (done) return; done = true; a.onended = a.onerror = null; clearTimeout(t); res(ok); };
    a.onended = () => fin(true); a.onerror = () => fin(false);
    a.src = NV.base + sid + '/' + NV.hash(text) + '.mp3'; a.muted = false; a.playbackRate = rate || 1;
    const p = a.play(); p && p.catch(() => fin(false));
    const t = setTimeout(() => fin(true), ms / (rate || 1) + 4000);
  });
  NV.stop = () => { try { if (NV.el) { NV.el.onended && NV.el.onended(); NV.el.pause(); } } catch (e) {} };
  const Voice = {
    v: null, ready: false, ok: null, fails: 0, unlocked: false,
    has: () => 'speechSynthesis' in self && typeof SpeechSynthesisUtterance !== 'undefined',
    pick() {
      if (!this.has()) return null;
      let all = []; try { all = speechSynthesis.getVoices() || []; } catch (e) {}
      const vs = all.filter(v => /^ar([-_]|$)/i.test(v.lang || ''));
      const pref = ['ar-EG', 'ar-SA', 'ar-001', 'ar-XA', 'ar-AE'], L = v => String(v.lang).replace('_', '-');
      const rank = v => { const k = pref.findIndex(p => L(v).toLowerCase().startsWith(p.toLowerCase())); return k < 0 ? 9 : k; };
      vs.sort((a, b) => rank(a) - rank(b) || (b.localService ? 1 : 0) - (a.localService ? 1 : 0));
      this.v = vs[0] || null; this.ready = true; return this.v;
    },
    /** لغة النطق: لو مفيش صوت عربي ظاهر في القايمة بنطلب العربي برضه، وأندرويد بيختار المحرك المناسب */
    lang() { return this.v ? String(this.v.lang).replace('_', '-') : 'ar-SA'; },
    init() { if (!this.has()) { this.ready = true; return; } this.pick(); try { speechSynthesis.addEventListener('voiceschanged', () => { this.pick(); this.note(); }); } catch (e) {} setTimeout(() => this.pick(), 800); },
    note() { if (App.Board && App.Board.onVoices) App.Board.onVoices(); },
    usable() { return this.has() && this.ok !== false; },
    stop() { NV.stop(); try { this.has() && speechSynthesis.cancel(); } catch (e) {} },
    /** آيفون وأندرويد مابيسمحوش بالنطق إلا لو أول جملة اتطلبت جوه ضغطة المستخدم نفسها */
    unlock() {
      if (!this.has()) return;
      try { if (!this.v) this.pick(); const u = new SpeechSynthesisUtterance(' '); u.volume = 0; u.lang = this.lang(); if (this.v) u.voice = this.v; speechSynthesis.resume && speechSynthesis.resume(); speechSynthesis.speak(u); this.unlocked = true; } catch (e) {}
    },
    fail() { this.fails++; if (this.ok !== true && this.fails >= 2) { this.ok = false; this.note(); } },
    /** ينطق جملة ويرجع لما تخلص. لو النطق ماشتغلش بيستنى الوقت التقديري عشان الشرح المكتوب يمشي بنفس الإيقاع */
    say(text, rate) {
      const est = Board.estimate(text, rate);
      if (!this.usable() || !text) return wait(est);
      return new Promise(res => {
        const t0 = Date.now(); let done = false, started = false;
        const fin = () => { if (done) return; done = true; clearTimeout(tm); clearTimeout(wd); const left = est * (started ? 0.5 : 1) - (Date.now() - t0); if (left > 0) setTimeout(res, left); else res(); };
        const tm = setTimeout(fin, est * 1.9 + 2500);
        const wd = setTimeout(() => { if (!started && !done) { let sp = false; try { sp = speechSynthesis.speaking || speechSynthesis.pending; } catch (e) {} if (!sp) { this.fail(); fin(); } } }, 3500);
        try {
          const u = new SpeechSynthesisUtterance(speakable(text)); if (this.v) u.voice = this.v; u.lang = this.lang(); u.rate = Math.min(2, Math.max(0.5, rate)); u.pitch = 1; u.volume = 1;
          u.onstart = () => { started = true; if (this.ok !== true) { this.ok = true; this.fails = 0; this.note(); } };
          u.onend = () => { if (!started && Date.now() - t0 < 400) this.fail(); fin(); };
          u.onerror = e => { const k = e && e.error; if (k !== 'interrupted' && k !== 'canceled' && !started) this.fail(); fin(); };
          Voice.cur = u; speechSynthesis.resume && speechSynthesis.resume(); speechSynthesis.speak(u);
        } catch (e) { this.fail(); fin(); }
      });
    }
  };

  /* ---------- رسم الخطوات ---------- */
  /** نص فيه *تمييز* يتحول لأجزاء */
  function segs(t) { const out = []; String(t).split(/(\*[^*]+\*)/).forEach(p => { if (!p) return; if (p[0] === '*' && p.length > 2) out.push({ t: p.slice(1, -1), hi: 1 }); else out.push({ t: p }); }); return out; }
  /** يكتب النص حرف حرف */
  function type(el, text, ms, skip) {
    const S = segs(text), spans = S.map(s => { const sp = document.createElement('span'); if (s.hi) sp.className = 'hi'; el.appendChild(sp); return sp; });
    const total = S.reduce((a, s) => a + s.t.length, 0);
    if (!ms || skip()) { S.forEach((s, i) => { spans[i].textContent = s.t; }); return Promise.resolve(); }
    const cur = document.createElement('i'); cur.className = 'bd-cur'; el.appendChild(cur);
    return new Promise(res => {
      const t0 = performance.now(); let shown = 0;
      const tick = () => {
        const n = skip() ? total : Math.min(total, Math.ceil((performance.now() - t0) / ms * total));
        if (n !== shown) { shown = n; let left = n; S.forEach((s, i) => { const k = Math.min(left, s.t.length); spans[i].textContent = s.t.slice(0, k); left -= k; }); }
        if (n >= total) { cur.remove(); res(); } else requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    });
  }
  const line = (cls, o) => { const d = document.createElement('div'); d.className = 'bd-l ' + cls + (o && o.c ? ' c-' + o.c : '') + (o && o.sm ? ' sm' : '') + (o && o.ce ? ' ce' : ''); return d; };
  /* رسم بياني: كل العناصر خطوط ونقط على محورين */
  function graphEl(g) {
    const W = 340, H = g.h || 236, L = 40, R = 16, T = 18, B = 32;
    const svg = document.createElementNS(NS, 'svg'); svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H); svg.setAttribute('class', 'bd-g'); svg.setAttribute('direction', 'ltr');
    svg._m = { W, H, L, R, T, B, xmax: g.xmax || 10, ymax: g.ymax || 10, X: x => L + (x / (g.xmax || 10)) * (W - L - R), Y: y => H - B - (y / (g.ymax || 10)) * (H - T - B) };
    return svg;
  }
  function sv(svg, tag, attrs, text) { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); if (text != null) e.textContent = text; svg.appendChild(e); return e; }
  function drawLine(svg, x1, y1, x2, y2, cls, ms, skip) {
    const e = sv(svg, 'line', { x1, y1, x2, y2, class: cls });
    const len = Math.hypot(x2 - x1, y2 - y1);
    if (!ms || skip()) return Promise.resolve(e);
    e.style.strokeDasharray = len; e.style.strokeDashoffset = len; e.getBoundingClientRect(); e.style.transition = 'stroke-dashoffset ' + ms + 'ms ease'; e.style.strokeDashoffset = 0;
    return new Promise(res => { const t0 = performance.now(); const ck = () => { if (skip() || performance.now() - t0 >= ms) { e.style.transition = 'none'; if (!/dash/.test(cls)) e.style.strokeDasharray = ''; e.style.strokeDashoffset = 0; res(e); } else requestAnimationFrame(ck); }; ck(); });
  }
  async function graphAdd(svg, v, ms, skip) {
    const m = svg._m, c = v.c || 'w';
    if (v.line) {
      const [x1, y1, x2, y2] = v.line; await drawLine(svg, m.X(x1), m.Y(y1), m.X(x2), m.Y(y2), 'ln c-' + c + (v.dash ? ' dash' : ''), ms, skip);
      if (v.label) { const at = v.at === 'start' ? [x1, y1] : [x2, y2]; sv(svg, 'text', { x: m.X(at[0]) + (v.dx || 4), y: m.Y(at[1]) + (v.dy || -5), class: 'tx c-' + c, 'text-anchor': v.anchor || 'start' }, v.label); }
    }
    if (v.pt) {
      const [x, y] = v.pt;
      if (v.guides !== false) { await drawLine(svg, m.X(x), m.Y(y), m.X(x), m.Y(0), 'ln dash c-' + c, ms / 2, skip); await drawLine(svg, m.X(x), m.Y(y), m.X(0), m.Y(y), 'ln dash c-' + c, ms / 2, skip); }
      sv(svg, 'circle', { cx: m.X(x), cy: m.Y(y), r: 4.2, class: 'pt c-' + c });
      if (v.label) sv(svg, 'text', { x: m.X(x) + (v.dx == null ? 7 : v.dx), y: m.Y(y) + (v.dy == null ? -7 : v.dy), class: 'tx b c-' + c }, v.label);
      if (v.xl != null) sv(svg, 'text', { x: m.X(x), y: m.H - m.B + 14, class: 'tx sm c-' + c, 'text-anchor': 'middle' }, v.xl);
      if (v.yl != null) sv(svg, 'text', { x: m.L - 5, y: m.Y(y) + 4, class: 'tx sm c-' + c, 'text-anchor': 'end' }, v.yl);
    }
    if (v.xtick) sv(svg, 'text', { x: m.X(v.xtick[0]), y: m.H - m.B + 14, class: 'tx sm c-' + c, 'text-anchor': 'middle' }, v.xtick[1] == null ? v.xtick[0] : v.xtick[1]);
    if (v.ytick) sv(svg, 'text', { x: m.L - 5, y: m.Y(v.ytick[0]) + 4, class: 'tx sm c-' + c, 'text-anchor': 'end' }, v.ytick[1] == null ? v.ytick[0] : v.ytick[1]);
    if (v.arrow) { const [x1, y1, x2, y2] = v.arrow, X1 = m.X(x1), Y1 = m.Y(y1), X2 = m.X(x2), Y2 = m.Y(y2), a = Math.atan2(Y2 - Y1, X2 - X1); await drawLine(svg, X1, Y1, X2, Y2, 'ln thin c-' + c, ms, skip); sv(svg, 'polygon', { points: [[X2, Y2], [X2 - 8 * Math.cos(a - 0.45), Y2 - 8 * Math.sin(a - 0.45)], [X2 - 8 * Math.cos(a + 0.45), Y2 - 8 * Math.sin(a + 0.45)]].map(p => p.map(n => n.toFixed(1)).join(',')).join(' '), class: 'ah c-' + c }); }
    if (v.text) sv(svg, 'text', { x: m.X(v.text[0]), y: m.Y(v.text[1]), class: 'tx c-' + c + (v.b ? ' b' : ''), 'text-anchor': v.anchor || 'middle' }, v.text[2]);
  }
  /** يرسم خطوة واحدة في البورد */
  async function render(box, st, dur, skip) {
    const k = st.k, v = st.v, o = st.o || {};
    const add = el => { box.appendChild(el); box.parentElement.scrollTop = box.parentElement.scrollHeight; return el; };
    if (k === 'h') return type(add(line('h', o)), v, dur, skip);
    if (k === 'w') return type(add(line('w', o)), v, dur, skip);
    if (k === 'li') { const l = add(line('w li', o)); return type(l, v, dur, skip); }
    if (k === 'eq') { const l = add(line('eq', o)); l.dir = 'ltr'; return type(l, v, dur, skip); }
    if (k === 'note') { const l = add(line('nt', o)); return type(l, v, dur, skip); }
    if (k === 'sp') { add(line('sp', o)); return; }
    if (k === 'flow') {
      const l = add(line('flow', o)); const per = dur / Math.max(1, v.length);
      for (let i = 0; i < v.length; i++) { const b = document.createElement('span'); b.className = 'fl' + (i ? ' ar' : ''); b.textContent = v[i]; l.appendChild(b); if (!skip() && per) await wait(per); }
      return;
    }
    if (k === 'tbl') {
      const w = add(line('tw', o)), t = document.createElement('table'); t.className = 'bd-t'; w.appendChild(t); box._tbl = t;
      if (v.head) { const tr = t.insertRow(); v.head.forEach(h => { const th = document.createElement('th'); th.textContent = h; tr.appendChild(th); }); }
      for (const r of v.rows || []) { rowAdd(t, r, true); }
      if (dur && !skip()) await wait(Math.min(dur, 700));
      return;
    }
    if (k === 'tr') { const t = box._tbl; if (!t) return; const tr = rowAdd(t, v, skip() || !dur); box.parentElement.scrollTop = box.parentElement.scrollHeight; if (dur && !skip()) { const cells = [...tr.cells], per = Math.min(420, dur / cells.length); for (const c of cells) { if (skip()) break; c.classList.add('on'); await wait(per); } cells.forEach(c => c.classList.add('on')); } return; }
    if (k === 'tc') { const t = box._tbl; if (!t) return; const c = t.rows[v[0]] && t.rows[v[0]].cells[v[1]]; if (c) { if (v[2] != null) c.textContent = v[2]; c.classList.add('on', 'mark'); } if (dur && !skip()) await wait(Math.min(dur, 500)); return; }
    if (k === 'g') {
      const w = add(line('gw', o)), svg = graphEl(v), m = svg._m; w.appendChild(svg); box._g = svg;
      await drawLine(svg, m.L, m.H - m.B, m.L, m.T - 4, 'ax', dur / 2, skip); await drawLine(svg, m.L, m.H - m.B, m.W - m.R + 6, m.H - m.B, 'ax', dur / 2, skip);
      sv(svg, 'text', { x: m.L - 4, y: m.T - 6, class: 'tx b', 'text-anchor': 'middle' }, v.y || ''); sv(svg, 'text', { x: m.W - m.R + 8, y: m.H - m.B + 14, class: 'tx b', 'text-anchor': 'end' }, v.x || '');
      sv(svg, 'text', { x: m.L - 6, y: m.H - m.B + 13, class: 'tx sm', 'text-anchor': 'end' }, '0');
      for (const e of v.els || []) await graphAdd(svg, e, 0, () => true);
      box.parentElement.scrollTop = box.parentElement.scrollHeight;
      return;
    }
    if (k === 'gl') { const svg = box._g; if (!svg) return; const list = Array.isArray(v) ? v : [v]; for (const e of list) await graphAdd(svg, e, dur / list.length, skip); return; }
  }
  function rowAdd(t, r, on) {
    const tr = t.insertRow();
    r.forEach(c => {
      const td = tr.insertCell(), x = String(c == null ? '' : c);
      if (/^\*[^*]+\*$/.test(x)) { td.textContent = x.slice(1, -1); td.classList.add('mark'); } // الخانة كلها متعلّمة
      else segs(x).forEach(p => { if (p.hi) { const sp = document.createElement('span'); sp.className = 'hi'; sp.textContent = p.t; td.appendChild(sp); } else td.appendChild(document.createTextNode(p.t)); }); // كلمة جوه الخانة
      if (on) td.classList.add('on');
    });
    return tr;
  }

  /* ---------- المشغّل ---------- */
  const Board = {
    estimate(text, rate) { const w = speakable(text).split(' ').filter(Boolean).length; return w ? (w * 430 + 350) / (rate || 1) : 0; },
    P: null,
    has: lid => !!scenesOf(lid),
    count(lid) { const sc = scenesOf(lid); return sc ? sc.length : 0; },
    html() {
      return '<div class="bd-top"><button class="bd-sc" id="bdSc" aria-label="قايمة المشاهد"><span id="bdScT"></span>' + icon('list') + '</button></div>'
        + '<div class="bd" id="bd"><div class="bd-in" id="bdIn" dir="rtl"></div><button class="bd-big" id="bdBig" aria-label="تشغيل">' + icon('play') + '<span>ابدأ الشرح</span></button></div>'
        + '<div class="bar bd-bar"><i id="bdBar" style="width:0"></i></div>'
        + '<div class="bd-cap">' + Char.html('', 46) + '<div class="bd-capt" id="bdCap" aria-live="polite"></div></div>'
        + '<div class="bd-ctl"><button data-b="sprev" aria-label="المشهد اللي قبله">⏮</button><button data-b="back" aria-label="خطوة لورا">◀</button><button data-b="play" class="pp" id="bdPP" aria-label="تشغيل أو إيقاف">' + icon('play') + '</button><button data-b="fwd" aria-label="خطوة لقدام">▶</button><button data-b="snext" aria-label="المشهد اللي بعده">⏭</button></div>'
        + '<div class="bd-opt"><button id="bdRate" class="chip"></button><button id="bdMute" class="chip"></button><button id="bdTest" class="chip">🔈 جرّب الصوت</button><button id="bdHelp" class="chip">الصوت مش شغال؟</button><button id="bdFull" class="chip">⛶ ملء الشاشة</button></div><p class="note center" id="bdVoice" style="margin:-4px 0 10px"></p>'
        + '<div id="bdEnd"></div>';
    },
    bind(view, P) {
      const ctl = { sprev: () => this.scene(P.si - 1), snext: () => this.scene(P.si + 1), back: () => this.step(-1), fwd: () => this.step(1), play: () => this.toggle() };
      $$('[data-b]', view).forEach(b => b.onclick = () => { haptic(); NV.unlock(); ctl[b.dataset.b](); });
      $('#bdBig').onclick = () => { NV.unlock(); this.toggle(); };
      $('#bd').addEventListener('click', e => { if (e.target.closest('#bdBig')) return; if (P.playing) this.pause(); });
      $('#bdSc').onclick = () => this.list();
      const fb = $('#bdFull'); if (fb) fb.onclick = () => { const el = $('#bd'); try { if (document.fullscreenElement) document.exitFullscreen(); else { const p = (el.requestFullscreen || el.webkitRequestFullscreen).call(el); p && p.then && p.then(() => { try { screen.orientation.lock('landscape').catch(() => {}); } catch (e) {} }).catch(() => {}); } } catch (e) {} };
      $('#bdRate').onclick = () => { const R = [0.8, 1, 1.2, 1.5], i = (R.indexOf(P.rate) + 1) % R.length; P.rate = R[i]; D().settings.boardRate = P.rate; Store.save(); this.ui(); if (P.playing) { this.pause(); this.play(); } };
      $('#bdMute').onclick = () => { P.mute = !P.mute; D().settings.boardMute = P.mute; Store.save(); this.ui(); if (P.playing) { this.pause(); this.play(); } };
      this.onVoices = () => this.ui();
      $('#bdTest').onclick = () => { this.pause(); Voice.ok = null; Voice.fails = 1; Voice.stop(); Voice.unlock(); this.caption('ده اختبار للصوت. لو سامعني يبقى كله تمام.'); setTimeout(() => Voice.say('ده اختبار للصوت. لو سامعني يبقى كله تمام.', P.rate).then(() => this.ui()), 120); };
      $('#bdHelp').onclick = () => { this.pause(); U.sheet({ title: 'تشغيل الصوت العربي', body: '<div class="prose" style="font-size:15.5px"><p>الشرح بيتنطق بالصوت العربي اللي في موبايلك نفسه. لو مش سامع حاجة جرّب بالترتيب:</p><h3>في الأول (أي موبايل)</h3><ol><li>علّي صوت <b>الميديا</b> وشيل الوضع الصامت (في الآيفون زرار الجنب).</li><li>دوس <b>«🔈 جرّب الصوت»</b> تحت البورد.</li></ol><h3>أندرويد</h3><ol><li>الإعدادات ← النظام ← اللغات والإدخال ← <b>تحويل النص إلى كلام</b> (أو دوّر في الإعدادات على «تحويل النص»).</li><li>اختار المحرك <b>Speech Services by Google</b> (خدمات النطق من Google). لو مش موجود نزّله من Google Play.</li><li>دوس ⚙️ ← <b>تثبيت بيانات الصوت</b> ← <b>العربية</b> ونزّلها.</li><li>اقفل مذاكِر وافتحه تاني من <b>Chrome</b>.</li></ol><h3>آيفون</h3><ol><li>الإعدادات ← تسهيلات الاستخدام ← <b>المحتوى المنطوق</b> ← الأصوات ← <b>العربية</b> ونزّل صوت (ماجد مثلًا).</li><li>افتح مذاكِر من <b>Safari</b> أو من الأيقونة اللي على الشاشة الرئيسية.</li></ol><p class="note">ولو الصوت ماشتغلش برضه، الشرح كله مكتوب تحت البورد وماشي بنفس السرعة.</p></div>' }); };
    },
    open(view, lid, jsid, auto) {
      const scenes = scenesOf(lid), l = App.LESSONS[lid]; if (!scenes || !l) return Router.go(l ? 'lesson/' + lid : 'subjects', { replace: true });
      const d = D(); d.board = d.board || {}; const saved = d.board[lid] || {};
      const P = this.P = { lid, scenes: scenes.map(s => ({ t: s.t, s: s.s.map(norm) })), si: Math.min(saved.si || 0, scenes.length - 1), ki: 0, drawn: 0, playing: false, tok: 0, rate: (d.settings.boardRate || 1), mute: !!d.settings.boardMute, t0: Date.now(), ended: false };
      header(view, 'شرح على البورد', { back: jsid ? { to: 'journey/' + jsid + '?s=0', label: 'الرحلة' } : { to: 'lesson/' + lid, label: 'الملخص' } });
      P.j = jsid || null; P.auto = !!auto;
      if (WB_SUBJ.includes(l.s)) view.classList.add('wbt');
      if (NV_SUBJ.includes(l.s)) { P.nv = l.s; NV.load(l.s).then(() => { if (this.P === P) this.ui(); }); }
      view.classList.add('boardview');
      view.insertAdjacentHTML('beforeend', this.html());
      this.bind(view, P);
      { const c = view.querySelector('.bd-cap .char'); if (c) { try { App.sanadDress && App.sanadDress(c, App.sanadKind ? App.sanadKind(l.s) : l.s); } catch (e) {} App.Props && App.Props.put(c, 'stick'); } }
      this.clear(); this.ui();
      if (P.auto) setTimeout(() => { if (this.P === P && !P.playing) { NV.load(l.s).then(() => this.play()); } }, 700);
      $('#bdCap').innerHTML = 'دوس ▶ وأنا أشرحلك <b>«' + esc(l.title) + '»</b> على البورد: هكتب وأرسم وأتكلم، وإنت تقدر توقفني أو ترجّع في أي وقت.';
      App.keys = e => { if (e.target.matches('input,textarea')) return; if (e.key === ' ') { e.preventDefault(); this.toggle(); } else if (e.key === 'ArrowLeft') this.step(1); else if (e.key === 'ArrowRight') this.step(-1); };
    },
    box() { return $('#bdIn'); },
    clear() { const b = this.box(); if (b) { b.innerHTML = ''; b._tbl = null; b._g = null; } this.P.drawn = 0; },
    ui() {
      const P = this.P; if (!P || !$('#bdScT')) return;
      const sc = P.scenes[P.si], total = P.scenes.reduce((a, s) => a + s.s.length, 0), before = P.scenes.slice(0, P.si).reduce((a, s) => a + s.s.length, 0);
      $('#bdScT').textContent = 'مشهد ' + (P.si + 1) + ' من ' + P.scenes.length + ' · ' + sc.t;
      $('#bdBar').style.width = ((before + Math.min(P.ki, sc.s.length)) / total * 100) + '%';
      $('#bdPP').innerHTML = icon(P.playing ? 'pause' : 'play'); $('#bdPP').classList.toggle('on', P.playing);
      $('#bdBig').hidden = P.playing || P.drawn > 0 || P.ended;
      $('#bdRate').textContent = 'السرعة ×' + P.rate;
      const hasV = Voice.usable();
      $('#bdMute').textContent = P.mute || !hasV ? '🔇 الصوت مقفول' : '🔊 الصوت شغال'; $('#bdMute').disabled = !hasV;
      $('#bdTest').hidden = !Voice.has() || !!P.nv;
      $('#bdVoice').textContent = !Voice.has() ? 'المتصفح ده مابيدعمش النطق. افتح البرنامج من Chrome أو Safari. الشرح هيظهر مكتوب تحت البورد.' : Voice.ok === false ? 'الصوت العربي ماشتغلش على الجهاز ده، فالشرح ماشي مكتوب. دوس «الصوت مش شغال؟» وشوف الخطوات.' : '';
      view_wake(P.playing);
    },
    toggle() { this.P.playing ? this.pause() : this.play(); },
    pause() { const P = this.P; if (!P) return; P.playing = false; P.tok++; Voice.stop(); this.ui(); },
    async play() {
      const P = this.P; if (!P || P.playing) return;
      if (P.ended) { P.ended = false; P.si = 0; P.ki = 0; this.clear(); $('#bdEnd').innerHTML = ''; }
      P.playing = true; const my = ++P.tok; this.ui();
      const dead = () => my !== P.tok || this.P !== P;
      Voice.stop(); if (!P.mute) Voice.unlock(); await wait(90);
      while (!dead()) {
        const sc = P.scenes[P.si], st = sc.s[P.ki];
        if (!st) {
          if (P.si >= P.scenes.length - 1) return this.finish();
          await wait(900 / P.rate); if (dead()) return;
          P.si++; P.ki = 0; this.clear(); this.save(); this.ui(); await wait(350); if (dead()) return; continue;
        }
        const say = st.say || '', nms = P.nv ? NV.ms(P.nv, say) : 0, est = nms ? nms / P.rate : this.estimate(say, P.rate);
        const dur = st.o && st.o.fast ? 250 : Math.max(450, Math.min(est * 0.85, 7000) || 700) / (say ? 1 : P.rate);
        if (say) this.caption(say);
        if (st.o && st.o.pt && P.ki >= P.drawn) setTimeout(() => { if (!dead()) this.point(); }, 120);
        const p1 = P.ki >= P.drawn ? render(this.box(), st, dur, dead).then(() => { if (P.drawn <= P.ki) P.drawn = P.ki + 1; }) : Promise.resolve();
        const p2 = say ? (P.mute ? wait(est) : nms ? NV.say(P.nv, say, P.rate).then(ok => ok || Voice.say(say, P.rate)) : Voice.say(say, P.rate)) : Promise.resolve();
        if (say && !P.mute && P.ki % 6 === 0) this.ui();
        this.talk(!!say);
        await Promise.all([p1, p2]); this.talk(false);
        if (dead()) return;
        await wait((st.o && st.o.hold || 260) / P.rate); if (dead()) return;
        P.ki++; this.ui();
      }
    },
    talk(on) { const c = $('.bd-cap .char'); if (c) c.classList.toggle('talk', on); },
    caption(t) { const c = $('#bdCap'); if (c) c.textContent = t.replace(/\*/g, ''); },
    /** يعيد رسم المشهد لحد خطوة معينة من غير حركة */
    async rebuild(upto) { const P = this.P; this.clear(); const sc = P.scenes[P.si]; for (let i = 0; i < Math.min(upto, sc.s.length); i++) await render(this.box(), sc.s[i], 0, () => true); P.drawn = Math.min(upto, sc.s.length); },
    async step(dir) {
      const P = this.P, was = P.playing; this.pause(); const sc = P.scenes[P.si];
      if (dir > 0) { if (P.ki >= sc.s.length) return this.scene(P.si + 1, was); P.ki++; await this.rebuild(P.ki); }
      else { if (P.ki <= 0) { if (P.si > 0) { P.si--; P.ki = Math.max(0, P.scenes[P.si].s.length - 1); await this.rebuild(P.ki); } } else { P.ki--; await this.rebuild(P.ki); } }
      const cur = P.scenes[P.si].s[Math.max(0, P.ki - (dir > 0 ? 1 : 0))]; if (cur && cur.say) this.caption(cur.say);
      this.ui(); if (was) this.play();
    },
    scene(n, autoplay) {
      const P = this.P, was = P.playing || autoplay; this.pause();
      if (n < 0) n = 0; if (n >= P.scenes.length) { if (was) return this.finish(); n = P.scenes.length - 1; }
      P.si = n; P.ki = 0; P.ended = false; $('#bdEnd').innerHTML = ''; this.clear(); this.save(); this.caption(P.scenes[n].t); this.ui(); if (was) this.play();
    },
    list() {
      const P = this.P; this.pause();
      const sh = U.sheet({ title: 'مشاهد الشرح', body: '<div class="group">' + P.scenes.map((s, i) => '<button class="row tap" data-sc="' + i + '"><span class="stepn' + (i < P.si ? ' done' : '') + '">' + (i < P.si ? '✓' : i + 1) + '</span><span class="tx"><b>' + esc(s.t) + '</b></span>' + (i === P.si ? '<span class="pill acc">هنا</span>' : '') + '</button>').join('') + '</div>', onOpen: a => $$('[data-sc]', a.body).forEach(b => b.onclick = () => { a.close(true); this.scene(+b.dataset.sc, true); }) });
      return sh;
    },
    save() { const P = this.P, d = D(); if (!P.lid) return; d.board = d.board || {}; d.board[P.lid] = Object.assign(d.board[P.lid] || {}, { si: P.si, t: Date.now() }); Store.save(); },
    finish() {
      const P = this.P; P.playing = false; P.tok++; P.ended = true; Voice.stop();
      if (!P.lid) { this.caption('خلصنا السؤال ده 👌 لو عايز تشوفه تاني دوس ↻، أو اقفل وكمّل.'); $('#bdEnd').innerHTML = '<div class="card bd-end"><b>👌 خلصنا شرح السؤال</b><div class="btns mt"><button class="btn tint" id="bdAgain">' + icon('reset') + 'عيد الشرح</button><button class="btn gray" id="bdClose">اقفل وكمّل</button></div></div>'; $('#bdAgain').onclick = () => this.scene(0, true); $('#bdClose').onclick = () => this.closeQ(); const c = $('.bd-cap .char'); if (c) Char.act(c, 'cheer'); this.ui(); $('#bdEnd').scrollIntoView({ behavior: 'smooth', block: 'nearest' }); return; }
      const d = D(), l = App.LESSONS[P.lid], s = App.S(l.s); d.board[P.lid] = { si: 0, done: Date.now(), t: Date.now() };
      App.logDay({ min: Math.max(1, Math.round((Date.now() - P.t0) / 60000)) }); Store.save(true);
      const nq = App.questionsOf(l.s, P.lid).length;
      this.caption('خلصنا شرح «' + l.title + '» على البورد 🎉 دلوقتي جرّب نفسك في أسئلة الفصل.');
      $('#bdEnd').innerHTML = '<div class="card bd-end"><b>🎉 خلصنا الشرح</b><div class="note">' + (nq ? 'الشرح خلص ✅ فاضل خطوة أخيرة: <b>امتحان ' + App.N_LESSON + ' سؤال</b> (حوالي ربع ساعة) ويتقفل الدرس.' : 'كده إنت فاهم الدرس 👏') + '</div><div class="btns mt">' + (nq ? '<a class="btn" href="#exam/' + P.lid + '">' + icon('quiz') + 'امتحني في الفصل (' + nq + ' سؤال)</a>' : '') + '<button class="btn tint" id="bdAgain">' + icon('reset') + 'عيد الشرح</button><a class="btn gray" href="#lesson/' + P.lid + '">الملخص</a></div></div>';
      if (P.j) $('#bdEnd .btns').insertAdjacentHTML('afterbegin', '<a class="btn green" href="#journey/' + P.j + '?s=0">🏁 ارجع للرحلة وكمّل</a>');
      if (P.j && P.auto && App.journeyNext) { const nx = App.journeyNext(P.j, P.lid); let n = 5; const box = document.createElement('div'); box.className = 'bd-next'; $('#bdEnd').prepend(box);
        const tick = () => { if (this.P !== P || !P.ended) return; box.innerHTML = nx ? '⏭ الدرس الجاي: <b>' + esc(App.LESSONS[nx].title) + '</b> بعد ' + n + '…' : '🎉 خلصت الشرح كله! رايحين للملخص بعد ' + n + '…'; if (n-- <= 0) return Router.go(nx ? 'board/' + nx + '?j=' + P.j + '&auto=1' : 'journey/' + P.j + '?s=1'); setTimeout(tick, 1000); };
        tick(); }
      $('#bdAgain').onclick = () => { this.scene(0, true); };
      const c = $('.bd-cap .char'); if (c) Char.act(c, 'cheer'); U.beep('done'); this.ui();
      $('#bdEnd').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    },
    leave() { if (this.P) { this.P.playing = false; this.P.tok++; this.P = null; } Voice.stop(); view_wake(false); }
  };
  let lock = null;
  function view_wake(on) { try { if (on && !lock && navigator.wakeLock) navigator.wakeLock.request('screen').then(l => { lock = l; l.addEventListener('release', () => { lock = null; }); }).catch(() => {}); else if (!on && lock) { lock.release(); lock = null; } } catch (e) {} }

  /* ---------- شرح سؤال واحد على البورد (سند ماسك العصاية) ----------
     spec: { sid, title, q, opts, ans, explain, steps, ctx, picked }
     steps (اختياري): سطور الحل. «# عنوان»، «! مصيدة»، «= نتيجة»، والباقي سطر عادي. الكلام بين *نجمتين* بيتعلّم بالأصفر. */
  const QL = 'أبجد';
  const NUM = ['①', '②', '③', '④', '⑤', '⑥', '⑦', '⑧', '⑨', '⑩', '⑪', '⑫'];
  const SAYN = ['أول حاجة: ', 'بعد كده: ', 'وبعدين: ', 'وكمان: ', 'بعدها: ', 'وبعدين: ', 'وبعدها: ', 'وكمان: ', 'وبعدين: ', 'وبعدها: ', 'وكمان: ', 'وبعدين: '];
  const hiNums = t => { t = String(t); return t.includes('*') ? t : t.replace(/=\s*([^=]+?)\s*\.?$/, (m, g) => '= *' + g + '*'); };
  const sents = t => String(t || '').split(/(?<=[.؛!؟])\s+/).map(x => x.trim()).filter(Boolean);
  /* «الفكرة ببساطة»: شرح المصطلح بكلام طفل يفهمه، بمثال من الحياة */
  const IDEAS = {
    acc: [
      [/النسبة|\d:\d|حصة|نصيب/, '🍰 النسبة زي تقسيم تورتة', 'النسبة 2:2:1 يعني نقطّع التورتة 5 حتت متساوية: واحد ياخد حتتين، والتاني حتتين، والتالت حتة. نقسم المبلغ على عدد الحتت، وبعدين نضرب في حتت كل واحد.'],
      [/صافي (أصول|الأصول)/, '👛 صافي الأصول = اللي ليك فعلًا', 'لو معاك 55 جنيه وعليك دين 8 جنيه، يبقى اللي ليك فعلًا 47. يعني صافي الأصول = اللي عندك ناقص اللي عليك.'],
      [/أصول|خصوم|الميزانية|المركز المالي/, '📦 الأصول والخصوم', 'الأصول = الحاجات اللي بتاعتنا (فلوس، عربيات، بضاعة، ناس مديونة لنا). والخصوم = فلوس علينا للناس (دائنون وأوراق دفع). والميزانية لازم جنبها يبقوا قد بعض.'],
      [/شهرة|الشهرة/, '⭐ الشهرة = سمعة المحل الحلوة', 'الشهرة مش حاجة بتتلمس، بس الزباين عارفين المحل وبيحبوه، وده ليه قيمة بالفلوس. عشان كده بنعاملها كأنها أصل من حاجات الشركة.'],
      [/احتياطي/, '🐷 الاحتياطي = حصّالة الشركاء', 'الاحتياطي فلوس اتحوشت من أرباح قديمة، وهي ملك الشركاء القدام. فلما حد يدخل أو يخرج بنفتح الحصّالة ونوزعها على أصحابها بنسبتهم القديمة.'],
      [/مخصص|معدوم/, '🛟 المخصص = احتياط لفلوس ممكن ماترجعش', 'فيه ناس مديونة للشركة وممكن مايدفعوش. الأول بنشيل الديون اللي ضاعت خلاص (المعدومة)، وبعدين ناخد النسبة على الباقي ونسيبها احتياط.'],
      [/إعادة التقدير|التقدير/, '🏷️ إعادة التقدير = نسعّر الحاجات بسعر النهارده', 'لو حاجة سعرها زاد يبقى مكسب، ولو قلّ أو ظهر علينا دين جديد يبقى خسارة. والمكسب أو الخسارة دي بتروح للشركاء القدام بنسبتهم القديمة، لإنها حصلت وهم لوحدهم.'],
      [/فائدة المسحوبات|فائدة مسحوبات|مدة فائدة/, '⏳ فائدة المسحوبات = الشريك سحب بدري فيدفع فايدة', 'كأن الشريك استلف من الشركة. بنعد الشهور من يوم ما سحب لحد آخر السنة، ونضرب: المبلغ × النسبة × الشهور ÷ 12.'],
      [/فائدة رأس/, '🏦 فائدة رأس المال = الشركة بتكافئ الشريك على فلوسه', 'زي البنك بالظبط: كل شريك حاطط فلوس، فياخد عليها فايدة = رأس ماله × النسبة.'],
      [/مرتب/, '💼 المرتب: اللي اتقبض واللي لسه', 'حساب التوزيع بيتحمّل مرتب السنة كله. والشريك ياخد في جاريه اللي لسه ماقبضوش بس: السنوي ناقص اللي اتصرف.'],
      [/جاري/, '👝 الحساب الجاري = محفظة الشريك جوه الشركة', 'اللي الشريك بيكسبه (أرباح وفوايد ومرتب) بيدخل المحفظة، واللي بيسحبه بيطلع منها. لو المحفظة فيها فلوس للشريك يبقى «دائن»، ولو هو مديون يبقى «مدين».'],
      [/قرض/, '🤝 القرض = الشريك سلّف الشركة', 'القرض دين على الشركة للشريك، مش جزء من رأس المال. عشان كده فايدته بتروح لجاري الشريك على طول، مش في حساب التوزيع.'],
      [/الباقي|التوزيع/, '⚖️ حساب التوزيع زي الميزان', 'في ناحية بنحط الربح والإيرادات (له)، وفي الناحية التانية اللي لازم يتدفع الأول: الفوايد والمرتبات (منه). اللي يفضل هو «الباقي»، وده اللي بيتقسم بالنسبة.'],
      [/المستحق لعمر|حقوق عمر|انفصل|الانفصال/, '🚪 الشريك اللي خارج ياخد كل حقه', 'بنجمعله: رأس ماله + نصيبه من مكسب التقدير والشهرة والاحتياطي + جاريه. وبعدين ندّيهوله، فلوس أو قرض لو البنك مايكفيش.'],
      [/شريف|المنضم|الانضمام|يسحب|يدفع/, '🚶 الشريك الجديد والقدام', 'الجديد بيدفع حصته كاملة. والقدام نحسب كل واحد معاه كام دلوقتي: لو أكتر من المطلوب يسحب الزيادة، ولو أقل يدفع الناقص.'],
      [/تاريخ/, '📅 القيد بيتكتب يوم التنفيذ', 'الاتفاق كلام، لكن القيد بيتكتب يوم ما الحاجة حصلت فعلًا (يوم التنفيذ).'],
      [/قيد|من ح\//, '✍️ القيد ليه جنبين', '«من» ده الحساب اللي بياخد (مدين)، و«إلى» ده الحساب اللي بيدّي (دائن). والمبلغ في الجنبين لازم يبقى قد بعض.']
    ]
  };
  const toks = t => String(t || '').replace(/(\d),(\d)/g, '$1$2').split(/[^\u0621-\u064A0-9]+/).map(w => w.replace(/^(و|ال|وال|بال|لل)(?=[\u0621-\u064A]{3})/, '')).filter(w => w.length >= 3);
  /* المعطيات المهمة للسؤال ده بس (مش التمرين كله) */
  function givens(ctx, q, rest) {
    const ss = sents(ctx).flatMap(x => x.split(/\s*·\s*/)).map(x => x.trim()).filter(Boolean);
    const T = ss.map(x => new Set(toks(x))), df = w => T.filter(t => t.has(w)).length || 1;
    const Q = new Set(toks(q)), R = new Set(toks(rest));
    const sc = T.map(t => [...t].reduce((a, w) => a + (Q.has(w) ? 3 : R.has(w) ? 1 : 0) / df(w), 0)), best = Math.max(0, ...sc);
    if (best < 1.5) return [];
    return ss.filter((x, i) => sc[i] >= best * 0.6).slice(0, 3);
  }
  /* «من ح/ س إلى ح/ ص» ← جدول منه / له */
  function entry(t) {
    const m = /من\s*(مذكورين:?|ح\/)\s*(.+?)\s+إلى\s+(مذكورين:?\s*)?(.+)$/.exec(String(t).replace(/^=\s*/, ''));
    if (!m) return null;
    const items = (a, b) => {
      const ps = b.replace(/\s*[.،]\s*$/, '').replace(/^\(|\)$/g, '').split(/\s*\+\s*|،\s*|\s+و(?=ح\/|[\u0621-\u064A]+\s+[\d,]+$|[\u0621-\u064A]+\s+[\d,]+\s)/).map(x => x.trim()).filter(Boolean);
      let prev = '';
      return ps.map(x => { if (/^مذكورين/.test(x)) return ''; if (!/^ح\//.test(x)) x = /^[\u0621-\u064A]+\s+[\d,]+$/.test(x) && /^ح\/ رأس مال/.test(prev) ? 'ح/ رأس مال ' + x : 'ح/ ' + x; prev = x; return x; }).filter(Boolean);
    };
    const L = items(m[1], m[2]), R = items(m[3] || '', m[4]), n = Math.max(L.length, R.length), rows = [];
    for (let i = 0; i < n; i++) rows.push([L[i] || '', R[i] || '']);
    return { head: ['منه (مدين) ← بياخد', 'له (دائن) ← بيدّي'], rows };
  }
  function goal(q) {
    q = String(q).replace(/^\([أبجد]\)\s*/, '').trim();
    if (/=\s*$/.test(q)) return 'المطلوب: نحسب «' + q.replace(/\s*=\s*$/, '').replace(/\.\.\.?/g, '…') + '» ونطلع رقم واحد.';
    if (/قيد/.test(q)) return 'المطلوب: نكتب القيد الصح، يعني مين بياخد (منه) ومين بيدّي (له).';
    return 'المطلوب: نختار الكلام الصح من الأربع اختيارات.';
  }
  const vague = t => !t || /^(حساب )?غلط$/.test(String(t).trim());
  function qScenes(sp) {
    if (sp.traps) sp = Object.assign({}, sp, { traps: sp.traps.map(t => vague(t) ? '' : t) });
    const opts = sp.opts || [], A = sp.ans, sc = [], steps = (sp.steps || []).map(String);
    const about = [sp.q, steps.join(' '), opts[A] || '', sp.explain || ''].join(' ');
    /* المشهد 1: السؤال بالبلدي */
    const s1 = [['h', '❓ السؤال', 'تعالى نقرا السؤال سوا بهدوء.']];
    s1.push(['w', sp.q, sp.q]);
    s1.push(['note', '🎯 ' + goal(sp.q), goal(sp.q), { c: 'b', pt: 1 }]);
    if (opts.length) opts.forEach((o, i) => s1.push(['li', '(' + QL[i] + ') ' + o, i === 0 ? 'ودي الأربع اختيارات. ماتختارش دلوقتي، خلينا نحلها الأول وإحنا هنعرف لوحدنا.' : '', { fast: 1, sm: 1 }]));
    sc.push({ t: 'السؤال', s: s1 });
    /* المشهد 2: المعطيات المهمة + الفكرة ببساطة */
    const s2 = [];
    if (sp.ctx) {
      const g = givens(sp.ctx, sp.q, about);
      if (g.length) { s2.push(['h', '📋 هنحتاج إيه من التمرين؟', 'من التمرين كله، إحنا محتاجين الحتة دي بس.']); g.forEach(x => s2.push(['w', x, '', { sm: 1, fast: 1, hold: 80 }])); }
    }
    const ideas = (IDEAS[(sp.sid || '').replace(/\d.*$/, '')] || IDEAS[sp.sid] || []).filter(r => r[0].test(sp.q + ' ' + steps.join(' '))).slice(0, 2);
    if (ideas.length) s2.push(['w', '🧠 الفكرة ببساطة', 'خليني أفهّمك الفكرة ببساطة الأول.', { c: 'b' }]);
    ideas.forEach(r => { s2.push(['h', r[1], r[1]]); s2.push(['w', r[2], r[2], { hold: 700 }]); });
    if (s2.length) sc.push({ t: 'الفكرة ببساطة', s: s2 });
    /* المشهد 3: الحل خطوة بخطوة (مرقّم، وكل قيد في جدول منه/له) */
    const s3 = [['h', '✍️ نحلها خطوة خطوة', 'يلا نحلها خطوة خطوة، وماتستعجلش.']];
    let n = 0;
    const add = x => {
      if (x[0] === '#') return s3.push(['w', x.slice(1).trim(), x.slice(1).trim(), { c: 'b' }]);
      if (x[0] === '!') return s3.push(['note', '⚠️ خلي بالك: ' + x.slice(1).trim(), 'خلي بالك: ' + x.slice(1).trim(), { c: 'r', pt: 1, hold: 700 }]);
      if (x[0] === '=') {
        const t = x.slice(1).trim(), e = entry(t);
        if (e) { s3.push(['note', '✅ يبقى القيد:', 'يبقى القيد كده:', { c: 'y', pt: 1 }]); s3.push(['tbl', e, 'الشمال اللي بياخد، واليمين اللي بيدّي.']); return; }
        return s3.push(['note', '✅ يبقى ' + t, 'يبقى ' + t, { c: 'y', pt: 1, hold: 900 }]);
      }
      const say = SAYN[Math.min(n, SAYN.length - 1)] + x; s3.push(['w', NUM[n] ? NUM[n] + ' ' + hiNums(x) : hiNums(x), say]); n++;
    };
    if (steps.length) steps.forEach(add);
    else {
      const ss = sents(sp.explain).flatMap(x => x.split(/،\s+/)).map(x => x.trim()).filter(Boolean);
      if (!ss.length) add('الإجابة جاية مباشرة من القاعدة في المنهج.');
      ss.forEach(add);
      if (A != null && opts[A] != null) add('=' + opts[A]);
    }
    sc.push({ t: 'الحل', s: s3 });
    /* المشهد 4: الإجابة + ليه مش الباقي + الخلاصة */
    const s4 = [['h', '🏁 الإجابة', '']];
    if (A != null && opts[A] != null) s4.push(['note', '✓ (' + QL[A] + ') ' + opts[A], 'يبقى الإجابة الصح: ' + QL[A] + '، ' + opts[A], { c: 'g', pt: 1, hold: 900 }]);
    if (sp.picked != null && sp.picked !== A && opts[sp.picked] != null) s4.push(['w', 'إنت اخترت (' + QL[sp.picked] + ') ' + opts[sp.picked] + ' ✗' + (sp.traps && sp.traps[sp.picked] ? ' ← ' + sp.traps[sp.picked] : ''), 'إنت كنت اخترت ' + QL[sp.picked] + (sp.traps && sp.traps[sp.picked] ? '، ودي غلطة اسمها: ' + sp.traps[sp.picked] : '، ودي مش صح') + '. ولا يهمك، دلوقتي عرفت.', { c: 'r' }]);
    const wrong = opts.map((o, i) => i).filter(i => i !== A && i !== sp.picked);
    if (wrong.length) {
      s4.push(['w', 'وليه مش الباقي؟', 'وليه مش باقي الاختيارات؟', { c: 'y' }]);
      wrong.forEach((i, k) => { const tr = sp.traps && sp.traps[i]; s4.push(['li', '(' + QL[i] + ') ' + opts[i] + (tr ? ' ← ' + tr : ' ✗'), tr ? QL[i] + ': ' + tr : k === 0 ? 'دي اختيارات قريبة معمولة عشان تلخبطك لو نسيت خطوة.' : '', { sm: 1, fast: !tr }]); });
    }
    const sum = sents(sp.explain)[0];
    if (sum) { s4.push(['sp', '']); s4.push(['note', '📌 الخلاصة في سطر: ' + sum, 'الخلاصة في سطر: ' + sum, { c: 'b', pt: 1 }]); }
    s4.push(['w', '💡 لو لسه مش واضحة دوس ⏮ وأنا أعيدهالك من الأول.', 'كده تمام؟ لو لسه مش واضحة، رجّعني وأعيدهالك تاني.', { sm: 1 }]);
    sc.push({ t: 'الإجابة', s: s4 });
    return sc;
  }
  Board.qScenes = qScenes;
  Board.openQ = function (sp) {
    this.closeQ();
    const d = D(), scenes = qScenes(sp);
    const P = this.P = { lid: null, q: sp, scenes: scenes.map(s => ({ t: s.t, s: s.s.map(norm) })), si: 0, ki: 0, drawn: 0, playing: false, tok: 0, rate: (d.settings.boardRate || 1), mute: !!d.settings.boardMute, t0: Date.now(), ended: false };
    const ov = document.createElement('div'); ov.className = 'qb-ov'; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-label', 'شرح السؤال على البورد');
    ov.innerHTML = '<div class="qb-box"><div class="qb-top"><b>🎬 ' + esc(sp.title || 'شرح السؤال') + '</b><button class="qb-x" aria-label="اقفل">✕</button></div>' + this.html() + '</div>';
    document.body.appendChild(ov); document.documentElement.classList.add('qb-open');
    this.ov = ov; this.prevKeys = App.keys;
    this.bind(ov, P);
    ov.querySelector('.qb-x').onclick = () => this.closeQ();
    const c = ov.querySelector('.bd-cap .char');
    if (c) { try { App.sanadDress && App.sanadDress(c, App.sanadKind ? App.sanadKind(sp.sid) : sp.sid); } catch (e) {} App.Props && App.Props.put(c, 'stick'); c.classList.add('qb-c'); }
    this.clear(); this.ui();
    $('#bdCap').innerHTML = 'أنا ماسك العصاية وجاهز 🧑‍🏫 دوس ▶ وأشرحلك السؤال ده على البورد سطر سطر.';
    App.keys = e => { if (e.key === 'Escape') return this.closeQ(); if (e.target.matches('input,textarea')) return; if (e.key === ' ') { e.preventDefault(); this.toggle(); } else if (e.key === 'ArrowLeft') this.step(1); else if (e.key === 'ArrowRight') this.step(-1); };
    this.onHash = () => this.closeQ(); addEventListener('hashchange', this.onHash);
    if (sp.auto !== false) setTimeout(() => { if (this.P === P && !P.playing) this.play(); }, 450);
  };
  Board.closeQ = function () {
    if (!this.ov) return;
    this.leave(); this.ov.remove(); this.ov = null; document.documentElement.classList.remove('qb-open');
    removeEventListener('hashchange', this.onHash); App.keys = this.prevKeys || null;
  };
  Board.point = function () {
    const c = $('.bd-cap .char'), box = this.box(), l = box && box.lastElementChild;
    if (l) { l.classList.remove('bd-pt'); void l.offsetWidth; l.classList.add('bd-pt'); }
    if (c) { c.classList.remove('qb-pt'); void c.offsetWidth; c.classList.add('qb-pt'); setTimeout(() => c.classList.remove('qb-pt'), 1400); }
  };
  App.Board = Board; App.Board.NV = NV; App.Board.render = render; App.Board.speakable = speakable; App.Board.Voice = Voice;
  Voice.init();

  Router.on('board', (view, r) => Board.open(view, r.args[0], r.q && r.q.j, r.q && r.q.auto === '1'));
  const oldLeave = App.beforeLeave;
  App.beforeLeave = (prev, next) => { if (prev && prev.name === 'board') Board.leave(); if (oldLeave) oldLeave(prev, next); };
  document.addEventListener('visibilitychange', () => { if (document.hidden && Board.P && Board.P.playing) Board.pause(); });
  addEventListener('pagehide', () => Voice.stop());
})();
