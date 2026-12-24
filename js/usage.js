/* مذاكِر — حد الرسايل اليومي لسَنَد: من غير اشتراك 3، باقة الدروس 20، والباقة الكاملة من غير حد.
   بيتجدد الساعة 12 بالليل بتوقيت القاهرة. العدّاد على الجهاز نفسه (مفيش سيرفر).
   سطر فوق خانة الكتابة لما الرسايل تقرب تخلص، وصفحة «الاستخدام» (#usage) فيها الباقي وميعاد التجديد. */
(function () {
  'use strict';
  const App = self.App, U = self.UI; if (!App || !U) return;
  const { esc, header, haptic, Router } = U, KEY = 'mz:use', LIMIT = { free: 3, term: 20, vip: Infinity };
  const cairo = () => new Date(new Date().toLocaleString('en-US', { timeZone: 'Africa/Cairo' }));
  const day = () => new Date().toLocaleDateString('en-CA', { timeZone: 'Africa/Cairo' });
  const plan = () => { const S = self.Sub; if (!S || !S.on()) return 'free'; const l = S.info() || {}; return S.vip() || l.plan === 'vip' ? 'vip' : 'term'; };
  const read = () => { try { const x = JSON.parse(localStorage.getItem(KEY) || '{}'); return x.d === day() ? +x.n || 0 : 0; } catch (e) { return 0; } };
  const max = () => LIMIT[plan()], left = () => Math.max(0, max() - read()), can = () => left() > 0;
  const msgs = n => n === 1 ? 'رسالة واحدة' : n === 2 ? 'رسالتين' : n + (n <= 10 ? ' رسايل' : ' رسالة');
  function resets() { const c = cairo(), m = 1440 - c.getHours() * 60 - c.getMinutes(), h = Math.floor(m / 60), r = m % 60; return h ? h + ' س' + (r ? ' و' + r + ' د' : '') : r + ' د'; }
  /** بيخصم رسالة. false = الحد خلص */
  function take() { if (!can()) return false; if (max() !== Infinity) try { localStorage.setItem(KEY, JSON.stringify({ d: day(), n: read() + 1 })); } catch (e) { /* */ } bar(); return true; }
  const up = () => plan() === 'free' ? 'اشترك' : 'رقّي';
  function bar(shake) {
    const cmp = document.querySelector('.v-chat .cmp'); if (!cmp) return;
    let b = cmp.querySelector('.us-bar'); const l = left(), show = max() !== Infinity && l <= (plan() === 'free' ? 1 : 5);
    if (!show) { if (b) b.remove(); return; }
    if (!b) { b = document.createElement('div'); b.className = 'us-bar'; b.setAttribute('role', 'status'); cmp.prepend(b); }
    b.classList.toggle('end', !l);
    b.innerHTML = '<span>' + (l ? 'باقي لك <b>' + msgs(l) + '</b> النهارده' : '<b>رسايلك النهارده خلصت.</b> هترجع بعد ' + resets()) + '</span><a href="#subscribe' + (plan() === 'term' ? '?plan=vip' : '') + '">' + up() + '</a>';
    if (shake) { b.classList.remove('sh'); void b.offsetWidth; b.classList.add('sh'); haptic && haptic(); }
  }
  function page(view) {
    header(view, 'الاستخدام', { back: { label: 'رجوع' } });
    const p = plan(), n = read(), m = max(), inf = m === Infinity, NM = { free: 'من غير اشتراك', term: 'باقة الدروس', vip: 'الباقة الكاملة' };
    view.insertAdjacentHTML('beforeend', '<div class="card us-card"><div class="us-h"><b>رسايل سَنَد النهارده</b><small>' + NM[p] + '</small></div>'
      + (inf ? '<p class="us-big">من غير حد</p><p class="note">ابعت لسَنَد زي ما تحب.</p>'
        : '<div class="us-m" role="progressbar" aria-valuemin="0" aria-valuemax="' + m + '" aria-valuenow="' + n + '"><i style="width:' + Math.min(100, n / m * 100) + '%"' + (n >= m ? ' class="full"' : '') + '></i></div><div class="us-f"><span>استخدمت ' + n + ' من ' + m + '</span><span>بيتجدد بعد ' + resets() + '</span></div>') + '</div>'
      + '<div class="group-h">كل باقة ورسايلها في اليوم</div><div class="group">' + [['free', '3 رسايل'], ['term', '20 رسالة'], ['vip', 'من غير حد']].map(x => '<div class="row noicon"><span class="tx"><b>' + NM[x[0]] + (x[0] === p ? ' <span class="pill acc">باقتك</span>' : '') + '</b></span><span class="us-v">' + x[1] + '</span></div>').join('') + '</div>'
      + (p === 'vip' ? '' : '<a class="btn block" href="#subscribe' + (p === 'term' ? '?plan=vip' : '') + '">' + (p === 'free' ? 'شوف الباقات' : 'رقّي للباقة الكاملة') + '</a>'));
  }
  Router.on('usage', page);
  App.Usage = { can, take, left, plan, bar, block: () => bar(true) };
})();
