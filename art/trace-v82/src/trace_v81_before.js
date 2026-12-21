add({ id: 'trace', name: '대리 서명', cmd: '지부장의 서명을 선을 따라 그대로 그려라', hint: '초록 점에서 마우스를 누른 채 점선을 따라 끝까지 · 선을 벗어나거나 손을 떼면 실패', boss: '결재는 자네가 대신 사인하게. 똑같이.', time: 18, lv: 2, icon: '✍️',
  setup(root, c) {
    const k = KD(root, c), g = k.g, tol = c.relax ? 11 : 8, cp = [[26, rand(60, 100)]], pts = [];
    for (let i = 1; i <= 6; i++) cp.push([26 + i * 27, i % 2 ? rand(34, 62) : rand(86, 118)]); cp.push([196, rand(60, 96)]);
    for (let i = 0; i < cp.length - 1; i++) { const p0 = cp[Math.max(0, i - 1)], p1 = cp[i], p2 = cp[i + 1], p3 = cp[Math.min(cp.length - 1, i + 2)]; for (let s = 0; s < 16; s++) { const u = s / 16, u2 = u * u, u3 = u2 * u; pts.push([.5 * (2 * p1[0] + (p2[0] - p0[0]) * u + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * u2 + (3 * p1[0] - p0[0] - 3 * p2[0] + p3[0]) * u3), .5 * (2 * p1[1] + (p2[1] - p0[1]) * u + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * u2 + (3 * p1[1] - p0[1] - 3 * p2[1] + p3[1]) * u3)]); } }
    pts.push(cp[cp.length - 1]);
    const bg = DOT.pre(q => { q.fillStyle = '#b98a5e'; q.fillRect(0, 0, 213, 137); DOT.bev(q, 8, 16, 197, 116, '#FFFDF8', '#fff', '#c9b79a'); q.fillStyle = '#c9b79a'; q.fillRect(16, 124, 181, 1); q.fillStyle = '#241C1A'; pts.forEach(([x, y], i) => { if (i % 2 === 0) q.fillRect(Math.round(x), Math.round(y), 1, 1); }); });
    let idx = 0, drawing = false, ink = []; k.hud('초록 점에서 시작');
    k.onTap = (x, y) => { if (Math.hypot(x - pts[0][0], y - pts[0][1]) <= 9) { drawing = true; idx = 0; ink = []; k.hud('선을 따라 끝까지'); } };
    k.onUp = () => { if (drawing && idx < pts.length - 2) { drawing = false; c.fail('서명 도중에 펜을 뗐습니다.\n한 번에 끝까지 그려야 합니다.'); } };
    c.frame(dt => {
      if (drawing && !c.over) { let best = 1e9; for (let i = idx; i < Math.min(pts.length, idx + 14); i++) { const d = Math.hypot(k.mx - pts[i][0], k.my - pts[i][1]); if (d < best) best = d; if (d <= 5) idx = i; }
        ink.push([k.mx, k.my]); if (best > tol) { drawing = false; c.fail('서명이 선을 벗어나 삐뚤어졌습니다.\n누가 봐도 위조입니다.'); return; } if (idx >= pts.length - 2) { drawing = false; sfx.ok(); c.after(300, () => c.win()); } }
      g.drawImage(bg, 0, 0);
      g.fillStyle = '#2B3A55'; for (const [x, y] of ink) g.fillRect(Math.round(x) - 1, Math.round(y) - 1, 2, 2);
      const s = pts[0], e = pts[pts.length - 1]; g.fillStyle = '#3D755D'; g.fillRect(Math.round(s[0]) - 3, Math.round(s[1]) - 3, 7, 7); g.fillStyle = '#B8402F'; g.fillRect(Math.round(e[0]) - 3, Math.round(e[1]) - 3, 7, 7); g.fillStyle = '#FFFDF8'; g.fillRect(Math.round(s[0]) - 1, Math.round(s[1]) - 1, 3, 3); g.fillRect(Math.round(e[0]) - 1, Math.round(e[1]) - 1, 3, 3);
      const nx = pts[Math.min(pts.length - 1, idx + 6)]; if (drawing) { g.fillStyle = '#F2BB66'; g.fillRect(Math.round(nx[0]) - 1, Math.round(nx[1]) - 1, 3, 3); }
      const X = Math.round(k.mx), Y = Math.round(k.my); g.fillStyle = '#241C1A'; g.fillRect(X, Y - 1, 2, 2); g.fillRect(X + 2, Y - 4, 3, 3); g.fillRect(X + 4, Y - 7, 4, 4); g.fillStyle = '#F2BB66'; g.fillRect(X + 5, Y - 6, 2, 2);
    });
  } });