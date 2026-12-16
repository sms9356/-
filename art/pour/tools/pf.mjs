// 프레임: pour(지도 5종 · 자동 붓기 중 · 물줄기/물방울/김 있음) vs cubes(비교용 3D) — 각 4초
export default async function run(page) {
  await page.setViewportSize({ width: 1280, height: 800 });
  const W = (fn, arg, t) => page.waitForFunction(fn, arg, { timeout: t || 60000, polling: 50 }).then(() => true, () => false);
  await W(() => window.__toegun && window.__toegun.play, null, 120000);
  const P = (fn, a) => page.evaluate(fn, a);
  const meas = ms => P(ms => new Promise(res => { const a = []; let last = performance.now(); const t0 = last; (function f() { const t = performance.now(); a.push(t - last); last = t; if (t - t0 < ms) requestAnimationFrame(f); else { a.sort((p, q) => p - q); res({ n: a.length, p50: +a[a.length >> 1].toFixed(1), p95: +a[Math.floor(a.length * .95)].toFixed(1), max: +a[a.length - 1].toFixed(1) }); } })(); }), ms);
  const out = { load: await P(() => navigator.hardwareConcurrency) };
  for (const m of [0, 1, 2, 3, 4]) {
    await P(() => { const T = window.__toegun; T.end && T.end(); }); await page.waitForTimeout(400);
    await P(m => { window.__pourTest = { seed: 200 + m, diff: 'easy', map: m, disp: m, auto: { react: 0, lead: 0, start: .1 } }; window.__toegun.play('pour'); }, m);
    await W(() => window.__toegun.pour && window.__toegun.pour.st().phase === 'pour', null, 30000);
    const key = 'pour_' + m; out[key] = await meas(4000); out[key].phase = await P(() => window.__toegun.pour && window.__toegun.pour.st().phase);
  }
  await P(() => { window.__pourTest = null; const T = window.__toegun; T.end && T.end(); }); await page.waitForTimeout(400);
  await P(() => { window.__cubesTest = null; window.__toegun.play('cubes'); });
  await W(() => window.__toegun.cubes, null, 30000); await page.waitForTimeout(1500);
  out.cubes = await meas(4000);
  return out;
}
