const Q = 'C:/Users/sms93/bujang-toegun/production/qa/aircon_v61_';
const W = (p, f, t, a) => p.waitForFunction(f, a, { timeout: t || 9000 }).catch(() => 'TIMEOUT');
export default async function run(page) {
  await page.setViewportSize({ width: 1280, height: 800 });
  await W(page, () => window.__toegun, 30000);
  const info = () => page.evaluate(() => window.__toegun.aircon && window.__toegun.aircon.info());
  const start = async t => { const idx0 = await page.evaluate(t => { window.__airconTest = t; const i = window.__toegun.state ? window.__toegun.state.idx : null; window.__toegun.play('aircon'); return i; }, t); await W(page, () => window.__toegun.aircon, 15000); return idx0; };
  /* 페이지 안 봇: 합성 키 이벤트로 24 근처 유지(target 지정 가능) */
  const bot = (target) => page.evaluate(target => { clearInterval(window.__acb); let cur = null; const send = (type, code) => window.dispatchEvent(new KeyboardEvent(type, { code, key: code, bubbles: true }));
    window.__acb = setInterval(() => { const a = window.__toegun.aircon; if (!a) { if (cur) send('keyup', cur); cur = null; return; } const i = a.info(); if (i.ended) { if (cur) send('keyup', cur); cur = null; clearInterval(window.__acb); return; }
      const want = i.T > target + .35 ? 'ArrowLeft' : i.T < target - .35 ? 'ArrowRight' : null; if (want !== cur) { if (cur) send('keyup', cur); if (want) send('keydown', want); cur = want; } }, 25); }, target);
  const out = {};
  const waitEnd = () => W(page, () => { const a = window.__toegun.aircon; return !a || a.info().ended; }, 45000);
  const idxNow = () => page.evaluate(() => window.__toegun.state && window.__toegun.state.idx);
  /* 1) 유지 5 · 5.5 · 6 · 6.5 · 7초 성공(맵 A~E) */
  out.wins = [];
  for (const [m, hold] of [[0, 5], [1, 5.5], [2, 6], [3, 6.5], [4, 7]]) {
    const idx0 = await start({ map: m, staff: [[0, 1, 2], [3, 4, 5], [6, 7, 8], [9, 2, 5], [1, 4, 8]][m], hold, start: m % 2 ? 26.2 : 21.4 });
    await page.waitForTimeout(300); await bot(24);
    if (m === 2) { await page.waitForTimeout(2500); await page.screenshot({ path: Q + 'comfy.png' }); }
    await waitEnd(); const i = await info(); if (m === 4) await page.screenshot({ path: Q + 'success.png' });
    await page.waitForTimeout(1800); out.wins.push({ m, hold, result: i && i.result, held: i && i.held, real: i && i.real, elapsed: i && i.elapsed, idx0, idx1: await idxNow() });
  }
  /* 2) 실제 키: ← 계속 → 18도 실패, → 계속 → 30도 실패 */
  let idx0 = await start({ map: 3, staff: [2, 5, 8], hold: 6, start: 22 }); await page.waitForTimeout(400);
  await page.keyboard.down('ArrowLeft'); await page.waitForTimeout(900); out.keyInputL = (await info()).input; await page.screenshot({ path: Q + 'cold.png' });
  await W(page, () => { const a = window.__toegun.aircon; return !a || a.info().T < 19.5; }, 9000); await page.waitForTimeout(250); await page.screenshot({ path: Q + 'warning_cold.png' });
  await waitEnd(); await page.keyboard.up('ArrowLeft'); let i = await info(); await page.waitForTimeout(400); await page.screenshot({ path: Q + 'fail_cold.png' }); await page.waitForTimeout(1400);
  out.failCold = { result: i && i.result, T: i && i.T, idx0, idx1: await idxNow(), fb: i && i.fb };
  idx0 = await start({ map: 1, staff: [0, 3, 6], hold: 6, start: 26 }); await page.waitForTimeout(400);
  await page.keyboard.down('ArrowRight'); await page.waitForTimeout(700); await page.screenshot({ path: Q + 'hot.png' });
  await W(page, () => { const a = window.__toegun.aircon; return !a || a.info().T > 28; }, 9000); await page.waitForTimeout(300); await page.screenshot({ path: Q + 'very_hot.png' });
  await waitEnd(); await page.keyboard.up('ArrowRight'); i = await info(); await page.waitForTimeout(400); await page.screenshot({ path: Q + 'fail_hot.png' }); await page.waitForTimeout(1400);
  out.failHot = { result: i && i.result, T: i && i.T, idx0, idx1: await idxNow() };
  /* 3) 시간 실패: 21.6도(초록 밖)에 붙잡아 둠 → 정확히 35초 */
  idx0 = await start({ map: 0, staff: [7, 8, 9], hold: 7, start: 21.5 }); await bot(21.4);
  await page.waitForTimeout(6000); await page.screenshot({ path: Q + 'very_cold.png' }).catch(() => {});
  await page.evaluate(() => { clearInterval(window.__acb); });
  await page.evaluate(() => { let cur = null; const send = (type, code) => window.dispatchEvent(new KeyboardEvent(type, { code, bubbles: true })); window.__acb = setInterval(() => { const a = window.__toegun.aircon; if (!a) return; const q = a.info(); if (q.ended) { if (cur) send('keyup', cur); clearInterval(window.__acb); return; } const want = q.T > 20.6 ? 'ArrowLeft' : q.T < 20.0 ? 'ArrowRight' : null; if (want !== cur) { if (cur) send('keyup', cur); if (want) send('keydown', want); cur = want; } }, 25); });
  await W(page, () => { const a = window.__toegun.aircon; return !a || a.info().elapsed > 25500; }, 40000); await page.screenshot({ path: Q + 'time_warning.png' });
  await waitEnd(); i = await info(); await page.waitForTimeout(400); await page.screenshot({ path: Q + 'fail_time.png' }); await page.waitForTimeout(1400);
  out.failTime = { result: i && i.result, elapsed: i && i.elapsed, limit: i && i.limit, speed: i && i.speed, idx0, idx1: await idxNow() };
  /* 4) 포인터: 왼쪽 반 → -1, 오른쪽 반 → +1, 둘 다 → 0, 떼면 0 (터치 종류) */
  await start({ map: 4, staff: [4, 6, 9], hold: 7, start: 24 }); await page.waitForTimeout(500);
  out.ptr = await page.evaluate(() => { const cv = document.querySelector('.acw-cv'), r = cv.getBoundingClientRect(), ev = (type, id, fx) => cv.dispatchEvent(new PointerEvent(type, { pointerId: id, pointerType: 'touch', isPrimary: id === 1, bubbles: true, clientX: r.x + r.width * fx, clientY: r.y + r.height * .5 }));
    const a = window.__toegun.aircon, o = {}; ev('pointerdown', 1, .2); o.left = a.info().input; ev('pointerdown', 2, .8); o.both = a.info().input; window.dispatchEvent(new PointerEvent('pointerup', { pointerId: 1, bubbles: true })); o.right = a.info().input; window.dispatchEvent(new PointerEvent('pointerup', { pointerId: 2, bubbles: true })); o.none = a.info().input; return o; });
  await page.evaluate(() => { const cv = document.querySelector('.acw-cv'), r = cv.getBoundingClientRect(); cv.dispatchEvent(new PointerEvent('pointerdown', { pointerId: 9, pointerType: 'touch', bubbles: true, clientX: r.x + r.width * .9, clientY: r.y + r.height * .9 })); });
  await page.waitForTimeout(400); await page.screenshot({ path: Q + 'touch_ui.png' }); out.touchHold = (await info()).input;
  await page.evaluate(() => window.dispatchEvent(new PointerEvent('pointerup', { pointerId: 9, bubbles: true })));
  await page.keyboard.down('ArrowLeft'); await page.keyboard.down('ArrowRight'); out.keysBoth = (await info()).input; await page.keyboard.up('ArrowLeft'); await page.keyboard.up('ArrowRight');
  await page.keyboard.down('ArrowRight'); await page.evaluate(() => window.dispatchEvent(new Event('blur'))); out.afterBlur = (await info()).input; await page.keyboard.up('ArrowRight');
  i = await info(); out.cover = { ac: i.acSeen, anims: i.anims, env: i.env, fb: i.fb, snd: i.snd, used: i.used.length, paints: i.kitPaints };
  return out;
}
