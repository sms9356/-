/* ==== 탕비실 커피 심부름(pour) v7.4 리마스터 — OFFICE COFFEE BREAK · 판정은 PO_DATA 데이터(화면 아님) ==== */
const PO_BAG = { map: [], lastMap: -1, disp: [], lastDisp: -1 };
/* WebGL이 없을 때 쓰는 예전 2D 판(규칙 동일: 3잔 · 누르고 떼면 판정 · 틀리면 바로 실패) */
function pourOld(root, c) {
    const k = KD(root, c), g = k.g, need = 3, tol = c.relax ? 5 : 3.4, CX = 106, BOT = 118, IH = 58;
    const bg = DOT.pre(q => { DOT.wall(q, 0, 104); DOT.win(q, 162, 22, 34, 26); q.fillStyle = '#8a6243'; q.fillRect(0, 104, 213, 33); q.fillStyle = '#b98a5e'; q.fillRect(0, 104, 213, 5); q.fillStyle = '#cda273'; q.fillRect(0, 104, 213, 1);
      DOT.bev(q, 82, 14, 48, 32, '#c9d0dc'); DOT.bev(q, 88, 19, 36, 10, '#2B3A55'); q.fillStyle = '#B8402F'; q.fillRect(92, 22, 5, 4); q.fillStyle = '#9fd4ff'; q.fillRect(115, 22, 5, 4); q.fillStyle = '#8a94a6'; q.fillRect(101, 46, 10, 6); q.fillStyle = '#241C1A'; q.fillRect(104, 52, 4, 2);
      q.drawImage(SQ.plant, 18, 94); DOT.bev(q, 40, 92, 14, 12, '#F2BB66'); q.fillStyle = '#B8402F'; q.fillRect(43, 95, 8, 2); q.drawImage(SQ.cup, 176, 96); });
    let n = 0, lv = 0, tgt = 0, state = 'wait', hold = 0, flash = 0;
    const next = () => { lv = 0; tgt = irand(20, 46); state = 'wait'; k.hud(`커피 ${n} / ${need}`); }; next();
    const half = r => 13 + r / IH * 6;
    c.frame(dt => {
      const on = (k.down || k.key.Space) && state !== 'done';
      if (on) { state = 'pour'; lv += (22 + n * 7) * dt; hold += dt; if (hold > .08) { hold = 0; tone(260 + lv * 9, .05, 'sine', .02); } }
      else if (state === 'pour') { state = 'done'; const d = lv - tgt;
        if (Math.abs(d) <= tol) { n++; sfx.ok(); flash = .4; k.fx.add(CX, BOT - lv, ['#FFFDF8', '#F2BB66'], 12, 50); k.hud(`커피 ${n} / ${need}`); if (n >= need) c.after(380, () => c.win()); else c.after(700, next); }
        else { c.fail(d < 0 ? '물이 모자랍니다.\n표시선에 닿기 전에 손을 뗐습니다.' : '물이 너무 많습니다.\n표시선을 넘겨 싱거워졌습니다.'); return; } }
      if (lv > IH - 3) { c.fail('물이 넘쳐 탕비실이 물바다가 됐습니다.'); return; }
      flash = Math.max(0, flash - dt);
      g.drawImage(bg, 0, 0);
      if (on) { g.fillStyle = '#9fd4ff'; g.fillRect(CX - 1, 54, 2, BOT - lv - 54); g.fillStyle = '#FFFDF8'; g.fillRect(CX - 1, 54 + (Math.floor(performance.now() / 60) % 6), 1, 3); }
      for (let r = 0; r <= IH; r++) { const hw = Math.round(half(r)), y = BOT - r; g.fillStyle = '#241C1A'; g.fillRect(CX - hw - 1, y, hw * 2 + 2, 1); g.fillStyle = r < 4 ? '#7a5a44' : r < lv ? (r > lv - 2 ? '#c98a4a' : '#9a5f2c') : '#FFFDF8'; g.fillRect(CX - hw, y, hw * 2, 1); if (r >= lv) { g.fillStyle = '#e9dcc3'; g.fillRect(CX + hw - 3, y, 3, 1); } }
      g.fillStyle = '#241C1A'; g.fillRect(CX - 15, BOT + 1, 30, 1); g.fillRect(CX - 21, BOT - IH - 1, 42, 2);
      g.fillStyle = flash ? '#3D755D' : '#B8402F'; for (let x = -Math.round(half(tgt)); x < half(tgt); x += 4) g.fillRect(CX + x, BOT - tgt, 2, 1);
      const bx = CX + 24; g.fillStyle = '#3D755D'; g.fillRect(bx, Math.round(BOT - tgt - tol), 3, Math.round(tol * 2)); g.fillStyle = '#241C1A'; g.fillRect(bx + 3, BOT - tgt, 4, 1); k.txt('여기', bx + 20, BOT - tgt + 4, '#241C1A');
      if (lv > 4 && !on) { g.fillStyle = 'rgba(255,253,248,.6)'; const t = performance.now() / 300; for (let i = 0; i < 3; i++) g.fillRect(CX - 8 + i * 8 + Math.round(Math.sin(t + i) * 2), BOT - IH - 8 - ((t * 6 + i * 5) % 10), 1, 3); }
      k.fx.draw(g, dt);
    });
}
add({ id: 'pour', name: '탕비실 커피 심부름', cmd: '표시선까지만 뜨거운 물을 부어라!', hint: '누르고 있으면 물이 나옵니다 · 떼는 순간 판정 · 커피 3잔 완성!', boss: '커피 세 잔 타 오게. 물은 딱 표시선까지.', time: 16, need: 15, lv: 1, icon: '☕',
  setup(root, c) {
    /* v7.4: 규칙(16초 · 3잔 · 누르는 동안 물 · 떼는 순간 판정 · 한 번 틀리면 실패)은 그대로. 정수기 5 · 컵 10 · 탕비실 5 · 변칙 8을 3D로.
       컵 교체(약 1초)와 시작 연출 동안은 시계가 멈춤. 수위·표시선은 같은 3D 좌표(PO_DATA 컵 단면)로 그림. WebGL이 없으면 예전 2D 판. */
    const T = window.THREE, D = PO_DATA, A = PO_ART, TST = window.__pourTest || null;
    if (!T || !K3 || (TST && TST.flat)) return pourOld(root, c);
    let RR; try { RR = new T.WebGLRenderer({ antialias: true, alpha: true }); } catch (e) { return pourOld(root, c); }
    if (!document.getElementById('po-css')) document.head.append(h('style', { id: 'po-css' }, POUR_CSS));
    const SW = 852, SH = 548, low = !!(TST && TST.low);
    const dk = TST && TST.diff || D.diffOf(c.tier, c.relax, Math.random()), DF = D.DIFF[dk];
    const seed = TST && TST.seed != null ? TST.seed : (Math.random() * 4294967296) >>> 0;
    const mi = TST && TST.map != null ? TST.map : D.bagNext(PO_BAG.map, 5, PO_BAG.lastMap, Math.random); PO_BAG.lastMap = mi;
    const di = TST && TST.disp != null ? TST.disp : D.bagNext(PO_BAG.disp, 5, PO_BAG.lastDisp, Math.random); PO_BAG.lastDisp = di;
    const G = D.generate(seed, dk, Object.assign({ relax: !!c.relax }, TST || {}, { disp: di }));
    const MAP = D.MAPS[mi], DISP = D.DISP[di], TH = A.TH[MAP.id];
    const el = (tag, cls, kids) => h(tag, { class: cls }, kids);
    const cov = { snd: {}, key: 0, mouse: 0, touch: 0, btn: 0, cancel: 0, rel: 0 };
    const st = { phase: 'intro', n: 0, ci: 0, grades: [], result: null, why: null };

    /* ---------- 소리 16(음소거 연동, 공통 배경음은 그대로) ---------- */
    let nb = null;
    const nbuf = () => { if (!actx) return null; if (nb) return nb; const n = actx.sampleRate * 2; nb = actx.createBuffer(1, n, actx.sampleRate); const d = nb.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; return nb; };
    const noise = (sec, type, f, vol, when) => { if (opt.muted || !actx) return; try { const s = actx.createBufferSource(), fl = actx.createBiquadFilter(), gg = actx.createGain(), t0 = actx.currentTime + (when || 0); s.buffer = nbuf(); fl.type = type; fl.frequency.value = f; gg.gain.setValueAtTime(vol, t0); gg.gain.exponentialRampToValueAtTime(.0001, t0 + sec); s.connect(fl); fl.connect(gg); gg.connect(out()); s.start(t0); s.stop(t0 + sec + .05); } catch (e) {} };
    const SND = {
      start: () => { tone(523, .07, 'triangle', .035); tone(659, .07, 'triangle', .03, .07); tone(784, .1, 'triangle', .03, .14); },
      press: () => { tone(1500, .025, 'square', .02); noise(.03, 'highpass', 3500, .04); },
      release: () => { tone(900, .025, 'square', .018); noise(.025, 'highpass', 3000, .03); },
      preheat: () => { noise(.35, 'bandpass', 2400, .04); tone(180, .3, 'sine', .02); },
      pourOn: () => { noise(.12, 'bandpass', 900, .09); tone(320, .05, 'sine', .02); },
      pourOff: () => noise(.1, 'lowpass', 700, .06),
      drip: () => tone(1400 + Math.random() * 500, .04, 'sine', .03),
      cupIn: () => noise(.22, 'bandpass', 600, .06),
      place: () => { tone(220, .06, 'sine', .06); noise(.05, 'lowpass', 500, .1); },
      line: () => { tone(660, .05, 'triangle', .03); tone(880, .06, 'triangle', .03, .06); },
      event: () => { tone(988, .07, 'square', .025); tone(740, .09, 'square', .025, .09); },
      perfect: () => [1046, 1318, 1568, 2093].forEach((f, i) => tone(f, .09, 'triangle', .04, i * .06)),
      great: () => { tone(880, .08, 'triangle', .04); tone(1318, .12, 'triangle', .04, .07); },
      fail: () => { tone(330, .14, 'sawtooth', .05); tone(247, .24, 'sawtooth', .05, .14); },
      overflow: () => { noise(.6, 'lowpass', 900, .14); tone(160, .4, 'sawtooth', .04); },
      stir: () => { for (let i = 0; i < 3; i++) tone(2400 + i * 300, .03, 'sine', .025, i * .09); },
      win: () => [523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, .1, 'triangle', .045, i * .08)),
      stamp: () => noise(.09, 'lowpass', 420, .13) };
    const snd = (k, a) => { cov.snd[k] = (cov.snd[k] || 0) + 1; SND[k](a); };
    /* 물 붓는 소리: 걸러진 잡음 — 컵이 찰수록 높아짐(귀로도 수위를 느낌) · 정수기 웅웅 */
    const loops = []; let gPour = null, fPour = null, gHum = null;
    try { if (actx) {
      const s = actx.createBufferSource(), fl = actx.createBiquadFilter(), g1 = actx.createGain(); s.buffer = nbuf(); s.loop = true; fl.type = 'bandpass'; fl.frequency.value = 500; fl.Q.value = 2.2; g1.gain.value = 0; s.connect(fl); fl.connect(g1); g1.connect(out()); s.start(); loops.push(s); gPour = g1; fPour = fl;
      const o = actx.createOscillator(), g2 = actx.createGain(); o.type = 'sine'; o.frequency.value = 62; g2.gain.value = 0; o.connect(g2); g2.connect(out()); o.start(); loops.push(o); gHum = g2;
    } } catch (e) {}
    c.cleanup(() => { for (const s of loops) { try { s.stop(); } catch (e) {} } });
    const setLoop = (g, v, k) => { if (!g) return; try { g.gain.setTargetAtTime(opt.muted || c.over ? 0 : v, actx.currentTime, k || .04); } catch (e) {} };

    /* ---------- 카메라: 정면에서 조금 위 · 자동 회전 없음 · 판 내내 고정 ---------- */
    const cam = new T.PerspectiveCamera(25, SW / SH, .1, 60);
    cam.position.set(0, 2.25, 7.6); cam.lookAt(0, 1.02, 0); cam.updateMatrixWorld(true);
    const proj = v => { const p = v.clone().project(cam); return [(p.x + 1) / 2 * SW, (1 - p.y) / 2 * SH]; };
    const yC = proj(new T.Vector3(0, 0, -1.6))[1];

    /* ---------- 화면 ---------- */
    const bgEl = h('canvas', { class: 'po-bg', width: SW, height: SH }); bgEl.getContext('2d').drawImage(A.bg(MAP.id, { yC }), 0, 0);
    RR.setPixelRatio(low ? 1 : clamp((window.devicePixelRatio || 1) * Math.min(innerWidth / 1280, innerHeight / 720), 1, 2));
    RR.setSize(SW, SH, false); RR.setClearColor(0x000000, 0); RR.domElement.className = 'po-3d';
    RR.outputEncoding = T.sRGBEncoding; RR.toneMapping = T.ACESFilmicToneMapping; RR.toneMappingExposure = TH.exposure; RR.shadowMap.enabled = !low; RR.shadowMap.type = T.PCFSoftShadowMap;
    const timeEl = el('div', 'po-time', '⏱ 16.0');
    const cups3 = [0, 1, 2].map(() => h('i')), cntB = h('b', null, '커피 0 / 3');
    const cardN = h('small', null, '1번째 잔'), cardB = h('b', null, ''), cardC = h('span', { class: 'po-chip calm' }, '변칙 없음');
    const hereEl = el('div', 'po-here off', [h('i'), h('b', null, '여기')]), warnEl = el('div', 'po-warn', '넘친다!'), evEl = el('div', 'po-ev', ''), gradeEl = el('div', 'po-grade', '');
    const holdBtn = h('button', { type: 'button', class: 'po-hold', disabled: true }, ['꾹 누르기', h('small', null, '누르는 동안 물 · 떼면 판정 · Space')]);
    const msgEl = el('div', 'po-msg', '정수기 준비 중…');
    const wrap = el('div', 'po lock', [bgEl, RR.domElement,
      el('div', 'po-top', [el('div', 'po-logo', [h('b', null, '지력상사'), h('span', null, '탕비실 커피 심부름')]), el('div', 'po-mis', [h('b', null, '표시선까지만 뜨거운 물을 부어라!'), h('span', null, '누르고 있으면 물이 나옵니다 · 떼는 순간 판정 · 커피 3잔 완성!')]), el('div', 'po-tag', MAP.name), timeEl]),
      el('div', 'po-cnt', [cntB, ...cups3]), el('div', 'po-card', [cardN, cardB, cardC]), hereEl, warnEl, evEl, gradeEl, msgEl, el('div', 'po-bar', [holdBtn])]);
    root.append(wrap);
    c.cleanup(() => { try { RR.dispose(); RR.forceContextLoss(); } catch (e) {} });

    /* ---------- 3D: 조명 · 조리대 ---------- */
    const scene = new T.Scene(), lin = K3.lin, trash = [];
    const keep = o => { trash.push(o); return o; };
    try { const ev = low ? null : K3.env(RR); if (ev) scene.environment = keep(ev); } catch (e) {}
    scene.add(new T.HemisphereLight(new T.Color(TH.amb[1]), new T.Color(TH.amb[2]), TH.amb[0]));
    const key = new T.DirectionalLight(new T.Color(TH.key[1]), TH.key[0]); key.position.set(-3.5, 7, 5); scene.add(key);
    if (!low) { key.castShadow = true; key.shadow.mapSize.set(1024, 1024); Object.assign(key.shadow.camera, { left: -4, right: 4, top: 4, bottom: -2, near: 1, far: 20 }); key.shadow.bias = -.0006; key.shadow.normalBias = .02; key.shadow.radius = 3; }
    const fill = new T.DirectionalLight(new T.Color(TH.fill[1]), TH.fill[0]); fill.position.set(4, 3, 3); scene.add(fill);
    const texOf = (cnv, o) => { const t = new T.CanvasTexture(cnv); t.encoding = T.sRGBEncoding; t.anisotropy = 4; if (o && o.rep) { t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(o.rep[0], o.rep[1]); } return keep(t); };
    const M = (col, o) => keep(new T.MeshStandardMaterial(Object.assign({ color: lin(col), roughness: .6, metalness: 0 }, o)));
    const mesh = (geo, mat, x, y, z, par, sh) => { const m = new T.Mesh(geo, mat); m.position.set(x || 0, y || 0, z || 0); if (sh !== false) m.castShadow = m.receiveShadow = !low; (par || scene).add(m); return m; };
    const box = (w, hh, d) => keep(new T.BoxGeometry(w, hh, d));
    const cyl = (rt, rb, hh, n, open) => keep(new T.CylinderGeometry(rt, rb, hh, n || 32, 1, !!open));
    const rbox = (w, hh, d, r) => K3.rgeo(w, hh, d, r, 3);
    /* 조리대(윗면 y = 0) */
    const ctTop = M('#ffffff', { map: texOf(A.counterTop(MAP.id), { rep: [2, 1] }), roughness: TH.counter === 'marble' ? .25 : .55 });
    const ctFront = M('#ffffff', { map: texOf(A.counterFront(MAP.id), { rep: [2, 1] }), roughness: .7 });
    const ct = mesh(box(14, 1.4, 3.4), [ctFront, ctFront, ctTop, ctFront, ctFront, ctFront], 0, -.7, -.1); ct.castShadow = false;
    mesh(box(14, .05, .06), M(TH.counter === 'marble' ? '#d8d8d4' : '#3a2a1e', { roughness: .4 }), 0, -.02, 1.6, null, false);

    /* ---------- 정수기 5종(공통 기준점: 노즐 물 나오는 점 · 물받이 · 컵 놓는 자리) ---------- */
    const NOZ = new T.Vector3(0, 1.47, 0), CUPY = .075;
    const disp = new T.Group(); scene.add(disp);
    const DSN = {
      steel: { body: M('#c9cdd2', { metalness: .85, roughness: .32 }), trim: M('#8d949c', { metalness: .9, roughness: .25 }), w: 1.38, r: .05, ped: M('#2a2d33', { roughness: .4 }) },
      home:  { body: M('#f4f6f8', { roughness: .28 }), trim: M('#9fd4f5', { roughness: .3 }), w: 1.34, r: .16, ped: M('#dfe6ee', { roughness: .35 }) },
      black: { body: M('#16171b', { roughness: .18, metalness: .2 }), trim: M('#c9a24a', { metalness: .9, roughness: .25 }), w: 1.24, r: .06, ped: M('#0c0c0f', { roughness: .3 }) },
      touch: { body: M('#eceff3', { roughness: .45 }), trim: M('#5b6675', { roughness: .4, metalness: .3 }), w: 1.36, r: .1, ped: M('#c9d0d8', { roughness: .4 }) },
      retro: { body: M('#efe2c2', { roughness: .4 }), trim: M('#d6dbe0', { metalness: .95, roughness: .18 }), w: 1.36, r: .12, ped: M('#b8402f', { roughness: .45 }) } }[DISP.id];
    const BW = DSN.w;
    mesh(rbox(BW, 1.6, .74, DSN.r), DSN.body, 0, .8, -.92, disp);                                  /* 뒤 몸통(아래) */
    mesh(rbox(.13, 1.58, .66, .05), DSN.body, -BW / 2 + .065, .79, -.27, disp); mesh(rbox(.13, 1.58, .66, .05), DSN.body, BW / 2 - .065, .79, -.27, disp); /* 양옆 볼 */
    mesh(rbox(BW, .98, 1.48, DSN.r), DSN.body, 0, 2.02, -.55, disp);                               /* 위 머리(패널 · 노즐) */
    mesh(box(BW - .26, 1.5, .02), DSN.ped, 0, .78, -.55, disp);                                     /* 컵 자리 안쪽 벽 */
    const pW = BW - .2, pH = .64, panelM = keep(new T.MeshStandardMaterial({ map: texOf(A.panel(DISP.id)), roughness: .3, transparent: true }));
    const panel = mesh(keep(new T.PlaneGeometry(pW, pH)), panelM, 0, 2.02, .195, disp, false);
    if (DISP.id === 'steel' || DISP.id === 'black') { mesh(box(BW + .01, .035, 1.49), DSN.trim, 0, 1.55, -.55, disp); mesh(box(BW + .01, .035, .75), DSN.trim, 0, .03, -.92, disp); }
    if (DISP.id === 'retro') { /* 위에 큰 물통(반투명 파랑) */
      const bot = keep(new T.MeshPhysicalMaterial({ color: lin('#7fc4ff'), roughness: .08, transmission: 0, transparent: true, opacity: .55, metalness: 0 }));
      mesh(cyl(.42, .42, .9, 40), bot, 0, 3.0, -.62, disp); mesh(cyl(.16, .42, .22, 40), bot, 0, 2.48, -.62, disp); mesh(cyl(.43, .43, .05, 40), DSN.trim, 0, 2.53, -.62, disp);
      mesh(cyl(.36, .36, .7, 40), M('#3f9ae0', { transparent: true, opacity: .5, roughness: .1 }), 0, 2.88, -.62, disp, false); }
    if (DISP.id === 'touch') { const scr = mesh(keep(new T.PlaneGeometry(pW * .42, pH * .3)), keep(new T.MeshBasicMaterial({ color: 0x7ef0c8, transparent: true, opacity: .0, toneMapped: false })), 0, 2.02 + pH * (.5 - 60 / 256), .197, disp, false); scr.userData.glow = 1; }
    /* 버튼(누르는 동안 온수 버튼 불빛) · 상태등 */
    const BY = { steel: 118, home: 118, retro: 118, black: 140, touch: 165 }[DISP.id];
    const toPan = (px, py) => [(px / 512 - .5) * pW, 2.02 + (.5 - py / 256) * pH];
    const btnGeo = DISP.id === 'touch' ? cyl(.075, .075, .012, 28) : DISP.id === 'retro' ? cyl(.08, .09, .07, 28) : rbox(.2, .13, .06, .03);
    const hotM = M('#e5533d', { emissive: lin('#ff3a20'), emissiveIntensity: 0, roughness: .35 }), coldM = M('#2f7fd8', { emissive: lin('#2a7fff'), emissiveIntensity: .05, roughness: .35 });
    const [hx, hy] = toPan(136, BY), [cx2] = toPan(376, BY);
    const hotB = mesh(btnGeo, hotM, hx, hy, .215, disp); const coldB = mesh(btnGeo, coldM, cx2, hy, .215, disp);
    if (DISP.id === 'touch' || DISP.id === 'retro') { hotB.rotation.x = coldB.rotation.x = Math.PI / 2; }
    const ledM = keep(new T.MeshBasicMaterial({ color: 0x45e07a, toneMapped: false })); const [lx, ly] = toPan(256, DISP.id === 'touch' ? 150 : BY);
    const led = mesh(keep(new T.SphereGeometry(.028, 16, 10)), ledM, lx, ly, .21, disp, false);
    const ledGlow = K3.glow(0x45e07a, .28, .5); ledGlow.position.set(lx, ly, .23); disp.add(ledGlow);
    /* 노즐 */
    mesh(cyl(.075, .075, .06, 24), DSN.trim, 0, 1.53, 0, disp); mesh(cyl(.042, .052, .1, 24), DSN.trim, 0, 1.46 + .04, 0, disp); mesh(cyl(.03, .03, .02, 16), M('#222', { roughness: .5 }), 0, 1.445, 0, disp, false);
    /* 물받이(구멍 뚫린 스테인리스) */
    const trayM = M('#ffffff', { map: texOf(A.tray()), metalness: .7, roughness: .3 });
    { const sm = M('#9aa2ab', { metalness: .8, roughness: .3 }); mesh(box(1.1, .07, 1.0), [sm, sm, trayM, sm, sm, sm], 0, .035, -.02, disp); }
    /* 옆면 로고 스티커 · 점검표 */
    const logM = keep(new T.MeshStandardMaterial({ map: texOf(A.label('log')), roughness: .8 }));
    const logP = mesh(keep(new T.PlaneGeometry(.42, .21)), logM, -BW / 2 - .002, .95, -.8, disp, false); logP.rotation.y = -Math.PI / 2;

    /* ---------- 소품(지도마다 다른 조합) · 완성 컵 쟁반 ---------- */
    const PROPS = {
      base:    [['bean', -1.15, -.82], ['stack', -1.75, -.8], ['mix', -2.35, -.72], ['coaster', -1.65, .95], ['kettle', 2.3, -1.32], ['stir', .98, -1.36]],
      cafe:    [['syrup', -1.12, -.85], ['milk', -1.7, -.8], ['bean', -2.3, -.72], ['spoon', -1.6, .95], ['sugar', 2.3, -1.32], ['stack', .98, -1.36]],
      retro:   [['kettle', -1.2, -.85], ['tea', -1.85, -.78], ['sugar', -2.4, -.7], ['tissue', -1.7, .95], ['mix', 2.3, -1.32], ['mugs', .98, -1.36]],
      night:   [['mix', -1.2, -.84], ['tissue', -1.85, -.8], ['mugs', -2.4, -.72], ['spoon', -1.6, .95], ['stack', 2.3, -1.32], ['stir', .98, -1.36]],
      morning: [['tea', -1.18, -.84], ['bean', -1.8, -.8], ['milk', -2.35, -.72], ['coaster', -1.65, .95], ['sleeves', 2.3, -1.32], ['syrup', .98, -1.36]] }[MAP.id];
    const glassM = keep(new T.MeshStandardMaterial({ color: lin('#e8f4f8'), roughness: .06, metalness: 0, transparent: true, opacity: .32 }));
    const PB = {
      bean: (g) => { mesh(cyl(.2, .2, .42, 32), glassM, 0, .21, 0, g); mesh(cyl(.185, .185, .32, 32), M('#4a2a14', { roughness: .85 }), 0, .17, 0, g); mesh(cyl(.21, .21, .07, 32), M('#3a2a22', { roughness: .5 }), 0, .45, 0, g);
        const lb = mesh(cyl(.202, .202, .14, 32, true), keep(new T.MeshStandardMaterial({ map: texOf(A.label('bean')), roughness: .7, side: T.FrontSide })), 0, .22, 0, g, false); lb.rotation.y = -Math.PI / 2; },
      stack: (g) => { mesh(cyl(.17, .17, .74, 28), M('#d6dbe0', { metalness: .8, roughness: .3 }), 0, .37, 0, g); for (let i = 0; i < 5; i++) mesh(cyl(.2, .19, .03, 28), M('#fbf8f2'), 0, .76 + i * .035, 0, g); },
      mix: (g) => { const mm = keep(new T.MeshStandardMaterial({ map: texOf(A.label('mix')), roughness: .7 })), pl = M('#e8b24a'); mesh(box(.5, .36, .28), [pl, pl, pl, pl, mm, pl], 0, .18, 0, g); for (let i = 0; i < 4; i++) { const s = mesh(box(.05, .2, .012), M(i % 2 ? '#c62f2a' : '#e8b24a'), -.15 + i * .1, .44, .05, g); s.rotation.z = (i - 1.5) * .15; } },
      coaster: (g) => { mesh(cyl(.26, .26, .025, 32), M('#8a5c3a', { roughness: .8 }), 0, .012, 0, g); mesh(cyl(.17, .16, .36, 32), M('#d8e4f0', { roughness: .3 }), 0, .205, 0, g); const hd = mesh(keep(new T.TorusGeometry(.09, .025, 10, 20, Math.PI)), M('#d8e4f0', { roughness: .3 }), .17, .21, 0, g); hd.rotation.z = -Math.PI / 2; mesh(cyl(.15, .15, .01, 28), M('#6b3f22'), 0, .37, 0, g, false); },
      kettle: (g) => { const pts = [[0, 0], [.26, 0], [.3, .06], [.3, .36], [.22, .48], [.08, .52], [0, .52]].map(p => new T.Vector2(p[0], p[1])); mesh(keep(new T.LatheGeometry(pts, 32)), M('#d6dbe0', { metalness: .9, roughness: .2 }), 0, 0, 0, g);
        const sp = mesh(cyl(.03, .05, .3, 12), M('#d6dbe0', { metalness: .9, roughness: .2 }), -.33, .3, 0, g); sp.rotation.z = Math.PI / 3.2; const hd = mesh(keep(new T.TorusGeometry(.16, .03, 10, 24, Math.PI)), M('#2a2a2e', { roughness: .4 }), 0, .52, 0, g); mesh(cyl(.06, .06, .05, 16), M('#2a2a2e'), 0, .54, 0, g); },
      stir: (g) => { mesh(cyl(.11, .1, .3, 24), M('#2B3A55', { roughness: .5 }), 0, .15, 0, g); for (let i = 0; i < 9; i++) { const s = mesh(box(.012, .42, .012), M(i % 3 ? '#c9a26a' : '#f4f4f4', { roughness: .7 }), (i % 3 - 1) * .04, .38, (Math.floor(i / 3) - 1) * .04, g); s.rotation.z = (i % 3 - 1) * .12; s.rotation.x = (Math.floor(i / 3) - 1) * .12; } },
      syrup: (g) => { const pts = [[0, 0], [.14, 0], [.15, .05], [.15, .42], [.08, .5], [.05, .56], [0, .56]].map(p => new T.Vector2(p[0], p[1])); mesh(keep(new T.LatheGeometry(pts, 28)), M('#3a1e10', { roughness: .15, transparent: true, opacity: .9 }), 0, 0, 0, g);
        mesh(cyl(.02, .02, .14, 10), M('#111'), 0, .63, 0, g); mesh(box(.14, .04, .05), M('#111'), .06, .71, 0, g); const lb = mesh(cyl(.152, .152, .16, 28, true), keep(new T.MeshStandardMaterial({ map: texOf(A.label('syrup')), roughness: .6 })), 0, .22, 0, g, false); lb.rotation.y = -Math.PI / 2; },
      milk: (g) => { const mm = keep(new T.MeshStandardMaterial({ map: texOf(A.label('milk')), roughness: .7 })), wh = M('#f6f8fb'); mesh(box(.28, .5, .28), [wh, wh, wh, wh, mm, mm], 0, .25, 0, g); const rf = mesh(keep(new T.CylinderGeometry(.0, .2, .14, 4, 1)), wh, 0, .57, 0, g); rf.rotation.y = Math.PI / 4; rf.scale.set(1, 1, .02 / .2 * 7); },
      sugar: (g) => { mesh(cyl(.16, .16, .26, 28), glassM, 0, .13, 0, g); for (let i = 0; i < 6; i++) mesh(box(.07, .07, .07), M('#ffffff', { roughness: .9 }), (i % 3 - 1) * .08, .05 + Math.floor(i / 3) * .075, (i % 2 - .5) * .06, g); mesh(cyl(.17, .17, .05, 28), M('#c0504d', { roughness: .4 }), 0, .285, 0, g); },
      tea: (g) => { const mm = keep(new T.MeshStandardMaterial({ map: texOf(A.label('tea')), roughness: .7 })), gr = M('#7fb069'); mesh(box(.46, .26, .2), [gr, gr, gr, gr, mm, gr], 0, .13, 0, g); },
      tissue: (g) => { const mm = keep(new T.MeshStandardMaterial({ map: texOf(A.label('tissue')), roughness: .8 })), bl = M('#e5eef7'); mesh(box(.5, .2, .26), [bl, bl, bl, bl, mm, bl], 0, .1, 0, g); const t = mesh(keep(new T.ConeGeometry(.08, .14, 4)), M('#ffffff', { roughness: .95 }), 0, .26, 0, g); t.rotation.y = .3; },
      spoon: (g) => { mesh(cyl(.24, .19, .03, 32), M('#f4f2ee', { roughness: .3 }), 0, .015, 0, g); const s = mesh(box(.34, .012, .035), M('#d6dbe0', { metalness: .9, roughness: .2 }), .02, .04, .02, g); s.rotation.y = .5; const b = mesh(keep(new T.SphereGeometry(.05, 16, 8)), M('#d6dbe0', { metalness: .9, roughness: .2 }), -.13, .04, -.07, g); b.scale.set(1, .3, .7); },
      mugs: (g) => { for (const [x, z, col] of [[-.12, 0, '#f2a7b8'], [.14, .06, '#9fd4f5']]) { mesh(cyl(.13, .12, .28, 28), M(col, { roughness: .3 }), x, .14, z, g); const hd = mesh(keep(new T.TorusGeometry(.07, .02, 8, 16, Math.PI)), M(col, { roughness: .3 }), x + .13, .15, z, g); hd.rotation.z = -Math.PI / 2; } },
      sleeves: (g) => { for (let i = 0; i < 6; i++) { const s = mesh(cyl(.2, .19, .1, 28, true), M('#c79a62', { roughness: .85, side: T.DoubleSide }), (i % 2) * .02, .05 + i * .03, 0, g); s.scale.set(1, .6, .55); } } };
    for (const [k, x, z] of PROPS) { const g = new T.Group(); g.position.set(x, 0, z); g.rotation.y = (x * 1.7) % .6 - .3; PB[k](g); scene.add(g); const sh = K3.ao(.7, .6, .35); sh.position.set(x, .003, z); scene.add(sh); }
    /* 완성 컵 쟁반 */
    const SLOT = [new T.Vector3(1.22, .045, -.02), new T.Vector3(1.98, .045, -.52)];
    mesh(rbox(1.72, .045, 1.12, .02), M(MAP.id === 'night' ? '#4a3a30' : '#a8744a', { roughness: .5 }), 1.62, .0225, -.27);

    /* ---------- 컵(PO_DATA 단면 그대로) ---------- */
    const tFoam = texOf(A.foam()), tStream = texOf(A.stream(), { rep: [1, 2] }), tSteam = texOf(A.steam());
    function buildCup(cup) {
      const cp = D.cupById(cup.cup), g = new T.Group(), H = D.innerH(cp), NS = 56, glass = !cp.opaque;
      const tx = A.cupTex(cp), tex = texOf(tx.c);
      /* 바깥 벽(바닥~입구 · 고르게 나눠서 텍스처 v = 높이 비율) */
      const op = []; for (let i = 0; i <= 24; i++) { const y = cp.h * i / 24; op.push(new T.Vector2(D.outerR(cp, y), y)); }
      const outGeo = keep(new T.LatheGeometry(op, NS, -Math.PI, Math.PI * 2));
      const outM = keep(glass ? new T.MeshStandardMaterial({ map: tex, color: lin('#ffffff'), transparent: true, roughness: .04, metalness: 0, envMapIntensity: 1.6, depthWrite: false })
        : new T.MeshStandardMaterial({ map: tex, transparent: true, alphaTest: .02, roughness: cp.kind === 'mug' ? .22 : .7, envMapIntensity: cp.kind === 'mug' ? 1 : .4 }));
      const outer = mesh(outGeo, outM, 0, 0, 0, g); outer.renderOrder = 2;
      /* 안쪽 벽: 먼 쪽만 보이게(BackSide) — 수위창 너머로 액체와 안쪽 벽이 보임 */
      const ip = []; for (let i = 0; i <= 16; i++) { const y = H * i / 16; ip.push(new T.Vector2(D.innerR(cp, y), cp.base + y)); }
      const inM = keep(glass ? new T.MeshStandardMaterial({ color: lin('#e8f4f8'), transparent: true, opacity: .26, roughness: .05, side: T.BackSide, depthWrite: false })
        : new T.MeshStandardMaterial({ color: lin(cp.inner), roughness: .75, side: T.BackSide }));
      const inner = mesh(keep(new T.LatheGeometry(ip, NS)), inM, 0, 0, 0, g, false); inner.receiveShadow = !low; inner.renderOrder = 1;
      const botM = glass ? keep(new T.MeshStandardMaterial({ color: lin('#dcecf2'), transparent: true, opacity: .45, roughness: .1 })) : inM.clone(); if (!glass) { botM.side = T.FrontSide; keep(botM); }
      const ib = mesh(keep(new T.CircleGeometry(D.innerR(cp, 0), NS)), botM, 0, cp.base + .001, 0, g, false); ib.rotation.x = -Math.PI / 2;
      if (glass) mesh(cyl(D.outerR(cp, 0) - .004, D.outerR(cp, 0) - .004, cp.base, NS), botM, 0, cp.base / 2, 0, g, false);
      else { const bb = mesh(keep(new T.CircleGeometry(D.outerR(cp, 0), NS)), M(cp.body), 0, .002, 0, g, false); bb.rotation.x = Math.PI / 2; }
      /* 입구 테두리 · 손잡이 */
      const rim = mesh(keep(new T.TorusGeometry(D.outerR(cp, cp.h) - cp.wall / 2, cp.kind === 'paper' ? .013 : Math.max(.012, cp.wall / 2), 8, NS)), glass ? M('#ffffff', { roughness: .05, transparent: true, opacity: .75 }) : M(cp.rim, { roughness: .4 }), 0, cp.h, 0, g); rim.rotation.x = Math.PI / 2;
      if (cp.handle) { const hd = mesh(keep(new T.TorusGeometry(.2, .05, 14, 28, Math.PI)), M(cp.body, { roughness: .22 }), D.outerR(cp, cp.h * .52) + .02, cp.h * .52, 0, g); hd.rotation.z = -Math.PI / 2; }
      /* 액체(옆면 + 윗면) — 매 프레임 높이만 바꿈 */
      const NL = 48, ROWS = 8, lp = new Float32Array((NL + 1) * (ROWS + 1) * 3), ln = new Float32Array(lp.length), idx = [];
      for (let j = 0; j < ROWS; j++) for (let i = 0; i < NL; i++) { const a = j * (NL + 1) + i, b = a + NL + 1; idx.push(a, a + 1, b, b, a + 1, b + 1); }
      const lg = new T.BufferGeometry(); lg.setAttribute('position', new T.BufferAttribute(lp, 3)); lg.setAttribute('normal', new T.BufferAttribute(ln, 3)); lg.setIndex(idx); keep(lg);
      const liqM = keep(new T.MeshStandardMaterial({ color: lin('#3a2010'), roughness: .25, metalness: 0, transparent: glass, opacity: glass ? .93 : 1 }));
      const side = mesh(lg, liqM, 0, 0, 0, g, false); side.visible = false;
      const capM = keep(new T.MeshStandardMaterial({ color: lin('#3a2010'), roughness: .15, metalness: 0 }));
      const cap = mesh(keep(new T.CircleGeometry(1, NL)), capM, 0, 0, 0, g, false); cap.rotation.x = -Math.PI / 2; cap.visible = false;
      const foamM = keep(new T.MeshBasicMaterial({ map: tFoam, transparent: true, opacity: 0, depthWrite: false }));
      const foamD = mesh(keep(new T.CircleGeometry(1, NL)), foamM, 0, 0, 0, g, false); foamD.rotation.x = -Math.PI / 2; foamD.visible = false;
      /* 믹스 가루(첫 물에 녹음) */
      const powder = mesh(keep(new T.ConeGeometry(.13, .06, 20)), M('#8a5a32', { roughness: .95 }), 0, cp.base + .03, 0, g, false); powder.scale.set(1, 1, 1);
      /* 표시선(빨간 점선 고리) — 액체와 같은 좌표 */
      const ring = new T.Group(); g.add(ring); const dashM = keep(new T.MeshBasicMaterial({ color: 0xff3426, toneMapped: false }));
      const NDA = 36; for (let i = 0; i < NDA; i++) { if (i % 3 === 2) continue; const d = new T.Mesh(box(1, 1, 1), dashM); d.userData.a = (i / NDA) * Math.PI * 2; ring.add(d); }
      const setRing = f => { const y = cp.base + H * f, r = D.outerR(cp, y) + .006, al = 2 * Math.PI * r / NDA * .98;
        ring.children.forEach(d => { const a = d.userData.a; d.position.set(Math.sin(a) * r, y, Math.cos(a) * r); d.rotation.y = a; d.scale.set(al, .024, .008); }); ring.userData.y = y; ring.userData.r = r; };
      /* 넘침(바깥으로 흘러내림) */
      const spill = mesh(keep(new T.LatheGeometry(op.map(p => new T.Vector2(p.x + .006, p.y)), NS)), keep(new T.MeshStandardMaterial({ color: lin('#8a5530'), roughness: .2, transparent: true, opacity: .0 })), 0, 0, 0, g, false); spill.visible = false;
      const setLevel = (f, col, foamA) => {
        const y1 = cp.base + H * Math.max(.0005, f), y0 = cp.base + .002, show = f > .004;
        side.visible = cap.visible = show; foamD.visible = show && foamA > .02;
        if (show) {
          for (let j = 0; j <= ROWS; j++) { const y = y0 + (y1 - y0) * j / ROWS, r = D.innerR(cp, y - cp.base) - .003;
            for (let i = 0; i <= NL; i++) { const a = i / NL * Math.PI * 2, k = (j * (NL + 1) + i) * 3; lp[k] = Math.sin(a) * r; lp[k + 1] = y; lp[k + 2] = Math.cos(a) * r; ln[k] = Math.sin(a); ln[k + 1] = 0; ln[k + 2] = Math.cos(a); } }
          lg.attributes.position.needsUpdate = true; lg.attributes.normal.needsUpdate = true; lg.computeBoundingSphere();
          const rt = D.innerR(cp, y1 - cp.base) - .003; cap.position.y = y1; cap.scale.set(rt, rt, 1); foamD.position.y = y1 + .002; foamD.scale.set(rt * .98, rt * .98, 1); foamM.opacity = foamA; }
        liqM.color.copy(col); capM.color.copy(col); };
      return { side, cap, inner, g, cp, H, setRing, setLevel, ring, dashM, outer, powder, spill, foamD, topY: () => cp.base + H, surfY: f => cp.base + H * f, rOut: y => D.outerR(cp, y), rIn: y => D.innerR(cp, y - cp.base) };
    }

    /* ---------- 물줄기 · 물방울 · 물결 · 김 ---------- */
    const streamM = keep(new T.MeshStandardMaterial({ map: tStream, color: lin('#eaf7ff'), transparent: true, opacity: .82, roughness: .05, metalness: 0, emissive: lin('#9fd4ff'), emissiveIntensity: .25, depthWrite: false }));
    const stream = mesh(cyl(1, 1, 1, 14, true), streamM, 0, 0, 0, scene, false); stream.visible = false; stream.renderOrder = 3;
    const drops = [], dropG = keep(new T.SphereGeometry(.014, 8, 6)), dropM = keep(new T.MeshStandardMaterial({ color: lin('#dff3ff'), roughness: .05, transparent: true, opacity: .85 }));
    for (let i = 0; i < 26; i++) { const m = mesh(dropG, dropM, 0, -5, 0, scene, false); m.visible = false; drops.push({ m, v: new T.Vector3(), life: 0, kind: 0 }); }
    const ripples = []; const ripG = keep(new T.RingGeometry(.8, 1, 40));
    for (let i = 0; i < 4; i++) { const m = mesh(ripG, keep(new T.MeshBasicMaterial({ color: 0xfff3e0, transparent: true, opacity: 0, depthWrite: false })), 0, -5, 0, scene, false); m.rotation.x = -Math.PI / 2; m.visible = false; ripples.push({ m, t: 1 }); }
    const steams = []; for (let i = 0; i < 9; i++) { const s = new T.Sprite(keep(new T.SpriteMaterial({ map: tSteam, transparent: true, opacity: 0, depthWrite: false }))); s.visible = false; scene.add(s); steams.push({ s, t: i / 9 }); }
    const puddle = mesh(keep(new T.CircleGeometry(1, 40)), keep(new T.MeshStandardMaterial({ color: lin('#8a5530'), roughness: .1, transparent: true, opacity: .85 })), 0, .072, 0, scene, false); puddle.rotation.x = -Math.PI / 2; puddle.visible = false;
    const spawnDrop = (x, y, z, vx, vy, vz, kind) => { const d = drops.find(o => o.life <= 0); if (!d) return; d.m.position.set(x, y, z); d.v.set(vx, vy, vz); d.life = 1.2; d.kind = kind || 0; d.m.visible = true; };

    /* ---------- 진행 상태 ---------- */
    const COL = { conc: lin('#2a160b'), mix: lin('#a8703f'), dark: lin('#3a2010') }, tmpC = new T.Color();
    let cur = null, P = null, cupObj = null, done = [];
    const ev0 = c2 => c2.event ? D.EV[c2.event] : null;
    const curCup = () => G.cups[st.ci];
    /* 입력 */
    const ptrs = new Set(); let keyOn = false, holdPrev = false, cancelled = false;
    const holding = () => keyOn || ptrs.size > 0;
    const canPour = () => st.phase === 'ready' || st.phase === 'pour';

    function setCard() {
      const cup = curCup(), cp = D.cupById(cup.cup), e = ev0(cup);
      cardN.textContent = `${st.ci + 1}번째 잔 · ${cp.opaque ? '수위창 확인' : '투명 컵'}`; cardB.textContent = cp.name + (cup.scale < 1 ? ' (작은 컵)' : cup.scale > 1 ? ' (큰 컵)' : '');
      cardC.textContent = e ? `⚠ ${e.name} · ${e.short}` : '변칙 없음'; cardC.className = 'po-chip ' + (e ? 'ev' : 'calm');
    }
    function updCount() { cntB.textContent = `커피 ${st.n} / 3`; cups3.forEach((x, i) => x.classList.toggle('on', i < st.n)); }
    const shown = { f: 0 };
    function mountCup(i) {
      const cup = G.cups[i]; cupObj = buildCup(cup); cupObj.g.scale.setScalar(cup.scale); scene.add(cupObj.g);
      P = D.newPour(cup); shown.f = P.f; cupObj.setRing(cup.target0 != null ? cup.target0 : cup.target); cupObj.ring.visible = false;
      cupObj.setLevel(P.f, cup.init > 0 ? COL.conc : COL.dark, 0); if (cup.init > 0) cupObj.powder.visible = false;
      cupObj.g.position.set(-3.6, CUPY, 0); return cupObj; }

    /* 컵 들어오기(시계 멈춤 · 입력 막음): 미끄러져 들어와 자리 잡고 → 표시선 → (선 변경 변칙이면 선이 옮겨 감) → 준비 */
    let anim = null, leave = null;
    function enter(i) {
      st.ci = i; st.phase = 'swap'; c.pause(true); wrap.classList.add('lock'); holdBtn.disabled = true; mountCup(i); setCard(); snd('cupIn');
      const cup = G.cups[i], e = ev0(cup); msgEl.textContent = '컵 놓는 중…';
      const quick = !!(TST && TST.noIntro);
      anim = { k: 'enter', t: 0, dur: quick ? .01 : .42, tgtT: cup.target0 != null ? (quick ? .01 : .38) : 0, e };
      if (e) { evEl.textContent = '⚠ ' + e.line; evEl.classList.add('on'); snd('event'); }
    }
    function ready() {
      st.phase = 'ready'; c.pause(false); wrap.classList.remove('lock'); holdBtn.disabled = false; msgEl.textContent = '누르고 있으면 물이 나옵니다 · 떼는 순간 판정';
      cupObj.setRing(curCup().target); hereEl.classList.remove('off', 'ok'); c.after(1600, () => evEl.classList.remove('on'));
      /* 컵이 들어오는 동안 누르고 있던 손은 무시: 한 번 떼고 다시 눌러야 붓기 시작 */
      ptrs.clear(); keyOn = false; holdPrev = false; cancelled = false; holdBtn.classList.remove('on'); }

    /* 판정(손을 뗀 그 순간의 수위) */
    function release() {
      const cup = curCup(), j = D.judge(cup, P.f, DF); st.grades.push({ cup: cup.cup, target: cup.target, f: +P.f.toFixed(4), grade: j.grade, d: +j.d.toFixed(4), ev: cup.event });
      st.phase = 'judge'; c.pause(true); wrap.classList.add('lock'); holdBtn.disabled = true; holdBtn.classList.remove('on');
      const pct = v => Math.round(v * 100);
      gradeEl.className = 'po-grade on ' + (j.ok ? (j.grade === 'PERFECT' ? 'p' : 'g') : 'f');
      gradeEl.replaceChildren(document.createTextNode(j.grade), h('small', null, `표시선 ${pct(cup.target)}% · 내 커피 ${pct(P.f)}%`));
      if (j.ok) {
        st.n++; updCount(); snd(j.grade === 'PERFECT' ? 'perfect' : 'great'); c.after(260, () => snd('stir')); cupObj.dashM.color.set(0x35d06a); hereEl.classList.add('ok');
        for (let i = 0; i < 14; i++) spawnDrop(cupObj.g.position.x, CUPY + cupObj.surfY(P.f) * cup.scale + .05, 0, (Math.random() - .5) * 1.4, 1 + Math.random() * 1.2, (Math.random() - .5) * .8, 2);
        if (st.n >= 3) { st.phase = 'end'; st.result = 'win'; msgEl.textContent = '지부장님께 가져가는 중…'; c.after(500, () => { gradeEl.classList.remove('on'); wrap.append(el('div', 'po-big ok', [h('b', null, '커피 3잔 완성!'), h('div', null, st.grades.map(x => x.grade).join(' · '))])); snd('win'); });
          c.after(1000, () => { snd('stamp'); wrap.append(el('div', 'po-stamp', [h('small', null, '지력상사 탕비실'), '심부름 완료', h('small', null, MAP.name)])); });
          c.after(1900, () => c.win()); }
        else c.after(320, () => { gradeEl.classList.remove('on'); leave = { t: 0, dur: .5, from: cupObj.g.position.clone(), to: SLOT[st.n - 1].clone(), obj: cupObj }; done.push(cupObj); hereEl.classList.add('off'); snd('cupIn'); c.after(240, () => enter(st.ci + 1)); });
      } else { snd('fail'); failOut(j.grade === 'UNDERFILL' ? '물이 모자랍니다.\n표시선에 닿기 전에 손을 뗐습니다.' : '물이 너무 많습니다.\n표시선을 넘겨 싱거워졌습니다.', j.grade); }
    }
    function failOut(why, grade) {
      st.phase = 'end'; st.result = 'fail'; st.why = grade; c.pause(true); wrap.classList.add('lock'); holdBtn.disabled = true; msgEl.textContent = '심부름 실패…';
      c.after(650, () => { gradeEl.classList.remove('on'); wrap.append(el('div', 'po-big ng', [h('b', null, grade === 'OVERFLOW' ? '물이 넘쳤습니다!' : grade === 'UNDERFILL' ? '물이 모자랍니다!' : '물이 너무 많습니다!'), h('div', null, why.replace('\n', ' '))])); });
      c.after(1500, () => c.fail(why)); }

    /* 입력: Space(자동 반복 무시) · 마우스/터치(포인터 하나로 묶음) · 창 밖에서 떼도 판정 · 취소/창 전환은 판정 없이 멈춤 */
    const isSpace = e => e.code === 'Space' || e.key === ' ';
    c.on(window, 'keydown', e => { if (!isSpace(e)) return; e.preventDefault(); if (e.repeat || keyOn) return; if (!canPour()) return; keyOn = true; cov.key++; });
    c.on(window, 'keyup', e => { if (!isSpace(e)) return; e.preventDefault(); keyOn = false; });
    const down = e => { if (e.button > 0) return; if (!canPour() || c.over) return; if (ptrs.has(e.pointerId)) return; ptrs.add(e.pointerId); e.pointerType === 'touch' ? cov.touch++ : cov.mouse++; if (e.currentTarget === holdBtn) cov.btn++; try { e.currentTarget.setPointerCapture(e.pointerId); } catch (er) {} e.preventDefault(); };
    const up = e => { if (ptrs.delete(e.pointerId)) cov.rel++; };
    const cancel = e => { if (ptrs.delete(e.pointerId)) { cancelled = true; cov.cancel++; } };
    c.on(holdBtn, 'pointerdown', e => { e.stopPropagation(); down(e); }); c.on(wrap, 'pointerdown', down);
    c.on(window, 'pointerup', up); c.on(window, 'pointercancel', cancel); c.on(holdBtn, 'lostpointercapture', e => { if (ptrs.has(e.pointerId)) { /* 떼기는 window pointerup이 처리 */ } });
    c.on(window, 'blur', () => { if (keyOn || ptrs.size) { cancelled = true; cov.cancel++; } keyOn = false; ptrs.clear(); });
    c.on(document, 'visibilitychange', () => { if (document.hidden && (keyOn || ptrs.size)) { cancelled = true; cov.cancel++; keyOn = false; ptrs.clear(); } });
    c.on(holdBtn, 'contextmenu', e => e.preventDefault());

    /* ---------- 매 프레임 ---------- */
    let t = 0, ripT = 0, streamTop = NOZ.y, streamOn = false, dripQ = [], pourSndOn = false, steamA = 0, overT = -1;
    const autoCfg = TST && TST.auto ? Object.assign({ react: 0, lead: 0, start: .25 }, TST.auto) : null; let autoT = 0, autoSeen = -1;
    c.pause(true); snd('start');
    const quick = !!(TST && TST.noIntro);
    let introT = 0; disp.position.y = 0;
    st.phase = 'intro';
    c.frame(dt0 => {
      const dt = dt0; t += dt;
      /* 시작: 정수기 켜짐 → 첫 컵 */
      if (st.phase === 'intro') { introT += dt; ledM.color.set(introT % .3 < .15 ? 0x45e07a : 0x1a5a2c); if (introT > (quick ? 0 : .55)) { ledM.color.set(0x45e07a); enter(0); } }
      /* 컵 들어오기/나가기 */
      if (anim) { anim.t += dt / (c.speed || 1);
        if (anim.k === 'enter') { const u = Math.min(1, anim.t / anim.dur), e = 1 - Math.pow(1 - u, 3); cupObj.g.position.x = -3.6 * (1 - e); cupObj.g.position.y = CUPY + Math.sin(u * Math.PI) * .05;
          if (u >= 1 && !anim.placed) { anim.placed = true; cupObj.g.position.set(0, CUPY, 0); snd('place'); cupObj.ring.visible = true; snd('line'); }
          if (anim.placed) { const cup = curCup(); if (anim.tgtT > 0) { anim.lt = (anim.lt || 0) + dt / (c.speed || 1); const v = Math.min(1, anim.lt / anim.tgtT), ee = v * v * (3 - 2 * v); cupObj.setRing(cup.target0 + (cup.target - cup.target0) * ee); if (v >= 1) { anim = null; ready(); } }
            else { anim.hold = (anim.hold || 0) + dt / (c.speed || 1); if (anim.hold > (quick ? 0 : .12)) { anim = null; ready(); } } } }
      }
      if (leave) { leave.t += dt / (c.speed || 1); const u = Math.min(1, leave.t / leave.dur), e = u * u * (3 - 2 * u); leave.obj.g.position.lerpVectors(leave.from, leave.to, e); leave.obj.g.position.y += Math.sin(u * Math.PI) * .12; if (u >= 1) { leave.obj.ring.visible = false; leave = null; } }

      /* 붓기 */
      const on = holding() && canPour() && !c.over;
      if (autoCfg && canPour() && !c.over) { const cup = curCup(); autoT += dt;
        if (st.phase === 'ready' && autoT > autoCfg.start) { keyOn = true; autoSeen = -1; }
        if (st.phase === 'pour') { if (autoSeen < 0 && P.f >= cup.target - autoCfg.lead) autoSeen = 0; if (autoSeen >= 0) { autoSeen += dt; if (autoSeen >= autoCfg.react) keyOn = false; } } }
      else autoT = 0;
      if (canPour()) {
        const cup = curCup(), was = P.on;
        if (on) { if (st.phase === 'ready') { st.phase = 'pour'; snd('press'); if (cup.preheat > 0 && P.wait < cup.preheat) snd('preheat'); } D.stepPour(P, cup, true, dt); }
        else if (st.phase === 'pour') {
          D.stepPour(P, cup, false, dt);
          if (cancelled) { st.phase = 'ready'; cancelled = false; msgEl.textContent = '손이 떨어졌어요(취소) · 다시 누르면 이어서 붓기'; }
          else { snd('release'); release(); } }
        cancelled = false;
        if (st.phase === 'pour' && P.f >= .999) { /* 넘침 */
          P.f = 1; st.grades.push({ cup: cup.cup, target: cup.target, f: 1, grade: 'OVERFLOW', d: 1 - cup.target, ev: cup.event }); overT = 0; snd('overflow');
          gradeEl.className = 'po-grade on f'; gradeEl.replaceChildren(document.createTextNode('OVERFLOW'), h('small', null, '컵이 넘쳤습니다'));
          cupObj.spill.visible = true; puddle.visible = true; puddle.position.set(0, .073, .1); failOut('물이 넘쳐 탕비실이 물바다가 됐습니다.', 'OVERFLOW'); }
      }
      /* 버튼 · 불빛 · 소리 */
      const flowing = st.phase === 'pour' && P && P.wait >= curCup().preheat && on;
      const heating = st.phase === 'pour' && P && P.wait < curCup().preheat && on;
      hotM.emissiveIntensity = on && st.phase === 'pour' ? 1.4 + Math.sin(t * 20) * .2 : 0; hotB.position.z = on && st.phase === 'pour' ? .2 : .215;
      if (st.phase !== 'intro') ledM.color.set(heating ? (t % .2 < .1 ? 0xffa21a : 0x7a4a0a) : flowing ? 0xff5a3a : 0x45e07a);
      ledGlow.material.color.copy(ledM.color);
      holdBtn.classList.toggle('on', on && st.phase === 'pour');
      if (flowing && !streamOn) { streamOn = true; streamTop = NOZ.y; snd('pourOn'); }
      if (!flowing && streamOn) { streamOn = false; snd('pourOff'); dripQ = [.12, .38]; }
      /* 화면 수위(판정과 같은 값, 넘침 뒤엔 가득) */
      if (cupObj && P) {
        const cup = curCup(), f = P.f, cupScale = cupObj.g.scale.x;
        const mixU = clamp((f - cup.init) / Math.max(.05, cup.target - cup.init), 0, 1), base = cup.init > 0 ? COL.conc : COL.dark;
        tmpC.copy(base).lerp(COL.mix, mixU * .92 + (f > .02 ? .08 : 0));
        cupObj.setLevel(f, tmpC, clamp((f - cup.init - .12) * 3, 0, .85));
        if (cupObj.powder.visible) { const s = clamp(1 - (f - cup.init) / .06, 0, 1); cupObj.powder.scale.set(s, s, s); if (s <= 0) cupObj.powder.visible = false; }
        /* 물줄기: 노즐 → 지금 수면 */
        const surf = CUPY + cupObj.surfY(f) * cupScale;
        if (streamOn) { const wob = Math.sin(t * 31) * .004 + Math.sin(t * 13) * .003, r = .024 * (curCup().event === 'wave' ? 1 + .15 * Math.sin(t * 4.5) : curCup().flow);
          stream.visible = true; stream.scale.set(r, NOZ.y - surf, r); stream.position.set(wob, (NOZ.y + surf) / 2, 0); tStream.offset.y -= dt * 3.2;
          ripT -= dt; if (ripT <= 0) { ripT = .11; const rp = ripples.find(o => o.t >= 1); if (rp) { rp.t = 0; rp.m.visible = true; rp.m.position.set(0, surf + .004, 0); rp.r = cupObj.rIn(cupObj.surfY(f)) * cupScale; } }
          if (Math.random() < dt * 22) spawnDrop((Math.random() - .5) * .04, surf + .01, (Math.random() - .5) * .04, (Math.random() - .5) * .9, .6 + Math.random() * .7, (Math.random() - .5) * .6, 1);
          if (!pourSndOn) pourSndOn = true; }
        else if (stream.visible) { /* 멈춤: 위쪽 끝이 떨어져 내려가며 0.15초 안에 사라짐 */
          streamTop -= dt * 7; if (streamTop <= surf + .02) stream.visible = false; else { stream.scale.y = streamTop - surf; stream.position.y = (streamTop + surf) / 2; } }
        if (pourSndOn && !flowing) pourSndOn = false;
        setLoop(gPour, flowing ? .11 : 0, flowing ? .02 : .05); if (fPour && flowing) try { fPour.frequency.setTargetAtTime(420 + f * 1300, actx.currentTime, .05); } catch (e) {}
        /* 남은 물방울(보이기만, 판정과 무관) */
        if (dripQ.length) { dripQ = dripQ.map(x => x - dt); if (dripQ[0] <= 0) { dripQ.shift(); spawnDrop(0, NOZ.y - .02, 0, 0, 0, 0, 3); c.after(140, () => snd('drip')); } }
        /* 김 */
        steamA += ((f > .15 ? .35 + f * .4 : 0) - steamA) * Math.min(1, dt * 2);
        const topY = CUPY + cupObj.topY() * cupScale + .05;
        for (const s of steams) { s.t += dt * .35; if (s.t >= 1) s.t -= 1; s.s.visible = steamA > .02; const u = s.t; s.s.position.set(cupObj.g.position.x + Math.sin(u * 6 + s.t * 3) * .1 + (steams.indexOf(s) % 3 - 1) * .1, topY + u * .7, -.05); s.s.scale.setScalar(.18 + u * .35); s.s.material.opacity = steamA * Math.sin(u * Math.PI) * .55; }
        /* 넘침 흘러내림 */
        if (overT >= 0) { overT += dt; const u = clamp(overT / .6, 0, 1); cupObj.spill.material.opacity = .85 * Math.min(1, overT * 4); cupObj.spill.scale.set(1, 1, 1); cupObj.spill.position.y = 0; puddle.scale.setScalar(.2 + u * .5);
          if (Math.random() < dt * 30) spawnDrop((Math.random() - .5) * .9, CUPY + cupObj.topY() * cupScale, .1, (Math.random() - .5) * .6, .2, Math.random() * .6, 1); }
        /* "여기" 표시(표시선 오른쪽 끝을 화면에 투영) · 넘침 경고 */
        if (cupObj.ring.visible) { const ry = cupObj.ring.userData.y, rr = cupObj.ring.userData.r; const p = proj(new T.Vector3((rr + (cupObj.cp.handle ? .3 : .04)) * cupScale + cupObj.g.position.x, CUPY + ry * cupScale, 0));
          hereEl.style.left = Math.round(p[0] + 6) + 'px'; hereEl.style.top = Math.round(p[1]) + 'px'; }
        warnEl.classList.toggle('on', st.phase === 'pour' && f > Math.min(.97, curCup().target + curCup().tol + .07));
      }
      /* 물방울 · 물결 */
      for (const d of drops) { if (d.life <= 0) continue; d.life -= dt; d.v.y -= 9.8 * dt * .55; d.m.position.addScaledVector(d.v, dt); if (d.m.position.y < .07 || d.life <= 0) { d.life = 0; d.m.visible = false; } }
      for (const rp of ripples) { if (rp.t >= 1) continue; rp.t = Math.min(1, rp.t + dt / .55); const s = Math.max(.02, rp.r * (.15 + rp.t * .8)); rp.m.scale.set(s, s, 1); rp.m.material.opacity = .45 * (1 - rp.t); if (rp.t >= 1) rp.m.visible = false; }
      setLoop(gHum, st.phase === 'end' ? 0 : .01, .2);
      if (st.phase !== 'end') { const rem = Math.max(0, (c.limit - c.elapsed()) / 1000); timeEl.textContent = '⏱ ' + rem.toFixed(1); timeEl.classList.toggle('warn', rem <= 4); }
      RR.render(scene, cam);
    });
    RR.render(scene, cam);
    c.cleanup(() => { for (const o of trash) { try { o.dispose(); } catch (e) {} } });

    /* 테스트용 */
    window.__toegun = window.__toegun || {};
    window.__toegun.pour = {
      st: () => ({ phase: st.phase, n: st.n, ci: st.ci, grades: st.grades.slice(), result: st.result, why: st.why, dk, seed, map: MAP.id, disp: DISP.id, cups: G.cups.map(x => ({ cup: x.cup, target: x.target, target0: x.target0, ev: x.event, full: x.full, flow: x.flow, init: x.init, preheat: x.preheat, scale: x.scale })),
        f: P ? +P.f.toFixed(4) : 0, wait: P ? P.wait : 0, holding: holding(), keyOn, ptrs: ptrs.size, limit: c.limit, elapsed: c.elapsed(), over: c.over, cov, total: G.total, tries: G.tries, fallback: G.fallback, stream: stream.visible, ring: cupObj ? cupObj.ring.visible : false }),
      here: () => { const r = hereEl.getBoundingClientRect(), w = wrap.getBoundingClientRect(); return { x: (r.left - w.left) / (w.width / SW), y: (r.top + r.height / 2 - w.top) / (w.height / SH), off: hereEl.classList.contains('off') }; },
      ringScreen: () => { if (!cupObj) return null; const s = cupObj.g.scale.x, y = CUPY + cupObj.ring.userData.y * s; return { front: proj(new T.Vector3(cupObj.g.position.x, y, cupObj.ring.userData.r * s)), surf: P ? proj(new T.Vector3(cupObj.g.position.x, CUPY + cupObj.surfY(P.f) * s, cupObj.rIn(cupObj.surfY(P.f)) * s)) : null }; },
      dbg: () => cupObj && { side: cupObj.side.visible, cap: cupObj.cap.visible, capY: cupObj.cap.position.y, capS: cupObj.cap.scale.x, bs: cupObj.side.geometry.boundingSphere && [cupObj.side.geometry.boundingSphere.center.y, cupObj.side.geometry.boundingSphere.radius], col: '#' + cupObj.side.material.color.getHexString(), op: cupObj.side.material.opacity, kids: cupObj.g.children.map(o => o.type + (o.visible ? '' : '-h')).join(','), gpos: cupObj.g.position.toArray(), gs: cupObj.g.scale.x, inScene: !!cupObj.g.parent },
      setKey: b => { keyOn = !!b; }, holdBtn, canvas: RR.domElement, wrap };
    c.cleanup(() => { if (window.__toegun && window.__toegun.pour) delete window.__toegun.pour; });
  } });
