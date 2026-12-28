# kick v12.8 — parts/mk.py 가 만듦(고칠 때는 parts/*.js · list.py 를 고치고 다시 만들기)
E = [
(r"""g.setTransform(4, 0, 0, 4, 0, 0); g.imageSmoothingEnabled = false;""", r"""g.setTransform(2, 0, 0, 2, 0, 0); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'low';
    { const o = document.getElementById('kkw-fx'); if (o) o.remove(); } const cssEl = h('style', { id: 'kkw-fx' }, '.work.low:has(.kkw-root){animation:none;box-shadow:0 0 0 5px rgba(255,90,60,.55)}.work.low:has(.kkw-root) #lowfx{animation:none;opacity:.35}.work.low:has(.kkw-fin){box-shadow:none}.work.low:has(.kkw-fin) #lowfx{display:none}'); document.head.append(cssEl); c.cleanup(() => { cssEl.remove(); root.classList.remove('kkw-root', 'kkw-fin'); });"""),
(r"""    const txt = (s, x, y, sz, col, al, stroke) => { g.font = `bold ${sz}px ${FNT}`; g.textAlign = al || 'left'; g.textBaseline = 'middle'; if (stroke) { g.lineWidth = sz * .3; g.strokeStyle = stroke; g.lineJoin = 'round'; g.strokeText(s, x, y); } g.fillStyle = col; g.fillText(s, x, y); };
""", r""""""),
(r"""    const S_END = D.S(T, relax) + 360, DTOP = Math.ceil(S_END + HY + 40), LEN = DTOP + 70;
    const seedB = Math.floor(rnd() * 1e9);
    const SL = A.strip(MAP.id, 'L', LEN, seedB), SR = A.strip(MAP.id, 'R', LEN, seedB + 77), ROAD = A.roadTile(MAP.id);
    const RXR = D.RX1;   /* 오른쪽 길가 시작 x */
    const rowY = (row, S) => HY - DTOP + row + S;            /* 길가 그림의 행 → 화면 y */
""", r"""    const RXR = D.RX1;   /* 오른쪽 길가 시작 x */
"""),
(r"""    /* ---------- 소리(합성 20종 + 환경음 6 · 공통 음소거 · 끝나면 모두 정지) ---------- */
""", r"""T9.push(performance.now());    /*@FX*/
    /* ================= v12.8 고해상도 그림(852×548 좌표, 2배로 구움) — 규칙 숫자는 전부 KK_DATA 그대로, 그림 크기 = 충돌 크기 × 2 ================= */
    const TAU = 6.2832, cl1 = v => v < 0 ? 0 : v > 1 ? 1 : v, ez = u => 1 - Math.pow(1 - cl1(u), 3), back = u => { u = cl1(u); return 1 + 2.4 * Math.pow(u - 1, 3) + 1.4 * Math.pow(u - 1, 2); }, sh = A.sh, INK = '#1a1822', snap = v => Math.round(v * 2) / 2;
    const TF = (q, s, w) => { q.font = `${w || 800} ${s}px 'Malgun Gothic','Apple SD Gothic Neo','Noto Sans KR',sans-serif`; };
    const lg = (q, x0, y0, x1, y1, a) => { const gr = q.createLinearGradient(x0, y0, x1, y1); a.forEach((v, i) => Array.isArray(v) ? gr.addColorStop(v[0], v[1]) : gr.addColorStop(i / (a.length - 1), v)); return gr; };
    const rg = (q, x, y, r0, r1, a) => { const gr = q.createRadialGradient(x, y, r0, x, y, r1); a.forEach((v, i) => Array.isArray(v) ? gr.addColorStop(v[0], v[1]) : gr.addColorStop(i / (a.length - 1), v)); return gr; };
    const rc = (q, x, y, w, hh, f) => { q.fillStyle = f; q.fillRect(x, y, w, hh); };
    const rr = (q, x, y, w, hh, r, f, s, lw) => { q.beginPath(); q.roundRect(x, y, w, hh, r); if (f) { q.fillStyle = f; q.fill(); } if (s) { q.strokeStyle = s; q.lineWidth = lw || 1.5; q.stroke(); } };
    const el = (q, x, y, rx, ry, f, s, lw) => { q.beginPath(); q.ellipse(x, y, rx, ry, 0, 0, TAU); if (f) { q.fillStyle = f; q.fill(); } if (s) { q.strokeStyle = s; q.lineWidth = lw || 1.5; q.stroke(); } };
    const pg = (q, P, f, s, lw) => { q.beginPath(); P.forEach((p, i) => i ? q.lineTo(p[0], p[1]) : q.moveTo(p[0], p[1])); q.closePath(); if (f) { q.fillStyle = f; q.fill(); } if (s) { q.strokeStyle = s; q.lineWidth = lw || 1.5; q.lineJoin = 'round'; q.stroke(); } };
    const ln = (q, P, s, lw) => { q.beginPath(); P.forEach((p, i) => i ? q.lineTo(p[0], p[1]) : q.moveTo(p[0], p[1])); q.strokeStyle = s; q.lineWidth = lw || 1; q.stroke(); };
    const tx = (q, s, x, y, px, col, al, w, stroke) => { TF(q, px, w); q.textAlign = al || 'center'; q.textBaseline = 'middle'; if (stroke) { q.lineJoin = 'round'; q.lineWidth = px * .28; q.strokeStyle = stroke; q.strokeText(s, x, y); } q.fillStyle = col; q.fillText(s, x, y); };
    /* 한 장 굽기: 폭 · 높이 · 기준점. blit 은 기준점을 (x, y)에 맞춰 붙임 */
    const spr = (w, hh, ax, ay, fn) => { const [k, q] = FXL.mk(w, hh); q.translate(ax, ay); fn(q); return { k, w: k.width / 2, h: k.height / 2, ax, ay }; };
    const blit = (s, x, y) => g.drawImage(s.k, snap(x - s.ax), snap(y - s.ay), s.w, s.h);
    const RM = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);   /* 모션 줄이기: 흔들림 · 번쩍임 · 색종이 · 회전 빛 줄임 */

    /* ---------- 맵 10종의 분위기(땅 · 보도 · 길 · 하늘빛 · 어두운 정도 · 젖은 정도 · 바퀴 뒤에 날리는 것) ---------- */
    const CF = {
      A: { mood: '노을 지는 오후', gnd: '#bda888', walk: '#d6c3a4', curb: '#efe2c8', road: '#504b57', dash: '#ffcf5e', ov: 'rgba(255,186,104,.10)', dark: 0, sun: 'rgba(255,214,140,.30)', near: ['tree', 'lamp', 'bench', 'signal', 'hydrant', 'tree', 'bus'], far: ['cafe', 'office', 'book', 'tree', 'bakery', 'flower', 'apart'], tree: 'green', trail: 'leaf' },
      B: { mood: '맑은 밤', gnd: '#4a4a6c', walk: '#66668c', curb: '#9a9ac0', road: '#34323f', dash: '#f0bd52', ov: 'rgba(12,14,50,.52)', dark: 1, near: ['lamp', 'signal', 'planter', 'lamp', 'bin', 'bus'], far: ['office', 'neonbar', 'apart', 'conv', 'office2', 'cafe'], tree: 'green', trail: 'light' },
      C: { mood: '젖은 저녁길', gnd: '#6c7a78', walk: '#8793a0', curb: '#b4c0cc', road: '#38414e', dash: '#e9bd58', ov: 'rgba(16,34,66,.46)', dark: .8, wet: 1, near: ['lamp', 'tree', 'bus', 'lamp', 'mailbox', 'signal'], far: ['book', 'drug', 'office', 'conv', 'flower', 'apart', 'tree'], tree: 'green', trail: 'water' },
      D: { mood: '흙먼지 바람', gnd: '#b58f5c', walk: '#a39a8c', curb: '#cfc6b4', road: '#5a5250', dash: '#ffb83e', ov: 'rgba(150,120,80,.12)', dark: .18, near: ['barrier', 'cones', 'warnlamp', 'barrier', 'pipes', 'warnlamp'], far: ['digger', 'dirt', 'office3', 'pipes', 'crane', 'dump', 'dirt'], tree: 'green', trail: 'dust' },
      E: { mood: '강바람', gnd: '#93a052', walk: '#dcbf9c', curb: '#f0d8b8', road: '#594a5e', dash: '#ffc866', ov: 'rgba(110,50,120,.12)', dark: .5, sun: 'rgba(255,150,80,.34)', river: 1, near: ['lamp', 'reeds', 'bench', 'reeds', 'willow', 'lamp'], far: ['willow', 'stall', 'tree', 'reeds', 'bike', 'willow'], tree: 'green', trail: 'light' },
      F: { mood: '바람 부는 들판', gnd: '#79b757', walk: '#a8a69a', curb: '#e6e6de', road: '#5c606a', dash: '#ffffff', ov: 'rgba(90,190,255,.05)', dark: 0, sun: 'rgba(255,255,230,.22)', rail: 1, near: ['delin', 'delin', 'kmsign', 'delin'], far: ['turbine', 'tree', 'hay', 'solar', 'tree', 'bigsign', 'hay'], tree: 'green', trail: 'wind' },
      G: { mood: '불 켜진 번화가', gnd: '#5b4872', walk: '#8a689a', curb: '#cda4d0', road: '#3a3046', dash: '#ffcb6a', ov: 'rgba(34,8,62,.46)', dark: 1, wet: .55, near: ['planter', 'signal', 'stall', 'lamp', 'bin'], far: ['neonbar', 'conv', 'karaoke', 'chicken', 'stall', 'cafe', 'karaoke'], tree: 'green', trail: 'light' },
      H: { mood: '주황 불빛', gnd: '#5a5250', walk: '#766c66', curb: '#b8a690', road: '#4a4240', dash: '#ffc45e', ov: 'rgba(46,22,6,.36)', dark: .85, wet: .3, tunnel: 1, near: ['walllamp', 'phone', 'walllamp', 'exit', 'walllamp', 'fan'], far: [], tree: 'green', trail: 'light' },
      I: { mood: '단풍 지는 저녁', gnd: '#a59a58', walk: '#cdb094', curb: '#ead2b4', road: '#615863', dash: '#ffd27a', ov: 'rgba(110,50,110,.17)', dark: .55, sun: 'rgba(255,150,90,.32)', near: ['maple', 'mailbox', 'lamp', 'ginkgo', 'bike', 'fence'], far: ['house', 'ginkgo', 'house2', 'maple', 'house3', 'slide', 'villa'], tree: 'maple', trail: 'leaf2' },
      J: { mood: '함박눈', gnd: '#e4ecf5', walk: '#cfd9e6', curb: '#f4f8fc', road: '#68717e', dash: '#ffd873', ov: 'rgba(120,160,220,.10)', dark: .22, near: ['lamp', 'snowbank', 'pine', 'lamp', 'bench', 'snowbank'], far: ['pine', 'snowman', 'house', 'pine', 'house2', 'pine'], tree: 'snow', snow: 1, trail: 'snow' }
    }[MAP.id];
    const DK = CF.dark, NT = DK > .6;

    /* ---------- 자동차(위에서 본 모습, 앞이 위) ---------- */
    const TINT = NT ? 'rgba(10,14,48,.30)' : DK > .3 ? 'rgba(60,20,60,.12)' : '';
    /* 그림자 · 바퀴 · 겉모양. 크기는 w×h 를 넘지 않음(부딪히는 범위와 같은 크기) */
    const carBase = (q, w, hh, c, r, wh) => {
      for (let i = 0; i < 5; i++) rr(q, -w / 2 + 2 + i * 1.6, 3 + i * 1.6, w + 5 - i * 3.2, hh + 6 - i * 3.2, 14 - i * 1.6, 'rgba(4,4,14,.13)');
      for (const y of wh) for (const s of [-1, 1]) { rr(q, s * (w / 2 - 3.5) - 3.5, y, 7, 15, 2.5, '#0d0c12'); for (let j = 0; j < 4; j++) rc(q, s * (w / 2 - 1.2) - 1, y + 2 + j * 3.4, 2, 1.2, '#4b4955'); }
      rr(q, -w / 2 + .8, .4, w - 1.6, hh - .8, r, INK);
      rr(q, -w / 2 + 2.4, 2, w - 4.8, hh - 4, r.map ? r.map(v => Math.max(1, v - 1.6)) : r - 1.6, lg(q, -w / 2, 0, w / 2, 0, [[0, sh(c, .58)], [.1, sh(c, .92)], [.26, sh(c, 1.34)], [.48, c], [.8, sh(c, .84)], [1, sh(c, .52)]]));
    };
    const glassF = q => lg(q, -14, 0, 16, 10, ['#54789e', '#20304a', '#141d30']);
    const wind = (q, w, y, hh, k0, k1, up) => { const a = w * k0, b = w * k1; q.beginPath(); q.moveTo(-a, y + (up ? 3 : 0)); if (up) q.quadraticCurveTo(0, y - 3.5, a, y + 3); else q.lineTo(a, y); q.lineTo(b, y + hh); if (up) q.lineTo(-b, y + hh); else q.quadraticCurveTo(0, y + hh + 3, -b, y + hh); q.closePath(); q.fillStyle = glassF(q); q.fill(); q.strokeStyle = 'rgba(8,8,16,.75)'; q.lineWidth = 1.2; q.stroke(); };
    const shine = (q, w, y, hh) => { q.fillStyle = 'rgba(220,240,255,.34)'; q.beginPath(); q.moveTo(-w * .24, y + 2); q.lineTo(-w * .1, y + 1.4); q.lineTo(-w * .17, y + hh - 1); q.lineTo(-w * .27, y + hh - 1); q.fill(); };
    const lampsF = (q, w) => { for (const s of [-1, 1]) { rr(q, s * (w / 2 - 8.5) - 5, 2.4, 10, 5, 2.4, lg(q, 0, 2, 0, 8, ['#fffef0', '#ffe796']), 'rgba(20,18,26,.8)', .9); } };
    const lampsR = (q, w, hh, ww) => { for (const s of [-1, 1]) { rr(q, s * (w / 2 - 3.4 - (ww || 10) / 2) - (ww || 10) / 2, hh - 6.8, ww || 10, 4.6, 1.6, lg(q, 0, hh - 7, 0, hh - 2, ['#ff7a62', '#d6202a']), 'rgba(30,6,12,.85)', .9); rc(q, s * (w / 2 - 3.4 - (ww || 10) / 2) - 2.4, hh - 5.8, 4.8, 1.2, 'rgba(255,220,200,.8)'); } rr(q, -7, hh - 5.6, 14, 3.6, 1, '#eef0ea', 'rgba(20,18,26,.6)', .7); };
    const mirrors = (q, w, y, c) => { for (const s of [-1, 1]) rr(q, s * (w / 2 - 1.8) - 2.2, y, 4.4, 4, 1.6, c, INK, .9); };
    const sideGlass = (q, w, y0, y1, k) => { for (const s of [-1, 1]) { pg(q, [[s * w * .43, y0 + 5], [s * w * k, y0], [s * w * k, y1], [s * w * .43, y1 - 5]], '#1b2740', 'rgba(8,8,16,.6)', .8); rc(q, s * w * .405 - 1, (y0 + y1) / 2 - 1.2, 2.4, 2.4, 'rgba(210,220,235,.7)'); } };
    const roofP = (q, w, y, hh, c, k) => { rr(q, -w * k, y, w * k * 2, hh, 5, lg(q, -w * k, y, w * k, y + hh, [sh(c, 1.42), sh(c, 1.1), sh(c, .86)]), 'rgba(10,8,16,.42)', 1); rr(q, -w * k + 2.6, y + 2.6, 4, hh - 8, 2, 'rgba(255,255,255,.26)'); };
    const carSpr = (w, hh, k, c, o) => { o = o || {}; const S1 = spr(w + 36, hh + 40, w / 2 + 14, 12, q => {
      const crumple = o.body === 'front';
      if (k === 'truck' || k === 'big' || k === 'work' || k === 'plow') {
        const cab = k === 'big' ? 27 : 26, y1 = cab + 4;
        carBase(q, w, hh, k === 'big' ? '#c9c6c0' : k === 'work' ? '#5b5866' : k === 'plow' ? '#565b68' : '#d9dde4', [6, 6, 4, 4], k === 'big' ? [6, cab + 10, hh - 40, hh - 22] : [6, hh - 27]);
        rc(q, -w / 2 + 2, cab - .5, w - 4, 5, '#15141c'); rc(q, -5, cab - .5, 10, 5, '#3a3944');
        const bx = -w / 2 + 3, bw = w - 6, bh = hh - y1 - 4;
        if (k === 'truck' || k === 'big') { const bc = k === 'big' ? '#e2dfd8' : c; rr(q, bx, y1, bw, bh, 2.5, lg(q, bx, 0, bx + bw, 0, [sh(bc, .74), sh(bc, 1.24), bc, sh(bc, .7)]), INK, 1.6); for (let y = y1 + 8; y < y1 + bh - 4; y += 8) { rc(q, bx + 3, y, bw - 6, 1, 'rgba(20,18,26,.26)'); rc(q, bx + 3, y + 1, bw - 6, 1, 'rgba(255,255,255,.28)'); }
          if (k === 'big') { for (const y of [y1 + 6, y1 + bh - 16]) rc(q, bx + 1, y, bw - 2, 8, c); } else { rr(q, -11, y1 + bh / 2 - 9, 22, 18, 3, 'rgba(255,255,255,.88)', 'rgba(20,18,26,.35)', 1); pg(q, [[0, y1 + bh / 2 - 6], [7, y1 + bh / 2], [3, y1 + bh / 2], [3, y1 + bh / 2 + 6], [-3, y1 + bh / 2 + 6], [-3, y1 + bh / 2], [-7, y1 + bh / 2]], c); } }
        if (k === 'work') { rr(q, bx, y1, bw, bh, 2, '#6b6776', INK, 1.4); rr(q, -15, y1 + 8, 30, 24, 4, lg(q, 0, y1 + 8, 0, y1 + 32, ['#ffc64a', '#c97a18']), INK, 1.4); rc(q, -11, y1 + 12, 22, 5, '#37323e'); for (let i = 0; i < 4; i++) rc(q, -10 + i * 6, y1 + 21, 3, 8, 'rgba(60,30,4,.45)'); for (let x = 0; x < bw; x += 9) pg(q, [[bx + x, y1 + bh - 8], [Math.min(bx + bw, bx + x + 5), y1 + bh - 8], [Math.min(bx + bw, bx + x + 9), y1 + bh], [Math.min(bx + bw, bx + x + 4), y1 + bh]], '#ffc83a'); }
        if (k === 'plow') { rr(q, bx, y1, bw, bh, 2, '#7f8592', INK, 1.4); rr(q, bx + 4, y1 + 4, bw - 8, bh - 12, 3, '#cfd9e6', 'rgba(20,18,26,.5)', 1); for (let i = 0; i < 26; i++) el(q, bx + 8 + (i * 17.3) % (bw - 16), y1 + 8 + (i * 11.7) % (bh - 20), 2.6, 2, i % 3 ? '#f6faff' : '#a9b8ca'); }
        rr(q, -w / 2 + 3, .8, w - 6, cab, [8, 8, 4, 4], INK); const cc = k === 'truck' ? sh(c, .92) : c; rr(q, -w / 2 + 4.6, 2.2, w - 9.2, cab - 2.8, [7, 7, 3, 3], lg(q, -w / 2, 0, w / 2, 0, [sh(cc, .66), sh(cc, 1.32), cc, sh(cc, .62)]));
        wind(q, w, 8, 8, .38, .34, 1); shine(q, w, 8, 8); rr(q, -w * .3, 18, w * .6, cab - 21, 2, sh(cc, 1.2)); mirrors(q, w, 10, sh(cc, .8)); lampsF(q, w); lampsR(q, w, hh, 8);
        if (k === 'work' || k === 'plow') { rr(q, -7, 18, 14, 5, 2, '#ffb52e', INK, 1); }
        if (k === 'plow') { rr(q, -w / 2, 0, w, 6, 2.5, lg(q, 0, 0, 0, 6, ['#fff0a0', '#e8a81e']), INK, 1.2); for (let x = -w / 2 + 4; x < w / 2 - 4; x += 9) pg(q, [[x, 5], [x + 4, 1], [x + 7, 1], [x + 3, 5]], 'rgba(24,20,28,.75)'); }
      } else if (k === 'bus') {
        carBase(q, w, hh, c, [9, 9, 6, 6], [14, hh - 34]); wind(q, w, 5, 11, .42, .4, 1); shine(q, w, 5, 11);
        rr(q, -w * .4, 20, w * .8, hh - 34, 5, lg(q, -w * .4, 0, w * .4, 0, [sh(c, 1.35), sh(c, 1.12), sh(c, .9)]), 'rgba(10,8,16,.35)', 1);
        rc(q, -w * .4 + 1, 30, w * .8 - 2, 4, 'rgba(255,255,255,.8)'); rc(q, -w * .4 + 1, hh - 30, w * .8 - 2, 4, 'rgba(255,255,255,.8)');
        rr(q, -13, 42, 26, 30, 3, lg(q, 0, 42, 0, 72, ['#f4f7fa', '#b4bfca']), 'rgba(20,18,26,.6)', 1.2); for (let i = 0; i < 6; i++) rc(q, -10, 47 + i * 4, 20, 1.4, 'rgba(60,70,90,.4)'); for (const y of [84, 104]) rr(q, -10, y, 20, 13, 3, lg(q, 0, y, 0, y + 13, ['#e6edf3', '#aab6c2']), 'rgba(20,18,26,.5)', 1);
        mirrors(q, w, 8, '#2b2f3c'); lampsF(q, w); lampsR(q, w, hh, 9);
      } else {
        const long = k === 'suv' || k === 'minivan' || k === 'van', small = k === 'mini' || k === 'hatch', pick = k === 'pickup';
        carBase(q, w, hh, c, small ? [13, 13, 10, 10] : long ? [9, 9, 7, 7] : [12, 12, 9, 9], [hh * .13, hh * .72]);
        const ws = hh * (k === 'van' ? .1 : small ? .22 : pick ? .17 : .25), wh = hh * .14, ry = ws + wh - 1, re = pick ? hh * .46 : k === 'van' ? hh * .3 : hh * (small ? .8 : long ? .87 : .73);
        /* 보닛 주름 */ if (k !== 'van') for (const s of [-1, 1]) ln(q, [[s * w * .2, 6], [s * w * .27, ws]], 'rgba(10,8,16,.22)', 1.2); rr(q, -w * .1, 4, 5, Math.max(4, ws - 8), 2, 'rgba(255,255,255,.22)');
        wind(q, w, ws, wh, .42, .345, 1); shine(q, w, ws, wh);
        if (k === 'van') { rr(q, -w * .43, re - 4, w * .86, hh - re - 4, 4, lg(q, -w * .43, 0, w * .43, 0, ['#ffffff', '#eeeee8', '#c9cac6']), 'rgba(10,8,16,.4)', 1.1); rr(q, -15, re + 8, 30, 22, 4, '#e8623a', 'rgba(60,16,8,.6)', 1.2); pg(q, [[-8, re + 15], [0, re + 11], [8, re + 15], [8, re + 25], [-8, re + 25]], '#ffe8b8', 'rgba(90,40,14,.7)', 1); ln(q, [[-8, re + 15], [0, re + 18], [8, re + 15]], 'rgba(90,40,14,.7)', 1); }
        else { sideGlass(q, w, ry, re - 1, .35); roofP(q, w, ry, re - ry - (pick ? 0 : hh * .075), c, .335); }
        if (pick) { wind(q, w, re - 6, 6, .33, .35, 0); rr(q, -w / 2 + 6, re + 3, w - 12, hh - re - 12, 3, '#33261e', INK, 1.4); for (let y = re + 8; y < hh - 12; y += 6) rc(q, -w / 2 + 8, y, w - 16, 1.2, 'rgba(255,220,180,.12)'); rr(q, -13, re + 8, 13, 12, 1.5, '#d7a866', INK, 1.1); rc(q, -8, re + 8, 3, 12, '#f0dba8'); rr(q, 2, re + 14, 12, 13, 1.5, '#b88650', INK, 1.1); rc(q, 6.4, re + 14, 3, 13, '#e2c48c'); }
        else if (k !== 'van') wind(q, w, re - hh * .075, hh * .075, .335, .4, 0);
        if (long && k !== 'van') for (const s of [-1, 1]) rr(q, s * w * .285 - 1.3, ry + 4, 2.6, re - ry - 14, 1.3, 'rgba(235,240,246,.85)', 'rgba(20,18,26,.4)', .7);
        if (k === 'minivan') rr(q, -8, ry + 12, 16, 12, 3, 'rgba(30,44,70,.75)', 'rgba(10,8,16,.4)', 1);
        if (k === 'taxi') { rr(q, -11, ry + 7, 22, 9, 3, '#fff6c8', INK, 1.4); tx(q, 'TAXI', 0, ry + 11.8, 6.6, '#2a2028', 'center', 900); for (let i = 0; i < 5; i++) for (let j = 0; j < 2; j++) if ((i + j) % 2) rc(q, -10 + i * 4, hh - 14 + j * 3, 4, 3, 'rgba(24,20,28,.8)'); }
        if (k === 'hero') { for (const s of [-1, 1]) { q.save(); q.globalAlpha = .96; const X = s * 5 - 1.8, st = lg(q, 0, 0, 0, hh, ['#2f86ea', '#1d57b4']); rc(q, X, 3.4, 3.6, ws - 3, st); rc(q, X, ry + .8, 3.6, re - ry - hh * .075 - 1.6, st); rc(q, X, re + 1.4, 3.6, hh - re - 8, st); q.restore(); } el(q, 0, ws * .5, 4, 4, '#ffd36b', '#7a4a10', 1); }
        mirrors(q, w, ws + 3, k === 'taxi' ? sh(c, .8) : c); lampsF(q, w); lampsR(q, w, hh);
        /* 부딪힌 자국: 앞이 우그러짐 · 유리 금 · 하얀 에어백 / 옆이 찌그러짐 */
        if (crumple) { pg(q, [[-w / 2 + 2, 0], [w / 2 - 2, 0], [w / 2 - 2, 9], [w * .3, 5], [w * .16, 11], [w * .02, 6], [-w * .14, 12], [-w * .3, 6], [-w / 2 + 2, 10]], '#23222c'); for (const P of [[[-w * .36, 9], [-w * .2, 15], [-w * .05, 9]], [[w * .02, 10], [w * .18, 16], [w * .36, 8]], [[-w * .3, 17], [0, 13], [w * .3, 18]]]) { ln(q, P, 'rgba(12,10,18,.7)', 2); ln(q, P.map(p => [p[0], p[1] + 1.6]), 'rgba(255,255,255,.55)', 1); } }
        if (o.body) { const y = ws + wh * .5; for (const s of [-1, 1]) el(q, s * 7, y + 1.5, 6.4, 5, rg(q, s * 7 - 2, y - 1, 0, 8, ['#ffffff', '#e8edf4', '#b9c4d2']), 'rgba(70,84,110,.7)', 1); for (let i = 0; i < 6; i++) { const a = i * 1.05 + .3; ln(q, [[-3, y], [-3 + Math.cos(a) * 7, y + Math.sin(a) * 4], [-3 + Math.cos(a + .2) * 13, y + Math.sin(a + .2) * 7]], 'rgba(240,250,255,.85)', .8); } }
        if (o.body === 'sideL' || o.body === 'sideR') { const s = o.body === 'sideL' ? -1 : 1; pg(q, [[s * (w / 2 - .5), hh * .26], [s * (w / 2 - 6), hh * .34], [s * (w / 2 - 3.6), hh * .42], [s * (w / 2 - 7.4), hh * .52], [s * (w / 2 - .5), hh * .64]], '#23222c'); ln(q, [[s * (w / 2 - 9), hh * .3], [s * (w / 2 - 10), hh * .42], [s * (w / 2 - 11), hh * .5], [s * (w / 2 - 8), hh * .6]], 'rgba(255,255,255,.6)', 1.2); }
      }
      if (CF.snow && k !== 'plow' && k !== 'hero') { const a = w * .25, y0 = hh * (k === 'truck' || k === 'big' ? .62 : .5), b = hh * .1; q.beginPath(); q.moveTo(-a, y0); q.bezierCurveTo(-a, y0 - b * 1.3, a * .2, y0 - b * .8, a * .5, y0 - b); q.bezierCurveTo(a * 1.3, y0 - b, a * 1.1, y0 + b * .7, a * .4, y0 + b * .8); q.bezierCurveTo(-a * .2, y0 + b * 1.5, -a, y0 + b, -a, y0); q.fillStyle = lg(q, -a, y0 - b, a, y0 + b, ['#ffffff', '#d5e2f0']); q.fill(); q.strokeStyle = 'rgba(80,104,140,.45)'; q.lineWidth = 1; q.stroke(); }
      if (TINT && k !== 'hero') { q.globalCompositeOperation = 'source-atop'; q.fillStyle = TINT; q.fillRect(-w, -20, w * 2, hh + 60); }
    }); return S1; };
    const HEROS = {}, bakeHero = b => HEROS[b] || (HEROS[b] = carSpr(44, 72, 'hero', '#f2f6fb', b === 'ok' ? {} : { body: b })); bakeHero('ok');

    /* ---------- 길 위의 물건 15종(가로 = 부딪히는 폭, 아래 = 부딪히는 아래쪽) ---------- */
    const cone = (q, x, y, s) => { const H1 = s ? 27 : 20, b = s ? 11 : 8.6; el(q, x + 5, y - 1, b, 3.4, 'rgba(6,6,16,.4)'); rr(q, x - b, y - 6, b * 2, 6, 2, '#33303c', INK, 1.2); pg(q, [[x - b * .62, y - 5], [x - 1.8, y - H1], [x + 1.8, y - H1], [x + b * .62, y - 5]], lg(q, x - b * .6, 0, x + b * .6, 0, ['#c9470f', '#ff9a52', '#f26a24', '#b03a0c']), INK, 1.3); for (const [u0, u1] of [[.28, .46], [.62, .76]]) { const W0 = v => b * .62 * (1 - v) + 1.8 * v; pg(q, [[x - W0(u0), y - 5 - (H1 - 5) * u0], [x + W0(u0), y - 5 - (H1 - 5) * u0], [x + W0(u1), y - 5 - (H1 - 5) * u1], [x - W0(u1), y - 5 - (H1 - 5) * u1]], lg(q, x - b, 0, x + b, 0, ['#c9ccd4', '#ffffff', '#c4c8d2'])); } };
    const hazard = (q, x, y, w, hh, c0, c1) => { q.save(); q.beginPath(); q.roundRect(x, y, w, hh, 2.5); q.fillStyle = c0; q.fill(); q.clip(); q.fillStyle = c1; for (let i = -hh; i < w; i += 16) { q.beginPath(); q.moveTo(x + i, y + hh); q.lineTo(x + i + 8, y + hh); q.lineTo(x + i + 8 + hh, y); q.lineTo(x + i + hh, y); q.fill(); } rc(q, x, y, w, 2, 'rgba(255,255,255,.4)'); q.restore(); rr(q, x, y, w, hh, 2.5, null, INK, 1.6); };
    const obsSpr = i => { const O = D.OBS[i], w = O.w * 2, hh = O.h * 2; if (O.id === 'stopped') return carSpr(w, hh, 'work', '#f0a02c'); return spr(w + 28, hh + 32, w / 2 + 12, 18, q => { const id = O.id;
      if (id === 'cone_s') cone(q, 0, hh - 1, 0); else if (id === 'cone_l') cone(q, 0, hh - 1, 1); else if (id === 'cones') { cone(q, -20, hh - 3, 0); cone(q, 20, hh - 3, 0); cone(q, 0, hh - 1, 1); }
      else if (id === 'barricade') { el(q, 3, hh - 1, w / 2, 4, 'rgba(6,6,16,.4)'); for (const s of [-1, 1]) { rc(q, s * (w / 2 - 9) - 2, 4, 4, hh - 4, '#3b3946'); rr(q, s * (w / 2 - 9) - 6, hh - 5, 12, 4, 1.5, '#23222c'); } hazard(q, -w / 2, 3, w, 11, '#ffd042', '#23202a'); for (const s of [-1, 1]) { el(q, s * (w / 2 - 9), -1, 4.6, 4.6, rg(q, s * (w / 2 - 9) - 1, -2, 0, 5, ['#fff3c0', '#ffb52e', '#d06a10']), INK, 1.2); } }
      else if (id === 'sign') { el(q, 3, hh - 1, w / 2, 4, 'rgba(6,6,16,.4)'); for (const s of [-1, 1]) rc(q, s * 15 - 2, 18, 4, hh - 18, '#3b3946'); rr(q, -w / 2, -4, w, 26, 3, lg(q, 0, -4, 0, 22, ['#ffc24a', '#ee8f1c']), INK, 1.8); rr(q, -w / 2 + 3, -1, w - 6, 20, 2, null, 'rgba(60,26,4,.5)', 1); tx(q, '공사 중', 0, 9.6, 12, '#2a1c10', 'center', 900); }
      else if (id === 'broken') { pg(q, [[-w / 2, 12], [-w * .3, 5], [-w * .08, 9], [w * .14, 3], [w * .36, 8], [w / 2, 16], [w * .42, 28], [w * .2, hh - 3], [-w * .08, hh - 7], [-w * .32, hh - 2], [-w / 2 + 2, 28]], '#8d8794', INK, 1.4); pg(q, [[-w / 2 + 6, 14], [-w * .28, 9], [-w * .06, 13], [w * .16, 8], [w * .33, 12], [w / 2 - 6, 18], [w * .36, 27], [w * .17, hh - 8], [-w * .08, hh - 12], [-w * .3, hh - 7], [-w / 2 + 7, 27]], lg(q, 0, 6, 0, hh, ['#0c0b12', '#2f2a35'])); for (const [x, y, r] of [[-16, 22, 6], [2, 18, 5], [15, 25, 6.4], [-4, 29, 4.4]]) { pg(q, [[x - r, y + r * .4], [x - r * .3, y - r * .7], [x + r, y - r * .2], [x + r * .5, y + r * .7]], '#6f6976', 'rgba(8,8,14,.8)', 1); } ln(q, [[-w / 2 + 2, 11], [-w * .3, 4.4], [-w * .08, 8.2], [w * .14, 2.4], [w * .36, 7]], 'rgba(255,255,255,.55)', 1.3); }
      else if (id === 'pothole') { el(q, 0, hh / 2, w / 2, hh / 2 - 1, '#8d8794', INK, 1.2); el(q, 0, hh / 2 + .6, w / 2 - 4, hh / 2 - 4, lg(q, 0, 3, 0, hh - 3, ['#08070c', '#322d3a'])); ln(q, [[-w * .36, hh * .26], [-w * .1, hh * .12], [w * .2, hh * .12]], 'rgba(255,255,255,.5)', 1.2); }
      else if (id === 'puddle') { q.globalAlpha = .9; el(q, 0, hh / 2 + 2, w / 2, hh / 2 - 1, 'rgba(70,120,180,.5)'); el(q, -3, hh / 2 + 1, w / 2 - 7, hh / 2 - 5, lg(q, 0, 4, 0, hh, ['rgba(190,226,255,.7)', 'rgba(80,130,200,.35)'])); ln(q, [[-16, 9], [-2, 8]], 'rgba(255,255,255,.8)', 1.6); ln(q, [[4, 18], [16, 17]], 'rgba(255,255,255,.55)', 1.4); }
      else if (id === 'parcel') { rr(q, -w / 2 + 5, 6, w, hh - 4, 3, 'rgba(6,6,16,.36)'); rr(q, -w / 2, 0, w, hh, 2.5, lg(q, 0, 0, 0, hh, ['#e8bd80', '#c08a4a']), INK, 1.6); rc(q, -w / 2 + 1, 7, w - 2, 1.4, 'rgba(70,36,10,.4)'); rc(q, -3.4, 1, 6.8, hh - 2, 'rgba(255,240,196,.85)'); rr(q, -w / 2 + 3, 12, 8, 6, 1, '#fff', 'rgba(20,18,26,.5)', .8); }
      else if (id === 'crate') { rr(q, -w / 2 + 5, 6, w, hh - 2, 3, 'rgba(6,6,16,.36)'); rr(q, -w / 2, 0, w, hh, 2, '#9c6a36', INK, 1.8); for (let i = 0; i < 4; i++) rr(q, -w / 2 + 3, 3 + i * 6.8, w - 6, 5.6, 1, lg(q, 0, 3 + i * 6.8, 0, 9 + i * 6.8, ['#dda766', '#b07a40'])); pg(q, [[-w / 2 + 3, 3], [-w / 2 + 8, 3], [w / 2 - 3, hh - 3], [w / 2 - 8, hh - 3]], '#c08a4c', 'rgba(50,26,8,.7)', 1); for (const [a, b] of [[-1, 4], [1, 4], [-1, hh - 5], [1, hh - 5]]) el(q, a * (w / 2 - 4), b, 1.1, 1.1, '#3a2410'); }
      else if (id === 'tire') { el(q, 4, hh / 2 + 5, w / 2, hh / 2 - 1, 'rgba(6,6,16,.36)'); el(q, 0, hh / 2, w / 2, hh / 2, '#24222c', INK, 1.4); q.setLineDash([3, 2.4]); el(q, 0, hh / 2, w / 2 - 2, hh / 2 - 2, null, '#595664', 2.6); q.setLineDash([]); el(q, 0, hh / 2, w / 2 - 6.4, hh / 2 - 6.4, '#4e4a5a', '#101018', 1.4); el(q, 0, hh / 2, 4.6, 4.6, '#17161e'); ln(q, [[-8, 5], [-2, 2.6], [4, 3]], 'rgba(255,255,255,.4)', 1.5); if (DK > .4) el(q, 0, hh / 2, w / 2 - .8, hh / 2 - .8, null, 'rgba(206,212,230,.6)', 1.2); }
      else if (id === 'junk') { el(q, 3, hh - 1, w / 2, 4, 'rgba(6,6,16,.4)'); for (const a of [-1, 0, 1]) { ln(q, [[0, 22], [a * 13, hh - 3]], '#6d6f7c', 3); el(q, a * 13, hh - 2.4, 2.6, 2.6, '#17161e'); } rc(q, -2, 18, 4, 7, '#6d6f7c'); rr(q, -12, 11, 24, 10, 4, lg(q, 0, 11, 0, 21, ['#5b8ae0', '#2d4e9a']), INK, 1.5); rr(q, -10, -6, 20, 16, 5, lg(q, 0, -6, 0, 10, ['#6c9cf0', '#33579f']), INK, 1.5); rr(q, -6.4, -3, 5, 9, 2.4, 'rgba(255,255,255,.28)'); for (const s of [-1, 1]) rr(q, s * 13.4 - 2, 8, 4, 8, 2, '#23222c'); }
      else if (id === 'equip') { rr(q, -w / 2 + 5, 10, w, hh - 8, 4, 'rgba(6,6,16,.36)'); rr(q, -w / 2, 6, w, hh - 9, 4, lg(q, 0, 6, 0, hh, ['#ffc24a', '#d17d16']), INK, 1.8); rr(q, -w / 2 + 6, 12, w - 12, 13, 2, '#23222c'); for (let i = 0; i < 6; i++) rc(q, -w / 2 + 9 + i * 5.4, 14, 2, 9, '#6a6678'); for (const s of [-1, 1]) el(q, s * 14, hh - 4, 5, 5, '#17161e', '#5a5666', 1.6); el(q, 0, 3, 5, 5, rg(q, -1, 2, 0, 6, ['#fff3c0', '#ffb52e', '#d06a10']), INK, 1.3); hazard(q, -w / 2 + 6, 28, w - 12, 5, '#ffd042', '#23202a'); }
      else if (id === 'snowpile') { el(q, 4, hh - 4, w / 2, 7, 'rgba(20,40,80,.3)'); q.beginPath(); q.moveTo(-w / 2, hh - 3); q.quadraticCurveTo(-w / 2, 14, -w * .3, 12); q.quadraticCurveTo(-w * .2, -2, 0, 0); q.quadraticCurveTo(w * .2, -4, w * .27, 9); q.quadraticCurveTo(w / 2, 10, w / 2, hh - 3); q.closePath(); q.fillStyle = lg(q, 0, 0, 0, hh, ['#ffffff', '#dfeaf6', '#93a9c6']); q.fill(); q.strokeStyle = '#5a6f8e'; q.lineWidth = 1.7; q.stroke(); for (const [x, y, r] of [[-14, 18, 8], [6, 14, 9], [18, 21, 6]]) { q.beginPath(); q.arc(x, y, r, 3.5, 5.6); q.strokeStyle = 'rgba(120,146,184,.6)'; q.lineWidth = 1.4; q.stroke(); } }
      if (NT && id !== 'puddle') { q.globalCompositeOperation = 'source-atop'; rc(q, -60, -30, 140, 120, 'rgba(10,14,48,.16)'); }
    }); };
    const VS = {}, OS = {}; for (const i of new Set(OBJ.map(o => o.v != null ? 'v' + o.v : 'o' + o.o))) { const n = +i.slice(1); if (i[0] === 'v') { const V = D.VEH[n]; VS[n] = carSpr(V.w * 2, V.h * 2, V.k, V.c); } else OS[n] = obsSpr(n); }
T9.push(performance.now());    /* ---------- 길가 소품(바닥 가운데 기준). L = 빛 자리(더하기 합성으로 따로 그림) ---------- */
    const LIT = DK > .1 || MAP.id === 'I', WARM = ['#fff0b8', '#ffc768'], srand = D.rng(977 + mi * 131);
    const winR = (q, x, y, w, hh, on) => { rr(q, x, y, w, hh, 1.5, on ? lg(q, 0, y, 0, y + hh, WARM) : lg(q, 0, y, 0, y + hh, NT ? ['#34406a', '#1b2240'] : ['#a9cbe6', '#5d7fa6']), 'rgba(20,18,30,.75)', 1.1); rc(q, x + w / 2 - .5, y + 1, 1, hh - 2, 'rgba(20,18,30,.45)'); if (!on) pg(q, [[x + 1.5, y + hh - 2], [x + w * .5, y + 1.5], [x + w * .72, y + 1.5], [x + w * .25, y + hh - 2]], 'rgba(255,255,255,.18)'); };
    const bld = o => { const w = o.w, hh = o.h, rf = o.rf, L = [], EM = []; const s = spr(w + 40, hh + 24, w / 2 + 12, hh + 8, q => { const x0 = -w / 2, y0 = -hh;
        pg(q, [[x0 + w, y0 + 14], [x0 + w + 16, y0 + 26], [x0 + w + 16, 8], [x0 + 12, 8], [x0 + 12, 0], [x0 + w, 0]], 'rgba(6,6,20,.34)');
        rr(q, x0, y0, w, rf + 4, 4, o.roof, INK, 2); rr(q, x0 + 4, y0 + 4, w - 8, rf - 5, 2, lg(q, x0, y0, x0 + w, y0 + rf, [sh(o.roof, 1.22), sh(o.roof, .96), sh(o.roof, .74)]), 'rgba(10,8,18,.35)', 1);
        if (CF.snow) { rr(q, x0 + 3, y0 + 2, w - 6, rf - 4, 6, lg(q, 0, y0, 0, y0 + rf, ['#ffffff', '#cfdcec'])); }
        /* 지붕 위: 실외기 · 물탱크 · 환기구 */ if (rf > 22) { for (let i = 0; i < (o.ac || 2); i++) { const X = x0 + 11 + i * 22, Y = y0 + 9; rr(q, X + 2, Y + 3, 16, 12, 2, 'rgba(6,6,16,.35)'); rr(q, X, Y, 16, 12, 2, lg(q, 0, Y, 0, Y + 12, ['#eef1f5', '#a7aeba']), INK, 1.2); el(q, X + 6, Y + 6, 4, 4, '#4a5160'); el(q, X + 6, Y + 6, 1.3, 1.3, '#c7ced8'); } if (o.tank) { el(q, x0 + w - 18, y0 + rf * .55, 10, 10, 'rgba(6,6,16,.35)'); el(q, x0 + w - 20, y0 + rf * .5, 10, 10, rg(q, x0 + w - 23, y0 + rf * .42, 1, 11, ['#c4e0f6', '#5f8fbe']), INK, 1.4); } }
        const yw = y0 + rf; rr(q, x0, yw, w, hh - rf, [0, 0, 3, 3], lg(q, x0, 0, x0 + w, 0, [sh(o.wall, 1.12), o.wall, sh(o.wall, .74)]), INK, 2); rc(q, x0 + 1.5, yw + 1, w - 3, 4, 'rgba(10,8,18,.28)');
        const gy = o.sign ? -46 : -20; let k = 0; for (let y = yw + 8; y < gy - 11; y += 17) for (let x = x0 + 8; x < x0 + w - 13; x += 17) { const on = LIT && (o.lit == null ? .55 : o.lit) > srand(); winR(q, x, y, 11, 11, on); if (on && NT) EM.push(p => winR(p, x, y, 11, 11, 1)); if (on && NT && k++ % 3 === 0) L.push({ x: x + 5, y: y + 5, r: 15, c: 'gold', a: .34 }); }
        if (o.sign) { const [t, bg, fg] = o.sign, SG = p => { rr(p, x0 + 5, gy + 1, w - 10, 17, 3, lg(p, 0, gy, 0, gy + 18, [sh(bg, 1.25), bg, sh(bg, .8)]), INK, 1.6); tx(p, t, 0, gy + 10, t.length > 4 ? 12 : 13, fg || '#fff', 'center', 900); }, WD = p => { rr(p, x0 + 7, -17, w - 32, 13, 1.5, LIT ? lg(p, 0, -17, 0, -4, WARM) : lg(p, 0, -17, 0, -4, ['#bfe0f4', '#6a94b8']), INK, 1.3); if (o.goods) o.goods(p, x0 + 7, -17, w - 32); }; SG(q); if (NT) EM.push(SG, WD);
          const ax = x0 + 3, aw = w - 6, n = Math.round(aw / 9), u = aw / n; for (let i = 0; i < n; i++) { q.beginPath(); q.moveTo(ax + i * u, gy + 19); q.lineTo(ax + (i + 1) * u, gy + 19); q.lineTo(ax + (i + 1) * u, gy + 25); q.arc(ax + (i + .5) * u, gy + 25, u / 2, 0, Math.PI); q.closePath(); q.fillStyle = i % 2 ? '#fff8ec' : o.awn || bg; q.fill(); } rc(q, ax, gy + 19, aw, 1.6, 'rgba(10,8,18,.35)');
          WD(q); rr(q, x0 + w - 21, -19, 13, 19, 1.5, '#5a3a2a', INK, 1.3); rr(q, x0 + w - 18.6, -16.6, 8.2, 8, 1, LIT ? '#ffd98a' : '#9cc4e0'); if (LIT) L.push({ x: -8, y: -8, r: 46, c: 'gold', a: .44 }); if (NT) L.push({ x: 0, y: gy + 9, r: 40, c: o.neon || 'white', a: .3 }); }
        else { rr(q, -9, -19, 18, 19, 1.5, '#453a40', INK, 1.4); rr(q, -6.4, -16, 12.8, 13, 1, LIT ? lg(q, 0, -16, 0, -3, WARM) : '#8fb4d0'); if (LIT) L.push({ x: 0, y: -8, r: 24, c: 'gold', a: .4 }); }
        if (o.top) o.top(q, x0, y0, w, rf); if (o.neonTop) { const [t, col, nc] = o.neonTop, NG = p => { rr(p, x0 + 6, y0 + rf + 7, w - 12, 22, 4, '#1c1430', nc, 2); tx(p, t, 0, y0 + rf + 18.6, 13, col, 'center', 900); }; NG(q); if (NT) EM.push(NG); L.push({ x: 0, y: y0 + rf + 18, r: 52, c: o.neon || 'pink', a: .5, k: 'neon' }); }
        if (CF.snow) for (let x = x0 + 4; x < x0 + w - 8; x += 13) { rc(q, x, yw - 2, 9, 5 + (x * 7 & 3), '#f6faff'); }
      }); return { s, L, w: w + 8, h: hh, em: EM.length ? spr(w + 4, hh + 4, w / 2 + 2, hh + 2, q => EM.forEach(f => f(q))) : null }; };
    /* 박공지붕 집: 기와 줄 · 굴뚝 · 창 불빛 · 현관 */
    const house = o => { const w = 108, hh = 104, L = [], hw = [], s = spr(w + 40, hh + 28, w / 2 + 14, hh + 12, q => { pg(q, [[w / 2 - 4, -64], [w / 2 + 14, -50], [w / 2 + 14, 8], [-w / 2 + 14, 8], [-w / 2 + 14, 0], [w / 2 - 4, 0]], 'rgba(6,6,20,.34)');
        rr(q, -w / 2 + 6, -50, w - 12, 50, [0, 0, 3, 3], lg(q, -w / 2, 0, w / 2, 0, [sh(o.wall, 1.1), o.wall, sh(o.wall, .78)]), INK, 2); rr(q, 26, -hh - 2, 12, 24, 1.5, '#9a5b4a', INK, 1.5); rc(q, 24.6, -hh - 4, 15, 4, CF.snow ? '#fff' : '#6f3d32');
        const R0 = CF.snow ? '#e9f1fa' : o.roof; pg(q, [[-w / 2 + 12, -hh + 4], [w / 2 - 12, -hh + 4], [w / 2, -48], [-w / 2, -48]], lg(q, 0, -hh, 0, -48, [sh(R0, 1.25), R0, sh(R0, .72)]), INK, 2.2); for (let i = 1; i < 6; i++) { const u = i / 6, y = -hh + 4 + (hh - 52) * u, a = w / 2 - 12 + 12 * u; ln(q, [[-a, y], [a, y]], 'rgba(20,10,20,.22)', 1.4); for (let x = -a + (i % 2 ? 4 : 9); x < a - 3; x += 11) ln(q, [[x, y], [x, y + 7]], 'rgba(20,10,20,.16)', 1.1); } ln(q, [[-w / 2 + 13, -hh + 5], [w / 2 - 13, -hh + 5]], 'rgba(255,255,255,.6)', 2);
        for (const x of [-42, 20]) { const on = LIT; if (NT) hw.push(x); rr(q, x, -38, 22, 19, 2, on ? lg(q, 0, -38, 0, -19, WARM) : lg(q, 0, -38, 0, -19, ['#bfe0f4', '#6a94b8']), INK, 1.5); rc(q, x + 10, -38, 2, 19, '#fff6e4'); rc(q, x, -30, 22, 1.6, '#fff6e4'); rr(q, x - 2, -19, 26, 3.4, 1, '#fff3dc', INK, .9); el(q, x + 6, -21, 4, 3, '#58a04a'); el(q, x + 15, -21, 4, 3, '#e86a8a'); if (on) L.push({ x: x + 11, y: -28, r: 34, c: 'gold', a: .5 }); }
        rr(q, -11, -33, 20, 33, 2, o.door || '#a8503a', INK, 1.6); rr(q, -7, -29, 12, 9, 1.5, LIT ? '#ffdf94' : '#a9d0e8', 'rgba(20,18,30,.6)', 1); el(q, 5, -14, 1.6, 1.6, '#ffd36b'); rr(q, -15, -4, 28, 5, 1, '#d5c5b0', INK, 1.1);
        for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const X = s * (24 + i * 12); el(q, X, -3, 8, 7, CF.snow ? '#dfe9f4' : '#3f7a38', INK, 1.2); el(q, X - 2, -5, 5, 3.6, CF.snow ? '#ffffff' : '#69ab4c'); } }); return { s, L, w: w + 6, h: hh, em: hw.length ? spr(w, 44, w / 2, 42, q => { for (const x of hw) { rr(q, x, -38, 22, 19, 2, lg(q, 0, -38, 0, -19, WARM), INK, 1.5); rc(q, x + 10, -38, 2, 19, '#fff6e4'); rc(q, x, -30, 22, 1.6, '#fff6e4'); } rr(q, -7, -29, 12, 9, 1.5, '#ffdf94', 'rgba(20,18,30,.6)', 1); }) : null }; };
    const TC = { green: ['#23512c', '#3f8238', '#6cb14a', '#a9d968'], maple: ['#7a241c', '#bf4426', '#ec7c33', '#ffc25a'], ginkgo: ['#8a5a10', '#cf9318', '#f6c23a', '#ffeb8e'], snow: ['#2d5a52', '#8fb0b8', '#dce9f4', '#ffffff'] };
    const tree = (r, col, seed) => ({ w: r * 2, h: r * 2 + 14, L: [], s: spr(r * 2 + 30, r * 2 + 34, r + 10, r * 2 + 16, q => { const rr0 = D.rng(seed * 71 + 5), cy = -r - 8; el(q, 8, -1, r * .9, r * .36, 'rgba(6,6,20,.34)'); pg(q, [[-4, 0], [-3, -16], [3, -16], [4.6, 0]], '#6a4428', INK, 1.4); const B = []; for (let i = 0; i < 9; i++) { const a = i / 9 * TAU; B.push([Math.cos(a) * r * .58, cy + Math.sin(a) * r * .5, r * (.4 + rr0() * .1)]); } for (const b of B) el(q, b[0], b[1], b[2] + 1.6, b[2] + 1.6, INK); el(q, 0, cy, r * .72, r * .66, INK); for (const b of B) el(q, b[0], b[1], b[2], b[2], col[0]); el(q, 0, cy, r * .7, r * .62, col[0]);
      for (const b of B) el(q, b[0] - 2, b[1] - 3, b[2] * .82, b[2] * .76, col[1]); for (let i = 0; i < 9; i++) { const a = rr0() * TAU, d = rr0() * r * .55; el(q, Math.cos(a) * d - 3, cy - 4 + Math.sin(a) * d * .8, r * .2, r * .16, col[2]); } for (let i = 0; i < 7; i++) el(q, -r * .32 + (rr0() - .5) * r * .7, cy - r * .3 + (rr0() - .5) * r * .5, r * .1, r * .08, col[3]); }) });
    const pine = seed => ({ w: 46, h: 78, L: [], s: spr(80, 96, 32, 84, q => { el(q, 8, -1, 22, 8, 'rgba(20,40,80,.28)'); rc(q, -4, -12, 8, 12, '#5d4030'); for (let i = 0; i < 4; i++) { const y = -8 - i * 16, w = 25 - i * 5; pg(q, [[-w, y], [-w * .4, y - 12], [0, y - 27], [w * .4, y - 12], [w, y], [w * .4, y + 4], [-w * .4, y + 4]], lg(q, -w, 0, w, 0, ['#4f8a78', '#2c5c54', '#1d433f']), INK, 1.4); pg(q, [[-w * .82, y - 3], [-w * .34, y - 13], [0, y - 25], [w * .34, y - 13], [w * .5, y - 6], [w * .1, y - 8], [-w * .2, y - 3], [-w * .5, y - 5]], '#f7fbff'); } }) });
    const mkP = (w, hh, fn, L) => ({ w, h: hh, L: L || [], s: spr(w + 34, hh + 22, w / 2 + 12, hh + 12, fn) }), sd = (q, x, w) => el(q, x || 4, 0, w || 9, 3.2, 'rgba(6,6,20,.36)');
    const goods = cols => (q, x, y, w) => { for (let i = 0; i < Math.floor(w / 7); i++) rr(q, x + 3 + i * 7, y + 5 + (i % 3), 5, 8 - (i % 3), 1, cols[i % cols.length]); };
    const PM = {
      tree: s => tree(26, TC[CF.tree === 'maple' ? 'green' : CF.tree], s), maple: s => tree(27, TC.maple, s), ginkgo: s => tree(26, TC.ginkgo, s), pine,
      willow: s => ({ w: 60, h: 74, L: [], s: spr(96, 92, 42, 80, q => { sd(q, 6, 26); pg(q, [[-4, 0], [-3, -40], [3, -40], [5, 0]], '#6a4428', INK, 1.4); el(q, 0, -50, 28, 20, INK); el(q, 0, -50, 26.4, 18.4, '#3f7436'); for (let i = 0; i < 17; i++) { const x = -26 + i * 3.3, l = 26 + (i * 13 % 14); ln(q, [[x, -50], [x * 1.12, -50 + l]], INK, 4.4); ln(q, [[x, -50], [x * 1.12, -50 + l - 1]], i % 2 ? '#86b84a' : '#5d9a40', 2.8); } el(q, -6, -56, 15, 8, '#a5d060'); }) }),
      lamp: () => mkP(20, 84, q => { sd(q, 5, 8); rr(q, -5, -5, 10, 5, 1.5, '#23222c'); rr(q, -2, -74, 4, 72, 1.5, lg(q, -2, 0, 2, 0, ['#8b8fa0', '#3a3c4a']), INK, 1); rr(q, -8, -80, 16, 10, 4, '#2c2e3a', INK, 1.4); rr(q, -5.4, -72.4, 10.8, 5, 2.4, LIT ? '#fff4c6' : '#e8eaf0', INK, .8); if (CF.snow) rr(q, -8, -83, 16, 5, 2.5, '#fff'); }, LIT ? [{ x: 0, y: -69, r: 30, c: 'gold', a: .75 }, { x: 0, y: -4, r: 62, c: 'gold', a: .42, k: 'pool' }] : []),
      bench: () => mkP(40, 22, q => { sd(q, 3, 20); for (const s of [-1, 1]) rc(q, s * 15 - 1.5, -9, 3, 9, '#33313d'); rr(q, -20, -20, 40, 6, 2, lg(q, 0, -20, 0, -14, ['#d69a5c', '#9a6636']), INK, 1.3); rr(q, -20, -11, 40, 6, 2, lg(q, 0, -11, 0, -5, ['#c98c50', '#8c5a2e']), INK, 1.3); if (CF.snow) rr(q, -20, -23, 40, 5, 2.4, '#fff'); }),
      signal: () => mkP(18, 84, q => { sd(q); rr(q, -2, -54, 4, 54, 1, '#3a3c4a', INK, 1); rr(q, -8, -84, 16, 36, 4, '#22242e', INK, 1.6); for (const [y, col] of [[-77, '#5c2424'], [-66, '#5c4a20'], [-55, '#38e08a']]) el(q, 0, y, 4.4, 4.4, col, '#0c0c12', 1); }, [{ x: 0, y: -55, r: 20, c: 'green', a: .7 }]),
      hydrant: () => mkP(14, 20, q => { sd(q); rr(q, -5, -15, 10, 15, 2, lg(q, -5, 0, 5, 0, ['#ff8a72', '#d6322a', '#96201e']), INK, 1.4); rr(q, -6.5, -19, 13, 5, 2.4, '#e84a3a', INK, 1.2); rr(q, -8, -10, 16, 4, 1.6, '#b82a24', INK, 1); }),
      bin: () => mkP(16, 24, q => { sd(q); rr(q, -7, -20, 14, 20, 2, lg(q, -7, 0, 7, 0, ['#6fc48a', '#35784e']), INK, 1.4); rr(q, -8.4, -23, 16.8, 5, 2, '#2c5f40', INK, 1.2); rc(q, -4, -13, 8, 2, 'rgba(255,255,255,.6)'); }),
      mailbox: () => mkP(18, 32, q => { sd(q); rc(q, -1.6, -13, 3.2, 13, '#3a3c4a'); rr(q, -8, -31, 16, 19, [7, 7, 2, 2], lg(q, -8, 0, 8, 0, ['#ff7a62', '#d8322c', '#8f1f1e']), INK, 1.5); rr(q, -5, -24, 10, 2.6, 1, '#2a0c0e'); rr(q, -3.4, -19, 6.8, 4, 1, '#fff4dc'); if (CF.snow) rr(q, -8, -34, 16, 5, 2.5, '#fff'); }),
      planter: () => mkP(34, 30, q => { sd(q, 3, 17); for (const [x, y, r] of [[-9, -17, 8], [0, -21, 9], [9, -17, 8]]) { el(q, x, y, r + 1.2, r + 1.2, INK); el(q, x, y, r, r, '#3f8238'); el(q, x - 2, y - 2, r * .55, r * .5, '#7cbf52'); } for (let i = 0; i < 7; i++) el(q, -12 + i * 4, -18 - (i * 5 % 9), 2.2, 2.2, ['#ff7aa8', '#ffd84f', '#ffffff'][i % 3], 'rgba(20,18,30,.4)', .6); rr(q, -16, -12, 32, 12, 2, lg(q, 0, -12, 0, 0, ['#d9a878', '#96663e']), INK, 1.5); }),
      bus: () => ({ w: 56, h: 70, L: NT || DK > .5 ? [{ x: 0, y: -36, r: 40, c: 'ice', a: .4 }] : [], s: spr(90, 92, 38, 80, q => { el(q, 5, 0, 28, 5, 'rgba(6,6,20,.36)'); rr(q, -25, -52, 50, 44, 2, 'rgba(178,214,240,.34)', 'rgba(230,244,255,.6)', 1.2); for (const s of [-1, 1]) rr(q, s * 25 - 2, -58, 4, 58, 1, '#4a4e60', INK, 1); rr(q, -30, -70, 60, 17, 4, lg(q, 0, -70, 0, -53, ['#5c9cf2', '#2a5cb8']), INK, 1.8); tx(q, '정류장', 0, -61, 12, '#fff', 'center', 900); rr(q, -20, -48, 15, 24, 1.5, lg(q, 0, -48, 0, -24, ['#fff2b8', '#ff9d6a']), INK, 1.2); el(q, -12.5, -38, 4, 4, '#e84a3a'); rr(q, -14, -14, 34, 5, 2, '#c48a52', INK, 1.3); rc(q, -11, -9, 3, 9, '#33313d'); rc(q, 14, -9, 3, 9, '#33313d'); }) }),
      bike: () => mkP(34, 24, q => { sd(q, 2, 16); for (const x of [-9, 9]) el(q, x, -7, 7, 7, null, '#23222c', 2); ln(q, [[-9, -7], [-3, -17], [7, -17], [9, -7]], '#e8483a', 2.6); ln(q, [[-3, -17], [1, -7], [7, -17]], '#e8483a', 2.2); rr(q, -7, -21, 8, 3, 1.5, '#23222c'); ln(q, [[7, -17], [8, -22], [12, -22]], '#5a5e70', 2); }),
      reeds: () => mkP(34, 34, q => { sd(q, 2, 14); for (let i = 0; i < 13; i++) { const x = -14 + i * 2.3, t = (i * 7 % 9) - 4; ln(q, [[x, 0], [x + t, -20 - i * 5 % 9]], i % 2 ? '#6f8a3a' : '#a7b858', 2); if (i % 3 === 0) el(q, x + t, -23 - i * 5 % 9, 2.4, 6, '#d9a45a', INK, .8); } }),
      stall: () => ({ w: 78, h: 64, em: NT ? spr(66, 40, 33, 40, q => { rr(q, -30, -40, 60, 16, 1, lg(q, 0, -40, 0, -24, WARM), INK, 1.2); for (let i = 0; i < 5; i++) { rc(q, -24 + i * 11, -30, 1.4, 8, '#8a5a30'); el(q, -23.4 + i * 11, -30, 3.6, 3.2, '#e8602e', INK, .8); } rr(q, -20, -20, 40, 15, 2, '#fff4dc', INK, 1.2); tx(q, '떡볶이', 0, -12, 12, '#c0301e', 'center', 900); }) : null, L: LIT ? [{ x: 0, y: -26, r: 48, c: 'orange', a: .55 }] : [], s: spr(110, 86, 48, 72, q => { el(q, 5, 0, 36, 6, 'rgba(6,6,20,.36)'); rr(q, -34, -26, 68, 26, 3, lg(q, 0, -26, 0, 0, ['#e8a45a', '#a8642e']), INK, 1.8); rr(q, -30, -40, 60, 16, 1, LIT ? lg(q, 0, -40, 0, -24, WARM) : '#6a4a3a', INK, 1.2); for (let i = 0; i < 5; i++) { rc(q, -24 + i * 11, -30, 1.4, 8, '#8a5a30'); el(q, -23.4 + i * 11, -30, 3.6, 3.2, '#e8602e', INK, .8); } for (const s of [-1, 1]) rc(q, s * 32 - 1.5, -50, 3, 26, '#4a4e60'); const n = 9; for (let i = 0; i < n; i++) pg(q, [[-32 + i * 64 / n, -64], [-32 + (i + 1) * 64 / n, -64], [-38 + (i + 1) * 76 / n, -46], [-38 + (i + .5) * 76 / n, -41], [-38 + i * 76 / n, -46]], i % 2 ? '#fff4e0' : '#e84a3a', 'rgba(20,18,30,.5)', 1); rr(q, -20, -20, 40, 15, 2, '#fff4dc', INK, 1.2); tx(q, '떡볶이', 0, -12, 12, '#c0301e', 'center', 900); }) }),
      cafe: () => bld({ w: 104, h: 104, rf: 34, wall: '#d9b48c', roof: '#7c5648', sign: ['커피', '#6a3f2c', '#ffe8b8'], awn: '#a8563a', ac: 2, neon: 'gold' }), book: () => bld({ w: 104, h: 100, rf: 32, wall: '#c9a27c', roof: '#4d5f86', sign: ['책방', '#2f5a9a', '#fff'], ac: 1, tank: 1, goods: goods(['#e84a3a', '#3f7ad0', '#58a04a', '#e8b030']), neon: 'blue' }),
      bakery: () => bld({ w: 104, h: 100, rf: 30, wall: '#f0d8b0', roof: '#a8604a', sign: ['빵집', '#d8792e', '#fff6dc'], awn: '#e8913e', ac: 2, neon: 'orange' }), flower: () => bld({ w: 102, h: 98, rf: 30, wall: '#e8cfd4', roof: '#6f8a5a', sign: ['꽃집', '#c84a7a', '#fff'], awn: '#e86a9a', ac: 1, goods: goods(['#ff7aa8', '#ffd84f', '#ffffff', '#b07aff']), neon: 'pink' }),
      drug: () => bld({ w: 104, h: 102, rf: 32, wall: '#d4ded8', roof: '#4a6a60', sign: ['약국', '#1f9a5a', '#fff'], awn: '#2fb06a', ac: 2, neon: 'green' }), conv: () => bld({ w: 106, h: 100, rf: 32, wall: '#e4e8f0', roof: '#3d4a78', sign: ['편의점', '#2a62c8', '#fff'], awn: '#3f8af0', ac: 2, goods: goods(['#ff8a4a', '#58b0f0', '#7ad06a', '#ffd84f']), neon: 'blue' }),
      chicken: () => bld({ w: 104, h: 104, rf: 32, wall: '#c88a5a', roof: '#6a3030', sign: ['치킨 · 호프', '#c8301e', '#ffe89a'], awn: '#e8602e', ac: 2, neon: 'red' }), neonbar: () => bld({ w: 106, h: 122, rf: 34, wall: '#4a3a6a', roof: '#2c2448', sign: ['노래방', '#7a2ab8', '#fff'], awn: '#c04ae8', neonTop: ['밤참 식당', '#ffe27a', '#ff6ab0'], neon: 'pink', lit: .7 }), karaoke: () => bld({ w: 104, h: 126, rf: 34, wall: '#3a4478', roof: '#232a54', sign: ['오락실', '#1a8ac8', '#fff'], awn: '#3ac0f0', neonTop: ['볼링 · 당구', '#8af0ff', '#4ab8ff'], neon: 'blue', lit: .7 }),
      office: () => bld({ w: 110, h: 134, rf: 38, wall: '#8f97b0', roof: '#5a6078', ac: 2, tank: 1, lit: .5 }), office2: () => bld({ w: 108, h: 150, rf: 36, wall: '#6a78a8', roof: '#3f4a74', ac: 3, lit: .62 }), office3: () => bld({ w: 108, h: 122, rf: 40, wall: '#b8a68c', roof: '#7a6a58', ac: 2, tank: 1, lit: .2 }), apart: () => bld({ w: 108, h: 146, rf: 30, wall: '#d6c0a4', roof: '#8a6a58', ac: 1, tank: 1, lit: .6 }), villa: () => bld({ w: 106, h: 112, rf: 32, wall: '#b86a4a', roof: '#6a4a44', ac: 1, tank: 1, lit: .8 }),
      house: () => house({ wall: '#f2e2c4', roof: '#c8523a' }), house2: () => house({ wall: '#dfe6ee', roof: '#3f6aa8', door: '#3a5a86' }), house3: () => house({ wall: '#f4d9b0', roof: '#4a8a5c', door: '#7a4a2c' }),
      barrier: () => mkP(46, 26, q => { sd(q, 3, 22); for (const s of [-1, 1]) rc(q, s * 17 - 1.5, -22, 3, 22, '#3a3c4a'); hazard(q, -23, -25, 46, 10, '#ffd042', '#23202a'); hazard(q, -23, -12, 46, 6, '#fff', '#e84a3a'); }), cones: () => mkP(40, 30, q => { cone(q, -12, -2, 0); cone(q, 12, -2, 0); cone(q, 0, 0, 1); }),
      warnlamp: () => mkP(18, 40, q => { sd(q); rr(q, -2, -28, 4, 28, 1, '#5a5e70', INK, 1); rr(q, -8, -3, 16, 4, 2, '#23222c'); el(q, 0, -32, 6.4, 6.4, rg(q, -2, -34, 0, 8, ['#fff3c0', '#ffb52e', '#c86210']), INK, 1.5); }, [{ x: 0, y: -32, r: 30, c: 'orange', a: .85, k: 'blink' }]),
      pipes: () => mkP(66, 34, q => { sd(q, 4, 32); for (const [x, y] of [[-22, -9], [0, -9], [22, -9], [-11, -25], [11, -25]]) { el(q, x, y, 11, 9.4, lg(q, 0, y - 9, 0, y + 9, ['#c8ced8', '#7c8494']), INK, 1.6); el(q, x, y, 6.4, 5.4, '#1c1b24', 'rgba(255,255,255,.3)', 1); } }), dirt: () => mkP(96, 48, q => { q.beginPath(); q.moveTo(-48, 0); q.quadraticCurveTo(-34, -24, -18, -30); q.quadraticCurveTo(-4, -52, 14, -38); q.quadraticCurveTo(34, -30, 48, 0); q.closePath(); q.fillStyle = lg(q, -30, -40, 30, 0, ['#d8a868', '#a8743e', '#74491f']); q.fill(); q.strokeStyle = INK; q.lineWidth = 1.8; q.stroke(); for (let i = 0; i < 16; i++) el(q, -36 + (i * 23.7) % 72, -4 - (i * 7.3) % 20, 2.4, 1.6, i % 2 ? 'rgba(90,54,20,.6)' : 'rgba(255,224,170,.6)'); }),
      digger: () => ({ w: 104, h: 84, L: [{ x: -14, y: -58, r: 22, c: 'orange', a: .8, k: 'blink' }], s: spr(140, 106, 66, 92, q => { el(q, 4, 0, 46, 7, 'rgba(6,6,20,.36)'); rr(q, -44, -18, 62, 18, 9, '#2c2b36', INK, 1.8); for (let i = 0; i < 5; i++) el(q, -36 + i * 11.4, -9, 4.6, 4.6, '#6a6878', INK, 1); rr(q, -40, -44, 52, 27, 4, lg(q, 0, -44, 0, -17, ['#ffcf4e', '#d88c18']), INK, 1.8); rr(q, -20, -58, 26, 30, 3, lg(q, 0, -58, 0, -28, ['#a8d4f0', '#4a7aa8']), INK, 1.8); rr(q, -18, -63, 9, 5, 1.5, '#ffb52e', INK, 1); ln(q, [[8, -34], [34, -72], [50, -40]], INK, 11); ln(q, [[8, -34], [34, -72], [50, -40]], '#f2ae2a', 7.6); pg(q, [[42, -42], [56, -40], [56, -20], [44, -24], [38, -32]], '#5a5e70', INK, 1.6); }) }),
      crane: () => ({ w: 90, h: 150, L: [{ x: -20, y: -150, r: 16, c: 'red', a: .9, k: 'blink' }], s: spr(128, 176, 62, 162, q => { el(q, 0, 0, 34, 7, 'rgba(6,6,20,.36)'); rr(q, -34, -12, 28, 12, 2, '#8a8f9e', INK, 1.6); const Z = (x0, y0, x1, y1, w, n) => { const a = Math.atan2(y1 - y0, x1 - x0), nx = -Math.sin(a) * w, ny = Math.cos(a) * w; for (const s of [-1, 1]) ln(q, [[x0 + nx * s, y0 + ny * s], [x1 + nx * s, y1 + ny * s]], INK, 4); for (const s of [-1, 1]) ln(q, [[x0 + nx * s, y0 + ny * s], [x1 + nx * s, y1 + ny * s]], '#f2ae2a', 2.4); const P = []; for (let i = 0; i <= n; i++) { const u = i / n, s = i % 2 ? 1 : -1; P.push([x0 + (x1 - x0) * u + nx * s, y0 + (y1 - y0) * u + ny * s]); } ln(q, P, '#f2ae2a', 1.8); }; Z(-20, -10, -20, -146, 6, 13); Z(-46, -132, 48, -132, 5, 11); ln(q, [[36, -128], [36, -76]], '#23222c', 1.4); rr(q, 26, -76, 20, 12, 2, '#c8ced8', INK, 1.5); rr(q, -30, -142, 20, 14, 2, '#5a9ad0', INK, 1.5); }) }),
      dump: () => ({ w: 92, h: 66, L: [], s: spr(124, 84, 56, 72, q => { el(q, 4, 0, 42, 7, 'rgba(6,6,20,.36)'); rr(q, -42, -52, 54, 38, 3, lg(q, 0, -52, 0, -14, ['#7ab0e8', '#2f62a8']), INK, 1.8); for (let i = 0; i < 4; i++) rc(q, -36 + i * 13, -46, 3, 28, 'rgba(10,20,50,.28)'); el(q, -15, -52, 24, 7, '#b8824a', INK, 1.4); rr(q, 13, -44, 26, 32, 4, lg(q, 0, -44, 0, -12, ['#ffcf4e', '#d88c18']), INK, 1.8); rr(q, 20, -39, 16, 12, 2, '#5a86b0', INK, 1.2); for (const x of [-28, -8, 26]) { el(q, x, -7, 8, 8, '#1c1b24', INK, 1.4); el(q, x, -7, 3.4, 3.4, '#a8aebc'); } }) }),
      delin: () => mkP(10, 30, q => { sd(q); rr(q, -3, -28, 6, 28, 2, lg(q, -3, 0, 3, 0, ['#fff', '#c4c8d2']), INK, 1.2); rr(q, -3, -25, 6, 6, 1, '#ff8a2e'); }, []), kmsign: () => mkP(26, 40, q => { sd(q); rc(q, -1.5, -18, 3, 18, '#7a7f8e'); rr(q, -12, -40, 24, 22, 4, '#2a62c8', INK, 1.5); pg(q, [[0, -36], [7, -28], [3, -28], [3, -22], [-3, -22], [-3, -28], [-7, -28]], '#fff'); }),
      turbine: () => ({ w: 70, h: 130, L: [], spin: 1, s: spr(90, 146, 40, 134, q => { el(q, 6, 0, 14, 4, 'rgba(6,6,20,.28)'); pg(q, [[-5, 0], [-2.4, -104], [2.4, -104], [5, 0]], lg(q, -5, 0, 5, 0, ['#ffffff', '#c0cad6']), INK, 1.5); rr(q, -5, -110, 10, 9, 3, '#eef2f7', INK, 1.4); }) }), hay: () => mkP(70, 34, q => { sd(q, 4, 32); for (const x of [-18, 16]) { el(q, x, -14, 16, 14, lg(q, 0, -28, 0, 0, ['#f6d27a', '#c08a30']), INK, 1.7); for (const r of [11, 7, 3.4]) el(q, x, -14, r, r * .88, null, 'rgba(120,76,16,.5)', 1.3); } }), solar: () => mkP(96, 62, q => { for (let j = 0; j < 2; j++) { const y = -34 + j * 30; el(q, 4, y + 2, 44, 4, 'rgba(6,6,20,.3)'); pg(q, [[-42, y - 22], [48, y - 22], [42, y], [-48, y]], lg(q, 0, y - 22, 0, y, ['#4a86d8', '#1c3c80']), '#e6ecf4', 2); for (let i = 1; i < 6; i++) ln(q, [[-42 + i * 15, y - 22], [-48 + i * 15, y]], 'rgba(220,236,255,.6)', 1); ln(q, [[-45, y - 11], [45, y - 11]], 'rgba(220,236,255,.6)', 1); } }),
      bigsign: () => mkP(104, 78, q => { sd(q, 4, 40); for (const s of [-1, 1]) rr(q, s * 36 - 2.5, -40, 5, 40, 1, '#7a7f8e', INK, 1.2); rr(q, -52, -78, 104, 44, 5, lg(q, 0, -78, 0, -34, ['#2fa868', '#17774a']), INK, 1.8); rr(q, -48.5, -74.5, 97, 37, 3, null, '#fff', 1.5); tx(q, '퇴근 전용', 0, -63, 13, '#fff', 'center', 900); tx(q, '지력상사 IC', 0, -47, 12, '#d8ffe8', 'center', 800); }),
      walllamp: () => mkP(20, 26, q => { rr(q, -9, -22, 18, 12, 3, '#2a2422', INK, 1.4); rr(q, -6.4, -19.4, 12.8, 7, 2, lg(q, 0, -20, 0, -12, ['#fff0c0', '#ffa63e'])); }, [{ x: 0, y: -16, r: 60, c: 'orange', a: .8 }, { x: 0, y: 20, r: 40, c: 'orange', a: .3 }]), phone: () => mkP(30, 52, q => { sd(q, 3, 13); rr(q, -13, -50, 26, 50, 3, lg(q, -13, 0, 13, 0, ['#ffb04a', '#e87a1e']), INK, 1.8); rr(q, -9, -45, 18, 14, 2, '#fff4dc', INK, 1.1); tx(q, 'SOS', 0, -37.6, 9, '#c8301e', 'center', 900); rr(q, -7, -26, 14, 18, 2, '#3a3036', INK, 1.2); }, [{ x: 0, y: -36, r: 26, c: 'orange', a: .4 }]), exit: () => mkP(38, 40, q => { rr(q, -18, -38, 36, 22, 3, lg(q, 0, -38, 0, -16, ['#2fd888', '#0f9a56']), INK, 1.7); el(q, -4, -33, 2.4, 2.4, '#fff'); ln(q, [[-4, -30], [-6, -25], [-10, -22]], '#fff', 2.4); ln(q, [[-6, -25], [-2, -22], [-2, -19]], '#fff', 2.4); ln(q, [[-8, -29], [-3, -29], [0, -26]], '#fff', 2); pg(q, [[4, -27], [10, -27], [10, -31], [15, -26], [10, -21], [10, -25], [4, -25]], '#fff'); }, [{ x: 0, y: -27, r: 36, c: 'green', a: .55 }]), fan: () => mkP(48, 50, q => { el(q, 0, -24, 22, 22, '#2a2624', INK, 2); el(q, 0, -24, 17, 17, '#151214'); for (let i = 0; i < 4; i++) { const a = i * TAU / 4 + .3; pg(q, [[0, -24], [Math.cos(a) * 16, -24 + Math.sin(a) * 16], [Math.cos(a + .6) * 16, -24 + Math.sin(a + .6) * 16]], '#6a625e'); } el(q, 0, -24, 4, 4, '#b8a690'); }),
      fence: () => mkP(50, 24, q => { sd(q, 2, 24); for (let i = 0; i < 6; i++) pg(q, [[-24 + i * 9, 0], [-24 + i * 9, -18], [-21 + i * 9, -23], [-18 + i * 9, -18], [-18 + i * 9, 0]], '#fff8ea', INK, 1.1); rc(q, -24, -15, 51, 3, '#e4d8c0'); rc(q, -24, -7, 51, 3, '#e4d8c0'); }), slide: () => mkP(76, 60, q => { sd(q, 4, 34); rr(q, -30, -46, 26, 46, 2, '#4a9ad8', INK, 1.6); for (let i = 0; i < 4; i++) rc(q, -26, -38 + i * 10, 18, 3, '#e8f4ff'); pg(q, [[-32, -46], [-17, -60], [-2, -46]], '#e84a3a', INK, 1.6); pg(q, [[-6, -40], [6, -40], [34, -4], [34, 0], [20, 0], [-6, -30]], lg(q, 0, -40, 30, 0, ['#ffd84f', '#e8a01e']), INK, 1.6); }),
      snowman: () => mkP(40, 60, q => { sd(q, 5, 18); el(q, 0, -15, 17, 15, lg(q, -12, -28, 12, 0, ['#fff', '#b4c8e0']), '#6a80a0', 1.6); el(q, 0, -38, 12, 11, lg(q, -8, -48, 8, -28, ['#fff', '#c0d2e8']), '#6a80a0', 1.6); el(q, -4, -40, 1.6, 2, INK); el(q, 4, -40, 1.6, 2, INK); pg(q, [[0, -38], [10, -35], [0, -34.4]], '#ff8a2e', INK, .8); rr(q, -11, -30, 22, 5, 2.4, '#d8322c', INK, 1.1); rr(q, 4, -28, 6, 12, 2, '#d8322c', INK, 1.1); rr(q, -12, -50, 24, 4, 2, '#2c3a5c', INK, 1.1); rr(q, -8, -61, 16, 12, 2, '#2c3a5c', INK, 1.1); }), snowbank: () => mkP(54, 26, q => { q.beginPath(); q.moveTo(-26, 0); q.quadraticCurveTo(-26, -16, -12, -15); q.quadraticCurveTo(-2, -28, 10, -18); q.quadraticCurveTo(26, -16, 26, 0); q.closePath(); q.fillStyle = lg(q, 0, -24, 0, 0, ['#ffffff', '#b8cbe2']); q.fill(); q.strokeStyle = 'rgba(90,112,146,.7)'; q.lineWidth = 1.4; q.stroke(); })
    };
    const USED = new Set(), PC2 = {}, prop = id => { USED.add(id); if (PC2[id]) return PC2[id]; const a = [PM[id](3)]; if (['tree', 'maple', 'ginkgo', 'pine', 'willow'].includes(id)) a.push(PM[id](8)); return PC2[id] = a; };

    /* ---------- 땅 · 보도 · 길(280 높이 반복 — 28 간격 점선이 딱 맞음). HOME = 집 근처 동네 ---------- */
    const TH = 280, RL = D.RX0 * 2, RR2 = D.RX1 * 2;
    const tile = home => { const [k, q] = FXL.mk(852, TH), r = D.rng(31 + mi * 7 + (home ? 99 : 0)), sp0 = (x, w, n, cols, a, b) => { for (let i = 0; i < n; i++) rc(q, x + r() * w, r() * TH, a + r() * b, .8 + r() * 1.2, cols[Math.floor(r() * cols.length)]); };
      const gnd = home ? (CF.snow ? CF.gnd : CF.tunnel ? '#46603f' : NT ? '#48694a' : MAP.id === 'I' ? CF.gnd : '#86ab58') : CF.gnd, walk = home ? (CF.snow ? CF.walk : NT ? '#8d7f86' : '#d8bd98') : CF.walk, tun = CF.tunnel && !home, grass = home || 'EFI'.includes(MAP.id);
      rc(q, 0, 0, 852, TH, gnd); sp0(0, 852, 900, [sh(gnd, .9), sh(gnd, 1.12), sh(gnd, .82), sh(gnd, 1.2)], 1.5, 5);
      if (grass && !CF.snow) for (let i = 0; i < 150; i++) { const x = i % 2 ? r() * 150 : 690 + r() * 160, y = r() * TH; ln(q, [[x, y], [x - 2, y - 5]], sh(gnd, i % 3 ? .78 : 1.3), 1.2); ln(q, [[x + 1, y], [x + 3, y - 4]], sh(gnd, 1.22), 1.1); if (i % 7 === 0 && !tun) el(q, x + 5, y - 3, 1.8, 1.8, ['#fff', '#ffe05a', '#ff9ac0'][i % 3]); }
      if (CF.snow) for (let i = 0; i < 40; i++) el(q, i % 2 ? r() * 150 : 690 + r() * 160, r() * TH, 10 + r() * 22, 3 + r() * 5, i % 3 ? 'rgba(255,255,255,.7)' : 'rgba(150,176,212,.22)');
      if (!grass && !CF.snow && !tun && MAP.id !== 'D') for (const X of [0, 680]) { for (let y = 0; y < TH; y += 35) rc(q, X, y, 172, 1.2, 'rgba(20,16,30,.13)'); for (let x = X; x < X + 172; x += 35) rc(q, x, 0, 1.2, TH, 'rgba(20,16,30,.13)'); }
      if (MAP.id === 'D' && !home) for (let i = 0; i < 12; i++) { const x = i % 2 ? 20 + r() * 110 : 700 + r() * 120; for (let y = 0; y < TH; y += 8) rc(q, x + Math.sin(y * TAU / TH + i) * 5, y, 9, 3.4, 'rgba(90,56,22,.13)'); }
      if (MAP.id === 'I') for (let i = 0; i < 90; i++) { const x = i % 2 ? r() * 214 : 620 + r() * 230; el(q, x, r() * TH, 2.6, 1.5, ['#e8602e', '#ffb83e', '#c8401e'][i % 3]); }
      /* 강(오른쪽) */ if (CF.river && !home) { rc(q, 706, 0, 146, TH, lg(q, 706, 0, 852, 0, ['#8a6aa8', '#5a62ac', '#3f5aa6'])); rc(q, 696, 0, 12, TH, '#cbb694'); rc(q, 706, 0, 3, TH, 'rgba(20,16,40,.45)'); for (let y = 0; y < TH; y += 14) { rr(q, 698, y + 1, 7, 10, 2, '#efe0c0', 'rgba(20,16,30,.45)', 1); } for (let i = 0; i < 130; i++) rc(q, 712 + r() * 130, r() * TH, 6 + r() * 16, 1.4, i % 3 ? 'rgba(255,196,150,.34)' : 'rgba(40,40,96,.26)'); }
      /* 보도블록 · 경계석 */ for (const [wx, cx, hx] of [[RL - 72, RL - 12, RL - 1.5], [RR2 + 12, RR2, RR2]]) { if (CF.rail && !home) { rc(q, wx, 0, 72, TH, '#b0ae9f'); for (let i = 0; i < 260; i++) rc(q, wx + r() * 72, r() * TH, 2, 1.4, i % 2 ? '#8d8b7e' : '#d0cec0'); } else { rc(q, wx, 0, 60, TH, walk); for (let j = 0; j < 20; j++) for (let i = 0; i < 4; i++) { const x = wx + i * 20 - (j % 2 ? 10 : 0), x0 = Math.max(wx, x) + .8, x1 = Math.min(wx + 60, x + 20) - .8; if (x1 > x0) rr(q, x0, j * 14 + .8, x1 - x0, 12.4, 1.2, sh(walk, .9 + r() * .22), 'rgba(20,16,30,.16)', .8); } if (!tun && !CF.snow && !home && 'ACG'.includes(MAP.id)) rc(q, wx + 25, 0, 11, TH, 'rgba(255,206,62,.42)'); }
        rc(q, cx, 0, 12, TH, lg(q, cx, 0, cx + 12, 0, cx < 400 ? [sh(CF.curb, 1.1), CF.curb, sh(CF.curb, .6)] : [sh(CF.curb, .6), CF.curb, sh(CF.curb, 1.1)])); for (let y = 0; y < TH; y += 28) rc(q, cx, y, 12, 1.4, 'rgba(20,16,30,.4)'); rc(q, hx, 0, 1.6, TH, 'rgba(8,6,16,.6)');
        if (CF.rail && !home) { const X = cx < 400 ? cx - 4 : cx + 8; rc(q, X + 3, 0, 10, TH, 'rgba(8,6,16,.22)'); rc(q, X, 0, 8, TH, lg(q, X, 0, X + 8, 0, ['#fdfeff', '#aab4c0', '#e4eaf0', '#7d8794'])); for (let y = 10; y < TH; y += 56) rr(q, X - 1, y, 10, 7, 1.5, '#5d6674', INK, 1); } }
      if (tun) for (const [x0, w] of [[0, 150], [682, 170]]) { rc(q, x0, 0, w, TH, lg(q, x0, 0, x0 + w, 0, x0 ? ['#7d6e64', '#4b413c', '#2b2524'] : ['#2b2524', '#4b413c', '#7d6e64'])); for (let y = 0; y < TH; y += 56) { rc(q, x0, y, w, 2, 'rgba(8,6,10,.5)'); rc(q, x0, y + 2, w, 1.4, 'rgba(255,226,190,.16)'); for (let x = x0 + 14; x < x0 + w - 8; x += 40) el(q, x, y + 28, 2.4, 2.4, 'rgba(8,6,10,.45)'); } const cx = x0 ? x0 + 18 : w - 26; rc(q, cx, 0, 8, TH, '#d88a2e'); rc(q, cx, 0, 2, TH, '#ffc878'); for (const d of [16, 24]) rc(q, x0 ? cx + d : cx - d, 0, 4, TH, '#241f1f'); }
      /* 아스팔트 */ const rd = CF.road; rc(q, RL, 0, RR2 - RL, TH, rd); for (let i = 0; i < 1900; i++) rc(q, RL + r() * 384, r() * TH, 1 + r() * 1.6, 1 + r() * .8, i % 2 ? sh(rd, .78 + r() * .12) : sh(rd, 1.1 + r() * .16)); for (let l = 0; l < 4; l++) for (const s of [-1, 1]) rc(q, RL + 48 + l * 96 + s * 17 - 9, 0, 18, TH, 'rgba(8,8,18,.10)');
      for (let i = 0; i < 4; i++) { const x = RL + 24 + r() * 320, y = 20 + r() * 220; ln(q, [[x, y], [x + 9, y + 12], [x + 4, y + 24], [x + 16, y + 36]], 'rgba(8,8,16,.26)', 1.3); } for (let i = 0; i < 2; i++) { const x = RL + 30 + r() * 290, y = 20 + r() * 210; rr(q, x, y, 34, 24, 2, 'rgba(8,8,18,.16)', 'rgba(255,255,255,.05)', 1); }
      if (CF.wet) for (let i = 0; i < 9 * CF.wet + 3; i++) { const x = RL + r() * 360, w = 8 + r() * 22; rc(q, x, 0, w, TH, `rgba(170,200,240,${.03 + r() * .035 * CF.wet})`); }
      if (CF.snow) { for (let y = 0; y < TH; y += 2) { const a = 11 + Math.sin(y * TAU / TH * 3) * 4, b = 11 + Math.sin(y * TAU / TH * 4 + 1) * 4; rc(q, RL, y, a, 2, '#eef4fb'); rc(q, RR2 - b, y, b, 2, '#eef4fb'); } for (let l = 0; l < 4; l++) rc(q, RL + 40 + l * 96, 0, 16, TH, 'rgba(236,244,252,.13)'); for (let i = 0; i < 140; i++) el(q, RL + r() * 384, r() * TH, 2 + r() * 5, 1 + r() * 1.4, 'rgba(240,246,253,.4)'); }
      if (MAP.id === 'D') for (let i = 0; i < 70; i++) el(q, RL + r() * 384, r() * TH, 2 + r() * 5, 1.2 + r() * 1.6, 'rgba(196,150,90,.28)');
      for (const x of [RL + 4, RR2 - 8]) rc(q, x, 0, 4, TH, CF.snow ? 'rgba(255,255,255,.55)' : 'rgba(250,248,240,.92)'); for (let l = 1; l < 4; l++) for (let y = 0; y < TH; y += 56) { const x = RL + l * 96 - 2.6; rr(q, x, y, 6, 28, 1.4, lg(q, x, 0, x + 6, 0, [sh(CF.dash, 1.4), CF.dash, sh(CF.dash, .74)])); }
      return k; };
    const TILE = tile(0), TILEH = tile(1);
T9.push(performance.now());    /* ---------- 길가 놓기(d = 출발점에서 잰 거리) — 부딪히는 대상 아님 ---------- */
    const HOMED = FIN - 330, Yu = (d, S2) => (HY - d + S2) * 2, SIDEI = [];
    { const r = rnd, kmD = [.25, .5, .75].map(k => FIN * k), xs = { L: [4, 148], R: [684, 794] };
      for (const sd2 of ['L', 'R']) { const near = CF.near.slice(), hn = CF.snow ? ['lamp', 'snowbank', 'mailbox', 'lamp'] : ['lamp', 'mailbox', 'fence', 'lamp', 'planter'], hf = CF.snow ? ['house', 'pine', 'house2', 'house3', 'snowman'] : ['house', 'tree', 'house2', 'house3', 'tree'], nx = sd2 === 'L' ? 176 : 656; let d = -30 + r() * 30, i = Math.floor(r() * near.length);
        while (d < FIN + 330) { const hm = d > HOMED + 14, L = hm ? hn : near, id = L[i++ % L.length], p = prop(id)[0]; if (!(sd2 === 'L' && kmD.some(k => Math.abs(k - d) < 34)) && Math.abs(d - HOMED) > 22) SIDEI.push({ d, x: CF.tunnel && !hm && (id === 'walllamp' || id === 'exit' || id === 'fan') ? (sd2 === 'L' ? 116 : 716) : nx + (r() - .5) * 10, id, p, ph: r() * 9 }); d += Math.max(30, p.h * .5 + 8) + r() * 26; }
        /* 바깥쪽(건물 · 나무): 아래쪽 끝 기준으로 겹치지 않게 쌓음 */
        d = -60 + r() * 20; i = Math.floor(r() * 7); while (d < FIN + 340) { const hm = d > HOMED + 10, L = hm ? hf : sd2 === 'R' && CF.river ? [] : CF.far; if (!L.length) { d += 40; if (d > HOMED + 10) continue; continue; } const id = L[i++ % L.length], ps = prop(id), p = ps[Math.floor(r() * ps.length)], hD = p.h / 2; if (!hm && d + hD > HOMED - 6) { d = HOMED + 14; continue; } const [a, b] = xs[sd2], w = Math.min(p.w, b - a), x = a + w / 2 + (sd2 === 'L' ? r() : r() * .4) * Math.max(0, b - a - w); SIDEI.push({ d, x, id, p, ph: r() * 9 }); d += hD + 7 + r() * 12; } }
      SIDEI.sort((a, b) => b.d - a.d); }
    /* 강 위(노을길): 다리 · 오리배 */
    const BRIDGE = CF.river ? spr(170, 70, 6, 60, q => { rc(q, 6, -34, 156, 30, 'rgba(20,16,50,.35)'); rr(q, 0, -44, 156, 30, 2, lg(q, 0, -44, 0, -14, ['#f2c8a0', '#a86a6a']), INK, 1.8); rc(q, 0, -31, 156, 3, '#ffe2b8'); for (let x = 8; x < 150; x += 24) { rc(q, x, -52, 3, 10, '#5a3a5a'); el(q, x + 1.5, -53, 3, 3, '#fff0b8'); } for (const x of [34, 100]) rr(q, x, -14, 16, 14, 2, '#8a5a6a', INK, 1.4); }) : null;
    const DUCK = CF.river ? spr(60, 52, 30, 44, q => { el(q, 2, -2, 22, 5, 'rgba(20,16,50,.35)'); rr(q, -20, -16, 40, 15, 8, lg(q, 0, -16, 0, 0, ['#fff', '#d0c4d8']), INK, 1.6); el(q, 14, -28, 8, 8, '#fff', INK, 1.6); pg(q, [[20, -30], [30, -27], [20, -24]], '#ff9a2e', INK, 1.2); el(q, 16, -30, 1.4, 1.4, INK); rr(q, -12, -30, 18, 5, 2, '#e84a6a', INK, 1.2); rc(q, -10, -26, 2, 10, '#5a3a5a'); rc(q, 2, -26, 2, 10, '#5a3a5a'); }) : null;
    /* 동네 어귀(횡단보도 + 담장 · 터널은 출구) · 도착선 · 거리 표지판 */
    const GATE = spr(852, 92, 0, 60, q => { for (let i = 0; i < 12; i++) rr(q, RL + 14 + i * 31, -30, 17, 46, 1.5, 'rgba(250,248,240,.88)'); rc(q, RL + 10, 24, 364, 5, 'rgba(250,248,240,.8)'); for (const [x, w] of [[0, 150], [682, 170]]) { if (CF.tunnel) { rr(q, x - 4, -44, w + 8, 60, 3, lg(q, 0, -44, 0, 16, ['#cfc4b8', '#8a7c72']), INK, 2); for (let i = 0; i < 9; i++) pg(q, [[x + i * 20, 16], [x + i * 20 + 10, 16], [x + i * 20 + 22, 4], [x + i * 20 + 12, 4]], '#2a2422'); } else { rr(q, x - 4, -22, w + 8, 24, 3, lg(q, 0, -22, 0, 2, CF.snow ? ['#f4f8fc', '#a9b8cc'] : ['#d8c0a0', '#94775a']), INK, 1.8); for (let i = 0; i < 8; i++) { ln(q, [[x + 10 + i * 21, -20], [x + 10 + i * 21, -10]], 'rgba(40,24,20,.3)', 1.2); ln(q, [[x + i * 21, -10], [x + i * 21, 1]], 'rgba(40,24,20,.3)', 1.2); } ln(q, [[x, -10], [x + w, -10]], 'rgba(40,24,20,.3)', 1.2); for (let i = 0; i < 9; i++) { el(q, x + 8 + i * 18.5, -27, 12, 9, CF.snow ? '#e4edf7' : '#356e34', INK, 1.3); el(q, x + 5 + i * 18.5, -30, 7, 4.6, CF.snow ? '#fff' : '#6cb14a'); } } } });
    const GOAL = spr(392, 194, 196, 170, q => { for (let i = 0; i < 24; i++) for (let j = 0; j < 2; j++) rc(q, -192 + i * 16, j * 8, 16, 8, (i + j) % 2 ? '#f8f4ea' : '#1c1a24'); tx(q, '우리 집', 0, -140, 34, 'rgba(255,240,190,.92)', 'center', 900); });
    const KMS = [3, 2, 1].map((km, i) => ({ d: FIN * (i + 1) / 4, km, done: 0, s: spr(126, 92, 60, 84, q => { el(q, 5, 0, 34, 5, 'rgba(6,6,20,.4)'); for (const s of [-1, 1]) rr(q, s * 26 - 2.5, -34, 5, 34, 1, '#8a90a0', INK, 1.2); rr(q, -48, -76, 96, 46, 6, lg(q, 0, -76, 0, -30, ['#34b06e', '#14744a']), INK, 2); rr(q, -44.5, -72.5, 89, 39, 4, null, 'rgba(255,255,255,.95)', 1.6); pg(q, [[-28, -65], [-40, -54], [-36, -54], [-36, -41], [-20, -41], [-20, -54], [-16, -54]], '#fff'); rc(q, -31, -49, 6, 8, '#1c8a56'); tx(q, `${km}km`, 14, -52, 23, '#fff', 'center', 900); if (CF.snow) rr(q, -48, -81, 96, 8, 4, '#fff'); }) }));

    /* ---------- 빛 · 날씨 조각(한 번 구워 붙임) ---------- */
    const SKY = (() => { if (!CF.sun && !NT) return null; const [k, q] = FXL.mk(426, 244, 1); if (CF.sun) { q.fillStyle = rg(q, 400, -10, 10, 470, [CF.sun, CF.sun.replace(/[\d.]+\)$/, '0)')]); q.fillRect(0, 0, 426, 244); q.save(); q.translate(400, -20); for (let i = 0; i < 5; i++) { q.rotate(i ? .17 : .62); const gr = lg(q, 0, 0, 0, 430, ['rgba(255,240,200,.13)', 'rgba(255,240,200,0)']); pg(q, [[-7, 0], [7, 0], [30, 430], [-30, 430]], gr); } q.restore(); } if (NT) { q.fillStyle = rg(q, 213, 150, 110, 290, ['rgba(4,4,20,0)', 'rgba(4,4,20,.42)']); q.fillRect(0, 0, 426, 244); } return k; })();
    const coneS = (w0, w1, len, a) => spr(w1 + 20, len + 6, w1 / 2 + 10, len + 3, q => { for (let i = 0; i < 9; i++) { const u = i / 9, k = 1 - u * .62; pg(q, [[-w0 / 2 * k, 0], [w0 / 2 * k, 0], [w1 / 2 * k, -len * (1 - u * .08)], [-w1 / 2 * k, -len * (1 - u * .08)]], lg(q, 0, 0, 0, -len, [[0, `rgba(255,240,190,${a / 6})`], [.4, `rgba(255,236,180,${a / 11})`], [1, 'rgba(255,230,170,0)']])); } });
    const BEAM = coneS(36, 118, 216, NT ? 1 : .55), BEAMC = coneS(34, 72, 104, NT ? .8 : .4);
    const reflS = v => spr(24, 96, 12, 0, q => { for (let i = 0; i < 6; i++) rr(q, -9 + i * 1.3, 0, 18 - i * 2.6, 92, 8, lg(q, 0, 0, 0, 92, [`rgba(${v},.17)`, `rgba(${v},0)`])); }), REFR = reflS('255,70,60'), REFG = spr(44, 110, 22, 0, q => { q.save(); q.scale(1, 2.6); el(q, 0, 20, 19, 19, rg(q, 0, 20, 0, 19, ['rgba(255,206,120,.5)', 'rgba(255,206,120,0)'])); q.restore(); });
    const LINE = spr(4, 78, 2, 0, q => rr(q, -1.2, 0, 2.4, 76, 1.2, lg(q, 0, 0, 0, 76, ['rgba(255,255,255,0)', 'rgba(255,255,255,.9)']))), DROP = spr(10, 30, 5, 0, q => ln(q, [[2, 1], [-2, 27]], lg(q, 0, 0, 0, 27, ['rgba(200,225,255,0)', 'rgba(214,234,255,.95)']), 1.5));
    /* 스쳐 지나는 바람결(바람 · 불꽃 · 금빛) — 내 차 옆 뒤쪽으로만 */
    const SWOOSH = ['196,238,255', '255,150,70', '255,214,110'].map(v => spr(54, 132, 6, 20, q => { for (const [x, w, a] of [[0, 15, .55], [13, 10, .42], [24, 6, .34]]) { q.beginPath(); q.moveTo(x, 0); q.quadraticCurveTo(x + w * 1.9, 46, x + 2, 108); q.quadraticCurveTo(x + w * .8, 46, x, 0); q.fillStyle = lg(q, 0, 0, 0, 108, [`rgba(255,255,255,${a})`, `rgba(${v},${a})`, `rgba(${v},0)`]); q.fill(); } }));
    const FLK = [1.5, 2.4, 3.8].map(r => spr(12, 12, 6, 6, q => el(q, 0, 0, r + 1.4, r + 1.4, rg(q, 0, 0, r * .4, r + 1.4, ['rgba(255,255,255,1)', 'rgba(255,255,255,0)'])))), RIP = spr(30, 16, 15, 8, q => el(q, 0, 0, 13, 5.6, null, 'rgba(214,236,255,.9)', 1.3));
    const puffS = v => spr(48, 48, 24, 24, q => { for (const [x, y, r] of [[0, 0, 21], [-7, -5, 12], [8, -4, 11], [3, 7, 12]]) { q.globalAlpha = .4; el(q, x, y, r, r, rg(q, x, y, 0, r, [`rgba(${v},.9)`, `rgba(${v},0)`])); } }), PUFC = { water: '206,228,252', snow: '252,254,255', dust: '222,184,126', gas: '214,216,226', smoke: '92,90,102', white: '250,250,252' }, PUFS = {}, pufOf = k => PUFS[k] || (PUFS[k] = puffS(PUFC[k])); ['water', 'snow', 'dust', 'gas', 'smoke', 'white'].forEach(pufOf);
    const BAND = CF.tunnel ? spr(384, 70, 0, 35, q => rc(q, 0, -35, 384, 70, lg(q, 0, -35, 0, 35, ['rgba(255,170,80,0)', 'rgba(255,184,100,.34)', 'rgba(255,170,80,0)']))) : null;

    /* ---------- 입자: 물보라 · 먼지(차 밑) · 연기(차 위) · 나머지는 FXL ---------- */
    const PU = [], PO2 = [], puff = (A2, k, x, y, vx, vy, s, life, a) => { if (A2.length > 70) A2.shift(); A2.push({ k, x, y, vx, vy, s, life, a: a || .6, t: 0 }); };
    const stepPuffs = dt => { for (const A2 of [PU, PO2]) for (let i = A2.length - 1; i >= 0; i--) { const p = A2[i]; p.t += dt; if (p.t > p.life) { A2.splice(i, 1); continue; } p.x += p.vx * dt; p.y += p.vy * dt; } };
    const drawPuffs = A2 => { for (const p of A2) { const u = p.t / p.life, s = p.s * (.6 + u * 1.1); g.globalAlpha = p.a * (1 - u); g.drawImage(pufOf(p.k).k, p.x - s, p.y - s, s * 2, s * 2); } g.globalAlpha = 1; };
    const trailAt = (x, y, n) => { const k = CF.trail, R1 = () => rnd() - .5; for (let i = 0; i < n; i++) { const X = x + (i % 2 ? 15 : -15) + R1() * 5;
      if (k === 'water') { puff(PU, 'water', X, y, (i % 2 ? 1 : -1) * 26 + R1() * 14, 70, 11, .42, .55); if (rnd() < .6) FXL.put({ k: 'ink', c: '#d8ecff', x: X, y, vx: (i % 2 ? 1 : -1) * (40 + rnd() * 60), vy: 20 + rnd() * 60, g: 160, s: 1.8, life: .34, a: .8 }); }
      else if (k === 'snow') { puff(PU, 'snow', X, y, R1() * 40, 66, 11, .5, .7); if (rnd() < .4) FXL.put({ k: 'ink', c: '#ffffff', x: X, y, vx: R1() * 110, vy: 10 + rnd() * 60, g: 90, s: 2, life: .45, a: .9 }); }
      else if (k === 'dust') puff(PU, 'dust', X, y, R1() * 34, 60, 13, .6, .6);
      else if (k === 'leaf2' || k === 'leaf') { if (rnd() < (k === 'leaf2' ? .5 : .24)) FXL.put({ k: 'leaf', c: ['#ec7c33', '#ffc25a', '#c8401e'][i % 3 | 0], x: X, y, vx: R1() * 130, vy: 60 + rnd() * 80, g: 0, drag: 1, s: 4, life: .8, r: rnd() * 6, vr: R1() * 16 }); if (i % 2) puff(PU, 'gas', x - 10, y + 2, R1() * 12, 40, 7, .5, .32); }
      else if (i % 2) puff(PU, 'gas', x - 10, y + 2, R1() * 12, 40, 7, .5, .34); } };

    /* ---------- 차선 바꾼 자국 · 후미등 꼬리 ---------- */
    const SKID = []; let mark = null; const TAIL = [];
    const poly = (P, dx, S2) => { g.beginPath(); for (let i = 0; i < P.length; i++) { const x = P[i][0] * 2 + dx, y = (HY + P[i][2] + S2 - P[i][1]) * 2; if (i) g.lineTo(x, y); else g.moveTo(x, y); } g.stroke(); };

    /* ---------- 배경 시민(직원 전신 그림 그대로 · 운전하는 직원과 지부장은 빼고) ---------- */
    const CI = TT && TT.staff != null ? TT.staff : 1 + Math.floor(rnd() * 9), SID = String(CI + 1).padStart(2, '0'), WHO = ['지피티', '김병살', '싱유', '목츄리', '라무', '메루', '김쿼카', '한아련', '이투', '모나양'][CI];
    const FIG = {}, fig = (ci, hp) => { const id = ci + '|' + hp; if (id in FIG) return FIG[id]; FIG[id] = null; try { staffParts(String(ci + 1).padStart(2, '0'), hp, p => { const w = p.u.c.width + 8, k = document.createElement('canvas'); k.width = w; k.height = hp + 6; const q = k.getContext('2d'), ax = -Math.min(p.u.x, p.l.x, p.r.x) + 3; for (const s of [p.l, p.r, p.u]) q.drawImage(s.c, ax + s.x, hp + 2 + s.y); FIG[id] = { k, w: k.width / 2, h: k.height / 2, ax: ax / 2, ay: (hp + 2) / 2 }; }); } catch (e) { console.error(e); } return FIG[id]; };
    const PHP = 108, SHP = 300, UMB = spr(64, 60, 32, 46, q => { ln(q, [[0, -34], [0, 6]], INK, 3); ln(q, [[0, -34], [0, 6]], '#c8ccd8', 1.4); q.beginPath(); q.moveTo(-26, -22); q.quadraticCurveTo(-22, -44, 0, -44); q.quadraticCurveTo(22, -44, 26, -22); for (let i = 0; i < 4; i++) q.quadraticCurveTo(19.5 - i * 13, -27, 13 - i * 13, -22); q.closePath(); q.fillStyle = lg(q, -26, 0, 26, 0, CF.snow ? ['#5a8ad0', '#2a4a86'] : ['#ff7a62', '#b8282a']); q.fill(); q.strokeStyle = INK; q.lineWidth = 1.7; q.stroke(); for (const x of [-9, 9]) ln(q, [[0, -43], [x, -24]], 'rgba(255,255,255,.35)', 1.2); });
T9.push(performance.now());
    /* ---------- 소리(합성 20종 + v12.8 다섯 가지 + 환경음 6 · 공통 음소거 · 끝나면 모두 정지) ---------- */
"""),
(r"""      fail: () => { tone(330, .18, 'sawtooth', .022, .25); tone(247, .22, 'sawtooth', .022, .43); }
""", r"""      fail: () => { tone(330, .18, 'sawtooth', .022, .25); tone(247, .22, 'sawtooth', .022, .43); },
      near: lv => { noise(.26, 'bandpass', 1300 + lv * 500, .03, 1.4); [660, 880, 1175].slice(0, lv).forEach((f, i) => tone(f, .06, 'triangle', .026, .03 + i * .05)); },   // 21 아슬아슬
      sign: () => { tone(1047, .07, 'triangle', .024); tone(1397, .1, 'triangle', .022, .07); },                                  // 22 거리 표지판
      airbag: () => { noise(.22, 'lowpass', 900, .05, .7, .04); },                                                                 // 23 에어백
      door: () => { noise(.09, 'lowpass', 500, .05, .8); tone(120, .08, 'square', .014); },                                       // 24 주차
      porch: () => { tone(1568, .05, 'square', .012); [880, 1109, 1319].forEach((f, i) => tone(f, .14, 'triangle', .024, .06 + i * .07)); },   // 25 현관 불
      bump: () => tone(180, .05, 'square', .014)                                                                                    // 26 더 갈 차선 없음
"""),
(r"""const say = (s, col, life, big) => { toast = { s, col, t: 0, life: life || 1.2, big: !!big }; fbSeen.add(s); };""", r"""const say = (s, col, life) => { toast = { s, col, t: 0, life: life || 1.2 }; fbSeen.add(s); };"""),
(r"""    /* ---------- 입자(최대 220) ---------- */
    const PT = [];
    const part = p => { if (PT.length > 220) PT.shift(); p.t = 0; PT.push(p); };
    const stepParts = dt => { for (let i = PT.length - 1; i >= 0; i--) { const p = PT[i]; p.t += dt; if (p.t > p.life) { PT.splice(i, 1); continue; } p.x += (p.vx || 0) * dt; p.y += (p.vy || 0) * dt + (p.scroll ? p.scroll * dt : 0); if (p.g) p.vy += p.g * dt; } };
    const drawParts = () => { for (const p of PT) { const k = 1 - p.t / p.life, X = Math.round(p.x), Y = Math.round(p.y);
      if (p.k === 'spark') { R(g, X, Y, 1, 1, k > .5 ? '#FFF0B0' : '#FFB040'); if (k > .6) R(g, X - 1, Y, 3, 1, 'rgba(255,220,120,.5)'); }
      else if (p.k === 'smoke') { const s = Math.round(2 + (1 - k) * 4); R(g, X - s / 2, Y - s / 2, s, s, `rgba(${p.dark ? '60,56,64' : '200,200,210'},${.5 * k})`); }
      else if (p.k === 'exhaust') { const s = Math.round(1 + (1 - k) * 3); R(g, X, Y, s, s, `rgba(210,210,220,${.35 * k})`); }
      else if (p.k === 'splash') R(g, X, Y, 1, 2, `rgba(190,220,255,${.9 * k})`);
      else if (p.k === 'snowpuff') R(g, X, Y, 2, 2, `rgba(255,255,255,${.9 * k})`);
      else if (p.k === 'cone') R(g, X, Y, 2, 2, k > .5 ? '#FF8A3A' : '#E8622A');
      else if (p.k === 'confetti') R(g, X, Y, 2, 2, p.c);
      else if (p.k === 'star') { R(g, X, Y - 1, 1, 3, p.c); R(g, X - 1, Y, 3, 1, p.c); }
      else if (p.k === 'leaf') R(g, X, Y, 2, 1, p.c);
      else if (p.k === 'dust') R(g, X, Y, 1, 1, `rgba(200,180,140,${.8 * k})`);
      else if (p.k === 'warn') { const on = Math.floor(p.t * 6) % 2; if (on) { R(g, X - 3, Y - 6, 7, 7, '#2C2025'); R(g, X - 2, Y - 5, 5, 5, '#ED4336'); R(g, X, Y - 4, 1, 2, '#FFF'); px(g, X, Y - 1, '#FFF'); } }
    } };

""", r""""""),
(r"""    const STAFF = ['지피티',""", r"""    const STAFF = ['지피티',"""),
(r"""const pool = [...Array(10).keys()];""", r"""const pool = [...Array(10).keys()].filter(i => i && i !== CI);"""),
(r"""    /* ---------- 끝내기(콜백 한 번) ---------- */
    const finishWin = () => {
      if (ended) return; ended = true; phase = 'arrive'; result = 'win'; endT = rt; c.pause(true); arriveS = S; arriveV = sNow; arriveMsg = KK_ARRIVE[Math.floor(rnd() * KK_ARRIVE.length)];
      play('arrive'); play('win'); say(arriveMsg, '#B1ED73', 9, true); blinkDir = '';
      for (let i = 0; i < 40; i++) part({ k: rnd() < .5 ? 'confetti' : 'star', x: 112 + rnd() * 192, y: 20 + rnd() * 60, vx: (rnd() - .5) * 60, vy: 10 + rnd() * 40, g: 40, life: 1.4 + rnd() * .8, c: ['#F6BA5A', '#FFE8AE', '#62C65A', '#B1ED73'][i % 4] });
      c.after(1500, () => { cbN++; c.win(); });
    };
    const finishFail = (o) => {
      if (ended) return; ended = true; phase = 'crash'; result = 'crash'; endT = rt; c.pause(true); crashBy = o;
      const ox = D.LX(o.l), dx = ox - car.x; crashBody = Math.abs(dx) < 10 ? 'front' : dx < 0 ? 'sideL' : 'sideR';
      const isV = o.v != null, hit = isV ? (D.VEH[o.v].heavy ? 'heavy' : 'veh') : D.OBS[o.o].hit;
      shake = hit === 'heavy' ? .55 : .35; flash = .35; redT = 1.2; engineStop(); play('stop');
      if (isV) play('crashCar'); else if (hit === 'cone') play('crashCone'); else if (hit === 'bar') play('crashBar'); else play('crashCar');
      const cx = car.x + (crashBody === 'sideL' ? -10 : crashBody === 'sideR' ? 10 : 0), cy = crashBody === 'front' ? HY + 2 : HY + 16;
      for (let i = 0; i < 18; i++) part({ k: 'spark', x: cx, y: cy, vx: (rnd() - .5) * 140, vy: -rnd() * 90, g: 160, life: .5 + rnd() * .3 });
      if (hit === 'cone') for (let i = 0; i < 10; i++) part({ k: 'cone', x: ox, y: cy - 4, vx: (rnd() - .5) * 80, vy: -rnd() * 70, g: 140, life: .8 });
      if (hit === 'bar') for (let i = 0; i < 10; i++) part({ k: 'spark', x: ox + (rnd() - .5) * 20, y: cy, vx: (rnd() - .5) * 60, vy: -rnd() * 60, g: 120, life: .7 });
      if (hit === 'snow') for (let i = 0; i < 16; i++) part({ k: 'snowpuff', x: ox, y: cy, vx: (rnd() - .5) * 90, vy: -rnd() * 60, g: 80, life: .9 });
      part({ k: 'warn', x: car.x, y: HY - 10, life: 1.2 });
      say(pick2(['쾅!', '앗!', '부딪혔다!']), '#ff6a5a', 9, true);
      c.after(350, () => play('fail'));
      c.after(1200, () => { cbN++; c.fail(D.failText(o)); });
    };
    const pick2 = a => a[Math.floor(rnd() * a.length)];

""", r"""    /* ---------- 끝 장면 그림: 집 앞(옆에서 본 모습) · 카드 ---------- */
    const kmLeft = () => Math.max(0, 4 * (1 - S / FIN)), kmS = v => v < .95 ? `${Math.max(50, Math.round(v * 20) * 50)}m` : `${v.toFixed(1)}km`;
    const HSKY = { A: ['#6a5a9a', '#f08a72', '#ffd08a'], B: ['#0c1238', '#26296a', '#5a4a86'], C: ['#16233c', '#33496a', '#5d758f'], D: ['#7f7a92', '#c4a48e', '#ecd2a2'], E: ['#54387f', '#dc5a78', '#ffb868'], F: ['#4a92e0', '#9fd2fa', '#ffeabf'], G: ['#170c3a', '#46246c', '#a04a8c'], H: ['#121840', '#3a3472', '#8a5488'], I: ['#4a3578', '#c65a7c', '#ffb072'], J: ['#7a94c0', '#bcd0ea', '#f2f7fd'] }[MAP.id], HNIGHT = NT, HDUSK = DK > .3 && !NT;
    const homeArt = on => { const [k, q] = FXL.mk(852, 548), r = D.rng(mi * 17 + 5), W2 = 852, GY = 438, snow = CF.snow;
      rc(q, 0, 0, W2, 440, lg(q, 0, 0, 0, 420, HSKY)); if (HNIGHT && !CF.wet || MAP.id === 'G' || MAP.id === 'H') for (let i = 0; i < 70; i++) el(q, r() * W2, r() * 240, .7 + r() * 1.1, .7 + r() * 1.1, `rgba(255,250,225,${.35 + r() * .6})`);
      if (HNIGHT && MAP.id !== 'C') { el(q, 420, 78, 58, 58, rg(q, 420, 78, 10, 58, ['rgba(255,240,190,.4)', 'rgba(255,240,190,0)'])); el(q, 420, 78, 25, 25, '#fff2c4'); el(q, 412, 72, 5, 4, 'rgba(214,190,130,.5)'); el(q, 428, 86, 6, 5, 'rgba(214,190,130,.4)'); } else if (MAP.id !== 'C' && MAP.id !== 'J' && MAP.id !== 'D') { el(q, 420, 236, 120, 120, rg(q, 420, 236, 10, 120, ['rgba(255,244,200,.75)', 'rgba(255,220,150,0)'])); el(q, 420, 236, 30, 30, '#fff6d6'); }
      const cc = HNIGHT ? 'rgba(120,130,190,.22)' : 'rgba(255,246,236,.55)'; for (const [x, y, s] of [[120, 96, 1], [330, 150, .7], [560, 60, 1.1], [770, 118, .8]]) for (const [a, b, c2] of [[0, 0, 30], [-26, 6, 22], [28, 7, 24], [52, 11, 15]]) el(q, x + a * s, y + b * s, c2 * s, c2 * s * .5, cc);
      /* 먼 동네: 언덕 · 지붕 · 불빛 */ q.beginPath(); q.moveTo(0, 330); for (let x = 0; x <= W2; x += 40) q.lineTo(x, 312 + Math.sin(x * .011 + mi) * 22 + Math.sin(x * .03) * 8); q.lineTo(W2, 440); q.lineTo(0, 440); q.fillStyle = HNIGHT ? '#1f2850' : snow ? '#cbd9ea' : HDUSK ? '#5a4470' : '#7d9a72'; q.fill();
      for (let i = 0; i < 9; i++) { const x = 6 + i * 58 + r() * 14, w = 46, y = 372 - r() * 26, bc = HNIGHT ? '#2b3464' : snow ? '#a9bbd4' : HDUSK ? '#6d4f78' : '#c9b294'; rc(q, x, y, w, 80, lg(q, x, 0, x + w, 0, [sh(bc, 1.12), sh(bc, .86)])); pg(q, [[x - 5, y], [x + w / 2, y - 22], [x + w + 5, y]], snow ? '#f2f7fc' : HNIGHT ? '#1a2148' : HDUSK ? '#4a3058' : '#a8604a'); for (let j = 0; j < 2; j++) { const lit = HNIGHT || HDUSK || r() < .4; rr(q, x + 8 + j * 19, y + 12, 11, 12, 1.5, lit ? '#ffd98a' : '#8aa4c4'); if (lit) el(q, x + 13.5 + j * 19, y + 18, 17, 17, rg(q, x + 13.5 + j * 19, y + 18, 2, 17, ['rgba(255,214,130,.34)', 'rgba(255,214,130,0)'])); } }
      /* 마당 */ const g0 = snow ? '#e8eff7' : HNIGHT ? '#2f5a44' : HDUSK ? '#6b8a4a' : '#86b85a'; rc(q, 0, 396, W2, 60, lg(q, 0, 396, 0, 456, [sh(g0, .82), g0])); for (let i = 0; i < 260; i++) { const x = r() * W2, y = 400 + r() * 40; ln(q, [[x, y], [x + 1.4, y - 5]], sh(g0, i % 2 ? .8 : 1.22), 1.2); }
      /* 집 */ const wl = HNIGHT ? '#cdb7a6' : '#f4e4c8', rf = snow ? '#eef4fb' : '#c2503a'; pg(q, [[824, 408], [852, 420], [852, 430], [540, 430], [520, 408]], 'rgba(6,6,20,.3)'); rr(q, 520, 232, 304, 178, 3, lg(q, 520, 0, 824, 0, [sh(wl, 1.08), wl, sh(wl, .78)]), INK, 2.6); for (let y = 250; y < 404; y += 14) rc(q, 522, y, 300, 1.2, 'rgba(90,50,30,.13)'); rc(q, 521, 392, 302, 17, sh('#a08a78', HNIGHT ? .72 : 1)); for (let x = 524; x < 820; x += 26) rc(q, x, 393, 1.4, 16, 'rgba(40,24,20,.4)');
      rr(q, 742, 118, 28, 58, 2, '#9a5b4a', INK, 2.2); rr(q, 737, 112, 38, 10, 2, snow ? '#fff' : '#70402f', INK, 1.8); pg(q, [[494, 242], [566, 132], [778, 132], [850, 242]], lg(q, 0, 132, 0, 242, [sh(rf, 1.2), rf, sh(rf, .7)]), INK, 2.8); for (let i = 1; i < 8; i++) { const u = i / 8, y = 132 + 110 * u, a = 566 - 72 * u, b = 778 + 72 * u; ln(q, [[a, y], [b, y]], 'rgba(30,10,16,.24)', 1.8); for (let x = a + (i % 2 ? 8 : 18); x < b - 6; x += 20) ln(q, [[x, y], [x, y + 12]], 'rgba(30,10,16,.17)', 1.5); } ln(q, [[568, 134], [776, 134]], 'rgba(255,255,255,.65)', 3); rr(q, 490, 238, 364, 9, 3, snow ? '#fff' : '#fff1d8', INK, 1.8);
      const lit = on ? ['#fff4c4', '#ffcb6c'] : HNIGHT ? ['#3a4674', '#1f2748'] : ['#b9dcf2', '#6f98bc'], win = (x, y, w, hh) => { rr(q, x - 5, y - 5, w + 10, hh + 10, 3, '#fff6e6', INK, 2); rr(q, x, y, w, hh, 1.5, lg(q, 0, y, 0, y + hh, lit), 'rgba(20,18,30,.7)', 1.4); if (on) { pg(q, [[x, y], [x + 15, y], [x + 6, y + hh], [x, y + hh]], 'rgba(255,150,120,.75)'); pg(q, [[x + w, y], [x + w - 15, y], [x + w - 6, y + hh], [x + w, y + hh]], 'rgba(255,150,120,.75)'); } else pg(q, [[x + 4, y + hh - 3], [x + w * .5, y + 3], [x + w * .7, y + 3], [x + w * .26, y + hh - 3]], 'rgba(255,255,255,.2)'); rc(q, x + w / 2 - 1.5, y, 3, hh, '#fff6e6'); rc(q, x, y + hh * .48, w, 3, '#fff6e6'); rr(q, x - 8, y + hh + 5, w + 16, 7, 2, '#b8825a', INK, 1.5); for (let i = 0; i < 7; i++) el(q, x + 3 + i * (w - 6) / 6, y + hh + 2, 5, 4.4, snow ? '#fff' : ['#ff7aa8', '#ffd84f', '#58a04a'][i % 3], 'rgba(20,18,30,.5)', .8); };
      win(544, 288, 62, 56); win(762, 288, 44, 56); el(q, 672, 192, 26, 26, '#fff6e6', INK, 2); el(q, 672, 192, 20, 20, lg(q, 0, 172, 0, 212, lit), 'rgba(20,18,30,.7)', 1.4); rc(q, 670.6, 172, 2.8, 40, '#fff6e6'); rc(q, 652, 190.6, 40, 2.8, '#fff6e6');
      /* 현관: 처마 · 문 · 계단 · 등 */ rr(q, 640, 300, 74, 108, 3, '#fff6e6', INK, 2); rr(q, 647, 306, 60, 102, 2, lg(q, 647, 0, 707, 0, ['#c2603e', '#8f3d28']), INK, 1.8); rr(q, 656, 316, 42, 30, 2, on ? lg(q, 0, 316, 0, 346, ['#fff4c4', '#ffcb6c']) : '#4a5a86', INK, 1.4); rc(q, 675.6, 316, 2.8, 30, '#8f3d28'); for (const y of [354, 380]) rr(q, 656, y, 42, 19, 2, null, 'rgba(50,16,8,.5)', 1.8); el(q, 699, 366, 3, 3, '#ffd36b', INK, 1); pg(q, [[626, 296], [642, 268], [712, 268], [728, 296]], lg(q, 0, 268, 0, 296, [sh(rf, 1.15), sh(rf, .78)]), INK, 2.2); rr(q, 634, 404, 86, 9, 2, '#d8c8b4', INK, 1.6); rr(q, 626, 412, 102, 10, 2, '#c4b29c', INK, 1.6);
      rr(q, 724, 316, 13, 20, 3, on ? lg(q, 0, 316, 0, 336, ['#fffbe0', '#ffd87a']) : '#7a7f92', INK, 1.6); rr(q, 721, 311, 19, 6, 2, '#33313d', INK, 1.2);
      /* 나무 · 울타리 · 우편함 */ const T0 = (x, y, rad, cs) => { rc(q, x - 6, y - 50, 12, 50, '#6a4428'); rc(q, x - 6, y - 50, 4, 50, '#8a6038'); for (const [a, b, c2] of [[0, -78, 1], [-.62, -58, .7], [.62, -58, .72], [-.32, -98, .7], [.36, -96, .66]]) el(q, x + a * rad, y + b, rad * c2 * .8 + 2, rad * c2 * .72 + 2, INK); for (const [a, b, c2] of [[0, -78, 1], [-.62, -58, .7], [.62, -58, .72], [-.32, -98, .7], [.36, -96, .66]]) el(q, x + a * rad, y + b, rad * c2 * .8, rad * c2 * .72, rg(q, x + a * rad - rad * .3, y + b - rad * .4, 2, rad * c2, [cs[2], cs[1], cs[0]])); }; T0(478, 410, 42, snow ? ['#9fb4cc', '#dfe9f4', '#ffffff'] : TC[MAP.id === 'I' ? 'maple' : 'green'].map(v => HNIGHT ? sh(v, .72) : v));
      for (let x = 0; x < 440; x += 24) pg(q, [[x, 432], [x, 402], [x + 8, 393], [x + 16, 402], [x + 16, 432]], HNIGHT ? '#b9b4c8' : '#fff8ea', INK, 1.5); for (const y of [408, 422]) rc(q, 0, y, 436, 4, HNIGHT ? '#a09ab4' : '#e8dcc4');
      /* 찻길 */ const rd = CF.road; rc(q, 0, GY, W2, 12, lg(q, 0, GY, 0, GY + 12, [sh(CF.curb, 1.05), sh(CF.curb, .66)])); for (let x = 0; x < W2; x += 42) rc(q, x, GY, 1.6, 12, 'rgba(20,16,30,.4)'); rc(q, 0, GY + 12, W2, 100, lg(q, 0, GY + 12, 0, 548, [sh(rd, .72), rd, sh(rd, 1.1)])); for (let i = 0; i < 900; i++) rc(q, r() * W2, GY + 14 + r() * 96, 1 + r() * 2, 1, i % 2 ? sh(rd, .8) : sh(rd, 1.16)); for (let x = -20; x < W2; x += 92) pg(q, [[x, 540], [x + 50, 540], [x + 48, 546], [x - 3, 546]], CF.dash); if (snow) for (let i = 0; i < 60; i++) el(q, r() * W2, GY + 16 + r() * 90, 6 + r() * 20, 1.6 + r() * 2, 'rgba(240,246,253,.4)');
      if (HNIGHT || CF.wet) rc(q, 0, 0, W2, 548, on ? 'rgba(16,14,50,.12)' : 'rgba(12,12,46,.34)'); return k; };
    const sideCar = () => spr(260, 124, 130, 104, q => { el(q, 4, 1, 118, 8, 'rgba(4,4,14,.5)'); const B = () => { q.beginPath(); q.moveTo(-113, -22); q.lineTo(-113, -44); q.quadraticCurveTo(-112, -54, -98, -56); q.lineTo(-74, -58); q.quadraticCurveTo(-54, -88, -30, -91); q.lineTo(12, -91); q.quadraticCurveTo(32, -90, 58, -60); q.lineTo(94, -54); q.quadraticCurveTo(114, -49, 115, -34); q.lineTo(115, -20); q.quadraticCurveTo(114, -13, 104, -13); q.lineTo(-103, -13); q.quadraticCurveTo(-113, -13, -113, -22); q.closePath(); }; B(); q.fillStyle = lg(q, 0, -92, 0, -12, [[0, '#ffffff'], [.42, '#f1f5fa'], [.7, '#d3dce8'], [1, '#8f9cb0']]); q.fill(); q.save(); q.clip(); for (const [y, hh] of [[-52, 6], [-43.5, 2.6]]) rc(q, -116, y, 234, hh, lg(q, 0, y, 0, y + hh, ['#3a90f2', '#1c55b0'])); rc(q, -116, -20, 234, 8, '#454a5a'); pg(q, [[-116, -57], [116, -57], [116, -54.4], [-116, -54.4]], 'rgba(255,255,255,.8)'); q.restore(); B(); q.strokeStyle = INK; q.lineWidth = 2.8; q.stroke();
      const gl = lg(q, 0, -86, 0, -58, ['#7fb0dc', '#2a4468', '#1a2844']); for (const P of [[[-60, -60], [-36, -84], [-14, -84], [-14, -60]], [[-7, -84], [11, -84], [22, -78], [40, -60], [-7, -60]]]) { pg(q, P, gl, INK, 2); } pg(q, [[-42, -62], [-26, -82], [-20, -82], [-34, -62]], 'rgba(255,255,255,.3)'); pg(q, [[4, -62], [14, -82], [18, -80], [12, -62]], 'rgba(255,255,255,.3)');
      ln(q, [[-10.5, -60], [-10.5, -16]], 'rgba(20,18,30,.5)', 1.8); ln(q, [[42, -58], [40, -26], [34, -16]], 'rgba(20,18,30,.4)', 1.6); for (const x of [-28, 22]) rr(q, x, -39, 13, 3.6, 1.8, '#aeb8c8', INK, 1); rr(q, 34, -68, 12, 9, 3, '#f1f5fa', INK, 1.6); rr(q, 102, -47, 12, 11, 4, lg(q, 0, -47, 0, -36, ['#fffbe0', '#ffd76a']), INK, 1.6); rr(q, -113, -48, 8, 13, 2.4, lg(q, 0, -48, 0, -35, ['#ff7a62', '#c81e28']), INK, 1.5); rr(q, 106, -28, 11, 9, 3, '#8d97a8', INK, 1.4); rr(q, -116, -28, 11, 9, 3, '#8d97a8', INK, 1.4); tx(q, '지력상사', 15, -28, 13, '#1c4a96', 'center', 900); for (const x of [-68, 70]) { q.beginPath(); q.arc(x, -17, 23, Math.PI, 0); q.closePath(); q.fillStyle = '#17161e'; q.fill(); } });
    const wheelS = () => spr(44, 44, 22, 22, q => { el(q, 0, 0, 19, 19, '#1b1a22', INK, 2); el(q, 0, 0, 12.4, 12.4, lg(q, -10, -10, 10, 10, ['#f4f7fb', '#8d97a8']), INK, 1.4); for (let i = 0; i < 5; i++) { const a = i * TAU / 5; pg(q, [[Math.cos(a - .3) * 4, Math.sin(a - .3) * 4], [Math.cos(a - .22) * 11, Math.sin(a - .22) * 11], [Math.cos(a + .22) * 11, Math.sin(a + .22) * 11], [Math.cos(a + .3) * 4, Math.sin(a + .3) * 4]], '#4a5060'); } el(q, 0, 0, 3.4, 3.4, '#2f86ea', INK, 1); });
    /* 카드 바탕 */
    const paper = (w, hh, c0, c1, title, sub) => { const [k, q] = FXL.mk(w + 16, hh + 18); q.translate(5, 4); rr(q, 4, 7, w, hh, 14, 'rgba(0,0,0,.42)'); rr(q, 0, 0, w, hh, 14, '#fffaf0', '#22203a', 3); q.save(); q.beginPath(); q.roundRect(1.5, 1.5, w - 3, hh - 3, 12.6); q.clip(); rc(q, 0, 0, w, 46, lg(q, 0, 0, 0, 46, [c0, c1])); rc(q, 0, 2, w, 2, 'rgba(255,255,255,.4)'); rc(q, 0, 46, w, 3, 'rgba(20,20,50,.2)'); q.restore(); tx(q, title, 17, 25.4, 21, 'rgba(0,0,0,.3)', 'left', 900); tx(q, title, 16, 24, 21, '#fff', 'left', 900); if (sub) tx(q, sub, w - 16, 25, 12.5, 'rgba(255,255,255,.96)', 'right', 800); return { k, q, w: k.width / 2, h: k.height / 2, W: w, H: hh }; };
    const stat = (q, x, y, w, lab, val, col) => { tx(q, lab, x + w / 2, y, 12, '#6d6a82', 'center', 700); let p = 21; TF(q, p, 900); while (p > 12 && q.measureText(val).width > w - 8) TF(q, --p, 900); tx(q, val, x + w / 2, y + 22, p, col, 'center', 900); };
    const homeIco = (q, x, y, s) => { pg(q, [[x - 9 * s, y], [x - 9 * s, y - 9 * s], [x + 9 * s, y - 9 * s], [x + 9 * s, y]], '#fff0cc', INK, 1.4); pg(q, [[x - 12 * s, y - 8 * s], [x, y - 19 * s], [x + 12 * s, y - 8 * s]], '#e8553c', INK, 1.4); rc(q, x - 2.4 * s, y - 7 * s, 5 * s, 7 * s, '#9a5030'); }, coIco = (q, x, y, s) => { rr(q, x - 8 * s, y - 21 * s, 16 * s, 21 * s, 1.5, '#5a7ac0', INK, 1.4); for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) rc(q, x - 5 * s + j * 6 * s, y - 18 * s + i * 6 * s, 4 * s, 3.4 * s, '#ffe08a'); };
    /* 지나온 길: 네 차선 위에 실제로 달린 줄 · 아슬아슬했던 자리 */
    const routeStrip = (q, x, y, w, hh, u) => { rr(q, x - 2, y - 2, w + 4, hh + 4, 6, '#22203a'); q.save(); q.beginPath(); q.roundRect(x, y, w, hh, 4); q.clip(); rc(q, x, y, w, hh, lg(q, 0, y, 0, y + hh, ['#565163', '#474253'])); q.setLineDash([9, 7]); for (let i = 1; i < 4; i++) ln(q, [[x, y + hh * i / 4], [x + w, y + hh * i / 4]], 'rgba(255,214,110,.75)', 1.4); q.setLineDash([]); for (let i = 1; i < 4; i++) rc(q, x + w * i / 4 - 1, y, 2, hh, 'rgba(110,232,170,.6)'); const X = v => x + 6 + (w - 12) * v, Y = v => y + hh * ((v - D.RX0) / (D.LW * 4)), P = WAYP.filter(p => p[0] <= u).map(p => [X(p[0]), Y(p[1])]); if (P.length > 1) { q.lineJoin = q.lineCap = 'round'; ln(q, P, 'rgba(10,10,24,.6)', 7); ln(q, P, '#fff', 4.6); ln(q, P, '#3a90f2', 2.8); } for (const n of NEARS) { q.save(); q.translate(X(n.u), Y(n.x)); q.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 3.6 : 8; q.lineTo(Math.cos(a) * r, Math.sin(a) * r); } q.closePath(); q.fillStyle = '#ffd34a'; q.fill(); q.strokeStyle = '#6a3a08'; q.lineWidth = 1.3; q.stroke(); q.restore(); } q.restore(); return P[P.length - 1]; };
    const realSec = () => c.elapsed() / 1000, shortName = MAP.name.replace(/\s*\(.*\)/, '');
    const winCard = () => { const C0 = paper(384, 316, '#28c47a', '#0c8450', '퇴근 완료!', `운전 ${WHO}`), q = C0.q, Y = 74; stat(q, 8, Y, 122, '걸린 시간', `${realSec().toFixed(1)}초`, '#1b4fa8'); stat(q, 131, Y, 122, '아슬아슬', `${nearN}번`, nearN ? '#d0472a' : '#2a7a52'); stat(q, 254, Y, 122, '차선 변경', `${presses}번`, '#6a3cb0'); for (const x of [131, 254]) rc(q, x - .5, Y - 8, 1.2, 44, '#dcd4c4');
      tx(q, '지나온 길', 18, 134, 13, '#4a465e', 'left', 900); tx(q, shortName, 366, 134, 12.5, '#8a8598', 'right', 700); coIco(q, 26, 206, 1.05); homeIco(q, 357, 205, 1.05); routeStrip(q, 46, 150, 290, 76, 1); for (const [i, s] of [[1, '3km'], [2, '2km'], [3, '1km']]) tx(q, s, 46 + 290 * i / 4, 240, 11.5, '#6d6a82', 'center', 700); tx(q, '회사', 26, 222, 11.5, '#6d6a82', 'center', 800); tx(q, '집', 357, 222, 11.5, '#6d6a82', 'center', 800);
      const t0 = nearN >= 5 ? '골목길의 전설' : nearN >= 3 ? '바람을 가르는 사원' : nearN >= 1 ? '재빠른 운전대' : '무사고 모범 운전'; rr(q, 14, 258, 356, 42, 10, '#fff0c4', '#e0b04a', 1.6); tx(q, '오늘의 칭호', 28, 279.6, 12.5, '#8a6420', 'left', 800); tx(q, t0, 356, 279.6, 17, '#7a3a08', 'right', 900); return C0; };
    /* 부딪힌 순간의 네 차선 약도: 실제 자리 · 실제 크기 비율. 비어 있던 차선은 초록 칸 */
    const freeLanes = o => { const cl = [0, 1, 2, 3].map(l => { let m = 999; for (const q of OBJ) { if (!D.solid(q) || q.l !== l) continue; const y = D.yTop(q, car.t, relax), b = y + D.hitOf(q).H; if (y > HY + 36) continue; m = Math.min(m, b > HY - 2 ? 0 : HY - b); } return m; }), F0 = cl.map((m, l) => l !== o.l && m >= 58 ? l : -1).filter(l => l >= 0); if (F0.length) return { l: F0, sure: 1 }; let b = -1; cl.forEach((m, l) => { if (l !== o.l && m > 0 && (b < 0 || m > cl[b])) b = l; }); return { l: b < 0 ? [] : [b], sure: 0 }; };
    /* 까닭 문구: 기본 문구 그대로. 차선을 바꾸다 옆면이 닿았거나 바리케이드가 아닌 공사 시설이면 그림과 맞게 */
    const whyOf = (o, hit) => { const s = D.failText(o); return hit === 'veh' && o.v != null && crashBody !== 'front' ? s.replace(/^.*/, '차선을 바꾸다 옆 차와 부딪혔습니다.') : hit === 'bar' && D.OBS[o.o].id !== 'barricade' ? s.replace(/^.*/, '공사 시설에 부딪혔습니다.') : s; };
    const laneWord = L => L.map(l => l + 1).join(' · ') + '차선';
    const HITW = { veh: '앞차와 부딪힘', heavy: '큰 차와 부딪힘', cone: '콘과 부딪힘', bar: '공사 시설과 부딪힘', hole: '구덩이에 빠짐', box: '떨어진 물건과 부딪힘', snow: '눈더미와 부딪힘' };
    const failCard = (o, F0) => { const isV = o.v != null, kind = isV ? (D.VEH[o.v].heavy ? 'heavy' : 'veh') : D.OBS[o.o].hit, C0 = paper(322, 384, '#f0604a', '#a8201e', isV && kind === 'veh' && crashBody !== 'front' ? '옆 차와 부딪힘' : HITW[kind] || HITW.box, ''), q = C0.q, k = 1.06, dx = 57, dy = 62, dw = 208, dh = 212, y0 = HY - 142; rr(q, dx - 5, dy - 5, dw + 10, dh + 10, 6, '#22203a'); q.save(); q.beginPath(); q.rect(dx, dy, dw, dh); q.clip(); rc(q, dx, dy, dw, dh, '#55505f');
      for (const l of F0.l) { rc(q, dx + l * 52, dy, 52, dh, 'rgba(60,214,130,.42)'); for (let y = -60; y < dh; y += 22) pg(q, [[dx + l * 52, dy + y + 52], [dx + l * 52 + 52, dy + y], [dx + l * 52 + 52, dy + y + 9], [dx + l * 52, dy + y + 61]], 'rgba(120,255,180,.16)'); } q.setLineDash([14, 14]); for (let i = 1; i < 4; i++) ln(q, [[dx + i * 52, dy], [dx + i * 52, dy + dh]], '#ffcf5e', 2.4); q.setLineDash([]); const s = 52 / 96; for (const p of OBJ) { const y = D.yTop(p, car.t, relax), S1 = p.v != null ? VS[p.v] : OS[p.o]; if (y > HY + 60 || y < y0 - 90 || !D.solid(p) && p.id < 0) continue; q.drawImage(S1.k, dx + ((D.LX(p.l) - D.RX0) * 2 - S1.ax) * s, dy + ((y - y0) * 2 - S1.ay) * s, S1.w * s, S1.h * s); if (p === o) rr(q, dx + (D.LX(p.l) - D.RX0 - D.hitOf(p).W / 2) * 2 * s - 3, dy + (y - y0) * 2 * s - 3, D.hitOf(p).W * 2 * s + 6, D.hitOf(p).H * 2 * s + 6, 4, null, '#ff4a3a', 3); }
      const H0 = HEROS[crashBody], hx = dx + (car.x - D.RX0) * 2 * s, hy = dy + (HY - y0) * 2 * s; q.drawImage(H0.k, hx - H0.ax * s, hy - H0.ay * s, H0.w * s, H0.h * s); rr(q, hx - 15, hy - 3, 30, 45, 5, null, '#4aa8ff', 3); const bx = Math.max(dx + 13, Math.min(dx + dw - 13, hx + (crashBody === 'sideL' ? -13 : crashBody === 'sideR' ? 13 : 0))), by = crashBody === 'front' ? hy : hy + 16; q.translate(bx, by); q.beginPath(); for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8, r = i % 2 ? 6 : 14; q.lineTo(Math.cos(a) * r, Math.sin(a) * r); } q.closePath(); q.fillStyle = '#ffe04a'; q.fill(); q.strokeStyle = '#d0301e'; q.lineWidth = 2; q.stroke(); q.restore();
      for (let l = 0; l < 4; l++) tx(q, `${l + 1}차선`, dx + 26 + l * 52, dy + dh + 16, 12, F0.l.includes(l) ? '#0f8a4c' : '#6d6a82', 'center', 900);
      const Y = dy + dh + 38; rr(q, 14, Y, 294, 32, 8, F0.l.length ? '#dcf8e6' : '#f0ece2', F0.l.length ? '#4cc886' : '#c8c0b0', 1.6); tx(q, F0.l.length ? (F0.sure ? '비어 있던 차선' : '그나마 덜 막힌 차선') : '한 박자 먼저 옮겨야 했어요', F0.l.length ? 26 : 161, Y + 16.6, 13, '#2a5a42', F0.l.length ? 'left' : 'center', 800); if (F0.l.length) tx(q, laneWord(F0.l), 296, Y + 16.6, 17, '#0c7a42', 'right', 900);
      for (const [x, cl, t1] of [[24, '#4aa8ff', '내 차'], [86, '#ff4a3a', isV ? D.VEH[o.v].name : D.OBS[o.o].name]]) { rr(q, x, Y + 43, 12, 12, 3, null, cl, 3); tx(q, t1, x + 18, Y + 49.6, 12, '#4a465e', 'left', 800); } tx(q, `집까지 ${kmS(kmLeft())}`, 306, Y + 49.6, 12, '#8a8598', 'right', 800); return C0; };
    const lateCard = () => { const C0 = paper(384, 268, '#6276c0', '#33407e', '퇴근 시간 초과', `운전 ${WHO}`), q = C0.q, u = cl1(S / FIN), X = 46 + 290 * u; tx(q, '집까지 남은 거리', 192, 72, 13, '#6d6a82', 'center', 700); tx(q, kmS(kmLeft()), 192, 100, 30, '#33407e', 'center', 900); coIco(q, 26, 192, 1.05); homeIco(q, 357, 191, 1.05); routeStrip(q, 46, 136, 290, 76, u); rr(q, X, 136, Math.max(0, 336 - X), 76, 0, 'rgba(20,18,40,.62)'); for (let x = X + 12; x < 330; x += 16) rc(q, x, 172, 8, 4, 'rgba(255,255,255,.55)'); rc(q, X - 1.5, 132, 3, 84, '#ff5a4a'); tx(q, '회사', 26, 208, 11.5, '#6d6a82', 'center', 800); tx(q, '집', 357, 208, 11.5, '#6d6a82', 'center', 800); tx(q, '정차', Math.max(62, Math.min(320, X)), 226, 12.5, '#d0372a', 'center', 900); tx(q, '남은 시간이 0초가 되기 전에 도착해야 해요', 192, 248, 12.5, '#4a465e', 'center', 700); return C0; };
    /* 말풍선(꼬리는 아래 가운데) */
    const BUB = {}, bubble = (s, x, y, z) => { const b = BUB[s] || (BUB[s] = (() => { const [, m] = FXL.mk(4, 4); TF(m, 15, 900); const w = m.measureText(s).width + 30; return spr(w + 12, 54, w / 2 + 6, 50, q => { q.beginPath(); q.roundRect(-w / 2, -46, w, 34, 11); q.fillStyle = '#fff'; q.strokeStyle = INK; q.lineWidth = 2.4; q.stroke(); q.fill(); pg(q, [[-7, -13.4], [7, -13.4], [0, -2]], '#fff'); ln(q, [[-7, -12.4], [0, -2], [7, -12.4]], INK, 2.2); rc(q, -6, -15, 12, 3, '#fff'); tx(q, s, 0, -28.4, 15, '#2a2438', 'center', 900); }); })()); z = z == null ? 1 : z; g.drawImage(b.k, x - b.ax * z, y - b.ay * z, b.w * z, b.h * z); };

    /* ---------- 끝내기(콜백 한 번) ---------- */
    let card = null, home = null, freeL = null, lastWhy = '', nearN = 0, chain = 0, lastNearT = -9, presses = 0, goldT = 0, hitX = 0, hitY = 0, sw = null, nl = null, parked = 0, porch = 0; const WAYP = [], NEARS = [], lastIn = [-9, -9, -9, -9];
    const pick2 = a => a[Math.floor(rnd() * a.length)];
    const closeUI = () => { toast = null; root.classList.add('kkw-fin'); };
    const finishWin = () => {
      if (ended) return; ended = true; phase = 'arrive'; result = 'win'; endT = rt; c.pause(true); arriveS = S; arriveV = sNow; arriveMsg = KK_ARRIVE[Math.floor(rnd() * KK_ARRIVE.length)];
      play('arrive'); play('win'); fbSeen.add(arriveMsg); blinkDir = ''; closeUI();
      if (!RM) FXL.confetti(416, 330, 46, 360, 220); FXL.ring(car.x * 2, HY * 2 + 30, 130, 'gold', 9, .5); FXL.flare(car.x * 2, HY * 2 + 30, 150, 'gold', .4, .8); bigL('도착!', 416, 250, 3, .6);
      c.after(2900, () => { cbN++; c.win(); });
    };
    const finishFail = (o) => {
      if (ended) return; ended = true; phase = 'crash'; result = 'crash'; endT = rt; c.pause(true); crashBy = o;
      const ox = D.LX(o.l), dx = ox - car.x; crashBody = Math.abs(dx) < 10 ? 'front' : dx < 0 ? 'sideL' : 'sideR'; bakeHero(crashBody);
      const isV = o.v != null, hit = isV ? (D.VEH[o.v].heavy ? 'heavy' : 'veh') : D.OBS[o.o].hit;
      shake = hit === 'heavy' ? .55 : .35; flash = .3; redT = .7; engineStop(); play('stop'); closeUI();
      if (isV) play('crashCar'); else if (hit === 'cone') play('crashCone'); else if (hit === 'bar') play('crashBar'); else play('crashCar'); play('airbag');
      const X = hitX = car.x * 2 + (crashBody === 'sideL' ? -20 : crashBody === 'sideR' ? 20 : 0), Y = hitY = crashBody === 'front' ? HY * 2 + 4 : HY * 2 + 32;
      FXL.clear(); FXL.ring(X, Y, 150, 'white', 11, .5); FXL.ring(X, Y, 96, 'orange', 7, .62); FXL.flare(X, Y, 130, 'orange', .3, .9); FXL.burst(X, Y, 30, { c: ['orange', 'gold', 'white'], sp: 330, g: 380, life: .6, s: 3.4 }); FXL.burst(X, Y, 18, { k: 'shard', c: ['#dff2ff', '#b8dcf4', '#ffffff'], sp: 250, g: 420, life: 1, s: 5.4 });
      if (hit === 'cone') FXL.burst(ox * 2, Y - 8, 14, { k: 'chip', c: ['#f26a24', '#ff9a52', '#fff'], sp: 240, g: 420, life: .9, s: 5 }); if (hit === 'bar') FXL.burst(ox * 2, Y - 6, 14, { k: 'chip', c: ['#ffd042', '#23202a'], sp: 230, g: 420, life: .9, s: 5 }); if (hit === 'box') FXL.burst(ox * 2, Y - 6, 14, { k: 'chip', c: ['#dda766', '#8a5a2e'], sp: 230, g: 420, life: .9, s: 5 }); if (hit === 'snow') for (let i = 0; i < 16; i++) puff(PO2, 'snow', ox * 2 + (rnd() - .5) * 50, Y, (rnd() - .5) * 180, -rnd() * 120, 18, .9, .9); if (hit === 'hole') for (let i = 0; i < 10; i++) puff(PO2, 'dust', X + (rnd() - .5) * 40, Y, (rnd() - .5) * 120, -rnd() * 70, 14, .8, .7);
      for (let i = 0; i < 7; i++) puff(PO2, 'white', X + (rnd() - .5) * 24, Y, (rnd() - .5) * 90, -20 - rnd() * 50, 13, .7, .6);
      fbSeen.add(pick2(['쾅!', '앗!', '부딪혔다!'])); bigL('쾅!', Math.max(270, Math.min(562, X)), Y - 86, 2, .7);
      freeL = freeLanes(o); lastWhy = whyOf(o, hit).replace(/\)$/, freeL.l.length ? ` · ${freeL.sure ? '비어 있던 차선' : '덜 막힌 차선'}: ${laneWord(freeL.l)})` : ')'); c.after(120, () => { card = Object.assign(failCard(o, freeL), { t: .5, x: car.x < 208 ? 672 : 180, y: 280 }); });
      c.after(350, () => play('fail'));
      c.after(2700, () => { cbN++; c.fail(lastWhy); });
    };
    /* 제한 시간이 먼저 끝남(돌발 상황으로 시간이 깎였을 때만 생김) — 공통 시간 초과 대신 이유를 보여 줌 */
    const finishLate = () => {
      if (ended) return; ended = true; phase = 'late'; result = 'late'; endT = rt; c.pause(true); arriveV = sNow; engineStop(); play('stop'); closeUI(); FXL.clear();
      lastWhy = `퇴근 시간 초과! 집까지 ${kmS(kmLeft())}를 남기고 멈췄습니다.`; bigL('시간 끝!', 416, 250, 1, .62); c.after(120, () => { card = Object.assign(lateCard(), { t: .6, x: car.x < 208 ? 640 : 212, y: 236 }); }); c.after(350, () => play('fail'));
      c.after(2600, () => { cbN++; c.fail(lastWhy); });
    };

    /* ---------- 아슬아슬: 옆을 바짝 스치거나 막 비켜난 차선의 차 · 물건이 지나감(점수 아님, 연출만) ---------- */
    const NLB = {}, nearLabel = (n, lv, z) => { const s = z || 27, [, m] = FXL.mk(4, 4); TF(m, s, 900); const w = m.measureText(n).width + 14; return spr(w, s * 1.56, w / 2, s * .78, q => tx(q, n, 0, 1, s, lg(q, 0, -s * .52, 0, s * .52, [['#ffffff', '#a8dcff'], ['#fff0c8', '#ff8a34'], ['#fffbe0', '#ffc22e']][lv - 1]), 'center', 900, 'rgba(20,16,28,.95)')); }, bigL = (n, x, y, lv, L) => { nl = { b: nearLabel(n, lv, 50), x, y, t: 0, L, big: 1 }; };
    const nearFx = (o, y) => {
      chain = car.t - lastNearT < 4 ? chain + 1 : 1; lastNearT = car.t; nearN++; NEARS.push({ u: Math.min(1, S / FIN), x: car.x }); const lv = Math.min(3, chain), s = D.LX(o.l) < car.x ? -1 : 1, X = car.x * 2 + s * 26, Y = HY * 2 + 40; play('near', lv); if (lv === 3) goldT = 2.2; sw = { lv, s, t: 0 };
      { const n = lv === 3 ? `휙! ×${chain}` : lv === 2 ? '휙휙!' : '휙!', b = NLB[n] || (NLB[n] = nearLabel(n, lv)); nl = { b, x: Math.max(236 + b.w / 2, Math.min(596 - b.w / 2, car.x * 2 + s * (42 + b.w / 2))), t: 0 }; }
      FXL.burst(X, Y, lv === 1 ? 12 : 16, { c: lv === 1 ? ['ice', 'white'] : lv === 2 ? ['orange', 'red', 'gold'] : ['gold', 'white'], ang: Math.PI / 2, spread: .42, sp: 340, g: 0, life: .42, s: 2.8, h: 50 }); if (lv >= 2) { FXL.burst(X, Y - 20, 8, { k: 'glow', c: lv === 2 ? 'orange' : 'gold', ang: Math.PI / 2, spread: .7, sp: 150, g: 40, life: .5, s: 6 }); FXL.flare(X, Y, 46, lv === 2 ? 'orange' : 'gold', .24, .7); } if (lv === 3) { FXL.burst(X, Y, 8, { k: 'star', c: 'gold', sp: 150, g: 60, life: .8, s: 8 }); FXL.ring(car.x * 2, HY * 2 + 36, 62, 'gold', 5, .4); } FXL.ring(104, 65, 90, lv === 1 ? 'ice' : lv === 2 ? 'orange' : 'gold', 3, .3);
    };
    const nearStep = () => { for (let l = 0; l < 4; l++) if (Math.abs(car.x - D.LX(l)) < 20) lastIn[l] = car.t;
      for (const o of OBJ) { if (o.nr || !D.solid(o)) continue; const y = D.yTop(o, car.t, relax), H0 = D.hitOf(o).H, W0 = D.hitOf(o).W; if (y + H0 < HY + 2) continue; if (y > HY + 36) { o.nr = 1; continue; } if (o.t9 == null) { o.t9 = car.t - lastIn[o.l]; o.gp = 99; } o.gp = Math.min(o.gp, Math.abs(car.x - D.LX(o.l)) - W0 / 2 - 9); if (y + H0 / 2 > HY + 18 || y > HY + 14) { o.nr = 1; if (o.gp < 13 || o.t9 < .3) nearFx(o, y); } } };

"""),
(r"""      if (!ok) return false;
""", r"""      if (!ok) { if (d) { edgeT = .2; play('bump'); } return false; }
      presses++; lastPressR = rt; FXL.burst(car.x * 2 - d * 18, HY * 2 + 60, 7, { c: NT ? ['red', 'orange'] : 'white', ang: Math.PI / 2 + d * .3, spread: .3, sp: 210, g: 0, life: .3, s: 2.2 });
"""),
(r"""used: [...A.USED]""", r"""used: [...USED], driver: WHO, setupMs, near: nearN, chain, presses, why: lastWhy, free: freeL && freeL.l"""),
(r"""parts: PT.length""", r"""parts: FXL.P.length + PU.length + PO2.length"""),
(r"""        course: () => C,
""", r"""        course: () => C,
        st: () => ({ st: !ended ? 'play' : result === 'win' ? 'won' : 'fail', t: car.t, endT: ended ? rt - endT : 0, ready: true, map: mi, lane: car.lane, near: nearN, limit: c.limit, el: c.elapsed() }),
        press: d => press(d),
        /* 검수용: 아슬아슬 단계 그림(판정과 무관) */
        nearShow: lv => { chain = lv - 1; lastNearT = lv > 1 ? car.t : -9; nearFx({ l: car.lane > 1 ? 0 : 3 }); },
"""),
(r"""(cv2.cbs || (cv2.cbs = [])).push(i.cb);
""", r"""(cv2.cbs || (cv2.cbs = [])).push(i.cb);
        window.__kickLast = { st: !ended ? 'none' : result === 'win' ? 'won' : 'fail', map: mi, why: result === 'win' ? '' : lastWhy, t: +(c.elapsed() / 1000).toFixed(2), gt: +car.t.toFixed(3), near: nearN, driver: WHO, kind: result, free: freeL && freeL.l };
"""),
(r"""    say('출발!', '#FFE8AE', .9);

    /* ---------- 그리기 도우미 ---------- */
    const glow = (x, y, r, col, a) => { const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, col.replace('A', a)); gr.addColorStop(1, col.replace('A', 0)); g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2); };
    const NIGHT = WX === 'NIGHT' || MAP.id === 'H', DARK = NIGHT || WX === 'RAIN';
    const beam = (x, y, len, w0, w1, a) => { const gr = g.createLinearGradient(0, y, 0, y - len); gr.addColorStop(0, `rgba(255,240,180,${a})`); gr.addColorStop(1, 'rgba(255,240,180,0)'); g.fillStyle = gr; g.beginPath(); g.moveTo(x - w0 / 2, y); g.lineTo(x + w0 / 2, y); g.lineTo(x + w1 / 2, y - len); g.lineTo(x - w1 / 2, y - len); g.closePath(); g.fill(); };
    const lampOn = (a) => { const k = rt * 1.6 - ((a.x * 13 + a.y * 7) % 100) / 100 * .9; return k > 1 ? 1 : k > 0 ? (Math.floor(rt * 18 + a.x) % 3 ? 1 : .3) : 0; };
    function drawSide(SD, x0, S2) {
      const sy = DTOP - HY - S2; g.drawImage(SD.cv, 0, Math.max(0, Math.round(sy)), SD.w, VIEW, x0, Math.round(Math.max(0, sy) - sy), SD.w, VIEW);
      for (const t of SD.texts) { const y = rowY(t.row, S2); if (y < -6 || y > VIEW + 6) continue; txt(t.s, x0 + t.x, y, t.sz, t.c, 'center'); }
    }
    function sideAnims(SD, x0, S2, pass) {
      for (const a of SD.anims) {
        if (a.k === 'river') { if (pass) continue; envSeen.add('강물'); for (let i = 0; i < 26; i++) { const yy = ((i * 37 + rt * 14) % (VIEW + 20)) - 10, xx = x0 + a.x + 4 + (i * 23) % (a.w - 10); R(g, xx, yy, 5, 1, i % 3 ? 'rgba(140,180,230,.45)' : 'rgba(255,220,160,.5)'); }
          if (WX === 'SUNSET') { envSeen.add('노을 반사'); for (let y = 0; y < VIEW; y += 3) { const w2 = 8 + Math.sin(y * .3 + rt * 3) * 4; R(g, x0 + a.x + a.w / 2 - w2 / 2, y, w2, 1, 'rgba(255,170,90,.35)'); } } envSeen.add('반짝임'); if (Math.floor(rt * 5) % 2) px(g, x0 + a.x + 10 + (Math.floor(rt * 7) * 17) % (a.w - 14), (Math.floor(rt * 5) * 53) % VIEW, '#FFF6D8'); continue; }
        const y = rowY(a.y, S2); if (y < -30 || y > VIEW + 30) continue; const x = x0 + a.x;
        if (pass === 0) {
          if (a.k === 'signal') { envSeen.add('신호등'); const ph = Math.floor((rt + a.ph) / 1.6) % 3; R(g, x - 1, y + [0, 3, 6][ph], 3, 2, ['#FF4A3A', '#FFC24A', '#4AE87A'][ph]); }
          else if (a.k === 'ad') { envSeen.add('정류장 광고'); const ph = Math.floor((rt + a.ph) / 1.2) % 3; R(g, x, y, 5, 4, ['#2F6FD6', '#E8622A', '#3E9A4A'][ph]); px(g, x + 2, y + 1, '#FFF'); }
          else if (a.k === 'window') { envSeen.add('창문 조명'); const r = A.rng(a.seed + Math.floor((rt + a.ph) / 2.2)); for (let i = 0; i < 2; i++) { const xx = x - a.w / 2 + 3 + Math.floor(r() * (a.w / 6)) * 6, yy = y - a.h * .55 + Math.floor(r() * (a.h * .4 / 7)) * 7; if (yy < y - 10) R(g, xx, yy, 3, 3, r() < .5 ? '#FFE19A' : '#2E3A52'); } }
          else if (a.k === 'warn') { envSeen.add('공사 경고등'); if (Math.floor((rt + a.ph) * 3) % 2) { R(g, x - 2, y - 1, 4, 2, '#FFD061'); } }
          else if (a.k === 'beacon') { envSeen.add('공사 차량 경고등'); if (Math.floor((rt + a.ph) * 4) % 2) R(g, x, y, 3, 2, '#FFD061'); }
          else if (a.k === 'leaf') { envSeen.add('잎'); const k2 = ((rt + a.ph) % 3) / 3; if (k2 < .7) px(g, x - 6 + Math.round(Math.sin(rt * 3 + a.ph) * 4), y + Math.round(k2 * 16), a.col); envSeen.add('나무 · 가로등 이동'); }
          else if (a.k === 'flower') { envSeen.add('꽃'); const o = Math.round(Math.sin(rt * 4 + a.ph)); px(g, x - 3 + o, y - 1, '#F07A9A'); px(g, x + 3 - o, y, '#FFD061'); }
          else if (a.k === 'fountain') { for (let i = 0; i < 5; i++) { const k2 = ((rt * 2 + i * .2) % 1); px(g, x - 3 + i * 1.5, y - Math.round(Math.sin(k2 * Math.PI) * 6), '#BFE4FF'); } }
          else if (a.k === 'ripple') { envSeen.add('웅덩이 잔물결'); const k2 = (rt + a.ph) % 1.2; if (k2 < .8) { const rr = Math.round(2 + k2 * 6); R(g, x - rr, y, rr * 2, 1, 'rgba(200,230,255,.5)'); } }
          else if (a.k === 'bill') { envSeen.add('광고판'); const k2 = ((rt * 10 + a.ph * 10) % (a.w + 60)); R(g, x - a.w / 2, y - 3, a.w, 7, '#1E1A22'); g.save(); g.beginPath(); g.rect(x - a.w / 2, y - 3, a.w, 7); g.clip(); txt('오늘도 수고하셨습니다 · 지력상사', x + a.w / 2 + 30 - k2, y + .5, 4, '#FFE8AE', 'left'); g.restore(); }
        } else {
          /* 빛(덧그리기) */
          if (a.k === 'lamp') { const on = lampOn(a); if (on) { envSeen.add('가로등 점등'); glow(x, y, a.r * (DARK ? 1.6 : 1), 'rgba(255,212,119,A)', (DARK ? .55 : .3) * on); R(g, x - 1, y - 1, 3, 2, on > .5 ? '#FFF0B0' : '#DB9D45'); if (WX === 'RAIN') { envSeen.add('젖은 반사'); for (let j = 0; j < 7; j++) R(g, x - 1 + (j % 2), y + 18 + j * 4, 2, 2, `rgba(255,212,119,${.25 - j * .03})`); } } }
          else if (a.k === 'neon') { envSeen.add('네온'); envSeen.add('간판 점멸'); const on = Math.floor((rt + a.ph) * 2.5) % 5 !== 0; if (on) glow(x, y, a.w * .7, 'rgba(255,90,200,A)', DARK ? .45 : .25); }
          else if (a.k === 'tunnel_wall_lamp') { envSeen.add('터널 조명'); glow(x, y, 14, 'rgba(255,150,60,A)', .5); R(g, x - 1, y - 1, 3, 2, '#FFC27A'); }
          else if (a.k === 'window' && DARK) { glow(x, y - a.h * .4, a.w * .5, 'rgba(255,220,140,A)', .12); }
        }
      }
    }
    function drawRoad(S2) {
      const y0 = (S2 % 128) - 128; for (let y = y0; y < VIEW; y += 128) g.drawImage(ROAD, D.RX0, Math.round(y));
      /* 가장자리 흰 실선 · 차선 노란 점선(움직임) */
      R(g, D.RX0 + 2, 0, 2, VIEW, '#E8E4DC'); R(g, D.RX1 - 4, 0, 2, VIEW, '#E8E4DC');
      const off = S2 % 28; envSeen.add('차선 스크롤');
      for (let i = 1; i < 4; i++) { const x = D.RX0 + i * D.LW - 1; for (let y = off - 28; y < VIEW; y += 28) { R(g, x, Math.round(y), 3, 14, A.P.lane[1]); R(g, x, Math.round(y), 1, 14, A.P.lane[2]); R(g, x + 2, Math.round(y), 1, 14, A.P.lane[0]); } }
      /* 도착선 · 깃발 */
      const fy = HY - (FIN - S2); if (fy > -20 && fy < VIEW + 10) { for (let x = 0; x < 192; x += 4) for (let j = 0; j < 2; j++) R(g, D.RX0 + x, Math.round(fy) + j * 4, 4, 4, ((x / 4 + j) % 2) ? '#F4F0E8' : '#1E1A22');
        for (const fx of [D.RX0 - 10, D.RX1 + 8]) { R(g, fx, Math.round(fy) - 24, 1, 26, '#D0D8E1'); for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) R(g, fx + 1 + i * 2, Math.round(fy) - 24 + j * 2 + Math.round(Math.sin(rt * 6 + i) * .6), 2, 2, (i + j) % 2 ? '#F4F0E8' : '#1E1A22'); }
        txt('HOME', 208, Math.round(fy) - 8, 7, '#FFE8AE', 'center', '#2C2025'); }
      /* 터널 천장 조명 띠 */
      if (MAP.id === 'H') { for (let d = Math.floor((S2 - 80) / 72) * 72; d < S2 + 300; d += 72) { const y = HY - (d - S2); if (y < -10 || y > VIEW) continue; R(g, D.RX0, Math.round(y), 192, 6, 'rgba(255,170,80,.16)'); R(g, D.RX0, Math.round(y) + 2, 192, 2, 'rgba(255,190,110,.18)'); } }
    }
    function drawPeople(S2) {
      for (const p of PEOPLE) { const walkD = p.pose === 'walk' ? (p.dir === 'F' ? -1 : 1) * rt * 10 : 0, y = HY - (p.D + walkD - S2); if (y < -30 || y > VIEW + 10) continue;
        const fr = p.pose === 'walk' ? Math.floor(rt * 6 + p.ph) % 4 : p.pose === 'happy' ? Math.floor(rt * 4 + p.ph) % 2 * 6 : 0, m = mini(p.ci, p.pose, fr, p.pose === 'walk' ? p.dir : 'F');
        animSeen.add('시민:' + p.pose); if (!m) continue; R(g, Math.round(p.x) + 3, Math.round(y) + m.height - 2, m.width - 6, 2, 'rgba(10,8,16,.3)'); g.drawImage(m, Math.round(p.x), Math.round(y));
        if (p.umb) { const ux = Math.round(p.x) + 8, uy = Math.round(y) + 1; A.oval(g, ux, uy, 9, 4, WX === 'SNOW' ? '#2E5A8E' : '#D23B32'); A.oval(g, ux - 1, uy - 1, 7, 2, WX === 'SNOW' ? '#4A7AB8' : '#F06A5A'); R(g, ux, uy, 1, 8, '#333'); animSeen.add('시민:우산'); } }
    }

""", r"""    say('출발!', '#FFE8AE', .9);

"""),
(r"""    /* ---------- 매 프레임 ---------- */
    c.frame(dt => {
      const sp = c.speed || 1, dtr = dt / sp; rt += dtr;
      /* 주행: 1/240초 하위 단계로 진행 · 판정(게임 시간 — 공통 배속 그대로) */
      if (phase === 'play') {
        let left = dt;
        while (left > 1e-9 && phase === 'play') { const h2 = Math.min(D.SUB, left); left -= h2; car.step(h2);
          if (car.t >= T) { S = D.S(T, relax); finishWin(); break; }
          const o = D.hits(car, OBJ, relax); if (o) { S = D.S(car.t, relax); finishFail(o); break; }
          /* 볼거리용(부딪히지 않는 물웅덩이) */
          for (const q of OBJ) { if (D.solid(q) || q.splashed) continue; const hb = D.hitOf(q), y = D.yTop(q, car.t, relax); if (q.l === car.lane && y + hb.H > HY + 4 && y < HY + 30) { q.splashed = true; play('splash'); say('첨벙!', '#BFE4FF', .7); animSeen.add('물보라'); for (let i = 0; i < 14; i++) part({ k: 'splash', x: car.x + (rnd() - .5) * 20, y: HY + 20 + rnd() * 10, vx: (rnd() - .5) * 70, vy: -rnd() * 50, g: 120, life: .5 }); } }
        }
        if (phase === 'play') S = D.S(car.t, relax);
        sNow = D.sp(car.t, relax);
      } else if (phase === 'arrive') { arriveV = Math.max(0, arriveV - (sNow * 1.1) * dtr); S += arriveV * dtr; }
      const t = car.t;
      /* 방향지시등(0.36초 주기) */
      const blinkOn = blinkDir && t < blinkUntil ? Math.floor(rt / .18) % 2 === 0 : false; if (blinkOn && !lastBlinkOn) play('blink'); lastBlinkOn = blinkOn; if (t >= blinkUntil && phase === 'play') blinkDir = '';
      /* 엔진 소리 · 시간 경고 · 공사장 소리 */
      if (phase === 'play') { engineSet(48 + (sNow / D.sp(0, relax) - 1) * 50); const rem = (T - t) / sp, sec = Math.ceil(rem); if (rem <= 3 && sec < lastSec && sec > 0) { play('timeWarn'); if (sec === 3) say('조금만 더!', '#FFD061', .9); } lastSec = sec; if (MAP.id === 'D' && gate('site', 1700)) play('site'); }
      /* 지나가는 차 소리 */
      if (phase === 'play') for (const o of OBJ) { if (o.v == null || passed.has(o.id)) continue; const y = D.yTop(o, t, relax); if (y > HY + 10) { passed.add(o.id); if (Math.abs(o.l - car.lane) <= 1) { if (D.VEH[o.v].heavy || D.VEH[o.v].k === 'truck') { if (gate('truck', 500)) play('truck'); } else if (gate('pass', 300)) play('pass'); } } }
      btnL = Math.max(0, btnL - dtr); btnR = Math.max(0, btnR - dtr); shake = Math.max(0, shake - dtr); flash = Math.max(0, flash - dtr); redT = Math.max(0, redT - dtr);
      /* 입자: 배기 · 빗물 튐 · 눈 · 연기 */
      if (phase === 'play' && Math.floor(rt * 12) !== Math.floor((rt - dtr) * 12)) { part({ k: 'exhaust', x: car.x - 5, y: HY + 36, vx: (rnd() - .5) * 6, vy: 18, life: .6 }); animSeen.add('배기'); if (WX === 'RAIN') { animSeen.add('물보라'); envSeen.add('물보라'); for (let i = 0; i < 2; i++) part({ k: 'splash', x: car.x + (i ? 9 : -9), y: HY + 34, vx: (i ? 1 : -1) * 20, vy: 20, life: .35 }); } if (MAP.id === 'D') part({ k: 'dust', x: car.x + (rnd() - .5) * 18, y: HY + 36, vx: (rnd() - .5) * 10, vy: 20, life: .6 }); if (WX === 'SNOW') part({ k: 'snowpuff', x: car.x + (rnd() - .5) * 18, y: HY + 36, vx: (rnd() - .5) * 10, vy: 22, life: .5 }); }
      if (phase === 'crash' && rt - endT > .25 && Math.floor(rt * 14) !== Math.floor((rt - dtr) * 14)) { part({ k: 'smoke', x: car.x + (rnd() - .5) * 8, y: HY + (crashBody === 'front' ? 4 : 14), vx: (rnd() - .5) * 8, vy: -12, life: 1.1, dark: rnd() < .4 }); heroSeen.add('연기'); envSeen.add('연기'); }
      if (phase === 'arrive' && Math.floor(rt * 10) !== Math.floor((rt - dtr) * 10)) part({ k: rnd() < .5 ? 'star' : 'confetti', x: car.x + (rnd() - .5) * 40, y: HY + rnd() * 30, vx: (rnd() - .5) * 30, vy: -20 - rnd() * 20, life: .9, c: rnd() < .5 ? '#F6BA5A' : '#62C65A' });
      stepParts(dtr);
      if (toast) { toast.t += dtr; if (toast.t > toast.life) toast = null; }

      /* ---------- 그리기 ---------- */
      g.imageSmoothingEnabled = false;
      g.save();
      if (shake > 0) g.translate(Math.round((rnd() - .5) * 6 * shake / .35), Math.round((rnd() - .5) * 4 * shake / .35));
      drawSide(SL, 0, S); drawSide(SR, RXR, S);
      sideAnims(SL, 0, S, 0); sideAnims(SR, RXR, S, 0);
      drawRoad(S);
      drawPeople(S);
      /* 물체(위에서 아래 순서) */
      const wheel = Math.floor(S / 6) % 2; animSeen.add('바퀴 회전');
      const yAt = o => HY - o.D0 + o.r * S;   /* 도착 감속 중에도 같은 식(S만 늘어남) */
      const vis = OBJ.filter(o => { const y = yAt(o); return y > -90 && y < VIEW + 10; }).sort((a, b) => yAt(a) - yAt(b));
      for (const o of vis) {
        const y = yAt(o), x = D.LX(o.l);
        if (o.v != null) { const V = D.VEH[o.v], brake = o.r >= .9 && Math.floor(rt * 1.5 + o.id) % 3 === 0, sway = V.heavy || V.k === 'bus' ? Math.round(Math.sin(rt * 5 + o.id) * .6) : 0;
          const im = A.veh(o.v, { wheel, brake, beacon: Math.floor(rt * 4) % 2 }); g.fillStyle = 'rgba(10,8,16,.3)'; g.fillRect(Math.round(x - V.w / 2 + 2), Math.round(y + 3), V.w, V.h);
          g.drawImage(im, Math.round(x - V.w / 2 - 2 + sway), Math.round(y - 2)); vehSeen.add(V.id);
          animSeen.add(o.r < .78 ? '빠른 주행' : o.r > .9 ? '느린 주행' : '주행'); if (brake) animSeen.add('브레이크등'); animSeen.add('후미등'); if (sway) animSeen.add('차체 흔들림'); if (V.k === 'work' || V.k === 'plow') animSeen.add('경고등');
          if (Math.floor(rt * 8 + o.id) % 5 === 0 && rnd() < .3) part({ k: 'exhaust', x: x - V.w / 2 + 4, y: y + V.h, vx: 0, vy: 10, life: .5 });
          if (WX === 'RAIN' && rnd() < .3) { part({ k: 'splash', x: x + (rnd() < .5 ? -1 : 1) * V.w / 2, y: y + V.h - 4, vx: (rnd() - .5) * 20, vy: 16, life: .3 }); }
          if (WX === 'SNOW' && V.k === 'plow' && rnd() < .5 && animSeen.add('제설 눈 날림')) part({ k: 'snowpuff', x: x + (rnd() - .5) * V.w, y: y - 2, vx: (rnd() - .5) * 30, vy: -10, life: .5 });
        } else { const O = D.OBS[o.o], fr = O.id === 'puddle' ? Math.floor(rt * 4) % 3 : Math.floor(rt * 3) % 2; g.drawImage(A.obs(o.o, fr), Math.round(x - O.w / 2 - 3), Math.round(y - 6)); obsSeen.add(O.id); }
      }
      /* 주인공 */
      const ct = car.ct < 1 ? car.ct : 1, mv = car.moving;
      let st; if (phase === 'crash') { st = { body: crashBody, blink: rt - endT > .4 ? 'H' : '', on: Math.floor(rt * 4) % 2, brake: 1 }; heroSeen.add(crashBody === 'front' ? '정면 충돌' : '측면 충돌'); if (rt - endT > .4) { heroSeen.add('충돌 후 정지'); heroSeen.add('정지'); } }
      else if (phase === 'arrive') { st = { brake: arriveV > 5 ? 1 : 0, gold: arriveV <= 5 ? 1 : 0, wheel: Math.floor(S / 6) % 2 }; heroSeen.add(arriveV > 5 ? '도착 감속' : '도착 성공'); }
      else { st = { wheel, blink: blinkDir, on: blinkOn ? 1 : 0, lean: mv && ct > .2 && ct < .8 ? mv : 0 }; heroSeen.add('주행'); if (blinkDir) heroSeen.add(blinkDir === 'L' ? '좌 지시등' : '우 지시등'); if (mv) heroSeen.add((mv < 0 ? '좌' : '우') + (ct < .2 ? ' 변경 시작' : ct < .8 ? ' 변경 중' : ' 변경 완료')); else if (blinkDir) heroSeen.add((blinkDir === 'L' ? '좌' : '우') + ' 변경 완료');
        const th = api_threat(); if (th) { st.brake = 1; st.blink = 'H'; st.on = Math.floor(rt * 8) % 2; heroSeen.add('충돌 직전'); } else if (t > T * .55) heroSeen.add('빠른 주행'); heroSeen.add('후미등'); }
      if (DARK || WX === 'SUNSET') heroSeen.add('헤드라이트');
      const hx = Math.round(car.x - 15), hy = HY - 4 + (phase === 'play' ? Math.round(Math.sin(rt * 30) * .4) : 0);
      R(g, hx + 5, hy + 6, 22, 38, 'rgba(10,8,16,.32)');
      g.drawImage(A.hero(st), hx, hy);
      if (phase === 'play' && t > T * .55) { for (let i = 0; i < 4; i++) { const yy = (rt * 300 + i * 61) % VIEW; R(g, D.RX0 + 8 + i * 47, yy, 1, 10, 'rgba(255,255,255,.18)'); } animSeen.add('빠른 주행선'); }
      if (rt < 2.2 && phase === 'play') { const bw = 50, bx = Math.round(car.x - bw / 2), by = HY - 20; A.box(g, bx, by, bw, 12, '#FFE8AE', '#493039'); R(g, bx + 3, by + 3, 6, 6, '#2166B4'); txt('Z', bx + 6, by + 6.2, 5, '#FFF', 'center'); txt('지력상사 차량', bx + 29, by + 6.3, 5.4, '#2C2025', 'center'); R(g, bx + bw / 2 - 1, by + 12, 3, 2, '#493039'); }
      drawParts();
      /* 날씨 · 빛 */
      if (WX === 'NIGHT') { R(g, 0, 0, W, VIEW, 'rgba(20,18,52,.36)'); envSeen.add('야간'); }
      if (MAP.id === 'H') R(g, 0, 0, W, VIEW, 'rgba(30,18,10,.32)');
      if (WX === 'RAIN') R(g, 0, 0, W, VIEW, 'rgba(30,50,85,.26)');
      if (WX === 'CLOUDY' && MAP.id !== 'H') R(g, 0, 0, W, VIEW, 'rgba(110,110,125,.14)');
      if (WX === 'SUNSET') { const gr = g.createLinearGradient(0, 0, 0, VIEW); gr.addColorStop(0, 'rgba(255,120,70,.28)'); gr.addColorStop(1, 'rgba(120,60,140,.1)'); g.fillStyle = gr; g.fillRect(0, 0, W, VIEW); }
      if (WX === 'CLEAR') R(g, 0, 0, W, VIEW, 'rgba(255,190,110,.07)');
      if (WX === 'SNOW') R(g, 0, 0, W, VIEW, 'rgba(210,225,245,.1)');
      g.globalCompositeOperation = 'lighter';
      sideAnims(SL, 0, S, 1); sideAnims(SR, RXR, S, 1);
      if (DARK || WX === 'SUNSET') { /* 전조등(앞으로 퍼지는 빛) */ beam(car.x, HY - 2, 60, 14, 34, DARK ? .2 : .1); envSeen.add('전조등');
        for (const o of vis) if (o.v != null) { const y = yAt(o), V = D.VEH[o.v]; glow(D.LX(o.l) - V.w / 2 + 3, y + V.h, 7, 'rgba(255,60,50,A)', .45); glow(D.LX(o.l) + V.w / 2 - 3, y + V.h, 7, 'rgba(255,60,50,A)', .45); if (DARK) beam(D.LX(o.l), y, 34, V.w - 6, V.w + 10, .13); animSeen.add('야간 전조등'); } }
      if (blinkOn && DARK) { glow(car.x + (blinkDir === 'L' ? -11 : 11), HY + 3, 8, 'rgba(255,190,80,A)', .5); }
      if (phase === 'play' && DARK) { glow(car.x - 7, HY + 34, 8, 'rgba(255,60,50,A)', .4); glow(car.x + 7, HY + 34, 8, 'rgba(255,60,50,A)', .4); }
      g.globalCompositeOperation = 'source-over';
      /* 비 · 눈 */
      if (WX === 'RAIN') { envSeen.add('비'); envSeen.add('빗방울 튐'); for (let i = 0; i < 70; i++) { const x = (i * 61.3 + rt * 40) % W, y = (i * 37.7 + rt * 330) % VIEW; R(g, x, y, 1, 5, 'rgba(180,210,240,.45)'); } for (let i = 0; i < 14; i++) { const k2 = (rt * 3 + i * .37) % 1; if (k2 < .3) { const x = D.RX0 + (i * 53) % 192, y = (i * 97 + Math.floor(rt * 3 + i * .37) * 41) % VIEW; R(g, x - 1, y, 3, 1, 'rgba(200,230,255,.6)'); px(g, x, y - 1, 'rgba(200,230,255,.5)'); } } }
      if (WX === 'SNOW') { envSeen.add('눈'); envSeen.add('눈 입자'); for (let i = 0; i < 60; i++) { const x = (i * 71.9 + Math.sin(rt + i) * 6 + rt * 8) % W, y = (i * 41.3 + rt * (30 + (i % 3) * 14)) % VIEW; R(g, x, y, i % 4 ? 1 : 2, i % 4 ? 1 : 2, 'rgba(255,255,255,.85)'); } }
      if (redT > 0) R(g, 0, 0, W, VIEW, `rgba(237,67,54,${Math.min(.28, redT * .3) * (Math.floor(rt * 6) % 2 ? 1 : .5)})`);
      if (flash > 0) R(g, 0, 0, W, VIEW, `rgba(255,250,230,${flash * .7})`);
      if (phase === 'arrive') { R(g, 0, 0, W, VIEW, `rgba(255,240,190,${.08 + .06 * Math.sin(rt * 6)})`); envSeen.add('도착 파티클'); }
      if (phase === 'crash') envSeen.add('스파크');
      envSeen.add('타이어'); envSeen.add('배기');
      g.restore();
      /* 가운데 안내 */
      if (toast) { const a = Math.min(1, (toast.life - toast.t) / .25, toast.t / .08); g.globalAlpha = Math.max(0, a); txt(toast.s, 208, toast.big ? 110 : 96, toast.big ? 16 : 10.5, toast.col, 'center', '#2C2025'); g.globalAlpha = 1; }
      hud(t);
    });
    function api_threat() { /* 바로 앞(주인공 차선 · 가까움)에 단단한 것이 있음 — 충돌 직전 표시용 */ for (const o of OBJ) { if (!D.solid(o) || o.l !== car.lane || car.ct < 1) continue; const y = D.yTop(o, car.t, relax) + D.hitOf(o).H; if (y > HY - 26 && y < HY + 2) return o; } return null; }

    /* ---------- HUD ---------- */
    function chip(x, y, w, hh) { A.box(g, x, y, w, hh, '#FFE8AE', '#493039'); R(g, x + 1, y + hh - 2, w - 2, 1, '#A96C3F'); }
    function hud(t) {
      const sp = c.speed || 1;
      /* 왼쪽 위: 체크 깃발 + 집까지 (남은 주행, 실제 초) */
      const home = phase === 'arrive' ? 0 : Math.max(0, (T - t) / sp);
      chip(4, 4, 96, 18); for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) R(g, 9 + i * 2, 8 + j * 2, 2, 2, (i + j) % 2 ? '#FFF' : '#2C2025'); R(g, 8, 8, 1, 11, '#2C2025');
      txt(`집까지 ${home.toFixed(1)}초`, 56, 13.5, 8.2, '#2C2025', 'center');
      /* 오른쪽 위: 맵 이름 · 남은 시간(공통 시계) */
      const rem = Math.max(0, c.limit - c.elapsed()) / 1000;
      chip(310, 4, 112, 13); txt(MAP.name, 366, 10.8, 5.8, '#2C2025', 'center');
      chip(310, 19, 112, 16); oval2(318, 27); txt('남은 시간', 326, 27.5, 6.4, '#2C2025'); txt(`${rem.toFixed(1)}초`, 416, 27.5, 8, rem < 4 ? '#D23B32' : '#A82126', 'right');
      /* 오른쪽 세로 진행 게이지 */
      const GX = 398, GY = 52, GH = 168, f = phase === 'arrive' ? 1 : Math.min(1, t / T);
      A.box(g, GX - 4, GY - 4, 16, GH + 8, '#A96C3F', '#2C2025'); R(g, GX - 1, GY - 1, 10, GH + 2, '#2C2025'); R(g, GX, GY, 8, GH, '#3A2E30');
      const fh = Math.round(GH * f); R(g, GX, GY + GH - fh, 8, fh, f >= 1 ? '#62C65A' : '#F6BA5A'); R(g, GX, GY + GH - fh, 2, fh, f >= 1 ? '#B1ED73' : '#FFE8AE'); for (let y = GY + 8; y < GY + GH; y += 14) R(g, GX, y, 8, 1, 'rgba(44,32,37,.35)');
      R(g, GX + 3, GY - 18, 1, 16, '#D0D8E1'); for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) R(g, GX + 4 + i * 2, GY - 18 + j * 2, 2, 2, (i + j) % 2 ? '#FFF' : '#2C2025'); if (f >= 1) { glow(GX + 8, GY - 14, 10, 'rgba(255,230,120,A)', .6); }
      const my = GY + GH - fh - 6; R(g, GX - 1, my, 10, 11, '#2C2025'); R(g, GX, my + 1, 8, 9, '#F1F4F7'); R(g, GX + 2, my + 1, 1, 9, '#2166B4'); R(g, GX + 5, my + 1, 1, 9, '#2166B4'); R(g, GX + 1, my + 3, 6, 2, '#22304A'); R(g, GX + 1, my + 9, 2, 1, '#ED4336'); R(g, GX + 5, my + 9, 2, 1, '#ED4336');
      /* 아래: 버튼 · 현재 차선 */
      R(g, 0, VIEW, W, H - VIEW, '#2C2025'); R(g, 0, VIEW, W, 1, '#A96C3F'); R(g, 0, VIEW + 1, W, 1, '#493039');
      btn(6, VIEW + 5, 140, 22, '←  차선 왼쪽 변경', btnL > 0); btn(W - 146, VIEW + 5, 140, 22, '차선 오른쪽 변경  →', btnR > 0);
      for (let i = 0; i < 4; i++) { const x = 182 + i * 18; R(g, x, VIEW + 15, 14, 3, i === car.lane ? '#F6BA5A' : '#493039'); } for (let x = 156; x < 176; x += 6) R(g, x, VIEW + 16, 3, 1, '#A96C3F'); for (let x = 256; x < 272; x += 6) R(g, x, VIEW + 16, 3, 1, '#A96C3F');
      R(g, 182 + car.lane * 18 + 3, VIEW + 6, 8, 8, '#F6BA5A'); R(g, 182 + car.lane * 18 + 4, VIEW + 7, 6, 3, '#2C2025');
      txt(['1차선', '2차선', '3차선', '4차선'][car.lane], 213, VIEW + 24, 5.6, '#FFE8AE', 'center');
    }
    function oval2(x, y) { A.oval(g, x, y, 4, 4, '#2C2025'); A.oval(g, x, y, 3, 3, '#FFF'); R(g, x, y - 2, 1, 2, '#2C2025'); R(g, x, y, 2, 1, '#2C2025'); R(g, x - 1, y - 6, 3, 1, '#2C2025'); }
    function btn(x, y, w, hh, s, on) { A.box(g, x, y + (on ? 1 : 0), w, hh - (on ? 1 : 0), on ? '#FFD884' : '#F6BA5A', '#2C2025'); if (!on) R(g, x + 1, y + hh - 1, w - 2, 1, '#6A3A20'); R(g, x + 2, y + 2 + (on ? 1 : 0), w - 4, 1, '#FFE8AE'); txt(s, x + w / 2, y + hh / 2 + (on ? 1.5 : .5), 7.6, '#2C2025', 'center'); }
""", r"""    /* ---------- 매 프레임 ---------- */
    let farT = 0, km9 = 0, trailT = 0;
    c.frame(dt => {
      const sp = c.speed || 1, dtr = dt / sp; rt += dtr;
      /* 주행: 1/240초 하위 단계로 진행 · 판정(게임 시간 — 공통 배속 그대로) */
      if (phase === 'play') {
        let left = dt;
        while (left > 1e-9 && phase === 'play') { const h2 = Math.min(D.SUB, left); left -= h2; car.step(h2);
          if (car.t >= T) { S = D.S(T, relax); finishWin(); break; }
          const o = D.hits(car, OBJ, relax); if (o) { S = D.S(car.t, relax); finishFail(o); break; }
          /* 볼거리용(부딪히지 않는 물웅덩이) */
          for (const q of OBJ) { if (D.solid(q) || q.splashed) continue; const hb = D.hitOf(q), y = D.yTop(q, car.t, relax); if (q.l === car.lane && y + hb.H > HY + 4 && y < HY + 30) { q.splashed = true; play('splash'); say('첨벙!', '#BFE4FF', .7); animSeen.add('물보라'); splashFx(); } }
        }
        if (phase === 'play') S = D.S(car.t, relax);
        sNow = D.sp(car.t, relax);
        if (phase === 'play') { nearStep(); if (c.limit - c.elapsed() <= 60 && (T - car.t) / sp * 1000 > c.limit - c.elapsed()) finishLate(); }
      } else if (phase === 'arrive') { arriveV = Math.max(0, arriveV - (sNow * 1.1) * dtr); S += arriveV * dtr; }
      else if (phase === 'late') { arriveV = Math.max(0, arriveV - sNow * 2.4 * dtr); lateRoll += arriveV * dtr; }
      const t = car.t, eu = ended ? rt - endT : 0;
      /* 방향지시등(0.36초 주기) */
      const blinkOn = blinkDir && t < blinkUntil ? Math.floor(rt / .18) % 2 === 0 : false; if (blinkOn && !lastBlinkOn) play('blink'); lastBlinkOn = blinkOn; if (t >= blinkUntil && phase === 'play') blinkDir = '';
      /* 엔진 소리 · 시간 경고 · 공사장 소리 */
      if (phase === 'play') { engineSet(48 + (sNow / D.sp(0, relax) - 1) * 50); const rem = (T - t) / sp, sec = Math.ceil(rem); if (rem <= 3 && sec < lastSec && sec > 0) { play('timeWarn'); if (sec === 3) say('동네가 보인다!', '#FFD061', 1.1); } lastSec = sec; if (MAP.id === 'D' && gate('site', 1700)) play('site'); }
      /* 지나가는 차 소리 */
      if (phase === 'play') for (const o of OBJ) { if (o.v == null || passed.has(o.id)) continue; const y = D.yTop(o, t, relax); if (y > HY + 10) { passed.add(o.id); if (Math.abs(o.l - car.lane) <= 1) { if (D.VEH[o.v].heavy || D.VEH[o.v].k === 'truck') { if (gate('truck', 500)) play('truck'); } else if (gate('pass', 300)) play('pass'); } } }
      btnL = Math.max(0, btnL - dtr); btnR = Math.max(0, btnR - dtr); shake = Math.max(0, shake - dtr); flash = Math.max(0, flash - dtr); redT = Math.max(0, redT - dtr); goldT = Math.max(0, goldT - dtr); edgeT = Math.max(0, edgeT - dtr);
      const hxu = car.x * 2, hyu = HY * 2, wide = ez(cl1(t / T));
      /* 바퀴 뒤에 날리는 것 · 차선 바꾼 자국 · 후미등 꼬리 · 지나온 줄 */
      if (phase === 'play') {
        trailT += dtr; while (trailT > .045) { trailT -= .045; trailAt(hxu, hyu + 68, 2); animSeen.add('배기'); if (WX === 'RAIN') { animSeen.add('물보라'); envSeen.add('물보라'); } for (const o of OBJ) { if (o.v == null) continue; const y = yAt(o); if (y < -70 || y > VIEW) continue; if (CF.trail === 'water' || CF.trail === 'snow' || CF.trail === 'dust') { if (rnd() < .34) puff(PU, CF.trail, D.LX(o.l) * 2 + (rnd() < .5 ? -1 : 1) * D.VEH[o.v].w * .7, (y + D.VEH[o.v].h) * 2 - 6, (rnd() - .5) * 20, 30, 9, .4, .5); } else if (rnd() < .07) puff(PU, 'gas', D.LX(o.l) * 2 - 10, (y + D.VEH[o.v].h) * 2, 0, 24, 6, .5, .3); } }
        TAIL.push([car.x, S, 34, rt]); while (TAIL.length && rt - TAIL[0][3] > (goldT > 0 ? .5 : .34)) TAIL.shift();
        if (car.ct < 1) { if (!mark) SKID.push(mark = []); mark.push([car.x, S, 31]); } else mark = null; while (SKID.length && SKID[0] !== mark && HY + 31 + S - SKID[0][SKID[0].length - 1][1] > VIEW + 20) SKID.shift();
        if (!WAYP.length || t / T - WAYP[WAYP.length - 1][0] > .006) WAYP.push([t / T, car.x]);
      } else if (WAYP.length && WAYP[WAYP.length - 1][2] !== 1) WAYP.push([Math.min(1, t / T), car.x, 1]);
      if (phase === 'crash' && eu > .2) { farT += dtr; while (farT > .07) { farT -= .07; puff(PO2, rnd() < .55 ? 'gas' : 'smoke', hitX + (rnd() - .5) * 18, crashBody === 'front' ? hyu + 8 : hyu + 24, (rnd() - .5) * 26, -40 - rnd() * 26, 21, 1.2, .95); } heroSeen.add('연기'); envSeen.add('연기'); envSeen.add('스파크'); }
      /* 거리 표지판을 지남 */
      if (phase === 'play') for (const m of KMS) if (!m.done && S > m.d) { m.done = 1; km9 = 1; play('sign'); FXL.ring(804, gaugeY(1 - m.km / 4), 26, 'green', 4, .45); FXL.burst(804, gaugeY(1 - m.km / 4), 8, { k: 'star', c: 'green', sp: 90, g: 0, life: .5, s: 6 }); FXL.burst(184, hyu - 60, 9, { k: 'star', c: ['green', 'white'], sp: 110, g: 60, life: .6, s: 6, w: 70 }); }
      km9 = Math.max(0, km9 - dtr * 2); stepPuffs(dtr); FXL.step(dtr);
      if (toast) { toast.t += dtr; if (toast.t > toast.life) toast = null; }
      g.imageSmoothingEnabled = true; if (phase === 'arrive' && eu > .33) { homeScene(eu, dtr); return; }

      /* ================= 그리기 ================= */
      const SH = RM ? 0 : shake > 0 ? shake / .35 : 0; g.save(); if (SH) g.translate(snap((rnd() - .5) * 13 * SH), snap((rnd() - .5) * 9 * SH));
      /* 땅 · 길(집 근처는 동네 그림으로 바뀜) */
      const ty = snap((S * 2) % TH), yH = snap(Yu(HOMED, S)); for (let y = ty - TH; y < VIEW * 2 + 8; y += TH) { if (y + TH <= yH) g.drawImage(TILEH, 0, y, 852, TH); else if (y >= yH) g.drawImage(TILE, 0, y, 852, TH); else { const a = yH - y; g.drawImage(TILEH, 0, 0, 1704, a * 2, 0, y, 852, a); g.drawImage(TILE, 0, a * 2, 1704, (TH - a) * 2, 0, yH, 852, TH - a); } } envSeen.add('차선 스크롤');
      if (yH > -90 && yH < VIEW * 2 + 60) blit(GATE, 0, yH); const yF = Yu(FIN, S); if (yF > -30 && yF < VIEW * 2 + 60) blit(GOAL, 416, yF);
      /* 강물 반짝임 · 다리 · 오리배 */
      if (CF.river) { envSeen.add('강물'); envSeen.add('반짝임'); g.save(); g.beginPath(); g.rect(709, Math.max(-10, yH), 143, VIEW * 2 + 20); g.clip(); for (let i = 0; i < 4; i++) { const y = Yu(FIN * (.1 + i * .22), S); if (y > -20 && y < 540) blit(i % 2 ? DUCK : BRIDGE, i % 2 ? 744 + Math.sin(rt * .8 + i) * 8 : 706, y); } g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 22; i++) { const y = (i * 47.3 + S * 2) % 500, a = Math.sin(rt * 3 + i * 1.9); if (a > .1) { g.globalAlpha = a * .55; g.drawImage(FXL.streak('gold'), 716 + (i * 37) % 100 + Math.sin(rt + i) * 5, y, 34, 3.4); } } g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.restore(); }
      /* 타이어 자국 */
      if (SKID.length) { g.lineCap = g.lineJoin = 'round'; g.strokeStyle = CF.snow ? 'rgba(78,92,116,.55)' : CF.wet === 1 ? 'rgba(178,212,246,.30)' : 'rgba(10,8,16,.44)'; g.lineWidth = 6; for (const P of SKID) if (P.length > 1) { poly(P, -16, S); poly(P, 16, S); } }
      /* 길가 */
      const vis = []; for (const it of SIDEI) { const y = Yu(it.d, S); if (y < -8 || y > VIEW * 2 + it.p.h + 14) continue; vis.push(it); blit(it.p.s, it.x, y); if (it.p.spin) { g.save(); g.translate(snap(it.x), snap(y) - 105); g.rotate(rt * 1.7 + it.ph); for (let k = 0; k < 3; k++) { g.rotate(TAU / 3); g.fillStyle = INK; g.fillRect(-2.6, -44, 6, 45); g.fillStyle = '#fbfdff'; g.fillRect(-1.3, -42.6, 3.4, 42); } g.restore(); } }
      if (DK <= .1) kmSigns();
      /* 시민 */
      for (const p of PEOPLE) { const wk = p.pose === 'walk', y = Yu(p.D + (wk ? (p.dir === 'F' ? -1 : 1) * rt * 10 : 0), S); if (y < -6 || y > VIEW * 2 + 70) continue; const f = fig(p.ci, PHP); if (!f) continue; animSeen.add('시민:' + p.pose); const x = p.x * 2 + 14, b = p.pose === 'happy' ? Math.round(Math.abs(Math.sin(rt * 5 + p.ph)) * 8) / 2 : wk ? Math.floor(rt * 5 + p.ph) % 2 : 0; g.fillStyle = 'rgba(6,6,20,.32)'; g.beginPath(); g.ellipse(x + 3, y, 15, 4.4, 0, 0, TAU); g.fill(); blit(f, x, y - b); if (p.umb) { blit(UMB, x + 12, y - 30 - b); animSeen.add('시민:우산'); } }
      /* 시간대 색 → 빛(차보다 아래에 깔아서 차가 가려지지 않음) */
      g.fillStyle = CF.ov; g.fillRect(-14, -14, 880, VIEW * 2 + 28); if (SKY) g.drawImage(SKY, -8, -8, 868, VIEW * 2 + 16); envSeen.add(NT ? '야간' : '낮'); if (NT) { g.globalAlpha = .86; for (const it of vis) if (it.p.em) blit(it.p.em, it.x, Yu(it.d, S)); g.globalAlpha = 1; } if (DK > .1) kmSigns();
      g.globalCompositeOperation = 'lighter'; const gl = (n, x, y, r, a, fl) => { g.globalAlpha = a; g.drawImage(GLOW[n], x - r, y - r * (fl || 1), r * 2, r * 2 * (fl || 1)); };
      if (BAND) for (let y = snap((S * 2) % 144) - 144; y < VIEW * 2; y += 144) { if (y < yH + 20) continue; g.globalAlpha = 1; blit(BAND, RL, y); }
      for (const it of vis) { const y = Yu(it.d, S); for (const L of it.p.L) { let a = L.a, r = L.r; if (L.k === 'blink') a *= Math.sin(rt * 7 + it.ph) > 0 ? 1 : .12; else if (L.k === 'neon') a *= Math.sin(rt * 2.3 + it.ph) > -.86 ? .85 + .15 * Math.sin(rt * 9 + it.ph) : .2; else if (L.k === 'pool') { gl(L.c, it.x + (it.x < 416 ? 8 : -8), y + L.y, r, a * (DK || .4), .5); if (CF.wet) { g.globalAlpha = .5 * CF.wet; g.drawImage(REFG.k, it.x < 416 ? RL - 10 : RR2 - 34, y - 30, 44, 110); } continue; } gl(L.c, it.x + L.x, y + L.y, r, a * (.55 + DK * .45)); } }
      if (yH > -400) { const hl = cl1((S - (HOMED - HY)) / 260); if (hl > 0) { envSeen.add('동네 불빛'); gl('gold', 80, Math.min(yH, 300) - 150, 220, .2 * hl); gl('gold', 772, Math.min(yH, 300) - 150, 220, .2 * hl); } }
      /* 전조등(길 위에 깔림) · 젖은 길 반사 */
      const cars = OBJ.filter(o => { const y = yAt(o); return y > -100 && y < VIEW + 10; }).sort((a, b) => yAt(a) - yAt(b));
      if (DK > .1) { for (const o of cars) { if (o.v == null) continue; const y = yAt(o) * 2, x = D.LX(o.l) * 2, V = D.VEH[o.v]; g.globalAlpha = NT ? .7 : .45; blit(BEAMC, x, y + 4); if (CF.wet || CF.snow) { g.globalAlpha = .8 * (CF.wet || .5); for (const s of [-1, 1]) blit(REFR, x + s * (V.w - 8), y + V.h * 2 - 2); } } g.globalAlpha = phase === 'late' ? .35 : 1; blit(BEAM, hxu, hyu + 5); if (CF.wet || CF.snow) { g.globalAlpha = .8 * (CF.wet || .5); for (const s of [-1, 1]) blit(REFR, hxu + s * 14, hyu + 70); } envSeen.add('전조등'); envSeen.add('젖은 반사'); }
      /* 후미등 꼬리: 이어서 비켜 갈수록 바람 → 불꽃 → 금빛 */
      if (TAIL.length > 2 && phase === 'play') { const mv = car.ct < 1 || rt - lastPressR < .5, a = goldT > 0 ? .62 : mv ? .5 : DK * .3 + .06; g.lineCap = 'butt'; g.lineJoin = 'round'; const cl = goldT > 0 ? '255,206,90' : chain === 2 && t - lastNearT < 1.6 ? '255,150,60' : '255,70,56'; for (const [n, w, k] of [[1, 7, .45], [.55, 4, .9]]) { const P = TAIL.slice(Math.floor(TAIL.length * (1 - n))); if (P.length < 2) continue; g.strokeStyle = `rgba(${cl},${(a * k).toFixed(3)})`; g.lineWidth = w; poly(P, -14, S); poly(P, 14, S); } }
      g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; drawPuffs(PU);
      /* 다른 차 · 길 위의 물건(위에서 아래 순서) — 그림 크기 = 부딪히는 크기 */
      animSeen.add('바퀴 회전'); const warnB = Math.floor(rt * 4) % 2;
      for (const o of cars) { const y = yAt(o) * 2, x = D.LX(o.l) * 2;
        if (o.v != null) { const V = D.VEH[o.v], brake = o.r >= .9 && Math.floor(rt * 1.5 + o.id) % 3 === 0, kick = o === crashBy ? -7 * ez(eu / .22) : 0; blit(VS[o.v], x, y + kick); vehSeen.add(V.id); animSeen.add(o.r < .78 ? '빠른 주행' : o.r > .9 ? '느린 주행' : '주행'); animSeen.add('후미등'); if (brake) animSeen.add('브레이크등');
          g.globalCompositeOperation = 'lighter'; for (const s of [-1, 1]) gl('red', x + s * (V.w - 8), y + V.h * 2 - 4 + kick, brake ? 21 : 11, brake ? .95 : .28 + DK * .3); if ((V.k === 'work' || V.k === 'plow') && warnB) { gl('orange', x, y + 20, 22, .9); animSeen.add('경고등'); } g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
        } else { const O = D.OBS[o.o]; blit(OS[o.o], x, y); obsSeen.add(O.id); if (warnB && (O.id === 'barricade' || O.id === 'equip' || O.id === 'stopped')) { g.globalCompositeOperation = 'lighter'; if (O.id === 'barricade') { gl('orange', x - 25, y - 1, 15, .9); gl('orange', x + 25, y - 1, 15, .9); } else gl('orange', x, y + (O.id === 'equip' ? 3 : 20), 18, .9); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; } if (O.id === 'puddle') { const k = (rt * .9 + o.id * .3) % 1; g.globalAlpha = (1 - k) * .8; g.drawImage(RIP.k, x - 26 * k, y + 14 - 11 * k, 52 * k, 22 * k); g.globalAlpha = 1; } } }
      /* 주인공 */
      const mv = car.moving, ct = car.ct < 1 ? car.ct : 1; if (phase === 'crash') { heroSeen.add(crashBody === 'front' ? '정면 충돌' : '측면 충돌'); if (eu > .4) { heroSeen.add('충돌 후 정지'); heroSeen.add('정지'); } } else if (phase === 'arrive') heroSeen.add('도착 감속'); else { heroSeen.add('주행'); heroSeen.add('후미등'); if (blinkDir) heroSeen.add(blinkDir === 'L' ? '좌 지시등' : '우 지시등'); if (mv) heroSeen.add((mv < 0 ? '좌' : '우') + (ct < .2 ? ' 변경 시작' : ct < .8 ? ' 변경 중' : ' 변경 완료')); } if (DK > .1) heroSeen.add('헤드라이트');
      const th = phase === 'play' && api_threat(), hy2 = hyu + (phase === 'play' ? Math.sin(rt * 30) * .5 : phase === 'crash' ? 5 * ez(eu / .18) : 0) - (phase === 'late' ? 0 : 0), slip = phase === 'crash' ? (crashBody === 'sideL' ? 4 : crashBody === 'sideR' ? -4 : 0) * ez(eu / .2) : 0; if (th) heroSeen.add('충돌 직전'); else if (t > T * .55) heroSeen.add('빠른 주행');
      blit(HEROS[phase === 'crash' ? crashBody : 'ok'], hxu + slip, hy2);
      g.globalCompositeOperation = 'lighter'; const bk = phase !== 'play' || th; for (const s of [-1, 1]) gl('red', hxu + slip + s * 14, hy2 + 68, bk ? 22 : 12, bk ? .95 : .42); const hz = phase === 'crash' || phase === 'late' ? eu > .3 && Math.floor(rt * 3.4) % 2 : th ? Math.floor(rt * 8) % 2 : 0; for (const s of [-1, 1]) if (hz || blinkOn && (blinkDir === 'L') === (s < 0)) for (const y of [6, 64]) gl('orange', hxu + slip + s * 19, hy2 + y, 15, 1);
      if (sw && phase === 'play') { sw.t += dtr; const u = sw.t / .42; if (u >= 1) sw = null; else { g.globalAlpha = 1 - u * u; g.save(); g.translate(snap(hxu + sw.s * (25 + u * 5)), snap(hy2 - 6 + u * 26)); if (sw.s < 0) g.scale(-1, 1); const q = SWOOSH[sw.lv - 1]; g.drawImage(q.k, -q.ax, -q.ay, q.w, q.h); g.restore(); if (sw.lv > 1) { g.save(); g.translate(snap(hxu - sw.s * 25), snap(hy2 - 6 + u * 26)); if (sw.s > 0) g.scale(-1, 1); g.globalAlpha *= .7; g.drawImage(q.k, -q.ax, -q.ay, q.w, q.h); g.restore(); } } }
      if (goldT > 0 && phase === 'play') gl('gold', hxu, hy2 + 36, 58, .34 * Math.min(1, goldT)); g.globalAlpha = 1;
      /* 속도감 선(길 밖 양옆) */ if (phase === 'play') { const n = 5 + Math.round(wide * 9), a = (RM ? .3 : 1) * (NT ? .6 : 1) * (.14 + wide * .42); for (let i = 0; i < n; i++) { const k = (i * 73.7) % 60, x = i % 2 ? RL - 8 - k : RR2 + 8 + k; g.globalAlpha = a * (.5 + (i * 37 % 50) / 100); g.drawImage(LINE.k, x, (rt * (520 + i * 31 + wide * 380) + i * 97) % 600 - 90, 4, 78 + wide * 34); } g.globalAlpha = 1; animSeen.add('빠른 주행선'); }
      g.globalCompositeOperation = 'source-over'; drawPuffs(PO2);
      /* 날씨(가늘고 옅게 — 앞차가 늘 보임) */
      if (WX === 'RAIN') { envSeen.add('비'); envSeen.add('빗방울 튐'); g.globalAlpha = .5; for (let i = 0; i < 64; i++) { const x = (i * 61.3 + 852 - rt * 60 % 852) % 852, y = (i * 77.7 + rt * (760 + i % 5 * 60)) % 520 - 30; g.drawImage(DROP.k, x, y, 10, 30); } for (let i = 0; i < 12; i++) { const k = (rt * 1.7 + i * .37) % 1, j = Math.floor(rt * 1.7 + i * .37); g.globalAlpha = (1 - k) * .55; const s = .3 + k * .8; g.drawImage(RIP.k, RL + 10 + (i * 83 + j * 57) % 360 - 15 * s, (i * 97 + j * 131) % 480 - 8 * s, 30 * s, 16 * s); } g.globalAlpha = 1; }
      if (WX === 'SNOW') { envSeen.add('눈'); envSeen.add('눈 입자'); for (let i = 0; i < 66; i++) { const s = i % 3, x = (i * 71.9 + Math.sin(rt * .9 + i) * 14 + rt * 16) % 870 - 10, y = (i * 83.3 + rt * (90 + s * 70)) % 510 - 12; g.globalAlpha = x > RL && x < RR2 ? .6 : .95; g.drawImage(FLK[s].k, x, y, 12, 12); } g.globalAlpha = 1; }
      if ((CF.trail === 'leaf2' || CF.trail === 'leaf' || CF.trail === 'dust' || CF.trail === 'wind') && phase === 'play') { drift += dtr; const iv = { leaf2: .1, leaf: .34, dust: .13, wind: .3 }[CF.trail]; while (drift > iv) { drift -= iv; const L = rnd() < .5, x = L ? rnd() * 190 : 640 + rnd() * 140; if (CF.trail === 'dust') puff(PU, 'dust', x, 100 + rnd() * 380, 40, 90, 30, 1.3, .42); else FXL.put({ k: 'leaf', c: CF.trail === 'wind' ? ['#eaffd8', '#b8e88a'][L ? 0 : 1] : ['#ec7c33', '#ffc25a', '#c8401e', '#f6d060'][Math.floor(rnd() * 4)], x, y: -10 + rnd() * 160, vx: 20 + rnd() * 26, vy: 130 + rnd() * 90, g: 0, s: 5, life: 2, sway: 40, r: rnd() * 6, vr: (rnd() - .5) * 8 }); } }
      FXL.draw(g);
      if (rt < 1.3 && phase === 'play') { const a = Math.min(1, (1.3 - rt) * 5); g.globalAlpha = a; blit(NAME, hxu, hyu - 5); g.globalAlpha = 1; }
      if (redT > 0) FXL.edge(g, '237,67,54', redT * .8, 852, 488); if (goldT > 0 && phase === 'play' && !RM) FXL.edge(g, '255,206,90', Math.min(.3, goldT * .3), 852, 488); if (flash > 0 && !RM) { g.fillStyle = `rgba(255,250,230,${flash * 1.7})`; g.fillRect(-14, -14, 880, 520); }
      if (phase === 'late') { g.fillStyle = `rgba(12,14,46,${.5 * cl1(eu / .5)})`; g.fillRect(-14, -14, 880, 520); }
      g.restore(); envSeen.add('타이어'); envSeen.add('배기');
      if (edgeT > 0) { g.globalAlpha = edgeT * 3; const x = car.lane === 0 ? RL : RR2 - 10; g.fillStyle = '#ffb45a'; g.fillRect(x, 380, 10, 90); g.globalAlpha = 1; }
      if (nl && phase !== 'play' && !nl.big) nl = null; if (nl) { nl.t += dtr; const u = nl.t / (nl.L || .75); if (u >= 1) nl = null; else { const z = .6 + .4 * back(nl.t / .14); g.globalAlpha = Math.min(1, (1 - u) * (nl.big ? 7 : 3)); g.drawImage(nl.b.k, nl.x - nl.b.w * z / 2, (nl.y || 456) - u * 10 - nl.b.h * z / 2, nl.b.w * z, nl.b.h * z); g.globalAlpha = 1; } }
      hud(t); FXL.drawPop(g);
      if (phase === 'crash' || phase === 'late') { /* 직원은 멀쩡하게 인도에 서 있음 */
        const f = fig(CI, SHP), L = car.x < 208, x = L ? 112 : 716, u = back((eu - .5) / .3); if (f && eu > .5) { const y = 478 + (1 - u) * 34; g.globalAlpha = cl1((eu - .5) / .14); g.fillStyle = 'rgba(6,6,20,.4)'; g.beginPath(); g.ellipse(x + 4, 478, 40, 9, 0, 0, TAU); g.fill(); blit(f, x, y); g.globalAlpha = 1; if (eu > .85) bubble(phase === 'crash' ? '저는 멀쩡해요!' : '조금만 더 빨랐다면…', x, 326, .6 + .4 * back((eu - .85) / .2)); heroSeen.add('직원'); }
        if (card && eu > card.t) { const z = .7 + .3 * back((eu - card.t) / .28); g.globalAlpha = cl1((eu - card.t) / .12); g.drawImage(card.k, card.x - card.w * z / 2, card.y - card.h * z / 2, card.w * z, card.h * z); g.globalAlpha = 1; } }
    });
    /* 거리 표지판: 왼쪽 위 정보 띠 뒤에서 글자가 잘려 보이지 않게, 띠를 벗어나며 나타남 */
    const kmSigns = () => { for (const m of KMS) { const y = Yu(m.d, S); if (y > 132 && y < VIEW * 2 + 90) { const hide = (phase === 'crash' || phase === 'late') && car.x < 208 && y > 270 ? cl1((rt - endT - .35) / .15) : 0; /* 직원 · 말풍선이 서는 자리의 표지판은 비켜 줌 */ g.globalAlpha = cl1((y - 132) / 26) * (1 - hide); blit(m.s, 180, y); g.globalAlpha = 1; } } };
    const yAt = o => HY - o.D0 + o.r * (S + lateRoll);   /* 도착 감속 중에도 같은 식(S만 늘어남) */
    const GLOW = {}; for (const n of ['gold', 'white', 'red', 'green', 'blue', 'ice', 'orange', 'pink', 'violet']) { const [k, q] = FXL.mk(64, 64); FXL.spr(q, 'glow', n, 32, 32, 32, 1); GLOW[n] = k; }
    const NAME = spr(112, 36, 56, 33, q => { pg(q, [[-6, -8], [0, 0], [6, -8]], '#fffaf0', INK, 1.4); rr(q, -52, -31, 104, 24, 7, '#fffaf0', INK, 2); rc(q, -5, -10, 10, 4, '#fffaf0'); tx(q, '지력상사 차량', 0, -18.2, 13, '#1c4a96', 'center', 900); });
    T9.push(performance.now()); const setupMs = T9.map((v, i) => Math.round(v - (i ? T9[i - 1] : T00))); let lateRoll = 0, edgeT = 0, drift = 0, lastPressR = -9;
    const splashFx = () => { for (let i = 0; i < 12; i++) puff(PU, 'water', car.x * 2 + (rnd() - .5) * 40, HY * 2 + 50, (rnd() - .5) * 240, 30 - rnd() * 60, 15, .5, .7); FXL.burst(car.x * 2, HY * 2 + 50, 18, { k: 'ink', c: ['#d8ecff', '#9cc8f0'], sp: 190, g: 260, life: .5, s: 2.6, w: 40 }); };
    function api_threat() { /* 바로 앞(주인공 차선 · 가까움)에 단단한 것이 있음 — 충돌 직전 표시용 */ for (const o of OBJ) { if (!D.solid(o) || o.l !== car.lane || car.ct < 1) continue; const y = D.yTop(o, car.t, relax) + D.hitOf(o).H; if (y > HY - 26 && y < HY + 2) return o; } return null; }

    /* ---------- 도착: 집 앞에 주차 → 현관 불 → 직원 폴짝 → 카드 ---------- */
    const homeScene = (eu, dtr) => {
      if (!home) { home = { a: homeArt(0), b: homeArt(1), car: sideCar(), wh: wheelS(), sm: 0 }; card = winCard(); FXL.clear(); PU.length = PO2.length = 0; }
      const u = cl1((eu - .33) / .62), cx = -150 + (566 + 150) * (1 - Math.pow(1 - u, 2.4)), on = eu > 1.04, v = 1 - u; if (!parked && u >= 1) { parked = 1; play('door'); for (let i = 0; i < 6; i++) puff(PU, CF.snow ? 'snow' : 'gas', 470 + rnd() * 20, 500, -40 - rnd() * 40, -8, 12, .6, .5); }
      if (on && !porch) { porch = 1; play('porch'); FXL.flare(730, 326, 120, 'gold', .5, 1); FXL.ring(730, 326, 70, 'gold', 5, .5); FXL.burst(730, 326, 12, { k: 'star', c: 'gold', sp: 120, g: 70, life: .8, s: 8 }); if (!RM) FXL.confetti(700, 220, 44, 300, 120); }
      if (on && !RM && eu > 1.5 && porch === 1) { porch = 2; FXL.firework(470, 92, 'gold'); FXL.firework(612, 60, 'pink'); }
      g.drawImage(on ? home.b : home.a, 0, 0, 852, 548);
      const gl = (n, x, y, r, a, fl) => { g.globalAlpha = a; g.drawImage(GLOW[n], x - r, y - r * (fl || 1), r * 2, r * 2 * (fl || 1)); }; if (on) { const k = cl1((eu - 1.04) / .25); g.globalCompositeOperation = 'lighter'; gl('gold', 730, 326, 70, .75 * k); gl('gold', 690, 424, 150, .6 * k, .28); gl('gold', 575, 316, 62, .45 * k); gl('gold', 784, 316, 56, .4 * k); gl('gold', 672, 192, 44, .4 * k); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; }
      /* 굴뚝 연기 */ home.sm += dtr; if (on && home.sm > .16) { home.sm = 0; puff(PO2, 'white', 756, 108, 8 + rnd() * 8, -26, 9, 1.4, .5); } drawPuffs(PO2);
      /* 차 */ g.globalCompositeOperation = 'lighter'; g.save(); g.translate(cx + 108, 470); g.rotate(Math.PI / 2); g.globalAlpha = on ? .25 : .8; g.drawImage(BEAM.k, -BEAM.ax, -BEAM.ay * .8, BEAM.w, BEAM.h * .8); g.restore(); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
      const bob = u < 1 ? Math.sin(eu * 40) * .7 : Math.sin(Math.min(1, (eu - .95) / .4) * Math.PI) * 2, X = snap(cx); drawPuffs(PU); blit(home.car, X, 512 + bob); for (const x of [-68, 70]) { g.save(); g.translate(X + x, 495); g.rotate(cx / 19); g.drawImage(home.wh.k, -22, -22, 44, 44); g.restore(); }
      g.globalCompositeOperation = 'lighter'; gl('gold', X + 108, 470 + bob, 24, on ? .4 : .9); gl('red', X - 110, 470 + bob, u < 1 ? 26 : 16, u < 1 ? .95 : .5); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
      /* 직원 */ const f = fig(CI, SHP); if (f && eu > 1.14) { const q = eu - 1.14, hop = q < .5 ? Math.sin(q / .5 * Math.PI) * 38 : q < .95 ? Math.sin((q - .5) / .45 * Math.PI) * 22 : q > 1.25 && q < 1.65 ? Math.sin((q - 1.25) / .4 * Math.PI) * 14 : 0; g.fillStyle = 'rgba(6,6,20,.42)'; g.beginPath(); g.ellipse(756, 520, 40 - hop * .4, 9 - hop * .1, 0, 0, TAU); g.fill(); g.globalAlpha = cl1(q / .08); blit(f, 752, 520 - hop); g.globalAlpha = 1; heroSeen.add('도착 성공'); }
      FXL.draw(g); if (f && eu > 1.44) bubble(arriveMsg, 740, 346, .6 + .4 * back((eu - 1.44) / .2)); if (CF.snow) for (let i = 0; i < 50; i++) g.drawImage(FLK[i % 3].k, (i * 71.9 + Math.sin(rt + i) * 14 + rt * 16) % 870 - 10, (i * 83.3 + rt * (60 + i % 3 * 40)) % 560 - 12, 12, 12); if (WX === 'RAIN') { g.globalAlpha = .5; for (let i = 0; i < 50; i++) g.drawImage(DROP.k, (i * 61.3 + 852 - rt * 60 % 852) % 852, (i * 77.7 + rt * 760) % 580 - 30, 10, 30); g.globalAlpha = 1; }
      if (eu > .84) { const z = .72 + .28 * back((eu - .84) / .28); g.globalAlpha = cl1((eu - .84) / .12); g.drawImage(card.k, 212 - card.w * z / 2, 240 - card.h * z / 2, card.w * z, card.h * z); g.globalAlpha = 1; }
      FXL.drawPop(g); if (eu < .5) { const k = cl1((eu - .33) / .17); g.fillStyle = `rgba(255,246,214,${(1 - k).toFixed(3)})`; g.fillRect(0, 0, 852, 548); } envSeen.add('도착 파티클');
    };

    /* ---------- HUD(판은 한 번 굽고 숫자만 바꿈) ---------- */
    const gaugeY = u => 440 - 328 * u;
    const HUDK = spr(852, 548, 0, 0, q => {
      const chip = (x, y, w, hh) => { rr(q, x + 1, y + 3, w, hh, 9, 'rgba(0,0,0,.4)'); rr(q, x, y, w, hh, 9, lg(q, 0, y, 0, y + hh, ['#fffaf0', '#f0dcb4']), '#2c2025', 2.2); rc(q, x + 8, y + 2, w - 16, 1.4, 'rgba(255,255,255,.9)'); }, dark = (x, y, w, hh) => { rr(q, x + 1, y + 3, w, hh, 9, 'rgba(0,0,0,.35)'); rr(q, x, y, w, hh, 9, 'rgba(26,22,40,.88)', 'rgba(255,232,174,.55)', 1.5); };
      chip(8, 8, 192, 36); homeIco(q, 28, 38, 1.05); dark(8, 50, 192, 28); tx(q, '아슬아슬', 20, 64.6, 13, '#ffe8ae', 'left', 800);
      chip(620, 8, 224, 26); let p = 13; const nm = `${shortName} · ${CF.mood}`; TF(q, p, 800); while (p > 11 && q.measureText(nm).width > 208) TF(q, p -= .5, 800); tx(q, nm, 732, 21.6, p, '#3a2a2e', 'center', 800); chip(620, 38, 224, 32); el(q, 640, 54, 9, 9, '#fff', '#2c2025', 2.2); ln(q, [[640, 48.6], [640, 54], [644, 56]], '#2c2025', 1.9); rc(q, 637, 41, 6, 3, '#2c2025'); tx(q, '남은 시간', 656, 54.6, 14, '#3a2a2e', 'left', 800);
      /* 진행 계기 */ rr(q, 789, 100, 32, 352, 10, 'rgba(0,0,0,.35)'); rr(q, 788, 97, 32, 352, 10, 'rgba(26,22,40,.92)', '#ffe8ae', 2); rr(q, 796, 108, 16, 336, 6, '#0f0d18', 'rgba(255,232,174,.35)', 1); 
      /* 아래 띠 */ rc(q, 0, 488, 852, 60, lg(q, 0, 488, 0, 548, ['#3a2b38', '#1e1622'])); rc(q, 0, 488, 852, 2.4, '#c98a4a'); rc(q, 0, 490.4, 852, 1.4, 'rgba(0,0,0,.5)'); rr(q, 306, 497, 240, 46, 10, '#17121c', 'rgba(255,232,174,.3)', 1.4); });
    const HCUT = (() => { const o = []; for (const [x, y, w, hh] of [[0, 0, 212, 90], [612, 0, 240, 82], [780, 90, 48, 368], [0, 486, 852, 62]]) o.push([x, y, w, hh]); return o; })();
    const BTN = on => ['←  차선 왼쪽 변경', '차선 오른쪽 변경  →'].map(s => spr(292, 58, 6, 4, q => { const y = on ? 3 : 0; if (!on) rr(q, 0, 3, 280, 43, 10, '#7a4218', '#2c2025', 2); rr(q, 0, y, 280, on ? 43 : 41, 10, lg(q, 0, y, 0, y + 42, on ? ['#ffe9a8', '#ffc85a'] : ['#ffd486', '#ef9f3a']), '#2c2025', 2.2); rc(q, 10, y + 3, 260, 1.8, 'rgba(255,255,255,.75)'); tx(q, s, 140, y + 21.6, 17, '#2c1a14', 'center', 900); })), B0 = BTN(0), B1 = BTN(1);
    const LAMP = [0, 1, 2, 3].map(l => spr(22, 22, 11, 11, q => el(q, 0, 0, 6.4, 6.4, l ? rg(q, -2, -2, 0, 8, [['#fff'], ['#ffffff', '#9adcff', '#3a86d8'], ['#fff6d8', '#ffa04a', '#d8541a'], ['#ffffff', '#ffe27a', '#e8a01e']][l]) : '#3a3450', l ? '#1a1822' : 'rgba(255,232,174,.4)', 1.3)));
    const MINI = spr(26, 40, 13, 4, q => { q.scale(.45, .45); q.drawImage(HEROS.ok.k, -HEROS.ok.ax, -HEROS.ok.ay, HEROS.ok.w, HEROS.ok.h); }), GHOME = spr(40, 40, 20, 34, q => { homeIco(q, 0, 0, 1.3); }), NEARLV = [];
    function hud(t) {
      const sp = c.speed || 1; for (const [x, y, w, hh] of HCUT) g.drawImage(HUDK.k, x * 2, y * 2, w * 2, hh * 2, x, y, w, hh);
      /* 왼쪽 위: 집까지(남은 주행, 실제 초) */
      const home2 = phase === 'arrive' ? 0 : Math.max(0, (T - t) / sp); tx(g, `집까지 ${home2.toFixed(1)}초`, 116, 27, 18, '#2c2025', 'center', 900);
      while (NEARLV.length < nearN) NEARLV.push(Math.min(3, chain)); for (let i = 0; i < 5; i++) blit(LAMP[NEARLV.length > 5 ? NEARLV[NEARLV.length - 5 + i] : NEARLV[i] || 0], 96 + i * 20, 64);
      /* 오른쪽 위: 남은 시간(공통 시계) */
      const rem = phase === 'late' ? 0 : Math.max(0, c.limit - c.elapsed()) / 1000; tx(g, `${rem.toFixed(1)}초`, 834, 54.6, 17, rem < 4 ? '#e0301e' : '#a82126', 'right', 900);
      /* 진행 계기 */
      const f = phase === 'arrive' ? 1 : Math.min(1, t / T), y1 = gaugeY(f); g.fillStyle = f >= 1 ? '#5ad87a' : '#ffb93e'; g.beginPath(); g.roundRect(798, y1, 12, 442 - y1, 4); g.fill(); g.fillStyle = 'rgba(255,255,255,.45)'; g.fillRect(800, y1 + 3, 3, Math.max(0, 434 - y1)); for (const m of KMS) { const y = gaugeY(1 - m.km / 4); g.fillStyle = m.done ? '#8affb0' : 'rgba(255,255,255,.5)'; g.fillRect(794, y - 1.2, 20, 2.4); if (km9 > 0 && m.done) { g.globalAlpha = km9; g.drawImage(GLOW.green, 804 - 24, y - 24, 48, 48); g.globalAlpha = 1; } } blit(GHOME, 804, 112); blit(MINI, 804, y1 - 14);
      /* 아래: 단추 · 지금 차선 */
      blit((btnL > 0 ? B1 : B0)[0], 12, 498); blit((btnR > 0 ? B1 : B0)[1], 560, 498); g.globalCompositeOperation = 'lighter'; if (btnL > 0) { g.globalAlpha = btnL * 2.6; g.drawImage(GLOW.gold, 12, 470, 280, 100); } if (btnR > 0) { g.globalAlpha = btnR * 2.6; g.drawImage(GLOW.gold, 560, 470, 280, 100); } g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
      for (let i = 0; i < 4; i++) { const x = 322 + i * 54, on = i === (phase === 'crash' ? Math.round((car.x - D.LX(0)) / D.LW) : car.lane); g.fillStyle = on ? '#ffb93e' : '#39304a'; g.beginPath(); g.roundRect(x, 505, 46, 30, 7); g.fill(); tx(g, `${i + 1}차선`, x + 23, 520.6, 12.5, on ? '#2c1a14' : '#a79cb8', 'center', on ? 900 : 700); }
      if (toast) { const a = Math.max(0, Math.min(1, (toast.life - toast.t) / .25, toast.t / .08)); g.globalAlpha = a; TF(g, 16, 900); const w = g.measureText(toast.s).width + 30; g.fillStyle = 'rgba(26,22,40,.9)'; g.beginPath(); g.roundRect(104 - w / 2, 440, w, 32, 16); g.fill(); tx(g, toast.s, 104, 456.8, 16, toast.col, 'center', 900); g.globalAlpha = 1; }
    }
"""),
(r"""const D = KK_DATA, A = KK_ART, TT""", r"""const T00 = performance.now(), T9 = [], D = KK_DATA, A = KK_ART, TT"""),
]
