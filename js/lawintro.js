/* ⚖️ كارت «بنقدّملك سَنَد المحامي»: إعلان بشكل إطلاق موديل جديد (خلفية دافية، عنوان كبير، صورة كبيرة، أرقام حقيقية، مزايا).
   - بيظهر مرة واحدة بس، أول ما تفتح المحادثة أو المذاكرة، لحد امتحان القانون (السبت 26/12 الساعة 10 الصبح).
   - الأرقام حقيقية من محتوى القانون في مذاكِر (مش متألفة). الانتساب بيشوف شكل امتحانه بدل المقالي.
   - ?intro=law بيعرضه للتجربة، و ?at=… بيجرّب أي وقت. */
(function () {
  'use strict';
  const U = self.UI, App = self.App; if (!U || !App) return;
  const { esc, Store, Router } = U;
  const KEY = 'mz:lawIntro1', END = Date.parse('2026-12-26T10:00:00+02:00');
  const at = () => { try { const m = /[?&]at=([^&#]+)/.exec(location.search); const t = m ? Date.parse(decodeURIComponent(m[1])) : NaN; return isNaN(t) ? Date.now() : t; } catch (e) { return Date.now(); } };
  const seen = () => { try { return localStorage.getItem(KEY) === '1'; } catch (e) { return true; } };
  const ext = () => { const d = Store.data; return !!d && d.track === 'ext'; };
  const first = () => { const d = Store.data; return d && d.name ? String(d.name).split(' ')[0] : ''; };

  function html() {
    const nm = first(), x = ext();
    const stats = [
      [x ? '352' : '322', 'سؤال قانون بالشرح', 'اختيار وصح وغلط، وكل سؤال معاه ليه'],
      x ? ['100', 'سؤال بشكل امتحانك', '50 صح وغلط + 50 اختيار زي اللجنة'] : ['10', 'أسئلة مقالي', 'بالإجابة النموذجية والكلمات المفتاحية'],
      [x ? '11' : '10', 'ملخص للمقرر', 'من الكتاب والمحاضرات، والملغي متعلّم عليه'],
      ['2', 'محاكاة كاملة', 'بالوقت والتصحيح والشرح']
    ];
    const feats = [
      ['📚', 'بيجاوب من المقرر بس', 'لو السؤال برّه المنهج يقولك «ده مش مقرر عليك» بدل ما يتوّهك.'],
      ['🧠', 'القاعدة، ومثال، وإزاي تكتبها', 'كل إجابة فيها القاعدة القانونية، ومثال من الحياة، وصياغتها في ورقة الامتحان.'],
      ['🔨', 'قضية من المحكمة', 'يديك قضية قصيرة وتحكم فيها: تاجر ولا لأ؟ تجاري ولا مدني؟ ويقولك صح ولا غلط وليه.'],
      ['🎯', x ? 'على قد منهج الانتساب' : 'المقالي العشرة جاهزين', x ? 'التأميم والتقادم الخمسي معاك، والملغي عليك مش هيظهرلك.' : 'يسمّعلك الأسئلة العشرة ويقولك نسيت إيه من العناوين.']
    ];
    return '<div class="li-scrim"></div><div class="li-sheet" role="dialog" aria-modal="true" aria-labelledby="li-t">'
      + '<button class="li-x" aria-label="اقفل"><svg viewBox="0 0 20 20" width="16" height="16"><path d="M5 5l10 10M15 5 5 15" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg></button>'
      + '<div class="li-scroll">'
      + '<div class="li-top"><span class="li-pill"><i></i>متاح دلوقتي</span><span class="li-date">قبل امتحان القانون · السبت 26/12</span></div>'
      + '<h2 class="li-h" id="li-t">بنقدّملك <b>سَنَد المحامي</b></h2>'
      + '<p class="li-lead">أقوى نسخة من سَنَد لحد دلوقتي، ومتخصصة في القانون التجاري وبس. ' + (nm ? 'معاك يا ' + esc(nm) + ' لحد ما تخرج من اللجنة.' : 'معاك لحد ما تخرج من اللجنة.') + '</p>'
      + '<div class="li-hero" aria-hidden="true"><div class="li-sun"></div>'
      + '<svg class="li-scale" viewBox="0 0 120 90"><path d="M60 10v66M30 76h60M22 26h76M60 10l-4 6h8z"/><path d="M22 26 10 52h24zM98 26 86 52h24z"/><path d="M10 52c0 7 24 7 24 0M86 52c0 7 24 7 24 0"/></svg>'
      + '<img src="icons/sanad-lawyer.png" alt="" draggable="false"><span class="li-gavel">🔨</span><span class="li-tagx">⚖️ سَنَد المحامي</span></div>'
      + '<div class="li-grid">' + stats.map((s, i) => '<div class="li-st" style="--i:' + i + '"><b>' + s[0] + '</b><span>' + esc(s[1]) + '</span><small>' + esc(s[2]) + '</small></div>').join('') + '</div>'
      + '<h3 class="li-h3">إيه الجديد؟</h3>'
      + '<ul class="li-feats">' + feats.map((f, i) => '<li style="--i:' + i + '"><span class="li-ic">' + f[0] + '</span><span><b>' + esc(f[1]) + '</b><small>' + esc(f[2]) + '</small></span></li>').join('') + '</ul>'
      + '<p class="li-note">الأرقام دي من محتوى القانون الموجود فعلًا في مذاكِر.</p>'
      + '</div>'
      + '<div class="li-btns"><button class="li-go">جرّب سَنَد المحامي ←</button><button class="li-later">بعدين</button></div>'
      + '</div>';
  }
  function open(force) {
    if (document.querySelector('.li-root')) return;
    const el = document.createElement('div'); el.className = 'li-root'; el.innerHTML = html();
    document.body.appendChild(el);
    requestAnimationFrame(() => requestAnimationFrame(() => el.classList.add('on')));
    if (!force) try { localStorage.setItem(KEY, '1'); sessionStorage.setItem('mz:introNow', '1'); } catch (e) { /* */ }
    try { U.haptic && U.haptic('success'); } catch (e) { /* */ }
    const close = () => { el.classList.remove('on'); setTimeout(() => el.remove(), 380); };
    el.querySelector('.li-x').onclick = close; el.querySelector('.li-scrim').onclick = close; el.querySelector('.li-later').onclick = close;
    el.querySelector('.li-go').onclick = () => { close(); App.pendingSay = 'قضية من المحكمة'; if (Router.cur && Router.cur.name === 'chat') Router.render(); else Router.go('chat'); };
  }
  const busy = () => document.querySelector('.sheet.on, .wn, .ln-root, .sn-root, .tour, .lock, .award-pop, .nag');
  function maybe(tries) {
    if (seen() || at() >= END || !Store.data) return;
    if (busy()) { if (tries < 20) setTimeout(() => maybe(tries + 1), 1500); return; }
    open(false);
  }
  const prev = App.afterRender;
  App.afterRender = (view, r) => {
    if (prev) prev(view, r);
    if (r && (r.name === 'chat' || r.name === 'home')) setTimeout(() => maybe(0), 1600);
  };
  if (/[?&]intro=law/.test(location.search)) addEventListener('load', () => setTimeout(() => open(true), 1200));
  App.LawIntro = { open: () => open(true) };
})();
