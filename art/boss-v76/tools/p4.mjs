// 실패 카드 문구: 정신력 0(가만히 서 있기) · 시간 초과(기존 penalty로 남은 시간 줄임)
const OUT = 'C:/Users/sms93/AppData/Local/Temp/claude/s/910877069862/scratchpad/v59/shots/';
export default async function run(page) {
  const errs = []; page.on('pageerror', e => errs.push(String(e)));
  await page.setViewportSize({ width: 1280, height: 860 });
  await page.waitForFunction(() => window.__toegun && window.__toegun.play, null, { timeout: 60000 });
  const waitT = (pred, ms) => page.waitForFunction(pred, null, { timeout: ms || 20000 });
  const start = async (opt) => { await page.evaluate(o => { try { window.__toegun.end && window.__toegun.end(); } catch (e) {} window.__bossLast = null; window.__bossTest = o; window.__toegun.play('bossfight'); }, opt);
    await waitT(() => window.__toegun.boss && window.__toegun.boss.F && window.__toegun.boss.F.introT > .5, 15000); await page.evaluate(() => { const c = window.__toegun.state.ctx, f0 = c.fail; window.__failWhy = null; c.fail = function (w) { window.__failWhy = w; return f0.apply(this, arguments); }; window.__toegun.boss.F.skipIntro(); }); };
  const why = async () => { try { await waitT(() => { const e = document.querySelector('#f-why'); return e && e.offsetParent && e.textContent.length > 2; }, 8000); } catch (e) { return null; } return page.evaluate(() => document.querySelector('#f-why').textContent); };
  const r = {};
  await start({ seed: 77, staff: 1 });
  await waitT(() => window.__toegun.boss && window.__toegun.boss.F.status === 'lose' || window.__bossLast, 150000);
  r.loseState = await page.evaluate(() => [window.__toegun.boss && window.__toegun.boss.F.status, window.__toegun.boss && +window.__toegun.boss.F.t.toFixed(1), JSON.stringify(window.__bossLast && window.__bossLast.status), document.querySelector('#f-why') && document.querySelector('#f-why').textContent]);
  await waitT(() => window.__failWhy, 5000); r.lose = await page.evaluate(() => window.__failWhy); await page.screenshot({ path: OUT + 'l_lose.png' });
  await start({ seed: 78, staff: 2, god: true });
  await waitT(() => window.__toegun.boss.F.status === 'fight', 5000);
  await page.evaluate(() => window.__toegun.state.ctx.penalty(176));
  await waitT(() => window.__failWhy, 8000); r.timeout = await page.evaluate(() => window.__failWhy); await page.screenshot({ path: OUT + 'l_timeout.png' });
  r.errs = errs; return r;
}
