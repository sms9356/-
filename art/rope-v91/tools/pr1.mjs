// 단체 줄넘기 v9.1 점검: 무대 크기, 5곳 봇 성공, 안 뜀 · 너무 일찍 뜀 실패 문구, 뛰는 시점 창(tb) 훑기, 보통 박자 흔들림(±7%) · 완화 일정 박자 6회, 실제 Space · 클릭, 프레임, 그림
const OUT = 'C:/Users/sms93/AppData/Local/Temp/claude/s/910877069862/scratchpad/v61/shots/';
export default async function run(page) {
  const errs = []; page.on('pageerror', e => errs.push(String(e)));
  await page.setViewportSize({ width: 1280, height: 860 });
  await page.waitForFunction(() => window.__toegun && window.__toegun.play, null, { timeout: 900000 });
  const r = { maps: [] };
  // at: 줄이 발밑에 오기 at초 전에 Space(합성) · null이면 안 뜀 · stopAt: 그 횟수부터 안 뜀
  const start = async (o, at, stopAt) => { await page.evaluate(([o, at, stopAt]) => { const T = window.__toegun; T.end && T.end(); window.__ropeLast = null; window.__ropeTest = o; T.play('rope'); T.state.practice = true;
      const tok = window.__botTok = {}, t0 = performance.now();
      if (at != null) (function f() { if (window.__botTok !== tok) return; const K = window.__toegun.rope; if (!K) { if (performance.now() - t0 < 30000 && !window.__ropeLast) requestAnimationFrame(f); return; }
        const s = K.st(); if (s.st !== 'play') return; if (!s.air && s.tb <= at && s.tb > at - .1 && !(stopAt != null && s.n >= stopAt)) window.dispatchEvent(new KeyboardEvent('keydown', { code: 'Space', key: ' ', bubbles: true, cancelable: true })); requestAnimationFrame(f); })(); }, [o, at, stopAt]);
    await page.waitForFunction(() => window.__toegun.rope && window.__toegun.state.ctx && window.__toegun.state.ctx.started, null, { timeout: 20000 });
    await page.evaluate(() => { const c = window.__toegun.state.ctx, f0 = c.fail; window.__why = null; c.fail = function (w) { window.__why = w || 'timeup'; return f0.apply(this, arguments); }; }); };
  const ST = () => page.evaluate(() => window.__toegun.rope ? window.__toegun.rope.st() : null);
  const waitEnd = () => page.waitForFunction(() => window.__ropeLast, null, { timeout: 40000 }).catch(() => {});
  const last = async () => ({ last: await page.evaluate(() => window.__ropeLast), why: await page.evaluate(() => window.__why) });
  const waitN = v => page.waitForFunction(v => { const K = window.__toegun.rope; return !K || K.st().n >= v || K.st().st !== 'play'; }, v, { timeout: 30000, polling: 'raf' });
  const waitOver = () => page.waitForFunction(() => { const K = window.__toegun.rope; return !K || K.st().st !== 'play'; }, null, { timeout: 30000 });
  const shot = async n => { const b = await page.evaluate(() => { const q = document.querySelector('.jmr').getBoundingClientRect(); return { x: q.left, y: q.top, width: q.width, height: q.height }; }); await page.screenshot({ path: OUT + n + '.png', clip: b }); };
  const MAPS = ['field', 'gym', 'beach', 'roof', 'autumn'], STAFF = ['02', '04', '06', '08', '10'];
  // 1) 5곳 봇(0.25초 전 점프) 성공 · 장면 그림(줄 위 · 점프 중) · 성공 그림
  for (let m = 0; m < 5; m++) { await start({ map: MAPS[m], seed: 3 + m, staff: STAFF[m] }, .25);
    if (m === 0) r.page = await page.evaluate(() => { const a = document.querySelector('.jmr').getBoundingClientRect(), b = document.querySelector('.jmr-cv').getBoundingClientRect(); return { stage: [Math.round(a.width), Math.round(a.height)], cv: [Math.round(b.width), Math.round(b.height)] }; });
    await waitN(2); await page.waitForFunction(() => { const K = window.__toegun.rope; return !K || K.st().jy > 9; }, null, { timeout: 8000, polling: 'raf' }).catch(() => {}); await shot('r_' + MAPS[m]);
    if (m === 0) { await page.waitForFunction(() => { const K = window.__toegun.rope; return !K || (K.st().tb > .55 && K.st().tb < .75); }, null, { timeout: 8000, polling: 'raf' }).catch(() => {}); await shot('r_top'); }
    await waitOver(); await page.waitForTimeout(600); if (m === 0 || m === 3) await shot('r_won_' + MAPS[m]);
    await waitEnd(); r.maps.push({ m: MAPS[m], ...(await last()) }); }
  // 2) 안 뜀 · 3회 뒤 멈춤(실패 그림) · 너무 일찍(0.62초 전)
  await start({ map: 'gym', seed: 21, staff: '03' }, null); await waitEnd(); r.none = await last();
  await start({ map: 'beach', seed: 22, staff: '05' }, .25, 3); await waitOver(); await page.waitForTimeout(400); await shot('r_fail'); await waitEnd(); r.stop3 = await last();
  await start({ map: 'roof', seed: 23, staff: '07' }, .62); await waitEnd(); r.early = await last();
  // 3) 뛰는 시점 창 훑기(원래 식이면 약 0.04~0.46초 전이 성공)
  r.sweep = [];
  for (const at of [.03, .06, .12, .2, .3, .4, .45, .5]) { await start({ map: 'field', seed: 30, staff: '09' }, at); await waitEnd(); const L = await last(); r.sweep.push({ at, st: L.last && L.last.st, n: L.last && L.last.n }); }
  // 4) 실제 Space · 실제 클릭(0.3초 전에 누름)
  const real = async (kind, o) => { await start(o, null); for (let k = 0; k < 9; k++) { const ok = await page.waitForFunction(() => { const K = window.__toegun.rope; return !K || K.st().st !== 'play' || (!K.st().air && K.st().tb < .3 && K.st().tb > .2); }, null, { timeout: 8000, polling: 'raf' }).then(() => 1).catch(() => 0); const s = await ST(); if (!ok || !s || s.st !== 'play') break;
      if (kind === 'key') await page.keyboard.press('Space'); else { const b = await page.evaluate(() => { const q = document.querySelector('.jmr-cv').getBoundingClientRect(); return [q.left + q.width * .5, q.top + q.height * .6]; }); await page.mouse.click(b[0], b[1]); }
      await page.waitForFunction(() => { const K = window.__toegun.rope; return !K || K.st().st !== 'play' || K.st().tb > .6; }, null, { timeout: 8000, polling: 'raf' }).catch(() => {}); }
    await waitEnd(); return last(); };
  r.realSpace = await real('key', { map: 'autumn', seed: 24, staff: '02' });
  r.realClick = await real('mouse', { map: 'field', seed: 25, staff: '06' });
  // 5) 완화: 6회 · 박자 일정
  await page.evaluate(() => { window.__toegun.end && window.__toegun.end(); document.querySelector('#b-relax').click(); });
  await start({ map: 'gym', seed: 26, staff: '04' }, .25); await waitEnd(); r.relax = await last();
  await page.evaluate(() => { window.__toegun.end && window.__toegun.end(); document.querySelector('#b-relax').click(); });
  // 6) 프레임
  const FR = () => page.evaluate(() => new Promise(res => { const a = []; let last = performance.now(), k = 0; (function f() { const t = performance.now(); a.push(t - last); last = t; if (++k < 200) requestAnimationFrame(f); else { const s = a.slice(5).sort((p, q) => p - q); res({ p50: +s[s.length >> 1].toFixed(1), p95: +s[Math.floor(s.length * .95)].toFixed(1) }); } })(); }));
  await start({ map: 'autumn', seed: 28, staff: '03' }, .25); r.framesStart = await FR(); await waitEnd();
  await start({ map: 'field', seed: 29, staff: '05' }, .25); await waitN(1); r.frames = await FR(); await waitEnd();
  await page.evaluate(() => { const T = window.__toegun; T.end && T.end(); window.__moleTest = { map: 'night', seed: 5 }; T.play('mole'); T.state.practice = true; }); await page.waitForFunction(() => window.__toegun.state.ctx && window.__toegun.state.ctx.started, null, { timeout: 20000 }); r.moleFrames = await FR();
  await page.evaluate(() => window.__toegun.end && window.__toegun.end());
  r.errs = errs; return r;
}
