// 우산 의전 v9.3 점검: 무대 크기, 5곳 마우스 봇(바람 보정) 성공, 안 움직임 실패 문구, 바람 무시 봇 · 늦게 따라가는 봇(보통 vs 완화), 실제 키보드 · 실제 마우스, 완화 바람 없음, 번개 그림, 프레임
const OUT = 'C:/Users/sms93/AppData/Local/Temp/claude/s/910877069862/scratchpad/v61/shots/';
export default async function run(page) {
  const errs = []; page.on('pageerror', e => errs.push(String(e)));
  await page.setViewportSize({ width: 1280, height: 860 });
  await page.waitForFunction(() => window.__toegun && window.__toegun.play, null, { timeout: 900000 });
  const r = { maps: [] };
  // mode: 'aim'(바람 보정) · 'naive'(바람 무시) · 'lag'(0.3초 늦게 보고 따라감) · null(안 움직임)
  const start = async (o, mode) => { await page.evaluate(([o, mode]) => { const T = window.__toegun; T.end && T.end(); window.__rainLast = null; window.__rainTest = o; T.play('rain'); T.state.practice = true;
      const tok = window.__botTok = {}, hist = [];
      if (mode) (function f(now) { if (window.__botTok !== tok) return; const K = window.__toegun.rain; if (!K) { if (!window.__rainLast) requestAnimationFrame(f); return; } const s = K.st(); if (s.st !== 'play') return;
        hist.push({ now, bx: s.bx, sh: s.shift }); while (hist.length && hist[0].now < now - 300) hist.shift();
        const src = mode === 'lag' ? hist[0] : { bx: s.bx, sh: s.shift }, tx = src.bx + 4 - (mode === 'aim' ? s.shift : 0);
        const cvr = document.querySelector('.umb-cv').getBoundingClientRect(), cx = cvr.left + tx / 213 * cvr.width;
        document.querySelector('.umb').dispatchEvent(new PointerEvent('pointermove', { clientX: cx, clientY: cvr.top + cvr.height * .5, bubbles: true })); requestAnimationFrame(f); })(performance.now()); }, [o, mode]);
    await page.waitForFunction(() => window.__toegun.rain && window.__toegun.state.ctx && window.__toegun.state.ctx.started, null, { timeout: 20000 });
    await page.evaluate(() => { const c = window.__toegun.state.ctx, f0 = c.fail; window.__why = null; c.fail = function (w) { window.__why = w || 'timeup'; return f0.apply(this, arguments); }; }); };
  const ST = () => page.evaluate(() => window.__toegun.rain ? window.__toegun.rain.st() : null);
  const waitEnd = () => page.waitForFunction(() => window.__rainLast, null, { timeout: 40000 }).catch(() => {});
  const last = async () => { const L = await page.evaluate(() => window.__rainLast); return { st: L && L.st, t: L && L.t, wetPeak: L && L.wetPeak, unc: L && L.uncoverT, why: await page.evaluate(() => window.__why) }; };
  const waitOver = () => page.waitForFunction(() => { const K = window.__toegun.rain; return !K || K.st().st !== 'play'; }, null, { timeout: 30000, polling: 'raf' });
  const shot = async n => { const b = await page.evaluate(() => { const q = document.querySelector('.umb').getBoundingClientRect(); return { x: q.left, y: q.top, width: q.width, height: q.height }; }); await page.screenshot({ path: OUT + n + '.png', clip: b }); };
  const MAPS = ['front', 'cross', 'park', 'alley', 'storm'], STAFF = ['02', '04', '06', '08', '10'];
  for (let m = 0; m < 5; m++) { await start({ map: MAPS[m], seed: 3 + m, staff: STAFF[m] }, 'aim');
    if (m === 0) r.page = await page.evaluate(() => { const a = document.querySelector('.umb').getBoundingClientRect(), b = document.querySelector('.umb-cv').getBoundingClientRect(); return { stage: [Math.round(a.width), Math.round(a.height)], cv: [Math.round(b.width), Math.round(b.height)] }; });
    await page.waitForFunction(() => { const K = window.__toegun.rain; return !K || K.st().t > 3 || K.st().st !== 'play'; }, null, { timeout: 15000, polling: 'raf' }).catch(() => {}); await shot('n_' + MAPS[m]);
    if (m === 0) { await page.waitForFunction(() => { const K = window.__toegun.rain; return !K || Math.abs(K.st().wind) > .8 || K.st().st !== 'play'; }, null, { timeout: 15000, polling: 'raf' }).catch(() => {}); r.gustSt = await ST(); await shot('n_gust'); }
    await waitOver(); await page.waitForTimeout(650); if (m === 0 || m === 4) await shot('n_won_' + MAPS[m]);
    await waitEnd(); r.maps.push({ m: MAPS[m], ...(await last()) }); }
  await start({ map: 'cross', seed: 21, staff: '03' }, null); await waitOver(); await page.waitForTimeout(450); await shot('n_fail'); await waitEnd(); r.none = await last();
  r.naive = []; r.lag = []; for (const sd of [31, 32, 33]) { await start({ map: 'park', seed: sd, staff: '05' }, 'naive'); await waitEnd(); r.naive.push(await last()); await start({ map: 'park', seed: sd, staff: '05' }, 'lag'); await waitEnd(); r.lag.push(await last()); }
  // 실제 키보드(← → 누르고 떼기)
  { await start({ map: 'alley', seed: 41, staff: '07' }, null); let held = null;
    for (let i = 0; i < 2000; i++) { const s = await ST(); if (!s || s.st !== 'play') break; const d = s.bx + 4 - s.shift - s.ux, want = d > 1.5 ? 'ArrowRight' : d < -1.5 ? 'ArrowLeft' : null; if (want !== held) { if (held) await page.keyboard.up(held); if (want) await page.keyboard.down(want); held = want; } await page.waitForTimeout(16); }
    if (held) await page.keyboard.up(held); await waitEnd(); r.realKeys = await last(); }
  // 실제 마우스
  { await start({ map: 'front', seed: 42, staff: '09' }, null);
    for (let i = 0; i < 2000; i++) { const s = await ST(); if (!s || s.st !== 'play') break; const b = await page.evaluate(x => { const q = document.querySelector('.umb-cv').getBoundingClientRect(); return [q.left + x / 213 * q.width, q.top + q.height * .5]; }, s.bx + 4 - s.shift); await page.mouse.move(b[0], b[1]); await page.waitForTimeout(16); }
    await waitEnd(); r.realMouse = await last(); }
  // 완화: 바람 없음 · 늦은 봇
  await page.evaluate(() => { window.__toegun.end && window.__toegun.end(); document.querySelector('#b-relax').click(); });
  await start({ map: 'storm', seed: 26, staff: '04' }, 'lag'); r.relaxWind = []; for (let i = 0; i < 6; i++) { await page.waitForTimeout(700); const s = await ST(); if (s) r.relaxWind.push(s.wind); } await waitEnd(); r.relax = await last();
  r.relaxLag = []; for (const sd of [31, 32, 33]) { await start({ map: 'park', seed: sd, staff: '05' }, 'lag'); await waitEnd(); r.relaxLag.push(await last()); }
  await page.evaluate(() => { window.__toegun.end && window.__toegun.end(); document.querySelector('#b-relax').click(); });
  const FR = () => page.evaluate(() => new Promise(res => { const a = []; let last = performance.now(), k = 0; (function f() { const t = performance.now(); a.push(t - last); last = t; if (++k < 200) requestAnimationFrame(f); else { const s = a.slice(5).sort((p, q) => p - q); res({ p50: +s[s.length >> 1].toFixed(1), p95: +s[Math.floor(s.length * .95)].toFixed(1) }); } })(); }));
  await start({ map: 'storm', seed: 28, staff: '03' }, 'aim'); await page.waitForTimeout(500); r.frames = await FR(); await waitEnd();
  await page.evaluate(() => { const T = window.__toegun; T.end && T.end(); window.__moleTest = { map: 'night', seed: 5 }; T.play('mole'); T.state.practice = true; }); await page.waitForFunction(() => window.__toegun.state.ctx && window.__toegun.state.ctx.started, null, { timeout: 20000 }); r.moleFrames = await FR();
  await page.evaluate(() => window.__toegun.end && window.__toegun.end());
  r.errs = errs; return r;
}
