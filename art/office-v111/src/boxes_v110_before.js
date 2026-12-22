add({ id: 'boxes', name: '택배 정리', cmd: '상자를 전부 노란 칸으로 밀어 넣어라', hint: '방향키로 밀기 (가려는 쪽 클릭도 가능) · R 키로 처음부터', boss: '택배가 통로를 막고 있군. 치우고 가게.', time: 32, lv: 2, icon: '📦',
  setup(root, c) {
    const k = KD(root, c), g = k.g, CS = 14;
    const L = pick([['#######', '#@ $ o#', '#  $ o#', '#     #', '#######'], ['#######', '#o    #', '# $@  #', '#   $ #', '#    o#', '#######'], ['#######', '#o   o#', '# $ $ #', '#  @  #', '#######'], ['########', '#@     #', '# $$$  #', '#      #', '# ooo  #', '########'], ['#######', '#o $ @#', '#  #  #', '#o $  #', '#######']]).map(r => r.split(''));
    if (Math.random() < .5) L.forEach(r => r.reverse()); if (Math.random() < .5) L.reverse();
    const W = L[0].length, H = L.length, ox = Math.round((213 - W * CS) / 2), oy = Math.round((137 - 14 - H * CS) / 2) + 16, wall = (x, y) => L[y][x] === '#', tg = [], init = { b: [] };
    L.forEach((r, y) => r.forEach((ch, x) => { if (ch === 'o') tg.push([x, y]); if (ch === '$') init.b.push([x, y]); if (ch === '@') init.p = [x, y]; }));
    let bx, pl, sx, sy, t = 0, acc = 0, last = null, face = false, done = false;
    const reset = () => { bx = init.b.map(b => b.slice()); pl = init.p.slice(); sx = pl[0]; sy = pl[1]; }; reset();
    const onT = b => tg.some(q => q[0] === b[0] && q[1] === b[1]), left = () => bx.filter(b => !onT(b)).length, show = () => k.hud(`남은 상자 ${left()}`); show();
    const go = (dx, dy) => { if (done) return; const nx = pl[0] + dx, ny = pl[1] + dy; if (wall(nx, ny)) return; if (dx) face = dx < 0; const b = bx.find(q => q[0] === nx && q[1] === ny);
      if (b) { const mx = nx + dx, my = ny + dy; if (wall(mx, my) || bx.some(q => q[0] === mx && q[1] === my)) return; b[0] = mx; b[1] = my; tone(180, .05, 'square', .04); if (onT(b)) { sfx.ok(); k.fx.add(ox + mx * CS + 7, oy + my * CS + 7, ['#F2BB66', '#FFFDF8'], 8, 45); } show(); }
      pl = [nx, ny]; acc = 0; if (!left()) { done = true; c.after(300, () => c.win()); } };
    k.onKey = code => { if (code === 'KeyR') { reset(); show(); sfx.tap(); return; } const d = k.dir(code); if (d) { last = code; go(d[0], d[1]); } };
    k.onTap = (x, y) => { const dx = x - (ox + pl[0] * CS + 7), dy = y - (oy + pl[1] * CS + 7); if (Math.abs(dx) > Math.abs(dy)) go(Math.sign(dx), 0); else go(0, Math.sign(dy)); };
    const bg = boxesBg(W, H, CS, ox, oy, wall, tg), bk = boxesKit();
    c.frame(dt => {
      t += dt; acc += dt; if (acc > .16 && last && k.key[last]) { const d = k.dir(last); go(d[0], d[1]); }
      sx += (pl[0] - sx) * Math.min(1, dt * 20); sy += (pl[1] - sy) * Math.min(1, dt * 20);
      g.drawImage(bg, 0, 0);
      for (const b of bx) { const X = ox + b[0] * CS + 2, Y = oy + b[1] * CS + 2; g.fillStyle = 'rgba(36,28,26,.25)'; g.fillRect(X + 1, Y + 10, 10, 1); { const bi = bx.indexOf(b) % 3; g.drawImage(onT(b) ? bk.ok[bi] : bk.box[bi], X, Y); } }
      const X = ox + sx * CS + 3, Y = oy + sy * CS + 1; k.sh(X, Y + 12, 8); k.im(Math.floor(t * 5) % 2 ? SP.meA : SP.meB, X, Y, face);
      k.fx.draw(g, dt);
    });
  } });