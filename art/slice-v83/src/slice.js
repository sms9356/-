/* ==== 기밀문서 파쇄(slice) v8.3 리마스터 — 파쇄실 5곳 · 대형 파쇄기 · 그은 선을 따라 둘로 갈라지는 문서 · 직원 9명(사용자 전신 그림) ==== */
/* 규칙은 그대로(×4 좌표): 0.5~0.95초마다 문서가 튀어 오름(초록 '내 연차신청서' 27%), 누른 채 그은 선이 문서 중심 36px 안을 지나면 파쇄, 빨간 기밀 7장(완화 5장) 성공, 초록을 자르면 실패, 19초 */
const SHR_MAPS = [
  { id: 'archive', name: '총무팀 문서고', wall: ['#5d6b5a', '#46523f'], floor: ['#8a7a62', '#6e604c'], sign: '보안 문서 파쇄실', acc: '#e0b23a' },
  { id: 'exec', name: '임원실 앞', wall: ['#5a3a34', '#3e2622'], floor: ['#3a2c26', '#2a1e1a'], sign: '임원실 · 출입 제한', acc: '#d9b46a' },
  { id: 'server', name: '서버실 옆 복도', wall: ['#2c3a4a', '#1d2734'], floor: ['#4a5562', '#353e4a'], sign: '서버실 · 관계자 외 출입 금지', acc: '#5ff2ff' },
  { id: 'night', name: '야근 사무실', wall: ['#2a2840', '#1a1830'], floor: ['#3a3650', '#26233a'], sign: '마지막 퇴근자 소등', acc: '#ffd36b' },
  { id: 'basement', name: '지하 기록 창고', wall: ['#5a5852', '#3e3c38'], floor: ['#6a665e', '#4c4944'], sign: 'B2 기록 보관소', acc: '#ff9a4d' }
];
const SHR_RED = [['대외비', '영업 전략'], ['기 밀', '인사 평가'], ['극비', '급여 대장'], ['대외비', '감사 결과'], ['기 밀', '조직 개편'], ['극비', '신제품 원가']];
const SHR_NAMES = { '02': '김병살', '03': '싱유', '04': '목츄리', '05': '라무', '06': '메루', '07': '김쿼카', '08': '한아련', '09': '이투', '10': '모나양' };
const SHR_BAG = { map: -1, staff: -1 };
add({ id: 'slice', name: '기밀문서 파쇄', cmd: '빨간 기밀문서만 그어서 파쇄하라', hint: '마우스를 누른 채 문서 위로 긋기 · 초록 “내 연차신청서”를 자르면 실패', boss: '퇴근 전에 기밀문서는 파쇄하고 가게.', time: 19, lv: 2, icon: '✂️',
  setup(root, c) {
    const TST = window.__sliceTest || null, W = 852, H = 548, need = c.relax ? 5 : 7, HIT = 36, GRAV = 680, SX = 426, SW = 300, STOP = 470;
    const STAFF = ['02', '03', '04', '05', '06', '07', '08', '09', '10'];
    let si = TST && TST.staff != null ? Math.max(0, STAFF.indexOf(String(TST.staff))) : Math.floor(Math.random() * 9); if (!(TST && TST.staff != null) && si === SHR_BAG.staff) si = (si + 1 + Math.floor(Math.random() * 8)) % 9; SHR_BAG.staff = si;
    let mi = TST && TST.map != null ? Math.max(0, SHR_MAPS.findIndex((m, i) => m.id === TST.map || i === TST.map)) : Math.floor(Math.random() * 5); if (!(TST && TST.map != null) && mi === SHR_BAG.map) mi = (mi + 1 + Math.floor(Math.random() * 4)) % 5; SHR_BAG.map = mi;
    const sid = STAFF[si], M = SHR_MAPS[mi]; let PARTS = null; staffParts(sid, 440, p => { PARTS = p; });
    let sd = TST && TST.seed ? TST.seed : 0; const R = sd ? () => { sd = (sd * 16807) % 2147483647; return (sd - 1) / 2147483646; } : Math.random, rnd = (a, b) => a + R() * (b - a);
    let ds = 9 + mi * 113; const rr = () => { ds = (ds * 16807) % 2147483647; return (ds - 1) / 2147483646; };
    if (!document.getElementById('sl-css')) document.head.append(h('style', { id: 'sl-css' }, `
.sl{position:absolute;inset:0;overflow:hidden;background:#1d2018;font-family:'Galmuri11','Galmuri Display',sans-serif;user-select:none;-webkit-user-select:none;touch-action:none;color:#fff}
.sl-cv{position:absolute;left:0;top:0;width:100%;height:100%;display:block;cursor:crosshair;touch-action:none}
.sl-tag{position:absolute;left:12px;top:10px;padding:5px 10px;border-radius:8px;background:rgba(12,12,10,.74);box-shadow:0 0 0 2px rgba(255,255,255,.14) inset;font-size:12px;line-height:1.3;pointer-events:none}
.sl-tag b{display:block;font-size:15px;color:#ffd36b}
.sl-hud{position:absolute;right:12px;top:10px;padding:7px 12px;border-radius:8px;background:rgba(12,12,10,.74);box-shadow:0 0 0 2px rgba(255,255,255,.14) inset;font-size:13px;pointer-events:none;display:flex;align-items:center;gap:5px}
.sl-hud b{font-size:19px;color:#ff9a8a;margin-right:3px}
.sl-hud i{width:12px;height:16px;border-radius:2px;background:#2e2e2a;box-shadow:0 0 0 1px rgba(255,255,255,.2) inset}
.sl-hud i.on{background:#e0503a;box-shadow:0 0 6px rgba(224,80,58,.9)}
`));
    root.classList.add('sl');
    const cv = h('canvas', { class: 'sl-cv', width: W * 2, height: H * 2 }), g = cv.getContext('2d');
    const nB = h('b', null, '0'), pips = [], hud = h('div', { class: 'sl-hud' }, '파쇄 ', nB); for (let i = 0; i < need; i++) { const d = h('i'); pips.push(d); hud.append(d); }
    root.append(cv, h('div', { class: 'sl-tag' }, h('b', null, M.name), M.sign), hud);
    const mk = (w, hh) => { const k = document.createElement('canvas'); k.width = w * 2; k.height = hh * 2; const q = k.getContext('2d'); q.scale(2, 2); return [k, q]; };
    const F = (q, px, wt) => { q.font = `${wt || 700} ${px}px 'Galmuri11',sans-serif`; };

    /* ---------- 배경(한 번만) ---------- */
    const [bgC, q] = mk(W, H), [fgC, fq] = mk(W, H); {
      const wg = q.createLinearGradient(0, 0, 0, 400); wg.addColorStop(0, M.wall[0]); wg.addColorStop(1, M.wall[1]); q.fillStyle = wg; q.fillRect(0, 0, W, 400);
      const fg = q.createLinearGradient(0, 400, 0, H); fg.addColorStop(0, M.floor[0]); fg.addColorStop(1, M.floor[1]); q.fillStyle = fg; q.fillRect(0, 400, W, H - 400);
      q.fillStyle = 'rgba(0,0,0,.25)'; q.fillRect(0, 396, W, 8); q.fillStyle = 'rgba(255,255,255,.06)'; for (let x = 0; x < W; x += 70) { q.beginPath(); q.moveTo(x, 404); q.lineTo(x - 60 + (x - 426) * .4, H); q.lineTo(x - 58 + (x - 426) * .4, H); q.lineTo(x + 2, 404); q.fill(); }
      if (M.id === 'archive' || M.id === 'basement') { for (const sx of [24, 640]) { q.fillStyle = M.id === 'archive' ? '#6a5a3a' : '#7a7a7a'; q.fillRect(sx, 70, 188, 326); for (let r = 0; r < 4; r++) { const y = 84 + r * 78; q.fillStyle = 'rgba(0,0,0,.35)'; q.fillRect(sx + 8, y, 172, 64); let x = sx + 12; while (x < sx + 170) { const w = 12 + rr() * 16, hh = 44 + rr() * 16; q.fillStyle = ['#c8463a', '#3a6a9a', '#e0b23a', '#d8d0c0', '#5a8a5a', '#8a5a9a'][Math.floor(rr() * 6)]; q.fillRect(x, y + 64 - hh, w - 2, hh); q.fillStyle = 'rgba(255,255,255,.5)'; q.fillRect(x + 2, y + 64 - hh + 8, w - 6, 5); x += w; } q.fillStyle = 'rgba(0,0,0,.4)'; q.fillRect(sx, y + 64, 188, 6); } } }
      if (M.id === 'exec') { q.fillStyle = '#7a5040'; for (let x = 0; x < W; x += 106) { q.fillRect(x + 6, 60, 94, 320); q.fillStyle = 'rgba(0,0,0,.18)'; q.fillRect(x + 14, 70, 78, 300); q.fillStyle = '#7a5040'; } q.fillStyle = '#d9b46a'; q.fillRect(0, 56, W, 4); q.fillRect(0, 380, W, 4);
        q.fillStyle = '#2a1a14'; q.fillRect(626, 92, 164, 110); q.fillStyle = '#8aa0b0'; q.fillRect(634, 100, 148, 94); q.fillStyle = '#c8d8e0'; q.beginPath(); q.moveTo(634, 194); q.lineTo(690, 130); q.lineTo(730, 170); q.lineTo(782, 120); q.lineTo(782, 194); q.fill(); q.fillStyle = '#d9b46a'; q.fillRect(80, 120, 120, 30); q.fillStyle = '#3a2420'; F(q, 13); q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText('임원실', 140, 135); }
      if (M.id === 'server') { for (const sx of [20, 650]) { q.fillStyle = '#12161c'; q.fillRect(sx, 60, 182, 340); q.fillStyle = '#1e2630'; q.fillRect(sx + 6, 66, 170, 328); for (let y = 76; y < 380; y += 22) { q.fillStyle = '#0c1014'; q.fillRect(sx + 12, y, 158, 16); for (let i = 0; i < 6; i++) { q.fillStyle = rr() < .5 ? '#3aff8a' : rr() < .5 ? '#5ff2ff' : '#ffb84d'; q.fillRect(sx + 18 + i * 8, y + 6, 3, 3); } q.fillStyle = '#2a3440'; q.fillRect(sx + 80, y + 4, 84, 8); } } q.fillStyle = 'rgba(95,242,255,.08)'; q.fillRect(0, 0, W, 400); }
      if (M.id === 'night') { for (const [wx, ww] of [[30, 230], [592, 230]]) { q.fillStyle = '#0a0c1e'; q.fillRect(wx, 60, ww, 200); for (let i = 0; i < 40; i++) { q.fillStyle = `rgba(255,${200 + rr() * 50},${120 + rr() * 60},${.4 + rr() * .5})`; q.fillRect(wx + 6 + rr() * (ww - 18), 120 + rr() * 130, 4, 5); } q.fillStyle = '#141a30'; for (let x = wx; x < wx + ww; x += 22 + rr() * 20) { const hh = 50 + rr() * 90; q.fillRect(x, 260 - hh, 18, hh); } q.strokeStyle = '#3a3650'; q.lineWidth = 6; q.strokeRect(wx, 60, ww, 200); q.beginPath(); q.moveTo(wx + ww / 2, 60); q.lineTo(wx + ww / 2, 260); q.stroke(); } }
      /* 안내판 */
      q.fillStyle = 'rgba(0,0,0,.4)'; q.beginPath(); q.roundRect(SX - 130, 26, 264, 40, 6); q.fill(); q.fillStyle = '#f4efe2'; q.beginPath(); q.roundRect(SX - 134, 22, 264, 40, 6); q.fill(); q.fillStyle = '#c8463a'; q.fillRect(SX - 134, 22, 30, 40); q.fillStyle = '#fff'; F(q, 18, 900); q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText('!', SX - 119, 43); q.fillStyle = '#2a2a2a'; F(q, 14); q.fillText(M.sign, SX + 16, 43);
      const x0 = SX - SW / 2; q.fillStyle = 'rgba(0,0,0,.35)'; q.beginPath(); q.ellipse(SX, H - 6, SW * .62, 16, 0, 0, 7); q.fill();
      /* 파쇄기(입 · 몸체)는 앞 그림(fgC)으로 — 잘린 반쪽이 입 안으로 들어가 보이게 */
            const bg2 = fq.createLinearGradient(x0, 0, x0 + SW, 0); bg2.addColorStop(0, '#3a3e44'); bg2.addColorStop(.5, '#5a6068'); bg2.addColorStop(1, '#33373c'); fq.fillStyle = bg2; fq.beginPath(); fq.roundRect(x0, STOP, SW, H - STOP + 10, 10); fq.fill();
      fq.fillStyle = '#22252a'; fq.beginPath(); fq.roundRect(x0 - 10, STOP - 8, SW + 20, 26, 8); fq.fill(); fq.fillStyle = '#0a0b0d'; fq.beginPath(); fq.roundRect(x0 + 22, STOP, SW - 44, 9, 4); fq.fill(); fq.fillStyle = 'rgba(255,255,255,.12)'; fq.fillRect(x0 - 6, STOP - 6, SW + 12, 3);
      fq.fillStyle = M.acc; fq.fillRect(x0 + 18, STOP + 26, 12, 12); fq.fillStyle = '#16181c'; F(fq, 11); fq.textAlign = 'left'; fq.fillText('JR-SHRED 9000', x0 + 36, STOP + 33); fq.fillStyle = '#c8463a'; fq.beginPath(); fq.arc(x0 + SW - 26, STOP + 32, 7, 0, 7); fq.fill(); fq.fillStyle = '#5aff8a'; fq.beginPath(); fq.arc(x0 + SW - 46, STOP + 32, 4, 0, 7); fq.fill();
      fq.fillStyle = 'rgba(200,230,255,.16)'; fq.beginPath(); fq.roundRect(x0 + 60, STOP + 44, SW - 120, 30, 4); fq.fill(); fq.strokeStyle = 'rgba(255,255,255,.25)'; fq.lineWidth = 1.5; fq.stroke();
      /* 오른쪽 아래: 파쇄 대기 상자 */
      q.fillStyle = 'rgba(0,0,0,.3)'; q.fillRect(676, 452, 150, 90); q.fillStyle = '#b98a5e'; q.fillRect(670, 446, 150, 90); q.fillStyle = '#9a6e44'; q.fillRect(670, 446, 150, 14); q.fillStyle = '#f4efe2'; for (let i = 0; i < 5; i++) { q.save(); q.translate(690 + i * 26, 444); q.rotate((rr() - .5) * .4); q.fillRect(-12, -14, 30, 20); q.fillStyle = i % 2 ? '#c8463a' : '#3a6a9a'; q.fillRect(-12, -14, 30, 4); q.restore(); q.fillStyle = '#f4efe2'; } q.fillStyle = '#4a3020'; F(q, 12); q.textAlign = 'center'; q.fillText('파쇄 대기', 745, 496); }

    /* ---------- 문서 그림 ---------- */
    const DW = 68, DH = 86, docSpr = (mine, kind) => { const [k, s] = mk(DW + 8, DH + 8); s.translate(4, 4); s.fillStyle = 'rgba(0,0,0,.25)'; s.fillRect(3, 3, DW, DH); s.fillStyle = '#fffdf6'; s.fillRect(0, 0, DW, DH); s.strokeStyle = 'rgba(0,0,0,.25)'; s.lineWidth = 1; s.strokeRect(.5, .5, DW - 1, DH - 1);
      s.textAlign = 'center'; s.textBaseline = 'middle';
      if (mine) { s.fillStyle = '#3D8C5D'; s.fillRect(0, 0, DW, 20); s.fillStyle = '#fff'; F(s, 10); s.fillText('연차신청서', DW / 2, 10.5); s.fillStyle = '#2f6a45'; F(s, 9); s.fillText(SHR_NAMES[sid], DW / 2, 31); s.fillStyle = '#b9b2a4'; for (let i = 0; i < 4; i++) s.fillRect(8, 41 + i * 8, i === 3 ? 30 : 52, 3);
        s.fillStyle = '#5aa86a'; s.beginPath(); s.arc(DW - 16, DH - 14, 9, 0, 7); s.fill(); s.fillStyle = '#fff'; F(s, 10, 900); s.fillText('♥', DW - 16, DH - 13); }
      else { const [st, tt] = SHR_RED[kind]; s.fillStyle = '#B8402F'; s.fillRect(0, 0, DW, 6); s.fillStyle = '#2a2a2a'; F(s, 9); s.fillText(tt, DW / 2, 17); s.fillStyle = '#b9b2a4'; for (let i = 0; i < 5; i++) s.fillRect(8, 30 + i * 8, i === 4 ? 28 : 52, 3);
        s.save(); s.translate(DW / 2, 58); s.rotate(-.22); s.strokeStyle = '#d23a2a'; s.lineWidth = 2.4; s.strokeRect(-26, -12, 52, 24); s.fillStyle = '#d23a2a'; F(s, 13, 900); s.fillText(st, 0, 1); s.restore(); }
      return k; };
    const SPR_MINE = docSpr(true, 0), SPR_RED = SHR_RED.map((_, i) => docSpr(false, i));

    /* ---------- 상태 ---------- */
    const docs = [], halves = [], bits = [], trail = [], pops = [];
    let n = 0, next = .5, t = 0, st = 'play', endT = 0, down = false, lx = 0, ly = 0, shred = 0, binFill = 0, sawT = 0, warn = 0, uid = 0;
    const show = () => { nB.textContent = String(n); pips.forEach((d, i) => d.classList.toggle('on', i < n)); }; show();
    const toStage = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * W / r.width, (e.clientY - r.top) * H / r.height]; };
    const spawn = () => { const x = rnd(120, 732), mine = R() < .27; docs.push({ id: ++uid, x, y: 560, vx: (426 - x) * rnd(.2, .7), vy: -rnd(600, 712), r: rnd(0, 6), vr: rnd(-3, 3), mine, kind: Math.floor(R() * SHR_RED.length) }); };
    const cut = (d, ax, ay, bx, by) => { const a = Math.atan2(by - ay, bx - ax), nx = -Math.sin(a), ny = Math.cos(a), la = a - d.r, spr = d.mine ? SPR_MINE : SPR_RED[d.kind];
      for (const sg of [1, -1]) halves.push({ x: d.x, y: d.y, vx: d.vx * .6 + nx * sg * 110, vy: Math.min(d.vy, 0) * .4 + ny * sg * 110 - 60, r: d.r, vr: d.vr + sg * 3.5, la, sg, spr, mine: d.mine, t: 0 });
      for (let i = 0; i < 16; i++) bits.push({ x: d.x + (Math.random() - .5) * 30, y: d.y + (Math.random() - .5) * 30, vx: (Math.random() - .5) * 340, vy: -Math.random() * 260, r: Math.random() * 6, vr: (Math.random() - .5) * 14, t: 0, c: i % 3 ? '#fffdf6' : d.mine ? '#3D8C5D' : '#B8402F' }); };
    const swipe = (ax, ay, bx, by) => { const vx = bx - ax, vy = by - ay, L = vx * vx + vy * vy; if (L < 10.24) return false; let hitMine = null; const hits = [];
      for (const d of docs) { const u = Math.max(0, Math.min(1, ((d.x - ax) * vx + (d.y - ay) * vy) / L)); if (Math.hypot(ax + vx * u - d.x, ay + vy * u - d.y) < HIT) { if (d.mine) hitMine = d; else hits.push(d); } }
      if (hitMine) { cut(hitMine, ax, ay, bx, by); docs.splice(docs.indexOf(hitMine), 1); st = 'bad'; endT = 0; sfx.tap(); tone(140, .25, 'sawtooth', .05); pops.push({ s: '내 연차신청서!!', x: Math.max(170, Math.min(682, hitMine.x)), y: Math.max(120, hitMine.y - 40), t: 0, col: '#9affb0', big: 1 }); c.pause(true); c.after(1000, () => c.fail('내 연차신청서를 파쇄했습니다.\n다음 달 휴가가 종잇조각이 됐습니다.')); return true; }
      for (const d of hits) { cut(d, ax, ay, bx, by); docs.splice(docs.indexOf(d), 1); n++; tone(760 + n * 30, .05, 'sawtooth', .04); pops.push({ s: '파쇄!', x: d.x, y: d.y - 30, t: 0, col: '#ffb0a0' });
        if (n >= need) { show(); st = 'won'; endT = 0; sfx.ok(); pops.push({ s: '기밀문서 파쇄 완료!', x: 426, y: 220, t: 0, col: '#ffe08a', big: 1 }); c.pause(true); c.after(1000, () => c.win()); return true; } }
      if (hits.length) show(); return false; };
    const move = (x, y, tm) => { if (down && st === 'play' && !c.over) { trail.push([x, y, tm]); if (swipe(lx, ly, x, y)) { lx = x; ly = y; return; } } lx = x; ly = y; };
    c.on(cv, 'pointerdown', e => { e.preventDefault(); try { cv.setPointerCapture(e.pointerId); } catch (er) {} const [x, y] = toStage(e); down = true; lx = x; ly = y; trail.length = 0; trail.push([x, y, performance.now()]); });
    c.on(cv, 'pointermove', e => { const list = e.getCoalescedEvents ? e.getCoalescedEvents() : null; if (list && list.length) for (const ev of list) { const [x, y] = toStage(ev); move(x, y, performance.now()); } else { const [x, y] = toStage(e); move(x, y, performance.now()); } });
    const up = () => { down = false; }; c.on(window, 'pointerup', up); c.on(window, 'pointercancel', up);
    window.__toegun.slice = { st: () => ({ t: +t.toFixed(3), st, n, need, map: M.id, staff: sid, docs: docs.map(d => ({ id: d.id, x: +d.x.toFixed(1), y: +d.y.toFixed(1), vx: +d.vx.toFixed(1), vy: +d.vy.toFixed(1), mine: d.mine })) }) };
    c.cleanup(() => { window.__sliceLast = { n, need, st, map: M.id, staff: sid }; delete window.__toegun.slice; });

    const drawHalf = hf => { g.save(); g.translate(hf.x, hf.y); g.rotate(hf.r); g.save(); g.rotate(hf.la); g.beginPath(); g.rect(-80, hf.sg > 0 ? 0 : -80, 160, 80); g.restore(); g.clip(); g.drawImage(hf.spr, -(DW + 8) / 2, -(DH + 8) / 2, DW + 8, DH + 8); g.restore(); };
    c.frame(dt => {
      t += dt; if (st !== 'play') endT += dt; sawT = Math.max(0, sawT - dt);
      if (st === 'play' && !c.over) { next -= dt; if (next <= 0) { next = rnd(.5, .95); spawn(); } }
      const sim = st === 'play' ? 1 : .35;
      g.setTransform(2, 0, 0, 2, 0, 0); g.drawImage(bgC, 0, 0, W, H);
      /* 직원(왼쪽 아래) */
      if (PARTS) { const fx0 = 104, fy = 600, bob = st === 'play' ? (Math.floor(t * 3) % 2) : 0; g.setTransform(1, 0, 0, 1, 0, 0); for (const k of ['l', 'r', 'u']) { const p = PARTS[k]; g.drawImage(p.c, Math.round(fx0 * 2 + p.x), Math.round(fy * 2 + p.y - (k === 'u' ? bob * 2 : 0))); } g.setTransform(2, 0, 0, 2, 0, 0);
        if (st !== 'play') { F(g, 28, 900); g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 5; g.strokeStyle = '#111'; const s = st === 'bad' ? '!' : '♪'; g.strokeText(s, fx0 + 60, fy - 220); g.fillStyle = st === 'bad' ? '#ff6a55' : '#ffe08a'; g.fillText(s, fx0 + 60, fy - 220); } }
      /* 날아다니는 문서 */
      for (let i = docs.length - 1; i >= 0; i--) { const d = docs[i]; const ddt = dt * sim; d.vy += GRAV * ddt; d.x += d.vx * ddt; d.y += d.vy * ddt; d.r += d.vr * ddt; if (d.y > 600) { docs.splice(i, 1); continue; }
        g.save(); g.translate(d.x, d.y); g.rotate(d.r); g.drawImage(d.mine ? SPR_MINE : SPR_RED[d.kind], -(DW + 8) / 2, -(DH + 8) / 2, DW + 8, DH + 8); g.restore();
        if (d.mine && st === 'play') { g.strokeStyle = `rgba(90,200,120,${.35 + .25 * Math.sin(t * 8)})`; g.lineWidth = 3; g.beginPath(); g.arc(d.x, d.y, 52, 0, 7); g.stroke(); } }
      /* 잘린 반쪽: 파쇄기 입으로 들어가면 파쇄 */
      for (let i = halves.length - 1; i >= 0; i--) { const hf = halves[i]; hf.t += dt; hf.vy += GRAV * dt; hf.x += hf.vx * dt; hf.y += hf.vy * dt; hf.r += hf.vr * dt;
        if (hf.vy > 0 && hf.y > STOP - 4 && hf.y < STOP + 30 && Math.abs(hf.x - SX) < SW / 2 - 24) { halves.splice(i, 1); shred++; sawT = .25; for (let k = 0; k < 6; k++) bits.push({ x: hf.x + (Math.random() - .5) * 50, y: STOP, vx: (Math.random() - .5) * 120, vy: -60 - Math.random() * 120, r: 0, vr: 0, t: 0, c: '#fffdf6', strip: 1 }); continue; }
        if (hf.y > 640) { halves.splice(i, 1); continue; } drawHalf(hf); }
      g.drawImage(fgC, 0, 0, W, H);
      /* 통 안 조각 높이 */
      { const x0 = SX - SW / 2 + 62, w = SW - 124, hh = 26 * Math.min(1, binFill); binFill += (shred / 40 - binFill) * Math.min(1, dt * 4); if (hh > 0) { g.fillStyle = '#e8e2d2'; g.fillRect(x0, STOP + 72 - hh, w, hh); g.fillStyle = 'rgba(184,64,47,.55)'; for (let i = 0; i < 18; i++) g.fillRect(x0 + (i * 37 % w), STOP + 72 - hh + (i * 7 % Math.max(1, hh)), 3, 6); } }
      /* 파쇄기 칼날 소리 대신 떨림 */
      if (sawT > 0) { g.fillStyle = 'rgba(255,255,255,.25)'; g.fillRect(SX - SW / 2 + 22 + (Math.floor(t * 60) % 2) * 2, STOP, SW - 44, 9); }
      for (let i = bits.length - 1; i >= 0; i--) { const b = bits[i]; b.t += dt; if (b.t > .9) { bits.splice(i, 1); continue; } b.vy += 600 * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.r += b.vr * dt; g.globalAlpha = 1 - b.t / .9; g.fillStyle = b.c; g.save(); g.translate(b.x, b.y); g.rotate(b.r); g.fillRect(-2, b.strip ? -7 : -3, 4, b.strip ? 14 : 6); g.restore(); g.globalAlpha = 1; }
      /* 칼자국(최근 0.16초) */
      const now = performance.now(); while (trail.length && now - trail[0][2] > 160) trail.shift();
      if (trail.length > 1) { g.lineCap = g.lineJoin = 'round'; for (let i = 1; i < trail.length; i++) { const a = trail[i - 1], b = trail[i], f = 1 - (now - b[2]) / 160; g.strokeStyle = `rgba(160,220,255,${(f * .5).toFixed(3)})`; g.lineWidth = 2 + f * 12; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); g.strokeStyle = `rgba(255,255,255,${f.toFixed(3)})`; g.lineWidth = 1 + f * 4; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); } }
      g.textAlign = 'center'; g.textBaseline = 'middle'; for (let i = pops.length - 1; i >= 0; i--) { const p = pops[i]; p.t += dt; const life = p.big ? 1.2 : .6; if (p.t > life) { pops.splice(i, 1); continue; } g.globalAlpha = p.big ? 1 : 1 - p.t / life; F(g, p.big ? 32 : 18, 900); g.lineWidth = p.big ? 7 : 5; g.strokeStyle = '#141412'; const y = p.y - (p.big ? 0 : p.t * 50); g.strokeText(p.s, p.x, y); g.fillStyle = p.col; g.fillText(p.s, p.x, y); g.globalAlpha = 1; }
      g.textAlign = 'left';
    });
  } });
