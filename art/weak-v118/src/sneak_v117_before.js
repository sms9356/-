/* ==== 지부장 눈 피하기(sneak) v8.7 리마스터 — 퇴근 직전 사무실(옆에서 본 모습) · 지부장 책상(BOSS_FACE 원형 그대로) · 시선 빛 · 비상구 · 직원 9명(사용자 전신 그림) ==== */
/* 규칙은 그대로: 누르고 있는 동안 160px/s(완화 135) · 30 → 702(무대 852 − 150) · 일함 1.2~2.0초(다음부터 0.8~2.0) → '…?' 0.38초(완화 0.65) → 쳐다봄 0.8~1.5초 · 쳐다본 뒤 0.1초 넘게 누르고 있으면 실패 · 18초
   바뀐 것(난이도 조금 올림): 보통 난이도에서 '…?' 4번 중 1번은 0.26초만에 고개를 듦(원래 식은 반응 0.48초 안이면 늘 성공 — art/sneak-v87/tools/sneak_model2.js)
   더한 것: 일하는 중 가끔 커피 마시기 · 헛기침(완화엔 없음) — 고개는 들지 않음('…?' 없이 쳐다보는 일은 없음) */
const SNK_MAPS = [
  { id: 'sunset', name: '오후 5시 57분 영업팀', wall: ['#e2d6c0', '#cdbfa6'], floor: ['#a8957a', '#8e7c62'], sky: ['#f6b26a', '#d0708a'], part: '#8a9aa8', carpet: '#7a6a56' },
  { id: 'rain', name: '비 오는 기획팀', wall: ['#ccd2d4', '#b4bcc0'], floor: ['#8a949a', '#727c84'], sky: ['#7a8a98', '#56646e'], part: '#7a8a7a', carpet: '#5e6870' },
  { id: 'blue', name: '해 질 녘 개발팀', wall: ['#d4d8e4', '#bcc2d2'], floor: ['#9496a8', '#7a7c90'], sky: ['#8a9ad8', '#e09aa0'], part: '#6a7a9a', carpet: '#5a5c74' },
  { id: 'wood', name: '월말 총무팀', wall: ['#e0d2b8', '#c8b896'], floor: ['#9a7a58', '#806446'], sky: ['#f0c070', '#c87850'], part: '#9a8a6a', carpet: '#6e5640' },
  { id: 'night', name: '불 꺼지기 직전 사무실', wall: ['#7a7a8a', '#5e5e70'], floor: ['#4e4e5c', '#3c3c48'], sky: ['#2a3060', '#4a3a6a'], part: '#4a5466', carpet: '#34343e' }
];
const SNK_NAMES = { '02': '김병살', '03': '싱유', '04': '목츄리', '05': '라무', '06': '메루', '07': '김쿼카', '08': '한아련', '09': '이투', '10': '모나양' };
const SNK_BAG = { map: -1, staff: -1 };
G.sneak = { id: 'sneak', name: '지부장 눈 피하기', cmd: '지부장이 안 볼 때만 움직여라', hint: '마우스 버튼이나 스페이스를 누르고 있는 동안 이동', boss: '(모니터를 보며) 타닥타닥…', time: 18, need: 9.5,
  setup(root, c) {
    const TST = window.__sneakTest || null, W = 852, H = 548, X0 = 30, goal = W - 150, speed = c.relax ? 135 : 160, FY = 522;
    const STAFF = ['02', '03', '04', '05', '06', '07', '08', '09', '10'];
    let si = TST && TST.staff != null ? Math.max(0, STAFF.indexOf(String(TST.staff))) : Math.floor(Math.random() * 9); if (!(TST && TST.staff != null) && si === SNK_BAG.staff) si = (si + 1 + Math.floor(Math.random() * 8)) % 9; SNK_BAG.staff = si;
    let mi = TST && TST.map != null ? Math.max(0, SNK_MAPS.findIndex((m, i) => m.id === TST.map || i === TST.map)) : Math.floor(Math.random() * 5); if (!(TST && TST.map != null) && mi === SNK_BAG.map) mi = (mi + 1 + Math.floor(Math.random() * 4)) % 5; SNK_BAG.map = mi;
    const sid = STAFF[si], M = SNK_MAPS[mi], NAME = SNK_NAMES[sid] || '김사원'; let PARTS = null; staffParts(sid, 236, p => { PARTS = p; });
    let sd = TST && TST.seed ? TST.seed : 0; const R = sd ? () => { sd = (sd * 16807) % 2147483647; return (sd - 1) / 2147483646; } : Math.random; if (sd) for (let k = 0; k < 4; k++) R(); const rnd = (a, b) => a + R() * (b - a);
    const FACES = {}; for (const f of ['down', 'sus', 'angry', 'idle', 'shock']) { const im = new Image(); im.src = BOSS_FACE[f] || BOSS_FACE.idle; FACES[f] = im; }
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
    let ds = 11 + mi * 59; const rr = () => { ds = (ds * 16807) % 2147483647; return (ds - 1) / 2147483646; };
    if (!document.getElementById('sk-css')) document.head.append(h('style', { id: 'sk-css' }, `
.sk{position:absolute;inset:0;overflow:hidden;background:#2a2620;font-family:'Galmuri11','Galmuri Display',sans-serif;user-select:none;-webkit-user-select:none;touch-action:none;color:#fff}
.sk-cv{position:absolute;left:0;top:0;width:100%;height:100%;display:block;cursor:pointer}
.sk-tag{position:absolute;left:12px;top:10px;padding:5px 10px;border-radius:8px;background:rgba(16,14,12,.74);box-shadow:0 0 0 2px rgba(255,255,255,.14) inset;font-size:12px;line-height:1.3;pointer-events:none}
.sk-tag b{display:block;font-size:15px;color:#ffd36b}
.sk-hud{position:absolute;right:12px;top:10px;padding:7px 12px;border-radius:8px;background:rgba(16,14,12,.74);box-shadow:0 0 0 2px rgba(255,255,255,.14) inset;font-size:13px;pointer-events:none}
.sk-hud b{font-size:19px;color:#ffe08a;margin:0 2px}
.sk-tip{position:absolute;left:50%;bottom:10px;transform:translateX(-50%);margin:0;padding:5px 12px;border-radius:8px;background:rgba(16,14,12,.72);font-size:12px;white-space:nowrap;pointer-events:none}
`));
    root.classList.add('sk');
    const cv = h('canvas', { class: 'sk-cv', width: W * 2, height: H * 2 }), g = cv.getContext('2d');
    const nB = h('b', null, '0'), hud = h('div', { class: 'sk-hud' }, '비상구까지 ', nB, '%');
    root.append(cv, h('div', { class: 'sk-tag' }, h('b', null, M.name), '지부장 몰래 비상구로'), hud, h('p', { class: 'sk-tip' }, '“…?” 가 뜨면 곧 고개를 듭니다. 손을 떼세요.'));
    const mk = (w, hh) => { const k = document.createElement('canvas'); k.width = w * 2; k.height = hh * 2; const q = k.getContext('2d'); q.scale(2, 2); return [k, q]; };
    const F = (q, px, wt) => { q.font = `${wt || 700} ${px}px 'Galmuri11',sans-serif`; };
    const BX = 372, BY = 206;   // 지부장 얼굴 가운데

    /* ---------- 배경: 벽 · 창 · 시계 · 칸막이 · 지부장 책상 뒤 ---------- */
    const [bgC, q] = mk(W, H); {
      const wg = q.createLinearGradient(0, 0, 0, 330); wg.addColorStop(0, M.wall[0]); wg.addColorStop(1, M.wall[1]); q.fillStyle = wg; q.fillRect(0, 0, W, 330);
      q.fillStyle = 'rgba(0,0,0,.035)'; for (let x = 0; x < W; x += 34) q.fillRect(x, 0, 2, 330);
      /* 창 */
      for (const wx of [40, 520]) { const sg = q.createLinearGradient(0, 40, 0, 190); sg.addColorStop(0, M.sky[0]); sg.addColorStop(1, M.sky[1]); q.fillStyle = '#6a6258'; q.fillRect(wx - 6, 34, 192, 162); q.fillStyle = sg; q.fillRect(wx, 40, 180, 150);
        q.save(); q.beginPath(); q.rect(wx, 40, 180, 150); q.clip(); q.fillStyle = 'rgba(30,30,44,.5)'; for (let k = 0; k < 9; k++) { const bw = 14 + rr() * 18, bh = 30 + rr() * 80; q.fillRect(wx + k * 21 + rr() * 6, 190 - bh, bw, bh); }
        q.fillStyle = M.id === 'night' ? 'rgba(255,230,150,.8)' : 'rgba(255,230,160,.45)'; for (let k = 0; k < 18; k++) q.fillRect(wx + 4 + rr() * 170, 120 + rr() * 66, 2, 3); q.restore();
        q.fillStyle = '#e8e2d6'; q.fillRect(wx + 88, 40, 4, 150); q.fillRect(wx, 112, 180, 4); q.fillStyle = 'rgba(255,255,255,.5)'; for (let k = 0; k < 9; k++) q.fillRect(wx, 44 + k * 8, 180, 2); }
      /* 벽 액자 · 실적표 */
      q.fillStyle = '#fffdf6'; q.fillRect(254, 52, 70, 54); q.strokeStyle = '#5a4a3a'; q.lineWidth = 3; q.strokeRect(254, 52, 70, 54); q.fillStyle = '#c8402f'; for (let k = 0; k < 5; k++) { const bh = 8 + rr() * 26; q.fillRect(262 + k * 12, 100 - bh, 8, bh); } q.fillStyle = '#3a3a3a'; F(q, 7); q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText('이번 달 실적', 289, 60);
      /* 비상구 쪽 벽(오른쪽 앞, 비스듬) */
      q.fillStyle = 'rgba(0,0,0,.28)'; q.fillRect(0, 326, W, 6);
      const fg = q.createLinearGradient(0, 330, 0, H); fg.addColorStop(0, M.floor[0]); fg.addColorStop(1, M.floor[1]); q.fillStyle = fg; q.fillRect(0, 330, W, H - 330);
      q.strokeStyle = 'rgba(0,0,0,.07)'; q.lineWidth = 1; for (let k = -12; k < 24; k++) { q.beginPath(); q.moveTo(426 + k * 40, 330); q.lineTo(426 + k * 76, H); q.stroke(); } for (let y = 352; y < H; y += 22 + (y - 330) * .12) { q.beginPath(); q.moveTo(0, y); q.lineTo(W, y); q.stroke(); }
      /* 앞쪽 통로 카펫(내가 걷는 길) */
      q.fillStyle = M.carpet; q.fillRect(0, 470, W, 70); q.fillStyle = 'rgba(255,255,255,.07)'; q.fillRect(0, 470, W, 3); q.fillStyle = 'rgba(0,0,0,.12)'; q.fillRect(0, 537, W, 3);
      /* 칸막이(뒤쪽 팀 자리) */
      const part = (x, w) => { q.fillStyle = 'rgba(0,0,0,.18)'; q.fillRect(x + 4, 400, w, 8); q.fillStyle = M.part; q.fillRect(x, 330, w, 74); q.fillStyle = 'rgba(255,255,255,.14)'; q.fillRect(x, 330, w, 4); q.fillStyle = 'rgba(0,0,0,.12)'; for (let k = 1; k < w / 60; k++) q.fillRect(x + k * 60, 334, 2, 70);
        for (let k = 0; k < w / 60 - .5; k++) { const mx = x + 14 + k * 60; q.fillStyle = '#2a2d34'; q.fillRect(mx, 304, 30, 26); q.fillStyle = M.id === 'night' ? '#2a3a5a' : '#4a6a8a'; q.fillRect(mx + 3, 307, 24, 18); q.fillStyle = '#3a3d44'; q.fillRect(mx + 12, 330, 6, 4); } };
      part(-10, 250); part(600, 262);
      /* 지부장 의자 등받이 */
      q.fillStyle = '#3a2a22'; q.beginPath(); q.roundRect(BX - 62, 150, 124, 160, 16); q.fill(); q.fillStyle = 'rgba(255,255,255,.08)'; q.fillRect(BX - 54, 158, 8, 140); }

    /* 지부장 책상 앞판 · 모니터 뒤판(앞 그림) */
    const [dkC, dq] = mk(W, H); {
      dq.fillStyle = 'rgba(0,0,0,.25)'; dq.fillRect(246, 384, 300, 10);
      const tg = dq.createLinearGradient(0, 296, 0, 312); tg.addColorStop(0, '#9a6a42'); tg.addColorStop(1, '#7a4e2e'); dq.fillStyle = tg; dq.fillRect(232, 296, 300, 16); dq.fillStyle = '#6a4226'; dq.fillRect(240, 312, 284, 76); dq.fillStyle = 'rgba(255,255,255,.07)'; dq.fillRect(240, 312, 284, 3);
      dq.strokeStyle = 'rgba(0,0,0,.25)'; dq.lineWidth = 2; dq.strokeRect(256, 324, 120, 52); dq.strokeRect(388, 324, 120, 52);
      dq.fillStyle = '#d8b25a'; dq.fillRect(326, 280, 92, 18); dq.fillStyle = '#2a1a0a'; F(dq, 9, 900); dq.textAlign = 'center'; dq.textBaseline = 'middle'; dq.fillText('지부장 지피티', 372, 289.5);
      /* 모니터 뒤판(지부장 쪽을 보는 모니터) */
      dq.fillStyle = '#2a2d34'; dq.beginPath(); dq.roundRect(430, 206, 96, 74, 6); dq.fill(); dq.fillStyle = '#3a3e48'; dq.fillRect(438, 214, 80, 58); dq.fillStyle = '#20232a'; dq.fillRect(470, 280, 16, 16); dq.fillStyle = '#2a2d34'; dq.fillRect(458, 292, 40, 6);
      dq.fillStyle = 'rgba(120,180,255,.2)'; dq.fillRect(426, 206, 4, 74);
      /* 결재 서류 더미 · 명함꽂이 */
      for (let k = 0; k < 4; k++) { dq.fillStyle = k % 2 ? '#fffdf6' : '#f2ecde'; dq.fillRect(250 + k * 2, 282 - k * 5, 52, 6); } dq.fillStyle = '#c8402f'; dq.fillRect(256, 268, 14, 3); }

    /* 비상구(오른쪽 앞) — 문은 따로 그려서 열림 */
    const DX = 730;
    const drawDoor = open => { g.fillStyle = '#3a3a3a'; g.fillRect(DX - 6, 252, 128, 288); g.fillStyle = '#1e2a22'; g.fillRect(DX, 258, 116, 282);
      const ow = Math.round(116 * (1 - open * .82)); const dg = g.createLinearGradient(DX, 0, DX + 116, 0); dg.addColorStop(0, '#8a9aa2'); dg.addColorStop(1, '#6a7a82'); g.fillStyle = dg; g.fillRect(DX + 116 - ow, 258, ow, 282);
      if (open > 0) { const lg = g.createLinearGradient(DX, 0, DX + 116 - ow, 0); lg.addColorStop(0, 'rgba(255,240,190,.75)'); lg.addColorStop(1, 'rgba(255,240,190,.2)'); g.fillStyle = lg; g.fillRect(DX, 258, 116 - ow, 282); }
      g.fillStyle = '#c8ccd0'; g.fillRect(DX + 116 - ow + 8, 392, Math.max(4, ow * .3), 7);
      g.fillStyle = '#1a3a22'; g.fillRect(DX + 6, 218, 104, 28); g.fillStyle = `rgba(60,220,110,${.75 + .25 * Math.sin(t * 3)})`; g.fillRect(DX + 9, 221, 98, 22); g.fillStyle = '#fff'; F(g, 13, 900); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('비상구', DX + 66, 232.5);
      g.fillStyle = '#fff'; g.fillRect(DX + 16, 226, 9, 12); g.fillStyle = '#1a3a22'; g.fillRect(DX + 19, 228, 3, 3); g.fillRect(DX + 18, 232, 5, 5); };

    /* ---------- 상태(원래 식) ---------- */
    let x = X0, hold = false, state = 'work', tm = rnd(1.2, 2.0), lookT = 0, t = 0, st = 'play', endT = 0, pop = null, walkT = 0, feint = null, feintDone = false, warnN = 0, lookN = 0, typeT = 0;
    const say = (s, col, px, py, big) => { pop = { s, col, x: px, y: py, t: 0, big }; };
    const set = s => { state = s; if (s === 'look') { lookT = 0; lookN++; tone(196, .12, 'sawtooth', .05); } if (s === 'warn') { warnN++; tone(660, .05, 'triangle', .05); } if (s === 'work') feintDone = false; };
    c.on(cv, 'pointerdown', e => { hold = true; e.preventDefault(); });
    c.on(window, 'pointerup', () => hold = false); c.on(window, 'pointercancel', () => hold = false); c.on(window, 'blur', () => hold = false);
    c.on(window, 'keydown', e => { if (e.code === 'Space') { hold = true; e.preventDefault(); } });
    c.on(window, 'keyup', e => { if (e.code === 'Space') hold = false; });
    window.__toegun.sneak = { st: () => ({ t: +t.toFixed(3), st, state, tm: +tm.toFixed(3), x: +x.toFixed(1), goal, hold, lookT: +lookT.toFixed(3), feint: feint && feint.k, warnN, lookN, map: M.id, staff: sid }) };
    c.cleanup(() => { window.__sneakLast = { st, x: +x.toFixed(1), goal, t: +t.toFixed(2), warnN, lookN, map: M.id, staff: sid }; delete window.__toegun.sneak; });

    /* 지부장 그리기 */
    const drawBoss = face => { const bob = state === 'work' && !feint ? Math.round(Math.sin(typeT * 18) * 1) : 0, up = state === 'look' ? -6 : state === 'warn' ? -3 : 0;
      const bu = bustOf(FACES[face], face, 100, 64), hy = BY + bob + up; if (bu) g.drawImage(bu.c, BX - 50 - bu.x, hy - 50, bu.w, bu.h); const SH = bu ? bu.shirtD : '#3b4c87';
      /* 팔(타자 · 커피) */
      const ty = state === 'work' && !feint ? Math.round(Math.sin(typeT * 22) * 2) : 0; g.fillStyle = SH; g.strokeStyle = '#1d1b22'; g.lineWidth = 2; for (const ax of [BX + 40, BX - 58]) { g.beginPath(); g.roundRect(ax, BY + 56 + up, 18, 38, 6); g.fill(); g.stroke(); } g.fillStyle = '#f0c8a0'; g.beginPath(); g.arc(BX + 46, BY + 92 + ty, 7, 0, 7); g.fill();
      if (feint && feint.k === 'coffee') { const u = Math.sin(Math.min(1, feint.t / feint.d) * Math.PI), my = BY + 88 - u * 52; g.fillStyle = '#f0c8a0'; g.beginPath(); g.arc(BX - 30, my + 6, 7, 0, 7); g.fill(); g.fillStyle = '#fff'; g.fillRect(BX - 40, my - 10, 18, 20); g.fillStyle = '#c8402f'; g.fillRect(BX - 40, my - 4, 18, 4); g.strokeStyle = '#fff'; g.lineWidth = 3; g.beginPath(); g.arc(BX - 20, my, 5, -1.3, 1.3); g.stroke(); }
      else { g.fillStyle = '#f0c8a0'; g.beginPath(); g.arc(BX - 42, BY + 92 - ty, 7, 0, 7); g.fill(); }
    };
    const bubble = (s, col, bg) => { const bx = BX + 70, by = BY - 66; F(g, 16, 900); const w = Math.max(56, g.measureText(s).width + 26); g.fillStyle = bg; g.beginPath(); g.roundRect(bx, by, w, 34, 10); g.fill(); g.beginPath(); g.moveTo(bx + 8, by + 30); g.lineTo(bx - 8, by + 48); g.lineTo(bx + 22, by + 32); g.fill(); g.fillStyle = col; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(s, bx + w / 2, by + 17.5); };

    c.frame(dt => {
      if (st === 'play') { t += dt; tm -= dt; typeT += dt;
        if (tm <= 0) { if (state === 'work') { set('warn'); tm = c.relax ? 0.65 : R() < .25 ? 0.26 : 0.38; } else if (state === 'warn') { set('look'); tm = rnd(0.8, 1.5); } else { set('work'); tm = rnd(0.8, 2.0); } }
        /* 헛동작: 일하는 중 · 남은 시간이 넉넉할 때만(고개는 안 듦) */
        if (!c.relax && state === 'work' && !feint && !feintDone && tm > 1.05 && R() < dt * .9) { feintDone = true; feint = { k: R() < .6 ? 'coffee' : 'cough', t: 0, d: .8 }; if (feint.k === 'cough') { tone(230, .08, 'square', .04); c.after(140, () => tone(210, .1, 'square', .04)); } else tone(520, .06, 'sine', .03); }
        if (feint) { feint.t += dt; if (feint.t > feint.d || state !== 'work') feint = null; }
        if (state === 'look') { lookT += dt; if (hold && lookT > 0.1) { st = 'bad'; endT = 0; c.pause(true); sfx.tap(); tone(150, .3, 'sawtooth', .05); say(`${NAME}, 어디 가나?`, '#ff8a7a', BX + 150, BY - 90);
          c.after(1000, () => c.fail(`움직이다가 지부장과 눈이 마주쳤습니다.\n“${NAME}, 어디 가나?”`)); } }
        const moving = st === 'play' && hold && state !== 'look';
        if (moving) { x += speed * dt; walkT += dt; }
        if (st === 'play' && x >= goal) { x = goal; st = 'won'; endT = 0; c.pause(true); sfx.ok(); say('퇴근 성공!', '#ffe08a', 426, 160, 1); c.after(1000, () => c.win()); }
        nB.textContent = String(Math.min(100, Math.floor((x - X0) / (goal - X0) * 100)));
      } else endT += dt;

      g.setTransform(2, 0, 0, 2, 0, 0); g.drawImage(bgC, 0, 0, W, H);
      /* 시계 */
      { const cx = 470, cy = 92; g.fillStyle = '#2a2a2a'; g.beginPath(); g.arc(cx, cy, 26, 0, 7); g.fill(); g.fillStyle = '#fffdf6'; g.beginPath(); g.arc(cx, cy, 22, 0, 7); g.fill(); const mm = 57 + Math.min(2.9, t / 18 * 3); const hand = (a, l, w, col) => { g.strokeStyle = col; g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.sin(a) * l, cy - Math.cos(a) * l); g.stroke(); };
        hand(((5 + mm / 60) / 12) * Math.PI * 2, 11, 3, '#2a2a2a'); hand(mm / 60 * Math.PI * 2, 17, 2, '#2a2a2a'); hand((t % 60) / 60 * Math.PI * 2 * 6, 19, 1, '#c8402f'); }
      /* 지부장 */
      const face = st === 'won' ? 'shock' : st === 'bad' ? 'angry' : state === 'look' ? 'angry' : state === 'warn' ? 'sus' : 'down';
      drawBoss(face); g.drawImage(dkC, 0, 0, W, H);
      /* 타자 소리 · 말풍선 */
      if (st === 'play') { if (state === 'look') bubble('!!', '#fff', '#c8402f'); else if (state === 'warn') bubble('…?', '#3a2a10', '#ffe08a'); else if (feint) bubble(feint.k === 'coffee' ? '후루룩' : '흠흠', '#3a3a3a', 'rgba(255,253,246,.92)');
        else { g.fillStyle = 'rgba(255,253,246,.8)'; F(g, 11, 900); g.textAlign = 'center'; for (let k = 0; k < 2; k++) { const p = (typeT * 1.6 + k * .5) % 1; g.globalAlpha = 1 - p; g.fillText('타닥', BX + 80 + k * 26, BY + 20 - p * 30); } g.globalAlpha = 1; } }
      /* 시선 빛(쳐다볼 때) */
      if (state === 'look' && st !== 'won') { const a = Math.min(1, lookT / .12); const lg = g.createLinearGradient(0, BY, 0, H); lg.addColorStop(0, `rgba(255,90,60,${.32 * a})`); lg.addColorStop(1, `rgba(255,90,60,${.14 * a})`); g.fillStyle = lg; g.beginPath(); g.moveTo(BX - 10, BY + 8); g.lineTo(BX + 10, BY + 8); g.lineTo(W + 40, H); g.lineTo(-40, H); g.closePath(); g.fill(); }
      else if (state === 'warn' && st === 'play') { g.fillStyle = `rgba(255,220,90,${.08 + .06 * Math.sin(t * 30)})`; g.beginPath(); g.moveTo(BX - 8, BY + 8); g.lineTo(BX + 8, BY + 8); g.lineTo(W * .8, H); g.lineTo(W * .2, H); g.closePath(); g.fill(); }
      /* 비상구 */
      drawDoor(st === 'won' ? Math.min(1, endT / .35) : Math.max(0, (x - (goal - 90)) / 90) * .15);
      /* 나(앞 통로) */
      if (PARTS) { const fx = st === 'won' ? x + Math.min(1, endT / .5) * 70 : x, walk = st === 'play' && hold && state !== 'look' || st === 'won' && endT < .5, ph = Math.floor((st === 'won' ? endT : walkT) * 9) % 2;
        g.fillStyle = 'rgba(0,0,0,.25)'; g.beginPath(); g.ellipse(fx, FY + 2, 26, 7, 0, 0, 7); g.fill();
        g.setTransform(1, 0, 0, 1, 0, 0); const ox = Math.round(fx * 2), oy = Math.round(FY * 2), a = walk ? (ph ? -4 : 0) : 0, b = walk ? (ph ? 0 : -4) : 0, bob = walk && ph ? -2 : 0;
        g.drawImage(PARTS.l.c, ox + PARTS.l.x, oy + PARTS.l.y + a); g.drawImage(PARTS.r.c, ox + PARTS.r.x, oy + PARTS.r.y + b); g.drawImage(PARTS.u.c, ox + PARTS.u.x, oy + PARTS.u.y + bob); g.setTransform(2, 0, 0, 2, 0, 0);
        const mark = st === 'won' ? '♪' : st === 'bad' ? '!' : state === 'look' ? '쉿' : ''; if (mark) { F(g, mark === '쉿' ? 18 : 26, 900); g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 5; g.strokeStyle = '#111'; g.strokeText(mark, fx + 40, FY - 122); g.fillStyle = st === 'won' ? '#ffe08a' : st === 'bad' ? '#ff6a55' : '#cfe6ff'; g.fillText(mark, fx + 40, FY - 122); }
        if (state === 'look' && st === 'play') { g.fillStyle = '#8ac8ff'; g.beginPath(); g.ellipse(fx - 30, FY - 104 + (t * 20 % 6), 3, 5, 0, 0, 7); g.fill(); } }
      /* 바닥 진행 표시 */
      { const y = 543; g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(X0, y - 2, goal - X0, 4); g.fillStyle = '#9affc8'; g.fillRect(X0, y - 2, x - X0, 4); g.fillStyle = '#3ad070'; g.fillRect(goal - 3, y - 6, 6, 12); }
      if (pop) { pop.t += dt; const life = pop.big ? 9 : 9; if (pop.t > life) pop = null; else { F(g, pop.big ? 36 : 22, 900); g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 6; g.strokeStyle = '#141210'; g.strokeText(pop.s, pop.x, pop.y); g.fillStyle = pop.col; g.fillText(pop.s, pop.x, pop.y); } }
      g.textAlign = 'left';
    });
  } };