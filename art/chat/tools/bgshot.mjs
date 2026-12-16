// 배경 5종 확인(캐시 후) — 메신저 창을 숨기고 배경만 찍음
const Q = 'C:/Users/sms93/AppData/Local/Temp/claude/s/910877069862/scratchpad/v55/bg_';
export default async function run(page) {
  await page.setViewportSize({ width: 1280, height: 800 });
  const W = (fn, arg, t) => page.waitForFunction(fn, arg, { timeout: t || 60000, polling: 50 }).then(() => true, () => false);
  await W(() => window.__toegun && window.__toegun.play, null, 120000);
  const P = (fn, a) => page.evaluate(fn, a);
  const errs = []; page.on('pageerror', e => errs.push(String(e).slice(0, 300)));
  for (const bg of ['sunset', 'night', 'rain', 'weekend', 'morning']) {
    await P(() => { const T = window.__toegun; T.end && T.end(); }); await page.waitForTimeout(400);
    await P(bg => { window.__chatTest = { id: bg === 'weekend' ? 'W03' : bg === 'morning' ? 'O09' : 'L02', bg }; window.__toegun.play('chat'); }, bg);
    await W(() => window.__toegun.chat && window.__toegun.chat.st().state === 'PLAYING', null, 30000);
    await P(() => { window.__toegun.state.ctx.pause(true); document.querySelector('.jm-win').style.visibility = 'hidden'; });
    await page.waitForTimeout(700);
    const el = await page.$('.jm'); await el.screenshot({ path: Q + bg + '.png' });
  }
  return { errs };
}
