add({ id: 'grill', name: '회식 고기 굽기', cmd: '고기를 노릇할 때 뒤집고, 다 익으면 건져라', hint: '반짝일 때 클릭 · 앞뒤 한 번씩 · 덜 익히거나 태우면 실패', boss: '고기는 막내가 굽는 거야. 태우지 말고.', time: 24, need: 18.5, lv: 2, icon: '🥩',
  setup(root, c) {
    /* v6.8: 실시간 3D 숯불구이. 규칙은 그대로(반짝일 때 클릭 = 뒤집기 → 다시 반짝일 때 클릭 = 건지기 · 4개(완화 3) · 너무 일찍 / 덜 익음 / 탐 = 실패).
       판정은 색이 아니라 GR_DATA의 면별 진행값으로. 집게는 한 번에 하나, 대기 1개(대기 중인 고기는 익지 않음). WebGL이 없으면 기존 2D 판. */
    const D = GR_DATA, TST = window.__grillTest || null;
    if (!window.THREE || !K3 || (TST && TST.flat)) return grillSetup2D(root, c);
    const k = g3(root, c, false); if (!k) return grillSetup2D(root, c);
    const A = GR_ART, { T, scene, cam } = k;
    if (!document.getElementById('gb-css')) document.head.append(h('style', { id: 'gb-css' }, GRILL_CSS));
    root.classList.add('gb-root');
    const dk = TST && TST.diff || D.diffOf(c.tier, c.relax), seed = TST && TST.seed || 1 + Math.floor(Math.random() * 2e9);
    let G = null; for (let s = seed, i = 0; !G && i < 30; i++, s++) G = D.generate(s, dk);
    const N = G.n, meats = G.meats;
    const art = A.build(k, { low: !!(TST && TST.low), onOil: () => { if (Math.random() < .5) snd('oil'); } });
    c.cleanup(() => art.dispose());
    const GY = art.GY, SC = art.SC;
    const cov = { snd: {}, anim: {} }, seeA = n => { cov.anim[n] = (cov.anim[n] || 0) + 1; };

    /* ---------- 소리(음소거 연동) ---------- */
    let nb = null;
    const nbuf = () => { if (!actx) return null; if (nb) return nb; const n = actx.sampleRate * 2; nb = actx.createBuffer(1, n, actx.sampleRate); const d = nb.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; return nb; };
    const noise = (sec, type, f, vol, q, when, f2) => { if (opt.muted || !actx) return; try { const s = actx.createBufferSource(), fl = actx.createBiquadFilter(), g = actx.createGain(), t0 = actx.currentTime + (when || 0); s.buffer = nbuf(); fl.type = type; fl.frequency.setValueAtTime(f, t0); if (f2) fl.frequency.exponentialRampToValueAtTime(f2, t0 + sec); fl.Q.value = q || 1; g.gain.setValueAtTime(vol, t0); g.gain.exponentialRampToValueAtTime(.0001, t0 + sec); s.connect(fl); fl.connect(g); g.connect(out()); s.start(t0); s.stop(t0 + sec + .05); } catch (e) {} };
    const SND = {
      open: () => { tone(2600, .03, 'triangle', .025); tone(3300, .025, 'triangle', .02, .02); },
      close: () => { tone(1900, .03, 'square', .02); noise(.05, 'highpass', 3000, .05); },
      grab: () => noise(.09, 'lowpass', 900, .08),
      flip: () => noise(.22, 'bandpass', 700, .07, 1.2, 0, 2400),
      land: () => { noise(.45, 'highpass', 3200, .12); noise(.2, 'bandpass', 5200, .06, 2, .05); },
      oil: () => { noise(.06, 'bandpass', 1800 + Math.random() * 1500, .07, 3); noise(.18, 'lowpass', 500, .05, 1, .03); },
      plate: () => { tone(1760, .07, 'sine', .05); tone(2640, .05, 'sine', .03, .02); tone(1320, .09, 'sine', .025, .04); },
      ready: () => { tone(1320, .06, 'sine', .035); tone(1760, .09, 'sine', .03, .06); },
      flipOk: () => { tone(660, .05, 'triangle', .04); tone(990, .07, 'triangle', .035, .05); },
      serveOk: () => { tone(784, .06, 'triangle', .045); tone(1046, .06, 'triangle', .04, .06); tone(1318, .1, 'triangle', .035, .12); },
      warn: () => { tone(880, .07, 'square', .03); tone(880, .07, 'square', .03, .12); },
      burn: () => { noise(.6, 'lowpass', 700, .14); tone(140, .35, 'sawtooth', .04); },
      busy: () => tone(320, .06, 'square', .025),
      win: () => [784, 988, 1175, 1568].forEach((f, i) => tone(f, .12, 'triangle', .05, i * .09)),
      fail: () => { tone(330, .14, 'sawtooth', .05); tone(247, .22, 'sawtooth', .05, .14); } };
    const snd = n => { cov.snd[n] = (cov.snd[n] || 0) + 1; if (SND[n]) SND[n](); };
    /* 계속 나는 소리: 지글(굽는 고기 수 · 상태) · 식당 웅성임 · 환풍기 */
    const loops = [];
    try { if (actx) {
      const mk = (type, f, q) => { const s = actx.createBufferSource(), fl = actx.createBiquadFilter(), g = actx.createGain(); s.buffer = nbuf(); s.loop = true; fl.type = type; fl.frequency.value = f; fl.Q.value = q || .7; g.gain.value = 0; s.connect(fl); fl.connect(g); g.connect(out()); s.start(); loops.push(s); return g; };
      var gSiz = mk('highpass', 2600), gRoom = mk('lowpass', 380), gFan = mk('bandpass', 170, 2);
    } } catch (e) {}
    c.cleanup(() => { for (const s of loops) { try { s.stop(); } catch (e) {} } });
    const setLoop = (g, v) => { if (!g) return; try { g.gain.setTargetAtTime(opt.muted ? 0 : v, actx.currentTime, .12); } catch (e) {} };

    /* ---------- 고기 배치 ---------- */
    const v3 = new T.Vector3(), q1 = new T.Quaternion(), q2 = new T.Quaternion(), UP = new T.Vector3(0, 1, 0);
    meats.forEach((m, i) => {
      m.idx = i; m.p1 = 0; m.p2 = 0; m.f = 0; m.served = false; m.claimed = false; m.held = false; m.flash = 0; m.seenReady = 0; m.warned = 0;
      m.wx = m.x * SC; m.wz = m.z * SC; const rad = Math.atan2(m.wz, m.wx); m.wyaw = -rad + m.yaw * .4;
      const o = art.meat(m, seed * 13 + i * 101); m.o = o; o.g.position.set(m.wx, GY + o.H / 2, m.wz); o.g.rotation.y = m.wyaw; scene.add(o.g);
      m.ring = new T.Mesh(art.ringGeo(o.pts, .075, .012), art.ringMat()); m.ring.position.set(m.wx, GY + .005, m.wz); m.ring.rotation.y = m.wyaw; m.ring.renderOrder = 2; scene.add(m.ring);
      m.icon = art.sprite(art.ICON.flip, .42); m.sparkT = 0; m.emT = Math.random();
    });
    const hits = meats.map(m => m.o.hit);

    /* ---------- HUD ---------- */
    const top = h('div', { class: 'gb-top' }, h('i', null, '지력상사', h('br'), '미니게임'), h('div', null, h('b', null, '고기를 노릇할 때 뒤집고, 다 익으면 건져라!'), h('span', null, '반짝일 때 클릭 · 앞뒤 한 번씩 · 덜 익히거나 태우면 실패!')));
    const cntS = h('strong', null, '0'), cnt = h('div', { class: 'gb-cnt' }, h('small', null, '건진 고기'), cntS, h('em', null, '/ ' + N));
    const gauge = S.practice ? h('div', { class: 'gb-gauge' }, h('p', null, '연습 모드 · 아랫면 익힘'), ...meats.map((m, i) => h('div', null, h('span', null, `고기 ${i + 1}`), h('i', null, h('u'))))) : null;
    const mis = h('div', { class: 'gb-mis' }, h('h4', null, '미션 정보'), cnt, h('ul', null,
      h('li', null, h('b', null, '✓'), '반짝일 때 뒤집기'), h('li', null, h('b', null, '✓'), '앞뒤 각각 한 번씩'), h('li', { class: 'no' }, h('b', null, '✕'), '덜 익은 고기 건지기 금지'), h('li', { class: 'no' }, h('b', null, '✕'), '태우기 금지')), gauge);
    const guide = h('div', { class: 'gb-guide' }, '고기가 익는 중… 반짝이면 눌러 뒤집기');
    const plateL = h('div', { class: 'gb-plate' }, '완성 접시 ', h('b', null, '0'), ` / ${N}`);
    root.append(top, mis, guide, plateL);
    const pop = (m, text, cls) => { const p = scr(m.o.g.position); const e = h('div', { class: 'gb-pop ' + (cls || '') , style: `left:${Math.max(70, Math.min(782, p[0]))}px;top:${Math.max(40, p[1] - 26)}px` }, text); root.append(e); c.after(1000, () => e.remove()); };
    const scr = pos => { v3.copy(pos).project(cam); return [(v3.x + 1) / 2 * 852, (1 - v3.y) / 2 * 548]; };

    /* ---------- 카메라(짧은 접근) ---------- */
    const CAM0 = new T.Vector3(0, 9.6, 8.6), CAM1 = new T.Vector3(0, 7.4, 6.0), LOOK = new T.Vector3(0, .15, -.15);
    cam.fov = 40; cam.near = .1; cam.far = 60; cam.updateProjectionMatrix(); cam.position.copy(CAM0); cam.lookAt(LOOK);
    let intro = TST && TST.fast ? 1 : 0; seeA('A01_intro');

    /* ---------- 집게 자세 · 동작 ---------- */
    const L = 1.9, REST = { x: 1.15, y: .07, z: 2.1, yaw: -.5, pitch: .06, roll: 0, u: .03, d: .03 };
    const pose = Object.assign({}, REST);
    const applyPose = p => {
      art.tong.position.set(p.x, p.y, p.z); art.tong.rotation.set(0, p.yaw, 0); art.tPitch.rotation.z = p.pitch; art.tRoll.rotation.x = p.roll;
      art.jawU.rotation.z = -p.u; art.jawD.rotation.z = p.d;
      const hx = Math.cos(p.yaw) * Math.cos(p.pitch) * L * .5, hz = -Math.sin(p.yaw) * Math.cos(p.pitch) * L * .5;
      art.tongShadow.position.set(p.x + hx, .02, p.z + hz); art.tongShadow.rotation.z = p.yaw; art.tongShadow.material.opacity = Math.max(.08, .38 - p.y * .18);
    };
    applyPose(pose);
    const lerpA = (a, b, e) => { let d = b - a; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; return a + d * e; };
    const mix = (a, b, e, arc) => ({ x: a.x + (b.x - a.x) * e, y: a.y + (b.y - a.y) * e + (arc || 0) * Math.sin(Math.PI * e), z: a.z + (b.z - a.z) * e, yaw: lerpA(a.yaw, b.yaw, e), pitch: a.pitch + (b.pitch - a.pitch) * e, roll: a.roll + (b.roll - a.roll) * e, u: a.u + (b.u - a.u) * e, d: a.d + (b.d - a.d) * e });
    const ease = t => t < .5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2;
    const workPose = (m, o) => { const hx = m.wx * .45, hz = 1, l = Math.hypot(hx, hz), yaw = Math.atan2(-hz / l, hx / l); return Object.assign({ x: m.wx, y: GY + m.o.H / 2, z: m.wz, yaw, pitch: .38, roll: 0, u: .06, d: .02 }, o); };
    const TONG = { approach: 'APPROACHING', open: 'OPENING', grab: 'GRABBING', lift: 'LIFTING', turn: 'FLIPPING', down: 'PLACING', carry: 'SERVING', over: 'SERVING', release: 'RELEASING', settle: 'RELEASING', ret: 'RETURNING' };
    let job = null, queue = null, served = 0, state = 'PLAYING', hover = null, t = 0;
    const slotUsed = [false, false, false, false];
    function startJob(m, from) {
      const act = m.act, ph = act === 'flip' ? D.FLIP : D.SERVE, order = Object.keys(ph);
      const W = workPose(m), th = Math.atan((m.o.H / 2 + .008) / L);
      job = { m, act, order, ph, i: 0, u: 0, from: Object.assign({}, from || pose), W, th, hd: new T.Vector3(Math.cos(W.yaw), 0, -Math.sin(W.yaw)) };
      if (act === 'serve') { const si = slotUsed.indexOf(false); slotUsed[si] = true; job.slot = si; }
      m.held = true; enter(job);
    }
    function enter(j) {
      const name = j.order[j.i], m = j.m, g = m.o.g; j.u = 0; j.a = Object.assign({}, pose);
      if (name === 'approach') { seeA('A02_approach'); }
      if (name === 'open') { snd('open'); seeA('A03_open'); }
      if (name === 'grab') { seeA('A04_grab'); }
      if (name === 'lift') { art.grip.updateMatrixWorld(true); art.grip.attach(g); snd('grab'); seeA('A05_lift'); for (let i = 0; i < 4; i++) art.emit('oil', m.wx + (Math.random() - .5) * .5, GY + .05, m.wz + (Math.random() - .5) * .4); art.emit('steam', m.wx, GY + .3, m.wz); }
      if (name === 'turn') { snd('flip'); seeA('A06_turn'); }
      if (name === 'down') { seeA('A07_down'); j.q0 = g.quaternion.clone(); j.p0 = g.position.clone();
        /* 목표(월드): 뒤집기 = 집게 축(수평)으로 180° 돈 평평한 자세 · 접시 = 지금 앞뒤 그대로 평평하게 */
        if (j.act === 'flip') { q1.setFromAxisAngle(j.hd, Math.PI); g.getWorldQuaternion(q2); j.tq = q1.multiply(new T.Quaternion().setFromAxisAngle(UP, m.wyaw)).clone(); if (m.f) j.tq.multiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(1, 0, 0), Math.PI)); j.tp = new T.Vector3(m.wx, GY + m.o.H / 2, m.wz); }
        else { const s = art.SLOT[j.slot]; s.updateMatrixWorld(true); j.tp = s.getWorldPosition(new T.Vector3()); j.tp.y += m.o.H / 2; const yw = art.plate.rotation.y + (Math.random() - .5) * .16; j.tq = new T.Quaternion().setFromAxisAngle(UP, yw); if (m.f) j.tq.multiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(1, 0, 0), Math.PI)); } }
      if (name === 'carry') { seeA('A10_carry'); }
      if (name === 'release') { snd('open'); seeA('A08_release');
        scene.attach(g); g.position.copy(j.tp); g.quaternion.copy(j.tq);
        if (j.act === 'flip') { m.f = 1; m.held = false; m.claimed = false; m.seenReady = 0; m.warned = 0; snd('land'); snd('flipOk'); pop(m, '뒤집기 성공!', 'ok'); for (let i = 0; i < 5; i++) art.emit('steam', m.wx + (Math.random() - .5) * .6, GY + .2, m.wz + (Math.random() - .5) * .4); art.emit('flare', m.wx, .35, m.wz); }
        else { m.served = true; m.held = false; m.claimed = false; served++; cntS.textContent = served; plateL.querySelector('b').textContent = served; cnt.classList.remove('bump'); void cnt.offsetWidth; cnt.classList.add('bump'); snd('plate'); snd('serveOk'); pop(m, '접시 완성!', 'ok');
          for (let i = 0; i < 4; i++) art.emit('spark', j.tp.x + (Math.random() - .5) * .5, j.tp.y + .2, j.tp.z + (Math.random() - .5) * .5); } }
      if (name === 'settle') { seeA('A11_settle'); }
      if (name === 'ret') { seeA('A09_return'); if (queue) { /* 대기 중인 고기가 있으면 돌아가지 않고 바로 다음 고기로 */ const nx = queue; queue = null; job = null; if (served >= N) return; startJob(nx, pose); return; } }
    }
    function stepJob(dt) {
      const j = job; if (!j) return;
      const name = j.order[j.i], dur = j.ph[name], m = j.m; j.u = Math.min(1, j.u + dt / dur); const e = ease(j.u);
      const W = j.W;
      if (name === 'approach') Object.assign(pose, mix(j.a, W, e, .7 * (1 - Math.min(1, Math.hypot(j.a.x - W.x, j.a.z - W.z) < .3))));
      else if (name === 'open') Object.assign(pose, mix(j.a, Object.assign({}, W, { u: .17, d: .05 }), e));
      else if (name === 'grab') Object.assign(pose, mix(j.a, Object.assign({}, W, { u: j.th, d: j.th }), e));
      else if (name === 'lift') Object.assign(pose, mix(j.a, Object.assign({}, j.a, { y: W.y + .9, pitch: .12 }), e));
      else if (name === 'turn') Object.assign(pose, mix(j.a, Object.assign({}, j.a, { roll: Math.PI }), e, .12));
      else if (name === 'carry') { const s = art.SLOT[j.slot]; s.updateMatrixWorld(true); s.getWorldPosition(v3); Object.assign(pose, mix(j.a, Object.assign({}, j.a, { x: v3.x, y: v3.y + 1.25, z: v3.z, yaw: -.25, pitch: .22 }), e, .25)); }
      else if (name === 'over') { const s = art.SLOT[j.slot]; s.getWorldPosition(v3); Object.assign(pose, mix(j.a, Object.assign({}, j.a, { y: v3.y + m.o.H / 2 + .3 }), e)); }
      else if (name === 'down') {
        const tgt = j.act === 'flip' ? Object.assign({}, j.a, { y: W.y, pitch: .38 }) : Object.assign({}, j.a, { y: j.tp.y, pitch: .3 });
        Object.assign(pose, mix(j.a, tgt, e));
        applyPose(pose); art.tong.updateMatrixWorld(true);
        /* 고기: 집게에 붙은 채로, 마지막에 정확한 목표 자세가 되도록 로컬 자세를 맞춤(끝에서 튐 없음) */
        const g = m.o.g, inv = new T.Matrix4().copy(art.grip.matrixWorld).invert(), lp = j.tp.clone().applyMatrix4(inv), gq = art.grip.getWorldQuaternion(new T.Quaternion()).invert(), lq = gq.multiply(j.tq);
        g.position.lerpVectors(j.p0, lp, e); g.quaternion.copy(j.q0).slerp(lq, e);
      }
      else if (name === 'release') Object.assign(pose, mix(j.a, Object.assign({}, j.a, { u: .14, d: .06, y: j.a.y + .05 }), e));
      else if (name === 'settle') { const g = m.o.g; g.scale.y = 1 - Math.sin(Math.PI * j.u) * .12; }
      else if (name === 'ret') Object.assign(pose, mix(j.a, Object.assign({}, REST, { roll: j.a.roll > 1 ? Math.PI * 2 : 0 }), e, .5));
      applyPose(pose);
      if (j.u >= 1) {
        if (name === 'settle') m.o.g.scale.y = 1;
        if (name === 'ret') { pose.roll = 0; applyPose(pose); job = null; if (queue) { const nx = queue; queue = null; startJob(nx); } return; }
        j.i++; if (j.i >= j.order.length) { job = null; return; } enter(j);
        if (state !== 'PLAYING' && j.order[j.i - 1] === 'release' && served >= N) return;
      }
    }
    const tongState = () => job ? TONG[job.order[job.i]] : 'IDLE';

    /* ---------- 클릭 ---------- */
    const ray = new T.Raycaster(), ndc = new T.Vector2();
    const pickAt = (ev) => { const r = k.R.domElement.getBoundingClientRect(); ndc.set((ev.clientX - r.left) / r.width * 2 - 1, -((ev.clientY - r.top) / r.height) * 2 + 1); ray.setFromCamera(ndc, cam);
      const live = meats.filter(m => !m.served && !m.held && !m.claimed).map(m => m.o.hit); const hit = ray.intersectObjects(live, false)[0]; return hit ? meats.find(m => m.o.hit === hit.object) : null; };
    function act(m) {
      if (state !== 'PLAYING' || c.over || !m || m.served) return 'ignored';
      if (m.claimed || m.held) return 'dup';                                   // 같은 고기 두 번(이미 집게가 처리 중)
      if (job && queue) { snd('busy'); return 'full'; }                        // 대기열은 1개까지
      const j = D.judge(m);
      if (!j.ok) { failWith(j.why, m); return 'fail:' + j.why; }
      m.claimed = true; m.act = j.act;
      if (!job) startJob(m); else queue = m;
      snd('close');
      return j.act;
    }
    c.on(k.R.domElement, 'pointerdown', ev => { if (ev.button > 0) return; const m = pickAt(ev); if (m) { ev.preventDefault(); act(m); } });
    c.on(k.R.domElement, 'pointermove', ev => { const m = pickAt(ev); hover = m; root.classList.toggle('hov', !!m); });

    /* ---------- 실패 · 성공 ---------- */
    const FAIL = {
      early: ['고기를 너무 일찍 뒤집었습니다!', '반짝일 때(아랫면이 노릇할 때) 뒤집어야 합니다.', '🥩'],
      raw: ['아직 덜 익었습니다!', '뒤집은 면도 반짝일 때까지 기다려야 합니다.', '🥩'],
      burnt: ['고기가 타버렸습니다!', '반짝이면 바로 집어야 합니다.', '🔥'] };
    function failWith(why, m) {
      if (state !== 'PLAYING') return; state = 'FAIL'; c.pause(true); queue = null; guide.textContent = '실패!'; guide.className = 'gb-guide hot';
      const [a, b, ic] = FAIL[why] || FAIL.burnt; seeA('A20_fail');
      snd(why === 'burnt' ? 'burn' : 'fail'); if (why !== 'burnt') snd('fail');
      if (m) { m.failRed = 1; for (let i = 0; i < (why === 'burnt' ? 14 : 5); i++) art.emit(why === 'burnt' ? 'smoke' : 'steam', m.wx + (Math.random() - .5) * .6, GY + .2, m.wz + (Math.random() - .5) * .5, { dark: why === 'burnt' }); }
      root.classList.add('shk'); root.append(h('div', { class: 'gb-fail' }, h('i', null, ic), h('b', null, a), h('span', null, b)));
      c.after(TST && TST.fast ? 200 : 1300, () => c.fail(a + '\n' + b));
    }
    function winNow() {
      state = 'WIN'; c.pause(true); seeA('A19_win'); snd('win'); guide.textContent = '회식 미션 성공!'; guide.className = 'gb-guide serve';
      art.plate.updateMatrixWorld(true); const pp = art.plate.getWorldPosition(new T.Vector3());
      for (let i = 0; i < 16; i++) art.emit('spark', pp.x + (Math.random() - .5) * 1.8, .4 + Math.random() * .6, pp.z + (Math.random() - .5) * 1.8);
      root.append(h('div', { class: 'gb-stamp' }, h('b', null, '완벽하게 구웠습니다!'), h('span', null, '회식 미션 성공!')));
      c.after(TST && TST.fast ? 200 : 1400, () => c.win());
    }

    /* ---------- 매 프레임 ---------- */
    const GOLD = new T.Color(0xffd35a), GREEN = new T.Color(0x7fe08f), RED = new T.Color(0xff5a3c), WHITE = new T.Color(0xffffff), BLUE = new T.Color(0x9fd0ff);
    let lastGuide = '', fpsT = [], warnAny = false;
    c.frame(dt => {
      t += dt;
      if (intro < 1) { intro = Math.min(1, intro + dt / .9); const e = ease(intro); cam.position.lerpVectors(CAM0, CAM1, e); cam.lookAt(LOOK); }
      /* 조리: 아랫면만, 들려 있거나 대기 중이면 멈춤 */
      let cooking = 0, hot = 0, readyN = 0, serveN = 0;
      if (state === 'PLAYING') for (const m of meats) {
        if (m.served || m.held || m.claimed) continue;
        if (!m.f) m.p1 += m.rate1 * dt; else m.p2 += m.rate2 * dt;
        if (D.stateOf(m) === 'BURNT') { failWith('burnt', m); break; }
      }
      for (const m of meats) {
        const st = D.stateOf(m), o = m.o;
        art.paintFace(o.faces[0], o.rawC, m.p1, m.burn); art.paintFace(o.faces[1], o.rawC, m.p2, m.burn2);
        const avg = Math.min(1, (Math.min(m.p1, 1.2) + Math.min(m.p2, 1.2)) / 2.1);
        o.sideMat.color.copy(o.raw).lerp(o.side, avg); if (st === 'OVERCOOKED' || st === 'BURNT') o.sideMat.color.multiplyScalar(.7);
        if (!m.held && !m.served) { const s = 1 - avg * .06; o.g.scale.set(s, o.g.scale.y, s); }
        /* 외곽선 · 아이콘 · 반짝임 */
        const rm = m.ring.material; let ro = 0, col = GOLD;
        const live = !m.served && !m.held;
        if (live && m.claimed) { ro = .45; col = BLUE; }
        else if (live && (st === 'READY_TO_FLIP' || st === 'READY_TO_SERVE')) { ro = .55 + .35 * Math.sin(t * 8); col = st === 'READY_TO_FLIP' ? GOLD : GREEN; if (st === 'READY_TO_FLIP') readyN++; else serveN++; }
        else if (live && st === 'OVERCOOKED') { ro = .6 + .4 * Math.sin(t * 16); col = RED; hot++; }
        else if (live && m === hover) { ro = .25; col = WHITE; }
        if (m.failRed) { ro = .9; col = RED; }
        rm.opacity = ro; rm.color.copy(col); m.ring.visible = ro > .01; m.ring.position.set(o.g.position.x, GY + .005, o.g.position.z); if (!m.held) m.ring.quaternion.copy(o.g.quaternion);   /* 뒤집힌 고기는 윤곽도 뒤집힘 */
        const ic = m.icon; ic.visible = live && !m.claimed && (st === 'READY_TO_FLIP' || st === 'READY_TO_SERVE' || st === 'OVERCOOKED') && state === 'PLAYING';
        if (ic.visible) { const want = st === 'READY_TO_FLIP' ? art.ICON.flip : st === 'READY_TO_SERVE' ? art.ICON.check : art.ICON.warn; if (ic.material.map !== want) { ic.material.map = want; ic.material.needsUpdate = true; }
          ic.position.set(o.g.position.x, GY + .95 + Math.sin(t * 5 + m.idx) * .06, o.g.position.z); ic.scale.setScalar(.42 + (st === 'OVERCOOKED' ? Math.sin(t * 16) * .05 : 0)); }
        if (live && !m.claimed) {
          if (st === 'READY_TO_FLIP' || st === 'READY_TO_SERVE') { if (!m.seenReady) { m.seenReady = 1; snd('ready'); seeA(st === 'READY_TO_FLIP' ? 'A12_sparkle' : 'A13_serveGlow'); }
            m.sparkT -= dt; if (m.sparkT <= 0) { m.sparkT = .22; const a = Math.random() * 6.28; art.emit('spark', o.g.position.x + Math.cos(a) * .35, GY + .16, o.g.position.z + Math.sin(a) * .25); } }
          if (st === 'OVERCOOKED' && !m.warned) { m.warned = 1; snd('warn'); seeA('A14_overcook'); }
          /* 김 · 연기 · 기름: 익는 정도와 상태에 따라 */
          m.emT -= dt; if (m.emT <= 0 && state === 'PLAYING') { const p = m.f ? m.p2 : m.p1; m.emT = st === 'OVERCOOKED' ? .18 : .55 - Math.min(.3, p * .25);
            const x = o.g.position.x + (Math.random() - .5) * .6, z = o.g.position.z + (Math.random() - .5) * .45;
            if (st === 'OVERCOOKED') { art.emit('smoke', x, GY + .2, z, { dark: true }); seeA('A15_smoke'); } else art.emit(p > .5 ? 'smoke' : 'steam', x, GY + .2, z); seeA('A16_steam');
            if (Math.random() < .35) { art.emit('oil', x, GY - .02, z); seeA('A17_oil'); } }
          cooking++;
        }
        if (gauge) { const u = gauge.children[m.idx + 1].querySelector('u'), p = m.served ? 1 : (m.f ? m.p2 : m.p1); u.style.width = Math.min(100, p * 100) + '%'; u.className = st === 'OVERCOOKED' ? 'hot' : p >= 1 ? 'ok' : ''; }
      }
      seeA('A18_coal');
      art.update(dt, cooking / Math.max(1, N));
      stepJob(dt);
      if (state === 'PLAYING' && served >= N && !job) winNow();
      else if (state === 'PLAYING' && served >= N && job && job.order[job.i] === 'ret') { job = null; applyPose(pose); winNow(); }
      /* 안내 문구 */
      const gtxt = hot ? '타기 직전! 빨간 고기부터 바로 집기!' : readyN ? '반짝이는 고기를 눌러 뒤집기!' : serveN ? '다 익었다! 눌러서 접시로!' : queue ? '집게가 다음 고기를 집으러 갑니다' : job ? '집게가 움직이는 중…' : '고기가 익는 중… 반짝이면 누르기';
      if (gtxt !== lastGuide && state === 'PLAYING') { lastGuide = gtxt; guide.textContent = gtxt; guide.className = 'gb-guide' + (hot ? ' hot' : readyN ? ' go' : serveN ? ' serve' : ''); }
      warnAny = hot > 0;
      setLoop(gSiz, .02 * cooking + .045 * hot); setLoop(gRoom, .012); setLoop(gFan, .008);
      k.render();
      if (fpsT.length < 600) fpsT.push(dt);
    });
    k.render();

    /* ---------- 검사 창구 ---------- */
    const hook = {
      info: () => ({ state, diff: dk, seed: G.seed, n: N, served, tong: tongState(), queue: queue ? queue.id : null, limit: c.limit, speed: c.speed, warn: warnAny, slots: slotUsed.slice(), props: art.props.length,
        meats: meats.map(m => ({ id: m.id, kind: m.kind, p1: +m.p1.toFixed(3), p2: +m.p2.toFixed(3), f: m.f, st: D.stateOf(m), served: m.served, claimed: m.claimed, held: m.held, burn: +m.burn.toFixed(3), burn2: +m.burn2.toFixed(3), x: m.wx, z: m.wz, sc: scr(m.o.g.position), wy: +m.o.g.position.y.toFixed(3), up: +new T.Vector3(0, 1, 0).applyQuaternion(m.o.g.getWorldQuaternion(new T.Quaternion())).y.toFixed(3) })),
        cov, tongPos: [+pose.x.toFixed(2), +pose.y.toFixed(2), +pose.z.toFixed(2), +pose.roll.toFixed(2)], grip: art.grip.children.length }),
      act: i => act(meats[i]),
      pos: i => scr(meats[i].o.g.position),
      setP: (i, p1, p2) => { const m = meats[i]; if (p1 != null) m.p1 = p1; if (p2 != null) m.p2 = p2; },
      frames: () => fpsT.slice() };
    if (window.__toegun) { window.__toegun.grill = hook; c.cleanup(() => { if (window.__toegun.grill === hook) delete window.__toegun.grill; }); }
  } });
