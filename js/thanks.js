/* مشوار الفاينل + شكرًا:
   1) «مشوار الفاينل» في الرئيسية: الـ6 مواد، واللي امتحانها خلص (بعد الساعة 12) بيتشطب بعلامة صح، وعداد «2 من 6 خلصوا».
   2) كارت «شكرًا إنك معانا» وشاشته: سَنَد بلبسه الجديد (المحامي والمحاسب والمهندس والبطل)، تقييم من 10 ودقة التوقعات
      ورأيك يتبعت لمحمد على واتساب (إنت اللي بتدوس إرسال)، وسَنَد ومذاكِر بالأرقام، وفيديو تطور نسخ سَنَد.
   الشاشة بتظهر لوحدها مرة واحدة (mz:thanks1)، وبعد كده من الكارت. ?thanks بيعرضها للتجربة. */
(function () {
  'use strict';
  if (typeof document === 'undefined' || !self.App) return;
  const U = self.UI || {}, Router = U.Router, B = self.MZBrief;
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const D = () => U.Store && U.Store.data;
  const get = (k, d) => { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } };
  const set = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* */ } };
  const DAYS = ['الأحد', 'الاتنين', 'التلات', 'الأربع', 'الخميس', 'الجمعة', 'السبت'];
  const day = x => { const d = new Date(x.d + 'T12:00:00+02:00'); return DAYS[d.getUTCDay()] + ' ' + d.getUTCDate() + '/' + (d.getUTCMonth() + 1); };

  /* ---------- مشوار الفاينل ---------- */
  App.journeyHTML = () => {
    if (!B || App.YEAR !== '2') return '';
    const now = Date.now(), ex = B.EXAMS, done = ex.filter(x => B.endOf(x) <= now), cur = B.current(now);
    if (!cur && done.length === ex.length && now - B.endOf(ex[ex.length - 1]) > 7 * 864e5) return '';
    const rows = ex.map(x => {
      const ok = B.endOf(x) <= now, c = cur && cur.id === x.id;
      return '<li class="jr' + (ok ? ' ok' : '') + (c ? ' cur' : '') + '" style="--c:' + x.c + '"><span class="jd">' + (ok ? '<svg viewBox="0 0 20 20" width="13" height="13"><path d="M5 10.5l3.2 3.2L15 7" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>' : x.e) + '</span><span class="jn"><b>' + esc(x.n) + '</b><small>' + day(x) + '</small></span><em>' + (ok ? 'خلصت ✓' : c ? 'الجاية' : '') + '</em></li>';
    }).join('');
    return '<div class="card journey mb"><div class="jh"><b>مشوار الفاينل</b><span><i>' + done.length + '</i> من ' + ex.length + ' خلصوا' + (done.length ? ' 🎉' : '') + '</span></div><div class="jbar"><i style="width:' + (done.length / ex.length * 100) + '%"></i></div><ol>' + rows + '</ol></div>';
  };

  /* ---------- شكرًا ---------- */
  const WHO = [['lawyer', 'المحامي'], ['accountant', 'المحاسب'], ['engineer', 'المهندس'], ['hero', 'البطل']];
  /* أرقام حقيقية من سجل تحديثات مذاكِر ودُفعة لحد 22/12 */
  const UPDATES = 269, VERSIONS = 8, FIRST = Date.parse('2026-11-05T00:00:00+02:00');
  App.thanksCard = () => (new Date().toLocaleDateString('en-CA', { timeZone: 'Africa/Cairo' }) > '2027-01-06' ? '' : '<button class="card tap thxcard mb" data-thanks><span class="tc">' + WHO.slice(1, 3).map(w => '<img src="icons/sanad-' + w[0] + '.png" alt="">').join('') + '</span><span style="flex:1"><b>شكرًا إنك معانا 🤍</b><span class="note" style="display:block">قيّم سَنَد، وشوف مذاكِر بالأرقام وفيديو تطور سَنَد</span></span><span class="chev-t">‹</span></button>');

  function stats() {
    const d = D() || {}, a = d.attempts || [], days = d.days || {};
    const ok = a.filter(x => x.ok).length, mins = Object.keys(days).reduce((n, k) => n + ((days[k] || {}).min || 0), 0);
    const act = Object.keys(days).filter(k => { const x = days[k] || {}; return x.min || x.cards || x.q; }).length;
    const app = App.statsData ? App.statsData() : {};
    return { app, mine: { q: a.length, acc: a.length ? Math.round(ok / a.length * 100) : 0, mins, act } };
  }
  function show() {
    if (document.querySelector('.thx-ov')) return;
    set('mz:thanks1', true);
    const d = D() || {}, nm = d.name ? String(d.name).split(' ')[0] : '', st = stats(), days = Math.max(1, Math.round((Date.now() - FIRST) / 864e5));
    const tile = (b, s) => '<div><b>' + b + '</b><small>' + s + '</small></div>';
    const ov = document.createElement('div'); ov.className = 'thx-ov'; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-label', 'شكرًا');
    ov.innerHTML = '<button class="thx-x" aria-label="قفل">✕</button><div class="thx-in">'
      + '<div class="thx-crew">' + WHO.map((w, i) => '<div class="m" style="--i:' + i + '"><img src="icons/sanad-' + w[0] + '.png" alt="سَنَد ' + w[1] + '"><small>' + w[1] + '</small></div>').join('') + '</div>'
      + '<h1>شكرًا إنك معانا الترم ده' + (nm ? ' يا ' + esc(nm) : '') + ' 🤍</h1>'
      + '<p class="msg">من أول نسخة في 5 نوفمبر لحد النهارده، سَنَد كبر معاك نسخة ورا نسخة. توقعات كتير طلعت قريبة جدًا من الامتحانات، وده بفضل إنك ذاكرت وجرّبت وقلتلنا رأيك. واللي جاي أحلى، فمحتاجين رأيك بصراحة.</p>'
      + '<div class="box"><h2>تقيّم سَنَد ومذاكِر كام من 10؟</h2><div class="rate">' + Array.from({ length: 10 }, (_, i) => '<button data-r="' + (i + 1) + '">' + (i + 1) + '</button>').join('') + '</div>'
      + '<h2>التوقعات والامتحانات كانت دقيقة؟</h2><div class="chips2">' + ['دقيقة جدًا 🎯', 'قريبة', 'مش أوي'].map(c => '<button data-a="' + c + '">' + c + '</button>').join('') + '</div>'
      + '<textarea rows="2" placeholder="عايز نزوّد إيه؟ أو أي حاجة تقولها (اختياري)"></textarea><button class="send" disabled>💬 ابعت رأيك لمحمد على واتساب</button><small class="hint">هيفتح واتساب برسالتك جاهزة، وإنت اللي تدوس إرسال.</small></div>'
      + '<h2 class="h">سَنَد ومذاكِر بالأرقام</h2><div class="grid">' + tile(UPDATES + '+', 'تحديث في المشوار') + tile(VERSIONS, 'نسخ من سَنَد') + tile(days, 'يوم من أول نسخة')
      + (st.app.questions ? tile(st.app.questions, 'سؤال متاح عندك') : '') + (st.app.lessons ? tile(st.app.lessons, 'درس وملخص') : '') + (st.app.concepts ? tile(st.app.concepts, 'مفهوم سَنَد فاهمه') : '') + '</div>'
      + '<h2 class="h">إنت بالأرقام</h2><div class="grid">' + tile(st.mine.q, 'سؤال حليته') + tile(st.mine.acc + '%', 'دقة إجاباتك') + tile(st.mine.mins, 'دقيقة مذاكرة') + '</div>'
      + '<h2 class="h">تطور سَنَد 🎬</h2><video src="media/sanad-evolution.mp4" poster="media/sanad-evolution.jpg" controls playsinline preload="none"></video>'
      + '<button class="done">يلا نكمّل مذاكرة</button></div>';
    document.body.appendChild(ov);
    let rate = 0, acc = '';
    const send = ov.querySelector('.send'), close = () => { ov.classList.add('out'); setTimeout(() => ov.remove(), 260); document.removeEventListener('keydown', key); };
    const key = e => { if (e.key === 'Escape') close(); };
    document.addEventListener('keydown', key);
    ov.querySelector('.thx-x').onclick = close; ov.querySelector('.done').onclick = close;
    ov.querySelectorAll('[data-r]').forEach(b => b.onclick = () => { rate = +b.dataset.r; ov.querySelectorAll('[data-r]').forEach(x => { x.classList.toggle('lit', +x.dataset.r <= rate); x.classList.toggle('on', +x.dataset.r === rate); }); send.disabled = false; });
    ov.querySelectorAll('[data-a]').forEach(b => b.onclick = () => { acc = b.dataset.a; ov.querySelectorAll('[data-a]').forEach(x => x.classList.toggle('on', x === b)); });
    send.onclick = () => {
      const tr = (D() || {}).track, note = ov.querySelector('textarea').value.trim();
      const t = 'رأيي في سَنَد ومذاكِر' + (nm ? ' (' + nm + (tr === 'ext' ? '، انتساب' : tr === 'reg' ? '، انتظام' : '') + ')' : '') + ':\n⭐ تقييمي: ' + rate + '/10\n🎯 التوقعات والامتحانات: ' + (acc || '—') + (note ? '\n💬 ' + note : '');
      if (self.Sub && Sub.wa) open(Sub.wa(t), '_blank', 'noopener');
    };
  }
  App.showThanks = show;
  document.addEventListener('click', e => { if (e.target.closest && e.target.closest('[data-thanks]')) show(); });

  /* أول مرة: بعد ما شيت «الجديد» يقفل والرئيسية فاضية */
  let tries = 0;
  function auto() {
    if (get('mz:thanks1', false) || App.YEAR !== '2' || tries++ > 40) return;
    if (!Router || !Router.cur || Router.cur.name !== 'home' || document.querySelector('.wn,.ln-root,.sheet,.scrim,.bc-wrap.big') || document.hidden) return setTimeout(auto, 3000);
    show();
  }
  const prev = App.afterRender;
  App.afterRender = (view, r) => { if (prev) prev(view, r); if (r && r.name === 'home' && !get('mz:thanks1', false)) setTimeout(auto, 2600); };
  if (/[?&]thanks\b/.test(location.search)) setTimeout(show, 800);

  const css = document.createElement('style');
  css.textContent = '.journey{padding:14px 16px}.journey .jh{display:flex;align-items:baseline;justify-content:space-between}.journey .jh b{font-size:18px}.journey .jh span{font-size:14px;font-weight:600;color:var(--fg2,#6b7280)}.journey .jh i{font-style:normal;color:var(--green,#34c759);font-size:17px;font-weight:700}'
    + '.jbar{height:8px;border-radius:99px;background:rgba(120,120,128,.14);overflow:hidden;margin:10px 0 6px}.jbar i{display:block;height:100%;border-radius:99px;background:var(--green,#34c759);transition:width .9s cubic-bezier(.22,1,.36,1)}'
    + '.journey ol{list-style:none;margin:0;padding:0}.jr{display:flex;align-items:center;gap:10px;padding:8px 0;border-top:.5px solid rgba(120,120,128,.2)}.jr:first-child{border-top:0}'
    + '.jd{flex:none;width:30px;height:30px;border-radius:50%;display:grid;place-items:center;font-size:15px;background:color-mix(in srgb,var(--c) 16%,transparent)}.jr.ok .jd{background:var(--green,#34c759);color:#fff;animation:jpop .7s cubic-bezier(.3,1.6,.5,1) both}@keyframes jpop{from{transform:scale(.4)}}'
    + '.jn{flex:1;display:grid}.jn b{font-size:15.5px;position:relative;width:fit-content}.jn small{font-size:12.5px;color:var(--fg2,#6b7280)}.jr.ok .jn b{opacity:.6}.jr.ok .jn b:after{content:"";position:absolute;inset-inline:-2px;top:55%;height:2px;border-radius:2px;background:var(--green,#34c759);transform-origin:right;animation:jst .7s .2s cubic-bezier(.22,1,.36,1) both}@keyframes jst{from{transform:scaleX(0)}}'
    + '.jr em{font-style:normal;font-size:12.5px;font-weight:700;color:var(--green,#34c759)}.jr.cur em,.jr.cur .jn b{color:var(--c)}'
    + '.thxcard{display:flex;align-items:center;gap:12px;width:100%;text-align:start;font:inherit;color:inherit;border:0;background:linear-gradient(150deg,color-mix(in srgb,#e26c34 16%,var(--bg2,#fff)),var(--bg2,#fff) 70%)}.thxcard .tc{display:flex;gap:2px;flex:none}.thxcard img{width:32px;image-rendering:pixelated}.chev-t{font-size:22px;opacity:.5}'
    + '.thx-ov{position:fixed;inset:0;z-index:9999;overflow-y:auto;background:radial-gradient(120% 60% at 50% 0%,#3a2a22,#121012 60%);color:#fff;animation:thxin .45s ease both;-webkit-overflow-scrolling:touch}.thx-ov.out{opacity:0;transition:opacity .25s}@keyframes thxin{from{opacity:0}}'
    + '.thx-x{position:fixed;top:calc(env(safe-area-inset-top) + 12px);inset-inline-start:14px;width:36px;height:36px;border-radius:50%;border:0;background:rgba(255,255,255,.14);color:#fff;font-size:15px;z-index:2}'
    + '.thx-in{max-width:560px;margin:0 auto;padding:calc(env(safe-area-inset-top) + 58px) 18px calc(env(safe-area-inset-bottom) + 32px);text-align:center}'
    + '.thx-crew{display:flex;justify-content:center;gap:10px}.thx-crew .m{display:grid;justify-items:center;gap:4px;animation:thxpop .7s cubic-bezier(.3,1.6,.5,1) both;animation-delay:calc(var(--i)*140ms + 200ms)}.thx-crew img{width:62px;image-rendering:pixelated}.thx-crew small{font-size:11.5px;opacity:.7;font-weight:600}@keyframes thxpop{from{transform:translateY(30px) scale(.6);opacity:0}}'
    + '.thx-in h1{font-size:27px;line-height:1.35;margin:18px 0 10px}.thx-in .msg{opacity:.82;font-size:16px;line-height:1.85;margin:0 0 18px}'
    + '.thx-in .box{background:rgba(255,255,255,.07);border-radius:22px;padding:14px;text-align:start;box-shadow:0 0 0 .5px rgba(255,255,255,.12)}.thx-in .box h2{font-size:15.5px;margin:4px 2px 10px}'
    + '.thx-in .rate{display:grid;grid-template-columns:repeat(10,1fr);gap:4px;margin-bottom:14px}.thx-in .rate button{aspect-ratio:1;border:0;border-radius:10px;background:rgba(255,255,255,.1);color:#fff;font:inherit;font-weight:700;font-size:14px;transition:background .2s,transform .3s}.thx-in .rate .lit{background:#e26c34}.thx-in .rate .on{transform:scale(1.15)}'
    + '.chips2{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:12px}.chips2 button{border:0;padding:7px 14px;border-radius:99px;background:rgba(255,255,255,.1);color:#fff;font:inherit;font-size:14px;font-weight:600}.chips2 .on{background:#fff;color:#121012}'
    + '.thx-in textarea{width:100%;box-sizing:border-box;border:0;border-radius:14px;padding:10px 12px;background:rgba(255,255,255,.1);color:#fff;font:inherit;font-size:15px;resize:none;margin-bottom:12px}.thx-in textarea::placeholder{color:rgba(255,255,255,.5)}'
    + '.thx-in .send{width:100%;border:0;padding:14px;border-radius:16px;background:#25d366;color:#fff;font:inherit;font-weight:700;font-size:16px}.thx-in .send:disabled{opacity:.45}.thx-in .hint{display:block;text-align:center;opacity:.55;font-size:12.5px;margin-top:8px}'
    + '.thx-in .h{font-size:18px;margin:24px 0 10px;text-align:start}.thx-in .grid{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}.thx-in .grid div{background:rgba(255,255,255,.07);border-radius:16px;padding:12px 6px;display:grid;gap:2px}.thx-in .grid b{font-size:21px}.thx-in .grid small{font-size:12px;opacity:.65;line-height:1.4}'
    + '.thx-in video{width:100%;max-width:340px;aspect-ratio:9/16;border-radius:18px;background:#000;display:block;margin:0 auto}.thx-in .done{margin-top:22px;width:100%;border:0;padding:14px;border-radius:16px;background:#fff;color:#121012;font:inherit;font-weight:700;font-size:16px}'
    + '@media (prefers-reduced-motion:reduce){.thx-ov *,.journey *{animation:none!important}}';
  document.head.appendChild(css);
})();
