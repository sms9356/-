add({ id: 'jegi', name: '워크숍 제기차기', cmd: '제기가 발에 닿는 순간 차 올려라', hint: '클릭 또는 스페이스 · 너무 일찍 차면 헛발질 · 땅에 떨어지면 실패', boss: '워크숍 제기차기! 여덟 개는 차야지.', time: 18, need: 10.6, lv: 2, icon: '🪶',
  setup(root, c) {
    const k = KD(root, c), g = k.g, need = c.relax ? 6 : 8, GY = 116, bg = BG.grass();
    let hh = 8, vy = 150, n = 0, lock = 0, kick = 0, t = 0, hold = .8; k.hud(`찬 횟수 0 / ${need}`);
    const tryKick = () => { if (lock > 0) return; kick = .16; if (hh <= 13 && vy < 0) { vy = rand(112, 146); n++; k.hud(`찬 횟수 ${n} / ${need}`); tone(500 + n * 40, .05, 'square', .05); k.fx.add(116, GY - 8, ['#F2BB66', '#FFFDF8'], 6, 40); if (n >= need) c.after(300, () => c.win()); } else { lock = .38; sfx.tap(); } };
    k.onTap = tryKick; k.onKey = code => { if (code === 'Space' || code === 'ArrowUp') tryKick(); };
    c.frame(dt => {
      t += dt; lock = Math.max(0, lock - dt); kick = Math.max(0, kick - dt);
      hold = Math.max(0, hold - dt); if (n < need && !hold) { vy -= 250 * dt; hh += vy * dt; if (hh <= 0) { c.fail(`제기가 땅에 떨어졌습니다.\n찬 횟수 ${n} / ${need}`); return; } }
      g.drawImage(bg, 0, 0);
      [[30, CREW[0]], [50, CREW[3]], [166, CREW[5]], [186, BOSS_S]].forEach(([x, s], i) => { k.sh(x, GY, 9); k.im(s[Math.floor(t * 2 + i) % 2], x, GY - 12); });
      g.fillStyle = 'rgba(36,28,26,.25)'; g.fillRect(98, GY, 16, 2); g.drawImage(kick > 0 ? SP.meB : SP.meA, 96, GY - 24, 16, 24); if (kick > 0) { g.fillStyle = '#241C1A'; g.fillRect(111, GY - 8, 7, 4); g.fillStyle = '#2B3A55'; g.fillRect(112, GY - 7, 5, 2); }
      const jy = Math.round(GY - 6 - hh), jx = 116; g.fillStyle = 'rgba(36,28,26,.2)'; g.fillRect(jx - 2, GY, 5, 1);
      g.fillStyle = '#B8402F'; g.fillRect(jx - 3, jy - 7, 1, 4); g.fillStyle = '#F2BB66'; g.fillRect(jx - 1, jy - 8, 1, 5); g.fillStyle = '#3b5bbd'; g.fillRect(jx + 1, jy - 8, 1, 5); g.fillStyle = '#3D755D'; g.fillRect(jx + 3, jy - 7, 1, 4); g.fillStyle = '#241C1A'; g.fillRect(jx - 3, jy - 3, 7, 4); g.fillStyle = '#c9d0dc'; g.fillRect(jx - 2, jy - 2, 5, 2);
      g.fillStyle = hh <= 13 && vy < 0 ? '#3D755D' : 'rgba(255,253,248,.5)'; g.fillRect(124, GY - 19, 2, 13);
      if (lock > 0) k.txt('헛발질', 104, GY - 30, '#B8402F');
      k.fx.draw(g, dt);
    });
