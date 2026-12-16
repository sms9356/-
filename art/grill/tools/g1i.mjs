// 고기 굽기 v6.8 — 개발 페이지 첫 확인: 화면 · 자동 풀이(반짝이면 act) · 중간 모습
const Q = 'C:/Users/sms93/AppData/Local/Temp/claude/s/910877069862/scratchpad/v51/qi_';
const W = (page, fn, arg, t) => page.waitForFunction(fn, arg, { timeout: t || 60000, polling: 50 }).then(() => true, () => false);
export default async function run(page) {
  await page.setViewportSize({ width: 1280, height: 800 });
  const errs = []; page.on('pageerror', e => errs.push(String(e).slice(0, 400))); page.on('console', m => { if (m.type() === 'error' && !/404/.test(m.text())) errs.push(m.text().slice(0, 300)); });
  await W(page, () => window.__toegun && window.__toegun.play, null, 120000);
  const shot = async n => { const el = await page.$('.stage'); if (el) await el.screenshot({ path: Q + n + '.png' }); };
  const I = () => page.evaluate(() => window.__toegun.grill ? window.__toegun.grill.info() : null);
  const out = { errs, runs: [] };
  for (const [diff, seed] of [['normal', 11], ['hard', 22], ['easy', 33]]) {
    await page.evaluate(() => { const T = window.__toegun; T.end && T.end(); });
    await page.waitForTimeout(400);
    await page.evaluate(t => { window.__grillTest = t; window.__toegun.play('grill'); }, { diff, seed });
    const ok = await W(page, () => window.__toegun.grill && window.__toegun.grill.info().state === 'PLAYING', null, 30000);
    const r = { diff, seed, ok, acts: [], shots: 0 }; if (!ok) { out.runs.push(r); continue; }
    await page.waitForTimeout(1200); if (diff === 'normal') await shot('start');
    const t0 = Date.now(); let flipShot = false, serveShot = false, readyShot = false;
    while (Date.now() - t0 < 40000) {
      const g = await I(); if (!g || g.state !== 'PLAYING') { r.end = g && g.state; break; }
      if (diff === 'normal' && !readyShot && g.meats.some(m => m.st === 'READY_TO_FLIP')) { readyShot = true; await shot('ready'); }
      if (diff === 'normal' && !flipShot && g.tong === 'FLIPPING') { flipShot = true; await shot('flip'); }
      if (diff === 'normal' && !serveShot && g.tong === 'SERVING') { serveShot = true; await shot('serve'); }
      for (let i = 0; i < g.meats.length; i++) { const m = g.meats[i]; if (!m.served && !m.claimed && (m.st === 'READY_TO_FLIP' || m.st === 'READY_TO_SERVE')) { const a = await page.evaluate(i => window.__toegun.grill.act(i), i); r.acts.push([m.id, m.st, a, g.tong]); break; } }
      await page.waitForTimeout(80);
    }
    r.final = await I(); if (diff === 'normal') await shot('end');
    if (r.final) { r.final = { state: r.final.state, served: r.final.served, slots: r.final.slots, meats: r.final.meats.map(m => [m.id, m.kind, m.st, m.up, m.wy]), cov: r.final.cov, limit: r.final.limit }; }
    await page.waitForTimeout(1800); r.after = await page.evaluate(() => document.querySelector('.stage') && document.querySelector('.stage').className);
    out.runs.push(r);
  }
  return out;
}
