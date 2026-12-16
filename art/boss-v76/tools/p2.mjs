// 실제 키 입력 검사 + 프레임 시간 + 주인공 확대 사진
const OUT = 'C:/Users/sms93/AppData/Local/Temp/claude/s/910877069862/scratchpad/v59/shots/';
export default async function run(page) {
  const errs = []; page.on('pageerror', e => errs.push(String(e))); page.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await page.setViewportSize({ width: 1280, height: 860 });
  await page.waitForFunction(() => window.__toegun && window.__toegun.play, null, { timeout: 30000 });
  const B = () => page.evaluate(() => { const F = window.__toegun.boss.F; return { st: F.status, x: F.pl.x, y: F.pl.y, g: F.pl.ground, roll: F.pl.roll, rc: F.pl.rollCd, bombs: F.pl.bombs, shots: F.stats.shots, hp: F.hp / 100, php: F.pl.hp, bstate: F.boss.state, anim: F.pl.anim, up: F.pl.up, t: F.t, blocked: F.stats.blocked || 0, hits: F.stats.hits }; });
  const waitT = async (pred, ms) => page.waitForFunction(pred, null, { timeout: ms || 20000 });
  await page.evaluate(() => { window.__bossTest = { seed: 3, staff: 2, god: true }; window.__toegun.play('bossfight'); window.__toegun.state.practice = true; });
  await waitT(() => window.__toegun.boss && window.__toegun.boss.F && window.__toegun.boss.F.introT > .6);
  const r = {};
  await page.keyboard.press('KeyQ');   // 아무 키: 인트로 건너뛰기
  await waitT(() => window.__toegun.boss.F.status === 'fight', 4000); r.skip = (await B()).st;
  let a = await B(); await page.keyboard.down('ArrowRight'); await page.waitForTimeout(500); await page.keyboard.up('ArrowRight'); let b = await B(); r.right = +(b.x - a.x).toFixed(1);
  a = b; await page.keyboard.down('KeyA'); await page.waitForTimeout(300); await page.keyboard.up('KeyA'); b = await B(); r.left = +(b.x - a.x).toFixed(1);
  await page.keyboard.press('Space'); await page.waitForTimeout(90); b = await B(); r.jump = { ground: b.g, y: +b.y.toFixed(1) }; await page.waitForTimeout(800);
  await page.keyboard.press('KeyX'); await page.waitForTimeout(60); b = await B(); r.roll = { roll: +b.roll.toFixed(2), cd: +b.rc.toFixed(2) };
  await page.waitForTimeout(150); await page.keyboard.press('KeyX'); await page.waitForTimeout(40); b = await B(); r.rollAgainBlocked = b.roll <= 0 || b.rc > .6;
  a = await B(); await page.keyboard.down('KeyZ'); await page.waitForTimeout(1500); b = await B(); r.fireRate = +((b.shots - a.shots) / 1.5).toFixed(2);
  await page.keyboard.down('ArrowUp'); await page.waitForTimeout(400); r.upShot = await page.evaluate(() => { const s = window.__toegun.boss.F.shots; const l = s[s.length - 1]; return l ? { vx: Math.round(l.vx), vy: Math.round(l.vy) } : null; }); r.upAnim = (await B()).anim;
  /* 확대 사진: 위로 쏘기 */
  const stage = await page.locator('#game').first().boundingBox();
  const clip = async (name) => { const p = await B(); const k = stage.width / 852; await page.screenshot({ path: OUT + name + '.png', clip: { x: stage.x + (p.x - 70) * k, y: stage.y + (p.y - 110) * k, width: 140 * k, height: 130 * k } }); };
  await clip('z_up');
  await page.keyboard.up('ArrowUp');
  await page.waitForTimeout(250); await clip('z_shoot');
  await page.keyboard.up('KeyZ');
  await page.keyboard.down('ArrowRight'); await page.waitForTimeout(220); await clip('z_run'); await page.keyboard.up('ArrowRight');
  await page.waitForTimeout(400); await clip('z_idle');
  await page.keyboard.press('Space'); await page.waitForTimeout(160); await clip('z_jump');
  await page.waitForTimeout(900); await page.keyboard.press('KeyX'); await page.waitForTimeout(120); await clip('z_roll');
  /* 반격 시간에 쏘면 체력이 줄고, 공격 중에는 막힘 */
  await waitT(() => window.__toegun.boss.F.boss.state === 'attack', 15000); a = await B(); await page.keyboard.down('KeyZ'); await page.waitForTimeout(800); b = await B(); r.duringAttack = { dhp: +(a.hp - b.hp).toFixed(2), blocked: b.blocked - a.blocked };
  await waitT(() => window.__toegun.boss.F.boss.state === 'rec', 15000); a = await B(); await page.waitForTimeout(1200); b = await B(); r.duringRec = { dhp: +(a.hp - b.hp).toFixed(2) }; await page.keyboard.up('KeyZ');
  /* 폭탄(C): 공격 중에도 들어감 */
  a = await B(); await page.keyboard.press('KeyC'); await page.waitForTimeout(1100); b = await B(); r.bomb = { left: b.bombs, dhp: +(a.hp - b.hp).toFixed(2) };
  /* 프레임 시간 5초 */
  r.frames = await page.evaluate(() => new Promise(res => { const ts = []; let last = performance.now(); const f = now => { ts.push(now - last); last = now; if (ts.length < 300) requestAnimationFrame(f); else { ts.sort((x, y) => x - y); res({ p50: +ts[150].toFixed(1), p95: +ts[285].toFixed(1), max: +ts[299].toFixed(1) }); } }; requestAnimationFrame(f); }));
  r.low = await page.evaluate(() => window.__toegun.boss.V.low);
  r.errs = errs;
  return r;
}
