// 책상 알까기 v9.5 점검: 무대 크기, 5곳 봇(미리 굴려 보고 고름) 성공, 내 돌 떨어짐 · 기회 다 씀 실패 문구, 짧게 끌면 취소, 지부장 돌 무게 영향(같은 시드 무게 있음/없음), 실제 마우스, 완화 2개 · 무게 없음, 그림, 프레임
const OUT = 'C:/Users/sms93/AppData/Local/Temp/claude/s/910877069862/scratchpad/v61/shots/';
export default async function run(page) {
  const errs = []; page.on('pageerror', e => errs.push(String(e)));
  await page.setViewportSize({ width: 1280, height: 860 });
  await page.waitForFunction(() => window.__toegun && window.__toegun.play, null, { timeout: 900000 });
  const r = { maps: [] };
  const start = async o => { await page.evaluate(o => { const T = window.__toegun; T.end && T.end(); window.__alkkagiLast = null; window.__alkkagiTest = o; T.play('alkkagi'); T.state.practice = true; }, o);
    await page.waitForFunction(() => window.__toegun.alkkagi && window.__toegun.state.ctx && window.__toegun.state.ctx.started, null, { timeout: 20000 });
    await page.evaluate(() => { const c = window.__toegun.state.ctx, f0 = c.fail; window.__why = null; c.fail = function (w) { window.__why = w || 'timeup'; return f0.apply(this, arguments); }; }); };
  const ST = () => page.evaluate(() => window.__toegun.alkkagi ? window.__toegun.alkkagi.st() : null);
  // 화면 좌표(클라이언트) ← 도트 좌표
  const cl = (x, y) => page.evaluate(([x, y]) => { const K = window.__toegun.alkkagi, [X, Y] = K.toStage(x, y), q = document.querySelector('.akg-cv').getBoundingClientRect(); return [q.left + X / 852 * q.width, q.top + Y / 548 * q.height]; }, [x, y]);
  // 가장 좋은 발사(끄는 방향 · 거리)를 미리 굴려 찾음
  const best = (mode) => page.evaluate(mode => { const K = window.__toegun.alkkagi; let b = null; const noisy = mode === 'noisy';
    for (let a = 0; a < 360; a += 3) for (let d = 8; d <= 46; d += 3) { const dx = Math.cos(a * Math.PI / 180) * d, dy = Math.sin(a * Math.PI / 180) * d, s = K.sim(dx, dy); if (!s) continue; const sc = (mode === 'suicide' ? (s.meOut ? 100 : 0) : (3 - s.left) * 10 - (s.meOut ? 100 : 0)) - d * .01; if (!b || sc > b.sc) b = { sc, dx, dy, left: s.left, meOut: s.meOut }; }
    if (noisy && b) { const a = Math.atan2(b.dy, b.dx) + (Math.random() * 2 - 1) * 4 * Math.PI / 180, d = Math.min(46, Math.hypot(b.dx, b.dy)) * (1 + (Math.random() * 2 - 1) * .1); b.dx = Math.cos(a) * d; b.dy = Math.sin(a) * d; } return b; }, mode);
  // 실제 끌기: 내 돌을 누르고 (돌 − 발사 방향 × 거리)까지 끌었다 놓음
  const drag = async (dx, dy, how) => { const s = await ST(), m = s.stones[0], [ax, ay] = await cl(m.x, m.y), [bx, by] = await cl(m.x - dx, m.y - dy);
    if (how === 'mouse') { await page.mouse.move(ax, ay); await page.mouse.down(); for (let i = 1; i <= 6; i++) await page.mouse.move(ax + (bx - ax) * i / 6, ay + (by - ay) * i / 6); await page.mouse.up(); return; }
    await page.evaluate(([ax, ay, bx, by]) => { const cv = document.querySelector('.akg-cv'); cv.dispatchEvent(new PointerEvent('pointerdown', { clientX: ax, clientY: ay, bubbles: true, cancelable: true })); window.dispatchEvent(new PointerEvent('pointermove', { clientX: bx, clientY: by })); window.dispatchEvent(new PointerEvent('pointerup', { clientX: bx, clientY: by })); }, [ax, ay, bx, by]); };
  const waitStill = () => page.waitForFunction(() => { const K = window.__toegun.alkkagi; return !K || (!K.st().moving) || K.st().st !== 'play'; }, null, { timeout: 30000, polling: 100 });
  const waitEnd = () => page.waitForFunction(() => window.__alkkagiLast, null, { timeout: 40000 }).catch(() => {});
  const last = async () => { const L = await page.evaluate(() => window.__alkkagiLast); return { st: L && L.st, shots: L && L.shots, left: L && L.left, t: L && L.t, hits: L && L.hits, hv: L && L.hv, why: await page.evaluate(() => window.__why) }; };
  const shot = async n => { const b = await page.evaluate(() => { const e = document.querySelector('.akg'); if (!e) return null; const q = e.getBoundingClientRect(); return { x: q.left, y: q.top, width: q.width, height: q.height }; }); if (b && b.width) await page.screenshot({ path: OUT + n + '.png', clip: b }); else (r.noshot = r.noshot || []).push(n); };
  const botGame = async (how, shots, mode) => { for (let k = 0; k < 4; k++) { const s = await ST(); if (!s || s.st !== 'play') break; const b = await best(mode); await drag(b.dx, b.dy, how); if (shots && k === 0) { await page.waitForTimeout(260); await shot(shots + '_hit'); } await page.waitForTimeout(80); await waitStill(); } };
  const MAPS = ['sales', 'dev', 'meet', 'lounge', 'roof'], STAFF = ['02', '04', '06', '08', '10'];
  for (let m = 0; m < 5; m++) { await start({ map: MAPS[m], seed: 3 + m, staff: STAFF[m] });
    if (m === 0) r.page = await page.evaluate(() => { const a = document.querySelector('.akg').getBoundingClientRect(), b = document.querySelector('.akg-cv').getBoundingClientRect(); return { stage: [Math.round(a.width), Math.round(a.height)], cv: [Math.round(b.width), Math.round(b.height)] }; });
    // 조준 중 장면(누른 채로 멈춤)
    { const s = await ST(), mm = s.stones[0], b = await best(), [ax, ay] = await cl(mm.x, mm.y), [bx, by] = await cl(mm.x - b.dx * .8, mm.y - b.dy * .8);
      await page.evaluate(([ax, ay, bx, by]) => { document.querySelector('.akg-cv').dispatchEvent(new PointerEvent('pointerdown', { clientX: ax, clientY: ay, bubbles: true, cancelable: true })); window.dispatchEvent(new PointerEvent('pointermove', { clientX: bx, clientY: by })); }, [ax, ay, bx, by]); await page.waitForTimeout(250); await shot('a_' + MAPS[m]);
      await page.evaluate(([ax, ay]) => window.dispatchEvent(new PointerEvent('pointerup', { clientX: ax + 1, clientY: ay })), [ax, ay]); r.cancel = r.cancel || await ST().then(s => s.shots); }
    await botGame('evt', m < 2 ? 'a_' + MAPS[m] : null); await page.waitForTimeout(500); if (m === 0 || m === 4) await shot('a_end_' + MAPS[m]); await waitEnd(); r.maps.push({ m: MAPS[m], ...(await last()) }); }
  // 내 돌 떨어뜨리기 → 실패 문구
  { await start({ map: 'dev', seed: 21, staff: '03' }); const b = await best('suicide'); await drag(b.dx, b.dy); await waitStill(); await page.waitForTimeout(450); await shot('a_fail'); await waitEnd(); r.suicide = await last(); }
  // 약하게 4번 → 기회 다 씀
  { await start({ map: 'meet', seed: 22, staff: '05' }); for (let k = 0; k < 4; k++) { await drag(0, k % 2 ? -6 : 6); await page.waitForTimeout(80); await waitStill(); } await waitEnd(); r.weak = await last(); }
  // 지부장 돌 무게: 같은 시드로 무게 있음/없음 봇 승률
  r.heavy = { on: [], off: [] }; for (const sd of [31, 32, 33, 34, 35, 36]) for (const off of [false, true]) { await start({ map: 'sales', seed: sd, staff: '07', nohvy: off }); await botGame('evt'); await waitEnd(); const L = await last(); r.heavy[off ? 'off' : 'on'].push(L.st === 'won' ? 'W' : 'L' + L.left); }
  // 사람처럼 어긋나는 봇(방향 ±4° · 힘 ±10%): 무게 있음/없음, 시드 8개
  r.noisy = { on: [], off: [] }; for (const sd of [61, 62, 63, 64, 65, 66, 67, 68]) for (const off of [false, true]) { await start({ map: 'meet', seed: sd, staff: '02', nohvy: off }); await page.evaluate(sd => { let s = sd * 7919; Math.random = () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; }, sd); await botGame('evt', null, 'noisy'); await waitEnd(); const L = await last(); r.noisy[off ? 'off' : 'on'].push(L.st === 'won' ? 'W' : 'L' + L.left); }
  // 실제 마우스
  { await start({ map: 'lounge', seed: 41, staff: '09' }); await botGame('mouse'); await waitEnd(); r.realMouse = await last(); }
  // 완화: 2개 · 무게 없음
  await page.evaluate(() => { window.__toegun.end && window.__toegun.end(); document.querySelector('#b-relax').click(); });
  await start({ map: 'roof', seed: 51, staff: '04' }); r.relaxInit = await ST().then(s => ({ n: s.stones.length - 1, hv: s.stones.some(x => x.hv) })); await botGame('evt'); await waitEnd(); r.relax = await last();
  await page.evaluate(() => { window.__toegun.end && window.__toegun.end(); document.querySelector('#b-relax').click(); });
  const FR = () => page.evaluate(() => new Promise(res => { const a = []; let last = performance.now(), k = 0; (function f() { const t = performance.now(); a.push(t - last); last = t; if (++k < 200) requestAnimationFrame(f); else { const s = a.slice(5).sort((p, q) => p - q); res({ p50: +s[s.length >> 1].toFixed(1), p95: +s[Math.floor(s.length * .95)].toFixed(1) }); } })(); }));
  r.frames = {}; for (const mp of ['dev', 'roof']) { await start({ map: mp, seed: 28, staff: '03' }); const b = await best(); await drag(b.dx, b.dy); r.frames[mp] = await FR(); }
  await page.evaluate(() => { const T = window.__toegun; T.end && T.end(); window.__moleTest = { map: 'night', seed: 5 }; T.play('mole'); T.state.practice = true; }); await page.waitForFunction(() => window.__toegun.state.ctx && window.__toegun.state.ctx.started, null, { timeout: 20000 }); r.moleFrames = await FR();
  await page.evaluate(() => window.__toegun.end && window.__toegun.end());
  r.errs = errs; return r;
}
