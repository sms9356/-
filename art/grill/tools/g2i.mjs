// 실패 3종 + 대기열 + 중복 클릭 + 화면 클릭(진짜 마우스) 확인
const Q = 'C:/Users/sms93/AppData/Local/Temp/claude/s/910877069862/scratchpad/v51/qi_';
const W = (page, fn, arg, t) => page.waitForFunction(fn, arg, { timeout: t || 60000, polling: 50 }).then(() => true, () => false);
export default async function run(page) {
  await page.setViewportSize({ width: 1280, height: 800 });
  const errs = []; page.on('pageerror', e => errs.push(String(e).slice(0, 400))); page.on('console', m => { if (m.type() === 'error' && !/404/.test(m.text())) errs.push(m.text().slice(0, 300)); });
  await W(page, () => window.__toegun && window.__toegun.play, null, 120000);
  const shot = async n => { const el = await page.$('.stage'); if (el) await el.screenshot({ path: Q + n + '.png' }); };
  const I = () => page.evaluate(() => window.__toegun.grill ? window.__toegun.grill.info() : null);
  const start = async t => { await page.evaluate(() => { const T = window.__toegun; T.end && T.end(); }); await page.waitForTimeout(400); await page.evaluate(t => { window.__grillTest = t; window.__toegun.play('grill'); }, t); return W(page, () => window.__toegun.grill && window.__toegun.grill.info().state === 'PLAYING', null, 30000); };
  const failMsg = () => page.evaluate(() => { const f = document.querySelector('.gb-fail'); return f ? f.textContent : null; });
  const out = { errs };
  // 1) 너무 일찍 뒤집기
  await start({ diff: 'normal', seed: 5 }); await page.waitForTimeout(600); out.early = await page.evaluate(() => window.__toegun.grill.act(0)); await page.waitForTimeout(300); out.earlyMsg = await failMsg(); await shot('fail_early'); await page.waitForTimeout(1600);
  // 2) 덜 익은 것 건지기: 뒤집은 직후 다시 클릭
  await start({ diff: 'normal', seed: 6 }); await page.evaluate(() => window.__toegun.grill.setP(0, 1.02)); out.f2a = await page.evaluate(() => window.__toegun.grill.act(0));
  out.dup = await page.evaluate(() => window.__toegun.grill.act(0));
  await W(page, () => { const m = window.__toegun.grill.info().meats[0]; return m.f === 1 && !m.claimed; }, null, 5000);
  out.flipUp = (await I()).meats[0].up; out.raw = await page.evaluate(() => window.__toegun.grill.act(0)); await page.waitForTimeout(300); out.rawMsg = await failMsg(); await page.waitForTimeout(1600);
  // 3) 태우기
  await start({ diff: 'normal', seed: 7 }); await page.evaluate(() => { const g = window.__toegun.grill, m = g.info().meats[0]; g.setP(0, m.burn - .02); });
  await W(page, () => { const m = window.__toegun.grill.info().meats[0]; return m.st === 'OVERCOOKED'; }, null, 3000); await shot('overcook');
  await W(page, () => window.__toegun.grill.info().state === 'FAIL', null, 5000); await page.waitForTimeout(300); out.burnMsg = await failMsg(); await shot('fail_burn'); await page.waitForTimeout(1600);
  // 4) 대기열: 셋을 동시에 노릇하게 → 첫째 진행 · 둘째 대기 · 셋째 거절
  await start({ diff: 'normal', seed: 8 }); await page.evaluate(() => { const g = window.__toegun.grill; g.setP(0, 1.01); g.setP(1, 1.01); g.setP(2, 1.01); });
  out.q = await page.evaluate(() => { const g = window.__toegun.grill; return [g.act(0), g.act(1), g.act(2), g.info().queue, g.info().tong]; });
  await page.waitForTimeout(300); const p2 = (await I()).meats[2].p1; await page.waitForTimeout(500); out.queuedFrozen = (await I()).meats[1].p1; out.qInfo = (await I()).meats.map(m => [m.claimed, m.held, +m.p1.toFixed(3)]); void p2;
  // 5) 진짜 마우스: 노릇한 고기를 화면에서 클릭
  out.st5 = await start({ diff: 'easy', seed: 9 }); await page.waitForTimeout(1000); out.canv = await page.evaluate(() => [...document.querySelectorAll('canvas')].map(c => c.className + '@' + (c.parentElement && c.parentElement.className))); await page.evaluate(() => window.__toegun.grill.setP(1, 1.01));
  const pos = await page.evaluate(() => window.__toegun.grill.pos(1)); const cv = await page.$('.gb-root > canvas.dio'); if (!cv) return out; const box = await cv.boundingBox();
  await page.mouse.move(box.x + pos[0] / 852 * box.width, box.y + pos[1] / 548 * box.height); await page.waitForTimeout(150);
  out.hov = await page.evaluate(() => document.querySelector('.gb-root').classList.contains('hov'));
  await page.mouse.down(); await page.waitForTimeout(80); await page.mouse.up(); await page.waitForTimeout(100);
  out.mouse = (await I()).meats[1]; out.mouse = [out.mouse.claimed, out.mouse.held, (await I()).tong];
  await W(page, () => window.__toegun.grill.info().meats[1].f === 1 && !window.__toegun.grill.info().meats[1].held, null, 5000); await shot('mouse_flipped');
  out.mouseUp = (await I()).meats[1].up;
  return out;
}
