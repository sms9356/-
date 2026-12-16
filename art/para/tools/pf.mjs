// 프레임 비교: para(지도 5종, 자동 조종으로 실제 하강 중) vs stairs — 각 5초 · 그리기 시간(draw)도 따로
export default async function run(page) {
  await page.setViewportSize({ width: 1280, height: 800 });
  const W = (fn, arg, t) => page.waitForFunction(fn, arg, { timeout: t || 60000, polling: 50 }).then(() => true, () => false);
  await W(() => window.__toegun && window.__toegun.play, null, 120000);
  const P = (fn, a) => page.evaluate(fn, a);
  const meas = ms => P(ms => new Promise(res => { const a = []; let last = performance.now(); const t0 = last; (function f() { const t = performance.now(); a.push(t - last); last = t; if (t - t0 < ms) requestAnimationFrame(f); else { a.sort((p, q) => p - q); res({ n: a.length, p50: +a[a.length >> 1].toFixed(1), p95: +a[Math.floor(a.length * .95)].toFixed(1), max: +a[a.length - 1].toFixed(1) }); } })(); }), ms);
  const out = {};
  for (const m of [0, 1, 0]) {
    await P(() => { const T = window.__toegun; T.end && T.end(); }); await page.waitForTimeout(400);
    await P(m => { window.__paraTest = { seed: 100 + m, diff: 'hard', map: m, chute: m * 2, char: m, auto: 1 }; window.__toegun.play('para'); }, m);
    await W(() => window.__toegun.para && window.__toegun.para.st().state === 'PLAY', null, 30000);
    const key = "para_" + m + "_" + Object.keys(out).length; out[key] = await meas(5000);
    out[key].end = await P(() => window.__toegun.para && window.__toegun.para.st().state);
  }
  await P(() => { const T = window.__toegun; T.end && T.end(); }); await page.waitForTimeout(400);
  await P(() => { window.__stairsTest = null; window.__toegun.play('stairs'); });
  await W(() => window.__toegun.stairs, null, 30000); await page.waitForTimeout(800);
  out.stairs = await meas(5000);
  return out;
}
