/* ==== 지부장 두더지(mole) v11.5 효과 보강 — 852×548 칸막이 사무실 3×3 · 장소 5곳 · 뿅망치 · 안전모 지부장 · 직원 9명(사용자 전신 그림 그대로) ==== */
/* 규칙: 9자리 중 빈자리에서 하나씩 나옴 · 지부장 72% / 직원 28% · 지부장만 누르기 · 직원을 누르면 실패 · 숫자 키 1~9(숫자 패드 배열)
   보통: 8번 → 10번, 0.95초 → 0.9초 동안, 0.5초 → 0.46초마다, 두 번 맞힌 뒤부터 안전모 쓴 지부장이 섞여 나옴(첫 번에 안전모가 벗겨지고 두 번째에 1번으로 셈). 완화는 원래 값(8번 · 1.25초 · 0.62초) 그대로, 안전모 없음 */
G.mole = { id: 'mole', name: '지부장 두더지', cmd: '고개 내미는 지부장만 눌러라', hint: '지부장 10번(완화 8번) · 안전모를 쓰면 두 번 · 다른 직원을 누르면 실패', boss: '김사원~ 어디 있나~', time: 16,
  setup(root, c) {
    const MAPS = [
      { id: 'morning', name: '오전 9시 영업팀', wall: ['#efe6d2', '#d8cbb0'], pat: 'stripe', part: ['#8fa9c2', '#5f7c98'], cap: '#eef3f8', floor: ['#b9a88a', '#8f7d62'], sky: 'day', desk: '#d8b483' },
      { id: 'lunch', name: '비 오는 기획팀', wall: ['#dfe4d2', '#bfc8ae'], pat: 'panel', part: ['#8fae8c', '#5f8360'], cap: '#eef5ea', floor: ['#8f9a84', '#6a7660'], sky: 'rain', desk: '#c9a678' },
      { id: 'dev', name: '눈 오는 개발팀', wall: ['#dde2ee', '#bcc5da'], pat: 'tile', part: ['#9a93c4', '#6b639a'], cap: '#f1effb', floor: ['#8c90a8', '#686c86'], sky: 'snow', desk: '#e2dcd0' },
      { id: 'night', name: '야근하는 총무팀', wall: ['#4a5272', '#343a56'], pat: 'panel', part: ['#5b6b92', '#3a4668'], cap: '#a9b8dc', floor: ['#3c4260', '#292e46'], sky: 'night', desk: '#7a6450', dark: 1 },
      { id: 'friday', name: '금요일 저녁 인사팀', wall: ['#f2d8c4', '#dcb49a'], pat: 'brick', part: ['#c98a74', '#98584a'], cap: '#fbeae0', floor: ['#a8745c', '#7c5040'], sky: 'sunset', desk: '#d9a870' }], TAG = '지부장만 콩! 직원은 안 돼요', BUSTD = 108, BUSTH = 44;
/*@KIT*/
    const need = c.relax ? 8 : 10, up = c.relax ? 1.25 : .9, gap = c.relax ? .62 : .46, HELM = c.relax ? 0 : .22, SHP = 340;
    const TOPS = [212, 346, 480], CX = [150, 426, 702], PW = 262, PHT = 62, KEYN = ['7', '8', '9', '4', '5', '6', '1', '2', '3'];
    M.win = [[62, 26, 188, 104, M.sky], [332, 26, 188, 104, M.sky], [602, 26, 188, 104, M.sky]];

    /* ---------- 배경(벽 · 창 · 통로) ---------- */
    const [bgC, q] = mk(W, H); { room(q, { wall: M.wall, pat: M.pat, win: M.win, floor: M.floor, fy: 172 });
      q.fillStyle = 'rgba(0,0,0,.2)'; q.fillRect(0, 164, W, 8); q.fillStyle = 'rgba(255,255,255,.35)'; q.fillRect(0, 162, W, 2);
      /* 창틀 아래 화분과 벽시계 */
      for (const x of [288, 566]) { q.fillStyle = 'rgba(0,0,0,.18)'; q.beginPath(); q.arc(x + 2, 62, 21, 0, 7); q.fill(); q.fillStyle = '#fffdf6'; q.beginPath(); q.arc(x, 58, 20, 0, 7); q.fill(); q.strokeStyle = '#3a3440'; q.lineWidth = 3.5; q.stroke(); for (let k = 0; k < 12; k++) { const a = k / 12 * 6.283; q.fillStyle = '#5a5460'; q.fillRect(x + Math.cos(a) * 15 - 1, 58 + Math.sin(a) * 15 - 1, 2, 2); } q.lineCap = 'round'; q.lineWidth = 2.6; q.strokeStyle = '#23202a'; const hh = M.id === 'morning' ? [9, 2] : M.id === 'lunch' ? [1, 20] : M.id === 'dev' ? [4, 10] : M.id === 'night' ? [9, 40] : [5, 56]; for (const [a, l] of [[(hh[0] + hh[1] / 60) / 12 * 6.283 - 1.571, 9], [hh[1] / 60 * 6.283 - 1.571, 14]]) { q.beginPath(); q.moveTo(x, 58); q.lineTo(x + Math.cos(a) * l, 58 + Math.sin(a) * l); q.stroke(); } }
      /* 통로 카펫: 앞으로 올수록 넓어지는 줄 */
      q.save(); q.beginPath(); q.rect(0, 172, W, H); q.clip(); q.strokeStyle = 'rgba(255,255,255,.1)'; q.lineWidth = 2; for (let k = -12; k < 13; k++) { q.beginPath(); q.moveTo(426 + k * 52, 172); q.lineTo(426 + k * 96, H); q.stroke(); } q.restore();
      if (M.dark) { q.fillStyle = 'rgba(8,10,34,.3)'; q.fillRect(0, 0, W, H); q.save(); q.globalCompositeOperation = 'lighter'; q.globalAlpha = .35; for (const x of CX) for (const y of TOPS) q.drawImage(glowW, x - 110, y - 110, 220, 150); q.restore(); }
      /* 천장 등 */
      for (const x of [288, 566]) { q.fillStyle = '#fffdf0'; q.fillRect(x - 60, 0, 120, 7); q.save(); q.globalCompositeOperation = 'lighter'; q.globalAlpha = .4; q.drawImage(glowW, x - 110, -60, 220, 120); q.restore(); } }
    /* 사람 뒤 책상 소품 */
    const backC = TOPS.map((top, r) => { const [k, b] = mk(W, 74);
      for (let ci = 0; ci < 3; ci++) { const x = CX[ci], s = (r * 3 + ci + mi) % 5; b.fillStyle = 'rgba(0,0,0,.2)'; b.fillRect(x - 122, 60, 244, 14); b.fillStyle = M.desk; b.fillRect(x - 124, 56, 248, 12);
        /* 모니터 */ RR(b, x + 58, 12, 60, 44, 4, '#23262e', '#111318', 2); b.fillStyle = G2(b, 17, 50, M.dark ? ['#8ad0ff', '#4a80c0'] : ['#bfe2f8', '#7ab0d8']); b.fillRect(x + 63, 17, 50, 33); b.fillStyle = 'rgba(255,255,255,.75)'; for (let i = 0; i < 4; i++) b.fillRect(x + 67, 22 + i * 7, 14 + (i * 17 + s * 9) % 26, 2.6);
        if (s === 0) { RR(b, x - 116, 40, 20, 18, 3, '#c8694a', '#5a2818', 1.6); b.fillStyle = '#4f9a48'; for (let i = 0; i < 6; i++) { b.beginPath(); b.ellipse(x - 106 + (i - 2.5) * 5, 28 + Math.abs(i - 2.5) * 3, 4, 12, (i - 2.5) * .3, 0, 7); b.fill(); } }
        else if (s === 1) { for (let i = 0; i < 4; i++) RR(b, x - 118 + i % 2 * 3, 48 - i * 6, 42, 8, 1.5, i % 2 ? '#fffdf6' : '#e8dfca', 'rgba(0,0,0,.35)', 1); }
        else if (s === 2) { RR(b, x - 112, 36, 18, 21, 3, '#fff', '#3a3440', 1.8); b.strokeStyle = '#3a3440'; b.lineWidth = 2.4; b.beginPath(); b.arc(x - 92, 46, 5, -1.4, 1.4); b.stroke(); b.fillStyle = '#d0443a'; b.fillRect(x - 111, 43, 16, 5); }
        else if (s === 3) { b.strokeStyle = '#3a3440'; b.lineWidth = 3; b.beginPath(); b.moveTo(x - 104, 56); b.lineTo(x - 112, 34); b.lineTo(x - 96, 20); b.stroke(); b.fillStyle = '#f2bb33'; b.beginPath(); b.moveTo(x - 104, 14); b.lineTo(x - 86, 18); b.lineTo(x - 88, 32); b.closePath(); b.fill(); b.stroke(); }
        else { for (let i = 0; i < 4; i++) RR(b, x - 118 + i * 10, 26, 9, 32, 1, ['#3b5bbd', '#c8402f', '#3d8a5a', '#d89a2a'][i], 'rgba(0,0,0,.45)', 1.2); } }
      return k; });
    /* 칸막이 앞판 */
    const TEAM = ['영업', '기획', '개발', '총무', '인사'][mi], rowC = TOPS.map((top, r) => { const [k, b] = mk(W, PHT + 16);
      for (let ci = 0; ci < 3; ci++) { const x0 = CX[ci] - PW / 2, s = (r * 5 + ci * 3 + mi) % 4; b.fillStyle = 'rgba(0,0,0,.26)'; b.beginPath(); b.ellipse(CX[ci], PHT + 5, PW / 2 + 4, 8, 0, 0, 7); b.fill();
        b.fillStyle = '#454a56'; b.fillRect(x0 + 14, PHT - 2, 20, 9); b.fillRect(x0 + PW - 34, PHT - 2, 20, 9);
        RR(b, x0, 3, PW, PHT - 3, 4, G2(b, 3, PHT, M.part), 'rgba(20,20,34,.65)', 2.4); b.save(); b.beginPath(); b.roundRect(x0 + 2, 5, PW - 4, PHT - 7, 3); b.clip(); b.fillStyle = 'rgba(255,255,255,.1)'; for (let y = 12; y < PHT; y += 5) b.fillRect(x0, y, PW, 1.4); b.fillStyle = 'rgba(0,0,0,.09)'; for (let x = x0 + 5; x < x0 + PW; x += 5) b.fillRect(x, 8, 1.2, PHT); b.fillStyle = 'rgba(255,255,255,.14)'; b.beginPath(); b.moveTo(x0, 4); b.lineTo(x0 + 78, 4); b.lineTo(x0 + 34, PHT); b.lineTo(x0, PHT); b.fill(); b.restore();
        RR(b, x0 - 4, 0, PW + 8, 9, 4, G2(b, 0, 9, [M.cap, '#9aa4b4']), 'rgba(20,20,34,.7)', 2);
        /* 명패(숫자 = 키) */ b.fillStyle = 'rgba(0,0,0,.25)'; b.fillRect(CX[ci] - 41, 21, 86, 29); RR(b, CX[ci] - 43, 18, 86, 29, 5, G2(b, 18, 47, ['#fffdf4', '#e6dcc2']), '#4a3a1c', 2); RR(b, CX[ci] - 38, 22, 22, 21, 4, '#2c3448'); TX(b, KEYN[r * 3 + ci], CX[ci] - 27, 33, 14, '#ffe08a'); TX(b, TEAM + '팀', CX[ci] + 14, 33, 13, '#3a2e1c');
        /* 압정으로 붙인 것들 */ const px = x0 + 26, qx = x0 + PW - 62; if (s < 2) { b.save(); b.translate(px + 14, 32); b.rotate(-.08); b.fillStyle = 'rgba(0,0,0,.2)'; b.fillRect(-12, -13, 30, 30); b.fillStyle = ['#ffe36a', '#ffb0c0'][s]; b.fillRect(-14, -15, 30, 30); b.fillStyle = 'rgba(60,40,20,.55)'; for (let i = 0; i < 3; i++) b.fillRect(-10, -8 + i * 7, 20 - i * 5, 2.2); b.restore(); } else { RR(b, px, 18, 34, 28, 2, '#fffdf6', '#5a5460', 1.6); b.fillStyle = '#c8402f'; b.fillRect(px + 1, 19, 32, 7); b.fillStyle = '#8a8494'; for (let i = 0; i < 12; i++) b.fillRect(px + 4 + i % 4 * 7, 30 + ((i / 4) | 0) * 5, 4, 2.6); }
        if (s % 2) { RR(b, qx, 18, 36, 28, 2, '#fff', '#5a4a3a', 2); b.fillStyle = G2(b, 20, 44, ['#8ac8f0', '#e6f4d8']); b.fillRect(qx + 3, 21, 30, 22); b.fillStyle = '#5a9a4a'; b.beginPath(); b.moveTo(qx + 3, 43); b.lineTo(qx + 14, 29); b.lineTo(qx + 22, 37); b.lineTo(qx + 27, 32); b.lineTo(qx + 33, 43); b.fill(); } else { b.save(); b.translate(qx + 18, 32); b.rotate(.1); b.fillStyle = 'rgba(0,0,0,.2)'; b.fillRect(-11, -14, 26, 31); b.fillStyle = '#fffdf6'; b.fillRect(-13, -16, 26, 31); b.fillStyle = '#8a94a6'; for (let i = 0; i < 5; i++) b.fillRect(-9, -11 + i * 5, i === 4 ? 9 : 18, 1.8); b.restore(); }
        for (const x of [px + 15, qx + 18]) { b.fillStyle = '#e0453a'; b.beginPath(); b.arc(x, 18, 3, 0, 7); b.fill(); b.fillStyle = 'rgba(255,255,255,.7)'; b.fillRect(x - 1.6, 16, 1.6, 1.6); } }
      return k; });
    /* 뿅망치: 머리 가운데가 (62, 34), 손잡이는 오른쪽 아래로 */
    const mkHam = gold => { const [k, b] = mk(170, 120); b.save(); b.translate(62, 34); b.lineJoin = 'round'; b.save(); b.rotate(.5); RR(b, 16, -6, 82, 12, 6, G2(b, -6, 6, ['#fff2b0', '#f2bb33', '#c98a1c']), '#5a3a10', 2.6); RR(b, 74, -8, 26, 16, 6, '#3b5bbd', '#1c2c60', 2.4); b.restore(); b.rotate(.5); for (const s of [-1, 1]) { RR(b, -19, s < 0 ? -38 : 14, 38, 24, 7, GX(b, -19, 19, gold ? ['#fff6c0', '#ffd34a', '#c8881a'] : ['#ff9a8a', '#e8402f', '#a81f16']), gold ? '#6a4408' : '#5a0f0a', 2.8); b.fillStyle = 'rgba(255,255,255,.5)'; b.fillRect(-13, s < 0 ? -33 : 18, 5, 14); }
      for (let i = 0; i < 3; i++) RR(b, -16, -14 + i * 9.4, 32, 9.4, 4, GX(b, -16, 16, ['#fff7c8', '#ffe05a', '#d8a024']), '#6a4a10', 2); b.restore(); return k; }, hamA = mkHam(false), hamB = mkHam(true);
    /* 안전모(지부장 그림 240칸 좌표의 머리 위치에 맞춤) */
    const [helmC, hq] = mk(90, 48); { hq.fillStyle = G2(hq, 2, 34, ['#fff0a0', '#ffc92e', '#d8921a']); hq.beginPath(); hq.moveTo(9, 34); hq.bezierCurveTo(8, -8, 80, -8, 79, 34); hq.closePath(); hq.fill(); hq.strokeStyle = '#3a2608'; hq.lineWidth = 2.6; hq.stroke(); RR(hq, 38, 1, 12, 33, 5, '#ffe27a', '#8a5a10', 1.8); RR(hq, 2, 31, 85, 9, 4.5, G2(hq, 31, 40, ['#ffdc5a', '#c98414']), '#3a2608', 2.4); TX(hq, '안전', 25, 23, 10, '#7a2a10'); hq.fillStyle = 'rgba(255,255,255,.6)'; hq.beginPath(); hq.ellipse(62, 13, 8, 4, .5, 0, 7); hq.fill(); }

    /* ---------- 상태 ---------- */
    const holes = []; for (let i = 0; i < 9; i++) holes.push({ i, r: Math.floor(i / 3), ci: i % 3, kind: null, t: 0, hit: false, helm: false, sid: null, who: null, age: 0, dip: 0, say: '' });
    let got = 0, acc = .2, pt = 0, st = 'play', badHole = null, why = null, combo = 0, sayN = 0, mouse = null; const swings = [], bams = [], hats = [], rowK = [0, 0, 0];
    const show = () => setSt(`잡은 지부장 ${got} / ${need}` + (combo >= 3 ? ` · 콤보 ${combo}` : ''), combo >= 3 ? 'hot' : ''); show();
    const HX = o => CX[o.ci] - 22, HY = o => TOPS[o.r] - 72;
    const bam = (x, y, s, col, r) => bams.push({ x, y, s, col, r, t: 0, a: Math.random() * 6 });
    const press = o => { if (c.over || st !== 'play') return; swings.push({ x: HX(o) + 6, y: HY(o) - 12, t: 0, gold: combo >= 5 }); rowK[o.r] = 1; const x = HX(o), y = HY(o);
      if (!o.kind || o.hit) { tone(150, .05, 'triangle', .04); burst2(x, TOPS[o.r] - 2, 5, '#d8d2c4', 60); if (!o.kind) { combo = 0; show(); } return; }
      if (o.kind === 'jr') { st = 'fail'; badHole = o; endT = 0; o.dip = 1; c.pause(true); why = `${o.who}${(o.who.charCodeAt(o.who.length - 1) - 0xAC00) % 28 ? '을' : '를'} 눌렀습니다.\n“김사원… 저한테 왜 그러세요…”`; sfx.tap(); flash2('bad'); shk = 12; bam(x, y - 6, '아야!', '#ff6a55', 46); burst2(x, y, 18, '#ff8a7a', 170); setSt('직원을 눌렀습니다!', 'bad'); jingle(false);
        const f = holes.filter(z => z !== o && Math.abs(z.r - o.r) + Math.abs(z.ci - o.ci) === 1)[0]; if (f) Object.assign(f, { kind: 'boss', hit: false, helm: false, age: 0, t: 99, face: 'angry', say: '우리 직원을!' }); c.after(2100, () => c.fail(why)); return; }
      o.dip = 1; combo++; shk = Math.max(shk, 4 + Math.min(4, combo * .5)); ring(x, y, 56, '255,236,150'); burst2(x, y - 10, 10 + Math.min(14, combo * 2), combo >= 5 ? '#ffd34a' : '#fff2b0', 190); if (combo >= 3) papers(x, TOPS[o.r] - 10, 3, 190);
      if (o.helm) { o.helm = false; o.t = Math.max(o.t, .75); hats.push({ x, y: y - 30, vx: (o.ci === 2 ? -1 : 1) * (150 + Math.random() * 60), vy: -270, r: 0, t: 0 }); bam(x, y - 8, '깡!', '#9ad0ff', 42); tone(1250, .07, 'square', .05); tone(1800, .09, 'triangle', .04, .03); o.say = '내 안전모!'; show(); return; }
      o.hit = true; o.t = .42; o.say = ''; got++; tone(420 + Math.min(12, combo) * 46, .06, 'square', .05); tone(210, .08, 'triangle', .06); bam(x, y - 8, combo >= 5 ? '쾅!' : '콩!', combo >= 5 ? '#ffd34a' : '#fff', 40 + Math.min(16, combo * 2)); if (combo === 3 || combo === 5 || combo === 8) pop(`콤보 ${combo}!`, x + 70, y - 30, '#ffd36b', 24); show();
      if (got >= need) { st = 'won'; endT = 0; c.pause(true); sfx.ok(); flash2('ok'); jingle(true); shk = 9; setSt(`지부장 ${need}번 콩!`, 'ok'); party(230, 210, 50); party(620, 210, 50); papers(426, 240, 24, 330); const ids = mixA(SIDS.slice()); let k = 0; for (const z of holes) { if (z === o) { z.t = 99; continue; } Object.assign(z, { kind: 'jr', sid: ids[k++], hit: false, helm: false, age: -.12 * k, t: 99, say: '' }); } holes[o.i === 0 ? 2 : 0].say = '퇴근이다!'; holes[o.i === 8 ? 6 : 8].say = '나이스!'; c.after(2400, () => c.win()); } };
    const holeAt = (gx, gy) => { const ci = gx < 288 ? 0 : gx < 564 ? 1 : 2; if (Math.abs(gx - CX[ci]) > PW / 2 + 6 || gy < TOPS[0] - 112) return null; const r = gy < TOPS[1] - 100 ? 0 : gy < TOPS[2] - 100 ? 1 : 2; return holes[r * 3 + ci]; };
    const pos = e => { const b = cv.getBoundingClientRect(); return [(e.clientX - b.left) / b.width * W, (e.clientY - b.top) / b.height * H]; };
    c.on(cv, 'pointerdown', e => { e.preventDefault(); const p = pos(e), o = holeAt(p[0], p[1]); mouse = e.pointerType === 'mouse' ? p : null; if (o) press(o); });
    c.on(cv, 'pointermove', e => { mouse = e.pointerType === 'mouse' ? pos(e) : null; }); c.on(cv, 'pointerleave', () => { mouse = null; });
    const KM = {}; KEYN.forEach((n, i) => { KM['Digit' + n] = i; KM['Numpad' + n] = i; });
    c.on(window, 'keydown', e => { if (KM[e.code] != null && !e.repeat) { e.preventDefault(); press(holes[KM[e.code]]); } });
    window.__toegun.mole = { st: () => ({ t: +pt.toFixed(3), endT: +endT.toFixed(2), st, got, need, up, gap, combo, ready: SIDS.every(k => !!need1(k, SHP)) && !!FACES.smug.naturalWidth, holes: holes.map(o => ({ kind: o.kind, t: +o.t.toFixed(3), hit: o.hit, helm: o.helm, who: o.who, age: +o.age.toFixed(3) })), map: M.id }), hole: i => { const o = holes[i]; return [CX[o.ci], TOPS[o.r] - 50]; }, press: i => press(holes[i]) };
    c.cleanup(() => { window.__moleLast = { st, got, need, t: +pt.toFixed(2), map: M.id, bad: badHole && badHole.who, why, relax: !!c.relax }; delete window.__toegun.mole; });

    /* ---------- 그리기 ---------- */
    const rise = o => { if (!o.kind || o.age < 0) return 0; const a = Math.min(1, o.age / .1), e = a < 1 ? a * (2 - a) : 1 + Math.max(0, .08 - (o.age - .1) * .6), b = Math.min(1, o.t / .1); return Math.min(e, b); };
    const spike = (x, y, r, n, a, f, s) => { g.beginPath(); for (let i = 0; i < n * 2; i++) { const aa = a + i / n * Math.PI, rr2 = i % 2 ? r * .62 : r * (1 + .16 * Math.sin(i * 2.7)); g.lineTo(x + Math.cos(aa) * rr2 * 1.25, y + Math.sin(aa) * rr2); } g.closePath(); g.fillStyle = f; g.fill(); if (s) { g.strokeStyle = s; g.lineWidth = 3; g.lineJoin = 'round'; g.stroke(); } };
    const drawBoss = (o, top, k) => { const x = HX(o), y = Math.round(top + 3 - k * BUSTD * .98 + o.dip * 15), u = BUSTD / 240, f = o.face || (o.hit ? 'shock' : o.helm ? 'idle' : 'smug'); boss(f, x, y); const hx = x - BUSTD / 2 + 124 * u, hy = y + 36 * u;
      if (o.helm) g.drawImage(helmC, hx - 45, hy - 14, 90, 48);
      if (o.hit) { const b = Math.min(1, (.42 - Math.min(.42, o.t)) / .1 + (st === 'won' ? 1 : 0)), b2 = Math.min(1, b); g.fillStyle = '#d8402f'; g.beginPath(); g.ellipse(hx + 4, hy + 3, 15 * b2, 13 * b2, 0, 0, 7); g.fill(); g.strokeStyle = '#5a1810'; g.lineWidth = 2.4; g.stroke(); g.fillStyle = '#ffa090'; g.beginPath(); g.ellipse(hx, hy - 3 * b2, 5 * b2, 3.4 * b2, 0, 0, 7); g.fill(); for (let i = 0; i < 4; i++) { const a = t * 7 + i * 1.571, sx = hx + Math.cos(a) * 44, sy = hy + 6 + Math.sin(a) * 10; g.fillStyle = '#ffd34a'; g.strokeStyle = '#7a4a08'; g.lineWidth = 1.4; g.beginPath(); for (let j = 0; j < 10; j++) { const aa = j / 10 * 6.283 - 1.571, r2 = j % 2 ? 3 : 7; g.lineTo(sx + Math.cos(aa) * r2, sy + Math.sin(aa) * r2); } g.closePath(); g.fill(); g.stroke(); } } };
    const drawStaff = (o, top, k) => { person(o.sid, HX(o), Math.round(top - k * 102 + SHP / 2 + o.dip * 10 - (st === 'won' && endT > .5 ? Math.abs(Math.sin(endT * 6 + o.i)) * 9 : 0)), 0, SHP); };
    const SAYB = ['김사원~', '어디 가나~', '야근할 사람?', '퇴근하려고?', '여기 있었네!'], SAYJ = ['저예요!', '저 직원이에요!', '치지 마세요!', '어… 안녕하세요'];
    c.frame(dt => { const end = st !== 'play'; beginFrame(dt, end, 5);
      if (!end) { pt += dt; acc += dt; for (const o of holes) if (o.kind) { o.t -= dt; o.age += dt; if (o.t <= 0) { if (o.kind === 'boss' && !o.hit) { combo = 0; show(); } o.kind = null; o.hit = false; o.helm = false; o.say = ''; } }
        if (acc > gap) { acc = 0; const free = holes.filter(o => !o.kind); if (free.length) { const o = free[Math.floor(R() * free.length)]; o.kind = R() < .72 ? 'boss' : 'jr'; o.t = up; o.age = 0; o.hit = false; o.face = null; o.dip = 0; sayN++; if (o.kind === 'jr') { o.sid = SIDS[Math.floor(R() * 9)]; o.who = SNAME[o.sid]; o.helm = false; o.say = sayN % 2 ? SAYJ[sayN % 4] : ''; } else { o.sid = null; o.who = null; o.helm = got >= 2 && R() < HELM; if (o.helm) o.t = up + .35; o.say = !o.helm && sayN % 3 === 0 ? SAYB[sayN % 5] : ''; } tone(o.kind === 'boss' ? 300 : 360, .04, 'triangle', .03); burst2(HX(o), TOPS[o.r] - 4, 4, '#e8e2d4', 50); } } }
      else for (const o of holes) if (o.kind) o.age += dt;
      for (const o of holes) o.dip = Math.max(0, o.dip - dt * 7); for (let r = 0; r < 3; r++) rowK[r] = Math.max(0, rowK[r] - dt * 5);
      g.drawImage(bgC, 0, 0, W, H); roomFx({ win: M.win }); dustFx('rgba(255,250,225,.35)', 0, W, 170); if (st === 'won') rays(426, 260, '255,226,140', .2);
      for (let r = 0; r < 3; r++) { const top = TOPS[r], sh = rowK[r] ? Math.sin(t * 90) * 3 * rowK[r] : 0; g.drawImage(backC[r], 0, top - 62, W, 74);
        for (let ci = 0; ci < 3; ci++) { const o = holes[r * 3 + ci], k = rise(o); if (k <= 0) continue; g.save(); g.beginPath(); g.rect(-20, -20, W + 40, top + 24); g.clip(); if (o.kind === 'boss') drawBoss(o, top, k); else drawStaff(o, top, k); g.restore(); }
        g.drawImage(rowC[r], 0, top + sh, W, PHT + 16); }
      for (const o of holes) if (o.kind && o.say && o.age > .05 && (o.t > .08 || end)) bubble(o.say, HX(o) + 24, TOPS[o.r] - 118, 12, o.kind === 'boss' ? '#fff0c0' : '#e8f6ff');
      if (badHole) OT(g, '!!', HX(badHole) + 50, TOPS[badHole.r] - 60, 26, '#ff6a55', 5);
      for (let i = hats.length - 1; i >= 0; i--) { const p = hats[i]; p.t += dt; if (p.t > 1.4) { hats.splice(i, 1); continue; } p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 780 * dt; p.r += 9 * dt; g.save(); g.translate(p.x, p.y); g.rotate(p.r); g.drawImage(helmC, -45, -22, 90, 48); g.restore(); }
      for (let i = bams.length - 1; i >= 0; i--) { const p = bams[i]; p.t += dt; if (p.t > .45) { bams.splice(i, 1); continue; } const k = Math.min(1, p.t / .06), a = Math.min(1, (.45 - p.t) / .15); g.globalAlpha = a; spike(p.x + 58, p.y - 22, p.r * (.5 + .5 * k), 9, p.a, 'rgba(20,16,24,.85)'); spike(p.x + 58, p.y - 22, p.r * .86 * (.5 + .5 * k), 9, p.a, p.col === '#fff' ? '#ffe36a' : p.col); OT(g, p.s, p.x + 58, p.y - 21, 24, '#fff', 6); g.globalAlpha = 1; }
      for (let i = swings.length - 1; i >= 0; i--) { const p = swings[i]; p.t += dt; if (p.t > .24) { swings.splice(i, 1); continue; } const u = Math.min(1, p.t / .055); g.save(); g.globalAlpha = Math.min(1, (.24 - p.t) / .08); g.translate(p.x + 88, p.y + 28); g.rotate((1 - u) * 1.15 + (u >= 1 ? Math.sin((p.t - .055) * 50) * .05 : 0)); g.drawImage(p.gold ? hamB : hamA, -146, -80, 170, 120); g.restore(); }
      if (mouse && !swings.length && !end) { g.save(); g.translate(mouse[0] + 70, mouse[1] + 30); g.rotate(.42 + Math.sin(t * 4) * .04); g.globalAlpha = .92; g.drawImage(combo >= 5 ? hamB : hamA, -130, -84, 170, 120); g.restore(); }
      sheetFx(dt); drawFx(dt); if (end) stamp(st === 'won' ? `지부장 ${need}번 콩!` : '그분은 직원입니다!', st === 'won', 426, 292, endT - (st === 'won' ? .7 : .55)); g.textAlign = 'left'; });
  } };
