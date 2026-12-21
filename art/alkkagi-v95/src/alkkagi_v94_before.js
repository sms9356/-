add({ id: 'alkkagi', name: '책상 알까기', cmd: '검은 돌을 전부 책상 밖으로 튕겨 내라', hint: '흰 돌을 뒤로 끌었다 놓으면 발사 · 네 번 · 흰 돌이 떨어지면 실패', boss: '점심 내기 알까기 한 판. 지면 야근이야.', time: 26, lv: 3, icon: '⚫',
  setup(root, c) {
    const k = KD(root, c), g = k.g, B = { x0: 34, y0: 26, x1: 179, y1: 124 }, R = 6;
    const bg = DOT.pre(q => { q.fillStyle = '#4B3B35'; q.fillRect(0, 0, 213, 137); q.fillStyle = '#2b3566'; q.fillRect(0, 0, 213, 14); DOT.bev(q, B.x0 - 2, B.y0 - 2, B.x1 - B.x0 + 4, B.y1 - B.y0 + 4, '#c09163', '#d9ad7c', '#8a6243'); q.fillStyle = 'rgba(70,45,28,.3)'; for (let y = B.y0 + 9; y < B.y1; y += 12) q.fillRect(B.x0, y, B.x1 - B.x0, 1); });
    const st = [{ x: 60, y: 75, vx: 0, vy: 0, me: true }]; const nb = c.relax ? 2 : 3; for (let i = 0; i < nb; i++) st.push({ x: rand(112, 160), y: 40 + i * (70 / (nb - 1 || 1)) + rand(-6, 6), vx: 0, vy: 0 });
    let shots = 4, aim = null, moving = false, ended = false; const show = () => k.hud(`남은 돌 ${st.filter(s => !s.me && !s.out).length} · 기회 ${shots}`); show();
    k.onTap = (x, y) => { const m = st[0]; if (!moving && !ended && shots > 0 && Math.hypot(x - m.x, y - m.y) < 14) aim = true; };
    k.onUp = (x, y) => { if (!aim) return; aim = null; const m = st[0], dx = m.x - x, dy = m.y - y, d = Math.hypot(dx, dy); if (d < 5) return; const p = Math.min(d, 46) * 6.2; m.vx = dx / d * p; m.vy = dy / d * p; shots--; moving = true; show(); tone(220, .06, 'square', .05); };
    c.frame(dt => {
      if (moving) { let any = false;
        for (const s of st) { if (s.out) continue; s.x += s.vx * dt; s.y += s.vy * dt; const f = Math.max(0, 1 - 1.7 * dt); s.vx *= f; s.vy *= f; if (Math.hypot(s.vx, s.vy) < 7) s.vx = s.vy = 0; else any = true; if (s.x < B.x0 || s.x > B.x1 || s.y < B.y0 || s.y > B.y1) { s.out = true; s.vx = s.vy = 0; k.fx.add(s.x, s.y, s.me ? '#FFFDF8' : '#241C1A', 8, 50); tone(s.me ? 140 : 620, .08, 'square', .05); show(); } }
        for (let i = 0; i < st.length; i++) for (let j = i + 1; j < st.length; j++) { const a = st[i], b = st[j]; if (a.out || b.out) continue; const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy); if (d > 0 && d < R * 2) { const nx = dx / d, ny = dy / d, rel = (a.vx - b.vx) * nx + (a.vy - b.vy) * ny; if (rel > 0) { a.vx -= rel * nx; a.vy -= rel * ny; b.vx += rel * nx; b.vy += rel * ny; tone(700, .02, 'square', .04); } const ov = R * 2 - d; a.x -= nx * ov / 2; a.y -= ny * ov / 2; b.x += nx * ov / 2; b.y += ny * ov / 2; } }
        if (!any) { moving = false; const left = st.filter(s => !s.me && !s.out).length; if (st[0].out) { ended = true; c.fail('내 돌이 책상 밖으로 떨어졌습니다.'); return; } if (!left) { ended = true; c.win(); return; } if (shots <= 0) { ended = true; c.fail(`기회를 다 썼습니다.\n검은 돌이 ${left}개 남았습니다.`); return; } } }
      g.drawImage(bg, 0, 0);
      const m = st[0];
      if (aim && k.down) { const dx = m.x - k.mx, dy = m.y - k.my, d = Math.hypot(dx, dy) || 1, p = Math.min(d, 46); g.fillStyle = '#F2BB66'; for (let i = 1; i <= 6; i++) g.fillRect(Math.round(m.x + dx / d * p * i * .5), Math.round(m.y + dy / d * p * i * .5), 2, 2); g.fillStyle = '#B8402F'; g.fillRect(Math.round(m.x - dx / d * p) - 1, Math.round(m.y - dy / d * p) - 1, 3, 3); }
      for (const s of st) { if (s.out) continue; const X = Math.round(s.x), Y = Math.round(s.y); g.fillStyle = 'rgba(36,28,26,.3)'; g.beginPath(); g.arc(X + 1, Y + 2, R, 0, 7); g.fill(); g.fillStyle = '#241C1A'; g.beginPath(); g.arc(X, Y, R, 0, 7); g.fill(); g.fillStyle = s.me ? '#FFFDF8' : '#3a3340'; g.beginPath(); g.arc(X, Y, R - 1, 0, 7); g.fill(); g.fillStyle = s.me ? '#c9b79a' : '#6a625c'; g.fillRect(X - 3, Y - 3, 2, 2); }
      k.fx.draw(g, dt);
    });
  } });
