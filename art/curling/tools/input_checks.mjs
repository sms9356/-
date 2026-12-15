/* 입력·판정 검사: 실패 4종 연속 → 기회 소진 실패, 마우스 누르기, 힘 버튼, 이탈 취소, 시간 초과 */
const W = (p, f, t) => p.waitForFunction(f, null, { timeout: t || 9000 }).catch(() => 'TIMEOUT');
async function start(page, t) {
  await page.evaluate(t => { window.__curlingTest = t; window.__toegun.play('curling'); }, t);
  await W(page, () => window.__toegun.curling, 15000); await page.waitForTimeout(1200);
  return page.evaluate(() => window.__toegun.curling.info());
}
const st = page => page.evaluate(() => { const q = window.__toegun.curling; return q ? q.info() : null; });
const aimState = page => W(page, () => { const q = window.__toegun.curling; return q && q.info().state === 'aim'; });
const settled = page => W(page, () => { const q = window.__toegun.curling; return !q || ['result', 'align', 'done', 'recover'].includes(q.info().state); });
async function hold(page, ms, how) {
  if (how === 'mouse') { const b = await page.evaluate(() => { const r = document.querySelector('.stage canvas.dio').getBoundingClientRect(); return [r.x + r.width * .5, r.y + r.height * .45]; }); await page.mouse.move(b[0], b[1]); await page.mouse.down(); await page.waitForTimeout(ms); await page.mouse.up(); }
  else if (how === 'btn') { const b = await page.evaluate(() => { const r = document.querySelector('.cu-pw').getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; }); await page.mouse.move(b[0], b[1]); await page.mouse.down(); await page.waitForTimeout(ms); await page.mouse.up(); }
  else { await page.keyboard.down('Space'); await page.waitForTimeout(ms); await page.keyboard.up('Space'); }
}
export default async function run(page) {
  await page.setViewportSize({ width: 1704, height: 1096 });
  await W(page, () => window.__toegun && window.THREE, 30000);
  const R = {};
  /* 1) 맵 B 중앙 목표, 장애물을 왼쪽 길에 강제: 부족 → 다른 책상 → 장애물 → (기회 소진) */
  let i = await start(page, { map: 'B', target: 1, chair: 3, obs: [{ type: 'planter', x: -2.8, z: 1.2, rot: 0 }] });
  const ms = pw => Math.round(pw * i.charge * 1000 / i.speed), seq = [];
  await page.keyboard.press('ArrowUp'); await hold(page, ms(.1)); await settled(page); seq.push((await st(page)).last.code); await aimState(page);
  await page.keyboard.press('ArrowRight'); await hold(page, ms(.5)); await settled(page); seq.push((await st(page)).last.code); await aimState(page);
  await page.keyboard.press('ArrowLeft'); await hold(page, ms(.6)); await settled(page); const s3 = await st(page); seq.push(s3.last.code, s3.tries);
  await page.waitForTimeout(1800); R.failSeq = { seq, idx: await page.evaluate(() => window.__toegun.state.idx), hookGone: !(await st(page)) };
  /* 2) 힘 초과(OVER)·정렬(ALIGN) · 마우스로 */
  i = await start(page, { map: 'A', target: 1, chair: 5, obs: [] });
  await hold(page, ms(.95), 'mouse'); await settled(page); const o1 = (await st(page)).last; await aimState(page);
  await hold(page, ms(i.zones.lo - .035), 'mouse'); await settled(page); const o2 = (await st(page)).last; await aimState(page);
  const pos0 = (await st(page)).chairPos;
  await hold(page, ms(i.zones.aim), 'btn'); await settled(page); const o3 = (await st(page)).last;
  await page.waitForTimeout(1600);
  R.mouse = { over: o1.code, align: o2.code, btn: o3.code, recoveredTo: pos0, idx: await page.evaluate(() => window.__toegun.state.idx) };
  /* 3) 충전 중 창 이탈 → 취소(기회 그대로), 충전 중 방향키 무시 */
  i = await start(page, { map: 'C', target: 2, chair: 7, obs: [] });
  await page.keyboard.down('Space'); await page.waitForTimeout(300); await page.keyboard.press('ArrowLeft'); const midDir = (await st(page)).dir;
  await page.evaluate(() => window.dispatchEvent(new Event('blur'))); await page.keyboard.up('Space'); await page.waitForTimeout(200);
  const af = await st(page); R.blur = { state: af.state, tries: af.tries, dirDuringCharge: midDir };
  /* 4) 시간 초과 */
  const t0 = Date.now(); await W(page, () => !window.__toegun.curling, 30000); R.timeout = { ms: Date.now() - t0, idx: await page.evaluate(() => window.__toegun.state.idx), txt: await page.evaluate(() => document.body.innerText.match(/시간[^\n]{0,30}/)?.[0] || '') };
  /* 5) 편하게 모드 기회 4 · 반지름 1.6 */
  return R;
}
