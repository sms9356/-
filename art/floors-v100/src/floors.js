/* ==== 엘리베이터 버튼(floors) v10.0 리마스터 — 엘리베이터 5곳 · 탄 사람 넷(사용자 전신 그림)이 차례로 층을 말함 · 층 버튼 16개 판 · 천장 모니터 속 지부장(BOSS_FACE 상반신) ==== */
/* 규칙은 그대로: 4명(완화 3명)이 한 층씩 말함 · 다 말한 뒤부터 누를 수 있음 · 말한 층을 전부 누르면 성공 · 말하지 않은 층을 누르면 원래 실패 문구 · 이미 누른 층은 무시 · 22초
   바뀐 것(조금 어렵게): 보통에서 말하는 간격 1.0초 → 0.85초(완화 1.25초 그대로)
   효과: 문이 스르륵 닫힘 · 말할 때 폴짝과 큰 층수 말풍선 · 누르면 버튼 불빛 고리와 불꽃 · 그 층 사람이 '고마워요!' '♪' · 남은 5초 빨간 테두리
   · 성공: 층수판이 돌고 문틈으로 층 불빛이 지나가고 문이 열리며 빛 · 색종이 · '전원 도착!' 도장 · 틀림: 빨간 버튼 · 삐- · 덜컹 · 조명 깜빡 · 빠뜨린 층이 초록빛으로 공개
   맵마다 스테인리스 광택 · 전망창 야경 · 화물칸 경고등 · 원목 샹들리에 빛 · 낡은 형광등 깜빡임 */
const FLB_MAPS = [
  { id: 'main', name: '본관 엘리베이터', bg: '#aeb6c0' },
  { id: 'glass', name: '전망 엘리베이터', bg: '#1c2a48' },
  { id: 'cargo', name: '화물 엘리베이터', bg: '#5c6258' },
  { id: 'exec', name: '임원층 엘리베이터', bg: '#5a3a26' },
  { id: 'old', name: '별관 낡은 엘리베이터', bg: '#6c7a70' }
];
const FLB_NAMES = { '02': '김병살', '03': '싱유', '04': '목츄리', '05': '라무', '06': '메루', '07': '김쿼카', '08': '한아련', '09': '이투', '10': '모나양' };
const FLB_BAG = { map: -1 };
add({ id: 'floors', name: '엘리베이터 버튼', cmd: '사람들이 말한 층을 전부 눌러 줘라', hint: '말한 층을 외웠다가 버튼 클릭 · 말하지 않은 층을 누르면 실패', boss: '엘리베이터 버튼은 문 앞 사람이 누르는 거야.', time: 22, lv: 2, icon: '🛗',
  setup(root, c) {
    const TST = window.__floorsTest || null, W = 852, H = 548, PH = 430, PF = 538, FL = ['B2', 'B1', '1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12', '13', '14'], CNT = c.relax ? 3 : 4, GAP = c.relax ? 1250 : TST && TST.orig ? 1000 : 850;
    let mi = TST && TST.map != null ? Math.max(0, FLB_MAPS.findIndex((m, i) => m.id === TST.map || i === TST.map)) : Math.floor(Math.random() * 5); if (!(TST && TST.map != null) && mi === FLB_BAG.map) mi = (mi + 1 + Math.floor(Math.random() * 4)) % 5; FLB_BAG.map = mi;
    const M = FLB_MAPS[mi], SIDS = Object.keys(FLB_NAMES);
    let sd = TST && TST.seed ? TST.seed : 0; const R = sd ? () => { sd = (sd * 16807) % 2147483647; return (sd - 1) / 2147483646; } : Math.random; if (sd) for (let k = 0; k < 4; k++) R();
    const mixA = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
    const want = mixA(FL.slice()).slice(0, CNT), who = mixA(SIDS.slice()).slice(0, CNT), order = mixA(want.map((_, i) => i)), SAY = ['층이요', '층 부탁해요', '층 좀 눌러 주세요', '층!'];
    /* 서 있는 자리(왼쪽부터)와 말하는 차례는 따로 섞음 */
    const XS = CNT === 4 ? [76, 212, 348, 484] : [110, 280, 450], P = who.map((sid, i) => ({ sid, i, f: want[i], x: XS[i], line: want[i] + SAY[Math.floor(R() * SAY.length)], j: 0, jv: 0, sayT: 0, say: '', big: false, mark: '', markT: 0, done: false }));
    const PART = {}; for (const o of P) staffParts(o.sid, PH, p => { PART[o.sid] = p; });
    const FACES = {}; for (const f of ['idle', 'smug', 'angry', 'sus']) { const im = new Image(); im.src = BOSS_FACE[f] || BOSS_FACE.idle; FACES[f] = im; }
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
    for (const f in FACES) { const go = () => bustOf(FACES[f], f, 78, 40); if (FACES[f].complete && FACES[f].naturalWidth) go(); else FACES[f].addEventListener('load', go, { once: true }); }
    let ds = 47 + mi * 83; const rr = () => { ds = (ds * 16807) % 2147483647; return (ds - 1) / 2147483646; };
    /* 버튼 자리: 아래에서 위로 두 칸씩(B2 B1 / 1 2 / … / 13 14) */
    const BXY = FL.map((_, i) => [i & 1 ? 776 : 660, 494 - (i >> 1) * 50]), BWD = 100, BHT = 42;
    if (!document.getElementById('flb-css')) document.head.append(h('style', { id: 'flb-css' }, `
.flb{position:absolute;inset:0;overflow:hidden;background:#aeb6c0;font-family:'Galmuri11','Galmuri Display',sans-serif;user-select:none;-webkit-user-select:none;touch-action:manipulation;color:#fff}
.flb-cv{position:absolute;left:0;top:0;width:100%;height:100%;display:block}
.flb-vig{position:absolute;inset:0;pointer-events:none;background:radial-gradient(ellipse at 45% 55%,rgba(0,0,0,0) 55%,rgba(10,10,18,.42) 100%)}
.flb-vig.hurry{animation:flbHurry .8s ease-in-out infinite alternate}
@keyframes flbHurry{from{box-shadow:inset 0 0 0 0 rgba(255,40,40,0)}to{box-shadow:inset 0 0 70px 10px rgba(255,40,40,.55)}}
.flb-flash{position:absolute;inset:0;pointer-events:none;opacity:0;transition:opacity .4s}
.flb-flash.ok{background:radial-gradient(ellipse at 34% 60%,rgba(255,244,200,.95),rgba(255,230,150,.25) 60%,rgba(255,230,150,0))}
.flb-flash.bad{background:rgba(255,50,40,.42)}
.flb-tag{position:absolute;left:12px;top:10px;padding:5px 10px;border-radius:8px;background:rgba(16,14,12,.74);box-shadow:0 0 0 2px rgba(255,255,255,.14) inset;font-size:12px;line-height:1.3;pointer-events:none}
.flb-tag b{display:block;font-size:15px;color:#ffd36b}
.flb-st{position:absolute;right:270px;top:10px;padding:7px 10px;border-radius:10px;background:rgba(16,14,12,.74);box-shadow:0 0 0 2px rgba(255,255,255,.14) inset;font-size:13px;pointer-events:none}
.flb-st.hot{background:rgba(160,110,10,.9);color:#fff6c8;box-shadow:0 0 0 2px #ffd36b inset}
.flb-st.ok{background:rgba(30,120,60,.92);color:#eaffe8;box-shadow:0 0 0 2px #8affa0 inset}
.flb-st.bad{background:rgba(150,30,30,.92);color:#ffe8e8;box-shadow:0 0 0 2px #ff8a8a inset}
.flb-fl{position:absolute;width:100px;height:42px;margin:-21px 0 0 -50px;padding:0;border:0;border-radius:10px;background:transparent;color:transparent;cursor:pointer;font-size:1px}
.flb-fl:focus{outline:none}.flb-fl:focus-visible{outline:3px solid #ffd36b;outline-offset:2px}
`));
    root.classList.add('flb'); root.style.background = M.bg;
    const cv = h('canvas', { class: 'flb-cv', width: W * 2, height: H * 2 }), g = cv.getContext('2d'), flashEl = h('div', { class: 'flb-flash' }), vigEl = h('div', { class: 'flb-vig' }), stEl = h('div', { class: 'flb-st' }, '잘 들어요!');
    const btns = FL.map((f, i) => h('button', { class: 'flb-fl', type: 'button', 'data-f': f, 'aria-label': f + '층', style: `left:${BXY[i][0]}px;top:${BXY[i][1]}px` }, f));
    root.append(cv, vigEl, flashEl, h('div', { class: 'flb-tag' }, h('b', null, M.name), `탄 사람 ${CNT}명 · 층을 외우세요`), stEl, ...btns);
    const mk = (w, hh) => { const k = document.createElement('canvas'); k.width = w * 2; k.height = hh * 2; const q = k.getContext('2d'); q.scale(2, 2); return [k, q]; };
    const F = (q, px, wt) => { q.font = `${wt || 700} ${px}px 'Galmuri11',sans-serif`; };
    const G2 = (q, y0, y1, cols) => { const gr = q.createLinearGradient(0, y0, 0, y1); cols.forEach((cc, i) => gr.addColorStop(i / (cols.length - 1), cc)); return gr; }, GX = (q, x0, x1, cols) => { const gr = q.createLinearGradient(x0, 0, x1, 0); cols.forEach((cc, i) => gr.addColorStop(i / (cols.length - 1), cc)); return gr; };
    const glowC = (() => { const [k, q] = mk(64, 64), gr = q.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,240,200,.95)'); gr.addColorStop(1, 'rgba(255,240,200,0)'); q.fillStyle = gr; q.fillRect(0, 0, 64, 64); return k; })();
    const DX = 132, DW = 296, DY = 150, DH = 344, DM = DX + DW / 2;
    const COL = { main: { w: ['#dde2e8', '#a8b0ba'], d: ['#f0f3f6', '#b4bcc6', '#e2e6ea', '#9aa2ae'], f: ['#6a7078', '#454a52'], p: ['#d8dde4', '#9aa2ae'], led: '#ff7a4a' }, glass: { w: ['#4a5a7a', '#2c3850'], d: ['#c4d4e8', '#8ca0bc', '#b4c6de', '#7488a4'], f: ['#3a4458', '#20283a'], p: ['#5a6a8a', '#36425c'], led: '#6ad8ff' }, cargo: { w: ['#8a9082', '#5e645a'], d: ['#a4a89a', '#7c8074', '#989c90', '#6a6e62'], f: ['#4e4a40', '#2e2b26'], p: ['#b4a04a', '#7c6c28'], led: '#ffd23a' }, exec: { w: ['#8a5a38', '#5a3820'], d: ['#f2dca0', '#c29a50', '#e8cc88', '#a27c38'], f: ['#6e2a2a', '#431616'], p: ['#6a4228', '#3e2414'], led: '#ffd98a' }, old: { w: ['#9aa89a', '#6c7a6e'], d: ['#b0b8ac', '#88927f', '#a6aea0', '#727c6c'], f: ['#5a5648', '#38352c'], p: ['#aab0a0', '#767e6e'], led: '#8aff8a' } }[M.id];
    /* 배경 한 장: 벽 · 문틀 · 바닥 · 버튼 판 */
    const bgC = (() => { const [k, q] = mk(W, H); q.fillStyle = G2(q, 0, 500, COL.w); q.fillRect(0, 0, W, 500);
      if (M.id === 'cargo') { q.fillStyle = 'rgba(0,0,0,.12)'; for (let x = 10; x < 590; x += 20) q.fillRect(x, 0, 6, 500); q.save(); q.beginPath(); q.rect(0, 440, 590, 26); q.clip(); q.fillStyle = '#e8b820'; q.fillRect(0, 440, 590, 26); q.fillStyle = '#25221c'; for (let x = -30; x < 600; x += 36) { q.beginPath(); q.moveTo(x, 466); q.lineTo(x + 18, 466); q.lineTo(x + 40, 440); q.lineTo(x + 22, 440); q.closePath(); q.fill(); } q.restore(); }
      else if (M.id === 'exec') { q.strokeStyle = 'rgba(30,14,6,.22)'; q.lineWidth = 1.2; for (let y = 5; y < 500; y += 8) { q.beginPath(); q.moveTo(0, y); q.bezierCurveTo(180, y + 4 * Math.sin(y), 380, y - 4, 600, y + 3 * Math.cos(y)); q.stroke(); } q.strokeStyle = '#d8b060'; q.lineWidth = 3; q.strokeRect(10, 160, 96, 200); q.strokeRect(454, 160, 96, 200); }
      else if (M.id !== 'glass') { q.fillStyle = 'rgba(255,255,255,.16)'; for (const x of [20, 74, 462, 516]) q.fillRect(x, 0, 2, 500); q.fillStyle = 'rgba(0,0,0,.12)'; for (const x of [23, 77, 465, 519]) q.fillRect(x, 0, 2, 500);
        if (M.id === 'old') { q.fillStyle = 'rgba(90,60,30,.22)'; for (let i = 0; i < 26; i++) { const x = rr() * 580, y = rr() * 490; q.beginPath(); q.ellipse(x, y, 3 + rr() * 14, 2 + rr() * 5, rr() * 3, 0, 7); q.fill(); } q.fillStyle = '#f0ead8'; q.save(); q.translate(510, 200); q.rotate(.07); q.fillRect(-42, -28, 84, 56); q.fillStyle = '#b03020'; F(q, 12, 900); q.textAlign = 'center'; q.fillText('쿵쿵 뛰지', 0, -5); q.fillText('마시오', 0, 13); q.restore(); } }
      /* 난간 */
      if (M.id !== 'cargo') { q.fillStyle = 'rgba(0,0,0,.25)'; q.fillRect(0, 398, DX - 14, 5); q.fillRect(DX + DW + 14, 398, 590 - DX - DW - 14, 5); q.fillStyle = G2(q, 384, 398, ['#fff', '#8a929c']); q.fillRect(0, 386, DX - 14, 10); q.fillRect(DX + DW + 14, 386, 590 - DX - DW - 14, 10); }
      q.fillStyle = G2(q, 494, H, COL.f); q.fillRect(0, 494, W, H - 494); q.fillStyle = 'rgba(255,255,255,.1)'; q.fillRect(0, 494, 590, 2);
      q.fillStyle = '#2c3038'; q.fillRect(DX - 14, DY - 14, DW + 28, DH + 14); q.fillStyle = GX(q, DX - 14, DX, ['#8a929c', '#d8dde2']); q.fillRect(DX - 14, DY - 14, 8, DH + 14); q.fillRect(DX + DW + 6, DY - 14, 8, DH + 14); q.fillRect(DX - 14, DY - 14, DW + 28, 8);
      /* 버튼 판 */
      q.fillStyle = 'rgba(0,0,0,.35)'; q.fillRect(588, 0, 8, H); q.fillStyle = G2(q, 0, H, COL.p); q.fillRect(594, 0, W - 594, H); q.fillStyle = 'rgba(255,255,255,.25)'; q.fillRect(594, 0, 3, H); q.strokeStyle = 'rgba(0,0,0,.3)'; q.lineWidth = 2; q.strokeRect(604, 8, 238, 532);
      q.fillStyle = '#0d0e12'; q.beginPath(); q.roundRect(618, 20, 210, 72, 8); q.fill(); q.strokeStyle = '#4a4e58'; q.lineWidth = 3; q.stroke(); q.fillStyle = M.id === 'glass' || M.id === 'exec' ? 'rgba(255,255,255,.65)' : 'rgba(0,0,0,.6)'; F(q, 10, 900); q.textAlign = 'center'; q.fillText('JIRYEOK ELEVATOR · 정원 13명', 723, 109);
      for (const [x, y] of [[612, 16], [834, 16], [612, 532], [834, 532]]) { q.fillStyle = '#3a3e46'; q.beginPath(); q.arc(x, y, 3.5, 0, 7); q.fill(); }
      /* 천장 모니터 틀 */
      q.fillStyle = '#1a1c22'; q.fillRect(DM - 4, 0, 8, 24); q.beginPath(); q.roundRect(DM - 74, 16, 148, 112, 8); q.fill(); return k; })();
    /* 버튼: 꺼짐 · 켜짐 · 틀림 · 공개 */
    const btnC = {}; for (const kd of ['off', 'on', 'bad', 'miss']) btnC[kd] = FL.map(f => { const [k, q] = mk(BWD + 12, BHT + 12), c1 = { off: ['#fafbfc', '#b4bac4'], on: ['#fff6c0', '#ffb83a'], bad: ['#ff9a8a', '#c8281c'], miss: ['#d8ffc8', '#58c05a'] }[kd]; q.translate(6, 6); q.fillStyle = 'rgba(0,0,0,.4)'; q.beginPath(); q.roundRect(0, 4, BWD, BHT, 11); q.fill(); q.fillStyle = '#33363e'; q.beginPath(); q.roundRect(0, 0, BWD, BHT, 11); q.fill(); q.fillStyle = G2(q, 3, BHT - 3, c1); q.beginPath(); q.roundRect(3, 3, BWD - 6, BHT - 6, 9); q.fill(); q.fillStyle = 'rgba(255,255,255,.5)'; q.beginPath(); q.roundRect(8, 5, BWD - 16, 6, 3); q.fill();
      q.fillStyle = kd === 'bad' ? '#fff' : kd === 'on' ? '#7a3a00' : '#23262e'; F(q, 23, 900); q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText(f, BWD / 2, BHT / 2 + 1.5); return k; });
    const doorC = (() => { const [k, q] = mk(DW / 2, DH); q.fillStyle = GX(q, 0, DW / 2, COL.d); q.fillRect(0, 0, DW / 2, DH); q.fillStyle = 'rgba(255,255,255,.18)'; for (let y = 0; y < DH; y += 4) q.fillRect(0, y, DW / 2, 1); q.strokeStyle = 'rgba(0,0,0,.25)'; q.lineWidth = 2; q.strokeRect(12, 14, DW / 2 - 24, DH - 28); if (M.id === 'exec') { q.strokeStyle = '#8a5c20'; q.beginPath(); q.arc(DW / 4, 110, 34, 0, 7); q.stroke(); q.beginPath(); q.arc(DW / 4, 110, 24, 0, 7); q.stroke(); } q.fillStyle = 'rgba(0,0,0,.4)'; q.fillRect(DW / 2 - 2, 0, 2, DH); return k; })();
    const hallC = (() => { const [k, q] = mk(DW, DH); q.fillStyle = G2(q, 0, DH, ['#fff6d8', '#f2d9a0']); q.fillRect(0, 0, DW, DH); q.fillStyle = '#d8b880'; q.fillRect(0, DH - 60, DW, 60); q.fillStyle = '#8a9ab0'; q.fillRect(30, 90, 80, DH - 150); q.fillRect(DW - 110, 90, 80, DH - 150); q.fillStyle = '#c8d8e8'; q.fillRect(38, 98, 64, 90); q.fillRect(DW - 102, 98, 64, 90); q.fillStyle = '#4a8a4a'; q.beginPath(); q.ellipse(DW / 2, 210, 30, 44, 0, 0, 7); q.fill(); q.fillStyle = '#b06a3a'; q.fillRect(DW / 2 - 16, 244, 32, 40); return k; })();
    /* 전망창 야경(위아래가 이어지는 한 장) */
    const CXS = [6, 442], cityC = M.id === 'glass' ? (() => { const [k, q] = mk(112, 740); q.fillStyle = G2(q, 0, 740, ['#101a3a', '#1c2c58', '#101a3a']); q.fillRect(0, 0, 112, 740); for (let i = 0; i < 9; i++) { const x = rr() * 90, w2 = 18 + rr() * 26, y = rr() * 740, hh = 120 + rr() * 160; for (const oy of [0, 740, -740]) { q.fillStyle = ['#16203f', '#1b274b', '#121a34'][i % 3]; q.fillRect(x, y + oy, w2, hh); } } q.fillStyle = 'rgba(255,220,140,.8)'; for (let i = 0; i < 170; i++) q.fillRect(4 + Math.floor(rr() * 26) * 4, Math.floor(rr() * 92) * 8, 2.4, 3.6); return k; })() : null;

    /* ---------- 상태 ---------- */
    let st = 'talk', t = 0, endT = 0, left = CNT, why = null, badF = null, shk = 0, OX = 0, OY = 0, hurry = false, lastSt = '', cityY = 0, num = '1';
    const on = {}, press = {}, pops = [], sparks = [], conf = [], rings = [], amb = []; for (let i = 0; i < 20; i++) amb.push({ x: Math.random() * 580, y: Math.random() * 480, ph: Math.random() * 6, v: 6 + Math.random() * 10 });
    const setSt = (s, cl) => { const k = s + '|' + (cl || ''); if (k === lastSt) return; lastSt = k; stEl.textContent = s; stEl.className = 'flb-st' + (cl ? ' ' + cl : ''); };
    const flash = cl => { flashEl.className = 'flb-flash ' + cl; flashEl.style.opacity = '1'; c.after(220, () => { flashEl.style.opacity = '0'; }); };
    const pop = (s, x, y, col, sz) => pops.push({ s, x, y, t: 0, col: col || '#fff', sz: sz || 22 });
    const burst = (x, y, n, bad, sp0) => { for (let i = 0; i < n; i++) { const a = Math.random() * Math.PI * 2, sp = (sp0 || 60) * (.5 + Math.random()); sparks.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 30, t: 0, life: .55, bad: !!bad }); } };
    const arrive = () => { tone(880, .12, 'triangle', .05); c.after(130, () => tone(660, .2, 'triangle', .05)); flash('ok');
      for (let i = 0; i < 46; i++) conf.push({ x: DM + (Math.random() - .5) * 200, y: 230, vx: (Math.random() - .5) * 420, vy: -160 - Math.random() * 200, r: Math.random() * 6, vr: (Math.random() - .5) * 12, t: 0, c: ['#ffd36b', '#8affa0', '#9ad0ff', '#ff9ab0', '#fff'][i % 5] });
      for (const o of P) { o.jv = 130; o.mark = '♪'; o.markT = 2; } };
    const push = i => { const f = FL[i]; if (st !== 'play' || c.over || on[f]) return; const [x, y] = BXY[i]; press[f] = 1;
      if (!want.includes(f)) { st = 'fail'; endT = 0; badF = f; num = f; why = `아무도 ${f}층을 말하지 않았습니다.\n엘리베이터가 엉뚱한 층에 섰습니다.`; c.pause(true); setSt('엉뚱한 층!', 'bad'); flash('bad'); shk = 7; burst(x, y, 18, true, 90); pop('삐-!', x, y - 30, '#ff9a8a', 26); tone(150, .3, 'sawtooth', .05); c.after(200, () => tone(110, .3, 'sawtooth', .05));
        for (const o of P) { if (!o.done) { o.say = o.f + '층!'; o.big = true; o.sayT = 9; } else { o.mark = '?!'; o.markT = 2; } o.jv = 90; } c.after(1600, () => c.fail(why)); return; }
      on[f] = true; left--; tone(700, .06, 'square', .05); c.after(60, () => tone(1050, .08, 'triangle', .04)); burst(x, y, 12); rings.push({ x, y, t: 0 }); const o = P.find(p => p.f === f); o.done = true; o.say = ['고마워요!', '감사합니다~', '굿!', '센스 있네요'][o.i % 4]; o.big = false; o.sayT = 1.3; o.mark = '♪'; o.markT = 1.4; o.jv = 110;
      if (left === 0) { st = 'won'; endT = 0; c.pause(true); setSt('출발!', 'ok'); c.after(700, arrive); c.after(1450, () => c.win()); } };
    btns.forEach((b, i) => c.on(b, 'click', () => push(i)));
    order.forEach((pi, k) => c.after(300 + k * GAP, () => { for (const o of P) o.sayT = 0; const o = P[pi]; o.say = o.line; o.big = true; o.sayT = 99; o.jv = 100; tone(500 + k * 60, .05, 'square', .04); setSt(`잘 들어요! ${k + 1}/${CNT}`, 'hot'); }));
    c.after(300 + CNT * GAP, () => { for (const o of P) o.sayT = 0; st = 'play'; tone(1200, .05, 'sine', .03); });
    window.__toegun.floors = { st: () => ({ st, want: want.slice(), order: order.map(i => want[i]), on: Object.keys(on), left, t: +t.toFixed(2), endT: +endT.toFixed(2), map: M.id, gap: GAP, talking: (P.find(o => o.sayT > 50) || {}).f || null }) };
    c.cleanup(() => { window.__floorsLast = { st, why, want: want.slice(), on: Object.keys(on), left, map: M.id, gap: GAP, relax: !!c.relax, t: +t.toFixed(2) }; delete window.__toegun.floors; });

    /* ---------- 그리기 ---------- */
    const person = (P2, fx, foot, lift) => { if (!P2) return; g.save(); g.setTransform(1, 0, 0, 1, Math.round(OX * 2), Math.round(OY * 2)); const ox = Math.round(fx * 2), oy = Math.round((foot - lift) * 2); g.drawImage(P2.l.c, ox + P2.l.x, oy + P2.l.y); g.drawImage(P2.r.c, ox + P2.r.x, oy + P2.r.y); g.drawImage(P2.u.c, ox + P2.u.x, oy + P2.u.y); g.restore(); };
    const bubble = (s, x, y, big) => { F(g, big ? 19 : 14, 900); const w = g.measureText(s).width + 24, hh = big ? 40 : 30, bx = Math.max(w / 2 + 6, Math.min(584 - w / 2, x)); g.fillStyle = big ? '#fff8d8' : '#fffdf6'; g.strokeStyle = '#1d1b22'; g.lineWidth = 2.4; g.beginPath(); g.roundRect(bx - w / 2, y - hh / 2, w, hh, 11); g.fill(); g.stroke(); g.beginPath(); g.moveTo(x - 7, y + hh / 2 - 1); g.lineTo(x, y + hh / 2 + 10); g.lineTo(x + 7, y + hh / 2 - 1); g.fill(); g.stroke(); g.fillRect(x - 6, y + hh / 2 - 4, 12, 4); g.fillStyle = '#1d1b22'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(s, bx, y + 1); g.textBaseline = 'alphabetic'; };
    const goF = FL.filter(f => want.includes(f));
    c.frame(dt => {
      t += dt; const end = st === 'won' || st === 'fail'; if (end) endT += dt;
      const run = st === 'won' && endT < .7; shk = Math.max(0, shk - dt * 9); OX = shk ? (Math.random() - .5) * shk * 2 : run ? Math.sin(t * 70) * .6 : 0; OY = shk ? (Math.random() - .5) * shk * 1.4 : 0;
      for (const o of P) { if (o.jv || o.j) { o.jv -= 600 * dt; o.j += o.jv * dt; if (o.j <= 0) { o.j = 0; o.jv = 0; } } o.sayT = Math.max(0, o.sayT - dt); o.markT = Math.max(0, o.markT - dt); }
      for (const f in press) press[f] = Math.max(0, press[f] - dt * 6);
      const hu = st === 'play' && t > 17; if (hu !== hurry) { hurry = hu; vigEl.className = 'flb-vig' + (hu ? ' hurry' : ''); }
      if (st === 'play') setSt(`몇 층이더라… ${CNT - left}/${CNT}`, hu ? 'bad' : '');
      if (st === 'won') num = goF[Math.min(goF.length - 1, Math.floor(endT / .7 * goF.length))];
      g.setTransform(2, 0, 0, 2, OX * 2, OY * 2); g.drawImage(bgC, 0, 0, W, H);
      if (cityC) { cityY = (cityY + dt * (run ? 900 : 6)) % 740; for (const x of CXS) { g.save(); g.beginPath(); g.rect(x, 140, 112, 240); g.clip(); g.drawImage(cityC, x, 140 + cityY - 740, 112, 740); g.drawImage(cityC, x, 140 + cityY, 112, 740); g.fillStyle = 'rgba(255,255,255,.07)'; g.beginPath(); g.moveTo(x + 40, 140); g.lineTo(x + 70, 140); g.lineTo(x + 30, 380); g.lineTo(x, 380); g.fill(); g.restore(); g.strokeStyle = '#8ca0bc'; g.lineWidth = 4; g.strokeRect(x, 140, 112, 240); } }
      /* 문: 처음엔 열려 있다 닫히고, 성공하면 열림 */
      { const o0 = Math.max(0, 1 - t / .55), o1 = st === 'won' && endT > .7 ? Math.min(1, (endT - .7) / .4) : 0, op = Math.max(o0 * o0, 1 - (1 - o1) * (1 - o1)), hw = DW / 2, sl = op * (hw - 14); g.save(); g.beginPath(); g.rect(DX, DY, DW, DH); g.clip(); if (op > .002) g.drawImage(hallC, DX, DY, DW, DH); g.drawImage(doorC, DX - sl, DY, hw, DH); g.save(); g.translate(DX + DW + sl, DY); g.scale(-1, 1); g.drawImage(doorC, 0, 0, hw, DH); g.restore();
        if (run) { const yy = DY + ((endT * 1500) % (DH + 160)) - 80; g.fillStyle = 'rgba(255,240,190,.95)'; g.fillRect(DM - 2, yy - 60, 4, 120); g.globalAlpha = .5; g.drawImage(glowC, DM - 60, yy - 90, 120, 180); g.globalAlpha = 1; }
        const sw = (t * .3) % 1.6; if (sw < 1 && M.id !== 'cargo') { const xx = DX - 60 + sw * (DW + 120); g.globalAlpha = .16; g.fillStyle = '#fff'; g.beginPath(); g.moveTo(xx, DY); g.lineTo(xx + 40, DY); g.lineTo(xx - 30, DY + DH); g.lineTo(xx - 70, DY + DH); g.fill(); g.globalAlpha = 1; } g.restore();
        if (op > .1) { g.globalAlpha = op * .55; g.fillStyle = '#fff0c0'; g.beginPath(); g.moveTo(DM - sl, DY + DH); g.lineTo(DM + sl, DY + DH); g.lineTo(DM + sl * 1.7, H); g.lineTo(DM - sl * 1.7, H); g.fill(); g.globalAlpha = 1; } }
      /* 천장 모니터 속 지부장 */
      { const face = st === 'won' ? 'smug' : st === 'fail' ? 'angry' : t > 14 ? 'sus' : 'idle', bu = bustOf(FACES[face], face, 78, 40); g.save(); g.beginPath(); g.rect(DM - 67, 23, 134, 98); g.clip(); g.fillStyle = st === 'fail' ? '#5a1c1c' : '#24406a'; g.fillRect(DM - 67, 23, 134, 98); if (bu) g.drawImage(bu.c, DM - 39 - bu.x, 26, bu.w, bu.h); g.fillStyle = 'rgba(200,220,255,.07)'; for (let y = 23 + (t * 14 % 6); y < 121; y += 6) g.fillRect(DM - 67, y, 134, 2); g.fillStyle = 'rgba(10,14,24,.82)'; g.fillRect(DM - 67, 104, 134, 17); g.fillStyle = '#ffd36b'; F(g, 10, 900); g.textAlign = 'center'; g.fillText(st === 'fail' ? '지금 어디 가나!' : st === 'won' ? '잘 눌렀네!' : '사내방송 · 지부장 지피티', DM, 116); g.restore(); }
      /* 사람 */
      for (const o of P) { g.fillStyle = 'rgba(0,0,0,.28)'; g.beginPath(); g.ellipse(o.x, PF - 1, 36 - o.j * .3, 6, 0, 0, 7); g.fill(); }
      for (const o of P) person(PART[o.sid], o.x, PF, Math.round(o.j));
      for (const o of P) { if (o.sayT > 0) bubble(o.say, o.x, 284 - o.j, o.big); if (o.markT > 0 && !(o.big && o.sayT > 0)) { F(g, 24, 900); g.textAlign = 'center'; g.lineWidth = 5; g.strokeStyle = '#141210'; g.strokeText(o.mark, o.x + 48, 338 - o.j); g.fillStyle = st === 'fail' ? '#ff9a8a' : '#ffd36b'; g.fillText(o.mark, o.x + 48, 338 - o.j); } }
      /* 층수판 */
      { const up = st === 'won'; g.fillStyle = st === 'fail' ? '#ff5a4a' : COL.led; F(g, 46, 900); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(num, 750, 58); g.textBaseline = 'alphabetic'; g.globalAlpha = up ? .5 + .5 * Math.sin(t * 18) : .35; const ay = 60 - (up ? (t * 40 % 10) - 5 : 0); g.beginPath(); g.moveTo(660, ay - 18); g.lineTo(680, ay + 10); g.lineTo(640, ay + 10); g.fill(); g.globalAlpha = 1; g.fillStyle = 'rgba(0,0,0,.22)'; for (let y = 24; y < 90; y += 4) g.fillRect(622, y, 202, 1.4); }
      /* 버튼 */
      FL.forEach((f, i) => { const [x, y] = BXY[i], pr = press[f] || 0, kd = f === badF ? 'bad' : on[f] ? 'on' : st === 'fail' && want.includes(f) ? 'miss' : 'off'; if (kd !== 'off') { g.globalAlpha = .55 + .25 * Math.sin(t * 7 + i); g.drawImage(glowC, x - 82, y - 46, 164, 92); } g.globalAlpha = st === 'talk' ? .62 : 1; const s = 1 - pr * .08; g.drawImage(btnC[kd][i], x - (BWD / 2 + 6) * s, y - (BHT / 2 + 6) * s + pr * 2, (BWD + 12) * s, (BHT + 12) * s); g.globalAlpha = 1; });
      for (let i = rings.length - 1; i >= 0; i--) { const p = rings[i]; p.t += dt; if (p.t > .5) { rings.splice(i, 1); continue; } const k = p.t / .5; g.strokeStyle = `rgba(255,220,120,${1 - k})`; g.lineWidth = 5 * (1 - k) + 1; g.beginPath(); g.roundRect(p.x - 50 - k * 26, p.y - 21 - k * 26, 100 + k * 52, 42 + k * 52, 14 + k * 14); g.stroke(); }
      /* 맵마다 조명 */
      if (M.id === 'cargo') { g.fillStyle = '#e88a10'; g.beginPath(); g.arc(560, 92, 9, Math.PI, 0); g.fill(); g.globalAlpha = .5 + .3 * Math.sin(t * 5); g.drawImage(glowC, 520, 52, 80, 80); g.globalAlpha = 1; }
      else if (M.id === 'exec') { g.globalAlpha = .22 + .04 * Math.sin(t * 3); g.drawImage(glowC, -90, 60, 300, 340); g.drawImage(glowC, 350, 60, 300, 340); g.globalAlpha = 1; g.fillStyle = 'rgba(255,226,150,.8)'; g.beginPath(); for (const p of amb) { const y = (p.y + t * p.v) % 470, x = p.x + Math.sin(t + p.ph) * 8; g.rect(x, y, 1.8, 1.8); } g.fill(); }
      else if (M.id === 'old') { if (Math.sin(t * 21) * Math.sin(t * 3.1) > .72 || t % 5 > 4.86) { g.fillStyle = 'rgba(10,16,12,.28)'; g.fillRect(-10, -10, 598, H + 20); } }
      else if (M.id === 'main') { g.fillStyle = 'rgba(255,255,255,.75)'; g.beginPath(); for (const p of amb) g.rect(p.x + Math.sin(t + p.ph) * 6, (p.y + t * p.v) % 470, 1.5, 1.5); g.fill(); }
      if (st === 'fail' && endT < .7 && Math.floor(endT * 14) % 3 === 0) { g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(-10, -10, 598, H + 20); }
      /* 불꽃 · 색종이 · 글자 · 도장 */
      for (let i = sparks.length - 1; i >= 0; i--) { const p = sparks[i]; p.t += dt; if (p.t > p.life) { sparks.splice(i, 1); continue; } p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 180 * dt; }
      for (const bad of [false, true]) { g.fillStyle = bad ? '#ff6a5a' : '#ffe08a'; g.beginPath(); for (const p of sparks) { if (p.bad !== bad) continue; const s2 = 3.4 * (1 - p.t / p.life); g.rect(p.x - s2, p.y - .9, s2 * 2, 1.8); g.rect(p.x - .9, p.y - s2, 1.8, s2 * 2); } g.fill(); }
      for (let i = conf.length - 1; i >= 0; i--) { const p = conf[i]; p.t += dt; if (p.t > 2) { conf.splice(i, 1); continue; } p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 420 * dt; p.vx *= 1 - dt; p.r += p.vr * dt; g.save(); g.translate(p.x, p.y); g.rotate(p.r); g.fillStyle = p.c; g.fillRect(-4, -2.5, 8, 5); g.restore(); }
      for (let i = pops.length - 1; i >= 0; i--) { const p = pops[i]; p.t += dt; if (p.t > .8) { pops.splice(i, 1); continue; } const k = Math.min(1, p.t / .12); F(g, p.sz * (1.3 - .3 * k), 900); g.textAlign = 'center'; g.lineWidth = 5; g.strokeStyle = '#141210'; g.globalAlpha = 1 - p.t / .8; const yy = p.y - p.t * 40; g.strokeText(p.s, p.x, yy); g.fillStyle = p.col; g.fillText(p.s, p.x, yy); g.globalAlpha = 1; }
      if (end && endT > (st === 'won' ? .85 : .5)) { const ok = st === 'won', k = Math.min(1, (endT - (ok ? .85 : .5)) / .12), col = ok ? '#2a9a4a' : '#c8302a'; g.save(); g.translate(DM, 206); g.rotate(-.09); g.scale(1.6 - .6 * k, 1.6 - .6 * k); g.globalAlpha = k; g.fillStyle = 'rgba(255,255,255,.88)'; g.fillRect(-108, -29, 216, 58); g.strokeStyle = col; g.lineWidth = 5; g.strokeRect(-108, -29, 216, 58); F(g, 29, 900); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = col; g.fillText(ok ? '전원 도착!' : '엉뚱한 층', 0, 2); g.restore(); g.textBaseline = 'alphabetic'; }
      g.textAlign = 'left';
    });
  } });
