// 낙하산 퇴근 작전 v7.3 — 브라우저 확인: 자동 조종 성공 · 손 놓고 실패 · 지도 5종 · 낙하산 10종 · 화면 사진
const Q = 'C:/Users/sms93/AppData/Local/Temp/claude/s/910877069862/scratchpad/v56/' + (process.env.PFX || 'qa_');
const W = (page, fn, arg, t) => page.waitForFunction(fn, arg, { timeout: t || 60000, polling: 50 }).then(() => true, () => false);
export default async function run(page) {
  await page.setViewportSize({ width: 1280, height: 800 });
  const errs = []; page.on('pageerror', e => errs.push(String(e).slice(0, 400))); page.on('console', m => { if (m.type() === 'error' && !/404|Failed to load resource/.test(m.text())) errs.push(m.text().slice(0, 300)); });
  await W(page, () => window.__toegun && window.__toegun.play, null, 120000);
  const shot = async n => { const el = await page.$('.stage'); if (el) await el.screenshot({ path: Q + n + '.png' }); };
  const P = (fn, a) => page.evaluate(fn, a);
  const ST = () => P(() => window.__toegun.para ? window.__toegun.para.st() : { gone: 1, last: window.__paraLast });
  const start = async t => {
    await P(() => { const T = window.__toegun; T.end && T.end(); }); await page.waitForTimeout(300);
    await P(t => { window.__paraLast = null; window.__paraTest = t; window.__toegun.play('para'); }, t);
    return W(page, () => window.__toegun.para && window.__toegun.para.st().state === 'PLAY', null, 30000);
  };
  const until = (fn, t) => W(page, fn, null, t || 30000);
  const out = { errs, runs: [] };
  const CFG = [
    { seed: 11, diff: 'normal', map: 0, chute: 0, char: 0, auto: 1, shots: [1.2, 5, 9], tag: 'win' },
    { seed: 12, diff: 'hard', map: 1, chute: 3, char: 1, hands: 1, tag: 'fail' },
    { seed: 13, diff: 'easy', map: 2, chute: 7, char: 2, auto: 1, shots: [6], tag: 'm2' },
    { seed: 14, diff: 'normal', map: 3, chute: 5, char: 3, auto: 1, shots: [6], tag: 'm3' },
    { seed: 15, diff: 'hard', map: 4, chute: 8, char: 4, auto: 1, shots: [6], tag: 'm4' }];
  for (const cf of CFG) {
    const r = { tag: cf.tag }; const t0 = Date.now();
    if (cf.tag === 'win') { await P(t => { window.__paraTest = t; const T = window.__toegun; T.end && T.end(); }, cf); await page.waitForTimeout(300); await P(() => window.__toegun.play('para')); await page.waitForTimeout(450); await shot(cf.tag + '_intro'); }
    r.ok = cf.tag === 'win' ? await until(() => window.__toegun.para && window.__toegun.para.st().state === 'PLAY') : await start(cf);
    r.s0 = await ST();
    if (cf.hands) await P(() => window.__toegun.para.setU(0));
    const tShots = [];
    for (const s of cf.shots || []) { await P(s => { document.documentElement.dataset.pt = s; }, s); const ok = await until(() => !window.__toegun.para || window.__toegun.para.st().t >= +document.documentElement.dataset.pt); if (ok && (await ST()).state === 'PLAY') { await shot(cf.tag + '_t' + s); tShots.push(s); r['view' + s] = await P(() => window.__toegun.para.view()); } }
    r.tShots = tShots;
    if (cf.tag === 'win') { await until(() => window.__toegun.para && window.__toegun.para.st().d > 1640); await shot('win_ground'); }
    await until(() => !window.__toegun.para || window.__toegun.para.st().state !== 'PLAY', 40000);
    r.end = await ST();
    if (r.end.state === 'WIN') { await page.waitForTimeout(1500); await shot(cf.tag + '_landed'); }
    if (r.end.state === 'FAIL') { await page.waitForTimeout(500); await shot(cf.tag + '_crash'); await page.waitForTimeout(1300); await shot(cf.tag + '_failcard'); }
    await until(() => !window.__toegun.para, 8000);
    r.last = await P(() => window.__paraLast && { state: window.__paraLast.state, done: window.__paraLast.done, hit: window.__paraLast.hit, kind: window.__paraLast.kind, t: window.__paraLast.t, d: window.__paraLast.d, obs: window.__paraLast.obs, events: window.__paraLast.events, tries: window.__paraLast.tries, genMs: window.__paraLast.genMs, paints: window.__paraLast.paints, pre: window.__paraLast.pre, cov: window.__paraLast.cov, limit: window.__paraLast.limit, has: window.__paraLast.has });
    r.result = await P(() => { const e = document.querySelector('#over-title, .over h2, #r-title'); return e ? e.textContent : null; });
    r.ms = Date.now() - t0; delete r.s0.cov; out.runs.push(r);
  }
  return out;
}
