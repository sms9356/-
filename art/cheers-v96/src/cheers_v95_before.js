add({ id: 'cheers', name: '건배 타이밍', cmd: '“건배!” 소리에 맞춰 잔을 들어라', hint: '“건배!”가 뜨면 바로 클릭 또는 스페이스 · 먼저 들거나 늦으면 실패', boss: '자, 다들 잔 들고… 내가 건배 하면 하는 거야.', time: 13, lv: 1, icon: '🍻',
  setup(root, c) {
    const k = KD(root, c), g = k.g, win = c.relax ? .85 : .6, FE = ['건…', '건강…', '건의 사항…', '건물주…', '건조기…', '건너편…'], plan = shuffle(FE).slice(0, irand(1, 3)).map(w => ({ w, d: rand(.9, 1.5) }));
    const bg = DOT.pre(q => { q.fillStyle = '#3a2452'; q.fillRect(0, 0, 213, 137); q.fillStyle = '#4a2a5e'; for (let i = 0; i < 30; i++) q.fillRect((i * 53) % 213, (i * 29) % 70, 6, 6); DOT.bev(q, 20, 96, 173, 12, '#8a6243'); q.fillStyle = '#5a4137'; q.fillRect(30, 108, 6, 29); q.fillRect(177, 108, 6, 29); });
    let t = 0, ph = 0, phT = 1.1, word = '', go = -1, up = false, done = false;
    const act = () => { if (done) return; done = true; up = true; if (go < 0) c.fail('혼자 먼저 잔을 들었습니다.\n지부장의 건배사가 아직 끝나지 않았습니다.'); else { sfx.ok(); c.after(450, () => c.win()); } };
    k.onTap = act; k.onKey = code => { if (code === 'Space' || code === 'Enter') act(); }; k.hud('건배사를 기다리세요');
    c.frame(dt => {
      t += dt; if (!done) { phT -= dt; if (phT <= 0) { if (ph < plan.length) { word = plan[ph].w; phT = plan[ph].d; ph++; tone(260, .06, 'square', .04); } else if (go < 0) { word = '건배!'; go = t; tone(880, .12, 'square', .07); } } if (go >= 0 && t - go > win) { done = true; c.fail('건배에 혼자 늦었습니다.\n모두가 잔을 든 채 김사원을 쳐다봅니다.'); return; } }
      g.drawImage(bg, 0, 0);
      const ppl = [[40, CREW[1]], [66, CREW[4]], [92, BOSS_S], [144, CREW[2]], [170, CREW[6]]], all = go >= 0;
      ppl.forEach(([x, s], i) => { g.drawImage(s[0], x, 72, 16, 24); const gy = all ? 66 : 84 + (s === BOSS_S ? -Math.round(Math.min(1, (1.1 - phT)) * 6) : 0); g.fillStyle = '#241C1A'; g.fillRect(x + 15, gy - 1, 7, 10); g.fillStyle = '#F2BB66'; g.fillRect(x + 16, gy + 2, 5, 6); g.fillStyle = '#FFFDF8'; g.fillRect(x + 16, gy, 5, 2); });
      g.drawImage(SP.meA, 118, 72, 16, 24); const my = up ? 66 : 86; g.fillStyle = '#241C1A'; g.fillRect(133, my - 1, 7, 10); g.fillStyle = '#F2BB66'; g.fillRect(134, my + 2, 5, 6); g.fillStyle = '#FFFDF8'; g.fillRect(134, my, 5, 2);
      if (word) { const big = word === '건배!'; DOT.bev(g, 56, 28, 101, 26, big ? '#F2BB66' : '#FFFDF8'); g.fillStyle = big ? '#F2BB66' : '#FFFDF8'; g.fillRect(96, 53, 6, 4); k.txt(word, 106, 46, big ? '#B8402F' : '#241C1A'); }
      if (all && Math.floor(t * 10) % 2) { g.fillStyle = '#FFFDF8'; [[50, 60], [110, 58], [160, 61]].forEach(([x, y]) => { g.fillRect(x, y, 1, 3); g.fillRect(x - 1, y + 1, 3, 1); }); }
    });
  } });
