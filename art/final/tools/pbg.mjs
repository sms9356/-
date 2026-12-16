// 배경 5 — 버튼 이동 단계 화면 사진(배경이 가장 많이 보이는 때)
export default async function run(page) {
  await page.setViewportSize({ width: 1280, height: 800 });
  const W = (fn, arg, t) => page.waitForFunction(fn, arg, { timeout: t || 60000, polling: 40 }).then(() => true, () => false);
  await W(() => window.__toegun && window.__toegun.play, null, 120000);
  const P = (fn, a) => page.evaluate(fn, a);
  for (const bg of ['sunset', 'night', 'rain', 'friday', 'monthend']) {
    await P(() => { const T = window.__toegun; T.end && T.end(); }); await page.waitForTimeout(300);
    await P(bg => { window.__finalTest = { seed: 70 + bg.length, diff: 'normal', bg, auto: 1, autoGap: .15, autoExit: 99 }; window.__toegun.play('final'); }, bg);
    await W(() => window.__toegun.final && window.__toegun.final.st().phase === 'exit', null, 30000); await page.waitForTimeout(900);
    const el = await page.$('.stage'); await el.screenshot({ path: 'C:/Users/sms93/AppData/Local/Temp/claude/s/910877069862/scratchpad/v58/bg_' + bg + '.png' });
  }
  return 'ok';
}
