// 회식 v6.4 브라우저 종합 점검: 맵 5 · 정답/오답 · 입력 3종(마우스·키·터치) · 사유 말풍선 · 생성 중 입력 무시 · 중복 입력 · 시간 초과 · 완화 · 평면 · 기본 일정 · 시트
const Q = process.env.QA || 'C:/Users/sms93/AppData/Local/Temp/claude/s/910877069862/scratchpad/v47/qa_';
const SH = process.env.SHEETS || '';
const W = (p, f, a, t) => p.waitForFunction(f, a, { timeout: t || 9000, polling: 'raf' }).then(() => true).catch(() => false);
export default async function run(page) {
  await page.setViewportSize({ width: 1280, height: 800 });
  const errs = []; page.on('pageerror', e => errs.push(String(e).slice(0, 300))); page.on('console', m => { if (m.type() === 'error') errs.push(m.text().slice(0, 300)); });
  await W(page, () => window.__toegun, null, 40000);
  const cdp = await page.context().newCDPSession(page);
  const shot = async n => { const el = await page.$('.dn-root'); if (el) await el.screenshot({ path: Q + n + '.png' }); };
  const info = () => page.evaluate(() => window.__toegun.dinner ? window.__toegun.dinner.info() : null);
  const start = async (t, midShot) => { await page.evaluate(t => { window.__dinnerTest = t; window.__toegun.play('dinner'); }, t);
    await W(page, () => window.__toegun.dinner, null, 20000);
    if (midShot) { await page.waitForTimeout(260); await shot(midShot); }
    return W(page, () => window.__toegun.dinner && window.__toegun.dinner.info().state === 'PLAYING', null, 8000); };
  const box = async sel => { const b = await (await page.$(sel)).boundingBox(); return [b.x + b.width / 2, b.y + b.height / 2]; };
  const btn = d => box(`.dn-pick[data-d="${d}"]`);
  const touch = async ([x, y]) => { await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] }); await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); };
  const endWait = () => W(page, () => !window.__toegun.dinner, null, 9000);
  const wrongOf = i => [0, 1, 2, 3, 4].find(d => d !== i.ans);
  const out = { runs: [] };
  const game = async (name, t, how, opts = {}) => {
    const ok = await start(t, opts.mid); const i0 = await info();
    const r = { name, ok, map: i0.mapName, diff: i0.diff, people: i0.people, ans: i0.ans, limit: +(i0.limit / 1000).toFixed(2), tries: i0.tries, fallback: i0.fallback, cmd: i0.cmd,
      gridOk: [0, 1, 2, 3, 4].filter(d => i0.grid.every(row => row[d])), elapsedAtPlay: i0.elapsed };
    if (opts.pre) await opts.pre(r, i0);
    if (opts.play) await shot(opts.play);
    const d = how.wrong ? wrongOf(i0) : i0.ans; r.picked = d;
    if (how.by === 'mouse') { const p = await btn(d); await page.mouse.click(p[0], p[1]); }
    else if (how.by === 'key') await page.keyboard.press(String(d + 1));
    else if (how.by === 'touch') await touch(await btn(d));
    else if (how.by === 'multi') { const p = await btn(d), q = await btn(wrongOf(i0)); await page.keyboard.press(String(d + 1)); await page.mouse.click(q[0], q[1]); await touch(q); await page.keyboard.press(String(wrongOf(i0) + 1)); }
    if (how.by !== 'none') { await page.waitForTimeout(80); const a = await info(); r.afterPick = { state: a.state, pickD: a.pickD, result: a.result }; }
    if (opts.after) { await page.waitForTimeout(opts.afterMs || 820); await shot(opts.after); }
    if (opts.post) await opts.post(r);
    const fin = await info(); if (fin) { r.result = fin.result; r.states = fin.states; r.cbBeforeEnd = fin.cb; r.bubMax = fin.bubMax; r.bubTexts = fin.bubTexts; r.checks = fin.checks; r.boss = fin.boss; r.chars = fin.chars.length; }
    await endWait(); await page.waitForTimeout(300);
    r.cbAfter = await page.evaluate(() => (window.__dinnerCov || { cbs: [] }).cbs.slice(-1)[0]);
    r.statesAll = await page.evaluate(() => (window.__dinnerCov || { states: [] }).states.slice());
    r.screen = await page.evaluate(() => { const e = document.querySelector('#res-title, .res h2, #result h2, .result-title'); return e ? e.textContent : ''; });
    r.failText = await page.evaluate(() => { const e = [...document.querySelectorAll('p,div')].find(x => /일정과 겹칩니다/.test(x.textContent) && x.children.length < 3); return e ? e.textContent.slice(0, 120) : ''; });
    out.runs.push(r); return r;
  };
  /* 1) A · 마우스 정답(생성 중 화면 · 대기 · 사유 말풍선 · 성공 연출) */
  await game('A 마우스 정답', { map: 0, seed: 101 }, { by: 'mouse' }, { mid: 'A_gen', play: 'A_play', after: 'A_win',
    pre: async (r, i0) => { const p = i0.grid.findIndex(row => row.includes(false)), dd = i0.grid[p].indexOf(false); const c = await box(`.dn-cell[data-p="${p}"][data-d="${dd}"]`); await page.mouse.move(c[0], c[1]); await page.waitForTimeout(220);
      r.tip = await page.evaluate(() => window.__toegun.dinner.tipText()); await shot('A_tip'); await page.mouse.move(5, 5); await page.waitForTimeout(150); r.tipGone = await page.evaluate(() => window.__toegun.dinner.tipText() === ''); } });
  /* 2) B · 마우스 오답 */
  await game('B 마우스 오답', { map: 1, seed: 202 }, { by: 'mouse', wrong: true }, { play: 'B_play', after: 'B_fail', afterMs: 500 });
  /* 3) C · 키보드 정답 */
  await game('C 키 정답', { map: 2, seed: 303 }, { by: 'key' }, { play: 'C_play', after: 'C_win' });
  /* 4) D · 터치 정답(+ 터치로 사유) */
  await game('D 터치 정답', { map: 3, seed: 404, diff: 'vhard' }, { by: 'touch' }, { play: 'D_play', after: 'D_win',
    pre: async (r, i0) => { const p = i0.grid.findIndex(row => row.includes(false)), dd = i0.grid[p].indexOf(false); await touch(await box(`.dn-cell[data-p="${p}"][data-d="${dd}"]`)); await page.waitForTimeout(150); r.touchTip = await page.evaluate(() => window.__toegun.dinner.tipText()); r.stateAfterTip = (await info()).state; } });
  /* 5) E · 생성 중 입력 무시 + 동시 입력(키 정답 → 마우스·터치·키 오답) = 첫 입력만 */
  await page.evaluate(() => { window.__dinnerTest = { map: 4, seed: 505 }; window.__toegun.play('dinner'); });
  await W(page, () => window.__toegun.dinner, null, 20000);
  const early = await page.evaluate(() => { const d = window.__toegun.dinner, s0 = d.info().state, b = document.querySelector('.dn-pick'); const dis = b.disabled; b.click(); b.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }));
    for (const k of ['1', '3']) document.dispatchEvent(new KeyboardEvent('keydown', { key: k, bubbles: true })); document.querySelector('.dn-dice').click(); const i = d.info(); return { s0, dis, state: i.state, pickD: i.pickD, result: i.result }; });
  await W(page, () => window.__toegun.dinner.info().state === 'PLAYING', null, 8000);
  { const i = await info(); early.after = { state: i.state, pickD: i.pickD, diceLocked: i.diceLocked }; const dp = await box('.dn-dice'); await page.mouse.click(dp[0], dp[1]); const j = await info(); early.diceClick = { state: j.state, ans: j.ans === i.ans, grid: JSON.stringify(j.grid) === JSON.stringify(i.grid) }; }
  out.early = early;
  await page.evaluate(() => window.__toegun.dinner && (window.__toegun.dinner._x = 1));
  { const i0 = await info(); const r = { name: 'E 동시 입력', map: i0.mapName, ans: i0.ans }; const q = await btn(wrongOf(i0));
    await page.keyboard.press(String(i0.ans + 1)); await page.mouse.click(q[0], q[1]); await touch(q); await page.keyboard.press(String(wrongOf(i0) + 1));
    await page.waitForTimeout(60); const a = await info(); r.pickD = a.pickD; r.result = a.result; await page.waitForTimeout(700); await shot('E_win');
    await endWait(); await page.waitForTimeout(300); r.cbAfter = await page.evaluate(() => window.__dinnerCov.cbs.slice(-1)[0]); out.runs.push(r); }
  /* 6) 시간 초과: 아무것도 안 누름 → 끝난 뒤 입력 무시 */
  { await start({ map: 0, seed: 606 }); const i0 = await info(); const r = { name: '시간 초과', limit: i0.limit };
    await W(page, () => { const d = window.__toegun.dinner; return !d || d.info().over; }, null, 20000);
    const a = await info(); r.overState = a && { over: a.over, state: a.state, cb: a.cb };
    await page.keyboard.press(String(i0.ans + 1)); await page.waitForTimeout(80); const b = await info(); r.afterKey = b && { pickD: b.pickD, result: b.result, cb: b.cb };
    await shot('T_timeout'); await endWait(); await page.waitForTimeout(300); r.cbAfter = await page.evaluate(() => window.__dinnerCov.cbs.slice(-1)[0]); out.runs.push(r); }
  /* 7) 완화 모드 → 쉬움 */
  out.relaxToggle = await page.evaluate(() => { const b = document.querySelector('#b-relax'); if (!b) return 'no button'; if (b.getAttribute('aria-pressed') !== 'true') b.click(); return b.getAttribute('aria-pressed'); });
  await game('완화 정답', { map: 1, seed: 707 }, { by: 'key' }, { play: 'R_play' });
  out.relaxOff = await page.evaluate(() => { const b = document.querySelector('#b-relax'); if (b && b.getAttribute('aria-pressed') === 'true') b.click(); return b && b.getAttribute('aria-pressed'); });
  /* 8) 평면 대체 · 기본 일정(생성 20번 실패 가정) */
  await game('평면 대체', { map: 0, seed: 808, flat: true }, { by: 'mouse' }, { play: 'F_play' });
  await game('기본 일정', { map: 2, seed: 909, breakTry: 25 }, { by: 'key', wrong: true }, { play: 'FB_play' });
  /* 9) 맵별 한 장씩 더(어려움) + 커버리지 */
  for (let m = 0; m < 5; m++) await game('맵 ' + m, { map: m, seed: 1000 + m, diff: m % 2 ? 'hard' : 'normal' }, { by: m % 2 ? 'mouse' : 'key', wrong: m === 4 }, { play: 'M' + m });
  out.cov = await page.evaluate(() => { const c = window.__dinnerCov; return { env: c.env, envN: c.env.length, anims: c.anims, animN: c.anims.length, chars: c.chars, charN: c.chars.length, boss: c.boss, emo: c.emo, amb: c.amb, snd: c.snd, sndN: Object.keys(c.snd).length, usedN: c.used.length, maps: c.maps.sort(), cbs: c.cbs, states: c.states }; });
  /* 10) 시트(소품 60) */
  if (SH) { await page.evaluate(() => { window.__dinnerTest = { sheet: 'props' }; window.__toegun.play('dinner'); }); await page.waitForTimeout(2500); const el = await page.$('.dn-root'); if (el) await el.screenshot({ path: SH + 'dinner_props.png' }); }
  out.errs = errs; return out;
}
