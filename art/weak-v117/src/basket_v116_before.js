/* ==== 종이공 골인(basket) v5.5 리마스터 ==== */
add({ id: 'basket', name: '종이공 골인', cmd: BASKET_TEXT.cmd, hint: BASKET_TEXT.hint, boss: '쓰레기는 쓰레기통에. 앉아서 던지지 말고.', time: BASKET_CONFIG.TIME_LIMIT, need: 14, lv: 2, icon: '🗑️',
  setup(root, c) {
    /* v5.5 remaster: Blender 사무실 5종(게임 카메라와 같은 시점으로 사전 렌더) 위에 three.js 전용 장면(휴지통 10종 · 구겨진 종이 10종 · SD 김사원 관절 리그)을 같은 카메라로 겹침.
       규칙: 마우스로 입구 높이 평면을 조준 → 누르고 있으면 강도 게이지(1.2초 왕복) → 놓으면 오른손에서 종이공이 떨어져 나감.
       판정은 basket_data.js의 물리 한 벌(1/120초 고정 걸음) — 예상 점선 · 실제 비행 · 테두리 · 벽 · 바닥 충돌 · 입구 통과 골인이 모두 같은 계산 */
    if (!document.getElementById('bk-css')) document.head.append(h('style', { id: 'bk-css' }, BASKET_CSS));
    const C = BASKET_CONFIG, V = BASKET_VIEW, AS = (C.ANIMATION_SPEED || 1) * (C.GAME_SPEED || 1), CAM = basketCam(V), W = V.W, H = V.H;
    const FNT = "'Galmuri Display','Malgun Gothic',sans-serif", PX = BASKET_PIX;
    const bagPick = (k, keys, on) => { if (!on) return keys[0]; if (!BASKET_BAG[k].length) { BASKET_BAG[k] = shuffle(keys.slice()); if (BASKET_BAG[k][0] === BASKET_LAST[k]) BASKET_BAG[k].push(BASKET_BAG[k].shift()); } return BASKET_LAST[k] = BASKET_BAG[k].shift(); };
    const roomId = (window.__basketTest && BASKET_ROOMS[window.__basketRoom]) ? window.__basketRoom : bagPick('room', Object.keys(BASKET_ROOMS), C.RANDOM_BACKGROUND && C.BACKGROUND_VARIANTS > 1), ROOM = BASKET_ROOMS[roomId];
    const binId = (window.__basketTest && BASKET_BINS[window.__basketBin]) ? window.__basketBin : bagPick('bin', Object.keys(BASKET_BINS), C.RANDOM_BIN && C.BIN_VARIANTS > 1), BIND = BASKET_BINS[binId];
    const paperKeys = Object.keys(BASKET_PAPERS), paperOf = i => C.RANDOM_PAPER && C.PAPER_VARIANTS > 1 ? bagPick('paper', paperKeys, true) : 'PAPER01';
    const touchUI = !!((window.matchMedia && matchMedia('(pointer: coarse)').matches) || window.__basketTouch);
    const relax = !!c.relax, NEED = basketNeed(relax, C), SHOTS = basketShots(relax, C), IDEAL = basketIdeal(relax, C);
    root.classList.add('bk-root');
    const stage = h('div', { class: 'bk-stage' }), bgc = h('canvas', { class: 'bk-bg', width: W * 2, height: H * 2 }), hud = h('canvas', { class: 'bk-hud', width: W * 2, height: H * 2 });
    const bg = bgc.getContext('2d'), g = hud.getContext('2d'); stage.append(bgc); root.append(stage);

    /* ---------- 소리(전용 합성 18종 · 공통 음소거 따름 · 같은 소리 연타 제한) ---------- */
    const last = {}, gate = (k, ms) => { const n = performance.now(); if (last[k] && n - last[k] < ms) return false; last[k] = n; return true; };
    const noise = (sec, type, f, vol, qq = 1, when = 0) => { if (opt.muted || !actx) return; try {
      const n = Math.floor(actx.sampleRate * sec), b = actx.createBuffer(1, n, actx.sampleRate), dd = b.getChannelData(0);
      for (let i = 0; i < n; i++) dd[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 1.4);
      const s = actx.createBufferSource(), fl = actx.createBiquadFilter(), gn = actx.createGain(); s.buffer = b; fl.type = type; fl.frequency.value = f; fl.Q.value = qq; gn.gain.value = vol;
      s.connect(fl); fl.connect(gn); gn.connect(out()); s.start(actx.currentTime + when); } catch (e) {} };
    const metal = BIND.kind === 'mesh' || BIND.metal > .5, woody = BIND.kind === 'wood';
    const SND = {
      crumple: () => { for (let i = 0; i < 7; i++) noise(.07, 'bandpass', 2600 + Math.random() * 2200, .05, 1.6, i * .09); },             // 1 종이 구기기
      pick: () => { noise(.06, 'bandpass', 3200, .04, 2); tone(700, .04, 'triangle', .02); },                                             // 2 새 종이공 집기
      aim: () => { if (gate('aim', 120)) tone(1200, .015, 'triangle', .008); },                                                         // 3 조준 이동
      charge: () => { tone(330, .08, 'triangle', .025); },                                                                                 // 4 힘 모으기 시작
      top: () => { if (gate('top', 900)) tone(990, .05, 'square', .015); },                                                              // 5 게이지 끝
      throw: () => { noise(.18, 'bandpass', 900, .09, 1.1); noise(.1, 'highpass', 3000, .03); },                                         // 6 휙
      flutter: () => { if (gate('flut', 200)) noise(.12, 'bandpass', 1800, .015, 3); },                                                 // 7 비행 바스락
      rim: s => { if (!gate('rim', 70)) return; const v = Math.min(1, s / 6);                                                            // 8 테두리
        if (metal) { tone(1850, .12, 'triangle', .05 * v + .02); tone(2780, .09, 'sine', .03 * v + .01, .01); } else if (woody) { tone(420, .06, 'triangle', .05 * v + .02); noise(.04, 'bandpass', 900, .05); } else { tone(620, .06, 'square', .025 * v + .01); noise(.04, 'bandpass', 1400, .05); } },
      wall: s => { if (gate('wall', 90)) { noise(.06, 'lowpass', metal ? 1500 : 700, .05 + Math.min(.05, s / 60)); if (metal) tone(900, .05, 'triangle', .015); } },   // 9 벽
      bottom: () => { if (gate('bot', 120)) { noise(.09, 'bandpass', 1400, .08, 1.2); tone(180, .06, 'sine', .03); } },                 // 10 휴지통 바닥
      ball: () => { if (gate('pb', 120)) noise(.05, 'bandpass', 2400, .05, 2); },                                                       // 11 종이끼리
      floor: s => { if (gate('fl', 110)) { noise(.07, 'bandpass', 1200, .05 + Math.min(.06, s / 50), 1.3); tone(140, .04, 'sine', .02); } },   // 12 바닥 톡
      roll: () => { if (gate('roll', 260)) noise(.16, 'bandpass', 2200, .012, 2.5); },                                                  // 13 구르기
      goal: () => { [784, 988, 1175].forEach((f, i) => tone(f, .12, 'triangle', .05, i * .07)); },                                      // 14 골인
      perfect: () => { [1568, 1976, 2349].forEach((f, i) => tone(f, .08, 'sine', .03, .22 + i * .05)); },                              // 15 완벽한 투척(테두리 안 닿음)
      miss: () => { tone(392, .14, 'triangle', .04); tone(330, .2, 'triangle', .04, .12); },                                            // 16 아쉬움
      move: () => { noise(.3, 'lowpass', 500, .06, .8); tone(220, .1, 'sine', .02, .2); },                                              // 17 휴지통 옮기기
      win: () => { [659, 784, 988, 1319, 1568].forEach((f, i) => tone(f, .16, 'triangle', .055, i * .09)); },                          // 18 최종 성공
      lose: () => { [392, 349, 294].forEach((f, i) => tone(f, .22, 'triangle', .045, i * .16)); }                                       // (실패 종료)
    };

    /* ---------- 상태 ---------- */
    let started = false, done = null, t = 0, endT = 0, goals = 0, shotsLeft = SHOTS, shotNo = 0, perfectN = 0, rimN = 0;
    let state = 'PAPER_CRUMPLE', stT = 0, holdT = 0, power = .5, frozen = null, react = null, relocate = null, banner = null, foldT = 0;
    let expr = '기본', bubble = null, parts = [], recoil = 0, prevTop = false, testFps = 0;
    const balls = [];                                  // { o: 물리, m: 메시, paper, judged, inBin }
    let binPos = basketPlace(Math.random, 'A', relax, binId, C, V, null), BIN = basketBin(binId, binPos.x, binPos.z, relax, C);
    const aimT = [clamp(BIN.x - 1.4, -C.AIM_X, C.AIM_X), C.BIN_HEIGHT, BIN.z + 1.6], aim = aimT.slice();
    let curPaper = paperOf(0), RELEASE = V.RELEASE.slice();
    const setState = s => { if (state !== s) { state = s; stT = 0; } };

    /* ---------- 3D(전용 렌더러 · 카메라) — WebGL이 없으면 2.5D 캔버스로 같은 규칙 ---------- */
    const T = window.THREE; let R = null, scene = null, cam = null, K = null;
    const disp = [];                                   // 끝날 때 정리할 geometry · material · texture
    const keep = x => { disp.push(x); return x; };
    if (T && !window.__basketNo3D) try {
      R = new T.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
      R.setPixelRatio(clamp((window.devicePixelRatio || 1) * Math.min(innerWidth / 1280, innerHeight / 720), 1, 2)); R.setSize(W, H, false); R.setClearColor(0, 0);
      R.outputEncoding = T.sRGBEncoding; R.toneMapping = T.ACESFilmicToneMapping; R.toneMappingExposure = ROOM.ex;
      R.shadowMap.enabled = !!C.ENABLE_DYNAMIC_SHADOWS; R.shadowMap.type = T.PCFSoftShadowMap;
      R.domElement.className = 'bk-gl'; stage.append(R.domElement);
    } catch (e) { R = null; }
    stage.append(hud);
    c.cleanup(() => { for (const x of disp) try { x.dispose(); } catch (e) {} disp.length = 0; if (R) try { R.dispose(); R.forceContextLoss(); } catch (e) {} });
    const lin = v => new T.Color(v).convertSRGBToLinear();
    const ctex = (w, hh, draw, rep) => { const cn = document.createElement('canvas'); cn.width = w; cn.height = hh; draw(cn.getContext('2d'), w, hh); const tx = keep(new T.CanvasTexture(cn)); tx.encoding = T.sRGBEncoding; tx.anisotropy = 8; if (rep) { tx.wrapS = tx.wrapT = T.RepeatWrapping; tx.repeat.set(rep[0], rep[1]); } return tx; };
    const MAT = (col, o) => keep(new T.MeshStandardMaterial(Object.assign({ color: lin(col), roughness: .6, metalness: 0, envMapIntensity: .8 }, o)));

    if (R) {
      scene = new T.Scene(); cam = new T.PerspectiveCamera(V.FOV, W / H, .1, 80); cam.position.set(...V.POS); cam.lookAt(...V.TGT);
      /* 환경광: 사무실 색으로 칠한 작은 방을 흐린 큐브맵으로(금속 반사 · 채움광) */
      try {
        const es = new T.Scene(), [top, mid, hot] = ROOM.env;
        const sky = ctex(8, 64, (x, w, hh) => { const l = x.createLinearGradient(0, 0, 0, hh); l.addColorStop(0, top); l.addColorStop(.5, mid); l.addColorStop(1, '#2a2220'); x.fillStyle = l; x.fillRect(0, 0, w, hh); });
        es.add(new T.Mesh(keep(new T.SphereGeometry(20, 24, 12)), keep(new T.MeshBasicMaterial({ map: sky, side: T.BackSide }))));
        const pan = new T.Mesh(keep(new T.PlaneGeometry(16, 7)), keep(new T.MeshBasicMaterial({ color: new T.Color(hot).multiplyScalar(2.4), side: T.DoubleSide }))); pan.position.set(0, 5, -16); es.add(pan);
        const pm = new T.PMREMGenerator(R), et = pm.fromScene(es, .04).texture; pm.dispose(); keep(et); scene.environment = et;
      } catch (e) {}
      scene.add(new T.HemisphereLight(lin(ROOM.hemi[0]), lin(ROOM.hemi[1]), ROOM.hemi[2]));
      const key = new T.DirectionalLight(lin(ROOM.key[0]), ROOM.key[1]), kp = ROOM.key[2]; key.position.set(kp[0], kp[1], kp[2] - 8); key.target.position.set(.5, 0, -8); scene.add(key, key.target);
      if (C.ENABLE_DYNAMIC_SHADOWS) { key.castShadow = true; key.shadow.mapSize.set(2048, 2048); Object.assign(key.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9, near: 1, far: 60 }); key.shadow.bias = -.0006; key.shadow.normalBias = .02; key.shadow.radius = 4; }
      const fill = new T.DirectionalLight(lin(ROOM.fill[0]), ROOM.fill[1]); fill.position.set(3, 6, 10); scene.add(fill);
      const rim = new T.DirectionalLight(0xffffff, .35); rim.position.set(-4, 5, -14); scene.add(rim);       // 캐릭터 · 휴지통 외곽 보조광
      const shadowFloor = new T.Mesh(keep(new T.PlaneGeometry(40, 40)), keep(new T.ShadowMaterial({ opacity: ROOM.shadow }))); shadowFloor.rotation.x = -Math.PI / 2; shadowFloor.position.set(0, .002, -6); shadowFloor.receiveShadow = true; scene.add(shadowFloor);
      K = { key };
    }
    /* 바닥 접지 그림자(부드러운 원) */
    const blobT = R && ctex(64, 64, (x) => { const r = x.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(0,0,0,.75)'); r.addColorStop(.55, 'rgba(0,0,0,.32)'); r.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = r; x.fillRect(0, 0, 64, 64); });
    const blob = (w, d, op) => { const m = new T.Mesh(keep(new T.PlaneGeometry(w, d)), keep(new T.MeshBasicMaterial({ map: blobT, transparent: true, opacity: op, depthWrite: false }))); m.rotation.x = -Math.PI / 2; m.position.y = .004; m.renderOrder = 1; return m; };

    /* ---------- 휴지통 3D(충돌체와 같은 치수: 입구 안쪽 = basketSd 0선) ---------- */
    const outline = (b, s, off, n) => {                 // 높이 비율 s, 바깥쪽 오프셋 off → [x, z, nx, nz] n개
      const pts = [];
      if (b.shape === 'round') { for (let i = 0; i <= n; i++) { const a = i / n * Math.PI * 2, r = b.R * s + off; pts.push([Math.cos(a) * r, Math.sin(a) * r, Math.cos(a), Math.sin(a)]); } return pts; }
      const hx = b.hx * s - b.rc, hz = b.hz * s - b.rc, rc = b.rc + off, P = 2 * (2 * hx + 2 * hz) + 2 * Math.PI * rc;
      for (let i = 0; i <= n; i++) {
        let d = i / n * P; const segs = [[2 * hz, 'R'], [Math.PI / 2 * rc, 'c1'], [2 * hx, 'B'], [Math.PI / 2 * rc, 'c2'], [2 * hz, 'L'], [Math.PI / 2 * rc, 'c3'], [2 * hx, 'F'], [Math.PI / 2 * rc, 'c4']];
        for (const [len, k] of segs) { if (d <= len + 1e-9) {
          let x, z, nx, nz; const u = len ? d / len : 0;
          if (k === 'R') { x = hx + rc; z = -hz + 2 * hz * u; nx = 1; nz = 0; } else if (k === 'B') { x = hx - 2 * hx * u; z = hz + rc; nx = 0; nz = 1; } else if (k === 'L') { x = -hx - rc; z = hz - 2 * hz * u; nx = -1; nz = 0; } else if (k === 'F') { x = -hx + 2 * hx * u; z = -hz - rc; nx = 0; nz = -1; }
          else { const a0 = { c1: 0, c2: Math.PI / 2, c3: Math.PI, c4: Math.PI * 1.5 }[k] + u * Math.PI / 2, cx = (k === 'c1' || k === 'c4') ? hx : -hx, cz = (k === 'c1' || k === 'c2') ? hz : -hz; nx = Math.cos(a0); nz = Math.sin(a0); x = cx + nx * rc; z = cz + nz * rc; }
          pts.push([x, z, nx, nz]); break; } d -= len; }
      }
      return pts;
    };
    const sAt = (b, y) => b.taper + (1 - b.taper) * clamp(y / b.H, 0, 1);
    const loft = (b, off, y0, y1, rows, n, inward, vRep) => {     // 벽 한 겹
      const P = [], N = [], U = [], I = [], cols = n + 1;
      for (let j = 0; j <= rows; j++) { const y = y0 + (y1 - y0) * j / rows, o = outline(b, sAt(b, y), off, n); for (let i = 0; i <= n; i++) { const p = o[i]; P.push(p[0], y, p[1]); N.push(inward ? -p[2] : p[2], 0, inward ? -p[3] : p[3]); U.push(i / n, (y / b.H) * (vRep || 1)); } }
      for (let j = 0; j < rows; j++) for (let i = 0; i < n; i++) { const a = j * cols + i, bb = a + 1, cc = a + cols, d = cc + 1; if (inward) I.push(a, bb, cc, bb, d, cc); else I.push(a, cc, bb, bb, cc, d); }
      const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(P, 3)); geo.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); geo.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); geo.setIndex(I); return keep(geo);
    };
    const sweep = (b, y, off, rt, n, k) => {           // 둥근 테(관)
      const P = [], N = [], U = [], I = [], o = outline(b, sAt(b, y), off, n); k = k || 10;
      for (let i = 0; i <= n; i++) { const p = o[i]; for (let q = 0; q <= k; q++) { const a = q / k * Math.PI * 2, cx = Math.cos(a), cy = Math.sin(a); P.push(p[0] + p[2] * rt * cx, y + rt * cy, p[1] + p[3] * rt * cx); N.push(p[2] * cx, cy, p[3] * cx); U.push(i / n, q / k); } }
      for (let i = 0; i < n; i++) for (let q = 0; q < k; q++) { const a = i * (k + 1) + q, bb = a + 1, cc = a + k + 1, d = cc + 1; I.push(a, bb, cc, bb, d, cc); }
      const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(P, 3)); geo.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); geo.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); geo.setIndex(I); return keep(geo);
    };
    const disk = (b, y, off, n) => { const o = outline(b, sAt(b, y), off, n), P = [0, y, 0], N = [0, 1, 0], U = [.5, .5], I = []; o.forEach((p, i) => { P.push(p[0], y, p[1]); N.push(0, 1, 0); U.push(.5 + p[0] * .4, .5 + p[1] * .4); if (i) I.push(0, i + 1, i); });
      const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(P, 3)); geo.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); geo.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); geo.setIndex(I); return keep(geo); };
    const meshAlpha = () => ctex(256, 128, (x, w, hh) => { x.fillStyle = '#000'; x.fillRect(0, 0, w, hh); x.strokeStyle = '#fff'; x.lineWidth = 9;
      for (let k = -hh; k < w + hh; k += 32) { x.beginPath(); x.moveTo(k, 0); x.lineTo(k + hh, hh); x.stroke(); x.beginPath(); x.moveTo(k + hh, 0); x.lineTo(k, hh); x.stroke(); } });
    const woodTex = () => ctex(512, 256, (x, w, hh) => { x.fillStyle = '#8a5634'; x.fillRect(0, 0, w, hh); let sd = 77; const rn = () => (sd = sd * 16807 % 2147483647) / 2147483647;
      for (let i = 0; i < 16; i++) { x.fillStyle = `rgba(${rn() < .5 ? '60,32,16' : '180,120,70'},${(.08 + rn() * .14).toFixed(2)})`; x.fillRect(i * 32, 0, 32, hh); x.fillStyle = 'rgba(40,20,8,.55)'; x.fillRect(i * 32, 0, 2, hh); }
      for (let i = 0; i < 220; i++) { x.strokeStyle = `rgba(50,26,12,${(.08 + rn() * .2).toFixed(2)})`; x.lineWidth = 1 + rn(); const x0 = rn() * w; x.beginPath(); x.moveTo(x0, 0); for (let y = 0; y <= hh; y += 16) x.lineTo(x0 + Math.sin(y / 30 + i) * 3, y); x.stroke(); } });
    const labelTex = (text, bgc2, fg, gold) => ctex(512, 160, (x, w, hh) => { x.fillStyle = bgc2; x.fillRect(0, 0, w, hh); x.strokeStyle = gold || fg; x.lineWidth = 8; x.strokeRect(10, 10, w - 20, hh - 20);
      x.fillStyle = fg; x.font = `bold ${text.length > 6 ? 50 : 70}px ${FNT}`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(text, w / 2, hh / 2 + 4); });
    function makeBin(b) {
      const D = BASKET_BINS[b.id], grp = new T.Group(), envI = .9, n = b.shape === 'round' ? 64 : 72;
      const body = MAT(D.col, { metalness: D.metal, roughness: D.rough, envMapIntensity: envI });
      const inner = MAT(D.col, { metalness: D.metal * .8, roughness: Math.min(1, D.rough + .1), envMapIntensity: .5 }); inner.color.multiplyScalar(.72);
      const add3 = (geo, m, name, cast = true) => { const me = new T.Mesh(geo, m); me.name = name; me.castShadow = cast; me.receiveShadow = true; grp.add(me); return me; };
      if (D.kind === 'mesh') {
        const am = meshAlpha(); am.repeat.set(b.shape === 'round' ? 16 : 18, 4); am.wrapS = am.wrapT = T.RepeatWrapping;
        const wm = MAT(D.col, { metalness: D.metal, roughness: D.rough, alphaMap: am, alphaTest: .32, side: T.DoubleSide, envMapIntensity: envI });
        add3(loft(b, b.T / 2, .16, b.H - .1, 6, n, false), wm, 'bin_mesh_wall');
        add3(loft(b, b.T, b.H - .12, b.H, 1, n, false), body, 'bin_top_band'); add3(loft(b, 0, b.H - .12, b.H, 1, n, true), inner, 'bin_inner_wall');
        add3(loft(b, b.T, .04, .18, 1, n, false), body, 'bin_bottom_band'); add3(loft(b, 0, .04, .18, 1, n, true), inner, 'bin_bottom_inner');
        add3(sweep(b, b.H * .5, b.T * .6, .022, n, 6), body, 'bin_mid_ring');
      } else {
        const om = D.kind === 'wood' ? MAT('#ffffff', { map: (() => { const tx = woodTex(); tx.wrapS = tx.wrapT = T.RepeatWrapping; tx.repeat.set(2, 1); return tx; })(), roughness: D.rough, envMapIntensity: .5 }) : body;
        add3(loft(b, b.T, .02, b.H, 4, n, false), om, 'bin_outer_wall'); add3(loft(b, 0, b.bottom, b.H, 4, n, true), inner, 'bin_inner_wall');
        if (D.bands) for (const y of [.22, b.H - .26]) add3(sweep(b, y, b.T + .012, .022, n, 6), MAT('#c3c8cf', { metalness: .9, roughness: .25 }), 'bin_band');
        if (D.ribs) for (let i = 0; i < 28; i++) { const a = i / 28 * Math.PI * 2, s0 = sAt(b, .1), s1 = sAt(b, b.H - .1), r0 = b.R * s0 + b.T + .012, r1 = b.R * s1 + b.T + .012;
          const rib = new T.Mesh(keep(new T.CylinderGeometry(.018, .018, b.H - .3, 6)), body); rib.position.set(Math.cos(a) * (r0 + r1) / 2, b.H / 2 - .02, Math.sin(a) * (r0 + r1) / 2); rib.rotation.set(Math.sin(a) * (r1 - r0) / (b.H - .3) * -1, 0, Math.cos(a) * (r1 - r0) / (b.H - .3)); rib.castShadow = true; grp.add(rib); }
        if (D.label) { const s = sAt(b, .62), lw = b.hx * s * 1.5, lh = .34, pl = new T.Mesh(keep(new T.PlaneGeometry(lw, lh)), MAT('#ffffff', { map: labelTex(D.label, b.id === 'BIN10' ? '#1f2a40' : '#eef1f4', b.id === 'BIN10' ? '#f2bb66' : '#2f7a4a', b.id === 'BIN10' ? '#c9a24a' : null), roughness: .5 }));
          const tilt = Math.atan2(b.hz * (1 - b.taper), b.H); pl.position.set(0, .62, b.hz * s + b.T + .006); pl.rotation.x = -tilt; grp.add(pl); }
      }
      add3(sweep(b, b.H, b.T / 2, b.rt, n, 12), body, 'bin_top_rim');
      add3(sweep(b, .035, b.T + .015, .035, n, 8), MAT(metal ? '#1d1f24' : D.col, { metalness: metal ? .6 : D.metal, roughness: .4 }), 'bin_base_ring');
      add3(disk(b, b.bottom, 0, n), inner, 'bin_bottom', false);
      const sh = blob(b.shape === 'round' ? b.R * 2.9 : b.hx * 3, b.shape === 'round' ? b.R * 2.9 : b.hz * 3, .5); sh.name = 'bin_shadow'; grp.add(sh);
      grp.userData.collision = 'bin_collision(basketSd)'; return grp;
    }

    /* ---------- 구겨진 종이공(반지름 · 무게 같음, 그림만 10종) ---------- */
    const paperTex = {};
    const paperMap = id => paperTex[id] || (paperTex[id] = ctex(256, 256, (x, w, hh) => {
      const P = BASKET_PAPERS[id]; x.fillStyle = P.base; x.fillRect(0, 0, w, hh); x.fillStyle = P.ink; x.strokeStyle = P.ink; let sd = id.length * 97 + id.charCodeAt(6) * 13; const rn = () => (sd = sd * 16807 % 2147483647) / 2147483647;
      const lines = (y0, gap, n, a) => { x.globalAlpha = a; for (let i = 0; i < n; i++) x.fillRect(16 + rn() * 10, y0 + i * gap, 120 + rn() * 100, 4); x.globalAlpha = 1; };
      if (P.look === 'text') lines(20, 14, 16, .55);
      else if (P.look === 'approval') { lines(70, 14, 12, .5); x.lineWidth = 3; for (let i = 0; i < 3; i++) x.strokeRect(120 + i * 42, 10, 40, 46); x.fillStyle = '#c8302a'; x.globalAlpha = .8; x.beginPath(); x.arc(184, 36, 15, 0, 7); x.fill(); x.globalAlpha = 1; }
      else if (P.look === 'report') { x.fillRect(0, 0, w, 34); lines(50, 15, 13, .5); x.fillStyle = '#f2bb66'; x.fillRect(16, 12, 60, 10); }
      else if (P.look === 'lined') { x.globalAlpha = .45; for (let y = 24; y < hh; y += 18) x.fillRect(0, y, w, 2); x.globalAlpha = .7; x.lineWidth = 3; x.beginPath(); for (let i = 0; i < 4; i++) { x.moveTo(20, 40 + i * 36); for (let k = 0; k < 9; k++) x.lineTo(20 + k * 22, 36 + i * 36 + rn() * 9); } x.stroke(); x.globalAlpha = 1; }
      else if (P.look === 'note') { x.fillStyle = 'rgba(0,0,0,.08)'; x.fillRect(0, 0, w, 30); x.globalAlpha = .8; x.lineWidth = 5; x.beginPath(); x.moveTo(30, 90); x.quadraticCurveTo(90, 50, 150, 110); x.quadraticCurveTo(190, 150, 220, 90); x.stroke(); x.globalAlpha = 1; }
      else if (P.look === 'chart') { lines(20, 14, 5, .5); for (let i = 0; i < 6; i++) { x.fillStyle = ['#2f6ab8', '#3d9a6a', '#f2bb66'][i % 3]; const v = 30 + rn() * 80; x.fillRect(24 + i * 36, 220 - v, 24, v); } }
      else if (P.look === 'bill') { x.globalAlpha = .55; for (let y = 20; y < hh; y += 16) { x.fillRect(16, y, 90, 3); x.fillRect(170, y, 60, 3); } x.globalAlpha = 1; x.font = `bold 30px ${FNT}`; x.fillText('₩', 200, 230); }
      else if (P.look === 'brand') { x.fillStyle = '#2b3a55'; x.fillRect(0, 0, w, 40); x.fillStyle = '#f2bb66'; x.font = `bold 22px ${FNT}`; x.textBaseline = 'middle'; x.fillText('지력상사', 14, 21); x.fillStyle = P.ink; lines(56, 14, 13, .5); }
      x.globalAlpha = .12; for (let i = 0; i < 40; i++) { x.strokeStyle = rn() < .5 ? '#000' : '#fff'; x.lineWidth = 1 + rn() * 2; x.beginPath(); x.moveTo(rn() * w, rn() * hh); x.lineTo(rn() * w, rn() * hh); x.stroke(); } x.globalAlpha = 1;
    }));
    const crumpleGeo = seed => {
      const geo = keep(new T.IcosahedronGeometry(C.BALL_RADIUS, 2)), p = geo.attributes.position, v = new T.Vector3(); let sd = seed * 7919 + 13; const rn = () => (sd = sd * 16807 % 2147483647) / 2147483647;
      const dirs = []; for (let k = 0; k < 7; k++) { const a = rn() * 6.283, z = rn() * 2 - 1, s = Math.sqrt(1 - z * z); dirs.push([Math.cos(a) * s, Math.sin(a) * s, z, 2.5 + rn() * 4.5, rn() * 6.28, .05 + rn() * .07]); }
      for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).normalize(); let d = 0; for (const q of dirs) d += q[5] * (Math.abs(Math.sin((v.x * q[0] + v.y * q[1] + v.z * q[2]) * q[3] + q[4])) - .62);
        v.multiplyScalar(C.BALL_RADIUS * (1.02 + d)); p.setXYZ(i, v.x, v.y, v.z); }
      geo.computeVertexNormals(); return geo;
    };
    let ballSeed = 1;
    const makeBall = id => { const m = new T.Mesh(crumpleGeo(ballSeed++), MAT('#ffffff', { map: paperMap(id), roughness: .82, flatShading: true, envMapIntensity: .4 })); m.castShadow = m.receiveShadow = true; return m; };

    /* ---------- SD 김사원(관절 리그: Root · Hips · Spine · Chest · Neck · Head · 어깨 · 위팔 · 아래팔 · 손 · 허벅지 · 종아리 · 발 · 손 소켓) ---------- */
    let KIM = null;
    function makeKim() {
      const J = {}, M = { skin: MAT('#F1C9A5', { roughness: .62 }), hair: MAT('#3a2c28', { roughness: .48, envMapIntensity: .5 }), hairH: MAT('#5a4438', { roughness: .45 }), shirt: MAT('#F2BB66', { roughness: .72 }), shirtD: MAT('#d99a3e', { roughness: .72 }),
        white: MAT('#fffdf8', { roughness: .6 }), pants: MAT('#2B3A55', { roughness: .66 }), ink: MAT('#241C1A', { roughness: .45 }), tie: MAT('#B8402F', { roughness: .55 }), strap: MAT('#2f4a8a', { roughness: .5 }), sole: MAT('#e9e7e2', { roughness: .6 }) };
      const grp = (name, parent, x, y, z) => { const o = new T.Group(); o.name = name; o.position.set(x, y, z); parent.add(o); J[name] = o; return o; };
      const rb = (w, hh, d, r, m, parent, x, y, z, k) => { const me = new T.Mesh(K3.rgeo(w, hh, d, r, k || 2), m); me.position.set(x, y, z); me.castShadow = me.receiveShadow = true; parent.add(me); return me; };
      const el = (rx, ry, rz, m, parent, x, y, z, seg) => { const me = new T.Mesh(keep(new T.SphereGeometry(1, seg || 32, Math.round((seg || 32) * .75))), m); me.scale.set(rx, ry, rz); me.position.set(x, y, z); me.castShadow = me.receiveShadow = true; parent.add(me); return me; };
      const Root = grp('Root', scene, V.KIM[0], 0, V.KIM[2]); Root.rotation.y = Math.PI;
      const Hips = grp('Hips', Root, 0, 1.42, 0);
      rb(.96, .4, .62, .16, M.pants, Hips, 0, -.06, 0); rb(.99, .1, .65, .04, M.ink, Hips, 0, .13, 0, 1); rb(.14, .1, .04, .02, MAT('#c9a24a', { metalness: .8, roughness: .3 }), Hips, 0, .13, .33, 1);
      for (const [s, nm] of [[-1, 'R'], [1, 'L']]) {
        const th = grp('Thigh_' + nm, Hips, s * .24, -.16, 0); rb(.39, .6, .43, .15, M.pants, th, 0, -.28, 0);
        const ca = grp('Calf_' + nm, th, 0, -.58, 0); rb(.35, .56, .39, .13, M.pants, ca, 0, -.26, 0);
        const ft = grp('Foot_' + nm, ca, 0, -.56, 0); rb(.4, .19, .62, .09, M.ink, ft, 0, -.02, .09); rb(.41, .05, .63, .02, M.sole, ft, 0, -.1, .09, 1);
      }
      const Spine = grp('Spine', Hips, 0, .12, 0);
      rb(1.0, .96, .64, .22, M.shirt, Spine, 0, .42, 0, 3);
      const Chest = grp('Chest', Spine, 0, .5, 0);
      rb(.56, .14, .46, .06, M.white, Chest, 0, .4, 0, 2);                                                                     // 깃
      const strap = new T.Mesh(keep(new T.TorusGeometry(.3, .022, 6, 28)), M.strap); strap.rotation.x = Math.PI / 2 - .25; strap.position.set(0, .36, .02); Chest.add(strap);   // 사원증 줄
      rb(.15, .12, .07, .03, M.tie, Chest, 0, .34, .33, 1); rb(.13, .44, .05, .02, M.tie, Chest, 0, .1, .33, 1); rb(.22, .28, .03, .02, M.white, Chest, .27, -.02, .33, 1);
      const Neck = grp('Neck', Chest, 0, .44, 0); const nk = new T.Mesh(keep(new T.CylinderGeometry(.17, .19, .24, 16)), M.skin); nk.position.y = .06; nk.castShadow = true; Neck.add(nk);
      const Head = grp('Head', Neck, 0, .16, 0);
      el(.7, .64, .64, M.skin, Head, 0, .6, .02); el(.765, .7, .71, M.hair, Head, 0, .67, -.09);                               // 얼굴 · 뒤통수까지 덮는 머리
      for (let i = 0; i < 9; i++) { const a = -1.25 + i * .31, cone = new T.Mesh(keep(new T.ConeGeometry(.15, .44, 7)), M.hair); cone.position.set(Math.sin(a) * .62, .36 + Math.abs(i - 4) * .025, -Math.cos(a) * .55); cone.rotation.set(-2.5, 0, -a * .6); cone.castShadow = true; Head.add(cone); }   // 뒷머리 끝
      const ahoge = new T.Mesh(keep(new T.ConeGeometry(.07, .3, 6)), M.hair); ahoge.position.set(.05, 1.42, .02); ahoge.rotation.set(-.5, 0, -.35); Head.add(ahoge);
      for (const s of [-1, 1]) el(.1, .17, .09, M.skin, Head, s * .77, .52, .06, 16);                                         // 귀
      el(.06, .09, .04, M.ink, Head, -.22, .58, .64, 12); el(.06, .09, .04, M.ink, Head, .22, .58, .64, 12);                    // 눈(정면 · 옆모습용)
      for (const [s, nm] of [[-1, 'R'], [1, 'L']]) {
        const sh = grp('Shoulder_' + nm, Chest, s * .6, .26, 0), ua = grp('UpperArm_' + nm, sh, 0, 0, 0); rb(.3, .58, .33, .13, M.shirt, ua, 0, -.26, 0);
        const fa = grp('Forearm_' + nm, ua, 0, -.54, 0); rb(.27, .48, .3, .12, M.shirt, fa, 0, -.21, 0); rb(.3, .08, .33, .035, M.white, fa, 0, -.44, 0, 1);
        const hd = grp('Hand_' + nm, fa, 0, -.5, 0); el(.15, .17, .13, M.skin, hd, 0, -.1, .02, 20); el(.05, .09, .05, M.skin, hd, -s * .12, -.06, .07, 10);
        grp('HandSocket_' + nm, hd, 0, -.16, .13);
      }
      return { Root, J };
    }
    /* 자세(모델 기준: 앞 = +z, 오른팔 = -x). out = 팔을 몸 바깥으로 벌림 */
    const POSE = {
      IDLE: { 'Shoulder_R.x': -.35, 'Shoulder_R.out': .12, 'Forearm_R.x': -1.45, 'Shoulder_L.x': -.1, 'Shoulder_L.out': .1, 'Forearm_L.x': -.3, 'Head.x': .12 },
      HOLD_PAPER: { 'Shoulder_R.x': -.45, 'Shoulder_R.out': .1, 'Forearm_R.x': -1.6, 'Shoulder_L.x': -.15, 'Shoulder_L.out': .1, 'Forearm_L.x': -.4, 'Head.x': .14 },
      AIM: { 'Shoulder_R.x': -.7, 'Shoulder_R.out': .2, 'Forearm_R.x': -1.75, 'Shoulder_L.x': -1.25, 'Shoulder_L.out': .15, 'Forearm_L.x': -.15, 'Spine.y': .12, 'Head.x': .16 },
      CHARGE_POWER: { 'Shoulder_R.x': -3.0, 'Shoulder_R.out': .28, 'Forearm_R.x': -1.55, 'Shoulder_L.x': -1.4, 'Shoulder_L.out': .2, 'Forearm_L.x': -.1, 'Spine.y': .26, 'Spine.x': -.08, 'Head.x': .12, 'Thigh_L.x': -.22, 'Calf_L.x': .4, 'Thigh_R.x': -.08, 'Calf_R.x': .22, 'Hips.y': -.06 },
      THROW_RELEASE: { 'Shoulder_R.x': -2.35, 'Shoulder_R.out': .18, 'Forearm_R.x': -.25, 'Shoulder_L.x': -.55, 'Shoulder_L.out': .25, 'Forearm_L.x': -.6, 'Spine.y': -.18, 'Spine.x': .1, 'Head.x': .1, 'Thigh_L.x': -.3, 'Calf_L.x': .3 },
      THROW_FOLLOW_THROUGH: { 'Shoulder_R.x': -1.15, 'Shoulder_R.out': -.28, 'Forearm_R.x': -.3, 'Shoulder_L.x': -.2, 'Shoulder_L.out': .3, 'Forearm_L.x': -.5, 'Spine.y': -.3, 'Spine.x': .2, 'Head.x': .08, 'Thigh_L.x': -.3, 'Calf_L.x': .3 },
      WATCH_BALL: { 'Shoulder_R.x': -.55, 'Shoulder_R.out': .05, 'Forearm_R.x': -.45, 'Shoulder_L.x': -.15, 'Shoulder_L.out': .15, 'Forearm_L.x': -.4, 'Spine.y': -.12, 'Head.x': .14 },
      GOAL_REACTION: { 'Shoulder_R.x': -2.5, 'Shoulder_R.out': .45, 'Forearm_R.x': -2.0, 'Shoulder_L.x': -.25, 'Shoulder_L.out': .2, 'Forearm_L.x': -.5, 'Spine.x': -.06, 'Head.x': -.05 },
      MISS_REACTION: { 'Shoulder_R.x': -2.75, 'Shoulder_R.out': .85, 'Forearm_R.x': -2.25, 'Shoulder_L.x': .05, 'Shoulder_L.out': .05, 'Forearm_L.x': -.2, 'Spine.x': .12, 'Head.x': .2, 'Head.z': -.25 },
      PREPARE_NEXT: { 'Shoulder_R.x': .2, 'Shoulder_R.out': .1, 'Forearm_R.x': -.35, 'Shoulder_L.x': -.1, 'Shoulder_L.out': .1, 'Forearm_L.x': -.3, 'Spine.y': .05, 'Head.x': .22 },
      VICTORY: { 'Shoulder_R.x': -3.0, 'Shoulder_R.out': .5, 'Forearm_R.x': -.25, 'Shoulder_L.x': -3.0, 'Shoulder_L.out': .5, 'Forearm_L.x': -.25, 'Spine.x': -.12, 'Head.x': -.12 },
      FAILURE: { 'Shoulder_R.x': .06, 'Shoulder_R.out': .02, 'Forearm_R.x': -.1, 'Shoulder_L.x': .06, 'Shoulder_L.out': .02, 'Forearm_L.x': -.1, 'Spine.x': .34, 'Head.x': .42, 'Hips.y': -.04 },
      PAPER_CRUMPLE: { 'Shoulder_R.x': -1.05, 'Shoulder_R.out': -.42, 'Forearm_R.x': -1.05, 'Shoulder_L.x': -1.05, 'Shoulder_L.out': -.42, 'Forearm_L.x': -1.05, 'Head.x': .3, 'Spine.x': .06 }
    };
    POSE.THROW_WINDUP = POSE.CHARGE_POWER;
    const JOINTS = ['Hips', 'Spine', 'Head', 'Shoulder_R', 'Shoulder_L', 'Forearm_R', 'Forearm_L', 'Thigh_R', 'Thigh_L', 'Calf_R', 'Calf_L'];
    const poseVal = (P, j, ax) => { const v = P[j + '.' + ax]; return v === undefined ? 0 : v; };
    const cur = {}; JOINTS.forEach(j => cur[j] = { x: 0, y: 0, z: 0 });
    const target = (P, j) => { const out = poseVal(P, j, 'out'), side = j.endsWith('_R') ? -1 : 1; return { x: poseVal(P, j, 'x'), y: poseVal(P, j, 'y'), z: j.startsWith('Shoulder') ? side * out : poseVal(P, j, 'z') }; };
    const applyPose = () => { if (!KIM) return; for (const j of JOINTS) { const o = KIM.J[j], q = cur[j]; if (!o) continue;
      if (j === 'Hips') { o.rotation.y = q.y; o.position.y = 1.42 + q.x; } else o.rotation.set(q.x, q.y, q.z); } };
    const blendTo = (P, k, extra) => { for (const j of JOINTS) { const tg = target(P, j), q = cur[j]; if (extra && extra[j]) { tg.x += extra[j].x || 0; tg.y += extra[j].y || 0; tg.z += extra[j].z || 0; } q.x += (tg.x - q.x) * k; q.y += (tg.y - q.y) * k; q.z += (tg.z - q.z) * k; } };
    const setPose = P => { for (const j of JOINTS) Object.assign(cur[j], target(P, j)); applyPose(); };
    const handWorld = () => { const v = new T.Vector3(); KIM.J.HandSocket_R.getWorldPosition(v); return [v.x, v.y, v.z]; };
    let heldBall = null, sheet = null;
    if (R) {
      KIM = makeKim(); setPose(POSE.THROW_RELEASE); KIM.Root.updateMatrixWorld(true); RELEASE = handWorld(); setPose(POSE.PAPER_CRUMPLE);
      const kb = blob(2.2, 1.6, .55); kb.position.set(V.KIM[0], .004, V.KIM[2]); scene.add(kb);
    }

    /* ---------- 휴지통 · 조준 표시 ---------- */
    let binG = null, aimRing = null, aimDot = null, floorMark = null, shake = { t: 9, ax: 0, az: 0, a: 0 };
    const buildBin = () => { binG = makeBin(BIN); binG.position.set(BIN.x, 0, BIN.z); scene.add(binG); };
    if (R) {
      buildBin();
      const gold = keep(new T.MeshBasicMaterial({ color: 0xF2BB66, transparent: true, opacity: .95, depthTest: false, side: T.DoubleSide }));
      aimRing = new T.Group(); aimRing.renderOrder = 10;
      const ring = new T.Mesh(keep(new T.RingGeometry(.34, .44, 48)), gold); ring.rotation.x = -Math.PI / 2; ring.renderOrder = 10; aimRing.add(ring);
      for (let i = 0; i < 4; i++) { const tk = new T.Mesh(keep(new T.PlaneGeometry(.08, .2)), gold); tk.rotation.x = -Math.PI / 2; const a = i * Math.PI / 2; tk.position.set(Math.cos(a) * .56, 0, Math.sin(a) * .56); tk.rotation.z = a; tk.renderOrder = 10; aimRing.add(tk); }
      aimDot = new T.Mesh(keep(new T.CircleGeometry(.07, 20)), gold); aimDot.rotation.x = -Math.PI / 2; aimDot.renderOrder = 10; aimRing.add(aimDot); scene.add(aimRing);
      floorMark = new T.Mesh(keep(new T.CircleGeometry(.2, 24)), keep(new T.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: .28, depthWrite: false }))); floorMark.rotation.x = -Math.PI / 2; floorMark.position.y = .006; scene.add(floorMark);
    }

    /* ---------- 종이공 손에 들기 · 던지기 ---------- */
    const newHeld = () => { curPaper = paperOf(shotNo); if (!R) { heldBall = { paper: curPaper }; return; } heldBall = makeBall(curPaper); KIM.J.HandSocket_R.add(heldBall); heldBall.position.set(0, 0, 0); };
    const statics = () => balls.filter(b => b.o.st === 'rest').map(b => b.o);
    let acc = 0;
    const launch = () => {
      const v = basketVel(RELEASE, frozen.aim, frozen.power, C), o = basketBall(RELEASE, v), B = { ev: null, o, paper: curPaper, judged: false, m: null, spin: [Math.random() - .5, Math.random() - .5, Math.random() - .5], w: 9 + Math.random() * 5, shot: shotNo, rim: false, rollT: 0 };
      if (R && heldBall) { scene.attach(heldBall); heldBall.position.set(...RELEASE); B.m = heldBall; }
      B.ev = ev(B); heldBall = null; balls.push(B); SND.throw(); recoil = C.ENABLE_CAMERA_EFFECTS ? 1 : 0; shotNo++; shotsLeft--;
      if (!foldT) foldT = t;
    };
    const ev = B => (k, s) => {
      if (k === 'rim') { SND.rim(s); B.rim = true; rimN++; if (C.ENABLE_BIN_SHAKE) { const dx = B.o.x - BIN.x, dz = B.o.z - BIN.z, d = Math.hypot(dx, dz) || 1; shake = { t: 0, ax: dz / d, az: -dx / d, a: Math.min(.07, .012 + s * .008) }; } }
      else if (k === 'wall') SND.wall(s); else if (k === 'bottom') SND.bottom(); else if (k === 'ball') SND.ball(); else if (k === 'floor') SND.floor(s);
      else if (k === 'goal' && !B.judged) judge(B, true);
    };
    const judge = (B, ok) => {
      B.judged = true; if (done) return;
      if (ok) { goals++; B.inBin = true; const perfect = !B.rim; if (perfect) perfectN++;
        SND.goal(); if (perfect) SND.perfect(); const pr = basketProject(CAM, BIN.x, BIN.H, BIN.z);
        for (let i = 0; i < 26; i++) { const a = i / 26 * Math.PI * 2, sp = 70 + Math.random() * 90; parts.push({ x: pr[0], y: pr[1], vx: Math.cos(a) * sp, vy: Math.sin(a) * sp * .5 - 50, life: .9, max: .9, star: i % 2 === 0, col: i % 3 ? '#F2BB66' : '#fff6d8' }); }
        parts.push({ ring: true, x: pr[0], y: pr[1], life: .6, max: .6 });
        const msg = perfect ? BASKET_TEXT.goal[2] : BASKET_TEXT.goal[goals % 2]; bubble = { s: msg, t: 0 }; expr = '웃음'; banner = { s: msg, t: 0, col: '#F2BB66' };
        react = { kind: 'goal', t: 0 }; setState('GOAL_REACTION');
      } else { SND.miss(); expr = shotsLeft < NEED - goals ? '피곤' : '당황'; bubble = { s: pick(BASKET_TEXT.miss), t: 0 }; react = { kind: 'miss', t: 0 }; setState('MISS_REACTION'); }
      if (goals >= NEED) c.after(10, win);
      else if (shotsLeft < NEED - goals) c.after(10, fail);
    };
    const win = () => { if (done) return; done = 'win'; endT = t; c.pause(true); BASKET_FAILS = 0; setState('VICTORY'); expr = '웃음'; SND.win(); banner = { s: '퇴근 준비 완료!', t: 0, col: '#9be37a', big: true };
      c.after(1300, () => { if (!c.over) c.win(); }); };
    const fail = () => { if (done) return; done = 'fail'; endT = t; c.pause(true); BASKET_FAILS++; setState('FAILURE'); expr = '피곤'; SND.lose();
      const msg = `${pick(BASKET_TEXT.fail)}\n골인 ${goals} / ${NEED}`; banner = { s: `골인 ${goals} / ${NEED}`, t: 0, col: '#ff8a7a', big: true };
      c.after(1100, () => { if (!c.over) c.fail(msg); }); };

    /* ---------- 휴지통 옮기기(골인 뒤 · 공이 멈춘 다음) ---------- */
    const startRelocate = () => {
      const np = basketPlace(Math.random, basketStage(goals), relax, binId, C, V, [BIN.x, BIN.z]); relocate = { t: 0, from: [BIN.x, BIN.z], to: [np.x, np.z], zone: np.zone, moved: false }; SND.move();
    };
    const finishMove = () => {
      const [ox, oz] = relocate.from, [nx, nz] = relocate.to; BIN = basketBin(binId, nx, nz, relax, C); binPos = { x: nx, z: nz };
      for (const B of balls) { if (B.inBin) { B.o.x += nx - ox; B.o.z += nz - oz; } else if (B.o.st === 'rest') {          // 새 자리와 겹친 바닥 종이공은 옆으로 치움
          const [sd, gx, gz] = basketSd(BIN, B.o.x, B.o.z, 0); if (sd < BIN.T + C.BALL_RADIUS + .1) { const push = BIN.T + C.BALL_RADIUS + .15 - sd; B.o.x += gx * push; B.o.z += gz * push; } } }
    };

    /* ---------- 입력: 마우스 · 터치(조준 + 던지기 버튼) · 키보드 ---------- */
    const BTN = [744, 300, 96, 96]; let charging = false, chargeSrc = null, lastPX = null, keyAim = false, ptrOnBtn = new Set();
    const lxy = e => { const r = hud.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * W, (e.clientY - r.top) / r.height * H]; };
    const inBtn = p => p[0] >= BTN[0] && p[0] <= BTN[0] + BTN[2] && p[1] >= BTN[1] && p[1] <= BTN[1] + BTN[3];
    const setAimFromScreen = p => { if (!C.ENABLE_FREE_AIM) return; const w = basketUnproject(CAM, p[0], p[1], C.BIN_HEIGHT); if (!w) return;
      aimT[0] = clamp(w[0], -C.AIM_X, C.AIM_X); aimT[2] = clamp(w[2], C.AIM_MAX_Z, C.AIM_MIN_Z); lastPX = p; };
    const canAim = () => started && !done && !c.over && (state === 'AIM' || state === 'HOLD_PAPER' || state === 'CHARGE_POWER' || state === 'IDLE');
    const canCharge = () => canAim() && !charging && heldBall && !relocate;
    const beginCharge = src => { if (!canCharge()) return; charging = true; chargeSrc = src; holdT = 0; power = 0; setState('CHARGE_POWER'); SND.charge(); };
    const release = () => { if (!charging) return; charging = false; chargeSrc = null; if (done || c.over) return; frozen = { aim: aim.slice(), power }; setState('THROW_RELEASE'); };
    const touchy = e => e.pointerType === 'touch' || e.pointerType === 'pen';
    c.on(hud, 'pointermove', e => { const p = lxy(e); if (ptrOnBtn.has(e.pointerId)) return; if (C.ENABLE_MOUSE || touchy(e)) { setAimFromScreen(p); keyAim = false; } });
    c.on(hud, 'pointerdown', e => { e.preventDefault(); if (!started || done || c.over) return; const p = lxy(e);
      if (inBtn(p) && (touchy(e) || C.ENABLE_MOUSE)) { ptrOnBtn.add(e.pointerId); beginCharge('btn'); return; }
      if (touchy(e) && !C.ENABLE_TOUCH) return; setAimFromScreen(p); keyAim = false; beginCharge('ptr'); try { hud.setPointerCapture(e.pointerId); } catch (er) {} });
    const up = e => { const was = ptrOnBtn.delete(e.pointerId); if (charging && (chargeSrc === 'ptr' || (was && chargeSrc === 'btn'))) release(); };
    c.on(window, 'pointerup', up); c.on(window, 'pointercancel', e => { ptrOnBtn.delete(e.pointerId); if (charging && chargeSrc !== 'key') { charging = false; chargeSrc = null; if (state === 'CHARGE_POWER') setState('AIM'); } });
    c.on(hud, 'contextmenu', e => e.preventDefault());
    const keys = {};
    c.on(window, 'keydown', e => { const k = e.code; if (/^(Arrow|Space|Key[WASD]|Enter)/.test(k)) e.preventDefault(); if (!C.ENABLE_KEYBOARD) return; keys[k] = true;
      if ((k === 'Space' || k === 'Enter') && !e.repeat) beginCharge('key'); });
    c.on(window, 'keyup', e => { keys[e.code] = false; if ((e.code === 'Space' || e.code === 'Enter') && chargeSrc === 'key') release(); });
    const resetInput = () => { for (const k in keys) keys[k] = false; ptrOnBtn.clear(); if (charging) { charging = false; chargeSrc = null; if (state === 'CHARGE_POWER') setState('AIM'); } };
    c.on(window, 'blur', resetInput); c.on(document, 'visibilitychange', () => { if (document.hidden) resetInput(); }); c.cleanup(resetInput);

    /* ---------- 2D 도우미 ---------- */
    const txt = (s, x, y, size, col, al = 'center', stroke, sw = 3, wt = 'bold ') => { g.font = `${wt}${size}px ${FNT}`; g.textAlign = al; g.textBaseline = 'middle';
      if (stroke) { g.lineJoin = 'round'; g.lineWidth = sw; g.strokeStyle = stroke; g.strokeText(s, x, y); } g.fillStyle = col; g.fillText(s, x, y); };
    const rr = (x, y, w, hh, r) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + hh, r); g.arcTo(x + w, y + hh, x, y + hh, r); g.arcTo(x, y + hh, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); };
    const PAL = PX.pal, sprite = (rows, sc) => { const cw = Math.max(...rows.map(r => r.length)), q = document.createElement('canvas'); q.width = cw * sc; q.height = rows.length * sc; const x = q.getContext('2d');
      rows.forEach((r, y) => [...r].forEach((ch, i) => { if (ch === '.' || !PAL[ch]) return; x.fillStyle = PAL[ch]; x.fillRect(i * sc, y * sc, sc, sc); })); return q; };
    const FACE = {}; Object.keys(PX.faces).forEach(k => { FACE[k] = sprite(PX.head.concat(PX.faces[k], PX.neck), 5); });
    const BACK = sprite(BASKET_BACK, 12), BACK_T = sprite(BASKET_BACK_THROW, 12);
    const proj = p => basketProject(CAM, p[0], p[1], p[2]);

    /* 2.5D 대체 그림(WebGL 없음): 같은 카메라 투영으로 휴지통 · 종이공 · 김사원 도트 */
    const draw2D = () => {
      const b = BIN, n = 40, D = BASKET_BINS[b.id], ring = (y, off) => { const pts = []; for (let i = 0; i <= n; i++) { const a = i / n * Math.PI * 2; let x, z;
        if (b.shape === 'round') { const r = b.R * sAt(b, y) + off; x = Math.cos(a) * r; z = Math.sin(a) * r; } else { const s = sAt(b, y), c2 = Math.cos(a), s2 = Math.sin(a), k = 1 / Math.max(Math.abs(c2) / (b.hx * s + off), Math.abs(s2) / (b.hz * s + off)); x = c2 * k; z = s2 * k; }
        pts.push(proj([b.x + x, y, b.z + z])); } return pts; };
      const top = ring(b.H, b.T), bot = ring(0, b.T), poly = (pts, fill, stroke, lw) => { g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0] * 2, p[1] * 2) : g.moveTo(p[0] * 2, p[1] * 2)); g.closePath(); if (fill) { g.fillStyle = fill; g.fill(); } if (stroke) { g.strokeStyle = stroke; g.lineWidth = lw || 3; g.stroke(); } };
      const sh = proj([b.x, 0, b.z]); g.fillStyle = 'rgba(0,0,0,.3)'; g.beginPath(); g.ellipse(sh[0] * 2, sh[1] * 2 + 4, (bot[0][0] - bot[n / 2][0]) * 1.25, 18, 0, 0, 7); g.fill();
      const xs = top.map(p => p[0]), L = Math.min(...xs), Rr = Math.max(...xs), bl = bot.map(p => p[0]); const bL = Math.min(...bl), bR = Math.max(...bl);
      const yT = top.reduce((a, p) => a + p[1], 0) / top.length, yB = bot.reduce((a, p) => a + p[1], 0) / bot.length;
      poly(top, '#1d1a1a'); for (const B of balls) if (B.inBin) drawBall2D(B);
      g.beginPath(); g.moveTo(L * 2, yT * 2); g.lineTo(Rr * 2, yT * 2); g.lineTo(bR * 2, yB * 2); g.lineTo(bL * 2, yB * 2); g.closePath(); g.fillStyle = D.col; g.globalAlpha = D.kind === 'mesh' ? .55 : 1; g.fill(); g.globalAlpha = 1;
      if (D.kind === 'mesh') { g.save(); g.clip(); g.strokeStyle = 'rgba(20,20,24,.85)'; g.lineWidth = 2; for (let k = -200; k < 400; k += 12) { g.beginPath(); g.moveTo(L * 2 + k, yT * 2); g.lineTo(L * 2 + k + 120, yB * 2); g.stroke(); g.beginPath(); g.moveTo(L * 2 + k + 120, yT * 2); g.lineTo(L * 2 + k, yB * 2); g.stroke(); } g.restore(); }
      poly(top, null, '#2b2e35', 6); poly(top, null, 'rgba(255,255,255,.25)', 2);
    };
    const drawBall2D = B => { const p = proj([B.o.x, B.o.y, B.o.z]), r = C.BALL_RADIUS / p[2] / CAM.th * H / 2, P = BASKET_PAPERS[B.paper]; const gr = g.createRadialGradient((p[0] - r * .3) * 2, (p[1] - r * .3) * 2, 1, p[0] * 2, p[1] * 2, r * 2);
      gr.addColorStop(0, '#fff'); gr.addColorStop(.5, P.base); gr.addColorStop(1, 'rgba(90,80,70,.9)'); g.fillStyle = gr; g.beginPath(); g.arc(p[0] * 2, p[1] * 2, r * 2, 0, 7); g.fill(); };

    /* ---------- 그리기(HUD 캔버스: 예상 점선 · 착지 표시 · 게이지 · 포스트잇 · 초상화 · 효과) ---------- */
    let pv = null;
    const drawHUD = () => {
      g.clearRect(0, 0, W * 2, H * 2);
      if (!R) { draw2D(); for (const B of balls) if (!B.inBin) drawBall2D(B);
        const kp = proj([V.KIM[0], 0, V.KIM[2]]), s = 6.2 / kp[2] * 2, im = (state === 'CHARGE_POWER' || state === 'THROW_RELEASE') ? BACK_T : BACK; g.imageSmoothingEnabled = false; g.drawImage(im, kp[0] * 2 - im.width * s / 2, kp[1] * 2 - im.height * s, im.width * s, im.height * s); g.imageSmoothingEnabled = true;
        if (heldBall) { const p = proj(RELEASE); g.fillStyle = '#fbfaf6'; g.beginPath(); g.arc(p[0] * 2, p[1] * 2, 14, 0, 7); g.fill(); }
        const ap = proj(aim); g.strokeStyle = '#F2BB66'; g.lineWidth = 5; g.beginPath(); g.ellipse(ap[0] * 2, ap[1] * 2, 30, 12, 0, 0, 7); g.stroke(); }
      g.save(); g.scale(2, 2);
      /* 예상 궤적(실제 물리와 같은 계산) + 착지 표시 */
      if (pv && C.ENABLE_TRAJECTORY_PREVIEW && (state === 'AIM' || state === 'CHARGE_POWER' || state === 'HOLD_PAPER') && heldBall && !relocate) {
        const pts = pv.pts, step = 4; let k = 0;
        for (let i = step; i < pts.length; i += step) { const p = proj(pts[i]); if (p[2] < .5) continue; const r = clamp(30 / p[2], 1.6, 4.6), fade = 1 - .55 * i / pts.length;
          g.globalAlpha = fade; g.fillStyle = charging ? '#ffe08a' : '#F2BB66'; g.strokeStyle = 'rgba(40,24,10,.55)'; g.lineWidth = 1.2; g.beginPath(); g.arc(p[0], p[1], r, 0, 7); g.fill(); g.stroke(); k++; }
        g.globalAlpha = 1;
        if (C.ENABLE_LANDING_MARKER) { const e = pv.end, y = Math.max(.01, e[1] < .35 ? .01 : e[1]); g.strokeStyle = 'rgba(255,248,220,.95)'; g.lineWidth = 2.2; g.beginPath();
          for (let i = 0; i <= 24; i++) { const a = i / 24 * Math.PI * 2, p = proj([e[0] + Math.cos(a) * .24, y, e[2] + Math.sin(a) * .24]); i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]); } g.stroke(); }
      }
      /* 효과 */
      for (const p of parts) { const a = clamp(p.life / p.max, 0, 1); g.globalAlpha = a;
        if (p.ring) { const k = 1 - a; g.strokeStyle = '#F2BB66'; g.lineWidth = 5 * a + 1; g.beginPath(); g.ellipse(p.x, p.y, 30 + k * 70, 12 + k * 26, 0, 0, 7); g.stroke(); }
        else if (p.star) { g.fillStyle = p.col; g.save(); g.translate(p.x, p.y); g.rotate(p.life * 6); g.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 2.4 : 6, an = i / 10 * Math.PI * 2; g.lineTo(Math.cos(an) * r, Math.sin(an) * r); } g.fill(); g.restore(); }
        else { g.fillStyle = p.col; g.fillRect(p.x - 2, p.y - 2, 4, 4); } }
      g.globalAlpha = 1;
      /* 왼쪽 위: 골인 · 남은 종이 */
      g.fillStyle = 'rgba(22,18,28,.82)'; rr(10, 8, 244, 100, 14); g.fill(); g.strokeStyle = 'rgba(242,187,102,.55)'; g.lineWidth = 2; rr(10, 8, 244, 100, 14); g.stroke();
      txt('골인', 26, 34, 16, '#fbf3e4', 'left'); txt(`${goals} / ${NEED}`, 236, 34, 26, goals >= NEED ? '#9be37a' : '#F2BB66', 'right');
      for (let i = 0; i < NEED; i++) { g.fillStyle = i < goals ? '#F2BB66' : 'rgba(255,255,255,.16)'; rr(26 + i * 30, 50, 24, 8, 4); g.fill(); }
      txt(`남은 종이 ${shotsLeft}개`, 26, 82, 15, '#fbf3e4', 'left');
      for (let i = 0; i < SHOTS; i++) { const on = i < shotsLeft; g.fillStyle = on ? '#fbfaf6' : 'rgba(255,255,255,.14)'; g.beginPath(); g.arc(150 + i * 17, 82, 6.5, 0, 7); g.fill(); if (on) { g.strokeStyle = 'rgba(120,110,100,.7)'; g.lineWidth = 1; g.beginPath(); g.moveTo(146 + i * 17, 80); g.lineTo(153 + i * 17, 85); g.stroke(); } }
      /* 오른쪽 위: 남은 시간 */
      const sec = Math.max(0, (c.limit - c.elapsed()) / 1000), low = sec < 10; g.fillStyle = 'rgba(22,18,28,.82)'; rr(628, 8, 214, 56, 12); g.fill();
      txt('남은 시간', 644, 36, 14, '#fbf3e4', 'left'); txt(`${sec.toFixed(1)}초`, 828, 36, 26, low ? '#ff8a7a' : '#fbf3e4', 'right');
      /* 포스트잇(첫 투척 뒤 작게 접힘) */
      const fold = foldT ? clamp((t - foldT) / .35, 0, 1) : 0;
      if (fold < 1) { const sc = 1 - fold * .72, x = 14, y = 118; g.save(); g.translate(x, y); g.scale(sc, sc); g.rotate(-.015); g.fillStyle = 'rgba(0,0,0,.2)'; g.fillRect(4, 5, 244, 128); g.fillStyle = '#ffe58a'; g.fillRect(0, 0, 244, 128); g.fillStyle = '#f4cf5a'; g.fillRect(0, 0, 244, 14);
        ['1. 마우스로 휴지통을 조준하세요.', '2. 버튼을 누르고 힘을 조절하세요.', '3. 버튼을 놓으면 종이공을 던집니다.', `4. 여섯 번 중 ${NEED === 3 ? '세' : '두'} 번 골인하면 성공!`].forEach((s, i) => txt(s, 12, 32 + i * 25, 13.5, '#3a2a18', 'left', null, 0, 'bold ')); g.restore(); }
      else { g.fillStyle = '#ffe58a'; g.fillRect(14, 118, 30, 26); g.fillStyle = '#f4cf5a'; g.fillRect(14, 118, 30, 5); txt('?', 29, 133, 14, '#3a2a18'); }
      /* 아래 가운데: 강도 게이지 */
      if (C.ENABLE_POWER_GAUGE) { const gx = 286, gy = 494, gw = 280, gh = 18; g.fillStyle = 'rgba(22,18,28,.78)'; rr(gx - 10, gy - 34, gw + 20, 72, 12); g.fill();
        const st = charging ? '힘 모으는 중… 놓으면 던집니다' : state === 'THROW_RELEASE' || state === 'THROW_FOLLOW_THROUGH' || state === 'WATCH_BALL' ? '던졌습니다!' : relocate ? '휴지통 자리 옮기는 중' : heldBall && !done ? '조준 중 · 누르고 있으면 힘이 모입니다' : '';
        txt(st, gx + gw / 2, gy - 18, 13.5, '#fbf3e4');
        const zones = [[0, IDEAL[0] - .14, '#4a8ad8'], [IDEAL[0] - .14, IDEAL[0], '#5cb3a0'], [IDEAL[0], IDEAL[1], '#4fd16a'], [IDEAL[1], IDEAL[1] + .14, '#f0a040'], [IDEAL[1] + .14, 1, '#e0503c']];
        for (const [a, b2, col] of zones) { g.fillStyle = col; g.fillRect(gx + gw * Math.max(0, a), gy, gw * (Math.min(1, b2) - Math.max(0, a)), gh); }
        g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = 2; g.strokeRect(gx, gy, gw, gh);
        const pw = charging ? power : (frozen && (state === 'THROW_RELEASE' || state === 'THROW_FOLLOW_THROUGH') ? frozen.power : null);
        if (pw !== null) { const mx = gx + gw * pw; g.fillStyle = '#fffdf8'; g.beginPath(); g.moveTo(mx, gy - 4); g.lineTo(mx - 7, gy - 13); g.lineTo(mx + 7, gy - 13); g.closePath(); g.fill(); g.fillRect(mx - 1.5, gy - 2, 3, gh + 4); txt(`${Math.round(pw * 100)}%`, gx + gw + 2, gy + gh + 12, 12, '#fbf3e4', 'right'); }
        txt('약하게', gx, gy + gh + 12, 11.5, 'rgba(251,243,228,.7)', 'left', null, 0, ''); txt('적당히', gx + gw * (IDEAL[0] + IDEAL[1]) / 2, gy + gh + 12, 11.5, '#9be37a'); }
      /* 오른쪽 아래: 김사원 초상화 + 말풍선 */
      const fx = 752, fy = 432; g.fillStyle = 'rgba(22,18,28,.8)'; rr(fx - 16, fy - 6, 104, 108, 14); g.fill();
      const blink = (t % 3.6) > 3.45 && expr === '기본'; const fi = FACE[blink ? '피곤' : expr] || FACE['기본']; g.imageSmoothingEnabled = false; g.drawImage(fi, fx, fy + 8, 80, fi.height * 80 / fi.width); g.imageSmoothingEnabled = true;
      txt('김사원', fx + 36, fy + 92, 12, '#F2BB66');
      if (bubble && bubble.t < 1.4) { const a = clamp(Math.min(bubble.t / .12, (1.4 - bubble.t) / .25), 0, 1); g.globalAlpha = a; g.font = `bold 16px ${FNT}`; const bw = g.measureText(bubble.s).width + 28; g.fillStyle = '#fffdf8'; rr(fx + 38 - bw, fy - 50, bw, 34, 12); g.fill(); g.beginPath(); g.moveTo(fx + 20, fy - 17); g.lineTo(fx + 30, fy - 4); g.lineTo(fx + 34, fy - 17); g.fill(); txt(bubble.s, fx + 38 - bw / 2, fy - 33, 16, '#3a2a18'); g.globalAlpha = 1; }
      /* 터치용 던지기 버튼 */
      if (touchUI) { const on = charging && chargeSrc === 'btn'; g.fillStyle = on ? 'rgba(242,187,102,.92)' : 'rgba(22,18,28,.62)'; g.beginPath(); g.arc(BTN[0] + 48, BTN[1] + 48, 46, 0, 7); g.fill(); g.strokeStyle = '#F2BB66'; g.lineWidth = 3; g.stroke(); txt('던지기', BTN[0] + 48, BTN[1] + 42, 16, on ? '#241c1a' : '#fbf3e4'); txt('길게 누르기', BTN[0] + 48, BTN[1] + 62, 10.5, on ? '#241c1a' : 'rgba(251,243,228,.75)', 'center', null, 0, ''); }
      /* 배너 */
      if (banner && banner.t < (banner.big ? 3 : 1.1)) { const a = clamp(Math.min(banner.t / .1, ((banner.big ? 3 : 1.1) - banner.t) / .3), 0, 1), s = banner.big ? 40 : 30, y = banner.big ? 214 : 176;
        g.globalAlpha = a; txt(banner.s, W / 2, y - (1 - Math.min(1, banner.t / .2)) * 14, s, banner.col, 'center', 'rgba(20,14,10,.85)', 7); g.globalAlpha = 1; }
      if (!started) txt('서류를 구겨 종이공을 만드는 중…', W / 2, 150, 18, '#fbf3e4', 'center', 'rgba(0,0,0,.6)', 5);
      g.restore();
    };

    /* ---------- 매 프레임 ---------- */
    let flutterT = 0;
    c.frame(dt0 => {
      const dt = Math.min(.1, dt0 / (c.speed || 1)) * AS; t += dt; stT += dt;
      /* 조준: 키보드 이동 · 부드러운 따라가기 */
      if (canAim() && C.ENABLE_KEYBOARD) { const ax = ((keys.ArrowRight || keys.KeyD) ? 1 : 0) - ((keys.ArrowLeft || keys.KeyA) ? 1 : 0), az = ((keys.ArrowDown || keys.KeyS) ? 1 : 0) - ((keys.ArrowUp || keys.KeyW) ? 1 : 0);
        if (ax || az) { aimT[0] = clamp(aimT[0] + ax * C.KEY_AIM_SPEED * dt, -C.AIM_X, C.AIM_X); aimT[2] = clamp(aimT[2] + az * C.KEY_AIM_SPEED * dt, C.AIM_MAX_Z, C.AIM_MIN_Z); keyAim = true; SND.aim(); } }
      const ka = 1 - Math.exp(-C.AIM_SMOOTHING * dt); aim[0] += (aimT[0] - aim[0]) * ka; aim[2] += (aimT[2] - aim[2]) * ka;
      /* 강도 게이지 */
      if (charging) { holdT += dt; power = basketPower(holdT, C); const top = power > .97; if (top && !prevTop) SND.top(); prevTop = top; }
      /* 상태 */
      if (state === 'PAPER_CRUMPLE' && bgDone && stT >= C.CRUMPLE_TIME && !started) { started = true; c.pause(false); newHeld(); SND.pick(); setState('HOLD_PAPER'); }
      if (state === 'HOLD_PAPER' && stT > .25) setState('AIM');
      if (state === 'THROW_RELEASE' && stT >= C.RELEASE_DELAY) { launch(); setState('THROW_FOLLOW_THROUGH'); }
      if (state === 'THROW_FOLLOW_THROUGH' && stT > .32) setState('WATCH_BALL');
      if (react && !done) { react.t += dt;
        if (react.t >= C.SHOT_RECOVERY_TIME) {
          if (react.kind === 'goal') { const flying = balls.some(B => B.inBin && B.o.st !== 'rest'); if (!flying && !relocate) { react = null; startRelocate(); } }
          else { react = null; setState('PREPARE_NEXT'); }
        } }
      if (relocate) { relocate.t += dt; if (!relocate.moved && relocate.t >= .55) { relocate.moved = true; finishMove(); } if (relocate.t >= .62) { relocate = null; setState('PREPARE_NEXT'); } }
      if (state === 'PREPARE_NEXT' && stT >= C.PREPARE_TIME && !done) { if (!heldBall && shotsLeft > 0) { newHeld(); SND.pick(); } expr = '기본'; setState('AIM'); }
      /* 물리(고정 걸음) */
      acc = Math.min(acc + (done === 'fail' ? 0 : dt), .25); const stp = C.PHYSICS_STEP;
      while (acc >= stp) { acc -= stp; const S = statics();
        for (const B of balls) { if (B.o.st === 'rest') continue; const others = S.filter(s => s !== B.o); basketStep(B.o, BIN, others, C, B.ev);
          if (!B.judged && !done && (B.o.st === 'rest' || (B.o.side === 'out' && B.o.y < BIN.H * .5 && B.o.vy <= .01))) judge(B, false);
          if (B.o.st === 'rest' && B.o.side === 'in' && !B.inBin && B.o.goal) B.inBin = true; } }
      /* 종이공 메시: 위치 · 회전(공중 각속도 · 바닥에서 구르기) */
      for (const B of balls) { if (!B.m) continue; B.m.position.set(B.o.x, B.o.y, B.o.z);
        if (B.o.st !== 'rest' && C.ENABLE_PAPER_ROTATION) { const onF = B.o.y < C.BALL_RADIUS + .01, sp = Math.hypot(B.o.vx, B.o.vz);
          if (onF && sp > .05) { B.m.rotateOnWorldAxis(new T.Vector3(B.o.vz, 0, -B.o.vx).normalize(), sp / C.BALL_RADIUS * dt); if (sp > .4) SND.roll(); }
          else if (!onF) { B.m.rotateOnAxis(new T.Vector3(...B.spin).normalize(), B.w * dt); flutterT += dt; if (flutterT > .25) { flutterT = 0; SND.flutter(); } } } }
      /* 예상 궤적 */
      if (heldBall && !relocate && (state === 'AIM' || state === 'CHARGE_POWER' || state === 'HOLD_PAPER')) pv = basketPreview(RELEASE, basketVel(RELEASE, aim, charging ? power : .5, C), BIN, statics(), C, 2.4); else pv = null;
      /* 캐릭터 자세 */
      if (KIM) {
        let P = POSE[state] || POSE.IDLE, k = 1 - Math.exp(-14 * dt), extra = null;
        if (state === 'CHARGE_POWER') { extra = { Shoulder_R: { x: -.45 * power }, Spine: { y: .14 * power } }; }
        if (state === 'THROW_RELEASE') { const u = clamp(stT / C.RELEASE_DELAY, 0, 1); k = u >= 1 ? 1 : 1 - Math.pow(1 - u, 2); if (stT === dt || stT < dt * 1.01) { cur._from = JSON.parse(JSON.stringify(JOINTS.map(j => cur[j]))); }
          if (cur._from) { JOINTS.forEach((j, i) => { const a = cur._from[i], tg = target(P, j); cur[j].x = a.x + (tg.x - a.x) * k; cur[j].y = a.y + (tg.y - a.y) * k; cur[j].z = a.z + (tg.z - a.z) * k; }); } }
        else { cur._from = null;
          if (state === 'GOAL_REACTION') extra = { Head: { x: Math.sin(stT * 16) * .12 * Math.max(0, 1 - stT) }, Shoulder_R: { x: Math.sin(stT * 14) * .2 * Math.max(0, 1 - stT) } };
          if (state === 'MISS_REACTION') extra = { Forearm_R: { x: Math.sin(stT * 22) * .15 } };
          if (state === 'PAPER_CRUMPLE') extra = { Shoulder_R: { z: Math.sin(stT * 26) * .12 }, Shoulder_L: { z: -Math.sin(stT * 26) * .12 } };
          if (state === 'VICTORY') extra = { Hips: { x: Math.abs(Math.sin((t - endT) * 9)) * .12 } };
          if (state === 'AIM' || state === 'HOLD_PAPER' || state === 'IDLE') { const dx = aim[0] - V.KIM[0], dz = aim[2] - V.KIM[2]; extra = { Spine: { y: clamp(-Math.atan2(dx, -dz) * .35, -.3, .3) }, Head: { y: clamp(-Math.atan2(dx, -dz) * .3, -.4, .4) } }; }
          blendTo(P, k, extra); }
        applyPose();
        KIM.J.Chest.scale.y = (state === 'AIM' || state === 'IDLE' || state === 'HOLD_PAPER') ? 1 + Math.sin(t * 2.4) * .012 : 1;
        /* 시작 연출: 서류 한 장 → 구겨서 종이공 */
        if (state === 'PAPER_CRUMPLE') { if (!sheet) { sheet = new T.Mesh(keep(new T.PlaneGeometry(.9, 1.2, 6, 8)), MAT('#ffffff', { map: paperMap(curPaper), side: T.DoubleSide, roughness: .8 })); sheet.castShadow = true; scene.add(sheet); }
          const u = clamp(stT / C.CRUMPLE_TIME, 0, 1), hp = handWorld(); sheet.position.set(V.KIM[0], hp[1] + .1, hp[2] - .25); const s = 1 - u * .82; sheet.scale.set(s, s * (1 - u * .2), s); sheet.rotation.set(-.3 + u * 2, u * 3, u * 1.5); }
        else if (sheet) { scene.remove(sheet); sheet = null; }
      }
      /* 휴지통: 흔들림 · 옮기기 연출 */
      if (binG) { shake.t += dt; const a = shake.t < 1.2 ? shake.a * Math.exp(-shake.t * 4) * Math.sin(shake.t * 28) : 0; binG.rotation.set(shake.ax * a, 0, shake.az * a);
        let y = 0, px = BIN.x, pz = BIN.z, tilt = 0;
        if (relocate) { const u = clamp(relocate.t / .55, 0, 1), e = u < .5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2, [fx, fz] = relocate.from, [tx, tz] = relocate.to;   // 바닥을 끌어 옮기듯 미끄러짐
          px = fx + (tx - fx) * e; pz = fz + (tz - fz) * e; y = Math.sin(u * Math.PI) * .06; tilt = Math.sin(u * Math.PI) * .1 * Math.sign(tx - fx || 1); }
        binG.position.set(px, y, pz); if (relocate) binG.rotation.z = -tilt;
        for (const B of balls) if (B.inBin && B.m && relocate) { const bx = relocate.moved ? BIN.x : relocate.from[0], bz = relocate.moved ? BIN.z : relocate.from[1]; B.m.position.set(B.o.x - bx + px, B.o.y + y, B.o.z - bz + pz); } }
      if (aimRing) { const show = !!heldBall && !relocate && !done && (state === 'AIM' || state === 'CHARGE_POWER' || state === 'HOLD_PAPER'); aimRing.visible = floorMark.visible = show;
        aimRing.position.set(aim[0], C.BIN_HEIGHT + .01, aim[2]); aimRing.rotation.y = t * .6; aimRing.scale.setScalar(1 + Math.sin(t * 5) * .04); floorMark.position.set(aim[0], .006, aim[2]); }
      /* 카메라 반동(판정과 무관 · 배경과 함께 흔들림) */
      if (recoil > 0) { recoil = Math.max(0, recoil - dt * 7); stage.style.transform = `translateY(${(recoil * 3).toFixed(2)}px) scale(${(1 + recoil * .006).toFixed(4)})`; } else if (stage.style.transform) stage.style.transform = '';
      /* 효과 · 말풍선 */
      parts = parts.filter(p => (p.life -= dt) > 0); for (const p of parts) if (!p.ring) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 260 * dt; }
      if (bubble) bubble.t += dt; if (banner) banner.t += dt;
      if (R) R.render(scene, cam);
      drawHUD();
    });

    /* ---------- 배경: 이번 판 사무실만 불러오고, 다 될 때까지 시계 정지(4초 넘으면 그냥 시작) ---------- */
    c.pause(true);
    const im = new Image(); let bgDone = false;
    const drawBg = () => { if (bgDone) return; bgDone = true; root.classList.add('bk-ready'); if (im.width) bg.drawImage(im, 0, 0, W * 2, H * 2); else { const l = bg.createLinearGradient(0, 0, 0, H * 2); l.addColorStop(0, '#5a4a60'); l.addColorStop(.5, '#e9c9a0'); l.addColorStop(.52, '#7a4a2a'); l.addColorStop(1, '#4a2a14'); bg.fillStyle = l; bg.fillRect(0, 0, W * 2, H * 2); } SND.crumple(); stT = 0; };
    im.onload = () => (im.decode ? im.decode().catch(() => {}) : Promise.resolve()).then(drawBg); im.onerror = drawBg; im.src = BASKET_IMG[roomId];
    c.after(4000, drawBg);

    /* ---------- 시험용 고리 ---------- */
    if (window.__basketTest) window.__toegun.basket = {
      info: () => ({ room: roomId, bin: binId, paper: curPaper, relax, need: NEED, shots: SHOTS, goals, shotsLeft, state, started, done, three: !!R, release: RELEASE.map(v => +v.toFixed(3)), aim: aim.map(v => +v.toFixed(2)), power: +power.toFixed(3), charging,
        bin3: { x: +BIN.x.toFixed(2), z: +BIN.z.toFixed(2), shape: BIN.shape, R: BIN.R, hx: BIN.hx, hz: BIN.hz }, balls: balls.map(B => ({ x: +B.o.x.toFixed(2), y: +B.o.y.toFixed(2), z: +B.o.z.toFixed(2), st: B.o.st, goal: B.o.goal, judged: B.judged, inBin: !!B.inBin, rim: B.rim, side: B.o.side })),
        perfect: perfectN, rims: rimN, relocate: !!relocate, t: +t.toFixed(2), limit: c.limit, elapsed: c.elapsed(), cover: c.over, parts: parts.length, fails: BASKET_FAILS, pv: pv ? { kind: pv.kind, n: pv.pts.length, end: pv.end.map(v => +v.toFixed(2)) } : null,
        hand: KIM ? handWorld().map(v => +v.toFixed(3)) : null, held: !!heldBall, expr, binScreen: basketBinRect(CAM, BIN).map(v => Math.round(v)), kimScreen: basketKimRect(CAM, V).map(v => Math.round(v)), calls: R ? R.info.render.calls : 0, tris: R ? R.info.render.triangles : 0 }),
      screen: (x, y, z) => basketProject(CAM, x, y, z).map(v => +v.toFixed(1)),
      aimAt: (x, z) => { aimT[0] = x; aimT[2] = z; aim[0] = x; aim[2] = z; },
      throwAt: (x, z, p) => { if (!canCharge()) return false; aimT[0] = aim[0] = x; aimT[2] = aim[2] = z; charging = true; chargeSrc = 'test'; holdT = p * C.POWER_CHARGE_DURATION; power = p; setState('CHARGE_POWER'); frozen = { aim: aim.slice(), power: p }; charging = false; chargeSrc = null; setState('THROW_RELEASE'); return true; },
      place: (x, z) => { BIN = basketBin(binId, x, z, relax, C); binPos = { x, z }; },
      predict: p => { const r = basketPreview(RELEASE, basketVel(RELEASE, aim, p, C), BIN, statics(), C, 2.4); return { kind: r.kind, end: r.end.map(v => +v.toFixed(2)) }; },
      gallery: kind => { if (!R) return false; const G = new T.Group(); G.name = 'gallery'; scene.add(G); if (binG) binG.visible = false; if (aimRing) aimRing.visible = floorMark.visible = false; c.pause(true); done = 'gallery';
        if (kind === 'bins') Object.keys(BASKET_BINS).forEach((id, i) => { const b = basketBin(id, 0, 0, false, C), m = makeBin(b); m.position.set(-3.6 + (i % 5) * 1.95 + .5, 0, i < 5 ? -9.6 : -6.4); G.add(m); });
        if (kind === 'papers') paperKeys.forEach((id, i) => { const m = makeBall(id); m.scale.setScalar(2.2); m.position.set(-3.2 + (i % 5) * 1.75 + .6, .44 + (i < 5 ? 1.6 : 0), -6.2); m.rotation.set(i, i * 2, 0); G.add(m); });
        if (KIM) KIM.Root.visible = kind === 'kim'; return true; },
      pose: s => { setState(s); },
      fail, win
    };
  } });