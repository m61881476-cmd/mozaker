/* مكالمة صوتية مع سَنَد + سَنَد المدرّس
   - زرار المايك في الشات بيفتح دايرة برتقاني فيها موجة بيضا بتتحرك، وX تقفل.
   - كلامك بيتحوّل لكتابة بخدمة الكلام اللي في الموبايل نفسه (جوجل أو أبل)، ومذاكِر مش بتسجّل صوتك ولا بتبعته لأي حتة.
   - الرد بيتكتب في الشات ويتقري بصوت في نفس الوقت، والدوسة على الدايرة بتقاطعه.
   - «اشرحلي سؤال 10»: سَنَد يقرا السؤال، يقولك احسبها إنت الأول، وبعدين يصحح خطوة خطوة، و«كمّل» تروح للي بعده.
   الأدوار: مذاكِر فيها سَنَد بس، فهو اللي بيشرح وبيخطط وبيصحح وبيمتحن وبيشجع. */
(function () {
  const U = self.UI, App = self.App; if (!U || !App) return;
  const { $, esc, Store, Router, sheet, haptic } = U;
  const D = () => Store.data, sleep = ms => new Promise(r => setTimeout(r, ms));
  const SRC = self.SpeechRecognition || self.webkitSpeechRecognition;
  const canSpeak = 'speechSynthesis' in self && typeof SpeechSynthesisUtterance !== 'undefined';
  const reduced = () => document.documentElement.dataset.motion === 'reduce' || matchMedia('(prefers-reduced-motion:reduce)').matches;
  const set = () => { const s = D().settings || (D().settings = {}); if (s.voiceReply == null) s.voiceReply = true; return s; };
  const norm = t => (self.Engine && Engine.norm ? Engine.norm(t) : String(t)).trim();

  /* سطور «بيفكر» اللي بتتغير وهو شغال، عربي وإنجليزي */
  const LINES = ['سند بيفكر…', 'Thinking…', 'سند بيدوّر في المراجعات…', 'Looking something up…', 'سند بيراجع الأرقام…', 'Checking the notes…', 'سند بيرتّب الشرح…', 'Almost there…'];

  /** يجهّز الكلام للقراية: من غير HTML وإيموجي ورموز، والأرقام والعمليات تتقري صح */
  function spoken(html) {
    const div = document.createElement('div'); div.innerHTML = String(html || '');
    div.querySelectorAll('.acts,.says,table,.tk-tpl,template,.tkp,.tu-skip').forEach(n => n.remove());
    div.querySelectorAll('br,p,div,li,tr').forEach(n => n.insertAdjacentText('afterend', '\n'));
    return (div.textContent || '')
      .replace(/\p{Extended_Pictographic}|\uFE0F|\u200D/gu, '')
      .replace(/[✓✗←→•«»‹›]/g, ' ')
      .replace(/(\d),(?=\d{3})/g, '$1')
      .replace(/(\d{1,2})\/(\d{1,2})\/(\d{4})/g, '$1 شهر $2 سنة $3')
      .replace(/·/g, '،')
      .replace(/\((أ|ب|ج|د)\)/g, '$1،')
      .replace(/\s*×\s*/g, ' في ')
      .replace(/(\d)\s*[−–-]\s*(?=\d)/g, '$1 ناقص ')
      .replace(/\s+[−–]\s+/g, ' ناقص ')
      .replace(/(\d)\s*\+\s*(?=\d)/g, '$1 زائد ')
      .replace(/\s*=\s*/g, ' يساوي ')
      .replace(/(\d+(?:\.\d+)?)\s*%/g, '$1 في المية')
      .replace(/(\d+)\/(\d+)(?!\/)/g, '$1 على $2')
      .replace(/^\s*(\d+)\)\s*/gm, '')
      .replace(/[ \t]+/g, ' ').replace(/\n\s*\n+/g, '\n').trim();
  }

  /* ================= سَنَد المدرّس (امتحان المحاسبة المتوقع) ================= */
  const L = 'أبجد';
  const T = { wait: null, last: 0, lastCase: null };
  function bank() {
    const s = App.S && App.S('acc'), x = s && s.exam; if (!x || !Array.isArray(x.cases)) return null;
    const qs = []; let locked = 0;
    x.cases.forEach(c => { if (Array.isArray(c.qs) && c.qs.length) c.qs.forEach(q => qs.push({ q, c })); else locked += +c.n || 0; });
    return qs.length ? { qs, locked } : null;
  }
  const optT = o => Array.isArray(o) ? o[0] : String(o);
  const ansText = q => '(' + L[q.a] + ') ' + optT(q.o[q.a]);
  const stepsOf = e => String(e || '').split(/(?<=[.؛:])\s+(?=\S)|\s+·\s+/).map(s => s.trim()).filter(Boolean);
  function askN(n) {
    const B = bank();
    if (!B) return { text: 'امتحان المحاسبة المتوقع مش متاح هنا لسه 😕 جرّب «امتحني 5 أسئلة».' };
    const total = B.qs.length;
    if (n < 1 || n > total) return { text: B.locked && n > total ? 'الأسئلة من 1 لـ ' + total + ' مفتوحة ليك، والباقي (' + B.locked + ' سؤال) للمشتركين VIP 💎 قولّي رقم من 1 لـ ' + total + '.' : 'الامتحان فيه ' + total + ' سؤال 😅 قولّي رقم من 1 لـ ' + total + '.', acts: [{ say: 'اشرحلي سؤال 1', label: 'سؤال 1' }] };
    const { q, c } = B.qs[n - 1]; T.wait = { n, q }; T.last = n;
    const head = T.lastCase !== c.id ? '<div class="tu"><b>' + esc(c.title) + '</b><div class="vt-data">' + c.data + '</div></div>' : '';
    T.lastCase = c.id;
    return {
      text: head + '<b>سؤال ' + n + ':</b> ' + esc(q.q) + '<div class="vt-o">' + q.o.map((o, i) => '<div>(' + L[i] + ') ' + esc(optT(o)) + '</div>').join('') + '</div>احسبها إنت الأول 🧠 وقولّي اخترت إيه. ولو مش عارف قول «مش عارف» وأنا أشرحهالك.',
      speak: (head ? 'ده ' + c.title + '، والبيانات قدامك على الشاشة. ' : '') + 'سؤال ' + n + ': ' + q.q + ' ' + q.o.map((o, i) => L[i] + '، ' + optT(o)).join('. ') + '. احسبها إنت الأول وقولّي اخترت إيه.',
      acts: q.o.map((_, i) => ({ say: '(' + L[i] + ')' })).concat([{ say: 'مش عارف' }])
    };
  }
  /** إجابتك: رقم الاختيار، أو -1 لو «مش عارف»، أو null لو مش واضحة */
  function parse(t, q) {
    const n = norm(t);
    if (/(مش عارف|معرفش|ماعرفش|مش فاهم|اشرح|قولي الحل|الحل ايه|مستسلم)/.test(n)) return -1;
    const raw = String(t).replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/(\d)[٬,](?=\d{3})/g, '$1').replace(/(\d)\s+(?=\d{3}(\D|$))/g, '$1').replace(/(\d+(?:\.\d+)?)\s*(الف|ألف|آلاف|الاف)/g, (m, x) => String(x * 1000));
    const nums = (raw.match(/\d+(\.\d+)?/g) || []).map(Number);
    for (const x of nums) { const i = q.o.findIndex(o => Number((optT(o).replace(/,/g, '').match(/\d+(\.\d+)?/) || [])[0]) === x); if (i >= 0) return i; }
    if (/(لا شيء|ولا واحده|ولا حاجه)/.test(n)) { const i = q.o.findIndex(o => /لا شيء/.test(optT(o))); if (i >= 0) return i; }
    const W = [[/(^|\s|\()(ا|الف|اليف|a)(\)|\s|$)|الاول|اولاني/, 0], [/(^|\s|\()(ب|باء|با|بي|b)(\)|\s|$)|التاني|الثاني/, 1], [/(^|\s|\()(ج|جيم|جيه|c)(\)|\s|$)|التالت|الثالث/, 2], [/(^|\s|\()(د|دال|d)(\)|\s|$)|الرابع|الاخير/, 3]];
    for (const [re, i] of W) if (i < q.o.length && re.test(n)) return i;
    return null;
  }
  const NEXT = /^(كمل|كمّل|نكمل|كملي|التالي|اللي بعده|بعده|يلا|ايوه|اه|تمام|ماشي|اوك)( .*)?$/;
  const Tutor = {
    waiting: () => T.wait ? T.wait.n : 0,
    reset() { T.wait = null; T.last = 0; T.lastCase = null; },
    /** يرجّع رد لو الكلام ده للمدرّس، وإلا null */
    handle(text, inCall) {
      const n = norm(text);
      const m = n.match(/^(?:اشرحلي|اشرح لي|اشرح|هات|اسالني|اسالنى|عايز|ممكن)?\s*(?:ال)?سو?ء?ال\s*(?:رقم\s*)?(\d{1,3})\s*$/);
      if (m) return askN(+m[1]);
      if (/^(امتحني|امتحنى|اسالني|اسألني) (صوت|بالصوت|في المحاسبه|محاسبه)$/.test(n) || (inCall && /^(امتحني|امتحنى|اسالني|اختبرني)$/.test(n))) return askN(T.last ? T.last + 1 : 1);
      if (!T.wait) { if (T.last && NEXT.test(n)) return askN(T.last + 1); return null; }
      const { q, n: qn } = T.wait, i = parse(text, q);
      if (i === null) return n.split(/\s+/).length >= 3 ? null : { text: 'قولّي الحرف (أ، ب، ج، د) أو الرقم اللي طلعلك 🙂 ولو مش عارف قول «مش عارف».', acts: q.o.map((_, k) => ({ say: '(' + L[k] + ')' })).concat([{ say: 'مش عارف' }]) };
      T.wait = null;
      const nx = qn + 1, more = [{ say: 'كمّل', label: 'كمّل بسؤال ' + nx }, { say: 'اشرحلي سؤال ' + qn, label: 'عيد السؤال' }];
      const st = stepsOf(q.e);
      if (i === q.a) return { text: 'صح ✓ برافو! الإجابة <b>' + esc(ansText(q)) + '</b>.<div class="tu"><b>ليه؟</b><div>' + esc(q.e) + '</div></div>نكمّل؟ 🔥', acts: more, mood: 'happy' };
      const why = i >= 0 && Array.isArray(q.o[i]) && q.o[i][1] ? '<div class="tu"><b>ليه اختيارك مش صح؟</b><div>' + esc(q.o[i][1]) + '</div></div>' : '';
      return { text: (i < 0 ? 'ولا يهمك 🤍 ' : 'قربت 😅 إنت قلت <b>(' + L[i] + ') ' + esc(optT(q.o[i])) + '</b>، ') + 'والصح <b>' + esc(ansText(q)) + '</b>.' + why + '<div class="tu"><b>تعالى نمشيها خطوة خطوة</b><div>' + st.map((s, k) => (k + 1) + ') ' + esc(s)).join('<br>') + '</div></div>فهمتها؟ تحب نكمّل بسؤال ' + nx + '؟', acts: more, mood: 'think' };
    }
  };

  /* ================= الخصوصية ================= */
  function privacy(text) {
    const n = norm(text);
    if (!/(خصوصي|بياناتي|البيانات بتاعتي|بتسجل|بيسجل|بتسجلني|صوتي|بتسمعني|بيسمعني|المايك|المايكروفون|تجسس|بتتجسس|امان البرنامج|البرنامج امن)/.test(n)) return null;
    return { text: 'خصوصيتك في أمان 🔒<br>• <b>مذاكرتك</b> (تقدمك وملاحظاتك والشات) متخزنة على <b>جهازك بس</b>.<br>• في <b>المكالمة الصوتية</b> 🎙️ كلامك بيتحوّل لكتابة بخدمة الكلام اللي في <b>موبايلك نفسه</b> (جوجل أو أبل)، و<b>مذاكِر مش بتسجّل صوتك ولا بتحفظه ولا بتبعته لأي حتة</b>.<br>• والرد بالصوت بيتقري من الموبايل نفسه برضه. تقدر تقفله من الإعدادات ← الصوت.', acts: [{ label: 'إعدادات الصوت', href: '#settings' }] };
  }

  /* ================= الصوت (المكالمة) ================= */
  const V = {
    phase: 'off', heard: '', level: 0, note: '', rec: null, send: null, misses: 0, cut: false, ui: null, raf: 0, voice: null,
    can: !!SRC, canSpeak,
    pick() {
      if (!canSpeak) return null;
      let all = []; try { all = speechSynthesis.getVoices() || []; } catch (e) {}
      const rank = v => { const l = String(v.lang || '').replace('_', '-').toLowerCase(); return l === 'ar-eg' ? 0 : l.startsWith('ar-sa') ? 1 : l.startsWith('ar') ? 2 : 9; };
      const vs = all.filter(v => rank(v) < 9).sort((a, b) => rank(a) - rank(b) || (b.localService ? 1 : 0) - (a.localService ? 1 : 0));
      this.voice = vs.find(v => /maged|majed|shakir|hamed|male/i.test(v.name) && !/female/i.test(v.name)) || vs[0] || null;
      return this.voice;
    },
    /** يفتح المكالمة (لازم من دوسة، عشان الموبايل يسمح بالصوت والمايك) */
    start(ui, send) {
      this.ui = ui; this.send = send; this.note = ''; this.misses = 0;
      const d = D(); if (!d.voiceSeen) { d.voiceSeen = 1; Store.save(); ui.first = true; }
      if (canSpeak) { try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(' '); u.volume = 0; speechSynthesis.speak(u); this.pick(); } catch (e) {} }
      this.anim();
      if (!this.can) { this.to('paused', 'الموبايل ده مش بيدعم التعرّف على الكلام 😕 جرّب كروم على أندرويد أو سفاري على آيفون.'); return; }
      this.to('listen'); this.loop();
    },
    stop() {
      this.phase = 'off'; this.heard = ''; this.level = 0;
      try { this.rec && this.rec.abort(); } catch (e) {}
      try { canSpeak && speechSynthesis.cancel(); } catch (e) {}
      cancelAnimationFrame(this.raf); this.raf = 0;
      if (this.ui && this.ui.off) this.ui.off(); this.ui = null;
    },
    on() { return this.phase !== 'off'; },
    to(p, note) { this.phase = p; if (note != null) this.note = note; this.draw(); },
    /** دوسة على الدايرة: لو بيتكلم يسكت ويسمعك، ولو واقف يرجع يسمع، ولو بيسمع يقفل السمع ويبعت */
    tap() {
      haptic();
      if (this.phase === 'speak') { this.cut = true; try { speechSynthesis.cancel(); } catch (e) {} }
      else if (this.phase === 'paused' && this.can) { this.misses = 0; this.to('listen', ''); this.loop(); }
      else if (this.phase === 'listen') { try { this.rec && this.rec.stop(); } catch (e) {} }
    },
    async loop() {
      while (this.phase === 'listen') {
        const t = await this.listen();
        if (this.phase !== 'listen') return;
        if (!t) {
          /* لو سَنَد مستني إجابة، يستنى أطول عشان تلحق تحسب */
          const w = Tutor.waiting();
          if (++this.misses >= (w ? 8 : 2)) { this.to('paused', w ? 'خد وقتك واحسبها 🧮 ولما تخلص دوس على الدايرة وقولّي الإجابة' : 'دوس على الدايرة وكلّمني 👆'); return; }
          continue;
        }
        this.misses = 0; this.heard = ''; this.to('think');
        try { await this.send(t); } catch (e) {}
        if (this.phase === 'off') return;
        if (this.phase !== 'paused') this.to('listen');
      }
    },
    listen() {
      return new Promise(res => {
        let r; try { r = new SRC(); } catch (e) { return res(''); }
        this.rec = r; r.lang = 'ar-EG'; r.interimResults = true; r.continuous = false; r.maxAlternatives = 1;
        let fin = ''; this.heard = ''; this.draw();
        r.onspeechstart = () => { this.level = 0.5; };
        r.onresult = e => { let im = ''; for (let i = e.resultIndex; i < e.results.length; i++) { const x = e.results[i]; if (x.isFinal) fin += x[0].transcript; else im += x[0].transcript; } this.heard = (fin + ' ' + im).trim(); this.level = 0.6 + Math.random() * 0.4; this.draw(); };
        r.onsoundend = () => { this.level = 0; };
        r.onerror = e => {
          const k = e && e.error;
          if (k === 'not-allowed' || k === 'service-not-allowed') this.to('paused', 'محتاج إذن المايك 🎙️ اسمحله من إعدادات المتصفح وجرّب تاني.');
          else if (k === 'network') this.to('paused', 'التعرّف على الكلام محتاج نت 📶 اتأكد إنك متوصل وجرّب تاني.');
        };
        r.onend = () => { this.level = 0; res((fin || this.heard).trim()); };
        try { r.start(); } catch (e) { res(''); }
      });
    },
    /** يقرا الرد بصوت سَنَد جملة جملة، والكلام بيظهر في الفقاعة في نفس الوقت. الدوسة على الدايرة بتقاطع */
    async speak(textOrHtml, bubble) {
      const s = spoken(textOrHtml);
      const reveal = bubble ? Reveal(bubble) : null;
      if (this.phase === 'off' || !canSpeak || !set().voiceReply || !s) { reveal && reveal.all(); return; }
      if (!this.voice) this.pick();
      let all = []; try { all = speechSynthesis.getVoices() || []; } catch (e) {}
      if (!this.voice && all.length) { reveal && reveal.all(); this.note = 'مفيش صوت عربي على الموبايل ده، فالرد هيتكتب بس ✍️'; this.draw(); return; }
      this.cut = false; this.to('speak');
      const lines = s.split(/(?<=[.!؟?:\n])\s+/).map(x => x.trim()).filter(Boolean);
      const total = lines.reduce((a, x) => a + x.length, 0) || 1; let doneCh = 0;
      for (const line of lines) {
        if (this.phase !== 'speak' || this.cut) break;
        await new Promise(done => {
          let fin = false; const end = () => { if (!fin) { fin = true; clearTimeout(g); done(); } };
          const u = new SpeechSynthesisUtterance(line);
          u.lang = this.voice ? this.voice.lang : 'ar-EG'; if (this.voice) u.voice = this.voice;
          u.rate = set().voiceFast ? 1.25 : 1; u.pitch = 0.92;
          u.onboundary = ev => { this.level = 0.55 + Math.random() * 0.45; reveal && reveal.to((doneCh + (ev.charIndex || 0)) / total); };
          u.onend = u.onerror = end;
          const g = setTimeout(end, 1500 + line.length * 120); /* لو الموبايل نسي يقول خلصت */
          try { speechSynthesis.speak(u); } catch (e) { end(); }
          reveal && reveal.tick((doneCh + line.length) / total, 400 + line.length * 70);
        });
        doneCh += line.length;
      }
      reveal && reveal.all(); this.level = 0;
      if (this.phase === 'speak') this.to('think');
      await sleep(150);
    },
    /* ---- الرسم ---- */
    draw() {
      const ui = this.ui; if (!ui) return;
      const p = this.phase;
      ui.say.textContent = p === 'listen' ? (this.heard || 'بسمعك… اتكلم 🎙️') : p === 'speak' ? 'سند بيتكلم… (دوس عشان تقاطعه)' : p === 'think' ? (ui.line || 'سند بيفكر…') : (this.note || 'دوس على الدايرة وكلّمني 👆');
      ui.say.classList.toggle('me', p === 'listen' && !!this.heard);
      ui.orb.classList.toggle('on', p === 'listen' || p === 'speak');
      ui.el.classList.toggle('dim', p === 'paused');
      ui.orb.setAttribute('aria-label', p === 'speak' ? 'قاطعه' : p === 'listen' ? 'خلصت كلامي' : 'اتكلم');
      ui.small.hidden = !(ui.first || p === 'paused');
    },
    anim() {
      cancelAnimationFrame(this.raf);
      const N = 5; let amp = 0, t = 0;
      const tick = () => {
        const ui = this.ui; if (!ui) return;
        t++;
        const live = this.phase === 'speak' ? 0.55 + this.level * 0.45 : this.phase === 'listen' ? this.level : this.phase === 'think' ? 0.12 : 0;
        amp += (live - amp) * 0.18; this.level *= 0.93;
        const calm = reduced();
        for (let i = 0; i < N; i++) {
          const mid = 1 - Math.abs(i - (N - 1) / 2) / N, wave = calm ? 0.6 : 0.5 + 0.5 * Math.sin(t / 4 + i * 1.3) * Math.sin(t / 7 + i);
          ui.bars[i].style.height = Math.max(4, 4 + amp * 26 * mid * (0.35 + wave * 0.65)) + 'px';
        }
        this.raf = requestAnimationFrame(tick);
      };
      this.raf = requestAnimationFrame(tick);
    }
  };

  /** الكلام بيظهر في الفقاعة كلمة كلمة على قد ما بيتقري (من غير ما يبوّظ الـ HTML) */
  function Reveal(el) {
    const words = [];
    const walk = n => { [...n.childNodes].forEach(c => {
      if (c.nodeType === 3) { if (!c.textContent.trim()) return; const f = document.createDocumentFragment(); c.textContent.split(/(\s+)/).forEach(p => { if (!p) return; if (/^\s+$/.test(p)) f.appendChild(document.createTextNode(p)); else { const s = document.createElement('span'); s.className = 'vw'; s.textContent = p; f.appendChild(s); words.push(s); } }); c.replaceWith(f); }
      else if (c.nodeType === 1 && !c.matches('.acts,.says,table,.vt-data')) walk(c);
    }); };
    walk(el);
    const hidden = [...el.querySelectorAll('.acts,.says')]; hidden.forEach(h => h.classList.add('vw-wait'));
    el.classList.add('vw-on');
    let shown = 0, tm = 0;
    const show = k => { k = Math.min(words.length, Math.max(shown, Math.round(k))); for (; shown < k; shown++) words[shown].classList.add('in'); };
    return {
      to: f => show(f * words.length),
      tick(f, ms) { clearInterval(tm); const goal = Math.round(f * words.length), step = Math.max(1, goal - shown), every = Math.max(60, ms / step); tm = setInterval(() => { if (shown >= goal) return clearInterval(tm); show(shown + 1); }, every); },
      all() { clearInterval(tm); show(words.length); hidden.forEach(h => h.classList.remove('vw-wait')); el.classList.remove('vw-on'); }
    };
  }

  /** لوحة المكالمة جوه خانة الكتابة */
  function mount(cmp, onEnd) {
    const el = U.el('<div class="vc" role="region" aria-label="مكالمة صوتية مع سند"><p class="vc-say" aria-live="polite"></p><div class="vc-row"><span class="vc-line"></span><button type="button" class="vc-orb" aria-label="اتكلم"><span class="vc-bars"><i></i><i></i><i></i><i></i><i></i></span></button><span class="vc-line r"></span><button type="button" class="vc-x" aria-label="اقفل الصوت"><svg width="16" height="16" viewBox="0 0 16 16"><path d="M4 4l8 8M12 4l-8 8" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg></button></div><small class="vc-n">كلامك بيتحوّل لكتابة بخدمة الكلام اللي في موبايلك (جوجل أو أبل). مذاكِر مش بتسجّل صوتك.</small></div>');
    cmp.appendChild(el); cmp.classList.add('vc-on');
    const ui = { el, say: $('.vc-say', el), orb: $('.vc-orb', el), bars: [...el.querySelectorAll('.vc-bars i')], small: $('.vc-n', el), line: '' };
    ui.orb.onclick = () => V.tap();
    $('.vc-x', el).onclick = () => { V.stop(); onEnd && onEnd(); };
    ui.off = () => { el.remove(); cmp.classList.remove('vc-on'); };
    return ui;
  }

  /* المكالمة تتقفل لو خرجت من الشات */
  addEventListener('hashchange', () => { if (V.on() && !/^#chat/.test(location.hash)) V.stop(); });

  /* ================= إعلان «جديد» مرة واحدة ================= */
  function announce() {
    const d = D(); if (!d || d.news_voice || !V.can) return;
    if (!/^#?(home)?$/.test(location.hash.replace(/^#/, '')) && location.hash !== '#home') return;
    if (document.querySelector('.sheet.on,.tour,.award-pop.on,.lock,.nag')) return;
    d.news_voice = Date.now(); Store.save();
    const body = U.el('<div class="vc-news">' + U.Char.html('', 72) + '<p><b>جديد: كلّم سند بصوتك 🎙️</b><br>دوس على المايك في الشات، وقول «اشرحلي سؤال 1». هيقرالك السؤال، ويستناك تحسب، ويصحّحلك خطوة خطوة، و«كمّل» تروح للي بعده.</p><ul><li>💬 رسالتك بتطلع بأنيميشن وتحتها «Sending…» وبعدين «Seen».</li><li>🧠 وسند بيفكر قدامك بالعربي والإنجليزي.</li><li>🔒 كلامك بيتحوّل لكتابة من الموبايل نفسه، ومذاكِر مش بتسجّل صوتك.</li></ul></div>');
    sheet({ title: 'جديد في مذاكِر ✨', body, doneText: 'جرّب دلوقتي', done: () => { App.voiceHint = 1; Router.go('chat'); } });
  }
  addEventListener('load', () => setTimeout(() => { try { if (D() && D().tourDone) announce(); } catch (e) {} }, 4000));

  App.Voice = Object.assign(V, { mount, spoken, LINES, privacy, announce });
  App.Tutor = Tutor;
})();
