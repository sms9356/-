/* ==== 지부장 두더지(mole) v8.9 리마스터 — 칸막이 사무실 3×3(앞에서 본 모습) · 칸막이 뒤에서 고개 내미는 지부장(BOSS_FACE 원형 그대로) · 직원 9명(사용자 전신 그림) ==== */
/* 규칙은 그대로: 9자리 · 0.5초마다(완화 0.62) 빈자리 하나에서 나옴 · 0.95초(완화 1.25) 동안 · 지부장 72% / 직원 28% · 지부장 8번 누르면 성공 · 직원을 누르면 실패 · 누른 지부장은 0.22초 뒤 들어감 · 16초
   더한 것: 숫자 키 1~9(숫자 패드 배열: 7 8 9 = 맨 뒷줄), 누를 때 둘둘 만 서류로 '콩!' */
const MOL_MAPS = [
  { id: 'morning', name: '오전 9시 영업팀', wall: ['#e6dfcf', '#d4cab4'], part: ['#7f93a6', '#6a7e90'], sky: ['#a8d4f0', '#e2f2fa'] },
  { id: 'lunch', name: '점심 직후 기획팀', wall: ['#e8e4d0', '#d6cfb2'], part: ['#8aa088', '#738a72'], sky: ['#9cc8e8', '#f0ecd0'] },
  { id: 'dev', name: '오후 4시 개발팀', wall: ['#d8dce6', '#c2c8d6'], part: ['#8a86a8', '#747094'], sky: ['#f0c890', '#e89a80'] },
  { id: 'night', name: '야근하는 총무팀', wall: ['#5c6074', '#484c5e'], part: ['#4e5a70', '#3e4a5e'], sky: ['#1a2040', '#2e2a54'] },
  { id: 'friday', name: '금요일 저녁 인사팀', wall: ['#ead8cc', '#d8c2b2'], part: ['#b07a6a', '#965f50'], sky: ['#f4a860', '#c8607a'] }
];
const MOL_NAMES = { '02': '김병살', '03': '싱유', '04': '목츄리', '05': '라무', '06': '메루', '07': '김쿼카', '08': '한아련', '09': '이투', '10': '모나양' };
const MOL_BAG = { map: -1 };
G.mole = { id: 'mole', name: '지부장 두더지', cmd: '고개 내미는 지부장만 눌러라', hint: '지부장 8번 · 다른 직원을 누르면 실패', boss: '김사원~ 어디 있나~', time: 16,
  setup(root, c) {
    const TST = window.__moleTest || null, W = 852, H = 548, need = 8, up = c.relax ? 1.25 : .95, gap = c.relax ? .62 : .5;
    let mi = TST && TST.map != null ? Math.max(0, MOL_MAPS.findIndex((m, i) => m.id === TST.map || i === TST.map)) : Math.floor(Math.random() * 5); if (!(TST && TST.map != null) && mi === MOL_BAG.map) mi = (mi + 1 + Math.floor(Math.random() * 4)) % 5; MOL_BAG.map = mi;
    const M = MOL_MAPS[mi], SIDS = Object.keys(MOL_NAMES), PARTS = {}; for (const k of SIDS) staffParts(k, 300, p => { PARTS[k] = p; });
    let sd = TST && TST.seed ? TST.seed : 0; const R = sd ? () => { sd = (sd * 16807) % 2147483647; return (sd - 1) / 2147483646; } : Math.random; if (sd) for (let k = 0; k < 4; k++) R();
    const FACES = {}; for (const f of ['smug', 'shock', 'angry']) { const im = new Image(); im.src = BOSS_FACE[f] || BOSS_FACE.idle; FACES[f] = im; }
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
    let ds = 5 + mi * 61; const rr = () => { ds = (ds * 16807) % 2147483647; return (ds - 1) / 2147483646; };
    if (!document.getElementById('whk-css')) document.head.append(h('style', { id: 'whk-css' }, `
.whk{position:absolute;inset:0;overflow:hidden;background:#2a2620;font-family:'Galmuri11','Galmuri Display',sans-serif;user-select:none;-webkit-user-select:none;touch-action:none;color:#fff}
.whk-cv{position:absolute;left:0;top:0;width:100%;height:100%;display:block;cursor:pointer}
.whk-tag{position:absolute;left:12px;top:10px;padding:5px 10px;border-radius:8px;background:rgba(16,14,12,.74);box-shadow:0 0 0 2px rgba(255,255,255,.14) inset;font-size:12px;line-height:1.3;pointer-events:none}
.whk-tag b{display:block;font-size:15px;color:#ffd36b}
.whk-hud{position:absolute;right:12px;top:10px;padding:7px 12px;border-radius:8px;background:rgba(16,14,12,.74);box-shadow:0 0 0 2px rgba(255,255,255,.14) inset;font-size:13px;pointer-events:none}
.whk-hud b{font-size:19px;color:#ffe08a;margin:0 2px}
`));
    root.classList.add('whk');
    const cv = h('canvas', { class: 'whk-cv', width: W * 2, height: H * 2 }), g = cv.getContext('2d');
    const nB = h('b', null, '0'), hud = h('div', { class: 'whk-hud' }, '잡은 지부장 ', nB, ` / ${need}`);
    root.append(cv, h('div', { class: 'whk-tag' }, h('b', null, M.name), '지부장만 콩! 직원은 안 돼요'), hud);
    const mk = (w, hh) => { const k = document.createElement('canvas'); k.width = w * 2; k.height = hh * 2; const q = k.getContext('2d'); q.scale(2, 2); return [k, q]; };
    const F = (q, px, wt) => { q.font = `${wt || 700} ${px}px 'Galmuri11',sans-serif`; };
    const TOPS = [212, 346, 480], CX = [150, 426, 702], PW = 262, PH = 62, KEYN = ['7', '8', '9', '4', '5', '6', '1', '2', '3'];

    /* ---------- 배경(벽 · 창) ---------- */
    const [bgC, q] = mk(W, H); {
      const wg = q.createLinearGradient(0, 0, 0, H); wg.addColorStop(0, M.wall[0]); wg.addColorStop(1, M.wall[1]); q.fillStyle = wg; q.fillRect(0, 0, W, H);
      for (const wx of [60, 330, 600]) { q.fillStyle = '#6a6258'; q.fillRect(wx - 5, 24, 202, 112); const sg = q.createLinearGradient(0, 29, 0, 131); sg.addColorStop(0, M.sky[0]); sg.addColorStop(1, M.sky[1]); q.fillStyle = sg; q.fillRect(wx, 29, 192, 102);
        q.save(); q.beginPath(); q.rect(wx, 29, 192, 102); q.clip(); q.fillStyle = M.id === 'night' ? 'rgba(8,10,24,.9)' : 'rgba(110,120,140,.45)'; for (let k = 0; k < 11; k++) { const bh = 24 + rr() * 60; q.fillRect(wx + k * 18 + rr() * 4, 131 - bh, 12 + rr() * 8, bh); }
          if (M.id === 'night') { q.fillStyle = 'rgba(255,220,140,.85)'; for (let k = 0; k < 26; k++) q.fillRect(wx + rr() * 190, 60 + rr() * 70, 2, 2); } q.restore(); q.fillStyle = '#e8e2d6'; q.fillRect(wx + 94, 29, 4, 102); }
      q.fillStyle = 'rgba(0,0,0,.06)'; q.fillRect(0, 150, W, 3);
      q.fillStyle = 'rgba(0,0,0,.08)'; for (const t of TOPS) q.fillRect(0, t - 6, W, 6);
    }
    /* 칸막이 한 줄(앞판 · 이름표 · 모니터 뒷면) */
    const rowC = TOPS.map((top, r) => { const [k, b] = mk(W, PH + 12);
      for (let ci = 0; ci < 3; ci++) { const x0 = CX[ci] - PW / 2;
        b.fillStyle = 'rgba(0,0,0,.22)'; b.fillRect(x0 + 4, PH, PW, 8);
        const pg = b.createLinearGradient(0, 0, 0, PH); pg.addColorStop(0, M.part[0]); pg.addColorStop(1, M.part[1]); b.fillStyle = pg; b.fillRect(x0, 4, PW, PH - 4);
        b.fillStyle = '#d8d4cc'; b.fillRect(x0 - 3, 0, PW + 6, 6); b.fillStyle = 'rgba(255,255,255,.35)'; b.fillRect(x0 - 3, 0, PW + 6, 2);
        b.fillStyle = 'rgba(0,0,0,.1)'; for (let y = 12; y < PH; y += 6) b.fillRect(x0 + 6, y, PW - 12, 1);
        b.fillStyle = '#b8b4aa'; b.fillRect(x0 - 3, 0, 5, PH); b.fillRect(x0 + PW - 2, 0, 5, PH);
        const n = KEYN[r * 3 + ci]; b.fillStyle = '#f4efe2'; b.fillRect(CX[ci] - 34, 20, 68, 22); b.strokeStyle = 'rgba(0,0,0,.35)'; b.lineWidth = 1; b.strokeRect(CX[ci] - 33.5, 20.5, 67, 21);
        b.fillStyle = '#3a3a3a'; F(b, 11, 900); b.textAlign = 'center'; b.textBaseline = 'middle'; b.fillText(n, CX[ci], 31.5); }
      return k; });
    /* 칸막이 위로 살짝 보이는 모니터 뒷면 · 소품 (사람 뒤) */
    const backC = TOPS.map((top, r) => { const [k, b] = mk(W, 60);
      for (let ci = 0; ci < 3; ci++) { const mx = CX[ci] + 64; b.fillStyle = '#2a2d34'; b.fillRect(mx, 16, 52, 44); b.fillStyle = '#3a3e46'; b.fillRect(mx + 4, 20, 44, 36);
        const s = (r * 3 + ci + mi) % 4; if (s === 0) { b.fillStyle = '#5a8a4a'; b.beginPath(); b.ellipse(CX[ci] - 92, 40, 12, 18, 0, 0, 7); b.fill(); } else if (s === 1) { b.fillStyle = '#fffdf6'; b.fillRect(CX[ci] - 108, 44, 34, 16); b.fillStyle = '#e8e2d2'; b.fillRect(CX[ci] - 106, 38, 34, 8); } else if (s === 2) { b.fillStyle = '#fff'; b.fillRect(CX[ci] - 100, 42, 14, 18); b.fillStyle = '#c8402f'; b.fillRect(CX[ci] - 100, 48, 14, 3); } }
      return k; });

    /* ---------- 상태(원래 식) ---------- */
    const holes = []; for (let i = 0; i < 9; i++) holes.push({ i, r: Math.floor(i / 3), ci: i % 3, kind: null, t: 0, hit: false, who: null, sid: null, age: 0 });
    let got = 0, acc = .2, t = 0, st = 'play', endT = 0, pop = null, badHole = null; const fx = [];
    const say = (s, col, px, py, big) => { pop = { s, col, x: px, y: py, t: 0, big }; };
    const press = o => {
      if (c.over || st !== 'play') return; fx.push({ x: CX[o.ci] + 4, y: TOPS[o.r] - 56, t: 0, miss: !o.kind || o.hit });
      if (!o.kind || o.hit) return;
      if (o.kind === 'jr') { st = 'bad'; badHole = o; endT = 0; c.pause(true); sfx.tap(); tone(180, .25, 'sawtooth', .05); say('아야!', '#ff8a7a', CX[o.ci] + 70, TOPS[o.r] - 96);
        c.after(1000, () => c.fail(`${o.who}을(를) 눌렀습니다.\n“김사원… 저한테 왜 그러세요…”`)); return; }
      o.hit = true; got++; nB.textContent = String(got); tone(520 + got * 40, .06, 'square', .05); o.t = .22;
      for (let k = 0; k < 6; k++) fx.push({ x: CX[o.ci] - 20, y: TOPS[o.r] - 70, vx: (R() - .5) * 220, vy: -80 - R() * 120, t: 0, star: 1 });
      if (got >= need) { st = 'won'; endT = 0; c.pause(true); sfx.ok(); say('지부장 8번 콩!', '#ffe08a', 426, 160, 1); c.after(1000, () => c.win()); }
    };
    const holeAt = (gx, gy) => { const ci = gx < 289 ? 0 : gx < 563 ? 1 : 2; if (Math.abs(gx - CX[ci]) > PW / 2 + 6) return null; const r = gy < TOPS[1] - 100 ? 0 : gy < TOPS[2] - 100 ? 1 : 2; if (gy < TOPS[0] - 110) return null; return holes[r * 3 + ci]; };
    c.on(cv, 'pointerdown', e => { e.preventDefault(); const rc = cv.getBoundingClientRect(), o = holeAt((e.clientX - rc.left) / rc.width * W, (e.clientY - rc.top) / rc.height * H); if (o) press(o); });
    const KM = {}; KEYN.forEach((n, i) => { KM['Digit' + n] = i; KM['Numpad' + n] = i; });
    c.on(window, 'keydown', e => { if (KM[e.code] != null && !e.repeat) { e.preventDefault(); press(holes[KM[e.code]]); } });
    window.__toegun.mole = { st: () => ({ t: +t.toFixed(3), st, got, need, up, gap, holes: holes.map(o => ({ kind: o.kind, t: +o.t.toFixed(3), hit: o.hit, who: o.who, age: +o.age.toFixed(3) })), map: M.id }), hole: i => { const o = holes[i]; return [CX[o.ci], TOPS[o.r] - 50]; } };
    c.cleanup(() => { window.__moleLast = { st, got, t: +t.toFixed(2), map: M.id, bad: badHole && badHole.who }; delete window.__toegun.mole; });

    /* 사람 그리기(칸막이 뒤에서 올라옴) */
    const rise = o => { if (!o.kind) return 0; const a = Math.min(1, o.age / .1), b = o.hit ? Math.min(1, o.t / .12) : Math.min(1, o.t / .1); return Math.min(a, b); };
    const drawBoss = (o, top, k) => { const cx = CX[o.ci] - 20, hy = Math.round(top - 8 - k * 84) + 44, face = o.hit ? 'shock' : st === 'bad' ? 'angry' : 'smug';
      const bu = bustOf(FACES[face], face, 92, 70); if (bu) g.drawImage(bu.c, cx - 46 - bu.x, hy - 46, bu.w, bu.h);
      if (o.hit) { g.fillStyle = '#ff6a55'; g.beginPath(); g.ellipse(cx + 6, hy - 34, 15, 8, 0, 0, 7); g.fill(); g.fillStyle = '#ffb0a0'; g.beginPath(); g.ellipse(cx + 2, hy - 37, 6, 3, 0, 0, 7); g.fill(); } };
    const drawStaff = (o, top, k) => { const P = PARTS[o.sid]; if (!P) return; const fx0 = CX[o.ci] - 20, foot = Math.round(top - 8 - k * 84) + 150;
      g.setTransform(1, 0, 0, 1, 0, 0); const ox = Math.round(fx0 * 2), oy = Math.round(foot * 2); for (const p of [P.l, P.r, P.u]) g.drawImage(p.c, ox + p.x, oy + p.y); g.setTransform(2, 0, 0, 2, 0, 0);
      if (o === badHole) { g.fillStyle = '#ff6a55'; F(g, 22, 900); g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 5; g.strokeStyle = '#111'; g.strokeText('!!', fx0 + 44, foot - 140); g.fillText('!!', fx0 + 44, foot - 140); } };

    c.frame(dt => {
      if (st === 'play') {
        t += dt; acc += dt;
        for (const o of holes) if (o.kind) { o.t -= dt; o.age += dt; if (o.t <= 0) { o.kind = null; o.hit = false; } }
        if (acc > gap) { acc = 0; const free = holes.filter(o => !o.kind); if (free.length) { const o = free[Math.floor(R() * free.length)]; o.kind = R() < .72 ? 'boss' : 'jr'; o.t = up; o.age = 0; o.hit = false; if (o.kind === 'jr') { o.sid = SIDS[Math.floor(R() * 9)]; o.who = MOL_NAMES[o.sid]; } else { o.sid = null; o.who = null; } tone(o.kind === 'boss' ? 300 : 360, .04, 'triangle', .03); } }
      } else endT += dt;

      g.setTransform(2, 0, 0, 2, 0, 0); g.drawImage(bgC, 0, 0, W, H);
      for (let r = 0; r < 3; r++) { const top = TOPS[r];
        g.drawImage(backC[r], 0, top - 60, W, 60);
        for (let ci = 0; ci < 3; ci++) { const o = holes[r * 3 + ci], k = rise(o); if (k <= 0) continue;
          g.save(); g.beginPath(); g.rect(0, 0, W, top + 2); g.clip(); if (o.kind === 'boss') drawBoss(o, top, k); else drawStaff(o, top, k); g.restore(); }
        g.drawImage(rowC[r], 0, top, W, PH + 12); }
      /* 콩! 효과 · 별 */
      for (let i = fx.length - 1; i >= 0; i--) { const p = fx[i]; p.t += dt; if (p.star) { if (p.t > .6) { fx.splice(i, 1); continue; } p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 300 * dt; g.globalAlpha = 1 - p.t / .6; g.fillStyle = '#ffd166'; g.beginPath(); for (let k = 0; k < 10; k++) { const a = k / 10 * Math.PI * 2 - Math.PI / 2, rr2 = k % 2 ? 3 : 7; g.lineTo(p.x + Math.cos(a) * rr2, p.y + Math.sin(a) * rr2); } g.closePath(); g.fill(); g.globalAlpha = 1; continue; }
        if (p.t > .3) { fx.splice(i, 1); continue; } const sw = Math.min(1, p.t / .08), a = 1 - Math.max(0, p.t - .15) / .15;
        g.globalAlpha = a; g.save(); g.translate(p.x + 40, p.y - 30); g.rotate(-1.1 + sw * 1.1); g.fillStyle = '#fffdf6'; g.fillRect(-60, -9, 64, 18); g.fillStyle = '#e8e2d2'; g.fillRect(-60, -9, 64, 4); g.fillStyle = '#c8402f'; g.fillRect(-34, -9, 5, 18); g.strokeStyle = '#5a4a3a'; g.lineWidth = 1.5; g.strokeRect(-60, -9, 64, 18); g.restore();
        if (!p.miss && sw >= 1) { F(g, 18, 900); g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 5; g.strokeStyle = '#141210'; g.strokeText('콩!', p.x - 34, p.y - 36); g.fillStyle = '#fff'; g.fillText('콩!', p.x - 34, p.y - 36); } g.globalAlpha = 1; }
      if (pop) { pop.t += dt; F(g, pop.big ? 34 : 26, 900); g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 6; g.strokeStyle = '#141210'; const yy = pop.y - Math.min(10, pop.t * 30); g.strokeText(pop.s, pop.x, yy); g.fillStyle = pop.col; g.fillText(pop.s, pop.x, yy); }
      g.textAlign = 'left';
    });
  } };
