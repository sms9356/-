/* ==== 보안 인증(captcha) v11.9 효과 보강 — 홀로그램 보안 단말기 5곳 · 실사 사진(captcha/ 폴더 · CAP_DATA)은 그대로 · 코드로 그린 안내 로봇 JR-BOT · 네모 화상 화면 속 지부장(BOSS_FACE 상반신) · 마지막 방패 문의 직원(사용자 전신 그림 그대로) ==== */
/* 규칙 · 출제 · 판정 · 실수 허용 · 제한 시간은 v6.6(퍼즐 배치는 v8.7) 그대로. 바뀐 것은 그림과 효과뿐
   화면: 모니터 창을 넓게 써서 사진과 글씨가 또렷함(사진 위에는 늘 떠 있는 효과를 두지 않음 — 고르기 · 판정 순간의 짧은 효과만)
   효과: 켜지는 단말기와 홀로그램 방패 / 회로 빛 · 데이터 흐름 / 고르면 네온이 한 바퀴 · 체크가 튐 / 조각을 끌면 빛 꼬리, 빈 자리에 가까우면 자석 고리, 끼우면 철컥 / 확인은 레이저 스캔 → 맞으면 초록 파동 · 자물쇠가 풀림 · 'n단계 통과', 틀리면 글리치 · 하트가 깨짐
        / 남은 10초 붉은 맥박 / 성공은 방패가 열리고 도장 · 출입증 · 꽃가루 / 실패 · 시간 초과는 정답을 보여 준 뒤 화면 잠김
   스캔하는 0.4초와 통과 연출 동안은 시계가 멈춤(전에도 통과 연출 동안 멈춤). 틀렸을 때는 어디가 틀렸는지 알려 주지 않음(난이도 그대로) */
const CP_RECENT = { A: [], B: [], C: [], D: [], E: [] };
let CP_LASTTYPES = '';
add({ id: 'captcha', d3: 'screen', name: '보안 인증', cmd: '로봇이 아님을 증명하라', hint: '3단계 인증 · 사진을 고르거나 조각을 맞추고 “확인” · 실수는 2번까지', boss: '퇴근 신청 시스템에 보안 인증이 생겼더군.', time: 80, lv: 2, icon: '🤖',
  setup(root, c) {
    /* v6.6: 아이콘 3×3 두 번 → 실사 사진 · 3D 렌더 인증 3단계(유형 5개 중 무작위 3개, 1단계 쉬움 · 2단계 보통 · 3단계 어려움).
       사진과 정답 정보는 CAP_DATA(별도 데이터)에 있고, 화면 위치를 섞어도 정답은 사진에 붙어 같이 움직임.
       전체 80초(3단계 공유), 실수 2번까지 허용(오답이면 차감하고 같은 문제 유지, 세 번째 오답이면 실패), 힌트는 한 판에 한 번.
       사진은 captcha/ 폴더에서 필요한 것만 불러오고, 불러오는 동안은 시계를 멈춤. 끝내 못 불러오면 같은 유형의 다른 문제 → 그래도 안 되면 간이 인증(그림 아이콘). */
    if (!document.getElementById('cp-css')) document.head.append(h('style', { id: 'cp-css' }, CAPTCHA_CSS));
    /* ================= 그림과 효과(공통 도구는 이 함수 안에만) ================= */
    const FX = (() => {
      const MAPS = [
        { id: 'lobby', name: '본관 게이트', ac: '86,190,255', hi: '#bfe6ff', bg: ['#050d20', '#0e2448', '#1b4478'], ask: ['#2478de', '#174f9e'], pn: '9,22,46' },
        { id: 'server', name: '서버실', ac: '72,236,214', hi: '#c4fff4', bg: ['#03141a', '#07323a', '#0f5a60'], ask: ['#16827e', '#0c5458'], pn: '5,28,36' },
        { id: 'night', name: '심야 관제실', ac: '178,146,255', hi: '#e6dcff', bg: ['#0a0720', '#1f1748', '#3e2f7c'], ask: ['#6a4fd0', '#45309a'], pn: '20,15,48' },
        { id: 'vault', name: '지하 금고', ac: '255,196,96', hi: '#ffecc0', bg: ['#130c06', '#33230f', '#5e4420'], ask: ['#a0661a', '#6c420e'], pn: '34,24,14' },
        { id: 'roof', name: '옥상 통신실', ac: '122,236,150', hi: '#d6ffe0', bg: ['#04130e', '#0d3328', '#1c5c46'], ask: ['#23844e', '#155a36'], pn: '7,30,24' }
      ], TAG = '', BUSTD = 70, BUSTH = 46;
    /* ---- 공통 그림 도구(art/p3-kit/kit.js 를 블록마다 끼워 넣음 · 이 업무 안에서만 쓰는 지역 이름) ---- */
    const W = 852, H = 548, PH = 430, PF = 538, TST = window.__captchaTest || null;
    let sd = TST && TST.seed ? TST.seed : 0; const R = sd ? () => { sd = (sd * 16807) % 2147483647; return (sd - 1) / 2147483646; } : Math.random; if (sd) for (let k = 0; k < 4; k++) R();
    const RI = (a, b) => a + Math.floor(R() * (b - a + 1)), mixA = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
    const SNAME = { '02': '김병살', '03': '싱유', '04': '목츄리', '05': '라무', '06': '메루', '07': '김쿼카', '08': '한아련', '09': '이투', '10': '모나양' }, SIDS = Object.keys(SNAME);
    let mi = TST && TST.map ? Math.max(0, MAPS.findIndex(m => m.id === TST.map)) : Math.floor(Math.random() * 5); if (!(TST && TST.map) && mi === G.captcha.lastMap) mi = (mi + 1 + Math.floor(Math.random() * 4)) % 5; G.captcha.lastMap = mi; const M = MAPS[mi];
    let ds = 37 + mi * 89; const rr = () => { ds = (ds * 16807) % 2147483647; return (ds - 1) / 2147483646; };
    const FACES = {}; for (const f of ['idle', 'smug', 'sus', 'angry', 'shock']) { const im = new Image(); im.src = BOSS_FACE[f] || BOSS_FACE.idle; FACES[f] = im; }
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
    for (const f in FACES) { const go = () => bustOf(FACES[f], f, BUSTD, BUSTH); if (FACES[f].complete && FACES[f].naturalWidth) go(); else FACES[f].addEventListener('load', go, { once: true }); }
    if (!document.getElementById('cpk-css')) document.head.append(h('style', { id: 'cpk-css' }, `
.cpk{position:absolute;inset:0;overflow:hidden;font-family:'Galmuri11','Galmuri Display',sans-serif;user-select:none;-webkit-user-select:none;touch-action:manipulation;color:#fff}
.cpk-cv{position:absolute;left:0;top:0;width:100%;height:100%;display:block}
.cpk-vig{position:absolute;inset:0;pointer-events:none;background:radial-gradient(ellipse at 50% 52%,rgba(0,0,0,0) 58%,rgba(8,8,16,.42) 100%)}
.cpk-vig.hurry{animation:cpkHurry .7s ease-in-out infinite alternate}
@keyframes cpkHurry{from{box-shadow:inset 0 0 0 0 rgba(255,40,40,0)}to{box-shadow:inset 0 0 70px 10px rgba(255,40,40,.55)}}
.cpk-flash{position:absolute;inset:0;pointer-events:none;opacity:0;transition:opacity .4s}
.cpk-flash.ok{background:radial-gradient(ellipse at 50% 55%,rgba(255,244,200,.95),rgba(255,230,150,.25) 60%,rgba(255,230,150,0))}
.cpk-flash.bad{background:rgba(255,50,40,.42)}
.cpk-tag{position:absolute;left:12px;top:10px;padding:5px 10px;border-radius:8px;background:rgba(16,14,12,.74);box-shadow:0 0 0 2px rgba(255,255,255,.14) inset;font-size:12px;line-height:1.3;pointer-events:none}
.cpk-tag b{display:block;font-size:15px;color:#ffd36b}
.cpk-st{position:absolute;right:12px;top:10px;padding:7px 12px;border-radius:10px;background:rgba(16,14,12,.78);box-shadow:0 0 0 2px rgba(255,255,255,.14) inset;font-size:14px;white-space:nowrap;pointer-events:none}
.cpk-st.hot{background:rgba(160,110,10,.92);color:#fff6c8;box-shadow:0 0 0 2px #ffd36b inset}
.cpk-st.ok{background:rgba(30,120,60,.92);color:#eaffe8;box-shadow:0 0 0 2px #8affa0 inset}
.cpk-st.bad{background:rgba(150,30,30,.92);color:#ffe8e8;box-shadow:0 0 0 2px #ff8a8a inset}
.cpk-b{position:absolute;margin:0;padding:0;border:0;border-radius:12px;background:transparent;color:transparent;cursor:pointer;font-size:1px;touch-action:manipulation}
.cpk-b:focus{outline:none}.cpk-b:focus-visible{outline:3px solid #ffd36b;outline-offset:1px}
`));
    root.classList.add('cpk');
    const cv = h('canvas', { class: 'cpk-cv', width: W * 2, height: H * 2 }), g = cv.getContext('2d'), flashEl = h('div', { class: 'cpk-flash' }), vigEl = h('div', { class: 'cpk-vig' }), stEl = h('div', { class: 'cpk-st' }, ''), tagEl = h('div', { class: 'cpk-tag' }, h('b', null, M.name), TAG);
    root.append(cv, vigEl, flashEl, tagEl, stEl);
    const hot = (x, y, w, hh, label, attr) => { const b = h('button', Object.assign({ class: 'cpk-b', type: 'button', 'aria-label': label, style: `left:${x}px;top:${y}px;width:${w}px;height:${hh}px` }, attr || {}), label); root.append(b); return b; };
    const mk = (w, hh) => { const k = document.createElement('canvas'); k.width = Math.ceil(w * 2); k.height = Math.ceil(hh * 2); const q = k.getContext('2d'); q.scale(2, 2); return [k, q]; };
    const F = (q, px, wt) => { q.font = `${wt || 900} ${px}px 'Galmuri11',sans-serif`; };
    const G2 = (q, y0, y1, cols) => { const gr = q.createLinearGradient(0, y0, 0, y1); cols.forEach((cc, i) => gr.addColorStop(i / (cols.length - 1), cc)); return gr; }, GX = (q, x0, x1, cols) => { const gr = q.createLinearGradient(x0, 0, x1, 0); cols.forEach((cc, i) => gr.addColorStop(i / (cols.length - 1), cc)); return gr; };
    const RR = (q, x, y, w, hh, r, f, s, lw) => { q.beginPath(); q.roundRect(x, y, w, hh, r); if (f) { q.fillStyle = f; q.fill(); } if (s) { q.strokeStyle = s; q.lineWidth = lw || 2; q.stroke(); } };
    const TX = (q, s, x, y, px, col, al, wt) => { F(q, px, wt); q.textAlign = al || 'center'; q.textBaseline = 'middle'; q.fillStyle = col; q.fillText(s, x, y); q.textBaseline = 'alphabetic'; };
    const OT = (q, s, x, y, px, col, lw) => { F(q, px); q.textAlign = 'center'; q.textBaseline = 'middle'; q.lineJoin = 'round'; q.lineWidth = lw || 6; q.strokeStyle = '#141210'; q.strokeText(s, x, y); q.fillStyle = col; q.fillText(s, x, y); q.textBaseline = 'alphabetic'; };
    const glowOf = (r1, g1, b1) => { const [k, q] = mk(64, 64), gr = q.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, `rgba(${r1},${g1},${b1},.95)`); gr.addColorStop(1, `rgba(${r1},${g1},${b1},0)`); q.fillStyle = gr; q.fillRect(0, 0, 64, 64); return k; };
    const glowW = glowOf(255, 236, 180), glowG = glowOf(110, 255, 150), glowR = glowOf(255, 70, 50);
    let t = 0, endT = 0, shk = 0, OX = 0, OY = 0, hurry = false, lastSt = '';
    const sparks = [], rings = [], conf = [], pops = [], amb = []; for (let i = 0; i < 26; i++) amb.push({ x: Math.random(), y: Math.random(), ph: Math.random() * 6, v: 6 + Math.random() * 12 });
    const setSt = (s, cl) => { const k = s + '|' + (cl || ''); if (k === lastSt) return; lastSt = k; stEl.textContent = s; stEl.className = 'cpk-st' + (cl ? ' ' + cl : ''); };
    const flash2 = cl => { flashEl.className = 'cpk-flash ' + cl; flashEl.style.opacity = '1'; c.after(200, () => { flashEl.style.opacity = '0'; }); };
    const pop = (s, x, y, col, sz) => pops.push({ s, x, y, t: 0, col: col || '#fff', sz: sz || 22 });
    const burst2 = (x, y, n, col, sp0) => { for (let i = 0; i < n; i++) { const a = Math.random() * Math.PI * 2, sp = (sp0 || 80) * (.5 + Math.random()); sparks.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 30, t: 0, life: .6, col: col || '#ffe08a' }); } };
    const ring = (x, y, r, col) => rings.push({ x, y, r: r || 40, t: 0, col: col || '255,220,120' });
    const party = (x, y, n) => { for (let i = 0; i < (n || 56); i++) conf.push({ x: x + (Math.random() - .5) * 320, y: y + (Math.random() - .5) * 130, vx: (Math.random() - .5) * 500, vy: -160 - Math.random() * 230, r: Math.random() * 6, vr: (Math.random() - .5) * 12, t: 0, c: ['#ffd36b', '#8affa0', '#9ad0ff', '#ff9ab0', '#fff'][i % 5] }); };
    /* 사람(원본 그림 그대로, 정수 칸 이동만) · 통통 튀기 */
    const PART = {}, need1 = (sid, hp) => { const k = sid + ':' + (hp || PH); if (!(k in PART)) { PART[k] = null; staffParts(sid, hp || PH, p => { PART[k] = p; }); } return PART[k]; };
    const person = (sid, fx, foot, lift, hp) => { const P2 = need1(sid, hp); if (!P2) return; g.save(); g.setTransform(1, 0, 0, 1, Math.round(OX * 2), Math.round(OY * 2)); const ox = Math.round(fx * 2), oy = Math.round((foot - (lift || 0)) * 2); g.drawImage(P2.l.c, ox + P2.l.x, oy + P2.l.y); g.drawImage(P2.r.c, ox + P2.r.x, oy + P2.r.y); g.drawImage(P2.u.c, ox + P2.u.x, oy + P2.u.y); g.restore(); };
    const mkActor = (sid, x, foot) => ({ sid, x, foot: foot || PF, j: 0, jv: 0, say: '', sayT: 0, mark: '', markT: 0 }), hop = (a, v) => { a.jv = v || 110; }, talk = (a, s, d) => { a.say = s; a.sayT = d || 1.6; hop(a); }, markOf = (a, s, d) => { a.mark = s; a.markT = d || 1.3; };
    const shadow = a => { g.fillStyle = 'rgba(0,0,0,.28)'; g.beginPath(); g.ellipse(a.x, a.foot - 1, Math.max(6, 36 - a.j * .3), 6, 0, 0, 7); g.fill(); };
    const actorStep = (a, dt) => { if (a.jv || a.j) { a.jv -= 600 * dt; a.j += a.jv * dt; if (a.j <= 0) { a.j = 0; a.jv = 0; } } a.sayT = Math.max(0, a.sayT - dt); a.markT = Math.max(0, a.markT - dt); };
    const bubble = (s, x, y, px, f, x0, x1) => { F(g, px || 14); const w = g.measureText(s).width + (px || 14) * 1.5, hh = (px || 14) * 2.3, bx = Math.max((x0 || 6) + w / 2, Math.min((x1 || W - 6) - w / 2, x)); RR(g, bx - w / 2, y - hh / 2, w, hh, 10, f || '#fffdf6', '#1d1b22', 2.4); g.beginPath(); g.moveTo(x - 7, y + hh / 2 - 1); g.lineTo(x, y + hh / 2 + 10); g.lineTo(x + 7, y + hh / 2 - 1); g.fillStyle = f || '#fffdf6'; g.fill(); g.stroke(); g.fillRect(x - 6, y + hh / 2 - 4, 12, 4); TX(g, s, bx, y + 1, px || 14, '#1d1b22'); };
    const actorTop = a => { if (a.markT > 0) OT(g, a.mark, a.x + 48, a.foot - 200 - a.j, 24, /[?!]/.test(a.mark) ? '#ff9a8a' : '#ffd36b', 5); if (a.sayT > 0) bubble(a.say, a.x, a.foot - 242 - a.j, 13); };
    const boss = (face, x, y, w) => { const bu = bustOf(FACES[face], face, BUSTD, BUSTH); if (bu) g.drawImage(bu.c, x - BUSTD / 2 - bu.x, y, bu.w, bu.h); };
    const beginFrame = (dt, end, hurryAt) => { t += dt; if (end) endT += dt; shk = Math.max(0, shk - dt * 10); OX = shk ? (Math.random() - .5) * shk * 2 : 0; OY = shk ? (Math.random() - .5) * shk * 1.4 : 0; const hu = !end && (c.limit - c.elapsed()) / 1000 < hurryAt; if (hu !== hurry) { hurry = hu; vigEl.className = 'cpk-vig' + (hu ? ' hurry' : ''); } g.setTransform(2, 0, 0, 2, OX * 2, OY * 2); };
    const drawFx = dt => {
      for (let i = rings.length - 1; i >= 0; i--) { const p = rings[i]; p.t += dt; if (p.t > .5) { rings.splice(i, 1); continue; } const k = p.t / .5; g.strokeStyle = `rgba(${p.col},${1 - k})`; g.lineWidth = 6 * (1 - k) + 1; g.beginPath(); g.arc(p.x, p.y, p.r * (.5 + k), 0, 7); g.stroke(); }
      for (let i = sparks.length - 1; i >= 0; i--) { const p = sparks[i]; p.t += dt; if (p.t > p.life) { sparks.splice(i, 1); continue; } p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 180 * dt; const s2 = 3.6 * (1 - p.t / p.life); g.fillStyle = p.col; g.fillRect(p.x - s2, p.y - .9, s2 * 2, 1.8); g.fillRect(p.x - .9, p.y - s2, 1.8, s2 * 2); }
      for (let i = conf.length - 1; i >= 0; i--) { const p = conf[i]; p.t += dt; if (p.t > 2) { conf.splice(i, 1); continue; } p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 420 * dt; p.vx *= 1 - dt; p.r += p.vr * dt; g.save(); g.translate(p.x, p.y); g.rotate(p.r); g.fillStyle = p.c; g.fillRect(-4, -2.5, 8, 5); g.restore(); }
      for (let i = pops.length - 1; i >= 0; i--) { const p = pops[i]; p.t += dt; if (p.t > .9) { pops.splice(i, 1); continue; } const k = Math.min(1, p.t / .12); g.globalAlpha = Math.min(1, (1 - p.t / .9) * 1.6); OT(g, p.s, p.x, p.y - p.t * 34, Math.round(p.sz * (1.3 - .3 * k)), p.col, 5); g.globalAlpha = 1; } };
    const stamp = (s, ok, x, y, since) => { if (since < 0) return; const k = Math.min(1, since / .12), col = ok ? '#2a9a4a' : '#c8302a'; F(g, 32); const w = Math.max(200, g.measureText(s).width + 50); g.save(); g.translate(x, y); g.rotate(-.09); g.scale(1.6 - .6 * k, 1.6 - .6 * k); g.globalAlpha = k; g.fillStyle = 'rgba(255,255,255,.93)'; g.fillRect(-w / 2, -32, w, 64); g.strokeStyle = col; g.lineWidth = 5; g.strokeRect(-w / 2, -32, w, 64); TX(g, s, 0, 2, 32, col); g.restore(); g.globalAlpha = 1; };
    const dustFx = (col, x0, x1, y1) => { g.fillStyle = col; g.beginPath(); for (const p of amb) g.rect(x0 + p.x * (x1 - x0) + Math.sin(t + p.ph) * 9, (p.y * y1 + t * p.v) % y1, 1.8, 1.8); g.fill(); };
    const rainFx = (x, y, w, hh, col) => { g.save(); g.beginPath(); g.rect(x, y, w, hh); g.clip(); g.strokeStyle = col || 'rgba(190,215,255,.5)'; g.lineWidth = 1.3; g.beginPath(); for (const p of amb) { const yy = y + ((p.y * hh + t * 260) % (hh + 14)) - 7, xx = x + p.x * w; g.moveTo(xx, yy); g.lineTo(xx - 3, yy + 11); } g.stroke(); g.restore(); };
    /* 방 한 칸: 벽 무늬 · 바닥 · 창문(날씨) · 칸막이와 명패 · 후광 */
    const SKYS = { day: ['#7ec4f0', '#e2f4ff'], sunset: ['#ff8a5a', '#ffe0a0'], night: ['#0c1230', '#2a3464'], rain: ['#4a5670', '#7a88a0'], snow: ['#8aa4cc', '#e4eefa'] };
    const room = (q, o) => { const fy = o.fy || 416; q.fillStyle = G2(q, 0, fy, o.wall); q.fillRect(0, 0, W, fy); q.save(); q.beginPath(); q.rect(0, 0, W, fy); q.clip(); q.fillStyle = o.line || 'rgba(0,0,0,.1)';
      if (o.pat === 'tile') { for (let y = 0; y < fy; y += 30) q.fillRect(0, y, W, 1.5); for (let x = 0; x < W; x += 42) q.fillRect(x, 0, 1.5, fy); } else if (o.pat === 'brick') { for (let y = 0; y < fy; y += 24) for (let x = (y / 24 % 2) * 26 - 26; x < W; x += 52) { q.fillRect(x + 1, y + 22, 50, 2); q.fillRect(x, y, 2, 22); } } else if (o.pat === 'wood') { for (let y = 0; y < fy; y += 36) q.fillRect(0, y, W, 3); } else if (o.pat === 'stripe') { for (let x = 0; x < W; x += 72) q.fillRect(x, 0, 36, fy); } else if (o.pat === 'panel') { for (let x = 0; x < W; x += 71) q.fillRect(x, 0, 2, fy); q.fillRect(0, fy - 92, W, 3); }
      q.restore(); for (const w of o.win || []) { RR(q, w[0], w[1], w[2], w[3], 3, G2(q, w[1], w[1] + w[3], SKYS[w[4]]), '#4e4038', 6); q.save(); q.beginPath(); q.rect(w[0] + 3, w[1] + 3, w[2] - 6, w[3] - 6); q.clip(); for (let x = w[0]; x < w[0] + w[2]; x += 19) { const b = w[3] * (.2 + rr() * .34); q.fillStyle = w[4] === 'day' || w[4] === 'snow' ? 'rgba(90,120,150,.55)' : 'rgba(24,30,58,.75)'; q.fillRect(x, w[1] + w[3] - b, 17, b); q.fillStyle = 'rgba(255,226,150,.85)'; if (w[4] !== 'day') for (let yy = w[1] + w[3] - b + 5; yy < w[1] + w[3] - 5; yy += 9) for (let xx = x + 3; xx < x + 15; xx += 6) if (rr() < .4) q.fillRect(xx, yy, 2.6, 3.6); } q.restore(); q.fillStyle = '#4e4038'; q.fillRect(w[0] + w[2] / 2 - 2, w[1], 4, w[3]); }
      q.fillStyle = G2(q, fy, H, o.floor); q.fillRect(0, fy, W, H - fy); q.fillStyle = 'rgba(255,255,255,.26)'; q.fillRect(0, fy, W, 3); q.fillStyle = 'rgba(0,0,0,.09)'; for (let y = fy + 24; y < H; y += 22) q.fillRect(0, y, W, 2); };
    const roomFx = o => { for (const w of o.win || []) { const [x, y, ww, hh, sk] = w; if (sk === 'rain') rainFx(x + 3, y + 3, ww - 6, hh - 6); else if (sk === 'snow') { g.fillStyle = '#fff'; for (const p of amb) g.fillRect(x + 4 + ((p.x * (ww - 10) + Math.sin(t + p.ph) * 6 + ww) % (ww - 10)), y + 4 + (p.y * hh + t * 22) % (hh - 10), 2.5, 2.5); } else if (sk === 'night') { g.fillStyle = '#fff'; for (let i = 0; i < 12; i++) { const p = amb[i]; g.globalAlpha = Math.max(0, .4 + .5 * Math.sin(t * 2 + p.ph)); g.fillRect(x + 6 + p.x * (ww - 14), y + 6 + p.y * hh * .4, 1.8, 1.8); } g.globalAlpha = 1; } else { g.save(); g.beginPath(); g.rect(x + 3, y + 3, ww - 6, hh - 6); g.clip(); g.fillStyle = 'rgba(255,255,255,.75)'; for (let i = 0; i < 2; i++) { const cx = x + ((t * 6 + i * ww * .7) % (ww + 60)) - 30, cy = y + 24 + i * 20; g.beginPath(); g.ellipse(cx, cy, 20, 7, 0, 0, 7); g.ellipse(cx - 6, cy - 5, 10, 8, 0, 0, 7); g.fill(); } g.restore(); } } };
    const partition = (q, x, y) => { q.fillStyle = '#3a4456'; q.fillRect(x + 3, y + 4, W - x, 64); q.fillStyle = G2(q, y + 8, y + 68, ['#8290a6', '#5e6b80']); q.fillRect(x + 7, y + 14, W - x, 54); q.fillStyle = '#dfe6ee'; q.fillRect(x, y, W - x, 9); const cx = x + 68; RR(q, cx - 53, y + 23, 106, 25, 4, '#f2e2b0', '#4a3a1c', 2); TX(q, '지부장 지피티', cx, y + 36, 12.5, '#3a2a10'); };
    const bossBehind = (face, x, y, up) => { g.save(); g.beginPath(); g.rect(x, y - 200, W - x, 200); g.clip(); boss(face, x + 68, y + 2 - BUSTD * 1.262 + Math.sin(t * 1.5) * 2 - (up || 0)); g.restore(); };
    const rays = (x, y, rgb, a, mode) => { g.save(); g.globalCompositeOperation = mode || 'lighter'; g.translate(x, y); g.rotate(t * .55); g.fillStyle = `rgba(${rgb},${a})`; for (let i = 0; i < 11; i++) { g.rotate(Math.PI * 2 / 11); g.beginPath(); g.moveTo(0, 0); g.lineTo(760, -78); g.lineTo(760, 78); g.fill(); } g.restore(); };
    const fitPx = (q, s, w, px) => { for (let p = px; ; p -= .5) { F(q, p); if (p <= 8 || q.measureText(s).width <= w) return p; } };
    const jingle = ok => { if (ok) [523, 659, 784, 1047].forEach((f, i) => tone(f, .1, 'triangle', .05, i * .07)); else { tone(140, .3, 'sawtooth', .06); c.after(170, () => tone(100, .32, 'sawtooth', .06)); } };
    /* 종이 날리기(v11.0): papers(x, y, 장수, 세기) 로 뿌리고 매 프레임 sheetFx(dt) */
    const SHEET = ['#8a94a6', '#c8302a', '#3b5bbd'].map(cc => { const [k, q] = mk(20, 25); RR(q, 1.5, 1.5, 17, 22, 1.5, '#fffdf6', '#1d1b22', 1.8); q.fillStyle = cc; q.fillRect(4.5, 5, 7, 2.6); q.fillStyle = '#b4bac6'; for (let i = 0; i < 4; i++) q.fillRect(4.5, 10 + i * 3, i === 3 ? 6 : 11, 1.4); return k; }), sheets = [];
    const papers = (x, y, n, sp0) => { for (let i = 0; i < n && sheets.length < 90; i++) { const a = Math.random() * Math.PI * 2, sp = (sp0 || 200) * (.35 + Math.random()); sheets.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - (sp0 || 200) * .5, r: Math.random() * 6, vr: (Math.random() - .5) * 9, ph: Math.random() * 6, t: 0, life: 1.3 + Math.random() * .6, k: i % 3 }); } };
    const sheetFx = dt => { for (let i = sheets.length - 1; i >= 0; i--) { const p = sheets[i]; p.t += dt; if (p.t > p.life || p.y > H + 30) { sheets.splice(i, 1); continue; } p.vx *= 1 - 1.6 * dt; p.vy += (p.vy < 130 ? 420 : -200) * dt; p.x += (p.vx + Math.sin(p.t * 6 + p.ph) * 40) * dt; p.y += p.vy * dt; p.r += p.vr * dt; g.save(); g.globalAlpha = Math.min(1, (p.life - p.t) * 3); g.translate(p.x, p.y); g.rotate(p.r); g.scale(1, .35 + .65 * Math.abs(Math.cos(p.t * 5 + p.ph))); g.drawImage(SHEET[p.k], -10, -12.5, 20, 25); g.restore(); } };
    /* ---- 여기까지 공통 그림 도구 ---- */
      tagEl.remove(); stEl.remove(); vigEl.remove(); cv.style.cssText = 'pointer-events:none;z-index:7'; flashEl.style.zIndex = 6;
      const sid = TST && TST.staff || SIDS[Math.floor(Math.random() * 9)], AC = M.ac, ac = a => `rgba(${AC},${a})`; need1(sid, 430);
      if (document.getElementById('cpk-x-css')) document.getElementById('cpk-x-css').remove(); document.head.append(h('style', { id: 'cpk-x-css' }, `
.mon:has(>.d3-in.g-captcha){left:0;top:0;width:852px;height:548px!important;border:0;box-shadow:none;transform:none!important}
.mon:has(>.d3-in.g-captcha)>.appbar,.mon:has(>.d3-in.g-captcha)>.mon-led{display:none}
.mon>.d3-in.g-captcha{transform:none}
.stage:has(.cpk-cv)>canvas{display:none}
.stage-wrap:has(.cpk-cv)>#atmo,.stage-wrap:has(.cpk-cv)>#lens,.stage-wrap:has(.cpk-cv)>#loom{display:none}
#game:has(.cpk-cv)::after{background:radial-gradient(ellipse at center,transparent 66%,rgba(21,28,40,.26))}
.work.low:has(.cpk-cv){animation:none;box-shadow:0 0 0 5px rgba(255,90,60,.55)}
.work.low:has(.cpk-cv) #lowfx{display:none}
.cpk .cp-root{background:#060d1c;--a:${AC};color:#eef5ff}
.cpk .cp-root:before{display:none}
.cpk-bg,.cpk-live,.cpk-hur{position:absolute;left:0;top:0;width:100%;height:100%;pointer-events:none}
.cpk-hur{z-index:5;opacity:0}
.cpk .hurry .cpk-hur{animation:cpkHur .5s ease-in-out infinite alternate}
.cpk .alarm .cpk-hur{animation:cpkHur .28s ease-in-out infinite alternate}
@keyframes cpkHur{from{opacity:.25}to{opacity:1}}
.cpk-flash.ok{background:radial-gradient(ellipse at 50% 52%,rgba(120,255,180,.5),rgba(80,240,150,.18) 60%,rgba(60,230,140,0))}
.cpk-flash.bad{background:rgba(255,40,50,.34)}
.cpk .cp-top{height:44px;background:linear-gradient(rgba(${M.pn},.96),rgba(${M.pn},.8));border-bottom:1px solid rgba(var(--a),.55);box-shadow:0 0 14px rgba(var(--a),.28);transition:transform .34s cubic-bezier(.2,.9,.3,1),opacity .3s}
.cpk .cp-body{height:504px;flex:none;grid-template-columns:176px 1fr 164px;padding:9px 10px;transition:transform .34s cubic-bezier(.2,.9,.3,1),opacity .3s}
.cpk .boot .cp-top,.cpk .boot .cp-body,.cpk .alarm .cp-top,.cpk .alarm .cp-body{pointer-events:none}
.cpk .boot .cp-top{transform:translateY(-46px);opacity:0}
.cpk .boot .cp-body{transform:translateY(16px);opacity:0}
.cpk .gone .cp-top,.cpk .gone .cp-body{opacity:0;pointer-events:none}
.cpk .cp-body.qk{animation:cpkQk .4s}
@keyframes cpkQk{0%,100%{transform:none}15%{transform:translate(-9px,3px)}35%{transform:translate(8px,-4px)}55%{transform:translate(-6px,2px)}75%{transform:translate(4px,-1px)}}
.cpk .cp-logo{min-width:200px}
.cpk .cp-logo b{font-size:14px}
.cpk .cp-logo small{font-size:12px;color:rgba(var(--a),1)}
.cpk .cp-logo i{width:28px;height:28px;background:linear-gradient(135deg,rgba(var(--a),1),${M.ask[1]});box-shadow:0 0 12px rgba(var(--a),.6)}
.cpk .cp-help{min-width:200px}
.cpk .cp-ib{height:28px;font-size:13px;border-color:rgba(var(--a),.6);background:${M.ask[1]}}
.cpk .cp-title b{font-size:18px;text-shadow:0 0 12px rgba(var(--a),.7)}
.cpk .cp-title small{font-size:12.5px;color:${M.hi}}
.cpk .cp-pn{position:relative;background:rgba(${M.pn},.84);border-color:rgba(var(--a),.42);box-shadow:inset 0 0 20px rgba(var(--a),.13),0 6px 16px rgba(0,0,0,.35);padding:9px 10px;gap:6px}
.cpk .cp-pn:before,.cpk .cp-pn:after{content:'';position:absolute;width:14px;height:14px;border:2px solid rgba(var(--a),1);pointer-events:none}
.cpk .cp-pn:before{left:-1px;top:-1px;border-right:0;border-bottom:0;border-radius:10px 0 0 0}
.cpk .cp-pn:after{right:-1px;bottom:-1px;border-left:0;border-top:0;border-radius:0 0 10px 0}
.cpk .cp-pn h4{font-size:14px;color:rgba(var(--a),1);border-color:rgba(var(--a),.35)}
.cpk .cp-kv{font-size:12px;color:#a9bfdf}
.cpk .cp-kv b{font-size:14.5px;line-height:1.22}
.cpk .cp-kv b{white-space:pre-line}
.cpk .cp-kv b.cp-tg{color:#ffd76e;font-size:15.5px}
.cpk .cp-ask b em.q{margin:0 -.4em 0 -.36em}
.cpk .cp-steps i{height:24px;font-size:13px;color:#8fa6c8}
.cpk .cp-steps i.on{border-color:rgba(var(--a),1);background:${M.ask[1]};box-shadow:0 0 10px rgba(var(--a),.7)}
.cpk .cp-mid{gap:8px}
.cpk .cp-ask{position:relative;overflow:hidden;max-width:428px;height:46px;padding:5px 14px;background:linear-gradient(${M.ask[0]},${M.ask[1]});box-shadow:0 0 0 1px rgba(255,255,255,.22) inset,0 3px 0 rgba(0,0,0,.45),0 0 16px rgba(var(--a),.4)}
.cpk .cp-ask small{font-size:12px;color:#e4f0ff}
.cpk .cp-ask b{font-size:17px;white-space:nowrap}
.cpk .cp-ask.in b,.cpk .cp-ask.in small{animation:cpkAsk .36s cubic-bezier(.2,1.2,.4,1)}
@keyframes cpkAsk{from{transform:translateX(-26px);opacity:0}}
.cpk .cp-ask.win{background:linear-gradient(#2aa865,#14683c)}
.cpk .cp-ask.lose{background:linear-gradient(#b03038,#6c141c)}
.cpk .cp-q{transition:transform .24s ease-in,opacity .2s}
.cpk .cp-q.out{transform:scale(.94);opacity:0}
.cpk .cp-q.redfx:after,.cpk .cp-q.greenfx:after{inset:-5px}
.cpk .cp-t{opacity:1;animation:cpkIn .34s cubic-bezier(.2,1.2,.4,1) backwards;outline-offset:0;transition:transform .16s cubic-bezier(.2,1.8,.4,1),box-shadow .14s,opacity .25s}
@keyframes cpkIn{from{opacity:0;transform:translateY(16px) scale(.84)}}
.cpk .cp-t:after{box-shadow:inset 0 0 0 1px rgba(255,255,255,.2)}
@media(hover:hover){
.cpk .cp-t:not(.sel):not(.good):not(.bad):hover{box-shadow:0 0 0 2px rgba(var(--a),.9),0 0 12px rgba(var(--a),.55)}
.cpk .cp-split .cp-c:not(.sel):not(.good):not(.bad):hover{box-shadow:inset 0 0 0 2px rgba(var(--a),1)}
.cpk .cp-pc:not(.pick):not(.drag):hover{transform:scale(1.06)}}
.cpk .cp-t.sel{transform:scale(.94);outline:3px solid #8fe6ff;box-shadow:0 0 0 6px rgba(40,150,255,.75),0 0 18px 6px rgba(70,190,255,.75)}
.cpk .cp-t.sel:before,.cpk .cp-t.good:before,.cpk .cp-t.bad:before{content:'✓';position:absolute;left:5px;top:5px;z-index:2;width:28px;height:28px;border-radius:50%;background:linear-gradient(#4cc0ff,#1570e0);color:#fff;font:800 18px/28px 'IBM Plex Sans KR',sans-serif;text-align:center;box-shadow:0 0 0 2px #fff,0 2px 6px rgba(0,0,0,.6);animation:cpkPop .3s cubic-bezier(.2,2.1,.4,1)}
@keyframes cpkPop{from{transform:scale(0) rotate(-70deg)}}
.cpk .cp-t.good{transform:scale(.96);outline:3px solid #b8ffd2;box-shadow:0 0 0 6px rgba(40,200,110,.85),0 0 18px 6px rgba(60,230,130,.75)}
.cpk .cp-t.good:before{background:linear-gradient(#58e094,#178a4a)}
.cpk .cp-t.bad{transform:scale(.96);outline:3px solid #ffc0b8;box-shadow:0 0 0 6px rgba(225,50,50,.9),0 0 16px 5px rgba(255,60,60,.75)}
.cpk .cp-t.bad:before{content:'✕';background:linear-gradient(#ff7a6a,#c01c22)}
.cpk .dimd{filter:brightness(.38) saturate(.35)!important}
.cpk .cp-pz,.cpk .cp-rot{background:rgba(${M.pn},.62);border-radius:10px;box-shadow:0 0 0 1px rgba(var(--a),.25)}
.cpk .cp-t.hint{animation:cpkHint .5s ease-in-out 6 alternate}
.cpk .cp-split .cp-c.hint{animation:cpkHintC .5s ease-in-out 6 alternate}
@keyframes cpkHint{to{box-shadow:0 0 0 5px #ffd166,0 0 22px 6px rgba(255,209,102,.95)}}
@keyframes cpkHintC{to{box-shadow:inset 0 0 0 5px #ffd166,inset 0 0 22px rgba(255,209,102,.95)}}
.cpk .cp-split{opacity:1;animation:cpkIn .4s ease-out backwards;box-shadow:0 0 0 2px rgba(var(--a),.6),0 0 16px rgba(var(--a),.3)}
.cpk .cp-split .cp-c.sel{background:rgba(40,150,255,.1);box-shadow:inset 0 0 0 4px #5fd0ff,inset 0 0 0 5px rgba(0,30,70,.55),inset 0 0 20px rgba(63,190,255,.75)}
.cpk .cp-split .cp-c.sel:before,.cpk .cp-split .cp-c.good:before,.cpk .cp-split .cp-c.bad:before{content:'✓';position:absolute;left:7px;top:7px;width:24px;height:24px;border-radius:50%;background:linear-gradient(#4cc0ff,#1570e0);color:#fff;font:800 15px/24px 'IBM Plex Sans KR',sans-serif;text-align:center;box-shadow:0 0 0 2px #fff,0 2px 5px rgba(0,0,0,.6);animation:cpkPop .3s cubic-bezier(.2,2.1,.4,1)}
.cpk .cp-split .cp-c.good{background:rgba(60,220,130,.14);box-shadow:inset 0 0 0 4px #6af0a4,inset 0 0 0 5px rgba(0,50,24,.6),inset 0 0 18px rgba(60,230,130,.8)}
.cpk .cp-split .cp-c.good:before{background:linear-gradient(#58e094,#178a4a)}
.cpk .cp-split .cp-c.bad{background:rgba(255,60,60,.2);box-shadow:inset 0 0 0 4px #ff7a6e,inset 0 0 0 5px rgba(60,0,0,.6)}
.cpk .cp-split .cp-c.bad:before{content:'✕';background:linear-gradient(#ff7a6a,#c01c22)}
.cpk .cp-pzimg{opacity:1;animation:cpkIn .4s ease-out backwards;box-shadow:0 0 0 2px rgba(var(--a),.7),0 0 16px rgba(var(--a),.35)}
.cpk .cp-pc{opacity:1;animation:cpkIn .35s ease-out backwards}
.cpk .cp-pc.hint{animation:cpHintF .5s ease-in-out 6 alternate}
.cpk .cp-pc.drag{filter:drop-shadow(0 10px 9px rgba(0,0,0,.6)) drop-shadow(0 0 7px #7fe0ff)}
.cpk .cp-pc.good{filter:drop-shadow(0 0 3px #7affb0) drop-shadow(0 0 9px #3cf08c)!important}
.cpk .cp-pc.nope{filter:drop-shadow(0 0 4px #ff6a5e) drop-shadow(0 0 9px #ff3a3a)}
.cpk .cp-tray{background:rgba(${M.pn},.7);border-color:rgba(var(--a),.6)}
.cpk .cp-hole .l{animation-timing-function:steps(14)}
.cpk .cp-hole.mag .l{stroke:#fff;stroke-width:3.4;animation-duration:.5s}
.cpk .cp-disc{opacity:1;animation:cpkIn .4s ease-out backwards;box-shadow:0 0 0 3px rgba(255,255,255,.75),0 0 0 6px ${M.ask[1]};margin-top:2px}
.cpk .cp-rot{gap:10px}
.cpk-dial{position:absolute;left:50%;top:-2px;width:310px;height:310px;margin-left:-155px;pointer-events:none}
.cpk .cp-rbtn{gap:22px}
.cpk .cp-rb{width:118px;height:44px;font-size:18px;border-radius:22px;border:1px solid rgba(255,255,255,.5);background:linear-gradient(${M.ask[0]},${M.ask[1]});box-shadow:0 3px 0 rgba(0,0,0,.5),0 0 14px rgba(var(--a),.55);transition:filter .1s}
.cpk .cp-rb:hover{filter:brightness(1.2)}
.cpk .cp-rb:active{transform:translateY(2px)}
.cpk .cp-rhint{font-size:14px;font-weight:700;height:18px}
.cpk .cp-bt{height:38px;min-width:132px;font-size:16px}
.cpk .cp-bt.re{background:rgba(${M.pn},.95);border-color:rgba(var(--a),.6)}
.cpk .cp-bt.go{background:linear-gradient(#58c4ff,#1a6be0);box-shadow:0 0 0 1px rgba(255,255,255,.4) inset,0 3px 0 #0c3c86,0 0 12px rgba(58,160,255,.5)}
.cpk .cp-bt.go{position:relative}
.cpk .cp-bt.go.rdy:after{content:'';position:absolute;inset:0;border-radius:8px;pointer-events:none;will-change:opacity;box-shadow:0 0 0 1px rgba(255,255,255,.6) inset,0 0 0 4px rgba(120,215,255,.55),0 0 22px rgba(90,190,255,.9);animation:cpkGo .7s ease-in-out infinite alternate}
@keyframes cpkGo{from{opacity:0}to{opacity:1}}
.cpk .cp-tm{font-size:34px;text-shadow:0 0 12px rgba(var(--a),.8)}
.cpk .cp-tm.warn{will-change:transform;animation:cpkTm .5s ease-in-out infinite alternate;color:#ff6a5e}
@keyframes cpkTm{to{transform:scale(1.13)}}
.cpk .cp-tmbar{height:8px}
.cpk .cp-tmbar i{background:linear-gradient(90deg,#2fd67c,rgba(var(--a),1));transition:none;will-change:transform}
.cpk .cp-life{gap:8px}
.cpk .cp-life i{position:relative;width:34px;height:28px;border:0;background:none!important;box-shadow:none!important}
.cpk .cp-life svg{width:30px;height:28px;overflow:visible;will-change:transform}
.cpk .cp-life i.on svg{animation:cpkBeat 1.1s ease-in-out infinite}
.cpk .cp-life i.on:nth-child(2) svg{animation-delay:.18s}
.cpk .cp-life i.on:nth-child(3) svg{animation-delay:.36s}
@keyframes cpkBeat{0%,60%,100%{transform:none}15%{transform:scale(1.14)}30%{transform:scale(.97)}}
.cpk .cp-life .hf{fill:#ff5a80;stroke:#5c0a22;stroke-width:1.6}
.cpk .cp-life .hs{fill:rgba(255,255,255,.75)}
.cpk .cp-life .hc{fill:none;stroke:none}
.cpk .cp-life i.off .hf{fill:#27344c;stroke:#50668a}
.cpk .cp-life i.off .hs{display:none}
.cpk .cp-life i.off .hc{stroke:#8ba0c4;stroke-width:1.8}
.cpk .cp-hb{height:32px;font-size:13.5px}
.cpk .cp-hb:not(:disabled):hover{filter:brightness(1.2);box-shadow:0 0 12px rgba(255,209,102,.6)}
.cpk-lk{display:flex;gap:6px;justify-content:space-between}
.cpk-lk i{position:relative;flex:1;height:42px;border-radius:7px;background:rgba(255,90,90,.12);border:1px solid rgba(255,120,110,.55);display:grid;place-items:center;transition:background .3s,border-color .3s}
.cpk-lk svg{width:26px;height:32px;overflow:visible}
.cpk-lk .sh{fill:none;stroke:#c3cede;stroke-width:3.4;transform-origin:21px 15px;transform-box:view-box;transition:transform .3s cubic-bezier(.2,2,.4,1)}
.cpk-lk .bd{fill:#ff8a6e;stroke:#3a1210;stroke-width:1.6;transition:fill .2s}
.cpk-lk .ky{fill:#3a1210}
.cpk-lk i.open{background:rgba(50,220,130,.2);border-color:#5cf0a0;box-shadow:0 0 12px rgba(60,230,140,.6)}
.cpk-lk i.open .sh{transform:translateY(-4px) rotate(24deg)}
.cpk-lk i.open .bd{fill:#4fe08e;stroke:#0a3a1e}
.cpk .cp-bot{gap:0}
.cpk .cp-say{font-size:12.5px;line-height:1.28;min-height:42px;padding:5px 7px;display:grid;place-items:center;font-weight:600}
.cpk .cp-say.pop{animation:cpkSay .26s cubic-bezier(.2,1.8,.4,1)}
@keyframes cpkSay{from{transform:scale(.8) translateY(8px)}}
.cpk-bot{width:144px;height:136px;display:block;margin-top:2px}
.cpk-call{margin-top:auto;border:2px solid rgba(var(--a),.8);border-radius:6px;background:#0c0f1a;overflow:hidden;box-shadow:0 0 12px rgba(var(--a),.3);flex:none}
.cpk-call.hit{animation:cpkCall .45s ease-out}
@keyframes cpkCall{30%{box-shadow:0 0 0 3px var(--cl,#ffd36b),0 0 24px var(--cl,#ffd36b)}}
.cpk-call b{display:flex;align-items:center;gap:5px;height:19px;padding:0 7px;color:#fff;font:700 12px/19px 'IBM Plex Sans KR',sans-serif;background:linear-gradient(${M.ask[1]},#10131e)}
.cpk-call b u{width:8px;height:8px;border-radius:50%;background:#ff5a4a;box-shadow:0 0 6px #ff5a4a}
.cpk-call canvas{display:block;width:152px;height:90px}
.cpk-call p{margin:0;height:24px;font:700 12.5px/24px 'IBM Plex Sans KR',sans-serif;text-align:center;color:#ffe9b0;background:#0c0f1a;white-space:nowrap}
.cpk .cp-howto{z-index:8}
.cpk .cp-howto div{font-size:14px;max-width:520px;background:rgba(${M.pn},.98);border-color:rgba(var(--a),.8);box-shadow:0 0 30px rgba(var(--a),.35)}
.cpk .cp-howto b{font-size:17px;color:rgba(var(--a),1)}
@media (prefers-reduced-motion:reduce){.cpk .cp-body.qk,.cpk .hurry .cpk-hur,.cpk .alarm .cpk-hur{animation:none}
.cpk .hurry .cpk-hur,.cpk .alarm .cpk-hur{opacity:.6}}
`));
      const cl01 = v => Math.max(0, Math.min(1, v)), eOut = k => 1 - (1 - k) * (1 - k), eBack = k => { k = cl01(k); const s = 1.9, q = k - 1; return 1 + (s + 1) * q * q * q + s * q * q; }, L2 = (a, b, k) => a + (b - a) * k;
      const glowA = glowOf(...AC.split(',').map(Number)), GLY = glowOf(255, 255, 255), IMG = (q, k, x, y, r, a) => { q.globalAlpha = a == null ? 1 : a; q.drawImage(k, x - r, y - r, r * 2, r * 2); q.globalAlpha = 1; };
      const LN = (q, pts, col, lw) => { q.strokeStyle = col; q.lineWidth = lw || 2; q.beginPath(); pts.forEach((p, i) => i ? q.lineTo(p[0], p[1]) : q.moveTo(p[0], p[1])); q.stroke(); }, EL = (q, x, y, rx, ry, f) => { q.fillStyle = f; q.beginPath(); q.ellipse(x, y, Math.max(0, rx), Math.max(0, ry == null ? rx : ry), 0, 0, 7); q.fill(); };

      /* ---------- 단말기가 놓인 곳 5곳(한 번만 구움) ---------- */
      const [bgK, bq] = mk(W, H); bgK.className = 'cpk-bg'; { const q = bq; q.fillStyle = G2(q, 0, H, M.bg); q.fillRect(0, 0, W, H); const FY = 404;
        const fl = (a, b) => { q.fillStyle = G2(q, FY, H, [a, b]); q.fillRect(0, FY, W, H - FY); for (let i = -14; i <= 14; i++) LN(q, [[426 + i * 44, FY], [426 + i * 128, H]], ac(.2), 1.4); for (let k = 0, y = FY; k < 8; k++, y += 5 + k * 4.4) LN(q, [[0, y], [W, y]], ac(.24), 1.4); };
        if (M.id === 'lobby') { for (let i = 0; i < 6; i++) { const x = 30 + i * 158; q.fillStyle = GX(q, x - 46, x + 46, ['rgba(190,226,255,.05)', 'rgba(190,226,255,.17)', 'rgba(190,226,255,.05)']); q.fillRect(x - 60, 58, 120, FY - 58); q.fillStyle = GX(q, x + 60, x + 78, ['#4a6a96', '#1b3052']); q.fillRect(x + 62, 40, 16, FY - 40); }
          for (let i = 0; i < 5; i++) { const x = 90 + i * 168; EL(q, x, 40, 54, 9, 'rgba(255,255,255,.7)'); IMG(q, glowA, x, 46, 90, .5); } fl('#0c2142', '#050d1e');
          for (let i = 0; i < 6; i++) { const x = 24 + i * 160; EL(q, x + 24, 470, 40, 8, 'rgba(0,0,0,.35)'); RR(q, x, 372, 48, 96, 7, GX(q, x, x + 48, ['#5c7398', '#c4d4ea', '#40557a']), '#0a1424', 2.6); RR(q, x + 8, 380, 32, 14, 3, '#0a1a30', '#0a1424', 1.5); q.fillStyle = i % 2 ? '#ff6a5a' : '#5cf0a0'; q.fillRect(x + 14, 385, 20, 4); IMG(q, i % 2 ? glowR : glowG, x + 24, 387, 26, .5); if (i < 5) { q.fillStyle = 'rgba(150,215,255,.3)'; q.fillRect(x + 48, 400, 48, 46); LN(q, [[x + 48, 400], [x + 96, 400], [x + 96, 446], [x + 48, 446]], 'rgba(220,244,255,.75)', 2); } } }
        if (M.id === 'server') { fl('#07282c', '#02100f'); for (const s of [-1, 1]) for (let k = 4; k >= 0; k--) { const x = 426 + s * (110 + k * 74), w = 60 + k * 12, y0 = 128 - k * 26, y1 = FY + 8 + k * 26, x0 = s > 0 ? x : x - w; RR(q, x0, y0, w, y1 - y0, 4, GX(q, x0, x0 + w, s > 0 ? ['#1c4248', '#0a1e22'] : ['#0a1e22', '#1c4248']), '#020a0c', 2.6); for (let y = y0 + 10; y < y1 - 14; y += 15) { q.fillStyle = '#04100f'; q.fillRect(x0 + 6, y, w - 12, 11); q.fillStyle = 'rgba(255,255,255,.12)'; q.fillRect(x0 + 6, y, w - 12, 1.4); for (let i = 0; i < 5; i++) if (rr() < .62) { q.fillStyle = ['#5cffd8', '#5cffd8', '#7ab8ff', '#ffcf5a', '#ff7a6a'][Math.floor(rr() * 5)]; q.fillRect(x0 + 10 + i * (w - 20) / 5, y + 4, 4, 3.4); } } }
          IMG(q, glowA, 426, 270, 190, .75); q.fillStyle = 'rgba(210,255,246,.4)'; q.fillRect(392, 150, 68, 250); for (let i = 0; i < 9; i++) { q.strokeStyle = ['#2fb8a4', '#e8a84a', '#5a8ae0'][i % 3]; q.lineWidth = 3; q.beginPath(); q.moveTo(60 + i * 92, 0); q.quadraticCurveTo(90 + i * 92, 46 + rr() * 26, 150 + i * 92, 0); q.stroke(); } }
        if (M.id === 'night') { for (let r = 0; r < 3; r++) for (let i = 0; i < 6; i++) { const x = 18 + i * 138, y = 52 + r * 104; RR(q, x, y, 128, 94, 5, '#0b0820', '#3f3470', 3); q.fillStyle = G2(q, y + 5, y + 89, ['#2c2266', '#171040']); q.fillRect(x + 5, y + 5, 118, 84); const k = (i + r * 2) % 5;
            if (k === 0) { q.strokeStyle = '#8affc0'; q.lineWidth = 2; q.beginPath(); for (let u = 0; u < 12; u++) q.lineTo(x + 10 + u * 10, y + 50 + (rr() - .5) * 44); q.stroke(); } else if (k === 1) for (let u = 0; u < 9; u++) { const v = 12 + rr() * 54; q.fillStyle = u % 3 ? '#8a72f0' : '#ffb86a'; q.fillRect(x + 11 + u * 12, y + 82 - v, 8, v); } else if (k === 2) { q.strokeStyle = ac(.8); q.lineWidth = 1.6; for (const u of [12, 24, 36]) { q.beginPath(); q.arc(x + 64, y + 47, u, 0, 7); q.stroke(); } LN(q, [[x + 64, y + 47], [x + 92, y + 24]], '#8affc0', 2.4); } else if (k === 3) { q.fillStyle = 'rgba(200,190,255,.5)'; for (let u = 0; u < 6; u++) q.fillRect(x + 12, y + 14 + u * 11, 30 + rr() * 70, 4); } else { q.fillStyle = '#6a58c0'; for (let u = 0; u < 5; u++) { const v = 18 + rr() * 40; q.fillRect(x + 12 + u * 22, y + 86 - v, 18, v); } }
            q.fillStyle = 'rgba(255,255,255,.07)'; q.beginPath(); q.moveTo(x + 5, y + 5); q.lineTo(x + 70, y + 5); q.lineTo(x + 30, y + 89); q.lineTo(x + 5, y + 89); q.fill(); }
          fl('#17103a', '#080518'); RR(q, 60, 420, 732, 26, 8, G2(q, 420, 446, ['#584a96', '#2a2052']), '#080518', 3); for (let i = 0; i < 40; i++) { q.fillStyle = ['#8affc0', '#ffb86a', '#b89cff', '#ff7a8a'][i % 4]; q.fillRect(84 + i * 17.4, 428, 9, 5); } }
        if (M.id === 'vault') { q.fillStyle = 'rgba(0,0,0,.22)'; for (let y = 0; y < FY; y += 44) { q.fillRect(0, y, W, 3); for (let x = (y / 44 % 2) * 60; x < W; x += 120) q.fillRect(x, y, 3, 44); } IMG(q, glowW, 426, 236, 330, .45); for (const [r, a, b] of [[196, '#8a6a34', '#3a280e'], [174, '#e8cf96', '#8a6628'], [150, '#6a5228', '#3c2a10'], [132, '#c8ac70', '#6c4e1e']]) { q.fillStyle = G2(q, 236 - r, 236 + r, [a, b]); q.beginPath(); q.arc(426, 236, r, 0, 7); q.fill(); q.strokeStyle = '#1a1006'; q.lineWidth = 3; q.stroke(); }
          for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8; EL(q, 426 + Math.cos(a) * 162, 236 + Math.sin(a) * 162, 7, 7, '#1a1006'); EL(q, 425 + Math.cos(a) * 162, 235 + Math.sin(a) * 162, 5, 5, '#ffe9b0'); } for (let i = 0; i < 6; i++) { q.save(); q.translate(426, 236); q.rotate(i * Math.PI / 3); RR(q, 20, -8, 96, 16, 8, G2(q, -8, 8, ['#fff0c8', '#a87c34']), '#1a1006', 2.4); q.restore(); } EL(q, 426, 236, 34, 34, '#1a1006'); q.fillStyle = G2(q, 206, 266, ['#ffecc0', '#a87832']); q.beginPath(); q.arc(426, 236, 30, 0, 7); q.fill(); fl('#2a1b0a', '#0e0803');
          for (const x0 of [40, 690]) for (let r = 0; r < 3; r++) for (let i = 0; i < 3 - r; i++) RR(q, x0 + i * 42 + r * 21, 452 - r * 17, 40, 16, 3, G2(q, 452 - r * 17, 468 - r * 17, ['#fff2b8', '#d09a2c']), '#3a2408', 2); }
        if (M.id === 'roof') { q.fillStyle = '#fff'; for (let i = 0; i < 120; i++) { q.globalAlpha = .2 + rr() * .7; const s = rr() < .1 ? 2.4 : 1.3; q.fillRect(rr() * W, rr() * 300, s, s); } q.globalAlpha = 1; IMG(q, glowW, 690, 104, 130, .5); EL(q, 690, 104, 38, 38, '#fbf6d8'); EL(q, 678, 94, 8, 8, 'rgba(160,160,120,.35)'); EL(q, 702, 114, 10, 10, 'rgba(160,160,120,.3)'); for (let x = -4; x < W; x += 44) { const b = 50 + rr() * 120; q.fillStyle = '#082019'; q.fillRect(x, FY - b, 41, b); q.fillStyle = 'rgba(255,226,140,.8)'; for (let y = FY - b + 8; y < FY - 8; y += 12) for (let k = 0; k < 4; k++) if (rr() < .3) q.fillRect(x + 5 + k * 9, y, 5, 5); }
          for (const [x, hh] of [[126, 250], [600, 200]]) { for (const s of [-1, 1]) LN(q, [[x + s * 26, FY], [x, FY - hh]], '#9ab8ac', 4); for (let k = 1; k < 7; k++) { const y = FY - hh * k / 7, w = 26 * (1 - k / 7); LN(q, [[x - w, y], [x + w, y]], '#9ab8ac', 2.4); LN(q, [[x - w, y], [x + 26 * (1 - (k - 1) / 7), FY - hh * (k - 1) / 7]], '#5c7a70', 2); } EL(q, x, FY - hh - 5, 6, 6, '#ff5a4a'); IMG(q, glowR, x, FY - hh - 5, 32, .8); }
          q.fillStyle = '#31584a'; q.fillRect(290, 340, 18, 66); q.save(); q.translate(300, 300); q.rotate(-.6); q.fillStyle = G2(q, -52, 52, ['#f4fff8', '#8ab0a0']); q.beginPath(); q.ellipse(0, 0, 30, 66, 0, 0, 7); q.fill(); q.strokeStyle = '#06140f'; q.lineWidth = 3; q.stroke(); EL(q, 8, 0, 18, 50, 'rgba(20,60,46,.35)'); LN(q, [[6, -30], [58, 0], [6, 30]], '#c8dcd2', 3); EL(q, 58, 0, 6, 6, '#ffcf5a'); q.restore(); fl('#0c3024', '#04120d'); }
        q.fillStyle = 'rgba(3,7,16,.3)'; q.fillRect(0, 0, W, H); }
      /* 회로 빛 길: 사진 바깥 여백으로만 지나감 */
      const PATHS = [[[0, 45], [852, 45]], [[852, 541], [0, 541]], [[186, 132], [206, 132], [228, 154], [228, 292], [240, 304]], [[186, 430], [200, 430], [218, 412], [218, 346], [240, 324]], [[678, 118], [660, 118], [636, 142], [636, 270], [624, 282]], [[678, 420], [664, 420], [646, 402], [646, 326], [624, 304]]].map(p => { let L = 0; const cum = [0]; for (let i = 1; i < p.length; i++) { L += Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); cum.push(L); } return { p, cum, L }; });
      { const q = bq; for (const { p } of PATHS) { LN(q, p, ac(.12), 6); LN(q, p, ac(.42), 1.6); for (const e of [p[0], p[p.length - 1]]) { EL(q, e[0], e[1], 5, 5, ac(.3)); EL(q, e[0], e[1], 2.6, 2.6, M.hi); } } }
      const live = h('canvas', { class: 'cpk-live', width: W, height: H }), lq = live.getContext('2d'), strip = [0, 1, 2, 3].map(k => { const e = document.createElement('canvas'); e.width = 10; e.height = 468; const q = e.getContext('2d'); F(q, 11, 700); q.textAlign = 'center'; for (let y = 10, i = 0; y < 468; y += 13, i++) { q.globalAlpha = .28 + ((i * 7 + k * 3) % 10) / 14; q.fillStyle = i % 9 === 0 ? '#fff' : `rgb(${AC})`; q.fillText('0110ㅈㄹ10ㅅㅅ01101001'[(i * 5 + k * 7) % 18], 5, y); } return e; }); let lAcc = 1;
      const at1 = (P, d) => { let i = 1; while (i < P.cum.length - 1 && P.cum[i] < d) i++; const k = cl01((d - P.cum[i - 1]) / (P.cum[i] - P.cum[i - 1])), a = P.p[i - 1], b = P.p[i]; return [L2(a[0], b[0], k), L2(a[1], b[1], k)]; };
      const liveStep = (dt, hot2) => { lAcc = 0; const q = lq, v = hot2 ? 2.1 : 1; q.clearRect(0, 0, W, H); q.globalAlpha = hot2 ? .85 : .6; [[192, 0, 26], [201, 1, -19], [656, 2, 22], [666, 3, -28]].forEach(([x, k, s]) => { const o = Math.round(((t * s * v) % 468 + 468) % 468); if (o > 0) q.drawImage(strip[k], 0, 468 - o, 10, o, x, 60, 10, o); if (o < 468) q.drawImage(strip[k], 0, 0, 10, 468 - o, x, 60 + o, 10, 468 - o); });
        q.globalAlpha = 1; q.globalCompositeOperation = 'lighter'; const im = hot2 ? glowR : glowA; PATHS.forEach((P, i) => { for (let n = 0; n < (i < 2 ? 3 : 1); n++) { const d = (t * (i < 2 ? 210 : 92) * v + i * 61 + n * P.L / 3) % (P.L + 40); for (let j = 0; j < 5; j++) { const u = d - j * 7; if (u < 0 || u > P.L) continue; const [x, y] = at1(P, u), r = 8 - j * 1.2; q.globalAlpha = 1 - j * .19; q.drawImage(im, x - r, y - r, r * 2, r * 2); if (!j) { q.fillStyle = '#fff'; q.fillRect(x - 1.2, y - 1.2, 2.4, 2.4); } } } }); q.globalAlpha = 1; q.globalCompositeOperation = 'source-over'; };
      const hurEl = h('canvas', { class: 'cpk-hur', width: 426, height: 274 }); { const q = hurEl.getContext('2d'); q.scale(.5, .5); for (const [x0, y0, x1, y1, rx, ry, rw, rh] of [[0, 0, 0, 54, 0, 0, W, 54], [0, H, 0, H - 40, 0, H - 40, W, 40], [0, 0, 60, 0, 0, 0, 60, H], [W, 0, W - 60, 0, W - 60, 0, 60, H]]) { const gr = q.createLinearGradient(x0, y0, x1, y1); gr.addColorStop(0, 'rgba(255,40,50,.62)'); gr.addColorStop(1, 'rgba(255,40,50,0)'); q.fillStyle = gr; q.fillRect(rx, ry, rw, rh); } }

      /* ---------- 방패(단말기 색 · 빨강) · 자물쇠 · 하트 ---------- */
      const shp = (q, w, hh) => { q.beginPath(); q.moveTo(0, -hh / 2); q.quadraticCurveTo(w * .25, -hh * .39, w / 2, -hh * .38); q.lineTo(w / 2, hh * .02); q.bezierCurveTo(w / 2, hh * .27, w * .24, hh * .41, 0, hh / 2); q.bezierCurveTo(-w * .24, hh * .41, -w / 2, hh * .27, -w / 2, hh * .02); q.lineTo(-w / 2, -hh * .38); q.quadraticCurveTo(-w * .25, -hh * .39, 0, -hh / 2); q.closePath(); };
      const lockD = (q, x, y, s, op, body, line) => { const ln = line || '#1a0e08'; q.save(); q.translate(x, y); q.scale(s, s); q.lineCap = 'round'; q.save(); q.translate(15, -op * 9); q.rotate(op * .42); q.translate(-15, 0); for (const [cc, lw] of [[ln, 13], ['#dfe8f4', 8]]) { q.strokeStyle = cc; q.lineWidth = lw; q.beginPath(); q.moveTo(-15, 4); q.lineTo(-15, -12); q.arc(0, -12, 15, Math.PI, 0); q.lineTo(15, 4); q.stroke(); } q.restore(); RR(q, -26, 0, 52, 40, 8, G2(q, 0, 40, body), ln, 4); q.fillStyle = 'rgba(255,255,255,.35)'; q.fillRect(-20, 4, 40, 5); EL(q, 0, 17, 6, 6, ln); q.fillStyle = ln; q.fillRect(-3, 18, 6, 13); q.lineCap = 'butt'; q.restore(); };
      const shieldK = (red, bare) => { const [k, q] = mk(330, 380), a = red ? '255,90,80' : AC; q.translate(165, 190); q.lineJoin = 'round'; for (const [lw, al] of [[34, .07], [24, .1], [14, .16]]) { shp(q, 270, 320); q.strokeStyle = `rgba(${a},${al})`; q.lineWidth = lw; q.stroke(); } shp(q, 270, 320); q.fillStyle = '#060b18'; q.fill(); shp(q, 262, 311); q.fillStyle = G2(q, -156, 156, red ? ['#ffd8d0', '#d0453c', '#5a1012', '#c0423a'] : [M.hi, `rgb(${a})`, M.ask[1], `rgb(${a})`]); q.fill(); shp(q, 230, 276); q.fillStyle = '#060b18'; q.fill(); shp(q, 224, 269); q.fillStyle = G2(q, -134, 134, red ? ['#8a1e1e', '#4a0c10', '#2a060a'] : [M.ask[0], M.ask[1], '#081428']); q.fill();
        q.save(); shp(q, 224, 269); q.clip(); q.strokeStyle = `rgba(${a},.3)`; q.lineWidth = 1.4; for (let r = -6; r < 7; r++) for (let i = -5; i < 6; i++) { const x = i * 27 + (r % 2 ? 13.5 : 0), y = r * 23; q.beginPath(); for (let n = 0; n < 6; n++) { const u = n * Math.PI / 3 + Math.PI / 6; q.lineTo(x + Math.cos(u) * 15, y + Math.sin(u) * 15); } q.closePath(); q.stroke(); } q.fillStyle = 'rgba(255,255,255,.13)'; q.beginPath(); q.moveTo(-120, -140); q.lineTo(20, -140); q.lineTo(-60, 140); q.lineTo(-120, 140); q.fill(); q.restore(); shp(q, 224, 269); q.strokeStyle = 'rgba(255,255,255,.5)'; q.lineWidth = 2; q.stroke();
        if (red) lockD(q, 0, -30, 1.7, 0, ['#ffb07a', '#d8402e'], '#2a0608'); else { EL(q, 0, -48, 37, 37, '#060b18'); q.beginPath(); q.moveTo(-66, 52); q.bezierCurveTo(-66, -4, 66, -4, 66, 52); q.closePath(); q.fill(); q.fillStyle = G2(q, -84, 48, ['#ffffff', M.hi]); q.beginPath(); q.arc(0, -48, 32, 0, 7); q.fill(); q.beginPath(); q.moveTo(-60, 47); q.bezierCurveTo(-60, 2, 60, 2, 60, 47); q.closePath(); q.fill(); }
        if (!bare) RR(q, -74, 62, 148, 34, 6, '#060b18', red ? '#ff9a8a' : M.hi, 2); if (!bare) TX(q, '지력상사 보안', 0, 80, 18, '#fff'); return k; };
      const SHB = shieldK(false); let SHR = null;
      const HP = new Path2D('M15 26C-6 12 6 -1 15 7C24 -1 36 12 15 26Z');
      /* ---------- 레이저 띠 · 붉은 등 ---------- */
      const beamOf = rgb => { const [k, q] = mk(400, 90); q.fillStyle = G2(q, 0, 84, [`rgba(${rgb},0)`, `rgba(${rgb},.1)`, `rgba(${rgb},.42)`]); q.fillRect(11, 0, 378, 84); q.fillStyle = `rgb(${rgb})`; q.fillRect(4, 82, 392, 5); q.fillStyle = '#fff'; q.fillRect(4, 83.4, 392, 2.2); return k; }, BMA = beamOf('90,210,255');
      const sirK = (() => { const [k, q] = mk(260, 260); for (const a0 of [0, Math.PI]) for (let i = 0; i < 9; i++) { q.fillStyle = 'rgba(255,60,50,.06)'; q.beginPath(); q.moveTo(130, 130); q.arc(130, 130, 128, a0 - .42 + i * .04, a0 + .42 - i * .04); q.fill(); } q.globalCompositeOperation = 'destination-in'; const gr = q.createRadialGradient(130, 130, 0, 130, 130, 128); gr.addColorStop(0, '#000'); gr.addColorStop(1, 'rgba(0,0,0,0)'); q.fillStyle = gr; q.fillRect(0, 0, 260, 260); return k; })();
      /* 데이터 조각 · 홀로그램 고리(미리 구움) */
      const ringK = (() => { const [k, q] = mk(420, 420); q.translate(210, 210); q.lineCap = 'butt'; for (const [r, lw, n, f, al] of [[204, 3, 3, .62, .8], [192, 9, 60, .4, .5], [176, 2, 1, 1, .5]]) { q.strokeStyle = ac(al); q.lineWidth = lw; for (let i = 0; i < n; i++) { const a = i * Math.PI * 2 / n; q.beginPath(); q.arc(0, 0, r, a, a + Math.PI * 2 / n * f); q.stroke(); } } return k; })();

      /* ---------- 안내 로봇 JR-BOT(코드 그림): 표정 · 팔 · 안테나 ---------- */
      const botParts = red => { const [hd, q] = mk(104, 84), c0 = red ? ['#ffe4e0', '#f0a49c', '#c05a56'] : ['#ffffff', '#d6e6fb', '#8fb2de'], ln = red ? '#4a1014' : '#14304e'; for (const x of [2, 90]) RR(q, x, 34, 12, 26, 5, G2(q, 34, 60, red ? ['#ff9a8a', '#b02a2a'] : ['#8fd0ff', '#2a6fc0']), ln, 2.4); RR(q, 10, 10, 84, 68, 24, G2(q, 10, 78, c0), ln, 3); q.fillStyle = 'rgba(255,255,255,.75)'; q.beginPath(); q.ellipse(40, 18, 22, 4.5, -.1, 0, 7); q.fill(); RR(q, 18, 24, 68, 38, 15, '#071426', ln, 2.4); q.fillStyle = 'rgba(255,255,255,.09)'; q.beginPath(); q.moveTo(28, 26); q.lineTo(50, 26); q.lineTo(34, 60); q.lineTo(24, 58); q.lineTo(20, 38); q.fill();
          const [bd, b] = mk(76, 54); RR(b, 8, 4, 60, 40, 15, G2(b, 4, 44, c0), ln, 3); RR(b, 16, 13, 44, 17, 5, red ? '#5a1014' : '#0f2a50', ln, 1.6); TX(b, 'JR-BOT', 38, 22, 10.5, red ? '#ffb0a4' : '#8fe0ff'); b.fillStyle = red ? '#ff8a7a' : '#5cc8ff'; b.fillRect(26, 36, 24, 3); return { hd, bd, ln, c0 }; };
      const BP = [botParts(false), botParts(true)], bot = { mood: 'idle', mt: 0, talk: 0, lx: 0, ly: 0, blink: 2, sw: 0, hop: 0, sel: 0 };
      const botDraw = (q, x, y, s, m) => { const red = m === 'alarm', P = BP[red ? 1 : 0], j = m === 'happy' ? -Math.abs(Math.sin(t * 8)) * 11 : m === 'sad' ? 3 : Math.sin(t * 2.4) * 2.5, sx = red || m === 'warn' ? Math.sin(t * 46) * 1.5 : 0;
        q.save(); q.translate(x, y); q.scale(s, s); EL(q, 0, 0, 34 + j * .8, 5.5, 'rgba(0,0,0,.4)'); /* 추진 불빛 */ q.globalCompositeOperation = 'lighter'; IMG(q, red ? glowR : glowA, 0, -8 + j * .3, 22 + Math.sin(t * 20) * 2, .85); q.globalCompositeOperation = 'source-over'; q.translate(sx, j);
        /* 팔 */ const arm = (sd, ex, ey, hx, hy) => { q.lineCap = 'round'; q.lineJoin = 'round'; for (const [cc, lw] of [[P.ln, 13], [P.c0[1], 8]]) { q.strokeStyle = cc; q.lineWidth = lw; q.beginPath(); q.moveTo(sd * 27, -42); q.lineTo(sd * ex, ey); q.lineTo(sd * hx, hy); q.stroke(); } EL(q, sd * hx, hy, 8.4, 8.4, P.ln); EL(q, sd * hx, hy, 6, 6, P.c0[0]); q.lineCap = 'butt'; }, w = Math.sin(t * 10) * 5;
        if (m === 'happy') { arm(-1, 44, -56, 50 + w * .4, -84 + w); arm(1, 44, -56, 50 - w * .4, -84 - w); } else if (m === 'sad') { arm(-1, 34, -30, 30, -16); arm(1, 34, -30, 30, -16); } else if (red) { arm(-1, 46, -48, 32, -64 + w * .5); arm(1, 46, -48, 32, -64 - w * .5); } else if (m === 'warn') { arm(-1, 42, -42, 46, -60 + w); arm(1, 42, -42, 46, -60 - w); } else if (m === 'scan') { arm(-1, 40, -34, 52, -46); arm(1, 38, -30, 36, -18); } else { arm(-1, 38, -30, 38, -16 + Math.sin(t * 2.4)); if (bot.talk > 0) arm(1, 42, -40, 50, -58 + w * .7); else arm(1, 38, -30, 38, -16 - Math.sin(t * 2.4)); }
        q.drawImage(P.bd, -38, -60, 76, 54); q.drawImage(P.hd, -52, -130, 104, 84);
        /* 안테나 */ LN(q, [[0, -120], [0, -132]], P.ln, 4); const bc = red ? '#ff4a3a' : m === 'happy' ? '#6affa0' : m === 'sad' ? '#ffb04a' : m === 'warn' ? '#ff8a4a' : '#5cd0ff', on = red || m === 'warn' ? (Math.sin(t * 16) > 0 ? 1 : .25) : .6 + .4 * Math.sin(t * 4); q.globalCompositeOperation = 'lighter'; IMG(q, red || m === 'warn' ? glowR : m === 'happy' ? glowG : glowA, 0, -136, 19, on); q.globalCompositeOperation = 'source-over'; EL(q, 0, -136, 6.4, 6.4, P.ln); EL(q, 0, -136, 4.6, 4.6, bc); EL(q, -1.4, -137.6, 1.5, 1.5, '#fff');
        /* 눈 · 입 */ const ec = red ? '#ff6a5a' : m === 'happy' ? '#7affb0' : '#6ae4ff', ey = -88, lx = bot.lx * 5, ly = bot.ly * 3.2; q.strokeStyle = ec; q.fillStyle = ec; q.lineCap = 'round'; q.lineJoin = 'round'; q.lineWidth = 4;
        if (m === 'happy') { for (const e of [-15, 15]) { q.beginPath(); q.moveTo(e - 7, ey + 3); q.lineTo(e, ey - 5); q.lineTo(e + 7, ey + 3); q.stroke(); } } else if (red) { for (const e of [-1, 1]) { q.beginPath(); q.moveTo(e * 23, ey - 7); q.lineTo(e * 9, ey); q.lineTo(e * 23, ey + 7); q.stroke(); } } else if (m === 'sad') { for (const e of [-1, 1]) { EL(q, e * 15, ey + 2, 5, 5.6, ec); q.strokeStyle = ec; q.beginPath(); q.moveTo(e * 24, ey - 5); q.lineTo(e * 10, ey - 10); q.stroke(); } } else if (m === 'scan') { const v = Math.sin(t * 9) * 24; q.globalCompositeOperation = 'lighter'; IMG(q, glowA, v, ey, 16, 1); q.globalCompositeOperation = 'source-over'; q.fillStyle = '#fff'; q.fillRect(v - 2, ey - 14, 4, 28); q.fillStyle = 'rgba(106,228,255,.5)'; q.fillRect(-28, ey - 1, 56, 2); }
        else { const bl = bot.blink < .12 ? .12 : 1, big = m === 'warn' ? 1.15 : 1; for (const e of [-15, 15]) { EL(q, e + lx, ey + ly, 6 * big, 7.6 * big * bl, ec); if (bl === 1) EL(q, e + lx - 1.8, ey + ly - 2.6, 1.9, 1.9, '#fff'); } }
        q.strokeStyle = P.ln; q.lineWidth = 3; q.beginPath(); if (bot.talk > 0 && !red) { const mo = 2 + Math.abs(Math.sin(t * 13)) * 4; EL(q, 0, -60, 6, mo, P.ln); EL(q, 0, -59, 3.6, mo * .6, '#ff8a9a'); } else if (m === 'happy') { q.fillStyle = P.ln; q.arc(0, -63, 8, 0, Math.PI); q.fill(); } else if (m === 'sad' || red) { q.arc(0, -54, 7, Math.PI * 1.15, Math.PI * 1.85); q.stroke(); } else { q.arc(0, -65, 7, Math.PI * .15, Math.PI * .85); q.stroke(); } q.lineCap = 'butt';
        if (m === 'happy') { EL(q, -33, -70, 5.5, 3.4, 'rgba(255,120,140,.6)'); EL(q, 33, -70, 5.5, 3.4, 'rgba(255,120,140,.6)'); } if (m === 'sad' || m === 'warn') { const u = (t * 1.3) % 1; q.globalAlpha = 1 - u; q.fillStyle = '#8fe4ff'; q.strokeStyle = P.ln; q.lineWidth = 1.6; q.beginPath(); q.moveTo(44, -118 + u * 22); q.quadraticCurveTo(52, -105 + u * 22, 44, -103 + u * 22); q.quadraticCurveTo(36, -105 + u * 22, 44, -118 + u * 22); q.fill(); q.stroke(); q.globalAlpha = 1; } q.restore(); };
      const [botC, btq] = mk(144, 136); botC.className = 'cpk-bot'; let bAcc = 1;
      const botMood = () => bot.mt > 0 ? bot.mood : END && END.k === 'fail' ? 'alarm' : hurN ? 'warn' : 'idle';
      const botStep = (dt, go) => { bot.mt -= dt; bot.talk -= dt; bot.blink -= dt; if (bot.blink < 0) bot.blink = 1.6 + Math.random() * 3; if (!go) return; bAcc = 0; btq.clearRect(0, 0, 144, 136); botDraw(btq, 72, 130, .88, botMood()); };
      const botDo = (m, d) => { bot.mood = m; bot.mt = d || 1.4; };

      /* ---------- 지부장 화상 화면(네모 창 안에서만) ---------- */
      const camBgOf = (w, hh) => { const [k, q] = mk(w, hh); q.fillStyle = G2(q, 0, hh, ['#5a6a94', '#2c3656']); q.fillRect(0, 0, w, hh); q.fillStyle = 'rgba(255,255,255,.06)'; for (let x = 0; x < w; x += w / 6) q.fillRect(x, 0, w / 12, hh); RR(q, w * .72, hh * .1, w * .24, hh * .42, 3, G2(q, hh * .1, hh * .52, ['#ff9a6a', '#ffe0a0']), '#d8d2c4', 3); q.fillStyle = '#d8d2c4'; q.fillRect(w * .84 - 1, hh * .1, 2.4, hh * .42); RR(q, w * .03, hh * .1, w * .23, hh * .72, 3, '#5e3e28', '#2c1a10', 2); for (let r = 0; r < 3; r++) { const y = hh * (.14 + r * .235), bh = hh * .19; for (let i = 0; i < 6; i++) { q.fillStyle = ['#c8503f', '#e8b04a', '#4a8ac0', '#5aa87a', '#e8e0cc', '#7a5aa0'][(i + r * 2) % 6]; q.fillRect(w * .045 + i * w * .034, y + (i % 3) * 1.5, w * .029, bh - (i % 3) * 1.5); } q.fillStyle = '#2c1a10'; q.fillRect(w * .03, y + bh, w * .23, 2); } return k; };
      const deskOf = (q, w, y, hh, px) => { q.fillStyle = G2(q, y, y + hh, ['#b87a44', '#6a3e20']); q.fillRect(0, y, w, hh); q.fillStyle = '#eab878'; q.fillRect(0, y, w, 2.2); q.fillStyle = '#2c1608'; q.fillRect(0, y - 1.6, w, 1.8); F(q, px); const nw = q.measureText('지부장 지피티').width + px; RR(q, w / 2 - nw / 2, y + hh / 2 - px * .72, nw, px * 1.5, 3, '#f2e2b0', '#4a3a1c', 1.6); TX(q, '지부장 지피티', w / 2, y + hh / 2 + .5, px, '#3a2a10'); };
      const [camC, vq] = mk(152, 90), capEl = h('p', null, ''), callEl = h('div', { class: 'cpk-call', 'aria-hidden': 'true' }, h('b', null, h('u'), '지부장 연결 중'), camC, capEl), camBg = camBgOf(152, 90), [camDk, cdq] = mk(152, 90); deskOf(cdq, 152, 74, 16, 11);
      let face = 'idle', faceT = 0, jump = 0, camAcc = 9, noise = 0; const IDLE = ['사람인지 지켜보겠네.', '음… 수상하군.', '천천히 하게.'];
      const camStep = (dt, go) => { faceT -= dt; jump = Math.max(0, jump - dt * 3); noise = Math.max(0, noise - dt); if (faceT <= 0 && face !== 'idle') { face = 'idle'; capEl.textContent = pick(IDLE); } if (!go) return; camAcc = 0; const q = vq; q.drawImage(camBg, 0, 0, 152, 90); const bu = bustOf(FACES[face], face, BUSTD, BUSTH), y = -6 + Math.sin(t * 1.6) * 1 - Math.abs(Math.sin(jump * 9)) * jump * 4; if (bu) { q.save(); q.beginPath(); q.rect(0, 0, 152, 75); q.clip(); q.drawImage(bu.c, 76 - BUSTD / 2 - bu.x + (face === 'angry' ? Math.sin(t * 40) * 1.2 : 0), y, bu.w, bu.h); q.restore(); } q.drawImage(camDk, 0, 0, 152, 90);
        if (jump > 0 && face !== 'idle') OT(q, face === 'smug' ? '♪' : face === 'shock' ? '!!' : '!', 128, 24, 21, face === 'smug' ? '#ffd36b' : '#ff8a7a', 5); if (noise > 0) for (let i = 0; i < 7; i++) { q.fillStyle = `rgba(255,255,255,${Math.random() * .4})`; q.fillRect(0, Math.random() * 90, 152, 1 + Math.random() * 5); } };
      const bossSay = (f, s, d, col) => { face = f; faceT = d || 1.8; jump = 1; noise = .15; camAcc = 9; capEl.textContent = s; callEl.classList.remove('hit'); callEl.style.setProperty('--cl', col || '#ffd36b'); void callEl.offsetWidth; callEl.classList.add('hit'); }; capEl.textContent = IDLE[0];

      /* ---------- 순간 효과 ---------- */
      let rdt = 0, END = null, hurN = false, UI = null, dirty = true, scan = null, pass = null, drag = null, glT = 0, glB = null, glS = []; const hearts = [], traces = [], arcs = [], waves = [], trail = [], orbs = [];
      const at = el => { const r = el.getBoundingClientRect(), b = UI.getBoundingClientRect(), k = (b.width / W) || 1, x = (r.left - b.left) / k, y = (r.top - b.top) / k, w = r.width / k, hh = r.height / k; return { x, y, w, h: hh, cx: x + w / 2, cy: y + hh / 2 }; };
      const picked = (b, on) => { if (on) { traces.push({ b, t: 0 }); burst2(b.x + 19, b.y + 19, 13, '#8fe6ff', 150); burst2(b.x + 19, b.y + 19, 5, '#ffffff', 90); ring(b.x + 19, b.y + 19, 26, '120,220,255'); } else { ring(b.cx, b.cy, 26, '150,175,210'); burst2(b.x + 19, b.y + 19, 5, '#9ab4d8', 80); } };
      const spun = (b, d) => { arcs.push({ x: b.cx, y: b.cy, r: b.w / 2 + 9, d, t: 0 }); for (let i = 0; i < 10; i++) { const a = Math.random() * 6.283, r = b.w / 2 + 6; sparks.push({ x: b.cx + Math.cos(a) * r, y: b.cy + Math.sin(a) * r, vx: -Math.sin(a) * 130 * d, vy: Math.cos(a) * 130 * d, t: 0, life: .45, col: i % 3 ? M.hi : '#fff' }); } };
      const wave = (b, col) => waves.push({ b, col, t: 0 });
      const okFx = (b, good) => { wave(b, '110,255,170'); flash2('ok'); for (const q of good) { burst2(q.cx, q.cy, good.length > 5 ? 7 : 11, '#8affb0', 170); ring(q.cx, q.cy, Math.min(50, q.w * .45), '120,255,170'); } };
      const badFx = (b, big) => { flash2('bad'); wave(b, '255,90,80'); glT = big ? .7 : .42; glB = b; glS = []; for (const [x, y] of [[b.x, b.y], [b.x + b.w, b.y], [b.x, b.y + b.h], [b.x + b.w, b.y + b.h]]) burst2(x, y, 9, '#ff7a5e', 210); shk = Math.max(shk, 5); };
      const heartFx = b => { hearts.push({ x: b.cx, y: b.cy, t: 0 }); burst2(b.cx, b.cy, 20, '#ff6a8e', 190); ring(b.cx, b.cy, 34, '255,110,150'); };
      const dragFx = (x, y, hx, hy, r) => { const l = trail[trail.length - 1]; if (!l || Math.hypot(l.x - x, l.y - y) > 5) { trail.push({ x, y, t: 0 }); if (trail.length > 26) trail.shift(); if (Math.random() < .6) sparks.push({ x: x + (Math.random() - .5) * 30, y: y + (Math.random() - .5) * 30, vx: 0, vy: 20, t: 0, life: .5, col: Math.random() < .4 ? '#fff' : M.hi }); } drag = { x, y, hx, hy, r, d: Math.hypot(x - hx, y - hy) }; return drag.d; };
      const snapFx = (x, y, r) => { drag = null; ring(x, y, r * 1.5, '255,255,255'); ring(x, y, r * .9, AC); burst2(x, y, 26, M.hi, 230); shk = Math.max(shk, 3); };
      const heartHalf = (q, sd) => { q.save(); q.translate(-15, -14); q.beginPath(); q.moveTo(15, -4); for (const [x, y] of [[12, 5], [18, 11], [12, 17], [16, 29]]) q.lineTo(x, y); q.lineTo(sd < 0 ? -6 : 36, 29); q.lineTo(sd < 0 ? -6 : 36, -4); q.closePath(); q.clip(); q.fillStyle = '#ff5a80'; q.fill(HP); q.strokeStyle = '#5c0a22'; q.lineWidth = 2; q.stroke(HP); q.restore(); };
      const parts = dt => {
        for (let i = traces.length - 1; i >= 0; i--) { const p = traces[i]; p.t += dt; const k = p.t / .4; if (k >= 1) { traces.splice(i, 1); continue; } const { x, y, w, h: hh } = p.b, L = 2 * (w + hh); g.globalCompositeOperation = 'lighter'; for (const o of [0, L / 2]) for (let j = 0; j < 9; j++) { const u = ((eOut(k) * L * .5 + o - j * 8) % L + L) % L, q = u < w ? [x + u, y] : u < w + hh ? [x + w, y + u - w] : u < 2 * w + hh ? [x + w - (u - w - hh), y + hh] : [x, y + hh - (u - 2 * w - hh)]; IMG(g, j < 3 ? GLY : glowA, q[0], q[1], 13 - j, (1 - k * .6) * (1 - j * .1)); } g.globalCompositeOperation = 'source-over'; }
        for (let i = arcs.length - 1; i >= 0; i--) { const p = arcs[i]; p.t += dt; const k = p.t / .42; if (k >= 1) { arcs.splice(i, 1); continue; } g.lineCap = 'round'; for (let j = 0; j < 3; j++) { const a = p.d * (eOut(k) * 2.2) + j * 2.094, l = .85 * (1 - k); g.strokeStyle = `rgba(255,255,255,${1 - k})`; g.lineWidth = 5 * (1 - k) + 1; g.beginPath(); g.arc(p.x, p.y, p.r, Math.min(a, a - p.d * l), Math.max(a, a - p.d * l)); g.stroke(); g.strokeStyle = ac((1 - k) * .7); g.lineWidth = 12 * (1 - k); g.stroke(); } g.lineCap = 'butt'; }
        for (let i = waves.length - 1; i >= 0; i--) { const p = waves[i]; p.t += dt; const k = p.t / .75; if (k >= 1) { waves.splice(i, 1); continue; } /* 안내 띠의 글씨는 가리지 않게 띠 아래쪽에만 */ g.save(); g.beginPath(); g.rect(-20, p.b.y - 6, W + 40, H + 40 - p.b.y); g.clip(); for (let j = 0; j < 3; j++) { const u = cl01(k * 1.35 - j * .16); if (u <= 0 || u >= 1) continue; const o = 4 + eOut(u) * 58; g.strokeStyle = `rgba(${p.col},${(1 - u) * .85})`; g.lineWidth = 5 * (1 - u) + 1; g.beginPath(); g.roundRect(p.b.x - o, p.b.y - o, p.b.w + o * 2, p.b.h + o * 2, 8 + o * .5); g.stroke(); } g.restore(); }
        if (trail.length) { g.globalCompositeOperation = 'lighter'; for (let i = trail.length - 1; i >= 0; i--) { const p = trail[i]; p.t += dt; if (p.t > .45) { trail.splice(i, 1); continue; } if (drag && Math.hypot(p.x - drag.x, p.y - drag.y) < drag.r * 1.4) continue; /* 끌고 있는 조각 그림은 가리지 않음 */ const k = 1 - p.t / .45; IMG(g, glowA, p.x, p.y, 10 + 24 * k, k * .55); } g.globalCompositeOperation = 'source-over'; }
        if (drag) { const near = drag.d < 100, k = near ? 1 - drag.d / 100 : 0; if (near) { const lock = drag.d <= 26, rr2 = drag.r + 6 + drag.d * .45; g.save(); g.translate(drag.hx, drag.hy); g.rotate(t * (lock ? 5 : 2)); g.strokeStyle = lock ? '#fff' : ac(.35 + k * .6); g.lineWidth = lock ? 4 : 2.6; for (let i = 0; i < 4; i++) { g.beginPath(); g.arc(0, 0, rr2, i * 1.571 + .2, i * 1.571 + 1.15); g.stroke(); } g.restore(); if (drag.d > 8) { g.strokeStyle = ac(.35 + k * .4); g.lineWidth = 2; for (const o of [-9, 0, 9]) { const ux = (drag.hx - drag.x) / drag.d, uy = (drag.hy - drag.y) / drag.d, nx = uy * o, ny = -ux * o, q0 = Math.min(drag.d, drag.r); g.beginPath(); g.moveTo(drag.x + ux * q0 + nx, drag.y + uy * q0 + ny); g.quadraticCurveTo((drag.x + drag.hx) / 2 + nx * 3 + Math.sin(t * 24 + o) * 3, (drag.y + drag.hy) / 2 + ny * 3, drag.hx + nx, drag.hy + ny); g.stroke(); } } } }
        for (let i = hearts.length - 1; i >= 0; i--) { const p = hearts[i]; p.t += dt; if (p.t > 1) { hearts.splice(i, 1); continue; } const v = Math.max(0, p.t - .12); for (const sd of [-1, 1]) { g.save(); g.translate(p.x + sd * (2 + v * 42), p.y - Math.min(p.t, .12) * 60 - v * 60 + v * v * 330); g.rotate(sd * v * 2.6); g.scale(1.45, 1.45); g.globalAlpha = Math.min(1, (1 - p.t) * 3); heartHalf(g, sd); g.restore(); } g.globalAlpha = 1; }
        for (let i = orbs.length - 1; i >= 0; i--) { const p = orbs[i]; p.t += dt; const k = p.t / .3; if (k >= 1) { orbs.splice(i, 1); ring(p.x1, p.y1, 30, '120,255,170'); burst2(p.x1, p.y1, 16, '#8affb0', 150); if (p.fn) p.fn(); continue; } g.globalCompositeOperation = 'lighter'; for (let j = 0; j < 8; j++) { const u = cl01(k - j * .04), e = u * u, r = 22 - j * 2.2; IMG(g, j ? glowG : GLY, L2(p.x0, p.x1, e), L2(p.y0, p.y1, e) - Math.sin(u * 3.1416) * 50, r, 1 - j * .12); } g.globalCompositeOperation = 'source-over'; } };
      const glitchFx = dt => { if (glT <= 0) return; glT -= dt; const { x, y, w, h: hh } = glB; if (!glS.length || Math.random() < .5) { glS = []; for (let i = 0; i < 10; i++) glS.push([y + Math.random() * hh, 1.5 + Math.random() * Math.random() * 20, i % 4, Math.random() * w]); } const a = Math.min(1, glT * 4); g.save(); g.beginPath(); g.rect(x, y, w, hh); g.clip(); for (const [yy, h2, k, xx] of glS) { g.fillStyle = [`rgba(255,40,70,${.42 * a})`, `rgba(50,240,255,${.36 * a})`, `rgba(255,255,255,${.3 * a})`, `rgba(20,0,10,${.5 * a})`][k]; g.fillRect(x, yy, w, h2); if (h2 > 8) { g.fillStyle = `rgba(255,255,255,${.5 * a})`; for (let j = 0; j < 4; j++) g.fillRect(x + (xx + j * 97) % w, yy + 2, 16 + j * 7, 3); } } g.restore(); };
      const corners = (b, col, o) => { g.strokeStyle = col; g.lineWidth = 4; g.lineCap = 'square'; for (const [sx, sy] of [[0, 0], [1, 0], [0, 1], [1, 1]]) { const x = b.x + sx * b.w + (sx ? o : -o), y = b.y + sy * b.h + (sy ? o : -o), dx = sx ? -26 : 26, dy = sy ? -26 : 26; g.beginPath(); g.moveTo(x + dx, y); g.lineTo(x, y); g.lineTo(x, y + dy); g.stroke(); } g.lineCap = 'butt'; };
      const scanFx = dt => { if (!scan) return; scan.t += dt; const k = scan.t / scan.d, b = scan.b; if (k >= 1.08) { scan = null; return; } corners(b, `rgba(190,240,255,${1 - Math.max(0, k - .8) * 3})`, 3 + 9 * (1 - eOut(cl01(k * 2.4)))); g.save(); g.beginPath(); g.rect(b.x - 8, b.y - 2, b.w + 16, b.h + 4); g.clip(); const yy = b.y + b.h * k; g.globalCompositeOperation = 'lighter'; g.drawImage(BMA, b.x - 10, yy - 84, b.w + 20, 90); g.restore(); if (Math.random() < dt * 60) sparks.push({ x: b.x + Math.random() * b.w, y: yy, vx: 0, vy: 40, t: 0, life: .35, col: '#dff8ff' }); };
      /* 통과: 자물쇠가 풀리고 'n단계 통과' */
      const passFx = () => { if (!pass) return; pass.t += rdt; const p = pass.t, { cx, cy } = pass.b, ap = eBack((p - .14) / .2), out = cl01((p - .92) / .16); if (p < .14) return; if (out >= 1) { pass = null; return; } const op = eOut(cl01((p - .4) / .14)); if (op > 0 && !pass.f1) { pass.f1 = 1; burst2(cx, cy - 40, 26, '#d8ffe6', 250); ring(cx, cy - 10, 84, '120,255,170'); pass.click(); } if (p > .6 && !pass.f2) { pass.f2 = 1; orbs.push({ x0: cx, y0: cy - 10, x1: pass.to.cx, y1: pass.to.cy, fn: pass.open, t: 0 }); }
        g.save(); g.globalAlpha = 1 - out; g.translate(cx, cy); g.scale(ap, ap); EL(g, 0, 6, 88, 88, 'rgba(4,22,16,.86)'); g.strokeStyle = 'rgba(110,255,170,.9)'; g.lineWidth = 3; g.beginPath(); g.arc(0, 6, 88, 0, 7); g.stroke(); g.lineWidth = 7; g.strokeStyle = 'rgba(110,255,170,.35)'; g.beginPath(); g.arc(0, 6, 78, t * 3, t * 3 + 4.4); g.stroke(); lockD(g, 0, -22, 1.18, op, op > .5 ? ['#b8ffd0', '#22a05a'] : ['#ffb890', '#d8482e'], '#0a2416'); OT(g, `${pass.i + 1}단계 통과`, 0, 56, 25, '#9affc0', 6); g.restore(); };

      /* ---------- 켜지는 단말기 ---------- */
      const boot = { on: true, t: 0, fly: -1, line: 0 }, LD = { n: 0, tot: 1, on: false, b: null };
      const holo = (x, y, s, a) => { g.save(); g.translate(x, y); g.scale(s, s); g.globalAlpha = a; g.save(); g.rotate(t * .7); g.drawImage(ringK, -210, -210, 420, 420); g.restore(); g.drawImage(SHB, -165, -190, 330, 380); g.globalCompositeOperation = 'lighter'; const v = (t * .7) % 1; g.save(); shp(g, 262, 311); g.clip(); g.fillStyle = 'rgba(255,255,255,.3)'; g.fillRect(-140, -170 + v * 340, 280, 5); g.fillStyle = 'rgba(255,255,255,.1)'; g.fillRect(-140, -200 + v * 340, 280, 30); g.restore(); g.restore(); g.globalAlpha = 1; };
      const bar = (x, y, w, k, s) => { RR(g, x - w / 2, y, w, 12, 6, 'rgba(4,8,18,.9)', ac(.9), 1.8); if (k > .02) RR(g, x - w / 2 + 2.5, y + 2.5, (w - 5) * k, 7, 3.5, M.hi); TX(g, s, x, y - 14, 16, '#fff'); };
      const bootFx = (dt, ready) => { const b = boot.t += rdt; if (b < .2) { g.fillStyle = '#02040a'; g.fillRect(-10, -10, W + 20, H + 20); const k = eOut(b / .2); g.globalCompositeOperation = 'lighter'; g.drawImage(GLY, 426 - 426 * k, 264, 852 * k, 20); g.fillStyle = '#fff'; g.fillRect(426 - 400 * k, 273, 800 * k, 2.4); g.globalCompositeOperation = 'source-over'; return; }
        const o = eOut(cl01((b - .2) / .28)), fl = boot.fly < 0 ? 0 : cl01((boot.fly += rdt) / .34), e = fl * fl, a = 1 - fl;
        if (o < 1) { const y = 274 * (1 - o); g.fillStyle = '#02040a'; g.fillRect(-10, -10, W + 20, y + 10); g.fillRect(-10, H - y, W + 20, y + 10); g.fillStyle = M.hi; g.fillRect(0, y - 2, W, 3); g.fillRect(0, H - y - 1, W, 3); }
        if (b > .3 && a > 0) { const k = cl01((b - .3) / .25) * a; g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = G2(g, 120, 452, [ac(.02 * k), ac(.34 * k)]); g.beginPath(); g.moveTo(396, 452); g.lineTo(456, 452); g.lineTo(590, 110); g.lineTo(262, 110); g.fill(); g.restore(); g.globalAlpha = k; EL(g, 426, 456, 74, 13, '#060b18'); EL(g, 426, 452, 70, 11, M.ask[1]); EL(g, 426, 451, 44, 6.5, M.hi); g.globalAlpha = 1; for (let i = 0; i < 2; i++) if (Math.random() < dt * 40) sparks.push({ x: 426 + (Math.random() - .5) * 90, y: 446, vx: (Math.random() - .5) * 60, vy: -220 - Math.random() * 120, t: 0, life: .7, col: M.hi }); }
        const s = .8 * eBack((b - .34) / .34); if (s > 0) { if (!boot.line) { boot.line = 1; ring(426, 240, 150, AC); } holo(L2(426, 25, e), L2(240, 22, e), Math.max(.06, s * (1 - e * .94)), 1 - fl * .3); }
        if (b > .5 && a > 0) { g.globalAlpha = a * cl01((b - .5) / .15); bar(426, 504, 300, Math.min(cl01((b - .5) / .7), LD.n / LD.tot), ready ? b > 1.15 ? '보안 단말기 준비 완료' : '보안 단말기를 켜는 중' : `인증 사진 불러오는 중 ${LD.n} / ${LD.tot}`); g.globalAlpha = 1; }
        if (boot.fly < 0 && b > 1.3 && ready) { boot.fly = 0; return 'ui'; } if (fl >= 1) { boot.on = false; burst2(25, 22, 18, M.hi, 160); ring(25, 22, 30, AC); return 'go'; } };
      const loadFx = () => { const b = LD.b; RR(g, b.x, b.y, b.w, b.h, 10, 'rgba(5,10,22,.93)', ac(.7), 2); corners(b, M.hi, 5); holo(b.cx, b.cy - 34, .5, 1); bar(b.cx, b.y + b.h - 44, 260, LD.n / LD.tot, `인증 사진 불러오는 중 ${LD.n} / ${LD.tot}`); };

      /* ---------- 끝 장면 공통: 화상 화면 · 붉은 등 ---------- */
      let camL = null; const camBox = (x, y, f, s, cap, a) => { if (a <= 0) return; if (!camL) camL = camBgOf(190, 132); const bu = bustOf(FACES[f], f + 'L', 100, 60), k = eBack(a); g.save(); g.translate(x + 98, y + 92); g.scale(k, k); g.translate(-98, -92); RR(g, 0, 0, 196, 184, 9, '#0b0e18', f === 'angry' ? '#ff7a6a' : M.hi, 3); RR(g, 3, 3, 190, 22, 6, f === 'angry' ? '#7a1a20' : M.ask[1]); EL(g, 16, 14, 4.5, 4.5, '#ff5a4a'); TX(g, '지부장 연결 중', 27, 14.5, 13, '#fff', 'left'); g.save(); g.beginPath(); g.rect(3, 26, 190, 130); g.clip(); g.drawImage(camL, 3, 26, 190, 132); if (bu) g.drawImage(bu.c, 98 - 50 - bu.x + (f === 'angry' ? Math.sin(t * 40) * 1.4 : 0), 20 + Math.sin(t * 2) * 1.4 - Math.abs(Math.sin(t * 7)) * (f === 'shock' ? 4 : 0), bu.w, bu.h); g.translate(3, 0); deskOf(g, 190, 134, 23, 12.5); g.restore(); TX(g, cap, 98, 170.5, 14, '#ffe9b0'); g.restore(); };
      const [doorK, dq] = mk(250, 330); { const q = dq; q.fillStyle = GX(q, 0, 250, [ac(.35), ac(.75), 'rgba(255,252,232,.95)', ac(.75), ac(.35)]); q.fillRect(0, 0, 250, 330); q.globalCompositeOperation = 'destination-in'; q.fillStyle = G2(q, 0, 330, ['rgba(0,0,0,0)', 'rgba(0,0,0,.8)', '#000', '#000', 'rgba(0,0,0,.5)']); q.fillRect(0, 0, 250, 330); }
      const doorE = G2(g, 100, 424, ['#ffffff', M.hi, `rgb(${AC})`, M.ask[1]]);
      const cardOf = nm => { const [k, q] = mk(196, 210); RR(q, 13, 11, 176, 194, 14, 'rgba(0,0,0,.45)'); RR(q, 8, 5, 176, 194, 14, G2(q, 5, 199, ['#ffffff', '#dfeafc']), '#0c1424', 3); q.save(); q.beginPath(); q.roundRect(9.5, 6.5, 173, 191, 12); q.clip(); q.fillStyle = G2(q, 6, 50, M.ask); q.fillRect(8, 5, 176, 44); q.fillStyle = `rgb(${AC})`; q.fillRect(8, 48, 176, 4); q.restore(); RR(q, 76, 12, 40, 8, 4, '#0c1424'); TX(q, '지력상사 출입증', 96, 34, 16, '#fff');
        q.save(); q.translate(48, 96); q.scale(.21, .21); q.drawImage(shieldK(false, true), -165, -190, 330, 380); q.restore(); TX(q, nm, 88, 80, 20, '#14203a', 'left'); TX(q, '분류', 88, 104, 12.5, '#6a7a96', 'left'); TX(q, '사람', 120, 104, 15, '#1a8a4a', 'left'); TX(q, '보안', 88, 125, 12.5, '#6a7a96', 'left'); TX(q, '통과', 120, 125, 15, '#1a8a4a', 'left'); RR(q, 22, 146, 148, 22, 5, '#dff5e6', '#2a9a5a', 2); TX(q, '지금 퇴근 가능', 96, 157.5, 13.5, '#15703a'); for (let i = 0, x = 26; x < 164; i++) { const w = 1 + (i * 7 % 3); q.fillStyle = '#14203a'; q.fillRect(x, 175, w, 16); x += w + 1.6 + (i * 5 % 3); } return k; };
      const me = mkActor(sid, 426, 446);
      const chip = (x, y, w, a, b, col, k) => { if (k <= 0) return; g.globalAlpha = cl01(k * 2); const o = (1 - eOut(cl01(k))) * -40; RR(g, x + o, y, w, 30, 7, 'rgba(6,12,26,.9)', ac(.75), 1.8); TX(g, a, x + o + 11, y + 15.5, 13, '#c4d6f2', 'left'); TX(g, b, x + o + w - 11, y + 15.5, 15, col, 'right'); g.globalAlpha = 1; };
      const once = (k, at0, fn) => { if (END.t >= at0 && !END.f[k]) { END.f[k] = 1; fn(); } };
      const winScene = dt => { const s = END.t, k0 = cl01(s / .22), d = 128 * eOut(cl01((s - .6) / .34)), CY = 262; g.globalAlpha = k0; g.drawImage(bgK, -12, -8, W + 24, H + 16); g.globalAlpha = 1; if (k0 < 1) { g.fillStyle = `rgba(255,255,255,${.35 * Math.sin(k0 * 3.1416)})`; g.fillRect(0, 0, W, H); }
        g.save(); g.translate(426, CY); g.rotate(t * .5); g.globalAlpha = k0 * .8; g.drawImage(ringK, -232, -232, 464, 464); g.restore(); g.globalAlpha = 1;
        if (d > 0) { rays(426, CY, AC, .07 * cl01(d / 128)); const w = d * 1.9; g.drawImage(doorK, 426 - w / 2, 106, w, 346); EL(g, 426, 446, w * .5, 13, 'rgba(255,250,225,.75)'); g.save(); g.beginPath(); g.rect(426 - d - 8, 0, d * 2 + 16, H); g.clip(); shadow(me); person(sid, me.x, me.foot, me.j); g.restore(); }
        const sc = .3 + .7 * eBack(s / .28), hh = 380 * .98 * sc, hw = 165 * .98 * sc; g.globalAlpha = k0; g.drawImage(SHB, 0, 0, 330, 760, 426 - hw - d, CY - hh / 2, hw, hh); g.drawImage(SHB, 330, 0, 330, 760, 426 + d, CY - hh / 2, hw, hh); g.globalAlpha = 1; if (d > 0) { for (const sd of [-1, 1]) { const x = 426 + sd * d - 5; RR(g, x, 100, 10, 324, 4, doorE, '#060b18', 2.4); g.fillStyle = 'rgba(255,255,255,.8)'; g.fillRect(x + (sd < 0 ? 7 : 1.6), 106, 1.6, 312); } }
        if (s > .2 && s < .78) for (let i = 0; i < 3; i++) { const o = cl01((s - .28 - i * .11) / .1), f = Math.max(0, s - .58); g.globalAlpha = Math.min(1, (.78 - s) * 7) * cl01((s - .2) * 8); lockD(g, 426 + (i - 1) * 66 + (i - 1) * f * 420, 296 + f * f * 4200 - f * 60, .82, o, o > .5 ? ['#b8ffd0', '#22a05a'] : ['#ffb890', '#d8482e'], '#0a1a2a'); g.globalAlpha = 1; once('l' + i, .32 + i * .11, () => { burst2(426 + (i - 1) * 66, 286, 14, '#a8ffc8', 180); ring(426 + (i - 1) * 66, 300, 36, '120,255,170'); END.snd('unlock', i); }); }
        once('open', .62, () => { END.snd('door'); shk = 7; for (let i = 0; i < 26; i++) sparks.push({ x: 426, y: 120 + i * 11, vx: (i % 2 ? 1 : -1) * (120 + Math.random() * 220), vy: (Math.random() - .5) * 120, t: 0, life: .6, col: i % 3 ? M.hi : '#fff' }); }); once('hop', 1, () => hop(me, 130)); once('say', 1.12, () => { END.snd('success'); party(426, 170, 80); party(150, 120, 24); party(720, 120, 24); burst2(426, 300, 30, '#ffe08a', 280); }); once('hop2', 1.75, () => { hop(me, 110); party(426, 90, 30); });
        camBox(26, 70, 'shock', 0, END.boss, cl01((s - .5) / .25)); chip(26, 272, 196, '통과', '3 / 3단계', '#8affb0', (s - .95) / .25); chip(26, 308, 196, '남은 시간', `${END.left}초`, '#fff', (s - 1.05) / .25); chip(26, 344, 196, '틀린 횟수', END.wrong ? `${END.wrong}번` : '한 번도 없음', END.wrong ? '#ffd76e' : '#8affb0', (s - 1.15) / .25);
        const ck = eOut(cl01((s - .85) / .35)); if (ck > 0) { if (!END.card) END.card = cardOf(SNAME[sid]); const x = L2(W + 30, 638, ck), y = 62; g.globalCompositeOperation = 'lighter'; IMG(g, glowA, x + 96, y + 102, 170, .5 * ck); g.globalCompositeOperation = 'source-over'; g.drawImage(END.card, x, y, 196, 210); const v = ((s - 1.2) % 1.3) / .55; if (s > 1.2 && v < 1) { g.save(); g.beginPath(); g.roundRect(x + 9, y + 6, 174, 192, 12); g.clip(); g.fillStyle = 'rgba(255,255,255,.55)'; g.beginPath(); const vx = x - 60 + v * 320; g.moveTo(vx, y); g.lineTo(vx + 34, y); g.lineTo(vx - 26, y + 210); g.lineTo(vx - 60, y + 210); g.fill(); g.restore(); } }
        if (s > .7) botDraw(g, 738, 440 + (1 - eOut(cl01((s - .7) / .3))) * 160, 1, 'happy'); stamp('인간 인증 완료', true, 426, 496, s - 1.2); once('st', 1.2, () => { shk = 9; END.snd('stamp'); }); };
      /* 실패: 정답 공개(붉은 등) → 강철 덧문이 닫히며 화면 잠김 */
      let plateK = null; const plateOf = () => { const [k, q] = mk(W + 24, 296); q.fillStyle = G2(q, 0, 296, ['#1c212e', '#39435a', '#566380', '#3c465e']); q.fillRect(0, 0, W + 24, 296); for (let x = 0; x < W + 24; x += 146) { q.fillStyle = 'rgba(0,0,0,.4)'; q.fillRect(x, 0, 3, 262); q.fillStyle = 'rgba(255,255,255,.14)'; q.fillRect(x + 3, 0, 2, 262); for (const y of [26, 120, 226]) { EL(q, x + 22, y + 1.5, 6, 6, 'rgba(0,0,0,.5)'); EL(q, x + 22, y, 5, 5, '#93a2c0'); EL(q, x + 20.6, y - 1.6, 1.8, 1.8, '#fff'); } } q.save(); q.beginPath(); q.rect(0, 262, W + 24, 34); q.clip(); q.fillStyle = '#ffc83a'; q.fillRect(0, 262, W + 24, 34); q.fillStyle = '#17141c'; for (let x = -40; x < W + 60; x += 48) { q.beginPath(); q.moveTo(x, 296); q.lineTo(x + 24, 296); q.lineTo(x + 58, 262); q.lineTo(x + 34, 262); q.fill(); } q.restore(); q.fillStyle = '#0a0c12'; q.fillRect(0, 260, W + 24, 4); q.fillRect(0, 292, W + 24, 4); return k; };
      const SH0 = 1.9, failScene = dt => { const s = END.t, u = cl01((s - SH0) / .2), CY = 214; g.save(); g.globalCompositeOperation = 'lighter'; for (const [x, sd] of [[70, 1], [782, -1]]) { g.save(); g.translate(x, 24); g.rotate(t * 5 * sd); g.globalAlpha = .9; g.drawImage(sirK, -165, -165, 330, 330); g.restore(); IMG(g, glowR, x, 24, 34 + Math.sin(t * 16) * 6, 1); } g.restore();
        if (u > 0) { if (!plateK) plateK = plateOf(); const y = (1 - u * u) * 290, bo = u >= 1 ? Math.max(0, .1 - (s - SH0 - .2)) * 60 * Math.abs(Math.sin((s - SH0) * 40)) : 0; g.drawImage(plateK, -12, -22 - y - bo, W + 24, 296); g.save(); g.translate(0, H); g.scale(1, -1); g.drawImage(plateK, -12, -22 - y - bo, W + 24, 296); g.restore(); once('slam', SH0 + .19, () => { shk = 14; END.snd('slam'); for (let i = 0; i < 34; i++) sparks.push({ x: Math.random() * W, y: 274, vx: (Math.random() - .5) * 220, vy: (Math.random() - .5) * 340, t: 0, life: .6, col: i % 2 ? '#ffd36b' : '#fff' }); for (const x of [120, 426, 732]) ring(x, 274, 70, '255,220,150'); }); }
        const v = s - SH0 - .24; if (v > 0) { if (!SHR) SHR = shieldK(true); const k = eBack(v / .22), r = .78 * (.2 + .8 * k); g.globalCompositeOperation = 'lighter'; IMG(g, glowR, 426, CY, 210 + Math.sin(t * 12) * 12, .65); g.globalCompositeOperation = 'source-over'; g.drawImage(SHR, 426 - 165 * r, CY - 190 * r, 330 * r, 380 * r); once('sh', SH0 + .25, () => { ring(426, CY, 150, '255,90,80'); burst2(426, CY, 26, '#ff8a6a', 260); END.snd('fail'); }); camBox(40, 110, 'angry', 0, END.boss, cl01((v - .08) / .22)); botDraw(g, 716, 318, 1.12, 'alarm'); stamp(END.why === 'time' ? '시간 초과' : '로봇 의심', false, 426, 352, v - .16); once('st', SH0 + .4, () => { shk = 9; END.snd('stamp'); });
          const a = cl01((v - .3) / .2); if (a > 0) { g.globalAlpha = a; RR(g, 76, 424, 700, 82, 10, 'rgba(10,8,14,.93)', '#ff8a7a', 2.6); TX(g, END.l1, 426, 448, fitPx(g, END.l1, 660, 17), '#ffd0c8'); TX(g, END.l2, 426, 480, fitPx(g, END.l2, 660, 20), '#9affc0'); g.globalAlpha = 1; } } };

      const isLive = () => boot.on || LD.on || scan || pass || END || drag || glT > 0 || shk > 0 || hearts.length || traces.length || arcs.length || waves.length || trail.length || orbs.length || sparks.length || rings.length || conf.length || pops.length;
      let lastN = 0; const step = (dt, hot2, ready) => { const now = performance.now(); rdt = lastN ? Math.min(.25, (now - lastN) / 1000) : 0; lastN = now; hurN = hot2; beginFrame(dt, !!END, -9); actorStep(me, dt); if (!(END && END.k === 'won' && END.t > .3)) { /* 작은 그림 셋(회로 빛 · 로봇 · 화상 창)은 한 프레임에 하나씩만 새로 그려 끊김을 줄임 */ lAcc += dt; bAcc += dt; camAcc += dt; const w = [lAcc / .034, bAcc / .034, camAcc / .06], n = w.indexOf(Math.max(...w)), go = w[n] >= 1 ? n : -1; if (go === 0) liveStep(dt, hot2 || !!END); botStep(dt, go === 1); camStep(dt, go === 2); } const on = isLive(); if (!on && !dirty) return; g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W * 2, H * 2); g.restore(); if (dirty !== on) cv.style.visibility = on ? 'visible' : 'hidden'; dirty = on; if (!on) return; let r; if (boot.on) r = bootFx(dt, ready); else if (LD.on) loadFx(); scanFx(dt); if (END) { END.t += rdt; if (END.t > 0) (END.k === 'won' ? winScene : failScene)(dt); } parts(dt); glitchFx(dt); passFx(dt); drawFx(dt); g.textAlign = 'left'; g.globalAlpha = 1; return r; };
      return { M, sid, W, H, R, cv, bgK, live, hurEl, botC, callEl, bot, LD, boot, at, step, bossSay, botDo, picked, spun, okFx, badFx, heartFx, dragFx, snapFx, pop, ring, burst2, setUI: e => { UI = e; }, dragEnd: () => { drag = null; }, passEnd: () => { pass = null; }, scanGo: (b, d) => { scan = { b, d, t: 0 }; }, passGo: o => { pass = Object.assign({ t: 0 }, o); }, endGo: o => { END = Object.assign({ t: 0, f: {} }, o); scan = pass = drag = null; }, get t() { return t; }, get endT() { return END ? END.t : 0; }, ready: () => !!need1(sid, 430) && !!FACES.idle.naturalWidth && !!FACES.shock.naturalWidth && !!FACES.angry.naturalWidth };
    })();

    const D = CAP_DATA, T = window.__captchaTest || null, rnd = T && T.seed ? FX.R : Math.random;
    const BASE = T && T.base != null ? T.base : D.base;
    const pickOne = a => a[Math.floor(rnd() * a.length)];
    const shuf = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
    const jo = (w, a, b) => { const k = w.charCodeAt(w.length - 1) - 0xAC00; return k >= 0 && k < 11172 && k % 28 ? a : b; };
    const states = new Set(['INIT']); let state = 'INIT';
    const setState = s => { state = s; states.add(s); };
    const cov = { snd: {}, types: [], sets: [], hint: 0, wrong: 0, fallback: 0, loadFail: 0, drags: 0, snaps: 0, rots: 0 };

    /* ---------- 소리 + 사무실 · 전자음 배경 ---------- */
    let nb = null; const loops = [];
    const nbuf = () => { if (nb) return nb; nb = actx.createBuffer(1, actx.sampleRate, actx.sampleRate); const d = nb.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; return nb; };
    const noise = (sec, type, f, vol, q, when, f2) => { if (opt.muted || !actx) return; try { const s = actx.createBufferSource(), fl = actx.createBiquadFilter(), gn = actx.createGain(), t1 = actx.currentTime + (when || 0); s.buffer = nbuf(); fl.type = type; fl.frequency.setValueAtTime(f, t1); if (f2) fl.frequency.exponentialRampToValueAtTime(f2, t1 + sec); fl.Q.value = q || 1; gn.gain.setValueAtTime(vol, t1); gn.gain.exponentialRampToValueAtTime(.0001, t1 + sec); s.connect(fl); fl.connect(gn); gn.connect(out()); s.start(t1); s.stop(t1 + sec + .05); } catch (e) {} };
    const loop = (type, f, q, vol) => { if (opt.muted || !actx) return null; try { const s = actx.createBufferSource(), fl = actx.createBiquadFilter(), gn = actx.createGain(); s.buffer = nbuf(); s.loop = true; fl.type = type; fl.frequency.value = f; fl.Q.value = q; gn.gain.value = vol; s.connect(fl); fl.connect(gn); gn.connect(out()); s.start(); loops.push({ s, g: gn }); return true; } catch (e) { return null; } };
    const drone = (f, vol) => { if (opt.muted || !actx) return null; try { const o = actx.createOscillator(), lfo = actx.createOscillator(), lg = actx.createGain(), gn = actx.createGain(); o.type = 'sine'; o.frequency.value = f; lfo.frequency.value = .2; lg.gain.value = vol * .5; gn.gain.value = vol; lfo.connect(lg); lg.connect(gn.gain); o.connect(gn); gn.connect(out()); o.start(); lfo.start(); loops.push({ s: o, s2: lfo, g: gn }); return true; } catch (e) { return null; } };
    const SND = {
      boot() { noise(.35, 'bandpass', 300, .03, 2, 0, 4200); tone(110, .5, 'triangle', .05, .1); [440, 554, 660, 880].forEach((f, i) => tone(f, .12, 'sine', .04, .34 + i * .09)); },
      start() { tone(660, .07, 'sine', .05); tone(880, .07, 'sine', .05, .08); tone(1320, .12, 'sine', .045, .16); noise(.3, 'bandpass', 1200, .02, 3, 0, 5200); },
      scan() { noise(.42, 'bandpass', 900, .03, 4, 0, 3600); tone(1600, .04, 'sine', .018, .05); tone(1800, .04, 'sine', .018, .2); tone(2000, .04, 'sine', .018, .34); },
      select(n) { const f = 880 * Math.pow(1.0595, Math.min(12, (n || 0) * 2)); tone(f, .05, 'sine', .05); tone(f * 1.5, .06, 'triangle', .03, .03); noise(.04, 'highpass', 3000, .02); },
      deselect() { tone(784, .05, 'sine', .035); tone(587, .05, 'sine', .025, .03); },
      confirm() { tone(523, .05, 'square', .02); tone(784, .06, 'square', .02, .05); },
      correct() { tone(784, .09, 'sine', .055); tone(988, .09, 'sine', .055, .09); tone(1318, .16, 'sine', .055, .18); tone(1976, .2, 'triangle', .02, .24); },
      unlock(i) { tone(900 + (i || 0) * 180, .04, 'square', .035); noise(.06, 'bandpass', 2400, .05, 3); tone(1500 + (i || 0) * 260, .12, 'sine', .035, .05); },
      wrong() { tone(220, .16, 'square', .045); tone(196, .2, 'square', .045, .14); noise(.22, 'bandpass', 700, .06, 1, 0, 180); },
      crack() { noise(.09, 'highpass', 2600, .06); tone(420, .12, 'triangle', .05, .02); tone(260, .18, 'triangle', .045, .1); },
      pmove() { noise(.06, 'highpass', 2600, .02); },
      magnet() { tone(320, .06, 'triangle', .04); tone(640, .06, 'triangle', .03, .04); },
      psnap() { tone(1200, .03, 'square', .035); noise(.05, 'bandpass', 1800, .06, 3); tone(150, .09, 'triangle', .08); tone(1600, .05, 'sine', .03, .04); },
      rotate() { noise(.12, 'bandpass', 1400, .03, 6, 0, 2400); tone(880, .03, 'sine', .02); tone(120, .05, 'triangle', .04); },
      twarn() { tone(1760, .06, 'square', .03); tone(1760, .06, 'square', .03, .12); tone(70, .12, 'sine', .08); },
      door() { noise(.5, 'lowpass', 300, .09, 1, 0, 1800); tone(90, .4, 'triangle', .08); tone(180, .3, 'sine', .04, .1); },
      stamp() { tone(120, .1, 'square', .07); noise(.07, 'lowpass', 900, .09); },
      slam() { tone(62, .35, 'triangle', .12); noise(.25, 'lowpass', 500, .12); tone(1100, .05, 'square', .02, .02); },
      alarm() { for (let i = 0; i < 4; i++) { tone(740, .16, 'square', .035, i * .4); tone(560, .18, 'square', .035, i * .4 + .19); } },
      success() { [523, 659, 784, 1046].forEach((f, i) => tone(f, .18, 'sine', .055, i * .09)); tone(1568, .3, 'triangle', .04, .4); },
      fail() { tone(392, .2, 'sawtooth', .04); tone(311, .24, 'sawtooth', .04, .18); tone(233, .4, 'sawtooth', .04, .4); }
    };
    const play = (k, a) => { cov.snd[k] = (cov.snd[k] || 0) + 1; try { SND[k](a); } catch (e) {} };
    loop('lowpass', 180, .7, .007); drone(240, .0028);
    c.every(2300, () => { if (!opt.muted && actx && state === 'PLAYING' && Math.random() < .55) tone(2200 + Math.floor(Math.random() * 4) * 220, .025, 'sine', .006); });
    const stopAmb = () => { for (const L of loops) { try { L.g.gain.setTargetAtTime(0, actx.currentTime, .05); L.s.stop(actx.currentTime + .3); if (L.s2) L.s2.stop(actx.currentTime + .3); } catch (e) {} } loops.length = 0; };

    /* ---------- 출제: 유형 5개 중 3개(같은 조합 연속 줄임), 단계별 난이도, 같은 사진 · 문제 중복 없음 ---------- */
    const TYPE = {
      A: { name: '사진 속 물체 찾기' }, B: { name: '한 장 사진 분할' }, C: { name: '동물 사진 찾기' },
      D: { name: '퍼즐 조각 맞추기' }, E: { name: '회전 맞추기' }, F: { name: '간이 인증' } };
    const DIFFN = ['쉬움', '보통', '어려움'];
    let types = T && T.types ? T.types.slice(0, 3) : shuf(['A', 'B', 'C', 'D', 'E']).slice(0, 3);
    if (!(T && T.types) && types.slice().sort().join() === CP_LASTTYPES) types = shuf(['A', 'B', 'C', 'D', 'E']).slice(0, 3);
    CP_LASTTYPES = types.slice().sort().join();
    const diffs = T && T.diffs ? T.diffs : c.relax ? [0, 0, 1] : [0, 1, 2];
    const chooseSet = (type, d, bad) => {
      const all = D[type].sets.map((s, i) => i).filter(i => !(bad && bad.has(i)));
      if (!all.length) return -1;
      let pool = all.filter(i => D[type].sets[i].d === d); if (!pool.length) pool = all;
      const fresh = pool.filter(i => !CP_RECENT[type].includes(i)); if (fresh.length) pool = fresh;
      return pickOne(pool);
    };
    const imgUrl = (type, ref) => BASE + (type === 'A' || type === 'C' ? D[type].img[ref[0]][ref[1]] : ref);
    const urlsOf = st => st.type === 'F' ? [] : st.type === 'A' || st.type === 'C' ? st.set.imgs.map(r => imgUrl(st.type, r)) : [imgUrl(st.type, st.set.f)];
    const stages = types.map((type, i) => {
      const si = T && T.sets && T.sets[type] != null ? T.sets[type] : chooseSet(type, diffs[i]);
      return { type, d: diffs[i], si, set: D[type].sets[si], bad: new Set(), p: null, n: 0, tot: 1, ok: false };
    });
    for (const st of stages) { CP_RECENT[st.type].push(st.si); if (CP_RECENT[st.type].length > 6) CP_RECENT[st.type].shift(); }

    /* ---------- 사진 불러오기(실패하면 한 번 더 → 다른 문제 → 간이 인증) ---------- */
    const loadImg = url => new Promise(res => { if (T && T.failUrl && T.failUrl.test(url)) return setTimeout(() => res(null), 30); const im = new Image(); let done = false; const fin = ok => { if (done) return; done = true; clearTimeout(tm); res(ok ? im : null); }; const tm = setTimeout(() => fin(false), 9000); im.onload = () => T && T.slow ? setTimeout(() => fin(true), T.slow * (.4 + Math.random())) : fin(true); im.onerror = () => fin(false); im.src = url; });
    const loadAll = async (urls, st) => { st.tot = Math.max(1, urls.length); st.n = 0; const go = u => loadImg(u).then(r => { if (r) st.n++; return r; }); let r = await Promise.all(urls.map(go)); if (r.every(Boolean)) return true; r = await Promise.all(urls.map((u, i) => r[i] || go(u + (u.includes('?') ? '&' : '?') + 'r=' + Date.now()))); return r.every(Boolean); };
    const prepare = st => st.p || (st.p = (async () => {
      for (let k = 0; k < 3; k++) {
        if (st.type === 'F') return st.ok = true;
        if (await loadAll(urlsOf(st), st)) return st.ok = true;
        cov.loadFail++; st.bad.add(st.si); const ni = chooseSet(st.type, st.d, st.bad);
        if (ni < 0 || k === 2) break; st.si = ni; st.set = D[st.type].sets[ni];
      }
      st.type = 'F'; cov.fallback++; return st.ok = true;
    })());

    /* ---------- 화면 ---------- */
    root.classList.add('cp-host');
    const el = (tag, cls, kids) => h(tag, cls ? { class: cls } : null, kids);
    const HEART = '<svg viewBox="0 0 30 28"><path class="hf" d="M15 26C-6 12 6 -1 15 7C24 -1 36 12 15 26Z"/><ellipse class="hs" cx="9" cy="8.5" rx="3.4" ry="2.2" transform="rotate(-30 9 8.5)"/><path class="hc" d="M15 6L12 11L18 15L13 19L15 25"/></svg>';
    const LOCK = '<svg viewBox="0 0 28 34"><path class="sh" d="M7 16V10a7 7 0 0 1 14 0v6"/><rect class="bd" x="2" y="15" width="24" height="17" rx="4"/><circle class="ky" cx="14" cy="22" r="2.6"/><rect class="ky" x="12.7" y="22" width="2.6" height="6" rx="1"/></svg>';
    const svgEl = (tag, attr, html) => { const e = h(tag, attr); e.innerHTML = html; return e; };
    const top = el('div', 'cp-top', [
      el('div', 'cp-logo', [h('i', null, 'JR'), el('div', null, [h('b', null, '지력상사 보안 단말기'), h('small', null, (typeof S !== 'undefined' && S.practice ? '연습 — ' : '') + FX.M.name)])]),
      el('div', 'cp-title', [h('b', null, '로봇이 아님을 증명하라!'), h('small', { class: 'cp-sub' }, '지력상사 보안 인증 시스템 V3.0')]),
      el('div', 'cp-help', [h('button', { class: 'cp-ib', type: 'button', onclick: () => howto() }, '? 도움말')])]);
    const kv = (k, v, cls) => { const b = h('b', cls ? { class: cls } : null, v); return [el('div', 'cp-kv', [k, b]), b]; };
    const [kStep, vStep] = kv('단계', '1 / 3'), [kType, vType] = kv('인증 유형', '-'), [kTg, vTg] = kv('찾을 대상', '-', 'cp-tg'), [kCond, vCond] = kv('성공 조건', '-');
    const stepsEl = el('div', 'cp-steps', stages.map((s, i) => h('i', null, String(i + 1))));
    const left = el('div', 'cp-pn', [h('h4', null, '인증 미션'), kStep, kType, kTg, kCond, stepsEl, FX.callEl]);
    const ask = el('div', 'cp-ask', [h('small', null, '로봇이 아닙니다'), h('b', null, '')]);
    const Q = el('div', 'cp-q');
    const bRe = h('button', { class: 'cp-bt re', type: 'button', onclick: () => reset() }, '다시 선택');
    const bGo = h('button', { class: 'cp-bt go', type: 'button', onclick: () => confirm() }, '확인');
    const mid = el('div', 'cp-mid', [ask, Q, el('div', 'cp-btns', [bRe, bGo])]);
    const tmEl = el('div', 'cp-tm', '1:20'), tmBar = el('div', 'cp-tmbar', [h('i')]);
    const LIVES = c.relax ? 3 : 2; let lives = LIVES;
    const lifeEl = el('div', 'cp-life', Array.from({ length: LIVES }, () => svgEl('i', { class: 'on' }, HEART)));
    const bHint = h('button', { class: 'cp-hb', type: 'button', onclick: () => hint() }, '💡 힌트 (1회)');
    const lockEl = el('div', 'cpk-lk', stages.map(() => svgEl('i', null, LOCK)));
    const say = el('div', 'cp-say', '');
    const bot = el('div', 'cp-bot', [say, FX.botC]);
    const right = el('div', 'cp-pn', [h('h4', null, '인증 상태'), el('div', 'cp-kv', ['남은 시간 (3단계 공유)']), tmEl, tmBar, el('div', 'cp-kv', ['남은 실수']), lifeEl, bHint, el('div', 'cp-kv', ['보안 자물쇠']), lockEl, bot]);
    const body = el('div', 'cp-body', [left, mid, right]);
    const R = el('div', 'cp-root boot', [FX.bgK, FX.live, top, body, FX.hurEl]);
    root.append(R); FX.setUI(R);
    const subEl = top.querySelector('.cp-sub');
    const talk = (s, mood, d) => { say.textContent = s = s.replace(/「/g, '‘').replace(/」/g, '’'); say.classList.remove('pop'); void say.offsetWidth; say.classList.add('pop'); FX.bot.talk = Math.min(1.6, .5 + s.length * .04); if (mood) FX.botDo(mood, d || 1.6); };
    let howEl = null;
    const howto = () => {
      if (howEl) { howEl.remove(); howEl = null; return; }
      howEl = el('div', 'cp-ov cp-howto', [el('div', null, [h('b', null, '보안 인증 도움말'), h('br'),
        '· 3단계를 모두 통과하면 인증 완료. 제한 시간은 3단계가 함께 씁니다.', h('br'),
        '· 사진 고르기: 해당하는 사진(칸)을 모두 누르고 “확인”. 다시 누르면 선택 해제, “다시 선택”은 선택만 지웁니다.', h('br'),
        '· 한 장 사진 분할: 물체가 조금이라도 걸친 칸을 고르세요. 아주 작게 걸친 칸은 골라도, 안 골라도 됩니다.', h('br'),
        '· 퍼즐: 알맞은 조각을 빈 자리로 끌어다 놓거나, 조각을 누른 뒤 빈 자리를 누르세요.', h('br'),
        '· 회전: 좌우 버튼으로 사진을 똑바로 세운 뒤 “확인”.', h('br'),
        `· 틀리면 남은 실수가 줄고 같은 문제를 다시 풉니다(${LIVES}번까지). 힌트는 한 번.`, h('br'), h('br'), '(아무 곳이나 누르면 닫힙니다)'])]);
      R.append(howEl); howEl.onclick = () => { howEl.remove(); howEl = null; };
    };

    /* ---------- 상태 ---------- */
    let si = -1, cur = null, busy = true, soft = false, held = true, ended = false, hintUsed = false, lastWhole = 99, result = '', st = 'play', why = '', ready = false, wrongN = 0, said10 = false; const later = [];
    let sel = new Set(), tiles = [], cells = [], pz = null, rot = null;
    const hold = b => { held = b; c.pause(b); }, leftS = () => Math.max(0, (c.limit - c.elapsed()) / 1000);
    const stepDraw = () => [...stepsEl.children].forEach((e, i) => { e.className = i < si ? 'ok' : i === si ? 'on' : ''; e.textContent = i < si ? '✓' : String(i + 1); });
    const setBtns = on => { bGo.disabled = bRe.disabled = !on || (cur && cur.type === 'D'); rdy(); };
    const rdy = () => bGo.classList.toggle('rdy', !bGo.disabled && !!cur && (cur.type === 'E' ? !!rot && rot.ang !== rot.start : sel.size > 0));
    c.on(root, 'pointermove', e => { const q = pt(e, R); FX.bot.lx = clamp((q[0] - 760) / 260, -1, 1); FX.bot.ly = clamp((q[1] - 440) / 200, -1, 1); });
    c.on(root, 'pointerdown', () => { if (FX.boot.on && FX.boot.t < 1.2) FX.boot.t = 1.2; });

    /* 매 프레임: 시계 · 막대 · 효과 — 10초 이하 빨강 + 긴박음, 시간이 다 되면 정답을 보여 주고 끝냄 */
    c.frame(dt => {
      const rem = leftS(), whole = Math.ceil(rem), warn = rem <= 10 && !ended;
      if (whole !== lastWhole) { tmEl.textContent = `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, '0')}`; }
      tmBar.firstChild.style.transform = `scaleX(${(rem / (c.limit / 1000)).toFixed(4)})`;
      if (warn !== R.classList.contains('hurry')) { R.classList.toggle('hurry', warn); tmEl.classList.toggle('warn', warn); tmBar.classList.toggle('warn', warn); }
      if (warn && whole < lastWhole && whole > 0 && state === 'PLAYING') { play('twarn'); if (!said10) { said10 = true; talk('시간이 얼마 안 남았어요! 서둘러요!', 'warn', 2); FX.bossSay('smug', '시간이 다 돼 가네.', 2.4); } if (whole <= 5) { const b = FX.at(tmEl); FX.ring(b.cx, b.cy, 44, '255,110,90'); } }
      lastWhole = whole;
      if (FX.boot.on) { FX.LD.n = stages[0].n; FX.LD.tot = stages[0].tot; } else if (cur) { FX.LD.n = cur.n; FX.LD.tot = cur.tot; }
      const r = FX.step(dt, warn, stages[0].ok);
      if (r === 'ui') { R.classList.remove('boot'); play('start'); } else if (r === 'go') enter(0);
      if (state === 'PLAYING' && !ended && !held && c.limit - c.elapsed() <= 56) failNow('time');
    });

    /* ---------- 단계 시작 ---------- */
    const fxQ = cls => { Q.classList.remove('shake', 'redfx', 'greenfx'); void Q.offsetWidth; Q.classList.add(...cls); };
    let askQ = ['', '']; const setAsk = (sm, html, cls) => { askQ = [sm, html, cls]; noteN++; showAsk(sm, html, cls); }, showAsk = (sm, html, cls) => { ask.className = 'cp-ask' + (cls ? ' ' + cls : ''); void ask.offsetWidth; ask.classList.add('in'); ask.firstChild.textContent = sm; ask.lastChild.innerHTML = html; const b = ask.lastChild; b.style.fontSize = ''; for (let p = 17; b.scrollWidth > ask.clientWidth - 26 && p > 12; p -= .5) b.style.fontSize = p + 'px'; };
    /* 안내 띠에 잠깐 알림(사진과 단추를 가리지 않음) → 문제로 되돌아옴 */
    let noteN = 0; const note = (sm, s, bad) => { const n = ++noteN, i0 = si; showAsk(sm, s, bad ? 'lose' : ''); c.after(bad ? 1700 : 1100, () => { if (n === noteN && si === i0 && !ended) showAsk(...askQ); }); };
    const esc = s => String(s).replace(/[&<>]/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[m]);
    const quad = () => { const b = FX.at(Q); return { x: 243 + (b.x - 243), y: b.y, w: b.w, h: b.h, cx: b.cx, cy: b.cy }; };
    async function enter(i) {
      si = i; cur = stages[i]; busy = true; later.length = 0; setBtns(false); stepDraw(); FX.passEnd(); if (i) lockEl.children[i - 1].classList.add('open'); Q.classList.remove('greenfx', 'redfx', 'shake', 'out'); Q.replaceChildren();
      const pr = prepare(cur);
      if (!cur.ok) { hold(true); FX.LD.b = quad(); FX.LD.on = true; setAsk(`${i + 1}단계를 준비하고 있습니다`, '인증 사진을 가져오는 중이에요'); vStep.textContent = `${i + 1} / 3 · ${DIFFN[cur.d]}`; vType.textContent = TYPE[cur.type].name; subEl.textContent = `${i + 1}단계 · ${TYPE[cur.type].name}`; vTg.textContent = '사진을 불러오는 중'; vCond.textContent = '잠시만 기다려 주세요'; talk('사진을 가져와요! 시계는 멈췄어요.', 'scan', 9); }
      await pr; if (FX.LD.on) { FX.LD.on = false; FX.bot.mt = 0; }
      if (ended || c.over) return;
      for (const s of stages.slice(i + 1)) prepare(s);          // 다음 문제는 뒤에서 미리 불러 둠
      cov.types.push(cur.type); cov.sets.push(cur.type + cur.si);
      const t = cur.type; sel = new Set(); tiles = []; cells = []; pz = null; rot = null;
      vStep.textContent = `${i + 1} / 3 · ${DIFFN[cur.d]}`; vType.textContent = TYPE[t].name; subEl.textContent = `${i + 1}단계 · ${TYPE[t].name}`;
      if (t === 'A' || t === 'C') buildPick(); else if (t === 'B') buildSplit(); else if (t === 'D') buildPuzzle(); else if (t === 'E') buildRot(); else buildF();
      if (i) FX.bossSay('sus', i === 2 ? '마지막은 어려울 걸세.' : '흠, 다음도 해 보게.', 2);
      setState('PLAYING'); ready = true; hold(false); busy = false; setBtns(true);
    }
    function buildPick() {
      const t = cur.type, S2 = cur.set, cat = D[t].cats[S2.t];
      const order = shuf(S2.imgs.map((r, k) => k));
      tiles = order.map((k, j) => { const r = S2.imgs[k], b = h('button', { class: 'cp-t', type: 'button', 'aria-label': `사진 ${j + 1}` }); b.style.backgroundImage = `url("${imgUrl(t, r)}")`; b.style.animationDelay = (j * .03).toFixed(3) + 's'; b.onclick = () => toggle(j); return { b, ok: r[0] === S2.t }; });
      Q.append(el('div', 'cp-grid g3', tiles.map(x => x.b)));
      const nm = cat.n;
      if (t === 'A') { setAsk('아래 사진 9장 중에서', `<em class="q">「${esc(nm)}」</em>${jo(nm, '이', '가')} 있는 사진을 모두 고르세요`); vCond.textContent = '해당하는 사진을 빠짐없이 선택'; }
      else { setAsk('아래 동물 사진 9장 중에서', `<em class="q">「${esc(nm)}」</em> 사진을 모두 고르세요`); vCond.textContent = '해당 동물 사진만 모두 선택'; }
      vTg.textContent = nm; talk(t === 'A' ? `「${nm}」${jo(nm, '이', '가')} 보이는 사진을 모두 골라 주세요.` : `비슷한 동물도 있어요. 「${nm}」만 골라요!`);
    }
    function buildSplit() {
      const S2 = cur.set, wrap = el('div', 'cp-split'); wrap.style.backgroundImage = `url("${imgUrl('B', S2.f)}")`;
      for (let k = 0; k < 16; k++) { const b = h('button', { class: 'cp-c', type: 'button', 'aria-label': `칸 ${k + 1}` }); b.style.left = (k % 4) * 25 + '%'; b.style.top = Math.floor(k / 4) * 25 + '%'; b.style.width = b.style.height = '25%'; b.onclick = () => toggle(k); cells.push({ b, v: S2.cells[k] }); wrap.append(b); }
      tiles = cells; Q.append(wrap);
      setAsk('사진 한 장을 16칸으로 나눴습니다', `<em class="q">「${esc(S2.tn)}」</em>${jo(S2.tn, '이', '가')} 보이는 칸을 모두 고르세요`);
      vTg.textContent = S2.tn; vCond.textContent = '물체가 걸친 칸 모두\n(살짝 걸친 칸은 자유)'; talk(`「${S2.tn}」${jo(S2.tn, '이', '가')} 걸친 칸을 모두 골라요. 가장자리도!`);
    }
    function toggle(j) {
      if (soft && !ended && later.length < 6) { later.push(() => toggle(j)); return; }
      if (busy || ended || c.over) return;
      const x = tiles[j]; if (!x) return; x.b.classList.remove('hint');
      const b = FX.at(x.b);
      if (sel.has(j)) { sel.delete(j); x.b.classList.remove('sel'); play('deselect'); FX.picked(b, false); } else { sel.add(j); x.b.classList.add('sel'); play('select', sel.size); FX.picked(b, true); FX.bot.lx = clamp((b.cx - 760) / 260, -1, 1); FX.bot.ly = clamp((b.cy - 440) / 200, -1, 1); }
      rdy();
    }
    /* 퍼즐: 조각 모양(위 · 오른쪽 볼록, 왼쪽 오목)은 같고 내용만 다른 후보들 */
    function pieceShape(s, tb) {
      const o = tb, e = s, k = s * .2, r = s * .16;
      const P = [`M${o} ${o}`, `L${o + e * .38} ${o}`, `C${o + e * .38} ${o - k * .2} ${o + e * .5 - r} ${o - k} ${o + e * .5} ${o - k}`, `C${o + e * .5 + r} ${o - k} ${o + e * .62} ${o - k * .2} ${o + e * .62} ${o}`, `L${o + e} ${o}`,
        `L${o + e} ${o + e * .38}`, `C${o + e + k * .2} ${o + e * .38} ${o + e + k} ${o + e * .5 - r} ${o + e + k} ${o + e * .5}`, `C${o + e + k} ${o + e * .5 + r} ${o + e + k * .2} ${o + e * .62} ${o + e} ${o + e * .62}`, `L${o + e} ${o + e}`,
        `L${o} ${o + e}`, `L${o} ${o + e * .62}`, `C${o + k * .2} ${o + e * .62} ${o + k} ${o + e * .5 + r} ${o + k} ${o + e * .5}`, `C${o + k} ${o + e * .5 - r} ${o + k * .2} ${o + e * .38} ${o} ${o + e * .38}`, 'Z'];
      return `path('${P.join(' ')}')`;
    }
    function buildPuzzle() {
      const S2 = cur.set, IMG = 282, s = Math.round(IMG * S2.s), tb = Math.round(s * .22), B = s + tb * 2, url = imgUrl('D', S2.f);
      const n = [3, 4, 5][cur.d] || 4, pos = [S2.piece].concat(shuf(S2.wrong.slice()).slice(0, n - 1));
      const wrap = el('div', 'cp-pz'), im = el('div', 'cp-pzimg'); im.style.backgroundImage = `url("${url}")`;
      const hx = Math.round(S2.piece[0] * IMG), hy = Math.round(S2.piece[1] * IMG), clip = pieceShape(s, tb);
      const hole = el('div', 'cp-hole'), dP = clip.slice(6, -2); Object.assign(hole.style, { left: hx - tb + 'px', top: hy - tb + 'px', width: B + 'px', height: B + 'px' });
      hole.innerHTML = `<svg viewBox="0 0 ${B} ${B}" aria-hidden="true"><path class="f" d="${dP}"/><path class="l" d="${dP}"/></svg>`; im.append(hole);
      /* 조각 칸(세로 한 줄)에 n개가 모두 보이도록 간격을 줄임: 조각 상자 아래 · 왼쪽 여백(tb)은 비어 있어 겹쳐도 그림은 안 겹침 */
      const TRAY_H = 378 - 14, gapT = Math.max(-tb + 2, Math.min(8, Math.floor((TRAY_H - n * B) / (n - 1))));
      const tray = el('div', 'cp-tray'); tray.style.setProperty('--pg', gapT + 'px'); wrap.append(im, tray); Q.append(wrap);
      const order = shuf(pos.map((p, k) => k));
      const pcs = order.map((k, j) => {
        const p = pos[k], d = el('div', 'cp-pc'), i2 = h('i'); d.style.width = d.style.height = B + 'px'; i2.style.clipPath = clip; d.style.animationDelay = (j * .06) + 's';
        i2.style.backgroundImage = `url("${url}")`; i2.style.backgroundSize = `${IMG}px ${IMG}px`; i2.style.backgroundPosition = `${-(Math.round(p[0] * IMG) - tb)}px ${-(Math.round(p[1] * IMG) - tb)}px`; d.append(i2); tray.append(d);
        return { d, ok: k === 0 };
      });
      pz = { pcs, hole, im, wrap, tray, hx, hy, tb, B, s, pick: -1, done: false };
      tiles = pcs.map(p => ({ b: p.d, ok: p.ok }));
      const toLocal = (ev, base) => { const r = base.getBoundingClientRect(), k = r.width / base.offsetWidth || 1; return [(ev.clientX - r.left) / k, (ev.clientY - r.top) / k]; };
      /* 조각을 옮겨 붙이는 순간 손가락 잡기가 풀려 빠르게 끌면 조각이 멈추던 문제: 창 전체에서 움직임을 받음 */
      let near = false;
      pcs.forEach((p, j) => {
        let drag = null;
        p.d.addEventListener('pointerdown', ev => { if (busy || ended || pz.done || c.over) return; ev.preventDefault(); try { p.d.setPointerCapture(ev.pointerId); } catch (e) {} p.d.style.animation = 'none'; const [x, y] = toLocal(ev, wrap), r0 = p.d.getBoundingClientRect(), wr = wrap.getBoundingClientRect(), k = wr.width / wrap.offsetWidth || 1, w0 = (r0.width / k - B) / 2;
          drag = { x0: x, y0: y, ox: (r0.left - wr.left) / k + w0, oy: (r0.top - wr.top) / k + w0, moved: false, id: ev.pointerId }; const b = FX.at(p.d); FX.ring(b.cx, b.cy, 34, '190,235,255'); FX.burst2(b.cx, b.cy, 6, FX.M.hi, 100); });
        c.on(window, 'pointermove', ev => { if (!drag || ev.pointerId !== drag.id) return; if (ended || busy) { drag = null; FX.dragEnd(); return; } const [x, y] = toLocal(ev, wrap), dx = x - drag.x0, dy = y - drag.y0;
          if (!drag.moved && Math.hypot(dx, dy) > 6) { drag.moved = true; cov.drags++; pcs.forEach(q => q.d.classList.remove('pick')); pz.pick = -1; p.d.classList.add('drag'); p.d.style.position = 'absolute'; p.d.style.margin = '0'; wrap.append(p.d); try { p.d.setPointerCapture(ev.pointerId); } catch (e) {} play('pmove'); FX.botDo('scan', 1.2); }
          if (drag.moved) { p.d.style.left = (drag.ox + dx) + 'px'; p.d.style.top = (drag.oy + dy) + 'px'; const wb = FX.at(wrap), d = FX.dragFx(wb.x + drag.ox + dx + B / 2, wb.y + drag.oy + dy + B / 2, wb.x + im.offsetLeft + hx + s / 2, wb.y + im.offsetTop + hy + s / 2, s / 2); if ((d <= 26) !== near) { near = d <= 26; hole.classList.toggle('mag', near); if (near) play('magnet'); } } });
        const up = ev => { if (!drag || ev.pointerId !== drag.id) return; const d0 = drag; drag = null; near = false; FX.dragEnd(); hole.classList.remove('mag'); p.d.classList.remove('drag'); if (ended) return;
          if (!d0.moved) { tapPiece(j); return; }
          const L = parseFloat(p.d.style.left), Tp = parseFloat(p.d.style.top), hxW = im.offsetLeft + hx - tb, hyW = im.offsetTop + hy - tb;
          if (Math.hypot(L - hxW, Tp - hyW) <= 26) dropPiece(j); else returnPiece(j, false); };
        c.on(window, 'pointerup', up); c.on(window, 'pointercancel', up);
      });
      im.addEventListener('pointerdown', () => { if (pz.pick >= 0 && !busy && !ended && !pz.done) dropPiece(pz.pick); });
      setAsk('사진에서 한 조각이 빠졌습니다', '빈 자리에 꼭 맞는 <em>조각</em>을 끌어다 놓으세요');
      vTg.textContent = `${S2.name}\n조각 ${n}개 중 1개`; vCond.textContent = '빈 자리에 맞는 조각\n(틀리면 되돌아감)';
      talk('조각을 빈 자리로 끌거나, 누른 뒤 빈 자리를 눌러요.');
    }
    function tapPiece(j) { if (busy || ended || pz.done) return; pz.pcs.forEach((p, k) => p.d.classList.toggle('pick', k === j && pz.pick !== j)); pz.pick = pz.pick === j ? -1 : j; play(pz.pick >= 0 ? 'select' : 'deselect'); if (pz.pick >= 0) { const b = FX.at(pz.pcs[j].d), q = FX.at(pz.hole); FX.ring(b.cx, b.cy, 40, '143,230,255'); FX.burst2(b.cx, b.cy, 8, '#8fe6ff', 130); FX.ring(q.cx, q.cy, 46, '255,255,255'); } }
    function placeAt(p, x, y) { p.d.style.animation = 'none'; p.d.style.position = 'absolute'; p.d.style.margin = '0'; if (p.d.parentNode !== pz.wrap) { const wr = pz.wrap.getBoundingClientRect(), r0 = p.d.getBoundingClientRect(), k = wr.width / pz.wrap.offsetWidth || 1; p.d.style.left = (r0.left - wr.left) / k + 'px'; p.d.style.top = (r0.top - wr.top) / k + 'px'; pz.wrap.append(p.d); void p.d.offsetWidth; }
      p.d.style.transition = 'left .2s ease-out, top .2s ease-out'; p.d.style.left = x + 'px'; p.d.style.top = y + 'px'; }
    function returnPiece(j, after) { const p = pz.pcs[j]; p.d.style.transition = ''; p.d.style.position = ''; p.d.style.margin = ''; p.d.style.left = p.d.style.top = ''; p.d.classList.remove('pick', 'nope'); pz.tray.append(p.d); const b = FX.at(p.d); FX.ring(b.cx, b.cy, 30, '150,175,210'); if (!after) play('pmove'); }
    const holeAt = () => [pz.im.offsetLeft + pz.hx - pz.tb, pz.im.offsetTop + pz.hy - pz.tb];
    function dropPiece(j) {
      if (busy || ended || pz.done) return; const p = pz.pcs[j]; pz.pick = -1; pz.pcs.forEach(q => q.d.classList.remove('pick'));
      placeAt(p, ...holeAt()); cov.snaps++; busy = true; hold(true);
      c.after(210, () => { if (ended) return; const b = FX.at(pz.hole); play('psnap'); FX.snapFx(b.x + pz.tb + pz.s / 2, b.y + pz.tb + pz.s / 2, pz.s / 2 + 8); });
      c.after(300, () => {
        if (ended) return; hold(false);
        if (p.ok) { pz.done = true; p.d.classList.add('good'); pz.hole.style.opacity = 0; judge(true); }
        else { p.d.classList.add('nope'); judge(false); c.after(380, () => { if (!ended) returnPiece(j, true); }); }
      });
    }
    function buildRot() {
      const S2 = cur.set, step = cur.d === 0 ? 90 : 45, start = pickOne([90, 180, 270]);
      const disc = el('div', 'cp-disc'), im = h('i'); im.style.backgroundImage = `url("${imgUrl('E', S2.f)}")`; im.style.transform = `rotate(${start}deg)`; disc.append(im);
      const hintEl = el('div', 'cp-rhint', '');
      const mk = (txt, dir, lab) => h('button', { class: 'cp-rb', type: 'button', 'aria-label': lab, onclick: () => turn(dir) }, txt);
      /* 눈금 고리(사진 바깥) */
      let tick = ''; for (let i = 0; i < 72; i++) { const a = i * Math.PI / 36, r1 = i % 9 ? 150 : 148, x = Math.cos(a), y = Math.sin(a); tick += `<path d="M${(155 + x * r1).toFixed(1)} ${(155 + y * r1).toFixed(1)}L${(155 + x * 154).toFixed(1)} ${(155 + y * 154).toFixed(1)}" stroke="rgba(${FX.M.ac},${i % 9 ? .55 : 1})" stroke-width="${i % 9 ? 1.6 : 3.4}"/>`; }
      const dial = svgEl('div', { class: 'cpk-dial' }, `<svg viewBox="0 0 310 310" aria-hidden="true">${tick}</svg>`), box = el('div', 'cp-rot', [dial, disc, el('div', 'cp-rbtn', [mk('↺ 왼쪽', -1, '왼쪽으로 돌리기'), mk('오른쪽 ↻', 1, '오른쪽으로 돌리기')]), hintEl]);
      Q.append(box); dial.style.top = disc.offsetTop + 141 - 155 + 'px';
      rot = { ang: start, start, step, im, hintEl, disc };
      tiles = [];
      setAsk(`버튼 한 번에 ${step}°씩 돌아갑니다`, `<em>${esc(S2.n.replace(/ ?사진$/, ''))}</em> 사진이 똑바로 서도록 돌리세요`);
      vTg.textContent = S2.n; vCond.textContent = '위아래가 바르게 서면 “확인”'; talk('사진이 똑바로 설 때까지 돌린 다음 확인을 눌러요.');
    }
    function turn(dir) { if (soft && !ended && later.length < 6) { later.push(() => turn(dir)); return; } if (busy || ended || c.over || !rot) return; rot.ang += dir * rot.step; rot.im.style.transform = `rotate(${rot.ang}deg)`; play('rotate'); cov.rots++; rot.hintEl.textContent = ''; FX.spun(FX.at(rot.disc), dir); rdy(); }
    function buildF() {
      /* 간이 인증(사진을 끝내 못 불러올 때만): 그림 아이콘 3×3 */
      const NM = { stapler: '스테이플러', mug: '머그컵', laptop: '노트북', umbrella: '우산', key: '열쇠', phone: '휴대폰', scissors: '가위', cal: '달력', folder: '서류철', tumbler: '텀블러', mouse: '마우스', pen: '펜', wallet: '지갑', glasses: '안경' };
      const ks = shuf(Object.keys(NM)), tg = ks[0], cnt = 2 + Math.floor(rnd() * 3), arr = shuf(Array.from({ length: 9 }, (_, i) => i < cnt ? tg : ks[1 + (i % 5)]));
      cur.tn = NM[tg]; tiles = arr.map((kk, j) => { const b = h('button', { class: 'cp-t', type: 'button' }); b.style.background = '#e9e1d2'; try { b.innerHTML = pkIcon(kk, pickOne(PKC)); } catch (e) { b.textContent = NM[kk]; } b.onclick = () => toggle(j); return { b, ok: kk === tg }; });
      Q.append(el('div', 'cp-grid g3', tiles.map(x => x.b)));
      setAsk('사진 서버 연결이 불안정해 간이 인증으로 바뀌었습니다', `<em class="q">「${NM[tg]}」</em>${jo(NM[tg], '이', '가')} 있는 칸을 모두 고르세요`);
      vTg.textContent = NM[tg]; vCond.textContent = '해당하는 칸을 모두 선택'; talk('사진 서버가 느려요. 간단한 인증으로 바꿨어요.');
    }

    /* ---------- 판정 ---------- */
    const isRight = () => {
      const t = cur.type;
      if (t === 'A' || t === 'C' || t === 'F') return tiles.every((x, j) => x.ok === sel.has(j));
      if (t === 'B') return cells.every((x, j) => x.v === 2 || (x.v === 1) === sel.has(j));
      if (t === 'E') return ((rot.ang % 360) + 360) % 360 === 0;
      return false;
    };
    /* 확인 → 레이저 스캔(0.4초, 시계 멈춤) → 판정. 스캔 · 다시 보기 동안 누른 것은 잊지 않고 이어서 처리 */
    function confirm() {
      if (busy || ended || c.over || !cur || cur.type === 'D') return;
      if (cur.type !== 'E' && !sel.size) { note('확인할 것이 없습니다', '하나 이상 골라 주세요'); play('deselect'); talk('아직 하나도 안 골랐어요.', 'sad', 1); return; }
      const ok = isRight(); play('confirm'); busy = true; soft = true; setBtns(false); hold(true); const b = FX.at(bGo); FX.ring(b.cx, b.cy, 64, '120,210,255'); FX.scanGo(quad(), .4); play('scan'); FX.botDo('scan', .5);
      c.after(420, () => { if (ended) return; hold(false); judge(ok); });
    }
    const WHY = { A: '빠졌거나 잘못 고른 사진이 있어요', C: '빠졌거나 잘못 고른 사진이 있어요', B: '빠졌거나 잘못 고른 칸이 있어요', F: '빠졌거나 잘못 고른 칸이 있어요', D: '그림이 이어지지 않는 조각이에요', E: '아직 똑바로 서지 않았어요' };
    const goodBoxes = () => cur.type === 'E' ? [FX.at(rot.disc)] : cur.type === 'D' ? [FX.at(pz.hole)] : tiles.filter((x, j) => sel.has(j)).map(x => FX.at(x.b));
    function judge(ok) {
      if (ended) return; busy = true; setBtns(false);
      if (ok) {
        soft = false; later.length = 0; hold(true); play('correct'); fxQ(['greenfx']); FX.okFx(quad(), goodBoxes()); talk(si < 2 ? '확인 완료! 다음 단계로 갈게요.' : '모든 인증을 통과했어요!', 'happy', 1.5); FX.bossSay('sus', ['흠, 통과군.', '제법이군.', '설마 진짜 사람…?'][si], 1.6, '#6affa0');
        tiles.forEach((x, j) => { if (sel.has(j)) x.b.classList.add('good'); });
        const li = si; FX.passGo({ i: li, b: quad(), to: FX.at(lockEl.children[li]), click: () => play('unlock', li), open: () => { lockEl.children[li].classList.add('open'); tone(1300 + li * 200, .08, 'sine', .04); } });
        if (si >= 2) { ended = true; result = 'win'; st = 'won'; setState('SUCCESS'); [...stepsEl.children].forEach(e => { e.className = 'ok'; e.textContent = '✓'; }); const left0 = leftS().toFixed(1);
          c.after(1000, () => { stopAmb(); R.classList.add('gone'); FX.endGo({ k: 'won', left: left0, wrong: wrongN, boss: '진짜 사람이었군!', snd: play }); });
          c.after(3900, () => c.win()); }
        else { c.after(930, () => Q.classList.add('out')); c.after(1090, () => enter(si + 1)); }
        return;
      }
      cov.wrong++; wrongN++; play('wrong'); fxQ(['shake', 'redfx']);
      if (lives <= 0) { failNow('wrong'); return; }
      lives--; const hb = lifeEl.children[lives]; hb.className = 'off'; FX.heartFx(FX.at(hb)); c.after(90, () => play('crack')); FX.badFx(quad()); body.classList.remove('qk'); void body.offsetWidth; body.classList.add('qk');
      talk(lives ? '음… 다시 한번 살펴볼까요?' : '마지막 기회예요! 천천히 다시 봐요.', 'sad', 1.8); FX.bossSay(lives ? 'angry' : 'smug', lives ? '로봇 아닌가?' : '기회는 한 번뿐이네.', 2, '#ff7a6a');
      note(`아직 인증되지 않았습니다 · ${lives ? `남은 실수 ${lives}번` : '한 번 더 틀리면 실패'}`, WHY[cur.type], true); soft = true;
      c.after(450, () => { if (ended) return; busy = false; soft = false; setBtns(true); for (const f of later.splice(0)) f(); });
    }
    /* 실패 · 시간 초과: 정답을 화면에서 보여 준 뒤(1.9초) 덧문이 닫힘 */
    const nums = a => a.map(j => j + 1).join(' · ');
    function answerOf() {
      const t = cur.type;
      if (t === 'A' || t === 'C' || t === 'F') { const nm = t === 'F' ? cur.tn : D[t].cats[cur.set.t].n; return `정답: ‘${nm}’${jo(nm, '은', '는')} 왼쪽 위부터 세어 ${nums(tiles.map((x, j) => x.ok ? j : -1).filter(j => j >= 0))}번째`; }
      if (t === 'B') { const rows = []; for (let r = 0; r < 4; r++) { const a = [0, 1, 2, 3].filter(k => cells[r * 4 + k].v === 1); if (a.length) rows.push(`${r + 1}번째 줄 ${nums(a)}칸`); } return `정답: ‘${cur.set.tn}’${jo(cur.set.tn, '은', '는')} 위에서 ${rows.join(', ')}`; }
      if (t === 'D') { const k = pz.k0 + 1; return `정답: 빈 자리에 맞는 것은 위에서 ${k}번째 조각`; }
      const a = ((rot.a0 % 360) + 360) % 360; return a === 0 ? '정답: 사진은 이미 똑바로 서 있었음(확인만 누르면 통과)' : a >= 180 ? `정답: 오른쪽으로 ${360 - a}° 더 돌리면 똑바로 섬` : `정답: 왼쪽으로 ${a}° 더 돌리면 똑바로 섬`;
    }
    function failNow(w) {
      if (ended) return; ended = true; why = w; result = w === 'time' ? 'timeout' : 'fail'; st = 'fail'; setState('FAILED'); hold(true); busy = true; soft = false; later.length = 0; setBtns(false); FX.dragEnd(); stopAmb();
      const t = cur.type; if (howEl) { howEl.remove(); howEl = null; } if (w === 'time') { tmEl.textContent = '0:00'; tmEl.style.color = '#ff6a5e'; play('wrong'); tmBar.firstChild.style.transform = 'scaleX(0)'; }
      R.classList.add('alarm'); body.classList.remove('qk'); void body.offsetWidth; body.classList.add('qk'); FX.badFx(quad(), true); play('alarm'); bHint.disabled = true;
      if (t === 'D') { const ip = pz.pcs.findIndex(p => p.ok); pz.pcs.forEach((p, j) => { p.d.classList.remove('drag', 'pick', 'hint'); if (p.d.parentNode !== pz.tray) returnPiece(j, true); }); pz.k0 = [...pz.tray.children].indexOf(pz.pcs[ip].d); } if (t === 'E') rot.a0 = rot.ang;
      const l1 = w === 'time' ? `시간 초과 · ${si + 1}단계(${TYPE[t].name})에서 멈춤` : `${si + 1}단계(${TYPE[t].name})에서 ${LIVES + 1}번 틀림 · 로봇으로 의심됨`, l2 = answerOf();
      setAsk(w === 'time' ? '시간이 다 됐습니다' : '로봇으로 의심되어 화면을 잠급니다', t === 'D' ? '정답 조각을 맞춰 볼게요' : t === 'E' ? '이렇게 서야 정답이에요' : '초록 테두리가 정답이에요', 'lose');
      talk(w === 'time' ? '시간이 다 됐어요! 정답은 이거예요.' : '로봇 의심 경보! 정답은 이거예요.', 'alarm', 9); FX.bossSay('angry', w === 'time' ? '시간이 다 됐네!' : '역시 로봇이었나!', 9, '#ff7a6a');
      /* 정답 표시 */
      if (t === 'D') { const ip = pz.pcs.findIndex(p => p.ok), p = pz.pcs[ip]; pz.pcs.forEach(q => { if (q !== p) q.d.classList.add('dimd'); }); c.after(320, () => { p.d.classList.add('good'); placeAt(p, ...holeAt()); }); c.after(540, () => { pz.hole.style.opacity = 0; const b = FX.at(pz.hole); FX.snapFx(b.cx, b.cy, pz.s / 2 + 8); play('psnap'); }); }
      else if (t === 'E') { c.after(420, () => { const a = ((rot.ang % 360) + 360) % 360; rot.ang += a >= 180 ? 360 - a : -a; rot.im.style.transition = 'transform .5s cubic-bezier(.3,1.4,.4,1)'; rot.im.style.transform = `rotate(${rot.ang}deg)`; play('rotate'); }); c.after(950, () => { const b = FX.at(rot.disc); FX.ring(b.cx, b.cy, 190, '120,255,170'); }); }
      else tiles.forEach((x, j) => { const v = t === 'B' ? x.v : x.ok ? 1 : 0, on = sel.has(j); x.b.classList.remove('hint'); if (v === 1) c.after(260 + j * 40, () => { x.b.classList.remove('sel'); x.b.classList.add('good'); const b = FX.at(x.b); FX.ring(b.cx, b.cy, Math.min(48, b.w * .42), '120,255,170'); tone(880 + j * 40, .05, 'sine', .03); }); else if (on && v === 0) { x.b.classList.remove('sel'); x.b.classList.add('bad'); } else if (on) x.b.classList.remove('sel'); else if (t !== 'B') x.b.classList.add('dimd'); });
      FX.endGo({ k: 'fail', why: w, l1, l2, boss: w === 'time' ? '너무 늦었네!' : '로봇은 야근일세!', snd: play });
      c.after(3700, () => c.fail(w === 'time' ? `시간 초과! ${si + 1}단계(${TYPE[t].name})에서 멈췄습니다.\n${l2}` : `보안 인증 ${si + 1}단계(${TYPE[t].name})에서 ${LIVES + 1}번 틀렸습니다.\n${l2}`));
    }
    function reset() {
      if (busy || ended || c.over || !cur) return;
      if (cur.type === 'E') { if (rot.ang !== rot.start) { const d = rot.ang > rot.start ? -1 : 1; rot.ang = rot.start; rot.im.style.transform = `rotate(${rot.ang}deg)`; play('rotate'); FX.spun(FX.at(rot.disc), d); talk('처음 각도로 되돌렸어요.'); rdy(); } return; }
      sel.forEach(j => { if (tiles[j]) { tiles[j].b.classList.remove('sel'); FX.picked(FX.at(tiles[j].b), false); } }); sel.clear(); play('deselect'); talk('선택을 지웠어요. 다시 골라 주세요.'); rdy();
    }
    function hint() {
      if (hintUsed || busy || ended || c.over || !cur) return; hintUsed = true; bHint.disabled = true; bHint.textContent = '힌트 사용함'; cov.hint++;
      const t = cur.type, glow = e => { const b = FX.at(e), h0 = FX.at(bHint); e.classList.add('hint'); FX.ring(b.cx, b.cy, 60, '255,214,110'); FX.burst2(b.cx, b.cy, 22, '#ffe08a', 190); FX.ring(h0.cx, h0.cy, 60, '255,214,110'); }; play('scan'); tone(1320, .12, 'triangle', .04, .1);
      if (t === 'E') { const a = ((rot.ang % 360) + 360) % 360, n = Math.round((360 - a) / rot.step), m = Math.round(a / rot.step); rot.hintEl.textContent = a === 0 ? '지금 각도 그대로 확인을 눌러 보세요' : n <= m ? `↻ 오른쪽으로 ${n}번 돌려 보세요` : `↺ 왼쪽으로 ${m}번 돌려 보세요`; const b = FX.at(rot.hintEl); FX.burst2(b.cx, b.cy, 18, '#ffe08a', 170); talk('힌트: 돌리는 방향을 알려 드릴게요.', 'happy', 1.2); return; }
      if (t === 'D') { const p = pz.pcs.find(q => q.ok); glow(p.d); pz.hole.classList.add('hint'); talk('반짝이는 조각을 살펴보세요!', 'happy', 1.2); return; }
      const miss = tiles.map((x, j) => j).filter(j => (t === 'B' ? cells[j].v === 1 : tiles[j].ok) && !sel.has(j));
      const extra = tiles.map((x, j) => j).filter(j => (t === 'B' ? cells[j].v === 0 : !tiles[j].ok) && sel.has(j));
      if (miss.length) { glow(tiles[pickOne(miss)].b); talk('반짝이는 칸도 정답이에요!', 'happy', 1.2); }
      else if (extra.length) { glow(tiles[pickOne(extra)].b); talk('반짝이는 칸은 빼야 해요!', 'happy', 1.2); }
      else talk('지금 고른 대로 확인을 눌러도 돼요!', 'happy', 1.2);
    }
    /* 키보드: 1~9 사진 선택(3×3), Enter 확인, Backspace 다시 선택, ←/→ 회전 */
    c.on(window, 'keydown', e => {
      if (ended || c.over || !cur || e.repeat || (busy && !soft)) return;
      if (e.key === 'Enter') { e.preventDefault(); confirm(); }
      else if (e.key === 'Backspace' || e.key === 'Delete') { e.preventDefault(); reset(); }
      else if (cur.type === 'E' && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) { e.preventDefault(); turn(e.key === 'ArrowLeft' ? -1 : 1); }
      else if (/^[1-9]$/.test(e.key) && (cur.type === 'A' || cur.type === 'C' || cur.type === 'F')) toggle(+e.key - 1);
    });

    /* ---------- 시작: 단말기가 켜지는 동안(시계 멈춤) 첫 문제 사진을 미리 부름 ---------- */
    say.textContent = '안녕하세요! 보안 인증을 도와드릴 JR-BOT이에요.';
    hold(true); play('boot'); prepare(stages[0]);

    /* ---------- 검사 훅 ---------- */
    window.__toegun = window.__toegun || {};
    window.__toegun.captcha = {
      st: () => ({ st, t: +FX.t.toFixed(2), endT: +FX.endT.toFixed(2), ready: ready && FX.ready(), map: FX.M.id, staff: FX.sid, si, type: cur && cur.type, lives, busy, left: +leftS().toFixed(2), wrong: wrongN }),
      info: () => ({ state, states: [...states], result, si, type: cur && cur.type, d: cur && cur.d, set: cur && cur.si, types: stages.map(s => s.type), sets: stages.map(s => s.type + s.si), lives, LIVES, hintUsed, busy, ended, sel: [...sel],
        rot: rot && { ang: rot.ang, step: rot.step }, pieces: pz && pz.pcs.length, remain: leftS(), limit: c.limit, urls: stages.map(urlsOf) }),
      answer: () => { if (!cur || state !== 'PLAYING') return null; const t = cur.type; if ((t === 'D' && !pz) || (t === 'E' && !rot)) return null;
        if (t === 'A' || t === 'C' || t === 'F') return tiles.map((x, j) => x.ok ? j : -1).filter(j => j >= 0);
        if (t === 'B') return { yes: cells.map((x, j) => x.v === 1 ? j : -1).filter(j => j >= 0), free: cells.map((x, j) => x.v === 2 ? j : -1).filter(j => j >= 0) };
        if (t === 'D') return pz.pcs.findIndex(p => p.ok);
        if (t === 'E') { const a = ((rot.ang % 360) + 360) % 360; return { ang: a, steps: Math.round((360 - a) / rot.step) % (360 / rot.step) }; } return null; },
      drop: j => dropPiece(j), turn, confirm, toggle, hint, reset
    };
    c.cleanup(() => {
      ended = true; stopAmb(); window.__captchaLast = { st, map: FX.M.id, staff: FX.sid, why, relax: !!c.relax, t: +(c.elapsed() / 1000).toFixed(2), si, wrong: wrongN, types: types.join('') };
      const cv2 = window.__captchaCov = window.__captchaCov || { types: [], sets: [], snd: {}, results: [], states: [], hint: 0, wrong: 0, fallback: 0, loadFail: 0, drags: 0, snaps: 0, rots: 0 };
      const add2 = (a, b) => { for (const x of b) if (!a.includes(x)) a.push(x); };
      add2(cv2.types, cov.types); add2(cv2.sets, cov.sets); add2(cv2.states, states); for (const k in cov.snd) cv2.snd[k] = (cv2.snd[k] || 0) + cov.snd[k];
      for (const k of ['hint', 'wrong', 'fallback', 'loadFail', 'drags', 'snaps', 'rots']) cv2[k] += cov[k]; cv2.results.push(result || 'timeout');
      if (window.__toegun && window.__toegun.captcha) delete window.__toegun.captcha;
    });
  } });
