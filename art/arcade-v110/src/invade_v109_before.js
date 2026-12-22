G.invade = { id: 'invade', name: '스팸 메일 격추', cmd: '내려오는 스팸 메일을 삭제 키로 쏴라', hint: '마우스나 ← → 로 이동 · 클릭 또는 스페이스로 발사 · 메일이 책상까지 내려오면 실패', boss: '메일함이 꽉 찼던데. 정리 좀 하지?', time: 26,
  setup(root, c) {
    const [, g] = dots(root), hud = h('p', { class: 'dot-hud' }); root.append(hud);
    const need = c.relax ? 9 : 12, lr = lrKeys(c), en = [], shots = [], sp0 = c.relax ? 16 : 24, drop = c.relax ? 5 : 7;
    for (let r = 0; r < 3; r++) for (let k = 0; k < 6; k++) en.push({ x: 24 + k * 26, y: 22 + r * 13, on: true });
    let px = 106, gx = 0, gy = 0, dir = 1, cd = .4, got = 0, t = 0;
    const fx = DOT.fx(), kit = invadeKit(), bg = kit.bg;
    const show = () => hud.textContent = `삭제한 메일 ${got} / ${need}`; show();
    const fire = () => { if (c.over || cd > 0) return; shots.push({ x: px, y: 116 }); cd = .24; tone(900, .03, 'square', .03); };
    c.on(root, 'pointermove', e => { px = clamp(pt(e, root)[0] / 4, 8, 205); });
    c.on(root, 'pointerdown', e => { px = clamp(pt(e, root)[0] / 4, 8, 205); fire(); e.preventDefault(); });
    c.on(window, 'keydown', e => { if (e.code === 'Space') { fire(); e.preventDefault(); } });
    c.frame(dt => {
      t += dt; cd -= dt; px = clamp(px + lr() * 150 * dt, 8, 205);
      const live = en.filter(e => e.on), minX = Math.min(...live.map(e => e.x)), maxX = Math.max(...live.map(e => e.x)) + 12;
      gx += dir * sp0 * (1 + got * .05) * dt;
      if (minX + gx < 3) { gx = 3 - minX; dir = 1; gy += drop; } else if (maxX + gx > 210) { gx = 210 - maxX; dir = -1; gy += drop; }
      for (const s of shots) { s.y -= 170 * dt; const hit = live.find(e => e.on && s.x > e.x + gx - 1 && s.x < e.x + gx + 13 && s.y > e.y + gy - 1 && s.y < e.y + gy + 9); if (hit) { hit.on = false; s.y = -99; got++; show(); fx.add(hit.x + gx + 6, hit.y + gy + 4, ['#FFFDF8', '#B8402F', '#F2BB66'], 9, 70); tone(300 + got * 30, .05, 'square', .05); if (got >= need) { c.win(); return; } } }
      for (let i = shots.length - 1; i >= 0; i--) if (shots[i].y < 14) shots.splice(i, 1);
      if (live.some(e => e.on && e.y + gy + 8 >= 112)) { c.fail(`스팸 메일이 책상까지 내려왔습니다.\n삭제한 메일 ${got} / ${need}`); return; }
      g.drawImage(bg, 0, 0);
      for (let i = 0; i < 24; i++) { g.fillStyle = (Math.floor(t * 2) + i) % 5 ? 'rgba(95,123,214,.25)' : '#5f7bd6'; g.fillRect((i * 53) % 213, 18 + (i * 37) % 90, 1, 1); }
      for (let i = 0; i < en.length; i++) { const e = en[i]; if (!e.on) continue; g.drawImage(kit.mail[Math.floor(i / 6) % 3][Math.floor(t * 3 + (i % 2)) % 2], Math.round(e.x + gx), Math.round(e.y + gy)); }
      for (const s of shots) { g.fillStyle = 'rgba(242,187,102,.35)'; g.fillRect(Math.round(s.x) - 1, Math.round(s.y) + 4, 2, 5); g.fillStyle = '#FFFDF8'; g.fillRect(Math.round(s.x) - 1, Math.round(s.y), 2, 5); }
      const l = Math.round(px) - 8; g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(l + 1, 129, 16, 1); g.drawImage(kit.del, l, 114);
      fx.draw(g, dt);
    });
  } };