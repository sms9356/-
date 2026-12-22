G.dash = { id: 'dash', name: '3D 복도 탈출', cmd: '좌우로 피하며 비상구까지 달려라', hint: '← → 키 또는 화면 왼쪽·오른쪽 클릭 · 부딪히면 실패', boss: '(뒤에서) 김사원! 거기 서!', time: 18, need: 8.1,
  setup(root, c) {
    const bail = () => { root.append(h('div', { class: 'pad col' }, h('p', { class: 'note' }, '이 기기에서는 3D 화면을 쓸 수 없어 이 업무는 자동으로 통과합니다.'))); c.after(900, () => c.win()); };
    const T = window.THREE; if (!T) return bail();
    let R; try { R = new T.WebGLRenderer({ antialias: true }); } catch (e) { return bail(); }
    const RW = 852, RH = 548; R.setPixelRatio(clamp((window.devicePixelRatio || 1) * Math.min(innerWidth / 1280, innerHeight / 720), 1, 2)); R.setSize(RW, RH, false); R.domElement.className = 'dio';
    R.outputEncoding = T.sRGBEncoding; R.toneMapping = T.ACESFilmicToneMapping; R.toneMappingExposure = 1.2;
    root.append(R.domElement, h('div', { class: 'dash-keys' }, h('span', null, '← 왼쪽'), h('span', null, '오른쪽 →')));
    c.cleanup(() => { try { R.dispose(); R.forceContextLoss(); } catch (e) {} });
    const lin = v => new T.Color(v).convertSRGBToLinear();
    const scene = new T.Scene(); scene.background = lin(0x1b1622); scene.fog = new T.Fog(lin(0x1b1622), 18, 66);
    const cam = new T.PerspectiveCamera(70, RW / RH, 0.1, 90);
    const M = (v, o) => new T.MeshStandardMaterial(Object.assign({ color: lin(v), roughness: .8, flatShading: true }, o));
    const tex = (w, hh, draw) => { const cn = document.createElement('canvas'); cn.width = w; cn.height = hh; draw(cn.getContext('2d')); const t = new T.CanvasTexture(cn); t.encoding = T.sRGBEncoding; return t; };
    const LW = 1.6, L = 150, rows = 9, gapZ = 11, z0 = -18, doorZ = z0 - rows * gapZ - 4, mid = -L / 2 + 4, WX = LW * 1.5;
    const add = (geo, mat, x, y, z, ry, rx) => { const m = new T.Mesh(geo, mat); m.position.set(x, y, z); if (ry) m.rotation.y = ry; if (rx) m.rotation.x = rx; scene.add(m); return m; };
    scene.add(new T.HemisphereLight(0xffe9d2, 0x3a2b33, .8)); const sunL = new T.DirectionalLight(0xffc08a, .75); sunL.position.set(-3, 6, 5); scene.add(sunL);
    const ft = tex(128, 128, g => { g.fillStyle = '#5c4a41'; g.fillRect(0, 0, 128, 128); g.fillStyle = '#4B3B35'; g.fillRect(0, 0, 64, 64); g.fillRect(64, 64, 64, 64); g.fillStyle = '#3a2d28'; g.fillRect(0, 0, 128, 2); g.fillRect(0, 64, 128, 2); g.fillRect(0, 0, 2, 128); g.fillRect(64, 0, 2, 128); });
    ft.wrapS = ft.wrapT = T.RepeatWrapping; ft.repeat.set(3, L / 1.6); ft.anisotropy = 8;
    add(new T.PlaneGeometry(LW * 3, L), new T.MeshStandardMaterial({ map: ft, roughness: .35, metalness: .12 }), 0, 0, mid, 0, -Math.PI / 2);
    add(new T.PlaneGeometry(LW * 3, L), new T.MeshBasicMaterial({ color: lin(0x3a4560), side: T.DoubleSide }), 0, 3.2, mid, 0, Math.PI / 2);
    const wallM = M(0xe9dcc3, { side: T.DoubleSide }), trimM = M(0xcdb894), inkM = M(0x2a211e), clayM = M(0xBD7A5F), sunM = M(0xF2BB66), goM = M(0x3D755D);
    const skyT = tex(8, 64, g => ['#553561', '#7a4468', '#9a566b', '#c2705f', '#e59a5f', '#F2BB66', '#f7cf8a', '#f7cf8a'].forEach((col, k) => { g.fillStyle = col; g.fillRect(0, k * 8, 8, 8); }));
    const paneM = new T.MeshBasicMaterial({ map: skyT, toneMapped: false }), lampM = new T.MeshBasicMaterial({ color: 0xfff1c9, fog: false, toneMapped: false });
    const poolM = new T.MeshBasicMaterial({ color: 0xffd9a0, transparent: true, opacity: .13, blending: T.AdditiveBlending, depthWrite: false }), shM = new T.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: .32, depthWrite: false });
    const gFrame = new T.BoxGeometry(.1, 2.45, 1.34), gLeaf = new T.BoxGeometry(.08, 2.3, 1.14), gKnob = new T.SphereGeometry(.07, 8, 6), gWf = new T.BoxGeometry(.1, 1.3, 2.0), gPane = new T.BoxGeometry(.06, 1.12, 1.8), gBar = new T.BoxGeometry(.08, 1.12, .07), gCirc = new T.CircleGeometry(1, 20);
    const gPostF = new T.BoxGeometry(.04, 1.0, .8), gPost = new T.BoxGeometry(.04, .88, .68), gExt = new T.CylinderGeometry(.1, .1, .44, 12), gExtT = new T.CylinderGeometry(.04, .06, .1, 8), gExtP = new T.BoxGeometry(.03, .6, .34), postM = [M(0xF2BB66), M(0x3D755D), M(0x3b5bbd)], redM = M(0xB8402F, { flatShading: false, roughness: .4 });
    [-1, 1].forEach(sx => { add(new T.PlaneGeometry(L, 3.2), wallM, sx * WX, 1.6, mid, -sx * Math.PI / 2); add(new T.BoxGeometry(.08, .9, L), trimM, sx * (WX - .04), .45, mid); add(new T.BoxGeometry(.1, .08, L), inkM, sx * (WX - .05), .92, mid); });
    for (let z = -3, i = 0; z > doorZ + 3; z -= 5.6, i++) {
      const ds = i % 2 ? 1 : -1;
      add(gFrame, inkM, ds * (WX - .04), 1.22, z); add(gLeaf, clayM, ds * (WX - .08), 1.15, z); add(gKnob, sunM, ds * (WX - .16), 1.1, z + .4);
      add(gWf, inkM, -ds * (WX - .04), 1.95, z); add(gPane, paneM, -ds * (WX - .07), 1.95, z); add(gBar, inkM, -ds * (WX - .1), 1.95, z);
      if (i % 2) { add(gPostF, inkM, ds * (WX - .03), 1.95, z + 2.7); add(gPost, postM[i % 3], ds * (WX - .06), 1.95, z + 2.7); } else { add(gExt, redM, ds * (WX - .14), 1.5, z + 2.7); add(gExtT, inkM, ds * (WX - .14), 1.76, z + 2.7); add(gExtP, sunM, ds * (WX - .03), 1.5, z + 2.7); }
    }
    for (let z = -4; z > doorZ; z -= 8) { add(new T.BoxGeometry(1.4, .07, .5), lampM, 0, 3.15, z); if (K3) { const gl = K3.glow(0xffe2b0, 2.8, .5); gl.position.set(0, 3.0, z); scene.add(gl); } add(gCirc, poolM, 0, .02, z, 0, -Math.PI / 2).scale.set(1.9, 1.9, 1); }
    add(new T.PlaneGeometry(LW * 3, 3.2), clayM, 0, 1.6, doorZ - 0.3);
    add(new T.BoxGeometry(2.2, 2.9, .12), inkM, 0, 1.45, doorZ - .22); add(new T.BoxGeometry(1.96, 2.7, .12), goM, 0, 1.35, doorZ - .16); add(gKnob, sunM, .7, 1.25, doorZ - .06);
    const exitT = tex(128, 48, g => { g.fillStyle = '#1f6b4a'; g.fillRect(0, 0, 128, 48); g.fillStyle = '#eafff3'; g.font = 'bold 30px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('비상구', 64, 26); });
    add(new T.PlaneGeometry(1.3, .48), new T.MeshBasicMaterial({ map: exitT, fog: false, toneMapped: false }), 0, 2.96, doorZ - .08);
    add(gCirc, new T.MeshBasicMaterial({ color: 0x7dffb9, transparent: true, opacity: .16, blending: T.AdditiveBlending, depthWrite: false, fog: false }), 0, .03, doorZ + 1.6, 0, -Math.PI / 2).scale.set(2.2, 2.6, 1);
    const boxM = M(0xb98a5e), tapeM = M(0xe9dcc3), boxGeo = K3 ? K3.rgeo(1.15, 1.15, 1.15, .07, 1) : new T.BoxGeometry(1.15, 1.15, 1.15), tapeGeo = new T.BoxGeometry(.3, 1.17, 1.17), lblGeo = new T.BoxGeometry(.5, .34, .02);
    const bossT = new T.Texture(BODY_IMG); bossT.encoding = T.sRGBEncoding; bossT.minFilter = T.LinearFilter; bossT.generateMipmaps = false; bossT.needsUpdate = true;
    const bossMat = new T.SpriteMaterial({ map: bossT, toneMapped: false });
    const obs = [];
    for (let i = 0; i < rows; i++) {
      const z = z0 - i * gapZ;
      shuffle([0, 1, 2]).slice(0, Math.random() < (c.relax ? 0.45 : 0.55) ? 2 : 1).forEach(l => {
        const isBoss = Math.random() < 0.3, x = (l - 1) * LW;
        if (isBoss) { const sp = new T.Sprite(bossMat); sp.scale.set(2.1, 2.1, 1); sp.position.set(x, 1.05, z); scene.add(sp); }
        else { const ry = rand(-.25, .25); add(boxGeo, boxM, x, 0.58, z, ry); add(tapeGeo, tapeM, x, 0.58, z, ry); add(lblGeo, tapeM, x + .2, .75, z + .585, 0); }
        add(gCirc, shM, x, .015, z, 0, -Math.PI / 2).scale.set(isBoss ? .6 : .95, isBoss ? .35 : .95, 1);
        obs.push({ l, z, isBoss });
      });
    }
    let lane = 1, cx = 0, cz = 2, tt = 0; const speed = c.relax ? 10 : 15;
    const move = d => { if (c.over) return; const n = clamp(lane + d, 0, 2); if (n !== lane) { lane = n; tone(440 + lane * 80, .04, 'triangle', .05); } };
    c.on(window, 'keydown', e => { if (e.repeat) return; if (e.code === 'ArrowLeft' || e.code === 'KeyA') { move(-1); e.preventDefault(); } if (e.code === 'ArrowRight' || e.code === 'KeyD') { move(1); e.preventDefault(); } });
    c.on(root, 'pointerdown', e => { move(pt(e, root)[0] < root.clientWidth / 2 ? -1 : 1); e.preventDefault(); });
    c.frame(dt => {
      tt += dt; cz -= speed * dt; const tx = (lane - 1) * LW; cx += (tx - cx) * Math.min(1, dt * 14);
      cam.position.set(cx, 1.55 + Math.sin(tt * 13) * .05, cz); cam.rotation.z = (tx - cx) * -0.05;
      const cl = Math.round(cx / LW) + 1;
      for (const o of obs) if (Math.abs(o.z - cz) < 0.75 && o.l === cl) { c.fail(o.isBoss ? '복도 한가운데서 지부장과 정면으로 마주쳤습니다.' : '택배 상자에 걸려 넘어졌습니다.'); break; }
      R.render(scene, cam);
      if (!c.over && cz <= doorZ + 1.6) c.win();
    });
  } };
