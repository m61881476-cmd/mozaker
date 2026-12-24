/* مذاكِر — باب صفحات الامتحانات (try/*.html).
   الصفحة نفسها متشفّرة في content/p، وبتتفك هنا بمفتاح الاشتراك بس. اللي مش مشترك المحتوى مابيوصلوش أصلًا، مش مستخبي. */
(function () {
  'use strict';
  const page = document.body.dataset.page, up = document.body.dataset.up || '../', term = document.body.dataset.tier === 'term';
  const box = document.getElementById('vault');
  const get = k => { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } };
  const WA = '201206580045';
  function wall(upgrade) {
    document.title = 'مذاكِر · للمشتركين';
    box.innerHTML = '<img src="' + up + 'icons/char.png" alt="" width="104" height="140"><h1>' + (upgrade ? 'دي من باقة الـ200' : 'الجزء ده للمشتركين') + '</h1><p>' + (upgrade ? 'اشتراكك الحالي بيفتح الدروس. المراجعات النهائية والامتحانات المتوقعة في الباقة الكاملة.' : term ? 'اشترك وكل دروس الترم تتفتحلك.' : 'المراجعات النهائية والامتحانات المتوقعة في الباقة الكاملة (200 جنيه).') + '</p>'
      + '<a class="go" href="' + up + 'index.html#subscribe">' + (upgrade ? 'رقّي اشتراكك' : 'شوف الباقات') + '</a><a class="wa" target="_blank" rel="noopener noreferrer" href="https://wa.me/' + WA + '?text=' + encodeURIComponent('السلام عليكم، عايز أشترك في مذاكِر (الباقة الكاملة 200)') + '">كلّمنا واتساب <b dir="ltr">01206580045</b></a>';
  }
  (async function () {
    const lic = get('mz:lic'), key = get('mz:k');
    if (!lic || !key || (lic.exp && Date.now() > lic.exp + 864e5)) return wall(false);
    if (!term && lic.plan !== 'vip') return wall(true);
    let html = null;
    try {
      let raw = window.License.b64u.dec(key);
      if (term && lic.plan === 'vip' && get('mz:kt')) raw = window.License.b64u.dec(get('mz:kt'));
      const res = await fetch(up + 'content/p/' + page + '.mz', { cache: 'no-cache' }); if (!res.ok) throw new Error('net');
      const u8 = new Uint8Array(await res.arrayBuffer());
      try { html = new TextDecoder().decode(await window.License.open(await window.License.aesKey(raw), u8)); }
      catch (e) { box.innerHTML = '<h1>لحظة واحدة</h1><p>اشتراكك محتاج يتحدّث. افتح مذاكِر مرة وهو متصل بالنت، وبعدين ارجع هنا.</p><a class="go" href="' + up + 'index.html#chat">افتح مذاكِر</a>'; return; }
    } catch (e) { box.innerHTML = '<h1>مفيش نت</h1><p>الصفحة دي محتاجة نت عشان تتفتح.</p><button class="go" id="again">جرّب تاني</button>'; document.getElementById('again').onclick = () => location.reload(); return; }
    document.open(); document.write(html); document.close();
  })();
})();
