/* ==== 지부장 술래잡기(chase) v8.6.1 — 5시 59분 사무실(3/4 시점) · 벽시계 · 책상 5개 · 지부장(BOSS_FACE 원형 그대로) · 경비원 2명(코드 그림) · 도망치는 직원 9명 중 무작위(사용자 전신 그림) ==== */
/* 원래 좌표 × 4: 10초(완화 8초) 버티면 성공, 지부장 176+6.4t px/s, 나 272 px/s, 발끝 거리 32px 안이면 잡힘, 책상 충돌 상자 그대로. v8.6.1(사용자 요청): 두 번째 술래를 경비원으로 — 4.5초 경비실 경비원 160+6.4t, 8초 보안실 경비원 150+6.4t(완화: 6초에 경비원 1명) */
const CHZ_MAPS = [
  { id: 'sunset', name: '노을 지는 3층 사무실', wall: ['#d8cbb4', '#c4b498'], floor: ['#b9a88c', '#ad9c80'], desk: ['#d9b98a', '#b8925e'], sky: ['#f6a65a', '#c8607a'], fx: 0 },
  { id: 'rain', name: '비 오는 날 사무실', wall: ['#c4ccd0', '#aab4ba'], floor: ['#8e9aa2', '#84909a'], desk: ['#c8c2b4', '#a8a090'], sky: ['#6a7a8a', '#4a5866'], fx: 1 },
  { id: 'snow', name: '첫눈 오는 사무실', wall: ['#dcd6cc', '#c8c0b2'], floor: ['#a8b4b0', '#9ca8a4'], desk: ['#e2c394', '#c49e6a'], sky: ['#9ab0c8', '#6a809a'], fx: 2 },
  { id: 'close', name: '월말 마감 사무실', wall: ['#cfc9bd', '#b9b2a4'], floor: ['#9a8f80', '#8e8374'], desk: ['#b88a5a', '#966a40'], sky: ['#e8b070', '#a86a60'], fx: 3 },
  { id: 'friday', name: '불금 오후 사무실', wall: ['#d6cce0', '#c0b4cc'], floor: ['#a89cb4', '#9c90a8'], desk: ['#ecd6ac', '#cfb07a'], sky: ['#f4b86a', '#d06a8a'], fx: 4 }
];
const CHZ_BAG = { map: -1, staff: -1 };
add({ id: 'chase', name: '지부장 술래잡기', cmd: '6시 정각까지 지부장에게 잡히지 마라', hint: '방향키 · WASD로 도망 (가려는 곳을 누르고 있어도 됩니다) · 책상을 사이에 두면 유리', boss: '김사원! 잠깐 얘기 좀 하지! 거기 서!', time: 14, need: 10, lv: 2, icon: '🏃',
  setup(root, c) {
    const TST = window.__chaseTest || null, W = 852, H = 548, T = c.relax ? 8 : 10, X0 = 24, X1 = 828, Y0 = 112, Y1 = 528, PSP = 272, CATCH = 32;
    const desks = [[46, 44], [150, 44], [98, 74], [46, 104], [150, 104]].map(([x, y]) => ({ x: x * 4, y: y * 4, w: 64, h: 36 }));
    const blocked = (nx, ny) => nx < X0 || nx > X1 || ny < Y0 || ny > Y1 || desks.some(d => nx > d.x - 16 && nx < d.x + d.w + 16 && ny > d.y - 4 && ny < d.y + d.h + 28);
    const STAFF = ['02', '03', '04', '05', '06', '07', '08', '09', '10'];
    let si = TST && TST.staff != null ? Math.max(0, STAFF.indexOf(String(TST.staff))) : Math.floor(Math.random() * 9); if (!(TST && TST.staff != null) && si === CHZ_BAG.staff) si = (si + 1 + Math.floor(Math.random() * 8)) % 9; CHZ_BAG.staff = si;
    let mi = TST && TST.map != null ? Math.max(0, CHZ_MAPS.findIndex((m, i) => m.id === TST.map || i === TST.map)) : Math.floor(Math.random() * 5); if (!(TST && TST.map != null) && mi === CHZ_BAG.map) mi = (mi + 1 + Math.floor(Math.random() * 4)) % 5; CHZ_BAG.map = mi;
    const sid = STAFF[si], M = CHZ_MAPS[mi], PARTS = {}; staffParts(sid, 160, p => { PARTS.me = p; });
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
    let ds = 7 + mi * 61; const rr = () => { ds = (ds * 16807) % 2147483647; return (ds - 1) / 2147483646; };
    if (!document.getElementById('cz-css')) document.head.append(h('style', { id: 'cz-css' }, `
.cz{position:absolute;inset:0;overflow:hidden;background:#2a2620;font-family:'Galmuri11','Galmuri Display',sans-serif;user-select:none;-webkit-user-select:none;touch-action:none;color:#fff}
.cz-cv{position:absolute;left:0;top:0;width:100%;height:100%;display:block}
.cz-tag{position:absolute;left:12px;top:10px;padding:5px 10px;border-radius:8px;background:rgba(16,14,12,.74);box-shadow:0 0 0 2px rgba(255,255,255,.14) inset;font-size:12px;line-height:1.3;pointer-events:none}
.cz-tag b{display:block;font-size:15px;color:#ffd36b}
.cz-hud{position:absolute;right:12px;top:10px;padding:7px 12px;border-radius:8px;background:rgba(16,14,12,.74);box-shadow:0 0 0 2px rgba(255,255,255,.14) inset;font-size:13px;pointer-events:none}
.cz-hud b{font-size:19px;color:#ffe08a;margin:0 2px}
`));
    root.classList.add('cz');
    const cv = h('canvas', { class: 'cz-cv', width: W * 2, height: H * 2 }), g = cv.getContext('2d');
    const nB = h('b', null, T.toFixed(1)), hud = h('div', { class: 'cz-hud' }, '6시까지 ', nB, '초');
    root.append(cv, h('div', { class: 'cz-tag' }, h('b', null, M.name), '6시 정각까지 도망'), hud);
    const mk = (w, hh) => { const k = document.createElement('canvas'); k.width = w * 2; k.height = hh * 2; const q = k.getContext('2d'); q.scale(2, 2); return [k, q]; };
    const F = (q, px, wt) => { q.font = `${wt || 700} ${px}px 'Galmuri11',sans-serif`; };

    /* ---------- 배경(벽 · 창 · 문 · 바닥) ---------- */
    const WIN = [[120, 22], [524, 22], [664, 22]];
    const [bgC, q] = mk(W, H); {
      const wg = q.createLinearGradient(0, 0, 0, 104); wg.addColorStop(0, M.wall[0]); wg.addColorStop(1, M.wall[1]); q.fillStyle = wg; q.fillRect(0, 0, W, 104);
      for (const [wx, wy] of WIN) { const sg = q.createLinearGradient(0, wy, 0, wy + 56); sg.addColorStop(0, M.sky[0]); sg.addColorStop(1, M.sky[1]); q.fillStyle = '#6a6258'; q.fillRect(wx - 4, wy - 4, 104, 64); q.fillStyle = sg; q.fillRect(wx, wy, 96, 56);
        q.save(); q.beginPath(); q.rect(wx, wy, 96, 56); q.clip(); q.fillStyle = 'rgba(30,30,40,.45)'; for (let k = 0; k < 6; k++) { const bw = 10 + rr() * 14, bh = 14 + rr() * 30; q.fillRect(wx + k * 16 + rr() * 4, wy + 56 - bh, bw, bh); }
        q.fillStyle = 'rgba(255,230,160,.5)'; for (let k = 0; k < 8; k++) q.fillRect(wx + 4 + rr() * 86, wy + 30 + rr() * 22, 2, 2); q.restore(); q.fillStyle = '#e8e2d6'; q.fillRect(wx + 46, wy, 4, 56); q.fillRect(wx, wy + 26, 96, 3); }
      /* 문 두 개: 지부장실(가운데) · 비서실(왼쪽) */
      const door = (x, label, col) => { q.fillStyle = 'rgba(0,0,0,.25)'; q.fillRect(x - 2, 30, 68, 76); q.fillStyle = col; q.fillRect(x, 32, 64, 74); q.fillStyle = 'rgba(255,255,255,.12)'; q.fillRect(x + 6, 40, 24, 58); q.fillRect(x + 34, 40, 24, 58); q.fillStyle = '#d8b25a'; q.beginPath(); q.arc(x + 54, 72, 3, 0, 7); q.fill();
        q.fillStyle = '#2a2a2a'; q.fillRect(x + 6, 14, 52, 14); q.fillStyle = '#ffe08a'; F(q, 9); q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText(label, x + 32, 21.5); };
      door(392, '지부장실', '#6a4226'); door(16, '경비실', '#3a4a6a'); door(772, '보안실', '#3a4a6a');
      q.fillStyle = 'rgba(0,0,0,.28)'; q.fillRect(0, 102, W, 6);
      const fg = q.createLinearGradient(0, 104, 0, H); fg.addColorStop(0, M.floor[0]); fg.addColorStop(1, M.floor[1]); q.fillStyle = fg; q.fillRect(0, 106, W, H - 106);
      q.strokeStyle = 'rgba(0,0,0,.06)'; q.lineWidth = 1; for (let x = 0; x <= W; x += 48) { q.beginPath(); q.moveTo(x, 106); q.lineTo(x, H); q.stroke(); } for (let y = 106; y <= H; y += 48) { q.beginPath(); q.moveTo(0, y); q.lineTo(W, y); q.stroke(); }
      /* 화분 · 복합기 · 정수기(벽 쪽, 길 막지 않음) */
      const plant = (x, y) => { q.fillStyle = 'rgba(0,0,0,.2)'; q.beginPath(); q.ellipse(x, y + 2, 14, 5, 0, 0, 7); q.fill(); q.fillStyle = '#8a5a3a'; q.fillRect(x - 10, y - 16, 20, 18); q.fillStyle = '#3f7a3a'; for (let k = 0; k < 7; k++) { q.beginPath(); q.ellipse(x + Math.cos(k * .9) * 10, y - 26 + Math.sin(k * 1.7) * 7, 9, 6, k, 0, 7); q.fill(); } };
      plant(96, 102);
      q.fillStyle = '#e8e8ea'; q.fillRect(312, 58, 48, 46); q.fillStyle = '#b8bcc4'; q.fillRect(312, 58, 48, 10); q.fillStyle = '#4a7ab0'; q.fillRect(344, 62, 10, 4); q.fillStyle = '#fff'; q.fillRect(320, 52, 32, 8); q.fillStyle = '#5a5e66'; F(q, 7); q.textAlign = 'center'; q.fillText('복합기', 336, 84);
      q.fillStyle = '#d8e8f4'; q.fillRect(476, 40, 24, 30); q.fillStyle = '#f2f2f2'; q.fillRect(472, 70, 32, 34); q.fillStyle = '#4a8ad0'; q.fillRect(480, 76, 6, 6); }

    /* 책상(3/4 시점, 충돌 상자 = 그림) — 미리 구움 */
    const deskImg = desks.map((d, n) => { const [k, s] = mk(112, 96); s.translate(8, 8); const close = M.fx === 3;
      s.fillStyle = 'rgba(0,0,0,.22)'; s.beginPath(); s.ellipse(48, 76, 50, 9, 0, 0, 7); s.fill();
      const top = s.createLinearGradient(0, 0, 0, 40); top.addColorStop(0, M.desk[0]); top.addColorStop(1, M.desk[1]); s.fillStyle = top; s.fillRect(0, 8, 96, 36); s.fillStyle = M.desk[1]; s.fillRect(0, 44, 96, 24); s.fillStyle = 'rgba(0,0,0,.18)'; s.fillRect(0, 44, 96, 24); s.fillStyle = 'rgba(0,0,0,.25)'; s.fillRect(4, 68, 6, 6); s.fillRect(86, 68, 6, 6);
      s.strokeStyle = 'rgba(0,0,0,.3)'; s.lineWidth = 1.2; s.strokeRect(.5, 8.5, 95, 59); s.fillStyle = 'rgba(255,255,255,.25)'; s.fillRect(0, 8, 96, 2);
      s.fillStyle = '#2a2d34'; s.fillRect(30, -6, 36, 24); s.fillStyle = n % 2 ? '#5a8ac0' : '#6a9a7a'; s.fillRect(33, -3, 30, 17); s.fillStyle = '#3a3d44'; s.fillRect(44, 18, 8, 6); s.fillStyle = '#e8eaee'; s.fillRect(32, 28, 32, 8);
      s.fillStyle = '#fff'; s.beginPath(); s.arc(80, 30, 5, 0, 7); s.fill(); s.fillStyle = '#6a3e22'; s.beginPath(); s.arc(80, 30, 3.2, 0, 7); s.fill();
      if (close) { for (let k = 0; k < 2; k++) { const hh = 14 + k * 8; s.fillStyle = '#fffdf6'; s.fillRect(6 + k * 4, 26 - hh, 20, hh); s.fillStyle = 'rgba(0,0,0,.15)'; for (let j = 0; j < hh; j += 3) s.fillRect(6 + k * 4, 26 - hh + j, 20, 1); } }
      else { s.fillStyle = '#fffdf6'; s.fillRect(8, 20, 16, 12); s.fillStyle = 'rgba(0,0,0,.18)'; s.fillRect(10, 23, 12, 1); s.fillRect(10, 26, 12, 1); }
      if (M.fx === 4 && n === 2) { s.fillStyle = '#ff7a9a'; s.beginPath(); s.ellipse(14, -16, 8, 10, 0, 0, 7); s.fill(); s.fillStyle = '#7ac0ff'; s.beginPath(); s.ellipse(26, -20, 8, 10, 0, 0, 7); s.fill(); s.strokeStyle = '#666'; s.lineWidth = 1; s.beginPath(); s.moveTo(14, -6); s.lineTo(18, 20); s.moveTo(26, -10); s.lineTo(20, 20); s.stroke(); }
      return { k, x: d.x - 24, y: d.y - 20, key: d.y + d.h + 28 }; });

    /* ---------- 상태 ---------- */
    let x = 424, y = 480, t = 0, st = 'play', endT = 0, pop = null, moving = false, fLeft = false, danger = 0, ptr = null; const keys = new Set();
    const ch = [{ who: 'boss', x: 424, y: 136, sp: 176 }];
    const say = (s, col, px, py, big) => { pop = { s, col, x: px, y: py, t: 0, big }; };
    const toStage = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * W / r.width, (e.clientY - r.top) * H / r.height]; };
    c.on(cv, 'pointerdown', e => { e.preventDefault(); try { cv.setPointerCapture(e.pointerId); } catch (_) {} ptr = toStage(e); });
    c.on(cv, 'pointermove', e => { if (ptr) ptr = toStage(e); });
    const up = () => { ptr = null; }; c.on(cv, 'pointerup', up); c.on(cv, 'pointercancel', up);
    const KM = { ArrowLeft: 1, ArrowRight: 1, ArrowUp: 1, ArrowDown: 1, KeyA: 1, KeyD: 1, KeyW: 1, KeyS: 1 };
    c.on(window, 'keydown', e => { if (KM[e.code]) { e.preventDefault(); keys.add(e.code); } });
    c.on(window, 'keyup', e => { keys.delete(e.code); }); c.on(window, 'blur', () => { keys.clear(); ptr = null; });
    window.__toegun.chase = { st: () => ({ t: +t.toFixed(3), T, st, x: +x.toFixed(1), y: +y.toFixed(1), ch: ch.map(q => ({ who: q.who, x: +q.x.toFixed(1), y: +q.y.toFixed(1), sp: +q.sp.toFixed(1) })), map: M.id, staff: sid }), desks, blocked, _ch: ch };
    c.cleanup(() => { window.__chaseLast = { st, t: +t.toFixed(2), T, chasers: ch.length, map: M.id, staff: sid }; delete window.__toegun.chase; });

    /* 술래 걸음: 원래 식(가로 · 세로 따로 막힘 검사) + 책상에 막혀 멈추면 책상 끝 쪽으로 돌아감(원래는 그 자리에 서 버림) */
    const deskAt = (px, py) => desks.find(d => px > d.x - 16 && px < d.x + d.w + 16 && py > d.y - 4 && py < d.y + d.h + 28);
    const step = (q, ex, ey, sp, mx, my) => { const x0 = q.x, y0 = q.y; if (!blocked(mx, q.y)) q.x = mx; if (!blocked(q.x, my)) q.y = my;
      if (Math.hypot(q.x - x0, q.y - y0) > sp * dt0 * .3) { q.slide = 0; return; } const v = sp * dt0;
      if (Math.abs(ey) >= Math.abs(ex)) { const d = deskAt(q.x, q.y + Math.sign(ey) * (v + 1)); const dir = q.slide || (d ? (q.x < d.x + d.w / 2 ? -1 : 1) : Math.sign(ex) || 1); q.slide = dir; if (!blocked(q.x + dir * v, q.y)) q.x += dir * v; else if (!blocked(q.x - dir * v, q.y)) { q.slide = -dir; q.x -= dir * v; } }
      else { const d = deskAt(q.x + Math.sign(ex) * (v + 1), q.y); const dir = q.slide || (d ? (q.y < d.y + (d.h + 24) / 2 ? -1 : 1) : Math.sign(ey) || 1); q.slide = dir; if (!blocked(q.x, q.y + dir * v)) q.y += dir * v; else if (!blocked(q.x, q.y - dir * v)) { q.slide = -dir; q.y -= dir * v; } } };
    let dt0 = 1 / 60;
    /* ---------- 그리기 도우미 ---------- */
    const drawStaff = (P, fx, fy, walk, ph) => { if (!P) return; g.setTransform(1, 0, 0, 1, 0, 0); const ox = Math.round(fx * 2), oy = Math.round(fy * 2), a = walk ? (ph ? -4 : 0) : 0, b = walk ? (ph ? 0 : -4) : 0, bob = walk && ph ? -2 : 0;
      g.drawImage(P.l.c, ox + P.l.x, oy + P.l.y + a); g.drawImage(P.r.c, ox + P.r.x, oy + P.r.y + b); g.drawImage(P.u.c, ox + P.u.x, oy + P.u.y + bob); g.setTransform(2, 0, 0, 2, 0, 0); };
    const drawBoss = (bx, by, walk, ph, face) => { const lA = walk ? (ph ? -3 : 0) : 0, lB = walk ? (ph ? 0 : -3) : 0;
      g.fillStyle = '#23252e'; g.fillRect(bx - 11, by - 24 + lA, 9, 22); g.fillRect(bx + 2, by - 24 + lB, 9, 22); g.fillStyle = '#111'; g.fillRect(bx - 13, by - 4 + lA, 12, 5); g.fillRect(bx + 1, by - 4 + lB, 12, 5);
      const bu = bustOf(FACES[face], face, 56, 32); if (bu) g.drawImage(bu.c, bx - 28 - bu.x, by - 110 + (walk && ph ? -1 : 0), bu.w, bu.h);
      g.fillStyle = '#f0c8a0'; g.strokeStyle = '#1d1b22'; g.lineWidth = 1.5; for (const [hx, o] of [[-31, walk && ph ? 3 : 0], [31, walk && !ph ? 3 : 0]]) { g.beginPath(); g.arc(bx + hx, by - 27 + o, 4.5, 0, 7); g.fill(); g.stroke(); } };
    /* 경비원(코드 그림 — 직원이 아니라 전신 시트 없음): 남색 제복 · 모자 · 완장 · 무전기, 0번은 콧수염 · 1번은 젊은 경비원 */
    const GUARDS = c.relax ? [{ n: 0, at: 6, x: 48, sp: 160 }] : [{ n: 0, at: 4.5, x: 48, sp: 160 }, { n: 1, at: TST && TST.g2 ? TST.g2[0] : 8, x: 804, sp: TST && TST.g2 ? TST.g2[1] : 150 }];
    const drawGuard = (bx, by, walk, ph, n, got) => { const lA = walk ? (ph ? -3 : 0) : 0, lB = walk ? (ph ? 0 : -3) : 0, wide = n === 0 ? 2 : 0;
      g.fillStyle = '#1e2638'; g.fillRect(bx - 10, by - 24 + lA, 8, 22); g.fillRect(bx + 2, by - 24 + lB, 8, 22); g.fillStyle = '#111'; g.fillRect(bx - 12, by - 4 + lA, 11, 5); g.fillRect(bx + 1, by - 4 + lB, 11, 5);
      g.fillStyle = '#2c3a5c'; g.beginPath(); g.roundRect(bx - 17 - wide, by - 56, 34 + wide * 2, 36, 6); g.fill(); g.fillStyle = '#1e2638'; g.fillRect(bx - 17 - wide, by - 28, 34 + wide * 2, 4); g.fillStyle = '#d8b25a'; g.fillRect(bx - 2, by - 28, 4, 4);
      g.fillStyle = '#dfe6f0'; g.beginPath(); g.moveTo(bx - 6, by - 56); g.lineTo(bx + 6, by - 56); g.lineTo(bx, by - 46); g.fill(); g.fillStyle = '#d8b25a'; g.beginPath(); g.arc(bx + 9, by - 48, 3, 0, 7); g.fill();
      const armL = got ? -12 : (walk && ph ? 2 : 0), armR = walk && !ph ? 2 : 0; g.fillStyle = '#2c3a5c'; g.fillRect(bx - 23 - wide, by - 52 + armL, 7, 24); g.fillRect(bx + 16 + wide, by - 52 + armR, 7, 24);
      g.fillStyle = '#e8c23a'; g.fillRect(bx - 23 - wide, by - 46 + armL, 7, 6); g.fillStyle = '#1a1a1a'; F(g, 5, 900); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('경비', bx - 19.5 - wide, by - 42.6 + armL);
      g.fillStyle = '#222'; g.fillRect(bx + 18 + wide, by - 34 + armR, 6, 10); g.fillStyle = '#555'; g.fillRect(bx + 20 + wide, by - 39 + armR, 2, 5);
      g.fillStyle = '#f0c8a0'; g.fillRect(bx - 4, by - 62, 8, 7); g.beginPath(); g.arc(bx, by - 74, 14, 0, 7); g.fill();
      g.fillStyle = '#1a1a1a'; g.fillRect(bx - 6, by - 76, 3, 3); g.fillRect(bx + 3, by - 76, 3, 3); if (n === 0) { g.fillStyle = '#4a3a2a'; g.fillRect(bx - 6, by - 69, 12, 3); } else { g.fillStyle = '#c0605a'; g.fillRect(bx - 3, by - 68, 6, 2); }
      if (got) { g.fillStyle = '#1a1a1a'; g.fillRect(bx - 7, by - 79, 5, 2); g.fillRect(bx + 2, by - 79, 5, 2); }
      g.fillStyle = '#26324e'; g.beginPath(); g.ellipse(bx, by - 84, 16, 6, 0, Math.PI, 0); g.fill(); g.fillRect(bx - 14, by - 92, 28, 9); g.fillStyle = '#1a2236'; g.fillRect(bx - 16, by - 84, 32, 4); g.fillStyle = '#d8b25a'; g.beginPath(); g.arc(bx, by - 88, 3.2, 0, 7); g.fill(); };
    const shadow = (sx, sy, r, col) => { g.fillStyle = col || 'rgba(0,0,0,.25)'; g.beginPath(); g.ellipse(sx, sy, r, r * .36, 0, 0, 7); g.fill(); };
    const wx = []; for (let i = 0; i < 40; i++) wx.push([rr(), rr(), .6 + rr() * .8]);

    c.frame(dt => {
      dt0 = dt; if (st === 'play') { t += dt;
        if (t >= T) { st = 'won'; endT = 0; c.pause(true); sfx.ok(); tone(1046, .25, 'sine', .05); say('6시 땡! 퇴근!', '#ffe08a', 426, 300, 1); c.after(1000, () => c.win()); }
        for (const G of GUARDS) if (st === 'play' && !G.on && t > G.at) { G.on = 1; ch.push({ who: 'guard', g: G.n, x: G.x, y: 136, sp: G.sp }); tone(1800, .08, 'square', .04); c.after(90, () => tone(1800, .12, 'square', .04)); say('경비원 출동!', '#9ad0ff', G.x < 426 ? 130 : 722, 150); }
        /* 입력: 키(동시에 여러 개 가능) → 없으면 누른 곳 쪽으로 */
        let dx = (keys.has('ArrowRight') || keys.has('KeyD') ? 1 : 0) - (keys.has('ArrowLeft') || keys.has('KeyA') ? 1 : 0), dy = (keys.has('ArrowDown') || keys.has('KeyS') ? 1 : 0) - (keys.has('ArrowUp') || keys.has('KeyW') ? 1 : 0);
        if (window.__chaseBot) { const v = window.__chaseBot(window.__toegun.chase.st()); if (v) { dx = v[0]; dy = v[1]; } }
        if (!dx && !dy && ptr) { const ex = ptr[0] - x, ey = ptr[1] - (y - 24), d = Math.hypot(ex, ey); if (d > 12) { dx = ex / d; dy = ey / d; } }
        const n = Math.hypot(dx, dy) || 1; moving = !!(dx || dy); if (dx) fLeft = dx < 0; const nx = x + dx / n * PSP * dt, ny = y + dy / n * PSP * dt; if (!blocked(nx, y)) x = nx; if (!blocked(x, ny)) y = ny;
        danger = 0;
        if (st === 'play') for (const q of ch) { const ex = x - q.x, ey = y - q.y, d = Math.hypot(ex, ey) || 1, sp = q.sp + t * 6.4, mx = q.x + ex / d * sp * dt, my = q.y + ey / d * sp * dt; step(q, ex, ey, sp, mx, my);
          danger = Math.max(danger, 1 - Math.min(1, d / 160));
          if (d < CATCH) { st = 'bad'; q.got = 1; endT = 0; c.pause(true); sfx.tap(); tone(180, .25, 'sawtooth', .05); say(q.who === 'boss' ? '잡았다!' : '거기 서세요!', '#ff8a7a', q.x, q.y - 120);
            c.after(1000, () => c.fail(q.who === 'boss' ? '지부장에게 어깨를 잡혔습니다.\n“마침 잘됐네. 이것 좀 하고 가지.”' : '경비원에게 붙잡혔습니다.\n“지부장님이 찾으십니다. 같이 가시죠.”')); break; } }
        nB.textContent = Math.max(0, T - t).toFixed(1); } else endT += dt;

      g.setTransform(2, 0, 0, 2, 0, 0); g.drawImage(bgC, 0, 0, W, H);
      /* 창밖 날씨 */
      if (M.fx === 1 || M.fx === 2) for (const [wx0, a] of WIN) for (let i = 0; i < 10; i++) { const p = wx[(i + wx0) % 40], yy = (p[1] * 56 + t * (M.fx === 1 ? 140 : 20) * p[2]) % 56, xx = (p[0] * 96 + (M.fx === 2 ? Math.sin(t + i) * 4 : 0) + 96) % 96; g.fillStyle = M.fx === 1 ? 'rgba(220,230,255,.6)' : 'rgba(255,255,255,.9)'; if (M.fx === 1) g.fillRect(wx0 + xx, 22 + yy, 1, 6); else g.fillRect(wx0 + xx, 22 + yy, 2, 2); }
      /* 벽시계 5:59 → 6:00 */
      { const cx = 262, cy = 50, sec = Math.min(60, 60 - (T - Math.min(t, T)) ), m = st === 'won' ? 0 : 59; g.fillStyle = '#2a2a2a'; g.beginPath(); g.arc(cx, cy, 30, 0, 7); g.fill(); g.fillStyle = '#fffdf6'; g.beginPath(); g.arc(cx, cy, 26, 0, 7); g.fill(); g.fillStyle = '#3a3a3a'; for (let k = 0; k < 12; k++) { const a = k / 12 * Math.PI * 2; g.fillRect(cx + Math.sin(a) * 21 - 1, cy - Math.cos(a) * 21 - 1, 2, 2); }
        const hand = (a, l, w, col) => { g.strokeStyle = col; g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.sin(a) * l, cy - Math.cos(a) * l); g.stroke(); };
        const mm = st === 'won' ? 60 : 59 + sec / 60; hand(((5 + mm / 60) / 12) * Math.PI * 2, 13, 3.4, '#2a2a2a'); hand(mm / 60 * Math.PI * 2, 19, 2.4, '#2a2a2a'); hand((st === 'won' ? 0 : sec / 60) * Math.PI * 2, 21, 1.2, '#c8402f'); g.fillStyle = '#c8402f'; g.beginPath(); g.arc(cx, cy, 2.4, 0, 7); g.fill();
        g.fillStyle = 'rgba(10,8,6,.75)'; g.beginPath(); g.roundRect(cx - 30, cy + 32, 60, 16, 4); g.fill(); g.fillStyle = st === 'won' ? '#9aff9a' : '#ffe08a'; F(g, 10, 900); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(st === 'won' ? '18:00' : `17:59:${String(Math.floor(sec)).padStart(2, '0')}`, cx, cy + 40.5); }
      /* 발밑 표시 */
      shadow(x, y, 20, 'rgba(80,200,140,.35)'); for (const q of ch) shadow(q.x, q.y, 20, q.who === 'boss' ? 'rgba(220,60,50,.35)' : 'rgba(240,160,40,.35)');
      /* y 순서대로: 책상 · 사람 */
      const ents = deskImg.map(d => ({ y: d.key, f: () => g.drawImage(d.k, d.x, d.y, 112, 96) }));
      const ph = Math.floor(t * 9) % 2;
      ents.push({ y, f: () => { drawStaff(PARTS.me, x, y, moving && st === 'play', ph); F(g, 11, 900); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = 'rgba(10,8,6,.7)'; g.beginPath(); g.roundRect(x - 13, y - 100, 26, 16, 4); g.fill(); g.fillStyle = '#9affc8'; g.fillText('나', x, y - 91.5);
        const mark = st === 'won' ? '♪' : st === 'bad' ? '!' : danger > .6 ? '!' : ''; if (mark) { F(g, 22, 900); g.lineWidth = 4; g.strokeStyle = '#111'; g.strokeText(mark, x + 22, y - 98); g.fillStyle = st === 'won' ? '#ffe08a' : '#ff6a55'; g.fillText(mark, x + 22, y - 98); } } });
      for (const q of ch) ents.push({ y: q.y, f: () => { const walk = st === 'play'; if (q.who === 'boss') drawBoss(Math.round(q.x), Math.round(q.y), walk, ph, st === 'bad' && q.got ? 'smug' : st === 'won' ? 'shock' : Math.hypot(x - q.x, y - q.y) < 200 ? 'angry' : 'idle'); else drawGuard(Math.round(q.x), Math.round(q.y), walk, ph, q.g, st === 'bad' && q.got); } });
      ents.sort((a, b) => a.y - b.y).forEach(e => e.f());
      /* 위험 테두리 */
      if (danger > .2 && st === 'play') { const a = danger * (.25 + .15 * Math.sin(t * 14)); g.strokeStyle = `rgba(220,40,30,${a})`; g.lineWidth = 18; g.strokeRect(9, 9, W - 18, H - 18); }
      if (pop) { pop.t += dt; const life = pop.big ? 9 : 1.3; if (pop.t > life) pop = null; else { g.globalAlpha = pop.big ? 1 : Math.min(1, 2 * (1 - pop.t / life)); F(g, pop.big ? 36 : 18, 900); g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 6; g.strokeStyle = '#141210'; const yy = pop.y - (pop.big ? 0 : pop.t * 16); g.strokeText(pop.s, pop.x, yy); g.fillStyle = pop.col; g.fillText(pop.s, pop.x, yy); g.globalAlpha = 1; } }
      g.textAlign = 'left';
    });
  } });