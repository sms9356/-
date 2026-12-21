/* ==== 단체 줄넘기(rope) v9.1 리마스터 — 워크숍 5곳 · 줄 돌리는 동료 둘 + 같이 뛰는 동료 둘(사용자 전신 그림) · 심판석 지부장(BOSS_FACE 상반신) · 앞뒤가 보이는 줄 · 땅 그림자 ==== */
/* 규칙은 그대로: 클릭 · 스페이스 · ↑ 로 점프(공중 약 0.5초) · 줄이 발밑을 지날 때 발이 떠 있으면 1회, 아니면 실패 · 8회(완화 6) · 한 바퀴 1.45초에서 넘을 때마다 0.06초씩 빨라짐(최소 0.9초) · 시작 0.9초 멈춤 · 20초
   바뀐 것(조금 어렵게): 보통에서는 줄 돌리는 박자가 바퀴마다 ±7% 흔들림(외운 박자로는 안 됨, 줄을 보고 뛰어야 함). 완화는 일정한 박자 */
const JMR_MAPS = [
  { id: 'field', name: '연수원 잔디 운동장', bg: '#6fb8ea', rope: '#e8453c', cloth: '#2d5a8a' },
  { id: 'gym', name: '연수원 실내 강당', bg: '#efe4cc', rope: '#2f7ae0', cloth: '#a8423a' },
  { id: 'beach', name: '바닷가 워크숍', bg: '#5fb3e8', rope: '#ff6a3a', cloth: '#1f7a8a' },
  { id: 'roof', name: '본사 옥상 정원', bg: '#8fc7f0', rope: '#e03a8a', cloth: '#3a4a6a' },
  { id: 'autumn', name: '단풍 캠핑장', bg: '#9fd0f0', rope: '#3a8ae0', cloth: '#7a4a2a' }
];
const JMR_NAMES = { '02': '김병살', '03': '싱유', '04': '목츄리', '05': '라무', '06': '메루', '07': '김쿼카', '08': '한아련', '09': '이투', '10': '모나양' };
const JMR_BAG = { map: -1 };
add({ id: 'rope', name: '단체 줄넘기', cmd: '줄이 발밑을 지날 때 뛰어넘어라', hint: '클릭 또는 스페이스로 점프 · 줄에 걸리면 실패 · 줄 돌리는 박자가 조금씩 흔들림', boss: '워크숍 단체 줄넘기! 김사원이 가운데야.', time: 20, need: 11.8, lv: 2, icon: '🪢',
  setup(root, c) {
    const TST = window.__ropeTest || null, W = 852, H = 548, need = c.relax ? 6 : 8, HOR = 300, FOOT = 470, PH = 300;
    let mi = TST && TST.map != null ? Math.max(0, JMR_MAPS.findIndex((m, i) => m.id === TST.map || i === TST.map)) : Math.floor(Math.random() * 5); if (!(TST && TST.map != null) && mi === JMR_BAG.map) mi = (mi + 1 + Math.floor(Math.random() * 4)) % 5; JMR_BAG.map = mi;
    const M = JMR_MAPS[mi], SIDS = Object.keys(JMR_NAMES);
    let sd = TST && TST.seed ? TST.seed : 0; const R = sd ? () => { sd = (sd * 16807) % 2147483647; return (sd - 1) / 2147483646; } : Math.random; if (sd) for (let k = 0; k < 4; k++) R();
    const me = TST && TST.staff && JMR_NAMES[TST.staff] ? TST.staff : SIDS[Math.floor(R() * 9)], rest = SIDS.filter(s => s !== me); for (let i = rest.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [rest[i], rest[j]] = [rest[j], rest[i]]; }
    /* 줄 돌리는 사람(왼 · 오) · 같이 뛰는 사람(왼 · 오) · 나(가운데) */
    const TLX = 112, TRX = 740, MX = 426, CO = [{ sid: rest[2], x: 316 }, { sid: rest[3], x: 536 }], TL = rest[0], TR = rest[1];
    const PART = {}; for (const s of [me, TL, TR, CO[0].sid, CO[1].sid]) staffParts(s, PH, p => { PART[s] = p; });
    const hand = (s, side) => { const F = STAFF_FULL[s], k = PH / F.h / 2; return { dx: side > 0 ? (F.w - F.cx) * k * .74 : -F.cx * k * .74, dy: (F.h - F.split[0] + 4) * k }; };
    const HL = hand(TL, 1), HR = hand(TR, -1);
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
    /* 표정 4장 상반신은 시작 전에 미리 만들어 둠(게임 중 표정이 바뀔 때 끊김 방지) */
    for (const f in FACES) { const go = () => bustOf(FACES[f], f, 92, 60); if (FACES[f].complete && FACES[f].naturalWidth) go(); else FACES[f].addEventListener('load', go, { once: true }); }
    let ds = 11 + mi * 53; const rr = () => { ds = (ds * 16807) % 2147483647; return (ds - 1) / 2147483646; };
    if (!document.getElementById('jmr-css')) document.head.append(h('style', { id: 'jmr-css' }, `
.jmr{position:absolute;inset:0;overflow:hidden;background:#6fb8ea;font-family:'Galmuri11','Galmuri Display',sans-serif;user-select:none;-webkit-user-select:none;touch-action:none;color:#fff;cursor:pointer}
.jmr-cv{position:absolute;left:0;top:0;width:100%;height:100%;display:block}
.jmr-tag{position:absolute;left:12px;top:10px;padding:5px 10px;border-radius:8px;background:rgba(16,14,12,.74);box-shadow:0 0 0 2px rgba(255,255,255,.14) inset;font-size:12px;line-height:1.3;pointer-events:none}
.jmr-tag b{display:block;font-size:15px;color:#ffd36b}
.jmr-cnt{position:absolute;left:50%;top:10px;transform:translateX(-50%);padding:5px 16px 8px;border-radius:12px;background:rgba(16,14,12,.74);box-shadow:0 0 0 2px rgba(255,255,255,.14) inset;text-align:center;pointer-events:none;font-size:13px;white-space:nowrap}
.jmr-cnt b{font-size:24px;color:#ffd36b}
.jmr-dots{display:flex;gap:6px;justify-content:center;margin-top:5px}
.jmr-dots i{width:13px;height:13px;border-radius:50%;background:rgba(255,255,255,.16);box-shadow:0 0 0 2px rgba(255,255,255,.32) inset}
.jmr-dots i.on{background:#7dff9a;box-shadow:0 0 0 2px #2c8a4a inset,0 0 8px rgba(125,255,154,.8)}
`));
    root.classList.add('jmr'); root.style.background = M.bg;
    const cv = h('canvas', { class: 'jmr-cv', width: W * 2, height: H * 2 }), g = cv.getContext('2d');
    const nEl = h('b', null, '0'), dots = []; for (let i = 0; i < need; i++) dots.push(h('i'));
    root.append(cv, h('div', { class: 'jmr-tag' }, h('b', null, M.name), `제7회 한마음 워크숍 · 나: ${JMR_NAMES[me]}`), h('div', { class: 'jmr-cnt' }, '넘은 횟수 ', nEl, ` / ${need}`, h('div', { class: 'jmr-dots' }, ...dots)));
    const mk = (w, hh) => { const k = document.createElement('canvas'); k.width = w * 2; k.height = hh * 2; const q = k.getContext('2d'); q.scale(2, 2); return [k, q]; };
    const F = (q, px, wt) => { q.font = `${wt || 700} ${px}px 'Galmuri11',sans-serif`; };
    const BX = 640, BY = 198, TX0 = 562, TW0 = 156, TY = 262;

    /* ---------- 배경(맵마다 한 번) ---------- */
    const [bgC, q] = mk(W, H); {
      const sky = (a, b) => { const sg = q.createLinearGradient(0, 0, 0, HOR); sg.addColorStop(0, a); sg.addColorStop(1, b); q.fillStyle = sg; q.fillRect(0, 0, W, HOR + 2); };
      const ground = (a, b) => { const gg = q.createLinearGradient(0, HOR, 0, H); gg.addColorStop(0, a); gg.addColorStop(1, b); q.fillStyle = gg; q.fillRect(0, HOR, W, H - HOR); };
      const cloud = (x, y, s) => { q.fillStyle = 'rgba(255,255,255,.92)'; for (const [dx, dy, r] of [[0, 0, 22], [24, -10, 26], [50, 0, 20], [24, 6, 22]]) { q.beginPath(); q.arc(x + dx * s, y + dy * s, r * s, 0, 7); q.fill(); } };
      const hills = (y0, amp, col, f, ph) => { q.fillStyle = col; q.beginPath(); q.moveTo(0, HOR + 2); for (let x = 0; x <= W; x += 6) q.lineTo(x, y0 - Math.max(0, Math.sin(x * f + ph)) * amp - Math.sin(x * f * 2.3 + ph) * amp * .18); q.lineTo(W, HOR + 2); q.closePath(); q.fill(); };
      const tree = (x, y, r, col, tr) => { q.fillStyle = tr || '#6a4a2e'; q.fillRect(x - 4, y, 8, HOR - y + 2); q.fillStyle = col; for (const [dx, dy, k] of [[0, -r * .6, 1], [-r * .55, -r * .2, .75], [r * .55, -r * .2, .75]]) { q.beginPath(); q.arc(x + dx, y + dy, r * k, 0, 7); q.fill(); } q.fillStyle = 'rgba(255,255,255,.12)'; q.beginPath(); q.arc(x - r * .3, y - r * .9, r * .35, 0, 7); q.fill(); };
      if (M.id === 'field') {
        sky('#6fb8ea', '#d4ecf8'); cloud(110, 70, 1); cloud(470, 46, .8); cloud(760, 92, .7);
        hills(258, 44, '#94c482', .008, 1); hills(280, 26, '#74ad64', .013, 3);
        q.fillStyle = '#f2efe6'; q.fillRect(30, 176, 236, 126); q.fillStyle = '#b8574a'; q.beginPath(); q.moveTo(20, 180); q.lineTo(148, 140); q.lineTo(276, 180); q.closePath(); q.fill();
        for (let r = 0; r < 3; r++) for (let k = 0; k < 7; k++) { q.fillStyle = '#7fb0d0'; q.fillRect(44 + k * 31, 214 + r * 26, 20, 16); q.fillStyle = 'rgba(255,255,255,.45)'; q.fillRect(44 + k * 31, 214 + r * 26, 20, 3); }
        q.fillStyle = '#2d5a8a'; q.fillRect(94, 186, 108, 20); q.fillStyle = '#fff'; F(q, 12, 900); q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText('지력 연수원', 148, 196.5);
        tree(300, 252, 26, '#4f9a45'); tree(340, 262, 20, '#5fae52'); tree(800, 250, 28, '#4f9a45');
        ground('#7cc767', '#4f9a45'); for (let i = 0, y = HOR; y < H; i++, y += 22 + i * 2) { q.fillStyle = i % 2 ? 'rgba(255,255,255,.07)' : 'rgba(0,0,0,.035)'; q.fillRect(0, y, W, 22 + i * 2); }
        q.fillStyle = 'rgba(255,255,255,.7)'; q.fillRect(0, 516, W, 3); q.strokeStyle = 'rgba(40,90,30,.45)'; q.lineWidth = 1.2; for (let i = 0; i < 90; i++) { const x = rr() * W, y = HOR + 8 + rr() * (H - HOR - 10); q.beginPath(); q.moveTo(x, y); q.lineTo(x - 2, y - 5); q.moveTo(x, y); q.lineTo(x + 2, y - 5); q.stroke(); }
      } else if (M.id === 'gym') {
        q.fillStyle = '#efe4cc'; q.fillRect(0, 0, W, HOR); q.fillStyle = 'rgba(0,0,0,.04)'; for (let x = 0; x < W; x += 28) q.fillRect(x, 0, 1, 206);
        for (let x = 24; x < W; x += 150) { q.fillStyle = '#8a7a60'; q.fillRect(x - 4, 26, 118, 78); const wg = q.createLinearGradient(0, 30, 0, 100); wg.addColorStop(0, '#bfe2f6'); wg.addColorStop(1, '#e8f4fb'); q.fillStyle = wg; q.fillRect(x, 30, 110, 70); q.fillStyle = '#8a7a60'; q.fillRect(x + 53, 30, 4, 70); q.fillRect(x, 63, 110, 3);
          q.fillStyle = 'rgba(255,255,240,.07)'; q.beginPath(); q.moveTo(x, 104); q.lineTo(x + 110, 104); q.lineTo(x + 170, HOR + 120); q.lineTo(x + 40, HOR + 120); q.closePath(); q.fill(); }
        q.fillStyle = '#b98a58'; q.fillRect(0, 206, W, 94); q.fillStyle = 'rgba(0,0,0,.14)'; for (let x = 0; x < W; x += 42) q.fillRect(x, 206, 2, 94); q.fillStyle = '#8a6440'; q.fillRect(0, 202, W, 6);
        q.fillStyle = '#fff'; q.fillRect(110, 118, 84, 54); q.strokeStyle = '#c8402f'; q.lineWidth = 3; q.strokeRect(111.5, 119.5, 81, 51); q.strokeRect(136.5, 140.5, 32, 22); q.fillStyle = '#5a5a5a'; q.fillRect(149, 172, 6, 10);
        q.strokeStyle = '#ff7a2a'; q.lineWidth = 3; q.beginPath(); q.ellipse(152, 184, 18, 4, 0, 0, 7); q.stroke(); q.strokeStyle = 'rgba(255,255,255,.85)'; q.lineWidth = 1; for (let k = -3; k <= 3; k++) { q.beginPath(); q.moveTo(152 + k * 5, 186); q.lineTo(152 + k * 3.5, 206); q.stroke(); }
        q.fillStyle = '#2d5a8a'; q.fillRect(252, 126, 272, 34); q.fillStyle = '#fff'; F(q, 14, 900); q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText('제7회 지력상사 한마음 워크숍', 388, 143.5); q.fillStyle = '#e8c870'; q.fillRect(252, 126, 272, 3); q.fillRect(252, 157, 272, 3);
        ground('#e0b070', '#b07a44'); for (let y = HOR; y < H; y += 16) { q.fillStyle = 'rgba(90,50,20,.18)'; q.fillRect(0, y, W, 1); for (let x = ((y / 16) % 2) * 60; x < W; x += 120) q.fillRect(x, y, 1, 16); }
        const gl = q.createLinearGradient(0, HOR, 0, HOR + 90); gl.addColorStop(0, 'rgba(255,255,255,.22)'); gl.addColorStop(1, 'rgba(255,255,255,0)'); q.fillStyle = gl; q.fillRect(0, HOR, W, 90);
        q.strokeStyle = 'rgba(255,255,255,.75)'; q.lineWidth = 3; q.beginPath(); q.moveTo(0, 340); q.lineTo(W, 340); q.stroke(); q.beginPath(); q.ellipse(426, 530, 170, 34, 0, Math.PI, 0); q.stroke(); q.strokeStyle = 'rgba(200,64,47,.55)'; q.beginPath(); q.moveTo(426, 340); q.lineTo(426, 496); q.stroke();
      } else if (M.id === 'beach') {
        sky('#5fb3e8', '#ffe9c4'); q.fillStyle = 'rgba(255,242,176,.35)'; q.beginPath(); q.arc(760, 76, 58, 0, 7); q.fill(); q.fillStyle = '#fff2b0'; q.beginPath(); q.arc(760, 76, 32, 0, 7); q.fill(); cloud(160, 60, .8); cloud(420, 88, .6);
        const sg = q.createLinearGradient(0, HOR - 74, 0, HOR); sg.addColorStop(0, '#2a7fb8'); sg.addColorStop(1, '#6cc6df'); q.fillStyle = sg; q.fillRect(0, HOR - 74, W, 76); q.fillStyle = '#1f6fa4'; q.fillRect(0, HOR - 75, W, 3);
        q.fillStyle = '#5a8a7a'; q.beginPath(); q.ellipse(300, HOR - 74, 60, 12, 0, Math.PI, 0); q.fill(); q.beginPath(); q.ellipse(380, HOR - 74, 34, 7, 0, Math.PI, 0); q.fill();
        q.fillStyle = 'rgba(255,255,255,.55)'; for (let i = 0; i < 60; i++) q.fillRect(Math.floor(rr() * W), HOR - 66 + Math.floor(rr() * 60), 8 + Math.floor(rr() * 18), 2);
        ground('#f4dda6', '#dcb877'); q.fillStyle = 'rgba(255,255,255,.85)'; q.beginPath(); q.moveTo(0, HOR); for (let x = 0; x <= W; x += 12) q.lineTo(x, HOR + 6 + Math.sin(x * .05) * 3); q.lineTo(W, HOR); q.closePath(); q.fill();
        q.fillStyle = 'rgba(150,110,60,.16)'; for (let i = 0; i < 26; i++) { const x = rr() * W, y = HOR + 30 + rr() * 210; q.beginPath(); q.ellipse(x, y, 4, 2.4, 0, 0, 7); q.fill(); q.beginPath(); q.ellipse(x + 9, y + 6, 4, 2.4, 0, 0, 7); q.fill(); }
        q.fillStyle = '#e8e2d6'; q.fillRect(66, 214, 4, 120); for (let k = 0; k < 6; k++) { q.fillStyle = k % 2 ? '#fff' : '#e8453c'; q.beginPath(); q.moveTo(68, 196); q.arc(68, 228, 64, Math.PI + k * Math.PI / 6, Math.PI + (k + 1) * Math.PI / 6); q.closePath(); q.fill(); }
        q.fillStyle = '#3a8ae0'; q.fillRect(96, 300, 44, 28); q.fillStyle = '#fff'; q.fillRect(96, 300, 44, 7); q.fillStyle = '#ffd34a'; q.beginPath(); q.arc(200, 318, 12, 0, 7); q.fill(); q.fillStyle = '#e8453c'; q.beginPath(); q.arc(200, 318, 12, -1.2, .4); q.lineTo(200, 318); q.fill();
      } else if (M.id === 'roof') {
        sky('#8fc7f0', '#eef6fb'); cloud(560, 50, .7); cloud(200, 80, .6);
        for (let x = -10; x < W;) { const w = 46 + Math.floor(rr() * 60), top = 112 + Math.floor(rr() * 120); q.fillStyle = ['#a7b6c8', '#93a4b8', '#b6c2d0'][Math.floor(rr() * 3)]; q.fillRect(x, top, w, HOR - top); q.fillStyle = 'rgba(255,255,255,.5)'; for (let yy = top + 8; yy < 246; yy += 13) for (let xx = x + 6; xx < x + w - 8; xx += 11) if (rr() < .6) q.fillRect(xx, yy, 6, 7); x += w + 4; }
        q.fillStyle = 'rgba(200,230,255,.4)'; q.fillRect(0, 250, W, 50); q.fillStyle = '#8c9298'; q.fillRect(0, 246, W, 5); for (let x = 0; x < W; x += 70) q.fillRect(x, 246, 4, 54); q.fillStyle = 'rgba(255,255,255,.35)'; for (let x = 10; x < W; x += 70) q.fillRect(x, 254, 3, 40);
        ground('#c0915f', '#8f6440'); for (let y = HOR; y < H; y += 14) { q.fillStyle = 'rgba(60,30,10,.22)'; q.fillRect(0, y, W, 1.5); for (let x = ((y / 14) % 3) * 50; x < W; x += 150) q.fillRect(x, y, 1.5, 14); }
        q.fillStyle = '#7a5a3a'; q.fillRect(6, 262, 120, 42); q.fillStyle = 'rgba(0,0,0,.2)'; q.fillRect(6, 296, 120, 8); for (let k = 0; k < 5; k++) { q.fillStyle = ['#4f9a45', '#5fae52', '#3f8a3a'][k % 3]; q.beginPath(); q.arc(20 + k * 24, 258 - (k % 2) * 6, 16, 0, 7); q.fill(); }
        q.fillStyle = '#e8453c'; for (let k = 0; k < 4; k++) { q.beginPath(); q.arc(30 + k * 28, 252, 3.5, 0, 7); q.fill(); }
      } else {
        sky('#9fd0f0', '#f6e6c8'); cloud(240, 56, .7); hills(214, 70, '#cf9a6a', .006, 2); hills(246, 52, '#b06a40', .011, 5);
        const TC = ['#e2672f', '#f2a33a', '#c9452f', '#e8c04a', '#d8572a'];
        for (let x = 10; x < W + 30; x += 44) { if (x > 540 && x < 740) continue; tree(x + rr() * 10, 262 + rr() * 14, 22 + rr() * 12, TC[Math.floor(rr() * 5)], '#5a3a22'); }
        q.fillStyle = '#e8c04a'; q.beginPath(); q.moveTo(36, HOR + 4); q.lineTo(104, 222); q.lineTo(172, HOR + 4); q.closePath(); q.fill(); q.fillStyle = '#c89a2a'; q.beginPath(); q.moveTo(104, 222); q.lineTo(172, HOR + 4); q.lineTo(138, HOR + 4); q.closePath(); q.fill(); q.fillStyle = '#5a3a22'; q.beginPath(); q.moveTo(90, HOR + 4); q.lineTo(104, 256); q.lineTo(118, HOR + 4); q.closePath(); q.fill();
        ground('#bba86a', '#8e7a48'); q.fillStyle = 'rgba(80,120,50,.25)'; for (let i = 0; i < 14; i++) { q.beginPath(); q.ellipse(rr() * W, HOR + 20 + rr() * 220, 30 + rr() * 40, 6 + rr() * 6, 0, 0, 7); q.fill(); }
        for (let i = 0; i < 120; i++) { q.fillStyle = TC[Math.floor(rr() * 5)]; const x = rr() * W, y = HOR + 6 + rr() * (H - HOR - 8); q.beginPath(); q.ellipse(x, y, 3.5, 2, rr() * 3, 0, 7); q.fill(); }
      }
      /* 심판석(지부장 뒤 천막 · 실내는 판) */
      if (M.id === 'gym') { q.fillStyle = '#3a5a8a'; q.fillRect(570, 120, 140, 26); q.fillStyle = '#fff'; F(q, 13, 900); q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText('심판석', 640, 133.5); }
      else { q.fillStyle = '#d8d8d8'; q.fillRect(570, 128, 5, HOR - 126); q.fillRect(705, 128, 5, HOR - 126); q.fillStyle = 'rgba(0,0,0,.12)'; q.fillRect(575, 128, 2, HOR - 126);
        for (let k = 0; k < 8; k++) { q.fillStyle = k % 2 ? '#fff' : M.cloth; q.beginPath(); q.moveTo(556 + k * 21, 128); q.lineTo(577 + k * 21, 128); q.lineTo(590 + (k + 1) * 12.5, 100); q.lineTo(590 + k * 12.5, 100); q.closePath(); q.fill(); }
        q.strokeStyle = 'rgba(0,0,0,.25)'; q.lineWidth = 1.5; q.beginPath(); q.moveTo(556, 128); q.lineTo(590, 100); q.lineTo(690, 100); q.lineTo(724, 128); q.stroke();
        q.fillStyle = M.cloth; q.fillRect(556, 126, 168, 22); for (let k = 0; k < 8; k++) { q.beginPath(); q.moveTo(556 + k * 21, 148); q.lineTo(577 + k * 21, 148); q.lineTo(566.5 + k * 21, 155); q.closePath(); q.fill(); }
        q.fillStyle = '#fff'; F(q, 12, 900); q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText('심판석', 640, 137.5); }
    }
    /* 심판석 책상 앞면(지부장 앞에 그림) */
    const [tabC, tq] = mk(TW0 + 8, 52); { tq.fillStyle = 'rgba(0,0,0,.18)'; tq.fillRect(6, 44, TW0, 8); tq.fillStyle = '#e9e4d8'; tq.fillRect(0, 0, TW0 + 4, 8); tq.fillStyle = 'rgba(255,255,255,.6)'; tq.fillRect(0, 0, TW0 + 4, 2);
      tq.fillStyle = M.cloth; tq.fillRect(4, 8, TW0 - 4, 38); tq.fillStyle = '#e8c870'; tq.fillRect(4, 42, TW0 - 4, 3); tq.fillStyle = '#fff'; F(tq, 12, 900); tq.textAlign = 'center'; tq.textBaseline = 'middle'; tq.fillText('지부장 지피티', TW0 / 2 + 2, 26);
      tq.fillStyle = '#fffdf6'; tq.fillRect(22, -2, 26, 6); tq.fillStyle = '#c8c8c8'; tq.beginPath(); tq.arc(124, 2, 6, 0, 7); tq.fill(); tq.fillStyle = '#fff'; tq.beginPath(); tq.arc(124, 2, 4, 0, 7); tq.fill(); }

    /* ---------- 상태(원래 식) ---------- */
    let th = Math.PI / 2 + .05, n = 0, jy = 0, vy = 0, air = false, hold = .9, mult = 1, st = 'play', endT = 0, T = 0, land = 0, why = null; const mults = [];
    const co = CO.map(o => ({ ...o, jy: 0, vy: 0, air: false, off: (Math.random() - .5) * .06 })), puffs = [], pops = [], conf = [];
    const m2 = a => ((a - Math.PI / 2) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2);
    const perNow = () => Math.max(.9, 1.45 - n * .06) * mult, tb = () => hold + (Math.PI * 2 - m2(th)) / (Math.PI * 2 / perNow());
    const jump = () => { if (st !== 'play' || c.over) return; if (!air) { air = true; vy = 108; tone(520, .05, 'square', .04); } };
    c.on(root, 'pointerdown', e => { e.preventDefault(); jump(); });
    c.on(window, 'keydown', e => { if (e.code === 'Space' || e.code === 'ArrowUp') { e.preventDefault(); if (!e.repeat) jump(); } });
    const end = (s, msg) => { st = s; endT = 0; c.pause(true);
      if (s === 'won') { sfx.ok(); pops.push({ s: '단체 줄넘기 성공!', x: MX - 40, y: 196, t: 0, col: '#7dff9a', big: 1 }); for (let i = 0; i < 70; i++) conf.push({ x: 120 + Math.random() * 612, y: -10 - Math.random() * 120, vx: (Math.random() - .5) * 60, vy: 60 + Math.random() * 90, c: ['#ffd34a', '#ff6a8a', '#6ad0ff', '#7dff9a', '#fff'][i % 5], r: Math.random() * 6 }); c.after(1000, () => c.win()); }
      else { why = msg; tone(180, .25, 'sawtooth', .05); pops.push({ s: '걸렸다!', x: MX, y: 236, t: 0, col: '#ff6a55', big: 1 }); for (let k = 0; k < 6; k++) puffs.push({ x: MX + (k - 2.5) * 12, y: FOOT, t: 0, vx: (k - 2.5) * 18 }); c.after(1000, () => c.fail(msg)); } };
    window.__toegun.rope = { st: () => ({ n, need, tb: +tb().toFixed(3), air, jy: +jy.toFixed(2), st, per: +perNow().toFixed(3), mult: +mult.toFixed(3), hold: +hold.toFixed(2), map: M.id, sid: me }) };
    c.cleanup(() => { window.__ropeLast = { st, n, need, map: M.id, staff: me, relax: !!c.relax, mults, why }; delete window.__toegun.rope; });

    /* ---------- 그리기 도구 ---------- */
    const person = (s, fx, lift, legUp, bob, sx) => { const P = PART[s]; if (!P) return; g.setTransform(1, 0, 0, 1, 0, 0); const ox = Math.round(fx * 2) + (sx || 0), oy = Math.round((FOOT - lift) * 2);
      g.drawImage(P.l.c, ox + P.l.x, oy + P.l.y - legUp); g.drawImage(P.r.c, ox + P.r.x, oy + P.r.y - legUp); g.drawImage(P.u.c, ox + P.u.x, oy + P.u.y + bob); g.setTransform(2, 0, 0, 2, 0, 0); };
    const shadow = (x, lift) => { const k = Math.max(.45, 1 - lift / 90); g.fillStyle = `rgba(0,0,0,${.24 * k})`; g.beginPath(); g.ellipse(x, FOOT + 2, 34 * k, 7 * k, 0, 0, 7); g.fill(); };
    const ends = a => { const lx = TLX + HL.dx + Math.cos(a) * 4, ly = FOOT - HL.dy + Math.sin(a) * 4, rx = TRX + HR.dx + Math.cos(a) * 4, ry = FOOT - HR.dy + Math.sin(a) * 4; return [lx, ly, rx, ry]; };
    /* 줄: 양손 사이를 도는 고리. sin>0 아래(땅까지), sin<0 위(머리 위로 크게). cos>0 앞(사람 앞), cos<0 뒤 */
    const ropePath = (a, snag) => { const [lx, ly, rx, ry] = ends(a), s = Math.sin(a), mid = (ly + ry) / 2, amp = snag ? FOOT - 10 - mid : s > 0 ? (FOOT + 1 - mid) * s : 250 * s;
      g.beginPath(); for (let i = 0; i <= 40; i++) { const u = i / 20 - 1, x = lx + (rx - lx) * (i / 40), y = ly + (ry - ly) * (i / 40) + amp * (1 - u * u); if (i) g.lineTo(x, y); else g.moveTo(x, y); } };
    const drawRope = (front, a, alpha, wd) => { if (st === 'play' && (Math.cos(a) > 0) !== front) return; const snag = st === 'fail';
      if (st !== 'play' && !front) return; ropePath(st === 'play' ? a : Math.PI / 2, snag); g.globalAlpha = alpha; g.lineCap = 'round'; g.lineJoin = 'round';
      g.strokeStyle = front ? 'rgba(0,0,0,.35)' : 'rgba(0,0,0,.2)'; g.lineWidth = wd + 2; g.stroke(); g.strokeStyle = front ? M.rope : shade(M.rope); g.lineWidth = wd; g.stroke(); if (front) { g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 1; g.stroke(); } g.globalAlpha = 1; };
    const shade = hex => { const v = parseInt(hex.slice(1), 16); return `rgb(${(v >> 16) * .62 | 0},${((v >> 8) & 255) * .62 | 0},${(v & 255) * .62 | 0})`; };
    const handles = a => { const [lx, ly, rx, ry] = ends(a); for (const [x, y] of [[lx, ly], [rx, ry]]) { g.fillStyle = '#7a4a2a'; g.beginPath(); g.roundRect(x - 3.5, y - 9, 7, 18, 3); g.fill(); g.fillStyle = '#e8c870'; g.fillRect(x - 3.5, y - 9, 7, 3); } };
    const bubble = (s, x, y, col) => { F(g, 15, 900); const w = g.measureText(s).width + 24; g.fillStyle = '#fffdf6'; g.strokeStyle = '#1d1b22'; g.lineWidth = 3; g.beginPath(); g.roundRect(x - w / 2, y - 16, w, 32, 10); g.fill(); g.stroke();
      g.beginPath(); g.moveTo(x - 8, y + 15); g.lineTo(x + 2, y + 27); g.lineTo(x + 10, y + 15); g.fill(); g.stroke(); g.fillStyle = '#fffdf6'; g.fillRect(x - 7, y + 12, 16, 4); g.fillStyle = col; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(s, x, y + 1); };

    c.frame(dt => {
      if (st === 'play') {
        T += dt; hold = Math.max(0, hold - dt); const per = perNow(), prev = th; if (!hold) th += Math.PI * 2 / per * dt;
        if (air) { vy -= 430 * dt; jy += vy * dt; if (jy <= 0) { jy = 0; air = false; land = .12; puffs.push({ x: MX - 16, y: FOOT, t: 0, vx: -20 }, { x: MX + 16, y: FOOT, t: 0, vx: 20 }); } }
        const tbn = tb(); for (const o of co) if (!o.air && tbn <= .25 + o.off && tbn > .08) { o.air = true; o.vy = 108; }
        if (m2(th) < m2(prev)) {
          for (const o of co) o.off = (Math.random() - .5) * .06;
          for (let k = 0; k < 4; k++) puffs.push({ x: 200 + k * 150 + Math.random() * 30, y: FOOT + 2, t: 0, vx: (Math.random() - .5) * 30 });
          if (jy >= 3.5) { n++; nEl.textContent = n; if (dots[n - 1]) dots[n - 1].classList.add('on'); tone(660 + n * 30, .05, 'square', .04); pops.push({ s: '+1', x: MX, y: FOOT - PH / 2 - jy * 4 - 46, t: 0, col: '#ffd34a' });
            if (n >= need) end('won'); else { mult = c.relax ? 1 : 1 + (R() * 2 - 1) * .07; mults.push(+mult.toFixed(3)); } }
          else end('fail', `줄에 발이 걸렸습니다.\n넘은 횟수 ${n} / ${need}`);
        }
      } else endT += dt;
      land = Math.max(0, land - dt); for (const o of co) if (o.air) { o.vy -= 430 * dt; o.jy += o.vy * dt; if (o.jy <= 0) { o.jy = 0; o.air = false; } }
      if (st === 'fail' && air) { vy -= 430 * dt; jy = Math.max(0, jy + vy * dt); if (!jy) air = false; }
      g.setTransform(2, 0, 0, 2, 0, 0); g.drawImage(bgC, 0, 0, W, H);
      /* 지부장(심판석) */
      const face = st === 'won' ? 'shock' : st === 'fail' ? 'smug' : n >= need - 2 ? 'sus' : 'idle', bu = bustOf(FACES[face], face, 92, 60);
      if (bu) g.drawImage(bu.c, BX - 46 - bu.x, BY - 46, bu.w, bu.h); g.drawImage(tabC, TX0, TY, TW0 + 8, 52);
      /* 땅에 비친 줄 그림자(줄이 낮을수록 진함) */
      if (st === 'play') { const s = Math.sin(th); if (s > .15) { const [lx, ly, rx, ry] = ends(th); g.strokeStyle = `rgba(0,0,0,${.22 * s})`; g.lineWidth = 3; g.beginPath(); for (let i = 0; i <= 30; i++) { const u = i / 15 - 1, x = lx + (rx - lx) * (i / 30), y = FOOT + 4 + Math.cos(th) * 12 * (1 - u * u); if (i) g.lineTo(x, y); else g.moveTo(x, y); } g.stroke(); } }
      const w = Math.PI * 2 / perNow(); drawRope(false, th - w * .036, .22, 3); drawRope(false, th - w * .018, .4, 3); drawRope(false, th, 1, 3);
      /* 사람들(그림자 → 몸) */
      const bobT = Math.sin(th) > 0 ? 2 : 0, cheer = st === 'won' ? (Math.floor(endT * 8) % 2 ? 8 : 0) : 0;
      shadow(TLX, 0); shadow(TRX, 0); for (const o of co) shadow(o.x, o.jy * 4); shadow(MX, jy * 4);
      person(TL, TLX, 0, 0, st === 'play' ? bobT : 0); person(TR, TRX, 0, 0, st === 'play' ? 2 - bobT : 0);
      for (const o of co) person(o.sid, o.x, o.jy * 4 + cheer / 2, o.air ? 4 : 0, 0);
      const shake = st === 'fail' && endT < .4 ? (Math.floor(endT * 30) % 2 ? 3 : -3) : 0;
      person(me, MX, jy * 4 + cheer / 2, air ? 4 : land > 0 ? -2 : 0, land > 0 ? 2 : 0, shake);
      handles(th);
      drawRope(true, th - w * .036, .22, 4.5); drawRope(true, th - w * .018, .4, 4.5); drawRope(true, th, 1, 4.5);
      /* 나 표시 */
      { const y = Math.round(FOOT - PH / 2 - jy * 4 - cheer / 2 - 16); g.fillStyle = '#ffd34a'; g.strokeStyle = '#1d1b22'; g.lineWidth = 2; g.beginPath(); g.roundRect(MX - 14, y - 11, 28, 18, 6); g.fill(); g.stroke(); g.beginPath(); g.moveTo(MX - 5, y + 7); g.lineTo(MX, y + 13); g.lineTo(MX + 5, y + 7); g.fill(); g.stroke(); g.fillStyle = '#ffd34a'; g.fillRect(MX - 4, y + 5, 8, 3); g.fillStyle = '#1d1b22'; F(g, 11, 900); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('나', MX, y - 1.5); }
      /* 먼지 · 숫자 · 색종이 */
      for (let i = puffs.length - 1; i >= 0; i--) { const p = puffs[i]; p.t += dt; if (p.t > .45) { puffs.splice(i, 1); continue; } const k = p.t / .45; g.fillStyle = `rgba(255,255,255,${.5 * (1 - k)})`; g.beginPath(); g.arc(p.x + p.vx * p.t, p.y - 4 - k * 10, 5 + k * 8, 0, 7); g.fill(); }
      for (let i = pops.length - 1; i >= 0; i--) { const p = pops[i]; p.t += dt; if (p.t > (p.big ? 9 : .7)) { pops.splice(i, 1); continue; } const k = Math.min(1, p.t / .16); F(g, p.big ? 34 * (1.3 - .3 * k) : 22, 900); g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = p.big ? 7 : 5; g.strokeStyle = '#141210'; g.globalAlpha = p.big ? k : Math.max(0, 1 - p.t / .7); const yy = p.y - (p.big ? 0 : p.t * 40); g.strokeText(p.s, p.x, yy); g.fillStyle = p.col; g.fillText(p.s, p.x, yy); g.globalAlpha = 1; }
      for (const p of conf) { p.x += p.vx * dt; p.y += p.vy * dt; p.r += dt * 6; g.fillStyle = p.c; g.fillRect(p.x, p.y, 7, 4 + Math.abs(Math.sin(p.r)) * 4); }
      /* 지부장 말풍선 */
      if (st === 'won') bubble('벌써 다 넘었어?!', BX - 30, 80, '#7a5a10'); else if (st === 'fail') bubble('줄 걸렸네~', BX - 20, 80, '#c8302a'); else if (T < 1.3) bubble('하나, 둘, 셋!', BX - 20, 80, '#2d5a8a');
      g.textAlign = 'left';
    });
  } });
