/* 🚀 وضع المادة الجاية: الساعة 12 الضهر يوم كل امتحان، مذاكِر كله بيقلب على المادة اللي بعدها.
   - لكل مادة «موديل» من سَنَد باسم قصير (سَنَد المحامي، نوفا 1، سيجما 1، أطلس 1): الأسماء والوصف هنا في MODELS بس.
   - كارت «إطلاق موديل جديد» بيظهر مرة واحدة عند كل تبديل، وكل مادة ليها مشهد وحركة مختلفين
     (مطرقة القاضي، لوحة إعلانات بتنور، رسم بياني بيترسم، شريط أخبار عاجل)، وبعد آخر امتحان احتفال «6 من 6».
   - الرئيسية: كارت المادة الحالية، وشارة الموديل، وسَنَد لابس لبس المادة. المحادثة: شارة الموديل، والتحية والاقتراحات بتاعته،
     والأسئلة عن مواد تانية بيقولك هي عند مين. والقانون: سَنَد المحامي (js/mizan.js) بيرد من المقرر بس.
   - ?season=law|mkt|stat|eco|end بيعرض الكارت للتجربة، و ?at=… بيجرّب أي وقت. */
(function () {
  'use strict';
  const U = self.UI, App = self.App; if (!U || !App) return;
  const { esc, Store, Router, haptic } = U;
  const D = () => Store.data;
  const B = () => self.MZBrief;

  /* ================= الموديلات (الاسم والوصف في مكان واحد) ================= */
  const MODELS = {
    law: { name: 'سَنَد المحامي', v: '', ic: '⚖️', img: 'icons/sanad-lawyer.png', scene: 'gavel', c1: '#3a1d5c', c2: '#af52de',
      desc: 'للقانون التجاري والمسائل القانونية وامتحان القانون',
      line: 'أهلًا بيك في المحكمة 🔨',
      feats: ['بيجاوب من المقرر بس: الملخص وكلام الدكتورة والأسئلة العشرة. اللي برّاه يقولك «مش في المقرر»', 'كل إجابة: القاعدة، وبعدها مثال من الحياة، وبعدين إزاي تكتبها في المقالي', 'المحكمة: يديك قضية، وتحكم تجاري ولا مدني، ويقولك الفخ'],
      first: { t: 'احكم في أول قضية', say: 'قضية من المحكمة' },
      chips: ['قضية من المحكمة', 'يعني إيه الاحتراف؟', 'الشخصية الاعتبارية', 'شكل الامتحان', 'الفخاخ'] },
    mkt: { name: 'نوفا', v: '1', ic: '📣', img: 'icons/sanad-marketer.png', scene: 'board', c1: '#5c0f24', c2: '#ff2d55',
      desc: 'للتسويق والمزيج التسويقي وامتحان التسويق',
      line: 'الإعلان نزل 📣',
      feats: ['متخصص في التسويق بس لحد الامتحان', 'المراجعة النهائية والامتحان المتوقع للتسويق في مكان واحد', 'اسأله في أي حتة من المنهج بالعامية'],
      first: { t: 'ابدأ مراجعة التسويق', href: '#subject/mkt' },
      chips: ['ذاكرلي التسويق', 'امتحني 10 أسئلة', 'إيه أهم الأسئلة المتوقعة؟'] },
    stat: { name: 'سيجما', v: '1', ic: '📊', img: 'icons/sanad-statistician.png', scene: 'chart', c1: '#0b3d47', c2: '#30b0c7',
      desc: 'للإحصاء والقوانين والمسائل وامتحان الإحصاء',
      line: 'الأرقام بتتكلم 📊',
      feats: ['متخصص في الإحصاء بس لحد الامتحان', 'يحسبلك الوسط والانحراف والارتباط والانحدار بالخطوات', 'اكتبله الأرقام وهو يحلها معاك'],
      first: { t: 'ابدأ مراجعة الإحصاء', href: '#subject/stat' },
      chips: ['احسب الوسط ل 4 8 15 16 23 42', 'ذاكرلي الإحصاء', 'امتحني 10 أسئلة'] },
    eco: { name: 'أطلس', v: '1', ic: '📈', img: 'icons/sanad-economist.png', scene: 'news', c1: '#0a2350', c2: '#007aff',
      desc: 'للاقتصاد الكلي والمنحنيات وامتحان الاقتصاد',
      line: 'عاجل من غرفة الأخبار 📺',
      feats: ['متخصص في الاقتصاد الكلي بس لحد الامتحان', 'يحلّك النموذج الكينزي والمضاعف خطوة خطوة', 'اسأله عن أي منحنى وهو يشرحه'],
      first: { t: 'ابدأ مراجعة الاقتصاد', href: '#subject/eco' },
      chips: ['ذاكرلي الاقتصاد', 'امتحني 10 أسئلة', 'إيه أهم الأسئلة المتوقعة؟'] }
  };
  const full = m => m.v ? m.name + ' ' + m.v : m.name;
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
    /* مطرقة القاضي بتخبط مرتين على القاعدة، وموجات، والكارت بيتهز */
    gavel: () => '<svg class="sn-sc sn-gavel" viewBox="0 0 320 150" aria-hidden="true">'
      + '<g class="g-rings"><ellipse cx="196" cy="124" rx="30" ry="7"/><ellipse cx="196" cy="124" rx="30" ry="7"/></g>'
      + '<rect x="160" y="118" width="72" height="16" rx="4" fill="#6d4321"/><rect x="166" y="112" width="60" height="10" rx="3" fill="#8d5a2b"/>'
      + '<g class="g-ham"><rect x="196" y="40" width="10" height="92" rx="4" fill="#a8693a" transform="rotate(-90 201 86)"/><rect x="152" y="58" width="34" height="56" rx="7" fill="#6d4321"/><rect x="152" y="64" width="34" height="8" fill="#8d5a2b"/><rect x="152" y="98" width="34" height="8" fill="#8d5a2b"/></g>'
      + '<g class="g-scale" fill="none" stroke="#e9d5ff" stroke-width="3" stroke-linecap="round"><path d="M64 34v78M40 112h48M34 50h60"/><path d="M34 50l-12 30h24zM94 50l-12 30h24z" fill="rgba(233,213,255,.25)"/></g>'
      + '<text class="g-txt" x="250" y="40" text-anchor="middle">الجلسة اتفتحت</text></svg>',
    /* لوحة إعلانات لمباتها بتنور، وحروف الاسم بتولع واحدة واحدة */
    board: m => '<div class="sn-sc sn-board" aria-hidden="true"><div class="b-frame">' + Array.from({ length: 18 }, (_, i) => '<i style="--k:' + i + '"></i>').join('')
      + '<div class="b-in"><small>قريبًا جدًا… لأ، دلوقتي!</small><b>' + esc(full(m)) + '</b></div></div><div class="b-legs"><span></span><span></span></div></div>',
    /* رسم بياني بيترسم لوحده والنقط بتطلع */
    chart: () => '<svg class="sn-sc sn-chart" viewBox="0 0 320 150" aria-hidden="true"><g stroke="rgba(255,255,255,.18)" fill="none"><path d="M40 20v104h250"/><path d="M40 98h250M40 72h250M40 46h250" stroke-dasharray="3 6"/></g>'
      + '<g class="c-bars">' + [30, 52, 40, 70, 58].map((h, i) => '<rect x="' + (58 + i * 46) + '" y="' + (124 - h) + '" width="22" height="' + h + '" rx="3" style="--k:' + i + '"/>').join('') + '</g>'
      + '<path class="c-line" pathLength="1" d="M48 112C90 104 104 80 140 84S200 52 226 50 270 28 286 26"/>'
      + [[48, 112], [140, 84], [226, 50], [286, 26]].map((p, i) => '<circle class="c-dot" cx="' + p[0] + '" cy="' + p[1] + '" r="5" style="--k:' + i + '"/>').join('')
      + '<text class="c-sig" x="296" y="140" text-anchor="end">Σ x̄ σ</text></svg>',
    /* شريط «عاجل» بيجري زي نشرة الأخبار */
    news: (m, id) => '<div class="sn-sc sn-news" aria-hidden="true"><div class="n-studio"><span class="n-live">● LIVE</span><svg class="n-globe" viewBox="0 0 60 60"><circle cx="30" cy="30" r="24"/><ellipse cx="30" cy="30" rx="10" ry="24"/><path d="M6 30h48M10 18h40M10 42h40"/></svg><b class="n-head">إطلاق ' + esc(full(m)) + '</b></div>'
      + '<div class="n-bar"><span class="n-tag">عاجل</span><div class="n-run"><div class="n-mv"><span>' + esc(full(m)) + ' نزل دلوقتي · امتحان الاقتصاد ' + esc(dayTxt(id)) + ' الساعة 10 · النموذج الكينزي والمضاعف خطوة خطوة · آخر امتحان في الترم · ' + '</span><span>' + esc(full(m)) + ' نزل دلوقتي · امتحان الاقتصاد ' + esc(dayTxt(id)) + ' الساعة 10 · النموذج الكينزي والمضاعف خطوة خطوة · آخر امتحان في الترم · ' + '</span></div></div></div></div>',
    /* بعد آخر امتحان: 6 من 6 وورق ملون */
    party: () => '<div class="sn-sc sn-party" aria-hidden="true">' + Array.from({ length: 28 }, (_, i) => '<i style="--k:' + i + ';--x:' + Math.round(Math.random() * 100) + '%;--c:' + ['#ff2d55', '#ffcc00', '#34c759', '#0a84ff', '#af52de', '#ff9500'][i % 6] + '"></i>').join('')
      + '<div class="p-num"><b>6</b><small>من 6</small></div><div class="p-ticks">' + ['🧾', '🏭', '⚖️', '📣', '📊', '📈'].map((e, i) => '<span style="--k:' + i + '">' + e + '</span>').join('') + '</div></div>'
  };

  /* ================= كارت «إطلاق موديل جديد» ================= */
  const SEEN = 'mz:seasonSeen';
  const seenList = () => { try { return JSON.parse(localStorage.getItem(SEEN) || '[]'); } catch (e) { return []; } };
  const markSeen = id => { try { localStorage.setItem(SEEN, JSON.stringify([...new Set([...seenList(), id])])); } catch (e) { /* */ } };
  const name = () => { const d = D(); return d && d.name ? String(d.name).split(' ')[0] : ''; };
  function sheetHTML(id) {
    const nm = name();
    if (id === 'end') return '<div class="sn-top" style="--c1:#1d1d1f;--c2:#ff9500">' + SCENE.party() + '</div><div class="sn-body"><span class="sn-badge">خلّصنا الترم 🎉</span><h2 class="sn-title">6 من 6' + (nm ? ' يا ' + esc(nm) : '') + '!</h2><p class="sn-desc">المحاسبة، والإنتاج، والقانون، والتسويق، والإحصاء، والاقتصاد. كله خلص.</p>'
      + '<div class="sn-sanad"><img src="icons/char.png" alt=""><span class="sn-say">فخور بيك جدًا 🤍 ارتاح، إنت تستاهل.</span></div>'
      + '<div class="sn-btns"><button class="btn block sn-go">شكرًا يا سَنَد 🤍</button></div></div>';
    const m = MODELS[id], go = m.first;
    return '<div class="sn-top" style="--c1:' + m.c1 + ';--c2:' + m.c2 + '">' + SCENE[m.scene](m, id) + '</div>'
      + '<div class="sn-body"><span class="sn-badge"><i></i>إطلاق موديل جديد</span>'
      + '<h2 class="sn-title" id="sn-t">' + m.ic + ' ' + esc(full(m)) + '</h2><p class="sn-desc">' + esc(m.desc) + '</p>'
      + '<div class="sn-sanad"><img src="' + m.img + '" alt=""><span class="sn-say">' + esc(m.line) + '<br><small>سَنَد بيقدّم ' + esc(full(m)) + '. من دلوقتي لحد امتحان ' + SUBN[id] + '، مذاكِر كله ' + SUBN[id] + ' وبس.</small></span></div>'
      + '<ul class="sn-rows"><li style="--i:0"><span>⏳</span><span>امتحان ' + SUBN[id] + ' <b>' + esc(whenTxt(id)) + '</b>' + '</span></li>'
      + m.feats.map((f, i) => '<li style="--i:' + (i + 1) + '"><span>' + ['✨', '🧩', id === 'law' ? '🏛️' : '💬'][i] + '</span><span>' + esc(f) + '</span></li>').join('') + '</ul>'
      + '<div class="sn-btns"><button class="btn block sn-go">' + esc(go.t) + ' ←</button><button class="sn-later">بعدين</button></div></div>';
  }
  function open(id, opt) {
    opt = opt || {};
    /* كل موديل بينزل بكارت «عائلة سَنَد» (js/family.js). الكارت القديم فاضل لاحتفال آخر الترم بس */
    if (MODELS[id] && App.Family) { App.Family.open(id, opt.replay ? null : () => markSeen(id)); return; }
    if (!id || document.querySelector('.sn-root')) return;
    const el = document.createElement('div'); el.className = 'sn-root sn-' + id;
    el.innerHTML = '<div class="sn-scrim"></div><div class="sn-sheet" role="dialog" aria-modal="true" aria-labelledby="sn-t"><button class="sn-x" aria-label="اقفل"><svg viewBox="0 0 20 20" width="16" height="16"><path d="M5 5l10 10M15 5 5 15" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg></button>' + sheetHTML(id) + '</div>';
    document.body.appendChild(el);
    requestAnimationFrame(() => requestAnimationFrame(() => el.classList.add('on')));
    if (!opt.replay) markSeen(id);
    try { haptic && haptic('success'); } catch (e) { /* */ }
    const close = () => { el.classList.remove('on'); setTimeout(() => el.remove(), 380); };
    el.querySelector('.sn-x').onclick = close; el.querySelector('.sn-scrim').onclick = close;
    const later = el.querySelector('.sn-later'); if (later) later.onclick = close;
    el.querySelector('.sn-go').onclick = () => {
      close(); const m = MODELS[id]; if (!m) return;
      if (m.first.say) { App.pendingSay = m.first.say; Router.go('chat'); }
      else if (m.first.href) { const h = m.first.href.replace(/^#/, ''); if (/^subject\//.test(h) && !(App.S && App.S(h.split('/')[1]))) Router.go('chat'); else location.hash = '#' + h; }
    };
  }

  /* ================= الرئيسية ================= */
  /* كارت المادة الحالية مكان كارت الأولوية: القانون بكارت المحكمة (js/app.js) لحد الساعة 12 يوم امتحانه، وبعدها كارت الموديل */
  const prevHub = App.hubCard;
  App.hubCard = () => {
    const id = cur();
    if (id === 'law') return prevHub ? prevHub() : '';
    if (!MODELS[id]) return '';
    const m = MODELS[id];
    return '<a class="card tap prio mb snc" href="#" data-sn-go="' + id + '" style="--c2:' + m.c2 + '"><span class="prio-tag">' + m.ic + ' ' + esc(full(m)) + ' · امتحان ' + SUBN[id] + ' ' + esc(whenTxt(id).split('،')[0]) + '</span><b>' + esc(m.first.t) + '</b><span class="note">' + esc(m.desc) + '</span><span class="prio-go">ابدأ ←</span></a>';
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
    const nm = MODELS[sid];
    return { text: '📌 المادة دي عند <b>' + (nm ? esc(full(nm)) : 'الموديل بتاعها') + '</b>، وهينزل ' + esc(startTxt(sid)) + ' بعد امتحان ' + (B().EXAMS[B().EXAMS.findIndex(x => x.id === sid) - 1] ? SUBN[B().EXAMS[B().EXAMS.findIndex(x => x.id === sid) - 1].id] : '') + '. ' + who + '، فخلّينا فيها دلوقتي.', acts: (m ? m.chips.slice(0, 2) : []).map(s => ({ say: s })), mood: 'nod' };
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
    const o = otherSubject(text, id); if (o) return redirect(o, id);
    /* المحكمة مالقتش، بس «سند بيفكر» عنده الرد (شكل الامتحان، الملغي، أهم حاجة): نسيبه يرد */
    if (r && App.think && App.think.match(text)) return null;
    return r ? { text: r.html, acts: (r.follow || []).map(s => ({ say: s })), mood: 'think' } : null;
  }
  function hello() {
    const id = cur(), m = MODELS[id]; if (!m) return null;
    const nm = name();
    if (id === 'law') return 'أهلًا' + (nm ? ' يا ' + esc(nm) : '') + '! أنا <b>' + esc(full(m)) + '</b> ⚖️، نسخة سَنَد المتخصصة ' + esc(m.desc) + '.<br>بجاوب من المقرر بس: القاعدة، ومثال من الحياة، وإزاي تكتبها في المقالي. ولو عايز تتمرن، قولّي «قضية من المحكمة».';
    return 'أهلًا' + (nm ? ' يا ' + esc(nm) : '') + '! أنا <b>' + esc(full(m)) + '</b> ' + m.ic + '، موديل سَنَد ' + esc(m.desc) + '. اسألني في أي حتة من المنهج.';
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
  App.Season = { MODELS, markSeen, due: safe(() => { const id = cur(); return !!MODELS[id] && !seenList().includes(id); }), cur: safe(cur), handle: safe(handle), hello: safe(hello), chips: safe(chips), nudge: safe(nudge), open, full };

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
    if (busy() || !Router || !Router.cur || !/^(home|chat)$/.test(Router.cur.name) || (!f && App.Family && App.Family.pending())) return;
    if (f) forced = true;
    open(id, { replay: !!f });
  }
  function boot() { setTimeout(tick, 2200); setInterval(tick, 30e3); }
  if (D()) boot(); else { const a = App.after; App.after = fn => { if (a) a(fn); boot(); }; }
})();
