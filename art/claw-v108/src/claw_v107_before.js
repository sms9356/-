add({ id: 'claw', name: '인형뽑기', cmd: '금색 “퇴근” 캡슐을 집어 올려라', hint: '방향키(또는 화면 누르기)로 이동 · 스페이스로 내리기 · 세 번 · 회색을 집으면 실패', boss: '휴게실 뽑기 기계에 퇴근권이 들어 있다더군.', time: 24, lv: 3, icon: '🕹️',
  setup(root, c) {
    const k = g3(root, c); if (!k) return alt3(root, c, 'shell');
    const { T, scene, cam, M, box, cyl, put } = k, inp = K3I(root, c), hud = hud3(root), XR = 2.6, ZR = 1.7;
    scene.background = k.lin(0x241a38); box(40, .2, 40, M(0x3a2452), 0, -.1, 0).castShadow = false; box(7.2, .3, 5.4, M(0xe8a0b4), 0, .15, 0); box(7.2, 6.6, .2, M(0x6B4A72), 0, 3.3, -2.7); [[-3.6, -2.7], [3.6, -2.7], [-3.6, 2.7], [3.6, 2.7]].forEach(([x, z]) => box(.24, 6.6, .24, M(0xB8402F), x, 3.3, z)); box(7.4, .4, 5.6, M(0xB8402F), 0, 6.7, 0);
    const side = new T.MeshStandardMaterial({ color: 0x9fd4ff, transparent: true, opacity: .13, roughness: .1 }); [-3.6, 3.6].forEach(x => { box(.06, 6.2, 5.2, side, x, 3.3, 0).castShadow = false; });
    k.glow(0xffc8e0, 9, .25, 0, 5.5, 0);
    const caps = [], cols = [0x8a94a6, 0x5c6679, 0x9099ab, 0x6a7385, 0x7d8698]; let tries = 0;
    while (caps.length < 6 && tries++ < 200) { const x = rand(-XR, XR), z = rand(-ZR, ZR); if (caps.every(q => Math.hypot(q.x - x, q.z - z) > 1.25)) { const gold = caps.length === 0, m = put(new T.SphereGeometry(.44, 20, 14), M(gold ? 0xF2BB66 : cols[caps.length % 5], { roughness: gold ? .25 : .5, metalness: gold ? .5 : 0 }), x, .74, z); put(new T.TorusGeometry(.44, .03, 6, 24), M(0x2a211e), 0, 0, 0, m).rotation.x = Math.PI / 2; if (gold) k.glow(0xffe08a, 2.4, .5, 0, .2, 0, m); caps.push({ m, x, z, gold }); } }
    const claw = new T.Group(); scene.add(claw); const rod = cyl(.05, .05, 6, M(0x2a211e), 0, 3, 0, claw, 8); put(new T.SphereGeometry(.26, 14, 10), M(0xc9d0dc, { metalness: .7, roughness: .3 }), 0, 0, 0, claw);
    const prongs = [0, 1, 2].map(i => { const g = new T.Group(); g.rotation.y = i * 2.094; const p = box(.08, .7, .12, M(0xc9d0dc, { metalness: .7, roughness: .3 }), .3, -.3, 0, g); p.rotation.z = .5; claw.add(g); return p; });
    const sh = k.ao(0, .32, 0, 1.3, 1.3, .7);
    cam.position.set(0, 6.4, 10.2); cam.lookAt(0, 2.2, 0);
    let cx = 0, cz = 0, y = 5, st = 'move', held = null, left = 3, ray = new T.Raycaster(), pl = new T.Plane(new T.Vector3(0, 1, 0), -.7), hitP = new T.Vector3(); const show = () => hud(`남은 기회 ${left}`); show();
    const drop = () => { if (st !== 'move' || left <= 0) return; st = 'down'; left--; show(); tone(200, .2, 'sawtooth', .03); };
    inp.onKey = code => { if (code === 'Space' || code === 'Enter') drop(); }; root.append(h('button', { class: 'btn sun g3-btn', type: 'button', onclick: drop }, '내리기'));
    c.frame(dt => {
      if (st === 'move') { let dx = inp.ax(), dz = inp.ay(); if (!dx && !dz && inp.down) { ray.setFromCamera({ x: inp.x, y: inp.y }, cam); if (ray.ray.intersectPlane(pl, hitP)) { const ex = hitP.x - cx, ez = hitP.z - cz, d = Math.hypot(ex, ez); if (d > .08) { dx = ex / d; dz = ez / d; } } } cx = clamp(cx + dx * 2.5 * dt, -XR, XR); cz = clamp(cz + dz * 2.5 * dt, -ZR, ZR); }
      else if (st === 'down') { y -= 5 * dt; if (y <= 1.45) { y = 1.45; const q = caps.filter(q => !q.gone).map(q => [Math.hypot(q.x - cx, q.z - cz), q]).sort((a, b) => a[0] - b[0])[0]; if (q && q[0] < .56) held = q[1]; st = 'up'; tone(held ? 600 : 160, .08, 'square', .05); } }
      else { y += 4.2 * dt; if (held) held.m.position.set(cx, y - .62, cz); if (y >= 5) { y = 5; st = 'move'; if (held) { if (held.gold) { c.win(); return; } c.fail('회색 “야근” 캡슐을 뽑았습니다.\n금색 캡슐의 그림자를 보고 맞춰야 합니다.'); return; } if (left <= 0) { c.fail('세 번 모두 허공만 집었습니다.\n집게 그림자를 캡슐에 겹쳐야 합니다.'); return; } } }
      claw.position.set(cx, y, cz); rod.scale.y = 1; sh.position.set(cx, .32, cz); const op = st === 'up' && held ? .28 : st === 'down' ? .75 : .5; prongs.forEach(p => { p.rotation.z = op; });
      k.render();
    });
  } });
