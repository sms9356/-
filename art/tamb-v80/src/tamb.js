/* ==== 회식 탬버린(tamb) v8.0 리마스터 — 노래방 장면 · 방 5 · 지부장 열창(BOSS_FACE 그대로) · 직원 9명(사용자 전신 그림) ==== */
/* 규칙은 그대로: 3줄, 박자 간격 한 벌(0.5 · 0.25 · 0.75초)을 섞은 16개(완화 13개), 판정 ±0.17초, 헛침 · 놓침 4번(완화 6번)이면 실패, 15초 */
const TB_MAPS = [
  { id: 'neon', name: '네온 룸', wall: ['#1d1430', '#2c1a4a'], tile: ['#3a2452', '#2a1c44', '#4a2a5e'], sofa: '#7a2f6a', glow: ['#ff5fd2', '#5ff2ff', '#ffe45f'], song: '칼퇴 행진곡', ly: ['여섯 시 정각 종이 울리면', '가방을 메고 나는 달려요'] },
  { id: 'retro', name: '레트로 룸', wall: ['#2a1810', '#4a2a18'], tile: ['#5a3420', '#3f2414', '#6a4026'], sofa: '#9a4a2a', glow: ['#ffb84d', '#ff7a4d', '#ffe6a0'], song: '월급날 블루스', ly: ['통장을 스쳐 가는 바람이여', '다음 달에 우리 또 만나요'] },
  { id: 'ocean', name: '바다 룸', wall: ['#0c2236', '#12385a'], tile: ['#164a6a', '#0f3450', '#1c5a7c'], sofa: '#1f6a7a', glow: ['#5ff2ff', '#7affc8', '#ffffff'], song: '야근 아리랑', ly: ['아리 아리 야근 고개를', '오늘도 넘어간다 넘어간다'] },
  { id: 'space', name: '우주 룸', wall: ['#0a0c22', '#161a44'], tile: ['#22285a', '#161a40', '#2c3470'], sofa: '#3a3f8a', glow: ['#9b7bff', '#5fa8ff', '#ff8fd0'], song: '회식은 일차까지', ly: ['이차는 마음만 받을게요', '막차가 나를 기다려요'] },
  { id: 'gold', name: 'VIP 룸', wall: ['#14100a', '#2a2010'], tile: ['#3a2e16', '#241c0c', '#4a3a1c'], sofa: '#6a1f2a', glow: ['#ffd36b', '#fff2c0', '#ff9a5f'], song: '지부장님은 모르실 거야', ly: ['서랍 속에 잠든 사직서 한 장', '오늘도 꺼내지 못했네'] }
];
const TB_BAG = { map: -1, staff: -1 };
add({ id: 'tamb', name: '회식 탬버린', cmd: '박자에 맞춰 탬버린을 쳐라', hint: '← ↓ → (또는 칸 클릭) · 노란 선에 닿을 때 · 4번 놓치면 실패', boss: '2차는 노래방이지! 탬버린은 김사원이.', time: 15, need: 9.3, lv: 2, icon: '🪘',
  setup(root, c) {
    const TST = window.__tambTest || null, W = 852, H = 548, LX = [296, 424, 552], HY = 448, SPD = 256, BL = 224, BR = 628;
    const maxMiss = c.relax ? 6 : 4, cols = ['#e0503a', '#F2BB66', '#3a9fd0'], notes = [];
    const STAFF = ['02', '03', '04', '05', '06', '07', '08', '09', '10'];
    let si = TST && TST.staff != null ? Math.max(0, STAFF.indexOf(String(TST.staff))) : Math.floor(Math.random() * 9); if (!(TST && TST.staff != null) && si === TB_BAG.staff) si = (si + 1 + Math.floor(Math.random() * 8)) % 9; TB_BAG.staff = si;
    let mi = TST && TST.map != null ? Math.max(0, TB_MAPS.findIndex((m, i) => m.id === TST.map || i === TST.map)) : Math.floor(Math.random() * 5); if (!(TST && TST.map != null) && mi === TB_BAG.map) mi = (mi + 1 + Math.floor(Math.random() * 4)) % 5; TB_BAG.map = mi;
    const sid = STAFF[si], M = TB_MAPS[mi]; let PARTS = null; staffParts(sid, 340, p => { PARTS = p; });
    /* 노래 길이는 늘 같음: 간격 한 벌을 섞어 씀(원래 식 그대로) */
    let tt = 1.6; const gaps = shuffle(c.relax ? [.5, .5, .5, .5, .5, .5, .5, .25, .25, .75, .75, .75] : [.5, .5, .5, .5, .5, .5, .5, .5, .5, .25, .25, .25, .75, .75, .75]); for (let i = 0; i <= gaps.length; i++) { notes.push({ t: tt, l: irand(0, 2), st: 0 }); tt += gaps[i] || 0; }
    const songEnd = notes[notes.length - 1].t;
    if (!document.getElementById('tb-css')) document.head.append(h('style', { id: 'tb-css' }, `
.tb{position:absolute;inset:0;overflow:hidden;background:#120c1f;font-family:'Galmuri11','Galmuri Display',sans-serif;user-select:none;-webkit-user-select:none;touch-action:none;color:#fff}
.tb-cv{position:absolute;left:0;top:0;width:100%;height:100%;display:block}
.tb-tag{position:absolute;left:12px;top:10px;padding:5px 10px;border-radius:8px;background:rgba(10,8,22,.78);box-shadow:0 0 0 2px rgba(255,255,255,.16) inset;font-size:12px;line-height:1.3;pointer-events:none}
.tb-tag b{display:block;font-size:15px;color:#ffd36b}
.tb-miss{position:absolute;right:12px;top:10px;padding:6px 12px;border-radius:8px;background:rgba(10,8,22,.78);box-shadow:0 0 0 2px rgba(255,255,255,.16) inset;font-size:13px;pointer-events:none;text-align:center}
.tb-miss b{font-size:19px;color:#ffe08a;margin:0 2px}
.tb-miss div{display:flex;gap:5px;justify-content:center;margin-top:4px}
.tb-miss i{width:14px;height:14px;border-radius:50%;background:#2c2440;box-shadow:0 0 0 1px rgba(255,255,255,.18) inset}
.tb-miss i.x{background:#e0503a;box-shadow:0 0 6px rgba(224,80,58,.9)}
`));
    root.classList.add('tb');
    const cv = h('canvas', { class: 'tb-cv', width: W * 2, height: H * 2 }), g = cv.getContext('2d');
    const missB = h('b', null, '0'), pips = [], pipBox = h('div'); for (let i = 0; i < maxMiss; i++) { const d = h('i'); pips.push(d); pipBox.append(d); }
    root.append(cv, h('div', { class: 'tb-tag' }, h('b', null, '지력 노래연습장 · ' + M.name), '♪ ' + M.song), h('div', { class: 'tb-miss' }, '놓침 ', missB, '/ ' + maxMiss, pipBox));
    const mk = (w, hh) => { const k = document.createElement('canvas'); k.width = w * 2; k.height = hh * 2; const q = k.getContext('2d'); q.scale(2, 2); return [k, q]; };
    const FACES = {}; for (const f of ['idle', 'smug', 'sus', 'angry']) { const im = new Image(); im.src = BOSS_FACE[f]; FACES[f] = im; }
    let ds = 5 + mi * 53; const rr = () => { ds = (ds * 16807) % 2147483647; return (ds - 1) / 2147483646; };

    /* ---------- 배경 ---------- */
    const [bgC, q] = mk(W, H); { const gr = q.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, M.wall[0]); gr.addColorStop(1, M.wall[1]); q.fillStyle = gr; q.fillRect(0, 0, W, H);
      for (let i = 0; i < 150; i++) { q.fillStyle = M.tile[i % 3]; q.globalAlpha = .55; const s = 16 + Math.floor(rr() * 3) * 10; q.fillRect(Math.floor(rr() * W / 4) * 4, Math.floor(rr() * 400 / 4) * 4, s, s); } q.globalAlpha = 1;
      if (M.id === 'space') for (let i = 0; i < 90; i++) { q.fillStyle = `rgba(255,255,255,${.3 + rr() * .6})`; q.fillRect(rr() * W, rr() * 380, 2, 2); }
      if (M.id === 'ocean') { q.strokeStyle = 'rgba(120,240,255,.25)'; q.lineWidth = 3; for (let y = 60; y < 380; y += 46) { q.beginPath(); for (let x = 0; x <= W; x += 20) q.lineTo(x, y + Math.sin(x / 40 + y) * 8); q.stroke(); } }
      /* 바닥 · 소파 */
      q.fillStyle = 'rgba(0,0,0,.45)'; q.fillRect(0, 430, W, 118); q.fillStyle = 'rgba(255,255,255,.04)'; for (let x = 0; x < W; x += 60) q.fillRect(x, 430, 30, 118);
      for (const [x, w] of [[8, 200], [644, 200]]) { q.fillStyle = M.sofa; q.beginPath(); q.roundRect(x, 388, w, 70, 14); q.fill(); q.fillStyle = 'rgba(0,0,0,.25)'; q.fillRect(x, 440, w, 18); q.fillStyle = 'rgba(255,255,255,.1)'; q.fillRect(x + 8, 394, w - 16, 5); }
      /* 노래방 화면(왼쪽 위) */
      q.fillStyle = '#0a0a10'; q.beginPath(); q.roundRect(14, 64, 198, 118, 8); q.fill(); q.fillStyle = '#16213a'; q.fillRect(20, 70, 186, 106);
      /* 박자 판 */
      q.fillStyle = 'rgba(8,6,18,.88)'; q.fillRect(BL, 0, BR - BL, H); LX.forEach((x, l) => { q.fillStyle = 'rgba(255,255,255,.045)'; q.fillRect(x - 56, 0, 112, H); const g2 = q.createLinearGradient(0, 200, 0, HY); g2.addColorStop(0, 'rgba(255,255,255,0)'); g2.addColorStop(1, cols[l] + '33'); q.fillStyle = g2; q.fillRect(x - 56, 200, 112, HY - 200); });
      q.fillStyle = M.glow[0]; q.fillRect(BL, 0, 3, H); q.fillRect(BR - 3, 0, 3, H); q.fillStyle = '#F2BB66'; q.fillRect(BL, HY - 2, BR - BL, 4);
      /* 미러볼(오른쪽 위) */
      q.strokeStyle = '#888'; q.lineWidth = 2; q.beginPath(); q.moveTo(740, 0); q.lineTo(740, 78); q.stroke(); }
    const tambo = (x, y, r, col, a) => { g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = '#1a1420'; g.beginPath(); g.arc(0, 0, r + 4, 0, 7); g.fill(); g.fillStyle = col; g.beginPath(); g.arc(0, 0, r, 0, 7); g.fill(); g.fillStyle = '#fff6e0'; g.beginPath(); g.arc(0, 0, r - 8, 0, 7); g.fill(); g.fillStyle = 'rgba(0,0,0,.08)'; g.beginPath(); g.arc(3, 4, r - 14, 0, 7); g.fill();
      for (let i = 0; i < 6; i++) { const an = i * Math.PI / 3; g.fillStyle = '#ffd36b'; g.beginPath(); g.ellipse(Math.cos(an) * (r - 4), Math.sin(an) * (r - 4), 6, 4, an + Math.PI / 2, 0, 7); g.fill(); g.fillStyle = '#b8862a'; g.beginPath(); g.arc(Math.cos(an) * (r - 4), Math.sin(an) * (r - 4), 1.5, 0, 7); g.fill(); } g.restore(); };

    /* ---------- 상태(원래 판정 그대로) ---------- */
    let t = 0, miss = 0, hit = 0, combo = 0, best = 0, flash = [0, 0, 0], judge = '', jt = 0, won = 0, winT = 0, hop = 0, bossT = 0, bossF = 'idle', shake = 0; const fx = [];
    const show = () => { missB.textContent = String(miss); pips.forEach((d, i) => d.classList.toggle('x', i < miss)); }; show();
    const burst = (x, y, col) => { for (let i = 0; i < 10; i++) { const a = Math.random() * 6.283, v = 90 + Math.random() * 150; fx.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 60, t: 0, c: i % 2 ? col : '#FFFDF8' }); } };
    const bad = () => { miss++; combo = 0; judge = '놓침'; jt = .4; sfx.tap(); show(); bossF = miss >= maxMiss - 1 ? 'angry' : 'sus'; bossT = .7; shake = .18; if (miss >= maxMiss) c.fail(`박자를 ${maxMiss}번 놓쳤습니다.\n지부장의 애창곡이 엉망이 됐습니다.`); };
    const press = l => { if (c.over || won) return; flash[l] = .12; const nt = notes.find(q2 => !q2.st && q2.l === l && Math.abs(q2.t - t) < .17);
      if (nt) { nt.st = 1; hit++; combo++; best = Math.max(best, combo); judge = combo > 2 ? `${combo} 콤보` : '좋아요'; jt = .4; hop = .12; tone([523, 659, 784][l], .07, 'triangle', .06); tone(4200, .03, 'square', .012); burst(LX[l], HY, cols[l]); if (combo >= 5) { bossF = 'smug'; bossT = .8; } } else bad(); };
    c.on(window, 'keydown', e => { if (e.repeat) return; const l = { ArrowLeft: 0, KeyA: 0, ArrowDown: 1, KeyS: 1, ArrowRight: 2, KeyD: 2 }[e.code]; if (l != null) { e.preventDefault(); press(l); } });
    c.on(cv, 'pointerdown', e => { const r = cv.getBoundingClientRect(), x = (e.clientX - r.left) * W / r.width, l = LX.findIndex(s => Math.abs(s - x) < 60); if (l >= 0) press(l); });
    window.__toegun.tamb = { st: () => ({ t: +t.toFixed(3), miss, hit, combo, best, maxMiss, won, map: M.id, staff: sid, notes: notes.map(n => ({ t: +n.t.toFixed(3), l: n.l, st: n.st })) }), press };
    c.cleanup(() => { window.__tambLast = { miss, hit, best, won, total: notes.length, map: M.id, staff: sid }; delete window.__toegun.tamb; });

    c.frame(dt => {
      t += dt; jt = Math.max(0, jt - dt); hop = Math.max(0, hop - dt); bossT = Math.max(0, bossT - dt); shake = Math.max(0, shake - dt); if (won) winT += dt; if (c.over) return;
      if (!won) { for (const nt of notes) if (!nt.st && t - nt.t > .17) { nt.st = 2; bad(); if (c.over) return; }
        if (notes.every(q2 => q2.st)) { won = 1; winT = 0; judge = miss ? '완창!' : '완벽한 완창!'; jt = 9; sfx.ok(); bossF = 'smug'; bossT = 9; c.pause(true); c.after(1000, () => c.win()); } }
      const sx = shake > 0 ? (Math.floor(t * 40) % 2 ? 2 : -2) : 0; g.setTransform(2, 0, 0, 2, sx * 2, 0); g.drawImage(bgC, 0, 0, W, H);
      const beat = Math.floor(t * 4) % 2;
      /* 미러볼 · 조명 */
      { const bx = 740, by = 100; g.fillStyle = '#c8ccd8'; g.beginPath(); g.arc(bx, by, 24, 0, 7); g.fill(); for (let i = 0; i < 14; i++) { const a = i * .9 + t * 1.2, rx = Math.cos(a) * 20 * Math.cos(i), ry = Math.sin(i * 1.7) * 18; g.fillStyle = i % 3 ? 'rgba(255,255,255,.75)' : M.glow[i % 3]; g.fillRect(bx + rx - 2, by + ry - 2, 4, 4); }
        g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 7; i++) { const a = t * .7 + i * .9, x = 426 + Math.cos(a * (i % 2 ? 1 : -1.3)) * 400, y = 210 + Math.sin(a * 1.4 + i) * 170, gr = g.createRadialGradient(x, y, 0, x, y, 46); gr.addColorStop(0, M.glow[i % 3] + '55'); gr.addColorStop(1, M.glow[i % 3] + '00'); g.fillStyle = gr; if (x < BL - 20 || x > BR + 20) g.fillRect(x - 46, y - 46, 92, 92); } g.globalCompositeOperation = 'source-over'; }
      /* 노래방 화면: 제목 · 가사 진행 */
      { const pr = Math.max(0, Math.min(1, (t - 1.6) / (songEnd - 1.6))); g.fillStyle = M.glow[0]; g.font = "700 12px 'Galmuri11',sans-serif"; g.textBaseline = 'middle'; g.textAlign = 'center'; g.fillText('♪ ' + M.song, 113, 86);
        g.font = "700 11px 'Galmuri11',sans-serif"; M.ly.forEach((s, i) => { const y = 118 + i * 24, p = Math.max(0, Math.min(1, pr * 2 - i)), w = g.measureText(s).width, x0 = 113 - w / 2; g.textAlign = 'left'; g.fillStyle = '#e8ecf8'; g.fillText(s, x0, y); if (p > 0) { g.save(); g.beginPath(); g.rect(x0, y - 10, w * p, 20); g.clip(); g.fillStyle = M.glow[2]; g.fillText(s, x0, y); g.restore(); } });
        g.fillStyle = 'rgba(255,255,255,.2)'; g.fillRect(30, 164, 166, 4); g.fillStyle = M.glow[1]; g.fillRect(30, 164, 166 * pr, 4); g.textAlign = 'left'; }
      /* 지부장 열창(얼굴 그림은 그대로, 기울기 · 덧그림만) */
      { const f = bossT > 0 ? bossF : 'idle', im = FACES[f], bx = 112, by = 292, tilt = bossT > 0 && bossF !== 'smug' ? 0 : (beat ? .05 : -.05);
        g.fillStyle = 'rgba(255,240,200,.1)'; g.beginPath(); g.moveTo(bx - 20, 182); g.lineTo(bx + 20, 182); g.lineTo(bx + 92, 388); g.lineTo(bx - 92, 388); g.fill();
        if (im.complete && im.naturalWidth) { g.save(); g.translate(bx, by + 60); g.rotate(tilt); g.beginPath(); g.arc(0, -60, 68, 0, 7); g.closePath(); g.save(); g.clip(); g.drawImage(im, -72, -132, 144, 144); g.restore(); g.strokeStyle = f === 'angry' ? '#e0503a' : M.glow[0]; g.lineWidth = 4; g.beginPath(); g.arc(0, -60, 68, 0, 7); g.stroke(); g.restore(); }
        g.fillStyle = '#20202a'; g.fillRect(bx + 44, by + 30, 5, 74); g.fillStyle = '#3a3a48'; g.beginPath(); g.arc(bx + 46, by + 26, 10, 0, 7); g.fill(); g.fillStyle = '#8a8a98'; g.fillRect(bx + 40, by + 20, 12, 3);
        g.fillStyle = 'rgba(10,8,22,.8)'; g.beginPath(); g.roundRect(bx - 54, 364, 108, 22, 6); g.fill(); g.fillStyle = f === 'angry' ? '#ff8a7a' : '#ffe08a'; g.font = "700 12px 'Galmuri11',sans-serif"; g.textAlign = 'center'; g.fillText(f === 'angry' ? '지부장: 박자!!' : f === 'sus' ? '지부장: 음…?' : '지부장 열창 중 ♪', bx, 375); g.textAlign = 'left';
        if (f === 'idle' || f === 'smug') for (let i = 0; i < 3; i++) { const p = (t * .6 + i / 3) % 1; g.globalAlpha = 1 - p; g.fillStyle = M.glow[i % 3]; g.font = "700 18px sans-serif"; g.fillText('♪', bx + 58 + i * 12 + Math.sin(p * 6 + i) * 6, by - 20 - p * 60); g.globalAlpha = 1; } }
      /* 과녁 · 탬버린 */
      LX.forEach((x, l) => { flash[l] = Math.max(0, flash[l] - dt); const f = flash[l] > 0; g.strokeStyle = f ? '#FFFDF8' : cols[l]; g.lineWidth = f ? 6 : 4; g.beginPath(); g.arc(x, HY, 34, 0, 7); g.stroke(); g.fillStyle = f ? 'rgba(255,253,248,.35)' : 'rgba(255,255,255,.06)'; g.beginPath(); g.arc(x, HY, 31, 0, 7); g.fill();
        g.fillStyle = f ? '#FFFDF8' : cols[l]; g.font = "700 22px sans-serif"; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(['←', '↓', '→'][l], x, HY + 62); g.textAlign = 'left'; });
      for (const nt of notes) { if (nt.st) continue; const y = HY - (nt.t - t) * SPD; if (y < -40 || y > H + 40) continue; tambo(LX[nt.l], Math.round(y), 26, cols[nt.l], Math.sin(t * 6 + nt.t * 3) * .25); }
      for (let i = fx.length - 1; i >= 0; i--) { const p = fx[i]; p.t += dt; if (p.t > .45) { fx.splice(i, 1); continue; } p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 500 * dt; g.globalAlpha = 1 - p.t / .45; g.fillStyle = p.c; g.fillRect(p.x - 3, p.y - 3, 6, 6); g.globalAlpha = 1; }
      if (jt > 0) { g.font = "900 30px 'Galmuri11',sans-serif"; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 6; g.strokeStyle = '#120c1f'; g.strokeText(judge, 426, 96); g.fillStyle = judge === '놓침' ? '#ff6a55' : '#F2BB66'; g.fillText(judge, 426, 96); g.textAlign = 'left'; }
      /* 탬버린 치는 직원(오른쪽) */
      if (PARTS) { const fx0 = 744, fy = 532, dy = hop > 0 ? -5 : 0, lu = beat ? -3 : 0, ru = beat ? 0 : -3; g.fillStyle = 'rgba(0,0,0,.4)'; g.beginPath(); g.ellipse(fx0, fy + 1, 46, 8, 0, 0, 7); g.fill();
        g.setTransform(1, 0, 0, 1, sx * 2, 0); for (const [k, d] of [['l', lu], ['r', ru], ['u', beat ? -1 : 0]]) { const p = PARTS[k]; g.drawImage(p.c, Math.round(fx0 * 2 + p.x), Math.round(fy * 2 + p.y + (d + dy) * 2)); } g.setTransform(2, 0, 0, 2, sx * 2, 0);
        tambo(fx0 + 62, fy - 96 + dy * 2 + (beat ? -3 : 3), 20, '#F2BB66', (hop > 0 ? .5 : 0) + (beat ? .15 : -.15)); if (hop > 0) { g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = 2; for (const a of [-.6, 0, .6]) { g.beginPath(); g.moveTo(fx0 + 62 + Math.cos(a - .8) * 28, fy - 96 + Math.sin(a - .8) * 28); g.lineTo(fx0 + 62 + Math.cos(a - .8) * 38, fy - 96 + Math.sin(a - .8) * 38); g.stroke(); } } }
    });
  } });
