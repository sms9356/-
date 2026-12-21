// 경비원 2 시간 · 속도 비교: 반응 지연 무작위(2~9프레임) 봇 6판씩
export default async function run(page) {
  await page.setViewportSize({ width: 1280, height: 860 });
  await page.waitForFunction(() => window.__toegun && window.__toegun.play, null, { timeout: 240000 });
  const start = async (o, bot) => { await page.evaluate(([o, bot]) => { const T = window.__toegun; T.end && T.end(); window.__chaseLast = null; window.__chaseTest = o; window.__chaseBot = null;
      if (bot) { const B = () => window.__toegun.chase, delay = typeof bot === 'number' ? bot : bot === 'slow' ? 8 : 0, hist = [];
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
  const out = {};
  for (const g2 of [[7.5, 130], [8, 140], [7, 120], [8, 150]]) { const res = [];
    for (let k = 0; k < 6; k++) { await start({ map: k % 5, staff: '03', g2 }, 2 + k + (k > 3 ? 2 : 0)); await page.waitForFunction(() => window.__chaseLast, null, { timeout: 20000 }).catch(() => {}); const l = await page.evaluate(() => window.__chaseLast); res.push(l ? (l.st === 'won' ? 'W' : l.t) : '?'); }
    out[g2.join('/')] = res; }
  await page.evaluate(() => { window.__chaseBot = null; window.__toegun.end && window.__toegun.end(); }); return out;
}
