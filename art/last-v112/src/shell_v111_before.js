add({ id: 'shell', name: '머그컵 야바위', cmd: '퇴근 도장이 든 컵을 끝까지 쫓아라', hint: '컵이 섞이는 걸 눈으로 따라간 뒤 클릭 (1 · 2 · 3 키)', boss: '맞히면 보내 주지. 못 맞히면… 알지?', time: 17, lv: 2, icon: '🥤',
  setup(root, c) {
    const k = KD(root, c), g = k.g, SX = [58, 106, 154], cups = [0, 1, 2].map(i => ({ slot: i, x: SX[i], y: 0, z: 0 }));
    let kit = shellKit();
    const prize = irand(0, 2), swaps = c.relax ? 5 : 7; let ph = 'show', t = 0, n = 0, sw = null, lift = -1, pickd = -1, spark = false;
    k.hud('도장이 든 컵을 기억하세요');
    const choose = i => { if (ph !== 'pick') return; ph = 'done'; pickd = i; const cup = cups.find(q => q.slot === i); lift = cups.indexOf(cup); if (lift === prize) { sfx.ok(); c.after(650, () => c.win()); } else c.after(650, () => c.fail('빈 컵이었습니다.\n도장은 다른 컵에 있었습니다.')); };
    k.onTap = x => { const i = SX.findIndex(s => Math.abs(s - x) < 20); if (i >= 0) choose(i); }; k.onKey = code => { const m = /^(?:Digit|Numpad)([1-3])$/.exec(code); if (m) choose(+m[1] - 1); };
    /* the cup: its shadow stays on the felt (and fades as the cup rises), the rim sits on y 104 */
    const mug = (x, y, up) => { x = Math.round(x); y = Math.round(y); const by = 76 + (y - 80);
      if (!kit) { DOT.bev(g, x - 11, y - up, 22, 24, '#FFFDF8', '#fff', '#c9b79a'); return; }
      g.globalAlpha = Math.max(0, 1 - up / 26); g.drawImage(kit.mugSh, x - 14, by); g.globalAlpha = 1; g.drawImage(kit.mug, x - 14, by - up); };
    c.frame(dt => {
      t += dt;
      if (ph === 'show' && t > 1.5) { ph = 'mix'; t = 0; k.hud('섞는 중…'); }
      if (ph === 'mix') { if (!sw) { if (n >= swaps) { ph = 'pick'; k.hud('어느 컵?'); } else { const a = irand(0, 2), b = (a + irand(1, 2)) % 3; sw = { a: cups.find(q => q.slot === a), b: cups.find(q => q.slot === b), p: 0, d: Math.max(.26, .46 - n * .03) }; sw.ax = sw.a.x; sw.bx = sw.b.x; } }
        else { sw.p = Math.min(1, sw.p + dt / sw.d); const e = sw.p * sw.p * (3 - 2 * sw.p), arc = Math.sin(sw.p * Math.PI); sw.a.x = sw.ax + (sw.bx - sw.ax) * e; sw.b.x = sw.bx + (sw.ax - sw.bx) * e; sw.a.z = arc * 7; sw.b.z = -arc * 7; if (sw.p >= 1) { const s = sw.a.slot; sw.a.slot = sw.b.slot; sw.b.slot = s; sw.a.z = sw.b.z = 0; sw = null; n++; tone(300 + n * 20, .03, 'square', .03); } } }
      if (!kit) kit = shellKit();
      if (kit) g.drawImage(kit.bg, 0, 0); else { g.fillStyle = '#5e2a2a'; g.fillRect(0, 0, 213, 137); }
      const up = i => (ph === 'show' && i === prize) ? Math.round(Math.min(1, Math.sin(Math.min(t, 1.5) / 1.5 * Math.PI) * 1.6) * 22) : (ph === 'done' && i === lift) ? 22 : 0;
      cups.map((q, i) => [q, i]).sort((a, b) => a[0].z - b[0].z).forEach(([q, i]) => { const u = up(i); if (u > 4 && i === prize) { g.drawImage(SP.stamp, Math.round(q.x) - 4, 94); } mug(q.x, 80 + q.z, u); });
      /* while choosing, a brass marker shows which cup a click would pick */
      if (ph === 'pick') { const i = SX.findIndex(s => Math.abs(s - k.mx) < 20); if (i >= 0) { const x = SX[i], b = Math.floor(t * 4) % 2; g.fillStyle = '#241C1A'; g.fillRect(x - 3, 66 + b, 7, 1); g.fillRect(x - 2, 67 + b, 5, 1); g.fillRect(x - 1, 68 + b, 3, 1); g.fillStyle = '#F2BB66'; g.fillRect(x - 2, 66 + b, 5, 1); g.fillRect(x - 1, 67 + b, 3, 1); } }
      if (ph === 'pick') SX.forEach((x, i) => k.txt(String(i + 1), x, 124, '#FFFDF8'));
      if (ph === 'done' && lift !== prize) { const q = cups[prize]; g.drawImage(SP.stamp, Math.round(q.x) - 4, 112); }
      if (ph === 'done' && lift === prize && !spark) { spark = true; k.fx.add(Math.round(cups[prize].x), 96, ['#F2BB66', '#FFFDF8', '#B8402F'], 10, 45); }
      k.fx.draw(g, dt);
    });
  } });