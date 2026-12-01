/* يصدّر فيديو السبورة: node render.js <out.mp4> [audioDir] [fps]
   لو audioDir فيه b00.wav..bNN.wav (أو mp3) بياخد مدة كل جملة من الصوت ويركّبه في مكانه، وإلا بيقدّر المدة من عدد الكلمات. */
const { chromium } = require('playwright'); const path = require('path'), fs = require('fs'), { spawn, execFileSync } = require('child_process');
const out = process.argv[2] || 'out.mp4', adir = process.argv[3], fps = +(process.argv[4] || 25);
const dur = f => +execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f]).toString();
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 720, height: 1280 } }); p.on('pageerror', e => console.log('ERR', e.message));
  await p.goto('file://' + path.join(__dirname, 'engine.html')); await p.addScriptTag({ path: path.join(__dirname, 'script.js') }); await p.evaluate(() => document.fonts.ready);
  const says = await p.evaluate(() => SCRIPT.scenes.flatMap(s => s.beats.map(b => b.say)));
  let files = [], durs;
  if (adir) { files = says.map((_, i) => ['wav', 'mp3'].map(e => path.join(adir, 'b' + String(i).padStart(2, '0') + '.' + e)).find(f => fs.existsSync(f))); }
  durs = says.map((s, i) => files[i] ? dur(files[i]) : Math.max(2.4, s.split(/\s+/).length * 0.42));
  const total = await p.evaluate(d => WB.build(SCRIPT, d), durs);
  const starts = await p.evaluate(() => WB.tl.scenes.flatMap(s => s.bts.map(b => b.s)));
  const N = Math.ceil(total * fps); console.log('total', total.toFixed(1), 's · frames', N, '· audio', files.filter(Boolean).length + '/' + says.length);
  const vtmp = out.replace(/\.mp4$/, '.v.mp4');
  const ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-framerate', String(fps), '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-preset', 'medium', '-crf', '24', '-tune', 'animation', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', vtmp], { stdio: ['pipe', 'inherit', 'inherit'] });
  const t0 = Date.now();
  for (let f = 0; f < N; f++) {
    await p.evaluate(t => WB.R(t), f / fps);
    const buf = await p.screenshot({ type: 'jpeg', quality: 88 });
    if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
    if (f % 500 === 0) console.log('frame', f, '/', N, ((Date.now() - t0) / 1000).toFixed(0) + 's');
  }
  ff.stdin.end(); await new Promise(r => ff.on('close', r)); await b.close();
  if (files.some(Boolean)) {
    const inputs = [], filt = []; let k = 0;
    files.forEach((f, i) => { if (!f) return; inputs.push('-i', f); filt.push(`[${k + 1}:a]adelay=${Math.round(starts[i] * 1000)}|${Math.round(starts[i] * 1000)},aresample=44100[a${k}]`); k++; });
    filt.push(Array.from({ length: k }, (_, j) => `[a${j}]`).join('') + `amix=inputs=${k}:normalize=0,apad[aout]`);
    execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', vtmp, ...inputs, '-filter_complex', filt.join(';'), '-map', '0:v', '-map', '[aout]', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '96k', '-ac', '1', '-shortest', '-movflags', '+faststart', out]);
    fs.unlinkSync(vtmp);
  } else fs.renameSync(vtmp, out);
  fs.writeFileSync(out.replace(/\.mp4$/, '.timing.json'), JSON.stringify({ total, starts, durs }));
  console.log('done', out);
})();
