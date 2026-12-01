# فيديو السبورة (whiteboard)

- `script.js`: الكلام والرسومات لكل جملة (`say` + `ops`).
- `engine.html`: بيرسم السبورة فريم بفريم (كتابة بالقلم، مربعات، أسهم، تظليل، أعمدة، إيموجي، سند).
- `render.js`: بيصدّر MP4. لو فيه مجلد صوت فيه `b00`..`bNN` (wav أو mp3)، بياخد مدة كل جملة من الصوت ويركّبه.

```
cd tools/whiteboard && npm install && cp ../../icons/char.png .
node prev.js 10 60          # صور معاينة عند ثواني معينة
node render.js out.mp4 voice/   # الفيديو النهائي بالصوت
```
