// 칼퇴 타이밍 v9.0 점검: 페이지에 무대 크기로 보이는지, 5곳 정각 성공, 일찍 · 늦게 · 안 누름 실패 문구, 보통 마지막 1초 절전, 완화(0.62 · 절전 없음), 실제 Space · 버튼 · 화면 클릭, 사람 흉내(초침 보고 누름) 오차, 프레임, 그림
import fs from 'node:fs';
const OUT = 'C:/Users/sms93/AppData/Local/Temp/claude/s/910877069862/scratchpad/v61/shots/';
export default async function run(page) {
  const errs = []; page.on('pageerror', e => errs.push(String(e)));
  await page.setViewportSize({ width: 1280, height: 860 });
  await page.waitForFunction(() => window.__toegun && window.__toegun.play, null, { timeout: 900000 });
  const r = { maps: [] };
  // at: 이 시각(6시 기준 초)에 Space(합성) — null이면 안 누름
  const start = async (o, at) => { await page.evaluate(([o, at]) => { const T = window.__toegun; T.end && T.end(); window.__clockLast = null; window.__clockTest = o; T.play('clock'); T.state.practice = true;
      const tok = window.__botTok = {}, t0 = performance.now();
      if (at != null) (function f() { if (window.__botTok !== tok) return; const K = window.__toegun.clock; if (!K) { if (performance.now() - t0 < 30000 && !window.__clockLast) requestAnimationFrame(f); return; }
        const s = K.st(); if (s.st !== 'play') return; if (s.t >= at) { window.dispatchEvent(new KeyboardEvent('keydown', { code: 'Space', key: ' ', bubbles: true, cancelable: true })); return; } requestAnimationFrame(f); })(); }, [o, at]);
    await page.waitForFunction(() => window.__toegun.clock && window.__toegun.state.ctx && window.__toegun.state.ctx.started, null, { timeout: 20000 });
    await page.evaluate(() => { const c = window.__toegun.state.ctx, f0 = c.fail; window.__why = null; c.fail = function (w) { window.__why = w || 'timeup'; return f0.apply(this, arguments); }; }); };
  const ST = () => page.evaluate(() => window.__toegun.clock ? window.__toegun.clock.st() : null);
  const waitEnd = () => page.waitForFunction(() => window.__clockLast, null, { timeout: 40000 }).catch(() => {});
  const last = async () => ({ last: await page.evaluate(() => window.__clockLast), why: await page.evaluate(() => window.__why) });
  const waitT = v => page.waitForFunction(v => { const K = window.__toegun.clock; return !K || K.st().t >= v || K.st().st !== 'play'; }, v, { timeout: 20000, polling: 'raf' });
  const shot = async n => { const b = await page.evaluate(() => { const q = document.querySelector('.ktm').getBoundingClientRect(); return { x: q.left, y: q.top, width: q.width, height: q.height }; }); await page.screenshot({ path: OUT + n + '.png', clip: b }); };
  const MAPS = ['sunset', 'rain', 'close', 'friday', 'snow'], STAFF = ['03', '05', '07', '09', '02'];
  // 1) 5곳: 정각(+0.02) 성공 · 장면 그림(시작 · 절전) · 성공 그림
  for (let m = 0; m < 5; m++) { await start({ map: MAPS[m], seed: 3 + m, staff: STAFF[m], lead: 4.2 }, .02);
    if (m === 0) r.page = await page.evaluate(() => { const a = document.querySelector('.ktm').getBoundingClientRect(), b = document.querySelector('.ktm-cv').getBoundingClientRect(); return { stage: [Math.round(a.width), Math.round(a.height)], cv: [Math.round(b.width), Math.round(b.height)] }; });
    await waitT(-2.6); await shot('k_' + MAPS[m]); if (m === 0) { await waitT(-.7); r.sleep = await ST(); await shot('k_sleep'); }
    await page.waitForFunction(() => { const K = window.__toegun.clock; return !K || K.st().st !== 'play'; }, null, { timeout: 20000 }); await page.waitForTimeout(650); if (m === 0 || m === 3) await shot('k_won_' + MAPS[m]);
    await waitEnd(); r.maps.push({ m: MAPS[m], ...(await last()) }); }
  // 2) 일찍(-1.0) · 늦게(+0.47) · 안 누름
  await start({ map: 'rain', seed: 21, staff: '04', lead: 3.6 }, -1.0); await page.waitForFunction(() => { const K = window.__toegun.clock; return !K || K.st().st !== 'play'; }, null, { timeout: 20000 }); await page.waitForTimeout(450); await shot('k_early'); await waitEnd(); r.early = await last();
  await start({ map: 'close', seed: 22, staff: '06', lead: 3.6 }, .47); await page.waitForFunction(() => { const K = window.__toegun.clock; return !K || K.st().st !== 'play'; }, null, { timeout: 20000 }); await page.waitForTimeout(450); await shot('k_late'); await waitEnd(); r.late = await last();
  await start({ map: 'snow', seed: 23, staff: '08', lead: 3.4 }, null); await waitEnd(); r.none = await last();
  // 3) 실제 Space · 실제 버튼 · 실제 화면 클릭(0.15초 전 기준으로 누름)
  await start({ map: 'friday', seed: 24, staff: '10', lead: 3.5 }, null); await waitT(-.12); await page.keyboard.press('Space'); await waitEnd(); r.realSpace = await last();
  await start({ map: 'sunset', seed: 25, staff: '02', lead: 3.5 }, null); { const b = await page.evaluate(() => { const q = document.querySelector('.ktm-btn').getBoundingClientRect(); return [q.left + q.width / 2, q.top + q.height / 2]; }); await waitT(-.12); await page.mouse.click(b[0], b[1]); } await waitEnd(); r.realBtn = await last();
  await start({ map: 'rain', seed: 26, staff: '05', lead: 3.5 }, null); { const b = await page.evaluate(() => { const q = document.querySelector('.ktm-cv').getBoundingClientRect(); return [q.left + q.width * .3, q.top + q.height * .4]; }); await waitT(-.12); await page.mouse.click(b[0], b[1]); } await waitEnd(); r.realCanvas = await last();
  // 4) 완화: 범위 0.62 · 절전 없음 · +0.56 성공
  await page.evaluate(() => { window.__toegun.end && window.__toegun.end(); document.querySelector('#b-relax').click(); });
  await start({ map: 'snow', seed: 27, staff: '07', lead: 3.5 }, .56); await waitT(-.6); r.relaxSt = await ST(); await waitEnd(); r.relax = await last();
  await page.evaluate(() => { window.__toegun.end && window.__toegun.end(); document.querySelector('#b-relax').click(); });
  // 5) 프레임
  await start({ map: 'friday', seed: 28, staff: '03', lead: 4.8 }, null);
  r.frames = await page.evaluate(() => new Promise(res => { const a = []; let last = performance.now(), k = 0; (function f() { const t = performance.now(); a.push(t - last); last = t; if (++k < 200) requestAnimationFrame(f); else { const s = a.slice(5).sort((p, q) => p - q); res({ p50: +s[s.length >> 1].toFixed(1), p95: +s[Math.floor(s.length * .95)].toFixed(1) }); } })(); }));
  await waitEnd(); await page.evaluate(() => window.__toegun.end && window.__toegun.end());
  const FR = () => page.evaluate(() => new Promise(res => { const a = []; let last = performance.now(), k = 0; (function f() { const t = performance.now(); a.push(t - last); last = t; if (++k < 200) requestAnimationFrame(f); else { const s = a.slice(5).sort((p, q) => p - q); res({ p50: +s[s.length >> 1].toFixed(1), p95: +s[Math.floor(s.length * .95)].toFixed(1) }); } })(); }));
  r.cmp = [];
  for (let k = 0; k < 2; k++) { await page.evaluate(() => { const T = window.__toegun; T.end && T.end(); window.__moleTest = { map: 'night', seed: 5 }; T.play('mole'); T.state.practice = true; }); await page.waitForFunction(() => window.__toegun.state.ctx && window.__toegun.state.ctx.started, null, { timeout: 20000 }); const fm = await FR();
    await start({ map: 'friday', seed: 28, staff: '03', lead: 4.8 }, null); const fk = await FR(); r.cmp.push({ mole: fm, clock: fk }); }
  await page.evaluate(() => window.__toegun.end && window.__toegun.end());
  r.errs = errs; return r;
}
