// 증명사진 퍼즐 v9.9 그림: 버튼 · HUD 포함 페이지 화면, 발급 도장
import fs from 'fs';
const OUT = 'C:/Users/sms93/AppData/Local/Temp/claude/s/910877069862/scratchpad/v61/shots/';
export default async function run(page) {
  const errs = []; page.on('pageerror', e => errs.push(String(e))); await page.setViewportSize({ width: 1280, height: 860 });
  await page.waitForFunction(() => window.__toegun && window.__toegun.play, null, { timeout: 900000 });
  await page.evaluate(() => { window.__slideTest = { map: 'issue', seed: 4 }; window.__toegun.play('slide'); window.__toegun.state.practice = true; });
  await page.waitForFunction(() => window.__toegun.slide && window.__toegun.state.ctx.started, null, { timeout: 30000 }); await page.waitForTimeout(2200);
  await page.locator('.sld').screenshot({ path: OUT + 'p_slide.png' });
  const path = await page.evaluate(() => window.__toegun.slide.st().path); const b = await page.locator('.sld-cv').boundingBox(), k = b.width / 852;
  for (const c of path.slice(0, -1).reverse()) { await page.mouse.click(b.x + (150 + (c % 3) * 116) * k, b.y + (162 + ((c / 3) | 0) * 116) * k); await page.waitForTimeout(80); }
  const a = await page.evaluate(() => new Promise(res => { let t0 = null; const f = () => { const s = window.__toegun.slide && window.__toegun.slide.st(); if (!s) return res(null); if (s.st === 'won') { if (t0 == null) t0 = s.t; if (s.t > t0 + 1.12) return res(document.querySelector('.sld-cv').toDataURL('image/png')); } requestAnimationFrame(f); }; f(); }));
  if (a) fs.writeFileSync(OUT + 's_won2.png', Buffer.from(a.split(',')[1], 'base64'));
  return { won2: !!a, errs };
}
