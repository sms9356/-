/* ==== 지력상사 재고 실사(cubes) v11.6 효과 보강 — 3D 상자 · 창고 5곳 · IV_DATA 판정은 그대로 · 위아래에 효과 캔버스 두 장 · 천장 재고 스캐너 · 옆에서 돕는 직원(사용자 전신 그림 그대로) · 칸막이 너머 지부장 ==== */
/* 규칙은 그대로: 20초 · 보기 4개 중 하나 · 틀리면 실패. 상자가 가려져 셀 수 없는 배치는 IV_DATA.visibility 가 걸러 냄(그대로)
   보통만 아주 조금: 앞쪽 업무에도 두 줄로 쌓인 더미가 35% 섞이고(전에는 0%), 중간 · 뒤쪽 업무의 3줄 더미가 10%p 늘어남. 완화는 전과 같음
   새로 보이는 것: 바닥 고리는 지금까지 살펴본 방향(한 바퀴 다 보면 금빛) · 시간이 다 되면 정답을 하나씩 세어 보여 준 뒤 실패
   고른 뒤에는 번호가 덜 겹치는 방향으로 팔레트를 살짝 돌려 놓고 셈. 세는 동안 상자 위 캔버스에는 아무것도 그리지 않음 */
const IV_BAG = { map: [], lastMap: -1 };
add({ id: 'cubes', name: '지력상사 재고 실사', cmd: '팔레트 위 상자가 모두 몇 개인지 맞혀라', hint: '드래그 · ←/→ 로 돌려 보기 · 공중에 뜬 상자는 없음 · 틀리면 실패', boss: '창고 택배가 몇 개지? 눈으로 세 보게.', time: 20, lv: 2, icon: '🧊',
  setup(root, c) {
    const T = window.THREE, D = IV_DATA, A = IV_ART, TS = window.__cubesTest || null;
    if (!T || !K3) return alt3(root, c, 'count');
    let GL; try { GL = new T.WebGLRenderer({ antialias: true, alpha: true }); } catch (e) { return alt3(root, c, 'count'); }
    if (!document.getElementById('iv-css')) document.head.append(h('style', { id: 'iv-css' }, CUBES_CSS));
    if (!document.getElementById('ivk-x-css')) document.head.append(h('style', { id: 'ivk-x-css' }, `
.iv-u,.iv-hd{position:absolute;left:0;top:0;width:852px;height:548px;pointer-events:none}
.iv .ivk{z-index:3;pointer-events:none}
.iv .ivk-vig{background:none}
.iv .ivk-vig:not(.hurry),.iv .ivk-flash:not(.ok):not(.bad){display:none}
.iv .ivk-flash.ok{background:radial-gradient(ellipse at 50% 55%,rgba(255,240,180,.46),rgba(255,226,140,.2) 60%,rgba(255,226,140,0))}
.iv .ivk-flash.bad{background:rgba(255,50,40,.3)}
.iv.ivk-x .iv-top{background:linear-gradient(#2d3a66,#161d38);border-bottom:2px solid #0b0f1e;box-shadow:inset 0 1px 0 rgba(255,255,255,.22),0 4px 10px rgba(0,0,0,.35)}
.iv.ivk-x .iv-tag{border-radius:7px;font-size:12px;padding:4px 9px;background:linear-gradient(#ffe48a,#f2b52e);box-shadow:0 0 0 2px #1b1405}
.iv.ivk-x .iv-time{min-width:74px;font-size:17px}
.iv.ivk-x .iv-time.warn{color:#ff7a6a;animation:ivkBeat .5s ease-in-out infinite alternate}
@keyframes ivkBeat{from{transform:none}to{transform:scale(1.14)}}
.iv.ivk-x .iv-ctl{left:10px;right:10px;bottom:14px;width:auto;flex-wrap:nowrap;gap:5px;background:none;box-shadow:none;padding:0;pointer-events:none}
.iv.ivk-x .iv-ctl .iv-hint{order:3;flex:1;visibility:hidden}
.iv.ivk-x .iv-ctl button{order:1;pointer-events:auto;height:44px;padding:0 9px;font-size:13px;border-radius:12px;border:2.5px solid #1b140a;background:linear-gradient(#f4f8ff,#c2d0ea 70%,#a4b4d6);box-shadow:inset 0 2px 0 rgba(255,255,255,.95),0 4px 0 #0b0f1e}
.iv.ivk-x .iv-ctl button:nth-of-type(1),.iv.ivk-x .iv-ctl button:nth-of-type(3){width:88px;font-size:14px}
.iv.ivk-x .iv-ctl button:nth-of-type(3){order:2}
.iv.ivk-x .iv-ctl button:nth-of-type(2){order:4;width:100px}
.iv.ivk-x .iv-ctl button:nth-of-type(4){order:5;width:80px}
.iv.ivk-x .iv-ctl button:not([disabled]):hover{background:linear-gradient(#ffffff,#dbe7ff 70%,#bccdf2);transform:translateY(-2px)}
.iv.ivk-x .iv-ctl button:not([disabled]):active{transform:translateY(4px);box-shadow:inset 0 2px 0 rgba(255,255,255,.7),0 0 0 #0b0f1e}
.iv.ivk-x .iv-ctl button.off{background:linear-gradient(#ffe48a,#f2b52e)}
.iv.ivk-x .iv-rot{border-radius:9px;font-size:12px;padding:6px 10px;background:linear-gradient(rgba(38,46,78,.92),rgba(16,20,38,.94))}
.iv.ivk-x .iv-opt{min-width:102px;height:54px;border-radius:14px;border:3px solid #1b140a;font-size:28px;background:linear-gradient(#fffef8,#f2e3ba 70%,#e2cc94);box-shadow:inset 0 3px 0 rgba(255,255,255,.95),0 5px 0 #1b140a,0 9px 14px rgba(0,0,0,.35)}
.iv.ivk-x .iv-opt:not([disabled]):hover{transform:translateY(-4px);background:linear-gradient(#fffdf0,#ffe49a 70%,#f7c95a);box-shadow:inset 0 3px 0 #fff,0 9px 0 #1b140a,0 0 22px rgba(255,220,110,.75)}
.iv.ivk-x .iv-opt:not([disabled]):active{transform:translateY(5px);box-shadow:inset 0 2px 0 #fff,0 0 0 #1b140a}
.iv.ivk-x .iv-opt.sel{opacity:1;background:linear-gradient(#e6fbff,#8adcf4 70%,#55b8dc);box-shadow:inset 0 3px 0 #fff,0 5px 0 #1b140a,0 0 22px rgba(110,220,255,.8)}
.iv.ivk-x .iv-opt.ok{background:linear-gradient(#a4f5b0,#3fb45c 70%,#2c8a45);box-shadow:inset 0 3px 0 rgba(255,255,255,.7),0 5px 0 #1b140a,0 0 26px rgba(120,255,150,.85)}
.iv.ivk-x .iv-opt.ng{background:linear-gradient(#ffb0a4,#e0483c 70%,#ac2a22);box-shadow:inset 0 3px 0 rgba(255,255,255,.55),0 5px 0 #1b140a,0 0 24px rgba(255,90,70,.75)}
.iv.ivk-x .iv-opt.ans{outline:none;background:linear-gradient(#d8ffdc,#8ae49c 70%,#5cc274);animation:ivkAns .4s ease-in-out infinite alternate}
@keyframes ivkAns{from{box-shadow:inset 0 3px 0 #fff,0 5px 0 #1b140a,0 0 6px rgba(120,255,150,.4)}to{box-shadow:inset 0 3px 0 #fff,0 5px 0 #1b140a,0 0 28px rgba(120,255,150,1)}}
.iv.ivk-x .iv-opt i{border-radius:9px}
.iv.ivk-x .iv-num{border-radius:9px;width:28px;height:28px;margin:-14px 0 0 -14px;font-size:15px;line-height:22px;background:linear-gradient(#fff6c8,#ffc93c);box-shadow:0 3px 6px rgba(0,0,0,.5)}
.iv.ivk-x .iv-num.last{background:linear-gradient(#d8ffd8,#5fe07c)}
.iv.ivk-x .iv-num.miss{background:linear-gradient(#ffd0c8,#ff5a48);color:#fff;text-shadow:0 1px 0 #6a1008}
`));
    const SW = 852, SH = 548, low = !!(TS && TS.low);
    const mix = r => c.tier === 0 || !c.tier ? (r < .65 ? 'easy' : 'normal') : c.tier === 1 ? (r < .1 ? 'easy' : r < .65 ? 'normal' : 'hard') : (r < .3 ? 'normal' : 'hard');
    const dk = TS && TS.diff || (c.relax ? D.diffOf(c.tier, true, 0) : mix(Math.random()));
    const seed = TS && TS.seed != null ? TS.seed : (Math.random() * 4294967296) >>> 0;
    const tmi = TS && TS.map != null ? (typeof TS.map === 'number' ? TS.map : D.MAPS.findIndex(m => m.id === TS.map)) : -1;
    const mi = tmi >= 0 ? tmi : D.bagNext(IV_BAG.map, 5, IV_BAG.lastMap, Math.random); IV_BAG.lastMap = mi;
    let GN = null; for (let s = seed, i = 0; !GN && i < 20; i++, s++) GN = D.generate(s, dk, TS || null);
    if (TS && TS.angle != null) GN.rotation.angle0 = TS.angle; if (TS && TS.dir) GN.rotation.dir = TS.dir;
    const MAP = D.MAPS[mi], PAT = GN.pattern, N = GN.answer, [PW, PD] = PAT.palletSize;
    const el = (tag, cls, kids) => h(tag, { class: cls }, kids);
    const cov = { snd: {}, drag: 0, key: 0, btn: 0, touch: 0 };
    const st = { phase: 'intro', chosen: null, result: null, counted: 0, why: null };

    /* ---------- 소리(음소거 연동, 공통 배경음은 그대로) ---------- */
    let nb = null;
    const nbuf = () => { if (!actx) return null; if (nb) return nb; const n = actx.sampleRate * 2; nb = actx.createBuffer(1, n, actx.sampleRate); const d = nb.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; return nb; };
    const noise = (sec, type, f, vol, when) => { if (opt.muted || !actx) return; try { const s = actx.createBufferSource(), fl = actx.createBiquadFilter(), gg = actx.createGain(), t0 = actx.currentTime + (when || 0); s.buffer = nbuf(); fl.type = type; fl.frequency.value = f; gg.gain.setValueAtTime(vol, t0); gg.gain.exponentialRampToValueAtTime(.0001, t0 + sec); s.connect(fl); fl.connect(gg); gg.connect(out()); s.start(t0); s.stop(t0 + sec + .05); } catch (e) {} };
    const UP = [523, 587, 659, 784, 880, 1047, 1175, 1319, 1568, 1760, 2093];
    const SND = {
      start: () => { tone(523, .07, 'triangle', .035); tone(659, .07, 'triangle', .03, .07); tone(784, .1, 'triangle', .03, .14); },
      pallet: () => { noise(.2, 'lowpass', 320, .2); tone(78, .2, 'sine', .11); },
      stack: i => { noise(.09, 'lowpass', 700 - i * 25, .12); tone(120 + i * 9, .07, 'sine', .07); },
      last: () => { noise(.26, 'lowpass', 260, .24); tone(62, .26, 'sine', .14); tone(1047, .1, 'triangle', .03, .06); tone(1568, .16, 'triangle', .025, .13); },
      rotOn: () => { tone(330, .05, 'triangle', .018); tone(440, .05, 'triangle', .015, .04); },
      rotOff: () => { tone(440, .05, 'triangle', .015); tone(330, .06, 'triangle', .015, .04); },
      swish: () => noise(.22, 'bandpass', 620, .07),
      round: () => [784, 988, 1175, 1568].forEach((f, i) => tone(f, .09, 'triangle', .035, i * .06)),
      hover: () => tone(1300, .02, 'triangle', .016),
      btn: () => { tone(1200, .03, 'square', .02); noise(.03, 'highpass', 3000, .03); },
      pick: () => { tone(880, .05, 'square', .03); tone(1320, .05, 'square', .025, .04); },
      laser: () => { for (let i = 0; i < 8; i++) tone(1900 - i * 150, .06, 'sawtooth', .012, i * .05); noise(.45, 'highpass', 4200, .02); },
      lift: () => noise(.3, 'bandpass', 900, .05),
      tick: i => { tone(UP[Math.min(i, 10)], .09, 'triangle', .05); tone(UP[Math.min(i, 10)] * 2, .05, 'square', .012, .01); },
      over: i => tone(UP[Math.min(i, 10)] * .53, .1, 'sawtooth', .035),
      total: () => { tone(1046, .08, 'triangle', .04); tone(1318, .12, 'triangle', .04, .08); },
      win: () => [523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, .12, 'triangle', .05, i * .08)),
      fail: () => { tone(330, .14, 'sawtooth', .05); tone(247, .24, 'sawtooth', .05, .14); for (let i = 0; i < 3; i++) { tone(880, .16, 'square', .016, .35 + i * .36); tone(620, .16, 'square', .016, .53 + i * .36); } },
      stamp: () => { noise(.12, 'lowpass', 420, .2); tone(88, .12, 'sine', .1); },
      beat: () => { tone(70, .09, 'sine', .1); tone(62, .1, 'sine', .08, .14); },
      thunder: () => noise(1.1, 'lowpass', 150, .07), drip: () => tone(1500, .04, 'sine', .012),
      far: () => Math.random() < .5 ? (tone(1040, .09, 'square', .008), tone(1040, .09, 'square', .008, .2)) : noise(.18, 'lowpass', 260, .03) };
    const snd = (k, a) => { cov.snd[k] = (cov.snd[k] || 0) + 1; SND[k](a); };
    /* 계속 나는 소리: 환풍기(야간 창고는 빗소리) · 기계 웅웅 · 먼 작업 소리(가끔) */
    const loops = []; let gFan = null, gHum = null;
    try { if (actx) {
      const s = actx.createBufferSource(), fl = actx.createBiquadFilter(), g1 = actx.createGain(); s.buffer = nbuf(); s.loop = true; fl.type = 'bandpass'; fl.frequency.value = MAP.id === 'D12' ? 900 : 170; fl.Q.value = MAP.id === 'D12' ? .5 : 1.6; g1.gain.value = 0; s.connect(fl); fl.connect(g1); g1.connect(out()); s.start(); loops.push(s); gFan = g1;
      const o = actx.createOscillator(), g2 = actx.createGain(); o.type = 'sine'; o.frequency.value = 58; g2.gain.value = 0; o.connect(g2); g2.connect(out()); o.start(); loops.push(o); gHum = g2;
    } } catch (e) {}
    c.cleanup(() => { for (const s of loops) { try { s.stop(); } catch (e) {} } });
    const setLoop = (gn, v) => { if (!gn) return; try { gn.gain.setTargetAtTime(opt.muted || c.over ? 0 : v, actx.currentTime, .15); } catch (e) {} };
    let farT = 2 + Math.random() * 2;

    /* ---------- 카메라 맞춤(가장 높은 더미 + 펼친 모습까지 한 번에) — 판 중에는 확대·축소 없음 ---------- */
    const E = D.ELEV, sinE = Math.sin(E), cosE = Math.cos(E), PH = .42;
    const RAD = Math.hypot(PW, PD) / 2 + .06, R2 = RAD * 1.1, HTOP = PH + PAT.maxH + (PAT.maxH - 1) * .32 + .2;
    const V = HTOP * cosE + 2 * R2 * sinE, SC = Math.min(620 / (2 * R2), 392 / V), MID = HTOP * cosE / 2, CY = 262;
    const TY = (MID - (274 - CY) / SC) / cosE;
    const cam = new T.OrthographicCamera(-SW / 2 / SC, SW / 2 / SC, SH / 2 / SC, -SH / 2 / SC, .1, 80);
    cam.position.set(0, TY + sinE * 30, cosE * 30); cam.lookAt(0, TY, 0); cam.updateMatrixWorld();
    const upc = TY * cosE;
    const BGP = { key: SC.toFixed(2) + ':' + TY.toFixed(3) + ':' + RAD.toFixed(2), sx: SC / 2, sinE, rad: RAD,
      fx: x => (SW / 2 + x * SC) / 2, fy: z => (SH / 2 + (z * sinE + upc) * SC) / 2, zAt: y => ((2 * y - SH / 2) / SC - upc) / sinE };
    const FYy = z => SH / 2 + (z * sinE + upc) * SC, FCY = FYy(0);   /* 바닥 앞뒤 좌표 → 화면 y */

    /* ---------- 화면: 배경 → 고해상도 소품 → 바닥 효과 → 3D → 위 효과 → 단추 ---------- */
    /* 바탕 그림의 계단 진 둥근 그늘 · 조명은 끄고(딱딱한 원 테두리가 보임) 아래에서 부드럽게 다시 그림 */ const vig0 = A.TH[MAP.id].vig; A.TH[MAP.id].vig = 0; const bgCv = A.bg(MAP.id, Object.assign({}, BGP, { key: BGP.key + ':s', sinE: 0 })); A.TH[MAP.id].vig = vig0;
    GL.setPixelRatio(low ? 1 : clamp((window.devicePixelRatio || 1) * Math.min(innerWidth / 1280, innerHeight / 720), 1, 2));
    GL.setSize(SW, SH, false); GL.setClearColor(0x000000, 0); GL.domElement.className = 'iv-3d';
    GL.outputEncoding = T.sRGBEncoding; GL.toneMapping = T.ACESFilmicToneMapping; GL.toneMappingExposure = 1.08; GL.shadowMap.enabled = !low; GL.shadowMap.type = T.PCFSoftShadowMap;
    const hdEl = h('canvas', { class: 'iv-hd', width: SW * 2, height: SH * 2 }), UK = 1, uEl = h('canvas', { class: 'iv-u', width: SW * UK, height: SH * UK }), u = uEl.getContext('2d'), fxRoot = document.createElement('div');
    const timeEl = el('div', 'iv-time', '⏱ 20.0'), rotEl = el('div', 'iv-rot', ['회전 ', h('b', null, '자동')]);
    const btnL = h('button', { type: 'button', title: '왼쪽으로 45°' }, '◀ 왼쪽'), btnA = h('button', { type: 'button', title: '자동 회전 켜기/끄기' }, '⏸ 자동 정지'), btnR = h('button', { type: 'button', title: '오른쪽으로 45°' }, '오른쪽 ▶'), btnZ = h('button', { type: 'button', title: '처음 각도로' }, '↺ 초기화');
    const ctl = el('div', 'iv-ctl', [el('div', 'iv-hint', '드래그 · ←/→ 키로도 돌려 볼 수 있어요'), btnL, btnA, btnR, btnZ]);
    const numLayer = el('div', 'iv-nums');
    const optBtns = GN.options.map(v => h('button', { type: 'button', class: 'iv-opt', disabled: true, onclick: () => choose(v) }, [String(v), h('small', null, '개')]));
    const wrap = el('div', 'iv ivk-x', [hdEl, uEl, GL.domElement, fxRoot,
      el('div', 'iv-top', [el('div', 'iv-logo', [h('b', null, '지력상사'), h('span', null, '재고 실사')]), el('div', 'iv-mis', [h('b', null, '상자는 모두 몇 개?'), h('span', null, '위 상자 밑에는 반드시 상자가 있어요 · 뒤쪽도 돌려 보세요')]), el('div', 'iv-tag', MAP.name), timeEl]),
      ctl, rotEl, numLayer, el('div', 'iv-opts', optBtns)]);
    root.append(wrap);
    c.cleanup(() => { try { GL.dispose(); GL.forceContextLoss(); } catch (e) {} });

    /* 공통 그림 도구: 이름이 겹치지 않게 안쪽에 가둠 */
    const FX = (root => { const MAPS = D.MAPS, TAG = '', BUSTD = 96, BUSTH = 60;
    /* ---- 공통 그림 도구(art/p3-kit/kit.js 를 블록마다 끼워 넣음 · 이 업무 안에서만 쓰는 지역 이름) ---- */
    const W = 852, H = 548, PH = 430, PF = 538, TST = window.__cubesTest || null;
    let sd = TST && TST.seed ? TST.seed : 0; const R = sd ? () => { sd = (sd * 16807) % 2147483647; return (sd - 1) / 2147483646; } : Math.random; if (sd) for (let k = 0; k < 4; k++) R();
    const RI = (a, b) => a + Math.floor(R() * (b - a + 1)), mixA = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
    const SNAME = { '02': '김병살', '03': '싱유', '04': '목츄리', '05': '라무', '06': '메루', '07': '김쿼카', '08': '한아련', '09': '이투', '10': '모나양' }, SIDS = Object.keys(SNAME);
    let mi = TST && TST.map ? Math.max(0, MAPS.findIndex(m => m.id === TST.map)) : Math.floor(Math.random() * 5); if (!(TST && TST.map) && mi === G.cubes.lastMap) mi = (mi + 1 + Math.floor(Math.random() * 4)) % 5; G.cubes.lastMap = mi; const M = MAPS[mi];
    let ds = 37 + mi * 89; const rr = () => { ds = (ds * 16807) % 2147483647; return (ds - 1) / 2147483646; };
    const FACES = {}; for (const f of ['idle', 'smug', 'sus', 'angry', 'shock']) { const im = new Image(); im.src = BOSS_FACE[f] || BOSS_FACE.idle; FACES[f] = im; }
    /* 지부장 상반신: BOSS_FACE 원본(배경 없는 그림)을 그대로 두고, 그림 아래 셔츠를 그림 속 색으로 이어 그림 */
    const mkBust = (im, D, BH) => { const P = 240, tc = document.createElement('canvas'); tc.width = tc.height = P; const tq = tc.getContext('2d'); tq.drawImage(im, 0, 0, P, P);
      const d = tq.getImageData(0, 0, P, P).data, A = (x, y) => d[(y * P + x) * 4 + 3], C = (x, y) => { const i = (y * P + x) * 4; return [d[i], d[i + 1], d[i + 2]]; };
      const yb = P - 2, isSkin = c => c[0] > 160 && c[0] - c[2] > 40, isBlue = c => c[2] > c[0] + 25; let xL = 0, xR = P - 1; while (xL < P - 1 && A(xL, yb) < 128) xL++; while (xR > 0 && A(xR, yb) < 128) xR--;
      let sL = -1, sR = -1, sk = [0, 0, 0], ns = 0; for (let x = xL + 12; x <= xR - 12; x++) { const c = C(x, yb); if (isSkin(c) && A(x, yb) > 200) { if (sL < 0) sL = x; sR = x; sk = sk.map((v, j) => v + c[j]); ns++; } }
      let n = 0, bs = [0, 0, 0]; for (let y = P - 16; y < P; y++) for (let x = xL; x <= xR; x++) { if (A(x, y) < 220) continue; const c = C(x, y); if (isBlue(c)) { bs = bs.map((v, j) => v + c[j]); n++; } }
      const base = n ? bs.map(v => v / n) : [67, 86, 148], col = (k2, a) => `rgba(${base.map(v => Math.round(Math.min(255, v * k2))).join(',')},${a == null ? 1 : a})`, skinRGB = ns ? sk.map(v => Math.round(v / ns)) : [228, 154, 117], skinC = `rgb(${skinRGB.join(',')})`, skinA = a => `rgba(${skinRGB.join(',')},${a})`;
      const cutAt = x => { for (let y = 150; y < P; y++) if (A(x, y) > 128) return y; return P; }, cR = xR >= P - 2 ? cutAt(P - 1) : P, cL = xL <= 1 ? cutAt(0) : P;
      const topAt = x => { for (let y = P - 46; y < P; y++) if (A(Math.max(0, Math.min(P - 1, x)), y) > 128) return y; return P - 4; };
      const s = D / P, pad = 34, bh = BH / s, Wp = P + pad * 2, Hp = P + bh, k = document.createElement('canvas'), sc = s * 2; k.width = Math.ceil(Wp * sc); k.height = Math.ceil(Hp * sc); const q = k.getContext('2d'); q.scale(sc, sc); q.translate(pad, 0);
      const yT = P - 6, yB = P + bh, L = cL < P ? [[0, cL + 2], [-18, cL + 12], [-26, cL + 40], [-28, yB]] : [[xL + 2, yT], [xL - 12, yT + 6], [xL - 18, yT + 30], [xL - 20, yB]], Rr = cR < P ? [[P - 1, cR + 2], [P + 17, cR + 12], [P + 25, cR + 40], [P + 27, yB]] : [[xR - 2, yT], [xR + 12, yT + 6], [xR + 18, yT + 30], [xR + 20, yB]];
      const side = (pts, first) => { if (first) q.moveTo(pts[0][0], pts[0][1]); else q.lineTo(pts[0][0], pts[0][1]); q.quadraticCurveTo(pts[1][0], pts[1][1], pts[2][0], pts[2][1]); q.lineTo(pts[3][0], pts[3][1]); };
      q.beginPath(); side(L, true); q.lineTo(Rr[3][0], Rr[3][1]); q.lineTo(Rr[2][0], Rr[2][1]); q.quadraticCurveTo(Rr[1][0], Rr[1][1], Rr[0][0], Rr[0][1]);
      for (let x = Rr[0][0]; x >= L[0][0]; x -= 3) q.lineTo(x, topAt(x) + 4); q.closePath();
      const gr = q.createLinearGradient(0, yT, 0, yB); gr.addColorStop(0, col(1)); gr.addColorStop(.55, col(.86)); gr.addColorStop(1, col(.7)); q.fillStyle = gr; q.fill();
      q.beginPath(); side(L, true); q.lineTo(Rr[3][0], Rr[3][1]); q.lineTo(Rr[2][0], Rr[2][1]); q.quadraticCurveTo(Rr[1][0], Rr[1][1], Rr[0][0], Rr[0][1]); q.strokeStyle = '#1d1b22'; q.lineWidth = 3.5; q.lineJoin = 'round'; q.stroke();
      q.strokeStyle = col(.74); q.lineWidth = 3; q.lineCap = 'round'; for (const [x0, dx] of [[L[2][0], 1], [Rr[2][0], -1]]) { q.beginPath(); q.moveTo(x0 + dx * 26, P + 18); q.quadraticCurveTo(x0 + dx * 30, P + bh * .5, x0 + dx * 28, yB); q.stroke(); }
      let vm = P / 2, vd = 0; if (sL >= 0 && sR - sL > 6) { vm = (sL + sR) / 2; vd = Math.min(bh * .45, (sR - sL) * .8 + 10); q.fillStyle = skinC; q.beginPath(); q.moveTo(sL - 1, yT); q.lineTo(sR + 1, yT); q.lineTo(vm, P + vd); q.closePath(); q.fill();
        q.fillStyle = 'rgba(120,60,40,.18)'; q.beginPath(); q.moveTo(vm - (sR - sL) * .25, P); q.lineTo(vm + (sR - sL) * .25, P); q.lineTo(vm, P + vd * .8); q.fill();
        q.strokeStyle = '#cfd8e6'; q.lineWidth = 6; q.lineJoin = 'round'; q.beginPath(); q.moveTo(sL - 3, yT); q.lineTo(vm, P + vd); q.lineTo(sR + 3, yT); q.stroke(); q.strokeStyle = 'rgba(90,100,130,.5)'; q.lineWidth = 1.5; q.beginPath(); q.moveTo(sL - 7, yT); q.lineTo(vm, P + vd + 4); q.lineTo(sR + 7, yT); q.stroke(); }
      q.drawImage(im, 0, 0, P, P);
      q.save(); q.globalCompositeOperation = 'source-atop'; const BND = 30, og = q.createLinearGradient(0, P - BND, 0, P); og.addColorStop(0, col(1, 0)); og.addColorStop(.6, col(1, .55)); og.addColorStop(1, col(1, 1)); q.fillStyle = og;
      if (sL >= 0 && sR - sL > 6) { q.fillRect(-pad, P - BND, sL - 6 + pad, BND); q.fillRect(sR + 6, P - BND, P + pad - sR - 6, BND);
        const kg = q.createLinearGradient(0, P - 14, 0, P); kg.addColorStop(0, skinA(0)); kg.addColorStop(1, skinA(.9)); q.fillStyle = kg; q.beginPath(); q.moveTo(sL + 2, P - 14); q.lineTo(sR - 2, P - 14); q.lineTo(sR, P); q.lineTo(sL, P); q.fill();
        q.globalCompositeOperation = 'source-over'; q.strokeStyle = '#cfd8e6'; q.lineWidth = 6; q.beginPath(); q.moveTo(sL - 3, P - 4); q.lineTo(vm, P + vd); q.lineTo(sR + 3, P - 4); q.stroke(); }
      else q.fillRect(-pad, P - BND, P + pad * 2, BND); q.restore();
      return { c: k, x: pad * s, w: Wp * s, h: Hp * s, shirt: col(1) };
    };
    const BUST = {}, bustOf = (im, key, D, BH) => { if (BUST[key]) return BUST[key]; if (!(im && im.complete && im.naturalWidth)) return null; return BUST[key] = mkBust(im, D, BH); };
    for (const f in FACES) { const go = () => bustOf(FACES[f], f, BUSTD, BUSTH); if (FACES[f].complete && FACES[f].naturalWidth) go(); else FACES[f].addEventListener('load', go, { once: true }); }
    if (!document.getElementById('ivk-css')) document.head.append(h('style', { id: 'ivk-css' }, `
.ivk{position:absolute;inset:0;overflow:hidden;font-family:'Galmuri11','Galmuri Display',sans-serif;user-select:none;-webkit-user-select:none;touch-action:manipulation;color:#fff}
.ivk-cv{position:absolute;left:0;top:0;width:100%;height:100%;display:block}
.ivk-vig{position:absolute;inset:0;pointer-events:none;background:radial-gradient(ellipse at 50% 52%,rgba(0,0,0,0) 58%,rgba(8,8,16,.42) 100%)}
.ivk-vig.hurry{animation:ivkHurry .7s ease-in-out infinite alternate}
@keyframes ivkHurry{from{box-shadow:inset 0 0 0 0 rgba(255,40,40,0)}to{box-shadow:inset 0 0 70px 10px rgba(255,40,40,.55)}}
.ivk-flash{position:absolute;inset:0;pointer-events:none;opacity:0;transition:opacity .4s}
.ivk-flash.ok{background:radial-gradient(ellipse at 50% 55%,rgba(255,244,200,.95),rgba(255,230,150,.25) 60%,rgba(255,230,150,0))}
.ivk-flash.bad{background:rgba(255,50,40,.42)}
.ivk-tag{position:absolute;left:12px;top:10px;padding:5px 10px;border-radius:8px;background:rgba(16,14,12,.74);box-shadow:0 0 0 2px rgba(255,255,255,.14) inset;font-size:12px;line-height:1.3;pointer-events:none}
.ivk-tag b{display:block;font-size:15px;color:#ffd36b}
.ivk-st{position:absolute;right:12px;top:10px;padding:7px 12px;border-radius:10px;background:rgba(16,14,12,.78);box-shadow:0 0 0 2px rgba(255,255,255,.14) inset;font-size:14px;white-space:nowrap;pointer-events:none}
.ivk-st.hot{background:rgba(160,110,10,.92);color:#fff6c8;box-shadow:0 0 0 2px #ffd36b inset}
.ivk-st.ok{background:rgba(30,120,60,.92);color:#eaffe8;box-shadow:0 0 0 2px #8affa0 inset}
.ivk-st.bad{background:rgba(150,30,30,.92);color:#ffe8e8;box-shadow:0 0 0 2px #ff8a8a inset}
.ivk-b{position:absolute;margin:0;padding:0;border:0;border-radius:12px;background:transparent;color:transparent;cursor:pointer;font-size:1px;touch-action:manipulation}
.ivk-b:focus{outline:none}.ivk-b:focus-visible{outline:3px solid #ffd36b;outline-offset:1px}
`));
    root.classList.add('ivk');
    const cv = h('canvas', { class: 'ivk-cv', width: W * 2, height: H * 2 }), g = cv.getContext('2d'), flashEl = h('div', { class: 'ivk-flash' }), vigEl = h('div', { class: 'ivk-vig' }), stEl = h('div', { class: 'ivk-st' }, ''), tagEl = h('div', { class: 'ivk-tag' }, h('b', null, M.name), TAG);
    root.append(cv, vigEl, flashEl, tagEl, stEl);
    const hot = (x, y, w, hh, label, attr) => { const b = h('button', Object.assign({ class: 'ivk-b', type: 'button', 'aria-label': label, style: `left:${x}px;top:${y}px;width:${w}px;height:${hh}px` }, attr || {}), label); root.append(b); return b; };
    const mk = (w, hh) => { const k = document.createElement('canvas'); k.width = Math.ceil(w * 2); k.height = Math.ceil(hh * 2); const q = k.getContext('2d'); q.scale(2, 2); return [k, q]; };
    const F = (q, px, wt) => { q.font = `${wt || 900} ${px}px 'Galmuri11',sans-serif`; };
    const G2 = (q, y0, y1, cols) => { const gr = q.createLinearGradient(0, y0, 0, y1); cols.forEach((cc, i) => gr.addColorStop(i / (cols.length - 1), cc)); return gr; }, GX = (q, x0, x1, cols) => { const gr = q.createLinearGradient(x0, 0, x1, 0); cols.forEach((cc, i) => gr.addColorStop(i / (cols.length - 1), cc)); return gr; };
    const RR = (q, x, y, w, hh, r, f, s, lw) => { q.beginPath(); q.roundRect(x, y, w, hh, r); if (f) { q.fillStyle = f; q.fill(); } if (s) { q.strokeStyle = s; q.lineWidth = lw || 2; q.stroke(); } };
    const TX = (q, s, x, y, px, col, al, wt) => { F(q, px, wt); q.textAlign = al || 'center'; q.textBaseline = 'middle'; q.fillStyle = col; q.fillText(s, x, y); q.textBaseline = 'alphabetic'; };
    const OT = (q, s, x, y, px, col, lw) => { F(q, px); q.textAlign = 'center'; q.textBaseline = 'middle'; q.lineJoin = 'round'; q.lineWidth = lw || 6; q.strokeStyle = '#141210'; q.strokeText(s, x, y); q.fillStyle = col; q.fillText(s, x, y); q.textBaseline = 'alphabetic'; };
    const glowOf = (r1, g1, b1) => { const [k, q] = mk(64, 64), gr = q.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, `rgba(${r1},${g1},${b1},.95)`); gr.addColorStop(1, `rgba(${r1},${g1},${b1},0)`); q.fillStyle = gr; q.fillRect(0, 0, 64, 64); return k; };
    const glowW = glowOf(255, 236, 180), glowG = glowOf(110, 255, 150), glowR = glowOf(255, 70, 50);
    let t = 0, endT = 0, shk = 0, OX = 0, OY = 0, hurry = false, lastSt = '';
    const sparks = [], rings = [], conf = [], pops = [], amb = []; for (let i = 0; i < 26; i++) amb.push({ x: Math.random(), y: Math.random(), ph: Math.random() * 6, v: 6 + Math.random() * 12 });
    const setSt = (s, cl) => { const k = s + '|' + (cl || ''); if (k === lastSt) return; lastSt = k; stEl.textContent = s; stEl.className = 'ivk-st' + (cl ? ' ' + cl : ''); };
    const flash2 = cl => { flashEl.className = 'ivk-flash ' + cl; flashEl.style.opacity = '1'; c.after(200, () => { flashEl.style.opacity = '0'; }); };
    const pop = (s, x, y, col, sz) => pops.push({ s, x, y, t: 0, col: col || '#fff', sz: sz || 22 });
    const burst2 = (x, y, n, col, sp0) => { for (let i = 0; i < n; i++) { const a = Math.random() * Math.PI * 2, sp = (sp0 || 80) * (.5 + Math.random()); sparks.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 30, t: 0, life: .6, col: col || '#ffe08a' }); } };
    const ring = (x, y, r, col) => rings.push({ x, y, r: r || 40, t: 0, col: col || '255,220,120' });
    const party = (x, y, n) => { for (let i = 0; i < (n || 56); i++) conf.push({ x: x + (Math.random() - .5) * 320, y, vx: (Math.random() - .5) * 500, vy: -160 - Math.random() * 230, r: Math.random() * 6, vr: (Math.random() - .5) * 12, t: 0, c: ['#ffd36b', '#8affa0', '#9ad0ff', '#ff9ab0', '#fff'][i % 5] }); };
    /* 사람(원본 그림 그대로, 정수 칸 이동만) · 통통 튀기 */
    const PART = {}, need1 = (sid, hp) => { const k = sid + ':' + (hp || PH); if (!(k in PART)) { PART[k] = null; staffParts(sid, hp || PH, p => { PART[k] = p; }); } return PART[k]; };
    const person = (sid, fx, foot, lift, hp) => { const P2 = need1(sid, hp); if (!P2) return; g.save(); g.setTransform(1, 0, 0, 1, Math.round(OX * 2), Math.round(OY * 2)); const ox = Math.round(fx * 2), oy = Math.round((foot - (lift || 0)) * 2); g.drawImage(P2.l.c, ox + P2.l.x, oy + P2.l.y); g.drawImage(P2.r.c, ox + P2.r.x, oy + P2.r.y); g.drawImage(P2.u.c, ox + P2.u.x, oy + P2.u.y); g.restore(); };
    const mkActor = (sid, x, foot) => ({ sid, x, foot: foot || PF, j: 0, jv: 0, say: '', sayT: 0, mark: '', markT: 0 }), hop = (a, v) => { a.jv = v || 110; }, talk = (a, s, d) => { a.say = s; a.sayT = d || 1.6; hop(a); }, markOf = (a, s, d) => { a.mark = s; a.markT = d || 1.3; };
    const shadow = a => { g.fillStyle = 'rgba(0,0,0,.28)'; g.beginPath(); g.ellipse(a.x, a.foot - 1, Math.max(6, 36 - a.j * .3), 6, 0, 0, 7); g.fill(); };
    const actorStep = (a, dt) => { if (a.jv || a.j) { a.jv -= 600 * dt; a.j += a.jv * dt; if (a.j <= 0) { a.j = 0; a.jv = 0; } } a.sayT = Math.max(0, a.sayT - dt); a.markT = Math.max(0, a.markT - dt); };
    const bubble = (s, x, y, px, f, x0, x1) => { F(g, px || 14); const w = g.measureText(s).width + (px || 14) * 1.5, hh = (px || 14) * 2.3, bx = Math.max((x0 || 6) + w / 2, Math.min((x1 || W - 6) - w / 2, x)); RR(g, bx - w / 2, y - hh / 2, w, hh, 10, f || '#fffdf6', '#1d1b22', 2.4); g.beginPath(); g.moveTo(x - 7, y + hh / 2 - 1); g.lineTo(x, y + hh / 2 + 10); g.lineTo(x + 7, y + hh / 2 - 1); g.fillStyle = f || '#fffdf6'; g.fill(); g.stroke(); g.fillRect(x - 6, y + hh / 2 - 4, 12, 4); TX(g, s, bx, y + 1, px || 14, '#1d1b22'); };
    const actorTop = a => { if (a.markT > 0) OT(g, a.mark, a.x + 48, a.foot - 200 - a.j, 24, /[?!]/.test(a.mark) ? '#ff9a8a' : '#ffd36b', 5); if (a.sayT > 0) bubble(a.say, a.x, a.foot - 242 - a.j, 13); };
    const boss = (face, x, y, w) => { const bu = bustOf(FACES[face], face, BUSTD, BUSTH); if (bu) g.drawImage(bu.c, x - BUSTD / 2 - bu.x, y, bu.w, bu.h); };
    const beginFrame = (dt, end, hurryAt) => { t += dt; if (end) endT += dt; shk = Math.max(0, shk - dt * 10); OX = shk ? (Math.random() - .5) * shk * 2 : 0; OY = shk ? (Math.random() - .5) * shk * 1.4 : 0; const hu = !end && (c.limit - c.elapsed()) / 1000 < hurryAt; if (hu !== hurry) { hurry = hu; vigEl.className = 'ivk-vig' + (hu ? ' hurry' : ''); } g.setTransform(2, 0, 0, 2, OX * 2, OY * 2); };
    const drawFx = dt => {
      for (let i = rings.length - 1; i >= 0; i--) { const p = rings[i]; p.t += dt; if (p.t > .5) { rings.splice(i, 1); continue; } const k = p.t / .5; g.strokeStyle = `rgba(${p.col},${1 - k})`; g.lineWidth = 6 * (1 - k) + 1; g.beginPath(); g.arc(p.x, p.y, p.r * (.5 + k), 0, 7); g.stroke(); }
      for (let i = sparks.length - 1; i >= 0; i--) { const p = sparks[i]; p.t += dt; if (p.t > p.life) { sparks.splice(i, 1); continue; } p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 180 * dt; const s2 = 3.6 * (1 - p.t / p.life); g.fillStyle = p.col; g.fillRect(p.x - s2, p.y - .9, s2 * 2, 1.8); g.fillRect(p.x - .9, p.y - s2, 1.8, s2 * 2); }
      for (let i = conf.length - 1; i >= 0; i--) { const p = conf[i]; p.t += dt; if (p.t > 2) { conf.splice(i, 1); continue; } p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 420 * dt; p.vx *= 1 - dt; p.r += p.vr * dt; g.save(); g.translate(p.x, p.y); g.rotate(p.r); g.fillStyle = p.c; g.fillRect(-4, -2.5, 8, 5); g.restore(); }
      for (let i = pops.length - 1; i >= 0; i--) { const p = pops[i]; p.t += dt; if (p.t > .9) { pops.splice(i, 1); continue; } const k = Math.min(1, p.t / .12); g.globalAlpha = Math.min(1, (1 - p.t / .9) * 1.6); OT(g, p.s, p.x, p.y - p.t * 34, Math.round(p.sz * (1.3 - .3 * k)), p.col, 5); g.globalAlpha = 1; } };
    const stamp = (s, ok, x, y, since) => { if (since < 0) return; const k = Math.min(1, since / .12), col = ok ? '#2a9a4a' : '#c8302a'; F(g, 32); const w = Math.max(200, g.measureText(s).width + 50); g.save(); g.translate(x, y); g.rotate(-.09); g.scale(1.6 - .6 * k, 1.6 - .6 * k); g.globalAlpha = k; g.fillStyle = 'rgba(255,255,255,.93)'; g.fillRect(-w / 2, -32, w, 64); g.strokeStyle = col; g.lineWidth = 5; g.strokeRect(-w / 2, -32, w, 64); TX(g, s, 0, 2, 32, col); g.restore(); g.globalAlpha = 1; };
    const dustFx = (col, x0, x1, y1) => { g.fillStyle = col; g.beginPath(); for (const p of amb) g.rect(x0 + p.x * (x1 - x0) + Math.sin(t + p.ph) * 9, (p.y * y1 + t * p.v) % y1, 1.8, 1.8); g.fill(); };
    const rainFx = (x, y, w, hh, col) => { g.save(); g.beginPath(); g.rect(x, y, w, hh); g.clip(); g.strokeStyle = col || 'rgba(190,215,255,.5)'; g.lineWidth = 1.3; g.beginPath(); for (const p of amb) { const yy = y + ((p.y * hh + t * 260) % (hh + 14)) - 7, xx = x + p.x * w; g.moveTo(xx, yy); g.lineTo(xx - 3, yy + 11); } g.stroke(); g.restore(); };
    /* 방 한 칸: 벽 무늬 · 바닥 · 창문(날씨) · 칸막이와 명패 · 후광 */
    const SKYS = { day: ['#7ec4f0', '#e2f4ff'], sunset: ['#ff8a5a', '#ffe0a0'], night: ['#0c1230', '#2a3464'], rain: ['#4a5670', '#7a88a0'], snow: ['#8aa4cc', '#e4eefa'] };
    const room = (q, o) => { const fy = o.fy || 416; q.fillStyle = G2(q, 0, fy, o.wall); q.fillRect(0, 0, W, fy); q.save(); q.beginPath(); q.rect(0, 0, W, fy); q.clip(); q.fillStyle = o.line || 'rgba(0,0,0,.1)';
      if (o.pat === 'tile') { for (let y = 0; y < fy; y += 30) q.fillRect(0, y, W, 1.5); for (let x = 0; x < W; x += 42) q.fillRect(x, 0, 1.5, fy); } else if (o.pat === 'brick') { for (let y = 0; y < fy; y += 24) for (let x = (y / 24 % 2) * 26 - 26; x < W; x += 52) { q.fillRect(x + 1, y + 22, 50, 2); q.fillRect(x, y, 2, 22); } } else if (o.pat === 'wood') { for (let y = 0; y < fy; y += 36) q.fillRect(0, y, W, 3); } else if (o.pat === 'stripe') { for (let x = 0; x < W; x += 72) q.fillRect(x, 0, 36, fy); } else if (o.pat === 'panel') { for (let x = 0; x < W; x += 71) q.fillRect(x, 0, 2, fy); q.fillRect(0, fy - 92, W, 3); }
      q.restore(); for (const w of o.win || []) { RR(q, w[0], w[1], w[2], w[3], 3, G2(q, w[1], w[1] + w[3], SKYS[w[4]]), '#4e4038', 6); q.save(); q.beginPath(); q.rect(w[0] + 3, w[1] + 3, w[2] - 6, w[3] - 6); q.clip(); for (let x = w[0]; x < w[0] + w[2]; x += 19) { const b = w[3] * (.2 + rr() * .34); q.fillStyle = w[4] === 'day' || w[4] === 'snow' ? 'rgba(90,120,150,.55)' : 'rgba(24,30,58,.75)'; q.fillRect(x, w[1] + w[3] - b, 17, b); q.fillStyle = 'rgba(255,226,150,.85)'; if (w[4] !== 'day') for (let yy = w[1] + w[3] - b + 5; yy < w[1] + w[3] - 5; yy += 9) for (let xx = x + 3; xx < x + 15; xx += 6) if (rr() < .4) q.fillRect(xx, yy, 2.6, 3.6); } q.restore(); q.fillStyle = '#4e4038'; q.fillRect(w[0] + w[2] / 2 - 2, w[1], 4, w[3]); }
      q.fillStyle = G2(q, fy, H, o.floor); q.fillRect(0, fy, W, H - fy); q.fillStyle = 'rgba(255,255,255,.26)'; q.fillRect(0, fy, W, 3); q.fillStyle = 'rgba(0,0,0,.09)'; for (let y = fy + 24; y < H; y += 22) q.fillRect(0, y, W, 2); };
    const roomFx = o => { for (const w of o.win || []) { const [x, y, ww, hh, sk] = w; if (sk === 'rain') rainFx(x + 3, y + 3, ww - 6, hh - 6); else if (sk === 'snow') { g.fillStyle = '#fff'; for (const p of amb) g.fillRect(x + 4 + ((p.x * (ww - 10) + Math.sin(t + p.ph) * 6 + ww) % (ww - 10)), y + 4 + (p.y * hh + t * 22) % (hh - 10), 2.5, 2.5); } else if (sk === 'night') { g.fillStyle = '#fff'; for (let i = 0; i < 12; i++) { const p = amb[i]; g.globalAlpha = Math.max(0, .4 + .5 * Math.sin(t * 2 + p.ph)); g.fillRect(x + 6 + p.x * (ww - 14), y + 6 + p.y * hh * .4, 1.8, 1.8); } g.globalAlpha = 1; } else { g.save(); g.beginPath(); g.rect(x + 3, y + 3, ww - 6, hh - 6); g.clip(); g.fillStyle = 'rgba(255,255,255,.75)'; for (let i = 0; i < 2; i++) { const cx = x + ((t * 6 + i * ww * .7) % (ww + 60)) - 30, cy = y + 24 + i * 20; g.beginPath(); g.ellipse(cx, cy, 20, 7, 0, 0, 7); g.ellipse(cx - 6, cy - 5, 10, 8, 0, 0, 7); g.fill(); } g.restore(); } } };
    const partition = (q, x, y) => { q.fillStyle = '#3a4456'; q.fillRect(x + 3, y + 4, W - x, 64); q.fillStyle = G2(q, y + 8, y + 68, ['#8290a6', '#5e6b80']); q.fillRect(x + 7, y + 14, W - x, 54); q.fillStyle = '#dfe6ee'; q.fillRect(x, y, W - x, 9); const cx = x + 68; RR(q, cx - 53, y + 23, 106, 25, 4, '#f2e2b0', '#4a3a1c', 2); TX(q, '지부장 지피티', cx, y + 36, 12.5, '#3a2a10'); };
    const bossBehind = (face, x, y, up) => { g.save(); g.beginPath(); g.rect(x, y - 200, W - x, 200); g.clip(); boss(face, x + 68, y + 2 - BUSTD * 1.262 + Math.sin(t * 1.5) * 2 - (up || 0)); g.restore(); };
    const rays = (x, y, rgb, a, mode) => { g.save(); g.globalCompositeOperation = mode || 'lighter'; g.translate(x, y); g.rotate(t * .55); g.fillStyle = `rgba(${rgb},${a})`; for (let i = 0; i < 11; i++) { g.rotate(Math.PI * 2 / 11); g.beginPath(); g.moveTo(0, 0); g.lineTo(760, -78); g.lineTo(760, 78); g.fill(); } g.restore(); };
    const fitPx = (q, s, w, px) => { for (let p = px; ; p -= .5) { F(q, p); if (p <= 8 || q.measureText(s).width <= w) return p; } };
    const jingle = ok => { if (ok) [523, 659, 784, 1047].forEach((f, i) => tone(f, .1, 'triangle', .05, i * .07)); else { tone(140, .3, 'sawtooth', .06); c.after(170, () => tone(100, .32, 'sawtooth', .06)); } };
    /* 종이 날리기(v11.0): papers(x, y, 장수, 세기) 로 뿌리고 매 프레임 sheetFx(dt) */
    const SHEET = ['#8a94a6', '#c8302a', '#3b5bbd'].map(cc => { const [k, q] = mk(20, 25); RR(q, 1.5, 1.5, 17, 22, 1.5, '#fffdf6', '#1d1b22', 1.8); q.fillStyle = cc; q.fillRect(4.5, 5, 7, 2.6); q.fillStyle = '#b4bac6'; for (let i = 0; i < 4; i++) q.fillRect(4.5, 10 + i * 3, i === 3 ? 6 : 11, 1.4); return k; }), sheets = [];
    const papers = (x, y, n, sp0) => { for (let i = 0; i < n && sheets.length < 90; i++) { const a = Math.random() * Math.PI * 2, sp = (sp0 || 200) * (.35 + Math.random()); sheets.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - (sp0 || 200) * .5, r: Math.random() * 6, vr: (Math.random() - .5) * 9, ph: Math.random() * 6, t: 0, life: 1.3 + Math.random() * .6, k: i % 3 }); } };
    const sheetFx = dt => { for (let i = sheets.length - 1; i >= 0; i--) { const p = sheets[i]; p.t += dt; if (p.t > p.life || p.y > H + 30) { sheets.splice(i, 1); continue; } p.vx *= 1 - 1.6 * dt; p.vy += (p.vy < 130 ? 420 : -200) * dt; p.x += (p.vx + Math.sin(p.t * 6 + p.ph) * 40) * dt; p.y += p.vy * dt; p.r += p.vr * dt; g.save(); g.globalAlpha = Math.min(1, (p.life - p.t) * 3); g.translate(p.x, p.y); g.rotate(p.r); g.scale(1, .35 + .65 * Math.abs(Math.cos(p.t * 5 + p.ph))); g.drawImage(SHEET[p.k], -10, -12.5, 20, 25); g.restore(); } };
    /* ---- 여기까지 공통 그림 도구 ---- */
      tagEl.remove(); stEl.remove();
      return { cv, g, mk, F, G2, GX, RR, TX, OT, glowW, glowG, glowR, flash2, pop, burst2, ring, party, papers, sheetFx, person, mkActor, hop, talk, markOf, actorStep, bubble, bossBehind, partition, beginFrame, drawFx, stamp, amb, mixA, SIDS, clean: () => g.clearRect(-20, -20, W + 40, H + 40), kick: v => { shk = Math.max(shk, v); }, off: () => shk ? [Math.round(OX), Math.round(OY)] : null, isHurry: () => hurry };
    })(fxRoot);
    const { g, mk, G2, TX, OT } = FX, BX0 = 716, BY0 = 346, SX = 88, SFOOT = 424, SHP = 316;   /* 칸막이 자리 · 직원 자리 · 직원 키(기기 px) */
    const me = FX.mkActor(TS && TS.staff || FX.mixA(FX.SIDS.slice())[0], SX, SFOOT);
    let bSay = '', bSayT = 0, bFace = 'idle', bFaceT = 0, bossUp = 0; const bossSay = (s, f, d) => { bSay = s; bSayT = d || 1.6; if (f) { bFace = f; bFaceT = d || 1.6; } };

    /* ---------- 고해상도 소품(한 번만 그림): 빛 번짐 · 간판 · 스캐너 · 경광등 · 칸막이 ---------- */
    const TH0 = { B03: { lamp: [[253, 72], [601, 72]], rgb: '255,222,150', a: .34, tint: 'rgba(255,214,150,.05)' }, A01: { lamp: [], rgb: '255,250,226', a: .16, tint: 'rgba(255,226,160,.07)' }, C07: { lamp: [[254, 72], [600, 72]], rgb: '226,246,255', a: .3, tint: 'rgba(210,238,255,.08)' }, D12: { lamp: [[217, 72], [637, 72]], rgb: '255,212,130', a: .4, tint: 'rgba(30,40,110,.12)' }, E05: { lamp: [[174, 72], [678, 72]], rgb: '250,252,236', a: .22, tint: 'rgba(255,236,190,.05)' } }[MAP.id];
    const lensX = 145, lensY = 105;
    { const q = hdEl.getContext('2d'); q.imageSmoothingEnabled = false; q.drawImage(bgCv, 0, 0, SW * 2, SH * 2); q.imageSmoothingEnabled = true; q.scale(2, 2); q.fillStyle = TH0.tint; q.fillRect(0, 46, SW, SH - 46);
      /* 부드러운 바닥 빛 웅덩이 · 벽 아래 그늘 */ q.save(); q.translate(SW / 2, FCY); q.scale(1, sinE); const gr = q.createRadialGradient(0, 0, 20, 0, 0, (RAD + 1.6) * SC); gr.addColorStop(0, `rgba(${TH0.rgb},.42)`); gr.addColorStop(.6, `rgba(${TH0.rgb},.17)`); gr.addColorStop(1, `rgba(${TH0.rgb},0)`); q.fillStyle = gr; q.beginPath(); q.arc(0, 0, (RAD + 1.6) * SC, 0, 7); q.fill(); q.restore();
      q.save(); q.translate(SW / 2, 285); q.scale(1, .8); const gv = q.createRadialGradient(0, 0, 230, 0, 0, 570); gv.addColorStop(0, 'rgba(6,8,20,0)'); gv.addColorStop(.45, `rgba(6,8,20,${(vig0 * .16).toFixed(3)})`); gv.addColorStop(1, `rgba(6,8,20,${(vig0 * .72).toFixed(3)})`); q.fillStyle = gv; q.fillRect(-SW / 2, -300, SW, 640); q.restore();
      q.fillStyle = G2(q, 204, 236, ['rgba(0,0,0,.3)', 'rgba(0,0,0,0)']); q.fillRect(0, 204, SW, 32); q.fillStyle = G2(q, 470, SH, ['rgba(4,6,16,0)', 'rgba(4,6,16,.42)']); q.fillRect(0, 470, SW, 78);
      const sign = (cx, y, s, w) => { q.fillStyle = 'rgba(0,0,0,.35)'; q.fillRect(cx - w / 2 + 3, y + 4, w, 32); FX.RR(q, cx - w / 2, y, w, 32, 5, G2(q, y, y + 32, ['#3f8f6c', '#245a42']), '#0e221a', 2.6); q.fillStyle = 'rgba(255,255,255,.28)'; q.fillRect(cx - w / 2 + 5, y + 3, w - 10, 2); FX.RR(q, cx - w / 2 + 8, y + 7, 18, 18, 3, '#f2bb66', '#0e221a', 1.6); q.fillStyle = '#245a42'; q.fillRect(cx - w / 2 + 14, y + 10, 6, 9); TX(q, s, cx + 12, y + 17, 17, '#fff8e6'); };
      const plate = (cx, y, s, w, bg, fg, hh) => { hh = hh || 26; q.fillStyle = 'rgba(0,0,0,.3)'; q.fillRect(cx - w / 2 + 2, y + 3, w, hh); FX.RR(q, cx - w / 2, y, w, hh, 4, G2(q, y, y + hh, bg), '#14161e', 2.4); q.fillStyle = 'rgba(255,255,255,.4)'; q.fillRect(cx - w / 2 + 4, y + 2.5, w - 8, 1.6); TX(q, s, cx, y + hh / 2 + 1, 14.5, fg); };
      const CR = ['#fffaf0', '#e4d6b8'], YL = ['#ffe07a', '#eeb020'], NV = ['#3c4466', '#22283e'];
      if (MAP.id === 'B03') { sign(426, 46, '지력상사', 156); plate(426, 90, '창고 B-03', 114, CR, '#1d2233', 28); plate(744, 46, '안전 제일', 106, YL, '#1d1f26', 28); }
      else if (MAP.id === 'A01') { sign(426, 47, '입고장 A-01', 158); plate(210, 49, '입고 1번', 96, YL, '#1d1f26', 28); plate(642, 49, '입고 2번', 96, YL, '#1d1f26', 28); }
      else if (MAP.id === 'C07') { plate(427, 45, '냉장 창고 C-07', 162, CR, '#1d3a5c', 28); FX.RR(q, 571, 83, 62, 34, 5, '#0c1418', '#2c3a44', 2.6); TX(q, '2℃', 602, 101, 18, '#7dff9a'); plate(602, 121, '문 닫아 주세요', 150, NV, '#e8f4ff', 28); }
      else if (MAP.id === 'D12') { sign(426, 47, '지력상사', 156); FX.RR(q, 378, 110, 96, 32, 5, G2(q, 110, 142, ['#3ade74', '#128a3e']), '#0a2a14', 2.6); TX(q, '비상구', 418, 127, 16, '#f2fff4'); q.fillStyle = '#f2fff4'; q.fillRect(450, 116, 13, 20); q.fillStyle = '#128a3e'; q.fillRect(453, 119, 7, 17); plate(426, 147, '야간 창고 D-12', 156, NV, '#ffd27a', 28); }
      else { sign(426, 47, '보존 문서', 158); plate(426, 162, '문서 보관실 E-05', 178, CR, '#3b3426', 28); }
      /* 천장 재고 스캐너 */ q.fillStyle = '#22262f'; q.fillRect(40, 46, 8, 12); q.fillRect(118, 46, 8, 12); q.fillStyle = 'rgba(0,0,0,.4)'; q.beginPath(); q.roundRect(13, 59, 152, 58, 9); q.fill(); FX.RR(q, 8, 54, 152, 58, 9, G2(q, 54, 112, ['#eef2f8', '#aab4c6', '#7a869c']), '#14161e', 2.8); q.fillStyle = 'rgba(255,255,255,.75)'; q.fillRect(15, 57, 138, 2); FX.RR(q, 15, 62, 114, 43, 5, '#0a1410', '#2a303c', 2); q.fillStyle = '#4a5468'; for (let i = 0; i < 4; i++) q.fillRect(135, 64 + i * 5, 18, 2);
      FX.RR(q, 134, 88, 22, 28, 6, G2(q, 88, 116, ['#59647a', '#262c3a']), '#14161e', 2.4); q.fillStyle = '#1c4a34'; q.beginPath(); q.arc(lensX, lensY, 6.4, 0, 7); q.fill(); q.strokeStyle = '#14161e'; q.lineWidth = 1.6; q.stroke();
      /* 경광등 받침 */ FX.RR(q, 806, 92, 36, 11, 3, G2(q, 92, 103, ['#6a7488', '#2e3442']), '#14161e', 2.2);
      /* 직원 그림자 · 칸막이 */ q.fillStyle = 'rgba(0,0,0,.34)'; q.beginPath(); q.ellipse(SX, SFOOT - 1, 30, 7, 0, 0, 7); q.fill(); q.beginPath(); q.ellipse(794, BY0 + 88, 82, 8, 0, 0, 7); q.fill();
      q.fillStyle = '#262e3e'; q.fillRect(BX0 + 3, BY0 + 6, 140, 82); q.fillStyle = G2(q, BY0 + 8, BY0 + 86, ['#8290a6', '#48546a']); q.fillRect(BX0 + 7, BY0 + 12, 134, 72); FX.partition(q, BX0, BY0); q.fillStyle = 'rgba(255,255,255,.18)'; q.fillRect(BX0 + 7, BY0 + 70, 134, 2); q.fillStyle = '#1a202c'; q.fillRect(BX0 + 2, BY0 + 84, 22, 5); }
    /* 갓등 빛 원뿔 · 햇빛 줄기 · 부드러운 점 */
    const coneK = (() => { const [k, q] = mk(200, 170); const gr = q.createLinearGradient(0, 0, 0, 170); gr.addColorStop(0, `rgba(${TH0.rgb},.75)`); gr.addColorStop(1, `rgba(${TH0.rgb},0)`); q.fillStyle = gr; for (let i = 0; i < 6; i++) { q.globalAlpha = .24; const w = 34 + i * 12; q.beginPath(); q.moveTo(96 - i, 0); q.lineTo(104 + i, 0); q.lineTo(100 + w, 170); q.lineTo(100 - w, 170); q.fill(); } return k; })();
    const beamK = MAP.id === 'A01' ? (() => { const [k, q] = mk(SW, 360); for (const x of [210, 642]) for (let i = 0; i < 3; i++) { q.fillStyle = G2(q, 0, 340, ['rgba(255,240,186,.34)', 'rgba(255,230,160,0)']); q.beginPath(); q.moveTo(x - 84 + i * 58, 0); q.lineTo(x - 40 + i * 58, 0); q.lineTo(x + 80 + i * 74, 340); q.lineTo(x - 10 + i * 74, 340); q.fill(); } return k; })() : null;
    const softK = rgb => { const [k, q] = mk(64, 64), gr = q.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, `rgba(${rgb},.8)`); gr.addColorStop(.5, `rgba(${rgb},.35)`); gr.addColorStop(1, `rgba(${rgb},0)`); q.fillStyle = gr; q.fillRect(0, 0, 64, 64); return k; };
    const dustK = softK({ B03: '226,214,196', A01: '240,224,190', C07: '240,250,255', D12: '170,176,204', E05: '232,222,200' }[MAP.id]), mistK = softK('240,250,255'), warmK = softK(TH0.rgb), greenK = softK('120,255,170'), redK = softK('255,70,50'), goldK = softK('255,220,120');
    const liftK = MAP.id === 'B03' ? (() => { const [k, q] = mk(96, 62); q.lineJoin = 'round'; FX.RR(q, 30, 24, 44, 24, 5, G2(q, 24, 48, ['#ffc84a', '#d88a16']), '#1b140a', 2.4); q.strokeStyle = '#1b140a'; q.lineWidth = 3; q.strokeRect(38, 6, 28, 20); q.fillStyle = 'rgba(180,220,240,.5)'; q.fillRect(40, 8, 24, 16); q.fillStyle = '#2b2e38'; q.fillRect(76, 4, 5, 46); q.fillRect(78, 47, 18, 4); FX.RR(q, 80, 30, 15, 16, 2, '#b98a58', '#4a2e14', 1.8); for (const x of [40, 66]) { q.fillStyle = '#1b1d24'; q.beginPath(); q.arc(x, 50, 8, 0, 7); q.fill(); q.fillStyle = '#9aa3b1'; q.beginPath(); q.arc(x, 50, 3.4, 0, 7); q.fill(); } q.fillStyle = '#ff7a3a'; q.fillRect(48, 1, 8, 5); return k; })() : null;

    /* ---------- 3D: 조명 · 그림자 받는 바닥 · 팔레트 · 상자(모양별 재질 공유) ---------- */
    const scene = new T.Scene(), trash = [];
    const LT = { B03: [.72, .85, 1.1], A01: [.85, .9, .8], C07: [.85, .8, .8], D12: [.34, .45, 2.1], E05: [.82, .85, .8] }[MAP.id];
    const th = A.TH[MAP.id], spotCol = new T.Color(`rgb(${th.spot.join(',')})`);
    const hemi = new T.HemisphereLight(0xfff2dc, 0x3a3f4f, LT[0]); scene.add(hemi); const hemi0 = hemi.color.clone(), hemiR = new T.Color(1, .28, .2), hemiG = new T.Color(1, .92, .6);
    const key = new T.DirectionalLight(0xfff0d8, LT[1]); key.position.set(-4, 10, 6); scene.add(key);
    if (!low) { key.castShadow = true; key.shadow.mapSize.set(1024, 1024); Object.assign(key.shadow.camera, { left: -5, right: 5, top: 5, bottom: -5, near: 1, far: 30 }); key.shadow.bias = -.0008; key.shadow.normalBias = .02; key.shadow.radius = 3; }
    const spot = new T.SpotLight(spotCol, LT[2], 30, .55, .6, 1); spot.position.set(0, 12, 2.5); spot.target.position.set(0, 0, 0); scene.add(spot, spot.target);
    const shGeo = new T.PlaneGeometry(24, 24), shMat = new T.ShadowMaterial({ opacity: MAP.id === 'D12' ? .5 : .32 }), shPl = new T.Mesh(shGeo, shMat); shPl.rotation.x = -Math.PI / 2; shPl.position.y = .001; shPl.receiveShadow = true; scene.add(shPl); trash.push(shGeo, shMat);
    const texOf = cv => { const t = new T.CanvasTexture(cv); t.encoding = T.sRGBEncoding; t.magFilter = T.NearestFilter; t.minFilter = T.NearestFilter; t.generateMipmaps = false; trash.push(t); return t; };
    const pile = new T.Group(); scene.add(pile);
    const palG = new T.Group(); pile.add(palG);
    const unit = new T.BoxGeometry(1, 1, 1); trash.push(unit);
    const plankM = new T.MeshStandardMaterial({ map: texOf(A.plank(7)), roughness: .85 }), blockM = new T.MeshStandardMaterial({ map: texOf(A.block()), roughness: .9 }); trash.push(plankM, blockM);
    const part = (m, w, hh, d, x, y, z) => { const o = new T.Mesh(unit, m); o.scale.set(w, hh, d); o.position.set(x, y, z); o.castShadow = o.receiveShadow = !low; palG.add(o); return o; };
    const PWW = PW + .12, PDD = PD + .12, nTop = PD * 2 + 1, bw = PDD / nTop;
    for (let i = 0; i < nTop; i++) part(plankM, PWW, .07, bw * .8, 0, PH - .035, -PDD / 2 + bw * (i + .5));
    for (const x of [-PWW / 2 + .1, 0, PWW / 2 - .1]) part(plankM, .18, .06, PDD, x, PH - .1, 0);
    for (const x of [-PWW / 2 + .12, 0, PWW / 2 - .12]) for (const z of [-PDD / 2 + .12, 0, PDD / 2 - .12]) part(blockM, .24, .2, .24, x, .16, z);
    for (const z of [-PDD / 2 + .1, 0, PDD / 2 - .1]) part(plankM, PWW, .06, .2, 0, .03, z);
    const MATS = {};
    const matsOf = look => { if (MATS[look]) return MATS[look]; const mt = k => { const m = new T.MeshStandardMaterial({ map: texOf(A.face(look, k)), roughness: .88 }); trash.push(m); return m; };
      const a = mt('a'), b = mt('b'), tp = mt('top'), bt = mt('bottom'); return (MATS[look] = [b, b, tp, bt, a, a]); };
    const bGeo = new T.BoxGeometry(.94, .94, .94); trash.push(bGeo);
    const BX = GN.boxes.map((b, i) => {
      const m = new T.Mesh(bGeo, matsOf(b.textureKey)); m.castShadow = m.receiveShadow = !low; m.rotation.y = b.yaw * Math.PI / 2;
      const home = new T.Vector3(b.gridX + .5 - PW / 2, PH + b.gridZ + .5, b.gridY + .5 - PD / 2);
      const ex = new T.Vector3(home.x * 1.1, home.y + b.gridZ * .32 + .14, home.z * 1.1);
      m.position.copy(home); m.visible = false; pile.add(m); return { b, i, m, home, ex, drop: -1, lit: 0, sq: 0, hop: 0, bad: 0, swept: false }; });
    c.cleanup(() => { for (const o of trash) { try { o.dispose(); } catch (e) {} } });

    /* ---------- 효과 부품: 먼지(아래 · 위) · 바닥 고리 · 상자 빛 ---------- */
    const pufU = [], pufO = [], halos = [], leaves = [], V3 = new T.Vector3(), tmp = new T.Vector3();
    const puff = (L, x, y, n, sp, r, a) => { for (let i = 0; i < n && L.length < 90; i++) { const s = i & 1 ? 1 : -1, v = (sp || 70) * (.4 + Math.random()); L.push({ x: x + s * Math.random() * 14, y: y + (Math.random() - .5) * 8, vx: s * v, vy: -8 - Math.random() * 16, r: (r || 12) * (.7 + Math.random() * .7), t: 0, L: .4 + Math.random() * .35, a: a || .7 }); } };
    const puffFx = (q, L, dt) => { for (let i = L.length - 1; i >= 0; i--) { const p = L[i]; p.t += dt; if (p.t > p.L) { L.splice(i, 1); continue; } p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= 1 - 2.6 * dt; const k = p.t / p.L, r = p.r * (1 + k * 1.6); q.globalAlpha = p.a * (1 - k); q.drawImage(dustK, p.x - r, p.y - r * .7, r * 2, r * 1.4); } q.globalAlpha = 1; };
    const halo = (x, y, rx, ry, col, L) => halos.push({ x, y, rx, ry, t: 0, col: col || '255,226,150', L: L || .55 });
    const at = (o, dx, dy, dz) => { const p = o.m.position; V3.set(p.x + dx, p.y + dy, p.z + dz).applyMatrix4(pile.matrixWorld).project(cam); return [(V3.x + 1) / 2 * SW, (1 - V3.y) / 2 * SH]; };
    const HF = .47, SIDES = [[1, 0], [-1, 0], [0, 1], [0, -1]];
    /* 상자 한 개를 빛으로 감싸기(카메라 쪽 면만) */
    const glowBox = (o, rgb, a) => { const an = pile.rotation.y, P = (x, y, z) => at(o, x * HF, y * HF, z * HF), poly = pts => { g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath(); g.fill(); g.stroke(); }; g.lineJoin = 'round'; g.lineWidth = 2.6; g.strokeStyle = `rgba(${rgb},${Math.min(1, a * 1.5).toFixed(3)})`; g.fillStyle = `rgba(${rgb},${(a * .5).toFixed(3)})`;
      poly([P(-1, 1, -1), P(1, 1, -1), P(1, 1, 1), P(-1, 1, 1)]); g.fillStyle = `rgba(${rgb},${(a * .24).toFixed(3)})`; for (const [x, z] of SIDES) if (-x * Math.sin(an) + z * Math.cos(an) > .02) poly(x ? [P(x, 1, -1), P(x, 1, 1), P(x, -1, 1), P(x, -1, -1)] : [P(-1, 1, z), P(1, 1, z), P(1, -1, z), P(-1, -1, z)]); };

    /* ---------- 회전 ---------- */
    const rot = D.rotation(GN.rotation);
    pile.rotation.y = rot.angle * Math.PI / 180;
    let wasAuto = false, rotSndT = 0;
    const syncRot = () => {
      const on = rot.isAuto(); rotEl.className = 'iv-rot' + (rot.stopped ? '' : !rot.auto ? ' off' : on ? '' : ' man');
      rotEl.lastChild.textContent = rot.stopped ? '멈춤' : !rot.auto ? '자동 꺼짐' : on ? (rot.dir > 0 ? '자동 ↻' : '자동 ↺') : '수동';
      btnA.textContent = rot.auto ? '⏸ 자동 정지' : '▶ 자동 시작'; btnA.classList.toggle('off', !rot.auto);
      if (on !== wasAuto && rotSndT <= 0 && st.phase === 'play') { snd(on ? 'rotOn' : 'rotOff'); rotSndT = .45; } wasAuto = on; };
    const live = () => st.phase === 'play' && !c.over;
    const scaleX = () => { const r = wrap.getBoundingClientRect(); return r.width ? SW / r.width : 1; };
    const midX = b => { const r = b.getBoundingClientRect(), w = wrap.getBoundingClientRect(); return (r.left + r.width / 2 - w.left) * scaleX(); };
    const chev = { sg: 0, t: 9 }, turn = sg => { chev.sg = sg; chev.t = 0; snd('swish'); };
    const bt = (b, fn) => c.on(b, 'click', e => { e.preventDefault(); if (!live()) return; cov.btn++; snd('btn'); const x = midX(b); FX.ring(x, 490, 46, '255,230,150'); FX.burst2(x, 482, 10, '#ffe9a0', 150); fn(); syncRot(); });
    bt(btnL, () => { rot.step(-1); turn(-1); }); bt(btnR, () => { rot.step(1); turn(1); }); bt(btnA, () => { const on = rot.toggle(); FX.ring(796, 454, 44, on ? '120,255,160' : '255,150,120'); }); bt(btnZ, () => { rot.reset(); halo(SW / 2, FCY, RAD * SC * 1.2, RAD * SC * 1.2 * sinE, '255,233,160', .5); snd('swish'); });
    /* 드래그(마우스 · 터치 · 펜) */
    let drag = null;
    c.on(GL.domElement, 'pointerdown', e => { if (!live() || drag) return; drag = { id: e.pointerId, x: e.clientX, k: scaleX() }; if (e.pointerType === 'touch') cov.touch++; try { GL.domElement.setPointerCapture(e.pointerId); } catch (er) {} rot.dragStart(); wrap.classList.add('drag'); const r = wrap.getBoundingClientRect(); halo((e.clientX - r.left) * drag.k, (e.clientY - r.top) * drag.k, 20, 20, '255,240,190', .4); tone(700, .03, 'triangle', .02); e.preventDefault(); });
    c.on(GL.domElement, 'pointermove', e => { if (!drag || e.pointerId !== drag.id) return; const dx = (e.clientX - drag.x) * drag.k; drag.x = e.clientX; if (dx) { rot.drag(dx); cov.drag++; } });
    const endDrag = e => { if (!drag || (e && e.pointerId !== drag.id)) return; drag = null; rot.dragEnd(); wrap.classList.remove('drag'); };
    c.on(GL.domElement, 'pointerup', endDrag); c.on(GL.domElement, 'pointercancel', endDrag); c.on(GL.domElement, 'lostpointercapture', endDrag);
    /* 키보드 ←/→ · A/D(누르는 동안 부드럽게) */
    const keySg = e => e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A' ? -1 : e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D' ? 1 : 0;
    c.on(window, 'keydown', e => { const sg = keySg(e); if (!sg) return; e.preventDefault(); if (!live() || e.repeat) return; cov.key++; rot.key(sg, true); turn(sg); syncRot(); });
    c.on(window, 'keyup', e => { const sg = keySg(e); if (!sg) return; rot.key(sg, false); syncRot(); });
    c.on(window, 'blur', () => { rot.key(1, false); rot.key(-1, false); endDrag(); });
    optBtns.forEach(b => c.on(b, 'pointerenter', e => { if (live() && e.pointerType === 'mouse') snd('hover'); }));

    /* ---------- 등장: 팔레트가 내려앉고 → 상자가 아래층부터 차례로 쌓임(이때는 시간이 흐르지 않음) ---------- */
    const order = BX.slice().sort((p, q) => p.b.gridZ - q.b.gridZ || p.b.gridY - q.b.gridY || p.b.gridX - q.b.gridX);
    const quick = !!(TS && TS.noIntro);
    let it = 0, kung = 9; const PAL_T = quick ? 0 : .3, GAP = quick ? 0 : .085, FALL = quick ? 0 : .2, INTRO = PAL_T + order.length * GAP + FALL + (quick ? .05 : .24);
    palG.position.y = quick ? 0 : .9; let palLanded = quick;
    order.forEach((o, k) => { o.drop = PAL_T + k * GAP; });
    c.pause(true); snd('start'); if (!quick) FX.talk(me, ['제가 적을게요!', '하나씩 세 봐요!', '실사 시작해요!'][seed % 3], 1.5);
    const begin = () => { st.phase = 'play'; c.pause(false); optBtns.forEach(b => b.disabled = false); syncRot(); if (!quick) { FX.pop('실사 시작!', 744, 156, '#ffe07a', 24); bossSay('뒤쪽도 잘 보게.', 'idle', 1.7); } };
    const landed = o => { const last = o === order[order.length - 1], [x, y] = at(o, 0, -HF, HF * .7); o.sq = 1; puff(pufO, x, y, last ? 12 : 8, last ? 150 : 105, last ? 22 : 16, .85); FX.kick(last ? 6 : 2.2); halo(x, y, SC * .7, SC * .7 * sinE, '255,240,200', .35); if (last) { snd('last'); halo(SW / 2, FCY, RAD * SC * 1.25, RAD * SC * 1.25 * sinE, '255,226,150', .7); puff(pufU, SW / 2, FCY + RAD * SC * sinE * .8, 12, 260, 24, .8); kung = 0; } else snd('stack', o.b.gridZ * 3 + (order.indexOf(o) % 3)); };

    /* ---------- 정답 고르기 → 스캐너 레이저 · 펼치기 · 하나씩 세기 · 총합 · 결과 ---------- */
    let exT = -1, scanT = -1, endT = 0, resT = -1, cntPop = 0, shot = null, ansX = 0, stX = 636, stY = 132, totT = -1;
    const nums = [];
    const proj = v => { const p = v.clone().project(cam); return [(p.x + 1) / 2 * SW, (1 - p.y) / 2 * SH]; };
    const topOf = o => { const v = o.m.position.clone(); v.y += .5; pile.updateMatrixWorld(true); return proj(v.applyMatrix4(pile.matrixWorld)); };
    /* 펼친 상자의 번호끼리 28px 이상 떨어지는 가장 가까운 방향(없으면 가장 덜 겹치는 방향) */
    let turnA = 0, turnD = 0;
    const exPos = deg => { const a = deg * Math.PI / 180, s = Math.sin(a), k = Math.cos(a); return BX.map(o => { const e = o.ex; return proj(tmp.set(e.x * k + e.z * s, e.y, e.z * k - e.x * s)); }); };
    const bestTurn = () => { let bd = -1, br = 0; for (let i = 0; i <= 18; i++) for (const s of i ? [1, -1] : [1]) { const P = exPos(rot.angle + s * i * 5); let d = 99; for (let p = 0; p < P.length; p++) for (let q = 0; q < p; q++) d = Math.min(d, Math.hypot(P[p][0] - P[q][0], P[p][1] - P[q][1])); d = Math.min(d, 28); if (d > bd + .5) { bd = d; br = s * i * 5; } } return br; };
    /* v = 고른 수, 시간이 다 됐으면 null */
    function choose(v) {
      if (!live()) return;
      const late = v == null, bi = GN.options.indexOf(v), btn = late ? null : optBtns[bi], ok = v === N, bx = btn ? midX(btn) : 0; ansX = midX(optBtns[GN.options.indexOf(N)]);
      st.chosen = v; st.result = ok ? 'win' : 'fail'; st.phase = 'reveal'; endT = 0; c.pause(true); endDrag(); rot.stop(); syncRot(); snd('pick');
      wrap.classList.add('done'); ctl.querySelectorAll('button').forEach(b => b.disabled = true);
      optBtns.forEach(b => { b.disabled = true; if (b !== btn) b.classList.add('dim'); });
      if (btn) { btn.classList.add('sel'); FX.ring(bx, 474, 46, '140,230,255'); FX.burst2(bx, 470, 16, '#a8ecff', 170); FX.talk(me, `${v}개로 적었어요!`, 1.3); bossSay('어디, 세어 보지.', 'sus', 1.8); }
      else { timeEl.textContent = '⏱ 0.0'; FX.kick(6); FX.pop('시간 끝!', 744, 162, '#ff9a8a', 26); FX.talk(me, '앗, 시간이…', 1.4); FX.markOf(me, '!', 1.4); bossSay('아직도 세고 있나?', 'angry', 2); }
      c.after(90, () => { scanT = 0; snd('laser'); }); c.after(260, () => { turnA = rot.angle; turnD = bestTurn(); exT = 0; snd('lift'); });
      /* 번호 매기기: 아래층부터, 화면 왼쪽부터 */
      const per = clamp(1300 / N, 118, 165);
      c.after(760, () => {
        const P = exPos(turnA + turnD), seq = BX.map((o, i) => ({ o, p: P[i] })).sort((p, q) => p.o.b.gridZ - q.o.b.gridZ || p.p[0] - q.p[0]);
        /* 도장과 합계 글자는 다 펼친 상자에 닿지 않는 자리에 */ { const an = (turnA + turnD) * Math.PI / 180, s = Math.sin(an), cs = Math.cos(an), Q = [-.47, -.16, .16, .47], pts = []; for (const o of BX) for (const dx of Q) for (const dy of Q) for (const dz of Q) { const X = o.ex.x + dx, Z = o.ex.z + dz; pts.push(proj(tmp.set(X * cs + Z * s, o.ex.y + dy, Z * cs - X * s))); }
          let bn = 1e9; for (const [x, y] of [[636, 132], [288, 132], [636, 102], [288, 102], [258, 410], [590, 410], [426, 424]]) { const n = pts.filter(p => Math.abs(p[0] - x) < 130 && Math.abs(p[1] - y) < 46).length; if (n < bn) { bn = n; stX = x; stY = y; } } }
        seq.forEach((s, k) => c.after(k * per, () => { const over = !late && k + 1 > v;
          const n = h('div', { class: 'iv-num' + (over ? ' miss' : k === N - 1 ? ' last' : '') }, String(k + 1)), [x, y] = s.p; n.style.left = Math.round(x) + 'px'; n.style.top = Math.round(y) + 'px';
          numLayer.append(n); nums.push(n); st.counted = k + 1; cntPop = 1; s.o.lit = 1; s.o.hop = 1; s.o.bad = over ? 1 : 0; shot = { x, y, t: 0, bad: over }; FX.ring(x, y, 30, over ? '255,110,90' : '140,255,180'); FX.burst2(x, y - 10, 7, over ? '#ff8a70' : '#b8ffcc', 110); snd(over ? 'over' : 'tick', k); if (over && k === v) { FX.markOf(me, '?!', 1.6); bossSay('더 있는데?', 'sus', 1.4); } }));
        c.after(N * per + 130, () => { snd('total'); totT = 0; if (!ok) optBtns.forEach((x, i) => { if (GN.options[i] === N) x.classList.add('ans'); }); });
        c.after(N * per + 560, () => { resT = 0; if (btn) { btn.classList.remove('sel'); btn.classList.add(ok ? 'ok' : 'ng'); btn.append(h('i', null, ok ? '✓' : '✗')); }
          snd(ok ? 'win' : 'fail'); FX.flash2(ok ? 'ok' : 'bad');
          if (ok) { FX.party(SW / 2, 250, 90); FX.burst2(SW / 2, 250, 34, '#ffd36b', 330); FX.burst2(bx, 474, 20, '#a4f5b0', 220); halo(SW / 2, FCY, RAD * SC * 1.5, RAD * SC * 1.5 * sinE, '255,224,120', .8); BX.forEach((o, i) => c.after(i * 60, () => { o.hop = 1; o.lit = .8; })); FX.talk(me, '딱 맞아요!', 9); FX.markOf(me, '♪', 9); bossSay('음, 정확하군!', 'shock', 9); c.after(420, () => FX.hop(me, 130)); c.after(800, () => FX.hop(me, 110)); }
          else { FX.kick(13); FX.papers(SX + 30, 300, 14, 260); FX.talk(me, late ? '다 못 셌어요…' : '수량이 안 맞아요…', 9); FX.markOf(me, '?!', 9); bossSay(late ? '시간 다 됐네!' : '다시 세 보게!', 'angry', 9); } });
        c.after(N * per + 760, () => { snd('stamp'); FX.kick(ok ? 5 : 8); FX.burst2(stX, stY - 4, 16, ok ? '#a4f5b0' : '#ff9a8a', 220); });
        c.after(N * per + 2250, () => { st.phase = 'done'; if (ok) c.win(); else { st.why = late ? `제한 시간이 끝났습니다.\n상자는 모두 ${N}개였습니다.` : `상자는 ${N}개인데 ${v}개로 적었습니다.\n${v < N ? `뒤에 가려진 상자까지 세어야 합니다. (${N - v}개 빠짐)` : `한 상자를 두 번 세지 않게 살펴보세요. (${v - N}개 많음)`}`; c.fail(st.why); } });
      });
    }

    /* ---------- 창고마다 다른 공기(3D 아래에만 그려 상자를 가리지 않음) ---------- */
    let t = 0, flashL = 0, nextL = 3 + Math.random() * 3; const drips = MAP.id === 'D12' ? [{ x: 196, y: 262, t: 0, s: 1.5 }, { x: 676, y: 296, t: .7, s: 1.9 }] : [], WIN = [80, 280, 504, 704];
    if (MAP.id === 'A01') for (let i = 0; i < 7; i++) leaves.push({ x: Math.random() * SW, y: 210 + Math.random() * 250, v: 26 + Math.random() * 30, ph: Math.random() * 6, c: ['#d8903a', '#b86a2a', '#8aa84a'][i % 3] });
    if (MAP.id === 'E05') for (let i = 0; i < 5; i++) leaves.push({ x: 60 + i * 180, y: 60 + Math.random() * 380, v: 24 + Math.random() * 14, ph: Math.random() * 6 });
    const glow = (k, x, y, r, a, ry) => { u.globalAlpha = Math.max(0, Math.min(1, a)); u.drawImage(k, x - r, y - (ry || r), r * 2, (ry || r) * 2); u.globalAlpha = 1; };
    const motes = (col, n, x0, x1, y0, y1, up, s) => { u.fillStyle = col; u.beginPath(); for (let i = 0; i < n; i++) { const p = FX.amb[i % 26], hh = y1 - y0, x = x0 + ((p.x * 7.3 + i * .137) % 1) * (x1 - x0) + Math.sin(t * .8 + p.ph + i) * 10, y = y0 + (((p.y * 5.1 + i * .091) * hh + t * p.v * up) % hh + hh) % hh, z = s * (.6 + (i % 3) * .3); u.rect(x, y, z, z); } u.fill(); };
    const air = dt => {
      TH0.lamp.forEach(([x, y], i) => { const fl = MAP.id === 'E05' && i && (t % 5.3) < .5 ? .35 + .65 * Math.abs(Math.sin(t * 40)) : .92 + .08 * Math.sin(t * 2.3 + i * 2); u.globalAlpha = Math.min(1, TH0.a * 2.2 * fl); u.drawImage(coneK, x - 100, y, 200, 170); glow(warmK, x, y + 4, 34, .8 * fl, 16); });
      if (MAP.id === 'B03') { motes('rgba(255,238,200,.75)', 20, 170, 336, 80, 230, 1, 2.2); motes('rgba(255,238,200,.75)', 20, 518, 684, 80, 230, 1, 2.2); motes('rgba(255,244,220,.34)', 24, 0, SW, 210, 540, -.6, 2);
        /* 뒤쪽을 지나가는 지게차 */ const x = (t * 84) % 1250 - 130, y = 168 + Math.round(Math.sin(t * 16) * .8); if (x < SW + 90) { glow(warmK, x + 122, y + 40, 62, .55, 20); u.globalAlpha = .3; u.fillStyle = '#000'; u.beginPath(); u.ellipse(x + 52, y + 58, 46, 5, 0, 0, 7); u.fill(); u.globalAlpha = 1; u.drawImage(liftK, x, y, 96, 62); if (Math.sin(t * 7) > 0) glow(redK, x + 52, y + 4, 22, .55); } }
      else if (MAP.id === 'A01') { u.globalAlpha = .75 + .2 * Math.sin(t * .7); u.drawImage(beamK, 0, 192, SW, 360); u.globalAlpha = 1; motes('rgba(255,246,206,.8)', 40, 130, 760, 200, 500, -.8, 2.3); for (const p of leaves) { p.x += p.v * dt; p.y += Math.sin(t * 2 + p.ph) * 10 * dt; if (p.x > SW + 12) { p.x = -12; p.y = 210 + Math.random() * 250; } u.save(); u.translate(p.x, p.y + Math.sin(t * 2.4 + p.ph) * 5); u.rotate(t * 1.6 + p.ph); u.scale(1, .4 + .6 * Math.abs(Math.sin(t * 2 + p.ph))); u.fillStyle = p.c; u.beginPath(); u.ellipse(0, 0, 6, 3, 0, 0, 7); u.fill(); u.restore(); } }
      else if (MAP.id === 'C07') { for (let i = 0; i < 9; i++) { const p = FX.amb[i], x = ((p.x * 1100 + t * (10 + i * 2.4) * (i & 1 ? 1 : -1)) % 1150 + 1150) % 1150 - 150; glow(mistK, x, 214 + (i % 5) * 72, 150 + p.y * 70, .34 + .1 * Math.sin(t * .6 + p.ph), 26 + (i % 3) * 9); } motes('rgba(255,255,255,.95)', 34, 0, SW, 60, 540, 1.6, 2.6); }
      else if (MAP.id === 'D12') { nextL -= dt; if (nextL <= 0) { flashL = .5; nextL = 4 + Math.random() * 4; c.after(420, () => snd('thunder')); } flashL = Math.max(0, flashL - dt); const fl = flashL > .42 || (flashL > .2 && flashL < .3) ? 1 : flashL * .5; for (const x of WIN) { u.save(); u.beginPath(); u.rect(x + 4, 64, 60, 32); u.clip(); if (fl > 0) { u.fillStyle = `rgba(210,226,255,${(fl * .7).toFixed(2)})`; u.fillRect(x, 60, 70, 40); } u.strokeStyle = 'rgba(190,212,255,.75)'; u.lineWidth = 1.4; u.beginPath(); for (let i = 0; i < 9; i++) { const p = FX.amb[(i + x) % 26], yy = 60 + ((p.y * 50 + t * 190) % 50), xx = x + 4 + p.x * 64; u.moveTo(xx, yy); u.lineTo(xx - 3, yy + 9); } u.stroke(); u.restore(); if (fl > 0) glow(mistK, x + 50, 170, 80, fl * .3, 110); }
        /* 새는 지붕: 물방울과 웅덩이 */ for (const p of drips) { p.t += dt; u.fillStyle = 'rgba(120,150,220,.3)'; u.beginPath(); u.ellipse(p.x, p.y, 32, 9, 0, 0, 7); u.fill(); u.strokeStyle = 'rgba(200,220,255,.35)'; u.lineWidth = 1.4; u.stroke(); if (p.t > p.s) { p.t = 0; halo(p.x, p.y, 24, 7, '200,222,255', .7); if (Math.random() < .5 && st.phase === 'play') snd('drip'); } const k = clamp((p.t - p.s + .5) / .5, 0, 1); if (k > 0) { u.fillStyle = 'rgba(210,228,255,.9)'; u.beginPath(); u.ellipse(p.x, 50 + (p.y - 50) * k * k, 1.6, 4.5, 0, 0, 7); u.fill(); } } motes('rgba(255,226,160,.55)', 18, 150, 710, 90, 250, .8, 2); }
      else { motes('rgba(255,248,226,.6)', 38, 0, SW, 60, 540, .7, 2.1); for (const p of leaves) { p.y += p.v * dt; p.x += Math.sin(t * 1.6 + p.ph) * 34 * dt; if (p.y > 470) { p.y = 40; p.x = 60 + Math.random() * 730; } u.save(); u.globalAlpha = Math.min(1, (470 - p.y) / 40); u.translate(p.x, p.y); u.rotate(Math.sin(t * 1.6 + p.ph) * .6); u.scale(1, .45 + .55 * Math.abs(Math.cos(t * 1.3 + p.ph))); u.fillStyle = 'rgba(0,0,0,.22)'; u.fillRect(-6, -7, 16, 20); u.fillStyle = '#fffdf4'; u.fillRect(-8, -10, 16, 20); u.fillStyle = '#b4bac6'; for (let i = 0; i < 4; i++) u.fillRect(-5, -6 + i * 4, i === 3 ? 6 : 10, 1.4); u.restore(); } } };
    /* 냉장 창고: 직원 · 지부장의 입김 */
    const breath = () => { if (MAP.id !== 'C07') return; const b = t % 2.6; if (b > .9) return; const k = b / .9; for (const [x, y, s, a] of [[SX + 26, 312, 1, .8], [744, 306, -1, .7]]) { const r = 6 + k * 14; g.globalAlpha = a * (1 - k); g.drawImage(mistK, x + s * k * 24 - r, y - k * 12 - r * .7, r * 2, r * 1.4); } g.globalAlpha = 1; };

    /* ---------- 바닥: 살펴본 방향 고리 · 모서리 빛 궤적 · 화살표 ---------- */
    const SEG = 36, seen = new Uint8Array(SEG), hist = [], RG = RAD + .24, CORN = [[1, 1], [1, -1], [-1, 1], [-1, -1]].map(([x, z]) => [x * PWW / 2 * 1.06, z * PDD / 2 * 1.06]); let nSeen = 0, full = false, spin = 0;
    const markSeen = () => { const a = ((-rot.angle % 360) + 360) % 360; for (let d = -20; d <= 20; d += 5) { const i = Math.floor((((a + d) % 360 + 360) % 360) / 10) % SEG; if (!seen[i]) { seen[i] = 1; nSeen++; } } if (nSeen >= SEG && !full) { full = true; snd('round'); halo(SW / 2, FCY, RG * SC, RG * SC * sinE, '255,224,120', .8); FX.ring(72, 84, 60, '255,224,120'); FX.talk(me, '사방을 다 봤어요!', 1.6); } };
    const floorFx = dt => { const an = pile.rotation.y, rx = RG * SC, ry = rx * sinE, cx = SW / 2, end = st.phase !== 'play';
      /* 고리: 팔레트와 함께 돌고, 앞쪽(보는 쪽)이 칠해짐 */ for (const on of [0, 1]) { if (end && !on) continue; u.beginPath(); for (let i = 0; i < SEG; i++) { if (seen[i] !== on) continue; const a0 = Math.PI / 2 - (i * Math.PI / 18 + an) - .02, a1 = a0 - Math.PI / 18 + .04; u.moveTo(cx + Math.cos(a0) * rx, FCY + Math.sin(a0) * ry); u.ellipse(cx, FCY, rx, ry, 0, a0, a1, true); } u.lineCap = 'butt'; if (on) { u.strokeStyle = full ? 'rgba(255,220,100,.3)' : 'rgba(120,230,255,.26)'; u.lineWidth = 12; u.stroke(); u.strokeStyle = full ? '#ffe07a' : 'rgba(150,240,255,.95)'; } else u.strokeStyle = 'rgba(20,24,40,.34)'; u.lineWidth = 4; u.stroke(); }
      /* 모서리 궤적 */ if (hist.length > 1 && !end) { const man = Math.min(1, spin / 90), n = hist.length, B = 4; for (const pass of [0, 1]) for (let b = 0; b < B; b++) { const i0 = Math.floor(b * (n - 1) / B), i1 = Math.floor((b + 1) * (n - 1) / B); if (i1 <= i0) continue; u.beginPath(); for (const [x, z] of CORN) for (let i = i0; i <= i1; i++) { const s = Math.sin(hist[i][1]), co = Math.cos(hist[i][1]), X = cx + (x * co + z * s) * SC, Y = FYy(z * co - x * s); if (i === i0) u.moveTo(X, Y); else u.lineTo(X, Y); } const k = (b + 1) / B; u.lineCap = 'round'; u.strokeStyle = man > .5 ? `rgba(255,${pass ? '226,130' : '190,60'},${((pass ? 1 : .42) * k).toFixed(2)})` : `rgba(235,246,255,${((pass ? .5 : .16) * k).toFixed(2)})`; u.lineWidth = (pass ? 2 + man * 3 : 8 + man * 11) * k; u.stroke(); }
        if (man > .75 && Math.random() < dt * 30) { const [x, z] = CORN[Math.floor(Math.random() * 4)], s = Math.sin(an), co = Math.cos(an); puff(pufU, cx + (x * co + z * s) * SC, FYy(z * co - x * s), 1, 50, 10, .5); } }
      /* 돌리는 쪽 화살표 */ chev.t += dt; if (chev.t < .6) { const k = chev.t / .6; for (let i = 0; i < 4; i++) { const a = Math.PI / 2 - chev.sg * (.15 + i * .2 + k * .5); u.save(); u.translate(cx + Math.cos(a) * rx * 1.09, FCY + Math.sin(a) * ry * 1.09); u.rotate(Math.atan2(-Math.cos(a) * ry * chev.sg, Math.sin(a) * rx * chev.sg)); u.globalAlpha = Math.min(1, (1 - k) * 2) * (1 - i * .16); u.lineCap = 'round'; u.lineJoin = 'round'; u.beginPath(); u.moveTo(-6, -9); u.lineTo(5, 0); u.lineTo(-6, 9); u.strokeStyle = '#4a2e08'; u.lineWidth = 10; u.stroke(); u.strokeStyle = '#ffdc60'; u.lineWidth = 5; u.stroke(); u.restore(); } } };
    const haloFx = dt => { for (let i = halos.length - 1; i >= 0; i--) { const p = halos[i]; p.t += dt; if (p.t > p.L) { halos.splice(i, 1); continue; } const k = p.t / p.L, e = 1 - (1 - k) * (1 - k); u.strokeStyle = `rgba(${p.col},${(1 - k).toFixed(3)})`; u.lineWidth = 6 * (1 - k) + 1; u.beginPath(); u.ellipse(p.x, p.y, p.rx * (.5 + e * .6), p.ry * (.5 + e * .6), 0, 0, 7); u.stroke(); } };
    const raysU = (rgb, a, w) => { u.save(); u.translate(SW / 2, 262); u.rotate(t * .5); u.fillStyle = `rgba(${rgb},${a})`; u.beginPath(); for (let i = 0; i < w; i++) { const z = i * Math.PI * 2 / w; u.moveTo(0, 0); u.lineTo(Math.cos(z - .11) * 760, Math.sin(z - .11) * 760); u.lineTo(Math.cos(z + .11) * 760, Math.sin(z + .11) * 760); } u.fill(); u.restore(); };

    /* ---------- 스캐너 화면 · 경광등 ---------- */
    const panel = () => { const cx = 72, end = st.phase === 'reveal' || st.phase === 'done', bad = resT >= 0 && st.result === 'fail', ok = resT >= 0 && st.result === 'win';
      if (!end) { const p = nSeen / SEG; TX(g, full ? '사방 확인 완료' : '살펴본 방향', cx, 73, 12, full ? '#ffe07a' : '#8affb0'); for (let i = 0; i < 12; i++) { g.fillStyle = i < Math.floor(p * 12 + .001) ? (full ? '#ffe07a' : '#5ff09a') : 'rgba(110,255,170,.16)'; g.fillRect(22 + i * 8.5, 86, 6.5, 12); } }
      else { TX(g, ok ? '수량 일치' : bad ? (st.chosen == null ? '시간 초과' : `적은 수 ${st.chosen}개`) : st.counted ? '세는 중' : '스캔 중', cx, 72, 12, bad ? '#ff9a8a' : '#8affb0'); if (st.counted) TX(g, (bad ? '실제 ' : '') + st.counted + '개', cx, 92, Math.round(20 + cntPop * 6), bad ? '#ff6a5a' : ok ? '#ffe07a' : '#7dffa6'); else { g.fillStyle = '#5ff09a'; g.fillRect(24 + (Math.sin(t * 9) * .5 + .5) * 80, 84, 16, 14); } }
      g.globalAlpha = end && resT < 0 ? 1 : .35 + .25 * Math.sin(t * 3); g.drawImage(bad ? redK : greenK, lensX - 17, lensY - 17, 34, 34); g.globalAlpha = 1; };
    const beacon = () => { const x = 824, y = 90, bad = st.result === 'fail' && resT >= 0, ok = st.result === 'win' && resT >= 0, soon = FX.isHurry() && st.phase === 'play', on = bad || ok || (soon && Math.sin(t * 9) > 0), a = t * 7; if (bad) { g.save(); g.beginPath(); g.rect(0, 46, SW, SH); g.clip(); g.translate(x, y - 8); for (const s of [0, Math.PI]) { g.fillStyle = 'rgba(255,60,40,.2)'; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(a + s - .17) * 1000, Math.sin(a + s - .17) * 1000); g.lineTo(Math.cos(a + s + .17) * 1000, Math.sin(a + s + .17) * 1000); g.fill(); } g.restore(); }
      if (on) { g.globalAlpha = ok ? .8 : .6 + .4 * Math.sin(t * 14); g.drawImage(ok ? greenK : redK, x - 46, y - 54, 92, 92); g.globalAlpha = 1; } g.beginPath(); g.moveTo(x - 12, y + 2); g.lineTo(x - 12, y - 9); g.arc(x, y - 9, 12, Math.PI, 0); g.lineTo(x + 12, y + 2); g.closePath(); g.fillStyle = ok ? '#5fe07c' : on ? '#ff5240' : '#a83a34'; g.fill(); g.strokeStyle = '#14161e'; g.lineWidth = 2.4; g.stroke(); g.fillStyle = 'rgba(255,255,255,.6)'; g.beginPath(); g.ellipse(x - 5, y - 11, 2.4, 5, .4, 0, 7); g.fill(); };

    /* ---------- 매 프레임 ---------- */
    let beatN = 99, hurrySaid = false, prevA = rot.angle, tfWas = '';
    c.frame(dt0 => {
      const dt = dt0 / (c.speed || 1);   /* 회전은 규정대로 30°/s(지부장 속도 판단과 무관) */
      const ending = st.phase === 'reveal' || st.phase === 'done';
      t += dt; rotSndT -= dt; bSayT = Math.max(0, bSayT - dt); bFaceT -= dt; cntPop = Math.max(0, cntPop - dt * 7); if (ending) endT += dt; if (resT >= 0) resT += dt;
      FX.beginFrame(dt, st.phase !== 'play', 5); FX.clean(); FX.actorStep(me, dt);
      u.setTransform(UK, 0, 0, UK, 0, 0); u.clearRect(0, 0, SW, SH);
      if (st.phase === 'intro') {
        it += dt;
        if (!palLanded) { const k = Math.min(1, it / Math.max(.01, PAL_T)); palG.position.y = .9 * (1 - k * k); if (k >= 1) { palLanded = true; palG.position.y = 0; snd('pallet'); FX.kick(6); puff(pufU, SW / 2, FCY + RAD * SC * sinE * .7, 16, 300, 26, .9); halo(SW / 2, FCY, RAD * SC * 1.2, RAD * SC * 1.2 * sinE, '255,240,210', .5); } }
        for (const o of order) { if (it < o.drop) continue; const k = Math.min(1, (it - o.drop) / Math.max(.01, FALL)); if (!o.m.visible) o.m.visible = true;
          o.m.position.y = o.home.y + 2.2 * (1 - k * k); if (k >= 1 && !o.landed) { o.landed = true; o.m.position.y = o.home.y; if (!quick) { pile.updateMatrixWorld(true); landed(o); } } }
        if (it >= INTRO) { for (const o of order) { o.m.visible = true; o.m.position.y = o.home.y; } palG.position.y = 0; begin(); }
      } else if (st.phase === 'play') {
        if (!c.over) rot.update(dt); syncRot(); markSeen();
        farT -= dt; if (farT <= 0) { farT = 2.5 + Math.random() * 3; if (!c.over) snd('far'); }
      }
      if (exT >= 0 && exT < 1) { exT = Math.min(1, exT + dt / .42); const e = 1 - Math.pow(1 - exT, 3); for (const o of BX) o.m.position.lerpVectors(o.home, o.ex, e); rot.angle = turnA + turnD * e; }
      for (const o of BX) { if (o.sq > 0) { o.sq = Math.max(0, o.sq - dt / .16); const s = Math.sin(o.sq * Math.PI) * .13; o.m.scale.set(1 + s * .5, 1 - s, 1 + s * .5); if (exT < 0) o.m.position.y = o.home.y - s * HF; } if (o.hop > 0 && exT >= 1) { o.hop = Math.max(0, o.hop - dt / .3); o.m.position.y = o.ex.y + Math.sin(o.hop * Math.PI) * .13; } if (o.lit > 0) o.lit = Math.max(0, o.lit - dt / .5); }
      { let d = rot.angle - prevA; d -= Math.round(d / 360) * 360; prevA = rot.angle; spin += (Math.abs(d) / Math.max(.004, dt) - spin) * Math.min(1, dt * 10); }
      pile.rotation.y = rot.angle * Math.PI / 180; pile.updateMatrixWorld(true); hist.push([t, pile.rotation.y]); while (hist.length > 2 && t - hist[0][0] > .42) hist.shift();
      setLoop(gFan, ending ? .025 : .05); setLoop(gHum, .012);
      const rem = Math.max(0, (c.limit - c.elapsed()) / 1000);
      if (!ending) { timeEl.textContent = '⏱ ' + rem.toFixed(1); timeEl.classList.toggle('warn', rem <= 5); }
      if (st.phase === 'play' && !c.over) { const b = Math.ceil(rem); if (rem <= 5 && b < beatN) { beatN = b; snd('beat'); } if (rem <= 5 && !hurrySaid) { hurrySaid = true; FX.talk(me, '서둘러요!', 1.3); FX.markOf(me, '!', 1.3); bossSay('시간 없네, 김사원.', 'smug', 1.6); } if (rem <= .07) choose(null); }
      /* 조명 반응 */ const lp = st.result === 'fail' && resT >= 0 ? .55 + .45 * Math.sin(t * 9) : 0, wp = st.result === 'win' && resT >= 0 ? Math.min(1, resT * 3) : 0; hemi.color.copy(hemi0); if (lp) hemi.color.lerp(hemiR, lp * .8); if (wp) hemi.color.lerp(hemiG, wp * .5); spot.intensity = LT[2] * (1 + cntPop * .35 + wp * .5 - (scanT >= 0 ? .2 : 0));

      /* 아래 캔버스 */ air(dt); if (wp) { raysU('255,224,120', (.3 * wp).toFixed(2), 13); glow(goldK, SW / 2, 270, 330, .55 * wp, 260); } if (lp) glow(redK, SW / 2, 290, 420, .3 * lp + .1, 260); if (st.phase !== 'intro') floorFx(dt); haloFx(dt); puffFx(u, pufU, dt); if (kung < .8) { kung += dt; const k = Math.min(1, kung / .1); u.globalAlpha = clamp((.8 - kung) * 4, 0, 1); for (const s of [-1, 1]) OT(u, '쿵!', SW / 2 + s * (RAD * SC + 24), FCY - 26, Math.round(34 - 8 * k), '#ffffff', 5); u.globalAlpha = 1; } u.clearRect(6, 46, 160, 72); u.clearRect(BX0 + 1, BY0 - 1, 140, 88);

      /* 3D */ const sh = FX.off(), tf = sh ? `translate(${sh[0]}px,${sh[1]}px)` : ''; if (tfWas !== tf) { tfWas = tf; for (const e of [hdEl, uEl, GL.domElement]) e.style.transform = tf; }
      GL.render(scene, cam);

      /* 위 캔버스 */
      if (st.phase === 'intro' && !quick) { g.lineCap = 'round'; for (const o of order) { if (!o.m.visible || o.landed) continue; const [x, y] = at(o, 0, HF, 0); g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 3; g.beginPath(); for (const dx of [-.34, 0, .34]) { g.moveTo(x + dx * SC, y - 10); g.lineTo(x + dx * SC, y - 44 - Math.abs(dx) * 40); } g.stroke(); } }
      puffFx(g, pufO, st.phase === 'play' ? dt * 5 : dt);
      for (const o of BX) if (o.lit > 0) glowBox(o, o.bad ? '255,96,76' : wp ? '255,226,120' : '130,255,175', o.lit * .8); else if (o.bad && resT >= 0) glowBox(o, '255,96,76', .34 + .22 * Math.sin(t * 8));
      if (scanT >= 0) { scanT += dt / .56; if (scanT >= 1) scanT = -1; else { const y = 78 + scanT * 386, x0 = SW / 2 - RAD * SC * 1.12, x1 = SW / 2 + RAD * SC * 1.12; g.fillStyle = 'rgba(110,255,160,.13)'; g.beginPath(); g.moveTo(lensX, lensY); g.lineTo(x0, y); g.lineTo(x1, y); g.fill(); g.fillStyle = 'rgba(110,255,160,.16)'; g.fillRect(x0, y - 34, x1 - x0, 34); g.lineCap = 'round'; for (const [w, a] of [[14, .28], [6, .6], [2.4, 1]]) { g.strokeStyle = `rgba(${a === 1 ? '240,255,246' : '110,255,160'},${a})`; g.lineWidth = w; g.beginPath(); g.moveTo(x0, y); g.lineTo(x1, y); g.stroke(); } for (const o of BX) if (!o.swept && at(o, 0, 0, 0)[1] < y) { o.swept = true; o.lit = .75; } if (Math.random() < dt * 60) FX.burst2(x0 + Math.random() * (x1 - x0), y, 1, '#c8ffda', 60); } }
      if (shot) { shot.t += dt; const k = shot.t / .2; if (k < 1) { const co = shot.bad ? '255,110,90' : '120,255,170'; g.lineCap = 'round'; for (const [w, a] of [[9, .25], [3, .8]]) { g.strokeStyle = `rgba(${co},${(a * (1 - k)).toFixed(2)})`; g.lineWidth = w; g.beginPath(); g.moveTo(lensX, lensY); g.lineTo(shot.x, shot.y); g.stroke(); } } else shot = null; }
      beacon(); FX.sheetFx(dt); panel();
      bossUp += ((resT >= 0 ? 8 : 0) - bossUp) * Math.min(1, dt * 7); const face = bFaceT > 0 ? bFace : FX.isHurry() ? 'smug' : drag || (st.phase === 'play' && !rot.isAuto()) ? 'sus' : 'idle'; FX.bossBehind(face, BX0, BY0, Math.round(bossUp));
      FX.person(me.sid, me.x, me.foot, Math.round(me.j), SHP); breath();
      if (me.markT > 0) OT(g, me.mark, me.x + 46, me.foot - 132 - me.j, 22, /[?!]/.test(me.mark) ? '#ff9a8a' : '#ffd36b', 5);
      if (me.sayT > 0) FX.bubble(me.say, me.x, me.foot - 186 - Math.round(me.j), 13, '#fffdf6', 6, 250);
      if (bSayT > 0) FX.bubble(bSay, BX0 + 68, 200, 13, '#fff4d8', 600);
      if (totT >= 0 && resT < .2) { totT += dt; const zk = 1 + .35 * Math.max(0, 1 - totT / .14), zw = 206 * zk, zh = 54 * zk; FX.RR(g, stX - zw / 2, stY - zh / 2, zw, zh, 14, 'rgba(14,18,34,.86)', st.result === 'win' ? '#5fe07c' : '#ffd36b', 3); OT(g, `모두 ${N}개!`, stX, stY + 1, Math.round(33 * zk), st.result === 'win' ? '#8affa0' : '#ffe07a', 6); }
      FX.drawFx(dt);
      if (resT >= 0) { const ok = st.result === 'win'; FX.stamp(ok ? '실사 완료!' : st.chosen == null ? '시간 초과!' : '수량 불일치!', ok, stX, stY, resT - .2); if (!ok) OT(g, '정답', ansX, 462 + Math.round(Math.sin(t * 7) * 3), 19, '#8affa0', 5); }
      g.textAlign = 'left';
    });
    GL.render(scene, cam);

    /* 테스트용 */
    window.__toegun = window.__toegun || {};
    window.__toegun.cubes = {
      st: () => ({ st: st.result ? (st.result === 'win' ? 'won' : 'fail') : 'play', t: +t.toFixed(2), endT: +endT.toFixed(2), resT: +resT.toFixed(2), stamp: [stX, stY], tier: c.tier, speed: c.speed, ready: st.phase !== 'intro', staff: me.sid, seen: nSeen, full,
        phase: st.phase, answer: N, options: GN.options.slice(), chosen: st.chosen, result: st.result, counted: st.counted, nums: nums.length, dk, seed, map: MAP.id, mapName: MAP.name,
        pattern: { id: PAT.patternId, name: PAT.name, variant: PAT.variant, pallet: PAT.palletSize, grid: PAT.heightGrid, diff: PAT.difficulty, maxH: PAT.maxH }, vis: GN.vis.ok, minAngles: GN.vis.minAngles,
        meshes: BX.filter(o => o.m.visible && o.m.parent === pile).length, boxes: GN.boxes.map(b => [b.gridX, b.gridY, b.gridZ, b.textureKey]),
        angle: +rot.angle.toFixed(2), auto: rot.auto, isAuto: rot.isAuto(), dir: rot.dir, stopped: rot.stopped, spun: +rot.spun.toFixed(1), S: +SC.toFixed(2), limit: c.limit, elapsed: c.elapsed(), over: c.over, cov,
        loops: loops.length, looks: GN.looks }),
      rot, pick: v => { const i = GN.options.indexOf(v); if (i >= 0) optBtns[i].click(); return i; },
      proj: () => BX.map(o => topOf(o).map(Math.round)), btns: { L: btnL, A: btnA, R: btnR, Z: btnZ }, canvas: GL.domElement };
    c.cleanup(() => { window.__cubesLast = { st: st.result ? (st.result === 'win' ? 'won' : 'fail') : 'play', map: MAP.id, why: st.why, relax: !!c.relax, t: +t.toFixed(2), answer: N, chosen: st.chosen, diff: PAT.difficulty, pat: PAT.patternId }; if (window.__toegun && window.__toegun.cubes) delete window.__toegun.cubes; });
  } });
