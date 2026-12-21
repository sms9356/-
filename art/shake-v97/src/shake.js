/* ==== 토너 흔들기(shake) v9.7 리마스터 — 복사실 5곳 · 1인칭으로 두 손에 쥔 토너 카트리지 · 줄 선 동료 둘(사용자 전신 그림) · 칸막이 너머 지부장(BOSS_FACE 상반신) ==== */
/* 규칙은 그대로: 마우스를 좌우로 흔들면 움직인 만큼(도트 단위 |dx| 최대 14 × 0.38, 완화 0.5) · ← → (A D) 번갈아 누르면 한 번에 6(완화 8) 게이지가 오르고,
   게이지는 1초에 10씩 줄어듦, 100이 되면 성공, 10초
   바뀐 것(조금 어렵게): 보통에서는 게이지가 1초에 12씩 줄어듦(완화는 10 그대로)
   효과: 카트리지 잔상 · 흔들 때 기울기 · 토너 창 속 가루가 출렁이며 차오름 · 방향 바꿀 때 끝에서 토너 먼지 · 속도선 · '착!' '착!' 연타 수 · 50% '반쯤!' 80% '거의!' · 70% 넘으면 금빛 테
   · 다 차면 카트리지가 복합기에 쑥 들어가고 초록 불 · '인쇄 중' · 종이가 쏟아져 나옴 · '인쇄 재개!' 도장 · 동료 점프 · 지부장 표정, 복합기 '토너 부족' 깜빡임, 맵마다 햇살 먼지 · 모니터 빛 · 창밖 야경 · 로비 행인 · 흔들리는 전구 */
const TNR_MAPS = [
  { id: 'copy', name: '3층 복사실', bg: '#cfc6b4' },
  { id: 'sales', name: '영업팀 복합기 앞', bg: '#c4cdd6' },
  { id: 'night', name: '야근 중 복합기', bg: '#1c2030' },
  { id: 'lobby', name: '1층 로비 인쇄 코너', bg: '#d8d4cc' },
  { id: 'storage', name: '지하 비품 창고', bg: '#4a4036' }
];
const TNR_NAMES = { '02': '김병살', '03': '싱유', '04': '목츄리', '05': '라무', '06': '메루', '07': '김쿼카', '08': '한아련', '09': '이투', '10': '모나양' };
const TNR_SAY = ['아직이야?', '흔들어 흔들어!', '토너 묻는다~', '내 서류 급한데…', '세게!', '오, 차오른다!', '팔 아프겠다…', '조금만 더!'];
const TNR_BAG = { map: -1 };
add({ id: 'shake', name: '토너 흔들기', cmd: '토너를 마구 흔들어 게이지를 채워라', hint: '마우스를 좌우로 빠르게 흔들기 (또는 ← → 번갈아 연타) · 토너 창이 가득 차면 복합기에 꽂힘', boss: '토너 부족이라네. 흔들면 몇 장 더 나와.', time: 10, lv: 1, icon: '🫨',
  setup(root, c) {
    const TST = window.__shakeTest || null, W = 852, H = 548, PH = 430, PF = 524;
    const GK = c.relax ? 8 : 6, GM = c.relax ? .5 : .38, DECAY = c.relax || (TST && TST.orig) ? 10 : 12;
    let mi = TST && TST.map != null ? Math.max(0, TNR_MAPS.findIndex((m, i) => m.id === TST.map || i === TST.map)) : Math.floor(Math.random() * 5); if (!(TST && TST.map != null) && mi === TNR_BAG.map) mi = (mi + 1 + Math.floor(Math.random() * 4)) % 5; TNR_BAG.map = mi;
    const M = TNR_MAPS[mi], SIDS = Object.keys(TNR_NAMES);
    let sd = TST && TST.seed ? TST.seed : 0; const R = sd ? () => { sd = (sd * 16807) % 2147483647; return (sd - 1) / 2147483646; } : Math.random; if (sd) for (let k = 0; k < 4; k++) R();
    const me = TST && TST.staff && TNR_NAMES[TST.staff] ? TST.staff : SIDS[Math.floor(R() * 9)], rest = SIDS.filter(s => s !== me); for (let i = rest.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [rest[i], rest[j]] = [rest[j], rest[i]]; }
    const JACKET = { '06': 'rgb(184,160,134)', '10': 'rgb(192,168,142)' }, myJ = JACKET[me] || 'rgb(50,46,56)';
    const Q = [{ sid: rest[0], x: 612 }, { sid: rest[1], x: 734 }].map((o, i) => ({ ...o, i, j: 0, jv: 0, tap: 0, say: '', sayT: 0, mark: '', markT: 0 }));
    const PART = {}; for (const o of Q) staffParts(o.sid, PH, p => { PART[o.sid] = p; });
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
      q.strokeStyle = col(.74); q.lineWidth = 3; q.lineCap = 'round'; for (const [x0, dx] of [[L[2][0], 1], [Rr[2][0], -1]]) { q.beginPath(); q.moveTo(x0 + dx * 26, P + 18); q.quadraticCurveTo(x0 + dx * 30, P + bh * .5, x0 + dx * 28, yB); q.stroke(); }
      let vm = P / 2, vd = 0; if (sL >= 0 && sR - sL > 6) { vm = (sL + sR) / 2; vd = Math.min(bh * .45, (sR - sL) * .8 + 10); q.fillStyle = skinC; q.beginPath(); q.moveTo(sL - 1, yT); q.lineTo(sR + 1, yT); q.lineTo(vm, P + vd); q.closePath(); q.fill();
        q.fillStyle = 'rgba(120,60,40,.18)'; q.beginPath(); q.moveTo(vm - (sR - sL) * .25, P); q.lineTo(vm + (sR - sL) * .25, P); q.lineTo(vm, P + vd * .8); q.fill();
        q.strokeStyle = '#cfd8e6'; q.lineWidth = 6; q.lineJoin = 'round'; q.beginPath(); q.moveTo(sL - 3, yT); q.lineTo(vm, P + vd); q.lineTo(sR + 3, yT); q.stroke(); q.strokeStyle = 'rgba(90,100,130,.5)'; q.lineWidth = 1.5; q.beginPath(); q.moveTo(sL - 7, yT); q.lineTo(vm, P + vd + 4); q.lineTo(sR + 7, yT); q.stroke(); }
      q.drawImage(im, 0, 0, P, P);
      q.save(); q.globalCompositeOperation = 'source-atop'; const BND = 30, og = q.createLinearGradient(0, P - BND, 0, P); og.addColorStop(0, col(1, 0)); og.addColorStop(.6, col(1, .55)); og.addColorStop(1, col(1, 1)); q.fillStyle = og;
      if (sL >= 0 && sR - sL > 6) { q.fillRect(-pad, P - BND, sL - 6 + pad, BND); q.fillRect(sR + 6, P - BND, P + pad - sR - 6, BND);
        const kg = q.createLinearGradient(0, P - 14, 0, P); kg.addColorStop(0, skinA(0)); kg.addColorStop(1, skinA(.9)); q.fillStyle = kg; q.beginPath(); q.moveTo(sL + 2, P - 14); q.lineTo(sR - 2, P - 14); q.lineTo(sR, P); q.lineTo(sL, P); q.fill();
        q.globalCompositeOperation = 'source-over'; q.strokeStyle = '#cfd8e6'; q.lineWidth = 6; q.beginPath(); q.moveTo(sL - 3, P - 4); q.lineTo(vm, P + vd); q.lineTo(sR + 3, P - 4); q.stroke(); }
      else q.fillRect(-pad, P - BND, P + pad * 2, BND); q.restore();
      return { c: k, x: pad * s, w: Wp * s, h: Hp * s, shirt: col(1) };
    };
    const BUST = {}, bustOf = (im, key, D, BH) => { if (BUST[key]) return BUST[key]; if (!(im && im.complete && im.naturalWidth)) return null; return BUST[key] = mkBust(im, D, BH); };
    for (const f in FACES) { const go = () => bustOf(FACES[f], f, 112, 76); if (FACES[f].complete && FACES[f].naturalWidth) go(); else FACES[f].addEventListener('load', go, { once: true }); }
    let ds = 53 + mi * 71; const rr = () => { ds = (ds * 16807) % 2147483647; return (ds - 1) / 2147483646; };
    if (!document.getElementById('tnr-css')) document.head.append(h('style', { id: 'tnr-css' }, `
.tnr{position:absolute;inset:0;overflow:hidden;background:#cfc6b4;font-family:'Galmuri11','Galmuri Display',sans-serif;user-select:none;-webkit-user-select:none;touch-action:none;color:#fff;cursor:ew-resize}
.tnr-cv{position:absolute;left:0;top:0;width:100%;height:100%;display:block}
.tnr-vig{position:absolute;inset:0;pointer-events:none;background:radial-gradient(ellipse at 45% 55%,rgba(0,0,0,0) 50%,rgba(12,10,16,.4) 100%)}
.tnr-flash{position:absolute;inset:0;pointer-events:none;opacity:0;transition:opacity .35s;background:radial-gradient(ellipse at 22% 55%,rgba(150,255,170,.6),rgba(120,240,150,.12) 55%,rgba(120,240,150,0))}
.tnr-tag{position:absolute;left:12px;top:10px;padding:5px 10px;border-radius:8px;background:rgba(16,14,12,.74);box-shadow:0 0 0 2px rgba(255,255,255,.14) inset;font-size:12px;line-height:1.3;pointer-events:none}
.tnr-tag b{display:block;font-size:15px;color:#ffd36b}
.tnr-st{position:absolute;right:12px;top:10px;padding:7px 12px;border-radius:10px;background:rgba(16,14,12,.74);box-shadow:0 0 0 2px rgba(255,255,255,.14) inset;font-size:13px;pointer-events:none}
.tnr-st.hot{background:rgba(160,110,10,.9);color:#fff6c8;box-shadow:0 0 0 2px #ffd36b inset,0 0 14px rgba(255,211,107,.8)}
.tnr-st.ok{background:rgba(30,120,60,.92);color:#eaffe8;box-shadow:0 0 0 2px #8affa0 inset,0 0 14px rgba(120,255,150,.7)}
.tnr-bar{position:absolute;left:50%;bottom:14px;width:340px;margin-left:-170px;height:22px;border-radius:11px;background:rgba(16,14,12,.78);box-shadow:0 0 0 2px rgba(255,255,255,.16) inset;pointer-events:none;overflow:hidden}
.tnr-bar i{position:absolute;left:3px;top:3px;bottom:3px;width:0;border-radius:8px;background:linear-gradient(90deg,#3a3340,#6a6478);transition:background .2s}
.tnr-bar.hot i{background:linear-gradient(90deg,#c98a1a,#ffd36b);box-shadow:0 0 10px rgba(255,211,107,.9)}
.tnr-bar b{position:absolute;inset:0;text-align:center;font-size:12px;line-height:22px;color:#fff;text-shadow:0 1px 0 #000}
`));
    root.classList.add('tnr'); root.style.background = M.bg;
    const cv = h('canvas', { class: 'tnr-cv', width: W * 2, height: H * 2 }), g = cv.getContext('2d'), flashEl = h('div', { class: 'tnr-flash' }), stEl = h('div', { class: 'tnr-st' }, '흔들어!'), barI = h('i'), barB = h('b', null, '토너 0%'), barEl = h('div', { class: 'tnr-bar' }, barI, barB);
    root.append(cv, h('div', { class: 'tnr-vig' }), flashEl, h('div', { class: 'tnr-tag' }, h('b', null, M.name), `토너 교체 · 나: ${TNR_NAMES[me]}`), stEl, barEl);
    const mk = (w, hh) => { const k = document.createElement('canvas'); k.width = w * 2; k.height = hh * 2; const q = k.getContext('2d'); q.scale(2, 2); return [k, q]; };
    const F = (q, px, wt) => { q.font = `${wt || 700} ${px}px 'Galmuri11',sans-serif`; };
    const grad = (y0, y1, cols) => { const gr = g.createLinearGradient(0, y0, 0, y1); cols.forEach((cc, i) => gr.addColorStop(i / (cols.length - 1), cc)); return gr; };
    const glowC = (() => { const [k, q] = mk(64, 64), gr = q.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,255,255,.9)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); q.fillStyle = gr; q.fillRect(0, 0, 64, 64); return k; })();
    const dustC = (() => { const [k, q] = mk(64, 64), gr = q.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(40,36,48,.75)'); gr.addColorStop(.6, 'rgba(50,46,58,.35)'); gr.addColorStop(1, 'rgba(60,56,70,0)'); q.fillStyle = gr; q.fillRect(0, 0, 64, 64); return k; })();

    /* ---------- 배경(벽 · 바닥 · 복합기 · 소품)을 한 장으로 ---------- */
    const CP = { x: 40, y: 118, w: 252, h: 330, slot: [92, 330, 150, 36], lcd: [176, 142, 92, 34], led: [276, 150], tray: [60, 236, 170, 30] };
    const bgC = (() => { const [k, q] = mk(W, H), G2 = (y0, y1, cols) => { const gr = q.createLinearGradient(0, y0, 0, y1); cols.forEach((cc, i) => gr.addColorStop(i / (cols.length - 1), cc)); return gr; };
      const FL = 352, glow = (x, y, r, col) => { const gr = q.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, col); gr.addColorStop(1, 'rgba(0,0,0,0)'); q.fillStyle = gr; q.fillRect(x - r, y - r, r * 2, r * 2); };
      const WALL = { copy: ['#ddd4c2', '#c8bea8'], sales: ['#d6dde4', '#bcc6d0'], night: ['#262a3c', '#1a1d2a'], lobby: ['#e6e2da', '#d0cbc0'], storage: ['#5a4e40', '#3e352c'] }[M.id];
      const FLR = { copy: ['#9a8a70', '#6e604a'], sales: ['#6a7480', '#4a525c'], night: ['#20222c', '#121318'], lobby: ['#c8c2b6', '#a29a8a'], storage: ['#4a4238', '#2e2822'] }[M.id];
      q.fillStyle = G2(0, FL, WALL); q.fillRect(0, 0, W, FL); q.fillStyle = G2(FL, H, FLR); q.fillRect(0, FL, W, H - FL);
      q.fillStyle = 'rgba(0,0,0,.18)'; q.fillRect(0, FL - 6, W, 6); q.fillStyle = 'rgba(255,255,255,.08)'; q.fillRect(0, FL, W, 2);
      if (M.id === 'lobby') { q.strokeStyle = 'rgba(0,0,0,.08)'; q.lineWidth = 1; for (let x = -200; x < W; x += 60) { q.beginPath(); q.moveTo(x, H); q.lineTo(x + 200, FL); q.stroke(); } for (let y = FL + 20; y < H; y += 30) { q.beginPath(); q.moveTo(0, y); q.lineTo(W, y); q.stroke(); } }
      else { q.strokeStyle = 'rgba(0,0,0,.1)'; q.lineWidth = 1; for (let y = FL + 14; y < H; y += 22) { q.beginPath(); q.moveTo(0, y); q.lineTo(W, y); q.stroke(); } }
      /* 벽 소품 */
      if (M.id === 'copy') { q.fillStyle = '#8fb8d8'; q.fillRect(330, 40, 190, 130); q.fillStyle = G2(40, 170, ['#bfe0f4', '#8fbcd8']); q.fillRect(336, 46, 178, 118); q.fillStyle = '#e8e2d4'; q.fillRect(422, 40, 6, 130); q.fillRect(330, 100, 190, 5); q.strokeStyle = '#7a705e'; q.lineWidth = 4; q.strokeRect(330, 40, 190, 130);
        q.fillStyle = '#f4f0e6'; q.fillRect(560, 58, 120, 80); q.fillStyle = '#c8402f'; F(q, 13, 900); q.textAlign = 'center'; q.fillText('복사 전 확인!', 620, 82); q.fillStyle = '#3a3340'; F(q, 10, 700); q.fillText('양면 · 흑백 · 매수', 620, 102); q.fillText('토너는 흔들어서', 620, 120);
        q.fillStyle = '#7a6a50'; q.fillRect(720, 200, 110, 152); q.fillStyle = '#9a8a6a'; for (let i = 0; i < 3; i++) q.fillRect(726, 208 + i * 48, 98, 40); q.fillStyle = '#f2ede2'; for (let i = 0; i < 3; i++) for (let j = 0; j < 5; j++) q.fillRect(732 + j * 18, 214 + i * 48, 14, 28); }
      else if (M.id === 'sales') { q.fillStyle = '#2a3440'; q.fillRect(340, 50, 240, 70); q.fillStyle = '#ffd36b'; F(q, 15, 900); q.textAlign = 'center'; q.fillText('이번 달 영업 목표 120%', 460, 80); q.fillStyle = '#8affa0'; F(q, 12, 700); q.fillText('현재 97% · 힘내자 영업팀!', 460, 104);
        for (const x of [360, 470, 580, 690]) { q.fillStyle = '#5a646e'; q.fillRect(x, 210, 90, 60); q.fillStyle = '#20262e'; q.fillRect(x + 8, 216, 74, 44); q.fillStyle = '#8a929a'; q.fillRect(x + 40, 270, 10, 14); q.fillStyle = '#c8b090'; q.fillRect(x - 10, 284, 110, 10); } }
      else if (M.id === 'night') { q.fillStyle = '#0c1020'; q.fillRect(330, 36, 460, 170); for (let i = 0; i < 26; i++) { const x = 340 + rr() * 440, w2 = 16 + rr() * 30, top = 90 + rr() * 90; q.fillStyle = ['#141a30', '#182040', '#10162a'][i % 3]; q.fillRect(x, top, w2, 206 - top); q.fillStyle = 'rgba(255,214,140,.7)'; for (let yy = top + 5; yy < 200; yy += 9) for (let xx = x + 3; xx < x + w2 - 3; xx += 6) if (rr() < .35) q.fillRect(xx, yy, 2.4, 3.4); }
        q.strokeStyle = '#3a4058'; q.lineWidth = 5; q.strokeRect(330, 36, 460, 170); q.fillStyle = '#3a4058'; q.fillRect(557, 36, 6, 170); glow(560, 330, 190, 'rgba(255,214,140,.14)'); }
      else if (M.id === 'lobby') { q.fillStyle = 'rgba(170,210,230,.45)'; q.fillRect(330, 20, 500, 300); q.strokeStyle = '#9aa4ae'; q.lineWidth = 4; for (let x = 330; x <= 830; x += 125) { q.beginPath(); q.moveTo(x, 20); q.lineTo(x, 320); q.stroke(); } q.strokeRect(330, 20, 500, 300);
        q.fillStyle = 'rgba(80,120,80,.55)'; for (let x = 360; x < 820; x += 70) { q.beginPath(); q.ellipse(x, 300, 26, 40, 0, 0, 7); q.fill(); } q.fillStyle = '#2a3440'; q.fillRect(560, 30, 150, 34); q.fillStyle = '#fff'; F(q, 14, 900); q.textAlign = 'center'; q.fillText('JIRYEOK 지력상사', 635, 53); }
      else { for (let r2 = 0; r2 < 3; r2++) { q.fillStyle = '#6a5a44'; q.fillRect(330, 110 + r2 * 80, 500, 8); for (let j = 0; j < 7; j++) { const bw = 50 + rr() * 20; q.fillStyle = ['#b08a5a', '#9a7448', '#c49a64'][j % 3]; q.fillRect(340 + j * 70, 110 + r2 * 80 - 46, bw, 46); q.fillStyle = 'rgba(0,0,0,.2)'; q.fillRect(340 + j * 70, 110 + r2 * 80 - 46, bw, 4); q.fillStyle = '#f2ede2'; q.fillRect(352 + j * 70, 110 + r2 * 80 - 34, 22, 12); } }
        q.fillStyle = '#3a342c'; q.fillRect(330, 0, 6, 352); q.fillRect(824, 0, 6, 352); }
      /* 복합기 */
      const { x, y, w: cw, h: ch } = CP; q.fillStyle = 'rgba(0,0,0,.22)'; q.beginPath(); q.ellipse(x + cw / 2 + 8, y + ch + 4, cw / 2 + 18, 14, 0, 0, 7); q.fill();
      q.fillStyle = G2(y, y + ch, M.id === 'night' ? ['#a8acb4', '#7a7e88'] : ['#eceef2', '#c4c8d0']); q.beginPath(); q.roundRect(x, y + 60, cw, ch - 60, 10); q.fill(); q.strokeStyle = '#4a4e58'; q.lineWidth = 2.5; q.stroke();
      q.fillStyle = G2(y, y + 60, ['#dcdfe6', '#b8bcc6']); q.beginPath(); q.roundRect(x + 10, y + 4, cw - 20, 58, 8); q.fill(); q.stroke(); q.fillStyle = '#8a8e98'; q.fillRect(x + 20, y + 16, cw - 120, 6); q.fillStyle = '#f6f6f2'; q.fillRect(x + 26, y - 4, cw - 140, 10); q.strokeRect(x + 26, y - 4, cw - 140, 10);
      q.fillStyle = '#2a2e36'; q.beginPath(); q.roundRect(CP.lcd[0] - 8, CP.lcd[1] - 8, CP.lcd[2] + 30, CP.lcd[3] + 18, 6); q.fill(); for (let i = 0; i < 6; i++) { q.fillStyle = ['#5a6070', '#4a5060'][i % 2]; q.fillRect(CP.lcd[0] - 2 + i * 16, CP.lcd[1] + CP.lcd[3] + 2, 12, 4); }
      q.fillStyle = '#d8dce4'; q.fillRect(CP.tray[0], CP.tray[1], CP.tray[2], CP.tray[3]); q.fillStyle = '#f8f8f4'; for (let i = 0; i < 4; i++) q.fillRect(CP.tray[0] + 10 + i, CP.tray[1] + 10 - i * 2, CP.tray[2] - 30, 3); q.strokeStyle = '#5a5e68'; q.lineWidth = 2; q.strokeRect(CP.tray[0], CP.tray[1], CP.tray[2], CP.tray[3]);
      /* 앞문 열림 · 토너 꽂는 칸 */
      q.fillStyle = '#c0c4cc'; q.fillRect(x + 14, y + 156, cw - 28, 150); q.strokeStyle = '#5a5e68'; q.lineWidth = 2; q.strokeRect(x + 14, y + 156, cw - 28, 150);
      for (let i = 0; i < 3; i++) { const yy = y + 172 + i * 44; q.fillStyle = G2(yy, yy + 38, ['#d6dae2', '#b2b6c0']); q.fillRect(x + 24, yy, cw - 48, 38); q.strokeRect(x + 24, yy, cw - 48, 38); q.fillStyle = '#6a6e78'; q.fillRect(x + cw / 2 - 26, yy + 8, 52, 7); q.fillStyle = '#f8f8f4'; q.fillRect(x + 34, yy + 26, 30, 6); q.fillStyle = '#5a5e68'; F(q, 9, 700); q.textAlign = 'left'; q.fillText(['A4', 'A4', 'A3'][i], x + 36, yy + 20); }
      q.fillStyle = '#9aa0aa'; q.beginPath(); q.moveTo(x + 14, y + 306); q.lineTo(x + cw - 14, y + 306); q.lineTo(x + cw + 6, y + 340); q.lineTo(x - 6, y + 340); q.closePath(); q.fill(); q.stroke();
      const [sx, sy, sw, sh] = CP.slot; q.fillStyle = '#16181e'; q.beginPath(); q.roundRect(sx, sy - 120, sw, sh, 6); q.fill(); q.fillStyle = '#26282f'; q.fillRect(sx + 6, sy - 114, sw - 12, 6); q.fillStyle = '#f2bb66'; F(q, 10, 900); q.textAlign = 'center'; q.fillText('▼ TONER', sx + sw / 2, sy - 120 + sh + 14);
      q.fillStyle = '#3a3e48'; F(q, 12, 900); q.fillText('JIRYEOK MFP-9', x + cw / 2, y + ch - 14);
      return k; })();
    CP.hole = [CP.slot[0], CP.slot[1] - 120, CP.slot[2], CP.slot[3]];
    /* 칸막이(지부장 앞) */
    const partC = (() => { const [k, q] = mk(272, 130); const gr = q.createLinearGradient(0, 0, 0, 130); gr.addColorStop(0, M.id === 'night' ? '#3a4058' : '#8a96a6'); gr.addColorStop(1, M.id === 'night' ? '#262a3c' : '#6a7686'); q.fillStyle = gr; q.fillRect(0, 10, 272, 120); q.fillStyle = M.id === 'night' ? '#4a5070' : '#b8c2ce'; q.fillRect(0, 0, 272, 12);
      q.fillStyle = 'rgba(255,255,255,.08)'; for (let x = 8; x < 272; x += 10) q.fillRect(x, 16, 3, 110); q.fillStyle = '#f4f0e6'; q.fillRect(150, 36, 64, 22); q.fillStyle = '#3a3340'; F(q, 11, 900); q.textAlign = 'center'; q.fillText('지부장 지피티', 182, 51); q.fillStyle = '#ffd36b'; q.fillRect(26, 30, 40, 40); q.fillStyle = '#ff9ab0'; q.fillRect(74, 40, 36, 36); return k; })();

    /* ---------- 상태 ---------- */
    let st = 'play', t = 0, gauge = 0, off = 0, offV = 0, lastKey = 0, ldir = 0, alt = 0, mx = null, lmx = null, endT = 0, sayCD = 1.6, OX = 0, OY = 0, shk = 0, hiPop = 0, why = null, lastG = -1, lastHot = null;
    const ghosts = [], dust = [], pops = [], papers = [], sparks = [], amb = [], inner = [];
    for (let i = 0; i < 26; i++) amb.push({ x: Math.random() * W, y: Math.random() * 330, ph: Math.random() * 6, v: 6 + Math.random() * 14 });
    for (let i = 0; i < 34; i++) inner.push({ u: Math.random(), v: Math.random(), vx: 0, vy: 0 });
    const setSt = (s, cl) => { if (stEl.textContent !== s) stEl.textContent = s; const want = 'tnr-st' + (cl ? ' ' + cl : ''); if (stEl.className !== want) stEl.className = want; };
    const pop = (s, x, y, col, sz) => pops.push({ s, x, y, t: 0, col: col || '#fff', sz: sz || 22 });
    const puff = (x, y, dir, n) => { for (let i = 0; i < n; i++) dust.push({ x: x + (Math.random() - .5) * 10, y: y + (Math.random() - .5) * 30, vx: dir * (40 + Math.random() * 110), vy: -20 - Math.random() * 50, r: 6 + Math.random() * 8, t: 0, life: .5 + Math.random() * .4 }); };
    const altHit = (d, strong) => { alt++; const cx = 360 + off * 4, ex = cx + d * 150; puff(ex, 400, d, strong ? 5 : 3); shk = Math.max(shk, strong ? 3 : 1.6); if (alt % 5 === 0) pop(`${alt}번!`, cx, 336, '#ffe9a8', 20); else if (Math.random() < .45) pop(d > 0 ? '착!' : '척!', ex + d * 16, 360, '#fff', 20);
      for (const o of Q) if (Math.random() < .25) o.jv = 60; };
    const win = () => { if (st !== 'play') return; st = 'won'; endT = 0; c.pause(true); setSt('인쇄 재개!', 'ok'); flashEl.style.opacity = '1'; c.after(260, () => { flashEl.style.opacity = '0'; }); tone(660, .1, 'square', .05); c.after(110, () => tone(880, .12, 'square', .05)); c.after(240, () => tone(1320, .16, 'triangle', .05));
      for (const o of Q) { o.jv = 120; o.mark = '♪'; o.markT = 2; } c.after(1150, () => c.win()); };
    const act = d => { if (st !== 'play') return; if (d !== lastKey) { lastKey = d; gauge += GK; off = d * 8; offV = d * 30; tone(200 + gauge * 5, .03, 'square', .03); altHit(d, true); } };
    c.on(window, 'keydown', e => { const d = { ArrowLeft: -1, KeyA: -1, ArrowRight: 1, KeyD: 1 }[e.code]; if (!d) return; e.preventDefault(); if (e.repeat) return; act(d); });
    const mv = e => { const p = pt(e, root); mx = p[0] / 4; };
    c.on(root, 'pointermove', mv); c.on(root, 'pointerdown', e => { e.preventDefault(); mv(e); });
    window.__toegun.shake = { st: () => ({ st, gauge: +gauge.toFixed(2), t: +t.toFixed(2), off: +off.toFixed(2), alt, map: M.id, sid: me, decay: DECAY }) };
    c.cleanup(() => { window.__shakeLast = { st, why, gauge: +gauge.toFixed(2), alt, map: M.id, staff: me, relax: !!c.relax, decay: DECAY, t: +t.toFixed(2) }; delete window.__toegun.shake; });

    /* ---------- 손 · 팔 · 카트리지 ---------- */
    /* 색 섞기: 'rgb(r,g,b)' · '#rrggbb' — f>0 밝게, f<0 어둡게 */
    const rgbOf = cc => cc[0] === '#' ? [1, 3, 5].map(i => parseInt(cc.slice(i, i + 2), 16)) : cc.match(/\d+/g).slice(0, 3).map(Number);
    const mixC = (cc, f) => `rgb(${rgbOf(cc).map(v => Math.round(f < 0 ? v * (1 + f) : v + (255 - v) * f)).join(',')})`;
    /* 팔 한 마디: 끝으로 갈수록 가늘어지는 사다리꼴 + 원통 음영(위가 밝고 아래가 어두움) */
    const seg = (ax, ay, bx, by, wa, wb, col) => { const dx = bx - ax, dy = by - ay, L = Math.hypot(dx, dy) || 1; let nx = -dy / L, ny = dx / L; if (ny > 0 || (ny === 0 && nx > 0)) { nx = -nx; ny = -ny; }
      const mx = (ax + bx) / 2, my = (ay + by) / 2, w = (wa + wb) / 2, gr = g.createLinearGradient(mx + nx * w / 2, my + ny * w / 2, mx - nx * w / 2, my - ny * w / 2);
      gr.addColorStop(0, mixC(col, .3)); gr.addColorStop(.22, mixC(col, .12)); gr.addColorStop(.55, col); gr.addColorStop(1, mixC(col, -.48));
      g.fillStyle = gr; g.beginPath(); g.moveTo(ax + nx * wa / 2, ay + ny * wa / 2); g.lineTo(bx + nx * wb / 2, by + ny * wb / 2); g.lineTo(bx - nx * wb / 2, by - ny * wb / 2); g.lineTo(ax - nx * wa / 2, ay - ny * wa / 2); g.closePath(); g.fill(); };
    /* 어깨 → 팔꿈치 → 손목(두 마디 IK). 재킷 색 어깨가 몸에서 이어져 나오고, 팔꿈치 관절 · 안쪽 주름 · 셔츠 소매 끝. 팔꿈치는 몸 바깥 아래로 */
    const arm = (sx, sy, hx, hy, side, col, L1, L2, W) => { W = W || 12; const dx = hx - sx, dy = hy - sy, d = Math.hypot(dx, dy) || 1, dm = Math.min(d, L1 + L2 - .5), ux = dx / d, uy = dy / d, a = (L1 * L1 - L2 * L2 + dm * dm) / (2 * dm), h = Math.sqrt(Math.max(0, L1 * L1 - a * a));
      let ex = sx + ux * a - uy * h, ey = sy + uy * a + ux * h; const fx = sx + ux * a + uy * h, fy = sy + uy * a - ux * h; if (side * (fx - sx) * .4 + (fy - sy) > side * (ex - sx) * .4 + (ey - sy)) { ex = fx; ey = fy; }
      const wx = sx + ux * dm, wy = sy + uy * dm, w1 = W, w2 = W * .86, w3 = W * .7, ol = 'rgba(22,17,24,.92)';
      g.lineJoin = 'round'; g.lineCap = 'butt'; g.strokeStyle = ol; g.lineWidth = (w1 + w2) / 2 + 2.2; g.beginPath(); g.moveTo(sx, sy); g.lineTo(ex, ey); g.stroke(); g.lineWidth = w3 + 2.2; g.beginPath(); g.moveTo(ex, ey); g.lineTo(wx, wy); g.stroke();
      g.fillStyle = ol; g.beginPath(); g.arc(ex, ey, w2 / 2 + 1.1, 0, 7); g.fill();
      g.fillStyle = col; g.beginPath(); g.arc(sx, sy, w1 / 2 + 1, 0, 7); g.fill();
      seg(sx, sy, ex, ey, w1, w2, col); seg(ex, ey, wx, wy, w2 * .97, w3, col);
      const jr = g.createRadialGradient(ex - 1.4, ey - 1.8, .4, ex, ey, w2 / 2); jr.addColorStop(0, mixC(col, .16)); jr.addColorStop(.6, col); jr.addColorStop(1, mixC(col, -.3)); g.fillStyle = jr; g.beginPath(); g.arc(ex, ey, w2 / 2, 0, 7); g.fill();
      const ix = (sx + wx) / 2 - ex, iy = (sy + wy) / 2 - ey, il = Math.hypot(ix, iy) || 1, qx = ix / il, qy = iy / il; g.strokeStyle = mixC(col, -.55); g.lineWidth = .9; g.lineCap = 'round';
      for (const o of [-2.2, .2, 2.4]) { const px = ex + qx * (2.2 + Math.abs(o) * .3) - qy * o, py = ey + qy * (2.2 + Math.abs(o) * .3) + qx * o; g.beginPath(); g.moveTo(px - qx * 1.8, py - qy * 1.8); g.quadraticCurveTo(px + qy * .8, py - qx * .8, px + qx * 1.8, py + qy * 1.8); g.stroke(); }
      const fl2 = Math.hypot(wx - ex, wy - ey) || 1, vx = (wx - ex) / fl2, vy = (wy - ey) / fl2; g.strokeStyle = ol; g.lineWidth = w3 + 3.6; g.lineCap = 'butt'; g.beginPath(); g.moveTo(wx - vx * 4.6, wy - vy * 4.6); g.lineTo(wx + vx * .6, wy + vy * .6); g.stroke();
      seg(wx - vx * 4.4, wy - vy * 4.4, wx + vx * .5, wy + vy * .5, w3 + 1.4, w3 + 1.2, '#f2efe8'); };
    const SK = ['#ffe6d6', '#f2b9a0', '#a36a56'];
    /* 손잡이를 감싼 주먹: 손바닥은 카트리지 뒤, 손가락 넷은 앞(끝을 감아쥠), 엄지는 위 */
    const fistBack = (x, y, d) => { const pg = g.createLinearGradient(x - 16, 0, x + 16, 0); pg.addColorStop(0, SK[1]); pg.addColorStop(.5, SK[0]); pg.addColorStop(1, SK[1]); g.fillStyle = pg; g.strokeStyle = SK[2]; g.lineWidth = 1.2; g.beginPath(); g.ellipse(x + d * 6, y + 6, 17, 24, d * .2, 0, 7); g.fill(); g.stroke(); };
    const fistFront = (x, y, d) => { for (let k2 = 3; k2 >= 0; k2--) { const yy = y - 22 + k2 * 11.5, ln = [30, 33, 32, 26][k2], x0 = d < 0 ? x - 6 : x + 6 - ln, fg = g.createLinearGradient(0, yy, 0, yy + 12); fg.addColorStop(0, SK[0]); fg.addColorStop(.6, SK[0]); fg.addColorStop(1, SK[1]);
        g.fillStyle = fg; g.strokeStyle = SK[2]; g.lineWidth = 1; g.beginPath(); g.roundRect(x0, yy, ln, 12, 6); g.fill(); g.stroke(); g.fillStyle = 'rgba(255,255,255,.4)'; g.beginPath(); g.ellipse(d < 0 ? x0 + 6 : x0 + ln - 6, yy + 4, 4, 2.6, 0, 0, 7); g.fill(); }
      g.save(); g.translate(x + d * 8, y - 26); g.rotate(d < 0 ? .5 : Math.PI - .5); const tg = g.createLinearGradient(0, -6, 0, 6); tg.addColorStop(0, SK[0]); tg.addColorStop(1, SK[1]); g.fillStyle = tg; g.strokeStyle = SK[2]; g.lineWidth = 1; g.beginPath(); g.roundRect(-2, -6.5, 30, 13, 6.5); g.fill(); g.stroke(); g.fillStyle = 'rgba(255,240,235,.85)'; g.beginPath(); g.ellipse(22, -1.5, 4, 3, 0, 0, 7); g.fill(); g.restore(); };
    /* 카트리지(가로 300 · 세로 92) — 가운데 토너 창 속 가루가 게이지만큼 차오르고 흔들면 출렁임 */
    const CW = 300, CH = 92;
    const cartC = (() => { const [k, q] = mk(CW + 20, CH + 20); q.translate(10, 10); const gr = q.createLinearGradient(0, 0, 0, CH); gr.addColorStop(0, '#4a4e5c'); gr.addColorStop(.45, '#2e313c'); gr.addColorStop(1, '#1a1c24'); q.fillStyle = gr; q.beginPath(); q.roundRect(0, 6, CW, CH - 12, 16); q.fill(); q.strokeStyle = '#0c0d12'; q.lineWidth = 3; q.stroke();
      for (const ex of [0, CW - 34]) { const eg = q.createLinearGradient(0, 0, 0, CH); eg.addColorStop(0, '#5a5e6e'); eg.addColorStop(1, '#22242e'); q.fillStyle = eg; q.beginPath(); q.roundRect(ex, 0, 34, CH, 12); q.fill(); q.stroke(); q.fillStyle = 'rgba(255,255,255,.08)'; for (let yy = 12; yy < CH - 10; yy += 8) q.fillRect(ex + 6, yy, 22, 3); }
      q.fillStyle = 'rgba(255,255,255,.16)'; q.fillRect(36, 12, CW - 72, 4); q.fillStyle = '#f2bb66'; q.beginPath(); q.roundRect(44, 22, 64, 50, 6); q.fill(); q.fillStyle = '#3a2418'; F(q, 13, 900); q.textAlign = 'center'; q.fillText('TONER', 76, 44); F(q, 8, 700); q.fillText('지력상사 정품', 76, 60);
      q.fillStyle = '#c8402f'; q.beginPath(); q.roundRect(CW - 108, 24, 62, 18, 4); q.fill(); q.fillStyle = '#fff'; F(q, 9, 900); q.fillText('흔들어서 사용', CW - 77, 37); q.fillStyle = '#8a8e98'; F(q, 8, 700); q.fillText('JR-9 BLACK', CW - 77, 60);
      q.fillStyle = '#0a0b10'; q.beginPath(); q.roundRect(118, 24, 72, 44, 8); q.fill(); return k; })();
    const WIN = [118, 24, 72, 44];
    const drawCart = (cx, cy, rot, sc, gAmt, tilt) => { g.save(); g.translate(cx, cy); g.rotate(rot); g.scale(sc, sc); g.drawImage(cartC, -CW / 2 - 10, -CH / 2 - 10, CW + 20, CH + 20);
      /* 토너 창: 가루 높이 = 게이지, 표면은 기울기 따라 출렁 */
      const [wx, wy, ww, wh] = WIN, X0 = -CW / 2 + wx, Y0 = -CH / 2 + wy, lvl = Math.min(1, gAmt / 100); g.save(); g.beginPath(); g.roundRect(X0, Y0, ww, wh, 8); g.clip();
      const surf = Y0 + wh - 4 - lvl * (wh - 6), sl = clamp(tilt, -1, 1) * 9; g.fillStyle = lvl > .7 ? '#2a2834' : '#24222c'; g.beginPath(); g.moveTo(X0, surf + sl); for (let i = 1; i <= 8; i++) { const xx = X0 + ww * i / 8; g.lineTo(xx, surf + sl * (1 - 2 * i / 8) + Math.sin(t * 14 + i * 1.3) * (1.5 + Math.abs(tilt) * 3)); } g.lineTo(X0 + ww, Y0 + wh); g.lineTo(X0, Y0 + wh); g.closePath(); g.fill();
      g.fillStyle = 'rgba(120,116,140,.55)'; g.beginPath(); for (const p of inner) { const px = X0 + p.u * ww, py = Y0 + p.v * wh; if (py < surf - 2 + sl * (1 - 2 * p.u)) continue; g.rect(px, py, 2, 2); } g.fill();
      g.fillStyle = 'rgba(255,255,255,.14)'; g.fillRect(X0 + 6, Y0 + 4, 4, wh - 8); if (lvl > .7) { g.strokeStyle = `rgba(255,211,107,${.5 + .4 * Math.sin(t * 10)})`; g.lineWidth = 3; g.strokeRect(X0 + 1.5, Y0 + 1.5, ww - 3, wh - 3); } g.restore();
      g.fillStyle = 'rgba(255,255,255,.75)'; F(g, 9, 900); g.textAlign = 'center'; g.fillText(Math.round(lvl * 100) + '%', X0 + ww / 2, Y0 + wh + 12); g.restore(); };

    /* ---------- 사람 ---------- */
    const person = (P2, fx, foot, lift, tap) => { if (!P2) return; g.save(); g.setTransform(1, 0, 0, 1, Math.round(OX * 2), Math.round(OY * 2)); const ox = Math.round(fx * 2), oy = Math.round((foot - lift) * 2); g.drawImage(P2.l.c, ox + P2.l.x, oy + P2.l.y); g.drawImage(P2.r.c, ox + P2.r.x, oy + P2.r.y - (tap ? 6 : 0)); g.drawImage(P2.u.c, ox + P2.u.x, oy + P2.u.y); g.restore(); };
    const bubble = (s, x, y) => { F(g, 14, 900); const w = g.measureText(s).width + 20; g.fillStyle = '#fffdf6'; g.strokeStyle = '#1d1b22'; g.lineWidth = 2.4; g.beginPath(); g.roundRect(x - w / 2, y - 15, w, 30, 10); g.fill(); g.stroke(); g.beginPath(); g.moveTo(x - 6, y + 14); g.lineTo(x, y + 24); g.lineTo(x + 6, y + 14); g.fill(); g.stroke(); g.fillRect(x - 5, y + 11, 10, 4); g.fillStyle = '#1d1b22'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(s, x, y + 1); g.textBaseline = 'alphabetic'; };

    c.frame(dt => {
      t += dt;
      /* 마우스(원래 식 그대로: 도트 단위 dx) */
      if (st === 'play') { if (mx != null && lmx != null) { const dx = mx - lmx; if (Math.abs(dx) > .4) { const d = Math.sign(dx); gauge += Math.min(14, Math.abs(dx)) * GM; off = clamp(off + dx * .6, -12, 12); offV = dx * 30; if (d !== ldir) { ldir = d; tone(200 + gauge * 5, .02, 'square', .025); altHit(d, Math.abs(dx) > 5); } } }
        lmx = mx; gauge = Math.max(0, gauge - DECAY * dt); off *= 1 - 8 * dt; if (gauge >= 100) { gauge = 100; win(); } }
      else { endT += dt; }
      if (st === 'play') { if (gauge >= 50 && hiPop < 1) { hiPop = 1; pop('반쯤!', 360, 250, '#ffd36b', 26); } if (gauge >= 80 && hiPop < 2) { hiPop = 2; pop('거의!', 360, 250, '#ffd36b', 30); for (let i = 0; i < 12; i++) sparks.push({ x: 380 + (Math.random() - .5) * 300, y: 400 + (Math.random() - .5) * 80, vx: (Math.random() - .5) * 120, vy: -60 - Math.random() * 90, t: 0, life: .6 }); } if (gauge < 40) hiPop = Math.min(hiPop, 0); }
      /* HUD(값이 바뀔 때만) */
      const gi = Math.floor(gauge); if (gi !== lastG) { lastG = gi; barI.style.width = `calc(${Math.min(100, gi)}% - 6px)`; barB.textContent = `토너 ${gi}%`; } const hot = gauge > 70; if (hot !== lastHot) { lastHot = hot; barEl.className = 'tnr-bar' + (hot ? ' hot' : ''); }
      if (st === 'play') setSt(gauge > 80 ? '거의 다!' : gauge > 50 ? '좋아, 계속!' : '흔들어!', gauge > 70 ? 'hot' : '');
      /* 토너 창 속 가루 입자: 흔들림 방향으로 쏠림 */
      for (const p of inner) { p.vx += (-offV * .002 + (Math.random() - .5) * .4) * dt * 60; p.vy += (.02 + (Math.random() - .5) * .1) * dt * 60; p.vx *= .9; p.vy *= .9; p.u = (p.u + p.vx * dt + 1) % 1; p.v = clamp(p.v + p.vy * dt, .05, .98); if (p.v >= .98) p.v = .2 + Math.random() * .7; }
      offV *= 1 - 6 * dt; shk = Math.max(0, shk - dt * 10); OX = shk ? (Math.random() - .5) * shk * 2 : 0; OY = shk ? (Math.random() - .5) * shk * 2 : 0;
      for (const o of Q) { if (o.jv || o.j) { o.jv -= 600 * dt; o.j += o.jv * dt; if (o.j <= 0) { o.j = 0; o.jv = st === 'won' && endT < .9 ? 90 + Math.random() * 40 : 0; } } o.tap = st === 'play' && gauge < 40 && Math.sin(t * 9 + o.i * 2) > .3; o.sayT = Math.max(0, o.sayT - dt); o.markT = Math.max(0, o.markT - dt); }
      sayCD -= dt; if (st === 'play' && sayCD <= 0) { sayCD = 2.2 + Math.random() * 1.2; const o = Q[Math.floor(Math.random() * 2)]; o.say = gauge > 70 ? (Math.random() < .5 ? '오, 차오른다!' : '조금만 더!') : TNR_SAY[Math.floor(Math.random() * 5)]; o.sayT = 1.6; }
      /* ---- 그리기 ---- */
      g.setTransform(2, 0, 0, 2, OX * 2, OY * 2); g.drawImage(bgC, 0, 0, W, H);
      /* 맵마다 움직이는 것(뒤) */
      if (M.id === 'copy') { g.save(); g.globalAlpha = .18; g.fillStyle = '#fff6d8'; g.beginPath(); g.moveTo(336, 46); g.lineTo(514, 46); g.lineTo(640, 352); g.lineTo(380, 352); g.closePath(); g.fill(); g.restore(); g.fillStyle = 'rgba(255,250,230,.8)'; for (const p of amb) { const y = (p.y + t * p.v) % 300 + 50, x = 380 + (p.x % 200) + Math.sin(t + p.ph) * 8; if (x - 380 > (y - 46) * .4 + 20) continue; g.fillRect(x, y, 1.6, 1.6); } }
      else if (M.id === 'sales') { for (const [i, x] of [360, 470, 580, 690].entries()) { g.fillStyle = `rgba(120,200,255,${.35 + .2 * Math.sin(t * 3 + i * 2)})`; g.fillRect(x + 8, 216, 74, 44); g.fillStyle = 'rgba(255,255,255,.5)'; for (let k2 = 0; k2 < 4; k2++) g.fillRect(x + 14, 222 + k2 * 9, 30 + ((i * 13 + k2 * 7 + Math.floor(t * 2)) % 30), 2); } }
      else if (M.id === 'night') { for (const p of amb) { const a = .3 + .7 * Math.max(0, Math.sin(t * 2 + p.ph)); g.fillStyle = `rgba(255,220,150,${a * .8})`; g.fillRect(340 + (p.x % 440), 60 + (p.y % 130), 2, 2); } }
      else if (M.id === 'lobby') { for (let i = 0; i < 3; i++) { const x = ((t * (30 + i * 12) + i * 260) % 640) + 260, dir = 1; if (x < 330 || x > 820) continue; g.fillStyle = 'rgba(40,50,60,.35)'; g.beginPath(); g.arc(x, 200, 9, 0, 7); g.fill(); g.fillRect(x - 9, 210, 18, 50); g.fillRect(x - 8 + Math.sin(t * 8 + i) * 4, 260, 6, 40); g.fillRect(x + 2 - Math.sin(t * 8 + i) * 4, 260, 6, 40); } }
      else { const sw = Math.sin(t * 1.6) * .25, bx = 600 + Math.sin(sw) * 70, by = 20 + Math.cos(sw) * 70; g.strokeStyle = '#1a1612'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(600, 0); g.lineTo(bx, by); g.stroke(); g.save(); g.globalAlpha = .22; g.fillStyle = '#ffe2a0'; g.beginPath(); g.moveTo(bx - 6, by); g.lineTo(bx + 6, by); g.lineTo(bx + 160 + sw * 200, 352); g.lineTo(bx - 160 + sw * 200, 352); g.closePath(); g.fill(); g.restore(); g.globalAlpha = .7; g.drawImage(glowC, bx - 30, by - 26, 60, 60); g.globalAlpha = 1; g.fillStyle = '#fff2c0'; g.beginPath(); g.arc(bx, by + 4, 6, 0, 7); g.fill(); }
      /* 지부장(칸막이 뒤) */
      const face = st === 'won' ? 'smug' : gauge > 75 ? 'shock' : t > 4 && gauge < 30 ? 'sus' : 'idle', bu = bustOf(FACES[face], face, 112, 76); if (bu) g.drawImage(bu.c, 728 - 56 - bu.x, 104, bu.w, bu.h);
      g.drawImage(partC, 590, 236, 272, 130);
      /* 복합기 화면 · 불 */
      { const [lx, ly, lw, lh] = CP.lcd, ok = st === 'won' && endT > .5, blink = Math.floor(t * 3) % 2; g.fillStyle = ok ? '#1e5a30' : blink ? '#5a1e1e' : '#3a1414'; g.fillRect(lx, ly, lw, lh); g.fillStyle = ok ? '#a8ffb8' : '#ff9a8a'; F(g, 12, 900); g.textAlign = 'center'; g.fillText(ok ? '인쇄 중…' : '토너 부족', lx + lw / 2, ly + 15); F(g, 9, 700); g.fillText(ok ? `${Math.min(40, Math.floor((endT - .5) * 60))}/40장` : '토너를 교체하세요', lx + lw / 2, ly + 28);
        const [ex, ey] = CP.led; g.globalAlpha = ok || blink ? .9 : .35; g.drawImage(glowC, ex - 14, ey - 14, 28, 28); g.globalAlpha = 1; g.fillStyle = ok ? '#5aff7a' : '#ff4a3a'; g.beginPath(); g.arc(ex, ey, 4.5, 0, 7); g.fill(); }
      /* 동료 줄 */
      for (const o of Q) person(PART[o.sid], o.x, PF, Math.round(o.j), o.tap);
      for (const o of Q) { if (o.sayT > 0 && st === 'play') bubble(o.say, o.x, 262 - o.j); if (o.markT > 0) { F(g, 24, 900); g.textAlign = 'center'; g.lineWidth = 5; g.strokeStyle = '#141210'; g.strokeText(o.mark, o.x + 30, 290 - o.j); g.fillStyle = '#ffd36b'; g.fillText(o.mark, o.x + 30, 290 - o.j); } }
      /* 쏟아지는 종이 */
      if (st === 'won' && endT > .5 && endT < 1.15 && Math.random() < .7) papers.push({ x: CP.tray[0] + 40 + Math.random() * 90, y: CP.tray[1] + 8, vx: 40 + Math.random() * 120, vy: -120 - Math.random() * 80, r: 0, vr: (Math.random() - .5) * 8, t: 0 });
      for (let i = papers.length - 1; i >= 0; i--) { const p = papers[i]; p.t += dt; if (p.t > 1.6) { papers.splice(i, 1); continue; } p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 260 * dt; p.vx *= 1 - dt; p.r += p.vr * dt; g.save(); g.translate(p.x, p.y); g.rotate(p.r); g.fillStyle = '#fbfaf6'; g.fillRect(-10, -13, 20, 26); g.fillStyle = '#9aa0aa'; for (let k2 = 0; k2 < 4; k2++) g.fillRect(-6, -8 + k2 * 5, 12 - (k2 % 2) * 4, 1.4); g.restore(); }
      /* 카트리지 · 손 · 팔 (흔들기) — 성공하면 복합기 칸으로 쑥 */
      { let cx = 360 + off * 4, cy = 404 + Math.abs(off) * 1.2, rot = off * .006, sc = 1, al = 1; const tilt = offV / 300;
        if (st === 'won') { const k = Math.min(1, endT / .45), e = k * k * (3 - 2 * k), [hx, hy, hw, hh] = CP.hole; cx = cx + (hx + hw / 2 - cx) * e; cy = cy + (hy + hh / 2 - cy) * e; sc = 1 - .55 * e; rot *= 1 - e; al = 1 - Math.max(0, (k - .75) * 4); }
        if (st === 'play') { ghosts.unshift([cx, cy, rot]); if (ghosts.length > 4) ghosts.pop(); if (Math.abs(offV) > 40) for (const [i, gh] of ghosts.entries()) { if (!i) continue; g.globalAlpha = .16 / i; drawCart(gh[0], gh[1], gh[2], 1, gauge, tilt); } g.globalAlpha = 1; }
        const cs = Math.cos(rot), sn = Math.sin(rot), at = (lx, ly) => [cx + (lx * cs - ly * sn) * sc, cy + (lx * sn + ly * cs) * sc];
        const [Lx, Ly] = at(-CW / 2 + 10, 8), [Rx, Ry] = at(CW / 2 - 10, 8);
        if (al > 0) { g.globalAlpha = al; if (st === 'play') { arm(70, 660, Lx - 6, Ly + 26, -1, myJ, 146, 142, 42); arm(650, 660, Rx + 6, Ry + 26, 1, myJ, 146, 142, 42); fistBack(Lx, Ly, -1); fistBack(Rx, Ry, 1); }
          drawCart(cx, cy, rot, sc, gauge, tilt); if (st === 'play') { fistFront(Lx, Ly, -1); fistFront(Rx, Ry, 1); } g.globalAlpha = 1; }
        if (st === 'won' && endT < .4) { const dn = endT * 900; g.globalAlpha = 1 - endT / .4; arm(70, 660, 220, 440 + dn, -1, myJ, 146, 142, 42); arm(650, 660, 500, 440 + dn, 1, myJ, 146, 142, 42); g.globalAlpha = 1; }
        /* 속도선 */
        if (st === 'play' && Math.abs(offV) > 60) { const d = Math.sign(offV); g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 2; g.beginPath(); for (let i = 0; i < 5; i++) { const yy = cy - 40 + i * 20, x0 = cx - d * (CW / 2 + 20 + i * 6); g.moveTo(x0, yy); g.lineTo(x0 - d * (30 + Math.abs(offV) * .2), yy); } g.stroke(); } }
      /* 먼지 · 불꽃 · 글자 */
      for (let i = dust.length - 1; i >= 0; i--) { const p = dust[i]; p.t += dt; if (p.t > p.life) { dust.splice(i, 1); continue; } p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= 1 - 2.5 * dt; p.vy *= 1 - 2 * dt; const k = p.t / p.life, r = p.r * (1 + k * 1.8); g.globalAlpha = .6 * (1 - k); g.drawImage(dustC, p.x - r, p.y - r, r * 2, r * 2); } g.globalAlpha = 1;
      if (st === 'won' && endT < .05) for (let i = 0; i < 24; i++) { const a = Math.random() * Math.PI * 2, sp = 80 + Math.random() * 160; sparks.push({ x: CP.hole[0] + CP.hole[2] / 2, y: CP.hole[1] + 20, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 40, t: 0, life: .7 }); }
      g.fillStyle = '#ffe9a8'; g.beginPath(); for (let i = sparks.length - 1; i >= 0; i--) { const p = sparks[i]; p.t += dt; if (p.t > p.life) { sparks.splice(i, 1); continue; } p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 200 * dt; const s2 = 3 * (1 - p.t / p.life); g.rect(p.x - s2, p.y - .8, s2 * 2, 1.6); g.rect(p.x - .8, p.y - s2, 1.6, s2 * 2); } g.fill();
      for (let i = pops.length - 1; i >= 0; i--) { const p = pops[i]; p.t += dt; if (p.t > .8) { pops.splice(i, 1); continue; } const k = Math.min(1, p.t / .12); F(g, p.sz * (1.3 - .3 * k), 900); g.textAlign = 'center'; g.lineWidth = 5; g.strokeStyle = '#141210'; g.globalAlpha = Math.max(0, 1 - p.t / .8); const yy = p.y - p.t * 40; g.strokeText(p.s, p.x, yy); g.fillStyle = p.col; g.fillText(p.s, p.x, yy); g.globalAlpha = 1; }
      /* 성공 도장 */
      if (st === 'won' && endT > .55) { const k = Math.min(1, (endT - .55) / .12); g.save(); g.translate(560, 200); g.rotate(-.12); g.scale(1.6 - .6 * k, 1.6 - .6 * k); g.globalAlpha = k; g.strokeStyle = '#2a9a4a'; g.lineWidth = 5; g.strokeRect(-104, -30, 208, 60); F(g, 30, 900); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#2a9a4a'; g.fillText('인쇄 재개!', 0, 2); g.restore(); g.textBaseline = 'alphabetic'; }
      g.textAlign = 'left';
    });
  } });
