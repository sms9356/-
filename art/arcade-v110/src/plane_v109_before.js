G.plane = { id: 'plane', name: '연차 신청서 날리기', cmd: '종이비행기로 캐비닛 사이를 통과하라', hint: '클릭 또는 스페이스로 날갯짓 · 캐비닛 6개 · 부딪히면 실패', boss: '연차? 신청서가 내 책상까지 오면 생각해 보지.', time: 22, need: 9.6,
  setup(root, c) {
    const [, g] = dots(root), hud = h('p', { class: 'dot-hud' }); root.append(hud);
    const need = c.relax ? 5 : 6, gapH = c.relax ? 58 : 47, sp = c.relax ? 46 : 56, PX = 44, pil = [];
    for (let i = 0; i < need; i++) pil.push({ x: 160 + i * 80, gy: irand(22, 137 - 16 - gapH), done: false });
    let y = 62, vy = 0, dist = 0, t = 0, passed = 0, grace = .8;
    const trail = [], kit = planeKit(), bg = kit.bg, wtile = kit.win,
      cab = (x, y, hh) => { if (hh < 4) return; const top = y === 13; g.fillStyle = 'rgba(36,28,26,.25)'; g.fillRect(x + 14, y + 1, 2, hh - 1);
        g.drawImage(top ? kit.top : kit.bot, 0, top ? 120 - hh : 0, 14, hh, x, y, 14, hh);
        g.fillStyle = '#241C1A'; g.fillRect(x - 1, top ? y + hh - 3 : y, 16, 3); g.fillStyle = '#b3bccb'; g.fillRect(x, top ? y + hh - 2 : y + 1, 14, 1); g.fillStyle = '#5c6679'; g.fillRect(x, top ? y + hh - 1 : y + 2, 14, 1); };
    const show = () => hud.textContent = `통과 ${passed} / ${need}`, flap = e => { if (e && e.preventDefault) e.preventDefault(); if (c.over) return; vy = -94; grace = 0; tone(700, .04, 'triangle', .04); }; show();
    c.on(root, 'pointerdown', flap); c.on(window, 'keydown', e => { if ((e.code === 'Space' || e.code === 'ArrowUp') && !e.repeat) flap(e); });
    c.frame(dt => {
      t += dt; dist += sp * dt;
      if (grace > 0) { grace -= dt; y = 62 + Math.sin(t * 5) * 2; } else { vy += 300 * dt; y += vy * dt; }
      if (y < 15 || y > 127) { c.fail(y < 15 ? '신청서가 천장 형광등에 걸렸습니다.' : '신청서가 바닥에 떨어졌습니다.'); return; }
      g.drawImage(bg, 0, 0);
      for (let x = -((dist * .4) % 60); x < 213; x += 60) g.drawImage(wtile, Math.round(x) + 6, 34);
      for (let x = -((dist * .55) % 120); x < 213; x += 120) g.drawImage(kit.cub, Math.round(x), 103);
      for (let x = -((dist * .7) % 52); x < 213; x += 52) { g.fillStyle = '#241C1A'; g.fillRect(Math.round(x) + 9, 12, 20, 3); g.fillStyle = '#fff1c9'; g.fillRect(Math.round(x) + 10, 13, 18, 2); g.fillStyle = 'rgba(255,241,201,.22)'; g.fillRect(Math.round(x) + 7, 15, 24, 1); g.fillRect(Math.round(x) + 5, 16, 28, 1); }
      for (const p of pil) {
        const sx = Math.round(p.x - dist); if (sx > 220 || sx < -20) { if (sx < -20) p.done = true; continue; }
        cab(sx, 13, p.gy - 13); cab(sx, p.gy + gapH, 129 - p.gy - gapH);
        if (PX + 5 > sx && PX - 5 < sx + 14 && (y - 3 < p.gy || y + 3 > p.gy + gapH)) { c.fail(`캐비닛에 부딪혔습니다.\n통과 ${passed} / ${need}`); return; }
        if (!p.done && sx + 14 < PX - 5) { p.done = true; passed++; show(); tone(880, .05, 'square', .04); if (passed >= need) { c.win(); return; } }
      }
      const py = Math.round(y), tilt = clamp(Math.round(vy / 60), -2, 2);
      trail.push(py); if (trail.length > 7) trail.shift(); trail.forEach((ty2, i) => { if (i % 2) { g.fillStyle = 'rgba(255,253,248,.7)'; g.fillRect(PX - 8 - (trail.length - i) * 3, ty2, 2, 1); } });
      g.fillStyle = 'rgba(36,28,26,.2)'; g.fillRect(PX - 4, 130, 9, 1);
      g.fillStyle = '#241C1A'; g.beginPath(); g.moveTo(PX + 8, py + tilt); g.lineTo(PX - 7, py - 6); g.lineTo(PX - 3, py); g.lineTo(PX - 7, py + 5); g.closePath(); g.fill();
      g.fillStyle = '#FFFDF8'; g.beginPath(); g.moveTo(PX + 6, py + tilt); g.lineTo(PX - 5, py - 4); g.lineTo(PX - 2, py); g.closePath(); g.fill(); g.fillStyle = '#c9b79a'; g.beginPath(); g.moveTo(PX + 6, py + tilt); g.lineTo(PX - 2, py); g.lineTo(PX - 5, py + 3); g.closePath(); g.fill(); g.fillStyle = '#B8402F'; g.fillRect(PX - 3, py - 2, 2, 1);
    });
  } };