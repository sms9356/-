add({ id: 'mosq', name: '야근 모기', cmd: '모기 세 마리를 전부 잡아라', hint: '클릭으로 파리채 · 헛손질은 6번까지', boss: '사무실에 모기가 있더군. 잡고 가게.', time: MOSQ_CONFIG.TIME_LIMIT, lv: 1, icon: '🦟',
  setup(root, c) {
    /* v4.5 remaster: 16비트풍 도트 사무실(배경 5종 · 소품 30여 종을 안전 칸에 무작위 배치) 위를 모기 3마리(10종 중)가
       서로 다른 비행 패턴으로 날다가 책상·소품 위에 내려앉아 쉼. 누르는 순간 판정(비행 반경 7 · 쉬는 중 9, 논리 213×137 단위 그대로).
       헛손질은 일반 6번·완화 9번까지 허용, 그다음 헛손질에서 실패. 방해 곤충은 목표가 아니며 눌러도 헛손질과 같음 */
    if (!document.getElementById('mq-css')) document.head.append(h('style', { id: 'mq-css' }, MOSQ_CSS));
    const CFG = MOSQ_CONFIG, AS = CFG.ANIMATION_SPEED || 1, IMG = MOSQ_IMG;
    root.classList.add('mq-root');
    const AW = 426, AH = 274, FEET = 3.5;                     // 도트 화면(논리 좌표 ×2), 몸통 중심 → 발끝(논리)
    const X0 = 8, X1 = 205, Y0 = 20, Y1 = 128;               // 기존 경계(몸통 중심)
    const cv = h('canvas', { class: 'mq-cv', width: AW, height: AH }), g = cv.getContext('2d'); g.imageSmoothingEnabled = false;
    root.append(cv);
    const scene = mosqPickScene(), maxMiss = c.relax ? CFG.RELAXED_MAX_MISSES : CFG.MAX_MISSES;
    const swIdx = CFG.RANDOM_SWATTER ? irand(0, MOSQ_SWATTERS.length - 1) : 0;
    const kinds = (CFG.RANDOM_MOSQUITO ? shuffle([...MOSQ_TYPES.keys()]) : [0, 1, 2]).slice(0, CFG.TARGET_COUNT);
    const placed = mosqPlaceProps(scene);
    let ready = false, finished = false, got = 0, miss = 0, t = 0, swat = null, hits = 0;

    /* ---------- 그림 불러오기(다 될 때까지 시계 정지) ---------- */
    const load = src => new Promise(res => { const i = new Image(); i.onload = () => (i.decode ? i.decode().catch(() => {}) : Promise.resolve()).then(() => res(i)); i.onerror = () => res(null); i.src = src; });
    const IM = { props: {} };
    c.pause(true);
    const need = [load(IMG.bg[scene.id]).then(i => IM.bg = i), load(IMG.sky[scene.sky]).then(i => IM.sky = i), load(IMG.mosq).then(i => IM.mosq = i), load(IMG.dist).then(i => IM.dist = i), load(IMG.sw).then(i => IM.sw = i),
      Promise.all(IMG.cloud[scene.clouds].map(load)).then(a => IM.clouds = a)];
    for (const p of placed) for (const f of [p.id].concat(MOSQ_PROP[p.id].frames ? [p.id + '_f1'] : [])) if (!IM.props[f]) need.push(load(IMG.props[f].u).then(i => IM.props[f] = i));
    let started = false; const go = () => { if (started || c.over) return; started = true; build(); ready = true; c.pause(false); root.classList.add('mq-ready'); if (CFG.ENABLE_BUZZING_SOUND) buzzOn(); };
    Promise.all(need).then(go); c.after(4000, go);

    /* ---------- 배경 한 장으로 합치기(벽·창·책상 + 소품, 소품은 뒤→앞 순서) ---------- */
    const bgc = document.createElement('canvas'); bgc.width = AW; bgc.height = AH; const bq = bgc.getContext('2d'); bq.imageSmoothingEnabled = false;
    const live = [];                    // 매 프레임 따로 그리는 소품(화분 흔들림)
    const spots = [];                   // 착지 지점(논리 좌표 = 발끝)
    const amb = { steam: [], screen: [], clock: [], glow: [], flutter: [] };
    function build() {
      if (IM.bg) bq.drawImage(IM.bg, 0, 0);
      for (const p of placed.slice().sort((a, b) => a.y - b.y)) {
        const P = IMG.props[p.id], x0 = Math.round(p.x - P.ax), y0 = Math.round(p.y - P.ay);
        p.box = [x0, y0, P.w, P.h];
        if (MOSQ_PROP[p.id].frames) { live.push(p); } else if (IM.props[p.id]) { if (scene.night) bq.filter = 'brightness(.62) saturate(.85)'; bq.drawImage(IM.props[p.id], x0, y0); bq.filter = 'none'; }
        for (const k of ['steam', 'screen', 'clock', 'glow', 'flutter']) for (const q of (P[k] || [])) amb[k].push([x0 + q[0], y0 + q[1]]);
        for (const q of (P.land || [])) spots.push({ x: (x0 + q[0]) / 2, y: (y0 + q[1]) / 2, on: p.id });
      }
      // 책상 위 빈자리(소품 상자 밖) — 격자
      const deskY = (scene.deskBackY || 86) / 2 + 6;
      for (let y = deskY; y <= Y1 + FEET - 2; y += 13) for (let x = 18; x <= 196; x += 15) {
        const ax = x * 2, ay = y * 2;
        if (placed.some(p => ax > p.box[0] - 6 && ax < p.box[0] + p.box[2] + 6 && ay > p.box[1] - 4 && ay < p.box[1] + p.box[3] + 4)) continue;
        spots.push({ x: x + rand(-3, 3), y: y + rand(-2, 2), on: 'desk' });
      }
      for (const s of spots) { s.x = clamp(s.x, X0, X1); s.y = clamp(s.y, Y0 + FEET, Y1 + FEET); }
      if (!scene.night) amb.glow.length = Math.min(amb.glow.length, 1);
    }

    /* ---------- 모기 · 방해 곤충 ---------- */
    const PATS = shuffle(['A', 'B', 'C', 'D', 'E']);
    const spawnPts = [];
    const freePt = () => { for (let k = 0; k < 40; k++) { const x = rand(30, 180), y = rand(30, 110); if (spawnPts.every(([a, b]) => Math.hypot(a - x, b - y) >= 34)) { spawnPts.push([x, y]); return [x, y]; } } const p = [rand(30, 180), rand(30, 110)]; spawnPts.push(p); return p; };
    const mkM = (kind, i) => { const [x, y] = CFG.RANDOM_SPAWN_POSITION ? freePt() : [40 + i * 60, 60];
      return { kind, x, y, a: rand(0, 6.28), sp: rand(CFG.FLIGHT_SPEED_MIN, CFG.FLIGHT_SPEED_MAX), pat: CFG.RANDOM_FLIGHT_PATTERN ? PATS[i] : 'B', st: 'fly', alive: true,
        t: 0, fr: 0, tm: rand(.5, 1.5), alt: rand(7, 10), alt0: rand(7, 10), face: 1, turn: 0, zz: rand(.2, .4), orb: 0, ph: rand(0, 6.28), ph2: rand(0, 6.28), w1: rand(1.3, 2.2), w2: rand(2.8, 4.1), trail: [], tt: 0 }; };
    const ms = kinds.map(mkM);
    const nD = CFG.ENABLE_DISTRACTORS ? Math.min(c.relax ? 2 : CFG.DISTRACTOR_COUNT_MAX, irand(CFG.DISTRACTOR_COUNT_MIN, CFG.DISTRACTOR_COUNT_MAX)) : 0;
    const ds = shuffle([...MOSQ_DISTRACTORS.keys()]).slice(0, nD).map(k => { const D = MOSQ_DISTRACTORS[k]; return { kind: k, x: rand(20, 190), y: rand(26, 120), a: rand(0, 6.28), sp: rand(D[2], D[3]), alt: rand(8, 12), t: 0, ph: rand(0, 6.28), w1: rand(1.5, 3), zz: rand(.2, .5), flee: 0, face: 1, gone: false }; });

    const ang = a => ((a + Math.PI * 3) % (Math.PI * 2)) - Math.PI;
    const reflect = m => { if (m.x < X0 || m.x > X1) { m.a = Math.PI - m.a; m.x = clamp(m.x, X0, X1); } if (m.y < Y0 || m.y > Y1) { m.a = -m.a; m.y = clamp(m.y, Y0, Y1); } };
    const pickSpot = m => {
      if (!CFG.RANDOM_LANDING_POSITION || !spots.length) return null;
      const near = spots.filter(s => Math.hypot(s.x - m.x, s.y - FEET - m.y) < 70 && ms.every(o => o === m || !o.alive || Math.hypot(o.x - s.x, o.y + FEET - s.y) > 10)).sort((a, b) => Math.hypot(a.x - m.x, a.y - m.y) - Math.hypot(b.x - m.x, b.y - m.y));
      return near.length ? near[Math.floor(Math.random() * Math.min(3, near.length))] : null;
    };
    const decide = m => {
      m.tm = m.pat === 'E' ? rand(.6, 1.2) : rand(.8, 1.8);
      if (Math.random() < (m.pat === 'E' ? .7 : CFG.REST_PROBABILITY)) { const s = pickSpot(m); if (s) { m.st = 'approach'; m.lx = s.x; m.ly = s.y; m.at = m.t; return; } }
      if (m.pat === 'C') { const R = rand(12, 20), side = Math.random() < .5 ? 1 : -1; m.orb = rand(1.4, 2.4); m.od = side; m.or = R; m.ox = clamp(m.x + Math.cos(m.a + side * Math.PI / 2) * R, X0 + R, X1 - R); m.oy = clamp(m.y + Math.sin(m.a + side * Math.PI / 2) * R, Y0 + R, Y1 - R); }
      else m.a = rand(0, 6.28);
    };
    /* 한 단계(dt 초, 실제 시간). 프레임 수와 무관하게 같은 움직임이 되도록 시간 함수·누적 타이머만 씀 */
    const stepM = (m, dt) => {
      m.t += dt; m.fr += dt; if (m.turn > 0) m.turn -= dt;
      if (m.st === 'fly' || m.st === 'approach') {
        let sp = m.sp;
        if (m.pat === 'D') sp = clamp(m.sp * (.8 + .34 * Math.sin(m.t * 2.6 + m.ph)), CFG.FLIGHT_SPEED_MIN * .75, CFG.FLIGHT_SPEED_MAX);
        if (m.st === 'fly') {
          if (m.pat === 'A') { m.zz -= dt; if (m.zz <= 0) { m.zz = rand(.22, .45); m.a += (Math.random() < .5 ? -1 : 1) * rand(.6, 1.2); } }
          else if (m.pat === 'C' && m.orb > 0) { m.orb -= dt; const dx = m.x - m.ox, dy = m.y - m.oy, r = Math.hypot(dx, dy) || 1; m.a = Math.atan2(dy, dx) + m.od * (Math.PI / 2 + clamp((r - m.or) / m.or, -.6, .6)); }
          else m.a += (Math.sin(m.t * m.w1 + m.ph) * 1.6 + Math.sin(m.t * m.w2 + m.ph2)) * dt * (m.pat === 'B' ? 1.7 : 1);
          m.alt += (m.alt0 - m.alt) * Math.min(1, dt * 3);
          m.tm -= dt; if (m.tm <= 0) decide(m);
        } else {
          const tx = m.lx, ty = m.ly - FEET, d = Math.hypot(tx - m.x, ty - m.y);
          m.a += clamp(ang(Math.atan2(ty - m.y, tx - m.x) - m.a), -7 * dt, 7 * dt);
          sp *= clamp(d / 14, .45, 1); m.alt = Math.min(m.alt, d * .45 + .2);
          if (d < 2.2) { m.x = tx; m.y = ty; m.st = 'land'; m.fr = 0; m.alt = 0; sndLand(); return; }
          if (m.t - m.at > 1.8) { m.st = 'fly'; m.tm = rand(.4, .9); }
        }
        const step = Math.min(sp * dt, m.st === 'approach' ? Math.max(0, Math.hypot(m.lx - m.x, m.ly - FEET - m.y) - .5) + .01 : 1e9);
        m.x += Math.cos(m.a) * step; m.y += Math.sin(m.a) * step; reflect(m);
        const nf = Math.cos(m.a) > .25 ? 1 : Math.cos(m.a) < -.25 ? -1 : m.face; if (nf !== m.face) { m.face = nf; m.turn = .12; }
      } else if (m.st === 'land') { if (m.fr >= .2) { m.st = 'rest'; m.fr = 0; m.rest = rand(CFG.REST_DURATION_MIN, CFG.REST_DURATION_MAX); } }
      else if (m.st === 'rest') { m.rest -= dt; if (m.rest <= 0) { m.st = 'takeoff'; m.fr = 0; m.a = rand(-Math.PI * .9, -Math.PI * .1); sndLand(true); } }
      else if (m.st === 'takeoff') { m.alt = Math.min(m.alt0, m.fr * 18); const v = m.sp * .4 * dt; m.x += Math.cos(m.a) * v; m.y += Math.sin(m.a) * v; reflect(m); if (m.fr >= .2) { m.st = 'fly'; m.tm = rand(.8, 1.8); m.alt0 = rand(7, 10); } }
      else if (m.st === 'hit') { if (m.fr >= .12) { m.st = 'fall'; m.fr = 0; m.fy = m.y; m.falt = m.alt; } }
      else if (m.st === 'fall') { const k = Math.min(1, m.fr / .32); m.y = m.fy + m.falt * k * k; m.alt = m.falt * (1 - k * k); if (k >= 1) { m.st = 'dead'; m.alt = 0; } }
    };
    const stepD = (d, dt) => {
      const D = MOSQ_DISTRACTORS[d.kind]; d.t += dt;
      if (d.gone) { d.x += Math.cos(d.a) * d.sp * 2.4 * dt; d.y += Math.sin(d.a) * d.sp * 2.4 * dt; return; }
      if (D[4] === 'A') { d.zz -= dt; if (d.zz <= 0) { d.zz = rand(.12, .35); d.a += rand(-1.6, 1.6); } } else d.a += Math.sin(d.t * d.w1 + d.ph) * 2.2 * dt;
      const sp = d.sp * (d.flee > 0 ? 1.9 : 1); if (d.flee > 0) d.flee -= dt;
      d.x += Math.cos(d.a) * sp * dt; d.y += Math.sin(d.a) * sp * dt; reflect(d);
      const nf = Math.cos(d.a) > .2 ? 1 : Math.cos(d.a) < -.2 ? -1 : d.face; d.face = nf;
    };
    const radius = m => (m.st === 'rest' || m.st === 'land') ? CFG.REST_HIT_RADIUS : CFG.FLIGHT_HIT_RADIUS;

    /* ---------- 소리(공통 음량·음소거) ---------- */
    let bz = null, amb2 = null;
    const buzzOn = () => { if (opt.muted || !actx || bz) return; try {
      const o1 = actx.createOscillator(), o2 = actx.createOscillator(), f = actx.createBiquadFilter(), gn = actx.createGain();
      o1.type = o2.type = 'sawtooth'; o1.frequency.value = 410; o2.frequency.value = 417; f.type = 'bandpass'; f.frequency.value = 1150; f.Q.value = 1.3; gn.gain.value = 0;
      o1.connect(f); o2.connect(f); f.connect(gn).connect(out()); o1.start(); o2.start(); bz = { o1, o2, gn };
      const n = Math.floor(actx.sampleRate * 2), b = actx.createBuffer(1, n, actx.sampleRate), dd = b.getChannelData(0); let last = 0;
      for (let i = 0; i < n; i++) { last = (last + .05 * (Math.random() * 2 - 1)) / 1.05; dd[i] = last * 3; }
      const s = actx.createBufferSource(), lf = actx.createBiquadFilter(), ag = actx.createGain(); s.buffer = b; s.loop = true; lf.type = 'lowpass'; lf.frequency.value = 380; ag.gain.value = .018;
      s.connect(lf).connect(ag).connect(out()); s.start(); amb2 = { s, ag };
    } catch (e) {} };
    const buzzOff = () => { const b = bz, a = amb2; bz = null; amb2 = null; try { const t0 = actx.currentTime; if (b) b.gn.gain.setTargetAtTime(0, t0, .06); if (a) a.ag.gain.setTargetAtTime(0, t0, .1); } catch (e) {} setTimeout(() => { try { if (b) { b.o1.stop(); b.o2.stop(); } if (a) a.s.stop(); } catch (e) {} }, 400); };
    c.cleanup(buzzOff);
    const burst = (sec, type, f, vol, q = 1) => { if (opt.muted || !actx) return; try { const n = Math.floor(actx.sampleRate * sec), b = actx.createBuffer(1, n, actx.sampleRate), dd = b.getChannelData(0); for (let i = 0; i < n; i++) dd[i] = (Math.random() * 2 - 1) * (1 - i / n); const s = actx.createBufferSource(), fl = actx.createBiquadFilter(), gn = actx.createGain(); s.buffer = b; fl.type = type; fl.frequency.value = f; fl.Q.value = q; gn.gain.value = vol; s.connect(fl).connect(gn).connect(out()); s.start(); } catch (e) {} };
    const SND = {
      whoosh: () => CFG.ENABLE_SWAT_SOUND && burst(.09, 'highpass', 1600, .05),
      hit: () => { if (!CFG.ENABLE_SWAT_SOUND) return; burst(.06, 'lowpass', 520, .09); tone(150, .07, 'square', .04); tone(990, .06, 'triangle', .035, .03); },
      miss: () => { burst(.05, 'bandpass', 900, .02, 2); tone(230, .07, 'triangle', .022, .02); },
      last: () => { [660, 880, 1175, 1568].forEach((f, i) => c.after(i * 85, () => tone(f, .13, 'triangle', .05))); }
    };
    function sndLand(up) { tone(up ? 520 : 380, .035, 'sine', .008); }

    /* ---------- 입력: 누르는 순간 판정 ---------- */
    let px = 106, py = 68, pvx = 0, lastMv = 0, seen = false;
    const toL = e => { const p = pt(e, root); return [clamp(p[0] / 4, 0, 213), clamp(p[1] / 4, 0, 137)]; };
    c.on(root, 'pointermove', e => { const [x, y] = toL(e), now = performance.now(), dtm = Math.max(1, now - lastMv) / 1000; pvx = pvx * .6 + ((x - px) * 2 / dtm) * .4; px = x; py = y; lastMv = now; seen = true; });
    c.on(root, 'pointerdown', e => { e.preventDefault(); const [x, y] = toL(e); px = x; py = y; seen = true; hitAt(x, y); });
    const pops = h('div', { class: 'mq-pops' }); root.append(pops);
    const pop = (x, y, txt, cls) => { for (const o of [...pops.children]) if (o.className === 'mq-pop ' + (cls || '')) o.remove(); const el = h('b', { class: 'mq-pop ' + (cls || ''), style: `left:${(x * 4).toFixed(0)}px;top:${(y * 4).toFixed(0)}px` }, txt); pops.append(el); c.after(800, () => el.remove()); };
    const fx = [];
    function hitAt(x, y) {
      if (!ready || finished || c.over) return;
      swat = { x, y, t: 0 }; SND.whoosh();
      let best = null, bd = 1e9;
      for (const m of ms) if (m.alive) { const d = Math.hypot(m.x - x, m.y - y); if (d <= radius(m) && d < bd) { bd = d; best = m; } }
      if (best) {
        best.alive = false; best.st = 'hit'; best.fr = 0; got++; hits++; SND.hit(); show();
        if (CFG.ENABLE_IMPACT_EFFECTS) { fx.push({ k: 'ring', x: best.x, y: best.y, t: 0 }); for (let i = 0; i < irand(5, 8); i++) { const a = rand(0, 6.28), v = rand(30, 60); fx.push({ k: 'star', x: best.x, y: best.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 20, t: 0, life: rand(.35, .55), col: Math.random() < .5 ? '#fff6c8' : '#ffd23a' }); } }
        pop(best.x, best.y - 9, `모기 ${got} / ${CFG.TARGET_COUNT}`, 'ok');
        for (const d of ds) if (Math.hypot(d.x - x, d.y - y) < 24) { d.flee = .5; d.a = Math.atan2(d.y - y, d.x - x); }
        if (got >= CFG.TARGET_COUNT) { finished = true; c.pause(true); win(); }
      } else {
        miss++; SND.miss(); show(); fx.push({ k: 'wind', x, y, t: 0 }); pop(x, y - 8, 'MISS', 'miss');
        for (const d of ds) if (Math.hypot(d.x - x, d.y - y) < 18) { d.flee = .45; d.a = Math.atan2(d.y - y, d.x - x) + rand(-.4, .4); }
        if (miss > maxMiss) c.fail('헛손질만 하다 팔이 빠졌습니다.\n모기가 앉아 쉴 때를 노리세요.');
      }
    }

    /* ---------- 화면 위 글자(HUD) ---------- */
    const icon = (sheetKey, sx, sy, w, hh, cls) => { const e = h('canvas', { class: 'mq-ico ' + (cls || ''), width: w, height: hh }); icons.push([e, sheetKey, sx, sy, w, hh]); return e; };
    const icons = [];
    const mEl = h('b', null, `0/${CFG.TARGET_COUNT}`), xEl = h('b', null, `0/${maxMiss}`), tEl = h('b', null, '01:00');
    root.append(h('div', { class: 'mq-hud' }, icon('mosq', kinds[0] * 0 + 0, 0, 32, 28), h('span', null, '모기 '), mEl, h('i', { class: 'mq-sep' }), icon('sw', 0, 0, 40, 40, 'sw'), h('span', null, '헛손질 '), xEl),
      h('div', { class: 'mq-time' }, h('i', { class: 'mq-watch' }), tEl));
    const done = h('div', { class: 'mq-done' }, h('i', { class: 'mq-check' }), h('b', null, '모기 퇴치 완료!'), h('small', null, '이제 야근 걱정 없이 퇴근할 수 있습니다.'));
    root.append(done);
    function show() { mEl.textContent = `${got}/${CFG.TARGET_COUNT}`; xEl.textContent = `${miss}/${maxMiss}`; xEl.classList.toggle('warn', maxMiss - miss <= 1); }
    function win() {
      SND.last(); buzzOff(); root.classList.add('mq-fin');
      for (let i = 0; i < 14; i++) { const a = rand(0, 6.28), v = rand(40, 90); fx.push({ k: 'star', x: 106, y: 62, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: 0, life: rand(.5, .9), col: pick(['#ffd23a', '#fff6c8', '#ffb02a']) }); }
      for (const d of ds) { d.gone = true; d.a = d.x < 106 ? Math.PI + rand(-.5, .5) : rand(-.5, .5); }
      c.after(1300, () => c.win());
    }

    /* ---------- 그리기 ---------- */
    const SH = [];   // 그림자 타원(도트) 3단계
    for (const [w, hh, a] of [[12, 3, .32], [9, 3, .24], [7, 2, .17]]) { const s = document.createElement('canvas'); s.width = w; s.height = hh; const q = s.getContext('2d'); q.fillStyle = `rgba(30,18,10,${a})`; q.fillRect(1, 0, w - 2, hh); q.fillRect(0, 1, w, hh - 2); SH.push(s); }
    let glowC = null;
    const mkGlow = (r, col) => { const s = document.createElement('canvas'); s.width = s.height = r * 2; const q = s.getContext('2d'); const B = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]; q.fillStyle = col;
      for (let y = 0; y < r * 2; y++) for (let x = 0; x < r * 2; x++) { const d = Math.hypot(x - r + .5, (y - r + .5) * 1.5) / r; if (d < 1 && (1 - d) * 11 > B[(y % 4) * 4 + (x % 4)]) q.fillRect(x, y, 1, 1); } return s; };
    const clouds = [0, 1, 2].map(i => ({ i, x: rand(0, AW), y: 4 + i * 9 + rand(0, 6), v: rand(2.5, 5.5) }));
    const steam = [];
    const drawIns = (sheet, col, row, x, y, flip) => {
      const dx = Math.round(x * 2) - 16, dy = Math.round(y * 2) - 14;
      if (flip) { g.save(); g.translate(dx + 32, dy); g.scale(-1, 1); g.drawImage(sheet, col * 32, row * 28, 32, 28, 0, 0, 32, 28); g.restore(); }
      else g.drawImage(sheet, col * 32, row * 28, 32, 28, dx, dy, 32, 28);
    };
    const shadow = (x, y, alt) => { const s = SH[alt > 6 ? 2 : alt > 2.5 ? 1 : 0]; g.drawImage(s, Math.round(x * 2 - s.width / 2), Math.round((y + FEET + alt) * 2 - 1)); };
    const frameOf = m => {
      if (m.st === 'land') return 8 + Math.min(3, Math.floor(m.fr / .05));
      if (m.st === 'rest') return 12 + Math.floor(m.t * 2.5) % 2;
      if (m.st === 'takeoff') return 14 + Math.min(3, Math.floor(m.fr / .05));
      if (m.st === 'hit') return 18 + Math.min(1, Math.floor(m.fr / .06));
      if (m.st === 'fall') return 20 + Math.min(3, Math.floor(m.fr / .08));
      if (m.st === 'dead') return 24;
      if (m.turn > 0) return 6 + (Math.floor(m.t * 20) % 2);
      const near = m.st === 'approach' && Math.hypot(m.lx - m.x, m.ly - FEET - m.y) < 10;
      if (m.pat === 'D' && Math.sin(m.t * 2.6 + m.ph) > .55) return 4 + Math.floor(m.t * 30 * AS) % 2;
      return Math.floor(m.t * (near ? 14 : CFG.WING_ANIMATION_FPS) * AS) % 4;
    };
    const P1 = (x, y, col) => { g.fillStyle = col; g.fillRect(Math.round(x), Math.round(y), 1, 1); };
    const lineP = (x0, y0, x1, y1, col) => { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) | 0; for (let i = 0; i <= n; i++) P1(x0 + (x1 - x0) * i / (n || 1), y0 + (y1 - y0) * i / (n || 1), col); };

    c.frame(dt0 => {
      const dt = dt0 / (c.speed || 1);                 // 공통 가속을 되돌린 실제 시간(정배속)
      t += dt;
      if (ready) {
        { const n = Math.max(1, Math.ceil(dt / (1 / 120))), h1 = dt / n; for (let k = 0; k < n; k++) { for (const m of ms) if (m.st !== 'dead') stepM(m, h1); for (const d of ds) stepD(d, h1); } }
        for (const m of ms) if (CFG.ENABLE_FLIGHT_TRAILS && (m.st === 'fly' || m.st === 'approach')) { m.tt -= dt; if (m.tt <= 0) { m.tt = .045; m.trail.push([m.x, m.y + 1, t]); if (m.trail.length > 9) m.trail.shift(); } }
        if (swat) { swat.t += dt; if (swat.t > .26) swat = null; }
        const rem = Math.max(0, c.limit - c.elapsed()), s = Math.ceil(rem / 1000); tEl.textContent = `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`; tEl.classList.toggle('warn', s <= 10);
        if (bz) { let dmin = 999; for (const m of ms) if (m.alive && m.st !== 'rest') dmin = Math.min(dmin, Math.hypot(m.x - px, m.y - py)); const v = opt.muted ? 0 : .0035 + .011 * clamp(1 - dmin / 90, 0, 1); try { const t0 = actx.currentTime; bz.gn.gain.setTargetAtTime(v, t0, .08); bz.o1.frequency.setTargetAtTime(405 + 25 * Math.sin(t * 3.1), t0, .05); bz.o2.frequency.setTargetAtTime(413 + 25 * Math.sin(t * 3.1 + 1), t0, .05); } catch (e) {} }
      }
      if (!ready) { g.fillStyle = '#2a2230'; g.fillRect(0, 0, AW, AH); return; }
      // LAYER 1~4: 하늘 · 구름 · 배경(소품 포함)
      if (IM.sky) g.drawImage(IM.sky, 0, 0);
      for (const cl of clouds) { const im = IM.clouds[cl.i]; if (!im) continue; cl.x += cl.v * dt; if (cl.x > AW + 10) cl.x = -im.width - 10; g.drawImage(im, Math.round(cl.x), Math.round(cl.y)); }
      g.drawImage(bgc, 0, 0);
      // LAYER 5: 환경 애니메이션 — 화분 흔들림 · 스탠드 빛 · 시계 · 화면 커서 · 커피 김 · 메모지
      for (const p of live) { const f = Math.floor(t / 1.25) % 2 ? p.id + '_f1' : p.id, im = IM.props[f] || IM.props[p.id]; if (im) { if (scene.night) g.filter = 'brightness(.62) saturate(.85)'; g.drawImage(im, p.box[0], p.box[1]); g.filter = 'none'; } }
      for (const [x, y] of amb.glow) { if (!glowC) glowC = mkGlow(scene.night ? 62 : 44, '#ffd98a'); g.globalCompositeOperation = 'lighter'; g.globalAlpha = (scene.night ? .2 : .1) + .03 * Math.sin(t * 1.7); g.drawImage(glowC, Math.round(x - glowC.width / 2), Math.round(y - glowC.height / 2 + 24)); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; }
      for (const [x, y] of amb.clock) { const d = new Date(), sec = d.getSeconds() + d.getMilliseconds() / 1000, mn = d.getMinutes() + sec / 60; lineP(x, y, x + Math.sin(mn / 60 * 6.283) * 5, y - Math.cos(mn / 60 * 6.283) * 5 * .85, '#2a2d33'); lineP(x, y, x + Math.sin(Math.floor(sec) / 60 * 6.283) * 7, y - Math.cos(Math.floor(sec) / 60 * 6.283) * 7 * .85, '#d0302a'); }
      for (const [x, y] of amb.screen) if (Math.floor(t * 2) % 2) { g.fillStyle = '#ffffff'; g.fillRect(Math.round(x + 20), Math.round(y + 4), 1, 4); }
      for (const [x, y] of amb.flutter) if (t % 3.2 < .35) { g.fillStyle = '#fff2a0'; g.fillRect(Math.round(x), Math.round(y - 2), 3, 1); g.fillRect(Math.round(x + 1), Math.round(y - 3), 2, 1); }
      for (const [x, y] of amb.steam) { if (Math.random() < dt * 5 && steam.length < 16) steam.push({ x: x + rand(-3, 3), y, t: 0, ph: rand(0, 6) }); }
      for (let i = steam.length - 1; i >= 0; i--) { const s = steam[i]; s.t += dt; if (s.t > 1.5) { steam.splice(i, 1); continue; } g.globalAlpha = .55 * (1 - s.t / 1.5); P1(s.x + Math.sin(s.t * 4 + s.ph) * 2, s.y - s.t * 12, '#ffffff'); P1(s.x + Math.sin(s.t * 4 + s.ph + .6) * 2, s.y - s.t * 12 - 1, '#ffffff'); g.globalAlpha = 1; }
      // LAYER 6~8: 곤충 그림자 · 비행 궤적 · 쓰러진 모기 · 곤충
      for (const d of ds) shadow(d.x, d.y, d.alt);
      for (const m of ms) if (m.st !== 'dead') shadow(m.x, m.y, m.alt);
      for (const m of ms) { if (!m.alive && m.st !== 'hit') continue; for (const [x, y, tt] of m.trail) { const a = 1 - (t - tt) / .45; if (a <= 0) continue; g.globalAlpha = a * .55; P1(x * 2, y * 2 + 2, '#fffbe8'); } g.globalAlpha = 1; }
      for (const m of ms) if (m.st === 'dead') drawIns(IM.mosq, 24, m.kind, m.x, m.y, m.face < 0);
      const all = ds.map(d => ({ y: d.y, f: () => drawIns(IM.dist, Math.floor(d.t * MOSQ_DISTRACTORS[d.kind][5] * AS) % 4, d.kind, d.x, d.y, d.face < 0) }))
        .concat(ms.filter(m => m.st !== 'dead').map(m => ({ y: m.y, f: () => drawIns(IM.mosq, frameOf(m), m.kind, m.x, m.y, m.face < 0) })));
      all.sort((a, b) => a.y - b.y).forEach(o => o.f());
      // LAYER 10: 파리채(망 중심 = 누른 곳). 내려치는 동안은 누른 자리에 고정
      if (seen && !finished) {
        const SW = MOSQ_SW_META, sx = swat ? swat.x : px, sy = swat ? swat.y : py, st = swat ? swat.t * 1000 / AS : -1;
        let pose = Math.abs(pvx) < 70 ? 0 : pvx < 0 ? 1 : 2, lift = 0;
        if (swat) { if (st < CFG.SWAT_WINDUP_MS) { pose = 3; lift = 3; } else if (st < CFG.SWAT_WINDUP_MS + CFG.SWAT_IMPACT_MS) { pose = 0; lift = 3 * (1 - (st - CFG.SWAT_WINDUP_MS) / CFG.SWAT_IMPACT_MS); } else if (st < CFG.SWAT_WINDUP_MS + CFG.SWAT_IMPACT_MS + 60) pose = 4; else pose = 5; }
        pvx *= .9;
        const ax = Math.round(sx * 2), ay = Math.round(sy * 2);
        g.globalAlpha = .22; g.fillStyle = '#1e120a'; g.beginPath(); g.ellipse(ax + 5 + lift * 2, ay + 7 + lift * 2, 12 - (pose === 4 ? 2 : 0), 6, 0, 0, 6.283); g.fill(); g.globalAlpha = 1;
        g.drawImage(IM.sw, pose * SW.cell[0], swIdx * SW.cell[1], SW.cell[0], SW.cell[1], ax - SW.pivot[0], ay - SW.pivot[1] - lift, SW.cell[0], SW.cell[1]);
      }
      // LAYER 11: 효과
      for (let i = fx.length - 1; i >= 0; i--) { const e = fx[i]; e.t += dt;
        if (e.k === 'ring') { if (e.t > .16) { fx.splice(i, 1); continue; } const r = 4 + e.t * 50; g.globalAlpha = 1 - e.t / .16; for (let k = 0; k < 20; k++) { const a = k / 20 * 6.283; P1(e.x * 2 + Math.cos(a) * r, e.y * 2 + Math.sin(a) * r * .8, '#fff6c8'); } g.globalAlpha = 1; }
        else if (e.k === 'star') { if (e.t > e.life) { fx.splice(i, 1); continue; } e.x += e.vx * dt / 2; e.y += e.vy * dt / 2; e.vy += 60 * dt; const X = e.x * 2, Y = e.y * 2; g.globalAlpha = 1 - e.t / e.life; P1(X, Y, e.col); P1(X - 1, Y, e.col); P1(X + 1, Y, e.col); P1(X, Y - 1, e.col); P1(X, Y + 1, e.col); g.globalAlpha = 1; }
        else if (e.k === 'wind') { if (e.t > .22) { fx.splice(i, 1); continue; } g.globalAlpha = 1 - e.t / .22; for (const [ox, oy, s] of [[-9, -4, -1], [9, -3, 1], [-7, 6, -1], [8, 6, 1]]) { const r = 3 + e.t * 30; for (let k = 0; k < 4; k++) P1(e.x * 2 + ox + s * (r + k), e.y * 2 + oy + (k - 1.5) * .6 * s, '#ffffff'); } g.globalAlpha = 1; }
      }
    });

    /* 첫 화면 아이콘(모기 · 파리채) */
    c.after(0, function paintIcons() { if (!IM.mosq || !IM.sw) { if (!c.over) c.after(120, paintIcons); return; } for (const [e, key, sx, sy, w, hh] of icons) { const q = e.getContext('2d'); q.imageSmoothingEnabled = false; if (key === 'mosq') q.drawImage(IM.mosq, 0, kinds[0] * 28, 32, 28, 0, 0, 32, 28); else q.drawImage(IM.sw, 0, swIdx * MOSQ_SW_META.cell[1], 56, 56, 0, 0, 40, 40); } });

    if (window.__mosqTest) window.__toegun.mosq = {
      info: () => ({ ready, buzz: !!bz, scene: scene.id, swatter: MOSQ_SWATTERS[swIdx][0], designs: kinds.map(k => MOSQ_TYPES[k][0]), pats: ms.map(m => m.pat), got, miss, maxMiss, finished, distractors: ds.map(d => MOSQ_DISTRACTORS[d.kind][0]), limit: c.limit, speed: c.speed, spots: spots.length, props: placed.map(p => p.id), boxes: placed.map(p => p.box) }),
      insects: () => ms.map(m => ({ kind: MOSQ_TYPES[m.kind][0], x: +m.x.toFixed(2), y: +m.y.toFixed(2), st: m.st, alive: m.alive, r: radius(m) })),
      dists: () => ds.map(d => ({ x: +d.x.toFixed(2), y: +d.y.toFixed(2) })),
      /* 화면과 떨어진 모의 비행: 같은 단계 함수로 secs초 동안 fps 간격(그 안에서 120Hz로 나눔) */
      sim: (secs, fps) => { const sm = kinds.map(mkM), dt = 1 / fps; let oob = 0, maxStep = 0, rests = 0, lands = 0, bad = 0, x0 = 999, x1 = -1, y0 = 999, y1 = -1;
        for (let tt = 0; tt < secs; tt += dt) { const n = Math.max(1, Math.ceil(dt * 120)), h1 = dt / n;
          for (const m of sm) { const bx = m.x, by = m.y, was = m.st; for (let k = 0; k < n; k++) stepM(m, h1); const stp = Math.hypot(m.x - bx, m.y - by); if (was !== 'approach' || m.st !== 'land') maxStep = Math.max(maxStep, stp / dt);
            if (m.x < X0 - .01 || m.x > X1 + .01 || m.y < Y0 - .01 || m.y > Y1 + .01) oob++; x0 = Math.min(x0, m.x); x1 = Math.max(x1, m.x); y0 = Math.min(y0, m.y); y1 = Math.max(y1, m.y);
            if (was !== 'land' && m.st === 'land') { lands++; if (!spots.some(s => Math.abs(s.x - m.x) < .01 && Math.abs(s.y - FEET - m.y) < .01)) bad++; }
            if (was !== 'rest' && m.st === 'rest') rests++; } }
        return { oob, maxSpeed: +maxStep.toFixed(1), lands, rests, badLand: bad, box: [+x0.toFixed(1), +x1.toFixed(1), +y0.toFixed(1), +y1.toFixed(1)] }; },
      bag: n => { const out = []; for (let i = 0; i < n; i++) out.push(mosqPickScene().id); return out; }
    };
  } });
