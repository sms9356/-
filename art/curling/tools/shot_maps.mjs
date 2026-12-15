/* 여러 설정을 차례로 띄워 무대만 캡처: CU_LIST='[{"map":"A",...,"out":"x.png"}]' */
export default async function run(page) {
  await page.setViewportSize({ width: 1704, height: 1096 });
  await page.waitForFunction(() => window.__toegun && window.THREE, null, { timeout: 30000 });
  const L = JSON.parse(process.env.CU_LIST), res = [];
  for (const q of L) {
    await page.evaluate(t => { window.__curlingTest = t; window.__toegun.play('curling'); }, q);
    await page.waitForFunction(() => window.__toegun.curling, null, { timeout: 15000 });
    await page.waitForTimeout(q.wait || 1200);
    const info = await page.evaluate(() => { const i = window.__toegun.curling.info(); return { map: i.map, t: i.target, chair: i.chair, light: i.light, obs: i.obs.map(o => o.type).join(','), used: i.used, zones: [i.zones.lo.toFixed(3), i.zones.hi.toFixed(3)] }; });
    const box = await page.evaluate(() => { const r = document.querySelector('.stage').getBoundingClientRect(); return [r.x, r.y, r.width, r.height]; });
    const f = 1; await page.screenshot({ path: q.out, clip: { x: box[0] * f, y: box[1] * f, width: box[2] * f, height: box[3] * f } }); info.box = box;
    res.push(info);
  }
  return res;
}
