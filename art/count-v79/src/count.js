/* ==== 회의실 인원(count) v8.0 — 복도에서 본 유리벽 회의실 · 회의실 5 · 직원 9명(사용자 전신 그림) + 방문객 20명(코드로 그림), 신원 유지 ==== */
/* 사용자 요청(2026-12-16): 처음 5초 인원 공개 · 최대 20명 · 들어가고 나오기 동시 진행 · 직원 말고 여러 사람 · 더 어렵게 */
const CT_MAPS = [
  { id: 'main', name: '대회의실', sign: '대회의실 301', wall: '#d9d2c4', wall2: '#c4bcab', trim: '#8a6a4a', floor: ['#8d8478', '#857c70'], in: '#efe8da', door: '#a9794c', deco: 'plant' },
  { id: 'small', name: '소회의실 A', sign: '소회의실 A', wall: '#cfd8dc', wall2: '#b5c0c6', trim: '#56707c', floor: ['#6f7a80', '#687378'], in: '#e6eef2', door: '#6d8794', deco: 'water' },
  { id: 'video', name: '화상회의실', sign: '화상회의실', wall: '#3d4456', wall2: '#333949', trim: '#7a86a8', floor: ['#4b5060', '#454a59'], in: '#56607a', door: '#59627c', deco: 'screen' },
  { id: 'exec', name: '임원 회의실', sign: '임원 회의실', wall: '#5a4034', wall2: '#4b342a', trim: '#c9a45a', floor: ['#7a2f38', '#722a33'], in: '#e9dcc6', door: '#6b4630', deco: 'frame' },
  { id: 'lounge', name: '아이디어 라운지', sign: '아이디어 라운지', wall: '#f0e3c8', wall2: '#dccca8', trim: '#e07a4a', floor: ['#b79a72', '#ae9169'], in: '#fff3d8', door: '#e0a04a', deco: 'board' }
];
const CT_BAG = { map: -1 };
/* 판 계획: 사람마다 신원을 붙임(나가는 사람은 이미 들어가 있는 사람만, 들어가는 · 지나가는 사람은 복도에 없는 사람만) */
const CT_PLAN = (relax, R) => { const ir = (a, b) => Math.floor(a + R() * (b - a + 1)), IN_T = 1.51, OUT_T = 1.65, PASS_T = 3.17, CAP = 20;
  const ids = ['02', '03', '04', '05', '06', '07', '08', '09', '10']; for (let i = 0; i < 20; i++) ids.push('g' + i); for (let i = ids.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [ids[i], ids[j]] = [ids[j], ids[i]]; }
  const start = relax ? ir(4, 8) : ir(6, 12), P = ids.map((id, i) => ({ id, in: i < start, arr: i < start ? -9 : 0, out: -9 })), ev = [], log = [], N = relax ? 6 : 8, n13 = () => R() < .25 ? 3 : ir(1, 2);
  const passAt = new Set(); if (!relax) while (passAt.size < 2) passAt.add(ir(1, N - 1));
  let cur = start, tt = 5.4;
  for (let i = 0; i < N; i++) { const arrived = () => P.filter(p => p.in && p.arr + .15 <= tt), free = () => P.filter(p => !p.in && p.out <= tt), take = a => a.splice(Math.floor(R() * a.length), 1)[0];
    let nIn = 0, nOut = 0; if (R() < (relax ? .15 : .3)) { nIn = ir(1, 2); nOut = ir(1, 2); } else if (R() < .5) nIn = n13(); else nOut = n13();
    nOut = Math.min(nOut, arrived().length); nIn = Math.min(nIn, free().length, CAP - (cur - nOut));
    if (!nIn && !nOut) { if (free().length && cur < CAP) nIn = 1; else if (arrived().length) nOut = 1; }
    { const pool = arrived(); for (let j = 0; j < nOut; j++) { const p = take(pool), t = tt + j * .4; p.in = false; p.out = t + OUT_T; ev.push({ t, d: -1, id: p.id }); } }
    { const pool = free(); for (let j = 0; j < nIn; j++) { const p = take(pool), t = tt + j * .4; p.in = true; p.arr = t + IN_T; ev.push({ t, d: 1, id: p.id }); } }
    cur += nIn - nOut; log.push({ t: tt, in: nIn, out: nOut, cur });
    if (passAt.has(i)) { const pool = free(); if (pool.length) { const p = take(pool), t = tt + .25 + R() * .3; p.out = t + PASS_T; ev.push({ t, d: 0, id: p.id }); } }
    tt += relax ? 1 + R() * .4 : .9 + R() * .4; }
  ev.sort((a, b) => a.t - b.t);
  return { start, first: ids.slice(0, start), ev, log, cur, endT: tt + 1.3, inside: P.filter(p => p.in).map(p => p.id), show: 5 }; };
/* 방문객 20명: 직원 그림과 같은 틀(윗몸 u · 다리 l · r, 발 기준 좌표)로 코드에서 그림 */
const CT_GCACHE = {};
const CT_GUEST = i => { if (CT_GCACHE[i]) return CT_GCACHE[i];
  const ROLE = [
    { top: '#3d6fb0', bot: '#2a3550', shoe: '#22252e', hat: 'cap', hatC: '#2d5a94', det: 'vest', acc: 'box' },
    { top: '#d9483b', bot: '#2b2b33', shoe: '#1c1c22', hat: 'helmet', hatC: '#f2f2f2', det: 'zip', acc: 'bag' },
    { top: '#2f3b5c', bot: '#2f3b5c', shoe: '#1c1c22', hat: null, det: 'tie', acc: 'case' },
    { top: '#f4f4f0', bot: '#30323c', shoe: '#1c1c22', hat: null, det: 'badge', acc: 'folder' },
    { top: '#5aa37a', bot: '#3f4a58', shoe: '#f0f0f0', hat: null, det: 'apron', acc: 'spray' },
    { top: '#34404e', bot: '#28303a', shoe: '#14161c', hat: 'cap', hatC: '#222b36', det: 'tie', acc: 'radio' },
    { top: '#f08a2e', bot: '#3a4250', shoe: '#2a2a30', hat: 'cap', hatC: '#e0761c', det: 'vest', acc: 'bottle' },
    { top: '#8a6fd0', bot: '#3b4a6b', shoe: '#f4f4f4', hat: null, det: 'zip', acc: 'cup' }][i % 8];
  const SKIN = ['#ffe0c8', '#f6cfae', '#eebf98', '#d9a57e'][(i * 3 + (i >> 3)) % 4], HAIR = ['#2b2320', '#5a3a26', '#8a5a34', '#c9a25a', '#3a3f5c', '#7a2f3a', '#9aa0ac'][(i * 5 + (i >> 3) * 2) % 7], STY = (i * 2 + (i >> 3) * 3) % 5, IRIS = ['#5a3a26', '#2f4f7a', '#3a6a4a', '#6a3a6a'][(i + (i >> 2)) % 4], OL = '#2a2026';
  const mkp = (x0, y0, w, hh, draw) => { const k = document.createElement('canvas'); k.width = w * 2; k.height = hh * 2; const q = k.getContext('2d'); q.scale(2, 2); q.translate(-x0, -y0); q.lineJoin = 'round'; q.lineCap = 'round'; draw(q); return { c: k, x: x0 * 2, y: y0 * 2 }; };
  const ol = (q, fill, path, lw) => { q.beginPath(); path(); q.fillStyle = fill; q.fill(); q.strokeStyle = OL; q.lineWidth = lw || 2.4; q.stroke(); };
  const leg = sx => q => { ol(q, ROLE.bot, () => q.roundRect(sx < 0 ? -14 : 3, -34, 11, 28, 3)); ol(q, ROLE.shoe, () => q.roundRect(sx < 0 ? -16 : 2, -9, 14, 8, 4)); };
  const body = q => {
    if (STY === 2) ol(q, HAIR, () => q.roundRect(-34, -128, 68, 66, 22)); if (STY === 1) ol(q, HAIR, () => q.ellipse(0, -100, 35, 33, 0, 0, 7)); if (STY === 3 && !ROLE.hat) ol(q, HAIR, () => q.arc(0, -139, 10, 0, 7));
    if (ROLE.acc === 'bag') { ol(q, '#2b2b33', () => q.roundRect(14, -78, 30, 40, 5)); q.fillStyle = '#d9483b'; q.fillRect(22, -66, 14, 8); }
    for (const sx of [-1, 1]) { ol(q, ROLE.top, () => q.roundRect(sx < 0 ? -28 : 18, -75, 10, 34, 5)); ol(q, SKIN, () => q.arc(sx * 23, -40, 5, 0, 7)); }
    ol(q, ROLE.top, () => q.roundRect(-19, -79, 38, 48, 9)); q.fillStyle = ROLE.bot; q.fillRect(-17.5, -39, 35, 7);
    if (ROLE.det === 'tie') { q.fillStyle = '#f4f4f0'; q.beginPath(); q.moveTo(-8, -78); q.lineTo(8, -78); q.lineTo(0, -62); q.fill(); q.fillStyle = '#c0392b'; q.beginPath(); q.moveTo(-3, -75); q.lineTo(3, -75); q.lineTo(2, -52); q.lineTo(0, -48); q.lineTo(-2, -52); q.fill(); }
    else if (ROLE.det === 'vest') { q.fillStyle = 'rgba(255,255,255,.85)'; q.fillRect(-18, -58, 36, 5); q.fillStyle = 'rgba(0,0,0,.18)'; q.fillRect(-1, -78, 2, 40); }
    else if (ROLE.det === 'zip') { q.fillStyle = 'rgba(0,0,0,.25)'; q.fillRect(-1, -78, 2, 40); q.fillStyle = 'rgba(255,255,255,.3)'; q.fillRect(-14, -52, 10, 8); }
    else if (ROLE.det === 'apron') { ol(q, '#eef5ea', () => q.roundRect(-13, -68, 26, 34, 4), 1.6); q.fillStyle = '#5aa37a'; q.fillRect(-6, -52, 12, 8); }
    else if (ROLE.det === 'badge') { q.strokeStyle = '#3b6fb6'; q.lineWidth = 1.6; q.beginPath(); q.moveTo(-7, -78); q.lineTo(6, -60); q.moveTo(7, -78); q.lineTo(6, -60); q.stroke(); ol(q, '#ffffff', () => q.roundRect(1, -62, 11, 13, 2), 1.4); q.fillStyle = '#3b6fb6'; q.fillRect(3, -59, 7, 3); }
    q.fillStyle = SKIN; q.fillRect(-5, -86, 10, 9);
    ol(q, SKIN, () => q.ellipse(0, -108, 30, 28, 0, 0, 7));
    /* 얼굴 */
    for (const sx of [-1, 1]) { q.fillStyle = OL; q.beginPath(); q.ellipse(sx * 12, -104, 5.2, 7, 0, 0, 7); q.fill(); q.fillStyle = IRIS; q.beginPath(); q.ellipse(sx * 12, -103, 3.6, 5, 0, 0, 7); q.fill(); q.fillStyle = '#fff'; q.beginPath(); q.arc(sx * 12 - 1.6, -106.5, 1.9, 0, 7); q.fill(); q.fillStyle = 'rgba(255,120,120,.38)'; q.beginPath(); q.ellipse(sx * 20, -94, 5, 3, 0, 0, 7); q.fill(); }
    q.strokeStyle = OL; q.lineWidth = 1.8; q.beginPath(); q.arc(0, -95, 4, .2 * Math.PI, .8 * Math.PI); q.stroke();
    /* 앞머리 */
    ol(q, HAIR, () => { q.moveTo(-31, -106); q.ellipse(0, -110, 31, 29, 0, Math.PI, 0); q.lineTo(31, -106); q.lineTo(24, -116); q.lineTo(15, -111); q.lineTo(6, -118); q.lineTo(-4, -112); q.lineTo(-14, -118); q.lineTo(-23, -112); q.closePath(); });
    if (STY === 4 && !ROLE.hat) ol(q, HAIR, () => { q.moveTo(-18, -134); q.lineTo(-10, -146); q.lineTo(-3, -136); q.lineTo(4, -148); q.lineTo(10, -136); q.lineTo(18, -144); q.lineTo(20, -130); q.closePath(); });
    if (ROLE.hat === 'cap') { ol(q, ROLE.hatC, () => { q.moveTo(-31, -116); q.ellipse(0, -118, 31, 22, 0, Math.PI, 0); q.closePath(); }); ol(q, ROLE.hatC, () => q.roundRect(-22, -119, 44, 8, 4)); q.fillStyle = 'rgba(255,255,255,.85)'; q.fillRect(-5, -132, 10, 7); }
    if (ROLE.hat === 'helmet') { ol(q, ROLE.hatC, () => { q.moveTo(-34, -106); q.ellipse(0, -112, 34, 31, 0, Math.PI, 0); q.closePath(); }); q.fillStyle = '#d9483b'; q.fillRect(-3, -143, 6, 30); q.strokeStyle = OL; q.lineWidth = 1.6; q.beginPath(); q.moveTo(-28, -104); q.lineTo(-8, -84); q.moveTo(28, -104); q.lineTo(8, -84); q.stroke(); }
    /* 든 물건 */
    if (ROLE.acc === 'box') { ol(q, '#c9955a', () => q.roundRect(-18, -64, 36, 27, 3)); q.fillStyle = '#ead9a6'; q.fillRect(-3, -64, 6, 27); for (const sx of [-1, 1]) ol(q, SKIN, () => q.arc(sx * 19, -50, 5, 0, 7)); }
    else if (ROLE.acc === 'case') { q.strokeStyle = OL; q.lineWidth = 2.4; q.beginPath(); q.arc(29, -40, 6, Math.PI, 0); q.stroke(); ol(q, '#6a4226', () => q.roundRect(16, -40, 26, 18, 3)); q.fillStyle = '#e0c46a'; q.fillRect(27, -34, 4, 4); }
    else if (ROLE.acc === 'folder') { ol(q, '#f0c94a', () => q.roundRect(-16, -66, 24, 28, 2)); q.fillStyle = '#fffdf2'; q.fillRect(-12, -62, 16, 3); ol(q, SKIN, () => q.arc(-18, -50, 5, 0, 7)); }
    else if (ROLE.acc === 'spray') { ol(q, '#5ac8e0', () => q.roundRect(20, -56, 9, 18, 3)); ol(q, '#f4f4f4', () => q.roundRect(18, -63, 12, 7, 2)); }
    else if (ROLE.acc === 'radio') { ol(q, '#16181e', () => q.roundRect(-15, -72, 8, 13, 2), 1.6); q.strokeStyle = OL; q.lineWidth = 1.6; q.beginPath(); q.moveTo(-9, -72); q.lineTo(-9, -80); q.stroke(); q.fillStyle = '#e0c46a'; q.fillRect(8, -70, 7, 5); }
    else if (ROLE.acc === 'bottle') { ol(q, '#8fd0f0', () => q.roundRect(17, -70, 24, 36, 7)); ol(q, '#3b6fb6', () => q.roundRect(24, -76, 10, 7, 2)); q.fillStyle = 'rgba(255,255,255,.5)'; q.fillRect(21, -64, 4, 22); }
    else if (ROLE.acc === 'cup') { ol(q, '#ffffff', () => { q.moveTo(18, -54); q.lineTo(30, -54); q.lineTo(28, -38); q.lineTo(20, -38); q.closePath(); }); q.fillStyle = '#8a5a34'; q.fillRect(19.5, -49, 9, 6); }
  };
  return CT_GCACHE[i] = { u: mkp(-58, -154, 116, 156, body), l: mkp(-18, -36, 18, 38, leg(-1)), r: mkp(0, -36, 18, 38, leg(1)) }; };
add({ id: 'count', name: '회의실 인원', cmd: '회의실에 몇 명이 남았는지 세어라', hint: '처음 5초 인원을 세고 드나드는 사람을 끝까지 보세요 · 지나가는 사람은 제외', boss: '회의실에 지금 몇 명 있나? 도시락 시켜야 해서.', time: 26, need: 19.5, lv: 2, icon: '🧮',
  setup(root, c) {
    const TST = window.__countTest || null, W = 852, H = 548, GY = 432, FY = 506, DX = 426, SPD = 296;
    let seed = TST && TST.seed ? TST.seed : 0; const R = seed ? () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; } : Math.random;
    let mi = TST && TST.map != null ? Math.max(0, CT_MAPS.findIndex((m, i) => m.id === TST.map || i === TST.map)) : Math.floor(Math.random() * 5); if (!(TST && TST.map != null) && mi === CT_BAG.map) mi = (mi + 1 + Math.floor(Math.random() * 4)) % 5; CT_BAG.map = mi;
    const M = CT_MAPS[mi], PL = CT_PLAN(c.relax, R), ev = PL.ev.slice(), cur = PL.cur, start = PL.start;
    const PARTS = {}; for (const id of ['02', '03', '04', '05', '06', '07', '08', '09', '10']) staffParts(id, 300, p => { PARTS[id] = p; }); for (let i = 0; i < 20; i++) PARTS['g' + i] = CT_GUEST(i);
    if (!document.getElementById('ct-css')) document.head.append(h('style', { id: 'ct-css' }, `
.ct{position:absolute;inset:0;overflow:hidden;background:#1a1d2a;font-family:'Galmuri11','Galmuri Display',sans-serif;user-select:none;-webkit-user-select:none;touch-action:none;color:#fff}
.ct-cv{position:absolute;left:0;top:0;width:100%;height:100%;display:block}
.ct-tag{position:absolute;left:14px;top:12px;padding:5px 10px;border-radius:8px;background:rgba(14,16,30,.76);box-shadow:0 0 0 2px rgba(255,255,255,.16) inset;font-size:12px;line-height:1.3;pointer-events:none}
.ct-tag b{display:block;font-size:15px;color:#ffd36b}
.ct-hud{position:absolute;right:14px;top:12px;padding:7px 14px;border-radius:8px;background:rgba(14,16,30,.76);box-shadow:0 0 0 2px rgba(255,255,255,.16) inset;font-size:14px;pointer-events:none}
.ct-hud b{font-size:20px;color:#ffe08a;margin:0 2px}
.ct-msg{position:absolute;left:0;right:0;top:66px;text-align:center;font-size:17px;font-weight:700;color:#fff;text-shadow:0 2px 0 rgba(0,0,0,.55);pointer-events:none;transition:opacity .2s}
.ct-ask{position:absolute;left:0;right:0;bottom:16px;display:flex;justify-content:center;gap:14px;opacity:0;pointer-events:none;transform:translateY(12px);transition:opacity .18s,transform .18s}
.ct-ask.on{opacity:1;pointer-events:auto;transform:none}
.ct-ask button{min-width:116px;padding:12px 10px 10px;border:0;border-radius:12px;background:#fffaf0;color:#2a1d14;font:inherit;font-size:24px;font-weight:900;cursor:pointer;box-shadow:0 5px 0 #b9a67e,0 0 0 2px rgba(0,0,0,.25);position:relative}
.ct-ask button small{position:absolute;left:8px;top:5px;font-size:11px;color:#9a8a6a;font-weight:700}
.ct-ask button:hover{background:#ffe9a8}
.ct-ask button:active{transform:translateY(3px);box-shadow:0 2px 0 #b9a67e}
.ct-ask button.ok{background:#8fe0a0}
.ct-ask button.no{background:#f2a39a}
.ct-pop.bad{color:#ff8a7a}
.ct-pop{position:absolute;left:0;right:0;top:58px;text-align:center;font-size:30px;font-weight:900;color:#ffd36b;text-shadow:0 3px 0 #1b1530,0 0 14px rgba(0,0,0,.7);opacity:0;transition:opacity .2s;pointer-events:none}
.ct-pop.on{opacity:1}
`));
    root.classList.add('ct');
    const cv = h('canvas', { class: 'ct-cv', width: W * 2, height: H * 2 }), g = cv.getContext('2d');
    const hudEl = h('div', { class: 'ct-hud' }, '처음 ', h('b', null, String(start)), '명'), msgEl = h('div', { class: 'ct-msg' }, '회의실 안 인원을 세어 두세요 · 5초'), askEl = h('div', { class: 'ct-ask' }), popEl = h('div', { class: 'ct-pop' });
    root.append(cv, h('div', { class: 'ct-tag' }, h('b', null, M.name), '지력상사 3층 복도'), hudEl, msgEl, askEl, popEl);
    const mk = (w, hh) => { const k = document.createElement('canvas'); k.width = w * 2; k.height = hh * 2; const q = k.getContext('2d'); q.scale(2, 2); return [k, q]; };
    let ds = 11 + mi * 97; const rr = () => { ds = (ds * 16807) % 2147483647; return (ds - 1) / 2147483646; };

    /* ---------- 배경: 방 안(유리 너머) · 복도 벽 ---------- */
    const GL = [[96, 132, 252, 250], [504, 132, 252, 250]], DW = 92, DL = DX - DW / 2, DT = 150;
    const [inC, iq] = mk(W, H); { iq.fillStyle = M.in; iq.fillRect(60, 100, 732, GY - 100); iq.fillStyle = 'rgba(0,0,0,.1)'; iq.fillRect(60, 100, 732, 14);
      iq.fillStyle = '#f8f8f4'; iq.fillRect(130, 160, 170, 86); iq.strokeStyle = '#9aa0aa'; iq.lineWidth = 3; iq.strokeRect(130, 160, 170, 86); iq.strokeStyle = '#d0503a'; iq.lineWidth = 2; iq.beginPath(); iq.moveTo(146, 226); iq.lineTo(180, 200); iq.lineTo(214, 212); iq.lineTo(262, 178); iq.stroke(); iq.fillStyle = '#3b6fb6'; for (let k = 0; k < 4; k++) iq.fillRect(146 + k * 34, 172, 22, 3);
      iq.fillStyle = '#16181e'; iq.fillRect(560, 154, 170, 96); iq.fillStyle = M.deco === 'screen' ? '#3b7de0' : '#2a3350'; iq.fillRect(566, 160, 158, 84); iq.fillStyle = 'rgba(255,255,255,.75)'; iq.font = "700 12px sans-serif"; iq.fillText('지력상사 주간 회의', 588, 206);
      iq.fillStyle = 'rgba(0,0,0,.18)'; iq.fillRect(60, 396, 732, 40); iq.fillStyle = '#7a5a3c'; iq.beginPath(); iq.roundRect(110, 372, 632, 30, 10); iq.fill(); iq.fillStyle = 'rgba(255,255,255,.18)'; iq.fillRect(120, 375, 612, 4); }
    const [wallC, wq] = mk(W, H); { wq.fillStyle = M.wall; wq.fillRect(0, 0, W, GY); wq.fillStyle = 'rgba(0,0,0,.14)'; wq.fillRect(0, 0, W, 18);
      for (let x = 0; x < W; x += 142) { wq.fillStyle = 'rgba(255,255,255,.05)'; wq.fillRect(x, 18, 2, GY - 18); }
      /* 천장 조명 */
      for (const x of [140, 426, 712]) { wq.fillStyle = '#fff8e0'; wq.fillRect(x - 46, 18, 92, 6); const gr = wq.createLinearGradient(0, 24, 0, 150); gr.addColorStop(0, 'rgba(255,244,210,.22)'); gr.addColorStop(1, 'rgba(255,244,210,0)'); wq.fillStyle = gr; wq.beginPath(); wq.moveTo(x - 46, 24); wq.lineTo(x + 46, 24); wq.lineTo(x + 120, 150); wq.lineTo(x - 120, 150); wq.fill(); }
      /* 유리 · 문 자리 뚫기 */
      wq.globalCompositeOperation = 'destination-out'; wq.fillStyle = '#000'; for (const [x, y, w, hh] of GL) wq.fillRect(x, y, w, hh); wq.fillRect(DL, DT, DW, GY - DT); wq.globalCompositeOperation = 'source-over';
      wq.fillStyle = M.wall2; wq.fillRect(0, GY - 14, DL, 14); wq.fillRect(DL + DW, GY - 14, W - DL - DW, 14);
      for (const [x, y, w, hh] of GL) { wq.strokeStyle = M.trim; wq.lineWidth = 6; wq.strokeRect(x - 3, y - 3, w + 6, hh + 6); wq.fillStyle = M.trim; wq.fillRect(x + w / 2 - 2, y, 4, hh); }
      wq.strokeStyle = M.trim; wq.lineWidth = 6; wq.strokeRect(DL - 3, DT - 3, DW + 6, GY - DT + 6);
      /* 명판 */
      wq.fillStyle = '#20232e'; wq.beginPath(); wq.roundRect(DX - 70, 104, 140, 30, 6); wq.fill(); wq.fillStyle = '#ffe08a'; wq.font = "700 15px 'Galmuri11',sans-serif"; wq.textAlign = 'center'; wq.textBaseline = 'middle'; wq.fillText(M.sign, DX, 120); wq.textAlign = 'left';
      /* 복도 소품(유리 밖 좌우) */
      const deco = (x, kind) => { if (kind === 'plant') { wq.fillStyle = '#b8734a'; wq.fillRect(x - 14, GY - 34, 28, 34); wq.fillStyle = '#3f8a4c'; for (let k = 0; k < 7; k++) { wq.beginPath(); wq.ellipse(x + (k - 3) * 7, GY - 60 - (k % 3) * 14, 9, 22, (k - 3) * .25, 0, 7); wq.fill(); } }
        else if (kind === 'water') { wq.fillStyle = '#e8eef2'; wq.fillRect(x - 16, GY - 70, 32, 70); wq.fillStyle = '#8fc8f0'; wq.beginPath(); wq.roundRect(x - 13, GY - 112, 26, 44, 6); wq.fill(); wq.fillStyle = '#d0503a'; wq.fillRect(x - 9, GY - 52, 6, 5); wq.fillStyle = '#3b6fb6'; wq.fillRect(x + 3, GY - 52, 6, 5); }
        else if (kind === 'frame') { wq.fillStyle = M.trim; wq.fillRect(x - 24, 190, 48, 62); wq.fillStyle = '#2c3a52'; wq.fillRect(x - 19, 195, 38, 52); wq.fillStyle = '#e9dcc6'; wq.beginPath(); wq.arc(x, 214, 8, 0, 7); wq.fill(); wq.fillRect(x - 10, 224, 20, 20); }
        else if (kind === 'board') { wq.fillStyle = '#c9a070'; wq.fillRect(x - 28, 180, 56, 76); const cs = ['#ffe08a', '#ff9ab0', '#9ad8ff', '#b0f0a0']; for (let k = 0; k < 6; k++) { wq.fillStyle = cs[k % 4]; wq.fillRect(x - 23 + (k % 2) * 25, 186 + Math.floor(k / 2) * 23, 20, 18); } }
        else { wq.fillStyle = '#16181e'; wq.fillRect(x - 26, 196, 52, 36); wq.fillStyle = '#3bd0a0'; wq.fillRect(x - 22, 200, 44, 28); wq.fillStyle = '#0c2a22'; wq.font = "700 9px sans-serif"; wq.fillText('회의 중', x - 16, 216); } };
      deco(46, M.deco); deco(806, M.deco === 'plant' ? 'frame' : 'plant'); }
    const [floorC, fq] = mk(W, H - GY); { for (let r = 0; r < 4; r++) for (let k = 0; k < 14; k++) { fq.fillStyle = M.floor[(r + k) % 2]; fq.fillRect(k * 64 - r * 10, r * 29, 64, 29); } const gr = fq.createLinearGradient(0, 0, 0, 30); gr.addColorStop(0, 'rgba(0,0,0,.3)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); fq.fillStyle = gr; fq.fillRect(0, 0, W, 30); }

    /* ---------- 상태 ---------- */
    let t = 0, asked = false, picked = false, won = 0, rev = 0, winT = 0, blind = 0, doorA = 0; const walkers = [];
    /* 유리 너머 자리 20곳(유리창마다 앞줄 5 · 뒷줄 5), 판마다 섞음 */
    const SLOT = []; for (const [gx] of GL) for (let k = 0; k < 5; k++) { SLOT.push({ x: gx + 30 + k * 44, row: 1 }); SLOT.push({ x: gx + 52 + k * 44, row: 0 }); } for (let i = SLOT.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [SLOT[i], SLOT[j]] = [SLOT[j], SLOT[i]]; }
    const seat = {}; PL.first.forEach((id, k) => { seat[id] = SLOT[k]; });
    const seatEnd = {}; { const used = new Set(), rest = []; for (const id of PL.inside) { if (seat[id]) { seatEnd[id] = seat[id]; used.add(seat[id]); } else rest.push(id); } const freeS = SLOT.filter(s2 => !used.has(s2)); rest.forEach((id, k) => { seatEnd[id] = freeS[k]; }); }
    const answer = v => { if (!asked || picked || c.over) return; picked = true;
      rev = 1; winT = 0; msgEl.style.opacity = '0'; c.pause(true); for (const b of askEl.children) { if (+b.dataset.v === cur) b.classList.add('ok'); else if (+b.dataset.v === v) b.classList.add('no'); }
      if (v === cur) { won = 1; for (const b of askEl.children) if (+b.dataset.v === v) b.classList.add('ok'); sfx.ok(); popEl.textContent = `정답! ${cur}명`; popEl.classList.add('on'); msgEl.style.opacity = '0'; c.after(1700, () => c.win()); }
      else { /* 오답도 블라인드를 열어 실제 인원을 보여 준 뒤 실패 */ sfx.tap(); popEl.textContent = `오답! 정답은 ${cur}명`; popEl.classList.add('on', 'bad'); c.after(1900, () => c.fail(`회의실에는 ${cur}명이 남아 있었습니다.\n도시락이 ${Math.abs(v - cur)}개 틀렸습니다.`)); } };
    c.on(window, 'keydown', e => { const m = /^(?:Digit|Numpad)([1-4])$/.exec(e.code); if (m && asked && !e.repeat) { const b = askEl.children[+m[1] - 1]; if (b) { e.preventDefault(); answer(+b.dataset.v); } } });
    window.__toegun.count = { st: () => ({ t: +t.toFixed(2), cur, start, asked, picked, map: M.id, endT: PL.endT, walkers: walkers.length, pass: walkers.filter(w => !w.d).length, blind: +blind.toFixed(2), opts: [...askEl.children].map(b => +b.dataset.v), plan: PL }), answer };
    c.cleanup(() => { window.__countLast = { cur, start, asked, picked, won, map: M.id }; delete window.__toegun.count; });

    /* ---------- 화면 ---------- */
    const person = (id, fx, fy, lu, ru, bob, alpha) => { const p = PARTS[id]; if (!p) return; g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = alpha; g.fillStyle = 'rgba(0,0,0,.3)'; g.beginPath(); g.ellipse(fx * 2, fy * 2 + 2, 42, 8, 0, 0, 7); g.fill();
      for (const [k, dy] of [['l', lu], ['r', ru], ['u', bob]]) { const q = p[k]; g.drawImage(q.c, Math.round(fx * 2 + q.x), Math.round(fy * 2 + q.y + dy * 2)); } g.globalAlpha = 1; g.setTransform(2, 0, 0, 2, 0, 0); };
    const inside = (id, s2) => { const p = PARTS[id]; if (!p || !s2) return; const k = s2.row ? .96 : .9, fy = s2.row ? GY + 2 : GY - 54; for (const n of ['l', 'r', 'u']) { const q = p[n]; g.drawImage(q.c, s2.x + q.x / 2 * k, fy + q.y / 2 * k, q.c.width / 2 * k, q.c.height / 2 * k); } };
    const crowd = map => { const a = Object.keys(map).map(id => [id, map[id]]).filter(e => e[1]); a.sort((p, q) => p[1].row - q[1].row || p[1].x - q[1].x); for (const [id, s2] of a) inside(id, s2); };
    c.frame(dt => {
      t += dt; if (rev) winT += dt;
      blind = rev ? Math.max(0, 1 - winT / .45) : Math.min(1, Math.max(0, (t - (PL.show - .45)) / .45));
      if (t < PL.show) { const left = '회의실 안 인원을 세어 두세요 · ' + Math.max(1, Math.ceil(PL.show - t)) + '초'; if (msgEl.textContent !== left) msgEl.textContent = left; } else if (!asked && msgEl.textContent !== '몇 명이 드나드는지 세어 보세요') { msgEl.textContent = '몇 명이 드나드는지 세어 보세요'; hudEl.textContent = '인원 변동 중'; }
      while (ev.length && ev[0].t <= t) { const e = ev.shift(); walkers.push({ x: e.d < 0 ? DX : -22, d: e.d, id: e.id, tx: e.d > 0 ? DX : 914, ph: Math.random() * 2 }); if (e.d) tone(e.d > 0 ? 520 : 360, .04, 'square', .03); }
      g.setTransform(2, 0, 0, 2, 0, 0); g.drawImage(inC, 0, 0, W, H);
      /* 유리 너머 사람(처음 인원 · 정답 뒤 실제 인원) */
      if (blind < 1) crowd(rev ? seatEnd : seat);
      g.fillStyle = 'rgba(190,225,255,.16)'; for (const [x, y, w, hh] of GL) { g.fillRect(x, y, w, hh); }
      g.fillStyle = 'rgba(255,255,255,.12)'; for (const [x, y, w, hh] of GL) { g.beginPath(); g.moveTo(x + 20, y); g.lineTo(x + 70, y); g.lineTo(x + 30, y + hh); g.lineTo(x, y + hh); g.lineTo(x, y + 40); g.fill(); }
      /* 블라인드 */
      if (blind > 0) for (const [x, y, w, hh] of GL) { const bh = Math.round(hh * blind); g.fillStyle = '#e9e4d8'; g.fillRect(x, y, w, bh); g.fillStyle = 'rgba(0,0,0,.13)'; for (let yy = y + 8; yy < y + bh; yy += 10) g.fillRect(x, yy, w, 2); g.fillStyle = '#b8b0a0'; g.fillRect(x, y + bh - 4, w, 4); g.fillStyle = '#d6d0c2'; g.fillRect(x, y, w, 5); }
      g.drawImage(wallC, 0, 0, W, H);
      /* 문 */
      let near = 0; for (const w of walkers) { if (!w.d) continue; const dd = Math.abs(w.x - DX); if (dd < 110) near = Math.max(near, 1 - Math.max(0, dd - 50) / 60); }
      doorA += ((near > 0 || won && winT < .9 ? 1 : 0) - doorA) * Math.min(1, dt * 12);
      const dw = Math.round(DW * (1 - doorA * .86)); g.fillStyle = '#1c1d26'; g.fillRect(DL, DT, DW, GY - DT); g.fillStyle = M.in; g.globalAlpha = .55 * doorA; g.fillRect(DL, DT, DW, GY - DT); g.globalAlpha = 1;
      g.fillStyle = M.door; g.fillRect(DL, DT, dw, GY - DT); g.fillStyle = 'rgba(255,255,255,.14)'; g.fillRect(DL + 3, DT + 3, Math.max(0, dw - 6), 4); if (dw > 40) { g.fillStyle = 'rgba(190,225,255,.5)'; g.fillRect(DL + dw * .3, DT + 26, dw * .4, 70); g.fillStyle = '#e0c46a'; g.fillRect(DL + dw - 16, DT + 150, 10, 4); } else { g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(DL + dw - 3, DT, 3, GY - DT); }
      g.drawImage(floorC, 0, GY, W, H - GY);
      /* 드나드는 사람(왼쪽 → 문, 문 → 오른쪽: 늘 오른쪽으로만 걸음) */
      walkers.sort((a, b) => (a.d ? 0 : 1) - (b.d ? 0 : 1) || a.x - b.x);
      for (let i = walkers.length - 1; i >= 0; i--) { const w = walkers[i]; w.x += SPD * dt; if (w.x >= w.tx) { walkers.splice(i, 1); continue; } }
      for (const w of walkers) { const dd = Math.abs(w.x - DX), fade = !w.d ? 1 : dd < 34 ? Math.max(0, dd / 34) : 1, ph = Math.floor(t * 8 + w.ph) % 2, depth = !w.d ? -20 : dd < 60 ? (1 - dd / 60) * 22 : 0;
        person(w.id, Math.round(w.x), Math.round(FY - depth), ph ? -4 : 1, ph ? 1 : -4, -1, fade); }
      /* 질문 */
      if (!asked && t > PL.endT && !walkers.length) { asked = true; c.pause(false); msgEl.textContent = '지금 회의실에 몇 명?'; hudEl.textContent = '지금 몇 명?';
        const o = new Set([cur]); while (o.size < 4) o.add(clamp(cur + irand(-3, 3), 0, 20));
        [...o].sort((a, b) => a - b).forEach((v, i) => { const b = h('button', { type: 'button', 'data-v': String(v), onclick: () => answer(v) }, h('small', null, String(i + 1)), v + '명'); askEl.append(b); }); askEl.classList.add('on'); tone(660, .08, 'square', .03); tone(880, .1, 'square', .03, .09); }
    });
  } });
