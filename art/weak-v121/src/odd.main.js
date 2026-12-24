/* ==== 조는 동료 깨우기(odd) v12.1 효과 보강 — 규칙 · 졸음 일정 · 3.6초/4.6초 · 목표 15/10 · 벌점 · 60초 · 숫자키 · Blender 그림(ODD_IMG 의 사무실 · 책상 · 의자 · 소품)은 그대로 · 직원 9명은 사용자 전신 그림(책상 뒤에 앉은 모습, 정수 칸 이동만) · 지부장은 복도 칸막이 뒤 상반신(BOSS_FACE) ==== */
/* 잠든 자리: 꾸벅 내려감 · 콧방울 · Zz 구름 · 스탠드 꺼짐 · 푸른 밤빛 · 게이지. 졸리기 시작한 자리: … 구름과 깜빡이는 스탠드. 지부장 손전등 빛은 가장 오래 잔 자리로 게이지만큼 다가감.
   블록 바깥의 ODD_* 상수(그림 · 설정 · 자리 · 대사)는 그대로 쓰고 여기서 다시 선언하지 않음 */
add({ id: 'odd', name: '조는 동료 깨우기', cmd: '지부장이 보기 전에 조는 동료를 깨워라', hint: '“Zz”가 뜬 동료를 클릭 · 터치 · 숫자키 1~9 · 게이지가 다 차면 들킵니다', boss: '다들 열심히 하고 있겠지? 한 바퀴 돌아볼까.', time: ODD_CONFIG.TIME_LIMIT, need: ODD_CONFIG.NEED_SECONDS, lv: 1, icon: '😴',
  setup(root, c) {
    const FX = (() => {
      const MAPS = Object.keys(ODD_META.bg.names).map(id => ({ id, name: ODD_META.bg.names[id] })), TAG = '', BUSTD = 50, BUSTH = 26;
/*@KIT*/
      tagEl.remove(); stEl.remove(); vigEl.remove();
      if (!document.getElementById('@@-x-css')) document.head.append(h('style', { id: '@@-x-css' }, `
.@@ .@@-cv{cursor:pointer;touch-action:none}
.@@ .@@-flash.ok{background:radial-gradient(ellipse at 50% 55%,rgba(255,236,170,.36),rgba(255,226,140,.12) 60%,rgba(255,226,140,0))}
.@@ .@@-flash.bad{background:rgba(255,50,40,.24)}
.work.low:has(.@@-cv){animation:none;box-shadow:0 0 0 5px rgba(255,90,60,.55)}
.work.low:has(.@@-cv) #lowfx{display:none}
.work.low:has(.@@-fin){box-shadow:none}`));
      c.cleanup(() => { for (const k of ['@@-x-css', '@@-css']) { const e = document.getElementById(k); if (e) e.remove(); } });
      return { cv, g, R, TST, FIN: '@@-fin', off: () => [OX, OY], beginFrame, drawFx, sheetFx, flash2, burst2, ring, papers, party, boss, mk, G2, GX, RR, SHEET, glowOf, shake: v => { shk = Math.max(shk, v); } };
    })();
    const { cv, g, R, TST, mk, G2, GX, RR, burst2, ring, glowOf } = FX;
    const C = ODD_CONFIG, IMG = ODD_IMG, PM = ODD_META.prop, GM = ODD_META.bg, W = 852, H = 548, AS = (C.ANIMATION_SPEED || 1) * (C.GAME_SPEED || 1), INK = '#1a1420';
    const need = c.relax ? C.RELAXED_WAKE_TARGET : C.WAKE_TARGET, LIM = c.relax ? C.RELAXED_SLEEP_LIMIT : C.SLEEP_LIMIT;
    if (!ODD_BAG.length) { ODD_BAG = shuffle(Object.keys(IMG.bg)); if (ODD_BAG[0] === ODD_LAST_BG) ODD_BAG.push(ODD_BAG.shift()); }
    const bgId = TST && IMG.bg[TST.map] ? TST.map : C.RANDOM_BACKGROUND ? ODD_BAG.shift() : 'sunset'; ODD_LAST_BG = bgId;
    const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), lerp = (a, b, k) => a + (b - a) * k, ease = q => 1 - Math.pow(1 - cl(q), 3), back = q => { q = cl(q) - 1; return 1 + 2.7 * q * q * q + 1.7 * q * q; };
    const rnd = (a, b) => a + R() * (b - a), rpick = a => a[Math.floor(R() * a.length)], vr = (a, b) => a + Math.random() * (b - a);
    const hurEl = h('div', { style: 'position:absolute;inset:0;pointer-events:none;opacity:0;display:none;will-change:opacity;background:radial-gradient(ellipse at 50% 50%,rgba(255,40,40,0) 66%,rgba(255,40,40,.46) 100%)' }); cv.after(hurEl); let hurV = 0;

    /* ---------- 그림 불러오기(다 될 때까지 시계 정지 · 4초 넘으면 그냥 시작) ---------- */
    const load = src => new Promise(res => { const i = new Image(); i.onload = () => (i.decode ? i.decode().catch(() => {}) : Promise.resolve()).then(() => res(i)); i.onerror = () => res(null); i.src = src; });
    const IM = { prop: {} }; c.pause(true);
    const seats = (C.RANDOM_SEATING ? shuffle(ODD_SEATING.slice()) : ODD_SEATING).filter(id => !C.EXCLUDED_EMPLOYEE_IDS.includes(id));
    const used = new Set(); seats.forEach(id => { const S = ODD_STYLE[id]; [S.desk, S.chair, S.laptop, S.mug].forEach(n => used.add(n)); S.props.forEach(([n]) => used.add(n)); });
    const needs = [load(IMG.bg[bgId]).then(i => { IM.bg = i; })]; used.forEach(n => needs.push(load(IMG.prop[n]).then(i => { IM.prop[n] = i; })));

    /* ---------- 배치: 책상 9개(3×3) · 복도 · 칸막이 ---------- */
    const COLX = [142, 426, 710], ROWB = [180, 294, 408], HEAD = 84, WALL = 506, HP = 300;
    const NAMES = {}; ODD_EMPLOYEES.forEach(e => { NAMES[e.id] = e.name; });
    const emps = seats.map((id, i) => { const S = ODD_STYLE[id], F = STAFF_FULL[id], col = i % 3, row = Math.floor(i / 3), sc = HP / F.h;
      return { i, id, name: NAMES[id], S, col, row, cx: COLX[col], B: ROWB[row], hx: (F.bust[0] + F.bust[2] / 2) * sc, w: Math.ceil(F.w * sc), K: null, W: null, desk: null, chair: null, nose: F.h * .305 * sc / 2, acts: Object.entries(S.acts),
        st: 'work', act: 'type', actT: 0, actDur: rnd(.8, 3), ph: C.RANDOM_IDLE_PHASE ? rnd(0, 6) : 0, z: -1, preT: 0, tired: S.tired[0], pose: S.sleep[0], wakeT: 9, huh: 0, line: '', lineT: 0, rest: rnd(.4, 2.2), caughtT: 0, slept: 0, woke: 0, actsSeen: new Set(['type']),
        shock: 0, dark: 0, lamp: 1, mon: 1, flash: 0, bitT: Math.random(), tool: 0, dy: 0, dx: 0, okT: 0 }; });
    if (TST && TST.staff) { const e = emps.find(q => q.id === TST.staff); if (e) { e.first = true; e.rest = 0; } }
    emps.forEach(e => needs.push(new Promise(res => staffParts(e.id, HP, p => { const F = STAFF_FULL[e.id], s = HP / F.h, ax = Math.round(F.cx * s) + 2, k = document.createElement('canvas'); k.width = e.w + 6; k.height = HP + 2; const q = k.getContext('2d');
      q.drawImage(p.l.c, ax + p.l.x, HP + p.l.y); q.drawImage(p.r.c, ax + p.r.x, HP + p.r.y); q.drawImage(p.u.c, ax + p.u.x, HP + p.u.y); e.K = k; e.hx += 2;
      const wk = document.createElement('canvas'); wk.width = k.width; wk.height = k.height; const o = wk.getContext('2d'); o.drawImage(k, 0, 0); o.globalCompositeOperation = 'source-in'; o.fillStyle = '#fffbe6'; o.fillRect(0, 0, wk.width, wk.height); e.W = wk; res(); }))));

    /* ---------- 소리(전용 · 공통 음소거 따름 · 동시에 너무 많이 나지 않게) ---------- */
    const noise = (sec, type, f, vol, qq = 1, when = 0) => { if (opt.muted || !actx) return; try {
      const n = Math.floor(actx.sampleRate * sec), b = actx.createBuffer(1, n, actx.sampleRate), dd = b.getChannelData(0); for (let i = 0; i < n; i++) dd[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 1.4);
      const s = actx.createBufferSource(), fl = actx.createBiquadFilter(), gn = actx.createGain(); s.buffer = b; fl.type = type; fl.frequency.value = f; fl.Q.value = qq; gn.gain.value = vol; s.connect(fl).connect(gn).connect(out()); s.start(actx.currentTime + when); } catch (e) {} };
    const loops = new Set();
    const loopNoise = (type, f, q) => { if (opt.muted || !actx) return null; try {
      const n = Math.floor(actx.sampleRate * 2), b = actx.createBuffer(1, n, actx.sampleRate), dd = b.getChannelData(0); for (let i = 0; i < n; i++) dd[i] = Math.random() * 2 - 1;
      const s = actx.createBufferSource(), fl = actx.createBiquadFilter(), gn = actx.createGain(); s.buffer = b; s.loop = true; fl.type = type; fl.frequency.value = f; fl.Q.value = q; gn.gain.value = 0; s.connect(fl).connect(gn).connect(out()); s.start(); const L = { s, gn }; loops.add(L); return L; } catch (e) { return null; } };
    const lset = (L, v, tc = .1) => { if (!L) return; try { L.gn.gain.setTargetAtTime(v, actx.currentTime, tc); } catch (e) {} };
    c.cleanup(() => { loops.forEach(L => { try { L.gn.gain.value = 0; L.s.stop(); } catch (e) {} }); loops.clear(); });
    const last = {}, gate = (k, ms) => { const n = performance.now(); if (last[k] && n - last[k] < ms) return false; last[k] = n; return true; };
    const SND = {
      key: () => { if (gate('key', 70)) tone(1700 + Math.random() * 900, .012, 'square', .006); }, click: () => { if (gate('click', 120)) tone(2600, .01, 'square', .008); },
      paper: () => { if (gate('paper', 300)) noise(.16, 'bandpass', 3200, .03, .8); }, pen: () => { if (gate('pen', 260)) noise(.12, 'highpass', 4200, .012, .6); },
      ring: () => { if (gate('ring', 2500)) { tone(1320, .06, 'square', .008); tone(1320, .06, 'square', .008, .1); } },
      yawn: () => { if (!gate('yawn', 700)) return; noise(.5, 'bandpass', 700, .025, 2); try { const o = actx.createOscillator(), gn = actx.createGain(); o.type = 'sine'; o.frequency.setValueAtTime(520, actx.currentTime); o.frequency.exponentialRampToValueAtTime(260, actx.currentTime + .5); gn.gain.setValueAtTime(.012, actx.currentTime); gn.gain.linearRampToValueAtTime(0, actx.currentTime + .55); o.connect(gn).connect(out()); o.start(); o.stop(actx.currentTime + .6); } catch (e) {} },
      sleepy: () => { if (gate('sleepy', 400)) { tone(392, .12, 'sine', .026); tone(330, .16, 'sine', .024, .12); tone(262, .22, 'sine', .022, .26); tone(2300, .02, 'square', .008); } },
      snore: () => { if (gate('snore', 900)) noise(.45, 'lowpass', 260, .03, 3); },
      tool: k => { if (k === 0) { tone(2093, .5, 'sine', .045); tone(3140, .35, 'sine', .022); tone(2093, .3, 'sine', .03, .11); } else if (k === 1) { noise(.22, 'highpass', 5200, .05, .5); tone(1500, .05, 'sine', .02, .05); } else { tone(420, .09, 'sawtooth', .03); tone(560, .16, 'sawtooth', .034, .08); noise(.12, 'bandpass', 1500, .02, 1, .05); } },
      wake: k => { const f = 660 * Math.pow(1.045, Math.min(k, 14)); tone(f, .05, 'square', .032); tone(f * 1.5, .08, 'square', .028, .05); tone(f * 2, .1, 'triangle', .02, .1); noise(.05, 'highpass', 3000, .02); },
      quick: () => { [1319, 1760, 2349].forEach((f, i) => tone(f, .07, 'triangle', .026, .06 + i * .045)); }, close: () => { tone(300, .1, 'triangle', .03); tone(900, .14, 'triangle', .024, .08); },
      chair: () => { noise(.06, 'lowpass', 500, .05, 1, .28); tone(130, .06, 'triangle', .04, .28); }, boot: () => { tone(880, .04, 'sine', .014, .32); tone(1320, .06, 'sine', .014, .38); },
      resume: () => { for (let i = 0; i < 6; i++) tone(1800 + Math.random() * 700, .012, 'square', .008, .2 + i * .05); }, huh: () => { tone(500, .07, 'triangle', .03); tone(740, .1, 'triangle', .03, .07); tone(180, .14, 'square', .026, .02); },
      miss: () => { if (gate('miss', 90)) tone(240, .03, 'triangle', .02); }, step: () => { if (gate('step', 200)) noise(.05, 'lowpass', 320, .02); }, sus: () => { if (gate('sus', 1200)) { tone(587, .09, 'triangle', .025); tone(554, .12, 'triangle', .025, .1); } },
      warn: () => { if (gate('warn', 330)) { tone(1100, .06, 'square', .018); tone(1100, .05, 'square', .012, .1); } }, phase: k => { [392, 523, 659, 784].slice(0, k + 1).forEach((f, i) => tone(f, .12, 'square', .03, i * .09)); noise(.3, 'bandpass', 1200, .02, .7); },
      caught: () => { tone(220, .18, 'sawtooth', .04); tone(165, .3, 'sawtooth', .04, .15); noise(.25, 'lowpass', 900, .05); noise(.7, 'lowpass', 420, .1, .6, .12); tone(62, .5, 'sawtooth', .05, .12); }, time: () => { [988, 740, 988, 740].forEach((f, i) => tone(f, .09, 'square', .03, i * .1)); tone(196, .4, 'sawtooth', .03, .45); },
      win: () => { [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, .14, 'triangle', .045, .06 + i * .08)); tone(131, .5, 'sine', .06, .1); }, clap: () => { for (let i = 0; i < 20; i++) noise(.035, 'bandpass', 1300 + Math.random() * 1500, .05, .8, .35 + i * .065 + Math.random() * .04); }, stamp: () => { tone(120, .12, 'square', .07); noise(.08, 'lowpass', 700, .05); }, tick: () => { if (gate('tick', 900)) tone(3200, .006, 'square', .004); }
    };
    let amb = null;

    /* ---------- 미리 굽는 조각 ---------- */
    const FN = (q, px) => { q.font = `400 ${px}px 'Galmuri Display','Malgun Gothic',sans-serif`; };
    const tx = (q, s, x, y, px, col, al = 'center') => { FN(q, px); q.textAlign = al; q.textBaseline = 'middle'; q.fillStyle = col; q.fillText(s, x, y); };
    const mw = (() => { const q = mk(4, 4)[1]; return (s, px) => { FN(q, px); return q.measureText(s).width; }; })();
    const cache = new Map(), memo = (key, fn) => { let k = cache.get(key); if (!k) { k = fn(); cache.set(key, k); } return k; };
    const at = (k, x, y, a = 1, s = 1, sy) => { if (a <= .01) return; const w = k.width / 2 * s, hh = k.height / 2 * (sy || s); if (a < 1) g.globalAlpha = a; g.drawImage(k, x - w / 2, y - hh / 2, w, hh); g.globalAlpha = 1; };
    /* 외곽선 글자 한 장 */
    const word = (s, px, col, lw = 5, c2) => memo(['w', s, px, col, lw].join('|'), () => { const w = mw(s, px) + lw * 2 + 6, hh = px * 1.3 + lw * 2, [k, q] = mk(w, hh); FN(q, px); q.textAlign = 'center'; q.textBaseline = 'middle'; q.lineJoin = 'round'; q.strokeStyle = 'rgba(10,6,16,.35)'; q.lineWidth = lw + 1; q.strokeText(s, w / 2, hh / 2 + 2.5); q.strokeStyle = INK; q.lineWidth = lw; q.strokeText(s, w / 2, hh / 2); q.fillStyle = c2 ? G2(q, hh / 2 - px * .5, hh / 2 + px * .5, [col, c2]) : col; q.fillText(s, w / 2, hh / 2); return k; });
    /* 말풍선 한 장: side L=꼬리가 왼쪽, R=오른쪽 */
    const bubK = (s, side, bg = '#fffdf6', fg = '#1d1b22') => memo(['b', s, side, bg].join('|'), () => { const w = mw(s, 13) + 20, hh = 27, [k, q] = mk(w + 14, hh + 8); q.translate(7, 3); q.fillStyle = 'rgba(10,6,16,.3)'; q.beginPath(); q.roundRect(1, 3, w, hh, 9); q.fill(); RR(q, 0, 0, w, hh, 9, G2(q, 0, hh, ['#ffffff', bg]), INK, 2.4);
      const tX = side === 'L' ? 1 : w - 1, d = side === 'L' ? -7 : 7; q.beginPath(); q.moveTo(tX, hh / 2 - 5); q.lineTo(tX + d, hh / 2 + 3); q.lineTo(tX, hh / 2 + 6); q.fillStyle = bg; q.fill(); q.strokeStyle = INK; q.lineWidth = 2; q.stroke(); q.fillStyle = bg; q.fillRect(side === 'L' ? 1.4 : w - 3.4, hh / 2 - 4, 2.4, 9); tx(q, s, w / 2, hh / 2 + 1, 13, fg); return k; });
    const glowWarm = glowOf(255, 206, 120), glowBlue = glowOf(120, 190, 255), glowRed = glowOf(255, 64, 44), glowGold = glowOf(255, 224, 120), glowWhite = glowOf(255, 252, 236);
    /* Z 글자 세 크기 · Zz 구름 · … 구름 */
    const Zk = [15, 20, 27].map(px => { const [k, q] = mk(px + 10, px + 10); q.translate((px + 10) / 2, (px + 10) / 2); const p = px / 2 * .82, path = () => { q.beginPath(); q.moveTo(-p, -p); q.lineTo(p, -p); q.lineTo(-p, p); q.lineTo(p, p); }; q.lineJoin = 'round'; q.lineCap = 'round'; q.strokeStyle = '#101a44'; q.lineWidth = px * .22 + 5; path(); q.stroke(); q.strokeStyle = G2(q, -p, p, ['#ffffff', '#9fd0ff']); q.lineWidth = px * .22; path(); q.stroke(); return k; });
    const cloudOf = (cs, edge) => { const [k, q] = mk(74, 52), P = [[22, 27, 13], [37, 20, 15], [52, 27, 13], [37, 31, 14], [27, 32, 11], [47, 32, 11]]; q.fillStyle = edge; for (const [x, y, r] of P) { q.beginPath(); q.arc(x, y, r + 2.6, 0, 7); q.fill(); } for (const [x, y, r] of [[14, 45, 5.4], [7, 49, 3]]) { q.fillStyle = edge; q.beginPath(); q.arc(x, y, r, 0, 7); q.fill(); } q.fillStyle = G2(q, 6, 46, cs); for (const [x, y, r] of P) { q.beginPath(); q.arc(x, y, r, 0, 7); q.fill(); } for (const [x, y, r] of [[14, 45, 3.4], [7, 49, 1.4]]) { q.beginPath(); q.arc(x, y, r, 0, 7); q.fill(); } q.fillStyle = 'rgba(255,255,255,.75)'; q.beginPath(); q.ellipse(31, 13, 8, 3.4, -.4, 0, 7); q.fill(); return [k, q]; };
    let zzCloud, zzHot, dotCloud; const bakeClouds = () => { const z = (cs, edge, col) => { const [k, q] = cloudOf(cs, edge); tx(q, 'Z', 32, 29, 23, col); tx(q, 'z', 47, 32, 17, col); return k; }; zzCloud = z(['#f4faff', '#a9c8ff'], '#16245c', '#22399a'); zzHot = z(['#fff4ea', '#ffb49a'], '#5c1410', '#c02a1c');
      dotCloud = [1, 2, 3].map(n => { const [k, q] = cloudOf(['#fffbe8', '#e8d6a2'], '#5a4420'); q.fillStyle = '#6a4e1e'; for (let i = 0; i < n; i++) { q.beginPath(); q.arc(27 + i * 10, 28, 3, 0, 7); q.fill(); } return k; }); };
    /* 잠든 자리에 드리우는 푸른 밤빛 · 붉은 경고빛(가장자리가 부드럽게 사라짐) */
    const patchOf = (stops, w, hh) => { const [k, q] = mk(w, hh); q.scale(1, hh / w); const gr = q.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2); stops.forEach(([p, cc]) => gr.addColorStop(p, cc)); q.fillStyle = gr; q.fillRect(0, 0, w, w); return k; };
    const nightK = patchOf([[0, 'rgba(16,26,92,.66)'], [.5, 'rgba(14,22,82,.6)'], [.74, 'rgba(12,18,70,.34)'], [1, 'rgba(12,18,70,0)']], 270, 172), dozeK = patchOf([[0, 'rgba(90,60,20,.3)'], [.6, 'rgba(80,54,20,.2)'], [1, 'rgba(80,54,20,0)']], 230, 150), redK = patchOf([[0, 'rgba(255,60,40,0)'], [.42, 'rgba(255,60,40,.08)'], [.7, 'rgba(255,60,40,.5)'], [1, 'rgba(255,60,40,0)']], 280, 176);
    const spotK = [['255,240,190', .5], ['255,206,110', .6], ['255,120,80', .66]].map(([rgb, a]) => patchOf([[0, `rgba(${rgb},${a})`], [.55, `rgba(${rgb},${a * .7})`], [.8, `rgba(${rgb},${a * .3})`], [1, `rgba(${rgb},0)`]], 190, 130));
    const beamK = [['255,240,190', .55], ['255,206,110', .66], ['255,110,70', .74]].map(([rgb, a]) => { const [k, q] = mk(200, 70); for (let i = 0; i < 6; i++) { const u = 1 - i * .14; q.fillStyle = GX(q, 0, 200, [`rgba(${rgb},${a * .34})`, `rgba(${rgb},${a * .17})`, `rgba(${rgb},0)`]); q.beginPath(); q.moveTo(0, 35 - 6 * u); q.lineTo(200, 35 - 34 * u); q.lineTo(200, 35 + 34 * u); q.lineTo(0, 35 + 6 * u); q.fill(); } return k; });
    /* 번쩍 별 모양 · 충격 물결 */
    const flashK = ['#fff3b0', '#c4ecff', '#ffd0b0'].map((col, m) => { const [k, q] = mk(190, 150); q.translate(95, 75); for (const [r1, r2, cc] of [[92, 56, INK], [86, 53, m === 1 ? '#5ab8f0' : m === 2 ? '#ff9a5a' : '#ffc83a'], [70, 45, col], [54, 36, '#ffffff']]) { q.beginPath(); for (let i = 0; i < 28; i++) { const a = i * Math.PI / 14, r = i % 2 ? r2 : r1 * (i % 4 ? .86 : 1); q.lineTo(Math.cos(a) * r, Math.sin(a) * r * .76); } q.closePath(); q.fillStyle = cc; q.fill(); } return k; });
    const waveK = ['255,220,110', '120,206,255', '255,150,90', '255,84,60'].map(rgb => { const [k, q] = mk(160, 160), gr = q.createRadialGradient(80, 80, 34, 80, 80, 79); gr.addColorStop(0, `rgba(${rgb},0)`); gr.addColorStop(.6, `rgba(${rgb},.14)`); gr.addColorStop(.86, `rgba(${rgb},.9)`); gr.addColorStop(.92, 'rgba(255,255,255,.95)'); gr.addColorStop(1, `rgba(${rgb},0)`); q.fillStyle = gr; q.fillRect(0, 0, 160, 160); return k; });
    const starOf = col => { const [k, q] = mk(22, 22); q.translate(11, 11); for (const [cc, a1, a2] of [[col, 10.4, 2.4], ['#fff', 6, 1.4]]) { q.fillStyle = cc; q.beginPath(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, r = i % 2 ? a2 : a1; q.lineTo(Math.cos(a) * r, Math.sin(a) * r); } q.closePath(); q.fill(); } return k; }, STAR = ['#ffd84a', '#8fd6ff', '#ff9ab0', '#9af0a8'].map(starOf);
    const steamK = (() => { const [k, q] = mk(18, 34); q.lineCap = 'round'; for (const [w, a] of [[7, .1], [4.4, .2], [2.2, .42]]) { q.strokeStyle = `rgba(255,255,255,${a})`; q.lineWidth = w; q.beginPath(); q.moveTo(9, 31); q.bezierCurveTo(2, 24, 16, 17, 9, 10); q.quadraticCurveTo(6, 6, 9, 3); q.stroke(); } return k; })();
    const noseK = (() => { const [k, q] = mk(34, 34), gr = q.createRadialGradient(12, 11, 1, 17, 17, 15); gr.addColorStop(0, 'rgba(255,255,255,.95)'); gr.addColorStop(.4, 'rgba(196,232,255,.62)'); gr.addColorStop(1, 'rgba(110,180,240,.7)'); q.fillStyle = gr; q.beginPath(); q.arc(17, 17, 14.4, 0, 7); q.fill(); q.strokeStyle = '#2a5a9a'; q.lineWidth = 2; q.stroke(); q.fillStyle = '#fff'; q.beginPath(); q.ellipse(11.5, 10.5, 4, 2.6, -.7, 0, 7); q.fill(); return k; })();
    const dropK = (() => { const [k, q] = mk(10, 14); q.beginPath(); q.moveTo(5, 1); q.quadraticCurveTo(10, 8, 5, 13); q.quadraticCurveTo(0, 8, 5, 1); q.fillStyle = G2(q, 0, 14, ['#ffffff', '#5ab8f4']); q.fill(); q.strokeStyle = '#1e5a96'; q.lineWidth = 1.2; q.stroke(); return k; })();
    const bitK = ['#9fe4ff', '#ffffff', '#ffe28a'].map(cc => { const [k, q] = mk(8, 8); RR(q, 1, 1, 6, 6, 1.6, cc, 'rgba(20,24,50,.7)', 1.2); return k; });
    /* 깨우는 물건 셋: 탁상 종 · 분무기 · 확성기 (오른쪽을 보는 그림) */
    const toolK = [q => { q.fillStyle = INK; q.beginPath(); q.arc(26, 33, 17, Math.PI, 0); q.lineTo(46, 40); q.lineTo(6, 40); q.fill(); RR(q, 7, 37, 38, 8, 3, G2(q, 37, 45, ['#6a5a4a', '#3a2c22']), INK, 2.4); q.fillStyle = GX(q, 10, 42, ['#fff0a8', '#f2b52e', '#a8660e']); q.beginPath(); q.arc(26, 34, 14.6, Math.PI, 0); q.lineTo(41, 37); q.lineTo(11, 37); q.fill(); RR(q, 23, 12, 6, 7, 3, '#ffe28a', INK, 2.2); q.fillStyle = 'rgba(255,255,255,.8)'; q.beginPath(); q.ellipse(19, 27, 2.6, 6, .5, 0, 7); q.fill(); },
      q => { RR(q, 9, 22, 24, 25, 6, G2(q, 22, 47, ['#bfeaff', '#4aa6e6', '#2670b8']), INK, 2.6); RR(q, 15, 14, 12, 9, 2, '#f2f4f8', INK, 2.4); RR(q, 13, 6, 26, 9, 3, G2(q, 6, 15, ['#ff8a7a', '#d23a32']), INK, 2.4); q.strokeStyle = INK; q.lineWidth = 5.4; q.lineCap = 'round'; q.beginPath(); q.moveTo(32, 16); q.lineTo(35, 24); q.stroke(); q.strokeStyle = '#ff9a8a'; q.lineWidth = 2.4; q.stroke(); q.fillStyle = 'rgba(255,255,255,.7)'; q.beginPath(); q.roundRect(12.6, 26, 4, 16, 2); q.fill(); },
      q => { q.beginPath(); q.moveTo(8, 20); q.lineTo(22, 18); q.lineTo(43, 6); q.lineTo(43, 42); q.lineTo(22, 30); q.lineTo(8, 28); q.closePath(); q.fillStyle = G2(q, 6, 42, ['#fff4ea', '#ff9a5a', '#d2541e']); q.strokeStyle = INK; q.lineWidth = 3; q.lineJoin = 'round'; q.fill(); q.stroke(); RR(q, 4, 18, 8, 12, 3, '#4a5468', INK, 2.4); RR(q, 17, 29, 7, 15, 3, '#4a5468', INK, 2.4); q.beginPath(); q.ellipse(43, 24, 4.4, 18, 0, 0, 7); q.fillStyle = '#7a2a0e'; q.fill(); q.stroke(); }].map(fn => { const [k, q] = mk(52, 52); fn(q); return k; });

    /* ---------- 책상 한 자리: 그림자 · Blender 책상 · 소품 · 노트북 · 이름표 · 스탠드(한 장으로 구움) ---------- */
    const TINT = GM.tint[bgId], tintOn = (q, w, hh, k = 1) => { if (!TINT) return; q.save(); q.setTransform(1, 0, 0, 1, 0, 0); q.globalCompositeOperation = 'source-atop'; q.fillStyle = `rgba(${TINT[0]},${TINT[1]},${TINT[2]},${TINT[3] * k})`; q.fillRect(0, 0, w * 2, hh * 2); q.restore(); };
    const DX = 122, DY = 52, spr = (q, n, x, y) => { const im = IM.prop[n]; if (im) { q.imageSmoothingEnabled = false; q.drawImage(im, Math.round(x), Math.round(y), im.width * 2, im.height * 2); q.imageSmoothingEnabled = true; } };
    const propXY = (n, x, y) => { const m = PM[n], b = m && m.base ? m.base[0] : [0, 0]; return [x - Math.round(b[0]) * 2, y - Math.round(b[1]) * 2]; };
    const bakeSeat = e => { const [k, q] = mk(DX * 2, 122); e.desk = k; q.translate(DX, DY); const S = e.S, sh = (x, y, rx, ry, a) => { q.fillStyle = `rgba(16,8,6,${a})`; q.beginPath(); q.ellipse(x, y, rx, ry, 0, 0, 7); q.fill(); };
      sh(0, 55, 116, 9, .16); sh(0, 54, 108, 6, .2); spr(q, S.desk, -106, -4);
      q.fillStyle = GX(q, -104, 104, ['rgba(255,255,255,.05)', 'rgba(255,255,255,.26)', 'rgba(255,255,255,.04)']); q.fillRect(-102, -1, 204, 3); q.fillStyle = G2(q, 19, 26, ['rgba(20,8,4,.34)', 'rgba(20,8,4,0)']); q.fillRect(-100, 20, 200, 6);
      for (const [n, dx] of S.props) { const m = PM[n]; sh(dx * 2 + 2, 14, m.w * .9, 3.4, .22); const [x, y] = propXY(n, dx * 2, 14); spr(q, n, x, y); }
      sh(0, 18, 25, 4.5, .28); const lm = PM[S.laptop]; spr(q, S.laptop, -lm.w, 12 - Math.round(lm.base[0][1]) * 2);
      /* 스탠드 */
      q.lineCap = 'round'; q.lineJoin = 'round'; sh(97, 12, 13, 3.4, .28); const arm = (w, cc) => { q.strokeStyle = cc; q.lineWidth = w; q.beginPath(); q.moveTo(97, 8); q.lineTo(103, -18); q.lineTo(90, -34); q.stroke(); }; arm(6, INK); arm(2.8, '#8a96ac'); RR(q, 86, 5, 22, 6, 3, G2(q, 5, 11, ['#6a768e', '#343c50']), INK, 2.2);
      q.save(); q.translate(86, -33); q.rotate(.32); q.beginPath(); q.moveTo(-5, -8); q.lineTo(5, -8); q.lineTo(13, 6); q.lineTo(-13, 6); q.closePath(); q.fillStyle = G2(q, -8, 6, ['#5a86c8', '#2c4a86']); q.strokeStyle = INK; q.lineWidth = 2.6; q.fill(); q.stroke(); q.fillStyle = 'rgba(255,255,255,.4)'; q.beginPath(); q.moveTo(-3, -5); q.lineTo(0, -5); q.lineTo(-4, 3); q.lineTo(-8, 3); q.fill(); q.restore();
      tintOn(q, DX * 2, 122);
      /* 이름표(좌석 번호 = 숫자키) */
      RR(q, -104, 20, 62, 19, 4, '#fbf6e9', INK, 2.4); q.save(); q.beginPath(); q.roundRect(-103, 21, 60, 17, 3); q.clip(); q.fillStyle = G2(q, 20, 39, ['#fffdf4', '#e9dfc6']); q.fillRect(-104, 20, 62, 19); q.fillStyle = G2(q, 20, 39, ['#41588a', '#223256']); q.fillRect(-104, 20, 18, 19); q.restore(); tx(q, String(e.i + 1), -94.5, 30.5, 14, '#ffe9a8'); tx(q, e.name, -64.5, 30.5, 12.5, INK);
      const [ck, cq] = mk(76, 102); spr(cq, S.chair, 2, 2); tintOn(cq, 76, 102); e.chair = ck; };
    /* 스탠드 켜진 모습 · 숫자칸 강조 */
    const lampOn = (() => { const [k, q] = mk(150, 96); q.translate(100, 22); q.save(); q.translate(-14, 0); const gr = q.createLinearGradient(0, 4, -26, 58); gr.addColorStop(0, 'rgba(255,232,150,.62)'); gr.addColorStop(1, 'rgba(255,224,130,0)'); q.fillStyle = gr; q.beginPath(); q.moveTo(-12, 2); q.lineTo(12, 10); q.lineTo(20, 60); q.lineTo(-74, 54); q.closePath(); q.fill(); q.rotate(.32); q.fillStyle = '#fffbd8'; q.beginPath(); q.ellipse(0, 7, 11, 3.6, 0, 0, 7); q.fill(); q.restore(); q.drawImage(glowWarm, -52, -34, 76, 76); return k; })();
    const numHot = memo('numhot', () => { const [k, q] = mk(30, 31); for (const [w, a] of [[9, .2], [6, .4], [3, 1]]) { q.strokeStyle = `rgba(255,220,90,${a})`; q.lineWidth = w; q.beginPath(); q.roundRect(6, 6, 18, 19, 4); q.stroke(); } return k; });

    /* ---------- 사무실 한 장(사방 12px 넓게) ---------- */
    const PAD = 12; let ROOM = null, FRONT = null;
    const LIGHT = { day: ['rgba(255,252,232,.2)', 'rgba(255,255,240,0)'], sunset: ['rgba(255,170,96,.3)', 'rgba(255,150,90,0)'], night: ['rgba(150,176,255,.13)', 'rgba(120,150,255,0)'], rain: ['rgba(190,214,240,.14)', 'rgba(170,200,240,0)'], winter: ['rgba(214,232,255,.22)', 'rgba(200,224,255,0)'] }[bgId];
    const PANES = []; for (const k of [0, 1, 2]) for (const [x, y, w, hh] of [[76, 38, 66, 14], [146, 38, 60, 14], [76, 54, 66, 21], [146, 54, 60, 21]]) PANES.push([x + k * 284, y, w, hh]);
    const bakeRoom = () => { const [k, q] = mk(W + PAD * 2, H + PAD * 2); ROOM = k; q.translate(PAD, PAD); q.imageSmoothingEnabled = false; if (IM.bg) { q.drawImage(IM.bg, -PAD, -PAD, W + PAD * 2, H + PAD * 2); q.drawImage(IM.bg, 0, 0, W, H);
        /* 자리에 가려지던 벽 명판은 옆 벽 무늬로 메우고, 회사 이름은 칸막이에 새김 */
        q.drawImage(IM.bg, 236, 49, 20, 13, 382, 98, 40, 26); q.drawImage(IM.bg, 236, 49, 20, 13, 422, 98, 40, 26); q.drawImage(IM.bg, 236, 49, 6, 13, 462, 98, 12, 26); } else { q.fillStyle = '#3a3040'; q.fillRect(-PAD, -PAD, W + 24, H + 24); }
      q.imageSmoothingEnabled = true; tintOn(q, W + PAD * 2, H + PAD * 2, 1);
      /* 창에서 바닥으로 비스듬히 드는 빛 · 천장 등 아래 빛 */
      for (const x of COLX) { q.fillStyle = G2(q, 82, 470, [LIGHT[0], LIGHT[1]]); for (const [a, b] of [[0, 60], [10, 44]]) { q.beginPath(); q.moveTo(x - 66 + a, 82); q.lineTo(x + 66 - a, 82); q.lineTo(x + 66 - a + b, 470); q.lineTo(x - 66 + a - 30 + b, 470); q.fill(); } q.fillStyle = G2(q, 6, 60, ['rgba(255,250,220,.36)', 'rgba(255,250,220,0)']); q.beginPath(); q.moveTo(x - 46, 6); q.lineTo(x + 46, 6); q.lineTo(x + 92, 60); q.lineTo(x - 92, 60); q.fill(); }
      q.fillStyle = G2(q, 140, 175, ['rgba(20,8,4,.3)', 'rgba(20,8,4,0)']); q.fillRect(-PAD, 146, W + 24, 30);
      /* 복도 카펫 */
      q.fillStyle = G2(q, 462, WALL, ['#3c4a6e', '#27314e']); q.fillRect(-PAD, 464, W + 24, 60); q.fillStyle = 'rgba(255,255,255,.05)'; for (let x = -10; x < W + 12; x += 16) q.fillRect(x, 464, 8, 50); q.fillStyle = '#d2a64a'; q.fillRect(-PAD, 468, W + 24, 2); q.fillStyle = 'rgba(8,8,20,.4)'; q.fillRect(-PAD, 462, W + 24, 3);
      if (bgId === 'winter') { q.strokeStyle = '#2c4a34'; q.lineWidth = 2; q.beginPath(); for (let i = 0; i < 27; i++) { const x = 8 + i * 32.2, y = 11 + Math.sin(i / 27 * Math.PI * 6) * 4; i ? q.lineTo(x, y) : q.moveTo(x, y); } q.stroke(); }
      /* 네 귀퉁이를 살짝 어둡게 */
      const gr = q.createRadialGradient(W / 2, H * .5, 250, W / 2, H * .5, 580); gr.addColorStop(0, 'rgba(10,6,20,0)'); gr.addColorStop(1, `rgba(10,6,20,${bgId === 'night' ? .5 : .34})`); q.fillStyle = gr; q.fillRect(-PAD, -PAD, W + 24, H + 24); };
    /* 칸막이(맨 앞): 계기판이 여기 붙음 */
    const plateOf = (q, x, y, w, hh) => { RR(q, x, y, w, hh, 7, G2(q, y, y + hh, ['#141b30', '#232d4c']), '#0c1020', 2.4); q.strokeStyle = 'rgba(160,196,255,.26)'; q.lineWidth = 1.2; q.beginPath(); q.roundRect(x + 2.4, y + 2.4, w - 4.8, hh - 4.8, 5); q.stroke(); };
    const P1 = [10, 512, 336, 32], P2 = [452, 512, 216, 32], P3 = [742, 512, 100, 32];
    const bakeFront = () => { const [k, q] = mk(W + PAD * 2, 60); FRONT = k; q.translate(PAD, 4 - WALL); q.fillStyle = 'rgba(6,6,16,.34)'; q.fillRect(-PAD, WALL - 4, W + 24, 4); q.fillStyle = G2(q, WALL, H + 8, ['#7484a6', '#4c5a7a', '#38435e']); q.fillRect(-PAD, WALL, W + 24, 56); q.fillStyle = 'rgba(255,255,255,.06)'; for (let x = -12; x < W + 12; x += 6) q.fillRect(x, WALL, 2, 56); q.fillStyle = G2(q, WALL - 1, WALL + 5, ['#ffffff', '#b8c4d8', '#7c8aa6']); q.fillRect(-PAD, WALL - 1, W + 24, 5); q.fillStyle = INK; q.fillRect(-PAD, WALL - 2.4, W + 24, 1.6);
      for (const x of [351, 440]) { q.fillStyle = GX(q, x, x + 7, ['#dfe6f0', '#8a98b2']); q.fillRect(x, WALL - 2, 7, 56); q.fillStyle = INK; q.fillRect(x - 1, WALL - 2, 1, 56); q.fillRect(x + 7, WALL - 2, 1, 56); }
      plateOf(q, ...P1); plateOf(q, ...P2); plateOf(q, ...P3); RR(q, 366, 514, 68, 27, 4, G2(q, 514, 541, ['#f6dc92', '#b8862e']), '#3a2408', 2.4); tx(q, '지력상사', 400, 528.5, 14, '#3a2408'); };

    /* ---------- 계기판(값이 바뀔 때만 다시 구움) ---------- */
    const pipX = k => P1[0] + 336 - 12 - (need - k) * (138 / need), pipW = 138 / need - 2.2;
    let hudK = null, hudN = -1, tmK = null, tmS = -1, phK = null, phN = -1;
    const bakeHud = () => { hudN = n; const [k, q] = mk(336, 32); q.translate(-P1[0], -P1[1]); hudK = k; RR(q, 17, 517, 26, 22, 5, G2(q, 517, 539, ['#7fb4ff', '#3458c4']), '#0c1020', 2); tx(q, 'Zz', 30, 528.5, 14, '#fff'); tx(q, '깨운 횟수', 50, 528.5, 15, '#ffffff', 'left'); tx(q, String(n), 146, 528.5, 21, '#ffd84a', 'right'); tx(q, '/ ' + need, 150, 528.5, 15, '#b9c6e6', 'left');
      for (let i = 0; i < need; i++) { const x = pipX(i), on = i < n; RR(q, x, 520, pipW, 16, 2, on ? G2(q, 520, 536, ['#fff0a0', '#f2a92e']) : '#0d1326', on ? '#7a4a08' : '#46567e', 1.4); if (on) { q.fillStyle = 'rgba(255,255,255,.7)'; q.fillRect(x + 1.4, 522, Math.max(1, pipW - 4), 3); } } };
    const phaseCap = () => c.relax ? C.RELAXED_MAX_SLEEPING_EMPLOYEES : n >= C.PHASE_C_AT ? 3 : n >= C.PHASE_B_AT ? 2 : 1;
    const phaseName = () => c.relax ? '완화 · 한 명씩' : n >= C.PHASE_C_AT ? '후반 · 최대 3명' : n >= C.PHASE_B_AT ? '중반 · 최대 2명' : '초반 · 한 명씩';
    const bakePhase = () => { phN = phaseCap(); const [k, q] = mk(216, 32); phK = k; for (let i = 0; i < 3; i++) { const on = i < phN, x = 18 + i * 19; q.beginPath(); q.arc(x, 16, 7.4, 0, 7); q.fillStyle = on ? '#ffd84a' : '#2c385a'; q.fill(); q.beginPath(); q.arc(x + 4, 13, 6.4, 0, 7); q.fillStyle = '#1b2440'; q.fill(); } tx(q, phaseName(), 74, 16.5, 15, '#ffe9b0', 'left'); };
    const bakeTime = s => { tmS = s; const hot = s <= 10 && !done, [k, q] = mk(100, 32); tmK = k; const cc = kind === 'time' || hot ? '#ff8a72' : '#dff0ff'; q.strokeStyle = cc; q.lineWidth = 2.2; q.beginPath(); q.arc(17, 16, 7, 0, 7); q.stroke(); q.beginPath(); q.moveTo(17, 11.6); q.lineTo(17, 16); q.lineTo(20.4, 17.6); q.stroke(); tx(q, `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`, 62, 17, 20, cc); };

    /* ---------- 상태 ---------- */
    let n = 0, t = 0, next = 1.1, done = false, result = '', started = false, caughtE = null, kind = '', why = '', endT = 0, streak = 0, best = 0, quicks = 0, wrongs = 0, combT = 9, band = null, card = null, rt = 0, bootT = 0, evI = 0;
    const pops = [], bits = [], waves = [], comets = [], stars = [], bolts = [];
    const boss = { x: 120, dir: 1, st: 'walk', tx: 420, t: 0, face: 'idle', look: 0, lookDur: 1, bub: '', bubT: 0, lineT: rnd(3, 6), susSaid: false, mark: '', ax: 200, ay: 452, up: 0, ft: 0 };
    const busy = () => emps.filter(e => e.st === 'pre' || e.z >= 0).length;
    const say = (s, d) => { boss.bub = s; boss.bubT = d || 1.8; };
    const pickAct = e => { if (!C.RANDOM_WORK_ACTION) return 'type'; let tot = 0; e.acts.forEach(([, w]) => { tot += w; }); let r = R() * tot; for (const [a, w] of e.acts) { if ((r -= w) <= 0) return a === e.act && R() < .6 ? pickAct(e) : a; } return e.acts[0][0]; };
    const ACT_LEN = { coffee: [2.4, 2.8], stretch: [1.4, 1.8], phone: [2.6, 3.6], headset: [2.4, 3.6], flip: [1.8, 2.8], read: [1.8, 3.4], tablet: [2, 3.4], files: [1.6, 2.4], calc: [1.4, 2.6], write: [1.6, 3], mouse: [1.2, 2.6], type: [1.2, 3.4], fast: [1.2, 2.8] };
    const nextAct = e => { const a = pickAct(e); e.act = a; e.actT = 0; const L = ACT_LEN[a] || [.8, 4]; e.actDur = cl(rnd(L[0], L[1]), .8, 4); e.actsSeen.add(a); if (a === 'phone') SND.ring(); };
    const pop = (s, x, y, px, col, c2, life) => pops.push({ k: word(s, px, col, 5, c2), x, y, t: 0, life: life || .8 });
    const wave = (x, y, k, r, dur) => { if (waves.length < 12) waves.push({ x, y, k, r, t: 0, dur: dur || .45, row: ROWB.findIndex(b => y < b) }); };
    const spray = (x, y, k, m, sp, up = 0) => { for (let i = 0; i < m && stars.length < 90; i++) { const a = Math.random() * 6.283, v = sp * (.4 + Math.random() * .7); stars.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - up, k, s: vr(.5, 1.1), t: 0, life: vr(.5, .9) }); } };
    const LINES = ['헉!', '안 잤어요!', '일하는 중!', '네, 네!', '살았다…', '고마워요!'];
    const setBand = (a, b, k) => { const [cv2, q] = mk(436, 54), w1 = mw(a, 22), w2 = mw(b, 15), cc = [['#7fb4ff', '#2f50b4'], ['#ffd86a', '#d8821e'], ['#ff9a72', '#c23420']][k - 1]; q.fillStyle = 'rgba(8,6,20,.4)'; q.beginPath(); q.roundRect(6, 9, 426, 42, 10); q.fill(); RR(q, 4, 4, 426, 42, 10, G2(q, 4, 46, cc), INK, 3); q.fillStyle = 'rgba(255,255,255,.28)'; q.fillRect(9, 7, 416, 9); const tot = w1 + 14 + w2, x0 = 217 - tot / 2 + 0; q.lineJoin = 'round'; FN(q, 22); q.textBaseline = 'middle'; q.textAlign = 'left'; q.strokeStyle = INK; q.lineWidth = 5; q.strokeText(a, x0, 26); q.fillStyle = '#fff'; q.fillText(a, x0, 26); FN(q, 15); q.lineWidth = 4; q.strokeText(b, x0 + w1 + 14, 27); q.fillStyle = '#fff6d2'; q.fillText(b, x0 + w1 + 14, 27); band = { k: cv2, t: 0, life: 1.9 }; };

    /* ---------- 깨우기 · 헛누름 ---------- */
    const wake = (i, how) => {
      const e = emps[i]; if (!e || done || !started || c.over) return;
      if (e.z >= 0) {
        const z = e.z, fr = z / LIM, tk = evI++ % 3; e.z = -1; e.st = 'wake'; e.wakeT = 0; e.woke++; e.rest = rnd(C.RESLEEP_MIN, C.RESLEEP_MAX); n++; streak++; best = Math.max(best, streak); combT = 0;
        const quick = z < 1, close = fr > .8, sx = e.col === 2 ? e.cx + 85 : e.cx + 88, hy = e.B - 46; if (quick) quicks++; e.quick = quick; e.tool = tk; e.flash = 1; e.line = LINES[Math.floor(Math.random() * LINES.length)];
        SND.wake(n); SND.tool(tk); SND.chair(); SND.boot(); if (quick) SND.quick(); else if (close) SND.close(); buzz(18, .35);
        wave(e.cx, hy, tk, 116, .5); wave(e.cx, hy, tk === 1 ? 1 : 0, 58, .34); for (const s of [-1, 1]) { spray(e.cx + s * 46, hy - 6, tk === 1 ? 1 : 0, quick ? 6 : 4, 120, 40); burst2(e.cx + s * 48, hy, 6, tk === 1 ? '#a8e2ff' : '#ffe08a', 120); }
        if (tk === 1) for (let k = 0; k < 14; k++) bits.push({ k: dropK, x: e.cx - 48, y: hy - 6, vx: vr(120, 260), vy: vr(-90, 40), g: 420, t: 0, life: vr(.35, .6), s: vr(.6, 1.1) });
        for (let k = 0; k < 5; k++) bits.push({ k: dropK, x: e.cx + 8, y: e.B - HEAD + e.dy + e.nose, vx: vr(-70, 70), vy: vr(-80, 10), g: 300, t: 0, life: .4, s: .55 });   // 터진 콧방울
        pop(quick ? '즉시 기상!' : close ? '아슬아슬!' : '번쩍!', sx, e.B - 58, quick || close ? 17 : 21, quick ? '#fff6b0' : close ? '#ffd8b0' : '#ffffff', quick ? '#ffb92e' : close ? '#ff7a3a' : '#ffe07a', .64); if (streak >= 2) pop(streak + '연속', sx, e.B - 34, 15, '#c9f0ff', '#6ec6ff', .64);
        comets.push({ x0: e.cx, y0: hy, k: n - 1, t: 0 }); FX.shake(quick ? 2 : 3);
        if (!c.relax && n < need && (n === C.PHASE_B_AT || n === C.PHASE_C_AT)) { const p = phaseCap(); setBand(p === 2 ? '중반 돌입!' : '후반 돌입!', `이제 최대 ${p}명이 함께 졸아요`, p); SND.phase(p); }
        else if (n === need - 1) { setBand('마지막 한 번!', '한 명만 더 깨우면 끝나요', 3); SND.phase(3); }
        if (n >= need) winNow();
      } else if (e.st !== 'wake' && e.huh <= 0 && e.st !== 'caught') {
        e.huh = C.CONFUSED_TIME; e.line = rpick(e.S.lines); streak = 0; combT = 9; wrongs++; c.penalty(C.WRONG_CLICK_PENALTY); SND.huh(); FX.shake(2.4);
        const s = e.col === 2 ? 1 : -1; pop(`−${C.WRONG_CLICK_PENALTY}초`, e.cx + s * 70, e.B - 52, 22, '#ffb0a0', '#ff4a34', 1); wave(e.cx, e.B - 44, 3, 60, .36); burst2(e.cx, e.B - 60, 7, '#ff8a72', 90); if (!boss.mark && boss.bubT <= 0) say('음? 무슨 소리지?', 1.2); timeCheck();
      }
    };
    const fin = () => { c.pause(true); cv.classList.add(FX.FIN); band = null; endT = 0; hurV = 0; lset(amb, 0, .3); };
    const winNow = () => { done = true; result = 'win'; fin(); emps.forEach(e => { if (e.z >= 0) { e.z = -1; e.st = 'wake'; e.wakeT = 0; } else if (e.st === 'pre') { e.st = 'work'; e.act = 'type'; } e.huh = 0; }); pops.length = 0; boss.face = 'smug'; boss.mark = ''; say('다들 열심이군.', 9); SND.win(); SND.clap(); why = ''; };
    const mkCard = (title, big, l1, tip, red) => { const [k, q] = mk(306, 176); q.translate(5, 5); q.fillStyle = 'rgba(6,4,16,.42)'; q.beginPath(); q.roundRect(4, 6, 292, 160, 12); q.fill(); RR(q, 0, 0, 292, 160, 12, G2(q, 0, 160, ['#fffdf4', '#f0e4cc']), INK, 3.4); q.save(); q.beginPath(); q.roundRect(1.6, 1.6, 288.8, 156.8, 10.6); q.clip(); q.fillStyle = G2(q, 0, 38, red ? ['#ea5a48', '#a82420'] : ['#5f78c4', '#34488a']); q.fillRect(0, 0, 292, 38); q.fillStyle = 'rgba(255,255,255,.2)'; q.fillRect(0, 2, 292, 10); q.fillStyle = 'rgba(70,90,150,.12)'; q.fillRect(0, 118, 292, 42); q.restore(); tx(q, title, 146, 20.5, 19, '#fff'); tx(q, big, 146, 66, mw(big, 27) > 256 ? 23 : 27, red ? '#c02a1c' : '#2c428c'); tx(q, l1, 146, 98, 14.5, '#4b3b35'); tx(q, tip, 146, 139, 14, '#2c428c'); return k; };
    const caught = e => { done = true; result = 'caught'; kind = 'caught'; caughtE = e; fin(); bits.length = 0; stars.length = 0; pops.length = 0; waves.length = 0; comets.length = 0; e.st = 'caught'; e.caughtT = 0; SND.caught(); FX.flash2('bad'); FX.shake(9); boss.face = 'angry'; boss.mark = '!'; say('거기! 지금 자는 건가?', 9); boss.dir = e.cx > boss.x ? 1 : -1; emps.forEach(o => { if (o !== e && o.z < 0) o.shock = .8; });
      const others = emps.filter(o => o !== e && o.z >= 0).length; why = `${e.name} 님이 ${LIM}초를 내리 졸다가 지부장에게 들켰습니다.\n${others ? '여럿이 졸 때는 게이지가 많이 찬 사람부터 깨우세요.' : `게이지가 차기 전에 ${e.i + 1}번 자리를 누르면 됩니다.`}`;
      card = { k: mkCard(`${e.name} 님이 들켰어요!`, `${LIM}초 동안 쿨쿨`, `깨운 횟수 ${n} / ${need} · ${need - n}번 남음`, others ? '게이지가 많이 찬 사람부터!' : `Zz가 뜨면 ${e.i + 1}번 자리를 눌러요`, true), x: e.col === 0 ? 470 : e.col === 1 ? 676 : 300, y: e.row === 0 ? 300 : 210 };
      const x = e.cx, y = e.B - 60, mkB = () => { const p = [[x + vr(-40, 40), -14]]; for (let i = 1; i < 9; i++) p.push([lerp(p[0][0], x, i / 9) + vr(-26, 26), lerp(-14, y, i / 9)]); p.push([x, y]); return p; }; bolts.push({ p: mkB(), t: -.12 }, { p: mkB(), t: -.3 }); };
    const timeUp2 = () => { done = true; result = 'time'; kind = 'time'; fin(); pops.length = 0; SND.time(); FX.shake(4); boss.face = 'sus'; boss.mark = ''; say('벌써 시간이 다 됐군.', 9); why = `시간이 다 됐습니다. ${n}번 깨웠고 ${need - n}번이 모자랐습니다.\n${wrongs ? `엉뚱한 사람을 ${wrongs}번 눌러 ${wrongs * C.WRONG_CLICK_PENALTY}초를 잃었습니다.` : 'Zz 구름이 뜨자마자 누르면 시간이 남습니다.'}`;
      card = { k: mkCard('시간 끝! 0.0초', `${need - n}번 더 깨워야 했어요`, `깨운 횟수 ${n} / ${need}`, wrongs ? `헛누름 ${wrongs}번으로 ${wrongs * C.WRONG_CLICK_PENALTY}초를 잃었어요` : 'Zz 구름이 뜨자마자 눌러요', false), x: 426, y: 236 }; };
    const timeCheck = () => { if (!done && started && c.limit - c.elapsed() <= 56) timeUp2(); };

    /* ---------- 입력: 사람 둘레나 그 사람 책상을 누름(앞줄이 먼저) ---------- */
    const hitAt = (x, y) => { for (let i = emps.length - 1; i >= 0; i--) { const e = emps[i]; if (Math.abs(x - e.cx) <= 48 && y >= e.B - 94 && y <= e.B + 4) return i; } const z = emps.findIndex(e => e.z >= 0 && Math.abs(x - e.cx - 86) <= 40 && Math.abs(y - e.B + 76) <= 30); return z >= 0 ? z : emps.findIndex(e => e.z >= 0 && Math.abs(x - e.cx) <= 108 && y >= e.B - 4 && y <= e.B + 54); };   // Zz 구름 · 책상은 잠든 자리일 때만(헛누름 벌점은 사람을 눌렀을 때만)
    const okPtr = e => !((e.pointerType === 'touch' && !C.ENABLE_TOUCH) || ((e.pointerType === 'mouse' || !e.pointerType) && !C.ENABLE_MOUSE));
    c.on(cv, 'pointerdown', ev => { ev.preventDefault(); if (!okPtr(ev) || !started || done) return; const r = cv.getBoundingClientRect(), x = (ev.clientX - r.left) / r.width * W, y = (ev.clientY - r.top) / r.height * H, i = hitAt(x, y); ring(x, y, 24, '255,250,220'); burst2(x, y, 5, '#fff3c0', 60); if (i >= 0) wake(i, 'ptr'); else SND.miss(); });
    c.on(window, 'keydown', ev => { const m = /^(?:Digit|Numpad)([1-9])$/.exec(ev.code); if (!m) return; ev.preventDefault(); if (!C.ENABLE_KEYBOARD || ev.repeat) return; wake(+m[1] - 1, 'key'); });

    /* ---------- 갱신: 졸음 일정과 판정은 v4.9 와 같음 ---------- */
    const PRE = C.PRE_SLEEP, PRE_T = PRE[0] + PRE[1] + PRE[2], WAKE_LEN = C.WAKE_ANIM.reduce((a, b) => a + b, 0) * 1.6;
    const step = dt => {
      t += dt;
      if (!done) { next -= dt;
        if (next <= 0) { const free = emps.filter(e => e.st === 'work' && e.rest <= 0 && e.huh <= 0);
          if (busy() < phaseCap() && n + busy() < need && free.length) {
            const w = free.map(e => 1 / (1 + e.slept * 1.4)); let r = R() * w.reduce((a, b) => a + b, 0), e = free[0];
            if (C.RANDOM_SLEEP_EMPLOYEE) { for (let k = 0; k < free.length; k++) if ((r -= w[k]) <= 0) { e = free[k]; break; } } const f1 = free.find(q => q.first); if (f1) { e = f1; f1.first = false; }
            e.st = 'pre'; e.preT = 0; e.tired = rpick(e.S.tired); e.slept++; e.yawned = false; next = rnd(C.SLEEP_SPAWN_MIN, C.SLEEP_SPAWN_MAX) * (c.relax ? 1.2 : 1);
          } else next = .25; } }
      for (const e of emps) {
        e.rest -= dt; e.huh = Math.max(0, e.huh - dt); e.shock = Math.max(0, e.shock - dt); e.flash = Math.max(0, e.flash - dt * 5);
        if (e.st === 'work') { e.actT += dt; if (e.actT >= e.actDur) nextAct(e); }
        else if (e.st === 'pre') { e.preT += dt; if (e.preT >= PRE[0] && !e.yawned) { e.yawned = true; if (e.tired === 'yawn') SND.yawn(); }
          if (e.preT >= PRE_T && !done) { e.st = 'sleep'; e.z = 0; e.pose = C.RANDOM_SLEEP_POSE && R() < .3 ? rpick(e.S.sleep) : e.S.sleep[0]; SND.sleepy(); } }
        else if (e.st === 'sleep') { if (!done) { e.z += dt; if (e.z / LIM > .85) SND.warn(); if (e.z >= LIM) { e.z = LIM; caught(e); } } if (Math.random() < dt * .7) SND.snore(); }
        else if (e.st === 'wake') { e.wakeT += dt; if (e.wakeT >= WAKE_LEN) { e.st = 'work'; e.act = e.id === '04' ? 'fast' : 'type'; e.actT = 0; e.actDur = rnd(1.2, 2.2); SND.resume(); } }
        else if (e.st === 'caught') e.caughtT += dt;
        if (e.st === 'work' && e.huh <= 0 && !done) { const a = e.act; if ((a === 'type' || a === 'fast') && Math.random() < dt * (a === 'fast' ? 9 : 5)) SND.key(); else if (a === 'mouse' && Math.random() < dt * 1.5) SND.click(); else if ((a === 'flip' || a === 'files') && Math.random() < dt * .8) SND.paper(); else if (a === 'write' && Math.random() < dt * 1.2) SND.pen(); else if (a === 'calc' && Math.random() < dt * 4) SND.click(); }
        /* 자리의 빛: 스탠드 · 노트북 · 밤빛 */
        const nod = e.st === 'pre', q = e.preT, sl = e.st === 'sleep' || (e.st === 'caught' && e.caughtT < .5), lampT = sl ? 0 : nod ? (q < PRE[0] ? .8 : Math.sin(q * 23) + Math.sin(q * 37) > -.2 ? .62 : .16) : 1; e.lamp += (lampT - e.lamp) * Math.min(1, dt * (sl ? 9 : 22)); e.dark += ((sl ? 1 : 0) - e.dark) * Math.min(1, dt * (sl ? 6 : 16)); e.mon += ((sl ? 0 : nod ? .45 : 1) - e.mon) * Math.min(1, dt * 8);
        if (e.st === 'work' && !done && (e.bitT -= dt) <= 0) work(e);
      }
      bossStep(dt); if (boss.bubT > 0) boss.bubT -= dt; if (started && !done && Math.floor(t) !== Math.floor(t - dt)) SND.tick();
    };
    /* 일하는 티: 자판 불꽃 · 숫자 · 종이 · 전화 울림 */
    const work = e => { const a = e.act, B = e.B, cx = e.cx, px = k => { const p = e.S.props.find(q => q[0] === k); return p ? cx + p[1] * 2 : cx + 60; }, add2 = o => { if (bits.length < 90) bits.push(Object.assign({ t: 0, vx: 0, vy: -26, g: 0, life: .7, s: 1 }, o)); };
      if (a === 'calc') { e.bitT = .28; add2({ k: word(rpick2(['7', '3', '+', '9', '=', '5']), 12, '#fff3b8', 3), x: px('calculator') + vr(-7, 7), y: B + 2, vy: -30, life: .6 }); } else if (a === 'read' || a === 'flip' || a === 'write' || a === 'files') { e.bitT = a === 'flip' ? .7 : 1.1; add2({ sheet: evI + Math.floor(Math.random() * 3), x: cx - 60, y: B + 2, vx: 48, vy: -74, g: 150, life: .95 }); }
      else if (a === 'phone') { e.bitT = .5; add2({ arc: 1, x: px('phone'), y: B + 2, vy: 0, life: .5 }); } else if (a === 'coffee') { e.bitT = .5; add2({ k: steamK, x: px(e.S.mug), y: B - 12, vy: -22, life: .9, s: 1.25 }); } else if (a === 'stretch') { e.bitT = .4; add2({ k: STAR[0], x: cx + vr(-40, 40), y: B - 70, vy: -12, life: .5, s: .5 }); }
      else if (a === 'headset' || a === 'tablet') { e.bitT = .55; add2({ k: bitK[0], x: cx + vr(-30, 30), y: B - 12, life: .8, s: .8 }); } else { e.bitT = a === 'fast' ? .1 : .19; add2({ k: bitK[Math.floor(Math.random() * 3)], x: cx + vr(-20, 20), y: B - 10, vx: vr(-26, 26), vy: vr(-54, -30), g: 90, life: vr(.35, .6), s: vr(.55, .95) }); } }, rpick2 = a => a[Math.floor(Math.random() * a.length)];
    const bossStep = dt => { const B = boss; B.t += dt; let moving = false, gx, gy; const sl = emps.filter(e => e.z >= 0).sort((a, b) => b.z - a.z)[0], fr = sl ? sl.z / LIM : 0, go2 = (x, v) => { const d = x - B.x; if (Math.abs(d) < 2) return true; B.x += Math.sign(d) * Math.min(Math.abs(d), v * dt); B.dir = Math.sign(d); moving = true; return false; };
      if (result === 'win') { go2(426, 420); gx = 426; gy = 452; }
      else if (caughtE) { const tx2 = cl(caughtE.cx, 60, 792); go2(tx2, 640); gx = caughtE.cx; gy = caughtE.B - 34; }
      else if (result) { gx = B.x; gy = 452; }
      else if (C.ENABLE_BOSS_PATROL && C.ENABLE_BOSS_SUSPICION && sl && fr > .3) { B.face = fr > .8 ? 'angry' : 'sus'; B.mark = fr > .8 ? '!' : '?'; if (!B.susSaid) { B.susSaid = true; say(rpick2(ODD_BOSS_LINES.sus), 1.6); SND.sus(); } B.st = go2(sl.cx, C.BOSS_HURRY * 2) ? 'inspect' : 'walk'; }
      else { B.mark = ''; if (!sl) { B.susSaid = false; B.face = 'idle'; } if (C.ENABLE_BOSS_PATROL) { if (B.st === 'walk') { if (go2(B.tx, C.BOSS_WALK * 2)) { B.st = 'look'; B.t = 0; B.lookDur = vr(.9, 1.8); B.flipped = false; } } else { if (B.t > B.lookDur * .5 && !B.flipped) { B.flipped = true; B.dir = -B.dir; } if (B.t >= B.lookDur || B.st === 'inspect') { B.st = 'walk'; let q; do q = vr(60, 792); while (Math.abs(q - B.x) < 140); B.tx = q; } } } B.lineT -= dt; if (B.lineT <= 0 && !sl) { B.lineT = vr(6, 10); say(rpick2(ODD_BOSS_LINES.patrol), 1.8); } }
      /* 손전등 빛: 게이지만큼 그 자리로 다가감 */
      if (gx == null) { const ix = cl(B.x + B.dir * 84 + Math.sin(t * 1.7) * 26, 40, W - 40), k = sl ? cl((fr - .12) / .86) : 0; gx = lerp(ix, sl ? sl.cx : ix, k); gy = lerp(456, sl ? sl.B - 34 : 456, k); } const v = Math.min(1, dt * (caughtE ? 14 : 7)); B.ax += (gx - B.ax) * v; B.ay += (gy - B.ay) * v; B.fr = caughtE ? 1 : fr;
      if (moving) { B.ft += dt; if (B.ft > .26) { B.ft = 0; SND.step(); } } B.up = moving ? Math.round(Math.abs(Math.sin(t * 9)) * 3) : B.st === 'inspect' || B.st === 'look' ? 2 : 0; };

    /* ---------- 한 사람의 이번 프레임 자리(정수 칸) ---------- */
    const place = e => { const tt = t + e.ph; let y = 0, x = 0;
      if (result === 'win') { const u = endT - e.i * .07 - .15; y = u > 0 ? -Math.round(Math.abs(Math.sin(u * 5.2)) * 13) : 0; }
      else if (e.st === 'caught') { const u = e.caughtT; y = u < .5 ? 14 : u < .84 ? -Math.round(Math.sin((u - .5) / .34 * Math.PI) * 20) : 0; x = u > .84 && u < 1.6 ? (Math.floor(u * 22) % 2 ? 1 : -1) : 0; }
      else if (e.st === 'wake') { const u = e.wakeT; y = u < .3 ? Math.round(lerp(e.dy0 || 0, -22, Math.sin(u / .3 * Math.PI / 2))) : u < .5 ? -Math.round(22 * (1 - (u - .3) / .2)) : u < .66 ? -Math.round(Math.sin((u - .5) / .16 * Math.PI) * 5) : 0; }
      else if (e.st === 'sleep') { const fr = e.z / LIM, br = Math.sin(tt * 2.1) > 0 ? 1 : 0, base = 9 + Math.min(5, Math.floor(e.z * 2.4)); y = e.pose === 'nod' ? 6 + Math.floor(((tt * .9) % 1) * 9) : base + br; x = e.pose === 'tiltL' || e.pose === 'lean' ? -3 : e.pose === 'tiltR' ? 3 : 0; e.dy0 = y; }
      else if (e.st === 'pre') { const p = e.preT; if (p < PRE[0]) y = 1 + Math.floor(p * 2) % 2; else if (p < PRE[0] + PRE[1]) y = -2; else { const s = ((p - PRE[0] - PRE[1]) * 2.2) % 1; y = s < .8 ? Math.floor(s / .8 * 7) : 1; } }
      else if (e.shock > 0) y = -Math.round(Math.sin(e.shock / .8 * Math.PI) * 9); else if (e.huh > 0) { y = -3; x = Math.floor(e.huh * 24) % 2 ? 1 : -1; } else { const a = e.act; y = a === 'fast' ? Math.floor(tt * 6) % 2 : a === 'type' ? Math.floor(tt * 3.4) % 2 : a === 'stretch' ? -3 : a === 'read' || a === 'write' ? 2 : a === 'phone' || a === 'headset' ? Math.floor(tt * 1.6) % 2 : 0; }
      e.dx = x; e.dy = y; };
    const drawPerson = (e, img, a) => { const [ox, oy] = FX.off(), top = Math.round((e.B - HEAD + e.dy + oy) * 2), bot = Math.round((e.B + 8 + oy) * 2), sh = Math.min(img.height, bot - top); if (sh <= 0) return; g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = a; const x = Math.round((e.cx + e.dx + ox) * 2 - e.hx); g.drawImage(img, 0, 0, img.width, sh, x, top, img.width, sh); g.globalAlpha = 1; g.setTransform(2, 0, 0, 2, ox * 2, oy * 2); };
    const drawSeatBack = e => { place(e); if (e.st === 'wake' && e.wakeT < .42) { const k = back(e.wakeT / .14); at(flashK[e.tool], e.cx, e.B - 46, cl((.42 - e.wakeT) / .16), .72 + .34 * k); }
      if (result === 'win') at(glowGold, e.cx, e.B - 42, .5 * cl(endT * 3), 1.9); if (e.chair) g.drawImage(e.chair, e.cx - 38, e.B - 78 + (e.dy < 0 ? Math.round(e.dy * .6) : 0), 76, 102); if (e.K) { drawPerson(e, e.K, 1); if (e.flash > 0) drawPerson(e, e.W, e.flash * .5); } };
    const drawSeatFront = e => { if (e.desk) g.drawImage(e.desk, e.cx - DX, e.B - DY, DX * 2, 122); const lit = e.lamp;
      if (lit > .03) { g.globalAlpha = Math.min(1, lit * (bgId === 'day' ? .72 : .95)); g.drawImage(lampOn, e.cx, e.B - 55, 150, 96); g.globalAlpha = 1; }
      if (e.mon > .05) { at(glowBlue, e.cx, e.B - 13, .34 * e.mon, .78, .4); g.fillStyle = `rgba(210,240,255,${.9 * e.mon})`; g.fillRect(e.cx - 3, e.B + 1, 5, 5); } if (e.st === 'wake' && e.wakeT > .3 && e.wakeT < .62) { const k = (e.wakeT - .3) / .32; at(glowBlue, e.cx, e.B - 18, .9 * (1 - k), 1 + k, .7 + k * .5); g.fillStyle = `rgba(255,255,255,${.9 * (1 - k)})`; g.fillRect(e.cx - 17, e.B - 8 + k * 18, 34, 2); }
      const mp = e.S.props.find(p => p[0] === e.S.mug); if (mp && e.S.mug !== 'tumbler') { const u = (t * .5 + e.ph) % 1; at(steamK, e.cx + mp[1] * 2 - 2, e.B - 16 - u * 9, Math.sin(u * Math.PI) * .8, .8); }
      if (e.st === 'pre' && e.preT > PRE[0]) at(dozeK, e.cx, e.B - 20, cl((e.preT - PRE[0]) * 2)); if (e.dark > .02) { at(nightK, e.cx, e.B - 16, e.dark); for (let k = 0; k < 4; k++) { const a = e.dark * cl(Math.sin(t * 2.4 + k * 1.9 + e.ph)); at(STAR[1], e.cx + [-84, -58, 104, 58][k], e.B - [44, 72, 10, 66][k], a, .42); } } };
    /* 표시(게이지 · 구름 · 콧방울 · 말풍선 · 물건) */
    const gcol = fr => fr < .3 ? '#5fd07a' : fr < .65 ? '#ffd24a' : fr < .85 ? '#ff9436' : '#ff4a34';
    const gaugeK = (() => { const [k, q] = mk(94, 22); q.fillStyle = 'rgba(6,4,18,.4)'; q.beginPath(); q.roundRect(3, 4, 89, 17, 7); q.fill(); RR(q, 2, 2, 89, 16, 7, G2(q, 2, 18, ['#10142c', '#2a3052']), '#fff', 3); RR(q, 2, 2, 89, 16, 7, null, INK, 1.4); q.beginPath(); q.arc(12, 10, 5, 0, 7); q.fillStyle = '#ffe07a'; q.fill(); q.beginPath(); q.arc(14.6, 8.2, 4.4, 0, 7); q.fillStyle = '#1a2040'; q.fill(); return k; })();
    const drawMarks = e => { const top = e.B - HEAD + e.dy, cx = e.cx;
      if (e.st === 'sleep') { const fr = cl(e.z / LIM), hot = fr > .8, on = fr < .85 || Math.floor(t * 9) % 2; if (fr > .55) at(redK, cx, e.B - 22, cl((fr - .55) * 2.6) * (.7 + .3 * Math.sin(t * 14)));
        const u = .5 + .5 * Math.sin((t + e.ph) * 2.6); at(noseK, cx + e.dx + 9, top + e.nose + 3, .95, .3 + .42 * u);
        for (let k = 0; k < 2; k++) { const s = (t * .62 + k / 2 + e.ph) % 1; at(Zk[s < .45 ? 0 : 1], cx + 38 + s * 30 + Math.round(Math.sin(s * 7) * 3), e.B - 46 - s * 16, s < .1 ? s * 10 : s > .8 ? (1 - s) * 5 : 1); }
        const in1 = back(e.z / .22), by = Math.round(Math.sin(t * 2.4 + e.ph) * 2); at(hot ? zzHot : zzCloud, cx + 88, e.B - 78 + by, 1, in1 * (hot && on ? 1.12 : 1));
        const gy = e.B - 85, GX0 = cx - 19; g.drawImage(gaugeK, GX0 - 21, gy - 10, 94, 22); const gw = Math.round(66 * fr); if (gw > 0) { g.fillStyle = on ? gcol(fr) : '#ffffff'; g.fillRect(GX0, gy - 5, gw, 9); g.fillStyle = 'rgba(255,255,255,.5)'; g.fillRect(GX0, gy - 5, gw, 3); } g.fillStyle = 'rgba(255,90,70,.9)'; g.fillRect(GX0 + 56, gy - 5, 1.5, 9);
        at(numHot, cx - 95, e.B + 29.5, .55 + .45 * Math.sin(t * 8)); }
      else if (e.st === 'pre' && e.preT > .25) { const k = 1 + Math.floor(t * 3) % 3; at(dotCloud[k - 1], cx + 70, e.B - 66, cl((e.preT - .25) * 5), .8); if (e.preT > PRE[0] && e.preT < PRE[0] + PRE[1] && e.tired === 'yawn') at(word('하암~', 14, '#fff3c8', 4), cx - 62, e.B - 58 - (e.preT - PRE[0]) * 8, 1); }
      if (e.st === 'wake') { const u = e.wakeT; if (u < .5) { const s = e.tool, j = s === 0 ? Math.round(Math.sin(u * 60) * 3) : 0; at(toolK[s], cx - 66 + j, e.B - 52, cl((.5 - u) / .12), back(u / .1)); if (s === 0 || s === 2) { g.strokeStyle = s ? `rgba(255,190,120,${cl(1 - u * 2)})` : `rgba(255,236,140,${cl(1 - u * 2)})`; g.lineWidth = 3; for (let k = 0; k < 2; k++) { g.beginPath(); g.arc(cx - 58, e.B - 52, 24 + k * 9 + u * 30, -.6, .6); g.stroke(); } } }
        if (u < .72 && result !== 'win') { const k = back(u / .12), a = cl((.72 - u) / .15); at(word('!', 30, '#fff0a0', 6, '#ffb42e'), cx + 40, e.B - 94, a, k); }
        if (u > .66 && result !== 'win') { const L = e.col !== 2, b = bubK(e.line, L ? 'L' : 'R'), w = b.width / 2; at(b, L ? cx + 40 + w / 2 : cx - 40 - w / 2, e.B - 50, cl((WAKE_LEN - u) / .12), back((u - .66) / .14)); } }
      if (e.huh > 0) { const L = e.col !== 2, b = bubK(e.line, L ? 'L' : 'R', '#ffe9e2'), w = b.width / 2, u = C.CONFUSED_TIME - e.huh; at(b, L ? Math.min(cx + 40 + w / 2, W - 4 - w / 2) : cx - 40 - w / 2, e.B - 44, 1, back(u / .12)); at(word('?', 32, '#ffe0d6', 6, '#ff6a4a'), cx, e.B - HEAD - 8, cl(e.huh * 5), back(u / .12)); }
      if (e.shock > 0 && result === 'caught') at(word('!', 20, '#ffe0c0', 5), cx + 38, e.B - 80, 1);
      if (e.st === 'caught') { if (e.caughtT > .5) at(word('!!', 32, '#ffe0a0', 6, '#ff4a34'), cx + 44, e.B - 88, 1, back((e.caughtT - .5) / .14)); else at(zzHot, cx + 88, e.B - 78, 1); } };

    /* ---------- 창밖과 사무실의 움직임 ---------- */
    const am = []; for (let i = 0; i < 40; i++) am.push({ x: Math.random(), y: Math.random(), ph: Math.random() * 6, v: .5 + Math.random() }); let bolt2 = 0, boltN = vr(5, 9), dimT = vr(3, 6), dim = 0;
    const bulbK = ['#ff6a5a', '#ffe07a', '#8ad0ff', '#8af0a0'].map(cc => { const [k, q] = mk(8, 10); q.fillStyle = cc; q.beginPath(); q.ellipse(4, 5, 2.6, 3.6, 0, 0, 7); q.fill(); return k; });
    const clipPanes = () => { g.beginPath(); for (const p of PANES) g.rect(...p); g.clip(); };
    const liveRoom = dt => { g.save(); clipPanes();
      if (bgId === 'rain') { if ((boltN -= dt) <= 0) { boltN = vr(6, 11); bolt2 = 1; } bolt2 = Math.max(0, bolt2 - dt * 2.6); if (bolt2 > 0) { g.fillStyle = `rgba(214,230,255,${bolt2 * .55})`; for (const p of PANES) g.fillRect(...p); } g.strokeStyle = 'rgba(206,226,255,.75)'; g.lineWidth = 1.4; g.beginPath(); for (let k = 0; k < 3; k++) for (const p of am) { const y = 36 + ((p.y * 44 + t * 120 * p.v) % 50) - 6, x = 72 + k * 284 + p.x * 140; g.moveTo(x, y); g.lineTo(x - 2.6, y + 8); } g.stroke(); }
      else if (bgId === 'winter') { g.fillStyle = '#fff'; g.beginPath(); for (let k = 0; k < 3; k++) for (const p of am) { const s = 1.6 + p.v; g.rect(74 + k * 284 + ((p.x * 134 + Math.sin(t + p.ph) * 7 + 134) % 134), 36 + (p.y * 42 + t * 14 * p.v) % 42, s, s); } g.fill(); }
      else if (bgId === 'day') { g.fillStyle = 'rgba(255,255,255,.7)'; for (let k = 0; k < 3; k++) for (let i = 0; i < 2; i++) { const x = 60 + k * 284 + ((t * (5 + i * 3) + i * 80 + k * 37) % 180), y = 44 + i * 6; g.beginPath(); g.ellipse(x, y, 13, 3.6, 0, 0, 7); g.ellipse(x - 5, y - 2.4, 6, 3, 0, 0, 7); g.fill(); } }
      else if (bgId === 'sunset') { const x = 40 + (t * 26) % 900; g.strokeStyle = '#3a2440'; g.lineWidth = 1.6; for (let i = 0; i < 3; i++) { const bx = x - i * 13, y = 44 + (i % 2) * 4, f = Math.sin(t * 9 + i) * 2; g.beginPath(); g.moveTo(bx - 4, y - f); g.lineTo(bx, y); g.lineTo(bx + 4, y - f); g.stroke(); } for (let k = 0; k < 3; k++) at(glowWarm, 142 + k * 284, 46, .34 + .1 * Math.sin(t * 1.1 + k), 1.9, .6); }
      else { for (let k = 0; k < 3; k++) for (let i = 0; i < 9; i++) { const p = am[i + k * 9]; g.fillStyle = `rgba(255,${i % 3 ? 226 : 250},${i % 3 ? 150 : 255},${.3 + .7 * cl(Math.sin(t * p.v * 2.4 + p.ph))})`; g.fillRect(76 + k * 284 + p.x * 128, i % 3 ? 54 + p.y * 18 : 38 + p.y * 7, 2.2, 2.2); } const u = (t * .16) % 1; if (u < .12) { g.strokeStyle = `rgba(255,255,255,${1 - u / .12})`; g.lineWidth = 1.6; g.beginPath(); g.moveTo(400 + u * 420, 38 + u * 90); g.lineTo(386 + u * 420, 34 + u * 90); g.stroke(); } }
      g.restore();
      if (bgId === 'winter') for (let i = 0; i < 27; i++) { const x = 8 + i * 32.2, y = 15 + Math.sin(i / 27 * Math.PI * 6) * 4, k = i % 4, a = .35 + .65 * cl(.5 + Math.sin(t * 3 + i * 1.7)); at([glowRed, glowGold, glowBlue, glowWarm][k], x, y, a, .34); at(bulbK[k], x, y); }
      /* 형광등: 밤에는 가끔 깜빡임 */
      if ((dimT -= dt) <= 0) { dimT = bgId === 'night' ? vr(2.5, 5) : vr(6, 12); dim = .5; } dim = Math.max(0, dim - dt); const fl = dim > 0 && Math.floor(dim * 22) % 2 ? .25 : 1; COLX.forEach((x, k) => at(glowWhite, x, 5, (bgId === 'night' ? .55 : .42) * (k === 1 ? fl : 1), 1.7, .5));
      /* 벽시계: 17:50 → 18:00 */
      const cx = 285, cy = 37, f = cl(c.elapsed() / c.limit), m = (50 + f * 10) / 60, ma = m * Math.PI * 2, ha = (17 + m) / 12 * Math.PI * 2; g.lineCap = 'round'; g.strokeStyle = INK; g.lineWidth = 2; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.sin(ma) * 11.5, cy - Math.cos(ma) * 11.5); g.stroke(); g.lineWidth = 3; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.sin(ha) * 7.4, cy - Math.cos(ha) * 7.4); g.stroke(); g.fillStyle = '#d8453a'; g.beginPath(); g.arc(cx, cy, 1.8, 0, 7); g.fill();
      /* 복사기에서 나오는 종이 */
      const u = (t * .22) % 1; if (u < .5) { const k = cl(u / .2); g.save(); g.beginPath(); g.rect(790, 86, 62, 28); g.clip(); at(FX.SHEET[Math.floor(t * .22) % 3], 823, 126 - k * 22, u > .42 ? (.5 - u) * 12 : 1); g.restore(); } };
    const dust = () => { g.fillStyle = bgId === 'winter' ? 'rgba(236,244,255,.4)' : bgId === 'sunset' ? 'rgba(255,220,160,.45)' : 'rgba(255,246,214,.32)'; g.beginPath(); for (let i = 0; i < 24; i++) { const p = am[i]; g.rect(p.x * W + Math.sin(t * .7 + p.ph) * 14, 90 + (p.y * 370 + t * 7 * p.v) % 370, 1.8, 1.8); } g.fill(); };

    /* ---------- 지부장 · 손전등 ---------- */
    const drawBeam = () => { if (result === 'win' || result === 'time') return; const B = boss, x0 = B.x + B.dir * 12, y0 = 476, dx = B.ax - x0, dy = B.ay - y0, len = Math.max(24, Math.hypot(dx, dy)), fr = B.fr || 0, k = caughtE ? 0 : fr > .8 ? 2 : fr > .3 ? 1 : 0; g.save(); g.translate(x0, y0); g.rotate(Math.atan2(dy, dx)); g.globalAlpha = .8 + (fr > .8 ? .2 * Math.sin(t * 16) : 0); g.drawImage(beamK[k], 0, -(24 + len * .16), len, 48 + len * .32); g.restore(); g.globalAlpha = 1; at(spotK[k], B.ax, B.ay, caughtE ? .34 : .8 - .52 * cl(fr * 1.3), .62 + .4 * cl(fr * 1.2), .4 + .5 * cl(fr * 1.2)); };
    const drawBoss = () => { const B = boss, x = Math.round(B.x), up = B.up + (result === 'caught' ? 3 : 0); g.save(); g.beginPath(); g.rect(-20, 380, W + 40, WALL - 380); g.clip(); g.fillStyle = 'rgba(6,8,24,.3)'; g.beginPath(); g.ellipse(x + 6, WALL, 40, 12, 0, 0, 7); g.fill(); FX.boss(B.face, x, WALL + 2 - 63 - up, 50); g.restore();
      /* 손전등 */
      if (result !== 'win' && result !== 'time') { const hx = x + B.dir * 26; g.save(); g.translate(hx, WALL - 9); g.rotate(Math.atan2(B.ay - 476, B.ax - x)); RR(g, -9, -4, 16, 8, 2.4, '#39445c', INK, 2); RR(g, 5, -6, 8, 12, 2, '#d8dfea', INK, 2); g.restore(); }
      if (B.bubT > 0 && B.bub) { const w0 = bubK(B.bub, 'L', '#fff6e0').width / 2, lamp = result === 'win' || result === 'time' ? 0 : 16; let sd = -B.dir; if (x + sd * (38 + w0) < 4 || x + sd * (38 + w0) > W - 4) sd = -sd; at(bubK(B.bub, sd > 0 ? 'L' : 'R', '#fff6e0'), x + sd * (38 + (sd === B.dir ? lamp : 0) + w0 / 2), 484, cl(B.bubT * 6)); }
      else if (B.mark === '!') at(word('!', 26, '#ffd0c0', 5, '#ff4a34'), x - B.dir * 38, 484 + Math.round(Math.sin(t * 9) * 1.5), 1); };

    /* ---------- 결말 그림 ---------- */
    const dimK = (() => { const k = document.createElement('canvas'); k.width = 860; k.height = 560; const q = k.getContext('2d'); q.fillStyle = 'rgba(6,4,20,.74)'; q.fillRect(0, 0, 860, 560); q.globalCompositeOperation = 'destination-out'; q.translate(430, 280); q.scale(1, .76); const gr = q.createRadialGradient(0, 0, 18, 0, 0, 66); gr.addColorStop(0, 'rgba(0,0,0,1)'); gr.addColorStop(.6, 'rgba(0,0,0,.86)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); q.fillStyle = gr; q.fillRect(-70, -70, 140, 140); return k; })();   // 0.5배로 구운 어둠(구멍이 자리 위에 오게 넓게)
    const rayK = (() => { const [k, q] = mk(300, 300); q.scale(300 / 460, 300 / 460); q.translate(230, 230); for (let i = 0; i < 16; i++) { q.rotate(Math.PI / 8); const gr = q.createLinearGradient(0, 0, 228, 0); gr.addColorStop(0, 'rgba(255,232,150,.6)'); gr.addColorStop(.5, 'rgba(255,214,110,.26)'); gr.addColorStop(1, 'rgba(255,206,90,0)'); q.fillStyle = gr; q.beginPath(); q.moveTo(8, 0); q.lineTo(228, -20); q.lineTo(228, 20); q.closePath(); q.fill(); } return k; })();
    const stampOf = (s, col) => { const w = mw(s, 27) + 34, [k, q] = mk(w + 8, 58); q.translate(4, 4); q.fillStyle = 'rgba(255,255,255,.94)'; q.fillRect(0, 0, w, 50); q.strokeStyle = col; q.lineWidth = 5; q.strokeRect(2.5, 2.5, w - 5, 45); q.lineWidth = 1.6; q.strokeRect(7.5, 7.5, w - 15, 35); tx(q, s, w / 2, 26, 27, col); return k; };
    let partyN = 0, stamped = false, stK = null;
    const endStep = dt => { endT += dt;
      if (result === 'win') { while (partyN < 5 && endT > partyN * .28) { FX.party(vr(120, 730), vr(120, 330), 34); spray(vr(100, 750), vr(110, 380), partyN % 4, 9, 200, 60); partyN++; } if (!stamped && endT > .95) { stamped = true; SND.stamp(); FX.shake(5); burst2(706, 478, 14, '#8affa0', 140); FX.flash2('ok'); } if (endT > 2.7) { result = 'won'; c.win(); } }
      else if (endT > 3) { const w = why; result = 'over'; c.fail(w); } };
    const drawEnd = () => {
      if (result === 'win' || result === 'won') { const k = back(endT / .25); at(word('전원 기상!', 38, '#fff8c0', 8, '#ffb42e'), 426, 46, 1, k);
        for (const e of emps) { const u = (endT * 3 + e.i * .37) % 1; if (endT > .5) at(word('짝짝', 15, '#fff3c0', 4), e.cx + (e.col === 1 ? 1 : -1) * 64, e.B - 40 - u * 12, cl((1 - u) * 2)); }
        if (endT > .95) { stK = stK || stampOf('퇴근 승인', '#2a9a4a'); const u = cl((endT - .95) / .12); g.save(); g.translate(706, 478); g.rotate(-.08); at(stK, 0, 0, u, 1.6 - .6 * u); g.restore(); } }
      if (card) { const u = endT - (kind === 'time' ? .25 : .95); if (u > 0) at(card.k, card.x, card.y + Math.round((1 - ease(u / .25)) * 26), cl(u / .12)); } };

    /* ---------- 한 프레임 ---------- */
    const draw = dt => { g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'low'; const [ox, oy] = FX.off(); if (ROOM) g.drawImage(ROOM, -PAD, -PAD, W + PAD * 2, H + PAD * 2); liveRoom(dt); const win = result === 'win' || result === 'won';
      if (win) { g.save(); g.translate(426, 46); g.rotate(endT * .4); g.globalAlpha = .62 * cl(endT * 3); g.drawImage(rayK, -400, -400, 800, 800); g.restore(); g.globalAlpha = 1; FX.drawFx(dt); }
      for (let i = waves.length - 1; i >= 0; i--) if ((waves[i].t += dt) > waves[i].dur) waves.splice(i, 1);
      for (let r = 0; r < 3; r++) { for (const p of waves) if (p.row === r) { const k = p.t / p.dur, s = p.r / 80 * (.35 + .75 * ease(k)); at(waveK[p.k], p.x, p.y, 1 - k, s, s * .8); }   // 물결은 사람 뒤에
        for (const e of emps) if (e.row === r) drawSeatBack(e); for (const e of emps) if (e.row === r) drawSeatFront(e); }
      dust(); if (caughtE) { g.globalAlpha = ease(endT / .3); g.drawImage(dimK, caughtE.cx - 860, caughtE.B - 40 - 560, 1720, 1120); g.globalAlpha = 1; } else if (kind === 'time') { g.fillStyle = `rgba(10,10,34,${.5 * ease(endT / .4)})`; g.fillRect(-PAD, -PAD, W + 24, H + 24); }
      drawBeam(); drawBoss(); if (FRONT) g.drawImage(FRONT, -PAD, WALL - 4, W + PAD * 2, 60); drawHud(dt); if (!caughtE) for (const e of emps) drawMarks(e); else drawMarks(caughtE);
      for (let i = bits.length - 1; i >= 0; i--) { const p = bits[i]; p.t += dt; if (p.t > p.life) { bits.splice(i, 1); continue; } p.x += p.vx * dt; p.y += p.vy * dt; p.vy += p.g * dt; const a = cl((p.life - p.t) / .25) * cl(p.t / .06); if (p.arc) { g.strokeStyle = `rgba(255,240,170,${a})`; g.lineWidth = 2.2; g.beginPath(); g.arc(p.x, p.y, 10 + p.t * 26, -2.5, -.64); g.stroke(); } else if (p.sheet != null) at(FX.SHEET[p.sheet % 3], p.x, p.y, a, .7, .7 * (.35 + .65 * Math.abs(Math.cos(p.t * 5)))); else at(p.k, p.x, p.y, a, p.s); }
      for (let i = stars.length - 1; i >= 0; i--) { const p = stars[i]; p.t += dt; if (p.t > p.life) { stars.splice(i, 1); continue; } p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= 1 - 2 * dt; p.vy += 120 * dt; at(STAR[p.k], p.x, p.y, 1, p.s * (1 - p.t / p.life) * (.8 + .3 * Math.sin(p.t * 24))); }
      for (let i = bolts.length - 1; i >= 0; i--) { const b = bolts[i]; b.t += dt; if (b.t < 0) continue; if (b.t > .3) { bolts.splice(i, 1); continue; } const a = 1 - b.t / .3; for (const [w, cc] of [[13, `rgba(255,170,80,${a * .4})`], [6, `rgba(255,236,150,${a})`], [2.4, `rgba(255,255,255,${a})`]]) { g.strokeStyle = cc; g.lineWidth = w; g.lineJoin = 'round'; g.beginPath(); b.p.forEach(([x, y], k) => (k ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke(); } }
      if (!win) FX.drawFx(dt); for (let i = pops.length - 1; i >= 0; i--) { const p = pops[i]; p.t += dt; if (p.t > p.life) { pops.splice(i, 1); continue; } at(p.k, p.x, p.y - ease(p.t / .5) * 8, cl((p.life - p.t) / .2), back(p.t / .14)); }
      if (band) { band.t += dt; const u = band.t; if (u > band.life) band = null; else at(band.k, 426 + Math.round((1 - ease(u / .22)) * -240) + Math.round(ease((u - band.life + .25) / .25) * 240 * (u > band.life - .25 ? 1 : 0)), 48, Math.min(cl(u / .1), cl((band.life - u) / .2))); }
      drawEnd(); };
    const drawHud = dt => { combT += dt; if (hudN !== n || !hudK) bakeHud(); if (phN !== phaseCap() || !phK) bakePhase(); const s = kind === 'time' ? 0 : Math.max(0, Math.ceil((c.limit - c.elapsed()) / 1000)); if (s !== tmS || !tmK) bakeTime(s);
      g.drawImage(hudK, P1[0], P1[1], 336, 32); g.drawImage(phK, P2[0], P2[1], 216, 32); at(tmK, P3[0] + 50, P3[1] + 16, 1, s <= 10 && !done ? 1 + .06 * Math.sin(t * 12) : 1);
      if (streak >= 2 && !done) at(word(streak + '연속', 17, '#e2f8ff', 4, '#6ec6ff'), 705, 527, 1, 1 + .16 * (1 - ease(combT / .3)));
      for (let i = comets.length - 1; i >= 0; i--) { const p = comets[i]; p.t += dt; const u = p.t / .5, x1 = pipX(p.k) + pipW / 2, y1 = 528; if (u >= 1) { comets.splice(i, 1); burst2(x1, y1, 7, '#ffe08a', 80); ring(x1, y1, 16, '255,226,120'); continue; } for (let k = 0; k < 5; k++) { const q = ease(cl(u - k * .035)); at(k ? glowGold : STAR[0], lerp(p.x0, x1, q), lerp(p.y0, y1, q) - Math.sin(q * Math.PI) * 24, 1 - k * .17, k ? .34 - k * .04 : 1.1); } } };

    /* ---------- 시작 ---------- */
    const bakeAll = () => { cache.clear(); bakeClouds(); bakeRoom(); bakeFront(); emps.forEach(bakeSeat); hudN = -1; phN = -1; tmS = -1; };
    const go = () => { if (started || c.over) return; bakeAll(); started = true; c.pause(false); amb = loopNoise('lowpass', 380, .5); lset(amb, .01, .6); say('다들 열심히 일하고 있겠지?', 2); setBand(c.relax ? '완화 모드' : '근무 시작!', c.relax ? '한 번에 한 명씩만 졸아요' : '처음엔 한 명씩 졸아요', 1); };
    Promise.all(needs).then(() => { if (!started) go(); else if (!c.over && !done) bakeAll(); }); c.after(4000, go); if (document.fonts && document.fonts.status !== 'loaded') document.fonts.ready.then(() => { if (started && !c.over && !done) bakeAll(); });
    let lastR = performance.now();
    c.frame(dt => { const now = performance.now(), real = Math.min(.25, (now - lastR) / 1000); lastR = now; if (!started) return; const d = Math.min(.05, dt / (c.speed || 1)) * AS; FX.beginFrame(d, done, -1); if (!done) timeCheck(); step(d); if (done) endStep(real); if (c.over) return; draw(d);
      const hu = !done && c.limit - c.elapsed() < 10000 ? .55 + .45 * Math.sin(t * 6) : 0; hurV += (hu - hurV) * Math.min(1, d * 8); if (hurV < .01 && !hu) { if (hurEl.style.display !== 'none') hurEl.style.display = 'none'; } else { hurEl.style.display = 'block'; hurEl.style.opacity = hurV.toFixed(2); } });

    /* ---------- 시험용 연결 ---------- */
    const stName = () => !done ? 'play' : result === 'win' || result === 'won' ? 'won' : 'fail';
    const API = { info: () => ({ started, done, result, n, need, LIM, bg: bgId, t: +t.toFixed(2), limit: c.limit, elapsed: c.elapsed(), relax: c.relax, caughtName: caughtE && caughtE.name, speed: c.speed, over: c.over, loops: loops.size, cap: phaseCap(), busy: busy(), streak, best, quicks, wrongs,
        emps: emps.map(e => ({ i: e.i, id: e.id, name: e.name, st: e.st, act: e.act, z: +e.z.toFixed(2), pre: +e.preT.toFixed(2), pose: e.pose, huh: +e.huh.toFixed(2), rest: +e.rest.toFixed(2), slept: e.slept, woke: e.woke, acts: [...e.actsSeen], dx: e.dx, dy: e.dy })), boss: { x: +boss.x.toFixed(1), st: boss.st, face: boss.face, mark: boss.mark, dir: boss.dir } }),
      st: () => ({ st: stName(), t: +t.toFixed(2), endT: +endT.toFixed(2), ready: started, map: bgId, n, need, why }), wake: i => wake(i, 'test'),
      sleepNow: i => { const e = emps[i]; if (e && e.z < 0 && !done) { e.st = 'sleep'; e.z = 0; e.pose = e.S.sleep[0]; } }, preNow: i => { const e = emps[i]; if (e && e.z < 0 && !done) { e.st = 'pre'; e.preT = 0; e.yawned = false; } }, setPose: (i, p) => { emps[i].pose = p; }, setZ: (i, z) => { emps[i].z = z; }, setAct: (i, a) => { const e = emps[i]; e.st = 'work'; e.act = a; e.actT = 0; e.actDur = 99; }, hold: b => { next = b ? 1e9 : .5; },
      center: i => { const e = emps[i], r = cv.getBoundingClientRect(); return [r.left + e.cx / W * r.width, r.top + (e.B - 44) / H * r.height]; }, floor: () => { const r = cv.getBoundingClientRect(); return [r.left + 284 / W * r.width, r.top + 480 / H * r.height]; } };
    window.__toegun = window.__toegun || {}; window.__toegun.odd = API;
    c.cleanup(() => { window.__oddLast = { st: done ? stName() : 'quit', map: bgId, staff: caughtE ? caughtE.id : (TST && TST.staff) || '', why, relax: !!c.relax, t: +t.toFixed(2), n, need, best, quicks, wrongs, kind }; if (window.__toegun.odd === API) delete window.__toegun.odd; });
  } });
