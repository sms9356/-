/* ==== 커피 나르기(tray) v5.3 리마스터 ==== */
add({ id: 'tray', name: '커피 나르기', cmd: '컵 탑이 쓰러지지 않게 균형을 잡아라', hint: '← → 로 기우는 반대쪽으로 버티기 (화면 좌우 버튼 누르기도 가능)', boss: '회의실에 커피 좀. 한 번에 다 들고 오게.', time: TRAY_CONFIG.TIME_LIMIT, need: TRAY_CONFIG.NORMAL_TRAVEL_TIME, lv: 2, icon: '🫖',
  setup(root, c) {
    /* v5.3 remaster: Blender 복도 5종(창밖 도시가 느리게 흐르는 패럴랙스) · 컵 20종 · 쟁반 5종 · 회의실 문(닫힘/열림) · 김사원 도트(공식 시트 그대로, 걷기 8프레임).
       규칙: 회의실까지 걸어가는 동안 쟁반이 기울면 반대쪽으로 버티기. 판정은 쟁반 각도 하나(컵 모양·흔들림 연출은 판정과 무관) */
    if (!document.getElementById('ty-css')) document.head.append(h('style', { id: 'ty-css' }, TRAY_CSS));
    const C = TRAY_CONFIG, IMG = TRAY_IMG, MT = TRAY_META, PX = TRAY_PIX, AS = (C.ANIMATION_SPEED || 1) * (C.GAME_SPEED || 1);
    const W = 852, H = 548, FNT = "'Galmuri Display','Malgun Gothic',sans-serif";
    const bagPick = (k, keys) => { if (!TRAY_BAG[k].length) { TRAY_BAG[k] = shuffle(keys.slice()); if (TRAY_BAG[k][0] === TRAY_LAST[k]) TRAY_BAG[k].push(TRAY_BAG[k].shift()); } return TRAY_LAST[k] = TRAY_BAG[k].shift(); };
    const hallId = C.BACKGROUND_VARIANTS > 1 ? bagPick('hall', Object.keys(TRAY_HALLS)) : 'dusk', HALL = TRAY_HALLS[hallId];
    const trayId = C.TRAY_VARIANTS > 1 ? bagPick('tray', Object.keys(TRAY_TRAYS)) : 'T01';
    const nCups = c.relax ? C.RELAXED_CUP_COUNT : C.NORMAL_CUP_COUNT, cups = C.CUP_VARIANTS > 1 ? trayPickCups(Math.random, nCups, TRAY_BAG.cup) : Array(nCups).fill('C02');
    const PR = trayParams(c.relax, TRAY_FAILS), P = PR.P, TRAVEL = PR.travel;
    const S = trayNewState(P, Math.random);
    root.classList.add('ty-root');
    const cv = h('canvas', { class: 'ty-cv', width: W * 2, height: H * 2 }), g = cv.getContext('2d'); root.append(cv);

    /* ---------- 그림: 이번 판 것만 불러오고, 다 될 때까지 시계 정지(4초 넘으면 그냥 시작) ---------- */
    const load = src => new Promise(res => { const i = new Image(); i.onload = () => (i.decode ? i.decode().catch(() => {}) : Promise.resolve()).then(() => res(i)); i.onerror = () => res(null); i.src = src; });
    const IM = { cup: {} }; c.pause(true);
    const needs = [load(IMG.hall[hallId]).then(i => IM.hall = i), load(IMG.door[hallId + '_closed']).then(i => IM.doorC = i), load(IMG.door[hallId + '_open']).then(i => IM.doorO = i),
      load(IMG.city[HALL.city]).then(i => IM.city = i), load(IMG.sign).then(i => IM.sign = i), load(IMG.tray[trayId]).then(i => IM.tray = i), load(IMG.tray.coaster).then(i => IM.coaster = i)];
    [...new Set(cups)].forEach(id => needs.push(load(IMG.cup[id]).then(i => IM.cup[id] = i)));

    /* ---------- 김사원 도트(공식 시트의 측면·정면 얼굴을 그대로 · 다리만 걷기 동작으로 바꿈) ---------- */
    const PAL = Object.assign({}, PX.pal, { B: '#9fc4e8' }), DOTS = 6;
    const sprite = (rows, sc) => { const cw = Math.max(...rows.map(r => r.length)), q = document.createElement('canvas'); q.width = cw * sc; q.height = rows.length * sc; const x = q.getContext('2d');
      rows.forEach((r, y) => [...r].forEach((ch, i) => { if (ch === '.' || !PAL[ch]) return; x.fillStyle = PAL[ch]; x.fillRect(i * sc, y * sc, sc, sc); })); return q; };
    const TOP = PX.side.slice(0, 19).map((r, y) => y === 16 || y === 17 ? r.replace('S', 'y') : r);   // 늘어뜨린 손 자리는 소매색(팔은 앞으로 뻗어 쟁반을 듦)
    const LEG = {
      A: ['.....KpPPPPK....', '....KppKKPPK....', '...KppK..KPPK...', '..KppK....KPPK..', '.KKKK.....KKKKK.'],
      B: ['.....KpPPPPK....', '.....KpKPPK.....', '....KppKKPPK....', '....KppK.KPPK...', '...KKKK..KKKKK..'],
      C: ['.....KpPPPPK....', '.....KpPPPK.....', '.....KpPPPK.....', '.....KpKPPK.....', '.....KKKKKKK....'],
      D: ['.....KPPPpK.....', '.....KPPKpK.....', '....KPPKKppK....', '....KPPK.KppK...', '...KKKK..KKKKK..'],
      E: ['.....KPPPpK.....', '....KPPKKppK....', '...KPPK..KppK...', '..KPPK....KppK..', '.KKKK.....KKKKK.']
    };
    const WALK = ['A', 'B', 'C', 'D', 'E', 'D', 'C', 'B'].map(k => sprite(TOP.concat(LEG[k]), DOTS)), STAND = sprite(TOP.concat(LEG.C), DOTS);
    const FACE = {}; Object.keys(PX.faces).forEach(k => { FACE[k] = sprite(PX.head.concat(PX.faces[k], PX.neck), 5); });
    const FACE_BLINK = sprite(PX.head.concat(['..KSSSSSSSSSSK..', '..KSssSSSSssSK..'], PX.faces['기본'].slice(2), PX.neck), 5);

    /* ---------- 소리(전용 합성 15종 · 공통 음소거 따름 · 같은 소리 연타 제한) ---------- */
    const last = {}, gate = (k, ms) => { const n = performance.now(); if (last[k] && n - last[k] < ms) return false; last[k] = n; return true; };
    const noise = (sec, type, f, vol, qq = 1, when = 0) => { if (opt.muted || !actx) return; try {
      const n = Math.floor(actx.sampleRate * sec), b = actx.createBuffer(1, n, actx.sampleRate), dd = b.getChannelData(0);
      for (let i = 0; i < n; i++) dd[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 1.6);
      const s = actx.createBufferSource(), fl = actx.createBiquadFilter(), gn = actx.createGain(); s.buffer = b; fl.type = type; fl.frequency.value = f; fl.Q.value = qq; gn.gain.value = vol;
      s.connect(fl); fl.connect(gn); gn.connect(out()); s.start(actx.currentTime + when); } catch (e) {} };
    const loops = new Set(), hasMug = cups.some(id => TRAY_CUPS[id][1] === 'mug' || TRAY_CUPS[id][1] === 'tumbler');
    const SND = {
      step: k => { noise(.05, 'lowpass', k ? 520 : 440, .05, .9); tone(k ? 92 : 86, .04, 'sine', .035); },                          // 1 발걸음
      tray: () => { if (gate('tray', 140)) { noise(.06, 'bandpass', 1500, .05, 2); tone(640, .05, 'triangle', .02); } },           // 2 쟁반 덜그럭
      paper: () => { if (gate('cupP', 160)) noise(.03, 'bandpass', 2400, .04, 3); },                                               // 3 종이컵 닿음
      mug: () => { if (gate('cupM', 160)) { tone(2300, .04, 'triangle', .025); tone(3100, .03, 'triangle', .015, .02); } },       // 4 머그 딸깍
      slosh: () => { if (gate('slosh', 500)) noise(.22, 'bandpass', 700, .05, 1.4); },                                             // 5 액체 출렁
      button: () => { if (gate('btn', 70)) tone(900, .025, 'triangle', .025); },                                                   // 6 버튼
      recover: () => { if (gate('rec', 900)) { tone(784, .07, 'triangle', .03); tone(1046, .09, 'triangle', .03, .06); } },        // 7 회복
      warn: () => { if (gate('warn', 1400)) { tone(523, .09, 'square', .03); tone(440, .12, 'square', .03, .1); } },              // 8 위험 경고(1.4초에 한 번까지)
      tense: () => { if (gate('tense', 450)) tone(98, .3, 'sawtooth', .025); },                                                    // 9 긴장
      drop: () => { noise(.35, 'highpass', 1800, .06); tone(520, .3, 'sine', .03); },                                              // 10 컵 낙하
      spill: () => { noise(.5, 'lowpass', 900, .16, .8, .18); noise(.25, 'bandpass', 2600, .06, 1.2, .24); [0, .07, .15].forEach(w => noise(.05, 'bandpass', 1800, .06, 3, .2 + w)); }, // 11 쏟아짐
      door: () => { noise(.3, 'bandpass', 380, .08, 1.2); tone(150, .2, 'sine', .04); tone(1700, .05, 'triangle', .02, .02); },    // 12 문 열림
      putdown: () => { noise(.06, 'lowpass', 900, .1, .9); tone(330, .05, 'sine', .04); },                                         // 13 쟁반 내려놓기
      done: () => { [659, 784, 988, 1319].forEach((f, i) => tone(f, .14, 'triangle', .05, i * .09)); }                            // 14 완료
    };
    let amb = null;   // 15 복도 환경음(공조기 웅웅) — 업무가 끝나면 멈춤
    if (!opt.muted && actx) try {
      const o = actx.createOscillator(), gn = actx.createGain(), fl = actx.createBiquadFilter(); o.type = 'sawtooth'; o.frequency.value = 58; fl.type = 'lowpass'; fl.frequency.value = 150; gn.gain.value = 0;
      o.connect(fl); fl.connect(gn); gn.connect(out()); o.start(); amb = { o, gn }; loops.add(amb); gn.gain.setTargetAtTime(.008, actx.currentTime, .6);
    } catch (e) {}
    const stopAmb = () => { if (!amb) return; try { amb.gn.gain.setTargetAtTime(0, actx.currentTime, .08); const a = amb; setTimeout(() => { try { a.o.stop(); } catch (e) {} loops.delete(a); }, 400); } catch (e) { loops.delete(amb); } amb = null; };
    c.cleanup(() => { for (const a of loops) try { a.o.stop(); } catch (e) {} loops.clear(); });

    /* ---------- 배치 ---------- */
    const FEET = 478, CX = 290, PIV0 = [372, 424], VIS = .42;          // 김사원 발 · 쟁반 회전 중심 · 화면 기울기 배율(물리 1 rad → 화면 .42 rad)
    const K = .34, TK = .26, AR = MT.art_scale;                                     // 렌더 px → 화면 px(1 cm = 3.4 px) · 그림 축소 배율
    const DIST = 1300, TO = DIST + 505 - 426 - 852 * 2, DOOR_TILE = 2;    // 걸어갈 거리 · 타일 시작 · 문 타일(도착하면 쟁반 앞이 문틀에 닿음)
    const SIGN_X = 1610, SIGN_Y = 455;
    const GX0 = 182, GX1 = 670, GY = 16, GH = 26, GC = (GX0 + GX1) / 2, GHW = (GX1 - GX0) / 2;
    const BTN = { L: [14, 436, 150, 100], R: [688, 436, 150, 100] };
    const TM = MT.tray[trayId], CM = MT.tray.coaster;
    const layers = cups.map(id => ({ id, m: MT.cup[id], kind: TRAY_CUPS[id][1], hot: TRAY_CUPS[id][2] }));

    /* ---------- 상태 ---------- */
    let started = false, done = null, t = 0, prog = 0, walkT = 0, frameI = 0, lastStepI = -1, endT = 0, arriveT = 0;
    let state = 'IDLE', expr = 'calm', exprT = 0, blinkAt = 2.2, hint = 0, hintT = 0, prevZone = 'safe', recT = -9, lastGusts = 0, jig = 0, jigV = 0, sway = 0, swayV = 0;
    let parts = [], falling = null, banner = null, doorMix = 0, testHold = false;
    const key = { L: false, R: false }, ptrs = new Map(); let lastInput = 0;
    const resetInput = () => { key.L = key.R = false; ptrs.clear(); };
    const inputNow = () => { let l = key.L, r = key.R; for (const v of ptrs.values()) { if (v.s === 'L') l = true; else r = true; } return (r ? 1 : 0) - (l ? 1 : 0); };   // 동시 = 중립 · 두 입력이 겹쳐도 2배가 되지 않음

    /* ---------- 입력: ←→ · A D · 화면 좌우 대형 버튼 · 화면 왼쪽/오른쪽 절반 누르기 ---------- */
    const lxy = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * W, (e.clientY - r.top) / r.height * H]; };
    const inR = (b, x, y) => x >= b[0] && x <= b[0] + b[2] && y >= b[1] && y <= b[1] + b[3];
    const sideAt = (x, y) => inR(BTN.L, x, y) ? 'L' : inR(BTN.R, x, y) ? 'R' : x < W / 2 ? 'L' : 'R';
    c.on(window, 'keydown', e => { const k = e.code; if (k === 'ArrowLeft' || k === 'KeyA') { e.preventDefault(); if (!e.repeat && !key.L) SND.button(); key.L = true; } else if (k === 'ArrowRight' || k === 'KeyD') { e.preventDefault(); if (!e.repeat && !key.R) SND.button(); key.R = true; } });
    c.on(window, 'keyup', e => { const k = e.code; if (k === 'ArrowLeft' || k === 'KeyA') key.L = false; else if (k === 'ArrowRight' || k === 'KeyD') key.R = false; });
    c.on(window, 'blur', resetInput); c.on(document, 'visibilitychange', () => { if (document.hidden) resetInput(); });
    c.on(cv, 'pointerdown', e => { e.preventDefault(); if (!started || done || c.over) return; const p = lxy(e), s = sideAt(p[0], p[1]); ptrs.set(e.pointerId, { s, btn: inR(BTN[s], p[0], p[1]) }); SND.button(); });
    c.on(cv, 'pointermove', e => { const q = ptrs.get(e.pointerId); if (!q || !q.btn) return; const p = lxy(e); if (!inR(BTN[q.s], p[0] , p[1])) ptrs.delete(e.pointerId); });   // 버튼 밖으로 나가면 해제
    const up = e => ptrs.delete(e.pointerId);
    c.on(window, 'pointerup', up); c.on(window, 'pointercancel', up); c.on(cv, 'pointerleave', up); c.on(cv, 'contextmenu', e => e.preventDefault());
    c.cleanup(resetInput);

    /* ---------- 그리기 도우미 ---------- */
    const txt = (s, x, y, size, col, al = 'center', stroke, sw = 3, wt = '') => { g.font = `${wt}${size}px ${FNT}`; g.textAlign = al; g.textBaseline = 'middle';
      if (stroke) { g.lineJoin = 'round'; g.lineWidth = sw; g.strokeStyle = stroke; g.strokeText(s, x, y); } g.fillStyle = col; g.fillText(s, x, y); };
    const rr = (x, y, w, hh, r) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + hh, r); g.arcTo(x + w, y + hh, x, y + hh, r); g.arcTo(x, y + hh, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); };
    const rot = (p, o, a) => { const cs = Math.cos(a), sn = Math.sin(a), dx = p[0] - o[0], dy = p[1] - o[1]; return [o[0] + dx * cs - dy * sn, o[1] + dx * sn + dy * cs]; };
    const scroll = () => prog * DIST;

    /* 배경: 창밖 도시(0.3배로 느리게) → 복도 타일(이음매 없는 852 px 주기) → 회의실 문 → 입간판 */
    const drawBack = () => {
      const sx = scroll();
      g.fillStyle = '#1d1a24'; g.fillRect(0, 0, W, H);
      if (IM.city) { const ch = 270, cw = IM.city.width * ch / IM.city.height, off = (sx * (C.ENABLE_PARALLAX ? .3 : 1)) % (cw * 2);
        for (let k = -1; k < W / cw + 2; k++) { const x = k * cw - off; if (x > W || x + cw < 0) continue;
          if (k & 1) { g.save(); g.translate(x + cw, 140); g.scale(-1, 1); g.drawImage(IM.city, 0, 0, cw, ch); g.restore(); } else g.drawImage(IM.city, x, 140, cw, ch); } }   // 홀짝 뒤집어 이음매 없음
      if (IM.hall) { const k0 = Math.floor((sx - TO) / 852) - 1; for (let k = k0; k <= k0 + 2; k++) { const x = TO + k * 852 - sx; if (x > W || x + 852 < 0) continue; g.drawImage(IM.hall, Math.round(x * 2) / 2, 0, 852.5, H); } }
      else { g.fillStyle = '#ecdcc6'; g.fillRect(0, 60, W, 380); g.fillStyle = '#7a5236'; g.fillRect(0, 438, W, 110); }
      const dm = MT.door[hallId + '_closed'], dx = TO + DOOR_TILE * 852 + dm.x0px - sx, dw = dm.x1px - dm.x0px;
      if (dx < W && dx + dw > 0) { if (IM.doorC && doorMix < 1) g.drawImage(IM.doorC, dx, 0, dw, H); if (IM.doorO && doorMix > 0) { g.globalAlpha = doorMix; g.drawImage(IM.doorO, dx, 0, dw, H); g.globalAlpha = 1; } }
      if (IM.sign) { const sm = MT.sign, s = .5, x = SIGN_X - sx - sm.foot[0] * s, y = SIGN_Y - sm.foot[1] * s; if (x < W && x + sm.res[0] * s > 0) {
        g.fillStyle = 'rgba(20,14,10,.22)'; g.beginPath(); g.ellipse(SIGN_X - sx, SIGN_Y + 2, 46, 5, 0, 0, Math.PI * 2); g.fill(); g.drawImage(IM.sign, x, y, sm.res[0] * s, sm.res[1] * s); } }
    };

    /* 컵 탑(쟁반 위 · 위로 갈수록 조금 더 흔들림 · 판정과 무관) */
    const cupH = L => (L.m.base[1] - L.m.top[1]) * K, coastH = (CM.base[1] - CM.center[1]) * K;
    const drawCup = (L, x, y) => { const im = IM.cup[L.id]; if (!im) { g.fillStyle = '#f2bb66'; g.fillRect(x - 12, y - cupH(L), 24, cupH(L)); return; } g.drawImage(im, x - L.m.base[0] * K, y - L.m.base[1] * K, im.width / AR * K, im.height / AR * K); };
    const drawCoaster = (x, y) => { if (IM.coaster) g.drawImage(IM.coaster, x - CM.base[0] * K, y - CM.base[1] * K, IM.coaster.width / AR * K, IM.coaster.height / AR * K); };
    const joint = i => { if (!C.ENABLE_CUP_SWAY) return 0; const f = (i + 1) / layers.length; return S.a * VIS * .07 * f + sway * .05 * f + jig * .045 * f + Math.sin(t * 4.7 + i * 1.9) * .006 * f; };
    let topPos = null, topRim = null;
    const drawStack = (pv, ang) => {
      g.save(); g.translate(pv[0], pv[1]); g.rotate(ang);
      if (IM.tray) g.drawImage(IM.tray, -TM.center[0] * TK, -TM.center[1] * TK, IM.tray.width / AR * TK, IM.tray.height / AR * TK); else { g.fillStyle = '#8a5634'; g.fillRect(-52, -2, 104, 6); }
      let y = 0; layers.forEach((L, i) => {
        if (falling && falling.cups[i].gone) return;
        if (i > 0) { drawCoaster(0, y); y -= coastH; }
        g.rotate(joint(i));
        if (falling && falling.cups[i].off) { y -= cupH(L); return; }
        drawCup(L, 0, y);
        if (C.ENABLE_LIQUID_MOVEMENT && (L.kind === 'paper' || L.kind === 'mug') && i === layers.length - 1) {   // 맨 위 잔의 커피 표면(출렁임)
          const rw = (L.m.rimR[0] - L.m.rimL[0]) * K * .42, ty = y - cupH(L) + 2, tilt = -(S.a * VIS + jig * .1) * .9;
          g.save(); g.translate(0, ty); g.rotate(tilt); g.fillStyle = '#4a2a16'; g.beginPath(); g.ellipse(0, 0, rw, 2.4, 0, 0, Math.PI * 2); g.fill(); g.fillStyle = 'rgba(255,240,220,.35)'; g.fillRect(-rw * .5, -1, rw * .4, 1); g.restore(); }
        if (L.kind === 'iced') { g.fillStyle = 'rgba(255,255,255,.75)'; [[-8, -14], [6, -24], [-3, -33]].forEach(([dx, dy]) => g.fillRect(dx, y + dy, 1.5, 2.5)); }   // 물방울
        y -= cupH(L);
      });
      const m = g.getTransform(); topPos = [(m.c * y + m.e) / 2, (m.d * y + m.f) / 2]; g.restore();   // 맨 위 잔 윗면(김 · 방울 위치)
      const Ltop = layers[layers.length - 1]; topRim = (Ltop.m.rimR[0] - Ltop.m.rimL[0]) * K / 2;
    };

    /* 김사원(걷기 · 기울기 반대로 몸 쏠림 · 팔은 쟁반 아래를 받침) */
    const drawKim = (pv, ang, bob, lean) => {
      const sp = done || !started ? STAND : WALK[frameI], x0 = CX - 8 * DOTS, y0 = FEET - 24 * DOTS + bob;
      g.fillStyle = 'rgba(20,14,10,.28)'; g.beginPath(); g.ellipse(CX + 4, FEET + 2, 46, 7, 0, 0, Math.PI * 2); g.fill();
      g.save(); g.translate(CX, FEET); g.rotate(lean); g.translate(-CX, -FEET);
      const ft = [CX, FEET], sh = [CX + 4, y0 + 13 * DOTS + 4], hand = rot(rot([pv[0] - 30, pv[1] + 7], pv, ang), ft, -lean), hand2 = rot(rot([pv[0] - 12, pv[1] + 7], pv, ang), ft, -lean);   // 몸이 쏠려도 손은 쟁반에
      const arm = (s, hd, col) => { const el = [s[0] + 6, Math.max(s[1] + 18, hd[1] + 4)]; g.lineCap = 'round'; g.lineJoin = 'round';
        g.strokeStyle = PAL.K; g.lineWidth = 12; g.beginPath(); g.moveTo(s[0], s[1]); g.lineTo(el[0], el[1]); g.lineTo(hd[0], hd[1]); g.stroke();
        g.strokeStyle = col; g.lineWidth = 7; g.beginPath(); g.moveTo(s[0], s[1]); g.lineTo(el[0], el[1]); g.lineTo(hd[0] - 4, hd[1]); g.stroke();
        g.fillStyle = PAL.K; g.fillRect(hd[0] - 6, hd[1] - 5, 12, 10); g.fillStyle = PAL.S; g.fillRect(hd[0] - 4, hd[1] - 3, 8, 6); };
      g.imageSmoothingEnabled = false; g.drawImage(sp, x0, y0); g.imageSmoothingEnabled = true;
      arm([sh[0] - 6, sh[1]], hand2, PX.pal.y);   // 뒤쪽 팔
      g.restore(); return { hand, sh, lean };
    };
    const drawNearArm = k => { g.save(); g.translate(CX, FEET); g.rotate(k.lean); g.translate(-CX, -FEET);
      const s = k.sh, hd = k.hand, el = [s[0] + 8, Math.max(s[1] + 20, hd[1] + 6)]; g.lineCap = 'round'; g.lineJoin = 'round';
      g.strokeStyle = PAL.K; g.lineWidth = 13; g.beginPath(); g.moveTo(s[0], s[1]); g.lineTo(el[0], el[1]); g.lineTo(hd[0], hd[1]); g.stroke();
      g.strokeStyle = PX.pal.Y; g.lineWidth = 8; g.beginPath(); g.moveTo(s[0], s[1]); g.lineTo(el[0], el[1]); g.lineTo(hd[0] - 5, hd[1]); g.stroke();
      g.fillStyle = PAL.K; g.fillRect(hd[0] - 7, hd[1] - 6, 14, 12); g.fillStyle = PAL.S; g.fillRect(hd[0] - 5, hd[1] - 4, 10, 8); g.restore(); };

    /* 위쪽 HUD: 표정 카드 · 균형 게이지 · 진행 줄 · 컵 카드 */
    const zoneCol = { safe: '#3fa66a', caution: '#e8c23a', warning: '#e8873a', danger: '#d8443a' };
    const drawHud = () => {
      // 표정 카드
      g.fillStyle = 'rgba(20,16,26,.82)'; rr(10, 8, 160, 116, 10); g.fill(); g.strokeStyle = 'rgba(255,255,255,.18)'; g.lineWidth = 1.5; g.stroke();
      const E = TRAY_EXPR[expr], fim = expr === 'blink' ? FACE_BLINK : FACE[E[1]];
      g.fillStyle = '#f6efe2'; rr(18, 16, 88, 70, 6); g.fill(); g.imageSmoothingEnabled = false; if (fim) g.drawImage(fim, 22, 22, 80, 60); g.imageSmoothingEnabled = true;
      if (E[2] === 'sweat') { g.fillStyle = PAL.B; g.fillRect(92, 34 + (t * 30 % 10), 5, 7); g.fillRect(93, 32 + (t * 30 % 10), 3, 2); }
      if (E[2] === 'spark') { g.fillStyle = '#f6c33a'; const s = 3 + Math.sin(t * 9) * 1.5; g.fillRect(90 - s, 26, s * 2 + 1, 2); g.fillRect(90, 26 - s, 2, s * 2 + 1); }
      if (E[2] === 'relief') { g.fillStyle = 'rgba(255,255,255,.8)'; g.beginPath(); g.arc(96 + (t * 8 % 6), 62, 3, 0, Math.PI * 2); g.fill(); }
      txt('김사원', 140, 30, 14, '#fffdf8', 'center', null, 0, 'bold '); txt(E[0], 140, 52, 12, '#f6c33a', 'center');
      txt(TRAY_STATES[state][0], 89, 104, 12, '#fffdf8', 'center');
      // 균형 게이지(가운데 = 수평 · 흰 표시 = 지금 기울기)
      g.fillStyle = 'rgba(20,16,26,.82)'; rr(GX0 - 8, 6, GX1 - GX0 + 16, 80, 10); g.fill();
      const zx = a => GC + Math.max(-1, Math.min(1, a / P.failAngle)) * GHW;
      const zs = [[P.dangerAngle, P.failAngle, 'danger'], [P.warningAngle, P.dangerAngle, 'warning'], [P.safeAngle, P.warningAngle, 'caution']];
      g.fillStyle = zoneCol.danger; rr(GX0, GY, GX1 - GX0, GH, 6); g.fill();
      zs.forEach(([a0, a1, z]) => { g.fillStyle = zoneCol[z]; g.fillRect(zx(-a1), GY, zx(a1) - zx(-a1), GH); });
      g.fillStyle = zoneCol.safe; g.fillRect(zx(-P.safeAngle), GY, zx(P.safeAngle) - zx(-P.safeAngle), GH);
      g.fillStyle = 'rgba(255,255,255,.28)'; g.fillRect(GX0 + 4, GY + 3, GX1 - GX0 - 8, 5); g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(GC - 1, GY, 2, GH);
      if (S.danger > 0 && !done) { const f = Math.min(1, S.danger / P.failGraceTime), side = S.a < 0 ? -1 : 1; g.fillStyle = '#fff'; g.globalAlpha = .9;   // 실패 유예 진행
        const x0 = side < 0 ? GX0 : GX1 - 60 * f; g.fillRect(x0, GY + GH + 3, 60 * f, 4); g.globalAlpha = 1; }
      const mx = zx(S.a); g.fillStyle = '#241C1A'; g.fillRect(mx - 4, GY - 5, 8, GH + 10); g.fillStyle = '#fffdf8'; g.fillRect(mx - 2, GY - 3, 4, GH + 6);
      g.beginPath(); g.moveTo(mx - 7, GY - 8); g.lineTo(mx + 7, GY - 8); g.lineTo(mx, GY - 1); g.closePath(); g.fillStyle = '#fffdf8'; g.fill(); g.strokeStyle = '#241C1A'; g.lineWidth = 1.5; g.stroke();
      txt('◀ 왼쪽', GX0 + 4, GY + GH + 16, 11, 'rgba(255,253,248,.75)', 'left'); txt('오른쪽 ▶', GX1 - 4, GY + GH + 16, 11, 'rgba(255,253,248,.75)', 'right');
      // 진행 줄(문까지)
      const px0 = GX0 + 80, px1 = GX1 - 96, py = GY + GH + 16; g.fillStyle = 'rgba(255,255,255,.2)'; rr(px0, py - 3, px1 - px0, 6, 3); g.fill();
      g.fillStyle = '#f6c33a'; rr(px0, py - 3, (px1 - px0) * prog, 6, 3); g.fill(); g.fillStyle = '#fffdf8'; g.beginPath(); g.arc(px0 + (px1 - px0) * prog, py, 5, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#9a6a42'; g.fillRect(px1 + 6, py - 8, 10, 16); g.fillStyle = '#c9a24a'; g.fillRect(px1 + 13, py, 2, 2);

      // 오른쪽 카드: 컵 · 쟁반 · 복도
      g.fillStyle = 'rgba(20,16,26,.82)'; rr(682, 8, 160, 116, 10); g.fill(); g.strokeStyle = 'rgba(255,255,255,.18)'; g.lineWidth = 1.5; g.stroke();
      txt(`커피 ${layers.length}잔`, 762, 28, 15, '#fffdf8', 'center', null, 0, 'bold ');
      const ic = Math.min(26, 140 / layers.length); layers.forEach((L, i) => { const im = IM.cup[L.id], x = 762 + (i - (layers.length - 1) / 2) * ic; if (!im) return; const s = 26 / (L.m.base[1] - L.m.top[1] + 8);
        g.drawImage(im, x - L.m.base[0] * s, 74 - L.m.base[1] * s, im.width / AR * s, im.height / AR * s); });
      txt(TRAY_TRAYS[trayId], 762, 92, 11, '#f6c33a'); txt(HALL.name, 762, 110, 11, 'rgba(255,253,248,.7)');
      const sec = Math.max(0, (c.limit - c.elapsed()) / 1000); txt(`회의실까지 ${Math.round(prog * 100)}%   ·   남은 시간 ${sec.toFixed(1)}초`, GC, GY + GH + 34, 11, 'rgba(255,253,248,.8)');
    };
    /* 아래: 좌우 대형 버튼 · 방향 안내 */
    const drawButtons = () => {
      const inp = done ? 0 : inputNow();
      [['L', '◀', '왼쪽', 'A / ←'], ['R', '▶', '오른쪽', 'D / →']].forEach(([s, ar, lb, kk]) => {
        const b = BTN[s], on = (s === 'L' && inp < 0) || (s === 'R' && inp > 0) || (s === 'L' && key.L) || (s === 'R' && key.R), hl = C.ENABLE_DIRECTION_HINT && hint === (s === 'L' ? -1 : 1) && !done;
        const pulse = hl ? .5 + .5 * Math.sin(t * 10) : 0, dy = on ? 3 : 0;
        if (hl) { g.fillStyle = `rgba(246,195,58,${(.35 + pulse * .35).toFixed(3)})`; rr(b[0] - 6, b[1] - 6, b[2] + 12, b[3] + 12, 20); g.fill(); }
        g.fillStyle = 'rgba(0,0,0,.35)'; rr(b[0], b[1] + 5, b[2], b[3], 16); g.fill();
        g.fillStyle = on ? '#f6c33a' : hl ? '#fff3c8' : 'rgba(255,253,248,.92)'; rr(b[0], b[1] + dy, b[2], b[3] - 2, 16); g.fill(); g.strokeStyle = '#241C1A'; g.lineWidth = 2.5; g.stroke();
        txt(ar, b[0] + b[2] / 2, b[1] + 36 + dy, 34, '#241C1A'); txt(lb, b[0] + b[2] / 2, b[1] + 70 + dy, 14, '#241C1A', 'center', null, 0, 'bold '); txt(kk, b[0] + b[2] / 2, b[1] + 87 + dy, 10, 'rgba(36,28,26,.6)');
      });
      if (hint && !done) { const s = hint < 0 ? TRAY_TEXT.hintL : TRAY_TEXT.hintR, al = Math.min(1, (t - hintT) * 6);
        g.globalAlpha = al; g.fillStyle = 'rgba(20,16,26,.82)'; rr(W / 2 - 150, 500, 300, 36, 18); g.fill(); txt(s, W / 2, 518, 16, hint < 0 ? '#9fdcff' : '#ffd27a', 'center', null, 0, 'bold '); g.globalAlpha = 1; }
      else if (!done && started && t < 2.2) { g.globalAlpha = Math.min(1, (2.2 - t) * 2); g.fillStyle = 'rgba(20,16,26,.82)'; rr(W / 2 - 150, 500, 300, 36, 18); g.fill(); txt(TRAY_TEXT.start, W / 2, 518, 16, '#fffdf8', 'center', null, 0, 'bold '); g.globalAlpha = 1; }
      if (PR.level && !done && t < 3) { txt(TRAY_TEXT.assist[PR.level], W / 2, 486, 13, '#fffdf8', 'center', 'rgba(20,16,26,.9)', 4); }
    };

    /* ---------- 입자: 김 · 방울 · 튄 커피 ---------- */
    const puff = (x, y) => parts.push({ k: 'steam', x, y, vx: rand(-8, 4) - 14, vy: rand(-26, -16), r: rand(3, 5), life: 0, max: rand(1.1, 1.6) });
    const drop = (x, y, vx, vy, col = '#5a3418') => parts.push({ k: 'drop', x, y, vx, vy, r: rand(1.8, 3.2), life: 0, max: 2, col });
    const updParts = dt => { parts = parts.filter(p => { p.life += dt; if (p.k === 'steam') { p.x += p.vx * dt; p.y += p.vy * dt; p.r += dt * 6; return p.life < p.max; }
        if (p.k === 'splat') return p.life < p.max;
        p.vy += 900 * dt; p.x += p.vx * dt; p.y += p.vy * dt; if (p.y > FEET + 6) { parts.push({ k: 'splat', x: p.x, y: FEET + 8 + rand(-3, 6), r: rand(4, 10), life: 0, max: 9, col: p.col }); return false; } return p.life < p.max; }); };
    const drawParts = () => parts.forEach(p => { if (p.k === 'steam') { g.fillStyle = `rgba(255,255,255,${(.32 * (1 - p.life / p.max)).toFixed(3)})`; g.beginPath(); g.arc(p.x, p.y, p.r, 0, Math.PI * 2); g.fill(); }
      else if (p.k === 'splat') { g.fillStyle = 'rgba(90,52,24,.75)'; g.beginPath(); g.ellipse(p.x, p.y, p.r * 1.6, p.r * .45, 0, 0, Math.PI * 2); g.fill(); }
      else { g.fillStyle = p.col; g.beginPath(); g.arc(p.x, p.y, p.r, 0, Math.PI * 2); g.fill(); } });

    /* ---------- 상태 · 표정 ---------- */
    const setState = s => { state = s; let e = TRAY_STATES[s][1];
      if (s === 'UNSTABLE' && S.danger === 0 && t - recT > 1.2 && Math.abs(S.w) > .6) e = 'sweat';
      if (C.ENABLE_CHARACTER_EXPRESSIONS && e !== expr && (t - exprT >= TRAY_EXPR_HOLD || s === 'NEAR_FALL' || s === 'FAILURE' || s === 'SUCCESS' || s === 'ARRIVED')) { expr = e; exprT = t; }
      if (expr === 'calm' && t > blinkAt) { expr = 'blink'; exprT = t; blinkAt = t + rand(2.4, 4); } else if (expr === 'blink' && t - exprT > .14) { expr = 'calm'; exprT = t - TRAY_EXPR_HOLD; } };
    const pickState = inp => {
      const z = trayZone(P, S.a);
      if (z === 'danger' || z === 'fail') return 'NEAR_FALL';
      if (z === 'warning') return 'UNSTABLE';
      if (t - recT < .7) return 'RECOVERING';
      if (inp) return inp < 0 ? 'BALANCE_LEFT' : 'BALANCE_RIGHT';
      if (z === 'caution') return S.a < 0 ? 'LEAN_LEFT' : 'LEAN_RIGHT';
      return Math.abs(S.w) < .12 ? 'WALK_STABLE' : 'WALK_NORMAL';
    };

    /* ---------- 끝: 도착(그 순간 확정) · 무너짐(그 순간 확정, 짧은 연출 뒤 결과 화면) ---------- */
    const win = () => { if (done) return; done = 'win'; endT = t; arriveT = t; c.pause(true); resetInput(); hint = 0; stopAmb(); TRAY_FAILS = 0;
      setState('ARRIVED'); SND.putdown(); c.after(180, () => { SND.door(); }); c.after(420, () => { setState('SUCCESS'); SND.done(); banner = { s: TRAY_TEXT.win, t, ok: true }; });
      c.after(1150, () => { if (!c.over) c.win(); }); };
    const fail = () => { if (done) return; done = 'fail'; endT = t; c.pause(true); resetInput(); hint = 0; stopAmb(); TRAY_FAILS++;
      setState('FAILURE'); SND.drop(); SND.spill(); banner = { s: TRAY_TEXT.failBanner, t, ok: false };
      const dir = S.a < 0 ? -1 : 1, n = layers.length; falling = { dir, t: 0, cups: layers.map((L, i) => ({ off: false, gone: false, delay: (n - 1 - i) * .05, x: 0, y: 0, vx: dir * rand(110, 190) * (.6 + i / n), vy: rand(-140, -60), r: 0, vr: dir * rand(5, 9) })) };
      c.after(650, () => { if (!c.over) c.fail(TRAY_TEXT.fail); }); };

    /* ---------- 시작 ---------- */
    const go = () => { if (started || c.over) return; started = true; root.classList.add('ty-ready'); c.pause(false); };
    Promise.all(needs).then(go); const fb = setTimeout(go, 4000); c.cleanup(() => clearTimeout(fb));

    /* ---------- 매 프레임 ---------- */
    let fallPos = [];
    c.frame(dt0 => {
      const dt = Math.min(.1, dt0 / (c.speed || 1)) * AS;   // 공통 가속을 되돌려 1.0배 고정
      if (!started) return;
      t += dt;
      const inp = done || c.over ? 0 : inputNow(); if (inp !== lastInput && inp) SND.tray(); lastInput = inp;
      if (!done && !testHold) {
        trayAdvance(S, P, inp, dt, Math.random);
        prog = Math.min(1, prog + dt / TRAVEL);
        if (S.gusts !== lastGusts) { lastGusts = S.gusts; jigV += (S.lastGustDir || 1) * 7; SND.tray(); hasMug ? SND.mug() : SND.paper(); }
        const z = trayZone(P, S.a), order = ['safe', 'caution', 'warning', 'danger', 'fail'];
        if (order.indexOf(prevZone) >= 2 && order.indexOf(z) <= 1) { recT = t; SND.recover(); }
        if (z === 'warning' && prevZone !== 'warning' && order.indexOf(prevZone) < 2) { SND.warn(); SND.slosh(); }
        if ((z === 'danger' || z === 'fail')) SND.tense();
        prevZone = z;
        // 방향 안내(주의 구간부터 · 히스테리시스로 깜빡임 없음)
        const aa = Math.abs(S.a), on = P.safeAngle + .03, off = P.safeAngle - .05;
        if (!hint && aa >= on) { hint = S.a < 0 ? 1 : -1; hintT = t; } else if (hint && (aa < off || (hint === 1 && S.a > 0) || (hint === -1 && S.a < 0))) hint = 0;
        if (S.failed) fail(); else if (prog >= 1) win();
        if (!done) setState(pickState(inp));
        // 걷기 8프레임(발이 닿는 0·4프레임에 발소리)
        if (C.ENABLE_CHARACTER_WALKING) { walkT += dt; const fi = Math.floor(walkT * 11) % 8; if (fi !== frameI) { frameI = fi; if (fi === 0 || fi === 4) SND.step(fi === 4); } }
      } else setState(state);
      // 연출용 출렁임(스프링) — 판정과 무관
      jigV += (-jig * 60 - jigV * 7) * dt; jig += jigV * dt; swayV += ((S.w * 1.2) - sway) * 18 * dt - swayV * 6 * dt; sway += swayV * dt;
      if (done === 'win') doorMix = Math.min(1, (t - arriveT - .18) / .25);
      // 김 · 위험할 때 방울(연출만)
      const pvBob = done || !started ? 0 : Math.abs(Math.sin(walkT * 11 * Math.PI / 4)) * -2.5;
      const pv = [PIV0[0], PIV0[1] + pvBob], ang = Math.max(-.62, Math.min(.62, S.a * VIS + (falling ? falling.dir * Math.min(.22, falling.t * 1.2) : 0)));
      if (topPos && C.ENABLE_CUP_STEAM && !falling && layers[layers.length - 1].hot && Math.random() < dt * 7) puff(topPos[0] + rand(-4, 4), topPos[1] - 4);
      if (topPos && !done && C.ENABLE_LIQUID_MOVEMENT && Math.abs(S.a) >= P.warningAngle && Math.random() < dt * (Math.abs(S.a) >= P.dangerAngle ? 14 : 5)) { const sd = S.a < 0 ? -1 : 1; drop(topPos[0] + sd * topRim, topPos[1] + 2, sd * rand(20, 70), rand(-60, -10)); }
      updParts(dt);
      if (falling) { falling.t += dt; const n = layers.length;
        falling.cups.forEach((fc, i) => { if (fc.gone || falling.t < fc.delay) return; if (!fc.off) { fc.off = true; const p = fallPos[i] || [pv[0], pv[1] - 30 * (i + 1)]; fc.x = p[0]; fc.y = p[1]; fc.r = ang;
            for (let k = 0; k < 6; k++) drop(fc.x, fc.y - 10, falling.dir * rand(40, 180), rand(-220, -60)); }
          fc.vy += 1400 * dt; fc.x += fc.vx * dt; fc.y += fc.vy * dt; fc.r += fc.vr * dt; if (fc.y > FEET + 10) { fc.gone = true; for (let k = 0; k < 8; k++) drop(fc.x, FEET, rand(-160, 160), rand(-260, -80)); } }); }

      /* ---------- 그리기 ---------- */
      g.setTransform(2, 0, 0, 2, 0, 0); g.imageSmoothingQuality = 'high';
      drawBack();
      const lean = C.ENABLE_CHARACTER_LEANING ? -S.a * VIS * .22 + (inp && !done ? inp * .03 : 0) : 0;
      const kim = drawKim(pv, ang, pvBob, lean);
      drawStack(pv, ang); drawNearArm(kim);
      // 떨어지는 컵 위치 기록(무너짐 시작점) — 쌓인 순서대로 화면 좌표
      if (!falling) { fallPos = []; let y = 0; layers.forEach((L, i) => { if (i > 0) y -= coastH; const p = rot([pv[0], pv[1] + y - cupH(L) / 2], pv, ang); fallPos.push([p[0], p[1] + cupH(L) / 2]); y -= cupH(L); }); }
      if (falling) falling.cups.forEach((fc, i) => { if (!fc.off || fc.gone) return; g.save(); g.translate(fc.x, fc.y); g.rotate(fc.r); drawCup(layers[i], 0, 0); g.restore(); });
      drawParts();
      // 위험할 때 화면 가장자리 붉게
      const zz = trayZone(P, S.a); if (!done && (zz === 'danger' || zz === 'fail')) { const k = .18 + .12 * Math.sin(t * 14) + Math.min(1, S.danger / P.failGraceTime) * .25;
        const gr = g.createRadialGradient(W / 2, H / 2, 200, W / 2, H / 2, 560); gr.addColorStop(0, 'rgba(216,68,58,0)'); gr.addColorStop(1, `rgba(216,68,58,${k.toFixed(3)})`); g.fillStyle = gr; g.fillRect(0, 0, W, H); }
      drawHud(); drawButtons();
      if (banner) { const a = Math.min(1, (t - banner.t) * 5), y = 140 - (1 - a) * 16; g.globalAlpha = a;
        g.fillStyle = banner.ok ? 'rgba(30,60,40,.9)' : 'rgba(70,24,20,.9)'; rr(W / 2 - 190, y, 380, 78, 14); g.fill(); g.strokeStyle = banner.ok ? '#7fd49a' : '#f08a7a'; g.lineWidth = 2; g.stroke();
        txt(banner.s[0], W / 2, y + 28, 22, '#fffdf8', 'center', null, 0, 'bold '); txt(banner.s[1], W / 2, y + 56, 14, banner.ok ? '#c9f0d4' : '#ffd8d0'); g.globalAlpha = 1; }
    });

    if (window.__trayTest) window.__toegun.tray = {
      info: () => ({ started, done, a: +S.a.toFixed(4), w: +S.w.toFixed(4), danger: +S.danger.toFixed(3), failed: S.failed, prog: +prog.toFixed(4), t: +t.toFixed(2), zone: trayZone(P, S.a), state, expr, hint,
        input: inputNow(), keys: Object.assign({}, key), ptrs: ptrs.size, hall: hallId, tray: trayId, cups: cups.slice(), travel: TRAVEL, relax: c.relax, P: Object.assign({}, P), gusts: S.gusts, maxA: +S.maxA.toFixed(3),
        limit: c.limit, elapsed: c.elapsed(), cover: c.over, loops: loops.size, parts: parts.length, fails: TRAY_FAILS, level: PR.level, doorMix }),
      xy: (x, y) => { const r = cv.getBoundingClientRect(); return [r.left + x / W * r.width, r.top + y / H * r.height]; },
      btn: s => BTN[s].slice(),
      force: (a, w = 0) => { S.a = a; S.w = w; },
      setProg: p => { prog = p; }, hold: b => { testHold = !!b; }, fail: () => fail(), win: () => win()
    };
  } });