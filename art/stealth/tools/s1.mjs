const Q = 'C:/Users/sms93/AppData/Local/Temp/claude/s/910877069862/scratchpad/v48/m_';
const W = (p, f, a, t) => p.waitForFunction(f, a, { timeout: t || 9000, polling: 'raf' }).then(() => true).catch(() => false);
export default async function run(page) {
  await page.setViewportSize({ width: 1280, height: 800 });
  const errs = []; page.on('pageerror', e => errs.push(String(e).slice(0, 300))); page.on('console', m => { if (m.type() === 'error') errs.push(m.text().slice(0, 300)); });
  await W(page, () => window.__toegun, null, 40000);
  const out = [];
  const maps = (process.env.MAPS || '0,1,2,3,4,5,6,7,8,9').split(',').map(Number);
  for (const mi of maps) {
    await page.evaluate(t => { window.__stealthTest = t; window.__toegun.play('stealth'); }, { map: mi, seed: 11 + mi, god: true });
    const ok = await W(page, () => window.__toegun.stealth, null, 20000);
    await page.waitForTimeout(1600);
    const el = await page.$('.sl-root'); if (el) await el.screenshot({ path: Q + mi + '.png' });
    const i = ok ? await page.evaluate(() => { const x = window.__toegun.stealth.info(); delete x.frames; delete x.cones; return x; }) : null;
    out.push(i);
    await page.evaluate(() => { const b = [...document.querySelectorAll('button')].find(b => /로비|그만|나가기/.test(b.textContent)); });
    await W(page, () => !window.__toegun.stealth, null, 80000);
    await page.waitForTimeout(400);
  }
  return { errs, out };
}
