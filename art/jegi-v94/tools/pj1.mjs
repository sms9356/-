// 워크숍 제기차기 v9.4 점검: 무대 크기, 5곳 봇 성공, 안 참 실패 문구, 너무 일찍 차기(헛발질), 늦게 차는 봇(새 힘 범위 vs 원래 범위), 낮게 받아 차기(나이스), 자동 반복 무시, 실제 Space · 실제 클릭, 완화 6회, 그림, 프레임
const OUT = 'C:/Users/sms93/AppData/Local/Temp/claude/s/910877069862/scratchpad/v61/shots/';
export default async function run(page) {
  const errs = []; page.on('pageerror', e => errs.push(String(e)));
  await page.setViewportSize({ width: 1280, height: 860 });
  await page.waitForFunction(() => window.__toegun && window.__toegun.play, null, { timeout: 900000 });
  const r = { maps: [] };
  // mode: 'aim'(칸에 들어오면 바로) · 'pf'(높이 6 이하까지 기다림) · 'early'(높이 22 이하 내려올 때 = 너무 일찍) · {lag: ms}(칸 열린 뒤 ms 늦게) · null(안 참)
  const start = async (o, mode) => { await page.evaluate(([o, mode]) => { const T = window.__toegun; T.end && T.end(); window.__jegiLast = null; window.__jegiTest = o; T.play('jegi'); T.state.practice = true;
      const tok = window.__botTok = {}; let open = 0, done = false;
      const hit = () => document.querySelector('.jge').dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true }));
      if (mode) (function f(now) { if (window.__botTok !== tok) return; const K = window.__toegun.jegi; if (!K) { if (!window.__jegiLast) requestAnimationFrame(f); return; } const s = K.st(); if (s.st !== 'play') return;
        if (s.hold > 0) { requestAnimationFrame(f); return; }
        if (s.vy > 0) { open = 0; done = false; }
        else if (!done) { if (mode === 'aim' && s.win) { hit(); done = true; } else if (mode === 'pf' && s.win && (s.hh <= 6 || s.hh + s.vy * .045 < 2)) { hit(); done = true; } else if (mode === 'early' && s.hh <= 22) { hit(); done = true; }
          else if (mode.lag != null && s.win) { if (!open) open = now; if (now - open >= mode.lag) { hit(); done = true; } } }
        requestAnimationFrame(f); })(performance.now()); }, [o, mode]);
    await page.waitForFunction(() => window.__toegun.jegi && window.__toegun.state.ctx && window.__toegun.state.ctx.started, null, { timeout: 20000 });
    await page.evaluate(() => { const c = window.__toegun.state.ctx, f0 = c.fail; window.__why = null; c.fail = function (w) { window.__why = w || 'timeup'; return f0.apply(this, arguments); }; }); };
  const ST = () => page.evaluate(() => window.__toegun.jegi ? window.__toegun.jegi.st() : null);
  const waitEnd = () => page.waitForFunction(() => window.__jegiLast, null, { timeout: 40000 }).catch(() => {});
  const last = async () => { const L = await page.evaluate(() => window.__jegiLast); return { st: L && L.st, n: L && L.n, t: L && L.t, miss: L && L.miss, pf: L && L.kicks.filter(k => k.pf).length, vys: L && L.kicks.map(k => k.vy), why: await page.evaluate(() => window.__why) }; };
  const waitOver = () => page.waitForFunction(() => { const K = window.__toegun.jegi; return !K || K.st().st !== 'play'; }, null, { timeout: 30000, polling: 'raf' });
  const shot = async n => { const b = await page.evaluate(() => { const e = document.querySelector('.jge'); if (!e) return null; const q = e.getBoundingClientRect(); return { x: q.left, y: q.top, width: q.width, height: q.height }; }); if (b && b.width) await page.screenshot({ path: OUT + n + '.png', clip: b }); else (r.noshot = r.noshot || []).push(n); };
  const MAPS = ['hanok', 'snow', 'river', 'night', 'cherry'], STAFF = ['02', '04', '06', '08', '10'];
  for (let m = 0; m < 5; m++) { await start({ map: MAPS[m], seed: 3 + m, staff: STAFF[m] }, m === 0 ? 'pf' : 'aim');
    if (m === 0) r.page = await page.evaluate(() => { const a = document.querySelector('.jge').getBoundingClientRect(), b = document.querySelector('.jge-cv').getBoundingClientRect(); return { stage: [Math.round(a.width), Math.round(a.height)], cv: [Math.round(b.width), Math.round(b.height)] }; });
    // 3번째 찬 직후(고리 · 불꽃 · 구령) 장면, 6번째 뒤(불꽃 꼬리) 장면
    await page.waitForFunction(() => { const K = window.__toegun.jegi; return !K || K.st().n >= 3 || K.st().st !== 'play'; }, null, { timeout: 15000, polling: 'raf' }).catch(() => {}); await page.waitForTimeout(60); await shot('j_' + MAPS[m]);
    if (m === 2 || m === 3) { await page.waitForFunction(() => { const K = window.__toegun.jegi; return !K || (K.st().n >= 6 && K.st().vy < 40) || K.st().st !== 'play'; }, null, { timeout: 15000, polling: 'raf' }).catch(() => {}); await shot('j_hot_' + MAPS[m]); }
    await waitOver(); await page.waitForTimeout(600); if (m === 0 || m === 4) await shot('j_won_' + MAPS[m]);
    await waitEnd(); r.maps.push({ m: MAPS[m], ...(await last()) }); }
  await start({ map: 'snow', seed: 21, staff: '03' }, null); await waitOver(); await page.waitForTimeout(350); await shot('j_fail'); await waitEnd(); r.none = await last();
  await start({ map: 'river', seed: 22, staff: '05' }, 'early'); await page.waitForFunction(() => { const K = window.__toegun.jegi; return !K || K.st().lock > .2 || K.st().st !== 'play'; }, null, { timeout: 15000, polling: 'raf' }).catch(() => {}); await page.waitForTimeout(50); await shot('j_whiff'); await waitEnd(); r.early = await last();
  // 늦게 차는 봇: 새 범위(보통) vs 원래 범위(orig) — 시드 6개씩
  r.lag = {}; for (const lag of [60, 80]) for (const orig of [false, true]) { const k = `lag${lag}-${orig ? 'orig' : 'new'}`, res = []; for (const sd of [31, 32, 33, 34, 35, 36]) { await start({ map: 'cherry', seed: sd, staff: '07', orig }, { lag }); await waitEnd(); const L = await last(); res.push(L.st === 'won' ? 'W' : L.n); } r.lag[k] = res.join(' '); }
  // 자동 반복: Space 누르고 있기 → 첫 번만
  { await start({ map: 'hanok', seed: 51, staff: '09' }, null); await page.waitForFunction(() => window.__toegun.jegi && window.__toegun.jegi.st().hold === 0, null, { timeout: 10000, polling: 'raf' });
    await page.keyboard.down('Space'); for (let i = 0; i < 30; i++) await page.keyboard.down('Space'); await page.keyboard.up('Space'); r.repeatMiss = await page.evaluate(() => window.__toegun.jegi && window.__toegun.jegi.st()); await waitEnd(); r.repeat = await last(); }
  // 실제 Space · 실제 클릭
  const real = async (how, o) => { await start(o, null); const b = await page.evaluate(() => { const q = document.querySelector('.jge-cv').getBoundingClientRect(); return [q.left + q.width * .5, q.top + q.height * .6]; }); await page.mouse.move(b[0], b[1]);
    for (let i = 0, done = false; i < 3000; i++) { const s = await ST(); if (!s || s.st !== 'play') break; if (s.vy > 0) done = false; else if (!done && s.win && s.hold === 0) { if (how === 'key') await page.keyboard.press('Space'); else { await page.mouse.down(); await page.mouse.up(); } done = true; } }
    await waitEnd(); return last(); };
  r.realKey = await real('key', { map: 'night', seed: 61, staff: '02' }); r.realMouse = await real('mouse', { map: 'cherry', seed: 62, staff: '06' });
  // 완화: 6회 · 원래 힘 범위
  await page.evaluate(() => { window.__toegun.end && window.__toegun.end(); document.querySelector('#b-relax').click(); });
  await start({ map: 'river', seed: 71, staff: '04' }, 'aim'); await waitEnd(); r.relax = await last();
  await page.evaluate(() => { window.__toegun.end && window.__toegun.end(); document.querySelector('#b-relax').click(); });
  const FR = () => page.evaluate(() => new Promise(res => { const a = []; let last = performance.now(), k = 0; (function f() { const t = performance.now(); a.push(t - last); last = t; if (++k < 200) requestAnimationFrame(f); else { const s = a.slice(5).sort((p, q) => p - q); res({ p50: +s[s.length >> 1].toFixed(1), p95: +s[Math.floor(s.length * .95)].toFixed(1) }); } })(); }));
  r.frames = {}; for (const mp of ['night', 'snow']) { await start({ map: mp, seed: 28, staff: '03' }, 'aim'); await page.waitForTimeout(400); r.frames[mp] = await FR(); await waitEnd(); }
  await page.evaluate(() => { const T = window.__toegun; T.end && T.end(); window.__moleTest = { map: 'night', seed: 5 }; T.play('mole'); T.state.practice = true; }); await page.waitForFunction(() => window.__toegun.state.ctx && window.__toegun.state.ctx.started, null, { timeout: 20000 }); r.moleFrames = await FR();
  await page.evaluate(() => window.__toegun.end && window.__toegun.end());
  r.errs = errs; return r;
}
