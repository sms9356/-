// 엘리베이터 버튼 v10.0 점검: 무대 크기, 5곳 실제 클릭으로 말한 층 모두 누르기 성공, 말하는 중 누르기 무시, 이미 누른 층 무시, 말 안 한 층 → 원래 실패 문구,
// 가만히 → 시간 초과, 말하는 간격(보통 0.85 · 원래 1.0 · 완화 1.25초 · 3명), 들린 층 = 정답, 키보드(Tab · Enter), 그림, 프레임
import fs from 'fs';
const OUT = 'C:/Users/sms93/AppData/Local/Temp/claude/s/910877069862/scratchpad/v61/shots/';
export default async function run(page) {
  const errs = []; page.on('pageerror', e => errs.push(String(e)));
  await page.setViewportSize({ width: 1280, height: 860 });
  await page.waitForFunction(() => window.__toegun && window.__toegun.play, null, { timeout: 900000 });
  const r = { maps: [] };
  /* 시작하면서 말하는 층과 시각을 기록 */
  const start = async o => { await page.evaluate(o => { const T = window.__toegun; T.end && T.end(); window.__floorsLast = null; window.__floorsTest = o; T.play('floors'); T.state.practice = true; window.__heard = []; clearInterval(window.__hi); window.__hi = setInterval(() => { const K = window.__toegun.floors; if (!K) return; const s = K.st(), L = window.__heard; if (s.talking && (!L.length || L[L.length - 1][0] !== s.talking)) L.push([s.talking, performance.now()]); if (s.st === 'play' && !L.done) { L.done = performance.now(); } }, 10); }, o);
    await page.waitForFunction(() => window.__toegun.floors && window.__toegun.state.ctx && window.__toegun.state.ctx.started, null, { timeout: 30000 });
    await page.evaluate(() => { const c = window.__toegun.state.ctx, f0 = c.fail; window.__why = null; c.fail = function (w) { window.__why = w || 'timeup'; return f0.apply(this, arguments); }; }); };
  const S = () => page.evaluate(() => window.__toegun.floors ? window.__toegun.floors.st() : null);
  const waitPlay = () => page.waitForFunction(() => window.__toegun.floors && window.__toegun.floors.st().st === 'play', null, { timeout: 15000 });
  const waitEnd = () => page.waitForFunction(() => window.__floorsLast, null, { timeout: 40000 }).catch(() => {});
  const last = async () => { const L = await page.evaluate(() => window.__floorsLast); return L && { st: L.st, left: L.left, t: L.t, gap: L.gap, why: await page.evaluate(() => window.__why) }; };
  const grab = (cond, n) => page.evaluate(([cond]) => new Promise(res => { const f = () => { const K = window.__toegun.floors; if (!K) return res(null); const s = K.st(); if (new Function('s', 'return ' + cond)(s)) return res(document.querySelector('.flb-cv').toDataURL('image/png')); requestAnimationFrame(f); }; f(); }), [cond])
    .then(a => { if (a && n !== 'x') fs.writeFileSync(OUT + n + '.png', Buffer.from(a.split(',')[1], 'base64')); return !!a; });
  const press = f => page.click(`.flb-fl[data-f="${f}"]`);
  const heard = () => page.evaluate(() => { const L = window.__heard, d = []; for (let i = 1; i < L.length; i++) d.push(Math.round(L[i][1] - L[i - 1][1])); return { f: L.map(x => x[0]), d }; });
  const MAPS = ['main', 'glass', 'cargo', 'exec', 'old'];
  for (let m = 0; m < 5; m++) { await start({ map: MAPS[m], seed: 3 + m });
    if (m === 0) r.page = await page.evaluate(() => { const a = document.querySelector('.flb').getBoundingClientRect(), b = document.querySelector('.flb-cv').getBoundingClientRect(); return { stage: [Math.round(a.width), Math.round(a.height)], cv: [Math.round(b.width), Math.round(b.height)] }; });
    await grab('s.talking && s.t > 1.4', 'f_' + MAPS[m]); await waitPlay(); const s = await S(), hd = await heard();
    if (m === 1) { await press(s.want[0]); await press(s.want[1]); await page.waitForTimeout(200); await page.locator('.flb').screenshot({ path: OUT + 'p_floors.png' }); }
    for (const f of hd.f.slice(m === 1 ? 0 : 0)) await press(f).catch(() => {});
    let won = null; if (m === 0) won = await grab("s.st === 'won' && s.endT > .3", 'f_run'); if (m === 1) won = await grab("s.st === 'won' && s.endT > 1.1", 'f_won');
    await waitEnd(); r.maps.push({ m: MAPS[m], heardOk: hd.f.slice().sort().join() === s.want.slice().sort().join(), gapMs: hd.d, won, ...(await last()) }); }
  // 말하는 중 누르기 무시 · 같은 층 두 번 · 틀린 층
  { await start({ map: 'exec', seed: 11 }); await page.waitForTimeout(500); const s0 = await S(); const bad = ['B2', 'B1', '1', '2', '3', '4'].find(f => !s0.want.includes(f)); await press(bad); await press(s0.want[0]); const s1 = await S(); await waitPlay(); await press(s0.want[0]); await press(s0.want[0]); const s2 = await S();
    r.early = { stWhileTalking: s1.st, on: s1.on.length, afterDouble: s2.left }; await press(bad); await grab("s.st === 'fail' && s.endT > .95", 'f_fail'); await waitEnd(); r.wrong = { bad, ...(await last()) }; }
  // 키보드: 버튼에 초점 두고 Enter
  { await start({ map: 'main', seed: 12 }); await waitPlay(); for (const f of (await S()).want) { await page.focus(`.flb-fl[data-f="${f}"]`); await page.keyboard.press('Enter'); await page.waitForTimeout(40); } await waitEnd(); r.keyboard = await last(); }
  // 가만히
  { await start({ map: 'old', seed: 13 }); await grab('s.t > 18.5', 'f_hurry'); await waitEnd(); r.idle = await last(); }
  // 원래 간격
  { await start({ map: 'cargo', seed: 14, orig: true }); await waitPlay(); r.origGap = (await heard()).d; await page.evaluate(() => window.__toegun.end()); }
  // 자리 · 층 · 차례가 판마다 달라지는지(시드 없이 20판)
  { const seen = new Set(), mp = []; let same = 0; for (let i = 0; i < 20; i++) { await start(null); const s = await S(); seen.add(s.order.join()); if (mp[mp.length - 1] === s.map) same++; mp.push(s.map); } r.random = { distinct: seen.size, sameMapInRow: same, maps: new Set(mp).size }; }
  // 완화
  await page.evaluate(() => { window.__toegun.end && window.__toegun.end(); document.querySelector('#b-relax').click(); });
  { await start({ map: 'glass', seed: 31 }); await waitPlay(); await grab('true', 'f_relax'); const hd = await heard(); for (const f of hd.f) await press(f); await waitEnd(); r.relax = { n: hd.f.length, d: hd.d, ...(await last()) }; }
  await page.evaluate(() => { window.__toegun.end && window.__toegun.end(); document.querySelector('#b-relax').click(); });
  const FR = () => page.evaluate(() => new Promise(res => { const a = []; let l = performance.now(), k = 0; (function f() { const t = performance.now(); a.push(t - l); l = t; if (++k < 200) requestAnimationFrame(f); else { const s = a.slice(5).sort((p, q) => p - q); res({ p50: +s[s.length >> 1].toFixed(1), p95: +s[Math.floor(s.length * .95)].toFixed(1) }); } })(); }));
  r.frames = {}; for (const mp of ['glass', 'exec']) { await start({ map: mp, seed: 28 }); r.frames[mp] = await FR(); }
  await page.evaluate(() => { const T = window.__toegun; T.end && T.end(); window.__moleTest = { map: 'night', seed: 5 }; T.play('mole'); T.state.practice = true; }); await page.waitForFunction(() => window.__toegun.state.ctx && window.__toegun.state.ctx.started, null, { timeout: 20000 }); r.moleFrames = await FR();
  await page.evaluate(() => { clearInterval(window.__hi); window.__toegun.end && window.__toegun.end(); });
  r.errs = errs; return r;
}
