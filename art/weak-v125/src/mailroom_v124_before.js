add({ id: 'mailroom', name: '우편 분류', cmd: '우편물을 부서 함에 맞게 던져 넣어라', hint: '← 총무 · ↓ 영업 · → 개발 (함을 눌러도 됩니다) · 잘못 넣으면 실패', boss: '우편실이 비었네. 김사원이 좀 나누게.', time: 14, lv: 2, icon: '📮',
  setup(root, c) {
    const k = g3(root, c); if (!k) return mail2D(root, c);
    const { T, scene, cam, M, rb, cyl, put, lin } = k, need = c.relax ? 9 : 12, showDept = S.practice || c.relax, cv = k.R.domElement;
    const own = []; c.cleanup(() => { for (const o of own) try { o.dispose(); } catch (e) {} });
    const tex = cnv => { const t = new T.CanvasTexture(cnv); t.encoding = T.sRGBEncoding; t.anisotropy = 8; own.push(t); return t; };
    const plain = (v, o) => M(v, Object.assign({ emissive: 0x000000 }, o));
    /* ---- 카메라: 정면에서 약간 내려다보는 고정 시점 ---- */
    cam.fov = 38; cam.position.set(0, 9.8, 15.2); cam.lookAt(0, 1.75, -.9); cam.updateProjectionMatrix();
    scene.background = lin(0x2c2230);
    k.key.position.set(-7, 11, 6); k.key.shadow.camera.left = -14; k.key.shadow.camera.right = 14; k.key.shadow.camera.top = 10; k.key.shadow.camera.bottom = -10; k.key.shadow.camera.updateProjectionMatrix();
    const fill = new T.DirectionalLight(0xbcd0ff, .32); fill.position.set(8, 5, 6); scene.add(fill);
    k.R.shadowMap.type = T.PCFShadowMap; k.key.shadow.mapSize.set(1024, 1024); k.key.shadow.radius = 1;
    k.key.color.setHex(0xffc890); k.key.intensity = 1.05;

    /* ---- 책상(두꺼운 목재 상판, 둥근 모서리) · 뒷벽 · 창 ---- */
    const wood = M(0xa8714a, { roughness: .62 }), woodD = M(0x7a4e33, { roughness: .7 });
    const deskG = new T.Group(); scene.add(deskG); rb(30, .7, 17, .18, wood, 0, -.35, -1.2, deskG, 2); rb(30.2, .16, .3, .07, woodD, 0, -.62, 7.2, deskG);
    for (const z of [-5.5, .2, 5.9]) { const s = put(new T.PlaneGeometry(30, .025), new T.MeshBasicMaterial({ color: 0x3a2416, transparent: true, opacity: .28, depthWrite: false })); s.rotation.x = -Math.PI / 2; s.position.set(0, .002, z); s.castShadow = s.receiveShadow = false; }
    const wall = M(0xe8d9c0); rb(34, 12, .4, .05, wall, 0, 5.6, -9.9); rb(34, 1.6, .5, .06, woodD, 0, .5, -9.6);
    rb(9.6, 5.2, .3, .08, M(0x3a2b26), -1.2, 5.6, -9.62); const win = put(new T.PlaneGeometry(9, 4.6), k.sky, -1.2, 5.6, -9.45); win.castShadow = false;
    for (let i = 0; i < 9; i++) rb(9.1, .09, .07, .03, M(0xf3ead8), -1.2, 3.55 + i * .5, -9.38);
    const props = { desk: deskG };
    /* ---- 공용 재질 ---- */
    const ink = plain(0x2a2630, { roughness: .45 }), ivory = plain(0xf4ecd8, { roughness: .55 }), gold = plain(0xc9a24a, { roughness: .32, metalness: .75 }), steel = plain(0xb8bfcc, { roughness: .28, metalness: .8 }), whiteP = plain(0xfffdf8, { roughness: .4 });
    const labelTex = (w, hh, draw) => { const q = document.createElement('canvas'); q.width = w; q.height = hh; draw(q.getContext('2d')); return tex(q); };
    const logoTex = (bg, col) => labelTex(512, 256, g => { if (bg) { g.fillStyle = bg; g.fillRect(0, 0, 512, 256); } jrLogo(g, 70, 70, 2.1, col || '#22355f', '#c9a24a', true); });

    /* ---- 우편물 배출기: 진회색 금속 · 슬롯 · 고무 롤러 · 표시등 · 문서관리 라벨 · 나사 · 진행 램프 12칸 ---- */
    /* 문서 보관함(서랍 3칸) 위에 배출기를 올린다 */
    { const cab = new T.Group(); cab.position.set(0, 0, -5.0); scene.add(cab); props.cabinet = cab;
      rb(6.0, 2.0, 2.4, .1, woodD, 0, 1.0, 0, cab, 2); rb(6.2, .14, 2.5, .05, wood, 0, 2.05, 0, cab);
      for (let i = 0; i < 3; i++) { const x = -1.95 + i * 1.95; rb(1.8, 1.55, .08, .06, wood, x, 1.0, 1.22, cab); rb(.7, .12, .1, .05, gold, x, 1.32, 1.3, cab); const lb = put(new T.PlaneGeometry(.7, .32), new T.MeshStandardMaterial({ map: labelTex(140, 64, q => { q.fillStyle = '#f4ecd8'; q.fillRect(0, 0, 140, 64); q.strokeStyle = '#8a7f70'; q.lineWidth = 3; q.strokeRect(3, 3, 134, 58); q.fillStyle = '#2a2630'; q.font = `900 28px ${MAIL_FONT}`; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText(['총무', '영업', '개발'][i], 70, 34); }), roughness: .6 }), x, .82, 1.265, cab); lb.castShadow = false; }
      k.ao(0, .012, -5.0 + .2, 7, 3.4, .55); }
    const disp = new T.Group(); disp.position.set(0, 2.12, -5.0); scene.add(disp);
    const metal = plain(0x50576a, { roughness: .34, metalness: .55 }), metalD = plain(0x353a48, { roughness: .4, metalness: .5 }), rubber = plain(0x18181c, { roughness: .9 });
    rb(5.6, 2.3, 2.2, .26, metal, 0, 1.15, 0, disp, 3); rb(5.8, .16, 2.3, .07, metalD, 0, 2.34, 0, disp, 2); rb(5.2, .12, .3, .05, metalD, 0, .07, 1.0, disp);
    rb(4.4, .62, .2, .12, ink, 0, 1.42, 1.08, disp, 2); const slotIn = rb(4.1, .3, .1, .05, plain(0x0b0b0e, { roughness: 1 }), 0, 1.42, 1.15, disp); slotIn.castShadow = false;
    const rollers = [1.53, 1.31].map(y => { const r = cyl(.075, .075, 3.9, rubber, 0, y, 1.13, disp, 14); r.rotation.z = Math.PI / 2; for (let i = 0; i < 5; i++) { const s = cyl(.08, .08, .05, steel, -1.6 + i * .8, 0, 0, r, 12); } return r; });
    for (const [x, y] of [[-2.55, 2.0], [2.55, 2.0], [-2.55, .35], [2.55, .35]]) { const s = cyl(.06, .06, .04, steel, x, y, 1.11, disp, 12); s.rotation.x = Math.PI / 2; }
    const plate = put(new T.PlaneGeometry(2.3, .56), new T.MeshStandardMaterial({ map: labelTex(460, 112, g => { g.fillStyle = '#e9e4d6'; g.fillRect(0, 0, 460, 112); g.fillStyle = '#c9a24a'; g.fillRect(0, 0, 460, 6); jrLogo(g, 16, 26, 1.3, '#22355f', '#c9a24a', false); g.fillStyle = '#22355f'; g.font = `900 30px ${MAIL_FONT}`; g.fillText('지력상사 문서관리', 92, 56); g.font = `700 18px ${MAIL_FONT}`; g.fillStyle = '#5a5f70'; g.fillText('JIRYEOK CORPORATION · MAIL-02', 94, 88); }), roughness: .5 }), -1.25, .62, 1.111, disp); plate.castShadow = false;
    const ledMat = new T.MeshBasicMaterial({ color: 0x5ad37a, toneMapped: false }), pwrMat = new T.MeshBasicMaterial({ color: 0x5ad37a, toneMapped: false });
    put(new T.SphereGeometry(.075, 12, 8), pwrMat, 1.35, .62, 1.12, disp); put(new T.SphereGeometry(.1, 12, 8), ledMat, 1.85, .62, 1.12, disp);
    const ledGlow = k.glow(0x5ad37a, .9, .55, 1.85, .62, 1.2, disp);
    const prog = []; for (let i = 0; i < need; i++) { const m = new T.MeshBasicMaterial({ color: 0x2d3140, toneMapped: false }); prog.push(m); put(new T.BoxGeometry(.24, .1, .04), m, (i - (need - 1) / 2) * .3, 2.02, 1.115, disp); }
    
    let led = 'idle', ledT = 0, rollT = 0;
    const setLed = st => { led = st; ledT = 0; };

    /* ---- 부서별 분류함: 위가 열린 플라스틱 트레이(바닥 + 벽 4장 = 실제 안쪽 공간) · 명패 · 나사 · 입체 심벌 ---- */
    const TW = 4.2, TD = 3.0, TH = 1.2, TT = .26, TZ = 3.15, TXS = [-4.85, 0, 4.85];
    const trays = MAIL_DEPT.map((D, i) => {
      const g = new T.Group(); g.position.set(TXS[i], 0, TZ); scene.add(g);
      const mat = plain(D.col, { roughness: .36 }), inner = plain(D.dark, { roughness: .55 });
      rb(TW, .2, TD, .08, mat, 0, .1, 0, g, 2);
      rb(TW, TH, TT, .11, mat, 0, TH / 2, TD / 2 - TT / 2, g, 2); rb(TW, TH, TT, .11, mat, 0, TH / 2, -TD / 2 + TT / 2, g, 2);
      rb(TT, TH, TD, .11, mat, -TW / 2 + TT / 2, TH / 2, 0, g, 2); rb(TT, TH, TD, .11, mat, TW / 2 - TT / 2, TH / 2, 0, g, 2);
      const fl = rb(TW - TT * 2 + .02, .04, TD - TT * 2 + .02, .015, inner, 0, .21, 0, g); fl.castShadow = false;
      const aoIn = k.ao(0, .235, 0, TW - TT * 2, TD - TT * 2, .35); scene.remove(aoIn); g.add(aoIn); aoIn.position.set(0, .235, 0);
      const pl = rb(1.9, .5, .09, .06, ivory, 0, .42, TD / 2 + .04, g, 2);
      const plMat = new T.MeshStandardMaterial({ map: labelTex(380, 100, q => { q.fillStyle = '#f4ecd8'; q.fillRect(0, 0, 380, 100); q.fillStyle = '#2a2630'; q.font = `900 64px ${MAIL_FONT}`; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText(D.name, 190, 54); }), roughness: .5, emissive: lin(0xfff1c9), emissiveIntensity: 0 });
      const pt2 = put(new T.PlaneGeometry(1.7, .44), plMat, 0, .42, TD / 2 + .087, g); pt2.castShadow = false;
      for (const s of [-.82, .82]) { const sc = cyl(.045, .045, .03, steel, s, .42, TD / 2 + .09, g, 10); sc.rotation.x = Math.PI / 2; }
      /* 입체 심벌(흰 플라스틱) */
      const sym = new T.Group(); sym.position.set(0, .93, TD / 2 + .03); g.add(sym);
      if (i === 0) for (const [x, s, z] of [[-.3, .78, -.01], [.3, .78, -.01], [0, 1, .03]]) { put(new T.SphereGeometry(.085 * s, 14, 10), whiteP, x, .06 * s + .02, z, sym); const b = put(new T.SphereGeometry(.17 * s, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), whiteP, x, -.13 * s, z, sym); b.scale.set(1, .62, .45); }
      else if (i === 1) { [[-.26, .2], [0, .3], [.26, .42]].forEach(([x, hh]) => rb(.15, hh, .07, .025, whiteP, x, -.2 + hh / 2, 0, sym)); const ar = rb(.62, .055, .06, .02, whiteP, -.02, .07, .05, sym); ar.rotation.z = .55; const tip = put(new T.ConeGeometry(.07, .14, 10), whiteP, .3, .25, .05, sym); tip.rotation.z = -1.02; }
      else { for (const s of [-1, 1]) { const a = rb(.065, .24, .065, .025, whiteP, s * .36, .07, 0, sym); a.rotation.z = s * .72; const b = rb(.065, .24, .065, .025, whiteP, s * .36, -.07, 0, sym); b.rotation.z = -s * .72; } const sl = rb(.065, .44, .065, .025, whiteP, 0, 0, 0, sym); sl.rotation.z = -.36; }
      k.ao(TXS[i], .012, TZ, TW + .9, TD + .9, .5);
      const hit = put(new T.BoxGeometry(TW + .5, TH + .6, TD + .8), new T.MeshBasicMaterial({ visible: false }), 0, TH / 2 + .2, .1, g); hit.castShadow = hit.receiveShadow = false; hit.userData.tray = i;
      return { g, mat, plMat, hit, stack: [], hov: 0, flash: 0, bad: 0, shake: 0, squash: 0, base: lin(D.col) };
    });

    /* ---- 소품: 스탠드 · 커피잔 · 펜꽂이 · 포스트잇 · 클립 · 바인더 · 탁상 달력 · 화분 · 봉투 더미 · 결재 도장 · 계산기 (클릭 범위 밖) ---- */
    { const g = new T.Group(); g.position.set(-8.3, 0, -3.4); scene.add(g); props.lamp = g;
      const lm = plain(0x3a3f4c, { roughness: .35, metalness: .6 }); cyl(.8, .9, .22, lm, 0, .11, 0, g, 24);
      const a1 = rb(.16, 3.0, .16, .07, lm, .55, 1.6, .2, g); a1.rotation.z = -.38; put(new T.SphereGeometry(.17, 12, 8), lm, 1.1, 3.0, .35, g);
      const a2 = rb(.15, 2.4, .15, .06, lm, 1.9, 3.25, .55, g); a2.rotation.z = -1.25;
      const shade = put(new T.CylinderGeometry(.32, .95, .95, 22, 1, true), plain(0x3d755d, { side: T.DoubleSide, roughness: .4, metalness: .3 }), 2.85, 3.05, .7, g); shade.rotation.z = .55;
      put(new T.SphereGeometry(.26, 14, 10), new T.MeshBasicMaterial({ color: 0xfff1c9, toneMapped: false }), 2.95, 2.8, .7, g); k.glow(0xffd28a, 4.2, .5, 3.0, 2.6, .8, g);
      k.ao(-8.3, .012, -3.4, 2.2, 2.2, .5); }
    { const g = new T.Group(); g.position.set(-6.6, 0, -1.1); g.rotation.y = Math.PI + .5; scene.add(g); props.mug = g;
      const mt = new T.MeshStandardMaterial({ map: labelTex(512, 256, q => { q.fillStyle = '#fbf8f1'; q.fillRect(0, 0, 512, 256); jrLogo(q, 196, 60, 1.25, '#22355f', '#c9a24a', false); q.fillStyle = '#22355f'; q.font = `900 30px ${MAIL_FONT}`; q.textAlign = 'center'; q.fillText('지력상사', 256, 170); q.font = `700 13px ${MAIL_FONT}`; q.fillText('JIRYEOK CORPORATION', 256, 192); }), roughness: .35 });
      const body = put(new T.CylinderGeometry(.62, .56, 1.3, 32, 1, true), mt, 0, .65, 0, g); body.material.side = T.DoubleSide;
      cyl(.56, .56, .06, plain(0xfbf8f1), 0, .03, 0, g, 32); put(new T.CircleGeometry(.57, 32), plain(0x4a2c1c, { roughness: .2 }), 0, 1.16, 0, g).rotation.x = -Math.PI / 2;
      const hd = put(new T.TorusGeometry(.32, .08, 10, 20, Math.PI * 1.15), plain(0xfbf8f1), .6, .66, 0, g); hd.rotation.set(0, 0, -Math.PI * .575); k.ao(-6.6, .012, -1.1, 1.8, 1.8, .45); }
    { const g = new T.Group(); g.position.set(-8.1, 0, .9); scene.add(g); props.pens = g;
      const pm = put(new T.CylinderGeometry(.5, .46, 1.15, 24, 1, true), plain(0x2f3442, { roughness: .4, metalness: .5, side: T.DoubleSide }), 0, .575, 0, g); cyl(.46, .46, .05, plain(0x2f3442), 0, .03, 0, g, 24);
      [[0x24396b, -.18, .1, .15], [0xc8372d, .16, -.05, -.12], [0xe9a623, .02, .2, .05], [0x2a2630, -.05, -.18, -.2]].forEach(([col, x, z, r]) => { const p = cyl(.05, .05, 1.9, plain(col, { roughness: .35 }), x, 1.1, z, g, 10); p.rotation.set(r, 0, x * .9); });
      k.ao(-8.1, .012, .9, 1.5, 1.5, .5); }
    { const g = new T.Group(); g.position.set(-5.3, 0, -2.2); g.rotation.y = .3; scene.add(g); props.notes = g;
      for (let i = 0; i < 6; i++) rb(1.3, .05, 1.3, .02, plain(i % 3 === 2 ? 0xf7b4c4 : 0xf9e27a, { roughness: .8 }), 0, .03 + i * .05, 0, g).rotation.y = (i % 2 ? .05 : -.04);
      const clipC = new T.CatmullRomCurve3([[0, 0], [0, .5], [.12, .6], [.24, .5], [.24, .08], [.15, 0], [.06, .08], [.06, .42]].map(([x, z]) => new T.Vector3(x, 0, -z)));
      for (const [x, z, r] of [[1.0, .4, .4], [1.25, -.1, -.6]]) { const cl = put(new T.TubeGeometry(clipC, 40, .022, 6, false), gold, x, .04, z, g); cl.rotation.y = r; }
      k.ao(-5.3, .012, -2.2, 1.9, 1.9, .4); }
    { const g = new T.Group(); g.position.set(7.4, 0, -5.4); scene.add(g); props.binders = g;
      [[0x24396b, -1.0], [0x8f2b28, -.2], [0x5a6070, .6], [0x24396b, 1.4]].forEach(([col, x], i) => { const b = rb(.72, 2.6, 2.1, .07, plain(col, { roughness: .55 }), x, 1.3, 0, g, 2); b.rotation.z = i === 3 ? -.12 : 0; if (i === 3) b.position.y = 1.27;
        const lb = put(new T.PlaneGeometry(.48, .9), new T.MeshStandardMaterial({ map: labelTex(96, 180, q => { q.fillStyle = '#f4ecd8'; q.fillRect(0, 0, 96, 180); jrLogo(q, 26, 20, .9, '#22355f', '#c9a24a', false); q.fillStyle = '#2a2630'; q.font = `900 20px ${MAIL_FONT}`; q.textAlign = 'center'; q.fillText(['인사', '계약', '설계', '결재'][i], 48, 120); q.fillRect(20, 140, 56, 3); q.fillRect(20, 150, 40, 3); }), roughness: .6 }), 0, .5, 1.06, b); lb.castShadow = false;
        const hole = put(new T.CircleGeometry(.12, 16), ink, 0, -.5, 1.061, b); hole.castShadow = false; });
      k.ao(7.4, .012, -5.4, 4.4, 2.8, .5); }
    { const g = new T.Group(); g.position.set(7.6, 0, -1.9); g.rotation.y = -.35; scene.add(g); props.calendar = g;
      const page = labelTex(256, 220, q => { const sk = q.createLinearGradient(0, 0, 0, 120); sk.addColorStop(0, '#2b2f5c'); sk.addColorStop(1, '#6d5a8e'); q.fillStyle = sk; q.fillRect(0, 0, 256, 128); q.fillStyle = '#f7e9b0'; q.beginPath(); q.arc(196, 34, 13, 0, 7); q.fill(); q.fillStyle = '#2b2f5c'; q.beginPath(); q.arc(202, 30, 11, 0, 7); q.fill();
        for (let i = 0; i < 9; i++) { const hh = 30 + (i * 37 % 60), x = i * 29; q.fillStyle = '#1d2040'; q.fillRect(x, 128 - hh, 25, hh); q.fillStyle = '#f7d77a'; for (let y = 128 - hh + 6; y < 124; y += 9) for (let xx = x + 4; xx < x + 22; xx += 7) if ((xx + y) % 3) q.fillRect(xx, y, 3, 4); }
        q.fillStyle = '#fffdf8'; q.fillRect(0, 128, 256, 92); q.fillStyle = '#c8372d'; q.font = `900 30px ${MAIL_FONT}`; q.fillText('12', 14, 168); q.fillStyle = '#2a2630'; q.font = `700 13px ${MAIL_FONT}`; q.fillText('DECEMBER · 지력상사', 62, 160);
        for (let r = 0; r < 3; r++) for (let d = 0; d < 7; d++) { q.fillStyle = d === 5 ? '#c8372d' : '#9aa0ad'; q.fillRect(62 + d * 26, 172 + r * 14, 14, 8); } });
      const fr = rb(2.4, .12, 1.7, .04, plain(0xd9cfbd), 0, .06, 0, g);
      const pg = put(new T.PlaneGeometry(2.2, 1.9), new T.MeshStandardMaterial({ map: page, roughness: .6 }), 0, 1.0, .25, g); pg.rotation.x = -.35;
      const bk = put(new T.PlaneGeometry(2.2, 1.9), plain(0xbfb39c, { side: T.DoubleSide }), 0, 1.0, -.38, g); bk.rotation.x = .35;
      for (let i = 0; i < 6; i++) { const ring = put(new T.TorusGeometry(.08, .018, 6, 12), steel, -.85 + i * .34, 1.88, -.06, g); ring.rotation.y = Math.PI / 2; }
      k.ao(7.6, .012, -1.9, 2.8, 2.2, .45); }
    { const g = new T.Group(); g.position.set(8.2, 0, -.1); scene.add(g); props.plant = g;
      const pt = new T.MeshStandardMaterial({ map: labelTex(512, 128, q => { q.fillStyle = '#f2ece0'; q.fillRect(0, 0, 512, 128); jrLogo(q, 236, 34, 1.0, '#22355f', '#c9a24a', false); }), roughness: .5 });
      put(new T.CylinderGeometry(.72, .55, 1.2, 28), pt, 0, .6, 0, g).rotation.y = Math.PI; cyl(.66, .66, .06, plain(0x4a3326, { roughness: 1 }), 0, 1.16, 0, g, 24);
      const leafM = plain(0x4a8a5e, { roughness: .55, flatShading: true }), leafM2 = plain(0x3d7550, { roughness: .55, flatShading: true });
      for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2, r = .3 + (i % 3) * .12, lf = put(new T.SphereGeometry(.42, 8, 6), i % 2 ? leafM : leafM2, Math.cos(a) * r, 1.7 + (i % 4) * .28, Math.sin(a) * r, g); lf.scale.set(.5, 1.25, .2); lf.rotation.set(Math.sin(a) * .6, -a, Math.cos(a) * .6); }
      k.ao(8.2, .012, -.1, 2, 2, .45); }
    { const g = new T.Group(); g.position.set(4.6, 0, -3.0); g.rotation.y = -.25; scene.add(g); props.paperStack = g;
      const pc = [0xc99a5c, 0xefe6d2, 0xc99a5c, 0xecebe7, 0xefe6d2, 0xc99a5c];
      pc.forEach((col, i) => rb(2.3, .09, 1.55, .03, plain(col, { roughness: .85 }), (i % 2 ? .06 : -.05), .05 + i * .1, (i % 3 - 1) * .04, g).rotation.y = (i % 2 ? .06 : -.05));
      for (const [w, d, r] of [[2.36, .05, 0], [.05, 1.6, 0]]) rb(w, .03, d, .01, plain(0xd8c49a), 0, .66, 0, g).rotation.y = r;
      k.ao(4.6, .012, -3.0, 2.9, 2.2, .45); }
    { const g = new T.Group(); g.position.set(3.7, 0, -2.3); scene.add(g); props.stamp = g;
      rb(.9, .22, .6, .06, plain(0xb8332a, { roughness: .5 }), 0, .11, 0, g); rb(.7, .18, .46, .05, plain(0x6b4430), 0, .31, 0, g); cyl(.14, .18, .55, plain(0x8a5a3c, { roughness: .45 }), 0, .67, 0, g, 14); put(new T.SphereGeometry(.22, 14, 10), plain(0x8a5a3c, { roughness: .45 }), 0, 1.02, 0, g);
      k.ao(3.7, .012, -2.3, 1.3, 1.1, .45); }
    { const g = new T.Group(); g.position.set(-3.9, 0, -3.1); g.rotation.y = .35; scene.add(g); props.calculator = g;
      rb(1.1, .14, 1.5, .08, plain(0x3a3f4c, { roughness: .45 }), 0, .07, 0, g); rb(.86, .03, .34, .02, plain(0xbfe3c4, { roughness: .3 }), 0, .155, -.48, g);
      for (let r = 0; r < 4; r++) for (let q = 0; q < 4; q++) rb(.17, .05, .17, .03, plain(q === 3 ? 0xe9a623 : 0xe9e4d6), -.3 + q * .2, .16, -.12 + r * .2, g);
      k.ao(-3.9, .012, -3.1, 1.5, 1.8, .45); }

    /* ---- 성능: 움직이지 않는 책상·벽·보관함·소품을 재질별로 합쳐 그리기 횟수를 줄인다(조명·발광 스프라이트·반투명 그림자는 그대로) ---- */
    const statG = new T.Group();
    { const keep = new Set([disp, ...trays.map(t2 => t2.g)]);
      for (const o of scene.children.slice()) { if (keep.has(o) || o.isLight || o.isSprite || o.isCamera) continue; if (o.isMesh && o.material && (o.material.transparent || Array.isArray(o.material))) continue; statG.add(o); }
      const extra = []; statG.traverse(o => { if (o.isLight || o.isSprite || (o.isMesh && o.material && o.material.transparent)) extra.push(o); }); extra.forEach(o => scene.attach(o));
      K3.bake(statG, scene); }
    /* 작은 부품은 그림자를 드리우지 않는다(나사·램프·펜·클립·심벌) */
    scene.traverse(o => { if (!o.isMesh || !o.geometry || !o.castShadow) return; o.geometry.computeBoundingSphere && !o.geometry.boundingSphere && o.geometry.computeBoundingSphere(); const s = o.geometry.boundingSphere, sc = o.getWorldScale(new T.Vector3()); if (s && s.radius * Math.max(sc.x, sc.y, sc.z) < .2) o.castShadow = false; });
    /* 그림자를 받는 면은 책상·보관함 목재와 분류함(벽·바닥)만 — 화면을 넓게 덮는 면만 받아도 그림자는 그대로 보이고 계산은 크게 준다 */
    { const recv = new Set([wood, woodD]); trays.forEach(t2 => { t2.g.traverse(o => { if (o.isMesh) recv.add(o.material); }); });
      scene.traverse(o => { if (o.isMesh) o.receiveShadow = !Array.isArray(o.material) && recv.has(o.material); }); }
    /* ---- 봉투 모델: 두께 있는 몸체 + 앞면 텍스처 + 입체 덮개 + 단추 2개(금속 고리) + 8자로 감은 실끈. 원점은 봉투 가운데 ---- */
    const EW = MAIL_EW, EH = MAIL_EH, ED = MAIL_ED, b1y = .16, b2y = -.42;
    const G0 = { body: K3.rgeo(EW, EH, ED, .05, 1), face: new T.PlaneGeometry(EW - .05, EH - .05) };
    { const s = new T.Shape(), top = EH / 2 - .01, tip = 0; s.moveTo(-EW / 2 + .02, top); s.lineTo(EW / 2 - .02, top); s.lineTo(EW / 2 - .02, top - .22); s.quadraticCurveTo(.62, tip + .14, 0, tip); s.quadraticCurveTo(-.62, tip + .14, -EW / 2 + .02, top - .22); s.closePath();
      G0.flap = new T.ExtrudeGeometry(s, { depth: .016, bevelEnabled: true, bevelThickness: .01, bevelSize: .01, bevelSegments: 1, curveSegments: 10 }); }
    G0.btn = new T.CylinderGeometry(.17, .17, .045, 22); G0.eye = new T.TorusGeometry(.068, .024, 8, 18); G0.eyeIn = new T.CircleGeometry(.05, 14);
    G0.str = new T.TubeGeometry(new T.CatmullRomCurve3([[0, b1y + .17], [.15, b1y + .05], [.1, b1y - .12], [-.1, b2y + .12], [-.15, b2y - .02], [0, b2y - .17], [.15, b2y - .02], [.1, b2y + .12], [-.1, b1y - .12], [-.15, b1y + .05]].map(([x, y]) => new T.Vector3(x, y, 0)), true), 80, .014, 6, true);
    for (const gg of Object.values(G0)) own.push(gg);
    const faceCache = {}, envMats = {};
    const vMat = (vk, key, mk) => { const kk = vk + key; return envMats[kk] || (envMats[kk] = mk(MAIL_ENV[vk])); };
    let serial = irand(300, 700);
    function makeEnv(doc, fvk, fsp) {
      const vk = fvk || pick(Object.keys(MAIL_ENV).flatMap(x => Array(MAIL_ENV[x].w).fill(x))), special = fsp !== undefined ? fsp : pick(MAIL_SPECIAL), key = doc.id + vk + special;
      const no = ++serial;
      if (!faceCache[key]) { const t = tex(mailFace(doc, vk, special, showDept, no)); const t2 = t.clone(); t2.needsUpdate = true; t2.repeat.set(1 / EW, 1 / EH); t2.offset.set(.5, .5); own.push(t2); faceCache[key] = { face: new T.MeshStandardMaterial({ map: t, roughness: .82 }), flap: new T.MeshStandardMaterial({ map: t2, roughness: .78 }) }; own.push(faceCache[key].face, faceCache[key].flap); }
      const F = faceCache[key], g = new T.Group();
      const body = new T.Mesh(G0.body, vMat(vk, 'b', V => plain(V.paperD, { roughness: .85 }))); body.castShadow = true; body.receiveShadow = false; g.add(body);
      const face = new T.Mesh(G0.face, F.face); face.position.z = ED / 2 + .002; g.add(face);
      const flap = new T.Mesh(G0.flap, [F.flap, vMat(vk, 'e', V => plain(V.edge, { roughness: .8 }))]); flap.position.z = ED / 2 + .003; flap.castShadow = true; g.add(flap);
      const bm = vMat(vk, 'n', V => plain(V.btn, { roughness: .45 })), em = vMat(vk, 'y', V => plain(V.eye, { roughness: .3, metalness: .7 })), sm = vMat(vk, 's', V => plain(V.str, { roughness: .9 }));
      for (const [y, z] of [[b1y, ED / 2 + .05], [b2y, ED / 2 + .03]]) { const b = new T.Mesh(G0.btn, bm); b.rotation.x = Math.PI / 2; b.position.set(0, y, z); b.castShadow = true; g.add(b); const e = new T.Mesh(G0.eye, em); e.position.set(0, y, z + .03); g.add(e); const ei = new T.Mesh(G0.eyeIn, ink); ei.position.set(0, y, z + .026); g.add(ei); }
      const st = new T.Mesh(G0.str, sm); st.position.z = ED / 2 + .085; g.add(st);
      g.userData = { vk, special, no };
      return g;
    }
    /* 문서 고르기: 부서는 예전처럼 매번 무작위, 같은 문서는 한 판에 되풀이하지 않음, 코미디 문서는 가끔 */
    const used = new Set(), docFor = () => { const d = irand(0, 2), joke = Math.random() < .22; let pool = MAIL_DOCS.filter(x => x.department === d && x.joke === joke && !used.has(x.id)); if (!pool.length) pool = MAIL_DOCS.filter(x => x.department === d && !used.has(x.id)); if (!pool.length) pool = MAIL_DOCS.filter(x => x.department === d); const doc = pick(pool); used.add(doc.id); return doc; };

    /* ---- HUD(DOM): 제목 · 분류 n / 12 · 12칸 진행 · 방향 안내 · 짧은 문구 · 완료 도장 ---- */
    const logoC = document.createElement('canvas'); logoC.width = 92; logoC.height = 92; jrLogo(logoC.getContext('2d'), 12, 14, 1.5, '#22355f', '#c9a24a', false);
    const segs = Array.from({ length: need }, () => h('i')), cnt = h('b', { class: 'ms-n' }, `0 / ${need}`);
    const arrows = MAIL_DEPT.map((D, i) => h('button', { type: 'button', class: 'ms-arr ms-a' + i, onpointerdown: e => { e.preventDefault(); send(i); } }, h('i', null, D.key), h('b', null, D.name)));
    const toast = h('div', { class: 'ms-toast' }), done = h('div', { class: 'ms-done', hidden: true }), docTag = h('div', { class: 'ms-doc' });
    const ui = h('div', { class: 'ms-ui' },
      h('div', { class: 'ms-hud' }, h('div', { class: 'ms-brand' }, logoC, h('p', null, h('b', null, '지력상사'), ' — 사내 우편물 분류', h('small', null, 'JIRYEOK CORP. · MAIL ROOM'))), h('div', { class: 'ms-row' }, h('span', null, '분류'), cnt), h('div', { class: 'ms-bar' }, segs)),
      arrows, docTag, toast, done);
    root.append(ui);
    cam.updateMatrixWorld(); const proj = (x, y, z) => { const v = new T.Vector3(x, y, z).project(cam); return [(v.x + 1) / 2 * 100, (1 - v.y) / 2 * 100]; };
    [[-3.65, 2.35, .6], [0, 1.05, 1.75], [3.65, 2.35, .6]].forEach((p, i) => { const [x, y] = proj(...p); arrows[i].style.left = x + '%'; arrows[i].style.top = y + '%'; });
    const hud = () => { cnt.textContent = `${n} / ${need}`; segs.forEach((s, i) => { s.className = i < n ? 'on' : i === n && !over ? 'cur' : ''; }); prog.forEach((m, i) => m.color.set(i < n ? 0xf2c853 : i === n && !over ? 0xfff1c9 : 0x2d3140)); };
    let toastT = 0; const say2 = (txt, cls) => { toast.textContent = txt; toast.className = 'ms-toast go ' + (cls || ''); toastT = .55; };

    /* ---- 소리(공통 tone 합성, 음량·음소거 설정 그대로) ---- */
    const snd = { disp() { tone(120, .1, 'sawtooth', .022); tone(180, .08, 'square', .014, .04); tone(240, .05, 'triangle', .02, .1); }, swish() { tone(1500, .035, 'triangle', .018); tone(980, .05, 'triangle', .018, .02); }, land(i) { tone(200, .05, 'square', .04); tone(132, .08, 'triangle', .06, .01); tone(700 + n * 28, .05, 'triangle', .03, .05); }, bad() { tone(160, .24, 'sawtooth', .06); tone(116, .3, 'square', .05, .08); }, stamp() { tone(92, .13, 'square', .08); tone(66, .2, 'triangle', .09, .02); } };

    /* ---- 진행 상태 ---- */
    const SLOT = new T.Vector3(0, 3.54, -3.75), CENTER = new T.Vector3(0, 2.55, .25), CROT = -.5, CS = 1.22;
    let n = 0, cur = null, over = false, lock = false, t = 0, hov = -1;
    const fly = [], fx = [];
    const next = () => { const doc = docFor(), env = makeEnv(doc); env.position.copy(SLOT); env.rotation.set(-Math.PI / 2 + .25, 0, 0); env.scale.setScalar(.5); scene.add(env); cur = { doc, env, t: 0, st: 'in' }; setLed('disp'); rollT = .32; snd.disp(); docTag.textContent = ''; hud(); };
    const ease = p => 1 - Math.pow(1 - p, 3);
    const sprite = (draw, size) => { const q = document.createElement('canvas'); q.width = q.height = 128; draw(q.getContext('2d')); const m = new T.SpriteMaterial({ map: tex(q), transparent: true, depthTest: false, toneMapped: false }); own.push(m); const s = new T.Sprite(m); s.scale.set(size, size, 1); s.renderOrder = 9; return s; };
    const mkCheck = () => sprite(q => { q.beginPath(); q.arc(64, 64, 54, 0, 7); q.fillStyle = '#3f9a5b'; q.fill(); q.lineWidth = 8; q.strokeStyle = '#fffdf8'; q.stroke(); q.beginPath(); q.moveTo(36, 66); q.lineTo(56, 86); q.lineTo(94, 44); q.lineWidth = 15; q.lineCap = q.lineJoin = 'round'; q.stroke(); }, 1.1);
    const mkX = () => sprite(q => { q.beginPath(); q.arc(64, 64, 54, 0, 7); q.fillStyle = '#c8372d'; q.fill(); q.lineWidth = 8; q.strokeStyle = '#fffdf8'; q.stroke(); q.lineWidth = 15; q.lineCap = 'round'; q.beginPath(); q.moveTo(42, 42); q.lineTo(86, 86); q.moveTo(86, 42); q.lineTo(42, 86); q.stroke(); }, 1.3);
    const sparkle = (x, y, z, col, nn) => { for (let i = 0; i < nn; i++) { const s = K3.glow(col, .5, .9); s.position.set(x, y, z); scene.add(s); const a = rand(0, Math.PI * 2); fx.push({ o: s, vx: Math.cos(a) * rand(1.2, 2.6), vy: rand(1.5, 3.2), vz: Math.sin(a) * rand(.6, 1.4), life: rand(.35, .55), age: 0, g: 7, kind: 'spark' }); } };
    const floatIcon = (s, x, y, z, life, keep) => { s.position.set(x, y, z); scene.add(s); fx.push({ o: s, vx: 0, vy: .9, vz: 0, life, age: 0, g: 0, kind: 'icon', keep }); };

    function send(i) {
      if (lock || over || !cur || cur.t < .09 || c.over) return;
      const tr = trays[i]; tr.flash = .25; tone(540 + i * 60, .03, 'triangle', .035);
      arrows[i].classList.remove('hit'); void arrows[i].offsetWidth; arrows[i].classList.add('hit');
      const env = cur.env, doc = cur.doc, ok = doc.department === i;
      const from = env.position.clone(), r0 = env.rotation.clone(), s0 = env.scale.x;
      if (ok) {
        const st = tr.stack.length, to = new T.Vector3(TXS[i] + rand(-.18, .18), .24 + ED * .4 + Math.min(st, 5) * .13, TZ + rand(-.12, .12));
        fly.push({ env, i, from, to, r0, s0, rz: rand(-.25, .25), p: 0, dur: .3, ok: true });
        tr.stack.push(env); if (tr.stack.length > 6) { const old = tr.stack.shift(); scene.remove(old); for (const e of tr.stack) e.userData.drop = (e.userData.drop || 0) + .13; }
        n++; snd.swish(); cur = null; hud();
        if (n >= need) { over = true; c.pause(true); hud(); } else next();
      } else {
        lock = true; c.pause(true); cur.st = 'bad';
        const to = new T.Vector3(TXS[i], TH + .55, TZ + TD / 2 - .1);
        fly.push({ env, i, from, to, r0, s0, rz: rand(-.2, .2), p: 0, dur: .26, ok: false, right: doc.department });
        snd.swish();
      }
    }
    const land = f => {
      const tr = trays[f.i];
      if (f.ok) {
        f.env.traverse(o => { if (o.isMesh && o !== f.env.children[0]) { o.castShadow = false; if (o.geometry === G0.eyeIn) o.visible = false; } });
        tr.squash = .14; tr.flash = .45; snd.land(f.i); sparkle(TXS[f.i], TH + .2, TZ, 0xf2c853, 7); floatIcon(mkCheck(), TXS[f.i] + 1.2, TH + 1.1, TZ, .55);
        if (Math.random() < .3 || n === need) say2(pick(['정확합니다!', '분류 완료!', '업무 처리 성공!', '좋습니다. 다음 문서!', '퇴근까지 한 걸음!']));
        if (over && n >= need && !lock) finale();
      } else {
        const D = MAIL_DEPT, d = f.right, nm = f.env.userData && cur && cur.doc ? cur.doc.documentName : '';
        tr.bad = 1; tr.shake = .45; setLed('err'); snd.bad(); floatIcon(mkX(), TXS[f.i], TH + 1.2, TZ + .3, 1.2, true);
        trays[d].flash = 1.2; arrows[d].classList.add('ans'); arrows[f.i].classList.add('bad');
        f.env.userData.bounce = { vy: 2.6, vz: 2.2, vx: (TXS[d] - TXS[f.i]) * .06, rx: 3 };
        say2(pick(['잘못된 부서입니다!', `이건 ${D[d].name}팀 서류잖아!`, '김사원, 서류 다시 확인해!', '이러면 퇴근 못 하는 거 알지?', '부서가 바뀌었습니다. 다시 확인하세요!']), 'bad');
        segs[n] && (segs[n].className = 'bad');
        c.after(720, () => c.fail(`「${nm}」${josa(nm, '은', '는')} ${D[d].name}팀 서류입니다.\n${D[f.i].name}팀 함에 넣었습니다.`));
      }
    };
    function finale() {
      setLed('done'); rollT = 0; snd.stamp(); c.after(120, () => sfx.clear());
      ui.classList.add('fin'); trays.forEach((tr, i) => { tr.flash = .5; floatIcon(mkCheck(), TXS[i], TH + 1.0, TZ + .2, 9, true); });
      const cols = [0xf2c853, 0xc8453a, 0xe9a623, 0x3c6fd1, 0xfffdf8], geo = new T.PlaneGeometry(.16, .26); own.push(geo);
      for (let i = 0; i < 44; i++) { const m = new T.MeshBasicMaterial({ color: pick(cols), side: T.DoubleSide, toneMapped: false, transparent: true }); own.push(m); const q = new T.Mesh(geo, m); q.position.set(rand(-6, 6), rand(4.5, 7), rand(-2, 3)); scene.add(q); fx.push({ o: q, vx: rand(-.6, .6), vy: rand(-1.5, .5), vz: rand(-.3, .3), life: 1.6, age: 0, g: 2.2, kind: 'conf', spin: [rand(2, 7), rand(2, 7)] }); }
      done.replaceChildren(h('div', { class: 'ms-stamp' }, h('span', null, '지력상사'), h('b', null, '업무 완료')), h('p', null, '우편물 분류 완료!'), h('small', null, pick(['지력상사 업무 처리 완료!', '오늘도 칼퇴근에 한 걸음 더!', `${need}건의 우편물을 모두 처리했습니다.`, '이제 집에 갈 수 있겠죠?']))); done.hidden = false;
      c.after(950, () => c.win());
    }

    /* ---- 입력: ← ↓ → (A S D), 분류함 클릭·터치, 방향 버튼. 길게 눌러도 한 번만 ---- */
    c.on(window, 'keydown', e => { const i = { ArrowLeft: 0, KeyA: 0, ArrowDown: 1, KeyS: 1, ArrowRight: 2, KeyD: 2 }[e.code]; if (i == null) return; e.preventDefault(); if (e.repeat) return; send(i); });
    const ray = new T.Raycaster(), nd = new T.Vector2(), hits = trays.map(t2 => t2.hit);
    const pick3 = e => { const r = cv.getBoundingClientRect(); nd.set((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1); ray.setFromCamera(nd, cam); const a = ray.intersectObjects(hits, false)[0]; return a ? a.object.userData.tray : -1; };
    c.on(cv, 'pointerdown', e => { const i = pick3(e); if (i >= 0) { e.preventDefault(); send(i); } });
    c.on(cv, 'pointermove', e => { hov = pick3(e); cv.style.cursor = hov >= 0 ? 'pointer' : ''; arrows.forEach((a, i) => a.classList.toggle('hov', i === hov)); });
    c.on(cv, 'pointerleave', () => { hov = -1; arrows.forEach(a => a.classList.remove('hov')); });
    if (S.practice) arrows.forEach(a => a.classList.add('prac'));

    const bez = (a, b, cpy, p) => { const m = a.clone().lerp(b, .5); m.y = Math.max(a.y, b.y) + cpy; const q = 1 - p; return new T.Vector3(q * q * a.x + 2 * q * p * m.x + p * p * b.x, q * q * a.y + 2 * q * p * m.y + p * p * b.y, q * q * a.z + 2 * q * p * m.z + p * p * b.z); };
    next();
    c.frame(dt => {
      t += dt; ledT += dt;
      /* 배출기 */
      if (rollT > 0) { rollT -= dt; rollers[0].rotation.x -= dt * 22; rollers[1].rotation.x += dt * 22; }
      const ledCol = led === 'err' ? (Math.floor(ledT * 8) % 2 ? 0xff3b30 : 0x5a1410) : led === 'done' ? 0x5ad37a : led === 'disp' ? (ledT < .35 ? (Math.floor(ledT * 14) % 2 ? 0xffb43a : 0x6a4510) : 0x5ad37a) : 0x5ad37a;
      if (led === 'disp' && ledT > .35) led = 'idle';
      ledMat.color.setHex(ledCol); ledGlow.material.color.setHex(ledCol);
      /* 현재 봉투: 배출 → 가운데 정렬 → 대기(살짝 들썩) */
      if (cur && cur.st !== 'bad') {
        cur.t += dt; const e = cur.env;
        if (cur.st === 'in') { const p = Math.min(1, cur.t / .27), q = ease(p); e.position.lerpVectors(SLOT, CENTER, q); e.position.y += Math.sin(p * Math.PI) * .5; e.rotation.set(-Math.PI / 2 + .25 + (CROT + Math.PI / 2 - .25) * q, 0, Math.sin(p * Math.PI) * .12); e.scale.setScalar(.5 + (CS - .5) * q); if (p >= 1) cur.st = 'idle'; }
        else { e.position.set(CENTER.x, CENTER.y + Math.sin(cur.t * 2.6) * .045, CENTER.z); e.rotation.set(CROT + Math.sin(cur.t * 1.9) * .015, Math.sin(cur.t * 1.3) * .03, Math.sin(cur.t * 1.7) * .012); }
        if (S.practice) arrows.forEach((a, i) => a.classList.toggle('want', i === cur.doc.department));
      }
      /* 날아가는 봉투: 포물선 + 회전 + 눕기 */
      for (let j = fly.length - 1; j >= 0; j--) {
        const f = fly[j]; f.p = Math.min(1, f.p + dt / f.dur); const p = f.p, e = f.env, q = p < .12 ? p * .4 : (p - .12) / .88 * .952 + .048;
        e.position.copy(bez(f.from, f.to, f.ok ? 2.0 : 1.4, q)); if (p < .12) e.position.y -= Math.sin(p / .12 * Math.PI) * .12;
        e.rotation.x = f.r0.x + (-Math.PI / 2 - f.r0.x) * ease(p); e.rotation.y = f.r0.y * (1 - p); e.rotation.z = f.rz * ease(p) + Math.sin(p * Math.PI) * .35 * (f.i - 1 || .4);
        e.scale.setScalar(f.s0 + (.8 - f.s0) * ease(p));
        if (p >= 1) { fly.splice(j, 1); e.userData.land = .1; land(f); }
      }
      /* 쌓인 봉투: 착지 반동 · 오래된 것이 빠지면 내려앉기 · 튕겨 나온 봉투 */
      for (const tr of trays) for (const e of tr.stack) { const u = e.userData; if (u.land > 0) { u.land -= dt; e.position.y += Math.sin(Math.max(0, u.land) / .1 * Math.PI) * .004; } if (u.drop > 0) { const s = Math.min(u.drop, dt * 1.5); u.drop -= s; e.position.y -= s; } }
      if (lock && fly.length === 0) for (const e of scene.children) { const b = e.userData && e.userData.bounce; if (!b) continue; b.vy -= 9 * dt; e.position.x += b.vx * dt; e.position.y = Math.max(.1, e.position.y + b.vy * dt); e.position.z += b.vz * dt; e.rotation.x += b.rx * dt * (e.position.y > .12 ? 1 : 0); if (e.position.y <= .1) { b.vx *= .8; b.vz *= .8; b.rx = 0; e.rotation.x = -Math.PI / 2; } }
      /* 분류함 상태: 마우스 올림 · 선택 반짝 · 정답 · 오답(빨강 + 흔들림) · 완료 */
      trays.forEach((tr, i) => {
        tr.hov += ((hov === i && !lock ? 1 : 0) - tr.hov) * Math.min(1, dt * 12); tr.flash = Math.max(0, tr.flash - dt); tr.squash = Math.max(0, tr.squash - dt);
        const fl = Math.min(1, tr.flash * 2.4), right = lock && arrows[i].classList.contains('ans');
        if (tr.bad) tr.mat.emissive.setRGB(.32 + Math.sin(t * 24) * .14, 0, 0); else if (right) tr.mat.emissive.setRGB(0, .1 + Math.sin(t * 10) * .05, .02); else tr.mat.emissive.copy(tr.base).multiplyScalar(fl * .3 + tr.hov * .16);
        tr.plMat.emissiveIntensity = Math.min(.6, fl * .5 + tr.hov * .25);
        tr.shake = Math.max(0, tr.shake - dt); tr.g.position.x = TXS[i] + Math.sin(t * 60) * tr.shake * .35; tr.g.rotation.z = Math.sin(t * 52) * tr.shake * .06;
        const sq = Math.sin(tr.squash / .14 * Math.PI) * .05; tr.g.scale.set(1 + sq * .5, 1 - sq, 1 + sq * .5);
      });
      /* 효과 */
      for (let j = fx.length - 1; j >= 0; j--) {
        const f = fx[j]; f.age += dt; f.vy -= f.g * dt; f.o.position.x += f.vx * dt; f.o.position.y += f.vy * dt; f.o.position.z += f.vz * dt;
        if (f.kind === 'conf') { f.o.rotation.x += f.spin[0] * dt; f.o.rotation.y += f.spin[1] * dt; f.vx += Math.sin(t * 3 + j) * dt; }
        if (f.kind === 'icon') { if (f.age > .25) f.vy = 0; f.o.material.opacity = f.keep ? 1 : Math.max(0, 1 - Math.max(0, f.age - f.life * .5) / (f.life * .5)); }
        else f.o.material.opacity = Math.max(0, 1 - f.age / f.life);
        if (f.age >= f.life && !f.keep) { scene.remove(f.o); fx.splice(j, 1); }
      }
      if (toastT > 0) { toastT -= dt; if (toastT <= 0) toast.className = 'ms-toast'; }
      k.render();
    });
    if (window.__msTest && window.__toegun) window.__toegun.ms = {
      state: () => ({ n, need, over, lock, led, cur: cur && { id: cur.doc.id, name: cur.doc.documentName, dept: cur.doc.department, t: cur.t, st: cur.st, vk: cur.env.userData.vk, sp: cur.env.userData.special }, stacks: trays.map(t2 => t2.stack.length), fly: fly.length, segs: segs.map(s => s.className).join(','), hud: cnt.textContent, showDept }),
      send, at: i => { const v = new T.Vector3(TXS[i], TH * .6, TZ).project(cam), r = cv.getBoundingClientRect(); return [r.left + (v.x + 1) / 2 * r.width, r.top + (1 - v.y) / 2 * r.height]; },
      docs: MAIL_DOCS, icons: Object.keys(MI), iconCv: mailIconCv, face: (id, vk, sp, sd) => mailFace(MAIL_DOCS.find(d => d.id === id), vk, sp || null, !!sd, 427), logo: () => { const q = document.createElement('canvas'); q.width = 640; q.height = 200; jrLogo(q.getContext('2d'), 30, 40, 2.6, '#22355f', '#c9a24a', true); return q; },
      R: k.R, cam,
      models: () => ({ trays: trays.map(t2 => t2.g), dispenser: disp, props, envelope: (id, vk, sp) => makeEnv(MAIL_DOCS.find(d => d.id === id) || MAIL_DOCS[0], vk, sp === undefined ? null : sp), parts: () => { const s = new T.Mesh(G0.str, plain(0xf4ede0, { roughness: .9 })), b = new T.Group(); b.add(new T.Mesh(G0.btn, plain(0x6b3f2a, { roughness: .45 }))); b.children[0].rotation.x = Math.PI / 2; const e = new T.Mesh(G0.eye, plain(0xd9b25a, { roughness: .3, metalness: .7 })); e.position.z = .03; b.add(e); return { string: s, button: b }; } }),
      badge: id => { const q = document.createElement('canvas'); q.width = q.height = 512; const g = q.getContext('2d'); g.translate(256, 256); g.scale(1.85, 1.85); mailBadge(g, MAIL_DOCS.find(d => d.id === id), 0, 0); return q; }, T, scene, info: () => k.R.info.render
    };
  } });
