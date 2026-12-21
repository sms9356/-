/* ==== 줄다리기(tug) v9.2 리마스터 — 워크숍 5곳 · 우리 팀(나 + 직원 2) 대 지부장 팀(직원 3) · 단상 위 지부장(BOSS_FACE 상반신)이 '흡…' 뒤 '으랏차!' · 굵은 밧줄과 가운데 리본 · 승리선 ==== */
/* 규칙은 그대로: 스페이스 · 엔터 · 클릭 한 번에 +0.06(완화 0.075, ×속도), 줄은 늘 초당 0.2, 지부장이 힘줄 땐(0.7~1.1초) 초당 0.4씩 지부장 쪽으로 · +1이면 성공, −1이면 '지부장 팀에게 끌려갔습니다.' 실패 · 키 누르고 있기(자동 반복)는 안 셈 · 15초
   바뀐 것(조금 어렵게): 보통에서는 지부장 힘주기 사이 쉬는 시간이 1.2~2.2초 → 1.0~2.0초. 대신 힘주기 0.35초 전에 '흡…' 예고가 보임. 완화는 원래 간격 */
const TGW_MAPS = [
  { id: 'sand', name: '연수원 모래 운동장', bg: '#7cc0ea' },
  { id: 'river', name: '강변 잔디 공원', bg: '#86c8ee' },
  { id: 'gym', name: '연수원 실내 체육관', bg: '#efe4cc' },
  { id: 'beach', name: '바닷가 워크숍', bg: '#5fb3e8' },
  { id: 'snow', name: '겨울 연수원 마당', bg: '#c8d8ea' }
];
const TGW_NAMES = { '02': '김병살', '03': '싱유', '04': '목츄리', '05': '라무', '06': '메루', '07': '김쿼카', '08': '한아련', '09': '이투', '10': '모나양' };
const TGW_BAG = { map: -1 };
add({ id: 'tug', name: '줄다리기', cmd: '연타로 줄을 내 쪽으로 끌어와라', hint: '스페이스 또는 클릭 연타 · 지부장이 "흡…" 하면 곧 힘줌, 그때 더 빠르게', boss: '워크숍 줄다리기다. 지는 팀이 뒷정리!', time: 15, lv: 2, icon: '💪',
  setup(root, c) {
    const TST = window.__tugTest || null, W = 852, H = 548, HOR = 290, FOOT = 452, PH = 280, CX = 426, SPAN = 130;
    let mi = TST && TST.map != null ? Math.max(0, TGW_MAPS.findIndex((m, i) => m.id === TST.map || i === TST.map)) : Math.floor(Math.random() * 5); if (!(TST && TST.map != null) && mi === TGW_BAG.map) mi = (mi + 1 + Math.floor(Math.random() * 4)) % 5; TGW_BAG.map = mi;
    const M = TGW_MAPS[mi], SIDS = Object.keys(TGW_NAMES);
    let sd = TST && TST.seed ? TST.seed : 0; const R = sd ? () => { sd = (sd * 16807) % 2147483647; return (sd - 1) / 2147483646; } : Math.random; if (sd) for (let k = 0; k < 4; k++) R();
    const rnd = (a, b) => a + R() * (b - a);
    const me = TST && TST.staff && TGW_NAMES[TST.staff] ? TST.staff : SIDS[Math.floor(R() * 9)], rest = SIDS.filter(s => s !== me); for (let i = rest.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [rest[i], rest[j]] = [rest[j], rest[i]]; }
    /* 안쪽부터: 우리 팀 = 나 · 동료 2 / 지부장 팀 = 직원 3 */
    const MINE = [{ sid: me, d: 120 }, { sid: rest[0], d: 190 }, { sid: rest[1], d: 260 }], THEIRS = [{ sid: rest[2], d: 120 }, { sid: rest[3], d: 190 }, { sid: rest[4], d: 260 }];
    const PART = {}; for (const o of MINE.concat(THEIRS)) staffParts(o.sid, PH, p => { PART[o.sid] = p; });
    const FACES = {}; for (const f of ['idle', 'angry', 'smug', 'shock']) { const im = new Image(); im.src = BOSS_FACE[f] || BOSS_FACE.idle; FACES[f] = im; }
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
      /* 팔이 몸통에 붙은 선(그림 속 셔츠 주름과 같은 어두운 파랑) */
      q.strokeStyle = col(.74); q.lineWidth = 3; q.lineCap = 'round'; for (const [x0, dx] of [[L[2][0], 1], [Rr[2][0], -1]]) { q.beginPath(); q.moveTo(x0 + dx * 26, P + 18); q.quadraticCurveTo(x0 + dx * 30, P + bh * .5, x0 + dx * 28, yB); q.stroke(); }
      /* V 목선: 그림 맨 아래 목 살색 폭에서 이어 내려와 닫힘 + 회색 깃 */
      let vm = P / 2, vd = 0; if (sL >= 0 && sR - sL > 6) { vm = (sL + sR) / 2; vd = Math.min(bh * .45, (sR - sL) * .8 + 10); q.fillStyle = skinC; q.beginPath(); q.moveTo(sL - 1, yT); q.lineTo(sR + 1, yT); q.lineTo(vm, P + vd); q.closePath(); q.fill();
        q.fillStyle = 'rgba(120,60,40,.18)'; q.beginPath(); q.moveTo(vm - (sR - sL) * .25, P); q.lineTo(vm + (sR - sL) * .25, P); q.lineTo(vm, P + vd * .8); q.fill();
        q.strokeStyle = '#cfd8e6'; q.lineWidth = 6; q.lineJoin = 'round'; q.beginPath(); q.moveTo(sL - 3, yT); q.lineTo(vm, P + vd); q.lineTo(sR + 3, yT); q.stroke(); q.strokeStyle = 'rgba(90,100,130,.5)'; q.lineWidth = 1.5; q.beginPath(); q.moveTo(sL - 7, yT); q.lineTo(vm, P + vd + 4); q.lineTo(sR + 7, yT); q.stroke(); }
      q.drawImage(im, 0, 0, P, P);
      /* 이음새: 그림 맨 아래 셔츠 결을 몸통 색으로 서서히(목 · 깃은 그대로) */
      q.save(); q.globalCompositeOperation = 'source-atop'; const BND = 30, og = q.createLinearGradient(0, P - BND, 0, P); og.addColorStop(0, col(1, 0)); og.addColorStop(.6, col(1, .55)); og.addColorStop(1, col(1, 1)); q.fillStyle = og;
      if (sL >= 0 && sR - sL > 6) { q.fillRect(-pad, P - BND, sL - 6 + pad, BND); q.fillRect(sR + 6, P - BND, P + pad - sR - 6, BND);
        const kg = q.createLinearGradient(0, P - 14, 0, P); kg.addColorStop(0, skinA(0)); kg.addColorStop(1, skinA(.9)); q.fillStyle = kg; q.beginPath(); q.moveTo(sL + 2, P - 14); q.lineTo(sR - 2, P - 14); q.lineTo(sR, P); q.lineTo(sL, P); q.fill();
        q.globalCompositeOperation = 'source-over'; q.strokeStyle = '#cfd8e6'; q.lineWidth = 6; q.beginPath(); q.moveTo(sL - 3, P - 4); q.lineTo(vm, P + vd); q.lineTo(sR + 3, P - 4); q.stroke(); }
      else q.fillRect(-pad, P - BND, P + pad * 2, BND); q.restore();
      return { c: k, x: pad * s, w: Wp * s, h: Hp * s, shirt: col(1), shirtD: col(.8), skin: skinC };
    };
    const BUST = {}, bustOf = (im, key, D, BH) => { if (BUST[key]) return BUST[key]; if (!(im && im.complete && im.naturalWidth)) return null; return BUST[key] = mkBust(im, D, BH); };
    for (const f in FACES) { const go = () => bustOf(FACES[f], f, 84, 46); if (FACES[f].complete && FACES[f].naturalWidth) go(); else FACES[f].addEventListener('load', go, { once: true }); }
    let ds = 17 + mi * 61; const rr = () => { ds = (ds * 16807) % 2147483647; return (ds - 1) / 2147483646; };
    if (!document.getElementById('tgw-css')) document.head.append(h('style', { id: 'tgw-css' }, `
.tgw{position:absolute;inset:0;overflow:hidden;background:#7cc0ea;font-family:'Galmuri11','Galmuri Display',sans-serif;user-select:none;-webkit-user-select:none;touch-action:none;color:#fff;cursor:pointer}
.tgw-cv{position:absolute;left:0;top:0;width:100%;height:100%;display:block}
.tgw-tag{position:absolute;left:12px;top:10px;padding:5px 10px;border-radius:8px;background:rgba(16,14,12,.74);box-shadow:0 0 0 2px rgba(255,255,255,.14) inset;font-size:12px;line-height:1.3;pointer-events:none}
.tgw-tag b{display:block;font-size:15px;color:#ffd36b}
.tgw-bar{position:absolute;left:50%;top:10px;width:330px;margin-left:-165px;padding:6px 12px 7px;border-radius:12px;background:rgba(16,14,12,.74);box-shadow:0 0 0 2px rgba(255,255,255,.14) inset;pointer-events:none;font-size:12px}
.tgw-bar .tgw-lb{display:flex;justify-content:space-between;margin-bottom:5px}
.tgw-bar .tgw-lb b{color:#ff8a7a}.tgw-bar .tgw-lb em{font-style:normal;color:#7dff9a}
.tgw-tr{position:relative;height:14px;border-radius:7px;background:#2a2630;box-shadow:0 0 0 2px rgba(255,255,255,.2) inset;overflow:hidden}
.tgw-tr i{position:absolute;top:2px;bottom:2px;border-radius:5px}
.tgw-tr s{position:absolute;left:50%;top:0;bottom:0;width:2px;margin-left:-1px;background:#fff}
.tgw-tps{position:absolute;right:12px;top:10px;padding:5px 10px;border-radius:8px;background:rgba(16,14,12,.74);box-shadow:0 0 0 2px rgba(255,255,255,.14) inset;font-size:12px;text-align:right;pointer-events:none;min-width:96px}
.tgw-tps b{display:block;font-size:18px;color:#ffd36b}
`));
    root.classList.add('tgw'); root.style.background = M.bg;
    const cv = h('canvas', { class: 'tgw-cv', width: W * 2, height: H * 2 }), g = cv.getContext('2d');
    const fill = h('i'), tpsEl = h('b', null, '0.0');
    root.append(cv, h('div', { class: 'tgw-tag' }, h('b', null, M.name), `지는 팀이 뒷정리 · 나: ${TGW_NAMES[me]}`),
      h('div', { class: 'tgw-bar' }, h('div', { class: 'tgw-lb' }, h('b', null, '◀ 지부장 팀'), h('em', null, '우리 팀 ▶')), h('div', { class: 'tgw-tr' }, fill, h('s'))), h('div', { class: 'tgw-tps' }, '연타(초당)', tpsEl));
    const mk = (w, hh) => { const k = document.createElement('canvas'); k.width = w * 2; k.height = hh * 2; const q = k.getContext('2d'); q.scale(2, 2); return [k, q]; };
    const F = (q, px, wt) => { q.font = `${wt || 700} ${px}px 'Galmuri11',sans-serif`; };
    const BX = 112, BY = 176;

    /* ---------- 배경(맵마다 한 번) ---------- */
    const [bgC, q] = mk(W, H); {
      const sky = (a, b) => { const sg = q.createLinearGradient(0, 0, 0, HOR); sg.addColorStop(0, a); sg.addColorStop(1, b); q.fillStyle = sg; q.fillRect(0, 0, W, HOR + 2); };
      const ground = (a, b) => { const gg = q.createLinearGradient(0, HOR, 0, H); gg.addColorStop(0, a); gg.addColorStop(1, b); q.fillStyle = gg; q.fillRect(0, HOR, W, H - HOR); };
      const cloud = (x, y, s) => { q.fillStyle = 'rgba(255,255,255,.92)'; for (const [dx, dy, r] of [[0, 0, 22], [24, -10, 26], [50, 0, 20], [24, 6, 22]]) { q.beginPath(); q.arc(x + dx * s, y + dy * s, r * s, 0, 7); q.fill(); } };
      const hills = (y0, amp, col, f, ph) => { q.fillStyle = col; q.beginPath(); q.moveTo(0, HOR + 2); for (let x = 0; x <= W; x += 6) q.lineTo(x, y0 - Math.max(0, Math.sin(x * f + ph)) * amp - Math.sin(x * f * 2.3 + ph) * amp * .18); q.lineTo(W, HOR + 2); q.closePath(); q.fill(); };
      const tree = (x, y, r, col, tr) => { q.fillStyle = tr || '#6a4a2e'; q.fillRect(x - 4, y, 8, HOR - y + 2); q.fillStyle = col; for (const [dx, dy, k] of [[0, -r * .6, 1], [-r * .55, -r * .2, .75], [r * .55, -r * .2, .75]]) { q.beginPath(); q.arc(x + dx, y + dy, r * k, 0, 7); q.fill(); } q.fillStyle = 'rgba(255,255,255,.12)'; q.beginPath(); q.arc(x - r * .3, y - r * .9, r * .35, 0, 7); q.fill(); };
      const pine = (x, y, s, snow) => { q.fillStyle = '#5a3a22'; q.fillRect(x - 3, y - 6 * s, 6, 10 * s); for (let k = 0; k < 3; k++) { q.fillStyle = '#2f6a4a'; q.beginPath(); q.moveTo(x, y - (34 + k * 16) * s); q.lineTo(x - (24 - k * 6) * s, y - (6 + k * 16) * s); q.lineTo(x + (24 - k * 6) * s, y - (6 + k * 16) * s); q.closePath(); q.fill(); if (snow) { q.fillStyle = '#f4f8ff'; q.beginPath(); q.moveTo(x, y - (34 + k * 16) * s); q.lineTo(x - (12 - k * 3) * s, y - (20 + k * 16) * s); q.lineTo(x + (12 - k * 3) * s, y - (20 + k * 16) * s); q.closePath(); q.fill(); } } };
      if (M.id === 'sand') {
        sky('#6fb8ea', '#d8eef8'); cloud(300, 60, .9); cloud(640, 40, .7); hills(250, 40, '#94c482', .007, 2); hills(274, 22, '#74ad64', .012, 4);
        q.fillStyle = '#f2efe6'; q.fillRect(560, 168, 250, 124); q.fillStyle = '#b8574a'; q.beginPath(); q.moveTo(550, 172); q.lineTo(685, 132); q.lineTo(820, 172); q.closePath(); q.fill();
        for (let r = 0; r < 3; r++) for (let k = 0; k < 7; k++) { q.fillStyle = '#7fb0d0'; q.fillRect(574 + k * 33, 206 + r * 26, 22, 16); }
        q.fillStyle = '#2d5a8a'; q.fillRect(630, 178, 110, 20); q.fillStyle = '#fff'; F(q, 12, 900); q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText('지력 연수원', 685, 188.5);
        tree(300, 250, 24, '#4f9a45'); tree(470, 256, 20, '#5fae52');
        ground('#e2c48a', '#c09a5c'); q.strokeStyle = 'rgba(120,80,40,.18)'; q.lineWidth = 1.5; for (let y = HOR + 14; y < H; y += 16) { q.beginPath(); for (let x = 0; x <= W; x += 20) q.lineTo(x, y + Math.sin(x * .04 + y) * 2); q.stroke(); }
        for (const [x, col] of [[40, '#c8402f'], [812, '#2f7ae0']]) { q.fillStyle = '#d8d8d8'; q.fillRect(x, 180, 4, 112); q.fillStyle = col; q.beginPath(); q.moveTo(x + 4, 182); q.lineTo(x + 40 * (x < 400 ? 1 : -1) + 4, 196); q.lineTo(x + 4, 210); q.closePath(); q.fill(); }
      } else if (M.id === 'river') {
        sky('#7cc4f0', '#e2f2fa'); cloud(120, 70, .8); cloud(560, 50, .9);
        q.fillStyle = '#9ab0c4'; for (let x = 0; x < W;) { const w = 40 + Math.floor(rr() * 50), t = 150 + Math.floor(rr() * 70); q.fillRect(x, t, w, 230 - t); x += w + 6; }
        const rg = q.createLinearGradient(0, 228, 0, 262); rg.addColorStop(0, '#4a8ac0'); rg.addColorStop(1, '#7ab8d8'); q.fillStyle = rg; q.fillRect(0, 228, W, 36); q.fillStyle = 'rgba(255,255,255,.5)'; for (let i = 0; i < 40; i++) q.fillRect(Math.floor(rr() * W), 232 + Math.floor(rr() * 28), 10 + Math.floor(rr() * 14), 2);
        q.fillStyle = '#7a8494'; q.fillRect(0, 196, W, 8); for (let x = 30; x < W; x += 120) { q.fillRect(x, 204, 10, 26); q.beginPath(); q.moveTo(x - 50, 196); q.quadraticCurveTo(x + 5, 160, x + 60, 196); q.lineTo(x + 56, 196); q.quadraticCurveTo(x + 5, 168, x - 46, 196); q.fill(); }
        q.fillStyle = '#6aa75e'; q.fillRect(0, 262, W, 30); for (let x = 20; x < W; x += 90) { q.fillStyle = '#4f9a45'; q.beginPath(); q.arc(x + rr() * 30, 270, 14 + rr() * 8, 0, 7); q.fill(); }
        ground('#86c86e', '#5a9e4a'); for (let i = 0, y = HOR; y < H; i++, y += 20 + i * 2) { q.fillStyle = i % 2 ? 'rgba(255,255,255,.07)' : 'rgba(0,0,0,.035)'; q.fillRect(0, y, W, 20 + i * 2); }
        q.fillStyle = '#e86a6a'; q.fillRect(700, 310, 120, 6); q.fillStyle = '#f4f1ea'; for (let k = 0; k < 6; k++) q.fillRect(700 + k * 20, 310, 10, 6);
      } else if (M.id === 'gym') {
        q.fillStyle = '#efe4cc'; q.fillRect(0, 0, W, HOR); for (let x = 30; x < W; x += 160) { q.fillStyle = '#8a7a60'; q.fillRect(x - 4, 26, 118, 74); const wg = q.createLinearGradient(0, 30, 0, 96); wg.addColorStop(0, '#bfe2f6'); wg.addColorStop(1, '#e8f4fb'); q.fillStyle = wg; q.fillRect(x, 30, 110, 66); q.fillStyle = '#8a7a60'; q.fillRect(x + 53, 30, 4, 66); }
        q.fillStyle = '#b98a58'; q.fillRect(0, 200, W, 90); q.fillStyle = 'rgba(0,0,0,.14)'; for (let x = 0; x < W; x += 42) q.fillRect(x, 200, 2, 90); q.fillStyle = '#8a6440'; q.fillRect(0, 196, W, 6);
        q.fillStyle = '#2d5a8a'; q.fillRect(290, 122, 272, 34); q.fillStyle = '#fff'; F(q, 14, 900); q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText('제7회 한마음 워크숍 · 줄다리기', 426, 139.5); q.fillStyle = '#e8c870'; q.fillRect(290, 122, 272, 3); q.fillRect(290, 153, 272, 3);
        ground('#e0b070', '#b07a44'); for (let y = HOR; y < H; y += 16) { q.fillStyle = 'rgba(90,50,20,.18)'; q.fillRect(0, y, W, 1); }
        q.fillStyle = '#3a6ab0'; q.fillRect(20, 408, W - 40, 90); q.fillStyle = 'rgba(255,255,255,.12)'; q.fillRect(20, 408, W - 40, 4); q.fillStyle = 'rgba(0,0,0,.18)'; for (let x = 20 + 162; x < W - 40; x += 162) q.fillRect(x, 408, 2, 90); q.fillStyle = 'rgba(0,0,0,.25)'; q.fillRect(20, 498, W - 40, 5);
      } else if (M.id === 'beach') {
        sky('#5fb3e8', '#ffe9c4'); q.fillStyle = 'rgba(255,242,176,.35)'; q.beginPath(); q.arc(720, 70, 56, 0, 7); q.fill(); q.fillStyle = '#fff2b0'; q.beginPath(); q.arc(720, 70, 30, 0, 7); q.fill(); cloud(330, 70, .7);
        const sg = q.createLinearGradient(0, HOR - 70, 0, HOR); sg.addColorStop(0, '#2a7fb8'); sg.addColorStop(1, '#6cc6df'); q.fillStyle = sg; q.fillRect(0, HOR - 70, W, 72); q.fillStyle = '#1f6fa4'; q.fillRect(0, HOR - 71, W, 3);
        q.fillStyle = 'rgba(255,255,255,.55)'; for (let i = 0; i < 60; i++) q.fillRect(Math.floor(rr() * W), HOR - 62 + Math.floor(rr() * 56), 8 + Math.floor(rr() * 18), 2);
        ground('#f4dda6', '#dcb877'); q.fillStyle = 'rgba(255,255,255,.85)'; q.beginPath(); q.moveTo(0, HOR); for (let x = 0; x <= W; x += 12) q.lineTo(x, HOR + 6 + Math.sin(x * .05) * 3); q.lineTo(W, HOR); q.closePath(); q.fill();
        q.fillStyle = 'rgba(150,110,60,.16)'; for (let i = 0; i < 26; i++) { const x = rr() * W, y = HOR + 30 + rr() * 220; q.beginPath(); q.ellipse(x, y, 4, 2.4, 0, 0, 7); q.fill(); }
        q.fillStyle = '#e8e2d6'; q.fillRect(782, 200, 4, 100); for (let k = 0; k < 6; k++) { q.fillStyle = k % 2 ? '#fff' : '#2f7ae0'; q.beginPath(); q.moveTo(784, 182); q.arc(784, 214, 58, Math.PI + k * Math.PI / 6, Math.PI + (k + 1) * Math.PI / 6); q.closePath(); q.fill(); }
      } else {
        sky('#b8cce2', '#e6eef6'); hills(220, 60, '#dfe8f2', .006, 1); hills(250, 40, '#cfdcea', .012, 3);
        for (let x = 10; x < W; x += 52) pine(x + rr() * 16, 290, .9 + rr() * .5, 1);
        q.fillStyle = '#f2efe6'; q.fillRect(600, 190, 200, 100); q.fillStyle = '#7a5a4a'; q.beginPath(); q.moveTo(590, 194); q.lineTo(700, 156); q.lineTo(810, 194); q.closePath(); q.fill(); q.fillStyle = '#fff'; q.beginPath(); q.moveTo(600, 190); q.lineTo(700, 160); q.lineTo(800, 190); q.lineTo(700, 170); q.closePath(); q.fill();
        for (let k = 0; k < 5; k++) { q.fillStyle = '#f6d27a'; q.fillRect(616 + k * 36, 222, 20, 18); }
        ground('#f4f8ff', '#d6e2f0'); q.fillStyle = 'rgba(120,140,180,.16)'; for (let i = 0; i < 30; i++) { const x = rr() * W, y = HOR + 20 + rr() * 220; q.beginPath(); q.ellipse(x, y, 5, 3, 0, 0, 7); q.fill(); q.beginPath(); q.ellipse(x + 12, y + 4, 5, 3, 0, 0, 7); q.fill(); }
        q.fillStyle = '#fff'; q.beginPath(); q.arc(760, 300, 20, 0, 7); q.fill(); q.beginPath(); q.arc(760, 270, 14, 0, 7); q.fill(); q.fillStyle = '#222'; q.fillRect(754, 266, 3, 3); q.fillRect(763, 266, 3, 3); q.fillStyle = '#ff8a2a'; q.fillRect(758, 271, 6, 3); q.fillStyle = '#c8402f'; q.fillRect(748, 280, 24, 4);
      }
      /* 지부장 단상 뒤판 · 우리 팀 응원 깃발 */
      q.fillStyle = '#c8402f'; q.fillRect(BX - 70, 110, 140, 22); q.fillStyle = '#fff'; F(q, 12, 900); q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText('지부장 팀', BX, 121.5); q.fillStyle = '#d8d8d8'; q.fillRect(BX - 72, 110, 4, 130); q.fillRect(BX + 68, 110, 4, 130);
      /* 바닥 선: 가운데 흰 선, 양쪽 승리선 */
      q.fillStyle = 'rgba(255,255,255,.9)'; q.fillRect(CX - 2, FOOT - 70, 4, 110); q.fillStyle = 'rgba(200,64,47,.85)'; q.fillRect(CX - SPAN - 2, FOOT - 70, 4, 110); q.fillStyle = 'rgba(40,170,90,.9)'; q.fillRect(CX + SPAN - 2, FOOT - 70, 4, 110);
      F(q, 11, 900); q.textAlign = 'center'; q.textBaseline = 'middle'; for (const [x, s2, col] of [[CX - SPAN, '패배선', '#c8402f'], [CX + SPAN, '승리선', '#1e7a40']]) { q.fillStyle = 'rgba(255,255,255,.88)'; q.beginPath(); q.roundRect(x - 24, FOOT + 42, 48, 18, 6); q.fill(); q.fillStyle = col; q.fillText(s2, x, FOOT + 51.5); }
    }
    /* 단상 앞면(지부장 앞에 그림) */
    const [podC, pq] = mk(150, 64); { pq.fillStyle = '#8a5a3a'; pq.fillRect(0, 0, 150, 8); pq.fillStyle = '#6a4228'; pq.fillRect(6, 8, 138, 56); pq.fillStyle = 'rgba(255,255,255,.18)'; pq.fillRect(0, 0, 150, 2); pq.fillStyle = '#c8402f'; pq.fillRect(24, 18, 102, 26); pq.fillStyle = '#fff'; F(pq, 12, 900); pq.textAlign = 'center'; pq.textBaseline = 'middle'; pq.fillText('힘내라 지부장 팀', 75, 31.5); }

    /* ---------- 상태(원래 식) ---------- */
    let p = 0, show = 0, burst = 0, nextB = rnd(1.4, 2.4), pull = 0, t = 0, st = 'play', endT = 0, taps = 0; const tapT = [], bursts = [];
    const GAP = c.relax ? [1.2, 2.2] : [1.0, 2.0], WARN = .35, puffs = [], pops = [], conf = [], flakes = [];
    if (M.id === 'snow') for (let i = 0; i < 46; i++) flakes.push({ x: Math.random() * W, y: Math.random() * H, v: 30 + Math.random() * 40, r: 1.2 + Math.random() * 2 });
    const tap = () => { if (st !== 'play' || c.over) return; p += (c.relax ? .075 : .06) * c.speed; pull = .09; taps++; tapT.push(t); tone(300 + p * 200, .03, 'square', .03); puffs.push({ x: CX + MINE[0].d + show * SPAN + 14, y: FOOT, t: 0, vx: 30 }); };
    c.on(root, 'pointerdown', e => { e.preventDefault(); tap(); });
    c.on(window, 'keydown', e => { if (e.code === 'Space' || e.code === 'Enter') { e.preventDefault(); if (!e.repeat) tap(); } });
    const end = s => { st = s; endT = 0; c.pause(true);
      if (s === 'won') { sfx.ok(); pops.push({ s: '줄다리기 승리!', x: CX, y: 200, t: 0, col: '#7dff9a' }); for (let i = 0; i < 70; i++) conf.push({ x: 120 + Math.random() * 612, y: -10 - Math.random() * 120, vx: (Math.random() - .5) * 60, vy: 60 + Math.random() * 90, c: ['#ffd34a', '#ff6a8a', '#6ad0ff', '#7dff9a', '#fff'][i % 5], r: Math.random() * 6 }); c.after(1000, () => c.win()); }
      else { tone(180, .25, 'sawtooth', .05); pops.push({ s: '끌려갔다…', x: CX, y: 200, t: 0, col: '#ff8a7a' }); c.after(1000, () => c.fail('지부장 팀에게 끌려갔습니다.\n뒷정리 당번이 됐습니다.')); } };
    window.__toegun.tug = { st: () => ({ p: +p.toFixed(3), burst: +burst.toFixed(2), warn: burst <= 0 && nextB < WARN, nextB: +nextB.toFixed(2), t: +t.toFixed(2), st, taps, map: M.id, sid: me }) };
    c.cleanup(() => { window.__tugLast = { st, p: +p.toFixed(3), t: +t.toFixed(2), taps, map: M.id, staff: me, relax: !!c.relax, bursts }; delete window.__toegun.tug; });

    /* ---------- 그리기 도구 ---------- */
    const person = (s, fx, lean, legUp) => { const P = PART[s]; if (!P) return; g.setTransform(1, 0, 0, 1, 0, 0); const ox = Math.round(fx * 2), oy = Math.round(FOOT * 2);
      g.drawImage(P.l.c, ox + P.l.x, oy + P.l.y - (legUp || 0)); g.drawImage(P.r.c, ox + P.r.x, oy + P.r.y); g.drawImage(P.u.c, ox + P.u.x + lean, oy + P.u.y + Math.abs(lean) / 2); g.setTransform(2, 0, 0, 2, 0, 0); };
    const shadow = x => { g.fillStyle = 'rgba(0,0,0,.22)'; g.beginPath(); g.ellipse(x, FOOT + 2, 32, 7, 0, 0, 7); g.fill(); };
    const RY = FOOT - 46;
    const rope = ox => { const x0 = CX - 330 + ox, x1 = CX + 330 + ox, sag = 6 - Math.min(5, Math.abs(p) * 2 + (burst > 0 ? 2 : 0));
      const yAt = x => { const u = (x - x0) / (x1 - x0); return RY + Math.sin(u * Math.PI) * sag; };
      g.lineCap = 'round'; g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 9; g.beginPath(); for (let x = x0; x <= x1; x += 10) { if (x === x0) g.moveTo(x, yAt(x) + 1); else g.lineTo(x, yAt(x) + 1); } g.stroke();
      g.strokeStyle = '#c89a5e'; g.lineWidth = 7; g.stroke(); g.strokeStyle = '#8a6243'; g.lineWidth = 2; const ph = (ox * .5) % 8;
      for (let x = x0 + 4; x < x1 - 4; x += 8) { const y = yAt(x + ph); g.beginPath(); g.moveTo(x + ph - 3, y - 3); g.lineTo(x + ph + 2, y + 3); g.stroke(); }
      g.strokeStyle = 'rgba(255,255,255,.3)'; g.lineWidth = 1.5; g.beginPath(); for (let x = x0; x <= x1; x += 10) { if (x === x0) g.moveTo(x, yAt(x) - 2); else g.lineTo(x, yAt(x) - 2); } g.stroke();
      const rx = CX + ox, ry = yAt(rx); g.fillStyle = '#d8302a'; g.beginPath(); g.moveTo(rx - 7, ry); g.lineTo(rx + 7, ry); g.lineTo(rx + 4, ry + 34); g.lineTo(rx, ry + 28); g.lineTo(rx - 4, ry + 34); g.closePath(); g.fill(); g.strokeStyle = '#7a1410'; g.lineWidth = 1.5; g.stroke(); g.fillStyle = '#ffd34a'; g.beginPath(); g.arc(rx, ry, 5, 0, 7); g.fill(); };
    const bubble = (s, x, y, col) => { F(g, 15, 900); const w = g.measureText(s).width + 24; g.fillStyle = '#fffdf6'; g.strokeStyle = '#1d1b22'; g.lineWidth = 3; g.beginPath(); g.roundRect(x - w / 2, y - 16, w, 32, 10); g.fill(); g.stroke();
      g.beginPath(); g.moveTo(x - 8, y + 15); g.lineTo(x + 2, y + 27); g.lineTo(x + 10, y + 15); g.fill(); g.stroke(); g.fillStyle = '#fffdf6'; g.fillRect(x - 7, y + 12, 16, 4); g.fillStyle = col; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(s, x, y + 1); };

    c.frame(dt => {
      if (st === 'play') {
        t += dt; nextB -= dt; if (nextB <= 0) { burst = rnd(.7, 1.1); nextB = burst + rnd(GAP[0], GAP[1]); bursts.push(+t.toFixed(2)); tone(140, .18, 'sawtooth', .04); } burst = Math.max(0, burst - dt); pull = Math.max(0, pull - dt);
        p -= (burst > 0 ? .4 : .2) * dt;
        if (p >= 1) end('won'); else if (p <= -1) end('fail');
        if (burst > 0 && Math.random() < dt * 14) { const o = THEIRS[Math.floor(Math.random() * 3)]; puffs.push({ x: CX - o.d + show * SPAN - 14, y: FOOT, t: 0, vx: -30 }); }
      } else endT += dt;
      show += (Math.max(-1, Math.min(1, p)) - show) * Math.min(1, dt * 12);
      while (tapT.length && tapT[0] < t - 1) tapT.shift(); tpsEl.textContent = tapT.length.toFixed(1);
      { const v = Math.max(-1, Math.min(1, show)), wv = Math.abs(v) * 50; fill.style.left = (v < 0 ? 50 - wv : 50) + '%'; fill.style.width = wv + '%'; fill.style.background = v < 0 ? '#e8503c' : '#3cc86a'; }
      const ox = Math.round(show * SPAN);
      g.setTransform(2, 0, 0, 2, 0, 0); g.drawImage(bgC, 0, 0, W, H);
      /* 지부장(단상) */
      const warn = st === 'play' && burst <= 0 && nextB < WARN, face = st === 'won' ? 'shock' : st === 'fail' ? 'smug' : burst > 0 ? 'angry' : p < -.45 ? 'smug' : 'idle';
      const bu = bustOf(FACES[face], face, 84, 46), shake = burst > 0 && st === 'play' ? (Math.floor(t * 30) % 2 ? 1 : -1) : 0; if (bu) g.drawImage(bu.c, BX - 42 - bu.x + shake, BY - 42, bu.w, bu.h); g.drawImage(podC, BX - 75, 238, 150, 64);
      /* 사람들(바깥쪽부터) */
      const leanT = st === 'won' ? 10 : burst > 0 ? -8 : -4, leanM = st === 'fail' ? -10 : pull > 0 ? 8 : 4;
      for (let i = 2; i >= 0; i--) { shadow(CX - THEIRS[i].d + ox); shadow(CX + MINE[i].d + ox); }
      for (let i = 2; i >= 0; i--) { person(THEIRS[i].sid, CX - THEIRS[i].d + ox, leanT, 0); person(MINE[i].sid, CX + MINE[i].d + ox, i === 0 ? leanM : (st === 'fail' ? -10 : 4 + (pull > 0 && i === 1 ? 2 : 0)), 0); }
      rope(ox);
      /* 나 표시 */
      { const mx = CX + MINE[0].d + ox, y = FOOT - PH / 2 - 16; g.fillStyle = '#ffd34a'; g.strokeStyle = '#1d1b22'; g.lineWidth = 2; g.beginPath(); g.roundRect(mx - 14, y - 11, 28, 18, 6); g.fill(); g.stroke(); g.beginPath(); g.moveTo(mx - 5, y + 7); g.lineTo(mx, y + 13); g.lineTo(mx + 5, y + 7); g.fill(); g.stroke(); g.fillStyle = '#ffd34a'; g.fillRect(mx - 4, y + 5, 8, 3); g.fillStyle = '#1d1b22'; F(g, 11, 900); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('나', mx, y - 1.5); }
      /* 먼지 · 눈 · 글자 · 색종이 */
      for (let i = puffs.length - 1; i >= 0; i--) { const q2 = puffs[i]; q2.t += dt; if (q2.t > .4) { puffs.splice(i, 1); continue; } const k = q2.t / .4; g.fillStyle = M.id === 'snow' ? `rgba(255,255,255,${.7 * (1 - k)})` : `rgba(255,248,230,${.55 * (1 - k)})`; g.beginPath(); g.arc(q2.x + q2.vx * q2.t, q2.y - 4 - k * 10, 4 + k * 8, 0, 7); g.fill(); }
      if (puffs.length > 40) puffs.splice(0, puffs.length - 40);
      for (const f of flakes) { f.y += f.v * dt; f.x += Math.sin(f.y * .03) * .3; if (f.y > H) { f.y = -4; f.x = Math.random() * W; } g.fillStyle = 'rgba(255,255,255,.9)'; g.beginPath(); g.arc(f.x, f.y, f.r, 0, 7); g.fill(); }
      for (const q2 of pops) { q2.t += dt; const k = Math.min(1, q2.t / .16); F(g, 38 * (1.3 - .3 * k), 900); g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 7; g.strokeStyle = '#141210'; g.globalAlpha = k; g.strokeText(q2.s, q2.x, q2.y); g.fillStyle = q2.col; g.fillText(q2.s, q2.x, q2.y); g.globalAlpha = 1; }
      for (const q2 of conf) { q2.x += q2.vx * dt; q2.y += q2.vy * dt; q2.r += dt * 6; g.fillStyle = q2.c; g.fillRect(q2.x, q2.y, 7, 4 + Math.abs(Math.sin(q2.r)) * 4); }
      /* 지부장 말풍선 */
      const bx = BX + 40, by = 76;
      if (st === 'won') bubble(endT < .45 ? '어어어?!' : '내가 뒷정리라니…', bx, by, '#2d5a8a'); else if (st === 'fail') bubble('뒷정리 잘 부탁해~', bx, by, '#c8302a');
      else if (burst > 0) bubble('으랏차!', bx, by, '#c8302a'); else if (warn) bubble('흡…', bx, by, '#7a5a10'); else if (t < 1.2) bubble('지는 팀이 뒷정리!', bx, by, '#2d5a8a');
      g.textAlign = 'left';
    });
  } });
