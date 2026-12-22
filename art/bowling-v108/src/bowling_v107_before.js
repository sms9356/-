add({ id: 'bowling', name: '회식 볼링', cmd: '두 번 굴려 핀 여섯 개 중 다섯 개를 쓰러뜨려라', hint: '움직이는 화살표가 원하는 자리에 왔을 때 클릭 또는 스페이스', boss: '볼링은 스트라이크지. 못 치면 자네가 계산이야.', time: 18, lv: 2, icon: '🎳',
  setup(root, c) {
    const k = g3(root, c); if (!k) return alt3(root, c, 'darts');
    const { T, scene, cam, M, box, cyl, put } = k, inp = K3I(root, c), hud = hud3(root), need = c.relax ? 4 : 5;
    room3(k, { z: -10, wall: 0x3a2452, floor: ['#3a3340', '#342e3a', '#3f3846', '#37313d'] });
    box(3.4, .12, 20, M(0xd9ad7c, { roughness: .25 }), 0, .06, -3); [-1, 1].forEach(s => { box(.5, .1, 20, M(0x2a211e), s * 1.95, .04, -3); box(.2, .5, 20, M(0x5c6679), s * 2.3, .25, -3); });
    for (let i = 0; i < 7; i++) { const a = box(.12, .01, .5, M(0xB8402F), -1.2 + i * .4, .125, 2 - Math.abs(i - 3) * .3); a.castShadow = false; }
    const white = M(0xfffdf8, { roughness: .35 }), red = M(0xB8402F), pins = [[0, -3], [-.5, -3.9], [.5, -3.9], [-1, -4.8], [0, -4.8], [1, -4.8]].map(([x, z]) => { const g = new T.Group(); cyl(.1, .17, .5, white, 0, .25, 0, g, 14); cyl(.13, .1, .22, white, 0, .6, 0, g, 14); put(new T.SphereGeometry(.12, 12, 10), white, 0, .76, 0, g); cyl(.105, .12, .06, red, 0, .5, 0, g, 14); g.position.set(x, .12, z); g.scale.setScalar(1.3); scene.add(g); return { g, x, z, down: false, at: -1, dir: 0 }; });
    const ball = put(new T.SphereGeometry(.34, 20, 16), M(0x3b5bbd, { roughness: .2 }), 0, .46, 6);
    const arrow = put(new T.ConeGeometry(.22, .6, 4), new T.MeshBasicMaterial({ color: 0xF2BB66, toneMapped: false }), 0, .5, 4.6); arrow.rotation.x = -Math.PI / 2; arrow.castShadow = false;
    cam.position.set(0, 4.7, 11.4); cam.lookAt(0, .5, -2.2);
    let t = rand(0, 5), rolls = 2, roll = null, downN = 0; const show = () => hud(`쓰러뜨린 핀 ${downN} / 6 · 남은 공 ${rolls}`); show();
    const fire = () => { if (roll || rolls <= 0) return; const bx = arrow.position.x; rolls--; roll = { x: bx, p: 0 }; tone(120, .3, 'sawtooth', .04);
      const q = pins.filter(p => !p.down && Math.abs(p.x - bx) < .6).sort((a, b) => b.z - a.z); const hitT = z => (6 - z) / 15.5 * 1.25;
      while (q.length) { const p = q.shift(); if (p.down) continue; p.down = true; p.at = hitT(p.z); p.dir = Math.sign(p.x - bx) || (Math.random() < .5 ? 1 : -1); for (const o of pins) if (!o.down && o.z < p.z && p.z - o.z < .95 && Math.abs(o.x - p.x) < .62 && Math.random() < .85) q.push(o); } show(); };
    inp.onTap = fire; inp.onKey = code => { if (code === 'Space' || code === 'Enter') fire(); };
    c.frame(dt => {
      t += dt; if (!roll) { arrow.position.x = Math.sin(t * (c.relax ? 1.7 : 2.3)) * 1.3; ball.position.x = arrow.position.x; arrow.visible = rolls > 0; }
      else { roll.p += dt; const u = roll.p / 1.25; ball.position.set(roll.x, .46, 6 - u * 15.5); ball.rotation.x -= dt * 14; arrow.visible = false;
        for (const p of pins) if (p.down && p.at >= 0 && roll.p >= p.at) { const f = Math.min(1, (roll.p - p.at) / .28); if (!p.snd) { p.snd = true; tone(520 + Math.random() * 200, .05, 'square', .05); } p.g.rotation.x = -f * 1.45; p.g.rotation.z = -p.dir * f * .5; p.g.position.y = .12 + Math.sin(f * 3.14) * .15; }
        if (roll.p > 1.9) { downN = pins.filter(p => p.down).length; show(); if (downN >= need) { c.win(); return; } if (rolls <= 0) { c.fail(`핀 ${downN}개로 끝났습니다.\n${need}개는 쓰러뜨려야 했습니다.`); return; } for (const p of pins) if (p.down) p.g.visible = false; roll = null; ball.position.set(0, .46, 6); } }
      k.render();
    });
  } });
