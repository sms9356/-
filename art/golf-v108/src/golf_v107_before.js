add({ id: 'golf', name: '접대 퍼팅', cmd: '기울기를 읽고 공을 홀에 넣어라', hint: '마우스로 방향 · 누르고 있다가 점선이 홀에 닿으면 떼기 · 세 번', boss: '사무실 퍼팅 한 판 하고 가지. 넣으면 퇴근이야.', time: 24, lv: 2, icon: '⛳',
  setup(root, c) {
    const k = g3(root, c); if (!k) return alt3(root, c, 'darts');
    const { T, scene, cam, M, box, cyl, put } = k, inp = K3I(root, c), hud = hud3(root), bar = bar3(root);
    room3(k, { z: -10 });
    const gt = K3.tex(128, 128, g => { g.fillStyle = '#4f9a5c'; g.fillRect(0, 0, 128, 128); for (let i = 0; i < 300; i++) { g.fillStyle = i % 2 ? 'rgba(255,255,255,.06)' : 'rgba(0,0,0,.07)'; g.fillRect((i * 53) % 128, (i * 29) % 128, 2, 5); } }, 3, 6);
    box(7.6, .12, 14.4, new T.MeshStandardMaterial({ map: gt, roughness: .9 }), 0, .06, -1.6); box(8, .1, 14.8, M(0x2a211e), 0, .04, -1.6).castShadow = false;
    const hx = rand(-2.2, 2.2), hz = rand(-7, -4), slope = (Math.random() < .5 ? 1 : -1) * rand(.6, 1.5) * (c.relax ? .6 : 1), SX = 0, SZ = 4.4;
    cyl(.44, .44, .02, new T.MeshBasicMaterial({ color: 0x1a1412 }), hx, .13, hz, null, 24).castShadow = false; cyl(.03, .03, 2.2, M(0xfffdf8), hx, 1.2, hz, null, 8); box(.7, .44, .03, M(0xB8402F), hx + .36, 2.05, hz);
    for (let i = 0; i < 3; i++) { const a = put(new T.ConeGeometry(.22, .6, 3), new T.MeshBasicMaterial({ color: 0xfffdf8, transparent: true, opacity: .55, toneMapped: false }), -Math.sign(slope) * 2.6, .14, -5 + i * 3.2); a.rotation.z = -Math.sign(slope) * Math.PI / 2; a.rotation.x = 0; a.scale.y = .6 + Math.abs(slope) * .5; a.castShadow = false; }
    const ball = put(new T.SphereGeometry(.2, 18, 14), M(0xfffdf8, { roughness: .3 }), SX, .32, SZ), dots = Array.from({ length: 26 }, () => { const d = put(new T.SphereGeometry(.07, 6, 5), new T.MeshBasicMaterial({ color: 0xF2BB66, toneMapped: false }), 0, .2, 0); d.castShadow = false; return d; });
    cam.position.set(0, 7.2, 11.6); cam.lookAt(0, .4, -2.4);
    let tries = c.relax ? 4 : 3, pw = 0, charging = false, roll = null; const show = () => hud(`남은 퍼팅 ${tries} · ${slope > 0 ? '오른쪽' : '왼쪽'}으로 기움`); show();
    const sim = (ang, p, each) => { let x = SX, z = SZ, v = 3.2 + p * 9.5, vx = Math.sin(ang) * v, vz = -Math.cos(ang) * v, t = 0; while (t < 6) { const sp = Math.hypot(vx, vz); if (sp < .25) break; const dec = 3.3 * .03; vx -= vx / sp * dec; vz -= vz / sp * dec; vx += slope * 1.5 * .03; x += vx * .03; z += vz * .03; t += .03; if (each(x, z, sp, t)) return true; } return false; };
    const angle = () => clamp(inp.x, -1, 1) * .62;
    inp.onTap = () => { if (!roll && tries > 0) { charging = true; pw = 0; } };
    inp.onUp = () => { if (!charging) return; charging = false; tries--; show(); roll = { ang: angle(), p: pw, x: SX, z: SZ, v: 3.2 + pw * 9.5 }; roll.vx = Math.sin(roll.ang) * roll.v; roll.vz = -Math.cos(roll.ang) * roll.v; tone(700, .05, 'square', .05); };
    c.frame(dt => {
      if (charging) pw = Math.min(1, pw + dt / (c.relax ? 1.8 : 1.4)); bar(charging ? pw : 0);
      if (roll) { const sp = Math.hypot(roll.vx, roll.vz); if (sp < .25) { roll = null; if (tries <= 0) { c.fail('공이 홀을 외면했습니다.\n기울기 반대쪽을 겨냥해야 합니다.'); return; } ball.position.set(SX, .32, SZ); }
        else { roll.vx -= roll.vx / sp * 3.3 * dt; roll.vz -= roll.vz / sp * 3.3 * dt; roll.vx += slope * 1.5 * dt; roll.x += roll.vx * dt; roll.z += roll.vz * dt; ball.position.set(roll.x, .32, roll.z); ball.rotation.x -= sp * dt * 3;
          if (Math.hypot(roll.x - hx, roll.z - hz) < .46 && sp < 7) { ball.position.set(hx, .1, hz); sfx.ok(); c.win(); return; } if (Math.abs(roll.x) > 3.9 || roll.z < -9 || roll.z > 6) { roll.vx = roll.vz = 0; } } }
      let i = 0; const on = !roll && tries > 0; if (on) sim(angle(), charging ? pw : .12, (x, z, sp, t) => { if (Math.round(t / .03) % 5 === 0 && i < dots.length) { dots[i].position.set(x, .2, z); dots[i].visible = true; i++; } return false; }); for (; i < dots.length; i++) dots[i].visible = false; if (!on) dots.forEach(d => { d.visible = false; });
      k.render();
    });
  } });
