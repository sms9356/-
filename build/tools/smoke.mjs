// 전체 업무 스모크: 업무를 하나씩 열어 화면이 그려지는지 · 오류가 없는지 본다
// node <browser.mjs> http://localhost:8765/index.html --script build/tools/smoke.mjs --timeout 600000
export default async function run(page) {
  await page.setViewportSize({ width: 1280, height: 720 });
  const errs = []; page.on('pageerror', e => errs.push(String(e).slice(0, 240)));
  await page.waitForFunction(() => window.__toegun && window.__toegun.play, null, { timeout: 60000 });
  const ids = await page.evaluate(() => window.__toegun.ids), bad = [];
  for (const id of ids) {
    const n = errs.length;
    await page.evaluate(id => { window.__toegun.play(id); }, id); await page.waitForTimeout(2200);
    const kids = await page.evaluate(() => document.querySelector('#stage').childElementCount);
    if (errs.length > n || !kids) bad.push(id + (kids ? '' : ':empty'));
  }
  return { count: ids.length, bad, errs };
}
