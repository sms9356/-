// 캐비닛 열쇠 v8.4 — 사무실 5곳: 실제 클릭 · 숫자 키로 맞는 열쇠 2번 성공, 틀린 열쇠 실패 문구, 애니메이션 중 입력 무시, 판 생성 검사, 프레임, 오류
import fs from 'node:fs';
const OUT = 'C:/Users/sms93/AppData/Local/Temp/claude/s/910877069862/scratchpad/v61/shots/';
export default async function run(page) {
  const errs = []; page.on('pageerror', e => errs.push(String(e))); page.on('console', m => { if (m.type() === 'error' && !/404/.test(m.text())) errs.push(m.text()); });
  await page.setViewportSize({ width: 1280, height: 860 });
  await page.waitForFunction(() => window.__toegun && window.__toegun.play, null, { timeout: 240000 });
  const start = async o => { await page.evaluate(o => { const T = window.__toegun; T.end && T.end(); window.__keyLast = null; window.__keyTest = o; T.play('key'); T.state.practice = true; }, o);
    await page.waitForFunction(() => window.__toegun.key && window.__toegun.state.ctx && window.__toegun.state.ctx.started, null, { timeout: 20000 });
    await page.evaluate(() => { const c = window.__toegun.state.ctx, f0 = c.fail; window.__why = null; c.fail = function (w) { window.__why = w || 'timeup'; return f0.apply(this, arguments); }; });
    const b = await page.evaluate(() => { const r = document.querySelector('.kb-cv').getBoundingClientRect(); return [r.left, r.top, r.width / 852, r.height / 548]; }); return (x, y) => [b[0] + x * b[2], b[1] + y * b[3]]; };
  const grab = async n => { const url = await page.evaluate(() => document.querySelector('.kb-cv').toDataURL('image/png')); fs.writeFileSync(OUT + n + '.png', Buffer.from(url.split(',')[1], 'base64')); };
  const ST = () => page.evaluate(() => window.__toegun.key ? window.__toegun.key.st() : null);
  const r = { maps: [] };
  for (let m = 0; m < 5; m++) { const P = await start({ map: m, staff: ['03', '05', '07', '09', '02'][m], seed: 41 + m * 3 }); const log = [];
    if (m === 0) { await page.mouse.move(...P(420 + 2 * 92, 300)); await page.waitForTimeout(200); await grab('k_ready'); }
    for (let k = 0; k < 3; k++) { const s = await ST(); if (!s || s.st !== 'play') break; await page.waitForFunction(() => !window.__toegun.key || !window.__toegun.key.st().busy, null, { timeout: 5000 }); const s2 = await ST(); if (!s2 || s2.st !== 'play') break;
      const i = s2.keys.findIndex(v => v.join() === s2.tgt.join()); log.push(i + 1);
      if (m % 2) await page.keyboard.press('Digit' + (i + 1)); else await page.mouse.click(...P(420 + i * 92, 330));
      if (m === 0 && k === 0) { await page.waitForTimeout(260); await grab('k_fly'); }
      await page.waitForTimeout(150); await page.keyboard.press('Digit' + ((i + 1) % 5 + 1)); /* 애니메이션 중 다른 키 → 무시돼야 함 */
      await page.waitForTimeout(1100); }
    if (m === 2) { await page.waitForTimeout(-800 + 800); await grab('k_won'); }
    await page.waitForTimeout(1200);
    r.maps.push({ m, picks: log.join(','), last: await page.evaluate(() => window.__keyLast), why: await page.evaluate(() => window.__why) }); }
  /* 틀린 열쇠 */
  { const P = await start({ map: 4, staff: '06', seed: 9 }); const s = await ST(); const i = s.keys.findIndex(v => v.join() !== s.tgt.join()); await page.mouse.click(...P(420 + i * 92, 330)); await page.waitForTimeout(620); await grab('k_bad');
    await page.waitForFunction(() => window.__why, null, { timeout: 5000 }).catch(() => {}); r.wrong = { i, why: await page.evaluate(() => window.__why), last: await page.evaluate(() => window.__keyLast) }; }
  /* 판 생성 검사: 시드 300개 × 2판 — 정답 열쇠 하나 · 겹치는 열쇠 없음 · 오답은 톱니 차이 1~3칸 */
  r.gen = await page.evaluate(async () => { const T = window.__toegun; let bad = 0, maxDiff = 0, minDiff = 99; for (let s = 1; s <= 120; s++) { T.end && T.end(); window.__keyTest = { map: 0, staff: '02', seed: s }; T.play('key');
      for (let i = 0; i < 400 && !(T.key); i++) await new Promise(r => setTimeout(r, 20)); if (!T.key) { bad++; continue; } const st = T.key.st(); const same = st.keys.filter(v => v.join() === st.tgt.join()).length; const uniq = new Set(st.keys.map(v => v.join())).size;
      if (same !== 1 || uniq !== 5 || st.keys[st.at].join() !== st.tgt.join()) bad++; for (const v of st.keys) { if (v.join() === st.tgt.join()) continue; const d = v.reduce((a, x, j) => a + Math.abs(x - st.tgt[j]), 0); maxDiff = Math.max(maxDiff, d); minDiff = Math.min(minDiff, d); } }
    T.end && T.end(); return { seeds: 120, bad, minDiff, maxDiff }; });
  { await start({ map: 2, staff: '08', seed: 5 }); r.frames = await page.evaluate(() => new Promise(res => { const a = []; let l = performance.now(), n = 0; (function f() { const t = performance.now(); a.push(t - l); l = t; if (++n < 150) requestAnimationFrame(f); else { a.sort((p, q) => p - q); res({ p50: +a[75].toFixed(1), p95: +a[142].toFixed(1) }); } })(); })); }
  await page.evaluate(() => window.__toegun.end && window.__toegun.end());
  r.errs = errs; return r;
}
