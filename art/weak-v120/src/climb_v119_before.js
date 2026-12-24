/* ==== 초고속 승진(climb) v5.4 리마스터 ==== */
add({ id: 'climb', name: '초고속 승진', cmd: '직급을 밟고 사장실까지 뛰어올라라', hint: '← → 이동 (화면 좌우 버튼 · 좌우 누르기도 가능) · 자동으로 뜁니다 · 떨어지면 체크포인트에서 한 번 더', boss: '퇴근 결재? 사장님께 직접 받아 오든가.', time: CLIMB_CONFIG.TIME_LIMIT, need: 40, lv: 3, icon: '🪜',
  setup(root, c) {
    /* v5.4 remaster: Blender 세로 벽 한 장(사무실 → 관리직 → 부서장 → 임원 → 사장실) · 발판 8종 · 장애물 8종 · 사장실 문 · 김사원 도트(공식 시트 그대로).
       규칙: 매 판 새 맵(실제 점프 시뮬레이션으로 검증) · 자동 점프 · 체크포인트 2곳 · 추락 구제(일반 1 · 완화 2) · 장애물은 즉시 실패 없음 */
    if (!document.getElementById('cb-css')) document.head.append(h('style', { id: 'cb-css' }, CLIMB_CSS));
    const CF = CLIMB_CONFIG, IMG = CLIMB_IMG, MT = CLIMB_META, PX = CLIMB_PIX, AS = (CF.ANIMATION_SPEED || 1) * (CF.GAME_SPEED || 1);
    const W = 852, H = 548, SC = 4, KV = SC / MT.spx, FNT = "'Galmuri Display','Malgun Gothic',sans-serif";
    const map = climbMakeMap(Math.random, !!c.relax), N = map.N, WD = climbSessionInit(climbWorld(map));
    root.classList.add('cb-root');
    const cv = h('canvas', { class: 'cb-cv', width: W * 2, height: H * 2 }), g = cv.getContext('2d'); root.append(cv);

    /* ---------- 그림: 이번 판에 쓰는 것만 불러오고, 다 될 때까지 시계 정지(4초 넘으면 그냥 시작) ---------- */
    const load = src => new Promise(res => { const i = new Image(); i.onload = () => (i.decode ? i.decode().catch(() => {}) : Promise.resolve()).then(() => res(i)); i.onerror = () => res(null); i.src = src; });
    const near = w => [32, 37, 42].reduce((a, b) => Math.abs(b - w) < Math.abs(a - w) ? b : a);
    const pkey = q => q.type === 'P08' ? 'P08_64' : q.type + '_' + near(q.w);
    const IM = { plat: {}, obs: {} }; c.pause(true);
    const needs = [load(IMG.bg).then(i => IM.bg = i), load(IMG.obs.door_closed).then(i => IM.doorC = i), load(IMG.obs.door_open).then(i => IM.doorO = i)];
    [...new Set(map.plats.slice(1).map(pkey))].forEach(k => needs.push(load(IMG.plat[k]).then(i => IM.plat[k] = i)));
    [...new Set(map.obstacles.map(o => o.id))].forEach(k => needs.push(load(IMG.obs[k]).then(i => IM.obs[k] = i)));

    /* ---------- 김사원 도트(공식 시트의 정면 · 측면 · 걷기 그대로 · 달리기 다리만 바꿈) ---------- */
    const PAL = Object.assign({}, PX.pal, { B: '#9fc4e8' });
    const sprite = rows => { const cw = Math.max(...rows.map(r => r.length)), q = document.createElement('canvas'); q.width = cw; q.height = rows.length; const x = q.getContext('2d');
      rows.forEach((r, y) => [...r].forEach((ch, i) => { if (ch === '.' || !PAL[ch]) return; x.fillStyle = PAL[ch]; x.fillRect(i, y, 1, 1); })); return q; };
    const TOP = PX.side.slice(0, 19);
    const LEG = {
      A: ['.....KpPPPPK....', '....KppKKPPK....', '...KppK..KPPK...', '..KppK....KPPK..', '.KKKK.....KKKKK.'],
      B: ['.....KpPPPPK....', '.....KpKPPK.....', '....KppKKPPK....', '....KppK.KPPK...', '...KKKK..KKKKK..'],
      C: ['.....KpPPPPK....', '.....KpPPPK.....', '.....KpPPPK.....', '.....KpKPPK.....', '.....KKKKKKK....'],
      D: ['.....KPPPpK.....', '.....KPPKpK.....', '....KPPKKppK....', '....KPPK.KppK...', '...KKKK..KKKKK..'],
      T: ['.....KpPPPPK....', '....KppKPPPK....', '....KppKKPPK....', '.....KKK.KKK....', '................']    // 웅크린 다리(올라갈 때)
    };
    const SPR = { front: sprite(PX.front), walk1: sprite(PX.walk1), walk2: sprite(PX.walk2), run: ['A', 'B', 'C', 'D', 'A', 'D', 'C', 'B'].map(k => sprite(TOP.concat(LEG[k]))), tuck: sprite(TOP.concat(LEG.T)), spread: sprite(TOP.concat(LEG.A)) };
    const FACE = {}; Object.keys(PX.faces).forEach(k => { FACE[k] = sprite(PX.head.concat(PX.faces[k], PX.neck)); });

    /* ---------- 소리(전용 합성 16종 · 공통 음소거 따름 · 같은 소리 연타 제한) ---------- */
    const last = {}, gate = (k, ms) => { const n = performance.now(); if (last[k] && n - last[k] < ms) return false; last[k] = n; return true; };
    const noise = (sec, type, f, vol, qq = 1, when = 0) => { if (opt.muted || !actx) return; try {
      const n = Math.floor(actx.sampleRate * sec), b = actx.createBuffer(1, n, actx.sampleRate), dd = b.getChannelData(0);
      for (let i = 0; i < n; i++) dd[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 1.6);
      const s = actx.createBufferSource(), fl = actx.createBiquadFilter(), gn = actx.createGain(); s.buffer = b; fl.type = type; fl.frequency.value = f; fl.Q.value = qq; gn.gain.value = vol;
      s.connect(fl); fl.connect(gn); gn.connect(out()); s.start(actx.currentTime + when); } catch (e) {} };
    const loops = new Set();
    const SND = {
      jump: () => { if (gate('jump', 120)) { tone(420, .05, 'triangle', .022); tone(640, .05, 'triangle', .016, .03); } },                          // 1 점프
      wood: () => { noise(.06, 'lowpass', 700, .07, .9); tone(150, .05, 'sine', .04); },                                                            // 2 원목 착지
      metal: () => { noise(.04, 'bandpass', 2600, .04, 3); tone(1180, .06, 'triangle', .02); tone(1770, .05, 'triangle', .012, .01); },          // 3 금속 착지
      cart: () => { if (gate('cart', 200)) { [0, .05, .1].forEach(w => noise(.03, 'bandpass', 1300, .04, 4, w)); tone(220, .08, 'square', .015); } }, // 4 이동 발판(바퀴 덜컹)
      creak: () => { if (gate('creak', 300)) { tone(180, .22, 'sawtooth', .02); tone(150, .2, 'sawtooth', .015, .08); noise(.12, 'bandpass', 500, .05, 2, .1); } }, // 5 불안정(삐걱 · 무너짐)
      paper: () => { if (gate('paper', 250)) noise(.35, 'bandpass', 3200, .045, 1.5); },                                                            // 6 서류 낙하(사락)
      binder: () => { if (gate('binder', 250)) { noise(.08, 'lowpass', 500, .09, .9); tone(110, .1, 'sine', .05); } },                              // 7 파일철(툭)
      slide: () => { if (gate('slide', 300)) { tone(900, .18, 'sine', .02); tone(700, .16, 'sine', .015, .06); } },                                // 8 미끄러짐(삐익)
      oops: () => { if (gate('oops', 300)) { tone(660, .06, 'square', .03); tone(440, .12, 'square', .03, .06); noise(.08, 'bandpass', 1800, .05, 2); } }, // 9 놀람(부딪힘)
      promote: ri => { const base = 523 * Math.pow(2, Math.min(10, ri) / 24), notes = ri >= 8 ? [0, 4, 7, 12, 16] : ri >= 5 ? [0, 4, 7, 12] : [0, 4, 7];      // 10 승진(직급이 오를수록 풍부)
        notes.forEach((s2, i) => tone(base * Math.pow(2, s2 / 12), .12, 'triangle', .04, i * .06)); if (ri >= 5) tone(base / 2, .3, 'sine', .03); },
      checkpoint: () => { [784, 988, 1319].forEach((f, i) => tone(f, .1, 'square', .025, i * .07)); noise(.2, 'highpass', 4000, .03, 1, .2); },     // 11 체크포인트
      recover: () => { [392, 523, 659].forEach((f, i) => tone(f, .12, 'triangle', .04, i * .08)); noise(.25, 'lowpass', 1200, .05, .8); },        // 12 구제
      door: () => { noise(.35, 'bandpass', 360, .08, 1.2); tone(140, .25, 'sine', .04); tone(1600, .06, 'triangle', .02, .05); },                 // 13 문 열림
      win: () => { [659, 784, 988, 1319, 1568].forEach((f, i) => tone(f, .16, 'triangle', .05, i * .09)); [330, 392].forEach((f, i) => tone(f, .5, 'sine', .03, .1 + i * .1)); }, // 14 성공
      fail: () => { [392, 330, 262, 196].forEach((f, i) => tone(f, .18, 'sawtooth', .03, i * .12)); noise(.6, 'lowpass', 600, .05, .8, .1); },   // 15 실패
      warn: () => { if (gate('warn', 500)) { tone(880, .05, 'square', .02); tone(880, .05, 'square', .02, .1); } }                                   // (6 · 7의 경고음)
    };
    let amb = null;   // 16 환경음(사무실 공조기) — 업무가 끝나면 멈춤
    if (!opt.muted && actx) try {
      const o = actx.createOscillator(), gn = actx.createGain(), fl = actx.createBiquadFilter(); o.type = 'sawtooth'; o.frequency.value = 55; fl.type = 'lowpass'; fl.frequency.value = 140; gn.gain.value = 0;
      o.connect(fl); fl.connect(gn); gn.connect(out()); o.start(); amb = { o, gn }; loops.add(amb); gn.gain.setTargetAtTime(.007, actx.currentTime, .6);
    } catch (e) {}
    const stopAmb = () => { if (!amb) return; try { amb.gn.gain.setTargetAtTime(0, actx.currentTime, .08); const a = amb; setTimeout(() => { try { a.o.stop(); } catch (e) {} loops.delete(a); }, 400); } catch (e) { loops.delete(amb); } amb = null; };
    c.cleanup(() => { for (const a of loops) try { a.o.stop(); } catch (e) {} loops.clear(); });

    /* ---------- 배치 · 상태 ---------- */
    const BTN = { L: [14, 436, 150, 100], R: [688, 436, 150, 100] };
    const goal = WD.plats[N], CAM0 = WD.cam, CAMT = goal.y - 76;
    let started = false, done = null, t = 0, endT = 0, state = 'IDLE', expr = '기본', exprT = 0, landT = -9, landType = '', hitT = -9, recT = -9, promoT = -9, cpT = -9, zoneT = -9, zoneI = 0;
    let parts = [], banner = null, toast = null, doorMix = 0, testHold = false, bot = false, frameI = 0, runT = 0, fallY = 0, fallV = 0, fallR = 0, lastFace = 1, curInp = 0;
    const key = { L: false, R: false }, ptrs = new Map();
    const resetInput = () => { key.L = key.R = false; ptrs.clear(); };
    const inputNow = () => { let l = key.L, r = key.R; for (const v of ptrs.values()) { if (v.s === 'L') l = true; else r = true; } return (r ? 1 : 0) - (l ? 1 : 0); };   // 동시 = 중립

    /* ---------- 입력: ←→ · A D · 화면 좌우 대형 버튼(길게) · 화면 왼쪽/오른쪽 절반 누르기 ---------- */
    const lxy = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * W, (e.clientY - r.top) / r.height * H]; };
    const inR = (b, x, y) => x >= b[0] && x <= b[0] + b[2] && y >= b[1] && y <= b[1] + b[3];
    const sideAt = (x, y) => inR(BTN.L, x, y) ? 'L' : inR(BTN.R, x, y) ? 'R' : x < W / 2 ? 'L' : 'R';
    if (CF.ENABLE_KEYBOARD) {
      c.on(window, 'keydown', e => { const k = e.code; if (k === 'ArrowLeft' || k === 'KeyA') { e.preventDefault(); key.L = true; } else if (k === 'ArrowRight' || k === 'KeyD') { e.preventDefault(); key.R = true; } });
      c.on(window, 'keyup', e => { const k = e.code; if (k === 'ArrowLeft' || k === 'KeyA') key.L = false; else if (k === 'ArrowRight' || k === 'KeyD') key.R = false; });
    }
    c.on(window, 'blur', resetInput); c.on(document, 'visibilitychange', () => { if (document.hidden) resetInput(); });
    c.on(cv, 'pointerdown', e => { e.preventDefault(); if (!started || done || c.over) return; if (e.pointerType === 'mouse' ? !CF.ENABLE_MOUSE : !CF.ENABLE_TOUCH) return;
      const p = lxy(e), s = sideAt(p[0], p[1]); ptrs.set(e.pointerId, { s, btn: inR(BTN[s], p[0], p[1]) }); try { cv.setPointerCapture(e.pointerId); } catch (er) {} });
    c.on(cv, 'pointermove', e => { const q = ptrs.get(e.pointerId); if (!q || !q.btn) return; const p = lxy(e); if (!inR(BTN[q.s], p[0], p[1])) ptrs.delete(e.pointerId); });   // 버튼 밖으로 나가면 해제
    const up = e => ptrs.delete(e.pointerId);
    c.on(window, 'pointerup', up); c.on(window, 'pointercancel', up); c.on(cv, 'lostpointercapture', up); c.on(cv, 'contextmenu', e => e.preventDefault());
    c.cleanup(resetInput);

    /* ---------- 그리기 도우미 ---------- */
    const txt = (s, x, y, size, col, al = 'center', stroke, sw = 3, wt = '') => { g.font = `${wt}${size}px ${FNT}`; g.textAlign = al; g.textBaseline = 'middle';
      if (stroke) { g.lineJoin = 'round'; g.lineWidth = sw; g.strokeStyle = stroke; g.strokeText(s, x, y); } g.fillStyle = col; g.fillText(s, x, y); };
    const rr = (x, y, w, hh, r) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + hh, r); g.arcTo(x + w, y + hh, x, y + hh, r); g.arcTo(x, y + hh, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); };
    const lerp = (a, b, k) => a + (b - a) * k, cl = (v, a, b) => Math.max(a, Math.min(b, v));
    const mix = (c1, c2, k) => { const p = s => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16)), a = p(c1), b = p(c2); return `rgb(${a.map((v, i) => Math.round(lerp(v, b[i], k))).join(',')})`; };
    const SX = x => x * SC, SY = y => (y - WD.cam) * SC;
    /* 카메라 진행(0 = 바닥, 18 = 사장실) — 배경 · 하늘이 이 값을 따라 바뀜 */
    const camR = () => cl((CAM0 - WD.cam) / (CAM0 - CAMT), 0, 1) * 18;
    const piece = (r, R, V) => { for (let i = 1; i < R.length; i++) if (r <= R[i]) return lerp(V[i - 1], V[i], (r - R[i - 1]) / (R[i] - R[i - 1])); return V[V.length - 1]; };
    const BG_R = [0, 6.5, 10.5, 14.5, 18], BG_O = [-52, 476, 776, 1076, 1552];   // 구역 가운데에 있을 때 그 구역 벽이 화면 가운데
    const SKY = [['#3a2a5a', '#f2a65a'], ['#2a2a5a', '#d9785a'], ['#1d2350', '#8a4a6a'], ['#121a3a', '#3a3a6a'], ['#0a0f24', '#1d2450']];
    /* 창밖 도시(한 번만 그림) */
    const city = (() => { const q = document.createElement('canvas'); q.width = 852; q.height = 300; const x = q.getContext('2d'); let s = 7; const R = () => (s = (s * 16807) % 2147483647) / 2147483647;
      [['#2a2140', 150, 26], ['#1d1830', 210, 34]].forEach(([col, base, bw]) => { for (let bx = -10; bx < 860;) { const w = bw + R() * 40, hh = base * (.45 + R() * .7); x.fillStyle = col; x.fillRect(bx, 300 - hh, w, hh);
        for (let wy = 300 - hh + 8; wy < 296; wy += 12) for (let wx = bx + 5; wx < bx + w - 6; wx += 9) if (R() < .32) { x.fillStyle = R() < .5 ? '#f2bb66' : '#ffe6a8'; x.fillRect(wx, wy, 4, 5); x.fillStyle = col; } bx += w + 2 + R() * 6; } });
      return q; })();
    const stars = Array.from({ length: 60 }, (_, i) => [(i * 137.5) % 852, (i * 61.7) % 300, (i % 3) + 1]);

    const drawBack = () => {
      const r = camR(), zi = Math.min(3, Math.floor(piece(r, [0, 4.5, 8.5, 12.5, 16.5, 18], [0, 1, 2, 3, 4, 4]))), zf = cl(piece(r, [0, 4.5, 8.5, 12.5, 16.5, 18], [0, 1, 2, 3, 4, 4]) - zi, 0, 1);
      const zz = CF.ENABLE_BACKGROUND_TRANSITION ? zf : Math.round(zf), top = mix(SKY[zi][0], SKY[zi + 1][0], zz), bot2 = mix(SKY[zi][1], SKY[zi + 1][1], zz);
      const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, top); gr.addColorStop(1, bot2); g.fillStyle = gr; g.fillRect(0, 0, W, H);
      if (r > 10) { g.fillStyle = `rgba(255,250,230,${cl((r - 10) / 6, 0, .8).toFixed(3)})`; stars.forEach(([x, y, s]) => { if (Math.sin(t * 2 + x) > -.6) g.fillRect(x, y, s * .7, s * .7); }); }
      const off = piece(r, BG_R, BG_O);
      g.drawImage(city, 0, H - 300 + off * .14 + 40);   // 도시는 아주 느리게(올라갈수록 아래로 가라앉음)
      if (IM.bg) { const k = IM.bg.height / MT.bg.h, y0 = MT.bg.h - H - off; g.drawImage(IM.bg, 0, y0 * k, IM.bg.width, H * k, 0, 0, W, H); }
      else { g.fillStyle = '#e9dcc3'; g.fillRect(0, 0, W, H); }
    };
    /* 시작 바닥(원목 마루) */
    const drawFloor = () => { const Y = SY(124); if (Y > H) return; g.fillStyle = '#6a4024'; g.fillRect(0, Y, W, H - Y + 400); g.fillStyle = '#a8784a'; g.fillRect(0, Y, W, 4); g.fillStyle = '#4a2a16'; g.fillRect(0, Y + 4, W, 2);
      g.fillStyle = 'rgba(0,0,0,.12)'; for (let x = 0; x < W; x += 96) g.fillRect(x + ((x / 96) % 2) * 40, Y + 10, 2, 60); g.fillStyle = 'rgba(255,255,255,.05)'; g.fillRect(0, Y + 18, W, 1); g.fillRect(0, Y + 36, W, 1); };

    /* 발판(받침대는 그림만) */
    const drawPlat = q => {
      if (q.i === 0) return; const Y = SY(q.y); if (Y < -70 || Y > H + 40) return;
      const k = pkey(q), im = IM.plat[k], pm = MT.plat[k]; let x = SX(q.x);
      if (q.shake > 0) x += Math.sin(t * 90) * 1.6;
      g.save(); if (q.gone > 0) { const a = q.gone < .35 ? (1 - q.gone / .35) * .9 : .14; g.globalAlpha = a; }
      if (im) { const kx = q.w * SC / (pm.right[0] - pm.left[0]); g.drawImage(im, x - pm.left[0] * kx, Y - pm.top[1] * KV, pm.res[0] * kx, pm.res[1] * KV); }
      else { g.fillStyle = q.type === 'P07' ? '#1f8a8a' : q.type === 'P08' ? '#d8b25a' : '#b98a5e'; g.fillRect(x, Y, q.w * SC, 16); }
      g.restore();
      if (q.gone > 0) { g.setLineDash([6, 5]); g.strokeStyle = 'rgba(255,253,248,.55)'; g.lineWidth = 2; g.strokeRect(x, Y, q.w * SC, 14); g.setLineDash([]); }
      if (q.stain && IM.obs.O3) { const om = MT.obs.O3, sx2 = x + q.w * SC * (q.stain < 0 ? .3 : .7); g.drawImage(IM.obs.O3, sx2 - om.anchor[0] * KV, Y - om.anchor[1] * KV, om.res[0] * KV, om.res[1] * KV); }
      if (q.v && !done) { g.fillStyle = 'rgba(255,253,248,.55)'; const d = Math.sign(q.v), cx = x + q.w * SC / 2 + d * (q.w * SC / 2 + 10); g.beginPath(); g.moveTo(cx + d * 7, Y + 6); g.lineTo(cx - d * 3, Y); g.lineTo(cx - d * 3, Y + 12); g.closePath(); g.fill(); }
      if (q.type === 'P07' && WD.cp >= q.i) { g.fillStyle = `rgba(120,240,230,${(.25 + .15 * Math.sin(t * 5)).toFixed(3)})`; g.fillRect(x - 4, Y - 6, q.w * SC + 8, 6); }
    };
    const drawGoal = () => {
      const q = goal, Y = SY(q.y); if (Y < -200 || Y > H + 40) return; const cx = SX(q.x + q.w / 2), dm = MT.obs.door_closed;
      { const gl = g.createRadialGradient(cx, Y - 60, 10, cx, Y - 60, 150); gl.addColorStop(0, 'rgba(255,220,130,.35)'); gl.addColorStop(1, 'rgba(255,220,130,0)'); g.fillStyle = gl; g.fillRect(cx - 150, Y - 210, 300, 300); }
      if (IM.doorC && doorMix < 1) g.drawImage(IM.doorC, cx - dm.anchor[0] * KV, Y + 2 - dm.anchor[1] * KV, dm.res[0] * KV, dm.res[1] * KV);
      if (IM.doorO && doorMix > 0) { g.globalAlpha = doorMix; g.drawImage(IM.doorO, cx - dm.anchor[0] * KV, Y + 2 - dm.anchor[1] * KV, dm.res[0] * KV, dm.res[1] * KV); g.globalAlpha = 1; }
      for (let i = 0; i < 6; i++) { const a = t * 1.3 + i * 1.05, rx = cx + Math.cos(a) * (q.w * SC * .55), ry = Y - 40 + Math.sin(a * 1.7) * 34, s = 2 + 2 * Math.abs(Math.sin(t * 4 + i));
        g.fillStyle = 'rgba(255,240,180,.9)'; g.fillRect(rx - s, ry, s * 2 + 1, 1.5); g.fillRect(rx, ry - s, 1.5, s * 2 + 1); }
    };
    /* 장애물 */
    const obsImg = (id, x, y, rot = 0, flip = false, alpha = 1) => { const im = IM.obs[id], om = MT.obs[id]; if (!im) { g.fillStyle = '#f4efe4'; g.fillRect(x - 12, y - 12, 24, 24); return; }
      g.save(); g.globalAlpha = alpha; g.translate(x, y); if (rot) g.rotate(rot); if (flip) g.scale(-1, 1); g.drawImage(im, -om.anchor[0] * KV, -om.anchor[1] * KV, om.res[0] * KV, om.res[1] * KV); g.restore(); };
    const bang = (x, y) => { const s = 1 + .15 * Math.sin(t * 20); g.fillStyle = '#d8443a'; g.beginPath(); g.arc(x, y, 11 * s, 0, Math.PI * 2); g.fill(); g.strokeStyle = '#fffdf8'; g.lineWidth = 2; g.stroke(); txt('!', x, y + 1, 15, '#fffdf8', 'center', null, 0, 'bold '); };
    const drawObs = front => {
      for (const o of WD.obs) {
        const q = WD.plats[o.at], Y = SY(q.y); if (Y < -120 || Y > H + 80) continue;
        if (o.id === 'O1' || o.id === 'O5') {
          if (!front && o.st === 'warn') { const k = o.tt / CF.OBSTACLE_WARNING_TIME; g.fillStyle = `rgba(36,28,26,${(.18 + .3 * k).toFixed(3)})`; g.beginPath(); g.ellipse(SX(o.x), Y + 2, 10 + 10 * k, 4, 0, 0, Math.PI * 2); g.fill();
            g.strokeStyle = 'rgba(216,68,58,.8)'; g.setLineDash([4, 4]); g.lineWidth = 1.5; g.beginPath(); g.moveTo(SX(o.x), Math.max(70, SY(q.y - 62))); g.lineTo(SX(o.x), Y - 4); g.stroke(); g.setLineDash([]); bang(SX(o.x), Math.max(84, SY(q.y - 62))); }
          if (front && o.st === 'fall') obsImg(o.id, SX(o.x), SY(o.y), o.r);
        } else if (o.id === 'O2') {
          if (front && o.st === 'warn') { const x = o.side < 0 ? 24 : W - 24; bang(x, SY(q.y - 14)); g.fillStyle = '#d8443a'; const d = o.side < 0 ? 1 : -1; g.beginPath(); g.moveTo(x + d * 26, SY(q.y - 14)); g.lineTo(x + d * 16, SY(q.y - 14) - 7); g.lineTo(x + d * 16, SY(q.y - 14) + 7); g.closePath(); g.fill(); }
          if (front && o.st === 'fly') obsImg('O2', SX(o.x), SY(o.y), o.r, o.vx < 0);
        } else if (o.id === 'O4') { if (!front) obsImg('O4', SX(o.x + 4.5), Y + 1); }
        else if (o.id === 'O8') { if (!front) { const r = climbObsRect(o, WD); obsImg('O8', SX(r.x + r.w / 2), Y + 1); } }
        else if (o.id === 'O6') { if (front) { const r = climbObsRect(o, WD); if (!r) continue; const ex = SX(r.x + r.w / 2), ey = SY(r.y + 1);
            g.strokeStyle = '#2f4a8a'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(SX(o.px), SY(o.py)); g.lineTo(ex, ey); g.stroke(); g.fillStyle = '#3a3d44'; g.fillRect(SX(o.px) - 4, SY(o.py) - 3, 8, 5);
            obsImg('O6', ex, ey + 10, -o.r); } }
        else if (o.id === 'O7') { if (!front) { const im = IM.obs.O7, om = MT.obs.O7, len = Math.max(3, o.len) + (o.st === 'warn' ? 1.5 + Math.sin(t * 40) : 0), Yd = SY(q.y - 15 + 7);
            if (!im) { g.fillStyle = '#8a94a6'; g.fillRect(o.side < 0 ? 0 : W - len * SC, SY(q.y - 15), len * SC, 28); }
            else { const fx = om.anchor[0] + 14 * MT.spx + 8, sw = Math.min(fx, len * MT.spx + 8), dw = sw * KV, dh = om.res[1] * KV;   // 서랍 앞판(손잡이) 쪽만 len만큼 잘라 그림
              g.save(); if (o.side > 0) { g.translate(W, 0); g.scale(-1, 1); } g.drawImage(im, fx - sw, 0, sw, om.res[1], 0, Yd - om.anchor[1] * KV, dw, dh); g.restore(); }
            if (o.st === 'warn') bang(o.side < 0 ? 30 : W - 30, SY(q.y - 26)); } }
      }
    };

    /* 김사원(상태별 그림 · 납작/늘어남 · 화면 좌우 순환 때 양쪽에 그림) */
    const kimSprite = () => {
      if (done === 'win') return SPR.front;
      if (state === 'FAILURE' || state === 'FALLING') return SPR.spread;
      if (state === 'RUN_LEFT' || state === 'RUN_RIGHT') return WD.p.vy < -60 ? SPR.tuck : SPR.run[frameI];
      if (state === 'JUMP_START' || state === 'JUMP_ASCENDING' || state === 'AUTO_BOUNCE') return SPR.walk1;
      if (state === 'JUMP_APEX') return SPR.walk2;
      return SPR.front;
    };
    const drawKim = () => {
      const p = WD.p, sp = kimSprite(), side = sp !== SPR.front && sp !== SPR.walk1 && sp !== SPR.walk2, flip = side && lastFace < 0;
      let sx = 1, sy = 1; const lt = t - landT; if (CF.ENABLE_CHARACTER_ANIMATION && lt < .12 && !done) { const k = 1 - lt / .12; sx = 1 + .14 * k; sy = 1 - .16 * k; } else if (CF.ENABLE_CHARACTER_ANIMATION && p.vy < -90 && !done) { sx = .94; sy = 1.07; }
      const fx = SX(p.x), fy = done === 'fail' ? SY(p.y) + fallY : SY(p.y);
      const one = x0 => { g.save(); g.translate(x0, fy); if (done === 'fail') g.rotate(fallR); g.scale(sx * (flip ? -1 : 1), sy); g.imageSmoothingEnabled = false;
        if (t - hitT < .45 && Math.floor(t * 20) % 2) g.globalAlpha = .55; if (WD.protect > 0 && Math.floor(t * 12) % 2) g.globalAlpha = .5;
        g.drawImage(sp, -16, -48, 32, 48); g.imageSmoothingEnabled = true; g.restore(); };
      one(fx); if (p.x < 6) one(fx + 213 * SC); if (p.x > 207) one(fx - 213 * SC);
      if (t - hitT < .6) { const k = (t - hitT) / .6; g.globalAlpha = 1 - k; txt('앗!', fx + 20, fy - 58 - k * 12, 16, '#fffdf8', 'center', '#d8443a', 4, 'bold '); g.globalAlpha = 1; }
      if (WD.protect > 0 && !done) { g.strokeStyle = `rgba(160,220,255,${(.4 + .2 * Math.sin(t * 10)).toFixed(3)})`; g.lineWidth = 2; g.beginPath(); g.ellipse(fx, fy - 24, 24, 30, 0, 0, Math.PI * 2); g.stroke(); }
    };
    /* 그림자: 김사원 바로 아래 가장 가까운 발판 위 */
    const drawShadow = () => { if (!CF.ENABLE_SHADOWS || done === 'fail') return; const p = WD.p; let best = null;
      for (const q of WD.plats) { if (q.gone > 0 || q.y < p.y - .5) continue; if (p.x > q.x - 2 && p.x < q.x + q.w + 2 && (!best || q.y < best.y)) best = q; }
      if (!best) return; const d = best.y - p.y, k = cl(1 - d / 70, .25, 1); g.fillStyle = `rgba(20,14,10,${(.3 * k).toFixed(3)})`; g.beginPath(); g.ellipse(SX(p.x), SY(best.y) + 1, 15 * k + 4, 3.5 * k + 1, 0, 0, Math.PI * 2); g.fill(); };

    /* ---------- 입자 ---------- */
    const dust = (x, y, n, col) => { for (let i = 0; i < n; i++) parts.push({ k: 'd', x, y, vx: rand(-70, 70), vy: rand(-50, -10), r: rand(2, 4), life: 0, max: rand(.35, .6), col }); };
    const confetti = (x, y, n) => { const cols = ['#f2bb66', '#fffdf8', '#d8443a', '#3fa66a', '#5aa8e8']; for (let i = 0; i < n; i++) parts.push({ k: 'c', x, y, vx: rand(-160, 160), vy: rand(-260, -80), r: rand(2, 4), life: 0, max: rand(.8, 1.3), col: pick(cols), a: rand(0, 6) }); };
    const updParts = dt => { parts = parts.filter(p => { p.life += dt; if (p.k === 'd') { p.vy += 120 * dt; p.vx *= .9; } else { p.vy += 420 * dt; p.a += dt * 9; } p.x += p.vx * dt; p.y += p.vy * dt; return p.life < p.max; }); if (parts.length > 180) parts.splice(0, parts.length - 180); };
    const drawParts = () => parts.forEach(p => { const a = 1 - p.life / p.max; g.globalAlpha = a; g.fillStyle = p.col;
      if (p.k === 'd') { g.beginPath(); g.arc(p.x, p.y, p.r, 0, Math.PI * 2); g.fill(); } else { g.save(); g.translate(p.x, p.y); g.rotate(p.a); g.fillRect(-p.r, -p.r / 2, p.r * 2, p.r); g.restore(); } g.globalAlpha = 1; });

    /* ---------- HUD · 업무 규칙 포스트잇 · 버튼 · 알림 ---------- */
    const rankNow = () => CLIMB_RANKS[WD.rankI];
    const ZONE_COL = ['#c98a4a', '#2f4a8a', '#2f6a4a', '#8a94a6', '#d8b25a'];
    const drawHud = () => {
      const zi = climbZoneOf(WD.best, N);
      // 왼쪽: 얼굴 · 직급 · 구제 기회
      g.fillStyle = 'rgba(20,16,26,.84)'; rr(10, 8, 214, 74, 12); g.fill(); g.strokeStyle = 'rgba(255,255,255,.16)'; g.lineWidth = 1.5; g.stroke();
      g.fillStyle = '#f6efe2'; rr(18, 14, 66, 62, 8); g.fill(); const fim = FACE[expr] || FACE['기본']; g.imageSmoothingEnabled = false; if (fim) g.drawImage(fim, 19, 15, 64, 48); g.imageSmoothingEnabled = true;
      const pr = t - promoT < .6 ? 1 + .25 * Math.sin((t - promoT) / .6 * Math.PI) : 1;
      g.fillStyle = ZONE_COL[zi]; rr(92, 16, 124, 30, 15); g.fill(); g.save(); g.translate(154, 31); g.scale(pr, pr); txt(`직급 · ${rankNow()}`, 0, 0, 16, '#fffdf8', 'center', 'rgba(0,0,0,.25)', 3, 'bold '); g.restore();
      const rc = WD.recov; txt(`구제 기회 ${rc}회`, 154, 61, 12, rc ? '#9fdcff' : 'rgba(255,253,248,.5)'); for (let i = 0; i < (c.relax ? CF.RELAXED_RECOVERY_COUNT : CF.NORMAL_RECOVERY_COUNT); i++) { g.fillStyle = i < rc ? '#9fdcff' : 'rgba(255,255,255,.18)'; g.beginPath(); g.arc(99 + i * 10, 61, 3.5, 0, Math.PI * 2); g.fill(); }
      // 가운데: 승진 진행(칸 = 발판, 청록 = 체크포인트, 금 = 사장실)
      const cx0 = 240, cw = 372; g.fillStyle = 'rgba(20,16,26,.84)'; rr(cx0, 8, cw, 58, 12); g.fill();
      txt(`승진 진행 ${WD.best} / ${N}`, cx0 + cw / 2, 25, 15, '#fffdf8', 'center', null, 0, 'bold ');
      const cell = (cw - 28) / N; for (let i = 1; i <= N; i++) { const x = cx0 + 14 + (i - 1) * cell, on = i <= WD.best, cpI = map.checkpoints.includes(i);
        g.fillStyle = on ? (i === N ? '#f2bb66' : cpI ? '#4fd1c5' : '#f6c33a') : i === N ? 'rgba(242,187,102,.35)' : cpI ? 'rgba(79,209,197,.35)' : 'rgba(255,255,255,.16)'; if (cell > 12) { rr(x + 1, 42, cell - 2, 12, 3); g.fill(); } else g.fillRect(x + .5, 42, cell - 1, 12); }
      const pi = cl(WD.p.on, 0, N); if (!done) { const x = cx0 + 14 + (Math.max(1, pi) - .5) * cell; g.fillStyle = '#fffdf8'; g.beginPath(); g.moveTo(x - 4, 60); g.lineTo(x + 4, 60); g.lineTo(x, 55); g.closePath(); g.fill(); }
      // 오른쪽: 남은 시간
      const sec = Math.max(0, (c.limit - c.elapsed()) / 1000); g.fillStyle = 'rgba(20,16,26,.84)'; rr(628, 8, 214, 58, 12); g.fill();
      txt('남은 시간', 676, 37, 12, 'rgba(255,253,248,.7)'); txt(`${sec.toFixed(1)}초`, 780, 37, 22, sec < 8 ? '#ff8a7a' : '#fffdf8', 'center', null, 0, 'bold ');
      // 구역 알림
      if (toast && t - toast.t < 1.6) { const a = Math.min(1, (t - toast.t) * 6, (1.6 - (t - toast.t)) * 4); g.globalAlpha = a; g.fillStyle = 'rgba(20,16,26,.78)'; rr(W / 2 - 110, 74, 220, 30, 15); g.fill(); txt(toast.s, W / 2, 89, 14, '#f6c33a', 'center', null, 0, 'bold '); g.globalAlpha = 1; }
    };
    const drawPostit = () => {
      const k = cl((t - 4.2) / .45, 0, 1), e = k * k * (3 - 2 * k), w = lerp(196, 52, e), hh = lerp(122, 40, e), x = 12, y = 94;
      g.save(); g.translate(x + w / 2, y + hh / 2); g.rotate(-.035); g.fillStyle = 'rgba(0,0,0,.2)'; g.fillRect(-w / 2 + 3, -hh / 2 + 4, w, hh); g.fillStyle = '#fbe58a'; g.fillRect(-w / 2, -hh / 2, w, hh); g.fillStyle = '#f2d062'; g.fillRect(-w / 2, -hh / 2, w, 10);
      if (e < .6) { g.globalAlpha = 1 - e / .6; txt('업무 규칙', 0, -hh / 2 + 24, 15, '#5a3418', 'center', null, 0, 'bold ');
        const rules = [CLIMB_TEXT.rules[0], `떨어지면 구제 ${c.relax ? CF.RELAXED_RECOVERY_COUNT : CF.NORMAL_RECOVERY_COUNT}번`, '사장실 도착하면 성공']; rules.forEach((s, i) => txt('· ' + s, -w / 2 + 12, -hh / 2 + 50 + i * 21, 13, '#3a2a1c', 'left'));
        g.globalAlpha = 1; } else txt('규칙', 0, 3, 12, '#5a3418', 'center', null, 0, 'bold ');
      g.restore();
    };
    const drawButtons = () => {
      const inp = done ? 0 : curInp;
      [['L', '◀', '왼쪽', 'A / ←'], ['R', '▶', '오른쪽', 'D / →']].forEach(([s, ar, lb, kk]) => {
        const b = BTN[s], on = (s === 'L' && inp < 0) || (s === 'R' && inp > 0), dy = on ? 3 : 0;
        g.globalAlpha = .9; g.fillStyle = 'rgba(0,0,0,.35)'; rr(b[0], b[1] + 5, b[2], b[3], 16); g.fill();
        g.fillStyle = on ? '#f6c33a' : 'rgba(255,253,248,.92)'; rr(b[0], b[1] + dy, b[2], b[3] - 2, 16); g.fill(); g.strokeStyle = '#241C1A'; g.lineWidth = 2.5; g.stroke(); g.globalAlpha = 1;
        txt(ar, b[0] + b[2] / 2, b[1] + 36 + dy, 34, '#241C1A'); txt(lb, b[0] + b[2] / 2, b[1] + 70 + dy, 14, '#241C1A', 'center', null, 0, 'bold '); txt(kk, b[0] + b[2] / 2, b[1] + 87 + dy, 10, 'rgba(36,28,26,.6)');
      });
    };
    const drawBanner = () => { if (!banner) return; const age = t - banner.t; if (banner.dur && age > banner.dur) { banner = null; return; }
      const a = Math.min(1, age * 6, banner.dur ? (banner.dur - age) * 5 : 1), n = banner.s.length, bh = 30 + n * 26, y = banner.y - (1 - Math.min(1, age * 6)) * 14, bw = banner.w || 400;
      g.globalAlpha = a; g.fillStyle = banner.bg; rr(W / 2 - bw / 2, y, bw, bh, 14); g.fill(); g.strokeStyle = banner.line; g.lineWidth = 2; g.stroke();
      banner.s.forEach((s, i) => txt(s, W / 2, y + 28 + i * 26, i ? 15 : 21, i ? banner.sub : '#fffdf8', 'center', null, 0, i ? '' : 'bold ')); g.globalAlpha = 1; };
    const promoPop = () => { if (!CF.ENABLE_RANK_ANIMATION || t - promoT > .6 || !promoT) return; const k = (t - promoT) / .6, s = k < .2 ? .6 + k * 2.6 : 1.12 - (k - .2) * .3, a = k < .8 ? 1 : (1 - k) * 5;
      g.save(); g.globalAlpha = a; g.translate(W / 2, 142); g.scale(s, s); g.fillStyle = '#f6c33a'; rr(-130, -24, 260, 48, 24); g.fill(); g.strokeStyle = '#241C1A'; g.lineWidth = 3; g.stroke();
      txt(`${promoRank}${/[가-힣]$/.test(promoRank) && (promoRank.charCodeAt(promoRank.length - 1) - 44032) % 28 ? '으로' : '로'} 승진!`, 0, 1, 22, '#241C1A', 'center', null, 0, 'bold '); g.restore(); };
    let promoRank = '';
    const stats = { promos: 0, cps: 0, hits: 0, recs: 0, lands: 0, crumbles: 0, warns: 0, ranks: [] };

    /* ---------- 상태 · 표정 ---------- */
    const pickState = inp => {
      const p = WD.p;
      if (done === 'win') return t - endT < .45 ? 'ARRIVED' : 'SUCCESS';
      if (done === 'fail') return 'FAILURE';
      if (!started) return 'IDLE';
      if (p.y - WD.cam > CF.VIEWPORT_HEIGHT - 8 && p.vy > 0) return 'FALLING';
      if (t - hitT < .4) return 'OBSTACLE_HIT';
      if (t - recT < .9) return 'RECOVERING';
      if (t - promoT < .5) return 'PROMOTION';
      if (t - cpT < .5) return 'CHECKPOINT';
      if (t - landT < .07) return 'LANDING';
      if (t - landT < .14) return 'AUTO_BOUNCE';
      if (inp) return inp < 0 ? 'RUN_LEFT' : 'RUN_RIGHT';
      if (p.vy < -110) return 'JUMP_START'; if (p.vy < -25) return 'JUMP_ASCENDING'; if (p.vy <= 25) return 'JUMP_APEX'; return p.vy > 175 ? 'FALLING' : 'JUMP_DESCENDING';
    };
    const EXPR = { IDLE: '기본', RUN_LEFT: '기본', RUN_RIGHT: '기본', JUMP_START: '기본', JUMP_ASCENDING: '기본', JUMP_APEX: '기본', JUMP_DESCENDING: '기본', LANDING: '기본', AUTO_BOUNCE: '기본',
      OBSTACLE_HIT: '놀람', RECOVERING: '당황', PROMOTION: '웃음', CHECKPOINT: '웃음', FALLING: '당황', ARRIVED: '웃음', SUCCESS: '웃음', FAILURE: '피곤' };
    const setState = s => { state = s; const e = EXPR[s] || '기본'; if (e !== expr && (t - exprT > .5 || e !== '기본')) { expr = e; exprT = t; } };

    /* ---------- 끝: 도착(최종 발판 착지 순간 확정) · 추락(구제 없을 때 그 순간 확정) ---------- */
    const win = () => { if (done) return; done = 'win'; endT = t; c.pause(true); resetInput(); stopAmb(); CLIMB_FAILS = 0; WD.p.y = goal.y;
      banner = null; c.after(150, () => SND.door()); c.after(420, () => { SND.win(); confetti(SX(goal.x + goal.w / 2), SY(goal.y) - 60, 40); banner = { s: CLIMB_TEXT.win, t, y: 368, bg: 'rgba(30,60,40,.92)', line: '#7fd49a', sub: '#c9f0d4' }; });
      c.after(1500, () => { if (!c.over) c.win(); }); };
    const fail = () => { if (done) return; done = 'fail'; endT = t; c.pause(true); resetInput(); stopAmb(); CLIMB_FAILS++; fallY = 0; fallV = -60;
      SND.fail(); const msg = CLIMB_TEXT.fail(rankNow()); banner = { s: msg.split('\n'), t, y: 150, bg: 'rgba(70,24,20,.92)', line: '#f08a7a', sub: '#ffd8d0', w: 470 };
      c.after(1000, () => { if (!c.over) c.fail(msg.replace('\n', ' ')); }); };

    /* ---------- 사건 처리(물리 · 장애물 · 진행이 남긴 것) ---------- */
    const onEvent = e => {
      const p = WD.p;
      if (e.k === 'land') { landT = t; landType = e.type; stats.lands++; const q = WD.plats[e.i];
        if (CF.ENABLE_LANDING_PARTICLES) dust(SX(p.x), SY(q.y), 5, e.type === 'P06' || q.stain ? '#8a5a2a' : 'rgba(255,248,230,.8)');
        if (e.type === 'P04') SND.cart(); else if (e.type === 'P02' || e.type === 'P03' || e.type === 'P07' || e.type === 'P08') SND.metal(); else SND.wood();
        if (e.type === 'P05') SND.creak(); if (e.type === 'P06' || q.stain) SND.slide(); SND.jump(); }
      else if (e.k === 'crumble') { stats.crumbles++; const q = WD.plats[e.i]; SND.creak(); dust(SX(q.x + q.w / 2), SY(q.y) + 8, 10, '#8a6a48'); }
      else if (e.k === 'warn') { stats.warns++; SND.warn(); }
      else if (e.k === 'drop') (e.id === 'O5' ? SND.binder : SND.paper)();
      else if (e.k === 'fly') SND.paper();
      else if (e.k === 'drawer') SND.binder();
      else if (e.k === 'hit') { stats.hits++; hitT = t; SND.oops(); dust(SX(p.x), SY(p.y) - 24, 6, '#fffdf8'); }
      else if (e.k === 'promote') { stats.promos++; stats.ranks.push(e.rank); promoT = t; promoRank = e.rank; SND.promote(CLIMB_RANKS.indexOf(e.rank)); if (CF.ENABLE_RANK_ANIMATION) confetti(SX(p.x), SY(p.y) - 30, 14); }
      else if (e.k === 'checkpoint') { stats.cps++; cpT = t; SND.checkpoint(); banner = { s: CLIMB_TEXT.checkpoint, t, y: 196, dur: 1.5, bg: 'rgba(20,70,70,.9)', line: '#7fe0d6', sub: '#c9f5f0', w: 330 }; }
      else if (e.k === 'recover') { stats.recs++; recT = t; SND.recover(); banner = { s: [CLIMB_TEXT.recover[0], `${e.at ? CLIMB_TEXT.recover[1] : '처음 자리에서 다시'} · 남은 구제 ${e.left}회`], t, y: 196, dur: 1.7, bg: 'rgba(24,40,80,.9)', line: '#9fc4e8', sub: '#d8e8ff', w: 380 }; }
      else if (e.k === 'win') win();
      else if (e.k === 'fall') fail();
    };

    /* ---------- 시작 ---------- */
    const go = () => { if (started || c.over) return; started = true; root.classList.add('cb-ready'); c.pause(false); };
    Promise.all(needs).then(go); const fb = setTimeout(go, 4000); c.cleanup(() => clearTimeout(fb));

    /* ---------- 매 프레임 ---------- */
    c.frame(dt0 => {
      const dt = Math.min(.1, dt0 / (c.speed || 1)) * AS;   // 공통 가속을 되돌려 1.0배 고정
      if (!started) return;
      t += dt;
      let inp = done || c.over ? 0 : inputNow(); if (bot && !done) inp = climbBotInput(WD, Math.min(N, WD.p.on + 1));
      curInp = inp; if (inp) lastFace = inp;
      if (!done && !testHold && !c.over) {
        climbTick(WD, inp, dt);
        for (const e of WD.events) onEvent(e); WD.events.length = 0;
        const zi = climbZoneOf(WD.best, N); if (zi !== zoneI) { zoneI = zi; zoneT = t; toast = { s: CLIMB_ZONES[zi].name, t }; }
        if (inp) { runT += dt; frameI = Math.floor(runT * 12) % 8; }
      } else if (done === 'win') { const tx = goal.x + goal.w / 2; WD.p.x += cl(tx - WD.p.x, -40 * dt, 40 * dt); doorMix = cl((t - endT - .15) / .3, 0, 1); }
      else if (done === 'fail') { fallV += 900 * dt; fallY += fallV * dt; fallR += dt * 5; }
      setState(pickState(inp));
      updParts(dt);

      /* ---------- 그리기 ---------- */
      g.setTransform(2, 0, 0, 2, 0, 0); g.imageSmoothingQuality = 'high';
      drawBack(); drawFloor();
      for (let i = 1; i < N; i++) drawPlat(WD.plats[i]);
      drawGoal(); drawPlat(goal);
      drawObs(false); drawShadow(); drawKim(); drawObs(true); drawParts();
      if (!done && WD.p.y - WD.cam > CF.VIEWPORT_HEIGHT - 18 && WD.p.vy > 0) { const k = cl((WD.p.y - WD.cam - (CF.VIEWPORT_HEIGHT - 18)) / 30, 0, 1); const gr = g.createLinearGradient(0, H - 160, 0, H); gr.addColorStop(0, 'rgba(216,68,58,0)'); gr.addColorStop(1, `rgba(216,68,58,${(.45 * k).toFixed(3)})`); g.fillStyle = gr; g.fillRect(0, H - 160, W, 160); }
      drawHud(); drawPostit(); drawButtons(); promoPop(); drawBanner();
    });

    if (window.__climbTest) window.__toegun.climb = {
      info: () => ({ started, done, state, expr, best: WD.best, rank: rankNow(), rankI: WD.rankI, cp: WD.cp, recov: WD.recov, falls: WD.falls, x: +WD.p.x.toFixed(2), y: +WD.p.y.toFixed(2), vy: +WD.p.vy.toFixed(1), on: WD.p.on,
        cam: +WD.cam.toFixed(2), N, relax: c.relax, t: +t.toFixed(2), input: inputNow(), keys: Object.assign({}, key), ptrs: ptrs.size, loops: loops.size, parts: parts.length, limit: c.limit, elapsed: c.elapsed(), cover: c.over,
        protect: +WD.protect.toFixed(2), hitCd: +WD.hitCd.toFixed(2), zone: climbZoneOf(WD.best, N), camR: +camR().toFixed(2), doorMix, fails: CLIMB_FAILS, banner: banner ? banner.s.join(' / ') : null, stats: JSON.parse(JSON.stringify(stats)), imgs: { bg: !!IM.bg, plat: Object.keys(IM.plat).length, obs: Object.keys(IM.obs).length } }),
      map: () => ({ N, fallback: !!map.fallback, tries: map.tries, botTime: map.botTime, checkpoints: map.checkpoints.slice(), types: map.plats.map(q => q.type), xs: map.plats.map(q => q.x), ys: map.plats.map(q => q.y), ws: map.plats.map(q => q.w),
        moving: map.plats.filter(q => q.v).length, obstacles: map.obstacles.map(o => ({ id: o.id, at: o.at })) }),
      xy: (x, y) => { const r = cv.getBoundingClientRect(); return [r.left + x / W * r.width, r.top + y / H * r.height]; },
      btn: s => BTN[s].slice(), bot: b => { bot = !!b; }, want: () => climbBotInput(WD, Math.min(N, WD.p.on + 1)), hold: b => { testHold = !!b; },
      tp: i => { const q = WD.plats[i]; WD.p.x = q.x + q.w / 2; WD.p.y = q.y - .5; WD.p.vy = 1; WD.cam = Math.min(WD.cam, q.y - 76); },
      drop: () => { WD.p.y = WD.cam + CF.VIEWPORT_HEIGHT + CF.FALL_MARGIN + 2; WD.p.vy = 200; },
      obsAt: id => { const o = WD.obs.find(q => q.id === id); if (!o) return null; const r = climbObsRect(o, WD); return r ? { at: o.at, x: r.x + r.w / 2, y: r.y + r.h } : { at: o.at }; },
      place: (x, y, vy) => { WD.p.x = x; WD.p.y = y; WD.p.vy = vy; },
      fail: () => fail(), win: () => win()
    };
  } });