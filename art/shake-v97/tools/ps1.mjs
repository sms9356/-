// 토너 흔들기 v9.7 점검: 무대 크기, 5곳 ← → 번갈아(70ms) 성공, 마우스 흔들기 성공, 가만히 → 시간 초과, 같은 키만(자동 반복) → 안 오름,
// 난이도(278ms 간격 = 초당 3.6번: 원래 감소 10이면 성공 · 보통 12면 실패), 완화 빠름, 그림(캔버스 바로 뜨기), 프레임
import fs from 'fs';
const OUT = 'C:/Users/sms93/AppData/Local/Temp/claude/s/910877069862/scratchpad/v61/shots/';
export default async function run(page) {
  const errs = []; page.on('pageerror', e => errs.push(String(e)));
  await page.setViewportSize({ width: 1280, height: 860 });
  await page.waitForFunction(() => window.__toegun && window.__toegun.play, null, { timeout: 900000 });
  const r = { maps: [] };
  const start = async o => { await page.evaluate(o => { const T = window.__toegun; T.end && T.end(); window.__shakeLast = null; window.__shakeTest = o; T.play('shake'); T.state.practice = true; }, o);
    await page.waitForFunction(() => window.__toegun.shake && window.__toegun.state.ctx && window.__toegun.state.ctx.started, null, { timeout: 30000 });
    await page.evaluate(() => { const c = window.__toegun.state.ctx, f0 = c.fail; window.__why = null; c.fail = function (w) { window.__why = w || 'timeup'; return f0.apply(this, arguments); }; }); };
  const keyBot = ms => page.evaluate(ms => { let d = 1; window.__kb = setInterval(() => { if (!window.__toegun.shake) return clearInterval(window.__kb); window.dispatchEvent(new KeyboardEvent('keydown', { code: d > 0 ? 'ArrowRight' : 'ArrowLeft', bubbles: true })); d = -d; }, ms); }, ms);
  const stopBot = () => page.evaluate(() => clearInterval(window.__kb));
  const waitEnd = () => page.waitForFunction(() => window.__shakeLast, null, { timeout: 40000 }).catch(() => {});
  const last = async () => { const L = await page.evaluate(() => window.__shakeLast); await stopBot(); return { st: L && L.st, gauge: L && L.gauge, alt: L && L.alt, t: L && L.t, decay: L && L.decay, why: await page.evaluate(() => window.__why) }; };
  const grab = (cond, n) => page.evaluate(([cond]) => new Promise(res => { const f = () => { const K = window.__toegun.shake; if (!K) return res(null); const s = K.st(); if (new Function('s', 'return ' + cond)(s)) return res(document.querySelector('.tnr-cv').toDataURL('image/png')); requestAnimationFrame(f); }; f(); }), [cond]).then(d => { if (d) fs.writeFileSync(OUT + n + '.png', Buffer.from(d.split(',')[1], 'base64')); return !!d; });
  const MAPS = ['copy', 'sales', 'night', 'lobby', 'storage'], STAFF = ['02', '04', '06', '08', '10'];
  for (let m = 0; m < 5; m++) { await start({ map: MAPS[m], seed: 3 + m, staff: STAFF[m] });
    if (m === 0) r.page = await page.evaluate(() => { const a = document.querySelector('.tnr').getBoundingClientRect(), b = document.querySelector('.tnr-cv').getBoundingClientRect(); return { stage: [Math.round(a.width), Math.round(a.height)], cv: [Math.round(b.width), Math.round(b.height)] }; });
    await keyBot(70); await grab('s.gauge > 45', 's_' + MAPS[m]); if (m === 0) { await grab("s.st === 'won'", 'x'); await page.waitForTimeout(250); } await waitEnd(); r.maps.push({ m: MAPS[m], ...(await last()) }); }
  // 성공 장면(카트리지가 들어가는 중 · 종이)
  { await start({ map: 'copy', seed: 9, staff: '03' }); await keyBot(60); await grab("s.st === 'won'", 'x'); await page.waitForTimeout(120); const a = await page.evaluate(() => document.querySelector('.tnr-cv').toDataURL('image/png')); fs.writeFileSync(OUT + 's_won1.png', Buffer.from(a.split(',')[1], 'base64')); await page.waitForTimeout(500); const b = await page.evaluate(() => document.querySelector('.tnr-cv') ? document.querySelector('.tnr-cv').toDataURL('image/png') : null); if (b) fs.writeFileSync(OUT + 's_won2.png', Buffer.from(b.split(',')[1], 'base64')); await waitEnd(); r.wonShot = await last(); }
  // 마우스 흔들기
  { await start({ map: 'sales', seed: 11, staff: '05' }); const q = await page.evaluate(() => { const b = document.querySelector('.tnr-cv').getBoundingClientRect(); return [b.left, b.top, b.width, b.height]; }); let d = 1; for (let i = 0; i < 400; i++) { const done = await page.evaluate(() => !window.__toegun.shake || window.__toegun.shake.st().st !== 'play'); if (done) break; await page.mouse.move(q[0] + q[2] * (.5 + d * .2), q[1] + q[3] * .6, { steps: 3 }); d = -d; } await waitEnd(); r.mouse = await last(); }
  // 가만히 → 시간 초과 · 끝나기 직전 그림
  { await start({ map: 'night', seed: 12, staff: '07' }); await page.waitForTimeout(3000); await grab('s.t > 3', 's_idle'); await waitEnd(); r.idle = await last(); }
  // 같은 키만(자동 반복 포함) → 한 번만 오름
  { await start({ map: 'lobby', seed: 13, staff: '09' }); await page.evaluate(() => { for (let i = 0; i < 30; i++) window.dispatchEvent(new KeyboardEvent('keydown', { code: 'ArrowRight', repeat: i > 0, bubbles: true })); }); r.sameKey = await page.evaluate(() => window.__toegun.shake.st()); await page.evaluate(() => window.__toegun.end && window.__toegun.end()); }
  // 난이도: 278ms 간격(초당 3.6번)
  r.diff = []; for (const orig of [false, true]) for (const sd of [21, 22]) { await start({ map: 'storage', seed: sd, staff: '04', orig }); await keyBot(278); await waitEnd(); const L = await last(); r.diff.push({ orig, st: L.st, gauge: L.gauge, decay: L.decay, t: L.t }); }
  // 완화: 278ms 간격도 성공(8씩 · 감소 10)
  await page.evaluate(() => { window.__toegun.end && window.__toegun.end(); document.querySelector('#b-relax').click(); });
  { await start({ map: 'copy', seed: 31, staff: '06' }); await keyBot(278); await waitEnd(); r.relax = await last(); }
  await page.evaluate(() => { window.__toegun.end && window.__toegun.end(); document.querySelector('#b-relax').click(); });
  const FR = () => page.evaluate(() => new Promise(res => { const a = []; let l = performance.now(), k = 0; (function f() { const t = performance.now(); a.push(t - l); l = t; if (++k < 200) requestAnimationFrame(f); else { const s = a.slice(5).sort((p, q) => p - q); res({ p50: +s[s.length >> 1].toFixed(1), p95: +s[Math.floor(s.length * .95)].toFixed(1) }); } })(); }));
  r.frames = {}; for (const mp of ['copy', 'storage']) { await start({ map: mp, seed: 28, staff: '03', orig: true }); await keyBot(120); r.frames[mp] = await FR(); await stopBot(); }
  await page.evaluate(() => { const T = window.__toegun; T.end && T.end(); window.__moleTest = { map: 'night', seed: 5 }; T.play('mole'); T.state.practice = true; }); await page.waitForFunction(() => window.__toegun.state.ctx && window.__toegun.state.ctx.started, null, { timeout: 20000 }); r.moleFrames = await FR();
  await page.evaluate(() => window.__toegun.end && window.__toegun.end());
  r.errs = errs; return r;
}
