// 야간 경비 피하기 v6.5 브라우저 종합 점검
// 맵 10 자동 탈출(판정 켠 채) · 빛 실패 · 몸 실패 · 키보드 · WASD · 포커스 이탈 · 마우스 누르기 · 터치 방향 버튼 · 벽 충돌 · 시간 초과 · 완화 · 느린 프레임 · 소품 시트
const Q = process.env.QA || 'C:/Users/sms93/AppData/Local/Temp/claude/s/910877069862/scratchpad/v48/qa_';
const ONLY = process.env.ONLY || '';
const W = (p, f, a, t) => p.waitForFunction(f, a, { timeout: t || 9000, polling: 'raf' }).then(() => true).catch(() => false);
export default async function run(page) {
  await page.setViewportSize({ width: 1280, height: 800 });
  const errs = []; page.on('pageerror', e => errs.push(String(e).slice(0, 300))); page.on('console', m => { if (m.type() === 'error') errs.push(m.text().slice(0, 300)); });
  await W(page, () => window.__toegun, null, 40000);
  const cdp = await page.context().newCDPSession(page);
  const shot = async n => { const el = await page.$('.sl-root'); if (el) await el.screenshot({ path: Q + n + '.png' }); };
  const info = () => page.evaluate(() => { const s = window.__toegun.stealth; if (!s) return null; const x = s.info(); x.frames = x.frames.length; return x; });
  const start = async t => { await page.evaluate(t => { window.__stealthTest = t; window.__toegun.play('stealth'); }, t); return W(page, () => window.__toegun.stealth && window.__toegun.stealth.info().tG > .05, null, 20000); };
  const endWait = (t) => W(page, () => !window.__toegun.stealth, null, t || 90000);
  const resultText = () => page.evaluate(() => { const m = document.body.innerText.match(/[^\n]*(손전등에 딱 걸렸|부딪혔습니다|시간 초과|시간이 다 됐|퇴근 성공)[^\n]*/); return m ? m[0].slice(0, 90) : ''; });
  const hold = (code, ms) => page.evaluate(([code, ms]) => new Promise(res => { window.dispatchEvent(new KeyboardEvent('keydown', { code, bubbles: true })); setTimeout(() => { window.dispatchEvent(new KeyboardEvent('keyup', { code, bubbles: true })); res(); }, ms); }), [code, ms]);
  const pos = () => page.evaluate(() => { const i = window.__toegun.stealth.info(); return [i.px, i.py, i.tG]; });
  const out = { auto: [], errs };
  const want = k => !ONLY || ONLY.split(',').includes(k);

  /* A) 맵 10종: 검증 경로를 따라가는 자동 이동(판정은 그대로) → 모두 탈출해야 함 */
  if (want('auto')) for (const sd of (process.env.SEEDS || '300').split(',').map(Number)) for (let mi = 0; mi < 10; mi++) {
    const ok = await start({ map: mi, seed: sd + mi * 7, auto: true });
    const i0 = await info(); const r = { map: i0 && i0.map, ok, auto: i0 && i0.auto, bestT: i0 && i0.bestT, maxT: i0 && +i0.maxT.toFixed(2), budget: i0 && +i0.budget.toFixed(1), char: i0 && i0.charName, exit: i0 && i0.exitWord, guards: i0 && i0.guards.map(g => `${g.patName}/${g.design}/${g.rotName}`) };
    if ((mi === 0 || mi === 4) && sd === 300) { await page.waitForTimeout(2600); await shot('play_' + i0.map); }
    const fin = await W(page, () => { const s = window.__toegun.stealth; return !s || s.info().ended; }, null, 40000);
    const i1 = await info(); r.result = i1 ? i1.result : '(끝남)'; r.tEnd = i1 ? +i1.tG.toFixed(2) : null; r.fin = fin;
    if ((mi === 0 || mi === 7) && sd === 300) { await page.waitForTimeout(1500); await shot('win_' + r.map); }
    await endWait(); await page.waitForTimeout(250); r.cov = await page.evaluate(() => window.__stealthCov.results.slice(-1)[0]); out.auto.push(r);
  }

  /* B) 빛에 들어가면 즉시 실패 */
  if (want('fail')) { await start({ map: 1, seed: 77 }); await page.waitForTimeout(900);
    const r = await page.evaluate(() => { const s = window.__toegun.stealth, i = s.info(); for (const C of i.cones) { const k = Math.floor(C.pts.length / 2), p = C.pts[k], d = Math.hypot(p[0] - C.ox, p[1] - C.oy); if (d > 60) { const x = C.ox + (p[0] - C.ox) * .55, y = C.oy + (p[1] - C.oy) * .55; const before = s.hitAt(x, y); s.teleport(x, y); return { x, y, before }; } } return null; });
    await page.waitForTimeout(120); const a = await info(); r.state = a && a.state; r.result = a && a.result; await page.waitForTimeout(260); await shot('fail_light');
    await endWait(); await page.waitForTimeout(500); r.text = await resultText(); out.failLight = r; }
  /* C) 경비원 몸에 닿으면 실패 */
  if (want('touch')) { await start({ map: 7, seed: 21 }); await page.waitForTimeout(600);
    const r = await page.evaluate(() => { const s = window.__toegun.stealth, i = s.info(), g = i.guards[0]; const x = g.x - Math.cos(g.a) * 10, y = g.y - Math.sin(g.a) * 10; s.teleport(x, y); return { x, y }; });
    await page.waitForTimeout(150); const a = await info(); r.result = a && a.result; await page.waitForTimeout(300); await shot('fail_touch'); await endWait(); await page.waitForTimeout(500); r.text = await resultText(); out.failTouch = r; }

  /* D) 키보드 · WASD · 포커스 이탈 · 벽 충돌 */
  if (want('keys')) { await start({ map: 0, seed: 5, god: true });
    const p0 = await pos(); await hold('ArrowUp', 400); const p1 = await pos(); await hold('KeyD', 400); const p2 = await pos();
    await page.evaluate(() => { window.dispatchEvent(new KeyboardEvent('keydown', { code: 'ArrowRight' })); }); await page.waitForTimeout(150);
    await page.evaluate(() => window.dispatchEvent(new Event('blur'))); const p3 = await pos(); await page.waitForTimeout(350); const p4 = await pos();
    await page.evaluate(() => window.__toegun.stealth.teleport(40, 200)); await hold('ArrowLeft', 500); const p5 = await pos();
    out.keys = { up: +(p0[1] - p1[1]).toFixed(1), right: +(p2[0] - p1[0]).toFixed(1), speedUp: +((p0[1] - p1[1]) / (p1[2] - p0[2])).toFixed(1), afterBlurMoved: +(p4[0] - p3[0]).toFixed(2), wallX: +p5[0].toFixed(1) };
    /* E) 마우스로 가려는 곳 누르기 */
    const b = await (await page.$('.sl-cv')).boundingBox(), sc = b.width / 852, me = await pos();
    const tx = b.x + (18 + me[0] + 160) * sc, ty = b.y + (106 + me[1] - 10) * sc; await page.mouse.move(tx, ty); await page.mouse.down(); await page.waitForTimeout(500); await page.mouse.up(); const m1 = await pos(); out.mouse = { dx: +(m1[0] - me[0]).toFixed(1), dy: +(m1[1] - me[1]).toFixed(1) };
    /* F) 터치 방향 버튼(터치하면 버튼이 나타남) */
    const cx = b.x + 400 * sc, cy = b.y + 300 * sc; await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: cx, y: cy }] }); await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    await page.waitForTimeout(100); const padOn = await page.evaluate(() => document.querySelector('.sl-pad').classList.contains('sl-on'));
    await page.evaluate(() => window.__toegun.stealth.teleport(400, 200)); const t0 = await pos(); const rb = await (await page.$('.sl-pb.sl-d')).boundingBox();
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: rb.x + rb.width / 2, y: rb.y + rb.height / 2 }] }); await page.waitForTimeout(450); await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    await page.waitForTimeout(80); const t1 = await pos(); await page.waitForTimeout(250); const t2 = await pos(); await shot('touch_pad');
    out.touch = { padOn, down: +(t1[1] - t0[1]).toFixed(1), afterRelease: +(t2[1] - t1[1]).toFixed(2) };
    /* J) 느린 프레임(CPU 6배 느리게)에서도 같은 속도 */
    const spd = () => page.evaluate(() => new Promise(res => { const s = window.__toegun.stealth; s.teleport(60, 210); const a = s.info(); window.dispatchEvent(new KeyboardEvent('keydown', { code: 'ArrowRight' }));
      setTimeout(() => { const b = s.info(); window.dispatchEvent(new KeyboardEvent('keyup', { code: 'ArrowRight' })); res([a.px, b.px, a.tG, b.tG]); }, 600); }));
    const N = await spd(); await cdp.send('Emulation.setCPUThrottlingRate', { rate: 6 }); const S = await spd(); await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 });
    const n0 = [N[0], 0, N[2]], n1 = [N[1], 0, N[3]], s0 = [S[0], 0, S[2]], s1 = [S[1], 0, S[3]];
    const fr = await page.evaluate(() => { const f = window.__toegun.stealth.info().frames.slice(-40); f.sort((a, b) => a - b); return f[Math.floor(f.length / 2)]; });
    out.fps = { normal: +((n1[0] - n0[0]) / (n1[2] - n0[2])).toFixed(1), slow: +((s1[0] - s0[0]) / (s1[2] - s0[2])).toFixed(1), slowFrameMs: +fr.toFixed(1) };
    /* 대각선 4방향 */
    for (const [a, b] of [['ArrowDown', 'ArrowRight'], ['ArrowDown', 'ArrowLeft'], ['ArrowUp', 'ArrowRight'], ['ArrowUp', 'ArrowLeft']]) { await page.evaluate(() => window.__toegun.stealth.teleport(60, 210));
      await page.evaluate(([a, b]) => new Promise(res => { window.dispatchEvent(new KeyboardEvent('keydown', { code: a })); window.dispatchEvent(new KeyboardEvent('keydown', { code: b })); setTimeout(() => { window.dispatchEvent(new KeyboardEvent('keyup', { code: a })); window.dispatchEvent(new KeyboardEvent('keyup', { code: b })); res(); }, 250); }), [a, b]); }
    /* 남은 4초: 급한 발걸음 */
    await W(page, () => { const s = window.__toegun.stealth; return !s || s.info().tG > 0 && document.querySelector('.sl-root') && (window.__slRem = 1); }, null, 1000);
    await page.waitForFunction(() => { const s = window.__toegun.stealth; if (!s) return true; const st = window.__toegun; return false; }, null, { timeout: 10 }).catch(() => {});
    /* H) 시간 초과(무적 · 가만히) */
    await page.evaluate(() => window.__toegun.stealth.teleport(60, 210));
    await W(page, () => { const t = document.querySelector('#clock'); const s = window.__toegun.stealth; return !s || s.info().remain < 4.5; }, null, 70000);
    await hold('ArrowRight', 700);
    const tq = await W(page, () => !window.__toegun.stealth, null, 70000); await page.waitForTimeout(500); out.timeout = { ended: tq, cov: await page.evaluate(() => window.__stealthCov.results.slice(-1)[0]), text: await resultText() }; }

  /* I) 완화(편하게) 모드 */
  if (want('relax')) { await page.evaluate(() => { const b = document.querySelector('#b-relax'); if (b && b.getAttribute('aria-pressed') !== 'true') b.click(); });
    await start({ map: 2, seed: 9, god: true }); const i = await info(); out.relax = { diff: i.diff, budget: +i.budget.toFixed(1), maxT: +i.maxT.toFixed(1), tries: i.tries };
    await page.evaluate(() => { const s = window.__toegun.stealth, i = s.info(); s.teleport((i.inner[0]) * 24 + 12, i.inner[1] * 24 + 6); }); await endWait(20000);
    await page.evaluate(() => { const b = document.querySelector('#b-relax'); if (b && b.getAttribute('aria-pressed') === 'true') b.click(); }); await page.waitForTimeout(400); }

  /* L) 동작 시트 */
  if (want('sheet')) { await start({ map: 0, seed: 2, god: true, sheet: 'anims', char: 8 }); await page.waitForTimeout(500); const el = await page.$('.sl-sheet'); if (el) await el.screenshot({ path: Q + 'anims_sheet.png' });
    await page.evaluate(() => { const s = window.__toegun.stealth, i = s.info(); s.teleport((i.inner[0]) * 24 + 12, i.inner[1] * 24 + 6); }); await endWait(20000); await page.waitForTimeout(300); }
  /* K) 소품 시트 */
  if (want('sheet')) { await start({ map: 3, seed: 1, god: true, sheet: 'props' }); await page.waitForTimeout(400); const el = await page.$('.sl-sheet'); if (el) await el.screenshot({ path: Q + 'props_sheet.png' });
    await page.evaluate(() => { const s = window.__toegun.stealth, i = s.info(); s.teleport((i.inner[0]) * 24 + 12, i.inner[1] * 24 + 6); }); await endWait(20000); await page.waitForTimeout(300); }

  out.cov = await page.evaluate(() => { const c = window.__stealthCov; if (!c) return null; return { maps: c.maps.length, patrols: c.patrols.length, rots: c.rots.length, designs: c.designs.length, gStates: c.gStates, gAnims: c.gAnims.length, gAnimList: c.gAnims, pAnims: c.pAnims.length, pAnimList: c.pAnims, env: c.env.length, envList: c.env, props: c.props.length, snd: Object.keys(c.snd).length, sndList: c.snd, amb: c.amb, doors: c.doors, layers: c.layers, states: c.states, chars: c.chars, results: c.results }; });
  return out;
}
