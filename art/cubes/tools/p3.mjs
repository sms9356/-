// 재고 실사 v7.1 — 정답 공개 연출 단계별 화면(성공 · 실패) + 등장 연출
const Q = 'C:/Users/sms93/AppData/Local/Temp/claude/s/910877069862/scratchpad/v54/' + (process.env.PFX || 'qa_');
const W = (page, fn, arg, t) => page.waitForFunction(fn, arg, { timeout: t || 60000, polling: 30 }).then(() => true, () => false);
export default async function run(page) {
  await page.setViewportSize({ width: 1280, height: 800 });
  const errs = []; page.on('pageerror', e => errs.push(String(e).slice(0, 400)));
  await W(page, () => window.__toegun && window.__toegun.play, null, 120000);
  const shot = async n => { const el = await page.$('.stage'); if (el) await el.screenshot({ path: Q + n + '.png' }); };
  const P = (fn, a) => page.evaluate(fn, a);
  const ST = () => P(() => window.__toegun.cubes && window.__toegun.cubes.st());
  const out = { errs, runs: [] };
  for (const [k, t, good] of [['ok', { seed: 321, diff: 'hard', map: 0, count: 9 }, true], ['ng', { seed: 654, diff: 'normal', map: 3, count: 6 }, false]]) {
    await P(() => { const T = window.__toegun; if (T.end) T.end(); }); await page.waitForTimeout(300);
    await P(t => { window.__cubesTest = t; window.__toegun.play('cubes'); }, t);
    await W(page, () => window.__toegun.cubes && window.__toegun.cubes.st().phase === 'intro', null, 30000);
    await page.waitForTimeout(380); await shot('intro_' + k);
    await W(page, () => window.__toegun.cubes && window.__toegun.cubes.st().phase === 'play', null, 30000);
    const s = await ST(); const v = good ? s.answer : s.options.find(x => x !== s.answer);
    await P(v => window.__toegun.cubes.pick(v), v);
    await W(page, () => window.__toegun.cubes && window.__toegun.cubes.st().counted >= 3, null, 5000); await shot('counting_' + k);
    await W(page, () => document.querySelector('.iv-cnt b.fin'), null, 5000); await shot('total_' + k);
    await W(page, () => document.querySelector('.iv-stamp'), null, 5000); await page.waitForTimeout(350); await shot('result_' + k);
    const r = { k, answer: s.answer, chose: v, nums: (await ST() || {}).nums, stage: await P(() => !!window.__toegun.cubes) };
    r.end = await W(page, () => !window.__toegun.cubes, null, 6000);
    out.runs.push(r);
  }
  return out;
}
