// 다트 v6.3 브라우저 종합 점검: 맵 5 · 실제 입력 4종(키·마우스·터치·버튼) · 완화 · 반복 입력 무시 · 평면 대체 · 시트 · 커버리지
// 조준점이 원하는 구간 안쪽(경계에서 여유)에 있을 때 바로 실제 입력을 보낸다 — 게임 쪽 좌표는 건드리지 않는다.
const Q = process.env.QA || 'C:/Users/sms93/AppData/Local/Temp/claude/s/910877069862/scratchpad/v46/qa3_';
const SH = process.env.SHEETS || '';
const W = (p, f, a, t) => p.waitForFunction(f, a, { timeout: t || 9000, polling: 'raf' }).then(() => true).catch(() => false);
export default async function run(page) {
  await page.setViewportSize({ width: 1280, height: 800 });
  const errs = []; page.on('pageerror', e => errs.push(String(e).slice(0, 300))); page.on('console', m => { if (m.type() === 'error') errs.push(m.text().slice(0, 300)); });
  await W(page, () => window.__toegun, null, 40000);
  const cdp = await page.context().newCDPSession(page);
  const shot = async n => { const el = await page.$('.dw-root'); if (el) await el.screenshot({ path: Q + n + '.png' }); };
  const info = () => page.evaluate(() => window.__toegun.darts ? window.__toegun.darts.info() : null);
  const start = async t => { await page.evaluate(t => { window.__dartsTest = t; window.__toegun.play('darts'); }, t);
    await W(page, () => window.__toegun.darts && window.__toegun.darts.info().state === 'aim', null, 20000); return page.evaluate(() => window.__toegun.state.idx); };
  const IN = { red: [0, 2.2], yellow: [7.5, 11.5], green: [17, 23], white: [29, 35], out: [41.5, 60] };
  let CC = null, BC = null; const locate = async () => { const b = await (await page.$('.dw-root')).boundingBox(); CC = [b.x + b.width / 2, b.y + b.height * .45]; const t = await (await page.$('.dw-throw')).boundingBox(); BC = [t.x + t.width / 2, t.y + t.height / 2]; };
  const send = async how => {
    if (how === 'key') await page.keyboard.press('Space');
    else if (how === 'pointer') await page.mouse.click(CC[0], CC[1]);
    else if (how === 'button') await page.mouse.click(BC[0], BC[1]);
    else if (how === 'touch') { const [x, y] = CC; await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] }); await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); }
  };
  /* 구간 안쪽에 들어오면 바로 입력 — 실패하면 다음 바퀴에서 다시(최대 8초) */
  const throwIn = async (zone, how, opts = {}) => {
    await W(page, () => { const d = window.__toegun.darts; return !d || d.info().state === 'aim' || d.info().ended; }, null, 8000);
    const n0 = ((await info()) || { throws: [] }).throws.length;
    const ok = await W(page, ([a, b]) => { const d = window.__toegun.darts; if (!d) return true; const i = d.info(); const r = Math.hypot(i.aim[0], i.aim[1]); return i.state === 'aim' && r >= a && r <= b; }, IN[zone], 9000);
    if (!ok) return { zone, timeout: true };
    if (opts.wait) await page.waitForTimeout(0);
    await send(how);
    if (opts.mid) { await page.waitForTimeout(110); await shot(opts.mid); }
    await W(page, n => { const d = window.__toegun.darts; return !d || d.info().throws.length > n && ['next', 'aim', 'success', 'failure'].includes(d.info().state); }, n0, 4000);
    const i = await info(); const t = i && i.throws[n0];
    if (opts.after) { await page.waitForTimeout(250); await shot(opts.after); }
    return t ? { want: zone, got: t.zone, pts: t.pts, src: t.src, d: +t.d.toFixed(2), score: i.score, result: i.result, cb: i.cb, state: i.state } : { want: zone, gone: true };
  };
  const endWait = () => W(page, () => !window.__toegun.darts, null, 9000);
  const out = { runs: [] };
  const game = async (name, t, plan, extra) => {
    const idx0 = await start(t); await locate(); const i0 = await info(); const r = { name, map: i0 && i0.mapName, dart: i0 && i0.dart, goal: i0 && i0.goal, limit: i0 && +(i0.limit / 1000).toFixed(2), speed: i0 && i0.speed, idx0, throws: [] };
    if (extra && extra.pre) await extra.pre(r);
    for (const [k, [zone, how, opts]] of plan.entries()) { if (extra && extra.beforeLast && k === plan.length - 1) await extra.beforeLast(r); r.throws.push(await throwIn(zone, how, opts || {})); }
    const fin = await info(); r.score = fin && fin.score; r.result = fin && fin.result; r.state = fin && fin.state; r.cb = fin && fin.cb; r.ai = fin && fin.ai; r.order = fin && fin.throws.length && fin.throws[fin.throws.length - 1].order;
    if (extra && extra.post) await extra.post(r);
    await endWait(); await page.waitForTimeout(400); r.cbAfter = await page.evaluate(() => (window.__dartsCov || { cbs: [] }).cbs.slice(-1)[0]); r.idx1 = await page.evaluate(() => window.__toegun.state.idx); out.runs.push(r); return r;
  };
  /* 1) A · 키보드: 빨강 2발 → 100점 성공 */
  await game('A 키 성공', { map: 0, seed: 101, dart: 0 }, [['red', 'key', { mid: 'A_flight', after: 'A_hit1' }], ['red', 'key', { after: 'A_success' }]]);
  /* 2) B · 마우스: 흰 3발 → 30점 실패 */
  await game('B 마우스 실패', { map: 1, seed: 202, dart: 1 }, [['white', 'pointer'], ['white', 'pointer', { after: 'B_2' }], ['white', 'pointer', { after: 'B_fail' }]]);
  /* 3) C · 터치: 노랑 2발 → 60점 성공(이상 판정) */
  await game('C 터치 성공', { map: 2, seed: 303, dart: 2 }, [['yellow', 'touch', { after: 'C_1' }], ['yellow', 'touch', { after: 'C_success' }]]);
  /* 4) D · 버튼: 밖 → 초록 → 초록(마지막 발은 남은 시간 3초 안에서) → 40점 실패 */
  await game('D 버튼 실패(빗나감·카운트)', { map: 3, seed: 404, dart: 3 }, [['out', 'button', { mid: 'D_miss_mid', after: 'D_miss_after' }], ['green', 'button', { after: 'D_green' }], ['green', 'button', { after: 'D_fail' }]],
    { beforeLast: async r => { await W(page, () => { const d = window.__toegun.darts; return d && d.info().limit - d.info().elapsed < 2600; }, null, 15000); r.lateMs = await page.evaluate(() => { const i = window.__toegun.darts.info(); return Math.round(i.limit - i.elapsed); }); } });
  /* 5) E · 반복 입력 무시: 같은 순간 키+버튼+터치 → 1발만 · 키 반복(repeat) 무시 */
  await game('E 중복 입력', { map: 4, seed: 505, dart: 4 }, [['green', 'key', { after: 'E_1' }], ['white', 'key'], ['red', 'key', { after: 'E_end' }]], {
    pre: async r => {
      await W(page, () => window.__toegun.darts.info().state === 'aim', null, 5000);
      r.repeatIgnored = await page.evaluate(() => { const n = window.__toegun.darts.info().throws.length; window.dispatchEvent(new KeyboardEvent('keydown', { code: 'Space', key: ' ', repeat: true, bubbles: true })); return window.__toegun.darts.info().throws.length === n; });
      const n0 = (await info()).throws.length; await page.keyboard.press('Space'); await send('button'); await send('touch'); await page.keyboard.press('Enter');
      await page.waitForTimeout(60); r.multiOne = (await info()).throws.length - n0;
      await W(page, () => ['next', 'aim'].includes(window.__toegun.darts.info().state), null, 4000);
    }, post: async r => { if (r.result) { const n = (await info() || { throws: [] }).throws.length; await page.keyboard.press('Space'); await page.waitForTimeout(80); const i = await info(); r.afterEndExtra = i ? i.throws.length - n : 0; } } });
  /* 6) 완화 모드: 목표 40 */
  await page.evaluate(() => { window.__toegun && (location.hash = ''); });
  out.relaxToggle = await page.evaluate(() => { const b = document.querySelector('#b-relax'); if (!b) return 'no button'; if (b.getAttribute('aria-pressed') !== 'true') b.click(); return b.getAttribute('aria-pressed'); });
  await game('완화 초록 2발', { map: 0, seed: 606, dart: 5 }, [['green', 'key'], ['green', 'key', { after: 'R_success' }]], { pre: async r => { r.cmd = await page.evaluate(() => (document.querySelector('#cmd') || {}).textContent); r.relaxSpeed = (await info()).speed; } });
  out.relaxOff = await page.evaluate(() => { const b = document.querySelector('#b-relax'); if (b && b.getAttribute('aria-pressed') === 'true') b.click(); return b && b.getAttribute('aria-pressed'); });
  /* 7) 평면 대체(WebGL 없을 때) */
  await game('평면 대체', { map: 0, seed: 707, dart: 6, flat: true }, [['red', 'key', { after: 'F_1' }], ['red', 'key']]);
  /* 8) 패턴 12 · 다트 10 · 맵 커버: 패턴 고정으로 한 판씩(빠르게 3발) */
  for (let p = 0; p < 12; p++) { await start({ map: p % 5, seed: 900 + p, dart: (p + 7) % 10, pat: p }); await page.waitForTimeout(2200);
    if (p === 4 || p === 7 || p === 9 || p === 11) await shot('pat' + p);
    for (let k = 0; k < 3; k++) { await W(page, () => { const d = window.__toegun.darts; return !d || d.info().state === 'aim' || d.info().ended; }, null, 5000); await page.keyboard.press('Space'); await page.waitForTimeout(80); }
    await endWait(); await page.waitForTimeout(200); }
  out.cov = await page.evaluate(() => { const c = window.__dartsCov; return { env: c.env, envN: c.env.length, anims: c.anims, animN: c.anims.length, snd: c.snd, sndN: Object.keys(c.snd).length, usedN: c.used.length, maps: c.maps, darts: c.darts.sort((a, b) => a - b), pats: c.pats.sort((a, b) => a - b), cbs: c.cbs }; });
  /* 9) 시트(소품 60 · 다트 10) */
  if (SH) for (const s of ['props', 'darts']) { await page.evaluate(s => { window.__dartsTest = { sheet: s }; window.__toegun.play('darts'); }, s); await page.waitForTimeout(2500); const el = await page.$('.dw-root'); if (el) await el.screenshot({ path: SH + s + '.png' }); out['sheet_' + s] = await page.evaluate(() => window.__toegun.darts && window.__toegun.darts.cells ? window.__toegun.darts.cells.length : null); }
  out.errs = errs; return out;
}
