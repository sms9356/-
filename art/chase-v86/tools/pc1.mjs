// 지부장 술래잡기 v8.6.1(경비원 2명) — 사무실 5곳: 도망 봇으로 6시까지 버티기, 실제 방향키 · 대각선 · 누른 채 끌기 이동, 가만히 있으면 지부장에게 잡힘, 경비원에게 잡힘 문구, 완화(8초 · 경비원 1명), 프레임, 오류
import fs from 'node:fs';
const OUT = 'C:/Users/sms93/AppData/Local/Temp/claude/s/910877069862/scratchpad/v61/shots/';
export default async function run(page) {
  const errs = []; page.on('pageerror', e => errs.push(String(e))); page.on('console', m => { if (m.type() === 'error' && !/404/.test(m.text())) errs.push(m.text()); });
  await page.setViewportSize({ width: 1280, height: 860 });
  await page.waitForFunction(() => window.__toegun && window.__toegun.play, null, { timeout: 240000 });
  const start = async (o, bot) => { await page.evaluate(([o, bot]) => { const T = window.__toegun; T.end && T.end(); window.__chaseLast = null; window.__chaseTest = o; window.__chaseBot = null;
      if (bot) { const B = () => window.__toegun.chase, delay = bot === 'slow' ? 8 : 0, hist = [];
        window.__chaseBot = s0 => { hist.push(s0); const s = hist[Math.max(0, hist.length - 1 - delay)]; const bl = B().blocked, desks = B().desks, H = 30, dt = 1 / 60;
          const deskAt = (px, py) => desks.find(d => px > d.x - 16 && px < d.x + d.w + 16 && py > d.y - 4 && py < d.y + d.h + 28);
          const stepC = (q, px, py, sp) => { const ex = px - q.x, ey = py - q.y, d = Math.hypot(ex, ey) || 1, mx = q.x + ex / d * sp * dt, my = q.y + ey / d * sp * dt, x0 = q.x, y0 = q.y; if (!bl(mx, q.y)) q.x = mx; if (!bl(q.x, my)) q.y = my; if (Math.hypot(q.x - x0, q.y - y0) > sp * dt * .3) { q.slide = 0; return; } const v = sp * dt;
            if (Math.abs(ey) >= Math.abs(ex)) { const dk = deskAt(q.x, q.y + Math.sign(ey) * (v + 1)); const dir = q.slide || (dk ? (q.x < dk.x + dk.w / 2 ? -1 : 1) : Math.sign(ex) || 1); q.slide = dir; if (!bl(q.x + dir * v, q.y)) q.x += dir * v; else if (!bl(q.x - dir * v, q.y)) { q.slide = -dir; q.x -= dir * v; } }
            else { const dk = deskAt(q.x + Math.sign(ex) * (v + 1), q.y); const dir = q.slide || (dk ? (q.y < dk.y + (dk.h + 24) / 2 ? -1 : 1) : Math.sign(ey) || 1); q.slide = dir; if (!bl(q.x, q.y + dir * v)) q.y += dir * v; else if (!bl(q.x, q.y - dir * v)) { q.slide = -dir; q.y -= dir * v; } } };
          let best = null, bs = -1e9; for (let k = 0; k < 16; k++) { const a = k / 16 * Math.PI * 2, dx = Math.cos(a), dy = Math.sin(a); let px = s.x, py = s.y, sc = 1e9; const cs = s.ch.map(q => ({ ...q }));
            for (let j = 0; j < H; j++) { const nx = px + dx * 272 * dt, ny = py + dy * 272 * dt; if (!bl(nx, py)) px = nx; if (!bl(px, ny)) py = ny; for (const q of cs) { stepC(q, px, py, q.sp + (s.t + j * dt) * 6.4); sc = Math.min(sc, Math.hypot(px - q.x, py - q.y) - j * .3); } }
            if (sc > bs) { bs = sc; best = [dx, dy]; } } return best; }; }
      T.play('chase'); T.state.practice = true; }, [o, bot]);
    await page.waitForFunction(() => window.__toegun.chase && window.__toegun.state.ctx && window.__toegun.state.ctx.started, null, { timeout: 20000 });
    await page.evaluate(() => { const c = window.__toegun.state.ctx, f0 = c.fail; window.__why = null; c.fail = function (w) { window.__why = w || 'timeup'; return f0.apply(this, arguments); }; });
    const b = await page.evaluate(() => { const r = document.querySelector('.cz-cv').getBoundingClientRect(); return [r.left, r.top, r.width / 852, r.height / 548]; }); return (x, y) => [b[0] + x * b[2], b[1] + y * b[3]]; };
  const grab = async n => { const url = await page.evaluate(() => document.querySelector('.cz-cv').toDataURL('image/png')); fs.writeFileSync(OUT + n + '.png', Buffer.from(url.split(',')[1], 'base64')); };
  const ST = () => page.evaluate(() => window.__toegun.chase ? window.__toegun.chase.st() : null);
  const waitEnd = () => page.waitForFunction(() => window.__chaseLast, null, { timeout: 20000 }).catch(() => {});
  const r = { maps: [] };
  /* 1) 도망 봇 — 5곳 */
  for (let m = 0; m < 5; m++) { await start({ map: m, staff: ['03', '05', '07', '09', '02'][m] }, m < 3 ? true : 'slow'); let minD = 1e9, two = 0, three = 0;
    for (let k = 0; k < 120; k++) { const s = await ST(); if (!s || s.st !== 'play') break; for (const q of s.ch) minD = Math.min(minD, Math.hypot(s.x - q.x, s.y - q.y)); if (s.ch.length > 1) two = 1; if (s.ch.length > 2) three = 1;
      if (m === 1 && k === 4) await grab('c_ready'); if (m === 1 && s.t > 8.3 && !r.midShot) { r.midShot = 1; await grab('c_mid'); } if (m === 3 && s.t > 9.95 && !r.wonShot) { r.wonShot = 1; } await page.waitForTimeout(80); }
    if (m === 3) { await page.waitForTimeout(150); await grab('c_won'); }
    await waitEnd(); await page.waitForTimeout(200); r.maps.push({ m, bot: m < 3 ? 'fast' : 'slow', minD: Math.round(minD), chasers: 1 + two + three, last: await page.evaluate(() => window.__chaseLast), why: await page.evaluate(() => window.__why) }); }
  await page.evaluate(() => { window.__chaseBot = null; });
  /* 2) 실제 키 · 대각선 · 누른 채 끌기 */
  { const P = await start({ map: 0, staff: '04' }); const s0 = await ST(); await page.keyboard.down('ArrowLeft'); await page.waitForTimeout(400); await page.keyboard.up('ArrowLeft'); const s1 = await ST();
    await page.keyboard.down('ArrowUp'); await page.keyboard.down('KeyD'); await page.waitForTimeout(250); await page.keyboard.up('ArrowUp'); await page.keyboard.up('KeyD'); const s2 = await ST();
    await page.mouse.move(...P(s2.x, s2.y + 0)); await page.mouse.down(); await page.mouse.move(...P(780, 470), { steps: 3 }); await page.waitForTimeout(350); await page.mouse.up(); const s3 = await ST();
    r.input = { left: Math.round(s0.x - s1.x), diag: [Math.round(s2.x - s1.x), Math.round(s1.y - s2.y)], drag: [Math.round(s3.x - s2.x), Math.round(s3.y - s2.y)] }; }
  /* 3) 가만히 → 지부장 */
  { await start({ map: 2, staff: '06' }); await page.waitForFunction(() => !window.__toegun.chase || window.__toegun.chase.st().st !== 'play', null, { timeout: 15000 }); await page.waitForTimeout(250); await grab('c_caught'); const s = await ST(); await waitEnd(); r.still = { t: s && s.t, why: await page.evaluate(() => window.__why) }; }
  /* 4) 지부장을 멀리 붙잡아 두고 → 한아련 비서 */
  { await start({ map: 4, staff: '10' }); await page.evaluate(() => { (function pin() { const C = window.__toegun.chase; if (!C) return; const b = C._ch[0]; b.x = 820; b.y = 520; requestAnimationFrame(pin); })(); });
    await page.waitForFunction(() => !window.__toegun.chase || window.__toegun.chase.st().st !== 'play', null, { timeout: 15000 }); const s = await ST(); await waitEnd(); r.sec = { t: s && s.t, n: s && s.ch.length, why: await page.evaluate(() => window.__why) }; }
  /* 5) 완화 */
  { await page.evaluate(() => { window.__toegun.end && window.__toegun.end(); document.querySelector('#b-relax').click(); }); await start({ map: 1, staff: '07' }, true); let two = 0, T = 0;
    for (let k = 0; k < 120; k++) { const s = await ST(); if (!s || s.st !== 'play') break; T = s.T; if (s.ch.length > 1) two = 1; await page.waitForTimeout(80); }
    await waitEnd(); r.relax = { T, two, last: await page.evaluate(() => window.__chaseLast) }; await page.evaluate(() => { window.__chaseBot = null; window.__toegun.end && window.__toegun.end(); document.querySelector('#b-relax').click(); }); }
  { await start({ map: 0, staff: '08' === '08' ? '05' : '05' }, true); r.frames = await page.evaluate(() => new Promise(res => { const a = []; let l = performance.now(), n = 0; (function f() { const t = performance.now(); a.push(t - l); l = t; if (++n < 150) requestAnimationFrame(f); else { a.sort((p, q) => p - q); res({ p50: +a[75].toFixed(1), p95: +a[142].toFixed(1) }); } })(); })); }
  await page.evaluate(() => { window.__chaseBot = null; window.__toegun.end && window.__toegun.end(); });
  r.errs = errs; return r;
}
