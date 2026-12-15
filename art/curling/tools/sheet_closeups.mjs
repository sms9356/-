/* 아트 시트용 근접 캡처: 의자 10종 · 장애물 20종 */
export default async function run(page) {
  await page.setViewportSize({ width: 1704, height: 1096 });
  await page.waitForFunction(() => window.__toegun && window.THREE, null, { timeout: 30000 });
  const box = async () => page.evaluate(() => { const r = document.querySelector('.stage').getBoundingClientRect(); return [r.x, r.y, r.width, r.height]; });
  const out = [];
  const kind = process.env.CU_KIND || 'chairs';
  const items = kind === 'chairs' ? [...Array(10).keys()] : ['box_s','box_m','box_l','cabinet','drawer','mfp','pstand','shelf_low','shelf_high','planter','big_plant','doc_cart','clean_cart','wboard','spare_chair','pc_box','archive','crate','mtable','mpart'];
  for (const it of items) {
    const t = kind === 'chairs' ? { map: 'G', light: 'bright', chair: it, target: 1, obs: [] } : { map: 'A', light: 'bright', chair: 0, target: 0, obs: [{ type: it, x: 0, z: 1.6, rot: 0 }] };
    await page.evaluate(t => { window.__curlingTest = t; window.__toegun.play('curling'); }, t);
    await page.waitForFunction(() => window.__toegun.curling, null, { timeout: 15000 });
    await page.waitForTimeout(900);
    await page.evaluate(k => { const c = window.__toegun.curling; if (k === 'chairs') c.cam([3.0, 3.3, 11.8], [0, 1.15, 6], 28); else c.cam([3.4, 3.6, 6.6], [0, 1.0, 1.6], 34); document.querySelectorAll('.cu-bar,.cu-info,.cu-tries').forEach(e => e.style.visibility = 'hidden'); }, kind);
    await page.waitForTimeout(500);
    const b = await box();
    await page.screenshot({ path: `sh_${kind}_${String(out.length).padStart(2, '0')}.png`, clip: { x: b[0], y: b[1], width: b[2], height: b[3] } });
    out.push(it);
  }
  return out;
}
