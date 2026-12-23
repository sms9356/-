add({ id: 'hanoi', name: '서류철 옮기기', cmd: '서류철 세 개를 금색 결재함으로 옮겨라', hint: '함을 눌러 들고 다른 함을 눌러 놓기 (1·2·3 키) · 작은 것 위에 큰 것은 못 놓음', boss: '서류철은 큰 게 밑에 가야지. 순서 지켜서 옮기게.', time: 34, lv: 2, icon: '🗂️',
  /* art (local): an oak desk with real grain, three steel letter trays (the last one brass) with label plates written in code,
     binders built as covers + page block + spine with a label and a finger hole, a desk lamp, a mug and a pencil cup.
     positions, heights and the rules are those of the old version: every binder is .42 thick and sits where the old slab sat */
  setup(root, c) {
    const k = g3(root, c); if (!k) return alt3(root, c, 'boxes');
    const { T, scene, cam, M, box, rb, cyl } = k, inp = K3I(root, c), hud = hud3(root), PX = [-3.6, 0, 3.6], W = [2.9, 2.2, 1.5], COL = [0x3b5bbd, 0x3D755D, 0xB8402F];
    const FONT = "'Galmuri Display','Malgun Gothic',sans-serif";
    room3(k, { z: -7 });
    const wood = k.ctex(512, 128, g => { let sd = 91; const r = () => (sd = sd * 16807 % 2147483647) / 2147483647;
      ['#b98a5e', '#b0814f', '#be8f62', '#b48656'].forEach((col, i) => { g.fillStyle = col; g.fillRect(0, i * 32, 512, 32); g.fillStyle = 'rgba(70,40,20,.5)'; g.fillRect(0, i * 32 + 31, 512, 1); });
      for (let i = 0; i < 260; i++) { g.fillStyle = r() < .7 ? `rgba(90,55,28,${(.08 + r() * .12).toFixed(2)})` : 'rgba(255,225,180,.08)'; const y = r() * 128; g.fillRect(r() * 512 - 40, y, 30 + r() * 140, 1 + (r() < .2 ? 1 : 0)); }
      for (let i = 0; i < 3; i++) { const x = 60 + r() * 400, y = 8 + r() * 112; g.strokeStyle = 'rgba(80,46,22,.35)'; for (let j = 1; j < 4; j++) { g.beginPath(); g.ellipse(x, y, j * 7, j * 2.2, 0, 0, 7); g.stroke(); } } });
    box(16, .5, 6.4, M(0xffffff, { map: wood, roughness: .45 }), 0, 1.25, 0); [-7, 7].forEach(x => box(.4, 1.2, 5.6, M(0x2a211e), x, .5, 0));
    box(16.02, .06, .06, M(0x8a6243, { roughness: .5 }), 0, 1.47, 3.2);
    /* letter trays: the base keeps the old plate size and height, walls and a front lip added, a written label on each lip */
    const steel = M(0x9aa1ad, { roughness: .32, metalness: .65 }), brass = M(0xe6c06a, { roughness: .34, metalness: .5 });
    PX.forEach((x, i) => { const m = i === 2 ? brass : steel;
      rb(3.3, .16, 3, .05, m, x, 1.58, 0); rb(3.3, .52, .08, .03, m, x, 1.84, -1.46); [-1, 1].forEach(s => rb(.08, .4, 3, .03, m, x + s * 1.61, 1.78, 0)); rb(3.3, .2, .08, .03, m, x, 1.68, 1.46);
      k.ao(x + .15, 1.505, .25, 4.1, 3.8, .5);
      const lt = k.ctex(192, 48, g => { g.fillStyle = i === 2 ? '#F2BB66' : '#FFFDF8'; g.fillRect(0, 0, 192, 48); g.fillStyle = '#241C1A'; g.fillRect(0, 0, 192, 3); g.fillRect(0, 45, 192, 3); g.font = `bold 28px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(['1  접수', '2  검토', '3  결재함'][i], 96, 26); });
      const lp = new T.Mesh(new T.PlaneGeometry(1.5, .375), M(0xffffff, { map: lt, roughness: .7 })); lp.position.set(x, 1.68, 1.505); scene.add(lp); });
    /* binders: two covers, a block of pages, the spine toward the camera with a label and a finger hole */
    const pageT = k.ctex(64, 32, g => { g.fillStyle = '#f3ead8'; g.fillRect(0, 0, 64, 32); g.fillStyle = '#d6c8ad'; for (let y = 1; y < 32; y += 3) g.fillRect(0, y, 64, 1); });
    const discs = W.map((w, i) => { const m = new T.Group(); scene.add(m); const cov = M(COL[i], { roughness: .5 });
      rb(w, .07, 2.3, .03, cov, 0, .175, 0, m); rb(w, .07, 2.3, .03, cov, 0, -.175, 0, m);
      box(w - .16, .28, 2.16, M(0xffffff, { map: pageT, roughness: .9 }), .04, 0, -.03, m);
      rb(w, .42, .1, .04, cov, 0, 0, 1.12, m);
      const lw = w * .6, cw = Math.round(48 * lw / .26), lt = k.ctex(cw, 48, g => { g.fillStyle = '#FFFDF8'; g.fillRect(0, 0, cw, 48); g.fillStyle = '#241C1A'; g.font = `bold 26px ${FONT}`; g.textBaseline = 'middle'; g.fillText(['인사', '총무', '영업'][i] + ' 결재', 10, 26); g.fillStyle = '#c9b79a'; g.fillRect(cw - 46, 14, 34, 4); g.fillRect(cw - 46, 28, 24, 4); });
      const lab = new T.Mesh(new T.PlaneGeometry(lw, .26), M(0xffffff, { map: lt, roughness: .8 })); lab.position.set(-w * .12, 0, 1.176); m.add(lab);
      const hole = cyl(.075, .075, .02, M(0x1a1412, { roughness: .9 }), w * .36, 0, 1.172, m, 14); hole.rotation.x = Math.PI / 2;
      return { m, s: i, y: 0, x: PX[0] }; });
    /* desk things, kept clear of the trays */
    const lampM = M(0x2f4a3c, { roughness: .35, metalness: .4 });
    cyl(.5, .55, .12, lampM, -6.6, 1.56, -2.2, null, 20); const arm = cyl(.05, .05, 2.2, M(0xc9d0dc, { roughness: .3, metalness: .9 }), -6.4, 2.6, -2.2, null, 8); arm.rotation.z = -.25;
    const shade = cyl(.18, .55, .5, lampM, -5.95, 3.6, -2.0, null, 20); shade.rotation.z = -.5; k.glow(0xffd28a, 2.6, .45, -5.7, 3.25, -1.9); k.ao(-6.5, 1.505, -2.2, 1.8, 1.8, .45);
    cyl(.32, .3, .62, M(0xf3ead8, { roughness: .25 }), 6.15, 1.81, -.45, null, 20); cyl(.33, .33, .12, M(0xB8402F, { roughness: .3 }), 6.15, 1.62, -.45, null, 20); cyl(.27, .27, .02, M(0x3a2216, { roughness: .2 }), 6.15, 2.1, -.45, null, 20);
    k.put(new T.TorusGeometry(.17, .05, 8, 16), M(0xf3ead8, { roughness: .25 }), 6.51, 1.84, -.45); k.ao(6.25, 1.505, -.4, 1.1, 1.1, .5);
    cyl(.28, .28, .7, M(0x2a2c31, { roughness: .4, metalness: .5 }), 6.6, 1.85, -2.0, null, 16); k.ao(6.65, 1.505, -1.95, 1, 1, .5);
    [[0xF2BB66, -.08, .1], [0x3b5bbd, .1, -.12], [0xB8402F, -.02, -.05]].forEach(([col, dx, rz]) => { const p = cyl(.04, .04, 1.1, M(col, { roughness: .5 }), 6.6 + dx, 2.35, -2.0 + dx, null, 6); p.rotation.z = rz; });
    const halo = k.glow(0xF2BB66, 3.4, 0, 0, 0, 0);
    const pegs = [[0], [1, 2], []]; let sel = -1, moves = 0, done = false; cam.position.set(0, 7, 10.5); cam.lookAt(0, 2, 0); const show = () => hud(`옮긴 횟수 ${moves}`); show();
    const click = p => { if (done) return; if (sel < 0) { if (pegs[p].length) { sel = p; sfx.tap(); } return; } if (p === sel) { sel = -1; return; } const d = pegs[sel][pegs[sel].length - 1], top = pegs[p][pegs[p].length - 1]; if (top !== undefined && top > d) { tone(140, .12, 'square', .05); sel = -1; return; }
      pegs[sel].pop(); pegs[p].push(d); sel = -1; moves++; show(); tone(420 + d * 80, .05, 'square', .05); if (pegs[2].length === 3) { done = true; sfx.ok(); c.after(500, () => c.win()); } };
    inp.onTap = x => click(x < -.33 ? 0 : x > .33 ? 2 : 1); inp.onKey = code => { const m = /^(?:Digit|Numpad)([1-3])$/.exec(code); if (m) click(+m[1] - 1); };
    c.frame(dt => {
      pegs.forEach((pg, p) => pg.forEach((d, i) => { const o = discs[d], lift = p === sel && i === pg.length - 1, ty = 1.87 + i * .44 + (lift ? 1.5 : 0); o.x += (PX[p] - o.x) * Math.min(1, dt * 14); o.y += (ty - o.y) * Math.min(1, dt * 14); o.m.position.set(o.x, o.y, 0); }));
      /* the lifted binder carries a soft gold glow */
      if (sel >= 0 && pegs[sel].length) { const o = discs[pegs[sel][pegs[sel].length - 1]]; halo.position.set(o.x, o.y - .3, .4); halo.material.opacity = .32; } else halo.material.opacity = 0;
      k.render();
    });
  } });
