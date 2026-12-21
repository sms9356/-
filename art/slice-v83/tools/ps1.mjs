// 기밀문서 파쇄 v8.3 — 파쇄실 5곳: 실제 마우스로 빨간 문서만 그어 7장 성공, 초록 연차신청서 그어 실패 문구, 짧은 움직임 무시, 프레임, 오류
import fs from 'node:fs';
const OUT = 'C:/Users/sms93/AppData/Local/Temp/claude/s/910877069862/scratchpad/v61/shots/';
export default async function run(page) {
  const errs = []; page.on('pageerror', e => errs.push(String(e))); page.on('console', m => { if (m.type() === 'error' && !/404/.test(m.text())) errs.push(m.text()); });
  await page.setViewportSize({ width: 1280, height: 860 });
  await page.waitForFunction(() => window.__toegun && window.__toegun.play, null, { timeout: 240000 });
  const start = async o => { await page.evaluate(o => { const T = window.__toegun; T.end && T.end(); window.__sliceLast = null; window.__sliceTest = o; T.play('slice'); T.state.practice = true; }, o);
    await page.waitForFunction(() => window.__toegun.slice && window.__toegun.state.ctx && window.__toegun.state.ctx.started, null, { timeout: 20000 });
    await page.evaluate(() => { const c = window.__toegun.state.ctx, f0 = c.fail; window.__why = null; c.fail = function (w) { window.__why = w || 'timeup'; return f0.apply(this, arguments); }; });
    const b = await page.evaluate(() => { const r = document.querySelector('.sl-cv').getBoundingClientRect(); return [r.left, r.top, r.width / 852, r.height / 548]; }); return ([x, y]) => [b[0] + x * b[2], b[1] + y * b[3]]; };
  const grab = async n => { const url = await page.evaluate(() => document.querySelector('.sl-cv').toDataURL('image/png')); fs.writeFileSync(OUT + n + '.png', Buffer.from(url.split(',')[1], 'base64')); };
  /* 페이지 안 감시자: 꼭대기 근처(느린) 목표 문서와 0.06초 뒤 위치, 긋는 선 주변 90px 안에 다른 색 문서가 없을 때만 */
  const pickT = want => page.evaluate(want => new Promise(res => { const t0 = performance.now(); (function f() { const L = window.__toegun.slice; if (!L || window.__toegun.state.ctx.over) return res(null); if (performance.now() - t0 > 8000) return res('slow'); const s = L.st(); if (s.st !== 'play') return res(null);
      const fut = d => { const k = .06; return [d.x + d.vx * k, d.y + d.vy * k + 340 * k * k]; };
      for (const d of s.docs) { if (d.mine !== want || Math.abs(d.vy) > 230) continue; const [x, y] = fut(d); if (y < 110 || y > 430 || x < 100 || x > 752) continue;
        const bad = s.docs.some(o => o !== d && o.mine !== want && (() => { const [ox, oy] = fut(o); return Math.abs(oy - y) < 95 && ox > x - 160 && ox < x + 160; })()); if (!bad) return res([x, y]); }
      requestAnimationFrame(f); })(); }), want);
  const swipe = async (P, x, y) => { await page.mouse.move(...P([x - 70, y])); await page.mouse.down(); for (let k = 1; k <= 7; k++) await page.mouse.move(...P([x - 70 + k * 20, y])); await page.mouse.up(); };
  const r = { maps: [] };
  for (let m = 0; m < 5; m++) { const P = await start({ map: m, staff: ['03', '05', '07', '09', '02'][m], seed: 31 + m * 5 }); let sw = 0, shot = 0;
    for (let i = 0; i < 30; i++) { const p = await pickT(false); if (!p || p === 'slow') break; await swipe(P, p[0], p[1]); sw++; if (!shot && m === 0) { const s = await page.evaluate(() => window.__toegun.slice && window.__toegun.slice.st().n); if (s >= 3) { shot = 1; await grab('sl_mid'); } } }
    await page.waitForTimeout(300); if (m === 2) await grab('sl_won'); await page.waitForTimeout(1200);
    r.maps.push({ m, swipes: sw, last: await page.evaluate(() => window.__sliceLast), why: await page.evaluate(() => window.__why) }); }
  /* 초록 연차신청서 긋기 → 실패 */
  { const P = await start({ map: 1, staff: '06', seed: 77 }); const p = await pickT(true); if (p && p !== 'slow') { await swipe(P, p[0], p[1]); await page.waitForTimeout(150); await grab('sl_bad'); }
    await page.waitForFunction(() => window.__why, null, { timeout: 5000 }).catch(() => {}); r.mine = { p, why: await page.evaluate(() => window.__why), last: await page.evaluate(() => window.__sliceLast) }; }
  /* 누른 채 가만히(3px 미만 움직임)면 파쇄 안 됨 */
  { const P = await start({ map: 3, staff: '04', seed: 12 }); const p = await pickT(false); await page.mouse.move(...P(p)); await page.mouse.down(); await page.mouse.move(...P([p[0] + 1, p[1] + 1])); await page.mouse.up(); r.still = await page.evaluate(() => window.__toegun.slice.st().n); }
  /* 프레임 */
  { await start({ map: 2, staff: '08', seed: 5 }); await page.waitForTimeout(1500);
    r.frames = await page.evaluate(() => new Promise(res => { const a = []; let l = performance.now(), n = 0; (function f() { const t = performance.now(); a.push(t - l); l = t; if (++n < 150) requestAnimationFrame(f); else { a.sort((p, q) => p - q); res({ p50: +a[75].toFixed(1), p95: +a[142].toFixed(1) }); } })(); })); }
  await page.evaluate(() => window.__toegun.end && window.__toegun.end());
  r.errs = errs; return r;
}
