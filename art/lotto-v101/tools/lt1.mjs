// 즉석복권 v10.1 점검: 5곳 실제 드래그로 긁어 당첨, 상품 3종과 점수, 72% 전에는 안 열림(완화 · 원래 60%), 칸 구성(당첨 3 · 나머지 그림 2개씩), 확률, 조금만 긁고 가만히 → 시간 초과, 터치, 보상 · 다음 업무, 긁는 데 드는 시간, 그림, 프레임
import fs from 'fs';
const OUT = 'C:/Users/sms93/AppData/Local/Temp/claude/s/910877069862/scratchpad/v61/shots/';
export default async function run(page) {
  const errs = []; page.on('pageerror', e => errs.push(String(e)));
  await page.setViewportSize({ width: 1280, height: 860 });
  await page.waitForFunction(() => window.__toegun && window.__toegun.secret, null, { timeout: 900000 });
  const r = { maps: [] };
  const start = async (o, keep) => { await page.evaluate(([o, keep]) => { const T = window.__toegun; T.end && T.end(); window.__lottoLast = null; window.__lottoTest = o; T.secret('lotto'); if (!keep) T.state.practice = true; }, [o, keep]);
    await page.waitForFunction(() => window.__toegun.lotto && window.__toegun.state.ctx && window.__toegun.state.ctx.started, null, { timeout: 30000 });
    await page.evaluate(() => { const c = window.__toegun.state.ctx, f0 = c.fail; window.__why = null; c.fail = function (w) { window.__why = w || 'timeup'; return f0.apply(this, arguments); }; }); };
  const S = () => page.evaluate(() => window.__toegun.lotto ? window.__toegun.lotto.st() : null);
  const waitEnd = ms => page.waitForFunction(() => window.__lottoLast, null, { timeout: ms || 40000 }).catch(() => {});
  const last = async () => { const L = await page.evaluate(() => window.__lottoLast); return L && { st: L.st, win: L.win, prizeN: L.prizeN, clear: L.clear, need: L.need, t: L.t, why: await page.evaluate(() => window.__why) }; };
  const shot = async n => { const a = await page.evaluate(() => { const c = document.querySelector('.ltb-cv'); return c && c.toDataURL('image/png'); }); if (a) fs.writeFileSync(OUT + n + '.png', Buffer.from(a.split(',')[1], 'base64')); return !!a; };
  const grab = (cond, n) => page.evaluate(([cond]) => new Promise(res => { const f = () => { const K = window.__toegun.lotto; if (!K) return res(null); const s = K.st(); if (new Function('s', 'return ' + cond)(s)) return res(document.querySelector('.ltb-cv').toDataURL('image/png')); requestAnimationFrame(f); }; f(); }), [cond])
    .then(a => { if (a) fs.writeFileSync(OUT + n + '.png', Buffer.from(a.split(',')[1], 'base64')); return !!a; });
  const box = () => page.evaluate(() => { const b = document.querySelector('.ltb-cv').getBoundingClientRect(), f = window.__toegun.lotto.st().foil, k = b.width / 852; return { x: b.left + f[0] * k, y: b.top + f[1] * k, w: f[2] * k, h: f[3] * k }; });
  /* 손으로 긁듯 좌우로 왔다 갔다: stop(상태) 이 참이 되면 멈춤 */
  const scratch = async (stop, gap = 38, cb) => { const b = await box(); await page.mouse.move(b.x - 10, b.y + 20); await page.mouse.down(); let k = 0; for (let y = 20; y < b.h + 10; y += gap) { const L = k++ % 2; for (let i = 0; i <= 6; i++) await page.mouse.move(b.x + (L ? 1 - i / 6 : i / 6) * b.w, b.y + Math.min(b.h - 4, y), { steps: 2 }); await page.waitForTimeout(130); const s = await S(); if (!s || s.st !== 'play' || (stop && stop(s))) break; if (cb) await cb(s); } await page.mouse.up(); };
  const MAPS = ['desk', 'store', 'shop', 'pantry', 'stop'], RV = [.05, .3, .8, .9, .2];
  for (let m = 0; m < 5; m++) { await start({ map: MAPS[m], r: RV[m] });
    const s0 = await S(); if (m === 0) r.page = await page.evaluate(() => { const a = document.querySelector('.ltb').getBoundingClientRect(), b = document.querySelector('.ltb-cv').getBoundingClientRect(); return { stage: [Math.round(a.width), Math.round(a.height)], cv: [Math.round(b.width), Math.round(b.height)] }; });
    const cn = {}; s0.cells.forEach(k => { cn[k] = (cn[k] || 0) + 1; }); const layoutOk = cn[s0.win] === 3 && ['b', 'y', 'k'].filter(k => k !== s0.win).every(k => cn[k] === 2);
    let half = false, page1 = false; await scratch(null, 38, async s => { if (!half && s.clear > .38) { half = true; await shot('l_' + MAPS[m]); } if (m === 1 && !page1 && s.clear > .3) { page1 = true; await page.locator('.ltb').screenshot({ path: OUT + 'p_lotto.png' }); } });
    if (m === 0) await grab("s.st === 'won' && s.endT > .35", 'l_line'); if (m === 0) await grab("s.st === 'won' && s.endT > 1.5", 'l_won'); if (m === 2) await grab("s.st === 'won' && s.endT > 1.5", 'l_won2'); await waitEnd(); r.maps.push({ m: MAPS[m], layoutOk, ...(await last()) }); }
  // 65%에서 멈추면 열리지 않음 · 그대로 시간 초과
  { await start({ map: 'store', r: .5 }); await scratch(s => s.clear > .6, 22); const s = await S(); await page.waitForTimeout(600); const s2 = await S(); r.stop65 = { clear: s && s.clear, stillPlay: s2 && s2.st === 'play' }; await grab('s.t > 12.5', 'l_hurry'); await waitEnd(); r.stop65.end = await last(); }
  // 원래 기준 60%
  { await start({ map: 'store', r: .5, orig: true }); await scratch(null, 22); await waitEnd(); r.orig60 = await last(); }
  // 한 번 눌러 톡톡만 찍기(드래그 없음)
  { await start({ map: 'desk', r: .5 }); const b = await box(); await page.mouse.click(b.x + 60, b.y + 60); await page.mouse.click(b.x + 200, b.y + 160); await page.waitForTimeout(300); r.taps = (await S()).clear; }
  // 보상과 다음 업무
  { await start({ map: 'shop', r: .05 }, true); await page.evaluate(() => { window.__toegun.state.bonus = 0; }); await scratch(null); await waitEnd(); r.reward = await page.evaluate(() => ({ bonus: window.__toegun.state.bonus, mis: [...window.__toegun.state.mis] })); await page.waitForFunction(() => !window.__toegun.state.secret && window.__toegun.state.ctx && window.__toegun.state.ctx.started, null, { timeout: 30000 }).catch(() => { r.reward.next = 'no'; }); r.reward.nextIdx = await page.evaluate(() => window.__toegun.state.idx); }
  // 완화
  await page.evaluate(() => { window.__toegun.end && window.__toegun.end(); document.querySelector('#b-relax').click(); });
  { await start({ map: 'pantry', r: .3 }); const need = (await S()).need; await scratch(null, 22); await waitEnd(); r.relax = { need, ...(await last()) }; }
  await page.evaluate(() => { window.__toegun.end && window.__toegun.end(); document.querySelector('#b-relax').click(); });
  // 확률(시작만 반복)
  { const n = { b: 0, y: 0, k: 0 }, mp = new Set(); for (let i = 0; i < 24; i++) { await start(null); const s = await S(); n[s.win]++; mp.add(s.map); } r.random = { n, maps: mp.size }; }
  const FR = () => page.evaluate(() => new Promise(res => { const a = []; let l = performance.now(), k = 0; (function f() { const t = performance.now(); a.push(t - l); l = t; if (++k < 160) requestAnimationFrame(f); else { const s = a.slice(5).sort((p, q) => p - q); res({ p50: +s[s.length >> 1].toFixed(1), p95: +s[Math.floor(s.length * .95)].toFixed(1) }); } })(); }));
  r.frames = {}; for (const mp of ['shop', 'stop']) { await start({ map: mp, r: .5 }); const f = FR(); await scratch(s => s.clear > .5, 38); r.frames[mp] = await f; }
  await page.evaluate(() => { const T = window.__toegun; T.end && T.end(); window.__moleTest = { map: 'night', seed: 5 }; T.play('mole'); T.state.practice = true; }); await page.waitForFunction(() => window.__toegun.state.ctx && window.__toegun.state.ctx.started, null, { timeout: 20000 }); r.moleFrames = await FR();
  await page.evaluate(() => { window.__toegun.end && window.__toegun.end(); });
  r.errs = errs; return r;
}
