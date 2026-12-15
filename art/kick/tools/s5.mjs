import fs from 'fs';
const W = (p, f, t) => p.waitForFunction(f, null, { timeout: t || 9000 }).catch(() => 'TIMEOUT');
const OUT = process.env.OUT || 'C:/Users/sms93/bujang-toegun/art/kick/sheets/';
export default async function run(page) {
  await page.setViewportSize({ width: 1280, height: 800 });
  await W(page, () => window.__toegun, 30000);
  await page.evaluate(() => { window.__kickTest = { map: 0, seed: 3, empty: true }; window.__toegun.play('kick'); });
  await W(page, () => window.__toegun.kick, 15000);
  const res = {};
  for (const k of ['hero', 'veh', 'obs', 'props', 'people']) { const r = await page.evaluate(k => window.__toegun.kick.sheet(k), k); fs.writeFileSync(OUT + 'kick_' + k + '.png', Buffer.from(r.url.split(',')[1], 'base64')); res[k] = { names: r.names && r.names.length, n: r.n, cats: r.cats }; }
  return res;
}
