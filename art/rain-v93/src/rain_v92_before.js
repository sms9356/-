add({ id: 'rain', name: '우산 의전', cmd: '지부장이 비를 맞지 않게 우산을 씌워라', hint: '마우스 또는 ← → 로 우산 이동 · 젖음 게이지가 차면 실패', boss: '비가 오는군. 김사원, 차까지만 같이 가지.', time: 14, need: 9, lv: 2, icon: '☔',
  setup(root, c) {
    const k = KD(root, c), g = k.g, GY = 116, bg = BG.night(116, q => { q.fillStyle = 'rgba(159,212,255,.12)'; for (let i = 0; i < 9; i++) q.fillRect((i * 47) % 200, 122 + (i * 5) % 12, 14, 1); }), drops = [];
    for (let i = 0; i < 46; i++) drops.push({ x: rand(0, 213), y: rand(0, 137), v: rand(150, 210) });
    let bx = 14, bv = 30, chg = 0, ux = 20, wet = 0, t = 0, useMouse = false, lastM = k.mx;
    c.frame(dt => {
      t += dt; chg -= dt; /* he dawdles and doubles back, but never so long that the car is out of reach: behind schedule, he hurries */
      if (chg <= 0) { chg = rand(.45, 1.1); const lag = 14 + 172 * t / 7.8 - bx; bv = pick(lag > 24 ? [52, 60] : lag > 6 ? [34, 52, 60] : [-22, 0, 28, 34, 52, 60]) * (c.relax ? .8 : 1); }
      bx = clamp(bx + bv * dt, 8, 200); if (bx >= 186) { c.win(); return; }
      if (Math.abs(k.mx - lastM) > .5) { useMouse = true; lastM = k.mx; } const ax = k.ax(); if (ax) { useMouse = false; ux += ax * 96 * dt; } else if (useMouse) ux += clamp(k.mx - ux, -150 * dt, 150 * dt); ux = clamp(ux, 6, 207);
      const cover = Math.abs(ux - (bx + 4)) <= 9; if (!cover) { wet += (c.relax ? 34 : 48) * dt; if (Math.random() < .3) k.fx.add(bx + 4, GY - 12, '#9fd4ff', 1, 30); } else wet = Math.max(0, wet - 4 * dt);
      if (wet >= 100) { c.fail('지부장의 정장이 흠뻑 젖었습니다.\n우산이 머리 위를 벗어났습니다.'); return; }
      g.drawImage(bg, 0, 0);
      DOT.bev(g, 182, 96, 30, 20, '#2B3A55'); g.fillStyle = '#9fd4ff'; g.fillRect(186, 99, 10, 7); g.fillStyle = '#241C1A'; g.fillRect(186, 114, 7, 4); g.fillRect(203, 114, 7, 4);
      g.fillStyle = '#9fd4ff'; for (const d of drops) { d.y += d.v * dt; d.x -= 30 * dt; if (d.y > 137) { d.y = -4; d.x = rand(0, 240); } const X = Math.round(d.x), Y = Math.round(d.y); if (Math.abs(X - ux) <= 11 && Y > GY - 26 && Y < GY) continue; g.fillRect(X, Y, 1, 3); }
      k.sh(bx, GY, 9); k.im(BOSS_S[bv ? Math.floor(t * 7) % 2 : 0], bx, GY - 12, bv < 0);
      const mx2 = ux + 9; k.sh(mx2 - 4, GY, 9); k.im(Math.floor(t * 7) % 2 ? SP.meA : SP.meB, mx2 - 4, GY - 12, true);
      const U = Math.round(ux); g.fillStyle = '#241C1A'; g.fillRect(U, GY - 26, 1, 16); g.fillRect(U, GY - 10, 9, 1); g.fillRect(U - 11, GY - 27, 23, 2); g.fillRect(U - 9, GY - 29, 19, 2); g.fillRect(U - 6, GY - 31, 13, 2); g.fillStyle = '#B8402F'; g.fillRect(U - 10, GY - 27, 21, 1); g.fillRect(U - 8, GY - 29, 17, 2); g.fillRect(U - 5, GY - 30, 11, 1); g.fillStyle = '#FFFDF8'; g.fillRect(U - 3, GY - 29, 2, 2); g.fillRect(U + 4, GY - 28, 2, 1);
      DOT.bev(g, 66, 18, 82, 8, '#3a3340'); g.fillStyle = wet > 60 ? '#B8402F' : '#3a8fb7'; g.fillRect(68, 20, Math.round(78 * wet / 100), 4);
      k.fx.draw(g, dt);
    }); k.hud('젖음');
  } });
