#!/usr/bin/env node
/* أداة المحتوى والاشتراك:
   node tools/mz.cjs build     ← يقرا content-src/ ويطلّع js/content/free.js (المجاني) و content/paid.mz (المتشفّر) و content/src.mz (المصادر متشفّرة)
   node tools/mz.cjs unpack    ← يفك content/src.mz لـ content-src/ (محتاج كلمة سر الأدمن)
   node tools/mz.cjs issue "الاسم" ABCD-EFGH [term|vip] [YYYY-MM-DD]  ← يطلّع كود
   node tools/mz.cjs student "اسم الطالب الثلاثي" [term|vip] [YYYY-MM-DD]  ← كود شخصي SN-XXXX-XXXX بيفتح باسمه هو بس
   node tools/mz.cjs students  ← قايمة الأكواد الشخصية (محفوظة في content-src/students.json، مش بتترفع)
   المفاتيح (3): الدروس (باقة 99) · المراجعات النهائية (باقة 200) · المصادر. التلاتة جوه tools/keys.mz متشفّرين بالمفتاح الرئيسي.
   المفتاح الرئيسي من MZ_M أو من ملف .mz-master (مش بيترفع على GitHub أبدًا). من غيره مفيش بناء ولا فك.
   كلمة السر (MZ_PASS أو .mz-secret) لإصدار الأكواد الموقّعة بس */
const fs = require('fs'), path = require('path'), vm = require('vm');
const L = require('../js/license.js');
const ENG = require('../js/engine.js');
const ROOT = path.join(__dirname, '..'), SRC = path.join(ROOT, 'content-src');
/* سنة تانية: مفيش فصول مجانية (بطلب محمد). المجاني بس: هدية مادة الامتحان الحالية (TRIAL تحت) */
const FREE = {}; /* مفيش فصول مجانية خالص (سنة أولى وتانية)، بطلب محمد. المجاني الوحيد: هدية مادة الامتحان (TRIAL) */
const SRC_ORDER = ['mkt.js', 'mkt-b.js', 'mkt-q1.js', 'mkt-q2.js', 'mkt-kb.js', 'mkt-bd.js', 'mkt-pr.js', 'eco.js', 'eco-b1.js', 'eco-q.js', 'eco-rev.js', 'eco-islm.js', 'eco-exam.js', 'eco-ext.js', 'law.js', 'law-b1.js', 'law-q.js', 'law-b2.js', 'law-c.js', 'law-d.js', 'law-e.js', 'law-f.js', 'law-x8.js', 'law-reg2.js', 'law-h100.js', 'law-roast.js', 'stat.js', 'stat-b3.js', 'stat-b7.js', 'stat-exam.js', 'prod.js', 'prod-b.js', 'prod-c.js', 'prod-exam.js', 'extra30.js', 'pol.js', 'pol-essays.js', 'pol-cut.js', 'acc.js', 'acc-boards.js', 'models.js', 'acc-models.js', 'acc-sep.js', 'acc-final.js', 'acc-exam.js', 'y1.js', 'mkt-fusha.js', 'mkt-exam.js', 'mkt-keys.js', 'ext-update.js', 'finals.js', 'finals-ext.js', 'stat-reg.js', 'stat-ext.js'];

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
const TIERS = path.join(ROOT, 'tools/keys.mz'), MASTER = path.join(ROOT, '.mz-master');
const master = () => (process.env.MZ_M || (fs.existsSync(MASTER) ? fs.readFileSync(MASTER, 'utf8') : '')).trim();
/** K: مفتاح الدروس · V: مفتاح المراجعات النهائية (VIP) · M: الرئيسي (المصادر) */
async function secrets() {
  if (!master()) throw new Error('محتاج المفتاح الرئيسي: MZ_M أو ملف .mz-master (مفتاح MZ_K القديم مبقاش بيبني)');
  const M = L.b64u.dec(master()), t = await L.decryptJSON(M, new Uint8Array(fs.readFileSync(TIERS)));
  const keys = readKeysJs(), out = { K: L.b64u.dec(t.K), V: L.b64u.dec(t.V), M, pubJwk: keys.pub, keys };
  if (pass()) out.privJwk = (await L.openAdminBundle(pass(), readAdmin())).privJwk;
  return out;
}
/** مرة واحدة: يعمل مفتاح VIP والمفتاح الرئيسي، ويسيب مفتاح الدروس زي ما هو (MZ_K) */
async function tiersCmd() {
  if (fs.existsSync(TIERS)) throw new Error('tools/keys.mz موجود');
  const M = L.rand(32), V = L.rand(32); if (!process.env.MZ_K) throw new Error('محتاج MZ_K');
  fs.writeFileSync(TIERS, Buffer.from(await L.encryptJSON(M, { K: process.env.MZ_K.trim(), V: L.b64u.enc(V) })));
  fs.writeFileSync(MASTER, L.b64u.enc(M) + '\n', { mode: 0o600 }); console.log('اتعمل tools/keys.mz و .mz-master');
}

/** الأكواد الخاصة: الأسامي والعبارات في content-src/private.json (مش هنا، ومابتترفعش مكشوفة).
    باقة 99 بتشيل مفتاح الدروس، وباقة 200 بتشيل مفتاح VIP (ومفتاح الدروس جوه ملف VIP نفسه) */
async function makeVanities(kt, kv, vsalt) {
  const PRIV = JSON.parse(fs.readFileSync(path.join(SRC, 'private.json'), 'utf8')), jobs = [], seen = new Set();
  const add = (phrase, name, d) => { const id = L.normPhrase(phrase) + '|' + L.normPhrase(name); if (seen.has(id)) return; seen.add(id); jobs.push([phrase, name, Object.assign({ K: d.plan === 'vip' ? kv : kt }, d)]); };
  for (const g of PRIV.members || []) for (const n of g.names) add(g.phrase, n, g.data);
  for (const st of readStudents()) for (const n of [studentKey(st.name)].concat(st.alt || [])) add(st.code, n, { plan: st.plan, who: 'st', label: L.firstName(st.name) + (st.plan === 'vip' ? ' ⭐' : ''), exp: st.exp || null });
  /* «mz-up»: أسامي دخلت بكود خاص ومش موجودة في الدخول بالاسم. بيستخدمها البرنامج لوحده يجدّد مفتاح باقة 200 القديم (js/sub.js) */
  for (const [ph, n, d] of jobs.slice()) if (d.plan === 'vip' && ph !== 'mz-gate' && ph !== 'I love you' && !seen.has(L.normPhrase('mz-gate') + '|' + L.normPhrase(n))) add('mz-up', n, d);
  const out = []; for (let i = 0; i < jobs.length; i += 8) out.push(...await Promise.all(jobs.slice(i, i + 8).map(j => L.makeVanity(j[0], j[1], j[2], vsalt))));
  return out.map(v => [Math.random(), v]).sort((x, y) => x[0] - y[0]).map(x => x[1]);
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
  k.vanity = await makeVanities(L.b64u.enc(s.K), L.b64u.enc(s.V), k.vsalt);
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
  const sec = await secrets(), { K, V, M } = sec;
  const subjects = loadSources(), free = [], paid = {}, vip = {};
  for (const S of subjects) {
    const fr = new Set(FREE[S.id] || []), isFree = l => fr.has(l);
    /* المراجعات النهائية (باقة 200 بس): دروس المراجعة وأسئلتها وبطاقاتها، والنماذج، والامتحان المتوقع، و«حتمًا هتيجي» */
    const fin = new Set([S.final, S.finalExt].filter(Boolean)), isVip = l => fin.has(l);
    S.questions = S.questions.map((q, i) => Object.assign({}, q, { k: typeof q.k === 'string' ? q.k : 'q' + i, kw: Array.isArray(q.k) ? q.k : q.kw }));
    S.cards = S.cards.map((c, i) => [c[0], c[1], c[2], 'c' + i]);
    const freeFigs = new Set(); S.lessons.filter(l => isFree(l.id)).forEach(l => figRefs(l.summary).forEach(f => freeFigs.add(f)));
    const pick = (o, keep) => Object.fromEntries(Object.entries(o || {}).filter(([k]) => keep(k)));
    const F = {
      id: S.id, year: S.year, name: S.name, short: S.short, icon: S.icon, color: S.color, kind: S.kind, tools: S.tools || [], keys: S.keys, partial: S.partial, rewrite: S.rewrite, only: S.only,
      lessons: S.lessons.filter(l => !isVip(l.id)).map(l => isFree(l.id) ? Object.assign({}, l) : { id: l.id, title: l.title, source: l.source, exam: l.exam, track: l.track, summary: '', locked: true }),
      questions: S.questions.filter(q => isFree(q.l)), cards: S.cards.filter(c => isFree(c[2])), concepts: (S.concepts || []).filter(c => isFree(c.l)),
      essays: (S.essays || []).filter(e => isFree(e.l) || (EXAM_FREE && e.free)),
      essaysLocked: (S.essays || []).filter(e => !isFree(e.l) && !isVip(e.l)).length,
      figs: pick(S.figs, k => freeFigs.has(k)), boards: pick(S.boards, k => isFree(k)),
      lockedConcepts: (S.concepts || []).filter(c => !isFree(c.l) && !isVip(c.l)).concat(ENG.autoConcepts({ id: S.id, lessons: S.lessons.filter(l => !isFree(l.id) && !isVip(l.id)) })).map(c => ({ k: c.k, alt: c.alt, l: c.l })),
      paid: true
    };
    free.push(F);
    /* رسمة أو بورد مستخدمين في المراجعة النهائية بس: يروحوا مع الـVIP */
    const used = new Set(); S.lessons.filter(l => !isVip(l.id)).forEach(l => figRefs(l.summary).forEach(f => used.add(f)));
    const vf = new Set(); S.lessons.filter(l => isVip(l.id)).forEach(l => figRefs(l.summary).forEach(f => { if (!used.has(f)) vf.add(f); }));
    const T = l => !isFree(l) && !isVip(l);
    paid[S.id] = {
      lessons: Object.fromEntries(S.lessons.filter(l => T(l.id)).map(l => [l.id, l.summary])),
      questions: S.questions.filter(q => T(q.l)), cards: S.cards.filter(c => T(c[2])), concepts: (S.concepts || []).filter(c => T(c.l)),
      figs: pick(S.figs, k => !freeFigs.has(k) && !vf.has(k)), boards: pick(S.boards, k => T(k)),
      essays: (S.essays || []).filter(e => T(e.l))
    };
    vip[S.id] = {
      final: S.final, finalExt: S.finalExt, must: S.must, howto: S.howto, models: S.models || [], exam: S.exam,
      lessons: S.lessons.map((l, i) => isVip(l.id) ? Object.assign({ at: i }, l) : null).filter(Boolean),
      questions: S.questions.filter(q => isVip(q.l)), cards: S.cards.filter(c => isVip(c[2])), concepts: (S.concepts || []).filter(c => isVip(c.l)),
      figs: pick(S.figs, k => vf.has(k)), boards: pick(S.boards, k => isVip(k)), essays: (S.essays || []).filter(e => isVip(e.l))
    };
  }
  fs.writeFileSync(path.join(ROOT, 'js/content/trial.js'), '/* مفيش محتوى مجاني مفتوح دلوقتي */\nself.MZ_TRIAL = null;\n');
  /* بيانات محكمة القانون (سَنَد المحامي): مراجعة نهائية، فبتروح مع الـVIP */
  const court = JSON.parse(fs.readFileSync(path.join(SRC, 'court.json'), 'utf8'));
  const plain = JSON.stringify([paid, vip, court]), ver = L.b64u.enc((await L.sha256(new TextEncoder().encode(plain))).slice(0, 6));
  fs.mkdirSync(path.join(ROOT, 'content'), { recursive: true });
  fs.writeFileSync(path.join(ROOT, 'content/paid.mz'), Buffer.from(await L.encryptJSON(K, { ver, subjects: paid })));
  fs.writeFileSync(path.join(ROOT, 'content/vip.mz'), Buffer.from(await L.encryptJSON(V, { ver, K: L.b64u.enc(K), subjects: vip, court })));
  const files = Object.fromEntries(SRC_ORDER.map(f => [f, fs.readFileSync(path.join(SRC, f), 'utf8')]));
  // مولّدات حلول الأسايمنت (content-src/sol) بتتحفظ متشفّرة برضه
  if (fs.existsSync(path.join(SRC, 'private.json'))) files['private.json'] = fs.readFileSync(path.join(SRC, 'private.json'), 'utf8');
  const solDir = path.join(SRC, 'sol'); if (fs.existsSync(solDir)) for (const f of fs.readdirSync(solDir).filter(x => /\.(py|js|cjs)$/.test(x))) files['sol/' + f] = fs.readFileSync(path.join(solDir, f), 'utf8');
  for (const f of ['court.json', 'students.json']) if (fs.existsSync(path.join(SRC, f))) files[f] = fs.readFileSync(path.join(SRC, f), 'utf8');
  for (const f of fs.readdirSync(PAGES)) files['pages/' + f] = fs.readFileSync(path.join(PAGES, f), 'utf8');
  fs.writeFileSync(path.join(ROOT, 'content/src.mz'), Buffer.from(await L.encryptJSON(M, { files })));
  fs.writeFileSync(path.join(ROOT, 'js/content/free.js'), '/* المحتوى المجاني (اتولّد بـ tools/mz.cjs build — ماتعدّلش هنا، عدّل في content-src) */\nself.MZ_PAID_VER = ' + JSON.stringify(ver) + ';\nself.MZ_COUNTS = ' + JSON.stringify({ lessons: Object.values(paid).reduce((a, s) => a + Object.keys(s.lessons).length, 0), questions: Object.values(paid).reduce((a, s) => a + s.questions.length, 0), modelQ: Object.values(vip).reduce((a, s) => a + s.models.reduce((x, m) => x + m.qs.length, 0), 0) }) + ';\n(self.MZ_CONTENT = self.MZ_CONTENT || []).push(...' + JSON.stringify(free) + ');\n');
  const kb = n => (fs.statSync(path.join(ROOT, n)).size / 1024).toFixed(0) + 'KB';
  await assets(K);
  await pages(sec);
  console.log('free.js ' + kb('js/content/free.js') + ' · paid.mz ' + kb('content/paid.mz') + ' · vip.mz ' + kb('content/vip.mz') + ' · src.mz ' + kb('content/src.mz') + ' · ver ' + ver);
}

/** صفحات الامتحانات والمحكمة: المصدر في content-src/pages، وبتترفع متشفّرة في content/p. وفي try/ صفحة صغيرة بتفكها للمشترك بس */
const PAGES = path.join(SRC, 'pages'), TERM_PAGES = new Set(['income-y', 'stat-laws']);
async function pages({ K, V }) {
  const out = path.join(ROOT, 'content/p'); fs.rmSync(out, { recursive: true, force: true }); fs.mkdirSync(out, { recursive: true });
  const list = fs.readdirSync(PAGES).filter(f => f.endsWith('.html')).map(f => f.slice(0, -5));
  for (const n of list) {
    const term = TERM_PAGES.has(n), te = new TextEncoder();
    fs.writeFileSync(path.join(out, n + '.mz'), Buffer.from(await L.seal(await L.aesKey(term ? K : V), te.encode(fs.readFileSync(path.join(PAGES, n + '.html'), 'utf8')))));
    if (!term) fs.writeFileSync(path.join(ROOT, 'try', n + '.html'), stub(n));
  }
  console.log('صفحات متشفّرة: ' + list.length);
}
const stub = n => `<!doctype html>
<html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="robots" content="noindex,nofollow"><meta name="referrer" content="no-referrer"><title>مذاكِر</title>
<link rel="icon" href="../icons/favicon-32.png"><link rel="stylesheet" href="../css/vault.css"></head>
<body data-page="${n}"><main id="vault"><p>ثانية واحدة…</p></main><script src="../js/license.js"></script><script src="../js/vault.js"></script></body></html>
`;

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
  const { M } = await secrets();
  const { files } = await L.decryptJSON(M, new Uint8Array(fs.readFileSync(path.join(ROOT, 'content/src.mz'))));
  fs.mkdirSync(SRC, { recursive: true });
  for (const [f, t] of Object.entries(files)) { fs.mkdirSync(path.dirname(path.join(SRC, f)), { recursive: true }); fs.writeFileSync(path.join(SRC, f), t); }
  console.log('اتفك ' + Object.keys(files).length + ' ملف في content-src/');
}

async function issue() {
  const [, , , name, device, plan = 'term', exp] = process.argv;
  const s = await secrets(); if (!s.privJwk) throw new Error('إصدار الأكواد محتاج كلمة سر الأدمن');
  const code = await L.issue({ privJwk: s.privJwk, K: plan === 'vip' ? s.V : s.K, name, device, plan, exp: exp ? new Date(exp + 'T00:00:00Z') : (process.env.MZ_FOREVER ? null : new Date('2027-02-28T00:00:00Z')), serial: process.env.MZ_SERIAL ? +process.env.MZ_SERIAL : Math.floor(Math.random() * 60000) });
  console.log(code);
}

const cmd = process.argv[2];
/** سوبابيز: بيطلّع ملف SQL (الجداول + دالة التفعيل + الأكواد) وقايمة الأكواد — في content-src/supabase (مش بيترفع على جيت هب) */
const CODE_ABC = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
function newCode() { const b = require('crypto').randomBytes(12); let s = ''; for (const x of b) s += CODE_ABC[x & 31]; return 'MZ-' + s.slice(0, 4) + '-' + s.slice(4, 8) + '-' + s.slice(8, 12); }
async function supaCmd() {
  const { K, V } = await secrets();
  const dir = path.join(SRC, 'supabase'); fs.mkdirSync(dir, { recursive: true });
  const rows = [];
  for (let i = 1; i <= 90; i++) rows.push({ serial: i, plan: 'term', exp: '2027-02-28', note: '' });
  for (let i = 91; i <= 100; i++) rows.push({ serial: i, plan: 'vip', exp: '2027-02-28', note: 'VIP مدفوع (200 ج) لحد آخر الترم' });
  rows.push({ serial: 65001, plan: 'vip', exp: null, note: 'حساب خاص' });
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
  select s.k into k from public.mz_secret s where id = case when r.plan = 'vip' then 2 else 1 end;
  return json_build_object('ok', true, 'plan', r.plan, 'exp', r.exp, 'serial', r.serial, 'k', k);
end $$;

create or replace function public.mz_status(p_code text, p_device text)
returns json language sql security definer set search_path = public as $$
  select json_build_object('ok', coalesce((select not revoked and device = p_device from public.mz_codes where code = upper(trim(p_code))), false));
$$;

revoke all on function public.mz_redeem(text, text, text), public.mz_status(text, text) from public;
grant execute on function public.mz_redeem(text, text, text), public.mz_status(text, text) to anon, authenticated;

insert into public.mz_secret (id, k) values (1, ${q(L.b64u.enc(K))}), (2, ${q(L.b64u.enc(V))}) on conflict (id) do update set k = excluded.k;
insert into public.mz_codes (code, serial, plan, exp, note) values
${rows.map(r => '  (' + [q(r.code), r.serial, q(r.plan), q(r.exp), q(r.note || null)].join(', ') + ')').join(',\n')}
on conflict (serial) do nothing;
`;
  fs.writeFileSync(path.join(dir, 'setup.sql'), sql);
  const csv = '﻿' + [['رقم', 'النوع', 'الكود', 'ملاحظة']].concat(rows.map(r => [r.serial, r.plan === 'vip' ? 'VIP' : 'ترم', r.code, r.note])).map(x => x.join(',')).join('\n') + '\n';
  fs.writeFileSync(path.join(dir, 'codes.csv'), csv);
  console.log('اتعمل: content-src/supabase/setup.sql و codes.csv (' + rows.length + ' كود)');
}

({ tiers: tiersCmd, pages: async () => pages(await secrets()), build, unpack, issue, assets: () => assets(), vanity: vanityCmd, supa: supaCmd, student: studentCmd, students: studentsCmd }[cmd] || (async () => console.log('الأوامر: build | unpack | vanity | student | issue')))().catch(e => { console.error('✗ ' + e.message); process.exit(1); });
