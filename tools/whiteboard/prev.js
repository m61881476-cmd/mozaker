const { chromium } = require('playwright'); const path = require('path');
(async () => { const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 720, height: 1280 } }); p.on('pageerror', e => console.log('ERR', e.message));
  await p.goto('file://' + path.join(__dirname, 'engine.html')); await p.addScriptTag({ path: path.join(__dirname, 'script.js') }); await p.evaluate(() => document.fonts.ready);
  const est = await p.evaluate(() => SCRIPT.scenes.flatMap(s => s.beats.map(b => Math.max(2.4, b.say.split(/\s+/).length * 0.42))));
  const total = await p.evaluate(d => WB.build(SCRIPT, d), est); console.log('total', total.toFixed(1), 'beats', est.length);
  const tl = await p.evaluate(() => WB.tl.scenes.map(s => [s.start.toFixed(1), s.end.toFixed(1)]));  console.log(JSON.stringify(tl));
  const ts = process.argv.slice(2).map(Number);
  for (const t of ts) { await p.evaluate(t => WB.R(t), t); await p.screenshot({ path: 'pv_' + t + '.png' }); }
  await b.close(); })();
