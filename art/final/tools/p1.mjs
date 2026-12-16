// 퇴근 선언(final) v7.5 — 브라우저: 자동 진행 승리 · 배경 5 · 화면 사진
const Q = 'C:/Users/sms93/AppData/Local/Temp/claude/s/910877069862/scratchpad/v58/' + (process.env.PFX || 'qa_');
const W = (page, fn, arg, t) => page.waitForFunction(fn, arg, { timeout: t || 60000, polling: 30 }).then(() => true, () => false);
export default async function run(page) {
  await page.setViewportSize({ width: 1280, height: 800 });
  const errs = []; page.on('pageerror', e => errs.push(String(e).slice(0, 400))); page.on('console', m => { if (m.type() === 'error' && !/404|Failed to load resource/.test(m.text())) errs.push(m.text().slice(0, 300)); });
  await W(page, () => window.__toegun && window.__toegun.play, null, 120000);
  const shot = async n => { const el = await page.$('.stage'); if (el) await el.screenshot({ path: Q + n + '.png' }); };
  const P = (fn, a) => page.evaluate(fn, a);
  const ST = () => P(() => window.__toegun.final ? window.__toegun.final.st() : { gone: 1 });
  const until = (fn, a, t) => W(page, fn, a, t || 30000);
  const out = { errs, runs: [] };
  const only = process.env.ONLY ? process.env.ONLY.split(',') : null;
  const CFG = [
    { tag: 'sunset', seed: 11, diff: 'normal', bg: 'sunset', staff: 0, auto: 1, autoGap: .45, autoExit: 1.6 },
    { tag: 'night', seed: 12, diff: 'hard', bg: 'night', staff: 3, auto: 1, autoGap: .35, autoExit: 1.6 },
    { tag: 'rain', seed: 13, diff: 'easy', bg: 'rain', staff: 5, auto: 1, autoGap: .4, autoExit: 1.6 },
    { tag: 'friday', seed: 14, diff: 'normal', bg: 'friday', staff: 7, auto: 1, autoGap: .4, autoExit: 1.6 },
    { tag: 'monthend', seed: 15, diff: 'hard', bg: 'monthend', staff: 8, auto: 1, autoGap: .3, autoExit: 1.6 }];
  for (const cf of CFG) {
    if (only && !only.includes(cf.tag)) continue;
    const r = { tag: cf.tag }; const t0 = Date.now();
    await P(() => { const T = window.__toegun; T.end && T.end(); }); await page.waitForTimeout(300);
    await P(t => { window.__finalTest = t; window.__toegun.play('final'); }, cf);
    r.ok = await until(() => window.__toegun.final && window.__toegun.final.st().phase === 'intro');
    await page.waitForTimeout(200); await shot(cf.tag + '_intro');
    await until(() => window.__toegun.final && window.__toegun.final.st().k >= 2); await page.waitForTimeout(150); await shot(cf.tag + '_mid');
    r.mid = await ST();
    await until(() => window.__toegun.final && window.__toegun.final.st().phase === 'done'); await page.waitForTimeout(450); await shot(cf.tag + '_done');
    await until(() => window.__toegun.final && window.__toegun.final.st().phase === 'exit'); await page.waitForTimeout(400); await shot(cf.tag + '_exit');
    await until(() => !window.__toegun.final || window.__toegun.final.st().phase === 'win'); await page.waitForTimeout(650); await shot(cf.tag + '_win'); r.end = await ST(); await page.waitForTimeout(500); await shot(cf.tag + '_win2');
    await until(() => !window.__toegun.final, null, 8000);
    await page.waitForTimeout(500); await shot(cf.tag + '_after');
    r.ms = Date.now() - t0; for (const k of ['faces', 'anims', 'staffMoods', 'snds']) if (r.mid) delete r.mid[k]; out.runs.push(r);
  }
  return out;
}
