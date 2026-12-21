// 캐비닛 자물쇠 v9.8 그림만: 페이지 화면(버튼 포함) · 야간 · 메모 떼기 · 열림
import fs from 'fs';
const OUT = 'C:/Users/sms93/AppData/Local/Temp/claude/s/910877069862/scratchpad/v61/shots/';
export default async function run(page) {
  const errs = []; page.on('pageerror', e => errs.push(String(e)));
  await page.setViewportSize({ width: 1280, height: 860 });
  await page.waitForFunction(() => window.__toegun && window.__toegun.play, null, { timeout: 900000 });
  const start = async o => { await page.evaluate(o => { const T = window.__toegun; T.end && T.end(); window.__lockLast = null; window.__lockTest = o; T.play('lock'); T.state.practice = true; }, o);
    await page.waitForFunction(() => window.__toegun.lock && window.__toegun.state.ctx && window.__toegun.state.ctx.started, null, { timeout: 30000 }); };
  const grab = (cond, n) => page.evaluate(([cond]) => new Promise(res => { const f = () => { const K = window.__toegun.lock; if (!K) return res(null); const s = K.st(); if (new Function('s', 'return ' + cond)(s)) return res(document.querySelector('.lkc-cv').toDataURL('image/png')); requestAnimationFrame(f); }; f(); }), [cond])
    .then(a => { if (a) fs.writeFileSync(OUT + n + '.png', Buffer.from(a.split(',')[1], 'base64')); return !!a; });
  const r = {};
  await start({ map: 'supply', seed: 3, staff: '02', code: [3, 8, 1, 6] }); await page.waitForTimeout(400); await page.locator('.lkc').screenshot({ path: OUT + 'p_lock.png' });
  await grab("s.memo === 'peel'", 'x'); await page.waitForTimeout(250); await grab('true', 's_peel');
  await start({ map: 'night', seed: 4, staff: '04', code: [9, 6, 8, 2] }); await grab('s.t > 1.2', 's_night');
  await start({ map: 'office', seed: 5, staff: '06', code: [7, 1, 0, 3] }); await page.evaluate(() => { window.__toegun.end && 0; }); await page.waitForFunction(() => window.__toegun.lock.st().memo !== 'show', null, { timeout: 20000 });
  await page.keyboard.type('7103'); await page.keyboard.press('Enter'); await page.waitForTimeout(80); await grab('true', 's_won1'); await page.waitForTimeout(450); await grab('true', 's_won2');
  await page.evaluate(() => window.__toegun.end && window.__toegun.end());
  r.errs = errs; return r;
}
