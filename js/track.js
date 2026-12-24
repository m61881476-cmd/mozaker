/* مذاكِر — سجل المستخدمين: مين بيستخدم البرنامج (الاسم، الباقة، المسار، نوع الجهاز، وآخر مرة فتح).
   - بيتبعت مرة واحدة في اليوم لكل جهاز، لقاعدة بيانات محمد. الجدول للكتابة بس من البرنامج: محدش يقدر يقراه غير صاحبه (tools/users.sql).
   - مفيش درجات ولا إجابات ولا رقم موبايل ولا مكان. وصفحة الدخول بتقول للطالب إن اسمه بيتسجل.
   - لما CFG.url أو CFG.key يبقى فاضي، الملف ده مابيبعتش أي حاجة. المفتاح هنا publishable (عام)، وممنوع service_role.
   - عند التشغيل: زوّد الرابط في connect-src في index.html. */
(function () {
  'use strict';
  const CFG = { url: 'https://zehocmlovlukfuyewopi.supabase.co', key: 'sb_publishable_0e2ZGczDavwmKJjpMmWnAg_nH4D1UE2' };
  const LS = { get: k => { try { return localStorage.getItem(k); } catch (e) { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch (e) { /* */ } } };
  const on = () => !!(CFG.url && CFG.key);
  const dev = () => { let d = LS.get('mz:tid'); if (!d) { d = [...crypto.getRandomValues(new Uint8Array(12))].map(b => b.toString(16).padStart(2, '0')).join(''); LS.set('mz:tid', d); } return d; };
  const kind = () => { const u = navigator.userAgent; return /iPhone|iPad/.test(u) ? 'آيفون' : /Android/.test(u) ? 'أندرويد' : /Windows/.test(u) ? 'ويندوز' : /Mac/.test(u) ? 'ماك' : 'تاني'; };
  const track = () => { const d = self.UI && UI.Store && UI.Store.data; return d && d.track === 'ext' ? 'انتساب' : d && d.track === 'reg' ? 'انتظام' : ''; };
  async function send(name, status) {
    if (!on()) return false;
    try {
      const r = await fetch(CFG.url + '/rest/v1/rpc/mz_seen', { method: 'POST', keepalive: true, headers: { apikey: CFG.key, 'Content-Type': 'application/json' },
        body: JSON.stringify({ p_dev: dev(), p_name: String(name || '').trim().slice(0, 80) || '؟', p_status: String(status || '').slice(0, 60), p_track: track(), p_kind: kind() }) });
      return r.ok;
    } catch (e) { return false; }
  }
  /** مرة في اليوم، ولو الاسم أو الباقة اتغيروا */
  async function once(name, status) {
    const k = new Date().toLocaleDateString('en-CA') + '|' + name + '|' + status + '|' + track();
    if (!on() || LS.get('mz:logged') === k) return;
    if (await send(name, status)) LS.set('mz:logged', k);
  }
  self.MZTrack = { send, once, dev, on };
})();
