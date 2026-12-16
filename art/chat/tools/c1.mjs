// 지부장님의 메시지 v7.2 — 브라우저 확인: 시나리오 기능별(수정 · 삭제 · 첨부 · 인용 · 단체방 · 직원 발신 · 연속 질문) · 성공 · 실패 · 시간 초과 · 메뉴
const Q = 'C:/Users/sms93/AppData/Local/Temp/claude/s/910877069862/scratchpad/v55/' + (process.env.PFX || 'qa_');
const W = (page, fn, arg, t) => page.waitForFunction(fn, arg, { timeout: t || 60000, polling: 50 }).then(() => true, () => false);
export default async function run(page) {
  await page.setViewportSize({ width: 1280, height: 800 });
  const errs = []; page.on('pageerror', e => errs.push(String(e).slice(0, 400))); page.on('console', m => { if (m.type() === 'error' && !/404|Failed to load resource/.test(m.text())) errs.push(m.text().slice(0, 300)); });
  await W(page, () => window.__toegun && window.__toegun.play, null, 120000);
  const shot = async n => { const el = await page.$('.stage'); if (el) await el.screenshot({ path: Q + n + '.png' }); };
  const P = (fn, a) => page.evaluate(fn, a);
  const ST = () => P(() => window.__toegun.chat && window.__toegun.chat.st());
  const out = { errs, runs: [] };
  const start = async t => {
    await P(() => { const T = window.__toegun; T.end && T.end(); }); await page.waitForTimeout(400);
    await P(t => { window.__chatTest = t; window.__toegun.play('chat'); }, t);
    return W(page, () => window.__toegun.chat && window.__toegun.chat.st().state === 'PLAYING', null, 30000);
  };
  const CFG = [
    { id: 'L09', bg: 'sunset', mode: 'win' }, { id: 'W04', bg: 'rain', mode: 'att' }, { id: 'T04', bg: 'night', mode: 'fail' },
    { id: 'M10', bg: 'sunset', mode: 'key' }, { id: 'D07', bg: 'night', mode: 'win' }, { id: 'R09', bg: 'rain', mode: 'fail' },
    { id: 'LC1', bg: 'sunset', mode: 'chain' }, { id: 'L08', bg: 'rain', mode: 'menu' }, { id: 'W03', bg: 'weekend', mode: 'timeout' }, { id: 'MC1', bg: 'morning', mode: 'chainfail' }];
  for (let m = 0; m < CFG.length; m++) {
    const cf = CFG[m]; const t0 = Date.now(); const ok = await start(cf); const r = { m, id: cf.id, mode: cf.mode, ok, readMs: Date.now() - t0 }; if (!ok) { r.st = await ST(); out.runs.push(r); continue; }
    const s0 = await ST(); r.s0 = { diff: s0.diff, bg: s0.bg, now: s0.now, sub: s0.sub, nodes: s0.nodes, limit: s0.limit, elapsed: s0.elapsed };
    r.opts = await P(() => window.__toegun.chat.opts().map(o => o.text.length));
    r.overflow = await P(() => { const b = [...document.querySelectorAll('.jm-opt, .jm-note li, .jm-ctx li, .jm-mis b, .jm-mis span')]; return b.filter(e => e.scrollWidth > e.clientWidth + 1 || e.scrollHeight > e.clientHeight + 2).map(e => e.className + ':' + e.textContent.slice(0, 20)); });
    r.repH = await P(() => { const r2 = document.querySelector('.jm-rep').getBoundingClientRect(), l = document.querySelector('.jm-list').getBoundingClientRect(); return [Math.round(r2.height), Math.round(l.height)]; });
    await shot('play_' + m);
    const ans = () => P(() => window.__toegun.chat.answer());
    if (cf.mode === 'att') { await P(() => window.__toegun.chat.openAtt(0)); await page.waitForTimeout(300); await shot('att_' + m); await page.keyboard.press('Escape'); r.att = (await ST()).att; }
    if (cf.mode === 'menu') { for (const k of ['notice', 'org', 'docs']) { await page.click(`.jm-rail button[data-k=${k}]`); await page.waitForTimeout(250); await shot('menu_' + k); } await page.keyboard.press('Escape'); r.pane = (await ST()).pane; await page.click('.jm-tb button.x'); await page.waitForTimeout(200); await shot('closebtn'); }
    if (cf.mode === 'win' || cf.mode === 'att' || cf.mode === 'menu') {
      const a = await ans(); await page.click(`.jm-opt[data-i="${a + 1}"]`);
      await page.waitForTimeout(1600); await shot('react_' + m); await page.waitForTimeout(500); await shot('res_' + m);
      r.after = await W(page, () => !window.__toegun.chat, null, 8000); r.end = await P(() => (document.querySelector('.stage') || {}).className);
    } else if (cf.mode === 'key') {
      const a = await ans(); await page.keyboard.press(String(a + 1)); await page.waitForTimeout(2100); await shot('res_' + m);
      r.after = await W(page, () => !window.__toegun.chat, null, 8000); r.end = await P(() => (document.querySelector('.stage') || {}).className);
    } else if (cf.mode === 'fail') {
      const a = await ans(); const w = [0, 1, 2].find(i => i !== a); const o = (await P(() => window.__toegun.chat.opts()))[w]; r.wrongCode = o.code;
      await page.click(`.jm-opt[data-i="${w + 1}"]`); await page.waitForTimeout(2100); await shot('fail_' + m); const st = (await ST()) || (await P(() => window.__chatLast)); r.failType = st && st.failType;
      r.after = await W(page, () => !window.__toegun.chat, null, 8000); r.failText = await P(() => (document.body.innerText.match(/“[^”]*”\n[^\n]*/) || [''])[0]);
    } else if (cf.mode === 'chain' || cf.mode === 'chainfail') {
      r.steps = [];
      for (let k = 0; k < 3; k++) {
        const st = await ST(); if (!st || st.state !== 'PLAYING') break;
        const a = await ans(); const last = k === st.nodes - 1; const pick = cf.mode === 'chainfail' && last ? [0, 1, 2].find(i => i !== a) : a;
        const e0 = st.elapsed; await page.click(`.jm-opt[data-i="${pick + 1}"]`);
        if (!last) { const okn = await W(page, kk => window.__toegun.chat && window.__toegun.chat.st().k === kk && window.__toegun.chat.st().state === 'PLAYING', k + 1, 15000); const s2 = await ST(); r.steps.push({ k, okn, e0, e1: s2.elapsed }); await shot(`chain_${m}_${k + 1}`); }
        else { await page.waitForTimeout(2100); await shot(`chainend_${m}`); r.steps.push({ k, res: ((await ST()) || (await P(() => window.__chatLast)) || {}).result }); }
      }
      r.after = await W(page, () => !window.__toegun.chat, null, 8000); r.end = await P(() => (document.querySelector('.stage') || {}).className);
    } else if (cf.mode === 'timeout') {
      const tw = Date.now(); await W(page, () => window.__toegun.chat && window.__toegun.chat.st().state === 'FAILED', null, 30000); r.toMs = Date.now() - tw; await page.waitForTimeout(300); await shot('timeout'); r.ft = ((await ST()) || (await P(() => window.__chatLast)) || {}).failType;
      r.after = await W(page, () => !window.__toegun.chat, null, 8000); r.failText = await P(() => (document.body.innerText.match(/제한 시간[^\n]*/) || [''])[0]);
    }
    out.runs.push(r);
  }
  return out;
}
