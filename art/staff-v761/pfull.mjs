const OUT = 'C:/Users/sms93/AppData/Local/Temp/claude/s/910877069862/scratchpad/v59/shots/';
export default async function run(page) {
  const errs = []; page.on('pageerror', e => errs.push(String(e)));
  await page.setViewportSize({ width: 1280, height: 860 });
  await page.waitForFunction(() => window.__toegun && window.__toegun.play, null, { timeout: 60000 });
  await page.evaluate(() => { const T = window.__toegun; window.__finalTest = { seed: 7, diff: 'normal' }; T.play('final'); T.state.practice = true; });
  await page.waitForFunction(() => window.__toegun.final && window.__toegun.final.st().phase === 'say', null, { timeout: 20000 }); await page.waitForTimeout(800);
  await page.screenshot({ path: OUT + 'full_final.png' });
  await page.evaluate(() => { const T = window.__toegun; T.end && T.end(); T.play('files'); T.state.practice = true; }); await page.waitForTimeout(3500);
  await page.screenshot({ path: OUT + 'full_files.png' });
  await page.evaluate(() => { const T = window.__toegun; T.end && T.end(); });
  return { errs };
}
