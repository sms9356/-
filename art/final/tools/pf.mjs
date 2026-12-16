// 프레임: final 배경 5 × (낱말 단계 · 버튼 이동 단계) 각 3초 + 비교용 pour
export default async function run(page) {
  await page.setViewportSize({ width: 1280, height: 800 });
  const W = (fn, arg, t) => page.waitForFunction(fn, arg, { timeout: t || 60000, polling: 50 }).then(() => true, () => false);
  await W(() => window.__toegun && window.__toegun.play, null, 120000);
  const P = (fn, a) => page.evaluate(fn, a);
  const meas = ms => P(ms => new Promise(res => { const a = []; let last = performance.now(); const t0 = last; (function f() { const t = performance.now(); a.push(t - last); last = t; if (t - t0 < ms) requestAnimationFrame(f); else { a.sort((p, q) => p - q); res({ n: a.length, p50: +a[a.length >> 1].toFixed(1), p95: +a[Math.floor(a.length * .95)].toFixed(1), max: +a[a.length - 1].toFixed(1) }); } })(); }), ms);
  const out = {};
  for (const bg of ['sunset', 'night', 'rain', 'friday', 'monthend']) {
    await P(() => { const T = window.__toegun; T.end && T.end(); }); await page.waitForTimeout(400);
    await P(bg => { window.__finalTest = { seed: 50 + bg.length, diff: 'hard', bg, auto: 1, autoGap: .5, autoExit: 99 }; window.__toegun.play('final'); }, bg);
    await W(() => window.__toegun.final && window.__toegun.final.st().phase === 'say', null, 30000);
    out[bg + '_say'] = await meas(2500);
    await W(() => window.__toegun.final && window.__toegun.final.st().phase === 'exit', null, 30000);
    out[bg + '_exit'] = await meas(2500);
  }
  await P(() => { window.__finalTest = null; const T = window.__toegun; T.end && T.end(); }); await page.waitForTimeout(400);
  await P(() => { window.__pourTest = { seed: 3, diff: 'easy', map: 0, disp: 0, auto: { react: 0, lead: 0, start: .1 } }; window.__toegun.play('pour'); });
  await W(() => window.__toegun.pour && window.__toegun.pour.st().phase === 'pour', null, 30000); out.pour = await meas(2500);
  return out;
}
