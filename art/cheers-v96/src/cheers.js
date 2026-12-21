/* ==== 건배 타이밍(cheers) v9.6 리마스터 — 회식 자리 5곳 · 상석의 지부장(BOSS_FACE 상반신) · 테이블에 둘러앉은 동료 넷(사용자 전신 그림, 다리는 테이블이 가림) · 1인칭 내 잔 ==== */
/* 규칙은 그대로: 처음 1.1초 뒤 지부장이 헛말을 1~3개(하나에 0.9~1.5초) 하고 '건배!' · '건배!' 뒤 0.6초(완화 0.85) 안에 클릭 · 스페이스 · 엔터 → 성공(0.45초 뒤),
   '건배!' 전에 들면 '혼자 먼저 잔을 들었습니다.' 실패 · 늦으면 '건배에 혼자 늦었습니다.' 실패 · 13초
   바뀐 것(조금 어렵게): 헛말 6개 → 24개, 보통에서는 40% 확률로 헛말 하나가 '건배'로 시작하는 낚시('건배… 는 이따가!' 등, 흰 말풍선). 진짜 '건배!'는 늘 금빛 큰 말풍선. 완화는 낚시 없음
   효과: 말이 한 글자씩 · 헛말마다 동료 잔이 움찔 · 땀방울 · '건배!' 금빛 햇살 · 화면 번쩍 · 모두 잔을 듦 · 부딪히는 별빛 · 술 튐 · '짠!' · 반응 시간 · 색종이 · 혼자 들면 모두 쳐다봄 '?!' · 늦으면 '…' · 맵마다 불판 연기 · 네온 깜빡임 · 수조 물고기 · 전구 반짝임 · 샹들리에 반짝임 · 잔 속 기포 */
const CHS_MAPS = [
  { id: 'pork', name: '삼겹살집 회식', bg: '#5a3424', glass: 'soju', table: ['#8a5a3a', '#6a4228'] },
  { id: 'chicken', name: '치킨호프 2차', bg: '#3a2430', glass: 'beer', table: ['#6a4a34', '#4a3022'] },
  { id: 'sashimi', name: '횟집 단체석', bg: '#1e3a4a', glass: 'soju', table: ['#b89a6a', '#8a6e48'] },
  { id: 'rooftop', name: '루프탑 바', bg: '#141a33', glass: 'cocktail', table: ['#2a2a34', '#1a1a22'] },
  { id: 'gala', name: '지력상사 송년회', bg: '#3a1a22', glass: 'wine', table: ['#f6f2ea', '#d8d2c4'] }
];
const CHS_NAMES = { '02': '김병살', '03': '싱유', '04': '목츄리', '05': '라무', '06': '메루', '07': '김쿼카', '08': '한아련', '09': '이투', '10': '모나양' };
const CHS_FAKE = ['건…', '건강…', '건의 사항…', '건물주…', '건조기…', '건너편…', '건강검진…', '건전지…', '건축 허가…', '건강보험…', '건빵…', '건달…', '건드리지 말고…', '건반…', '건포도…', '건더기…', '건실한 우리 회사…', '건설적인 의견…', '건너뛰고…', '건네줄게…', '건물 관리비…', '건성 피부…', '건망증…', '건수 올려야지…'];
const CHS_TRICK = ['건배… 는 이따가!', '건배사 한 마디만 더…', '건배 전에 박수!', '건배… 하려다 말았네~'];
const CHS_BAG = { map: -1 };
add({ id: 'cheers', name: '건배 타이밍', cmd: '“건배!” 소리에 맞춰 잔을 들어라', hint: '금빛 “건배!”가 뜨면 바로 클릭 또는 스페이스 · 먼저 들거나 늦으면 실패 · 흰 말풍선 “건배…”는 낚시', boss: '자, 다들 잔 들고… 내가 건배 하면 하는 거야.', time: 13, lv: 1, icon: '🍻',
  setup(root, c) {
    const TST = window.__cheersTest || null, W = 852, H = 548, win = c.relax ? .85 : .6, TBY = 334, PH = 430, PF = 420;
    let mi = TST && TST.map != null ? Math.max(0, CHS_MAPS.findIndex((m, i) => m.id === TST.map || i === TST.map)) : Math.floor(Math.random() * 5); if (!(TST && TST.map != null) && mi === CHS_BAG.map) mi = (mi + 1 + Math.floor(Math.random() * 4)) % 5; CHS_BAG.map = mi;
    const M = CHS_MAPS[mi], SIDS = Object.keys(CHS_NAMES);
    let sd = TST && TST.seed ? TST.seed : 0; const R = sd ? () => { sd = (sd * 16807) % 2147483647; return (sd - 1) / 2147483646; } : Math.random; if (sd) for (let k = 0; k < 4; k++) R();
    const me = TST && TST.staff && CHS_NAMES[TST.staff] ? TST.staff : SIDS[Math.floor(R() * 9)], rest = SIDS.filter(s => s !== me); for (let i = rest.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [rest[i], rest[j]] = [rest[j], rest[i]]; }
    /* 헛말 계획(원래: 1~3개, 하나에 0.9~1.5초) + 보통은 40% 낚시 하나 */
    const pool = CHS_FAKE.slice(); for (let i = pool.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [pool[i], pool[j]] = [pool[j], pool[i]]; }
    const nW = 1 + Math.floor(R() * 3), plan = pool.slice(0, nW).map(w => ({ w, d: .9 + R() * .6 }));
    const trick = TST && TST.trick != null ? !!TST.trick && !c.relax : !c.relax && R() < .4; if (trick) { const tw = CHS_TRICK[Math.floor(R() * CHS_TRICK.length)]; plan.splice(Math.floor(R() * (plan.length + 1)), 0, { w: tw, d: .9 + R() * .6, trick: 1 }); }
    const SEATS = [{ sid: rest[0], x: 104 }, { sid: rest[1], x: 226 }, { sid: rest[2], x: 640 }, { sid: rest[3], x: 756 }].map((o, i) => ({ ...o, i, gl: 0, tw: 0, look: 0, j: 0, jv: 0, side: i < 2 ? 1 : -1 }));
    /* 소매 색: 직원 전신 그림의 재킷 색(06 · 10은 베이지 재킷, 나머지는 검은 정장) */
    const JACKET = { '06': 'rgb(184,160,134)', '10': 'rgb(192,168,142)' };
    const PART = {}; for (const o of SEATS) { o.jc = JACKET[o.sid] || 'rgb(50,46,56)'; staffParts(o.sid, PH, p => { PART[o.sid] = p; }); }
    const FACES = {}; for (const f of ['idle', 'sus', 'smug', 'shock', 'angry']) { const im = new Image(); im.src = BOSS_FACE[f] || BOSS_FACE.idle; FACES[f] = im; }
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
    let ds = 29 + mi * 83; const rr = () => { ds = (ds * 16807) % 2147483647; return (ds - 1) / 2147483646; };
    if (!document.getElementById('chs-css')) document.head.append(h('style', { id: 'chs-css' }, `
.chs{position:absolute;inset:0;overflow:hidden;background:#5a3424;font-family:'Galmuri11','Galmuri Display',sans-serif;user-select:none;-webkit-user-select:none;touch-action:none;color:#fff;cursor:pointer}
.chs-cv{position:absolute;left:0;top:0;width:100%;height:100%;display:block}
.chs-vig{position:absolute;inset:0;pointer-events:none;background:radial-gradient(ellipse at 50% 45%,rgba(0,0,0,0) 48%,rgba(10,6,12,.42) 100%)}
.chs-flash{position:absolute;inset:0;pointer-events:none;opacity:0;transition:opacity .3s;background:radial-gradient(ellipse at 50% 30%,rgba(255,236,170,.75),rgba(255,210,120,.15) 60%,rgba(255,200,100,0))}
.chs-flash.bad{background:radial-gradient(ellipse at 50% 55%,rgba(255,60,40,0) 40%,rgba(255,40,30,.45) 100%)}
.chs-tag{position:absolute;left:12px;top:10px;padding:5px 10px;border-radius:8px;background:rgba(16,14,12,.74);box-shadow:0 0 0 2px rgba(255,255,255,.14) inset;font-size:12px;line-height:1.3;pointer-events:none}
.chs-tag b{display:block;font-size:15px;color:#ffd36b}
.chs-st{position:absolute;right:12px;top:10px;padding:7px 12px;border-radius:10px;background:rgba(16,14,12,.74);box-shadow:0 0 0 2px rgba(255,255,255,.14) inset;font-size:13px;pointer-events:none}
.chs-st.go{background:rgba(160,110,10,.9);color:#fff6c8;box-shadow:0 0 0 2px #ffd36b inset,0 0 14px rgba(255,211,107,.8)}
`));
    root.classList.add('chs'); root.style.background = M.bg;
    const cv = h('canvas', { class: 'chs-cv', width: W * 2, height: H * 2 }), g = cv.getContext('2d'), flashEl = h('div', { class: 'chs-flash' }), stEl = h('div', { class: 'chs-st' }, '건배사 듣는 중…');
    root.append(cv, h('div', { class: 'chs-vig' }), flashEl, h('div', { class: 'chs-tag' }, h('b', null, M.name), `지부장 건배사 · 나: ${CHS_NAMES[me]}`), stEl);
    const mk = (w, hh) => { const k = document.createElement('canvas'); k.width = w * 2; k.height = hh * 2; const q = k.getContext('2d'); q.scale(2, 2); return [k, q]; };
    const F = (q, px, wt) => { q.font = `${wt || 700} ${px}px 'Galmuri11',sans-serif`; };

    /* ---------- 배경(맵마다 한 번 구움) ---------- */
    const [bgC, q] = mk(W, H), FX = [];
    {
      const grad = (y0, y1, st) => { const gg = q.createLinearGradient(0, y0, 0, y1); st.forEach((c, i) => gg.addColorStop(i / (st.length - 1), c)); return gg; };
      const glow = (x, y, r, col) => { const gg = q.createRadialGradient(x, y, 0, x, y, r); gg.addColorStop(0, col); gg.addColorStop(1, 'rgba(0,0,0,0)'); q.fillStyle = gg; q.fillRect(x - r, y - r, r * 2, r * 2); };
      const lamp = (x, y, col) => { q.strokeStyle = 'rgba(0,0,0,.5)'; q.lineWidth = 1.5; q.beginPath(); q.moveTo(x, 0); q.lineTo(x, y - 14); q.stroke(); glow(x, y + 10, 120, col); q.fillStyle = '#2a2420'; q.beginPath(); q.moveTo(x - 22, y + 4); q.lineTo(x - 8, y - 16); q.lineTo(x + 8, y - 16); q.lineTo(x + 22, y + 4); q.closePath(); q.fill(); q.fillStyle = '#fff2c0'; q.beginPath(); q.ellipse(x, y + 4, 16, 4, 0, 0, 7); q.fill(); };
      if (M.id === 'pork') {
        q.fillStyle = grad(0, H, ['#6a4228', '#4a2c1a']); q.fillRect(0, 0, W, H); q.fillStyle = 'rgba(0,0,0,.16)'; for (let x = 0; x < W; x += 46) q.fillRect(x, 0, 3, TBY);
        for (const [x, t1, t2] of [[30, '삼겹살', '13,000'], [214, '목살', '14,000'], [538, '된장찌개', '3,000'], [712, '소주', '5,000']]) { q.fillStyle = '#f2e6c8'; q.fillRect(x, 40, 100, 56); q.strokeStyle = '#3a2418'; q.lineWidth = 3; q.strokeRect(x, 40, 100, 56); q.fillStyle = '#3a2418'; F(q, 15, 900); q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText(t1, x + 50, 60); F(q, 12, 700); q.fillStyle = '#c8402f'; q.fillText(t2, x + 50, 82); }
        for (const x of [190, 426, 662]) { q.fillStyle = '#b8bcc4'; q.fillRect(x - 7, 0, 14, 150); q.fillStyle = '#9aa0a8'; q.beginPath(); q.moveTo(x - 42, 196); q.lineTo(x - 12, 150); q.lineTo(x + 12, 150); q.lineTo(x + 42, 196); q.closePath(); q.fill(); q.fillStyle = 'rgba(255,255,255,.35)'; q.fillRect(x - 5, 0, 3, 150); glow(x, 210, 90, 'rgba(255,200,130,.22)'); }
      } else if (M.id === 'chicken') {
        q.fillStyle = '#5a2a22'; q.fillRect(0, 0, W, H); for (let y = 0, r = 0; y < TBY; y += 18, r++) for (let x = (r % 2) * -24; x < W; x += 48) { q.fillStyle = ['#7a3a2a', '#6a3226', '#844232'][(x / 48 + r) & 1 ? 0 : (r % 3)]; q.fillRect(x + 1, y + 1, 46, 16); }
        q.fillStyle = 'rgba(0,0,0,.25)'; q.fillRect(0, 0, W, TBY);
        for (const [x, c1] of [[60, '#ffd36b'], [660, '#6ad0ff']]) { q.fillStyle = '#1a1a22'; q.fillRect(x, 60, 130, 90); q.fillStyle = c1; q.fillRect(x + 8, 68, 114, 74); q.fillStyle = '#1a1a22'; F(q, 16, 900); q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText(x < 300 ? '시원한 생맥' : '치킨 반반', x + 65, 96); F(q, 11, 700); q.fillText(x < 300 ? '500cc 4,000' : '후라이드 + 양념', x + 65, 122); }
        FX.push('neon');
      } else if (M.id === 'sashimi') {
        q.fillStyle = grad(0, H, ['#e8dcc4', '#c8b898']); q.fillRect(0, 0, W, H); q.strokeStyle = 'rgba(90,60,30,.35)'; q.lineWidth = 2; for (let x = 0; x < W; x += 24) { q.beginPath(); q.moveTo(x, 0); q.lineTo(x, TBY); q.stroke(); } for (let y = 30; y < TBY; y += 60) { q.beginPath(); q.moveTo(0, y); q.lineTo(W, y); q.stroke(); }
        q.fillStyle = '#5a4030'; q.fillRect(36, 40, 236, 160); const tg = q.createLinearGradient(0, 48, 0, 192); tg.addColorStop(0, '#5ac0e8'); tg.addColorStop(1, '#1a5a8a'); q.fillStyle = tg; q.fillRect(44, 48, 220, 144); q.fillStyle = 'rgba(255,255,255,.18)'; q.fillRect(44, 48, 220, 8); q.fillStyle = '#c8b070'; q.fillRect(44, 178, 220, 14); for (let k = 0; k < 7; k++) { q.fillStyle = '#2a8a5a'; q.beginPath(); q.ellipse(60 + k * 32, 178, 4, 16 + (k % 3) * 6, 0, 0, 7); q.fill(); }
        q.fillStyle = '#1a3a5a'; q.fillRect(600, 50, 210, 46); q.fillStyle = '#fff'; F(q, 18, 900); q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText('오늘의 활어', 705, 73); q.fillStyle = '#f2e6c8'; for (let k = 0; k < 3; k++) { q.fillRect(610 + k * 68, 110, 58, 80); q.fillStyle = '#3a2418'; F(q, 12, 900); q.fillText(['광어', '우럭', '도미'][k], 639 + k * 68, 150); q.fillStyle = '#f2e6c8'; }
        FX.push('fish');
      } else if (M.id === 'rooftop') {
        q.fillStyle = grad(0, H, ['#070b1e', '#1c1e44', '#3a2a50']); q.fillRect(0, 0, W, H); for (let i = 0; i < 110; i++) { q.fillStyle = `rgba(255,255,240,${.3 + rr() * .6})`; q.fillRect(rr() * W, rr() * 200, 1.4, 1.4); }
        for (let x = 0; x < W;) { const w = 30 + Math.floor(rr() * 40), top = 160 + Math.floor(rr() * 110); q.fillStyle = ['#141834', '#1a1e40', '#10142a'][Math.floor(rr() * 3)]; q.fillRect(x, top, w, TBY - top); q.fillStyle = 'rgba(255,214,140,.7)'; for (let yy = top + 6; yy < TBY - 10; yy += 10) for (let xx = x + 4; xx < x + w - 4; xx += 8) if (rr() < .4) q.fillRect(xx, yy, 3, 4); x += w + 3; }
        q.fillStyle = 'rgba(160,190,220,.18)'; q.fillRect(0, 262, W, 72); q.fillStyle = '#6a7280'; q.fillRect(0, 258, W, 4); for (let x = 0; x < W; x += 80) q.fillRect(x, 258, 3, 76);
        q.strokeStyle = 'rgba(20,20,30,.9)'; q.lineWidth = 1.4; q.beginPath(); for (let x = 0; x <= W; x += 8) { const u = x / W * 2 - 1, y = 40 + 34 * (1 - u * u); x ? q.lineTo(x, y) : q.moveTo(x, y); } q.stroke();
        FX.push('bulbs');
      } else {
        q.fillStyle = grad(0, H, ['#4a1a26', '#2a0e16']); q.fillRect(0, 0, W, H); for (let x = 0; x < W; x += 34) { q.fillStyle = 'rgba(0,0,0,.18)'; q.beginPath(); q.moveTo(x, 0); q.quadraticCurveTo(x + 17, 160, x, TBY); q.lineTo(x + 8, TBY); q.quadraticCurveTo(x + 25, 160, x + 8, 0); q.fill(); }
        q.fillStyle = '#c9a24a'; q.fillRect(0, 0, W, 10); q.fillStyle = '#f6f2ea'; q.fillRect(250, 22, 352, 46); q.strokeStyle = '#c9a24a'; q.lineWidth = 4; q.strokeRect(250, 22, 352, 46); q.fillStyle = '#8a1a2a'; F(q, 18, 900); q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText('2026 지력상사 송년회', 426, 46);
        for (const x of [120, 732]) { glow(x, 110, 120, 'rgba(255,230,170,.25)'); q.fillStyle = '#c9a24a'; q.fillRect(x - 1, 0, 2, 70); for (let k = 0; k < 9; k++) { const a = k / 9 * Math.PI * 2; q.fillStyle = 'rgba(255,248,220,.9)'; q.beginPath(); q.arc(x + Math.cos(a) * 34, 100 + Math.sin(a) * 10, 3.5, 0, 7); q.fill(); q.strokeStyle = 'rgba(255,240,200,.5)'; q.beginPath(); q.moveTo(x, 76); q.lineTo(x + Math.cos(a) * 34, 100 + Math.sin(a) * 10); q.stroke(); } for (let k = 0; k < 7; k++) { q.fillStyle = 'rgba(220,240,255,.8)'; q.beginPath(); q.moveTo(x - 30 + k * 10, 104); q.lineTo(x - 27 + k * 10, 124 + (k % 2) * 8); q.lineTo(x - 24 + k * 10, 104); q.fill(); } }
        FX.push('sparkle');
      }
      /* 테이블 윗면 · 앞면 */
      const tg = q.createLinearGradient(0, TBY, 0, 430); tg.addColorStop(0, M.table[0]); tg.addColorStop(1, M.table[1]); q.fillStyle = tg; q.beginPath(); q.moveTo(-20, 430); q.lineTo(40, TBY); q.lineTo(W - 40, TBY); q.lineTo(W + 20, 430); q.closePath(); q.fill();
      q.fillStyle = 'rgba(255,255,255,.22)'; q.fillRect(40, TBY, W - 80, 2); q.fillStyle = M.id === 'gala' ? '#c8c0b0' : 'rgba(0,0,0,.35)'; q.fillRect(0, 430, W, 14); q.fillStyle = M.id === 'gala' ? '#e8e2d6' : M.table[1]; q.fillRect(0, 444, W, H - 444); q.fillStyle = 'rgba(0,0,0,.25)'; q.fillRect(0, 444, W, H - 444);
      if (M.id !== 'gala') { q.strokeStyle = 'rgba(0,0,0,.12)'; q.lineWidth = 1; for (let y = TBY + 10; y < 430; y += 9) { q.beginPath(); q.moveTo(0, y); q.lineTo(W, y); q.stroke(); } }
      /* 테이블 위 음식 */
      const plate = (x, y, r, rim) => { q.fillStyle = 'rgba(0,0,0,.25)'; q.beginPath(); q.ellipse(x + 3, y + 4, r, r * .38, 0, 0, 7); q.fill(); q.fillStyle = rim || '#f4f2ee'; q.beginPath(); q.ellipse(x, y, r, r * .38, 0, 0, 7); q.fill(); q.fillStyle = 'rgba(0,0,0,.06)'; q.beginPath(); q.ellipse(x, y + 1, r * .72, r * .26, 0, 0, 7); q.fill(); };
      const bottle = (x, y, col, lab) => { q.fillStyle = col; q.fillRect(x - 9, y - 50, 18, 50); q.fillRect(x - 4, y - 68, 8, 20); q.fillStyle = lab; q.fillRect(x - 9, y - 36, 18, 16); q.fillStyle = 'rgba(255,255,255,.35)'; q.fillRect(x - 6, y - 48, 3, 44); };
      if (M.id === 'pork') { q.fillStyle = '#2a2a2a'; q.beginPath(); q.ellipse(426, 384, 110, 34, 0, 0, 7); q.fill(); q.fillStyle = '#5a5a5a'; q.beginPath(); q.ellipse(426, 378, 98, 28, 0, 0, 7); q.fill(); q.strokeStyle = '#3a3a3a'; q.lineWidth = 2; for (let k = -4; k <= 4; k++) { q.beginPath(); q.moveTo(426 + k * 20, 352); q.lineTo(426 + k * 20, 404); q.stroke(); }
          for (let k = 0; k < 6; k++) { q.fillStyle = k % 2 ? '#e8b08a' : '#d89070'; q.fillRect(352 + k * 24, 368 + (k % 2) * 8, 20, 12); q.fillStyle = '#f6e0c8'; q.fillRect(352 + k * 24, 371 + (k % 2) * 8, 20, 3); q.fillStyle = 'rgba(120,50,20,.5)'; q.fillRect(352 + k * 24, 377 + (k % 2) * 8, 20, 2); }
          plate(150, 392, 36); q.fillStyle = '#c8402f'; for (let k = 0; k < 7; k++) { q.beginPath(); q.ellipse(138 + (k % 4) * 8, 388 + Math.floor(k / 4) * 6, 6, 3, .4, 0, 7); q.fill(); } plate(702, 392, 40, '#c89a5a'); q.fillStyle = '#4f9a45'; for (let k = 0; k < 6; k++) { q.beginPath(); q.ellipse(686 + k * 7, 386 + (k % 2) * 4, 9, 5, k, 0, 7); q.fill(); }
          bottle(290, 400, '#2f8a4a', '#e8f4e8'); bottle(562, 400, '#2f8a4a', '#e8f4e8'); FX.push('smoke'); }
      else if (M.id === 'chicken') { plate(426, 388, 90); for (let k = 0; k < 11; k++) { q.fillStyle = k % 2 ? '#d88a2a' : '#c86a1a'; q.beginPath(); q.ellipse(360 + (k % 6) * 26, 378 + Math.floor(k / 6) * 16, 15, 10, k * .5, 0, 7); q.fill(); q.fillStyle = 'rgba(255,220,140,.5)'; q.beginPath(); q.ellipse(356 + (k % 6) * 26, 374 + Math.floor(k / 6) * 16, 5, 3, 0, 0, 7); q.fill(); } q.fillStyle = '#b8402f'; for (let k = 0; k < 4; k++) { q.beginPath(); q.ellipse(450 + k * 20, 392, 13, 9, k, 0, 7); q.fill(); }
          for (const x of [200, 650]) { q.fillStyle = 'rgba(255,255,255,.3)'; q.fillRect(x - 20, 330, 40, 66); q.fillStyle = '#e8a82a'; q.fillRect(x - 18, 344, 36, 50); q.fillStyle = '#fffaf0'; q.fillRect(x - 18, 336, 36, 10); q.strokeStyle = 'rgba(255,255,255,.6)'; q.lineWidth = 3; q.beginPath(); q.arc(x + 22, 364, 12, -1.4, 1.4); q.stroke(); } }
      else if (M.id === 'sashimi') { q.fillStyle = '#2a2420'; q.beginPath(); q.ellipse(426, 388, 120, 36, 0, 0, 7); q.fill(); q.fillStyle = '#e8e2d0'; q.beginPath(); q.ellipse(426, 384, 108, 30, 0, 0, 7); q.fill(); for (let k = 0; k < 14; k++) { const a = Math.PI * (k / 13), x = 426 - Math.cos(a) * 80, y = 386 - Math.sin(a) * 18; q.fillStyle = k % 3 === 0 ? '#ff9a7a' : k % 3 === 1 ? '#f8f4f0' : '#ffb8a0'; q.beginPath(); q.ellipse(x, y, 14, 6, -Math.cos(a) * .6, 0, 7); q.fill(); } q.fillStyle = '#4f9a45'; q.beginPath(); q.ellipse(426, 386, 22, 8, 0, 0, 7); q.fill();
          plate(170, 394, 32); q.fillStyle = '#3a2418'; q.beginPath(); q.ellipse(170, 392, 16, 5, 0, 0, 7); q.fill(); bottle(300, 402, '#2f8a4a', '#e8f4e8'); bottle(680, 402, '#2f8a4a', '#e8f4e8'); }
      else if (M.id === 'rooftop') { for (const x of [200, 426, 652]) { q.fillStyle = 'rgba(255,190,110,.2)'; q.beginPath(); q.ellipse(x, 388, 60, 18, 0, 0, 7); q.fill(); q.fillStyle = '#e8e2d6'; q.fillRect(x - 10, 366, 20, 24); q.fillStyle = 'rgba(255,255,255,.4)'; q.fillRect(x - 8, 368, 3, 20); } FX.push('candle'); plate(312, 396, 34, '#2a2a34'); q.fillStyle = '#e8c870'; for (let k = 0; k < 8; k++) q.fillRect(296 + (k % 4) * 9, 388 + Math.floor(k / 4) * 6, 7, 4); }
      else { for (const x of [426]) { q.fillStyle = '#3a6a3a'; for (let k = 0; k < 9; k++) { q.beginPath(); q.ellipse(x - 40 + k * 10, 360 - (k % 2) * 8, 6, 16, (k - 4) * .2, 0, 7); q.fill(); } for (let k = 0; k < 7; k++) { q.fillStyle = ['#c8402f', '#ff8fb1', '#fff', '#ffd36b'][k % 4]; q.beginPath(); q.arc(x - 30 + k * 10, 350 - (k % 3) * 8, 7, 0, 7); q.fill(); } q.fillStyle = '#c9a24a'; q.fillRect(x - 30, 368, 60, 16); }
          plate(220, 396, 40); plate(632, 396, 40); q.fillStyle = '#7a3a2a'; q.beginPath(); q.ellipse(220, 392, 18, 7, 0, 0, 7); q.fill(); q.beginPath(); q.ellipse(632, 392, 18, 7, 0, 0, 7); q.fill(); FX.push('candle'); }
    }
    const [sunC, sq] = mk(360, 360); { sq.translate(180, 180); for (let k = 0; k < 16; k++) { sq.rotate(Math.PI / 8); const gg = sq.createLinearGradient(0, 0, 180, 0); gg.addColorStop(0, 'rgba(255,230,150,.55)'); gg.addColorStop(1, 'rgba(255,230,150,0)'); sq.fillStyle = gg; sq.beginPath(); sq.moveTo(0, 0); sq.lineTo(180, -16); sq.lineTo(180, 16); sq.closePath(); sq.fill(); } }
    const [glC, gq] = mk(64, 64); { const gg = gq.createRadialGradient(32, 32, 0, 32, 32, 32); gg.addColorStop(0, 'rgba(255,220,140,.8)'); gg.addColorStop(1, 'rgba(255,160,60,0)'); gq.fillStyle = gg; gq.fillRect(0, 0, 64, 64); }

    /* ---------- 상태(원래 식) ---------- */
    let t = 0, ph = 0, phT = 1.1, word = '', wordT = 0, isTrick = false, go = -1, up = false, upT = 0, done = false, st = 'play', endT = 0, rt = null, why = null, said = [];
    const pops = [], sparks = [], drops = [], conf = [], amb = [], sweat = [];
    const setSt = (s, cls) => { if (stEl.textContent !== s) stEl.textContent = s; stEl.classList.toggle('go', cls === 'go'); };
    const act = () => { if (done || c.over) return; done = true; up = true; upT = 0;
      if (go < 0) { st = 'early'; why = '혼자 먼저 잔을 들었습니다.\n지부장의 건배사가 아직 끝나지 않았습니다.'; tone(200, .25, 'sawtooth', .05); flashEl.classList.add('bad'); flashEl.style.opacity = '1'; c.after(320, () => { flashEl.style.opacity = '0'; }); for (const o of SEATS) o.look = 1; pops.push({ s: '?!', x: 484, y: 182, t: 0, col: '#ff6a55', sz: 30 }); c.pause(true); c.after(1000, () => c.fail(why)); }
      else { st = 'won'; rt = t - go; sfx.ok(); pops.push({ s: '짠!', x: 600, y: 250, t: 0, col: '#ffd34a', big: 1 }); pops.push({ s: `반응 ${rt.toFixed(2)}초`, x: 600, y: 300, t: 0, col: '#fff', sz: 18, long: 1 }); clink(); for (let i = 0; i < 90; i++) conf.push({ x: 100 + Math.random() * 652, y: -10 - Math.random() * 160, vx: (Math.random() - .5) * 60, vy: 60 + Math.random() * 90, c: ['#ffd34a', '#ff6a8a', '#6ad0ff', '#7dff9a', '#fff'][i % 5], r: Math.random() * 6 }); c.pause(true); c.after(1000, () => c.win()); } };
    c.on(root, 'pointerdown', e => { e.preventDefault(); act(); });
    c.on(window, 'keydown', e => { if (e.code === 'Space' || e.code === 'Enter' || e.code === 'NumpadEnter') { e.preventDefault(); if (!e.repeat) act(); } });
    window.__toegun.cheers = { st: () => ({ st, word, go: go >= 0, sinceGo: go >= 0 ? +(t - go).toFixed(3) : null, t: +t.toFixed(2), n: plan.length, trick, map: M.id, sid: me, jc: SEATS.map(o => o.sid + ' ' + o.jc) }) };
    c.cleanup(() => { window.__cheersLast = { st, why, rt: rt == null ? null : +rt.toFixed(3), words: said, trick, map: M.id, staff: me, relax: !!c.relax, win, t: +t.toFixed(2) }; delete window.__toegun.cheers; });

    /* 잔 위치: 동료는 테이블 위(오른손 쪽) → 들면 얼굴 높이, 지부장은 오른쪽 */
    const seatGlass = (o, k) => [o.x + o.side * (56 + 4 * k), TBY + 24 - k * 102];
    const bossGlass = k => [534, TBY - 22 - k * 76];
    /* 색 섞기: 'rgb(r,g,b)' · '#rrggbb' — f>0 밝게, f<0 어둡게 */
    const rgbOf = cc => cc[0] === '#' ? [1, 3, 5].map(i => parseInt(cc.slice(i, i + 2), 16)) : cc.match(/\d+/g).slice(0, 3).map(Number);
    const mixC = (cc, f) => `rgb(${rgbOf(cc).map(v => Math.round(f < 0 ? v * (1 + f) : v + (255 - v) * f)).join(',')})`;
    /* 손목 위치(잔 그림 좌표, 손등 아래 바깥) — 팔은 여기까지, 손은 잔과 함께 그림 */
    const WRIST = { beer: [-21, -15], soju: [-16, -5], cocktail: [-13, -6], wine: [-13, -6] };
    const handAt = (x, y, s, flip, tl) => { const q = WRIST[M.glass], lx = flip * s * q[0], ly = s * q[1], cs = Math.cos(tl || 0), sn = Math.sin(tl || 0); return [x + lx * cs - ly * sn, y + lx * sn + ly * cs]; };
    /* 팔 한 마디: 끝으로 갈수록 가늘어지는 사다리꼴 + 원통 음영(위가 밝고 아래가 어두움) */
    const seg = (ax, ay, bx, by, wa, wb, col) => { const dx = bx - ax, dy = by - ay, L = Math.hypot(dx, dy) || 1; let nx = -dy / L, ny = dx / L; if (ny > 0 || (ny === 0 && nx > 0)) { nx = -nx; ny = -ny; }
      const mx = (ax + bx) / 2, my = (ay + by) / 2, w = (wa + wb) / 2, gr = g.createLinearGradient(mx + nx * w / 2, my + ny * w / 2, mx - nx * w / 2, my - ny * w / 2);
      gr.addColorStop(0, mixC(col, .3)); gr.addColorStop(.22, mixC(col, .12)); gr.addColorStop(.55, col); gr.addColorStop(1, mixC(col, -.48));
      g.fillStyle = gr; g.beginPath(); g.moveTo(ax + nx * wa / 2, ay + ny * wa / 2); g.lineTo(bx + nx * wb / 2, by + ny * wb / 2); g.lineTo(bx - nx * wb / 2, by - ny * wb / 2); g.lineTo(ax - nx * wa / 2, ay - ny * wa / 2); g.closePath(); g.fill(); };
    /* 어깨 → 팔꿈치 → 손목(두 마디 IK). 재킷 색 어깨가 몸에서 이어져 나오고, 팔꿈치 관절 · 안쪽 주름 · 셔츠 소매 끝. 팔꿈치는 몸 바깥 아래로 */
    const arm = (sx, sy, hx, hy, side, col, L1, L2, W) => { W = W || 12; const dx = hx - sx, dy = hy - sy, d = Math.hypot(dx, dy) || 1, dm = Math.min(d, L1 + L2 - .5), ux = dx / d, uy = dy / d, a = (L1 * L1 - L2 * L2 + dm * dm) / (2 * dm), h = Math.sqrt(Math.max(0, L1 * L1 - a * a));
      let ex = sx + ux * a - uy * h, ey = sy + uy * a + ux * h; const fx = sx + ux * a + uy * h, fy = sy + uy * a - ux * h; if (side * (fx - sx) * .4 + (fy - sy) > side * (ex - sx) * .4 + (ey - sy)) { ex = fx; ey = fy; }
      const wx = sx + ux * dm, wy = sy + uy * dm, w1 = W, w2 = W * .86, w3 = W * .7, ol = 'rgba(22,17,24,.92)';
      g.lineJoin = 'round'; g.lineCap = 'butt'; g.strokeStyle = ol; g.lineWidth = (w1 + w2) / 2 + 2.2; g.beginPath(); g.moveTo(sx, sy); g.lineTo(ex, ey); g.stroke(); g.lineWidth = w3 + 2.2; g.beginPath(); g.moveTo(ex, ey); g.lineTo(wx, wy); g.stroke();
      g.fillStyle = ol; g.beginPath(); g.arc(ex, ey, w2 / 2 + 1.1, 0, 7); g.fill();
      g.fillStyle = col; g.beginPath(); g.arc(sx, sy, w1 / 2 + 1, 0, 7); g.fill();
      seg(sx, sy, ex, ey, w1, w2, col); seg(ex, ey, wx, wy, w2 * .97, w3, col);
      const jr = g.createRadialGradient(ex - 1.4, ey - 1.8, .4, ex, ey, w2 / 2); jr.addColorStop(0, mixC(col, .16)); jr.addColorStop(.6, col); jr.addColorStop(1, mixC(col, -.3)); g.fillStyle = jr; g.beginPath(); g.arc(ex, ey, w2 / 2, 0, 7); g.fill();
      const ix = (sx + wx) / 2 - ex, iy = (sy + wy) / 2 - ey, il = Math.hypot(ix, iy) || 1, qx = ix / il, qy = iy / il; g.strokeStyle = mixC(col, -.55); g.lineWidth = .9; g.lineCap = 'round';
      for (const o of [-2.2, .2, 2.4]) { const px = ex + qx * (2.2 + Math.abs(o) * .3) - qy * o, py = ey + qy * (2.2 + Math.abs(o) * .3) + qx * o; g.beginPath(); g.moveTo(px - qx * 1.8, py - qy * 1.8); g.quadraticCurveTo(px + qy * .8, py - qx * .8, px + qx * 1.8, py + qy * 1.8); g.stroke(); }
      const fl2 = Math.hypot(wx - ex, wy - ey) || 1, vx = (wx - ex) / fl2, vy = (wy - ey) / fl2; g.strokeStyle = ol; g.lineWidth = w3 + 3.6; g.lineCap = 'butt'; g.beginPath(); g.moveTo(wx - vx * 4.6, wy - vy * 4.6); g.lineTo(wx + vx * .6, wy + vy * .6); g.stroke();
      seg(wx - vx * 4.4, wy - vy * 4.4, wx + vx * .5, wy + vy * .5, w3 + 1.4, w3 + 1.2, '#f2efe8'); };
    const clink = () => { const pts = [...SEATS.map(o => seatGlass(o, 1)), bossGlass(1), [548, 300]]; for (const [x, y] of pts) { for (let i = 0; i < 8; i++) { const a = Math.random() * Math.PI * 2, sp = 60 + Math.random() * 140; sparks.push({ x, y: y - 30, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 40, t: 0, life: .5 + Math.random() * .3, c: ['#fff', '#ffe9a8', '#ffd34a'][i % 3], star: i % 3 === 0 }); } for (let i = 0; i < 5; i++) drops.push({ x, y: y - 36, vx: (Math.random() - .5) * 120, vy: -120 - Math.random() * 100, t: 0 }); } tone(1320, .05, 'triangle', .05); c.after(60, () => tone(1580, .06, 'triangle', .04)); };

    /* ---------- 잔 그리기(코드 그림) ---------- */
    const LQ = { soju: 'rgba(230,245,255,.55)', beer: '#f2b632', cocktail: '#ff6a8a', wine: '#8a1a3a' };
    const SKIN = { staff: ['#ffe6d6', '#f2b9a0', '#a36a56'], boss: ['#f0c6a4', '#c88c6a', '#73452f'] };
    const glass = (type, x, y, s, hand, sk, flip, tilt) => { g.save(); g.translate(x, y); if (tilt) g.rotate(tilt); g.scale(s * (flip || 1), s);
      const GR = type === 'beer' ? [-14, 12, -30] : type === 'soju' ? [-9, 9, -18] : [-6, 6, -19], S3 = sk || SKIN.staff;
      /* 손바닥 · 손등(잔 뒤) — 손목에서 이어짐 */
      if (hand) { const hx = GR[0] - 4, hy = GR[2] + 8, pg = g.createLinearGradient(hx - 8, 0, hx + 8, 0); pg.addColorStop(0, S3[1]); pg.addColorStop(.55, S3[0]); pg.addColorStop(1, S3[1]);
        g.fillStyle = pg; g.strokeStyle = S3[2]; g.lineWidth = .8; g.beginPath(); g.ellipse(hx, hy, 7.6, 9.6, -.25, 0, 7); g.fill(); g.stroke();
        g.beginPath(); g.moveTo(hx - 6.5, hy + 4); g.lineTo(hx - 3.5, hy + 11); g.lineTo(hx + 2.5, hy + 10); g.lineTo(hx + 4, hy + 5); g.closePath(); g.fill(); }
      if (type === 'beer') { g.fillStyle = 'rgba(255,255,255,.25)'; g.fillRect(-14, -50, 28, 50); g.fillStyle = LQ.beer; g.fillRect(-12, -40, 24, 38); g.fillStyle = '#fffaf0'; g.beginPath(); g.ellipse(0, -42, 15, 6, 0, 0, 7); g.fill(); g.fillRect(-14, -46, 28, 5); g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = 4; g.beginPath(); g.arc(15, -26, 10, -1.3, 1.3); g.stroke(); g.fillStyle = 'rgba(255,255,255,.5)'; g.fillRect(-10, -38, 3, 34);
        g.fillStyle = 'rgba(255,255,230,.8)'; for (let i = 0; i < 4; i++) { const yy = -4 - ((t * 30 + i * 9) % 34); g.fillRect(-6 + i * 4, yy, 1.6, 1.6); } }
      else if (type === 'soju') { g.fillStyle = 'rgba(255,255,255,.35)'; g.beginPath(); g.moveTo(-9, -24); g.lineTo(9, -24); g.lineTo(7, 0); g.lineTo(-7, 0); g.closePath(); g.fill(); g.fillStyle = LQ.soju; g.beginPath(); g.moveTo(-8, -16); g.lineTo(8, -16); g.lineTo(6.6, -1); g.lineTo(-6.6, -1); g.closePath(); g.fill(); g.strokeStyle = 'rgba(255,255,255,.8)'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(-9, -24); g.lineTo(-7, 0); g.lineTo(7, 0); g.lineTo(9, -24); g.stroke(); g.fillStyle = 'rgba(255,255,255,.7)'; g.fillRect(-6, -22, 2, 18); }
      else if (type === 'cocktail') { g.fillStyle = 'rgba(255,255,255,.3)'; g.beginPath(); g.moveTo(-18, -44); g.lineTo(18, -44); g.lineTo(0, -22); g.closePath(); g.fill(); g.fillStyle = LQ.cocktail; g.beginPath(); g.moveTo(-14, -40); g.lineTo(14, -40); g.lineTo(0, -24); g.closePath(); g.fill(); g.strokeStyle = 'rgba(255,255,255,.8)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(0, -22); g.lineTo(0, -2); g.moveTo(-9, 0); g.lineTo(9, 0); g.moveTo(-18, -44); g.lineTo(0, -22); g.lineTo(18, -44); g.stroke(); g.fillStyle = '#7dff9a'; g.beginPath(); g.arc(10, -44, 4, 0, 7); g.fill(); }
      else { g.fillStyle = 'rgba(255,255,255,.3)'; g.beginPath(); g.ellipse(0, -34, 12, 16, 0, 0, 7); g.fill(); g.fillStyle = LQ.wine; g.beginPath(); g.ellipse(0, -30, 10.5, 11, 0, 0, Math.PI); g.lineTo(-10.5, -30); g.fill(); g.strokeStyle = 'rgba(255,255,255,.8)'; g.lineWidth = 1.5; g.beginPath(); g.ellipse(0, -34, 12, 16, 0, 0, 7); g.moveTo(0, -18); g.lineTo(0, -2); g.moveTo(-9, 0); g.lineTo(9, 0); g.stroke(); g.fillStyle = 'rgba(255,255,255,.6)'; g.fillRect(-7, -44, 2, 12); }
      /* 손가락 넷이 잔 앞을 감싸고(마디 · 손가락 사이 그늘) 엄지가 위에서 걸침 */
      if (hand) { const gw = GR[1] - GR[0], LN = [.78, .88, .84, .68];
        for (let k = 3; k >= 0; k--) { const y0 = GR[2] + 1.6 + k * 4.3, x0 = GR[0] - 5, ln = gw * LN[k] + 5, fg = g.createLinearGradient(0, y0, 0, y0 + 4.8); fg.addColorStop(0, S3[0]); fg.addColorStop(.6, S3[0]); fg.addColorStop(1, S3[1]);
          g.fillStyle = fg; g.strokeStyle = S3[2]; g.lineWidth = .65; g.beginPath(); g.roundRect(x0, y0, ln, 4.8, [2.4, 2.4, 2.4, 2.4]); g.fill(); g.stroke();
          g.fillStyle = 'rgba(255,255,255,.4)'; g.beginPath(); g.ellipse(x0 + 2.8, y0 + 1.6, 1.7, 1.1, 0, 0, 7); g.fill(); g.fillStyle = 'rgba(160,90,70,.25)'; g.fillRect(x0 + ln - 3.2, y0 + 1, .7, 2.8); }
        const tx0 = GR[0] - 6.5, ty0 = GR[2] + 4, tx1 = GR[0] + 3.5, ty1 = GR[2] - 2.4, tl2 = Math.hypot(tx1 - tx0, ty1 - ty0), tg = g.createLinearGradient(0, ty1 - 2, 0, ty0 + 3); tg.addColorStop(0, S3[0]); tg.addColorStop(1, S3[1]);
        g.save(); g.translate(tx0, ty0); g.rotate(Math.atan2(ty1 - ty0, tx1 - tx0)); g.fillStyle = tg; g.strokeStyle = S3[2]; g.lineWidth = .65; g.beginPath(); g.roundRect(-1, -2.5, tl2 + 1, 5, 2.5); g.fill(); g.stroke(); g.fillStyle = 'rgba(255,240,235,.85)'; g.beginPath(); g.ellipse(tl2 - 2, -.6, 1.6, 1.2, 0, 0, 7); g.fill(); g.restore(); }
      g.restore(); };
    const person = (P2, fx, foot, lift) => { if (!P2) return; g.setTransform(1, 0, 0, 1, 0, 0); const ox = Math.round(fx * 2), oy = Math.round((foot - lift) * 2); g.drawImage(P2.u.c, ox + P2.u.x, oy + P2.u.y); g.setTransform(2, 0, 0, 2, 0, 0); };
    const bubble = (s, x, y, gold, k) => { F(g, gold ? 30 : 19, 900); const w = g.measureText(s).width + (gold ? 44 : 30), hh = gold ? 56 : 40; g.save(); g.translate(x, y); const sc = gold ? 1 + .25 * Math.max(0, 1 - k * 6) : 1; g.scale(sc, sc);
      g.fillStyle = gold ? '#ffd34a' : '#fffdf6'; g.strokeStyle = gold ? '#7a4a10' : '#1d1b22'; g.lineWidth = gold ? 4 : 3; g.beginPath(); g.roundRect(-w / 2, -hh / 2, w, hh, 14); g.fill(); g.stroke(); g.beginPath(); g.moveTo(-10, hh / 2 - 1); g.lineTo(0, hh / 2 + 14); g.lineTo(10, hh / 2 - 1); g.fill(); g.stroke(); g.fillRect(-9, hh / 2 - 4, 18, 5);
      g.fillStyle = gold ? '#8a1a10' : '#1d1b22'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(s, 0, 1); g.restore(); };

    /* 맵마다 움직이는 것 */
    const FISH = FX.includes('fish') ? [0, 1, 2].map(i => ({ ph: i * 2.1, y: 80 + i * 34, c: ['#ff8a3a', '#f2f2f2', '#ffd34a'][i], sp: .5 + i * .15 })) : [];
    for (let i = 0; i < 26; i++) amb.push({ x: Math.random() * W, y: Math.random() * H, ph: Math.random() * 6, v: 10 + Math.random() * 20, life: Math.random() * 3 });
    const drawAmb = dt => {
      if (FX.includes('smoke')) for (const p of amb) { p.life += dt; if (p.life > 3) { p.life = 0; p.x = 380 + Math.random() * 90; } const k = p.life / 3; g.fillStyle = `rgba(240,240,240,${.1 * (1 - k)})`; g.beginPath(); g.arc(p.x + Math.sin(t * 1.5 + p.ph) * 14 * k, 370 - k * 100, 6 + k * 16, 0, 7); g.fill(); }
      if (FX.includes('neon')) { const on = Math.sin(t * 7) > -.85 || Math.sin(t * 31) > 0; g.save(); g.globalAlpha = on ? 1 : .35; g.drawImage(glC, 300, 60, 252, 120); F(g, 34, 900); g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 6; g.strokeStyle = 'rgba(255,80,160,.45)'; g.strokeText('치맥 천국', 426, 118); g.fillStyle = '#ffd0ec'; g.fillText('치맥 천국', 426, 118); g.restore(); }
      for (const f of FISH) { const x = 154 + Math.sin(t * f.sp + f.ph) * 90, dir = Math.cos(t * f.sp + f.ph) > 0 ? 1 : -1; g.fillStyle = f.c; g.beginPath(); g.ellipse(x, f.y, 16, 7, 0, 0, 7); g.fill(); g.beginPath(); g.moveTo(x - dir * 14, f.y); g.lineTo(x - dir * 26, f.y - 8); g.lineTo(x - dir * 26, f.y + 8); g.closePath(); g.fill(); g.fillStyle = '#1d1b22'; g.fillRect(x + dir * 8 - 1, f.y - 2, 2.4, 2.4); }
      if (FISH.length) { g.fillStyle = 'rgba(255,255,255,.55)'; for (const p of amb) { const y = 186 - ((t * p.v + p.ph * 30) % 130); g.beginPath(); g.arc(60 + (p.x % 190), y, 1.6, 0, 7); g.fill(); } }
      if (FX.includes('bulbs')) for (let x = 24, i = 0; x < W; x += 44, i++) { const u = x / W * 2 - 1, y = 46 + 34 * (1 - u * u), a = .6 + .4 * Math.sin(t * 3 + i * 1.7); g.globalAlpha = a; g.drawImage(glC, x - 14, y - 14, 28, 28); g.globalAlpha = 1; g.fillStyle = ['#ffd36b', '#ff9a6a', '#fff2c0'][i % 3]; g.beginPath(); g.arc(x, y, 3.5, 0, 7); g.fill(); }
      if (FX.includes('candle')) for (const x of M.id === 'gala' ? [380, 472] : [200, 426, 652]) { const fl = 1 + .15 * Math.sin(t * 17 + x); g.globalAlpha = .7; g.drawImage(glC, x - 22, 340, 44, 44); g.globalAlpha = 1; g.fillStyle = '#ffd36b'; g.beginPath(); g.ellipse(x, 360, 3.5, 7 * fl, 0, 0, 7); g.fill(); g.fillStyle = '#fff6d0'; g.beginPath(); g.ellipse(x, 362, 1.6, 3.5 * fl, 0, 0, 7); g.fill(); }
      if (FX.includes('sparkle')) for (const p of amb) { p.y += p.v * .6 * dt; if (p.y > TBY) p.y = 0; const a = Math.max(0, Math.sin(t * 4 + p.ph)); if (a < .4) continue; g.fillStyle = `rgba(255,236,180,${a})`; g.fillRect(p.x - 2 * a, p.y, 4 * a, 1.2); g.fillRect(p.x - .6, p.y - 2 * a, 1.2, 4 * a); }
    };

    c.frame(dt => {
      t += dt;
      if (st === 'play' && !done) { phT -= dt; wordT += dt;
        if (phT <= 0) { if (ph < plan.length) { word = plan[ph].w; isTrick = !!plan[ph].trick; phT = plan[ph].d; ph++; wordT = 0; said.push(word); tone(260, .06, 'square', .04); for (const o of SEATS) o.tw = .35 + Math.random() * .15; if (Math.random() < .6) sweat.push({ x: SEATS[Math.floor(Math.random() * 4)].x + 20, y: 250, t: 0 }); }
          else if (go < 0) { word = '건배!'; isTrick = false; go = t; wordT = 0; said.push(word); tone(880, .12, 'square', .07); flashEl.classList.remove('bad'); flashEl.style.opacity = '.9'; c.after(140, () => { flashEl.style.opacity = '0'; }); setSt('지금 잔을!', 'go'); } }
        if (go >= 0 && t - go > win) { done = true; st = 'late'; why = '건배에 혼자 늦었습니다.\n모두가 잔을 든 채 김사원을 쳐다봅니다.'; tone(180, .3, 'sawtooth', .05); for (const o of SEATS) o.look = 1; pops.push({ s: '…', x: 548, y: 430, t: 0, col: '#fff', big: 1 }); c.pause(true); c.after(1000, () => c.fail(why)); } }
      else endT += dt;
      if (up) upT = Math.min(1, upT + dt / .22);
      for (const o of SEATS) { o.tw = Math.max(0, o.tw - dt); const tgt = go >= 0 ? 1 : o.tw > 0 ? .18 * Math.sin(o.tw / .5 * Math.PI) : 0; o.gl += (tgt - o.gl) * Math.min(1, dt * (go >= 0 ? 14 - o.i * 2 : 12)); if (o.jv || o.j) { o.jv -= 600 * dt; o.j += o.jv * dt; if (o.j <= 0) { o.j = 0; o.jv = st === 'won' ? 60 + Math.random() * 50 : 0; } } }
      if (st === 'won' && endT < .05) for (const o of SEATS) o.jv = 80;
      g.setTransform(2, 0, 0, 2, 0, 0); g.drawImage(bgC, 0, 0, W, H);
      /* '건배!' 햇살 */
      if (go >= 0) { const k = Math.min(1, (t - go) / .2); g.save(); g.globalAlpha = .85 * k; g.translate(426, 170); g.rotate(t * .5); g.drawImage(sunC, -260 * k, -260 * k, 520 * k, 520 * k); g.restore(); }
      /* 지부장 · 동료(테이블이 아래를 가림 — 몸 윗부분만) */
      const face = st === 'early' ? 'angry' : st === 'late' ? 'sus' : st === 'won' ? 'smug' : go >= 0 ? 'shock' : isTrick && wordT > .2 ? 'smug' : 'idle', bu = bustOf(FACES[face], face, 112, 76);
      if (bu) g.drawImage(bu.c, 426 - 56 - bu.x, 150, bu.w, bu.h);
      g.save(); g.beginPath(); g.rect(0, 0, W, TBY + 2); g.clip();
      for (const o of SEATS) person(PART[o.sid], o.x, PF, Math.round(o.j));
      g.restore();
      g.drawImage(bgC, 0, TBY * 2, W * 2, (H - TBY) * 2, 0, TBY, W, H - TBY);
      /* 잔들 */
      for (const o of SEATS) { const [x, y0] = seatGlass(o, o.gl), y = y0 - o.j, fl = o.side < 0 ? -1 : 1, tl = o.side * .16 * o.gl + (o.tw > 0 ? o.side * .05 * Math.sin(o.tw * 40) : 0), [hx, hy] = handAt(x, y, 1.2, fl, tl); if (PART[o.sid]) arm(o.x + o.side * 26, 298 - o.j, hx, hy, o.side, o.jc || '#2a2a34', 31, 30, 11); glass(M.glass, x, y, 1.2, true, SKIN.staff, fl, tl); }
      { const k = go >= 0 ? Math.min(1, (t - go) / .12) : Math.min(.35, Math.max(0, t - .6) * .25), [x, y] = bossGlass(k), tl = -.08 * k, [hx, hy] = handAt(x, y, 1.25, 1, tl); arm(462, 282, hx, hy, 1, '#46598f', 36, 34, 17); glass(M.glass, x, y, 1.25, true, SKIN.boss, 1, tl); }
      /* 쳐다보는 표시 · 땀 */
      for (const o of SEATS) if (o.look) { const y = 192 - o.j; F(g, 20, 900); g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 5; g.strokeStyle = '#141210'; const s = st === 'early' ? '?!' : '…'; g.strokeText(s, o.x, y); g.fillStyle = st === 'early' ? '#ff8a6a' : '#fff'; g.fillText(s, o.x, y); }
      for (let i = sweat.length - 1; i >= 0; i--) { const p = sweat[i]; p.t += dt; if (p.t > .8) { sweat.splice(i, 1); continue; } g.globalAlpha = 1 - p.t / .8; g.fillStyle = '#8fd0ff'; g.beginPath(); g.moveTo(p.x, p.y + p.t * 20 - 8); g.quadraticCurveTo(p.x + 6, p.y + p.t * 20 + 2, p.x, p.y + p.t * 20 + 4); g.quadraticCurveTo(p.x - 6, p.y + p.t * 20 + 2, p.x, p.y + p.t * 20 - 8); g.fill(); g.globalAlpha = 1; }
      drawAmb(dt);
      /* 말풍선 — 한 글자씩 */
      if (word) { const gold = word === '건배!', n2 = gold ? word.length : Math.min(word.length, Math.floor(wordT / .045) + 1); bubble(word.slice(0, n2), 426, 104, gold, wordT); }
      /* 내 잔(1인칭) */
      { const e = upT < 1 ? 1 - Math.pow(1 - upT, 3) : 1, x = 618 - e * 70, y = 560 - e * 180 + (st === 'late' ? Math.sin(endT * 20) * 2 : 0), sc = 2.1; if (st === 'won' && endT < .4) { g.globalAlpha = .5; g.drawImage(glC, x - 70, y - 160, 140, 140); g.globalAlpha = 1; } const tl = -.1 * e, [hx, hy] = handAt(x, y, sc, -1, tl); arm(820, 640, hx, hy, -1, '#2a3044', 200, 200, 30); glass(M.glass, x, y, sc, true, SKIN.staff, -1, tl); }
      /* 불꽃 · 술방울 · 글자 · 색종이 */
      for (let i = sparks.length - 1; i >= 0; i--) { const p = sparks[i]; p.t += dt; if (p.t > p.life) { sparks.splice(i, 1); continue; } p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 160 * dt; g.globalAlpha = 1 - p.t / p.life; g.fillStyle = p.c; if (p.star) { g.fillRect(p.x - 4, p.y - .8, 8, 1.6); g.fillRect(p.x - .8, p.y - 4, 1.6, 8); } else g.fillRect(p.x - 1.5, p.y - 1.5, 3, 3); } g.globalAlpha = 1;
      for (let i = drops.length - 1; i >= 0; i--) { const p = drops[i]; p.t += dt; if (p.t > .7) { drops.splice(i, 1); continue; } p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 520 * dt; g.fillStyle = M.glass === 'beer' ? 'rgba(255,240,200,.85)' : M.glass === 'wine' ? 'rgba(160,30,60,.85)' : M.glass === 'cocktail' ? 'rgba(255,120,150,.85)' : 'rgba(220,240,255,.85)'; g.beginPath(); g.arc(p.x, p.y, 2.6, 0, 7); g.fill(); }
      for (let i = pops.length - 1; i >= 0; i--) { const p = pops[i]; p.t += dt; const L = p.big || p.long ? 9 : .9; if (p.t > L) { pops.splice(i, 1); continue; } const k = Math.min(1, p.t / .14); F(g, p.big ? 44 * (1.3 - .3 * k) : p.sz * (1.25 - .25 * k), 900); g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = p.big ? 8 : 5; g.strokeStyle = '#141210'; g.globalAlpha = p.big || p.long ? k : Math.max(0, 1 - p.t / L); const yy = p.y - (p.big || p.long ? 0 : p.t * 30); g.strokeText(p.s, p.x, yy); g.fillStyle = p.col; g.fillText(p.s, p.x, yy); g.globalAlpha = 1; }
      for (const p of conf) { p.x += p.vx * dt; p.y += p.vy * dt; p.r += dt * 6; g.fillStyle = p.c; g.fillRect(p.x, p.y, 7, 4 + Math.abs(Math.sin(p.r)) * 4); }
      if (st === 'early') setSt('너무 빨랐다…'); else if (st === 'late') setSt('늦었다…'); else if (st === 'won') setSt('짠!', 'go');
      g.textAlign = 'left';
    });
  } });
