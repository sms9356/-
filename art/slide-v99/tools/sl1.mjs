// 증명사진 퍼즐 v9.9 점검: 무대 크기, 5곳 실제 마우스로 판 누르기 성공(최단 풀이), 방향키 성공, 이웃 아닌 칸 누르면 안 움직임,
// 힌트(가만히 4초 · 완화 2.5초) 조각 = 되돌릴 조각 · 힌트만 따라 눌러도 성공, 가만히 → 시간 초과, 섞는 횟수(보통 6 · 원래 4 · 완화 3)와 최단 풀이 길이, 그림, 프레임
import fs from 'fs';
const OUT = 'C:/Users/sms93/AppData/Local/Temp/claude/s/910877069862/scratchpad/v61/shots/';
const adj = i => { const x = i % 3, y = (i / 3) | 0, o = []; if (x > 0) o.push(i - 1); if (x < 2) o.push(i + 1); if (y > 0) o.push(i - 3); if (y < 2) o.push(i + 3); return o; };
const solve = pos => { const goal = '012345678', s0 = pos.join(''); if (s0 === goal) return []; const prev = new Map([[s0, null]]), q = [s0];
  for (let h = 0; h < q.length; h++) { const s = q[h], b = s.indexOf('8'); for (const j of adj(b)) { const a = s.split(''); a[b] = a[j]; a[j] = '8'; const n = a.join(''); if (prev.has(n)) continue; prev.set(n, [s, j]); if (n === goal) { const out = []; let k = n; while (prev.get(k)) { const [p, c] = prev.get(k); out.unshift(c); k = p; } return out; } q.push(n); } } return null; };
export default async function run(page) {
  const errs = []; page.on('pageerror', e => errs.push(String(e)));
  await page.setViewportSize({ width: 1280, height: 860 });
  await page.waitForFunction(() => window.__toegun && window.__toegun.play, null, { timeout: 900000 });
  const r = { maps: [] };
  const start = async o => { await page.evaluate(o => { const T = window.__toegun; T.end && T.end(); window.__slideLast = null; window.__slideTest = o; T.play('slide'); T.state.practice = true; }, o);
    await page.waitForFunction(() => window.__toegun.slide && window.__toegun.state.ctx && window.__toegun.state.ctx.started, null, { timeout: 30000 }); };
  const S = () => page.evaluate(() => window.__toegun.slide ? window.__toegun.slide.st() : null);
  const waitEnd = () => page.waitForFunction(() => window.__slideLast, null, { timeout: 60000 }).catch(() => {});
  const last = async () => { const L = await page.evaluate(() => window.__slideLast); return L && { st: L.st, moves: L.moves, fit: L.fit, mix: L.mix, t: L.t }; };
  const grab = (cond, n) => page.evaluate(([cond]) => new Promise(res => { const f = () => { const K = window.__toegun.slide; if (!K) return res(null); const s = K.st(); if (new Function('s', 'return ' + cond)(s)) return res(document.querySelector('.sld-cv').toDataURL('image/png')); requestAnimationFrame(f); }; f(); }), [cond])
    .then(a => { if (a && n !== 'x') fs.writeFileSync(OUT + n + '.png', Buffer.from(a.split(',')[1], 'base64')); return !!a; });
  const geo = () => page.evaluate(() => { const b = document.querySelector('.sld-cv').getBoundingClientRect(); return [b.left, b.top, b.width / 852]; });
  const clickCell = async (q, i) => { await page.mouse.click(q[0] + (92 + (i % 3) * 116 + 58) * q[2], q[1] + (104 + ((i / 3) | 0) * 116 + 58) * q[2]); await page.waitForTimeout(90); };
  const MAPS = ['studio', 'issue', 'hr', 'scan', 'night'];
  for (let m = 0; m < 5; m++) { await start({ map: MAPS[m], seed: 3 + m }); const q = await geo();
    if (m === 0) r.page = await page.evaluate(() => { const a = document.querySelector('.sld').getBoundingClientRect(), b = document.querySelector('.sld-cv').getBoundingClientRect(); return { stage: [Math.round(a.width), Math.round(a.height)], cv: [Math.round(b.width), Math.round(b.height)] }; });
    await grab('s.t > 1', 's_' + MAPS[m]); const s = await S(), sol = solve(s.pos); for (const [k, c] of sol.entries()) { await clickCell(q, c); if (m === 0 && k === sol.length - 2) { await page.waitForTimeout(60); await grab('true', 's_mid'); } }
    if (m === 0) { await grab("s.st === 'won'", 'x'); const t0 = (await S()).t; await grab(`s.t > ${t0 + .55}`, 's_won1'); }
    if (m === 1) { await grab("s.st === 'won'", 'x'); const t0 = (await S()).t; r.won2 = await grab(`s.t > ${t0 + 1.02}`, 's_won2'); }
    await waitEnd(); r.maps.push({ m: MAPS[m], opt: sol.length, ...(await last()) }); }
  // 방향키
  { await start({ map: 'hr', seed: 11 }); const s = await S(), sol = solve(s.pos); let b = s.blank; const K = { 1: 'ArrowLeft', '-1': 'ArrowRight', 3: 'ArrowUp', '-3': 'ArrowDown' };
    for (const c of sol) { await page.keyboard.press(K[c - b]); b = c; await page.waitForTimeout(60); } await waitEnd(); r.keys = await last(); }
  // 이웃 아닌 칸 · 빈칸 누르기 → 안 움직임
  { await start({ map: 'issue', seed: 12 }); const q = await geo(), s = await S(); const far = [0, 1, 2, 3, 4, 5, 6, 7, 8].find(i => i !== s.blank && !adj(s.blank).includes(i)); await clickCell(q, far); await clickCell(q, s.blank); const s2 = await S(); r.badClick = { moves: s2.moves, same: s2.pos.join('') === s.pos.join('') }; }
  // 힌트: 가만히 4초 → 되돌릴 조각 · 힌트만 따라 눌러 풀기
  { await start({ map: 'studio', seed: 13 }); const q = await geo(); const t0 = (await S()).t; await page.waitForFunction(() => window.__toegun.slide.st().hint >= 0, null, { timeout: 15000 }); const s = await S(); r.hint = { after: +(s.t - t0).toFixed(2), tile: s.hint, expect: s.pos[s.path[s.path.length - 2]] }; await grab('true', 's_hint');
    for (let k = 0; k < 12; k++) { const s1 = await S(); if (!s1 || s1.st !== 'play') break; if (s1.hint < 0) { await page.waitForFunction(() => !window.__toegun.slide || window.__toegun.slide.st().hint >= 0, null, { timeout: 15000 }); continue; } await clickCell(q, s1.pos.indexOf(s1.hint)); }
    await waitEnd(); r.hintSolve = await last(); }
  // 가만히 → 시간 초과(마지막 그림)
  { await start({ map: 'night', seed: 14 }); await grab('s.t > 32', 's_hurry'); await waitEnd(); r.idle = await last(); }
  // 섞기 · 최단 풀이 길이(보통 6 · 원래 4)
  r.mix = {}; for (const [k, o] of [['normal', {}], ['orig', { orig: true }]]) { const L = []; for (let sd = 21; sd < 33; sd++) { await start({ map: 'hr', seed: sd, ...o }); const s = await S(); L.push(solve(s.pos).length); } r.mix[k] = { mix: (await S()).mix, opt: L, avg: +(L.reduce((a, b) => a + b, 0) / L.length).toFixed(2) }; }
  // 완화: 3번 섞음 · 힌트 2.5초
  await page.evaluate(() => { window.__toegun.end && window.__toegun.end(); document.querySelector('#b-relax').click(); });
  { await start({ map: 'scan', seed: 31 }); const t0 = (await S()).t; await page.waitForFunction(() => window.__toegun.slide.st().hint >= 0, null, { timeout: 15000 }); const s = await S(); const q = await geo(), sol = solve(s.pos); for (const c of sol) await clickCell(q, c); await waitEnd(); r.relax = { hintAfter: +(s.t - t0).toFixed(2), opt: sol.length, ...(await last()) }; }
  await page.evaluate(() => { window.__toegun.end && window.__toegun.end(); document.querySelector('#b-relax').click(); });
  const FR = () => page.evaluate(() => new Promise(res => { const a = []; let l = performance.now(), k = 0; (function f() { const t = performance.now(); a.push(t - l); l = t; if (++k < 200) requestAnimationFrame(f); else { const s = a.slice(5).sort((p, q) => p - q); res({ p50: +s[s.length >> 1].toFixed(1), p95: +s[Math.floor(s.length * .95)].toFixed(1) }); } })(); }));
  r.frames = {}; for (const mp of ['studio', 'scan']) { await start({ map: mp, seed: 28 }); r.frames[mp] = await FR(); }
  await page.evaluate(() => { const T = window.__toegun; T.end && T.end(); window.__moleTest = { map: 'night', seed: 5 }; T.play('mole'); T.state.practice = true; }); await page.waitForFunction(() => window.__toegun.state.ctx && window.__toegun.state.ctx.started, null, { timeout: 20000 }); r.moleFrames = await FR();
  await page.evaluate(() => window.__toegun.end && window.__toegun.end());
  r.errs = errs; return r;
}
