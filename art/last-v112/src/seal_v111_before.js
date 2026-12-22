add({ id: 'seal', name: '도장 타이밍', cmd: '결재란이 도장 밑에 온 순간 찍어라', hint: '클릭 또는 스페이스 · 빗나가거나 놓치면 실패', boss: '결재는 정확한 자리에 찍는 거야.', time: 22, need: 12.3, lv: 2, icon: '🔏',
  /* 지부장's desk: forms slide along the leather mat, his hand holds the seal over the aim notches.
     press = a tiny lift, the drop, the press (paper dips, ink, one-pixel jolt), a recoil and the return; the form is pinned for a beat, then filed.
     the rules are those of the old version: same speeds, same tolerance, the box is 10 px wide and judged by its centre, at the moment of the press */
  setup(root, c) {
    const k = KD(root, c), g = k.g, need = c.relax ? 4 : 5, tol = c.relax ? 8 : 6, SX = 106, DY = 58, REST = 44, DOWN = DY + 21, INK = '#241C1A', RED = '#B8402F', MAT = '#2f4a3c';
    const SEAL = ['..XXXXX..', '.X.....X.', 'X..XXX..X', 'X....X..X', 'X.XXXXX.X', 'X...X...X', 'X..X.X..X', '.X.....X.', '..XXXXX..'];
    /* Korean words are real text laid over the canvas (name plate, tray labels), never drawn as tiny glyphs */
    const word = (t, x, y, css) => { const el = h('b', { style: `position:absolute;z-index:2;left:${x * 4}px;top:${y * 4}px;transform:translate(-50%,-50%);pointer-events:none;white-space:nowrap;font-family:'Galmuri Display','Malgun Gothic',sans-serif;${css}` }, t); root.append(el); c.cleanup(() => el.remove()); };
    word('지부장', 28, 32.4, 'font-weight:700;font-size:20px;letter-spacing:6px;color:#4a2a10;text-shadow:0 1px 0 rgba(255,240,190,.55)');
    word('결재 완료', 27, 133.4, 'font-weight:700;font-size:13px;color:#241C1A'); word('미결', 186, 133.4, 'font-weight:700;font-size:13px;color:#241C1A');
    const TINTS = ['#FFFDF8', '#fbf3e4', '#f1f5fb'];
    let n = 0, doc = null, down = 0, T = 0, pt = 9, filed = 0, blot = null, rip = null, boom = null, kit = sealKit();
    const spawn = () => { const t = irand(0, 2), tx = irand(2, 4); doc = { x: 222, v: 58 + n * 13 + rand(0, 8), tx, t, bx: tx + t * 11 + 1, mark: false, hold: 0, sq: 0, tint: pick(TINTS),
      lines: [0, 1, 2, 3].map(i => irand(16, 31) - (i === 3 ? 9 : 0)), title: irand(0, 2), sig: [0, 1, 2].map(i => i === t ? 0 : pick([1, 2])), hot: Math.random() < .3, spk: [] }; k.hud(`결재 ${n} / ${need}`); }; spawn();
    const sealAt = (x, y, col, a) => { g.save(); g.globalAlpha = a; g.fillStyle = col; SEAL.forEach((r, j) => { for (let i = 0; i < 9; i++) if (r[i] === 'X') g.fillRect(x + i, y + j, 1, 1); }); g.restore(); };
    const pop = ok => { const el = h('b', { style: `position:absolute;z-index:4;left:${(SX + 27) * 4}px;top:${(DY - 15) * 4}px;font:700 30px 'Galmuri Display','Malgun Gothic',sans-serif;color:${ok ? '#F2BB66' : '#FFFDF8'};white-space:nowrap;pointer-events:none;opacity:0;text-shadow:3px 3px 0 #241C1A,-2px 0 0 #241C1A,2px 0 0 #241C1A,0 -2px 0 #241C1A,0 2px 0 #241C1A` }, ok ? '정확!' : '탁!');
      root.append(el); el.animate([{ transform: 'translate(-50%,10px) scale(.5)', opacity: 0 }, { transform: 'translate(-50%,0) scale(1.2)', opacity: 1, offset: .18 }, { transform: 'translate(-50%,-36px) scale(1)', opacity: 0 }], { duration: 550, easing: 'ease-out', fill: 'forwards' });
      c.after(600, () => el.remove()); c.cleanup(() => el.remove()); };
    /* the judgement is made here, on the press, exactly as before; the animation only follows it */
    const hit = () => { if (down > 0 || !doc || doc.mark) return; down = .2; pt = 0; const d = doc.x + doc.bx + 5 - SX;
      if (Math.abs(d) <= tol) {
        doc.mark = true; doc.off = d; n++; doc.v0 = doc.v; doc.v = 0; doc.hold = .12; doc.spk = Array.from({ length: 4 }, () => [irand(-3, 11), irand(-3, 11)]);
        sfx.ok(); boom = { ok: Math.abs(d) <= 2 };
        k.hud(`결재 ${n} / ${need}`); if (n >= need) c.after(450, () => c.win());
      } else {
        /* the seal lands where it lands: leave the smudge in view, then hand over to the fail screen */
        pt = .2; blot = { x: SX - 4, y: DOWN - 9 }; tone(80, .12, 'sawtooth', .06); paint(0);
        if (doc.x < SX + 6 && doc.x + 40 > SX - 6) c.fail('도장이 결재란을 벗어났습니다.\n서류를 다시 뽑아야 합니다.'); else c.fail('맨 책상에 도장을 찍었습니다.\n서류가 오기 전에 눌렀습니다.');
      } };
    k.onTap = hit; k.onKey = code => { if (code === 'Space' || code === 'Enter') hit(); };
    /* idle bob · hover (sinks a little as a 결재란 comes near) · raise .02 · downstroke to .05 · impact to .12 · recoil and recovery to .34 */
    const near = () => { if (!doc || doc.mark) return 0; const d = doc.x + doc.bx + 5 - SX; return d > 0 && d < 44 ? 1 - d / 44 : 0; };
    const stampY = () => { const hv = near(), bob = REST + hv * 4 + Math.sin(T * 5) * 1.5 * (1 - hv * .7);
      if (pt < .02) return bob - 2 * (pt / .02);
      if (pt < .05) { const u = (pt - .02) / .03; return bob - 2 + (DOWN - bob + 2) * u * u; }
      if (pt < .12) return DOWN;
      if (pt < .34) { const u = (pt - .12) / .22, e = 1 + 2.2 * (u - 1) ** 3 + 1.2 * (u - 1) ** 2; return DOWN + (bob - DOWN) * e; }
      return bob; };
    const drawDoc = d => {
      const x = Math.round(d.x); let y = DY + (d.mark && pt >= .05 && pt < .14 ? 1 : 0);
      if (d.mark && d.x < 40) { const p = clamp((40 - d.x) / 80, 0, 1); y += Math.round(p * p * 46); }
      /* soft contact shadow to the lower right, two sheets of thickness under the top one */
      g.fillStyle = 'rgba(16,10,6,.18)'; g.fillRect(x + 3, y + 3, 40, 50); g.fillStyle = 'rgba(16,10,6,.22)'; g.fillRect(x + 2, y + 2, 40, 50);
      g.fillStyle = '#cfc2a8'; g.fillRect(x + 1, y + 1, 40, 50); g.fillStyle = '#e8dcc4'; g.fillRect(x + 1, y + 1, 39, 49);
      DOT.bev(g, x, y, 40, 50, d.tint, '#fff', '#c9b79a');
      for (let i = 0; i < 5; i++) { g.fillStyle = MAT; g.fillRect(x + 35 + i, y + i, 5 - i, 1); g.fillStyle = '#ddd0b8'; g.fillRect(x + 35, y + i, i + 1, 1); } g.fillStyle = '#c9b79a'; g.fillRect(x + 35, y + 5, 5, 1);
      /* steel clip with a highlight on its upper loop */
      g.fillStyle = INK; g.fillRect(x + 3, y - 3, 7, 1); g.fillRect(x + 3, y - 3, 1, 9); g.fillRect(x + 9, y - 3, 1, 7); g.fillRect(x + 5, y - 1, 1, 6); g.fillRect(x + 4, y + 5, 2, 1);
      g.fillStyle = '#8a94a6'; g.fillRect(x + 4, y - 2, 5, 1); g.fillRect(x + 4, y - 2, 1, 7); g.fillRect(x + 8, y - 2, 1, 5); g.fillStyle = '#dfe5ee'; g.fillRect(x + 4, y - 2, 3, 1);
      g.fillStyle = 'rgba(16,10,6,.25)'; g.fillRect(x + 10, y - 1, 1, 5);
      g.fillStyle = INK; for (let i = 0; i < 3; i++) { const gx = x + 13 + i * 5; g.fillRect(gx, y + 2, 4, 1); g.fillRect(gx + ((i + d.title) % 2 ? 0 : 3), y + 3, 1, 2); g.fillRect(gx, y + 4, 4, 1); }
      g.fillStyle = '#8a6243'; g.fillRect(x + 12, y + 6, 17, 1);
      /* 결재란: 담당 · 과장 · 부장 — two signed, one empty */
      const tx = x + d.tx, ty = y + 8;
      g.fillStyle = '#e9dcc3'; g.fillRect(tx, ty, 34, 3); g.fillStyle = '#8a94a6'; g.fillRect(tx, ty, 34, 1); g.fillRect(tx, ty + 3, 34, 1); g.fillRect(tx, ty + 15, 34, 1); for (let i = 0; i < 4; i++) g.fillRect(tx + i * 11, ty, 1, 16);
      g.fillStyle = '#6a625c'; for (let i = 0; i < 3; i++) g.fillRect(tx + 3 + i * 11, ty + 1, 5, 1);
      for (let i = 0; i < 3; i++) { const cx = tx + i * 11 + 1, cy = ty + 4;
        if (d.sig[i] === 1) { g.fillStyle = '#3b5bbd'; [[1, 7], [2, 6], [3, 5], [4, 7], [5, 6], [6, 4], [7, 6], [8, 7]].forEach(([a, b]) => g.fillRect(cx + a, cy + b, 1, 1)); g.fillRect(cx + 2, cy + 8, 6, 1); }
        else if (d.sig[i] === 2) { g.fillStyle = '#c0392b'; g.fillRect(cx + 3, cy + 2, 4, 1); g.fillRect(cx + 3, cy + 7, 4, 1); g.fillRect(cx + 2, cy + 3, 1, 4); g.fillRect(cx + 7, cy + 3, 1, 4); g.fillRect(cx + 4, cy + 4, 2, 2); } }
      if (!d.mark) { const bx = x + d.bx, by = ty + 4, on = Math.floor(T * 6) % 2; g.fillStyle = 'rgba(184,64,47,.12)'; g.fillRect(bx, by, 10, 10); g.fillStyle = RED;
        for (let i = on; i < 10; i += 2) { g.fillRect(bx + i, by, 1, 1); g.fillRect(bx + 9 - i, by + 9, 1, 1); g.fillRect(bx, by + 9 - i, 1, 1); g.fillRect(bx + 9, by + i, 1, 1); } }
      g.fillStyle = '#c9b79a'; d.lines.forEach((w, i) => g.fillRect(x + 4, y + 27 + i * 4, w, 1));
      DOT.bev(g, x + 4, y + 43, 18, 5, '#efe6d3', '#fff', '#c9b79a'); g.fillStyle = '#6a625c'; g.fillRect(x + 12, y + 45, 8, 1);
      if (d.hot) { g.fillStyle = RED; g.fillRect(x + 29, y + 42, 7, 6); g.fillStyle = '#FFFDF8'; g.fillRect(x + 31, y + 43, 3, 1); g.fillRect(x + 33, y + 44, 1, 2); g.fillRect(x + 31, y + 46, 3, 1); }
      /* the red mark shows once the rubber has met the paper */
      if (d.mark && pt >= .05) { const mx = x + d.bx - Math.round(d.off), my = ty + 4; sealAt(mx, my, '#c0392b', .92); g.fillStyle = 'rgba(192,57,43,.6)'; d.spk.forEach(([a, b]) => g.fillRect(mx + a, my + b, 1, 1)); }
    };
    /* layers, back to front: the seal, the fist round its handle, the sleeve, the shirt cuff */
    const drawHand = (yb, s) => {
      const X = SX, bot = Math.round(yb), st = bot - 9, ft = st - 9 + s, ct = ft - 3;
      g.drawImage(kit.stamp, X - 6, st);
      if (s) { g.fillStyle = RED; g.fillRect(X - 7, bot - 3, 1, 2); g.fillRect(X + 6, bot - 3, 1, 2); g.fillStyle = '#1c1410'; g.fillRect(X - 7, bot - 1, 14, 1); }
      g.drawImage(kit.fist, X - 9, ft);
      if (ct > -1) g.drawImage(kit.sleeve, 0, 150 - (ct + 1), 16, ct + 1, X - 8, -1, 16, ct + 1);
      g.drawImage(kit.cuff, X - 8, ct);
    };
    function paint(dt) {
      if (!kit) kit = sealKit();
      if (!kit) { g.fillStyle = '#6e4630'; g.fillRect(0, 0, 213, 137); return; }
      const jolt = pt >= .05 && pt < .09 && doc && doc.mark ? 1 : 0;
      g.setTransform(1, 0, 0, 1, 0, jolt);
      g.drawImage(kit.bg, 0, 0);
      for (let i = 0; i < Math.min(filed, 6); i++) { const fx = 6 + (i & 1), fy = 117 - i; g.drawImage(SEAL_IMG.sheet, fx, fy); g.fillStyle = '#c0392b'; g.fillRect(fx + 30, fy + 5, 2, 2); }
      if (doc) drawDoc(doc);
      g.drawImage(kit.front, 3, 115);
      if (blot) sealAt(blot.x, blot.y, '#c0392b', .55);
      const yb = stampY(), lift = clamp((DOWN - yb) / (DOWN - REST + 2), 0, 1), sw = Math.round(14 - lift * 5), sx = Math.round(lift * 4);
      g.fillStyle = `rgba(20,14,12,${(.4 - lift * .3).toFixed(2)})`; g.fillRect(SX - (sw >> 1) + sx, DOWN - 1 + (sx >> 1), sw, 2);
      if (rip) { rip.t += dt; if (rip.t > .28) rip = null; else { const r = 6 + rip.t * 45; g.fillStyle = `rgba(242,187,102,${(1 - rip.t / .28).toFixed(2)})`; for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; g.fillRect(Math.round(SX + Math.cos(a) * r), Math.round(DOWN - 4 + Math.sin(a) * r * .45), 1, 1); } } }
      drawHand(yb, pt >= .05 && pt < .09 ? 1 : 0);
      k.fx.draw(g, dt);
      g.setTransform(1, 0, 0, 1, 0, 0);
    }
    c.frame(dt => {
      T += dt; pt += dt; down = Math.max(0, down - dt);
      /* impact effects fire when the drawn seal reaches the paper */
      if (boom && pt >= .05) { k.fx.add(SX, DOWN - 3, ['#B8402F', '#d6573f', '#F2BB66'], 8, 55); rip = { t: 0 }; tone(110, .09, 'sine', .14); tone(190, .04, 'square', .04); pop(boom.ok); boom = null; }
      if (doc) {
        if (doc.hold > 0) { doc.hold -= dt; if (doc.hold <= 0) doc.v = doc.v0 * 2.8; }
        doc.x -= doc.v * dt; if (!doc.mark && doc.x + doc.bx + 10 < SX - tol - 2) { c.fail('서류가 결재 없이 지나갔습니다.'); return; }
        if (doc.x < -40) { if (doc.mark && !doc.filed) { doc.filed = true; filed++; } if (n < need) spawn(); }
      }
      paint(dt);
    });
  } });