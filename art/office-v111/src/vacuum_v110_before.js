add({ id: 'vacuum', name: '로봇청소기 조종', cmd: '로봇청소기를 몰아 먼지를 전부 빨아들여라', hint: '← → 로 방향만 틉니다 · 청소기는 계속 앞으로 갑니다', boss: '로봇청소기가 또 길을 잃었네. 자네가 몰게.', time: 24, lv: 2, icon: '🧹',
  setup(root, c) {
    const k = KD(root, c), g = k.g, need = c.relax ? 7 : 10, dust = [], floor = document.createElement('canvas'), fg = floor.getContext('2d'); let kit = vacKit();
    floor.width = 213; floor.height = 137; if (kit) fg.drawImage(kit.floor, 0, 0); else { fg.fillStyle = '#4e5667'; fg.fillRect(0, 0, 213, 137); }
    while (dust.length < need) { const x = rand(16, 197), y = rand(28, 124); if (Math.hypot(x - 106, y - 76) > 20 && dust.every(d => Math.hypot(d[0] - x, d[1] - y) > 16)) dust.push([x, y, dust.length % 3]); }
    let x = 106, y = 76, a = -Math.PI / 2, t = 0, got = 0; const show = () => k.hud(`먼지 ${got} / ${need}`); show();
    c.frame(dt => {
      t += dt; const u = k.ax() || (k.down ? (k.mx < 106 ? -1 : 1) : 0); a += u * 3.3 * dt; x += Math.cos(a) * 50 * dt; y += Math.sin(a) * 50 * dt;
      if (x < 11) { x = 11; a = Math.PI - a; tone(140, .04, 'square', .04); } if (x > 202) { x = 202; a = Math.PI - a; tone(140, .04, 'square', .04); } if (y < 25) { y = 25; a = -a; tone(140, .04, 'square', .04); } if (y > 126) { y = 126; a = -a; tone(140, .04, 'square', .04); }
      /* the cleaned path: a lighter stripe brushed into the pile */
      fg.fillStyle = 'rgba(200,214,232,.025)'; fg.fillRect(Math.round(x) - 6, Math.round(y) - 6, 12, 12);
      for (let i = dust.length - 1; i >= 0; i--) if (Math.hypot(dust[i][0] - x, dust[i][1] - y) < 10) { k.fx.add(dust[i][0], dust[i][1], ['#8d877c', '#c9c3b6', '#FFFDF8'], 6, 35); dust.splice(i, 1); got++; show(); tone(520 + got * 30, .04, 'square', .04); if (got >= need) { c.win(); return; } }
      g.drawImage(floor, 0, 0);
      if (!kit) kit = vacKit();
      for (const [dx, dy, v] of dust) { const X = Math.round(dx), Y = Math.round(dy); if (kit) g.drawImage(kit.dust[v || 0], X - 4, Y - 4); else { g.fillStyle = '#c9c3b6'; g.fillRect(X - 3, Y - 1, 6, 3); } }
      const X = Math.round(x), Y = Math.round(y);
      if (kit) { const f = ((Math.round(a / (Math.PI / 8)) % 16) + 16) % 16; g.drawImage(kit.sh, f * 22, 0, 22, 22, X - 11, Y - 11, 22, 22); g.drawImage(kit.vac, f * 22, 0, 22, 22, X - 11, Y - 11, 22, 22); }
      else { g.fillStyle = '#3a3d44'; g.beginPath(); g.arc(X, Y, 8, 0, 7); g.fill(); }
      /* two side brushes spinning in toward the mouth */
      for (const s of [-.8, .8]) { const bx = X + Math.cos(a + s) * 8, by = Y + Math.sin(a + s) * 8; g.fillStyle = '#d9cfa8'; for (let j = 0; j < 3; j++) { const b = t * 22 * Math.sign(s) + j * 2.094; g.fillRect(Math.round(bx + Math.cos(b) * 2.4), Math.round(by + Math.sin(b) * 2.4), 1, 1); } g.fillStyle = '#241C1A'; g.fillRect(Math.round(bx), Math.round(by), 1, 1); }
      g.fillStyle = '#15171b'; for (let s = -.6; s <= .61; s += .2) g.fillRect(Math.round(X + Math.cos(a + s) * 6.5), Math.round(Y + Math.sin(a + s) * 6.5), 1, 1);
      g.fillStyle = Math.floor(t * 4) % 2 ? '#3D755D' : '#5fd08a'; g.fillRect(Math.round(X + Math.cos(a) * 5) - 1, Math.round(Y + Math.sin(a) * 5) - 1, 2, 2);
      k.fx.draw(g, dt);
    });
  } });