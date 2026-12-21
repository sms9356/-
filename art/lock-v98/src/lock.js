/* ==== 캐비닛 자물쇠(lock) v9.8 리마스터 — 캐비닛 5곳 · 다이얼 자물쇠(돌아가는 숫자 바퀴) · 떼어지는 메모지 · 망보는 동료(사용자 전신 그림) · 칸막이 너머 지부장(BOSS_FACE 상반신) ==== */
/* 규칙은 그대로: 번호 4자리(완화 3자리) · 메모는 잠깐만 보이고 '?'로 바뀜 · ▲▼로 맞추고 '열기'(숫자 키로 차례대로 입력 · Enter) · 틀리면 원래 실패 문구 · 20초
   바뀐 것(조금 어렵게): 보통에서 메모가 보이는 시간 3.2초 → 2.8초(완화 4.2초 그대로)
   더한 것: 바퀴를 직접 눌러 올리고 내리기(윗쪽 ▲ · 아랫쪽 ▼) · 마우스 휠 · ← → 로 바퀴 고르고 ↑ ↓ 로 돌리기
   효과: 숫자 바퀴가 원통처럼 굴러감(잔상 · 딸깍 불꽃) · 고른 바퀴 빛 테 · 놋쇠 광택이 지나감 · 메모 글씨가 써지고 남은 시간 테이프가 줄어듦 → '찌익!' 떼어져 날아감
   · 열기: 고리가 '철컥!' 튀어 오르고 자물쇠가 떨어지며 서랍 틈에서 빛 · 서류가 쏟아지고 '열렸다!' 도장 · 동료 점프 · 지부장 표정
   · 틀림: 자물쇠가 덜컥덜컥 · 빨간 번쩍 · 틀린 바퀴가 빨개지며 정답으로 굴러감 · '번호 틀림' 도장, 마지막 5초 빨간 테두리, 맵마다 햇살 먼지 · 보안 경광등 · 형광등 깜빡임 · 벽시계 · 손전등 */
const LKC_MAPS = [
  { id: 'hr', name: '인사팀 서류 캐비닛', label: '인사 기록 2026', bg: '#d6cfc0' },
  { id: 'secret', name: '기밀 문서실', label: '대외비 · 기밀', bg: '#2a3030' },
  { id: 'supply', name: '총무팀 비품 캐비닛', label: '비품 · 소모품', bg: '#cfc8b4' },
  { id: 'office', name: '지부장실 앞', label: '결재 원본 보관', bg: '#5a4636' },
  { id: 'night', name: '야간 자료실', label: '자료실 B-7', bg: '#14182a' }
];
const LKC_NAMES = { '02': '김병살', '03': '싱유', '04': '목츄리', '05': '라무', '06': '메루', '07': '김쿼카', '08': '한아련', '09': '이투', '10': '모나양' };
const LKC_SAY = ['망 봐줄게!', '빨리빨리!', '번호 기억나?', '난 아무것도 못 봤어', '침착하게…', '발소리 들린다?', '딸깍 소리 좋다', '거의 다 왔지?'];
const LKC_BAG = { map: -1 };
add({ id: 'lock', name: '캐비닛 자물쇠', cmd: '메모에 적힌 번호를 외워 자물쇠를 열어라', hint: '번호는 잠깐만 보입니다 · ▲▼ 로 맞추고 “열기” (숫자 키로 입력 가능) · 틀리면 실패', boss: '캐비닛 번호? 메모 붙여 놨잖나. 빨리 보고 떼게.', time: 20, lv: 2, icon: '🔐',
  setup(root, c) {
    const TST = window.__lockTest || null, W = 852, H = 548, PH = 430, PF = 540, N = c.relax ? 3 : 4, SHOW = c.relax ? 4200 : TST && TST.orig ? 3200 : 2800;
    let mi = TST && TST.map != null ? Math.max(0, LKC_MAPS.findIndex((m, i) => m.id === TST.map || i === TST.map)) : Math.floor(Math.random() * 5); if (!(TST && TST.map != null) && mi === LKC_BAG.map) mi = (mi + 1 + Math.floor(Math.random() * 4)) % 5; LKC_BAG.map = mi;
    const M = LKC_MAPS[mi], SIDS = Object.keys(LKC_NAMES);
    let sd = TST && TST.seed ? TST.seed : 0; const R = sd ? () => { sd = (sd * 16807) % 2147483647; return (sd - 1) / 2147483646; } : Math.random; if (sd) for (let k = 0; k < 4; k++) R();
    const ri = (a, b) => a + Math.floor(R() * (b - a + 1));
    const code = TST && TST.code ? TST.code.slice(0, N) : Array.from({ length: N }, () => ri(0, 9)), cur = code.map(v => (v + ri(2, 8)) % 10);
    const me = TST && TST.staff && LKC_NAMES[TST.staff] ? TST.staff : SIDS[Math.floor(R() * 9)], mate = SIDS.filter(s => s !== me)[Math.floor(R() * 8)];
    const PART = {}; staffParts(mate, PH, p => { PART[mate] = p; });
    const FACES = {}; for (const f of ['idle', 'sus', 'smug', 'shock', 'angry']) { const im = new Image(); im.src = BOSS_FACE[f] || BOSS_FACE.idle; FACES[f] = im; }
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
    let ds = 61 + mi * 89; const rr = () => { ds = (ds * 16807) % 2147483647; return (ds - 1) / 2147483646; };
    if (!document.getElementById('lkc-css')) document.head.append(h('style', { id: 'lkc-css' }, `
.lkc{position:absolute;inset:0;overflow:hidden;background:#d6cfc0;font-family:'Galmuri11','Galmuri Display',sans-serif;user-select:none;-webkit-user-select:none;touch-action:none;color:#fff}
.lkc-cv{position:absolute;left:0;top:0;width:100%;height:100%;display:block}
.lkc-vig{position:absolute;inset:0;pointer-events:none;background:radial-gradient(ellipse at 40% 55%,rgba(0,0,0,0) 52%,rgba(12,10,16,.42) 100%)}
.lkc-vig.hurry{animation:lkcHurry .8s ease-in-out infinite alternate}
@keyframes lkcHurry{from{box-shadow:inset 0 0 0 0 rgba(255,40,40,0)}to{box-shadow:inset 0 0 70px 10px rgba(255,40,40,.55)}}
.lkc-flash{position:absolute;inset:0;pointer-events:none;opacity:0;transition:opacity .35s}
.lkc-flash.ok{background:radial-gradient(ellipse at 37% 45%,rgba(255,236,150,.75),rgba(255,220,120,.15) 55%,rgba(255,220,120,0))}
.lkc-flash.bad{background:radial-gradient(ellipse at 37% 55%,rgba(255,60,50,.55),rgba(255,40,40,.2) 60%,rgba(255,40,40,.08))}
.lkc-tag{position:absolute;left:12px;top:10px;padding:5px 10px;border-radius:8px;background:rgba(16,14,12,.74);box-shadow:0 0 0 2px rgba(255,255,255,.14) inset;font-size:12px;line-height:1.3;pointer-events:none}
.lkc-tag b{display:block;font-size:15px;color:#ffd36b}
.lkc-st{position:absolute;right:12px;top:10px;padding:7px 12px;border-radius:10px;background:rgba(16,14,12,.74);box-shadow:0 0 0 2px rgba(255,255,255,.14) inset;font-size:13px;pointer-events:none}
.lkc-st.hot{background:rgba(160,110,10,.9);color:#fff6c8;box-shadow:0 0 0 2px #ffd36b inset,0 0 14px rgba(255,211,107,.8)}
.lkc-st.ok{background:rgba(30,120,60,.92);color:#eaffe8;box-shadow:0 0 0 2px #8affa0 inset,0 0 14px rgba(120,255,150,.7)}
.lkc-st.bad{background:rgba(150,30,30,.92);color:#ffe8e8;box-shadow:0 0 0 2px #ff8a8a inset,0 0 14px rgba(255,90,90,.7)}
.lkc-ar{position:absolute;width:50px;height:30px;margin-left:-25px;border:0;border-radius:8px;cursor:pointer;font:900 15px/30px 'Galmuri11',sans-serif;color:#2a2010;background:linear-gradient(#fbe6b0,#d8b468 55%,#a8823e);box-shadow:0 0 0 2px #4a3818 inset,0 3px 0 #3a2a10,0 4px 8px rgba(0,0,0,.35);padding:0}
.lkc-ar:active,.lkc-ar.on{transform:translateY(2px);box-shadow:0 0 0 2px #4a3818 inset,0 1px 0 #3a2a10}
.lkc-go{position:absolute;left:310px;top:452px;width:156px;height:44px;margin-left:-78px;border:0;border-radius:12px;cursor:pointer;font:900 19px/44px 'Galmuri11',sans-serif;color:#2a1c06;background:linear-gradient(#ffe07a,#f0a830);box-shadow:0 0 0 3px #5a3a0a inset,0 4px 0 #4a2e08,0 6px 14px rgba(0,0,0,.4);padding:0}
.lkc-go:active{transform:translateY(3px);box-shadow:0 0 0 3px #5a3a0a inset,0 1px 0 #4a2e08}
.lkc-go:disabled{filter:grayscale(.6) brightness(.8);cursor:default}
`));
    root.classList.add('lkc'); root.style.background = M.bg;
    const cv = h('canvas', { class: 'lkc-cv', width: W * 2, height: H * 2 }), g = cv.getContext('2d'), flashEl = h('div', { class: 'lkc-flash' }), vigEl = h('div', { class: 'lkc-vig' }), stEl = h('div', { class: 'lkc-st' }, '번호를 외워!');
    /* 자물쇠 치수 */
    const LW = N * 72 + 44, LX = 310 - LW / 2, LY = 214, LH = 220, WX = i => LX + 58 + i * 72, WY = 320, SHX = 70;
    const upB = [], dnB = [];
    for (let i = 0; i < N; i++) { const u = h('button', { class: 'lkc-ar', type: 'button', 'data-i': i, 'data-d': 1, style: `left:${WX(i)}px;top:${LY + 6}px` }, '▲'), d = h('button', { class: 'lkc-ar', type: 'button', 'data-i': i, 'data-d': -1, style: `left:${WX(i)}px;top:${LY + 178}px` }, '▼'); upB.push(u); dnB.push(d); }
    const goB = h('button', { class: 'lkc-go', type: 'button' }, '열기');
    root.append(cv, vigEl, flashEl, h('div', { class: 'lkc-tag' }, h('b', null, M.name), `자물쇠 ${N}자리 · 나: ${LKC_NAMES[me]}`), stEl, ...upB, ...dnB, goB);
    const mk = (w, hh) => { const k = document.createElement('canvas'); k.width = w * 2; k.height = hh * 2; const q = k.getContext('2d'); q.scale(2, 2); return [k, q]; };
    const F = (q, px, wt) => { q.font = `${wt || 700} ${px}px 'Galmuri11',sans-serif`; };
    const glowC = (() => { const [k, q] = mk(64, 64), gr = q.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,255,255,.9)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); q.fillStyle = gr; q.fillRect(0, 0, 64, 64); return k; })();
    const DARK = M.id === 'night' || M.id === 'secret';

    /* ---------- 배경(벽 · 캐비닛 앞면 · 칸막이) 한 장 ---------- */
    const CAB = { secret: ['#5a6a64', '#3e4a46'], office: ['#6a4a30', '#4a3220'], night: ['#3a4260', '#262c44'], hr: ['#c4c8cc', '#9aa0a8'], supply: ['#d8ccb0', '#b4a684'] }[M.id];
    const bgC = (() => { const [k, q] = mk(W, H), G2 = (y0, y1, cols) => { const gr = q.createLinearGradient(0, y0, 0, y1); cols.forEach((cc, i) => gr.addColorStop(i / (cols.length - 1), cc)); return gr; };
      const WALL = { hr: ['#e2dccd', '#c8c0ac'], secret: ['#3a4442', '#262e2e'], supply: ['#ddd6c4', '#c2b9a2'], office: ['#7a5e48', '#58402e'], night: ['#20263c', '#141828'] }[M.id];
      q.fillStyle = G2(0, H, WALL); q.fillRect(600, 0, W - 600, H); q.fillStyle = DARK ? '#1a1c22' : M.id === 'office' ? '#3a2a1e' : '#8a7a62'; q.fillRect(600, 470, W - 600, H - 470); q.fillStyle = 'rgba(0,0,0,.2)'; q.fillRect(600, 466, W - 600, 5);
      /* 오른쪽 벽 소품 */
      if (M.id === 'hr') { q.fillStyle = '#8fb8d8'; q.fillRect(640, 40, 180, 130); q.fillStyle = G2(40, 170, ['#c4e2f4', '#8fbcd8']); q.fillRect(646, 46, 168, 118); q.fillStyle = '#e8e2d4'; q.fillRect(727, 40, 6, 130); q.fillRect(640, 102, 180, 5); q.strokeStyle = '#7a705e'; q.lineWidth = 4; q.strokeRect(640, 40, 180, 130); }
      else if (M.id === 'secret') { q.fillStyle = '#c8302a'; q.fillRect(650, 60, 170, 46); q.fillStyle = '#fff'; F(q, 16, 900); q.textAlign = 'center'; q.fillText('보안 구역', 735, 82); F(q, 10, 700); q.fillText('관계자 외 출입 금지', 735, 99); q.fillStyle = '#222'; q.fillRect(800, 14, 26, 14); }
      else if (M.id === 'supply') { for (let r2 = 0; r2 < 3; r2++) { q.fillStyle = '#7a6a50'; q.fillRect(620, 90 + r2 * 70, 230, 7); for (let j = 0; j < 5; j++) { const bw = 30 + rr() * 12; q.fillStyle = ['#e8e4da', '#7aa0c8', '#c8a060', '#f2f0ea', '#a8c890'][(j + r2) % 5]; q.fillRect(628 + j * 44, 90 + r2 * 70 - 40, bw, 40); q.fillStyle = 'rgba(0,0,0,.15)'; q.fillRect(628 + j * 44, 90 + r2 * 70 - 40, bw, 4); } } }
      else if (M.id === 'office') { q.fillStyle = '#c8a050'; q.fillRect(660, 36, 150, 36); q.fillStyle = '#3a2410'; F(q, 15, 900); q.textAlign = 'center'; q.fillText('지부장실', 735, 60); q.fillStyle = '#f4efe2'; q.beginPath(); q.arc(640 + 150, 130, 0, 0, 7); q.fill(); }
      else { q.fillStyle = '#0a0e1c'; q.fillRect(640, 30, 190, 150); for (let i = 0; i < 10; i++) { const x = 646 + rr() * 170, w2 = 14 + rr() * 22, top = 70 + rr() * 80; q.fillStyle = '#121830'; q.fillRect(x, top, w2, 178 - top); q.fillStyle = 'rgba(255,214,140,.6)'; for (let yy = top + 5; yy < 174; yy += 9) for (let xx = x + 3; xx < x + w2 - 3; xx += 6) if (rr() < .3) q.fillRect(xx, yy, 2.4, 3.4); } q.strokeStyle = '#3a4058'; q.lineWidth = 5; q.strokeRect(640, 30, 190, 150); }
      /* 캐비닛 앞면(가까이) · 옆면 */
      q.fillStyle = G2(0, H, CAB); q.fillRect(0, 0, 604, H);
      if (M.id === 'office') { q.strokeStyle = 'rgba(30,16,8,.25)'; q.lineWidth = 1.2; for (let y = 6; y < H; y += 9) { q.beginPath(); q.moveTo(0, y); q.bezierCurveTo(200, y + 4 * Math.sin(y), 400, y - 4, 604, y + 3 * Math.cos(y)); q.stroke(); } }
      else { q.fillStyle = 'rgba(255,255,255,.05)'; for (let y = 0; y < H; y += 3) q.fillRect(0, y, 604, 1); }
      q.fillStyle = 'rgba(0,0,0,.35)'; q.fillRect(604, 0, 22, H); q.fillStyle = 'rgba(0,0,0,.18)'; q.fillRect(626, 0, 10, H);
      /* 위 서랍과 아래 서랍 사이 틈 */
      q.fillStyle = 'rgba(0,0,0,.55)'; q.fillRect(0, 198, 604, 6); q.fillStyle = 'rgba(255,255,255,.18)'; q.fillRect(0, 204, 604, 2); q.fillStyle = 'rgba(255,255,255,.12)'; q.fillRect(0, 0, 604, 2); q.fillRect(0, 0, 3, H);
      /* 서랍 이름표 */
      q.fillStyle = '#9aa0a8'; q.fillRect(236, 28, 148, 40); q.fillStyle = '#f6f3ea'; q.fillRect(242, 33, 136, 30); q.fillStyle = M.id === 'secret' ? '#c8302a' : '#2a2a30'; F(q, 13, 900); q.textAlign = 'center'; q.fillText(M.label, 310, 54);
      if (M.id === 'secret') { q.save(); q.translate(500, 110); q.rotate(-.12); q.strokeStyle = 'rgba(220,50,40,.75)'; q.lineWidth = 4; q.strokeRect(-56, -20, 112, 40); q.fillStyle = 'rgba(220,50,40,.75)'; F(q, 22, 900); q.fillText('대외비', 0, 8); q.restore(); }
      /* 아래 서랍 손잡이(자물쇠 아래) */
      q.fillStyle = 'rgba(0,0,0,.25)'; q.fillRect(244, 506, 132, 12); q.fillStyle = G2(500, 516, ['#e4e6ea', '#8a8e96']); q.beginPath(); q.roundRect(240, 500, 140, 14, 7); q.fill();
      return k; })();
    const partC = (() => { const [k, q] = mk(250, 300); const gr = q.createLinearGradient(0, 0, 0, 300); gr.addColorStop(0, DARK ? '#3a4058' : '#8a96a6'); gr.addColorStop(1, DARK ? '#262a3c' : '#6a7686'); q.fillStyle = gr; q.fillRect(0, 10, 250, 290); q.fillStyle = DARK ? '#4a5070' : '#b8c2ce'; q.fillRect(0, 0, 250, 12);
      q.fillStyle = 'rgba(255,255,255,.08)'; for (let x = 8; x < 250; x += 10) q.fillRect(x, 16, 3, 284); q.fillStyle = '#f4f0e6'; q.fillRect(26, 34, 76, 22); q.fillStyle = '#3a3340'; F(q, 11, 900); q.textAlign = 'center'; q.fillText('지부장 지피티', 64, 49); q.fillStyle = '#ffd36b'; q.fillRect(120, 30, 36, 36); q.fillStyle = '#9ad0ff'; q.fillRect(164, 40, 32, 32); return k; })();

    /* ---------- 상태 ---------- */
    let st = 'play', t = 0, endT = 0, typed = 0, sel = 0, memo = 'show', memoT = 0, why = null, shk = 0, OX = 0, OY = 0, sayCD = 1.4, say = '', sayT = 0, mark = '', markT = 0, jv = 0, jj = 0, lastSt = '', hurry = false, lx = 300, ly = 240, gone = null;
    const disp = cur.slice(), tgt = cur.slice(), bump = cur.map(() => 0), red = cur.map(() => 0);
    const pops = [], sparks = [], papers = [], amb = [], bits = [];
    for (let i = 0; i < 26; i++) amb.push({ x: Math.random() * W, y: Math.random() * 400, ph: Math.random() * 6, v: 6 + Math.random() * 14 });
    const setSt = (s, cl) => { const k = s + '|' + (cl || ''); if (k === lastSt) return; lastSt = k; stEl.textContent = s; stEl.className = 'lkc-st' + (cl ? ' ' + cl : ''); };
    const pop = (s, x, y, col, sz) => pops.push({ s, x, y, t: 0, col: col || '#fff', sz: sz || 22 });
    const tick = (i, d) => { bump[i] = 1; for (let k = 0; k < 5; k++) sparks.push({ x: WX(i) + (Math.random() - .5) * 40, y: WY + d * -58, vx: (Math.random() - .5) * 90, vy: -d * (40 + Math.random() * 60), t: 0, life: .35, c: 1 }); };
    const step = (i, d) => { if (st !== 'play' || i < 0 || i >= N) return; tgt[i] += d; cur[i] = (cur[i] + d + 10) % 10; sel = i; typed = i; sfx.tap(); tone(1300 + cur[i] * 40, .025, 'square', .025); tick(i, d); };
    const setDigit = (i, v) => { if (st !== 'play') return; const dd = ((v - cur[i] + 15) % 10) - 5; tgt[i] += dd; cur[i] = v; bump[i] = 1; sfx.tap(); pop(String(v), WX(i), WY + 80, '#ffe9a8', 26); tick(i, dd >= 0 ? 1 : -1); };
    const hideMemo = () => { if (memo !== 'show') return; memo = 'peel'; memoT = 0; tone(300, .12, 'sawtooth', .03); pop('찌익!', 120, 90, '#fff', 22); for (let k = 0; k < 8; k++) bits.push({ x: 110 + Math.random() * 120, y: 80 + Math.random() * 100, vx: 60 + Math.random() * 120, vy: -40 - Math.random() * 80, r: Math.random() * 6, vr: (Math.random() - .5) * 10, t: 0 }); };
    const open = () => { if (c.over || st !== 'play') return; goB.disabled = true;
      if (cur.join('') === code.join('')) { st = 'won'; endT = 0; c.pause(true); setSt('열렸다!', 'ok'); flashEl.className = 'lkc-flash ok'; flashEl.style.opacity = '1'; c.after(280, () => { flashEl.style.opacity = '0'; });
        tone(520, .06, 'square', .05); c.after(70, () => tone(380, .08, 'square', .05)); c.after(240, () => tone(784, .12, 'triangle', .05)); c.after(360, () => tone(1046, .18, 'triangle', .05)); pop('철컥!', 310, 150, '#fff', 30); jv = 150; mark = '♪'; markT = 2; c.after(1200, () => c.win()); }
      else { st = 'fail'; endT = 0; c.pause(true); why = `자물쇠가 열리지 않습니다.\n번호는 ${code.join(' ')} 이었습니다.`; setSt('틀렸다!', 'bad'); flashEl.className = 'lkc-flash bad'; flashEl.style.opacity = '1'; c.after(300, () => { flashEl.style.opacity = '0'; });
        tone(160, .16, 'sawtooth', .05); c.after(150, () => tone(120, .2, 'sawtooth', .05)); pop('덜컥!', 310, 150, '#ff9a8a', 30); shk = 6; mark = '헉!'; markT = 2; for (let i = 0; i < N; i++) if (cur[i] !== code[i]) red[i] = 1;
        c.after(450, () => { for (let i = 0; i < N; i++) if (cur[i] !== code[i]) { tgt[i] += ((code[i] - cur[i] + 15) % 10) - 5; cur[i] = code[i]; } tone(900, .05, 'square', .03); });
        c.after(1500, () => c.fail(why)); } };
    c.after(SHOW, hideMemo);
    for (let i = 0; i < N; i++) { c.on(upB[i], 'click', () => step(i, 1)); c.on(dnB[i], 'click', () => step(i, -1)); }
    c.on(goB, 'click', open);
    const wheelAt = (x, y) => { for (let i = 0; i < N; i++) if (Math.abs(x - WX(i)) < 30 && Math.abs(y - WY) < 62) return i; return -1; };
    c.on(cv, 'pointerdown', e => { const [x, y] = pt(e, root); lx = x; ly = y; const i = wheelAt(x, y); if (i >= 0) { e.preventDefault(); step(i, y < WY ? 1 : -1); } });
    c.on(root, 'pointermove', e => { const p = pt(e, root); lx = p[0]; ly = p[1]; });
    c.on(cv, 'wheel', e => { const [x, y] = pt(e, root), i = wheelAt(x, y); if (i < 0) return; e.preventDefault(); step(i, e.deltaY < 0 ? 1 : -1); }, { passive: false });
    c.on(window, 'keydown', e => { if (/^[0-9]$/.test(e.key)) { if (st !== 'play') return; const i = typed % N; setDigit(i, +e.key); typed++; sel = typed % N; }
      else if (e.key === 'Enter') { e.stopPropagation(); open(); }
      else if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); sel = (sel + (e.key === 'ArrowLeft' ? N - 1 : 1)) % N; typed = sel; }
      else if (e.key === 'ArrowUp' || e.key === 'ArrowDown') { e.preventDefault(); step(sel, e.key === 'ArrowUp' ? 1 : -1); } }, true);
    window.__toegun.lock = { st: () => ({ st, code: code.slice(), cur: cur.slice(), sel, typed, memo, t: +t.toFixed(2), map: M.id, sid: me, mate, show: SHOW, n: N }) };
    c.cleanup(() => { window.__lockLast = { st, why, code: code.slice(), cur: cur.slice(), map: M.id, staff: me, mate, relax: !!c.relax, show: SHOW, memo, t: +t.toFixed(2) }; delete window.__toegun.lock; });

    /* ---------- 그리기 도구 ---------- */
    const person = (P2, fx, foot, lift) => { if (!P2) return; g.save(); g.setTransform(1, 0, 0, 1, Math.round(OX * 2), Math.round(OY * 2)); const ox = Math.round(fx * 2), oy = Math.round((foot - lift) * 2); g.drawImage(P2.l.c, ox + P2.l.x, oy + P2.l.y); g.drawImage(P2.r.c, ox + P2.r.x, oy + P2.r.y); g.drawImage(P2.u.c, ox + P2.u.x, oy + P2.u.y); g.restore(); };
    const bubble = (s, x, y) => { F(g, 14, 900); const w = g.measureText(s).width + 20; x = Math.min(W - w / 2 - 6, x); g.fillStyle = '#fffdf6'; g.strokeStyle = '#1d1b22'; g.lineWidth = 2.4; g.beginPath(); g.roundRect(x - w / 2, y - 15, w, 30, 10); g.fill(); g.stroke(); g.beginPath(); g.moveTo(x - 6, y + 14); g.lineTo(x, y + 24); g.lineTo(x + 6, y + 14); g.fill(); g.stroke(); g.fillRect(x - 5, y + 11, 10, 4); g.fillStyle = '#1d1b22'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(s, x, y + 1); g.textBaseline = 'alphabetic'; };
    const BR = DARK ? ['#2a2414', '#8a7040', '#d8bc78', '#8a7040', '#2a2414'] : ['#3a2a10', '#b88a3a', '#f6d896', '#b88a3a', '#3a2a10'];
    const drawWheel = i => { const x = WX(i), y = WY, ww = 54, wh = 120, d = disp[i], base = Math.floor(d), fr = d - base, vel = Math.abs(tgt[i] - d);
      g.fillStyle = '#14110c'; g.beginPath(); g.roundRect(x - ww / 2 - 6, y - wh / 2 - 6, ww + 12, wh + 12, 9); g.fill();
      g.save(); g.beginPath(); g.roundRect(x - ww / 2, y - wh / 2, ww, wh, 6); g.clip();
      const gr = g.createLinearGradient(0, y - wh / 2, 0, y + wh / 2); BR.forEach((cc, k) => gr.addColorStop(k / 4, cc)); g.fillStyle = gr; g.fillRect(x - ww / 2, y - wh / 2, ww, wh);
      for (let k = -2; k <= 2; k++) { const ang = (k - fr) * .8; if (Math.abs(ang) > 1.5) continue; const yy = y + Math.sin(ang) * 64, sy = Math.cos(ang), n = ((base + k) % 10 + 10) % 10, ry = y + Math.sin(ang - .4) * 64;
        g.fillStyle = 'rgba(40,24,6,.5)'; g.fillRect(x - ww / 2, ry - .8, ww, 1.6);
        g.save(); g.translate(x, yy); g.scale(1 + (k === 0 && fr < .5 || k === 1 && fr >= .5 ? bump[i] * .15 : 0), sy); F(g, 38, 900); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = red[i] && st === 'fail' ? `rgba(200,30,20,${.35 + .65 * sy})` : `rgba(34,20,4,${.3 + .7 * sy})`; g.fillText(String(n), 0, 3);
        if (vel > .35) { g.globalAlpha = .25; g.fillText(String(n), 0, 3 + 10 * Math.sign(tgt[i] - d)); g.globalAlpha = 1; } g.restore(); }
      const sh = g.createLinearGradient(0, y - wh / 2, 0, y + wh / 2); sh.addColorStop(0, 'rgba(0,0,0,.75)'); sh.addColorStop(.28, 'rgba(0,0,0,0)'); sh.addColorStop(.72, 'rgba(0,0,0,0)'); sh.addColorStop(1, 'rgba(0,0,0,.75)'); g.fillStyle = sh; g.fillRect(x - ww / 2, y - wh / 2, ww, wh);
      g.fillStyle = 'rgba(255,255,255,.28)'; g.fillRect(x - ww / 2 + 6, y - wh / 2, 5, wh); g.fillStyle = 'rgba(255,255,255,.12)'; g.fillRect(x + ww / 2 - 12, y - wh / 2, 3, wh);
      if (red[i] && st === 'fail') { g.fillStyle = `rgba(255,40,30,${.18 + .12 * Math.sin(t * 16)})`; g.fillRect(x - ww / 2, y - wh / 2, ww, wh); }
      g.restore();
      g.fillStyle = '#c83a2a'; for (const s2 of [-1, 1]) { g.beginPath(); g.moveTo(x + s2 * (ww / 2 + 4), y - 5); g.lineTo(x + s2 * (ww / 2 - 3), y); g.lineTo(x + s2 * (ww / 2 + 4), y + 5); g.fill(); }
      if (i === sel && st === 'play') { g.strokeStyle = `rgba(255,214,110,${.55 + .35 * Math.sin(t * 6)})`; g.lineWidth = 3; g.beginPath(); g.roundRect(x - ww / 2 - 8, y - wh / 2 - 8, ww + 16, wh + 16, 10); g.stroke(); } };

    c.frame(dt => {
      t += dt; if (st !== 'play') endT += dt;
      for (let i = 0; i < N; i++) { disp[i] += (tgt[i] - disp[i]) * Math.min(1, dt * 14); if (Math.abs(tgt[i] - disp[i]) < .002) disp[i] = tgt[i]; bump[i] = Math.max(0, bump[i] - dt * 6); }
      shk = Math.max(0, shk - dt * 10); OX = shk ? (Math.random() - .5) * shk * 2 : 0; OY = shk ? (Math.random() - .5) * shk : 0;
      if (st === 'fail' && endT < .5) OX += Math.sin(endT * 60) * 6 * (1 - endT / .5);
      if (jv || jj) { jv -= 600 * dt; jj += jv * dt; if (jj <= 0) { jj = 0; jv = st === 'won' && endT < .9 ? 110 + Math.random() * 30 : 0; } }
      sayT = Math.max(0, sayT - dt); markT = Math.max(0, markT - dt);
      /* 지부장 표정 · 동료 말 */
      const bossLook = st === 'play' && memo !== 'show' && (t % 5) > 3.4, face = st === 'won' ? 'smug' : st === 'fail' ? 'angry' : bossLook ? 'sus' : t > 15 ? 'shock' : 'idle';
      sayCD -= dt; if (st === 'play' && sayCD <= 0) { sayCD = 2.4 + Math.random() * 1.2; say = bossLook ? '쉿… 본다!' : memo === 'show' ? '빨리 외워!' : LKC_SAY[Math.floor(Math.random() * LKC_SAY.length)]; sayT = 1.6; }
      if (bossLook && sayT <= 0 && st === 'play') { say = '쉿… 본다!'; sayT = 1.2; }
      if (memo === 'show') setSt('번호를 외워!', 'hot'); else if (st === 'play') setSt(t > 15 ? '서둘러!' : '번호 맞추기', t > 15 ? 'bad' : '');
      const hu = st === 'play' && t > 15; if (hu !== hurry) { hurry = hu; vigEl.className = 'lkc-vig' + (hu ? ' hurry' : ''); }
      if (memo === 'peel') { memoT += dt; if (memoT > 1) memo = 'gone'; }

      /* ---- 그리기 ---- */
      g.setTransform(2, 0, 0, 2, OX * 2, OY * 2); g.drawImage(bgC, 0, 0, W, H);
      /* 맵마다 움직이는 것 */
      if (M.id === 'hr') { g.save(); g.globalAlpha = .16; g.fillStyle = '#fff6d8'; g.beginPath(); g.moveTo(646, 46); g.lineTo(814, 46); g.lineTo(560, 470); g.lineTo(380, 470); g.closePath(); g.fill(); g.restore(); g.fillStyle = 'rgba(255,250,230,.8)'; for (const p of amb) { const y = (p.y + t * p.v) % 380 + 60, x = 420 + (p.x % 260) + Math.sin(t + p.ph) * 8; g.fillRect(x, y, 1.6, 1.6); } }
      else if (M.id === 'supply') { const fl = Math.sin(t * 23) > .96 || (t % 6 > 5.8); if (fl) { g.fillStyle = 'rgba(0,0,0,.16)'; g.fillRect(0, 0, W, H); } g.fillStyle = 'rgba(255,255,255,.7)'; for (const p of amb.slice(0, 12)) { const y = (p.y + t * p.v * .6) % 420 + 40, x = 40 + (p.x % 560); g.fillRect(x, y, 1.4, 1.4); } }
      else if (M.id === 'office') { const cx = 790, cy = 130; g.fillStyle = '#f4efe2'; g.beginPath(); g.arc(cx, cy, 30, 0, 7); g.fill(); g.strokeStyle = '#3a2410'; g.lineWidth = 4; g.stroke(); g.lineCap = 'round'; for (let k = 0; k < 12; k++) { const a = k * Math.PI / 6; g.lineWidth = 2; g.beginPath(); g.moveTo(cx + Math.cos(a) * 24, cy + Math.sin(a) * 24); g.lineTo(cx + Math.cos(a) * 27, cy + Math.sin(a) * 27); g.stroke(); }
        const sa = -Math.PI / 2 + Math.floor(t) * Math.PI / 30, ma = -Math.PI / 2 + 4.2; g.lineWidth = 3; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(ma) * 18, cy + Math.sin(ma) * 18); g.stroke(); g.strokeStyle = '#c83a2a'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(sa) * 24, cy + Math.sin(sa) * 24); g.stroke(); g.lineCap = 'butt'; }
      else if (M.id === 'night') { for (const p of amb) { const a = .3 + .7 * Math.max(0, Math.sin(t * 2 + p.ph)); g.fillStyle = `rgba(255,220,150,${a * .7})`; g.fillRect(646 + (p.x % 180), 60 + (p.y % 110), 2, 2); } }
      /* 지부장(칸막이 뒤) · 동료 */
      { const bu = bustOf(FACES[face], face, 112, 76); if (bu) g.drawImage(bu.c, 700 - 56 - bu.x, 136, bu.w, bu.h); }
      g.drawImage(partC, 602, 262, 250, 300);
      person(PART[mate], 790, PF, Math.round(jj));
      if (sayT > 0 && st === 'play') bubble(say, 790, 296 - jj);
      if (markT > 0) { F(g, 24, 900); g.textAlign = 'center'; g.lineWidth = 5; g.strokeStyle = '#141210'; g.strokeText(mark, 830, 330 - jj); g.fillStyle = st === 'fail' ? '#ff9a8a' : '#ffd36b'; g.fillText(mark, 830, 330 - jj); }
      if (bossLook) { F(g, 20, 900); g.textAlign = 'center'; g.lineWidth = 4; g.strokeStyle = '#141210'; g.strokeText('?', 760, 150); g.fillStyle = '#ffd36b'; g.fillText('?', 760, 150); }
      /* 경광등(기밀 문서실) */
      if (M.id === 'secret') { const a = t * 4, bx = 813, by = 30; g.fillStyle = '#c8302a'; g.beginPath(); g.arc(bx, by, 9, Math.PI, 0); g.fill(); g.save(); g.globalAlpha = .18 + .1 * Math.sin(a * 2); g.fillStyle = '#ff3a2a'; g.beginPath(); g.moveTo(bx, by); g.arc(bx, by, 900, a, a + .5); g.closePath(); g.fill(); g.restore(); g.globalAlpha = .8; g.drawImage(glowC, bx - 26, by - 26, 52, 52); g.globalAlpha = 1; }

      /* 서랍 틈 빛(열림) */
      if (st === 'won' && endT > .3) { const k = Math.min(1, (endT - .3) / .4); g.save(); g.globalAlpha = .7 * k; const lg = g.createLinearGradient(0, 196, 0, 120); lg.addColorStop(0, 'rgba(255,230,150,.9)'); lg.addColorStop(1, 'rgba(255,230,150,0)'); g.fillStyle = lg; g.beginPath(); g.moveTo(40, 202); g.lineTo(580, 202); g.lineTo(640, 60); g.lineTo(-20, 60); g.closePath(); g.fill(); g.fillStyle = '#fff2c0'; g.fillRect(20, 197, 564, 4 + 8 * k); g.restore(); }
      /* 자물쇠 */
      { let dy = 0, rot = 0, al = 1, sh2 = 0; if (st === 'won') { const k = Math.min(1, endT / .22); sh2 = 36 * (1 - Math.pow(1 - k, 3)) * (1 + .15 * Math.sin(k * Math.PI)); if (endT > .4) { const f = endT - .4; dy = f * f * 900; rot = f * .9; al = Math.max(0, 1 - f * 1.6); } }
        g.save(); g.globalAlpha = al; g.translate(310, LY + LH / 2 + dy); g.rotate(rot); g.translate(-310, -(LY + LH / 2));
        /* 고리(샤클) */
        const sx0 = 310 - SHX, sx1 = 310 + SHX, top = LY - 40 - sh2, path = () => { g.beginPath(); g.moveTo(sx0, LY + 6 - (st === 'won' ? sh2 : 0)); g.lineTo(sx0, top); g.arc(310, top, SHX, Math.PI, 0); g.lineTo(sx1, LY + 6); };
        g.lineCap = 'butt'; g.strokeStyle = '#1a1c22'; g.lineWidth = 24; path(); g.stroke(); const sgr = g.createLinearGradient(sx0 - 10, 0, sx0 + 12, 0); sgr.addColorStop(0, '#8a8e96'); sgr.addColorStop(.4, '#f2f4f6'); sgr.addColorStop(1, '#7a7e86'); g.strokeStyle = '#b8bcc4'; g.lineWidth = 18; path(); g.stroke(); g.strokeStyle = 'rgba(255,255,255,.6)'; g.lineWidth = 4; g.beginPath(); g.arc(310, top, SHX - 4, Math.PI + .3, -.4); g.stroke();
        /* 몸통 */
        g.fillStyle = 'rgba(0,0,0,.3)'; g.beginPath(); g.roundRect(LX + 6, LY + 10, LW, LH, 18); g.fill();
        const bg2 = g.createLinearGradient(0, LY, 0, LY + LH); bg2.addColorStop(0, DARK ? '#6a6e78' : '#c8ccd4'); bg2.addColorStop(.5, DARK ? '#4a4e58' : '#9aa0aa'); bg2.addColorStop(1, DARK ? '#2a2e36' : '#5a5e68'); g.fillStyle = bg2; g.beginPath(); g.roundRect(LX, LY, LW, LH, 18); g.fill(); g.strokeStyle = '#1a1c22'; g.lineWidth = 3; g.stroke();
        g.fillStyle = 'rgba(255,255,255,.22)'; g.beginPath(); g.roundRect(LX + 6, LY + 5, LW - 12, 8, 4); g.fill();
        for (const [px, py] of [[LX + 14, LY + 14], [LX + LW - 14, LY + 14], [LX + 14, LY + LH - 14], [LX + LW - 14, LY + LH - 14]]) { g.fillStyle = '#3a3e46'; g.beginPath(); g.arc(px, py, 4.5, 0, 7); g.fill(); g.strokeStyle = '#d8dce2'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(px - 3, py - 3); g.lineTo(px + 3, py + 3); g.stroke(); }
        g.fillStyle = 'rgba(0,0,0,.35)'; F(g, 10, 900); g.textAlign = 'center'; g.fillText('JIRYEOK SECURE', 310, LY + LH - 6);
        for (let i = 0; i < N; i++) drawWheel(i);
        /* 광택이 스쳐 지나감 */
        const sw = (t * .45) % 1.6; if (sw < 1) { const xx = LX - 60 + sw * (LW + 120); g.save(); g.beginPath(); g.roundRect(LX, LY, LW, LH, 18); g.clip(); g.globalAlpha = .18; g.fillStyle = '#fff'; g.beginPath(); g.moveTo(xx, LY); g.lineTo(xx + 34, LY); g.lineTo(xx - 26, LY + LH); g.lineTo(xx - 60, LY + LH); g.closePath(); g.fill(); g.restore(); }
        g.restore(); }
      /* 걸쇠: 위 서랍에 붙은 고리판 — 고리 윗부분이 이 판 속을 지나감 */
      { const hy = LY - 40 - SHX - 22, hg = g.createLinearGradient(0, hy, 0, hy + 56); hg.addColorStop(0, '#e2e4e8'); hg.addColorStop(1, '#7a7e86'); g.fillStyle = 'rgba(0,0,0,.28)'; g.fillRect(278, hy + 6, 70, 58); g.fillStyle = hg; g.beginPath(); g.roundRect(272, hy, 76, 56, 7); g.fill(); g.strokeStyle = '#2a2e36'; g.lineWidth = 2.5; g.stroke();
        g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(278, hy + 4, 64, 4); for (const [sx, sy] of [[282, hy + 10], [338, hy + 10], [282, hy + 46], [338, hy + 46]]) { g.fillStyle = '#4a4e56'; g.beginPath(); g.arc(sx, sy, 3.5, 0, 7); g.fill(); g.strokeStyle = '#d8dce2'; g.lineWidth = 1; g.beginPath(); g.moveTo(sx - 2.5, sy); g.lineTo(sx + 2.5, sy); g.stroke(); } }
      /* 메모지 */
      if (memo !== 'gone') { let mx = 112, my = 134, rot = -.06, al = 1; if (memo === 'peel') { const k = memoT; mx += k * 260; my += -60 * k + 420 * k * k; rot += k * 2.4; al = Math.max(0, 1 - k * 1.1); }
        g.save(); g.globalAlpha = al; g.translate(mx, my); g.rotate(rot); g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(-72, -58, 150, 128); g.fillStyle = '#ffe37a'; g.beginPath(); g.moveTo(-76, -64); g.lineTo(72, -64); g.lineTo(72, 44); g.quadraticCurveTo(64, 56, 50, 62); g.lineTo(-76, 62); g.closePath(); g.fill();
        g.fillStyle = '#f2c94a'; g.beginPath(); g.moveTo(72, 44); g.quadraticCurveTo(58, 46, 50, 62); g.quadraticCurveTo(66, 58, 72, 44); g.fill(); g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(-76, -64, 148, 12);
        g.fillStyle = '#5a4a20'; F(g, 12, 700); g.textAlign = 'center'; g.fillText('캐비닛 번호', -2, -32);
        const shown = memo === 'show' ? Math.min(N, Math.floor(t / .09) + 1) : N; F(g, N > 3 ? 34 : 38, 900); g.fillStyle = '#1e2a6a'; const gap = N > 3 ? 34 : 40; for (let i = 0; i < shown; i++) g.fillText(memo === 'show' || memo === 'peel' ? String(code[i]) : '?', -2 + (i - (N - 1) / 2) * gap, 16 + Math.sin(i * 2.1) * 2);
        if (memo === 'show') { const left = Math.max(0, 1 - t * 1000 / SHOW); g.fillStyle = 'rgba(200,58,42,.75)'; g.fillRect(-62, 40, 120 * left, 6); }
        g.restore(); }
      if (memo !== 'show') { g.save(); g.translate(112, 134); g.rotate(-.06); g.strokeStyle = 'rgba(0,0,0,.18)'; g.setLineDash([5, 4]); g.lineWidth = 1.5; g.strokeRect(-76, -64, 148, 126); g.setLineDash([]); g.fillStyle = 'rgba(0,0,0,.2)'; F(g, 30, 900); g.textAlign = 'center'; g.fillText(Array(N).fill('?').join(' '), -2, 14); g.restore(); }
      /* 야간 손전등 */
      if (M.id === 'night' && st !== 'won') { const R2 = 230, rg = g.createRadialGradient(lx, ly, 40, lx, ly, R2); rg.addColorStop(0, 'rgba(6,8,18,0)'); rg.addColorStop(1, 'rgba(6,8,18,.5)'); g.fillStyle = rg; g.fillRect(0, 0, W, H); g.globalAlpha = .18; g.drawImage(glowC, lx - 90, ly - 90, 180, 180); g.globalAlpha = 1; }
      /* 서류 · 불꽃 · 조각 · 글자 */
      if (st === 'won' && endT > .35 && endT < 1 && Math.random() < .6) papers.push({ x: 60 + Math.random() * 480, y: 200, vx: (Math.random() - .5) * 220, vy: -160 - Math.random() * 120, r: 0, vr: (Math.random() - .5) * 8, t: 0 });
      for (let i = papers.length - 1; i >= 0; i--) { const p = papers[i]; p.t += dt; if (p.t > 1.6) { papers.splice(i, 1); continue; } p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 300 * dt; p.vx *= 1 - dt; p.r += p.vr * dt; g.save(); g.translate(p.x, p.y); g.rotate(p.r); g.fillStyle = '#fbfaf6'; g.fillRect(-11, -14, 22, 28); g.fillStyle = '#c83a2a'; g.fillRect(-8, -11, 8, 3); g.fillStyle = '#9aa0aa'; for (let k2 = 0; k2 < 4; k2++) g.fillRect(-7, -5 + k2 * 5, 14 - (k2 % 2) * 4, 1.4); g.restore(); }
      if (st === 'won' && endT < .05) for (let i = 0; i < 30; i++) { const a = Math.random() * Math.PI * 2, sp = 90 + Math.random() * 200; sparks.push({ x: 310 + (Math.random() < .5 ? -SHX : SHX), y: LY, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 60, t: 0, life: .7, c: 1 }); }
      if (st === 'won' && endT > .2 && endT < .7) { const k = (endT - .2) / .5; g.strokeStyle = `rgba(255,214,110,${1 - k})`; g.lineWidth = 6 * (1 - k) + 1; g.beginPath(); g.arc(310, LY + 100, 40 + k * 260, 0, 7); g.stroke(); }
      if (st === 'fail' && endT < .05) for (let i = 0; i < 16; i++) { const a = Math.random() * Math.PI * 2, sp = 60 + Math.random() * 120; sparks.push({ x: 310, y: LY + LH / 2, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, t: 0, life: .5, c: 2 }); }
      for (const cc of [1, 2]) { g.fillStyle = cc === 1 ? '#ffe9a8' : '#ff7a6a'; g.beginPath(); for (let i = sparks.length - 1; i >= 0; i--) { const p = sparks[i]; if (p.c !== cc) continue; if (cc === 1) { p.t += dt; if (p.t > p.life) { sparks.splice(i, 1); continue; } p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 200 * dt; } const s2 = 3 * (1 - p.t / p.life); g.rect(p.x - s2, p.y - .8, s2 * 2, 1.6); g.rect(p.x - .8, p.y - s2, 1.6, s2 * 2); } g.fill(); }
      for (let i = sparks.length - 1; i >= 0; i--) { const p = sparks[i]; if (p.c !== 2) continue; p.t += dt; if (p.t > p.life) { sparks.splice(i, 1); continue; } p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 200 * dt; }
      g.fillStyle = '#ffe37a'; for (let i = bits.length - 1; i >= 0; i--) { const p = bits[i]; p.t += dt; if (p.t > 1) { bits.splice(i, 1); continue; } p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 260 * dt; p.r += p.vr * dt; g.save(); g.translate(p.x, p.y); g.rotate(p.r); g.fillRect(-4, -3, 8, 6); g.restore(); }
      for (let i = pops.length - 1; i >= 0; i--) { const p = pops[i]; p.t += dt; if (p.t > .8) { pops.splice(i, 1); continue; } const k = Math.min(1, p.t / .12); F(g, p.sz * (1.3 - .3 * k), 900); g.textAlign = 'center'; g.lineWidth = 5; g.strokeStyle = '#141210'; g.globalAlpha = Math.max(0, 1 - p.t / .8); const yy = p.y - p.t * 40; g.strokeText(p.s, p.x, yy); g.fillStyle = p.col; g.fillText(p.s, p.x, yy); g.globalAlpha = 1; }
      /* 도장 */
      if (st !== 'play' && endT > .55) { const k = Math.min(1, (endT - .55) / .12), ok = st === 'won', col = ok ? '#2a9a4a' : '#c8302a'; g.save(); g.translate(ok ? 330 : 310, ok ? 330 : 470); g.rotate(-.1); g.scale(1.6 - .6 * k, 1.6 - .6 * k); g.globalAlpha = k; g.fillStyle = 'rgba(255,255,255,.75)'; g.fillRect(-104, -30, 208, 60); g.strokeStyle = col; g.lineWidth = 5; g.strokeRect(-104, -30, 208, 60); F(g, 30, 900); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = col; g.fillText(ok ? '열렸다!' : '번호 틀림', 0, 2); g.restore(); g.textBaseline = 'alphabetic'; }
      g.textAlign = 'left';
    });
  } });
