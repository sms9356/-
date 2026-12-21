// 줄다리기 v9.2 점검: 무대 크기, 5곳 연타 봇(초당 9) 성공, 안 누름 실패 문구, 연타 속도별 결과(보통 · 완화), 키 누르고 있기(자동 반복) 안 셈, '흡…' 예고 뒤 힘주기, 힘주기 간격, 실제 Space · 클릭, 프레임, 그림
const OUT = 'C:/Users/sms93/AppData/Local/Temp/claude/s/910877069862/scratchpad/v61/shots/';
export default async function run(page) {
  const errs = []; page.on('pageerror', e => errs.push(String(e)));
  await page.setViewportSize({ width: 1280, height: 860 });
  await page.waitForFunction(() => window.__toegun && window.__toegun.play, null, { timeout: 900000 });
  const r = { maps: [] };
  // rate: 초당 연타(합성 Space) · 0이면 안 누름
  const start = async (o, rate) => { await page.evaluate(([o, rate]) => { const T = window.__toegun; T.end && T.end(); window.__tugLast = null; window.__tugTest = o; T.play('tug'); T.state.practice = true;
      const tok = window.__botTok = {}; let acc = 0, last = null, warnSeen = [];
      window.__warnLog = warnSeen;
      (function f(now) { if (window.__botTok !== tok) return; const K = window.__toegun.tug; if (!K) { if (!window.__tugLast) requestAnimationFrame(f); return; } const s = K.st(); if (s.st !== 'play') return;
        if (s.warn) warnSeen.push({ t: s.t, nextB: s.nextB });
        if (last != null && rate) { acc += (now - last) / 1000 * rate; while (acc >= 1) { acc -= 1; window.dispatchEvent(new KeyboardEvent('keydown', { code: 'Space', key: ' ', bubbles: true, cancelable: true })); } } last = now; requestAnimationFrame(f); })(performance.now()); }, [o, rate]);
    await page.waitForFunction(() => window.__toegun.tug && window.__toegun.state.ctx && window.__toegun.state.ctx.started, null, { timeout: 20000 });
    await page.evaluate(() => { const c = window.__toegun.state.ctx, f0 = c.fail; window.__why = null; c.fail = function (w) { window.__why = w || 'timeup'; return f0.apply(this, arguments); }; }); };
  const ST = () => page.evaluate(() => window.__toegun.tug ? window.__toegun.tug.st() : null);
  const waitEnd = () => page.waitForFunction(() => window.__tugLast, null, { timeout: 40000 }).catch(() => {});
  const last = async () => ({ last: await page.evaluate(() => window.__tugLast), why: await page.evaluate(() => window.__why) });
  const waitOver = () => page.waitForFunction(() => { const K = window.__toegun.tug; return !K || K.st().st !== 'play'; }, null, { timeout: 30000 });
  const shot = async n => { const b = await page.evaluate(() => { const q = document.querySelector('.tgw').getBoundingClientRect(); return { x: q.left, y: q.top, width: q.width, height: q.height }; }); await page.screenshot({ path: OUT + n + '.png', clip: b }); };
  const MAPS = ['sand', 'river', 'gym', 'beach', 'snow'], STAFF = ['02', '04', '06', '08', '10'];
  for (let m = 0; m < 5; m++) { await start({ map: MAPS[m], seed: 3 + m, staff: STAFF[m] }, 9);
    if (m === 0) r.page = await page.evaluate(() => { const a = document.querySelector('.tgw').getBoundingClientRect(), b = document.querySelector('.tgw-cv').getBoundingClientRect(); return { stage: [Math.round(a.width), Math.round(a.height)], cv: [Math.round(b.width), Math.round(b.height)] }; });
    await page.waitForFunction(() => { const K = window.__toegun.tug; return !K || K.st().burst > .3 || K.st().st !== 'play'; }, null, { timeout: 10000, polling: 'raf' }).catch(() => {}); await shot('g_' + MAPS[m]);
    if (m === 0) { await page.waitForFunction(() => { const K = window.__toegun.tug; return !K || K.st().warn || K.st().st !== 'play'; }, null, { timeout: 10000, polling: 'raf' }).catch(() => {}); await shot('g_warn'); }
    await waitOver(); await page.waitForTimeout(600); if (m === 0 || m === 4) await shot('g_won_' + MAPS[m]);
    await waitEnd(); const L = await last(); r.maps.push({ m: MAPS[m], st: L.last && L.last.st, t: L.last && L.last.t, taps: L.last && L.last.taps, why: L.why }); }
  await start({ map: 'river', seed: 21, staff: '03' }, 0); await waitOver(); await page.waitForTimeout(500); await shot('g_fail'); await waitEnd(); r.none = await last();
  // 연타 속도별(시드 3개씩)
  r.rates = [];
  for (const rate of [5, 6, 7, 8]) { const row = { rate, res: [] }; for (const sd of [31, 32, 33]) { await start({ map: 'sand', seed: sd, staff: '05' }, rate); await waitEnd(); const L = await last(); row.res.push(L.last ? `${L.last.st}@${L.last.t}` : L.why); } r.rates.push(row); }
  // 예고 · 간격(보통): 힘주기 시작 시각들, 예고가 보인 프레임의 nextB 최댓값
  await start({ map: 'gym', seed: 41, staff: '07' }, 7.5); await waitEnd(); { const L = await last(); r.burstTimes = L.last && L.last.bursts; r.warnMaxNextB = await page.evaluate(() => Math.max(...window.__warnLog.map(w => w.nextB))); r.warnCount = await page.evaluate(() => window.__warnLog.length); }
  // 자동 반복은 안 셈
  await start({ map: 'beach', seed: 42, staff: '09' }, 0); r.repeat = await page.evaluate(async () => { for (let i = 0; i < 30; i++) window.dispatchEvent(new KeyboardEvent('keydown', { code: 'Space', key: ' ', repeat: true, bubbles: true, cancelable: true })); await new Promise(q => setTimeout(q, 50)); return window.__toegun.tug.st().taps; });
  await waitEnd();
  // 실제 Space · 실제 클릭(초당 약 9)
  const real = async (kind, o) => { await start(o, 0); const b = await page.evaluate(() => { const q = document.querySelector('.tgw-cv').getBoundingClientRect(); return [q.left + q.width * .5, q.top + q.height * .6]; });
    for (let k = 0; k < 200; k++) { const s = await ST(); if (!s || s.st !== 'play') break; if (kind === 'key') await page.keyboard.press('Space'); else await page.mouse.click(b[0], b[1]); await page.waitForTimeout(80); }
    await waitEnd(); return last(); };
  r.realSpace = await real('key', { map: 'snow', seed: 24, staff: '02' });
  r.realClick = await real('mouse', { map: 'sand', seed: 25, staff: '06' });
  // 완화: 5 · 6
  await page.evaluate(() => { window.__toegun.end && window.__toegun.end(); document.querySelector('#b-relax').click(); });
  r.relax = []; for (const rate of [5, 6]) { await start({ map: 'river', seed: 26, staff: '04' }, rate); await waitEnd(); const L = await last(); r.relax.push({ rate, st: L.last.st, t: L.last.t, relax: L.last.relax }); }
  await page.evaluate(() => { window.__toegun.end && window.__toegun.end(); document.querySelector('#b-relax').click(); });
  const FR = () => page.evaluate(() => new Promise(res => { const a = []; let last = performance.now(), k = 0; (function f() { const t = performance.now(); a.push(t - last); last = t; if (++k < 200) requestAnimationFrame(f); else { const s = a.slice(5).sort((p, q) => p - q); res({ p50: +s[s.length >> 1].toFixed(1), p95: +s[Math.floor(s.length * .95)].toFixed(1) }); } })(); }));
  await start({ map: 'snow', seed: 28, staff: '03' }, 6.5); r.frames = await FR(); await waitEnd();
  await page.evaluate(() => { const T = window.__toegun; T.end && T.end(); window.__moleTest = { map: 'night', seed: 5 }; T.play('mole'); T.state.practice = true; }); await page.waitForFunction(() => window.__toegun.state.ctx && window.__toegun.state.ctx.started, null, { timeout: 20000 }); r.moleFrames = await FR();
  await page.evaluate(() => window.__toegun.end && window.__toegun.end());
  r.errs = errs; return r;
}
