export default async function run(page) {
  await page.setViewportSize({ width: 1280, height: 860 });
  await page.waitForFunction(() => window.__toegun && window.__toegun.play, null, { timeout: 600000 });
  const fr = () => page.evaluate(() => new Promise(res => { const a = []; let l = performance.now(), n = 0; (function f() { const t = performance.now(); a.push(t - l); l = t; if (++n < 150) requestAnimationFrame(f); else { a.sort((p, q) => p - q); res([+a[75].toFixed(1), +a[142].toFixed(1)]); } })(); }));
  const out = {};
  for (const [id, k, o] of [['tamb', '__tambTest', { map: 0, staff: '03' }], ['sneak', '__sneakTest', { map: 2, staff: '08', seed: 5 }], ['sneak', '__sneakTest', { map: 4, staff: '03', seed: 6 }], ['tamb', '__tambTest', { map: 1, staff: '03' }]]) {
    await page.evaluate(([id, k, o]) => { const T = window.__toegun; T.end && T.end(); window[k] = o; T.play(id); T.state.practice = true; }, [id, k, o]);
    await page.waitForFunction(() => window.__toegun.state.ctx && window.__toegun.state.ctx.started, null, { timeout: 20000 }); await page.waitForTimeout(400); out[id + o.map] = await fr(); }
  await page.evaluate(() => window.__toegun.end && window.__toegun.end()); return out;
}
