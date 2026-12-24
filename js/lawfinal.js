/* مذاكِر — المراجعة النهائية للقانون: صفحة واحدة فيها 3 حاجات بس، بالترتيب: الملخص، والامتحان، والخطة.
   - تاب «النهائي» بيدخل هنا على طول طول ما الامتحان الجاي قانون (js/models.js بيحوّل).
   - الملخص على مسارك (lw9 انتظام، lwx9 انتساب) جوه الصفحة نفسها، من غير جزء الخطة (ليها تاب لوحدها).
   - الخطة من بيانات المراجعة (content-src/court.json ← vip.mz)، والصح بيتحفظ في mz:courtDone. */
(function () {
  'use strict';
  const App = self.App, U = self.UI; if (!App || !U) return;
  const { $, $$, esc, header, Router, Store, md, haptic, icon } = U;
  const prev = Router.routes.final;
  const TABS = [['sum', 'الملخص'], ['exam', 'الامتحان'], ['plan', 'الخطة']];
  const LS = { get: (k, d) => { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } }, set: (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* */ } } };
  const today = () => new Date().toLocaleDateString('en-CA', { timeZone: 'Africa/Cairo' });
  const when = () => { const x = self.MZBrief && MZBrief.EXAMS.find(e => e.id === 'law'); return x && MZBrief.when ? 'الامتحان ' + MZBrief.when(x, Date.now()) : ''; };
  /** الملخص من غير قسم الخطة */
  const sumOf = l => String(l.summary || '').replace(/^##\s*🗓️[^\n]*\n[\s\S]*?(?=^##\s)/m, '');
  function page(view, r) {
    const s = App.S('law'), d = Store.data, tr = d.track === 'ext' ? 'ext' : 'reg', C = (self.Sub && Sub.court && Sub.court()) || {};
    const l = App.LESSONS[tr === 'ext' && s.finalExt ? s.finalExt : s.final] || App.LESSONS[s.final];
    const tab = TABS.some(t => t[0] === r.q.tab) ? r.q.tab : 'sum';
    header(view, 'المراجعة النهائية', { sub: 'القانون التجاري · ' + (tr === 'ext' ? 'انتساب' : 'انتظام') + (when() ? ' · ' + esc(when()) : '') });
    view.dataset.title = 'مراجعة القانون';
    let h = '<div class="lf-tabs" role="tablist">' + TABS.map(t => '<a role="tab" href="#final/law?tab=' + t[0] + '" aria-selected="' + (t[0] === tab) + '">' + t[1] + '</a>').join('') + '</div>';
    if (tab === 'sum') {
      if (l && !d.lessonsRead[l.id]) { d.lessonsRead[l.id] = Date.now(); Store.save(); }
      h += l ? '<article class="card prose" id="lessonText">' + md(sumOf(l)) + '</article>' : '<p class="note">الملخص بيتجهز.</p>';
      h += '<a class="btn block mt" href="#final/law?tab=exam">خلصت الملخص؟ يلا الامتحان</a>';
    } else if (tab === 'exam') {
      const mocks = (C.mocks || {})[tr] || [], models = s.models || [];
      h += '<p class="lf-tip">حل كل محاكاة مرة واحدة بالوقت زي اللجنة، وبعدها راجع غلطك بس.</p>';
      if (mocks.length) h += '<div class="group-h">زي الورقة بالظبط</div><div class="group">' + mocks.map(m => '<a class="row tap" href="' + esc(m.href) + '"><span class="tx"><b>' + esc(m.t) + '</b><small>' + esc(m.d) + '</small></span>' + icon('chev', 'chev') + '</a>').join('') + '</div>';
      if (models.length) h += '<div class="group-h">نماذج جوه التطبيق</div><div class="group">' + models.map((m, i) => { const R = (d.models || {})[m.id]; return '<a class="row tap" href="#model/law/' + m.id + '"><span class="tx"><b>النموذج ' + (i + 1) + '</b><small>' + m.qs.length + ' سؤال، والتصحيح في الآخر' + (R && R.last != null ? ' · آخر مرة ' + R.last + ' من ' + m.qs.length : '') + '</small></span>' + icon('chev', 'chev') + '</a>'; }).join('') + '</div>';
      h += '<a class="btn block tint mt" href="#quiz?s=law">أسئلة سريعة على القانون</a>';
    } else {
      const plan = (C.plan || {})[tr] || [], done = LS.get('mz:courtDone', []), td = today();
      const ids = plan.flatMap((x, i) => x.k.map((_, j) => tr[0] + i + '-' + j)), n = ids.filter(x => done.includes(x)).length;
      h += '<div class="lf-bar" role="progressbar" aria-label="الخطة" aria-valuemin="0" aria-valuemax="' + ids.length + '" aria-valuenow="' + n + '"><i style="width:' + (ids.length ? n / ids.length * 100 : 0) + '%"></i></div><p class="lf-n">قفلت <b>' + n + '</b> من ' + ids.length + '</p>';
      h += plan.map((x, i) => {
        const st = x.d === td ? 'now' : x.d < td ? 'past' : '';
        return '<section class="lf-day ' + st + '"><div class="lf-dh"><b>' + esc(x.t) + '</b>' + (st === 'now' ? '<span>النهارده</span>' : x.n ? '<small>' + esc(x.n) + '</small>' : '') + '</div>'
          + x.k.map((k, j) => { const id = tr[0] + i + '-' + j; return '<label class="lf-k"><input type="checkbox" data-id="' + id + '"' + (done.includes(id) ? ' checked' : '') + '><span>' + esc(k) + '</span></label>'; }).join('') + '</section>';
      }).join('');
    }
    view.insertAdjacentHTML('beforeend', h);
    $$('.lf-k input', view).forEach(c => c.onchange = () => {
      let dn = LS.get('mz:courtDone', []); dn = c.checked ? [...new Set([...dn, c.dataset.id])] : dn.filter(x => x !== c.dataset.id); LS.set('mz:courtDone', dn);
      haptic && haptic(c.checked ? 'success' : undefined);
      const all = $$('.lf-k input', view), k = all.filter(x => x.checked).length; $('.lf-bar i', view).style.width = (k / all.length * 100) + '%'; $('.lf-n b', view).textContent = k;
    });
    const now = $('.lf-day.now', view); if (now) setTimeout(() => now.scrollIntoView({ block: 'center' }), 60);
  }
  Router.on('final', (view, r) => (r.args[0] === 'law' && App.S && App.S('law') && App.S('law').final ? page(view, r) : prev && prev(view, r)));
})();
