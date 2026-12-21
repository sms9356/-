// 건배 타이밍 v9.6 그림 점검: 맵 5곳 헛말 중 · '건배!' 순간(멈춰서 찍기) · 성공 · 늦음 · 먼저
const OUT = 'C:/Users/sms93/AppData/Local/Temp/claude/s/910877069862/scratchpad/v61/shots/';
export default async function run(page) {
  const errs = []; page.on('pageerror', e => errs.push(String(e)));
  await page.setViewportSize({ width: 1280, height: 860 });
  await page.waitForFunction(() => window.__toegun && window.__toegun.play, null, { timeout: 900000 });
  const r = {};
  const start = async o => { await page.evaluate(o => { const T = window.__toegun; T.end && T.end(); window.__cheersLast = null; window.__cheersTest = o; T.play('cheers'); T.state.practice = true; }, o);
    await page.waitForFunction(() => window.__toegun.cheers && window.__toegun.state.ctx && window.__toegun.state.ctx.started, null, { timeout: 20000 }); };
  const shot = async n => { const b = await page.evaluate(() => { const e = document.querySelector('.chs'); if (!e) return null; const q = e.getBoundingClientRect(); return { x: q.left, y: q.top, width: q.width, height: q.height }; }); if (b && b.width) await page.screenshot({ path: OUT + n + '.png', clip: b }); };
  // 조건이 되면 그 프레임에서 멈춤 → 찍기 → 풀기
  const freezeAt = async (cond, n, act) => { await page.evaluate(([cond, act]) => new Promise(res => { const f = () => { const K = window.__toegun.cheers; if (!K) return res(); const s = K.st(); if (new Function('s', 'return ' + cond)(s)) { if (act) document.querySelector('.chs').dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true })); const C = window.__toegun.state.ctx; if (!act && C) C.pause(true); return res(); } requestAnimationFrame(f); }; f(); }), [cond, act]);
    await page.waitForTimeout(250); await shot(n); await page.evaluate(() => { const C = window.__toegun.state.ctx; if (C && !C.over) C.pause(false); }); };
  const MAPS = ['pork', 'chicken', 'sashimi', 'rooftop', 'gala'], STAFF = ['02', '04', '06', '08', '10'];
  for (let m = 0; m < 5; m++) { await start({ map: MAPS[m], seed: 3 + m, staff: STAFF[m], trick: m === 1 });
    await freezeAt('s.word && s.t > 1.6', 'd_' + MAPS[m]);
    if (m === 1) await freezeAt("s.word.startsWith('건배') && !s.go && s.word !== '건배!'", 'd_trick');
    if (m === 2) await freezeAt('s.go && s.sinceGo > .12', 'd_go');
    if (m === 0 || m === 4) { await freezeAt('s.go && s.sinceGo > .15', 'x', true); await page.waitForTimeout(150); await shot('d_won_' + MAPS[m]); await page.waitForFunction(() => !window.__toegun.cheers, null, { timeout: 20000 }).catch(() => {}); }
    if (m === 3) { await page.waitForFunction(() => { const K = window.__toegun.cheers; return !K || K.st().st !== 'play'; }, null, { timeout: 20000, polling: 'raf' }); await page.waitForTimeout(500); await shot('d_late'); }
  }
  await start({ map: 'chicken', seed: 21, staff: '03' }); await freezeAt('s.word && s.t > 1.3', 'x', true); await page.waitForTimeout(150); await shot('d_early');
  await page.evaluate(() => window.__toegun.end && window.__toegun.end());
  r.errs = errs; return r;
}
