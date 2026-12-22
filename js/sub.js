/* مذاكِر — الاشتراك: فتح المحتوى المدفوع، صفحة الاشتراك، التفعيل، ولوحة الأدمن.
   الجزء الأول بيشتغل فورًا (قبل app.js) عشان يدمج المحتوى المفتوح قبل ما البرنامج يقرا المواد. */
(function () {
  'use strict';
  const LS = { get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } }, del(k) { try { localStorage.removeItem(k); } catch (e) {} } };
  const PRICE = 99, PRICE_VIP = 200, INSTAPAY = '01284134090', WHATSAPP = '01206580045', WA_INTL = '201206580045';
  const TERM_END = '2027-02-28';
  /** سوبابيز: كل كود بيتفعّل مرة واحدة بس على جهاز واحد (المفتاح ده عام ومسموح يبقى في التطبيق) */
  const SUPA = { url: 'https://xavantbtoszkhthqakjw.supabase.co', key: '' };
  const ONLINE = !!SUPA.key; // لما يشتغل: الأكواد القديمة (MZ1) بتتقفل
  const ONE = /^MZ-?[A-Z2-9]{4}-?[A-Z2-9]{4}-?[A-Z2-9]{4}$/;
  const oneCode = t => { const c = String(t || '').toUpperCase().replace(/[\s\u200e\u200f]/g, '').replace(/[^A-Z0-9-]/g, ''); const m = c.match(/MZ-?([A-Z2-9]{4})-?([A-Z2-9]{4})-?([A-Z2-9]{4})/); return m ? 'MZ-' + m[1] + '-' + m[2] + '-' + m[3] : null; };
  async function rpc(fn, body) {
    const res = await fetch(SUPA.url + '/rest/v1/rpc/' + fn, { method: 'POST', headers: { apikey: SUPA.key, Authorization: 'Bearer ' + SUPA.key, 'Content-Type': 'application/json' }, body: JSON.stringify(body), cache: 'no-store' });
    if (!res.ok) throw new Error('net'); return res.json();
  }
  const KEYS = self.MZ_KEYS || {};

  /* ---------- (1) فتح المحتوى فورًا لو فيه اشتراك ---------- */
  const lic = LS.get('mz:lic', null);
  /* ترقيات بالاسم: لو حد كان داخل بباقة قديمة واترقّى (آيه باشا ← VIP) */
  const UPG = { ayab: 'vip' };
  if (lic && lic.kind === 'vanity' && UPG[lic.who] && lic.plan !== UPG[lic.who]) { lic.plan = UPG[lic.who]; lic.label = 'آيه ⭐'; LS.set('mz:lic', lic); }
  const expired = l => !!(l && l.exp && Date.now() > l.exp + 864e5);
  let paidOn = false;
  function merge(paid) {
    for (const S of self.MZ_CONTENT || []) {
      const P = paid && paid.subjects && paid.subjects[S.id]; if (!P) continue;
      S.lessons.forEach(l => { if (P.lessons[l.id] != null) { l.summary = P.lessons[l.id]; delete l.locked; } });
      S.questions.push(...(P.questions || [])); S.cards.push(...(P.cards || [])); S.concepts.push(...(P.concepts || []));
      if (P.essays) S.essays = (S.essays || []).concat(P.essays);
      S.figs = Object.assign(S.figs || {}, P.figs); S.boards = Object.assign(S.boards || {}, P.boards);
      S.must = P.must; S.howto = P.howto; S.lockedConcepts = []; S.unlocked = true;
      if (P.models) (S.models || []).forEach(m => { if (P.models[m.id]) { m.qs = P.models[m.id]; m.full = true; } });
      if (P.exam) S.exam = Object.assign({}, P.exam, { full: true });
    }
  }
  if (lic && !expired(lic)) {
    try { const raw = localStorage.getItem('mz:paid'); if (raw) { merge(JSON.parse(raw)); paidOn = true; } } catch (e) { paidOn = false; }
  }
  /* 🎁 التجربة المجانية: مادة الامتحان الحالية مفتوحة لغير المشتركين لحد ما امتحانها يخلص */
  const nowT = () => { try { const m = /[?&]at=([^&#]+)/.exec(location.search || ''); const t = m ? Date.parse(decodeURIComponent(m[1])) : NaN; return isNaN(t) ? Date.now() : t; } catch (e) { return Date.now(); } };
  const TR = self.MZ_TRIAL || null, trialSet = new Set(), openNow = new Set();
  if (TR && TR.until) Object.keys(TR.until).forEach(k => { if (nowT() < Date.parse(TR.until[k])) openNow.add(k); });
  if (!paidOn && TR && TR.subjects) {
    const sub = {}; Object.keys(TR.subjects).forEach(k => { if (nowT() < Date.parse(TR.until[k])) { sub[k] = TR.subjects[k]; trialSet.add(k); } });
    if (trialSet.size) try { merge({ subjects: sub }); } catch (e) { trialSet.clear(); }
  }

  /* ---------- (2) أدوات ---------- */
  function device() { let d = LS.get('mz:dev', null); if (!d) { d = License.newDevice(); LS.set('mz:dev', d); } return d; }
  const fmtDate = d => { try { return new Date(d).toLocaleDateString('ar-EG', { day: 'numeric', month: 'long', year: 'numeric' }); } catch (e) { return String(d).slice(0, 10); } };
  async function fetchPaid() { const r = await fetch('content/paid.mz', { cache: 'no-cache' }); if (!r.ok) throw new Error('net'); return new Uint8Array(await r.arrayBuffer()); }
  /** مفتاح سري للجهاز (مش بيظهر لحد، ومختلف عن رقم الجهاز): الكود بيتربط بيه على السيرفر */
  function dtok() { let t = LS.get('mz:dtok', null); if (!t) { t = License.b64u.enc(License.rand(18)); LS.set('mz:dtok', t); } return t; }
  function wipe() { ['mz:lic', 'mz:paid', 'mz:k'].forEach(LS.del); }
  async function store(K, licObj) {
    const paid = await License.decryptJSON(K, await fetchPaid());
    try { localStorage.setItem('mz:paid', JSON.stringify(paid)); } catch (e) { throw new Error('space'); }
    LS.set('mz:k', License.b64u.enc(K)); LS.set('mz:lic', licObj);
  }
  const MSG = {
    format: 'ده مش كود تفعيل. انسخ الكود كله زي ما وصلك (بيبدأ بـ MZ1.) أو اكتب الكود الخاص بتاعك.',
    sig: 'الكود ده مش سليم. اتأكد إنك نسخته كله من غير ما يتقطع.',
    device: 'الكود ده متطلّع لجهاز تاني. كل كود بيشتغل على جهاز واحد بس. لو ده جهازك الجديد ابعت لمحمد رقم جهازك اللي تحت وهيبعتلك كود جديد.',
    name: 'الكود ده متطلّع باسم تاني. اكتب اسمك بالظبط زي ما بعته في رسالة الاشتراك.',
    expired: 'الكود ده مدته خلصت. جدّد الاشتراك من نفس الصفحة.',
    vanity: 'الكود ده مش صحيح، أو الاسم مش مطابق ليه.',
    net: 'محتاج نت مرة واحدة بس عشان المحتوى ينزل. اتصل بالنت وجرّب تاني.',
    space: 'مساحة المتصفح مليانة. امسح شوية بيانات من المتصفح وجرّب تاني.',
    used: 'الكود ده اتفعّل قبل كده على جهاز تاني. كل كود بيشتغل مرة واحدة بس. لو ده جهازك الجديد كلّم محمد.',
    bad: 'الكود ده مش صحيح. اتأكد إنك كاتبه زي ما وصلك بالظبط (بيبدأ بـ MZ-).',
    revoked: 'الكود ده اتلغى. كلّم محمد على واتساب.',
    old: 'ده كود من النظام القديم وبطّل يشتغل. كلّم محمد على واتساب وهيبعتلك كود جديد.',
    soon: 'التفعيل بالأكواد الجديدة لسه بيتجهز. جرّب كمان شوية.'
  };
  /** أكواد أشخاص مميزين (بالرقم المسلسل، والرقم متوقّع جوه الكود فمحدش يقدر يزوّره) */
  const SPECIAL = { 65001: { who: 'bff', label: 'بيستو فريندو 💜' } };
  /** تفعيل: كود موقّع أو كود خاص */
  async function activate(text, name) {
    text = String(text || '').trim(); name = String(name || '').trim();
    if (!text) return { ok: false, msg: 'الصق الكود الأول.' };
    if (!name) return { ok: false, msg: 'اكتب اسمك الأول (نفس الاسم اللي بعته في رسالة الاشتراك).' };
    try {
      const oc = License.extract(text) ? null : oneCode(text);
      if (oc) {
        if (!ONLINE) return { ok: false, msg: MSG.soon };
        const r = await rpc('mz_redeem', { p_code: oc, p_device: dtok(), p_name: name });
        if (!r || !r.ok) return { ok: false, msg: MSG[r && r.reason] || MSG.bad, reason: r && r.reason };
        const sp = SPECIAL[r.serial] || {};
        await store(License.b64u.dec(r.k), { kind: 'online', code: oc, name, plan: r.plan, exp: r.exp ? new Date(r.exp + 'T23:59:59Z').getTime() : null, serial: r.serial, who: sp.who, label: sp.label, at: Date.now() });
        return { ok: true, plan: r.plan, who: sp.who };
      }
      if (License.extract(text)) {
        if (ONLINE) return { ok: false, msg: MSG.old };
        const r = await License.verify(text, { pubJwk: KEYS.pub, device: device(), name });
        if (!r.ok) return { ok: false, msg: MSG[r.reason] || MSG.format, reason: r.reason };
        if ((LS.get('mz:revoked', []) || []).includes(r.serial)) return { ok: false, msg: 'الكود ده اتلغى. كلّم محمد على واتساب.' };
        const sp = SPECIAL[r.serial] || {};
        await store(r.K, { kind: 'code', code: License.extract(text), name, plan: r.plan, exp: r.exp ? r.exp.getTime() : null, serial: r.serial, who: sp.who, label: sp.label, at: Date.now() });
        return { ok: true, plan: r.plan, who: sp.who };
      }
      const v = await License.tryVanity(text, name, KEYS.vanity, KEYS.vsalt);
      if (!v) return { ok: false, msg: MSG.vanity };
      await store(License.b64u.dec(v.K), { kind: 'vanity', via: text === 'mz-gate' ? 'name' : 'code', name, plan: v.plan, exp: v.exp ? new Date(v.exp + 'T23:59:59Z').getTime() : null, who: v.who, label: v.label, at: Date.now() });
      return { ok: true, plan: v.plan, who: v.who };
    } catch (e) { return { ok: false, msg: MSG[e.message] || MSG.net }; }
  }
  /** بعد التشغيل: نتأكد من الكود، ومن قايمة الأكواد الملغية، ونحدّث المحتوى لو نزل جديد */
  async function check() {
    const L0 = LS.get('mz:lic', null); if (!L0) return;
    if ('ap' in L0 || 'admin' in L0) { delete L0.ap; delete L0.admin; LS.set('mz:lic', L0); } // نسخ قديمة كانت شايلة كلمة سر الأدمن: نمسحها
    if (L0.kind === 'vanity' && L0.who === 'fatma' && L0.via !== 'code') { L0.via = 'code'; LS.set('mz:lic', L0); } // فاطمة اللي كانت داخلة قبل كده: حسابها بيفضل زي ما هو
    if (L0.kind === 'code' && ONLINE) { wipe(); location.reload(); return; } // الأكواد القديمة بطّلت
    if (L0.kind === 'online') {
      try { const s = await rpc('mz_status', { p_code: L0.code, p_device: dtok() }); if (s && s.ok === false) { wipe(); location.reload(); return; } } catch (e) { /* من غير نت: نكمّل */ }
    }
    if (L0.kind === 'code') {
      const r = await License.verify(L0.code, { pubJwk: KEYS.pub, device: device(), name: L0.name });
      if (!r.ok && r.reason !== 'expired') { wipe(); location.reload(); return; }
    }
    try {
      const res = await fetch('data/revoked.json?t=' + Date.now(), { cache: 'no-store' });
      if (res.ok) {
        const rv = await res.json(); LS.set('mz:revoked', rv.serials || []);
        if ((L0.kind === 'code' && (rv.serials || []).includes(L0.serial)) || (L0.kind === 'vanity' && (rv.who || []).includes(L0.who))) { wipe(); location.reload(); return; }
      }
    } catch (e) { /* من غير نت: نكمّل */ }
    if (expired(L0)) return;
    let cur = null; try { cur = JSON.parse(localStorage.getItem('mz:paid') || 'null'); } catch (e) {}
    if (self.MZ_PAID_VER && (!cur || cur.ver !== self.MZ_PAID_VER) && !sessionStorage.getItem('mz:upd')) {
      try {
        const K = License.b64u.dec(LS.get('mz:k', '')); await store(K, L0);
        sessionStorage.setItem('mz:upd', '1');
        if (self.UI) UI.toast('نزل محتوى جديد 🎉', 'spark');
        setTimeout(() => location.reload(), 900);
      } catch (e) { /* نجرّب المرة الجاية */ }
    }
  }

  /** ملف مدفوع كبير (لو احتجناه بعد كده): بيتفك بمفتاح المشترك بس */
  const ASSETS = {};
  async function asset(name) {
    if (ASSETS[name]) return ASSETS[name];
    if (!paidOn) throw new Error('locked');
    const res = await fetch('content/' + name + '.mz'); if (!res.ok) throw new Error('net');
    const key = await License.aesKey(License.b64u.dec(LS.get('mz:k', '')));
    const u8 = await License.open(key, new Uint8Array(await res.arrayBuffer()));
    const hl = new DataView(u8.buffer, u8.byteOffset).getUint32(0), head = JSON.parse(new TextDecoder().decode(u8.slice(4, 4 + hl)));
    let at = 4 + hl; const pages = head.pages.map(n => { const b = u8.slice(at, at + n); at += n; return b; });
    return (ASSETS[name] = { pages });
  }
  const Sub = {
    asset,
    PRICE, INSTAPAY, WHATSAPP, WA_INTL,
    on: () => paidOn,
    info: () => LS.get('mz:lic', null),
    expired: () => expired(LS.get('mz:lic', null)),
    device, activate, check, merge,
    /** VIP؟ (المراجعات النهائية للـ VIP بس) */
    vip: () => { const l = LS.get('mz:lic', null); return !!(l && paidOn && l.plan === 'vip'); },
    who: () => { const l = LS.get('mz:lic', null); return l && paidOn ? l.who || (SPECIAL[l.serial] || {}).who || null : null; },
    wa: text => 'https://wa.me/' + WA_INTL + '?text=' + encodeURIComponent(text),
    /** المادة دي فيها جزء مقفول؟ */
    lockedSubject: s => !!(s && s.paid && !s.unlocked),
    /** المادة دي مفتوحة في التجربة المجانية دلوقتي؟ */
    trial: sid => trialSet.has(sid),
    trialList: () => [...trialSet],
    trialUntil: sid => TR && TR.until && TR.until[sid],
    /** المراجعات النهائية للمادة: VIP، أو مادة التجربة المجانية */
    vipFor: sid => Sub.vip() || openNow.has(sid),
    /** مادة الهدية مفتوحة النهارده (للكل: المجاني ومشترك الترم) */
    openToday: () => [...openNow]
  };
  self.Sub = Sub;
  /* جاي من البوابة (js/gate.js) بكود اتأكد منه: نفعّله على طول */
  try {
    const g = JSON.parse(sessionStorage.getItem('mz:gate') || 'null');
    if (g && g.code) { sessionStorage.removeItem('mz:gate'); activate(g.code, g.name).then(r => { if (r && r.ok) { sessionStorage.setItem('mz:welcome', r.who || 'sub'); location.hash = '#home'; location.reload(); } }); }
  } catch (e) { /* مفيش */ }
  /* تفعيل تلقائي للاشتراكات بالاسم: (1) لينك ?vip=الاسم  (2) حد داخل من قبل والبروفايل باسمه (مثلًا Menna hany) */
  (async () => {
    try {
      const q = (new URLSearchParams(location.search).get('vip') || '').trim();
      if (q) history.replaceState(null, '', location.pathname + (location.hash || '#home'));
      /* فاطمة: لو حسابها كان اتقفل في نسخة 3.37.1، يرجعلها لوحده بكودها الخاص */
      if (LS.get('mz:needcode', null) && !LS.get('mz:lic', null)) {
        LS.del('mz:needcode');
        for (const n of (LS.get('mz:profiles', []) || []).map(p => String(p.name || '').trim()).filter(Boolean)) {
          const v = await License.tryVanity('I love you', n, KEYS.vanity, KEYS.vsalt); if (!v || v.who !== 'fatma') continue;
          const r = await activate('I love you', n);
          if (r && r.ok) { sessionStorage.setItem('mz:welcome', 'fatma'); location.hash = '#home'; location.reload(); return; }
        }
      }
      const cur = LS.get('mz:lic', null), tag = (KEYS.vsalt || '') + ':' + (KEYS.vanity || []).length;
      if (cur && !expired(cur) && (!q || cur.plan === 'vip')) return;
      let names = q ? [q] : [];
      if (!q && LS.get('mz:autov', '') !== tag) { LS.set('mz:autov', tag); names = (LS.get('mz:profiles', []) || []).map(p => String(p.name || '').trim()).filter(n => /\S\s+\S/.test(n) || /^(sally|سال[يى])$/i.test(n)); }
      for (const n of names) {
        const v = await License.tryVanity('mz-gate', n, KEYS.vanity, KEYS.vsalt); if (!v) continue;
        const r = await activate('mz-gate', n);
        if (r && r.ok) { sessionStorage.setItem('mz:welcome', r.who || 'sub'); location.hash = '#home'; location.reload(); }
        return;
      }
    } catch (e) { /* مفيش */ }
  })();

  /* سجل الدخول: اللي كان داخل قبل كده يتسجل مرة واحدة في شيت محمد */
  setTimeout(() => {
    try {
      if (!self.MZTrack || !self.MZTrack.on()) return;
      const L = LS.get('mz:lic', null), P = (LS.get('mz:profiles', []) || [])[0];
      const nm = (L && L.name) || (P && P.name) || '؟';
      const yr = LS.get('mz:year', 2) === 1 ? ' · سنة أولى' : ' · سنة تانية';
      self.MZTrack.once(nm, (Sub.on() ? (L && L.plan === 'vip' ? 'كان داخل · VIP ⭐' : 'كان داخل · مشترك 99') : 'كان داخل · مجاني') + yr);
    } catch (e) { /* مفيش */ }
  }, 4000);

  /* ---------- (3) الصفحات (بتتسجل لما الواجهة تبقى جاهزة) ---------- */
  if (!self.UI) return;
  const { $, $$, esc, icon, Router, header, toast, Char, haptic, beep, sheet } = UI;
  const Y1 = false; /* سنة أولى مقفولة حاليًا */
  const FEATURES = [
    Y1 ? ['📚', 'كل محاضرات المواد المتاحة', 'الاقتصاد والإدارة والقانون والسياسة ورياضيات الأعمال، وكل محاضرة جديدة أول ما تنزل'] : ['📚', 'كل فصول المواد المتاحة', 'التسويق كامل والاقتصاد الكلي، وكل فصل جديد أول ما ينزل'],
    Y1 ? ['🆕', 'المواد الجاية من غير فلوس زيادة', 'المحاسبة والإنجليزي التجاري أول ما يجهزوا'] : ['🆕', 'المواد الجاية من غير فلوس زيادة', 'إدارة الإنتاج، القانون التجاري، المحاسبة، والإحصاء أول ما يجهزوا'],
    ['🎬', 'شرح على البورد بالصوت', 'سبورة بتتكتب وتترسم قدامك وسَنَد بيشرح خطوة خطوة'],
    ['⭐', 'الأسئلة المتوقعة بالتفرعات', 'مئات الأسئلة بالشرح، وكل اختيار غلط بيتقالك بيبقى صح إمتى'],
    ['🏁', 'المراجعة النهائية والماراثون', '«حاجات حتمًا هتيجي» و«إزاي تحل كل نوع سؤال»'],
    ['🎓', 'ذاكر معايا', 'الدرس حتة حتة وسؤال بعد كل جزء'],
    ['🖼️', 'الرسومات والتدريب عليها', 'هرم ماسلو ودورة حياة المنتج وغيرهم'],
    ['💬', 'سَنَد يفهمك في كل المنهج', 'اسأله أي سؤال في المادة بالعامية'],
    ['📴', 'شغال من غير نت', 'بعد التفعيل كل حاجة على موبايلك']
  ];
  const featHTML = () => '<div class="group feat">' + FEATURES.filter(f => !/المراجعة النهائية/.test(f[1]) || Sub.vip()).map(f => '<div class="row noicon"><span class="fe">' + f[0] + '</span><span class="tx"><b>' + esc(f[1]) + '</b><small>' + esc(f[2]) + '</small></span></div>').join('') + '</div>';

  /** صفحة «للـ VIP بس» (المراجعات النهائية) */
  Sub.vipWallHTML = (title, sub) => '<div class="card paywall vipwall">' + Char.html('', 64) + '<div class="pw-t"><b>⭐ ' + esc(title || 'المراجعات النهائية للـ VIP بس') + '</b><span>' + esc(sub || 'المراجعات النهائية والنماذج والماراثون جزء من باقة VIP.') + '</span></div>'
    + (paidOn ? '<a class="btn block" href="' + Sub.wa('عايز أرقّي اشتراكي في مذاكِر لـ VIP ⭐') + '" target="_blank" rel="noopener">⭐ رقّي اشتراكك لـ VIP</a>' : '<a class="btn block" href="#subscribe">⭐ اشترك VIP</a><a class="btn block tint mt" href="#subscribe?have=1">معايا كود</a>') + '</div>';
  /** صفحة «الدرس ده للمشتركين» */
  Sub.wallHTML = (title, sub) => '<div class="card paywall">' + Char.html('', 64) + '<div class="pw-t"><b>🔒 ' + esc(title || 'الجزء ده للمشتركين') + '</b><span>' + esc(sub || 'اشترك مرة واحدة للترم كله وكل حاجة تتفتح، ومعاها المواد الجاية.') + '</span></div><a class="btn block" href="#subscribe">⭐ اشترك الترم كامل · ' + PRICE + ' ج</a><a class="btn block tint mt" href="#subscribe?have=1">معايا كود</a></div>';

  Router.on('subscribe', (view, r) => {
    const L0 = LS.get('mz:lic', null), on = paidOn, d = device();
    header(view, 'الاشتراك', { back: { to: 'home', label: 'الرئيسية' } });
    let h = '';
    if (on && L0) {
      const vip = L0.plan === 'vip';
      h += '<div class="card subok">' + Char.html('', 70) + '<div><b>' + (L0.who === 'fatma' ? 'كل حاجة مفتوحة ليكي يا فاطمة 🤍' : L0.who === 'owner' ? 'أهلًا يا مخترع 👑' : 'إنت مشترك ✓') + '</b><span>' + (vip ? '⭐ VIP · ' + (L0.exp ? 'لحد ' + esc(fmtDate(L0.exp)) : 'من غير مدة') : 'صالح لحد ' + esc(fmtDate(L0.exp))) + '</span><span>النسخة دي باسم: <b>' + esc(L0.name) + '</b></span></div></div>';
      if (vip) h += '<div class="card vipreq mb"><b>✨ اطلب ميزة على مقاسك</b><p class="note">إنت VIP: قولّنا عايز إيه يتضاف في البرنامج (ميزة، أداة، شكل). لو مفيدة فعلًا وفي حدود قدراتنا، بنضيفها.</p><textarea class="input" id="vrTx" rows="3" placeholder="مثال: عايز عدّاد مذاكرة بيحسب ساعاتي في اليوم"></textarea><button class="btn block mt vipbtn" id="vrGo">✨ ابعت الطلب على واتساب</button></div>';
      h += '<div class="group-h">معاك دلوقتي</div>' + featHTML();
      view.insertAdjacentHTML('beforeend', h + '<p class="note center">رقم جهازك: <b dir="ltr">' + esc(License.prettyDevice(d)) + '</b></p>');
      const vr = $('#vrGo'); if (vr) vr.onclick = () => { const t = $('#vrTx').value.trim(); if (!t) { toast('اكتب الميزة اللي عايزها الأول'); $('#vrTx').focus(); return; } open(Sub.wa('✨ طلب ميزة VIP في مذاكِر\nالاسم: ' + L0.name + '\nالطلب: ' + t)); };
      return;
    }
    if (L0 && expired(L0)) h += '<div class="warn">' + icon('info') + ' اشتراكك خلص في ' + esc(fmtDate(L0.exp)) + '. جدّده من هنا.</div>';
    const pend = LS.get('mz:subreq', {});
    const rq = pend.req || ('R' + License.b32enc(License.rand(3)).slice(0, 5));
    const PLUS = [['كل فصول المواد', 'التسويق والاقتصاد كاملين، وأي فصل جديد أول ما ينزل'], ['المواد الجاية من غير فلوس زيادة', 'الإنتاج والقانون والمحاسبة والإحصاء'], ['شرح البورد بالصوت و«ذاكر معايا»', ''], ['الأسئلة المتوقعة والامتحانات بالشرح', ''], ['شغال من غير نت', 'بعد التفعيل كل حاجة على موبايلك']];
    const FREEL = [['الفصل الأول من الاقتصاد', 'بالفيديو والملخص والبورد والامتحان'], ['المقدمة والفصل الأول من التسويق', 'بالملخص والبورد والأسئلة'], ['الفصل الأول من القانون التجاري', 'بالملخص والبورد والامتحان'], ['رفع الأسايمنت والغلاف', 'صوّر صفحاتك وهو يعملها PDF واحد'], ['الجدول وتنظيم المذاكرة', '']];
    const li = a => '<ul class="plan-l">' + a.map(x => '<li><span class="plan-ck" aria-hidden="true">✓</span><span><b>' + esc(x[0]) + '</b>' + (x[1] ? '<small>' + esc(x[1]) + '</small>' : '') + '</span></li>').join('') + '</ul>';
    const openSteps = !!(pend.name || r.args[0] || r.q.have);
    h += '<div class="plan-h"><h2>ذاكر أكتر مع مذاكِر</h2><p>اختار اللي يناسبك</p></div>';
    const VIPL = [['🏁 المراجعات النهائية', 'المراجعة الشاملة لكل مادة، والماراثون، والنماذج النهائية لما تنزل'], ['ميزة أو إضافة على مقاسك', 'قولّنا عايز إيه يتضاف في البرنامج: لو مفيدة فعلًا وفي حدود قدراتنا، بنضيفها'], ['أولوية في الرد على واتساب', 'أي سؤال أو مشكلة ليك الأول'], ['شارة ⭐ VIP', 'جوه البرنامج']];
    h += '<div class="plan vip"><div class="plan-glow" aria-hidden="true"></div><div class="plan-top"><span class="plan-tag">✨ الأقوى</span><b class="plan-n">VIP</b><span class="plan-s">كل حاجة، وميزة على مقاسك</span><div class="plan-p"><b>' + PRICE_VIP + '</b> ج.م</div><span class="plan-b">مرة واحدة · لحد آخر الترم</span>'
      + '<button class="plan-go vipbtn" id="planVip">اشترك VIP ✨</button></div>'
      + '<div class="plan-f"><div class="plan-fh">كل اللي في الترم كامل، وكمان:</div>' + li(VIPL) + '</div></div>';
    h += '<div class="plan"><div class="plan-top"><b class="plan-n">الترم كامل</b><span class="plan-s">لكل المواد طول الترم</span><div class="plan-p"><b>' + PRICE + '</b> ج.م</div><span class="plan-b">مرة واحدة للترم · من غير اشتراك شهري</span>'
      + '<button class="plan-go" id="planGo">اشترك في الترم كامل</button><button class="plan-have" id="haveGo">معايا كود</button></div>'
      + '<div class="plan-f"><div class="plan-fh">كل اللي في المجاني، وكمان:</div>' + li(PLUS) + '<p class="plan-note">بتدفع مرة واحدة بإنستا باي، والكود بيتفعّل على جهازك إنت بس.</p></div></div>';
    h += '<div class="plan free"><div class="plan-top"><b class="plan-n">مجاني</b><span class="plan-s">عشان تجرّب</span><div class="plan-p"><b>0</b> ج.م</div><span class="plan-b">على طول</span><div class="plan-cur">باقتك دلوقتي</div></div><div class="plan-f">' + li(FREEL) + '</div></div>';
    h += '<div id="subSteps"' + (openSteps ? '' : ' hidden') + '>';
    h += '<div class="group-h" id="steps">خطوات الاشتراك · <span id="stPlan"></span></div><div class="card steps">'
      + '<div class="st"><span class="stepn">1</span><div><b>اكتب اسمك الثلاثي</b><span class="note">الكود بيتفعّل مرة واحدة بس على جهازك، فمحدش غيرك يقدر يستخدمه.</span><input class="input mt" id="sbName" placeholder="مثال: أحمد محمد علي" value="' + esc(pend.name || '') + '" autocomplete="name"></div></div>'
      + '<div class="st"><span class="stepn">2</span><div><b>حوّل <span id="stAmt">' + PRICE + '</span> جنيه إنستا باي</b><span class="note">على الرقم ده، واكتب اسمك في ملاحظة التحويل.</span><div class="paynum"><b dir="ltr">' + INSTAPAY + '</b><button class="btn sm tint" id="cpPay">' + icon('note') + 'انسخ</button></div></div></div>'
      + '<div class="st"><span class="stepn">3</span><div><b>ابعت سكرين التحويل على واتساب</b><span class="note">لمحمد على <b dir="ltr">' + WHATSAPP + '</b>. الرسالة جاهزة فيها اسمك ورقم جهازك.</span><button class="btn block green mt" id="waGo">' + icon('chat') + 'افتح واتساب وابعت</button></div></div>'
      + '<div class="st"><span class="stepn">4</span><div><b>هيوصلك كود التفعيل</b><span class="note">الصقه هنا ودوس فعّل. أو دوس على اللينك اللي هيوصلك.</span></div></div>'
      + '</div>';
    h += '<div class="group-h" id="have">معاك كود؟</div><div class="card"><textarea class="input" id="sbCode" rows="3" dir="ltr" placeholder="الصق كود التفعيل هنا (أو الكود الخاص)"></textarea><button class="btn block mt" id="sbGo">' + icon('check') + 'فعّل</button><div id="sbMsg"></div></div>';
    h += '</div>';
    h += '<p class="note center mt">رقم جهازك: <b dir="ltr">' + esc(License.prettyDevice(d)) + '</b> · أي مشكلة كلّم محمد على <a href="' + Sub.wa('محتاج مساعدة في مذاكِر. رقم جهازي: ' + License.prettyDevice(d)) + '" target="_blank" rel="noopener" dir="ltr">' + WHATSAPP + '</a></p>';
    view.insertAdjacentHTML('beforeend', h);
    let sel = pend.plan === 'vip' ? 'vip' : 'term';
    const PL = { term: ['الترم كامل', PRICE], vip: ['VIP ✨', PRICE_VIP] };
    const setPlan = p => { sel = p; $('#stPlan').textContent = 'باقة ' + PL[p][0] + ' (' + PL[p][1] + ' ج)'; $('#stAmt').textContent = PL[p][1]; };
    setPlan(sel);
    const nameIn = $('#sbName'), save = () => LS.set('mz:subreq', { name: nameIn.value.trim(), req: rq, plan: sel, at: Date.now() });
    nameIn.oninput = save;
    $('#cpPay').onclick = () => { copy(INSTAPAY); toast('اتنسخ الرقم', 'check'); };
    $('#waGo').onclick = () => {
      const nm = nameIn.value.trim(); if (nm.split(/\s+/).length < 2) { toast('اكتب اسمك الثلاثي الأول'); nameIn.focus(); return; }
      save();
      const msg = 'السلام عليكم 👋\nحوّلت ' + PL[sel][1] + ' جنيه إنستا باي لاشتراك مذاكِر (باقة ' + PL[sel][0] + ').\nالاسم: ' + nm + '\nرقم الجهاز: ' + License.prettyDevice(d) + '\nرقم الطلب: ' + rq + '\n(السكرين مرفق)';
      open(Sub.wa(msg));
    };
    const codeIn = $('#sbCode'), msgEl = $('#sbMsg');
    if (r.args[0]) codeIn.value = decodeURIComponent(r.args.join('/'));
    const go = async () => {
      const nm = nameIn.value.trim() || pend.name || '';
      if (!nm) { msgEl.innerHTML = '<p class="warn-t mt">اكتب اسمك فوق في خطوة 1 (نفس الاسم اللي بعته) وبعدين دوس فعّل.</p>'; nameIn.focus(); return; }
      save(); const b = $('#sbGo'); b.disabled = true; b.textContent = 'ثانية واحدة…';
      const res = await activate(codeIn.value, nm);
      b.disabled = false; b.innerHTML = icon('check') + 'فعّل';
      if (!res.ok) { msgEl.innerHTML = '<p class="warn mt">' + esc(res.msg) + (res.reason === 'device' ? '<br>رقم جهازك: <b dir="ltr">' + esc(License.prettyDevice(d)) + '</b>' : '') + '</p>'; haptic('error'); return; }
      haptic('success'); beep('done');
      sessionStorage.setItem('mz:welcome', res.who || 'sub');
      location.hash = '#home'; location.reload();
    };
    $('#sbGo').onclick = go;
    if (r.args[0] && (pend.name || nameIn.value)) setTimeout(go, 300);
    const showSteps = to => { const st = $('#subSteps'); st.hidden = false; setTimeout(() => $(to).scrollIntoView({ behavior: 'smooth', block: 'start' }), 60); };
    $('#planGo').onclick = () => { setPlan('term'); save(); showSteps('#steps'); setTimeout(() => nameIn.focus({ preventScroll: true }), 500); };
    $('#planVip').onclick = () => { setPlan('vip'); save(); showSteps('#steps'); setTimeout(() => nameIn.focus({ preventScroll: true }), 500); };
    $('#haveGo').onclick = () => showSteps('#have');
    if (r.q.have) setTimeout(() => showSteps('#have'), 300);
  });
  Router.on('activate', (view, r) => Router.go('subscribe/' + r.args.join('/'), { replace: true }));
  function copy(t) { try { navigator.clipboard.writeText(t); } catch (e) { const a = document.createElement('textarea'); a.value = t; document.body.appendChild(a); a.select(); document.execCommand('copy'); a.remove(); } }
  function open(url) { const w = window.open(url, '_blank'); if (!w) location.href = url; }
  Sub.copy = copy;

})();
