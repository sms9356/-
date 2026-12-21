add({ id: 'slice', name: '기밀문서 파쇄', cmd: '빨간 기밀문서만 그어서 파쇄하라', hint: '마우스를 누른 채 문서 위로 긋기 · 초록 “내 연차신청서”를 자르면 실패', boss: '퇴근 전에 기밀문서는 파쇄하고 가게.', time: 19, lv: 2, icon: '✂️',
  setup(root, c) {
    const k = KD(root, c), g = k.g, need = c.relax ? 5 : 7, docs = [], trail = [], bg = BG.office(118, [22, 92, 162], q => { DOT.bev(q, 76, 100, 60, 30, '#5c6679'); q.fillStyle = '#241C1A'; q.fillRect(82, 104, 48, 3); });
    let n = 0, next = .5, t = 0, lx = k.mx, ly = k.my; const show = () => k.hud(`파쇄 ${n} / ${need}`); show();
    c.frame(dt => {
      t += dt; next -= dt; if (next <= 0) { next = rand(.5, .95); const x = rand(30, 183); docs.push({ x, y: 140, vx: (106 - x) * rand(.2, .7), vy: -rand(150, 178), mine: Math.random() < .27, r: rand(0, 6), vr: rand(-3, 3) }); }
      const mvd = k.down && Math.hypot(k.mx - lx, k.my - ly) > .8; if (k.down) { trail.push([k.mx, k.my, .16]); }
      g.drawImage(bg, 0, 0);
      for (let i = docs.length - 1; i >= 0; i--) { const d = docs[i]; d.vy += 170 * dt; d.x += d.vx * dt; d.y += d.vy * dt; d.r += d.vr * dt; if (d.y > 150) { docs.splice(i, 1); continue; }
        if (mvd) { const ax = lx, ay = ly, bx = k.mx, by = k.my, vx = bx - ax, vy = by - ay, L = vx * vx + vy * vy || 1, u = clamp(((d.x - ax) * vx + (d.y - ay) * vy) / L, 0, 1); if (Math.hypot(ax + vx * u - d.x, ay + vy * u - d.y) < 9) { if (d.mine) { c.fail('내 연차신청서를 파쇄했습니다.\n다음 달 휴가가 종잇조각이 됐습니다.'); return; } n++; show(); tone(800, .04, 'sawtooth', .04); k.fx.add(d.x, d.y, ['#FFFDF8', '#c9b79a', '#B8402F'], 14, 80); docs.splice(i, 1); if (n >= need) { c.win(); return; } continue; } }
        const X = Math.round(d.x), Y = Math.round(d.y), w = Math.round(6 + Math.abs(Math.cos(d.r)) * 4); DOT.bev(g, X - w, Y - 9, w * 2, 18, '#FFFDF8', '#fff', '#c9b79a'); g.fillStyle = d.mine ? '#3D755D' : '#B8402F'; g.fillRect(X - w + 2, Y - 7, w * 2 - 4, 4); g.fillStyle = '#c9b79a'; g.fillRect(X - w + 2, Y - 1, w * 2 - 4, 1); g.fillRect(X - w + 2, Y + 3, w * 2 - 6, 1); }
      for (let i = trail.length - 1; i >= 0; i--) { const p = trail[i]; p[2] -= dt; if (p[2] <= 0) { trail.splice(i, 1); continue; } g.fillStyle = p[2] > .08 ? '#FFFDF8' : '#9fd4ff'; g.fillRect(Math.round(p[0]) - 1, Math.round(p[1]) - 1, 2, 2); }
      lx = k.mx; ly = k.my; k.fx.draw(g, dt);
    });
  } });