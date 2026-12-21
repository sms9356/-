/* ==== 우산 의전(rain) v9.3 리마스터 — 비 오는 퇴근길 5곳 · 지부장(BOSS_FACE 상반신 + 코드 그림 바지 · 구두)을 차까지 · 나는 직원 9명 중 하나(사용자 전신 그림) · 효과: 두 겹 빗줄기 · 우산에 튀는 빗방울 · 우산 끝 물줄기 · 바닥 파문 · 물웅덩이 반사 · 번개(번쩍 · 천둥 · 흔들림) · 가로등 빛 · 젖는 정장 · 발밑 물튀김 · 전조등 · 의전 완료 도장 ==== */
/* 규칙은 그대로(도트 단위): 지부장 출발 14 → 차 186, 0.45~1.1초마다 속도 다시 정함(늦으면 서두름, 완화 0.8배), 우산 ← → 96/초 · 마우스 최대 150/초, 우산과 (지부장 + 4)가 9 이내면 가림,
   못 가리면 젖음 초당 48(완화 34) · 가리면 초당 4 마름, 100이면 '지부장의 정장이 흠뻑 젖었습니다.' 실패 · 14초
   바뀐 것(조금 어렵게): 보통에서는 가끔 돌풍이 불어 비가 비스듬히 내림 — 비 그늘이 바람 부는 쪽으로 최대 4 밀려서 우산을 바람이 오는 쪽으로 조금 더 기울여야 함(빗줄기 · 바람 화살표 · 바닥 비 그늘로 보임). 완화는 바람 없음 */
const UMB_MAPS = [
  { id: 'front', name: '지력상사 정문 앞', sky: ['#0e1424', '#26304c'], rain: 1, thunder: [4, 7], neon: ['#ffd98a', '#9fd4ff'], umb: '#2d4a8a' },
  { id: 'cross', name: '비 오는 횡단보도', sky: ['#101626', '#2c3450'], rain: 1, thunder: [4, 7], neon: ['#ff7a7a', '#7dff9a'], umb: '#c8402f' },
  { id: 'park', name: '야외 주차장', sky: ['#0c1220', '#222c44'], rain: 1.1, thunder: [3.5, 6], neon: ['#fff1c9', '#9fd4ff'], umb: '#1f6a5a' },
  { id: 'alley', name: '먹자골목 지름길', sky: ['#1a1020', '#3a2238'], rain: 1, thunder: [5, 8], neon: ['#ff8fb1', '#ffd36b'], umb: '#7a3a8a' },
  { id: 'storm', name: '태풍 오는 밤', sky: ['#0a1416', '#1e3236'], rain: 1.3, thunder: [2, 3.6], neon: ['#bfe8ff', '#ffe6a8'], umb: '#3a3a3a' }
];
const UMB_NAMES = { '02': '김병살', '03': '싱유', '04': '목츄리', '05': '라무', '06': '메루', '07': '김쿼카', '08': '한아련', '09': '이투', '10': '모나양' };
const UMB_BAG = { map: -1 };
add({ id: 'rain', name: '우산 의전', cmd: '지부장이 비를 맞지 않게 우산을 씌워라', hint: '마우스 또는 ← → 로 우산 이동 · 젖음 게이지가 차면 실패 · 돌풍이 불면 비가 비스듬히 내림', boss: '비가 오는군. 김사원, 차까지만 같이 가지.', time: 14, need: 9, lv: 2, icon: '☔',
  setup(root, c) {
    const TST = window.__rainTest || null, W = 852, H = 548, FOOT = 488, PH = 300, S4 = 4, SHIFT = c.relax || (TST && TST.nowind) ? 0 : TST && TST.shift != null ? TST.shift : 4;
    let mi = TST && TST.map != null ? Math.max(0, UMB_MAPS.findIndex((m, i) => m.id === TST.map || i === TST.map)) : Math.floor(Math.random() * 5); if (!(TST && TST.map != null) && mi === UMB_BAG.map) mi = (mi + 1 + Math.floor(Math.random() * 4)) % 5; UMB_BAG.map = mi;
    const M = UMB_MAPS[mi], SIDS = Object.keys(UMB_NAMES);
    let sd = TST && TST.seed ? TST.seed : 0; const R = sd ? () => { sd = (sd * 16807) % 2147483647; return (sd - 1) / 2147483646; } : Math.random; if (sd) for (let k = 0; k < 4; k++) R();
    const rnd = (a, b) => a + R() * (b - a), pk = a => a[Math.floor(R() * a.length)];
    const me = TST && TST.staff && UMB_NAMES[TST.staff] ? TST.staff : SIDS[Math.floor(R() * 9)]; let PART = null; staffParts(me, PH, p => { PART = p; });
    const FACES = {}; for (const f of ['idle', 'sus', 'angry', 'smug']) { const im = new Image(); im.src = BOSS_FACE[f] || BOSS_FACE.idle; FACES[f] = im; }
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
    for (const f in FACES) { const go = () => bustOf(FACES[f], f, 56, 40); if (FACES[f].complete && FACES[f].naturalWidth) go(); else FACES[f].addEventListener('load', go, { once: true }); }
    let ds = 23 + mi * 71; const rr = () => { ds = (ds * 16807) % 2147483647; return (ds - 1) / 2147483646; };
    if (!document.getElementById('umb-css')) document.head.append(h('style', { id: 'umb-css' }, `
.umb{position:absolute;inset:0;overflow:hidden;background:#0e1424;font-family:'Galmuri11','Galmuri Display',sans-serif;user-select:none;-webkit-user-select:none;touch-action:none;color:#fff}
.umb-cv{position:absolute;left:0;top:0;width:100%;height:100%;display:block}
.umb-tag{position:absolute;left:12px;top:10px;padding:5px 10px;border-radius:8px;background:rgba(10,12,20,.74);box-shadow:0 0 0 2px rgba(255,255,255,.14) inset;font-size:12px;line-height:1.3;pointer-events:none}
.umb-tag b{display:block;font-size:15px;color:#ffd36b}
.umb-wet{position:absolute;left:50%;top:10px;width:300px;margin-left:-150px;padding:6px 12px 8px;border-radius:12px;background:rgba(10,12,20,.74);box-shadow:0 0 0 2px rgba(255,255,255,.14) inset;pointer-events:none;font-size:12px}
.umb-wet .umb-lb{display:flex;justify-content:space-between;margin-bottom:5px}.umb-wet .umb-lb em{font-style:normal;color:#9fd4ff}
.umb-tr{position:relative;height:14px;border-radius:7px;background:#1c2230;box-shadow:0 0 0 2px rgba(255,255,255,.2) inset;overflow:hidden}
.umb-tr i{position:absolute;left:2px;top:2px;bottom:2px;width:0;border-radius:5px;background:linear-gradient(90deg,#3a8fb7,#7fd0ff)}
.umb-tr i.hot{background:linear-gradient(90deg,#d8503c,#ff8a6a)}
.umb-wind{position:absolute;right:12px;top:10px;padding:5px 10px;border-radius:8px;background:rgba(10,12,20,.74);box-shadow:0 0 0 2px rgba(255,255,255,.14) inset;font-size:12px;text-align:center;pointer-events:none;min-width:92px}
.umb-wind b{display:block;font-size:20px;line-height:1.1;color:#ffd36b;transition:transform .15s}
.umb-over{position:absolute;inset:0;pointer-events:none;background:radial-gradient(ellipse 70% 75% at 50% 50%,rgba(0,0,0,0) 55%,rgba(0,0,0,.5) 100%),linear-gradient(180deg,rgba(160,180,210,0) 55%,rgba(160,180,210,.13) 100%)}
.umb-flash{position:absolute;inset:0;pointer-events:none;background:#dcebff;opacity:0}
`));
    root.classList.add('umb'); root.style.background = M.sky[0];
    const cv = h('canvas', { class: 'umb-cv', width: W * 2, height: H * 2 }), g = cv.getContext('2d');
    const wetFill = h('i'), wetTxt = h('em', null, '0%'), distEl = h('span', null, '차까지 30m'), windArrow = h('b', null, '·'), windTxt = h('span', null, '잔잔');
    const flashEl = h('div', { class: 'umb-flash' });
    root.append(cv, h('div', { class: 'umb-over' }), flashEl, h('div', { class: 'umb-tag' }, h('b', null, M.name), `지부장님을 차까지 · 나: ${UMB_NAMES[me]}`),
      h('div', { class: 'umb-wet' }, h('div', { class: 'umb-lb' }, h('span', null, '☔ 지부장 젖음 ', wetTxt), distEl), h('div', { class: 'umb-tr' }, wetFill)));
    if (!c.relax) root.append(h('div', { class: 'umb-wind' }, '바람', windArrow, windTxt));
    const mk = (w, hh) => { const k = document.createElement('canvas'); k.width = w * 2; k.height = hh * 2; const q = k.getContext('2d'); q.scale(2, 2); return [k, q]; };
    const F = (q, px, wt) => { q.font = `${wt || 700} ${px}px 'Galmuri11',sans-serif`; };
    const SKYL = 330, ROAD0 = 330, CURB = 410, CARX = 650;
    const LAMPS = M.id === 'alley' ? [260, 520] : [120, 420, 620];

    /* ---------- 하늘(번개는 하늘과 건물 사이에 그림) ---------- */
    const [skyC, sq] = mk(W, SKYL); { const gr = sq.createLinearGradient(0, 0, 0, SKYL); gr.addColorStop(0, M.sky[0]); gr.addColorStop(1, M.sky[1]); sq.fillStyle = gr; sq.fillRect(0, 0, W, SKYL);
      sq.fillStyle = 'rgba(0,0,0,.28)'; for (let i = 0; i < 12; i++) { sq.beginPath(); sq.ellipse(rr() * W, 30 + rr() * 110, 90 + rr() * 140, 18 + rr() * 16, 0, 0, 7); sq.fill(); }
      sq.fillStyle = 'rgba(255,255,255,.04)'; for (let i = 0; i < 8; i++) { sq.beginPath(); sq.ellipse(rr() * W, 40 + rr() * 90, 80 + rr() * 100, 12, 0, 0, 7); sq.fill(); } }
    /* ---------- 거리(건물 · 도로 · 보도 · 물웅덩이 반사) ---------- */
    const [cityC, q] = mk(W, H); {
      const win = (x, y, w, hh, on) => { q.fillStyle = on ? M.neon[0] : '#1a1e2c'; q.globalAlpha = on ? .55 + rr() * .35 : 1; q.fillRect(x, y, w, hh); q.globalAlpha = 1; };
      const bld = (x, w, top, col) => { q.fillStyle = col; q.fillRect(x, top, w, SKYL - top + 2); q.fillStyle = 'rgba(255,255,255,.05)'; q.fillRect(x, top, w, 3); for (let yy = top + 14; yy < SKYL - 20; yy += 22) for (let xx = x + 10; xx < x + w - 16; xx += 20) win(xx, yy, 11, 12, rr() < .5); };
      for (let x = -10; x < W;) { const w = 60 + Math.floor(rr() * 60), top = 70 + Math.floor(rr() * 80); q.fillStyle = '#161b2a'; q.fillRect(x, top, w, SKYL - top); for (let yy = top + 10; yy < SKYL; yy += 16) for (let xx = x + 6; xx < x + w - 8; xx += 12) if (rr() < .3) { q.fillStyle = M.neon[0]; q.globalAlpha = .3; q.fillRect(xx, yy, 5, 6); q.globalAlpha = 1; } x += w + 4; }
      if (M.id === 'front') { bld(0, 330, 96, '#2a3046'); q.fillStyle = '#ffe9b0'; q.fillRect(60, 250, 180, 80); q.fillStyle = 'rgba(40,30,20,.55)'; for (let x = 60; x < 240; x += 45) q.fillRect(x, 250, 3, 80); q.fillStyle = '#3a3f52'; q.fillRect(50, 236, 200, 14);
        q.fillStyle = '#0c0e16'; q.fillRect(86, 112, 160, 34); q.strokeStyle = '#ffd98a'; q.lineWidth = 2; q.strokeRect(86, 112, 160, 34); q.fillStyle = '#ffd98a'; F(q, 20, 900); q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText('지력상사', 166, 130); bld(360, 180, 120, '#242a3e'); bld(560, 300, 140, '#20263a'); }
      else if (M.id === 'cross') { bld(0, 230, 130, '#2a2638'); bld(240, 200, 110, '#262a40'); bld(450, 410, 150, '#22283a'); const shop = (x, w, col, t) => { q.fillStyle = '#0e0f18'; q.fillRect(x, 262, w, 68); q.fillStyle = 'rgba(255,230,170,.35)'; q.fillRect(x + 6, 270, w - 12, 56); q.fillStyle = '#0c0d16'; q.fillRect(x + w / 2 - 50, 238, 100, 22); q.strokeStyle = col; q.lineWidth = 2; q.strokeRect(x + w / 2 - 50, 238, 100, 22); q.fillStyle = col; F(q, 13, 900); q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText(t, x + w / 2, 249.5); };
        shop(20, 190, '#7dff9a', '편의점'); shop(250, 170, '#ff7a7a', '약국'); shop(470, 160, '#ffd36b', '꽃집'); }
      else if (M.id === 'park') { bld(0, 852, 160, '#1c2232'); q.fillStyle = '#2a2f3e'; q.fillRect(0, 240, W, 90); q.fillStyle = '#3a4054'; for (let x = 0; x < W; x += 60) q.fillRect(x, 240, 4, 90); q.fillStyle = '#0e1018'; q.fillRect(0, 236, W, 6); q.fillStyle = '#ffd36b'; F(q, 14, 900); q.textAlign = 'left'; q.textBaseline = 'middle'; q.fillText('P 지력상사 임원 주차장', 30, 214); }
      else if (M.id === 'alley') { bld(0, 852, 110, '#2a1e2c'); const lan = (x, y) => { q.fillStyle = '#c8402f'; q.beginPath(); q.ellipse(x, y, 11, 15, 0, 0, 7); q.fill(); q.fillStyle = 'rgba(255,200,120,.6)'; q.fillRect(x - 6, y - 10, 12, 20); }; q.strokeStyle = '#1a1014'; q.lineWidth = 1.5; q.beginPath(); q.moveTo(0, 200); q.quadraticCurveTo(426, 250, W, 200); q.stroke(); for (let x = 40; x < W; x += 80) lan(x, 214 + Math.sin(x / W * Math.PI) * 22);
        const sign = (x, y, t, col) => { F(q, 16, 900); const w = q.measureText(t).width + 20; q.fillStyle = '#0c0d16'; q.fillRect(x - w / 2, y - 14, w, 28); q.strokeStyle = col; q.lineWidth = 2; q.strokeRect(x - w / 2, y - 14, w, 28); q.fillStyle = col; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText(t, x, y + 1); };
        sign(130, 270, '포장마차', '#ff8fb1'); sign(400, 282, '24시 국밥', '#ffd36b'); sign(640, 266, '노래방', '#8fd8ff'); }
      else { bld(0, 300, 140, '#1e2a2c'); bld(520, 332, 120, '#1a2426'); q.fillStyle = '#0f1a18'; for (const x of [330, 400, 470]) { q.fillRect(x - 3, 200, 6, 130); q.beginPath(); q.ellipse(x - 22, 190, 40, 26, -.5, 0, 7); q.fill(); } q.fillStyle = 'rgba(255,200,80,.85)'; F(q, 12, 900); q.textAlign = 'center'; q.fillText('⚠ 태풍 주의보', 150, 170); }
      /* 도로(차가 서는 곳): 젖은 아스팔트 · 차선 · 반사 */
      const rg = q.createLinearGradient(0, ROAD0, 0, CURB); rg.addColorStop(0, '#1a1e28'); rg.addColorStop(1, '#262b38'); q.fillStyle = rg; q.fillRect(0, ROAD0, W, CURB - ROAD0);
      q.fillStyle = 'rgba(230,226,200,.55)'; for (let x = 0; x < W; x += 70) q.fillRect(x, 368, 36, 3);
      if (M.id === 'cross') { q.fillStyle = 'rgba(240,240,240,.7)'; for (let k = 0; k < 6; k++) q.fillRect(380 + k * 22, 336, 12, 72); q.fillStyle = '#222'; q.fillRect(227, 200, 6, 136); q.fillStyle = '#111'; q.fillRect(215, 190, 30, 64); q.fillStyle = '#ff4a3a'; q.beginPath(); q.arc(230, 206, 8, 0, 7); q.fill(); q.fillStyle = '#332'; q.beginPath(); q.arc(230, 238, 8, 0, 7); q.fill(); }
      if (M.id === 'park') { q.fillStyle = 'rgba(240,240,240,.5)'; for (let x = 40; x < CARX - 40; x += 120) q.fillRect(x, 336, 3, 74); for (const x of [80, 320]) { q.fillStyle = '#2c3344'; q.beginPath(); q.roundRect(x, 340, 150, 46, 12); q.fill(); q.fillStyle = '#1a2030'; q.fillRect(x + 30, 330, 80, 18); q.fillStyle = '#111'; q.beginPath(); q.arc(x + 30, 388, 11, 0, 7); q.arc(x + 120, 388, 11, 0, 7); q.fill(); } }
      /* 보도 */
      q.fillStyle = '#8c94a4'; q.fillRect(0, CURB, W, 7); q.fillStyle = '#5c6270'; q.fillRect(0, CURB + 7, W, 3);
      const sg = q.createLinearGradient(0, CURB + 10, 0, H); sg.addColorStop(0, '#3a4050'); sg.addColorStop(1, '#2a2e3a'); q.fillStyle = sg; q.fillRect(0, CURB + 10, W, H - CURB - 10);
      q.strokeStyle = 'rgba(0,0,0,.22)'; q.lineWidth = 1; for (let y = CURB + 30; y < H; y += 26 + (y - CURB) * .08) { q.beginPath(); q.moveTo(0, y); q.lineTo(W, y); q.stroke(); } for (let x = -400; x < W + 400; x += 60) { q.beginPath(); q.moveTo(426 + (x - 426) * .55, CURB + 10); q.lineTo(x, H); q.stroke(); }
      /* 가로등 · 반사 줄기 */
      for (const x of LAMPS) { q.fillStyle = '#20242f'; q.fillRect(x - 3, 150, 6, CURB - 146); q.fillRect(x - 3, 146, 34, 5); q.fillStyle = '#fff1c9'; q.fillRect(x + 20, 151, 16, 5);
        for (let y = CURB + 14; y < H; y += 3) { q.fillStyle = `rgba(255,236,180,${.10 * (1 - (y - CURB) / 160)})`; q.fillRect(x + 28 - 6 + Math.sin(y * .7) * 2, y, 12, 2); } }
      for (let i = 0; i < 14; i++) { const x = rr() * W, w = 6 + rr() * 10, col = M.neon[i % 2]; for (let y = ROAD0 + 6; y < CURB; y += 3) { q.fillStyle = col; q.globalAlpha = .06 + rr() * .06; q.fillRect(x + Math.sin(y) * 1.5, y, w, 2); } } q.globalAlpha = 1;
      /* 물웅덩이(하늘 · 불빛이 비침) */
      for (const [x, y, w] of [[180, 452, 110], [470, 520, 150], [700, 470, 90], [60, 530, 80]]) { q.save(); q.beginPath(); q.ellipse(x, y, w / 2, w / 9, 0, 0, 7); q.clip(); const pg = q.createLinearGradient(0, y - w / 9, 0, y + w / 9); pg.addColorStop(0, M.sky[1]); pg.addColorStop(1, '#141822'); q.fillStyle = pg; q.fillRect(x - w, y - w, w * 2, w * 2); for (let k = 0; k < 4; k++) { q.fillStyle = M.neon[k % 2]; q.globalAlpha = .25; q.fillRect(x - w / 2 + rr() * w, y - w / 9, 4 + rr() * 6, w / 4.5); } q.globalAlpha = 1; q.restore(); q.strokeStyle = 'rgba(200,220,255,.25)'; q.lineWidth = 1; q.beginPath(); q.ellipse(x, y, w / 2, w / 9, 0, 0, 7); q.stroke(); }
    }
    /* 지부장 차(검은 세단 · 왼쪽을 봄) */
    const [carC, cq] = mk(240, 130); { cq.fillStyle = 'rgba(0,0,0,.4)'; cq.beginPath(); cq.ellipse(120, 120, 116, 9, 0, 0, 7); cq.fill();
      cq.fillStyle = '#14161c'; cq.beginPath(); cq.moveTo(6, 96); cq.lineTo(10, 70); cq.quadraticCurveTo(24, 62, 56, 58); cq.lineTo(84, 30); cq.quadraticCurveTo(130, 22, 176, 30); cq.lineTo(206, 58); cq.quadraticCurveTo(232, 62, 236, 80); cq.lineTo(236, 104); cq.lineTo(8, 108); cq.closePath(); cq.fill();
      cq.fillStyle = 'rgba(255,255,255,.18)'; cq.fillRect(14, 72, 220, 2); cq.fillStyle = '#2a3446'; cq.beginPath(); cq.moveTo(90, 36); cq.lineTo(126, 33); cq.lineTo(126, 58); cq.lineTo(66, 58); cq.closePath(); cq.fill(); cq.beginPath(); cq.moveTo(132, 33); cq.lineTo(172, 36); cq.lineTo(196, 58); cq.lineTo(132, 58); cq.closePath(); cq.fill();
      cq.fillStyle = 'rgba(180,210,255,.25)'; cq.beginPath(); cq.moveTo(96, 37); cq.lineTo(110, 36); cq.lineTo(90, 56); cq.lineTo(78, 56); cq.closePath(); cq.fill();
      cq.strokeStyle = 'rgba(255,255,255,.12)'; cq.lineWidth = 1.5; cq.beginPath(); cq.moveTo(129, 34); cq.lineTo(129, 104); cq.stroke(); cq.fillStyle = '#c8c8c8'; cq.fillRect(110, 70, 10, 3); cq.fillRect(160, 70, 10, 3);
      cq.fillStyle = '#fff6d8'; cq.fillRect(6, 74, 12, 9); cq.fillStyle = '#ff3a2a'; cq.fillRect(228, 76, 8, 10);
      for (const x of [50, 190]) { cq.fillStyle = '#0a0a0c'; cq.beginPath(); cq.arc(x, 106, 20, 0, 7); cq.fill(); cq.fillStyle = '#5a5e66'; cq.beginPath(); cq.arc(x, 106, 9, 0, 7); cq.fill(); }
      cq.fillStyle = '#e8c870'; F(cq, 8, 900); cq.textAlign = 'center'; cq.fillText('지력 1호', 120, 98); }
    /* 빛(더하기 합성): 가로등 · 간판 · 전조등 */
    const [glowC, lq] = mk(W, H); { for (const x of LAMPS) { const gl = lq.createRadialGradient(x + 28, 156, 2, x + 28, 156, 90); gl.addColorStop(0, 'rgba(255,240,190,.55)'); gl.addColorStop(1, 'rgba(255,240,190,0)'); lq.fillStyle = gl; lq.fillRect(x - 70, 60, 200, 200);
        const cg = lq.createLinearGradient(0, 156, 0, FOOT); cg.addColorStop(0, 'rgba(255,240,190,.16)'); cg.addColorStop(1, 'rgba(255,240,190,.02)'); lq.fillStyle = cg; lq.beginPath(); lq.moveTo(x + 20, 156); lq.lineTo(x - 50, FOOT + 20); lq.lineTo(x + 110, FOOT + 20); lq.lineTo(x + 36, 156); lq.closePath(); lq.fill(); }
      const hx = CARX + 8, hy = 310 + 78; const hb = lq.createLinearGradient(hx, 0, hx - 300, 0); hb.addColorStop(0, 'rgba(255,246,210,.42)'); hb.addColorStop(1, 'rgba(255,246,210,0)'); lq.fillStyle = hb; lq.beginPath(); lq.moveTo(hx, hy - 4); lq.lineTo(hx - 300, hy - 46); lq.lineTo(hx - 300, hy + 40); lq.lineTo(hx, hy + 6); lq.closePath(); lq.fill(); }
    /* 거리 + 빛을 한 장으로(매 프레임 큰 그림 한 번만) · 하늘까지 합친 배경 */
    cityC.getContext('2d').save(); { const cq2 = cityC.getContext('2d'); cq2.setTransform(1, 0, 0, 1, 0, 0); cq2.globalCompositeOperation = 'lighter'; cq2.globalAlpha = .9; cq2.drawImage(glowC, 0, 0); cq2.restore(); }
    const [bgC, bq] = mk(W, H); bq.drawImage(skyC, 0, 0, W, SKYL); bq.drawImage(cityC, 0, 0, W, H);

    /* ---------- 상태(원래 식 · 도트 단위) ---------- */
    let bx = 14, bv = 30, chg = 0, ux = 20, wet = 0, t = 0, useMouse = false, mx = 20, lastM = 20, st = 'play', endT = 0;
    let wind = 0, windT = 0, gustNext = c.relax || (TST && TST.nowind) ? 1e9 : rnd(1.6, 2.8), gust = 0, gustDir = 1, thunderT = rnd(1.2, 2.4), flash = 0, bolt = null, boomT = -1, shake = 0, wetPeak = 0, uncoverT = 0;
    const keys = {}, drops = [], rip = [], parts = [], steps = { ph: 0, t: 0 }; let HUD = [], FO = ''; const OFF = (TST && TST.off) || [];
    /* 빗줄기: 두 겹 무늬(타일)를 내리며 바람만큼 기울임 — 줄 하나하나 긋는 것보다 훨씬 가벼움 */
    const RL = [(() => { const L = { T: 240, v: 760 }, k = document.createElement('canvas'); k.width = k.height = L.T * 2; const kq = k.getContext('2d'); kq.scale(2, 2); kq.lineCap = 'round';
      /* 먼 비(가늘고 짧고 흐림) + 가까운 비(굵고 길고 밝음)를 한 장에 */
      for (const [n, len, a, w] of [[Math.round(12 * M.rain), 10, .26, 1], [Math.round(16 * M.rain), 22, .5, 1.4]]) { kq.strokeStyle = w > 1 ? `rgba(200,220,255,${a})` : `rgba(170,195,235,${a})`; kq.lineWidth = w;
        for (let m = 0; m < n; m++) { const x = 2 + Math.random() * (L.T - 4), y = Math.random() * L.T, ln = len * (.7 + Math.random() * .6); for (const oy of [0, -L.T]) { kq.beginPath(); kq.moveTo(x, y + oy); kq.lineTo(x, y + oy + ln); kq.stroke(); } } }
      return { ...L, pat: g.createPattern(k, 'repeat'), s: 0 }; })()];
    const cov = () => Math.abs(ux + wind * SHIFT - (bx + 4)) <= 9;
    c.on(root, 'pointermove', e => { const r = cv.getBoundingClientRect(); mx = clamp((e.clientX - r.left) / r.width * 213, 0, 213); });
    c.on(root, 'pointerdown', e => { const r = cv.getBoundingClientRect(); mx = clamp((e.clientX - r.left) / r.width * 213, 0, 213); useMouse = true; lastM = mx; });
    c.on(window, 'keydown', e => { if (/^(ArrowLeft|ArrowRight|KeyA|KeyD)$/.test(e.code)) { e.preventDefault(); keys[e.code] = true; } });
    c.on(window, 'keyup', e => { keys[e.code] = false; });
    const end = s => { st = s; endT = 0; c.pause(true);
      if (s === 'won') { sfx.ok(); tone(880, .08, 'square', .03); c.after(1100, () => c.win()); }
      else { tone(180, .25, 'sawtooth', .05); for (let i = 0; i < 26; i++) parts.push({ x: bx * S4 + 16 + (Math.random() - .5) * 40, y: FOOT - 150 + Math.random() * 30, vx: (Math.random() - .5) * 220, vy: -120 - Math.random() * 160, t: 0, life: .7, k: 'drop' }); c.after(1000, () => c.fail('지부장의 정장이 흠뻑 젖었습니다.\n우산이 머리 위를 벗어났습니다.')); } };
    window.__toegun.rain = { st: () => ({ bx: +bx.toFixed(2), ux: +ux.toFixed(2), wet: +wet.toFixed(1), cover: cov(), wind: +wind.toFixed(3), shift: +(wind * SHIFT).toFixed(2), t: +t.toFixed(2), st, map: M.id, sid: me }) };
    c.cleanup(() => { window.__rainLast = { st, t: +t.toFixed(2), wet: +wet.toFixed(1), wetPeak: +wetPeak.toFixed(1), bx: +bx.toFixed(1), map: M.id, staff: me, relax: !!c.relax, uncoverT: +uncoverT.toFixed(2) }; delete window.__toegun.rain; });

    /* ---------- 그리기 도구 ---------- */
    const wetC = document.createElement('canvas'), wq = wetC.getContext('2d');
    const drawBoss = (x, walk, ph, face) => { const lA = walk ? (ph ? -5 : 0) : 0, lB = walk ? (ph ? 0 : -5) : 0, wk = Math.min(1, wet / 100);
      g.fillStyle = 'rgba(0,0,0,.3)'; g.beginPath(); g.ellipse(x, FOOT + 2, 30, 6, 0, 0, 7); g.fill();
      const tr = `rgb(${Math.round(35 - 12 * wk)},${Math.round(37 - 10 * wk)},${Math.round(46 - 8 * wk)})`; g.fillStyle = tr; g.fillRect(x - 17, FOOT - 58 + lA, 15, 52); g.fillRect(x + 2, FOOT - 58 + lB, 15, 52); g.fillStyle = 'rgba(255,255,255,.08)'; g.fillRect(x - 15, FOOT - 58 + lA, 3, 50); g.fillRect(x + 4, FOOT - 58 + lB, 3, 50);
      g.fillStyle = '#0d0d10'; g.beginPath(); g.roundRect(x - 21, FOOT - 9 + lA, 21, 10, 4); g.fill(); g.beginPath(); g.roundRect(x + 1, FOOT - 9 + lB, 21, 10, 4); g.fill(); g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(x - 17, FOOT - 8 + lA, 6, 2); g.fillRect(x + 5, FOOT - 8 + lB, 6, 2);
      const bu = bustOf(FACES[face], face, 56, 40); if (bu) { const bob = walk && ph ? -2 : 0, by = FOOT - 58 - 96 + bob;
        if (wk > .02) { if (wetC.width !== Math.ceil(bu.w * 2)) { wetC.width = Math.ceil(bu.w * 2); wetC.height = Math.ceil(bu.h * 2); } wq.clearRect(0, 0, wetC.width, wetC.height); wq.drawImage(bu.c, 0, 0, wetC.width, wetC.height); wq.globalCompositeOperation = 'source-atop'; wq.fillStyle = `rgba(20,40,90,${.42 * wk})`; wq.fillRect(0, wetC.height * .55, wetC.width, wetC.height); wq.fillStyle = `rgba(40,70,120,${.18 * wk})`; wq.fillRect(0, 0, wetC.width, wetC.height); wq.globalCompositeOperation = 'source-over'; g.drawImage(wetC, x - 28 - bu.x, by, bu.w, bu.h); }
        else g.drawImage(bu.c, x - 28 - bu.x, by, bu.w, bu.h);
        if (wk > .15) { g.fillStyle = 'rgba(170,215,255,.85)'; for (let k = 0; k < Math.round(wk * 7); k++) { const yy = by + 10 + ((t * 60 + k * 23) % 70), xx = x - 22 + k * 7; g.beginPath(); g.ellipse(xx, yy, 1.6, 3, 0, 0, 7); g.fill(); } } }
      g.fillStyle = '#1e2028'; g.fillRect(x - 21, FOOT - 64, 42, 9); g.fillStyle = '#c8a040'; g.fillRect(x - 4, FOOT - 63, 8, 7);
      g.fillStyle = '#f0c8a0'; g.strokeStyle = '#1d1b22'; g.lineWidth = 1.5; for (const [hx, o] of [[-34, walk && ph ? 3 : 0], [34, walk && !ph ? 3 : 0]]) { g.beginPath(); g.arc(x + hx, FOOT - 62 + o, 5.5, 0, 7); g.fill(); g.stroke(); } };
    const drawMe = (x, walk, ph) => { if (!PART) return; g.setTransform(1, 0, 0, 1, 0, 0); const ox = Math.round(x * 2), oy = Math.round(FOOT * 2), a = walk ? (ph ? -4 : 0) : 0, b = walk ? (ph ? 0 : -4) : 0, bob = walk && ph ? -2 : 0;
      g.drawImage(PART.l.c, ox + PART.l.x, oy + PART.l.y + a); g.drawImage(PART.r.c, ox + PART.r.x, oy + PART.r.y + b); g.drawImage(PART.u.c, ox + PART.u.x, oy + PART.u.y + bob); g.setTransform(2, 0, 0, 2, 0, 0); };
    const CY = FOOT - 186, CR = 60;
    const canopy = (U, tilt) => { const top = CY - 30;
      g.strokeStyle = '#2a2420'; g.lineWidth = 3; g.beginPath(); g.moveTo(U + tilt, top - 10); g.lineTo(U + tilt, top + 2); g.stroke();
      g.beginPath(); g.moveTo(U - CR, CY); for (let k = 0; k < 8; k++) { const x0 = U - CR + k * CR / 4, x1 = x0 + CR / 4; g.quadraticCurveTo((x0 + x1) / 2, CY - 7, x1, CY); } g.quadraticCurveTo(U + CR * .9 + tilt * .5, CY - 26, U + tilt, top); g.quadraticCurveTo(U - CR * .9 + tilt * .5, CY - 26, U - CR, CY); g.closePath();
      const gr = g.createLinearGradient(0, top, 0, CY); gr.addColorStop(0, M.umb); gr.addColorStop(1, shade(M.umb, .7)); g.fillStyle = gr; g.fill(); g.strokeStyle = '#141018'; g.lineWidth = 2.5; g.stroke();
      g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 1.5; for (let k = 1; k < 8; k++) { g.beginPath(); g.moveTo(U + tilt, top + 1); g.quadraticCurveTo(U - CR + k * CR / 4 + tilt * .3, CY - 14, U - CR + k * CR / 4, CY - 3); g.stroke(); }
      g.strokeStyle = 'rgba(255,255,255,.28)'; g.lineWidth = 3; g.beginPath(); g.moveTo(U - CR * .6, CY - 12); g.quadraticCurveTo(U - CR * .35 + tilt * .4, top + 8, U - 6 + tilt, top + 4); g.stroke();
      const sh = (t * 1.3) % 2; if (sh < 1) { g.strokeStyle = `rgba(255,255,255,${.25 * Math.sin(sh * Math.PI)})`; g.lineWidth = 2; g.beginPath(); g.moveTo(U - CR + sh * CR * 2 - 8, CY - 18); g.lineTo(U - CR + sh * CR * 2 + 4, CY - 8); g.stroke(); } };
    const shade = (hex, k) => { const v = parseInt(hex.slice(1), 16); return `rgb(${(v >> 16) * k | 0},${((v >> 8) & 255) * k | 0},${(v & 255) * k | 0})`; };
    const bubble = (s, x, y, col) => { F(g, 15, 900); const w = g.measureText(s).width + 24; g.fillStyle = '#fffdf6'; g.strokeStyle = '#1d1b22'; g.lineWidth = 3; g.beginPath(); g.roundRect(x - w / 2, y - 16, w, 32, 10); g.fill(); g.stroke();
      g.beginPath(); g.moveTo(x - 8, y + 15); g.lineTo(x + 2, y + 27); g.lineTo(x + 10, y + 15); g.fill(); g.stroke(); g.fillStyle = '#fffdf6'; g.fillRect(x - 7, y + 12, 16, 4); g.fillStyle = col; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(s, x, y + 1); };
    const mkBolt = () => { const p = []; let x = 120 + Math.random() * 600, y = 0; p.push([x, y]); while (y < 150 + Math.random() * 90) { x += (Math.random() - .5) * 46; y += 14 + Math.random() * 20; p.push([x, y]); } const br = []; const k = 2 + Math.floor(Math.random() * (p.length - 3)); let bx2 = p[k][0], by2 = p[k][1]; br.push([bx2, by2]); for (let i = 0; i < 4; i++) { bx2 += (Math.random() < .5 ? -1 : 1) * (10 + Math.random() * 16); by2 += 14 + Math.random() * 12; br.push([bx2, by2]); } return { p, br, t: 0 }; };
    const line = pts => { g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke(); };

    c.frame(dt => {
      if (st === 'play') {
        t += dt; chg -= dt;
        if (chg <= 0) { chg = rnd(.45, 1.1); const lag = 14 + 172 * t / 7.8 - bx; bv = pk(lag > 24 ? [52, 60] : lag > 6 ? [34, 52, 60] : [-22, 0, 28, 34, 52, 60]) * (c.relax ? .8 : 1); }
        bx = clamp(bx + bv * dt, 8, 200);
        if (Math.abs(mx - lastM) > .5) { useMouse = true; lastM = mx; } const ax = (keys.ArrowRight || keys.KeyD ? 1 : 0) - (keys.ArrowLeft || keys.KeyA ? 1 : 0);
        if (ax) { useMouse = false; ux += ax * 96 * dt; } else if (useMouse) ux += clamp(mx - ux, -150 * dt, 150 * dt); ux = clamp(ux, 6, 207);
        /* 돌풍(보통만): 잔잔 → 한쪽으로 1.0~1.6초 → 잔잔 */
        gustNext -= dt; if (gustNext <= 0) { gustDir = R() < .5 ? -1 : 1; gust = rnd(1.0, 1.6); gustNext = gust + rnd(1.0, 2.0); } gust = Math.max(0, gust - dt); wind += ((gust > 0 ? gustDir : 0) - wind) * Math.min(1, dt * 3.2);
        if (bx >= 186) end('won');
        else { if (!cov()) { wet += (c.relax ? 34 : 48) * dt; uncoverT += dt; if (Math.random() < dt * 30) parts.push({ x: (bx + 4) * S4 + (Math.random() - .5) * 40, y: FOOT - 158, vx: (Math.random() - .5) * 120, vy: -60 - Math.random() * 90, t: 0, life: .4, k: 'drop' }); } else wet = Math.max(0, wet - 4 * dt);
          wetPeak = Math.max(wetPeak, wet); if (wet >= 100) end('fail'); }
      } else endT += dt;
      /* 번개 · 천둥(눈으로만, 판정과 무관) */
      thunderT -= dt; if (thunderT <= 0 && st === 'play') { thunderT = M.thunder[0] + Math.random() * (M.thunder[1] - M.thunder[0]); flash = 1; bolt = mkBolt(); boomT = .25 + Math.random() * .35; }
      if (boomT > 0) { boomT -= dt; if (boomT <= 0) { tone(55, .6, 'sawtooth', .05); tone(82, .4, 'square', .025); shake = .3; } }
      flash = Math.max(0, flash - dt * 4); shake = Math.max(0, shake - dt); if (bolt) { bolt.t += dt; if (bolt.t > .3) bolt = null; }
      { const w100 = Math.round(Math.min(100, wet)), a = Math.abs(wind), hud = [w100, Math.max(0, Math.round((186 - bx) / 172 * 30)), c.relax ? '' : a < .2 ? '·' : wind > 0 ? (a > .7 ? '⟶⟶' : '⟶') : (a > .7 ? '⟵⟵' : '⟵'), c.relax ? '' : a < .2 ? '잔잔' : a > .7 ? '돌풍!' : '바람'];
        /* 글자 · 막대는 바뀔 때만 고침(매 프레임 DOM을 건드리면 느려짐) */
        if (hud[0] !== HUD[0]) { wetFill.style.width = `calc(${hud[0]}% - 4px)`; wetFill.classList.toggle('hot', hud[0] > 60); wetTxt.textContent = hud[0] + '%'; } if (hud[1] !== HUD[1]) distEl.textContent = `차까지 ${hud[1]}m`;
        if (hud[2] !== HUD[2]) windArrow.textContent = hud[2]; if (hud[3] !== HUD[3]) windTxt.textContent = hud[3]; HUD = hud; }
      const sx = shake > 0 ? Math.round((Math.random() - .5) * 6) : 0, sy = shake > 0 ? Math.round((Math.random() - .5) * 4) : 0;
      g.setTransform(2, 0, 0, 2, sx * 2, sy * 2);
      if (bolt || flash > 0) { g.drawImage(skyC, 0, 0, W, SKYL);
        if (bolt) { const a = 1 - bolt.t / .3; g.lineCap = 'round'; g.lineJoin = 'round'; g.strokeStyle = `rgba(190,220,255,${.45 * a})`; g.lineWidth = 9; line(bolt.p); g.strokeStyle = `rgba(255,255,255,${a})`; g.lineWidth = 2.5; line(bolt.p); g.lineWidth = 1.5; line(bolt.br); }
        if (flash > 0) { g.fillStyle = `rgba(200,220,255,${.35 * flash})`; g.fillRect(0, 0, W, SKYL); } g.drawImage(cityC, 0, 0, W, H); }
      else if (!OFF.includes('bg')) g.drawImage(bgC, 0, 0, W, H);
      /* 물웅덩이 · 반사 흔들림 */
      g.strokeStyle = 'rgba(220,235,255,.10)'; g.lineWidth = 1; for (let k = 0; k < 10; k++) { const y = ROAD0 + 8 + ((k * 13 + t * 9) % 70), x = (k * 97 + t * 30) % W; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 40, y); g.stroke(); }
      /* 차 · 문 */
      const U = ux * S4, B = (bx + 4) * S4, walkB = st === 'play' && bv !== 0, walkM = st === 'play' && Math.abs(ux - (bx + 4)) > .1 && (bv !== 0 || useMouse);
      g.drawImage(carC, CARX, 310, 240, 130);
      if (st === 'won') { const k = Math.min(1, endT / .3); g.fillStyle = '#0c0d12'; g.fillRect(CARX + 130, 343, 56, 72); g.fillStyle = 'rgba(255,230,170,.35)'; g.fillRect(CARX + 134, 348, 48, 30); g.fillStyle = '#14161c'; g.beginPath(); g.moveTo(CARX + 130, 343); g.lineTo(CARX + 130 - 46 * k, 336); g.lineTo(CARX + 130 - 46 * k, 420); g.lineTo(CARX + 130, 415); g.closePath(); g.fill(); g.strokeStyle = 'rgba(255,255,255,.2)'; g.stroke(); }
      if (Math.random() < dt * 6) parts.push({ x: CARX + 236, y: 412, vx: 20 + Math.random() * 20, vy: -10, t: 0, life: 1.2, k: 'smoke' });
      /* 비 그늘(우산 아래 바닥, 바람이면 밀림) */
      const dry = U + wind * SHIFT * S4; g.fillStyle = 'rgba(10,12,20,.28)'; g.beginPath(); g.ellipse(dry, FOOT + 4, 46, 9, 0, 0, 7); g.fill();
      /* 사람: 나(뒤) → 지부장 → 우산 */
      steps.t += dt * (st === 'play' ? 1 : 0); const ph = Math.floor(steps.t * 7) % 2; if (ph !== steps.ph) { steps.ph = ph; if (walkB) for (let i = 0; i < 3; i++) parts.push({ x: B - 16 + (ph ? 28 : 0) + (Math.random() - .5) * 8, y: FOOT, vx: (Math.random() - .5) * 60, vy: -40 - Math.random() * 50, t: 0, life: .35, k: 'drop' }); }
      const MEX = U + 58; g.fillStyle = 'rgba(0,0,0,.28)'; g.beginPath(); g.ellipse(MEX, FOOT + 2, 30, 6, 0, 0, 7); g.fill(); if (!OFF.includes('me')) drawMe(MEX, walkM || walkB, ph);
      const face = st === 'won' ? 'smug' : st === 'fail' ? 'angry' : wet > 60 ? 'angry' : !cov() || wet > 25 ? 'sus' : 'idle';
      if (OFF.includes('boss')) {} else if (st === 'won') { const k = Math.min(1, endT / .5); g.globalAlpha = 1 - k * .9; drawBoss(B + k * 20, false, 0, face); g.globalAlpha = 1; } else drawBoss(B, walkB, ph, face);
      const tilt = Math.round(-wind * 8); g.strokeStyle = '#2a2420'; g.lineWidth = 3; g.beginPath(); g.moveTo(MEX - 30, FOOT - 64); g.lineTo(U + tilt, CY - 18); g.stroke(); g.fillStyle = '#5a3a22'; g.beginPath(); g.arc(MEX - 30, FOOT - 64, 5, 0, 7); g.fill();
      if (!OFF.includes('umb')) canopy(U, tilt);
      /* 비: 두 겹 무늬, 우산 아래(바람 따라 밀린 비 그늘)는 오려 냄 · 우산 위 튐 · 바닥 파문 */
      const slant = -.12 + wind * .38, fall = st === 'play' ? 1 : .6;
      if (!OFF.includes('rain')) { const gy = FOOT + 14, dx = slant * (gy - CY); g.save(); g.beginPath(); g.rect(-20, -20, W + 40, H + 40); g.moveTo(U - CR + 4, CY - 6); g.lineTo(U + CR - 4, CY - 6); g.lineTo(U + CR - 4 + dx, gy); g.lineTo(U - CR + 4 + dx, gy); g.closePath(); g.clip('evenodd');
        for (const L of RL) { L.s = (L.s + L.v * fall * dt) % L.T; L.pat.setTransform(new DOMMatrix([.5, 0, .5 * slant, .5, slant * L.s, L.s])); g.fillStyle = L.pat; g.fillRect(-20, -20, W + 40, H + 40); } g.restore(); }
      { let n = dt * 26 * M.rain * fall; while (n > 0) { if (n >= 1 || Math.random() < n) { const x = U + (Math.random() * 2 - 1) * (CR - 6); parts.push({ x, y: CY - 26 + Math.abs(x - U) * .45, vx: (x - U) * 2 + (Math.random() - .5) * 40, vy: -50 - Math.random() * 60, t: 0, life: .3, k: 'drop' }); } n -= 1; } }
      { let n = dt * 70 * M.rain * fall; while (n > 0) { if ((n >= 1 || Math.random() < n) && rip.length < 45) { const road = Math.random() < .25, x = Math.random() * W, y = road ? ROAD0 + 6 + Math.random() * 70 : CURB + Math.random() * (H - CURB); if (!(Math.abs(x - dry) < 44 && y > FOOT - 30 && y < FOOT + 14)) rip.push({ x, y, t: 0 }); } n -= 1; } }
      for (let i = rip.length - 1; i >= 0; i--) if ((rip[i].t += dt) > .45) rip.splice(i, 1);
      if (!OFF.includes('rip')) g.lineWidth = 1; if (!OFF.includes('rip')) for (const [a0, a1, al] of [[0, .15, .42], [.15, .3, .26], [.3, .46, .12]]) { g.beginPath(); for (const r of rip) if (r.t >= a0 && r.t < a1) { const k = r.t / .45, rx = 2 + k * 12, ry = 1 + k * 3; g.moveTo(r.x + rx, r.y); g.ellipse(r.x, r.y, rx, ry, 0, 0, 7); } g.strokeStyle = `rgba(210,228,255,${al})`; g.stroke(); }
      g.fillStyle = 'rgba(220,235,255,.6)'; for (const r of rip) if (r.t < .08) { g.fillRect(r.x - 1, r.y - 5, 1.5, 3); g.fillRect(r.x + 2, r.y - 4, 1.5, 2); }
      /* 우산 끝 물줄기 */
      if (Math.random() < dt * 22) for (const s of [-1, 1]) parts.push({ x: U + s * (CR - 2) + (Math.random() - .5) * 4, y: CY + 2, vx: slant * 120, vy: 40 + Math.random() * 40, t: 0, life: .5, k: 'drip' });
      for (let i = parts.length - 1; i >= 0; i--) { const p = parts[i]; p.t += dt; if (p.t > p.life) { parts.splice(i, 1); continue; } p.x += p.vx * dt; p.y += p.vy * dt; if (p.k !== 'smoke') p.vy += 600 * dt;
        if (p.k === 'smoke') { const k = p.t / p.life; g.fillStyle = `rgba(200,210,225,${.18 * (1 - k)})`; g.beginPath(); g.arc(p.x, p.y - k * 20, 6 + k * 14, 0, 7); g.fill(); }
        else { g.fillStyle = p.k === 'drip' ? 'rgba(190,220,255,.75)' : 'rgba(210,230,255,.8)'; g.fillRect(p.x, p.y, p.k === 'drip' ? 1.6 : 2, p.k === 'drip' ? 5 : 2); } }
      if (parts.length > 260) parts.splice(0, parts.length - 260);
      /* 빛 · 안개 · 번쩍 */
      { const fo = (.28 * flash).toFixed(2); if (fo !== FO) { flashEl.style.opacity = fo; FO = fo; } }
      g.setTransform(2, 0, 0, 2, 0, 0);
      /* 말풍선 · 결과 */
      const bxp = clamp(B, 110, 740), byp = CY - 66;
      if (st === 'won') { bubble('수고했네, 김사원.', bxp - 20, byp, '#2d5a8a'); const k = Math.min(1, endT / .2); g.save(); g.translate(426, 210); g.rotate(-.14); g.scale(1.6 - .6 * k, 1.6 - .6 * k); g.globalAlpha = k; g.strokeStyle = '#e8453c'; g.lineWidth = 6; g.beginPath(); g.roundRect(-118, -38, 236, 76, 14); g.stroke(); g.lineWidth = 2; g.beginPath(); g.roundRect(-108, -28, 216, 56, 10); g.stroke(); F(g, 34, 900); g.fillStyle = '#e8453c'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('의전 완료!', 0, 2); g.restore(); }
      else if (st === 'fail') { bubble('정장 다 젖었잖아!', bxp, byp, '#c8302a'); const k = Math.min(1, endT / .16); F(g, 38 * (1.3 - .3 * k), 900); g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 7; g.strokeStyle = '#141210'; g.globalAlpha = k; g.strokeText('흠뻑 젖었다…', 426, 200); g.fillStyle = '#7fd0ff'; g.fillText('흠뻑 젖었다…', 426, 200); g.globalAlpha = 1; }
      else if (t < 1.3) bubble('차까지만 같이 가지.', bxp + 30, byp, '#2d5a8a');
      else if (!cov() && wet > 20) bubble('어이, 비 맞잖아!', bxp, byp, '#c8302a');
      g.textAlign = 'left';
    });
  } });
