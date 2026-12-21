add({ id: 'stroke', name: '한붓 결재선', cmd: '모든 칸을 한 번씩만 지나 결재선을 이어라', hint: '방향키 또는 옆 칸 클릭 · 지나온 칸은 다시 못 갑니다 · 한 칸 되돌리기는 가능 · R 처음부터', boss: '결재란을 전부 거쳐 와야 퇴근이지.', time: 26, lv: 3, icon: '〰️',
  setup(root, c) {
    const k = KD(root, c), g = k.g, W = c.relax ? 4 : 5, H = c.relax ? 3 : 4, CS = 24, ox = Math.round((213 - W * CS) / 2), oy = 28, N = W * H;
    const nb = i => { const x = i % W, y = (i / W) | 0, o = []; if (x > 0) o.push(i - 1); if (x < W - 1) o.push(i + 1); if (y > 0) o.push(i - W); if (y < H - 1) o.push(i + W); return o; };
    let sol = null; const dfs = (p, seen) => { if (p.length === N) return p; for (const j of shuffle(nb(p[p.length - 1]))) if (!seen.has(j)) { seen.add(j); p.push(j); const r = dfs(p, seen); if (r) return r; p.pop(); seen.delete(j); } return null; };
    for (let tries = 0; !sol && tries < 40; tries++) { const s = irand(0, N - 1); sol = dfs([s], new Set([s])); }
    const start = sol[0]; let path = [start], done = false, t = 0; const show = () => k.hud(`지난 칸 ${path.length} / ${N}`); show();
    const go = j => { if (done || j < 0 || j >= N) return; const cur = path[path.length - 1]; if (!nb(cur).includes(j)) return; if (path.length > 1 && path[path.length - 2] === j) { path.pop(); sfx.tap(); show(); return; } if (path.includes(j)) return; path.push(j); tone(360 + path.length * 22, .03, 'square', .035); show(); if (path.length === N) { done = true; sfx.ok(); c.after(400, () => c.win()); } };
    k.onKey = code => { if (code === 'KeyR') { path = [start]; show(); return; } const d = k.dir(code); if (!d) return; const cur = path[path.length - 1], x = cur % W + d[0], y = ((cur / W) | 0) + d[1]; if (x >= 0 && y >= 0 && x < W && y < H) go(y * W + x); };
    const cell = () => { const x = Math.floor((k.mx - ox) / CS), y = Math.floor((k.my - oy) / CS); return x >= 0 && y >= 0 && x < W && y < H ? y * W + x : -1; }; k.onTap = () => go(cell());
    const bg = BG.wood(q => { DOT.bev(q, ox - 4, oy - 4, W * CS + 8, H * CS + 8, '#FFFDF8', '#fff', '#c9b79a'); });
    c.frame(dt => {
      t += dt; if (k.down && !done) { const j = cell(); if (j >= 0 && j !== path[path.length - 1]) go(j); }
      g.drawImage(bg, 0, 0);
      for (let i = 0; i < N; i++) { const X = ox + (i % W) * CS, Y = oy + ((i / W) | 0) * CS, on = path.includes(i); g.fillStyle = '#B8402F'; g.fillRect(X + 3, Y + 3, CS - 6, 1); g.fillRect(X + 3, Y + CS - 4, CS - 6, 1); g.fillRect(X + 3, Y + 3, 1, CS - 6); g.fillRect(X + CS - 4, Y + 3, 1, CS - 6); if (on) { g.fillStyle = 'rgba(184,64,47,.16)'; g.fillRect(X + 4, Y + 4, CS - 8, CS - 8); } }
      g.fillStyle = '#2B3A55'; for (let i = 1; i < path.length; i++) { const a = path[i - 1], b = path[i], ax = ox + (a % W) * CS + 11, ay = oy + ((a / W) | 0) * CS + 11, bx = ox + (b % W) * CS + 11, by = oy + ((b / W) | 0) * CS + 11; g.fillRect(Math.min(ax, bx), Math.min(ay, by), Math.abs(bx - ax) + 3, Math.abs(by - ay) + 3); }
      const s = path[0], e = path[path.length - 1]; g.fillStyle = '#3D755D'; g.fillRect(ox + (s % W) * CS + 8, oy + ((s / W) | 0) * CS + 8, 9, 9); g.drawImage(SP.stamp, ox + (e % W) * CS + 8, oy + ((e / W) | 0) * CS + 7 - (Math.floor(t * 4) % 2));
    });
  } });