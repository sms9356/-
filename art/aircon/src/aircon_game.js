/* ==== 에어컨 온도 전쟁(aircon) v6.1 리마스터 ==== */
let AC_BAG = [], AC_LAST = -1, AC_PREV_STAFF = [];
const AC_LINES = {
  vcold: ['너무 추워요!', '여기가 냉동창고예요?', '손가락이 얼었어요…', '입김이 나와요!', '펭귄 될 것 같아요.', '이러다 동상 걸려요!', '담요 어디 있죠?'],
  cold: ['추워요!', '에어컨 좀 줄여주세요.', '조금만 올려 주세요.', '카디건 가져올 걸…', '발이 시려요.', '으슬으슬해요.', '따뜻한 커피 마시고 싶다…', '바람이 너무 세요.'],
  hot: ['더워요!', '에어컨 좀 켜주세요.', '조금만 내려 주세요.', '부채 어디 갔지?', '셔츠가 달라붙어요.', '덥다 더워…', '창문 열면 안 돼요?', '바람 좀 세게요!'],
  vhot: ['여기 찜질방인가요?', '살려주세요!', '녹아내릴 것 같아요…', '땀이 비 오듯 해요!', '숨이 턱턱 막혀요.', '얼음물 주세요!', '모니터도 뜨거워요!'],
  ok: ['딱 좋아요!', '이 정도가 좋네요.', '이제야 일할 맛 나네요.', '쾌적하다~', '이 온도 그대로요!', '집중이 잘 돼요.', '숨통이 트이네요.', '오, 시원하고 좋다.', '딱 봄 날씨예요.', '이대로만 가 주세요!', '손대지 말고 그대로!', '평화가 찾아왔어요.', '살 것 같아요.', '적당하네요.', '이게 바로 적정 온도!', '지금 딱이에요!', '오늘 처음 편하네요.'],
  win: ['완벽한 온도예요!', '이제 퇴근합시다!', '역시 믿고 있었어요!', '오늘 일 끝!', '최고예요!', '박수 쳐 드릴게요!', '에어컨 장인이시네요.', '퇴근길도 이렇게 상쾌하길!', '이 온도 잊지 마세요!'],
  fail: ['아… 망했다.', '오늘도 야근인가요…', '에어컨이 이겼네요.', '다시 해 봐요…', '머리가 띵해요.', '결국 이렇게…', '시원하게 망했네요.']
};
add({ id: 'aircon', name: '에어컨 온도 전쟁', cmd: '온도를 초록 구간에 5~7초 동안 붙잡아라!', hint: '← 내리기 · → 올리기 · 18°C 또는 30°C 도달 시 실패', boss: '춥다는 사람, 덥다는 사람… 자네가 맞춰 봐.', time: 35, need: 46, lv: 2, icon: '❄️',
  setup(root, c) {
    /* v6.1: 사무실 5종(셔플 백) · 직원 10명 중 3명 · 반응 7상태(동작 24) · 벽걸이 에어컨 상태 10 · 환경 움직임 25 · 소품 76종 · 대사 60+ · 효과음 18 + 환경음.
       온도 시뮬레이션만 0.9배속(AC_DATA.SLOW, 공통 배속 c.speed 위에 한 번) · 유지는 연속(벗어나면 0) · 유지 시간 5~7초(지부장 난이도 가중치) · 기본 모드 제한 시간 실제 35초(공통 c.elapsed 기준, 배속 영향 없음).
       공통 러너는 시간을 난이도로 줄이므로 need 46으로 공통 한도를 35초보다 길게 두고, 35초 판정은 이 게임이 직접 함. 완화 모드는 공통 시간 그대로. */
    if (!document.getElementById('acw-css')) document.head.append(h('style', { id: 'acw-css' }, AIRCON_CSS));
    const D = AC_DATA, A = AC_ART, F = AC_FX, TT = window.__airconTest || null, W = 426, H = 274;
    const FNT = "'Galmuri Display','Galmuri11','Malgun Gothic',sans-serif";
    root.classList.add('acw-root');
    const cv = h('canvas', { class: 'acw-cv', width: W * 4, height: H * 4 }); root.append(cv);
    const g = cv.getContext('2d'); g.setTransform(4, 0, 0, 4, 0, 0); g.imageSmoothingEnabled = false;
    const R = A.R, px = A.px;
    const txt = (s, x, y, sz, col, al, stroke) => { g.font = `bold ${sz}px ${FNT}`; g.textAlign = al || 'left'; g.textBaseline = 'middle'; if (stroke) { g.lineWidth = sz * .28; g.strokeStyle = stroke; g.lineJoin = 'round'; g.strokeText(s, x, y); } g.fillStyle = col; g.fillText(s, x, y); };

    /* ---------- 판 설정 ---------- */
    const rnd = Math.random;
    const mi = TT && TT.map != null ? TT.map : D.bagNext(AC_BAG, rnd, AC_LAST); AC_LAST = mi;
    const MAP = D.MAPS[mi];
    let diff = 1; try { if (typeof S !== 'undefined' && S && S.diff != null && !S.practice) diff = S.diff; } catch (e) {}
    if (TT && TT.diff != null) diff = TT.diff;
    const P = D.plan({ r: TT && TT.seed ? D.rng(TT.seed) : rnd, map: mi, diff: c.relax ? 0 : diff, start: TT && TT.start, hold: TT && TT.hold, relax: c.relax });
    const SIM = D.sim(P, c.speed || 1);
    const staff = TT && TT.staff ? TT.staff.slice(0, 3) : D.pickStaff(rnd, AC_PREV_STAFF); AC_PREV_STAFF = staff.slice();
    const BASIC = !c.relax, LIM = D.TIME * 1000;
    try { $('#cmd').textContent = `온도를 초록 구간에 ${P.hold.toFixed(1)}초 동안 붙잡아라!`; } catch (e) {}
    const RM = A.room(MAP.id);
    const HAS_KIT = typeof SPOT_PAINT !== 'undefined' && typeof SPOT !== 'undefined';
    const kits = HAS_KIT ? staff.map(ci => F.staffKit(ci)) : [];
    kits.forEach(k => { k.body('normal', ''); k.arms('hang', 0); });
    const PT = F.parts();

    /* ---------- 소리(전용 합성 18종 + 환경음 · 공통 음소거 · 끝나면 정지) ---------- */
    const lastS = {}, gate = (n, ms) => { const t = performance.now(); if (lastS[n] && t - lastS[n] < ms) return false; lastS[n] = t; return true; };
    const nbuf = (() => { let b = null; return () => { if (!actx) return null; if (b) return b; const n = actx.sampleRate * 2; b = actx.createBuffer(1, n, actx.sampleRate); const d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; return b; }; })();
    const noise = (sec, type, f, vol, q, when) => { if (opt.muted || !actx) return; try { const s = actx.createBufferSource(), fl = actx.createBiquadFilter(), gg = actx.createGain(), t0 = actx.currentTime + (when || 0); s.buffer = nbuf(); fl.type = type; fl.frequency.value = f; fl.Q.value = q || 1; gg.gain.setValueAtTime(vol, t0); gg.gain.exponentialRampToValueAtTime(.0001, t0 + sec); s.connect(fl); fl.connect(gg); gg.connect(out()); s.start(t0); s.stop(t0 + sec + .05); } catch (e) {} };
    const loops = [];
    const loop = (type, f, q, vol) => { if (opt.muted || !actx) return null; try { const s = actx.createBufferSource(), fl = actx.createBiquadFilter(), gg = actx.createGain(); s.buffer = nbuf(); s.loop = true; fl.type = type; fl.frequency.value = f; fl.Q.value = q; gg.gain.value = vol; s.connect(fl); fl.connect(gg); gg.connect(out()); s.start(); const L = { s, g: gg, fl }; loops.push(L); return L; } catch (e) { return null; } };
    const stopLoop = L => { if (!L) return; try { L.g.gain.setTargetAtTime(0, actx.currentTime, .04); L.s.stop(actx.currentTime + .2); } catch (e) {} const i = loops.indexOf(L); if (i >= 0) loops.splice(i, 1); };
    const SND_N = {};
    const SFX = {
      start: () => { [523, 659, 784, 1047].forEach((f, i) => tone(f, .08, 'square', .018, i * .07)); },                       // 1 시작
      power: () => { tone(1568, .06, 'square', .02); tone(2093, .05, 'square', .016, .07); },                               // 2 전원
      vent: () => { noise(.35, 'bandpass', 700, .02, 3); tone(140, .3, 'triangle', .012); },                                   // 3 송풍구 여닫힘
      cool: () => noise(.6, 'highpass', 2600, .012, .6),                                                                        // 4 냉방 바람
      heat: () => { noise(.6, 'lowpass', 420, .02, .8); tone(98, .4, 'triangle', .012); },                                     // 5 난방
      down: () => tone(880, .035, 'square', .014),                                                                              // 6 내리기
      up: () => tone(1175, .035, 'square', .014),                                                                               // 7 올리기
      enter: () => { tone(784, .06, 'triangle', .03); tone(1047, .09, 'triangle', .03, .06); },                                // 8 적정 진입
      leave: () => { tone(659, .06, 'triangle', .026); tone(494, .1, 'triangle', .026, .06); },                                // 9 적정 이탈
      hold: n => tone(660 + n * 70, .05, 'triangle', .02),                                                                     // 10 유지 진행(1초마다)
      lowWarn: () => { tone(220, .12, 'square', .022); tone(196, .14, 'square', .022, .13); },                               // 11 저온 경고
      highWarn: () => { tone(440, .1, 'sawtooth', .016); tone(466, .12, 'sawtooth', .016, .11); },                           // 12 고온 경고
      timeWarn: () => tone(1320, .05, 'square', .022),                                                                          // 13 시간 경고(5초 이하 1초마다)
      brr: () => { for (let i = 0; i < 5; i++) noise(.05, 'bandpass', 900 + i * 60, .012, 4, i * .05); },                   // 14 추위 반응
      phew: () => { noise(.4, 'bandpass', 1400, .016, 1.4); tone(520, .2, 'sine', .01); },                                   // 15 더위 반응
      win: () => { [784, 988, 1175, 1568, 1976].forEach((f, i) => tone(f, .12, 'triangle', .03, i * .08)); },               // 16 성공
      fail: () => { tone(330, .18, 'sawtooth', .022); tone(247, .22, 'sawtooth', .022, .18); tone(165, .3, 'sawtooth', .02, .4); }, // 17 실패
      done: () => { tone(1568, .05, 'square', .016); tone(1568, .05, 'square', .016, .1); }                                    // 18 완료(에어컨 멈춤)
    };
    const play = (k, ...a) => { SND_N[k] = (SND_N[k] || 0) + 1; SFX[k](...a); };
    const amb = [loop('lowpass', 230, .6, .009)];                                                                               // 공조음
    if (MAP.id === 'A') amb.push(loop('bandpass', 720, 1.6, .0035));                                                           // 선풍기
    if (MAP.id === 'D') amb.push(loop('bandpass', 1500, .9, .006));                                                            // 서버 팬
    if (MAP.id === 'B' || MAP.id === 'E') amb.push(loop('lowpass', 380, .5, .004));                                           // 도시 소음
    let hum = null; if (MAP.id === 'D' && !opt.muted && actx) try { const o2 = actx.createOscillator(), g2 = actx.createGain(); o2.frequency.value = 120; g2.gain.value = .004; o2.connect(g2); g2.connect(out()); o2.start(); hum = { o2 }; } catch (e) {}
    c.cleanup(() => { [...loops].forEach(stopLoop); if (hum) try { hum.o2.stop(); } catch (e) {} });

    /* ---------- 입력: ←/A 내리기 · →/D 올리기 · 화면 왼쪽/오른쪽 누르고 있기(둘 다면 중립) ---------- */
    const key = { L: false, R: false }, ptr = new Map();
    const release = () => { key.L = key.R = false; ptr.clear(); };
    c.on(window, 'keydown', e => { const k = e.code === 'ArrowLeft' || e.code === 'KeyA' ? 'L' : e.code === 'ArrowRight' || e.code === 'KeyD' ? 'R' : null; if (!k) return; e.preventDefault(); key[k] = true; });
    c.on(window, 'keyup', e => { const k = e.code === 'ArrowLeft' || e.code === 'KeyA' ? 'L' : e.code === 'ArrowRight' || e.code === 'KeyD' ? 'R' : null; if (k) key[k] = false; });
    c.on(window, 'blur', release);
    c.on(document, 'visibilitychange', () => { if (document.hidden) release(); });
    const side = e => { const r = cv.getBoundingClientRect(); return (e.clientX - r.left) / r.width < .5 ? -1 : 1; };
    c.on(cv, 'pointerdown', e => { e.preventDefault(); ptr.set(e.pointerId, side(e)); try { cv.setPointerCapture(e.pointerId); } catch (er) {} });
    c.on(cv, 'pointermove', e => { if (ptr.has(e.pointerId)) ptr.set(e.pointerId, side(e)); });
    const up = e => ptr.delete(e.pointerId);
    c.on(window, 'pointerup', up); c.on(window, 'pointercancel', up); c.on(cv, 'lostpointercapture', up);
    const input = () => { let d = key.L, u = key.R; for (const v of ptr.values()) { if (v < 0) d = true; else u = true; } return (u ? 1 : 0) - (d ? 1 : 0); };

    /* ---------- 상태 ---------- */
    let t = 0, phase = 'play', ended = false, result = null, endT = 0, prevE = c.elapsed(), rateS = 0, open = 0, acSt = 'IDLE', acPrev = 'IDLE', vane = 0, warnIn = 0, lastU = 0, pressT = 0, holdTick = 0, wasIn = SIM.inZone, pushedHint = false, timeHint = false, lastSec = 99, flash = 0, fbSeen = new Set(), acSeen = new Set(), animSeen = new Set(), envSeen = new Set();
    let toast = null; const say = (s, col, life, big) => { toast = { s, col, t: 0, life: life || 1.4, big: !!big }; fbSeen.add(s); };
    const emit = { cold: 0, heat: 0, spark: 0 };
    /* 직원 3명: 반응 상태는 실제 온도 단계(AC_DATA.band) — 사람마다 0.18~0.6초 늦게 따라감 */
    const SX = [86, 189, 292], SY = 170;
    const crew = staff.map((ci, i) => ({ ci, i, kit: kits[i], x: SX[i], band: D.band(P.start), shown: D.band(P.start), pend: -1, pendAt: 0, tr: null, trEnd: 0, cyc: rnd() * 6, blinkAt: 1 + i * .9 + rnd(), blink: 0, turnAt: 4 + i * 2 + rnd() * 3, turn: 0, turnDir: i === 0 ? 'R' : i === 2 ? 'L' : (rnd() < .5 ? 'L' : 'R'), delay: .18 + i * .12 + rnd() * .2, ph: rnd() * 10, speakAt: 1.2 + i * 1.4 + rnd(), puff: 0, sweat: 0 }));
    const bubbles = []; let lastBubble = -9; const recent = {};
    const pickLine = cat => { const L = AC_LINES[cat], used = recent[cat] || (recent[cat] = []); const pool = L.filter(s => !used.includes(s)); const s = (pool.length ? pool : L)[Math.floor(rnd() * (pool.length ? pool.length : L.length))]; used.push(s); if (used.length > Math.min(5, L.length - 2)) used.shift(); return s; };
    const BCOL = { vcold: PAL_C('#4588D7'), cold: PAL_C('#4588D7'), hot: PAL_C('#CC5539'), vhot: PAL_C('#CC5539'), ok: PAL_C('#337A43'), win: PAL_C('#b07a22'), fail: PAL_C('#7a2f2f') };
    function PAL_C(c) { return c; }
    const speak = (cr, cat, force) => {
      if (bubbles.some(b => b.cr === cr)) return false;
      if (!force && (bubbles.length >= 2 || t - lastBubble < .85)) return false;
      if (bubbles.length >= 2) bubbles.shift();
      const s = pickLine(cat); bubbles.push({ cr, s, cat, t: 0, life: 2.3 }); lastBubble = t; cr.speakAt = t + 3.4 + rnd() * 2.4; return true;
    };
    const catOf = b => ['vcold', 'cold', 'ok', 'hot', 'vhot'][b];
    const setTr = (cr, name, dur) => { cr.tr = name; cr.trEnd = t + dur; };

    /* ---------- 끝내기(콜백 한 번) ---------- */
    const finishWin = () => {
      if (ended) return; ended = true; phase = 'win'; result = 'win'; endT = t; c.pause(true); play('win'); say('완벽한 실내 온도!', '#FFD582', 9, true);
      for (let i = 0; i < 26; i++) PT.add({ k: 'star', x: 213 + (rnd() - .5) * 120, y: 70 + rnd() * 40, vx: (rnd() - .5) * 90, vy: -rnd() * 60 - 10, g: 70, life: 1 + rnd() * .6, c: rnd() < .5 ? '#FFD582' : '#B1ED73' });
      PT.add({ k: 'check', x: 206, y: 112, life: 1.6 });
      crew.forEach((cr, i) => { cr.tr = null; c.after(150 + i * 380, () => speak(cr, 'win', true)); });
      flash = .5; c.after(400, () => play('done'));
      c.after(1250, () => c.win());
    };
    const finishFail = (why) => {
      if (ended) return; ended = true; phase = 'fail'; result = why; endT = t; c.pause(true); play('fail'); say('온도 조절 실패!', '#ff6a5a', 9, true);
      for (let i = 0; i < 6; i++) PT.add({ k: 'warn', x: 120 + i * 36 + rnd() * 8, y: 100 + rnd() * 20, vy: -8, life: 1.2 });
      crew.forEach((cr, i) => { cr.tr = null; if (i < 2) c.after(200 + i * 420, () => speak(cr, 'fail', true)); });
      c.after(450, () => play('done'));
      c.after(1150, () => c.fail(D.FAIL_TEXT[why] + (why === 'time' ? `\n초록 구간에 ${P.hold.toFixed(1)}초 연속으로 머물러야 합니다.` : '')));
    };

    /* ---------- 테스트 연결(검수용) ---------- */
    if (TT && window.__toegun) {
      const api = window.__toegun.aircon = {
        info: () => ({ map: MAP.id, mapName: MAP.name, env: MAP.env, staff: staff.map(i => D.STAFF[i]), staffIdx: staff, hold: P.hold, w: P.w, why: P.why, diff, start: P.start, T: +SIM.T.toFixed(3), held: +SIM.held.toFixed(3), best: +SIM.best.toFixed(3), inZone: SIM.inZone, real: +SIM.real.toFixed(3), elapsed: c.elapsed(), limit: c.limit, speed: c.speed, slow: D.SLOW, phase, result, ended, ac: acSt, acSeen: [...acSeen], anims: [...animSeen], env: [...envSeen], fb: [...fbSeen], snd: Object.assign({}, SND_N), shown: crew.map(cr => cr.shown), bubbles: bubbles.map(b => b.s), parts: PT.P.length, used: [...A.USED], kitPaints: kits.map(k => k.paints()), input: input(), relax: c.relax, cmd: (document.getElementById('cmd') || {}).textContent }),
        setT: v => { SIM.T = v; },
        sheet: () => { const P2 = ['hang', 'cross', 'hug', 'rub', 'fanHand', 'paperFan', 'wipe', 'tie', 'thumbs', 'clap', 'up', 'hips', 'surprise', 'chest', 'slump'], E2 = [['normal', ''], ['blink', ''], ['smile', ''], ['open', ''], ['sad', ''], ['surprised', ''], ['sad', 'cold'], ['open', 'hot'], ['sad', 'gloom']];
          const k2 = document.createElement('canvas'); k2.width = (P2.length + E2.length + 2) * 50; k2.height = kits.length * 74; const q2 = k2.getContext('2d'); q2.fillStyle = '#EAD5AC'; q2.fillRect(0, 0, k2.width, k2.height);
          kits.forEach((k, r) => { let x = 0; for (const e of E2) { q2.drawImage(k.body(e[0], e[1]), x, r * 74); x += 50; } for (const p of P2) { q2.drawImage(k.body('normal', ''), x, r * 74); q2.drawImage(k.arms(p, 1), x, r * 74); x += 50; } q2.drawImage(k.side('L'), x, r * 74); q2.drawImage(k.side('R'), x + 50, r * 74); });
          return k2.toDataURL(); },
        plan: () => P
      };
      c.cleanup(() => { if (window.__toegun && window.__toegun.aircon === api) delete window.__toegun.aircon; });
    }
    play('start');

    /* ---------- 직원 그리기 ---------- */
    function crewAnim(cr) {
      /* 반환: { arms, k, expr, tint, dx, dy, up, names[] } */
      const tt = t + cr.ph, o = { arms: 'hang', k: 0, expr: 'normal', tint: '', dx: 0, dy: 0, up: Math.floor(tt * 1.3) % 2 ? -1 : 0, names: ['대기', '호흡'] };
      if (phase === 'win') {
        const m = Math.floor((t - endT + cr.i * .4) / 1.1) % 3;
        if (m === 0) { o.arms = 'up'; o.k = Math.floor(tt * 6); o.dy = -[0, 2, 4, 6, 7, 6, 4, 2, 0, 0, 0, 0][Math.floor((t - endT) * 12 + cr.i * 3) % 12]; o.names = ['점프']; }
        else if (m === 1) { o.arms = 'clap'; o.k = Math.floor(tt * 8); o.names = ['박수']; }
        else { o.arms = 'thumbs'; o.names = ['엄지']; }
        o.expr = 'smile'; o.up = 0; return o;
      }
      if (phase === 'fail') { o.arms = 'slump'; o.expr = 'sad'; o.tint = 'gloom'; o.dy = 2; o.up = 0; o.names = ['좌절']; return o; }
      if (cr.tr && t < cr.trEnd) {
        if (cr.tr === '불만') { o.arms = 'hips'; o.expr = 'sad'; o.dx = [0, -1, 0, 1][Math.floor(tt * 10) % 4]; o.names = ['불만']; }
        else if (cr.tr === '놀람') { o.arms = 'surprise'; o.expr = 'surprised'; o.dy = -1; o.names = ['놀람']; }
        else if (cr.tr === '안도') { o.arms = 'chest'; o.expr = 'smile'; o.names = ['안도']; }
        else if (cr.tr === '엄지') { o.arms = 'thumbs'; o.expr = 'smile'; o.names = ['엄지']; }
        else if (cr.tr === '고개 돌리기') { o.side = cr.turnDir; o.names = ['고개 돌리기']; }
        return o;
      }
      const b = cr.shown, cyc = Math.floor((tt + cr.cyc) / (b === 2 ? 4 : 2.6)) % 3;
      if (b === 0) { o.arms = 'hug'; o.expr = 'sad'; o.tint = 'cold'; o.dx = [0, 1, 0, -1][Math.floor(tt * 20) % 4]; o.up = 0; o.names = ['몸 감싸기', '강한 떨림']; }
      else if (b === 1) { if (cyc === 1) { o.arms = 'rub'; o.k = Math.floor(tt * 7); o.names = ['손 비비기', '가벼운 떨림']; } else { o.arms = 'cross'; o.names = ['팔짱', '가벼운 떨림']; } o.dx = Math.floor(tt * 8) % 2; o.up = 0; }
      else if (b === 2) { o.expr = cyc === 1 ? 'smile' : 'normal'; o.names = cyc === 1 ? ['미소', '호흡'] : ['대기', '호흡']; }
      else if (b === 3) { if ((cyc + cr.i) % 2) { o.arms = 'paperFan'; o.names = ['종이 부채', '가벼운 땀']; } else { o.arms = 'fanHand'; o.names = ['부채질', '가벼운 땀']; } o.k = Math.floor(tt * 9); o.expr = 'open'; }
      else { if (cyc === 0) { o.arms = 'wipe'; o.k = Math.floor(tt * 6); o.names = ['땀 닦기', '많은 땀']; } else if (cyc === 1) { o.arms = 'tie'; o.k = Math.floor(tt * 5); o.names = ['넥타이 풀기', '많은 땀']; } else { o.arms = 'paperFan'; o.k = Math.floor(tt * 12); o.names = ['종이 부채', '많은 땀']; } o.expr = 'open'; o.tint = 'hot'; }
      if (t < cr.blink) { o.expr = 'blink'; o.names = o.names.concat('깜빡임'); }
      return o;
    }
    function drawCrew(cr) {
      const k = cr.kit, X = cr.x, o = crewAnim(cr);
      o.names.forEach(n => animSeen.add(n)); if (cr.puff > 0) animSeen.add('입김');
      R(g, X + 10, SY + 70, 28, 2, 'rgba(36,26,23,.3)'); R(g, X + 14, SY + 72, 20, 1, 'rgba(36,26,23,.16)');
      if (!k) return;
      const x = X + o.dx, y = SY + o.dy;
      if (o.side) { g.drawImage(k.side(o.side), x, y); return; }
      const body = k.body(o.expr, o.tint), arms = k.arms(o.arms, o.k), u = o.up;
      g.drawImage(body, 0, 0, 48, 44, x, y + u, 48, 44); g.drawImage(body, 0, 44, 48, 28, x, y + 44, 48, 28);
      g.drawImage(arms, x, y + u);
    }

    /* ---------- HUD ---------- */
    function hud() {
      /* 왼쪽 위: 유지 x.x / y.y초 + 10칸 */
      const f = Math.min(1, SIM.held / P.hold);
      A.box(g, 4, 4, 138, 30, '#3a2c26'); R(g, 6, 6, 134, 26, '#241c19'); R(g, 6, 6, 134, 1, '#4a3a32');
      txt('유지', 11, 13, 7.5, '#E5AC55'); txt(`${SIM.held.toFixed(1)} / ${P.hold.toFixed(1)}초`, 135, 13, 8.5, f >= 1 ? '#B1ED73' : '#FFF0BE', 'right');
      for (let i = 0; i < 10; i++) { const on = f * 10 > i + .001, c = f >= 1 ? (Math.floor(t * 8) % 2 ? '#FFF0BE' : '#FFD582') : !on ? '#3a302b' : f < .5 ? '#337A43' : f < .8 ? '#62C65A' : '#E5AC55'; R(g, 10 + i * 13, 21, 11, 7, '#120e0c'); R(g, 11 + i * 13, 22, 9, 5, c); if (on) R(g, 11 + i * 13, 22, 9, 1, '#ffffff33'); }
      /* 오른쪽 위: 남은 시간 + 사무실 이름 */
      const rem = Math.max(0, BASIC ? LIM - c.elapsed() : c.limit - c.elapsed()) / 1000;
      const tc = ended ? '#FFF0BE' : rem <= 5 ? (Math.floor(t * 4) % 2 ? '#ff5a4a' : '#ff8a7a') : rem <= 10 ? (rem <= 7.5 ? '#FF8A4D' : '#FFD582') : '#FFF0BE';
      A.box(g, 284, 4, 138, 30, '#3a2c26'); R(g, 286, 6, 134, 26, '#241c19'); R(g, 286, 6, 134, 1, '#4a3a32');
      txt('남은 시간', 291, 13, 7.5, '#E5AC55'); txt(`${rem.toFixed(1)}초`, 415, 13.5, 10, tc, 'right');
      txt(MAP.name, 291, 25.5, 6.8, '#c8b89a'); txt(['난이도 하', '난이도 중', '난이도 상'][c.relax ? 0 : diff] + (c.relax ? ' · 완화' : ''), 415, 25.5, 6.2, '#8a7a6a', 'right');
      /* 아래: 18 — 게이지 — 30 + 버튼 */
      const GX = 112, GW = 202, GY = 252, GH = 13, tx = v => GX + (v - D.LO) / (D.HI - D.LO) * GW;
      A.box(g, GX - 24, GY - 6, GW + 48, GH + 12, '#3a2c26'); R(g, GX - 22, GY - 4, GW + 44, GH + 8, '#241c19');
      for (let i = 0; i < GW; i++) { const v = D.LO + i / GW * (D.HI - D.LO); let c2; if (v < D.Z0) { const k2 = (v - D.LO) / (D.Z0 - D.LO); c2 = k2 < .35 ? '#2f5f9f' : k2 < .7 ? '#4588D7' : '#7BC7EF'; } else if (v <= D.Z1) c2 = '#62C65A'; else { const k2 = (v - D.Z1) / (D.HI - D.Z1); c2 = k2 < .3 ? '#FFBD79' : k2 < .65 ? '#FF8A4D' : '#CC5539'; } R(g, GX + i, GY, 1, GH, c2); }
      R(g, tx(D.Z0), GY - 2, 1, GH + 4, '#B1ED73'); R(g, tx(D.Z1), GY - 2, 1, GH + 4, '#B1ED73'); R(g, tx(D.Z0) + 1, GY, tx(D.Z1) - tx(D.Z0) - 1, 2, '#B1ED73');
      for (let v = 19; v < 30; v++) R(g, tx(v), GY + GH - 3, 1, 3, 'rgba(20,16,14,.55)');
      R(g, GX, GY, 2, GH, '#C1EFFF'); R(g, GX + GW - 2, GY, 2, GH, '#ffd0a0');
      const mx = Math.round(tx(SIM.T)); R(g, mx - 2, GY - 4, 5, 2, '#fff'); R(g, mx - 1, GY - 2, 3, 1, '#fff'); R(g, mx - 1, GY - 1, 2, GH + 2, '#ffffff'); R(g, mx + 1, GY - 1, 1, GH + 2, '#c8c0b0');
      txt('18', GX - 12, GY + 6.5, 8, '#7BC7EF', 'center'); txt('30', GX + GW + 12, GY + 6.5, 8, '#FF8A4D', 'center');
      const u = input();
      btn(6, 246, 76, 24, '← 온도 내리기', '#2f5f9f', u < 0);
      btn(344, 246, 76, 24, '온도 올리기 →', '#a8442a', u > 0);
    }
    function btn(x, y, w, hh, s, c, on) { A.box(g, x, y + (on ? 1 : 0), w, hh - (on ? 1 : 0), on ? A.sh(c, 1.25) : c); if (!on) R(g, x + 1, y + hh - 1, w - 2, 1, '#120e0c'); txt(s, x + w / 2, y + hh / 2 + (on ? 1 : 0), 7.4, '#FFF0BE', 'center', '#241a17'); }

    /* ---------- 매 프레임 ---------- */
    c.frame(dt => {
      const sp = c.speed || 1, dtr = dt / sp; t += dtr;
      const u = ended ? 0 : input();
      /* 시뮬레이션(0.9배속 · 고정 하위 단계) + 35초 판정(실제 시간 순서대로) */
      if (!ended) {
        const e0 = prevE, e1 = c.elapsed(); prevE = e1;
        const res = SIM.step(dt, u);
        if (res) {
          const at = e0 + res.at * 1000;
          if (BASIC && at > LIM) finishFail('time'); else if (res.k === 'win') finishWin(); else finishFail(res.k);
        } else if (BASIC && e1 >= LIM) finishFail('time');
      }
      /* 버튼 소리 */
      if (!ended) { if (u !== lastU && u) { play(u < 0 ? 'down' : 'up'); pressT = 0; } else if (u) { pressT += dtr; if (pressT > .3) { pressT = 0; play(u < 0 ? 'down' : 'up'); } } lastU = u; }
      /* 적정 진입 · 이탈 · 유지 */
      if (!ended) {
        if (SIM.inZone && !wasIn) { play('enter'); say('쾌적합니다!', '#B1ED73'); holdTick = 0; pushedHint = false; }
        if (!SIM.inZone && wasIn) { play('leave'); if (SIM.best > 1) say('온도를 다시 맞춰주세요!', '#FFBD79'); else say(SIM.T < D.Z0 ? '추워요!' : '더워요!', SIM.T < D.Z0 ? '#7BC7EF' : '#FF8A4D'); }
        wasIn = SIM.inZone;
        if (SIM.inZone) { const n = Math.floor(SIM.held); if (n > holdTick) { holdTick = n; play('hold', n); } if (!pushedHint && SIM.held / P.hold >= .7) { pushedHint = true; say('조금만 더 유지하세요!', '#FFD582'); } }
        const rem = BASIC ? (LIM - c.elapsed()) / 1000 : (c.limit - c.elapsed()) / 1000, sec = Math.ceil(rem);
        if (rem <= 10 && !timeHint) { timeHint = true; say('시간이 얼마 남지 않았어요!', '#FFD582'); }
        if (rem <= 5 && sec < lastSec && sec > 0) play('timeWarn'); lastSec = sec;
        const w = SIM.T < 19.6 ? -1 : SIM.T > 28.4 ? 1 : (warnIn < 0 && SIM.T < 20.1) ? -1 : (warnIn > 0 && SIM.T > 27.9) ? 1 : 0;   /* 경고는 들어갈 때 19.6/28.4, 나올 때 20.1/27.9(깜박임 반복 방지) */
        if (w && w !== warnIn && gate('warn' + w, 1600)) { play(w < 0 ? 'lowWarn' : 'highWarn'); crew.forEach(cr => setTr(cr, '놀람', .6)); }
        warnIn = w;
      }
      /* 에어컨 상태 */
      rateS += (SIM.rate - rateS) * Math.min(1, dtr * 3.5);
      acPrev = acSt;
      acSt = phase === 'win' ? 'SUCCESS' : phase === 'fail' ? 'STOP' : t < .35 ? 'IDLE' : t < 1.05 ? 'START' : warnIn ? 'WARNING' : rateS < -2.6 ? 'STRONG_COOLING' : rateS < -.6 ? 'COOLING' : rateS > 2.6 ? 'STRONG_HEATING' : rateS > .6 ? 'HEATING' : 'STABLE';
      acSeen.add(acSt);
      if (acSt !== acPrev) { if (acSt === 'START') { play('power'); play('vent'); } else if (acSt === 'STOP') play('vent'); else if (acSt.indexOf('COOL') >= 0 && acPrev.indexOf('COOL') < 0 && gate('cool', 900)) play('cool'); else if (acSt.indexOf('HEAT') >= 0 && acPrev.indexOf('HEAT') < 0 && gate('heat', 900)) play('heat'); }
      open += ((acSt === 'IDLE' || acSt === 'STOP' ? 0 : 1) - open) * Math.min(1, dtr * 4);
      vane += dtr * (acSt.indexOf('STRONG') === 0 ? 4 : 1.6);
      /* 입자 */
      const AX = 149, AY = 28;
      if (open > .5 && phase === 'play') {
        const cool = acSt.indexOf('COOL') >= 0, heat = acSt.indexOf('HEAT') >= 0, strong = acSt.indexOf('STRONG') === 0;
        if (cool) { emit.cold += dtr * (strong ? 46 : 22); while (emit.cold > 1) { emit.cold--; const r2 = rnd(); PT.add(r2 < .12 ? { k: 'flake', x: AX + 10 + rnd() * 108, y: AY + 46, vx: (rnd() - .5) * 10, vy: 22 + rnd() * 18, life: 2.2 } : r2 < .3 ? { k: 'cline', x: AX + 10 + rnd() * 108, y: AY + 46, vy: 60 + rnd() * 30, life: 1.1 } : { k: 'cold', x: AX + 8 + rnd() * 112, y: AY + 46, vx: (rnd() - .5) * 14, vy: 30 + rnd() * 30, life: 1.4 + rnd() * .8, s: rnd() < .3 ? 2 : 1 }); } }
        else if (heat) { emit.heat += dtr * (strong ? 40 : 18); while (emit.heat > 1) { emit.heat--; PT.add(rnd() < .25 && strong ? { k: 'ember', x: AX + 10 + rnd() * 108, y: AY + 46, vx: (rnd() - .5) * 20, vy: 16 + rnd() * 18, life: 1.2 } : { k: 'heat', x: AX + 8 + rnd() * 112, y: AY + 46, vx: (rnd() - .5) * 8, vy: 22 + rnd() * 20, life: 1.6, ph: rnd() * 6 }); } }
        else if (SIM.inZone) { emit.spark += dtr * 5; while (emit.spark > 1) { emit.spark--; PT.add({ k: 'spark', x: AX + 10 + rnd() * 108, y: AY + 50 + rnd() * 20, vy: 8, life: .9 }); } }
        if (SIM.T > D.Z1 && rnd() < dtr * (SIM.T > 27.5 ? 14 : 6)) PT.add({ k: 'heat', x: 20 + rnd() * 386, y: 236, vy: -18 - rnd() * 14, life: 2, ph: rnd() * 6 });
        if (SIM.T < D.Z0 && rnd() < dtr * (SIM.T < 20.5 ? 10 : 4)) PT.add({ k: 'flake', x: rnd() * W, y: 40 + rnd() * 30, vx: (rnd() - .5) * 8, vy: 12, life: 3.4 });
        if (SIM.inZone && rnd() < dtr * 3) { const cr = crew[Math.floor(rnd() * 3)]; PT.add({ k: 'spark', x: cr.x + 8 + rnd() * 32, y: SY + 4 + rnd() * 30, vy: -6, life: .8 }); }
      }
      /* 직원 반응 갱신 */
      for (const cr of crew) {
        if (phase !== 'play') continue;
        const b = D.band(SIM.T); if (b !== cr.band) { cr.band = b; cr.pend = b; cr.pendAt = t + cr.delay; }
        if (cr.pend >= 0 && t >= cr.pendAt) {
          const prev = cr.shown; cr.shown = cr.pend; cr.pend = -1;
          if (cr.shown !== 2 && prev === 2) setTr(cr, '불만', .8); else if (cr.shown === 2 && prev !== 2) setTr(cr, '안도', 1);
          if (rnd() < .75 && speak(cr, catOf(cr.shown))) { if (cr.shown <= 1 && gate('brr', 1200)) play('brr'); if (cr.shown >= 3 && gate('phew', 1200)) play('phew'); }
        }
        if (t >= cr.speakAt && !(cr.shown === 2 && rnd() < .5)) { if (speak(cr, catOf(cr.shown))) { if (cr.shown <= 1 && gate('brr', 1500)) play('brr'); if (cr.shown >= 3 && gate('phew', 1500)) play('phew'); } else cr.speakAt = t + .6; }
        else if (t >= cr.speakAt) cr.speakAt = t + 2 + rnd() * 2;
        if (t >= cr.blinkAt) { cr.blink = t + .12; cr.blinkAt = t + 2.4 + rnd() * 2.6; }
        if (cr.shown === 2 && !cr.tr && t >= cr.turnAt) { if (rnd() < .5) setTr(cr, '고개 돌리기', .7); else setTr(cr, '엄지', .9); cr.turnAt = t + 5 + rnd() * 5; }
        if (cr.tr && t >= cr.trEnd) cr.tr = null;
        if (cr.shown <= 1) { cr.puff -= dtr; if (cr.puff <= 0) { cr.puff = cr.shown === 0 ? .9 + rnd() * .6 : 2.2 + rnd() * 1.6; PT.add({ k: 'breath', x: cr.x + 23 + (rnd() - .5) * 2, y: SY + 28, vx: (rnd() - .5) * 6, vy: -7, life: 1 }); } }
        if (cr.shown >= 3) { cr.sweat -= dtr; if (cr.sweat <= 0) { cr.sweat = cr.shown === 4 ? .22 + rnd() * .2 : .8 + rnd() * .7; PT.add({ k: 'sweat', x: cr.x + (rnd() < .5 ? 11 : 36), y: SY + 12 + rnd() * 6, vy: 6, g: 40, life: .8 }); } }
      }
      PT.step(dtr);
      if (toast) { toast.t += dtr; if (toast.t > toast.life) toast = null; }
      for (let i = bubbles.length - 1; i >= 0; i--) { bubbles[i].t += dtr; if (bubbles[i].t > bubbles[i].life) bubbles.splice(i, 1); }
      flash = Math.max(0, flash - dtr);
      for (let i = 0; i < 2; i++) for (const k of kits) if (k.pre()) break;

      /* ---------- 그리기 ---------- */
      g.imageSmoothingEnabled = false;
      if (RM) g.drawImage(RM.cv, 0, 0);
      const ws = { wind: open * (acSt.indexOf('STRONG') === 0 ? 1 : .5) };
      if (RM) { for (const a of RM.anims) { a.fn(g, t, ws); envSeen.add(a.name); } for (const s of RM.texts) txt(s.s, s.x, s.y, s.sz, s.c, 'center'); }
      envSeen.add('송풍구 개폐'); if (open > .5) envSeen.add('공기 흐름');
      F.drawAC(g, AX, AY, { st: acSt, open, t, T: SIM.T, vane });
      /* 공기 흐름(바람 선) */
      if (open > .5 && phase === 'play') { const cool = rateS < 0, a = Math.min(.5, .12 + Math.abs(rateS) * .08); for (let i = 0; i < 6; i++) { const x0 = AX + 14 + i * 20, k2 = (t * 1.4 + i * .17) % 1; for (let j = 0; j < 4; j++) px(g, x0 + Math.round(Math.sin((k2 + j * .08) * 8 + i) * 2), AY + 50 + Math.floor((k2 * 40 + j * 3)), cool ? `rgba(193,239,255,${a})` : `rgba(255,189,121,${a})`); } }
      /* 열기 왜곡(도트 줄) */
      if (SIM.T > D.Z1 + .6 && phase === 'play') { const a = Math.min(.12, (SIM.T - D.Z1) * .02); for (let y = 120; y < 236; y += 5) R(g, Math.round(Math.sin(t * 5 + y * .3) * 2), y, W, 1, `rgba(255,138,77,${a})`); envSeen.add('열기 왜곡'); }
      PT.draw(g);
      crew.forEach(drawCrew);
      /* 온도별 실내 색온도 */
      const cool = SIM.T < D.Z0 ? Math.min(.16, (D.Z0 - SIM.T) * .03) : 0, warm = SIM.T > D.Z1 ? Math.min(.16, (SIM.T - D.Z1) * .03) : 0;
      if (cool) R(g, 0, 0, W, 244, `rgba(69,136,215,${cool})`); if (warm) R(g, 0, 0, W, 244, `rgba(255,138,77,${warm})`); envSeen.add('온도별 실내 색온도');
      if (phase === 'win') { const k2 = .1 + .08 * Math.sin(t * 6); R(g, 0, 0, W, 244, `rgba(255,240,190,${k2})`); envSeen.add('성공 조명 강조'); }
      if (flash > 0) R(g, 0, 0, W, H, `rgba(255,250,230,${flash * .5})`);
      /* 말풍선 */
      for (const b of bubbles) { g.font = `bold 7.2px ${FNT}`; const w2 = Math.ceil(g.measureText(b.s).width) + 10, bx = Math.max(3, Math.min(W - w2 - 3, b.cr.x + 24 - w2 / 2)), by = SY - 20 + (b.t < .12 ? Math.round((1 - b.t / .12) * 3) : 0); F.bubble(g, bx, by, w2, 15, b.cr.x + 24, BCOL[b.cat]); txt(b.s, bx + w2 / 2, by + 7.8, 7.2, BCOL[b.cat] === '#337A43' ? '#2a6a38' : BCOL[b.cat], 'center'); }
      /* 가운데 안내 */
      if (toast) { const a = Math.min(1, (toast.life - toast.t) / .25, toast.t / .08); g.globalAlpha = Math.max(0, a); txt(toast.s, 213, toast.big ? 116 : 104, toast.big ? 15 : 10.5, toast.col, 'center', '#241a17'); g.globalAlpha = 1; }
      hud();
    });
  } });
