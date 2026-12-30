/* اختبارات الاشتراك: الأكواد مربوطة بالاسم والجهاز، والأكواد الخاصة، وفك المحتوى */
const L = require('../js/license.js');
const fs = require('fs'), vm = require('vm'), path = require('path');
let pass = 0, fail = 0;
const ok = (c, m) => { if (c) pass++; else { fail++; console.log('✗ ' + m); } };
(async () => {
  const { privJwk, pubJwk, K } = await L.genKeys();
  const dev = L.newDevice(), dev2 = L.newDevice();
  const code = await L.issue({ privJwk, K, name: 'أحمد محمد', device: L.prettyDevice(dev), plan: 'term', exp: new Date('2027-02-28'), serial: 77 });
  ok(/^MZ1\./.test(code), 'شكل الكود');
  let r = await L.verify(code, { pubJwk, device: dev, name: 'احمد  محمد' }); ok(r.ok && r.serial === 77 && r.plan === 'term', 'الكود يشتغل بنفس الاسم (همزة/مسافات مختلفة)');
  ok(r.ok && Buffer.from(r.K).equals(Buffer.from(K)), 'مفتاح المحتوى يطلع صح');
  r = await L.verify(code, { pubJwk, device: dev2, name: 'أحمد محمد' }); ok(!r.ok && r.reason === 'device', 'جهاز تاني مرفوض');
  r = await L.verify(code, { pubJwk, device: dev, name: 'محمود علي' }); ok(!r.ok && r.reason === 'name', 'اسم تاني مرفوض');
  r = await L.verify(code, { pubJwk, device: dev, name: 'أحمد محمد', now: Date.parse('2027-06-01') }); ok(!r.ok && r.reason === 'expired', 'الكود بيخلص');
  const bad = code.slice(0, 30) + (code[30] === 'A' ? 'B' : 'A') + code.slice(31);
  r = await L.verify(bad, { pubJwk, device: dev, name: 'أحمد محمد' }); ok(!r.ok, 'كود متعدّل مرفوض');
  ok(L.extract('اتفضل الكود:\n' + code + '\nشكرا') === code, 'استخراج الكود من رسالة');
  // مفتاح تاني مايقدرش يطلّع كود
  const other = await L.genKeys();
  const fake = await L.issue({ privJwk: other.privJwk, K: other.K, name: 'أحمد محمد', device: dev, serial: 1 });
  r = await L.verify(fake, { pubJwk, device: dev, name: 'أحمد محمد' }); ok(!r.ok && r.reason === 'sig', 'كود من مفتاح مزيف مرفوض');
  // حزمة الأدمن
  const b = await L.makeAdminBundle('pass-123', { privJwk, K: L.b64u.enc(K) });
  ok((await L.openAdminBundle('pass-123', b)).K === L.b64u.enc(K), 'حزمة الأدمن تتفتح بكلمة السر');
  let threw = false; try { await L.openAdminBundle('wrong', b); } catch (e) { threw = true; } ok(threw, 'كلمة سر غلط مرفوضة');
  // التشفير
  const enc = await L.encryptJSON(K, { a: 1 }); ok((await L.decryptJSON(K, enc)).a === 1, 'فك المحتوى');
  // الأكواد الخاصة في المفاتيح الحقيقية
  const ctx = { self: {} }; vm.runInNewContext(fs.readFileSync(path.join(__dirname, '../js/keys.js'), 'utf8'), ctx); const KEYS = ctx.self.MZ_KEYS;
  ok(!KEYS.admin && !/privJwk|"d"\s*:/.test(fs.readFileSync(path.join(__dirname, '../js/keys.js'), 'utf8')), 'js/keys.js مفيهوش حزمة الأدمن ولا مفتاح خاص');
  ok(!(await L.tryVanity('I love you', 'اسم مش مشترك', KEYS.vanity, KEYS.vsalt)), 'اسم مش مشترك مرفوض');
  /* الباقتين بمفتاحين (الأسامي من الملف الخاص، ولو مش موجود الجزء ده بيتخطى) */
  const R = f => path.join(__dirname, '..', f), mz = f => new Uint8Array(fs.readFileSync(R(f))), no = async f => { try { await f(); return false; } catch (e) { return true; } };
  let paid = null;
  if (fs.existsSync(R('content-src/private.json'))) {
    const G = JSON.parse(fs.readFileSync(R('content-src/private.json'), 'utf8')).members;
    const pick = p => G.find(g => g.data.plan === p && g.phrase === 'mz-gate'), T = pick('term'), V = pick('vip');
    const t = await L.tryVanity(T.phrase, T.names[0], KEYS.vanity, KEYS.vsalt), v = await L.tryVanity(V.phrase, V.names[0], KEYS.vanity, KEYS.vsalt);
    ok(t && t.plan === 'term' && v && v.plan === 'vip' && t.K !== v.K, 'مفتاح 99 غير مفتاح 200');
    const kt = L.b64u.dec(t.K), kv = L.b64u.dec(v.K);
    paid = await L.decryptJSON(kt, mz('content/paid.mz')); ok(paid.subjects.mkt.questions.length > 100, 'باقة 99 بتفتح الدروس');
    ok(await no(() => L.decryptJSON(kt, mz('content/vip.mz'))), 'باقة 99 ماتفتحش المراجعات النهائية');
    for (const [n, k] of [['99', kt], ['200', kv]]) ok(await no(() => L.decryptJSON(k, mz('content/src.mz'))), 'باقة ' + n + ' ماتفتحش المصادر');
    const vip = await L.decryptJSON(kv, mz('content/vip.mz')); ok(vip.K === t.K && vip.ver === paid.ver && vip.court, 'ملف 200 جواه مفتاح الدروس والمحكمة');
    const fin = new Set([].concat(...Object.values(vip.subjects).map(s => s.lessons.map(l => l.id)))); ok(fin.size >= 6, 'المراجعات النهائية في ملف 200');
    ok(Object.values(paid.subjects).every(s => !Object.keys(s.lessons).some(l => fin.has(l)) && !s.models && !s.exam && !s.must), 'ملف 99 مفيهوش أي مراجعة نهائية');
    for (const f of fs.readdirSync(R('content/p'))) { const term = ['income-y.mz', 'stat-laws.mz'].includes(f), own = term ? kt : kv, other = term ? null : kt; const key = await L.aesKey(own); ok(/<html/i.test(new TextDecoder().decode(await L.open(key, mz('content/p/' + f)))), f + ' بتتفتح بمفتاحها'); if (other) ok(await no(async () => L.open(await L.aesKey(other), mz('content/p/' + f))), f + ' مقفولة على 99'); }
  }
  /* مفيش حاجة مكشوفة على الموقع */
  const { execSync } = require('child_process'), files = execSync('git ls-files -co --exclude-standard', { cwd: R('.') }).toString().trim().split('\n').filter(f => fs.existsSync(R(f)));
  ok(!files.some(f => /\.pdf$/i.test(f)), 'مفيش PDF'); ok(!files.some(f => /content-src|\.mz-(master|secret)/.test(f)), 'المصادر والمفاتيح مش في الريبو');
  ok(files.filter(f => /^try\/.*\.html$/.test(f) && !/law-mini/.test(f)).every(f => fs.statSync(R(f)).size < 1500), 'صفحات الامتحانات في try باب بس، من غير محتوى');
  const html = fs.readFileSync(R('index.html'), 'utf8'); ok(/Content-Security-Policy/.test(html) && !/<script>/.test(html) && !/\son\w+=/.test(html) && /connect-src 'self' https:\/\/zehocmlovlukfuyewopi\.supabase\.co;/.test(html) && !/https?:\/\//.test(html.replace(/<svg[^>]*>/g, '').replace('https://zehocmlovlukfuyewopi.supabase.co;', '')), 'سياسة الأمان شغالة ومفيش كود جوه الصفحة ولا روابط لمواقع تانية');
  { const src = files.filter(f => /\.(js|html|cjs|sql)$/.test(f) && !/^tests\//.test(f)).map(f => fs.readFileSync(R(f), 'utf8')).join('\n'); ok(!/sb_secret_[A-Za-z0-9]/.test(src) && !/eyJhbGciOi[\w-]+\.[\w-]+\./.test(src), 'مفيش مفتاح سري لقاعدة المستخدمين'); }
  // المجاني مافيهوش ملخصات الدروس المقفولة
  const fc = { self: {} }; fc.self.self = fc.self; vm.runInNewContext(fs.readFileSync(path.join(__dirname, '../js/content/free.js'), 'utf8'), fc.self);
  const free = fc.self.MZ_CONTENT; ok(free.every(s => s.lessons.filter(l => l.locked).every(l => !l.summary)), 'الدروس المقفولة فاضية في المجاني');
  ok(free.find(s => s.id === 'eco').lessons.find(l => l.id === 'ec1').locked && !free.find(s => s.id === 'eco').lessons.find(l => l.id === 'ec1').summary, 'الفصل الأول اقتصاد مقفول (مفيش فصول مجانية في سنة تانية)');
  ok(free.find(s => s.id === 'mkt').lessons.every(l => l.locked), 'التسويق: كله مقفول');
  ok(free.filter(s => !s.year).reduce((n, s) => n + s.lessons.filter(l => !l.locked).length + (s.essays || []).length, 0) === 0, 'سنة تانية: مفيش دروس ولا مقالي مجاني');
  ok(free.filter(s => s.year === 1).every(s => s.lessons.every(l => l.locked) && !(s.essays || []).length), 'سنة أولى: كله مقفول');
  if (paid) ok(fc.self.MZ_PAID_VER === paid.ver, 'رقم نسخة المحتوى متطابق');
  ok(free.every(s => !s.models && !s.exam && !s.must && !s.final), 'المجاني مفيهوش ذكر للمراجعات النهائية');
  console.log('license: ' + pass + ' ✓  ' + fail + ' ✗'); process.exit(fail ? 1 : 0);
})();
