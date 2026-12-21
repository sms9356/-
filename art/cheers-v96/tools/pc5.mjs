// 건배 타이밍 v9.6: 기록용 그림 — 5곳 헛말 중 · 늦음 · 먼저(캔버스에서 바로 뜸)
import fs from 'fs';
const OUT = 'C:/Users/sms93/AppData/Local/Temp/claude/s/910877069862/scratchpad/v61/shots/';
export default async function run(page) {
  const errs = []; page.on('pageerror', e => errs.push(String(e)));
  await page.waitForFunction(() => window.__toegun && window.__toegun.play, null, { timeout: 900000 });
  const grab = async (o, cond, act, delay) => { await page.evaluate(o => { const T = window.__toegun; T.end && T.end(); window.__cheersTest = o; T.play('cheers'); T.state.practice = true; }, o);
    await page.waitForFunction(() => window.__toegun.cheers && window.__toegun.state.ctx && window.__toegun.state.ctx.started, null, { timeout: 30000 });
    return page.evaluate(([cond, act, delay]) => new Promise(res => { const f = () => { const K = window.__toegun.cheers; if (!K) return res(null); const s = K.st(); if (new Function('s', 'return ' + cond)(s)) { if (act) document.querySelector('.chs').dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true })); let n = 0; const w = () => { if (++n < delay) return requestAnimationFrame(w); res(document.querySelector('.chs-cv').toDataURL('image/png')); }; return requestAnimationFrame(w); } requestAnimationFrame(f); }; f(); }), [cond, act, delay]); };
  const save = (n, d) => { if (d) fs.writeFileSync(OUT + n + '.png', Buffer.from(d.split(',')[1], 'base64')); return !!d; };
  const r = {}; const MAPS = ['pork', 'chicken', 'sashimi', 'rooftop', 'gala'], STAFF = ['02', '04', '06', '08', '10'];
  for (let m = 0; m < 5; m++) r[MAPS[m]] = save('g_' + MAPS[m], await grab({ map: MAPS[m], seed: 3 + m, staff: STAFF[m], trick: false }, 's.word && s.t > 1.7', false, 1));
  r.late = save('g_late', await grab({ map: 'sashimi', seed: 13, staff: '07', trick: false }, 's.go && s.sinceGo > .75', false, 20));
  await page.evaluate(() => window.__toegun.end && window.__toegun.end()); r.errs = errs; return r;
}
