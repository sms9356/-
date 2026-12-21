/* ==== 캐비닛 열쇠(key) v8.4 리마스터 — 철제 캐비닛 · 견본 카드 · 열쇠함의 황동 열쇠 5개 · 꽂고 돌리는 연출 · 직원 9명(사용자 전신 그림) ==== */
/* 규칙은 그대로: 톱니 6개(높이 1~5), 열쇠 5개 중 하나만 견본과 같음, 나머지는 톱니 1~2개가 1~2칸(두 번째 판은 1칸) 다름, 2번(완화 1번) 맞히면 성공, 틀리면 바로 실패, 20초 */
const CAB_MAPS = [
  { id: 'admin', name: '총무팀 사무실', wall: ['#cfc6b2', '#b8ae98'], floor: '#8a7a62', cab: ['#8e979e', '#6f777e'], box: '#5a3a22', tag: '#e0b23a' },
  { id: 'hr', name: '인사팀 서류실', wall: ['#b9c8c2', '#9fb0aa'], floor: '#6a6a6a', cab: ['#c9c2b2', '#a8a090'], box: '#3a4a5a', tag: '#5aa8d0' },
  { id: 'sec', name: '비서실', wall: ['#d8c8b8', '#c0ae9c'], floor: '#5a3a2a', cab: ['#4a4f56', '#33373c'], box: '#6a2a2a', tag: '#d0a24a' },
  { id: 'store', name: '비품 창고', wall: ['#8a8a80', '#70706a'], floor: '#55534c', cab: ['#5a7a5a', '#44604a'], box: '#4a4440', tag: '#e07a3a' },
  { id: 'guard', name: '야간 경비실', wall: ['#3a4058', '#2a2f44'], floor: '#2a2a34', cab: ['#6a7088', '#50566c'], box: '#222630', tag: '#7ad0a0' }
];
const CAB_BAG = { map: -1, staff: -1 };
add({ id: 'key', name: '캐비닛 열쇠', cmd: '견본과 이가 똑같은 열쇠를 골라라', hint: '왼쪽 견본과 톱니 높이가 모두 같은 열쇠 클릭 (숫자 키 1~5) · 틀리면 실패', boss: '캐비닛 잠그고 가야지. 열쇠가 어느 거더라?', time: 20, lv: 2, icon: '🗝️',
  setup(root, c) {
    const TST = window.__keyTest || null, W = 852, H = 548, need = c.relax ? 1 : 2, NK = 5, HOOK = 150, KX = i => 420 + i * 91, SAMX = 290;
    const STAFF = ['02', '03', '04', '05', '06', '07', '08', '09', '10'];
    let si = TST && TST.staff != null ? Math.max(0, STAFF.indexOf(String(TST.staff))) : Math.floor(Math.random() * 9); if (!(TST && TST.staff != null) && si === CAB_BAG.staff) si = (si + 1 + Math.floor(Math.random() * 8)) % 9; CAB_BAG.staff = si;
    let mi = TST && TST.map != null ? Math.max(0, CAB_MAPS.findIndex((m, i) => m.id === TST.map || i === TST.map)) : Math.floor(Math.random() * 5); if (!(TST && TST.map != null) && mi === CAB_BAG.map) mi = (mi + 1 + Math.floor(Math.random() * 4)) % 5; CAB_BAG.map = mi;
    const sid = STAFF[si], M = CAB_MAPS[mi]; let PARTS = null; staffParts(sid, 400, p => { PARTS = p; });
    let sd = TST && TST.seed ? TST.seed : 0; const R = sd ? () => { sd = (sd * 16807) % 2147483647; return (sd - 1) / 2147483646; } : Math.random, ir = (a, b) => a + Math.floor(R() * (b - a + 1));
    let ds = 13 + mi * 71; const rr = () => { ds = (ds * 16807) % 2147483647; return (ds - 1) / 2147483646; };
    if (!document.getElementById('kb-css')) document.head.append(h('style', { id: 'kb-css' }, `
.kb{position:absolute;inset:0;overflow:hidden;background:#2a2620;font-family:'Galmuri11','Galmuri Display',sans-serif;user-select:none;-webkit-user-select:none;touch-action:none;color:#fff}
.kb-cv{position:absolute;left:0;top:0;width:100%;height:100%;display:block;cursor:pointer}
.kb-tag{position:absolute;left:12px;top:10px;padding:5px 10px;border-radius:8px;background:rgba(16,14,12,.74);box-shadow:0 0 0 2px rgba(255,255,255,.14) inset;font-size:12px;line-height:1.3;pointer-events:none}
.kb-tag b{display:block;font-size:15px;color:#ffd36b}
.kb-hud{position:absolute;right:12px;top:10px;padding:7px 12px;border-radius:8px;background:rgba(16,14,12,.74);box-shadow:0 0 0 2px rgba(255,255,255,.14) inset;font-size:13px;pointer-events:none;display:flex;align-items:center;gap:6px}
.kb-hud b{font-size:19px;color:#ffe08a;margin-right:2px}
.kb-hud i{width:16px;height:16px;border-radius:50%;background:#2e2c28;box-shadow:0 0 0 1px rgba(255,255,255,.2) inset}
.kb-hud i.on{background:#F2BB66;box-shadow:0 0 6px rgba(242,187,102,.9)}
`));
    root.classList.add('kb');
    const cv = h('canvas', { class: 'kb-cv', width: W * 2, height: H * 2 }), g = cv.getContext('2d');
    const nB = h('b', null, '0'), pips = [], hud = h('div', { class: 'kb-hud' }, '맞춘 열쇠 ', nB); for (let i = 0; i < need; i++) { const d = h('i'); pips.push(d); hud.append(d); }
    root.append(cv, h('div', { class: 'kb-tag' }, h('b', null, M.name), '캐비닛 잠그고 퇴근'), hud);
    const mk = (w, hh) => { const k = document.createElement('canvas'); k.width = w * 2; k.height = hh * 2; const q = k.getContext('2d'); q.scale(2, 2); return [k, q]; };
    const F = (q, px, wt) => { q.font = `${wt || 700} ${px}px 'Galmuri11',sans-serif`; };
    const LOCK = d => [119, 154 + d * 96];

    /* ---------- 배경 ---------- */
    const [bgC, q] = mk(W, H); {
      const wg = q.createLinearGradient(0, 0, 0, 470); wg.addColorStop(0, M.wall[0]); wg.addColorStop(1, M.wall[1]); q.fillStyle = wg; q.fillRect(0, 0, W, 470); q.fillStyle = M.floor; q.fillRect(0, 470, W, H - 470); q.fillStyle = 'rgba(0,0,0,.25)'; q.fillRect(0, 466, W, 6);
      if (M.id === 'guard') { q.fillStyle = 'rgba(255,255,255,.04)'; for (let x = 0; x < W; x += 40) q.fillRect(x, 0, 20, 470); } else { q.fillStyle = 'rgba(0,0,0,.035)'; for (let x = 0; x < W; x += 36) q.fillRect(x, 0, 2, 470); }
      /* 캐비닛 */
      q.fillStyle = 'rgba(0,0,0,.3)'; q.fillRect(32, 92, 190, 384); const cg = q.createLinearGradient(24, 0, 214, 0); cg.addColorStop(0, M.cab[0]); cg.addColorStop(1, M.cab[1]); q.fillStyle = cg; q.fillRect(24, 86, 190, 384); q.fillStyle = 'rgba(255,255,255,.18)'; q.fillRect(24, 86, 190, 4);
      q.fillStyle = '#c9c2b2'; q.fillRect(80, 64, 72, 24); q.fillStyle = '#3a3a3a'; F(q, 10); q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText('기밀 서류', 116, 76);
      q.fillStyle = '#2a2a2a'; q.fillRect(64, 40, 18, 24); q.fillStyle = '#5a8a3a'; q.beginPath(); q.arc(73, 34, 14, 0, 7); q.fill();
      /* 열쇠함 */
      q.fillStyle = 'rgba(0,0,0,.3)'; q.fillRect(374, 118, 480, 360); q.fillStyle = M.box; q.fillRect(366, 110, 480, 360); q.fillStyle = 'rgba(255,255,255,.08)'; q.fillRect(366, 110, 480, 6); q.fillStyle = 'rgba(0,0,0,.25)'; q.fillRect(380, 124, 452, 332);
      q.fillStyle = '#efe6d2'; q.fillRect(382, 126, 448, 328); q.fillStyle = 'rgba(0,0,0,.04)'; for (let y = 130; y < 452; y += 8) q.fillRect(382, y, 448, 1);
      q.fillStyle = 'rgba(0,0,0,.3)'; q.beginPath(); q.roundRect(522, 98, 172, 24, 5); q.fill(); q.fillStyle = '#d8b25a'; q.beginPath(); q.roundRect(520, 96, 172, 24, 5); q.fill(); q.fillStyle = 'rgba(255,255,255,.35)'; q.fillRect(524, 98, 164, 3); q.fillStyle = '#3a2a10'; F(q, 11); q.fillText('열쇠 보관함 · 무단 반출 금지', 606, 109);
      for (let i = 0; i < NK; i++) { const x = KX(i); q.fillStyle = '#8a8478'; q.fillRect(x - 7, HOOK - 4, 14, 8); q.fillStyle = '#5a554c'; q.beginPath(); q.arc(x, HOOK, 4, 0, 7); q.fill(); q.strokeStyle = '#6a655c'; q.lineWidth = 3; q.beginPath(); q.moveTo(x, HOOK); q.lineTo(x, HOOK + 10); q.stroke(); }
      /* 견본 카드 */
      q.fillStyle = 'rgba(0,0,0,.28)'; q.fillRect(244, 120, 102, 344); q.fillStyle = '#fffdf6'; q.fillRect(238, 114, 102, 344); q.fillStyle = '#B8402F'; q.fillRect(238, 114, 102, 22); q.fillStyle = '#fff'; F(q, 12); q.fillText('견본', SAMX - 1, 126); q.fillStyle = '#c8c0ae'; q.fillRect(282, 104, 16, 14); q.fillStyle = '#6a6458'; F(q, 9, 400); q.fillText('캐비닛 예비 열쇠', SAMX - 1, 446);
      q.strokeStyle = 'rgba(0,0,0,.08)'; q.lineWidth = 1; for (let i = 0; i < 6; i++) { const y = HOOK + 112 + i * 26; q.beginPath(); q.moveTo(244, y); q.lineTo(334, y); q.stroke(); } }

    /* ---------- 열쇠 그림(세로, 활 위 · 날 아래, 톱니는 오른쪽) ---------- */
    const keyPath = (s, teeth) => { const bx = -13; s.beginPath(); s.moveTo(bx, 30); s.lineTo(bx + 22, 30); let y = 52;
      teeth.forEach(t => { const d = 6 + t * 6; s.lineTo(bx + 22, y); s.lineTo(bx + 22 + d, y + 5); s.lineTo(bx + 22 + d, y + 16); s.lineTo(bx + 22, y + 21); y += 26; });
      s.lineTo(bx + 22, y + 6); s.lineTo(bx + 10, y + 20); s.lineTo(bx, y + 14); s.closePath(); };
    const drawKey = (s, teeth, steel, hi) => { const m1 = steel ? '#c8ccd4' : '#f2c860', m2 = steel ? '#8a909c' : '#b8862a', ed = steel ? '#4a4e58' : '#6a4a12';
      s.save(); s.lineJoin = 'round';
      if (hi) { s.shadowColor = 'rgba(255,240,180,.95)'; s.shadowBlur = 14; }
      s.fillStyle = ed; s.beginPath(); s.arc(0, 0, 30, 0, 7); s.fill(); s.shadowBlur = 0; const bg2 = s.createLinearGradient(-26, -26, 26, 26); bg2.addColorStop(0, m1); bg2.addColorStop(1, m2); s.fillStyle = bg2; s.beginPath(); s.arc(0, 0, 27, 0, 7); s.fill();
      s.fillStyle = ed; s.beginPath(); s.arc(0, -8, 8, 0, 7); s.fill(); s.fillStyle = 'rgba(255,255,255,.35)'; s.beginPath(); s.arc(-9, 6, 5, 0, 7); s.fill();
      s.fillStyle = ed; s.fillRect(-15, 24, 26, 10); s.lineWidth = 3; s.strokeStyle = ed; keyPath(s, teeth); s.stroke(); const bl = s.createLinearGradient(-13, 0, 40, 0); bl.addColorStop(0, m1); bl.addColorStop(1, m2); s.fillStyle = bl; keyPath(s, teeth); s.fill();
      s.strokeStyle = 'rgba(0,0,0,.22)'; s.lineWidth = 2; s.beginPath(); s.moveTo(-5, 40); s.lineTo(-5, 52 + 6 * 26); s.stroke(); s.strokeStyle = 'rgba(255,255,255,.4)'; s.beginPath(); s.moveTo(-10, 38); s.lineTo(-10, 46 + 6 * 26); s.stroke(); s.restore(); };

    /* 열쇠 그림은 미리 구워 둠(톱니 · 색 · 강조별) — 매 프레임 그라데이션 · 빛 번짐을 다시 그리지 않게 */
    const KC = new Map(), KOX = 46, KOY = 40, keyImg = (teeth, steel, hi) => { const id = teeth.join('') + (steel ? 's' : 'b') + (hi ? 'h' : ''); let k = KC.get(id); if (!k) { const [c2, s2] = mk(110, 260); s2.translate(KOX, KOY); drawKey(s2, teeth, steel, hi); k = c2; KC.set(id, k); if (KC.size > 60) KC.delete(KC.keys().next().value); } return k; };
    const putKey = (s, teeth, steel, hi) => s.drawImage(keyImg(teeth, steel, hi), -KOX, -KOY, 110, 260);
    /* ---------- 판 만들기(원래 식) ---------- */
    let n = 0, round = 0, tgt, keys, at, busy = false, st = 'play', t = 0, fly = null, endT = 0, hov = -1, mx = -1, my = -1, drawerOpen = [0, 0, 0, 0], pop = null;
    const make = () => { tgt = Array.from({ length: 6 }, () => ir(1, 5)); at = ir(0, NK - 1); const seen = new Set([tgt.join('')]); keys = [];
      for (let i = 0; i < NK; i++) { if (i === at) { keys.push(tgt.slice()); continue; } let v; do { v = tgt.slice(); const j = ir(0, 5); v[j] = Math.max(1, Math.min(5, v[j] + (R() < .5 ? 1 : -1) * (n ? 1 : ir(1, 2)))); if (R() < .4) { const j2 = ir(0, 5); v[j2] = Math.max(1, Math.min(5, v[j2] + (R() < .5 ? -1 : 1))); } } while (seen.has(v.join(''))); seen.add(v.join('')); keys.push(v); }
      busy = false; round++; };
    make();
    const show = () => { nB.textContent = String(n); pips.forEach((d, i) => d.classList.toggle('on', i < n)); }; show();
    const choose = i => { if (busy || c.over || st !== 'play' || i < 0 || i >= NK) return; busy = true; const ok = i === at, d = Math.min(3, n); fly = { i, t: 0, ok, d, teeth: keys[i] }; tone(ok ? 660 : 520, .05, 'square', .03); };
    const toStage = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * W / r.width, (e.clientY - r.top) * H / r.height]; };
    const hit = (x, y) => { for (let i = 0; i < NK; i++) if (Math.abs(x - KX(i)) < 44 && y > HOOK - 6 && y < HOOK + 300) return i; return -1; };
    c.on(cv, 'pointerdown', e => { e.preventDefault(); const [x, y] = toStage(e); choose(hit(x, y)); });
    c.on(cv, 'pointermove', e => { [mx, my] = toStage(e); hov = hit(mx, my); });
    c.on(window, 'keydown', e => { const m = /^(?:Digit|Numpad)([1-5])$/.exec(e.code); if (m && !e.repeat) { e.preventDefault(); choose(+m[1] - 1); } });
    window.__toegun.key = { st: () => ({ t: +t.toFixed(3), st, n, need, round, at, tgt: tgt.slice(), keys: keys.map(k => k.slice()), busy, map: M.id, staff: sid }), kx: KX, hook: HOOK };
    c.cleanup(() => { window.__keyLast = { n, need, st, round, map: M.id, staff: sid }; delete window.__toegun.key; });

    const tagC = (s, x, y, num) => { s.fillStyle = M.tag; s.beginPath(); s.roundRect(x - 11, y, 22, 26, 4); s.fill(); s.fillStyle = 'rgba(0,0,0,.25)'; s.beginPath(); s.arc(x, y + 5, 2.5, 0, 7); s.fill(); s.fillStyle = '#1a1a1a'; F(s, 13, 900); s.textAlign = 'center'; s.textBaseline = 'middle'; s.fillText(String(num), x, y + 16); };
    c.frame(dt => {
      t += dt; if (st !== 'play') endT += dt;
      g.setTransform(2, 0, 0, 2, 0, 0); g.drawImage(bgC, 0, 0, W, H);
      /* 서랍 4단 + 자물쇠 */
      for (let d = 0; d < 4; d++) { const y = 96 + d * 96, o = drawerOpen[d], ext = Math.round(o * 22); if (o > 0) { g.fillStyle = '#1a1a1a'; g.fillRect(30, y, 178, 88); g.fillStyle = '#e8e0cc'; for (let k = 0; k < 7; k++) { g.fillStyle = k % 2 ? '#e8e0cc' : '#d8ceb6'; g.fillRect(40 + k * 22, y - 10 * o, 18, 30); } }
        g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(30, y + 2 + ext, 180, 88); const cg = g.createLinearGradient(28, 0, 210, 0); cg.addColorStop(0, M.cab[0]); cg.addColorStop(1, M.cab[1]); g.fillStyle = cg; g.fillRect(28 - ext * .2, y + ext, 182 + ext * .4, 86); g.strokeStyle = 'rgba(0,0,0,.3)'; g.lineWidth = 1.5; g.strokeRect(28 - ext * .2, y + ext, 182 + ext * .4, 86);
        g.fillStyle = '#d8dce2'; g.beginPath(); g.roundRect(84, y + 48 + ext, 70, 12, 6); g.fill(); g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(90, y + 56 + ext, 58, 3); g.fillStyle = '#fffdf6'; g.fillRect(96, y + 14 + ext, 46, 20); g.fillStyle = '#4a4a4a'; F(g, 9); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(['2026 결재', '인사 기록', '계약서', '비품 대장'][d], 119, y + 24 + ext);
        const [lx, ly] = LOCK(d), cur = d === Math.min(3, n) && st === 'play'; g.fillStyle = '#5a5e66'; g.beginPath(); g.arc(lx + 66, ly - 30 + ext, 9, 0, 7); g.fill(); g.fillStyle = cur ? '#ffe08a' : '#c8ccd4'; g.beginPath(); g.arc(lx + 66, ly - 30 + ext, 7, 0, 7); g.fill(); g.fillStyle = '#2a2a2a'; g.fillRect(lx + 65, ly - 35 + ext, 2, 10);
        if (cur && !busy) { g.strokeStyle = `rgba(255,224,138,${.4 + .4 * Math.sin(t * 6)})`; g.lineWidth = 2.5; g.beginPath(); g.arc(lx + 66, ly - 30 + ext, 13, 0, 7); g.stroke(); } }
      /* 직원(캐비닛 앞) */
      if (PARTS) { const fx0 = 150, fy = 612; g.setTransform(1, 0, 0, 1, 0, 0); for (const k of ['l', 'r', 'u']) { const p = PARTS[k]; g.drawImage(p.c, Math.round(fx0 * 2 + p.x), Math.round(fy * 2 + p.y)); } g.setTransform(2, 0, 0, 2, 0, 0);
        if (st !== 'play') { F(g, 28, 900); g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 5; g.strokeStyle = '#111'; const s = st === 'bad' ? '!' : '♪'; g.strokeText(s, fx0 + 62, fy - 206); g.fillStyle = st === 'bad' ? '#ff6a55' : '#ffe08a'; g.fillText(s, fx0 + 62, fy - 206); } }
      /* 견본 */
      g.save(); g.translate(SAMX - 6, HOOK + 60); putKey(g, tgt, true, false); g.restore();
      /* 걸린 열쇠 */
      for (let i = 0; i < NK; i++) { if (fly && fly.i === i) continue; const x = KX(i), sw = busy ? 0 : Math.sin(t * 1.6 + i * 1.3) * .025 * (hov === i ? 0 : 1);
        g.save(); g.translate(x, HOOK + 10); g.rotate(sw); g.strokeStyle = '#9a9488'; g.lineWidth = 2.5; g.beginPath(); g.arc(0, 8, 8, 0, 7); g.stroke(); tagC(g, -25, -2, i + 1); g.translate(-6, 50); if (hov === i && !busy) g.translate(0, -4); putKey(g, keys[i], false, hov === i && !busy); g.restore(); }
      /* 날아가 꽂고 돌리기 */
      if (fly) { fly.t += dt; const [lx, ly] = LOCK(fly.d), sx = KX(fly.i) - 6, sy = HOOK + 60, u = Math.min(1, fly.t / .38), e = u * u * (3 - 2 * u), tx = lx + 66 + 200 * .38, ty = ly - 30, x = sx + (tx - sx) * e, y = sy + (ty - sy) * e - Math.sin(u * Math.PI) * 60, sc = 1 - .62 * e;
        let rot = Math.PI / 2 * e; if (fly.t > .42) { const v = fly.t - .42; rot += fly.ok ? Math.min(1, v / .15) * .22 : Math.sin(v * 40) * .1 * Math.max(0, 1 - v * 1.4); }
        g.save(); g.translate(x, y); g.rotate(rot); g.scale(sc, sc); putKey(g, fly.teeth, false, false); g.restore();
        if (fly.t > .42 && !fly.done) { fly.done = 1; if (fly.ok) { n++; show(); sfx.ok(); tone(1200, .04, 'square', .03); pop = { s: '딸깍!', x: lx + 66, y: ly - 70, t: 0, col: '#ffe08a' }; } else { sfx.tap(); tone(160, .2, 'sawtooth', .05); pop = { s: '안 돌아가!', x: lx + 110, y: ly - 70, t: 0, col: '#ff8a7a' }; st = 'bad'; endT = 0; c.pause(true); c.after(1100, () => c.fail('열쇠가 구멍에서 돌아가지 않습니다.\n톱니 하나가 견본과 달랐습니다.')); } }
        if (fly.ok && fly.t > .62) drawerOpen[fly.d] = Math.min(1, (fly.t - .62) / .25);
        if (fly.ok && fly.t > 1 && !fly.next) { fly.next = 1; if (n >= need) { st = 'won'; endT = 0; c.pause(true); pop = { s: '캐비닛 잠금 완료!', x: 600, y: 300, t: 0, col: '#ffe08a', big: 1 }; c.after(1000, () => c.win()); } else { fly = null; make(); } } }
      if (pop) { pop.t += dt; const life = pop.big ? 9 : .9; if (pop.t > life) pop = null; else { g.globalAlpha = pop.big ? 1 : 1 - pop.t / life; F(g, pop.big ? 32 : 22, 900); g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 6; g.strokeStyle = '#141210'; const y = pop.y - (pop.big ? 0 : pop.t * 30); g.strokeText(pop.s, pop.x, y); g.fillStyle = pop.col; g.fillText(pop.s, pop.x, y); g.globalAlpha = 1; } }
      g.textAlign = 'left';
    });
  } });
