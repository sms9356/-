// 보스전 화면 확인: 인트로 · 1/2/3페이즈 · 격파 스크린샷 + 콘솔 오류
const OUT = 'C:/Users/sms93/AppData/Local/Temp/claude/s/910877069862/scratchpad/v59/shots/';
export default async function run(page) {
  const errs = []; page.on('pageerror', e => errs.push(String(e))); page.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await page.setViewportSize({ width: 1280, height: 860 });
  await page.waitForFunction(() => window.__toegun && window.__toegun.play, null, { timeout: 30000 });
  const stage = async () => page.locator('#game').first();
  const start = async (opt) => {
    await page.evaluate(o => { if (window.__toegun.end) try { window.__toegun.end(); } catch (e) {} window.__bossTest = o; window.__toegun.play('bossfight'); window.__toegun.state.practice = true; }, opt);
    await page.waitForFunction(() => window.__toegun.boss && window.__toegun.boss.F, null, { timeout: 15000 });
  };
  const waitT = async (pred, ms) => page.waitForFunction(pred, null, { timeout: ms || 20000 });
  const shot = async name => { const el = await stage(); await el.screenshot({ path: OUT + name + '.png' }); };
  const out = {};
  await start({ seed: 11, staff: 0, god: true });
  await waitT(() => window.__toegun.boss.F.introT > 2.9); await shot('a_intro');
  await waitT(() => window.__toegun.boss.F.status === 'fight', 15000);
  await page.evaluate(() => { window.__bossTest.auto = .3; });
  await page.waitForTimeout(500);
  // auto는 setup에서만 읽으므로 키 입력으로 직접: 오른쪽으로 걷다가 발사
  await page.keyboard.down('KeyZ'); await page.keyboard.down('ArrowRight'); await page.waitForTimeout(400); await page.keyboard.up('ArrowRight');
  await waitT(() => window.__toegun.boss.F.boss.state === 'attack', 8000); await page.waitForTimeout(900); await shot('b_p1_attack');
  await waitT(() => window.__toegun.boss.F.boss.state === 'rec', 15000); await page.waitForTimeout(500); await shot('c_p1_rec');
  await page.keyboard.up('KeyZ');
  out.p1 = await page.evaluate(() => window.__toegun.boss.state());
  for (const [hp, nm, pat] of [[50, 'd_p2', null], [20, 'e_p3', null], [6, 'f_fin', null]]) {
    await start({ seed: 21 + hp, staff: hp % 9, god: true, hp, auto: .3 });
    await page.evaluate(() => window.__toegun.boss.F.skipIntro());
    await waitT(() => window.__toegun.boss.F.status === 'fight', 8000);
    await waitT(() => window.__toegun.boss.F.boss.state === 'attack' && window.__toegun.boss.F.boss.patT > 1.3, 15000); await shot(nm + '_attack');
    out[nm] = await page.evaluate(() => window.__toegun.boss.state());
  }
  /* 격파: 체력 1에서 자동 */
  await start({ seed: 5, staff: 4, god: true, hp: 1.5, auto: .3 });
  await page.evaluate(() => window.__toegun.boss.F.skipIntro());
  await waitT(() => window.__toegun.boss.F.status === 'defeat', 40000); await page.waitForTimeout(400); await shot('g_defeat0');
  await page.waitForTimeout(2600); await shot('h_defeat_door');
  await waitT(() => window.__toegun.boss.F.pl.anim === 'bow', 8000); await page.waitForTimeout(300); await shot('i_defeat_bow');
  out.end = await page.evaluate(() => ({ last: window.__bossLast || null, b: window.__toegun.boss ? window.__toegun.boss.state() : null }));
  out.errs = errs;
  return out;
}
