// 퇴근 선언(final) v7.5 — 실제 마우스·키 입력 시험(낱말 클릭 · 움직이는 버튼 · 함정/순서/가짜/시간 초과 실패 · 연습 취소 · 트릭 · 경로 8)
const Q = 'C:/Users/sms93/AppData/Local/Temp/claude/s/910877069862/scratchpad/v58/' + (process.env.PFX || 'qb_');
const W = (page, fn, arg, t) => page.waitForFunction(fn, arg, { timeout: t || 30000, polling: 30 }).then(() => true, () => false);
export default async function run(page) {
  await page.setViewportSize({ width: 1280, height: 800 });
  const errs = []; page.on('pageerror', e => errs.push(String(e).slice(0, 400))); page.on('console', m => { if (m.type() === 'error' && !/404|Failed to load resource/.test(m.text())) errs.push(m.text().slice(0, 300)); });
  await W(page, () => window.__toegun && window.__toegun.play, null, 120000);
  const P = (fn, a) => page.evaluate(fn, a);
  const ST = () => P(() => window.__toegun.final ? window.__toegun.final.st() : { gone: 1 });
  const shot = async n => { const el = await page.$('.stage'); if (el) await el.screenshot({ path: Q + n + '.png' }); };
  const start = async (cfg, practice) => { await P(() => { const T = window.__toegun; T.end && T.end(); }); await page.waitForTimeout(250);
    await P(([t, pr]) => { window.__finalTest = t; window.__toegun.play('final'); if (pr) window.__toegun.state.practice = true; }, [cfg, practice]);
    await W(page, () => window.__toegun.final && window.__toegun.final.st().phase === 'say', null, 20000); };
  const clickId = async id => { const r = await P(i => window.__toegun.final.rect(i), id); await page.mouse.click(r.x + r.width / 2, r.y + r.height / 2); };
  const why = async () => { await W(page, () => { const e = document.querySelector('#f-why'); return e && e.offsetParent && e.textContent.length > 2; }, null, 8000); return P(() => document.querySelector('#f-why').textContent); };
  const clickExit = async () => { for (let i = 0; i < 6; i++) { const r = await P(() => window.__toegun.final && window.__toegun.final.exitRect()); if (!r) return false; await page.mouse.click(r.x + r.width / 2, r.y + r.height / 2); await page.waitForTimeout(60);
    const s = await ST(); if (s.gone || s.phase === 'win') return i + 1; } return false; };
  const out = { errs, t: {} };
  const only = process.env.ONLY ? process.env.ONLY.split(',') : null; const want = k => !only || only.includes(k);

  /* T1 실제 마우스로 승리(보통·어려움) */
  if (want('win')) for (const [i, cf] of [{ seed: 101, diff: 'normal' }, { seed: 202, diff: 'hard' }, { seed: 303, diff: 'easy', pattern: 'circle' }].entries()) {
    await start(cf); const ans = await P(() => window.__toegun.final.answer());
    for (const id of ans) { await clickId(id); await page.waitForTimeout(90); }
    const s1 = await ST(); await W(page, () => window.__toegun.final && window.__toegun.final.st().phase === 'exit', null, 5000); await page.waitForTimeout(300);
    const tries = await clickExit(); const s2 = await ST();
    await W(page, () => !window.__toegun.final, null, 6000);
    out.t['win' + i] = { said: s1.said, sentence: s1.sentence, ok: s1.said === s1.sentence, tries, phase: s2.phase || 'gone', el: s2.el, limit: s2.limit };
  }
  /* T2 함정 낱말 → 종류별 실패 문구 */
  if (want('trap')) for (const kind of ['ot', 'dinner', 'weekend', 'work', 'comic']) {
    let got = null;
    for (let sd = 1; sd < 60 && !got; sd++) { await start({ seed: sd * 31 + kind.length, diff: 'normal' }); const b = await P(k => window.__toegun.final.buttons().find(x => x.kind === k), kind); if (b) got = b; else continue;
      await clickId(got.id); const s = await ST(); const w = await why(); out.t['trap_' + kind] = { text: got.text, phase: s.phase, said: s.said, why: w }; }
  }
  /* T3 순서 오류 */
  if (want('order')) { await start({ seed: 77, diff: 'normal' }); const ans = await P(() => window.__toegun.final.answer()); await clickId(ans[1]); const s = await ST(); out.t.order = { phase: s.phase, why: await why() }; }
  /* T4 가짜 버튼 */
  if (want('fake')) { await start({ seed: 88, diff: 'hard', auto: 1, autoGap: .25, autoExit: 99 }); await W(page, () => window.__toegun.final && window.__toegun.final.st().phase === 'exit', null, 15000); await page.waitForTimeout(500);
    const r = await P(() => window.__toegun.final.fakeRect(0)); const s0 = await ST(); await page.mouse.click(r.x + r.width / 2, r.y + r.height / 2); const s = await ST(); await shot('fake'); out.t.fake = { fakes: s0.fakes, phase: s.phase, why: await why() }; }
  /* T5 시간 초과 */
  if (want('time')) { await start({ seed: 99, diff: 'normal' }); await W(page, () => window.__toegun.final && window.__toegun.final.st().phase === 'fail', null, 20000); const s = await ST(); await shot('time'); out.t.time = { phase: s.phase, el: s.el, limit: s.limit, why: await why() }; }
  /* T6 연습: 오답 → 다른 낱말 막힘 → Backspace로 지움 → 버튼으로 정답 취소 → 완성 → 승리 */
  if (want('practice')) { await start({ seed: 55, diff: 'normal' }, true); const ans = await P(() => window.__toegun.final.answer()); const trap = await P(() => window.__toegun.final.buttons().find(b => !b.correct));
    await clickId(ans[0]); await clickId(trap.id); const a = await ST(); await clickId(ans[1]); const b = await ST(); await shot('practice_wrong');
    await page.keyboard.press('Backspace'); const c2 = await ST(); await clickId(ans[1]); const d = await ST();
    const ur = await P(() => document.querySelector('.fn-undo').getBoundingClientRect().toJSON()); await page.mouse.click(ur.x + ur.width / 2, ur.y + ur.height / 2); const e = await ST();
    for (const id of ans.slice(1)) { await clickId(id); await page.waitForTimeout(60); }
    await W(page, () => window.__toegun.final && window.__toegun.final.st().phase === 'exit', null, 5000); await page.waitForTimeout(250); const tries = await clickExit(); const f = await ST();
    out.t.practice = { wrongSet: a.wrong === trap.id && a.k === 1 && a.phase === 'say', blocked: b.k === 1, cleared: !c2.wrong && c2.k === 1, k2: d.k, undoBtn: e.k === 1, tries, end: f.phase || 'gone' }; await page.waitForTimeout(1600); }
  /* T7 재배치(어려움 · 1초 경고 · 시계 멈춤) */
  if (want('resh')) { await start({ seed: 123, diff: 'hard', trick: 'reshuffle' }); const ans = await P(() => window.__toegun.final.answer()); const b0 = await P(() => window.__toegun.final.buttons());
    await clickId(ans[0]); await page.waitForTimeout(80); await clickId(ans[1]); await page.waitForTimeout(100); const s1 = await ST(); await shot('resh_warn'); await page.waitForTimeout(700); const s2 = await ST();
    await W(page, () => !window.__toegun.final.st().lock, null, 4000); const s3 = await ST(); const b1 = await P(() => window.__toegun.final.buttons());
    const moved = b1.filter(b => b.state === 'idle' && b0.find(x => x.id === b.id).slot !== b.slot).length, keptSel = b1.filter(b => b.state === 'sel').every(b => b0.find(x => x.id === b.id).slot === b.slot);
    for (const id of ans.slice(2)) { await clickId(id); await page.waitForTimeout(70); } const s4 = await ST();
    out.t.resh = { reshAt: s1.reshuffleAt, lock: s1.lock, clockHeld: Math.abs(s2.el - s1.el) < 30, moved, keptSel, unlocked: !s3.lock, done: s4.phase, said: s4.said === s4.sentence }; await page.waitForTimeout(3500); }
  /* T8 방해 대사(정답 그대로) */
  if (want('intr')) { await start({ seed: 321, diff: 'normal', trick: 'interrupt' }); const s0 = await ST(); const ans = await P(() => window.__toegun.final.answer());
    for (const id of ans) { await clickId(id); await page.waitForTimeout(120); const s = await ST(); if (s.k === s0.interruptAt) await shot('intr'); }
    const s = await ST(); out.t.intr = { at: s0.interruptAt, done: s.phase, anims: s.anims, faces: s.faces, same: JSON.stringify(ans) === JSON.stringify(await P(() => window.__toegun.final.answer())) }; await page.waitForTimeout(3500); }
  /* T9 경로 8종 — 화면 위치를 50ms마다 재서 범위 · 속도 · 순간이동 검사 후 클릭 */
  if (want('path')) { out.t.path = {};
    for (const pat of ['pingpong', 'diagonal', 'circle', 'zigzag', 'movestop', 'loop', 'burst', 'free']) {
      await start({ seed: 400 + pat.length, diff: 'normal', pattern: pat, auto: 1, autoGap: .2, autoExit: 99 }); await W(page, () => window.__toegun.final && window.__toegun.final.st().phase === 'exit', null, 15000);
      const smp = await P(async () => { const o = [], z = window.__toegun.final.wrap.getBoundingClientRect(), s = z.width / 852; const t0 = performance.now();
        while (performance.now() - t0 < 3200) { const r = window.__toegun.final.exitRect(); if (performance.now() - t0 > 350) o.push([performance.now(), (r.x + r.width / 2 - z.x) / s - 80, (r.y + r.height / 2 - z.y) / s - 32, r.width / s]); await new Promise(q => setTimeout(q, 50)); } return o; });
      let maxV = 0, maxJ = 0, oob = 0, stopMax = 0, stopT = 0; for (let i = 1; i < smp.length; i++) { const [t0, x0, y0] = smp[i - 1], [t1, x1, y1] = smp[i], d = Math.hypot(x1 - x0, y1 - y0), v = d / ((t1 - t0) / 1000); maxV = Math.max(maxV, v); maxJ = Math.max(maxJ, d);
        if (d < .5) { stopT += t1 - t0; stopMax = Math.max(stopMax, stopT); } else stopT = 0;
        if (x1 < 22 - .5 || x1 + 160 > 830 + .5 || y1 < 222 - .5 || y1 + 64 > 434 + .5) oob++; }
      const tries = await clickExit(); out.t.path[pat] = { n: smp.length, maxV: Math.round(maxV), maxJump: Math.round(maxJ), oob, stopMax: Math.round(stopMax), w: Math.round(smp[0][3]), tries };
      await page.waitForTimeout(1900); }
  }
  /* T10 같은 낱말 두 번(마우스·터치 중복) */
  if (want('dbl')) { await start({ seed: 999, diff: 'normal' }); const ans = await P(() => window.__toegun.final.answer()); const r = await P(i => window.__toegun.final.rect(i), ans[0]);
    await page.mouse.click(r.x + r.width / 2, r.y + r.height / 2); await page.mouse.click(r.x + r.width / 2, r.y + r.height / 2); const s = await ST(); out.t.dbl = { k: s.k, phase: s.phase }; }
  return out;
}
