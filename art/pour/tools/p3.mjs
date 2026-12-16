// 탕비실 커피 심부름 v7.4 — 변칙 8종 화면 · 표시선↔수면 화면 위치 일치(목표에 닿는 순간)
const Q = 'C:/Users/sms93/AppData/Local/Temp/claude/s/910877069862/scratchpad/v57/' + (process.env.PFX || 'qe_');
const W = (page, fn, arg, t) => page.waitForFunction(fn, arg, { timeout: t || 30000, polling: 16 }).then(() => true, () => false);
export default async function run(page) {
  await page.setViewportSize({ width: 1280, height: 800 });
  const errs = []; page.on('pageerror', e => errs.push(String(e).slice(0, 400))); page.on('console', m => { if (m.type() === 'error' && !/404|Failed to load resource/.test(m.text())) errs.push(m.text().slice(0, 300)); });
  await W(page, () => window.__toegun && window.__toegun.play, null, 120000);
  const P = (fn, a) => page.evaluate(fn, a);
  const ST = () => P(() => window.__toegun.pour ? window.__toegun.pour.st() : { gone: 1 });
  const shot = async n => { const el = await page.$('.stage'); if (el) await el.screenshot({ path: Q + n + '.png' }); };
  const out = { errs, runs: [] };
  const RUNS = [
    { tag: 'A', events: [null, 'tgt', 'preheat'], cups: ['logo', 'kraft', 'blue'], map: 0, disp: 0 },
    { tag: 'B', events: [null, 'conc', 'small'], cups: ['pet', 'glass', 'paper'], map: 1, disp: 3 },
    { tag: 'C', events: [null, 'big', 'wave'], cups: ['sleeve', 'paper', 'ceram'], map: 4, disp: 1 },
    { tag: 'D', events: [null, 'up', 'down'], cups: ['navy', 'pink', 'logo'], map: 3, disp: 2 }];
  for (const R of RUNS) {
    const r = { tag: R.tag, cups: [] };
    await P(() => { const T = window.__toegun; T.end && T.end(); }); await page.waitForTimeout(250);
    await P(t => { window.__pourTest = t; window.__toegun.play('pour'); }, { seed: 31, diff: 'normal', map: R.map, disp: R.disp, cups: R.cups, events: R.events, force: true });
    for (let i = 0; i < 3; i++) {
      const c = {};
      if (i > 0) { await W(page, i => window.__toegun.pour && window.__toegun.pour.st().ci === i && window.__toegun.pour.st().phase === 'swap', i); await page.waitForTimeout(i === 1 && R.events[1] === 'tgt' ? 480 : 300); await shot(R.tag + i + '_enter'); }
      c.ready = await W(page, () => window.__toegun.pour && window.__toegun.pour.st().phase === 'ready');
      const s0 = await ST(); if (!s0.cups) { r.err = { i, s0, title: await P(() => { const e = document.querySelector('#over-title, .over h2, #r-title, #w-title'); return e ? e.textContent : null; }) }; break; } c.cup = s0.cups[i]; c.f0 = s0.f;
      await page.keyboard.down('Space');
      if (R.events[i] === 'preheat') { await page.waitForTimeout(90); const s = await ST(); c.preheat = { wait: s.wait, f: s.f, stream: s.stream }; await shot(R.tag + i + '_preheat'); }
      /* 목표에 닿는 첫 프레임에서 표시선 앞쪽과 수면 앞쪽의 화면 위치 */
      await W(page, () => { const p = window.__toegun.pour, s = p.st(); if (s.f >= s.cups[s.ci].target) { window.__ringAt = p.ringScreen(); window.__ringF = s.f; return true; } return false; });
      await page.keyboard.up('Space');
      const rs = await P(() => ({ rs: window.__ringAt, f: window.__ringF }));
      c.ringFront = rs.rs.front.map(v => +v.toFixed(1)); c.surfFront = rs.rs.surf.map(v => +v.toFixed(1)); c.dy = +(rs.rs.surf[1] - rs.rs.front[1]).toFixed(2); c.fAt = rs.f;
      await page.waitForTimeout(120); if (i === 2 || R.events[i]) await shot(R.tag + i + '_judge');
      const s1 = await ST(); c.grade = s1.grades ? (s1.grades[i] || {}).grade : 'gone'; r.cups.push(c); if (!s1.grades || s1.phase === 'end') { r.endAt = i; break; }
    }
    await W(page, () => !window.__toegun.pour || window.__toegun.pour.st().phase === 'end');
    r.end = (await ST()).result || 'gone'; out.runs.push(r);
  }
  await P(() => { window.__pourTest = null; const T = window.__toegun; T.end && T.end(); });
  return out;
}
