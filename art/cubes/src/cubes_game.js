/* ==== 지력상사 재고 실사(cubes) v7.1 리마스터 — WAREHOUSE INVENTORY CHECK · 판정은 IV_DATA 데이터(화면 아님) ==== */
const IV_BAG = { map: [], lastMap: -1 };
add({ id: 'cubes', name: '지력상사 재고 실사', cmd: '팔레트 위 상자가 모두 몇 개인지 맞혀라', hint: '팔레트가 천천히 돕니다 · 드래그 · ←/→ · 버튼으로 돌려 보기 · 위 상자 밑에는 반드시 상자가 있습니다 · 틀리면 실패', boss: '창고 택배가 몇 개지? 눈으로 세 보게.', time: 20, lv: 2, icon: '🧊',
  setup(root, c) {
    /* v7.1: 규칙(20초 · 보기 4개 중 하나 · 틀리면 실패)은 그대로. 픽셀 창고 배경 5종(돌지 않음) + 실제 3D 상자·나무 팔레트(함께 돎) · 직교 카메라 고정.
       상자 수 5~10 · 쌓기 패턴 67종 × 회전·대칭 8가지 · 모든 상자는 돌려 보면 보이게 검증. WebGL이 없으면 예전 2D 판(alt3). */
    const T = window.THREE, D = IV_DATA, A = IV_ART, TST = window.__cubesTest || null;
    if (!T || !K3) return alt3(root, c, 'count');
    let RR; try { RR = new T.WebGLRenderer({ antialias: true, alpha: true }); } catch (e) { return alt3(root, c, 'count'); }
    if (!document.getElementById('iv-css')) document.head.append(h('style', { id: 'iv-css' }, CUBES_CSS));
    const SW = 852, SH = 548, low = !!(TST && TST.low);
    const dk = TST && TST.diff || D.diffOf(c.tier, c.relax, Math.random());
    const seed = TST && TST.seed != null ? TST.seed : (Math.random() * 4294967296) >>> 0;
    const mi = TST && TST.map != null ? TST.map : D.bagNext(IV_BAG.map, 5, IV_BAG.lastMap, Math.random); IV_BAG.lastMap = mi;
    let G = null; for (let s = seed, i = 0; !G && i < 20; i++, s++) G = D.generate(s, dk, TST || null);
    if (TST && TST.angle != null) G.rotation.angle0 = TST.angle; if (TST && TST.dir) G.rotation.dir = TST.dir;
    const MAP = D.MAPS[mi], PAT = G.pattern, N = G.answer, [PW, PD] = PAT.palletSize;
    const el = (tag, cls, kids) => h(tag, { class: cls }, kids);
    const cov = { snd: {}, drag: 0, key: 0, btn: 0, touch: 0 };
    const st = { phase: 'intro', chosen: null, result: null, counted: 0 };

    /* ---------- 소리(음소거 연동, 공통 배경음은 그대로) ---------- */
    let nb = null;
    const nbuf = () => { if (!actx) return null; if (nb) return nb; const n = actx.sampleRate * 2; nb = actx.createBuffer(1, n, actx.sampleRate); const d = nb.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; return nb; };
    const noise = (sec, type, f, vol, when) => { if (opt.muted || !actx) return; try { const s = actx.createBufferSource(), fl = actx.createBiquadFilter(), gg = actx.createGain(), t0 = actx.currentTime + (when || 0); s.buffer = nbuf(); fl.type = type; fl.frequency.value = f; gg.gain.setValueAtTime(vol, t0); gg.gain.exponentialRampToValueAtTime(.0001, t0 + sec); s.connect(fl); fl.connect(gg); gg.connect(out()); s.start(t0); s.stop(t0 + sec + .05); } catch (e) {} };
    const SND = {
      start: () => { tone(523, .07, 'triangle', .035); tone(659, .07, 'triangle', .03, .07); tone(784, .1, 'triangle', .03, .14); },
      pallet: () => { noise(.16, 'lowpass', 320, .14); tone(92, .14, 'sine', .07); },
      stack: i => { noise(.07, 'lowpass', 700 - i * 25, .09); tone(150 + i * 6, .05, 'sine', .04); },
      rotOn: () => { tone(330, .05, 'triangle', .018); tone(440, .05, 'triangle', .015, .04); },
      rotOff: () => { tone(440, .05, 'triangle', .015); tone(330, .06, 'triangle', .015, .04); },
      btn: () => { tone(1200, .03, 'square', .02); noise(.03, 'highpass', 3000, .03); },
      pick: () => { tone(880, .05, 'square', .03); tone(1320, .05, 'square', .025, .04); },
      lift: () => noise(.3, 'bandpass', 900, .05),
      tick: i => tone(700 + i * 55, .045, 'square', .028),
      total: () => { tone(1046, .08, 'triangle', .04); tone(1318, .12, 'triangle', .04, .08); },
      win: () => [523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, .1, 'triangle', .045, i * .08)),
      fail: () => { tone(330, .14, 'sawtooth', .05); tone(247, .24, 'sawtooth', .05, .14); },
      stamp: () => noise(.09, 'lowpass', 420, .13),
      far: () => Math.random() < .5 ? (tone(1040, .09, 'square', .008), tone(1040, .09, 'square', .008, .2)) : noise(.18, 'lowpass', 260, .03) };
    const snd = (k, a) => { cov.snd[k] = (cov.snd[k] || 0) + 1; SND[k](a); };
    /* 계속 나는 소리: 환풍기 · 기계 웅웅 · 먼 작업 소리(가끔) */
    const loops = []; let gFan = null, gHum = null;
    try { if (actx) {
      const s = actx.createBufferSource(), fl = actx.createBiquadFilter(), g1 = actx.createGain(); s.buffer = nbuf(); s.loop = true; fl.type = 'bandpass'; fl.frequency.value = 170; fl.Q.value = 1.6; g1.gain.value = 0; s.connect(fl); fl.connect(g1); g1.connect(out()); s.start(); loops.push(s); gFan = g1;
      const o = actx.createOscillator(), g2 = actx.createGain(); o.type = 'sine'; o.frequency.value = 58; g2.gain.value = 0; o.connect(g2); g2.connect(out()); o.start(); loops.push(o); gHum = g2;
    } } catch (e) {}
    c.cleanup(() => { for (const s of loops) { try { s.stop(); } catch (e) {} } });
    const setLoop = (g, v) => { if (!g) return; try { g.gain.setTargetAtTime(opt.muted || c.over ? 0 : v, actx.currentTime, .15); } catch (e) {} };
    let farT = 2 + Math.random() * 2;

    /* ---------- 카메라 맞춤(가장 높은 더미 + 펼친 모습까지 한 번에) — 판 중에는 확대·축소 없음 ---------- */
    const E = D.ELEV, sinE = Math.sin(E), cosE = Math.cos(E), PH = .42;
    const RAD = Math.hypot(PW, PD) / 2 + .06, R2 = RAD * 1.1, HTOP = PH + PAT.maxH + (PAT.maxH - 1) * .32 + .2;
    const V = HTOP * cosE + 2 * R2 * sinE, SC = Math.min(620 / (2 * R2), 392 / V), MID = HTOP * cosE / 2, CY = 262;
    const TY = (MID - (274 - CY) / SC) / cosE;
    const cam = new T.OrthographicCamera(-SW / 2 / SC, SW / 2 / SC, SH / 2 / SC, -SH / 2 / SC, .1, 80);
    cam.position.set(0, TY + sinE * 30, cosE * 30); cam.lookAt(0, TY, 0);
    const upc = TY * cosE;
    const BGP = { key: SC.toFixed(2) + ':' + TY.toFixed(3) + ':' + RAD.toFixed(2), sx: SC / 2, sinE, rad: RAD,
      fx: x => (SW / 2 + x * SC) / 2, fy: z => (SH / 2 + (z * sinE + upc) * SC) / 2, zAt: y => ((2 * y - SH / 2) / SC - upc) / sinE };

    /* ---------- 화면 ---------- */
    const bgCv = A.bg(MAP.id, BGP); const bgEl = h('canvas', { class: 'iv-bg', width: A.BW, height: A.BH }); bgEl.getContext('2d').drawImage(bgCv, 0, 0);
    RR.setPixelRatio(low ? 1 : clamp((window.devicePixelRatio || 1) * Math.min(innerWidth / 1280, innerHeight / 720), 1, 2));
    RR.setSize(SW, SH, false); RR.setClearColor(0x000000, 0); RR.domElement.className = 'iv-3d';
    RR.outputEncoding = T.sRGBEncoding; RR.toneMapping = T.ACESFilmicToneMapping; RR.toneMappingExposure = 1.08; RR.shadowMap.enabled = !low; RR.shadowMap.type = T.PCFSoftShadowMap;
    const timeEl = el('div', 'iv-time', '⏱ 20.0'), rotEl = el('div', 'iv-rot', ['회전 ', h('b', null, '자동')]);
    const btnL = h('button', { type: 'button', title: '왼쪽으로 45°' }, '◀ 왼쪽'), btnA = h('button', { type: 'button', title: '자동 회전 켜기/끄기' }, '⏸ 자동 정지'), btnR = h('button', { type: 'button', title: '오른쪽으로 45°' }, '오른쪽 ▶'), btnZ = h('button', { type: 'button', title: '처음 각도로' }, '↺ 초기화');
    const ctl = el('div', 'iv-ctl', [el('div', 'iv-hint', '드래그 · ←/→ 키로도 돌려 볼 수 있어요'), btnL, btnA, btnR, btnZ]);
    const cntEl = el('div', 'iv-cnt', h('b', null, '')), numLayer = el('div', 'iv-nums');
    const optBtns = G.options.map(v => h('button', { type: 'button', class: 'iv-opt', disabled: true, onclick: () => choose(v, optBtns[G.options.indexOf(v)]) }, [String(v), h('small', null, '개')]));
    const wrap = el('div', 'iv', [bgEl, RR.domElement,
      el('div', 'iv-top', [el('div', 'iv-logo', [h('b', null, '지력상사'), h('span', null, '재고 실사')]), el('div', 'iv-mis', [h('b', null, '상자는 모두 몇 개?'), h('span', null, '팔레트 위에 적재된 모든 상자의 개수를 확인하세요!')]), el('div', 'iv-tag', MAP.name), timeEl]),
      ctl, rotEl, cntEl, numLayer, el('div', 'iv-opts', optBtns)]);
    root.append(wrap);
    c.cleanup(() => { try { RR.dispose(); RR.forceContextLoss(); } catch (e) {} });

    /* ---------- 3D: 조명 · 그림자 받는 바닥 · 팔레트 · 상자(모양별 재질 공유) ---------- */
    const scene = new T.Scene(), lin = K3.lin, trash = [];
    const LT = { B03: [.72, .85, 1.1], A01: [.85, .9, .8], C07: [.85, .8, .8], D12: [.34, .45, 2.1], E05: [.82, .85, .8] }[MAP.id];
    const th = A.TH[MAP.id], spotCol = new T.Color(`rgb(${th.spot.join(',')})`);
    scene.add(new T.HemisphereLight(0xfff2dc, 0x3a3f4f, LT[0]));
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
    const BX = G.boxes.map((b, i) => {
      const m = new T.Mesh(bGeo, matsOf(b.textureKey)); m.castShadow = m.receiveShadow = !low; m.rotation.y = b.yaw * Math.PI / 2;
      const home = new T.Vector3(b.gridX + .5 - PW / 2, PH + b.gridZ + .5, b.gridY + .5 - PD / 2);
      const ex = new T.Vector3(home.x * 1.1, home.y + b.gridZ * .32 + .14, home.z * 1.1);
      m.position.copy(home); m.visible = false; pile.add(m); return { b, i, m, home, ex, drop: -1 }; });
    c.cleanup(() => { for (const o of trash) { try { o.dispose(); } catch (e) {} } });

    /* ---------- 회전 ---------- */
    const rot = D.rotation(G.rotation);
    pile.rotation.y = rot.angle * Math.PI / 180;
    let wasAuto = false, rotSndT = 0;
    const syncRot = () => {
      const on = rot.isAuto(); rotEl.className = 'iv-rot' + (rot.stopped ? '' : !rot.auto ? ' off' : on ? '' : ' man');
      rotEl.lastChild.textContent = rot.stopped ? '멈춤' : !rot.auto ? '자동 꺼짐' : on ? (rot.dir > 0 ? '자동 ↻' : '자동 ↺') : '수동';
      btnA.textContent = rot.auto ? '⏸ 자동 정지' : '▶ 자동 시작'; btnA.classList.toggle('off', !rot.auto);
      if (on !== wasAuto && rotSndT <= 0 && st.phase === 'play') { snd(on ? 'rotOn' : 'rotOff'); rotSndT = .45; } wasAuto = on; };
    const live = () => st.phase === 'play' && !c.over;
    const bt = (b, fn) => c.on(b, 'click', e => { e.preventDefault(); if (!live()) return; cov.btn++; snd('btn'); fn(); syncRot(); });
    bt(btnL, () => rot.step(-1)); bt(btnR, () => rot.step(1)); bt(btnA, () => rot.toggle()); bt(btnZ, () => rot.reset());
    /* 드래그(마우스 · 터치 · 펜) */
    let drag = null;
    const scaleX = () => { const r = wrap.getBoundingClientRect(); return r.width ? SW / r.width : 1; };
    c.on(RR.domElement, 'pointerdown', e => { if (!live() || drag) return; drag = { id: e.pointerId, x: e.clientX, k: scaleX() }; if (e.pointerType === 'touch') cov.touch++; try { RR.domElement.setPointerCapture(e.pointerId); } catch (er) {} rot.dragStart(); wrap.classList.add('drag'); e.preventDefault(); });
    c.on(RR.domElement, 'pointermove', e => { if (!drag || e.pointerId !== drag.id) return; const dx = (e.clientX - drag.x) * drag.k; drag.x = e.clientX; if (dx) { rot.drag(dx); cov.drag++; } });
    const endDrag = e => { if (!drag || (e && e.pointerId !== drag.id)) return; drag = null; rot.dragEnd(); wrap.classList.remove('drag'); };
    c.on(RR.domElement, 'pointerup', endDrag); c.on(RR.domElement, 'pointercancel', endDrag); c.on(RR.domElement, 'lostpointercapture', endDrag);
    /* 키보드 ←/→ · A/D(누르는 동안 부드럽게) */
    const keySg = e => e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A' ? -1 : e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D' ? 1 : 0;
    c.on(window, 'keydown', e => { const sg = keySg(e); if (!sg) return; e.preventDefault(); if (!live() || e.repeat) return; cov.key++; rot.key(sg, true); syncRot(); });
    c.on(window, 'keyup', e => { const sg = keySg(e); if (!sg) return; rot.key(sg, false); syncRot(); });
    c.on(window, 'blur', () => { rot.key(1, false); rot.key(-1, false); endDrag(); });

    /* ---------- 등장: 팔레트가 내려앉고 → 상자가 아래층부터 차례로 쌓임(이때는 시간이 흐르지 않음) ---------- */
    const order = BX.slice().sort((p, q) => p.b.gridZ - q.b.gridZ || p.b.gridY - q.b.gridY || p.b.gridX - q.b.gridX);
    const quick = !!(TST && TST.noIntro);
    let it = 0; const PAL_T = quick ? 0 : .26, GAP = quick ? 0 : .07, FALL = quick ? 0 : .16, INTRO = PAL_T + order.length * GAP + FALL + .05;
    palG.position.y = quick ? 0 : .7; let palLanded = quick;
    order.forEach((o, k) => { o.drop = PAL_T + k * GAP; });
    c.pause(true); snd('start');
    const begin = () => { st.phase = 'play'; c.pause(false); optBtns.forEach(b => b.disabled = false); syncRot(); };

    /* ---------- 정답 고르기 → 멈춤 · 펼치기 · 하나씩 번호 · 총합 · 결과 ---------- */
    let exT = -1;
    const nums = [];
    const proj = v => { const p = v.clone().project(cam); return [(p.x + 1) / 2 * SW, (1 - p.y) / 2 * SH]; };
    const topOf = o => { const v = o.m.position.clone(); v.y += .5; pile.updateMatrixWorld(true); return proj(v.applyMatrix4(pile.matrixWorld)); };
    function choose(v, btn) {
      if (!live() || st.chosen != null) return;
      st.chosen = v; st.result = v === N ? 'win' : 'fail'; st.phase = 'reveal'; c.pause(true); rot.stop(); syncRot(); snd('pick');
      wrap.classList.add('done'); ctl.querySelectorAll('button').forEach(b => b.disabled = true);
      optBtns.forEach(b => { b.disabled = true; if (b !== btn) b.classList.add('dim'); });
      const ok = st.result === 'win';
      btn.classList.add(ok ? 'ok' : 'ng'); btn.append(h('i', null, ok ? '✓' : '✗'));
      if (ok) for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2, sp = h('i', { class: 'iv-sp' }); sp.style.cssText = `left:${btn.offsetWidth / 2 - 3}px;top:${btn.offsetHeight / 2 - 3}px;--dx:${Math.round(Math.cos(a) * 64)}px;--dy:${Math.round(Math.sin(a) * 40)}px;background:#ffd54a`; btn.append(sp); }
      c.after(160, () => { exT = 0; snd('lift'); });
      /* 번호 매기기: 아래층부터, 화면 왼쪽부터 */
      const per = Math.max(85, Math.min(150, 1150 / N));
      c.after(620, () => {
        pile.updateMatrixWorld(true);
        const seq = BX.map(o => ({ o, p: proj(o.ex.clone().applyMatrix4(pile.matrixWorld)) })).sort((p, q) => p.o.b.gridZ - q.o.b.gridZ || p.p[0] - q.p[0]);
        cntEl.classList.add('on');
        seq.forEach((s, k) => c.after(k * per, () => {
          const n = h('div', { class: 'iv-num' + (k === N - 1 ? ' last' : '') }, String(k + 1)); n.style.left = Math.round(s.p[0]) + 'px'; n.style.top = Math.round(s.p[1]) + 'px';
          numLayer.append(n); nums.push(n); st.counted = k + 1; cntEl.firstChild.textContent = `세는 중… ${k + 1}개`; snd('tick', k); }));
        c.after(N * per + 120, () => { const b = cntEl.firstChild; b.textContent = `총 ${N}개`; b.className = 'fin'; snd('total');
          if (!ok) optBtns.forEach(x => { if (+x.firstChild.textContent === N) x.classList.add('ans'); }); });
        c.after(N * per + 520, () => {
          wrap.append(el('div', 'iv-big ' + (ok ? 'ok' : 'ng'), ok ? [h('b', null, '재고 확인 완료!'), h('div', null, '상자 수량이 정확합니다!')] : [h('b', null, '재고 수량이 맞지 않습니다!'), h('div', null, `상자를 다시 확인해야 합니다! · 적은 수 ${v}개 · 실제 ${N}개`)]));
          snd(ok ? 'win' : 'fail'); });
        c.after(N * per + 900, () => { snd('stamp'); wrap.append(el('div', 'iv-stamp ' + (ok ? 'ok' : 'ng'), [h('small', null, '지력상사 물류팀'), ok ? '재고 실사 성공!' : '재고 실사 실패!', h('small', null, `${MAP.name} · ${N}개`)])); });
        c.after(N * per + 1900, () => { st.phase = 'done'; if (ok) c.win(); else c.fail(`상자는 ${N}개였습니다.\n${v}개로 적어 재고가 맞지 않습니다.`); });
      });
    }

    /* ---------- 매 프레임 ---------- */
    let t = 0;
    c.frame(dt0 => {
      const dt = dt0 / (c.speed || 1);   /* 회전은 규정대로 30°/s(지부장 속도 판단과 무관) */
      t += dt; rotSndT -= dt;
      if (st.phase === 'intro') {
        it += dt;
        if (!palLanded) { const u = Math.min(1, it / Math.max(.01, PAL_T)); palG.position.y = .7 * (1 - u) * (1 - u); if (u >= 1) { palLanded = true; palG.position.y = 0; snd('pallet'); } }
        for (const o of order) { if (it < o.drop) continue; const u = Math.min(1, (it - o.drop) / Math.max(.01, FALL)); if (!o.m.visible) o.m.visible = true;
          o.m.position.y = o.home.y + 1.6 * (1 - u * u); if (u >= 1 && !o.landed) { o.landed = true; o.m.position.y = o.home.y; if (!quick) snd('stack', o.b.gridZ * 3 + (order.indexOf(o) % 3)); } }
        if (it >= INTRO) { for (const o of order) { o.m.visible = true; o.m.position.y = o.home.y; } palG.position.y = 0; begin(); }
      } else if (st.phase === 'play') {
        if (!c.over) rot.update(dt); syncRot();
        farT -= dt; if (farT <= 0) { farT = 2.5 + Math.random() * 3; if (!c.over) snd('far'); }
      }
      if (exT >= 0 && exT < 1) { exT = Math.min(1, exT + dt / .4); const e = 1 - Math.pow(1 - exT, 3); for (const o of BX) o.m.position.lerpVectors(o.home, o.ex, e); }
      pile.rotation.y = rot.angle * Math.PI / 180;
      setLoop(gFan, st.phase === 'play' || st.phase === 'intro' ? .05 : .025); setLoop(gHum, .012);
      if (st.phase === 'play' || st.phase === 'intro') {
        const rem = Math.max(0, (c.limit - c.elapsed()) / 1000);
        timeEl.textContent = '⏱ ' + rem.toFixed(1); timeEl.classList.toggle('warn', rem <= 5);
      }
      RR.render(scene, cam);
    });
    RR.render(scene, cam);

    /* 테스트용 */
    window.__toegun = window.__toegun || {};
    window.__toegun.cubes = {
      st: () => ({ phase: st.phase, answer: N, options: G.options.slice(), chosen: st.chosen, result: st.result, counted: st.counted, nums: nums.length, dk, seed, map: MAP.id, mapName: MAP.name,
        pattern: { id: PAT.patternId, name: PAT.name, variant: PAT.variant, pallet: PAT.palletSize, grid: PAT.heightGrid, diff: PAT.difficulty, maxH: PAT.maxH },
        meshes: BX.filter(o => o.m.visible && o.m.parent === pile).length, boxes: G.boxes.map(b => [b.gridX, b.gridY, b.gridZ, b.textureKey]),
        angle: +rot.angle.toFixed(2), auto: rot.auto, isAuto: rot.isAuto(), dir: rot.dir, stopped: rot.stopped, spun: +rot.spun.toFixed(1), S: +SC.toFixed(2), limit: c.limit, elapsed: c.elapsed(), over: c.over, cov,
        loops: loops.length, looks: G.looks }),
      rot, pick: v => { const i = G.options.indexOf(v); if (i >= 0) optBtns[i].click(); return i; },
      proj: () => BX.map(o => topOf(o).map(Math.round)), btns: { L: btnL, A: btnA, R: btnR, Z: btnZ }, canvas: RR.domElement };
    c.cleanup(() => { if (window.__toegun && window.__toegun.cubes) delete window.__toegun.cubes; });
  } });
