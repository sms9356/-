/* 회식 고기 굽기(grill) v6.8 — 3D 장면(코드로 만든 모델, 외부 파일 없음): 원목 테이블 · 스테인리스 숯불 불판 · 그릴 살 · 숯 · 환풍기 후드 ·
   고기(윗면/아랫면 재질 따로) · 집게(TongRoot > Pitch > Roll > Handle · Hinge · LeftJaw · RightJaw · GripPoint) · 완성 접시(슬롯 4) · 생고기 접시 · 소품 18종 · 파티클 풀.
   1 데이터 단위(불판 반지름 1) = 월드 2.0. 불판 살 윗면 높이 GY. */
const GR_ART = (() => {
  const GY = .56, SC = 2.0;
  /* 고기 종류별 생고기 색 · 지방(마블링) 양 · 지방 띠 */
  const LOOK = {
    등심: { raw: '#b5303c', deep: '#8e1f2c', fat: .5, band: 1 }, 채끝: { raw: '#ac2c39', deep: '#861c29', fat: .38, band: 1 }, 안심: { raw: '#a3283a', deep: '#7c1828', fat: .14, band: 0 },
    갈비살: { raw: '#b83a44', deep: '#8f2431', fat: .62, band: 0 }, 부채살: { raw: '#a72f3b', deep: '#831f2c', fat: .3, band: 0, vein: 1 }, 살치살: { raw: '#c0444d', deep: '#932936', fat: .8, band: 0 },
    삼겹살: { raw: '#d9858a', deep: '#b55c64', fat: 1, band: 2 }, 목살: { raw: '#cf6f72', deep: '#a94c55', fat: .5, band: 0 }, 항정살: { raw: '#e3a2a2', deep: '#c27b80', fat: .9, band: 0 },
    돼지갈비: { raw: '#b4574f', deep: '#8a3a36', fat: .4, band: 0 }, 우삼겹: { raw: '#c9505a', deep: '#9c3441', fat: .9, band: 2 }, 대패: { raw: '#df8f93', deep: '#bd6a70', fat: .9, band: 2 } };
  const rng = seed => { let a = (seed >>> 0) || 1; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
  const cv = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };

  function build(k, o) {
    const { T, scene, cam, M, lin } = k, low = !!o.low, own = [];
    const keep = x => { own.push(x); return x; };
    const geo = g => keep(g), mt = m => keep(m);
    const put = (g, m, x, y, z, parent, shadow) => { const me = new T.Mesh(g, m); me.position.set(x, y, z); me.castShadow = shadow !== false; me.receiveShadow = true; (parent || scene).add(me); return me; };
    const ctex = (w, h, draw) => { const c = cv(w, h); draw(c.getContext('2d'), c); const t = keep(new T.CanvasTexture(c)); t.encoding = T.sRGBEncoding; t.anisotropy = 4; return t; };
    const steel = mt(new T.MeshStandardMaterial({ color: lin(0xc9ced6), roughness: .26, metalness: .9, envMapIntensity: 1 }));
    const steelD = mt(new T.MeshStandardMaterial({ color: lin(0x6f747c), roughness: .38, metalness: .85 }));
    const sootM = mt(new T.MeshStandardMaterial({ color: lin(0x26211f), roughness: .9, metalness: .2 }));
    const grateM = mt(new T.MeshStandardMaterial({ color: lin(0x55565b), roughness: .45, metalness: .8 }));
    const env = K3.env(k.R); if (env) { scene.environment = env; keep(env); }

    /* ---------- 식당 배경 · 테이블 ---------- */
    scene.background = lin(0x2b1d18); scene.fog = new T.Fog(lin(0x2b1d18), 14, 26);
    const woodT = ctex(512, 512, g => {
      const r = rng(77); g.fillStyle = '#a06a3c'; g.fillRect(0, 0, 512, 512);
      for (let p = 0; p < 6; p++) { const y0 = p * 86; g.fillStyle = ['#a46d3d', '#9a6436', '#a87342', '#9d6738', '#a26b3b', '#986233'][p]; g.fillRect(0, y0, 512, 85); g.fillStyle = 'rgba(40,20,8,.55)'; g.fillRect(0, y0 + 85, 512, 2); }
      for (let i = 0; i < 520; i++) { const y = r() * 512, x = r() * 512, len = 40 + r() * 260; g.strokeStyle = r() < .65 ? `rgba(70,36,14,${(.05 + r() * .16).toFixed(3)})` : `rgba(255,220,170,${(.05 + r() * .12).toFixed(3)})`; g.lineWidth = .6 + r() * 1.6; g.beginPath(); g.moveTo(x, y); for (let s = 1; s <= 8; s++) g.lineTo(x + len * s / 8, y + Math.sin(s * .8 + i) * 1.6); g.stroke(); }
      for (let i = 0; i < 6; i++) { const x = r() * 470 + 20, y = r() * 470 + 20; for (let q = 9; q > 0; q -= 2) { g.strokeStyle = `rgba(60,28,10,${(.1 + (9 - q) * .03).toFixed(3)})`; g.lineWidth = 1.2; g.beginPath(); g.ellipse(x, y, q * 2.2, q * .9, 0, 0, 7); g.stroke(); } }
    });
    woodT.wrapS = woodT.wrapT = T.RepeatWrapping; woodT.repeat.set(1.6, 1.1);
    const tableM = mt(new T.MeshStandardMaterial({ map: woodT, roughness: .5, metalness: 0, envMapIntensity: .5 }));
    put(geo(K3.rgeo(12.4, .34, 8.2, .08, 2).clone()), tableM, 0, -.17, -.2, scene, false);
    const back = mt(new T.MeshStandardMaterial({ map: ctex(256, 128, g => { g.fillStyle = '#3c2820'; g.fillRect(0, 0, 256, 128); for (let x = 0; x < 256; x += 32) { g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(x, 0, 2, 128); g.fillStyle = 'rgba(255,200,140,.06)'; g.fillRect(x + 2, 0, 3, 128); } g.fillStyle = '#5a3a22'; g.fillRect(0, 84, 256, 6); }), roughness: .8 }));
    put(geo(new T.PlaneGeometry(40, 14)), back, 0, 2, -9, scene, false);
    for (const x of [-7, 0, 7]) { const lamp = k.glow(0xffc98a, 6, .35, x, 4.2, -8.6); lamp.material.fog = false; put(geo(new T.SphereGeometry(.4, 14, 10)), mt(new T.MeshBasicMaterial({ color: 0xffe2b0, toneMapped: false, fog: false })), x, 4.2, -8.6, scene, false); }
    put(geo(new T.PlaneGeometry(40, 30)), mt(new T.MeshStandardMaterial({ color: lin(0x2a1a14), roughness: .9 })), 0, -3, 0, scene, false).rotation.x = -Math.PI / 2;

    /* ---------- 불판(원형 숯불) ---------- */
    const grill = new T.Group(); scene.add(grill);
    put(geo(new T.TorusGeometry(2.32, .07, 10, 64)), steel, 0, .01, 0, grill).rotation.x = Math.PI / 2;                               // 테이블 매립 테두리
    put(geo(new T.CylinderGeometry(2.25, 2.25, .02, 64)), sootM, 0, .005, 0, grill, false);
    const bowl = put(geo(new T.CylinderGeometry(2.06, 1.84, .52, 64, 1, true)), steel, 0, .27, 0, grill);
    put(geo(new T.CylinderGeometry(2.0, 1.8, .5, 64, 1, true)), mt(new T.MeshStandardMaterial({ color: lin(0x3a3532), roughness: .6, metalness: .6, side: T.BackSide })), 0, .27, 0, grill, false);
    bowl.receiveShadow = true;
    put(geo(new T.TorusGeometry(2.06, .055, 10, 72)), steel, 0, .53, 0, grill).rotation.x = Math.PI / 2;                              // 불판 테두리
    put(geo(new T.CylinderGeometry(1.86, 1.86, .03, 48)), sootM, 0, .12, 0, grill, false);
    for (const s of [-1, 1]) { const hd = put(geo(K3.rgeo(.42, .08, .5, .03, 2).clone()), steel, s * 2.3, .42, 0, grill); hd.rotation.z = s * .25; put(geo(K3.rgeo(.12, .3, .1, .03, 1).clone()), steelD, s * 2.08, .32, 0, grill); }
    /* 숯: 검은 숯 + 빛나는 불씨(인스턴스) */
    const r0 = rng(31), NC = low ? 34 : 70;
    const coalG = geo(new T.DodecahedronGeometry(.2, 0)), coal = new T.InstancedMesh(coalG, mt(new T.MeshStandardMaterial({ color: lin(0x1d1816), roughness: .95, metalness: .05, flatShading: true })), NC);
    const emberM = mt(new T.MeshBasicMaterial({ color: lin(0xff7a2a), toneMapped: false })), ember = new T.InstancedMesh(geo(new T.DodecahedronGeometry(.13, 0)), emberM, NC);
    const dm = new T.Object3D(), embC = [];
    for (let i = 0; i < NC; i++) {
      const a = r0() * 6.283, d = Math.sqrt(r0()) * 1.62, x = Math.cos(a) * d, z = Math.sin(a) * d, s = .7 + r0() * .7;
      dm.position.set(x, .2 + r0() * .1, z); dm.rotation.set(r0() * 3, r0() * 3, r0() * 3); dm.scale.set(s, s * .8, s); dm.updateMatrix(); coal.setMatrixAt(i, dm.matrix);
      dm.position.y += .05; dm.scale.multiplyScalar(.92); dm.updateMatrix(); ember.setMatrixAt(i, dm.matrix);
      const cc = new T.Color().setHSL(.04 + r0() * .05, 1, .35 + r0() * .25); ember.setColorAt(i, cc); embC.push(cc.clone());
    }
    coal.receiveShadow = true; grill.add(coal, ember);
    const coalLight = new T.PointLight(0xff7a30, low ? 1.2 : 1.6, 6.5, 2); coalLight.position.set(0, .3, 0); grill.add(coalLight);
    const cg1 = k.glow(0xff6a20, 5.2, .55, 0, .35, 0, grill), cg2 = k.glow(0xffa040, 3, .4, .5, .4, .3, grill);
    /* 그릴 살: 가로 막대 + 바깥 고리 + 받침 둘 → 한 번에 그리도록 묶음(bake) */
    const bars = new T.Group(), barG = geo(new T.CylinderGeometry(.026, .026, 1, 8)); barG.rotateZ(Math.PI / 2);
    for (let z = -1.76; z <= 1.761; z += .16) { const half = Math.sqrt(Math.max(0, 1.84 ** 2 - z * z)); if (half < .2) continue; const b = new T.Mesh(barG, grateM); b.scale.x = half * 2; b.position.set(0, GY - .026, z); bars.add(b); }
    const ringG = geo(new T.TorusGeometry(1.84, .04, 8, 64)); ringG.rotateX(Math.PI / 2); const rg = new T.Mesh(ringG, grateM); rg.position.y = GY - .03; bars.add(rg);
    for (const x of [-.9, .9]) { const sp = new T.Mesh(geo(new T.BoxGeometry(.05, .05, 3.3)), grateM); sp.position.set(x, GY - .07, 0); bars.add(sp); }
    if (low) grill.add(bars); else K3.bake(bars, grill);

    /* ---------- 환풍기 후드(원통) ---------- */
    const hood = new T.Group(); hood.position.set(0, 3.35, -.6); scene.add(hood);
    put(geo(new T.CylinderGeometry(1.0, 1.32, .5, 48, 1, true)), mt(new T.MeshStandardMaterial({ color: lin(0xb9bec6), roughness: .3, metalness: .9, side: T.DoubleSide })), 0, .25, 0, hood);
    put(geo(new T.CylinderGeometry(1.0, 1.0, 1.0, 48, 1, true)), steel, 0, 1.0, 0, hood);
    put(geo(new T.TorusGeometry(1.32, .035, 8, 60)), steel, 0, 0, 0, hood).rotation.x = Math.PI / 2;
    for (let i = 0; i < 5; i++) put(geo(new T.TorusGeometry(.48, .04, 8, 32)), steelD, 0, 1.6 + i * .32, 0, hood).rotation.x = Math.PI / 2;
    put(geo(new T.CylinderGeometry(.46, .46, 2.2, 24, 1, true)), steelD, 0, 2.3, 0, hood);
    put(geo(new T.CircleGeometry(.98, 32)), mt(new T.MeshBasicMaterial({ color: 0x1a1412 })), 0, .9, 0, hood, false).rotation.x = Math.PI / 2;

    /* ---------- 접시 · 소품(선택 판정 없음, 집게 길 밖) ---------- */
    const porcelain = mt(new T.MeshStandardMaterial({ color: lin(0xf6f3ee), roughness: .22, metalness: 0, envMapIntensity: .8 }));
    const plateG = new T.Group(); plateG.position.set(3.3, 0, 1.45); plateG.rotation.y = -.12; scene.add(plateG);
    put(geo(K3.rgeo(2.75, .12, 2.3, .06, 3).clone()), porcelain, 0, .06, 0, plateG);
    put(geo(K3.rgeo(2.5, .03, 2.05, .02, 2).clone()), mt(new T.MeshStandardMaterial({ color: lin(0xebe6de), roughness: .3 })), 0, .115, 0, plateG, false);
    const SLOT = [[-.62, -.48], [.62, -.48], [-.62, .48], [.62, .48]].map(([x, z], i) => { const s = new T.Object3D(); s.name = 'PlateSlot0' + (i + 1); s.position.set(x, .13, z); plateG.add(s); return s; });
    k.ao(3.3, .003, 1.5, 3.4, 3.0, .4);
    /* 생고기 접시(왼쪽 아래): 차돌 · 삼겹 말이 */
    const rawP = new T.Group(); rawP.position.set(-3.95, 0, 2.15); rawP.rotation.y = .3; scene.add(rawP);
    put(geo(new T.CylinderGeometry(1.0, .86, .1, 40)), porcelain, 0, .05, 0, rawP);
    const rollM = [M(0xd8848a, { roughness: .55 }), M(0xc9505a, { roughness: .55 }), M(0xefd9cf, { roughness: .5 })];
    for (let i = 0; i < 7; i++) { const a = i / 7 * 6.28, r = i % 2 ? .5 : .32; const rl = put(geo(new T.CylinderGeometry(.13, .13, .42, 14)), rollM[i % 2], Math.cos(a) * r, .2, Math.sin(a) * r, rawP); rl.rotation.z = Math.PI / 2; rl.rotation.y = a; const st = put(geo(new T.TorusGeometry(.13, .018, 6, 16)), rollM[2], Math.cos(a) * r, .2, Math.sin(a) * r, rawP); st.rotation.y = a + Math.PI / 2; }
    k.ao(-3.95, .003, 2.15, 2.4, 2.4, .4);
    /* 소품 */
    const props = [];
    const P = (name, fn) => { const g = new T.Group(); g.name = name; fn(g); scene.add(g); props.push(name); return g; };
    const bowlAt = (g, r, h, col, fill) => { put(geo(new T.CylinderGeometry(r, r * .7, h, 28, 1, true)), porcelain, 0, h / 2, 0, g); put(geo(new T.CircleGeometry(r * .7, 24)), porcelain, 0, .01, 0, g, false).rotation.x = -Math.PI / 2; if (fill) put(geo(new T.CircleGeometry(r * .93, 24)), M(fill, { roughness: .55 }), 0, h * .78, 0, g, false).rotation.x = -Math.PI / 2; };
    P('소금통', g => { g.position.set(-3.5, 0, -1.55); put(geo(new T.CylinderGeometry(.2, .22, .55, 20)), mt(new T.MeshStandardMaterial({ color: 0xffffff, roughness: .08, transparent: true, opacity: .45, metalness: 0 })), 0, .28, 0, g); put(geo(new T.CylinderGeometry(.18, .18, .28, 16)), M(0xf4f4f2), 0, .15, 0, g); put(geo(new T.CylinderGeometry(.21, .21, .14, 20)), steel, 0, .6, 0, g); });
    P('마늘', g => { g.position.set(-1.55, 0, -3.05); bowlAt(g, .45, .22, 0xf1e6c8); for (let i = 0; i < 6; i++) put(geo(new T.SphereGeometry(.09, 10, 8)), M(0xf3ead2, { roughness: .5 }), Math.cos(i) * .2, .22, Math.sin(i) * .2, g).scale.set(1, .8, 1.2); });
    P('쌈장', g => { g.position.set(-.35, 0, -3.25); bowlAt(g, .38, .2, 0x8a4a22); put(geo(new T.SphereGeometry(.05, 8, 6)), M(0x4a8a3e), .06, .18, .02, g); });
    P('상추 바구니', g => { g.position.set(3.05, 0, -2.35); put(geo(new T.CylinderGeometry(.85, .7, .38, 24, 1, true)), mt(new T.MeshStandardMaterial({ color: lin(0xa87a44), roughness: .8, side: T.DoubleSide, map: ctex(64, 32, q => { q.fillStyle = '#a87a44'; q.fillRect(0, 0, 64, 32); q.strokeStyle = 'rgba(60,34,12,.6)'; for (let x = 0; x < 64; x += 4) { q.beginPath(); q.moveTo(x, 0); q.lineTo(x + 4, 32); q.stroke(); } }) })), 0, .19, 0, g);
      const leaf = M(0x5fa04a, { roughness: .6, side: T.DoubleSide, flatShading: true }), leaf2 = M(0x8cc461, { roughness: .6, side: T.DoubleSide, flatShading: true });
      for (let i = 0; i < 9; i++) { const l = put(geo(new T.SphereGeometry(.34, 8, 6, 0, Math.PI)), i % 2 ? leaf : leaf2, Math.cos(i * 1.9) * .35, .42 + (i % 3) * .05, Math.sin(i * 1.9) * .3, g); l.rotation.set(-1.2 + (i % 3) * .3, i, .4); l.scale.set(1, .5, 1.3); }
      P('깻잎', q => { q.position.set(3.0, .62, -2.2); for (let i = 0; i < 4; i++) { const l = put(geo(new T.CircleGeometry(.2, 7)), M(0x3c6e34, { roughness: .6, side: T.DoubleSide }), i * .05, i * .01, -i * .03, q, false); l.rotation.set(-1.3, 0, i * .3); } }); });
    P('김치', g => { g.position.set(1.35, 0, -3.25); bowlAt(g, .4, .16, 0xc8432c); for (let i = 0; i < 5; i++) put(geo(new T.BoxGeometry(.16, .05, .1)), M(0xd9583a, { roughness: .5 }), Math.cos(i * 1.3) * .14, .17, Math.sin(i * 1.3) * .14, g).rotation.y = i; });
    P('파절이', g => { g.position.set(-2.85, 0, -2.85); bowlAt(g, .42, .18); for (let i = 0; i < 16; i++) { const s = put(geo(new T.CylinderGeometry(.012, .012, .5, 4)), M(i % 3 ? 0x86b85a : 0xe9eedd), Math.cos(i) * .14, .2, Math.sin(i * 1.7) * .14, g, false); s.rotation.set(1.3, i, .3); } });
    P('양파 · 버섯', g => { g.position.set(-3.55, 0, -.25); put(geo(new T.CylinderGeometry(.48, .4, .06, 24)), porcelain, 0, .03, 0, g); for (let i = 0; i < 3; i++) put(geo(new T.TorusGeometry(.12 - i * .03, .025, 6, 20)), M(0xf2ecd6, { roughness: .4 }), -.15, .08, .05, g).rotation.x = Math.PI / 2;
      for (let i = 0; i < 3; i++) { put(geo(new T.SphereGeometry(.1, 10, 6, 0, 6.3, 0, 1.6)), M(0x9a7a5a), .16 + i * .08, .12, -.1 + i * .1, g); put(geo(new T.CylinderGeometry(.035, .04, .1, 8)), M(0xefe4d0), .16 + i * .08, .07, -.1 + i * .1, g); } });
    P('물컵', g => { g.position.set(4.55, 0, -.35); put(geo(new T.CylinderGeometry(.26, .22, .55, 24, 1, true)), mt(new T.MeshStandardMaterial({ color: lin(0xd6dbe2), roughness: .15, metalness: 1, side: T.DoubleSide })), 0, .28, 0, g); put(geo(new T.CircleGeometry(.22, 20)), steel, 0, .01, 0, g, false).rotation.x = -Math.PI / 2; });
    P('물병', g => { g.position.set(4.85, 0, -1.45); put(geo(new T.CylinderGeometry(.24, .26, .95, 24)), mt(new T.MeshStandardMaterial({ color: lin(0x8fc0d8), roughness: .1, transparent: true, opacity: .55 })), 0, .48, 0, g); put(geo(new T.CylinderGeometry(.12, .2, .2, 16)), mt(new T.MeshStandardMaterial({ color: lin(0x8fc0d8), roughness: .1, transparent: true, opacity: .55 })), 0, 1.04, 0, g); put(geo(new T.CylinderGeometry(.11, .11, .1, 16)), M(0x3d6ea8), 0, 1.18, 0, g); put(geo(new T.CylinderGeometry(.245, .245, .3, 24, 1, true)), M(0xf2f2f2, { side: T.DoubleSide }), 0, .5, 0, g); });
    P('젓가락 · 수저', g => { g.position.set(-2.55, 0, 3.05); g.rotation.y = .5; for (const dz of [-.05, .05]) put(geo(new T.BoxGeometry(1.4, .025, .035)), steel, 0, .02, dz, g); put(geo(new T.BoxGeometry(1.1, .02, .07)), steel, 0, .02, .28, g); put(geo(new T.SphereGeometry(.14, 14, 8)), steel, -.62, .02, .28, g).scale.set(1.2, .2, .8); });
    P('가위', g => { g.position.set(2.0, 0, 3.15); g.rotation.y = -.4; for (const s of [-1, 1]) { const bl = put(geo(new T.BoxGeometry(.75, .02, .06)), steel, .2, .03, s * .03, g); bl.rotation.y = s * .12; put(geo(new T.TorusGeometry(.1, .025, 6, 16)), M(0x2f2f35), -.3, .03, s * .1, g).rotation.x = Math.PI / 2; } });
    P('휴지 케이스', g => { g.position.set(-4.75, 0, -1.6); g.rotation.y = .2; put(geo(K3.rgeo(.6, .5, 1.0, .06, 2).clone()), M(0x3a2c26), 0, .25, 0, g); put(geo(new T.PlaneGeometry(.3, .26)), M(0xfdfdfb, { side: T.DoubleSide }), 0, .6, 0, g).rotation.y = 1.4; });
    P('앞접시', g => { g.position.set(-4.4, 0, .95); put(geo(new T.CylinderGeometry(.5, .42, .06, 28)), porcelain, 0, .03, 0, g); });
    /* 집게 받침(쉬는 자리) */
    const restG = new T.Group(); restG.position.set(1.85, 0, 2.5); restG.rotation.y = -.35; scene.add(restG); put(geo(K3.rgeo(.3, .08, .5, .03, 2).clone()), steelD, 0, .04, 0, restG);

    /* ---------- 집게: TongRoot(끝 = GripPoint) > Pitch > Roll > {Hinge, Handle, LeftJaw(위), RightJaw(아래)} — +x = 손잡이 쪽 ---------- */
    const tong = new T.Group(); tong.name = 'TongRoot'; scene.add(tong);
    const tPitch = new T.Group(), tRoll = new T.Group(); tong.add(tPitch); tPitch.add(tRoll);
    const L = 1.9, hinge = new T.Group(); hinge.name = 'Hinge'; hinge.position.x = L; tRoll.add(hinge);
    const grip = new T.Object3D(); grip.name = 'GripPoint'; tRoll.add(grip);
    const sil = M(0x1d1d22, { roughness: .7 });
    put(geo(new T.TorusGeometry(.09, .025, 8, 20)), steel, .06, 0, 0, hinge); put(geo(new T.CylinderGeometry(.045, .045, .14, 12)), steelD, 0, 0, 0, hinge).rotation.x = Math.PI / 2;
    const jaw = (name, s) => {
      const p = new T.Group(); p.name = name; hinge.add(p);
      const arm = put(geo(K3.rgeo(L, .022, .11, .008, 1).clone()), steel, -L / 2, s * .012, 0, p); arm.castShadow = true;
      put(geo(K3.rgeo(.7, .05, .13, .02, 1).clone()), sil, -.42, s * .025, 0, p);                                   // 실리콘 손잡이
      const tip = new T.Group(); tip.position.set(-L, 0, 0); p.add(tip);
      for (let i = 0; i < 4; i++) put(geo(new T.BoxGeometry(.06, .05, .03)), steel, .04 + i * .065, -s * .025, (i % 2 ? .035 : -.035), tip);   // 톱니 끝
      put(geo(K3.rgeo(.32, .024, .16, .008, 1).clone()), steel, .14, -s * .012, 0, tip).rotation.z = s * .18;
      return p;
    };
    const jawU = jaw('LeftJaw', 1), jawD = jaw('RightJaw', -1);
    const tongShadow = k.ao(0, .02, 0, 2.4, .5, .35);

    /* ---------- 고기 ---------- */
    function rawTex(m, r) {
      const lk = LOOK[m.kind] || LOOK.등심, c = cv(128, 128), g = c.getContext('2d');
      const gr = g.createRadialGradient(64, 64, 6, 64, 64, 70); gr.addColorStop(0, lk.raw); gr.addColorStop(1, lk.deep); g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
      g.globalAlpha = .25; for (let i = 0; i < 60; i++) { g.strokeStyle = i % 2 ? lk.deep : '#e07a80'; g.lineWidth = .8; const y = r() * 128; g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(40, y + 6 * r(), 80, y - 6 * r(), 128, y + 3); g.stroke(); } g.globalAlpha = 1;   // 근섬유
      const nf = Math.round(18 + lk.fat * 70); g.fillStyle = '#f4ddd2';
      for (let i = 0; i < nf; i++) { const x = r() * 128, y = r() * 128, w = 1 + r() * 4 * (.5 + lk.fat), a = r() * 3; g.globalAlpha = .55 + r() * .4; g.beginPath(); g.ellipse(x, y, w * 1.8, w * .55, a, 0, 7); g.fill();
        if (r() < .5) { g.strokeStyle = '#f2d6cb'; g.lineWidth = .7 + r(); g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 10 * r(), y + 8 * r(), x + 18 * r() - 6, y + 14 * r() - 4); g.stroke(); } }
      g.globalAlpha = 1;
      if (lk.vein) { g.strokeStyle = '#f6e6dc'; g.lineWidth = 3; g.beginPath(); g.moveTo(10, 64); g.bezierCurveTo(40, 58, 88, 70, 118, 62); g.stroke(); }
      if (lk.band === 1) { g.fillStyle = '#f5e4d8'; g.beginPath(); g.moveTo(0, 0); g.lineTo(128, 0); g.lineTo(128, 14 + r() * 6); g.bezierCurveTo(90, 24, 40, 12, 0, 20); g.fill(); }
      if (lk.band === 2) for (let y = 18; y < 128; y += 30) { g.fillStyle = 'rgba(246,232,224,.85)'; g.fillRect(0, y + r() * 4, 128, 6 + r() * 5); }
      return c;
    }
    function cookTex(rawC, yaw, r) {
      const c = cv(128, 128), g = c.getContext('2d');
      const gr = g.createRadialGradient(64, 64, 8, 64, 64, 72); gr.addColorStop(0, '#9a5a2c'); gr.addColorStop(.75, '#7d431e'); gr.addColorStop(1, '#5e2f15'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
      g.globalAlpha = .4; g.globalCompositeOperation = 'luminosity'; g.drawImage(rawC, 0, 0); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;   // 마블링 자리가 노릇하게 남음
      for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(${r() < .5 ? '216,160,96' : '120,62,26'},${(.15 + r() * .3).toFixed(2)})`; g.beginPath(); g.arc(r() * 128, r() * 128, 1 + r() * 3, 0, 7); g.fill(); }
      /* 그릴 자국: 월드 x축(그릴 살 방향)에 맞춰 돌림 */
      g.save(); g.translate(64, 64); g.rotate(yaw); g.strokeStyle = 'rgba(48,22,8,.78)'; g.lineCap = 'round';
      for (let y = -120; y <= 120; y += 17) { g.lineWidth = 4.2; g.beginPath(); g.moveTo(-120, y); g.lineTo(120, y); g.stroke(); }
      g.strokeStyle = 'rgba(255,200,130,.18)'; g.lineWidth = 1.5; for (let y = -120; y <= 120; y += 17) { g.beginPath(); g.moveTo(-120, y + 4); g.lineTo(120, y + 4); g.stroke(); }
      g.restore();
      g.fillStyle = 'rgba(255,236,200,.35)'; for (let i = 0; i < 14; i++) { g.beginPath(); g.arc(r() * 128, r() * 128, .8 + r() * 1.3, 0, 7); g.fill(); }   // 기름 윤기 점
      return c;
    }
    const burntC = (() => { const c = cv(128, 128), g = c.getContext('2d'), r = rng(5); g.fillStyle = '#2b1a12'; g.fillRect(0, 0, 128, 128); for (let i = 0; i < 260; i++) { g.fillStyle = r() < .6 ? 'rgba(10,6,4,.7)' : 'rgba(90,50,26,.5)'; g.beginPath(); g.arc(r() * 128, r() * 128, .6 + r() * 3.2, 0, 7); g.fill(); } return c; })();
    const shapeOf = (m, r) => {
      const a = .52 * m.scale, b = .36 * m.scale, ph = [r() * 6, r() * 6, r() * 6], amp = [.05 + r() * .03, .03 + r() * .03, .02 + r() * .02], pts = [];
      const sq = [0, .25, .45, .12][m.shape % 4];             // 각진 정도(갈비살 · 등심 같은 모양 차이)
      for (let i = 0; i < 44; i++) { const t = i / 44 * Math.PI * 2, ct = Math.cos(t), st = Math.sin(t);
        const sx = Math.sign(ct) * Math.pow(Math.abs(ct), 1 - sq * .6), sy = Math.sign(st) * Math.pow(Math.abs(st), 1 - sq * .6);
        const f = 1 + amp[0] * Math.sin(2 * t + ph[0]) + amp[1] * Math.sin(3 * t + ph[1]) + amp[2] * Math.sin(5 * t + ph[2]);
        pts.push(new T.Vector2(sx * a * f, sy * b * f)); }
      return pts;
    };
    const invisible = mt(new T.MeshBasicMaterial({ visible: false }));
    function meat(m, seed) {
      const r = rng(seed), pts = shapeOf(m, r), shape = new T.Shape(pts), H = .1 * m.thick, BT = .04;
      const g = new T.Group(); g.name = 'Meat_' + m.id;
      const lk = LOOK[m.kind] || LOOK.등심, rawC = rawTex(m, r);
      const faces = [0, 1].map(fi => {
        const c = cv(128, 128), tx = keep(new T.CanvasTexture(c)); tx.encoding = T.sRGBEncoding; tx.anisotropy = 4;
        const mat = mt(new T.MeshStandardMaterial({ map: tx, roughness: .62, metalness: 0, envMapIntensity: .55 }));
        const sh = fi === 1 ? shape : new T.Shape(pts.map(p => new T.Vector2(p.x, -p.y)));   /* 윗면 = 도형 그대로(−π/2), 아랫면 = 뒤집은 도형(+π/2) → 둘 다 월드 (x, −y) 윤곽 */
        const fg = geo(new T.ShapeGeometry(sh, 6)); fg.rotateX(fi === 0 ? Math.PI / 2 : -Math.PI / 2);
        /* UV: 도형 좌표(-.65~.65) → 0~1 */
        const uv = fg.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / 1.3 + .5, uv.getY(i) / 1.3 + .5);
        const me = new T.Mesh(fg, mat); me.position.y = fi === 0 ? -(H / 2 + BT) - .001 : (H / 2 + BT) + .001; me.castShadow = true; me.receiveShadow = true; g.add(me);
        return { c, g2: c.getContext('2d'), tx, mat, me, key: -1, cook: cookTex(rawC, (fi === 0 ? -1 : 1) * (m.yawW || 0), r) };
      });
      const sideMat = mt(new T.MeshStandardMaterial({ color: lin(lk.deep), roughness: .7 }));
      const eg = geo(new T.ExtrudeGeometry(shape, { depth: H, bevelEnabled: true, bevelThickness: BT, bevelSize: .035, bevelSegments: 2, steps: 1, curveSegments: 6 }));
      eg.rotateX(-Math.PI / 2); eg.translate(0, -H / 2, 0);
      const side = new T.Mesh(eg, [invisible, sideMat]); side.castShadow = true; g.add(side);
      /* 고르기 쉬운 투명 판정 원통(터치용으로 넉넉히) */
      const hit = new T.Mesh(geo(new T.CylinderGeometry(.62 * m.scale, .62 * m.scale, .5, 16)), invisible); hit.userData.meat = m.id; g.add(hit);
      return { g, faces, sideMat, hit, H: H + BT * 2, rawC, pts, raw: lin(lk.deep).clone(), side: lin(0x6b3a1e) };
    }
    /* 면 그림: 가장자리부터 익음(진행 p, 탐 기준 B) */
    const tmp = cv(128, 128), tg = tmp.getContext('2d');
    function paintFace(F, rawC, p, B) {
      const key = Math.round(Math.min(p, B) * 40); if (key === F.key) return; F.key = key;
      const g = F.g2, c = Math.max(0, Math.min(1, p)), ov = Math.max(0, Math.min(1, (p - 1) / Math.max(.01, B - 1)));
      g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.drawImage(rawC, 0, 0);
      if (c > .02) {
        tg.globalCompositeOperation = 'source-over'; tg.clearRect(0, 0, 128, 128); tg.drawImage(F.cook, 0, 0);
        const gr = tg.createRadialGradient(64, 64, 0, 64, 64, 66); gr.addColorStop(0, `rgba(0,0,0,${(c * c * .95).toFixed(3)})`); gr.addColorStop(Math.max(.01, Math.min(.98, 1 - c * .9)), `rgba(0,0,0,${(c * c * .95).toFixed(3)})`); gr.addColorStop(1, `rgba(0,0,0,${Math.min(1, c * 1.8).toFixed(3)})`);
        tg.globalCompositeOperation = 'destination-in'; tg.fillStyle = gr; tg.fillRect(0, 0, 128, 128); tg.globalCompositeOperation = 'source-over';
        g.drawImage(tmp, 0, 0);
      }
      if (ov > 0) { g.globalAlpha = Math.min(1, ov * .95); g.drawImage(burntC, 0, 0); g.globalAlpha = 1; }
      F.tx.needsUpdate = true;
      F.mat.roughness = .62 - c * .22 + ov * .3;                    // 익을수록 기름 윤기
    }

    /* ---------- 표시: 외곽선 · 별 · 아이콘 · 파티클 ---------- */
    const starT = ctex(64, 64, g => { g.translate(32, 32); const gr = g.createRadialGradient(0, 0, 0, 0, 0, 30); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(.25, 'rgba(255,240,190,.6)'); gr.addColorStop(1, 'rgba(255,220,120,0)'); g.fillStyle = gr; g.beginPath(); for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2, rr = i % 2 ? 5 : 30; g.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } g.fill(); });
    const softT = ctex(64, 64, g => { const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,255,255,.9)'); gr.addColorStop(.5, 'rgba(255,255,255,.35)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); });
    const icon = (draw) => ctex(64, 64, draw);
    const ICON = {
      check: icon(g => { g.fillStyle = '#2f9e57'; g.beginPath(); g.arc(32, 32, 26, 0, 7); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 5; g.stroke(); g.lineWidth = 8; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); g.moveTo(19, 33); g.lineTo(28, 42); g.lineTo(45, 22); g.stroke(); }),
      warn: icon(g => { g.fillStyle = '#d8402c'; g.beginPath(); g.moveTo(32, 5); g.lineTo(60, 56); g.lineTo(4, 56); g.closePath(); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 4; g.stroke(); g.fillStyle = '#fff'; g.fillRect(29, 21, 6, 20); g.fillRect(29, 45, 6, 6); }),
      flip: icon(g => { g.fillStyle = '#e9a92c'; g.beginPath(); g.arc(32, 32, 26, 0, 7); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 5; g.stroke(); g.lineWidth = 5; g.beginPath(); g.arc(32, 32, 12, Math.PI * .1, Math.PI * 1.3); g.stroke(); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(40, 14); g.lineTo(48, 26); g.lineTo(34, 26); g.fill(); }) };
    function ringGeo(pts, a, b) {
      const sc = (s) => pts.map(p => new T.Vector2(p.x * (1 + s / .45), p.y * (1 + s / .3)));
      const sh = new T.Shape(sc(a)), hole = new T.Path(sc(b).reverse()); sh.holes.push(hole);
      const gg = geo(new T.ShapeGeometry(sh, 6)); gg.rotateX(-Math.PI / 2); return gg;
    }
    const pool = [], NP = low ? 50 : 110;
    for (let i = 0; i < NP; i++) { const s = new T.Sprite(mt(new T.SpriteMaterial({ map: softT, transparent: true, depthWrite: false, opacity: 0 }))); s.visible = false; scene.add(s); pool.push({ s, life: 0 }); }
    let pi = 0;
    function emit(kind, x, y, z, o) {
      const P = pool[pi = (pi + 1) % NP]; o = o || {}; const s = P.s, m = s.material;
      P.kind = kind; P.age = 0; P.x = x; P.y = y; P.z = z; P.vx = o.vx || 0; P.vy = o.vy || 0; P.vz = o.vz || 0; P.g = 0; P.grow = 0;
      if (kind === 'smoke') { m.map = softT; m.blending = T.NormalBlending; m.color.setRGB(o.dark ? .22 : .75, o.dark ? .2 : .72, o.dark ? .19 : .7); P.life = 1.6 + Math.random() * .8; P.a = o.dark ? .55 : .22; P.size = .4 + Math.random() * .3; P.grow = 1.1; P.vy = .7 + Math.random() * .4; P.vx = (Math.random() - .5) * .25; }
      else if (kind === 'steam') { m.map = softT; m.blending = T.NormalBlending; m.color.setRGB(1, 1, 1); P.life = .9 + Math.random() * .4; P.a = .25; P.size = .22; P.grow = .9; P.vy = 1.1; P.vx = (Math.random() - .5) * .2; }
      else if (kind === 'oil') { m.map = softT; m.blending = T.AdditiveBlending; m.color.setRGB(1, .93, .75); P.life = .55; P.a = .9; P.size = .06; P.g = -7; }
      else if (kind === 'ember') { m.map = softT; m.blending = T.AdditiveBlending; m.color.setRGB(1, .5, .15); P.life = .8 + Math.random() * .6; P.a = .9; P.size = .07; P.vy = 1.2 + Math.random(); P.vx = (Math.random() - .5) * .5; P.vz = (Math.random() - .5) * .5; }
      else if (kind === 'flare') { m.map = softT; m.blending = T.AdditiveBlending; m.color.setRGB(1, .55, .15); P.life = .32; P.a = .9; P.size = .5; P.grow = 1.8; P.vy = .8; }
      else if (kind === 'spark') { m.map = starT; m.blending = T.AdditiveBlending; m.color.setRGB(1, .9, .55); P.life = .7; P.a = 1; P.size = .32; P.grow = -.3; P.vy = .2; }
      else if (kind === 'dust') { m.map = softT; m.blending = T.NormalBlending; m.color.setRGB(.15, .12, .1); P.life = 1.2; P.a = .5; P.size = .5; P.grow = 1.4; P.vy = .5; }
      m.needsUpdate = true; s.visible = true; s.position.set(x, y, z); s.scale.setScalar(P.size); return P;
    }
    function stepParticles(dt) {
      for (const P of pool) { if (!P.s.visible) continue; P.age += dt; if (P.age >= P.life) { P.s.visible = false; continue; }
        P.vy += P.g * dt; P.x += P.vx * dt; P.y += P.vy * dt; P.z += P.vz * dt;
        if (P.kind === 'oil' && P.y < .3) { P.s.visible = false; if (Math.random() < .5) emit('flare', P.x, .35, P.z); if (o.onOil) o.onOil(); continue; }
        const f = P.age / P.life; P.s.position.set(P.x, P.y, P.z); P.s.scale.setScalar(Math.max(.01, P.size * (1 + P.grow * f)));
        P.s.material.opacity = P.a * (P.kind === 'smoke' || P.kind === 'steam' ? Math.sin(Math.PI * Math.min(1, f * 1.2)) : 1 - f); }
    }
    function sprite(tex, size) { const s = new T.Sprite(mt(new T.SpriteMaterial({ map: tex, transparent: true, depthTest: false, depthWrite: false }))); s.scale.setScalar(size); s.renderOrder = 10; s.visible = false; scene.add(s); return s; }
    const ringMat = () => mt(new T.MeshBasicMaterial({ color: 0xffd35a, transparent: true, opacity: 0, depthWrite: false, toneMapped: false, blending: T.AdditiveBlending, side: T.DoubleSide }));

    /* ---------- 숯 · 후드 · 조명 움직임 ---------- */
    let tt = 0;
    function update(dt, heatK) {
      tt += dt;
      const fl = .85 + Math.sin(tt * 7.3) * .06 + Math.sin(tt * 13.1) * .05 + Math.sin(tt * 2.1) * .04;
      coalLight.intensity = (low ? 1.2 : 1.6) * fl * (.9 + heatK * .2); cg1.material.opacity = .5 * fl; cg2.material.opacity = .35 + Math.sin(tt * 5) * .08;
      emberM.color.setRGB(1 * fl, .45 * fl, .14 * fl);
      if (Math.random() < dt * (low ? 3 : 6)) { const a = Math.random() * 6.28, d = Math.random() * 1.5; emit('ember', Math.cos(a) * d, .35, Math.sin(a) * d); }
      stepParticles(dt);
    }
    function dispose() {
      for (const x of own) { try { x.dispose(); } catch (e) {} }
      own.length = 0;
    }
    return { GY, SC, grill, tong, tPitch, tRoll, jawU, jawD, grip, tongShadow, plate: plateG, SLOT, props, meat, paintFace, ringGeo, ringMat, sprite, ICON, starT, emit, update, dispose, keep, mt, geo };
  }
  return { GY, SC, LOOK, build };
})();
