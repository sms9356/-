/* ==== 칼퇴 타이밍(clock) v9.0 리마스터 — 퇴근 직전 사무실 5곳 · 큰 벽시계(5종) · 유리창 너머 지부장실(BOSS_FACE 상반신) · 내 책상 모니터 퇴근 알리미 · 직원 9명(사용자 전신 그림) ==== */
/* 규칙은 그대로: 6시 3.4~4.8초 전부터 시작 · 6:00:00 ± 0.45초(완화 0.62) 안에 누르면 성공 · 일찍/늦게 누르면 원래 실패 문구 · 6시 + 0.5초가 지나도록 안 누르면 실패 · 10초
   바뀐 것(난이도 조금 올림): 보통에서는 마지막 1초 동안 모니터가 절전 모드로 꺼져 벽시계 초침만 보고 눌러야 함(0.6초 전부터 '곧 절전' 안내), 퇴근 버튼이 미리 빛나지 않음. 완화는 모니터 · 버튼 빛 그대로 */
const KTM_MAPS = [
  { id: 'sunset', name: '노을 지는 영업팀', wall: ['#ecdfc8', '#d9c6a6'], floor: ['#8a6a4e', '#6a4e38'], sky: ['#f7b46a', '#e06c7c'], clock: 'wood', office: ['#4a4248', '#36303a'], tint: 'rgba(255,170,90,.12)' },
  { id: 'rain', name: '비 오는 월요일 기획팀', wall: ['#d8dcda', '#bcc3c0'], floor: ['#6e7672', '#545b58'], sky: ['#8794a0', '#5a6670'], clock: 'steel', office: ['#3a4046', '#2c3136'], tint: 'rgba(110,140,180,.10)' },
  { id: 'close', name: '월말 마감 회계팀', wall: ['#e6e2d6', '#cec8b6'], floor: ['#7a7a86', '#5c5c68'], sky: ['#34487a', '#d08a66'], clock: 'station', office: ['#34363e', '#26282e'], tint: 'rgba(0,0,0,0)' },
  { id: 'friday', name: '불금 직전 인사팀', wall: ['#f2ddd6', '#dcc0b6'], floor: ['#9a6a5a', '#7a5042'], sky: ['#ffa070', '#a84e8a'], clock: 'retro', office: ['#46383e', '#34282e'], tint: 'rgba(255,120,160,.09)' },
  { id: 'snow', name: '첫눈 오는 개발팀', wall: ['#d6dae6', '#bcc2d4'], floor: ['#5e6a80', '#485266'], sky: ['#1c2848', '#3e4a74'], clock: 'modern', office: ['#2c3040', '#20232e'], tint: 'rgba(140,160,255,.10)' }
];
const KTM_CLK = {
  wood: { rim: '#6b4426', rim2: '#94603a', face: '#f7f0dc', ink: '#2a2018', hand: '#2a2018', sec: '#c0392b' },
  steel: { rim: '#80868e', rim2: '#c2c8d0', face: '#fbfbf8', ink: '#1e2226', hand: '#1e2226', sec: '#e0402a' },
  station: { rim: '#1c1c1e', rim2: '#45454a', face: '#ffffff', ink: '#111111', hand: '#111111', sec: '#d8261c', disc: 1 },
  retro: { rim: '#a8822a', rim2: '#e4c262', face: '#fff4dc', ink: '#3a2a10', hand: '#3a2a10', sec: '#9a2a1a', roman: 1 },
  modern: { rim: '#24304a', rim2: '#3e4e70', face: '#f4f6fa', ink: '#1a2238', hand: '#1a2238', sec: '#ff7a2a', bar: 1 }
};
const KTM_NAMES = { '02': '김병살', '03': '싱유', '04': '목츄리', '05': '라무', '06': '메루', '07': '김쿼카', '08': '한아련', '09': '이투', '10': '모나양' };
const KTM_BAG = { map: -1 };
G.clock = { id: 'clock', name: '칼퇴 타이밍', cmd: '정확히 6시 정각에 퇴근 버튼을 눌러라', hint: '벽시계 초침이 12에 닿을 때 클릭 또는 스페이스 · 마지막 1초엔 모니터가 절전 모드', boss: '6시 전에 일어나는 사람은 없겠지?', time: 10,
  setup(root, c) {
    const TST = window.__clockTest || null, W = 852, H = 548, win = c.relax ? .62 : .45, SLEEP = c.relax ? 99 : -1.0;
    let mi = TST && TST.map != null ? Math.max(0, KTM_MAPS.findIndex((m, i) => m.id === TST.map || i === TST.map)) : Math.floor(Math.random() * 5); if (!(TST && TST.map != null) && mi === KTM_BAG.map) mi = (mi + 1 + Math.floor(Math.random() * 4)) % 5; KTM_BAG.map = mi;
    const M = KTM_MAPS[mi], CK = KTM_CLK[M.clock], SIDS = Object.keys(KTM_NAMES);
    let sd = TST && TST.seed ? TST.seed : 0; const R = sd ? () => { sd = (sd * 16807) % 2147483647; return (sd - 1) / 2147483646; } : Math.random; if (sd) for (let k = 0; k < 4; k++) R();
    const sid = TST && TST.staff && KTM_NAMES[TST.staff] ? TST.staff : SIDS[Math.floor(R() * 9)]; let PART = null; staffParts(sid, 340, p => { PART = p; });
    const lead = TST && TST.lead ? TST.lead : 3.4 + R() * 1.4;
    const FACES = {}; for (const f of ['idle', 'sus', 'smug', 'shock', 'angry']) { const im = new Image(); im.src = BOSS_FACE[f] || BOSS_FACE.idle; FACES[f] = im; }
    /* 지부장 상반신: BOSS_FACE 원본(배경 없는 그림)을 그대로 두고, 그림 아래 셔츠를 그림 속 색(파란 티셔츠 · 목 · 회색 깃)으로 이어 그림. 이음새는 셔츠 결을 몸통 색으로 서서히 바꿔 감춤 */
    const mkBust = (im, D, BH) => { const P = 240, tc = document.createElement('canvas'); tc.width = tc.height = P; const tq = tc.getContext('2d'); tq.drawImage(im, 0, 0, P, P);
      const d = tq.getImageData(0, 0, P, P).data, A = (x, y) => d[(y * P + x) * 4 + 3], C = (x, y) => { const i = (y * P + x) * 4; return [d[i], d[i + 1], d[i + 2]]; };
      const yb = P - 2, isSkin = c => c[0] > 160 && c[0] - c[2] > 40, isBlue = c => c[2] > c[0] + 25; let xL = 0, xR = P - 1; while (xL < P - 1 && A(xL, yb) < 128) xL++; while (xR > 0 && A(xR, yb) < 128) xR--;
      let sL = -1, sR = -1, sk = [0, 0, 0], ns = 0; for (let x = xL + 12; x <= xR - 12; x++) { const c = C(x, yb); if (isSkin(c) && A(x, yb) > 200) { if (sL < 0) sL = x; sR = x; sk = sk.map((v, j) => v + c[j]); ns++; } }
      let n = 0, bs = [0, 0, 0]; for (let y = P - 16; y < P; y++) for (let x = xL; x <= xR; x++) { if (A(x, y) < 220) continue; const c = C(x, y); if (isBlue(c)) { bs = bs.map((v, j) => v + c[j]); n++; } }
      const base = n ? bs.map(v => v / n) : [67, 86, 148], col = (k2, a) => `rgba(${base.map(v => Math.round(Math.min(255, v * k2))).join(',')},${a == null ? 1 : a})`, skinRGB = ns ? sk.map(v => Math.round(v / ns)) : [228, 154, 117], skinC = `rgb(${skinRGB.join(',')})`, skinA = a => `rgba(${skinRGB.join(',')},${a})`;
      const cutAt = x => { for (let y = 150; y < P; y++) if (A(x, y) > 128) return y; return P; }, cR = xR >= P - 2 ? cutAt(P - 1) : P, cL = xL <= 1 ? cutAt(0) : P;
      const topAt = x => { for (let y = P - 46; y < P; y++) if (A(Math.max(0, Math.min(P - 1, x)), y) > 128) return y; return P - 4; };
      const s = D / P, pad = 34, bh = BH / s, Wp = P + pad * 2, Hp = P + bh, k = document.createElement('canvas'), sc = s * 2; k.width = Math.ceil(Wp * sc); k.height = Math.ceil(Hp * sc); const q = k.getContext('2d'); q.scale(sc, sc); q.translate(pad, 0);
      const yT = P - 6, yB = P + bh, L = cL < P ? [[0, cL + 2], [-18, cL + 12], [-26, cL + 40], [-28, yB]] : [[xL + 2, yT], [xL - 12, yT + 6], [xL - 18, yT + 30], [xL - 20, yB]], Rr = cR < P ? [[P - 1, cR + 2], [P + 17, cR + 12], [P + 25, cR + 40], [P + 27, yB]] : [[xR - 2, yT], [xR + 12, yT + 6], [xR + 18, yT + 30], [xR + 20, yB]];
      const side = (pts, first) => { if (first) q.moveTo(pts[0][0], pts[0][1]); else q.lineTo(pts[0][0], pts[0][1]); q.quadraticCurveTo(pts[1][0], pts[1][1], pts[2][0], pts[2][1]); q.lineTo(pts[3][0], pts[3][1]); };
      q.beginPath(); side(L, true); q.lineTo(Rr[3][0], Rr[3][1]); q.lineTo(Rr[2][0], Rr[2][1]); q.quadraticCurveTo(Rr[1][0], Rr[1][1], Rr[0][0], Rr[0][1]);
      for (let x = Rr[0][0]; x >= L[0][0]; x -= 3) q.lineTo(x, topAt(x) + 4); q.closePath();
      const gr = q.createLinearGradient(0, yT, 0, yB); gr.addColorStop(0, col(1)); gr.addColorStop(.55, col(.86)); gr.addColorStop(1, col(.7)); q.fillStyle = gr; q.fill();
      q.beginPath(); side(L, true); q.lineTo(Rr[3][0], Rr[3][1]); q.lineTo(Rr[2][0], Rr[2][1]); q.quadraticCurveTo(Rr[1][0], Rr[1][1], Rr[0][0], Rr[0][1]); q.strokeStyle = '#1d1b22'; q.lineWidth = 3.5; q.lineJoin = 'round'; q.stroke();
      /* 팔이 몸통에 붙은 선(그림 속 셔츠 주름과 같은 어두운 파랑) */
      q.strokeStyle = col(.74); q.lineWidth = 3; q.lineCap = 'round'; for (const [x0, dx] of [[L[2][0], 1], [Rr[2][0], -1]]) { q.beginPath(); q.moveTo(x0 + dx * 26, P + 18); q.quadraticCurveTo(x0 + dx * 30, P + bh * .5, x0 + dx * 28, yB); q.stroke(); }
      /* V 목선: 그림 맨 아래 목 살색 폭에서 이어 내려와 닫힘 + 회색 깃 */
      let vm = P / 2, vd = 0; if (sL >= 0 && sR - sL > 6) { vm = (sL + sR) / 2; vd = Math.min(bh * .45, (sR - sL) * .8 + 10); q.fillStyle = skinC; q.beginPath(); q.moveTo(sL - 1, yT); q.lineTo(sR + 1, yT); q.lineTo(vm, P + vd); q.closePath(); q.fill();
        q.fillStyle = 'rgba(120,60,40,.18)'; q.beginPath(); q.moveTo(vm - (sR - sL) * .25, P); q.lineTo(vm + (sR - sL) * .25, P); q.lineTo(vm, P + vd * .8); q.fill();
        q.strokeStyle = '#cfd8e6'; q.lineWidth = 6; q.lineJoin = 'round'; q.beginPath(); q.moveTo(sL - 3, yT); q.lineTo(vm, P + vd); q.lineTo(sR + 3, yT); q.stroke(); q.strokeStyle = 'rgba(90,100,130,.5)'; q.lineWidth = 1.5; q.beginPath(); q.moveTo(sL - 7, yT); q.lineTo(vm, P + vd + 4); q.lineTo(sR + 7, yT); q.stroke(); }
      q.drawImage(im, 0, 0, P, P);
      /* 이음새: 그림 맨 아래 셔츠 결을 몸통 색으로 서서히(목 · 깃은 그대로) */
      q.save(); q.globalCompositeOperation = 'source-atop'; const BND = 30, og = q.createLinearGradient(0, P - BND, 0, P); og.addColorStop(0, col(1, 0)); og.addColorStop(.6, col(1, .55)); og.addColorStop(1, col(1, 1)); q.fillStyle = og;
      if (sL >= 0 && sR - sL > 6) { q.fillRect(-pad, P - BND, sL - 6 + pad, BND); q.fillRect(sR + 6, P - BND, P + pad - sR - 6, BND);
        const kg = q.createLinearGradient(0, P - 14, 0, P); kg.addColorStop(0, skinA(0)); kg.addColorStop(1, skinA(.9)); q.fillStyle = kg; q.beginPath(); q.moveTo(sL + 2, P - 14); q.lineTo(sR - 2, P - 14); q.lineTo(sR, P); q.lineTo(sL, P); q.fill();
        q.globalCompositeOperation = 'source-over'; q.strokeStyle = '#cfd8e6'; q.lineWidth = 6; q.beginPath(); q.moveTo(sL - 3, P - 4); q.lineTo(vm, P + vd); q.lineTo(sR + 3, P - 4); q.stroke(); }
      else q.fillRect(-pad, P - BND, P + pad * 2, BND); q.restore();
      return { c: k, x: pad * s, w: Wp * s, h: Hp * s, shirt: col(1), shirtD: col(.8), skin: skinC };
    };
    const BUST = {}, bustOf = (im, key, D, BH) => { if (BUST[key]) return BUST[key]; if (!(im && im.complete && im.naturalWidth)) return null; return BUST[key] = mkBust(im, D, BH); };
    let ds = 7 + mi * 53; const rr = () => { ds = (ds * 16807) % 2147483647; return (ds - 1) / 2147483646; };
    if (!document.getElementById('ktm-css')) document.head.append(h('style', { id: 'ktm-css' }, `
.ktm{position:absolute;inset:0;overflow:hidden;background:#2a2620;font-family:'Galmuri11','Galmuri Display',sans-serif;user-select:none;-webkit-user-select:none;touch-action:none;color:#fff}
.ktm-cv{position:absolute;left:0;top:0;width:100%;height:100%;display:block}
.ktm-tag{position:absolute;left:12px;top:10px;padding:5px 10px;border-radius:8px;background:rgba(16,14,12,.74);box-shadow:0 0 0 2px rgba(255,255,255,.14) inset;font-size:12px;line-height:1.3;pointer-events:none}
.ktm-tag b{display:block;font-size:15px;color:#ffd36b}
.ktm .ktm-btn{position:absolute;left:130px;top:430px;width:196px;height:62px;font-size:26px;letter-spacing:2px}
.ktm .ktm-btn.hot{box-shadow:0 4px 0 var(--ink),0 0 0 4px #7dff9a,0 0 22px #7dff9a}
.ktm .ktm-btn:active{transform:translateY(2px)}
`));
    root.classList.add('ktm');
    const cv = h('canvas', { class: 'ktm-cv', width: W * 2, height: H * 2 }), g = cv.getContext('2d');
    const btn = h('button', { class: 'btn go ktm-btn', type: 'button' }, '퇴근!');
    root.append(cv, h('div', { class: 'ktm-tag' }, h('b', null, M.name), '시계가 6:00:00이 되는 순간 퇴근!'), btn);
    const mk = (w, hh) => { const k = document.createElement('canvas'); k.width = w * 2; k.height = hh * 2; const q = k.getContext('2d'); q.scale(2, 2); return [k, q]; };
    const F = (q, px, wt) => { q.font = `${wt || 700} ${px}px 'Galmuri11',sans-serif`; };
    const CX = 228, CY = 222, CR = 150, GX = 458, GY = 34, GW = 378, GH = 226, BOSSX = 648, BOSSY = 134, DESK = 410, FOOTX = 776, FOOTY = 534;

    /* ---------- 배경(벽 · 창 · 바닥 · 시계판 · 책상) ---------- */
    const [bgC, q] = mk(W, H); {
      const wg = q.createLinearGradient(0, 0, 0, 380); wg.addColorStop(0, M.wall[0]); wg.addColorStop(1, M.wall[1]); q.fillStyle = wg; q.fillRect(0, 0, W, 380);
      q.fillStyle = 'rgba(0,0,0,.04)'; for (let x = 0; x < W; x += 24) q.fillRect(x, 0, 1, 380);
      /* 좁은 창 */
      q.fillStyle = '#6a6258'; q.fillRect(392, 64, 52, 196); const sg = q.createLinearGradient(0, 68, 0, 256); sg.addColorStop(0, M.sky[0]); sg.addColorStop(1, M.sky[1]); q.fillStyle = sg; q.fillRect(396, 68, 44, 188);
      q.save(); q.beginPath(); q.rect(396, 68, 44, 188); q.clip(); q.fillStyle = M.id === 'snow' || M.id === 'close' ? 'rgba(10,14,30,.85)' : 'rgba(90,90,110,.5)'; for (let k = 0; k < 5; k++) { const bh = 40 + rr() * 90; q.fillRect(394 + k * 10 + rr() * 3, 256 - bh, 8 + rr() * 4, bh); }
        if (M.id === 'snow' || M.id === 'close') { q.fillStyle = 'rgba(255,220,140,.85)'; for (let k = 0; k < 16; k++) q.fillRect(396 + rr() * 44, 150 + rr() * 100, 2, 2); }
        if (M.id === 'rain') { q.strokeStyle = 'rgba(220,230,255,.5)'; q.lineWidth = 1; for (let k = 0; k < 34; k++) { const x = 396 + rr() * 50, y = 68 + rr() * 188; q.beginPath(); q.moveTo(x, y); q.lineTo(x - 4, y + 12); q.stroke(); } }
        q.restore(); q.fillStyle = '#e8e2d6'; q.fillRect(416, 68, 4, 188); q.fillRect(396, 160, 44, 3); q.fillStyle = 'rgba(0,0,0,.18)'; q.fillRect(388, 260, 60, 6);
      /* 바닥 */
      const fg = q.createLinearGradient(0, 378, 0, H); fg.addColorStop(0, M.floor[0]); fg.addColorStop(1, M.floor[1]); q.fillStyle = fg; q.fillRect(0, 378, W, H - 378);
      q.fillStyle = 'rgba(0,0,0,.12)'; for (let y = 392; y < H; y += 22) q.fillRect(0, y, W, 1); q.fillStyle = 'rgba(255,255,255,.05)'; for (let y = 386; y < H; y += 22) q.fillRect(0, y, W, 1);
      q.fillStyle = '#4a4038'; q.fillRect(0, 372, W, 8); q.fillStyle = 'rgba(255,255,255,.15)'; q.fillRect(0, 372, W, 1);
      /* 시계 그림자 · 테 · 판 */
      q.fillStyle = 'rgba(0,0,0,.16)'; q.beginPath(); q.arc(CX + 6, CY + 8, CR + 4, 0, 7); q.fill();
      const rg = q.createLinearGradient(CX - CR, CY - CR, CX + CR, CY + CR); rg.addColorStop(0, CK.rim2); rg.addColorStop(1, CK.rim); q.fillStyle = rg; q.beginPath(); q.arc(CX, CY, CR, 0, 7); q.fill();
      q.strokeStyle = 'rgba(0,0,0,.45)'; q.lineWidth = 2; q.stroke();
      q.fillStyle = CK.face; q.beginPath(); q.arc(CX, CY, CR - 14, 0, 7); q.fill(); q.strokeStyle = 'rgba(0,0,0,.25)'; q.lineWidth = 2; q.stroke();
      /* 초록 구간(12시 ± 성공 범위) */
      const za = win * 6 * Math.PI / 180; q.fillStyle = 'rgba(60,200,110,.38)'; q.beginPath(); q.arc(CX, CY, CR - 18, -Math.PI / 2 - za, -Math.PI / 2 + za); q.arc(CX, CY, CR - 64, -Math.PI / 2 + za, -Math.PI / 2 - za, true); q.closePath(); q.fill();
      q.strokeStyle = 'rgba(30,150,80,.8)'; q.lineWidth = 1.5; q.stroke();
      for (let i = 0; i < 60; i++) { const a = i * Math.PI / 30, big = i % 5 === 0, r0 = CR - 20, r1 = big ? CR - 38 : CR - 28; q.strokeStyle = CK.ink; q.lineWidth = big ? (CK.bar ? 6 : 4) : 1.5; q.beginPath(); q.moveTo(CX + Math.sin(a) * r0, CY - Math.cos(a) * r0); q.lineTo(CX + Math.sin(a) * r1, CY - Math.cos(a) * r1); q.stroke(); }
      if (!CK.bar) { const RN = ['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI']; q.fillStyle = CK.ink; q.textAlign = 'center'; q.textBaseline = 'middle';
        for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6, r = CR - 56; F(q, CK.roman ? 17 : 22, 900); q.fillText(CK.roman ? RN[i] : String(i || 12), CX + Math.sin(a) * r, CY - Math.cos(a) * r + 1); } }
      F(q, 10, 700); q.fillStyle = CK.ink; q.globalAlpha = .55; q.textAlign = 'center'; q.fillText('JIRYEOK', CX, CY + 44); q.globalAlpha = 1;
      /* 유리창 지부장실(안은 매 프레임) 문패 */
      q.fillStyle = '#5a5f66'; q.fillRect(GX - 8, GY - 8, GW + 16, GH + 16); q.fillStyle = 'rgba(0,0,0,.2)'; q.fillRect(GX - 8, GY + GH + 8, GW + 16, 6);
      /* 내 책상 */
      q.fillStyle = 'rgba(0,0,0,.22)'; q.fillRect(450, DESK + 132, 410, 8);
      const dg = q.createLinearGradient(0, DESK, 0, H); dg.addColorStop(0, '#b0855a'); dg.addColorStop(1, '#8a6442'); q.fillStyle = dg; q.fillRect(450, DESK + 12, 410, H - DESK - 12);
      q.fillStyle = '#c99c6c'; q.fillRect(442, DESK, 426, 14); q.fillStyle = 'rgba(255,255,255,.25)'; q.fillRect(442, DESK, 426, 2); q.fillStyle = 'rgba(0,0,0,.18)'; q.fillRect(450, DESK + 14, 410, 4);
      q.strokeStyle = 'rgba(70,40,20,.35)'; q.lineWidth = 1.5; q.strokeRect(470, DESK + 34, 150, 70); q.strokeRect(640, DESK + 34, 150, 70); q.fillStyle = '#6a4a2e'; q.fillRect(535, DESK + 64, 22, 5); q.fillRect(705, DESK + 64, 22, 5);
      /* 모니터 틀 · 받침 */
      q.fillStyle = '#2a2d34'; q.fillRect(604, DESK - 26, 28, 26); q.fillRect(584, DESK - 4, 68, 5); q.fillStyle = '#1e2026'; q.fillRect(512, 280, 212, 108); q.fillStyle = '#3a3e46'; q.fillRect(514, 282, 208, 2);
      /* 키보드 · 머그 */
      q.fillStyle = '#d6d6d2'; q.fillRect(560, DESK + 2, 116, 8); q.fillStyle = 'rgba(0,0,0,.2)'; for (let x = 564; x < 672; x += 8) q.fillRect(x, DESK + 4, 5, 3);
      q.fillStyle = M.id === 'friday' ? '#e86a8a' : '#f4f1ea'; q.fillRect(732, DESK - 22, 18, 22); q.strokeStyle = 'rgba(0,0,0,.35)'; q.lineWidth = 1.5; q.strokeRect(732, DESK - 22, 18, 22); q.beginPath(); q.arc(752, DESK - 12, 6, -1.4, 1.4); q.stroke();
      if (M.id === 'close') { for (let k = 0; k < 3; k++) { q.fillStyle = k % 2 ? '#fffdf4' : '#f0ead8'; q.fillRect(462 + k, DESK - 30 + k * 10, 40, 10); } q.fillStyle = '#c8402f'; q.fillRect(462, DESK - 24, 40, 2); }
      if (M.id === 'friday') { q.fillStyle = '#ff7a9a'; F(q, 12, 900); q.textAlign = 'left'; q.fillText('★ 불금 ★', 22, 300); }
      if (M.id === 'rain') { q.strokeStyle = '#2c4a7a'; q.lineWidth = 3; q.beginPath(); q.moveTo(842, DESK - 2); q.lineTo(836, DESK - 80); q.stroke(); q.fillStyle = '#3a6ab0'; q.beginPath(); q.moveTo(830, DESK - 86); q.lineTo(846, DESK - 40); q.lineTo(826, DESK - 44); q.closePath(); q.fill(); }
      /* 바닥 가방 */
    }
    /* 지부장실 안쪽 벽(블라인드 · 책장 · 책상) */
    const [offC, o2] = mk(GW, GH); {
      const og = o2.createLinearGradient(0, 0, 0, GH); og.addColorStop(0, M.office[0]); og.addColorStop(1, M.office[1]); o2.fillStyle = og; o2.fillRect(0, 0, GW, GH);
      o2.fillStyle = 'rgba(255,255,255,.07)'; for (let y = 0; y < 54; y += 6) o2.fillRect(0, y, GW, 3);
      o2.fillStyle = '#5a4030'; o2.fillRect(GW - 72, 50, 64, 140); for (let s = 0; s < 3; s++) { o2.fillStyle = '#3a2a20'; o2.fillRect(GW - 70, 66 + s * 42, 60, 4); for (let b = 0; b < 7; b++) { o2.fillStyle = ['#a8423a', '#3a6a9a', '#d8b04a', '#4a8a5a', '#8a5aa8'][(b + s) % 5]; o2.fillRect(GW - 68 + b * 8, 40 + s * 42 + (b % 3) * 2, 6, 26 - (b % 3) * 2); } }
      o2.fillStyle = '#e8d8b0'; o2.fillRect(20, 74, 70, 50); o2.fillStyle = '#3a3a40'; o2.fillRect(24, 78, 62, 42); o2.fillStyle = '#c8402f'; F(o2, 9, 900); o2.textAlign = 'center'; o2.fillText('실적 ↑', 55, 102);
    }
    const [odeskC, o3] = mk(GW, 60); { o3.fillStyle = '#5c3a22'; o3.fillRect(40, 0, GW - 80, 60); o3.fillStyle = '#7a5032'; o3.fillRect(34, 0, GW - 68, 8); o3.fillStyle = 'rgba(255,255,255,.18)'; o3.fillRect(34, 0, GW - 68, 2);
      o3.fillStyle = '#e8c870'; o3.fillRect(GW / 2 - 44, 18, 88, 18); o3.strokeStyle = '#8a6a2a'; o3.lineWidth = 1; o3.strokeRect(GW / 2 - 43.5, 18.5, 87, 17); o3.fillStyle = '#3a2a10'; F(o3, 10, 900); o3.textAlign = 'center'; o3.textBaseline = 'middle'; o3.fillText('지부장 지피티', GW / 2, 27.5);
      o3.fillStyle = '#fffdf6'; o3.fillRect(70, -6, 40, 8); o3.fillRect(74, -10, 40, 6); }

    /* ---------- 상태(원래 식) ---------- */
    let t = -lead, lastS = -1, st = 'play', endT = 0, pressT = null, why = null, pop = null;
    const X = v => Math.max(0, Math.min(1, (v + 5) / 6));
    const end = (s, msg) => { st = s; pressT = t; endT = 0; c.pause(true); btn.classList.remove('hot'); btn.disabled = true;
      if (s === 'won') { sfx.ok(); pop = { s: '6시 땡! 퇴근!', col: '#7dff9a' }; c.after(1000, () => c.win()); }
      else { why = msg; tone(180, .25, 'sawtooth', .05); pop = s === 'early' ? { s: '아직 6시 아닌데?', col: '#ff8a7a', boss: 1 } : { s: '마침 잘됐네~', col: '#ffd36b', boss: 1 }; c.after(1000, () => c.fail(msg)); } };
    const press = e => { if (e) e.preventDefault(); if (c.over || st !== 'play') return;
      if (Math.abs(t) <= win) end('won'); else end(t < 0 ? 'early' : 'late', t < 0 ? `${(-t).toFixed(2)}초 일찍 일어났습니다.\n“아직 6시 아닌데?”` : `${t.toFixed(2)}초 늦었습니다.\n“마침 잘됐네, 이것 좀 보고 가게.”`); };
    btn.addEventListener('pointerdown', press); c.on(cv, 'pointerdown', press); c.on(window, 'keydown', e => { if (e.code === 'Space' && !e.repeat) press(e); });
    window.__toegun.clock = { st: () => ({ t: +t.toFixed(3), st, win, lead: +lead.toFixed(3), sleep: st === 'play' && t > SLEEP, map: M.id, sid }) };
    c.cleanup(() => { window.__clockLast = { st, t: pressT == null ? null : +pressT.toFixed(3), lead: +lead.toFixed(2), map: M.id, staff: sid, relax: !!c.relax }; delete window.__toegun.clock; });

    const hand = (ang, len, back, wd, col) => { g.save(); g.translate(CX, CY); g.rotate(ang * Math.PI / 180); g.fillStyle = col; g.beginPath(); g.moveTo(-wd / 2, back); g.lineTo(-wd / 2.6, -len); g.lineTo(wd / 2.6, -len); g.lineTo(wd / 2, back); g.closePath(); g.fill(); g.restore(); };
    const bubble = (s, x, y, col) => { F(g, 17, 900); const w = g.measureText(s).width + 26; g.fillStyle = '#fffdf6'; g.strokeStyle = '#1d1b22'; g.lineWidth = 3; g.beginPath(); g.roundRect(x - w / 2, y - 18, w, 36, 10); g.fill(); g.stroke();
      g.beginPath(); g.moveTo(x - 8, y + 17); g.lineTo(x + 2, y + 30); g.lineTo(x + 10, y + 17); g.fill(); g.stroke(); g.fillStyle = '#fffdf6'; g.fillRect(x - 7, y + 14, 16, 4); g.fillStyle = col; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(s, x, y + 1); };
    const screen = () => { const sx = 520, sy = 288, sw = 196, sh = 94, shown = st !== 'play' ? pressT : t, sleep = st === 'play' && t > SLEEP;
      if (sleep) { g.fillStyle = '#04060a'; g.fillRect(sx, sy, sw, sh); const k = (t - SLEEP) * 40; g.globalAlpha = .45; F(g, 10, 700); g.fillStyle = '#8aa0c8'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('절전 모드', sx + sw / 2 + Math.sin(k * .05) * 40, sy + 40 + Math.cos(k * .07) * 18); g.globalAlpha = 1; return; }
      const sg = g.createLinearGradient(0, sy, 0, sy + sh); sg.addColorStop(0, '#173058'); sg.addColorStop(1, '#0e1c38'); g.fillStyle = sg; g.fillRect(sx, sy, sw, sh);
      g.fillStyle = '#2a4a80'; g.fillRect(sx, sy, sw, 14); F(g, 9, 700); g.fillStyle = '#dce8ff'; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillText('퇴근 알리미', sx + 6, sy + 7.5);
      if (st === 'play' && t > SLEEP - .6 && t <= SLEEP && Math.floor(t * 8) % 2 === 0) { g.fillStyle = '#ffd36b'; g.textAlign = 'right'; g.fillText('곧 절전', sx + sw - 6, sy + 7.5); }
      const s = 60 + shown, ok = Math.abs(shown) <= win, txt = shown >= 0 ? `PM 6:00:${pad2(Math.floor(shown))}.${pad2(Math.floor(shown * 100) % 100)}` : `PM 5:59:${pad2(Math.floor(s))}.${pad2(Math.floor(s * 100) % 100)}`;
      F(g, 21, 900); g.textAlign = 'center'; g.fillStyle = c.relax && ok || st === 'won' ? '#7dff9a' : st === 'early' || st === 'late' || st === 'timeout' ? '#ff8a7a' : '#eaf2ff'; g.fillText(txt, sx + sw / 2, sy + 40);
      const bx = sx + 14, bw = sw - 28, by = sy + 66; g.fillStyle = '#0a1226'; g.fillRect(bx, by, bw, 10); g.fillStyle = 'rgba(80,220,120,.65)'; g.fillRect(bx + X(-win) * bw, by, (X(win) - X(-win)) * bw, 10);
      g.fillStyle = '#fff'; g.fillRect(Math.round(bx + X(0) * bw) - .5, by - 3, 1, 16); F(g, 8, 700); g.fillText('6:00', bx + X(0) * bw, by + 21);
      g.fillStyle = '#ffd34a'; const px = bx + X(shown) * bw; g.beginPath(); g.moveTo(px - 5, by - 6); g.lineTo(px + 5, by - 6); g.lineTo(px, by + 2); g.closePath(); g.fill(); g.fillRect(px - 1, by, 2, 10); };

    c.frame(dt => {
      if (st === 'play') {
        t += dt; if (t > win + .05) { end('timeout', '6시가 지나도록 앉아 있었습니다.\n“마침 잘됐네, 이것 좀 보고 가게.”'); }
        else { const s = 60 + t, sec = Math.floor(s); if (sec !== lastS) { lastS = sec; tone(sec >= 60 ? 1320 : 880, .03, 'square', .03); } btn.classList.toggle('hot', !!c.relax && Math.abs(t) <= win); }
      } else endT += dt;
      const shown = st === 'play' ? t : pressT, s = 60 + shown;
      g.setTransform(2, 0, 0, 2, 0, 0); g.drawImage(bgC, 0, 0, W, H);
      /* 시계 바늘 */
      for (const sh of [1, 0]) { g.save(); if (sh) g.translate(3, 4); const hc = sh ? 'rgba(0,0,0,.2)' : CK.hand;
        hand(179.5 + s / 120, CR * .45, 14, 11, hc); hand(354 + s * .1, CR * .7, 16, 8, hc);
        g.translate(CX, CY); g.rotate(s * 6 * Math.PI / 180); g.fillStyle = sh ? 'rgba(0,0,0,.2)' : CK.sec; g.fillRect(-1.5, -CR + 26, 3, CR + 2); g.fillRect(-3, 10, 6, 24);
        if (CK.disc) { g.beginPath(); g.arc(0, -CR + 46, 9, 0, 7); g.fill(); } g.restore(); }
      g.fillStyle = CK.sec; g.beginPath(); g.arc(CX, CY, 7, 0, 7); g.fill(); g.fillStyle = '#e8e4da'; g.beginPath(); g.arc(CX, CY, 2.5, 0, 7); g.fill();
      /* 유리 너머 지부장실 */
      g.save(); g.beginPath(); g.rect(GX, GY, GW, GH); g.clip(); g.drawImage(offC, GX, GY, GW, GH);
      const face = st === 'won' ? 'shock' : st === 'early' ? 'angry' : st === 'late' || st === 'timeout' ? 'smug' : t > -2 ? 'sus' : 'idle';
      const lean = st === 'early' ? Math.round(Math.min(1, endT / .15) * 6) : 0, bu = bustOf(FACES[face], face, 118, 72); if (bu) g.drawImage(bu.c, BOSSX - 59 - bu.x, BOSSY - 59 + lean, bu.w, bu.h);
      g.drawImage(odeskC, GX, GY + GH - 56, GW, 60);
      if (st === 'early') { F(g, 26, 900); g.fillStyle = '#ff6a55'; g.strokeStyle = '#111'; g.lineWidth = 5; g.textAlign = 'center'; g.textBaseline = 'middle'; g.strokeText('!!', BOSSX + 74, BOSSY - 54); g.fillText('!!', BOSSX + 74, BOSSY - 54); }
      g.fillStyle = M.tint; g.fillRect(GX, GY, GW, GH);
      const gl = g.createLinearGradient(GX, GY, GX + GW, GY + GH); gl.addColorStop(0, 'rgba(255,255,255,.16)'); gl.addColorStop(.35, 'rgba(255,255,255,.02)'); gl.addColorStop(.5, 'rgba(255,255,255,.12)'); gl.addColorStop(.56, 'rgba(255,255,255,0)'); gl.addColorStop(1, 'rgba(255,255,255,.06)'); g.fillStyle = gl; g.fillRect(GX, GY, GW, GH);
      g.restore(); g.fillStyle = '#5a5f66'; g.fillRect(GX + 104, GY, 4, GH); g.fillStyle = '#e8e4da'; g.fillRect(GX + 10, GY + 10, 70, 18); g.fillStyle = '#2a2a2a'; F(g, 10, 900); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('지부장실', GX + 45, GY + 19.5);
      /* 모니터 · 늦었을 때 서류 더미 */
      screen();
      if (st === 'late' || st === 'timeout') { const k = Math.min(1, endT / .25); for (let i = 0; i < 6; i++) { const y = DESK - 8 - i * 7 - (1 - k) * (120 + i * 20); g.fillStyle = i % 2 ? '#fffdf4' : '#efe8d4'; g.fillRect(462 + (i % 3) * 2, y, 44, 7); g.strokeStyle = 'rgba(0,0,0,.25)'; g.lineWidth = 1; g.strokeRect(462.5 + (i % 3) * 2, y + .5, 43, 6); } }
      /* 직원(전신 그림 그대로) · 가방 */
      const walk = st === 'won' ? Math.max(0, endT - .2) : 0, fx0 = FOOTX + Math.round(walk * 120), ph = st === 'won' && walk > 0 ? Math.floor(walk * 8) % 2 : 0;
      const bag = () => { const bx = st === 'won' ? fx0 + 40 : 818, byy = st === 'won' ? FOOTY - 74 - (ph ? 2 : 0) : FOOTY - 30; g.fillStyle = '#5a3a22'; g.fillRect(bx, byy, 34, 26); g.fillStyle = '#7a5232'; g.fillRect(bx, byy, 34, 5); g.strokeStyle = '#2a1a10'; g.lineWidth = 2; g.strokeRect(bx + 1, byy + 1, 32, 24); g.beginPath(); g.moveTo(bx + 11, byy); g.lineTo(bx + 11, byy - 6); g.lineTo(bx + 23, byy - 6); g.lineTo(bx + 23, byy); g.stroke(); g.fillStyle = '#d8b04a'; g.fillRect(bx + 15, byy + 8, 4, 4); };
      if (st !== 'won') bag();
      if (PART) { g.setTransform(1, 0, 0, 1, 0, 0); const ox = Math.round(fx0 * 2), oy = Math.round(FOOTY * 2), by = st === 'play' && Math.floor((t + 9) * 1.6) % 2 ? -2 : 0;
        g.drawImage(PART.l.c, ox + PART.l.x, oy + PART.l.y - (ph ? 4 : 0)); g.drawImage(PART.r.c, ox + PART.r.x, oy + PART.r.y - (ph ? 0 : walk > 0 ? 4 : 0)); g.drawImage(PART.u.c, ox + PART.u.x, oy + PART.u.y + by); g.setTransform(2, 0, 0, 2, 0, 0); }
      if (st === 'won') bag();
      /* 결과 */
      if (pop) { if (pop.boss) bubble(pop.s, BOSSX - 10, GY + GH - 30, pop.col === '#ff8a7a' ? '#c8302a' : '#7a5a10');
        else { const k = Math.min(1, endT / .18); F(g, 40 * (1.3 - .3 * k), 900); g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 7; g.strokeStyle = '#141210'; g.globalAlpha = k; g.strokeText(pop.s, CX, CY + CR + 32); g.fillStyle = pop.col; g.fillText(pop.s, CX, CY + CR + 32); g.globalAlpha = 1; } }
      g.textAlign = 'left';
    });
  } };
