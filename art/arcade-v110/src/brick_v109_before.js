G.brick = { id: 'brick', name: '야근 벽 깨기', cmd: '공을 튕겨 야근 벽돌을 깨라', hint: '마우스나 ← → 로 받침대 이동 · 벽돌 10개 · 공을 세 번 놓치면 실패', boss: '야근이 벽처럼 쌓였네. 허허.', time: 36,
  setup(root, c) {
    const [, g] = dots(root), hud = h('p', { class: 'dot-hud' }); root.append(hud);
    const need = c.relax ? 8 : 10, pw = c.relax ? 40 : 32, sp = c.relax ? 88 : 108, lr = lrKeys(c), cols = ['#B8402F', '#BD7A5F', '#F2BB66', '#3D755D'], bricks = [];
    for (let r = 0; r < 4; r++) for (let k = 0; k < 7; k++) bricks.push({ x: 5 + k * 29, y: 24 + r * 9, w: 27, h: 7, col: cols[r], on: true });
    let px = 106, bx = 106, by = 119, vx = 0, vy = 0, got = 0, miss = 0, hold = .7;
    const fx = DOT.fx(), trail = [], kit = brickKit(), bg = kit.bg, padC = kit.pad(pw);
    const show = () => hud.textContent = `깬 벽돌 ${got} / ${need} · 놓친 공 ${miss} / 3`, launch = () => { const a = rand(-.6, .6); vx = Math.sin(a) * sp; vy = -Math.cos(a) * sp; }; show(); launch();
    c.on(root, 'pointermove', e => { px = clamp(pt(e, root)[0] / 4, pw / 2, 213 - pw / 2); });
    c.frame(dt => {
      px = clamp(px + lr() * 170 * dt, pw / 2, 213 - pw / 2);
      if (hold > 0) { hold -= dt; bx = px; by = 119; }
      else for (let s = 0; s < 2; s++) {
        bx += vx * dt / 2; by += vy * dt / 2;
        if (bx < 2) { bx = 2; vx = Math.abs(vx); } if (bx > 211) { bx = 211; vx = -Math.abs(vx); } if (by < 16) { by = 16; vy = Math.abs(vy); }
        if (vy > 0 && by >= 120 && by <= 126 && Math.abs(bx - px) <= pw / 2 + 2) { const a = (bx - px) / (pw / 2) * 1.05; vx = Math.sin(a) * sp; vy = -Math.cos(a) * sp; by = 120; tone(330, .04, 'square', .04); }
        const b = bricks.find(q => q.on && bx > q.x - 2 && bx < q.x + q.w + 2 && by > q.y - 2 && by < q.y + q.h + 2);
        if (b) { b.on = false; got++; show(); fx.add(b.x + b.w / 2, b.y + 3, [b.col, '#FFFDF8'], 8, 60); tone(600 + got * 25, .04, 'square', .04); const ox = Math.min(bx - b.x + 2, b.x + b.w + 2 - bx), oy = Math.min(by - b.y + 2, b.y + b.h + 2 - by); if (ox < oy) vx = -vx; else vy = -vy; if (got >= need) { c.win(); return; } }
        if (by > 140) { miss++; show(); tone(150, .15, 'sawtooth', .05); if (miss >= 3) { c.fail(`공을 세 번 놓쳤습니다.\n깬 벽돌 ${got} / ${need}`); return; } hold = .5; launch(); break; }
      }
      g.drawImage(bg, 0, 0);
      for (const b of bricks) if (b.on) { g.fillStyle = 'rgba(0,0,0,.3)'; g.fillRect(b.x + 1, b.y + b.h, b.w, 1); g.drawImage(kit.box[cols.indexOf(b.col)], b.x, b.y); }
      const l = Math.round(px - pw / 2); g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(l + 1, 128, pw, 1); g.drawImage(padC, l, 122);
      trail.push([bx, by]); if (trail.length > 6) trail.shift();
      trail.forEach((q, i) => { g.fillStyle = `rgba(255,253,248,${(.06 + i * .07).toFixed(2)})`; g.fillRect(Math.round(q[0]) - 1, Math.round(q[1]) - 1, 2, 2); });
      g.drawImage(kit.ball, Math.round(bx) - 2, Math.round(by) - 2); fx.draw(g, dt);
    });
  } };