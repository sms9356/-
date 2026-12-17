// 회식 탬버린 v8.0 — 방 5종: 실제 키로 박자 맞춰 완창, 헛침, 다 놓쳐 실패 문구, 클릭 입력, 사진, 오류
const SHOTS = false; // 연주 중 사진은 수백 ms 걸려 박자를 놓치게 하므로 그림 확인 때만 true
const OUT = 'C:/Users/sms93/AppData/Local/Temp/claude/s/910877069862/scratchpad/v60/shots/';
export default async function run(page) {
  const errs = []; page.on('pageerror', e => errs.push(String(e))); page.on('console', m => { if (m.type() === 'error' && !/404/.test(m.text())) errs.push(m.text()); });
  await page.setViewportSize({ width: 1280, height: 860 });
  await page.waitForFunction(() => window.__toegun && window.__toegun.play, null, { timeout: 60000 });
  const ST = () => page.evaluate(() => window.__toegun.tamb ? window.__toegun.tamb.st() : null);
  const start = async (o, pr) => { await page.evaluate(([o, pr]) => { const T = window.__toegun; T.end && T.end(); window.__tambLast = null; window.__tambTest = o; T.play('tamb'); if (pr) T.state.practice = true; }, [o, pr]);
    await page.waitForFunction(() => window.__toegun.tamb && window.__toegun.state.ctx && window.__toegun.state.ctx.started, null, { timeout: 20000 });
    await page.evaluate(() => { const c = window.__toegun.state.ctx, f0 = c.fail; window.__why = null; c.fail = function (w) { window.__why = w || 'timeup'; return f0.apply(this, arguments); }; }); };
  const stage = async n => { const el = await page.$('#game'); if (el) await el.screenshot({ path: OUT + n + '.png' }); };
  const KEYS = ['ArrowLeft', 'ArrowDown', 'ArrowRight'], ALT = ['KeyA', 'KeyS', 'KeyD'];
  /* 페이지 안에서 박자를 보고 있다가 때가 되면 알려 주는 감시자(실제 입력은 키보드 · 마우스) */
  const nextDue = () => page.evaluate(() => new Promise(res => { (function f() { const L = window.__toegun.tamb; if (!L) return res(null); const s = L.st(); if (s.won || window.__toegun.state.ctx.over) return res(null); const n = s.notes.find(q => !q.st); if (!n) return res(null); if (n.t - s.t < .03) return res(n.l); requestAnimationFrame(f); })(); }));
  const r = { maps: [] };
  for (let m = 0; m < 5; m++) {
    await start({ map: m, staff: ['03', '05', '07', '09', '02'][m] }, true); let shot = 0;
    for (let i = 0; i < 40; i++) { const l = await nextDue(); if (l == null) break;
      if (m === 4) { const p = await page.evaluate(l => { const r = document.querySelector('.tb-cv').getBoundingClientRect(); return [r.left + [296, 424, 552][l] * r.width / 852, r.top + 448 * r.height / 548]; }, l); await page.mouse.click(p[0], p[1]); }
      else await page.keyboard.press((m % 2 ? ALT : KEYS)[l]);
      if (i === 5 && !shot && SHOTS) { shot = 1; await stage(`t${m}_a`); } }
    await page.waitForTimeout(350); await stage(`t${m}_b`); await page.waitForTimeout(1100);
    r.maps.push({ m, last: await page.evaluate(() => window.__tambLast), why: await page.evaluate(() => window.__why) });
  }
  /* 헛침: 탬버린이 없을 때 누르면 놓침 +1 */
  await start({ map: 0, staff: '04' }, true); await page.waitForTimeout(300); await page.keyboard.press('ArrowLeft'); const a = await ST(); await page.keyboard.press('ArrowDown'); const b = await ST(); await stage('t_miss');
  r.empty = { miss1: a.miss, miss2: b.miss, max: a.maxMiss };
  /* 아무것도 안 누르면 4번 놓치고 실패 */
  await start({ map: 1, staff: '06' }, true); await page.waitForFunction(() => window.__why, null, { timeout: 15000 });
  r.fail = { why: await page.evaluate(() => window.__why), last: await page.evaluate(() => window.__tambLast) };
  /* 프레임 */
  await start({ map: 3, staff: '08' }, true);
  r.frames = await page.evaluate(() => new Promise(res => { const a = []; let l = performance.now(), n = 0; (function f() { const t = performance.now(); a.push(t - l); l = t; if (++n < 150) requestAnimationFrame(f); else { a.sort((p, q) => p - q); res({ p50: +a[75].toFixed(1), p95: +a[142].toFixed(1) }); } })(); }));
  r.errs = errs; return r;
}
