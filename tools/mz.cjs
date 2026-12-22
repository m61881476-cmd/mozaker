#!/usr/bin/env node
/* أداة المحتوى والاشتراك:
   node tools/mz.cjs init      ← (مرة واحدة) يطلّع المفاتيح وكلمة سر الأدمن ويكتب js/keys.js و .mz-secret
   node tools/mz.cjs build     ← يقرا content-src/ ويطلّع js/content/free.js (المجاني) و content/paid.mz (المتشفّر) و content/src.mz (المصادر متشفّرة)
   node tools/mz.cjs unpack    ← يفك content/src.mz لـ content-src/ (محتاج كلمة سر الأدمن)
   node tools/mz.cjs issue "الاسم" ABCD-EFGH [term|vip] [YYYY-MM-DD]  ← يطلّع كود
   node tools/mz.cjs student "اسم الطالب الثلاثي" [term|vip] [YYYY-MM-DD]  ← كود شخصي SN-XXXX-XXXX بيفتح باسمه هو بس
   node tools/mz.cjs students  ← قايمة الأكواد الشخصية (محفوظة في content-src/students.json، مش بتترفع)
   كلمة السر من MZ_PASS أو من ملف .mz-secret (مش بيترفع على GitHub) */
const fs = require('fs'), path = require('path'), vm = require('vm');
const L = require('../js/license.js');
const ENG = require('../js/engine.js');
const ROOT = path.join(__dirname, '..'), SRC = path.join(ROOT, 'content-src');
/* سنة تانية: مفيش فصول مجانية (بطلب محمد). المجاني بس: هدية مادة الامتحان الحالية (TRIAL تحت) */
const FREE = { /* سنة أولى: الأسبوع الأول ببلاش (للتجربة) */ y1bus: ['yb1'], y1pol: ['yp1'], y1law: ['yl1', 'yl2'], y1eco: ['ye1'], y1math: ['ym1'] };
const SRC_ORDER = ['mkt.js', 'mkt-b.js', 'mkt-q1.js', 'mkt-q2.js', 'mkt-kb.js', 'mkt-bd.js', 'mkt-pr.js', 'eco.js', 'eco-b1.js', 'eco-q.js', 'eco-rev.js', 'eco-islm.js', 'eco-exam.js', 'eco-ext.js', 'law.js', 'law-b1.js', 'law-q.js', 'law-b2.js', 'law-c.js', 'law-d.js', 'law-e.js', 'law-f.js', 'law-x8.js', 'law-reg2.js', 'stat.js', 'stat-b3.js', 'stat-b7.js', 'stat-exam.js', 'prod.js', 'prod-b.js', 'prod-c.js', 'prod-exam.js', 'extra30.js', 'pol.js', 'pol-essays.js', 'pol-cut.js', 'acc.js', 'acc-boards.js', 'models.js', 'acc-models.js', 'acc-sep.js', 'acc-final.js', 'acc-exam.js', 'y1.js', 'mkt-fusha.js', 'mkt-exam.js', 'ext-update.js', 'finals.js', 'finals-ext.js'];

const pass = () => process.env.MZ_PASS || (fs.existsSync(path.join(ROOT, '.mz-secret')) ? fs.readFileSync(path.join(ROOT, '.mz-secret'), 'utf8').match(/ADMIN_PASSWORD=(\S+)/)[1] : null);
function readKeysJs() {
  const ctx = { self: {} }; vm.runInNewContext(fs.readFileSync(path.join(ROOT, 'js/keys.js'), 'utf8'), ctx);
  return ctx.self.MZ_KEYS;
}
const ADMIN_FILE = path.join(ROOT, 'tools/admin.bundle.json');
function readAdmin() { return JSON.parse(fs.readFileSync(ADMIN_FILE, 'utf8')); }
function writeKeysJs(k) {
  const pub = { pub: k.pub, vsalt: k.vsalt, vanity: k.vanity }; // العام بس: مفيش أي حاجة سرية بتنزل على الموبايل
  fs.writeFileSync(path.join(ROOT, 'js/keys.js'), '/* مفاتيح الاشتراك العامة — اتولّدت بـ tools/mz.cjs. مفيهاش أي مفتاح سري. */\nself.MZ_KEYS = ' + JSON.stringify(pub, null, 1) + ';\n');
}
async function secrets() {
  /* بديل لكلمة السر في البناء والفك بس: مفتاح المحتوى نفسه (MZ_K)، وإصدار الأكواد لسه محتاج كلمة السر */
  if (process.env.MZ_K && !pass()) { const keys = readKeysJs(); return { K: L.b64u.dec(process.env.MZ_K), pubJwk: keys.pub, keys }; }
  const p = pass(); if (!p) throw new Error('محتاج كلمة سر الأدمن: MZ_PASS أو .mz-secret');
  const keys = readKeysJs(); const a = await L.openAdminBundle(p, readAdmin());
  return { privJwk: a.privJwk, K: L.b64u.dec(a.K), pubJwk: keys.pub, keys };
}

async function init() {
  if (fs.existsSync(ADMIN_FILE) && !process.argv.includes('--force')) throw new Error('js/keys.js موجود. استخدم --force لو متأكد (هيلغي كل الأكواد القديمة)');
  const { privJwk, pubJwk, K } = await L.genKeys();
  const word = () => L.b32enc(L.rand(3)).slice(0, 4);
  const password = 'MZK-' + [word(), word(), word(), word()].join('-');
  const admin = await L.makeAdminBundle(password, { privJwk, K: L.b64u.enc(K) });
  const vsalt = L.b64u.enc(L.rand(16));
  const Kb = L.b64u.enc(K);
  const vanity = await makeVanities(Kb, vsalt);
  fs.writeFileSync(ADMIN_FILE, JSON.stringify(admin) + '\n');
  writeKeysJs({ pub: { kty: pubJwk.kty, crv: pubJwk.crv, x: pubJwk.x, y: pubJwk.y }, vsalt, vanity });
  fs.writeFileSync(path.join(ROOT, '.mz-secret'), 'ADMIN_PASSWORD=' + password + '\n');
  console.log('اتعمل. كلمة سر الأدمن في .mz-secret');
}

/** الأكواد الخاصة: «Muhammad 2007» لمحمد الشيخ بس، و«I love you» لفاطمة، و«Karim 5343» لكريم (من غير أي صلاحية أدمن) */
async function makeVanities(Kb, vsalt) {
  const vanity = [];
  const owner = [];
  for (const f of ['محمد', 'muhammad', 'mohamed', 'mohammed', 'mohammad', 'mohamad']) for (const l of ['الشيخ', 'elsheikh', 'alsheikh', 'elshaikh', 'alshaikh', 'sheikh', 'elshiekh']) owner.push(f + l);
  for (const n of owner) vanity.push(await L.makeVanity('Muhammad 2007', n, { K: Kb, plan: 'vip', who: 'owner', label: 'المخترع' }, vsalt));
  /* رسالة خاصة لفاطمة: متشفّرة جوه كودها هي بس (النص في content-src/private.json، ومابيترفعش مكشوف) */
  const PRIV = fs.existsSync(path.join(SRC, 'private.json')) ? JSON.parse(fs.readFileSync(path.join(SRC, 'private.json'), 'utf8')) : {}, FM = PRIV.fatmaMsg ? { msg: PRIV.fatmaMsg } : {};
  for (const n of ['فاطمة', 'fatma', 'fatima', 'fatema', 'fatmah']) vanity.push(await L.makeVanity('I love you', n, Object.assign({ K: Kb, plan: 'vip', who: 'fatma', label: 'فاطمة 🤍' }, FM), vsalt));
  for (const n of ['كريم', 'karim', 'kareem', 'karem']) vanity.push(await L.makeVanity('Karim 5343', n, { K: Kb, plan: 'vip', who: 'karim', label: 'كريم ⭐' }, vsalt));
  /* البوابة: الاسم لوحده بيفتح الموقع VIP للتلاتة دول بس (العبارة عامة في js/gate.js) */
  const G = 'mz-gate', GATE = [[owner, { who: 'owner', label: 'المخترع' }], /* فاطمة: بالكود «I love you» بس، مش بالاسم */
    [['كريم', 'karim', 'kareem', 'karem'], { who: 'karim', label: 'كريم ⭐' }], [['جني', 'jana', 'janna', 'jannah', 'jenny', 'gana', 'genny'], { who: 'bff', label: 'بيستو فريندو 💜' }]];
  for (const [names, p] of GATE) for (const n of names) vanity.push(await L.makeVanity(G, n, Object.assign({ K: Kb, plan: 'vip' }, p), vsalt));
  /* هاجر عادل (عربي أو إنجليزي): باقة VIP (200) لحد آخر الترم */
  const HA = ['هاجرعادل']; for (const f of ['hagar', 'hajar', 'hager', 'hagger', 'haggar']) for (const l of ['adel', 'adl', 'adil', 'aadel', 'adeel']) HA.push(f + l);
  for (const n of HA) vanity.push(await L.makeVanity(G, n, { K: Kb, plan: 'vip', who: 'hagar', label: 'هاجر ⭐', exp: '2027-02-28' }, vsalt));
  /* كود هاجر الخاص «Hagar 7319»: بيفتح VIP (200) لحد آخر الترم، بالاسم «هاجر» أو «هاجر عادل» (عربي أو إنجليزي) */
  for (const n of HA.concat(['هاجر', 'hagar', 'hajar', 'hager'])) vanity.push(await L.makeVanity('Hagar 7319', n, { K: Kb, plan: 'vip', who: 'hagar', label: 'هاجر ⭐', exp: '2027-02-28' }, vsalt));
  /* آيه مسعد ومنه توفيق (عربي أو إنجليزي): VIP لحد آخر الترم، بالاسم بس من البوابة */
  const combos = (a, b) => { const o = []; for (const x of a) for (const y of b) o.push(x + y); return o; };
  const AYA = ['ايهمسعد', 'ايامسعد'].concat(combos(['aya', 'aia', 'ayah', 'aiah', 'ayaa', 'aaya', 'aya2'], ['mosaad', 'mossad', 'mosad', 'mesaad', 'masaad', 'mosaed', 'mossaad', 'mosaaad', 'mos3ad', 'mosa3d']));
  for (const n of AYA) vanity.push(await L.makeVanity(G, n, { K: Kb, plan: 'vip', who: 'aya', label: 'آيه ⭐', exp: '2027-02-28' }, vsalt));
  const MENNA = ['منهتوفيق', 'منةتوفيق', 'مناتوفيق'].concat(combos(['menna', 'mena', 'mennah', 'menah', 'minna', 'menaa', 'mennaa'], ['tawfik', 'tawfeek', 'tawfiq', 'taufik', 'tofik', 'twfik', 'tawfek', 'tawfique', 'tawfeeq']));
  for (const n of MENNA) vanity.push(await L.makeVanity(G, n, { K: Kb, plan: 'vip', who: 'menna', label: 'منه ⭐', exp: '2027-02-28' }, vsalt));
  /* منه محمد (عربي أو إنجليزي): الاشتراك العادي (99) لحد آخر الترم */
  const MM = ['منهمحمد', 'مناmحمد'.replace('m', 'م')].concat(combos(['menna', 'mena', 'mennah', 'menah', 'minna', 'menaa', 'mennaa'], ['mohamed', 'mohammed', 'muhammad', 'mohamad', 'mohammad', 'muhamed', 'mohmed', 'mo7amed', 'mhmd', 'muhammed']));
  for (const n of MM) vanity.push(await L.makeVanity(G, n, { K: Kb, plan: 'term', who: 'mennam', label: 'منه', exp: '2027-02-28' }, vsalt));
  /* بسملة نصر (عربي أو إنجليزي): الاشتراك العادي (99) لحد آخر الترم */
  const BN = ['بسملهنصر'].concat(combos(['basmala', 'basmalah', 'basmla', 'basmlah', 'besmala', 'basmallah', 'bassmala', 'basmalla', 'bsmala'], ['nasr', 'nassr', 'nasrr', 'nsr', 'naser']));
  /* حبيبه سيد (عربي أو إنجليزي): اترقّت لـ VIP (200) لحد آخر الترم · طلب RYVYD2 */
  const HBS = ['حبيبهسيد', 'حبيبهالسيد'].concat(combos(['habiba', 'habibah', 'habeba', 'habeeba', 'habibaa', '7abiba', 'habba', 'hbiba', 'habieba'], ['sayed', 'sayyed', 'sayid', 'sayied', 'sayd', 'saied', 'saeed', 'said', 'elsayed', 'el sayed'.replace(' ', '')]));
  for (const n of HBS) vanity.push(await L.makeVanity(G, n, { K: Kb, plan: 'vip', who: 'habiba', label: 'حبيبة ⭐', exp: '2027-02-28' }, vsalt));
  for (const n of BN) vanity.push(await L.makeVanity(G, n, { K: Kb, plan: 'term', who: 'basmala', label: 'بسملة', exp: '2027-02-28' }, vsalt));
  /* آيه باشا (عربي أو إنجليزي): الاشتراك العادي (99) لحد آخر الترم */
  const AB = ['ايهباشا', 'ايا باشا'.replace(' ', '')].concat(combos(['aya', 'aia', 'ayah', 'aiah', 'ayaa', 'aaya'], ['basha', 'pasha', 'bacha', 'bashaa', 'pacha', 'basa']));
  for (const n of AB) vanity.push(await L.makeVanity(G, n, { K: Kb, plan: 'vip', who: 'ayab', label: 'آيه ⭐', exp: '2027-02-28' }, vsalt)); // اترقّت VIP (أدمن مع محمد)
  /* هبه محمود (عربي أو إنجليزي): باقة 200 VIP لحد آخر الترم + فرقعة وجولة خاصة («وقعتي على كنز») */
  const HB = ['هبهمحمود'].concat(combos(['heba', 'hiba', 'hebaa', 'hebba', 'heeba', 'hebah', 'hibah', 'hba'], ['mahmoud', 'mahmood', 'mahmud', 'ma7moud', 'mahmod', 'mahmoued', 'mahmoud2', 'mhmoud']));
  for (const n of HB) vanity.push(await L.makeVanity(G, n, { K: Kb, plan: 'vip', who: 'heba', label: 'هبه ⭐', exp: '2027-02-28' }, vsalt));
  /* منه هاني (عربي أو إنجليزي): VIP لحد آخر الترم */
  const MH = ['منههاني', 'مناهاني', 'منههانى'].concat(combos(['menna', 'mena', 'mennah', 'menah', 'minna', 'menaa', 'mennaa'], ['hany', 'hani', 'hanny', 'hanie', 'haney', 'hanee', 'hanni', 'hanyy']));
  /* يوأنا ممدوح (عربي أو إنجليزي): VIP (200) لحد آخر الترم */
  const YO = ['يوانا', 'يواننا', 'يونا', 'يوحنا'.replace('حن', 'ان')].flatMap(a => ['ممدوح', 'ممدوع'].map(b => a + b)).concat(combos(['yoanna', 'yoana', 'youanna', 'youana', 'yuanna', 'yuana', 'yoannah', 'yoanah', 'joanna', 'joana', 'iouanna', 'yowanna', 'yowana', 'youanaa', 'yoannaa'], ['mamdouh', 'mamdoh', 'mamdooh', 'mamdouhh', 'mamdoouh', 'mamdoh', 'mamduh', 'mamdou7', 'mamdo7', 'mamdouuh', 'mamdoooh']));
  for (const n of [...new Set(YO)]) vanity.push(await L.makeVanity(G, n, { K: Kb, plan: 'vip', who: 'yoanna', label: 'يوأنا ⭐', exp: '2027-02-28' }, vsalt));
  /* سالي أحمد محمد (عربي أو إنجليزي، باسمين أو تلاتة): VIP (200) لحد آخر الترم */
  const SA_F = ['سالي', 'ساللي', 'صالي'], SA_A = ['احمد', 'أحمد'], SA_M = ['', 'محمد', 'محمّد'];
  const SAe_F = ['sally', 'sali', 'salli', 'saly', 'sallie', 'sallyy', 'salie', 'sallii'], SAe_A = ['ahmed', 'ahmad', 'ahmd', 'a7med', 'ahmeed', 'ahamed'], SAe_M = ['', 'mohamed', 'mohammed', 'muhammad', 'mohamad', 'mohammad', 'muhamed', 'mohmed', 'mo7amed', 'mhmd', 'muhammed'];
  const SA = [...new Set(combos(combos(SA_F, SA_A), SA_M).concat(combos(combos(SAe_F, SAe_A), SAe_M)).concat(['sally', 'سالي']))]; /* مسجّلة نفسها في البرنامج «Sally» بس */
  for (const n of SA) vanity.push(await L.makeVanity(G, n, { K: Kb, plan: 'vip', who: 'sally', label: 'سالي ⭐', exp: '2027-02-28' }, vsalt));
  /* أمينة محمد «Amina Mohamed» (عربي أو إنجليزي): VIP (200) لحد آخر الترم */
  const AM_M = ['محمد', 'محمّد'], AMe_M = ['mohamed', 'mohammed', 'muhammad', 'mohamad', 'mohammad', 'muhamed', 'mohmed', 'mo7amed', 'mhmd', 'muhammed', 'mohamd'];
  const AM = [...new Set(combos(['امينه', 'امينة', 'امنه', 'امنة', 'آمنة', 'أمينة'], AM_M).concat(combos(['amina', 'ameena', 'aminah', 'amena', 'aminaa', 'ameenah', 'amna', 'amenah'], AMe_M)))];
  for (const n of AM) vanity.push(await L.makeVanity(G, n, { K: Kb, plan: 'vip', who: 'amina', label: 'أمينة ⭐', exp: '2027-02-28' }, vsalt));
  for (const n of MH) vanity.push(await L.makeVanity(G, n, { K: Kb, plan: 'vip', who: 'mennah', label: 'منه ⭐', exp: '2027-02-28' }, vsalt));
  /* نادية جمال (عربي أو إنجليزي): VIP لحد آخر الترم + مادة العلوم السياسية (زي هاجر) */
  const ND = ['ناديهجمال', 'ناديةجمال', 'نادياجمال'].concat(combos(['nadia', 'nadya', 'nadiaa', 'nadeia', 'nadiya', 'nadiah', 'nadyah', 'nadea'], ['gamal', 'jamal', 'gamall', 'gammal', 'gmal', 'gamel', 'jamall']));
  for (const n of ND) vanity.push(await L.makeVanity(G, n, { K: Kb, plan: 'vip', who: 'nadiag', label: 'نادية ⭐', exp: '2027-02-28' }, vsalt));
  /* مشتركين بالاسم من البوابة (الأسماء متشفّرة في content-src/private.json مش مكشوفة في الكود) */
  for (const g of PRIV.gate || []) for (const n of combos(g.first, g.last)) vanity.push(await L.makeVanity(G, n, { K: Kb, plan: g.plan, who: g.who, label: g.label, exp: g.exp }, vsalt));
  /* الأكواد الشخصية: الكود + الاسم الأول والأخير بتوع الطالب، غير كده مابيفتحش */
  for (const st of readStudents()) vanity.push(await L.makeVanity(st.code, studentKey(st.name), { K: Kb, plan: st.plan, who: 'st', label: L.firstName(st.name) + (st.plan === 'vip' ? ' ⭐' : ''), exp: st.exp || null }, vsalt));
  return vanity.sort(() => Math.random() - 0.5); // ترتيب عشوائي
}
const STUDENTS = path.join(SRC, 'students.json');
const readStudents = () => fs.existsSync(STUDENTS) ? JSON.parse(fs.readFileSync(STUDENTS, 'utf8')) : [];
/** مفتاح الطالب: الاسم الأول + الأخير لازقين بعد التوحيد (زي ما tryVanity بيجرّب) */
const studentKey = name => { const w = L.normName(name).split(' ').filter(Boolean); return w.length > 1 ? w[0] + w[w.length - 1] : w[0]; };
async function studentCmd() {
  const name = (process.argv[3] || '').trim(), plan = process.argv[4] === 'vip' ? 'vip' : 'term', exp = process.argv[5] || '2027-02-28';
  if (L.normName(name).split(' ').length < 2) throw new Error('اكتب اسم الطالب الأول والأخير على الأقل: node tools/mz.cjs student "أحمد محمد علي" [term|vip]');
  const list = readStudents(), key = studentKey(name);
  const old = list.find(x => studentKey(x.name) === key);
  if (old) console.log('⚠️ فيه كود قبل كده لنفس الاسم (' + old.name + '): ' + old.code + ' ← هيتعمل كود جديد وكمان القديم هيفضل شغال.');
  let code; do { const b = require('crypto').randomBytes(8); let x = ''; for (const c of b) x += CODE_ABC[c & 31]; code = 'SN-' + x.slice(0, 4) + '-' + x.slice(4, 8); } while (list.some(x => x.code === code));
  list.push({ name, code, plan, exp, at: new Date().toISOString().slice(0, 10) });
  fs.writeFileSync(STUDENTS, JSON.stringify(list, null, 1) + '\n');
  await vanityCmd();
  console.log('\n✅ كود ' + (plan === 'vip' ? 'VIP' : 'الترم') + ' لـ «' + name + '»:  ' + code);
  console.log('\n--- ابعته للطالب كده ---\nأهلًا ' + L.firstName(name) + ' 👋 اشتراكك في مذاكِر اتفعّل ✅\n1) افتح التطبيق ← الاشتراك\n2) اكتب اسمك: ' + name + '\n3) الصق الكود: ' + code + '\n4) دوس «فعّل»\nالكود ده باسمك إنت بس، ماحدش غيرك يقدر يفتحه 🔒');
}
async function studentsCmd() { const l = readStudents(); if (!l.length) return console.log('لسه مفيش أكواد شخصية.'); l.forEach((x, i) => console.log((i + 1) + '. ' + x.name + ' · ' + x.code + ' · ' + (x.plan === 'vip' ? 'VIP' : 'ترم') + ' · لحد ' + x.exp + ' · ' + x.at)); }
async function vanityCmd() {
  const s = await secrets(), k = s.keys;
  k.vanity = await makeVanities(L.b64u.enc(s.K), k.vsalt);
  writeKeysJs(k);
  console.log('اتعمل ' + k.vanity.length + ' كود خاص');
}

function loadSources() {
  const ctx = { self: {} }; ctx.self.self = ctx.self;
  for (const f of SRC_ORDER) vm.runInNewContext(fs.readFileSync(path.join(SRC, f), 'utf8'), ctx.self, { filename: f });
  return ctx.self.MZ_CONTENT;
}
const MODEL_FREE = 0;
const EXAM_FREE = false; /* أجزاء التجربة في الامتحان المتوقع: مقفولة دلوقتي */
const figRefs = txt => (String(txt).match(/\[\[fig:([\w-]+)\]\]/g) || []).map(m => m.slice(6, -2));

async function build() {
  const { K } = await secrets();
  const subjects = loadSources(), free = [], paid = {};
  for (const S of subjects) {
    const fr = new Set(FREE[S.id] || []), isFree = l => fr.has(l);
    S.questions = S.questions.map((q, i) => Object.assign({}, q, { k: typeof q.k === 'string' ? q.k : 'q' + i, kw: Array.isArray(q.k) ? q.k : q.kw }));
    S.cards = S.cards.map((c, i) => [c[0], c[1], c[2], 'c' + i]);
    const freeFigs = new Set(); S.lessons.filter(l => isFree(l.id)).forEach(l => figRefs(l.summary).forEach(f => freeFigs.add(f)));
    const pick = (o, keep) => Object.fromEntries(Object.entries(o || {}).filter(([k]) => keep(k)));
    const F = {
      id: S.id, year: S.year, name: S.name, short: S.short, icon: S.icon, color: S.color, kind: S.kind, tools: S.tools || [], keys: S.keys, final: S.final, finalExt: S.finalExt, partial: S.partial, rewrite: S.rewrite, only: S.only,
      /* النماذج النهائية: كلها للمشتركين بس (مفيش ولا سؤال في المجاني) */
      models: (S.models || []).map(m => ({ id: m.id, title: m.title, intro: m.intro, n: m.qs.length, open: m.open, tr: m.tr, ex: m.ex, qs: m.qs.slice(0, MODEL_FREE) })),
      /* الامتحان المتوقع: المجاني بياخد أجزاء التجربة بس، والباقي عناوين من غير أسئلة */
      exam: S.exam ? { id: S.exam.id, tr: S.exam.tr, title: S.exam.title, trial: EXAM_FREE ? S.exam.trial : [], n: S.exam.cases.reduce((a, c) => a + c.qs.length, 0),
        cases: S.exam.cases.map(c => EXAM_FREE && S.exam.trial.includes(c.id) ? c : { id: c.id, ch: c.ch, color: c.color, title: c.title, tag: c.tag, lesson: c.lesson, n: c.qs.length, locked: true }),
        essays: S.exam.essays.map(e => ({ id: e.id, ch: e.ch, color: e.color, title: e.title, src: e.src, locked: true })) } : undefined,
      lessons: S.lessons.map(l => isFree(l.id) ? Object.assign({}, l) : { id: l.id, title: l.title, source: l.source, exam: l.exam, track: l.track, summary: '', locked: true }),
      questions: S.questions.filter(q => isFree(q.l)), cards: S.cards.filter(c => isFree(c[2])), concepts: (S.concepts || []).filter(c => isFree(c.l)),
      essays: (S.essays || []).filter(e => isFree(e.l) || (EXAM_FREE && e.free)),
      essaysLocked: (S.essays || []).filter(e => !(isFree(e.l) || (EXAM_FREE && e.free))).length,
      figs: pick(S.figs, k => freeFigs.has(k)), boards: pick(S.boards, k => isFree(k)),
      lockedConcepts: (S.concepts || []).filter(c => !isFree(c.l)).concat(ENG.autoConcepts({ id: S.id, lessons: S.lessons.filter(l => !isFree(l.id)) })).map(c => ({ k: c.k, alt: c.alt, l: c.l })),
      paid: true
    };
    free.push(F);
    paid[S.id] = {
      lessons: Object.fromEntries(S.lessons.filter(l => !isFree(l.id)).map(l => [l.id, l.summary])),
      questions: S.questions.filter(q => !isFree(q.l)), cards: S.cards.filter(c => !isFree(c[2])), concepts: (S.concepts || []).filter(c => !isFree(c.l)),
      figs: pick(S.figs, k => !freeFigs.has(k)), boards: pick(S.boards, k => !isFree(k)), must: S.must, howto: S.howto,
      essays: (S.essays || []).filter(e => !(isFree(e.l) || (EXAM_FREE && e.free))),
      models: Object.fromEntries((S.models || []).map(m => [m.id, m.qs])),
      exam: S.exam
    };
  }
  /* 🎁 التجربة المجانية: مادة الامتحان الحالية بس، مفتوحة للكل لحد ما امتحانها يخلص (الباقي متشفّر زي ما هو) */
  const TRIAL = { prod: '2026-12-22T12:00:00+02:00' };
  fs.writeFileSync(path.join(ROOT, 'js/content/trial.js'), '/* التجربة المجانية (اتولّدت بـ tools/mz.cjs build): مادة الامتحان الحالية بس، ولحد ما امتحانها يخلص */\nself.MZ_TRIAL = ' + JSON.stringify({ until: TRIAL, subjects: Object.fromEntries(Object.keys(TRIAL).filter(k => paid[k]).map(k => [k, paid[k]])) }) + ';\n');
  const plain = JSON.stringify(paid), ver = L.b64u.enc((await L.sha256(new TextEncoder().encode(plain))).slice(0, 6));
  fs.mkdirSync(path.join(ROOT, 'content'), { recursive: true });
  fs.writeFileSync(path.join(ROOT, 'content/paid.mz'), Buffer.from(await L.encryptJSON(K, { ver, subjects: paid })));
  const files = Object.fromEntries(SRC_ORDER.map(f => [f, fs.readFileSync(path.join(SRC, f), 'utf8')]));
  // مولّدات حلول الأسايمنت (content-src/sol) بتتحفظ متشفّرة برضه
  if (fs.existsSync(path.join(SRC, 'private.json'))) files['private.json'] = fs.readFileSync(path.join(SRC, 'private.json'), 'utf8');
  const solDir = path.join(SRC, 'sol'); if (fs.existsSync(solDir)) for (const f of fs.readdirSync(solDir).filter(x => /\.(py|js|cjs)$/.test(x))) files['sol/' + f] = fs.readFileSync(path.join(solDir, f), 'utf8');
  fs.writeFileSync(path.join(ROOT, 'content/src.mz'), Buffer.from(await L.encryptJSON(K, { files })));
  fs.writeFileSync(path.join(ROOT, 'js/content/free.js'), '/* المحتوى المجاني (اتولّد بـ tools/mz.cjs build — ماتعدّلش هنا، عدّل في content-src) */\nself.MZ_PAID_VER = ' + JSON.stringify(ver) + ';\n(self.MZ_CONTENT = self.MZ_CONTENT || []).push(...' + JSON.stringify(free) + ');\n');
  const kb = n => (fs.statSync(path.join(ROOT, n)).size / 1024).toFixed(0) + 'KB';
  await assets(K);
  console.log('free.js ' + kb('js/content/free.js') + ' · paid.mz ' + kb('content/paid.mz') + ' · src.mz ' + kb('content/src.mz') + ' · ver ' + ver);
}

/** ملفات مدفوعة كبيرة (زي صفحات حل الأسايمنت): content-src/assets/<اسم>/*.jpg ← content/<اسم>.mz متشفّر بمفتاح المحتوى.
   الشكل: [4 بايت طول الهيدر][هيدر JSON][الصور ورا بعض] */
async function assets(Kin) {
  const K = Kin || (await secrets()).K, base = path.join(SRC, 'assets'); if (!fs.existsSync(base)) return;
  for (const name of fs.readdirSync(base)) {
    const dir = path.join(base, name); if (!fs.statSync(dir).isDirectory()) continue;
    const files = fs.readdirSync(dir).filter(f => /\.jpe?g$/i.test(f)).sort((a, b) => (+a.replace(/\D/g, '')) - (+b.replace(/\D/g, '')));
    const bufs = files.map(f => fs.readFileSync(path.join(dir, f)));
    const head = Buffer.from(JSON.stringify({ v: 1, pages: bufs.map(b => b.length) }));
    const len = Buffer.alloc(4); len.writeUInt32BE(head.length);
    const plain = Buffer.concat([len, head, ...bufs]);
    const key = await L.aesKey(K);
    fs.writeFileSync(path.join(ROOT, 'content', name + '.mz'), Buffer.from(await L.seal(key, new Uint8Array(plain))));
    console.log('asset ' + name + ': ' + files.length + ' صفحة · ' + (plain.length / 1024).toFixed(0) + 'KB');
  }
}

async function unpack() {
  const { K } = await secrets();
  const { files } = await L.decryptJSON(K, new Uint8Array(fs.readFileSync(path.join(ROOT, 'content/src.mz'))));
  fs.mkdirSync(SRC, { recursive: true });
  for (const [f, t] of Object.entries(files)) { fs.mkdirSync(path.dirname(path.join(SRC, f)), { recursive: true }); fs.writeFileSync(path.join(SRC, f), t); }
  console.log('اتفك ' + Object.keys(files).length + ' ملف في content-src/');
}

async function issue() {
  const [, , , name, device, plan = 'term', exp] = process.argv;
  const s = await secrets();
  const code = await L.issue({ privJwk: s.privJwk, K: s.K, name, device, plan, exp: exp ? new Date(exp + 'T00:00:00Z') : (process.env.MZ_FOREVER ? null : new Date('2027-02-28T00:00:00Z')), serial: process.env.MZ_SERIAL ? +process.env.MZ_SERIAL : Math.floor(Math.random() * 60000) });
  console.log(code);
}

/** يضيف مشتركين البوابة الجداد بس على keys.js من غير ما يعيد توليد الباقي (أكواد الطلاب القديمة تفضل شغالة) */
async function gateAddCmd() {
  const s = await secrets(), k = s.keys, Kb = L.b64u.enc(s.K), who = process.argv[3];
  const PRIV = JSON.parse(fs.readFileSync(path.join(SRC, 'private.json'), 'utf8'));
  const g = (PRIV.gate || []).find(x => x.who === who); if (!g) throw new Error('مفيش ' + who + ' في private.json');
  let n = 0; for (const a of g.first) for (const b of g.last) { k.vanity.push(await L.makeVanity('mz-gate', a + b, { K: Kb, plan: g.plan, who: g.who, label: g.label, exp: g.exp }, k.vsalt)); n++; }
  writeKeysJs(k); console.log('اتضاف ' + n + ' لـ ' + g.label);
}
const cmd = process.argv[2];
/** سوبابيز: بيطلّع ملف SQL (الجداول + دالة التفعيل + الأكواد) وقايمة الأكواد — في content-src/supabase (مش بيترفع على جيت هب) */
const CODE_ABC = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
function newCode() { const b = require('crypto').randomBytes(12); let s = ''; for (const x of b) s += CODE_ABC[x & 31]; return 'MZ-' + s.slice(0, 4) + '-' + s.slice(4, 8) + '-' + s.slice(8, 12); }
async function supaCmd() {
  const { K } = await secrets();
  const dir = path.join(SRC, 'supabase'); fs.mkdirSync(dir, { recursive: true });
  const rows = [];
  for (let i = 1; i <= 90; i++) rows.push({ serial: i, plan: 'term', exp: '2027-02-28', note: '' });
  for (let i = 91; i <= 100; i++) rows.push({ serial: i, plan: 'vip', exp: '2027-02-28', note: 'VIP مدفوع (200 ج) لحد آخر الترم' });
  rows.push({ serial: 65001, plan: 'vip', exp: null, note: 'چني علي أنور (بيستو فريندو)' });
  rows.forEach(r => r.code = newCode());
  const q = s => s == null ? 'null' : "'" + String(s).replace(/'/g, "''") + "'";
  const sql = `-- مذاكِر: أكواد بتشتغل مرة واحدة بس. الصق الملف ده كله في Supabase ← SQL Editor ← Run
create table if not exists public.mz_codes (
  code text primary key,
  serial int unique not null,
  plan text not null check (plan in ('term','vip')),
  exp date,
  note text,
  device text,
  name text,
  used_at timestamptz,
  revoked boolean not null default false
);
create table if not exists public.mz_secret (id int primary key, k text not null);
alter table public.mz_codes enable row level security;
alter table public.mz_secret enable row level security;
-- مفيش أي policy: محدش من برّه يقدر يقرا أو يعدّل الجدولين. الدخول بس من الدالتين اللي تحت.
revoke all on public.mz_codes, public.mz_secret from anon, authenticated;

create or replace function public.mz_redeem(p_code text, p_device text, p_name text)
returns json language plpgsql security definer set search_path = public as $$
declare r public.mz_codes; k text;
begin
  if p_code is null or p_device is null or length(p_device) < 6 then return json_build_object('ok', false, 'reason', 'bad'); end if;
  select * into r from public.mz_codes where code = upper(trim(p_code)) for update;
  if not found then perform pg_sleep(0.5); return json_build_object('ok', false, 'reason', 'bad'); end if;
  if r.revoked then return json_build_object('ok', false, 'reason', 'revoked'); end if;
  if r.used_at is not null and r.device <> p_device then return json_build_object('ok', false, 'reason', 'used'); end if;
  if r.exp is not null and r.exp < current_date then return json_build_object('ok', false, 'reason', 'expired'); end if;
  if r.used_at is null then
    update public.mz_codes set used_at = now(), device = p_device, name = left(p_name, 80) where code = r.code;
  end if;
  select s.k into k from public.mz_secret s where id = 1;
  return json_build_object('ok', true, 'plan', r.plan, 'exp', r.exp, 'serial', r.serial, 'k', k);
end $$;

create or replace function public.mz_status(p_code text, p_device text)
returns json language sql security definer set search_path = public as $$
  select json_build_object('ok', coalesce((select not revoked and device = p_device from public.mz_codes where code = upper(trim(p_code))), false));
$$;

revoke all on function public.mz_redeem(text, text, text), public.mz_status(text, text) from public;
grant execute on function public.mz_redeem(text, text, text), public.mz_status(text, text) to anon, authenticated;

insert into public.mz_secret (id, k) values (1, ${q(L.b64u.enc(K))}) on conflict (id) do update set k = excluded.k;
insert into public.mz_codes (code, serial, plan, exp, note) values
${rows.map(r => '  (' + [q(r.code), r.serial, q(r.plan), q(r.exp), q(r.note || null)].join(', ') + ')').join(',\n')}
on conflict (serial) do nothing;
`;
  fs.writeFileSync(path.join(dir, 'setup.sql'), sql);
  const csv = '﻿' + [['رقم', 'النوع', 'الكود', 'ملاحظة']].concat(rows.map(r => [r.serial, r.plan === 'vip' ? 'VIP' : 'ترم', r.code, r.note])).map(x => x.join(',')).join('\n') + '\n';
  fs.writeFileSync(path.join(dir, 'codes.csv'), csv);
  console.log('اتعمل: content-src/supabase/setup.sql و codes.csv (' + rows.length + ' كود)');
}

({ init, build, unpack, issue, assets: () => assets(), vanity: vanityCmd, supa: supaCmd, student: studentCmd, students: studentsCmd, 'gate-add': gateAddCmd }[cmd] || (async () => console.log('الأوامر: init | build | unpack | issue')))().catch(e => { console.error('✗ ' + e.message); process.exit(1); });
