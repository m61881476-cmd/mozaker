/* يوم الامتحان مع سَنَد: من ليلة الامتحان لحد ما يخلص، سَنَد بيركّز في مادة الامتحان بس.
   - «الامتحان الساعة كام؟» ← ميعاد امتحان المادة الحالية (ومكان اللجنة من كارنيه/جدول الكلية، مذاكِر مابتعرفهوش).
   - «يعني إيه …» ← بيدوّر في مفاهيم مادة الامتحان بس الأول، والطرق الملغية أو اللي مش في منهج الدكتور بيقولها صراحة.
   - «قلقان» ← تطمين بخطوات محددة من المادة نفسها.
   - «امتحني صح وغلط» ← صح وخطأ بس من بنك المادة (السؤال التاني).
   - «سمّعلي المقالي» ← المقالي بالإجابة النموذجية، وسمّعلي بيصححه.
   مفيش إشعارات من هنا. */
(function () {
  const U = self.UI, App = self.App, B = self.MZBrief; if (!U || !App || !B) return;
  const { esc, Store } = U;
  const H = 36e5, norm = t => (self.Engine && Engine.norm ? Engine.norm(t) : String(t)).trim();
  const nowAt = () => { try { const m = /[?&]at=([^&#]+)/.exec(location.search || ''); const t = m ? Date.parse(decodeURIComponent(m[1])) : NaN; return isNaN(t) ? Date.now() : t; } catch (e) { return Date.now(); } };
  const cairoH = t => { const d = new Date(new Date(t).toLocaleString('en-US', { timeZone: 'Africa/Cairo' })); return d.getHours() + d.getMinutes() / 60; };
  const DAYS = ['الأحد', 'الاتنين', 'التلات', 'الأربع', 'الخميس', 'الجمعة', 'السبت'];
  const dayOf = x => { const d = new Date(x.d + 'T12:00:00+02:00'); return DAYS[d.getUTCDay()] + ' ' + d.getUTCDate() + '/' + (d.getUTCMonth() + 1); };
  const startOf = x => new Date(x.d + 'T10:00:00+02:00').getTime();

  /* مادة الامتحان وحالته: night (ليلة الامتحان من 6 المغرب) · day (الصبح قبل 10) · in (من 10 لـ 12) · null */
  function state(now) {
    now = now || nowAt();
    const x = B.current(now); if (!x) return null;
    const s0 = startOf(x), left = s0 - now;
    if (left <= 0 && now < B.endOf(x)) return { x, mode: 'in', left };
    if (left > 0 && left <= 16 * H) return { x, mode: left > 10 * H || cairoH(now) >= 18 ? 'night' : 'day', left };
    return { x, mode: null, left };
  }
  const S = id => App.S && App.S(id);

  /* حاجات مش في منهج الدكتور أو ملغية، بالمادة. كل كلام هنا من المراجعة النهائية والامتحانات المحلولة اللي في مذاكِر */
  const OFF = {
    prod: [
      [/فوجل|vogel/i, '<b>فوجل مش في منهج الدكتور.</b> مشكلة النقل عنده بتتحل بطريقة واحدة: <b>الترتيب التصاعدي للتكاليف</b> (تبدأ بأرخص خلية وتوزّع أكبر كمية ممكنة، وتشطب الصف أو العمود اللي خلص، وبعدين الأرخص اللي بعدها). وعدد الخلايا المملوءة = الصفوف + الأعمدة − 1.'],
      [/البرمج(ه|ة) الخطي(ه|ة)|سيمبلكس|simplex/i, '<b>البرمجة الخطية ملغية</b> من منهج الإنتاج، متضيعش فيها وقت.'],
      [/الرقاب(ه|ة) علي الجود(ه|ة)|الرقابه على الجوده|خرائط الرقاب/i, '<b>الرقابة على الجودة ملغية</b> من منهج الإنتاج، متضيعش فيها وقت.']
    ]
  };

  /* المقالي بالإجابة النموذجية من المراجعة النهائية، عشان «سمّعلي» يصححه */
  const ESSAY = {
    prod: { l: 'pr9', head: '## ✍️ س1', q: 'مفهوم إدارة الإنتاج والعمليات مع شرح ثلاثة اتجاهات من اتجاهات إدارة الإنتاج والعمليات.',
      k: ['التخطيط والتنظيم والتوجيه والرقابة', 'خلق السلع والخدمات', 'بالكمية والجودة المناسبة', 'في الوقت المناسب وبأقل تكلفة', 'مدخلات', 'عمليات تحويل', 'مخرجات', 'تغذية مرتدة', 'الإنتاج في الوقت المحدد', 'بدون مخزون', 'سلاسل الإمداد', 'تبدأ وتنتهي بالعميل', 'الإنتاج الرشيق', 'التخلص من الهدر'] }
  };
  function essayText(sid) {
    const e = ESSAY[sid], s = S(sid); if (!e || !s) return '';
    const l = s.lessons.find(x => x.id === e.l), t = l && l.summary || ''; const i = t.indexOf(e.head); if (i < 0) return '';
    const j = t.indexOf('\n## ', i + 5); return t.slice(i, j < 0 ? undefined : j).split('\n').slice(1).join('\n').trim();
  }
  /* بنحط المقالي في أسئلة «سمّعلي» بتاعة المادة مرة واحدة */
  function ensureEssay(sid) {
    const e = ESSAY[sid], s = S(sid); if (!e || !s) return null;
    s.essays = s.essays || [];
    let it = s.essays.find(x => x.id === sid + '-ed1');
    if (!it) { const a = essayText(sid); if (!a) return null; it = { id: sid + '-ed1', l: e.l, star: 1, free: true, q: '🎯 ' + e.q, a: a.replace(/^>.*\n+/, ''), k: e.k }; s.essays.unshift(it); }
    return it;
  }

  const SAY = (t, label) => ({ say: t, label: label || t });
  function handle(text) {
    const st = state(); if (!st) return null;
    const n = norm(text), x = st.x, sid = x.id, sub = S(sid), named = (/(انتاج|قانون|تسويق|احصاء|اقتصاد|محاسب)/.exec(n) || [])[1];
    const mine = !named || ({ prod: 'انتاج', law: 'قانون', mkt: 'تسويق', stat: 'احصاء', eco: 'اقتصاد', acc: 'محاسب' })[sid] === named;

    /* الميعاد والمكان: شغال طول الترم */
    if (mine && /(الساعه كام|الساعه كم|امتي|امتى|ميعاد|معاد|بيبدا|هيبدا|مكان|فين اللجنه|اللجنه فين|لجنتي|الامتحان فين|فين الامتحان)/.test(n) && /(امتحان|الامتحان|اللجنه|لجنتي|انتاج|قانون|تسويق|احصاء|اقتصاد)/.test(n)) {
      const ymd = t => new Date(t).toLocaleDateString('en-CA', { timeZone: 'Africa/Cairo' }), tod = ymd(nowAt()), tom = ymd(nowAt() + 24 * H);
      const when = st.mode === 'in' ? '<b>شغال دلوقتي</b> (من 10 لـ 12)' : x.d === tod ? '<b>النهارده الساعة 10 الصبح</b>' : x.d === tom ? '<b>بكرة الساعة 10 الصبح</b>' : '<b>' + dayOf(x) + ' الساعة 10 الصبح</b>';
      return { think: [['بشوف امتحانك الجاي', [x.n]], ['بحسب الوقت', [st.mode === 'in' ? 'شغال دلوقتي' : x.d === tod ? 'النهارده' : x.d === tom ? 'بكرة' : x.d]], ['بجهّزلك اللي تاخده معاك', []]], text: '🗓️ امتحان <b>' + esc(x.n) + '</b> ' + when + '، ومدته ساعتين.<br>📍 <b>مكان لجنتك</b> مكتوب في كارنيه الامتحان أو جدول اللجان على صفحة الكلية. مذاكِر مابتعرفش لجنة كل طالب، فاتأكد منه قبلها بيوم.<br>🎒 خد الكارنيه والبطاقة وقلمين وآلة حاسبة، وانزل بدري نص ساعة.', acts: [SAY('أذاكر إيه في آخر ساعة؟')] };
    }
    /* القانون: من دلوقتي لحد الامتحان. الانتظام: المقالي حتمًا من العشرة، فبنوريه الليستة ونوديه لـ«سمّعلي». الانتساب: مفيش مقالي */
    if (sid === 'law' && self.Sub && !Sub.vip() && (mine || !named) && /(مقالي|المقال|الاجابه النموذجيه|سمعلي|سمّعلي|الاسئله العشره|العشر اسئله)/.test(n) && App.finalsLock) return App.finalsLock('المراجعات النهائية');
    if (sid === 'law' && (mine || !named) && /(مقالي|المقال|الاجابه النموذجيه|سمعلي|سمّعلي|سؤال المقال|الاسئله العشره|العشر اسئله)/.test(n)) {
      if ((Store.data.track || 'reg') === 'ext') return { think: [['بحدد مسارك', ['انتساب']], ['براجع شكل امتحانك', ['50 صح وغلط + 50 اختيار']]], text: 'امتحان القانون <b>للانتساب مفيهوش مقالي</b> 👌 هو <b>50 صح وغلط + 50 اختيار</b>. اتدرّب عليه بنفس الشكل.', acts: [{ label: '📝 امتحان زي الورقة', href: '#quiz?s=law&go=1&tf=50&mc=50&mode=exam' }] };
      const T = ['شراء المنقولات بقصد بيعها أو تأجيرها وشروطه', 'أهمية التفرقة بين العمل المدني والتجاري', 'الاحتراف وعناصره الثلاثة', 'الأهلية التجارية للقاصر اللي بلغ 18', 'أهمية التفرقة بين الشركة المدنية والتجارية', 'تعدد الشركاء', 'تقديم الحصص', 'نتائج الشخصية الاعتبارية للشركة', 'شركة التضامن: التعريف والخصائص', 'شركة التوصية البسيطة: التعريف والخصائص'];
      const li = (a, b) => T.slice(a, b).map((x, i) => '<li>' + esc(x) + '</li>').join('');
      return { think: [['بفتح أسئلة المقالي', ['4 من الكتاب الأول', '6 من الكتاب التاني']], ['برتّبهم زي الخطة', []]],
        text: '✍️ <b>مقالي القانون حتمًا من الأسئلة العشرة دول</b> (كلام الدكتور):<div class="tu"><b>الكتاب الأول</b><ol class="tk-ol">' + li(0, 4) + '</ol></div><div class="tu"><b>الكتاب التاني</b><ol class="tk-ol">' + li(4, 10) + '</ol></div><div class="note mt">اكتب <b>العناوين المرقّمة</b> الأول، واحفظ <b>المادة 505 مدني</b> بنصها. الإجابات النموذجية في المراجعة النهائية، و«سمّعلي» بيقولك نسيت إيه.</div>',
        acts: [{ label: '🎤 سمّعلي', href: '#recite/law' }, { label: '🏁 الإجابات النموذجية', href: '#lesson/lw9' }, { label: '⚖️ محكمة القانون', href: 'try/law-court.html' }] };
    }
    if (!st.mode) return null;

    /* الامتحان شغال: نطمّن ونقفل */
    if (st.mode === 'in' && mine && !/(امتحان تجريبي|امتحني)/.test(n)) return { text: 'امتحان <b>' + esc(x.n) + '</b> شغال دلوقتي 🤍 لو إنت في اللجنة اقفل الموبايل وركّز في ورقتك. ومستنيينك بعد الساعة 12 نجهز اللي بعده.', mood: 'happy' };

    /* المصطلحات اللي مش في المنهج أو ملغية */
    if (OFF[sid] && (mine || !named)) for (const [re, ans] of OFF[sid]) if (re.test(n)) return { think: [['بفهم سؤالك', [text.trim().slice(0, 40)]], ['براجع كلام الدكتور', ['المقرر والملغي في ' + x.n]]], text: ans + '<br>📌 ركّز في اللي هييجي: الإجابة النموذجية للمقالي، وصح وخطأ النظري، والمسائل.', acts: [SAY('امتحني صح وغلط في ' + x.n), SAY('سمعلي المقالي')] };

    /* قلقان */
    /* الحسابات الخاصة (فاطمة وجني ومحمد وغيرهم) ليها ردودها، فمنلمسهاش */
    const special = !!(self.Sub && Sub.who && Sub.who());
    if (!special && /(قلقان|قلقانه|خايف|خايفه|متوتر|متوتره|مرعوب|مش هعرف|هسقط|مش هلحق|مش لاحق|مضغوط)/.test(n)) {
      const prod = sid === 'prod';
      return { text: 'القلق ده معناه إنك مهتم 🤍 خد نفس من بطنك وعدّ لـ 4، وطلّعه وعدّ لـ 6، مرتين.<br>وبص على اللي معاك فعلًا:' + (prod ? '<br>✍️ <b>المقالي (10 درجات)</b> سؤاله معروف، والإجابة النموذجية معاك.<br>✅ <b>صح وخطأ النظري (10)</b> بنكه معاك وبالتعليل.<br>🧮 <b>المسائل (60)</b> خطواتها ثابتة، وكروت القوانين في غرفة الامتحان.' : '<br>📝 المراجعة النهائية معاك، والأسئلة المتوقعة متحلولة.') + '<br>دلوقتي <b>حاجة واحدة بس</b>: ' + (prod ? 'اقرا المقالي مرة وسمّعه.' : 'راجع غلطاتك بس.') + ' وبعدها هتحس بالفرق.', acts: prod ? [SAY('سمعلي المقالي'), SAY('امتحني صح وغلط في الانتاج')] : [], mood: 'happy' };
    }

    /* صح وغلط بس من بنك المادة */
    if (mine && /(صح وغلط|صح وخطا|صح ولا غلط|صح او خطا|السؤال التاني|س2)/.test(n) && /(امتحني|اختبرني|اسالني|هات|عايز|تدريب|حل)/.test(n)) {
      const nt = sub ? (sub.questions || []).filter(q => (q.type || q.t) === 'tf').length : 0;
      if (!nt) return null;
      return { think: [['بفتح بنك ' + x.n, [nt + ' عبارة صح وخطأ']], ['بجهّزلك التدريب', []]], text: 'يلا ✅ <b>صح وخطأ</b> من بنك ' + esc(x.n) + ' (' + nt + ' عبارة). كل عبارة هتعرف بعدها ليه صح أو غلط، ولو غلطت هقولك الكلمة اللي بتقلب الجملة.', acts: [{ label: '✅ ابدأ 20 عبارة', href: '#quiz?s=' + sid + '&go=1&tf=20' }, { label: 'كلهم (' + nt + ')', href: '#quiz?s=' + sid + '&go=1&tf=' + nt }] };
    }

    /* المقالي بالإجابة النموذجية + سمّعلي */
    if ((mine || !named) && ESSAY[sid] && /(مقالي|المقال|الاجابه النموذجيه|سمعلي|سمّعلي|سؤال المقال|س1)/.test(n)) {
      const it = ensureEssay(sid); if (!it) return null;
      const md = U.md ? U.md(it.a) : esc(it.a).replace(/\n/g, '<br>');
      return { think: [['بفتح الإجابة النموذجية', [ESSAY[sid].q.slice(0, 50)]], ['بقسّمها أجزاء تتحفظ', []]], text: '✍️ <b>المقالي (10 درجات)</b>: ' + esc(ESSAY[sid].q) + '<div class="tu"><b>الإجابة النموذجية</b><div class="ed-md">' + md + '</div></div>اقراها مرة على مهلك، وبعدين دوس «سمّعلي» واكتبها أو قولها بصوتك، وأنا أقولك جبت إيه من الكلمات المهمة ونسيت إيه.', acts: [{ label: '🎤 سمّعلي', href: '#recite/' + sid }] };
    }

    /* «يعني إيه …»: من مفاهيم مادة الامتحان بس */
    if (/^(يعني|اشرح|اشرحلي|فهمني|ايه هو|ايه هي|ما هو|ما هي|عرف|تعريف|ايه معني|معني|الفرق)/.test(n) && App.concepts && App.Brain && self.Engine && Engine.tutor) {
      const L = App.LESSONS || {}, pool = App.concepts().filter(c => L[c.l] && L[c.l].s === sid);
      if (named && !mine) return null;
      const hit = pool.length ? Engine.findConcepts(pool, text) : [];
      const tu = hit.length && Engine.tutor(hit, text, {});
      if (tu && tu.c && tu.strong) return App.Brain.teach(tu);
    }
    return null;
  }

  App.ExamDay = { state, handle, ensureEssay, recite: sid => { const st = state(); return !!(st && st.mode && st.x.id === sid && ESSAY[sid] && ensureEssay(sid)); } };
})();
