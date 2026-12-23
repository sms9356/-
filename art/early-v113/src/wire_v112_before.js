/* 「랜선 추적」 v3.4 — 3D 패치 패널과 동료 책상. 다섯 번 추적하고, 추적할수록 선이 4→8가닥으로 늘고 더 엉키며 색이 헷갈려진다:
   1차 또렷한 색 → 2차 두 색 무리 → 3차 한 색의 농담 → 4차 거의 같은 회색 → 5차 선 중간에서 색이 바뀜. 선은 앞뒤로 겹쳐 지나가 꼬임이 보인다.
   WebGL이 없으면 같은 규칙의 2D판(겹침 순서를 깊이로 정렬해 그림) */
const WIRE_OWN = ['라무', '싱유', '이투', '모나양', '김쿼카', '메루', '목츄리', '한아련', '김병살'];
const WIRE_SAY = ['어? 제 인터넷 왜 끊겨요?', '저 지금 보고서 올리던 중이었는데요…', '화상 회의 중이었어요!!', '누구야, 내 선 뽑은 사람!', '방금 쓰던 메일 날아갔어요…'];
const wireHsl = (hh, s, l) => { s /= 100; l /= 100; const f = n => { const k2 = (n + hh / 30) % 12, a = s * Math.min(l, 1 - l); return Math.round(255 * (l - a * Math.max(-1, Math.min(k2 - 3, 9 - k2, 1)))); }; return '#' + [f(0), f(8), f(4)].map(v => v.toString(16).padStart(2, '0')).join(''); };
function wirePlan(n, relax) {
  const N = Math.min(8, 4 + n - (relax ? 1 : 0)); let perm; do perm = shuffle([...Array(N).keys()]); while (perm.filter((p, i) => p === i).length > 1);
  const mine = irand(0, N - 1), own = shuffle(WIRE_OWN.slice()).slice(0, N); own[mine] = '김사원';
  let cols;
  if (n === 0) cols = shuffle(['#d23c3c', '#2f6fd6', '#2f9a5a', '#e0a020', '#8a4fc2', '#e06a9a', '#20a0b0', '#8a6243']).slice(0, N).map(x => [x, x]);
  else if (n === 1) { const hs = shuffle([210, 25, 140, 0]).slice(0, 2); cols = [...Array(N)].map((_, i) => { const x = wireHsl(hs[i % 2], 62, 46 + (i >> 1) % 3 * 7); return [x, x]; }); }
  else if (n === 2) { const hh = pick([210, 140, 20]); cols = [...Array(N)].map(() => { const x = wireHsl(hh + rand(-8, 8), rand(48, 66), rand(42, 60)); return [x, x]; }); }
  else if (n === 3) cols = [...Array(N)].map(() => { const x = wireHsl(215, rand(6, 14), rand(70, 80)); return [x, x]; });
  else { const base = shuffle(['#d23c3c', '#2f6fd6', '#2f9a5a', '#e0a020', '#8a4fc2', '#e06a9a', '#20a0b0', '#c9d0dc']).slice(0, N); cols = base.map((x, i) => [x, base[(i + 1 + irand(0, N - 2)) % N]]); }
  /* each cable: control points from its port down to its PC; the middle ones wander sideways (more each trace) and in depth (that makes the over/under crossings) */
  const amp = .55 + n * .2, m = 3 + n, path = [...Array(N)].map((_, i) => { const x0 = i / (N - 1), x1 = perm[i] / (N - 1), pts = [];
    for (let s = 0; s <= m + 1; s++) { const u = s / (m + 1), e = u * u * (3 - 2 * u), mid = s > 0 && s <= m;
      pts.push({ u, x: clamp(x0 + (x1 - x0) * e + (mid ? rand(-1, 1) * amp / (N - 1) * 1.6 : 0), .02, .98), z: mid ? rand(0, 1) : .5 }); }
    return pts; });
  return { N, perm, mine, own, cols, path };
}
function wire2D(root, c) {
  const k = KD(root, c), g = k.g, need = c.relax ? 3 : 5; let n = 0, P, layer, lock = false;
  const TX = i => Math.round(22 + 169 * i / (P.N - 1)), TOP = 30, BOT = 108;
  const make = () => { P = wirePlan(n, c.relax); lock = false;
    layer = DOT.pre(q => { q.fillStyle = '#2a2632'; q.fillRect(0, 0, 213, 137); q.fillStyle = '#332e3d'; for (let i = 0; i < 80; i++) q.fillRect((i * 71) % 213, (i * 43) % 137, 2, 1); q.fillStyle = '#2b3566'; q.fillRect(0, 0, 213, 14); DOT.bev(q, 8, 16, 197, 16, '#5c6679');
      /* sample every cable, cut into short pieces with a depth, then paint far pieces first so the crossings show who is on top */
      const seg = [];
      P.path.forEach((pts, i) => { const sx = t => { const f = t * (pts.length - 1), a = Math.min(pts.length - 2, Math.floor(f)), r = f - a, p0 = pts[Math.max(0, a - 1)], p1 = pts[a], p2 = pts[a + 1], p3 = pts[Math.min(pts.length - 1, a + 2)], cr = (A, B, C, D) => .5 * (2 * B + (-A + C) * r + (2 * A - 5 * B + 4 * C - D) * r * r + (-A + 3 * B - 3 * C + D) * r * r * r); return [cr(p0.x, p1.x, p2.x, p3.x), cr(p0.z, p1.z, p2.z, p3.z)]; };
        for (let y = TOP; y <= BOT; y++) { const t = (y - TOP) / (BOT - TOP), [xx, zz] = sx(t), col = t < .5 ? P.cols[i][0] : P.cols[i][1]; seg.push({ x: Math.round(22 + 169 * xx), y, z: zz, col }); } });
      seg.sort((a, b) => a.z - b.z);
      for (const s of seg) { q.fillStyle = '#241C1A'; q.fillRect(s.x - 2, s.y, 5, 1); q.fillStyle = s.col; q.fillRect(s.x - 1, s.y, 3, 1); q.fillStyle = 'rgba(255,255,255,.3)'; q.fillRect(s.x - 1, s.y, 1, 1); }
      for (let i = 0; i < P.N; i++) { DOT.bev(q, TX(i) - 5, 20, 10, 10, '#241C1A'); q.fillStyle = '#F2BB66'; q.fillRect(TX(i) - 2, 24, 4, 3); const X = TX(i); DOT.bev(q, X - 9, BOT, 18, 13, i === P.mine ? '#F2BB66' : '#8a94a6'); q.fillStyle = i === P.mine ? '#FFFDF8' : '#9fd4ff'; q.fillRect(X - 6, BOT + 3, 12, 6); q.fillStyle = '#241C1A'; q.fillRect(X - 3, BOT + 13, 6, 2); q.fillRect(X - 6, BOT + 15, 12, 1); } });
    k.hud(`추적 ${n} / ${need} · 선 ${P.N}가닥`); }; make();
  if (window.__toegun) window.__toegun.wireAns = () => P ? P.perm.indexOf(P.mine) : -1;
  const choose = i => { if (lock || i < 0 || i >= P.N) return; if (P.perm[i] === P.mine) { lock = true; n++; sfx.ok(); k.fx.add(TX(i), 24, ['#F2BB66', '#FFFDF8'], 12, 60); if (n >= need) c.after(350, () => c.win()); else c.after(500, make); } else { const who = P.own[P.perm[i]]; c.fail(`${i + 1}번 포트를 뽑았더니 ${who} 자리 인터넷이 끊겼습니다.\n${who}: “${pick(WIRE_SAY)}”`); } };
  k.onTap = (x, y) => { if (y > 44) return; let b = -1, bd = 12; for (let i = 0; i < P.N; i++) { const d = Math.abs(TX(i) - x); if (d < bd) { bd = d; b = i; } } choose(b); }; k.onKey = code => { const m = /^(?:Digit|Numpad)([1-9])$/.exec(code); if (m) choose(+m[1] - 1); };
  c.frame(dt => { g.drawImage(layer, 0, 0); for (let i = 0; i < P.N; i++) { const hov = k.my <= 44 && Math.abs(k.mx - TX(i)) < 10; k.txt(String(i + 1), TX(i), 43, hov ? '#F2BB66' : '#FFFDF8'); } k.txt('내 PC', TX(P.mine), 134, '#F2BB66'); k.fx.draw(g, dt); });
}
add({ id: 'wire', name: '랜선 추적', cmd: '내 PC에 꽂힌 랜선이 몇 번 포트인지 찾아라', hint: '엉킨 선을 따라가 위쪽 포트를 클릭 (숫자 키) · 다섯 번 추적 · 갈수록 선이 늘고 색이 헷갈립니다 · 틀리면 실패', boss: '인터넷이 안 된다고? 선이 어디 꽂혔나 보게.', time: 46, lv: 2, icon: '🔌',
  setup(root, c) {
    const k = g3(root, c); if (!k) return wire2D(root, c);
    const { T, scene, cam, M, box, rb, cyl } = k, inp = K3I(root, c), hud = hud3(root), need = c.relax ? 3 : 5, FONT = "'Galmuri Display','Malgun Gothic',sans-serif";
    let n = 0, P = null, lock = false, grp = null, glowT = 0, hot = null, t = 0;
    scene.background = K3.lin(0x1b1e29);
    /* the wall behind: a dark perforated network-room board, so the cables throw shadows and their depth reads */
    const wallT = k.ctex(256, 256, q => { q.fillStyle = '#2a2f3d'; q.fillRect(0, 0, 256, 256); q.fillStyle = '#20242f'; for (let y = 8; y < 256; y += 16) for (let x = 8 + (y / 16 % 2) * 8; x < 256; x += 16) q.fillRect(x, y, 3, 3); q.fillStyle = 'rgba(255,255,255,.03)'; q.fillRect(0, 0, 256, 2); });
    wallT.wrapS = wallT.wrapT = T.RepeatWrapping; wallT.repeat.set(6, 4);
    box(32, 18, .2, M(0xffffff, { map: wallT, roughness: .9 }), 0, 1, -.7);
    /* patch panel: steel with rack ears and screws, eight-or-fewer ports per trace, number plates above, link LEDs */
    const steel = M(0x8f97a5, { roughness: .35, metalness: .6 }), dark = M(0x15171d, { roughness: .6 });
    rb(13.4, 1.3, .5, .06, steel, 0, 3.75, 0); [-1, 1].forEach(s => { box(.55, 1.6, .1, steel, s * 6.95, 3.75, .05); [3.25, 4.25].forEach(y => cyl(.08, .08, .06, M(0xd9dde4, { metalness: .8, roughness: .3 }), s * 6.95, y, .12, null, 10).rotation.x = Math.PI / 2); });
    box(13.2, .05, .52, M(0x5c6679, { roughness: .4, metalness: .5 }), 0, 3.12, 0);
    /* desk and monitors */
    const wood = k.ctex(256, 64, q => { q.fillStyle = '#9c7350'; q.fillRect(0, 0, 256, 64); for (let i = 0; i < 90; i++) { q.fillStyle = i % 3 ? 'rgba(80,50,28,.16)' : 'rgba(255,225,180,.08)'; q.fillRect((i * 97) % 256 - 20, (i * 29) % 64, 20 + (i * 13) % 70, 1); } });
    box(16, .3, 3.2, M(0xffffff, { map: wood, roughness: .5 }), 0, -3.45, .6); box(16.02, .06, .06, M(0x6a4a32), 0, -3.3, 2.2);
    const X = (i, N) => -5.7 + 11.4 * i / (N - 1);
    const label = (txt, w, hh, fg, bg, px) => { const tx = k.ctex(w * 64 | 0, hh * 64 | 0, q => { q.fillStyle = bg; q.fillRect(0, 0, q.canvas.width, q.canvas.height); q.fillStyle = fg; q.font = `${px}px ${FONT}`; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText(txt, q.canvas.width / 2, q.canvas.height / 2 + 2); }); return new T.Mesh(new T.PlaneGeometry(w, hh), new T.MeshBasicMaterial({ map: tx, toneMapped: false })); };
    const disposeGrp = () => { if (!grp) return; scene.remove(grp); grp.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material && o.material.map) o.material.map.dispose(); }); grp = null; };
    const build = () => {
      disposeGrp(); P = wirePlan(n, c.relax); lock = false; hot = null; grp = new T.Group(); scene.add(grp); const N = P.N, G = grp;
      const add = (geo, mat, x, y, z) => { const m = new T.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; G.add(m); return m; };
      P.ports = []; P.tubes = [];
      for (let i = 0; i < N; i++) { const x = X(i, N);
        add(new T.BoxGeometry(.56, .46, .08), dark, x, 3.62, .27); add(new T.BoxGeometry(.3, .06, .02), M(0xc9a24a, { metalness: .7, roughness: .3 }), x, 3.5, .32);
        const led = add(new T.BoxGeometry(.1, .1, .04), new T.MeshBasicMaterial({ color: 0x5cff8a, toneMapped: false }), x + .36, 3.8, .28);
        const lb = label(String(i + 1), .5, .38, '#241C1A', '#FFFDF8', 20); lb.position.set(x, 4.17, .26); G.add(lb);
        P.ports.push({ x, led, lb }); }
      for (let j = 0; j < N; j++) { const x = X(j, N), me = j === P.mine;
        add(new T.CylinderGeometry(.06, .06, .5, 8), M(0x2a2d36), x, -3.05, .15); add(new T.BoxGeometry(.5, .05, .32), M(0x2a2d36), x, -3.28, .15);
        add(new T.BoxGeometry(1.28, .86, .1), M(0x24262e, { roughness: .4 }), x, -2.42, .15);
        const scr = k.ctex(160, 104, q => { const gr = q.createLinearGradient(0, 0, 0, 104); gr.addColorStop(0, me ? '#ffe9b8' : '#6f9fd8'); gr.addColorStop(1, me ? '#F2BB66' : '#3b5bbd'); q.fillStyle = gr; q.fillRect(0, 0, 160, 104);
          q.fillStyle = me ? '#241C1A' : 'rgba(255,255,255,.85)'; q.font = `${me ? 34 : 24}px ${FONT}`; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText(me ? '내 PC' : P.own[j], 80, 54); });
        const sp = new T.Mesh(new T.PlaneGeometry(1.14, .72), new T.MeshBasicMaterial({ map: scr, toneMapped: false })); sp.position.set(x, -2.42, .21); G.add(sp);
        const tag = label(P.own[j], 1.0, .26, me ? '#241C1A' : '#FFFDF8', me ? '#F2BB66' : '#3a2c28', 15); tag.position.set(x, -3.33, 2.21); G.add(tag);
        if (me) k.glow(0xffd27a, 2.4, .35, x, -2.4, .4, G); }
      /* cables: smooth tubes, vertex-coloured so a cable can change colour along its length on the last trace */
      P.path.forEach((pts, i) => { const x0 = X(i, N), x1 = X(P.perm[i], N), V = T.Vector3;
        const cp = [new V(x0, 3.62, .62), new V(x0, 3.25, .8)];
        pts.forEach((p, s) => { if (s === 0 || s === pts.length - 1) return; cp.push(new V(-5.7 + 11.4 * p.x, 2.75 - p.u * 4.3, .3 + p.z * 1.5)); });
        cp.push(new V(x1, -1.6, .6), new V(x1, -1.98, .12));
        const curve = new T.CatmullRomCurve3(cp, false, 'catmullrom', .5), TS = 180, RS = 8, geo = new T.TubeGeometry(curve, TS, .085, RS, false);
        const ca = new T.Color(P.cols[i][0]).convertSRGBToLinear(), cb = new T.Color(P.cols[i][1]).convertSRGBToLinear(), arr = new Float32Array(geo.attributes.position.count * 3);
        for (let v = 0; v < geo.attributes.position.count; v++) { const u = Math.floor(v / (RS + 1)) / TS, w = clamp((u - .42) / .16, 0, 1), cc = ca.clone().lerp(cb, w); arr[v * 3] = cc.r; arr[v * 3 + 1] = cc.g; arr[v * 3 + 2] = cc.b; }
        geo.setAttribute('color', new T.BufferAttribute(arr, 3));
        const mat = new T.MeshStandardMaterial({ color: 0xffffff, vertexColors: true, roughness: .42, metalness: .05, emissive: 0x000000 }), tube = add(geo, mat, 0, 0, 0); P.tubes.push(tube);
        const boot = new T.MeshStandardMaterial({ color: new T.Color(P.cols[i][0]).convertSRGBToLinear(), roughness: .5 });
        add(new T.BoxGeometry(.34, .3, .26), M(0xdfe8f0, { transparent: true, opacity: .75, roughness: .2 }), x0, 3.62, .4); add(new T.BoxGeometry(.26, .24, .22), boot, x0, 3.62, .58);
      });
      hud(`추적 ${n} / ${need} · 선 ${N}가닥`);
      /* where the ports land on screen, for clicks and the hover mark */
      P.scr = P.ports.map(p => new T.Vector3(p.x, 3.75, .3).project(cam));
    };
    cam.position.set(0, .55, 13.4); cam.lookAt(0, .55, 0); cam.updateMatrixWorld(); build();
    if (window.__toegun) window.__toegun.wireAns = () => P && !lock ? P.perm.indexOf(P.mine) : -1;  /* test hook, like play() */
    const portAt = (x, y) => { if (!P || y < P.scr[0].y - .2) return -1; let b = -1, bd = 1 / (P.N - 1) * .55; P.scr.forEach((s, i) => { const d = Math.abs(s.x - x); if (d < bd) { bd = d; b = i; } }); return b; };
    const choose = i => { if (lock || !P || i < 0 || i >= P.N) return;
      if (P.perm[i] === P.mine) { lock = true; n++; sfx.ok(); glowT = .7; P.tubes[i].material.emissive.setHex(0x8a6a20); P.ports[i].led.material.color.setHex(0xffd27a);
        if (n >= need) c.after(500, () => c.win()); else c.after(700, build); }
      else { const who = P.own[P.perm[i]]; P.tubes[i].material.emissive.setHex(0x6a1a10); c.fail(`${i + 1}번 포트를 뽑았더니 ${who} 자리 인터넷이 끊겼습니다.\n${who}: “${pick(WIRE_SAY)}”`); } };
    inp.onTap = (x, y) => choose(portAt(x, y)); inp.onKey = code => { const m = /^(?:Digit|Numpad)([1-9])$/.exec(code); if (m) choose(+m[1] - 1); };
    c.frame(dt => { t += dt;
      if (P) { const hv = portAt(inp.x, inp.y); if (hv !== hot) { if (hot !== null && P.ports[hot]) P.ports[hot].lb.scale.setScalar(1); hot = hv; if (hv >= 0) P.ports[hv].lb.scale.setScalar(1.25); }
        P.ports.forEach((p, i) => { if (!(lock && P.perm[i] === P.mine)) p.led.visible = Math.floor(t * 6 + i * 1.7) % 4 !== 0; }); }
      if (glowT > 0) glowT -= dt;
      k.render(); });
  } });
