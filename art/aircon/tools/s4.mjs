const W = (p, f, t, a) => p.waitForFunction(f, a, { timeout: t || 9000 }).catch(() => 'TIMEOUT');
export default async function run(page) {
  await W(page, () => window.__toegun, 30000);
  const U = { ac: new Set(), anims: new Set(), env: new Set(), fb: new Set(), snd: {}, used: new Set(), bubbles: new Set() };
  const merge = i => { if (!i) return; i.acSeen.forEach(x => U.ac.add(x)); i.anims.forEach(x => U.anims.add(x)); i.env.forEach(x => U.env.add(x)); i.fb.forEach(x => U.fb.add(x)); i.used.forEach(x => U.used.add(x)); for (const k in i.snd) U.snd[k] = (U.snd[k] || 0) + i.snd[k]; };
  const tgt = v => page.evaluate(v => { window.__acT = v; }, v);
  await page.evaluate(() => { let cur = null; const send = (type, code) => window.dispatchEvent(new KeyboardEvent(type, { code, bubbles: true })); window.__acT = 24;
    setInterval(() => { const a = window.__toegun.aircon; if (!a) { if (cur) send('keyup', cur); cur = null; return; } const i = a.info(); if (i.ended) { if (cur) send('keyup', cur); cur = null; return; } (window.__bub = window.__bub || new Set()); i.bubbles.forEach(b => window.__bub.add(b));
      const T = window.__acT, want = i.T > T + .3 ? 'ArrowLeft' : i.T < T - .3 ? 'ArrowRight' : null; if (want !== cur) { if (cur) send('keyup', cur); if (want) send('keydown', want); cur = want; } }, 25); });
  const runs = [];
  for (let m = 0; m < 5; m++) {
    await page.evaluate(m => { window.__airconTest = { map: m, staff: [[0, 1, 2], [3, 4, 5], [6, 7, 8], [9, 0, 5], [1, 4, 7]][m], hold: 7, start: 24 }; window.__toegun.play('aircon'); }, m);
    await W(page, () => window.__toegun.aircon, 15000);
    for (const [v, ms] of [[24, 5500], [21.6, 3000], [19.9, 2600], [24, 1200], [26.4, 3000], [28.3, 2600], [24, 400]]) { await tgt(v); await page.waitForTimeout(ms); const i = await page.evaluate(() => window.__toegun.aircon && window.__toegun.aircon.info()); merge(i); }
    if (m === 4) { await tgt(17); await W(page, () => { const a = window.__toegun.aircon; return !a || a.info().ended; }, 20000); await page.waitForTimeout(700); merge(await page.evaluate(() => window.__toegun.aircon && window.__toegun.aircon.info())); }
    else { await tgt(24); await W(page, () => { const a = window.__toegun.aircon; return !a || a.info().ended; }, 30000); await page.waitForTimeout(900); const i = await page.evaluate(() => window.__toegun.aircon && window.__toegun.aircon.info()); merge(i); runs.push(i && i.result); }
    await page.waitForTimeout(1500);
  }
  U.bubbles = await page.evaluate(() => [...(window.__bub || [])]);
  return { runs, ac: [...U.ac], acN: U.ac.size, anims: [...U.anims], animN: U.anims.size, env: [...U.env], envN: U.env.size, fb: [...U.fb], snd: U.snd, sndN: Object.keys(U.snd).length, used: U.used.size, bubbles: U.bubbles.length };
}
