// 지부장 두더지 v8.9 점검: 페이지에 무대 크기로 보이는지, 봇 5곳 성공, 직원 누르면 실패 문구, 실제 마우스 · 숫자 키, 빈자리 누름, 완화, 반응 시간별 성공, 프레임, 그림
import fs from 'node:fs';
const OUT = 'C:/Users/sms93/AppData/Local/Temp/claude/s/910877069862/scratchpad/v61/shots/';
export default async function run(page) {
  const errs = []; page.on('pageerror', e => errs.push(String(e)));
  await page.setViewportSize({ width: 1280, height: 860 });
  await page.waitForFunction(() => window.__toegun && window.__toegun.play, null, { timeout: 900000 });
  const r = { maps: [], react: {} };
  // bot: 반응 시간(초) — 지부장만 누름. null이면 봇 없음
  const start = async (o, react) => { await page.evaluate(([o, react]) => { const T = window.__toegun; T.end && T.end(); window.__moleLast = null; window.__moleTest = o; T.play('mole'); T.state.practice = true;
      const tok = window.__botTok = {}, t0 = performance.now();
      if (react != null) (function f() { if (window.__botTok !== tok) return; const Mo = window.__toegun.mole; if (!Mo) { if (performance.now() - t0 < 30000 && !window.__moleLast) requestAnimationFrame(f); return; }
        const s = Mo.st(); if (s.st !== 'play') return; const cv = document.querySelector('.whk-cv'), rc = cv.getBoundingClientRect();
        s.holes.forEach((h, i) => { if (h.kind === 'boss' && !h.hit && h.age >= react) { const [x, y] = Mo.hole(i); cv.dispatchEvent(new PointerEvent('pointerdown', { clientX: rc.left + x / 852 * rc.width, clientY: rc.top + y / 548 * rc.height, bubbles: true, cancelable: true })); } });
        requestAnimationFrame(f); })(); }, [o, react]);
    await page.waitForFunction(() => window.__toegun.mole && window.__toegun.state.ctx && window.__toegun.state.ctx.started, null, { timeout: 20000 });
    await page.evaluate(() => { const c = window.__toegun.state.ctx, f0 = c.fail; window.__why = null; c.fail = function (w) { window.__why = w || 'timeup'; return f0.apply(this, arguments); }; }); };
  const ST = () => page.evaluate(() => window.__toegun.mole ? window.__toegun.mole.st() : null);
  const waitEnd = () => page.waitForFunction(() => window.__moleLast, null, { timeout: 40000 }).catch(() => {});
  const grab = async n => { const url = await page.evaluate(() => document.querySelector('.whk-cv').toDataURL('image/png')); fs.writeFileSync(OUT + n + '.png', Buffer.from(url.split(',')[1], 'base64')); };
  const box = () => page.evaluate(() => { const rc = document.querySelector('.whk-cv').getBoundingClientRect(), s = document.querySelector('.whk').getBoundingClientRect(); return { c: [rc.left, rc.top, rc.width / 852, rc.height / 548], stage: [Math.round(s.width), Math.round(s.height)] }; });
  const MAPS = ['morning', 'lunch', 'dev', 'night', 'friday'];
  for (let m = 0; m < 5; m++) { await start({ map: MAPS[m], seed: 3 + m }, .35);
    await page.waitForFunction(() => { const s = window.__toegun.mole && window.__toegun.mole.st(); return s && s.holes.filter(h => h.kind && h.age > .12).length >= 2; }, null, { timeout: 20000 }).catch(() => {}); await grab('m_' + MAPS[m]); if (m === 0) { r.page = await box(); await page.screenshot({ path: OUT + 'm_page.png' }); }
    await waitEnd(); r.maps.push({ m: MAPS[m], last: await page.evaluate(() => window.__moleLast), why: await page.evaluate(() => window.__why) }); }
  // 직원 누름 → 실패(실제 마우스)
  { await start({ map: 'dev', seed: 9 }); await page.waitForFunction(() => { const s = window.__toegun.mole.st(); return s.holes.some(h => h.kind === 'jr' && h.age > .15); }, null, { timeout: 20000 });
    const i = await page.evaluate(() => window.__toegun.mole.st().holes.findIndex(h => h.kind === 'jr' && h.age > .15)), [x, y] = await page.evaluate(i => window.__toegun.mole.hole(i), i), b = await box();
    await page.mouse.click(b.c[0] + x * b.c[2], b.c[1] + y * b.c[3]); await page.waitForTimeout(400); await grab('m_bad'); await waitEnd(); r.staff = { last: await page.evaluate(() => window.__moleLast), why: await page.evaluate(() => window.__why) }; }
  // 실제 마우스로 지부장 · 빈자리, 실제 숫자 키
  { await start({ map: 'lunch', seed: 12 }); const b = await box(); const KEYN = ['7', '8', '9', '4', '5', '6', '1', '2', '3'];
    await page.waitForFunction(() => window.__toegun.mole.st().holes.some(h => h.kind === 'boss' && !h.hit && h.age > .15), null, { timeout: 20000 });
    let i = await page.evaluate(() => window.__toegun.mole.st().holes.findIndex(h => h.kind === 'boss' && !h.hit && h.age > .15)); let [x, y] = await page.evaluate(i => window.__toegun.mole.hole(i), i);
    await page.mouse.click(b.c[0] + x * b.c[2], b.c[1] + y * b.c[3]); await page.waitForTimeout(100); const g1 = (await ST()).got;
    const e = await page.evaluate(() => window.__toegun.mole.st().holes.findIndex(h => !h.kind)); [x, y] = await page.evaluate(i => window.__toegun.mole.hole(i), e); await page.mouse.click(b.c[0] + x * b.c[2], b.c[1] + y * b.c[3]); await page.waitForTimeout(100); const s2 = await ST();
    await page.waitForFunction(() => window.__toegun.mole.st().holes.some(h => h.kind === 'boss' && !h.hit && h.age > .15), null, { timeout: 20000 });
    i = await page.evaluate(() => window.__toegun.mole.st().holes.findIndex(h => h.kind === 'boss' && !h.hit && h.age > .15)); await page.keyboard.press('Digit' + KEYN[i]); await page.waitForTimeout(100); const g3 = (await ST()).got;
    r.input = { mouseBoss: g1, emptyClick: { got: s2.got, st: s2.st }, digitKey: { key: KEYN[i], got: g3 } }; await page.evaluate(() => window.__toegun.end && window.__toegun.end()); }
  // 이긴 장면
  { await start({ map: 'friday', seed: 2 }, .3); await page.waitForFunction(() => { const s = window.__toegun.mole && window.__toegun.mole.st(); return s && s.st === 'won'; }, null, { timeout: 30000 }).catch(() => {}); await page.waitForTimeout(400); await grab('m_won'); await waitEnd(); }
  // 반응 시간별(봇, 사람 아님)
  for (const rt of [.5, .7, .85]) { const res = []; for (let k = 0; k < 4; k++) { await start({ map: k % 5, seed: 30 + k }, rt); await waitEnd(); const l = await page.evaluate(() => window.__moleLast); res.push(l && l.st + ':' + l.got); } r.react[rt] = res; }
  // 완화
  { await page.evaluate(() => { window.__toegun.end && window.__toegun.end(); document.querySelector('#b-relax').click(); }); await start({ map: 'night', seed: 11 }, .35); const s = await ST(); await waitEnd();
    r.relax = { up: s.up, gap: s.gap, last: await page.evaluate(() => window.__moleLast) }; await page.evaluate(() => { window.__toegun.end && window.__toegun.end(); document.querySelector('#b-relax').click(); }); }
  // 프레임
  { await start({ map: 'night', seed: 5 }, .35); r.frames = await page.evaluate(() => new Promise(res => { const a = []; let last = performance.now(), k = 0; (function f() { const t = performance.now(); a.push(t - last); last = t; if (++k < 200) requestAnimationFrame(f); else { const s = a.slice(5).sort((p, q) => p - q); res({ p50: +s[s.length >> 1].toFixed(1), p95: +s[Math.floor(s.length * .95)].toFixed(1) }); } })(); })); await page.evaluate(() => window.__toegun.end && window.__toegun.end()); }
  return { ...r, errs };
}
