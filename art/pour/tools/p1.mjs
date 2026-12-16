// 탕비실 커피 심부름 v7.4 — 브라우저 확인: 자동 붓기 성공 · 지도/정수기 5종 · 화면 사진
const Q = 'C:/Users/sms93/AppData/Local/Temp/claude/s/910877069862/scratchpad/v57/' + (process.env.PFX || 'qa_');
const W = (page, fn, arg, t) => page.waitForFunction(fn, arg, { timeout: t || 60000, polling: 30 }).then(() => true, () => false);
export default async function run(page) {
  await page.setViewportSize({ width: 1280, height: 800 });
  const errs = []; page.on('pageerror', e => errs.push(String(e).slice(0, 400))); page.on('console', m => { if (m.type() === 'error' && !/404|Failed to load resource/.test(m.text())) errs.push(m.text().slice(0, 300)); });
  await W(page, () => window.__toegun && window.__toegun.play, null, 120000);
  const shot = async n => { const el = await page.$('.stage'); if (el) await el.screenshot({ path: Q + n + '.png' }); };
  const P = (fn, a) => page.evaluate(fn, a);
  const ST = () => P(() => window.__toegun.pour ? window.__toegun.pour.st() : { gone: 1 });
  const until = (fn, a, t) => W(page, fn, a, t || 30000);
  const out = { errs, runs: [] };
  const only = process.env.ONLY ? process.env.ONLY.split(',') : null;
  const CFG = [
    { tag: 'm0', seed: 5, diff: 'normal', map: 0, disp: 0, auto: { react: 0, lead: 0 }, mid: 1 },
    { tag: 'm1', seed: 6, diff: 'normal', map: 1, disp: 1, auto: { react: 0, lead: 0 }, cups: ['glass', 'ceram', 'kraft'] },
    { tag: 'm2', seed: 7, diff: 'easy', map: 2, disp: 4, auto: { react: 0, lead: 0 }, cups: ['pink', 'pet', 'sleeve'] },
    { tag: 'm3', seed: 8, diff: 'hard', map: 3, disp: 2, auto: { react: 0, lead: 0 }, cups: ['navy', 'blue', 'logo'] },
    { tag: 'm4', seed: 9, diff: 'normal', map: 4, disp: 3, auto: { react: 0, lead: 0 }, cups: ['paper', 'glass', 'pet'] },
    { tag: 'over', seed: 10, diff: 'normal', map: 0, disp: 0, auto: { react: 9, lead: 0 } },
    { tag: 'under', seed: 11, diff: 'normal', map: 1, disp: 3, auto: { react: 0, lead: .2 } }];
  for (const cf of CFG) {
    if (only && !only.includes(cf.tag)) continue;
    const r = { tag: cf.tag }; const t0 = Date.now();
    await P(() => { const T = window.__toegun; T.end && T.end(); }); await page.waitForTimeout(300);
    await P(t => { window.__pourTest = t; window.__toegun.play('pour'); }, cf);
    await page.waitForTimeout(250); if (cf.tag === 'm0') await shot(cf.tag + '_intro');
    r.ok = await until(() => window.__toegun.pour && window.__toegun.pour.st().phase === 'ready');
    r.s0 = await ST(); await shot(cf.tag + '_ready');
    if (cf.mid) { await until(() => window.__toegun.pour && window.__toegun.pour.st().f > .3); await shot(cf.tag + '_pour'); r.ring = await P(() => window.__toegun.pour.ringScreen()); r.here = await P(() => window.__toegun.pour.here());
      await until(() => window.__toegun.pour && window.__toegun.pour.st().phase === 'judge'); await shot(cf.tag + '_judge');
      await until(() => window.__toegun.pour && window.__toegun.pour.st().phase === 'swap'); await page.waitForTimeout(120); await shot(cf.tag + '_swap'); }
    else { await until(() => window.__toegun.pour && window.__toegun.pour.st().f > .45); await shot(cf.tag + '_pour'); }
    await until(() => !window.__toegun.pour || window.__toegun.pour.st().phase === 'end', null, 40000);
    r.end = await ST(); await page.waitForTimeout(900); await shot(cf.tag + '_end');
    await until(() => !window.__toegun.pour, null, 8000);
    r.result = await P(() => { const e = document.querySelector('#over-title, .over h2, #r-title'); return e ? e.textContent : null; });
    r.ms = Date.now() - t0; if (r.end && r.end.cov) delete r.s0.cov; out.runs.push(r);
  }
  return out;
}
