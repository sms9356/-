add({ id: 'mosq', name: '야근 모기', cmd: '모기 세 마리를 전부 잡아라', hint: '클릭으로 파리채 · 헛손질은 6번까지', boss: '사무실에 모기가 있더군. 잡고 가게.', time: MOSQ_CONFIG.TIME_LIMIT, lv: 1, icon: '🦟',
  setup(root, c) {
    /* v4.5 remaster: 16비트풍 도트 사무실(배경 5종 · 소품 30여 종을 안전 칸에 무작위 배치) 위를 모기 3마리(10종 중)가
       서로 다른 비행 패턴으로 날다가 책상·소품 위에 내려앉아 쉼. 누르는 순간 판정(비행 반경 7 · 쉬는 중 9, 논리 213×137 단위 그대로).
       헛손질은 일반 6번·완화 9번까지 허용, 그다음 헛손질에서 실패. 방해 곤충은 목표가 아니며 눌러도 헛손질과 같음 */
    if (!document.getElementById('mq-css')) document.head.append(h('style', { id: 'mq-css' }, MOSQ_CSS));
    /* v12.5: 규칙 · 비행 · 판정은 그대로 두고 배경 분위기 · 조작 효과 · 끝 장면만 더함 */
    const TST = window.__mosqTest && typeof window.__mosqTest === 'object' ? window.__mosqTest : null, RM = !!window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches, mathRandom = Math.random;
    if (TST && TST.seed != null) { let sd = (+TST.seed * 7919 + 17) % 2147483647 || 1; Math.random = () => (sd = sd * 16807 % 2147483647) / 2147483647; }   // 시험에서만: 같은 씨앗 → 같은 판
    const CFG = MOSQ_CONFIG, AS = CFG.ANIMATION_SPEED || 1, IMG = MOSQ_IMG;
    root.classList.add('mq-root');
    const AW = 426, AH = 274, FEET = 3.5;                     // 도트 화면(논리 좌표 ×2), 몸통 중심 → 발끝(논리)
    const X0 = 8, X1 = 205, Y0 = 20, Y1 = 128;               // 기존 경계(몸통 중심)
    const cv = h('canvas', { class: 'mq-cv', width: AW, height: AH }), g0 = cv.getContext('2d'); let g = g0; g0.imageSmoothingEnabled = false;
    const FQ = 2, fcv = h('canvas', { class: 'mq-fx', width: 852 * FQ, height: 548 * FQ }), fg = fcv.getContext('2d');   // 효과 · 곤충 · 파리채 층
    root.append(cv, fcv);
    const scene = TST && TST.map != null ? MOSQ_SCENES[clamp(+TST.map || 0, 0, 4)] : mosqPickScene(), maxMiss = c.relax ? CFG.RELAXED_MAX_MISSES : CFG.MAX_MISSES;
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
      bakeAmb(); if (IM.bg) bq.drawImage(IM.bg, 0, 0); if (mi === 0) bq.drawImage(A.light, 0, DY);   // 아침 햇살은 소품 밑에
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

    /* ---- 효과 층(art/weak-v122/src/fx.js 를 네 업무에 끼워 넣음 · 852×548 좌표에 그리는 입자 · 고리 · 빛 · 글자, 전부 미리 구운 조각을 붙임) ---- */
    const FXL = (() => {
      const mk = (w, hh, s) => { const k = document.createElement('canvas'); k.width = Math.ceil(w * (s || 2)); k.height = Math.ceil(hh * (s || 2)); const q = k.getContext('2d'); q.scale(s || 2, s || 2); return [k, q]; };
      const RGB = { gold: '255,214,110', white: '255,250,235', red: '255,86,66', green: '110,240,150', blue: '110,190,255', ice: '196,238,255', orange: '255,150,70', pink: '255,140,190', violet: '176,130,255' }, GLOW = {}, STREAK = {}, STAR = {}, RAY = {}, EDGE = {};
      const glow = c0 => GLOW[c0] || (GLOW[c0] = (() => { const [k, q] = mk(64, 64), v = RGB[c0], gr = q.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, `rgba(${v},.95)`); gr.addColorStop(.35, `rgba(${v},.42)`); gr.addColorStop(1, `rgba(${v},0)`); q.fillStyle = gr; q.fillRect(0, 0, 64, 64); return k; })());
      const PUFF = {}, puff = v => PUFF[v] || (PUFF[v] = (() => { const [k, q] = mk(32, 32); for (const [x, y, r] of [[16, 16, 14], [11, 13, 8], [21, 12, 8], [19, 21, 8]]) { const gr = q.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, v); gr.addColorStop(1, 'rgba(0,0,0,0)'); q.globalAlpha = .5; q.fillStyle = gr; q.beginPath(); q.arc(x, y, r, 0, 6.29); q.fill(); } return k; })());
      const streak = c0 => STREAK[c0] || (STREAK[c0] = (() => { const [k, q] = mk(48, 8), v = RGB[c0], gr = q.createLinearGradient(0, 0, 48, 0); gr.addColorStop(0, `rgba(${v},0)`); gr.addColorStop(.75, `rgba(${v},.85)`); gr.addColorStop(1, 'rgba(255,255,255,.95)'); q.fillStyle = gr; q.beginPath(); q.moveTo(0, 4); q.lineTo(42, 1); q.arc(44, 4, 3, -1.5, 1.5); q.lineTo(0, 4); q.fill(); return k; })());
      const star = c0 => STAR[c0] || (STAR[c0] = (() => { const [k, q] = mk(32, 32), v = RGB[c0]; q.translate(16, 16); for (const [r, w, a] of [[15, 3.6, .55], [13, 2, 1]]) { q.fillStyle = `rgba(${a === 1 ? '255,255,255' : v},${a})`; q.beginPath(); for (let i = 0; i < 8; i++) { const an = i * Math.PI / 4, rr = i % 2 ? w : r; q.lineTo(Math.cos(an) * rr, Math.sin(an) * rr); } q.fill(); } return k; })());
      /* 돌아가는 빛살(한 장으로 구움, 바깥은 부드럽게 사라짐) */
      const rayCv = c0 => RAY[c0] || (RAY[c0] = (() => { const [k, q] = mk(512, 512, 1), v = RGB[c0], gr = q.createRadialGradient(256, 256, 0, 256, 256, 256); gr.addColorStop(0, `rgba(${v},.75)`); gr.addColorStop(.5, `rgba(${v},.28)`); gr.addColorStop(1, `rgba(${v},0)`); q.fillStyle = gr; q.translate(256, 256); for (let i = 0; i < 12; i++) { q.save(); q.rotate(i * Math.PI / 6); q.translate(-256, -256); q.beginPath(); q.moveTo(256, 256); q.lineTo(512, 226); q.lineTo(512, 286); q.fill(); q.restore(); } return k; })());
      /* 가장자리 빛 테(색마다 한 장) */
      const edgeCv = v => EDGE[v] || (EDGE[v] = (() => { const [k, q] = mk(284, 183, 1), gr = q.createRadialGradient(142, 92, 74, 142, 92, 172); gr.addColorStop(0, `rgba(${v},0)`); gr.addColorStop(1, `rgba(${v},1)`); q.fillStyle = gr; q.fillRect(0, 0, 284, 183); return k; })());
      const P = [], RI = [], GL = [], PO = [], pick1 = a => Array.isArray(a) ? a[Math.floor(Math.random() * a.length)] : a, F = (q, px) => { q.font = `900 ${px}px 'Galmuri11','Galmuri Display',sans-serif`; };
      const CONF = ['#ffd36b', '#8affa0', '#9ad0ff', '#ff9ab0', '#fff', '#c9a2ff'], LEAF = ['#8fd46a', '#6cc05a', '#cfe88a'];
      const put = o => { if (P.length < 420) P.push(Object.assign({ t: 0, vx: 0, vy: 0, g: 0, drag: 0, r: 0, vr: 0, s: 3, life: .7, k: 'dot', a: 1 }, o)); };
      /* 뿌리기: 부채꼴(ang ± spread) */
      const burst = (x, y, n, o) => { o = o || {}; const sp = o.sp || 160, wide = o.spread == null ? Math.PI : o.spread; for (let i = 0; i < n; i++) { const a = (o.ang || 0) + (Math.random() * 2 - 1) * wide, v = sp * (.35 + Math.random() * .8); put({ k: o.k || 'streak', c: pick1(o.c || 'gold'), x: x + (Math.random() - .5) * (o.w || 0), y: y + (Math.random() - .5) * (o.h || 0), vx: Math.cos(a) * v, vy: Math.sin(a) * v - (o.lift || 0), g: o.g == null ? 260 : o.g, drag: o.drag == null ? 1.6 : o.drag, s: (o.s || 3) * (.7 + Math.random() * .6), life: (o.life || .6) * (.7 + Math.random() * .5), r: Math.random() * 6.28, vr: (Math.random() - .5) * 10, a: o.a || 1 }); } };
      const ring = (x, y, r, c0, w, life) => RI.push({ x, y, r, c: RGB[c0] || c0, w: w || 6, t: 0, life: life || .5 });
      const flare = (x, y, r, c0, life, a) => GL.push({ x, y, r, c: c0, t: 0, life: life || .4, a: a || 1 });
      const pop = (s, x, y, c0, px, o) => PO.push(Object.assign({ s, x, y, c: c0 || '#fff', px: px || 22, t: 0, life: 1, rise: 34 }, o));
      const confetti = (x, y, n, w, up) => { for (let i = 0; i < n; i++) put({ k: 'conf', c: CONF[i % 6], x: x + (Math.random() - .5) * (w || 300), y: y + (Math.random() - .5) * 90, vx: (Math.random() - .5) * 380, vy: -(up == null ? 170 : up) - Math.random() * 220, g: 330, drag: .9, life: 2 + Math.random() * .6, r: Math.random() * 6, vr: (Math.random() - .5) * 13, s: 4 + Math.random() * 3 }); };
      const firework = (x, y, c0) => { flare(x, y, 90, c0, .45); ring(x, y, 74, c0, 5, .5); burst(x, y, 26, { c: [c0, 'white'], sp: 210, g: 130, life: .9, drag: 1.9 }); burst(x, y, 8, { k: 'star', c: c0, sp: 120, g: 60, life: .9, s: 9 }); };
      const step = dt => { const go = (A, f) => { for (let i = A.length - 1; i >= 0; i--) { const p = A[i]; p.t += dt; if (p.t >= p.life) A.splice(i, 1); else if (f) f(p); } };
        go(P, p => { const k = Math.max(0, 1 - p.drag * dt); p.vx *= k; p.vy = p.vy * k + p.g * dt; p.x += (p.vx + (p.sway ? Math.sin(p.t * 4 + p.r) * p.sway : 0)) * dt; p.y += p.vy * dt; if (p.k !== 'streak') p.r += p.vr * dt; }); go(RI); go(GL); go(PO); };
      const drawP = (g, p) => { const u = p.t / p.life, a = Math.min(1, (1 - u) * 1.8) * p.a; g.globalAlpha = a;
        if (p.k === 'streak') { const v = Math.hypot(p.vx, p.vy), l = Math.min(44, 8 + v * .11); g.save(); g.translate(p.x, p.y); g.rotate(Math.atan2(p.vy, p.vx)); g.drawImage(streak(p.c), -l, -p.s * .8, l, p.s * 1.6); g.restore(); }
        else if (p.k === 'glow') { const s = p.s * (1 - u * .5); g.drawImage(glow(p.c), p.x - s, p.y - s, s * 2, s * 2); }
        else if (p.k === 'star') { const s = p.s * (.6 + .4 * Math.sin(p.t * 14 + p.r)); g.drawImage(star(p.c), p.x - s, p.y - s, s * 2, s * 2); }
        else if (p.k === 'smoke') { const s = p.s * (1 + u * 1.8); g.globalAlpha = a * .8; g.drawImage(puff(p.c), p.x - s * 1.3, p.y - s * 1.3, s * 2.6, s * 2.6); }
        else if (p.k === 'ink') { g.fillStyle = p.c; g.beginPath(); g.ellipse(p.x, p.y, p.s * 1.25, p.s * .8, Math.atan2(p.vy, p.vx), 0, 6.29); g.fill(); }
        else if (p.k === 'snow') { g.strokeStyle = '#eaf8ff'; g.lineWidth = Math.max(1, p.s * .2); const s = p.s, ca = Math.cos(p.r), sa = Math.sin(p.r); g.beginPath(); for (let i = 0; i < 3; i++) { const an = p.r + i * Math.PI / 3, X = Math.cos(an) * s, Y = Math.sin(an) * s; g.moveTo(p.x - X, p.y - Y); g.lineTo(p.x + X, p.y + Y); } g.stroke(); }
        else { g.save(); g.translate(p.x, p.y); g.rotate(p.r); const fl = p.k === 'chip' || p.k === 'shard' ? 1 : .25 + .75 * Math.abs(Math.cos(p.t * 6 + p.s)); g.scale(1, fl); g.fillStyle = p.c;
          if (p.k === 'conf') g.fillRect(-p.s, -p.s * .6, p.s * 2, p.s * 1.2); else if (p.k === 'paper') { g.fillRect(-p.s, -p.s * 1.25, p.s * 2, p.s * 2.5); g.fillStyle = '#a9b0be'; for (let i = 0; i < 3; i++) g.fillRect(-p.s * .65, -p.s * .8 + i * p.s * .55, p.s * (i === 2 ? .7 : 1.3), Math.max(1, p.s * .14)); }
          else if (p.k === 'leaf') { g.beginPath(); g.moveTo(-p.s, 0); g.quadraticCurveTo(0, -p.s * .8, p.s, 0); g.quadraticCurveTo(0, p.s * .8, -p.s, 0); g.fill(); }
          else if (p.k === 'shard') { g.beginPath(); g.moveTo(-p.s, p.s * .5); g.lineTo(0, -p.s * 1.3); g.lineTo(p.s * .8, p.s * .7); g.fill(); g.fillStyle = 'rgba(255,255,255,.55)'; g.beginPath(); g.moveTo(-p.s, p.s * .5); g.lineTo(0, -p.s * 1.3); g.lineTo(-p.s * .1, p.s * .5); g.fill(); }
          else g.fillRect(-p.s, -p.s * .5, p.s * 2, p.s); g.restore(); } g.globalAlpha = 1; };
      const LIT = { streak: 1, glow: 1, star: 1 };
      /* 그리기: 빛은 더하기 합성, 나머지는 보통 합성 */
      const draw = g => { g.save(); g.lineCap = 'round'; for (const p of P) if (!LIT[p.k]) drawP(g, p);
        g.globalCompositeOperation = 'lighter'; for (const p of GL) { const u = p.t / p.life, s = p.r * (.6 + .5 * u); g.globalAlpha = (1 - u) * (1 - u) * p.a; g.drawImage(glow(p.c), p.x - s, p.y - s, s * 2, s * 2); } g.globalAlpha = 1; for (const p of P) if (LIT[p.k]) drawP(g, p); g.globalCompositeOperation = 'source-over';
        for (const p of RI) { const u = p.t / p.life, e = 1 - (1 - u) * (1 - u); g.strokeStyle = `rgba(${p.c},${(1 - u).toFixed(3)})`; g.lineWidth = Math.max(.6, p.w * (1 - u)); g.beginPath(); g.arc(p.x, p.y, p.r * (.25 + .75 * e), 0, 6.29); g.stroke(); } g.restore(); };
      const label = (g, s, x, y, px, col, lw) => { F(g, px); g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = lw || px * .26; g.strokeStyle = 'rgba(20,16,20,.94)'; g.strokeText(s, x, y); g.fillStyle = col; g.fillText(s, x, y); };
      const drawPop = g => { for (const p of PO) { const k = Math.min(1, p.t / .14), z = k < 1 ? .5 + .7 * k : 1 + .2 * Math.max(0, 1 - (p.t - .14) / .12); g.save(); g.globalAlpha = Math.min(1, (p.life - p.t) * 4); g.translate(p.x, p.y - p.t * p.rise); g.scale(z, z); label(g, p.s, 0, 0, p.px, p.c); g.restore(); } };
      const rays = (g, x, y, r, c0, a, rot) => { g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = a; g.translate(x, y); g.rotate(rot); g.drawImage(rayCv(c0), -r, -r, r * 2, r * 2); g.restore(); };
      const edge = (g, v, a, W, H) => { if (a <= .01) return; g.globalAlpha = Math.min(1, a); g.drawImage(edgeCv(v), 0, 0, W || 852, H || 548); g.globalAlpha = 1; };
      const spr = (g, kind, c0, x, y, s, a) => { g.globalAlpha = a == null ? 1 : a; g.drawImage(kind === 'star' ? star(c0) : glow(c0), x - s, y - s, s * 2, s * 2); g.globalAlpha = 1; };
      return { P, mk, put, burst, ring, flare, pop, confetti, firework, step, draw, drawPop, rays, edge, spr, label, streak, LEAF, CONF, RGB, clear: () => { P.length = RI.length = GL.length = PO.length = 0; } };
    })();
    /* ---- 여기까지 효과 층 ---- */
    /* ---------- v12.5 효과: 분위기 5가지 · 휘두르기 · 명중 · 헛손질 · 유리병 · 긴장 · 끝 장면 ----------
       모든 빛 · 글자는 곤충 그림보다 먼저(뒤에) 그려 곤충을 가리지 않음. 곤충 그림의 밝기 · 크기는 그대로 */
    const mkc = FXL.mk, mi = MOSQ_SCENES.indexOf(scene), LITE = mi !== 1 && mi !== 2, R0 = (a, b) => a + mathRandom() * (b - a), one = a => a[Math.floor(mathRandom() * a.length)];
    const LG = (q, a, s) => { const v = q.createLinearGradient(...a); s.forEach((x, i) => v.addColorStop(i / (s.length - 1), x)); return v; }, RG = (q, a, s) => { const v = q.createRadialGradient(...a); s.forEach(x => v.addColorStop(x[0], x[1])); return v; };
    const BODY = "'IBM Plex Sans KR','Malgun Gothic',sans-serif", TX = (q, s, x, y, px, col, al, w) => { q.font = `${w || 800} ${px}px ${BODY}`; q.textAlign = al || 'center'; q.textBaseline = 'middle'; q.fillStyle = col; q.fillText(s, x, y); }, RR = (q, x, y, w, hh, r, fill, line, lw) => { q.beginPath(); q.roundRect(x, y, w, hh, r); if (fill) { q.fillStyle = fill; q.fill(); } if (line) { q.lineWidth = lw || 3; q.strokeStyle = line; q.stroke(); } };
    const FS = { st: 'play', t: 0, clk: 0, at: performance.now(), end0: 0, endT: 0, why: '', cues: [], combo: 0, jig: [], snaps: [], caught: [], sw: null, zap: null, bang: [], ang: null, angT: R0(2.4, 4.4), fly: [], dust: [], spk: [], jarN: 0, last: 0, red: 0, beat: 0, room: null, frame: null, card: null, big: null, plate: null, ticks: 0, bolt: R0(3, 6), boltA: 0, meteor: null, metT: R0(2, 5) };
    const cue = (s, fn) => FS.cues.push([FS.clk + s, fn]);
    const sty = h('style', { id: 'mqx-css' }, [
      '.mq-fx{position:absolute;left:0;top:0;width:852px;height:548px;pointer-events:none}',
      '.mqx .mq-hud{left:36px;padding:5px 12px 5px 32px}', '.mqx-jar{position:absolute;left:-30px;top:-10px;width:54px;height:58px;transform-origin:50% 90%}', '.mqx-jar.go{animation:mqxJ .42s cubic-bezier(.3,1.6,.5,1)}', '@keyframes mqxJ{0%{transform:scale(1)}25%{transform:scale(1.22,.86)}55%{transform:scale(.92,1.14) rotate(-5deg)}100%{transform:none}}',
      '.mqx-pip{height:22px;margin-left:1px}', '.mqx .mq-hud.hurt{animation:mqxH .32s linear}', '@keyframes mqxH{0%,100%{transform:none}20%{transform:translate(-5px,1px)}45%{transform:translate(4px,-1px)}70%{transform:translate(-3px,0)}}', '.mqx .mq-hud.danger{border-color:#c4281e;box-shadow:0 3px 0 #7c1410,inset 0 -3px 0 #ffcdb8;background:#ffe9dc}',
      '.mqx-over .mq-hud,.mqx-over .mq-time{opacity:0;transition:opacity .12s}', '.mqx-over{cursor:default}',
      '.work.low:has(.mqx){animation:none;box-shadow:0 0 0 5px rgba(255,90,60,.55)}', '.work.low:has(.mqx) #lowfx{animation:none;opacity:.5}', '.work.low:has(.mqx-over){box-shadow:none}', '.work.low:has(.mqx-over) #lowfx{display:none}',
      '@media (prefers-reduced-motion: reduce){.mqx-jar.go,.mqx .mq-hud.hurt{animation:none}}'
    ].join('')); document.head.append(sty); root.classList.add('mqx');
    c.cleanup(() => { sty.remove(); FXL.clear(); if (window.__toegun && window.__toegun.mosq) delete window.__toegun.mosq; });
    const BF = {}; for (const k of ['smug', 'angry', 'sus']) load(BOSS_FACE[k] || BOSS_FACE.idle).then(i => { BF[k] = i; });
    const SIDS = ['02', '03', '04', '05', '06', '07', '08', '09', '10'], SNM = ['김병살', '싱유', '목츄리', '라무', '메루', '김쿼카', '한아련', '이투', '모나양']; let who = TST && TST.staff != null && SIDS.includes(String(TST.staff)) ? SIDS.indexOf(String(TST.staff)) : Math.floor(mathRandom() * 9), ACT = null; if (!(TST && TST.staff != null) && who === window.__mosqWho) who = (who + 1 + Math.floor(mathRandom() * 8)) % 9; window.__mosqWho = who; staffParts(SIDS[who], 420, p => { ACT = p; });

    /* ---- 도트 분위기(426×274 화면에 그대로 그림. 부드러운 빛은 점무늬로 바꿔 화풍을 맞춤) ---- */
    const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5], dith = (k, n) => { const q = k.getContext('2d'), d = q.getImageData(0, 0, k.width, k.height), a = d.data, W = k.width; for (let i = 3, p = 0; i < a.length; i += 4, p++) { if (!a[i]) continue; const v = a[i] / 255 * n, b = (BAY[(Math.floor(p / W) % 4) * 4 + (p % W) % 4] + .5) / 16; a[i] = Math.min(255, Math.round((Math.floor(v) + (v % 1 > b ? 1 : 0)) * 255 / n)); } q.putImageData(d, 0, 0); return k; };
    const lo = (w, hh, n, f) => { const [k, q] = mkc(w, hh, 1); f(q); return n ? dith(k, n) : k; }, lcg = s => () => (s = s * 16807 % 2147483647) / 2147483647;
    const A = {}, DY = Math.round(scene.deskBackY || 86) + 5;
    const quadP = (q, a, b, cc, d) => { q.beginPath(); q.moveTo(...a); q.lineTo(...b); q.lineTo(...cc); q.lineTo(...d); q.fill(); };
    const mkGlowL = (r, v, a) => lo(r * 2, Math.round(r * 1.5), 14, q => { q.scale(1, .75); q.fillStyle = RG(q, [r, r, 2, r, r, r], [[0, `rgba(${v},${a})`], [.5, `rgba(${v},${a * .45})`], [1, `rgba(${v},0)`]]); q.fillRect(0, 0, r * 2, r * 2); });
    function bakeAmb() {
      const H = AH - DY;
      if (mi === 0) { A.light = lo(AW, H, 16, q => { for (const [x, w] of [[40, 92], [140, 92], [250, 92]]) for (const [y0, y1] of [[6, 84], [94, 190]]) { q.fillStyle = LG(q, [0, y0, 0, y1], ['rgba(255,250,214,.5)', 'rgba(255,246,200,.3)']); quadP(q, [x + y0 * .45, y0], [x + w + y0 * .45, y0], [x + w + y1 * .45, y1], [x + y1 * .45, y1]); } });
        A.leaf = lo(170, 150, 0, q => { const r = lcg(77); q.strokeStyle = 'rgba(120,52,14,.26)'; q.lineWidth = 3; q.beginPath(); q.moveTo(170, 20); q.quadraticCurveTo(90, 40, 20, 110); q.stroke(); q.fillStyle = 'rgba(120,52,14,.26)'; for (let i = 0; i < 26; i++) { const u = i / 26, x = 165 - u * 145 + (r() - .5) * 26, y = 20 + u * u * 90 + (r() - .5) * 34; q.save(); q.translate(x, y); q.rotate(r() * 3.1); q.beginPath(); q.ellipse(0, 0, 11, 4.6, 0, 0, 7); q.fill(); q.restore(); } }); }
      if (mi === 1) { A.moon = lo(AW, H, 14, q => { q.fillStyle = LG(q, [0, 0, 0, H], ['rgba(150,190,255,.34)', 'rgba(130,172,255,.12)']); quadP(q, [214, 0], [262, 0], [196, H], [122, H]); quadP(q, [270, 0], [318, 0], [282, H], [208, H]); }); A.scr = mkGlowL(92, '110,226,206', .5); A.lamp = mkGlowL(84, '255,190,96', .55); }
      if (mi === 2) { A.light = [0, 1].map(s => lo(AW, AH, 16, q => { for (const [x, w] of s ? [[120, 26], [212, 20], [290, 34]] : [[90, 22], [160, 34], [252, 24]]) { q.fillStyle = LG(q, [x, 20, x + 150, AH], ['rgba(255,196,110,.55)', 'rgba(255,150,70,.34)', 'rgba(255,120,60,.06)']); quadP(q, [x, 70], [x + w, 70], [x + w * 2.3 + 136, AH], [x + 136, AH]); } })); A.sun = mkGlowL(58, '255,214,120', .75); }
      if (mi === 3) { A.wet = lo(AW, H, 0, q => { const r = lcg(31); for (let i = 0; i < 34; i++) { const x0 = r() * AW, p1 = r() * 6, p2 = r() * 6, w = 1 + Math.floor(r() * 4); let y = 0; q.fillStyle = i % 3 ? 'rgba(88,124,170,.13)' : 'rgba(60,96,150,.17)'; while (y < H) { const n = 4 + Math.floor(r() * 9); q.fillRect(Math.round(x0 + Math.sin(y / H * 12.566 + p1) * 3 + Math.sin(y / H * 31.416 + p2) * 1.6), y, w, n); y += n; } } }); A.cold = lo(AW, H, 14, q => { q.fillStyle = LG(q, [0, 0, 0, H], ['rgba(74,104,156,.34)', 'rgba(74,104,156,.12)', 'rgba(74,104,156,.24)']); q.fillRect(0, 0, AW, H); }); }
      if (mi === 4) { A.shade = lo(AW + 90, AH + 40, 18, q => { q.save(); q.translate((AW + 90) / 2, 170); q.scale(1, .62); q.fillStyle = RG(q, [0, 0, 60, 0, 0, 268], [[0, 'rgba(150,84,20,0)'], [.45, 'rgba(150,84,20,.1)'], [.75, 'rgba(140,72,18,.32)'], [1, 'rgba(120,58,16,.5)']]); q.fillRect(-300, -320, 600, 700); q.restore(); }); A.pool = mkGlowL(120, '255,255,240', .7); }
      A.mote = Array.from({ length: mi === 2 ? 30 : mi === 0 ? 22 : 12 }, () => ({ x: R0(0, AW), y: R0(DY, AH), v: R0(2, 7), p: R0(0, 6), s: R0(1, 3) }));
      A.rain = Array.from({ length: 46 }, () => ({ x: R0(-20, AW), y: R0(0, 84), v: R0(120, 190), n: 3 + Math.floor(R0(0, 5)) })); A.drop = Array.from({ length: 16 }, () => ({ x: R0(8, 188), y: R0(0, 60), v: 0, w: R0(0, 3) }));
      A.star = Array.from({ length: 24 }, () => [Math.floor(R0(4, AW - 4)), Math.floor(R0(0, 34)), R0(0, 6), R0(1.2, 3)]); A.bird = Array.from({ length: mi === 2 ? 6 : 3 }, (_, i) => ({ dx: i * R0(9, 13), dy: Math.abs(i - 2) * 3 + R0(0, 3), p: R0(0, 6) })); A.bx = R0(-60, AW * .6); A.by = mi === 2 ? 30 : 36; A.plane = R0(0, AW);
      if (BAKE.length === 0) bakeSprites();
    }
    /* 창밖(창틀 뒤): 새 떼 · 별 · 별똥별 · 비행기 · 비 · 번개 */
    const ambOut = (g, dt) => { const px = (x, y, w, hh, col, a) => { g.globalAlpha = a == null ? 1 : a; g.fillStyle = col; g.fillRect(Math.round(x), Math.round(y), w, hh); g.globalAlpha = 1; };
      if (mi === 0 || mi === 2 || mi === 4) { A.bx += dt * (mi === 2 ? 9 : 14); if (A.bx > AW + 70) A.bx = -90; const col = mi === 2 ? '#2a1636' : '#3c5a78'; for (const b of A.bird) { const x = A.bx - b.dx, y = A.by + b.dy + Math.sin(FS.clk + b.p) * 1.5, u = Math.floor(FS.clk * 5 + b.p) % 2; px(x, y, 1, 1, col); px(x - 2, y - (u ? 1 : 0), 2, 1, col); px(x + 1, y - (u ? 1 : 0), 2, 1, col); } }
      if (mi === 0) { A.plane = (A.plane + dt * 11) % (AW + 160); const x = A.plane - 40; for (let i = 1; i < 26; i++) px(x - i * 3, 9, 3, 1, '#ffffff', .75 * (1 - i / 26)); px(x, 8, 5, 2, '#ffffff'); px(x + 1, 6, 1, 6, '#e6eef8'); }
      if (mi === 1) { for (const [x, y, p, v] of A.star) px(x, y, 1, 1, '#ffffff', .25 + .75 * Math.max(0, Math.sin(FS.clk * v + p))); A.plane = (A.plane + dt * 13) % (AW + 40); if (Math.floor(FS.clk * 2.4) % 2) px(A.plane, 13, 2, 1, '#ff5a4a'); px(A.plane - 3, 14, 5, 1, '#8a97c4');
        FS.metT -= dt; if (FS.metT <= 0) { FS.metT = R0(5, 9); FS.meteor = { x: R0(120, 400), t: 0 }; } if (FS.meteor) { const m = FS.meteor; m.t += dt; if (m.t > .7) FS.meteor = null; else for (let i = 0; i < 14; i++) px(m.x - m.t * 150 + i * 2, 2 + m.t * 62 - i * .8, 2, 1, i < 3 ? '#ffffff' : '#a9c8ff', (1 - i / 14) * (1 - m.t / .7)); } }
      if (mi === 2) { const a = .55 + .16 * Math.sin(FS.clk * 1.3); g.globalAlpha = a; g.globalCompositeOperation = 'lighter'; g.drawImage(A.sun, 119 - A.sun.width / 2, 47 - A.sun.height / 2); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; for (let i = 0; i < 5; i++) px(104 + Math.sin(FS.clk * 1.1 + i * 2) * 5, 40 + i * 3, 30 - i * 3, 1, '#fff0b0', .4); }
      if (mi === 3) { g.fillStyle = 'rgba(64,80,112,.58)'; g.fillRect(0, 0, AW, 84); FS.bolt -= dt; if (FS.bolt <= 0) { FS.bolt = R0(5, 9); if (!RM) { FS.boltA = 1; A.zz = Array.from({ length: 9 }, (_, i) => [40 + (FS.clk * 37 % 110) + (i ? R0(-9, 9) : 0), i * 7]); } if (CFG.ENABLE_BUZZING_SOUND && FS.st === 'play') { burst(.5, 'lowpass', 130, .05); } } FS.boltA = Math.max(0, FS.boltA - dt * 2.6);
        if (FS.boltA > 0) { px(0, 0, AW, 84, '#dfe9ff', FS.boltA * .55); if (FS.boltA > .55 && A.zz) for (let i = 1; i < A.zz.length; i++) { const [a, b] = A.zz[i - 1], [e, f] = A.zz[i]; for (let k = 0; k < 7; k++) px(a + (e - a) * k / 7, b + (f - b) * k / 7, 2, 1, '#ffffff'); } }
        for (const d of A.rain) { d.y += d.v * dt; d.x -= d.v * dt * .16; if (d.y > 84) { d.y = -6; d.x = R0(0, AW + 14); } px(d.x, d.y, 1, d.n, '#dcebff', .72); } } };
    /* 방 안(책상 위, 곤충 뒤) */
    const ambIn = (g, dt) => { const T = FS.clk, px = (x, y, w, hh, col, a) => { g.globalAlpha = a; g.fillStyle = col; g.fillRect(Math.round(x), Math.round(y), w, hh); g.globalAlpha = 1; };
      if (mi === 0) { g.save(); g.beginPath(); g.rect(0, DY, AW, AH - DY); g.clip(); g.drawImage(A.leaf, Math.round(262 + Math.sin(T * .9) * 5), Math.round(DY - 14 + Math.sin(T * 1.3) * 3)); g.drawImage(A.leaf, Math.round(300 + Math.sin(T * .8 + 1) * 4), Math.round(DY + 74 + Math.sin(T * 1.1) * 3)); g.restore(); }
      if (mi === 1) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = .62 + .3 * Math.sin(T * .42); g.drawImage(A.moon, 0, DY); const f = .55 + .12 * Math.sin(T * 11) + .16 * Math.sin(T * 3.7) + (Math.floor(T * 7) % 9 === 0 ? -.22 : 0); for (const [x, y] of amb.screen) { g.globalAlpha = clamp(RM ? .55 : f, .15, 1); g.drawImage(A.scr, Math.round(x - 92), Math.round(y + 24)); } for (const [x, y] of amb.glow) { g.globalAlpha = !RM && T % 6.4 < .3 && Math.floor(T * 26) % 2 ? .25 : .85; g.drawImage(A.lamp, Math.round(x - 74), Math.round(y - 22)); } g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
        for (const [x, y] of amb.screen) { const u = (T * .45 % 1); px(x - 66, y - 30 + u * 50, 134, 1, '#c8fff0', .22); } }
      if (mi === 2) { const u = .5 + .5 * Math.sin(T * .55); g.globalAlpha = .4 + .45 * u; g.drawImage(A.light[0], 0, 0); g.globalAlpha = .85 - .45 * u; g.drawImage(A.light[1], 0, 0); g.globalAlpha = 1; }
      if (mi === 3) { g.drawImage(A.cold, 0, DY); const H = AH - DY, o = Math.round(T * 16) % H; g.save(); g.beginPath(); g.rect(0, DY, AW, H); g.clip(); g.drawImage(A.wet, 0, DY + o); g.drawImage(A.wet, 0, DY + o - H); g.restore(); if (FS.boltA > 0) px(0, 0, AW, AH, '#e8f0ff', FS.boltA * .22);
        for (const d of A.drop) { d.w -= dt; if (d.w <= 0) { d.v = R0(10, 34); d.w = R0(.5, 2.6); } d.y += d.v * dt; d.v *= .985; if (d.y > 64) { d.y = 0; d.x = R0(10, 186); } if (Math.abs(d.x - 98) > 3) { px(d.x, d.y, 2, 3, '#e8f4ff', .85); px(d.x, d.y - 5, 1, 5, '#bcd6f0', .4); } }
        { const u = (T % 5) / 5; g.save(); g.beginPath(); g.rect(252, 0, 158, 52); g.clip(); g.fillStyle = 'rgba(110,190,255,.2)'; quadP(g, [240 + u * 260, 0], [262 + u * 260, 0], [244 + u * 260, 54], [222 + u * 260, 54]); g.restore(); } }
      if (mi === 4) { const s = RM ? 0 : Math.sin(T * 1.25); g.globalAlpha = .7; g.drawImage(A.pool, Math.round(AW / 2 - 120 + s * 26), 96); g.globalAlpha = .95; g.drawImage(A.shade, Math.round(-45 + s * 26), -18); g.globalAlpha = 1; }
      for (const m of A.mote) { m.y -= m.v * dt * (mi === 2 ? .6 : 1); m.x += Math.sin(T * .7 + m.p) * 4 * dt; if (m.y < DY - 4) { m.y = AH; m.x = R0(0, AW); } const a = .25 + .6 * Math.max(0, Math.sin(T * m.s + m.p)); px(m.x, m.y, m.s > 2.4 ? 2 : 1, m.s > 2.4 ? 2 : 1, ['#fffbe0', '#cfe4ff', '#ffe6a8', '#ffffff', '#fff8dc'][mi], a); } };
    /* 책상(소품이 들썩일 때만 소품을 하나씩 따로 그림) */
    const dimP = {}, propIm = id => { const im = IM.props[id]; if (!scene.night || !im) return im; return dimP[id] || (dimP[id] = lo(im.width, im.height, 0, q => { q.filter = 'brightness(.62) saturate(.85)'; q.drawImage(im, 0, 0); q.filter = 'none'; })); };
    const drawDesk = g => { if (!FS.jig.length) { g.drawImage(bgc, 0, 0); return; } if (IM.bg) g.drawImage(IM.bg, 0, 0); if (mi === 0) g.drawImage(A.light, 0, DY); for (const p of placed.slice().sort((a, b) => a.y - b.y)) { if (MOSQ_PROP[p.id].frames) continue; const im = propIm(p.id); if (im) g.drawImage(im, p.box[0], p.box[1] - jigOf(p)); } };
    const jigOf = p => { for (const j of FS.jig) if (j.p === p) { const u = (j.t - j.d) / .2; if (u > 0 && u < 1) return Math.round(Math.sin(u * Math.PI) * j.a); if (u >= 1 && u < 1.6) return Math.round(Math.sin((u - 1) / .6 * Math.PI) * j.a * .4); } return 0; };

    /* ---- 미리 굽는 조각(밝은 책상 · 어두운 책상 어디서나 보이게 진한 테를 두름) ---- */
    const BAKE = [], SPK = {}, SW = {};
    function bakeSprites() { BAKE.push(1);
      for (const [n, a, b] of [['gold', '#ff9d00', '255,190,40'], ['sky', '#1f86f2', '90,180,255'], ['pink', '#f0508c', '255,130,180'], ['mint', '#12a866', '80,220,150']]) SPK[n] = (() => { const [k, q] = mkc(40, 40); q.fillStyle = RG(q, [20, 20, 0, 20, 20, 20], [[0, `rgba(${b},.7)`], [.4, `rgba(${b},.25)`], [1, `rgba(${b},0)`]]); q.fillRect(0, 0, 40, 40); q.translate(20, 20); for (const [r, w, col] of [[18, 5.4, '#5a2a08'], [16.5, 4.4, a], [12.5, 2.8, '#fff']]) { q.fillStyle = col; q.beginPath(); for (let i = 0; i < 8; i++) { const an = i * Math.PI / 4, rr = i % 2 ? w : r; q.lineTo(Math.cos(an) * rr, Math.sin(an) * rr); } q.fill(); } return k; })();
      const dv = ['255,240,214', '176,190,220', '255,206,160', '190,202,222', '255,250,228'][mi], de = ['150,84,30', '20,26,50', '70,20,14', '96,112,140', '150,110,40'][mi];
      SW.dust = (() => { const [k, q] = mkc(48, 48); q.fillStyle = RG(q, [24, 25, 8, 24, 25, 23], [[0, `rgba(${de},.34)`], [.7, `rgba(${de},.26)`], [1, `rgba(${de},0)`]]); q.fillRect(0, 0, 48, 48); for (const [x, y, r] of [[24, 25, 20], [15, 20, 13], [33, 20, 13], [27, 33, 12]]) { q.fillStyle = RG(q, [x, y, 0, x, y, r], [[0, `rgba(${dv},.8)`], [.6, `rgba(${dv},.5)`], [1, `rgba(${dv},0)`]]); q.beginPath(); q.arc(x, y, r, 0, 7); q.fill(); } return k; })();
      SW.shock = (() => { const [k, q] = mkc(200, 150); q.translate(100, 75); q.scale(1, .72); for (const [r, w, col] of [[88, 13, `rgba(${de},.5)`], [88, 6, `rgba(${dv},.95)`], [66, 3, `rgba(${dv},.55)`]]) { q.lineWidth = w; q.strokeStyle = col; q.beginPath(); q.arc(0, 0, r, 0, 7); q.stroke(); } return k; })();
      /* 내려치는 바람 줄(오른쪽 위에서 휘어 들어옴) */
      SW.wind = (() => { const [k, q] = mkc(200, 200); q.lineCap = 'round'; for (const [r, w, a0, a1] of [[88, 6, -1.35, .15], [74, 4, -1.2, .35], [60, 5, -1.45, -.05], [99, 3, -1.05, .02]]) for (const [ww, col] of [[w + 3, `rgba(${de},.32)`], [w, 'rgba(255,255,255,.95)']]) { q.strokeStyle = col; const n = 14; for (let i = 0; i < n; i++) { const u = i / n, v = (i + 1) / n; q.globalAlpha = Math.sin(v * Math.PI * .5) ** 1.4; q.lineWidth = Math.max(.8, ww * v); q.beginPath(); q.arc(100, 100, r, a1 + (a0 - a1) * (1 - u), a1 + (a0 - a1) * (1 - v), false); q.stroke(); } } return k; })();
      /* 빗나간 회오리 */
      SW.swirl = (() => { const [k, q] = mkc(90, 60); q.lineCap = 'round'; for (const [ww, col] of [[6, `rgba(${de},.45)`], [3, '#ffffff']]) { q.strokeStyle = col; q.lineWidth = ww; for (const [y, l, r] of [[16, 60, 7], [30, 74, 9], [45, 48, 6]]) { q.beginPath(); q.moveTo(6, y); q.lineTo(l, y); q.arc(l, y - r, r, Math.PI / 2, -Math.PI * .75, true); q.stroke(); } } return k; })();
      SW.bang = (() => { const [k, q] = mkc(26, 34); q.lineJoin = 'round'; for (const [lw, col] of [[7, '#3a1410'], [0, '#ffd23a']]) { q.fillStyle = q.strokeStyle = col; q.lineWidth = lw; q.beginPath(); q.moveTo(8, 5); q.lineTo(18, 5); q.lineTo(15, 20); q.lineTo(11, 20); q.closePath(); if (lw) q.stroke(); q.fill(); q.beginPath(); q.arc(13, 27, 3.2, 0, 7); if (lw) q.stroke(); q.fill(); } return k; })(); }
    const drawSpk = (g, p) => { const u = p.t / p.life, s = p.s * (u < .15 ? .5 + u / .15 * .5 : 1) * (1 - Math.max(0, u - .55) * 1.6); if (s <= 0) return; g.save(); g.translate(p.x, p.y); g.rotate(p.r); g.drawImage(SPK[p.c], -s, -s, s * 2, s * 2); g.restore(); };
    const stars = (x, y, n, sp, cols, s) => { for (let i = 0; i < n && FS.spk.length < 90; i++) { const a = i / n * 6.283 + R0(-.3, .3), v = sp * R0(.55, 1.15); FS.spk.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 40, r: R0(0, 3), vr: R0(-5, 5), s: s * R0(.7, 1.3), c: one(cols), t: 0, life: R0(.45, .8) }); } };
    const puffs = (x, y, n, sp) => { for (let i = 0; i < n && FS.dust.length < 60; i++) { const a = i / n * 6.283 + R0(-.2, .2), v = sp * R0(.7, 1.2); FS.dust.push({ x: x + Math.cos(a) * 18, y: y + Math.sin(a) * 12, vx: Math.cos(a) * v, vy: Math.sin(a) * v * .7, s: R0(12, 21), t: 0, life: R0(.34, .56) }); } };
    const place = (X, Y, up) => { const x = clamp(X, 104, 748), y = Y - up; if (y < 124 && Math.abs(x - 426) < 270 && pops.some(p => p.big)) return [x, Math.max(132, Y + 66)]; if (y > 88 || (x > 500 && x < 600 && y > 24)) return [x, y]; return [X < 426 ? X + 118 : X - 118, Math.max(92, Y - 14)]; };
    /* 글자는 한 번만 구워 둠(매 프레임 테두리 글자를 새로 그리지 않음) */
    const LB = {}, lab = (g, s, x, y, px, col, lw) => { const key = s + px + col; let k = LB[key]; if (!k) { const [m, q0] = mkc(4, 4, 1); q0.font = `900 ${px}px 'Galmuri11','Galmuri Display',sans-serif`; const w = Math.ceil(q0.measureText(s).width + px), hh = Math.ceil(px * 1.7), [b, q] = mkc(w, hh, 2.5); FXL.label(q, s, w / 2, hh / 2, px, col, lw); k = LB[key] = [b, w, hh]; } g.drawImage(k[0], x - k[1] / 2, y - k[2] / 2, k[1], k[2]); };
    const pops = [], popF = (s, x, y, col, px, o) => pops.push(Object.assign({ s, x, y, c: col, px, t: 0, life: 1, rise: 20 }, o)), drawPops = g => { for (const p of pops) { const k = Math.min(1, p.t / .1), z = k < 1 ? .6 + .65 * k : 1 + .25 * Math.max(0, 1 - (p.t - .1) / .1); g.save(); g.globalAlpha = Math.min(1, (p.life - p.t) * 5); g.translate(p.x, p.y - p.t * p.rise); g.scale(z, z); lab(g, p.s, 0, 0, p.px, p.c); g.restore(); } };
    const banner = (s, col, px) => { FS.bang.length = pops.length = 0; popF(s, 426, 86, col, px || 27, { life: 1.25, rise: 5, big: 1 }); };

    /* ---- 조작마다 ---- */
    const fxSwing = (x, y) => { const X = x * 4, Y = y * 4; for (let i = pops.length - 1; i >= 0; i--) if (!pops[i].big) pops.splice(i, 1); FS.sw = { X, Y, t: 0 };
      cue(.05, () => { FXL.ring(X, Y, 54, LITE ? '255,250,235' : 'white', 5, .26); puffs(X, Y, RM ? 5 : 14, 130); FS.sh = { X, Y, t: 0 }; if (!RM) for (const p of placed) { const dx = Math.max(p.box[0] - X / 2, 0, X / 2 - p.box[0] - p.box[2]), dy = Math.max(p.box[1] - Y / 2, 0, Y / 2 - p.box[1] - p.box[3]), d = Math.hypot(dx, dy); if (d < 74) { FS.jig = FS.jig.filter(j => j.p !== p); FS.jig.push({ p, t: 0, d: d * .0011, a: Math.max(1, 4 * (1 - d / 80)) }); } } }); };
    const fxHit = (m, rested) => { const X = m.x * 4, Y = m.y * 4, n = ++FS.combo, last = got >= CFG.TARGET_COUNT; buzz(24, .5); if (last) pops.length = 0;
      FS.caught.push({ kind: m.kind, t: FS.t, rested }); FS.zap = { X, Y, t: 0, k: 0, n: 4 + n * 2, pts: [] };
      FXL.flare(X, Y, 84 + n * 22, n > 1 ? 'gold' : 'white', .24, .85); FXL.ring(X, Y, 62 + n * 12, LITE ? '255,140,30' : 'gold', 7, .38); if (n > 1) cue(.07, () => FXL.ring(X, Y, 96 + n * 14, LITE ? '40,130,240' : 'blue', 5, .42)); if (n > 2) cue(.14, () => FXL.ring(X, Y, 150, LITE ? '240,80,140' : 'pink', 5, .5));
      stars(X, Y, 7 + n * 5, 150 + n * 40, n > 2 ? ['gold', 'pink', 'sky', 'mint'] : n > 1 ? ['gold', 'sky'] : ['gold'], 9 + n * 2); if (!LITE) FXL.burst(X, Y, 10 + n * 6, { c: ['gold', 'white', 'blue'], sp: 190 + n * 40, g: 150, life: .5 }); for (let i = 0; i < 2 + n; i++) c.after(30 + i * 45, () => tone(1900 + R0(-500, 700), .03, 'sawtooth', .012));
      if (!last) { const [px0, py0] = place(X, Y, 58); popF('찰싹!', px0, py0, '#ffe14a', 34, { life: .75, rise: 20 }); if (n > 1) popF(`${n}마리 연속!`, px0, py0 + (py0 > Y ? 32 : -32), '#8fe0ff', 22, { life: .95, rise: 20 }); }
      if (n > 1) [660, 880, 1100].slice(0, n).forEach((f, i) => c.after(90 + i * 70, () => tone(f, .1, 'triangle', .035)));
      cue(.44, () => { m.jar = true; FS.fly.push({ kind: m.kind, x: m.x * 4, y: m.y * 4, t: 0, f: m.face }); });
      if (got === CFG.TARGET_COUNT - 1) { cue(.62, () => { if (FS.st !== 'play') return; FS.last = 1; banner('마지막 한 마리!', '#ffd23a', 28); tone(392, .12, 'triangle', .04); tone(523, .16, 'triangle', .04, .12); }); c.after(700, () => { if (!FS.room) { bakeRoom(); FS.big = FS.big || bakeBig(); } }); } };
    const DN = ['집파리', '날파리', '초파리', '나방', '깔따구'];
    const fxMiss = (x, y) => { const X = x * 4, Y = y * 4, rem = maxMiss - miss; FS.combo = 0; if (rem <= 0) pops.length = 0; buzz(12, .25);
      let nm = null, dm = 1e9; for (const m of ms) if (m.alive) { const d = Math.hypot(m.x - x, m.y - y); if (d < dm) { dm = d; nm = m; } }
      let bug = null, db = 9; for (const d of ds) { const q = Math.hypot(d.x - x, d.y - y); if (q < db) { db = q; bug = d; } }
      FS.snaps.push({ x, y, bug: bug ? bug.kind : -1, m: nm ? { x: nm.x, y: nm.y, kind: nm.kind, f: nm.face, d: dm } : null });
      const near = [...ms.filter(m => m.alive), ...ds].filter(o => Math.hypot(o.x - x, o.y - y) < 26); for (const o of near) FS.bang.push({ o, t: 0 });
      const [px0, py0] = place(X, Y, 56);
      if (bug) { FXL.ring(X, Y, 58, '70,150,255', 6, .4); popF(`모기가 아니라 ${DN[bug.kind]}!`, clamp(px0, 140, 712), py0, '#a8dcff', 22, { life: 1.05, rise: 16 }); stars(X, Y, 5, 90, ['sky'], 8); tone(300, .09, 'square', .02); tone(240, .14, 'square', .02, .1); }
      else { FS.swl = { X, Y, t: 0 }; popF(near.length ? '아깝다!' : '허공을 쳤어요', px0, py0, '#ffd2c2', 21, { life: .8, rise: 18 }); burst(.13, 'highpass', 2400, .018); }
      const r = pipC.getBoundingClientRect(), q = root.getBoundingClientRect(), k = 852 / (q.width || 852), bx = (r.left - q.left) * k + ((maxMiss - miss) + .5) * PW, by = (r.top - q.top) * k + 12; if (miss <= maxMiss) for (let i = 0; i < 9; i++) FXL.put({ k: 'shard', c: one(['#d8382c', '#8a1c14', '#ffb0a0']), x: bx + R0(-4, 4), y: Math.max(by, 40), vx: R0(-90, 90), vy: R0(-60, 40), g: 520, life: .8, r: R0(0, 6), vr: R0(-9, 9), s: R0(2.4, 4.4) });
      drawPips(); hudEl.classList.remove('hurt'); void hudEl.offsetWidth; hudEl.classList.add('hurt'); hudEl.classList.toggle('danger', rem <= 1);
      if (rem === 1) cue(.45, () => { if (FS.st === 'play' && maxMiss - miss === 1) { FS.red = 1; banner('헛손질 한 번 남음!', '#ffb08a', 26); } }); if (rem === 0) cue(.45, () => { if (FS.st === 'play') { FS.red = 2; banner('또 빗나가면 끝!', '#ff8a72', 28); tone(196, .2, 'sawtooth', .025); } }); };

    /* ---- 진행 표시: 유리병 · 남은 헛손질 파리채 ---- */
    const PW = maxMiss > 6 ? 12 : 14, jarC = h('canvas', { class: 'mqx-jar', width: 162, height: 174 }), pipC = h('canvas', { class: 'mqx-pip', width: PW * maxMiss * 3, height: 66, style: `width:${PW * maxMiss}px` }); let hudEl = null;
    const jarPic = (q, w, n, sheet) => { const s = w / 54; q.save(); q.scale(s, s); q.lineJoin = 'round';
      q.fillStyle = 'rgba(0,0,0,.28)'; q.beginPath(); q.ellipse(28, 54.5, 21, 3.4, 0, 0, 7); q.fill(); const body = () => { q.beginPath(); q.moveTo(13, 13); q.lineTo(41, 13); q.quadraticCurveTo(48, 17, 48, 24); q.lineTo(48, 47); q.quadraticCurveTo(48, 54, 41, 54); q.lineTo(13, 54); q.quadraticCurveTo(6, 54, 6, 47); q.lineTo(6, 24); q.quadraticCurveTo(6, 17, 13, 13); q.closePath(); };
      body(); q.fillStyle = LG(q, [6, 0, 48, 0], ['#a9d4e8', '#e6f6fc', '#cbe8f4', '#93c0d8']); q.fill(); q.save(); body(); q.clip(); q.imageSmoothingEnabled = false; q.fillStyle = 'rgba(70,130,160,.28)'; q.fillRect(6, 48, 42, 6);
      if (sheet) for (let i = 0; i < n; i++) { const k = FS.caught[i] ? FS.caught[i].kind : 0, [x, y] = [[7, 27], [20, 25], [13, 12]][i]; q.drawImage(sheet, 24 * 32, k * 28, 32, 28, x - 2, y, 32, 28); } q.restore();
      q.strokeStyle = '#22405a'; q.lineWidth = 2.6; body(); q.stroke(); q.fillStyle = 'rgba(255,255,255,.75)'; q.beginPath(); q.roundRect(10, 21, 4, 22, 2); q.fill(); q.beginPath(); q.roundRect(10, 45, 4, 4, 2); q.fill();
      RR(q, 9, 4, 36, 10, 3, LG(q, [0, 4, 0, 14], ['#ffd67a', '#d9922e']), '#4a2a10', 2.4); q.fillStyle = '#4a2a10'; for (const x of [18, 27, 36]) q.fillRect(x - 1.4, 7, 2.8, 2.8); q.restore(); };
    const drawJar = () => { const q = jarC.getContext('2d'); q.setTransform(1, 0, 0, 1, 0, 0); q.clearRect(0, 0, 162, 174); jarPic(q, 162, FS.jarN, IM.mosq); };
    const drawPips = () => { const q = pipC.getContext('2d'); q.setTransform(3, 0, 0, 3, 0, 0); q.clearRect(0, 0, PW * maxMiss, 22); for (let i = 0; i < maxMiss; i++) { const on = i < maxMiss - miss, x = i * PW + PW / 2; q.globalAlpha = on ? 1 : .55; q.strokeStyle = on ? '#22305a' : '#8d8371'; q.lineWidth = 2.4; q.lineCap = 'round'; q.beginPath(); q.moveTo(x, 12); q.lineTo(x, 20); q.stroke(); RR(q, x - PW / 2 + 1.6, 2, PW - 3.2, 11, 3, on ? (maxMiss - miss <= 1 ? '#ff6a4a' : '#ffb63a') : '#cfc3a8', on ? '#22305a' : '#8d8371', 1.8); if (on) { q.fillStyle = 'rgba(255,255,255,.75)'; q.fillRect(x - PW / 2 + 3.6, 4, 2, 5); } else { q.strokeStyle = '#6a5d48'; q.lineWidth = 1.5; q.beginPath(); q.moveTo(x - 1, 2.5); q.lineTo(x + 1.6, 6); q.lineTo(x - 1.6, 8.6); q.lineTo(x + 1, 12.4); q.stroke(); } } q.globalAlpha = 1; };

    /* ---- 매 프레임 ---- */
    const fxStep = dt0 => { const now = performance.now(), dt = Math.min(.1, (now - FS.at) / 1000); FS.at = now; FS.clk += dt; if (FS.st === 'play' && ready) FS.t += dt; if (FS.st !== 'play') FS.endT = (now - FS.end0) / 1000;
      for (let i = FS.cues.length - 1; i >= 0; i--) if (FS.cues[i][0] <= FS.clk) FS.cues.splice(i, 1)[0][1](); FXL.step(dt); for (let i = pops.length - 1; i >= 0; i--) if ((pops[i].t += dt) >= pops[i].life) pops.splice(i, 1);
      for (const j of FS.jig) j.t += dt; FS.jig = FS.jig.filter(j => j.t < j.d + .34); for (const k of ['sw', 'sh', 'swl', 'zap']) if (FS[k] && (FS[k].t += dt) > ({ sw: .2, sh: .32, swl: .4, zap: .2 })[k]) FS[k] = null;
      const mv = (L, gr, dr) => { for (let i = L.length - 1; i >= 0; i--) { const p = L[i]; p.t += dt; if (p.t >= p.life) { L.splice(i, 1); continue; } const k = Math.max(0, 1 - dr * dt); p.vx *= k; p.vy = p.vy * k + gr * dt; p.x += p.vx * dt; p.y += p.vy * dt; if (p.vr) p.r += p.vr * dt; } }; mv(FS.spk, 230, 1.8); mv(FS.dust, 0, 3.2);
      for (const b of FS.bang) b.t += dt; FS.bang = FS.bang.filter(b => b.t < .6);
      for (let i = FS.fly.length - 1; i >= 0; i--) { const f = FS.fly[i]; f.t += dt; if (f.t > .5) { FS.fly.splice(i, 1); FS.jarN++; drawJar(); jarC.classList.remove('go'); void jarC.offsetWidth; jarC.classList.add('go'); tone(1320, .07, 'triangle', .04); tone(1760, .1, 'sine', .03, .05); stars(34, 62, 6, 90, ['gold', 'sky'], 7); } }
      if (FS.st === 'play' && ready) { FS.angT -= dt; if (FS.angT <= 0) { FS.angT = R0(3, 5.5); const L = [...ms.filter(m => m.alive && m.st === 'fly'), ...ds]; if (L.length) FS.ang = { o: one(L), t: 0, s: one(['앵~', '애앵~', '앵앵~']) }; } if (FS.ang && (FS.ang.t += dt) > 1.1) FS.ang = null;
        if (FS.red || FS.last) { FS.beat -= dt; if (FS.beat <= 0) { FS.beat = FS.red > 1 ? .72 : 1; tone(62, .1, 'sine', .05); tone(55, .1, 'sine', .04, .16); } } } };
    /* 곤충보다 뒤 */
    const underFx = g => { const T = FS.clk;
      if (FS.st === 'play') { const b = RM ? .5 : .5 + .5 * Math.sin(T * (FS.red > 1 ? 8.7 : 6.28)); if (FS.red) FXL.edge(g, '226,30,20', (FS.red > 1 ? .26 : .14) + b * .13); else if (FS.last) FXL.edge(g, mi === 1 ? '255,190,70' : '150,70,10', .2 + b * .12); }
      if (FS.sh) { const u = FS.sh.t / .32, s = .3 + .55 * (1 - (1 - u) * (1 - u)); g.globalAlpha = (1 - u) * .95; g.drawImage(SW.shock, FS.sh.X - 100 * s, FS.sh.Y - 75 * s, 200 * s, 150 * s); g.globalAlpha = 1; }
      for (const p of FS.dust) { const u = p.t / p.life, s = p.s * (1 + u); g.globalAlpha = (1 - u) * .85; g.drawImage(SW.dust, p.x - s, p.y - s, s * 2, s * 2); } g.globalAlpha = 1;
      if (FS.swl) { const u = FS.swl.t / .4; g.globalAlpha = Math.min(1, (1 - u) * 1.8); g.drawImage(SW.swirl, FS.swl.X + 16 + u * 46, FS.swl.Y - 26 - u * 8, 90, 60); g.globalAlpha = 1; }
      FXL.draw(g); for (const p of FS.spk) drawSpk(g, p);
      if (FS.ang) { const { o, t: at, s } = FS.ang, x = clamp(o.x * 4 + 34 * (o.face > 0 ? -1 : 1), 40, 812), y = Math.max(78, o.y * 4 - 36 - at * 10); g.globalAlpha = Math.min(1, at * 6, (1.1 - at) * 3) * .92; lab(g, s, x + Math.sin(at * 16) * 2, y, 15, '#fff6d8', 4); g.globalAlpha = 1; }
      for (const b of FS.bang) { const u = b.t, z = u < .12 ? .4 + u / .12 * .8 : 1; g.globalAlpha = Math.min(1, (.6 - u) * 5); const x = b.o.x * 4, y = b.o.y * 4 - 48 - Math.abs(Math.sin(u * 16)) * 4; g.drawImage(SW.bang, x - 13 * z, y - 17 * z, 26 * z, 34 * z); g.globalAlpha = 1; }
      drawPops(g);
      for (const f of FS.fly) { const u = f.t / .5, e = u * u * (3 - 2 * u), x = f.x + (36 - f.x) * e, y = f.y + (30 - f.y) * e - Math.sin(u * Math.PI) * 60, k = 1 - e * .35; FXL.spr(g, 'glow', 'gold', x, y, 26, .8 * (1 - u * .4)); if (mathRandom() < .6 && FS.spk.length < 80) FS.spk.push({ x, y, vx: R0(-20, 20), vy: R0(-10, 30), r: 0, vr: 3, s: R0(4, 7), c: 'gold', t: 0, life: .4 }); if (IM.mosq) { g.save(); g.imageSmoothingEnabled = false; g.translate(x, y); g.rotate(-u * 6.283); g.drawImage(IM.mosq, 24 * 32, f.kind * 28, 32, 28, -32 * k, -28 * k, 64 * k, 56 * k); g.restore(); } } };
    /* 파리채 잔상(파리채 바로 아래) */
    const ghostFx = (g, st) => { if (!IM.sw || !FS.sw || st < 0) return; const M = MOSQ_SW_META, u = Math.min(1, FS.sw.t / .16); if (u >= 1) return; for (let i = 3; i > 0; i--) { const k = i * .33 * (1 - u * .55); g.globalAlpha = (1 - u) * (.46 - i * .1); g.drawImage(IM.sw, 3 * M.cell[0], swIdx * M.cell[1], M.cell[0], M.cell[1], Math.round(FS.sw.X / 2 - M.pivot[0] + 24 * k), Math.round(FS.sw.Y / 2 - M.pivot[1] - 34 * k), M.cell[0], M.cell[1]); } g.globalAlpha = 1; };
    /* 맨 앞: 0.2초 안에 사라지는 것만 */
    const topFx = g => { if (FS.sw) { const u = FS.sw.t / .2; g.globalAlpha = Math.sin(Math.min(1, u * 1.3) * Math.PI * .5 + (u > .4 ? (u - .4) * 2.6 : 0)) * .9; if (g.globalAlpha > 0) { g.save(); g.translate(FS.sw.X, FS.sw.Y); g.rotate(-.5 + u * .75); g.drawImage(SW.wind, -78, -78, 156, 156); g.restore(); } g.globalAlpha = 1; }
      if (FS.zap) { const z = FS.zap, k = Math.floor(z.t / .04); if (k !== z.k || !z.pts.length) { z.k = k; z.pts = Array.from({ length: z.n }, (_, i) => { const a = i / z.n * 6.283 + R0(-.3, .3), L = R0(34, 62), o = [[Math.cos(a) * 8, Math.sin(a) * 8]]; for (let j = 1; j < 5; j++) { const r = 8 + L * j / 4; o.push([Math.cos(a) * r + R0(-8, 8), Math.sin(a) * r + R0(-8, 8)]); } return o; }); } g.save(); g.translate(z.X, z.Y); g.lineCap = g.lineJoin = 'round'; g.globalAlpha = Math.min(1, (.2 - z.t) * 9); for (const [w, col] of [[6, 'rgba(30,120,255,.75)'], [2.2, '#f4fdff']]) { g.lineWidth = w; g.strokeStyle = col; g.beginPath(); for (const L of z.pts) L.forEach((p, j) => j ? g.lineTo(...p) : g.moveTo(...p)); g.stroke(); } g.restore(); } };

    /* ---- 끝 장면 그림 ---- */
    /* 배부른 모기(도트): 작은 그림에 그린 뒤 경계를 또렷하게 */
    const bakeBig = () => { const [k, q] = mkc(76, 62, 1), D = '#2a1610', el = (x, y, a, b, r, col, ln) => { q.beginPath(); q.ellipse(x, y, a + (ln == null ? 1.3 : ln), b + (ln == null ? 1.3 : ln), r, 0, 7); q.fillStyle = D; q.fill(); q.beginPath(); q.ellipse(x, y, a, b, r, 0, 7); q.fillStyle = col; q.fill(); }, li = (pts, w, col) => { q.strokeStyle = col; q.lineWidth = w; q.lineCap = q.lineJoin = 'round'; q.beginPath(); pts.forEach((p, i) => i ? q.lineTo(...p) : q.moveTo(...p)); q.stroke(); };
      el(44, 13, 6.5, 14, .55, '#b9d2ee'); el(35, 12, 6, 13, .1, '#dbe9f8'); li([[34, 6], [35, 20]], 1, '#8fb0d6'); li([[48, 5], [42, 20]], 1, '#8fb0d6');
      for (const p of [[[34, 38], [30, 48], [33, 58]], [[41, 40], [42, 50], [38, 59]], [[48, 41], [53, 50], [50, 59]]]) li(p, 2.4, D);
      el(53, 35, 17, 11.5, .18, '#c8322a'); q.save(); q.beginPath(); q.ellipse(53, 35, 17, 11.5, .18, 0, 7); q.clip(); q.fillStyle = '#8e1c1c'; for (const x of [46, 54, 62]) { q.save(); q.translate(x, 35); q.rotate(.18); q.fillRect(-1.5, -14, 3, 28); q.restore(); } q.fillStyle = 'rgba(255,190,170,.95)'; q.beginPath(); q.ellipse(52, 27.5, 9, 2.4, .18, 0, 7); q.fill(); q.restore();
      el(33, 32, 7.5, 7.5, 0, '#7d4a28'); q.fillStyle = '#a86a3c'; q.fillRect(30, 27, 6, 2);
      li([[17, 14], [13, 6], [9, 5]], 1.6, D); li([[22, 13], [23, 5], [20, 2]], 1.6, D); el(20, 25, 11.5, 11, 0, '#8d5630'); q.fillStyle = '#b87a48'; q.beginPath(); q.ellipse(19, 18.6, 6.5, 2.6, 0, 0, 7); q.fill();
      li([[10, 29], [2, 37]], 2.2, D); li([[12, 23.5], [14, 21], [16.4, 23.5]], 1.7, D); li([[21, 23.5], [23.4, 21], [26, 23.5]], 1.7, D); q.fillStyle = '#ff9a86'; q.fillRect(10, 26, 3, 2); q.fillRect(26, 26, 3, 2);
      q.beginPath(); q.moveTo(14.5, 27.5); q.lineTo(25, 27.5); q.quadraticCurveTo(24.5, 34, 19.8, 34); q.quadraticCurveTo(15, 34, 14.5, 27.5); q.fillStyle = D; q.fill(); q.fillStyle = '#ffffff'; q.fillRect(16.4, 28, 7, 1.8); q.fillStyle = '#e8584a'; q.fillRect(17.6, 31, 4.6, 1.8);
      const d = q.getImageData(0, 0, 76, 62); for (let i = 3; i < d.data.length; i += 4) d.data[i] = d.data[i] > 120 ? 255 : 0; q.putImageData(d, 0, 0); return k; };
    const facePic = (q, key, x, y, w, bg, nm) => { RR(q, x - 3, y - 3, w + 6, w + (nm ? 23 : 6), 3, '#2a2018'); q.fillStyle = bg || '#dfe6f4'; q.fillRect(x, y, w, w); const im = BF[key] || BF.smug; if (im) { q.imageSmoothingEnabled = true; q.imageSmoothingQuality = 'high'; q.drawImage(im, x, y, w, w); } if (nm) { q.fillStyle = '#26386b'; q.fillRect(x, y + w, w, 18); TX(q, nm, x + w / 2, y + w + 9.5, 12, '#fff'); } };
    const nameOf = k => MOSQ_TYPES[k][1].replace(' 모기', '');
    /* 성공: 불 켜진 사무실(도트). 창밖은 하던 책상과 같은 하늘 */
    const WX = 28, WY = 24, WW = 184, WHH = 80, SKX = [70, 232, 34, 6, 120][mi];
    function bakeRoom() {
      const V = [{ w: ['#f5e8ca', '#ead6ab'], tr: '#a8743e', fl: ['#d59a5e', '#c4854a'], fr: '#8a5a30', dk: ['#e0a25e', '#b06e34', '#8a5024'] }, { w: ['#aab6d2', '#95a2c2'], tr: '#4a5678', fl: ['#6a7698', '#5e6a8c'], fr: '#2c3650', dk: ['#a87a52', '#744e34', '#523524'] }, { w: ['#a4603a', '#8c4c2c'], tr: '#4e2414', fl: ['#9a3a34', '#88302c'], fr: '#4e2414', dk: ['#8c3c24', '#642614', '#46180c'] }, { w: ['#edf1f6', '#dce3ec'], tr: '#7a8aa4', fl: ['#9dabbe', '#8f9eb4'], fr: '#54627c', dk: ['#ffffff', '#c8d2de', '#9ba9bc'] }, { w: ['#fff6d6', '#fbe7ae'], tr: '#c98f3e', fl: ['#f0d79c', '#e3c480'], fr: '#a06a2a', dk: ['#fff2b8', '#dfb45c', '#b98836'] }][mi];
      FS.room = lo(AW, AH, 0, q => { const R1 = (x, y, w, hh, col) => { q.fillStyle = col; q.fillRect(x, y, w, hh); };
        R1(0, 0, AW, 170, V.w[0]);
        if (mi === 2) for (let x = 0; x < AW; x += 36) { R1(x, 12, 2, 150, V.tr); R1(x + 5, 18, 27, 60, V.w[1]); R1(x + 5, 84, 27, 74, V.w[1]); R1(x + 5, 18, 27, 1, '#c07a4e'); R1(x + 5, 84, 27, 1, '#c07a4e'); } else if (mi === 4) { for (let y = 12; y < 164; y += 14) for (let x = (y / 14 | 0) % 2 * 14 - 14; x < AW; x += 28) { R1(x, y, 27, 1, V.w[1]); R1(x, y, 1, 14, V.w[1]); } } else for (let x = 0; x < AW; x += 24) R1(x, 12, 12, 152, V.w[1]);
        R1(0, 0, AW, 12, mi === 2 ? '#6a3a26' : '#f2f4f6'); R1(0, 11, AW, 2, V.tr);
        for (const x of [66, 284]) { R1(x - 3, 1, 92, 9, '#5a6270'); R1(x, 2, 86, 7, '#ffffff'); }
        R1(0, 162, AW, 9, V.tr); R1(0, 162, AW, 1, 'rgba(255,255,255,.35)');
        R1(0, 170, AW, AH - 170, V.fl[0]); for (let y = 170, s = 7; y < AH; y += s, s += 3) { R1(0, y, AW, 1, V.fl[1]); if (mi === 0 || mi === 4) for (let x = ((s * 37) % 60) - 60; x < AW; x += 74 + s) R1(x, y, 1, s, V.fl[1]); else for (let x = s % 2 * 6; x < AW; x += 14) R1(x, y + (s >> 1), 2, 1, V.fl[1]); }
        q.fillStyle = 'rgba(0,0,0,.2)'; q.fillRect(0, 170, AW, 2);
        /* 창 */ R1(WX - 7, WY - 7, WW + 14, WHH + 14, V.fr); R1(WX - 5, WY - 5, WW + 10, WHH + 10, mi === 3 || mi === 4 ? '#ffffff' : V.dk[0]); q.clearRect(WX, WY, WW, WHH); for (const x of [WX + 60, WX + 121]) R1(x, WY, 3, WHH, V.fr); R1(WX, WY + 24, WW, 2, V.fr); R1(WX - 11, WY + WHH + 6, WW + 22, 6, '#fffaf0'); R1(WX - 11, WY + WHH + 12, WW + 22, 2, V.fr);
        /* 책상: 윗면 · 앞판 · 서랍 */ q.fillStyle = 'rgba(0,0,0,.24)'; q.beginPath(); q.ellipse(114, 222, 112, 9, 0, 0, 7); q.fill(); R1(22, 172, 176, 48, V.dk[1]); R1(22, 172, 176, 3, V.dk[2]); R1(34, 180, 46, 16, V.dk[2]); R1(36, 182, 42, 12, V.dk[1]); R1(52, 187, 10, 2, '#fff2c8'); R1(34, 199, 46, 16, V.dk[2]); R1(36, 201, 42, 12, V.dk[1]); R1(52, 206, 10, 2, '#fff2c8'); R1(92, 180, 98, 36, V.dk[2]); R1(94, 182, 94, 32, V.dk[1]); R1(16, 150, 188, 22, V.dk[0]); R1(16, 150, 188, 2, 'rgba(255,255,255,.5)'); R1(16, 170, 188, 3, V.dk[2]);
        /* 책상 위: 하던 책상에 있던 소품 두 개 */ const L = ['clock', 'plant', 'mug', 'coffee_cup', 'paper_cup', 'water_cup', 'photo_frame', 'calendar', 'desk_lamp', 'pen_holder', 'tea_bags', 'water_bottle', 'postit'].filter(id => id !== 'desk_lamp' && placed.some(p => p.id === id) && IM.props[id]).slice(0, 2), S0 = [58, 170]; L.forEach((id, i) => { const P = IMG.props[id], im = IM.props[id], [k, kq] = mkc(im.width, im.height, 1); kq.drawImage(im, 0, 0); const d = kq.getImageData(0, 0, k.width, k.height), a = d.data; let l = 999, r = 0, b = 0; for (let p = 3, n = 0; p < a.length; p += 4, n++) if (a[p] > 200) { const x = n % k.width, y = Math.floor(n / k.width); l = Math.min(l, x); r = Math.max(r, x); b = Math.max(b, y); } const ox = Math.round(S0[i] - (l + r) / 2), oy = 167 - b;
          /* 몸통 바닥을 책상 윗면에 맞추고, 책상 밖으로 나간 그림자는 지움 */ for (let p = 3, n = 0; p < a.length; p += 4, n++) if (a[p] <= 200) { const x = ox + n % k.width, y = oy + Math.floor(n / k.width); if (y < 150 || y > 171 || x < 16 || x > 203) a[p] = 0; } kq.putImageData(d, 0, 0); q.drawImage(k, ox, oy);
          if (P.clock) for (const [x, y] of P.clock) { const X = ox + x, Y = oy + y; R1(Math.round(X), Math.round(Y - 5), 1, 6, '#2a2d33'); R1(Math.round(X), Math.round(Y), 5, 1, '#d0302a'); } });
        /* 파리채: 벽 걸이에 걸어 둠 */ if (IM.sw) { q.save(); q.globalAlpha = .22; q.filter = 'brightness(0)'; q.drawImage(IM.sw, 0, swIdx * 80, 80, 80, 237, 97, 80, 80); q.restore(); q.filter = 'none'; q.drawImage(IM.sw, 0, swIdx * 80, 80, 80, 234, 94, 80, 80); for (const [x, y] of [[277, 137], [285, 147]]) { R1(x - 1, y - 1, 5, 4, '#3a2410'); R1(x, y - 1, 3, 2, '#ffd67a'); } } });
      /* 불빛(켜졌을 때) */ FS.lit = lo(AW, AH, 14, q => { for (const x of [109, 327]) { q.fillStyle = LG(q, [0, 9, 0, 240], ['rgba(255,252,228,.5)', 'rgba(255,248,214,.16)', 'rgba(255,248,214,0)']); quadP(q, [x - 44, 9], [x + 44, 9], [x + 128, 250], [x - 128, 250]); } });
      /* 표본 액자 */
      const [k, q] = mkc(338, 176); RR(q, 3, 5, 332, 170, 8, 'rgba(0,0,0,.28)'); RR(q, 3, 2, 332, 166, 8, LG(q, [0, 2, 0, 168], ['#b9783a', '#7c4720']), '#2e1a0c', 3); RR(q, 13, 12, 312, 146, 4, '#fbf3dc', '#4a2a12', 2); RR(q, 84, -2 + 6, 170, 26, 6, LG(q, [0, 4, 0, 30], ['#ffe08a', '#d99e34']), '#4a2a12', 2.4); TX(q, '오늘 잡은 모기', 169, 17.5, 15, '#3a200c', 'center', 900); FS.frame = k; }
    const bakeWin = () => { const left = Math.max(0, (c.limit - c.elapsed()) / 1000), n = FS.caught.filter(x => x.rested).length, say = miss === 0 ? '한 번도 안 빗나갔군. 솜씨가 좋아!' : miss <= 2 ? '이제야 조용하군. 수고했네!' : miss < maxMiss ? '좀 시끄러웠지만, 잘 잡았네!' : '마지막까지 아슬아슬했군. 잘했네!';
      const [k, q] = mkc(520, 128); RR(q, 4, 8, 512, 118, 13, 'rgba(20,12,8,.5)'); RR(q, 4, 3, 512, 116, 13, LG(q, [0, 3, 0, 119], ['#fffdf6', '#f4e6cc']), '#2a2018', 4); facePic(q, 'smug', 19, 16, 74, '#dfe6f4', '지부장'); TX(q, '모기 퇴치 완료!', 112, 36, 27, '#2f8a43', 'left', 900); TX(q, `“${say}”`, 112, 68, 16.5, '#2a2018', 'left', 800);
      TX(q, `헛손질 ${miss}번${n ? ` · 앉아 쉴 때 ${n}마리` : ''} · ${left.toFixed(1)}초 남기고 끝`, 112, 95, 13, '#6a5a48', 'left', 700); FS.card = k; };
    const WORD = ['이제 조용하네요!', '앵앵 소리가 사라졌어요!', '덕분에 살았어요!', '역시 파리채 고수!'][Math.floor(mathRandom() * 4)];
    const softC = (E, a, b) => clamp((E - a) / (b - a), 0, 1), back = u => u <= 0 ? 0 : u >= 1 ? 1 : 1 + 2.4 * (u - 1) ** 3 + 1.4 * (u - 1) ** 2;
    /* 성공 장면: 휙 어두워졌다가 형광등이 켜짐 */
    const WT = { cut: .36, on: .5, end: 2.8 };
    const roomLow = (g, dt) => { const sx = SKX; g.save(); g.beginPath(); g.rect(WX, WY, WW, WHH); g.clip(); g.translate(WX - sx, WY); if (IM.sky) g.drawImage(IM.sky, 0, 0); ambOut(g, dt); g.restore(); if (FS.room) g.drawImage(FS.room, 0, 0); if (FS.endT > WT.on && FS.lit) { g.globalAlpha = .55; g.drawImage(FS.lit, 0, 0); g.globalAlpha = 1; } };
    const winHi = g => { const E = FS.endT, lit = E > WT.on && !(E > WT.on + .07 && E < WT.on + .13 && !RM);
      if (E < WT.cut) { FXL.draw(g); for (const p of FS.spk) drawSpk(g, p); g.fillStyle = `rgba(12,12,30,${(softC(E, .25, WT.cut) * .92).toFixed(3)})`; g.fillRect(0, 0, 852, 548); return; }
      if (lit) { FXL.draw(g); /* 유리병을 책상 위에 */ g.save(); g.translate(206, 262); jarPic(g, 70, 3, IM.mosq); g.restore();
        if (FS.frame) { g.drawImage(FS.frame, 474, 32, 338, 176); FS.caught.slice(0, 3).forEach((m, i) => { const a = E - .8 - i * .2, z = back(softC(a, 0, .2)); if (a <= 0) return; const cx = 540 + i * 103, cy = 124; g.save(); g.translate(cx, cy); g.scale(z, z); RR(g, -46, -51, 92, 112, 5, 'rgba(90,60,30,.25)'); RR(g, -47, -54, 92, 112, 5, '#ffffff', '#6a4a2a', 2); g.fillStyle = ['#e2f3ff', '#fff2d2', '#ffe4ec'][i]; g.fillRect(-42, -49, 82, 60); if (IM.mosq) { g.imageSmoothingEnabled = false; g.drawImage(IM.mosq, 12 * 32, m.kind * 28, 32, 28, -33, -45, 64, 56); g.imageSmoothingEnabled = true; } g.fillStyle = '#d2342a'; g.beginPath(); g.arc(-1, -52, 4.6, 0, 7); g.fill(); g.fillStyle = '#ffb0a0'; g.fillRect(-3, -54.5, 2, 2); TX(g, nameOf(m.kind), -1, 24, 13, '#2a2018'); TX(g, `${m.t.toFixed(1)}초`, -1, 44, 15, '#c4501e', 'center', 900); g.restore(); }); }
        for (const p of FS.spk) drawSpk(g, p);
        if (ACT) { const t0 = E - .75, hop = !RM && t0 > 0 && t0 < .52 ? Math.round(Math.sin(t0 / .52 * Math.PI) * 26) : 0, fx0 = 672, fy = 514, k = FQ; g.fillStyle = 'rgba(14,8,14,.34)'; g.beginPath(); g.ellipse(fx0, fy - 1, 44 - hop * .4, 8, 0, 0, 7); g.fill(); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); for (const n of ['l', 'r', 'u']) g.drawImage(ACT[n].c, fx0 * k + ACT[n].x, fy * k + ACT[n].y - hop); g.restore();
          RR(g, 742, 498, 84, 26, 7, '#2a2018'); TX(g, SNM[who], 784, 511.5, 14.5, '#fff');
          const z = back(softC(E, 1.0, 1.2)); if (z > 0) { g.font = `800 16px ${BODY}`; const w = Math.max(130, g.measureText(WORD).width + 30); g.save(); g.translate(672, 288); g.scale(z, z); RR(g, -w / 2, -40, w, 34, 10, '#fff', '#2a2018', 2.6); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(-8, -8); g.lineTo(8, -8); g.lineTo(0, 4); g.fill(); g.strokeStyle = '#2a2018'; g.lineWidth = 2.6; g.beginPath(); g.moveTo(-9, -6); g.lineTo(0, 4); g.lineTo(9, -6); g.stroke(); TX(g, WORD, 0, -22.5, 16, '#2a2018'); g.restore(); } }
        const u = back(softC(E, .66, .9)); if (FS.card && u > 0) { g.globalAlpha = Math.min(1, u); g.drawImage(FS.card, 18, 410 + (1 - u) * 60, 520, 128); g.globalAlpha = 1; }
        if (!RM && E < WT.on + .3) { g.fillStyle = `rgba(255,255,240,${((1 - (E - WT.on) / .3) * .3).toFixed(3)})`; g.fillRect(0, 0, 852, 548); } }
      else { g.fillStyle = 'rgba(12,12,30,.8)'; g.fillRect(0, 0, 852, 548); } };

    /* 실패 카드 1: 헛손질 지도(내가 친 자리 번호 ↔ 그 순간 가장 가까운 모기) */
    const CM = .55, MAPW = 420, MAPH = 270, bakeLose = () => { let bi = -1; const bugs = FS.snaps.filter(s => s.bug >= 0).length; FS.snaps.forEach((s, i) => { if (s.m && s.bug < 0 && (bi < 0 || s.m.d < FS.snaps[bi].m.d)) bi = i; }); FS.bi = bugs >= 3 ? -1 : bi; FS.bugs = bugs;
      /* 번호가 서로 겹치지 않게 조금씩 벌림(지도 안에서의 자리) */ const V = FS.snaps.map((s, i) => [clamp(s.x, 7, 206) * MAPW / 213 + i % 2 * .5, clamp(s.y, 7, 130) * MAPW / 213 + i % 3 * .4]); for (let n = 0; n < 40; n++) for (let i = 0; i < V.length; i++) for (let j = 0; j < i; j++) { const dx = V[i][0] - V[j][0], dy = V[i][1] - V[j][1], d = Math.hypot(dx, dy) || .1, p = (24 - d) / 2; if (p > 0) { V[i][0] = clamp(V[i][0] + dx / d * p, 13, 407); V[i][1] = clamp(V[i][1] + dy / d * p, 13, 257); V[j][0] = clamp(V[j][0] - dx / d * p, 13, 407); V[j][1] = clamp(V[j][1] - dy / d * p, 13, 257); } } FS.snaps.forEach((s, i) => { s.v = V[i]; });
      const [k, q] = mkc(736, 372); RR(q, 4, 9, 728, 362, 14, 'rgba(10,4,4,.55)'); RR(q, 4, 3, 728, 362, 14, LG(q, [0, 3, 0, 365], ['#fffaf0', '#f2dfc6']), '#2a1410', 4); q.save(); q.beginPath(); q.roundRect(6, 5, 724, 44, [12, 12, 0, 0]); q.clip(); q.fillStyle = LG(q, [0, 5, 0, 49], ['#d8402f', '#a8231c']); q.fillRect(0, 0, 736, 49); q.restore(); q.fillStyle = '#2a1410'; q.fillRect(5, 48, 726, 3); TX(q, `헛손질 ${miss}번! 어디를 쳤는지 볼까요?`, 24, 27, 21, '#fff', 'left', 900); TX(q, `잡은 모기 ${got} / ${CFG.TARGET_COUNT}`, 712, 27, 16, '#ffe2b0', 'right', 800);
      RR(q, 17, 61, MAPW + 6, MAPH + 6, 4, '#2a1410'); q.save(); q.imageSmoothingEnabled = true; q.drawImage(IM.sky || bgc, 0, 0, AW, 84, 20, 64, MAPW, 84 * MAPH / AH); q.drawImage(bgc, 20, 64, MAPW, MAPH); q.fillStyle = scene.night ? 'rgba(255,255,255,.28)' : 'rgba(255,255,255,.42)'; q.fillRect(20, 64, MAPW, MAPH); q.restore();
      /* 범례(지도에 있는 것만) */ { const all = bugs === FS.snaps.length, mx = all ? -112 : 0, bx = all ? -152 : 0, dot = (x, col, tx) => { q.fillStyle = col; q.beginPath(); q.arc(x, 353, 7, 0, 7); q.fill(); TX(q, tx, x + 13, 353.5, 13, '#2a1410', 'left'); }; if (!all) dot(32, '#d2342a', '내가 친 자리'); if (IM.mosq) { q.imageSmoothingEnabled = false; q.drawImage(IM.mosq, 12 * 32, kinds[0] * 28, 32, 28, 140 + mx, 338, 32, 28); q.imageSmoothingEnabled = true; } TX(q, bugs >= 3 ? '모기가 있던 자리' : '그때 가장 가까운 모기', 174 + mx, 353.5, 13, '#2a1410', 'left'); if (bugs) dot(322 + bx + (all ? 40 : 0), '#2468c8', '다른 벌레를 친 자리'); }
      facePic(q, 'angry', 460, 68, 112, '#ffd9c8', '지부장'); RR(q, 588, 66, 130, 66, 10, '#fff', '#2a1410', 2.4); q.fillStyle = '#fff'; q.beginPath(); q.moveTo(590, 92); q.lineTo(577, 100); q.lineTo(590, 108); q.fill(); q.strokeStyle = '#2a1410'; q.lineWidth = 2.4; q.beginPath(); q.moveTo(589, 91); q.lineTo(577, 100); q.lineTo(589, 109); q.stroke(); TX(q, '그 사이에 내가', 653, 88, 15, '#2a1410'); TX(q, '다 물렸잖나!', 653, 110, 15, '#2a1410', 'center', 900);
      const s = bi >= 0 ? FS.snaps[bi] : null; TX(q, bugs >= 3 ? `다른 벌레를 ${bugs}번 쳤어요` : s ? `가장 아까운 한 방: ${bi + 1}번` : '', 458, 224, 15.5, '#a8231c', 'left', 900); TX(q, bugs >= 3 ? '긴 침과 긴 다리가 모기예요' : s ? `모기까지 ${Math.max(1, Math.round(s.m.d * CM))}cm 빗나갔어요` : '', 458, 246, 14, '#4a3428', 'left', 700);
      RR(q, 456, 264, 170, 62, 9, '#e6f4dc', '#3f7a3a', 2.4); TX(q, '앉아 쉬는 모기를', 541, 284, 14.5, '#21501f'); TX(q, '기다렸다가 찰싹!', 541, 306, 14.5, '#21501f', 'center', 900); FS.card = k; };
    const bump = (g, x, y, r, z) => { if (z <= 0) return; g.save(); g.translate(x, y); g.scale(z, z); g.fillStyle = 'rgba(220,50,40,.35)'; g.beginPath(); g.arc(0, 0, r * 1.55, 0, 7); g.fill(); g.fillStyle = '#e2503e'; g.beginPath(); g.arc(0, 0, r, 0, 7); g.fill(); g.strokeStyle = '#8c1c14'; g.lineWidth = 1.4; g.stroke(); g.fillStyle = '#ffb9a6'; g.beginPath(); g.ellipse(-r * .3, -r * .35, r * .42, r * .28, -.5, 0, 7); g.fill(); g.strokeStyle = '#8c1c14'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(-r * .5, r * .1); g.lineTo(r * .5, r * .1); g.moveTo(0, -r * .4); g.lineTo(0, r * .6); g.stroke(); g.restore(); };
    const drawBigM = (g, x, y, s, E) => { if (!FS.big) return; const b = RM ? 0 : Math.round(Math.abs(Math.sin(E * 13)) * 6); g.fillStyle = 'rgba(10,4,4,.3)'; g.beginPath(); g.ellipse(x, y + 31 * s, 26 * s, 4 * s, 0, 0, 7); g.fill(); g.save(); g.imageSmoothingEnabled = false; g.drawImage(FS.big, x - 38 * s, y - 31 * s - b, 76 * s, 62 * s); g.restore(); };
    const loseMiss = g => { const E = FS.endT, a = softC(E, .1, .4); g.fillStyle = `rgba(26,8,14,${(a * .66).toFixed(3)})`; g.fillRect(0, 0, 852, 548); FXL.draw(g); };
    const loseMissTop = g => { const E = FS.endT, u = back(softC(E, .24, .46)); if (!RM && E < .3) { g.fillStyle = `rgba(230,40,30,${((1 - E / .3) * .45).toFixed(3)})`; g.fillRect(0, 0, 852, 548); } if (u <= 0 || !FS.card) return; const X = 40, Y = 70 + (1 - u) * 70, mx = X + 20, my = Y + 64, k = MAPW / 213; g.globalAlpha = Math.min(1, u); g.drawImage(FS.card, X, Y, 736, 372); g.globalAlpha = 1;
      const n = FS.snaps.length, st = Math.min(.12, .95 / n);
      FS.snaps.forEach((s, i) => { const z = back(softC(E, .5 + i * st, .62 + i * st)); if (z <= 0) return; if (i >= FS.ticks) { FS.ticks = i + 1; tone(520 - i * 26, .05, 'square', .018); } const ax = mx + s.v[0], ay = my + s.v[1]; if (s.bug >= 0) { if (IM.dist && z > .6) { g.save(); g.imageSmoothingEnabled = false; g.drawImage(IM.dist, 0, s.bug * 28, 32, 28, ax - 24, ay - 41, 48, 42); g.restore(); } return; } if (!s.m) return; const bx = mx + s.m.x * k, by = my + s.m.y * k; g.save(); g.setLineDash([5, 4]); g.lineCap = 'butt'; for (const [w, col] of [[4.6, 'rgba(255,255,255,.9)'], [2.2, i === FS.bi ? '#e07a00' : '#d2342a']]) { g.lineWidth = w; g.strokeStyle = col; g.beginPath(); g.moveTo(ax, ay); g.lineTo(ax + (bx - ax) * z, ay + (by - ay) * z); g.stroke(); } g.restore(); if (IM.mosq && z > .6) { g.save(); g.imageSmoothingEnabled = false; const f = s.m.f < 0; g.translate(bx, by); if (f) g.scale(-1, 1); g.drawImage(IM.mosq, 12 * 32, s.m.kind * 28, 32, 28, -24, -21, 48, 42); g.restore(); } });
      /* 다른 벌레만 쳤으면: 마지막 순간 모기가 있던 자리에 고리 */ if (FS.bugs >= 3 && IM.mosq) ms.filter(m => m.alive).forEach((m, i) => { const z = back(softC(E, 1.3 + i * .12, 1.5 + i * .12)); if (z <= 0) return; const x = mx + m.x * k, y = my + m.y * k; for (const [w, col] of [[6, '#3a1410'], [3, '#ffcf3a']]) { g.lineWidth = w; g.strokeStyle = col; g.beginPath(); g.arc(x, y, 25 * z, 0, 7); g.stroke(); } g.save(); g.imageSmoothingEnabled = false; g.translate(x, y); if (m.face < 0) g.scale(-1, 1); g.drawImage(IM.mosq, 12 * 32, m.kind * 28, 32, 28, -24, -21, 48, 42); g.restore(); });
      FS.snaps.forEach((s, i) => { const z = back(softC(E, .5 + i * st, .62 + i * st)); if (z <= 0) return; const ax = mx + s.v[0], ay = my + s.v[1], b = i === FS.bi && E > 1.5; if (b) { g.strokeStyle = '#ff9d00'; g.lineWidth = 3; g.beginPath(); g.arc(ax, ay, 14 + 2 * Math.sin(E * 8), 0, 7); g.stroke(); } g.fillStyle = '#fff'; g.beginPath(); g.arc(ax, ay, 11.5 * z, 0, 7); g.fill(); g.fillStyle = b ? '#e07a00' : s.bug >= 0 ? '#2468c8' : '#d2342a'; g.beginPath(); g.arc(ax, ay, 9.8 * z, 0, 7); g.fill(); if (z > .8) TX(g, String(i + 1), ax, ay + .8, 12.5, '#fff', 'center', 900); });
      /* 지부장 머리의 물린 자국 */ [[43, 22, 6.5], [61, 28, 4.8], [30, 41, 5]].forEach(([x, y, r], i) => bump(g, X + 460 + x, Y + 68 + y, r, back(softC(E, .8 + i * .22, .95 + i * .22))));
      const v = back(softC(E, .7, 1.0)); if (v > 0) { drawBigM(g, 752 + (1 - v) * 190, 406, 2.2, E); if (E > 1.05) { const z = back(softC(E, 1.05, 1.2)); g.save(); g.translate(766, 304); g.scale(z, z); RR(g, -58, -19, 116, 38, 12, '#fff', '#2a1410', 2.6); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(-18, 16); g.lineTo(0, 16); g.lineTo(-20, 32); g.fill(); g.strokeStyle = '#2a1410'; g.lineWidth = 2.6; g.beginPath(); g.moveTo(-18, 18); g.lineTo(-20, 32); g.lineTo(0, 18); g.stroke(); TX(g, '못 잡겠지? 앵~', 0, .5, 14.5, '#2a1410', 'center', 900); g.restore(); } } };
    /* 실패 카드 2: 시간 초과 — 남은 모기에 고리 */
    const TW = 404, TH = 128, bakeTime = () => { const n = CFG.TARGET_COUNT - got, L = ms.filter(m => m.alive); let best = null; for (const [x, y] of [[14, 408], [434, 408], [14, 74], [434, 74], [224, 408], [224, 74]]) { let v = 0; for (const m of L) { const dx = Math.max(x - m.x * 4, 0, m.x * 4 - x - TW), dy = Math.max(y - m.y * 4, 0, m.y * 4 - y - TH), d = Math.hypot(dx, dy); if (d < 64) v += 64 - d; } if (!best || v < best[2]) best = [x, y, v]; } FS.pos = best;
      const [k, q] = mkc(TW, TH); RR(q, 4, 9, TW - 8, TH - 10, 13, 'rgba(10,4,4,.55)'); RR(q, 4, 3, TW - 8, TH - 12, 13, LG(q, [0, 3, 0, TH], ['#fffaf0', '#f2dfc6']), '#2a1410', 4); facePic(q, 'sus', 18, 16, 74, '#dfe0ea', '지부장'); TX(q, `시간 끝! ${n}마리 남음`, 110, 36, 24, '#c4281e', 'left', 900); TX(q, `“어디서 아직 앵앵거리는데?”`, 110, 67, 16, '#2a1410', 'left', 800); TX(q, `잡은 모기 ${got} / ${CFG.TARGET_COUNT} · 헛손질 ${miss} / ${maxMiss}`, 110, 93, 13, '#6a5a48', 'left', 700); FS.card = k; };
    const loseTime = g => { const a = softC(FS.endT, .05, .35); g.fillStyle = `rgba(10,10,30,${(a * .62).toFixed(3)})`; g.fillRect(0, 0, 852, 548); let i = 0; for (const m of ms) if (m.alive) { FXL.spr(g, 'glow', 'gold', m.x * 4, m.y * 4, 74, .75 * softC(FS.endT, .2 + i * .15, .4 + i * .15)); i++; } };
    const loseTimeTop = g => { const E = FS.endT; let i = 0; for (const m of ms) if (m.alive) { const z = softC(E, .2 + i * .15, .42 + i * .15), X = m.x * 4, Y = m.y * 4; if (z > 0) { if (i >= FS.ticks) { FS.ticks = i + 1; tone(740 - i * 90, .12, 'triangle', .035); } const r = 40 + (1 - z) * 60 + (RM ? 0 : Math.sin(E * 6 + i) * 3); for (const [w, col] of [[7, '#3a1410'], [3.6, '#ffcf3a']]) { g.lineWidth = w; g.strokeStyle = col; g.beginPath(); g.arc(X, Y, r, 0, 7); g.stroke(); } const up = Y > 130; const dn = !up || ms.some(o => o.alive && o !== m && o.y < m.y && Math.hypot(o.x - m.x, o.y - m.y) < 30); if (z >= 1) lab(g, '여기!', clamp(X, 40, 812), dn ? Math.min(534, Y + 58) : Y - 56, 18, '#ffe14a'); } i++; }
      const u = back(softC(E, .5, .75)); if (u > 0 && FS.card) { const [x, y] = FS.pos; g.globalAlpha = Math.min(1, u); g.drawImage(FS.card, x, y + (1 - u) * (y > 200 ? 60 : -60), TW, TH); g.globalAlpha = 1; } };

    const lastOf = (st, why) => { if (window.__mosqTest) window.__mosqLast = { st, map: mi, why, t: +FS.t.toFixed(1), got, miss, left: +((c.limit - c.elapsed()) / 1000).toFixed(2) }; };
    const toEnd = st => { FS.st = st; FS.end0 = performance.now(); FS.endT = 0; FS.cues.length = 0; FS.ang = null; pops.length = 0; FS.bang.length = 0; FS.fly.length = 0; FS.swl = null; FS.red = FS.last = 0; buzzOff(); root.classList.add('mqx-over'); };
    const lose = why => { if (FS.st !== 'play') return; toEnd('fail'); FS.why = why; FXL.clear(); FS.spk.length = 0; FS.ticks = 0; buzz([60, 40, 90], .6);
      if (why === 'miss') { FS.big = FS.big || bakeBig(); bakeLose(); [330, 262, 196].forEach((f, i) => c.after(i * 110, () => tone(f, .16, 'sawtooth', .03))); [900, 1120, 1340].forEach(d => c.after(d, () => tone(1250, .04, 'square', .02))); [1080, 1240, 1400].forEach(d => c.after(d, () => tone(610, .09, 'sawtooth', .02))); const msg = '헛손질만 하다 팔이 빠졌습니다.\n모기가 앉아 쉴 때를 노리세요.'; c.after(2750, () => { lastOf('fail', msg); c.fail(msg); }); }
      else { bakeTime(); [440, 330, 247].forEach((f, i) => c.after(i * 150, () => tone(f, .2, 'triangle', .04))); const msg = timeUp(); c.after(2500, () => { lastOf('fail', msg); c.fail(msg); }); } };

    /* ---------- 입력: 누르는 순간 판정 ---------- */
    let px = 106, py = 68, pvx = 0, lastMv = 0, seen = false;
    const toL = e => { const p = pt(e, root); return [clamp(p[0] / 4, 0, 213), clamp(p[1] / 4, 0, 137)]; };
    c.on(root, 'pointermove', e => { const [x, y] = toL(e), now = performance.now(), dtm = Math.max(1, now - lastMv) / 1000; pvx = pvx * .6 + ((x - px) * 2 / dtm) * .4; px = x; py = y; lastMv = now; seen = true; });
    c.on(root, 'pointerdown', e => { e.preventDefault(); const [x, y] = toL(e); px = x; py = y; seen = true; hitAt(x, y); });
    function hitAt(x, y) {
      if (!ready || finished || c.over) return;
      swat = { x, y, t: 0 }; SND.whoosh(); fxSwing(x, y);
      let best = null, bd = 1e9;
      for (const m of ms) if (m.alive) { const d = Math.hypot(m.x - x, m.y - y); if (d <= radius(m) && d < bd) { bd = d; best = m; } }
      if (best) {
        const rested = best.st === 'rest' || best.st === 'land'; best.alive = false; best.st = 'hit'; best.fr = 0; got++; hits++; SND.hit(); show();
        fxHit(best, rested);
        for (const d of ds) if (Math.hypot(d.x - x, d.y - y) < 24) { d.flee = .5; d.a = Math.atan2(d.y - y, d.x - x); }
        if (got >= CFG.TARGET_COUNT) { finished = true; c.pause(true); win(); }
      } else {
        miss++; SND.miss(); show(); fxMiss(x, y);
        for (const d of ds) if (Math.hypot(d.x - x, d.y - y) < 18) { d.flee = .45; d.a = Math.atan2(d.y - y, d.x - x) + rand(-.4, .4); }
        if (miss > maxMiss) { finished = true; c.pause(true); lose('miss'); }
      }
    }

    /* ---------- 화면 위 글자(HUD) ---------- */
    const icon = (sheetKey, sx, sy, w, hh, cls) => { const e = h('canvas', { class: 'mq-ico ' + (cls || ''), width: w, height: hh }); icons.push([e, sheetKey, sx, sy, w, hh]); return e; };
    const icons = [];
    const mEl = h('b', null, `0/${CFG.TARGET_COUNT}`), xEl = h('b', null, `0/${maxMiss}`), tEl = h('b', null, '01:00');
    hudEl = h('div', { class: 'mq-hud' }, jarC, h('span', null, '모기 '), mEl, h('i', { class: 'mq-sep' }), icon('sw', 0, 0, 40, 40, 'sw'), h('span', null, '헛손질 '), xEl, pipC);
    root.append(hudEl, h('div', { class: 'mq-time' }, h('i', { class: 'mq-watch' }), tEl)); drawPips(); jarPic(jarC.getContext('2d'), 162, 0, null);
    function show() { mEl.textContent = `${got}/${CFG.TARGET_COUNT}`; xEl.textContent = `${miss}/${maxMiss}`; xEl.classList.toggle('warn', maxMiss - miss <= 1); }
    function win() {
      SND.last(); toEnd('won'); if (!FS.room) bakeRoom(); bakeWin();
      cue(.08, () => FXL.ring(FS.zap ? FS.zap.X : 426, FS.zap ? FS.zap.Y : 274, 230, LITE ? '255,150,30' : 'gold', 9, .4));
      cue(WT.cut, () => { FXL.clear(); FS.spk.length = 0; tone(180, .03, 'square', .03); }); cue(WT.on, () => { tone(1500, .02, 'square', .04); tone(120, .25, 'sine', .02); stars(140, 60, 5, 60, ['gold'], 8); });
      [0, 1, 2].forEach(i => cue(.8 + i * .2, () => tone(700 + i * 160, .09, 'triangle', .035))); cue(1.35, () => { FXL.confetti(600, 60, RM ? 12 : 46, 460, 40); if (!RM) FXL.confetti(170, 80, 22, 260, 40); tone(1047, .22, 'triangle', .035); });
      for (const d of ds) { d.gone = true; d.a = d.x < 106 ? Math.PI + rand(-.5, .5) : rand(-.5, .5); }
      c.after(WT.end * 1000, () => { lastOf('won', ''); c.win(); });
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
      if (!sheet) return;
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
      t += dt; fxStep(dt);
      if (ready) {
        if (FS.st === 'fail') for (const m of ms) { if (m.alive) m.t += dt; } else { const n = Math.max(1, Math.ceil(dt / (1 / 120))), h1 = dt / n; for (let k = 0; k < n; k++) { for (const m of ms) if (m.st !== 'dead') stepM(m, h1); for (const d of ds) stepD(d, h1); } }
        for (const m of ms) if (CFG.ENABLE_FLIGHT_TRAILS && (m.st === 'fly' || m.st === 'approach')) { m.tt -= dt; if (m.tt <= 0) { m.tt = .045; m.trail.push([m.x, m.y + 1, t]); if (m.trail.length > 9) m.trail.shift(); } }
        if (swat) { swat.t += dt; if (swat.t > .26) swat = null; }
        if (!finished && c.limit - c.elapsed() <= 60) { finished = true; c.pause(true); lose('time'); }   // 어차피 시간 초과인 순간(60ms 전) → 내 끝 장면
        const rem = Math.max(0, c.limit - c.elapsed()), s = Math.ceil(rem / 1000); tEl.textContent = `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`; tEl.classList.toggle('warn', s <= 10);
        if (bz) { let dmin = 999; for (const m of ms) if (m.alive && m.st !== 'rest') dmin = Math.min(dmin, Math.hypot(m.x - px, m.y - py)); const v = opt.muted ? 0 : .0035 + .011 * clamp(1 - dmin / 90, 0, 1); try { const t0 = actx.currentTime; bz.gn.gain.setTargetAtTime(v, t0, .08); bz.o1.frequency.setTargetAtTime(405 + 25 * Math.sin(t * 3.1), t0, .05); bz.o2.frequency.setTargetAtTime(413 + 25 * Math.sin(t * 3.1 + 1), t0, .05); } catch (e) {} }
      }
      if (!ready) { g.fillStyle = '#2a2230'; g.fillRect(0, 0, AW, AH); return; }
      if (FS.st === 'won' && FS.endT >= WT.cut) { roomLow(g0, dt); fg.setTransform(1, 0, 0, 1, 0, 0); fg.clearRect(0, 0, fcv.width, fcv.height); fg.setTransform(FQ, 0, 0, FQ, 0, 0); winHi(fg); return; }
      // LAYER 1~4: 하늘 · 구름 · 배경(소품 포함)
      if (IM.sky) g.drawImage(IM.sky, 0, 0);
      for (const cl of clouds) { const im = IM.clouds && IM.clouds[cl.i]; if (!im) continue; cl.x += cl.v * dt; if (cl.x > AW + 10) cl.x = -im.width - 10; g.drawImage(im, Math.round(cl.x), Math.round(cl.y)); }
      ambOut(g, dt); drawDesk(g);
      // LAYER 5: 환경 애니메이션 — 화분 흔들림 · 스탠드 빛 · 시계 · 화면 커서 · 커피 김 · 메모지
      for (const p of live) { const f = Math.floor(t / 1.25) % 2 ? p.id + '_f1' : p.id, im = IM.props[f] || IM.props[p.id]; if (im) { if (scene.night) g.filter = 'brightness(.62) saturate(.85)'; g.drawImage(im, p.box[0], p.box[1] - jigOf(p)); g.filter = 'none'; } }
      for (const [x, y] of amb.glow) { if (!glowC) glowC = mkGlow(scene.night ? 62 : 44, '#ffd98a'); g.globalCompositeOperation = 'lighter'; g.globalAlpha = (scene.night ? .2 : .1) + .03 * Math.sin(t * 1.7); g.drawImage(glowC, Math.round(x - glowC.width / 2), Math.round(y - glowC.height / 2 + 24)); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; }
      for (const [x, y] of amb.clock) { const d = new Date(), sec = d.getSeconds() + d.getMilliseconds() / 1000, mn = d.getMinutes() + sec / 60; lineP(x, y, x + Math.sin(mn / 60 * 6.283) * 5, y - Math.cos(mn / 60 * 6.283) * 5 * .85, '#2a2d33'); lineP(x, y, x + Math.sin(Math.floor(sec) / 60 * 6.283) * 7, y - Math.cos(Math.floor(sec) / 60 * 6.283) * 7 * .85, '#d0302a'); }
      for (const [x, y] of amb.screen) if (Math.floor(t * 2) % 2) { g.fillStyle = '#ffffff'; g.fillRect(Math.round(x + 20), Math.round(y + 4), 1, 4); }
      for (const [x, y] of amb.flutter) if (t % 3.2 < .35) { g.fillStyle = '#fff2a0'; g.fillRect(Math.round(x), Math.round(y - 2), 3, 1); g.fillRect(Math.round(x + 1), Math.round(y - 3), 2, 1); }
      for (const [x, y] of amb.steam) { if (Math.random() < dt * 5 && steam.length < 16) steam.push({ x: x + rand(-3, 3), y, t: 0, ph: rand(0, 6) }); }
      for (let i = steam.length - 1; i >= 0; i--) { const s = steam[i]; s.t += dt; if (s.t > 1.5) { steam.splice(i, 1); continue; } g.globalAlpha = .55 * (1 - s.t / 1.5); P1(s.x + Math.sin(s.t * 4 + s.ph) * 2, s.y - s.t * 12, '#ffffff'); P1(s.x + Math.sin(s.t * 4 + s.ph + .6) * 2, s.y - s.t * 12 - 1, '#ffffff'); g.globalAlpha = 1; }
      ambIn(g, dt);
      /* 여기부터 효과 층: 빛 · 글자(뒤) → 곤충 → 파리채 → 짧은 불꽃(앞) */
      fg.setTransform(1, 0, 0, 1, 0, 0); fg.clearRect(0, 0, fcv.width, fcv.height); fg.setTransform(FQ, 0, 0, FQ, 0, 0); fg.globalAlpha = 1; underFx(fg); if (FS.st === 'fail') (FS.why === 'miss' ? loseMiss : loseTime)(fg);
      g = fg; g.save(); g.setTransform(FQ * 2, 0, 0, FQ * 2, 0, 0); g.imageSmoothingEnabled = false; const DA = FS.st === 'fail' ? .3 : 1, MA = FS.why === 'miss' ? Math.max(0, 1 - FS.endT * 3) : 1;
      // LAYER 6~8: 곤충 그림자 · 비행 궤적 · 쓰러진 모기 · 곤충
      for (const d of ds) shadow(d.x, d.y, d.alt);
      for (const m of ms) if (m.st !== 'dead') shadow(m.x, m.y, m.alt);
      for (const m of ms) { if (!m.alive && m.st !== 'hit') continue; for (const [x, y, tt] of m.trail) { const a = 1 - (t - tt) / .45; if (a <= 0) continue; g.globalAlpha = a * .55; P1(x * 2, y * 2 + 2, '#fffbe8'); } g.globalAlpha = 1; }
      for (const m of ms) if (m.st === 'dead' && !m.jar) drawIns(IM.mosq, 24, m.kind, m.x, m.y, m.face < 0);
      const all = ds.map(d => ({ y: d.y, f: () => { g.globalAlpha = DA; drawIns(IM.dist, Math.floor(d.t * MOSQ_DISTRACTORS[d.kind][5] * AS) % 4, d.kind, d.x, d.y, d.face < 0); g.globalAlpha = 1; } }))
        .concat(ms.filter(m => m.st !== 'dead').map(m => ({ y: m.y, f: () => { g.globalAlpha = MA; drawIns(IM.mosq, frameOf(m), m.kind, m.x, m.y, m.face < 0); g.globalAlpha = 1; } })));
      all.sort((a, b) => a.y - b.y).forEach(o => o.f());
      // LAYER 10: 파리채(망 중심 = 누른 곳). 내려치는 동안은 누른 자리에 고정
      if (seen && IM.sw && (!finished || (FS.st === 'won' && swat))) {
        const SW = MOSQ_SW_META, sx = swat ? swat.x : px, sy = swat ? swat.y : py, st = swat ? swat.t * 1000 / AS : -1;
        let pose = Math.abs(pvx) < 70 ? 0 : pvx < 0 ? 1 : 2, lift = 0;
        if (swat) { if (st < CFG.SWAT_WINDUP_MS) { pose = 3; lift = 3; } else if (st < CFG.SWAT_WINDUP_MS + CFG.SWAT_IMPACT_MS) { pose = 0; lift = 3 * (1 - (st - CFG.SWAT_WINDUP_MS) / CFG.SWAT_IMPACT_MS); } else if (st < CFG.SWAT_WINDUP_MS + CFG.SWAT_IMPACT_MS + 60) pose = 4; else pose = 5; }
        pvx *= .9;
        const ax = Math.round(sx * 2), ay = Math.round(sy * 2);
        g.globalAlpha = .22; g.fillStyle = '#1e120a'; g.beginPath(); g.ellipse(ax + 5 + lift * 2, ay + 7 + lift * 2, 12 - (pose === 4 ? 2 : 0), 6, 0, 0, 6.283); g.fill(); g.globalAlpha = 1;
        ghostFx(g, st);
        g.drawImage(IM.sw, pose * SW.cell[0], swIdx * SW.cell[1], SW.cell[0], SW.cell[1], ax - SW.pivot[0], ay - SW.pivot[1] - lift, SW.cell[0], SW.cell[1]);
      }
      // LAYER 11: 효과(맨 앞)
      g.restore(); g = g0; if (FS.st === 'fail') (FS.why === 'miss' ? loseMissTop : loseTimeTop)(fg); else topFx(fg);
      if (FS.st === 'won') winHi(fg);
    });

    /* 첫 화면 아이콘(모기 · 파리채) */
    c.after(0, function paintIcons() { if (!IM.mosq || !IM.sw) { if (!c.over) c.after(120, paintIcons); return; } for (const [e, key, sx, sy, w, hh] of icons) { const q = e.getContext('2d'); q.imageSmoothingEnabled = false; if (key === 'mosq') q.drawImage(IM.mosq, 0, kinds[0] * 28, 32, 28, 0, 0, 32, 28); else q.drawImage(IM.sw, 0, swIdx * MOSQ_SW_META.cell[1], 56, 56, 0, 0, 40, 40); } });

    if (TST && TST.seed != null) Math.random = mathRandom;
    if (window.__mosqTest && window.__toegun) window.__toegun.mosq = {
      st: () => ({ st: FS.st === 'won' ? 'won' : FS.st, t: +FS.t.toFixed(2), endT: +FS.endT.toFixed(2), ready: ready && !!ACT && !!BF.smug, map: mi, got, miss, maxMiss, left: c.limit - c.elapsed(), parts: FXL.P.length + FS.spk.length + FS.dust.length, jar: FS.jarN, staff: SIDS[who] }),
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
