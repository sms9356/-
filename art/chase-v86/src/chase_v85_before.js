add({ id: 'chase', name: '지부장 술래잡기', cmd: '6시 정각까지 지부장에게 잡히지 마라', hint: '방향키로 도망 (가려는 곳을 누르고 있어도 됩니다) · 책상을 사이에 두면 유리', boss: '김사원! 잠깐 얘기 좀 하지! 거기 서!', time: 14, need: 10, lv: 2, icon: '🏃',
  setup(root, c) {
    const k = KD(root, c), g = k.g, T = c.relax ? 8 : 10, desks = [[46, 44], [150, 44], [98, 74], [46, 104], [150, 104]].map(([x, y]) => ({ x, y, w: 16, h: 9 }));
    const bg = BG.top('#cfc2a8', '#d8ccb3', q => { q.fillStyle = '#2b3566'; q.fillRect(0, 0, 213, 14); desks.forEach(d => { q.fillStyle = 'rgba(36,28,26,.2)'; q.fillRect(d.x + 1, d.y + 9, 16, 2); q.drawImage(SQ.desk, d.x, d.y); }); q.drawImage(SQ.plant, 6, 18); q.drawImage(SQ.plant, 198, 120); });
    const blocked = (nx, ny) => nx < 6 || nx > 207 || ny < 28 || ny > 132 || desks.some(d => nx > d.x - 4 && nx < d.x + d.w + 4 && ny > d.y - 1 && ny < d.y + d.h + 7);
    let x = 106, y = 120, t = 0, face = false; const ch = [{ x: 106, y: 34, sp: 44, s: BOSS_S }];
    c.frame(dt => {
      t += dt; if (t >= T) { c.win(); return; } if (!c.relax && t > 4.5 && ch.length < 2) { ch.push({ x: 12, y: 34, sp: 40, s: CREW[2] }); tone(300, .1, 'square', .05); }
      let dx = k.ax(), dy = k.ay(); if (!dx && !dy && k.down) { const ex = k.mx - x, ey = k.my - (y - 6), d = Math.hypot(ex, ey); if (d > 3) { dx = ex / d; dy = ey / d; } }
      const n = Math.hypot(dx, dy) || 1; if (dx) face = dx < 0; const nx = x + dx / n * 68 * dt, ny = y + dy / n * 68 * dt; if (!blocked(nx, y)) x = nx; if (!blocked(x, ny)) y = ny;
      g.drawImage(bg, 0, 0); const ents = [{ x, y, me: true }];
      for (const q of ch) { const ex = x - q.x, ey = y - q.y, d = Math.hypot(ex, ey) || 1, sp = q.sp + t * 1.6, mx = q.x + ex / d * sp * dt, my = q.y + ey / d * sp * dt; let moved = false; if (!blocked(mx, q.y)) { q.x = mx; moved = true; } if (!blocked(q.x, my)) { q.y = my; moved = true; } if (!moved) { q.x += Math.sign(ex || 1) * sp * dt * .7; } q.f = ex < 0;
        if (d < 8) { c.fail(q.s === BOSS_S ? '지부장에게 어깨를 잡혔습니다.\n“마침 잘됐네. 이것 좀 하고 가지.”' : '한아련 비서에게 붙잡혔습니다.\n“지부장님이 찾으세요.”'); return; } ents.push(q); }
      ents.sort((a, b) => a.y - b.y).forEach(e => { k.sh(e.x - 4, e.y, 9); if (e.me) k.im(dx || dy ? (Math.floor(t * 9) % 2 ? SP.meA : SP.meB) : SP.meA, e.x - 4, e.y - 12, face); else k.im(e.s[Math.floor(t * 8) % 2], e.x - 4, e.y - 12, e.f); });
      k.hud(`6시까지 ${Math.max(0, T - t).toFixed(1)}초`);
    });
  } });