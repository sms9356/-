/* ==== 한붓 결재선(stroke) v8.5 리마스터 — 벽에 붙은 사무실 배치도 · 책상마다 명패 · 빨간 마커 결재선 · 지난 책상에 '결' 도장 · 직원 9명(사용자 전신 그림) ==== */
/* 규칙은 그대로: 5×4칸(완화 4×3), 정해진 출발 칸에서 모든 칸을 한 번씩만 지나기, 지나온 칸은 다시 못 감, 바로 전 칸으로 가면 한 칸 되돌리기, R 처음부터, 26초 */
const RTE_MAPS = [
  { id: 'sales', name: '3층 영업팀', wall: ['#d6d0c4', '#bfb8aa'], floor: '#8a7a62', plan: '#dfe6ec', tile: '#c6d0da', desk: ['#e2c394', '#c79e66'], chair: '#3a4a6a', acc: '#2f6fb0' },
  { id: 'plan', name: '4층 기획팀', wall: ['#e0d6c6', '#c9bda8'], floor: '#6e5a48', plan: '#efe7d6', tile: '#ddd2bc', desk: ['#f4f1ea', '#d6d0c4'], chair: '#6a5a4a', acc: '#d08a2a' },
  { id: 'design', name: '5층 디자인팀', wall: ['#cfe0dc', '#b4c8c2'], floor: '#5e6a66', plan: '#e2eee8', tile: '#cadcd2', desk: ['#ecd6ac', '#cfb07a'], chair: '#c85a5a', acc: '#2f9a84' },
  { id: 'acct', name: '6층 회계팀', wall: ['#d0d4c8', '#b6bba8'], floor: '#5a5a4c', plan: '#e6e8dc', tile: '#d2d6c4', desk: ['#c89a68', '#a87a4a'], chair: '#4a5a3a', acc: '#6a8a2a' },
  { id: 'exec', name: '12층 임원층', wall: ['#5a3e36', '#46302a'], floor: '#2e2420', plan: '#eadfd2', tile: '#d8c8b6', desk: ['#8a5a36', '#6a4226'], chair: '#2a2a2a', acc: '#a8323a' }
];
const RTE_BAG = { map: -1, staff: -1 };
add({ id: 'stroke', name: '한붓 결재선', cmd: '모든 칸을 한 번씩만 지나 결재선을 이어라', hint: '방향키 · 옆 칸 클릭 · 끌기 · 지나온 칸은 다시 못 갑니다 · 바로 전 칸으로 가면 한 칸 되돌리기 · R 처음부터', boss: '결재란을 전부 거쳐 와야 퇴근이지.', time: 26, lv: 3, icon: '〰️',
  setup(root, c) {
    const TST = window.__strokeTest || null, W = 852, H = 548, GW = c.relax ? 4 : 5, GH = c.relax ? 3 : 4, N = GW * GH, CS = 104, ox = 552 - GW * CS / 2, oy = 300 - GH * CS / 2;
    const STAFF = ['02', '03', '04', '05', '06', '07', '08', '09', '10'];
    let si = TST && TST.staff != null ? Math.max(0, STAFF.indexOf(String(TST.staff))) : Math.floor(Math.random() * 9); if (!(TST && TST.staff != null) && si === RTE_BAG.staff) si = (si + 1 + Math.floor(Math.random() * 8)) % 9; RTE_BAG.staff = si;
    let mi = TST && TST.map != null ? Math.max(0, RTE_MAPS.findIndex((m, i) => m.id === TST.map || i === TST.map)) : Math.floor(Math.random() * 5); if (!(TST && TST.map != null) && mi === RTE_BAG.map) mi = (mi + 1 + Math.floor(Math.random() * 4)) % 5; RTE_BAG.map = mi;
    const sid = STAFF[si], M = RTE_MAPS[mi]; let PARTS = null; staffParts(sid, 400, p => { PARTS = p; });
    let sd = TST && TST.seed ? TST.seed : 0; const R = sd ? () => { sd = (sd * 16807) % 2147483647; return (sd - 1) / 2147483646; } : Math.random, ir = (a, b) => a + Math.floor(R() * (b - a + 1)); if (sd) for (let k = 0; k < 4; k++) R();
    const shuf = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
    if (!document.getElementById('rt-css')) document.head.append(h('style', { id: 'rt-css' }, `
.rt{position:absolute;inset:0;overflow:hidden;background:#2a2620;font-family:'Galmuri11','Galmuri Display',sans-serif;user-select:none;-webkit-user-select:none;touch-action:none;color:#fff}
.rt-cv{position:absolute;left:0;top:0;width:100%;height:100%;display:block;cursor:pointer}
.rt-tag{position:absolute;left:12px;top:10px;padding:5px 10px;border-radius:8px;background:rgba(16,14,12,.74);box-shadow:0 0 0 2px rgba(255,255,255,.14) inset;font-size:12px;line-height:1.3;pointer-events:none}
.rt-tag b{display:block;font-size:15px;color:#ffd36b}
.rt-hud{position:absolute;right:12px;top:10px;padding:7px 12px;border-radius:8px;background:rgba(16,14,12,.74);box-shadow:0 0 0 2px rgba(255,255,255,.14) inset;font-size:13px;pointer-events:none}
.rt-hud b{font-size:19px;color:#ffe08a;margin:0 2px}
`));
    root.classList.add('rt');
    const cv = h('canvas', { class: 'rt-cv', width: W * 2, height: H * 2 }), g = cv.getContext('2d');
    const nB = h('b', null, '1'), hud = h('div', { class: 'rt-hud' }, '지난 책상 ', nB, ` / ${N}`);
    root.append(cv, h('div', { class: 'rt-tag' }, h('b', null, M.name), '결재 회람 돌리고 퇴근'), hud);
    const mk = (w, hh) => { const k = document.createElement('canvas'); k.width = w * 2; k.height = hh * 2; const q = k.getContext('2d'); q.scale(2, 2); return [k, q]; };
    const F = (q, px, wt) => { q.font = `${wt || 700} ${px}px 'Galmuri11',sans-serif`; };
    const CX = i => ox + (i % GW) * CS + CS / 2, CY = i => oy + ((i / GW) | 0) * CS + CS / 2;
    const nb = i => { const x = i % GW, y = (i / GW) | 0, o = []; if (x > 0) o.push(i - 1); if (x < GW - 1) o.push(i + 1); if (y > 0) o.push(i - GW); if (y < GH - 1) o.push(i + GW); return o; };

    /* ---------- 판 만들기(원래 식: 무작위 출발 칸에서 한붓 경로가 있는 판) ---------- */
    let sol = null; const dfs = (p, seen) => { if (p.length === N) return p; for (const j of shuf(nb(p[p.length - 1]))) if (!seen.has(j)) { seen.add(j); p.push(j); const r = dfs(p, seen); if (r) return r; p.pop(); seen.delete(j); } return null; };
    for (let tries = 0; !sol && tries < 40; tries++) { const s = ir(0, N - 1); sol = dfs([s], new Set([s])); }
    const start = sol[0];

    /* ---------- 명패 · 책상 소품(판마다) ---------- */
    const SUR = ['김', '이', '박', '최', '정', '강', '조', '윤', '장', '임', '한', '오', '서', '신', '권', '황', '안', '송', '전', '홍'], RANK = ['팀장', '차장', '과장', '과장', '대리', '대리', '주임', '주임', '사원', '사원', '인턴'];
    const plates = Array.from({ length: N }, (_, i) => i === start ? '내 자리' : SUR[ir(0, SUR.length - 1)] + ' ' + RANK[ir(0, RANK.length - 1)]);
    const props = Array.from({ length: N }, () => ({ mug: R() < .7, mugL: R() < .5, paper: R() < .75, pa: (R() - .5) * .5, plant: R() < .25, dual: R() < .3, sa: (R() - .5) * .6 }));

    /* ---------- 배경(벽 · 배치도 · 안내판) ---------- */
    const [bgC, q] = mk(W, H); {
      const wg = q.createLinearGradient(0, 0, 0, 500); wg.addColorStop(0, M.wall[0]); wg.addColorStop(1, M.wall[1]); q.fillStyle = wg; q.fillRect(0, 0, W, 500); q.fillStyle = M.floor; q.fillRect(0, 500, W, H - 500); q.fillStyle = 'rgba(0,0,0,.25)'; q.fillRect(0, 496, W, 6);
      q.fillStyle = M.id === 'exec' ? 'rgba(255,255,255,.035)' : 'rgba(0,0,0,.035)'; for (let x = 0; x < W; x += 36) q.fillRect(x, 0, 2, 496);
      /* 배치도 판 */
      q.fillStyle = 'rgba(0,0,0,.3)'; q.fillRect(280, 76, 564, 452); q.fillStyle = M.id === 'exec' ? '#2a1c16' : '#4a3a2a'; q.fillRect(272, 68, 564, 452); q.fillStyle = 'rgba(255,255,255,.1)'; q.fillRect(272, 68, 564, 5);
      q.fillStyle = M.plan; q.fillRect(282, 80, 544, 430);
      q.fillStyle = 'rgba(0,0,0,.05)'; for (let y = 84; y < 506; y += 10) q.fillRect(286, y, 536, 1);
      /* 칸(바닥 타일) */
      for (let i = 0; i < N; i++) { const X = ox + (i % GW) * CS, Y = oy + ((i / GW) | 0) * CS; q.fillStyle = M.tile; q.fillRect(X + 2, Y + 2, CS - 4, CS - 4); q.fillStyle = 'rgba(255,255,255,.35)'; q.fillRect(X + 2, Y + 2, CS - 4, 2); q.strokeStyle = 'rgba(0,0,0,.12)'; q.lineWidth = 1; q.strokeRect(X + 2.5, Y + 2.5, CS - 5, CS - 5); }
      /* 책상(위에서 본 모습) */
      for (let i = 0; i < N; i++) { const X = ox + (i % GW) * CS, Y = oy + ((i / GW) | 0) * CS, P = props[i];
        q.save(); q.translate(X, Y);
        q.fillStyle = 'rgba(0,0,0,.16)'; q.beginPath(); q.arc(53, 74, 13, 0, 7); q.fill(); q.fillStyle = M.chair; q.beginPath(); q.arc(52, 72, 12, 0, 7); q.fill(); q.fillStyle = 'rgba(255,255,255,.18)'; q.beginPath(); q.arc(49, 69, 5, 0, 7); q.fill(); q.fillStyle = M.chair; q.beginPath(); q.roundRect(37, 82, 30, 7, 3.5); q.fill(); q.fillStyle = 'rgba(0,0,0,.25)'; q.fillRect(39, 86, 26, 2);
        q.fillStyle = 'rgba(0,0,0,.2)'; q.fillRect(15, 10, 78, 36); const dg = q.createLinearGradient(0, 6, 0, 42); dg.addColorStop(0, M.desk[0]); dg.addColorStop(1, M.desk[1]); q.fillStyle = dg; q.fillRect(12, 6, 80, 36); q.strokeStyle = 'rgba(0,0,0,.28)'; q.lineWidth = 1.2; q.strokeRect(12.5, 6.5, 79, 35);
        const mon = (x, w) => { q.fillStyle = '#2a2d34'; q.fillRect(x, 9, w, 7); q.fillStyle = '#4a7ab0'; q.fillRect(x + 2, 10, w - 4, 2); q.fillStyle = '#3a3d44'; q.fillRect(x + w / 2 - 3, 16, 6, 4); };
        if (P.dual) { mon(26, 24); mon(54, 24); } else mon(36, 32);
        q.fillStyle = '#e8eaee'; q.fillRect(38, 25, 30, 8); q.fillStyle = 'rgba(0,0,0,.15)'; for (let k = 0; k < 6; k++) q.fillRect(40 + k * 4.6, 27, 3, 1.4); q.fillStyle = '#d8dade'; q.beginPath(); q.ellipse(75, 29, 3.4, 4.6, 0, 0, 7); q.fill();
        if (P.paper) { q.save(); q.translate(P.mugL ? 82 : 22, 22); q.rotate(P.pa); q.fillStyle = 'rgba(0,0,0,.15)'; q.fillRect(-6, -7, 13, 16); q.fillStyle = '#fffdf6'; q.fillRect(-7, -8, 13, 16); q.fillStyle = 'rgba(0,0,0,.18)'; for (let k = 0; k < 4; k++) q.fillRect(-5, -5 + k * 3.4, 9, 1); q.restore(); }
        if (P.mug) { const mx = P.mugL ? 21 : 83; q.fillStyle = '#fff'; q.beginPath(); q.arc(mx, 34, 4.4, 0, 7); q.fill(); q.fillStyle = '#6a3e22'; q.beginPath(); q.arc(mx, 34, 2.8, 0, 7); q.fill(); q.strokeStyle = '#fff'; q.lineWidth = 1.6; q.beginPath(); q.arc(mx + 5.2, 34, 2, -1.2, 1.2); q.stroke(); }
        if (P.plant && !P.paper) { q.fillStyle = '#8a5a3a'; q.beginPath(); q.arc(P.mugL ? 84 : 20, 16, 5, 0, 7); q.fill(); q.fillStyle = '#4a8a3a'; for (let k = 0; k < 5; k++) { q.beginPath(); q.arc((P.mugL ? 84 : 20) + Math.cos(k * 1.26) * 4, 16 + Math.sin(k * 1.26) * 4, 3.4, 0, 7); q.fill(); } }
        /* 명패(칸 왼쪽 아래 — 결재선이 지나지 않는 자리) */
        const me = i === start; q.fillStyle = 'rgba(0,0,0,.25)'; q.fillRect(6, 83, 34, 13); q.fillStyle = me ? '#3D755D' : '#2a2a2a'; q.fillRect(5, 82, 34, 13); q.fillStyle = me ? '#ffffff' : '#f2e2b0'; F(q, 7.5, 700); q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText(plates[i], 22, 88.6);
        q.restore(); }
      /* 배치도 제목 명판 */
      q.fillStyle = 'rgba(0,0,0,.3)'; q.beginPath(); q.roundRect(468, 56, 172, 24, 5); q.fill(); q.fillStyle = '#d8b25a'; q.beginPath(); q.roundRect(466, 54, 172, 24, 5); q.fill(); q.fillStyle = 'rgba(255,255,255,.35)'; q.fillRect(470, 56, 164, 3); q.fillStyle = '#3a2a10'; F(q, 11); q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText(M.name + ' 배치도 · 결재 회람', 552, 67);
      /* 왼쪽 안내 클립보드 */
      q.fillStyle = 'rgba(0,0,0,.28)'; q.fillRect(38, 84, 196, 246); q.fillStyle = '#9a7048'; q.beginPath(); q.roundRect(32, 78, 196, 246, 8); q.fill(); q.fillStyle = '#fffdf6'; q.fillRect(44, 100, 172, 214); q.fillStyle = '#b8bcc4'; q.beginPath(); q.roundRect(98, 70, 64, 22, 5); q.fill(); q.fillStyle = '#80848c'; q.fillRect(108, 80, 44, 5);
      q.fillStyle = '#B8402F'; q.fillRect(44, 100, 172, 24); q.fillStyle = '#fff'; F(q, 12); q.fillText('결재 회람 안내', 130, 112);
      const row = (y, draw, s) => { draw(62, y); q.fillStyle = '#3a3a3a'; F(q, 10, 700); q.textAlign = 'left'; q.fillText(s, 82, y); q.textAlign = 'center'; };
      row(146, (x, y) => { q.fillStyle = '#3D755D'; q.beginPath(); q.arc(x, y, 7, 0, 7); q.fill(); }, '출발: 내 자리');
      row(176, (x, y) => { q.strokeStyle = '#c8402f'; q.lineWidth = 2.4; q.beginPath(); q.arc(x, y, 7, 0, 7); q.stroke(); q.fillStyle = '#c8402f'; F(q, 8, 900); q.fillText('결', x, y + .5); }, '지나간 책상');
      row(206, (x, y) => { q.strokeStyle = '#c8402f'; q.lineWidth = 5; q.lineCap = 'round'; q.beginPath(); q.moveTo(x - 9, y); q.lineTo(x + 9, y); q.stroke(); }, '모든 책상을 한 번씩');
      F(q, 9, 400); q.fillStyle = '#6a6458'; q.textAlign = 'left'; ['· 지나온 책상은 다시 못 감', '· 바로 전 책상 = 한 칸 되돌리기', '· R = 처음부터', '· 방향키 · 클릭 · 끌기'].forEach((s, k) => q.fillText(s, 56, 236 + k * 18)); q.textAlign = 'center'; }

    /* 도장 · 서류철 그림(미리) */
    const [stC, sq] = mk(34, 34); { sq.translate(17, 17); sq.strokeStyle = 'rgba(200,64,47,.92)'; sq.lineWidth = 2.6; sq.beginPath(); sq.arc(0, 0, 13, 0, 7); sq.stroke(); sq.lineWidth = 1; sq.beginPath(); sq.arc(0, 0, 10, 0, 7); sq.stroke(); sq.fillStyle = 'rgba(200,64,47,.95)'; F(sq, 12, 900); sq.textAlign = 'center'; sq.textBaseline = 'middle'; sq.fillText('결', 0, 1); }
    const [fdC, fq] = mk(40, 34); { fq.translate(4, 4); fq.fillStyle = 'rgba(0,0,0,.3)'; fq.fillRect(3, 6, 30, 22); fq.fillStyle = '#2f6fb0'; fq.beginPath(); fq.roundRect(0, 4, 30, 22, 3); fq.fill(); fq.fillRect(0, 1, 12, 5); fq.fillStyle = '#fffdf6'; fq.fillRect(4, 0, 22, 14); fq.fillStyle = 'rgba(0,0,0,.25)'; for (let k = 0; k < 3; k++) fq.fillRect(7, 3 + k * 3, 15, 1); fq.fillStyle = '#3d86cc'; fq.beginPath(); fq.roundRect(0, 9, 30, 17, 3); fq.fill(); fq.fillStyle = '#fff'; F(fq, 7.5, 900); fq.textAlign = 'center'; fq.textBaseline = 'middle'; fq.fillText('결재', 15, 18); }

    /* ---------- 진행 ---------- */
    let path = [start], st = 'play', t = 0, endT = 0, hov = -1, down = false, pop = null, hx = CX(start), hy = CY(start), stuck = 0, resets = 0;
    const show = () => { nB.textContent = String(path.length); }; show();
    const say = (s, col, x, y) => { pop = { s, col, x, y, t: 0 }; };
    const moves = () => nb(path[path.length - 1]).filter(j => !path.includes(j));
    const go = j => { if (st !== 'play' || c.over || j < 0 || j >= N) return false; const cur = path[path.length - 1]; if (!nb(cur).includes(j)) return false;
      if (path.length > 1 && path[path.length - 2] === j) { path.pop(); sfx.tap(); show(); stuck = 0; return true; }
      if (path.includes(j)) return false; path.push(j); tone(360 + path.length * 22, .03, 'square', .035); show();
      if (path.length === N) { st = 'won'; endT = 0; c.pause(true); sfx.ok(); say('결재 완료!', '#ffe08a', 552, 300); pop.big = 1; c.after(1000, () => c.win()); }
      else if (!moves().length) { stuck = 1; tone(150, .16, 'sawtooth', .04); say('막혔다! 되돌아가기 · R', '#ff9a7a', CX(j), CY(j) - 40); }
      return true; };
    const reset = () => { if (st !== 'play' || c.over || path.length === 1) return; path = [start]; resets++; stuck = 0; sfx.tap(); show(); say('처음부터!', '#ffe08a', CX(start), CY(start) - 40); };
    const toStage = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * W / r.width, (e.clientY - r.top) * H / r.height]; };
    const cell = (x, y) => { const gx = Math.floor((x - ox) / CS), gy = Math.floor((y - oy) / CS); return gx >= 0 && gy >= 0 && gx < GW && gy < GH ? gy * GW + gx : -1; };
    c.on(cv, 'pointerdown', e => { e.preventDefault(); down = true; try { cv.setPointerCapture(e.pointerId); } catch (_) {} const [x, y] = toStage(e); go(cell(x, y)); });
    c.on(cv, 'pointermove', e => { const [x, y] = toStage(e), j = cell(x, y); hov = j; if (down && j >= 0 && j !== path[path.length - 1]) go(j); });
    const up = () => { down = false; }; c.on(cv, 'pointerup', up); c.on(cv, 'pointercancel', up); c.on(cv, 'pointerleave', () => { hov = -1; });
    const DIRS = { ArrowLeft: [-1, 0], KeyA: [-1, 0], ArrowRight: [1, 0], KeyD: [1, 0], ArrowUp: [0, -1], KeyW: [0, -1], ArrowDown: [0, 1], KeyS: [0, 1] };
    c.on(window, 'keydown', e => { if (e.code === 'KeyR') { e.preventDefault(); if (!e.repeat) reset(); return; }
      if (e.code === 'Backspace') { e.preventDefault(); if (path.length > 1) go(path[path.length - 2]); return; }
      const d = DIRS[e.code]; if (!d) return; e.preventDefault(); const cur = path[path.length - 1], x = cur % GW + d[0], y = ((cur / GW) | 0) + d[1]; if (x >= 0 && y >= 0 && x < GW && y < GH) go(y * GW + x); });
    window.__toegun.stroke = { st: () => ({ t: +t.toFixed(3), st, path: path.slice(), N, GW, GH, sol: sol.slice(), start, stuck, resets, map: M.id, staff: sid }), geo: { ox, oy, cs: CS } };
    c.cleanup(() => { window.__strokeLast = { st, len: path.length, N, resets, map: M.id, staff: sid }; delete window.__toegun.stroke; });

    c.frame(dt => {
      t += dt; if (st !== 'play') endT += dt;
      g.setTransform(2, 0, 0, 2, 0, 0); g.drawImage(bgC, 0, 0, W, H);
      /* 지난 책상 표시 */
      for (const i of path) { const X = ox + (i % GW) * CS, Y = oy + ((i / GW) | 0) * CS; g.fillStyle = 'rgba(200,64,47,.08)'; g.fillRect(X + 3, Y + 3, CS - 6, CS - 6); }
      /* 갈 수 있는 칸 · 마우스 칸 */
      const cur = path[path.length - 1], mv = st === 'play' ? moves() : [];
      if (hov >= 0 && st === 'play') { const ok = mv.includes(hov) || (path.length > 1 && hov === path[path.length - 2]); const X = ox + (hov % GW) * CS, Y = oy + ((hov / GW) | 0) * CS; g.strokeStyle = ok ? 'rgba(242,187,51,.95)' : 'rgba(0,0,0,.18)'; g.lineWidth = ok ? 3 : 2; g.strokeRect(X + 4, Y + 4, CS - 8, CS - 8); }
      for (const j of mv) { const a = .35 + .3 * Math.sin(t * 6); g.strokeStyle = `rgba(242,170,40,${a})`; g.lineWidth = 3; g.setLineDash([5, 4]); g.beginPath(); g.arc(CX(j), CY(j), 13, 0, 7); g.stroke(); g.setLineDash([]); }
      /* 결재선(빨간 마커) */
      const tx = CX(cur), ty = CY(cur), k = Math.min(1, dt * 22); hx += (tx - hx) * k; hy += (ty - hy) * k;
      const line = (col, w, dx, dy) => { g.strokeStyle = col; g.lineWidth = w; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); g.moveTo(CX(path[0]) + dx, CY(path[0]) + dy); for (let i = 1; i < path.length - 1; i++) g.lineTo(CX(path[i]) + dx, CY(path[i]) + dy); if (path.length > 1) g.lineTo(hx + dx, hy + dy); g.stroke(); };
      if (path.length > 1) { line('rgba(0,0,0,.22)', 10, 1.5, 2); line(st === 'won' ? '#d8452f' : '#c8402f', 8, 0, 0); line('rgba(255,255,255,.28)', 2, -1.5, -1.5); }
      g.fillStyle = '#3D755D'; g.beginPath(); g.arc(CX(start), CY(start), 8, 0, 7); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 2; g.stroke();
      /* 도장(지나간 책상, 출발 칸 제외 · 지금 칸 제외) */
      for (let i = 1; i < path.length - (st === 'won' ? 0 : 1); i++) { const p = path[i], X = ox + (p % GW) * CS, Y = oy + ((p / GW) | 0) * CS; g.save(); g.translate(X + CS - 21, Y + CS - 21); g.rotate(props[p].sa); g.drawImage(stC, -17, -17, 34, 34); g.restore(); }
      /* 서류철(지금 위치) */
      const bob = st === 'play' ? Math.round(Math.sin(t * 5) * 2) : 0; g.drawImage(fdC, Math.round(hx) - 20, Math.round(hy) - 30 + bob, 40, 34);
      if (stuck && st === 'play') { const a = .5 + .5 * Math.sin(t * 10); g.strokeStyle = `rgba(255,90,70,${a})`; g.lineWidth = 3; g.beginPath(); g.arc(hx, hy, 22, 0, 7); g.stroke(); }
      /* 직원(왼쪽 아래) */
      if (PARTS) { const fx0 = 130, fy = 612; g.setTransform(1, 0, 0, 1, 0, 0); for (const kk of ['l', 'r', 'u']) { const p = PARTS[kk]; g.drawImage(p.c, Math.round(fx0 * 2 + p.x), Math.round(fy * 2 + p.y)); } g.setTransform(2, 0, 0, 2, 0, 0);
        const mark = st === 'won' ? '♪' : stuck ? '?' : ''; if (mark) { F(g, 28, 900); g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 5; g.strokeStyle = '#111'; g.strokeText(mark, fx0 + 62, fy - 206); g.fillStyle = st === 'won' ? '#ffe08a' : '#ff9a7a'; g.fillText(mark, fx0 + 62, fy - 206); } }
      if (pop) { pop.t += dt; const life = pop.big ? 9 : 1.1; if (pop.t > life) pop = null; else { g.globalAlpha = pop.big ? 1 : Math.min(1, 2 * (1 - pop.t / life)); F(g, pop.big ? 34 : 18, 900); g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 6; g.strokeStyle = '#141210'; const y = pop.y - (pop.big ? 0 : pop.t * 20); g.strokeText(pop.s, pop.x, y); g.fillStyle = pop.col; g.fillText(pop.s, pop.x, y); g.globalAlpha = 1; } }
      g.textAlign = 'left';
    });
  } });
