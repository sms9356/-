/* ==== 워크숍 제기차기(jegi) v9.4 리마스터 — 워크숍 마당 5곳 · 나(사용자 전신 그림, 차는 다리만 들어 올림) · 둘러선 동료 넷 · 기록석 지부장(BOSS_FACE 상반신) · 넘김 숫자판 ==== */
/* 규칙은 그대로: 클릭 · 스페이스 · ↑ 로 차기 · 제기 높이 13 이하에서 떨어지는 중이면 1회(다시 위로 112~146), 아니면 헛발질(0.38초 못 참) · 땅에 닿으면 실패 · 중력 250 · 시작 0.8초 멈춤 · 8회(완화 6) · 18초
   바뀐 것(조금 어렵게): 보통에서는 차 올리는 힘이 104~158로 더 들쭉날쭉(낮게 뜨면 금방 내려오고, 높게 뜨면 빨리 떨어져 차는 틈이 짧아짐). 완화는 원래 112~146
   효과: 제기 잔상 · 뜨고 내릴 때 뒤집히는 술 · 차는 순간 충격 고리와 불꽃 · 낮게 받아 찬 '나이스!' · 5개부터 불꽃 꼬리 · 동료들 구령과 점프 · 넘김 숫자판 · 맵마다 날씨 입자(은행잎 · 눈 · 물빛 · 불티 · 꽃잎) · 모닥불 · 헛발질 바람 · 떨어질 때 흙먼지와 흔들림 · 성공 색종이 */
const JGE_MAPS = [
  { id: 'hanok', name: '한옥 연수원 마당', bg: '#8cc8ee', cloth: '#7a3a2a', amb: 'leaf' },
  { id: 'snow', name: '눈 내린 펜션 마당', bg: '#b8c8dc', cloth: '#2d4a7a', amb: 'snow' },
  { id: 'river', name: '노을 강변 캠핑장', bg: '#f09a6a', cloth: '#1f6a5a', amb: 'glint' },
  { id: 'night', name: '캠프파이어의 밤', bg: '#121833', cloth: '#5a2a6a', amb: 'ember' },
  { id: 'cherry', name: '벚꽃 연수원 길', bg: '#bfe0f6', cloth: '#c84a6a', amb: 'petal' }
];
const JGE_NAMES = { '02': '김병살', '03': '싱유', '04': '목츄리', '05': '라무', '06': '메루', '07': '김쿼카', '08': '한아련', '09': '이투', '10': '모나양' };
const JGE_BAG = { map: -1 };
add({ id: 'jegi', name: '워크숍 제기차기', cmd: '제기가 발에 닿는 순간 차 올려라', hint: '클릭 또는 스페이스 · 제기가 무릎 아래(초록 칸)로 내려오면 차기 · 너무 일찍 차면 헛발질 · 땅에 떨어지면 실패', boss: '워크숍 제기차기! 여덟 개는 차야지.', time: 18, need: 11.2, lv: 2, icon: '🪶',
  setup(root, c) {
    const TST = window.__jegiTest || null, W = 852, H = 548, need = c.relax ? 6 : 8, HOR = 290, FOOT = 478, PH = 236, MX = 380, HS = 5, BF = 394, BPH = 172;
    let mi = TST && TST.map != null ? Math.max(0, JGE_MAPS.findIndex((m, i) => m.id === TST.map || i === TST.map)) : Math.floor(Math.random() * 5); if (!(TST && TST.map != null) && mi === JGE_BAG.map) mi = (mi + 1 + Math.floor(Math.random() * 4)) % 5; JGE_BAG.map = mi;
    const M = JGE_MAPS[mi], SIDS = Object.keys(JGE_NAMES);
    let sd = TST && TST.seed ? TST.seed : 0; const R = sd ? () => { sd = (sd * 16807) % 2147483647; return (sd - 1) / 2147483646; } : Math.random; if (sd) for (let k = 0; k < 4; k++) R();
    const me = TST && TST.staff && JGE_NAMES[TST.staff] ? TST.staff : SIDS[Math.floor(R() * 9)], rest = SIDS.filter(s => s !== me); for (let i = rest.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [rest[i], rest[j]] = [rest[j], rest[i]]; }
    /* 둘러선 동료 넷(뒷줄) */
    const CROWD = [{ sid: rest[0], x: 96 }, { sid: rest[1], x: 188 }, { sid: rest[2], x: 550 }, { sid: rest[3], x: 810 }].map(o => ({ ...o, j: 0, jv: 0 }));
    const PART = {}; let JX = MX + 34;
    staffParts(me, PH, p => { PART[me] = p; JX = MX + Math.round((p.r.x + p.r.c.width * .5) / 2) + 16; });
    for (const o of CROWD) staffParts(o.sid, BPH, p => { PART['c' + o.sid] = p; });
    const FACES = {}; for (const f of ['idle', 'sus', 'smug', 'shock']) { const im = new Image(); im.src = BOSS_FACE[f] || BOSS_FACE.idle; FACES[f] = im; }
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
      return { c: k, x: pad * s, w: Wp * s, h: Hp * s };
    };
    const BUST = {}, bustOf = (im, key, D, BH) => { if (BUST[key]) return BUST[key]; if (!(im && im.complete && im.naturalWidth)) return null; return BUST[key] = mkBust(im, D, BH); };
    for (const f in FACES) { const go = () => bustOf(FACES[f], f, 84, 56); if (FACES[f].complete && FACES[f].naturalWidth) go(); else FACES[f].addEventListener('load', go, { once: true }); }
    let ds = 17 + mi * 61; const rr = () => { ds = (ds * 16807) % 2147483647; return (ds - 1) / 2147483646; };
    if (!document.getElementById('jge-css')) document.head.append(h('style', { id: 'jge-css' }, `
.jge{position:absolute;inset:0;overflow:hidden;background:#8cc8ee;font-family:'Galmuri11','Galmuri Display',sans-serif;user-select:none;-webkit-user-select:none;touch-action:none;color:#fff;cursor:pointer}
.jge-cv{position:absolute;left:0;top:0;width:100%;height:100%;display:block}
.jge-vig{position:absolute;inset:0;pointer-events:none;background:radial-gradient(ellipse at 50% 58%,rgba(0,0,0,0) 52%,rgba(10,8,20,.34) 100%)}
.jge-vig.night{background:radial-gradient(ellipse at 40% 70%,rgba(0,0,0,0) 40%,rgba(4,4,16,.55) 100%)}
.jge-tag{position:absolute;left:12px;top:10px;padding:5px 10px;border-radius:8px;background:rgba(16,14,12,.74);box-shadow:0 0 0 2px rgba(255,255,255,.14) inset;font-size:12px;line-height:1.3;pointer-events:none}
.jge-tag b{display:block;font-size:15px;color:#ffd36b}
.jge-cnt{position:absolute;left:50%;top:10px;transform:translateX(-50%);padding:5px 16px 8px;border-radius:12px;background:rgba(16,14,12,.74);box-shadow:0 0 0 2px rgba(255,255,255,.14) inset;text-align:center;pointer-events:none;font-size:13px;white-space:nowrap}
.jge-cnt b{font-size:24px;color:#ffd36b}
.jge-dots{display:flex;gap:6px;justify-content:center;margin-top:5px}
.jge-dots i{width:13px;height:13px;border-radius:50%;background:rgba(255,255,255,.16);box-shadow:0 0 0 2px rgba(255,255,255,.32) inset}
.jge-dots i.on{background:#ffd34a;box-shadow:0 0 0 2px #a87a10 inset,0 0 8px rgba(255,211,74,.8)}
.jge-dots i.pf{background:#ff8a3a;box-shadow:0 0 0 2px #fff inset,0 0 10px rgba(255,160,60,.95)}
`));
    root.classList.add('jge'); root.style.background = M.bg;
    const cv = h('canvas', { class: 'jge-cv', width: W * 2, height: H * 2 }), g = cv.getContext('2d');
    const nEl = h('b', null, '0'), dots = []; for (let i = 0; i < need; i++) dots.push(h('i'));
    root.append(cv, h('div', { class: 'jge-vig' + (M.id === 'night' ? ' night' : '') }), h('div', { class: 'jge-tag' }, h('b', null, M.name), `제7회 한마음 워크숍 · 나: ${JGE_NAMES[me]}`), h('div', { class: 'jge-cnt' }, '찬 횟수 ', nEl, ` / ${need}`, h('div', { class: 'jge-dots' }, ...dots)));
    const mk = (w, hh) => { const k = document.createElement('canvas'); k.width = w * 2; k.height = hh * 2; const q = k.getContext('2d'); q.scale(2, 2); return [k, q]; };
    const F = (q, px, wt) => { q.font = `${wt || 700} ${px}px 'Galmuri11',sans-serif`; };
    const BX = 693, BY = 242, TX0 = 618, TW0 = 150, TY = 300, FX = 262, FY = 402;

    /* ---------- 배경(맵마다 한 번 구움) ---------- */
    const [bgC, q] = mk(W, H); {
      const sky = (st) => { const sg = q.createLinearGradient(0, 0, 0, HOR); st.forEach((c, i) => sg.addColorStop(i / (st.length - 1), c)); q.fillStyle = sg; q.fillRect(0, 0, W, HOR + 2); };
      const ground = (a, b) => { const gg = q.createLinearGradient(0, HOR, 0, H); gg.addColorStop(0, a); gg.addColorStop(1, b); q.fillStyle = gg; q.fillRect(0, HOR, W, H - HOR); };
      const cloud = (x, y, s, a) => { q.fillStyle = `rgba(255,255,255,${a || .92})`; for (const [dx, dy, r] of [[0, 0, 22], [24, -10, 26], [50, 0, 20], [24, 6, 22]]) { q.beginPath(); q.arc(x + dx * s, y + dy * s, r * s, 0, 7); q.fill(); } };
      const hills = (y0, amp, col, f, ph) => { q.fillStyle = col; q.beginPath(); q.moveTo(0, HOR + 2); for (let x = 0; x <= W; x += 6) q.lineTo(x, y0 - Math.max(0, Math.sin(x * f + ph)) * amp - Math.sin(x * f * 2.3 + ph) * amp * .18); q.lineTo(W, HOR + 2); q.closePath(); q.fill(); };
      const blob = (x, y, r, cols) => { for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2, d = r * (.35 + .3 * ((i * 7) % 3) / 2); q.fillStyle = cols[i % cols.length]; q.beginPath(); q.arc(x + Math.cos(a) * d, y + Math.sin(a) * d * .7, r * .62, 0, 7); q.fill(); } q.fillStyle = cols[0]; q.beginPath(); q.arc(x, y, r * .7, 0, 7); q.fill(); };
      const rays = (x0, y0, col) => { for (let k = 0; k < 5; k++) { const a = .5 + k * .2; q.fillStyle = col; q.beginPath(); q.moveTo(x0, y0); q.lineTo(x0 + Math.cos(a) * 900 - 30, y0 + Math.sin(a) * 900); q.lineTo(x0 + Math.cos(a + .07) * 900, y0 + Math.sin(a + .07) * 900); q.closePath(); q.fill(); } };
      const glow = (x, y, r, col) => { const gg = q.createRadialGradient(x, y, 0, x, y, r); gg.addColorStop(0, col); gg.addColorStop(1, 'rgba(0,0,0,0)'); q.fillStyle = gg; q.fillRect(x - r, y - r, r * 2, r * 2); };
      const pine = (x, y, s, snow) => { q.fillStyle = '#5a3a22'; q.fillRect(x - 4 * s, y - 14 * s, 8 * s, 16 * s); for (let k = 0; k < 3; k++) { const yy = y - 14 * s - k * 22 * s, w = (36 - k * 9) * s; q.fillStyle = '#2f5a42'; q.beginPath(); q.moveTo(x - w, yy); q.lineTo(x, yy - 34 * s); q.lineTo(x + w, yy); q.closePath(); q.fill(); if (snow) { q.fillStyle = '#f4f8fc'; q.beginPath(); q.moveTo(x - w * .5, yy - 17 * s); q.lineTo(x, yy - 34 * s); q.lineTo(x + w * .5, yy - 17 * s); q.quadraticCurveTo(x, yy - 12 * s, x - w * .5, yy - 17 * s); q.fill(); q.fillRect(x - w, yy - 3 * s, w * 2, 3 * s); } } };
      if (M.id === 'hanok') {
        sky(['#6fb6e6', '#a9d6f2', '#e4f2f8']); cloud(90, 60, .9); cloud(640, 44, .7); rays(-40, -40, 'rgba(255,250,220,.08)');
        hills(212, 64, '#9bbfb0', .005, 1.3); hills(246, 42, '#77a28c', .009, 4);
        /* 은행나무(왼쪽) */
        q.fillStyle = '#6a4428'; q.fillRect(54, 150, 14, HOR - 150); q.fillRect(40, 190, 30, 6); blob(60, 140, 62, ['#f2c230', '#e8b020', '#ffd84a', '#d89a1a']); blob(30, 186, 34, ['#e8b020', '#f2c230']);
        /* 한옥: 기단 · 기둥 · 문살 · 기와 지붕 */
        q.fillStyle = '#bdb4a2'; q.fillRect(160, 258, 440, 34); q.fillStyle = 'rgba(0,0,0,.12)'; for (let x = 160; x < 600; x += 40) q.fillRect(x, 258, 2, 34); q.fillRect(160, 274, 440, 2);
        q.fillStyle = '#8a5a34'; q.fillRect(170, 248, 420, 12); q.fillStyle = 'rgba(255,255,255,.18)'; q.fillRect(170, 248, 420, 2);
        for (let k = 0; k < 6; k++) { const x0 = 176 + k * 70; q.fillStyle = '#f4efe2'; q.fillRect(x0 + 10, 172, 56, 76); q.strokeStyle = '#8a5a34'; q.lineWidth = 2; q.strokeRect(x0 + 13, 176, 50, 68); q.lineWidth = 1; for (let xx = x0 + 21; xx < x0 + 63; xx += 8) { q.beginPath(); q.moveTo(xx, 176); q.lineTo(xx, 244); q.stroke(); } for (let yy = 184; yy < 244; yy += 8) { q.beginPath(); q.moveTo(x0 + 13, yy); q.lineTo(x0 + 63, yy); q.stroke(); } }
        for (let k = 0; k < 7; k++) { q.fillStyle = '#6a3e22'; q.fillRect(172 + k * 70, 160, 10, 90); q.fillStyle = 'rgba(255,255,255,.14)'; q.fillRect(172 + k * 70, 160, 3, 90); }
        q.fillStyle = '#7a4a2a'; q.fillRect(160, 154, 440, 10);
        q.fillStyle = '#454a54'; q.beginPath(); q.moveTo(108, 138); q.quadraticCurveTo(150, 160, 200, 156); q.lineTo(560, 156); q.quadraticCurveTo(610, 160, 652, 138); q.quadraticCurveTo(620, 126, 590, 104); q.lineTo(170, 104); q.quadraticCurveTo(140, 126, 108, 138); q.closePath(); q.fill();
        q.strokeStyle = '#363a42'; q.lineWidth = 2; for (let x = 186; x < 580; x += 9) { q.beginPath(); q.moveTo(x, 106); q.lineTo(x + (x - 380) * .06, 154); q.stroke(); }
        q.fillStyle = '#5a606a'; for (let x = 196; x < 566; x += 9) { q.beginPath(); q.arc(x, 156, 4, 0, 7); q.fill(); }
        q.fillStyle = '#585e68'; q.beginPath(); q.moveTo(150, 98); q.quadraticCurveTo(160, 108, 176, 106); q.lineTo(584, 106); q.quadraticCurveTo(600, 108, 610, 98); q.lineTo(600, 94); q.lineTo(160, 94); q.closePath(); q.fill(); q.fillStyle = 'rgba(255,255,255,.2)'; q.fillRect(170, 95, 420, 3);
        q.fillStyle = '#2a2420'; q.fillRect(330, 120, 100, 28); q.strokeStyle = '#c9a24a'; q.lineWidth = 2; q.strokeRect(332, 122, 96, 24); q.fillStyle = '#e8c870'; F(q, 13, 900); q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText('지력 연수원', 380, 135);
        /* 장독대(오른쪽 끝) */
        q.fillStyle = '#a8a090'; q.fillRect(782, 270, 70, 22); for (const [x, y, r] of [[796, 262, 13], [822, 258, 17], [846, 264, 12]]) { q.fillStyle = '#5a3424'; q.beginPath(); q.ellipse(x, y, r, r * 1.05, 0, 0, 7); q.fill(); q.fillStyle = 'rgba(255,255,255,.22)'; q.beginPath(); q.ellipse(x - r * .4, y - r * .3, r * .2, r * .45, 0, 0, 7); q.fill(); q.fillStyle = '#3a2218'; q.fillRect(x - r * .55, y - r - 3, r * 1.1, 4); }
        ground('#e9d8aa', '#c8ab74'); q.strokeStyle = 'rgba(140,100,50,.22)'; q.lineWidth = 1.4; for (let r = 60; r < 520; r += 26) { q.beginPath(); q.ellipse(426, 560, r * 1.6, r * .45, 0, Math.PI, 0); q.stroke(); }
        for (let i = 0; i < 60; i++) { q.fillStyle = ['#f2c230', '#e8b020', '#ffd84a'][i % 3]; const x = rr() * W, y = HOR + 6 + rr() * (H - HOR - 8); q.beginPath(); q.ellipse(x, y, 4, 2.4, rr() * 3, 0, 7); q.fill(); }
      } else if (M.id === 'snow') {
        sky(['#8ea6c2', '#b8c8dc', '#e6eef6']); cloud(120, 54, .9, .7); cloud(560, 70, .8, .6);
        hills(206, 70, '#e8eef6', .006, 1); q.fillStyle = 'rgba(120,140,170,.3)'; hills(206, 70, 'rgba(120,140,170,.25)', .006, 1.4); hills(244, 40, '#f4f8fc', .01, 3);
        pine(36, 290, 1.25, 1); pine(640, 286, 1.05, 1); pine(840, 292, 1.3, 1); pine(120, 288, .8, 1);
        /* 통나무 펜션 */
        q.fillStyle = '#8a5a3a'; q.fillRect(220, 170, 330, 122); q.fillStyle = 'rgba(0,0,0,.16)'; for (let y = 178; y < 292; y += 12) q.fillRect(220, y, 330, 3); q.fillStyle = 'rgba(255,255,255,.08)'; for (let y = 172; y < 292; y += 12) q.fillRect(220, y, 330, 2);
        for (const x of [252, 470]) { glow(x + 26, 218, 70, 'rgba(255,200,110,.35)'); q.fillStyle = '#5a3a22'; q.fillRect(x - 4, 190, 60, 52); q.fillStyle = '#ffd98a'; q.fillRect(x, 194, 52, 44); q.fillStyle = '#5a3a22'; q.fillRect(x + 24, 194, 4, 44); q.fillRect(x, 214, 52, 4); q.fillStyle = '#f4f8fc'; q.fillRect(x - 6, 186, 64, 5); }
        q.fillStyle = '#5a3a22'; q.fillRect(356, 206, 60, 86); q.fillStyle = '#7a4a2a'; q.fillRect(362, 212, 48, 80); q.fillStyle = '#e8c870'; q.beginPath(); q.arc(402, 254, 3, 0, 7); q.fill();
        q.fillStyle = '#6a3e28'; q.beginPath(); q.moveTo(200, 174); q.lineTo(385, 96); q.lineTo(570, 174); q.closePath(); q.fill();
        q.fillStyle = '#f4f8fc'; q.beginPath(); q.moveTo(194, 176); q.quadraticCurveTo(205, 160, 216, 164); q.lineTo(385, 92); q.lineTo(554, 164); q.quadraticCurveTo(566, 160, 576, 176); q.quadraticCurveTo(560, 168, 540, 174); q.lineTo(385, 110); q.lineTo(230, 174); q.quadraticCurveTo(210, 168, 194, 176); q.closePath(); q.fill();
        q.fillStyle = '#7a7a82'; q.fillRect(480, 96, 22, 46); q.fillStyle = '#f4f8fc'; q.fillRect(477, 92, 28, 7); q.fillStyle = 'rgba(240,244,250,.35)'; for (let k = 0; k < 4; k++) { q.beginPath(); q.arc(494 + k * 12, 78 - k * 16, 10 + k * 4, 0, 7); q.fill(); }
        q.fillStyle = '#2d4a7a'; q.fillRect(300, 150, 170, 22); q.fillStyle = '#fff'; F(q, 12, 900); q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText('지력 하얀 펜션', 385, 161.5);
        ground('#f4f8fc', '#d4e0ee'); q.fillStyle = 'rgba(140,165,200,.22)'; for (let i = 0; i < 7; i++) { q.beginPath(); q.ellipse(rr() * W, HOR + 30 + rr() * 220, 80 + rr() * 90, 9 + rr() * 8, 0, 0, 7); q.fill(); }
        q.fillStyle = 'rgba(120,140,175,.32)'; for (let i = 0; i < 26; i++) { const x = 60 + i * 30 + rr() * 6, y = 512 - Math.sin(i * .5) * 18; q.beginPath(); q.ellipse(x, y, 4, 2.5, 0, 0, 7); q.fill(); q.beginPath(); q.ellipse(x + 10, y + 7, 4, 2.5, 0, 0, 7); q.fill(); }
        /* 눈사람 */
        { const x = 286, y = 392; q.fillStyle = 'rgba(100,120,160,.25)'; q.beginPath(); q.ellipse(x, y + 2, 30, 6, 0, 0, 7); q.fill(); q.fillStyle = '#fbfdff'; q.beginPath(); q.arc(x, y - 22, 24, 0, 7); q.fill(); q.beginPath(); q.arc(x, y - 58, 16, 0, 7); q.fill(); q.fillStyle = 'rgba(140,165,200,.35)'; q.beginPath(); q.arc(x + 8, y - 18, 18, -.5, 1.6); q.fill();
          q.fillStyle = '#1d1b22'; q.fillRect(x - 6, y - 62, 3, 3); q.fillRect(x + 4, y - 62, 3, 3); q.fillStyle = '#f08a2a'; q.beginPath(); q.moveTo(x, y - 57); q.lineTo(x + 12, y - 55); q.lineTo(x, y - 53); q.fill(); q.fillStyle = '#c8402f'; q.fillRect(x - 15, y - 46, 30, 6); q.fillRect(x + 6, y - 44, 6, 14); q.fillStyle = '#2a2420'; q.fillRect(x - 11, y - 82, 22, 12); q.fillRect(x - 15, y - 72, 30, 3); }
      } else if (M.id === 'river') {
        sky(['#4a3a7a', '#a8587a', '#f08a6a', '#ffd8a0']); glow(600, 232, 160, 'rgba(255,220,150,.45)'); q.fillStyle = '#fff0c0'; q.beginPath(); q.arc(600, 232, 30, 0, 7); q.fill(); cloud(140, 70, .9, .35); cloud(420, 50, .7, .3);
        hills(226, 46, '#7a4a7a', .007, 2); hills(240, 22, '#5a3a62', .016, 5);
        const rg = q.createLinearGradient(0, 236, 0, 292); rg.addColorStop(0, '#d8808a'); rg.addColorStop(1, '#f0b88a'); q.fillStyle = rg; q.fillRect(0, 236, W, 56);
        q.fillStyle = 'rgba(255,240,190,.6)'; for (let y = 240; y < 290; y += 4) { const w = 26 + (y - 240) * .9 + rr() * 16; q.fillRect(600 - w / 2 + (rr() - .5) * 10, y, w, 2); }
        q.fillStyle = 'rgba(255,255,255,.25)'; for (let i = 0; i < 40; i++) q.fillRect(rr() * W, 240 + rr() * 48, 10 + rr() * 22, 1.5);
        q.fillStyle = '#3a2a3a'; for (let x = 0; x < W; x += 14) { const hh = 8 + Math.abs(Math.sin(x * .07)) * 12 + rr() * 6; q.beginPath(); q.arc(x, 236, hh * .7, Math.PI, 0); q.fill(); }
        ground('#9aa860', '#5a6a38'); const wl = q.createLinearGradient(0, HOR, 0, H); wl.addColorStop(0, 'rgba(255,170,110,.35)'); wl.addColorStop(1, 'rgba(255,170,110,0)'); q.fillStyle = wl; q.fillRect(0, HOR, W, H - HOR);
        q.strokeStyle = 'rgba(60,80,30,.35)'; q.lineWidth = 1.2; for (let i = 0; i < 80; i++) { const x = rr() * W, y = HOR + 8 + rr() * (H - HOR - 10); q.beginPath(); q.moveTo(x, y); q.lineTo(x - 2, y - 5); q.moveTo(x, y); q.lineTo(x + 2, y - 5); q.stroke(); }
        /* 텐트 둘 · 의자 · 아이스박스 */
        for (const [x, col, dk] of [[44, '#f08a2a', '#b85a14'], [470, '#2f7ae0', '#1a4a9a']]) { q.fillStyle = 'rgba(0,0,0,.2)'; q.beginPath(); q.ellipse(x + 54, 336, 70, 8, 0, 0, 7); q.fill(); q.fillStyle = col; q.beginPath(); q.moveTo(x, 336); q.lineTo(x + 54, 262); q.lineTo(x + 108, 336); q.closePath(); q.fill(); q.fillStyle = dk; q.beginPath(); q.moveTo(x + 54, 262); q.lineTo(x + 108, 336); q.lineTo(x + 76, 336); q.closePath(); q.fill(); q.fillStyle = '#3a2418'; q.beginPath(); q.moveTo(x + 42, 336); q.lineTo(x + 54, 296); q.lineTo(x + 66, 336); q.closePath(); q.fill(); }
        q.fillStyle = '#3a8a5a'; q.fillRect(330, 318, 34, 22); q.fillStyle = '#fff'; q.fillRect(330, 318, 34, 6); q.fillStyle = '#c8402f'; q.fillRect(250, 322, 26, 14); q.fillStyle = '#7a4a2a'; q.fillRect(250, 336, 3, 12); q.fillRect(273, 336, 3, 12);
      } else if (M.id === 'night') {
        sky(['#070b1e', '#14183a', '#2a2850']); for (let i = 0; i < 140; i++) { const a = .3 + rr() * .7; q.fillStyle = `rgba(255,255,240,${a})`; const s = rr() < .1 ? 2.4 : 1.3; q.fillRect(rr() * W, rr() * 230, s, s); }
        glow(720, 70, 70, 'rgba(220,230,255,.22)'); q.fillStyle = '#eef2ff'; q.beginPath(); q.arc(720, 70, 22, 0, 7); q.fill(); q.fillStyle = '#14183a'; q.beginPath(); q.arc(731, 64, 20, 0, 7); q.fill();
        hills(236, 40, '#10142c', .008, 2); q.fillStyle = '#0a0e20'; for (let x = 0; x < W; x += 22) { const hh = 30 + Math.abs(Math.sin(x * .05)) * 34 + rr() * 16; q.beginPath(); q.moveTo(x - 14, HOR + 2); q.lineTo(x, HOR - hh); q.lineTo(x + 14, HOR + 2); q.fill(); }
        /* 전구 줄 */
        q.strokeStyle = 'rgba(30,30,40,.9)'; q.lineWidth = 1.5; q.beginPath(); for (let x = 0; x <= W; x += 8) { const u = x / W * 2 - 1, y = 112 + 46 * (1 - u * u); x ? q.lineTo(x, y) : q.moveTo(x, y); } q.stroke();
        const BC = ['#ffd36b', '#ff8a6a', '#7ad0ff', '#8aff9a', '#ff9ad8']; for (let i = 0, x = 20; x < W; x += 38, i++) { const u = x / W * 2 - 1, y = 112 + 46 * (1 - u * u) + 6; glow(x, y, 22, 'rgba(255,220,150,.28)'); q.fillStyle = BC[i % 5]; q.beginPath(); q.ellipse(x, y, 4, 5.5, 0, 0, 7); q.fill(); q.fillStyle = 'rgba(255,255,255,.7)'; q.fillRect(x - 1.5, y - 3, 2, 2); }
        for (const [x, col] of [[40, '#3a2a4a'], [560, '#2a3a4a']]) { q.fillStyle = col; q.beginPath(); q.moveTo(x, 338); q.lineTo(x + 56, 262); q.lineTo(x + 112, 338); q.closePath(); q.fill(); q.fillStyle = 'rgba(255,200,120,.25)'; q.beginPath(); q.moveTo(x + 44, 338); q.lineTo(x + 56, 300); q.lineTo(x + 68, 338); q.closePath(); q.fill(); }
        ground('#26301e', '#10160e'); glow(FX, FY, 240, 'rgba(255,140,60,.32)'); glow(FX, FY, 110, 'rgba(255,190,100,.3)');
        q.fillStyle = '#6a4a2a'; for (const [x, y, w] of [[150, 444, 70], [330, 446, 54]]) { q.fillRect(x - w / 2, y - 8, w, 14); q.fillStyle = 'rgba(255,170,90,.3)'; q.fillRect(x - w / 2, y - 8, w, 3); q.fillStyle = '#6a4a2a'; }
        /* 모닥불 돌 · 장작 */
        q.fillStyle = 'rgba(0,0,0,.35)'; q.beginPath(); q.ellipse(FX, FY + 4, 44, 9, 0, 0, 7); q.fill(); for (let k = 0; k < 9; k++) { const a = Math.PI * (k / 8); q.fillStyle = k % 2 ? '#6a6a72' : '#55555e'; q.beginPath(); q.ellipse(FX + Math.cos(a) * 38, FY + 2 + Math.sin(a) * 6, 9, 6, 0, 0, 7); q.fill(); }
        q.fillStyle = '#5a3420'; q.save(); q.translate(FX, FY - 2); q.rotate(.32); q.fillRect(-28, -4, 56, 8); q.rotate(-.64); q.fillRect(-28, -4, 56, 8); q.restore();
      } else {
        sky(['#8ccbf0', '#bfe0f6', '#eef8ff']); cloud(560, 50, .8); cloud(110, 76, .7);
        hills(224, 54, '#a8d49a', .006, 1); hills(250, 30, '#8ac47a', .012, 3);
        q.fillStyle = '#9a7a5a'; for (let x = 0; x < W; x += 34) { q.fillRect(x, 262, 5, 30); } q.fillRect(0, 268, W, 4); q.fillRect(0, 282, W, 4);
        const PK = ['#ffc0d4', '#ffadc8', '#ffd8e4', '#f6a0bc'];
        for (const [x, r] of [[56, 72], [250, 58], [640, 60], [820, 70]]) { q.fillStyle = '#5a3a2e'; q.fillRect(x - 7, 160, 14, HOR - 158); q.fillRect(x - 30, 176, 30, 6); q.fillRect(x, 168, 28, 6); blob(x, 130, r, PK); }
        /* 현수막 */
        q.fillStyle = '#d8d8d8'; q.fillRect(318, 92, 4, 200); q.fillRect(540, 92, 4, 200); q.fillStyle = '#fff6f8'; q.fillRect(322, 100, 218, 36); q.strokeStyle = '#c84a6a'; q.lineWidth = 3; q.strokeRect(323.5, 101.5, 215, 33); q.fillStyle = '#c84a6a'; F(q, 14, 900); q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText('지력상사 봄 워크숍', 431, 119);
        ground('#a6d886', '#6aa85a'); q.fillStyle = '#e8d6b0'; q.beginPath(); q.moveTo(380, HOR); q.lineTo(472, HOR); q.lineTo(640, H); q.lineTo(210, H); q.closePath(); q.fill(); q.fillStyle = 'rgba(160,120,80,.2)'; for (let y = HOR + 10; y < H; y += 18) q.fillRect(400 - (y - HOR) * .62, y, 60 + (y - HOR) * 1.25, 2);
        for (let i = 0; i < 160; i++) { q.fillStyle = PK[i % 4]; const x = rr() * W, y = HOR + 4 + rr() * (H - HOR - 6); q.beginPath(); q.ellipse(x, y, 3.4, 2, rr() * 3, 0, 7); q.fill(); }
      }
    }
    /* 기록석 책상 앞면 */
    const [tabC, tq] = mk(TW0 + 8, 56); { tq.fillStyle = 'rgba(0,0,0,.2)'; tq.fillRect(6, 48, TW0, 8); tq.fillStyle = '#b98a58'; tq.fillRect(0, 0, TW0 + 4, 9); tq.fillStyle = 'rgba(255,255,255,.35)'; tq.fillRect(0, 0, TW0 + 4, 2);
      tq.fillStyle = M.cloth; tq.fillRect(4, 9, TW0 - 4, 40); tq.fillStyle = '#e8c870'; tq.fillRect(4, 45, TW0 - 4, 3); tq.fillStyle = '#fff'; F(tq, 13, 900); tq.textAlign = 'center'; tq.textBaseline = 'middle'; tq.fillText('기록석', 56, 22); F(tq, 10, 700); tq.fillStyle = 'rgba(255,255,255,.8)'; tq.fillText('지부장 지피티', 56, 37);
      tq.fillStyle = '#fffdf6'; tq.fillRect(16, -3, 26, 7); tq.fillStyle = '#c8c8c8'; tq.beginPath(); tq.arc(96, 2, 6, 0, 7); tq.fill(); tq.fillStyle = '#fff'; tq.beginPath(); tq.arc(96, 2, 4, 0, 7); tq.fill(); }
    /* 불빛 번짐(밤 · 제기) — 미리 구움 */
    const [glC, gq] = mk(64, 64); { const gg = gq.createRadialGradient(32, 32, 0, 32, 32, 32); gg.addColorStop(0, 'rgba(255,220,140,.75)'); gg.addColorStop(1, 'rgba(255,160,60,0)'); gq.fillStyle = gg; gq.fillRect(0, 0, 64, 64); }

    /* ---------- 상태(원래 식) ---------- */
    let hh = 8, vy = 150, n = 0, lock = 0, kick = 0, hold = .8, st = 'play', endT = 0, T = 0, why = null, miss = 0, shk = 0, flip = 0, pfT = 0, whiff = 0, lastWord = '';
    const kicks = [], trail = [], sparks = [], rings = [], pops = [], puffs = [], conf = [], amb = [];
    const WORDS = ['하나', '둘', '셋', '넷', '다섯', '여섯', '일곱', '여덟'];
    const inWin = () => hh <= 13 && vy < 0;
    const jyOf = v => FOOT - 6 - v * HS;
    const tryKick = () => { if (st !== 'play' || c.over) return; if (lock > 0) return; kick = .16;
      if (inWin()) { const pf = hh <= 6, y = jyOf(hh); vy = c.relax || (TST && TST.orig) ? 112 + R() * 34 : 104 + R() * 54; n++; kicks.push({ hh: +hh.toFixed(2), vy: +vy.toFixed(1), t: +T.toFixed(2), pf }); nEl.textContent = n; if (dots[n - 1]) dots[n - 1].classList.add('on', ...(pf ? ['pf'] : []));
        tone(500 + n * 40, .05, 'square', .05); if (pf) tone(1180 + n * 30, .07, 'triangle', .04);
        rings.push({ x: JX, y, t: 0, pf }); for (let i = 0; i < (pf ? 16 : 9); i++) { const a = -Math.PI * (.1 + .8 * Math.random()), sp = 120 + Math.random() * (pf ? 200 : 120); sparks.push({ x: JX, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, t: 0, life: .35 + Math.random() * .25, c: pf ? ['#ffd34a', '#fff', '#ff9a3a'][i % 3] : ['#fff', '#ffe9a8'][i % 2] }); }
        pops.push({ s: '탁!', x: JX + 26, y: y - 8, t: 0, col: '#fff', sz: 18 }); if (pf) { pops.push({ s: '나이스!', x: JX, y: y - 54, t: 0, col: '#ffd34a', sz: 26 }); pfT = .5; }
        const o = CROWD[(n * 3 + (pf ? 1 : 0)) % 4]; lastWord = WORDS[n - 1] || n + ''; pops.push({ s: lastWord + '!', x: o.x, y: BF - BPH - 18, t: 0, col: '#fffdf6', sz: 17 }); for (const p of CROWD) if (!p.j) p.jv = 70 + Math.random() * 50;
        flip = .24; shk = .06; if (n >= need) end('won'); }
      else { lock = .38; miss++; whiff = .22; sfx.tap(); pops.push({ s: '헛발질!', x: JX + 10, y: FOOT - 120, t: 0, col: '#ff7a6a', sz: 18 }); }
    };
    c.on(root, 'pointerdown', e => { e.preventDefault(); tryKick(); });
    c.on(window, 'keydown', e => { if (e.code === 'Space' || e.code === 'ArrowUp') { e.preventDefault(); if (!e.repeat) tryKick(); } });
    const end = (s, msg) => { st = s; endT = 0; c.pause(true);
      if (s === 'won') { sfx.ok(); pops.push({ s: '제기차기 성공!', x: 426, y: 196, t: 0, col: '#7dff9a', big: 1 }); for (let i = 0; i < 80; i++) conf.push({ x: 100 + Math.random() * 652, y: -10 - Math.random() * 140, vx: (Math.random() - .5) * 60, vy: 60 + Math.random() * 90, c: ['#ffd34a', '#ff6a8a', '#6ad0ff', '#7dff9a', '#fff'][i % 5], r: Math.random() * 6 }); c.after(1000, () => c.win()); }
      else { why = msg; tone(180, .25, 'sawtooth', .05); pops.push({ s: '툭…', x: JX + 70, y: FOOT - 64, t: 0, col: '#ff6a55', big: 1 }); for (let k = 0; k < 10; k++) puffs.push({ x: JX + (k - 4.5) * 7, y: FOOT - 2, t: 0, vx: (k - 4.5) * 26, big: 1 }); shk = .32; vy = 46; c.after(1000, () => c.fail(msg)); } };
    window.__toegun.jegi = { st: () => ({ hh: +hh.toFixed(2), vy: +vy.toFixed(1), n, need, lock: +lock.toFixed(2), hold: +hold.toFixed(2), win: inWin(), st, t: +T.toFixed(2), map: M.id, sid: me, jx: JX }) };
    c.cleanup(() => { window.__jegiLast = { st, n, need, map: M.id, staff: me, relax: !!c.relax, why, kicks, miss, t: +T.toFixed(2) }; delete window.__toegun.jegi; });

    /* ---------- 날씨 입자(맵마다) ---------- */
    const AN = { leaf: 18, snow: 64, glint: 26, ember: 30, petal: 40 }[M.amb];
    const spawn = (p, first) => { const r = Math.random;
      if (M.amb === 'snow') Object.assign(p, { x: r() * W, y: first ? r() * H : -6, vy: 30 + r() * 40, r: 1.2 + r() * 2.2, ph: r() * 6 });
      else if (M.amb === 'petal' || M.amb === 'leaf') Object.assign(p, { x: r() * (W + 200) - 100, y: first ? r() * H : -10, vy: 26 + r() * 30, vx: 18 + r() * 26, rot: r() * 6, vr: (r() - .5) * 5, ph: r() * 6 });
      else if (M.amb === 'ember') Object.assign(p, { x: FX + (r() - .5) * 30, y: FY - 10 - (first ? r() * 160 : 0), vy: -(40 + r() * 60), ph: r() * 6, life: 0, max: 1.4 + r() * 1.8 });
      else Object.assign(p, { x: r() * W, y: 240 + r() * 48, ph: r() * 6, sp: 2 + r() * 4 }); };
    for (let i = 0; i < AN; i++) { const p = {}; spawn(p, true); amb.push(p); }
    const FLY = M.amb === 'glint' ? [0, 1].map(i => ({ ph: i * 2.4, cx: 200 + i * 420, cy: 170 + i * 30 })) : [];
    const drawAmb = dt => {
      if (M.amb === 'snow') { g.fillStyle = 'rgba(255,255,255,.88)'; g.beginPath(); for (const p of amb) { p.y += p.vy * dt; p.x += Math.sin(T * 1.6 + p.ph) * 14 * dt; if (p.y > H + 4) spawn(p); g.moveTo(p.x + p.r, p.y); g.arc(p.x, p.y, p.r, 0, 7); } g.fill(); }
      else if (M.amb === 'petal' || M.amb === 'leaf') { const cols = M.amb === 'petal' ? ['#ffc0d4', '#ffadc8', '#fff0f4'] : ['#f2c230', '#ffd84a', '#e8a020']; let i = 0;
        for (const p of amb) { p.y += p.vy * dt; p.x += (p.vx + Math.sin(T * 2 + p.ph) * 20) * dt; p.rot += p.vr * dt; if (p.y > H + 8 || p.x > W + 20) spawn(p); }
        for (let ci = 0; ci < 3; ci++) { g.fillStyle = cols[ci]; g.beginPath(); for (i = ci; i < amb.length; i += 3) { const p = amb[i], rx = M.amb === 'leaf' ? 5.5 : 4; g.moveTo(p.x + rx * Math.cos(p.rot), p.y + rx * Math.sin(p.rot)); g.ellipse(p.x, p.y, rx, (M.amb === 'leaf' ? 3.6 : 2.4) * (.4 + .6 * Math.abs(Math.sin(p.rot))), p.rot, 0, 7); } g.fill(); } }
      else if (M.amb === 'ember') { for (const p of amb) { p.life += dt; p.y += p.vy * dt; p.x += Math.sin(T * 3 + p.ph) * 18 * dt; if (p.life > p.max) spawn(p); const a = Math.max(0, 1 - p.life / p.max); g.fillStyle = `rgba(255,${150 + Math.round(80 * a)},80,${a})`; g.fillRect(p.x, p.y, 2.4, 2.4); } }
      else { for (const p of amb) { const a = Math.max(0, Math.sin(T * p.sp + p.ph)); if (a < .2) continue; g.fillStyle = `rgba(255,248,220,${a * .9})`; g.fillRect(p.x - 3 * a, p.y, 6 * a, 1.5); g.fillRect(p.x - .75, p.y - 2 * a, 1.5, 4 * a); }
        for (const f of FLY) { const x = f.cx + Math.sin(T * .7 + f.ph) * 120, y = f.cy + Math.sin(T * 1.9 + f.ph) * 26, wv = Math.floor(T * 30) % 2; g.fillStyle = '#2a5a6a'; g.fillRect(x - 9, y - 1, 18, 2.4); g.fillStyle = 'rgba(220,240,255,.7)'; g.fillRect(x - 4, y - (wv ? 6 : 3), 3, wv ? 5 : 3); g.fillRect(x + 1, y - (wv ? 6 : 3), 3, wv ? 5 : 3); } }
    };
    /* 모닥불(밤) */
    const fire = () => { g.globalAlpha = .55 + .2 * Math.sin(T * 9) + .1 * Math.sin(T * 23); g.drawImage(glC, FX - 90, FY - 120, 180, 180); g.globalAlpha = 1;
      for (const [cl, s, ph] of [['#e8452a', 1, 0], ['#ff9a2a', .74, 1.7], ['#ffe07a', .46, 3.1]]) { g.fillStyle = cl; g.beginPath(); g.moveTo(FX - 26 * s, FY - 2); for (let k = 0; k <= 4; k++) { const x = FX - 26 * s + k * 13 * s, hgt = (46 + 18 * Math.sin(T * 11 + k * 1.9 + ph) + 8 * Math.sin(T * 27 + k)) * s * (k === 2 ? 1.25 : k % 2 ? 1 : .6); g.quadraticCurveTo(x - 6 * s, FY - hgt * .5, x, FY - hgt); g.quadraticCurveTo(x + 6 * s, FY - hgt * .5, x + 6.5 * s, FY - 6); } g.lineTo(FX + 26 * s, FY - 2); g.closePath(); g.fill(); } };

    /* ---------- 그리기 도구 ---------- */
    let OX = 0, OY = 0;
    const person = (P, fx, foot, o) => { if (!P) return; g.setTransform(1, 0, 0, 1, 0, 0); const ox = Math.round((fx + OX) * 2), oy = Math.round((foot - (o.lift || 0) + OY) * 2);
      g.drawImage(P.l.c, ox + P.l.x, oy + P.l.y); g.drawImage(P.r.c, ox + P.r.x + (o.rDx || 0), oy + P.r.y - (o.rUp || 0)); g.drawImage(P.u.c, ox + P.u.x, oy + P.u.y + (o.bob || 0)); g.setTransform(2, 0, 0, 2, OX * 2, OY * 2); };
    const shadow = (x, y, rx, a) => { g.fillStyle = `rgba(0,0,0,${a})`; g.beginPath(); g.ellipse(x, y, rx, rx * .22, 0, 0, 7); g.fill(); };
    const TC = ['#e8453c', '#ffd34a', '#3a8ae0', '#3fae5a', '#ff8fb1', '#fff', '#a05ae0'];
    /* 제기: 엽전(놋쇠) + 한지 싸개 + 술 7가닥. 오를 땐 술이 아래로 끌리고, 꼭대기에서 퍼졌다가, 내려올 땐 위로 섬 */
    const jegi = (x0, y0, v, a) => { g.save(); g.translate(x0, y0); g.scale(1.6, 1.6); const x = 0, y = 0, f = Math.max(-1, Math.min(1, -v / 110)), spread = 3 + 5 * (1 - Math.abs(f)); g.globalAlpha = a; g.lineCap = 'round'; g.lineWidth = 3;
      for (let i = 0; i < 7; i++) { const sw = Math.sin(T * 18 + i * 1.3) * 2.2, tx = x + (i - 3) * spread + sw, ty = y - 4 - 26 * f + (1 - Math.abs(f)) * (Math.abs(i - 3) * 1.6 - 6); g.strokeStyle = TC[i]; g.beginPath(); g.moveTo(x + (i - 3) * .8, y - 3); g.quadraticCurveTo((x + tx) / 2 + sw, (y - 3 + ty) / 2, tx, ty); g.stroke(); }
      g.fillStyle = '#fffdf6'; g.beginPath(); g.ellipse(x, y - 3, 5.5, 4, 0, 0, 7); g.fill(); g.fillStyle = '#c8402f'; g.fillRect(x - 5, y - 4, 10, 2);
      g.fillStyle = '#8a6420'; g.beginPath(); g.ellipse(x, y + 1.5, 8, 3.8, 0, 0, 7); g.fill(); g.fillStyle = '#d8aa48'; g.beginPath(); g.ellipse(x, y + .8, 7.2, 3, 0, 0, 7); g.fill(); g.fillStyle = '#5a4010'; g.fillRect(x - 1.6, y - .2, 3.2, 2); g.globalAlpha = 1; g.restore(); };
    const bubble = (s, x, y, col) => { F(g, 15, 900); const w = g.measureText(s).width + 24; g.fillStyle = '#fffdf6'; g.strokeStyle = '#1d1b22'; g.lineWidth = 3; g.beginPath(); g.roundRect(x - w / 2, y - 16, w, 32, 10); g.fill(); g.stroke();
      g.beginPath(); g.moveTo(x - 8, y + 15); g.lineTo(x + 2, y + 27); g.lineTo(x + 10, y + 15); g.fill(); g.stroke(); g.fillStyle = '#fffdf6'; g.fillRect(x - 7, y + 12, 16, 4); g.fillStyle = col; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(s, x, y + 1); };

    c.frame(dt => {
      if (st === 'play') {
        T += dt; lock = Math.max(0, lock - dt); hold = Math.max(0, hold - dt);
        if (!hold) { vy -= 250 * dt; hh += vy * dt; if (hh <= 0) { hh = 0; end('fail', `제기가 땅에 떨어졌습니다.\n찬 횟수 ${n} / ${need}`); } }
      } else { endT += dt; T += dt; if (hh > 0 || vy > 0) { vy -= 250 * dt; hh += vy * dt; if (hh <= 0) { hh = 0; vy = vy < -60 ? -vy * .22 : 0; if (st === 'won' && vy) for (let k = 0; k < 4; k++) puffs.push({ x: JX + (k - 1.5) * 8, y: FOOT - 2, t: 0, vx: (k - 1.5) * 18 }); } } }
      kick = Math.max(0, kick - dt); shk = Math.max(0, shk - dt); flip = Math.max(0, flip - dt); pfT = Math.max(0, pfT - dt); whiff = Math.max(0, whiff - dt);
      for (const o of CROWD) { if (o.jv || o.j) { o.jv -= 520 * dt; o.j += o.jv * dt; if (o.j <= 0) { o.j = 0; o.jv = st === 'won' ? 60 + Math.random() * 60 : 0; } } }
      const jy = jyOf(hold > 0 ? 2 + 6 * (1 - hold / .8) : hh);
      trail.push({ x: JX, y: jy }); if (trail.length > 8) trail.shift();
      OX = shk > 0 ? (Math.floor(T * 60) % 2 ? 2 : -2) * (shk > .1 ? 2 : 1) : 0; OY = shk > .1 ? (Math.floor(T * 50) % 2 ? 2 : -1) : 0;
      g.setTransform(2, 0, 0, 2, OX * 2, OY * 2); g.drawImage(bgC, 0, 0, W, H);
      if (M.id === 'night') fire();
      /* 지부장(기록석) */
      const face = st === 'won' || pfT > 0 ? 'shock' : st === 'fail' ? 'smug' : n >= need - 2 ? 'sus' : 'idle', bu = bustOf(FACES[face], face, 84, 56);
      if (bu) g.drawImage(bu.c, BX - 42 - bu.x, BY - 42, bu.w, bu.h); g.drawImage(tabC, TX0, TY, TW0 + 8, 56);
      /* 넘김 숫자판 */
      { const k = flip > 0 ? 1 - flip / .24 : 1, sy = Math.abs(1 - 2 * Math.min(1, k)), num = k < .5 && n > 0 ? n - 1 : n, x = TX0 + TW0 - 40, y = TY + 10; g.fillStyle = '#2a2620'; g.fillRect(x - 2, y - 2, 34, 38);
        g.save(); g.translate(x + 15, y + 17); g.scale(1, Math.max(.06, sy)); g.fillStyle = '#1d1b22'; g.fillRect(-15, -17, 30, 34); g.fillStyle = 'rgba(255,255,255,.08)'; g.fillRect(-15, -17, 30, 17); g.fillStyle = num >= need ? '#7dff9a' : '#ffd34a'; F(g, 22, 900); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(String(num), 0, 1); g.restore(); g.fillStyle = 'rgba(0,0,0,.5)'; g.fillRect(x, y + 16, 30, 1.5); }
      /* 뒷줄 동료 */
      for (const o of CROWD) { shadow(o.x, BF + 2, 26 * Math.max(.6, 1 - o.j / 60), .22); person(PART['c' + o.sid], o.x, BF, { lift: Math.round(o.j) }); }
      /* 나 */
      shadow(MX, FOOT + 2, 36, .26); const sh = Math.max(.35, 1 - (FOOT - jy) / 260); shadow(JX, FOOT + 3, 12 * sh, .28 * sh);
      const kup = kick > 0 ? 44 : hold > 0 ? 16 : whiff > 0 ? 30 : 0, stumble = st === 'fail' && endT < .4 ? (Math.floor(endT * 30) % 2 ? 3 : -3) : 0;
      person(PART[me], MX + stumble / 2, FOOT, { rUp: kup, rDx: kup ? 8 : 0, bob: kick > 0 ? 2 : 0, lift: st === 'won' ? Math.round(Math.abs(Math.sin(endT * 9)) * 8) : 0 });
      /* 차는 칸(무릎 아래) — 제기가 칸 안에서 내려오면 초록으로 빛남 */
      { const top = jyOf(13) - 6, bot = FOOT - 2, on = st === 'play' && !hold && inWin(); g.fillStyle = on ? 'rgba(125,255,154,.2)' : 'rgba(255,255,255,.07)'; g.beginPath(); g.roundRect(JX - 24, top, 48, bot - top, 8); g.fill();
        g.strokeStyle = on ? 'rgba(125,255,154,.9)' : 'rgba(255,255,255,.35)'; g.lineWidth = on ? 2.5 : 1.5; g.setLineDash(on ? [] : [5, 4]); g.stroke(); g.setLineDash([]); }
      /* 헛발질 바람 */
      if (whiff > 0) { const k = 1 - whiff / .22; g.strokeStyle = `rgba(255,255,255,${.7 * (1 - k)})`; g.lineWidth = 3; for (let i = 0; i < 3; i++) { g.beginPath(); g.arc(JX - 6, FOOT - 30, 26 + i * 8 + k * 10, -1.9 + i * .1, -.4); g.stroke(); } }
      /* 차는 발 궤적 */
      if (kick > 0) { const k = 1 - kick / .16; g.strokeStyle = `rgba(255,255,255,${.75 * (1 - k)})`; g.lineWidth = 4; g.beginPath(); g.arc(JX - 14, FOOT - 6, 34, -1.5 - k * .3, -.2); g.stroke(); }
      /* 제기 잔상 · 불꽃 꼬리(5개부터) · 제기 */
      const hot = n >= 5 && st !== 'fail'; if (hot || M.id === 'night') { g.globalAlpha = hot ? .9 : .55; g.drawImage(glC, JX - 32, jy - 40, 64, 64); g.globalAlpha = 1; }
      for (let i = 0; i < trail.length - 1; i++) { const p = trail[i], a = (i + 1) / trail.length; if (Math.abs(p.y - jy) < 2) continue; if (hot) { g.fillStyle = `rgba(255,${120 + i * 14},40,${a * .5})`; g.beginPath(); g.arc(p.x, p.y, 3 + a * 5, 0, 7); g.fill(); } else jegi(p.x, p.y, vy, a * .18); }
      jegi(JX, jy, hold > 0 ? -40 : vy, 1);
      if (hot && Math.random() < .5) sparks.push({ x: JX + (Math.random() - .5) * 10, y: jy + 4, vx: (Math.random() - .5) * 40, vy: 20 + Math.random() * 30, t: 0, life: .4, c: '#ffb04a' });
      /* 충격 고리 · 불꽃 · 먼지 */
      for (let i = rings.length - 1; i >= 0; i--) { const r = rings[i]; r.t += dt; if (r.t > .32) { rings.splice(i, 1); continue; } const k = r.t / .32; g.strokeStyle = r.pf ? `rgba(255,211,74,${1 - k})` : `rgba(255,255,255,${.85 * (1 - k)})`; g.lineWidth = (r.pf ? 5 : 3.5) * (1 - k) + 1; g.beginPath(); g.ellipse(r.x, r.y, 10 + k * (r.pf ? 56 : 38), (10 + k * (r.pf ? 56 : 38)) * .55, 0, 0, 7); g.stroke(); }
      for (let i = sparks.length - 1; i >= 0; i--) { const p = sparks[i]; p.t += dt; if (p.t > p.life) { sparks.splice(i, 1); continue; } p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 300 * dt; g.globalAlpha = 1 - p.t / p.life; g.fillStyle = p.c; g.fillRect(p.x - 1.6, p.y - 1.6, 3.2, 3.2); }
      g.globalAlpha = 1;
      for (let i = puffs.length - 1; i >= 0; i--) { const p = puffs[i]; p.t += dt; const L = p.big ? .7 : .45; if (p.t > L) { puffs.splice(i, 1); continue; } const k = p.t / L; g.fillStyle = M.id === 'snow' ? `rgba(255,255,255,${.75 * (1 - k)})` : M.id === 'night' ? `rgba(120,110,100,${.5 * (1 - k)})` : `rgba(200,170,120,${.55 * (1 - k)})`; g.beginPath(); g.arc(p.x + p.vx * p.t, p.y - 4 - k * (p.big ? 22 : 10), (p.big ? 7 : 5) + k * (p.big ? 14 : 8), 0, 7); g.fill(); }
      /* 글자 */
      for (let i = pops.length - 1; i >= 0; i--) { const p = pops[i]; p.t += dt; const L = p.big ? 9 : .75; if (p.t > L) { pops.splice(i, 1); continue; } const k = Math.min(1, p.t / .14); F(g, p.big ? 34 * (1.3 - .3 * k) : p.sz * (1.25 - .25 * k), 900); g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = p.big ? 7 : 5; g.strokeStyle = '#141210'; g.globalAlpha = p.big ? k : Math.max(0, 1 - p.t / L); const yy = p.y - (p.big ? 0 : p.t * 36); g.strokeText(p.s, p.x, yy); g.fillStyle = p.col; g.fillText(p.s, p.x, yy); g.globalAlpha = 1; }
      drawAmb(dt);
      for (const p of conf) { p.x += p.vx * dt; p.y += p.vy * dt; p.r += dt * 6; g.fillStyle = p.c; g.fillRect(p.x, p.y, 7, 4 + Math.abs(Math.sin(p.r)) * 4); }
      /* 지부장 말풍선 */
      if (st === 'won') bubble('제기왕 나셨네!', BX - 20, 168, '#7a5a10'); else if (st === 'fail') bubble('떨어졌네~ 다시!', BX - 20, 168, '#c8302a'); else if (T < 1.5) bubble(c.relax ? '자, 여섯 개!' : '자, 여덟 개!', BX - 20, 168, '#2d5a8a'); else if (n >= need - 2 && n < need) bubble('오… 제법인데?', BX - 20, 168, '#6a4a8a');
      g.textAlign = 'left';
    });
  } });
