add({ id: 'tug', name: '줄다리기', cmd: '연타로 줄을 내 쪽으로 끌어와라', hint: '스페이스 또는 클릭 연타 · 지부장이 힘줄 땐 더 빠르게', boss: '워크숍 줄다리기다. 지는 팀이 뒷정리!', time: 15, lv: 2, icon: '💪',
  setup(root, c) {
    const k = KD(root, c), g = k.g, bg = BG.grass(q => { q.fillStyle = '#FFFDF8'; q.fillRect(106, 70, 1, 60); q.fillStyle = '#B8402F'; q.fillRect(64, 122, 2, 8); q.fillStyle = '#3D755D'; q.fillRect(148, 122, 2, 8); });
    let p = 0, show = 0, burst = 0, nextB = rand(1.4, 2.4), pull = 0, t = 0;
    const tap = () => { p += (c.relax ? .075 : .06) * c.speed; pull = .09; tone(300 + p * 200, .03, 'square', .03); };
    k.onTap = tap; k.onKey = code => { if (code === 'Space' || code === 'Enter') tap(); }; k.hud('줄을 초록 선까지!');
    c.frame(dt => {
      t += dt; nextB -= dt; if (nextB <= 0) { burst = rand(.7, 1.1); nextB = burst + rand(1.2, 2.2); } burst = Math.max(0, burst - dt); pull = Math.max(0, pull - dt);
      p -= (burst > 0 ? .4 : .2) * dt;
      if (p >= 1) { c.win(); return; } if (p <= -1) { c.fail('지부장 팀에게 끌려갔습니다.\n뒷정리 당번이 됐습니다.'); return; }
      show += (p - show) * Math.min(1, dt * 12);
      const ox = Math.round(show * 42), RY = 98, lean = pull > 0 ? 1 : 0;
      g.drawImage(bg, 0, 0);
      g.fillStyle = '#8a6243'; g.fillRect(20 + ox, RY, 174, 2); g.fillStyle = '#b98a5e'; for (let x = 20; x < 194; x += 4) g.fillRect(x + ox, RY, 2, 1);
      g.fillStyle = '#B8402F'; g.fillRect(105 + ox, RY - 6, 3, 14); g.fillStyle = '#F2BB66'; g.fillRect(108 + ox, RY - 6, 6, 4);
      [[28, CREW[2]], [44, CREW[4]]].forEach(([x, s], i) => { k.sh(x + ox, 112, 9); k.im(s[(Math.floor(t * 6) + i) % 2], x + ox - (burst > 0 ? 1 : 0), 100); });
      k.sh(62 + ox, 112, 9); k.im(BOSS_S[Math.floor(t * 6) % 2], 62 + ox - (burst > 0 ? 2 : 0), 100); if (burst > 0) { g.fillStyle = '#B8402F'; g.fillRect(60 + ox, 95, 2, 2); g.fillRect(70 + ox, 93, 2, 2); k.txt('으랏차!', 66 + ox, 90, '#B8402F'); }
      k.sh(142 + ox, 112, 9); k.im(lean ? SP.meB : SP.meA, 142 + ox + lean, 100, true);
      [[158, CREW[0]], [174, CREW[5]]].forEach(([x, s], i) => { k.sh(x + ox, 112, 9); k.im(s[(Math.floor(t * 6) + i) % 2], x + ox + lean, 100, true); });
      DOT.bev(g, 56, 18, 101, 8, '#3a3340'); g.fillStyle = show > 0 ? '#3D755D' : '#B8402F'; const bw = Math.round(Math.abs(show) * 49); g.fillRect(show > 0 ? 106 : 106 - bw, 20, bw, 4); g.fillStyle = '#FFFDF8'; g.fillRect(106, 19, 1, 6);
      k.fx.draw(g, dt);
    });
  } });
