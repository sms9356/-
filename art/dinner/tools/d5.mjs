const Q = 'C:/Users/sms93/AppData/Local/Temp/claude/s/910877069862/scratchpad/v47/qa_';
const W = (p, f, a, t) => p.waitForFunction(f, a, { timeout: t || 9000, polling: 'raf' }).then(() => true).catch(() => false);
export default async function run(page) {
  await page.setViewportSize({ width: 1280, height: 800 });
  await W(page, () => window.__toegun, null, 40000);
  const shot = async n => { const el = await page.$('.dn-root'); if (el) await el.screenshot({ path: Q + n + '.png' }); };
  const out = {};
  /* 생성 중(8배 느리게) */
  await page.evaluate(() => { window.__dinnerTest = { map: 0, seed: 101, genX: 8 }; window.__toegun.play('dinner'); });
  await W(page, () => window.__toegun.dinner, null, 20000); await W(page, () => window.__toegun.dinner.info().state === 'GENERATING_SCHEDULE', null, 9000); await page.waitForTimeout(500); await shot('S_gen');
  await W(page, () => window.__toegun.dinner.info().state === 'PLAYING', null, 9000);
  /* 정답 · 오답: 페이지 안에서 바로 누르고 바로 찍기 */
  for (const [m, wrong, nm] of [[0, false, 'S_win'], [1, true, 'S_fail'], [3, false, 'S_win_D'], [4, true, 'S_fail_E']]) {
    if (m) { await page.evaluate(m => { window.__dinnerTest = { map: m, seed: 300 + m }; window.__toegun.play('dinner'); }, m); await W(page, () => window.__toegun.dinner && window.__toegun.dinner.info().state === 'PLAYING', null, 20000); }
    await page.evaluate(w => { const d = window.__toegun.dinner, i = d.info(), k = w ? [0, 1, 2, 3, 4].find(x => x !== i.ans) : i.ans; document.querySelector(`.dn-pick[data-d="${k}"]`).click(); }, wrong);
    await page.waitForTimeout(wrong ? 250 : 750); await shot(nm);
    out[nm] = await page.evaluate(() => window.__toegun.dinner && window.__toegun.dinner.info().state);
    await W(page, () => !window.__toegun.dinner, null, 9000); await page.waitForTimeout(300);
  }
  return out;
}
