/* وضع المادة الجاية: الساعة 12 الضهر يوم كل امتحان، مذاكِر كله بيقلب على المادة اللي بعدها، وبعد آخر امتحان احتفال «6 من 6».
   - القانون: سَنَد المحامي (js/mizan.js) للباقة الكاملة، وبيرد من المقرر بس. كروته في js/family.js.
   - ?season=end بيعرض الاحتفال للتجربة، و ?at=… بيجرّب أي وقت. */
(function () {
  'use strict';
  const U = self.UI, App = self.App; if (!U || !App) return;
  const { esc, Store, Router, haptic } = U;
  const D = () => Store.data;
  const B = () => self.MZBrief;

  /* ================= المواد ================= */
  const MODELS = {
    law: { name: 'سَنَد المحامي', ic: '⚖️', c2: '#af52de', desc: 'للقانون التجاري والمسائل القانونية وامتحان القانون', first: { t: 'احكم في أول قضية', say: 'قضية من المحكمة' }, chips: ['قضية من المحكمة', 'يعني إيه الاحتراف؟', 'الشخصية الاعتبارية', 'شكل الامتحان', 'الفخاخ'] },
    mkt: { ic: '📣', c2: '#ff2d55', first: { t: 'ابدأ مراجعة التسويق', href: '#subject/mkt' }, chips: ['ذاكرلي التسويق', 'امتحني 10 أسئلة', 'إيه أهم الأسئلة المتوقعة؟'] },
    stat: { ic: '📊', c2: '#30b0c7', first: { t: 'ابدأ مراجعة الإحصاء', href: '#subject/stat' }, chips: ['احسب الوسط ل 4 8 15 16 23 42', 'ذاكرلي الإحصاء', 'امتحني 10 أسئلة'] },
    eco: { ic: '📈', c2: '#007aff', first: { t: 'ابدأ مراجعة الاقتصاد', href: '#subject/eco' }, chips: ['ذاكرلي الاقتصاد', 'امتحني 10 أسئلة', 'إيه أهم الأسئلة المتوقعة؟'] }
  };
  const full = m => m.name || 'سَنَد';
  const SUBN = { acc: 'المحاسبة', prod: 'الإنتاج', law: 'القانون', mkt: 'التسويق', stat: 'الإحصاء', eco: 'الاقتصاد' };
  const DAYS = ['الأحد', 'الاتنين', 'التلات', 'الأربع', 'الخميس', 'الجمعة', 'السبت'];

  /* ================= الوقت والمادة الحالية ================= */
  const at = () => { try { const m = /[?&]at=([^&#]+)/.exec(location.search); const t = m ? Date.parse(decodeURIComponent(m[1])) : NaN; return isNaN(t) ? Date.now() : t; } catch (e) { return Date.now(); } };
  const force = () => { const m = /[?&]season=(\w+)/.exec(location.search); return m ? m[1] : ''; };
  /** المادة الحالية: law | mkt | stat | eco | end | '' (قبل القانون) */
  /* سَنَد المحامي مع الباقة الكاملة بس: من غيرها سَنَد العادي، فمايوعدش بحاجة مقفولة */
  function cur(now) { const id = curId(now); return id === 'law' && self.Mizan && !self.Mizan.ready() ? null : id; }
  function curId(now) {
    if (!B() || App.YEAR !== '2') return '';
    now = now || at();
    const c = B().current(now);
    if (!c) return B().EXAMS.length ? 'end' : '';
    return MODELS[c.id] ? c.id : '';
  }
  const exam = id => B().EXAMS.find(x => x.id === id);
  const examTs = id => new Date(exam(id).d + 'T10:00:00+02:00').getTime();
  const cairo = t => new Date(new Date(t).toLocaleString('en-US', { timeZone: 'Africa/Cairo' }));
  function daysTo(id, now) { const a = cairo(examTs(id)), b = cairo(now || at()); a.setHours(0, 0, 0, 0); b.setHours(0, 0, 0, 0); return Math.round((a - b) / 864e5); }
  function dayTxt(id) { const d = new Date(exam(id).d + 'T12:00:00+02:00'); return DAYS[d.getUTCDay()] + ' ' + d.getUTCDate() + '/' + (d.getUTCMonth() + 1); }
  function whenTxt(id, now) { const k = daysTo(id, now); return (k <= 0 ? 'النهارده' : k === 1 ? 'بكرة' : k === 2 ? 'بعد بكرة' : 'بعد ' + k + ' أيام') + '، ' + dayTxt(id) + ' الساعة 10'; }
  /** الموديل بيشتغل من إمتى: الساعة 12 يوم الامتحان اللي قبله */
  function startTxt(id) { const i = B().EXAMS.findIndex(x => x.id === id), p = B().EXAMS[i - 1]; if (!p) return ''; const d = new Date(p.d + 'T12:00:00+02:00'); return DAYS[d.getUTCDay()] + ' ' + d.getUTCDate() + '/' + (d.getUTCMonth() + 1) + ' الساعة 12'; }

  /* ================= المشاهد ================= */
  const SCENE = {
    /* بعد آخر امتحان: 6 من 6 وورق ملون */
    party: () => '<div class="sn-sc sn-party" aria-hidden="true">' + Array.from({ length: 28 }, (_, i) => '<i style="--k:' + i + ';--x:' + Math.round(Math.random() * 100) + '%;--c:' + ['#ff2d55', '#ffcc00', '#34c759', '#0a84ff', '#af52de', '#ff9500'][i % 6] + '"></i>').join('')
      + '<div class="p-num"><b>6</b><small>من 6</small></div><div class="p-ticks">' + ['🧾', '🏭', '⚖️', '📣', '📊', '📈'].map((e, i) => '<span style="--k:' + i + '">' + e + '</span>').join('') + '</div></div>'
  };

  /* ================= احتفال آخر الترم ================= */
  const SEEN = 'mz:seasonSeen';
  const seenList = () => { try { return JSON.parse(localStorage.getItem(SEEN) || '[]'); } catch (e) { return []; } };
  const markSeen = id => { try { localStorage.setItem(SEEN, JSON.stringify([...new Set([...seenList(), id])])); } catch (e) { /* */ } };
  const name = () => { const d = D(); return d && d.name ? String(d.name).split(' ')[0] : ''; };
  function sheetHTML(id) {
    const nm = name();
    return '<div class="sn-top" style="--c1:#1d1d1f;--c2:#ff9500">' + SCENE.party() + '</div><div class="sn-body"><span class="sn-badge">خلّصنا الترم 🎉</span><h2 class="sn-title">6 من 6' + (nm ? ' يا ' + esc(nm) : '') + '!</h2><p class="sn-desc">المحاسبة، والإنتاج، والقانون، والتسويق، والإحصاء، والاقتصاد. كله خلص.</p>'
      + '<div class="sn-sanad"><img src="icons/char.png" alt=""><span class="sn-say">فخور بيك جدًا 🤍 ارتاح، إنت تستاهل.</span></div>'
      + '<div class="sn-btns"><button class="btn block sn-go">شكرًا يا سَنَد 🤍</button></div></div>';
  }
  function open(id, opt) {
    opt = opt || {};
    if (id !== 'end' || document.querySelector('.sn-root')) return;
    const el = document.createElement('div'); el.className = 'sn-root sn-' + id;
    el.innerHTML = '<div class="sn-scrim"></div><div class="sn-sheet" role="dialog" aria-modal="true" aria-labelledby="sn-t"><button class="sn-x" aria-label="اقفل"><svg viewBox="0 0 20 20" width="16" height="16"><path d="M5 5l10 10M15 5 5 15" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg></button>' + sheetHTML(id) + '</div>';
    document.body.appendChild(el);
    requestAnimationFrame(() => requestAnimationFrame(() => el.classList.add('on')));
    if (!opt.replay) markSeen(id);
    try { haptic && haptic('success'); } catch (e) { /* */ }
    const close = () => { el.classList.remove('on'); setTimeout(() => el.remove(), 380); };
    el.querySelector('.sn-x').onclick = close; el.querySelector('.sn-scrim').onclick = close;
    const later = el.querySelector('.sn-later'); if (later) later.onclick = close;
    el.querySelector('.sn-go').onclick = close;
  }

  /* ================= الرئيسية ================= */
  /* كارت المادة الحالية مكان كارت الأولوية: القانون بكارت المحكمة (js/app.js) لحد الساعة 12 يوم امتحانه، وبعدها كارت الموديل */
  const prevHub = App.hubCard;
  App.hubCard = () => {
    const id = cur();
    if (id === 'law') return prevHub ? prevHub() : '';
    if (!MODELS[id]) return '';
    const m = MODELS[id];
    return '<a class="card tap prio mb snc" href="#" data-sn-go="' + id + '" style="--c2:' + m.c2 + '"><span class="prio-tag">' + m.ic + ' ' + 'امتحان ' + SUBN[id] + ' ' + esc(whenTxt(id).split('،')[0]) + '</span><b>' + esc(m.first.t) + '</b><span class="note">' + esc(m.desc) + '</span><span class="prio-go">ابدأ ←</span></a>';
  };
  const chipHTML = id => { const m = MODELS[id]; return '<button class="sn-chip" data-sn-open="' + id + '" style="--c2:' + m.c2 + '"><span class="sn-dot"></span><b>' + m.ic + ' ' + esc(full(m)) + '</b><small>' + esc(m.desc) + '</small></button>'; };

  /* ================= المحادثة ================= */
  const KEYS = {
    acc: /(محاسب|ميزانيه|قيد|قيود|الشهره|انضمام|انفصال|توزيع الارباح|الجاري|جاري الشريك|راس المال)/,
    prod: /(انتاج|العمليات|الجوده|خرائط الرقابه|المخزون|المسار الحرج|تخصيص|الطاقه الانتاجيه|الموقع|التنبؤ|بيرت|سيجما سته|سته سيجما)/,
    mkt: /(تسويق|التسويق|المزيج التسويقي|التسعير|الترويج|الاعلان|سلوك المستهلك|المستهلك|تجزئه السوق|السوق المستهدف|دوره حياه المنتج|العلامه التجاريه)/,
    stat: /(احصاء|الاحصاء|الوسط|الوسيط|المنوال|الانحراف المعياري|الانحراف|التباين|الارتباط|الانحدار|الاحتمال|التشتت|المدرج التكراري)/,
    eco: /(اقتصاد|الاقتصاد|كينز|الكينزي|المضاعف|الدخل القومي|الناتج القومي|التضخم|البطاله|الميل الحدي|الاستهلاك|الادخار|is lm|السياسه الماليه|السياسه النقديه)/,
    law: /(قانون|القانون|تجاري ولا مدني|الشركه|شركه|التاجر|الاحتراف|المحكمه)/
  };
  const otherSubject = (text, id) => {
    const n = ' ' + self.Engine.norm(text) + ' ';
    const hit = Object.keys(KEYS).filter(k => k !== id && KEYS[k].test(n));
    return hit.length === 1 ? hit[0] : null;
  };
  function redirect(sid, id) {
    const m = MODELS[id], ex = exam(sid), done = ex && B().endOf(ex) <= at();
    const who = m ? 'أنا دلوقتي <b>' + esc(full(m)) + '</b>، متخصص في ' + SUBN[id] + ' بس' : '';
    if (done) return { text: 'امتحان <b>' + SUBN[sid] + '</b> خلص خلاص 👏 ' + who + ' لحد ' + dayTxt(id) + '. يلا نركّز فيها.', acts: (m ? m.chips.slice(0, 2) : []).map(s => ({ say: s })), mood: 'nod' };
    return { text: 'امتحان <b>' + SUBN[sid] + '</b> ' + esc(dayTxt(sid)) + '. ' + who + ' لحد ' + dayTxt(id) + '، فخلّينا فيها دلوقتي، وبعدها نفتح ' + SUBN[sid] + ' سوا.', acts: (m ? m.chips.slice(0, 2) : []).map(s => ({ say: s })), mood: 'nod' };
  }
  const mstate = () => { const d = D(); return d.mizan || (d.mizan = {}); };
  if (self.Mizan && self.Sub && Sub.court) self.Mizan.setData(Sub.court()); /* محكمة القانون: لباقة 200 بس */
  const paid = () => !!(self.Sub && Sub.on && Sub.on());
  /** خطوات «بيفكر»: اللي المحكمة عملته فعلًا مع السؤال ده (js/mizan.js). الحكم على قضية ولا قضية جديدة مايحتاجوش خطوات */
  const steps = r => {
    const t = D() && D().track === 'ext' ? 'انتساب' : 'انتظام';
    if (r.kind === 'topic') return [['بدوّر في مقرر القانون', ['مقرر ' + t]], ['لقيت القاعدة', ['بجيب معاها مثال']], ['برتّبها زي ما بتتكتب في الورقة', []]];
    if (r.kind === 'out') return [['بدوّر في مقرر القانون', ['مقرر ' + t]], ['براجع اللي عليك واللي ملغي', []]];
    if (r.kind === 'traps') return [['براجع أسئلة الدكتورة', ['بطلّع الحتت اللي بتوقّع']]];
    if (r.kind === 'nums') return [['بلمّ الأرقام من المقرر', ['مقرر ' + t]]];
    if (r.kind === 'format') return [['براجع شكل الامتحان', ['مسارك: ' + t]]];
    return null;
  };
  /** رد الموديل الحالي قبل «المخ» العادي، أو null */
  function handle(text) {
    const id = cur(); if (!MODELS[id]) return null;
    let r = null;
    if (id === 'law' && self.Mizan && self.Mizan.ready()) {
      r = self.Mizan.reply(text, mstate(), { paid: paid(), track: D() && D().track });
      try { Store.save(); } catch (e) { /* */ }
      if (r && r.kind !== 'none') return { text: r.html, think: steps(r), acts: (r.follow || []).map(s => ({ say: s })), mood: r.mood || 'nod' };
    }
    const o = id === 'law' && otherSubject(text, id); if (o) return redirect(o, id);
    /* المحكمة مالقتش، بس «سند بيفكر» عنده الرد (شكل الامتحان، الملغي، أهم حاجة): نسيبه يرد */
    if (r && App.think && App.think.match(text)) return null;
    return r ? { text: r.html, acts: (r.follow || []).map(s => ({ say: s })), mood: 'think' } : null;
  }
  function hello() {
    const id = cur(), m = MODELS[id]; if (!m) return null;
    const nm = name();
    if (id === 'law') return 'أهلًا' + (nm ? ' يا ' + esc(nm) : '') + '! أنا <b>' + esc(full(m)) + '</b> ⚖️، نسخة سَنَد المتخصصة ' + esc(m.desc) + '.<br>بجاوب من المقرر بس: القاعدة، ومثال من الحياة، وإزاي تكتبها في المقالي. ولو عايز تتمرن، قولّي «قضية من المحكمة».';
    return 'أهلًا' + (nm ? ' يا ' + esc(nm) : '') + '! أنا <b>سَنَد</b> 👋 الجاي امتحان <b>' + SUBN[id] + '</b>. اسألني في أي حتة من المنهج.';
  }
  const chips = () => { const m = MODELS[cur()]; return m ? m.chips : null; };
  /* فقاعة سَنَد في الرئيسية: على المادة الحالية مش على امتحان خلص */
  function nudge() {
    const id = cur(), m = MODELS[id]; if (!m) return null;
    const k = daysTo(id), nm = name() ? ' يا ' + esc(name()) : '';
    if (k <= 0) return 'امتحان <b>' + SUBN[id] + '</b> النهارده الساعة 10! مراجعة خفيفة وبس' + nm + '، وإنت قدها 💪';
    if (k === 1) return 'بكرة امتحان <b>' + SUBN[id] + '</b>. راجع غلطاتك والمقالي، ونام بدري 🌙';
    return '<b>' + m.ic + ' ' + esc(full(m)) + '</b> معاك' + nm + '. امتحان ' + SUBN[id] + ' بعد <b>' + (k === 2 ? 'يومين' : k + ' أيام') + '</b>. ' + (id === 'law' ? 'قولّي «قضية من المحكمة» ونبدأ.' : 'يلا خطوة النهارده.');
  }

  const safe = f => function () { try { return f.apply(null, arguments); } catch (e) { return null; } };
  App.Season = { MODELS, markSeen, due: safe(() => cur() === 'end' && !seenList().includes('end')), cur: safe(cur), handle: safe(handle), hello: safe(hello), chips: safe(chips), nudge: safe(nudge), open, full };

  /* شارة الموديل في الرئيسية والمحادثة، ولبس المادة على سَنَد */
  const prevAfter = App.afterRender;
  App.afterRender = (view, r) => {
    if (prevAfter) prevAfter(view, r);
    const id = cur(); if (!view || !r || !MODELS[id]) return;
    if (r.name === 'home') { const h = view.querySelector('.hero'); if (h && !view.querySelector('.sn-chip')) h.insertAdjacentHTML('afterend', chipHTML(id)); }
    if (r.name === 'chat') { const c = view.querySelector('#chatBox'); if (c && !view.querySelector('.sn-chip')) c.insertAdjacentHTML('beforebegin', chipHTML(id)); }
    if ((r.name === 'home' || r.name === 'chat') && App.sanadDress) setTimeout(() => view.querySelectorAll('.char').forEach(c => { if (!c.closest('.pal')) App.sanadDress(c, id); }), 90);
    view.querySelectorAll('[data-sn-open]').forEach(b => b.onclick = e => { e.preventDefault(); haptic && haptic(); open(b.dataset.snOpen, { replay: 1 }); });
    view.querySelectorAll('[data-sn-go]').forEach(b => b.onclick = e => { e.preventDefault(); const m = MODELS[b.dataset.snGo]; if (!m) return; if (m.first.href && App.S && App.S(m.first.href.split('/')[1])) location.hash = m.first.href; else { App.pendingSay = m.chips[0]; Router.go('chat'); } });
  };

  /* الكارت: مرة واحدة عند كل تبديل، أول ما الشاشة تفضى. وبيتقلب لوحده الساعة 12 حتى لو التطبيق مفتوح */
  const busy = () => (document.activeElement && document.activeElement.id === 'chatIn') || document.querySelector('.fm-root, .ln-root, .nag, .thx-ov, .sn-root, .sheet, .lock, .tour, .wn-sheet, .award-pop, .qb-ov');
  let last = '', forced = false;
  function tick() {
    if (!D()) return;
    const f = force(), id = f || cur(); if (!id) return;
    /* الساعة 12: الصفحة المفتوحة بتترسم تاني على المادة الجديدة */
    if (!f && last && last !== id && Router && Router.cur) Router.render();
    last = id;
    if (f ? forced : seenList().includes(id)) return;
    if (busy() || !Router || !Router.cur || !/^(home|chat)$/.test(Router.cur.name) || (!f && App.Family && App.Family.pending()) || id !== 'end') return;
    if (f) forced = true;
    open(id, { replay: !!f });
  }
  function boot() { setTimeout(tick, 2200); setInterval(tick, 30e3); }
  if (D()) boot(); else { const a = App.after; App.after = fn => { if (a) a(fn); boot(); }; }
})();
