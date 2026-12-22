add({ id: 'revolve', name: '로비 회전문', cmd: '날개가 비켜난 순간 회전문에 뛰어들어라', hint: '발판이 초록색일 때 클릭 또는 스페이스 · 세 번 통과', boss: '로비 회전문이 요즘 좀 빨라졌더군.', time: 17, lv: 2, icon: '🌀',
  setup(root, c) {
    const k = g3(root, c); if (!k) return alt3(root, c, 'seal');
    const { T, scene, cam, M, box, cyl } = k, inp = K3I(root, c), hud = hud3(root), need = c.relax ? 2 : 3, EA = Math.atan2(2.5, 1.2);
    room3(k, { z: -13, floor: ['#8a94a6', '#808a9c', '#9099ab', '#858fa1'], wall: 0xd9cfc6 });
    const door = new T.Group(); scene.add(door);
    const glass = new T.MeshStandardMaterial({ color: 0x9fd4ff, transparent: true, opacity: .38, roughness: .1 }), frame = M(0x2a211e, { roughness: .4 });
    for (let i = 0; i < 4; i++) { const w = new T.Group(); w.rotation.y = i * Math.PI / 2; box(2.3, 3.6, .08, glass, 1.25, 1.9, 0, w).castShadow = false; box(2.4, .14, .14, frame, 1.25, 3.72, 0, w); box(2.4, .14, .14, frame, 1.25, .1, 0, w); box(.12, 3.6, .14, frame, 2.4, 1.9, 0, w); door.add(w); }
    cyl(.14, .14, 3.9, frame, 0, 1.95, 0, door, 12); cyl(2.8, 2.8, .16, M(0x8a94a6, { roughness: .4 }), 0, 3.95, 0, null, 36); cyl(2.8, 2.8, .05, M(0x5c6679), 0, .03, 0, null, 36).castShadow = false;
    [-1, 1].forEach(s => { box(14, 4.2, .3, M(0xc9d0dc), s * 9.8, 2.1, 0); box(.3, 4.2, .5, frame, s * 2.85, 2.1, 0); });
    const matM = new T.MeshBasicMaterial({ color: 0xB8402F, toneMapped: false }), mat = box(2.2, .04, 1.6, matM, 1.2, .02, 4.6); mat.castShadow = false;
    const me = K3.worker(); me.g.scale.setScalar(.8); me.g.rotation.y = Math.PI; me.g.position.set(1.2, 0, 4.8); scene.add(me.g);
    cam.position.set(0, 5.4, 12.6); cam.lookAt(0, 1.7, 0);
    let th = rand(0, 6), sp = 1.5 * (Math.random() < .5 ? 1 : -1), n = 0, go = -1, t = 0; hud(`통과 0 / ${need}`);
    const blocked = () => { const q = Math.PI / 2, r = (((-th - EA) % q) + q) % q; return Math.min(r, q - r) < .4; };
    const dash = () => { if (go >= 0) return; if (blocked()) { c.fail('회전문 날개에 정면으로 부딪혔습니다.\n날개가 지나간 직후에 들어가야 합니다.'); return; } go = 0; sfx.tap(); };
    inp.onTap = dash; inp.onKey = code => { if (code === 'Space' || code === 'ArrowUp') dash(); };
    c.frame(dt => {
      t += dt; th += sp * dt; door.rotation.y = th; matM.color.setHex(go >= 0 || !blocked() ? 0x3D9A6A : 0xB8402F);
      if (go >= 0) { go += dt / .42; const z = 4.8 - go * 9.6; me.g.position.z = z; me.legL.rotation.x = Math.sin(t * 22) * .8; me.legR.rotation.x = -Math.sin(t * 22) * .8; me.g.position.y = Math.abs(Math.sin(t * 22)) * .08;
        if (go >= 1) { go = -1; n++; hud(`통과 ${n} / ${need}`); sfx.ok(); if (n >= need) { c.win(); return; } me.g.position.set(1.2, 0, 4.8); me.legL.rotation.x = me.legR.rotation.x = 0; sp = -Math.sign(sp) * (Math.abs(sp) + (c.relax ? .3 : .5)); } }
      k.render();
    });
  } });
