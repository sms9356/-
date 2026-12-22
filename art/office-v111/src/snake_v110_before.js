G.snake = { id: 'snake', name: '서류 수거', cmd: '벽과 꼬리를 피해 서류 6장을 모아라', hint: '방향키, 또는 가려는 쪽을 클릭 · 부딪히면 실패', boss: '사무실 돌면서 서류 좀 걷어 오게.', time: 34,
  setup(root, c) {
    const [, g] = dots(root), hud = h('p', { class: 'dot-hud' }); root.append(hud);
    const CW = 21, CH = 12, S = 10, ox = 1, oy = 16, need = c.relax ? 5 : 6, step = c.relax ? .21 : .16;
    let body = [{ x: 5, y: 6 }, { x: 4, y: 6 }, { x: 3, y: 6 }], dir = { x: 1, y: 0 }, nd = dir, acc = -.6, got = 0, food, tt = 0;
    const fx = DOT.fx(), kit = snakeKit(CW, CH, S, ox, oy), bg = kit.bg;
    const place = () => { do food = { x: irand(1, CW - 2), y: irand(1, CH - 2) }; while (body.some(b => b.x === food.x && b.y === food.y)); }, show = () => hud.textContent = `모은 서류 ${got} / ${need}`; place(); show();
    if (c.relax) $('#cmd').textContent = '벽과 꼬리를 피해 서류 5장을 모아라';
    const turn = (x, y) => { if ((x || y) && !(x === -dir.x && y === -dir.y)) nd = { x, y }; };
    c.on(window, 'keydown', e => { const m = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1], KeyA: [-1, 0], KeyD: [1, 0], KeyW: [0, -1], KeyS: [0, 1] }[e.code]; if (m) { turn(m[0], m[1]); e.preventDefault(); } });
    c.on(root, 'pointerdown', e => { const p = pt(e, root), dx = p[0] / 4 - (ox + body[0].x * S + 5), dy = p[1] / 4 - (oy + body[0].y * S + 5); if (Math.abs(dx) > Math.abs(dy)) turn(Math.sign(dx), 0); else turn(0, Math.sign(dy)); e.preventDefault(); });
    c.frame(dt => {
      acc += dt; tt += dt;
      if (acc >= step) {
        acc = 0; dir = nd; const hd = { x: body[0].x + dir.x, y: body[0].y + dir.y };
        if (hd.x < 0 || hd.y < 0 || hd.x >= CW || hd.y >= CH) { c.fail(`파티션에 부딪혔습니다.\n모은 서류 ${got} / ${need}`); return; }
        if (body.some(b => b.x === hd.x && b.y === hd.y)) { c.fail(`자기 서류 수레에 걸려 넘어졌습니다.\n모은 서류 ${got} / ${need}`); return; }
        body.unshift(hd);
        if (hd.x === food.x && hd.y === food.y) { got++; show(); tone(500 + got * 60, .06, 'square', .05); fx.add(ox + hd.x * S + 5, oy + hd.y * S + 5, ['#F2BB66', '#FFFDF8'], 8, 50); if (got >= need) { c.win(); return; } place(); } else body.pop();
      }
      g.drawImage(bg, 0, 0);
      /* the next document: a pulsing gold frame on its tile, the sheet bobbing */
      const fx0 = ox + food.x * S, fy0 = oy + food.y * S - (Math.floor(tt * 4) % 2), pu = Math.floor(tt * 3) % 2;
      g.fillStyle = pu ? 'rgba(242,187,102,.9)' : 'rgba(242,187,102,.45)'; [[0, 0], [S - 3, 0], [0, S - 1], [S - 3, S - 1]].forEach(([a, b]) => g.fillRect(fx0 + a, oy + food.y * S + b, 3, 1)); [[0, 0], [S - 1, 0], [0, S - 3], [S - 1, S - 3]].forEach(([a, b]) => g.fillRect(fx0 + a, oy + food.y * S + b, 1, 3));
      g.fillStyle = 'rgba(20,14,12,.3)'; g.fillRect(fx0 + 3, oy + food.y * S + 9, 6, 1); g.drawImage(kit.doc, fx0 + 1, fy0);
      if (pu) { g.fillStyle = '#F2BB66'; g.fillRect(fx0 + 9, fy0 - 2, 1, 3); g.fillRect(fx0 + 8, fy0 - 1, 3, 1); }
      /* shadows first, then the carts tail to head and 김사원, then the steel tow bars over the joins */
      for (let i = body.length - 1; i >= 0; i--) { const b = body[i], x = ox + b.x * S, y = oy + b.y * S; g.fillStyle = 'rgba(20,14,12,.28)'; g.fillRect(x + 2, y + S, S - 1, 1); g.fillRect(x + S, y + 2, 1, S - 1); }
      for (let i = body.length - 1; i >= 0; i--) { const b = body[i], x = ox + b.x * S, y = oy + b.y * S;
        if (i) g.drawImage(kit.cart[i % 3], x, y); else g.drawImage(kit.head[dir.x > 0 ? 0 : dir.y > 0 ? 1 : dir.x < 0 ? 2 : 3], x, y); }
      for (let i = body.length - 1; i > 0; i--) { const b = body[i], p = body[i - 1], x = ox + b.x * S + 4 + (p.x - b.x) * 5, y = oy + b.y * S + 4 + (p.y - b.y) * 5; g.fillStyle = '#241C1A'; g.fillRect(x, y, 2, 2); g.fillStyle = '#c9d0dc'; g.fillRect(x, y, 1, 1); }
      fx.draw(g, dt);
    });
  } };