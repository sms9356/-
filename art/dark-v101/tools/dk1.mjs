// 정전된 창고 v10.1 점검: 5곳 실제 클릭으로 도장 셋 찾기, 야근 도장 · 빨간 물건 −2초, 빈 곳 · 고양이는 벌점 없음, 이미 찾은 도장 무시, 가만히 → 시간 초과,
// 도장 · 가짜 · 물건이 겹치지 않는지, 완화(가짜 없음 · 불빛 104), 보상 · 다음 업무, 불빛으로만 찾는 봇의 걸린 시간, 어두운 곳에서 도장이 안 보이는지(화소), 그림, 프레임
import fs from 'fs';
const OUT = 'C:/Users/sms93/AppData/Local/Temp/claude/s/910877069862/scratchpad/v61/shots/';
export default async function run(page) {
  const errs = []; page.on('pageerror', e => errs.push(String(e)));
  await page.setViewportSize({ width: 1280, height: 860 });
  await page.waitForFunction(() => window.__toegun && window.__toegun.secret, null, { timeout: 900000 });
  const r = { maps: [] };
  const start = async (o, keep) => { await page.evaluate(([o, keep]) => { const T = window.__toegun; T.end && T.end(); window.__darkLast = null; window.__darkTest = o; T.secret('dark'); if (!keep) T.state.practice = true; }, [o, keep]);
    await page.waitForFunction(() => window.__toegun.dark && window.__toegun.state.ctx && window.__toegun.state.ctx.started, null, { timeout: 30000 });
    await page.evaluate(() => { const c = window.__toegun.state.ctx, f0 = c.fail; window.__why = null; c.fail = function (w) { window.__why = w || 'timeup'; return f0.apply(this, arguments); }; }); };
  const S = () => page.evaluate(() => window.__toegun.dark ? window.__toegun.dark.st() : null);
  const waitEnd = ms => page.waitForFunction(() => window.__darkLast, null, { timeout: ms || 40000 }).catch(() => {});
  const last = async () => { const L = await page.evaluate(() => window.__darkLast); return L && { st: L.st, found: L.found, bad: L.bad, t: L.t, why: await page.evaluate(() => window.__why) }; };
  const grab = (cond, n) => page.evaluate(([cond]) => new Promise(res => { const f = () => { const K = window.__toegun.dark; if (!K) return res(null); const s = K.st(); if (new Function('s', 'return ' + cond)(s)) return res(document.querySelector('.dkb-cv').toDataURL('image/png')); requestAnimationFrame(f); }; f(); }), [cond])
    .then(a => { if (a) fs.writeFileSync(OUT + n + '.png', Buffer.from(a.split(',')[1], 'base64')); return !!a; });
  const box = () => page.evaluate(() => { const b = document.querySelector('.dkb-cv').getBoundingClientRect(); return [b.left, b.top, b.width / 852]; });
  let B = null; const to = async (x, y, steps) => page.mouse.move(B[0] + x * B[2], B[1] + y * B[2], { steps: steps || 1 }), hit = async (x, y) => page.mouse.click(B[0] + x * B[2], B[1] + y * B[2]);
  const MAPS = ['stock', 'archive', 'server', 'garage', 'attic'];
  for (let m = 0; m < 5; m++) { await start({ map: MAPS[m] }); B = await box(); if (m === 0) r.page = [Math.round(852 * B[2])];
    const s = await S(); await to(s.stamps[0][0] - 20, s.stamps[0][1] + 8, 8); await page.waitForTimeout(500); await grab('true', 'd_' + MAPS[m]);
    if (m === 1) await page.locator('.dkb').screenshot({ path: OUT + 'p_dark.png' });
    await hit(s.stamps[0][0], s.stamps[0][1]); await hit(s.stamps[0][0], s.stamps[0][1]); const a = await S(); if (m === 0) { await page.waitForTimeout(120); await grab('true', 'd_found'); } await hit(s.stamps[1][0], s.stamps[1][1]); await hit(s.stamps[2][0], s.stamps[2][1]);
    if (m === 0) await grab("s.st === 'won' && s.endT > .52 && s.endT < .7", 'd_blink'); if (m === 0 || m === 3) await grab("s.st === 'won' && s.endT > 1.4", 'd_won' + m); await waitEnd(); r.maps.push({ m: MAPS[m], twice: a.found, ...(await last()) }); }
  // 벌점: 가짜 · 빨간 물건 · 빈 곳 · 고양이
  { await start({ map: 'archive' }); const s = await S(); await page.evaluate(() => { const c = window.__toegun.state.ctx, p0 = c.penalty; window.__pen = []; c.penalty = v => { window.__pen.push(v); return p0(v); }; });
    await to(s.fakes[0][0], s.fakes[0][1]); await page.waitForTimeout(200); await hit(s.fakes[0][0], s.fakes[0][1]); await page.waitForTimeout(90); await grab('true', 'd_fake'); const p1 = await page.evaluate(() => window.__pen.slice()); if (s.reds.length) { await hit(s.reds[0][0], s.reds[0][1]); await page.waitForTimeout(150); await grab('true', 'd_red'); } const p2 = await page.evaluate(() => window.__pen.slice());
    await hit(s.cat[0], s.cat[1]); await hit(300, 70); await page.waitForTimeout(100); await grab('true', 'd_cat'); const p3 = await page.evaluate(() => window.__pen.slice()); r.penalty = { fake: p1, red: p2, reds: s.reds.length, noPenCatEmpty: p3.length === p2.length, fakes: s.fakes.length }; await waitEnd(); r.penalty.idleEnd = await last(); }
  // 어두운 곳의 도장이 안 보이는지: 불빛을 멀리 두고 도장 자리 화소 밝기
  { await start({ map: 'stock' }); const s = await S(); const far = s.stamps.map(([x, y]) => [x, y]).sort((a, b) => b[0] - a[0])[0]; await to(far[0] > 490 ? 190 : 800, far[1] > 270 ? 100 : 480, 4); await page.waitForTimeout(700); r.darkPix = await page.evaluate(([x, y]) => { const d = document.querySelector('.dkb-cv').getContext('2d').getImageData((x - 12) * 2, (y - 4) * 2, 48, 40).data; let mx = 0; for (let i = 0; i < d.length; i += 4) mx = Math.max(mx, d[i], d[i + 1], d[i + 2]); return mx; }, far); }
  // 자리 겹침 · 무작위 24판
  { let over = 0, reds = 0; const mp = new Set(); for (let i = 0; i < 24; i++) { await start(null); const s = await S(); mp.add(s.map); reds += s.reds.length; const P = [...s.stamps, ...s.fakes]; for (const a of s.stamps) { if (P.some(b => b !== a && Math.abs(a[0] - b[0]) < 36 && a[1] === b[1])) over++; } if (s.stamps.some(a => a[0] < 158 || a[0] > 830)) over++; } r.random = { over, reds: +(reds / 24).toFixed(1), maps: mp.size }; }
  // 불빛으로만 찾는 봇: 줄마다 훑다가 불빛 안(반지름 74%)에 들어온 도장을 반응 시간 뒤 클릭. 가짜는 slip 확률로 속음
  { const bot = async (speed, react, slip) => { await start(null); B = await box(); let s = await S(), pen = 0; const t0 = Date.now(), seen = new Set(); const path = []; [120, 240, 362, 484].forEach((y, k) => { for (let i = 0; i <= 16; i++) { const f = i / 16; path.push([k % 2 ? 830 - f * 670 : 160 + f * 670, y]); } });
      for (let round = 0; round < 3; round++) for (const [x, y] of path) { await to(x, y); await page.waitForTimeout(speed); s = await S(); if (!s || s.st !== 'play') return { t: +((Date.now() - t0) / 1000).toFixed(1), won: !!s, pen }; for (const [i, f] of s.fakes.entries()) if (!seen.has(i) && Math.hypot(f[0] - x, f[1] - y) < s.rad * .74) { seen.add(i); if (Math.random() < slip) { await page.waitForTimeout(react); await hit(f[0], f[1]); pen++; } } for (const q of s.stamps) if (!q[2] && Math.hypot(q[0] - x, q[1] - y) < s.rad * .74) { await page.waitForTimeout(react); await hit(q[0], q[1]); } } return { t: null, won: false, pen }; };
    r.bot = { quick: [], slow: [] }; for (let i = 0; i < 6; i++) r.bot.quick.push(await bot(60, 420, .1)); for (let i = 0; i < 6; i++) r.bot.slow.push(await bot(190, 750, .4)); }
  // 보상과 다음 업무
  { await start({ map: 'server' }, true); const s = await S(); for (const q of s.stamps) await hit(q[0], q[1]); await waitEnd(); r.reward = await page.evaluate(() => ({ boost: window.__toegun.state.boost, mis: [...window.__toegun.state.mis] })); await page.waitForFunction(() => !window.__toegun.state.secret && window.__toegun.state.ctx && window.__toegun.state.ctx.started, null, { timeout: 30000 }).catch(() => { r.reward.next = 'no'; }); }
  // 가만히(불빛 깜빡 · 빨간 테두리)
  { await start({ map: 'garage' }); await grab('s.left < 4', 'd_hurry'); await waitEnd(); r.idle = await last(); }
  // 완화
  await page.evaluate(() => { window.__toegun.end && window.__toegun.end(); document.querySelector('#b-relax').click(); });
  { await start({ map: 'attic' }); const s = await S(); for (const q of s.stamps) await hit(q[0], q[1]); await waitEnd(); r.relax = { fakes: s.fakes.length, rad: s.rad, ...(await last()) }; }
  await page.evaluate(() => { window.__toegun.end && window.__toegun.end(); document.querySelector('#b-relax').click(); });
  const FR = () => page.evaluate(() => new Promise(res => { const a = []; let l = performance.now(), k = 0; (function f() { const t = performance.now(); a.push(t - l); l = t; if (++k < 200) requestAnimationFrame(f); else { const s = a.slice(5).sort((p, q) => p - q); res({ p50: +s[s.length >> 1].toFixed(1), p95: +s[Math.floor(s.length * .95)].toFixed(1) }); } })(); }));
  r.frames = {}; for (const mp of ['server', 'attic']) { await start({ map: mp }); r.frames[mp] = await FR(); }
  await page.evaluate(() => { const T = window.__toegun; T.end && T.end(); window.__moleTest = { map: 'night', seed: 5 }; T.play('mole'); T.state.practice = true; }); await page.waitForFunction(() => window.__toegun.state.ctx && window.__toegun.state.ctx.started, null, { timeout: 20000 }); r.moleFrames = await FR();
  await page.evaluate(() => { window.__toegun.end && window.__toegun.end(); });
  r.errs = errs; return r;
}
