/* 2차 내기 다트(darts) v6.3 — 3D 장면: 원목 과녁 · 다트 10종 · 가구·장식 60종 · 맵 5종 · 환경 움직임.
   공용 g3/K3(Three.js r128) 위에서 코드로 모델링(이미지 파일 없음). 과녁 앞면은 z = 0 평면, 반지름 1 = 40u(검은 테두리 끝). */
const DA_ART = (() => {
  const S = 1 / 40;                 // 과녁 단위 u → 월드
  const BR = 1;                     // 과녁 반지름(40u)
  const FACE = 38 * S;              // 점수 구간 바깥(흰 끝)
  const WALL_Z = -.46;
  const P = { red: '#B8402F', yel: '#F2BB66', grn: '#3D755D', wht: '#FFFDF8', ink: '#241C1A', gold: '#E9B44C', navy: '#22305a', purple: '#5a3a82' };

  /* ---------- 다트 10종(외형만 — 판정 차이 없음) ---------- */
  const LOOKS = [
    { name: '클래식 레드', barrel: 0xb8bcc4, metal: .85, groove: 0x50545c, shaft: 0x1d1d22, fl: ['#C7352B', '#FFFDF8'], pat: 'stripe' },
    { name: '로열 블루', barrel: 0x9aa4b8, metal: .85, groove: 0x2a3550, shaft: 0x24305a, fl: ['#2D5DC8', '#F2BB66'], pat: 'chev' },
    { name: '골드 챔피언', barrel: 0xd9a63a, metal: .9, groove: 0x7a5418, shaft: 0x2a2116, fl: ['#E9B44C', '#3a2a10'], pat: 'star' },
    { name: '실버 메탈', barrel: 0xd8dce4, metal: 1, groove: 0x6b7280, shaft: 0x9aa0aa, fl: ['#C9CED8', '#4b5563'], pat: 'solid2' },
    { name: '블랙 프로', barrel: 0x2c2c32, metal: .7, groove: 0x8a8f99, shaft: 0x111114, fl: ['#18181c', '#e33d3d'], pat: 'flame' },
    { name: '에메랄드 그린', barrel: 0x9fb4aa, metal: .8, groove: 0x1f5a44, shaft: 0x1b3d31, fl: ['#2E9A6E', '#E8F5EE'], pat: 'dot' },
    { name: '퍼플 클래식', barrel: 0xb7a9c9, metal: .8, groove: 0x4b2f6e, shaft: 0x3a2556, fl: ['#7A4FB5', '#F2BB66'], pat: 'check' },
    { name: '오렌지 스포츠', barrel: 0xc4c8cf, metal: .85, groove: 0x7a3d12, shaft: 0x2a1a10, fl: ['#F07A22', '#111'], pat: 'wing' },
    { name: '지력상사 로고', barrel: 0xc9ced8, metal: .85, groove: 0x22305a, shaft: 0x22305a, fl: ['#22305a', '#F2BB66'], pat: 'logo' },
    { name: '프리미엄 화이트 골드', barrel: 0xf3efe6, metal: .55, groove: 0xc9962e, shaft: 0xd9a63a, fl: ['#FFFDF8', '#D9A63A'], pat: 'gold' }];

  /* ---------- 공통 도구 ---------- */
  function kit(k) {
    const { T, M } = k, q = { T, k, M, anims: [], used: new Set(), lights: [] };
    q.box = (w, h, d, m, x, y, z, p) => k.box(w, h, d, m, x, y, z, p);
    q.rb = (w, h, d, r, m, x, y, z, p, seg) => k.rb(w, h, d, r, m, x, y, z, p, seg);
    q.cyl = (r1, r2, h, m, x, y, z, p, seg) => k.cyl(r1, r2, h, m, x, y, z, p, seg);
    q.put = (geo, m, x, y, z, p) => k.put(geo, m, x, y, z, p);
    q.G = (x, y, z, p) => { const g = new T.Group(); g.position.set(x || 0, y || 0, z || 0); (p || k.scene).add(g); return g; };
    q.ctex = (w, h, draw) => { const cn = document.createElement('canvas'); cn.width = w; cn.height = h; draw(cn.getContext('2d'), cn); const t = new T.CanvasTexture(cn); t.encoding = T.sRGBEncoding; t.anisotropy = 4; return t; };
    q.basic = (tex, o) => new T.MeshBasicMaterial(Object.assign({ map: tex, toneMapped: false }, o));
    q.std = (tex, o) => new T.MeshStandardMaterial(Object.assign({ map: tex, roughness: .8 }, o));
    q.plane = (w, h, m, x, y, z, p) => { const me = new T.Mesh(new T.PlaneGeometry(w, h), m); me.position.set(x, y, z); me.receiveShadow = true; (p || k.scene).add(me); return me; };
    q.glow = (col, size, op, x, y, z, p) => { const s = K3.glow(col, size, op); s.position.set(x, y, z); (p || k.scene).add(s); return s; };
    q.anim = (n, f) => q.anims.push({ n, f });
    const mc = {}; q.m = (v, o) => { const key = v + JSON.stringify(o || {}); return mc[key] || (mc[key] = M(v, o)); };
    q.metal = v => q.m(v, { roughness: .28, metalness: .85 });
    q.emis = (v, i) => new T.MeshStandardMaterial({ color: v, emissive: v, emissiveIntensity: i === undefined ? 1 : i, roughness: .5 });
    q.text = (w, h, draw) => q.ctex(w, h, draw);
    return q;
  }
  const font = (px, w) => `${w || 800} ${px}px "IBM Plex Sans KR", "Malgun Gothic", sans-serif`;

  /* ---------- 과녁(원목 사각 판 · 검은 링 · 섬유 질감 · 금속 철사 · 나사 4) ---------- */
  let faceTex = null;
  function faceCanvas() {
    const N = 1024, cn = document.createElement('canvas'); cn.width = cn.height = N; const g = cn.getContext('2d'), c = N / 2, px = u => u / 40 * c;
    let sd = 1337; const rnd = () => (sd = sd * 16807 % 2147483647) / 2147483647;
    g.fillStyle = P.ink; g.fillRect(0, 0, N, N);
    for (const [u, col] of [[40, P.ink], [38, '#EDE3CC'], [26, '#2C6A4C'], [14, '#E59A26'], [5, '#B3261A']]) { g.fillStyle = col; g.beginPath(); g.arc(c, c, px(u), 0, 7); g.fill(); }
    /* 섬유(사이잘) 결: 중심에서 바깥으로 뻗는 짧은 결 */
    for (let i = 0; i < 52000; i++) { const a = rnd() * 6.2832, rr = Math.sqrt(rnd()) * px(39.6), x = c + Math.cos(a) * rr, y = c + Math.sin(a) * rr, l = 2 + rnd() * 4, dark = rnd() < .55;
      g.strokeStyle = dark ? `rgba(30,18,10,${(.05 + rnd() * .1).toFixed(3)})` : `rgba(255,248,230,${(.05 + rnd() * .12).toFixed(3)})`; g.lineWidth = 1; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke(); }
    /* 십자 홈 */
    g.fillStyle = 'rgba(20,14,10,.38)'; g.fillRect(c - px(38), c - 1.5, px(76), 3); g.fillRect(c - 1.5, c - px(38), 3, px(76));
    /* 구간 경계 그늘(입체감) */
    for (const u of [38, 26, 14, 5]) { g.strokeStyle = 'rgba(0,0,0,.28)'; g.lineWidth = 5; g.beginPath(); g.arc(c, c, px(u) - 2.5, 0, 7); g.stroke(); }
    return cn;
  }
  function board(q) {
    const { T, k } = q, g = q.G(0, 0, 0);
    const wood = q.m(0x8a5a36, { roughness: .55 }), woodD = q.m(0x5e3a20, { roughness: .6 }), ink = q.m(0x1c1614, { roughness: .7 }), steel = q.metal(0xc9ccd2);
    /* 원목 사각 판 + 모서리 몰딩 */
    q.rb(2.62, 2.62, .16, .05, wood, 0, 0, WALL_Z + .1, g, 2); q.rb(2.36, 2.36, .04, .02, woodD, 0, 0, WALL_Z + .19, g);
    q.rb(2.3, 2.3, .03, .015, wood, 0, 0, WALL_Z + .215, g);
    /* 나사 4 */
    for (const [x, y] of [[-1.13, -1.13], [1.13, -1.13], [-1.13, 1.13], [1.13, 1.13]]) { const s = q.cyl(.05, .05, .03, steel, x, y, WALL_Z + .2, g, 18); s.rotation.x = Math.PI / 2; const sl = q.box(.07, .012, .01, q.m(0x555a62), x, y, WALL_Z + .217, g); sl.rotation.z = .6; }
    /* 과녁 몸통(검정) · 두꺼운 검은 링 */
    const body = q.cyl(1.1, 1.12, .3, ink, 0, 0, -.166, g, 96); body.rotation.x = Math.PI / 2;
    const ring = q.put(new T.TorusGeometry(1.04, .07, 14, 120), q.m(0x151110, { roughness: .45 }), 0, 0, -.01, g); ring.scale.z = .7;
    /* 앞면(섬유 질감) — z = 0 */
    if (!faceTex) { faceTex = new T.CanvasTexture(faceCanvas()); faceTex.encoding = T.sRGBEncoding; faceTex.anisotropy = 8; }
    const face = new T.Mesh(new T.CircleGeometry(BR, 128), new T.MeshStandardMaterial({ map: faceTex, roughness: .96, metalness: 0 })); face.receiveShadow = true; g.add(face);
    /* 금속 철사(구간 경계) */
    for (const u of [5, 14, 26, 38]) { const w = q.put(new T.TorusGeometry(u * S, .005, 6, 160), steel, 0, 0, .004, g); w.castShadow = false; }
    /* 판 테두리 하이라이트(구간 강조용 링 — 명중 때 잠깐 빛남) */
    const hl = new T.Mesh(new T.RingGeometry(0, 1, 96, 1), new T.MeshBasicMaterial({ color: 0xfff2c0, transparent: true, opacity: 0, depthWrite: false, toneMapped: false, blending: T.AdditiveBlending })); hl.position.z = .006; g.add(hl);
    return { g, face, hl, body };
  }

  /* ---------- 다트(촉 · 배럴 · 홈 · 샤프트 · 플라이트) — 촉 끝이 원점, 꼬리는 +z ---------- */
  const flCache = {};
  function flightTex(q, L) {
    const key = L.name; if (flCache[key]) return flCache[key];
    return flCache[key] = q.ctex(128, 128, g => {
      const [a, b] = L.fl; g.fillStyle = a; g.fillRect(0, 0, 128, 128); g.fillStyle = b;
      if (L.pat === 'stripe') { g.fillRect(0, 40, 128, 16); g.fillRect(0, 80, 128, 10); }
      else if (L.pat === 'chev') for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(10, 30 + i * 30); g.lineTo(64, 10 + i * 30); g.lineTo(118, 30 + i * 30); g.lineTo(118, 42 + i * 30); g.lineTo(64, 22 + i * 30); g.lineTo(10, 42 + i * 30); g.fill(); }
      else if (L.pat === 'star') { g.translate(64, 64); g.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 18 : 44, an = i * Math.PI / 5 - Math.PI / 2; g.lineTo(Math.cos(an) * r, Math.sin(an) * r); } g.fill(); g.setTransform(1, 0, 0, 1, 0, 0); }
      else if (L.pat === 'solid2') { const gr = g.createLinearGradient(0, 0, 128, 128); gr.addColorStop(0, '#f2f4f8'); gr.addColorStop(.5, a); gr.addColorStop(1, b); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); }
      else if (L.pat === 'flame') { for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(10 + i * 24, 128); g.quadraticCurveTo(i * 24 - 4, 70, 22 + i * 24, 20 + (i % 2) * 20); g.quadraticCurveTo(30 + i * 24, 70, 34 + i * 24, 128); g.fill(); } }
      else if (L.pat === 'dot') for (let y = 12; y < 128; y += 26) for (let x = 12 + (y / 26 % 2) * 13; x < 128; x += 26) { g.beginPath(); g.arc(x, y, 6, 0, 7); g.fill(); }
      else if (L.pat === 'check') for (let y = 0; y < 128; y += 32) for (let x = (y / 32 % 2) * 32; x < 128; x += 64) g.fillRect(x, y, 32, 32);
      else if (L.pat === 'wing') { g.beginPath(); g.moveTo(0, 128); g.lineTo(128, 20); g.lineTo(128, 56); g.lineTo(0, 128); g.fill(); g.fillRect(0, 100, 128, 8); }
      else if (L.pat === 'logo') { g.fillRect(0, 0, 128, 12); g.fillRect(0, 116, 128, 12); g.font = font(38, 900); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('지력', 64, 66); }
      else if (L.pat === 'gold') { g.lineWidth = 7; g.strokeStyle = b; g.strokeRect(8, 8, 112, 112); g.beginPath(); g.moveTo(8, 120); g.lineTo(120, 8); g.stroke(); }
      g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 4; g.strokeRect(2, 2, 124, 124);
    });
  }
  function dart(q, L) {
    const { T } = q, g = new T.Group(), spin = new T.Group(); g.add(spin);
    const tip = q.metal(0xdfe3ea), bar = q.m(L.barrel, { roughness: .3, metalness: L.metal }), gr = q.m(L.groove, { roughness: .4, metalness: .6 }), sh = q.m(L.shaft, { roughness: .35, metalness: .2 });
    const along = (geo, m, z) => { geo.rotateX(Math.PI / 2); const me = new T.Mesh(geo, m); me.position.z = z; me.castShadow = true; spin.add(me); return me; };
    along(new T.ConeGeometry(.011, .13, 10), tip, .065).rotation.x = Math.PI;      // 촉(앞 끝이 원점)
    along(new T.CylinderGeometry(.006, .011, .02, 10), tip, .135);
    along(new T.CylinderGeometry(.027, .022, .17, 16), bar, .23);                   // 배럴
    for (let i = 0; i < 5; i++) { const me = new T.Mesh(new T.TorusGeometry(.0255, .0042, 6, 16), gr); me.position.z = .17 + i * .028; spin.add(me); }  // 홈
    along(new T.CylinderGeometry(.013, .02, .03, 12), bar, .33);
    along(new T.CylinderGeometry(.011, .011, .15, 10), sh, .41);                   // 샤프트
    const ft = flightTex(q, L), fm = new T.MeshStandardMaterial({ map: ft, roughness: .55, side: T.DoubleSide });
    const fg = new T.Shape(); fg.moveTo(0, 0); fg.lineTo(.085, .05); fg.lineTo(.09, .16); fg.lineTo(0, .17); fg.lineTo(0, 0);
    const fgeo = new T.ShapeGeometry(fg); { const uv = fgeo.attributes.uv, p = fgeo.attributes.position; for (let i = 0; i < uv.count; i++) uv.setXY(i, p.getX(i) / .09, p.getY(i) / .17); }
    for (let i = 0; i < 4; i++) { const f = new T.Mesh(fgeo, fm); f.rotation.set(Math.PI / 2, 0, 0); const h = new T.Group(); h.add(f); f.position.set(.006, 0, 0); h.rotation.z = i * Math.PI / 2; h.position.z = .4; f.castShadow = true; f.rotation.order = 'XYZ'; const w = new T.Group(); w.add(h); spin.add(w); }
    return { g, spin };
  }

  /* ---------- 가구 · 장식 60종 ---------- */
  const PROPS = []; const PI = {};
  const def = (id, cat, name, fn) => { PI[id] = PROPS.length; PROPS.push({ id, cat, name, fn }); };
  const txtPlane = (q, w, h, cw, chh, draw, o) => q.plane(w, h, new q.T.MeshStandardMaterial(Object.assign({ map: q.ctex(cw, chh, draw), roughness: .7 }, o)), 0, 0, 0);
  /* 다트 소품 10 */
  def('dart_cup', 'dart', '메시 다트 컵', (q, g, o) => { const m = q.m(0x2a2a30, { roughness: .4, metalness: .6 }); const c = q.cyl(.16, .13, .3, new q.T.MeshStandardMaterial({ color: 0x3a3a44, metalness: .7, roughness: .35, wireframe: true }), 0, .15, 0, g, 18); q.cyl(.13, .13, .02, m, 0, .01, 0, g, 18); q.put(new q.T.TorusGeometry(.16, .012, 6, 24), m, 0, .3, 0, g).rotation.x = Math.PI / 2;
    (o.darts || [0, 1, 2]).forEach((li, i) => { const d = dart(q, LOOKS[li]); d.g.scale.setScalar(.9); d.g.position.set(-.06 + i * .06, .05, .02 * (i - 1)); d.g.rotation.set(-Math.PI / 2 + (i - 1) * .18, 0, (i - 1) * .2); g.add(d.g); }); });
  def('dart_case', 'dart', '다트 케이스', (q, g) => { q.rb(.62, .14, .32, .04, q.m(0x1e1e24, { roughness: .5 }), 0, .07, 0, g); q.rb(.64, .03, .34, .015, q.metal(0x9aa0aa), 0, .13, 0, g); q.box(.12, .04, .04, q.metal(0xc9a24a), 0, .1, .17, g); });
  def('chalkboard', 'dart', '점수 칠판', (q, g) => { q.rb(.95, 1.2, .06, .02, q.m(0x7a5230), 0, 0, 0, g); const p = txtPlane(q, .85, 1.08, 170, 216, x => { x.fillStyle = '#20302a'; x.fillRect(0, 0, 170, 216); x.strokeStyle = 'rgba(255,255,255,.75)'; x.lineWidth = 2; x.beginPath(); x.moveTo(85, 30); x.lineTo(85, 210); x.moveTo(8, 34); x.lineTo(162, 34); x.stroke(); x.fillStyle = 'rgba(255,255,255,.85)'; x.font = font(18); x.textAlign = 'center'; x.fillText('김사원', 44, 25); x.fillText('지부장', 126, 25); x.font = font(16, 600); ['60', '41', '20', '11'].forEach((s, i) => x.fillText(s, 44, 64 + i * 34)); ['55', '35', '15'].forEach((s, i) => x.fillText(s, 126, 64 + i * 34)); }); p.position.z = .035; g.add(p); q.box(.8, .04, .08, q.m(0x7a5230), 0, -.6, .05, g); q.box(.1, .025, .03, q.m(0xffffff), -.2, -.57, .07, g); });
  def('dart_stand', 'dart', '다트 스탠드', (q, g, o) => { const w = q.m(0x6b4426); q.rb(.36, .06, .2, .02, w, 0, .03, 0, g); q.box(.03, .32, .03, w, 0, .2, -.06, g); q.rb(.36, .05, .12, .02, w, 0, .34, -.05, g); [0, 1, 2].forEach(i => { const d = dart(q, LOOKS[(o.dl || 3) + i]); d.g.scale.setScalar(.8); d.g.position.set(-.11 + i * .11, .38, -.05); d.g.rotation.x = -Math.PI / 2; g.add(d.g); }); });
  def('flight_box', 'dart', '플라이트 상자', (q, g) => { q.rb(.34, .1, .24, .02, q.m(0xC7352B), 0, .05, 0, g); const p = txtPlane(q, .3, .2, 96, 64, x => { x.fillStyle = '#FFFDF8'; x.fillRect(0, 0, 96, 64); x.fillStyle = '#C7352B'; x.font = font(16); x.textAlign = 'center'; x.fillText('FLIGHTS', 48, 26); x.fillStyle = '#22305a'; x.fillRect(20, 36, 56, 16); }); p.rotation.x = -Math.PI / 2; p.position.set(0, .101, 0); g.add(p); });
  def('sharpener', 'dart', '다트 숫돌', (q, g) => { q.rb(.24, .05, .1, .015, q.m(0x8c8f96, { roughness: .9 }), 0, .025, 0, g); q.rb(.26, .02, .12, .01, q.m(0x5a3a22), 0, .005, 0, g); });
  def('rule_card', 'dart', '규칙 안내판', (q, g) => { q.rb(.52, .7, .03, .015, q.metal(0xc9a24a), 0, 0, 0, g); const p = txtPlane(q, .46, .64, 138, 192, x => { x.fillStyle = '#FFFDF8'; x.fillRect(0, 0, 138, 192); x.fillStyle = '#22305a'; x.font = font(17); x.textAlign = 'center'; x.fillText('다트 규칙', 69, 28); x.font = font(12, 600); x.textAlign = 'left'; ['1. 세 발씩 던진다', '2. 빨강 50 · 노랑 30', '3. 초록 20 · 흰 10', '4. 밖은 0점', '5. 60점 이상 승리'].forEach((s, i) => x.fillText(s, 10, 62 + i * 26)); }); p.position.z = .02; g.add(p); });
  def('score_pad', 'dart', '점수 기록지', (q, g) => { const p = txtPlane(q, .3, .4, 90, 120, x => { x.fillStyle = '#fbf6e8'; x.fillRect(0, 0, 90, 120); x.strokeStyle = '#9db6d8'; for (let y = 20; y < 120; y += 12) { x.beginPath(); x.moveTo(4, y); x.lineTo(86, y); x.stroke(); } x.fillStyle = '#C7352B'; x.font = font(12); x.fillText('20  30  50', 8, 41); }); p.rotation.x = -Math.PI / 2; p.position.y = .006; g.add(p); const pen = q.cyl(.01, .01, .28, q.m(0x22305a), .2, .015, 0, g, 8); pen.rotation.z = Math.PI / 2; pen.rotation.y = .4; });
  def('throw_line', 'dart', '투척선', (q, g) => { const p = q.plane(3.4, .1, new q.T.MeshStandardMaterial({ color: 0xF2BB66, roughness: .6 }), 0, 0, 0, g); p.rotation.x = -Math.PI / 2; p.position.y = .004; const t = txtPlane(q, .7, .14, 140, 28, x => { x.fillStyle = '#F2BB66'; x.fillRect(0, 0, 140, 28); x.fillStyle = '#241C1A'; x.font = font(18); x.textAlign = 'center'; x.fillText('THROW LINE', 70, 21); }); t.rotation.x = -Math.PI / 2; t.position.set(0, .006, .14); g.add(t); });
  def('spare_board', 'dart', '연습용 작은 과녁', (q, g) => { q.cyl(.3, .3, .06, q.m(0x1c1614), 0, 0, 0, g, 40).rotation.x = Math.PI / 2; const f = q.plane(.52, .52, new q.T.MeshStandardMaterial({ map: faceTex || null, color: faceTex ? 0xffffff : 0xdddddd, transparent: true, alphaTest: .01 }), 0, 0, .031, g); f.geometry = new q.T.CircleGeometry(.27, 40); });
  /* 가구 10 */
  def('cabinet', 'furn', '원목 캐비닛', (q, g) => { const w = q.m(0x8a5a36, { roughness: .55 }), d = q.m(0x6a4226); q.rb(1.3, 1.5, .6, .03, w, 0, .75, 0, g); for (const x of [-.32, .32]) { q.rb(.6, 1.3, .03, .01, d, x, .75, .31, g); q.box(.03, .16, .03, q.metal(0xc9a24a), x + (x < 0 ? .24 : -.24), .9, .34, g); } q.rb(1.36, .05, .64, .015, w, 0, 1.52, 0, g); });
  def('shelf', 'furn', '원목 선반', (q, g) => { const w = q.m(0x8a5a36, { roughness: .55 }); q.rb(1.4, .06, .34, .015, w, 0, 0, .17, g); for (const x of [-.55, .55]) { q.box(.04, .2, .04, q.metal(0x2a2a30), x, -.1, .03, g); q.box(.04, .04, .3, q.metal(0x2a2a30), x, -.18, .15, g); } });
  def('desk', 'furn', '원목 책상 · 매트', (q, g) => { const w = q.m(0x8a5a36, { roughness: .5 }); q.rb(5.6, .12, 1.6, .03, w, 0, 0, 0, g); q.rb(3.0, .012, .9, .005, q.m(0x111114, { roughness: .9 }), -.2, .066, .05, g); q.box(5.5, .5, .06, q.m(0x6a4226), 0, -.3, .75, g); });
  def('bench', 'furn', '나무 벤치', (q, g) => { const w = q.m(0xb88a56, { roughness: .6 }); for (let i = 0; i < 3; i++) q.rb(3.0, .05, .14, .02, w, 0, .45, -.16 + i * .16, g); for (const x of [-1.3, 1.3]) q.box(.08, .45, .4, q.m(0x3a3a40), x, .22, 0, g); });
  def('sofa_leather', 'furn', '가죽 소파', (q, g) => { const l = q.m(0x6b3420, { roughness: .35 }); q.rb(2.6, .5, .9, .14, l, 0, .4, 0, g, 3); q.rb(2.6, .7, .28, .12, l, 0, .85, -.34, g, 3); for (const x of [-1.25, 1.25]) q.rb(.3, .62, .9, .12, l, x, .55, 0, g, 3); for (let i = -2; i <= 2; i++) q.put(new q.T.SphereGeometry(.018, 6, 4), q.m(0x3a1a10), i * .45, .95, -.2, g); });
  def('sofa_modern', 'furn', '패브릭 소파', (q, g) => { const f = q.m(0x5f7790, { roughness: .95 }); q.rb(2.8, .42, .9, .1, f, 0, .36, 0, g, 3); q.rb(2.8, .6, .26, .1, f, 0, .8, -.36, g, 3); for (const x of [-1.33, 1.33]) q.rb(.22, .5, .9, .08, f, x, .5, 0, g, 3); q.rb(.5, .36, .14, .06, q.m(0xF2BB66, { roughness: .9 }), -.8, .72, -.18, g, 3); });
  def('coffee_table', 'furn', '커피 테이블', (q, g) => { q.rb(1.6, .06, .8, .03, q.m(0xd8c8b0, { roughness: .3 }), 0, .45, 0, g); for (const [x, z] of [[-.7, -.3], [.7, -.3], [-.7, .3], [.7, .3]]) q.cyl(.025, .025, .44, q.metal(0x2a2a30), x, .22, z, g, 8); q.cyl(.07, .06, .14, q.m(0xfffdf8), .3, .55, .05, g, 16); });
  def('locker', 'furn', '사물함', (q, g, o) => { const n = o.n || 3; for (let i = 0; i < n; i++) { const x = (i - (n - 1) / 2) * .52, c = q.m([0x3f6fa8, 0x4a7ab3, 0x386598][i % 3], { roughness: .4, metalness: .3 }); q.rb(.5, 2.2, .5, .02, c, x, 1.1, 0, g); for (let k = 0; k < 6; k++) q.box(.26, .015, .01, q.m(0x22305a), x, 1.9 - k * .04, .255, g); q.box(.04, .12, .03, q.metal(0xc9ccd2), x + .17, 1.2, .26, g); const tag = txtPlane(q, .16, .08, 48, 24, xx => { xx.fillStyle = '#fffdf8'; xx.fillRect(0, 0, 48, 24); xx.fillStyle = '#22305a'; xx.font = font(16); xx.textAlign = 'center'; xx.fillText('0' + (i + 1), 24, 18); }); tag.position.set(x, 1.55, .256); g.add(tag); } });
  def('side_table', 'furn', '사이드 테이블', (q, g) => { q.cyl(.32, .32, .05, q.m(0x6a4226), 0, .62, 0, g, 24); q.cyl(.04, .04, .6, q.metal(0x2a2a30), 0, .3, 0, g, 8); q.cyl(.22, .22, .03, q.metal(0x2a2a30), 0, .015, 0, g, 18); });
  def('bookcase', 'furn', '책장', (q, g) => { const w = q.m(0x5e3a20); q.rb(1.2, 2.2, .4, .02, w, 0, 1.1, 0, g); const cols = [0x8a2e2e, 0x22305a, 0x3D755D, 0xc9a24a, 0x6b4f8a, 0xe6dccb]; for (let s = 0; s < 4; s++) { q.box(1.1, .03, .36, q.m(0x7a5230), 0, .3 + s * .5, .02, g); let x = -.5; while (x < .48) { const bw = .05 + (x * 31 % .04 + .04) * .5; q.box(bw, .34 + (x * 17 % .08), .26, q.m(cols[Math.floor(Math.abs(x * 97 + s * 3)) % 6]), x + bw / 2, .5 + s * .5, .04, g); x += bw + .008; } } });
  /* 시상 장식 10 */
  const trophy = (q, g, col, sc) => { const m = q.m(col, { roughness: .2, metalness: 1 }); g.scale.setScalar(sc || 1); q.rb(.42, .12, .3, .02, q.m(0x2a2116), 0, .06, 0, g); q.rb(.32, .1, .24, .02, q.m(0x3a2a18), 0, .17, 0, g); q.cyl(.05, .09, .1, m, 0, .27, 0, g, 16); q.cyl(.03, .03, .12, m, 0, .38, 0, g, 12);
    const cup = new q.T.LatheGeometry([[0, 0], [.06, .02], [.12, .1], [.17, .26], [.18, .32], [.16, .33]].map(([x, y]) => new q.T.Vector2(x, y)), 24); q.put(cup, m, 0, .44, 0, g);
    for (const s of [-1, 1]) { const h = q.put(new q.T.TorusGeometry(.07, .015, 6, 14, Math.PI), m, s * .18, .64, 0, g); h.rotation.z = s * -Math.PI / 2; } const gl = q.glow(0xfff2c0, .35, 0, .06, .66, .12, g); return gl; };
  def('trophy_gold', 'award', '금 트로피', (q, g, o) => { const gl = trophy(q, g, 0xE9B44C, o.s); q.anim('트로피 반사', (t) => { gl.material.opacity = Math.max(0, Math.sin(t * 1.3 + (o.ph || 0)) - .7) * 2.2; }); });
  def('trophy_silver', 'award', '은 트로피', (q, g, o) => { trophy(q, g, 0xd0d4dc, o.s || .85); });
  def('trophy_bronze', 'award', '동 트로피', (q, g, o) => { trophy(q, g, 0xb87333, o.s || .75); });
  def('medal_rack', 'award', '메달 걸이', (q, g) => { q.rb(1.0, .1, .06, .02, q.m(0x2a2a30), 0, 0, 0, g); [0xE9B44C, 0xd0d4dc, 0xb87333, 0xE9B44C].forEach((c, i) => { const x = -.36 + i * .24; q.box(.06, .34, .01, q.m([0xC7352B, 0x2D5DC8][i % 2]), x, -.2, .04, g); const md = q.cyl(.07, .07, .02, q.m(c, { roughness: .2, metalness: 1 }), x, -.4, .045, g, 20); md.rotation.x = Math.PI / 2; }); });
  def('plaque', 'award', '상패', (q, g) => { q.rb(.46, .58, .05, .02, q.m(0x5e3a20), 0, 0, 0, g); q.rb(.36, .44, .01, .005, q.m(0xE9B44C, { roughness: .25, metalness: 1 }), 0, 0, .03, g); const p = txtPlane(q, .3, .2, 90, 60, x => { x.fillStyle = '#3a2a10'; x.font = font(14); x.textAlign = 'center'; x.fillText('우수 사원', 45, 22); x.font = font(11, 600); x.fillText('다트 부문', 45, 44); }, { transparent: true }); p.position.z = .037; g.add(p); });
  def('pennant', 'award', '대회 페넌트', (q, g, o) => { const tex = q.ctex(160, 256, x => { x.fillStyle = '#5a3a82'; x.beginPath(); x.moveTo(0, 0); x.lineTo(160, 0); x.lineTo(160, 190); x.lineTo(80, 256); x.lineTo(0, 190); x.fill(); x.strokeStyle = '#E9B44C'; x.lineWidth = 6; x.stroke(); x.fillStyle = '#E9B44C'; x.font = font(42); x.textAlign = 'center'; x.fillText('🏆', 80, 64); x.font = font(19); x.fillText('지력상사', 80, 108); x.fillText('다트 챌린지', 80, 134); x.font = font(20); x.fillText('★ ★ ★', 80, 172); });
    const geo = new q.T.PlaneGeometry(.62, 1.0, 6, 10), m = new q.T.MeshStandardMaterial({ map: tex, transparent: true, alphaTest: .4, side: q.T.DoubleSide, roughness: .85 }), me = q.put(geo, m, 0, -.5, .02, g); q.cyl(.012, .012, .74, q.metal(0xc9a24a), 0, 0, .03, g, 8).rotation.z = Math.PI / 2;
    const p0 = geo.attributes.position.array.slice(); q.anim('깃발 흔들림', t => { const a = geo.attributes.position; for (let i = 0; i < a.count; i++) { const y = p0[i * 3 + 1], w = (.5 - y) * .02; a.setZ(i, Math.sin(t * 2.2 + p0[i * 3] * 5 + y * 3 + (o.ph || 0)) * w); } a.needsUpdate = true; }); });
  def('podium', 'award', '시상대', (q, g) => { const m = q.m(0xfffdf8, { roughness: .5 }), tm = q.m(0x22305a); [[0, .7, '1'], [-1.0, .48, '2'], [1.0, .34, '3']].forEach(([x, h, n]) => { q.rb(.98, h, .8, .02, m, x, h / 2, 0, g); q.box(.98, .05, .81, tm, x, h - .03, 0, g); const t = txtPlane(q, .34, .34, 64, 64, xx => { xx.fillStyle = '#E9B44C'; xx.beginPath(); xx.arc(32, 32, 30, 0, 7); xx.fill(); xx.fillStyle = '#22305a'; xx.font = font(40); xx.textAlign = 'center'; xx.fillText(n, 32, 46); }, { transparent: true }); t.position.set(x, h * .5, .405); g.add(t); }); });
  def('ribbon', 'award', '리본 장식', (q, g) => { const m = q.m(0xC7352B, { roughness: .5 }); for (const s of [-1, 1]) { const l = q.put(new q.T.TorusGeometry(.08, .025, 6, 16), m, s * .08, 0, 0, g); l.scale.y = .6; const tl = q.box(.05, .22, .01, m, s * .05, -.14, 0, g); tl.rotation.z = s * .3; } q.put(new q.T.SphereGeometry(.035, 10, 8), q.m(0xE9B44C, { metalness: .9, roughness: .2 }), 0, 0, .02, g); });
  def('cup_small', 'award', '작은 우승컵', (q, g) => { trophy(q, g, 0xE9B44C, .55); });
  def('certificate', 'award', '상장 액자', (q, g) => { q.rb(.6, .44, .04, .01, q.m(0x2a2116), 0, 0, 0, g); const p = txtPlane(q, .52, .36, 156, 108, x => { x.fillStyle = '#fbf3dd'; x.fillRect(0, 0, 156, 108); x.strokeStyle = '#c9a24a'; x.lineWidth = 4; x.strokeRect(6, 6, 144, 96); x.fillStyle = '#3a2a10'; x.font = font(18); x.textAlign = 'center'; x.fillText('상 장', 78, 38); x.font = font(10, 600); x.fillText('사내 다트 대회 1위', 78, 62); x.fillText('지력상사', 78, 86); }); p.position.z = .022; g.add(p); });
  /* 회사 소품 10 */
  def('logo_plaque', 'company', '아크릴 로고 명판', (q, g) => { const ac = new q.T.MeshStandardMaterial({ color: 0xdfe8f2, transparent: true, opacity: .38, roughness: .05, metalness: .1 }); q.rb(1.3, .62, .04, .015, ac, 0, 0, .06, g); for (const [x, y] of [[-.58, .25], [.58, .25], [-.58, -.25], [.58, -.25]]) { const s = q.cyl(.025, .025, .08, q.metal(0xc9ccd2), x, y, .04, g, 10); s.rotation.x = Math.PI / 2; }
    const p = txtPlane(q, 1.2, .54, 360, 162, x => { x.clearRect(0, 0, 360, 162); x.fillStyle = '#22305a'; x.fillRect(30, 40, 50, 80); x.fillRect(84, 66, 30, 54); x.fillStyle = '#F2BB66'; for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) x.fillRect(38 + j * 20, 50 + i * 17, 10, 9); x.fillStyle = '#22305a'; x.font = font(44, 900); x.fillText('지력상사', 130, 92); x.font = font(17, 700); x.fillText('JIRYEOK COMPANY', 132, 122); }, { transparent: true }); p.position.z = .085; g.add(p);
    const gl = q.glow(0xfff1d0, 1.6, .0, 0, 0, .1, g); q.anim('로고 조명', t => { gl.material.opacity = .12 + Math.sin(t * .9) * .05; }); });
  def('company_flag', 'company', '회사 깃발', (q, g, o) => { q.cyl(.02, .02, 2.4, q.metal(0xc9a24a), 0, 1.2, 0, g, 8); q.put(new q.T.SphereGeometry(.05, 10, 8), q.m(0xE9B44C, { metalness: 1, roughness: .2 }), 0, 2.42, 0, g); const tex = q.ctex(192, 128, x => { x.fillStyle = '#22305a'; x.fillRect(0, 0, 192, 128); x.fillStyle = '#F2BB66'; x.fillRect(0, 100, 192, 10); x.font = font(34, 900); x.textAlign = 'center'; x.fillText('지력상사', 96, 66); });
    const geo = new q.T.PlaneGeometry(.9, .6, 10, 4); geo.translate(.45, 0, 0); const me = q.put(geo, new q.T.MeshStandardMaterial({ map: tex, side: q.T.DoubleSide, roughness: .85 }), .02, 2.05, 0, g); const p0 = geo.attributes.position.array.slice();
    q.anim('깃발 흔들림', t => { const a = geo.attributes.position; for (let i = 0; i < a.count; i++) { const x = p0[i * 3]; a.setZ(i, Math.sin(t * 3 + x * 6 + (o.ph || 0)) * x * .09); } a.needsUpdate = true; }); });
  def('banner', 'company', '대회 배너', (q, g) => { const p = txtPlane(q, 5.2, .7, 1040, 140, x => { const gr = x.createLinearGradient(0, 0, 0, 140); gr.addColorStop(0, '#2d3f75'); gr.addColorStop(1, '#1a2448'); x.fillStyle = gr; x.fillRect(0, 0, 1040, 140); x.fillStyle = '#E9B44C'; x.fillRect(0, 0, 1040, 8); x.fillRect(0, 132, 1040, 8); x.font = font(62, 900); x.textAlign = 'center'; x.fillText('제1회 지력상사 사내 다트 대회', 520, 94); }); g.add(p); });
  def('binders', 'company', '남색 바인더', (q, g) => { const cs = [0x22305a, 0x2a3b6e, 0x22305a, 0x1b2648, 0x3a4c80]; cs.forEach((c, i) => { const b = q.rb(.09, .5, .4, .01, q.m(c, { roughness: .5 }), -.2 + i * .1, .25, 0, g); if (i === 4) { b.rotation.z = -.25; b.position.x += .05; } q.box(.06, .12, .01, q.m(0xfffdf8), -.2 + i * .1, .32, .2, g); }); });
  def('file_box', 'company', '서류 상자', (q, g) => { q.rb(.6, .34, .4, .02, q.m(0xc9a476, { roughness: .9 }), 0, .17, 0, g); const t = txtPlane(q, .3, .1, 90, 30, x => { x.fillStyle = '#fffdf8'; x.fillRect(0, 0, 90, 30); x.fillStyle = '#241C1A'; x.font = font(16); x.textAlign = 'center'; x.fillText('대회 서류', 45, 22); }); t.position.set(0, .2, .201); g.add(t); });
  def('nameplate', 'company', '명패', (q, g) => { const b = q.rb(.6, .14, .12, .02, q.m(0x2a2116), 0, .07, 0, g); b.rotation.x = -.3; const t = txtPlane(q, .52, .1, 156, 30, x => { x.fillStyle = '#E9B44C'; x.fillRect(0, 0, 156, 30); x.fillStyle = '#241C1A'; x.font = font(18); x.textAlign = 'center'; x.fillText('심판 · 지피티', 78, 22); }); t.position.set(0, .08, .065); t.rotation.x = -.3; g.add(t); });
  def('calendar', 'company', '벽 달력', (q, g) => { const p = txtPlane(q, .5, .66, 150, 198, x => { x.fillStyle = '#fffdf8'; x.fillRect(0, 0, 150, 198); x.fillStyle = '#C7352B'; x.fillRect(0, 0, 150, 40); x.fillStyle = '#fff'; x.font = font(22); x.textAlign = 'center'; x.fillText('12월', 75, 29); x.fillStyle = '#241C1A'; x.font = font(11, 600); for (let d = 1; d <= 31; d++) { const c = (d + 1) % 7, r = Math.floor((d + 1) / 7); x.fillStyle = c === 0 ? '#C7352B' : '#241C1A'; x.fillText(d, 12 + c * 21, 62 + r * 26); } x.strokeStyle = '#C7352B'; x.lineWidth = 2; x.beginPath(); x.arc(12 + 2 * 21, 58 + 2 * 26, 9, 0, 7); x.stroke(); }); g.add(p); });
  def('poster', 'company', '사내 포스터', (q, g, o) => { const p = txtPlane(q, .8, 1.1, 160, 220, x => { const gr = x.createLinearGradient(0, 0, 0, 220); gr.addColorStop(0, o.c1 || '#2D5DC8'); gr.addColorStop(1, o.c2 || '#22305a'); x.fillStyle = gr; x.fillRect(0, 0, 160, 220); x.fillStyle = '#fff'; x.font = font(22); x.textAlign = 'center'; x.fillText(o.t1 || '건강한', 80, 46); x.fillText(o.t2 || '사내 체육', 80, 74); x.fillStyle = '#F2BB66'; x.beginPath(); x.arc(80, 140, 40, 0, 7); x.fill(); x.fillStyle = '#B8402F'; x.beginPath(); x.arc(80, 140, 14, 0, 7); x.fill(); x.fillStyle = '#fff'; x.font = font(13, 600); x.fillText(o.t3 || '매주 금요일 6시', 80, 206); }); g.add(p); q.put(new q.T.SphereGeometry(.02, 6, 4), q.m(0xC7352B), 0, .5, .01, g); });
  def('notice_board', 'company', '사내 게시판', (q, g) => { q.rb(1.4, .9, .05, .02, q.m(0x7a5230), 0, 0, 0, g); q.box(1.3, .8, .01, q.m(0xb98a5e, { roughness: 1 }), 0, 0, .03, g); [[-.4, .15, '#fff7c2'], [.05, .2, '#c8e6ff'], [.45, .05, '#ffd6d6'], [-.25, -.22, '#d9f2d9'], [.3, -.25, '#fffdf8']].forEach(([x, y, c], i) => { const p = txtPlane(q, .34, .26, 68, 52, xx => { xx.fillStyle = c; xx.fillRect(0, 0, 68, 52); xx.fillStyle = '#555'; for (let l = 0; l < 4; l++) xx.fillRect(6, 10 + l * 10, 40 + (l * 7 + i * 5) % 18, 3); }); p.position.set(x, y, .04); p.rotation.z = (i % 2 ? .05 : -.04); g.add(p); q.put(new q.T.SphereGeometry(.018, 6, 4), q.m(0xC7352B), x, y + .1, .05, g); }); });
  def('id_card', 'company', '사원증 걸이', (q, g) => { q.box(.5, .04, .04, q.metal(0xc9ccd2), 0, 0, 0, g); [0, 1, 2].forEach(i => { const x = -.16 + i * .16; q.box(.012, .26, .005, q.m(0x22305a), x, -.14, .02, g); const p = txtPlane(q, .11, .15, 44, 60, xx => { xx.fillStyle = '#fffdf8'; xx.fillRect(0, 0, 44, 60); xx.fillStyle = '#22305a'; xx.fillRect(0, 0, 44, 12); xx.fillStyle = '#d9c2a5'; xx.fillRect(12, 18, 20, 22); xx.fillStyle = '#241C1A'; xx.fillRect(8, 46, 28, 4); }); p.position.set(x, -.34, .025); g.add(p); }); });
  /* 실내 장식 10 */
  def('plant_big', 'interior', '큰 화분', (q, g) => { q.cyl(.28, .2, .5, q.m(0xd8cfc0, { roughness: .6 }), 0, .25, 0, g, 20); const lf = q.m(0x3f7f5a, { roughness: .7, flatShading: true }); for (let i = 0; i < 9; i++) { const a = i * 2.4, h = .7 + (i % 3) * .3, l = q.put(new q.T.ConeGeometry(.12, .7, 5), lf, Math.cos(a) * .12, .5 + h * .5, Math.sin(a) * .12, g); l.rotation.set(Math.sin(a) * .5, a, Math.cos(a) * .5); l.userData.base = l.rotation.x; } q.anim('화분 흔들림', t => { g.children.forEach((c, i) => { if (c.userData.base !== undefined) c.rotation.x = c.userData.base + Math.sin(t * 1.1 + i) * .03; }); }); });
  def('plant_small', 'interior', '작은 화분', (q, g) => { q.cyl(.12, .09, .18, q.m(0xBD7A5F), 0, .09, 0, g, 14); const lf = q.m(0x4a8a6e, { flatShading: true }); [[0, .32, 0, .14], [-.08, .24, .03, .1], [.08, .26, -.02, .11], [.02, .22, .08, .09]].forEach(([x, y, z, r]) => q.put(new q.T.IcosahedronGeometry(r, 0), lf, x, y, z, g)); q.anim('화분 흔들림', t => { g.rotation.z = Math.sin(t * .9) * .015; }); });
  const pendant = (q, g, kind) => { q.cyl(.006, .006, 2.2, q.m(0x111111), 0, 1.1, 0, g, 6); let shade; if (kind === 'globe') shade = q.put(new q.T.SphereGeometry(.2, 20, 14), new q.T.MeshStandardMaterial({ color: 0xfff4dc, emissive: 0xffd99a, emissiveIntensity: .9, transparent: true, opacity: .9, roughness: .2 }), 0, -.15, 0, g);
    else { shade = q.put(new q.T.CylinderGeometry(.1, .32, .28, 24, 1, true), new q.T.MeshStandardMaterial({ color: kind === 'green' ? 0x1f5a44 : 0x2c2c30, metalness: .8, roughness: .3, side: q.T.DoubleSide }), 0, -.12, 0, g); q.put(new q.T.CircleGeometry(.31, 24), q.emis(0xffd99a, 1.2), 0, -.255, 0, g).rotation.x = Math.PI / 2; q.cyl(.05, .05, .06, q.metal(0x2c2c30), 0, .04, 0, g, 12); }
    const gl = q.glow(0xffc77a, 1.5, .55, 0, -.3, .05, g); return gl; };
  def('pendant_metal', 'interior', '금속 펜던트 조명', (q, g, o) => { const gl = pendant(q, g, o.kind); q.anim('펜던트 밝기', t => { gl.material.opacity = .5 + Math.sin(t * 2.1 + (o.ph || 0)) * .04 + Math.sin(t * 7.3) * .015; }); });
  def('pendant_globe', 'interior', '유리 펜던트 조명', (q, g, o) => { const gl = pendant(q, g, 'globe'); q.anim('펜던트 밝기', t => { gl.material.opacity = .45 + Math.sin(t * 1.7 + (o.ph || 0)) * .05; }); });
  def('wall_lamp', 'interior', '벽등', (q, g) => { q.rb(.12, .2, .08, .02, q.metal(0xb08a3e), 0, 0, .04, g); const s = q.put(new q.T.CylinderGeometry(.12, .07, .2, 16, 1, true), new q.T.MeshStandardMaterial({ color: 0xf6e6c8, emissive: 0xffc77a, emissiveIntensity: .7, side: q.T.DoubleSide }), 0, .12, .14, g); q.glow(0xffc77a, 1.1, .4, 0, .15, .16, g); });
  def('frame_art', 'interior', '액자', (q, g, o) => { q.rb(.8, .6, .04, .01, q.m(0xb08a3e, { metalness: .5, roughness: .4 }), 0, 0, 0, g); const p = txtPlane(q, .68, .48, 136, 96, x => { const gr = x.createLinearGradient(0, 0, 0, 96); gr.addColorStop(0, o.sky || '#f4b37a'); gr.addColorStop(1, '#5a3a82'); x.fillStyle = gr; x.fillRect(0, 0, 136, 96); x.fillStyle = '#2a1c44'; x.beginPath(); x.moveTo(0, 96); x.lineTo(40, 50); x.lineTo(70, 74); x.lineTo(100, 40); x.lineTo(136, 80); x.lineTo(136, 96); x.fill(); x.fillStyle = '#fff3c8'; x.beginPath(); x.arc(100, 26, 9, 0, 7); x.fill(); }); p.position.z = .022; g.add(p); });
  def('window_night', 'interior', '야경 창', (q, g) => { const fr = q.m(0x2a2a30, { metalness: .6, roughness: .4 }); q.box(2.2, 2.2, .08, fr, 0, 0, -.02, g); const cv = document.createElement('canvas'); cv.width = 256; cv.height = 256; const tex = new q.T.CanvasTexture(cv); tex.encoding = q.T.sRGBEncoding; const x = cv.getContext('2d');
    let sd = 99; const rnd = () => (sd = sd * 16807 % 2147483647) / 2147483647; const bl = []; for (let i = 0; i < 16; i++) { const w = 12 + rnd() * 22, h = 60 + rnd() * 150, bx = rnd() * 256; bl.push([bx, 256 - h, w, h]); } const lit = []; bl.forEach(([bx, by, w, h]) => { for (let yy = by + 6; yy < 250; yy += 9) for (let xx = bx + 3; xx < bx + w - 3; xx += 6) lit.push([xx, yy, rnd()]); });
    const draw = t => { const gr = x.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, '#1d2a5e'); gr.addColorStop(.6, '#4a3f86'); gr.addColorStop(1, '#b0607a'); x.fillStyle = gr; x.fillRect(0, 0, 256, 256); x.fillStyle = '#fff3c8'; x.beginPath(); x.arc(196, 40, 12, 0, 7); x.fill(); x.fillStyle = '#141a36'; bl.forEach(([a, b, c, d]) => x.fillRect(a, b, c, d)); lit.forEach(([a, b, s]) => { const on = Math.sin(t * .4 + s * 40) > -.2; if (on) { x.fillStyle = s < .7 ? '#ffd68c' : '#aad2ff'; x.fillRect(a, b, 4, 5); } }); tex.needsUpdate = true; }; draw(0);
    q.plane(2.1, 2.1, new q.T.MeshBasicMaterial({ map: tex, toneMapped: false }), 0, 0, .03, g); q.box(.05, 2.1, .06, fr, 0, 0, .05, g); q.box(2.1, .05, .06, fr, 0, 0, .05, g); let lt = -1; q.anim('창밖 불빛', t => { if (t - lt > .5) { lt = t; draw(t); } }); });
  def('curtain', 'interior', '커튼', (q, g) => { const geo = new q.T.PlaneGeometry(.7, 2.4, 14, 1), p = geo.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getX(i) * 26) * .04); geo.computeVertexNormals(); q.put(geo, q.m(0x7a4a6a, { roughness: .9, side: q.T.DoubleSide }), 0, 0, 0, g); q.cyl(.015, .015, .9, q.metal(0xc9a24a), 0, 1.22, .03, g, 8).rotation.z = Math.PI / 2; });
  def('neon_sign', 'interior', '네온사인', (q, g, o) => { const cv = document.createElement('canvas'); cv.width = 320; cv.height = 110; const x = cv.getContext('2d'); x.font = font(64, 900); x.textAlign = 'center'; x.lineJoin = 'round'; x.shadowColor = o.col || '#ff5ad1'; x.shadowBlur = 16; x.strokeStyle = o.col || '#ff5ad1'; x.lineWidth = 5; x.strokeText(o.text || 'DARTS', 160, 78); x.fillStyle = '#fff0fb'; x.shadowBlur = 0; x.lineWidth = 1.5; x.strokeStyle = '#fff'; x.strokeText(o.text || 'DARTS', 160, 78);
    const tex = new q.T.CanvasTexture(cv); tex.encoding = q.T.sRGBEncoding; const m = new q.T.MeshBasicMaterial({ map: tex, transparent: true, toneMapped: false, blending: q.T.AdditiveBlending, depthWrite: false }); q.plane(1.6, .55, m, 0, 0, .02, g); q.rb(1.7, .62, .03, .02, q.m(0x111114, { roughness: .4 }), 0, 0, -.01, g); const gl = q.glow(new q.T.Color(o.col || '#ff5ad1'), 2.4, .3, 0, 0, .1, g);
    q.anim('네온 깜박임', t => { const f = (Math.sin(t * 23) > .96 && Math.sin(t * 1.3) > .4) ? .35 : 1; m.opacity = f; gl.material.opacity = .3 * f; }); });
  def('wall_clock', 'interior', '벽시계', (q, g) => { q.cyl(.3, .3, .05, q.m(0x2a2116), 0, 0, 0, g, 32).rotation.x = Math.PI / 2; const f = txtPlane(q, .52, .52, 104, 104, x => { x.fillStyle = '#fffdf8'; x.beginPath(); x.arc(52, 52, 52, 0, 7); x.fill(); x.fillStyle = '#241C1A'; for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; x.fillRect(52 + Math.cos(a) * 42 - 2, 52 + Math.sin(a) * 42 - 2, 4, 4); } }, { transparent: true }); f.position.z = .03; g.add(f);
    const hand = (l, w, c, z) => { const h = new q.T.Group(); h.position.z = z; g.add(h); q.box(w, l, .005, q.m(c), 0, l / 2 - .02, 0, h); return h; }; const hh = hand(.13, .018, 0x241C1A, .035), mm = hand(.2, .012, 0x241C1A, .04), ss = hand(.22, .005, 0xC7352B, .045);
    hh.rotation.z = -1.4; mm.rotation.z = -3.7; q.anim('시계 초침', t => { ss.rotation.z = -Math.floor(t) * Math.PI / 30; mm.rotation.z = -3.7 - t * Math.PI / 1800; }); });
  /* 환경 10 */
  def('arcade', 'env', '레트로 게임기', (q, g) => { const b = q.m(0x2a1c44, { roughness: .5 }); q.rb(1.0, 2.4, .9, .04, b, 0, 1.2, 0, g); q.box(1.02, .3, .5, q.m(0xC7352B), 0, 2.2, .25, g); const cv = document.createElement('canvas'); cv.width = 128; cv.height = 96; const x = cv.getContext('2d'); const tex = new q.T.CanvasTexture(cv); tex.encoding = q.T.sRGBEncoding;
    q.plane(.72, .54, new q.T.MeshBasicMaterial({ map: tex, toneMapped: false }), 0, 1.65, .46, g); q.rb(.9, .12, .3, .02, q.m(0x111114), 0, 1.25, .55, g); q.cyl(.02, .02, .12, q.m(0x111), -.2, 1.36, .58, g, 6); q.put(new q.T.SphereGeometry(.04, 8, 6), q.m(0xC7352B), -.2, 1.43, .58, g); [.05, .15, .25].forEach((xx, i) => q.cyl(.03, .03, .03, q.m([0xF2BB66, 0x2D5DC8, 0x3D755D][i]), xx, 1.32, .6, g, 10));
    const mq = txtPlane(q, .9, .22, 180, 44, xx => { xx.fillStyle = '#111'; xx.fillRect(0, 0, 180, 44); xx.fillStyle = '#F2BB66'; xx.font = font(28, 900); xx.textAlign = 'center'; xx.fillText('JIRYEOK', 90, 33); }); mq.position.set(0, 2.2, .51); g.add(mq);
    q.anim('게임기 화면', t => { x.fillStyle = '#0a0a18'; x.fillRect(0, 0, 128, 96); for (let i = 0; i < 20; i++) { x.fillStyle = 'rgba(255,255,255,.6)'; x.fillRect((i * 37 + t * 20 * (1 + i % 3)) % 128, (i * 23) % 96, 1, 1); } x.fillStyle = '#5ad1ff'; x.fillRect(56 + Math.sin(t * 2) * 30, 78, 14, 6); x.fillStyle = '#ff5ad1'; for (let i = 0; i < 6; i++) x.fillRect(14 + i * 18, 14 + Math.sin(t * 1.5 + i) * 4, 10, 7); x.fillStyle = '#fff'; x.fillRect(62 + Math.sin(t * 2) * 30, 70 - (t * 60 % 60), 2, 5); tex.needsUpdate = true; }); });
  def('vending', 'env', '자판기', (q, g) => { q.rb(1.1, 2.3, .8, .03, q.m(0xC7352B, { roughness: .4 }), 0, 1.15, 0, g); q.box(.7, 1.3, .02, new q.T.MeshStandardMaterial({ color: 0xbfe6ff, transparent: true, opacity: .35, roughness: .05 }), -.12, 1.4, .41, g); for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) q.cyl(.05, .05, .2, q.m([0x2D5DC8, 0xF2BB66, 0x3D755D, 0xfffdf8][(r + c) % 4]), -.38 + c * .17, .9 + r * .3, .3, g, 10);
    const led = q.box(.16, .06, .02, q.emis(0x5ef08a, .9), .4, 1.55, .41, g); q.box(.5, .14, .02, q.m(0x111), -.12, .5, .41, g); q.anim('자판기 표시등', t => { led.material.emissiveIntensity = .5 + (Math.sin(t * 4) > 0 ? .6 : 0); }); });
  def('coffee_machine', 'env', '커피 머신', (q, g) => { q.rb(.5, .62, .44, .04, q.metal(0x9aa0aa), 0, .31, 0, g); q.rb(.42, .14, .3, .02, q.m(0x111114), 0, .55, .1, g); q.cyl(.05, .05, .07, q.m(0xfffdf8), 0, .12, .15, g, 12); const led = q.put(new q.T.SphereGeometry(.015, 8, 6), q.emis(0xff7a3a), .14, .52, .23, g);
    const st = q.glow(0xffffff, .25, .0, 0, .22, .16, g); q.anim('커피 머신 표시등', t => { led.material.emissiveIntensity = Math.sin(t * 3) > 0 ? 1.2 : .2; st.position.y = .22 + (t * .3 % .2); st.material.opacity = .25 * (1 - (t * .3 % .2) / .2); }); });
  def('water_cooler', 'env', '정수기', (q, g) => { q.rb(.44, 1.0, .44, .03, q.m(0xe9edf2, { roughness: .4 }), 0, .5, 0, g); q.cyl(.18, .18, .45, new q.T.MeshStandardMaterial({ color: 0x9fd8ff, transparent: true, opacity: .55, roughness: .05 }), 0, 1.24, 0, g, 20); q.box(.06, .04, .06, q.m(0x2D5DC8), -.08, .72, .24, g); q.box(.06, .04, .06, q.m(0xC7352B), .08, .72, .24, g); });
  def('ac_vent', 'env', '공조 송풍구', (q, g) => { q.rb(1.3, .26, .06, .02, q.m(0xe9e4da), 0, 0, 0, g); const vs = []; for (let i = 0; i < 5; i++) vs.push(q.box(1.18, .025, .03, q.m(0xb9b2a5), 0, -.08 + i * .04, .03, g)); q.anim('송풍구', t => { vs.forEach((v, i) => { v.rotation.x = .3 + Math.sin(t * .8) * .15; }); }); });
  def('speaker', 'env', '스피커', (q, g) => { q.rb(.5, .8, .4, .03, q.m(0x1a1a1e, { roughness: .6 }), 0, 0, 0, g); for (const [y, r] of [[.18, .12], [-.12, .17]]) { q.cyl(r, r, .02, q.m(0x333338), 0, y, .2, g, 24).rotation.x = Math.PI / 2; const c = q.cyl(r * .35, r * .35, .02, q.m(0x555a62, { metalness: .6 }), 0, y, .215, g, 16); c.rotation.x = Math.PI / 2; } });
  def('led_scoreboard', 'env', '전자 점수판', (q, g, o) => { q.rb(2.2, .9, .12, .03, q.m(0x111114, { roughness: .4 }), 0, 0, 0, g); const cv = document.createElement('canvas'); cv.width = 440; cv.height = 170; const x = cv.getContext('2d'), tex = new q.T.CanvasTexture(cv); tex.encoding = q.T.sRGBEncoding; q.plane(2.06, .8, new q.T.MeshBasicMaterial({ map: tex, toneMapped: false }), 0, 0, .065, g);
    const st = { score: 0, left: 3, goal: 60, flash: 0 }; o.api && (o.api.board = st); let last = '';
    q.anim('전자 점수판', (t, dt) => { st.flash = Math.max(0, st.flash - dt); const key = st.score + '|' + st.left + '|' + (st.flash > 0 ? Math.floor(t * 8) % 2 : 0); if (key === last) return; last = key; x.fillStyle = '#05060a'; x.fillRect(0, 0, 440, 170); x.fillStyle = 'rgba(255,255,255,.04)'; for (let yy = 0; yy < 170; yy += 4) x.fillRect(0, yy, 440, 1);
      x.font = font(26, 800); x.fillStyle = '#F2BB66'; x.textAlign = 'left'; x.fillText('SCORE', 24, 40); x.fillText('DARTS', 300, 40); x.font = font(92, 900); x.fillStyle = st.flash > 0 && Math.floor(t * 8) % 2 ? '#fff' : '#ff4a3a'; x.fillText(String(st.score).padStart(2, '0'), 24, 140); x.fillStyle = '#5ef08a'; x.fillText(st.left, 320, 140); x.font = font(24, 800); x.fillStyle = '#9aa0aa'; x.fillText('/ ' + st.goal, 160, 138); tex.needsUpdate = true; }); });
  def('spotlight', 'env', '스포트라이트', (q, g, o) => { const m = q.metal(0x1a1a1e); q.box(.04, .3, .04, m, 0, .15, 0, g); const hd = q.cyl(.14, .2, .36, m, 0, 0, .1, g, 16); hd.rotation.x = Math.PI / 2 + (o.tilt || .5); q.glow(0xfff2d0, .8, .5, 0, -.05, .3, g);
    const cone = q.put(new q.T.ConeGeometry(.9, 4.2, 24, 1, true), new q.T.MeshBasicMaterial({ color: 0xfff2d0, transparent: true, opacity: .05, side: q.T.DoubleSide, depthWrite: false, toneMapped: false, blending: q.T.AdditiveBlending }), 0, -2.0, .4, g); cone.rotation.x = -(o.tilt || .5) * .3; cone.rotation.z = o.rz || 0; q.anim('스포트라이트', t => { cone.material.opacity = .045 + Math.sin(t * .7 + (o.ph || 0)) * .015; }); });
  def('indirect_light', 'env', '간접 조명 띠', (q, g, o) => { const m = q.emis(0xffd59a, .9); q.box(o.w || 4, .04, .04, m, 0, 0, .02, g); q.box(o.w || 4, .12, .16, q.m(0xe9e4da), 0, .06, .08, g); const gl = q.glow(0xffc77a, (o.w || 4) * .9, .22, 0, -.05, .05, g); gl.scale.y = .5; q.anim('간접 조명', t => { m.emissiveIntensity = .8 + Math.sin(t * .6) * .1; }); });
  def('fan', 'env', '선풍기', (q, g) => { q.cyl(.18, .2, .04, q.m(0xfffdf8), 0, .02, 0, g, 20); q.cyl(.025, .025, .9, q.metal(0xc9ccd2), 0, .47, 0, g, 8); const hd = q.G(0, .95, 0, g); q.cyl(.07, .07, .14, q.m(0xfffdf8), 0, 0, -.05, hd, 12).rotation.x = Math.PI / 2; const bl = q.G(0, 0, .05, hd); for (let i = 0; i < 3; i++) { const b = q.box(.08, .26, .01, new q.T.MeshStandardMaterial({ color: 0x9fd8ff, transparent: true, opacity: .7 }), 0, .13, 0, q.G(0, 0, 0, bl)); b.parent.rotation.z = i * 2.094; }
    q.put(new q.T.TorusGeometry(.3, .006, 4, 32), q.metal(0xc9ccd2), 0, 0, .08, hd); q.anim('선풍기', (t, dt) => { bl.rotation.z += dt * 14; hd.rotation.y = Math.sin(t * .5) * .6; }); });

  /* ---------- 맵 5종(과녁 크기·위치·판정 동일) ---------- */
  const wallTex = (q, id) => q.ctex(256, 256, x => {
    let sd = 41 + id.charCodeAt(0); const rnd = () => (sd = sd * 16807 % 2147483647) / 2147483647;
    if (id === 'A') { for (let y = 0; y < 256; y += 32) for (let xx = 0; xx < 256; xx += 32) { x.fillStyle = ((xx + y) / 32) % 2 ? '#4a2f6e' : '#3b2559'; x.fillRect(xx, y, 32, 32); } }
    else if (id === 'B') { for (let xx = 0; xx < 256; xx += 32) { x.fillStyle = ['#4a2e1c', '#54341f', '#432916', '#4e311d'][xx / 32 % 4]; x.fillRect(xx, 0, 32, 256); x.fillStyle = 'rgba(0,0,0,.35)'; x.fillRect(xx, 0, 2, 256); for (let i = 0; i < 6; i++) { x.fillStyle = `rgba(20,10,4,${(.08 + rnd() * .1).toFixed(2)})`; x.fillRect(xx + 4 + rnd() * 24, 0, 1, 256); } } }
    else if (id === 'C') { x.fillStyle = '#d9d4cc'; x.fillRect(0, 0, 256, 256); for (let i = 0; i < 3000; i++) { x.fillStyle = `rgba(90,80,70,${(rnd() * .05).toFixed(3)})`; x.fillRect(rnd() * 256, rnd() * 256, 2, 2); } }
    else if (id === 'D') { for (let y = 0; y < 256; y += 32) for (let xx = (y / 32 % 2) * 32; xx < 288; xx += 64) { x.fillStyle = '#e8ebef'; x.fillRect(xx - 32, y, 64, 32); x.fillStyle = 'rgba(60,70,90,.22)'; x.fillRect(xx - 32, y + 30, 64, 2); x.fillRect(xx - 32, y, 2, 32); } }
    else { x.fillStyle = '#18213f'; x.fillRect(0, 0, 256, 256); for (let i = 0; i < 1800; i++) { x.fillStyle = `rgba(255,255,255,${(rnd() * .03).toFixed(3)})`; x.fillRect(rnd() * 256, rnd() * 256, 1, 3); } }
  });
  /* 맵: 벽 · 조명(노출, 반구광, 펜던트 스포트 색) · 소품 배치 [id, x, y, z, 크기, y회전, 옵션] */
  const MAPS = {
    A: { exp: 1.0, bg: 0x2a1c44, hemi: [0xffe7cf, 0x3a2452, .5], spot: [0xffc98a, 1.55], items: [
      ['desk', 0, -1.98, 1.4, 1], ['pendant_metal', -.95, 1.62, .55, 1, 0, { ph: 0 }], ['pendant_metal', .95, 1.62, .55, 1, 0, { ph: 1.7 }],
      ['logo_plaque', -2.45, 1.1, WALL_Z, .95], ['cabinet', -2.6, -2.25, -.2, .95], ['binders', -2.75, -.82, -.2, .9], ['plant_small', -2.15, -.82, -.1, 1.1],
      ['pennant', 2.45, 1.62, WALL_Z, 1], ['shelf', 2.5, -.25, WALL_Z, 1], ['trophy_gold', 2.3, -.22, -.15, 1, 0, { ph: .4 }], ['dart_cup', 2.85, -.22, -.12, 1, 0, { darts: [0, 1, 2] }],
      ['ac_vent', 0, 2.05, WALL_Z, 1], ['dart_case', -.9, -2.36, 1.1, 1, .2], ['flight_box', 1.0, -2.37, 1.15, 1, -.3], ['score_pad', .25, -2.38, 1.4, 1, .1]] },
    B: { exp: .95, bg: 0x1c1410, hemi: [0xffd9b0, 0x2a1a10, .4], spot: [0xffb870, 1.7], items: [
      ['side_table', -2.3, -2.6, .9, 1], ['sofa_leather', 2.9, -2.6, .1, .9, -.12], ['pendant_metal', -.95, 1.62, .55, 1, 0, { kind: 'green', ph: .3 }], ['pendant_metal', .95, 1.62, .55, 1, 0, { kind: 'green', ph: 2 }],
      ['neon_sign', 2.45, 1.45, WALL_Z, .9, 0, { text: 'GAME', col: '#ff5ad1' }], ['arcade', -2.95, -2.3, -.05, .95, .35], ['chalkboard', 2.4, .1, WALL_Z, .95], ['wall_lamp', -1.75, .95, WALL_Z, 1],
      ['trophy_bronze', -2.3, -1.98, .9, 1], ['cup_small', -2.05, -1.98, 1.0, 1], ['plaque', -2.0, 1.35, WALL_Z, .9], ['speaker', 3.1, 1.55, -.2, .8, -.3], ['dart_stand', 1.65, -2.03, 1.3, 1, 0, { dl: 4 }], ['sharpener', -2.55, -1.98, 1.05, 1, .4], ['frame_art', -2.55, .35, WALL_Z, .9, 0, { sky: '#e88a5a' }]] },
    C: { exp: 1.0, bg: 0x2a2620, hemi: [0xfff0dc, 0x5a5048, .55], spot: [0xffd9a8, 1.2], items: [
      ['window_night', 2.6, .4, WALL_Z + .02, 1], ['curtain', 1.35, .4, -.3, .9], ['curtain', 3.85, .4, -.3, .9], ['sofa_modern', -2.3, -2.7, .4, 1, .3], ['coffee_table', -.9, -2.1, 1.7, 1],
      ['pendant_globe', -.95, 1.65, .55, 1, 0, { ph: .5 }], ['pendant_globe', .95, 1.65, .55, 1, 0, { ph: 1.1 }], ['indirect_light', 0, 2.1, WALL_Z + .02, 1, 0, { w: 7 }], ['plant_big', -3.25, -2.3, -.05, 1],
      ['coffee_machine', -2.25, -1.04, -.15, 1], ['side_table', -2.25, -1.7, -.15, 1], ['frame_art', -2.3, .85, WALL_Z, 1, 0, { sky: '#f4b37a' }], ['rule_card', -1.75, -.05, WALL_Z, .9], ['bookcase', -3.55, -2.3, -.25, 1]] },
    D: { exp: 1.0, bg: 0xdfe4ea, hemi: [0xffffff, 0x8a94a6, .7], spot: [0xfff4e0, 1.1], items: [
      ['locker', -2.75, -2.3, -.2, 1, 0, { n: 3 }], ['bench', .2, -2.75, 1.2, 1], ['medal_rack', 2.45, 1.25, WALL_Z, 1], ['poster', -2.5, 1.25, WALL_Z, .9, 0, {}], ['poster', 1.75, 1.05, WALL_Z, .7, 0, { t1: '다트 동호회', t2: '회원 모집', c1: '#3D755D', c2: '#1f4a3a', t3: '점심 12시 · 휴게실' }],
      ['calendar', 2.95, .2, WALL_Z, 1], ['water_cooler', 2.45, -2.3, -.2, 1], ['vending', 3.95, -2.3, -.25, 1], ['fan', 1.9, -2.3, .0, 1], ['notice_board', 2.4, -.65, WALL_Z, .8], ['trophy_silver', -1.85, -2.06, 1.2, 1], ['certificate', -1.85, .55, WALL_Z, .9], ['spare_board', 1.7, .1, WALL_Z + .05, .8], ['wall_clock', 0, 1.85, WALL_Z + .02, .8],
      ['pendant_metal', -.95, 1.66, .55, 1, 0, { ph: .2 }], ['pendant_metal', .95, 1.66, .55, 1, 0, { ph: 1 }]] },
    E: { exp: .95, bg: 0x0c1020, hemi: [0xdfe4ff, 0x18203a, .38], spot: [0xfff2d0, 1.9], items: [
      ['banner', 0, 1.88, WALL_Z + .02, 1], ['podium', 0, -2.9, 1.0, .9], ['throw_line', 0, -2.4, 2.2, 1], ['company_flag', -3.0, -2.3, -.2, 1, 0, { ph: 0 }], ['company_flag', 3.0, -2.3, -.2, 1, 0, { ph: 1.4 }], ['led_scoreboard', 2.35, .65, WALL_Z + .02, .85, 0, {}],
      ['spotlight', -2.0, 2.2, .6, 1, 0, { tilt: .5, rz: -.25 }], ['spotlight', 2.0, 2.2, .6, 1, 0, { tilt: .5, rz: .25, ph: 1.5 }], ['trophy_gold', -2.6, -.55, -.15, 1, 0, { ph: 1.1 }], ['trophy_silver', -2.15, -.55, -.15, .85], ['trophy_bronze', -1.75, -.55, -.15, .75], ['shelf', -2.2, -.58, WALL_Z, 1.05],
      ['ribbon', -2.2, .75, WALL_Z + .03, 1], ['nameplate', 1.75, -2.05, 1.2, 1, -.2], ['file_box', 2.35, -2.25, .9, 1, -.2], ['id_card', 2.35, -.45, WALL_Z + .02, 1], ['certificate', -2.2, .25, WALL_Z, .8], ['speaker', -3.2, 1.6, -.2, .7, .3]] }
  };

  function build(k, o) {
    const q = kit(k), { T, scene, R } = k, MP = MAPS[o.map];
    scene.background = k.lin(MP.bg); R.toneMappingExposure = MP.exp; scene.environment = K3.env(R);
    scene.traverse(x => { if (x.isHemisphereLight) { x.color.set(MP.hemi[0]); x.groundColor.set(MP.hemi[1]); x.intensity = MP.hemi[2]; } });
    k.key.intensity = .55; k.key.position.set(-3, 6, 8); k.key.target.position.set(0, 0, 0); scene.add(k.key.target);
    Object.assign(k.key.shadow.camera, { left: -5, right: 5, top: 4, bottom: -4, near: 1, far: 20 }); k.key.shadow.camera.updateProjectionMatrix();
    /* 벽 */
    const wt = wallTex(q, o.map); wt.wrapS = wt.wrapT = T.RepeatWrapping; wt.repeat.set(o.map === 'A' ? 5 : o.map === 'D' ? 4 : 3, o.map === 'A' ? 3.2 : o.map === 'D' ? 2.6 : 2);
    const wall = q.plane(16, 10, new T.MeshStandardMaterial({ map: wt, roughness: .9 }), 0, 0, WALL_Z); wall.receiveShadow = true;
    if (o.map === 'B' || o.map === 'D') q.box(16, .14, .08, q.m(o.map === 'B' ? 0x2a1a10 : 0x2D5DC8), 0, -.95, WALL_Z + .04);
    if (o.map === 'C') { q.box(16, .9, .05, q.m(0xa77b4f, { roughness: .6 }), 0, -1.95, WALL_Z + .03); q.box(16, .05, .07, q.m(0x7a5230), 0, -1.48, WALL_Z + .05); }
    /* 과녁 + 벽에 닿는 그림자 */
    const B = board(q); const sh = K3.ao(3.3, 3.3, .55); sh.rotation.x = 0; sh.position.set(.06, -.1, WALL_Z + .01); scene.add(sh);
    /* 펜던트 스포트(과녁 집중광, 다트 그림자) */
    for (const s of [-1, 1]) { const L = new T.SpotLight(MP.spot[0], MP.spot[1], 9, .55, .6, 1.4); L.position.set(s * .95, 1.4, .55 + 1.2); L.target.position.set(s * .15, -.1, 0); L.castShadow = true; L.shadow.mapSize.set(1024, 1024); L.shadow.bias = -.0004; L.shadow.radius = 3; scene.add(L, L.target); q.lights.push(L); }
    const fill = new T.PointLight(0xffe7cf, .35, 14, 2); fill.position.set(0, 0, 6); scene.add(fill);
    /* 소품 */
    const groups = [];
    for (const [id, x, y, z, s, ry, opt] of MP.items) { const P_ = PROPS[PI[id]]; const g = q.G(x, y, z); g.scale.setScalar(s || 1); g.rotation.y = ry || 0; P_.fn(q, g, Object.assign({}, opt, o.api ? { api: o.api } : null)); q.used.add(id); groups.push(g); }
    return { q, board: B, anims: q.anims, used: q.used, lights: q.lights, groups };
  }

  /* 시트용: 소품 60종을 격자로 */
  function sheetProps(k) {
    const q = kit(k), { T, scene } = k; scene.background = k.lin(0x3a3a44); scene.add(new T.AmbientLight(0xffffff, .5)); k.key.intensity = 1;
    if (!faceTex) { faceTex = new T.CanvasTexture(faceCanvas()); faceTex.encoding = T.sRGBEncoding; }
    const cells = [];
    PROPS.forEach((P_, i) => { const g = q.G(0, 0, 0); P_.fn(q, g, {}); const bb = new T.Box3().setFromObject(g), sz = bb.getSize(new T.Vector3()), c = bb.getCenter(new T.Vector3()), m = Math.max(sz.x, sz.y, sz.z * .6) || 1; const w = new T.Group(); scene.add(w); w.add(g); g.position.sub(c); w.scale.setScalar(1.6 / m); w.rotation.y = .35; w.rotation.x = .12; const col = i % 10, row = Math.floor(i / 10); w.position.set((col - 4.5) * 2, (2.5 - row) * 2.2, 0); cells.push({ id: P_.id, name: P_.name, cat: P_.cat, col, row }); q.used.add(P_.id); });
    return { q, cells };
  }
  function sheetDarts(k) {
    const q = kit(k), { T, scene } = k; scene.background = k.lin(0x2a2440); scene.add(new T.AmbientLight(0xffffff, .6));
    LOOKS.forEach((L, i) => { const d = dart(q, L); d.g.rotation.set(0, Math.PI / 2, 0); d.g.position.set(-.26, (4.5 - i) * .2, 0); d.g.scale.setScalar(1); scene.add(d.g); });
    return { q };
  }

  return { S, BR, FACE, WALL_Z, P, LOOKS, PROPS, MAPS, board, dart, build, sheetProps, sheetDarts, kit, faceCanvas };
})();
