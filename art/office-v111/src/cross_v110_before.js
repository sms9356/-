G.cross = { id: 'cross', name: '복도 건너기', cmd: '오가는 수레를 피해 엘리베이터까지 건너라', hint: '방향키, 또는 가려는 쪽을 클릭 · 수레에 부딪히면 실패', boss: '퇴근 시간엔 복도가 붐비지.', time: 18,
  setup(root, c) {
    const [, g] = dots(root), RH = 13, rowY = r => 122 - r * RH, lanes = [], P = 260, cols = ['#BD7A5F', '#3b5bbd', '#3D755D', '#9a566b', '#c98a1e'];
    for (let r = 1; r <= 7; r++) lanes[r] = r === 4 ? null : { n: irand(2, 3), v: (r % 2 ? 1 : -1) * (c.relax ? rand(20, 36) : rand(30, 54)), w: irand(18, 28), off: rand(0, P), col: pick(cols) };
    let px = 106, row = 0, t = 0, cd = 0;
    const bg = (() => { const cv = document.createElement('canvas'); cv.width = 213; cv.height = 137; const q = cv.getContext('2d'), R = (x, y, w, hh, c2) => { q.fillStyle = c2; q.fillRect(x, y, w, hh); };
      R(0, 0, 213, 137, '#8a6243');
      for (let r = 0; r <= 8; r++) { const y = rowY(r);
        if (r === 0) { R(0, y, 213, RH, '#5a4137'); for (let x = 0; x < 213; x += 3) R(x, y + 2 + (x % 2), 1, 1, '#4e382f'); R(66, y + 2, 81, RH - 4, '#241C1A'); R(67, y + 3, 79, RH - 6, '#3a2c28'); R(69, y + 5, 75, 1, '#B8402F'); R(69, y + RH - 6, 75, 1, '#B8402F'); for (let x = 72; x < 142; x += 6) R(x, y + 7, 3, 1, '#c9a24a'); }
        else if (r === 4) { for (let x = 0; x < 213; x += 9) { R(x, y, 9, RH, (x / 9) % 2 ? '#b98a5e' : '#b0814f'); R(x, y, 1, RH, '#946a48'); } R(0, y, 213, 1, '#d6a878'); R(0, y + RH - 1, 213, 1, '#6a4a32');
          for (let x = 12; x < 213; x += 47) { R(x, y + 6, 7, 6, '#241C1A'); R(x + 1, y + 7, 5, 4, '#BD7A5F'); R(x + 1, y + 1, 5, 5, '#2c5a45'); R(x + 2, y, 3, 3, '#4a8a6e'); R(x, y + 3, 2, 2, '#4a8a6e'); R(x + 5, y + 2, 2, 2, '#4a8a6e');
            R(x + 18, y + 5, 16, 5, '#241C1A'); R(x + 19, y + 6, 14, 2, '#3b5bbd'); R(x + 19, y + 6, 14, 1, '#6f86b8'); R(x + 20, y + 9, 1, 3, '#241C1A'); R(x + 31, y + 9, 1, 3, '#241C1A'); }
          R(196, y + 1, 7, 11, '#241C1A'); R(197, y + 2, 5, 4, '#9fc0da'); R(197, y + 6, 5, 5, '#e9e4da'); R(198, y + 7, 1, 1, '#3b5bbd'); R(200, y + 7, 1, 1, '#B8402F'); }
        else if (r === 8) { R(0, y, 213, RH, '#d8d2c6'); q.fillStyle = 'rgba(150,140,128,.4)'; for (let i = 0; i < 14; i++) q.fillRect((i * 37) % 213, y + (i * 5) % RH, 9, 1); }
        else { const ln = lanes[r];
          for (let x = 0; x < 213; x += 13) { R(x, y, 13, RH, ((x / 13 | 0) + r) % 2 ? '#e9dcc3' : '#dfd0b4'); R(x + 1, y + 1, 11, 1, 'rgba(255,255,255,.35)'); }
          R(0, y + RH - 1, 213, 1, 'rgba(138,98,67,.3)');
          if (ln) { const d = ln.v > 0 ? 1 : -1; q.fillStyle = 'rgba(138,98,67,.22)'; for (let x = 18; x < 213; x += 42) for (let k2 = 0; k2 < 3; k2++) { const xx = x + d * k2; q.fillRect(xx, y + 4 + k2, 2, 1); q.fillRect(xx, y + 8 - k2, 2, 1); } } } }
      R(0, 0, 213, rowY(8) - 3, '#e9dcc3'); for (let x = 3; x < 213; x += 8) R(x, 0, 2, rowY(8) - 3, '#e0d1b5'); R(0, rowY(8) - 4, 213, 1, '#8a6243');
      for (let x = 20; x < 213; x += 62) { const Y = rowY(8);
        R(x - 2, Y - 6, 30, RH + 6, '#241C1A'); R(x - 1, Y - 5, 28, RH + 5, '#8a94a6'); R(x - 1, Y - 5, 28, 1, '#b3bccb');
        [[x + 1, '#c9d0dc'], [x + 13, '#bcc4d2']].forEach(([dx, col]) => { R(dx, Y - 2, 12, RH + 1, col); for (let yy = Y - 1; yy < Y + RH; yy += 2) R(dx + 1, yy, 10, 1, 'rgba(255,255,255,.25)'); });
        R(x + 12, Y - 2, 1, RH + 1, '#5c6679');
        R(x + 7, Y - 11, 12, 5, '#241C1A'); R(x + 8, Y - 10, 10, 3, '#22331f'); R(x + 9, Y - 9, 1, 1, '#9be28a'); R(x + 12, Y - 10, 1, 3, '#9be28a'); R(x + 14, Y - 10, 2, 1, '#9be28a'); R(x + 14, Y - 8, 2, 1, '#9be28a');
        R(x + 28, Y + 2, 3, 5, '#241C1A'); R(x + 29, Y + 3, 1, 1, '#F2BB66'); R(x + 29, Y + 5, 1, 1, '#c9b79a'); }
      return cv; })();
    const laneX = (ln, i) => (((ln.off + i * P / ln.n + ln.v * t) % P) + P) % P - 30;
    const step = (dx, dy) => { if (c.over || cd > 0) return; cd = .07; px = clamp(px + dx * 13, 7, 206); row = clamp(row + dy, 0, 8); tone(420 + row * 30, .03, 'square', .03); if (row >= 8) c.win(); };
    c.on(window, 'keydown', e => { const m = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1], KeyA: [-1, 0], KeyD: [1, 0], KeyW: [0, 1], KeyS: [0, -1] }[e.code]; if (m) { step(m[0], m[1]); e.preventDefault(); } });
    c.on(root, 'pointerdown', e => { const p = pt(e, root), dx = p[0] / 4 - px, dy = p[1] / 4 - (rowY(row) + 6); if (Math.abs(dx) > Math.abs(dy) * 1.4) step(Math.sign(dx), 0); else step(0, dy < 0 ? 1 : -1); e.preventDefault(); });
    c.frame(dt => {
      t += dt; cd -= dt;
      const ln = lanes[row]; if (ln) for (let i = 0; i < ln.n; i++) { const x = laneX(ln, i); if (px + 4 > x && px - 4 < x + ln.w) { c.fail('수레에 치였습니다.\n“복도에서는 좌우를 살피게.”'); return; } }
      g.drawImage(bg, 0, 0);
      for (let r = 1; r <= 7; r++) { const q = lanes[r]; if (!q) continue; const y = rowY(r); for (let i = 0; i < q.n; i++) {
        const x = Math.round(laneX(q, i)), f = q.v > 0, hx = f ? x - 6 : x + q.w, wk = Math.floor(t * 6 + i) % 2;
        g.fillStyle = 'rgba(36,28,26,.22)'; g.fillRect(x + 1, y + 11, q.w - 1, 1); g.fillRect(hx + 1, y + 11, 5, 1);
        g.drawImage(crossCart(q.col, q.w), x, y - 1);
        g.fillStyle = '#241C1A'; g.fillRect(hx, y - 1, 6, 12); g.fillStyle = '#3a2c28'; g.fillRect(hx + 1, y, 4, 2); g.fillStyle = '#F1C9A5'; g.fillRect(hx + 1, y + 2, 4, 3); g.fillStyle = '#2B3A55'; g.fillRect(hx + 1, y + 5, 4, 3); g.fillStyle = '#241C1A'; g.fillRect(f ? hx + 4 : hx + 1, y + 3, 1, 1); g.fillStyle = '#2B3A55'; g.fillRect(hx + 1 + wk * 2, y + 8, 2, 2); g.fillStyle = '#F1C9A5'; g.fillRect(f ? hx + 5 : hx, y + 6, 1, 1);
      } }
      { const x = Math.round(px) - 4, y = rowY(row); g.fillStyle = 'rgba(36,28,26,.28)'; g.fillRect(x + 1, y + 12, 6, 1); g.drawImage(cd > 0 ? SP.meB : SP.meA, x, y); }
    });
  } };