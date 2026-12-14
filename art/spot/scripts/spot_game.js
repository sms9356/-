/* ==== 지력상사 인물 찾기(spot) v5.6 리마스터 ==== */
let SPOT_FAILS = 0, SPOT_ROOMBAG = [], SPOT_LASTROOM = '', SPOT_LASTCI = -1;
add({ id: 'spot', name: '지력상사 인물 찾기', cmd: SPOT.SPOT_TEXT.cmd, hint: SPOT.SPOT_TEXT.hint, boss: SPOT.SPOT_TEXT.boss, time: SPOT.SPOT_CONFIG.TIME_LIMIT, need: 16, lv: 2, icon: '🔍',
  setup(root, c) {
    /* v5.6 remaster: Blender로 만든 지력상사 공간 8종(도트로 줄여 2배 확대) 위를 48×72 도트 인물들이 걸어 다닌다.
       인상착의 카드의 단서를 모두 가진 사람은 이번 라운드에 딱 한 명(spot_data.js가 만들 때 확인). 그 사람을 눌러 찾는다.
       지부장 = 공식 캐릭터 01 지피티(프로젝트 STAFF 표). 지부장 찾기 · 직원 찾기가 한 판에 섞인다. */
    if (!document.getElementById('sp-css')) document.head.append(h('style', { id: 'sp-css' }, SPOT_CSS));
    const S = SPOT, C = S.SPOT_CONFIG, TX = S.SPOT_TEXT, PT = SPOT_PAINT, W = 852, H = 548, FNT = "'Galmuri Display','Malgun Gothic',sans-serif";
    const AS = (C.ANIMATION_SPEED || 1) * (C.GAME_SPEED || 1), relax = !!c.relax, T = window.__spotTest || null;
    const rng = S.spotRng(T && T.seed ? T.seed : (Math.random() * 4294967295) >>> 0);
    const ALLOW = relax ? C.RELAXED_ALLOWED_MISTAKES : C.NORMAL_ALLOWED_MISTAKES, SPEED = (relax ? C.RELAXED_MOVE_SPEED : C.NORMAL_MOVE_SPEED) * S.SPOT_LOGIC;
    const touchUI = !!((window.matchMedia && matchMedia('(pointer: coarse)').matches) || (T && T.touch));
    root.classList.add('sp-root');
    const stage = h('div', { class: 'sp-stage' }), cv = h('canvas', { class: 'sp-cv', width: W * 2, height: H * 2 }); stage.append(cv); root.append(stage);
    const g = cv.getContext('2d'), lens = document.createElement('canvas'); lens.width = 240; lens.height = 240; const lg = lens.getContext('2d');
    const clamp01 = v => Math.max(0, Math.min(1, v)), rr = (x, y, w, hh, r) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + hh, r); g.arcTo(x + w, y + hh, x, y + hh, r); g.arcTo(x, y + hh, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); };
    const txt = (s, x, y, sz, col, al = 'center', st = null, sw = 0, wt = 'bold', maxW = 0) => { g.font = `${wt} ${sz}px ${FNT}`; if (maxW) { let k = sz; while (k > 9 && g.measureText(s).width > maxW) { k -= .5; g.font = `${wt} ${k}px ${FNT}`; } } g.textAlign = al; g.textBaseline = 'middle'; if (st) { g.lineJoin = 'round'; g.strokeStyle = st; g.lineWidth = sw; g.strokeText(s, x, y); } g.fillStyle = col; g.fillText(s, x, y); };
    const rnd = (a, b) => a + rng() * (b - a), pick = a => a[Math.floor(rng() * a.length)];

    /* ---------- 소리(전용 합성 18종 · 공통 음소거 따름 · 같은 소리 연타 제한) ---------- */
    const last = {}, gate = (k, ms) => { const n = performance.now(); if (last[k] && n - last[k] < ms) return false; last[k] = n; return true; };
    const noise = (sec, type, f, vol, qq = 1, when = 0) => { if (opt.muted || !actx) return; try {
      const n = Math.floor(actx.sampleRate * sec), b = actx.createBuffer(1, n, actx.sampleRate), dd = b.getChannelData(0);
      for (let i = 0; i < n; i++) dd[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 1.4);
      const s = actx.createBufferSource(), fl = actx.createBiquadFilter(), gn = actx.createGain(); s.buffer = b; fl.type = type; fl.frequency.value = f; fl.Q.value = qq; gn.gain.value = vol;
      s.connect(fl); fl.connect(gn); gn.connect(out()); s.start(actx.currentTime + when); } catch (e) {} };
    const SND = {
      start: () => { [523, 659, 784].forEach((f, i) => tone(f, .09, 'triangle', .035, i * .07)); },                                     // 1 라운드 시작
      card: () => { noise(.12, 'bandpass', 2400, .05, 1.4); tone(880, .04, 'triangle', .015, .05); },                                  // 2 인상착의 카드 넘김
      hover: () => { if (gate('hov', 90)) tone(1500, .012, 'triangle', .006); },                                                       // 3 사람 위에 올림
      hint: () => { tone(1046, .08, 'sine', .035); tone(1318, .1, 'sine', .03, .08); },                                                // 4 추가 단서
      zone: () => { tone(740, .07, 'triangle', .03); tone(988, .09, 'triangle', .03, .09); noise(.08, 'highpass', 4000, .015, 1, .05); }, // 5 위치 힌트
      found: () => { [784, 988, 1175, 1568].forEach((f, i) => tone(f, .12, 'triangle', .05, i * .07)); },                               // 6 발견
      boss: () => { [392, 523, 659, 784, 1046].forEach((f, i) => tone(f, .14, 'square', .025, i * .06)); tone(1568, .3, 'sine', .03, .32); }, // 7 지부장 발견
      jump: () => { tone(330, .06, 'sine', .04); tone(660, .08, 'sine', .03, .05); },                                                    // 8 깡충
      gasp: () => { noise(.35, 'bandpass', 900, .04, .8); noise(.25, 'bandpass', 1500, .025, 1.2, .05); },                              // 9 주변 술렁임
      wrong: () => { tone(220, .16, 'sawtooth', .035); tone(185, .22, 'sawtooth', .03, .1); },                                          // 10 오답
      again: () => { tone(300, .06, 'triangle', .02); },                                                                                // 11 이미 확인한 사람
      pop: () => { if (gate('pop', 160)) tone(1200 + Math.random() * 300, .035, 'sine', .012); },                                       // 12 말풍선
      lens: () => { tone(1700, .03, 'triangle', .02); tone(2200, .03, 'triangle', .015, .04); },                                         // 13 돋보기
      fold: () => { noise(.08, 'bandpass', 1800, .04, 1.2); },                                                                           // 14 카드 접기
      whoosh: () => { noise(.3, 'bandpass', 700, .05, .7); },                                                                            // 15 라운드 전환
      ding: () => { if (gate('ding', 2500)) { tone(1318, .3, 'sine', .02); tone(1046, .4, 'sine', .018, .18); } },                       // 16 엘리베이터 도착(로비)
      win: () => { [523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, .16, 'triangle', .05, i * .09)); },                             // 17 완료
      lose: () => { tone(392, .14, 'triangle', .04); tone(311, .24, 'triangle', .04, .14); tone(262, .3, 'triangle', .035, .3); }       // 18 실패
    };

    /* ---------- 판 계획: 라운드 5(완화 3) · 지부장/직원 섞기 · 배경 8종 순서 ---------- */
    const plan = S.spotPlan(rng, relax, T && T.mode ? T.mode : C.DEFAULT_MODE);
    if (C.PREVENT_CONSECUTIVE_TARGET_REPEAT && plan[0].mode === 'FIND_EMPLOYEE' && plan[0].ci === SPOT_LASTCI) { const alt = [1, 2, 3, 4, 5, 6, 7, 8, 9].filter(i => i !== SPOT_LASTCI && (!plan[1] || i !== plan[1].ci)); plan[0].ci = pick(alt); }
    if (T && T.plan) T.plan.forEach((q, i) => plan[i] && Object.assign(plan[i], q));
    const ROOMS = Object.keys(SPOT_BG), roomOf = () => { if (!C.RANDOM_BACKGROUND) return ROOMS[0]; if (!SPOT_ROOMBAG.length) { SPOT_ROOMBAG = S.rshuffle(rng, ROOMS); if (SPOT_ROOMBAG[0] === SPOT_LASTROOM) SPOT_ROOMBAG.push(SPOT_ROOMBAG.shift()); } return SPOT_LASTROOM = SPOT_ROOMBAG.shift(); };
    const IMG = {}; let loaded = 0, ready = false;

    /* ---------- 도트 인물 그림 캐시 ---------- */
    const toCanvas = d => { const k = document.createElement('canvas'); k.width = PT.W; k.height = PT.H; k.getContext('2d').putImageData(new ImageData(d, PT.W, PT.H), 0, 0); return k; };
    /* 한 프레임에 새로 그리는 장수 제한(많은 사람이 동시에 걷기 시작해도 끊기지 않게): 넘치면 직전 그림을 한 프레임 더 씀 */
    let paintN = 0, paintCap = 99;
    const sprite = (sp, F) => { const key = F.dir + F.walk + F.pose + F.t + F.expr + (F.blink ? 'b' : ''); let e = sp.cache[key];
      if (!e) { if (paintN >= paintCap && sp.cache[sp.key]) return sp.cache[sp.key]; paintN++; const d = PT.paint(sp.L, F); e = sp.cache[key] = { d, c: toCanvas(d) }; } sp.key = key; return e; };

    /* ---------- 상태 ---------- */
    let ri = -1, R = null, room = null, meta = null, crowd = [], phase = 'load', rt = 0, still = 0, hintLv = 0, mistakes = 0, t = 0, shake = 0, flash = null, done = null, endT = 0;
    let collapsed = false, loupe = false, mouse = null, hover = null, fade = 0, fadeDir = 0, banner = null, bubbleT = rnd(1, 2), foundList = [], fx = [], zone = '', ringAt = null, reveal = null, hintClues = [];
    const UI = [];

    /* ---------- 라운드 만들기 ---------- */
    function mkPerson(p) {
      const sp = { p, L: S.spotLook(p), x: p.x, y: p.y, dir: rng() < .6 ? 'F' : pick(['L', 'R', 'B', 'F']), mv: null, wait: rnd(.2, C.MOVE_INTERVAL_MAX), walkT: rng() * 8, pose: 'idle', poseT: 0, poseDur: 0, cache: {}, key: '',
        ph: rng() * 4, blinkAt: rnd(1, 4), blink: 0, wrong: false, react: 0, tag: null, held: !!S.spotLook(p).held, uid: p.uid };
      if (p.target && sp.dir === 'B') sp.dir = 'F';
      return sp;
    }
    function newRound() {
      ri++; const pl = plan[ri]; room = roomOf(); meta = SPOT_BG[room];
      for (let k = 0; k < 6; k++) {
        R = S.spotRound(rng, pl, relax); let ok = false;
        for (let a = 0; a < 10 && !ok; a++) ok = S.spotPlace(rng, R.people, meta.walk) && S.spotFaceClear(R.people, R.target);
        if (ok) break;
      }
      for (const o of crowd) for (const k in o.cache) o.cache[k].c.width = 0;   /* 지난 라운드 그림 메모리 바로 돌려주기 */
      crowd = R.people.map(mkPerson); reveal = R.reveal;
      /* 시간이 지나면 더해 줄 단서: 1) 아직 안 보인 가장 눈에 띄는 특징 2) 손에 든 물건(없으면 다음 특징) */
      const TT = S.spotTraits(R.target), shown = new Set(R.clues.map(q => q.slot)), rest = Object.keys(TT).filter(k => !shown.has(k)).sort((a, b) => TT[b].w - TT[a].w);
      const h1 = R.hintClue ? R.hintClue.slot : rest[0], rest2 = rest.filter(k => k !== h1), h3 = rest2.includes('held') ? 'held' : rest2[0];
      hintClues = [h1, h3].map(k => k && Object.assign({ slot: k }, TT[k]));
      SPOT_LASTCI = pl.ci; rt = 0; still = C.ROUND_START_STILL_TIME; hintLv = 0; zone = ''; hover = null; flash = null; ringAt = null; bubbleT = rnd(1.2, 2.4); fx = [];
      paintCap = 99;
      for (const sp of crowd) sprite(sp, { dir: sp.dir, walk: -1, pose: 'idle', t: 0, expr: 'normal' });
      portrait = null; banner = { s: `${ri + 1}라운드 · ${pl.mode === 'FIND_BOSS' ? TX.modeBoss : TX.modeEmp}`, t: 0, col: pl.mode === 'FIND_BOSS' ? '#ffcf7a' : '#9fd4ff' };
      phase = 'play'; SND.start(); SND.card();
    }
    /* 인상착의 카드 초상(정면 · 웃는 얼굴) */
    let portrait = null;
    const getPortrait = () => portrait || (portrait = toCanvas(PT.paint(S.spotLook(R.target), { dir: 'F', walk: -1, pose: 'idle', t: 0, expr: 'normal' })));

    /* ---------- 움직임 ---------- */
    const WK = () => meta.walk, near2 = (a, x, y) => crowd.some(o => o !== a && Math.abs((o.mv ? o.mv[0] : o.x) - x) < S.SPOT_GAP.dx && Math.abs((o.mv ? o.mv[1] : o.y) - y) < S.SPOT_GAP.dy * .8);
    function think(sp) {
      const w = WK();
      if (rng() < .68) {
        for (let k = 0; k < 7; k++) {
          const x = Math.max(w.x0 + 18, Math.min(w.x1 - 18, sp.x + (rng() < .5 ? -1 : 1) * rnd(40, 150))), y = Math.max(w.y0 + 4, Math.min(w.y1 - 6, sp.y + rnd(-90, 90)));
          if (!near2(sp, x, y)) { sp.mv = [x, y]; sp.pose = 'idle'; return; }
        }
      }
      sp.wait = rnd(C.MOVE_INTERVAL_MIN, C.MOVE_INTERVAL_MAX);
      const acts = sp.held ? ['idle', 'look', 'talk'] : ['idle', 'look', 'talk', 'phone', 'doc', 'coffee'];
      sp.pose = rng() < .45 ? pick(acts) : 'idle'; sp.poseT = 0; sp.poseDur = sp.wait;
      if (rng() < .55) sp.dir = 'F'; else if (rng() < .5) sp.dir = pick(['L', 'R']);
    }
    function step(sp, dt) {
      if (sp.react > 0) { sp.react -= dt; if (sp.react <= 0 && (sp.pose === 'surprised' || sp.pose === 'wrong')) sp.pose = 'idle'; return; }
      if (still > 0 || phase !== 'play' || !C.ENABLE_CROWD_MOVEMENT) return;
      if (sp.mv) {
        const dx = sp.mv[0] - sp.x, dy = sp.mv[1] - sp.y, d = Math.hypot(dx, dy), v = SPEED * dt;
        if (Math.abs(dx) > Math.abs(dy) * 1.15) sp.dir = dx < 0 ? 'L' : 'R'; else sp.dir = dy > 0 ? 'F' : 'B';
        if (d <= v) { sp.x = sp.mv[0]; sp.y = sp.mv[1]; sp.mv = null; sp.wait = rnd(C.MOVE_INTERVAL_MIN, C.MOVE_INTERVAL_MAX); if (rng() < .6) sp.dir = 'F'; }
        else { sp.x += dx / d * v; sp.y += dy / d * v; sp.walkT += dt * 10 * (SPEED / 48); }
      } else { sp.wait -= dt; sp.poseT += dt; if (sp.wait <= 0) think(sp); }
    }
    function frameOf(sp) {
      const walking = !!sp.mv && still <= 0 && phase === 'play' && sp.react <= 0;
      let pose = walking ? 'idle' : sp.pose, tt = 0;
      if (pose === 'found') tt = Math.min(11, Math.floor(sp.poseT * 10)); else if (pose === 'wrong') tt = Math.floor(sp.poseT * 10) % 8; else if (pose === 'talk') tt = Math.floor(t * 5 + sp.ph) % 2; else tt = Math.floor(t * 2.2 + sp.ph) % 4;
      return { dir: sp.dir, walk: walking ? Math.floor(sp.walkT) % 8 : -1, pose, t: tt, expr: 'normal', blink: sp.blink > 0 && !walking && sp.dir !== 'B' };
    }

    /* ---------- 고르기: 앞사람부터 도트 알파로, 터치는 여유 반경 ---------- */
    const lxy = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * W, (e.clientY - r.top) / r.height * H]; };
    function pickAt(x, y, tol) {
      const order = crowd.slice().sort((a, b) => b.y - a.y);
      for (const sp of order) { const e = sp.cache[sp.key]; if (!e) continue; const ix = Math.floor(x - (Math.round(sp.x) - 24)), iy = Math.floor(y - (Math.round(sp.y) - 70)); if (ix < 0 || iy < 0 || ix >= PT.W || iy >= PT.H) continue; if (e.d[(iy * PT.W + ix) * 4 + 3]) return sp; }
      if (!tol) return null;
      let best = null, bd = tol;
      for (const sp of order) { const dx = Math.max(Math.abs(x - sp.x) - 14, 0), dy = Math.max(Math.abs(y - (sp.y - 38)) - 32, 0), d = Math.hypot(dx, dy); if (d < bd) { bd = d; best = sp; } }
      return best;
    }
    const inPlay = (x, y) => x < 648 && y > 50;
    function press(e) {
      e.preventDefault(); initAudio(); const [x, y] = lxy(e);
      for (const b of UI) if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) { b.fn(); return; }
      if (phase !== 'play' || done || c.over || !ready || !inPlay(x, y)) return;
      const sp = pickAt(x, y, e.pointerType === 'touch' || e.pointerType === 'pen' || touchUI ? 16 : 3); if (sp) choose(sp);
    }
    function choose(sp) {
      if (sp.p.target) return foundIt(sp);
      if (sp.wrong) { SND.again(); say(sp, '아까 아니라고 했잖아요!', 1.4, true); return; }
      sp.wrong = true; mistakes++; sp.pose = 'wrong'; sp.poseT = 0; sp.react = .9; sp.mv = null; if (sp.dir === 'B') sp.dir = 'F';
      SND.wrong(); shake = .28; flash = { x: sp.x, y: sp.y - 40, t: 0 }; say(sp, pick(TX.wrong), 1.6, true); if (typeof buzz === 'function') buzz(30, .4);
      if (mistakes > ALLOW) fail('miss');
    }
    function foundIt(sp) {
      phase = 'found'; c.pause(true); const boss = R.mode === 'FIND_BOSS', nm = boss ? S.SPOT_BOSS.display : R.target.name;
      sp.mv = null; sp.dir = 'F'; sp.pose = 'found'; sp.poseT = 0; sp.react = 0; ringAt = { sp, t: 0 };
      boss ? SND.boss() : SND.found(); setTimeout(() => SND.jump(), 150);
      banner = { s: boss ? pick(TX.foundBoss) : pick(TX.foundStaff)(R.target.name), t: 0, col: '#ffe08a', big: true };
      sp.tag = nm; say(sp, reactLine(R.target, boss), 1.8, true);
      let n = 0; for (const o of crowd) if (o !== sp && Math.hypot(o.x - sp.x, o.y - sp.y) < 120) { o.mv = null; o.pose = 'surprised'; o.react = 1; o.dir = Math.abs(o.x - sp.x) < 12 ? 'F' : o.x < sp.x ? 'R' : 'L'; if (n++ === 0) setTimeout(() => !c.over && say(o, boss ? '저분이 지부장님이었어?' : '와, 진짜였어?', 1.3, true), 380); }
      if (n) setTimeout(() => SND.gasp(), 220);
      for (let k = 0; k < 18; k++) { const a = k / 18 * Math.PI * 2; fx.push({ x: sp.x, y: sp.y - 40, vx: Math.cos(a) * rnd(70, 140), vy: Math.sin(a) * rnd(70, 140) - 40, life: .8, c: k % 2 ? '#ffd76a' : '#fff6d0' }); }
      foundList.push({ c: getPortrait(), name: nm, boss });
      c.after(1500, () => { if (ri + 1 >= plan.length) win(); else { phase = 'trans'; fade = 0; fadeDir = 1; SND.whoosh(); } });
    }
    const reactLine = (p, boss) => {
      const cn = p.costumeName || '';
      if (/산타/.test(cn)) return '메리 크리스마스!'; if (/해적/.test(cn)) return '들켰다, 이 녀석!'; if (/마법사/.test(cn)) return '마법이 풀렸어!'; if (/탐정/.test(cn)) return '탐정이 탐정에게 잡히다니!';
      if (/아이돌/.test(cn)) return '사인해 드릴까요?'; if (/우주/.test(cn)) return '여기는 지구… 들켰다!'; if (/잠옷/.test(cn)) return '퇴근하고 바로 자려고 했는데…'; if (cn === '왕') return '짐을 알아보다니!';
      return boss ? pick(['흠흠… 들켰군.', '오늘은 일찍 퇴근한 걸로 해 주게.', '변장이 완벽했는데!']) : pick(['들켰다!', '어떻게 알았어요?', '역시 눈썰미가 좋네요!']);
    };
    function win() {
      if (done) return; done = 'win'; endT = t; phase = 'end'; c.pause(true); SPOT_FAILS = 0; SND.win();
      c.after(2300, () => { if (!c.over) c.win(); });
    }
    function fail(kind) {
      if (done) return; done = kind; endT = t; phase = 'end'; c.pause(true); SPOT_FAILS++; SND.lose();
      const tg = crowd.find(q => q.p.target); if (tg) { ringAt = { sp: tg, t: 0, miss: true }; }
      c.after(1500, () => { if (!c.over) c.fail(kind === 'miss' ? TX.failMiss : TX.timeUp); });
    }

    /* ---------- 말풍선(최대 2개 · 모두 같은 빈도 · 다른 사람 머리를 덮지 않게) ---------- */
    let bubbles = [];
    const headBox = o => [o.x - 15, o.y - 72, 30, 30];
    const hitBox = (a, b) => a[0] < b[0] + b[2] && b[0] < a[0] + a[2] && a[1] < b[1] + b[3] && b[1] < a[1] + a[3];
    function bubbleRect(sp, s) { g.font = `bold 11px ${FNT}`; const w = Math.min(170, g.measureText(s).width + 16); return [Math.max(4, Math.min(640 - w, sp.x - w / 2)), sp.y - 98, w, 20]; }
    function say(sp, s, dur, force) {
      if (!force && bubbles.length >= 2) return false;
      const r = bubbleRect(sp, s); if (!force && crowd.some(o => o !== sp && hitBox(r, headBox(o)))) return false;
      bubbles = bubbles.filter(b => b.sp !== sp); if (force && bubbles.length >= 2) bubbles.shift();
      bubbles.push({ sp, s, t: 0, dur }); SND.pop(); return true;
    }

    /* ---------- 입력 ---------- */
    c.on(cv, 'pointerdown', press);
    c.on(cv, 'pointermove', e => { const [x, y] = lxy(e); mouse = e.pointerType === 'mouse' ? [x, y] : null; const sp = phase === 'play' && inPlay(x, y) ? pickAt(x, y, 0) : null; if (sp !== hover) { hover = sp; if (sp) SND.hover(); }
      const overBtn = UI.some(b => x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h); cv.classList.toggle('sp-hand', !!sp || overBtn); cv.classList.toggle('sp-loupe', loupe && !!mouse && inPlay(x, y) && !overBtn); });
    c.on(cv, 'pointerleave', () => { mouse = null; hover = null; cv.classList.remove('sp-hand', 'sp-loupe'); });
    const toggleLoupe = () => { if (touchUI) return; loupe = !loupe; SND.lens(); }, toggleCard = () => { collapsed = !collapsed; SND.fold(); };
    c.on(window, 'keydown', e => { if (e.repeat) return; if (e.code === 'KeyQ') { toggleLoupe(); e.preventDefault(); } else if (e.code === 'KeyC') { toggleCard(); e.preventDefault(); } });

    /* ---------- 그리기: 배경 · 환경 움직임 ---------- */
    function drawBg() {
      const im = IMG[room]; g.imageSmoothingEnabled = false; if (im && im.width) g.drawImage(im, 0, 0, W, H); else { g.fillStyle = '#3a3440'; g.fillRect(0, 0, W, H); }
      const m = meta;
      if (m.led) m.led.forEach(([[a, b], [c2, d]], i) => { g.fillStyle = '#0d0f14'; g.fillRect(a + 3, b + 2, c2 - a - 6, d - b - 4); const fl = 1 + Math.floor((t * .45 + i * 3.3) % 12); txt(`${fl}F ${Math.floor(t * .45 + i * 3.3) % 2 ? '▲' : '▼'}`, (a + c2) / 2, (b + d) / 2 + 1, 9, '#ff9a3a'); if ((t * .45 + i * 3.3) % 12 < .03) SND.ding(); });
      if (m.win) m.win.forEach(([[a, b], [c2, d]]) => { for (let k = 0; k < 6; k++) { const s = Math.sin(t * (1.3 + k * .4) + k * 7); if (s > .6) { g.fillStyle = `rgba(255,224,140,${(s - .6) * 1.6})`; g.fillRect(a + ((k * 37) % (c2 - a - 6)) + 3, b + ((k * 23) % (d - b - 30)) + 6, 2, 2); } } });
      if (m.clock) { const [x, y, r] = m.clock, a = t * Math.PI * 2 / 60 * 6; g.strokeStyle = '#c8352e'; g.lineWidth = 1; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.sin(a) * r * .8, y - Math.cos(a) * r * .8); g.stroke(); }
      if (m.steam) m.steam.forEach(([x, y], i) => { for (let k = 0; k < 3; k++) { const p = (t * .5 + k / 3 + i * .17) % 1; g.fillStyle = `rgba(255,255,255,${.28 * (1 - p)})`; g.beginPath(); g.arc(x + Math.sin(p * 6 + i) * 3, y - p * 20, 2 + p * 3, 0, 7); g.fill(); } });
      if (m.tubes) m.tubes.forEach(([x, y], i) => { const fl = i === 1 && (t % 5.3) < .25 && Math.sin(t * 60) > 0; if (fl) { g.fillStyle = 'rgba(20,24,30,.55)'; g.fillRect(x - 46, y - 4, 92, 8); } });
      if (m.carlights) m.carlights.forEach(([[x, y]], i) => { if (x < 0 || x > 640) return; const a = .25 + .2 * Math.max(0, Math.sin(t * 1.3 + i * 2)); const gr = g.createRadialGradient(x, y, 0, x, y, 26); gr.addColorStop(0, `rgba(255,236,170,${a})`); gr.addColorStop(1, 'rgba(255,236,170,0)'); g.fillStyle = gr; g.fillRect(x - 26, y - 26, 52, 52); });
      if (m.balloons) m.balloons.forEach(([x, y], i) => { if (x > 650) return; const by = y + Math.sin(t * 1.4 + i) * 3; for (let k = 0; k < 3; k++) { const bx = x + (k - 1) * 9, yy = by + (k === 1 ? -6 : 0); g.strokeStyle = 'rgba(240,240,240,.6)'; g.beginPath(); g.moveTo(bx, yy + 7); g.lineTo(x, y + 26); g.stroke(); g.fillStyle = ['#e8504a', '#f2c230', '#4a8ad8'][(k + i) % 3]; g.beginPath(); g.ellipse(bx, yy, 6, 7.5, 0, 0, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,.5)'; g.fillRect(bx - 3, yy - 4, 2, 2); } });
      if (m.spot) m.spot.forEach(([x, y], i) => { const a = .1 + .06 * Math.sin(t * 2 + i * 2); const gr = g.createRadialGradient(x, y + 30, 4, x, y + 30, 90); gr.addColorStop(0, `rgba(255,240,200,${a})`); gr.addColorStop(1, 'rgba(255,240,200,0)'); g.fillStyle = gr; g.fillRect(x - 90, y - 60, 180, 180); });
      if (m.lights && room === 'christmas') m.lights.forEach(([x, y], i) => { if (x > 650) return; const s = .5 + .5 * Math.sin(t * 3 + i * 1.7); if (s < .55) return; g.fillStyle = `${['rgba(255,215,106,', 'rgba(255,106,90,', 'rgba(127,208,255,', 'rgba(154,255,138,'][i % 4]}${(s - .5) * .9})`; g.beginPath(); g.arc(x, y, 3, 0, 7); g.fill(); });
      if (m.snow) { const [[a, b], [c2, d]] = m.snow; g.save(); g.beginPath(); g.rect(a, b, c2 - a, d - b); g.clip(); g.fillStyle = 'rgba(255,255,255,.85)'; for (let k = 0; k < 26; k++) { const x = a + ((k * 53.3 + Math.sin(t + k) * 6) % (c2 - a)), y = b + ((k * 31.7 + t * (14 + k % 5 * 3)) % (d - b)); g.fillRect(x, y, k % 3 ? 1.5 : 2.2, k % 3 ? 1.5 : 2.2); } g.restore(); }
      if (m.star) { const [x, y] = m.star, a = .35 + .25 * Math.sin(t * 2.4); const gr = g.createRadialGradient(x, y, 0, x, y, 22); gr.addColorStop(0, `rgba(255,236,150,${a})`); gr.addColorStop(1, 'rgba(255,236,150,0)'); g.fillStyle = gr; g.fillRect(x - 22, y - 22, 44, 44); }
      if (room === 'plaza') for (let k = 0; k < 5; k++) { const p = (t * .09 + k / 5) % 1, x = 60 + k * 120 + Math.sin(t * 1.5 + k) * 18, y = 60 + p * 300; g.fillStyle = `rgba(${k % 2 ? '120,170,70' : '200,160,60'},${.8 * (1 - p)})`; g.save(); g.translate(x, y); g.rotate(t * 2 + k); g.fillRect(-2.5, -1.2, 5, 2.4); g.restore(); }
    }

    /* ---------- 그리기: 사람들 ---------- */
    function drawPeople() {
      const order = crowd.slice().sort((a, b) => a.y - b.y);
      for (const sp of order) { g.fillStyle = 'rgba(20,14,10,.24)'; g.beginPath(); g.ellipse(sp.x, sp.y - 1, 13, 4, 0, 0, 7); g.fill(); }
      if (hover && phase === 'play') { g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = 1.5; g.beginPath(); g.ellipse(hover.x, hover.y - 1, 16, 5.5, 0, 0, 7); g.stroke(); }
      for (const sp of order) {
        const F = frameOf(sp), e = sprite(sp, F); let ox = 0;
        if (sp.pose === 'wrong' && sp.react > 0) ox = Math.round(Math.sin(sp.poseT * 40) * 1.5);
        g.drawImage(e.c, Math.round(sp.x) - 24 + ox, Math.round(sp.y) - 70);
        if (sp.wrong && phase === 'play') { g.fillStyle = 'rgba(40,30,30,.72)'; g.beginPath(); g.arc(sp.x + 15, sp.y - 70, 6, 0, 7); g.fill(); txt('✕', sp.x + 15, sp.y - 69.5, 9, '#ff9a8a'); }
      }
    }
    function drawFx(dt) {
      /* 위치 힌트(완화): 넓은 범위에 희미한 빛 */
      if (relax && hintLv >= 2 && phase === 'play') { const tg = crowd.find(q => q.p.target), ox = Math.sin(R.target.uid * 1.7) * 60, oy = Math.cos(R.target.uid * 2.3) * 40; const a = .1 + .05 * Math.sin(t * 3); const gr = g.createRadialGradient(tg.x + ox, tg.y - 40 + oy, 10, tg.x + ox, tg.y - 40 + oy, 150); gr.addColorStop(0, `rgba(255,240,170,${a})`); gr.addColorStop(1, 'rgba(255,240,170,0)'); g.fillStyle = gr; g.fillRect(0, 50, 648, 498); }
      if (ringAt) { const sp = ringAt.sp, k = Math.min(1, ringAt.t / .35), col = ringAt.miss ? '255,120,100' : '255,214,96';
        g.lineWidth = 3; g.strokeStyle = `rgba(${col},${.9})`; g.beginPath(); g.ellipse(sp.x, sp.y - 36, 22 + k * 8, 44 + k * 6, 0, 0, 7); g.stroke();
        g.lineWidth = 1.5; g.strokeStyle = `rgba(${col},${Math.max(0, .7 - ringAt.t * .8)})`; g.beginPath(); g.ellipse(sp.x, sp.y - 36, 30 + ringAt.t * 60, 52 + ringAt.t * 60, 0, 0, 7); g.stroke();
        const nm = ringAt.miss ? '찾을 사람은 여기!' : sp.tag; if (nm) { g.font = `bold 13px ${FNT}`; const w = g.measureText(nm).width + 18, y = sp.y - 122 - Math.sin(Math.min(1, ringAt.t * 3) * Math.PI / 2) * 6; g.fillStyle = ringAt.miss ? '#b8402f' : '#2b2340'; rr(sp.x - w / 2, y - 11, w, 22, 11); g.fill(); g.strokeStyle = ringAt.miss ? '#ffb0a0' : '#ffd76a'; g.lineWidth = 1.5; g.stroke(); txt(nm, sp.x, y, 13, '#fff6dc'); } }
      fx = fx.filter(p => (p.life -= dt) > 0); for (const p of fx) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 160 * dt; g.fillStyle = p.c; g.globalAlpha = clamp01(p.life / .5); g.fillRect(p.x - 1.5, p.y - 1.5, 3, 3); } g.globalAlpha = 1;
      if (flash) { flash.t += dt; const a = Math.max(0, 1 - flash.t / .5); if (a > 0) { g.strokeStyle = `rgba(230,70,60,${a})`; g.lineWidth = 3; g.beginPath(); g.moveTo(flash.x - 10, flash.y - 10); g.lineTo(flash.x + 10, flash.y + 10); g.moveTo(flash.x + 10, flash.y - 10); g.lineTo(flash.x - 10, flash.y + 10); g.stroke(); } }
      for (const b of bubbles) { const r = bubbleRect(b.sp, b.s), a = clamp01(Math.min(b.t / .12, (b.dur - b.t) / .25)), cover = crowd.some(o => o !== b.sp && hitBox(r, headBox(o)));
        g.globalAlpha = a * (cover ? .45 : 1); g.fillStyle = '#fffdf6'; rr(r[0], r[1], r[2], r[3], 9); g.fill(); g.strokeStyle = 'rgba(60,44,40,.6)'; g.lineWidth = 1; g.stroke();
        g.beginPath(); g.moveTo(b.sp.x - 4, r[1] + r[3] - .5); g.lineTo(b.sp.x, r[1] + r[3] + 5); g.lineTo(b.sp.x + 4, r[1] + r[3] - .5); g.fill(); txt(b.s, r[0] + r[2] / 2, r[1] + 10.5, 11, '#3a2a22', 'center', null, 0, 'bold', r[2] - 12); g.globalAlpha = 1; }
    }

    /* ---------- 그리기: 머리띠(위) · 인상착의 카드(오른쪽) · 상태 ---------- */
    function drawHud() {
      UI.length = 0; const pl = plan[ri] || plan[0], boss = pl.mode === 'FIND_BOSS';
      /* 위 왼쪽: 제목 · 라운드 · 남은 시간 */
      g.fillStyle = 'rgba(22,18,28,.84)'; rr(8, 8, 632, 38, 12); g.fill();
      txt(TX.title, 22, 27, 15, '#F2BB66', 'left');
      for (let i = 0; i < plan.length; i++) { const x = 190 + i * 22, ok = i < foundList.length, cur = i === ri && !ok; g.fillStyle = ok ? '#7ad07a' : cur ? '#fbf3e4' : 'rgba(255,255,255,.18)'; g.beginPath(); g.arc(x, 27, cur ? 7 : 6, 0, 7); g.fill(); if (ok) txt('✓', x, 27.5, 9, '#1d3a1d'); else if (cur) txt(String(i + 1), x, 27.5, 9, '#2b2340'); }
      const mx = 190 + plan.length * 22 + 8; txt(`실수 ${mistakes} / ${ALLOW}`, mx, 27, 13, mistakes ? '#ff9a8a' : 'rgba(251,243,228,.8)', 'left');
      const sec = Math.max(0, (c.limit - c.elapsed()) / 1000), low = sec < 10; txt('남은 시간', 488, 27, 12.5, 'rgba(251,243,228,.75)', 'left'); txt(`${sec.toFixed(1)}초`, 628, 27, 19, low ? '#ff8a7a' : '#fbf3e4', 'right');
      /* 오른쪽: 인상착의 카드 */
      if (!R) return;
      const X = 656, Y = 8, CWd = 188, full = reveal.body, CH = collapsed ? 98 : 360;
      g.fillStyle = 'rgba(0,0,0,.25)'; rr(X + 3, Y + 4, CWd, CH, 14); g.fill();
      g.fillStyle = '#fbf6ea'; rr(X, Y, CWd, CH, 14); g.fill(); g.strokeStyle = boss ? '#c9a24a' : '#5a8ac8'; g.lineWidth = 2.5; g.stroke();
      g.fillStyle = boss ? '#2b2340' : '#22324e'; rr(X, Y, CWd, 30, 14); g.fill(); g.fillRect(X, Y + 16, CWd, 14);
      txt('인상착의', X + 12, Y + 15.5, 14, '#fbf3e4', 'left'); g.fillStyle = boss ? '#e8b04a' : '#7ab0f0'; rr(X + 84, Y + 6, 70, 19, 9.5); g.fill(); txt(boss ? TX.modeBoss : TX.modeEmp, X + 119, Y + 16, 11, '#1d1a24');
      g.fillStyle = 'rgba(255,255,255,.14)'; rr(X + 160, Y + 6, 22, 19, 6); g.fill(); txt(collapsed ? '▼' : '▲', X + 171, Y + 16, 10, '#fbf3e4'); UI.push({ x: X + 156, y: Y + 2, w: 30, h: 27, fn: toggleCard });
      const nm = boss ? S.SPOT_BOSS.display : R.target.name; txt('찾을 인물', X + 12, Y + 44, 11, '#8a7a6a', 'left'); txt(nm, X + 12, Y + 62, 17, '#2b2340', 'left', null, 0, 'bold', CWd - 24);
      /* 초상: 1 · 2라운드(완화는 늘) 전신, 이후 얼굴만 */
      const pc = getPortrait(); g.imageSmoothingEnabled = false;
      if (collapsed) { g.fillStyle = '#efe6d4'; rr(X + 128, Y + 36, 50, 54, 8); g.fill(); g.drawImage(pc, 8, 2, 32, 32, X + 137, Y + 42, 32, 32); txt(`단서 ${R.clues.length + Math.min(hintLv, 1) + (hintLv >= 3 && hintClues[1] ? 1 : 0)}개`, X + 12, Y + 84, 11, '#6a5a4a', 'left'); return drawStatus(X, Y + CH + 8, CWd); }
      g.fillStyle = '#efe6d4'; rr(X + 12, Y + 76, CWd - 24, 132, 10); g.fill();
      if (full) g.drawImage(pc, 0, 0, 48, 72, X + CWd / 2 - 42, Y + 78, 84, 126);
      else { g.drawImage(pc, 6, 0, 36, 34, X + CWd / 2 - 54, Y + 80, 108, 102); txt('얼굴만 공개', X + CWd / 2, Y + 196, 11, '#8a7a6a'); }
      g.imageSmoothingEnabled = true;
      /* 단서 줄 */
      let y = Y + 224; txt('특징', X + 12, y, 11, '#8a7a6a', 'left'); y += 18;
      const lines = R.clues.map(q => [q.word, false]); if (hintLv >= 1 && hintClues[0]) lines.push([hintClues[0].word, true]); if (hintLv >= 3 && hintClues[1]) lines.push([hintClues[1].word, true]);
      for (const [w, extra] of lines) { g.fillStyle = extra ? '#e8a030' : '#5a4a3a'; g.beginPath(); g.arc(X + 17, y, 2.6, 0, 7); g.fill(); txt(w, X + 25, y, 13, extra ? '#b86a10' : '#2b2340', 'left', null, 0, 'bold', CWd - 34); y += 20; }
      drawStatus(X, Y + CH + 8, CWd);
    }
    function drawStatus(X, Y, CWd) {
      const hh = H - 8 - Y; if (hh < 40) return;
      g.fillStyle = 'rgba(22,18,28,.84)'; rr(X, Y, CWd, hh, 12); g.fill();
      let y = Y + 18; txt('힌트', X + 12, y, 12, '#F2BB66', 'left');
      const nxt = hintLv === 0 ? C.FIRST_HINT_TIME : hintLv === 1 ? C.SECOND_HINT_TIME : hintLv === 2 ? C.FINAL_HINT_TIME : 0;
      txt(nxt ? `다음 힌트 ${Math.max(0, nxt - rt).toFixed(0)}초` : '힌트 모두 공개', X + CWd - 12, y, 11, 'rgba(251,243,228,.6)', 'right'); y += 22;
      const msg = phase === 'found' || phase === 'trans' ? '발견 완료! 다음 인물로…' : hintLv >= 2 && zone ? zone : hintLv >= 1 ? '카드에 추가 단서가 생겼습니다.' : '카드와 같은 사람을 찾아 누르세요.';
      wrapTxt(msg, X + 12, y, CWd - 24, 12.5, hintLv >= 2 && zone && phase === 'play' ? '#ffe08a' : '#fbf3e4');
      if (!touchUI && hh > 90) { const by = Y + hh - 34; g.fillStyle = loupe ? '#F2BB66' : 'rgba(255,255,255,.12)'; rr(X + 12, by, CWd - 24, 24, 8); g.fill(); txt(loupe ? '돋보기 켜짐 (Q)' : '돋보기 (Q)', X + CWd / 2, by + 12, 12, loupe ? '#1d1a24' : '#fbf3e4'); UI.push({ x: X + 12, y: by, w: CWd - 24, h: 24, fn: toggleLoupe }); }
    }
    function wrapTxt(s, x, y, maxW, sz, col) { g.font = `bold ${sz}px ${FNT}`; let line = ''; const out2 = []; for (const ch of s) { if (g.measureText(line + ch).width > maxW) { out2.push(line); line = ''; } line += ch; } out2.push(line); out2.slice(0, 3).forEach((l, i) => txt(l, x, y + i * (sz + 5), sz, col, 'left')); }
    function zoneText() {
      const tg = crowd.find(q => q.p.target); if (!tg || !meta.landmarks) return '';
      let best = meta.landmarks[0]; for (const L of meta.landmarks) if (Math.abs(L[1] - tg.x) < Math.abs(best[1] - tg.x)) best = L;
      const w = meta.walk, f = (tg.y - w.y0) / (w.y1 - w.y0), depth = f < .34 ? '뒤쪽' : f < .67 ? '가운데' : '앞쪽';
      return `위치 힌트: ${best[0]} 쪽 · ${depth}에 있어요.`;
    }
    function drawLoupe() {
      if (!loupe || !mouse || touchUI || !inPlay(mouse[0], mouse[1]) || phase === 'load') return;
      const [x, y] = mouse, r = 58, z = 2;
      lg.imageSmoothingEnabled = false; lg.clearRect(0, 0, 240, 240); lg.drawImage(cv, (x - r / z) * 2, (y - r / z) * 2, r * 2 / z * 2, r * 2 / z * 2, 0, 0, 240, 240);
      g.save(); g.beginPath(); g.arc(x, y, r, 0, 7); g.clip(); g.imageSmoothingEnabled = false; g.drawImage(lens, 0, 0, 240, 240, x - r, y - r, r * 2, r * 2); g.restore();
      g.strokeStyle = '#2b2340'; g.lineWidth = 5; g.beginPath(); g.arc(x, y, r, 0, 7); g.stroke(); g.strokeStyle = '#F2BB66'; g.lineWidth = 2; g.stroke();
      g.strokeStyle = '#2b2340'; g.lineWidth = 7; g.beginPath(); g.moveTo(x + r * .72, y + r * .72); g.lineTo(x + r * 1.05, y + r * 1.05); g.stroke();
    }
    function drawOverlay() {
      if (banner && banner.t < (banner.big ? 1.5 : 1.3)) { const d = banner.big ? 1.5 : 1.3, a = clamp01(Math.min(banner.t / .12, (d - banner.t) / .3)); g.globalAlpha = a; txt(banner.s, 324, banner.big ? 150 : 100, banner.big ? 30 : 24, banner.col, 'center', 'rgba(20,14,10,.85)', 6); g.globalAlpha = 1; }
      if (phase === 'trans' || fade > 0) { g.fillStyle = `rgba(16,12,20,${fade})`; g.fillRect(0, 0, W, H); }
      if (done) {
        const k = clamp01((t - endT) / .35); g.fillStyle = `rgba(14,10,18,${.62 * k})`; g.fillRect(0, 0, W, H); g.globalAlpha = k;
        if (done === 'win') {
          txt(TX.win1, W / 2, 150, 32, '#ffe08a', 'center', 'rgba(20,14,10,.9)', 7); txt(TX.win2, W / 2, 190, 16, '#fbf3e4');
          const n = foundList.length, sw = 92, x0 = W / 2 - (n * sw) / 2;
          foundList.forEach((f, i) => { const x = x0 + i * sw + 6, y = 230, pop = clamp01((t - endT - .2 - i * .12) / .25); if (pop <= 0) return; g.save(); g.translate(x + 40, y + 50); g.scale(.6 + .4 * pop, .6 + .4 * pop); g.translate(-x - 40, -y - 50);
            g.fillStyle = '#fbf6ea'; rr(x, y, 80, 100, 10); g.fill(); g.strokeStyle = f.boss ? '#c9a24a' : '#5a8ac8'; g.lineWidth = 2; g.stroke(); g.imageSmoothingEnabled = false; g.drawImage(f.c, 6, 0, 36, 34, x + 13, y + 6, 54, 51); g.imageSmoothingEnabled = true; txt(f.name, x + 40, y + 72, 11, '#2b2340', 'center', null, 0, 'bold', 72); g.restore(); });
          const sk = clamp01((t - endT - .9) / .2); if (sk > 0) { g.save(); g.translate(W / 2 + 150, 362); g.rotate(-.18); g.scale(2.2 - sk * 1.2, 2.2 - sk * 1.2); g.globalAlpha = k * sk; g.strokeStyle = '#d0342c'; g.lineWidth = 4; g.strokeRect(-72, -22, 144, 44); txt('발견 완료', 0, 1, 24, '#d0342c'); g.restore(); }
        } else { txt(done === 'miss' ? '엉뚱한 사람을 지목했습니다.' : TX.timeUp, W / 2, 470, 22, '#ffb0a0', 'center', 'rgba(20,14,10,.9)', 6); }
        g.globalAlpha = 1;
      }
      if (phase === 'load') { g.fillStyle = '#1d1a24'; g.fillRect(0, 0, W, H); txt('지력상사 사람들이 모이는 중…', W / 2, H / 2, 18, '#fbf3e4'); }
    }

    /* ---------- 매 프레임 ---------- */
    c.frame(dt0 => {
      const dt = Math.min(.1, dt0 / (c.speed || 1)) * AS; t += dt;
      paintN = 0; paintCap = 5;
      if (phase === 'play' && !done && c.limit - c.elapsed() <= 60) fail('time');
      if (phase === 'play') {
        if (still > 0) still -= dt; rt += dt;
        if (C.ENABLE_HINTS) {
          if (hintLv < 1 && rt >= C.FIRST_HINT_TIME) { hintLv = 1; if (hintClues[0]) SND.hint(); }
          if (hintLv < 2 && rt >= C.SECOND_HINT_TIME) { hintLv = 2; SND.zone(); }
          if (hintLv < 3 && rt >= C.FINAL_HINT_TIME) { hintLv = 3; if (hintClues[1]) SND.hint(); }
          if (hintLv >= 2) zone = zoneText();
        }
        bubbleT -= dt; if (bubbleT <= 0) { bubbleT = rnd(1.6, 3.2); const order = S.rshuffle(rng, crowd); for (const sp of order) if (!sp.mv && sp.react <= 0 && say(sp, pick(TX.chatter), 1.9)) break; }
      }
      if (phase === 'trans') { fade = Math.min(1, fade + dt / (C.ROUND_TRANSITION_MS / 2000)); if (fade >= 1) { newRound(); phase = 'play'; fadeDir = -1; c.pause(false); } }
      else if (fadeDir < 0) { fade = Math.max(0, fade - dt / (C.ROUND_TRANSITION_MS / 2000)); if (!fade) fadeDir = 0; }
      for (const sp of crowd) { step(sp, dt); if (sp.pose !== 'idle') sp.poseT += sp.mv ? 0 : dt * (sp.react > 0 || sp.pose === 'found' ? 1 : 0); sp.blinkAt -= dt; if (sp.blinkAt <= 0) { sp.blink = .12; sp.blinkAt = rnd(2.5, 5); } if (sp.blink > 0) sp.blink -= dt; }
      bubbles = bubbles.filter(b => (b.t += dt) < b.dur);
      if (banner) banner.t += dt; if (ringAt) ringAt.t += dt; if (shake > 0) shake = Math.max(0, shake - dt);
      g.setTransform(2, 0, 0, 2, 0, 0);
      if (shake > 0) g.translate(Math.sin(t * 90) * 3 * shake / .28, 0);
      if (ready && room) { drawBg(); drawPeople(); drawFx(dt); }
      g.setTransform(2, 0, 0, 2, 0, 0);
      drawLoupe(); drawHud(); drawOverlay();
    });

    /* ---------- 배경 8장을 먼저 풀고(최대 4초) 시작 ---------- */
    c.pause(true);
    const begin = () => { if (ready) return; ready = true; root.classList.add('sp-ready'); newRound(); c.pause(false); };
    for (const k of ROOMS) { const im = new Image(); IMG[k] = im; im.onload = () => (im.decode ? im.decode().catch(() => {}) : Promise.resolve()).then(() => { if (++loaded >= ROOMS.length) begin(); }); im.onerror = () => { if (++loaded >= ROOMS.length) begin(); }; im.src = SPOT_BG[k].src; }
    c.after(4000, begin);

    /* ---------- 시험용 고리 ---------- */
    if (T) window.__toegun.spot = {
      info: () => ({ ready, phase, round: ri, rounds: plan.length, mode: R && R.mode, room, relax, mistakes, allow: ALLOW, hintLv, zone, rt: +rt.toFixed(2), still: +still.toFixed(2), done, found: foundList.length, collapsed, loupe, limit: c.limit, elapsed: c.elapsed(), over: c.over,
        target: R && { name: R.target.name, costume: R.target.costumeName, id: R.target.costumeId }, clues: R && R.clues.map(q => q.word), crowd: crowd.length, bubbles: bubbles.length, plan: plan.map(p => p.mode[5] + p.ci + ':' + p.cos), fails: SPOT_FAILS,
        matches: R ? R.people.filter(q => S.spotMatch(q, R.clues)).length : 0, walk: meta && meta.walk }),
      people: () => crowd.map(sp => ({ x: +sp.x.toFixed(1), y: +sp.y.toFixed(1), target: !!sp.p.target, dir: sp.dir, pose: sp.pose, mv: !!sp.mv, wrong: sp.wrong, kind: sp.p.kind, name: sp.p.name })),
      client: (lx, ly) => { const r = cv.getBoundingClientRect(); return [r.left + lx / W * r.width, r.top + ly / H * r.height]; },
      /* 목표 · 오답 사람의 클릭 좌표(다른 사람에 가려지지 않은 도트 한 칸) */
      spotOf: which => { const sp = which === 'target' ? crowd.find(q => q.p.target) : crowd.filter(q => !q.p.target && !q.wrong).sort((a, b) => b.y - a.y)[0]; if (!sp) return null;
        for (let dy = 50; dy <= 66; dy += 2) for (let dx = -8; dx <= 8; dx += 2) { const x = sp.x + dx, y = sp.y - dy; if ([[0, 0], [-4, -4], [4, -4], [-4, 4], [4, 4]].every(([u, v]) => pickAt(x + u, y + v, 0) === sp)) { const r = cv.getBoundingClientRect(); return [r.left + x / W * r.width, r.top + y / H * r.height]; } } return null; },
      freeze: b => { for (const sp of crowd) sp.mv = null; still = b ? 999 : 0; },
      setRt: v => { rt = v; },
      skipToRound: n => { while (ri < n && ri + 1 < plan.length) { foundList.push({ c: getPortrait(), name: R.target.name, boss: R.mode === 'FIND_BOSS' }); newRound(); } }
    };
  } });
