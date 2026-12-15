/* ==== 의자 컬링(curling) v6.0 리마스터 ==== */
let CU_BAG = [], CU_LAST = null, CU_CBAG = [], CU_CLAST = null;
add({ id: 'curling', name: '의자 컬링', cmd: '의자를 밀어 금색 원 안에 딱 세워라!', hint: '방향 선택 후 힘을 조절해 지정된 책상에 의자를 배치하세요.', boss: '의자는 제자리에 넣고 가야지. 밀어서 넣든가.', time: 20, lv: 2, icon: '🪑',
  setup(root, c) {
    /* v6.0: 사무실 10종 · 책상 3개(왼쪽·중앙·오른쪽) 중 목표 하나 · 의자 10종 · 장애물 20종 무작위 배치(정답 직선 경로는 의자 폭까지 검사).
       규칙은 기존 그대로: 누르고 있으면 힘이 차고(2.1초에 가득), 떼면 밀림 · 감속 4.4 · 힘→거리 4+14×힘 · 원 반지름 1.3(편하게 1.6) · 기회 3번(편하게 4) · 실패해도 같은 목표 */
    const k = g3(root, c); if (!k) return alt3(root, c, 'seal');
    if (!document.getElementById('cu-css')) document.head.append(h('style', { id: 'cu-css' }, CURLING_CSS));
    const D = CU_DATA, A = CU_ART, TST = window.__curlingTest || null, { T, scene, cam, R } = k, lin = K3.lin, relax = !!c.relax;
    root.classList.add('cu-root');
    /* ---------- 이번 판 정하기(시작 후 바뀌지 않음) ---------- */
    const bag = (arr, last, keys) => { if (!arr.length) { arr.push(...shuffle(keys.slice())); if (arr[0] === last && arr.length > 1) arr.push(arr.shift()); } return arr.shift(); };
    const mapId = TST && TST.map ? TST.map : (CU_LAST = bag(CU_BAG, CU_LAST, D.MAPS.map(m => m.id)));
    const MAP = D.MAPS.find(m => m.id === mapId), TI = TST && TST.target !== undefined ? TST.target : irand(0, 2);
    const CHI = TST && TST.chair !== undefined ? TST.chair : (CU_CLAST = bag(CU_CBAG, CU_CLAST, A.CHAIRS.map((_, i) => i)));
    const LIGHT = TST && TST.light ? TST.light : pick(MAP.light), LT = A.LIGHTS[LIGHT];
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
    cam.fov = 40; cam.updateProjectionMatrix();
    const CAM0 = new T.Vector3(0, 10.6, 16.4), LOOK0 = new T.Vector3(0, -.2, -.2); cam.position.copy(CAM0); cam.lookAt(LOOK0);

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

    /* ---------- HUD ---------- */
    const triesMax = relax ? 4 : 3; let tries = triesMax;
    const triesEl = h('div', { class: 'cu-tries' }), info = h('div', { class: 'cu-info' }), toast = h('div', { class: 'cu-toast' });
    const stEl = h('span', { class: 'cu-st' });
    info.append(h('span', null, `맵 ${MAP.id} · ${MAP.grade} · ${LT.ko}`), h('strong', null, MAP.name), h('span', { class: 'cu-tg' }, `목표: ${D.DIR_KO[TI]} 책상`), stEl);
    const dirBtns = [0, 1, 2].map(i => { const b = h('button', { type: 'button', class: 'cu-d' }); b.append(h('span', null, ['←', '↑', '→'][i]), D.DIR_KO[i]); return b; });
    const gauge = h('div', { class: 'cu-gauge' }), seg = h('div', { class: 'cu-seg' }), fillEl = h('i', { class: 'cu-fill' }), gold = h('i', { class: 'cu-gold' }), needle = h('b', { class: 'cu-needle' });
    gauge.append(seg, fillEl, gold, needle);
    const pc = (v) => (clamp(v, 0, 1) * 100).toFixed(2) + '%';
    seg.style.background = `linear-gradient(90deg,#3b6fd8 0%,#5b8df0 ${pc(Z.lo)},#F2BB66 ${pc(Z.lo)},#F2BB66 ${pc(Z.hi)},#f08a3c ${pc(Z.hi)},#f08a3c ${pc(Z.red)},#d8402f ${pc(Z.red)},#b02a20 100%)`;
    gold.style.left = pc(Z.lo); gold.style.width = ((Z.hi - Z.lo) * 100).toFixed(2) + '%';
    const touch = !!((window.matchMedia && matchMedia('(pointer: coarse)').matches) || (TST && TST.touch));
    const gl = h('div', { class: 'cu-gl' }); gl.append(h('span', null, '약함'), h('b', null, '금색 = 적정'), h('span', null, touch ? '버튼을 누르고 있다가 떼기' : '스페이스 · 마우스 누르고 있다가 떼기'), h('span', null, '강함'));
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
    const setDir = (i, quiet) => { if (state !== 'aim' || i === dir && !quiet) return; dir = i; yawGoal = Math.atan2(-LANES[i].ux, -LANES[i].uz); if (!quiet) SFX.dir(); paint(); };
    const paint = () => {
      dirBtns.forEach((b, i) => { b.classList.toggle('on', i === dir); b.disabled = state !== 'aim'; });
      pw.disabled = !(state === 'aim' || state === 'charge'); pw.classList.toggle('on', state === 'charge');
      lines.forEach((q, i) => { const sel = i === dir, mv = state !== 'aim' && state !== 'charge'; q.m.material.opacity = mv ? .1 : sel ? .95 : .28; q.m.material.color.setHex(sel ? 0xbff6ff : 0xffffff); q.ar.material.opacity = mv ? .12 : sel ? 1 : .35; q.ar.material.color.setHex(sel ? 0xbff6ff : 0xffffff); });
      status(state === 'aim' ? (touch ? '방향을 고르고 힘 버튼을 꾹' : '방향(←↑→)을 고르고 스페이스를 꾹') : state === 'charge' ? '흰 표시가 금색에 들어오면 떼기!' : state === 'move' ? '의자가 굴러갑니다…' : state === 'done' ? '자리 정렬 완료!' : '다시 준비 중…');
    };
    const startCharge = () => { if (state !== 'aim' || c.over || ended) return; state = 'charge'; held = true; pwr = 0; chargeT = 0; inZone = false; SFX.charge(); paint(); };
    const cancelCharge = () => { if (state !== 'charge') return; state = 'aim'; held = false; pwr = 0; ghost.visible = false; paint(); };
    const release = () => {
      if (state !== 'charge' || c.over || ended) return; held = false; ghost.visible = false;
      tries--; showTries(); shot = D.shot(MAP, OBS, TI, dir, pwr, relax); lastShot = { dir, pw: +pwr.toFixed(4), code: shot.code, s: +shot.s.toFixed(3), want: +shot.want.toFixed(3), kind: shot.kind, err: shot.err === null ? null : +shot.err.toFixed(3) };
      v0 = D.v0Of(shot.want); tEnd = D.tTo(v0, shot.s); tm = 0; sNow = 0; wasFast = false; decelSaid = false; state = 'move';
      SFX.push(pwr); wheel = SFX.wheelOn(); paint();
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
        state = 'align'; alignFrom = CHR.g.rotation.y; resT = 0; ended = true; c.pause(true); SFX.arrive(); paint();
      } else {
        state = 'result'; resT = 0; SFX.miss(); ringFlash = .9; paint();
        say(D.FAIL_TEXT[code], 'bad', tries > 0 ? `남은 기회 ${tries}번 · 같은 책상에 다시!` : '');
        if (tries <= 0) { ended = true; c.after(1100, () => c.fail(D.FAIL_TEXT[code] + '\n' + `목표는 ${D.DIR_KO[TI]} 책상이었습니다.`)); }
      }
    };
    let ringFlash = 0, okT = -1, camOv = null;

    /* ---------- 테스트 연결(검수용) ---------- */
    if (TST && window.__toegun) {
      const api = window.__toegun.curling = {
        info: () => ({ map: MAP.id, name: MAP.name, target: TI, chair: CD.id, light: LIGHT, obs: OBS.map(o => ({ type: o.type, x: o.x, z: o.z, rot: o.rot })), fallback: LAY.fallback, zones: Z, charge: CH, speed: c.speed, tries, state, dir, pw: pwr, last: lastShot, used: [...W.used], lanes: LANES.map(L => +L.D.toFixed(3)), chairPos: [+CHR.g.position.x.toFixed(3), +CHR.g.position.z.toFixed(3)], yaw: +CHR.g.rotation.y.toFixed(3), anims: W.anims.map(a => a.kind) }),
        dbg: () => { const o = []; scene.traverse(q => { if (q.isSprite && q.visible && q.material.opacity > .05 && q.position.y < .5) o.push([q.type, q.scale.x.toFixed(2), q.position.x.toFixed(1), q.position.y.toFixed(1), q.position.z.toFixed(1), q.material.opacity, q.material.color && q.material.color.getHexString(), q.parent === scene]); }); return o; },
        cam: (p, l, fov) => { camOv = p ? { p, l, fov } : null; },
        screen: (x, y, z) => { const v = new T.Vector3(x, y, z).project(cam); return [(v.x + 1) / 2 * 852, (1 - v.y) / 2 * 548]; }
      };
      c.cleanup(() => { if (window.__toegun && window.__toegun.curling === api) delete window.__toegun.curling; });
    }
    showTries(); paint();

    /* ---------- 매 프레임 ---------- */
    let t = 0;
    c.frame(dt => {
      t += dt; dt = Math.min(dt, .05);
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
        chargeT += dt; pwr = Math.min(1, chargeT / CH); lean = -.08 * pwr; bob = -.03 * pwr + Math.sin(t * 40) * .004 * pwr;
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
        if (k2 >= 1) { state = 'done'; okT = 0; SFX.align(); SFX.done(); ring.material.color.copy(GREEN); disc.material.color.copy(GREEN); halo.material.color.copy(GREEN); check.visible = true; check.position.set(TGT.x, 2.6, TGT.z); spark(TGT.x, .3, TGT.z, 0xF2BB66, 34, 3.4, .9, .32); say('자리 정렬 성공!', 'good', `${MAP.name} · ${D.DIR_KO[TI]} 책상`); paint(); c.after(900, () => c.win()); }
      }
      if (state === 'done') { okT += dt; bob = Math.max(0, Math.sin(okT * 9)) * .06 * Math.max(0, 1 - okT * 1.5); check.material.opacity = Math.min(1, okT * 4); check.position.y = 2.6 + Math.min(.5, okT * .8); }
      if (state === 'result') {
        resT += dt; if (shake > 0) { shake -= dt; sway = Math.sin(resT * 50) * .06 * shake * 2; }
        else if (shot.code === 'UNDER' || shot.code === 'ALIGN') sway = Math.sin(resT * 6) * .05 * Math.max(0, 1 - resT);
        if (resT > .95 && tries > 0 && !ended) { state = 'recover'; rec = { s: sNow, t: 0 }; SFX.back(); paint(); }
      }
      if (state === 'recover') {
        rec.t += dt; const k2 = Math.min(1, rec.t / .6), e = k2 < .5 ? 2 * k2 * k2 : 1 - Math.pow(-2 * k2 + 2, 2) / 2, s2 = rec.s * (1 - e), ds = s2 - sNow; sNow = s2; chairAt(s2); CHR.wheels.forEach(w => { w.rotation.x -= ds / .075; });
        if (k2 >= 1) { state = 'aim'; sNow = 0; pwr = 0; shot = null; paint(); }
      }
      top.rotation.x = lean; top.position.y = bob; top.rotation.y = sway;
      if (shake > 0 && state === 'result') CHR.g.position.x += Math.sin(t * 60) * .02 * shake;
      if (CHR.g.userData.shadow) CHR.g.userData.shadow.material.opacity = .5 - Math.abs(bob) * 2;
      /* 효과 */
      for (let i = fx.length - 1; i >= 0; i--) { const f = fx[i]; f.t += dt; f.vy -= 6 * dt; f.s.position.x += f.vx * dt; f.s.position.y = Math.max(.05, f.s.position.y + f.vy * dt); f.s.position.z += f.vz * dt; f.s.material.opacity = .9 * (1 - f.t / f.life); if (f.t >= f.life) { scene.remove(f.s); f.s.material.dispose(); fx.splice(i, 1); } }
      for (let i = dust.length - 1; i >= 0; i--) { const q = dust[i]; q.t += dt; q.s.scale.setScalar(.4 + q.t * 1.2); q.s.material.opacity = .28 * (1 - q.t / .6); if (q.t > .6) { scene.remove(q.s); q.s.material.dispose(); dust.splice(i, 1); } }
      /* 카메라: 정면 사선 고정 + 아주 약한 추적 · 성공 순간 살짝 가까이 · 충돌 때 짧게 흔들림 */
      const cx = CHR.g.position.x * .12, zoom = state === 'done' ? Math.min(1, okT * 2) : 0;
      cam.position.set(CAM0.x + cx + (camShake > 0 ? (Math.random() - .5) * camShake : 0), CAM0.y - zoom * .8, CAM0.z - zoom * 1.6); if (camShake > 0) camShake = Math.max(0, camShake - dt * .8);
      cam.lookAt(LOOK0.x + cx * .6, LOOK0.y, LOOK0.z);
      if (camOv) { cam.position.set(...camOv.p); cam.lookAt(...camOv.l); if (camOv.fov && cam.fov !== camOv.fov) { cam.fov = camOv.fov; cam.updateProjectionMatrix(); } }
      k.render();
    });
  } });
