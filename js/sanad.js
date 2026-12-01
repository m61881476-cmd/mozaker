/* سَنَد 2 🎭
   1) بيلبس هدوم كل مادة ويتقمص شخصيتها (المستشار، الاقتصادي، المسوّق، المهندس…)، وبيغيّر هدومه بأنيميشن
   2) أكتر من 60 حركة + كلام وسيناريوهات حسب اللي بيحصل
   3) بيمسك العصاية ويروح يشاور على الحاجات المهمة أوي
   4) المجاني: بعد ما يخلّص امتحان، سَنَد بيكبر ويمسك العصاية: «هتشترك ولا لأ بقا؟؟» */
(function () {
  const U = self.UI, App = self.App; if (!U || !App) return;
  const { $, $$, esc, Char, haptic, beep, Store, Router } = U;
  const D = () => Store.data, now = () => Date.now(), pick = a => a[Math.floor(Math.random() * a.length)];
  const isF = () => !!(App.fatma && App.fatma());
  const g = (m, f) => isF() ? f : m;
  const cname = () => esc((D() && D().charName) || 'سَنَد');
  const reduced = () => document.documentElement.dataset.motion === 'reduce' || matchMedia('(prefers-reduced-motion:reduce)').matches;
  const who = () => (self.Sub && Sub.who && Sub.who()) || '';

  /* ================= 1) الهدوم ================= */
  /* الرسمة 268×360: الشعر 16–128 · العينين 120–150 · القميص 198–300 · الإيدين (272–300) عند 24–68 و180–228 · البنطلون 304–350 */
  const PX = 'shape-rendering="crispEdges"';
  const SUIT = (c, dk, tie, shirt) => '<path d="M24 198h208v74h-52v28h-112v-28h-44z" fill="' + c + '"/>'
    + '<path d="M112 198h44l-22 54z" fill="' + (shirt || '#fff') + '"/>'
    + '<path d="M112 198l22 54-12-4-18-42z M156 198l-22 54 12-4 18-42z" fill="' + dk + '"/>'
    + (tie ? '<path d="M129 204h10l4 8-4 34-5 8-5-8-4-34z" fill="' + tie + '"/>' : '')
    + '<rect x="126" y="258" width="8" height="8" fill="' + dk + '"/><rect x="126" y="276" width="8" height="8" fill="' + dk + '"/>';
  const COS = {
    law: { n: 'المستشار', ic: '⚖️',
      body: '<path d="M24 198h208v74h-52v28h-112v-28h-44z" fill="#17171c"/><rect x="100" y="198" width="10" height="102" fill="#2d2d36"/><rect x="158" y="198" width="10" height="102" fill="#2d2d36"/>'
        + '<rect x="110" y="194" width="48" height="12" fill="#fafafa"/><rect x="120" y="206" width="12" height="36" fill="#fafafa"/><rect x="136" y="206" width="12" height="36" fill="#fafafa"/>'
        + '<rect x="24" y="262" width="44" height="10" fill="#2e7d32"/><rect x="188" y="262" width="44" height="10" fill="#2e7d32"/>',
      acc: '<g class="cos-acc"><rect x="8" y="232" width="52" height="22" fill="#6d4321"/><rect x="8" y="236" width="52" height="4" fill="#8d5a2b"/><rect x="18" y="232" width="6" height="22" fill="#4e2f16"/><rect x="44" y="232" width="6" height="22" fill="#4e2f16"/><rect x="30" y="254" width="8" height="44" fill="#a8693a"/></g>' },
    eco: { n: 'الخبير الاقتصادي', ic: '📈',
      body: SUIT('#1f3a66', '#15294a', '#d32f2f'),
      acc: '<g class="cos-acc"><rect x="184" y="214" width="66" height="50" fill="#fff" stroke="#263238" stroke-width="4"/><path d="M192 254l14-14 12 8 22-24" fill="none" stroke="#2e7d32" stroke-width="6"/><path d="M230 222h12v12" fill="none" stroke="#2e7d32" stroke-width="6"/><rect x="210" y="264" width="8" height="18" fill="#263238"/></g>' },
    mkt: { n: 'المسوّق', ic: '📣',
      body: SUIT('#ef6c00', '#bf5600', null, '#212121') + '<rect x="178" y="214" width="26" height="8" fill="#fff"/>',
      hat: '<rect x="44" y="114" width="56" height="38" fill="#111"/><rect x="144" y="114" width="56" height="38" fill="#111"/><rect x="100" y="122" width="44" height="8" fill="#111"/><rect x="50" y="118" width="16" height="8" fill="#555"/><rect x="150" y="118" width="16" height="8" fill="#555"/>',
      acc: '<g class="cos-acc"><path d="M2 232l40 14v28l-40 14z" fill="#e53935"/><rect x="40" y="246" width="18" height="28" fill="#c62828"/><rect x="0" y="228" width="8" height="64" fill="#fafafa"/></g>' },
    stat: { n: 'الإحصائي', ic: '📊',
      body: '<path d="M24 198h208v74h-52v28h-112v-28h-44z" fill="#f4f6f8"/><path d="M24 198h208v74h-52v28h-112v-28h-44z" fill="none" stroke="#b0bec5" stroke-width="4"/><rect x="126" y="198" width="16" height="102" fill="#3c4a35"/><rect x="164" y="226" width="30" height="24" fill="#e3e8ec"/><rect x="170" y="216" width="4" height="18" fill="#1e88e5"/><rect x="178" y="216" width="4" height="18" fill="#e53935"/>',
      hat: '<rect x="44" y="112" width="52" height="42" fill="none" stroke="#263238" stroke-width="6"/><rect x="148" y="112" width="52" height="42" fill="none" stroke="#263238" stroke-width="6"/><rect x="96" y="128" width="52" height="6" fill="#263238"/>',
      acc: '<g class="cos-acc"><rect x="186" y="208" width="60" height="76" fill="#8d6e63"/><rect x="192" y="218" width="48" height="60" fill="#fff"/><rect x="206" y="204" width="20" height="10" fill="#9e9e9e"/><rect x="198" y="256" width="8" height="16" fill="#1e88e5"/><rect x="210" y="244" width="8" height="28" fill="#43a047"/><rect x="222" y="232" width="8" height="40" fill="#fb8c00"/></g>' },
    prod: { n: 'المهندس', ic: '🏭',
      body: '<path d="M24 198h208v74h-52v28h-112v-28h-44z" fill="#3c4a35"/><path d="M24 198h84v102h-40v-28h-44z M160 198h72v74h-40v28h-32z" fill="#ff6f00"/><rect x="24" y="236" width="84" height="10" fill="#e0e0e0"/><rect x="160" y="236" width="72" height="10" fill="#e0e0e0"/><rect x="60" y="198" width="10" height="74" fill="#e0e0e0"/><rect x="196" y="198" width="10" height="74" fill="#e0e0e0"/>',
      hat: '<rect x="20" y="50" width="228" height="14" fill="#f9a825"/><rect x="44" y="14" width="180" height="38" fill="#fdd835"/><rect x="68" y="2" width="132" height="14" fill="#fdd835"/><rect x="126" y="2" width="16" height="50" fill="#f9a825"/><rect x="60" y="20" width="16" height="10" fill="#fff59d"/>',
      acc: '<g class="cos-acc"><rect x="24" y="214" width="10" height="64" fill="#90a4ae" transform="rotate(-20 29 246)"/><path d="M10 206h28v10h-8v8h-12v-8h-8z" fill="#90a4ae" transform="rotate(-20 24 214)"/></g>' },
    pol: { n: 'الدبلوماسي', ic: '🏛️',
      body: SUIT('#37474f', '#263238', '#1565c0') + '<rect x="180" y="212" width="18" height="5" fill="#e53935"/><rect x="180" y="217" width="18" height="5" fill="#fff"/><rect x="180" y="222" width="18" height="5" fill="#111"/>',
      acc: '<g class="cos-acc"><rect x="186" y="226" width="58" height="44" fill="#fff8e1" stroke="#8d6e63" stroke-width="4"/><rect x="180" y="222" width="10" height="52" fill="#8d6e63"/><rect x="240" y="222" width="10" height="52" fill="#8d6e63"/><rect x="196" y="238" width="38" height="4" fill="#bcaaa4"/><rect x="196" y="248" width="30" height="4" fill="#bcaaa4"/><rect x="196" y="258" width="34" height="4" fill="#bcaaa4"/></g>' },
    acc: { n: 'المحاسب', ic: '🧾',
      body: '<path d="M24 198h208v74h-52v28h-112v-28h-44z" fill="#eceff1"/><path d="M24 198h88v74h-44v28h-44z M156 198h76v74h-52v28h-24z" fill="#455a64"/><rect x="24" y="244" width="44" height="8" fill="#c62828"/><rect x="188" y="244" width="44" height="8" fill="#c62828"/>',
      hat: '<rect x="36" y="64" width="196" height="14" fill="#2e7d32"/><path d="M36 78h196l-28 22H64z" fill="#4caf50" fill-opacity=".6"/>',
      acc: '<g class="cos-acc"><rect x="188" y="222" width="52" height="66" fill="#37474f"/><rect x="194" y="228" width="40" height="14" fill="#c5e1a5"/><rect x="194" y="248" width="10" height="8" fill="#eceff1"/><rect x="209" y="248" width="10" height="8" fill="#eceff1"/><rect x="224" y="248" width="10" height="8" fill="#ff9800"/><rect x="194" y="262" width="10" height="8" fill="#eceff1"/><rect x="209" y="262" width="10" height="8" fill="#eceff1"/><rect x="224" y="262" width="10" height="8" fill="#ff9800"/></g>' },
    run: { n: 'العدّاء', ic: '🏃',
      body: '<path d="M24 198h208v74h-52v28h-112v-28h-44z" fill="#ff6d00"/><path d="M24 198h40v74h-40z M192 198h40v74h-40z" fill="#e65100"/><rect x="64" y="198" width="8" height="102" fill="#fff"/><rect x="184" y="198" width="8" height="102" fill="#fff"/>'
        + '<rect x="90" y="212" width="88" height="48" fill="#fff"/><rect x="90" y="212" width="88" height="6" fill="#1565c0"/><text x="134" y="252" font-size="32" font-weight="900" text-anchor="middle" fill="#d50000" font-family="monospace">100</text>'
        + '<rect x="94" y="222" width="6" height="6" fill="#9e9e9e"/><rect x="168" y="222" width="6" height="6" fill="#9e9e9e"/><rect x="68" y="282" width="132" height="18" fill="#263238"/>',
      hat: '<rect x="30" y="74" width="208" height="18" fill="#e53935"/><rect x="30" y="74" width="208" height="5" fill="#ff8a80"/><rect x="222" y="70" width="22" height="26" fill="#e53935"/><rect x="238" y="80" width="18" height="10" fill="#c62828"/>',
      acc: '<g class="cos-acc"><circle cx="40" cy="250" r="16" fill="#ffd600" stroke="#f57f17" stroke-width="5"/><text x="40" y="257" font-size="18" font-weight="900" text-anchor="middle" fill="#f57f17" font-family="monospace">1</text><rect x="34" y="208" width="12" height="28" fill="#1565c0"/></g>' },
  };
  /* كل مادة ← أنهي لبس */
  const kindOf = sid => !sid ? null : /law/.test(sid) ? 'law' : /eco/.test(sid) ? 'eco' : /mkt|bus/.test(sid) ? 'mkt' : /stat|math/.test(sid) ? 'stat' : /prod/.test(sid) ? 'prod' : /pol/.test(sid) ? 'pol' : /acc/.test(sid) ? 'acc' : null;
  function dress(c, k) {
    if (!c) return; c.querySelectorAll('.cos').forEach(x => x.remove()); c.dataset.cos = k || '';
    const o = k && COS[k]; if (!o) return;
    const hat = o.hat && who() !== 'owner' ? '<g class="cos-hat">' + o.hat + '</g>' : '';
    c.insertAdjacentHTML('beforeend', '<svg class="cos cos-' + k + '" viewBox="0 0 268 360" ' + PX + ' aria-hidden="true"><g class="cos-body">' + o.body + '</g>' + hat + (o.acc || '') + '</svg>');
  }
  /* الشخصية بتتكلم بصفتها */
  const PER = {
    law: { hi: () => [g('المحكمة انعقدت ⚖️ اتفضل يا أستاذ، نذاكر القانون صح', 'المحكمة انعقدت ⚖️ اتفضلي يا أستاذة، نذاكر القانون صح'), 'محكمة! 🔨 النهارده هنحكم على المنهج بالبراءة… بعد ما نخلّصه 😄', 'لبست الروب ⚖️ والدكتورة قالت: التعريف بأسلوبك بس القاعدة لازم تبقى موجودة'],
      ok: ['حكمت المحكمة: إجابة صحيحة 🔨', 'قبول الدفع! ✅', 'مرافعة ممتازة 👏'], bad: ['الدفع مرفوض 🙃 بس لسه فيه استئناف', 'اعتراض! راجع النص تاني 📜'] },
    eco: { hi: () => ['السوق مفتوح 📈 يلا نحسب ونرسم المنحنيات', 'لبست البدلة 👔 النهارده إحنا خبراء اقتصاد', 'العرض والطلب بيقولوا: ذاكر دلوقتي = درجات أعلى 📈'],
      ok: ['السهم طالع 📈', 'توازن مثالي ⚖️', 'عائد ممتاز على المذاكرة 💰'], bad: ['انكماش بسيط 📉 هنعوّضه', 'المنحنى نزل شوية، عادي'] },
    mkt: { hi: () => ['📣 أهلًا بالعميل المميز! النهارده بنسوّق للنجاح', 'لبست النضارة 😎 لأن مستقبلك منوّر', 'المزيج التسويقي النهارده: تركيز + مراجعة + أسئلة 📣'],
      ok: ['صفقة ناجحة 🤝', 'العميل مبسوط 😎', 'تارجت محقق 🎯'], bad: ['الحملة دي محتاجة تعديل بسيط 📣', 'نعيد الاستهداف 🎯'] },
    stat: { hi: () => ['📊 الاحتمال إنك تنجح؟ عالي جدًا لو كمّلت', 'لبست البالطو والنضارة 🥼 يلا نحسب', 'العينة دي ممثلة للمجتمع… والمجتمع شاطر 😄'],
      ok: ['دلالة إحصائية ✅', 'متوسطك بيعلى 📊', 'انحراف معياري صفر 😎'], bad: ['قيمة شاذة، هنتجاهلها 😄', 'خطأ من النوع الأول، عادي'] },
    prod: { hi: () => ['🏭 الخوذة على راسي، المصنع شغال! يلا ننتج', 'خط الإنتاج جاهز 👷 الجودة أولًا', 'النهارده بنشغّل المصنع بكامل طاقته 🏭'],
      ok: ['منتج مطابق للمواصفات ✅', 'كفاءة 100% 👷', 'الخط شغال زي الساعة ⚙️'], bad: ['عيب في التصنيع، نصلّحه 🔧', 'فحص الجودة لقى حاجة بسيطة 🔍'] },
    pol: { hi: () => ['🏛️ الجلسة مفتوحة، أهلًا بسعادة السفير', 'لبست البدلة الرسمية 🏛️ نتكلم سياسة؟', 'النهارده مؤتمر دولي للمذاكرة 🌍'],
      ok: ['تصويت بالإجماع ✅', 'بيان رسمي: إجابة صح 📜', 'دبلوماسية عالية 🤝'], bad: ['نطلب جلسة تانية 🏛️', 'مفاوضات بسيطة ونوصل 🤝'] },
    acc: { hi: () => ['🧾 الدفاتر مفتوحة، المدين على اليمين والدائن على الشمال', 'لبست الكاب الأخضر 🧾 نقفّل الحسابات؟', 'الميزانية لازم تتوازن… زي يومك 😄'],
      ok: ['الميزان توازن ✅', 'قيد صحيح 🧾', 'رصيد دائن من الشطارة 💰'], bad: ['فرق بسيط في الميزان 🧮', 'نعمل قيد تسوية ونكمّل'] }
  };

  /* ================= 2) الحركات (60+) ================= */
  /* [الاسم, الاسم بالعربي, المدة ms, إيموجي فوقه, جملة, هادية؟] */
  const MOVES = [
    ['hop', 'نطة', 700, '', '', 1], ['spin', 'لفة', 800, '', '', 1], ['flip', 'شقلباظ', 900, '', '', 0], ['dance', 'رقصة', 1600, '🎵', 'دي رقصة النجاح 🕺', 0],
    ['moon', 'مون ووك', 1800, '🕶️', '', 0], ['shake', 'رعشة', 600, '', '', 1], ['bow', 'انحناءة', 1100, '🎩', 'تحت أمرك 🎩', 1], ['stretch', 'تمطيع', 1300, '', 'تمطيعة كده ونكمّل 🙆', 1],
    ['yawn', 'تثاؤب', 1400, '🥱', 'هاااه… محتاج قهوة ☕', 1], ['nod', 'إيماءة', 600, '', '', 1], ['cheer', 'تشجيع', 1100, '🎉', '', 0], ['bigjump', 'نطة عالية', 1000, '⬆️', '', 0],
    ['djump', 'نطتين', 1200, '', '', 0], ['wiggle', 'هزة', 900, '', '', 1], ['squash', 'ضغطة', 700, '', '', 1], ['roll', 'تدحرج', 1300, '', 'ويييي 🎢', 0],
    ['cart', 'عجلة', 1200, '', '', 0], ['headbang', 'هز راس', 1000, '🤘', '', 0], ['tiptoe', 'على طراطيف صوابعه', 1300, '🤫', 'ششش… بذاكر 🤫', 1], ['run', 'جري في مكانه', 1100, '💨', '', 0],
    ['slide', 'زحلقة', 1000, '', '', 0], ['bounce', 'نطنطة', 1300, '', '', 1], ['fist', 'قبضة النصر', 900, '💪', 'يلااا 💪', 0], ['clap', 'تسقيف', 1000, '👏', 'برافو 👏', 1],
    ['think', 'تفكير', 1600, '🤔', 'ممم… خليني أفكر', 1], ['facepalm', 'كف على الوش', 1100, '🤦', '', 1], ['salute', 'تحية', 1000, '🫡', 'تمام يا فندم 🫡', 1], ['shrug', 'مش فاهم', 900, '🤷', '', 1],
    ['laugh', 'ضحك', 1200, '😂', 'هههههه 😂', 1], ['cry', 'عياط', 1400, '💧', '', 1], ['love', 'حب', 1300, '💕', '', 1], ['sneeze', 'عطسة', 1100, '🤧', 'هاتشووو! 🤧 معلش', 1],
    ['hiccup', 'زغطة', 1300, 'هِك', 'هِك! 😳', 1], ['shiver', 'برد', 1200, '🥶', 'الجو ساقع كده ليه 🥶', 1], ['sweat', 'عرقان', 1200, '💦', 'الفصل ده تقيل شوية 😅', 1], ['fire', 'نار', 1100, '🔥', '', 0],
    ['rocket', 'صاروخ', 1600, '🚀', 'طالع على الامتياز 🚀', 0], ['float', 'طفو', 2000, '☁️', '', 1], ['magic', 'سحر', 1300, '✨', 'أبرا كادابرا 🪄', 0], ['wobble', 'تمايل', 1000, '', '', 1],
    ['jelly', 'جيلي', 900, '', '', 1], ['swing', 'مرجيحة', 1400, '', '', 1], ['pend', 'بندول', 1600, '⏱️', '', 1], ['rubber', 'أستك', 900, '', '', 1],
    ['tada', 'تادا', 1000, '🎊', 'تادااا 🎊', 0], ['heart', 'دقة قلب', 1200, '❤️', '', 1], ['flash', 'وميض', 1000, '⚡', '', 0], ['zoom', 'زووم', 900, '🔍', '', 1],
    ['shrink', 'يصغر', 1000, '', '', 1], ['lookL', 'يبص شمال', 1100, '👀', '', 1], ['lookR', 'يبص يمين', 1100, '👀', '', 1], ['hide', 'يستخبى', 1500, '🙈', 'مش هنا 🙈', 1],
    ['pop', 'يطلع فجأة', 700, '❗', '', 1], ['sit', 'يقعد', 1500, '🪑', '', 1], ['kick', 'شوطة', 1000, '⚽', 'جووول ⚽', 0], ['pushup', 'ضغط', 1600, '🏋️', 'عقل سليم في جسم سليم 💪', 0],
    ['karate', 'كاراتيه', 1000, '🥋', 'هيا! 🥋', 0], ['robot', 'روبوت', 1600, '🤖', 'بيب بوب 🤖', 0], ['twist', 'تويست', 1400, '', '', 0], ['bigspin', 'لفتين', 1200, '🌀', '', 0],
    ['surprise', 'اتخض', 800, '😱', '', 1], ['dizzy', 'دايخ', 1600, '💫', 'الدنيا بتلف 💫', 1], ['doze', 'بينعس', 1800, '💤', '', 1], ['victory', 'علامة النصر', 1100, '✌️', '', 0],
    ['drum', 'طبلة', 1300, '🥁', '', 0], ['guitar', 'جيتار', 1500, '🎸', '🎶 لالالا', 0], ['juggle', 'حواة', 1600, '🤹', '', 0], ['wave', 'سلام', 1100, '👋', '', 1],
    ['peekup', 'بيبص من تحت', 1200, '', '', 1], ['shuffle', 'شافل', 1600, '🎶', '', 0], ['bunny', 'أرنب', 1300, '🐰', '', 0], ['ninja', 'نينجا', 1100, '🥷', '', 0]
  ];
  const MV = Object.fromEntries(MOVES.map(m => [m[0], m]));
  App.SANAD_MOVES = MOVES.length;
  function play(k, opt) {
    const P = self.Pal; if (!P || !P.el || !P.on()) return;
    const m = MV[k] || pick(MOVES); opt = opt || {};
    const el = P.el, cls = 'mv-' + m[0];
    MOVES.forEach(x => el.classList.remove('mv-' + x[0])); void el.offsetWidth;
    if (!reduced()) el.classList.add('mv', cls);
    if (m[3]) Char.fx(P.char(), m[3]);
    if (opt.say && (m[4] || opt.label)) P.say(m[4] || ('🎪 ' + m[1]), 'happy', 2400, true);
    clearTimeout(play.t); play.t = setTimeout(() => el.classList.remove('mv', cls), m[2] + 60);
    return m;
  }
  App.sanadMove = play;

  /* ================= ربطه بالرفيق ================= */
  function sidOf(r) {
    if (!r) return null; const L = App.LESSONS || {};
    if (['subject', 'final', 'marathon', 'recite'].includes(r.name)) return r.args[0] && App.S(r.args[0]) ? r.args[0] : (L[r.args[0]] || {}).s;
    if (['lesson', 'teach', 'board', 'exam', 'fig'].includes(r.name)) return (L[r.args[0]] || {}).s || null;
    if (r.name === 'quiz' && r.q) return r.q.s || (L[r.q.l] || {}).s || null;
    return null;
  }
  function puff(host) {
    if (reduced() || !host) return;
    const p = document.createElement('span'); p.className = 'puff'; p.innerHTML = '<i></i><i></i><i></i><i></i><i></i><b>✨</b>';
    host.appendChild(p); setTimeout(() => p.remove(), 1100);
  }
  /* يغيّر هدومه: لفة + سحابة دخان، والهدوم تتبدّل في النص */
  function change(k, intro) {
    const P = self.Pal; if (!P || !P.el) return;
    const c = P.char(); if ((c.dataset.cos || '') === (k || '')) return;
    if (!P.on() || reduced()) { dress(c, k); return; }
    P.el.classList.add('cos-chg'); puff(P.el.querySelector('.pal-c')); haptic();
    setTimeout(() => dress(c, k), 420);
    setTimeout(() => {
      P.el.classList.remove('cos-chg'); P.hop();
      if (intro && k && PER[k]) { const o = COS[k]; P.say('<b>' + o.ic + ' ' + cname() + ' ' + o.n + '</b><br>' + esc(pick(PER[k].hi())), 'happy', 4200, true); }
    }, 950);
  }
  App.sanadDress = dress; App.sanadKind = kindOf;

  if (self.Pal) {
    const P = self.Pal;
    /* الحركات العشوائية: لما يكون فاضي بيختار من الهادية، ومن القايمة من الكل */
    const rawTrick = P.trick.bind(P);
    P.trick = function (k) {
      if (k === 'peek') return rawTrick('peek');
      if (!k) { const calm = MOVES.filter(m => m[5]); return play(pick(Math.random() < 0.7 ? calm : MOVES)[0]); }
      return play(k);
    };
    /* لبس المادة لما تدخلها */
    const rawRoute = P.route.bind(P);
    const seen = new Set();
    P.route = function (r, prev) {
      rawRoute(r, prev);
      const sid = sidOf(r); if (!sid) return;
      const k = kindOf(sid); if (!k) return;
      const first = !seen.has(k); seen.add(k);
      setTimeout(() => change(k, first), prev ? 500 : 1400);
    };
    /* ردود فعل حسب الإجابات */
    const rawReact = P.react.bind(P);
    P.react = function (kind, n) {
      rawReact(kind, n);
      if (!this.on()) return;
      const k = this.char().dataset.cos;
      if (kind === 'ok' && n) {
        if (n === 3) play('dance'); else if (n === 7) play('rocket'); else if (n === 10) play('victory');
        if (n === 4 && k && PER[k] && Math.random() < 0.7) this.say(pick(PER[k].ok), 'happy', 2200, true);
      } else if (kind === 'bad' && Math.random() < 0.35) {
        play(pick(['facepalm', 'shrug', 'think']));
        if (k && PER[k] && Math.random() < 0.5) this.say(pick(PER[k].bad), 'nod', 2400, true);
      } else if (kind === 'done') play(pick(['tada', 'victory', 'cheer']));
    };
    /* القايمة: حركة مفاجأة + ورّيني المهم */
    const rawTap = P.tap.bind(P);
    P.tap = function () {
      rawTap();
      const m = this.el && this.el.querySelector('.pal-menu'); if (!m || m.hidden) return;
      const r = Router.cur || {}, add = [];
      if (['lesson', 'teach', 'final'].includes(r.name)) add.push(['📍 ورّيني المهم', () => pointNow(true)]);
      add.push(['🎪 فاجئني بحركة', () => play(pick(MOVES)[0], { say: 1, label: 1 })]);
      const k = this.char().dataset.cos;
      if (k) add.push(['👕 اقلع هدوم ' + COS[k].n, () => change(null)]);
      m.insertAdjacentHTML('beforeend', add.map((x, i) => '<button data-sn="' + i + '">' + esc(x[0]) + '</button>').join(''));
      $$('[data-sn]', m).forEach(b => b.onclick = e => { e.stopPropagation(); this.hideMenu(); add[+b.dataset.sn][1](); });
    };
    /* لو فضل ساكت شوية في الدرس: يتمطع أو يتاوب */
    let lastNudge = 0;
    setInterval(() => {
      if (!P.on() || document.hidden || P.asleep || P.menuOn || P.dragging || P.calm) return;
      const idle = now() - P.lastUser, r = Router.cur;
      if (r && ['lesson', 'teach'].includes(r.name) && idle > 45000 && idle < 95000 && now() - lastNudge > 120000) { lastNudge = now(); play(pick(['yawn', 'stretch', 'doze'])); }
    }, 5000);
  }

  /* ================= 3) العصاية: يروح يشاور على المهم ================= */
  const IMP = /⚠️|📝|⭐|🔑|مهم|بيجي في الامتحان|خد بالك|خدي بالك|مقالي/;
  function importants() {
    return $$('#view .prose blockquote, #view .prose h2, #view .prose h3, #view .md blockquote, #view .callout').filter(e => IMP.test(e.textContent));
  }
  function pointNow(force) {
    const P = self.Pal; if (!P || !P.on()) return;
    const els = importants(); if (!els.length) { if (force) P.say(g('مفيش حاجة مهمة ظاهرة هنا، انزل شوية 👇', 'مفيش حاجة مهمة ظاهرة هنا، انزلي شوية 👇'), 'think', 2600, true); return; }
    let el = els.find(e => { const r = e.getBoundingClientRect(); return r.top > 80 && r.bottom < innerHeight - 60; });
    if (!el) { el = els.find(e => e.getBoundingClientRect().top > 0) || els[0]; el.scrollIntoView({ behavior: reduced() ? 'auto' : 'smooth', block: 'center' }); }
    setTimeout(() => stickTo(el), reduced() ? 0 : 650);
  }
  function stickTo(el) {
    const P = self.Pal; if (!P || !P.on() || !el) return;
    const r = el.getBoundingClientRect(), b = P.bounds();
    /* لو فيه مكان جنب الحاجة يقف جنبها، ولو مفيش (الموبايل) يقف تحت ركنها والعصاية طالعة عليها، من غير ما يغطي الكلام */
    const side = r.left - P.size * 1.05 >= b.x0;
    const x = Math.max(b.x0, Math.min(b.x1, side ? r.left - P.size * 1.05 : r.left + 2));
    const y = Math.max(b.y0, Math.min(b.yb, side ? r.top + r.height / 2 - P.size * 0.6 : r.bottom - P.size * 0.12));
    P.pinnedTill = now() + 9000; P.walkTo(x, y); P.pointAt = now();
    const arrive = reduced() ? 0 : Math.min(3400, Math.max(600, Math.hypot(x - P.x, y - P.y) / 85 * 1000)) + 150;
    setTimeout(() => {
      if (!P.on()) return;
      App.Props && App.Props.pal('stick', 6500);
      const c = P.char(), st = c.querySelector('.prop-stick'); if (st) st.classList.add('stick-in');
      P.el.classList.add('pointing'); setTimeout(() => P.el.classList.remove('pointing'), 2600);
      el.classList.remove('pointed'); void el.offsetWidth; el.classList.add('pointed'); setTimeout(() => el.classList.remove('pointed'), 3200);
      const k = c.dataset.cos, pre = k ? COS[k].ic + ' ' : '';
      P.say(pre + pick(isF() ? ['📌 دي مهمة أوي يا قمر! ركّزي هنا', '👉 خدي بالك من دي، بتيجي في الامتحان', '⚠️ الحتة دي بيغلطوا فيها كتير', '🔑 الكلمة المفتاحية هنا، احفظيها'] : ['📌 دي مهمة أوي! ركّز هنا', '👉 خد بالك من دي، بتيجي في الامتحان', '⚠️ الحتة دي بيغلطوا فيها كتير', '🔑 الكلمة المفتاحية هنا، احفظها']), 'nod', 4200, true);
      haptic();
    }, arrive);
  }
  if (self.Pal) {
    /* العصاية التلقائية (من extra.js) بتمشي على نفس الحركة الجديدة، وبتحصل أكتر شوية */
    const P = self.Pal;
    P.point = function (el) {
      if (!this.on() || this.calm || this.menuOn || this.dragging) return;
      const t = (D() && D().settings.palTalk) || 'normal'; if (t === 'quiet') return;
      if (now() - (this.pointAt || 0) < (t === 'more' ? 45000 : 90000)) return;
      const r = el.getBoundingClientRect(); if (r.top < 70 || r.bottom > innerHeight - 40) return;
      stickTo(el);
    };
  }

  /* هدوم المادة على الشخصيات اللي جوه الصفحة كمان (الهيرو، كارت الدرس…) */
  const prevAfter = App.afterRender;
  App.afterRender = (view, r) => {
    if (prevAfter) prevAfter(view, r);
    const k = kindOf(sidOf(r)); if (!k) return;
    setTimeout(() => $$('.char', view).forEach(c => { if (!c.closest('.pal')) dress(c, k); }), 60);
  };

  /* ================= 4) المجاني: «هتشترك ولا لأ بقا؟؟» ================= */
  function nag() {
    if (document.querySelector('.nag')) return;
    const el = document.createElement('div'); el.className = 'nag'; el.setAttribute('role', 'dialog');
    const name = (D() && D().name) || '';
    const link = self.Sub && Sub.wa ? Sub.wa('السلام عليكم 👋 عايز' + (isF() ? 'ة' : '') + ' أشترك في مذاكِر 🙌' + (name ? '\nالاسم: ' + name : '')) : '#subscribe';
    el.innerHTML = '<div class="nag-in"><div class="nag-b">' + g('هتشترك ولا لأ بقا؟؟ 😤', 'هتشتركي ولا لأ بقا؟؟ 😤') + '</div><div class="nag-c">' + Char.html('', 150) + '</div>'
      + '<div class="nag-s">' + g('خلّصت امتحان ببلاش، وعجبك صح؟ 😏 المنهج كله مستنيك', 'خلّصتي امتحان ببلاش، وعجبك صح؟ 😏 المنهج كله مستنيكي') + '</div>'
      + '<div class="btns"><a class="btn nag-yes" href="' + link + '" target="_blank" rel="noopener">💚 هشترك دلوقتي</a><button class="btn gray nag-no">لأ 😶</button></div></div>';
    document.body.appendChild(el);
    const c = el.querySelector('.char'), b = el.querySelector('.nag-b');
    App.Props && App.Props.put(c, 'stick');
    requestAnimationFrame(() => el.classList.add('on'));
    setTimeout(() => { c.classList.add('angry'); Char.fx(c, '💢'); haptic('error'); }, 650);
    const close = ms => setTimeout(() => { el.classList.remove('on'); setTimeout(() => el.remove(), 350); }, ms);
    el.querySelector('.nag-no').onclick = () => {
      el.classList.add('no'); c.classList.remove('angry'); c.classList.add('sadbig');
      App.Props && App.Props.clear(c);
      b.textContent = g('ماشي… 🥺 أنا زعلت منك أوي', 'ماشي… 🥺 أنا زعلت منك أوي'); el.querySelector('.btns').style.visibility = 'hidden'; el.querySelector('.nag-s').textContent = '';
      let i = 0; const tt = setInterval(() => { Char.fx(c, '💧'); if (++i > 4) clearInterval(tt); }, 380);
      haptic(); close(2600);
    };
    el.querySelector('.nag-yes').onclick = () => {
      el.classList.add('yes'); c.classList.remove('angry'); App.Props && App.Props.put(c, 'trophy');
      Char.act(c, 'cheer'); b.textContent = g('يااااس 🥳 يلا على الواتس، محمد مستنيك!', 'يااااس 🥳 يلا على الواتس، محمد مستنيكي!');
      for (let i = 0; i < 14; i++) { const s = document.createElement('span'); s.className = 'nag-conf'; s.textContent = pick(['🎉', '✨', '💚', '⭐', '🎊']); s.style.setProperty('--x', (Math.random() * 260 - 130) + 'px'); s.style.animationDelay = (i * 0.05) + 's'; el.querySelector('.nag-c').appendChild(s); }
      beep && beep('done'); haptic('success'); close(1800);
    };
    el.addEventListener('click', e => { if (e.target === el) el.querySelector('.nag-no').click(); });
  }
  App.sanadNag = nag; App.sanadPoint = pointNow;
  const prevFinish = App.onQuizFinish;
  App.onQuizFinish = QZ => {
    if (prevFinish) prevFinish(QZ);
    try {
      if (!self.Sub || Sub.on()) return;
      if (!QZ || !QZ.qs || QZ.qs.length < 3 || (QZ.meta && QZ.meta.share)) return;
      const last = +sessionStorage.getItem('mz:nag') || 0; if (now() - last < 6 * 60000) return;
      sessionStorage.setItem('mz:nag', now());
      setTimeout(nag, 1700);
    } catch (e) { /* مفيش */ }
  };
})();
