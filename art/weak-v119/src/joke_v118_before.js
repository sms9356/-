/* ==== 아재개그 피하기(joke) v8.8 리마스터 — 사무실 5곳(앞에서 본 모습) · 지부장(BOSS_FACE 원형 그대로)이 뒤에서 오가며 개그 말풍선을 던짐 · 직원 9명(사용자 전신 그림) ==== */
/* 규칙은 그대로: 개그 10개 · 0.74초마다(완화 1.1초) · 365px/s(완화 250) · 던지는 순간의 내 위치를 겨눔 · 지부장 x = 426 + sin(1.3t)×250 · 출발 y 190
   나: 마우스를 따라감(초당 12배 보간) · ← →(A D) 460px/s · 32~820 · 맞음 판정 |말풍선 x − 나 x| < 폭/2 + 14 그리고 말풍선 y가 418~556 사이 · 화면 아래로 빠지면 버틴 개그 +1 · 20초
   더한 것: 개그 12개 → 40개(같은 판에서 겹치지 않음), 피한 말풍선이 바닥에서 '썰렁' 하고 얼어 깨짐 */
const JKR_JOKES = [['왕이 넘어지면?', '킹콩!'], ['소가 웃으면?', '우하하!'], ['오리가 얼면?', '언덕!'], ['차가 울면?', '잉카!'], ['자동차가 놀라면?', '카놀라유!'], ['신발이 화나면?', '신발끈!'],
  ['아몬드가 죽으면?', '다이아몬드!'], ['세상에서 가장 뜨거운 과일은?', '천도복숭아!'], ['맥주가 남긴 마지막 말은?', '유언비어!'], ['바나나가 웃으면?', '바나나킥!'], ['딸기가 직장을 잃으면?', '딸기시럽!'], ['고기 먹을 때 따라오는 개는?', '이쑤시개!'],
  ['세상에서 가장 가난한 왕은?', '최저임금!'], ['왕이 궁에 들어가기 싫을 때?', '궁시렁궁시렁!'], ['소금의 유통기한은?', '천일!'], ['미소의 반대말은?', '당기소!'], ['개가 사람을 가르치면?', '개인지도!'], ['세상에서 제일 쉬운 숫자는?', '190000!'],
  ['비가 한 시간 내리면?', '추적 60분!'], ['오백에서 백을 빼면?', '오!'], ['펭귄이 다니는 중학교는?', '냉방중!'], ['반성문을 영어로 하면?', '글로벌!'], ['가장 억울한 도형은?', '원통!'], ['물고기의 반대말은?', '불고기!'],
  ['칼이 정색하면?', '검정색!'], ['세상에서 가장 빠른 닭은?', '후다닥!'], ['소가 노래를 부르면?', '소송!'], ['바나나를 먹으면?', '나한테 반하나!'], ['세상에서 가장 지루한 중학교는?', '로딩중!'], ['세상에서 가장 추운 바다는?', '썰렁해!'],
  ['아이스크림이 죽은 이유는?', '차가 와서!'], ['공이 웃으면?', '풋볼!'], ['사과가 웃으면?', '풋사과!'], ['문제투성이인 것은?', '시험지!'], ['왕이 헤어질 때 하는 말은?', '바이킹!'], ['새가 불에 타면?', '새카매!'],
  ['세상에서 가장 큰 코는?', '멕시코!'], ['쥐가 네 마리 모이면?', '쥐포!'], ['피자가 놀라면?', '피자헛!'], ['깨가 죽으면?', '주근깨!']];
const JKR_MAPS = [
  { id: 'meeting', name: '월요일 아침 회의실', wall: ['#e6e0d2', '#d2cab8'], floor: ['#b0a48e', '#948872'] },
  { id: 'pantry', name: '오후 3시 탕비실', wall: ['#dfe8e4', '#c6d4ce'], floor: ['#c8c2b4', '#aaa496'] },
  { id: 'lunch', name: '점심 먹고 나른한 영업팀', wall: ['#e8e2cc', '#d4ccb2'], floor: ['#9aa4ac', '#808a92'] },
  { id: 'night', name: '야근하는 개발팀', wall: ['#5a5e72', '#464a5c'], floor: ['#3e4250', '#30333e'] },
  { id: 'party', name: '송년회 무대', wall: ['#5a1e26', '#40141a'], floor: ['#4a3a34', '#382a26'] }
];
const JKR_NAMES = { '02': '김병살', '03': '싱유', '04': '목츄리', '05': '라무', '06': '메루', '07': '김쿼카', '08': '한아련', '09': '이투', '10': '모나양' };
const JKR_BAG = { map: -1, staff: -1 };
G.joke = { id: 'joke', name: '아재개그 피하기', cmd: '날아오는 아재개그를 전부 피하라', hint: '마우스나 ← → 로 이동 · 개그 10개를 버티면 통과 · 맞으면 실패', boss: '김사원, 내가 재밌는 얘기 하나 해줄까?', time: 20, need: 9.2,
  setup(root, c) {
    const TST = window.__jokeTest || null, W = 852, H = 548, need = 10, FY = H - 14, HY = 78, gap = c.relax ? 1.1 : 0.74, sp = c.relax ? 250 : 365;
    const STAFF = ['02', '03', '04', '05', '06', '07', '08', '09', '10'];
    let si = TST && TST.staff != null ? Math.max(0, STAFF.indexOf(String(TST.staff))) : Math.floor(Math.random() * 9); if (!(TST && TST.staff != null) && si === JKR_BAG.staff) si = (si + 1 + Math.floor(Math.random() * 8)) % 9; JKR_BAG.staff = si;
    let mi = TST && TST.map != null ? Math.max(0, JKR_MAPS.findIndex((m, i) => m.id === TST.map || i === TST.map)) : Math.floor(Math.random() * 5); if (!(TST && TST.map != null) && mi === JKR_BAG.map) mi = (mi + 1 + Math.floor(Math.random() * 4)) % 5; JKR_BAG.map = mi;
    const sid = STAFF[si], M = JKR_MAPS[mi], NAME = JKR_NAMES[sid] || '김사원'; let PARTS = null; staffParts(sid, 232, p => { PARTS = p; });
    let sd = TST && TST.seed ? TST.seed : 0; const R = sd ? () => { sd = (sd * 16807) % 2147483647; return (sd - 1) / 2147483646; } : Math.random; if (sd) for (let k = 0; k < 4; k++) R();
    const jokes = JKR_JOKES.slice(); for (let i = jokes.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [jokes[i], jokes[j]] = [jokes[j], jokes[i]]; }
    const FACES = {}; for (const f of ['smug', 'idle', 'down', 'shock']) { const im = new Image(); im.src = BOSS_FACE[f] || BOSS_FACE.idle; FACES[f] = im; }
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
    let ds = 7 + mi * 53; const rr = () => { ds = (ds * 16807) % 2147483647; return (ds - 1) / 2147483646; };
    if (!document.getElementById('jq-css')) document.head.append(h('style', { id: 'jq-css' }, `
.jq{position:absolute;inset:0;overflow:hidden;background:#2a2620;font-family:'Galmuri11','Galmuri Display',sans-serif;user-select:none;-webkit-user-select:none;touch-action:none;color:#fff}
.jq-cv{position:absolute;left:0;top:0;width:100%;height:100%;display:block;cursor:crosshair}
.jq-tag{position:absolute;left:12px;top:10px;padding:5px 10px;border-radius:8px;background:rgba(16,14,12,.74);box-shadow:0 0 0 2px rgba(255,255,255,.14) inset;font-size:12px;line-height:1.3;pointer-events:none}
.jq-tag b{display:block;font-size:15px;color:#ffd36b}
.jq-hud{position:absolute;right:12px;top:10px;padding:7px 12px;border-radius:8px;background:rgba(16,14,12,.74);box-shadow:0 0 0 2px rgba(255,255,255,.14) inset;font-size:13px;pointer-events:none}
.jq-hud b{font-size:19px;color:#ffe08a;margin:0 2px}
.jq-tip{position:absolute;left:50%;bottom:8px;transform:translateX(-50%);margin:0;padding:4px 12px;border-radius:8px;background:rgba(16,14,12,.6);font-size:12px;white-space:nowrap;pointer-events:none}
`));
    root.classList.add('jq');
    const cv = h('canvas', { class: 'jq-cv', width: W * 2, height: H * 2 }), g = cv.getContext('2d');
    const nB = h('b', null, '0'), hud = h('div', { class: 'jq-hud' }, '버틴 개그 ', nB, ` / ${need}`);
    root.append(cv, h('div', { class: 'jq-tag' }, h('b', null, M.name), '지부장의 아재개그를 피하라'), hud, h('p', { class: 'jq-tip' }, '마우스 · ← → 로 피하기 · 웃으면 끝'));
    const mk = (w, hh) => { const k = document.createElement('canvas'); k.width = Math.ceil(w * 2); k.height = Math.ceil(hh * 2); const q = k.getContext('2d'); q.scale(2, 2); return [k, q]; };
    const F = (q, px, wt) => { q.font = `${wt || 700} ${px}px 'Galmuri11',sans-serif`; };
    const CT = 166;   // 뒤쪽 탁자 · 칸막이 · 무대 윗면(지부장 아랫몸을 가림)

    /* ---------- 배경(벽 · 소품 · 바닥) ---------- */
    const [bgC, q] = mk(W, H); {
      const wg = q.createLinearGradient(0, 0, 0, CT); wg.addColorStop(0, M.wall[0]); wg.addColorStop(1, M.wall[1]); q.fillStyle = wg; q.fillRect(0, 0, W, CT + 40);
      const fg = q.createLinearGradient(0, 206, 0, H); fg.addColorStop(0, M.floor[0]); fg.addColorStop(1, M.floor[1]); q.fillStyle = fg; q.fillRect(0, 206, W, H - 206);
      q.strokeStyle = 'rgba(0,0,0,.08)'; q.lineWidth = 1; for (let k = -14; k < 28; k++) { q.beginPath(); q.moveTo(426 + k * 44, 206); q.lineTo(426 + k * 96, H); q.stroke(); } for (let y = 226, s = 20; y < H; y += s, s *= 1.16) { q.beginPath(); q.moveTo(0, y); q.lineTo(W, y); q.stroke(); }
      const win = (x, y, w, hh, night) => { q.fillStyle = '#6a6258'; q.fillRect(x - 5, y - 5, w + 10, hh + 10); const sg = q.createLinearGradient(0, y, 0, y + hh); if (night) { sg.addColorStop(0, '#141a34'); sg.addColorStop(1, '#2a2a52'); } else { sg.addColorStop(0, '#9cc8ee'); sg.addColorStop(1, '#d8ecf6'); } q.fillStyle = sg; q.fillRect(x, y, w, hh);
        q.save(); q.beginPath(); q.rect(x, y, w, hh); q.clip(); q.fillStyle = night ? 'rgba(10,12,26,.9)' : 'rgba(120,140,160,.55)'; for (let k = 0; k < w / 18; k++) { const bh = 20 + rr() * hh * .6; q.fillRect(x + k * 18 + rr() * 5, y + hh - bh, 12 + rr() * 8, bh); }
        if (night) { q.fillStyle = 'rgba(255,220,140,.85)'; for (let k = 0; k < w / 6; k++) q.fillRect(x + rr() * w, y + hh * .4 + rr() * hh * .6, 2, 2); } q.restore(); q.fillStyle = '#e8e2d6'; q.fillRect(x + w / 2 - 2, y, 4, hh); };
      const shelfDesk = (x0, x1, night) => { for (let x = x0; x < x1; x += 70) { q.fillStyle = '#2a2d34'; q.fillRect(x + 18, CT - 30, 34, 26); q.fillStyle = night ? '#4a7ab8' : '#5a7a9a'; q.fillRect(x + 21, CT - 27, 28, 19); if (night) { q.fillStyle = 'rgba(120,180,255,.1)'; q.beginPath(); q.ellipse(x + 35, CT - 16, 24, 14, 0, 0, 7); q.fill(); } q.fillStyle = '#3a3d44'; q.fillRect(x + 32, CT - 4, 6, 4); } };
      if (M.id === 'meeting') {
        q.fillStyle = '#fbfbf6'; q.fillRect(48, 24, 230, 120); q.strokeStyle = '#8a8e96'; q.lineWidth = 4; q.strokeRect(48, 24, 230, 120); q.fillStyle = '#8a8e96'; q.fillRect(60, 144, 206, 5);
        F(q, 15, 900); q.fillStyle = '#2a4aa8'; q.textAlign = 'left'; q.textBaseline = 'middle'; q.fillText('주간 회의', 64, 46); F(q, 10, 700); q.fillStyle = '#4a4a4a'; q.fillText('1. 지난주 실적', 66, 72); q.fillText('2. 이번 주 목표', 66, 90); q.fillText('3. 지부장님 말씀', 66, 108);
        q.strokeStyle = '#c8402f'; q.lineWidth = 2; q.beginPath(); q.ellipse(128, 108, 66, 10, 0, 0, 7); q.stroke(); q.fillStyle = '#c8402f'; F(q, 9, 700); q.fillText('(길어짐 주의)', 200, 126);
        win(560, 26, 240, 118, false); q.fillStyle = 'rgba(255,255,255,.55)'; for (let k = 0; k < 9; k++) q.fillRect(560, 30 + k * 12, 240, 3);
        q.fillStyle = '#2a2a2a'; q.beginPath(); q.arc(420, 104, 20, 0, 7); q.fill(); q.fillStyle = '#fffdf6'; q.beginPath(); q.arc(420, 104, 16, 0, 7); q.fill(); q.strokeStyle = '#2a2a2a'; q.lineWidth = 2; q.beginPath(); q.moveTo(420, 104); q.lineTo(420, 92); q.moveTo(420, 104); q.lineTo(428, 106); q.stroke();
      } else if (M.id === 'pantry') {
        q.fillStyle = '#f4f2ec'; for (let k = 0; k < 4; k++) { q.fillRect(40 + k * 72, 20, 66, 62); q.fillStyle = '#c8c4b8'; q.fillRect(68 + k * 72, 46, 10, 3); q.fillStyle = '#f4f2ec'; } q.fillStyle = 'rgba(0,0,0,.12)'; q.fillRect(40, 82, 282, 4);
        q.fillStyle = '#3a3a40'; q.fillRect(360, 74, 70, 92); q.fillStyle = '#56565e'; q.fillRect(368, 82, 54, 30); q.fillStyle = '#8ad0ff'; q.fillRect(374, 88, 22, 8); q.fillStyle = '#c8402f'; q.beginPath(); q.arc(410, 96, 4, 0, 7); q.fill(); q.fillStyle = '#20202a'; q.fillRect(382, 124, 26, 30); q.fillStyle = '#fff'; q.fillRect(386, 140, 18, 14);
        q.fillStyle = '#d8dde0'; q.fillRect(660, 20, 120, 146); q.fillStyle = '#c0c6ca'; q.fillRect(660, 86, 120, 3); q.fillStyle = '#8a9096'; q.fillRect(668, 40, 4, 34); q.fillRect(668, 100, 4, 44); q.fillStyle = '#ffd166'; q.fillRect(700, 34, 26, 20); q.fillStyle = '#7ad07a'; q.fillRect(734, 40, 20, 16);
        q.fillStyle = '#2a6a4a'; q.fillRect(470, 28, 120, 30); q.fillStyle = '#fff'; F(q, 14, 900); q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText('탕비실', 530, 43.5);
        q.fillStyle = '#fffdf6'; q.fillRect(480, 76, 100, 62); q.fillStyle = '#3a3a3a'; F(q, 9, 700); q.fillText('컵은 쓰고 바로 씻기', 530, 92); q.fillText('커피 믹스는 1인 2개', 530, 108); q.fillStyle = '#c8402f'; q.fillText('- 총무팀 -', 530, 126);
      } else if (M.id === 'lunch') {
        win(40, 22, 200, 100, false); win(612, 22, 200, 100, false); q.fillStyle = '#fff4c8'; q.globalAlpha = .25; q.fillRect(40, 22, 200, 100); q.fillRect(612, 22, 200, 100); q.globalAlpha = 1;
        q.fillStyle = '#fffdf6'; q.fillRect(300, 92, 250, 30); q.strokeStyle = '#c8402f'; q.lineWidth = 3; q.strokeRect(300, 92, 250, 30); q.fillStyle = '#c8402f'; F(q, 13, 900); q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText('이번 달 목표 달성!', 425, 107.5);
        q.fillStyle = '#5a8a4a'; for (const px of [270, 580]) { q.beginPath(); q.ellipse(px, 118, 18, 26, 0, 0, 7); q.fill(); q.fillStyle = '#8a5a3a'; q.fillRect(px - 10, 136, 20, 30); q.fillStyle = '#5a8a4a'; }
        shelfDesk(20, 840, false);
      } else if (M.id === 'night') {
        win(30, 20, 250, 110, true); win(572, 20, 250, 110, true);
        q.fillStyle = '#2a2a2a'; q.beginPath(); q.arc(426, 88, 22, 0, 7); q.fill(); q.fillStyle = '#d8d4c8'; q.beginPath(); q.arc(426, 88, 18, 0, 7); q.fill(); q.strokeStyle = '#2a2a2a'; q.lineWidth = 2; q.beginPath(); q.moveTo(426, 88); q.lineTo(430, 76); q.moveTo(426, 88); q.lineTo(426, 72); q.stroke();
        F(q, 10, 900); q.fillStyle = '#c8c4d8'; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText('오후 10시 58분', 426, 122);
        shelfDesk(20, 840, true);
      } else {
        for (let x = 0; x < W; x += 28) { const cg = q.createLinearGradient(x, 0, x + 28, 0); cg.addColorStop(0, '#7a1e28'); cg.addColorStop(.5, '#a8323e'); cg.addColorStop(1, '#6a1820'); q.fillStyle = cg; q.fillRect(x, 0, 28, CT); }
        q.fillStyle = '#e8c060'; q.fillRect(180, 18, 492, 42); q.fillStyle = '#3a1a10'; q.fillRect(184, 22, 484, 34); q.fillStyle = '#ffe08a'; F(q, 18, 900); q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText('지력상사 송년회', 426, 40);
        for (let k = 0; k < 13; k++) { q.fillStyle = ['#ffd166', '#ff7a8a', '#8ad0ff', '#9be8a8'][k % 4]; q.beginPath(); q.arc(70 + k * 59, 76 + (k % 2) * 8, 6, 0, 7); q.fill(); }
        q.fillStyle = 'rgba(255,240,190,.13)'; for (const sx of [180, 672]) { q.beginPath(); q.moveTo(sx - 12, 0); q.lineTo(sx + 12, 0); q.lineTo(426 + (sx - 426) * .2 + 90, CT); q.lineTo(426 + (sx - 426) * .2 - 90, CT); q.fill(); }
      }
      /* 뒤쪽 가림막(지부장 아랫몸) */
      if (M.id === 'meeting') { q.fillStyle = 'rgba(0,0,0,.22)'; q.fillRect(30, CT + 40, 792, 8); const tg = q.createLinearGradient(0, CT, 0, CT + 14); tg.addColorStop(0, '#a87a4e'); tg.addColorStop(1, '#8a5e36'); q.fillStyle = tg; q.fillRect(20, CT, 812, 14); q.fillStyle = '#74492a'; q.fillRect(30, CT + 14, 792, 26);
        for (let k = 0; k < 7; k++) { q.fillStyle = '#fffdf6'; q.fillRect(70 + k * 108, CT + 2, 34, 9); q.fillStyle = '#c8c4b8'; q.fillRect(70 + k * 108, CT + 9, 34, 2); } }
      else if (M.id === 'pantry') { q.fillStyle = 'rgba(0,0,0,.2)'; q.fillRect(0, CT + 40, W, 8); q.fillStyle = '#e8e6e0'; q.fillRect(0, CT, W, 12); q.fillStyle = '#9aa6ae'; q.fillRect(0, CT + 12, W, 28); q.fillStyle = 'rgba(0,0,0,.12)'; for (let x = 0; x < W; x += 106) q.fillRect(x, CT + 12, 2, 28); q.fillStyle = '#d0d4d8'; for (let x = 40; x < W; x += 106) q.fillRect(x, CT + 22, 26, 3);
        q.fillStyle = '#fff'; q.fillRect(140, CT - 16, 14, 16); q.fillStyle = '#c8402f'; q.fillRect(140, CT - 10, 14, 3); q.fillStyle = '#6b3f22'; q.fillRect(600, CT - 14, 30, 14); }
      else if (M.id === 'party') { q.fillStyle = 'rgba(0,0,0,.3)'; q.fillRect(0, CT + 40, W, 8); q.fillStyle = '#6a4a32'; q.fillRect(0, CT, W, 10); q.fillStyle = '#3a2a1e'; q.fillRect(0, CT + 10, W, 30); for (let x = 16; x < W; x += 40) { q.fillStyle = 'rgba(255,220,140,.85)'; q.beginPath(); q.arc(x, CT + 25, 3, 0, 7); q.fill(); } }
      else { const night = M.id === 'night'; q.fillStyle = 'rgba(0,0,0,.2)'; q.fillRect(0, CT + 40, W, 8); q.fillStyle = night ? '#4a5266' : '#8a9aa8'; q.fillRect(0, CT, W, 40); q.fillStyle = 'rgba(255,255,255,.14)'; q.fillRect(0, CT, W, 4); q.fillStyle = 'rgba(0,0,0,.12)'; for (let x = 70; x < W; x += 140) q.fillRect(x, CT + 4, 2, 36); }
      /* 앞쪽 통로 깔개 */
      q.fillStyle = 'rgba(0,0,0,.1)'; q.fillRect(0, H - 76, W, 76); q.fillStyle = 'rgba(255,255,255,.06)'; q.fillRect(0, H - 76, W, 2);
    }

    /* ---------- 상태(원래 식) ---------- */
    let t = 0, acc = 0.1, n = 0, passed = 0, st = 'play', endT = 0, pop = null, x = W / 2, tx = W / 2, walkT = 0, telling = 0, hitT = 0; const keys = {}, shots = [], fx = [];
    let curQ = '흠흠, 잘 듣게.';
    const toX = e => { const r = cv.getBoundingClientRect(); return (e.clientX - r.left) / r.width * W; };
    c.on(cv, 'pointermove', e => { tx = clamp(toX(e), 32, W - 32); });
    c.on(cv, 'pointerdown', e => { e.preventDefault(); tx = clamp(toX(e), 32, W - 32); });
    const KM = { ArrowLeft: 'L', KeyA: 'L', ArrowRight: 'R', KeyD: 'R' };
    c.on(window, 'keydown', e => { if (KM[e.code]) { keys[KM[e.code]] = true; e.preventDefault(); } });
    c.on(window, 'keyup', e => { if (KM[e.code]) keys[KM[e.code]] = false; });
    c.on(window, 'blur', () => { keys.L = keys.R = false; });
    const say = (s, col, px, py, big) => { pop = { s, col, x: px, y: py, t: 0, big }; };
    const bossX = () => W / 2 + Math.sin(t * 1.3) * 250;
    window.__toegun.joke = { st: () => ({ t: +t.toFixed(3), st, x: +x.toFixed(1), tx: +tx.toFixed(1), passed, n, need, bx: +bossX().toFixed(1), gap, sp, shots: shots.filter(s => !s.dead).map(s => ({ x: +s.x.toFixed(1), y: +s.y.toFixed(1), w: s.w, vx: +s.vx.toFixed(1), vy: +s.vy.toFixed(1) })), map: M.id, staff: sid }) };
    c.cleanup(() => { window.__jokeLast = { st, passed, n, t: +t.toFixed(2), map: M.id, staff: sid, hitBy: hitBy || null }; delete window.__toegun.joke; });
    let hitBy = null;

    /* 말풍선(던지는 개그) — 한 번 구워 둠: 폭은 원래 판정처럼 글자 폭 + 34 */
    const bake = s => { F(g, 20, 900); const w = Math.round(g.measureText(s).width + 34), hh = 40; const [k, b] = mk(w + 8, hh + 8);
      b.fillStyle = 'rgba(0,0,0,.25)'; b.beginPath(); b.roundRect(5, 7, w, hh, 14); b.fill(); b.fillStyle = '#241c1a'; b.beginPath(); b.roundRect(1, 1, w, hh, 14); b.fill(); b.fillStyle = '#ffd166'; b.beginPath(); b.roundRect(4, 4, w - 6, hh - 6, 11); b.fill(); b.fillStyle = 'rgba(255,255,255,.45)'; b.fillRect(12, 7, w - 26, 3);
      F(b, 20, 900); b.fillStyle = '#241c1a'; b.textAlign = 'center'; b.textBaseline = 'middle'; b.fillText(s, 1 + w / 2, 2 + hh / 2); return { k, w }; };

    const drawBoss = (bx, face) => { const step = st === 'play' ? Math.round(Math.abs(Math.sin(t * 6)) * 2) : 0, hy = HY - step, lean = telling > 0 ? -3 : 0;
      const bu = bustOf(FACES[face], face, 100, 96); if (bu) g.drawImage(bu.c, bx - 50 - bu.x, hy - 50, bu.w, bu.h); const SH = bu ? bu.shirt : '#435694';
      /* 말할 때 한 손을 들어 올림(무대에선 마이크) — 소매는 셔츠 색 */
      if (telling > 0 || M.id === 'party') { g.fillStyle = SH; g.strokeStyle = '#1d1b22'; g.lineWidth = 2; g.beginPath(); g.roundRect(bx + 42, hy + 30 + lean, 18, 58, 7); g.fill(); g.stroke(); g.fillStyle = '#f0c8a0'; g.beginPath(); g.arc(bx + 51, hy + 26 + lean, 8, 0, 7); g.fill(); g.stroke();
        if (M.id === 'party') { g.fillStyle = '#2a2a2a'; g.fillRect(bx + 47, hy + 4 + lean, 8, 24); g.fillStyle = '#8a8e96'; g.beginPath(); g.arc(bx + 51, hy + 2 + lean, 8, 0, 7); g.fill(); g.fillStyle = '#f0c8a0'; g.beginPath(); g.arc(bx + 51, hy + 26 + lean, 8, 0, 7); g.fill(); } } };
    const qBubble = (bx, s) => { F(g, 15, 900); const w = Math.round(g.measureText(s).width + 28), hh = 32, right = bx < W - 64 - w - 10, x0 = right ? bx + 58 : bx - 58 - w, y0 = 14;
      g.fillStyle = '#241c1a'; g.beginPath(); g.roundRect(x0 - 3, y0 - 3, w + 6, hh + 6, 12); g.fill(); g.fillStyle = '#fffdf6'; g.beginPath(); g.roundRect(x0, y0, w, hh, 10); g.fill();
      const ax = right ? x0 + 6 : x0 + w - 6; g.beginPath(); g.moveTo(ax, y0 + hh - 10); g.lineTo(right ? bx + 40 : bx - 40, HY - 14); g.lineTo(ax + (right ? 16 : -16), y0 + hh - 2); g.fill();
      g.fillStyle = '#241c1a'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(s, x0 + w / 2, y0 + hh / 2 + 1); };

    c.frame(dt => {
      if (st === 'play') {
        t += dt; acc += dt; telling = Math.max(0, telling - dt);
        tx = clamp(tx + ((keys.R ? 1 : 0) - (keys.L ? 1 : 0)) * 460 * dt, 32, W - 32); const ox = x; x += (tx - x) * Math.min(1, dt * 12); if (Math.abs(x - ox) > 40 * dt) walkT += dt;
        const bx = bossX();
        if (n < need && acc > gap) {
          acc = 0; const j = jokes[n % jokes.length]; n++; curQ = j[0]; telling = .45;
          const b = bake(j[1]), dx = x - bx, dy = H - 70 - 190, d = Math.hypot(dx, dy);
          shots.push({ j, b, x: bx, y: 190, vx: dx / d * sp, vy: dy / d * sp, w: b.w, age: 0 });
          tone(300 + n * 30, .06, 'square', .04);
        }
        for (const sh of shots) {
          if (sh.dead) continue;
          sh.x += sh.vx * dt; sh.y += sh.vy * dt; sh.age += dt;
          if (Math.abs(sh.x - x) < sh.w / 2 + 14 && sh.y + 20 > H - 110 && sh.y - 20 < H - 12) { hitBy = sh.j[1]; sh.dead = true; st = 'bad'; endT = 0; c.pause(true); sfx.tap(); tone(520, .08, 'square', .05); c.after(120, () => tone(620, .08, 'square', .05)); c.after(240, () => tone(740, .12, 'square', .05));
            say('ㅋㅋㅋㅋ', '#ffd166', clamp(x, 90, W - 90), FY - 210); c.after(1000, () => c.fail(`“${sh.j[0]} ${sh.j[1]}”\n아재개그에 맞아 웃음이 터졌습니다. 지부장이 2절을 시작합니다.`)); break; }
          if (!sh.froze && sh.y > H - 24) { sh.froze = true; for (let k = 0; k < 7; k++) fx.push({ x: sh.x + (R() - .5) * sh.w * .8, y: H - 26, vx: (R() - .5) * 120, vy: -60 - R() * 90, t: 0, s: 3 + R() * 3 }); fx.push({ x: sh.x, y: H - 40, txt: '썰렁~', t: 0 }); tone(1400, .05, 'sine', .025); }
          if (sh.y > H + 30) { sh.dead = true; passed++; nB.textContent = String(passed); if (passed >= need) { st = 'won'; endT = 0; c.pause(true); sfx.ok(); say('하나도 안 웃었다!', '#ffe08a', 426, 300, 1); c.after(1000, () => c.win()); break; } }
        }
      } else endT += dt;

      g.setTransform(2, 0, 0, 2, 0, 0); g.drawImage(bgC, 0, 0, W, H);
      const bx = bossX();
      /* 지부장은 뒤쪽 가림막 뒤에서 걷기 — 몸 아래는 가림막이 덮음 */
      g.save(); g.beginPath(); g.rect(0, 0, W, CT); g.clip(); drawBoss(bx, st === 'won' ? 'down' : st === 'bad' ? 'smug' : telling > 0 ? 'smug' : 'idle'); g.restore();
      if (st === 'play' || st === 'bad') qBubble(bx, curQ); else if (st === 'won') qBubble(bx, '…다들 왜 안 웃나?');
      /* 던진 개그 */
      for (const sh of shots) { if (sh.dead && !(st === 'bad' && sh.j[1] === hitBy)) continue; if (sh.y > H + 30) continue;
        const sc = Math.min(1, .45 + sh.age * 2.2), w = sh.b.k.width / 2 * sc, hh = sh.b.k.height / 2 * sc;
        if (sc >= 1) { g.strokeStyle = 'rgba(255,240,190,.55)'; g.lineWidth = 3; g.lineCap = 'round'; const sp2 = Math.hypot(sh.vx, sh.vy), ux = sh.vx / sp2, uy = sh.vy / sp2; for (let k = -1; k <= 1; k++) { const px = sh.x - ux * (26 + Math.abs(k) * 8) - uy * k * 12, py = sh.y - uy * (26 + Math.abs(k) * 8) + ux * k * 12; g.beginPath(); g.moveTo(px, py); g.lineTo(px - ux * 22, py - uy * 22); g.stroke(); } }
        g.drawImage(sh.b.k, Math.round(sh.x - w / 2), Math.round(sh.y - hh / 2), w, hh); }
      /* 나 */
      if (PARTS) { const walk = st === 'play' && Math.abs(tx - x) > 2, ph = Math.floor(walkT * 10) % 2, shake = st === 'bad' ? (Math.floor(endT * 30) % 2 ? 2 : -2) : 0, jump = st === 'won' ? -Math.round(Math.abs(Math.sin(endT * 9)) * 10) : 0;
        g.fillStyle = 'rgba(0,0,0,.25)'; g.beginPath(); g.ellipse(x, FY + 2, 26, 7, 0, 0, 7); g.fill();
        g.setTransform(1, 0, 0, 1, 0, 0); const ox = Math.round(x * 2) + shake * 2, oy = Math.round((FY + jump) * 2), a = walk ? (ph ? -4 : 0) : 0, b = walk ? (ph ? 0 : -4) : 0, bob = walk && ph ? -2 : 0;
        g.drawImage(PARTS.l.c, ox + PARTS.l.x, oy + PARTS.l.y + a); g.drawImage(PARTS.r.c, ox + PARTS.r.x, oy + PARTS.r.y + b); g.drawImage(PARTS.u.c, ox + PARTS.u.x, oy + PARTS.u.y + bob); g.setTransform(2, 0, 0, 2, 0, 0);
        if (st === 'won') { F(g, 22, 900); g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 5; g.strokeStyle = '#111'; g.strokeText('휴~', x + 46, FY - 122); g.fillStyle = '#cfe8ff'; g.fillText('휴~', x + 46, FY - 122); } }
      if (st === 'bad') for (const sh of shots) if (sh.j[1] === hitBy) { const w = sh.b.k.width / 2, hh = sh.b.k.height / 2; g.drawImage(sh.b.k, Math.round(sh.x - w / 2), Math.round(sh.y - hh / 2), w, hh); }
      /* 썰렁 조각 */
      for (let i = fx.length - 1; i >= 0; i--) { const p = fx[i]; p.t += dt; if (p.t > .8) { fx.splice(i, 1); continue; } g.globalAlpha = 1 - p.t / .8;
        if (p.txt) { F(g, 13, 900); g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 4; g.strokeStyle = 'rgba(20,30,50,.8)'; g.strokeText(p.txt, p.x, p.y - p.t * 30); g.fillStyle = '#cfe8ff'; g.fillText(p.txt, p.x, p.y - p.t * 30); }
        else { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 260 * dt; g.fillStyle = '#e4f4ff'; g.fillRect(Math.round(p.x - p.s / 2), Math.round(p.y - p.s / 2), Math.round(p.s), Math.round(p.s)); } g.globalAlpha = 1; }
      if (pop) { pop.t += dt; F(g, pop.big ? 34 : 28, 900); g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 6; g.strokeStyle = '#141210'; const yy = pop.y - Math.min(10, pop.t * 30); g.strokeText(pop.s, pop.x, yy); g.fillStyle = pop.col; g.fillText(pop.s, pop.x, yy); }
      g.textAlign = 'left';
    });
  } };