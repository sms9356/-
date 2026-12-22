add({ id: 'roulette', name: '점심 룰렛', cmd: '룰렛을 금색 “국밥” 칸에 멈춰라', hint: '바늘이 금색 칸에 올 때 클릭 또는 스페이스 · 기회는 두 번', boss: '점심은 룰렛으로 정하지. 난 국밥이 좋던데.', time: 12, lv: 2, icon: '🎡',
  setup(root, c) {
    const k = g3(root, c); if (!k) return alt3(root, c, 'seal');
    const { T, scene, cam, M, box, cyl, put } = k, inp = K3I(root, c), hud = hud3(root), SEG = 8, gold = c.relax ? [0, 2, 4, 6] : [0, 3, 6];
    room3(k, { z: -6, wins: [-9, 9] });
    const wheel = new T.Group(), cols = [0xB8402F, 0xfffdf8, 0x3b5bbd, 0xfffdf8]; wheel.rotation.x = Math.PI / 2; wheel.position.set(0, 4.3, -3); scene.add(wheel);
    const spin = new T.Group(); wheel.add(spin);
    for (let i = 0; i < SEG; i++) { const g = gold.includes(i), m = new T.Mesh(new T.CylinderGeometry(3, 3, .4, 10, 1, false, i * Math.PI * 2 / SEG, Math.PI * 2 / SEG), M(g ? 0xF2BB66 : cols[i % 4], { roughness: g ? .3 : .6, metalness: g ? .35 : 0 })); m.castShadow = true; spin.add(m); const a = (i + .5) * Math.PI * 2 / SEG; put(new T.SphereGeometry(.09, 8, 6), M(0x2a211e), Math.sin(i * Math.PI * 2 / SEG) * 2.85, .24, Math.cos(i * Math.PI * 2 / SEG) * 2.85, spin); if (g) { const s = box(.7, .1, .7, M(0xB8402F), Math.sin(a) * 1.9, .24, Math.cos(a) * 1.9, spin); s.rotation.y = a + .78; } }
    cyl(.45, .45, .6, M(0x2a211e), 0, 0, 0, spin, 20); cyl(3.2, 3.2, .3, M(0x2a211e), 0, -.2, 0, wheel, 40);
    box(.6, 4.6, .5, M(0x5a4137), 0, 2.1, -3.6); box(3.4, .3, 1.6, M(0x5a4137), 0, .15, -3.4);
    const pin = put(new T.ConeGeometry(.32, .9, 4), M(0xB8402F, { roughness: .4 }), 0, 7.55, -2.7); pin.rotation.x = Math.PI;
    cam.position.set(0, 4.4, 9.5); cam.lookAt(0, 4.1, -3);
    let a = rand(0, 6), w = c.relax ? 2.1 : 2.7, st = 0, stopAt = 0, tries = 2; hud('금색 칸에 멈추세요 · 기회 2');
    const at = () => Math.floor(((((Math.PI - a) % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2)) / (Math.PI * 2 / SEG));
    const stop = () => { if (st) return; st = 1; tries--; stopAt = a + .15; tone(300, .05, 'square', .05); };
    inp.onTap = stop; inp.onKey = code => { if (code === 'Space' || code === 'Enter') stop(); };
    let lastSeg = -1;
    c.frame(dt => {
      if (st === 0) a += w * dt; else if (st === 1) { a = Math.min(stopAt, a + Math.max(.4, (stopAt - a) * 9) * dt); if (a >= stopAt) { st = 2; const i = at(); if (gold.includes(i)) { sfx.ok(); c.after(450, () => c.win()); } else if (tries > 0) { sfx.tap(); hud('한 번 더! · 기회 1'); c.after(600, () => { st = 0; }); } else c.after(450, () => c.fail('룰렛이 금색 칸을 벗어났습니다.\n오늘 점심은 지부장이 싫어하는 샐러드입니다.')); } }
      spin.rotation.y = a; const s = at(); if (s !== lastSeg) { lastSeg = s; if (st < 2) tone(900, .012, 'square', .03); pin.rotation.z = .25; } pin.rotation.z *= 1 - Math.min(1, dt * 14);
      k.render();
    });
  } });
