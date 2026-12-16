/* ==== 사무실 소등(lights) v7.8 리마스터 — 밤 사무실 원근 장면 · 팀 사무실 5 · 직원 9명(사용자 전신 그림) ==== */
/* 규칙은 그대로: 3×3, 누르면 그 자리와 상하좌우가 함께 바뀜, 시작은 무작위 두 자리를 누른 상태, 24초, 멈추면 반짝이는 자리(4초 · 완화 2.5초) */
const LT_MAPS = [
  { id: 'plan', name: '기획팀', floor: ['#5d6170', '#555968'], wall: '#cfc7b8', wall2: '#bbb2a2', desk: '#c0905f', deskF: '#8d6640', chair: '#3d4a6b', mon: 1, prop: 'paper', warm: '255,226,168', view: 'city' },
  { id: 'design', name: '디자인팀', floor: ['#7c706b', '#726661'], wall: '#ebe5dc', wall2: '#d6cec3', desk: '#f0ece6', deskF: '#c9c1b6', chair: '#d86a7a', mon: 1, prop: 'plant', warm: '255,236,204', view: 'river' },
  { id: 'dev', name: '개발팀', floor: ['#3f4552', '#383d49'], wall: '#9199a8', wall2: '#7f8796', desk: '#4d5260', deskF: '#363a45', chair: '#22252d', mon: 2, prop: 'mug', warm: '214,232,255', view: 'tower' },
  { id: 'sales', name: '영업팀', floor: ['#5f6b5d', '#576355'], wall: '#d8d2c1', wall2: '#c3bca9', desk: '#9ca2aa', deskF: '#6f757e', chair: '#2f5a4a', mon: 1, prop: 'phone', warm: '255,232,180', view: 'rain' },
  { id: 'admin', name: '총무팀', floor: ['#6b5b4f', '#635347'], wall: '#cdc1aa', wall2: '#b9ac93', desk: '#a3784f', deskF: '#7b5736', chair: '#5c3b3b', mon: 1, prop: 'binder', warm: '255,218,158', view: 'snow' }
];
const LT_BAG = { map: -1, staff: -1 };
add({ id: 'lights', name: '사무실 소등', cmd: '사무실 불을 전부 꺼라', hint: '누르면 그 자리와 상하좌우 불이 함께 바뀝니다 · 막히면 반짝이는 자리', boss: '마지막에 나가는 사람이 불 끄는 거 알지?', time: 24, lv: 2, icon: '💡',
  setup(root, c) {
    const TST = window.__lightsTest || null, W = 852, H = 548;
    const STAFF = ['02', '03', '04', '05', '06', '07', '08', '09', '10'];
    let si = TST && TST.staff != null ? STAFF.indexOf(String(TST.staff)) : Math.floor(Math.random() * 9); if (si < 0) si = 0; if (!(TST && TST.staff != null) && si === LT_BAG.staff) si = (si + 1 + Math.floor(Math.random() * 8)) % 9; LT_BAG.staff = si;
    let mi = TST && TST.map != null ? Math.max(0, LT_MAPS.findIndex(m => m.id === TST.map || LT_MAPS.indexOf(m) === TST.map)) : Math.floor(Math.random() * 5); if (!(TST && TST.map != null) && mi === LT_BAG.map) mi = (mi + 1 + Math.floor(Math.random() * 4)) % 5; LT_BAG.map = mi;
    const sid = STAFF[si], M = LT_MAPS[mi]; let PARTS = null;
    staffParts(sid, 300, p => { PARTS = p; });
    if (!document.getElementById('lt-css')) document.head.append(h('style', { id: 'lt-css' }, `
.lt{position:absolute;inset:0;overflow:hidden;background:#0b0e1c;font-family:'Galmuri11','Galmuri Display',sans-serif;user-select:none;-webkit-user-select:none;touch-action:none;color:#fff}
.lt-cv{position:absolute;left:0;top:0;width:100%;height:100%;display:block}
.lt-tag{position:absolute;left:14px;top:12px;padding:5px 10px;border-radius:8px;background:rgba(10,12,26,.74);box-shadow:0 0 0 2px rgba(255,255,255,.16) inset;font-size:12px;line-height:1.3;pointer-events:none}
.lt-tag b{display:block;font-size:15px;color:#ffd36b}
.lt-cnt{position:absolute;right:14px;top:12px;padding:6px 12px;border-radius:8px;background:rgba(10,12,26,.74);box-shadow:0 0 0 2px rgba(255,255,255,.16) inset;font-size:13px;pointer-events:none;text-align:center}
.lt-cnt b{font-size:20px;color:#ffe08a;margin:0 2px}
.lt-cnt div{display:flex;gap:4px;justify-content:center;margin-top:4px}
.lt-cnt i{width:10px;height:10px;border-radius:50%;background:#2c3044;box-shadow:0 0 0 1px rgba(255,255,255,.15) inset}
.lt-cnt i.on{background:#ffe08a;box-shadow:0 0 6px rgba(255,224,138,.9)}
.lt-pop{position:absolute;left:0;right:150px;top:200px;text-align:center;font-size:30px;font-weight:900;color:#ffd36b;text-shadow:0 3px 0 #1b1530,0 0 14px rgba(0,0,0,.7);opacity:0;transition:opacity .2s;pointer-events:none}
.lt-pop.on{opacity:1}
.lt-say{position:absolute;padding:6px 10px;border-radius:10px;background:#fffaf0;color:#2a1d14;font-size:13px;font-weight:700;box-shadow:0 3px 0 rgba(0,0,0,.35);pointer-events:none;white-space:nowrap;transform:translateX(-50%);transition:opacity .15s}
.lt-say:after{content:'';position:absolute;left:50%;margin-left:-7px;bottom:-7px;border:7px solid transparent;border-bottom:0;border-top-color:#fffaf0}
`));
    root.classList.add('lt');
    const cv = h('canvas', { class: 'lt-cv', width: W * 2, height: H * 2 }), g = cv.getContext('2d');
    const cntB = h('b', null, '0'), dots = [], dotBox = h('div'); for (let i = 0; i < 9; i++) { const d = h('i'); dots.push(d); dotBox.append(d); }
    const popEl = h('div', { class: 'lt-pop' }), sayEl = h('div', { class: 'lt-say' });
    const clock = `밤 ${8 + Math.floor(Math.random() * 3)}:${String(Math.floor(Math.random() * 60)).padStart(2, '0')}`;
    root.append(cv, h('div', { class: 'lt-tag' }, h('b', null, M.name + ' 사무실'), '지력상사 3층 · ' + clock), h('div', { class: 'lt-cnt' }, '켜진 불 ', cntB, '/ 9', dotBox), popEl, sayEl);
    const mk = (w, hh) => { const k = document.createElement('canvas'); k.width = w * 2; k.height = hh * 2; const q = k.getContext('2d'); q.scale(2, 2); return [k, q]; };
    let seed = 7 + mi * 131; const rr = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };

    /* ---------- 원근 바닥 · 구역 ---------- */
    const VX = 345, VB = 200, VF = 532, HB = 250, HF = 360, RW = 690;
    const P = (u, v) => { const y = VB + (VF - VB) * v, hw = HB + (HF - HB) * v; return [VX + (u - .5) * 2 * hw, y]; };
    const U0 = .03, U1 = .97, V0 = .03, V1 = .99, GU = .014, GV = .02;
    const Z = []; for (let i = 0; i < 9; i++) { const cx = i % 3, cy = (i / 3) | 0, ua = U0 + (U1 - U0) * cx / 3 + GU, ub = U0 + (U1 - U0) * (cx + 1) / 3 - GU, va = V0 + (V1 - V0) * cy / 3 + GV, vb = V0 + (V1 - V0) * (cy + 1) / 3 - GV;
      const q = [P(ua, va), P(ub, va), P(ub, vb), P(ua, vb)], uc = (ua + ub) / 2, vc = (va + vb) / 2, [zx, zy] = P(uc, vc), s = (HB + (HF - HB) * vc) / HF, base = zy + (P(uc, vb)[1] - zy) * .45;
      Z.push({ i, cx, cy, q, uc, vc, x: zx, y: zy, s, base, a: 0, fl: 0, var: Math.floor(rr() * 3) }); }
    const zoneAt = (x, y) => { const v = (y - VB) / (VF - VB), hw = HB + (HF - HB) * v, u = (x - VX) / (2 * hw) + .5; if (v < V0 || v > V1 || u < U0 || u > U1) return -1;
      return Math.min(2, Math.floor((v - V0) / (V1 - V0) * 3)) * 3 + Math.min(2, Math.floor((u - U0) / (U1 - U0) * 3)); };
    /* 스위치 판(오른쪽 벽) */
    const SWX = 712, SWY = 132, SWS = 40, swAt = (x, y) => { const cx = Math.floor((x - SWX) / SWS), cy = Math.floor((y - SWY) / SWS); if (cx < 0 || cy < 0 || cx > 2 || cy > 2) return -1; const lx = x - SWX - cx * SWS, ly = y - SWY - cy * SWS; return lx < 34 && ly < 34 ? cy * 3 + cx : -1; };

    /* ---------- 배경(밝은 판 · 어두운 판) ---------- */
    const WINS = [[70, 34, 150, 128], [240, 34, 150, 128], [410, 34, 150, 128]];
    const drawView = (q, x, y, w, hh) => { q.save(); q.beginPath(); q.rect(x, y, w, hh); q.clip();
      const gr = q.createLinearGradient(0, y, 0, y + hh); gr.addColorStop(0, M.view === 'rain' ? '#141c2c' : '#0c1430'); gr.addColorStop(1, M.view === 'snow' ? '#2c3456' : '#1e2a4e'); q.fillStyle = gr; q.fillRect(x, y, w, hh);
      for (let k = 0; k < 18; k++) { q.fillStyle = 'rgba(255,255,255,.6)'; q.fillRect(x + rr() * w, y + rr() * hh * .5, 1, 1); }
      if (M.view === 'river') { q.fillStyle = '#0e2440'; q.fillRect(x, y + hh * .66, w, hh * .34); for (let k = 0; k < 26; k++) { q.fillStyle = `rgba(255,${200 + Math.floor(rr() * 50)},140,${.3 + rr() * .4})`; q.fillRect(x + rr() * w, y + hh * .7 + rr() * hh * .28, 4 + rr() * 10, 1.5); }
        q.fillStyle = '#18243c'; q.fillRect(x, y + hh * .6, w, 4); for (let xx = x; xx < x + w; xx += 12) { q.fillStyle = '#ffe9b0'; q.fillRect(xx, y + hh * .6 - 2, 2, 2); } }
      let xx = x - 6; while (xx < x + w) { const bw = 16 + rr() * 26, top = y + hh * (M.view === 'tower' ? .12 + rr() * .3 : M.view === 'river' ? .3 + rr() * .22 : .28 + rr() * .3), bot = M.view === 'river' ? y + hh * .6 : y + hh;
        q.fillStyle = ['#1a2340', '#202a4a', '#161e38'][Math.floor(rr() * 3)]; q.fillRect(xx, top, bw, bot - top);
        for (let yy = top + 4; yy < bot - 3; yy += 6) for (let wx = xx + 3; wx < xx + bw - 3; wx += 5) if (rr() < .4) { q.fillStyle = rr() < .8 ? 'rgba(255,214,130,.8)' : 'rgba(170,210,255,.8)'; q.fillRect(wx, yy, 2, 3); }
        if (M.view === 'tower' && rr() < .5) { q.fillStyle = '#ff4a4a'; q.fillRect(xx + bw / 2 - 1, top - 3, 2, 2); }
        xx += bw + 2; }
      if (M.view === 'snow') { q.fillStyle = 'rgba(240,244,255,.9)'; q.fillRect(x, y + hh - 8, w, 8); }
      q.restore(); };
    const [litC, lq] = mk(W, H), [darkC, dq] = mk(W, H);
    for (const q of [lq, dq]) {
      q.fillStyle = M.wall; q.fillRect(0, 0, W, VB); q.fillStyle = 'rgba(0,0,0,.18)'; q.fillRect(0, 0, W, 16); q.fillStyle = M.wall2; q.fillRect(0, VB - 8, W, 8);
      for (const [x, y, w, hh] of WINS) { q.fillStyle = '#3a3f4c'; q.fillRect(x - 6, y - 6, w + 12, hh + 12); drawView(q, x, y, w, hh); q.fillStyle = '#4a5060'; q.fillRect(x + w / 2 - 2, y, 4, hh); q.fillRect(x, y + hh * .55, w, 3); q.fillStyle = 'rgba(255,255,255,.07)'; q.beginPath(); q.moveTo(x + 10, y); q.lineTo(x + 50, y); q.lineTo(x + 18, y + hh); q.lineTo(x, y + hh); q.fill(); }
      q.fillStyle = M.wall2; q.fillRect(588, 50, 70, 100); q.fillStyle = '#f4f1ea'; q.fillRect(592, 54, 62, 70); q.fillStyle = 'rgba(60,60,80,.5)'; for (let k = 0; k < 5; k++) q.fillRect(598, 62 + k * 11, 30 + rr() * 20, 2); q.fillStyle = '#5a5a6a'; q.font = "700 9px sans-serif"; q.fillText(M.name + ' 공지', 596, 140);
      /* 바닥(원근 카펫 타일) */
      for (let r = 0; r < 14; r++) { const va = r / 14, vb = (r + 1) / 14; for (let k = 0; k < 16; k++) { const ua = -.05 + k * 1.1 / 16, ub = ua + 1.1 / 16, A = P(ua, va), B = P(ub, va), C = P(ub, vb), D = P(ua, vb);
        q.fillStyle = M.floor[(r + k) % 2]; q.beginPath(); q.moveTo(A[0], A[1]); q.lineTo(B[0], B[1]); q.lineTo(C[0], C[1]); q.lineTo(D[0], D[1]); q.closePath(); q.fill(); } }
      q.fillStyle = M.floor[1]; q.fillRect(0, VF, W, H - VF); q.fillStyle = 'rgba(0,0,0,.25)'; q.fillRect(0, VB, W, 3);
      /* 오른쪽 벽 · 스위치 판 · 문 */
      q.fillStyle = M.wall2; q.fillRect(RW, 0, W - RW, H); q.fillStyle = 'rgba(0,0,0,.28)'; q.fillRect(RW, 0, 6, H); q.fillStyle = 'rgba(255,255,255,.08)'; q.fillRect(RW + 6, 0, 3, H);
      q.fillStyle = '#efe9dc'; q.beginPath(); q.roundRect(SWX - 10, SWY - 22, SWS * 3 + 14, SWS * 3 + 28, 8); q.fill(); q.fillStyle = 'rgba(0,0,0,.2)'; q.fillRect(SWX - 10, SWY + SWS * 3 + 2, SWS * 3 + 14, 4);
      q.fillStyle = '#5a5248'; q.font = "700 11px 'Galmuri11',sans-serif"; q.textBaseline = 'middle'; q.fillText('조명 스위치', SWX, SWY - 11);
      q.fillStyle = '#2b2320'; q.fillRect(752, 296, 92, 252); q.fillStyle = '#7a8796'; q.fillRect(756, 300, 84, 248); q.fillStyle = '#8f9cab'; q.fillRect(760, 304, 76, 244); q.fillStyle = '#c8b46a'; q.fillRect(766, 420, 14, 5);
      q.fillStyle = '#0f7a3c'; q.fillRect(764, 270, 68, 20); q.fillStyle = '#e8fff0'; q.font = "700 11px sans-serif"; q.fillText('비상구', 776, 281); q.fillStyle = '#e8fff0'; q.fillRect(768, 274, 6, 12);
    }
    dq.fillStyle = 'rgba(8,12,32,.74)'; dq.fillRect(0, 0, W, H);
    for (const [x, y, w, hh] of WINS) { dq.save(); dq.beginPath(); dq.rect(x, y, w, hh); dq.clip(); drawView(dq, x, y, w, hh); dq.restore();
      dq.fillStyle = 'rgba(150,180,255,.07)'; const A = P(.1 + x / 900, .02), B = P(.1 + (x + w) / 900, .02); dq.beginPath(); dq.moveTo(A[0], VB); dq.lineTo(B[0], VB); dq.lineTo(B[0] + 40, VB + 150); dq.lineTo(A[0] + 10, VB + 150); dq.fill(); }
    dq.fillStyle = 'rgba(30,220,120,.22)'; dq.fillRect(760, 262, 76, 36);

    /* ---------- 책상 묶음 그림(켜짐 · 꺼짐 × 소품 3종) ---------- */
    const SPW = 210, SPH = 132, SPB = 124;
    const deskSprite = (on, vr) => { const [k, q] = mk(SPW, SPH);
      for (const dx of [8, 106]) { /* 의자(책상 뒤) */ q.fillStyle = M.chair; q.beginPath(); q.roundRect(dx + 26, 30, 44, 46, 8); q.fill(); q.fillStyle = 'rgba(255,255,255,.12)'; q.fillRect(dx + 30, 34, 36, 4); }
      for (const dx of [8, 106]) { q.fillStyle = M.desk; q.beginPath(); q.moveTo(dx + 6, 70); q.lineTo(dx + 90, 70); q.lineTo(dx + 96, 94); q.lineTo(dx, 94); q.closePath(); q.fill(); q.fillStyle = M.deskF; q.fillRect(dx, 94, 96, 20); q.fillStyle = 'rgba(0,0,0,.25)'; q.fillRect(dx, 94, 96, 2); q.fillRect(dx + 4, 114, 4, 8); q.fillRect(dx + 88, 114, 4, 8);
        const n = M.mon; for (let m = 0; m < n; m++) { const mw = n > 1 ? 34 : 44, mx = dx + 48 - (n * mw + (n - 1) * 4) / 2 + m * (mw + 4);
          q.fillStyle = '#20232b'; q.fillRect(mx + mw / 2 - 3, 62, 6, 12); q.fillRect(mx + mw / 2 - 10, 72, 20, 3); q.fillStyle = '#16181e'; q.fillRect(mx, 32, mw, 32);
          if (on) { const gr = q.createLinearGradient(0, 34, 0, 62); gr.addColorStop(0, '#cfe6ff'); gr.addColorStop(1, '#7fb0e8'); q.fillStyle = gr; q.fillRect(mx + 2, 34, mw - 4, 28); q.fillStyle = 'rgba(40,70,120,.5)'; for (let l = 0; l < 4; l++) q.fillRect(mx + 5, 38 + l * 6, (mw - 12) * (.4 + ((l * 7 + dx + m * 3) % 6) / 10), 2); }
          else { q.fillStyle = '#0c0e14'; q.fillRect(mx + 2, 34, mw - 4, 28); q.fillStyle = 'rgba(255,255,255,.06)'; q.fillRect(mx + 4, 36, 8, 24); q.fillStyle = '#ff9a3c'; q.fillRect(mx + mw - 5, 60, 2, 2); } }
        q.fillStyle = '#d8dce4'; q.beginPath(); q.moveTo(dx + 28, 80); q.lineTo(dx + 66, 80); q.lineTo(dx + 68, 88); q.lineTo(dx + 26, 88); q.fill(); q.fillStyle = '#e8eaf0'; q.fillRect(dx + 74, 82, 7, 9);
        const pr = (dx === 8 ? vr : (vr + 1) % 3);
        if (pr === 0) { if (M.prop === 'plant') { q.fillStyle = '#b8734a'; q.fillRect(dx + 8, 70, 10, 10); q.fillStyle = '#4f9a5a'; q.beginPath(); q.arc(dx + 13, 64, 8, 0, 7); q.fill(); q.fillStyle = '#6dbb72'; q.beginPath(); q.arc(dx + 10, 60, 5, 0, 7); q.fill(); }
          else if (M.prop === 'phone') { q.fillStyle = '#2a2d36'; q.fillRect(dx + 8, 74, 16, 10); q.fillStyle = '#41454f'; q.fillRect(dx + 6, 70, 20, 5); }
          else if (M.prop === 'binder') { const cs = ['#c94c4c', '#3b6fb6', '#e0a83a']; for (let b = 0; b < 3; b++) { q.fillStyle = cs[b]; q.fillRect(dx + 6 + b * 7, 58, 6, 22); } }
          else if (M.prop === 'mug') { q.fillStyle = '#f4f4f4'; q.fillRect(dx + 10, 72, 9, 10); q.strokeStyle = '#f4f4f4'; q.lineWidth = 2; q.beginPath(); q.arc(dx + 20, 77, 3, -1.5, 1.5); q.stroke(); q.fillStyle = '#6a2fd0'; q.fillRect(dx + 26, 89, 42, 1); }
          else { q.fillStyle = '#fbfaf5'; q.fillRect(dx + 6, 74, 18, 12); q.fillStyle = '#f0ede2'; q.fillRect(dx + 8, 71, 18, 12); } }
        else if (pr === 1) { q.fillStyle = on ? '#ffe7a0' : '#6a6350'; q.fillRect(dx + 80, 52, 10, 4); q.fillStyle = '#3a3d46'; q.fillRect(dx + 84, 56, 2, 18); q.fillRect(dx + 80, 74, 10, 3); }
        else { q.fillStyle = '#fbfaf5'; q.fillRect(dx + 8, 76, 16, 3); q.fillRect(dx + 9, 73, 16, 3); q.fillStyle = '#e9c46a'; q.fillRect(dx + 76, 72, 10, 8); } }
      q.fillStyle = 'rgba(0,0,0,.22)'; q.beginPath(); q.ellipse(SPW / 2, SPB, 100, 6, 0, 0, 7); q.fill();
      if (!on) { q.globalCompositeOperation = 'source-atop'; q.fillStyle = 'rgba(10,14,34,.66)'; q.fillRect(0, 0, SPW, SPH); q.globalCompositeOperation = 'source-over';
        q.fillStyle = '#ff9a3c'; for (const dx of [8, 106]) { const n = M.mon, mw = n > 1 ? 34 : 44; for (let m = 0; m < n; m++) { const mx = dx + 48 - (n * mw + (n - 1) * 4) / 2 + m * (mw + 4); q.fillRect(mx + mw - 5, 60, 2, 2); } } }
      return k; };
    const SPR = [0, 1, 2].map(v => [deskSprite(0, v), deskSprite(1, v)]);

    /* ---------- 상태(원래 규칙) ---------- */
    const on = new Array(9).fill(false);
    const flip = i => { const x = i % 3, y = (i / 3) | 0; [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([dx, dy]) => { const X = x + dx, Y = y + dy; if (X >= 0 && Y >= 0 && X < 3 && Y < 3) { const j = Y * 3 + X; on[j] = !on[j]; if (on[j]) Z[j].fl = .28; } }); };
    const sol = new Set(TST && TST.sol ? TST.sol : shuffle([0, 1, 2, 3, 4, 5, 6, 7, 8]).slice(0, 2)); sol.forEach(flip); for (const z of Z) { z.a = on[z.i] ? 1 : 0; z.fl = 0; }
    let idle = 0, done = false, t = 0, winT = 0, presses = 0, hover = -1, swHit = -1, swT = 0, popT = 0;
    const lit = () => on.filter(Boolean).length;
    const show = () => { const n = lit(); cntB.textContent = String(n); dots.forEach((d, i) => d.classList.toggle('on', i < n)); sayEl.textContent = n ? (n >= 6 ? `아직 ${n}개나 켜져 있네…` : n > 2 ? `불 ${n}개 남았다` : `거의 다 됐다! ${n}개`) : '끝! 퇴근이다~'; };
    const press = i => { if (done || c.over || i < 0 || i > 8) return; flip(i); idle = 0; presses++; swHit = i; swT = .16; if (!sol.delete(i)) sol.add(i);
      tone(1500, .012, 'square', .03); tone(on[i] ? 620 : 300, .05, 'square', .035, .02); if (on[i]) tone(120, .18, 'sawtooth', .012, .03); show();
      if (!on.some(Boolean)) { done = true; winT = 0; sfx.ok(); popEl.textContent = '퇴근 준비 완료!'; popEl.classList.add('on'); c.pause(true); c.after(1700, () => c.win()); } };
    show();
    const pos = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * W / r.width, (e.clientY - r.top) * H / r.height]; };
    c.on(cv, 'pointerdown', e => { const [x, y] = pos(e); const s = swAt(x, y); if (s >= 0) return press(s); const z = zoneAt(x, y); if (z >= 0) press(z); });
    c.on(cv, 'pointermove', e => { const [x, y] = pos(e); const s = swAt(x, y); hover = s >= 0 ? s : zoneAt(x, y); cv.style.cursor = hover >= 0 && !done ? 'pointer' : 'default'; });
    c.on(cv, 'pointerleave', () => { hover = -1; });
    c.on(window, 'keydown', e => { const m = /^(?:Digit|Numpad)([1-9])$/.exec(e.code); if (m && !e.repeat) { e.preventDefault(); press(+m[1] - 1); } });
    window.__toegun.lights = { st: () => ({ on: on.map(Number), sol: [...sol], lit: lit(), done, presses, map: M.id, staff: sid }), press, zoneAt, swAt, zone: i => ({ x: Z[i].x, y: Z[i].y }) };
    c.cleanup(() => { window.__lightsLast = { done, presses, map: M.id, staff: sid, lit: lit() }; delete window.__toegun.lights; });
    tone(523, .08, 'square', .025); tone(392, .12, 'square', .025, .09);

    /* ---------- 화면 ---------- */
    const [lc, lcq] = mk(W, H);
    const quad = (q, z, grow) => { const [A, B, C, D] = z.q, cx = z.x, cy = z.y, e = p => [cx + (p[0] - cx) * grow, cy + (p[1] - cy) * grow]; const a = e(A), b = e(B), cc = e(C), d = e(D); q.beginPath(); q.moveTo(a[0], a[1]); q.lineTo(b[0], b[1]); q.lineTo(cc[0], cc[1]); q.lineTo(d[0], d[1]); q.closePath(); };
    const piece = (k, fx, fy, dx, dy) => { if (!PARTS) return; const p = PARTS[k]; g.drawImage(p.c, Math.round(fx * 2 + p.x + dx * 2), Math.round(fy * 2 + p.y + dy * 2)); };
    const snow = []; if (M.view === 'snow' || M.view === 'rain') for (let i = 0; i < 46; i++) snow.push({ w: i % 3, x: Math.random() * 150, y: Math.random() * 128, v: M.view === 'rain' ? 160 + Math.random() * 80 : 14 + Math.random() * 14 });
    c.frame(dt => {
      t += dt; if (done) winT += dt; swT = Math.max(0, swT - dt); idle += dt;
      for (const z of Z) { if (on[z.i]) { if (z.fl > 0) { z.fl -= dt; z.a = z.fl > 0 ? (Math.floor(z.fl * 40) % 3 ? .25 + Math.random() * .5 : 1) : 1; } else z.a = 1; } else z.a = Math.max(0, z.a - dt / .18); }
      g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(darkC, 0, 0);
      /* 켜진 구역 바닥 · 벽을 밝은 판으로 */
      lcq.setTransform(1, 0, 0, 1, 0, 0); lcq.globalCompositeOperation = 'source-over'; lcq.clearRect(0, 0, W * 2, H * 2); lcq.setTransform(2, 0, 0, 2, 0, 0);
      let any = 0; for (const z of Z) if (z.a > 0) { any = 1; const rx = 150 * z.s, ry = 92 * z.s; lcq.save(); lcq.translate(z.x, z.base - 18 * z.s); lcq.scale(1, ry / rx); const gr = lcq.createRadialGradient(0, 0, 0, 0, 0, rx); gr.addColorStop(0, `rgba(255,255,255,${z.a})`); gr.addColorStop(.6, `rgba(255,255,255,${z.a * .75})`); gr.addColorStop(1, 'rgba(255,255,255,0)'); lcq.fillStyle = gr; lcq.beginPath(); lcq.arc(0, 0, rx, 0, 7); lcq.fill(); lcq.restore();
        if (z.cy === 0) { const gr2 = lcq.createRadialGradient(z.x, VB - 20, 0, z.x, VB - 20, 120); gr2.addColorStop(0, `rgba(255,255,255,${z.a * .7})`); gr2.addColorStop(1, 'rgba(255,255,255,0)'); lcq.fillStyle = gr2; lcq.fillRect(z.x - 130, 0, 260, VB + 30); } }
      if (any) { lcq.setTransform(1, 0, 0, 1, 0, 0); lcq.globalCompositeOperation = 'source-in'; lcq.drawImage(litC, 0, 0); lcq.globalCompositeOperation = 'source-atop'; lcq.fillStyle = `rgba(${M.warm},.16)`; lcq.fillRect(0, 0, W * 2, H * 2); g.drawImage(lc, 0, 0); }
      g.setTransform(2, 0, 0, 2, 0, 0);
      /* 창밖 눈 · 비 */
      for (const p of snow) { const [wx, wy, ww, wh] = WINS[p.w]; p.y += p.v * dt; if (M.view === 'rain') p.x -= 30 * dt; if (p.y > wh) { p.y = -4; p.x = Math.random() * ww; } if (p.x < 0) p.x += ww;
        if (M.view === 'rain') { g.strokeStyle = 'rgba(170,200,255,.35)'; g.lineWidth = 1; g.beginPath(); g.moveTo(wx + p.x, wy + p.y); g.lineTo(wx + p.x - 2, wy + Math.min(wh, p.y + 8)); g.stroke(); } else { g.fillStyle = 'rgba(255,255,255,.8)'; g.fillRect(wx + p.x, wy + p.y, 2, 2); } }
      /* 구역: 뒤에서 앞으로 */
      for (let row = 0; row < 3; row++) for (let col = 0; col < 3; col++) { const z = Z[row * 3 + col], s = z.s, w = SPW * s, hh = SPH * s, x0 = z.x - w / 2, y0 = z.base - SPB * s;
        if (z.a > 0) { g.globalCompositeOperation = 'lighter'; const gr = g.createRadialGradient(z.x, z.base - 30 * s, 0, z.x, z.base - 30 * s, 140 * s); gr.addColorStop(0, `rgba(${M.warm},${.3 * z.a})`); gr.addColorStop(1, `rgba(${M.warm},0)`); g.fillStyle = gr; g.fillRect(z.x - 150 * s, z.base - 170 * s, 300 * s, 260 * s); g.globalCompositeOperation = 'source-over'; }
        const hint = !done && idle > (c.relax ? 2.5 : 4) && sol.size && [...sol][0] === z.i && Math.floor(t * 4) % 2;
        if (hint || hover === z.i && !done) { g.save(); quad(g, z, 1); g.strokeStyle = hint ? '#F2BB66' : 'rgba(255,255,255,.55)'; g.lineWidth = hint ? 3 : 1.5; g.setLineDash(hint ? [] : [6, 4]); g.stroke(); g.restore(); }
        g.drawImage(SPR[z.var][0], x0, y0, w, hh); if (z.a > 0) { g.globalAlpha = z.a; g.drawImage(SPR[z.var][1], x0, y0, w, hh); g.globalAlpha = 1; }
        /* 매달린 조명 */
        const ly = z.base - 150 * s, lw = 120 * s; g.strokeStyle = 'rgba(30,30,40,.6)'; g.lineWidth = 1; g.beginPath(); g.moveTo(z.x - lw * .35, ly); g.lineTo(z.x - lw * .35, 0); g.moveTo(z.x + lw * .35, ly); g.lineTo(z.x + lw * .35, 0); g.stroke();
        if (z.a > 0) { g.fillStyle = `rgba(${M.warm},${.08 * z.a})`; g.beginPath(); g.moveTo(z.x - lw / 2, ly + 6 * s); g.lineTo(z.x + lw / 2, ly + 6 * s); g.lineTo(z.x + lw * .9, z.base - 30 * s); g.lineTo(z.x - lw * .9, z.base - 30 * s); g.fill(); }
        g.fillStyle = '#2a2d36'; g.fillRect(z.x - lw / 2, ly - 2 * s, lw, 6 * s); g.fillStyle = z.a > 0 ? `rgba(255,250,232,${.35 + .65 * z.a})` : '#3d4252'; g.fillRect(z.x - lw / 2 + 3 * s, ly + 3 * s, lw - 6 * s, 4 * s);
        if (z.a > 0) { g.shadowColor = `rgba(${M.warm},.9)`; g.shadowBlur = 14 * s * z.a; g.fillRect(z.x - lw / 2 + 3 * s, ly + 3 * s, lw - 6 * s, 4 * s); g.shadowBlur = 0; }
        /* 번호 */
        const [bx, by] = z.q[3]; g.fillStyle = on[z.i] ? 'rgba(255,224,138,.92)' : 'rgba(20,24,40,.8)'; g.beginPath(); g.roundRect(bx + 6 * s, by - 32 * s, 26 * s, 26 * s, 5 * s); g.fill(); g.fillStyle = on[z.i] ? '#3a2a10' : '#a3a9c2'; g.font = `700 ${Math.round(17 * s)}px sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(String(z.i + 1), bx + 19 * s, by - 18.5 * s); g.textAlign = 'left'; }
      /* 스위치 판 */
      for (let i = 0; i < 9; i++) { const x = SWX + (i % 3) * SWS, y = SWY + ((i / 3) | 0) * SWS, o = on[i], pr = swHit === i && swT > 0, hint = !done && idle > (c.relax ? 2.5 : 4) && sol.size && [...sol][0] === i && Math.floor(t * 4) % 2;
        g.fillStyle = '#cfc8b8'; g.fillRect(x, y, 34, 34); g.fillStyle = o ? '#fffdf6' : '#8f897c'; g.fillRect(x + 4, y + (o ? 3 : 17) + (pr ? 1 : 0), 26, 14); g.fillStyle = o ? '#e2d9c6' : '#6f6a60'; g.fillRect(x + 4, y + (o ? 17 : 3), 26, 14); if (o) { g.fillStyle = '#ffc24a'; g.fillRect(x + 6, y + 5 + (pr ? 1 : 0), 22, 3); }
        g.fillStyle = o ? '#ff9a3c' : '#4a4640'; g.fillRect(x + 15, y + 30, 4, 2); if (o) { g.fillStyle = 'rgba(255,154,60,.35)'; g.fillRect(x + 13, y + 29, 8, 4); }
        g.fillStyle = '#6a6256'; g.font = "700 8px sans-serif"; g.textBaseline = 'top'; g.fillText(String(i + 1), x + 1, y + 1);
        if (hint || hover === i && !done) { g.strokeStyle = hint ? '#F2BB66' : 'rgba(80,80,100,.7)'; g.lineWidth = 2; g.strokeRect(x - 2, y - 2, 38, 38); } }
      g.textBaseline = 'alphabetic';
      /* 주인공 · 문 */
      const doorOpen = done ? Math.min(1, winT / .35) * (winT > 1.35 ? Math.max(0, 1 - (winT - 1.35) / .25) : 1) : 0;
      if (doorOpen > 0) { g.fillStyle = '#ffe9b8'; g.fillRect(760, 304, Math.round(76 * doorOpen), 244); g.fillStyle = 'rgba(255,233,184,.25)'; g.beginPath(); g.moveTo(760, 548); g.lineTo(760 + 76 * doorOpen, 548); g.lineTo(700 + 60 * doorOpen, 548); g.fill(); }
      const walk = done ? Math.max(0, Math.min(1, (winT - .3) / .9)) : 0, fx = Math.round(716 + walk * 86), fy = 544, ph = Math.floor(t * 8) % 2;
      if (walk < 1) { g.save(); if (walk > 0) { g.beginPath(); g.rect(0, 0, 760 + (walk > .35 ? 76 : 200), H); g.clip(); }
        g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.ellipse(fx * 2, fy * 2 + 2, 44, 9, 0, 0, 7); g.fill();
        const bob = 0, lu = walk > 0 ? (ph ? -4 : 1) : 0, ru = walk > 0 ? (ph ? 1 : -4) : 0;
        piece('l', fx, fy, 0, lu); piece('r', fx, fy, 0, ru); piece('u', fx, fy, 0, walk > 0 ? -1 : bob);
        g.restore(); g.setTransform(2, 0, 0, 2, 0, 0); }
      if (doorOpen > 0 && walk >= .35) { g.fillStyle = '#8f9cab'; g.fillRect(760 + Math.round(76 * doorOpen), 304, Math.max(0, 76 - Math.round(76 * doorOpen)), 244); }
      /* 어두움 정도에 따른 전체 톤 */
      const n = Z.reduce((a, z) => a + z.a, 0); if (n < 9) { g.fillStyle = `rgba(6,8,22,${(.16 * (1 - n / 9)).toFixed(3)})`; g.fillRect(0, 0, W, H); }
      /* 말풍선 위치(직원 머리 위) */
      { const r = cv.getBoundingClientRect(), k = r.width / W; sayEl.style.left = Math.round((716 - 6) * k) + 'px'; sayEl.style.top = Math.round((fy - 150 - 40) * k) + 'px'; sayEl.style.opacity = done && winT > .4 ? '0' : '1'; }
    });
  } });
