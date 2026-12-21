// 회의실 인원 v8.0(처음 5초 · 최대 20명 · 동시 입퇴장 · 지나가는 사람 · 방문객) — 회의실 5종: 끝까지 지켜보고 정답(버튼 · 숫자 키), 오답 문구, 시간 초과, 사진, 오류
const OUT = 'C:/Users/sms93/AppData/Local/Temp/claude/s/910877069862/scratchpad/v60/shots/';
export default async function run(page) {
  const errs = []; page.on('pageerror', e => errs.push(String(e))); page.on('console', m => { if (m.type() === 'error' && !/404/.test(m.text())) errs.push(m.text()); });
  await page.setViewportSize({ width: 1280, height: 860 });
  await page.waitForFunction(() => window.__toegun && window.__toegun.play, null, { timeout: 60000 });
  const ST = () => page.evaluate(() => window.__toegun.count ? window.__toegun.count.st() : null);
  const start = async (o, pr) => { await page.evaluate(([o, pr]) => { const T = window.__toegun; T.end && T.end(); window.__countLast = null; window.__countTest = o; T.play('count'); if (pr) T.state.practice = true; const c = T.state.ctx; }, [o, pr]);
    await page.waitForFunction(() => window.__toegun.count && window.__toegun.state.ctx && window.__toegun.state.ctx.started, null, { timeout: 20000 });
    await page.evaluate(() => { const c = window.__toegun.state.ctx, f0 = c.fail; window.__why = null; c.fail = function (w) { window.__why = w || 'timeup'; return f0.apply(this, arguments); }; }); };
  const stage = async n => { const el = await page.$('#game'); if (el) await el.screenshot({ path: OUT + n + '.png' }); };
  const r = { maps: [] };
  for (let m = 0; m < 5; m++) {
    await start({ map: m, seed: 1000 + m * 77 }, true); await page.waitForTimeout(700); await stage(`c${m}_a`); const s0 = await ST();
    const tA = s0.t; await page.waitForTimeout(3000); const sB = await ST(); await page.waitForTimeout(1900); await stage(`c${m}_b`); const sC = await ST();
    let shots = 0, pshot = 0, maxW = 0; for (let i = 0; i < 260; i++) { const s = await ST(); if (!s) break; maxW = Math.max(maxW, s.walkers); if (s.walkers >= 3 && shots < 1) { shots++; await stage(`c${m}_c`); } if (s.pass && !pshot) { pshot = 1; await stage(`c${m}_p`); } if (s.asked) break; await page.waitForTimeout(100); }
    await page.waitForTimeout(250); const s1 = await ST(); await stage(`c${m}_d`);
    const idx = s1.opts.indexOf(s1.cur);
    if (m % 2) await page.keyboard.press('Digit' + (idx + 1)); else await page.click(`.ct-ask button:nth-child(${idx + 1})`);
    await page.waitForTimeout(800); await stage(`c${m}_e`); await page.waitForTimeout(900);
    r.maps.push({ m, map: s0.map, start: s0.start, cur: s1.cur, opts: s1.opts, askT: s1.t, endT: +s1.endT.toFixed(2), events: s0.plan.ev.length, maxW, blindAt: [tA, s0.blind, sB.t, sB.blind, sC.t, sC.blind], log: s0.plan.log.map(l => `+${l.in}-${l.out}`).join(' '), last: await page.evaluate(() => window.__countLast), why: await page.evaluate(() => window.__why) });
  }
  /* 오답 */
  await start({ map: 1, seed: 4242 }, true); await page.waitForFunction(() => window.__toegun.count && window.__toegun.count.st().asked, null, { timeout: 20000 });
  const sw = await ST(); const wrong = sw.opts.find(v => v !== sw.cur); await page.click(`.ct-ask button:nth-child(${sw.opts.indexOf(wrong) + 1})`); await page.waitForTimeout(700);
  const wMid = { why: await page.evaluate(() => window.__why), blind: (await ST()).blind, pop: await page.evaluate(() => document.querySelector('.ct-pop').textContent), ok: await page.evaluate(() => document.querySelector('.ct-ask .ok').textContent), no: await page.evaluate(() => document.querySelector('.ct-ask .no').textContent) }; await stage('c_wrong'); await page.waitForTimeout(1600);
  r.wrong = { cur: sw.cur, picked: wrong, duringReveal: wMid, why: await page.evaluate(() => window.__why) };
  /* 질문 전 숫자 키는 무시 */
  await start({ map: 2, seed: 99 }, true); await page.keyboard.press('Digit1'); await page.keyboard.press('Digit2'); await page.waitForTimeout(300); const sk = await ST(); r.earlyKeys = { asked: sk.asked, picked: sk.picked, why: await page.evaluate(() => window.__why) };
  /* 시간 초과(실제 판, 답 안 함) */
  await start({ map: 3, seed: 7 }, false); await page.waitForTimeout(27500);
  r.timeout = { why: await page.evaluate(() => window.__why), last: await page.evaluate(() => window.__countLast) };
  r.errs = errs; return r;
}
