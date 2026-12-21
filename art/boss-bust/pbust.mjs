import fs from 'node:fs';
export default async function run(page) {
  await page.setViewportSize({ width: 1280, height: 860 });
  await page.waitForFunction(() => window.__toegun && window.__toegun.play, null, { timeout: 900000 });
  const code = fs.readFileSync('C:/Users/sms93/AppData/Local/Temp/claude/s/910877069862/scratchpad/v61/bust.js', 'utf8');
  const url = await page.evaluate(async code => { const fn = new Function('BOSS_FACE', code + '; return { mkBust, bustOf };'); const BF = await new Promise(r => r(window.__BF || null));
    const faces = ['idle', 'smug', 'shock', 'sus', 'angry', 'down']; const src = {}; const all = document.querySelectorAll('.bossf img'); all.forEach(im => { const m = (im.className.match(/bf-(\w+)/) || [])[1]; if (m) src[m] = im.src; });
    const { mkBust } = fn(src); const ims = await Promise.all(faces.map(f => new Promise(res => { const im = new Image(); im.onload = () => res(im); im.src = src[f]; })));
    const W = 1260, H = 560, cv = document.createElement('canvas'); cv.width = W * 2; cv.height = H * 2; const g = cv.getContext('2d'); g.scale(2, 2);
    g.fillStyle = '#e2d6c0'; g.fillRect(0, 0, W, H); g.fillStyle = '#7a5a3a'; g.fillRect(0, 470, W, 90);
    ims.forEach((im, i) => { const b = mkBust(im, 160, 140), x = 20 + i * 205, y = 40; g.drawImage(b.c, x - b.x + 10, y, b.w, b.h); });
    /* 작은 크기(술래잡기 52) · 두더지 84 */
    const b2 = mkBust(ims[0], 52, 30); g.drawImage(b2.c, 30, 380, b2.w, b2.h); const b3 = mkBust(ims[1], 84, 70); g.drawImage(b3.c, 120, 300, b3.w, b3.h);
    return cv.toDataURL('image/png'); }, code);
  fs.writeFileSync('C:/Users/sms93/AppData/Local/Temp/claude/s/910877069862/scratchpad/v61/shots/bust.png', Buffer.from(url.split(',')[1], 'base64')); return 'ok';
}
