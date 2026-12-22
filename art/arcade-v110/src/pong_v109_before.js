G.pong = { id: 'pong', name: '업무 떠넘기기', cmd: '업무를 받아쳐 지부장에게 떠넘겨라', hint: '마우스나 ↑ ↓ 로 받침대 이동 · 2점 먼저 내면 통과 · 2점 내주면 실패', boss: '이 건은 자네가 맡지?', time: 38,
  setup(root, c) {
    const [, g] = dots(root), hud = h('p', { class: 'dot-hud' }); root.append(hud);
    const ph = c.relax ? 30 : 24, bh = 22, ud = lrKeys(c, 'ArrowUp', 'ArrowDown'), ms = c.relax ? 44 : 56, T = 17, B = 134;
    let py = 75, by = 75, x = 106, y = 75, vx = 0, vy = 0, sp = 0, me = 0, him = 0, hold = .8, aim = 0, rot = 0;
    const fx = DOT.fx(), trail = [], kit = pongKit(), bg = kit.bg, padA = kit.binder(ph, true), padB = kit.binder(bh, false);
    const show = () => hud.textContent = `나 ${me} : ${him} 지부장`, serve = () => { sp = c.relax ? 86 : 100; const a = rand(-.45, .45); vx = -Math.cos(a) * sp; vy = Math.sin(a) * sp; x = 106; y = 75; hold = .7; aim = rand(-19, 19); }; show(); serve();
    c.on(root, 'pointermove', e => { py = clamp(pt(e, root)[1] / 4, T + ph / 2, B - ph / 2); });
    c.frame(dt => {
      py = clamp(py + ud() * 140 * dt, T + ph / 2, B - ph / 2); rot += dt * 8;
      if (hold > 0) hold -= dt;
      else {
        x += vx * dt; y += vy * dt;
        if (y < T + 3) { y = T + 3; vy = Math.abs(vy); } if (y > B - 3) { y = B - 3; vy = -Math.abs(vy); }
        if (vx < 0 && x <= 14 && x >= 6 && Math.abs(y - py) <= ph / 2 + 3) { sp = Math.min(sp * 1.07, 176); const a = clamp((y - py) / (ph / 2), -1, 1) * 1.0; vx = Math.cos(a) * sp; vy = Math.sin(a) * sp; x = 14; aim = rand(-19, 19); tone(440, .04, 'square', .04); fx.add(14, y, ['#F2BB66', '#FFFDF8'], 6, 60); }
        if (vx > 0 && x >= 199 && x <= 207 && Math.abs(y - by) <= bh / 2 + 3) { sp = Math.min(sp * 1.07, 176); const a = clamp((y - by) / (bh / 2), -1, 1) * .75; vx = -Math.cos(a) * sp; vy = Math.sin(a) * sp; x = 199; tone(330, .04, 'square', .04); fx.add(199, y, ['#B8402F', '#FFFDF8'], 6, 60); }
        if (x < -5) { him++; show(); tone(150, .15, 'sawtooth', .05); if (him >= 2) { c.fail(`업무를 두 건 떠맡았습니다.\n나 ${me} : ${him} 지부장`); return; } serve(); }
        if (x > 218) { me++; show(); sfx.ok(); if (me >= 2) { c.win(); return; } serve(); }
      }
      const tgt = vx > 0 && x > 70 ? y + aim : 75; by = clamp(by + clamp(tgt - by, -ms * dt, ms * dt), T + bh / 2, B - bh / 2);
      g.drawImage(bg, 0, 0);
      const pad = (x, yy, hh, cv) => { g.fillStyle = 'rgba(0,0,0,.3)'; g.fillRect(x + 2, Math.round(yy - hh / 2) + 2, 6, hh); g.drawImage(cv, x, Math.round(yy - hh / 2)); };
      pad(7, py, ph, padA); pad(200, by, bh, padB);
      trail.push([x, y]); if (trail.length > 6) trail.shift(); if (hold <= 0) trail.forEach((q, i) => { g.fillStyle = `rgba(255,253,248,${(.05 + i * .06).toFixed(2)})`; g.fillRect(Math.round(q[0]) - 2, Math.round(q[1]) - 2, 4, 4); });
      const bx = Math.round(x), bY = Math.round(y), k = Math.floor(rot) % 2; g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(bx - 3, bY + 5, 8, 1); g.drawImage(kit.sheet[Math.floor(rot) % 4], bx - 5, bY - 5);
      fx.draw(g, dt);
    });
  } };