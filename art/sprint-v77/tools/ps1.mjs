// 막차 잡기 v7.7 — 맵 5종 진짜 키로 달리기(사진: 시작 · 중간 · 버스 앞 · 탑승) · 휘청 · 시간 초과 · 오류
const OUT = 'C:/Users/sms93/AppData/Local/Temp/claude/s/910877069862/scratchpad/v60/shots/';
export default async function run(page) {
  const errs = []; page.on('pageerror', e => errs.push(String(e))); page.on('console', m => { if (m.type() === 'error' && !/404/.test(m.text())) errs.push(m.text()); });
  await page.setViewportSize({ width: 1280, height: 860 });
  await page.waitForFunction(() => window.__toegun && window.__toegun.play, null, { timeout: 60000 });
  const ST = () => page.evaluate(() => window.__toegun.sprint ? window.__toegun.sprint.st() : null);
  const start = async (o, pr) => { await page.evaluate(([o, pr]) => { const T = window.__toegun; T.end && T.end(); window.__sprintLast = null; window.__sprintTest = o; T.play('sprint'); if (pr) T.state.practice = true; }, [o, pr]);
    await page.waitForFunction(() => window.__toegun.sprint && window.__toegun.state.ctx && window.__toegun.state.ctx.started, null, { timeout: 20000 }); await page.waitForTimeout(300); };
  const stage = async n => { const el = await page.$('#game'); if (el) await el.screenshot({ path: OUT + n + '.png' }); };
  const r = { maps: [] };
  for (let m = 0; m < 5; m++) {
    await start({ map: m, staff: m * 2 }, true); await stage(`m${m}_a`);
    const t0 = Date.now(); let side = 1, shotMid = 0, shotNear = 0;
    for (let i = 0; i < 60; i++) { await page.keyboard.press(side < 0 ? 'ArrowLeft' : 'ArrowRight'); side = -side; await page.waitForTimeout(95);
      const s = await ST(); if (!s) break; if (!shotMid && s.dist > 45) { shotMid = 1; await stage(`m${m}_b`); } if (!shotNear && s.dist > 86) { shotNear = 1; await stage(`m${m}_c`); } if (s.won) break; }
    await page.waitForTimeout(500); await stage(`m${m}_d`); const s = await ST();
    await page.waitForTimeout(1500); r.maps.push({ m, s, ms: Date.now() - t0, last: await page.evaluate(() => window.__sprintLast) });
  }
  /* 휘청: 같은 쪽 두 번 → 0.4초 동안 입력 무시 */
  await start({ map: 0, staff: 1 }, true);
  await page.keyboard.press('ArrowRight'); await page.keyboard.press('ArrowRight'); let a = await ST(); await page.keyboard.press('ArrowLeft'); let b = await ST(); await page.waitForTimeout(450); await page.keyboard.press('ArrowLeft'); let c2 = await ST();
  await stage('stumble');
  r.stumble = { afterDouble: a, pressDuringStun: b.dist === a.dist, afterStun: c2 };
  /* 시간 초과(아무것도 안 누름, 실제 판) */
  await start({ map: 2, staff: 4 }, false);
  await page.evaluate(() => { const c = window.__toegun.state.ctx, f0 = c.fail; window.__why = null; c.fail = function (w) { window.__why = w || 'timeup'; return f0.apply(this, arguments); }; });
  await page.waitForTimeout(9000); await stage('late'); await page.waitForTimeout(3500);
  r.timeout = { why: await page.evaluate(() => window.__why), last: await page.evaluate(() => window.__sprintLast), card: await page.evaluate(() => { const e = document.querySelector('#f-why'); return e ? e.textContent : null; }) };
  r.errs = errs; return r;
}
