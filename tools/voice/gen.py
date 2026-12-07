"""صوت السبورة: ملف mp3 لكل جملة منطوقة في شروحات مادة (صوت شاكر المصري).
python3 tools/voice/gen.py acc ac1 ac5 ac2 ac3 ac4 ac9   (أو من غير دروس = كل سبورات المادة)
- اسم الملف = FNV-1a (32 bit) على وحدات UTF-16 للنص زي ما هو في المحتوى (نفس الدالة في js/board.js).
- بيتخطّى الجمل اللي ليها ملف بالفعل، فلو عدّلت جملة بيتعمل صوتها هي بس.
- بيكتب lectures/voice/<المادة>/index.json = {hash: المدة بالملي ثانية}.
"""
import asyncio, json, os, re, subprocess, sys
import edge_tts

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
VOICE, RATE = 'ar-EG-ShakirNeural', '-8%'

def fnv(t):
    h = 0x811c9dc5
    b = t.encode('utf-16-le')
    for i in range(0, len(b), 2):
        h ^= b[i] | (b[i + 1] << 8)
        h = (h * 0x01000193) & 0xffffffff
    return '%08x' % h

EMOJI = re.compile('[\U0001F000-\U0001FAFF☀-➿①-⓿⬀-⯿️‍✓✗]')
def speak(t):
    t = t.replace('*', '').replace('«', '').replace('»', '')
    t = EMOJI.sub(' ', t)
    t = t.replace('ح/', 'حساب ').replace('أ.خ', 'الأرباح والخسائر').replace('أ.دفع', 'أوراق الدفع')
    t = t.replace('←', '، ').replace('×', ' في ').replace('÷', ' على ').replace('=', ' يساوي ').replace('−', ' ناقص ').replace(' + ', ' زائد ').replace('%', ' في المية')
    return re.sub(r'\s+', ' ', t).strip()

def lines(sid, lids):
    js = r'''
global.self = globalThis; self.MZ_CONTENT = [];
const fs = require('fs'), path = require('path'), src = process.argv[1];
const ORDER = eval(fs.readFileSync(path.join(src, '..', 'tools', 'mz.cjs'), 'utf8').match(/const SRC_ORDER = (\[[^\]]*\])/)[1]);
for (const f of ORDER) eval(fs.readFileSync(path.join(src, f), 'utf8'));
const S = self.MZ_CONTENT.find(s => s.id === process.argv[2]);
const L = process.argv.slice(3).length ? process.argv.slice(3) : Object.keys(S.boards || {});
const out = []; for (const lid of L) for (const sc of (S.boards[lid] || [])) for (const st of sc.s) { const say = Array.isArray(st) ? st[2] : st.say; if (say) out.push(say); }
process.stdout.write(JSON.stringify([...new Set(out)]));'''
    r = subprocess.run(['node', '-e', js, os.path.join(ROOT, 'content-src'), sid] + lids, capture_output=True, text=True, check=True)
    return json.loads(r.stdout)

async def one(sem, text, out):
    async with sem:
        for attempt in range(4):
            try:
                tmp = out + '.raw.mp3'
                await edge_tts.Communicate(speak(text), VOICE, rate=RATE, proxy=os.environ.get('HTTPS_PROXY')).save(tmp)
                subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', tmp, '-ac', '1', '-ar', '24000', '-b:a', '40k', out], check=True)
                os.remove(tmp); return True
            except Exception as e:
                await asyncio.sleep(1.5 * (attempt + 1))
        return False

def dur_ms(f):
    return int(float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f], capture_output=True, text=True).stdout) * 1000)

async def main():
    sid, lids = sys.argv[1], sys.argv[2:]
    d = os.path.join(ROOT, 'lectures', 'voice', sid); os.makedirs(d, exist_ok=True)
    says = lines(sid, lids)
    todo = [(t, os.path.join(d, fnv(t) + '.mp3')) for t in says]
    need = [(t, o) for t, o in todo if not os.path.exists(o)]
    print(len(says), 'lines ·', len(need), 'to generate', flush=True)
    sem = asyncio.Semaphore(4)
    res = await asyncio.gather(*[one(sem, t, o) for t, o in need])
    bad = [need[i][0] for i, ok in enumerate(res) if not ok]
    keep = {fnv(t) for t in says}
    for f in os.listdir(d):
        if f.endswith('.mp3') and f[:-4] not in keep: os.remove(os.path.join(d, f))
    idx = {fnv(t): dur_ms(o) for t, o in todo if os.path.exists(o)}
    json.dump(idx, open(os.path.join(d, 'index.json'), 'w'), separators=(',', ':'))
    print('done', len(idx), 'clips · total', round(sum(idx.values()) / 60000, 1), 'min · failed', len(bad), flush=True)
    for t in bad[:5]: print('  FAILED:', t[:60])

asyncio.run(main())
