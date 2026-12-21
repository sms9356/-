add({ id: 'shake', name: '토너 흔들기', cmd: '토너를 마구 흔들어 게이지를 채워라', hint: '마우스를 좌우로 빠르게 흔들기 (또는 ← → 번갈아 연타)', boss: '토너 부족이라네. 흔들면 몇 장 더 나와.', time: 10, lv: 1, icon: '🫨',
  setup(root, c) {
    const k = KD(root, c), g = k.g, bg = BG.office(112, [20, 164], q => { DOT.bev(q, 70, 78, 72, 34, '#c9d0dc'); DOT.bev(q, 78, 84, 30, 10, '#241C1A'); q.fillStyle = '#B8402F'; q.fillRect(114, 86, 4, 4); DOT.bev(q, 74, 70, 64, 9, '#8a94a6'); });
    let gauge = 0, lx = k.mx, ldir = 0, lastKey = 0, off = 0, t = 0;
    k.onKey = code => { const d = k.dir(code); if (d && d[0] && d[0] !== lastKey) { lastKey = d[0]; gauge += c.relax ? 8 : 6; off = d[0] * 8; tone(200 + gauge * 5, .03, 'square', .03); } };
    c.frame(dt => {
      t += dt; const dx = k.mx - lx; lx = k.mx; if (Math.abs(dx) > .4) { const d = Math.sign(dx); gauge += Math.min(14, Math.abs(dx)) * (c.relax ? .5 : .38); off = clamp(off + dx * .6, -12, 12); if (d !== ldir) { ldir = d; tone(200 + gauge * 5, .02, 'square', .025); } if (Math.random() < .3) k.fx.add(106 + off + rand(-14, 14), 50, ['#241C1A', '#3a3340'], 1, 25); }
      gauge = Math.max(0, gauge - 10 * dt); off *= 1 - 8 * dt; if (gauge >= 100) { c.win(); return; }
      g.drawImage(bg, 0, 0); if (Math.floor(t * 4) % 2) { g.fillStyle = '#ff8a5c'; g.fillRect(82, 87, 22, 4); }
      const X = Math.round(106 + off), Y = 40 + Math.round(Math.abs(off) * .3); DOT.bev(g, X - 26, Y, 52, 16, '#3a3340', '#5c6679', '#241C1A'); DOT.bev(g, X - 30, Y + 3, 6, 10, '#8a94a6'); DOT.bev(g, X + 24, Y + 3, 6, 10, '#8a94a6'); g.fillStyle = '#F2BB66'; g.fillRect(X - 14, Y + 3, 28, 10); k.txt('토너', X, Y + 12, '#241C1A');
      DOT.bev(g, 40, 120, 133, 10, '#3a3340'); g.fillStyle = gauge > 70 ? '#3D755D' : '#F2BB66'; g.fillRect(42, 122, Math.round(129 * Math.min(1, gauge / 100)), 6);
      k.fx.draw(g, dt);
    }); k.hud('흔들어!');
  } });
