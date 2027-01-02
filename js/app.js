/* مذاكِر — الشاشات الأساسية: الرئيسية، المواد، الدرس، البطاقات، الامتحان، المحادثة */
(function () {
  'use strict';
  const E = self.Engine, U = self.UI;
  const { $, $$, esc, icon, Store, Router, header, sheet, toast, Char, buddy, md, haptic, beep, confirmBox } = U;
  /* المنهج المدمج (لو اتضاف تاني في js/content) + المواد اللي كل مستخدم بيضيفها لنفسه */
  /* السنة الدراسية: كل طالب بيشوف مواد سنته بس (المواد من غير year = سنة تانية) */
  /* سنة أولى مقفولة حاليًا (طلب صاحب المنصة): الكل سنة تانية. لرجوعها خلّي Y1_ON = true هنا وفي gate.js و sub.js و app2.js */
  const Y1_ON = false;
  const YEAR = Y1_ON ? (() => { try { return localStorage.getItem('mz:year') === '1' ? '1' : '2'; } catch (e) { return '2'; } })() : '2';
  if (!Y1_ON) try { localStorage.setItem('mz:year', '2'); } catch (e) {}
  App.YEAR = YEAR;
  /* مواد خاصة بحسابات معينة (زي سياسة هاجر): بتظهر لأصحابها بس */
  const forMe = s => !s.only || (() => { try { const w = self.Sub && Sub.who && Sub.who(); return !!w && [].concat(s.only).includes(w); } catch (e) { return false; } })();
  const BUILT = (self.MZ_CONTENT || []).filter(s => String(s.year || 2) === YEAR && forMe(s));
  BUILT.forEach(s => { E.mergePlus(s, (self.MZ_PLUS || {})[s.id]); (s.concepts || []).forEach(c => { c.s = s.id; }); if (self.Figs) Figs.reg(s.id, s.figs); });
  const SUBJ = [], LESSONS = {};
  let CONCEPTS = [];
  const S = id => SUBJ.find(s => s.id === id);
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const D = () => Store.data;
  /* أسامي الدلع: آيه مسعد بيناديها آيه أو يويو أو فتكات 😂 */
  const NICK = { aya: ['آيه', 'يويو', 'فتكات 😂'], heba: ['هبه'], nadiag: ['نادية', 'نادو', 'نادو'] };
  const nick = d => { const w = self.Sub && Sub.who && Sub.who(), L = NICK[w]; return L ? L[Math.floor(Math.random() * L.length)] : d.name; };
  App.nick = nick;
  const COLORS = ['blue', 'green', 'orange', 'purple', 'pink', 'teal', 'indigo', 'red', 'yellow'];
  function refreshSubjects() {
    SUBJ.length = 0; Object.keys(LESSONS).forEach(k => delete LESSONS[k]);
    const mine = ((Store.data && Store.data.subjects) || []).map(x => Object.assign(x, { lessons: x.lessons || [], kind: x.kind || 'نظري', short: x.short || x.name, color: x.color || 'blue', icon: x.kind === 'عملي' || x.kind === 'عملي + نظري' ? 'calc' : 'book' }));
    /* دروس الانتساب (track: 'ext') مابتظهرش لطالب الانتظام، واللي ماحددش بيشوف الكل */
    const tr = Store.data && Store.data.track;
    BUILT.forEach(s => {
      if (!s._all) s._all = s.lessons; s.lessons = s._all.filter(l => !l.track || !tr || l.track === tr);
      /* المراجعة النهائية والنماذج حسب النظام: الانتساب ليه مراجعته (finalExt) ونماذجه (tr: 'ext') */
      if (s._final === undefined) s._final = s.final || null;
      const has = id => !!id && s.lessons.some(l => l.id === id);
      s.final = tr === 'ext' && has(s.finalExt) ? s.finalExt : has(s._final) ? s._final : has(s.finalExt) ? s.finalExt : null;
      if (s.models) { if (!s._models) s._models = s.models; s.models = s._models.filter(m => !m.tr || m.tr === (tr || 'reg')); }
    });
    SUBJ.push(...BUILT, ...mine.map(x => Object.assign({}, x, { tools: [], cards: [], questions: [], concepts: [], custom: true })));
    SUBJ.forEach(x => x.lessons.forEach((l, i) => { l.s = x.id; l.i = i; LESSONS[l.id] = l; }));
    const hand = [].concat(...SUBJ.map(x => (x.concepts || []).filter(c => !c.l || LESSONS[c.l]))), hk = new Set(hand.map(c => E.bare(c.k).trim()));
    /* سَنَد بيتعلّم لوحده من كل ملخص مفتوح؛ المفاهيم المكتوبة بإيدي ليها الأولوية */
    const auto = [].concat(...SUBJ.filter(x => !x.custom).map(x => E.autoConcepts(x))).filter(c => !hk.has(E.bare(c.k).trim()));
    CONCEPTS = hand.concat(auto); App.CONCEPTS_N = { hand: hand.length, auto: auto.length };
    E.setSubjects(SUBJ);
  }
  App.refreshSubjects = refreshSubjects;
  /** السؤال ده عن مفهوم قانون معروف بالاسم؟ (المحكمة بتسيبه للشرح العادي عشان ماتردش برد قريب بس مش هو) */
  /** السؤال عن مفهوم من مادة تانية بالاسم ومفيش مفهوم قانون فيه: المحكمة ماتردش */
  App.otherHit = t => { try { const f = E.findConcepts(CONCEPTS, t); return f.some(c => c.s && c.s !== 'law' && E.bare(c.k).trim().length >= 6) && !App.lawHit(t); } catch (e) { return false; } };
  /** فيه مفهوم واضح للسؤال ده؟ (المحكمة بتسيب الشرح العادي يرد) */
  App.hasConcept = t => { try { return !!E.tutor(CONCEPTS, t, { prefer: curExamId() }); } catch (e) { return false; } };
  App.lawHit = t => { try { return E.findConcepts(CONCEPTS, t).some(c => (c.s === 'law' || (LESSONS[c.l] && LESSONS[c.l].s === 'law')) && E.bare(c.k).trim().length >= 5); } catch (e) { return false; } };
  /* حاجة مش في المقرر أصلًا: ماتتقالش «موجودة في درس للمشتركين» */
  const OUT = c => c && c.s === 'law' && /(اوراق تجاريه|عقود تجاريه|دفاتر تجاريه)/.test(E.bare(c.k)) ? { text: /دفاتر/.test(E.bare(c.k)) ? 'الدفاتر التجارية والسجل التجاري مش مقررين على الانتظام، ومقررين على الانتساب بس.' : /عقود/.test(E.bare(c.k)) ? 'العقود التجارية (كعقد البيع التجاري) ليست من مقرر القانون التجاري هذا الترم.' : 'الأوراق التجارية (الكمبيالة والسند لأمر والشيك) ليست من مقرر القانون التجاري هذا الترم.', mood: 'nod' } : null;
  /* مادة الامتحان الجاي (js/brief.js): سَنَد بيفضّلها لو السؤال ينفع لأكتر من مادة */
  const curExamId = () => { try { const c = self.MZBrief && MZBrief.current(); return c && S(c.id) ? c.id : null; } catch (e) { return null; } };
  /* التخصيص: سَنَد متخصص في مادة الامتحان الجاي بس (القانون لحد السبت 26/12 الساعة 12، وبعدها التسويق لوحده، وهكذا).
     المواد اللي امتحانها خلص بتستخبى من الشات، والمواد الجاية بترد «عليها الدور بعد …» بدل ما سَنَد يجاوب من مادة غلط. */
  const focusId = () => curExamId();
  const sOfC = c => c && (c.s || (LESSONS[c.l] || {}).s);
  const inFocus = sid => { const f = focusId(); return !f || !sid || sid === f; };
  const examOf = id => ((self.MZBrief && MZBrief.EXAMS) || []).find(x => x.id === id);
  const examDone = id => { const x = examOf(id), c = self.MZBrief && MZBrief.current(); try { return !!x && (!c || MZBrief.endOf(x) < MZBrief.endOf(c)); } catch (e) { return false; } };
  function offFocus(sid) {
    const al = x => /^ال/.test(x) ? x : 'ال' + x, f0 = S(focusId()), o0 = S(sid), f = { id: f0.id, short: al(f0.short) }, o = { short: al(o0.short) }, fx = examOf(f.id), ox = examOf(sid), dd = x => { const t = new Date(x.d + 'T12:00:00+02:00'); return ['الأحد', 'الاتنين', 'التلات', 'الأربع', 'الخميس', 'الجمعة', 'السبت'][t.getUTCDay()] + ' ' + t.getUTCDate() + '/' + (t.getUTCMonth() + 1); };
    const text = examDone(sid)
      ? 'امتحان <b>' + esc(o.short) + '</b> خلص خلاص 👏 دلوقتي أنا متخصص في <b>' + esc(f.short) + '</b> بس' + (fx ? '، وامتحانه ' + dd(fx) : '') + '. اسألني فيه وأنا معاك.'
      : '<b>' + esc(o.short) + '</b> عليها الدور بعد ' + esc(f.short) + (ox ? ' (امتحانها ' + dd(ox) + ')' : '') + ' 📌<br>دلوقتي أنا متخصص في <b>' + esc(f.short) + '</b> بس عشان أركز معاك فيه' + (fx ? ' لحد امتحانه ' + dd(fx) : '') + '، وأول ما يخلص هتحوّل لوحدي للمادة اللي بعده.';
    return { text, acts: [{ say: 'امتحني في ' + f.short }, { say: 'أراجع إيه في ' + f.short + '؟' }], mood: 'nod', off: sid };
  }
  Object.assign(App, { focusId, inFocus });
  const SCN = { mid: 'ميدترم', final: 'فاينال', both: 'ميدترم وفاينال', all: 'كل المنهج' };
  const inSc = (lid, sc) => E.inScope(D().scope, lid, sc);
  const hasMid = sid => !!S(sid) && S(sid).lessons.some(l => inSc(l.id, 'mid'));
  const today = () => E.ymd(new Date());
  const now = () => Date.now();

  /* ---------- البيانات المشتقة ---------- */
  function builtinCards() {
    const out = [];
    BUILT.forEach(s => s.cards.forEach((c, i) => out.push({ id: s.id + ':' + (c[3] || 'c' + i), s: s.id, l: c[2], front: c[0], back: c[1] })));
    return out;
  }
  const BUILT_CARDS = builtinCards();
  function allCards() { return BUILT_CARDS.filter(c => !c.l || LESSONS[c.l]).concat((D().custom.cards || []).filter(c => S(c.s)).map(c => Object.assign({ custom: true }, c))); }
  const TYPE = { mcq: 'mcq', tf: 'tf', fill: 'fill', num: 'num' };
  const BUILT_Q = []; BUILT.forEach(s => s.questions.forEach((q, i) => BUILT_Q.push({ id: s.id + ':' + (q.k || 'q' + i), s: s.id, l: q.l, type: TYPE[q.t], q: q.q, options: q.o, answer: q.a, accept: q.accept, tol: q.tol, explain: q.e, roast: q.r, star: !!q.x, why: q.w || '', on: q.on, vars: q.v, keys: q.kw, fix: q.fix, ext: !!q.ext, tr: q.tr })));
  function allQuestions() { const tr = D() && D().track; return BUILT_Q.filter(q => (!q.l || LESSONS[q.l]) && (!q.tr || !tr || q.tr === tr)).concat((D().custom.questions || []).filter(q => S(q.s)).map(q => Object.assign({ custom: true }, q))); }
  const cardsOf = (sid, lid) => allCards().filter(c => (!sid || c.s === sid) && (!lid || c.l === lid));
  const questionsOf = (sid, lid) => allQuestions().filter(q => (!sid || q.s === sid) && (!lid || q.l === lid));
  function dueCards(sid, lid) { const t = now(); return cardsOf(sid, lid).filter(c => D().srs[c.id] && D().srs[c.id].due <= t); }
  function newCards(sid, lid) { return cardsOf(sid, lid).filter(c => !D().srs[c.id]); }
  function lessonAcc(lid) { let n = 0, ok = 0; for (const a of D().attempts) if (a.l === lid) { n++; if (a.ok) ok++; } return { n, ok, score: (ok + 1) / (n + 2) }; }
  /* تقديرك المتوقع في مادة: كل درس بوزن عدد أسئلته، ونسبته من آخر 20 إجابة فيه (بتتشد ناحية 50% لو الإجابات قليلة)،
     والدرس اللي ماحلتش فيه ولا سؤال بيتحسب 35% (لسه ماتمرّنتش عليه). محتاج 10 إجابات على الأقل عشان يطلع توقع. */
  const GRADES = [[85, 'امتياز', 'green'], [75, 'جيد جدًا', 'teal'], [65, 'جيد', 'blue'], [50, 'مقبول', 'orange'], [0, 'ضعيف', 'red']];
  function predictGrade(sid) {
    const s = S(sid); if (!s) return null;
    const by = {}; for (const a of D().attempts) if (a.s === sid && LESSONS[a.l]) (by[a.l] = by[a.l] || []).push(a.ok);
    let wSum = 0, pSum = 0, tried = 0, total = 0, n = 0; const rows = [];
    for (const l of s.lessons) {
      if (l.locked) continue; const qn = questionsOf(sid, l.id).length; if (!qn) continue;
      const w = Math.sqrt(qn), xs = (by[l.id] || []).slice(-20), ok = xs.filter(Boolean).length;
      const p = xs.length ? (ok + 2) / (xs.length + 4) : 0.35;
      wSum += w; pSum += w * p; total++; n += xs.length; if (xs.length >= 3) tried++;
      rows.push({ l, p, n: xs.length });
    }
    if (!total) return null;
    const pct = Math.round(pSum / wSum * 100), g = GRADES.find(x => pct >= x[0]), nx = GRADES[GRADES.indexOf(g) - 1];
    const weak = rows.slice().sort((a, b) => a.p - b.p || a.n - b.n).slice(0, 3);
    return { pct, grade: g[1], color: g[2], next: nx ? { grade: nx[1], at: nx[0] } : null, n, tried, total, ready: n >= 10, weak };
  }
  function gradeCardHTML(s, compact) {
    const g = predictGrade(s.id); if (!g) return '';
    if (!g.ready) return compact ? '' : '<div class="card mb gradecard"><b>🎯 تقديرك المتوقع</b><p class="note">حل ' + (10 - g.n) + ' سؤال كمان في ' + esc(s.short || s.name) + ' وأقولك تقديرك المتوقع لو الامتحان النهارده.</p><a class="btn sm tint" href="#quiz?s=' + s.id + '&n=10">امتحني 10 أسئلة</a></div>';
    const marks = GRADES.slice(0, 4).map(x => '<i style="right:' + x[0] + '%" title="' + x[1] + '"></i>').join('');
    if (compact) return '<span class="pill ' + g.color + '">🎯 ' + g.grade + ' · ' + g.pct + '%</span>';
    return '<div class="card mb gradecard"><div class="gc-top"><span class="gc-l">🎯 تقديرك المتوقع لو الامتحان النهارده</span><span class="gc-g c-' + g.color + '">' + g.grade + '</span><span class="gc-p">' + g.pct + '%</span></div>'
      + '<div class="gc-bar"><b style="width:' + g.pct + '%;background:var(--' + g.color + ')"></b>' + marks + '</div><div class="gc-sc">' + GRADES.slice(0, 4).map(x => '<span style="right:' + x[0] + '%">' + x[0] + '</span>').join('') + '</div>'
      + (g.next ? '<p class="note mt">عشان توصل لـ <b>' + g.next.grade + '</b> محتاج <b>' + (g.next.at - g.pct) + '%</b> كمان. ابدأ بالدروس دي:</p>' : '<p class="note mt">برافو! 🏆 كمّل على كده وراجع الأضعف عشان تثبت.</p>')
      + '<div class="gc-weak">' + g.weak.map(w => '<a class="chip" href="#quiz?l=' + w.l.id + '&n=10&go=1">' + (w.n ? Math.round(w.p * 100) + '% · ' : 'لسه ماحلّتش · ') + esc((t => t.length > 32 ? t.slice(0, t.lastIndexOf(' ', 31)) + '…' : t)(w.l.title.replace(/^[^:]*:\s*/, '').replace(/\s*\(.*$/, ''))) + '</a>').join('') + '</div>'
      + '<p class="note gc-f">مبني على ' + g.n + ' إجابة في ' + g.tried + ' من ' + g.total + ' دروس. ده توقع تقريبي من حلك هنا، وكل ما تحل أكتر يبقى أدق.</p></div>';
  }
  function lessonProgress(lid) {
    const d0 = D(), read = !!d0.lessonsRead[lid], ran = !!(d0.examRuns || {})[lid];
    /* خلص الدرس = قرا الملخص + خلّص امتحان الفصل (أو الدرس مالوش امتحان) ← 100% (البورد والبطاقات زيادة مش شرط) */
    if (d0.lessonsDone[lid] || (read && (ran || !questionsOf(null, lid).length))) return 1;
    const cs = cardsOf(null, lid);
    const m = cs.length ? cs.reduce((s, c) => s + E.mastery(D().srs[c.id]), 0) / cs.length : 0;
    const a = lessonAcc(lid); const acc = a.n ? a.ok / a.n * Math.min(1, a.n / 4) : 0;
    let p = 0.2 * (read ? 1 : 0) + 0.45 * m + 0.35 * acc;
    if (ran) p = Math.max(p, 0.85); /* خلّص الامتحان من غير ما يفتح الملخص */
    return Math.min(1, p);
  }
  function subjectProgress(sid) { const ls = S(sid).lessons; return ls.length ? ls.reduce((s, l) => s + lessonProgress(l.id), 0) / ls.length : 0; }
  function logDay(patch) {
    const k = today(); const d = D().days[k] || (D().days[k] = { min: 0, cards: 0, q: 0, ok: 0 });
    for (const [x, v] of Object.entries(patch)) d[x] = (d[x] || 0) + v;
    Store.save();
  }
  function streakNow() { return E.streak(new Set(Object.keys(D().days).filter(k => { const d = D().days[k]; return d.min || d.cards || d.q; }))); }
  function upcomingExams() { const t = E.startOfDay(new Date()); return (D().exams || []).filter(e => S(e.subject) && new Date(e.date) >= t).sort((a, b) => (a.date + (a.time || '')).localeCompare(b.date + (b.time || ''))); }
  /* امتحانات برّه البرنامج بتدخل الخطة (المحاسبة: مالهاش محتوى، فأسبوع قبلها بيتساب ليها) */
  const TERM_EXTRA = () => YEAR === '2' ? [{ id: 'acc', name: 'المحاسبة في شركات الأشخاص', date: '2026-12-19' }] : [];
  function termPlan(force) {
    const d = D(), exams = upcomingExams().map(e => ({ id: e.id, subject: e.subject, date: e.date })), extra = TERM_EXTRA();
    const lessons = {}; SUBJ.forEach(s => { lessons[s.id] = s.lessons.filter(l => !l.locked).map(l => l.id); });
    const key = E.hashStr(JSON.stringify([exams.map(e => e.subject + e.date), extra.map(x => x.date), SUBJ.map(s => s.id + ':' + lessons[s.id].join())]));
    const prog = {}; Object.keys(LESSONS).forEach(l => { prog[l] = lessonProgress(l); });
    const has = {}; SUBJ.forEach(s => { has[s.id] = { final: !!s.final, recite: !!(App.reciteItems && App.reciteItems(s.id).open.length) }; });
    let tp = d.termPlan;
    if (force || !tp || tp.key !== key) {
      const r = E.buildTermPlan({ exams, extra, lessons, progress: prog, has });
      tp = d.termPlan = { key, made: today(), studyEnd: r.studyEnd, days: r.days }; Store.save(); return tp;
    }
    /* اللي اتأخر: الدروس اللي يومها فات ولسه ماخلصتش بتتوزع تاني من النهارده لحد آخر يوم مذاكرة */
    const t = today(); let late = false;
    Object.keys(tp.days).forEach(k => { if (k < t && tp.days[k].some(it => it.type === 'lesson' && (prog[it.lesson] || 0) < 0.995 && LESSONS[it.lesson])) late = true; });
    if (late) {
      const undone = [];
      Object.keys(tp.days).sort().forEach(k => { tp.days[k] = tp.days[k].filter(it => { if (it.type === 'lesson' && (prog[it.lesson] || 0) < 0.995 && LESSONS[it.lesson]) { undone.push(it); return false; } return true; }); if (!tp.days[k].length) delete tp.days[k]; });
      const end = tp.studyEnd && tp.studyEnd >= t ? tp.studyEnd : t, sp = E.spreadLessons(undone, new Date(), new Date(end + 'T00:00:00'));
      Object.keys(sp).forEach(k => { tp.days[k] = sp[k].concat(tp.days[k] || []); });
      Store.save();
    }
    return tp;
  }
  function plan() {
    const lessons = {}; SUBJ.forEach(s => { lessons[s.id] = s.lessons.filter(l => !l.locked).map(l => l.id); });
    const exams = upcomingExams().filter(e => S(e.subject)).map(e => { const sc = E.examScope(e.kind), ls = sc === 'all' || (sc === 'mid' && !hasMid(e.subject)) ? null : E.scopeLessons(D().scope, lessons[e.subject], sc); return { id: e.id, subject: e.subject, date: new Date(e.date), lessons: ls && ls.length ? ls : null }; });
    const prog = {}; Object.keys(LESSONS).forEach(l => { prog[l] = lessonProgress(l); });
    return E.buildPlan(exams, lessons, prog, { perDay: D().settings.perDay || 3 });
  }
  function greeting() { const h = new Date().getHours(); return h < 5 ? 'سهران؟' : h < 12 ? 'صباح الخير' : h < 17 ? 'أهلًا' : 'مساء الخير'; }
  const subjIcon = (s, size = '') => '<span class="ic bg-' + s.color + '" ' + size + '>' + icon(s.icon) + '</span>';
  const ring = (p, s = 44, c) => p >= 0.995 ? '<span class="ring done" style="--p:100;--s:' + s + 'px;--c:#22c55e" title="100%"><span>✓</span></span>'
    : '<span class="ring" style="--p:' + Math.round(p * 100) + ';--s:' + s + 'px' + (c ? ';--c:' + c : '') + '"><span>' + Math.round(p * 100) + '</span></span>';

  /* ---------- «الخطوة الجاية»: كل درس 3 خطوات ثابتة: 📖 الملخص ← 🎬 الشرح على البورد ← 📝 امتحان 20 سؤال ---------- */
  function lessonSteps(lid) {
    const l = LESSONS[lid], d = D(); if (!l) return [];
    const run = (d.examRuns || {})[lid], hasQ = questionsOf(null, lid).length > 0, hasB = !!(App.Board && App.Board.has(lid));
    const st = [{ k: 'read', ic: '📖', t: 'اقرا الملخص', m: 10, done: !!((d.readEnd || {})[lid] || d.lessonsDone[lid] || (run && run.times)), href: '#lesson/' + lid + '?go=read' }];
    if (hasB) st.push({ k: 'board', ic: '🎬', t: 'اتفرج على الشرح على البورد', m: Math.max(5, Math.round(App.Board.count(lid) * 0.9)), done: !!((d.board || {})[lid] && d.board[lid].done), href: '#board/' + lid });
    if (hasQ) st.push({ k: 'exam', ic: '📝', t: 'امتحان الدرس (' + App.N_LESSON + ' سؤال)', m: 15, done: !!(run && run.best >= 0.7), tried: !!(run && run.times), href: '#exam/' + lid });
    return st;
  }
  const lessonDoneAll = lid => { const st = lessonSteps(lid); return !!D().lessonsDone[lid] || (st.length > 0 && st.every(x => x.done)); };
  function studyLessons(s) { return s.lessons.filter(l => !l.locked && l.id !== s.final && !l.only); }
  /** الخطوة الجاية للطالب: يكمّل الدرس اللي كان فيه، وإلا أول درس مش خالص في المادة اللي امتحانها أقرب */
  function nextStep(sid) {
    const d = D(), ex = upcomingExams(), subs = SUBJ.filter(s => !s.custom && !s.only && studyLessons(s).length);
    if (!subs.length) return null;
    const pickIn = s => { for (const l of studyLessons(s)) { if (lessonDoneAll(l.id)) continue; const st = lessonSteps(l.id), i = st.findIndex(x => !x.done); if (i < 0) continue; return { s, l, st, i, step: st[i] }; } return null; };
    if (sid) { const s = S(sid); return s ? pickIn(s) || { s, all: true } : null; }
    const last = d.lastLesson && LESSONS[d.lastLesson];
    if (last && !lessonDoneAll(last.id) && subs.includes(S(last.s))) { const st = lessonSteps(last.id), i = st.findIndex(x => !x.done); if (i >= 0) return { s: S(last.s), l: last, st, i, step: st[i] }; }
    /* بعد ما يخلّص درس: يكمّل في نفس المادة الأول، وبعدها المادة اللي امتحانها أقرب */
    const order = (last ? [S(last.s)] : []).concat(ex.map(e => S(e.subject)).filter(s => s && subs.includes(s)), subs);
    for (const s of order) { if (!s) continue; const r = pickIn(s); if (r) return r; }
    return { all: true };
  }
  function nextStepHTML(opts) {
    const o = opts || {}, n = nextStep(o.sid); if (!n) return '';
    if (n.all) return '<a class="card tap nxcard done mb" href="#finals">' + Char.html('', 56) + '<span class="nx-b"><span class="nx-k">🏆 خلصت كل الدروس!</span><b>يلا على المراجعة النهائية</b><span class="note">' + App.N_FINAL + ' سؤال بشكل الامتحان</span></span><span class="nx-go">▶</span></a>';
    const dots = n.st.map((x, i) => '<i class="' + (x.done ? 'ok' : i === n.i ? 'now' : '') + '" title="' + esc(x.t) + '">' + (x.done ? '✓' : x.ic) + '</i>').join('<u></u>');
    return '<a class="card tap nxcard mb" href="' + n.step.href + '">' + Char.html('', 56)
      + '<span class="nx-b"><span class="nx-k">' + esc(o.kicker || ('🎯 يلا نذاكر · ' + n.step.m + ' دقايق بس')) + '</span>'
      + '<b>' + n.step.ic + ' ' + esc(n.step.t) + '</b>'
      + '<span class="note">' + esc(n.s.short || n.s.name) + ' · ' + esc(n.l.title) + '</span>'
      + '<span class="nx-dots">' + dots + '<small>الخطوة ' + (n.i + 1) + ' من ' + n.st.length + '</small></span></span>'
      + '<span class="nx-go">▶</span></a>';
  }
  document.addEventListener('click', e => { if (e.target.closest && e.target.closest('#enoughBtn')) try { sessionStorage.setItem('mz:bye', Date.now()); } catch (x) {} });
  /** رسالة سند: صغيرة ومشجّعة (خطوة صغيرة، رجوع بعد غياب، سلسلة، امتحان قرّب) */
  function sanadNudge() {
    const d = D(), n = esc(nick(d) || 'يا بطل'), st = streakNow(), mins = (d.days[today()] || {}).min || 0, ex = upcomingExams()[0];
    let bye = 0; try { bye = +sessionStorage.getItem('mz:bye') || 0; } catch (x) {}
    if (bye && Date.now() - bye < 36e5) return 'شطور يا ' + n + '! 💙 كده كفاية النهارده، ارتاح. السلسلة اتحفظت 🔥 وأشوفك بكرة نكمّل خطوة.';
    const sn = App.Season && App.Season.nudge && App.Season.nudge(); if (sn) return sn;
    const away = Object.keys(d.days).length ? E.daysBetween(new Date(Object.keys(d.days).sort().pop()), new Date()) : 0;
    if (ex) { const left = E.daysBetween(new Date(), new Date(ex.date)), s = S(ex.subject); if (left >= 0 && left <= 7) return left === 0 ? 'امتحان <b>' + esc(s ? s.short : '') + '</b> النهارده! مراجعة خفيفة وبس، وإنت قدها 💪' : 'فاضل <b>' + left + (left === 1 ? ' يوم' : ' أيام') + '</b> على امتحان ' + esc(s ? s.short : '') + '. كل خطوة دلوقتي بتفرق 🎯'; }
    if (away >= 3) return 'وحشتني يا ' + n + '! 💙 مش مهم اللي فات. نبدأ بحاجة خفيفة، <b>5 دقايق بس</b>؟';
    if (mins >= (d.settings.goal || 30)) return 'خلصت هدف النهارده 👏 أي حاجة زيادة دي بونص، ولو تعبت ارتاح، إنت عملت اللي عليك.';
    if (st >= 2) return 'سلسلة <b>' + st + ' أيام</b> ورا بعض 🔥 خطوة واحدة النهارده وتفضل شغالة.';
    if (mins > 0) return 'شغال حلو النهارده 👌 يلا الخطوة اللي بعدها؟';
    return greeting() + ' يا ' + n + '! 👋 مش لازم تذاكر كتير. <b>خطوة واحدة صغيرة</b> النهارده أحسن من ولا حاجة. يلا؟';
  }

  /* ---------- الرئيسية ---------- */
  function homeBubble() {
    const sn0 = App.Season && App.Season.nudge && App.Season.nudge(); if (sn0) return sn0;
    const d = D(), due = dueCards().length, ex = upcomingExams()[0], st = streakNow(), mins = (d.days[today()] || {}).min || 0;
    const n = esc(nick(d) || 'يا بطل');
    if (ex) {
      const left = E.daysBetween(new Date(), new Date(ex.date));
      const s = S(ex.subject);
      if (left === 0) return 'امتحان <b>' + esc(s ? s.short : '') + '</b> النهارده! بالتوفيق يا ' + n + '. خد مراجعة خفيفة وماتجهدش نفسك 💪';
      if (left === 1) return 'بكرة امتحان <b>' + esc(s ? s.short : '') + '</b>. يلا نعمل مراجعة شاملة ونحل امتحان تجريبي.';
      if (left <= 7) return 'فاضل <b>' + (left === 2 ? 'يومين' : left + ' أيام') + '</b> على امتحان ' + esc(s ? s.short : '') + '. ' + (due ? 'عندك ' + due + ' بطاقة مستنياك نراجعها الأول.' : 'خلينا نمشي على الخطة.');
    }
    if (due) return greeting() + ' يا ' + n + '! عندك <b>' + due + ' بطاقة</b> وقت مراجعتها جه. ' + (due > 20 ? 'نبدأ بـ 20 بس؟' : 'دول مش هياخدوا 5 دقايق.');
    if (st >= 3) return 'سلسلة <b>' + st + ' أيام</b> ورا بعض 🔥 ماتقطعهاش النهارده!';
    if (mins >= d.settings.goal) return 'خلصت هدف النهارده (' + mins + ' دقيقة) 👏 أي حاجة زيادة دي بونص.';
    return greeting() + ' يا ' + n + '! أنا ' + esc(d.charName) + '، معاك في المذاكرة. قولّي عايز تعمل إيه، أو ابدأ من الخطة تحت.';
  }
  /* غرفة امتحان الإنتاج (try/prod-hub.html): كارت واحد بيظهر في الرئيسية وصفحة المادة والمراجعات النهائية، للباقتين ولكل الناس، لحد يوم الامتحان */
  App.prodCard = () => now() >= Date.parse('2026-12-22T12:00:00+02:00') ? '' : '<a class="card tap prio mb" href="try/prod-hub.html"><span class="prio-tag">🔥 أولوية · امتحان الإنتاج ' + (today() === '2026-12-22' ? 'النهارده' : today() === '2026-12-21' ? 'بكرة' : 'التلات') + '</span><b>غرفة امتحان الإنتاج 🏭</b><span class="note">عد تنازلي، و3 امتحانات بالشرح (المتوقع 2027، وامتحان 2023 الحقيقي، والمحاكاة)، وكروت القوانين، وفخاخ الدكتور</span><span class="prio-go">ادخل ←</span></a>';
  /* محاكاة القانون 2027 لحد يوم الامتحان (26/12): كل شعبة تشوف نسختها. الانتساب يظهر للانتساب بس، والانتظام لأي حد تاني */
  /* محكمة القانون (try/law-court.html) مكان غرفة الإنتاج لحد يوم الامتحان (26/12): للمشتركين بس. غير المشترك بيشوف كارت مقفول بيوديه للاشتراك */
  App.lawCard = () => {
    if (today() > '2026-12-26') return '';
    const ext = D() && D().track === 'ext', when = today() === '2026-12-26' ? 'النهارده' : today() === '2026-12-25' ? 'بكرة' : 'السبت';
    if (!(self.Sub && Sub.vip && Sub.vip())) return !Sub.on() ? '' : '<a class="card tap prio mb" href="#finals"><span class="prio-tag">🔒 الباقة الكاملة · امتحان القانون ' + when + '</span><b>محكمة القانون ⚖️</b><span class="note">المراجعة النهائية الكاملة، والخطة لحد السبت، والمقالي العشرة بإجاباتها، والمحاكاة بنسختين. كلها جوه الاشتراك.</span><span class="prio-go">اشترك وافتحها ←</span></a>';
    return '<a class="card tap prio mb courtcard" href="try/law-court.html?t=' + (ext ? 'ext' : 'reg') + '"><span class="prio-tag">⚖️ سَنَد المحامي في انتظارك · امتحان القانون ' + when + '</span><b>محكمة القانون</b><span class="note">المراجعة النهائية الكاملة، والخطة كاملة لحد السبت' + (ext ? '، والأرقام والفخاخ، ومحاكاة الانتساب (50 صح وغلط + 50 اختيار)' : '، والمقالي العشرة بإجاباتها النموذجية، ومحاكاة الانتظام') + '</span><span class="prio-go">ادخل المحكمة ←</span></a>';
  };
  /* أرقام اللي متاح على الجهاز ده، لشاشة الشكر (js/thanks.js) */
  App.hubCard = () => App.prodCard() || App.lawCard();
  Router.on('home', view => {
    const d = D();
    const nav = header(view, greeting() + (d.name ? '، ' + d.name : ''), { right: '<button class="btn-nav" data-go="settings" aria-label="الإعدادات">' + icon('gear') + '</button>' });
    view.querySelector('h1').style.fontSize = '30px';
    const due = dueCards().length, st = streakNow(), mins = (d.days[today()] || {}).min || 0, goal = d.settings.goal || 30;
    const exs = upcomingExams();
    const p = plan(); const todayItems = p[today()] || [];
    const weak = E.weakness(d.attempts.filter(a => LESSONS[a.l] && inFocus(a.s)).map(a => ({ subject: a.s, lesson: a.l, ok: a.ok, t: a.t })), { min: 3 }).filter(w => w.score < 0.7).slice(0, 3);
    let html = '<div class="hero">' + Char.html('', 86) + '<div class="bubble" id="homeBubble">' + (BUILT.length ? sanadNudge() : homeBubble()) + '</div></div>';
    if (today() < '2026-12-19') html += '<a class="card tap prio mb" href="try/acc-2027.html"><span class="prio-tag">🔥 أولوية · امتحان المحاسبة ' + (today() === '2026-12-19' ? 'النهارده' : 'بكرة') + '</span><b>محاكاة امتحان المحاسبة 2027</b><span class="note">40 سؤال بتصحيح فوري، ولو غلطت سَنَد يشرحلك ليه خطوة خطوة</span><span class="prio-go">ابدأ دلوقتي ←</span></a>';
    else if (App.hubCard) html += App.hubCard();
    if (App.journeyHTML) html += App.journeyHTML();
    if (App.thanksCard) html += App.thanksCard();
    if (App.connect) html += App.connect.card();
    let more = '';
    if (BUILT.length) html += nextStepHTML() + '<div class="todayline"><span>🔥 <b>' + st + '</b> ' + (st === 1 ? 'يوم' : 'أيام') + ' ورا بعض</span><span>⏱ <b>' + mins + '</b> من ' + goal + ' دقيقة النهارده</span>' + (exs[0] && S(exs[0].subject) ? '<span>📅 ' + esc(S(exs[0].subject).short) + ' بعد <b>' + E.daysBetween(new Date(), new Date(exs[0].date)) + '</b> يوم</span>' : '') + '</div>';

    more += '<div class="chips">' + (BUILT.length ? ['ذاكرلي', 'امتحني 10 أسئلة', 'إيه أهم الأسئلة المتوقعة؟', 'وريني الرسومات', 'قسملي خطة', 'مراجعة نهائية'] : ['عايز أراجع', 'امتحني 10 أسئلة', 'إيه أضعف حاجة عندي؟', 'أذاكر إيه النهارده؟', 'شغل بومودورو']).map(t => '<button class="chip" data-say="' + esc(t) + '">' + esc(t) + '</button>').join('') + '</div>';
    more += '<div class="stats3">'
      + (due || !newCards().length ? '<a class="stat" href="#review">' + icon('cards', 'c-blue') + '<span class="n">' + due + '</span><span class="l">بطاقة مستحقة</span></a>' : '<a class="stat" href="#review?mode=new">' + icon('cards', 'c-blue') + '<span class="n">' + newCards().length + '</span><span class="l">بطاقة جديدة</span></a>')
      + '<a class="stat" href="#stats">' + icon('flame', 'c-orange') + '<span class="n">' + st + '</span><span class="l">يوم ورا بعض</span></a>'
      + '<a class="stat" href="#plan?tab=timer"><span class="ring" style="--p:' + Math.min(100, Math.round(mins / goal * 100)) + ';--s:44px;--c:var(--green)"><span>' + mins + '</span></span><span class="l">من ' + goal + ' دقيقة</span></a></div>';
    if (SUBJ.some(x => x.final)) more += '<a class="card tap finalcard mb" href="#finals">' + Char.html('', 46) + '<span style="flex:1"><b>🏁 المراجعات النهائية</b><span class="note" style="display:block">ملخص المراجعة + 20 سؤال تسخين + نموذجين نهائيين لكل مادة (100 سؤال).</span></span>' + icon('chev', 'chev') + '</a>';
    if (!SUBJ.length) html += '<div class="card mb startcard"><div style="display:flex;gap:12px;align-items:center">' + Char.html('', 60) + '<div style="flex:1"><b>يلا نبدأ! ضيف أول مادة</b><div class="note">اكتب اسم المادة، وبعدين ضيف محاضراتها: العنوان والشرح أو الملخص بتاعك. بعدها تقدر تعمل بطاقات وأسئلة وتمتحن نفسك وتبعت امتحانات لصحابك.</div></div></div><button class="btn block mt" data-addsubj>' + icon('plus') + 'ضيف مادة</button></div>';
    if (exs.length) {
      more += '<div class="group-h">الامتحانات الجاية <a href="#plan?tab=exams">الكل</a></div><div class="group">';
      exs.slice(0, 3).forEach(e => { const s = S(e.subject), left = E.daysBetween(new Date(), new Date(e.date)); more += '<a class="row tap" href="#subject/' + e.subject + '"><span class="countdown"><span class="d"><b>' + left + '</b><small>' + (left === 1 ? 'يوم' : 'أيام') + '</small></span></span><span class="tx"><b>' + esc((e.kind || 'امتحان') + ' ' + (s ? s.name : '')) + '</b><small>' + esc(E.prettyDate(e.date)) + (e.time ? ' — الساعة ' + esc(e.time) : '') + (e.note ? ' — ' + esc(e.note) : '') + '</small></span>' + icon('chev', 'chev') + '</a>'; });
      more += '</div>';
      const e0 = exs[0], s0 = S(e0.subject), sc0 = E.examScope(e0.kind), sc1 = sc0 === 'mid' && s0 && !hasMid(s0.id) ? 'all' : sc0, ns = s0 ? questionsOf(s0.id).filter(q => q.star && (sc1 === 'all' || inSc(q.l, sc1))).length : 0;
    }
    more += '<div class="group-h">خطة النهارده <a href="#plan">الجدول</a></div><div class="group">';
    if (due) more += '<a class="row tap" href="#review"><span class="ic bg-blue">' + icon('cards') + '</span><span class="tx"><b>راجع البطاقات المستحقة</b><small>' + due + ' بطاقة — حوالي ' + Math.max(1, Math.round(due * 0.25)) + ' دقيقة</small></span>' + icon('chev', 'chev') + '</a>';
    todayItems.slice(0, 6).forEach(it => {
      const s = S(it.subject);
      if (it.type === 'lesson') { const l = LESSONS[it.lesson]; more += '<a class="row tap" href="#lesson/' + l.id + '">' + subjIcon(s) + '<span class="tx"><b>' + esc(l.title) + '</b><small>' + esc(s.name) + ' — ' + Math.round(lessonProgress(l.id) * 100) + '%</small></span>' + icon('chev', 'chev') + '</a>'; }
      else more += '<a class="row tap" href="' + (s.final ? '#final/' + s.id : '#subject/' + s.id) + '">' + '<span class="ic bg-red">' + icon('target') + '</span><span class="tx"><b>مراجعة شاملة وامتحان تجريبي</b><small>' + esc(s.name) + ' — الامتحان قرب</small></span>' + icon('chev', 'chev') + '</a>';
    });
    if (!due && !todayItems.length) more += '<div class="row noicon"><span class="tx"><b>مفيش حاجة متجدولة</b><small>ضيف مواعيد امتحاناتك وأنا أوزعلك الدروس على الأيام. أو اختار درس من المواد.</small></span><a class="btn sm tint" href="#plan?tab=exams">ضيف امتحان</a></div>';
    more += '</div>';
    if (weak.length) {
      more += '<div class="group-h">محتاج تركز على</div><div class="group">';
      weak.forEach(w => { const l = LESSONS[w.lesson]; if (!l) return; more += '<a class="row tap" href="#exam/' + l.id + '"><span class="ic bg-orange">' + icon('target') + '</span><span class="tx"><b>' + esc(l.title) + '</b><small>' + esc(S(l.s).short) + ' — صح ' + w.ok + ' من ' + w.n + '</small></span><span class="pill orange">' + Math.round(w.acc * 100) + '%</span></a>'; });
      more += '</div>';
    }
    if (SUBJ.length) html += '<div class="group-h">المواد <a href="#subjects">الكل</a></div><div class="subjects">' + SUBJ.map(subjCard).join('') + '</div>';
    more += '<div class="group"><a class="row tap" href="#notes"><span class="ic bg-yellow">' + icon('note') + '</span><span class="tx"><b>ملاحظاتي</b><small>' + d.notes.length + ' ملاحظة</small></span>' + icon('chev', 'chev') + '</a><a class="row tap" href="#stats"><span class="ic bg-purple">' + icon('chart') + '</span><span class="tx"><b>تقدمي ونقط ضعفي</b></span>' + icon('chev', 'chev') + '</a><a class="row tap" href="#chat"><span class="ic bg-teal">' + icon('chat') + '</span><span class="tx"><b>كلّم ' + esc(d.charName) + '</b><small>اسأله بالعامية</small></span>' + icon('chev', 'chev') + '</a></div>';
    if (more) html += BUILT.length ? '<details class="more"><summary>🧰 حاجات تانية (البطاقات، الخطة، اسأل سند…)</summary>' + more + '</details>' : more;
    view.insertAdjacentHTML('beforeend', html + askBar());
    view.querySelector('[data-go]').onclick = () => Router.go('settings');
    bindAskBar(view);
    $$('[data-say]').forEach(b => b.onclick = () => { App.pendingSay = b.dataset.say; Router.go('chat'); });
    $$('[data-addsubj]', view).forEach(b => b.onclick = () => App.subjectSheet());
    setTimeout(() => Char.act(view.querySelector('.hero .char'), 'nod'), 450);
  });
  /* شريط «اسأل سند» ثابت تحت في الرئيسية والمواد */
  function askBar() {
    const n = esc(D().charName);
    return '<form class="sbar" id="sbar" role="search"><span class="sbar-m"><img src="icons/char.png" alt="" draggable="false"></span><input id="sbarIn" placeholder="اسأل ' + n + ' أي حاجة…" autocomplete="off" enterkeyhint="send" aria-label="اسأل ' + n + '">' + (App.think && App.think.quickSheet ? '<button type="button" class="sbar-q" id="sbarQ" aria-label="اختصارات سريعة">⚡</button>' : '') + '<button class="send" aria-label="إرسال" disabled>' + icon('send') + '</button></form>';
  }
  function bindAskBar(view) {
    const f = $('#sbar', view); if (!f) return;
    const inp = $('#sbarIn', f), sb = $('.send', f), go = t => { App.pendingSay = t; Router.go('chat'); };
    inp.oninput = () => { sb.disabled = !inp.value.trim(); };
    f.onsubmit = e => { e.preventDefault(); const v = inp.value.trim(); if (v) { haptic(); go(v); } };
    $('.sbar-m', f).onclick = () => Router.go('chat');
    const q = $('#sbarQ', f); if (q) q.onclick = () => { haptic(); App.think.quickSheet(go); };
  }
  function subjCard(s) {
    const p = subjectProgress(s.id), due = dueCards(s.id).length;
    return '<a class="subj" href="#subject/' + s.id + '">' + subjIcon(s) + '<b>' + esc(s.name) + '</b><small>' + (s.lessons.length === 1 ? 'درس واحد' : s.lessons.length === 2 ? 'درسين' : s.lessons.length + (s.lessons.length <= 10 ? ' دروس' : ' درس')) + ' · ' + cardsOf(s.id).length + ' بطاقة' + (due ? ' · <span class="c-blue">' + due + ' مستحقة</span>' : '') + '</small><div class="bar"><i style="width:' + Math.round(p * 100) + '%;background:var(--' + s.color + ')"></i></div></a>';
  }

  /* ---------- المواد ---------- */
  Router.on('subjects', view => {
    header(view, 'المواد', { sub: SUBJ.length ? SUBJ.length + (SUBJ.length > 2 && SUBJ.length < 11 ? ' مواد' : ' مادة') : 'ضيف موادك ومحاضراتها بنفسك', right: '<button class="btn-nav" data-addsubj aria-label="مادة جديدة">' + icon('plus') + '</button>' });
    if (!SUBJ.length) { view.insertAdjacentHTML('beforeend', '<div class="empty">' + Char.html('', 90) + '<p><b>لسه مفيش مواد</b><br>ضيف أول مادة، وبعدين ضيف محاضراتها.</p><button class="btn" data-addsubj>' + icon('plus') + 'ضيف مادة</button></div>'); $$('[data-addsubj]', view).forEach(b => b.onclick = () => App.subjectSheet()); return; }
    view.insertAdjacentHTML('beforeend', '<form class="ask" id="sForm"><input id="sIn" placeholder="دوّر في كل الملخصات والبطاقات…" type="search" enterkeyhint="search" aria-label="بحث"><button class="send" aria-label="بحث">' + icon('search') + '</button></form><div class="subjects">' + SUBJ.map(subjCard).join('') + '</div>');
    view.insertAdjacentHTML('beforeend', '<button class="btn block tint mt" data-addsubj>' + icon('plus') + 'ضيف مادة</button>');
    $$('[data-addsubj]', view).forEach(b => b.onclick = () => App.subjectSheet());
    bindAskBar(view);
    $('#sForm').onsubmit = e => { e.preventDefault(); const v = $('#sIn').value.trim(); if (v) Router.go('search?q=' + encodeURIComponent(v)); };
  });
  Router.on('search', (view, r) => {
    const q = r.q.q || '';
    header(view, 'بحث', { back: { to: 'subjects', label: 'المواد' } });
    view.insertAdjacentHTML('beforeend', '<form class="ask" id="sForm"><input id="sIn" value="' + esc(q) + '" type="search" enterkeyhint="search" aria-label="بحث"><button class="send">' + icon('search') + '</button></form><div id="res"></div>');
    $('#sForm').onsubmit = e => { e.preventDefault(); Router.go('search?q=' + encodeURIComponent($('#sIn').value.trim()), { replace: true }); };
    $('#res').innerHTML = searchHTML(q);
  });
  function searchDocs() {
    const docs = [];
    Object.values(LESSONS).forEach(l => docs.push({ id: 'l:' + l.id, kind: 'lesson', title: l.title, text: l.summary, l }));
    allCards().forEach(c => docs.push({ id: 'c:' + c.id, kind: 'card', title: c.front, text: c.back, c }));
    D().notes.forEach(n => docs.push({ id: 'n:' + n.id, kind: 'note', title: n.text.slice(0, 60), text: n.text, n }));
    return docs;
  }
  function searchHTML(q, limit = 12) {
    const res = E.search(searchDocs(), q, limit);
    if (!res.length) return '<div class="empty">' + Char.html('', 80) + '<p>مالقيتش حاجة عن «' + esc(q) + '». جرّب كلمة تانية.</p></div>';
    return '<div class="group">' + res.map(({ doc }) => {
      if (doc.kind === 'lesson') return '<a class="row tap" href="#lesson/' + doc.l.id + '?hl=' + encodeURIComponent(q) + '">' + subjIcon(S(doc.l.s)) + '<span class="tx"><b>' + esc(doc.title) + '</b><small>' + esc(E.snippet(doc.text.replace(/[#*|>`]/g, ''), q)) + '</small></span>' + icon('chev', 'chev') + '</a>';
      if (doc.kind === 'card') return '<div class="row"><span class="ic bg-gray">' + icon('cards') + '</span><span class="tx"><b>' + esc(doc.c.front) + '</b><small class="pre">' + esc(doc.c.back) + '</small></span></div>';
      return '<a class="row tap" href="#notes"><span class="ic bg-yellow">' + icon('note') + '</span><span class="tx"><b>ملاحظة</b><small>' + esc(doc.n.text) + '</small></span></a>';
    }).join('') + '</div>';
  }

  Router.on('subject', (view, r) => {
    const s = S(r.args[0]); if (!s) return Router.go('subjects', { replace: true });
    const tab = r.q.tab || 'lessons';
    header(view, s.name, { back: { to: 'subjects', label: 'المواد' }, right: s.custom ? '<button class="btn-nav" id="editS" aria-label="تعديل المادة">' + icon('edit') + '</button>' : '' });
    const p = subjectProgress(s.id), due = dueCards(s.id).length, nw = newCards(s.id).length, qs = questionsOf(s.id).length;
    const nextEx = upcomingExams().find(e => e.subject === s.id);
    let html = (s.id === 'prod' && App.prodCard ? App.prodCard() : s.id === 'law' && App.lawCard ? App.lawCard() : '') + (App.journeyCard ? App.journeyCard(s) : '') + (App.mockCard ? App.mockCard(s) : '') + (s.lessons[0] && VIDEOS[s.lessons[0].id] && !s.lessons[0].locked ? videoHTML(s.lessons[0].id, true) : '');
    html += '<div class="card" style="display:flex;align-items:center;gap:14px;margin-bottom:16px">' + ring(p, 64, 'var(--' + s.color + ')') + '<div style="flex:1"><b>' + esc(s.kind) + '</b><div class="note">' + (s.lessons.length === 1 ? 'درس واحد' : s.lessons.length === 2 ? 'درسين' : s.lessons.length + (s.lessons.length <= 10 ? ' دروس' : ' درس')) + ' · ' + cardsOf(s.id).length + ' بطاقة · ' + qs + ' سؤال' + (nextEx ? '<br>الامتحان ' + esc(E.inDaysText(E.daysBetween(new Date(), new Date(nextEx.date)))) : '') + '</div></div></div>';
    if (!s.custom && !s.only) html += gradeCardHTML(s);
    if (s.partial) html += '<div class="warn">' + icon('info') + ' ' + esc(s.partial) + '</div>';
    if (s.paid && !s.unlocked) html += '<a class="card tap subbar mb" href="#subscribe">' + Char.html('', 44) + '<span style="flex:1"><b>⭐ افتح كل فصول ' + esc(s.short) + '</b><span class="note" style="display:block">اشتراك الترم كامل ' + self.Sub.PRICE + ' ج ويفتح كل المواد.</span></span>' + icon('chev', 'chev') + '</a>';
    html += '<div class="btns mb"><a class="btn" href="#review/' + s.id + '">' + icon('cards') + (due ? 'راجع ' + due : nw ? 'ابدأ البطاقات' : 'راجع') + '</a></div>';
    const tabs = [['lessons', 'الدروس'], ...(s.tools.length ? [['tools', 'تمارين وحاسبات']] : []), ...(self.Figs && Figs.list(s.id).length ? [['figs', 'الرسومات']] : []), ['cards', 'البطاقات']];
    html += '<div class="seg" role="tablist">' + tabs.map(([k, t]) => '<button role="tab" aria-selected="' + (k === tab) + '" class="' + (k === tab ? 'on' : '') + '" data-tab2="' + k + '">' + t + '</button>').join('') + '</div><div id="tabBody"></div>';
    view.insertAdjacentHTML('beforeend', html);
    bindVideo(view);
    const es = $('#editS'); if (es) es.onclick = () => App.subjectSheet(s);
    $$('[data-tab2]').forEach(b => b.onclick = () => Router.go('subject/' + s.id + '?tab=' + b.dataset.tab2, { replace: true }));
    const body = $('#tabBody');
    if (tab === 'lessons') {
      const nMid = s.lessons.filter(l => inSc(l.id, 'mid')).length, nFin = s.lessons.filter(l => inSc(l.id, 'final')).length;
      body.innerHTML = '<div class="card mb scopecard"><div style="display:flex;gap:10px;align-items:center"><div style="flex:1"><b>منهج الميدترم والفاينال</b><div class="note">' + (nMid ? 'الميدترم: ' + nMid + ' درس · الفاينال: ' + nFin + ' درس' : 'لسه ماحددتش الميدترم. كل الدروس محسوبة على الفاينال.') + '</div></div><button class="btn sm tint" id="scopeBtn">حدد</button></div>'
        + '</div>'
        + '<div class="group">' + s.lessons.map((l, i) => { const lp = lessonProgress(l.id), v = D().scope[l.id]; return '<a class="row tap' + (l.locked ? ' locked' : '') + (lp >= 0.995 ? ' is-done' : '') + '" href="#lesson/' + l.id + '">' + (l.locked ? '<span class="ic bg-gray">' + icon('lock') + '</span>' : ring(lp, 34, 'var(--' + s.color + ')')) + '<span class="tx"><b>' + (i + 1) + '. ' + esc(l.title) + (s.paid && !s.unlocked && !l.locked ? ' <span class="pill green">🎁 مجاني</span>' : '') + (s.final === l.id && self.Sub && !Sub.vip() ? ' <span class="pill star">⭐ VIP</span>' : '') + (v === 'mid' || v === 'both' ? ' <span class="pill sc-mid">ميدترم</span>' : '') + '</b><small>' + esc(l.source) + (D().lessonsDone[l.id] ? ' · ✓ خلصته' : D().lessonsRead[l.id] ? ' · قريته' : '') + '</small></span>' + icon('chev', 'chev') + '</a>'; }).join('') + '</div>'
        + (App.reciteTools && App.reciteAllowed && App.reciteAllowed(s) ? '<div class="group-h">✍️ الامتحان مقالي: سمّع لنفسك</div>' + App.reciteTools(s) : '')
        + (s.only && App.modelCards ? '<div class="group-h">مراجعة سريعة (اختياري)</div>' + App.modelCards(s) : '')
        + (s.custom ? (s.lessons.length ? '' : '<div class="empty" style="padding:18px 0">' + Char.html('', 70) + '<p>لسه مفيش محاضرات في المادة دي.</p></div>') + '<button class="btn block tint" id="addL">' + icon('plus') + 'ضيف محاضرة</button>' : '');
      $('#scopeBtn').onclick = () => scopeSheet(s);
      const al = $('#addL'); if (al) al.onclick = () => App.lessonSheet({ s: s.id });
    } else if (tab === 'tools') {
      body.innerHTML = '<div class="group">' + s.tools.map(t => { const T = self.Tools && Tools.meta[t]; if (!T) return ''; return '<a class="row tap" href="#tool/' + t + '"><span class="ic bg-' + s.color + '">' + icon(T.icon) + '</span><span class="tx"><b>' + esc(T.title) + '</b><small>' + esc(T.desc) + '</small></span>' + icon('chev', 'chev') + '</a>'; }).join('') + '</div><p class="group-f">كل حاسبة بتطلعلك الحل بالخطوات زي ما بيتكتب في الامتحان، وفيه تمارين متولدة تحلها وأنا أصححها.</p>';
    } else if (tab === 'figs') {
      App.figsTab(body, s);
    } else if (tab === 'cards') {
      const list = cardsOf(s.id);
      body.innerHTML = '<div class="btns mb"><button class="btn sm tint" id="addCard">' + icon('plus') + 'ضيف بطاقة</button></div>' + s.lessons.map(l => { const cs = list.filter(c => c.l === l.id); if (!cs.length) return ''; return '<div class="group-h">' + esc(l.title) + '</div><div class="group">' + cs.map(cardRow).join('') + '</div>'; }).join('') + (list.some(c => c.custom && !LESSONS[c.l]) ? '<div class="group-h">بطاقاتي</div><div class="group">' + list.filter(c => c.custom && !LESSONS[c.l]).map(cardRow).join('') + '</div>' : '');
      $('#addCard').onclick = () => App.cardSheet({ s: s.id });
      body.onclick = e => { const b = e.target.closest('[data-card]'); if (!b) return; const c = allCards().find(x => x.id === b.dataset.card); if (c && c.custom) App.cardSheet(c); else b.querySelector('small').hidden = !b.querySelector('small').hidden; };
    } else {
      const only = r.q.star === '1', all = questionsOf(s.id), stars = all.filter(q => q.star).length;
      let h = '<div class="card mb starcard"><div style="display:flex;gap:12px;align-items:center">' + Char.html('', 52) + '<div style="flex:1"><b>بنك أسئلة ' + esc(s.short) + '</b><div class="note">' + all.length + ' سؤال، منهم <b>' + stars + ' ⭐ متوقع</b> (أمثلة الدكتور والسكشن والنقط المتكررة). كل سؤال معاه شرحه.</div></div></div><div class="btns mt"><a class="btn sm" href="#quiz?s=' + s.id + '&star=1&n=' + Math.min(10, stars) + '&go=1">⭐ امتحني في المتوقع</a><a class="btn sm tint" href="#quiz?s=' + s.id + '">امتحان عادي</a></div></div>';
      h += '<div class="group-h">امتحني في درس</div><div class="group">' + s.lessons.map(l => { const qs = questionsOf(s.id, l.id), n = qs.length, x = qs.filter(q => q.star).length, a = lessonAcc(l.id); return '<a class="row tap" href="#quiz?l=' + l.id + '&n=' + Math.min(10, n) + '"><span class="ic bg-' + s.color + '">' + icon('quiz') + '</span><span class="tx"><b>' + esc(l.title) + '</b><small>' + n + ' سؤال · ⭐ ' + x + ' متوقع' + (a.n ? ' · صح ' + a.ok + ' من ' + a.n : '') + '</small></span>' + icon('chev', 'chev') + '</a>'; }).join('') + '</div>';
      h += '<div class="group-h">بنك الأسئلة بالإجابات والشرح</div><div class="seg"><button data-bk="0" class="' + (only ? '' : 'on') + '">الكل</button><button data-bk="1" class="' + (only ? 'on' : '') + '">⭐ المتوقع بس</button></div>';
      h += s.lessons.map(l => { const qs = questionsOf(s.id, l.id).filter(q => !only || q.star); if (!qs.length) return ''; return '<div class="group-h">' + esc(l.title) + '</div><div class="group bank">' + qs.map(bankRow).join('') + '</div>'; }).join('');
      const mine = all.filter(q => q.custom && !LESSONS[q.l] && (!only || q.star)); if (mine.length) h += '<div class="group-h">أسئلتي</div><div class="group bank">' + mine.map(bankRow).join('') + '</div>';
      h += '<div class="btns"><button class="btn tint" id="addQ">' + icon('plus') + 'ضيف سؤال من عندك</button></div>';
      body.innerHTML = h;
      $$('[data-bk]', body).forEach(b => b.onclick = () => Router.go('subject/' + s.id + '?tab=qs' + (b.dataset.bk === '1' ? '&star=1' : ''), { replace: true }));
      body.addEventListener('click', e => { const b = e.target.closest('[data-bq]'); if (!b || e.target.closest('[data-ask],a')) return; const d2 = b.querySelector('.bq-a'); d2.hidden = !d2.hidden; b.classList.toggle('open', !d2.hidden); });
      App.bindExplain(body);
      $('#addQ').onclick = () => App.questionSheet({ s: s.id });
    }
  });
  function scopeSheet(s) {
    const d = D(), tmp = Object.assign({}, d.scope);
    const body = U.el('<div><p class="note" style="margin:0 0 12px">اختار كل درس داخل في إيه. الامتحانات اللي نوعها «ميدتيرم» هتذاكرلك الدروس اللي محددها ميدترم بس، وكذلك الفاينال.</p><div class="btns mb"><button class="btn sm gray" data-all="mid">كله ميدترم</button><button class="btn sm gray" data-all="both">كله الاتنين</button><button class="btn sm gray" data-all="final">كله فاينال</button></div><div id="scL"></div></div>');
    const draw = () => {
      body.querySelector('#scL').innerHTML = s.lessons.map((l, i) => { const v = tmp[l.id] || 'final'; return '<div class="sc-row"><b>' + (i + 1) + '. ' + esc(l.title) + '</b><div class="seg sm">' + ['mid', 'both', 'final'].map(k => '<button type="button" data-l="' + l.id + '" data-v="' + k + '" class="' + (v === k ? 'on' : '') + '">' + (k === 'both' ? 'الاتنين' : SCN[k]) + '</button>').join('') + '</div></div>'; }).join('');
      $$('[data-v]', body).forEach(b => b.onclick = () => { tmp[b.dataset.l] = b.dataset.v; haptic(); draw(); });
    };
    $$('[data-all]', body).forEach(b => b.onclick = () => { s.lessons.forEach(l => tmp[l.id] = b.dataset.all); draw(); });
    draw();
    sheet({ title: 'منهج ' + s.short, body, doneText: 'حفظ', done: () => { s.lessons.forEach(l => { if (tmp[l.id] && tmp[l.id] !== 'final') d.scope[l.id] = tmp[l.id]; else delete d.scope[l.id]; }); Store.save(); toast('المنهج اتحفظ، والخطة اتحدثت', 'check'); Router.render(); } });
  }
  function rightAnswer(q) { return q.type === 'tf' ? (q.answer ? 'صح' : 'خطأ') : q.type === 'mcq' ? q.options[q.answer] : String(q.type === 'num' ? E.fmt(q.answer, 4) : q.answer); }
  function bankRow(q) {
    return '<div class="row noicon bq' + (q.star ? ' starred' : '') + '" data-bq="' + esc(q.id) + '" role="button" tabindex="0"><span class="tx"><b>' + (q.star ? '<span class="star-i" aria-label="متوقع">⭐</span> ' : '') + esc(q.q) + '</b>'
      + (q.type === 'mcq' ? '<small>' + q.options.map((o, i) => 'أبجد'[i] + ') ' + esc(o)).join('  ·  ') + '</small>' : '')
      + '<div class="bq-a" hidden><div class="xp-ans">✓ الإجابة: <b>' + esc(rightAnswer(q)) + '</b></div>' + (q.star && q.why ? '<div class="xp-why">⭐ ليه هام: ' + esc(q.why) + '</div>' : '') + App.explainHTML(q, false) + '</div></span></div>';
  }
  function cardRow(c) { const st = D().srs[c.id]; return '<button class="row noicon" data-card="' + esc(c.id) + '"><span class="tx"><b>' + esc(c.front) + (c.custom ? ' <span class="pill acc">بطاقتي</span>' : '') + '</b><small hidden class="pre">' + esc(c.back) + '</small></span><span class="v">' + (st ? Math.round(E.mastery(st) * 100) + '%' : 'جديدة') + '</span></button>'; }

  /* ---------- الدرس ---------- */
  /* فيديوهات الدروس (صفحة تشغيل تفاعلية: رسوم + صوت + ترجمة + فصول) */
  const VIDEOS = { ec1: { src: 'lectures/income-y/', title: 'الدخل Y: أول درس اقتصاد', sub: 'شرح بالمصري · 8 دقايق ونص · ترجمة وفصول وسرعة' } };
  function videoHTML(lid, withNext) {
    const v = VIDEOS[lid]; if (!v) return '';
    return '<div class="card vidcard mb" data-vid="' + lid + '"><button class="vid-poster" type="button" aria-label="شغّل الفيديو"><span class="vid-play">▶</span><span class="vid-tx"><b>🎬 ' + esc(v.title) + '</b><small>' + esc(v.sub) + '</small></span></button>'
      + '<div class="vid-links"><a href="' + v.src + '" target="_blank" rel="noopener">⛶ افتحه بملء الشاشة</a>' + (withNext ? '<span>بعده: <a href="#lesson/' + lid + '">📖 الملخص والبورد</a> ← <a href="#exam/' + lid + '">📝 الامتحان</a></span>' : '') + '</div></div>';
  }
  function bindVideo(view) {
    $$('.vidcard', view).forEach(c => {
      const b = c.querySelector('.vid-poster'); if (!b) return;
      b.onclick = () => {
        const v = VIDEOS[c.dataset.vid], w = document.createElement('div'); w.className = 'vid-frame';
        w.innerHTML = '<iframe src="' + v.src + '" title="' + esc(v.title) + '" allow="autoplay; fullscreen" allowfullscreen></iframe>';
        b.replaceWith(w); const d = D(); d.vidSeen = d.vidSeen || {}; d.vidSeen[c.dataset.vid] = now(); Store.save();
      };
    });
  }
  App.videoHTML = videoHTML;

  Router.on('lesson', (view, r) => {
    const l = LESSONS[r.args[0]]; if (!l) return Router.go('subjects', { replace: true });
    const s = S(l.s), d = D();
    if (l.locked) {
      header(view, l.title, { back: { to: 'subject/' + s.id, label: s.short } });
      view.insertAdjacentHTML('beforeend', '<div style="display:flex;gap:6px;flex-wrap:wrap;margin:-6px 0 12px"><span class="pill acc">' + esc(s.name) + '</span>' + (l.source ? '<span class="pill">' + esc(l.source) + '</span>' : '') + '</div>' + self.Sub.wallHTML('الدرس ده للمشتركين', 'الملخص الكامل، شرح البورد بالصوت، والأسئلة المتوقعة بالتفرعات. اشترك مرة واحدة للترم كله ويتفتحلك كل المواد.'));
      return;
    }
    /* درس «المراجعة النهائية» جوه المادة: للـ VIP بس */
    if (s.final === l.id && self.Sub && !Sub.vipFor(s.id)) { header(view, l.title, { back: { to: 'subject/' + s.id, label: s.short } }); view.insertAdjacentHTML('beforeend', Sub.vipWallHTML()); return; }
    d.lastLesson = l.id;
    if (!d.lessonsRead[l.id]) { d.lessonsRead[l.id] = now(); Store.save(); }
    header(view, l.title, { back: { to: 'subject/' + s.id, label: s.short }, right: (s.custom ? '<button class="btn-nav" id="editL" aria-label="تعديل المحاضرة">' + icon('edit') + '</button>' : '') + '<button class="btn-nav" id="noteBtn" aria-label="ملاحظة">' + icon('note') + '</button>' });
    const nc = cardsOf(null, l.id).length, nq = questionsOf(null, l.id).length, idx = s.lessons.indexOf(l);
    let html = '<div style="display:flex;gap:6px;flex-wrap:wrap;margin:-6px 0 12px"><span class="pill acc">' + esc(s.name) + '</span>' + (l.source ? '<span class="pill">' + esc(l.source) + '</span>' : '') + '</div>';
    const isFinal = s.final === l.id, canTeach = !!(l.summary && /^##\s/m.test(l.summary));
    const steps = !isFinal && !s.custom && !s.only ? lessonSteps(l.id) : [];
    if (steps.length > 1) { const ni = steps.findIndex(x => !x.done), all = ni < 0;
      html += '<div class="card steps3 mb"><div class="st-h"><b>' + (all ? '✅ خلصت الدرس ده كله' : 'ذاكر الدرس ده في ' + steps.length + ' خطوات') + '</b><small>' + steps.filter(x => x.done).length + ' من ' + steps.length + '</small></div><div class="st-row">'
        + steps.map((x, i) => '<a class="st' + (x.done ? ' ok' : i === ni ? ' now' : '') + '" href="' + x.href + '"><span class="st-i">' + (x.done ? '✓' : x.ic) + '</span><span class="st-t">' + esc(x.t) + '</span><small>' + (x.done ? 'خلصت' : '~' + x.m + ' د') + '</small></a>').join('') + '</div>'
        + (all ? '' : '<a class="btn block st-go" href="' + steps[ni].href + '">' + (ni === 0 ? 'يلا نبدأ: ' : 'الخطوة الجاية: ') + steps[ni].ic + ' ' + esc(steps[ni].t) + '</a>') + '</div>'; }
    html += videoHTML(l.id);
    if (isFinal && App.journeyCard) html += App.journeyCard(s);
    if (isFinal && App.mockCard) html += App.mockCard(s);
    if (isFinal) html += '<a class="btn block mb" href="#final/' + s.id + '">🏁 افتح صفحة المراجعة النهائية (رسومات وماراثون وامتحان)</a>';
    let teachHTML = '';
    if (!isFinal && canTeach) teachHTML = '<a class="card tap teachcard mb" href="#teach/' + l.id + '">' + Char.html('', 46) + '<span style="flex:1"><b>🎓 ذاكر معايا الدرس ده</b><span class="note" style="display:block">' + esc(d.charName) + ' يشرحهولك حتة حتة ويسألك بعد كل جزء.</span></span>' + icon('chev', 'chev') + '</a>';
    html += l.summary && l.summary.trim() ? '<article class="card prose" id="lessonText">' + md(l.summary, r.q.hl) + '</article><div id="readEnd"></div>' : '<div class="empty" style="padding:16px 0">' + Char.html('', 70) + '<p>المحاضرة دي لسه فاضية. اضغط ✏️ فوق واكتب الشرح أو الملخص.</p></div>';
    if (App.Board && App.Board.has(l.id)) html += '<a class="boardbar tap" href="#board/' + l.id + '" id="boardBar"><span><b>🎬 عايز شرح على البورد؟</b><span class="s">' + esc(d.charName) + ' يكتب ويرسم ويشرح بصوته، خطوة خطوة (' + App.Board.count(l.id) + ' مشاهد)</span></span><span class="go">' + icon('play') + '</span></a>';
    const extraWays = teachHTML + (App.reciteCard && !s.custom && !l.locked ? App.reciteCard(s, isFinal ? null : l.id) : '');
    if (extraWays) html += steps.length > 1 ? '<details class="more mb"><summary>🧩 طرق تانية تذاكر بيها الدرس (اختياري)</summary>' + extraWays + '</details>' : extraWays;
    if (s.only && App.modelCards) html += '<div class="group-h">مراجعة سريعة (اختياري)</div>' + App.modelCards(s);
    if (nq && !isFinal) html += '<a class="card tap quizcard mb" href="#exam/' + l.id + '" id="quizBar">' + Char.html('', 46) + '<span style="flex:1"><b>📝 اختبر نفسك في الفصل ده</b><span class="note" style="display:block">' + nq + ' سؤال اختيار من متعدد وصح وغلط، وكل إجابة بشرحها.</span></span><span class="go">' + icon('play') + '</span></a>';
    if (s.custom) html += '<div class="btns mt"><button class="btn sm tint" id="addLC">' + icon('plus') + 'بطاقة</button><button class="btn sm tint" id="addLQ">' + icon('plus') + 'سؤال</button></div>';
    const myNotes = d.notes.filter(n => n.l === l.id);
    if (myNotes.length) html += '<div class="group-h">ملاحظاتي على الدرس</div><div class="group">' + myNotes.map(n => '<div class="row noicon"><span class="tx"><small style="color:var(--fg);font-size:15px">' + esc(n.text) + '</small></span></div>').join('') + '</div>';
    html += '<button class="btn block ' + (d.lessonsDone[l.id] ? 'gray' : 'green') + ' mt" id="doneBtn">' + icon('check') + (d.lessonsDone[l.id] ? 'خلصت الدرس ده (اضغط للإلغاء)' : 'خلصت الدرس ده') + '</button>';
    html += '<div class="btns mt">' + (idx > 0 ? '<a class="btn gray" href="#lesson/' + s.lessons[idx - 1].id + '">→ اللي قبله</a>' : '') + (idx < s.lessons.length - 1 ? '<a class="btn gray" href="#lesson/' + s.lessons[idx + 1].id + '">اللي بعده ←</a>' : '') + '</div>';
    view.insertAdjacentHTML('beforeend', html);
    bindVideo(view);
    $('#doneBtn').onclick = () => { if (d.lessonsDone[l.id]) delete d.lessonsDone[l.id]; else { d.lessonsDone[l.id] = now(); buddy('برافو! الدرس ده اتقفل ✅ ماتنساش تراجع بطاقاته بكرة.', 'happy'); beep('ok'); haptic('success'); } Store.save(); Router.render(); };
    $('#noteBtn').onclick = () => App.noteSheet({ s: s.id, l: l.id });
    const re = $('#readEnd'); if (re && 'IntersectionObserver' in self) { const io = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { io.disconnect(); d.readEnd = d.readEnd || {}; if (!d.readEnd[l.id]) { d.readEnd[l.id] = now(); Store.save(); if (steps.length > 1) { buddy('برافو! خلصت قراية الملخص 📖✅ ' + (steps[1] ? 'الخطوة الجاية: ' + steps[1].t + ' (' + steps[1].m + ' دقايق).' : ''), 'happy'); haptic('success'); const rs = $('.steps3'); if (rs) { const a = rs.querySelector('.st'); a && a.classList.add('ok'); } } } } }); io.observe(re); }
    if (r.q.go === 'read') setTimeout(() => { const t = $('#lessonText'); t && t.scrollIntoView({ behavior: 'smooth', block: 'start' }); }, 250);
    if (r.q.sec) setTimeout(() => { const want = String(r.q.sec).replace(/\s+/g, ' ').trim(), hs = [...view.querySelectorAll('#lessonText h2, #lessonText h3')]; const h = hs.find(x => x.textContent.replace(/\s+/g, ' ').trim() === want) || hs.find(x => x.textContent.includes(want.slice(0, 20))); if (h) { h.scrollIntoView({ behavior: 'smooth', block: 'start' }); h.classList.add('secflash'); buddy('ده الجزء اللي محتاج تراجعه 👇 اقراه على مهلك، وبعدين ارجع امتحن تاني.', 'think'); } }, 350);
    const el2 = $('#editL'); if (el2) el2.onclick = () => App.lessonSheet(l);
    const lc = $('#addLC'); if (lc) lc.onclick = () => App.cardSheet({ s: s.id, l: l.id });
    const lq = $('#addLQ'); if (lq) lq.onclick = () => App.questionSheet({ s: s.id, l: l.id });
  });

  /* ---------- البطاقات (التكرار المتباعد) ---------- */
  let REV = null;
  Router.on('review', (view, r) => {
    const sid = r.args[0] && S(r.args[0]) ? r.args[0] : null, lid = r.args[1] && LESSONS[r.args[1]] ? r.args[1] : null;
    const key = (sid || '') + '/' + (lid || '') + '/' + (r.q.mode || '');
    if (!REV || REV.key !== key || REV.done) {
      let due = dueCards(sid, lid), fresh = newCards(sid, lid);
      let queue;
      if (r.q.mode === 'all' || (lid && !due.length && !fresh.length)) queue = E.shuffle(cardsOf(sid, lid));
      else queue = E.shuffle(due).concat(fresh.slice(0, r.q.mode === 'new' ? 40 : Math.max(0, 20 - Math.min(due.length, 20))));
      if (r.q.n) queue = queue.slice(0, +r.q.n);
      REV = { key, queue: queue.map(c => c.id), i: 0, flipped: false, stats: [0, 0, 0, 0], start: now(), sid, lid, done: false };
    }
    const title = lid ? 'بطاقات الدرس' : sid ? 'بطاقات ' + S(sid).short : 'المراجعة';
    header(view, title, { back: sid ? { to: lid ? 'lesson/' + lid : 'subject/' + sid } : null });
    const box = document.createElement('div'); view.appendChild(box);
    const draw = () => {
      if (!REV.queue.length) {
        const totalNew = newCards().length;
        box.innerHTML = '<div class="empty">' + Char.html('', 96) + '<p style="font-size:17px;color:var(--fg)"><b>مفيش بطاقات مستحقة دلوقتي 🎉</b></p><p>كل اللي اتعلمته متجدول يرجعلك في وقته.</p><div class="btns" style="justify-content:center">' + (totalNew ? '<a class="btn" href="#review' + (sid ? '/' + sid : '') + '?mode=new">ذاكر بطاقات جديدة</a>' : '') + '<a class="btn tint" href="#review' + (sid ? '/' + sid : '') + '?mode=all&n=20">مراجعة سريعة 20</a></div></div>';
        if (!sid) box.insertAdjacentHTML('beforeend', '<div class="group-h">ولا اختار مادة</div><div class="group">' + SUBJ.map(s => '<a class="row tap" href="#review/' + s.id + '">' + subjIcon(s) + '<span class="tx"><b>' + esc(s.name) + '</b><small>' + dueCards(s.id).length + ' مستحقة · ' + newCards(s.id).length + ' جديدة</small></span>' + icon('chev', 'chev') + '</a>').join('') + '</div>');
        return;
      }
      if (REV.i >= REV.queue.length) return finish();
      const c = allCards().find(x => x.id === REV.queue[REV.i]); if (!c) { REV.i++; return draw(); }
      const st = D().srs[c.id], l = LESSONS[c.l];
      box.innerHTML = '<div class="progress-top"><span class="num">' + (REV.i + 1) + '/' + REV.queue.length + '</span><div class="bar"><i style="width:' + (REV.i / REV.queue.length * 100) + '%"></i></div></div>'
        + '<div class="flash" id="flash" role="button" tabindex="0" aria-label="اقلب البطاقة"><div class="in"><div class="face front"><span class="tag pill ' + (st ? '' : 'acc') + '">' + (st ? esc(S(c.s).short) : 'جديدة') + '</span><div class="q">' + esc(c.front) + '</div><div class="hint">اضغط عشان تشوف الإجابة</div></div><div class="face back"><span class="tag pill">' + esc(l ? l.title : S(c.s).short) + '</span><div class="a">' + esc(c.back) + '</div></div></div></div>'
        + '<div id="gradeBox">' + (REV.flipped ? gradesHTML(st) : '<button class="btn block" id="showBtn">اعرض الإجابة</button>') + '</div>';
      const fl = $('#flash'); if (REV.flipped) fl.classList.add('flip');
      const flip = () => { if (REV.flipped) return; REV.flipped = true; fl.classList.add('flip'); $('#gradeBox').innerHTML = gradesHTML(st); bindGrades(c); haptic(); };
      fl.onclick = flip; fl.onkeydown = e => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); flip(); } };
      const sb = $('#showBtn'); if (sb) sb.onclick = flip;
      if (REV.flipped) bindGrades(c);
    };
    const gradesHTML = st => '<div class="grades">' + [['g0', 'نسيت', 0], ['g1', 'صعبة', 1], ['g2', 'كويس', 2], ['g3', 'سهلة', 3]].map(([c, t, g]) => '<button class="' + c + '" data-g="' + g + '">' + t + '<small>' + E.srsLabel(st, g) + '</small></button>').join('') + '</div><p class="note center mt">اختصارات الكيبورد: مسافة للقلب، و 1 2 3 4 للتقييم</p>';
    const bindGrades = c => $$('[data-g]').forEach(b => b.onclick = () => grade(c, +b.dataset.g));
    const grade = (c, g) => {
      const d = D(); d.srs[c.id] = E.srsNext(d.srs[c.id], g); REV.stats[g]++;
      logDay({ cards: 1 });
      if (g === 0) REV.queue.push(c.id); // ترجع آخر الجلسة
      REV.i++; REV.flipped = false; haptic(g === 0 ? 'error' : 'light');
      const n = REV.stats[2] + REV.stats[3];
      if (g >= 2 && n > 0 && n % 10 === 0) buddy(['جامد! ' + n + ' بطاقة صح 👏', 'كمّل كده 🔥', 'دماغك شغالة النهارده'][n / 10 % 3], 'happy', 2200);
      draw();
    };
    const finish = () => {
      REV.done = true;
      const mins = Math.max(1, Math.round((now() - REV.start) / 60000)); logDay({ min: mins }); Store.save(true);
      const tot = REV.stats.reduce((a, b) => a + b, 0), good = REV.stats[2] + REV.stats[3];
      box.innerHTML = '<div class="empty">' + Char.html('', 100) + '<p style="font-size:20px;color:var(--fg)"><b>خلصت ' + tot + ' بطاقة في ' + mins + ' دقيقة</b></p><p>' + good + ' كويس/سهلة · ' + REV.stats[1] + ' صعبة · ' + REV.stats[0] + ' نسيت</p><div class="btns" style="justify-content:center"><a class="btn" href="#home">الرئيسية</a><a class="btn tint" href="#quiz' + (sid ? '?s=' + sid : '') + '">اختبر نفسك</a></div></div>';
      beep('done'); haptic('success'); setTimeout(() => Char.act(box.querySelector('.char'), 'cheer'), 200);
    };
    draw();
    App.keys = e => {
      if (e.target.matches('input,textarea,select')) return;
      if (e.key === ' ' || e.key === 'Enter') { const f = $('#flash'); if (f && !REV.flipped) { e.preventDefault(); f.click(); } }
      if (REV && REV.flipped && /^[1-4]$/.test(e.key)) { const b = $('[data-g="' + (+e.key - 1) + '"]'); b && b.click(); }
    };
  });

  /* ---------- الشرح: لكل سؤال شرح، والمتوقع شرح أوسع + المفهوم + اسأل سَنَد ---------- */
  function conceptFor(q) {
    const pool = CONCEPTS.filter(c => c.s === q.s);
    const hit = E.findConcepts(pool, q.q + ' ' + (q.explain || ''));
    return hit.find(c => c.l === q.l) || hit[0] || pool.find(c => c.l === q.l) || null;
  }
  App.conceptFor = conceptFor;
  const optConcept = (q, text) => { const n = E.norm(text); return CONCEPTS.find(c => c.s === q.s && [c.k].concat(c.alt || []).some(a => E.norm(a) === n)); };
  /** تفرعات السؤال: كل اختيار غلط كان هيبقى صح إمتى */
  function branches(q, picked) {
    if (q.type !== 'mcq') return [];
    const out = [];
    q.options.forEach((o, i) => {
      if (i === q.answer) return;
      let t = q.on && q.on[i];
      if (!t) { const c = optConcept(q, o); if (c) t = 'لو السؤال عن: ' + String(c.def).split(/(?<=[.؛])\s/)[0]; }
      if (t) out.push({ i, o, t, mine: picked === i });
    });
    return out.sort((a, b) => (b.mine ? 1 : 0) - (a.mine ? 1 : 0));
  }
  App.branches = branches;
  function explainHTML(q, wrong, compact, picked) {
    const c = conceptFor(q), l = LESSONS[q.l];
    let h = '';
    if (q.fix && q.type === 'tf' && !q.answer) h += '<div class="xp-fix">✅ العبارة الصحيحة: ' + esc(q.fix) + '</div>';
    const br = branches(q, picked);
    if (compact) { const m = br.find(b => b.mine); if (m) h += '<div class="xp-br one">🔀 «' + esc(m.o) + '» كانت تبقى صح ' + esc(m.t) + '</div>'; }
    if (q.explain) h += '<div class="xp' + (q.star ? ' big' : '') + '">' + (q.star && !compact ? '<div class="xp-h">⭐ الشرح المفصل</div>' : '') + esc(q.explain) + '</div>';
    if (q.star && q.why && compact) h += '<div class="xp-why">⭐ ' + esc(q.why) + '</div>';
    if (c && (q.star || wrong) && !compact) {
      h += '<div class="xp-c"><b>افتكر: ' + esc(c.k) + '</b><div>' + esc(c.def) + '</div>' + (c.err ? '<div class="xp-err">⚠️ الغلطة المشهورة: ' + esc(c.err) + '</div>' : '') + '</div>';
    }
    if (!compact) {
      if (br.length) h += '<div class="xp-br"><b>🔀 باقي الاختيارات بتبقى صح إمتى؟</b><ul>' + br.map(b => '<li' + (b.mine ? ' class="mine"' : '') + '><b>' + esc(b.o) + (b.mine ? ' (اختيارك)' : '') + ':</b> ' + esc(b.t) + '</li>').join('') + '</ul></div>';
      if (q.vars && q.vars.length) h += '<div class="xp-var"><b>🧩 ممكن ييجي كده كمان</b><ul>' + q.vars.map(v => '<li>' + esc(v) + '</li>').join('') + '</ul></div>';
      if (q.keys && q.keys.length) h += '<div class="xp-keys"><b>🔑 الكلمات المفتاحية:</b> ' + q.keys.map(k => '<span class="pill">' + esc(k) + '</span>').join(' ') + '</div>';
    }
    if (q.ext) h += '<div class="xp-ext">📘 الإجابة دي مش مكتوبة في الشرائح، كمّلتها من مراجع التسويق العامة. طابقها بكتابك.</div>';
    h += '<div class="xp-acts">' + (q.id && App.Board && App.Board.openQ ? '<button class="btn sm tint" data-qbq="' + esc(q.id) + '">🎬 اشرحلي على البورد</button>' : '') + (c ? '<button class="btn sm tint" data-ask=""' + esc('اشرحلي ' + c.k) + '">' + icon('chat') + 'مش فاهم؟ اسأل ' + esc(D().charName) + '</button>' : '') + (l && (wrong || q.star) ? '<a class="btn sm gray" href="#lesson/' + l.id + '">' + esc(compact ? 'الدرس' : 'راجع الدرس: ' + l.title) + '</a>' : '') + '</div>';
    return h;
  }
  function bindExplain(root) { $$('[data-qbq]', root).forEach(b => b.onclick = e => { e.preventDefault(); e.stopPropagation(); const q = BUILT_Q.find(x => x.id === b.dataset.qbq); if (!q) return; const mcq = q.options && q.options.length; App.Board.openQ({ sid: q.s, title: (LESSONS[q.l] ? LESSONS[q.l].title : 'شرح السؤال'), q: q.q, opts: mcq ? q.options : (q.type === 'tf' ? ['صح', 'خطأ'] : []), ans: mcq ? q.answer : (q.type === 'tf' ? (q.answer ? 0 : 1) : null), explain: [q.type === 'tf' && !q.answer && q.fix ? 'العبارة الصحيحة: ' + q.fix + '.' : '', !mcq && q.type !== 'tf' ? 'الإجابة: ' + rightAnswer(q) + '.' : '', q.explain || ''].filter(Boolean).join(' ') }); }); $$('[data-ask]', root).forEach(b => b.onclick = e => { e.preventDefault(); App.pendingSay = b.dataset.ask; Router.go('chat'); }); }
  App.explainHTML = explainHTML; App.bindExplain = bindExplain;

  /* ---------- الامتحان ---------- */
  let QZ = null;
  function pickQuestions(sids, lid, n, star, sc) {
    const d = D(); let pool = allQuestions().filter(q => (lid ? q.l === lid : sids.includes(q.s)) && (!star || q.star) && (lid || !sc || sc === 'all' || inSc(q.l, sc)));
    const stat = {}; for (const a of d.attempts) { const x = stat[a.q] || (stat[a.q] = { n: 0, bad: 0, last: 0 }); x.n++; if (!a.ok) x.bad++; x.last = Math.max(x.last, a.t); }
    const weighted = pool.map(q => { const st = stat[q.id]; let w = 1; if (!st) w += 1.5; else { w += st.bad * 2 - (st.n - st.bad) * 0.6; if (now() - st.last < 3600e3) w -= 1; } w += (1 - lessonProgress(q.l)) * 1.5; if (q.star) w += 0.8; return { q, w: Math.max(0.15, w) * (0.6 + Math.random()) }; });
    weighted.sort((a, b) => b.w - a.w);
    return weighted.slice(0, n).map(x => x.q).sort(() => Math.random() - 0.5);
  }

  /* ---------- شاشة قبل امتحان الفصل ---------- */
  const PASS = 0.7;
  Router.on('exam', (view, r) => {
    const l = LESSONS[r.args[0]]; if (!l) return Router.go('subjects', { replace: true });
    const s = S(l.s), all = questionsOf(null, l.id), d = D();
    /* امتحان الدرس = 20 سؤال دايمًا (النظام: درس 20 · مراجعة نهائية 100 · تدريب سريع 10).
       كل مرة: اللي غلطت فيه آخر مرة الأول، وبعده اللي ماشفتهوش، والمتوقع ⭐ قبل غيره، لحد ما تخلّص بنك الدرس كله */
    const EXAM_N = App.N_LESSON, qid = q => q.id || q.q;
    const lastOk = {}; for (const a of d.attempts) if (a.l === l.id) lastOk[a.q] = a.ok;
    const pick30 = () => {
      if (all.length <= EXAM_N) return all.slice();
      const seen = ((d.examSeen || {})[l.id]) || [], rank = new Map(seen.map((id, i) => [id, i + 1]));
      const order = all.map((q, i) => ({ q, i, r: lastOk[q.id] === false ? -1 : rank.get(qid(q)) || 0 })).sort((x, y) => x.r - y.r || (y.q.star ? 1 : 0) - (x.q.star ? 1 : 0) || x.i - y.i);
      return order.slice(0, EXAM_N).sort((x, y) => x.i - y.i).map(x => x.q);
    };
    const qs = pick30();
    header(view, 'امتحان الفصل', { back: { to: 'lesson/' + l.id, label: 'الملخص' } });
    if (l.locked && self.Sub) { view.insertAdjacentHTML('beforeend', Sub.wallHTML('امتحان الفصل للمشتركين', 'اشترك مرة واحدة للترم كله وكل الفصول وامتحاناتها تتفتح.')); return; }
    const nM = qs.filter(q => q.type === 'mcq').length, nT = qs.filter(q => q.type === 'tf').length, nO = qs.length - nM - nT, nS = qs.filter(q => q.star).length;
    const runs = (d.examRuns || {})[l.id], mins = Math.max(5, Math.round(qs.length * 0.5));
    let mode = 'practice', ord = 'ch';
    const f = App.fatma && App.fatma();
    let h = '<div class="xintro card mb">'
      + '<div class="xi-top">' + Char.html('', 92) + '<div class="bubble">' + (runs ? (runs.best >= PASS ? (f ? 'نجحتي فيه قبل كده 🎉 يلا نثبّت أكتر؟' : 'نجحت فيه قبل كده 🎉 يلا نثبّت أكتر؟') : (f ? 'المرة دي هتعديها، أنا متأكد 💪🤍' : 'المرة دي هتعديها، أنا متأكد 💪')) : (f ? 'جاهزة يا قمر؟ خدي نفس وابدئي، وأنا معاكي بعد كل سؤال 🤍' : 'جاهز؟ خد نفس وابدأ، وأنا معاك بعد كل سؤال 😉')) + '</div></div>'
      + '<div class="xi-ic">📝</div>'
      + '<h2 class="xi-t">' + esc(l.exam || l.title) + '</h2>'
      + '<div class="xi-s">' + esc(l.exam ? l.title : s.name) + '</div>'
      + '<div class="xi-chips"><span><b>' + qs.length + '</b> سؤال</span><span>⏱ حوالي <b>' + mins + '</b> دقيقة</span><span>🎯 النجاح من <b>' + Math.round(PASS * 100) + '%</b></span></div>'
      + '<div class="xi-kinds">' + (nM ? '<div>☑️ <b>' + nM + '</b> اختيار من متعدد</div>' : '') + (nT ? '<div>✔️ <b>' + nT + '</b> صح وغلط</div>' : '') + (nO ? '<div>✍️ <b>' + nO + '</b> أكمل ومسائل</div>' : '') + (nS ? '<div>⭐ <b>' + nS + '</b> سؤال متوقع</div>' : '') + '</div>'
      + (runs ? '<div class="xi-last ' + (runs.best >= PASS ? 'ok' : '') + '">آخر مرة: <b>' + runs.lastOk + '/' + runs.n + '</b> (' + Math.round(runs.last * 100) + '%) · أحسن نتيجة <b>' + Math.round(runs.best * 100) + '%</b>' + (runs.best >= PASS ? ' ✓ ناجح' : '') + '</div>' : '')
      + '</div>';
    h += '<button class="btn block xi-go" id="xGo">' + icon('play') + 'ابدأ امتحان الفصل (' + qs.length + ' سؤال) 🚀</button>';
    if (all.length > EXAM_N) h += '<p class="note center mt">الفصل فيه <b>' + all.length + '</b> سؤال. كل مرة بتدخل الامتحان بيجيلك <b>' + EXAM_N + '</b> منهم، وبيبدأ باللي ماشفتهوش لسه لحد ما تخلّصهم كلهم.</p>';
    h += '<p class="note center mt">💡 لو غلطت، هتلاقي تحت الشرح «الاختيار ده كان يبقى صح لو…». ودي أحسن طريقة تفهم بيها الفخ.</p>';
    view.insertAdjacentHTML('beforeend', h);
    $('#xGo').onclick = () => {
      if (all.length > EXAM_N) { d.examSeen = d.examSeen || {}; const ids = new Set(qs.map(qid)); let seen = (d.examSeen[l.id] || []).filter(id => !ids.has(id)).concat([...ids]); if (seen.length >= all.length) seen = [...ids]; d.examSeen[l.id] = seen; Store.save(); }
      startQuiz(qs.slice(), mode, { lid: l.id, sel: [s.id], chapter: l.id, pass: PASS });
    };
    setTimeout(() => { const c = $('.xi-top .char', view); if (c && App.Props) { App.Props.put(c, 'stick'); Char.act(c, 'happy'); } }, 300);
  });
  Router.on('quiz', (view, r) => {
    if (QZ && !QZ.finished && r.q.run) return runQuiz(view);
    if (QZ && QZ.finished && r.q.result) return quizResult(view);
    const pre = r.q;
    if (pre.go) {
      const lid0 = pre.l && LESSONS[pre.l] ? pre.l : null, sel0 = lid0 ? [LESSONS[lid0].s] : pre.s ? pre.s.split(',').filter(S) : focusId() ? [focusId()] : SUBJ.map(s => s.id);
      const st0 = !!pre.star, sc0 = pre.sc || 'all';
      if (pre.tf || pre.mc) { const pool = pickQuestions(sel0, lid0, 99999, st0, sc0), tf = pool.filter(q => q.type === 'tf').slice(0, +pre.tf || 0), mc = pool.filter(q => q.type === 'mcq').slice(0, +pre.mc || 0); if (tf.length + mc.length) return startQuiz(tf.concat(mc), pre.mode === 'exam' ? 'exam' : 'practice', { lid: lid0, sel: sel0, star: st0, sc: sc0 }); }
      return startQuiz(pickQuestions(sel0, lid0, +pre.n || D().settings.quizCount || 10, st0, sc0), pre.mode === 'exam' ? 'exam' : 'practice', { lid: lid0, sel: sel0, star: st0, sc: sc0 });
    }
    header(view, 'امتحني', { sub: 'أسئلة اختيار وصح وغلط وأكمل ومسائل، وبتركز على الحاجات اللي بتغلط فيها' });
    const lid = pre.l && LESSONS[pre.l] ? pre.l : null;
    let sel = lid ? [LESSONS[lid].s] : pre.s ? pre.s.split(',').filter(S) : focusId() ? [focusId()] : SUBJ.map(s => s.id);
    let n = +pre.n || D().settings.quizCount || 10, mode = pre.mode || (D().settings.timer ? 'exam' : 'practice'), star = !!pre.star, sc = pre.sc || 'all';
    const box = document.createElement('div'); view.appendChild(box);
    const draw = () => {
      const avail = (lid ? questionsOf(null, lid) : allQuestions().filter(q => sel.includes(q.s) && (sc === 'all' || inSc(q.l, sc)))).filter(q => !star || q.star).length;
      const noMid = !lid && sc === 'mid' && sel.some(x => !hasMid(x));
      box.innerHTML = (lid ? '<div class="card mb"><b>' + esc(LESSONS[lid].title) + '</b><div class="note">' + esc(S(LESSONS[lid].s).name) + ' — ' + avail + ' سؤال</div></div>' :
        '<div class="group-h">المواد</div><div class="group">' + SUBJ.map(s => '<label class="row tap">' + subjIcon(s) + '<span class="tx"><b>' + esc(s.name) + '</b><small>' + questionsOf(s.id).length + ' سؤال</small></span><span class="switch"><input type="checkbox" data-s="' + s.id + '" ' + (sel.includes(s.id) ? 'checked' : '') + '><span></span></span></label>').join('') + '</div>')
        + (lid ? '' : '<div class="group-h">المنهج</div><div class="seg">' + ['all', 'mid', 'final'].map(k => '<button data-sc="' + k + '" class="' + (k === sc ? 'on' : '') + '">' + (k === 'all' ? 'الكل' : SCN[k]) + '</button>').join('') + '</div>'
          + (noMid ? '<p class="group-f warn-t" style="margin-top:-8px">فيه مواد لسه ماحددتش منهج الميدترم بتاعها. حدده من صفحة المادة ← الدروس ← «حدد الميدترم والفاينال».</p>' : ''))
        + '<div class="group-h">نوع الأسئلة</div><div class="seg"><button data-st="0" class="' + (star ? '' : 'on') + '">كل الأسئلة</button><button data-st="1" class="' + (star ? 'on' : '') + '">⭐ المتوقع بس</button></div>'
        + (star ? '<p class="group-f" style="margin-top:-8px">الأسئلة اللي عليها نجمة: متكررة في المحاضرات والسكاشن أو أمثلة الدكتور نفسها، وكل واحد معاه سبب أهميته وشرح مفصل.</p>' : '')
        + '<div class="group-h">عدد الأسئلة</div><div class="seg">' + [5, 10, 20, 30, 999].map(k => '<button data-n="' + k + '" class="' + (k === n ? 'on' : '') + '">' + (k === 999 ? 'الكل' : k) + '</button>').join('') + '</div>'
        + '<div class="group-h">النظام</div><div class="seg"><button data-m="practice" class="' + (mode === 'practice' ? 'on' : '') + '">تدريب (تصحيح فوري)</button><button data-m="exam" class="' + (mode === 'exam' ? 'on' : '') + '">امتحان بوقت</button></div>'
        + '<p class="group-f" style="margin-top:-8px">' + (mode === 'exam' ? 'دقيقة ونص لكل سؤال، والتصحيح في الآخر زي الامتحان الحقيقي.' : 'بعد كل سؤال هتعرف الصح والشرح.') + '</p>'
        + '<button class="btn block" id="go" ' + (avail ? '' : 'disabled') + '>' + icon('play') + 'ابدأ (' + Math.min(n, avail) + ' سؤال)</button>'
        + '<button class="btn block tint mt" id="shareX" ' + (avail ? '' : 'disabled') + '>' + icon('share') + 'ابعت الامتحان ده لصاحبك بلينك</button>'
        + App.sentListHTML();
      $$('[data-s]', box).forEach(i => i.onchange = () => { sel = $$('[data-s]', box).filter(x => x.checked).map(x => x.dataset.s); draw(); });
      $$('[data-n]', box).forEach(b => b.onclick = () => { n = +b.dataset.n; draw(); });
      $$('[data-m]', box).forEach(b => b.onclick = () => { mode = b.dataset.m; draw(); });
      $$('[data-st]', box).forEach(b => b.onclick = () => { star = b.dataset.st === '1'; draw(); });
      $$('[data-sc]', box).forEach(b => b.onclick = () => { sc = b.dataset.sc; draw(); });
      $('#shareX').onclick = () => App.shareSheet({ sel, lid, n, star, sc, mode });
      $('#go').onclick = () => startQuiz(pickQuestions(sel, lid, n, star, sc), mode, { lid, sel, star, sc });
    };
    draw();
  });
  function startQuiz(qs, mode, meta) {
    if (!qs.length) return toast('مفيش أسئلة');
    QZ = { qs: qs.map(q => ({ q, ans: null, res: null, shown: false })), i: 0, mode, meta, start: now(), limit: mode === 'exam' ? ((meta && meta.limit) || qs.length * 90) : 0, finished: false, streak: 0 };
    Router.go('quiz?run=1');
  }
  App.startQuiz = startQuiz;
  function runQuiz(view) {
    header(view, QZ.mode === 'exam' ? 'امتحان' : 'تدريب', { back: { label: 'إنهاء' }, right: QZ.limit ? '<span class="pill timer-pill" id="tmr"></span>' : '' });
    view.querySelector('[data-back]').onclick = async () => { if (await confirmBox('تنهي الامتحان دلوقتي وتشوف النتيجة؟', { ok: 'أنهي' })) finishQuiz(); };
    const box = document.createElement('div'); view.appendChild(box);
    if (QZ.limit) {
      const tick = () => { const left = QZ.limit - Math.floor((now() - QZ.start) / 1000); const t = $('#tmr'); if (!t) return clearInterval(QZ.tm); t.textContent = '⏱ ' + Math.floor(Math.max(0, left) / 60) + ':' + String(Math.max(0, left) % 60).padStart(2, '0'); if (left <= 0) { clearInterval(QZ.tm); toast('الوقت خلص'); finishQuiz(); } };
      clearInterval(QZ.tm); QZ.tm = setInterval(tick, 1000); tick();
    }
    const draw = () => {
      const it = QZ.qs[QZ.i], q = it.q, l = LESSONS[q.l];
      const opts = q.type === 'tf' ? ['صح', 'خطأ'] : q.options;
      let html = '<div class="progress-top"><span class="pill qkind">' + (q.type === 'tf' ? 'صح وغلط' : q.type === 'mcq' ? 'اختيار من متعدد' : q.type === 'num' ? 'مسألة' : 'أكمل') + '</span><span class="num">' + (QZ.i + 1) + '/' + QZ.qs.length + '</span><div class="bar"><i style="width:' + (QZ.i / QZ.qs.length * 100) + '%"></i></div></div>';
      html += '<div class="qcard' + (q.star ? ' starred' : '') + '"><div style="display:flex;gap:6px;flex-wrap:wrap">' + (S(q.s) ? '<span class="pill acc">' + esc(S(q.s).short) + '</span>' : '') + (l ? '<span class="pill">' + esc(l.title) + '</span>' : '') + (q.star ? '<span class="pill star">⭐ هام</span>' : '') + '</div>';
      if (q.star) html += '<div class="star-say">' + Char.html('', 40) + '<div class="bubble"><b>ركّز هنا، ده سؤال هام ⭐</b>' + (q.why ? '<br>' + esc(q.why) : '') + '</div></div>';
      html += '<div class="q">' + esc(q.q) + '</div>';
      if (q.type === 'mcq' || q.type === 'tf') html += '<div class="opts">' + opts.map((o, i) => '<button class="opt" data-o="' + i + '"><span class="k">' + (q.type === 'tf' ? (i ? '✗' : '✓') : 'أبجد'[i]) + '</span><span>' + esc(o) + '</span></button>').join('') + '</div>';
      else html += '<form id="fillF"><input class="input" id="fillIn" ' + (q.type === 'num' ? 'inputmode="decimal" dir="ltr" placeholder="اكتب الرقم"' : 'placeholder="اكتب الإجابة"') + ' autocomplete="off" enterkeyhint="done"><button class="btn block mt">' + (QZ.mode === 'exam' ? 'التالي' : 'صحّح') + '</button></form>';
      html += '<div id="fb"></div></div><div class="btns" id="nav"></div>';
      box.innerHTML = html;
      const answer = val => {
        if (it.shown) return;
        it.ans = val;
        let res;
        if (q.type === 'tf') res = E.grade(q, val === 0);
        else res = E.grade(q, val);
        it.res = res;
        const d = D(); if (S(q.s) && LESSONS[q.l]) d.attempts.push({ q: q.id, s: q.s, l: q.l, ok: !!res.ok, t: now() }); logDay({ q: 1, ok: res.ok ? 1 : 0 });
        if (QZ.mode === 'exam') { it.shown = true; return next(); }
        it.shown = true; reveal();
        if (self.Pal) Pal.react(res.ok ? 'ok' : 'bad', QZ.streak + (res.ok ? 1 : 0));
        if (res.ok) { QZ.streak++; beep('ok'); haptic('success'); if (QZ.streak === 3 || QZ.streak === 6 || QZ.streak === 10) buddy(['3 ورا بعض! 🔥', '6 صح ورا بعض، إيه الحلاوة دي', '10 صح! أنت جاهز للامتحان 💪'][[3, 6, 10].indexOf(QZ.streak)], 'fire', 2200); }
        else { QZ.streak = 0; beep('bad'); haptic('error'); box.querySelector('.qcard').classList.add('shake'); }
      };
      const reveal = () => {
        const res = it.res;
        if (q.type === 'mcq' || q.type === 'tf') {
          const correct = q.type === 'tf' ? (q.answer ? 0 : 1) : q.answer;
          $$('.opt', box).forEach((b, i) => { b.disabled = true; if (i === correct) b.classList.add('ok'); else if (i === it.ans) b.classList.add('bad'); });
        } else { const f = $('#fillIn'); if (f) { f.value = it.ans; f.disabled = true; } }
        const right = q.type === 'tf' ? (q.answer ? 'صح' : 'خطأ') : q.type === 'mcq' ? q.options[q.answer] : String(q.type === 'num' ? E.fmt(q.answer, 4) : q.answer);
        /* 😹 القطة بتتريق لو غلط في سؤال سهل (q.roast)، وبعدها الشرح عادي */
        const cat = !res.ok && q.roast ? '<div class="roast"><img src="icons/cat-laugh.jpg" alt="قطة بتضحك وبتشاور"><div><b>' + ['هههههه 😹', 'بجد؟ 😹', 'القطة مش قادرة 😹'][QZ.i % 3] + '</b><p>' + esc(q.roast) + '</p></div></div>' : '';
        $('#fb').innerHTML = cat + '<div class="feedback ' + (res.ok ? 'ok' : 'bad') + '"><b>' + (res.ok ? (res.close ? 'صح (فيه غلطة إملائية بسيطة)' : 'صح 👏') : 'غلط — الإجابة: ' + esc(right)) + '</b>' + explainHTML(q, !res.ok, false, q.type === 'mcq' && !res.ok ? it.ans : undefined) + '</div>';
        bindExplain($('#fb'));
        $('#nav').innerHTML = '<button class="btn block" id="nextB">' + (QZ.i < QZ.qs.length - 1 ? 'السؤال اللي بعده' : 'النتيجة') + '</button>';
        $('#nextB').onclick = next; $('#nextB').focus({ preventScroll: true });
      };
      const next = () => { if (QZ.i < QZ.qs.length - 1) { QZ.i++; draw(); window.scrollTo({ top: 0, behavior: 'smooth' }); } else finishQuiz(); };
      $$('.opt', box).forEach(b => b.onclick = () => answer(+b.dataset.o));
      const ff = $('#fillF'); if (ff) ff.onsubmit = e => { e.preventDefault(); const v = $('#fillIn').value.trim(); if (!v) return $('#fillIn').focus(); answer(v); };
      if (it.shown && QZ.mode !== 'exam') reveal();
    };
    draw();
    App.keys = e => { if (e.target.matches('input,textarea')) return; const k = { '1': 0, '2': 1, '3': 2, '4': 3 }[e.key]; if (k != null) { const b = $('[data-o="' + k + '"]'); b && b.click(); } if (e.key === 'Enter') { const n = $('#nextB'); n && n.click(); } };
  }
  function finishQuiz() {
    clearInterval(QZ.tm);
    QZ.qs.forEach(it => { if (!it.shown) { it.res = { ok: false }; it.skipped = true; } });
    QZ.finished = true; QZ.end = now();
    if (App.onQuizFinish) App.onQuizFinish(QZ);
    logDay({ min: Math.max(1, Math.round((QZ.end - QZ.start) / 60000)) }); Store.save(true);
    Router.go('quiz?result=1', { replace: true });
  }
  /* ---------- «ارجع على»: كل سؤال غلطت فيه ← الجزء من ملخص الدرس اللي بيشرحه ---------- */
  const STOP = new Set('في من على الى إلى عن مع او أو و ثم هو هي هم ده دي دول اللي التي الذي الذين ما لا لم لن ان أن إن كان كانت يكون تكون كل بين عند بعد قبل لو اذا إذا حتى كده بس يعني مش ليه ايه إيه اي أي اى ازاي إزاي يتم تم هذا هذه ذلك تلك فيه فيها منه منها عليه عليها به بها له لها الآتي الاتي يلي مما بما سؤال صح خطأ غلط اختر الإجابة'.split(' '));
  const toks = t => String(t || '').replace(/[ً-ْـ]/g, '').replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').toLowerCase().replace(/[^a-z0-9ء-ي\s]/g, ' ').split(/\s+/).map(w => w.replace(/^(وال|فال|بال|كال|لل|ال)(?=..)/, '')).filter(w => w.length >= 3 && !STOP.has(w));
  const SEC = {};
  function sectionsOf(lid) {
    if (SEC[lid]) return SEC[lid]; const l = LESSONS[lid]; if (!l || !l.summary) return (SEC[lid] = []);
    const out = []; let cur = null;
    for (const line of l.summary.split('\n')) { const m = line.match(/^(#{2,3})\s+(.*)/); if (m) { cur = { t: m[2].replace(/[*_`]/g, '').trim(), w: new Map() }; out.push(cur); } if (cur) for (const w of toks(line.replace(/\[\[fig:[^\]]*\]\]/g, ''))) cur.w.set(w, (cur.w.get(w) || 0) + 1); }
    /* الكلمات المنتشرة في كل الأجزاء وزنها أقل */
    const df = new Map(); out.forEach(x => x.w.forEach((_, w) => df.set(w, (df.get(w) || 0) + 1)));
    out.forEach(x => { x.idf = w => Math.log(1 + out.length / (df.get(w) || 1)); });
    return (SEC[lid] = out.filter(x => !/ملخص الملخص|الفصل ده في|المراجعة دي فيها/.test(x.t)));
  }
  function sectionFor(q) {
    const secs = sectionsOf(q.l); if (!secs.length) return null;
    const right = q.type === 'mcq' ? (q.options || [])[q.answer] : q.type === 'tf' ? '' : q.answer;
    const qw = toks([q.q, right, q.explain, q.fix, q.why].join(' ')); if (!qw.length) return null;
    let best = null, bs = 0;
    for (const x of secs) { let sc = 0; for (const w of new Set(qw)) if (x.w.has(w)) sc += x.idf(w) * Math.min(3, x.w.get(w)); if (sc > bs) { bs = sc; best = x; } }
    return bs >= 2 ? best : null;
  }
  const secHref = (lid, t) => '#lesson/' + lid + '?sec=' + encodeURIComponent(t);
  function reviewHTML(wrongQs) {
    const g = new Map();
    for (const q of wrongQs) { const x = sectionFor(q); if (!x) continue; const k = q.l + '|' + x.t; const v = g.get(k) || { l: q.l, t: x.t, n: 0 }; v.n++; g.set(k, v); }
    const list = [...g.values()].sort((a, b) => b.n - a.n).slice(0, 6); if (!list.length) return '';
    return '<div class="card mb backto"><b>📖 ارجع على الأجزاء دي في الملخص</b><div class="note">دي الحتت اللي الأسئلة اللي غلطت فيها جاية منها. اقراها 5 دقايق وارجع امتحن تاني.</div><div class="bt-list">'
      + list.map(x => '<a class="bt-i" href="' + secHref(x.l, x.t) + '"><span class="bt-n">' + x.n + '</span><span class="bt-t"><b>' + esc(x.t) + '</b><small>' + esc(LESSONS[x.l] ? LESSONS[x.l].title : '') + ' · غلطت في ' + (x.n === 1 ? 'سؤال' : x.n === 2 ? 'سؤالين' : x.n + ' أسئلة') + '</small></span><span class="bt-go">📖</span></a>').join('') + '</div></div>';
  }
  function gradeLineHTML(sid) {
    const g = sid && predictGrade(sid); if (!g || !g.ready) return '';
    const s = S(sid);
    return '<a class="card tap mb gradeline" href="#subject/' + sid + '"><span class="gl-k">🎯 تقديرك المتوقع في ' + esc(s.short || s.name) + ' دلوقتي</span><span class="gl-g c-' + g.color + '">' + g.grade + ' · ' + g.pct + '%</span>' + (g.next ? '<small>فاضلك ' + (g.next.at - g.pct) + '% وتوصل لـ ' + g.next.grade + '</small>' : '<small>أعلى تقدير 🏆 حافظ عليه</small>') + '</a>';
  }

  function quizResult(view) {
    header(view, 'النتيجة', { back: { to: 'quiz', label: 'امتحان جديد' } });
    const tot = QZ.qs.length, ok = QZ.qs.filter(x => x.res && x.res.ok).length, p = ok / tot;
    const byL = {}; QZ.qs.forEach(it => { const k = it.q.l; const x = byL[k] || (byL[k] = { n: 0, ok: 0 }); x.n++; if (it.res.ok) x.ok++; });
    const msg = p >= 0.9 ? 'إيه ده! ممتاز جدًا 🏆' : p >= 0.75 ? 'شغل حلو أوي 👏 فاضل حبة تفاصيل.' : p >= 0.5 ? 'نص الطريق. ركز على الدروس اللي تحت دي.' : 'ولا يهمك، الغلط هنا أحسن من الغلط في الامتحان. يلا نراجع الدروس دي.';
    let html = '<div class="result-big">' + ring(p, 110, p >= 0.75 ? 'var(--green)' : p >= 0.5 ? 'var(--orange)' : 'var(--red)') + '<div><div style="font-size:22px;font-weight:700"><span class="num">' + ok + '/' + tot + '</span></div><div class="note">' + (Math.round((QZ.end - QZ.start) / 60000) < 1 ? 'أقل من دقيقة' : Math.round((QZ.end - QZ.start) / 60000) + ' دقيقة') + '</div></div></div>';
    if (QZ.meta && QZ.meta.chapter) {
      const pass = QZ.meta.pass || 0.7, need = Math.ceil(pass * tot), d0 = D(); d0.examRuns = d0.examRuns || {};
      const old = d0.examRuns[QZ.meta.chapter] || { best: 0, times: 0 };
      if (!QZ.saved) { QZ.saved = 1; d0.examRuns[QZ.meta.chapter] = { best: Math.max(old.best, p), last: p, lastOk: ok, n: tot, times: (old.times || 0) + 1, at: now() }; Store.save(); }
      html += '<div class="passbar ' + (p >= pass ? 'ok' : 'no') + '">' + (p >= pass ? '🎉 <b>ناجح!</b> جبت ' + Math.round(p * 100) + '% والنجاح من ' + Math.round(pass * 100) + '%' : '<b>لسه شوية</b> · النجاح من ' + Math.round(pass * 100) + '% (' + need + ' صح). فاضلك <b>' + (need - ok) + '</b> ' + ((need - ok) === 1 ? 'سؤال' : (need - ok) === 2 ? 'سؤالين' : (need - ok) <= 10 ? 'أسئلة' : 'سؤال') + ' صح كمان') + '</div>';
    }
    { const cnt = {}; QZ.qs.forEach(it => { const sid = it.q.s; if (sid) cnt[sid] = (cnt[sid] || 0) + 1; }); const main = Object.keys(cnt).sort((a, b) => cnt[b] - cnt[a])[0];
      html += '<div class="scoreline"><b>' + Math.round(p * 100) + '%</b> · ' + (p >= 0.85 ? 'امتياز' : p >= 0.75 ? 'جيد جدًا' : p >= 0.65 ? 'جيد' : p >= 0.5 ? 'مقبول' : 'محتاج مراجعة') + ' في الامتحان ده</div>' + (main && !QZ.meta.share ? gradeLineHTML(main) : ''); }
    if (QZ.meta.chapter && LESSONS[QZ.meta.chapter]) {
      const cl = LESSONS[QZ.meta.chapter], cs = S(cl.s), sib = cs.lessons.filter(x => !x.locked && x.id !== cs.final), nx = sib[sib.indexOf(cl) + 1], full = lessonProgress(cl.id) >= 0.995;
      const passed = ((D().examRuns || {})[cl.id] || {}).last >= PASS;
      html += passed
        ? '<div class="card mb stepdone"><div class="bigcheck"><svg viewBox="0 0 52 52"><circle cx="26" cy="26" r="24"/><path d="M15 27l7 7 15-16"/></svg></div><b>' + (full || lessonDoneAll(cl.id) ? 'الدرس ده خلص ✅ برافو عليك!' : 'عدّيت امتحان الدرس 🎉') + '</b><div class="note">كده إنت فاهم «' + esc(cl.title) + '». وده اتحسب في تقديرك المتوقع 🎯</div></div>'
          + nextStepHTML({ kicker: '🚀 خطوة كمان؟ نفس الحماس' })
          + '<div class="btns mb"><a class="btn sm gray" href="#home" id="enoughBtn">كفاية كده النهارده 👋</a><a class="btn sm tint" href="#lesson/' + cl.id + '">📖 ارجع للدرس</a></div>'
        : '<div class="card mb stepdone retry"><b>قربت جدًا 💪 النجاح من ' + Math.round(PASS * 100) + '%</b><div class="note">مفيش مشكلة خالص، كده بنتعلم. بص على الأسئلة اللي غلطت فيها تحت وشرحها، أو راجع الملخص 5 دقايق وارجع امتحن تاني: هيجيلك اللي غلطت فيه الأول.</div>'
          + '<div class="btns mt"><a class="btn sm" href="#exam/' + cl.id + '">🔁 امتحن تاني</a><a class="btn sm tint" href="#lesson/' + cl.id + '?go=read">📖 راجع الملخص</a></div></div>';
    }
    html += '<div class="hero">' + Char.html('', 70) + '<div class="bubble">' + esc(msg) + '</div></div>';
    if (QZ.meta.share) html += App.takeResultHTML(QZ);
    html += '<div class="group-h">حسب الدرس</div><div class="group">' + Object.entries(byL).sort((a, b) => a[1].ok / a[1].n - b[1].ok / b[1].n).map(([lid, x]) => { const l = LESSONS[lid]; return '<a class="row tap" href="#lesson/' + lid + '">' + ring(x.ok / x.n, 34, x.ok / x.n >= 0.75 ? 'var(--green)' : x.ok / x.n >= 0.5 ? 'var(--orange)' : 'var(--red)') + '<span class="tx"><b>' + esc(l ? l.title : lid) + '</b><small>' + x.ok + ' من ' + x.n + '</small></span>' + icon('chev', 'chev') + '</a>'; }).join('') + '</div>';
    const wrong = QZ.qs.filter(x => !x.res.ok);
    if (wrong.length) {
      html += reviewHTML(wrong.map(x => x.q));
      html += '<div class="group-h">الأسئلة اللي غلطت فيها</div><div class="group">' + wrong.map(it => { const q = it.q; const right = q.type === 'tf' ? (q.answer ? 'صح' : 'خطأ') : q.type === 'mcq' ? q.options[q.answer] : (q.type === 'num' ? E.fmt(q.answer, 4) : q.answer); const mine = it.skipped ? 'ماجاوبتش' : q.type === 'tf' ? (it.ans === 0 ? 'صح' : 'خطأ') : q.type === 'mcq' ? q.options[it.ans] : it.ans; return '<div class="row noicon"><span class="tx"><b style="font-size:15px">' + esc(q.q) + '</b><small><span class="check-bad">إجابتك: ' + esc(mine) + '</span> · <span class="check-ok">الصح: ' + esc(right) + '</span>' + '</small>' + explainHTML(q, true, true, q.type === 'mcq' && !it.skipped ? it.ans : undefined) + (sec => sec ? '<a class="bt-one" href="' + secHref(q.l, sec.t) + '">📖 ارجع على: <b>' + esc(sec.t) + '</b></a>' : '')(sectionFor(q)) + '</span></div>'; }).join('') + '</div>';
      html += '<button class="btn block" id="redo">' + icon('reset') + 'عيد الأسئلة اللي غلطت فيها</button>';
    }
    html += '<div class="btns mt"><button class="btn tint" id="again">' + (QZ.meta.share ? 'حله تاني' : 'امتحان تاني بنفس الإعدادات') + '</button>' + (QZ.meta.share ? '' : '<button class="btn tint" id="shareSame">' + icon('share') + 'ابعت نفس الأسئلة لصاحبك</button>') + '<a class="btn gray" href="#home">الرئيسية</a></div>';
    if (QZ.meta.marathon) html += '<a class="btn block mt" href="#marathon/' + QZ.meta.marathon + '">⭐ ارجع للماراثون وكمّل</a>';
    if (QZ.meta.journey && App.journeyResultHTML) { const jr = App.journeyResultHTML(QZ); html = jr + html + jr.replace('jresult mb', 'jresult mt'); }
    view.insertAdjacentHTML('beforeend', html);
    bindExplain(view);
    if (QZ.meta.share) App.bindTakeResult(view, QZ);
    const sS = $('#shareSame'); if (sS) sS.onclick = () => App.shareSheet({ fixed: QZ.qs.map(x => x.q), mode: QZ.mode, title: QZ.meta.lid ? 'امتحان ' + LESSONS[QZ.meta.lid].title : '' });
    const R = $('#redo'); if (R) R.onclick = () => startQuiz(wrong.map(x => x.q), QZ.mode, QZ.meta);
    $('#again').onclick = () => startQuiz(QZ.meta.share ? QZ.qs.map(x => x.q) : pickQuestions(QZ.meta.sel || [], QZ.meta.lid, QZ.qs.length, QZ.meta.star, QZ.meta.sc), QZ.mode, QZ.meta);
    setTimeout(() => { Char.act(view.querySelector('.hero .char'), p >= 0.75 ? 'cheer' : p >= 0.5 ? 'nod' : 'sad'); if (p >= 0.75) beep('done'); }, 300);
  }

  /* ---------- ورقات الإضافة ---------- */
  App.cardSheet = c => {
    if (!SUBJ.length) { toast('ضيف مادة الأول'); return Router.go('subjects'); }
    const isEdit = !!c.id;
    const body = U.el('<div><label class="field"><span>المادة</span><select class="input" id="cs">' + SUBJ.map(s => '<option value="' + s.id + '"' + (s.id === c.s ? ' selected' : '') + '>' + esc(s.name) + '</option>').join('') + '</select></label><label class="field"><span>الدرس (اختياري)</span><select class="input" id="cl"></select></label><label class="field"><span>الوش (السؤال)</span><textarea class="input" id="cf" placeholder="مثال: صافي الأصول">' + esc(c.front || '') + '</textarea></label><label class="field"><span>الضهر (الإجابة)</span><textarea class="input" id="cb" placeholder="مثال: إجمالي الأصول − إجمالي الخصوم">' + esc(c.back || '') + '</textarea></label>' + (isEdit ? '<button class="btn block danger" id="cdel">' + icon('trash') + 'امسح البطاقة</button>' : '') + '</div>');
    const fillL = () => { const s = S(body.querySelector('#cs').value); body.querySelector('#cl').innerHTML = '<option value="">—</option>' + s.lessons.map(l => '<option value="' + l.id + '"' + (l.id === c.l ? ' selected' : '') + '>' + esc(l.title) + '</option>').join(''); };
    body.querySelector('#cs').onchange = fillL; fillL();
    const sh = sheet({ title: isEdit ? 'تعديل بطاقة' : 'بطاقة جديدة', body, doneText: 'حفظ', done: () => {
      const f = body.querySelector('#cf').value.trim(), b = body.querySelector('#cb').value.trim(); if (!f || !b) { toast('اكتب الوش والضهر'); return false; }
      const d = D(), o = { id: c.id || E.uid('cc'), s: body.querySelector('#cs').value, l: body.querySelector('#cl').value || null, front: f, back: b };
      if (isEdit) d.custom.cards = d.custom.cards.map(x => x.id === o.id ? o : x); else d.custom.cards.push(o);
      Store.save(); toast('اتحفظت', 'check'); Router.render();
    } });
    const del = body.querySelector('#cdel'); if (del) del.onclick = () => { const d = D(); d.custom.cards = d.custom.cards.filter(x => x.id !== c.id); delete d.srs[c.id]; Store.save(); sh.close(); Router.render(); };
  };
  App.questionSheet = c => {
    if (!SUBJ.length) { toast('ضيف مادة الأول'); return Router.go('subjects'); }
    const body = U.el('<div><label class="field"><span>المادة</span><select class="input" id="qs">' + SUBJ.map(s => '<option value="' + s.id + '"' + (s.id === c.s ? ' selected' : '') + '>' + esc(s.name) + '</option>').join('') + '</select></label><label class="field"><span>الدرس</span><select class="input" id="ql"></select></label><div class="seg" id="qt"><button data-t="mcq" class="on">اختيار</button><button data-t="tf">صح وغلط</button></div><label class="field"><span>السؤال</span><textarea class="input" id="qq"></textarea></label><div id="qa"></div></div>');
    let t = 'mcq';
    const fillL = () => { const s = S(body.querySelector('#qs').value); body.querySelector('#ql').innerHTML = '<option value="">—</option>' + s.lessons.map(l => '<option value="' + l.id + '"' + (l.id === c.l ? ' selected' : '') + '>' + esc(l.title) + '</option>').join(''); };
    body.appendChild(U.el('<div><label class="field"><span>الشرح (اختياري — بيظهر بعد الإجابة)</span><textarea class="input" id="qe" placeholder="ليه دي الإجابة الصح؟"></textarea></label><label class="row noicon" style="border-radius:12px;background:var(--bg2);margin-bottom:12px"><span class="tx"><b>⭐ سؤال متوقع / هام</b><small>الشخصية هتنبّه عليه في الامتحان</small></span><span class="switch"><input type="checkbox" id="qx"><span></span></span></label></div>'));
    const fillA = () => {
      const qa = body.querySelector('#qa');
      if (t === 'mcq') qa.innerHTML = [0, 1, 2, 3].map(i => '<label class="field" style="display:flex;gap:8px;align-items:center"><input type="radio" name="qc" value="' + i + '"' + (i ? '' : ' checked') + ' aria-label="الإجابة الصح"><input class="input" data-op="' + i + '" placeholder="اختيار ' + (i + 1) + '"></label>').join('') + '<p class="note">علّم على الاختيار الصح.</p>';
      else if (t === 'tf') qa.innerHTML = '<div class="seg"><button data-tf="1" class="on">صح</button><button data-tf="0">خطأ</button></div>';
      else qa.innerHTML = '<label class="field"><span>الإجابة الصح</span><input class="input" id="qans"' + (t === 'num' ? ' inputmode="decimal" dir="ltr"' : '') + '></label>';
      $$('[data-tf]', qa).forEach(b => b.onclick = () => { $$('[data-tf]', qa).forEach(x => x.classList.toggle('on', x === b)); });
    };
    body.querySelector('#qs').onchange = fillL; fillL(); fillA();
    $$('[data-t]', body).forEach(b => b.onclick = () => { t = b.dataset.t; $$('[data-t]', body).forEach(x => x.classList.toggle('on', x === b)); fillA(); });
    sheet({ title: 'سؤال جديد', body, doneText: 'حفظ', done: () => {
      const q = body.querySelector('#qq').value.trim(); if (!q) { toast('اكتب السؤال'); return false; }
      const o = { id: E.uid('cq'), s: body.querySelector('#qs').value, l: body.querySelector('#ql').value || null, type: t, q };
      const xe = body.querySelector('#qe').value.trim(); if (xe) o.explain = xe; if (body.querySelector('#qx').checked) { o.star = true; o.why = 'إنت معلّم عليه إنه هام.'; }
      if (t === 'mcq') { o.options = $$('[data-op]', body).map(i => i.value.trim()).filter(Boolean); o.answer = +body.querySelector('input[name=qc]:checked').value; if (o.options.length < 2 || o.answer >= o.options.length) { toast('اكتب اختيارين على الأقل وعلّم الصح'); return false; } }
      else if (t === 'tf') o.answer = $('[data-tf].on', body).dataset.tf === '1';
      else { const a = body.querySelector('#qans').value.trim(); if (!a) { toast('اكتب الإجابة'); return false; } o.answer = t === 'num' ? E.parseNumber(a) : a; if (t === 'num' && isNaN(o.answer)) { toast('الإجابة لازم تبقى رقم'); return false; } }
      D().custom.questions.push(o); Store.save(); toast('السؤال اتضاف', 'check'); Router.render();
    } });
  };
  /* ---------- المواد والمحاضرات بتاعتك ---------- */
  const KINDS = ['نظري', 'عملي', 'عملي + نظري'];
  App.subjectSheet = (x = null) => {
    const d = D(), isEdit = !!x;
    let kind = isEdit ? x.kind : 'نظري', color = isEdit ? x.color : COLORS[(d.subjects || []).length % COLORS.length];
    const body = U.el('<div><label class="field"><span>اسم المادة</span><input class="input" id="sbN" maxlength="60" placeholder="مثال: محاسبة شركات أشخاص" value="' + esc(isEdit ? x.name : '') + '"></label>'
      + '<label class="field"><span>اسم مختصر (اختياري — بيظهر في الأماكن الصغيرة)</span><input class="input" id="sbS" maxlength="20" placeholder="مثال: محاسبة" value="' + esc(isEdit && x.short !== x.name ? x.short : '') + '"></label>'
      + '<div class="group-h" style="margin-top:4px">النوع</div><div class="seg" id="sbK"></div><div class="group-h">اللون</div><div class="colors" id="sbC"></div>'
      + (isEdit ? '<button class="btn block danger mt" id="sbDel">' + icon('trash') + 'امسح المادة</button>' : '') + '</div>');
    const draw = () => {
      body.querySelector('#sbK').innerHTML = KINDS.map(k => '<button type="button" data-k="' + k + '" class="' + (k === kind ? 'on' : '') + '">' + k + '</button>').join('');
      body.querySelector('#sbC').innerHTML = COLORS.map(c => '<button type="button" class="dot bg-' + c + (c === color ? ' on' : '') + '" data-c="' + c + '" aria-label="' + c + '"></button>').join('');
      $$('[data-k]', body).forEach(b => b.onclick = () => { kind = b.dataset.k; draw(); });
      $$('[data-c]', body).forEach(b => b.onclick = () => { color = b.dataset.c; haptic(); draw(); });
    };
    draw();
    const sh = sheet({ title: isEdit ? 'تعديل المادة' : 'مادة جديدة', body, doneText: 'حفظ', done: () => {
      const name = body.querySelector('#sbN').value.trim(); if (!name) { toast('اكتب اسم المادة'); return false; }
      const short = body.querySelector('#sbS').value.trim() || name;
      d.subjects = d.subjects || [];
      if (isEdit) { const o = d.subjects.find(y => y.id === x.id); Object.assign(o, { name, short, kind, color }); }
      else { const o = { id: E.uid('s'), name, short, kind, color, lessons: [] }; d.subjects.push(o); x = o; }
      Store.save(); refreshSubjects(); toast(isEdit ? 'اتعدلت' : 'المادة اتضافت، يلا ضيف محاضراتها', 'check'); haptic('success');
      Router.go('subject/' + x.id + '?tab=lessons', { replace: isEdit });
    } });
    const del = body.querySelector('#sbDel');
    if (del) del.onclick = async () => {
      if (!await confirmBox('هتتمسح مادة «' + x.name + '» بكل محاضراتها وبطاقاتها وأسئلتها وامتحاناتها المتسجلة. متأكد؟', { ok: 'امسح', danger: true })) return;
      removeSubjects([x.id]); sh.close(); toast('المادة اتمسحت', 'trash'); Router.go('subjects', { replace: true });
    };
    setTimeout(() => { const n = body.querySelector('#sbN'); if (n && !isEdit) n.focus(); }, 350);
  };
  /** يمسح مواد وكل حاجة مربوطة بيها */
  function removeSubjects(ids) {
    const d = D(), gone = new Set(ids), lessons = new Set();
    (d.subjects || []).filter(x => gone.has(x.id)).forEach(x => x.lessons.forEach(l => lessons.add(l.id)));
    d.subjects = (d.subjects || []).filter(x => !gone.has(x.id));
    pruneData(id => !gone.has(id), l => !lessons.has(l));
    Store.save(); refreshSubjects();
  }
  /** بيشيل أي بيانات بتشاور على مادة أو محاضرة مش موجودة */
  function pruneData(okS, okL) {
    const d = D(), cards = new Set();
    d.custom.cards = d.custom.cards.filter(c => okS(c.s)); d.custom.questions = d.custom.questions.filter(q => okS(q.s));
    d.custom.cards.forEach(c => { if (c.l && !okL(c.l)) c.l = null; }); d.custom.questions.forEach(q => { if (q.l && !okL(q.l)) q.l = null; });
    d.custom.cards.forEach(c => cards.add(c.id)); BUILT_CARDS.forEach(c => cards.add(c.id));
    Object.keys(d.srs).forEach(k => { if (!cards.has(k)) delete d.srs[k]; });
    d.exams = d.exams.filter(e => okS(e.subject));
    d.attempts = d.attempts.filter(a => okS(a.s) && okL(a.l));
    d.notes.forEach(n => { if (n.s && !okS(n.s)) n.s = null; if (n.l && !okL(n.l)) n.l = null; });
    ['scope', 'lessonsDone', 'lessonsRead'].forEach(k => Object.keys(d[k] || {}).forEach(l => { if (!okL(l)) delete d[k][l]; }));
  }
  /** تنضيف مرة واحدة بعد ما المنهج القديم اتشال من البرنامج */
  App.migrate = () => {
    const d = D(); if (!d || d.v >= 2) return;
    refreshSubjects();
    pruneData(id => !!S(id), l => !!LESSONS[l]);
    delete (d.dismissed || {}).accHint; d.chatCtx = null; d.v = 2; Store.save(true);
  };
  App.lessonSheet = (l = {}) => {
    const d = D(), isEdit = !!l.id, sid = l.s, subj = (d.subjects || []).find(y => y.id === sid);
    if (!subj) return toast('المادة دي مش موجودة');
    let sc = (d.scope || {})[l.id] || 'final';
    const body = U.el('<div><label class="field"><span>عنوان المحاضرة</span><input class="input" id="lT" maxlength="120" placeholder="مثال: محاضرة 3 — توزيع الأرباح" value="' + esc(l.title || '') + '"></label>'
      + '<label class="field"><span>المصدر (اختياري)</span><input class="input" id="lS" maxlength="80" placeholder="مثال: الكتاب ص 40–55 / سكشن 2" value="' + esc(l.source || '') + '"></label>'
      + '<label class="field"><span>الشرح أو الملخص</span><textarea class="input" id="lB" style="min-height:240px;line-height:1.7" placeholder="اكتب أو الصق شرح المحاضرة هنا…">' + esc(l.summary || '') + '</textarea></label>'
      + '<p class="group-f" style="margin:-6px 0 12px">تنسيق اختياري: سطر يبدأ بـ ## يبقى عنوان، و - يبقى نقطة، و 1. يبقى ترقيم، و **كلمة** تبقى غامقة.</p>'
      + '<div class="group-h">داخلة في</div><div class="seg" id="lSc"></div>'
      + (isEdit ? '<button class="btn block danger mt" id="lDel">' + icon('trash') + 'امسح المحاضرة</button>' : '') + '</div>');
    const draw = () => { body.querySelector('#lSc').innerHTML = ['mid', 'both', 'final'].map(k => '<button type="button" data-v="' + k + '" class="' + (k === sc ? 'on' : '') + '">' + (k === 'both' ? 'الاتنين' : SCN[k]) + '</button>').join(''); $$('[data-v]', body).forEach(b => b.onclick = () => { sc = b.dataset.v; draw(); }); };
    draw();
    const sh = sheet({ title: isEdit ? 'تعديل المحاضرة' : 'محاضرة جديدة — ' + subj.short, body, wide: true, doneText: 'حفظ', done: () => {
      const title = body.querySelector('#lT').value.trim(); if (!title) { toast('اكتب عنوان المحاضرة'); return false; }
      const o = isEdit ? subj.lessons.find(y => y.id === l.id) : { id: E.uid('l') };
      Object.assign(o, { title, source: body.querySelector('#lS').value.trim(), summary: body.querySelector('#lB').value.replace(/\s+$/, '') });
      if (!isEdit) subj.lessons.push(o);
      d.scope = d.scope || {}; if (sc === 'final') delete d.scope[o.id]; else d.scope[o.id] = sc;
      Store.save(); refreshSubjects(); toast(isEdit ? 'اتحفظت' : 'المحاضرة اتضافت', 'check'); haptic('success');
      Router.go('lesson/' + o.id, { replace: isEdit });
    } });
    const del = body.querySelector('#lDel');
    if (del) del.onclick = async () => {
      if (!await confirmBox('تمسح محاضرة «' + l.title + '»؟ البطاقات والأسئلة اللي عليها هتفضل في المادة.', { ok: 'امسح', danger: true })) return;
      subj.lessons = subj.lessons.filter(y => y.id !== l.id); pruneData(() => true, x => x !== l.id); Store.save(); refreshSubjects(); sh.close(); Router.go('subject/' + sid, { replace: true });
    };
    setTimeout(() => { const t = body.querySelector('#lT'); if (t && !isEdit) t.focus(); }, 350);
  };

  App.noteSheet = (n = {}) => {
    const isEdit = !!n.id;
    const body = U.el('<div><textarea class="input" id="nt" style="min-height:140px" placeholder="اكتب ملاحظتك…">' + esc(n.text || '') + '</textarea><label class="field mt"><span>المادة</span><select class="input" id="ns"><option value="">عامة</option>' + SUBJ.map(s => '<option value="' + s.id + '"' + (s.id === n.s ? ' selected' : '') + '>' + esc(s.name) + '</option>').join('') + '</select></label>' + (isEdit ? '<button class="btn block danger" id="ndel">' + icon('trash') + 'امسح</button>' : '') + '</div>');
    const sh = sheet({ title: isEdit ? 'تعديل ملاحظة' : 'ملاحظة جديدة', body, doneText: 'حفظ', done: () => {
      const t = body.querySelector('#nt').value.trim(); if (!t) return false;
      const d = D(); const o = Object.assign({}, n, { id: n.id || E.uid('n'), text: t, s: body.querySelector('#ns').value || null, t: n.t || now() });
      if (isEdit) d.notes = d.notes.map(x => x.id === o.id ? o : x); else d.notes.unshift(o);
      Store.save(); toast('اتسجلت', 'check'); if (Router.cur.name !== 'chat') Router.render();
    } });
    const del = body.querySelector('#ndel'); if (del) del.onclick = () => { const d = D(); d.notes = d.notes.filter(x => x.id !== n.id); Store.save(); sh.close(); Router.render(); };
  };
  Router.on('notes', view => {
    header(view, 'ملاحظاتي', { back: { to: 'home', label: 'الرئيسية' }, right: '<button class="btn-nav" id="addN" aria-label="ملاحظة جديدة">' + icon('plus') + '</button>' });
    const ns = D().notes;
    view.insertAdjacentHTML('beforeend', ns.length ? '<div class="group">' + ns.map(n => '<button class="row noicon" data-n="' + n.id + '"><span class="tx"><b style="font-weight:400;white-space:pre-wrap">' + esc(n.text) + '</b><small>' + (n.s ? esc(S(n.s).short) + ' · ' : '') + esc(E.prettyDate(n.t)) + (n.l && LESSONS[n.l] ? ' · ' + esc(LESSONS[n.l].title) : '') + '</small></span></button>').join('') + '</div>' : '<div class="empty">' + Char.html('', 80) + '<p>مفيش ملاحظات لسه. اكتب أي حاجة عايز تفتكرها، أو قولّي في المحادثة «سجل ملاحظة: …».</p></div>');
    $('#addN').onclick = () => App.noteSheet();
    $$('[data-n]').forEach(b => b.onclick = () => App.noteSheet(D().notes.find(x => x.id === b.dataset.n)));
  });

  /* ---------- المحادثة ---------- */
  /* الرد بيظهر بهدوء حتة ورا حتة (فقرة، نقطة، زرار) بدل ما ينط مرة واحدة */
  App.reveal = el => { if (!el || document.documentElement.dataset.motion === 'reduce') return; el.classList.add('rv'); [...el.children].slice(0, 14).forEach((c, i) => c.style.setProperty('--ri', i)); };
  /* القايمة (زرار ☰ فوق): كل الصفحات اللي مش في التابات */
  const MENU_SVG = '<svg class="i" viewBox="0 0 24 24"><path d="M4 7h16M4 12h16M4 17h10"/></svg>';
  App.openMenu = ({ chat } = {}) => {
    haptic && haptic();
    const it = (href, ic, t, sub) => '<a class="row tap" href="' + href + '" data-mn><span class="mn-i">' + ic + '</span><span class="tx"><b>' + t + '</b>' + (sub ? '<small>' + sub + '</small>' : '') + '</span>' + icon('chev', 'chev') + '</a>';
    const body = '<div class="group">' + it('#review', '🗂️', 'المراجعة', 'البطاقات المستحقة') + it('#plan', '📅', 'الجدول', 'الامتحانات والخطة والمؤقت') + it('#stats', '📈', 'تقدمي') + it('#search', '🔍', 'دوّر في الملخصات') + '</div>'
      + '<div class="group">' + (App.WhatsNew && App.WhatsNew.pending().length ? '<button class="row tap" data-mnnew><span class="mn-i">✨</span><span class="tx"><b>الجديد</b></span></button>' : '') + it('#subscribe', '🎟️', 'الاشتراك') + it('#settings', '⚙️', 'الإعدادات') + (chat ? '<button class="row tap" data-mnclr><span class="mn-i">🗑️</span><span class="tx"><b style="color:var(--red)">امسح المحادثة</b></span></button>' : '') + '</div>';
    const sh = U.sheet({ title: 'القايمة', body });
    const root = sh && (sh.el || sh.root || document.querySelector('.sheet.on'));
    const close = () => { try { sh.close ? sh.close(false) : null; } catch (e) {} };
    (root || document).querySelectorAll('[data-mn]').forEach(a => a.addEventListener('click', e => { e.preventDefault(); const h = a.getAttribute('href'); close(); setTimeout(() => { location.hash = h; }, 260); }));
    const nw = (root || document).querySelector('[data-mnnew]'); if (nw) nw.onclick = () => { close(); setTimeout(() => App.WhatsNew.show(), 300); };
    const c = (root || document).querySelector('[data-mnclr]'); if (c) c.onclick = () => { close(); setTimeout(() => { const b = $('#clr'); if (b) b.click(); }, 250); };
  };
  /** ينزل لآخر المحادثة (الرسايل بس اللي بتتحرك، والخانة ثابتة) */
  /** سطر الحالة تحت سَنَد فوق، وحلقة نور حواليه وهو شغال */
  App.chatStatus = t => { const n = document.getElementById('tbName'); if (!n) return; n.classList.toggle('live', !!t); let st = document.getElementById('tbSt'); if (!t) { if (st) st.remove(); return; } if (!st) { st = document.createElement('span'); st.id = 'tbSt'; st.className = 'tb-st'; n.after(st); } st.innerHTML = '<i></i><em>' + esc(t) + '</em>'; };
  App.chatDown = (smooth = true) => { const b = $('#chatBox'); if (b) requestAnimationFrame(() => b.scrollTo({ top: b.scrollHeight, behavior: smooth && document.documentElement.dataset.motion !== 'reduce' ? 'smooth' : 'auto' })); };
  Router.on('chat', view => {
    const d = D(); if (!d) return; view.classList.add('v-chat');
    /* شريط فوق زي دُفعة: حرفك (الإعدادات) · سند في النص · القايمة */
    view.dataset.title = d.charName;
const L1 = (String(d.name || '').trim()[0] || '؟');
    view.insertAdjacentHTML('beforeend', '<div class="nav topbar"><a class="tb-me" href="#settings" aria-label="حسابك والإعدادات">' + esc(L1) + '</a><button class="tb-n" id="tbName" type="button" aria-label="' + esc(d.charName) + '">' + Char.html('', 37) + '</button><button class="tb-b" id="tbMenu" aria-label="القايمة">' + MENU_SVG + '</button><button id="clr" hidden aria-label="مسح المحادثة"></button></div>');
    $('#tbMenu').onclick = () => App.openMenu({ chat: true });
    view.insertAdjacentHTML('beforeend', '<div class="chat" id="chatBox" aria-live="polite"></div><div class="cmp"><div class="qrow" id="sugg"></div><form class="ask" id="chatF"><div class="pill-in">' + (App.think && App.think.quickSheet ? '<button type="button" class="qk-btn" id="qkBtn" aria-label="كل الأسئلة"><svg viewBox="0 0 20 20"><path d="M10 4v12M4 10h12" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/></svg></button>' : '') + '<input id="chatIn" placeholder="اكتب لسَنَد…" autocomplete="off" enterkeyhint="send" aria-label="رسالتك"><button class="send" aria-label="إرسال" disabled><svg width="18" height="18" viewBox="0 0 18 18"><path d="M9 14.5V4M4.5 8.5L9 4l4.5 4.5" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/></svg></button></div>' + (App.Voice && App.Voice.can ? '<button type="button" class="mic-btn" id="micBtn" aria-label="كلّم سَنَد بصوتك"><span class="bars"><i></i><i></i><i></i><i></i></span></button>' : '') + '</form></div>');
    const box = $('#chatBox');
    new MutationObserver(() => { const a = [...box.querySelectorAll('.bot-row .acts')]; a.forEach((x, i) => { x.hidden = i < a.length - 1 || !!(box.lastElementChild && box.lastElementChild.matches('.msg.me, .mst')); }); }).observe(box, { childList: true, subtree: true });
    const QK = App.think && App.think.quick ? App.think.quick() : null;
    const SN = App.Season && App.Season.chips ? App.Season.chips() : null;
    const sugg = SN ? SN : BUILT.length ? (QK ? QK.top.concat(['امتحني 5 أسئلة', 'ذاكرلي']) : ['ذاكرلي', 'امتحني 5 أسئلة', 'قسملي خطة']) : ['امتحني 5 أسئلة', 'عايز أراجع', 'إيه أضعف حاجة عندي؟', 'أذاكر إيه النهارده؟', 'احسب الوسط ل 4 8 15 16 23 42', 'سجل ملاحظة: أراجع قيود الشهرة'];
    /* الاقتراحات اللي تحت: بعد كل رد بتبقى الأسئلة المرتبطة بيه (زي دُفعة)، ولو مفيش بترجع العادية */
    const setFollow = list => { const el = $('#sugg'), L = list && list.length ? list : sugg; el.innerHTML = L.map((s, i) => '<button class="chip" style="--ri:' + i + '" data-say="' + esc(s) + '">' + esc(s) + '</button>').join(''); el.scrollLeft = 0; el.classList.remove('qfl'); void el.offsetWidth; el.classList.add('qfl'); };
    box.style.setProperty('--nm', JSON.stringify(String(d.charName || 'سَنَد')));
    setFollow(null);
    const grid = () => { return; $('#sugg').hidden = true; box.insertAdjacentHTML('beforeend', '<div class="qgrid">' + QK.grid.slice(0, 4).map(g => '<button class="qcard2" data-say="' + esc(g[1]) + '"><span>' + g[0] + '</span><b>' + esc(g[1]) + '</b></button>').join('') + '</div>'); };
    const renderAll = () => { box.innerHTML = ''; if (!d.chat.length) { const th = App.Tone && App.Tone.hello(); if (th) { addBot(th, [], false); return; } const sh = App.Season && App.Season.hello && App.Season.hello(); if (sh) { addBot(sh, [], false); return; } addBot(QK ? 'أهلًا يا ' + esc(nick(d) || 'صاحبي') + '! أنا <b>' + esc(d.charName) + '</b> 👋 اسألني أي حاجة عن المذاكرة والامتحانات، أو اختار من هنا:' : Brain.hello(), [], false); grid(); } else { d.chat.forEach(m => m.who === 'me' ? addMe(m.text, false) : addBot(m.text, m.acts || [], false)); const lb = d.chat.slice().reverse().find(m => m.who === 'bot'); setFollow(lb ? lb.follow || (lb.acts || []).filter(a => a.say).map(a => a.say) : null); } };
    /* رسالتك بتطلع من خانة الكتابة لليمين، وتحتها «Sending…» وبعدين «Seen» بنقطة برتقاني */
    function addMe(text, save = true) {
      if (!save) { box.insertAdjacentHTML('beforeend', '<div class="msg me">' + esc(text) + '</div>'); return null; }
      const el = U.el('<div class="msg me sent">' + esc(text) + '</div>'), st = U.el('<div class="mst" dir="ltr"><i></i><span>Sending…</span></div>');
      box.appendChild(el); box.appendChild(st);
      d.chat.push({ who: 'me', text, t: now() }); Store.save();
      App.chatDown();
      return { el, seen() { box.querySelectorAll('.mst').forEach(x => { if (x !== st && x.classList.contains('on')) x.remove(); }); st.classList.add('on'); st.querySelector('span').textContent = 'Seen'; } };
    }
    const linksHTML = links => links.length ? '<div class="acts">' + links.slice(0, 2).map(a => '<a class="btn' + (a.wa ? ' wa' : '') + '" href="' + esc(a.href) + '"' + (/^https?:/.test(a.href) ? ' target="_blank" rel="noopener"' : '') + '>' + esc(String(a.label).replace(/^[\p{Extended_Pictographic}\uFE0F\u200d\s]+/u, '')) + '</a>').join('') + '</div>' : '';
    function addBot(text, acts = [], save = true, mood) {
      const links = acts.filter(a => a.href), says = acts.filter(a => a.say);
      const row = U.el('<div class="bot-row">' + Char.html('', 34) + '<div class="msg bot">' + text + linksHTML(links) + '</div></div>');
      box.appendChild(row);
      if (save) { d.chat.push({ who: 'bot', text, acts, t: now() }); Store.save(); setFollow(says.map(a => a.say)); App.reveal(row.querySelector('.msg')); }
      if (mood) Char.act(row.querySelector('.char'), mood);
      if (save) App.chatDown();
      return row;
    }
    /* 3 نقط قبل أي رد، وتحتها سطر تفكير بيتغير بالعربي والإنجليزي */
    const LINES = (App.Voice && App.Voice.LINES) || ['سند بيفكر…'];
    const sleep = ms => new Promise(r => setTimeout(r, ms)), reduced = () => document.documentElement.dataset.motion === 'reduce';
    function typing() {
      App.chatStatus('سَنَد بيكتب…');
      const el = U.el('<div class="bot-row typing-row">' + Char.html('', 34) + '<div class="msg bot typing" aria-label="سند بيكتب"><span class="tdots"><i></i><i></i><i></i></span><span class="tline"></span></div></div>');
      box.appendChild(el); const ln = el.querySelector('.tline'); let k = 0;
      const put = () => { ln.textContent = LINES[k++ % LINES.length]; ln.classList.remove('in'); void ln.offsetWidth; ln.classList.add('in'); if (App.Voice && App.Voice.ui) { App.Voice.ui.line = ln.textContent; App.Voice.draw(); } };
      put(); const tm = setInterval(put, 800);
      App.chatDown();
      return () => { clearInterval(tm); el.remove(); App.chatStatus(''); if (App.Voice && App.Voice.ui) App.Voice.ui.line = ''; };
    }
    /* الرسالة اللي تتبعت وهو بيرد بتستنى دورها ومتضيعش */
    const Q = []; let busy = false;
    const say = (text, fromVoice) => new Promise(res => {
      if (App.Usage && !App.Usage.take()) { App.Usage.block(); if (fromVoice && App.Voice) { App.Voice.stop(); toast('رسايلك النهارده خلصت', 'info'); } return res(null); }
      const g = box.querySelector('.qgrid'); if (g) { g.remove(); $('#sugg').hidden = false; }
      Q.push({ text, me: addMe(text), res, fromVoice }); pump();
    });
    async function pump() {
      if (busy) return; busy = true;
      while (Q.length) { const it = Q.shift(); let out = null; try { out = await turn(it); } catch (e) {} it.res(out); }
      busy = false;
    }
    /* سؤال عام عن الامتحان من غير اسم مادة = مادة الامتحان الجاي */
    const about = t => {
      const x = self.MZBrief && MZBrief.current(), n = E.norm(t); if (!x || /محاسب|اقتصاد|احصا|قانون|تسويق|انتاج|عمليات/.test(n)) return t;
      if (/^(ايه )?شكل الامتحان( ايه)?$/.test(n)) return 'شكل امتحان ' + x.n + ' إيه؟';
      if (/^(ايه )?(هي )?(اهم|ال)? ?(الاسيله|اسيله|حاجه)( المتوقعه| المهمه)?$/.test(n)) return 'إيه أهم حاجة في ' + x.n + '؟';
      return t;
    };
    async function turn({ text: raw, me, fromVoice }) {
      const text = about(raw);
      await sleep(reduced() ? 0 : 650); if (me) me.seen();
      const call = !!(fromVoice && App.Voice && App.Voice.on()), tone = r => (App.Tone ? App.Tone.wrap(r, raw) : r);
      const quick = r0 => { const r = tone(r0), stop = typing(); return sleep(call ? 600 : 850).then(() => { stop(); const row = addBot(r.text, r.acts || [], true, r.mood); return { html: r.speak || r.text, el: row.querySelector('.msg') }; }); };
      const down = () => App.chatDown();
      /* رد معاه خطوات تفكير: «بيفكر» زي دُفعة، وبعدها الإجابة */
      const thinkReply = async r0 => {
        const r = tone(r0);
        const row = U.el('<div class="bot-row">' + Char.html('', 34) + '<div class="msg bot tk"></div></div>'); box.appendChild(row);
        const msg = row.querySelector('.msg'), ch = row.querySelector('.char'); Char.act(ch, 'think'); down(); App.chatStatus('سَنَد بيفكر…');
        const secs = await App.Thinking.live(msg, r.think, { quick: call, tick: down }); App.chatStatus('');
        const links = (r.acts || []).filter(a => a.href), says = (r.acts || []).filter(a => a.say).map(a => a.say);
        msg.insertAdjacentHTML('beforeend', '<div class="tk-ans">' + r.text + linksHTML(links) + '</div>');
        const ans = msg.querySelector('.tk-ans'); App.reveal(ans);
        d.chat.push({ who: 'bot', text: App.Thinking.html(r.think, secs) + ans.outerHTML, follow: says, t: now() }); Store.save(); setFollow(says);
        Char.act(ch, r.mood || 'happy'); down();
        if (r.after) r.after(); if (App.Awards) App.Awards.check();
        return { html: r.speak || r.text, el: ans };
      };
      /* الموديل الحالي (js/season.js): سَنَد المحامي في القانون، ولو سألت عن مادة تانية بيقولك هي عند مين */
      const fl = App.finalsLock && App.finalsLock(text); if (fl) return quick(fl);
      const sn = App.Season && inFocus('law') && App.Season.handle(text); if (sn) return sn.think && !call ? thinkReply(sn) : quick(sn);
      const ed = App.ExamDay && App.ExamDay.handle(text); if (ed) return ed.think && App.Thinking ? thinkReply(ed) : quick(ed);
      const tu = App.Tutor && inFocus('acc') && App.Tutor.handle(text, call); if (tu) return quick(tu);
      const pv = App.Voice && App.Voice.privacy(text); if (pv) return quick(pv);
      const own = (mod, opts) => new Promise(done => {
        const tn = App.Tone && App.Tone.pre(); if (tn) addBot(tn);
        let fin = false, html = ''; const end = () => { if (fin) return; fin = true; clearInterval(iv); const last = box.lastElementChild, el = last && (last.querySelector('.tk-ans') || last.querySelector('.msg')); done({ html, el }); };
        mod.run(text, box, (h, follow) => { d.chat.push({ who: 'bot', text: h, follow, t: now() }); Store.save(); html = h; if (follow) setFollow(follow); setTimeout(end, 30); }, opts);
        const iv = setInterval(() => { if (!mod.busy) setTimeout(end, 60); }, 400);
      });
      if (App.think && App.think.match(text)) return own(App.think, { quick: call });
      if (App.cook && App.cook.match(text)) { const stop = typing(); await sleep(reduced() ? 0 : 550); stop(); return own(App.cook); }
      const rb = Brain.reply(text);
      if (rb.think && App.Thinking) return thinkReply(rb);
      const r = tone(rb);
      const stop = typing();
      const wait = Math.max(call ? 600 : 800, Math.min(1600, 420 + String(r.text).replace(/<[^>]+>/g, '').length * 2.2)) + Math.random() * 250;
      await sleep(reduced() ? 150 : wait); stop();
      const row = addBot(r.text, r.acts || [], true, r.mood);
      if (r.after) r.after(); if (App.Awards) App.Awards.check();
      return { html: r.text, el: row.querySelector('.msg') };
    }
    renderAll();
    if (App.Usage) App.Usage.bar();
    const inp = $('#chatIn'), sendB = $('#chatF .send');
    /* أي حتة في الكبسولة بتفتح الكتابة، وزرار الإرسال مابيقفلش الكيبورد */
    $('.cmp .pill-in').addEventListener('click', e => { if (!e.target.closest('button')) inp.focus(); });
    sendB.addEventListener('pointerdown', e => e.preventDefault()); sendB.addEventListener('mousedown', e => e.preventDefault());
    inp.oninput = () => { sendB.disabled = !inp.value.trim(); };
    $('#chatF').onsubmit = e => { e.preventDefault(); const v = inp.value.trim(); if (!v) return; if (App.Usage && !App.Usage.can()) return App.Usage.block(); inp.value = ''; sendB.disabled = true; say(v); };
    const qb = $('#qkBtn'); if (qb) qb.onclick = () => { haptic(); App.think.quickSheet(t => say(t)); };
    /* المكالمة الصوتية: الرد بيتكتب ويتقري في نفس الوقت */
    const mic = $('#micBtn');
    if (mic) {
      const V = App.Voice, cmp = $('.cmp'), form = $('#chatF');
      const end = () => { form.hidden = false; $('#sugg').hidden = !!box.querySelector('.qgrid'); };
      mic.onclick = () => {
        haptic(); form.hidden = true; $('#sugg').hidden = true;
        const ui = V.mount(cmp, end);
        V.start(ui, async t => { const r = await say(t, true); if (r && V.on()) await V.speak(r.html, r.el); });
        if (!d.chat.some(m => m.who === 'bot' && /سؤال \d/.test(m.text))) setTimeout(() => { if (V.on() && !busy && !Q.length) { const row = addBot('أنا سامعك 🎙️ اسألني أي حاجة، أو قول <b>«اشرحلي سؤال 1»</b> وأقرالك سؤال من امتحان المحاسبة المتوقع، تحسبه إنت وأنا أصححلك خطوة خطوة.', [{ say: 'اشرحلي سؤال 1', label: 'اشرحلي سؤال 1' }], false); } }, 400);
      };
      if (App.voiceHint) { App.voiceHint = 0; mic.classList.add('hint'); toast('دوس على المايك 🎙️ وكلّم سند', 'info'); }
    }
    view.addEventListener('click', e => { const b = e.target.closest('[data-say]'); if (b) { e.preventDefault(); say(b.dataset.say); } });
    $('#clr').onclick = async () => { if (await confirmBox('تمسح المحادثة؟', { ok: 'امسح', danger: true })) { d.chat = []; d.chatCtx = null; Brain.ctx = null; if (App.Tutor) App.Tutor.reset(); Store.save(); renderAll(); } };
    if (App.pendingSay) { const t = App.pendingSay; App.pendingSay = null; setTimeout(() => say(t), 250); }
    if (d.chat.some(m => m.who === 'me')) App.chatDown(false);
  });

  /* ---------- «المخ»: ردود المحادثة ---------- */
  const Brain = {
    hello() { const d = D(); return 'أهلًا يا ' + esc(nick(d) || 'صاحبي') + '! أنا <b>' + esc(d.charName) + '</b> 👋<br>كلمني بالعامية زي ما بتكلم صاحبك: «امتحني 10 أسئلة»، «عايز أراجع»، «امتحان <اسم المادة> يوم 20»، «إيه أضعف حاجة عندي؟»، «سجل ملاحظة: …»، «احسب الوسط ل 3 5 7».' + (SUBJ.length ? '' : '<br>لسه مفيش مواد عندك، ضيف أول مادة ومحاضراتها من صفحة <b>المواد</b> 📚') + ''; },
    teach(tu) {
      const d = D(), c = tu.c, l = LESSONS[c.l], parts = E.tutorParts(tu);
      Brain.ctx = { last: (tu.kind === 'diff' ? tu.c2 : c).k, level: tu.kind === 'simpler' ? tu.level : 0, l: c.l };
      d.chatCtx = Brain.ctx; Store.save();
      const intro = {
        def: 'تمام، خليني أفهمك <b>' + esc(c.k) + '</b> 👇',
        why: 'سؤال في الجون! «ليه» دي اللي بتخليك تفهم مش تحفظ 👇',
        how: 'ماشي، نمشيها خطوة خطوة 👇',
        example: 'خد مثال يقرّبها 👇',
        mistake: 'دي الحتة اللي ناس كتير بتقع فيها، خلي بالك 👇',
        related: 'خلينا نربطها باللي حواليها 👇',
        diff: 'تعالى نحطهم جنب بعض: <b>' + esc(c.k) + '</b> و<b>' + esc(tu.c2 ? tu.c2.k : '') + '</b> 👇',
        simpler: tu.level >= 3 ? 'ولا يهمك خالص، كل واحد ليه طريقة. نجرب حاجة مختلفة 👇' : tu.level === 2 ? 'تمام، نفككها حتة حتة 👇' : 'ولا يهمك، أقولهالك أبسط 👇'
      }[tu.kind] || '';
      const body = parts.map(x => '<div class="tu"><b>' + esc(x.h) + '</b><div>' + esc(x.t) + '</div></div>').join('');
      const nStar = l ? questionsOf(l.s, l.id).filter(q => q.star).length : 0;
      const tail = l ? '<div class="note mt">من درس «' + esc(l.title) + '»' + (nStar ? ' — وعليه ' + nStar + ' أسئلة ⭐ متوقعة.' : '.') + '</div>' : '';
      const acts = [];
      if (l) { acts.push({ label: tu.level >= 3 ? 'اقرا الجزء ده في الدرس' : 'افتح الدرس', href: '#lesson/' + l.id + '?hl=' + encodeURIComponent(c.k) }); acts.push({ label: nStar ? '⭐ امتحني في المتوقع' : 'امتحني فيه', href: '#quiz?l=' + l.id + '&n=5' + (nStar >= 2 ? '&star=1' : '') + '&go=1' }); }
      const next = [];
      if (tu.kind !== 'why' && c.why) next.push('ليه؟');
      if (tu.kind !== 'how' && c.how) next.push('إزاي؟');
      if (tu.kind !== 'example' && c.ex) next.push('مثال');
      if (tu.kind !== 'mistake' && c.err) next.push('الغلطة المشهورة');
      next.push('مش فاهم');
      if ((c.rel || [])[0] && tu.kind !== 'diff') next.push('الفرق بين ' + c.k + ' و' + c.rel[0]);
      next.forEach(x => acts.push({ say: x }));
      const qs = Brain.relatedQs(c), bad = qs.filter(q => d.attempts.some(a => a.q === q.id && !a.ok) && !d.attempts.some(a => a.q === q.id && a.ok && a.t > Math.max(...d.attempts.filter(x => x.q === q.id && !x.ok).map(x => x.t)))).length;
      const mine = bad ? '<div class="tu mine"><b>💡 خد بالك</b><div>إنت غلطت قبل كده في ' + (bad === 1 ? 'سؤال' : bad + ' أسئلة') + ' عن «' + esc(c.k) + '». تعالى نثبّتها: قولّي «اديني سؤال عليها».</div></div>' : '';
      if (qs.length) acts.push({ say: 'اديني سؤال عليها' });
      (tu.also || []).slice(0, 2).forEach(x => acts.push({ say: 'اشرحلي ' + x.k }));
      const think = [['بفهم سؤالك', [{ def: 'عايز تعرف يعني إيه ' + c.k, why: 'عايز تعرف ليه', how: 'عايز تعرف إزاي', example: 'عايز مثال', mistake: 'عايز الغلطة المشهورة', related: 'عايز تربطها باللي حواليها', diff: 'الفرق بين ' + c.k + ' و' + (tu.c2 ? tu.c2.k : ''), simpler: 'عايزها أبسط' }[tu.kind] || c.k]],
        ['بدوّر في المنهج', l ? [S(l.s).name + ' · ' + l.title] : []], ['برتّب الشرح', parts.map(x => x.h).slice(0, 3)]];
      return { text: intro + body + mine + tail, acts, mood: tu.kind === 'simpler' ? 'nod' : 'happy', think };
    },
    /** الأسئلة اللي ليها علاقة بالمفهوم ده */
    relatedQs(c) {
      const names = [c.k].concat(c.alt || []).map(x => E.norm(x)).filter(x => x.length >= 3);
      const all = questionsOf(c.s).filter(q => q.type === 'mcq' || q.type === 'tf' || q.type === 'num' || q.type === 'fill');
      const hit = all.filter(q => { const t = E.norm(q.q + ' ' + (q.explain || '')); return names.some(n => t.includes(n)); });
      return hit.length ? hit : all.filter(q => q.l === c.l).slice(0, 0);
    },
    /** سؤال جوه الشات */
    askQ(c, avoid) {
      const pool = Brain.relatedQs(c).filter(q => q.id !== avoid && q.type !== 'fill');
      const q = pool[Math.floor(Math.random() * pool.length)];
      if (!q) return { text: 'معنديش سؤال جاهز على «' + esc(c.k) + '» بالظبط، بس فيه أسئلة على الدرس كله 👇', acts: [{ label: 'امتحني في الدرس', href: '#quiz?l=' + c.l + '&n=5&go=1' }] };
      Brain.ctx.pq = q.id; Brain.ctx.last = c.k; D().chatCtx = Brain.ctx; Store.save();
      const opts = q.type === 'tf' ? ['صح', 'خطأ'] : q.type === 'mcq' ? q.options : null;
      return { text: pick(['يلا نشوف 😏', 'سؤال سريع 👇', 'ركّز معايا 🎯']) + '<div class="tu"><b>' + (q.star ? '⭐ ' : '') + 'سؤال</b><div>' + esc(q.q) + '</div></div>' + (opts ? '' : '<div class="note">اكتب الرقم بس.</div>'), acts: (opts || []).map((o, i) => ({ say: 'إجابتي: ' + o, label: (q.type === 'mcq' ? 'أبجد'[i] + ') ' : '') + o })), mood: 'think' };
    },
    /** تصحيح إجابة السؤال اللي في الشات */
    answerQ(text) {
      const q = allQuestions().find(x => x.id === Brain.ctx.pq); if (!q) { Brain.ctx.pq = null; return null; }
      const t = String(text).replace(/^\s*(اجابتي|إجابتي)\s*[:：]?\s*/, '').trim(); if (!t) return null;
      let val = t;
      if (q.type === 'tf') { const n = E.norm(t); if (/^(صح|صحيح|ايوه|اه|true)/.test(n)) val = 0; else if (/^(غلط|خطا|لا|false)/.test(n)) val = 1; else return null; }
      else if (q.type === 'mcq') { const n = E.norm(t); let i = q.options.findIndex(o => E.norm(o) === n); if (i < 0) i = 'ابجد'.indexOf(n[0]) >= 0 && n.length <= 2 ? 'ابجد'.indexOf(n[0]) : -1; if (i < 0) i = q.options.findIndex(o => E.norm(o).includes(n) && n.length >= 3); if (i < 0) return null; val = i; }
      const res = E.grade(q, q.type === 'tf' ? val === 0 : val), d = D();
      if (S(q.s) && LESSONS[q.l]) d.attempts.push({ q: q.id, s: q.s, l: q.l, ok: !!res.ok, t: now() }); logDay({ q: 1, ok: res.ok ? 1 : 0 });
      Brain.ctx.pq = null; d.chatCtx = Brain.ctx; Store.save();
      const right = rightAnswer(q), c = CONCEPTS.find(x => x.k === Brain.ctx.last);
      const br = !res.ok && q.type === 'mcq' ? branches(q, val).find(b => b.mine) : null;
      return { text: (res.ok ? pick(['صح 👏 جامد!', 'برافو، مظبوط ✅', 'إيه الحلاوة دي 🔥 صح']) : 'لأ، الإجابة <b>' + esc(right) + '</b> 💙') + (q.explain ? '<div class="tu"><b>الشرح</b><div>' + esc(q.explain) + '</div></div>' : '') + (br ? '<div class="tu"><b>🔀 اختيارك كان يبقى صح</b><div>' + esc(br.t) + '</div></div>' : '') + (q.fix && !q.answer ? '<div class="tu"><b>✅ العبارة الصح</b><div>' + esc(q.fix) + '</div></div>' : ''), acts: (c ? [{ say: 'سؤال تاني عليها' }] : []).concat([{ say: 'امتحني 5 أسئلة' }]), mood: res.ok ? 'happy' : 'nod' };
    },
    /** أنا مين */
    who(t) {
      const F = App.fatma && App.fatma();
      if (F && /(بحبك|حبيبي|وحشتني|بتحبني|انا مين)/.test(t)) return { text: pick(['وأنا بحبك أكتر بكتير 🤍 ويلا بقى نذاكر عشان أفتخر بيكي قدام الناس 😌', 'إنتي أغلى حاجة عندي 🥹🤍 والبرنامج ده كله معمول عشانك', 'وإنتي وحشتيني أكتر 🤍 خلّصي حتة صغيرة وأنا معاكي']), acts: [{ say: 'ذاكرلي' }], mood: 'happy' };
      if (F && /(مين (عملك|عمل البرنامج|اخترعك)|انت مين|مين انت)/.test(t)) return { text: 'أنا <b>محمد</b> يا فطومة 🤍 بس النسخة الكرتون 😄 عملت البرنامج ده عشان أذاكر معاكي كل يوم حتى لو مش جنبك.', acts: [{ say: 'ذاكرلي' }, { say: 'امتحني 5 أسئلة' }], mood: 'happy' };
      if (F && /(تعبت|زهقت|مخنوقه|مش قادره|خايفه|قلقانه|مش هعرف)/.test(t)) return { text: pick(['ولا يهمك يا قمر 🤍 خدي 5 دقايق راحة واشربي حاجة سخنة، وبعدين نعمل حتة صغيرة خالص سوا. إنتي أقوى من كده بكتير.', 'أنا جنبك 🤍 مفيش حاجة صعبة عليكي. نبدأ بسؤال واحد بس؟', 'إنتي مذاكرة كويس والله، الخوف ده طبيعي قبل أي امتحان. يلا نراجع حاجة سهلة نفرح بيها 😌']), acts: [{ say: 'امتحني 5 أسئلة' }, { label: '⏱️ استراحة 5 دقايق', href: '#plan?tab=timer' }], mood: 'nod' };
      if (/(مين (عملك|صنعك|اخترعك|برمجك|طورك|عمل البرنامج|عامل البرنامج|صاحب البرنامج|ورا البرنامج)|انت مين|مين انت|اسمك ايه|انت ايه|عرفني بنفسك|انت (ai|ذكاء|شات|بوت|روبوت|انسان|حقيقي)|شات ?جي ?بي ?تي|chatgpt|كلود|claude|جيميناي|gemini|اتعملت ازاي|عملوك ازاي|بتشتغل ازاي)/.test(t))
        return { text: 'أنا <b>سَنَد</b> 🤖💙 مساعد المذاكرة بتاع مذاكِر.<br>اتعملت مخصوص عشان أذاكر معاك المنهج خطوة خطوة. أنا مش شات عام بيرد على أي حاجة، أنا متدرب على منهجك إنت بالذات: الملخصات والأسئلة المتوقعة وشرح الدكاترة.<br>اسألني في أي حاجة في المادة وأنا أفهمهالك 😉', acts: [{ say: 'ذاكرلي' }, { say: 'إيه أهم الأسئلة المتوقعة؟' }], mood: 'happy' };
      if (/(رقم محمد|اكلم محمد|اكلم مين|عايز اكلم|الدعم|مشكله في البرنامج|البرنامج فيه مشكله|اشتكي|واتس محمد)/.test(t))
        return { text: 'تقدر تكلّمنا على واتساب على طول، وبنرد على أي سؤال أو مشكلة.', acts: [{ label: 'كلّمنا على واتساب', href: self.Sub ? Sub.wa('السلام عليكم، عندي سؤال في مذاكِر:') : '#', wa: 1 }], mood: 'happy' };
      if (/(اشتراك|اشترك|كود التفعيل|كود تفعيل|انستا ?باي|البرنامج بكام|التطبيق بكام|ادفع ازاي|افتح الفصول|الفصول المقفوله)/.test(t) && self.Sub)
        return Sub.on() ? { text: Sub.vip() ? 'إنت على <b>الباقة الكاملة</b>، كل حاجة مفتوحة ليك.' : 'إنت على <b>باقة الدروس</b>. لو عايز المراجعات النهائية، تقدر ترقّي للباقة الكاملة.', acts: [{ label: 'اشتراكي', href: '#subscribe' }], mood: 'happy' } : { text: 'عندنا باقتين، بتدفع مرة واحدة للترم:<br><b>باقة الدروس ' + Sub.PRICE + ' جنيه:</b> كل دروس المواد بأسئلتها.<br><b>الباقة الكاملة ' + Sub.PRICE_VIP + ' جنيه:</b> الدروس والمراجعات النهائية.<br><br>حوّل فودافون كاش أو إنستا باي على <b dir="ltr">' + Sub.INSTAPAY + '</b>، وابعت السكرين واتساب على <b dir="ltr">' + Sub.WHATSAPP + '</b>، وهيوصلك كود التفعيل.', acts: [{ label: 'اشترك', href: '#subscribe' }], mood: 'happy' };
      if (/^(عامل ايه|ازيك|اخبارك|عامل اي|ازيك يا سند|انت كويس)/.test(t)) return { text: pick(['الحمد لله تمام 😄 وإنت عامل إيه؟ جاهز نذاكر حاجة؟', 'زي الفل طول ما إنت بتذاكر 😎 نبدأ بإيه؟', 'أنا كويس جدًا، وهبقى أحسن لو حلّينا 10 أسئلة سوا 😁']), acts: [{ say: 'ذاكرلي' }, { say: 'امتحني 5 أسئلة' }], mood: 'happy' };
      if (/(بحبك|حبيبي يا سند|انت جامد|انت حلو|انت عسل|شكرا يا سند)/.test(t)) return { text: pick(['وأنا كمان بحب أذاكر معاك 🥹💙', 'يا عم إنت اللي جامد، أنا بس بشاور 😄', 'تسلم 💙 يلا نكمّل عشان أفتخر بيك أكتر']), mood: 'happy' };
      if (/(نكته|نكتة|ضحكني|هزر)/.test(t)) return { text: pick(['مرة طالب ذاكر ليلة الامتحان بس… فالامتحان ذاكره هو 😂 يلا نذاكر بدري.', 'المضاعف قال للتسرب: من غيرك كنت هبقى لا نهائي 😅 (افهمها بعد الفصل التالت)', 'سألوا هرم ماسلو: مالك متوتر؟ قال: لسه ماحققتش ذاتي 😂']), acts: [{ say: 'ذاكرلي' }], mood: 'happy' };
      return null;
    },
    ctx: null,
    /** أوامر المذاكرة: ارسملي / ذاكرلي / المراجعة النهائية / أهم الأسئلة */
    study(si, p, text) {
      const T = E.norm(text), rich = SUBJ.filter(x => x.final && inFocus(x.id));
      const titleHit = l => E.tokenize(l.title).filter(w => w.length >= 4 && !/^(ال)?(فصل|درس|محاضره|اول|تاني|ثاني|تالت|ثالث|رابع|خامس|مقدمه|نهاييه|مراجعه)$/.test(w) && T.includes(w)).length;
      const bestOf = ls => ls.map(l => [titleHit(l), l]).filter(x => x[0]).sort((x, y) => y[0] - x[0]).map(x => x[1])[0];
      const byLesson = !p.subject && si.kind === 'teach' ? (bl => bl && S(bl.s))(bestOf([].concat(...rich.map(x => x.lessons.filter(l => l.id !== x.final))))) : null;
      const ce = !p.subject && !byLesson && curExamId() ? S(curExamId()) : null;
      const d = D(), s = (p.subject && S(p.subject)) || byLesson || ce || SUBJ.find(x => x.final) || SUBJ.find(x => questionsOf(x.id).length) || SUBJ[0];
      if (!s) return null;
      if (!p.subject && !byLesson && !ce && rich.length > 1 && si.kind !== 'draw') return { text: 'في أنهي مادة؟', acts: rich.map(x => ({ say: text.replace(/[؟?]\s*$/, '') + ' في ' + x.short, label: x.name })), mood: 'think' };
      if (si.kind === 'final') {
        if (!s.final) return null;
        return { text: 'يلا المراجعة النهائية بتاعة <b>' + esc(s.name) + '</b> 🏁<br>هنمشيها 5 خطوات: الملخص الشامل، الرسومات، ماراثون المتوقع ⭐، أسئلة الدكتور، وبعدين امتحان تجريبي. وأنا معاك في كل خطوة 💪', acts: [{ label: 'افتح المراجعة النهائية', href: '#final/' + s.id }, { label: '⭐ ماراثون المتوقع', href: '#marathon/' + s.id }], mood: 'happy' };
      }
      if (si.kind === 'draw') {
        const figs = self.Figs ? Figs.list() : []; if (!figs.length) return null;
        let f = figs.find(x => (x.k || []).concat([x.title]).some(k => T.includes(E.norm(k))));
        if (!f) { const c = E.findConcepts(CONCEPTS, text).find(x => x.fig); if (c) f = Figs.get(c.fig); }
        if (!f) return { text: 'عندي ' + figs.length + ' رسمة في المنهج. اختار واحدة أوريهالك، أو افتحهم كلهم:', acts: [{ label: 'كل الرسومات', href: '#subject/' + figs[0].sid + '?tab=figs' }].concat(figs.map(x => ({ say: 'ارسملي ' + x.title, label: x.title }))), mood: 'think' };
        return { text: 'اتفضل رسمة <b>' + esc(f.title) + '</b> 👇' + Figs.html(f.id, { noact: true }) + '<div class="note mt">عايز تثبتها؟ اتدرب عليها: هخبّي الأسماء وإنت تقولي كل جزء اسمه إيه.</div>', acts: [].concat(Figs.canPractice(f.id) ? [{ label: '✏️ اتدرب عليها', href: '#fig/' + f.id }] : [], [{ label: 'كل الرسومات', href: '#subject/' + f.sid + '?tab=figs' }]), mood: 'happy' };
      }
      if (si.kind === 'important') {
        const stars = questionsOf(s.id).filter(q => q.star); if (!stars.length) return null;
        if (p.intent === 'quiz') { const n = Math.min(p.count || 10, stars.length); return { text: 'يلا ' + n + ' سؤال من <b>المتوقع ⭐</b> في ' + esc(s.short) + '. كل سؤال هقولك هو هام ليه، ولو غلطت هفهمك الاختيارات التانية بتبقى صح إمتى.', acts: [{ label: 'ابدأ', href: '#quiz?s=' + s.id + '&star=1&n=' + n + '&go=1' }, { label: 'الماراثون كله', href: '#marathon/' + s.id }], mood: 'happy' }; }
        const must = (s.must || []).slice(0, 7);
        return { text: 'في <b>' + esc(s.name) + '</b> عندي <b>' + stars.length + ' سؤال ⭐ متوقع</b> من أسئلة الدكتور نفسها والنقط المتكررة.' + (must.length ? '<div class="tu"><b>🔑 حاجات حتمًا هتيجي</b><div>' + must.map(m => '• ' + esc(m.t)).join('<br>') + '</div></div>' : '') + '<div class="note mt">الماراثون بيمشيك عليهم كلهم على أجزاء، وبيحفظ إنت وصلت لفين.</div>', acts: [{ label: '⭐ ابدأ الماراثون', href: '#marathon/' + s.id }, { label: '10 أسئلة متوقعة', href: '#quiz?s=' + s.id + '&star=1&n=10&go=1' }].concat(s.final ? [{ label: 'إزاي أحل كل نوع سؤال', href: '#final/' + s.id + '?at=how' }] : []), mood: 'happy' };
      }
      if (si.kind === 'teach') {
        const ls = s.lessons.filter(l => l.id !== s.final && l.summary && /^##\s/m.test(l.summary)); if (!ls.length) return null;
        const ordOf = l => { const x = E.studyIntent('ذاكرلي ' + l.title); return x ? x.ord : null; };
        let l = si.ord != null ? ls.find(x => ordOf(x) === si.ord) : null;
        if (!l) l = bestOf(ls);
        const named = !!l;
        if (!l) l = ls.find(x => !d.lessonsDone[x.id] && !(d.teach || {})[x.id + ':done']) || ls[0];
        const st = (d.teach || {})[l.id];
        return { text: (named ? 'يلا نذاكر' : 'نبدأ بـ') + ' <b>«' + esc(l.title) + '»</b> سوا 🎓<br>هشرحهولك حتة حتة، وبعد كل جزء هسألك سؤال أتأكد إنك فهمت. لو حاجة وقفت معاك دوس «مش فاهم» وأبسطهالك.' + (st && st.i ? '<br><span class="note">إنت كنت واصل للجزء ' + (st.i + 1) + '، هنكمّل منه.</span>' : ''), acts: [{ label: st && st.i ? 'كمّل' : 'ابدأ', href: '#teach/' + l.id }].concat(App.Board && App.Board.has(l.id) ? [{ label: '🎬 شرح على البورد', href: '#board/' + l.id }] : [], [{ label: 'اقرا الملخص', href: '#lesson/' + l.id }]).concat(named ? [] : ls.filter(x => x !== l).slice(0, 8).map(x => ({ say: 'ذاكرلي ' + x.title, label: x.title }))), mood: 'happy' };
      }
      return null;
    },
    reply(text) {
      /* «اديني سؤال في القانون» = امتحني */
      text = String(text).replace(/^\s*(اديني|إديني|هات|هاتلي|عايز|عاوز|ابعتلي)\s+(سؤال|اسئله|أسئلة|اسئلة|كام سؤال)(\s+(في|ف))?\s*/, 'امتحني في ');
      const p = E.parseIntent(text), d = D(), s = p.subject ? S(p.subject) : null;
      if (!Brain.ctx || Brain.ctxP !== Store.current) { Brain.ctx = Object.assign({}, d.chatCtx || {}); Brain.ctxP = Store.current; }
      const nt = E.norm(text);
      if (Brain.ctx.pq && (/^(اجابتي|إجابتي)/.test(nt) || nt.split(' ').length <= 4)) { const a = Brain.answerQ(text); if (a) return a; }
      const me = Brain.who(nt); if (me) return me;
      /* «كلمات الفخ» / «المقالي مرتب» في التسويق ← أول المراجعة النهائية (باقة 200) */
      if (/(كلمات الفخ|الفخاخ|فخاخ|المقالي مرتب|ترتيب المقالي|المقالي بالاحتمال)/.test(nt) && (p.subject === 'mkt' || (!p.subject && focusId() === 'mkt')) && S('mkt')) {
        if (self.Sub && !Sub.vip() && App.finalsLock) { const fl = App.finalsLock('المراجعة النهائية'); if (fl) return fl; }
        return { text: 'في أول <b>المراجعة النهائية</b> للتسويق هتلاقي حاجتين:<br>🪤 <b>كلمات الفخ في الصح والخطأ:</b> فقط ووحده ودائمًا غالبًا غلط، والكلمة المتقلوبة (الكبير/الصغير، يسبق/يلي، البائع/المستهلك).<br>✍️ <b>المقالي مرتب بالاحتمال:</b> الاتصال، والبيعي والتسويقي، ومراحل التطور، ودورة حياة المنتج في الأول، وكل واحد معاه طريقة تحفظه بسرعة.',
          acts: [{ label: '📖 افتح المراجعة النهائية', href: '#lesson/mk9?go=read' }, { label: '📜 امتحان 2022', href: 'try/mkt-2022.html' }, { say: 'امتحني في التسويق', label: '🎯 امتحني' }], mood: 'happy' };
      }
      /* الإحصاء: ورقة القوانين (برشام) بتتقلب، انتظام وانتساب */
      if (/(برشام|ورق[ةه] (ال)?قوانين|كروت (ال)?قوانين|كل (ال)?قوانين)/.test(nt) && (p.subject === 'stat' || (!p.subject && focusId() === 'stat') || /احصا/.test(nt)) && S('stat')) {
        return { text: '<b>ورقة قوانين الإحصاء (برشام)</b> 🃏<br>كل قانون كارت: دوس على اسمه يتقلب ويوريك القانون. فيها انتظام (د. همت) وانتساب (د. أمل)، والقوانين اللي بتختلف بينكم متعلّم عليها.',
          acts: [{ label: '🃏 افتح البرشام', href: 'try/stat-laws.html' }], mood: 'happy' };
      }
      /* الإحصاء (انتظام): بنك النظري 118 سؤال (الفصل الأول كله + نظري الامتحانات اللي فاتت) */
      if (/(بنك (ال)?نظري|اسئل[ةه] (ال)?نظري|(ال)?نظري كله|امتحني (في )?(ال)?نظري|حفظ (ال)?نظري)/.test(nt) && (p.subject === 'stat' || (!p.subject && focusId() === 'stat') || /احصا/.test(nt)) && S('stat') && Store.data.track !== 'ext') {
        if (self.Sub && !Sub.vip() && App.finalsLock) { const fl = App.finalsLock('بنك النظري'); if (fl) return fl; }
        return { text: '<b>بنك النظري · انتظام</b> 🧠<br>118 سؤال: الفصل الأول كله من المحاضرة (اللي المقالي جاي منه) + نظري امتحانات 2022 و2025 و2026 من غير تكرار. كل سؤال بسبب إجابته.',
          acts: [{ label: '🧠 افتح بنك النظري', href: 'try/stat-past.html?y=' + encodeURIComponent('النظري') }, { label: '📖 ملخص الفصل الأول', href: '#lesson/st1?go=read' }], mood: 'happy' };
      }
      /* الإحصاء: الامتحانات الحقيقية اللي فاتت (2026، 2025، 2023، 2022) بالحل، والملغي من منهجك متشال (باقة 200) */
      if (/((امتحان|نماذج|نموذج).{0,24}(سابق|قديم|السنين|اللي فات|2022|2023|2025|2026)|السنين اللي فاتت|سنوات سابق)/.test(nt) && (p.subject === 'stat' || (!p.subject && focusId() === 'stat') || /احصا/.test(nt)) && S('stat')) {
        if (self.Sub && !Sub.vip() && App.finalsLock) { const fl = App.finalsLock('الامتحانات السابقة'); if (fl) return fl; }
        return { text: '<b>امتحانات الإحصاء الحقيقية بالحل</b> 📜<br>يناير <b>2026</b> (كان موحد للانتظام والانتساب) و<b>2025</b> و<b>2023</b> و<b>2022</b>، مكتوبين من الورق بنفس الأرقام. حل وهتتصحح فورًا، ولو غلطت هتلاقي طريقة الحل خطوة خطوة.<br>🚫 الأسئلة الملغية من منهجك (' + (Store.data.track === 'ext' ? 'انتساب' : 'انتظام') + ') متشالة لوحدها.',
          acts: [{ label: '📜 افتح الامتحانات السابقة', href: 'try/stat-past.html' }], mood: 'happy' };
      }
      /* الإحصاء (انتظام): سَنَد بيقول المقالي المتوقع بس (باقة 200) */
      if (/(المقالي المتوقع|مقالي متوقع|المقالي|مقالي|الامتحان المتوقع|امتحان متوقع|فائق التوقع|المتوقع)/.test(nt) && (p.subject === 'stat' || (!p.subject && focusId() === 'stat')) && S('stat') && Store.data.track !== 'ext') {
        if (self.Sub && !Sub.vip() && App.finalsLock) { const fl = App.finalsLock('الامتحان المتوقع'); if (fl) return fl; }
        return { text: '<b>المقالي المتوقع في الإحصاء (انتظام) ✍️ 10 درجات على الفصل الأول النظري:</b><br>1️⃣ <b>مستويات قياس البيانات الأربعة</b> (اسمي، رتبة، فترة، نسبة) مع مثال لكل مستوى والفرق بينهم. <b>الأقوى توقعًا.</b><br>2️⃣ <b>تعريف علم الإحصاء</b> + الفرق بين <b>الإحصاء الوصفي والاستدلالي</b> بمثال.<br>3️⃣ <b>أنواع البيانات الإحصائية</b>: وصفية (نوعية) وكمية (متقطعة ومتصلة) بأمثلة.<br>4️⃣ <b>المسح الشامل والمسح بالعينة</b> وأسباب اللجوء للعينة.<br>5️⃣ <b>مصادر البيانات</b> (أولية وثانوية وإلكترونية) و<b>طرق جمع البيانات</b>.<br>💡 احفظ الخلاصة: اسمي (تسمية) ← رتبة (+ ترتيب) ← فترة (+ فروق متساوية) ← نسبة (+ صفر حقيقي). والإجابات كاملة في درس المحاضرة الأولى.',
          acts: [{ label: '📖 المحاضرة الأولى', href: '#lesson/st1?go=read' }, { say: 'امتحني في الإحصاء', label: '🎯 امتحني' }], mood: 'happy' };
      }
      /* الامتحان المتوقع (100 سؤال) وبنك الأسئلة في التسويق (باقة 200) */
      if (/(الامتحان المتوقع|امتحان متوقع|المتوقع|بنك (ال)?اسيله|بنك (ال)?اسئله|مراجعه نهائيه|100 سؤال)/.test(nt) && (p.subject === 'mkt' || (!p.subject && focusId() === 'mkt')) && S('mkt')) {
        if (self.Sub && !Sub.vip() && App.finalsLock) { const fl = App.finalsLock('الامتحان المتوقع'); if (fl) return fl; }
        return { text: 'عندك في التسويق امتحانين جداد، كل واحد 50 صح وخطأ + 50 اختيار، وكل سؤال بيتصحح أول ما تختار ومعاه سببه:<br>🏁 <b>الامتحان المتوقع:</b> أهم أسئلة امتحانات الدكتور 2022 و2023 من غير تكرار.<br>📝 <b>بنك الأسئلة:</b> مراجعة نهائية على المنهج كله بالشرح.<br>ولو عايز شكل الورقة بالمقالي (50 + 30 + رسم ومقارنة) افتح <b>المتوقع 2027</b>.',
          acts: [{ label: '🏁 الامتحان المتوقع', href: 'try/mkt-exp100.html' }, { label: '📝 بنك الأسئلة', href: 'try/mkt-bank100.html' }, { label: '🎯 المتوقع 2027 بالمقالي', href: 'try/mkt-2027.html' }, { label: '📣 غرفة التسويق', href: 'try/mkt-hub.html' }], mood: 'happy' };
      }
      if (/^(انت|إنت|هو انت) (بتعرف|تعرف|عارف) (كل|اي) حاجه/.test(nt)) return { text: 'لأ 🙂 أنا مش شات عام بيعرف كل حاجة. أنا متدرب على منهجك بس: الملخصات والأسئلة والامتحانات. ولو سألتني في حاجة مش متأكد منها، هقولك بصراحة إني مش متأكد بدل ما أقولك حاجة غلط.', mood: 'nod' };
      if (/^(تصبح|تصبحي|تصبحوا) (علي|على) خير|^(باي|بايباي|باي باي|مع السلامه|سلام|اشوفك بكره|نتكلم بكره)( يا سند)?$/.test(nt)) return { text: 'وإنت من أهله 🤍 نام كويس، والمخ بيثبّت اللي ذاكرته وإنت نايم. بكرة نكمّل.', mood: 'happy' };
      /* التخصيص: سؤال محتوى في مادة غير مادة الامتحان الجاي ← رد أمين بالميعاد، ومفاهيم مادة الامتحان بس في البحث */
      const F = focusId(), FC = F ? CONCEPTS.filter(c => sOfC(c) === F || !sOfC(c)) : CONCEPTS, FS = F ? SUBJ.filter(x => x.id === F || x.custom) : SUBJ;
      if (F) {
        const TOOL = ['add_exam', 'next_exam', 'progress', 'plan', 'pomodoro', 'break', 'note', 'add_card', 'greet', 'thanks', 'help', 'tired', 'calc', 'weak'];
        let off = p.subject && p.subject !== F && S(p.subject) && !S(p.subject).custom && !TOOL.includes(p.intent) ? p.subject : null;
        /* اسم مفهوم من مادة تانية مكتوب بالحرف وأطول بوضوح من أي حاجة من مادة الامتحان (زي «الشراء لأجل البيع» وقت التسويق) */
        const tq0 = E.norm(text), mlen = c => Math.max(0, ...[c.k].concat(c.alt || []).map(a => E.norm(a)).filter(a => a && tq0.includes(a)).map(a => a.length));
        /* السؤال بيذكر مادة الامتحان بالاسم، أو فيه مفهوم واضح منها (حتى لو نفس الموضوع موجود في مادة تانية زي «شركات الأشخاص») ← مادة الامتحان أولى */
        const fm = Math.max(0, ...E.findConcepts(FC, text).map(mlen)), fName = S(F) && [S(F).short, S(F).name].some(x => x && tq0.includes(E.norm(x).replace(/^ال/, '')));
        const oc = E.findConcepts(CONCEPTS, text).filter(c => !c.auto && sOfC(c) && sOfC(c) !== F).map(c => [mlen(c), c]).sort((a, b) => b[0] - a[0])[0], ocStrong = !!oc && oc[0] >= 8 && oc[0] >= fm + 4;
        /* «البيع» لوحدها بتخلي المادة «تسويق»، بس «الشراء لأجل البيع» مفهوم قانون مكتوب بالحرف ← القانون */
        const mineFirst = fName || (fm >= 6 && !ocStrong) || (p.subject === F && !ocStrong);
        if (mineFirst) off = null;
        if (!off && !mineFirst && !TOOL.includes(p.intent) && ocStrong) off = sOfC(oc[1]);
        /* مفيش ولا مفهوم من مادة الامتحان في الكلام، وفيه مفهوم واضح من مادة تانية ← ده سؤال في المادة التانية */
        if (!off && !mineFirst && !TOOL.includes(p.intent) && !E.findConcepts(FC, text).some(c => E.bare(c.k).trim().length >= 4)) {
          const tq = E.norm(text), any = !E.tutor(FC, tq, {}) && E.tutor(CONCEPTS, tq, {});
          if (any && any.c && !any.c.auto && sOfC(any.c) && sOfC(any.c) !== F && E.bare(any.c.k).trim().length >= 5) off = sOfC(any.c);
          if (!off) { const fa = E.findConcepts(CONCEPTS, text).map(c => [mlen(c), c]).filter(x => sOfC(x[1]) && sOfC(x[1]) !== F && x[0] >= 5).sort((a, b) => b[0] - a[0])[0]; if (fa) off = sOfC(fa[1]); }
        }
        if (off) return offFocus(off);
      }
      const lastC = Brain.ctx.last && CONCEPTS.find(x => x.k === Brain.ctx.last);
      if (lastC && /(س[ؤو]ال (عليها|عليه|علي ده|علي دي|على ده|على دي|تاني|كمان)|امتحني (فيها|فيه)|اختبرني (فيها|فيه)|اديني س[ؤو]ال)/.test(nt) && !E.findConcepts(CONCEPTS, text).length) return Brain.askQ(lastC, Brain.ctx.pq);
      if (lastC && /^(تاني|كمان|زياده|كمل|وبعدين|طب وبعدين)$/.test(nt)) { const kinds = ['example', 'mistake', 'why', 'how'].filter(k => ({ example: lastC.ex, mistake: lastC.err, why: lastC.why, how: lastC.how })[k]); const k = kinds[(Brain.ctx.n = (Brain.ctx.n || 0) + 1) % Math.max(1, kinds.length)]; if (k) return Brain.teach({ kind: k, c: lastC, level: 0 }); return Brain.askQ(lastC); }
      const si = E.studyIntent(text);
      /* «اشرحلي فصل الشريك» سؤال عن مفهوم، مش «اشرحلي الفصل» */
      if (si && !(si.kind === 'teach' && si.ord == null && E.findConcepts(FC, text).some(c => E.bare(c.k).length > 5))) { const r0 = Brain.study(si, p, text); if (r0) return r0; }
      let tt = E.norm(text); SUBJ.forEach(x => (x.rewrite || []).forEach(([from, to]) => from.forEach(ph => { tt = tt.split(E.norm(ph)).join(E.norm(to)); })));
      /* «صور الجزاء» / «اذكر خصائص…» / «خطوات…»: الرد بالقسم كله من الملخص مش بتعريف واحد */
      const lm = nt.match(/^(?:اذكر|عدد|عددلي|قولي|ايه|ما هي|اي|هي ايه)?\s*(?:هي\s+)?(انواع|صور|خصائص|خصايص|مراحل|عناصر|خطوات|وظائف|وظايف|اهداف|مكونات|شروط|مصادر|طرق|اشكال|مستويات|فروع|مميزات|عيوب|اسباب|الاسباب|اركان|الاركان|نتايج|نتائج|اثار|الاثار|حالات)\s+\S/);
      /* «أشكال الشركات التجارية» مكتوبة بالحرف كمفهوم: رد المفهوم، مش أقرب قسم في الملخص */
      const qn = nt.replace(/[؟?!.]/g, '').trim(), exactC = lm && FC.some(c => c.alt && !c.auto && [c.k].concat(c.alt).some(a => E.norm(a) === qn));
      if (lm && !exactC) { const topic = nt.slice(nt.indexOf(lm[1]) + lm[1].length).split(' ').map(w => w.replace(/^(وال|بال|لل|ال)/, '').replace(/(ات|ه|ها)$/, '')).filter(w => w.length > 2); let best = null; FS.forEach(x => x.lessons.forEach(l => { if (!l.summary) return; const r = E.bestSection(l.summary, text); if (!r) return; const h = E.norm(r.head); if (!topic.length || !topic.every(w => h.includes(w))) return; const sc = r.sc + (h.includes(lm[1]) ? 3 : 0); if (!best || sc > best.sc) best = { r, l, sc }; })); if (best) return { text: '<b>' + esc(best.r.head) + '</b> (من «' + esc(best.l.title) + '»):<br>' + esc(best.r.text).replace(/\n/g, '<br>') + (best.r.more ? '<br><small>…والباقي في الدرس 👇</small>' : ''), acts: [{ label: 'افتح الدرس', href: '#lesson/' + best.l.id + '?hl=' + encodeURIComponent(text) }, { label: 'امتحني فيه', href: '#quiz?l=' + best.l.id }], mood: 'happy' }; }
      const tu = E.tutor(FC, tt, Object.assign({}, Brain.ctx, { prefer: curExamId() }));
      /* سؤال شرح عن حاجة في درس مقفول ← قوله فين ومتعملش «جدول مذاكرة» بالغلط */
      if (!tu && /^(يعني|اشرح|اشرحلي|فهمني|ايه هو|ايه هي|ايه هوا|ما هو|ما هي|عرف|تعريف|الفرق|ايه الفرق|ايه معني|معني)/.test(nt)) { const LC = [].concat(...FS.map(x => (x.lockedConcepts || []).map(c => Object.assign({ s: x.id }, c)))), lc = E.fuzzyConcepts(LC, text)[0] || E.findConcepts(LC, text)[0]; if (lc && OUT(lc)) return OUT(lc); if (lc && LESSONS[lc.l] && !LESSONS[lc.l].summary) { const ll = LESSONS[lc.l]; return { text: '«<b>' + esc(lc.k) + '</b>» موجودة في درس «' + esc(ll.title) + '»، والدرس ده للمشتركين 🔒<br>اشترك مرة واحدة للترم كله وأنا أشرحهالك بالتفصيل، وعلى البورد كمان.', acts: [{ label: '⭐ اشترك', href: '#subscribe' }, { label: 'شوف الدرس', href: '#lesson/' + lc.l }], mood: 'think' }; } }
      const soft = ['summary', 'unknown', 'open_subject', 'open'], hard = soft.concat(['tired', 'practice', 'calc', 'help']);
      const askDef = /^(يعني|اشرح|اشرحلي|فهمني|ايه هو|ايه هي|ما هو|ما هي|عرف|تعريف|ايه الفرق|الفرق بين|ايه معني|معني)\s/.test(nt);
      /* سؤال فيه مفهوم واضح بالاسم (زي «لو الشريك مات الشركة بتعمل ايه»): الشرح أولى من «أقدر أعمل إيه» */
      const named = tu && tu.c && E.bare(tu.c.k).trim().length >= 8 && p.intent === 'help' && nt.split(' ').length >= 4;
      if (tu && (named || askDef || soft.includes(p.intent) || (tu.strong && hard.includes(p.intent) && !(p.intent === 'calc' && (p.numbers || []).length >= 2)))) return Brain.teach(tu);
      const sname = s ? s.name : '';
      switch (p.intent) {
        case 'greet': return { text: greeting() + ' يا ' + esc(nick(d) || 'صاحبي') + '! ' + homeBubble(), mood: 'happy' };
        case 'thanks': return { text: ['العفو يا معلم 😄', 'تحت أمرك دايمًا', 'ولا يهمك، كمّل وأنا معاك'][Math.floor(Math.random() * 3)], mood: 'happy' };
        case 'help': return { text: 'أقدر:<br>• أمتحنك: «امتحني 10 أسئلة» أو «امتحني <اسم المادة>»<br>• أراجع معاك بطاقات: «عايز أراجع»<br>• أسجل امتحان: «امتحان <اسم المادة> يوم السبت الساعة 1:15»<br>• أقولك تذاكر إيه: «أذاكر إيه النهارده؟»<br>• أذاكرلك درس حتة حتة: «ذاكرلي الفصل الأول»<br>• أوريك أي رسمة: «ارسملي هرم ماسلو»<br>• أقولك المتوقع: «إيه أهم الأسئلة؟»<br>• أعملك مراجعة ليلة الامتحان: «مراجعة نهائية»<br>• أقسملك خطة: «قسملي خطة»<br>• أفهمك أي حاجة: «يعني إيه …»، «ليه؟»، «الفرق بين … و…»<br>• أطلعلك نقط ضعفك: «أنا ضعيف في إيه؟»<br>• أدوّر في محاضراتك وبطاقاتك: «يعني إيه …»<br>• أحسب: «احسب الوسط ل 5 7 9»، «الانحراف ل 2 4 6»<br>• أشغل مؤقت: «بومودورو 25 دقيقة»<br>• أسجل ملاحظة: «سجل ملاحظة: …»<br>• أضيف بطاقة: «ضيف بطاقة: السؤال = الإجابة»' };
        case 'tired': return { text: 'حاسس بيك 🤍 المذاكرة تقيلة ساعات. خد بريك 5 دقايق، اشرب مية، وارجع نعمل حاجة صغيرة: 10 بطاقات بس. الخطوات الصغيرة بتكسب.', acts: [{ label: 'بريك 5 دقايق', href: '#plan?tab=timer&brk=5' }, { label: '10 بطاقات', href: '#review?n=10' }], mood: 'nod' };
        case 'add_exam': {
          if (!p.subject) return { text: 'تمام، بس امتحان أنهي مادة؟ قول مثلًا «امتحان ' + esc(SUBJ[0] ? SUBJ[0].short : '<اسم المادة>') + ' ' + esc(p.dateSpan || 'يوم 20') + '».' + (SUBJ.length ? '' : ' (ضيف المادة الأول من صفحة المواد)'), mood: 'think' };
          const ex = { id: E.uid('e'), subject: p.subject, date: E.ymd(p.date), time: p.time || '', kind: p.kind || 'امتحان', note: '' };
          d.exams.push(ex); Store.save();
          const left = E.daysBetween(new Date(), p.date);
          return { text: 'سجلت <b>' + esc(ex.kind + ' ' + sname) + '</b> ' + esc(E.prettyDate(p.date)) + (p.time ? ' الساعة ' + esc(p.time) : '') + ' ✅<br>' + (left > 1 ? 'فاضل ' + left + ' يوم، ووزعتلك الدروس اللي لسه على الأيام دي.' : left === 1 ? 'ده بكرة! يلا مراجعة شاملة.' : 'ده النهارده! بالتوفيق 💪'), acts: [{ label: 'شوف الخطة', href: '#plan' }, { label: 'ذاكر ' + s.short, href: '#subject/' + s.id }, { say: 'قسملي الخطة', label: 'قسملي الخطة هنا' }], mood: 'happy' };
        }
        case 'next_exam': {
          const ex = upcomingExams();
          if (!ex.length) return { text: 'مفيش امتحانات متسجلة. قولّي مثلًا «امتحان ' + esc(SUBJ[0] ? SUBJ[0].short : '<اسم المادة>') + ' يوم الاتنين» وأنا أسجله وأعملك خطة.', acts: [{ label: 'ضيف امتحان', href: '#plan?tab=exams' }] };
          return { text: 'امتحاناتك الجاية:<br>' + ex.slice(0, 5).map(e => '• <b>' + esc((e.kind || 'امتحان') + ' ' + S(e.subject).short) + '</b> ' + esc(E.prettyDate(e.date)) + (e.time ? ' ' + esc(e.time) : '') + ' (' + esc(E.inDaysText(E.daysBetween(new Date(), new Date(e.date)))) + ')').join('<br>'), acts: [{ label: 'الخطة', href: '#plan' }] };
        }
        case 'weak': {
          const w = E.weakness(d.attempts.filter(a => !p.subject || a.s === p.subject).map(a => ({ subject: a.s, lesson: a.l, ok: a.ok, t: a.t })), { min: 2 }).slice(0, 4);
          if (!w.length) return { text: 'لسه معنديش بيانات كفاية' + (s ? ' في ' + esc(s.short) : '') + '. حل امتحان صغير الأول وأنا أقولك بتغلط فين بالظبط.', acts: [{ label: 'امتحان 10 أسئلة', href: '#quiz?n=10' + (s ? '&s=' + s.id : '') }], mood: 'think' };
          return { text: 'دي أكتر حاجات محتاج تركز عليها:<br>' + w.map(x => { const l = LESSONS[x.lesson]; return '• <b>' + esc(l ? l.title : x.lesson) + '</b> (' + esc(S(x.subject).short) + ') — صح ' + x.ok + ' من ' + x.n; }).join('<br>'), acts: [{ label: 'امتحني في أضعفهم', href: '#quiz?l=' + w[0].lesson + '&n=10' }, { label: 'اقرا الدرس', href: '#lesson/' + w[0].lesson }], mood: 'think' };
        }
        case 'progress': {
          const st = streakNow(), mins = Object.values(d.days).reduce((a, x) => a + (x.min || 0), 0), q = d.attempts.length, ok = d.attempts.filter(a => a.ok).length;
          return { text: 'إنجازك لحد دلوقتي:<br>• سلسلة <b>' + st + '</b> يوم 🔥<br>• <b>' + mins + '</b> دقيقة مذاكرة<br>• <b>' + q + '</b> سؤال (صح ' + (q ? Math.round(ok / q * 100) : 0) + '%)<br>' + SUBJ.map(x => '• ' + esc(x.short) + ': ' + Math.round(subjectProgress(x.id) * 100) + '%').join('<br>'), acts: [{ label: 'التفاصيل', href: '#stats' }], mood: 'happy' };
        }
        case 'plan': {
          const items = (plan()[today()] || []), due = dueCards().length;
          const exs = upcomingExams(), wantsPlan = /(خطه|قسم|جدول|وزع|نظم|رتب)/.test(p.text);
          if (!exs.length && SUBJ.length && wantsPlan) { const s1 = s || SUBJ.find(x => x.final) || SUBJ[0]; return { text: 'عشان أقسملك خطة مظبوطة محتاج أعرف <b>امتحان ' + esc(s1.short) + ' إمتى؟</b> اختار من تحت أو اكتبلي التاريخ («امتحان ' + esc(s1.short) + ' يوم 25»).', acts: ['بكره', 'بعد 3 ايام', 'بعد اسبوع', 'بعد اسبوعين'].map(x => ({ say: 'امتحان ' + s1.short + ' ' + x, label: x.replace('ايام', 'أيام').replace('اسبوع', 'أسبوع') })), mood: 'think' }; }
          if (exs.length && wantsPlan) {
            const P = plan(), days = Object.keys(P).sort().filter(k => k >= today()).slice(0, 14);
            if (days.length) return { text: 'دي خطتك لحد الامتحان (' + (d.settings.perDay || 3) + ' دروس في اليوم بالكتير):' + days.map(k => '<div class="tu"><b>' + esc(k === today() ? 'النهارده' : E.prettyDate(k)) + '</b><div>' + P[k].map(it => it.type === 'lesson' ? '• ' + esc(LESSONS[it.lesson].title) : '• 🏁 مراجعة شاملة وامتحان تجريبي ' + esc(S(it.subject).short)).join('<br>') + '</div></div>').join('') + '<div class="note mt">كل يوم ابدأ بالبطاقات المستحقة، وبعدين «ذاكرلي» الدرس، وبعدين 10 أسئلة عليه.</div>', acts: [{ label: 'افتح الجدول', href: '#plan' }].concat(items[0] && items[0].type === 'lesson' ? [{ label: 'ابدأ درس النهارده', href: '#teach/' + items[0].lesson }] : []), mood: 'happy' };
          }
          if (!items.length && !due) return { text: 'مفيش حاجة متجدولة النهارده. ' + (upcomingExams().length ? 'إنت ماشي كويس على الخطة 👌 اختار درس تقويه.' : 'سجل مواعيد امتحاناتك («امتحان الاقتصاد يوم 25») وأنا أوزعلك الدروس.'), acts: [{ label: 'ضيف امتحان', href: '#plan?tab=exams' }, { label: 'المواد', href: '#subjects' }] };
          return { text: 'خطة النهارده:<br>' + (due ? '• راجع <b>' + due + '</b> بطاقة مستحقة<br>' : '') + items.map(it => it.type === 'lesson' ? '• ' + esc(LESSONS[it.lesson].title) + ' (' + esc(S(it.subject).short) + ')' : '• مراجعة شاملة + امتحان تجريبي ' + esc(S(it.subject).short)).join('<br>'), acts: [due ? { label: 'ابدأ بالبطاقات', href: '#review' } : null, items[0] && items[0].type === 'lesson' ? { label: 'افتح أول درس', href: '#lesson/' + items[0].lesson } : null].filter(Boolean) };
        }
        case 'pomodoro': return { text: 'يلا جلسة تركيز ' + (p.minutes || d.settings.pomo) + ' دقيقة' + (s ? ' في ' + esc(s.short) : '') + ' ⏱️ اقفل النوتيفيكيشنز وحط الموبايل بعيد.', acts: [{ label: 'ابدأ المؤقت', href: '#plan?tab=timer&min=' + (p.minutes || d.settings.pomo) + (s ? '&s=' + s.id : '') + '&auto=1' }], mood: 'nod' };
        case 'break': return { text: 'استاهل بريك ☕ ' + (p.minutes || 5) + ' دقايق وراجع.', acts: [{ label: 'مؤقت البريك', href: '#plan?tab=timer&brk=' + (p.minutes || 5) + '&auto=1' }] };
        case 'quiz': {
          const n = Math.min(p.count || d.settings.quizCount || 10, 40), s = (p.subject && S(p.subject)) || (F && S(F));
          return { text: 'جاهز؟ ' + n + ' سؤال' + (s ? ' في <b>' + esc(s.name) + '</b>' : ' من كل المواد') + '. هركز على الحاجات اللي بتغلط فيها 😉', acts: [{ label: 'ابدأ', href: '#quiz?n=' + n + (s ? '&s=' + s.id : '') + '&go=1' }, { label: 'امتحان بوقت', href: '#quiz?n=' + n + (s ? '&s=' + s.id : '') + '&mode=exam&go=1' }], mood: 'happy' };
        }
        case 'review': {
          const due = dueCards(p.subject).length, nw = newCards(p.subject).length;
          return { text: due ? 'عندك <b>' + due + '</b> بطاقة مستحقة' + (s ? ' في ' + esc(s.short) : '') + '. يلا بينا!' : 'مفيش مستحق' + (s ? ' في ' + esc(s.short) : '') + ' دلوقتي 👌 ' + (nw ? 'فيه ' + nw + ' بطاقة جديدة لو عايز تبدأ فيهم.' : ''), acts: [{ label: due ? 'ابدأ المراجعة' : 'بطاقات جديدة', href: '#review' + (s ? '/' + s.id : '') + (due ? '' : '?mode=new') + (p.count ? (due ? '?' : '&') + 'n=' + p.count : '') }] };
        }
        case 'practice': {
          const qn = questionsOf(p.subject).length;
          if (!SUBJ.length) return { text: 'لسه مفيش مواد. ضيف مادة ومحاضراتها وأسئلة عليها، وبعدين نتمرن 💪', acts: [{ label: 'المواد', href: '#subjects' }] };
          return { text: qn ? 'يلا نتمرن' + (s ? ' في <b>' + esc(s.name) + '</b>' : '') + ' (' + qn + ' سؤال).' : 'لسه مفيش أسئلة' + (s ? ' في ' + esc(s.short) : '') + '. ضيف أسئلة من صفحة المادة ← الأسئلة، أو من جوه المحاضرة.', acts: qn ? [{ label: 'ابدأ', href: '#quiz?n=10' + (s ? '&s=' + s.id : '') + '&go=1' }] : [{ label: 'المواد', href: s ? '#subject/' + s.id + '?tab=qs' : '#subjects' }] };
        }
        case 'calc': return Brain.calc(p);
        case 'note': {
          if (!p.body) return { text: 'اكتب الملاحظة بعد كلمة «سجل ملاحظة:»' };
          d.notes.unshift({ id: E.uid('n'), text: p.body, s: p.subject || null, t: now() }); Store.save();
          return { text: 'سجلتها 📝 «' + esc(p.body) + '»', acts: [{ label: 'ملاحظاتي', href: '#notes' }], mood: 'nod' };
        }
        case 'add_card': {
          if (!p.front || !p.back) return { text: 'اكتبها كده: «ضيف بطاقة: السؤال = الإجابة»' };
          if (!SUBJ.length) return { text: 'ضيف مادة الأول، وبعدين البطاقات تتسجل جواها.', acts: [{ label: 'المواد', href: '#subjects' }] };
          d.custom.cards.push({ id: E.uid('cc'), s: p.subject || SUBJ[0].id, l: null, front: p.front, back: p.back }); Store.save();
          return { text: 'ضفت البطاقة ✅ هتظهرلك في المراجعة.', mood: 'happy' };
        }
        case 'open': case 'open_subject':
          if (s && !p.query) return { text: 'افتح ' + esc(s.name) + '؟', acts: [{ label: 'افتح', href: '#subject/' + s.id }, { label: 'امتحني', href: '#quiz?s=' + s.id }] };
        // fallthrough → بحث
        case 'summary': default: {
          const q = p.query || p.text;
          const sOf = x => x.l ? x.l.s : x.c ? (LESSONS[x.c.l] || {}).s : null, all = searchDocs().filter(x => x.kind !== 'note' && (!F || !sOf(x) || sOf(x) === F)), ce = curExamId();
          let res = E.search(all, q, 3);
          /* مادة الامتحان الجاي الأول لو فيها حاجة قريبة */
          if (ce) { const mine = E.search(all.filter(x => sOf(x) === ce), q, 3); if (mine.length && (!res.length || mine[0].score >= res[0].score * 0.6)) res = mine; }
          const LC = [].concat(...FS.map(x => (x.lockedConcepts || []).map(c => Object.assign({ s: x.id }, c)))), lc1 = E.findConcepts(LC, text)[0], lc2 = E.fuzzyConcepts(LC, text)[0], lockedC = lc2 && (!lc1 || E.norm(lc2.k).length > E.norm(lc1.k).length + 2) ? lc2 : lc1;
          if (lockedC && OUT(lockedC)) return OUT(lockedC);
          if (lockedC) { const ll = LESSONS[lockedC.l]; return { text: '«<b>' + esc(lockedC.k) + '</b>» موجودة في درس «' + esc(ll ? ll.title : '') + '»، والدرس ده للمشتركين 🔒<br>اشترك مرة واحدة للترم كله وأنا أشرحهالك بالتفصيل، وعلى البورد كمان.', acts: [{ label: '⭐ اشترك', href: '#subscribe' }, { label: 'شوف الدرس', href: '#lesson/' + lockedC.l }], mood: 'think' }; }
          /* التخصيص: لو مالقيناش حاجة مظبوطة في مادة الامتحان، بس السؤال واضح إنه في درس من مادة تانية ← قوله عليها الدور إمتى */
          const elsewhere = () => { if (!F || p.subject === F || (S(F) && E.norm(q).includes(E.norm(S(F).short).replace(/^ال/, '')))) return null; const ao = searchDocs().filter(x => x.kind !== 'note' && sOf(x) && sOf(x) !== F && !S(sOf(x)).custom), r2 = E.search(ao, q, 1)[0]; if (!r2 || r2.doc.kind !== 'lesson') return null; const b2 = E.bestSection(r2.doc.l.summary, q); if (!b2) return null; const STOP = /^(يعني|ايه|اي|ما|هو|هي|في|من|علي|عن|ولا|لا|لو|ده|دي|اللي|انا|مش|هل|ممكن|عشان|كده|امتي|كام|ليه|ازاي|اشرح|اشرحلي|عرف|تعريف)$/; const w = E.norm(q).split(' ').map(x => x.replace(/^(وال|بال|لل|ال|و)(?=..)/, '')).filter(x => x.length >= 3 && !STOP.test(x)); if (!w.length) return null; const T2 = E.norm((b2.head || '') + ' ' + b2.text + ' ' + r2.doc.l.title); return w.every(x => T2.includes(x)) ? offFocus(sOf(r2.doc)) : null; };
          if (!res.length) { const ef = elsewhere(); if (ef) return ef; }
          if (!res.length) return { text: pick(['دي مش عارفها لسه 😅', 'مش متأكد منها، ومش عايز أقولك حاجة غلط 🙏', 'السؤال ده لسه ماتدربتش عليه 😅']) + '<br>لو سؤال في المادة ابعتهولنا على واتساب وهيرد عليك. ولو عايز حاجة من المنهج جرّب: «يعني إيه المضاعف؟»، «ذاكرلي الفصل الأول»، «امتحني 10 أسئلة».', acts: [{ label: 'ابعت السؤال', href: self.Sub ? Sub.wa('السلام عليكم، سَنَد ماعرفش يرد على السؤال ده:\n' + text) : '#', wa: 1 }, { say: 'مساعدة' }], mood: 'think' };
          const top = res[0].doc;
          if (top.kind === 'card') return { text: '<b>' + esc(top.c.front) + '</b><br>' + esc(top.c.back) + (res[1] && res[1].doc.kind === 'lesson' ? '' : ''), acts: [{ label: 'افتح الدرس', href: '#lesson/' + top.c.l + '?hl=' + encodeURIComponent(q) }] };
          const bs = E.bestSection(top.l.summary, q);
          /* الثقة: الجزء اللي لقيناه لازم يغطي أغلب كلام السؤال، وإلا نقول بصراحة إننا مش متأكدين ونوري أقرب درس */
          const cover = (() => { const STOP = /^(يعني|ايه|اي|ما|هو|هي|في|من|علي|عن|ولا|لا|يبقي|بيبقي|لو|ده|دي|اللي|انا|مش|هل|ممكن|عشان|بتاع|بتاعه|بتاعي|كده|طيب|بقي|امتي|كام|ليه|ازاي|بالظبط|اوي|خالص)$/;
            const w = E.norm(q).split(' ').map(x => x.replace(/^(وال|بال|لل|ال|و)(?=..)/, '')).filter(x => x.length >= 3 && !STOP.test(x));
            if (!w.length || !bs) return 1; const T = E.norm((bs.head || '') + ' ' + bs.text + ' ' + top.l.title);
            return w.filter(x => T.includes(x) || T.includes(x.slice(0, -1))).length / w.length; })();
          if (bs && cover < 0.6) { const ef = elsewhere(); if (ef) return ef; }
          if (bs && cover < 0.6) return { text: 'مش متأكد إني فاهم سؤالك صح 🤔 ومش عايز أقولك حاجة غلط.<br>الأقرب له في درس «<b>' + esc(top.l.title) + '</b>». ممكن تكتبه بكلمات تانية، أو تفتح الدرس.', acts: [{ label: 'افتح الدرس', href: '#lesson/' + top.l.id + '?hl=' + encodeURIComponent(q) }], mood: 'think' };
          if (bs) return { text: 'ده اللي في <b>' + esc(top.l.title) + '</b>' + (bs.head ? ' — «' + esc(bs.head) + '»' : '') + ':<br>' + esc(bs.text).replace(/\n/g, '<br>') + (bs.more ? '<br><small>…والباقي في الدرس 👇</small>' : ''), acts: [{ label: 'افتح الدرس', href: '#lesson/' + top.l.id + '?hl=' + encodeURIComponent(q) }, { label: 'اشرحهولي على البورد', href: '#board/' + top.l.id }] };
          return { text: 'لقيت ده في <b>' + esc(top.l.title) + '</b>:<br>' + esc(E.snippet(top.text.replace(/[#*|>`]/g, ''), q, 220)), acts: [{ label: 'افتح الدرس', href: '#lesson/' + top.l.id + '?hl=' + encodeURIComponent(q) }].concat(res[1] ? [{ label: res[1].doc.kind === 'lesson' ? res[1].doc.title : 'نتائج أكتر', href: '#search?q=' + encodeURIComponent(q) }] : []) };
        }
      }
    },
    calc(p) {
      const t = p.text, nums = p.numbers || [];
      if (nums.length >= 2) {
        const r = E.describeRaw(nums);
        if (/(وسيط)/.test(t)) return { text: 'الوسيط = <b>' + E.fmt(r.median, 4) + '</b> (بعد الترتيب: ' + r.sorted.join('، ') + ')' };
        if (/(منوال)/.test(t)) return { text: 'المنوال = <b>' + (r.modes.length ? r.modes.join(' و ') : 'مفيش') + '</b>' };
        if (/(انحراف|تباين|تشتت)/.test(t)) return { text: 'تباين العينة s² = <b>' + E.fmt(r.variance, 4) + '</b>، والانحراف المعياري s = <b>' + E.fmt(r.sd, 4) + '</b><br>(للمجتمع: σ² = ' + E.fmt(r.popVariance, 4) + '، σ = ' + E.fmt(r.popSd, 4) + ')'
 };
        return { text: 'الوسط الحسابي = <b>' + E.fmt(r.mean, 4) + '</b><br>الوسيط = ' + E.fmt(r.median, 4) + ' · المنوال = ' + (r.modes.length ? r.modes.join(' و ') : 'مفيش') + '<br>المدى = ' + E.fmt(r.range) + ' · s = ' + E.fmt(r.sd, 4) };
      }
      return { text: 'اكتب الأرقام بعد الأمر، مثلًا: «احسب الوسط ل 12 15 18 20».', mood: 'think' };
    }
  };
  App.Brain = Brain;

  /* النظام الثابت لعدد الأسئلة في التطبيق كله */
  Object.assign(App, { N_QUICK: 10, N_LESSON: 20, N_FINAL: 100 });
  Object.assign(App, { termPlan, TERM_EXTRA, BUILT, concepts: () => CONCEPTS, D, today, now, SUBJ, S, LESSONS, pickQuestions, startQuiz, inSc, SCN, allCards, allQuestions, cardsOf, questionsOf, dueCards, newCards, lessonProgress, subjectProgress, lessonAcc, predictGrade, gradeCardHTML, lessonSteps, lessonDoneAll, nextStep, nextStepHTML, sanadNudge, sectionFor, logDay, streakNow, upcomingExams, plan, subjIcon, ring });
})();
