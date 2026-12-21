// 보너스 낚시 v8.1 — 낚시터 5곳: 실제 키(스페이스 · ↓) · 클릭으로 보너스 3개 낚아 성공, 잡동사니 5종 실패 문구, 판정 수치, 프레임, 오류
const OUT = 'C:/Users/sms93/AppData/Local/Temp/claude/s/910877069862/scratchpad/v61/shots/';
export default async function run(page) {
  const errs = []; page.on('pageerror', e => errs.push(String(e))); page.on('console', m => { if (m.type() === 'error' && !/404/.test(m.text())) errs.push(m.text()); });
  await page.setViewportSize({ width: 1280, height: 860 });
  await page.waitForFunction(() => window.__toegun && window.__toegun.play, null, { timeout: 60000 });
  const start = async (o) => { await page.evaluate(o => { const T = window.__toegun; T.end && T.end(); window.__fishLast = null; window.__fishTest = o; T.play('fish'); T.state.practice = true; }, o);
    await page.waitForFunction(() => window.__toegun.fish && window.__toegun.state.ctx && window.__toegun.state.ctx.started, null, { timeout: 20000 });
    await page.evaluate(() => { const c = window.__toegun.state.ctx, f0 = c.fail; window.__why = null; c.fail = function (w) { window.__why = w || 'timeup'; return f0.apply(this, arguments); }; }); };
  const stage = async n => { const el = await page.$('#game'); if (el) await el.screenshot({ path: OUT + n + '.png' }); };
  /* 페이지 안 감시자: 게임과 같은 수치로 '지금 내리면 무엇이 걸리나'를 계산해, 원하는 물건(want)이 걸리는 구간 한가운데에 알려 준다(실제 입력은 키보드 · 마우스) */
  const due = want => page.evaluate(want => new Promise(res => { const SEA = 176, DT = 1 / 60, wrap = x => ((x + 48) % 948 + 948) % 948 - 48; const t0 = performance.now();
    const out = (hx, src) => { const th = src.map(o => ({ ...o })); for (let hy = 0; ;) { hy += 384 * DT; const hit = th.find(o => Math.abs(o.x - hx) <= 32 && Math.abs(o.y - (SEA + hy)) <= 20); if (hit) return hit.type; if (SEA + hy > 512) return -1; for (const o of th) o.x = wrap(o.x + o.v * DT); } };
    (function f() { const L = window.__toegun.fish; if (!L || window.__toegun.state.ctx.over) return res(null); const s = L.st(); if (performance.now() - t0 > 20000) return res('slow');
      if (s.st === 'swing') { let hx = s.hx, hd = s.hd, a = -1; const th = s.things.map(o => ({ ...o })); let mid = null;
        for (let k = 0; k <= 120; k++) { const r = out(hx, th), ok = k < 120 && (want === 'bonus' ? r === 0 : r === want); if (ok && a < 0) a = k; if (!ok && a >= 0) { if (k - a >= 3) { mid = (a + k - 1) / 2; break; } a = -1; }
          hx += hd * 248 * DT; if (hx > 784) { hx = 784; hd = -1; } if (hx < 64) { hx = 64; hd = 1; } for (const o of th) o.x = wrap(o.x + o.v * DT); }
        if (mid != null && mid <= 2) return res({ k: mid, n: s.n }); }
      requestAnimationFrame(f); })(); }), want);
  const r = { maps: [] };
  for (let m = 0; m < 5; m++) {
    await start({ map: m, staff: ['03', '05', '07', '09', '02'][m], seed: 21 + m }); const log = [];
    for (let i = 0; i < 12; i++) { const d = await due('bonus'); if (!d || d === 'slow') { log.push(d); break; }
      if (m === 4) { const p = await page.evaluate(() => { const r = document.querySelector('.fs-cv').getBoundingClientRect(); return [r.left + r.width * .5, r.top + r.height * .7]; }); await page.mouse.click(p[0], p[1]); }
      else await page.keyboard.press(m % 2 ? 'ArrowDown' : 'Space');
      await page.waitForFunction(() => { const L = window.__toegun.fish; return !L || window.__toegun.state.ctx.over || L.st().st === 'swing' || L.st().st === 'won' || L.st().st === 'bad'; }, null, { timeout: 8000 });
      const s = await page.evaluate(() => window.__toegun.fish ? window.__toegun.fish.st() : null); log.push(s ? s.n + ':' + s.st : 'end');
      if (s && s.st === 'won') { await page.waitForTimeout(250); await stage(`f${m}_won`); break; } }
    await page.waitForTimeout(1300);
    r.maps.push({ m, log: log.join(' '), last: await page.evaluate(() => window.__fishLast), why: await page.evaluate(() => window.__why), won: await page.evaluate(() => window.__toegun.state.ctx && window.__toegun.state.ctx.over) });
  }
  /* 잡동사니 5종: 일부러 걸어서 실패 문구 확인(1 장화, 2 서류, 3 깡통, 4 청구서) */
  r.junk = [];
  for (const want of [1, 2, 3, 4]) { await start({ map: want % 5, staff: '04', seed: 40 + want }); const d = await due(want); if (!d || d === 'slow') { r.junk.push({ want, d }); continue; }
    await page.keyboard.press('Space'); await page.waitForFunction(() => window.__why, null, { timeout: 8000 }).catch(() => {});
    if (want === 4) { await page.waitForTimeout(10); await stage('f_bill'); }
    r.junk.push({ want, why: await page.evaluate(() => window.__why), last: await page.evaluate(() => window.__fishLast) }); }
  /* 줄을 내리는 동안 다시 눌러도 한 번만(누른 횟수 1) */
  await start({ map: 0, staff: '06', seed: 3 }); await page.keyboard.press('Space'); await page.waitForTimeout(60); await page.keyboard.press('Space'); await page.keyboard.press('ArrowDown');
  r.once = await page.evaluate(() => { const s = window.__toegun.fish.st(); return { casts: s.casts, st: s.st }; });
  /* 프레임 */
  await start({ map: 2, staff: '08', seed: 9 });
  r.frames = await page.evaluate(() => new Promise(res => { const a = []; let l = performance.now(), n = 0; (function f() { const t = performance.now(); a.push(t - l); l = t; if (++n < 150) requestAnimationFrame(f); else { a.sort((p, q) => p - q); res({ p50: +a[75].toFixed(1), p95: +a[142].toFixed(1) }); } })(); }));
  await page.evaluate(() => window.__toegun.end && window.__toegun.end());
  r.errs = errs; return r;
}
