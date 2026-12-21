/* ==== 보너스 낚시(fish) v8.1 리마스터 — 워크숍 낚시터 5곳 · 배 위의 직원 9명(사용자 전신 그림) · 물속 봉투 · 장화 · 서류 · 깡통 · 청구서 ==== */
/* 판정은 그대로(×4 좌표): 낚싯바늘 좌우 248px/s · 내리기 384 · 감기 520 · 닿는 범위 가로 ±32 세로 ±20. 달라진 것: 보너스 3개(완화 2개), 깡통 · 청구서 봉투 추가 */
const FS_MAPS = [
  { id: 'lake', name: '워크숍 호수', sky: ['#7cc4f5', '#d6efff'], sea: ['#3f9fc6', '#12465f'], boat: ['#b9814f', '#8a5a34', '#f4e6c8'], ray: '255,255,255', sand: '#c9b48a' },
  { id: 'sunset', name: '노을 방파제', sky: ['#ef6f4a', '#ffd79a'], sea: ['#b8695c', '#2e2248'], boat: ['#e9e4d8', '#9a9484', '#b24a3a'], ray: '255,220,170', sand: '#a98a7a' },
  { id: 'night', name: '달밤 저수지', sky: ['#0a0f2c', '#2a3a68'], sea: ['#1f4474', '#081228'], boat: ['#6a7a9a', '#39465f', '#ffd36b'], ray: '190,210,255', sand: '#5a6480' },
  { id: 'rain', name: '비 오는 강', sky: ['#66737f', '#aab5bd'], sea: ['#4d7c88', '#1a3640'], boat: ['#e0b23a', '#a87a1c', '#2c2c34'], ray: '220,235,240', sand: '#8a8f86' },
  { id: 'cafe', name: '실내 낚시 카페', sky: ['#3a2a22', '#6a4a36'], sea: ['#34b6ae', '#0d4f5a'], boat: ['#f08a5a', '#c05a34', '#fff2d8'], ray: '255,255,230', sand: '#9fd0d8' }
];
const FS_BAG = { map: -1, staff: -1 };
add({ id: 'fish', name: '보너스 낚시', cmd: '노란 보너스 봉투만 낚아 올려라', hint: '클릭 또는 스페이스로 낚싯줄 내리기 · 노란 봉투만! 장화 · 서류 · 깡통 · 청구서는 실패', boss: '워크숍 낚시 대회! 보너스는 직접 건져 가게.', time: 22, lv: 2, icon: '🎣',
  setup(root, c) {
    const TST = window.__fishTest || null, W = 852, H = 548, SEA = 176, need = c.relax ? 2 : 3, things = [];
    const STAFF = ['02', '03', '04', '05', '06', '07', '08', '09', '10'];
    let si = TST && TST.staff != null ? Math.max(0, STAFF.indexOf(String(TST.staff))) : Math.floor(Math.random() * 9); if (!(TST && TST.staff != null) && si === FS_BAG.staff) si = (si + 1 + Math.floor(Math.random() * 8)) % 9; FS_BAG.staff = si;
    let mi = TST && TST.map != null ? Math.max(0, FS_MAPS.findIndex((m, i) => m.id === TST.map || i === TST.map)) : Math.floor(Math.random() * 5); if (!(TST && TST.map != null) && mi === FS_BAG.map) mi = (mi + 1 + Math.floor(Math.random() * 4)) % 5; FS_BAG.map = mi;
    const sid = STAFF[si], M = FS_MAPS[mi]; let PARTS = null; staffParts(sid, 208, p => { PARTS = p; });
    let sd = TST && TST.seed ? TST.seed : 0; const R = sd ? () => { sd = (sd * 16807) % 2147483647; return (sd - 1) / 2147483646; } : Math.random;
    let ds = 11 + mi * 97; const rr = () => { ds = (ds * 16807) % 2147483647; return (ds - 1) / 2147483646; };
    if (!document.getElementById('fs-css')) document.head.append(h('style', { id: 'fs-css' }, `
.fs{position:absolute;inset:0;overflow:hidden;background:#0c2030;font-family:'Galmuri11','Galmuri Display',sans-serif;user-select:none;-webkit-user-select:none;touch-action:none;color:#fff;cursor:pointer}
.fs-cv{position:absolute;left:0;top:0;width:100%;height:100%;display:block}
.fs-tag{position:absolute;left:12px;top:10px;padding:5px 10px;border-radius:8px;background:rgba(8,16,28,.72);box-shadow:0 0 0 2px rgba(255,255,255,.16) inset;font-size:12px;line-height:1.3;pointer-events:none}
.fs-tag b{display:block;font-size:15px;color:#ffd36b}
.fs-hud{position:absolute;right:12px;top:10px;padding:7px 12px;border-radius:8px;background:rgba(8,16,28,.72);box-shadow:0 0 0 2px rgba(255,255,255,.16) inset;font-size:13px;pointer-events:none;display:flex;align-items:center;gap:7px}
.fs-hud b{font-size:19px;color:#ffe08a}
.fs-hud i{width:26px;height:17px;border-radius:3px;background:#243444;box-shadow:0 0 0 1px rgba(255,255,255,.22) inset;position:relative}
.fs-hud i.on{background:#F2BB66;box-shadow:0 0 8px rgba(242,187,102,.95)}
.fs-hud i.on::after{content:'';position:absolute;left:50%;top:50%;width:8px;height:8px;margin:-4px;border-radius:50%;background:#B8402F}
`));
    root.classList.add('fs');
    const cv = h('canvas', { class: 'fs-cv', width: W * 2, height: H * 2 }), g = cv.getContext('2d');
    const nB = h('b', null, '0'), pips = [], hud = h('div', { class: 'fs-hud' }, '보너스 ', nB, '/ ' + need); for (let i = 0; i < need; i++) { const d = h('i'); pips.push(d); hud.append(d); }
    root.append(cv, h('div', { class: 'fs-tag' }, h('b', null, '지력상사 낚시 대회'), M.name), hud);
    const mk = (w, hh) => { const k = document.createElement('canvas'); k.width = w * 2; k.height = hh * 2; const q = k.getContext('2d'); q.scale(2, 2); return [k, q]; };

    /* ---------- 배경(한 번만 그림) ---------- */
    const [bgC, q] = mk(W, H); { const sk = q.createLinearGradient(0, 0, 0, SEA); sk.addColorStop(0, M.sky[0]); sk.addColorStop(1, M.sky[1]); q.fillStyle = sk; q.fillRect(0, 0, W, SEA + 8);
      const hill = (base, amp, col, k) => { q.fillStyle = col; q.beginPath(); q.moveTo(0, SEA); for (let x = 0; x <= W; x += 12) q.lineTo(x, base - (Math.sin(x / 90 + k) + Math.sin(x / 37 + k * 2.3) * .5 + 1.5) * amp); q.lineTo(W, SEA); q.fill(); };
      const disc = (x, y, r, col) => { q.fillStyle = col; q.beginPath(); q.arc(x, y, r, 0, 7); q.fill(); };
      if (M.id === 'lake') { disc(700, 54, 40, 'rgba(255,246,200,.35)'); disc(700, 54, 26, '#fff6c8'); hill(152, 24, '#9cc2b4', 1); hill(164, 15, '#5f957c', 4); q.fillStyle = '#4a8a5a'; q.fillRect(0, SEA - 12, W, 14);
        for (let x = 8; x < W; x += 20 + rr() * 30) { const s = 12 + rr() * 12; q.fillStyle = '#2f6a45'; q.beginPath(); q.moveTo(x, SEA - 10 - s * 1.8); q.lineTo(x + s * .6, SEA - 8); q.lineTo(x - s * .6, SEA - 8); q.fill(); q.fillStyle = '#5a3a22'; q.fillRect(x - 1, SEA - 9, 3, 4); }
        q.fillStyle = '#6a4a2a'; q.fillRect(518, SEA - 56, 4, 50); q.fillRect(694, SEA - 56, 4, 50); q.fillStyle = '#FFFDF8'; q.fillRect(522, SEA - 54, 172, 22); q.fillStyle = '#B8402F'; q.fillRect(522, SEA - 54, 172, 3); q.font = "700 12px 'Galmuri11',sans-serif"; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText('지력상사 추계 워크숍', 608, SEA - 41);
        for (const [x, col] of [[330, '#e0503a'], [384, '#F2BB66']]) { q.fillStyle = col; q.beginPath(); q.moveTo(x, SEA - 34); q.lineTo(x + 24, SEA - 8); q.lineTo(x - 24, SEA - 8); q.fill(); q.fillStyle = 'rgba(0,0,0,.3)'; q.beginPath(); q.moveTo(x, SEA - 34); q.lineTo(x + 6, SEA - 8); q.lineTo(x - 6, SEA - 8); q.fill(); } }
      else if (M.id === 'sunset') { const sg = q.createRadialGradient(426, SEA - 4, 10, 426, SEA - 4, 220); sg.addColorStop(0, 'rgba(255,244,190,.9)'); sg.addColorStop(1, 'rgba(255,244,190,0)'); q.fillStyle = sg; q.fillRect(0, 0, W, SEA); disc(426, SEA - 6, 56, '#fff0b0'); q.fillStyle = '#d9866a'; q.fillRect(0, SEA - 8, W, 10);
        q.fillStyle = '#3a2a3a'; q.beginPath(); q.moveTo(0, SEA); q.lineTo(0, SEA - 26); for (let x = 0; x <= 300; x += 20) q.lineTo(x, SEA - 26 + (x / 20 % 2 ? 6 : 0) + x * .05); q.lineTo(320, SEA); q.fill(); for (let x = 14; x < 290; x += 30) { q.beginPath(); q.moveTo(x, SEA); q.lineTo(x + 10, SEA - 16); q.lineTo(x + 22, SEA); q.fill(); }
        q.fillStyle = '#f4efe6'; q.beginPath(); q.moveTo(150, SEA - 26); q.lineTo(154, SEA - 108); q.lineTo(170, SEA - 108); q.lineTo(174, SEA - 26); q.fill(); q.fillStyle = '#c8463a'; q.fillRect(152, SEA - 70, 20, 12); q.fillRect(153, SEA - 96, 18, 8); q.fillStyle = '#2a2230'; q.fillRect(150, SEA - 120, 24, 12); q.beginPath(); q.moveTo(148, SEA - 120); q.lineTo(162, SEA - 134); q.lineTo(176, SEA - 120); q.fill(); disc(162, SEA - 114, 5, '#fff6b0');
        q.strokeStyle = 'rgba(40,30,50,.7)'; q.lineWidth = 2; for (const [x, y] of [[560, 60], [600, 74], [640, 52], [246, 44]]) { q.beginPath(); q.moveTo(x - 8, y - 3); q.lineTo(x, y + 2); q.lineTo(x + 8, y - 3); q.stroke(); } }
      else if (M.id === 'night') { for (let i = 0; i < 110; i++) { q.fillStyle = `rgba(255,255,255,${.25 + rr() * .7})`; const s = rr() < .15 ? 2 : 1; q.fillRect(rr() * W, rr() * (SEA - 30), s, s); } disc(690, 58, 44, 'rgba(255,244,200,.12)'); disc(690, 58, 26, '#fff4c8'); disc(680, 50, 5, 'rgba(210,196,150,.6)'); disc(698, 66, 3, 'rgba(210,196,150,.6)');
        hill(156, 16, '#141c3c', 2); q.fillStyle = '#0e1630'; q.fillRect(0, SEA - 8, W, 10); q.fillStyle = '#1c2646'; q.fillRect(96, SEA - 34, 44, 28); q.beginPath(); q.moveTo(90, SEA - 34); q.lineTo(118, SEA - 52); q.lineTo(146, SEA - 34); q.fill(); q.fillStyle = '#ffd36b'; q.fillRect(108, SEA - 26, 10, 10);
        q.strokeStyle = '#0a1024'; q.lineWidth = 2; for (let i = 0; i < 46; i++) { const x = (i < 23 ? rr() * 230 : 620 + rr() * 232), hh = 18 + rr() * 30; q.beginPath(); q.moveTo(x, SEA + 2); q.lineTo(x + (rr() - .5) * 8, SEA - hh); q.stroke(); if (i % 3 === 0) { q.fillStyle = '#3a2c1c'; q.fillRect(x - 2, SEA - hh - 2, 4, 10); } } }
      else if (M.id === 'rain') { for (let i = 0; i < 9; i++) disc(40 + i * 104, 14 + (i % 3) * 10, 62, 'rgba(70,80,90,.55)'); hill(160, 12, '#77848c', 3);
        q.fillStyle = '#5c6870'; for (let x = 20; x < W; x += 34 + rr() * 30) { const hh = 14 + rr() * 34; q.fillRect(x, SEA - 16 - hh, 16 + rr() * 14, hh + 16); } q.fillStyle = '#434e56'; q.fillRect(0, SEA - 64, W, 9); q.fillRect(0, SEA - 70, W, 3);
        for (let x = 70; x < W; x += 178) { q.fillRect(x - 9, SEA - 58, 18, 62); q.strokeStyle = '#434e56'; q.lineWidth = 4; q.beginPath(); q.arc(x + 89, SEA - 6, 80, Math.PI, 0); q.stroke(); } q.fillStyle = '#ffe08a'; for (let x = 30; x < W; x += 90) q.fillRect(x, SEA - 76, 3, 6); }
      else { for (let x = 0; x < W; x += 28) { q.fillStyle = x / 28 % 2 ? 'rgba(0,0,0,.12)' : 'rgba(255,255,255,.04)'; q.fillRect(x, 0, 28, SEA); } q.fillStyle = '#2a1c16'; q.fillRect(0, SEA - 44, W, 40); for (let x = 12; x < W; x += 70) { q.fillStyle = ['#3a8fb7', '#e0503a', '#F2BB66', '#5aa86a'][x / 70 % 4 | 0]; q.fillRect(x, SEA - 38, 20, 28); q.fillStyle = '#d8d0c0'; q.fillRect(x + 26, SEA - 32, 30, 22); }
        q.fillStyle = '#12100e'; q.beginPath(); q.roundRect(292, 62, 268, 44, 8); q.fill(); q.shadowColor = '#5ff2ff'; q.shadowBlur = 24; q.strokeStyle = '#5ff2ff'; q.lineWidth = 3; q.beginPath(); q.roundRect(296, 66, 260, 36, 6); q.stroke(); q.fillStyle = '#eaffff'; q.font = "700 18px 'Galmuri11',sans-serif"; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText('지력 실내 낚시터', 426, 85); q.shadowBlur = 0;
        for (const x of [120, 270, 582, 732]) { q.strokeStyle = '#1a1410'; q.lineWidth = 2; q.beginPath(); q.moveTo(x, 0); q.lineTo(x, 34); q.stroke(); q.fillStyle = '#e0a243'; q.beginPath(); q.moveTo(x - 20, 52); q.lineTo(x - 8, 34); q.lineTo(x + 8, 34); q.lineTo(x + 20, 52); q.fill(); const lg = q.createRadialGradient(x, 56, 2, x, 56, 70); lg.addColorStop(0, 'rgba(255,230,160,.5)'); lg.addColorStop(1, 'rgba(255,230,160,0)'); q.fillStyle = lg; q.fillRect(x - 70, 40, 140, 100); }
        q.fillStyle = '#7a5232'; q.fillRect(0, SEA - 8, W, 12); q.fillStyle = '#9a6a42'; q.fillRect(0, SEA - 8, W, 3); }
      /* 물 */
      const wg = q.createLinearGradient(0, SEA, 0, H); wg.addColorStop(0, M.sea[0]); wg.addColorStop(1, M.sea[1]); q.fillStyle = wg; q.fillRect(0, SEA, W, H - SEA);
      if (M.id === 'sunset' || M.id === 'night') { const gl = q.createLinearGradient(0, SEA, 0, SEA + 90); gl.addColorStop(0, M.id === 'night' ? 'rgba(255,244,200,.22)' : 'rgba(255,240,180,.4)'); gl.addColorStop(1, 'rgba(255,240,180,0)'); q.fillStyle = gl; const cx = M.id === 'night' ? 690 : 426; q.beginPath(); q.moveTo(cx - 40, SEA); q.lineTo(cx + 40, SEA); q.lineTo(cx + 90, SEA + 90); q.lineTo(cx - 90, SEA + 90); q.fill(); }
      for (let y = SEA + 30; y < 510; y += 34) { q.fillStyle = 'rgba(255,255,255,.035)'; q.fillRect(0, y, W, 2); }
      /* 바닥 */
      q.fillStyle = M.sand; q.beginPath(); q.moveTo(0, H); for (let x = 0; x <= W; x += 20) q.lineTo(x, 526 + Math.sin(x / 70) * 4 + Math.sin(x / 23) * 2); q.lineTo(W, H); q.fill();
      if (M.id === 'cafe') { q.strokeStyle = 'rgba(0,60,70,.25)'; q.lineWidth = 1; for (let x = 0; x < W; x += 30) { q.beginPath(); q.moveTo(x, 524); q.lineTo(x - 8, H); q.stroke(); } }
      else for (let i = 0; i < 26; i++) { const x = rr() * W, r = 5 + rr() * 12; q.fillStyle = `rgba(0,0,0,${.14 + rr() * .16})`; q.beginPath(); q.ellipse(x, 534 + rr() * 8, r, r * .55, 0, 0, 7); q.fill(); q.fillStyle = 'rgba(255,255,255,.1)'; q.beginPath(); q.ellipse(x - r * .25, 531 + rr() * 6, r * .4, r * .18, 0, 0, 7); q.fill(); }
      q.fillStyle = 'rgba(0,0,0,.16)'; q.fillRect(0, 526, W, 22); }
    const WEED = []; for (let i = 0; i < 13; i++) WEED.push({ x: 20 + i * 66 + rr() * 40, hh: 34 + rr() * 54, k: rr() * 6, col: rr() < .5 ? 0 : 1 });
    const BUB = []; for (let i = 0; i < 14; i++) BUB.push({ x: rr() * W, y: SEA + rr() * 340, v: 18 + rr() * 26, r: 1.5 + rr() * 2.5, k: rr() * 6 });
    const DECO = []; for (let i = 0; i < 6; i++) DECO.push({ x: rr() * W, y: 214 + rr() * 290, v: (rr() < .5 ? -1 : 1) * (14 + rr() * 22), s: .7 + rr() * .6 });

    /* ---------- 물건 그림(밝은 테두리를 미리 구움 — 어두운 물에서도 보이게) ---------- */
    const bake = (w, hh, draw) => { const [k, s] = mk(w, hh); s.translate(w / 2, hh / 2); draw(s); const [o, s2] = mk(w + 16, hh + 16); s2.shadowColor = 'rgba(255,255,255,.7)'; s2.shadowBlur = 9; s2.drawImage(k, 8, 8, w, hh); s2.shadowBlur = 0; return o; };
    const box = (s, x, y, w, hh, r, col) => { s.fillStyle = col; s.beginPath(); s.roundRect(x, y, w, hh, r); s.fill(); };
    const envl = (body, flap, edge, seal, txt) => bake(64, 44, s => { box(s, -30, -20, 60, 40, 6, '#2a1a08'); box(s, -28, -18, 56, 36, 4, body); s.fillStyle = flap; s.beginPath(); s.moveTo(-28, -16); s.lineTo(0, 3); s.lineTo(28, -16); s.lineTo(28, -18); s.lineTo(-28, -18); s.fill(); s.strokeStyle = edge; s.lineWidth = 1.5; s.beginPath(); s.moveTo(-28, -16); s.lineTo(0, 3); s.lineTo(28, -16); s.stroke();
      s.textAlign = 'center'; s.textBaseline = 'middle'; if (seal) { s.fillStyle = '#B8402F'; s.beginPath(); s.arc(0, 4, 9, 0, 7); s.fill(); s.fillStyle = '#fff'; s.font = '900 12px sans-serif'; s.fillText('₩', 0, 5); s.fillStyle = 'rgba(255,255,255,.55)'; s.fillRect(-24, -14, 14, 3); } else { box(s, -20, 4, 40, 12, 2, '#fff'); s.fillStyle = '#c8463a'; s.font = "700 10px 'Galmuri11',sans-serif"; s.fillText(txt, 0, 10.5); } });
    const SPR = [
      envl('#F2BB66', '#e0a243', '#b97a22', 1),
      bake(58, 52, s => { box(s, -18, -26, 26, 40, 5, '#141a12'); box(s, -18, 4, 46, 22, 8, '#141a12'); box(s, -16, -24, 22, 38, 4, '#6f9040'); box(s, -16, 6, 42, 14, 6, '#6f9040'); box(s, -16, -24, 22, 6, 3, '#4a6628'); box(s, -14, -16, 4, 26, 2, '#9cc060'); box(s, -16, 17, 42, 6, 3, '#2a3018'); s.fillStyle = '#c9b79a'; s.fillRect(-2, -6, 8, 8); s.strokeStyle = '#5a4a32'; s.lineWidth = 1; s.strokeRect(-2, -6, 8, 8); s.fillStyle = '#141a12'; s.beginPath(); s.ellipse(16, 10, 5, 3, 0, 0, 7); s.fill(); }),
      bake(46, 56, s => { box(s, -15, -22, 36, 48, 3, '#8a8f9a'); box(s, -21, -26, 38, 50, 3, '#3a3a44'); box(s, -19, -24, 34, 46, 2, '#FFFDF8'); s.fillStyle = '#B8402F'; s.fillRect(-19, -24, 34, 11); s.fillStyle = '#fff'; s.font = "700 8px 'Galmuri11',sans-serif"; s.textAlign = 'center'; s.textBaseline = 'middle'; s.fillText('추가업무', -2, -18); s.fillStyle = '#b9b2a4'; for (let i = 0; i < 4; i++) s.fillRect(-15, -8 + i * 7, i === 3 ? 16 : 26, 2); s.strokeStyle = '#B8402F'; s.lineWidth = 2; s.beginPath(); s.arc(7, 14, 5, 0, 7); s.stroke(); }),
      bake(34, 50, s => { box(s, -13, -21, 26, 44, 5, '#20242c'); box(s, -11, -19, 22, 40, 4, '#c3cad6'); s.fillStyle = '#c8463a'; s.fillRect(-11, -8, 22, 16); s.fillStyle = '#fff'; s.fillRect(-11, -2, 22, 3); s.fillStyle = '#8a909c'; s.beginPath(); s.ellipse(0, -19, 11, 3.5, 0, 0, 7); s.fill(); s.fillStyle = '#5a606c'; s.beginPath(); s.ellipse(2, -19, 4, 1.6, 0, 0, 7); s.fill(); s.strokeStyle = 'rgba(0,0,0,.35)'; s.lineWidth = 1.5; s.beginPath(); s.moveTo(-11, 2); s.lineTo(-3, 10); s.lineTo(-11, 16); s.moveTo(11, -14); s.lineTo(4, -10); s.stroke(); s.fillStyle = 'rgba(255,255,255,.5)'; s.fillRect(-8, -16, 3, 30); }),
      envl('#dfe9f5', '#b9cbe0', '#7f96b4', 0, '청구서')
    ];
    const NAMES = ['보너스 봉투', '낡은 장화', '추가 업무 서류', '빈 깡통', '청구서 봉투'];
    const WHY = [null, '낡은 장화를 낚았습니다.\n보너스 대신 야근이 따라 올라왔습니다.', '추가 업무 서류를 낚았습니다.', '빈 깡통을 낚았습니다.\n보너스는 깡통 속에 없습니다.', '청구서 봉투를 낚았습니다.\n노란 봉투만 보너스입니다.'];

    /* ---------- 물속 물건(줄마다 방향 고정, 화면 밖으로 나가면 반대쪽에서 다시) ---------- */
    const sp = () => (80 + R() * 80) * (c.relax ? .8 : 1), wrap = x => ((x + 48) % 948 + 948) % 948 - 48;
    const put = (y, d, type) => { const o = { x: 40 + R() * 772, y, v: d * sp(), type, born: -9 }; things.push(o); return o; };
    put(236, 1, 2); if (!c.relax) put(288, -1, 3); put(340, 1, 1); put(396, -1, 0); const bill = put(452, 1, 4); things.push({ x: wrap(bill.x + 300 + R() * 340), y: 452, v: bill.v, type: 0, born: -9 }); put(504, -1, 1);
    let hx = 424, hd = 1, hy = 0, st = 'swing', got = null, n = 0, t = 0, endT = 0, casts = 0, bend = 0; const fx = [], pops = [], fly = [];
    const spawnBonus = () => { const low = R() < .5; things.push({ x: low ? wrap(bill.x + 300 + R() * 340) : wrap(R() * 948 - 48), y: low ? 452 : 396, v: low ? bill.v : -sp(), type: 0, born: t }); };
    const show = () => { nB.textContent = String(n); pips.forEach((d, i) => d.classList.toggle('on', i < n)); }; show();
    const splash = (x, k) => { for (let i = 0; i < k; i++) fx.push({ x: x + (Math.random() - .5) * 14, y: SEA, vx: (Math.random() - .5) * 120, vy: -60 - Math.random() * 130, t: 0 }); };
    const drop = () => { if (st !== 'swing' || c.over) return; st = 'down'; casts++; tone(300, .05, 'sine', .04); splash(hx, 6); };
    c.on(cv, 'pointerdown', e => { e.preventDefault(); drop(); });
    c.on(window, 'keydown', e => { if (e.code === 'Space' || e.code === 'ArrowDown') { e.preventDefault(); if (!e.repeat) drop(); } });
    window.__toegun.fish = { st: () => ({ t: +t.toFixed(3), st, hx: +hx.toFixed(1), hd, hy: +hy.toFixed(1), n, need, casts, map: M.id, staff: sid, got: got ? got.type : null, things: things.filter(o => !o.gone).map(o => ({ x: +o.x.toFixed(1), y: o.y, v: +o.v.toFixed(1), type: o.type })) }), drop };
    c.cleanup(() => { window.__fishLast = { n, need, casts, st, map: M.id, staff: sid }; delete window.__toegun.fish; });

    const hull = (X, by, front) => { const x0 = X - 122, x1 = X - 4, top = by - 18;
      if (!front) { g.fillStyle = M.boat[1]; g.beginPath(); g.moveTo(x0 - 4, top - 4); g.lineTo(x1 + 12, top - 4); g.lineTo(x1 + 8, top + 4); g.lineTo(x0, top + 4); g.fill();
        g.fillStyle = '#5a3a22'; g.fillRect(x0 + 4, top - 52, 3, 52); g.fillStyle = '#e0503a'; g.beginPath(); g.moveTo(x0 + 7, top - 52); g.lineTo(x0 + 31, top - 44); g.lineTo(x0 + 7, top - 36); g.fill(); g.fillStyle = '#fff'; g.font = "700 8px 'Galmuri11',sans-serif"; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillText('지력', x0 + 9, top - 44);
        if (M.id === 'night') { const lg = g.createRadialGradient(x0 + 5, top - 26, 2, x0 + 5, top - 26, 46); lg.addColorStop(0, 'rgba(255,220,130,.55)'); lg.addColorStop(1, 'rgba(255,220,130,0)'); g.fillStyle = lg; g.fillRect(x0 - 42, top - 72, 94, 92); g.fillStyle = '#ffe08a'; g.fillRect(x0 + 1, top - 31, 9, 11); g.fillStyle = '#2a2a34'; g.fillRect(x0, top - 33, 11, 3); }
        g.fillStyle = '#2f6a9a'; g.beginPath(); g.roundRect(x0 + 16, top - 20, 32, 22, 3); g.fill(); g.fillStyle = '#f4f8fc'; g.fillRect(x0 + 15, top - 22, 34, 7); g.fillStyle = '#c8d0d8'; g.fillRect(x0 + 28, top - 25, 8, 3); return; }
      g.fillStyle = M.boat[0]; g.beginPath(); g.moveTo(x0 - 6, top); g.lineTo(x1 + 14, top); g.quadraticCurveTo(x1 + 4, by + 14, x1 - 16, by + 14); g.lineTo(x0 + 12, by + 14); g.quadraticCurveTo(x0 - 4, by + 12, x0 - 6, top); g.fill();
      g.fillStyle = M.boat[1]; g.fillRect(x0 - 5, top, x1 - x0 + 18, 4); g.fillStyle = M.boat[2]; g.fillRect(x0 - 2, top + 8, x1 - x0 + 8, 4); g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(x0, by + 4, x1 - x0, 10); };
    const drawItem = (o, a) => { const k = SPR[o.type], X = Math.round(o.x), Y = Math.round(o.y + (o === got ? 0 : Math.sin(t * 2.4 + o.y) * 2)); g.globalAlpha = a; g.drawImage(k, X - k.width / 4, Y - k.height / 4, k.width / 2, k.height / 2);
      if (o.type === 0) { const p = (t * 1.6 + o.y * .01) % 1, s = Math.sin(p * Math.PI) * 7; g.fillStyle = '#FFFDF8'; g.fillRect(X + 22 - s / 2, Y - 21, s, 2); g.fillRect(X + 21, Y - 20 - s / 2, 2, s); } g.globalAlpha = 1; };

    c.frame(dt => {
      t += dt; if (c.over) return;
      if (st === 'swing') { hx += hd * 248 * dt; if (hx > 784) { hx = 784; hd = -1; } if (hx < 64) { hx = 64; hd = 1; } }
      else if (st === 'down') { hy += 384 * dt; const th = things.find(o => !o.gone && Math.abs(o.x - hx) <= 32 && Math.abs(o.y - (SEA + hy)) <= 20); if (th) { got = th; st = 'up'; tone(th.type ? 160 : 700, .08, 'square', .05); } else if (SEA + hy > 512) st = 'up'; }
      else if (st === 'up') { hy -= 520 * dt; if (got) { got.x = hx; got.y = SEA + hy + 18; }
        if (hy <= 0) { hy = 0; splash(hx, 9);
          if (!got) st = 'swing';
          else if (got.type === 0) { got.gone = true; fly.push({ x: hx, y: SEA, t: 0 }); got = null; n++; sfx.ok(); show(); pops.push({ s: '+1 보너스!', x: hx, y: SEA - 40, t: 0, col: '#ffe08a' });
            if (n >= need) { st = 'won'; pops.push({ s: `보너스 ${need}개 완료!`, x: 426, y: 250, t: 0, col: '#ffe08a', big: 1 }); c.pause(true); c.after(1000, () => c.win()); } else { st = 'swing'; spawnBonus(); } }
          else { st = 'bad'; sfx.tap(); const why = WHY[got.type]; pops.push({ s: NAMES[got.type] + '!', x: Math.max(150, Math.min(702, hx)), y: 250, t: 0, col: '#ff8a7a', big: 1 }); c.pause(true); c.after(1000, () => c.fail(why)); } } }
      else { endT += dt; if (st === 'bad') { hy = Math.max(-52, hy - 240 * dt); if (got) { got.x = hx; got.y = SEA + hy + 18; } } }
      for (const o of things) if (!o.gone && o !== got) o.x = wrap(o.x + o.v * dt);
      bend += ((got ? 9 : st === 'down' ? 2 : 0) - bend) * Math.min(1, dt * 12);

      g.setTransform(2, 0, 0, 2, 0, 0); g.drawImage(bgC, 0, 0, W, H);
      /* 하늘 움직임 */
      if (M.id === 'lake' || M.id === 'sunset') for (let i = 0; i < 3; i++) { const x = (i * 330 + 80 + t * (6 + i * 2)) % (W + 240) - 120, y = 34 + i * 20; g.fillStyle = M.id === 'lake' ? 'rgba(255,255,255,.85)' : 'rgba(255,214,180,.6)'; for (const [dx, dy, r] of [[0, 0, 18], [22, -6, 22], [48, 0, 17], [24, 6, 20]]) { g.beginPath(); g.ellipse(x + dx, y + dy, r * 1.3, r * .62, 0, 0, 7); g.fill(); } }
      if (M.id === 'night') for (let i = 0; i < 9; i++) { const a = .5 + .5 * Math.sin(t * 2.2 + i * 1.9); g.fillStyle = `rgba(230,255,140,${a * .9})`; g.fillRect(Math.round((i < 5 ? 30 + i * 44 : 640 + (i - 5) * 50) + Math.sin(t * .7 + i) * 14), Math.round(SEA - 30 - (i % 3) * 12 + Math.cos(t * .9 + i * 2) * 8), 3, 3); }
      if (M.id === 'rain') { g.strokeStyle = 'rgba(230,240,250,.42)'; g.lineWidth = 1.5; g.beginPath(); for (let i = 0; i < 70; i++) { const x = ((i * 97 - t * 150) % (W + 80) + W + 80) % (W + 80) - 40, y = (i * 53 + t * 620) % SEA; g.moveTo(x, y); g.lineTo(x - 4, y + 15); } g.stroke(); }
      /* 물속: 빛줄기 · 장식 물고기 · 물풀 · 공기방울 */
      g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 4; i++) { const x0 = 110 + i * 214 + Math.sin(t * .3 + i * 2) * 30; g.fillStyle = `rgba(${M.ray},${(.05 + .025 * Math.sin(t * .8 + i)).toFixed(3)})`; g.beginPath(); g.moveTo(x0, SEA); g.lineTo(x0 + 54, SEA); g.lineTo(x0 - 60, H); g.lineTo(x0 - 190, H); g.fill(); } g.globalCompositeOperation = 'source-over';
      for (const o of DECO) { o.x += o.v * dt; if (o.x < -40) o.x = W + 40; if (o.x > W + 40) o.x = -40; const d = o.v > 0 ? 1 : -1, wag = Math.sin(t * 7 + o.y) * 2; g.fillStyle = 'rgba(0,10,20,.2)'; g.beginPath(); g.ellipse(o.x, o.y, 11 * o.s, 4.5 * o.s, 0, 0, 7); g.fill(); g.beginPath(); g.moveTo(o.x - d * 9 * o.s, o.y); g.lineTo(o.x - d * 18 * o.s, o.y - 5 * o.s + wag); g.lineTo(o.x - d * 18 * o.s, o.y + 5 * o.s + wag); g.fill(); }
      g.lineCap = 'round'; for (const w of WEED) { g.strokeStyle = w.col ? 'rgba(52,130,82,.8)' : 'rgba(34,100,70,.8)'; g.lineWidth = 5; g.beginPath(); g.moveTo(w.x, 530); const sw = Math.sin(t * 1.4 + w.k) * 10; g.quadraticCurveTo(w.x + sw * .3, 530 - w.hh * .5, w.x + sw, 530 - w.hh); g.stroke(); g.lineWidth = 3; g.beginPath(); g.moveTo(w.x + 7, 532); g.quadraticCurveTo(w.x + 7 - sw * .3, 532 - w.hh * .35, w.x + 7 - sw * .7, 532 - w.hh * .7); g.stroke(); } g.lineCap = 'butt';
      g.strokeStyle = 'rgba(255,255,255,.3)'; g.lineWidth = 1; for (const b of BUB) { b.y -= b.v * dt; if (b.y < SEA + 6) { b.y = 522; b.x = Math.random() * W; } g.beginPath(); g.arc(b.x + Math.sin(t * 2 + b.k) * 4, b.y, b.r, 0, 7); g.stroke(); }
      /* 물건 */
      for (const o of things) if (!o.gone && o !== got) drawItem(o, Math.min(1, (t - o.born) / .4));
      /* 배 · 직원 · 낚싯대 */
      const X = Math.round(hx), bob = Math.round(Math.sin(t * 2) * 2), by = SEA + bob, top = by - 18, fx0 = X - 40, fy = top + 12, tipX = X, tipY = fy - 116 + Math.round(bend), hookY = SEA + Math.round(hy);
      hull(X, by, 0);
      if (PARTS) { g.setTransform(1, 0, 0, 1, 0, 0); const up = st === 'up' && got ? -1 : 0; for (const k of ['l', 'r', 'u']) { const p = PARTS[k]; g.drawImage(p.c, Math.round(fx0 * 2 + p.x), Math.round(fy * 2 + p.y + (k === 'u' ? up * 2 : 0))); } g.setTransform(2, 0, 0, 2, 0, 0); }
      hull(X, by, 1);
      g.strokeStyle = '#3a2412'; g.lineWidth = 4; g.beginPath(); g.moveTo(fx0 + 16, fy - 50); g.quadraticCurveTo(fx0 + 26, fy - 96, tipX, tipY); g.stroke(); g.strokeStyle = '#a8783e'; g.lineWidth = 2; g.beginPath(); g.moveTo(fx0 + 16, fy - 50); g.quadraticCurveTo(fx0 + 26, fy - 96, tipX, tipY); g.stroke(); g.fillStyle = '#2a2a34'; g.beginPath(); g.arc(fx0 + 18, fy - 56, 4, 0, 7); g.fill(); g.fillStyle = '#c8d0d8'; g.beginPath(); g.arc(fx0 + 18, fy - 56, 1.6, 0, 7); g.fill();
      g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(tipX, tipY); g.lineTo(X, hookY + 6); g.stroke();
      /* 찌 · 바늘 */
      if (hy > 4 || st === 'swing') { g.fillStyle = '#e0503a'; g.beginPath(); g.arc(X, Math.min(hookY, SEA) + 1, 4, 0, 7); g.fill(); g.fillStyle = '#FFFDF8'; g.fillRect(X - 4, Math.min(hookY, SEA) + 1, 8, 2); }
      g.strokeStyle = '#e8eef6'; g.lineWidth = 2.2; g.beginPath(); g.moveTo(X, hookY + 4); g.lineTo(X, hookY + 14); g.arc(X - 4, hookY + 14, 4, 0, Math.PI * .9); g.stroke(); g.fillStyle = '#9aa2b0'; g.beginPath(); g.arc(X, hookY + 4, 2.6, 0, 7); g.fill();
      if (st === 'swing') { g.strokeStyle = 'rgba(255,255,255,.16)'; g.lineWidth = 1; g.setLineDash([3, 9]); g.beginPath(); g.moveTo(X, SEA + 24); g.lineTo(X, SEA + 70); g.stroke(); g.setLineDash([]); }
      /* 물결 */
      g.fillStyle = M.sea[0]; g.globalAlpha = .6; g.beginPath(); g.moveTo(0, SEA + 16); for (let x = 0; x <= W; x += 12) g.lineTo(x, SEA + Math.sin(x / 34 + t * 2.2) * 2.5 + Math.sin(x / 13 - t * 3) * 1); g.lineTo(W, SEA + 16); g.fill(); g.globalAlpha = 1;
      g.strokeStyle = 'rgba(255,255,255,.6)'; g.lineWidth = 2; g.beginPath(); for (let x = 0; x <= W; x += 12) g.lineTo(x, SEA + Math.sin(x / 34 + t * 2.2) * 2.5 + Math.sin(x / 13 - t * 3) * 1); g.stroke();
      if (M.id === 'rain') { g.strokeStyle = 'rgba(255,255,255,.4)'; g.lineWidth = 1; for (let i = 0; i < 7; i++) { const p = (t * 1.3 + i * .37) % 1; g.globalAlpha = 1 - p; g.beginPath(); g.ellipse((i * 131 + Math.floor(t * 1.3 + i * .37) * 211) % W, SEA + 3, 3 + p * 12, 1 + p * 3, 0, 0, 7); g.stroke(); } g.globalAlpha = 1; }
      if (got) drawItem(got, 1);
      /* 물보라 · 날아가는 봉투 · 글자 */
      for (let i = fx.length - 1; i >= 0; i--) { const p = fx[i]; p.t += dt; if (p.t > .5) { fx.splice(i, 1); continue; } p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 520 * dt; g.globalAlpha = 1 - p.t / .5; g.fillStyle = '#eaf6ff'; g.fillRect(p.x - 2, p.y - 2, 4, 4); g.globalAlpha = 1; }
      for (let i = fly.length - 1; i >= 0; i--) { const p = fly[i]; p.t += dt; const u = Math.min(1, p.t / .55), e = u * u * (3 - 2 * u), x = p.x + (760 - p.x) * e, y = p.y + (28 - p.y) * e - Math.sin(u * Math.PI) * 50, k = SPR[0], s = 1 - e * .55; if (u >= 1) { fly.splice(i, 1); continue; } g.drawImage(k, x - k.width / 4 * s, y - k.height / 4 * s, k.width / 2 * s, k.height / 2 * s); }
      g.textAlign = 'center'; g.textBaseline = 'middle'; for (let i = pops.length - 1; i >= 0; i--) { const p = pops[i]; p.t += dt; const life = p.big ? 1.2 : .9; if (p.t > life) { pops.splice(i, 1); continue; } g.globalAlpha = p.big ? 1 : 1 - p.t / life; g.font = `900 ${p.big ? 34 : 18}px 'Galmuri11',sans-serif`; g.lineWidth = p.big ? 7 : 5; g.strokeStyle = '#0a1622'; const y = p.y - (p.big ? 0 : p.t * 40); g.strokeText(p.s, p.x, y); g.fillStyle = p.col; g.fillText(p.s, p.x, y); g.globalAlpha = 1; }
      if (PARTS && (st === 'bad' || st === 'won')) { g.font = "900 26px 'Galmuri11',sans-serif"; g.lineWidth = 5; g.strokeStyle = '#0a1622'; const s = st === 'bad' ? '!' : '♪'; g.strokeText(s, fx0 + 30, fy - 118); g.fillStyle = st === 'bad' ? '#ff6a55' : '#ffe08a'; g.fillText(s, fx0 + 30, fy - 118); }
      g.textAlign = 'left';
    });
  } });
