// 재고 실사 v7.1 — 시간 초과 · 무작위 30판(개수 = 데이터 = 화면) · 배경 순환 · 실제 마우스로 보기 클릭 · 저사양 · 정리
const Q = 'C:/Users/sms93/AppData/Local/Temp/claude/s/910877069862/scratchpad/v54/' + (process.env.PFX || 'qa_');
const W = (page, fn, arg, t) => page.waitForFunction(fn, arg, { timeout: t || 60000, polling: 50 }).then(() => true, () => false);
export default async function run(page) {
  await page.setViewportSize({ width: 1280, height: 800 });
  const errs = []; page.on('pageerror', e => errs.push(String(e).slice(0, 400))); page.on('console', m => { if (m.type() === 'error' && !/404|Failed to load resource/.test(m.text())) errs.push(m.text().slice(0, 300)); });
  await W(page, () => window.__toegun && window.__toegun.play, null, 120000);
  const shot = async n => { const el = await page.$('.stage'); if (el) await el.screenshot({ path: Q + n + '.png' }); };
  const P = (fn, a) => page.evaluate(fn, a);
  const ST = () => P(() => window.__toegun.cubes && window.__toegun.cubes.st());
  const out = { errs };
  const start = async t => {
    await P(() => { const T = window.__toegun; if (T.end) T.end(); }); await page.waitForTimeout(300);
    await P(t => { window.__cubesTest = t; window.__toegun.play('cubes'); }, t);
    return W(page, () => window.__toegun.cubes && window.__toegun.cubes.st().phase === 'play', null, 30000);
  };
  // 1) 무작위 30판
  const maps = [], bad = [], pats = new Set(), ans = {}, frames = [];
  for (let i = 0; i < 30; i++) {
    const ok = await start(null); if (!ok) { bad.push(['start', i]); continue; }
    const s = await ST(); maps.push(s.map); pats.add(s.pattern.id); ans[s.answer] = (ans[s.answer] || 0) + 1;
    const grid = s.pattern.grid.flat().reduce((a, b) => a + b, 0);
    if (s.meshes !== s.answer || s.boxes.length !== s.answer || grid !== s.answer) bad.push(['count', i, s.meshes, s.answer, grid]);
    const o = s.options; if (o.length !== 4 || new Set(o).size !== 4 || !o.includes(s.answer) || o.some(v => v < 5 || v > 10)) bad.push(['opt', i, o]);
    const pr = await P(() => window.__toegun.cubes.proj()); if (!pr.every(([x, y]) => x > 10 && x < 842 && y > 48 && y < 476)) bad.push(['view', i, pr]);
    if (i < 3) {
      const f = await P(() => new Promise(r => { const ts = []; let last = performance.now(); const step = n => { ts.push(n - last); last = n; if (ts.length < 90) requestAnimationFrame(step); else r(ts); }; requestAnimationFrame(step); }));
      f.sort((a, b) => a - b); frames.push([+f[44].toFixed(1), +f[85].toFixed(1)]);
    }
  }
  let rep = 0; for (let i = 1; i < maps.length; i++) if (maps[i] === maps[i - 1]) rep++;
  out.random = { bad, mapRepeats: rep, maps: maps.join(' '), patterns: pats.size, answers: ans, frames };
  // 2) 실제 마우스로 보기 버튼 클릭 → 성공
  await start({ seed: 77, diff: 'normal', map: 0 });
  {
    const s = await ST(); const i = s.options.indexOf(s.answer); const b = (await page.$$('.iv-opt'))[i]; await b.hover(); await page.waitForTimeout(150); await shot('hover');
    await b.click(); out.mouseClick = (await ST()).chosen === s.answer; await page.waitForTimeout(450); await shot('pick_ok');
    await page.waitForTimeout(1500); await shot('stamp_ok');
    out.mouseWin = await W(page, () => !window.__toegun.cubes, null, 8000);
  }
  // 3) 시간 초과 → 공통 실패 화면
  await start({ seed: 88, diff: 'hard', map: 3 });
  {
    const t0 = Date.now(); out.timeout = await W(page, () => !window.__toegun.cubes || window.__toegun.cubes.st().over, null, 40000); out.timeoutSec = (Date.now() - t0) / 1000; await page.waitForTimeout(600); await shot('timeout');
    out.timeoutText = await P(() => document.body.innerText.slice(0, 300));
  }
  // 4) 저사양
  await start({ seed: 99, diff: 'easy', map: 2, low: true });
  { const a = (await ST()).angle; await page.waitForTimeout(1000); out.lowRot = +((((await ST()).angle - a) + 360) % 360).toFixed(1); await shot('low'); }
  // 5) 정리
  await P(() => { const T = window.__toegun; if (T.end) T.end(); }); await page.waitForTimeout(500);
  out.cleanup = await P(() => ({ canvases: document.querySelectorAll('.iv-3d').length, hook: !!(window.__toegun.cubes) }));
  return out;
}
