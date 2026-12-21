export default async function run(page) {
  await page.setViewportSize({ width: 1280, height: 860 });
  await page.waitForFunction(() => window.__toegun && window.__toegun.play, null, { timeout: 60000 });
  const fr = () => page.evaluate(() => new Promise(res => { const a = []; let l = performance.now(), n = 0; (function f() { const t = performance.now(); a.push(t - l); l = t; if (++n < 120) requestAnimationFrame(f); else { a.sort((p, q) => p - q); res([+a[60].toFixed(1), +a[113].toFixed(1)]); } })(); }));
  const out = {};
  for (const [id, o, k] of [['tamb', { map: 0, staff: '03' }, '__tambTest'], ['fish', { map: 0, staff: '03', seed: 1 }, '__fishTest'], ['fish', { map: 2, staff: '03', seed: 1 }, '__fishTest'], ['fish', { map: 3, staff: '03', seed: 1 }, '__fishTest'], ['fish', { map: 4, staff: '03', seed: 1 }, '__fishTest'], ['tamb', { map: 1, staff: '03' }, '__tambTest']]) {
    await page.evaluate(([id, o, k]) => { const T = window.__toegun; T.end && T.end(); window[k] = o; T.play(id); T.state.practice = true; }, [id, o, k]);
    await page.waitForFunction(() => window.__toegun.state.ctx && window.__toegun.state.ctx.started, null, { timeout: 20000 }); await page.waitForTimeout(300);
    out[id + (o.map)] = await fr(); }
  await page.evaluate(() => window.__toegun.end && window.__toegun.end());
  return out;
}
