/* مذاكِر — البوابة: «قولّي اسمك» لأي حد يفتح الموقع.
   - أي اسم يدخل البرنامج عادي (مجاني).
   - المشتركين بيتعرفوا من الكود الخاص اللي بيتفك بالاسم (js/keys.js متشفر).
   - فيه أسامي ليها معاملة خاصة وأسامي محظورة («تم إزالة الموقع»)، ومتخزنة هنا كبصمات بس (FNV) مش كأسامي.
   - التفاصيل والأسامي نفسها عند صاحب الموقع مش في الريبو. */
(function () {
  'use strict';
  const VIP = ['f5674cd4','61c127ee','84b5548d','83013a87','245941ea','a60a1a1a','d8e7a955','aca09644','c0822918','4562ade7','d3e7a176','8c30dfb7','9acb8437','d1173bfe','748ab140','3227a593','4b5a7605'], TERM = ['d8e7a955','aca09644'], PHRASE = 'mz-gate';
  /* أول اسم */
  const BAN_FIRST = ["97f826af","e139dcaa","39d31581","6dac9d1d","012f81ae","39b6936d","3635ff0b","f90f70b6","3617e9f7","0ba0a278","19fb8591","01116c9a","9d006a9c","9200594b","80d47965","e4103ebe","530431eb","1fc47142","0526c217","103141f7","a7994453","fab07ba0","bdbd9caf","09e4d7ee","69e56f0e","3227a593","837bcc50","ef6a4a21","8806b4ff","33e27c28","b98e49b5","e66a3bf6","4b8d5d09","33962cf2","538d64f6","9e558075","e0e400f5","43964622","20a09d0b","a96bcc33","a624d16c","4b24422b","dad3564b","60725e9f","8099a06f","faaae63b","a245d572","94c412a6","58543cf3","02c907e7","7df45a36","50be1cd2"];
  /* في أي حتة في الاسم */
  const BAN_ANY = ["8cbab3ac","df52a797","0575c332","ea9ad2a7","bb35d308","29867139","5ff6042b","dea456dc","b312ea69","398ed92e","14a03113","ee66fd90","34d60e84","2bf51fe7","61d79dad","68ebb363","29d5fd33","b2dc1952","1ef50b70","73ebc4b4","6b4b84e1"];
  const box = document.getElementById('gone'); if (!box) return;
  const gone = () => { box.className = 'g-gone'; box.innerHTML = 'تم إزالة الموقع'; };
  try { localStorage.removeItem('mz:gone'); if (localStorage.getItem('mz:ban') === '1') return gone(); } catch (e) {}
  /** أول كلمة في الاسم بعد التوحيد (من غير تشكيل، أ/إ/آ = ا، ى = ي، ة = ه، والإنجليزي حروف صغيرة) */
  const words = s => String(s || '').trim().toLowerCase().replace(/[ً-ْـ]/g, '').replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').replace(/[^a-z0-9ء-ي\s]/g, ' ').trim().split(/\s+/).filter(Boolean);
  const ALLOW = ["de29dea0","3bb918b0","ad43fec8","cd1d6785","38362ed3","9d3aeb3c","dd280e11","cfe6310e","cbae1f7b","07c48945","4efb6b75","682bed07","a2b8650f","53f5a47b","ad7a118c","a7c2fd4e","43eafdef","bd832518","f4cb1cb5","d1a68f26","e26df69a","8aae767c","87cd584a","c65f408a","75ca6952","f8dc0ceb","9b25442d","95c00e56","e8d1665f","85046ccc","d37dfbb9","66ee1fe3","75f1833f","6b2f85f9","3e7f8e55","321b812c","8684fdd9","1d73933f","422627b8","b67abc0d","206714b2","8d5728a7","82f05141","accbbb51","2d7e39cb","78c6e753","afc9c4b5","e6afd04a","1c659d18","bfd46b41","06a5754e","0ef44c7b","c9558fbc","49948c58","954195a6","0c5c898c","5db62c60","0b819fd3","25425684","cf28fa76","3b775e07","354b6a10","5352737d","f625604e","05cc54e2","ca8dfb94","af31c272","7883cf12","0fdbc2de","25e443f7","5b62c561","2fe4ef9a","35eeea83","f843cf78","fbe0360d","791a2cc7","4dc03d33","4b59b1d5","b019f5a1","e4d739f9","77368fce","5445e914","14ccf82d","5740eaca","b980e5df","4e4b5f68","93b0f914","b8a1dfc2","24502ae0","99723c14"];
  const H = t => { let h = 0x811c9dc5; for (let i = 0; i < t.length; i++) { h ^= t.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; } return ('0000000' + h.toString(16)).slice(-8); };
  const banned = n => { const w = words(n); if (ALLOW.includes(H(w.join(' ')))) return false; return !!w.length && (BAN_FIRST.includes(H(w[0])) || w.some(x => BAN_ANY.includes(H(x)))); };
  const log = (n, st) => { try { if (self.MZTrack) self.MZTrack.send(n, st); } catch (e) { /* مفيش */ } };
  const first = s => String(s || '').trim().toLowerCase().replace(/[ً-ْـ]/g, '').replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').replace(/[^a-z0-9ء-ي\s]/g, ' ').trim().split(/\s+/)[0] || '';
  const Y1_ON = false; /* سنة أولى مقفولة حاليًا */
  const load = src => new Promise((res, rej) => { const s = document.createElement('script'); s.src = src; s.onload = res; s.onerror = rej; document.head.appendChild(s); });
  box.className = 'g-ob';
  box.innerHTML = '<img src="icons/char.png" alt="" class="g-ch"><h2>أهلًا بيك في مذاكِر 👋</h2><p>أنا <b>سَنَد</b>، هكون معاك طول الترم. قولّي اسمك عشان نبدأ.</p>'
    + '<input id="gN" placeholder="اسمك" autocomplete="name" enterkeyhint="go">'
    + (!Y1_ON ? '' : '<div class="g-yr" role="radiogroup" aria-label="إنت في سنة كام؟"><span>إنت في سنة كام؟</span><div><button type="button" data-y="1">سنة أولى</button><button type="button" data-y="2">سنة تانية</button></div></div>')
    + '<button id="gGo">يلا بينا</button>' + (self.MZTrack && self.MZTrack.on() ? '<p style="font-size:13px;opacity:.75;margin-top:10px">اسمك وباقتك ومسارك ونوع جهازك وآخر مرة فتحت بيتسجلوا عند إدارة مذاكِر بس.</p>' : '');
  const inp = document.getElementById('gN'), btn = document.getElementById('gGo');
  let year = Y1_ON ? '' : '2'; if (Y1_ON) try { year = localStorage.getItem('mz:year') || ''; } catch (e) {}
  const yb = [...box.querySelectorAll('[data-y]')], yset = y => { year = y; yb.forEach(b => b.classList.toggle('on', b.dataset.y === y)); };
  yb.forEach(b => b.onclick = () => yset(b.dataset.y)); if (year) yset(year);
  setTimeout(() => inp.focus(), 100);
  let plan99 = false;
  const enter = (name, vip, shown) => {
    log(name, (vip ? (plan99 ? 'دخل مشترك 99' : 'دخل VIP ⭐') : 'دخل مجاني') + ' · سنة ' + (year === '1' ? 'أولى' : 'تانية'));
    try {
      localStorage.setItem('mz:pass', '1');
      localStorage.setItem('mz:year', year || '2');
      sessionStorage.setItem('mz:gname', shown || name);
      if (vip) sessionStorage.setItem('mz:gate', JSON.stringify({ name, code: PHRASE }));
    } catch (e) {}
    location.replace(location.pathname + '#home'); location.reload();
  };
  const go = async () => {
    const name = inp.value.trim(); if (!name) { inp.focus(); return; }
    if (!year) { const g = box.querySelector('.g-yr'); g.classList.remove('need'); void g.offsetWidth; g.classList.add('need'); return; }
    const f = first(name);
    if (banned(name)) { log(name, 'محظور ⛔'); try { localStorage.setItem('mz:ban', '1'); localStorage.removeItem('mz:pass'); } catch (e) {} return gone(); }
    btn.disabled = true; btn.textContent = '…';
    const full = name.trim().toLowerCase().replace(/[ً-ْـ]/g, '').replace(/[أإآٱ]/g, 'ا').replace(/[^a-z\u0621-\u064a\s]/g, ' ').replace(/\s+/g, ' ').trim();
    if (['8178d973','48c7490c','f8605f23','68bcee10','a2d9c987','17ce8441','760e11d5','250d5170','56035219','73fbdac4','93373282','5cceeac8','9a853c6f','5cb268b4','cf2132ab','c3aa207d','6737a1c9','802463e4','4741fcc5','61d38e40','23a4c306','61b18e25','8eced5e0','81a73329','6f678eb4','15944932'].includes(H(full))) {
      try {
        if (!self.License) await load('js/license.js');
        if (!self.MZ_KEYS) await load('js/keys.js');
        const v = await self.License.tryVanity(PHRASE, name, self.MZ_KEYS.vanity, self.MZ_KEYS.vsalt);
        if (v && H(v.who) === '16f4fed8') return enter(name, true, '\u0647\u0627\u062c\u0631');
      } catch (e) { /* يكمّل عادي */ }
    }
    if (['2c2c8aa2','1381218b','b3ae4d60','b390384c','1f4db0bc','c39aded8','15705e41','36895809','366b42f5','622856a5','46745681','393cd952','c3ab989c','c3c81ab0','580c3540','b3bf0724','d5193d85','08552c23','e85f871f','ca149be7','f8689aab','8f1bb1a8'].includes(H(full))) return enter(name, false);
    let vip = false;
    try {
      if (!self.License) await load('js/license.js');
      if (!self.MZ_KEYS) await load('js/keys.js');
      const v = await self.License.tryVanity(PHRASE, name, self.MZ_KEYS.vanity, self.MZ_KEYS.vsalt);
      vip = !!(v && VIP.includes(H(v.who))); plan99 = !!(vip && TERM.includes(H(v.who)));
    } catch (e) { vip = false; }
    return enter(name, vip); // أي اسم تاني: يدخل عادي (مجاني)
  };
  btn.onclick = go; inp.onkeydown = e => { if (e.key === 'Enter') go(); };
  /* لينك التفعيل: ?vip=الاسم بيكتب الاسم ويدخل لوحده */
  try { const qn = (new URLSearchParams(location.search).get('vip') || '').trim(); if (qn) { inp.value = qn; go(); } } catch (e) {}
})();
