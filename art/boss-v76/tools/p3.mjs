// 터치 배치 · 실패(정신력) · 시간 초과 · 끝까지 자동 플레이(무적 없음)로 승리
const OUT = 'C:/Users/sms93/AppData/Local/Temp/claude/s/910877069862/scratchpad/v59/shots/';
export default async function run(page) {
  const errs = []; page.on('pageerror', e => errs.push(String(e))); page.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await page.setViewportSize({ width: 1280, height: 860 });
  await page.waitForFunction(() => window.__toegun && window.__toegun.play, null, { timeout: 30000 });
  const waitT = async (pred, ms) => page.waitForFunction(pred, null, { timeout: ms || 20000 });
  const start = async (opt, practice) => { await page.evaluate(([o, pr]) => { try { window.__toegun.end && window.__toegun.end(); } catch (e) {} window.__bossLast = null; window.__bossTest = o; window.__toegun.play('bossfight'); window.__toegun.state.practice = pr; }, [opt, practice]);
    await waitT(() => window.__toegun.boss && window.__toegun.boss.F && window.__toegun.boss.F.introT > .5, 15000); };
  const why = () => page.evaluate(() => { const e = document.querySelector('#f-why'); return e && !e.closest('[hidden]') ? e.textContent : (e ? 'hidden:' + e.textContent : null); });
  const r = {};
  /* 1) 터치 배치 */
  await start({ seed: 9, staff: 6, god: true }, true);
  await page.evaluate(() => { document.body.classList.add('touch'); window.__toegun.boss.F.skipIntro(); });
  await waitT(() => window.__toegun.boss.F.status === 'fight', 5000); await page.waitForTimeout(1500);
  await page.screenshot({ path: OUT + 'k_touch.png' });
  r.touch = await page.evaluate(() => { const b = [...document.querySelectorAll('.bs-touch button')].map(x => { const q = x.getBoundingClientRect(); return [x.textContent, Math.round(q.width), Math.round(q.height)]; }); const pad = document.querySelector('#pad'); return { b, pad: pad ? !pad.hidden : null }; });
  /* 터치 버튼으로 폭탄 */
  const bb = await page.locator('.bs-touch button', { hasText: '폭탄' }).boundingBox(); const before = await page.evaluate(() => window.__toegun.boss.F.pl.bombs);
  await page.mouse.move(bb.x + bb.width / 2, bb.y + bb.height / 2); await page.mouse.down(); await page.waitForTimeout(80); await page.mouse.up(); await page.waitForTimeout(150);
  r.touchBomb = [before, await page.evaluate(() => window.__toegun.boss.F.pl.bombs)];
  await page.evaluate(() => document.body.classList.remove('touch'));
  /* 2) 정신력 0 → 실패(가만히 서 있기) */
  await start({ seed: 77, staff: 1 }, false);
  await page.evaluate(() => window.__toegun.boss.F.skipIntro());
  await waitT(() => window.__bossLast && window.__bossLast.status === 'lose' || window.__toegun.boss && window.__toegun.boss.F.status === 'lose', 150000);
  await page.waitForTimeout(1800); r.lose = { why: await why(), last: await page.evaluate(() => window.__bossLast && { status: window.__bossLast.status, hp: window.__bossLast.hp, t: window.__bossLast.t }) };
  await page.screenshot({ path: OUT + 'l_lose.png' });
  /* 3) 시간 초과(남은 시간을 기존 penalty로 줄임) */
  await start({ seed: 78, staff: 2, god: true }, false);
  await page.evaluate(() => window.__toegun.boss.F.skipIntro());
  await waitT(() => window.__toegun.boss.F.status === 'fight', 5000);
  await page.evaluate(() => window.__toegun.state.ctx.penalty(176));
  await waitT(() => window.__bossLast && window.__bossLast.status, 15000); await page.waitForTimeout(1500);
  r.timeout = { why: await why(), last: await page.evaluate(() => window.__bossLast && window.__bossLast.status) };
  /* 4) 끝까지(무적 없음, 반응 0.3초 자동 플레이) */
  await start({ seed: 4242, staff: 3, auto: .3 }, true);
  await page.evaluate(() => window.__toegun.boss.F.skipIntro());
  const t0 = Date.now();
  await waitT(() => window.__bossLast && window.__bossLast.status === 'win' || window.__toegun.boss && ['win', 'lose'].includes(window.__toegun.boss.F.status), 240000);
  await page.waitForTimeout(1500);
  r.full = { wall: Math.round((Date.now() - t0) / 1000), last: await page.evaluate(() => window.__bossLast || (window.__toegun.boss && window.__toegun.boss.state())) };
  await page.screenshot({ path: OUT + 'm_after_win.png' });
  r.errs = errs; return r;
}
