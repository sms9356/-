// 지부장님의 메시지 v7.2 — 결과 화면 · 공통 실패 카드 문구 · 무작위 30판(빠른 모드) · 빈 상황 카드
const Q = 'C:/Users/sms93/AppData/Local/Temp/claude/s/910877069862/scratchpad/v55/' + (process.env.PFX || 'qb_');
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
  /* 1) 성공 · 실패 결과 패널 + 끝난 뒤 공통 카드 */
  for (const [id, good, bg] of [['L02', 1, 'sunset'], ['T04', 0, 'night'], ['K07', 0, 'rain'], ['E06', 1, 'night']]) {
    await start({ id, bg }); const a = await P(() => window.__toegun.chat.answer()); const i = good ? a : [0, 1, 2].find(x => x !== a);
    await shot(`pre_${id}`);
    await page.click(`.jm-opt[data-i="${i + 1}"]`); await page.waitForTimeout(2400); await shot(`res_${id}`);
    await W(page, () => !window.__toegun.chat, null, 8000); await page.waitForTimeout(900);
    await page.screenshot({ path: Q + `card_${id}.png` });
    out.runs.push({ id, good, card: await P(() => document.body.innerText.slice(0, 600)) });
  }
  /* 2) 시간 초과 화면 */
  await start({ id: 'L06', bg: 'sunset' }); await W(page, () => window.__toegun.chat && window.__toegun.chat.st().state === 'FAILED', null, 30000); await page.waitForTimeout(400); await shot('timeout');
  await W(page, () => !window.__toegun.chat, null, 8000);
  /* 3) 무작위 30판(빠른 모드): 정답 15 · 오답 15 → 결과 기록 확인 */
  const rnd = { n: 0, win: 0, fail: 0, bad: [], ids: [] };
  for (let k = 0; k < 30; k++) {
    await P(() => { window.__chatLast = null; });
    const ok = await start({ fast: true, seed: 1000 + k * 37 }); if (!ok) { rnd.bad.push(['start', k, await ST()]); continue; }
    const good = k % 2 === 0;
    for (let step = 0; step < 4; step++) {
      const st = await ST(); if (!st || st.state !== 'PLAYING') break;
      const a = await P(() => window.__toegun.chat.answer()); if (a < 0) { rnd.bad.push(['noans', st.id, st.k]); break; }
      const last = st.k === st.nodes - 1; const pick = !good && last ? [0, 1, 2].find(x => x !== a) : a;
      await P(i => window.__toegun.chat.pick(i), pick);
      await W(page, kk => !window.__toegun.chat || window.__toegun.chat.st().state !== 'SENDING' && (window.__toegun.chat.st().state !== 'READING'), null, 8000);
      if (step === 0) rnd.ids.push(st.id);
    }
    await W(page, () => !window.__toegun.chat, null, 8000);
    const s = await P(() => window.__chatLast); const res = s && s.result; if (res === 'win') rnd.win++; else if (res === 'fail') rnd.fail++; else rnd.bad.push(['nores', s && s.id]);
    if ((res === 'win') !== good) rnd.bad.push(['mismatch', s && s.id, res, good]);
    rnd.n++;
  }
  out.rnd = rnd; out.uniq = new Set(rnd.ids).size;
  return out;
}
