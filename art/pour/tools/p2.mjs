// 탕비실 커피 심부름 v7.4 — 실제 입력 검사: Space · 자동 반복 · 마우스(버튼/화면/창 밖에서 떼기) · 터치 · 취소/창 전환 · 교체 중 입력 · 2D 예비 판
const W = (page, fn, arg, t) => page.waitForFunction(fn, arg, { timeout: t || 30000, polling: 20 }).then(() => true, () => false);
export default async function run(page) {
  await page.setViewportSize({ width: 1280, height: 800 });
  const errs = []; page.on('pageerror', e => errs.push(String(e).slice(0, 400))); page.on('console', m => { if (m.type() === 'error' && !/404|Failed to load resource/.test(m.text())) errs.push(m.text().slice(0, 300)); });
  await W(page, () => window.__toegun && window.__toegun.play, null, 120000);
  const P = (fn, a) => page.evaluate(fn, a);
  const ST = () => P(() => window.__toegun.pour ? window.__toegun.pour.st() : { gone: 1 });
  const start = async t => { await P(() => { const T = window.__toegun; T.end && T.end(); }); await page.waitForTimeout(250);
    await P(t => { window.__pourTest = t; window.__toegun.play('pour'); }, t); return W(page, () => window.__toegun.pour && window.__toegun.pour.st().phase === 'ready'); };
  const box = async sel => P(s => { const r = document.querySelector(s).getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width, h: r.height, l: r.left, t: r.top }; }, sel);
  const out = { errs, t: {} };
  const base = { seed: 21, diff: 'normal', map: 0, disp: 0, cups: ['paper', 'paper', 'paper'], events: [null, null, null], targets: [.7, .7, .7] };

  /* 1) Space 누르고 있기 → 물 · 떼면 판정 */
  await start(base); await page.keyboard.down('Space'); await page.waitForTimeout(900);
  const a1 = await ST(); await page.keyboard.up('Space'); await page.waitForTimeout(80); const a2 = await ST();
  out.t.space = { pourPhase: a1.phase, f: a1.f, stream: a1.stream, afterPhase: a2.phase, graded: a2.grades.length, key: a2.cov.key, pass: a1.phase === 'pour' && a1.f > .05 && a2.grades.length === 1 };

  /* 2) 자동 반복(누른 채로 keydown 여러 번) → 한 번만 셈 · 계속 붓기 */
  await start(base); await page.keyboard.down('Space'); await page.waitForTimeout(150); await page.keyboard.down('Space'); await page.keyboard.down('Space'); await page.waitForTimeout(300);
  const b1 = await ST(); await page.keyboard.up('Space'); await page.waitForTimeout(80); const b2 = await ST();
  out.t.repeat = { key: b1.cov.key, phase: b1.phase, graded: b2.grades.length, pass: b1.cov.key === 1 && b1.phase === 'pour' && b2.grades.length === 1 };

  /* 3) 마우스: 꾹 누르기 버튼 → 누른 채 버튼 밖(화면 가장자리)으로 나가서 떼도 판정 */
  await start(base); let hb = await box('.po-hold'); await page.mouse.move(hb.x, hb.y); await page.mouse.down(); await page.waitForTimeout(700);
  const c1 = await ST(); await page.mouse.move(5, 5, { steps: 4 }); await page.waitForTimeout(150); const c1b = await ST(); await page.mouse.up(); await page.waitForTimeout(80); const c2 = await ST();
  out.t.mouseBtn = { phase: c1.phase, f: c1.f, stillOutside: c1b.phase, graded: c2.grades.length, btn: c2.cov.btn, rel: c2.cov.rel, pass: c1.phase === 'pour' && c1b.phase === 'pour' && c2.grades.length === 1 && c2.cov.btn === 1 };

  /* 4) 마우스: 화면(컵 근처) 누르기 */
  await start(base); const cv = await box('.po-3d'); await page.mouse.move(cv.x, cv.y + 40); await page.mouse.down(); await page.waitForTimeout(600);
  const d1 = await ST(); await page.mouse.up(); await page.waitForTimeout(80); const d2 = await ST();
  out.t.mouseCanvas = { phase: d1.phase, f: d1.f, graded: d2.grades.length, mouse: d2.cov.mouse, pass: d1.phase === 'pour' && d2.grades.length === 1 };

  /* 5) 포인터 취소(pointercancel) → 판정 없이 멈춤 → 다시 누르면 이어서 */
  await start(base); hb = await box('.po-hold'); await page.mouse.move(hb.x, hb.y); await page.mouse.down(); await page.waitForTimeout(500);
  const e1 = await ST(); await P(() => window.dispatchEvent(new PointerEvent('pointercancel', { pointerId: 1, bubbles: true }))); await page.waitForTimeout(150);
  const e2 = await ST(); await page.waitForTimeout(300); const e3 = await ST(); await page.mouse.up();
  await page.keyboard.down('Space'); await page.waitForTimeout(300); const e4 = await ST(); await page.keyboard.up('Space'); await page.waitForTimeout(80); const e5 = await ST();
  out.t.cancel = { f1: e1.f, phase2: e2.phase, graded2: e2.grades.length, fHeld: [e2.f, e3.f], cancel: e2.cov.cancel, resumeF: e4.f, graded5: e5.grades.length,
    pass: e1.phase === 'pour' && e2.phase === 'ready' && e2.grades.length === 0 && e3.f === e2.f && e4.f > e3.f && e5.grades.length === 1 };

  /* 6) 창 전환(blur) → 판정 없이 멈춤 */
  await start(base); await page.keyboard.down('Space'); await page.waitForTimeout(400); const f1 = await ST();
  await P(() => window.dispatchEvent(new Event('blur'))); await page.waitForTimeout(120); const f2 = await ST(); await page.keyboard.up('Space'); await page.waitForTimeout(80); const f3 = await ST();
  out.t.blur = { phase1: f1.phase, phase2: f2.phase, graded: f3.grades.length, pass: f1.phase === 'pour' && f2.phase === 'ready' && f3.grades.length === 0 };

  /* 7) 컵 교체 중 입력 무시 · 교체 전부터 누르고 있던 키는 다시 눌러야 붓기 */
  await start(base); await page.keyboard.down('Space'); await W(page, () => window.__toegun.pour.st().f >= .695); await page.keyboard.up('Space'); const g0 = await W(page, () => window.__toegun.pour.st().phase === 'swap');
  await page.keyboard.down('Space'); await page.waitForTimeout(60); const g1 = await ST();
  await W(page, () => window.__toegun.pour.st().phase === 'ready' || window.__toegun.pour.st().phase === 'pour'); await page.waitForTimeout(200); const g2 = await ST();
  await page.keyboard.up('Space'); await page.waitForTimeout(60); await page.keyboard.down('Space'); await page.waitForTimeout(300); const g3 = await ST(); await page.keyboard.up('Space');
  out.t.swapLock = { firstOk: g0, grade0: (g3.grades[0] || {}).grade, swapPhase: g1.phase, keyDuringSwap: g1.keyOn, afterReady: g2.phase, fAfter: g2.f, rePress: g3.phase, f3: g3.f, pass: g1.phase === 'swap' && !g1.keyOn && g2.phase === 'ready' && g2.f === 0 && g3.phase === 'pour' && g3.f > 0 };

  /* 8) 터치(CDP 터치 이벤트) */
  try {
    const cl = await page.context().newCDPSession(page); await cl.send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 2 });
    await start(base); hb = await box('.po-hold');
    await cl.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: hb.x, y: hb.y, id: 1 }] }); await page.waitForTimeout(600); const h1 = await ST();
    await cl.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await page.waitForTimeout(100); const h2 = await ST();
    out.t.touch = { phase: h1.phase, f: h1.f, touch: h2.cov.touch, graded: h2.grades.length, pass: h1.phase === 'pour' && h2.grades.length === 1 && h2.cov.touch >= 1 };
    await cl.send('Emulation.setTouchEmulationEnabled', { enabled: false });
  } catch (e) { out.t.touch = { err: String(e).slice(0, 200) }; }

  /* 9) WebGL 없을 때의 예전 2D 판 */
  await P(() => { const T = window.__toegun; T.end && T.end(); }); await page.waitForTimeout(250);
  await P(() => { window.__pourTest = { flat: true }; window.__toegun.play('pour'); }); await page.waitForTimeout(3200);
  out.t.flat = await P(() => ({ canvas: !!document.querySelector('.stage canvas'), po: !!document.querySelector('.po'), hook: !!(window.__toegun.pour) }));
  out.t.flat.pass = out.t.flat.canvas && !out.t.flat.po;
  await P(() => { window.__pourTest = null; const T = window.__toegun; T.end && T.end(); });
  out.allPass = Object.values(out.t).every(x => x.pass);
  return out;
}
