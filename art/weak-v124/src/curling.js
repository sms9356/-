add({ id: 'curling', name: '의자 컬링', cmd: '의자를 밀어 금색 원 안에 딱 세워라!', hint: '방향 선택 후 힘을 조절해 지정된 책상에 의자를 배치하세요.', boss: '의자는 제자리에 넣고 가야지. 밀어서 넣든가.', time: 20, lv: 2, icon: '🪑',
  setup(root, c) {
    /* v6.0: 사무실 10종 · 책상 3개(왼쪽·중앙·오른쪽) 중 목표 하나 · 의자 10종 · 장애물 20종 무작위 배치(정답 직선 경로는 의자 폭까지 검사).
       규칙은 기존 그대로: 누르고 있으면 힘이 차고(2.1초에 가득), 떼면 밀림 · 감속 4.4 · 힘→거리 4+14×힘 · 원 반지름 1.3(편하게 1.6) · 기회 3번(편하게 4) · 실패해도 같은 목표 */
    const k = g3(root, c); if (!k) return alt3(root, c, 'seal');
    if (!document.getElementById('cu-css')) document.head.append(h('style', { id: 'cu-css' }, CURLING_CSS));
    const D = CU_DATA, A = CU_ART, TST = window.__curlingTest || null, { T, scene, cam, R } = k, lin = K3.lin, relax = !!c.relax;
    root.classList.add('cu-root');
    const RM = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches), RND0 = Math.random; if (TST && TST.seed != null) { let sd = (Math.abs(+TST.seed) * 7919 + 13) % 2147483646 + 1; Math.random = () => (sd = sd * 16807 % 2147483647) / 2147483647; }   /* 씨앗은 시험 때만, 출제 직후 되돌림 */
    const TMAP = TST && typeof TST.map === 'number' ? [['A', 'dusk'], ['C', 'bright'], ['F', 'purple'], ['H', 'cloudy'], ['J', 'night'], ['B', 'cloudy'], ['D', 'night'], ['E', 'purple'], ['G', 'bright'], ['I', 'dusk']][TST.map % 10] : null;
    /* ---------- 이번 판 정하기(시작 후 바뀌지 않음) ---------- */
    const bag = (arr, last, keys) => { if (!arr.length) { arr.push(...shuffle(keys.slice())); if (arr[0] === last && arr.length > 1) arr.push(arr.shift()); } return arr.shift(); };
    const mapId = TMAP ? TMAP[0] : TST && TST.map ? TST.map : (CU_LAST = bag(CU_BAG, CU_LAST, D.MAPS.map(m => m.id)));
    const MAP = D.MAPS.find(m => m.id === mapId), TI = TST && TST.target !== undefined ? TST.target : irand(0, 2);
    const CHI = TST && TST.chair !== undefined ? TST.chair : (CU_CLAST = bag(CU_CBAG, CU_CLAST, A.CHAIRS.map((_, i) => i)));
    const LIGHT = TST && TST.light ? TST.light : TMAP ? TMAP[1] : pick(MAP.light), LT = A.LIGHTS[LIGHT];
    const LAY = TST && TST.obs ? { obs: TST.obs, fallback: false, tries: 0 } : D.layout(MAP, TI), OBS = LAY.obs, Z = D.zones(MAP, OBS, TI, relax), TOL = Z.tol, CH = relax ? D.PHY.CHARGE_RELAX : D.PHY.CHARGE;
    const LANES = [0, 1, 2].map(i => D.lane(MAP, i)), TGT = D.target(MAP, TI);

    /* ---------- 조명 ---------- */
    scene.traverse(o => { if (o.isHemisphereLight) { o.color.set(LT.hemi[0]); o.groundColor.set(LT.hemi[1]); o.intensity = LT.hemi[2]; } });
    scene.background = lin(LT.bg); R.toneMappingExposure = LT.exp; scene.environment = K3.env(R);
    k.key.color.set(LT.key[0]); k.key.intensity = LT.key[1]; k.key.position.set(-7, 13, 9); k.key.target.position.set(0, 0, -1); scene.add(k.key.target);
    Object.assign(k.key.shadow.camera, { left: -15, right: 15, top: 15, bottom: -15, near: 2, far: 45 }); k.key.shadow.camera.updateProjectionMatrix(); k.key.shadow.bias = -.0006;
    if (LIGHT === 'night' || LIGHT === 'purple') MAP.desks.forEach(q => { const pl = new T.PointLight(LT.lamp, LT.lampI, 9, 2); pl.position.set(q[0], 4.6, q[1] + .6); scene.add(pl); });
    const fill = new T.PointLight(0xffe0c0, LIGHT === 'night' ? .55 : .25, 14, 2); fill.position.set(0, 5, 5.5); scene.add(fill);

    /* ---------- 장면 ---------- */
    const W = A.build(k, { map: MAP, light: LIGHT, obs: OBS, rnd: Math.random });
    const CD = A.CHAIRS[CHI], CHR = W.chair(CD); scene.add(CHR.g);
    const anims = W.anims;
    Math.random = RND0;
    cam.fov = 43.5; cam.updateProjectionMatrix();
    const CAM0 = new T.Vector3(0, 10.6, 16.4), LOOK0 = new T.Vector3(0, .1, -.2); cam.position.copy(CAM0); cam.lookAt(LOOK0);

    /* 시작 발판(흰 발광 원) */
    const flat = (geo, col, op, y) => { const m = new T.Mesh(geo, new T.MeshBasicMaterial({ color: col, transparent: true, opacity: op, depthWrite: false, toneMapped: false, side: T.DoubleSide })); m.rotation.x = -Math.PI / 2; m.position.y = y || .02; m.renderOrder = 2; scene.add(m); return m; };
    const pad = flat(new T.RingGeometry(.82, .95, 48), 0xffffff, .55); pad.position.set(D.START.x, .02, D.START.z); const padIn = flat(new T.CircleGeometry(.82, 48), 0xffffff, .1); padIn.position.set(D.START.x, .019, D.START.z);
    /* 안내선 3개(점선 · 흐름) + 화살표 */
    const dashT = (() => { const t = new T.CanvasTexture((() => { const cn = document.createElement('canvas'); cn.width = 8; cn.height = 64; const g = cn.getContext('2d'); g.clearRect(0, 0, 8, 64); g.fillStyle = '#fff'; g.fillRect(0, 0, 8, 38); return cn; })()); t.wrapS = t.wrapT = T.RepeatWrapping; return t; })();
    const arrowGeo = (() => { const s = new T.Shape(); s.moveTo(0, .34); s.lineTo(.3, -.08); s.lineTo(.13, -.08); s.lineTo(.13, -.3); s.lineTo(-.13, -.3); s.lineTo(-.13, -.08); s.lineTo(-.3, -.08); s.lineTo(0, .34); return new T.ShapeGeometry(s); })();
    const lines = LANES.map((L, i) => {
      const s0 = 1.05, s1 = Math.max(s0 + 1, L.D - (i === TI ? TOL + .1 : 1.0)), len = s1 - s0, yaw = Math.atan2(-L.ux, -L.uz);
      const t = dashT.clone(); t.needsUpdate = true; t.repeat.set(1, len / .55);
      const geo = new T.PlaneGeometry(.1, len); geo.rotateX(-Math.PI / 2);
      const m = new T.Mesh(geo, new T.MeshBasicMaterial({ map: t, color: 0xffffff, transparent: true, opacity: .3, depthWrite: false, toneMapped: false })); m.renderOrder = 3;
      const mid = D.at(L, (s0 + s1) / 2); m.position.set(mid.x, .03, mid.z); m.rotation.y = yaw; scene.add(m);
      const ar = new T.Mesh(arrowGeo, m.material.clone()); ar.material.map = null; ar.rotation.order = 'YXZ'; ar.rotation.set(-Math.PI / 2, yaw, 0); const ap = D.at(L, s1 - .2); ar.position.set(ap.x, .031, ap.z); ar.renderOrder = 3; scene.add(ar);
      return { m, ar, t, yaw };
    });
    /* 목표 원(반지름 = 판정 범위) · 바깥 빛 · 방향 표시 */
    const RING_COL = new T.Color(0xF2BB66), GREEN = new T.Color(0x4ade80), RED = new T.Color(0xff5a46);
    const ring = flat(new T.RingGeometry(TOL - .14, TOL, 72), 0xF2BB66, .95, .025), disc = flat(new T.CircleGeometry(TOL - .14, 72), 0xF2BB66, .16, .022), halo = flat(new T.RingGeometry(TOL, TOL + .38, 72), 0xF2BB66, .16, .021);
    const tick = flat(arrowGeo, 0xF2BB66, .8, .026); tick.scale.setScalar(.7); tick.rotation.z = 0;
    [ring, disc, halo].forEach(q => q.position.set(TGT.x, q.position.y, TGT.z)); tick.position.set(TGT.x, .026, TGT.z - TOL * .45);
    const ringGlow = K3.glow(0xF2BB66, 3.6, .22); ringGlow.position.set(TGT.x, .3, TGT.z); scene.add(ringGlow);
    /* 목표 책상 표시 */
    const tag = new T.Sprite(new T.SpriteMaterial({ map: (() => { const cn = document.createElement('canvas'); cn.width = 256; cn.height = 96; const g = cn.getContext('2d'); g.fillStyle = 'rgba(16,24,46,.92)'; g.beginPath(); g.moveTo(16, 4); g.lineTo(240, 4); g.quadraticCurveTo(252, 4, 252, 16); g.lineTo(252, 64); g.quadraticCurveTo(252, 76, 240, 76); g.lineTo(140, 76); g.lineTo(128, 92); g.lineTo(116, 76); g.lineTo(16, 76); g.quadraticCurveTo(4, 76, 4, 64); g.lineTo(4, 16); g.quadraticCurveTo(4, 4, 16, 4); g.fill(); g.strokeStyle = '#F2BB66'; g.lineWidth = 5; g.stroke(); g.fillStyle = '#F2BB66'; g.font = 'bold 40px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('목표 책상', 128, 42); const t = new T.CanvasTexture(cn); t.encoding = T.sRGBEncoding; return t; })(), toneMapped: false, depthTest: false }));
    tag.scale.set(2.0, .75, 1); tag.position.set(TGT.x, 3.0, MAP.desks[TI][1] + .2); tag.renderOrder = 9; scene.add(tag);
    /* 예상 정지 위치(흰 표시) */
    const ghost = flat(new T.RingGeometry(.42, .56, 40), 0xffffff, .9, .028); ghost.visible = false;
    /* 성공·충돌 효과 */
    const fx = []; const spark = (x, y, z, col, n, sp, life, size) => { for (let i = 0; i < n; i++) { if (fx.length > 90) break; const s = K3.glow(col, size || .35, .9); s.position.set(x, y, z); scene.add(s); const a = Math.random() * 6.283, u = Math.random(); fx.push({ s, vx: Math.cos(a) * sp * (.4 + u), vy: sp * (.6 + Math.random()), vz: Math.sin(a) * sp * (.4 + u), t: 0, life: life * (.7 + Math.random() * .5) }); } };
    const check = new T.Sprite(new T.SpriteMaterial({ map: (() => { const cn = document.createElement('canvas'); cn.width = cn.height = 128; const g = cn.getContext('2d'); g.fillStyle = '#4ade80'; g.beginPath(); g.arc(64, 64, 58, 0, 7); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 16; g.lineCap = 'round'; g.beginPath(); g.moveTo(34, 66); g.lineTo(56, 88); g.lineTo(96, 42); g.stroke(); const t = new T.CanvasTexture(cn); t.encoding = T.sRGBEncoding; return t; })(), toneMapped: false, depthTest: false, transparent: true, opacity: 0 })); check.scale.set(1.1, 1.1, 1); check.visible = false; check.renderOrder = 10; scene.add(check);
    const dust = []; const puff = (x, z) => { if (dust.length > 30) return; const s = K3.glow(0xd8d2c8, .4, .3); s.position.set(x, .12, z); scene.add(s); dust.push({ s, t: 0 }); };

    /* ---- 효과 층(art/weak-v122/src/fx.js 를 네 업무에 끼워 넣음 · 852×548 좌표에 그리는 입자 · 고리 · 빛 · 글자, 전부 미리 구운 조각을 붙임) ---- */
    const FXL = (() => {
      const mk = (w, hh, s) => { const k = document.createElement('canvas'); k.width = Math.ceil(w * (s || 2)); k.height = Math.ceil(hh * (s || 2)); const q = k.getContext('2d'); q.scale(s || 2, s || 2); return [k, q]; };
      const RGB = { gold: '255,214,110', white: '255,250,235', red: '255,86,66', green: '110,240,150', blue: '110,190,255', ice: '196,238,255', orange: '255,150,70', pink: '255,140,190', violet: '176,130,255' }, GLOW = {}, STREAK = {}, STAR = {}, RAY = {}, EDGE = {};
      const glow = c0 => GLOW[c0] || (GLOW[c0] = (() => { const [k, q] = mk(64, 64), v = RGB[c0], gr = q.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, `rgba(${v},.95)`); gr.addColorStop(.35, `rgba(${v},.42)`); gr.addColorStop(1, `rgba(${v},0)`); q.fillStyle = gr; q.fillRect(0, 0, 64, 64); return k; })());
      const PUFF = {}, puff = v => PUFF[v] || (PUFF[v] = (() => { const [k, q] = mk(32, 32); for (const [x, y, r] of [[16, 16, 14], [11, 13, 8], [21, 12, 8], [19, 21, 8]]) { const gr = q.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, v); gr.addColorStop(1, 'rgba(0,0,0,0)'); q.globalAlpha = .5; q.fillStyle = gr; q.beginPath(); q.arc(x, y, r, 0, 6.29); q.fill(); } return k; })());
      const streak = c0 => STREAK[c0] || (STREAK[c0] = (() => { const [k, q] = mk(48, 8), v = RGB[c0], gr = q.createLinearGradient(0, 0, 48, 0); gr.addColorStop(0, `rgba(${v},0)`); gr.addColorStop(.75, `rgba(${v},.85)`); gr.addColorStop(1, 'rgba(255,255,255,.95)'); q.fillStyle = gr; q.beginPath(); q.moveTo(0, 4); q.lineTo(42, 1); q.arc(44, 4, 3, -1.5, 1.5); q.lineTo(0, 4); q.fill(); return k; })());
      const star = c0 => STAR[c0] || (STAR[c0] = (() => { const [k, q] = mk(32, 32), v = RGB[c0]; q.translate(16, 16); for (const [r, w, a] of [[15, 3.6, .55], [13, 2, 1]]) { q.fillStyle = `rgba(${a === 1 ? '255,255,255' : v},${a})`; q.beginPath(); for (let i = 0; i < 8; i++) { const an = i * Math.PI / 4, rr = i % 2 ? w : r; q.lineTo(Math.cos(an) * rr, Math.sin(an) * rr); } q.fill(); } return k; })());
      /* 돌아가는 빛살(한 장으로 구움, 바깥은 부드럽게 사라짐) */
      const rayCv = c0 => RAY[c0] || (RAY[c0] = (() => { const [k, q] = mk(512, 512, 1), v = RGB[c0], gr = q.createRadialGradient(256, 256, 0, 256, 256, 256); gr.addColorStop(0, `rgba(${v},.75)`); gr.addColorStop(.5, `rgba(${v},.28)`); gr.addColorStop(1, `rgba(${v},0)`); q.fillStyle = gr; q.translate(256, 256); for (let i = 0; i < 12; i++) { q.save(); q.rotate(i * Math.PI / 6); q.translate(-256, -256); q.beginPath(); q.moveTo(256, 256); q.lineTo(512, 226); q.lineTo(512, 286); q.fill(); q.restore(); } return k; })());
      /* 가장자리 빛 테(색마다 한 장) */
      const edgeCv = v => EDGE[v] || (EDGE[v] = (() => { const [k, q] = mk(284, 183, 1), gr = q.createRadialGradient(142, 92, 74, 142, 92, 172); gr.addColorStop(0, `rgba(${v},0)`); gr.addColorStop(1, `rgba(${v},1)`); q.fillStyle = gr; q.fillRect(0, 0, 284, 183); return k; })());
      const P = [], RI = [], GL = [], PO = [], pick1 = a => Array.isArray(a) ? a[Math.floor(Math.random() * a.length)] : a, F = (q, px) => { q.font = `900 ${px}px 'Galmuri11','Galmuri Display',sans-serif`; };
      const CONF = ['#ffd36b', '#8affa0', '#9ad0ff', '#ff9ab0', '#fff', '#c9a2ff'], LEAF = ['#8fd46a', '#6cc05a', '#cfe88a'];
      const put = o => { if (P.length < 420) P.push(Object.assign({ t: 0, vx: 0, vy: 0, g: 0, drag: 0, r: 0, vr: 0, s: 3, life: .7, k: 'dot', a: 1 }, o)); };
      /* 뿌리기: 부채꼴(ang ± spread) */
      const burst = (x, y, n, o) => { o = o || {}; const sp = o.sp || 160, wide = o.spread == null ? Math.PI : o.spread; for (let i = 0; i < n; i++) { const a = (o.ang || 0) + (Math.random() * 2 - 1) * wide, v = sp * (.35 + Math.random() * .8); put({ k: o.k || 'streak', c: pick1(o.c || 'gold'), x: x + (Math.random() - .5) * (o.w || 0), y: y + (Math.random() - .5) * (o.h || 0), vx: Math.cos(a) * v, vy: Math.sin(a) * v - (o.lift || 0), g: o.g == null ? 260 : o.g, drag: o.drag == null ? 1.6 : o.drag, s: (o.s || 3) * (.7 + Math.random() * .6), life: (o.life || .6) * (.7 + Math.random() * .5), r: Math.random() * 6.28, vr: (Math.random() - .5) * 10, a: o.a || 1 }); } };
      const ring = (x, y, r, c0, w, life) => RI.push({ x, y, r, c: RGB[c0] || c0, w: w || 6, t: 0, life: life || .5 });
      const flare = (x, y, r, c0, life, a) => GL.push({ x, y, r, c: c0, t: 0, life: life || .4, a: a || 1 });
      const pop = (s, x, y, c0, px, o) => PO.push(Object.assign({ s, x, y, c: c0 || '#fff', px: px || 22, t: 0, life: 1, rise: 34 }, o));
      const confetti = (x, y, n, w, up) => { for (let i = 0; i < n; i++) put({ k: 'conf', c: CONF[i % 6], x: x + (Math.random() - .5) * (w || 300), y: y + (Math.random() - .5) * 90, vx: (Math.random() - .5) * 380, vy: -(up == null ? 170 : up) - Math.random() * 220, g: 330, drag: .9, life: 2 + Math.random() * .6, r: Math.random() * 6, vr: (Math.random() - .5) * 13, s: 4 + Math.random() * 3 }); };
      const firework = (x, y, c0) => { flare(x, y, 90, c0, .45); ring(x, y, 74, c0, 5, .5); burst(x, y, 26, { c: [c0, 'white'], sp: 210, g: 130, life: .9, drag: 1.9 }); burst(x, y, 8, { k: 'star', c: c0, sp: 120, g: 60, life: .9, s: 9 }); };
      const step = dt => { const go = (A, f) => { for (let i = A.length - 1; i >= 0; i--) { const p = A[i]; p.t += dt; if (p.t >= p.life) A.splice(i, 1); else if (f) f(p); } };
        go(P, p => { const k = Math.max(0, 1 - p.drag * dt); p.vx *= k; p.vy = p.vy * k + p.g * dt; p.x += (p.vx + (p.sway ? Math.sin(p.t * 4 + p.r) * p.sway : 0)) * dt; p.y += p.vy * dt; if (p.k !== 'streak') p.r += p.vr * dt; }); go(RI); go(GL); go(PO); };
      const drawP = (g, p) => { const u = p.t / p.life, a = Math.min(1, (1 - u) * 1.8) * p.a; g.globalAlpha = a;
        if (p.k === 'streak') { const v = Math.hypot(p.vx, p.vy), l = Math.min(44, 8 + v * .11); g.save(); g.translate(p.x, p.y); g.rotate(Math.atan2(p.vy, p.vx)); g.drawImage(streak(p.c), -l, -p.s * .8, l, p.s * 1.6); g.restore(); }
        else if (p.k === 'glow') { const s = p.s * (1 - u * .5); g.drawImage(glow(p.c), p.x - s, p.y - s, s * 2, s * 2); }
        else if (p.k === 'star') { const s = p.s * (.6 + .4 * Math.sin(p.t * 14 + p.r)); g.drawImage(star(p.c), p.x - s, p.y - s, s * 2, s * 2); }
        else if (p.k === 'smoke') { const s = p.s * (1 + u * 1.8); g.globalAlpha = a * .8; g.drawImage(puff(p.c), p.x - s * 1.3, p.y - s * 1.3, s * 2.6, s * 2.6); }
        else if (p.k === 'ink') { g.fillStyle = p.c; g.beginPath(); g.ellipse(p.x, p.y, p.s * 1.25, p.s * .8, Math.atan2(p.vy, p.vx), 0, 6.29); g.fill(); }
        else if (p.k === 'snow') { g.strokeStyle = '#eaf8ff'; g.lineWidth = Math.max(1, p.s * .2); const s = p.s, ca = Math.cos(p.r), sa = Math.sin(p.r); g.beginPath(); for (let i = 0; i < 3; i++) { const an = p.r + i * Math.PI / 3, X = Math.cos(an) * s, Y = Math.sin(an) * s; g.moveTo(p.x - X, p.y - Y); g.lineTo(p.x + X, p.y + Y); } g.stroke(); }
        else { g.save(); g.translate(p.x, p.y); g.rotate(p.r); const fl = p.k === 'chip' || p.k === 'shard' ? 1 : .25 + .75 * Math.abs(Math.cos(p.t * 6 + p.s)); g.scale(1, fl); g.fillStyle = p.c;
          if (p.k === 'conf') g.fillRect(-p.s, -p.s * .6, p.s * 2, p.s * 1.2); else if (p.k === 'paper') { g.fillRect(-p.s, -p.s * 1.25, p.s * 2, p.s * 2.5); g.fillStyle = '#a9b0be'; for (let i = 0; i < 3; i++) g.fillRect(-p.s * .65, -p.s * .8 + i * p.s * .55, p.s * (i === 2 ? .7 : 1.3), Math.max(1, p.s * .14)); }
          else if (p.k === 'leaf') { g.beginPath(); g.moveTo(-p.s, 0); g.quadraticCurveTo(0, -p.s * .8, p.s, 0); g.quadraticCurveTo(0, p.s * .8, -p.s, 0); g.fill(); }
          else if (p.k === 'shard') { g.beginPath(); g.moveTo(-p.s, p.s * .5); g.lineTo(0, -p.s * 1.3); g.lineTo(p.s * .8, p.s * .7); g.fill(); g.fillStyle = 'rgba(255,255,255,.55)'; g.beginPath(); g.moveTo(-p.s, p.s * .5); g.lineTo(0, -p.s * 1.3); g.lineTo(-p.s * .1, p.s * .5); g.fill(); }
          else g.fillRect(-p.s, -p.s * .5, p.s * 2, p.s); g.restore(); } g.globalAlpha = 1; };
      const LIT = { streak: 1, glow: 1, star: 1 };
      /* 그리기: 빛은 더하기 합성, 나머지는 보통 합성 */
      const draw = g => { g.save(); g.lineCap = 'round'; for (const p of P) if (!LIT[p.k]) drawP(g, p);
        g.globalCompositeOperation = 'lighter'; for (const p of GL) { const u = p.t / p.life, s = p.r * (.6 + .5 * u); g.globalAlpha = (1 - u) * (1 - u) * p.a; g.drawImage(glow(p.c), p.x - s, p.y - s, s * 2, s * 2); } g.globalAlpha = 1; for (const p of P) if (LIT[p.k]) drawP(g, p); g.globalCompositeOperation = 'source-over';
        for (const p of RI) { const u = p.t / p.life, e = 1 - (1 - u) * (1 - u); g.strokeStyle = `rgba(${p.c},${(1 - u).toFixed(3)})`; g.lineWidth = Math.max(.6, p.w * (1 - u)); g.beginPath(); g.arc(p.x, p.y, p.r * (.25 + .75 * e), 0, 6.29); g.stroke(); } g.restore(); };
      const label = (g, s, x, y, px, col, lw) => { F(g, px); g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = lw || px * .26; g.strokeStyle = 'rgba(20,16,20,.94)'; g.strokeText(s, x, y); g.fillStyle = col; g.fillText(s, x, y); };
      const drawPop = g => { for (const p of PO) { const k = Math.min(1, p.t / .14), z = k < 1 ? .5 + .7 * k : 1 + .2 * Math.max(0, 1 - (p.t - .14) / .12); g.save(); g.globalAlpha = Math.min(1, (p.life - p.t) * 4); g.translate(p.x, p.y - p.t * p.rise); g.scale(z, z); label(g, p.s, 0, 0, p.px, p.c); g.restore(); } };
      const rays = (g, x, y, r, c0, a, rot) => { g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = a; g.translate(x, y); g.rotate(rot); g.drawImage(rayCv(c0), -r, -r, r * 2, r * 2); g.restore(); };
      const edge = (g, v, a, W, H) => { if (a <= .01) return; g.globalAlpha = Math.min(1, a); g.drawImage(edgeCv(v), 0, 0, W || 852, H || 548); g.globalAlpha = 1; };
      const spr = (g, kind, c0, x, y, s, a) => { g.globalAlpha = a == null ? 1 : a; g.drawImage(kind === 'star' ? star(c0) : glow(c0), x - s, y - s, s * 2, s * 2); g.globalAlpha = 1; };
      return { P, mk, put, burst, ring, flare, pop, confetti, firework, step, draw, drawPop, rays, edge, spr, label, streak, LEAF, CONF, RGB, clear: () => { P.length = RI.length = GL.length = PO.length = 0; } };
    })();
    /* ---- 여기까지 효과 층 ---- */
    /* ==== v12.4 효과: 힘 모으는 빛 · 충격파 · 바퀴 불꽃과 자국 · 원까지 거리 · 부딪힘 조각 · 마지막 기회 · 구경하는 직원 · 지부장 창 · 끝 장면 카드 ====
       금색 구간 · 목표 책상은 원래 화면에 보이는 정보이고, 여기서 새로 알려 주는 정답은 없음. 바닥 고리와 바퀴 자국은 3D, 나머지는 852×548 좌표의 캔버스. */
    const PR = Math.min(2, Math.max(1, R.getPixelRatio())), ABS = 'position:absolute;left:0;top:0;width:100%;height:100%;pointer-events:none;';
    const fcv = h('canvas', { class: 'cux-cv', width: Math.round(852 * PR), height: Math.round(548 * PR), style: ABS + 'z-index:7' }), fg = fcv.getContext('2d'); fg.scale(PR, PR); fg.imageSmoothingQuality = 'low'; root.append(fcv);
    const cssEl = h('style', { id: 'cux-css' }, `.work.low:has(.cux-cv){animation:none;box-shadow:0 0 0 5px rgba(255,90,60,.55)}.work.low:has(.cux-cv) #lowfx{animation:none;opacity:.55}.work.low:has(.cux-fin){box-shadow:none}.work.low:has(.cux-fin) #lowfx{display:none}
.cu-root .cu-info{min-width:0;padding:5px 11px 6px;font-size:11.5px;line-height:1.35}.cu-root .cu-info .cu-tg{font-size:15.5px;line-height:1.25}.cu-root .cu-gl .cu-st{color:#9fe8ff}
.cu-root .cu-pw small{font-size:11px}.cu-root .cu-toast{top:36px;padding:6px 18px;font-size:19px}
.cu-root .cu-gauge{transition:none}.cux-pin{position:absolute;top:-19px;width:16px;height:14px;margin-left:-8px;border-radius:5px;background:#fff;color:#16203a;font:900 11px/14px "IBM Plex Sans KR",sans-serif;text-align:center;text-decoration:none;opacity:.92}.cux-pin::after{content:"";position:absolute;left:5px;top:13px;border:3px solid transparent;border-top:5px solid #fff;border-bottom:0}
.cux-boss{position:absolute;left:12px;top:52px;z-index:5;width:62px;border:2px solid #F2BB66;border-radius:7px;overflow:hidden;background:#dfe6f4;box-shadow:0 4px 0 rgba(0,0,0,.25)}.cux-boss img{display:block;width:62px;height:62px}.cux-boss b{display:block;padding:1px 0 2px;background:#16203a;color:#F2BB66;font-size:11.5px;line-height:1.3;text-align:center}
.cux-bb{position:absolute;left:88px;top:60px;z-index:5;padding:5px 9px 6px;border:2px solid #16203a;border-radius:9px;background:#fffdf6;color:#16203a;font-size:12px;font-weight:800;line-height:1.35;white-space:pre;opacity:0;transform:translateX(-6px);transition:opacity .15s,transform .15s;pointer-events:none}.cux-bb.on{opacity:1;transform:none}.cux-bb::before{content:"";position:absolute;left:-8px;top:11px;border:5px solid transparent;border-right:7px solid #fffdf6;border-left:0}
.cu-tries.cux-last{border-color:#ff6a50;background:rgba(90,16,20,.94)}.cu-tries.cux-last b,.cu-tries.cux-last i{color:#ffb8a8}.cu-tries.cux-last i:not(.off){background:#ff6a50;box-shadow:0 0 7px rgba(255,106,80,.9)}`);
    { const o = document.getElementById('cux-css'); if (o) o.remove(); } document.head.append(cssEl);
    const FS = { t: 0, end: -1, won: false, kind: '', log: [], bub: [], tr: [], wv: [], hz: [], pops: [], last: performance.now(), next: 0, cz: 0, lk: 1, fly: 0, beat: 0, dz: 0, amb: [], g: null, card: null, dim: 0, from: null, spark: 0, gt: 0 };
    const rA = (a, b) => a + Math.random() * (b - a), any = a => a[Math.floor(Math.random() * a.length)], N_ = n => Math.max(1, Math.round(n * (RM ? .4 : 1)));
    const KF = px => `900 ${px}px "IBM Plex Sans KR","Malgun Gothic",sans-serif`, KT = (q, s, x, y, px, col, al) => { q.font = KF(px); q.textAlign = al || 'left'; q.textBaseline = 'middle'; q.fillStyle = col; q.fillText(s, x, y); };
    const RRc = (q, x, y, w, hh, r) => { q.beginPath(); q.roundRect(x, y, w, hh, r); }, BX_ = (q, x, y, w, hh, col) => { q.fillStyle = col; q.fillRect(x, y, w, hh); }, LG = (q, y0, y1, ...cs) => { const gr = q.createLinearGradient(0, y0, 0, y1); cs.forEach((v, i) => gr.addColorStop(i / (cs.length - 1), v)); return gr; };
    const slide = u => 1 - Math.pow(1 - Math.max(0, Math.min(1, u)), 3), clip01 = v => Math.max(0, Math.min(1, v));
    /* 글자는 한 번 구워서 붙임 */
    const TXC = {}, TXT = (s, px, col, bg) => { const key = s + px + col + (bg || ''); if (TXC[key]) return TXC[key]; const [cn, q] = FXL.mk(4, 4, 1), z = PR * 1.2; q.font = KF(px); const w = Math.ceil(q.measureText(s).width + px * (bg ? 1.7 : .7)), hh = Math.ceil(px * 1.8); cn.width = Math.ceil(w * z); cn.height = Math.ceil(hh * z); q.setTransform(z, 0, 0, z, 0, 0); if (bg) { RRc(q, 1.5, 1.5, w - 3, hh - 3, hh * .36); q.fillStyle = bg; q.fill(); q.lineWidth = 2; q.strokeStyle = col; q.stroke(); KT(q, s, w / 2, hh / 2 + .5, px, col, 'center'); } else { q.font = KF(px); q.textAlign = 'center'; q.textBaseline = 'middle'; q.lineJoin = 'round'; q.lineWidth = px * .3; q.strokeStyle = 'rgba(20,18,30,.95)'; q.strokeText(s, w / 2, hh / 2); q.fillStyle = col; q.fillText(s, w / 2, hh / 2); } return TXC[key] = { cn, w, h: hh }; }, TXD = (g, o, x, y) => g.drawImage(o.cn, x - o.w / 2, y - o.h / 2, o.w, o.h);
    const popT = (s, x, y, col, px, o) => FS.pops.push(Object.assign({ o: TXT(s, px, col), x: Math.max(60, Math.min(792, x)), y: Math.max(70, y), t: 0, life: 1, rise: 30 }, o));
    /* 먼지: 가장자리까지 같은 색으로 옅어짐 */
    const HZ = {}, haze = v => HZ[v] || (HZ[v] = (() => { const [cn, q] = FXL.mk(40, 40); for (const [x, y, r, a] of [[20, 20, 20, .5], [14, 16, 11, .4], [26, 15, 11, .4], [23, 26, 11, .4]]) { const gr = q.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, `rgba(${v},${a})`); gr.addColorStop(1, `rgba(${v},0)`); q.fillStyle = gr; q.fillRect(x - r, y - r, r * 2, r * 2); } return cn; })());
    const smoke = (x, y, n, o) => { for (let i = 0; i < N_(n) && FS.hz.length < 80; i++) FS.hz.push(Object.assign({ c: haze(DUST), t: 0, x: x + rA(-16, 16), y: y + rA(-5, 5), vx: rA(-46, 46), vy: rA(-26, -6), s: rA(7, 12), life: rA(.5, .95), a: .6 }, o)); };
    const DUST = { A: '172,160,142', B: '206,214,230', C: '158,164,140', D: '186,154,116', E: '160,158,174', F: '240,206,180', G: '184,168,136', H: '150,162,184', I: '178,164,138', J: '170,178,220' }[MAP.id];
    /* 빛줄기: 밝은 바닥에서도 보이게 보통 합성으로 그리는 줄(공통 층의 빛은 더하기 합성이라 밝은 방에서 사라짐) */
    const DARKF = MAP.id === 'J' || MAP.id === 'B' || MAP.id === 'F', PALE = DARKF ? 'ice' : 'navy'; FXL.RGB.navy = '58,104,206';
    const LN = [], lnp = o => { if (LN.length < 110) LN.push(Object.assign({ t: 0, vx: 0, vy: 0, g: 0, drag: 1.4, s: 3, l: 0, life: .4, a: 1, c: 'gold' }, o)); };
    const brst = (x, y, n, o) => { for (let i = 0; i < N_(n); i++) { const a = (o.ang || 0) + (Math.random() * 2 - 1) * (o.spread == null ? Math.PI : o.spread), v = o.sp * rA(.35, 1.15); lnp({ x: x + rA(-4, 4), y: y + rA(-3, 3), vx: Math.cos(a) * v, vy: Math.sin(a) * v - (o.lift || 0), g: o.g || 0, s: (o.s || 3) * rA(.7, 1.3), life: (o.life || .5) * rA(.7, 1.2), c: any([].concat(o.c)) }); } };
    const lnDraw = (g, dt) => { for (let i = LN.length - 1; i >= 0; i--) { const p = LN[i]; p.t += dt; if (p.t >= p.life) { LN.splice(i, 1); continue; } const u = p.t / p.life, k1 = Math.max(0, 1 - p.drag * dt); p.vx *= k1; p.vy = p.vy * k1 + p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; const v = Math.hypot(p.vx, p.vy), l = p.l || Math.min(64, 10 + v * .15); g.save(); g.globalAlpha = Math.min(1, (1 - u) * 2) * p.a; g.translate(p.x, p.y); g.rotate(Math.atan2(p.vy, p.vx)); g.drawImage(FXL.streak(p.c), -l, -p.s, l, p.s * 2); g.restore(); } g.globalAlpha = 1; };
    const pv = new T.Vector3(), pj = (x, y, z) => { pv.set(x, y, z).project(cam); return [(pv.x + 1) * 426, (1 - pv.y) * 274]; }, chairP = y => pj(CHR.g.position.x, y == null ? .1 : y, CHR.g.position.z);
    cam.position.copy(CAM0); cam.lookAt(LOOK0); cam.updateMatrixWorld(true);

    /* ---------- 벽의 회사 이름: 밝은 벽에서도 읽히게 남색 판 위에 ---------- */
    scene.traverse(o => { const im = o.isMesh && o.material.map && o.material.map.image; if (!im || im.width !== 512 || im.height !== 128 || !o.material.transparent) return; const cn = document.createElement('canvas'); cn.width = 512; cn.height = 128; const q = cn.getContext('2d'); RRc(q, 4, 6, 440, 116, 22); q.fillStyle = '#1d2a4a'; q.fill(); q.lineWidth = 6; q.strokeStyle = '#F2BB66'; q.stroke(); q.fillStyle = '#F2BB66'; q.beginPath(); q.arc(66, 64, 38, 0, 7); q.fill(); KT(q, '지', 66, 67, 46, '#1d2a4a', 'center'); KT(q, '지력상사', 122, 67, 66, '#ffffff'); const tx = new T.CanvasTexture(cn); tx.encoding = T.sRGBEncoding; tx.anisotropy = 8; o.material.map = tx; o.material.needsUpdate = true; });

    if (MAP.id === 'C') scene.traverse(o => { if (!o.isMesh || !o.material.map) return; const g = o.geometry; g.boundingBox || g.computeBoundingBox(); const b = g.boundingBox; if (Math.abs((b.min.x + b.max.x) / 2 + 3.4) < .1 && Math.abs((b.min.y + b.max.y) / 2 - 4.4) < .1 && b.max.z - b.min.z < .1) o.position.y -= .85; });   /* 벽시계와 겹치던 포스터를 아래로 */

    /* ---------- 바닥 고리 · 바퀴 자국 · 멈춘 자리 번호(3D) ---------- */
    const wvGeo = new T.RingGeometry(.84, 1, 56), wave = (x, z, r, col, life, delay, op) => { if (FS.wv.length > 14) return; const m = flat(wvGeo, col, 0, .036); if (DARKF) m.material.blending = T.AdditiveBlending; m.position.set(x, .036, z); m.scale.setScalar(.01); FS.wv.push({ m, r, life: Math.abs(life || .5), t: -(delay || 0), op: op || .95, inw: life < 0 }); };
    const trackT = (() => { const cn = document.createElement('canvas'); cn.width = 64; cn.height = 32; const q = cn.getContext('2d'); for (const [x, a] of [[8, .8], [20, .45], [31, .55], [43, .45], [55, .8]]) { q.fillStyle = `rgba(255,255,255,${a})`; q.fillRect(x - 1.5, 0, 3, 32); } return new T.CanvasTexture(cn); })();
    const trackGeo = (() => { const g = new T.PlaneGeometry(1.3, 1); g.rotateX(-Math.PI / 2); g.translate(0, 0, -.5); return g; })();
    const track = d => { const m = new T.Mesh(trackGeo, new T.MeshBasicMaterial({ map: trackT, color: DARKF ? 0xd8e2ff : 0x2a2a34, transparent: true, opacity: .42, depthWrite: false, toneMapped: false })); m.position.set(D.START.x, .033, D.START.z); m.rotation.y = Math.atan2(-LANES[d].ux, -LANES[d].uz); m.scale.z = .01; m.renderOrder = 2; scene.add(m); FS.tr.forEach(q => { q.material.opacity = .16; }); FS.tr.push(m); return m; };
    const stopMark = (n, x, z) => { const cn = document.createElement('canvas'); cn.width = cn.height = 128; const q = cn.getContext('2d'); q.lineWidth = 8; q.strokeStyle = '#16203a'; q.fillStyle = 'rgba(255,255,255,.95)'; q.beginPath(); q.arc(64, 64, 54, 0, 7); q.fill(); q.stroke(); KT(q, String(n), 64, 69, 78, '#16203a', 'center'); const tx = new T.CanvasTexture(cn); tx.anisotropy = 8; const m = flat(new T.CircleGeometry(.46, 40), 0xffffff, .72, .034); m.material.map = tx; m.material.needsUpdate = true; m.position.set(x, .034, z); };
    const aura = K3.glow(0x6ea8ff, 3, 0); aura.position.set(D.START.x, .35, D.START.z); scene.add(aura);

    /* ---------- 구경하는 직원(전신 그림 그대로 · 3D 바닥 위의 판): 의자 길 · 목표 원 · 장애물 · 다른 표시와 화면에서 겹치지 않는 자리만 ---------- */
    const HW = 2.75, ppu = (x, y, z) => { pv.set(x, y, z).applyMatrix4(cam.matrixWorldInverse); return 274 / Math.tan(cam.fov * Math.PI / 360) / -pv.z; }, over = (a, b) => a[0] < b[2] && a[2] > b[0] && a[1] < b[3] && a[3] > b[1];
    const NOGO = (() => { const o = [[0, 0, 236, 152], [676, 0, 852, 62]]; LANES.forEach((L, i) => { for (let s = 0; s <= L.D + 1.2; s += .8) { const p = D.at(L, s), [x, y] = pj(p.x, 0, p.z), u = ppu(p.x, 0, p.z); o.push([x - u * .85, y - u * 1.9, x + u * .85, y + 8]); } const q = D.target(MAP, i), [x, y] = pj(q.x, 0, q.z); o.push([x - 62, y - 30, x + 62, y + 30]); const d = MAP.desks[i], [a, b] = pj(d[0] - d[2] / 2, 0, d[1]), [a2] = pj(d[0] + d[2] / 2, 0, d[1]); o.push([a - 6, b - 100, a2 + 6, b + 4]); });
      const px = MAP.W / 2 - .95; for (const [x, z] of { A: [[px + .1, -5.9], [-px - .1, -5.9]], B: [[px, 1.2], [-px, 3.4]], E: [[px, 1]], F: [[px - .1, 1.4]], G: [[px, 3.4]], J: [[px, 1.2], [-px, 1.2], [-px, -1.4]] }[MAP.id] || []) { const [a, b] = pj(x, 0, z), u = ppu(x, 0, z); o.push([a - u, b - u * 2.5, a + u, b + 6]); }   /* 큰 화분 */
      OBS.forEach(q => { const b = D.boxOf(q), hh = D.OBST[q.type].h, X = [], Y = []; for (const x of [b.x0, b.x1]) for (const z of [b.z0, b.z1]) for (const y of [0, hh]) { const [u, v] = pj(x, y, z); X.push(u); Y.push(v); } o.push([Math.min(...X) - 3, Math.min(...Y) - 3, Math.max(...X) + 3, Math.max(...Y) + 3]); }); return o; })();
    const RINGS = [0, 1, 2].map(i => { const q = D.target(MAP, i), [x, y] = pj(q.x, 0, q.z), d = MAP.desks[i], [, b] = pj(d[0], 0, d[1]); return [x - 58, b - 84, x + 58, y + 24]; });
    const SPOT = (() => { const L = []; for (let x = -MAP.W / 2 + 1.9; x <= MAP.W / 2 - 1.9; x += .42) for (let z = -2.6; z <= 4.9; z += .4) { const [px, py] = pj(x, 0, z), hh = HW * ppu(x, 0, z), r = [px - hh * .27, py - hh, px + hh * .27, py + 5]; if (r[0] < 26 || r[2] > 826 || r[3] > 456) continue; if (MAP.id === 'F' && x < -8.3) continue; const f = { x0: x - .7, x1: x + .7, z0: z - .6, z1: z + .6 }; if (OBS.some(q => { const b = D.boxOf(q); return b.x0 < f.x1 && b.x1 > f.x0 && b.z0 < f.z1 && b.z1 > f.z0; })) continue; if (NOGO.some(q => over(r, q))) continue; L.push({ x, z, r, px, py, hh }); }
      /* 의자를 따라가거나 성공 때 다가가는 카메라에서도 화면 밖으로 잘리지 않는 자리 */
      for (const X of [-1, 1]) { const cx = X * MAP.desks[2][0] * .12; cam.position.set(CAM0.x + cx, CAM0.y - .9, CAM0.z - 1.9); cam.lookAt(LOOK0.x + cx * .6, LOOK0.y, LOOK0.z); cam.updateMatrixWorld(true); for (const q of L) { const [px, py] = pj(q.x, 0, q.z), w = HW * ppu(q.x, 0, q.z) * .27; if (px - w < 4 || px + w > 848 || py > 520) q.cut = 1; } }
      cam.position.copy(CAM0); cam.lookAt(LOOK0); cam.updateMatrixWorld(true); return L; })();
    const NAME = ['02', '03', '04', '05', '06', '07', '08', '09', '10'], WHO = (TST && TST.staff ? [TST.staff].flat() : []).concat(shuffle(NAME.slice())).filter((v, i, a) => a.indexOf(v) === i).slice(0, 3), folk = [];
    const TINT = { dusk: 0xfff6ea, purple: 0xf4e6ff, night: 0xb9c2e8, cloudy: 0xf4f6fa, bright: 0xffffff }[LIGHT];
    { const side = shuffle([-1, 1]); [side[0], side[1], any([-1, 1])].forEach((sd, i) => { const free = SPOT.filter(p => folk.every(q => Math.abs(q.px - p.px) > 92 || Math.abs(q.py - p.py) > 150)), A1 = free.filter(p => p.x * sd > 0 && !p.cut), L = A1.length ? A1 : i < 2 ? free : []; if (!L.length) return; const p = any(L), o = { id: WHO[i], x: p.x, z: p.z, px: p.px, py: p.py, hh: p.hh, j: 0, jv: 0, s: null, w: 40 }; folk.push(o); const sh = K3.ao(1.5, .9, .55); sh.position.set(p.x, .016, p.z + .06); scene.add(sh);
        staffParts(o.id, Math.round(p.hh * PR), q => { const L0 = Math.min(q.u.x, q.l.x, q.r.x), w = Math.max(q.u.x + q.u.c.width, q.l.x + q.l.c.width, q.r.x + q.r.c.width) - L0, cn = document.createElement('canvas'); cn.width = w; cn.height = q.h + 2; const g = cn.getContext('2d'); for (const n of ['l', 'r', 'u']) g.drawImage(q[n].c, q[n].x - L0, q.h + q[n].y); const tx = new T.CanvasTexture(cn); tx.encoding = T.sRGBEncoding; tx.generateMipmaps = false; tx.minFilter = tx.magFilter = T.LinearFilter; const m = new T.Sprite(new T.SpriteMaterial({ map: tx, color: lin(TINT), transparent: true, alphaTest: .35, toneMapped: false, fog: false })), u = ppu(p.x, 0, p.z) * PR; m.center.set(-L0 / w, 0); m.scale.set(w / u, cn.height / u, 1); m.position.set(p.x, .02, p.z); m.renderOrder = 4; scene.add(m); o.s = m; o.w = w / PR; }); }); }
    const talk = (i, s, life) => { const o = folk[i]; if (!o || FS.end >= 0) return; const [cn, q] = FXL.mk(4, 4, PR); q.font = KF(12.5); const w = Math.ceil(q.measureText(s).width) + 20; cn.width = w * PR; cn.height = 34 * PR; q.scale(PR, PR); const L0 = o.px < 426, top0 = o.py - o.hh - 34, hit = X => RINGS.concat([[0, 0, 80, 140], [660, 0, 852, 64]]).some(q => over([X, top0, X + w, top0 + 34], q)); let X0 = Math.max(4, Math.min(848 - w, o.px - w * (L0 ? .66 : .34))); { const X1 = X0; for (let n = 1; n < 80 && hit(X0); n++) X0 = X1 + (n % 2 ? 1 : -1) * (L0 ? -1 : 1) * Math.ceil(n / 2) * 3; } X0 = Math.max(4, Math.min(848 - w, X0)); if (hit(X0) || o.px - X0 < 10 || X0 + w - o.px < 10) return; const tx = Math.max(16, Math.min(w - 16, o.px - X0)); q.fillStyle = '#fffdf6'; q.strokeStyle = '#16203a'; q.lineWidth = 2; RRc(q, 1.5, 1.5, w - 3, 23, 9); q.fill(); q.stroke(); q.beginPath(); q.moveTo(tx - 6, 23.5); q.lineTo(tx, 32); q.lineTo(tx + 6, 23.5); q.fill(); q.beginPath(); q.moveTo(tx - 6, 24.5); q.lineTo(tx, 32); q.lineTo(tx + 6, 24.5); q.stroke(); KT(q, s, w / 2, 13.5, 12.5, '#16203a', 'center'); FS.bub = FS.bub.filter(b => b.i !== i).slice(-1); FS.bub.push({ i, cn, w, tx, t: 0, life: life || 1.5 }); };
    const hop = (i, v) => { const o = folk[i]; if (o && o.j <= 0 && !RM) o.jv = v || 3; };

    /* ---------- 지부장 창(네모 · 상반신) ---------- */
    const bossIm = h('img', { alt: '', src: BOSS_FACE.idle }), bossEl = h('div', { class: 'cux-boss' }, bossIm, h('b', null, '지부장')), bossB = h('div', { class: 'cux-bb' }); root.append(bossEl, bossB);
    const bossI = {}; for (const f of ['angry', 'shock', 'smug']) { bossI[f] = new Image(); bossI[f].src = BOSS_FACE[f] || BOSS_FACE.idle; }
    let bossT = 0; const bossSay = (f, s, life) => { bossIm.src = BOSS_FACE[f] || BOSS_FACE.idle; bossB.textContent = s; bossB.classList.add('on'); bossT = life || 1.6; };
    c.cleanup(() => { FXL.clear(); LN.length = 0; cssEl.remove(); bossEl.remove(); bossB.remove(); });

    /* ---------- 조작 순간 효과 ---------- */
    const COL = { blue: 0x6ea8ff, gold: 0xffd36b, orange: 0xff9a46, red: 0xff5640 }, lvOf = p => p < Z.lo ? 'blue' : p <= Z.hi ? 'gold' : p <= Z.red ? 'orange' : 'red';
    const gxy = v => { if (!FS.g) { const a = root.getBoundingClientRect(), b = gauge.getBoundingClientRect(), z = 852 / (a.width || 852); FS.g = [(b.left - a.left) * z, (b.top - a.top + b.height / 2) * z, b.width * z]; } return [FS.g[0] + clip01(v) * FS.g[2], FS.g[1]]; };
    const fxDir = i => { const L = LANES[i], b = dirBtns[i], a = root.getBoundingClientRect(), r = b.getBoundingClientRect(), z = 852 / (a.width || 852), [x, y] = [(r.left - a.left + r.width / 2) * z, (r.top - a.top) * z + 3]; brst(x, y, 10, { c: ['gold', 'white'], ang: -1.57, spread: .9, sp: 150, life: .4, g: 240, s: 2.4 }); wave(D.START.x, D.START.z, 1.7, 0x8fe6ff, .4);
      for (let k = 0; k < 6; k++) { const p = D.at(L, 1.4 + k * (L.D - 2.6) / 6); wave(p.x, p.z, .5, 0x8fe6ff, .36, .04 + k * .04); } };
    const fxCharge = () => { wave(D.START.x, D.START.z, 1.7, 0x9fc4ff, .45); const [x, y] = chairP(1); FXL.flare(x, y, 90, 'blue', .3, .6); buzz(10, .2); };
    const fxZone = () => { const [x, y] = gxy(pwr); FXL.flare(x, y, 60, 'gold', .3, .9); FXL.burst(x, y - 10, N_(12), { k: 'star', c: ['gold', 'white'], ang: -1.57, spread: 1.1, sp: 150, life: .5, g: 160, s: 6 }); wave(D.START.x, D.START.z, 2, 0xffd36b, .45); };
    const fxHot = () => { const [x, y] = gxy(pwr); brst(x, y - 8, 16, { c: ['orange', 'red'], ang: -1.57, spread: 1, sp: 210, life: .45, g: 300, s: 3 }); tone(196, .1, 'sawtooth', .025); };
    const fxRelease = () => { const [x, y] = chairP(.15), lv = lvOf(pwr), L = LANES[dir], [x2, y2] = pj(CHR.g.position.x + L.ux, .15, CHR.g.position.z + L.uz), a = Math.atan2(y - y2, x - x2), P1 = .45 + pwr;
      wave(D.START.x, D.START.z, 2.6 * P1, COL[lv], .5); wave(D.START.x, D.START.z, 1.7 * P1, 0xffffff, .4, .07); wave(D.START.x, D.START.z, 3.6 * P1, COL[lv], .6, .12, .5); FXL.flare(x, y - 20, 120 * P1, lv, .3); brst(x, y, 34 * P1, { c: ['orange', 'gold', lv, PALE], ang: a, spread: .95, sp: 430 * P1, life: .5, g: 160, s: 3.6 }); brst(x, y, 12, { c: ['gold', 'orange'], sp: 260, life: .4, g: 0, s: 3 }); for (let i = 0; i < N_(30 * P1); i++) { const e = rA(0, 6.28), q = rA(16, 60) * P1; smoke(x + Math.cos(e) * q, y + 6 + Math.sin(e) * q * .42, 1, { vx: Math.cos(e) * rA(40, 130) * P1, vy: Math.sin(e) * 34 - rA(6, 22), s: rA(6, 12), a: .42 }); } if (!RM) camShake = Math.max(camShake, .05 + pwr * .09); { const [gx, gy] = gxy(pwr); FXL.ring(gx, gy, 38, 'white', 5, .35); } buzz(22, .4);
      { const up = FS.log.filter(q => Math.abs(q.pw - pwr) < .04).length; gauge.append(h('u', { class: 'cux-pin', style: `left:${(pwr * 100).toFixed(1)}%;top:${-19 - up * 15}px` }, String(FS.log.length + 1))); } track(dir); lossDot(); FS.bub.length = 0; if (folk.length) talk(Math.floor(Math.random() * folk.length), any(['굴러간다~!', '오오오!', '간다, 간다!']), 1); };
    /* 남은 기회 점이 깨짐 */
    const lossDot = () => { const d = triesEl.querySelectorAll('i')[tries]; if (!d) return; const a = root.getBoundingClientRect(), r = d.getBoundingClientRect(), z = 852 / (a.width || 852), x = (r.left - a.left + r.width / 2) * z, y = (r.top - a.top + r.height / 2) * z; FXL.ring(x, y, 24, 'gold', 4, .35); FXL.burst(x, y, N_(9), { k: 'chip', c: ['#F2BB66', '#fff3c8', '#c98a2e'], sp: 110, lift: 30, g: 380, life: .6, s: 2 }); };
    const lastOne = () => { triesEl.classList.add('cux-last'); FS.lastOn = 1; const [x, y] = pj(D.START.x, 0, D.START.z); popT('마지막 기회!', x, y - 118, '#ff9a86', 25, { life: 1.3, rise: 10 }); tone(98, .25, 'square', .04); tone(92, .3, 'square', .04, .16); bossSay('smug', '이번이\n마지막이야.', 1.8); if (folk.length) talk(0, any(['집중, 집중!', '침착하게 가요!']), 1.6); };
    const DIST = v => { const m = v * .5; return m < 1 ? Math.max(5, Math.round(m * 20) * 5) + 'cm' : m.toFixed(1) + 'm'; };   /* 좌석 폭 1.1 = 55cm */
    /* 밀기가 빗나갔을 때: 거리 표시 · 조각 · 반응 */
    const fxMiss = () => { const p = CHR.g.position, L = LANES[dir], code = shot.code, less = code === 'UNDER' || code === 'ALIGN' && shot.err < 0, gap = shot.err === null ? 0 : Math.abs(shot.err) - TOL, ob = shot.kind === 'obstacle' ? D.OBST[OBS[shot.idx].type].ko : '';
      FS.log.push({ n: FS.log.length + 1, dir, pw: pwr, code, x: p.x, z: p.z, less }); stopMark(FS.log.length, p.x, p.z); FS.mark = { s: code === 'OBSTACLE' ? `${ob}에 부딪힘` : code === 'WRONG' ? `여기는 ${D.DIR_KO[dir]} 책상` : less ? `원까지 ${DIST(gap)} 모자람` : `원을 ${DIST(gap)} 지나침`, t: 0, col: less ? '#bfe2ff' : '#ffd2c4', bg: less ? '#1c4d86' : '#8a2418' }; FS.mark.o = TXT(FS.mark.s, 14, '#ffffff', FS.mark.bg);
      const [x, y] = pj(p.x + L.ux * .7, .8, p.z + L.uz * .7), n1 = Math.floor(Math.random() * 3);
      if (shot.kind === 'obstacle') { const bx = /box|crate|archive|cart/.test(OBS[shot.idx].type); FXL.flare(x, y, 130, 'orange', .35); FXL.ring(x, y, 78, 'gold', 7, .4); FXL.burst(x, y, N_(12), { k: 'paper', c: ['#ffffff', '#f4efe0'], sp: 230, lift: 150, g: 330, drag: 1.4, life: 1.2, s: 5 }); FXL.burst(x, y, N_(14), { k: bx ? 'chip' : 'shard', c: bx ? ['#c79d6b', '#a67c4f', '#e0bd8c'] : ['#aab2c0', '#e2e8f2', '#7c8698'], sp: 250, lift: 90, g: 460, life: .9, s: 3.6 }); FXL.burst(x, y, N_(9), { k: 'star', c: ['gold', 'white'], sp: 190, g: 60, life: .8, s: 9 }); brst(x, y, 16, { c: ['orange', 'gold', 'red'], sp: 330, life: .45, s: 3.6 }); popT('쾅!', x, y - 54, '#ffd36b', 34, { life: .9 }); FS.dz = 1.3; wave(p.x, p.z, 2, 0xffb070, .45); buzz([40, 30, 40], .7); }
      else if (shot.kind === 'desk') { FXL.flare(x, y, 100, 'white', .3, .7); FXL.burst(x, y - 14, N_(9), { k: 'paper', c: ['#ffffff', '#fff3c8', '#cfe4ff'], sp: 180, lift: 170, g: 330, drag: 1.4, life: 1.3, s: 4.4 }); FXL.burst(x, y, N_(6), { k: 'star', c: 'white', sp: 150, life: .6, s: 7 }); brst(x, y, 12, { c: ['gold', PALE], sp: 260, life: .4, s: 3.2 }); popT('쿵!', x + (p.x > 3 ? -92 : 92), y + 2, '#ffe2dc', 29, { life: .8, rise: 14 }); wave(p.x, p.z, 1.5, 0xffffff, .4); buzz(40, .5); }
      else { const [cx, cy] = chairP(); smoke(cx, cy + 6, 7, {}); wave(p.x, p.z, 1.2, less ? 0x8fc4ff : 0xffa088, .5); }
      const S1 = code === 'OBSTACLE' ? ['으악, 부딪혔다!', '아이고, 의자야!'] : code === 'WRONG' ? [`${D.DIR_KO[TI]} 책상이에요!`] : code === 'OVER' ? ['너무 셌어요!', '책상 부서지겠다!'] : code === 'UNDER' ? ['조금만 더 세게!', '아, 모자라네…'] : ['아깝다!', less ? '한 끗 모자라요!' : '살짝 넘었어요!'];
      if (tries > 0) { if (folk.length) { talk(n1 % folk.length, any(S1), 1.5); hop(n1 % folk.length, 2.2); } bossSay(code === 'OBSTACLE' || code === 'OVER' ? 'shock' : 'angry', { OBSTACLE: '회사 물건을\n부수면 어떡해!', WRONG: '거긴 다른 사람\n자리잖아!', OVER: '살살 좀!\n책상 밀린다!', UNDER: '힘을 더 써야지,\n힘을!', ALIGN: '원 안에,\n딱 맞춰서!' }[code], 1.7); } };

    /* ---------- 끝 장면 ---------- */
    const face = (q, f, x, y, s) => { BX_(q, x - 3, y - 3, s + 6, s + 23, '#16203a'); BX_(q, x, y, s, s, '#dfe6f4'); const im = bossI[f]; if (im && im.complete && im.naturalWidth) { q.imageSmoothingQuality = 'high'; q.drawImage(im, x, y, s, s); } KT(q, '지부장', x + s / 2, y + s + 10, 12, '#F2BB66', 'center'); };
    const person = (q, id, x, y, hp, sc) => { staffParts(id, Math.round(hp * sc), p => { q.save(); q.setTransform(1, 0, 0, 1, 0, 0); for (const n of ['l', 'r', 'u']) q.drawImage(p[n].c, Math.round(x * sc) + p[n].x, Math.round(y * sc) + p[n].y); q.restore(); }); };
    const CSC = Math.max(1.5, PR), BR = { x: 20, w: 332, y: 262 }, NUMC = ['#3b5bbd', '#a8562a', '#7a3aa0', '#2a7a5a'];
    const paper = (w, hh, ln) => { const [cn, q] = FXL.mk(w + 8, hh + 10, CSC); q.fillStyle = 'rgba(0,0,0,.42)'; RRc(q, 6, 8, w, hh, 13); q.fill(); RRc(q, 2, 2, w - 2, hh - 2, 13); q.fillStyle = '#fffaf0'; q.fill(); q.lineWidth = 4; q.strokeStyle = ln || '#16203a'; q.stroke(); return [cn, q]; };
    const barDraw = (q, x, y, w, hh) => { q.save(); RRc(q, x, y, w, hh, hh / 2); q.clip(); BX_(q, x, y, w, hh, LG(q, y, y + hh, '#6f9cf4', '#3b6fd8')); BX_(q, x + Z.lo * w, y, (Z.hi - Z.lo) * w, hh, LG(q, y, y + hh, '#ffe9a8', '#eeb04a')); BX_(q, x + Z.hi * w, y, w, hh, '#f08a3c'); BX_(q, x + Z.red * w, y, w, hh, LG(q, y, y + hh, '#e0503e', '#b02a20')); q.restore(); RRc(q, x, y, w, hh, hh / 2); q.lineWidth = 2.6; q.strokeStyle = '#16203a'; q.stroke(); RRc(q, x + Z.lo * w, y - 3, (Z.hi - Z.lo) * w, hh + 6, 5); q.lineWidth = 2.6; q.strokeStyle = '#8a5a10'; q.stroke(); };
    /* 위에서 본 그림: 책상 3개 · 장애물 · 민 자국 */
    const miniMap = (q, x, y, w, hh) => { const zz0 = -8.2, zz1 = 7.2, s = hh / (zz1 - zz0), sx = s * 1.48, X = v => x + w / 2 + v * sx, Y = v => y + (v - zz0) * s; q.save(); RRc(q, x, y, w, hh, 8); q.clip(); BX_(q, x, y, w, hh, '#dfe6f0'); for (let i = 0; i < 12; i++) BX_(q, x + i * 14, y, 1, hh, 'rgba(40,60,100,.08)'), BX_(q, x, y + i * 14, w, 1, 'rgba(40,60,100,.08)');
      LANES.forEach((L, i) => { const p = D.at(L, L.D); q.strokeStyle = i === TI ? '#c98a1e' : 'rgba(60,80,120,.4)'; q.lineWidth = i === TI ? 2.4 : 1.5; q.setLineDash([4, 4]); q.beginPath(); q.moveTo(X(0), Y(6)); q.lineTo(X(p.x), Y(p.z)); q.stroke(); }); q.setLineDash([]);
      q.fillStyle = 'rgba(255,200,80,.55)'; q.strokeStyle = '#c98a1e'; q.lineWidth = 2.4; q.beginPath(); q.arc(X(TGT.x), Y(TGT.z), TOL * s, 0, 7); q.fill(); q.stroke(); MAP.desks.forEach((d, i) => { RRc(q, X(d[0] - d[2] / 2), Y(d[1] - 1.6), d[2] * sx, 1.6 * s, 2); q.fillStyle = i === TI ? '#F2BB66' : '#9aa6ba'; q.fill(); q.lineWidth = 1.8; q.strokeStyle = '#16203a'; q.stroke(); });
      OBS.forEach(o => { const b = D.boxOf(o); BX_(q, X(b.x0), Y(b.z0), (b.x1 - b.x0) * sx, (b.z1 - b.z0) * s, '#8a7a68'); }); FS.log.forEach((l, i) => { q.strokeStyle = NUMC[i % 4]; q.lineWidth = 2.6; q.beginPath(); q.moveTo(X(0), Y(6)); q.lineTo(X(l.x), Y(l.z)); q.stroke(); }); BX_(q, X(0) - 5, Y(6) - 4, 10, 8, '#16203a'); FS.log.forEach((l, i) => { q.beginPath(); q.arc(X(l.x), Y(l.z), 7.5, 0, 7); q.fillStyle = NUMC[i % 4]; q.fill(); q.lineWidth = 1.8; q.strokeStyle = '#fff'; q.stroke(); KT(q, String(l.n), X(l.x), Y(l.z) + .7, 11, '#fff', 'center'); }); q.restore(); RRc(q, x, y, w, hh, 8); q.lineWidth = 2.4; q.strokeStyle = '#16203a'; q.stroke(); };
    const whyOf = () => { const l = FS.log[FS.log.length - 1], pc1 = v => Math.max(1, Math.round(v * 100)); if (FS.kind === 'time') return FS.log.length ? '막대가 금색일 때 떼면 원 안에 멈춰요' : '꾹 눌러 힘을 모으고, 금색에서 떼세요'; if (l.dir !== TI) return l.pw >= Z.lo && l.pw <= Z.hi ? '힘은 딱 맞았는데, 방향이 달랐어요' : `${D.DIR_KO[l.dir]}으로 밀어서 빗나갔어요`; return l.pw < Z.lo ? `금색까지 힘이 ${pc1(Z.lo - l.pw)}% 모자랐어요` : `금색보다 힘이 ${pc1(l.pw - Z.hi)}% 넘쳤어요`; };
    const failCard = () => { const k1 = FS.kind, AC = { UNDER: '#2b62b0', ALIGN: '#a8641a', OVER: '#b8402f', WRONG: '#6a3a9a', OBSTACLE: '#8a4a22', time: '#2c3c6e' }[k1], [cn, q] = paper(376, 334); q.save(); RRc(q, 4, 4, 370, 328, 11); q.clip(); BX_(q, 0, 0, 380, 42, AC); BX_(q, 0, 39, 380, 4, 'rgba(0,0,0,.25)'); q.restore(); KT(q, k1 === 'time' ? '시간이 다 됐어요!' : D.FAIL_TEXT[k1], 188, 23, 19, '#fff', 'center');
      face(q, k1 === 'time' || k1 === 'OBSTACLE' ? 'shock' : 'angry', 20, 57, 58); const L2 = { UNDER: ['의자가 가다 말았잖아.', '밥은 먹고 다니나?'], ALIGN: ['거의 다 와서 이러긴가?', '원 안에 넣어야지!'], OVER: ['책상까지 밀 셈인가?', '힘을 덜 줬어야지.'], WRONG: ['거긴 남의 자리잖아!', '금색 원을 봐야지.'], OBSTACLE: ['길을 보고 밀어야지!', '저건 누가 치우나?'], time: ['의자 하나 넣는 데', '하루가 다 가는군.'] }[k1]; q.fillStyle = '#fff'; q.strokeStyle = '#16203a'; q.lineWidth = 2; RRc(q, 96, 58, 256, 50, 10); q.fill(); q.stroke(); q.beginPath(); q.moveTo(97, 74); q.lineTo(87, 82); q.lineTo(97, 90); q.fill(); q.stroke(); BX_(q, 96, 75.5, 3, 13, '#fff'); KT(q, L2[0], 108, 74, 14, '#16203a'); KT(q, L2[1], 108, 94, 14, '#16203a');
      miniMap(q, 20, 146, 142, 92); KT(q, `목표: ${D.DIR_KO[TI]} 책상`, 174, 126, 14.5, '#8a5a10'); const rows = FS.log.length ? FS.log : [null]; rows.forEach((l, i) => { const y = 156 + i * (rows.length > 3 ? 21 : 25); if (!l) { KT(q, '한 번도 밀지 못했어요', 176, y + 8, 13.5, '#2c3c6e'); return; } q.beginPath(); q.arc(184, y, 8.5, 0, 7); q.fillStyle = NUMC[i % 4]; q.fill(); KT(q, String(l.n), 184, y + .7, 12, '#fff', 'center'); KT(q, `${D.DIR_KO[l.dir]} · ${l.code === 'OBSTACLE' ? '장애물에 쾅' : l.code === 'WRONG' ? '다른 책상' : l.less ? '힘 모자람' : '힘 넘침'}`, 199, y, 13.5, '#16203a'); });
      barDraw(q, BR.x, BR.y, BR.w, 20); KT(q, '적정', BR.x + (Z.lo + Z.hi) / 2 * BR.w, BR.y + 10.5, 11.5, '#5a3400', 'center'); return cn; };
    const LQ = () => { const n = FS.log.length; return n === 0 ? ['한 번에 넣었다고?', '컬링 선수였나!'] : ['그렇지, 의자는', '제자리에 넣고 가야지.']; };
    const winCard = () => { const [cn, q] = paper(352, 292, '#8a5a10'); KT(q, '불 끄고 퇴근합시다!', 176, 26, 21, '#b8402f', 'center'); q.save(); RRc(q, 14, 46, 324, 128, 8); q.clip(); BX_(q, 14, 46, 324, 128, LG(q, 46, 174, ...A.SKY[LIGHT])); const r = i => Math.abs(Math.sin(i * 91.7) * 43758.5) % 1; for (let i = 0, x = 14; x < 338; i++) { const w = 20 + r(i) * 26, hh = 34 + r(i + 40) * 50; BX_(q, x, 152 - hh, w, hh, LIGHT === 'bright' || LIGHT === 'cloudy' ? '#7d8ba6' : '#232a4c'); for (let a = x + 4; a < x + w - 5; a += 7) for (let b = 158 - hh; b < 146; b += 8) if (r(a * 3 + b) < .45) BX_(q, a, b, 3, 4, '#ffe2a0'); x += w + 2; } BX_(q, 14, 150, 324, 24, LG(q, 150, 174, '#8a94a8', '#5f6a80')); BX_(q, 14, 150, 324, 2, 'rgba(255,255,255,.5)'); q.restore(); [0, 1, 2].forEach(i => { q.fillStyle = 'rgba(0,0,0,.35)'; q.beginPath(); q.ellipse(84 + i * 92, 168, 24, 5, 0, 0, 7); q.fill(); person(q, WHO[i], 84 + i * 92, 169, 112, CSC); }); RRc(q, 14, 46, 324, 128, 8); q.lineWidth = 3; q.strokeStyle = '#16203a'; q.stroke();
      face(q, 'smug', 18, 190, 58); const L = LQ(); KT(q, L[0], 90, 200, 14.5, '#16203a'); KT(q, L[1], 90, 220, 14.5, '#16203a'); KT(q, '남은 기회', 90, 250, 13, '#8a5a10'); for (let i = 0; i < triesMax; i++) { q.beginPath(); q.arc(158 + i * 18, 249.5, 6, 0, 7); if (i < tries) { q.fillStyle = '#F2BB66'; q.fill(); } q.lineWidth = 2; q.strokeStyle = '#8a5a10'; q.stroke(); } return cn; };
    const LAMPS = [], cv0 = new T.Color(); scene.traverse(o => { if (o.isPointLight && o !== fill) LAMPS.push({ o, v: o.intensity }); });
    const fxEnd = (win, why) => { if (FS.end >= 0) return; FS.end = 0; FS.won = win; FS.kind = why; FS.why = why; FS.bub.length = 0; fcv.classList.add('cux-fin'); FXL.edge(fg, '0,0,0', 0); bossB.classList.remove('on'); for (const e of [triesEl, info, bar, bossEl, bossB]) { e.style.transition = 'opacity .25s'; e.style.opacity = 0; }
      const [cx] = chairP(), [tx] = pj(TGT.x, 0, TGT.z), bad = x0 => (Math.abs(x0 + 188 - cx) < 226 ? 2 : 0) + (Math.abs(x0 + 188 - tx) < 230 ? 1 : 0); FS.cx = win ? (TI === 0 ? 482 : TI === 2 ? 14 : 488) : bad(466) <= bad(8) ? 466 : 8; FS.cy = win ? 150 : 104; FS.card = win ? winCard() : failCard();
      const w1 = win ? '불 끄고 퇴근합시다!' : (why === 'time' ? '시간이 다 됐어요!' : D.FAIL_TEXT[why]) + '\n' + whyOf(); FS.msg = w1; window.__curlingLast = { st: win ? 'won' : 'fail', map: MAP.id, why: w1, code: why, t: +FS.t.toFixed(2), relax, shots: FS.log.length + (win ? 1 : 0), light: LIGHT }; if (!win) buzz([50, 40, 80], .5);
      if (why === 'time') { const [x, y] = chairP(1); FXL.ring(x, y, 90, 'blue', 6, .5); popT('땡!', x, y - 60, '#cfe0ff', 34, { life: 1 }); tone(392, .16, 'triangle', .06); tone(294, .3, 'triangle', .06, .16); } };
    const failMsg = () => `${FS.kind === 'time' ? '시간이 다 됐어요!' : D.FAIL_TEXT[FS.kind]}\n목표는 ${D.DIR_KO[TI]} 책상 · ${whyOf()}`;
    const keepShot = () => { try { k.render(); fg.save(); fg.setTransform(1, 0, 0, 1, 0, 0); fg.globalCompositeOperation = 'destination-over'; fg.drawImage(R.domElement, 0, 0, fcv.width, fcv.height); fg.restore(); } catch (e) {} };
    const fxTuck = () => { const [x, y] = pj(TGT.x, .4, TGT.z - .6); wave(TGT.x, TGT.z, 3.2, 0xffd36b, .7); wave(TGT.x, TGT.z, 2.2, 0xffffff, .5, .1); wave(TGT.x, TGT.z, 4.4, 0xffb84a, .9, .18, .6); FXL.flare(x, y, 150, 'gold', .4, .5); FXL.burst(x, y, N_(18), { k: 'star', c: ['gold', 'white'], sp: 230, lift: 60, g: 120, life: 1, s: 9 }); brst(x, y, 26, { c: ['gold', 'orange', 'green'], sp: 380, life: .6, s: 4 }); popT('쏙!', x + (FS.cx > 300 ? -84 : 84), y - 26, '#ffe28a', 32, { life: .9, rise: 16 }); if (!RM) { FXL.confetti(x, y - 30, 34, 170); FXL.confetti(426, 40, 40, 760, 20); } noise(.12, 'lowpass', 420, .14, .8); tone(140, .1, 'sine', .07); folk.forEach((o, i) => hop(i, 3.4 + i * .4)); buzz([30, 40, 30], .4); };
    const lightsOff = () => { noise(.03, 'highpass', 2600, .1); tone(1200, .02, 'square', .03); tone(90, .3, 'sine', .04, .02); W.scr.forEach((m, i) => { m.color.multiplyScalar(.1); }); };

    /* ---------- 떠다니는 빛먼지(조명마다 색이 다름) ---------- */
    const MOTE = { dusk: ['gold', 'orange'], purple: ['pink', 'violet'], night: ['blue', 'ice'], cloudy: ['white'], bright: ['white', 'gold'] }[LIGHT]; for (let i = 0; i < (RM ? 0 : 12); i++) FS.amb.push({ x: rA(0, 852), y: rA(60, 460), s: rA(.6, 1.4), p: rA(0, 6.3), c: any(MOTE) });

    /* ---------- 매 프레임: 그리기 전(3D) ---------- */
    const fx3d = () => { const now = performance.now(), dt = Math.min(.1, Math.max(0, (now - FS.last) / 1000)); FS.last = now; FS.dt = dt; FS.t += dt; if (FS.end >= 0) FS.end += dt;
      for (let i = FS.wv.length - 1; i >= 0; i--) { const q = FS.wv[i]; q.t += dt; if (q.t < 0) continue; const u = q.t / q.life; if (u >= 1) { scene.remove(q.m); q.m.material.dispose(); FS.wv.splice(i, 1); continue; } q.m.scale.setScalar(q.inw ? q.r * (1 - u * .72) : q.r * (.2 + .8 * (1 - (1 - u) * (1 - u)))); q.m.material.opacity = q.op * (q.inw ? Math.min(1, u * 2.2) * (1 - u * .5) : 1 - u); }
      for (const o of folk) if (o.s) { o.j += o.jv * dt; o.jv -= 15 * dt; if (o.j <= 0) { o.j = 0; o.jv = 0; } o.s.position.y = .02 + o.j; }
      const ch = state === 'charge' ? pwr : 0; if (ch) aura.material.color.setHex(COL[lvOf(pwr)]); aura.material.opacity += ((ch ? .28 + ch * .5 : 0) - aura.material.opacity) * Math.min(1, dt * 14); aura.scale.setScalar(2.2 + ch * 2.4 + (ch ? Math.sin(t * 30) * .12 : 0));
      if (state === 'move' && FS.tr.length) FS.tr[FS.tr.length - 1].scale.z = Math.max(.01, sNow); if (state === 'recover' && FS.tr.length) FS.tr[FS.tr.length - 1].material.opacity = .2;
      const goal = RM ? 0 : state === 'charge' ? pwr * .4 : state === 'move' || state === 'result' ? .35 + .85 * Math.min(1, sNow / 10) : 0; FS.cz += (goal - FS.cz) * Math.min(1, dt * 3.4);
      if (FS.won && state === 'done') { if (!FS.off && okT > .72) { FS.off = 1; lightsOff(); } if (FS.off) FS.dim = Math.min(1, FS.dim + dt * 5); }
      const dm = FS.kind === 'time' ? Math.min(.6, FS.end * 1.4) : FS.dim; if (dm > 0) { R.toneMappingExposure = LT.exp * (1 - dm * .62); if (FS.won) { fill.position.set(TGT.x, 3.4, TGT.z + .4); fill.color.setHex(0xffd08a); fill.intensity = (MAP.id === 'J' ? .15 : 1.5) * dm; for (const q of LAMPS) q.o.intensity = q.v * (1 - dm); } for (const o of folk) if (o.s) { cv0.copy(o.c0 || (o.c0 = o.s.material.color.clone())); o.s.material.color.copy(cv0).multiplyScalar(1 - dm * .55); } }
      if (bossT > 0) { bossT -= dt; if (bossT <= 0) { bossB.classList.remove('on'); if (FS.end < 0) bossIm.src = BOSS_FACE[FS.lastOn ? 'smug' : 'idle']; } } };

    /* ---------- 매 프레임: 그린 뒤(캔버스) ---------- */
    const fxDraw = () => { const dt = FS.dt, g = fg, E1 = FS.end; g.clearRect(0, 0, 852, 548);
      if (FS.lastOn && E1 < 0) { FS.beat -= dt; if (FS.beat <= 0) { FS.beat = 1; FS.bp = 1; tone(62, .12, 'sine', .07); tone(56, .14, 'sine', .055, .17); } FS.bp = Math.max(0, (FS.bp || 0) - dt * 1.6); FXL.edge(g, '200,30,24', RM ? .16 : .1 + .2 * FS.bp); }
      g.globalCompositeOperation = 'lighter'; for (const a of FS.amb) { a.p += dt; a.y -= 7 * a.s * dt; a.x += Math.sin(a.p * .7 + a.s * 9) * 8 * dt; if (a.y < 50) { a.y = 462; a.x = rA(0, 852); } FXL.spr(g, 'glow', a.c, a.x, a.y, 3 + a.s * 3, (.25 + .25 * Math.sin(a.p * 1.6)) * (1 - FS.dim * .6)); } g.globalCompositeOperation = 'source-over';
      /* 힘 모으기: 의자로 모여드는 빛 · 막대 위 불티 */
      if (state === 'charge') { FS.gt -= dt; FS.spark -= dt; const lv = lvOf(pwr); if (FS.gt <= 0) { FS.gt = .045 - pwr * .02; const [x, y] = chairP(.9), a = rA(0, 6.28), d = rA(70, 120 + pwr * 40), lf = rA(.24, .36); for (let q = 0; q < (RM ? 1 : 2); q++) { const a2 = a + q * 3.1; lnp({ c: q ? lv : any([lv, PALE]), x: x + Math.cos(a2) * d, y: Math.min(464, y + Math.sin(a2) * d * .72), vx: -Math.cos(a2) * d / lf * .92, vy: -Math.sin(a2) * d * .66 / lf, drag: 0, s: 3 + pwr * 2.2, l: 20 + pwr * 26, life: lf }); } if (!RM && (FS.pw2 = (FS.pw2 || 0) - .05) <= 0) { FS.pw2 = .28; wave(D.START.x, D.START.z, 2.3 + pwr, COL[lv], -.34, 0, .8); } } if (FS.spark <= 0) { FS.spark = .045; const [x, y] = gxy(pwr); lnp({ c: any([lv, 'white']), x, y: y - 11, vx: rA(-90, 20), vy: rA(-150, -60), g: 260, s: 2.6, life: .4 });  } if (pwr > Z.lo && !FS.zIn) { FS.zIn = 1; fxZone(); } if (pwr > Z.hi && FS.zIn === 1) { FS.zIn = 2; fxHot(); } } else FS.zIn = 0;
      /* 미끄러질 때: 속도 줄 · 바퀴 불꽃 · 먼지 */
      if (state === 'move') { const v = Math.max(0, v0 - D.PHY.DECEL * tm), L = LANES[dir], p = CHR.g.position; FS.fly -= dt; if (v > 2.4 && FS.fly <= 0) { FS.fly = .012 + .1 / v; const [x, y] = chairP(.1), [x2, y2] = pj(p.x - L.ux, .1, p.z - L.uz), a = Math.atan2(y2 - y, x2 - x), sp = 60 + v * 26, off = rA(-34, 34), hh = rA(0, 62); lnp({ c: v > 7 ? any([PALE, PALE, 'gold']) : PALE, x: x - Math.sin(a) * off * .4 + off * .8, y: y - hh, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, s: 2 + v * .2, l: 22 + v * 5, life: .28, a: .85 }); if (v > 4.5) brst(x + rA(-22, 22), y + rA(-2, 5), 2, { c: ['orange', 'gold'], ang: a, spread: .6, sp: 80 + v * 22, life: .32, g: 260, s: 2.8 }); if (v > 6 && !RM) { const e = rA(0, 6.28), ex = 426 + Math.cos(e) * 400, ey = 250 + Math.sin(e) * 190, k2 = 60 + v * 30; if (ey < 455 && ey > 62 && (ex < 150 || ex > 700)) lnp({ c: PALE, x: ex, y: ey, vx: (ex - 426) / 400 * k2, vy: (ey - 150) / 190 * k2, s: 2.4, l: 60 + v * 8, life: .3, a: .5 }); } if (Math.random() < .55) smoke(x + rA(-16, 16), y + 4, 1, { s: rA(7, 12), a: .55 }); } }
      for (let i = FS.hz.length - 1; i >= 0; i--) { const p = FS.hz[i]; p.t += dt; if (p.t >= p.life) { FS.hz.splice(i, 1); continue; } const u = p.t / p.life, k1 = Math.max(0, 1 - 2.2 * dt), s = p.s * (1 + u * 1.9) * 1.3; p.vx *= k1; p.vy *= k1; p.x += p.vx * dt; p.y += p.vy * dt; g.globalAlpha = Math.min(1, (1 - u) * 1.6) * p.a; g.drawImage(p.c, p.x - s, p.y - s * .7, s * 2, s * 1.4); } g.globalAlpha = 1;
      if (E1 >= 0 && FS.won && state === 'done') { const [x, y] = pj(TGT.x, .8, TGT.z - .8); FXL.rays(g, x, y, 190, 'gold', Math.min(.34, okT * .8), RM ? 0 : FS.t * .4); }
      lnDraw(g, dt); FXL.step(dt); FXL.draw(g);
      if (FS.mark && (state === 'result' || E1 >= 0 && !FS.won)) markDraw(g, dt); else FS.mark = state === 'result' ? FS.mark : null;
      if (FS.dz > 0 && !FS.won) { FS.dz -= dt; const [x, y] = chairP(2.1); for (let i = 0; i < 4; i++) { const a = FS.t * 6 + i * 1.57; FXL.spr(g, 'star', 'gold', x + Math.cos(a) * 34, y + Math.sin(a) * 10, 9, Math.min(1, FS.dz * 3)); } }
      for (let i = FS.bub.length - 1; i >= 0; i--) { const b = FS.bub[i], o = folk[b.i]; b.t += dt; if (b.t >= b.life || E1 >= 0) { FS.bub.splice(i, 1); continue; } const [x, y] = pj(o.x, 0, o.z), u = Math.min(1, b.t / .12), X = Math.max(4, Math.min(848 - b.w, x - b.tx)); g.globalAlpha = Math.min(1, (b.life - b.t) * 5); g.drawImage(b.cn, X, y - o.hh - 34 + (1 - u) * 8, b.w, 34); g.globalAlpha = 1; }
      if (E1 >= 0) endDraw(g, E1, dt);
      for (let i = FS.pops.length - 1; i >= 0; i--) { const p = FS.pops[i]; p.t += dt; if (p.t >= p.life) { FS.pops.splice(i, 1); continue; } const u = Math.min(1, p.t / .14), z = u < 1 ? .5 + .7 * u : 1 + .2 * Math.max(0, 1 - (p.t - .14) / .12); g.globalAlpha = Math.min(1, (p.life - p.t) * 4); g.drawImage(p.o.cn, p.x - p.o.w * z / 2, p.y - p.t * p.rise - p.o.h * z / 2, p.o.w * z, p.o.h * z); } g.globalAlpha = 1; };
    /* 멈춘 자리에서 목표 원까지 */
    const markDraw = (g, dt) => { const m = FS.mark; m.t += dt; const u = slide((m.t - .12) / .35); if (u <= 0) return; const [x0, y0] = chairP(.03), [x1, y1] = pj(TGT.x, .03, TGT.z), X = x0 + (x1 - x0) * u, Y = y0 + (y1 - y0) * u, a = Math.atan2(y1 - y0, x1 - x0), d = Math.hypot(x1 - x0, y1 - y0); g.save(); g.lineCap = 'round'; if (d > 12) { g.setLineDash([8, 8]); g.lineDashOffset = -FS.t * 26; for (const [w, cc] of [[6, 'rgba(16,24,46,.75)'], [3, m.col]]) { g.lineWidth = w; g.strokeStyle = cc; g.beginPath(); g.moveTo(x0, y0); g.lineTo(X, Y); g.stroke(); } g.setLineDash([]); g.translate(X, Y); g.rotate(a); g.beginPath(); g.moveTo(11, 0); g.lineTo(-7, -8); g.lineTo(-7, 8); g.closePath(); g.fillStyle = m.col; g.lineWidth = 3; g.strokeStyle = '#10182e'; g.stroke(); g.fill(); } g.restore(); const cd = FS.end >= .4 && !FS.won, cl = v => Math.max(m.o.w / 2 + (cd && FS.cx < 300 ? FS.cx + 390 : 8), Math.min((cd && FS.cx > 300 ? FS.cx - 6 : 844) - m.o.w / 2, v)), ly = Math.min(446, y0 + 30); if (cd && !m.cd) { m.cd = 1; m.dx = null; } if (m.dx == null) { const fr = folk.map(o => { const [fx, fy] = pj(o.x, 0, o.z); return [fx - 36, fy - o.hh - 8, fx + 36, fy + 8]; }); m.dx = [0, 30, -30, 60, -60, 90, -90, 120, -120, 150, -150].find(q => !fr.some(f => over([cl(x0 + q) - m.o.w / 2, ly - 16, cl(x0 + q) + m.o.w / 2, ly + 16], f))) || 0; } const lx = cl(x0 + m.dx); m.lx = m.lx == null ? lx : m.lx + (lx - m.lx) * Math.min(1, dt * 12); g.globalAlpha = u; TXD(g, m.o, m.lx, ly); g.globalAlpha = 1; };
    const endDraw = (g, t1, dt) => {
      if (FS.won) { if (FS.dim > 0) { const [x, y] = pj(TGT.x, .3, TGT.z - .3); g.globalCompositeOperation = 'lighter'; FXL.spr(g, 'glow', 'gold', x, y, 160, .26 * FS.dim); g.globalCompositeOperation = 'source-over'; } if (state !== 'done') return; const u = slide((okT - .74) / .34), dirc = FS.cx > 300 ? 1 : -1; if (u > 0) g.drawImage(FS.card, FS.cx + dirc * (1 - u) * 420, FS.cy, 360, 302);
        if (okT > 1.22) { if (!FS.st1) { FS.st1 = 1; tone(110, .12, 'square', .07); noise(.1, 'lowpass', 700, .14); FXL.ring(FS.cx + 300, FS.cy + 236, 60, 'red', 5, .35); } const z = 1 + .7 * Math.max(0, 1 - (okT - 1.22) / .12); g.save(); g.translate(FS.cx + 300, FS.cy + 236); g.rotate(-.16); g.scale(z, z); g.lineWidth = 4; g.strokeStyle = '#c8302a'; g.fillStyle = 'rgba(255,250,240,.92)'; RRc(g, -36, -20, 72, 40, 7); g.fill(); g.stroke(); KT(g, '퇴근', 0, 1, 23, '#c8302a', 'center'); g.restore(); }
        if (okT > .5 && okT > FS.next && okT < 1.9 && !RM) { FS.next = okT + .4; FXL.firework(TI === 0 ? rA(70, 380) : TI === 2 ? rA(470, 780) : rA(110, 430), rA(60, 130), any(['gold', 'green', 'pink', 'blue'])); } return; }
      FXL.edge(g, FS.kind === 'time' ? '30,50,120' : FS.kind === 'UNDER' ? '30,70,150' : '130,24,16', Math.min(FS.kind === 'time' ? .6 : .46, t1 * 1.2));
      const u = slide((t1 - .62) / .36), right = FS.cx > 300 ? 1 : -1, cx = FS.cx + right * (1 - u) * 430, cy = FS.cy; if (u <= 0) return; g.drawImage(FS.card, cx, cy, 384, 344); if (t1 < .98) return;
      const n = FS.log.length, X = v => cx + BR.x + clip01(v) * BR.w, y = cy + BR.y, PX = FS.log.map((l, i) => X(l.pw) - 19 * FS.log.slice(i + 1).filter(q => Math.abs(q.pw - l.pw) * BR.w < 19).length), PO = Math.max(0, cx + 24 - Math.min(...PX)); FS.log.forEach((l, i) => { const v = slide((t1 - .98 - i * .12) / .25); if (v <= 0) return; const x = X(l.pw * (.6 + .4 * v)), yy = y - 14 - (1 - v) * 16, on = i === n - 1, xs = PX[i] + PO + (x - X(l.pw)); g.globalAlpha = v; g.beginPath(); g.moveTo(x, y + 1); g.lineTo(xs - 5, y - 9); g.lineTo(xs + 5, y - 9); g.closePath(); g.fillStyle = NUMC[i % 4]; g.fill(); g.beginPath(); g.arc(xs, yy, on ? 10 : 8, 0, 7); g.fill(); g.lineWidth = 2; g.strokeStyle = '#fff'; g.stroke(); TXD(g, NUM(l.n), xs, yy); g.fillStyle = NUMC[i % 4]; g.fillRect(x - 1.5, y, 3, 5); g.globalAlpha = 1; });
      const v = slide((t1 - 1.1 - n * .12) / .3); if (v <= 0) return; const l = FS.log[n - 1]; if (!FS.st1) { FS.st1 = 1; tone(330, .1, 'square', .04); } if (l && l.dir === TI && FS.kind !== 'time') { const xa = X(l.pw), xb = X(l.pw < Z.lo ? Z.lo : Z.hi), xe = xa + (xb - xa) * v; g.strokeStyle = g.fillStyle = '#c8302a'; g.lineWidth = 2.5; g.setLineDash([4, 3]); g.beginPath(); g.moveTo(xa, y + 28); g.lineTo(xe, y + 28); g.stroke(); g.setLineDash([]); const sg = Math.sign(xb - xa) || 1; g.beginPath(); g.moveTo(xe + sg * 5, y + 28); g.lineTo(xe - sg * 3, y + 23); g.lineTo(xe - sg * 3, y + 33); g.fill(); }
      g.globalAlpha = v; const o = FS.why2 || (FS.why2 = (() => { const [cn, q] = FXL.mk(360, 26, PR * 1.2); KT(q, whyOf(), 180, 13, 15.5, '#b8302a', 'center'); return cn; })()); g.drawImage(o, cx + 6, y + 36, 360, 26); g.globalAlpha = 1; };
    const NUMS = {}, NUM = n => NUMS[n] || (NUMS[n] = (() => { const [cn, q] = FXL.mk(18, 18, PR * 1.4); KT(q, String(n), 9, 9.7, 12, '#fff', 'center'); return { cn, w: 18, h: 18 }; })());

    /* ---------- HUD ---------- */
    const triesMax = relax ? 4 : 3; let tries = triesMax;
    const triesEl = h('div', { class: 'cu-tries' }), info = h('div', { class: 'cu-info' }), toast = h('div', { class: 'cu-toast' });
    const stEl = h('span', { class: 'cu-st' });
    info.append(h('span', null, `${MAP.name} · ${LT.ko}`), h('span', { class: 'cu-tg' }, `목표: ${D.DIR_KO[TI]} 책상`));
    const dirBtns = [0, 1, 2].map(i => { const b = h('button', { type: 'button', class: 'cu-d' }); b.append(h('span', null, ['←', '↑', '→'][i]), D.DIR_KO[i]); return b; });
    const gauge = h('div', { class: 'cu-gauge' }), seg = h('div', { class: 'cu-seg' }), fillEl = h('i', { class: 'cu-fill' }), gold = h('i', { class: 'cu-gold' }), needle = h('b', { class: 'cu-needle' });
    gauge.append(seg, fillEl, gold, needle);
    const pc = (v) => (clamp(v, 0, 1) * 100).toFixed(2) + '%';
    seg.style.background = `linear-gradient(90deg,#3b6fd8 0%,#5b8df0 ${pc(Z.lo)},#F2BB66 ${pc(Z.lo)},#F2BB66 ${pc(Z.hi)},#f08a3c ${pc(Z.hi)},#f08a3c ${pc(Z.red)},#d8402f ${pc(Z.red)},#b02a20 100%)`;
    gold.style.left = pc(Z.lo); gold.style.width = ((Z.hi - Z.lo) * 100).toFixed(2) + '%';
    const touch = !!((window.matchMedia && matchMedia('(pointer: coarse)').matches) || (TST && TST.touch));
    const gl = h('div', { class: 'cu-gl' }); gl.append(h('span', null, '약함'), h('b', null, '금색 = 적정'), stEl, h('span', null, '강함'));
    const gw = h('div', { class: 'cu-gw' }); gw.append(gauge, gl);
    const pw = h('button', { type: 'button', class: 'cu-pw' }); pw.append('꾹 눌러 힘 모으기', h('small', null, '떼면 밀기'));
    const dirs = h('div', { class: 'cu-dirs' }); dirs.append(...dirBtns);
    const bar = h('div', { class: 'cu-bar' }); bar.append(dirs, gw, pw);
    root.append(triesEl, info, bar, toast);
    const showTries = () => { triesEl.textContent = ''; triesEl.append(h('b', null, '남은 기회')); for (let i = 0; i < triesMax; i++) triesEl.append(h('i', { class: i < tries ? '' : 'off' })); triesEl.append(' ' + tries); };
    const status = s => { stEl.textContent = s; };
    let toastT = 0; const say = (txt, kind, sub) => { toast.textContent = txt; if (sub) toast.append(h('small', null, sub)); toast.className = 'cu-toast show ' + (kind || ''); toastT = 1.6; };

    /* ---------- 소리(전용 합성 16종 + 환경음 3종 · 공통 음량 · 종료 시 정지) ---------- */
    const last = {}, gate = (n, ms) => { const t = performance.now(); if (last[n] && t - last[n] < ms) return false; last[n] = t; return true; };
    const nbuf = (() => { let b = null; return () => { if (!actx) return null; if (b) return b; const n = actx.sampleRate * 2; b = actx.createBuffer(1, n, actx.sampleRate); const d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; return b; }; })();
    const noise = (sec, type, f, vol, q, when) => { if (opt.muted || !actx) return; try { const s = actx.createBufferSource(), fl = actx.createBiquadFilter(), g = actx.createGain(), t0 = actx.currentTime + (when || 0); s.buffer = nbuf(); fl.type = type; fl.frequency.value = f; fl.Q.value = q || 1; g.gain.setValueAtTime(vol, t0); g.gain.exponentialRampToValueAtTime(.0001, t0 + sec); s.connect(fl); fl.connect(g); g.connect(out()); s.start(t0); s.stop(t0 + sec + .05); } catch (e) {} };
    const loops = [];
    const loop = (type, f, q, vol) => { if (opt.muted || !actx) return null; try { const s = actx.createBufferSource(), fl = actx.createBiquadFilter(), g = actx.createGain(); s.buffer = nbuf(); s.loop = true; fl.type = type; fl.frequency.value = f; fl.Q.value = q; g.gain.value = vol; s.connect(fl); fl.connect(g); g.connect(out()); s.start(); const L = { s, g, fl }; loops.push(L); return L; } catch (e) { return null; } };
    const stopLoop = L => { if (!L) return; try { L.g.gain.setTargetAtTime(0, actx.currentTime, .04); L.s.stop(actx.currentTime + .2); } catch (e) {} const i = loops.indexOf(L); if (i >= 0) loops.splice(i, 1); };
    const SFX = {
      dir: () => { tone(620, .05, 'triangle', .04); tone(860, .06, 'triangle', .03, .04); },                         // 1 방향 선택
      charge: () => { tone(220, .12, 'sine', .04); noise(.12, 'bandpass', 700, .04, 2); },                           // 2 충전 시작
      gaugeTick: p => { if (gate('gt', 90)) tone(300 + p * 700, .03, 'square', .012); },                           // 3 게이지 이동
      zone: () => { tone(1046, .08, 'triangle', .05); tone(1318, .1, 'triangle', .04, .05); },                      // 4 적정 구간
      push: v => { noise(.18, 'lowpass', 500, .12 + v * .05, .8); tone(120, .12, 'sine', .06); },                   // 5 밀기
      wheelOn: () => loop('bandpass', 900, 1.2, 0),                                                                  // 6 바퀴 회전(이어지는 소리)
      fast: () => { noise(.35, 'bandpass', 2400, .05, 1.5); },                                                      // 7 빠른 이동
      decel: () => { tone(520, .2, 'sine', .015); tone(470, .25, 'sine', .012, .12); },                             // 8 감속
      squeak: () => { tone(1900, .07, 'sawtooth', .012); tone(2300, .06, 'sine', .015, .05); },                     // 9 바퀴 마찰
      tap: () => { noise(.06, 'bandpass', 1500, .06, 2); },                                                         // 10 가벼운 충돌
      crash: v => { noise(.3, 'lowpass', 900, .18 + v * .03, .7); tone(90, .2, 'sine', .08); noise(.12, 'bandpass', 3200, .05, 3, .03); },   // 11 장애물 충돌
      arrive: () => { tone(784, .08, 'sine', .04); },                                                                 // 12 원 도착
      align: () => { [784, 988, 1175, 1568].forEach((f, i) => tone(f, .14, 'triangle', .05, i * .07)); },             // 13 정렬 성공
      miss: () => { tone(330, .14, 'sawtooth', .035); tone(247, .2, 'sawtooth', .03, .12); },                       // 14 정렬 실패
      back: () => { noise(.4, 'bandpass', 700, .04, 1.2); tone(400, .3, 'sine', .015); },                          // 15 복귀
      done: () => { [523, 659, 784, 1046].forEach((f, i) => tone(f, .2, 'square', .03, .3 + i * .09)); }            // 16 완료
    };
    const amb = [loop('lowpass', 260, .6, .010), loop('bandpass', 520, .5, .004)];                                     // 공조음 · 도시 소음
    let hum = null; if (!opt.muted && actx) try { const o2 = actx.createOscillator(), g2 = actx.createGain(); o2.frequency.value = LIGHT === 'night' || MAP.id === 'H' ? 120 : 100; g2.gain.value = MAP.id === 'H' ? .006 : .002; o2.connect(g2); g2.connect(out()); o2.start(); hum = { o2, g2 }; } catch (e) {}   // 전자기기 환경음
    c.cleanup(() => { [...loops].forEach(stopLoop); amb.length = 0; if (hum) try { hum.o2.stop(); } catch (e) {} });

    /* ---------- 상태 ---------- */
    let state = 'aim', dir = TST && TST.dir !== undefined ? TST.dir : 1, yaw = Math.atan2(-LANES[dir].ux, -LANES[dir].uz), yawGoal = yaw, pwr = 0, held = false, inZone = false;
    let shot = null, v0 = 0, tm = 0, tEnd = 0, sNow = 0, wasFast = false, decelSaid = false, resT = 0, shake = 0, camShake = 0, ended = false, lastShot = null, fxT = 0, alignFrom = 0, rec = null, chargeT = 0, idleT = 0;
    const chairAt = s => { const L = LANES[dir], p = D.at(L, s); CHR.g.position.set(p.x, 0, p.z); };
    chairAt(0); CHR.g.rotation.y = yaw;
    CHR.casters.forEach(q => { q.rotation.y = Math.random() * 6.28; });
    const setDir = (i, quiet) => { if (state !== 'aim' || ended || i === dir && !quiet) return; dir = i; yawGoal = Math.atan2(-LANES[i].ux, -LANES[i].uz); if (!quiet) { SFX.dir(); fxDir(i); } paint(); };
    const paint = () => {
      dirBtns.forEach((b, i) => { b.classList.toggle('on', i === dir); b.disabled = state !== 'aim'; });
      pw.disabled = !(state === 'aim' || state === 'charge'); pw.classList.toggle('on', state === 'charge');
      lines.forEach((q, i) => { const sel = i === dir, mv = state !== 'aim' && state !== 'charge'; q.m.material.opacity = mv ? .1 : sel ? .95 : .28; q.m.material.color.setHex(sel ? 0xbff6ff : 0xffffff); q.ar.material.opacity = mv ? .12 : sel ? 1 : .35; q.ar.material.color.setHex(sel ? 0xbff6ff : 0xffffff); });
      status(state === 'aim' ? (touch ? '방향을 고르고, 힘 버튼을 꾹 눌렀다 떼기' : '방향(← ↑ →) 고르고, 스페이스나 마우스를 꾹') : state === 'charge' ? '흰 표시가 금색에 들어오면 떼기!' : state === 'move' ? '의자가 굴러갑니다…' : state === 'done' || state === 'align' ? '자리 정렬 완료!' : '다시 준비 중…');
    };
    const startCharge = () => { if (state !== 'aim' || c.over || ended) return; state = 'charge'; held = true; pwr = 0; chargeT = 0; inZone = false; SFX.charge(); fxCharge(); paint(); };
    const cancelCharge = () => { if (state !== 'charge') return; state = 'aim'; held = false; pwr = 0; ghost.visible = false; paint(); };
    const release = () => {
      if (state !== 'charge' || c.over || ended) return; held = false; ghost.visible = false;
      tries--; showTries(); shot = D.shot(MAP, OBS, TI, dir, pwr, relax); lastShot = { dir, pw: +pwr.toFixed(4), code: shot.code, s: +shot.s.toFixed(3), want: +shot.want.toFixed(3), kind: shot.kind, err: shot.err === null ? null : +shot.err.toFixed(3) };
      v0 = D.v0Of(shot.want); tEnd = D.tTo(v0, shot.s); tm = 0; sNow = 0; wasFast = false; decelSaid = false; state = 'move';
      SFX.push(pwr); wheel = SFX.wheelOn(); fxRelease(); paint();
    };
    let wheel = null;
    /* ---------- 입력: 방향 ←↑→ / A W D · 스페이스 누르기·떼기 · 마우스(화면 아무 곳) · 버튼 · 터치 ---------- */
    dirBtns.forEach((b, i) => c.on(b, 'pointerdown', e => { e.preventDefault(); e.stopPropagation(); setDir(i); }));
    c.on(pw, 'pointerdown', e => { e.preventDefault(); e.stopPropagation(); try { pw.setPointerCapture(e.pointerId); } catch (er) {} startCharge(); });
    c.on(root, 'pointerdown', e => { if (e.target.closest && e.target.closest('.cu-bar,.cu-info,.cu-tries')) return; e.preventDefault(); startCharge(); });
    c.on(window, 'pointerup', () => { if (state === 'charge') release(); });
    c.on(window, 'pointercancel', cancelCharge); c.on(window, 'blur', cancelCharge);
    c.on(window, 'keydown', e => {
      if (/^(Arrow|Space)/.test(e.code)) e.preventDefault(); if (e.repeat) return;
      if (e.code === 'ArrowLeft' || e.code === 'KeyA') setDir(0); else if (e.code === 'ArrowUp' || e.code === 'KeyW') setDir(1); else if (e.code === 'ArrowRight' || e.code === 'KeyD') setDir(2);
      else if (e.code === 'Space') startCharge();
    });
    c.on(window, 'keyup', e => { if (e.code === 'Space' && state === 'charge') release(); });
    document.addEventListener('visibilitychange', cancelCharge); c.cleanup(() => document.removeEventListener('visibilitychange', cancelCharge));

    /* ---------- 판정 처리(한 번만) ---------- */
    const resolve = () => {
      stopLoop(wheel); wheel = null; const code = shot.code;
      if (shot.bumped) { const vHit = Math.max(0, v0 - D.PHY.DECEL * tEnd); shake = .5; camShake = Math.min(.35, .08 + vHit * .03); const p = CHR.g.position, L = LANES[dir]; if (shot.kind === 'obstacle') { SFX.crash(vHit); spark(p.x + L.ux * .7, .9, p.z + L.uz * .7, 0xffd08a, 14, 3, .5, .3); } else { SFX.tap(); spark(p.x + L.ux * .6, 1.2, p.z + L.uz * .6, 0xffffff, 6, 1.5, .35, .25); } }
      else SFX.squeak();
      if (code === 'SUCCESS') {
        state = 'align'; alignFrom = CHR.g.rotation.y; resT = 0; ended = true; c.pause(true); SFX.arrive(); paint(); FS.from = CHR.g.position.clone(); tag.visible = false; { const [x, y] = chairP(.3); wave(CHR.g.position.x, CHR.g.position.z, 1.8, 0x9effb8, .4); FXL.flare(x, y - 20, 90, 'green', .35, .7); } fxEnd(true, 'SUCCESS');
      } else {
        state = 'result'; resT = 0; SFX.miss(); ringFlash = .9; paint();
        say(D.FAIL_TEXT[code], 'bad', tries > 0 ? `남은 기회 ${tries}번 · 같은 책상에 다시!` : '');
        fxMiss(); if (tries <= 0) { ended = true; c.pause(true); toastT = .01; fxEnd(false, code); c.after(2650, () => { keepShot(); c.fail(failMsg()); }); }
      }
    };
    let ringFlash = 0, okT = -1, camOv = null;
    /* 시간이 다 되는 순간(남은 .06초): 어차피 끝난 판이면 내 끝 장면으로. 성공으로 멈추기 직전이면 그대로 둠 */
    const timeOut = () => { const left = c.limit - c.elapsed(); if (ended || c.over || left > 60) return; if (state === 'move' && shot.code === 'SUCCESS' && (tEnd - tm) / (c.speed || 1) * 1000 < left) return; ended = true; c.pause(true); stopLoop(wheel); wheel = null; held = false; ghost.visible = false; gauge.classList.remove('hot'); toastT = .01; if (state !== 'recover') state = 'frozen'; FS.mark = null; fxEnd(false, 'time'); c.after(2650, () => { keepShot(); c.fail(failMsg()); }); };

    /* ---------- 테스트 연결(검수용) ---------- */
    if (TST && window.__toegun) {
      const api = window.__toegun.curling = {
        st: () => ({ st: !ended ? 'play' : FS.won ? 'won' : 'fail', t: +FS.t.toFixed(2), endT: Math.max(0, FS.end), ready: true, map: MAP.id, left: c.limit - c.elapsed(), parts: FXL.P.length, shots: FS.log.length, folk: folk.map(o => [o.id, Math.round(o.px), Math.round(o.py), Math.round(o.hh)]), spots: SPOT.length }),
        hits: () => [0, 1, 2].map(i => { const q = D.sweep(MAP, OBS, i, D.PHY.RC); return [q.kind, +D.pwOf(q.s).toFixed(3)]; }),
        info: () => ({ map: MAP.id, name: MAP.name, target: TI, chair: CD.id, light: LIGHT, obs: OBS.map(o => ({ type: o.type, x: o.x, z: o.z, rot: o.rot })), fallback: LAY.fallback, zones: Z, charge: CH, speed: c.speed, tries, state, dir, pw: pwr, last: lastShot, used: [...W.used], lanes: LANES.map(L => +L.D.toFixed(3)), chairPos: [+CHR.g.position.x.toFixed(3), +CHR.g.position.z.toFixed(3)], yaw: +CHR.g.rotation.y.toFixed(3), anims: W.anims.map(a => a.kind) }),
        dbg: () => { const o = []; scene.traverse(q => { if (q.isSprite && q.visible && q.material.opacity > .05 && q.position.y < .5) o.push([q.type, q.scale.x.toFixed(2), q.position.x.toFixed(1), q.position.y.toFixed(1), q.position.z.toFixed(1), q.material.opacity, q.material.color && q.material.color.getHexString(), q.parent === scene]); }); return o; },
        cam: (p, l, fov) => { camOv = p ? { p, l, fov } : null; },
        screen: (x, y, z) => { const v = new T.Vector3(x, y, z).project(cam); return [(v.x + 1) / 2 * 852, (1 - v.y) / 2 * 548]; }
      };
      c.cleanup(() => { if (window.__toegun && window.__toegun.curling === api) delete window.__toegun.curling; });
    }
    showTries(); paint(); if (folk.length) talk(Math.floor(Math.random() * folk.length), any(['금색에서 떼요!', '의자 컬링이다!', '살살, 딱 금색까지!']), 2.4);

    /* ---------- 매 프레임 ---------- */
    let t = 0;
    c.frame(dt => {
      t += dt; dt = Math.min(dt, .05); timeOut();
      for (const a of anims) a.f(t, dt);
      /* 안내선 흐름 · 목표 원 맥동 · 가까워지면 밝게 */
      lines.forEach((q, i) => { q.t.offset.y = -(t * (i === dir ? 1.6 : .7)) % 1; });
      const near = state === 'move' ? clamp(1 - Math.abs(sNow - LANES[TI].D) / 4, 0, 1) * (dir === TI ? 1 : 0) : 0;
      const pulse = .5 + .5 * Math.sin(t * 3.2);
      if (state !== 'align' && state !== 'done') { const col = ringFlash > 0 ? RED : RING_COL; ring.material.color.copy(col); disc.material.color.copy(col); halo.material.color.copy(col); }
      ring.material.opacity = .78 + .2 * pulse + near * .1; disc.material.opacity = .12 + .06 * pulse + near * .14; halo.material.opacity = .08 + .1 * pulse + near * .2; ringGlow.material.opacity = .16 + .08 * pulse + near * .25;
      halo.scale.setScalar(1 + .04 * pulse); if (ringFlash > 0) ringFlash -= dt;
      tick.material.opacity = .45 + .35 * pulse; tag.position.y = 3.0 + Math.sin(t * 2) * .06;
      if (toastT > 0) { toastT -= dt; if (toastT <= 0) toast.classList.remove('show'); }
      /* 의자 */
      const top = CHR.top; let lean = 0, bob = 0, sway = 0;
      if (state === 'aim') { idleT += dt; sway = Math.sin(idleT * 1.4) * .035; }
      if (state === 'aim' || state === 'charge') {
        const dy = Math.atan2(Math.sin(yawGoal - CHR.g.rotation.y), Math.cos(yawGoal - CHR.g.rotation.y)); CHR.g.rotation.y += dy * Math.min(1, dt * 10);
        CHR.casters.forEach((q, i) => { if (Math.abs(dy) > .02) q.rotation.y += dy * .3 + Math.sin(t * 7 + i) * .01; });
      }
      if (state === 'charge') {
        chargeT += dt; pwr = Math.min(1, chargeT / CH); lean = -.08 * pwr; bob = -.03 * pwr + Math.sin(t * 40) * .004 * pwr; if (!RM) sway = Math.sin(t * 52) * .03 * pwr * pwr;
        const zin = pwr >= Z.lo && pwr <= Z.hi; if (zin && !inZone) SFX.zone(); inZone = zin; gauge.classList.toggle('hot', zin); SFX.gaugeTick(pwr);
        const pr = D.sweep(MAP, OBS, dir, D.PHY.RC), ps = Math.min(D.distOf(pwr), pr.s), gp = D.at(LANES[dir], ps); ghost.visible = true; ghost.position.set(gp.x, .028, gp.z); ghost.material.color.setHex(zin && dir === TI ? 0xfff3c8 : 0xffffff);
      } else gauge.classList.remove('hot');
      needle.style.left = pc(pwr); fillEl.style.width = pc(pwr);
      if (state === 'move') {
        tm += dt; const sPrev = sNow; sNow = D.sAt(v0, tm, shot.s); const ds = sNow - sPrev, v = Math.max(0, v0 - D.PHY.DECEL * tm);
        chairAt(sNow); CHR.wheels.forEach(w => { w.rotation.x -= ds / .075; }); CHR.casters.forEach(q => { q.rotation.y += (0 - Math.atan2(Math.sin(q.rotation.y), Math.cos(q.rotation.y))) * Math.min(1, dt * 12); });
        lean = clamp(v / 12, 0, 1) * .07 - (v < 2.5 ? (2.5 - v) / 2.5 * .05 : 0); bob = Math.sin(sNow * 9) * .012 * Math.min(1, v / 3);
        if (v > 7.5 && !wasFast) { wasFast = true; SFX.fast(); } if (v > 6 && Math.random() < dt * 20) { const p = CHR.g.position; puff(p.x + (Math.random() - .5) * .9, p.z - LANES[dir].uz * .6 + (Math.random() - .5) * .4); }
        if (v < 2.6 && !decelSaid && tm < tEnd - .1) { decelSaid = true; SFX.decel(); }
        if (wheel) { wheel.g.gain.setTargetAtTime(opt.muted ? 0 : Math.min(.06, v * .006), actx.currentTime, .05); wheel.fl.frequency.setTargetAtTime(500 + v * 120, actx.currentTime, .05); }
        if (tm >= tEnd) { chairAt(shot.s); sNow = shot.s; resolve(); }
      }
      if (state === 'align') {
        /* 원 안에 멈춘 경우만: 제자리에서 모니터 쪽(책상 정면)으로 돌려 앉힘 — 위치는 그대로 */
        resT += dt; const k2 = Math.min(1, resT / .35), e = k2 * k2 * (3 - 2 * k2); CHR.g.rotation.y = alignFrom + (0 - alignFrom) * e;
        if (k2 >= 1) { state = 'done'; okT = 0; SFX.align(); SFX.done(); ring.material.color.copy(GREEN); disc.material.color.copy(GREEN); halo.material.color.copy(GREEN); check.visible = true; check.position.set(TGT.x, 2.6, TGT.z); spark(TGT.x, .3, TGT.z, 0xF2BB66, 34, 3.4, .9, .32); say('자리 정렬 성공!', 'good', `${MAP.name} · ${D.DIR_KO[TI]} 책상`); paint(); c.after(2350, () => { keepShot(); c.win(); }); }
      }
      if (state === 'done') { okT += dt; if (okT > .8) toast.classList.remove('show'); { const u = clamp((okT - .06) / .34, 0, 1), e = u * u * (3 - 2 * u), dk = MAP.desks[TI]; if (FS.from) CHR.g.position.set(FS.from.x + (dk[0] - FS.from.x) * e, 0, FS.from.z + (dk[1] - .22 - FS.from.z) * e); if (u >= 1 && !FS.tuck) { FS.tuck = 1; fxTuck(); } } bob = Math.max(0, Math.sin(okT * 9)) * .06 * Math.max(0, 1 - okT * 1.5); check.material.opacity = Math.min(1, okT * 4); check.position.y = 2.6 + Math.min(.5, okT * .8); }
      if (state === 'result') {
        resT += dt; if (shake > 0) { shake -= dt; sway = Math.sin(resT * 50) * .06 * shake * 2; }
        else if (shot.code === 'UNDER' || shot.code === 'ALIGN') sway = Math.sin(resT * 6) * .05 * Math.max(0, 1 - resT);
        if (resT > .95 && tries > 0 && !ended) { FS.mark = null; state = 'recover'; rec = { s: sNow, t: 0 }; SFX.back(); paint(); }
      }
      if (state === 'recover') {
        rec.t += dt; const k2 = Math.min(1, rec.t / .6), e = k2 < .5 ? 2 * k2 * k2 : 1 - Math.pow(-2 * k2 + 2, 2) / 2, s2 = rec.s * (1 - e), ds = s2 - sNow; sNow = s2; chairAt(s2); CHR.wheels.forEach(w => { w.rotation.x -= ds / .075; });
        if (k2 >= 1) { state = 'aim'; sNow = 0; pwr = 0; shot = null; paint(); wave(D.START.x, D.START.z, 1.4, 0xffffff, .4); if (tries === 1 && !FS.lastOn && !ended) lastOne(); }
      }
      top.rotation.x = lean; top.position.y = bob; top.rotation.y = sway;
      if (shake > 0 && state === 'result') CHR.g.position.x += Math.sin(t * 60) * .02 * shake;
      if (CHR.g.userData.shadow) CHR.g.userData.shadow.material.opacity = .5 - Math.abs(bob) * 2;
      /* 효과 */
      for (let i = fx.length - 1; i >= 0; i--) { const f = fx[i]; f.t += dt; f.vy -= 6 * dt; f.s.position.x += f.vx * dt; f.s.position.y = Math.max(.05, f.s.position.y + f.vy * dt); f.s.position.z += f.vz * dt; f.s.material.opacity = .9 * (1 - f.t / f.life); if (f.t >= f.life) { scene.remove(f.s); f.s.material.dispose(); fx.splice(i, 1); } }
      for (let i = dust.length - 1; i >= 0; i--) { const q = dust[i]; q.t += dt; q.s.scale.setScalar(.4 + q.t * 1.2); q.s.material.opacity = .28 * (1 - q.t / .6); if (q.t > .6) { scene.remove(q.s); q.s.material.dispose(); dust.splice(i, 1); } }
      /* 카메라: 정면 사선 고정 + 아주 약한 추적 · 성공 순간 살짝 가까이 · 충돌 때 짧게 흔들림 */
      const cx = CHR.g.position.x * .12, zoom = state === 'done' ? Math.min(1, okT * 2) : 0;
      cam.position.set(CAM0.x + cx + (camShake > 0 && !RM ? (Math.random() - .5) * camShake : 0), CAM0.y - zoom * .8 - FS.cz * .35, CAM0.z - zoom * 1.6 - FS.cz); if (camShake > 0) camShake = Math.max(0, camShake - dt * .8);
      cam.lookAt(LOOK0.x + cx * .6, LOOK0.y, LOOK0.z);
      if (camOv) { cam.position.set(...camOv.p); cam.lookAt(...camOv.l); if (camOv.fov && cam.fov !== camOv.fov) { cam.fov = camOv.fov; cam.updateProjectionMatrix(); } }
      fx3d(); k.render(); fxDraw();
    });
  } });
