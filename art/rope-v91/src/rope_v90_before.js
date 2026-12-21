add({ id: 'rope', name: '단체 줄넘기', cmd: '줄이 발밑을 지날 때 뛰어넘어라', hint: '클릭 또는 스페이스로 점프 · 줄에 걸리면 실패', boss: '워크숍 단체 줄넘기! 김사원이 가운데야.', time: 20, need: 10.9, lv: 2, icon: '🪢',
  setup(root, c) {
    const k = KD(root, c), g = k.g, need = c.relax ? 6 : 8, GY = 112, bg = BG.grass(q => { q.fillStyle = '#FFFDF8'; q.fillRect(60, 112, 93, 1); });
    let th = Math.PI / 2 + .05, n = 0, jy = 0, vy = 0, air = false, hold = .9;
    const jump = () => { if (!air) { air = true; vy = 108; tone(520, .05, 'square', .04); } };
    k.onTap = jump; k.onKey = code => { if (code === 'Space' || code === 'ArrowUp') jump(); }; k.hud(`넘은 횟수 0 / ${need}`);
    const rope = front => { const s = Math.sin(th); if ((Math.cos(th) > 0) !== front) return; g.fillStyle = front ? '#FFFDF8' : '#c9b79a'; for (let x = 42; x <= 170; x += 2) { const u = (x - 106) / 64; g.fillRect(x, Math.round(103 + s * (s > 0 ? 9 : 40) * (1 - u * u)), 2, front ? 2 : 1); } };
    c.frame(dt => {
      hold = Math.max(0, hold - dt); const per = Math.max(.9, 1.45 - n * .06), prev = th; if (!hold) th += Math.PI * 2 / per * dt;
      if (air) { vy -= 430 * dt; jy += vy * dt; if (jy <= 0) { jy = 0; air = false; } }
      const m = a => ((a - Math.PI / 2) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2);
      if (m(th) < m(prev)) { if (jy >= 3.5) { n++; k.hud(`넘은 횟수 ${n} / ${need}`); tone(660 + n * 30, .05, 'square', .04); if (n >= need) { c.win(); return; } } else { c.fail(`줄에 발이 걸렸습니다.\n넘은 횟수 ${n} / ${need}`); return; } }
      g.drawImage(bg, 0, 0); rope(false);
      const sw = Math.sin(th) > 0 ? 1 : 0;
      k.sh(30, GY, 10); k.im(CREW[1][sw], 31, GY - 12); k.sh(172, GY, 10); k.im(CREW[3][sw], 173, GY - 12, true);
      g.fillStyle = '#241C1A'; g.fillRect(39, 102 + sw, 3, 2); g.fillRect(170, 102 + sw, 3, 2);
      k.sh(102 + (jy > 4 ? 1 : 0), GY, jy > 4 ? 6 : 8); k.im(air ? SP.meB : SP.meA, 102, GY - 12 - jy);
      rope(true); k.fx.draw(g, dt);
    });
  } });
