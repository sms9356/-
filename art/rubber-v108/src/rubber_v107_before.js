add({ id: 'rubber', name: '고무줄 사격', cmd: '고무줄로 종이컵을 전부 맞혀 떨어뜨려라', hint: '조준해서 클릭 · 컵 다섯 개 · 고무줄은 여덟 개', boss: '책상 위 종이컵 좀 치우게. 손은 대지 말고.', time: 20, lv: 2, icon: '🔫',
  setup(root, c) {
    const k = g3(root, c); if (!k) return alt3(root, c, 'mosq');
    const { T, scene, cam, M, box, put } = k, inp = K3I(root, c), hud = hud3(root), ray = new T.Raycaster(), cups = [], falls = [];
    room3(k, { z: -9 }); box(15, .2, 2.4, M(0xb98a5e), 0, 2, -5); box(15, .12, 2.2, M(0x8a6243), 0, 3.9, -6.2); [-7, 0, 7].forEach(x => { box(.2, 2, 2.2, M(0x2a211e), x, 1, -5); box(.2, 1.9, .2, M(0x2a211e), x, 2.95, -7); });
    for (let i = 0; i < 5; i++) { const up = i % 2, m = put(new T.CylinderGeometry(.34, .25, .72, 16), M(i % 2 ? 0xfffdf8 : 0xF2BB66, { roughness: .5 }), 0, 0, 0); put(new T.CylinderGeometry(.345, .32, .14, 16), M(0xB8402F), 0, .22, 0, m); cups.push({ m, y: (up ? 3.96 : 2.1) + .36, z: up ? -6.2 : -5, x: rand(-6, 6), v: rand(1.1, 2.4) * (Math.random() < .5 ? 1 : -1) * (c.relax ? .7 : 1), up: false }); }
    const cross = h('i', { class: 'g3-cross' }); root.append(cross); cam.position.set(0, 3.6, 9); cam.lookAt(0, 2.9, -5);
    let ammo = c.relax ? 10 : 8, t = 0; const left = () => cups.filter(q => !q.dead).length, show = () => hud(`남은 컵 ${left()} · 고무줄 ${ammo}`); show();
    inp.onTap = (x, y) => { if (ammo <= 0) return; ammo--; tone(900, .04, 'square', .05); ray.setFromCamera({ x, y }, cam); const hit = ray.intersectObjects(cups.filter(q => !q.dead).map(q => q.m), true)[0];
      if (hit) { let o = hit.object; while (o.parent && !cups.some(q => q.m === o)) o = o.parent; const q = cups.find(q2 => q2.m === o); q.dead = true; falls.push({ m: q.m, vy: 4, vz: -5, vr: rand(4, 9) }); sfx.ok(); k.glow(0xfff1c9, 1.6, .8, hit.point.x, hit.point.y, hit.point.z); } show();
      if (!left()) { c.after(450, () => c.win()); } else if (ammo <= 0) c.after(450, () => c.fail(`고무줄이 다 떨어졌습니다.\n종이컵이 ${left()}개 남았습니다.`)); };
    c.frame(dt => {
      t += dt; cross.style.transform = `translate(${(inp.x + 1) * 426 - 17}px,${(1 - inp.y) * 274 - 17}px)`;
      for (const q of cups) { if (q.dead) continue; q.x += q.v * dt; if (q.x > 6.6) { q.x = 6.6; q.v = -Math.abs(q.v); } if (q.x < -6.6) { q.x = -6.6; q.v = Math.abs(q.v); } q.m.position.set(q.x, q.y + Math.abs(Math.sin(t * 5 + q.v)) * .12, q.z); }
      for (const f of falls) { f.vy -= 14 * dt; f.m.position.y += f.vy * dt; f.m.position.z += f.vz * dt; f.m.rotation.x -= f.vr * dt; if (f.m.position.y < -2) f.m.visible = false; }
      k.render();
    });
  } });
