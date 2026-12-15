// 보안 인증 v6.6 브라우저 종합 점검
// 유형 5개 자동 풀이 · 화면 · 오답 3번 실패 · 빈 확인 · 힌트 1회 · 퍼즐 드래그 · 퍼즐 터치(누르고 빈 자리) · 회전 키보드 · 사진 실패 → 간이 인증 · 시간 흐름
const Q = 'C:/Users/sms93/AppData/Local/Temp/claude/s/910877069862/scratchpad/v49/qa_';
const ONLY = process.env.ONLY || '';
const W = (p, f, a, t) => p.waitForFunction(f, a, { timeout: t || 15000, polling: 100 }).then(() => true).catch(() => false);
export default async function run(page) {
  await page.setViewportSize({ width: 1280, height: 800 });
  const errs = [], bad = []; page.on('pageerror', e => errs.push(String(e).slice(0, 300))); page.on('console', m => { if (m.type() === 'error') errs.push(m.text().slice(0, 300)); });
  page.on('requestfailed', r => bad.push(r.url().slice(-60)));
  await W(page, () => window.__toegun && window.__toegun.play, null, 40000);
  const cdp = await page.context().newCDPSession(page);
  const shot = async n => { const el = await page.$('.cp-root'); if (el) await el.screenshot({ path: Q + n + '.png' }); };
  const info = () => page.evaluate(() => window.__toegun.captcha ? window.__toegun.captcha.info() : null);
  const start = async t => { await page.evaluate(t => { window.__captchaTest = t; window.__toegun.play('captcha'); }, t); return W(page, () => window.__toegun.captcha && window.__toegun.captcha.info().state === 'PLAYING' && !window.__toegun.captcha.info().busy, null, 120000); };
  const ready = si => W(page, si => { const c = window.__toegun.captcha; if (!c) return false; const i = c.info(); return i.si === si && i.state === 'PLAYING' && !i.busy; }, si, 120000);
  const gone = t => W(page, () => !window.__toegun.captcha, null, t || 15000);
  const resultText = () => page.evaluate(() => { const m = document.body.innerText.match(/[^\n]*(로봇|인증|시간)[^\n]*/g); return m ? m.slice(0, 4).join(' | ').slice(0, 200) : ''; });
  const solve = () => page.evaluate(() => { const c = window.__toegun.captcha, i = c.info(), a = c.answer();
    if (i.type === 'A' || i.type === 'C' || i.type === 'F') { a.forEach(j => c.toggle(j)); c.confirm(); }
    else if (i.type === 'B') { a.yes.forEach(j => c.toggle(j)); c.confirm(); }
    else if (i.type === 'D') c.drop(a);
    else if (i.type === 'E') { for (let k = 0; k < a.steps; k++) c.turn(1); c.confirm(); }
    return { type: i.type, d: i.d, set: i.set }; });
  const out = { runs: [], errs, bad };
  const want = k => !ONLY || ONLY.split(',').includes(k);

  /* 1) 유형 조합으로 끝까지 풀기(모든 유형 · 모든 난이도) + 단계별 화면 */
  if (want('solve')) for (const types of [['A', 'B', 'C'], ['D', 'E', 'A'], ['C', 'D', 'B'], ['E', 'A', 'D'], ['B', 'E', 'C']]) {
    const ok = await start({ types }); const r = { types, ok, stages: [] };
    for (let s = 0; s < 3; s++) {
      await ready(s); const i = await info(); if (!i) break;
      if (!out['shot_' + i.type]) { await page.waitForTimeout(700); await shot('play_' + i.type + i.d); out['shot_' + i.type] = 1; }
      r.stages.push(await solve()); await page.waitForTimeout(300);
    }
    await page.waitForTimeout(800); const i2 = await info(); r.result = i2 && i2.result; if (types[0] === 'A') await shot('win');
    r.gone = await gone(); out.runs.push(r);
  }
  /* 2) 오답 3번 → 실패(남은 실수 2 → 1 → 0 → 실패) · 빈 확인은 감점 없음 */
  if (want('fail')) { await start({ types: ['A', 'C', 'B'], diffs: [0, 0, 0] });
    const r = {}; await page.evaluate(() => window.__toegun.captcha.confirm()); await page.waitForTimeout(200); r.emptyLives = (await info()).lives;
    for (let k = 0; k < 3; k++) { await page.evaluate(() => { const c = window.__toegun.captcha, a = c.answer(); const w = [0, 1, 2, 3, 4, 5, 6, 7, 8].find(j => !a.includes(j)); c.toggle(w); c.confirm(); }); await page.waitForTimeout(700);
      const i = await info(); r['lives' + k] = i && i.lives; r['state' + k] = i && i.state; if (k === 0) await shot('wrong1'); if (i && !i.busy) await page.evaluate(() => window.__toegun.captcha.reset()); }
    await page.waitForTimeout(700); await shot('fail'); r.result = (await info() || {}).result; await gone(); await page.waitForTimeout(400); r.text = await resultText(); out.fail = r; }
  /* 3) 힌트는 한 번만 */
  if (want('hint')) { await start({ types: ['B', 'A', 'C'] }); await page.evaluate(() => window.__toegun.captcha.hint()); await page.waitForTimeout(300);
    const n1 = await page.evaluate(() => document.querySelectorAll('.cp-c.hint').length); await page.evaluate(() => window.__toegun.captcha.hint());
    const r = { hintCells: n1, used: (await info()).hintUsed, btn: await page.evaluate(() => document.querySelector('.cp-hb').disabled) }; await shot('hint'); out.hint = r; }
  /* 4) 퍼즐: 마우스로 실제 드래그(정답 조각) · 터치로 누르고 빈 자리 누르기(오답 → 돌아감) */
  if (want('drag')) { await start({ types: ['D', 'D', 'D'], diffs: [0, 1, 2] }); const r = {};
    const a = await page.evaluate(() => window.__toegun.captcha.answer());
    const pcs = await page.$$('.cp-tray .cp-pc'); const wrongI = a === 0 ? 1 : 0;
    // 터치: 오답 조각 누르기 → 그림 누르기
    const wb = await pcs[wrongI].boundingBox(); await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: wb.x + wb.width / 2, y: wb.y + wb.height / 2 }] }); await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    await page.waitForTimeout(150); r.picked = await page.evaluate(() => document.querySelectorAll('.cp-pc.pick').length);
    const ib = await (await page.$('.cp-pzimg')).boundingBox(); await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: ib.x + 10, y: ib.y + 10 }] }); await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    await page.waitForTimeout(900); r.afterWrongLives = (await info()).lives; r.backInTray = await page.evaluate(() => document.querySelectorAll('.cp-tray .cp-pc').length);
    // 마우스 드래그: 정답 조각을 빈 자리로
    const pcs2 = await page.$$('.cp-pc'); const ok = await page.evaluate(() => window.__toegun.captcha.answer());
    const pb = await pcs2[ok].boundingBox(), hb = await (await page.$('.cp-hole')).boundingBox();
    await page.mouse.move(pb.x + pb.width / 2, pb.y + pb.height / 2); await page.mouse.down();
    for (let k = 1; k <= 12; k++) { await page.mouse.move(pb.x + pb.width / 2 + (hb.x - pb.x) * k / 12, pb.y + pb.height / 2 + (hb.y - pb.y) * k / 12); await page.waitForTimeout(16); }
    await page.waitForTimeout(100); await shot('drag'); await page.mouse.up(); await page.waitForTimeout(600);
    const i = await info(); r.si = i && i.si; r.state = i && i.state; out.drag = r; }
  /* 5) 회전: 키보드 ←/→ + Enter, 처음으로 */
  if (want('rot')) { await start({ types: ['E', 'E', 'E'], diffs: [0, 1, 2] }); const r = {};
    const i0 = await info(); await page.keyboard.press('ArrowLeft'); const i1 = await info(); r.step = i0.rot.ang - i1.rot.ang;
    await page.keyboard.press('Backspace'); r.reset = (await info()).rot.ang === i0.rot.ang;
    const st = (await page.evaluate(() => window.__toegun.captcha.answer())).steps; for (let k = 0; k < st; k++) await page.keyboard.press('ArrowRight');
    await page.keyboard.press('Enter'); await page.waitForTimeout(400); r.passed = (await info()).si >= 0; await ready(1); r.si = (await info()).si; out.rot = r; }
  /* 6) 사진을 못 불러오면 → 다른 문제 → 간이 인증 */
  if (want('loadfail')) { await page.evaluate(() => { const g = window.__toegun.captcha; }); await start({ types: ['A', 'B', 'C'], failUrl: /captcha\// }); const i = await info();
    await page.waitForTimeout(500); await shot('fallback'); out.loadfail = { type: i.type, cov: null }; await page.evaluate(() => { const c = window.__toegun.captcha, a = c.answer(); a.forEach(j => c.toggle(j)); c.confirm(); }); await ready(1); out.loadfail.next = (await info()).type; }
  /* 7) 사진 터치(타일) */
  if (want('touch')) { await start({ types: ['C', 'A', 'B'], diffs: [0, 0, 0] }); const t = await page.$$('.cp-t'); const b = await t[4].boundingBox();
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: b.x + b.width / 2, y: b.y + b.height / 2 }] }); await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    await page.waitForTimeout(250); out.touch = { sel: (await info()).sel }; await page.keyboard.press('5'); out.touch.afterKey = (await info()).sel; }
  /* 8) 시간: 2초 동안 줄어드는지, 불러오는 동안 멈추는지 */
  if (want('time')) { const a = await info(); await page.waitForTimeout(2000); const b = await info(); out.time = a && b ? { limit: a.limit, dec: +(a.remain - b.remain).toFixed(2) } : null; }
  await page.evaluate(() => { try { window.__toegun.end && 0; } catch (e) {} });
  out.cov = await page.evaluate(() => window.__captchaCov);
  return out;
}
