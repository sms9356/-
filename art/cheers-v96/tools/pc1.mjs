// 건배 타이밍 v9.6 점검: 무대 크기, 5곳 '건배!' 뒤 0.2초 봇 성공, 너무 빨리(헛말 중) · 낚시 말에 반응 → 먼저 실패 문구, 늦게(0.7초) → 늦음 실패 문구, 0.55초 성공 · 0.65초 실패(창 0.6), 완화 0.8초 성공 · 낚시 없음, 실제 Space · 실제 클릭, 자동 반복, 그림, 프레임
const OUT = 'C:/Users/sms93/AppData/Local/Temp/claude/s/910877069862/scratchpad/v61/shots/';
export default async function run(page) {
  const errs = []; page.on('pageerror', e => errs.push(String(e)));
  await page.setViewportSize({ width: 1280, height: 860 });
  await page.waitForFunction(() => window.__toegun && window.__toegun.play, null, { timeout: 900000 });
  const r = { maps: [] };
  // mode: {after: 초}('건배!' 뒤 기다렸다 누름) · 'trick'(낚시 말이 뜨면 누름) · 'early'(첫 헛말에 누름) · null
  const start = async (o, mode) => { await page.evaluate(([o, mode]) => { const T = window.__toegun; T.end && T.end(); window.__cheersLast = null; window.__cheersTest = o; T.play('cheers'); T.state.practice = true;
      const tok = window.__botTok = {}, hit = () => document.querySelector('.chs').dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true }));
      if (mode) (function f() { if (window.__botTok !== tok) return; const K = window.__toegun.cheers; if (!K) { if (!window.__cheersLast) requestAnimationFrame(f); return; } const s = K.st(); if (s.st !== 'play') return;
        if (mode === 'early' && s.word) { hit(); return; } if (mode === 'trick' && s.word && s.word.startsWith('건배') && !s.go) { hit(); return; } if (mode.after != null && s.go && s.sinceGo >= mode.after) { hit(); return; } requestAnimationFrame(f); })(); }, [o, mode]);
    await page.waitForFunction(() => window.__toegun.cheers && window.__toegun.state.ctx && window.__toegun.state.ctx.started, null, { timeout: 20000 });
    await page.evaluate(() => { const c = window.__toegun.state.ctx, f0 = c.fail; window.__why = null; c.fail = function (w) { window.__why = w || 'timeup'; return f0.apply(this, arguments); }; }); };
  const ST = () => page.evaluate(() => window.__toegun.cheers ? window.__toegun.cheers.st() : null);
  const waitEnd = () => page.waitForFunction(() => window.__cheersLast, null, { timeout: 40000 }).catch(() => {});
  const last = async () => { const L = await page.evaluate(() => window.__cheersLast); return { st: L && L.st, rt: L && L.rt, words: L && L.words, trick: L && L.trick, t: L && L.t, why: await page.evaluate(() => window.__why) }; };
  const waitOver = () => page.waitForFunction(() => { const K = window.__toegun.cheers; return !K || K.st().st !== 'play'; }, null, { timeout: 30000, polling: 'raf' });
  const shot = async n => { const b = await page.evaluate(() => { const e = document.querySelector('.chs'); if (!e) return null; const q = e.getBoundingClientRect(); return { x: q.left, y: q.top, width: q.width, height: q.height }; }); if (b && b.width) await page.screenshot({ path: OUT + n + '.png', clip: b }); else (r.noshot = r.noshot || []).push(n); };
  const MAPS = ['pork', 'chicken', 'sashimi', 'rooftop', 'gala'], STAFF = ['02', '04', '06', '08', '10'];
  for (let m = 0; m < 5; m++) { await start({ map: MAPS[m], seed: 3 + m, staff: STAFF[m], trick: m === 1 }, { after: .2 });
    if (m === 0) r.page = await page.evaluate(() => { const a = document.querySelector('.chs').getBoundingClientRect(), b = document.querySelector('.chs-cv').getBoundingClientRect(); return { stage: [Math.round(a.width), Math.round(a.height)], cv: [Math.round(b.width), Math.round(b.height)] }; });
    await page.waitForFunction(() => { const K = window.__toegun.cheers; return !K || (K.st().word && K.st().t > 1.5) || K.st().st !== 'play'; }, null, { timeout: 15000, polling: 'raf' }).catch(() => {}); await shot('c_' + MAPS[m]);
    if (m === 1) { await page.waitForFunction(() => { const K = window.__toegun.cheers; return !K || K.st().word.startsWith('건배…') || K.st().word.startsWith('건배사') || K.st().word.startsWith('건배 ') || K.st().go; }, null, { timeout: 15000, polling: 'raf' }).catch(() => {}); await page.waitForTimeout(400); await shot('c_trick'); }
    if (m === 2) { await page.waitForFunction(() => { const K = window.__toegun.cheers; return !K || K.st().go; }, null, { timeout: 15000, polling: 'raf' }).catch(() => {}); await page.waitForTimeout(90); await shot('c_go'); }
    await waitOver(); await page.waitForTimeout(450); if (m === 0 || m === 4) await shot('c_won_' + MAPS[m]);
    await waitEnd(); r.maps.push({ m: MAPS[m], ...(await last()) }); }
  await start({ map: 'pork', seed: 21, staff: '03' }, 'early'); await waitOver(); await page.waitForTimeout(450); await shot('c_early'); await waitEnd(); r.early = await last();
  await start({ map: 'chicken', seed: 22, staff: '05', trick: true }, 'trick'); await waitEnd(); r.trickHit = await last();
  await start({ map: 'sashimi', seed: 23, staff: '07' }, { after: .7 }); await waitOver(); await page.waitForTimeout(450); await shot('c_late'); await waitEnd(); r.late = await last();
  r.edge = []; for (const a of [.5, .55, .65]) { await start({ map: 'gala', seed: 24, staff: '09', trick: false }, { after: a }); await waitEnd(); const L = await last(); r.edge.push({ a, st: L.st, rt: L.rt }); }
  // 낚시 비율(보통, 시드 40개 — 시작만 보고 끝냄)
  { let n = 0; for (let sd = 100; sd < 140; sd++) { await start({ map: 'pork', seed: sd, staff: '02' }, null); const s = await ST(); if (s && s.trick) n++; } r.trickRate = n + '/40'; await page.evaluate(() => window.__toegun.end && window.__toegun.end()); }
  // 자동 반복(헛말 중 Space 누르고 있기) → 첫 번 한 번만 = 먼저 실패
  { await start({ map: 'rooftop', seed: 51, staff: '04', trick: false }, null); await page.waitForFunction(() => { const K = window.__toegun.cheers; return K && K.st().go; }, null, { timeout: 15000, polling: 'raf' }); await page.keyboard.down('Space'); for (let i = 0; i < 20; i++) await page.keyboard.down('Space'); await page.keyboard.up('Space'); await waitEnd(); r.repeat = await last(); }
  // 실제 Space · 실제 클릭
  const real = async (how, o) => { await start(o, null); const b = await page.evaluate(() => { const q = document.querySelector('.chs-cv').getBoundingClientRect(); return [q.left + q.width * .5, q.top + q.height * .6]; }); await page.mouse.move(b[0], b[1]);
    await page.waitForFunction(() => { const K = window.__toegun.cheers; return !K || K.st().go; }, null, { timeout: 15000, polling: 'raf' }); if (how === 'key') await page.keyboard.press('Space'); else { await page.mouse.down(); await page.mouse.up(); } await waitEnd(); return last(); };
  r.realKey = await real('key', { map: 'gala', seed: 61, staff: '02', trick: true }); r.realMouse = await real('mouse', { map: 'chicken', seed: 62, staff: '06' }); r.realEnter = await (async () => { await start({ map: 'pork', seed: 63, staff: '08' }, null); await page.waitForFunction(() => { const K = window.__toegun.cheers; return !K || K.st().go; }, null, { timeout: 15000, polling: 'raf' }); await page.keyboard.press('Enter'); await waitEnd(); return last(); })();
  // 완화: 0.8초에도 성공 · 낚시 없음
  await page.evaluate(() => { window.__toegun.end && window.__toegun.end(); document.querySelector('#b-relax').click(); });
  await start({ map: 'rooftop', seed: 71, staff: '05' }, { after: .8 }); await waitEnd(); r.relax = await last();
  { let n = 0; for (let sd = 100; sd < 115; sd++) { await start({ map: 'pork', seed: sd, staff: '02' }, null); const s = await ST(); if (s && s.trick) n++; } r.relaxTrick = n + '/15'; }
  await page.evaluate(() => { window.__toegun.end && window.__toegun.end(); document.querySelector('#b-relax').click(); });
  const FR = () => page.evaluate(() => new Promise(res => { const a = []; let last = performance.now(), k = 0; (function f() { const t = performance.now(); a.push(t - last); last = t; if (++k < 200) requestAnimationFrame(f); else { const s = a.slice(5).sort((p, q) => p - q); res({ p50: +s[s.length >> 1].toFixed(1), p95: +s[Math.floor(s.length * .95)].toFixed(1) }); } })(); }));
  r.frames = {}; for (const mp of ['pork', 'gala']) { await start({ map: mp, seed: 28, staff: '03', trick: true }, null); r.frames[mp] = await FR(); }
  await page.evaluate(() => { const T = window.__toegun; T.end && T.end(); window.__moleTest = { map: 'night', seed: 5 }; T.play('mole'); T.state.practice = true; }); await page.waitForFunction(() => window.__toegun.state.ctx && window.__toegun.state.ctx.started, null, { timeout: 20000 }); r.moleFrames = await FR();
  await page.evaluate(() => window.__toegun.end && window.__toegun.end());
  r.errs = errs; return r;
}
