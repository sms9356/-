/* ==== 지력상사 차량 퇴근(kick) v6.2 리마스터 ==== */
let KK_BAG = [], KK_LAST = -1;
const KK_ARRIVE = ['무사히 퇴근했다!', '드디어 집에 도착!', '오늘도 칼퇴근 성공!', '퇴근길 탈출 성공!'];
add({ id: 'kick', name: '지력상사 차량 퇴근', cmd: '차선을 바꿔 가며 퇴근길을 빠져나가라!', hint: '← → 로 차선 변경 · 화면 좌우 클릭 가능 · 부딪히면 실패!', boss: '회사 차 키 줄 테니까, 막히기 전에 빠져나가 보게.', time: 13, need: 10, lv: 2, icon: '🚗',
  setup(root, c) {
    /* v6.2: 직원이 도로를 걷던 방식 → 지력상사 차량을 직접 운전. 4차선 탑뷰 수직 스크롤 · 맵 10종(셔플 백) · 일반 차량 20 · 장애물 15 · 교통 패턴 12.
       목표 주행 시간(기본 10초 · 완화 8초)과 진행 속도 곡선 (86 + 5t)은 기존 그대로(화면 비율만 맞춤) — '집까지'가 성공 조건, 남은 시간은 공통 시계.
       코스는 시작할 때 한 번에 만들고(KK_DATA.course), 시간×차선 그래프와 0.3초 늦게 보는 봇으로 끝까지 갈 수 있는지 검사한 것만 씀. */
    if (!document.getElementById('kkw-css')) document.head.append(h('style', { id: 'kkw-css' }, KICK_CSS));
    const D = KK_DATA, A = KK_ART, TT = window.__kickTest || null, W = 426, H = 274, VIEW = 244, HY = D.HY;
    const FNT = "'Galmuri Display','Galmuri11','Malgun Gothic',sans-serif";
    root.classList.add('kkw-root');
    const cv = h('canvas', { class: 'kkw-cv', width: W * 4, height: H * 4 }); root.append(cv);
    const g = cv.getContext('2d'); g.setTransform(4, 0, 0, 4, 0, 0); g.imageSmoothingEnabled = false;
    const R = A.R, px = A.px;
    const txt = (s, x, y, sz, col, al, stroke) => { g.font = `bold ${sz}px ${FNT}`; g.textAlign = al || 'left'; g.textBaseline = 'middle'; if (stroke) { g.lineWidth = sz * .3; g.strokeStyle = stroke; g.lineJoin = 'round'; g.strokeText(s, x, y); } g.fillStyle = col; g.fillText(s, x, y); };

    /* ---------- 판 설정 ---------- */
    const rnd = Math.random, relax = !!c.relax;
    const mi = TT && TT.map != null ? TT.map : D.bagNext(KK_BAG, rnd, KK_LAST); KK_LAST = mi;
    const MAP = D.MAPS[mi], WX = MAP.wx, T = D.goalT(relax);
    const C = D.course({ r: TT && TT.seed ? D.rng(TT.seed) : rnd, map: mi, relax });
    const OBJ = TT && TT.empty ? [] : C.objs;
    const S_END = D.S(T, relax) + 360, DTOP = Math.ceil(S_END + HY + 40), LEN = DTOP + 70;
    const seedB = Math.floor(rnd() * 1e9);
    const SL = A.strip(MAP.id, 'L', LEN, seedB), SR = A.strip(MAP.id, 'R', LEN, seedB + 77), ROAD = A.roadTile(MAP.id);
    const RXR = D.RX1;   /* 오른쪽 길가 시작 x */
    const rowY = (row, S) => HY - DTOP + row + S;            /* 길가 그림의 행 → 화면 y */
    const FIN = D.S(T, relax);                                /* 도착선(세계 거리) — t = T에 주인공 앞머리에 닿음 */

    /* ---------- 소리(합성 20종 + 환경음 6 · 공통 음소거 · 끝나면 모두 정지) ---------- */
    const lastS = {}, gate = (n, ms) => { const t2 = performance.now(); if (lastS[n] && t2 - lastS[n] < ms) return false; lastS[n] = t2; return true; };
    const nbuf = (() => { let b = null; return () => { if (!actx) return null; if (b) return b; const n = actx.sampleRate * 2; b = actx.createBuffer(1, n, actx.sampleRate); const d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; return b; }; })();
    const noise = (sec, type, f, vol, q, when) => { if (opt.muted || !actx) return; try { const s = actx.createBufferSource(), fl = actx.createBiquadFilter(), gg = actx.createGain(), t0 = actx.currentTime + (when || 0); s.buffer = nbuf(); fl.type = type; fl.frequency.value = f; fl.Q.value = q || 1; gg.gain.setValueAtTime(vol, t0); gg.gain.exponentialRampToValueAtTime(.0001, t0 + sec); s.connect(fl); fl.connect(gg); gg.connect(out()); s.start(t0); s.stop(t0 + sec + .05); } catch (e) {} };
    const loops = [];
    const loop = (type, f, q, vol) => { if (opt.muted || !actx) return null; try { const s = actx.createBufferSource(), fl = actx.createBiquadFilter(), gg = actx.createGain(); s.buffer = nbuf(); s.loop = true; fl.type = type; fl.frequency.value = f; fl.Q.value = q; gg.gain.value = vol; s.connect(fl); fl.connect(gg); gg.connect(out()); s.start(); const L = { s, g: gg, fl }; loops.push(L); return L; } catch (e) { return null; } };
    const stopLoop = L => { if (!L) return; try { L.g.gain.setTargetAtTime(0, actx.currentTime, .05); L.s.stop(actx.currentTime + .25); } catch (e) {} const i = loops.indexOf(L); if (i >= 0) loops.splice(i, 1); };
    let eng = null;
    const engine = () => { if (opt.muted || !actx || eng) return; try { const o = actx.createOscillator(), o2 = actx.createOscillator(), fl = actx.createBiquadFilter(), gg = actx.createGain(); o.type = 'sawtooth'; o2.type = 'square'; o.frequency.value = 52; o2.frequency.value = 26; fl.type = 'lowpass'; fl.frequency.value = 260; gg.gain.value = 0; o.connect(fl); o2.connect(fl); fl.connect(gg); gg.connect(out()); o.start(); o2.start(); gg.gain.setTargetAtTime(.012, actx.currentTime, .15); eng = { o, o2, gg, fl }; } catch (e) {} };
    const engineSet = (f) => { if (!eng) return; try { eng.o.frequency.setTargetAtTime(f, actx.currentTime, .08); eng.o2.frequency.setTargetAtTime(f / 2, actx.currentTime, .08); eng.fl.frequency.setTargetAtTime(200 + f * 2, actx.currentTime, .1); } catch (e) {} };
    const engineStop = () => { if (!eng) return; try { eng.gg.gain.setTargetAtTime(0, actx.currentTime, .06); eng.o.stop(actx.currentTime + .3); eng.o2.stop(actx.currentTime + .3); } catch (e) {} eng = null; };
    const SND_N = {};
    const SFX = {
      start: () => { [523, 659, 784].forEach((f, i) => tone(f, .07, 'square', .018, i * .07)); },                                   // 1 시작
      ignite: () => { noise(.35, 'lowpass', 300, .03, .8); tone(70, .3, 'sawtooth', .014); tone(110, .2, 'sawtooth', .012, .18); }, // 2 시동
      engine: () => engine(),                                                                                                       // 3 엔진(계속)
      drive: () => {},                                                                                                              // 4 주행(도로 소음 계속 — 아래 환경음과 함께)
      laneL: () => { tone(620, .04, 'square', .016); tone(520, .05, 'square', .014, .04); },                                       // 5 왼쪽 차선 변경
      laneR: () => { tone(520, .04, 'square', .016); tone(620, .05, 'square', .014, .04); },                                       // 6 오른쪽 차선 변경
      blink: () => tone(1400, .02, 'square', .008),                                                                                 // 7 방향지시등 똑딱
      pass: () => noise(.32, 'bandpass', 900, .022, 1.2),                                                                            // 8 차량 통과
      truck: () => { noise(.5, 'lowpass', 260, .04, .9); tone(55, .4, 'sawtooth', .01); },                                         // 9 트럭 통과
      wet: () => {},                                                                                                                // 10 빗길 주행(계속)
      splash: () => { noise(.3, 'highpass', 1800, .03, .7); noise(.2, 'bandpass', 700, .02, 1, .05); },                           // 11 물보라
      site: () => { tone(880, .03, 'square', .01); tone(660, .03, 'square', .01, .12); noise(.08, 'bandpass', 2500, .012, 5, .2); }, // 12 공사장
      tunnel: () => {},                                                                                                             // 13 터널(계속)
      timeWarn: () => tone(1320, .05, 'square', .02),                                                                               // 14 시간 경고
      crashCar: () => { noise(.5, 'lowpass', 1200, .07, .6); tone(90, .3, 'square', .03); noise(.25, 'highpass', 4000, .03, 1, .08); }, // 15 차량 충돌
      crashCone: () => { tone(300, .06, 'square', .03); tone(200, .1, 'triangle', .03, .05); noise(.2, 'bandpass', 1200, .03, 1.5); }, // 16 콘 충돌
      crashBar: () => { noise(.3, 'bandpass', 2600, .05, 2); tone(1200, .08, 'square', .02); tone(900, .12, 'square', .02, .06); },   // 17 바리케이드 충돌
      stop: () => { noise(.45, 'bandpass', 3200, .03, 3); },                                                                         // 18 정지(끼익)
      arrive: () => { tone(988, .08, 'triangle', .03); tone(1319, .12, 'triangle', .03, .09); },                                    // 19 도착
      win: () => { [784, 988, 1175, 1568, 1976].forEach((f, i) => tone(f, .12, 'triangle', .03, .25 + i * .08)); },               // 20 성공
      fail: () => { tone(330, .18, 'sawtooth', .022, .25); tone(247, .22, 'sawtooth', .022, .43); }
    };
    const play = (k, ...a) => { SND_N[k] = (SND_N[k] || 0) + 1; SFX[k](...a); };
    const AMB = {};
    AMB.traffic = loop('lowpass', 320, .5, .008);                                                                                  // 교통 소음
    if (MAP.id === 'E' || MAP.id === 'F') AMB.wind = loop('bandpass', 600, .7, .004);                                            // 바람
    if (WX === 'RAIN') { AMB.rain = loop('highpass', 2400, .4, .012); SND_N.wet = 1; }                                            // 비 · 빗길
    if (MAP.id === 'E') AMB.river = loop('lowpass', 180, 1.2, .006);                                                               // 강변
    if (MAP.id === 'H') { AMB.tunnel = loop('bandpass', 140, 2, .012); SND_N.tunnel = 1; }                                        // 터널
    if (WX === 'SNOW') AMB.winter = loop('bandpass', 1300, 3, .004);                                                               // 겨울바람
    SND_N.drive = 1;
    c.cleanup(() => { [...loops].forEach(stopLoop); engineStop(); });

    /* ---------- 주행 상태 ---------- */
    const car = D.car(relax);              /* KK_DATA의 차(차선 보간 · 판정이 node 검사와 같음) */
    let phase = 'play', ended = false, result = null, endT = 0, rt = 0, S = 0, sNow = D.sp(0, relax), shake = 0, flash = 0, redT = 0;
    let blinkDir = '', blinkUntil = 0, lastBlinkOn = false, lastPressT = -9, crashBody = 'ok', crashBy = null, arriveS = 0, arriveV = 0, arriveMsg = '';
    let btnL = 0, btnR = 0, toast = null, lastSec = 99, splashGate = 0, cbN = 0;
    const heroSeen = new Set(), animSeen = new Set(), envSeen = new Set(), vehSeen = new Set(), obsSeen = new Set(), fbSeen = new Set(), passed = new Set();
    const say = (s, col, life, big) => { toast = { s, col, t: 0, life: life || 1.2, big: !!big }; fbSeen.add(s); };

    /* ---------- 입자(최대 220) ---------- */
    const PT = [];
    const part = p => { if (PT.length > 220) PT.shift(); p.t = 0; PT.push(p); };
    const stepParts = dt => { for (let i = PT.length - 1; i >= 0; i--) { const p = PT[i]; p.t += dt; if (p.t > p.life) { PT.splice(i, 1); continue; } p.x += (p.vx || 0) * dt; p.y += (p.vy || 0) * dt + (p.scroll ? p.scroll * dt : 0); if (p.g) p.vy += p.g * dt; } };
    const drawParts = () => { for (const p of PT) { const k = 1 - p.t / p.life, X = Math.round(p.x), Y = Math.round(p.y);
      if (p.k === 'spark') { R(g, X, Y, 1, 1, k > .5 ? '#FFF0B0' : '#FFB040'); if (k > .6) R(g, X - 1, Y, 3, 1, 'rgba(255,220,120,.5)'); }
      else if (p.k === 'smoke') { const s = Math.round(2 + (1 - k) * 4); R(g, X - s / 2, Y - s / 2, s, s, `rgba(${p.dark ? '60,56,64' : '200,200,210'},${.5 * k})`); }
      else if (p.k === 'exhaust') { const s = Math.round(1 + (1 - k) * 3); R(g, X, Y, s, s, `rgba(210,210,220,${.35 * k})`); }
      else if (p.k === 'splash') R(g, X, Y, 1, 2, `rgba(190,220,255,${.9 * k})`);
      else if (p.k === 'snowpuff') R(g, X, Y, 2, 2, `rgba(255,255,255,${.9 * k})`);
      else if (p.k === 'cone') R(g, X, Y, 2, 2, k > .5 ? '#FF8A3A' : '#E8622A');
      else if (p.k === 'confetti') R(g, X, Y, 2, 2, p.c);
      else if (p.k === 'star') { R(g, X, Y - 1, 1, 3, p.c); R(g, X - 1, Y, 3, 1, p.c); }
      else if (p.k === 'leaf') R(g, X, Y, 2, 1, p.c);
      else if (p.k === 'dust') R(g, X, Y, 1, 1, `rgba(200,180,140,${.8 * k})`);
      else if (p.k === 'warn') { const on = Math.floor(p.t * 6) % 2; if (on) { R(g, X - 3, Y - 6, 7, 7, '#2C2025'); R(g, X - 2, Y - 5, 5, 5, '#ED4336'); R(g, X, Y - 4, 1, 2, '#FFF'); px(g, X, Y - 1, '#FFF'); } }
    } };

    /* ---------- 배경 시민(직원 10명 중 몇 명, 인물 찾기 그림을 읽기만 해서 1/3로 줄임) — 부딪히는 대상 아님 ---------- */
    const STAFF = ['지피티', '김병살', '싱유', '목츄리', '라무', '메루', '김쿼카', '한아련', '이투', '모나양'];
    const PEOPLE = [];
    const PC = new Map();
    const mini = (ci, pose, fr, dir) => { const key = ci + pose + fr + dir; if (PC.has(key)) return PC.get(key);
      let out = null; try { if (typeof SPOT_PAINT === 'undefined' || typeof SPOT === 'undefined') return null; const L = SPOT.spotLook(SPOT.spotStaff(ci, 0)); delete L.held;
        const d = SPOT_PAINT.paint(L, { pose: pose === 'walk' ? 'walk' : pose, walk: pose === 'walk' ? fr : -1, t: fr, dir: dir || 'F' }), SW = SPOT_PAINT.W, SH2 = SPOT_PAINT.H, w = Math.ceil(SW / 3), hh = Math.ceil(SH2 / 3);
        const k = document.createElement('canvas'); k.width = w; k.height = hh; const q = k.getContext('2d'), im = q.createImageData(w, hh);
        for (let y = 0; y < hh; y++) for (let x = 0; x < w; x++) { let n = 0, pick = -1; for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) { const sx = x * 3 + i, sy = y * 3 + j; if (sx >= SW || sy >= SH2) continue; const o = (sy * SW + sx) * 4; if (d[o + 3] > 128) { n++; if (pick < 0 || (i === 1 && j === 1)) pick = o; } } if (n >= 4) { const o2 = (y * w + x) * 4; im.data[o2] = d[pick]; im.data[o2 + 1] = d[pick + 1]; im.data[o2 + 2] = d[pick + 2]; im.data[o2 + 3] = 255; } }
        q.putImageData(im, 0, 0); out = k; } catch (e) { out = null; }
      PC.set(key, out); return out; };
    if (['A', 'B', 'C', 'E', 'G', 'I', 'J'].includes(MAP.id)) {
      const pool = [...Array(10).keys()]; for (let i = pool.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [pool[i], pool[j]] = [pool[j], pool[i]]; }
      const n = 3 + Math.floor(rnd() * 2), poses = ['wait', 'phone', 'walk', 'coffee', 'happy'];
      for (let i = 0; i < n; i++) { const side = rnd() < .5 ? 'L' : 'R', d0 = 160 + (i + rnd() * .8) * (FIN / n);
        PEOPLE.push({ ci: pool[i], side, D: d0, pose: poses[i % poses.length], x: side === 'L' ? 112 - 6 - 30 + 8 + rnd() * 12 : RXR + 6 + 6 + rnd() * 12, ph: rnd() * 5, umb: WX === 'RAIN' || (WX === 'SNOW' && rnd() < .3), dir: rnd() < .5 ? 'F' : 'B' }); }
    }

    /* ---------- 끝내기(콜백 한 번) ---------- */
    const finishWin = () => {
      if (ended) return; ended = true; phase = 'arrive'; result = 'win'; endT = rt; c.pause(true); arriveS = S; arriveV = sNow; arriveMsg = KK_ARRIVE[Math.floor(rnd() * KK_ARRIVE.length)];
      play('arrive'); play('win'); say(arriveMsg, '#B1ED73', 9, true); blinkDir = '';
      for (let i = 0; i < 40; i++) part({ k: rnd() < .5 ? 'confetti' : 'star', x: 112 + rnd() * 192, y: 20 + rnd() * 60, vx: (rnd() - .5) * 60, vy: 10 + rnd() * 40, g: 40, life: 1.4 + rnd() * .8, c: ['#F6BA5A', '#FFE8AE', '#62C65A', '#B1ED73'][i % 4] });
      c.after(1500, () => { cbN++; c.win(); });
    };
    const finishFail = (o) => {
      if (ended) return; ended = true; phase = 'crash'; result = 'crash'; endT = rt; c.pause(true); crashBy = o;
      const ox = D.LX(o.l), dx = ox - car.x; crashBody = Math.abs(dx) < 10 ? 'front' : dx < 0 ? 'sideL' : 'sideR';
      const isV = o.v != null, hit = isV ? (D.VEH[o.v].heavy ? 'heavy' : 'veh') : D.OBS[o.o].hit;
      shake = hit === 'heavy' ? .55 : .35; flash = .35; redT = 1.2; engineStop(); play('stop');
      if (isV) play('crashCar'); else if (hit === 'cone') play('crashCone'); else if (hit === 'bar') play('crashBar'); else play('crashCar');
      const cx = car.x + (crashBody === 'sideL' ? -10 : crashBody === 'sideR' ? 10 : 0), cy = crashBody === 'front' ? HY + 2 : HY + 16;
      for (let i = 0; i < 18; i++) part({ k: 'spark', x: cx, y: cy, vx: (rnd() - .5) * 140, vy: -rnd() * 90, g: 160, life: .5 + rnd() * .3 });
      if (hit === 'cone') for (let i = 0; i < 10; i++) part({ k: 'cone', x: ox, y: cy - 4, vx: (rnd() - .5) * 80, vy: -rnd() * 70, g: 140, life: .8 });
      if (hit === 'bar') for (let i = 0; i < 10; i++) part({ k: 'spark', x: ox + (rnd() - .5) * 20, y: cy, vx: (rnd() - .5) * 60, vy: -rnd() * 60, g: 120, life: .7 });
      if (hit === 'snow') for (let i = 0; i < 16; i++) part({ k: 'snowpuff', x: ox, y: cy, vx: (rnd() - .5) * 90, vy: -rnd() * 60, g: 80, life: .9 });
      part({ k: 'warn', x: car.x, y: HY - 10, life: 1.2 });
      say(pick2(['쾅!', '앗!', '부딪혔다!']), '#ff6a5a', 9, true);
      c.after(350, () => play('fail'));
      c.after(1200, () => { cbN++; c.fail(D.failText(o)); });
    };
    const pick2 = a => a[Math.floor(rnd() * a.length)];

    /* ---------- 입력: ←/A · →/D 한 번에 한 칸(누르고 있어도 한 칸) · 화면 왼쪽/오른쪽 누르기(포인터 한 번 = 한 칸, 터치와 클릭이 겹쳐도 한 칸) ---------- */
    const press = d => {
      if (ended) return false; const ok = car.press(d);
      if (d < 0) btnL = .18; else btnR = .18;
      if (!ok) return false;
      blinkDir = d < 0 ? 'L' : 'R'; blinkUntil = car.t + D.DUR + .3; lastPressT = car.t; play(d < 0 ? 'laneL' : 'laneR'); return true;
    };
    c.on(window, 'keydown', e => { const d = e.code === 'ArrowLeft' || e.code === 'KeyA' ? -1 : e.code === 'ArrowRight' || e.code === 'KeyD' ? 1 : 0; if (!d) return; e.preventDefault(); if (e.repeat) return; press(d); });
    c.on(cv, 'pointerdown', e => { e.preventDefault(); const r = cv.getBoundingClientRect(); press((e.clientX - r.left) / r.width < .5 ? -1 : 1); });

    /* ---------- 테스트 연결(검수용) ---------- */
    if (TT && window.__toegun) {
      const api = window.__toegun.kick = {
        info: () => ({ map: MAP.id, mapName: MAP.name, wx: WX, t: +car.t.toFixed(3), T, S: +S.toFixed(1), lane: car.lane, x: +car.x.toFixed(2), phase, result, ended, speed: c.speed, limit: c.limit, elapsed: c.elapsed(), relax, objs: OBJ.length, pats: C.log.map(l => D.PAT[l.p]), regen: C.regen, basic: !!C.basic, fallbacks: C.fallbacks, hero: [...heroSeen], anims: [...animSeen], env: [...envSeen], veh: [...vehSeen], obs: [...obsSeen], fb: [...fbSeen], snd: Object.assign({}, SND_N), used: [...A.USED], people: PEOPLE.map(p => STAFF[p.ci] + ':' + p.pose), cb: cbN, crashBy: crashBy ? (crashBy.v != null ? D.VEH[crashBy.v].id : D.OBS[crashBy.o].id) : null, parts: PT.length, cmd: (document.getElementById('cmd') || {}).textContent }),
        /* 다음에 누를 방향(검사용: 화면에 있는 물체만 보고 같은 그래프로) */
        advise: () => { const seen = OBJ.filter(o => D.yTop(o, car.t, relax) + D.hitOf(o).H > -40); const v = D.verifyFrom(seen, relax, car.t, Math.min(T, car.t + 1.6), car.lane, car.ct < 1 ? (1 - car.ct) * D.DUR : 0); return v.ok ? Math.sign(v.next - car.lane) : 0; },
        /* 지금 상태에서 이 차선으로 계속 가면 부딪히는 물체(충돌 검사용) */
        threat: () => { let best = null; for (const o of OBJ) { if (!D.solid(o)) continue; const y = D.yTop(o, car.t, relax); if (y < -80 || y > HY + 40) continue; if (!best || y > best.y) best = { l: o.l, y }; } return best; },
        /* 앞으로 올 물체 중 종류가 맞는 첫 것의 차선(veh · cone · bar …) — 충돌 연출 검사용 */
        find: kind => { let best = null; for (const o of OBJ) { if (!D.solid(o)) continue; const k = o.v != null ? 'veh' : D.OBS[o.o].hit; if (k !== kind) continue; const y = D.yTop(o, car.t, relax); if (y > HY - 30) continue; if (!best || y > best.y) best = { l: o.l, y, id: o.id }; } return best; },
        course: () => C,
        sheet: kind => sheet(kind)
      };
      c.cleanup(() => { const cv2 = window.__kickCov || (window.__kickCov = {}); const i = api.info(); for (const k of ['hero', 'anims', 'env', 'veh', 'obs', 'fb', 'used', 'people']) { const s2 = new Set(cv2[k] || []); i[k].forEach(x => s2.add(x)); cv2[k] = [...s2]; } const sn = cv2.snd || (cv2.snd = {}); for (const k in i.snd) sn[k] = (sn[k] || 0) + i.snd[k]; const mp = cv2.maps || (cv2.maps = []); if (!mp.includes(i.map)) mp.push(i.map); (cv2.cbs || (cv2.cbs = [])).push(i.cb);
        if (window.__toegun && window.__toegun.kick === api) delete window.__toegun.kick; });
    }
    function sheet(kind) {
      const k = document.createElement('canvas'), q = k.getContext('2d'); q.imageSmoothingEnabled = false;
      if (kind === 'hero') { const ST = heroStates(); k.width = ST.length * 34; k.height = 50; q.fillStyle = '#49434E'; q.fillRect(0, 0, k.width, k.height); ST.forEach((s, i) => { q.drawImage(A.hero(s[1]), i * 34 + 2, 2); }); return { url: k.toDataURL(), names: ST.map(s => s[0]) }; }
      if (kind === 'veh') { k.width = 20 * 36; k.height = 2 * 82; q.fillStyle = '#49434E'; q.fillRect(0, 0, k.width, k.height); D.VEH.forEach((v, i) => { q.drawImage(A.veh(i, {}), i * 36 + 2, 2); q.drawImage(A.veh(i, { wheel: 1, brake: 1, beacon: 1 }), i * 36 + 2, 84); }); return { url: k.toDataURL(), names: D.VEH.map(v => v.name) }; }
      if (kind === 'obs') { k.width = 15 * 42; k.height = 2 * 54; q.fillStyle = '#49434E'; q.fillRect(0, 0, k.width, k.height); D.OBS.forEach((o, i) => { q.drawImage(A.obs(i, 0), i * 42 + 2, 2); q.drawImage(A.obs(i, 1), i * 42 + 2, 56); }); return { url: k.toDataURL(), names: D.OBS.map(o => o.name) }; }
      if (kind === 'props') { const ids = Object.keys(A.PROPS), cols = 10, cw = 84, chh = 84; k.width = cols * cw; k.height = Math.ceil(ids.length / cols) * chh; q.fillStyle = '#6A8A4A'; q.fillRect(0, 0, k.width, k.height); const texts = [];
        ids.forEach((id, i) => { const p = A.PROPS[id], x = (i % cols) * cw + cw / 2, y = Math.floor(i / cols) * chh + chh - 12; q.fillStyle = (i + Math.floor(i / cols)) % 2 ? '#5E7E40' : '#6A8A4A'; q.fillRect(x - cw / 2, y - chh + 12, cw, chh); p.fn(q, x, y); q.fillStyle = '#FFF'; q.font = '8px sans-serif'; q.textAlign = 'center'; q.fillText(id, x, y + 9); });
        return { url: k.toDataURL(), n: ids.length, cats: ids.reduce((m, id) => (m[A.PROPS[id].cat] = (m[A.PROPS[id].cat] || 0) + 1, m), {}) }; }
      if (kind === 'people') { k.width = 10 * 5 * 18; k.height = 30; q.fillStyle = '#B98E6E'; q.fillRect(0, 0, k.width, k.height); let x = 0; for (let ci = 0; ci < 10; ci++) for (const p of ['wait', 'phone', 'walk', 'coffee', 'happy']) { const m = mini(ci, p, 0, 'F'); if (m) q.drawImage(m, x, 3); x += 18; } return { url: k.toDataURL() }; }
      return null;
    }
    function heroStates() {
      return [['주행', { wheel: 0 }], ['주행(바퀴)', { wheel: 1 }], ['정지', { brake: 1 }], ['좌 변경 시작', { blink: 'L', on: 1 }], ['좌 변경 중', { blink: 'L', on: 1, lean: -1 }], ['좌 변경 완료', { blink: 'L', on: 0 }], ['우 변경 시작', { blink: 'R', on: 1 }], ['우 변경 중', { blink: 'R', on: 1, lean: 1 }], ['우 변경 완료', { blink: 'R', on: 0 }],
        ['좌 지시등', { blink: 'L', on: 1, wheel: 1 }], ['우 지시등', { blink: 'R', on: 1, wheel: 1 }], ['후미등', { brake: 1, wheel: 1 }], ['헤드라이트', { wheel: 0 }], ['빠른 주행', { wheel: 1 }], ['충돌 직전', { brake: 1, blink: 'H', on: 1 }], ['정면 충돌', { body: 'front', brake: 1 }], ['측면 충돌', { body: 'sideL', brake: 1 }], ['충돌 후 정지', { body: 'front', blink: 'H', on: 1 }], ['연기', { body: 'front', blink: 'H', on: 0 }], ['도착 감속', { brake: 1 }], ['도착 성공', { gold: 1 }]];
    }
    play('start'); play('ignite'); c.after(260, () => { play('engine'); });
    say('출발!', '#FFE8AE', .9);

    /* ---------- 그리기 도우미 ---------- */
    const glow = (x, y, r, col, a) => { const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, col.replace('A', a)); gr.addColorStop(1, col.replace('A', 0)); g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2); };
    const NIGHT = WX === 'NIGHT' || MAP.id === 'H', DARK = NIGHT || WX === 'RAIN';
    const beam = (x, y, len, w0, w1, a) => { const gr = g.createLinearGradient(0, y, 0, y - len); gr.addColorStop(0, `rgba(255,240,180,${a})`); gr.addColorStop(1, 'rgba(255,240,180,0)'); g.fillStyle = gr; g.beginPath(); g.moveTo(x - w0 / 2, y); g.lineTo(x + w0 / 2, y); g.lineTo(x + w1 / 2, y - len); g.lineTo(x - w1 / 2, y - len); g.closePath(); g.fill(); };
    const lampOn = (a) => { const k = rt * 1.6 - ((a.x * 13 + a.y * 7) % 100) / 100 * .9; return k > 1 ? 1 : k > 0 ? (Math.floor(rt * 18 + a.x) % 3 ? 1 : .3) : 0; };
    function drawSide(SD, x0, S2) {
      const sy = DTOP - HY - S2; g.drawImage(SD.cv, 0, Math.max(0, Math.round(sy)), SD.w, VIEW, x0, Math.round(Math.max(0, sy) - sy), SD.w, VIEW);
      for (const t of SD.texts) { const y = rowY(t.row, S2); if (y < -6 || y > VIEW + 6) continue; txt(t.s, x0 + t.x, y, t.sz, t.c, 'center'); }
    }
    function sideAnims(SD, x0, S2, pass) {
      for (const a of SD.anims) {
        if (a.k === 'river') { if (pass) continue; envSeen.add('강물'); for (let i = 0; i < 26; i++) { const yy = ((i * 37 + rt * 14) % (VIEW + 20)) - 10, xx = x0 + a.x + 4 + (i * 23) % (a.w - 10); R(g, xx, yy, 5, 1, i % 3 ? 'rgba(140,180,230,.45)' : 'rgba(255,220,160,.5)'); }
          if (WX === 'SUNSET') { envSeen.add('노을 반사'); for (let y = 0; y < VIEW; y += 3) { const w2 = 8 + Math.sin(y * .3 + rt * 3) * 4; R(g, x0 + a.x + a.w / 2 - w2 / 2, y, w2, 1, 'rgba(255,170,90,.35)'); } } envSeen.add('반짝임'); if (Math.floor(rt * 5) % 2) px(g, x0 + a.x + 10 + (Math.floor(rt * 7) * 17) % (a.w - 14), (Math.floor(rt * 5) * 53) % VIEW, '#FFF6D8'); continue; }
        const y = rowY(a.y, S2); if (y < -30 || y > VIEW + 30) continue; const x = x0 + a.x;
        if (pass === 0) {
          if (a.k === 'signal') { envSeen.add('신호등'); const ph = Math.floor((rt + a.ph) / 1.6) % 3; R(g, x - 1, y + [0, 3, 6][ph], 3, 2, ['#FF4A3A', '#FFC24A', '#4AE87A'][ph]); }
          else if (a.k === 'ad') { envSeen.add('정류장 광고'); const ph = Math.floor((rt + a.ph) / 1.2) % 3; R(g, x, y, 5, 4, ['#2F6FD6', '#E8622A', '#3E9A4A'][ph]); px(g, x + 2, y + 1, '#FFF'); }
          else if (a.k === 'window') { envSeen.add('창문 조명'); const r = A.rng(a.seed + Math.floor((rt + a.ph) / 2.2)); for (let i = 0; i < 2; i++) { const xx = x - a.w / 2 + 3 + Math.floor(r() * (a.w / 6)) * 6, yy = y - a.h * .55 + Math.floor(r() * (a.h * .4 / 7)) * 7; if (yy < y - 10) R(g, xx, yy, 3, 3, r() < .5 ? '#FFE19A' : '#2E3A52'); } }
          else if (a.k === 'warn') { envSeen.add('공사 경고등'); if (Math.floor((rt + a.ph) * 3) % 2) { R(g, x - 2, y - 1, 4, 2, '#FFD061'); } }
          else if (a.k === 'beacon') { envSeen.add('공사 차량 경고등'); if (Math.floor((rt + a.ph) * 4) % 2) R(g, x, y, 3, 2, '#FFD061'); }
          else if (a.k === 'leaf') { envSeen.add('잎'); const k2 = ((rt + a.ph) % 3) / 3; if (k2 < .7) px(g, x - 6 + Math.round(Math.sin(rt * 3 + a.ph) * 4), y + Math.round(k2 * 16), a.col); envSeen.add('나무 · 가로등 이동'); }
          else if (a.k === 'flower') { envSeen.add('꽃'); const o = Math.round(Math.sin(rt * 4 + a.ph)); px(g, x - 3 + o, y - 1, '#F07A9A'); px(g, x + 3 - o, y, '#FFD061'); }
          else if (a.k === 'fountain') { for (let i = 0; i < 5; i++) { const k2 = ((rt * 2 + i * .2) % 1); px(g, x - 3 + i * 1.5, y - Math.round(Math.sin(k2 * Math.PI) * 6), '#BFE4FF'); } }
          else if (a.k === 'ripple') { envSeen.add('웅덩이 잔물결'); const k2 = (rt + a.ph) % 1.2; if (k2 < .8) { const rr = Math.round(2 + k2 * 6); R(g, x - rr, y, rr * 2, 1, 'rgba(200,230,255,.5)'); } }
          else if (a.k === 'bill') { envSeen.add('광고판'); const k2 = ((rt * 10 + a.ph * 10) % (a.w + 60)); R(g, x - a.w / 2, y - 3, a.w, 7, '#1E1A22'); g.save(); g.beginPath(); g.rect(x - a.w / 2, y - 3, a.w, 7); g.clip(); txt('오늘도 수고하셨습니다 · 지력상사', x + a.w / 2 + 30 - k2, y + .5, 4, '#FFE8AE', 'left'); g.restore(); }
        } else {
          /* 빛(덧그리기) */
          if (a.k === 'lamp') { const on = lampOn(a); if (on) { envSeen.add('가로등 점등'); glow(x, y, a.r * (DARK ? 1.6 : 1), 'rgba(255,212,119,A)', (DARK ? .55 : .3) * on); R(g, x - 1, y - 1, 3, 2, on > .5 ? '#FFF0B0' : '#DB9D45'); if (WX === 'RAIN') { envSeen.add('젖은 반사'); for (let j = 0; j < 7; j++) R(g, x - 1 + (j % 2), y + 18 + j * 4, 2, 2, `rgba(255,212,119,${.25 - j * .03})`); } } }
          else if (a.k === 'neon') { envSeen.add('네온'); envSeen.add('간판 점멸'); const on = Math.floor((rt + a.ph) * 2.5) % 5 !== 0; if (on) glow(x, y, a.w * .7, 'rgba(255,90,200,A)', DARK ? .45 : .25); }
          else if (a.k === 'tunnel_wall_lamp') { envSeen.add('터널 조명'); glow(x, y, 14, 'rgba(255,150,60,A)', .5); R(g, x - 1, y - 1, 3, 2, '#FFC27A'); }
          else if (a.k === 'window' && DARK) { glow(x, y - a.h * .4, a.w * .5, 'rgba(255,220,140,A)', .12); }
        }
      }
    }
    function drawRoad(S2) {
      const y0 = (S2 % 128) - 128; for (let y = y0; y < VIEW; y += 128) g.drawImage(ROAD, D.RX0, Math.round(y));
      /* 가장자리 흰 실선 · 차선 노란 점선(움직임) */
      R(g, D.RX0 + 2, 0, 2, VIEW, '#E8E4DC'); R(g, D.RX1 - 4, 0, 2, VIEW, '#E8E4DC');
      const off = S2 % 28; envSeen.add('차선 스크롤');
      for (let i = 1; i < 4; i++) { const x = D.RX0 + i * D.LW - 1; for (let y = off - 28; y < VIEW; y += 28) { R(g, x, Math.round(y), 3, 14, A.P.lane[1]); R(g, x, Math.round(y), 1, 14, A.P.lane[2]); R(g, x + 2, Math.round(y), 1, 14, A.P.lane[0]); } }
      /* 도착선 · 깃발 */
      const fy = HY - (FIN - S2); if (fy > -20 && fy < VIEW + 10) { for (let x = 0; x < 192; x += 4) for (let j = 0; j < 2; j++) R(g, D.RX0 + x, Math.round(fy) + j * 4, 4, 4, ((x / 4 + j) % 2) ? '#F4F0E8' : '#1E1A22');
        for (const fx of [D.RX0 - 10, D.RX1 + 8]) { R(g, fx, Math.round(fy) - 24, 1, 26, '#D0D8E1'); for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) R(g, fx + 1 + i * 2, Math.round(fy) - 24 + j * 2 + Math.round(Math.sin(rt * 6 + i) * .6), 2, 2, (i + j) % 2 ? '#F4F0E8' : '#1E1A22'); }
        txt('HOME', 208, Math.round(fy) - 8, 7, '#FFE8AE', 'center', '#2C2025'); }
      /* 터널 천장 조명 띠 */
      if (MAP.id === 'H') { for (let d = Math.floor((S2 - 80) / 72) * 72; d < S2 + 300; d += 72) { const y = HY - (d - S2); if (y < -10 || y > VIEW) continue; R(g, D.RX0, Math.round(y), 192, 6, 'rgba(255,170,80,.16)'); R(g, D.RX0, Math.round(y) + 2, 192, 2, 'rgba(255,190,110,.18)'); } }
    }
    function drawPeople(S2) {
      for (const p of PEOPLE) { const walkD = p.pose === 'walk' ? (p.dir === 'F' ? -1 : 1) * rt * 10 : 0, y = HY - (p.D + walkD - S2); if (y < -30 || y > VIEW + 10) continue;
        const fr = p.pose === 'walk' ? Math.floor(rt * 6 + p.ph) % 4 : p.pose === 'happy' ? Math.floor(rt * 4 + p.ph) % 2 * 6 : 0, m = mini(p.ci, p.pose, fr, p.pose === 'walk' ? p.dir : 'F');
        animSeen.add('시민:' + p.pose); if (!m) continue; R(g, Math.round(p.x) + 3, Math.round(y) + m.height - 2, m.width - 6, 2, 'rgba(10,8,16,.3)'); g.drawImage(m, Math.round(p.x), Math.round(y));
        if (p.umb) { const ux = Math.round(p.x) + 8, uy = Math.round(y) + 1; A.oval(g, ux, uy, 9, 4, WX === 'SNOW' ? '#2E5A8E' : '#D23B32'); A.oval(g, ux - 1, uy - 1, 7, 2, WX === 'SNOW' ? '#4A7AB8' : '#F06A5A'); R(g, ux, uy, 1, 8, '#333'); animSeen.add('시민:우산'); } }
    }

    /* ---------- 매 프레임 ---------- */
    c.frame(dt => {
      const sp = c.speed || 1, dtr = dt / sp; rt += dtr;
      /* 주행: 1/240초 하위 단계로 진행 · 판정(게임 시간 — 공통 배속 그대로) */
      if (phase === 'play') {
        let left = dt;
        while (left > 1e-9 && phase === 'play') { const h2 = Math.min(D.SUB, left); left -= h2; car.step(h2);
          if (car.t >= T) { S = D.S(T, relax); finishWin(); break; }
          const o = D.hits(car, OBJ, relax); if (o) { S = D.S(car.t, relax); finishFail(o); break; }
          /* 볼거리용(부딪히지 않는 물웅덩이) */
          for (const q of OBJ) { if (D.solid(q) || q.splashed) continue; const hb = D.hitOf(q), y = D.yTop(q, car.t, relax); if (q.l === car.lane && y + hb.H > HY + 4 && y < HY + 30) { q.splashed = true; play('splash'); say('첨벙!', '#BFE4FF', .7); animSeen.add('물보라'); for (let i = 0; i < 14; i++) part({ k: 'splash', x: car.x + (rnd() - .5) * 20, y: HY + 20 + rnd() * 10, vx: (rnd() - .5) * 70, vy: -rnd() * 50, g: 120, life: .5 }); } }
        }
        if (phase === 'play') S = D.S(car.t, relax);
        sNow = D.sp(car.t, relax);
      } else if (phase === 'arrive') { arriveV = Math.max(0, arriveV - (sNow * 1.1) * dtr); S += arriveV * dtr; }
      const t = car.t;
      /* 방향지시등(0.36초 주기) */
      const blinkOn = blinkDir && t < blinkUntil ? Math.floor(rt / .18) % 2 === 0 : false; if (blinkOn && !lastBlinkOn) play('blink'); lastBlinkOn = blinkOn; if (t >= blinkUntil && phase === 'play') blinkDir = '';
      /* 엔진 소리 · 시간 경고 · 공사장 소리 */
      if (phase === 'play') { engineSet(48 + (sNow / D.sp(0, relax) - 1) * 50); const rem = (T - t) / sp, sec = Math.ceil(rem); if (rem <= 3 && sec < lastSec && sec > 0) { play('timeWarn'); if (sec === 3) say('조금만 더!', '#FFD061', .9); } lastSec = sec; if (MAP.id === 'D' && gate('site', 1700)) play('site'); }
      /* 지나가는 차 소리 */
      if (phase === 'play') for (const o of OBJ) { if (o.v == null || passed.has(o.id)) continue; const y = D.yTop(o, t, relax); if (y > HY + 10) { passed.add(o.id); if (Math.abs(o.l - car.lane) <= 1) { if (D.VEH[o.v].heavy || D.VEH[o.v].k === 'truck') { if (gate('truck', 500)) play('truck'); } else if (gate('pass', 300)) play('pass'); } } }
      btnL = Math.max(0, btnL - dtr); btnR = Math.max(0, btnR - dtr); shake = Math.max(0, shake - dtr); flash = Math.max(0, flash - dtr); redT = Math.max(0, redT - dtr);
      /* 입자: 배기 · 빗물 튐 · 눈 · 연기 */
      if (phase === 'play' && Math.floor(rt * 12) !== Math.floor((rt - dtr) * 12)) { part({ k: 'exhaust', x: car.x - 5, y: HY + 36, vx: (rnd() - .5) * 6, vy: 18, life: .6 }); animSeen.add('배기'); if (WX === 'RAIN') { animSeen.add('물보라'); envSeen.add('물보라'); for (let i = 0; i < 2; i++) part({ k: 'splash', x: car.x + (i ? 9 : -9), y: HY + 34, vx: (i ? 1 : -1) * 20, vy: 20, life: .35 }); } if (MAP.id === 'D') part({ k: 'dust', x: car.x + (rnd() - .5) * 18, y: HY + 36, vx: (rnd() - .5) * 10, vy: 20, life: .6 }); if (WX === 'SNOW') part({ k: 'snowpuff', x: car.x + (rnd() - .5) * 18, y: HY + 36, vx: (rnd() - .5) * 10, vy: 22, life: .5 }); }
      if (phase === 'crash' && rt - endT > .25 && Math.floor(rt * 14) !== Math.floor((rt - dtr) * 14)) { part({ k: 'smoke', x: car.x + (rnd() - .5) * 8, y: HY + (crashBody === 'front' ? 4 : 14), vx: (rnd() - .5) * 8, vy: -12, life: 1.1, dark: rnd() < .4 }); heroSeen.add('연기'); envSeen.add('연기'); }
      if (phase === 'arrive' && Math.floor(rt * 10) !== Math.floor((rt - dtr) * 10)) part({ k: rnd() < .5 ? 'star' : 'confetti', x: car.x + (rnd() - .5) * 40, y: HY + rnd() * 30, vx: (rnd() - .5) * 30, vy: -20 - rnd() * 20, life: .9, c: rnd() < .5 ? '#F6BA5A' : '#62C65A' });
      stepParts(dtr);
      if (toast) { toast.t += dtr; if (toast.t > toast.life) toast = null; }

      /* ---------- 그리기 ---------- */
      g.imageSmoothingEnabled = false;
      g.save();
      if (shake > 0) g.translate(Math.round((rnd() - .5) * 6 * shake / .35), Math.round((rnd() - .5) * 4 * shake / .35));
      drawSide(SL, 0, S); drawSide(SR, RXR, S);
      sideAnims(SL, 0, S, 0); sideAnims(SR, RXR, S, 0);
      drawRoad(S);
      drawPeople(S);
      /* 물체(위에서 아래 순서) */
      const wheel = Math.floor(S / 6) % 2; animSeen.add('바퀴 회전');
      const yAt = o => HY - o.D0 + o.r * S;   /* 도착 감속 중에도 같은 식(S만 늘어남) */
      const vis = OBJ.filter(o => { const y = yAt(o); return y > -90 && y < VIEW + 10; }).sort((a, b) => yAt(a) - yAt(b));
      for (const o of vis) {
        const y = yAt(o), x = D.LX(o.l);
        if (o.v != null) { const V = D.VEH[o.v], brake = o.r >= .9 && Math.floor(rt * 1.5 + o.id) % 3 === 0, sway = V.heavy || V.k === 'bus' ? Math.round(Math.sin(rt * 5 + o.id) * .6) : 0;
          const im = A.veh(o.v, { wheel, brake, beacon: Math.floor(rt * 4) % 2 }); g.fillStyle = 'rgba(10,8,16,.3)'; g.fillRect(Math.round(x - V.w / 2 + 2), Math.round(y + 3), V.w, V.h);
          g.drawImage(im, Math.round(x - V.w / 2 - 2 + sway), Math.round(y - 2)); vehSeen.add(V.id);
          animSeen.add(o.r < .78 ? '빠른 주행' : o.r > .9 ? '느린 주행' : '주행'); if (brake) animSeen.add('브레이크등'); animSeen.add('후미등'); if (sway) animSeen.add('차체 흔들림'); if (V.k === 'work' || V.k === 'plow') animSeen.add('경고등');
          if (Math.floor(rt * 8 + o.id) % 5 === 0 && rnd() < .3) part({ k: 'exhaust', x: x - V.w / 2 + 4, y: y + V.h, vx: 0, vy: 10, life: .5 });
          if (WX === 'RAIN' && rnd() < .3) { part({ k: 'splash', x: x + (rnd() < .5 ? -1 : 1) * V.w / 2, y: y + V.h - 4, vx: (rnd() - .5) * 20, vy: 16, life: .3 }); }
          if (WX === 'SNOW' && V.k === 'plow' && rnd() < .5 && animSeen.add('제설 눈 날림')) part({ k: 'snowpuff', x: x + (rnd() - .5) * V.w, y: y - 2, vx: (rnd() - .5) * 30, vy: -10, life: .5 });
        } else { const O = D.OBS[o.o], fr = O.id === 'puddle' ? Math.floor(rt * 4) % 3 : Math.floor(rt * 3) % 2; g.drawImage(A.obs(o.o, fr), Math.round(x - O.w / 2 - 3), Math.round(y - 6)); obsSeen.add(O.id); }
      }
      /* 주인공 */
      const ct = car.ct < 1 ? car.ct : 1, mv = car.moving;
      let st; if (phase === 'crash') { st = { body: crashBody, blink: rt - endT > .4 ? 'H' : '', on: Math.floor(rt * 4) % 2, brake: 1 }; heroSeen.add(crashBody === 'front' ? '정면 충돌' : '측면 충돌'); if (rt - endT > .4) { heroSeen.add('충돌 후 정지'); heroSeen.add('정지'); } }
      else if (phase === 'arrive') { st = { brake: arriveV > 5 ? 1 : 0, gold: arriveV <= 5 ? 1 : 0, wheel: Math.floor(S / 6) % 2 }; heroSeen.add(arriveV > 5 ? '도착 감속' : '도착 성공'); }
      else { st = { wheel, blink: blinkDir, on: blinkOn ? 1 : 0, lean: mv && ct > .2 && ct < .8 ? mv : 0 }; heroSeen.add('주행'); if (blinkDir) heroSeen.add(blinkDir === 'L' ? '좌 지시등' : '우 지시등'); if (mv) heroSeen.add((mv < 0 ? '좌' : '우') + (ct < .2 ? ' 변경 시작' : ct < .8 ? ' 변경 중' : ' 변경 완료')); else if (blinkDir) heroSeen.add((blinkDir === 'L' ? '좌' : '우') + ' 변경 완료');
        const th = api_threat(); if (th) { st.brake = 1; st.blink = 'H'; st.on = Math.floor(rt * 8) % 2; heroSeen.add('충돌 직전'); } else if (t > T * .55) heroSeen.add('빠른 주행'); heroSeen.add('후미등'); }
      if (DARK || WX === 'SUNSET') heroSeen.add('헤드라이트');
      const hx = Math.round(car.x - 15), hy = HY - 4 + (phase === 'play' ? Math.round(Math.sin(rt * 30) * .4) : 0);
      R(g, hx + 5, hy + 6, 22, 38, 'rgba(10,8,16,.32)');
      g.drawImage(A.hero(st), hx, hy);
      if (phase === 'play' && t > T * .55) { for (let i = 0; i < 4; i++) { const yy = (rt * 300 + i * 61) % VIEW; R(g, D.RX0 + 8 + i * 47, yy, 1, 10, 'rgba(255,255,255,.18)'); } animSeen.add('빠른 주행선'); }
      if (rt < 2.2 && phase === 'play') { const bw = 50, bx = Math.round(car.x - bw / 2), by = HY - 20; A.box(g, bx, by, bw, 12, '#FFE8AE', '#493039'); R(g, bx + 3, by + 3, 6, 6, '#2166B4'); txt('Z', bx + 6, by + 6.2, 5, '#FFF', 'center'); txt('지력상사 차량', bx + 29, by + 6.3, 5.4, '#2C2025', 'center'); R(g, bx + bw / 2 - 1, by + 12, 3, 2, '#493039'); }
      drawParts();
      /* 날씨 · 빛 */
      if (WX === 'NIGHT') { R(g, 0, 0, W, VIEW, 'rgba(20,18,52,.36)'); envSeen.add('야간'); }
      if (MAP.id === 'H') R(g, 0, 0, W, VIEW, 'rgba(30,18,10,.32)');
      if (WX === 'RAIN') R(g, 0, 0, W, VIEW, 'rgba(30,50,85,.26)');
      if (WX === 'CLOUDY' && MAP.id !== 'H') R(g, 0, 0, W, VIEW, 'rgba(110,110,125,.14)');
      if (WX === 'SUNSET') { const gr = g.createLinearGradient(0, 0, 0, VIEW); gr.addColorStop(0, 'rgba(255,120,70,.28)'); gr.addColorStop(1, 'rgba(120,60,140,.1)'); g.fillStyle = gr; g.fillRect(0, 0, W, VIEW); }
      if (WX === 'CLEAR') R(g, 0, 0, W, VIEW, 'rgba(255,190,110,.07)');
      if (WX === 'SNOW') R(g, 0, 0, W, VIEW, 'rgba(210,225,245,.1)');
      g.globalCompositeOperation = 'lighter';
      sideAnims(SL, 0, S, 1); sideAnims(SR, RXR, S, 1);
      if (DARK || WX === 'SUNSET') { /* 전조등(앞으로 퍼지는 빛) */ beam(car.x, HY - 2, 60, 14, 34, DARK ? .2 : .1); envSeen.add('전조등');
        for (const o of vis) if (o.v != null) { const y = yAt(o), V = D.VEH[o.v]; glow(D.LX(o.l) - V.w / 2 + 3, y + V.h, 7, 'rgba(255,60,50,A)', .45); glow(D.LX(o.l) + V.w / 2 - 3, y + V.h, 7, 'rgba(255,60,50,A)', .45); if (DARK) beam(D.LX(o.l), y, 34, V.w - 6, V.w + 10, .13); animSeen.add('야간 전조등'); } }
      if (blinkOn && DARK) { glow(car.x + (blinkDir === 'L' ? -11 : 11), HY + 3, 8, 'rgba(255,190,80,A)', .5); }
      if (phase === 'play' && DARK) { glow(car.x - 7, HY + 34, 8, 'rgba(255,60,50,A)', .4); glow(car.x + 7, HY + 34, 8, 'rgba(255,60,50,A)', .4); }
      g.globalCompositeOperation = 'source-over';
      /* 비 · 눈 */
      if (WX === 'RAIN') { envSeen.add('비'); envSeen.add('빗방울 튐'); for (let i = 0; i < 70; i++) { const x = (i * 61.3 + rt * 40) % W, y = (i * 37.7 + rt * 330) % VIEW; R(g, x, y, 1, 5, 'rgba(180,210,240,.45)'); } for (let i = 0; i < 14; i++) { const k2 = (rt * 3 + i * .37) % 1; if (k2 < .3) { const x = D.RX0 + (i * 53) % 192, y = (i * 97 + Math.floor(rt * 3 + i * .37) * 41) % VIEW; R(g, x - 1, y, 3, 1, 'rgba(200,230,255,.6)'); px(g, x, y - 1, 'rgba(200,230,255,.5)'); } } }
      if (WX === 'SNOW') { envSeen.add('눈'); envSeen.add('눈 입자'); for (let i = 0; i < 60; i++) { const x = (i * 71.9 + Math.sin(rt + i) * 6 + rt * 8) % W, y = (i * 41.3 + rt * (30 + (i % 3) * 14)) % VIEW; R(g, x, y, i % 4 ? 1 : 2, i % 4 ? 1 : 2, 'rgba(255,255,255,.85)'); } }
      if (redT > 0) R(g, 0, 0, W, VIEW, `rgba(237,67,54,${Math.min(.28, redT * .3) * (Math.floor(rt * 6) % 2 ? 1 : .5)})`);
      if (flash > 0) R(g, 0, 0, W, VIEW, `rgba(255,250,230,${flash * .7})`);
      if (phase === 'arrive') { R(g, 0, 0, W, VIEW, `rgba(255,240,190,${.08 + .06 * Math.sin(rt * 6)})`); envSeen.add('도착 파티클'); }
      if (phase === 'crash') envSeen.add('스파크');
      envSeen.add('타이어'); envSeen.add('배기');
      g.restore();
      /* 가운데 안내 */
      if (toast) { const a = Math.min(1, (toast.life - toast.t) / .25, toast.t / .08); g.globalAlpha = Math.max(0, a); txt(toast.s, 208, toast.big ? 110 : 96, toast.big ? 16 : 10.5, toast.col, 'center', '#2C2025'); g.globalAlpha = 1; }
      hud(t);
    });
    function api_threat() { /* 바로 앞(주인공 차선 · 가까움)에 단단한 것이 있음 — 충돌 직전 표시용 */ for (const o of OBJ) { if (!D.solid(o) || o.l !== car.lane || car.ct < 1) continue; const y = D.yTop(o, car.t, relax) + D.hitOf(o).H; if (y > HY - 26 && y < HY + 2) return o; } return null; }

    /* ---------- HUD ---------- */
    function chip(x, y, w, hh) { A.box(g, x, y, w, hh, '#FFE8AE', '#493039'); R(g, x + 1, y + hh - 2, w - 2, 1, '#A96C3F'); }
    function hud(t) {
      const sp = c.speed || 1;
      /* 왼쪽 위: 체크 깃발 + 집까지 (남은 주행, 실제 초) */
      const home = phase === 'arrive' ? 0 : Math.max(0, (T - t) / sp);
      chip(4, 4, 96, 18); for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) R(g, 9 + i * 2, 8 + j * 2, 2, 2, (i + j) % 2 ? '#FFF' : '#2C2025'); R(g, 8, 8, 1, 11, '#2C2025');
      txt(`집까지 ${home.toFixed(1)}초`, 56, 13.5, 8.2, '#2C2025', 'center');
      /* 오른쪽 위: 맵 이름 · 남은 시간(공통 시계) */
      const rem = Math.max(0, c.limit - c.elapsed()) / 1000;
      chip(310, 4, 112, 13); txt(MAP.name, 366, 10.8, 5.8, '#2C2025', 'center');
      chip(310, 19, 112, 16); oval2(318, 27); txt('남은 시간', 326, 27.5, 6.4, '#2C2025'); txt(`${rem.toFixed(1)}초`, 416, 27.5, 8, rem < 4 ? '#D23B32' : '#A82126', 'right');
      /* 오른쪽 세로 진행 게이지 */
      const GX = 398, GY = 52, GH = 168, f = phase === 'arrive' ? 1 : Math.min(1, t / T);
      A.box(g, GX - 4, GY - 4, 16, GH + 8, '#A96C3F', '#2C2025'); R(g, GX - 1, GY - 1, 10, GH + 2, '#2C2025'); R(g, GX, GY, 8, GH, '#3A2E30');
      const fh = Math.round(GH * f); R(g, GX, GY + GH - fh, 8, fh, f >= 1 ? '#62C65A' : '#F6BA5A'); R(g, GX, GY + GH - fh, 2, fh, f >= 1 ? '#B1ED73' : '#FFE8AE'); for (let y = GY + 8; y < GY + GH; y += 14) R(g, GX, y, 8, 1, 'rgba(44,32,37,.35)');
      R(g, GX + 3, GY - 18, 1, 16, '#D0D8E1'); for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) R(g, GX + 4 + i * 2, GY - 18 + j * 2, 2, 2, (i + j) % 2 ? '#FFF' : '#2C2025'); if (f >= 1) { glow(GX + 8, GY - 14, 10, 'rgba(255,230,120,A)', .6); }
      const my = GY + GH - fh - 6; R(g, GX - 1, my, 10, 11, '#2C2025'); R(g, GX, my + 1, 8, 9, '#F1F4F7'); R(g, GX + 2, my + 1, 1, 9, '#2166B4'); R(g, GX + 5, my + 1, 1, 9, '#2166B4'); R(g, GX + 1, my + 3, 6, 2, '#22304A'); R(g, GX + 1, my + 9, 2, 1, '#ED4336'); R(g, GX + 5, my + 9, 2, 1, '#ED4336');
      /* 아래: 버튼 · 현재 차선 */
      R(g, 0, VIEW, W, H - VIEW, '#2C2025'); R(g, 0, VIEW, W, 1, '#A96C3F'); R(g, 0, VIEW + 1, W, 1, '#493039');
      btn(6, VIEW + 5, 140, 22, '←  차선 왼쪽 변경', btnL > 0); btn(W - 146, VIEW + 5, 140, 22, '차선 오른쪽 변경  →', btnR > 0);
      for (let i = 0; i < 4; i++) { const x = 182 + i * 18; R(g, x, VIEW + 15, 14, 3, i === car.lane ? '#F6BA5A' : '#493039'); } for (let x = 156; x < 176; x += 6) R(g, x, VIEW + 16, 3, 1, '#A96C3F'); for (let x = 256; x < 272; x += 6) R(g, x, VIEW + 16, 3, 1, '#A96C3F');
      R(g, 182 + car.lane * 18 + 3, VIEW + 6, 8, 8, '#F6BA5A'); R(g, 182 + car.lane * 18 + 4, VIEW + 7, 6, 3, '#2C2025');
      txt(['1차선', '2차선', '3차선', '4차선'][car.lane], 213, VIEW + 24, 5.6, '#FFE8AE', 'center');
    }
    function oval2(x, y) { A.oval(g, x, y, 4, 4, '#2C2025'); A.oval(g, x, y, 3, 3, '#FFF'); R(g, x, y - 2, 1, 2, '#2C2025'); R(g, x, y, 2, 1, '#2C2025'); R(g, x - 1, y - 6, 3, 1, '#2C2025'); }
    function btn(x, y, w, hh, s, on) { A.box(g, x, y + (on ? 1 : 0), w, hh - (on ? 1 : 0), on ? '#FFD884' : '#F6BA5A', '#2C2025'); if (!on) R(g, x + 1, y + hh - 1, w - 2, 1, '#6A3A20'); R(g, x + 2, y + 2 + (on ? 1 : 0), w - 4, 1, '#FFE8AE'); txt(s, x + w / 2, y + hh / 2 + (on ? 1.5 : .5), 7.6, '#2C2025', 'center'); }
  } });
