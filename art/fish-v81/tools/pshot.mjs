import fs from 'node:fs';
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
  const grab = async (n, cond) => { const url = await page.evaluate(cond => new Promise(res => { const f = new Function('s', 'return ' + cond); (function k() { const L = window.__toegun.fish; const s = L && L.st(); if (s && f(s)) return res(document.querySelector('.fs-cv').toDataURL('image/png')); requestAnimationFrame(k); })(); }), cond); fs.writeFileSync(OUT + n + '.png', Buffer.from(url.split(',')[1], 'base64')); };
  const r = {};
  /* 보너스가 올라오는 중 · 잡동사니가 올라온 순간 사진 */
  await start({ map: 1, staff: '05', seed: 22 }); let d = await due('bonus'); await page.keyboard.press('Space');
  await grab('f_catch', "s.st === 'up' && s.got === 0 && s.hy < 110");
  await start({ map: 4, staff: '10', seed: 44 }); d = await due(1); await page.keyboard.press('Space');
  await grab('f_boot', "s.st === 'bad' && s.t > 0") ; await page.waitForTimeout(100);
  await page.waitForTimeout(1500);
  r.errs = errs; return r;
}
