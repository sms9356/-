// 지부장 눈 피하기 v8.7 — 사무실 5곳: 경고에 손 떼는 봇(스페이스 키 이벤트)으로 비상구까지, 실제 스페이스 · 마우스 누르기 이동, 쳐다볼 때 누르면 실패(이름 들어간 문구), '…?' 없이 쳐다보는 일 없음, 헛동작 횟수, 완화, 반응 지연 모형, 프레임, 오류
import fs from 'node:fs';
const OUT = 'C:/Users/sms93/AppData/Local/Temp/claude/s/910877069862/scratchpad/v61/shots/';
export default async function run(page) {
  const errs = []; page.on('pageerror', e => errs.push(String(e))); page.on('console', m => { if (m.type() === 'error' && !/404/.test(m.text())) errs.push(m.text()); });
  await page.setViewportSize({ width: 1280, height: 860 });
  await page.waitForFunction(() => window.__toegun && window.__toegun.play, null, { timeout: 400000 });
  const start = async (o, bot) => { await page.evaluate(([o, bot]) => { const T = window.__toegun; T.end && T.end(); window.__sneakLast = null; window.__sneakTest = o; window.__seq = []; T.play('sneak'); T.state.practice = true;
      if (bot != null) { const tok = window.__botTok = {}, t0 = performance.now(); let last = null, warnAt = -1, down = false; const key = (type) => window.dispatchEvent(new KeyboardEvent(type, { code: 'Space', key: ' ', bubbles: true }));
        (function f() { if (window.__botTok !== tok) return; const S = window.__toegun.sneak; if (!S) { if (performance.now() - t0 < 30000 && !window.__sneakLast) requestAnimationFrame(f); return; } const s = S.st(); if (s.state !== last) { window.__seq.push(s.state); last = s.state; if (s.state === 'warn') warnAt = s.t; }
          const want = s.st === 'play' && (s.state === 'work' || (s.state === 'warn' && s.t - warnAt < bot)); if (want !== down) { key(want ? 'keydown' : 'keyup'); down = want; } requestAnimationFrame(f); })(); } }, [o, bot]);
    await page.waitForFunction(() => window.__toegun.sneak && window.__toegun.state.ctx && window.__toegun.state.ctx.started, null, { timeout: 20000 });
    await page.evaluate(() => { const c = window.__toegun.state.ctx, f0 = c.fail; window.__why = null; c.fail = function (w) { window.__why = w || 'timeup'; return f0.apply(this, arguments); }; });
    const b = await page.evaluate(() => { const r = document.querySelector('.sk-cv').getBoundingClientRect(); return [r.left, r.top, r.width / 852, r.height / 548]; }); return (x, y) => [b[0] + x * b[2], b[1] + y * b[3]]; };
  const grab = async n => { const url = await page.evaluate(() => document.querySelector('.sk-cv').toDataURL('image/png')); fs.writeFileSync(OUT + n + '.png', Buffer.from(url.split(',')[1], 'base64')); };
  const ST = () => page.evaluate(() => window.__toegun.sneak ? window.__toegun.sneak.st() : null);
  const waitEnd = () => page.waitForFunction(() => window.__sneakLast, null, { timeout: 30000 }).catch(() => {});
  const r = { maps: [] };
  /* 1) 봇(경고 0.1초 뒤 손 뗌) 5곳 */
  for (let m = 0; m < 5; m++) { await start({ map: m, staff: ['03', '05', '07', '09', '02'][m], seed: 21 + m * 7 }, 0.1); const shots = {};
    for (let k = 0; k < 400; k++) { const s = await ST(); if (!s || s.st !== 'play') break;
      if (m === 0) { if (!shots.work && s.state === 'work' && s.x > 200) { shots.work = 1; await grab('n_work'); } if (!shots.warn && s.state === 'warn') { shots.warn = 1; await grab('n_warn'); } if (!shots.look && s.state === 'look' && s.lookT > .2) { shots.look = 1; await grab('n_look'); } }
      if (m === 1 && !shots.feint && s.feint) { shots.feint = 1; await grab('n_feint'); }
      await page.waitForTimeout(40); }
    if (m === 2) { await page.waitForTimeout(450); await grab('n_won'); }
    await waitEnd(); const seq = await page.evaluate(() => window.__seq.join(' '));
    r.maps.push({ m, last: await page.evaluate(() => window.__sneakLast), why: await page.evaluate(() => window.__why), lookWithoutWarn: / work look/.test(' ' + seq) || /^look/.test(seq) }); }
  await page.evaluate(() => { window.__botTok = null; });
  /* 2) 실제 스페이스 · 마우스 */
  { const P = await start({ map: 0, staff: '04', seed: 5 }); await page.waitForFunction(() => { const s = window.__toegun.sneak.st(); return s.state === 'work' && s.tm > .6; }, null, { timeout: 10000 });
    const a = await ST(); await page.keyboard.down('Space'); await page.waitForTimeout(300); await page.keyboard.up('Space'); const b = await ST();
    await page.waitForFunction(() => { const s = window.__toegun.sneak.st(); return s.state === 'work' && s.tm > .6; }, null, { timeout: 10000 }); const b2 = await ST();
    await page.mouse.move(...P(400, 300)); await page.mouse.down(); await page.waitForTimeout(300); await page.mouse.up(); const c2 = await ST();
    r.input = { space: Math.round(b.x - a.x), mouse: Math.round(c2.x - b2.x) }; }
  /* 3) 쳐다볼 때 누르고 있으면 실패 */
  { await start({ map: 3, staff: '08', seed: 9 }); await page.waitForFunction(() => { const s = window.__toegun.sneak.st(); return s.state === 'look'; }, null, { timeout: 10000 }); await page.keyboard.down('Space'); await page.waitForTimeout(400); await grab('n_bad'); await page.keyboard.up('Space'); await waitEnd(); r.caught = { why: await page.evaluate(() => window.__why) }; }
  /* 4) 쳐다본 직후 0.1초 안에 떼면 괜찮음 */
  { await start({ map: 4, staff: '06', seed: 13 }); await page.waitForFunction(() => window.__toegun.sneak.st().state === 'warn', null, { timeout: 10000 }); await page.keyboard.down('Space'); await page.waitForFunction(() => window.__toegun.sneak.st().state === 'look', null, { timeout: 5000 }); await page.waitForTimeout(30); await page.keyboard.up('Space'); await page.waitForTimeout(300); const s = await ST(); r.grace = { st: s && s.st, lookT: s && s.lookT }; }
  /* 6) 완화 */
  { await page.evaluate(() => { window.__botTok = null; window.__toegun.end && window.__toegun.end(); document.querySelector('#b-relax').click(); }); await start({ map: 1, staff: '07', seed: 3 }, 0.1); let fe = 0, warnDur = 0, wt = -1;
    for (let k = 0; k < 600; k++) { const s = await ST(); if (!s || s.st !== 'play') break; if (s.feint) fe = 1; if (s.state === 'warn' && wt < 0) wt = s.t; if (s.state === 'look' && wt >= 0 && !warnDur) warnDur = +(s.t - wt).toFixed(2); await page.waitForTimeout(30); }
    await waitEnd(); r.relax = { feint: fe, warnDur, last: await page.evaluate(() => window.__sneakLast) }; await page.evaluate(() => { window.__toegun.end && window.__toegun.end(); document.querySelector('#b-relax').click(); }); }
  { await start({ map: 2, staff: '05', seed: 8 }, 0.1); r.frames = await page.evaluate(() => new Promise(res => { const a = []; let l = performance.now(), n = 0; (function f() { const t = performance.now(); a.push(t - l); l = t; if (++n < 150) requestAnimationFrame(f); else { a.sort((p, q) => p - q); res({ p50: +a[75].toFixed(1), p95: +a[142].toFixed(1) }); } })(); })); }
  await page.evaluate(() => window.__toegun.end && window.__toegun.end());
  r.errs = errs; return r;
}
