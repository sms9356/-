// 캐비닛 자물쇠 v9.8 점검: 무대 크기, 5곳 ▲▼ 실제 클릭으로 맞추고 '열기' 성공, 숫자 키 + Enter 성공, ← → ↑ ↓ 성공, 바퀴 직접 누르기,
// 틀린 번호 → 원래 실패 문구 · 바퀴가 정답으로 굴러감, 메모 보이는 시간(보통 2.8 · 원래 3.2 · 완화 4.2 · 3자리), 가만히 → 시간 초과, 그림, 프레임
import fs from 'fs';
const OUT = 'C:/Users/sms93/AppData/Local/Temp/claude/s/910877069862/scratchpad/v61/shots/';
export default async function run(page) {
  const errs = []; page.on('pageerror', e => errs.push(String(e)));
  await page.setViewportSize({ width: 1280, height: 860 });
  await page.waitForFunction(() => window.__toegun && window.__toegun.play, null, { timeout: 900000 });
  const r = { maps: [] };
  const start = async o => { await page.evaluate(o => { const T = window.__toegun; T.end && T.end(); window.__lockLast = null; window.__lockTest = o; T.play('lock'); T.state.practice = true; }, o);
    await page.waitForFunction(() => window.__toegun.lock && window.__toegun.state.ctx && window.__toegun.state.ctx.started, null, { timeout: 30000 });
    await page.evaluate(() => { const c = window.__toegun.state.ctx, f0 = c.fail; window.__why = null; c.fail = function (w) { window.__why = w || 'timeup'; return f0.apply(this, arguments); }; }); };
  const S = () => page.evaluate(() => window.__toegun.lock ? window.__toegun.lock.st() : null);
  const waitEnd = () => page.waitForFunction(() => window.__lockLast, null, { timeout: 40000 }).catch(() => {});
  const last = async () => { const L = await page.evaluate(() => window.__lockLast); return { st: L && L.st, code: L && L.code.join(''), cur: L && L.cur.join(''), show: L && L.show, t: L && L.t, why: await page.evaluate(() => window.__why) }; };
  const grab = (cond, n) => page.evaluate(([cond]) => new Promise(res => { const f = () => { const K = window.__toegun.lock; if (!K) return res(null); const s = K.st(); if (new Function('s', 'return ' + cond)(s)) return res(document.querySelector('.lkc-cv').toDataURL('image/png')); requestAnimationFrame(f); }; f(); }), [cond])
    .then(a => { if (a && n !== 'x') fs.writeFileSync(OUT + n + '.png', Buffer.from(a.split(',')[1], 'base64')); return !!a; });
  const memoHide = () => page.evaluate(() => new Promise(res => { const f = () => { const K = window.__toegun.lock; if (!K) return res(null); const s = K.st(); if (s.memo !== 'show') return res(s.t); requestAnimationFrame(f); }; f(); }));
  const clickSolve = async () => { const s = await S(); for (let i = 0; i < s.n; i++) { let d = (s.code[i] - s.cur[i] + 10) % 10; const up = d <= 5; if (!up) d = 10 - d; for (let k = 0; k < d; k++) await page.click(`.lkc-ar[data-i="${i}"][data-d="${up ? 1 : -1}"]`); } };
  const MAPS = ['hr', 'secret', 'supply', 'office', 'night'], STAFF = ['02', '04', '06', '08', '10'], CODES = [[3, 8, 1, 6], [0, 9, 4, 7], [5, 5, 2, 9], [7, 1, 0, 3], [9, 6, 8, 2]];
  for (let m = 0; m < 5; m++) { await start({ map: MAPS[m], seed: 3 + m, staff: STAFF[m], code: CODES[m] });
    if (m === 0) r.page = await page.evaluate(() => { const a = document.querySelector('.lkc').getBoundingClientRect(), b = document.querySelector('.lkc-cv').getBoundingClientRect(); return { stage: [Math.round(a.width), Math.round(a.height)], cv: [Math.round(b.width), Math.round(b.height)] }; });
    await grab('s.t > 1', 's_' + MAPS[m]); const hideT = await memoHide(); if (m === 0) await grab("s.memo === 'peel' && s.t > " + (hideT + .25), 's_peel');
    await clickSolve(); const before = await S(); await page.click('.lkc-go'); await grab("s.st === 'won' && s.t > " + (before.t + .55), m === 0 ? 's_won' : 'x'); await waitEnd(); r.maps.push({ m: MAPS[m], hideT: +(hideT || 0).toFixed(2), ...(await last()) }); }
  // 숫자 키 + Enter
  { await start({ map: 'hr', seed: 11, staff: '03', code: [4, 0, 2, 6] }); await memoHide(); await page.keyboard.type('4026'); await page.waitForTimeout(150); await grab('s.t > 0', 's_typed'); await page.keyboard.press('Enter'); await waitEnd(); r.keys = await last(); }
  // ← → ↑ ↓ + Enter
  { await start({ map: 'supply', seed: 12, staff: '05', code: [1, 2, 3, 4] }); await memoHide(); const s = await S();
    for (let i = 0; i < s.n; i++) { if (i) await page.keyboard.press('ArrowRight'); let d = (s.code[i] - s.cur[i] + 10) % 10; const up = d <= 5; if (!up) d = 10 - d; for (let k = 0; k < d; k++) await page.keyboard.press(up ? 'ArrowUp' : 'ArrowDown'); }
    await page.keyboard.press('Enter'); await waitEnd(); r.arrows = await last(); }
  // 바퀴 직접 누르기(윗쪽 = +1, 아랫쪽 = -1)
  { await start({ map: 'office', seed: 13, staff: '07', code: [2, 2, 2, 2] }); const s0 = await S(); const q = await page.evaluate(() => { const b = document.querySelector('.lkc-cv').getBoundingClientRect(); return [b.left, b.top, b.width / 852]; });
    const LX = 310 - (s0.n * 72 + 44) / 2, wx = i => q[0] + (LX + 58 + i * 72) * q[2]; await page.mouse.click(wx(0), q[1] + 290 * q[2]); await page.mouse.click(wx(1), q[1] + 350 * q[2]); await page.mouse.click(wx(1), q[1] + 350 * q[2]);
    const s1 = await S(); r.wheelClick = { before: s0.cur.join(''), after: s1.cur.join(''), ok: s1.cur[0] === (s0.cur[0] + 1) % 10 && s1.cur[1] === (s0.cur[1] + 8) % 10 }; await page.evaluate(() => window.__toegun.end && window.__toegun.end()); }
  // 틀린 번호 → 실패 · 정답 공개
  { await start({ map: 'secret', seed: 14, staff: '09', code: [6, 3, 9, 1] }); await memoHide(); await page.keyboard.type('6390'); await page.keyboard.press('Enter'); await grab("s.st === 'fail' && s.t > " + ((await S()).t + .9), 's_fail'); await waitEnd(); r.wrong = await last(); }
  // 메모가 떠 있을 때 바로 '열기' → 실패
  { await start({ map: 'night', seed: 15, staff: '02', code: [1, 1, 1, 1] }); await page.click('.lkc-go'); await waitEnd(); r.early = await last(); }
  // 가만히 → 시간 초과(마지막 5초 그림)
  { await start({ map: 'night', seed: 16, staff: '04', code: [8, 3, 5, 0] }); await grab('s.t > 16.2', 's_hurry'); await waitEnd(); r.idle = await last(); }
  // 원래 메모 시간
  { await start({ map: 'hr', seed: 17, staff: '06', orig: true }); r.origHide = await memoHide(); await page.evaluate(() => window.__toegun.end && window.__toegun.end()); }
  // 완화: 3자리 · 4.2초
  await page.evaluate(() => { window.__toegun.end && window.__toegun.end(); document.querySelector('#b-relax').click(); });
  { await start({ map: 'office', seed: 18, staff: '08' }); const hideT = await memoHide(); await grab('s.t > 0', 's_relax'); await clickSolve(); await page.click('.lkc-go'); await waitEnd(); r.relax = { hideT, ...(await last()) }; }
  await page.evaluate(() => { window.__toegun.end && window.__toegun.end(); document.querySelector('#b-relax').click(); });
  const FR = () => page.evaluate(() => new Promise(res => { const a = []; let l = performance.now(), k = 0; (function f() { const t = performance.now(); a.push(t - l); l = t; if (++k < 200) requestAnimationFrame(f); else { const s = a.slice(5).sort((p, q) => p - q); res({ p50: +s[s.length >> 1].toFixed(1), p95: +s[Math.floor(s.length * .95)].toFixed(1) }); } })(); }));
  r.frames = {}; for (const mp of ['secret', 'night']) { await start({ map: mp, seed: 28, staff: '03' }); r.frames[mp] = await FR(); }
  await page.evaluate(() => { const T = window.__toegun; T.end && T.end(); window.__moleTest = { map: 'night', seed: 5 }; T.play('mole'); T.state.practice = true; }); await page.waitForFunction(() => window.__toegun.state.ctx && window.__toegun.state.ctx.started, null, { timeout: 20000 }); r.moleFrames = await FR();
  await page.evaluate(() => window.__toegun.end && window.__toegun.end());
  r.errs = errs; return r;
}
