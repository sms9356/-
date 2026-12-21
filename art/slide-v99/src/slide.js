/* ==== 증명사진 퍼즐(slide) v9.9 리마스터 — 사진 장소 5곳 · 3×3 밀기 퍼즐(지부장 증명사진: 하늘색 배경 + BOSS_FACE 상반신) · 완성되면 사원증으로 발급 · 줄 선 동료 둘(사용자 전신 그림) · 창구 뒤 지부장(BOSS_FACE 상반신) ==== */
/* 규칙은 그대로: 빈칸 옆 조각을 누르면 빈칸으로 밀림(방향키: ← 는 빈칸 오른쪽 조각이 왼쪽으로) · 번호 순서대로 맞추면 성공 · 가만히 4초(완화 2.5초)면 되돌릴 조각이 반짝 · 36초
   바뀐 것(조금 어렵게): 보통에서 섞는 횟수 4번 → 6번(완화 3번 그대로)
   효과: 조각이 미끄러지며 잔상 · 멈출 때 먼지와 딸깍 · 제자리에 들어간 조각은 초록 테와 반짝임 · 연속으로 맞히면 '좋아!' · 반짝이는 힌트 조각 · 남은 5초 빨간 테두리
   · 완성: 이음새가 사라지며 사진이 하나로 · 카메라 플래시 · 사진이 사원증 카드에 붙고 '발급 완료' 도장 · 색종이 · 동료 점프 · 지부장 표정
   맵마다 스튜디오 조명 · 번호표 전광판 · 커피 김 · 스캐너 빛줄기 · 스탠드 불빛 */
const SLD_MAPS = [
  { id: 'studio', name: '사진관 스튜디오', bg: '#3a3440' },
  { id: 'issue', name: '사원증 발급 창구', bg: '#d4dbe2' },
  { id: 'hr', name: '인사팀 책상', bg: '#cdbf9e' },
  { id: 'scan', name: '복사실 스캐너', bg: '#c6c8cc' },
  { id: 'night', name: '야근 중 책상', bg: '#1a1e2c' }
];
const SLD_NAMES = { '02': '김병살', '03': '싱유', '04': '목츄리', '05': '라무', '06': '메루', '07': '김쿼카', '08': '한아련', '09': '이투', '10': '모나양' };
const SLD_SAY = ['제 사진도 찍어야 해요', '지부장님 사진이네?', '번호 순서대로!', '거의 다 됐다!', '빈칸 옆부터~', '사원증 언제 나와요?', '잘 나왔네요', '침착하게'];
const SLD_BAG = { map: -1 };
add({ id: 'slide', name: '증명사진 퍼즐', cmd: '조각을 밀어 지부장 사진을 맞춰라', hint: '빈칸 옆 조각을 누르면 밀립니다 · 번호 순서대로 · 막히면 반짝이는 조각', boss: '내 증명사진이 조각났더군. 맞춰 놓고 가게.', time: 36, lv: 2, icon: '🧩',
  setup(root, c) {
    const TST = window.__slideTest || null, W = 852, H = 548, PH = 430, PF = 540, MIX = c.relax ? 3 : TST && TST.orig ? 4 : TST && TST.moves ? TST.moves : 6, HINT = c.relax ? 2.5 : 4;
    let mi = TST && TST.map != null ? Math.max(0, SLD_MAPS.findIndex((m, i) => m.id === TST.map || i === TST.map)) : Math.floor(Math.random() * 5); if (!(TST && TST.map != null) && mi === SLD_BAG.map) mi = (mi + 1 + Math.floor(Math.random() * 4)) % 5; SLD_BAG.map = mi;
    const M = SLD_MAPS[mi], SIDS = Object.keys(SLD_NAMES), DARK = M.id === 'studio' || M.id === 'night';
    let sd = TST && TST.seed ? TST.seed : 0; const R = sd ? () => { sd = (sd * 16807) % 2147483647; return (sd - 1) / 2147483646; } : Math.random; if (sd) for (let k = 0; k < 4; k++) R();
    const rest = SIDS.slice(); for (let i = rest.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [rest[i], rest[j]] = [rest[j], rest[i]]; }
    const Q = [{ sid: rest[0], x: 670 }, { sid: rest[1], x: 789 }].map((o, i) => ({ ...o, i, j: 0, jv: 0, say: '', sayT: 0, mark: '', markT: 0 }));
    const PART = {}; for (const o of Q) staffParts(o.sid, PH, p => { PART[o.sid] = p; });
    /* 퍼즐 섞기(원래 방식: 빈칸이 바로 전 칸으로 되돌아가지 않게 무작위로 걸음) */
    const pos = [0, 1, 2, 3, 4, 5, 6, 7, 8]; let blank = 8;
    const adj = i => { const x = i % 3, y = (i / 3) | 0, o = []; if (x > 0) o.push(i - 1); if (x < 2) o.push(i + 1); if (y > 0) o.push(i - 3); if (y < 2) o.push(i + 3); return o; };
    let path = [8]; const mix = () => { for (let k = 0; k < 9; k++) pos[k] = k; blank = 8; path = [8]; let prev = -1; for (let i = 0; i < MIX; i++) { const o = adj(blank).filter(j => j !== prev), j = o[Math.floor(R() * o.length)]; pos[blank] = pos[j]; pos[j] = 8; prev = blank; blank = j; path.push(j); } };
    mix(); for (let k = 0; k < 5 && pos.every((v, j) => v === j); k++) mix();
    const FACES = {}; for (const f of ['idle', 'smug', 'shock', 'sus']) { const im = new Image(); im.src = BOSS_FACE[f] || BOSS_FACE.idle; FACES[f] = im; }
    /* 지부장 상반신: BOSS_FACE 원본(배경 없는 그림)을 그대로 두고, 그림 아래 셔츠를 그림 속 색으로 이어 그림 */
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
    let ds = 41 + mi * 97; const rr = () => { ds = (ds * 16807) % 2147483647; return (ds - 1) / 2147483646; };
    if (!document.getElementById('sld-css')) document.head.append(h('style', { id: 'sld-css' }, `
.sld{position:absolute;inset:0;overflow:hidden;background:#3a3440;font-family:'Galmuri11','Galmuri Display',sans-serif;user-select:none;-webkit-user-select:none;touch-action:none;color:#fff}
.sld-cv{position:absolute;left:0;top:0;width:100%;height:100%;display:block;cursor:pointer}
.sld-vig{position:absolute;inset:0;pointer-events:none;background:radial-gradient(ellipse at 35% 50%,rgba(0,0,0,0) 52%,rgba(12,10,16,.42) 100%)}
.sld-vig.hurry{animation:sldHurry .8s ease-in-out infinite alternate}
@keyframes sldHurry{from{box-shadow:inset 0 0 0 0 rgba(255,40,40,0)}to{box-shadow:inset 0 0 70px 10px rgba(255,40,40,.55)}}
.sld-flash{position:absolute;inset:0;pointer-events:none;opacity:0;background:#fff;transition:opacity .45s}
.sld-tag{position:absolute;left:12px;top:10px;padding:5px 10px;border-radius:8px;background:rgba(16,14,12,.74);box-shadow:0 0 0 2px rgba(255,255,255,.14) inset;font-size:12px;line-height:1.3;pointer-events:none}
.sld-tag b{display:block;font-size:15px;color:#ffd36b}
.sld-st{position:absolute;right:12px;top:10px;padding:7px 12px;border-radius:10px;background:rgba(16,14,12,.74);box-shadow:0 0 0 2px rgba(255,255,255,.14) inset;font-size:13px;pointer-events:none}
.sld-st.hot{background:rgba(160,110,10,.9);color:#fff6c8;box-shadow:0 0 0 2px #ffd36b inset,0 0 14px rgba(255,211,107,.8)}
.sld-st.ok{background:rgba(30,120,60,.92);color:#eaffe8;box-shadow:0 0 0 2px #8affa0 inset,0 0 14px rgba(120,255,150,.7)}
`));
    root.classList.add('sld'); root.style.background = M.bg;
    const cv = h('canvas', { class: 'sld-cv', width: W * 2, height: H * 2 }), g = cv.getContext('2d'), flashEl = h('div', { class: 'sld-flash' }), vigEl = h('div', { class: 'sld-vig' }), stEl = h('div', { class: 'sld-st' }, '맞은 조각 0/8');
    root.append(cv, vigEl, flashEl, h('div', { class: 'sld-tag' }, h('b', null, M.name), `지부장 증명사진 · 섞인 횟수 ${MIX}`), stEl);
    const mk = (w, hh) => { const k = document.createElement('canvas'); k.width = w * 2; k.height = hh * 2; const q = k.getContext('2d'); q.scale(2, 2); return [k, q]; };
    const F = (q, px, wt) => { q.font = `${wt || 700} ${px}px 'Galmuri11',sans-serif`; };
    const glowC = (() => { const [k, q] = mk(64, 64), gr = q.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,255,255,.9)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); q.fillStyle = gr; q.fillRect(0, 0, 64, 64); return k; })();
    const dustC = (() => { const [k, q] = mk(64, 64), gr = q.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(230,224,210,.6)'); gr.addColorStop(1, 'rgba(230,224,210,0)'); q.fillStyle = gr; q.fillRect(0, 0, 64, 64); return k; })();

    /* ---------- 판 치수 ---------- */
    const CS = 116, BX = 92, BY = 104, BW = CS * 3, cellXY = i => [BX + (i % 3) * CS, BY + ((i / 3) | 0) * CS];
    /* 증명사진(348×348): 하늘색 배경 + 지부장 상반신 — 그림이 늦게 오면 나중에 만듦 */
    let photoC = null; const makePhoto = () => { if (photoC) return photoC; const im = FACES.smug; if (!(im && im.complete && im.naturalWidth)) return null; const bu = mkBust(im, 236, 120), [k, q] = mk(BW, BW);
      const bg = q.createLinearGradient(0, 0, 0, BW); bg.addColorStop(0, '#d8eaf8'); bg.addColorStop(1, '#8fb8de'); q.fillStyle = bg; q.fillRect(0, 0, BW, BW); const rg = q.createRadialGradient(BW / 2, BW * .38, 20, BW / 2, BW * .38, BW * .7); rg.addColorStop(0, 'rgba(255,255,255,.45)'); rg.addColorStop(1, 'rgba(255,255,255,0)'); q.fillStyle = rg; q.fillRect(0, 0, BW, BW);
      q.drawImage(bu.c, BW / 2 - 118 - bu.x, 34, bu.w, bu.h); q.fillStyle = 'rgba(255,255,255,.08)'; q.fillRect(0, 0, BW, 6); return photoC = k; };
    /* 배경 한 장 */
    const bgC = (() => { const [k, q] = mk(W, H), G2 = (y0, y1, cols) => { const gr = q.createLinearGradient(0, y0, 0, y1); cols.forEach((cc, i) => gr.addColorStop(i / (cols.length - 1), cc)); return gr; };
      const WALL = { studio: ['#4a4252', '#2a2430'], issue: ['#e4e8ee', '#c4ccd6'], hr: ['#e2d8c0', '#c8b894'], scan: ['#d8dadc', '#b4b8be'], night: ['#242a3c', '#151926'] }[M.id];
      q.fillStyle = G2(0, H, WALL); q.fillRect(0, 0, W, H);
      /* 왼쪽 작업면(책상 · 받침) */
      const DESK = { studio: ['#5a4e3e', '#3a3228'], issue: ['#9aa4b0', '#6e7884'], hr: ['#a8865a', '#7a5e3c'], scan: ['#e8eaec', '#a8acb2'], night: ['#3a3230', '#221c1a'] }[M.id];
      q.fillStyle = G2(60, H, DESK); q.beginPath(); q.roundRect(40, 60, 560, H, 18); q.fill(); q.fillStyle = 'rgba(255,255,255,.08)'; q.fillRect(52, 66, 536, 3);
      if (M.id === 'hr') { q.strokeStyle = 'rgba(255,255,255,.12)'; q.lineWidth = 1; for (let x = 60; x < 590; x += 24) { q.beginPath(); q.moveTo(x, 70); q.lineTo(x, H); q.stroke(); } for (let y = 76; y < H; y += 24) { q.beginPath(); q.moveTo(52, y); q.lineTo(588, y); q.stroke(); } q.fillStyle = '#3a6a4a'; q.globalAlpha = .25; q.fillRect(56, 70, 528, 470); q.globalAlpha = 1; }
      if (M.id === 'scan') { q.fillStyle = '#2a2e36'; q.beginPath(); q.roundRect(56, 70, 528, 470, 10); q.fill(); q.fillStyle = '#3e4a58'; q.fillRect(70, 84, 500, 446); }
      /* 오른쪽 벽 소품 */
      if (M.id === 'studio') { q.fillStyle = '#6a8fb8'; q.fillRect(640, 30, 180, 200); q.fillStyle = G2(30, 230, ['#9cc2e6', '#6a8fb8']); q.fillRect(646, 36, 168, 188); q.fillStyle = '#4a3c2e'; q.fillRect(632, 22, 196, 9); }
      else if (M.id === 'issue') { q.fillStyle = '#2a3440'; q.fillRect(650, 52, 170, 36); q.fillStyle = '#fff'; F(q, 15, 900); q.textAlign = 'center'; q.fillText('사원증 발급', 735, 76); q.fillStyle = '#1a1e24'; q.fillRect(660, 94, 150, 42); }
      else if (M.id === 'hr') { q.fillStyle = '#f4efe2'; q.fillRect(650, 40, 160, 110); q.fillStyle = '#3a3340'; F(q, 12, 900); q.textAlign = 'center'; q.fillText('이달의 신입사원', 730, 64); for (let i = 0; i < 4; i++) { q.fillStyle = ['#9cc2e6', '#f2c4a0', '#b8e0b0', '#e8b8d0'][i]; q.fillRect(664 + i * 36, 78, 28, 36); q.fillStyle = 'rgba(0,0,0,.25)'; q.beginPath(); q.arc(678 + i * 36, 92, 7, 0, 7); q.fill(); q.fillRect(670 + i * 36, 100, 16, 14); } }
      else if (M.id === 'scan') { q.fillStyle = '#eceef2'; q.beginPath(); q.roundRect(650, 60, 170, 140, 10); q.fill(); q.strokeStyle = '#5a5e68'; q.lineWidth = 2; q.stroke(); q.fillStyle = '#2a2e36'; q.fillRect(666, 76, 138, 40); q.fillStyle = '#8affa0'; F(q, 11, 900); q.textAlign = 'center'; q.fillText('사진 스캔 대기', 735, 100); }
      else { q.fillStyle = '#0a0e1c'; q.fillRect(640, 30, 190, 150); for (let i = 0; i < 10; i++) { const x = 646 + rr() * 170, w2 = 14 + rr() * 22, top = 70 + rr() * 80; q.fillStyle = '#121830'; q.fillRect(x, top, w2, 178 - top); q.fillStyle = 'rgba(255,214,140,.6)'; for (let yy = top + 5; yy < 174; yy += 9) for (let xx = x + 3; xx < x + w2 - 3; xx += 6) if (rr() < .3) q.fillRect(xx, yy, 2.4, 3.4); } q.strokeStyle = '#3a4058'; q.lineWidth = 5; q.strokeRect(640, 30, 190, 150); }
      /* 퍼즐 받침(판 테두리) */
      q.fillStyle = 'rgba(0,0,0,.35)'; q.beginPath(); q.roundRect(BX - 14, BY - 8, BW + 34, BW + 34, 14); q.fill();
      q.fillStyle = G2(BY - 18, BY + BW + 18, ['#f4efe4', '#d8cfbc']); q.beginPath(); q.roundRect(BX - 18, BY - 18, BW + 36, BW + 36, 14); q.fill(); q.strokeStyle = '#6a5e48'; q.lineWidth = 2.5; q.stroke();
      q.fillStyle = '#1c1a20'; q.fillRect(BX - 2, BY - 2, BW + 4, BW + 4);
      q.fillStyle = '#6a5e48'; F(q, 10, 700); q.textAlign = 'center'; q.fillText('증명사진 3×4 · 지력상사 인사팀', BX + BW / 2, BY + BW + 14);
      /* 완성본 카드 */
      q.fillStyle = 'rgba(0,0,0,.3)'; q.fillRect(478, 116, 118, 158); q.fillStyle = '#fbfaf6'; q.save(); q.translate(536, 192); q.rotate(.04); q.fillRect(-60, -78, 120, 156); q.restore();
      return k; })();
    const counterC = (() => { const [k, q] = mk(250, 300); const gr = q.createLinearGradient(0, 0, 0, 300); gr.addColorStop(0, DARK ? '#3a4058' : '#8a96a6'); gr.addColorStop(1, DARK ? '#262a3c' : '#6a7686'); q.fillStyle = gr; q.fillRect(0, 10, 250, 290); q.fillStyle = DARK ? '#4a5070' : '#b8c2ce'; q.fillRect(0, 0, 250, 12);
      q.fillStyle = 'rgba(255,255,255,.08)'; for (let x = 8; x < 250; x += 10) q.fillRect(x, 16, 3, 284); q.fillStyle = '#f4f0e6'; q.fillRect(140, 34, 82, 22); q.fillStyle = '#3a3340'; F(q, 11, 900); q.textAlign = 'center'; q.fillText('지부장 지피티', 181, 49); return k; })();

    /* ---------- 상태 ---------- */
    let st = 'play', t = 0, endT = 0, moves = 0, idle = 0, hintV = -1, lastFit = -1, streak = 0, shk = 0, OX = 0, OY = 0, sayCD = 1.8, hurry = false, lastSt = '';
    const A = []; for (let v = 0; v < 8; v++) { const [x, y] = cellXY(pos.indexOf(v)); A.push({ x, y, fitT: 0, trail: [] }); }
    const pops = [], sparks = [], dust = [], conf = [], amb = [];
    for (let i = 0; i < 24; i++) amb.push({ x: Math.random() * W, y: Math.random() * H, ph: Math.random() * 6, v: 6 + Math.random() * 12 });
    const fitN = () => pos.reduce((n, v, j) => n + (v === j && v < 8 ? 1 : 0), 0);
    const setSt = (s, cl) => { const k = s + '|' + (cl || ''); if (k === lastSt) return; lastSt = k; stEl.textContent = s; stEl.className = 'sld-st' + (cl ? ' ' + cl : ''); };
    const pop = (s, x, y, col, sz) => pops.push({ s, x, y, t: 0, col: col || '#fff', sz: sz || 22 });
    const burst = (x, y, n, col) => { for (let i = 0; i < n; i++) { const a = Math.random() * Math.PI * 2, sp = 50 + Math.random() * 120; sparks.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 30, t: 0, life: .55, col }); } };
    const finish = () => { st = 'won'; endT = 0; c.pause(true); setSt('발급 완료!', 'ok'); hintV = -1; sfx.ok(); c.after(380, () => { flashEl.style.transition = 'none'; flashEl.style.opacity = '1'; tone(1800, .05, 'square', .05); requestAnimationFrame(() => { flashEl.style.transition = 'opacity .45s'; flashEl.style.opacity = '0'; }); });
      c.after(700, () => { tone(784, .12, 'triangle', .05); c.after(120, () => tone(1046, .18, 'triangle', .05)); }); for (const o of Q) { o.jv = 140; o.mark = '♪'; o.markT = 2; } c.after(1400, () => c.win()); };
    function move(i) { if (st !== 'play' || c.over || !adj(blank).includes(i)) return; const v = pos[i]; pos[blank] = v; pos[i] = 8; const to = blank; blank = i; idle = 0; hintV = -1; moves++;
      if (path.length > 1 && path[path.length - 2] === i) path.pop(); else path.push(i); sfx.tap(); tone(520 + (to % 3) * 60, .03, 'square', .025);
      if (to === v) { A[v].fitT = 1; streak++; const [x, y] = cellXY(to); burst(x + CS / 2, y + CS / 2, 10, '#a8ffb8'); pop(streak >= 2 ? '좋아!' : '딱!', x + CS / 2, y + 30, '#a8ffb8', streak >= 2 ? 24 : 20); tone(988, .06, 'triangle', .04); } else streak = 0;
      if (pos.every((p, j) => p === j)) finish(); }
    c.on(window, 'keydown', e => { const d = { ArrowLeft: 1, ArrowRight: -1, ArrowUp: 3, ArrowDown: -3 }[e.code]; if (!d) return; e.preventDefault(); const j = blank + d; if (j < 0 || j > 8) return; if (Math.abs(d) === 1 && ((j / 3) | 0) !== ((blank / 3) | 0)) return; move(j); });
    c.on(cv, 'pointerdown', e => { const [x, y] = pt(e, root); const cx = Math.floor((x - BX) / CS), cy = Math.floor((y - BY) / CS); if (cx < 0 || cx > 2 || cy < 0 || cy > 2) return; e.preventDefault(); move(cy * 3 + cx); });
    c.every(500, () => { if (st !== 'play' || c.over) return; idle += .5; if (idle >= HINT && path.length > 1) { const v = pos[path[path.length - 2]]; if (v < 8 && hintV !== v) { hintV = v; tone(1320, .04, 'sine', .02); } } });
    window.__toegun.slide = { st: () => ({ st, pos: pos.slice(), blank, moves, fit: fitN(), t: +t.toFixed(2), map: M.id, mix: MIX, hint: hintV, path: path.slice() }) };
    c.cleanup(() => { window.__slideLast = { st, pos: pos.slice(), moves, fit: fitN(), map: M.id, mix: MIX, relax: !!c.relax, t: +t.toFixed(2) }; delete window.__toegun.slide; });

    /* ---------- 그리기 도구 ---------- */
    const person = (P2, fx, foot, lift) => { if (!P2) return; g.save(); g.setTransform(1, 0, 0, 1, Math.round(OX * 2), Math.round(OY * 2)); const ox = Math.round(fx * 2), oy = Math.round((foot - lift) * 2); g.drawImage(P2.l.c, ox + P2.l.x, oy + P2.l.y); g.drawImage(P2.r.c, ox + P2.r.x, oy + P2.r.y); g.drawImage(P2.u.c, ox + P2.u.x, oy + P2.u.y); g.restore(); };
    const bubble = (s, x, y) => { F(g, 13, 900); const w = g.measureText(s).width + 20; x = Math.max(w / 2 + 6, Math.min(W - w / 2 - 6, x)); g.fillStyle = '#fffdf6'; g.strokeStyle = '#1d1b22'; g.lineWidth = 2.4; g.beginPath(); g.roundRect(x - w / 2, y - 15, w, 30, 10); g.fill(); g.stroke(); g.fillStyle = '#1d1b22'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(s, x, y + 1); g.textBaseline = 'alphabetic'; };
    const tileAt = (v, x, y, al) => { const ph = makePhoto(), s2 = CS - 4, sx = (v % 3) * CS, sy = ((v / 3) | 0) * CS; g.globalAlpha = al; g.fillStyle = 'rgba(0,0,0,.45)'; g.fillRect(x + 5, y + 7, s2, s2);
      if (ph) g.drawImage(ph, sx * 2, sy * 2, CS * 2, CS * 2, x + 2, y + 2, s2, s2); else { g.fillStyle = '#9cc2e6'; g.fillRect(x + 2, y + 2, s2, s2); }
      g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(x + 2, y + 2, s2, 3); g.fillRect(x + 2, y + 2, 3, s2); g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(x + 2, y + s2 - 1, s2, 3); g.fillRect(x + s2 - 1, y + 2, 3, s2);
      g.fillStyle = 'rgba(20,18,24,.78)'; g.beginPath(); g.arc(x + 20, y + 20, 13, 0, 7); g.fill(); g.fillStyle = '#fff'; F(g, 15, 900); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(String(v + 1), x + 20, y + 21); g.textBaseline = 'alphabetic'; g.globalAlpha = 1; };

    c.frame(dt => {
      t += dt; if (st !== 'play') endT += dt;
      /* 조각 움직임 */
      for (let v = 0; v < 8; v++) { const a = A[v], [tx, ty] = cellXY(pos.indexOf(v)), was = Math.hypot(tx - a.x, ty - a.y); const k = Math.min(1, dt * 16); a.x += (tx - a.x) * k; a.y += (ty - a.y) * k; const now = Math.hypot(tx - a.x, ty - a.y);
        if (was > 1) { a.trail.unshift([a.x, a.y]); if (a.trail.length > 4) a.trail.pop(); } else a.trail.length = 0;
        if (was > 3 && now <= 3) { a.x = tx; a.y = ty; shk = Math.max(shk, 1.2); for (let i = 0; i < 5; i++) dust.push({ x: tx + CS / 2 + (Math.random() - .5) * CS, y: ty + CS - 4, vx: (Math.random() - .5) * 80, vy: -10 - Math.random() * 30, r: 6 + Math.random() * 6, t: 0, life: .45 }); }
        a.fitT = Math.max(0, a.fitT - dt * 1.4); }
      shk = Math.max(0, shk - dt * 10); OX = shk ? (Math.random() - .5) * shk * 2 : 0; OY = shk ? (Math.random() - .5) * shk : 0;
      for (const o of Q) { if (o.jv || o.j) { o.jv -= 600 * dt; o.j += o.jv * dt; if (o.j <= 0) { o.j = 0; o.jv = st === 'won' && endT < 1 ? 110 + Math.random() * 30 : 0; } } o.sayT = Math.max(0, o.sayT - dt); o.markT = Math.max(0, o.markT - dt); }
      const fit = fitN(); if (fit !== lastFit) { lastFit = fit; } if (st === 'play') setSt(`맞은 조각 ${fit}/8` + (hintV >= 0 ? ' · 반짝이는 조각!' : ''), fit >= 6 || hintV >= 0 ? 'hot' : '');
      sayCD -= dt; if (st === 'play' && sayCD <= 0) { sayCD = 2.6 + Math.random() * 1.4; const o = Q[Math.floor(Math.random() * 2)]; o.say = fit >= 6 ? '거의 다 됐다!' : hintV >= 0 ? '반짝이는 거 눌러봐' : SLD_SAY[Math.floor(Math.random() * SLD_SAY.length)]; o.sayT = 1.7; }
      const hu = st === 'play' && t > 31; if (hu !== hurry) { hurry = hu; vigEl.className = 'sld-vig' + (hu ? ' hurry' : ''); }

      /* ---- 그리기 ---- */
      g.setTransform(2, 0, 0, 2, OX * 2, OY * 2); g.drawImage(bgC, 0, 0, W, H);
      /* 맵마다 움직이는 것 */
      if (M.id === 'studio') { for (const [x, a0] of [[620, .4], [40, -.4]]) { g.save(); g.globalAlpha = .1 + .04 * Math.sin(t * 2 + x); g.fillStyle = '#fff6e0'; g.beginPath(); g.moveTo(x, 0); g.lineTo(x + 140 * Math.sign(a0 + .01) * -1 + 300, H); g.lineTo(x - 140 + 120 * Math.sign(a0), H); g.closePath(); g.fill(); g.restore(); } g.globalAlpha = .85; g.drawImage(glowC, 600, -20, 70, 70); g.drawImage(glowC, 10, -20, 70, 70); g.globalAlpha = 1; }
      else if (M.id === 'issue') { g.fillStyle = '#ff6a4a'; F(g, 26, 900); g.textAlign = 'center'; g.fillText(String(100 + Math.floor(t / 3)).padStart(4, '0'), 735, 125); }
      else if (M.id === 'hr') { g.fillStyle = 'rgba(0,0,0,.25)'; g.beginPath(); g.ellipse(556, 508, 36, 9, 0, 0, 7); g.fill(); g.fillStyle = '#f7f2e6'; g.strokeStyle = '#4a3c2e'; g.lineWidth = 2; g.beginPath(); g.ellipse(552, 503, 33, 9, 0, 0, 7); g.fill(); g.stroke(); g.lineWidth = 5; g.beginPath(); g.arc(577, 482, 9, -1.4, 1.4); g.stroke(); g.lineWidth = 2; g.beginPath(); g.moveTo(530, 466); g.lineTo(534, 496); g.quadraticCurveTo(552, 506, 570, 496); g.lineTo(574, 466); g.closePath(); g.fill(); g.stroke(); g.beginPath(); g.ellipse(552, 466, 22, 7, 0, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#6a3a20'; g.beginPath(); g.ellipse(552, 467, 18, 5, 0, 0, 7); g.fill(); g.strokeStyle = 'rgba(255,255,255,.45)'; g.lineWidth = 2; for (let i = 0; i < 3; i++) { g.beginPath(); const x0 = 543 + i * 9; g.moveTo(x0, 458); g.bezierCurveTo(x0 + Math.sin(t * 2 + i) * 6, 442, x0 - Math.sin(t * 2 + i) * 6, 426, x0 + Math.sin(t * 3 + i) * 4, 408); g.stroke(); } }
      else if (M.id === 'scan') { g.fillStyle = `rgba(138,255,160,${.35 + .35 * Math.sin(t * 5)})`; g.beginPath(); g.arc(790, 134, 5, 0, 7); g.fill(); }
      else { g.save(); g.globalAlpha = .15 + .015 * Math.sin(t * 9); g.fillStyle = '#ffe2a0'; g.beginPath(); g.moveTo(506, 76); g.lineTo(560, 88); g.lineTo(560, H); g.lineTo(40, H); g.closePath(); g.fill(); g.restore(); g.lineCap = 'round'; g.strokeStyle = '#1a1c24'; g.lineWidth = 9; g.beginPath(); g.moveTo(584, H); g.lineTo(588, 190); g.lineTo(546, 66); g.stroke(); g.strokeStyle = '#8a90a4'; g.lineWidth = 5; g.stroke(); g.lineCap = 'butt'; g.fillStyle = '#c8503a'; g.strokeStyle = '#1a1c24'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(530, 48); g.lineTo(562, 56); g.lineTo(572, 92); g.lineTo(494, 74); g.closePath(); g.fill(); g.stroke(); g.globalAlpha = .9; g.drawImage(glowC, 500, 66, 64, 34); g.globalAlpha = 1; for (const p of amb) { const a = .3 + .7 * Math.max(0, Math.sin(t * 2 + p.ph)); g.fillStyle = `rgba(255,220,150,${a * .7})`; g.fillRect(646 + (p.x % 180), 60 + (p.y % 110), 2, 2); } }
      /* 완성본 카드 */
      { const ph = makePhoto(); g.save(); g.translate(536, 192); g.rotate(.04); if (ph) g.drawImage(ph, -52, -70, 104, 104); g.fillStyle = '#3a3340'; F(g, 12, 900); g.textAlign = 'center'; g.fillText('완성본', 0, 54); F(g, 9, 700); g.fillStyle = '#7a7080'; g.fillText('번호 순서대로', 0, 68); g.restore(); }
      /* 지부장(창구 뒤) · 동료 줄 */
      { const face = st === 'won' ? 'smug' : fit >= 6 ? 'shock' : t > 12 && fit < 3 ? 'sus' : 'idle', bu = bustOf(FACES[face], face, 112, 76); if (bu) g.drawImage(bu.c, 740 - 56 - bu.x, 142, bu.w, bu.h); }
      g.drawImage(counterC, 610, 262, 250, 300);
      for (const o of Q) person(PART[o.sid], o.x, PF, Math.round(o.j));
      for (const o of Q) { if (o.sayT > 0 && st === 'play') bubble(o.say, o.x, 300 - o.j - o.i * 34); if (o.markT > 0) { F(g, 24, 900); g.textAlign = 'center'; g.lineWidth = 5; g.strokeStyle = '#141210'; g.strokeText(o.mark, o.x + 34, 330 - o.j); g.fillStyle = '#ffd36b'; g.fillText(o.mark, o.x + 34, 330 - o.j); } }
      /* 판: 빈칸 · 조각 */
      { const [bx2, by2] = cellXY(blank); if (st === 'play') { g.fillStyle = '#0e0c12'; g.fillRect(bx2 + 2, by2 + 2, CS - 4, CS - 4); g.strokeStyle = 'rgba(255,255,255,.08)'; g.setLineDash([6, 5]); g.lineWidth = 2; g.strokeRect(bx2 + 8, by2 + 8, CS - 16, CS - 16); g.setLineDash([]); }
        const merge = st === 'won' ? Math.min(1, endT / .35) : 0;
        for (let v = 0; v < 8; v++) { const a = A[v]; for (const [i, tr] of a.trail.entries()) { if (!i) continue; tileAt(v, tr[0], tr[1], .18 / i); } tileAt(v, a.x, a.y, 1); }
        for (let v = 0; v < 8; v++) { const a = A[v], fitNow = pos.indexOf(v) === v; if (st === 'play' && fitNow) { g.strokeStyle = `rgba(120,255,150,${.45 + .5 * a.fitT})`; g.lineWidth = 2.5 + a.fitT * 3; g.strokeRect(a.x + 3.5, a.y + 3.5, CS - 7, CS - 7); }
          if (v === hintV && st === 'play') { const p2 = .5 + .5 * Math.sin(t * 10); g.strokeStyle = `rgba(255,214,110,${.6 + .4 * p2})`; g.lineWidth = 5; g.strokeRect(a.x + 4, a.y + 4, CS - 8, CS - 8); g.globalAlpha = .25 + .25 * p2; g.drawImage(glowC, a.x - 10, a.y - 10, CS + 20, CS + 20); g.globalAlpha = 1; } }
        if (M.id === 'scan' && st === 'play') { const yy = BY + ((t * 110) % BW); g.fillStyle = 'rgba(140,255,170,.1)'; g.fillRect(BX, Math.max(BY, yy - 20), BW, Math.min(20, yy - BY)); g.fillStyle = 'rgba(190,255,205,.5)'; g.fillRect(BX, yy, BW, 2); }
        /* 완성: 이음새가 사라지며 한 장으로 → 줄어들며 사원증 사진칸으로 */
        if (st === 'won') { const ph = makePhoto(), k = Math.max(0, Math.min(1, (endT - .45) / .4)), e = k * k * (3 - 2 * k), CX = BX + BW / 2, CY = BY + BW / 2 + 6, cw = 236, ch = 336, pic = 172, px = BX + (CX - pic / 2 - BX) * e, py = BY + (CY - ch / 2 + 62 - BY) * e, ps = BW + (pic - BW) * e;
          if (k > 0) { g.globalAlpha = e; g.fillStyle = '#1c1a20'; g.fillRect(BX - 2, BY - 2, BW + 4, BW + 4); g.fillStyle = 'rgba(0,0,0,.45)'; g.beginPath(); g.roundRect(CX - cw / 2 + 5, CY - ch / 2 + 7, cw, ch, 12); g.fill(); g.fillStyle = '#fbfaf6'; g.beginPath(); g.roundRect(CX - cw / 2, CY - ch / 2, cw, ch, 12); g.fill();
            g.fillStyle = '#1f3c6e'; g.fillRect(CX - cw / 2, CY - ch / 2 + 14, cw, 36); g.fillStyle = '#fff'; F(g, 16, 900); g.textAlign = 'center'; g.fillText('JIRYEOK 지력상사', CX, CY - ch / 2 + 38);
            g.fillStyle = '#1d1b22'; F(g, 22, 900); g.fillText('지피티', CX, CY + ch / 2 - 62); F(g, 13, 700); g.fillStyle = '#5a5060'; g.fillText('지부장', CX, CY + ch / 2 - 40); g.fillStyle = '#c8a050'; g.fillRect(CX - cw / 2 + 18, CY + ch / 2 - 24, cw - 36, 5); }
          g.globalAlpha = merge; if (ph) g.drawImage(ph, px, py, ps, ps); else { g.fillStyle = '#9cc2e6'; g.fillRect(px, py, ps, ps); } g.globalAlpha = 1;
          if (k >= 1 && endT < 1.4) { const q2 = (endT - .85) / .5, xx = CX - cw / 2 - 60 + q2 * (cw + 120); g.save(); g.beginPath(); g.roundRect(CX - cw / 2, CY - ch / 2, cw, ch, 12); g.clip(); g.globalAlpha = .45; g.fillStyle = '#fff'; g.beginPath(); g.moveTo(xx, CY - ch / 2); g.lineTo(xx + 34, CY - ch / 2); g.lineTo(xx - 30, CY + ch / 2); g.lineTo(xx - 64, CY + ch / 2); g.closePath(); g.fill(); g.restore(); }
          if (endT > .95) { const k2 = Math.min(1, (endT - .95) / .12); g.save(); g.translate(374, 398); g.rotate(-.18); g.scale(1.6 - .6 * k2, 1.6 - .6 * k2); g.globalAlpha = k2; g.strokeStyle = '#c8302a'; g.lineWidth = 5; g.beginPath(); g.arc(0, 0, 52, 0, 7); g.stroke(); g.lineWidth = 2; g.beginPath(); g.arc(0, 0, 44, 0, 7); g.stroke(); F(g, 18, 900); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#c8302a'; g.fillText('발급', 0, -10); g.fillText('완료', 0, 12); g.restore(); g.textBaseline = 'alphabetic'; }
          if (endT > .4 && endT < .5 && conf.length < 60) for (let i = 0; i < 60; i++) conf.push({ x: 300 + (Math.random() - .5) * 200, y: 240, vx: (Math.random() - .5) * 420, vy: -200 - Math.random() * 220, r: Math.random() * 6, vr: (Math.random() - .5) * 12, t: 0, c: ['#ffd36b', '#8affa0', '#9ad0ff', '#ff9ab0', '#fff'][i % 5] }); } }
      /* 먼지 · 불꽃 · 색종이 · 글자 */
      for (let i = dust.length - 1; i >= 0; i--) { const p = dust[i]; p.t += dt; if (p.t > p.life) { dust.splice(i, 1); continue; } p.x += p.vx * dt; p.y += p.vy * dt; const k = p.t / p.life, r = p.r * (1 + k * 1.5); g.globalAlpha = .5 * (1 - k); g.drawImage(dustC, p.x - r, p.y - r, r * 2, r * 2); } g.globalAlpha = 1;
      for (const col of ['#a8ffb8', '#ffe9a8']) { g.fillStyle = col; g.beginPath(); for (let i = sparks.length - 1; i >= 0; i--) { const p = sparks[i]; if ((p.col || '#ffe9a8') !== col) continue; const s2 = 3 * (1 - p.t / p.life); g.rect(p.x - s2, p.y - .8, s2 * 2, 1.6); g.rect(p.x - .8, p.y - s2, 1.6, s2 * 2); } g.fill(); }
      for (let i = sparks.length - 1; i >= 0; i--) { const p = sparks[i]; p.t += dt; if (p.t > p.life) { sparks.splice(i, 1); continue; } p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 180 * dt; }
      for (let i = conf.length - 1; i >= 0; i--) { const p = conf[i]; p.t += dt; if (p.t > 2) { conf.splice(i, 1); continue; } p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 420 * dt; p.vx *= 1 - dt; p.r += p.vr * dt; g.save(); g.translate(p.x, p.y); g.rotate(p.r); g.fillStyle = p.c; g.fillRect(-4, -2.5, 8, 5); g.restore(); }
      for (let i = pops.length - 1; i >= 0; i--) { const p = pops[i]; p.t += dt; if (p.t > .8) { pops.splice(i, 1); continue; } const k = Math.min(1, p.t / .12); F(g, p.sz * (1.3 - .3 * k), 900); g.textAlign = 'center'; g.lineWidth = 5; g.strokeStyle = '#141210'; g.globalAlpha = Math.max(0, 1 - p.t / .8); const yy = p.y - p.t * 40; g.strokeText(p.s, p.x, yy); g.fillStyle = p.col; g.fillText(p.s, p.x, yy); g.globalAlpha = 1; }
      g.textAlign = 'left';
    });
  } });
