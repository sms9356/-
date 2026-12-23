/* 워크숍 단체사진 v6.9 — 카메라 뷰파인더 화면(클래스는 모두 gp- 접두사) */
const PHOTO_CSS = `
.gp{position:absolute;inset:0;overflow:hidden;font-family:'Galmuri Display','Malgun Gothic',sans-serif;color:#1d2233;user-select:none;-webkit-user-select:none;touch-action:manipulation}
.gp *{box-sizing:border-box}
.gp canvas{image-rendering:pixelated;image-rendering:crisp-edges}
.gp-bg{position:absolute;left:0;top:0;width:852px;height:548px}
.gp-ch{position:absolute;left:0;top:0;width:852px;height:549px}
.gp-px{box-shadow:0 0 0 2px #141826,inset 2px 2px 0 rgba(255,255,255,.5),inset -2px -2px 0 rgba(0,0,0,.25)}
.gp-hole{position:absolute;left:96px;top:54px;width:660px;height:390px;box-shadow:0 0 0 900px rgba(14,16,26,.6);pointer-events:none;z-index:1}
.gp-top{position:absolute;left:0;top:0;width:852px;height:48px;background:#1b2440;border-bottom:2px solid #0d1222;display:flex;align-items:center;gap:10px;padding:0 12px;color:#fff;z-index:3}
.gp-logo{font-size:12px;line-height:1.15;color:#cfe0ff;white-space:nowrap}
.gp-logo b{display:block;color:#fff;font-size:13px}
.gp-logo span{display:block;color:#ffd54a}
.gp-mis{flex:1;text-align:center;min-width:0}
.gp-mis b{display:block;font-size:18px;color:#ffe27a;text-shadow:2px 2px 0 #000;white-space:nowrap}
.gp-mis span{display:block;font-size:12px;color:#c9d6f2;margin-top:3px;white-space:nowrap}
.gp-logo2{width:70px}
.gp-vf{position:absolute;left:96px;top:54px;width:660px;height:390px;cursor:crosshair;z-index:2}
.gp-vf::before{content:"";position:absolute;inset:-4px;box-shadow:0 0 0 4px #141826;pointer-events:none}
.gp-cor{position:absolute;width:30px;height:30px;border:0 solid #fffdf8;pointer-events:none;filter:drop-shadow(2px 2px 0 rgba(0,0,0,.5))}
.gp-cor.a{left:12px;top:12px;border-left-width:4px;border-top-width:4px}.gp-cor.b{right:12px;top:12px;border-right-width:4px;border-top-width:4px}
.gp-cor.c{left:12px;bottom:12px;border-left-width:4px;border-bottom-width:4px}.gp-cor.d{right:12px;bottom:12px;border-right-width:4px;border-bottom-width:4px}
.gp-hud{position:absolute;left:18px;right:18px;top:14px;display:flex;justify-content:space-between;align-items:flex-start;font-size:13px;color:#fffdf8;text-shadow:2px 2px 0 #000;pointer-events:none}
.gp-hud i{font-style:normal;display:inline-flex;align-items:center;gap:6px;padding-left:24px}
.gp-rec{width:10px;height:10px;background:#e53935;display:inline-block}
.gp-bat{display:inline-block;width:26px;height:12px;border:2px solid #fffdf8;position:relative;vertical-align:-1px}
.gp-bat::before{content:"";position:absolute;left:1px;top:1px;bottom:1px;width:16px;background:#7dff8a}
.gp-bat::after{content:"";position:absolute;right:-5px;top:2px;width:3px;height:4px;background:#fffdf8}
.gp-state{position:absolute;left:0;right:0;bottom:16px;text-align:center;font-size:15px;color:#fffdf8;text-shadow:2px 2px 0 #000;pointer-events:none;letter-spacing:1px}
.gp-state.wait{color:#ffd54a}
.gp-flash{position:absolute;inset:0;background:#fff;opacity:0;pointer-events:none}
.gp-flash.on{animation:gpFl .32s steps(4) forwards}
@keyframes gpFl{0%{opacity:1}100%{opacity:0}}
.gp-side{position:absolute;top:54px;width:84px;height:390px;background:#f3ecdc;padding:8px 7px;font-size:12px;line-height:1.35;z-index:3}
.gp-side.l{left:6px}.gp-side.r{left:762px}
.gp-side h5{margin:0 0 4px;font-size:12px;color:#b23a3a;border-bottom:2px solid #1d2233;padding-bottom:2px}
.gp-side p{margin:0 0 8px}
.gp-side dl{margin:0 0 8px}.gp-side dt{color:#5a6075;font-size:11px}.gp-side dd{margin:0 0 5px;font-weight:700}
.gp-time{font-size:24px;font-weight:700;text-align:center;color:#1d2233;margin:2px 0 4px}
.gp-time.warn{color:#c62828}
.gp-tbar{height:8px;background:#d9d1bf;box-shadow:0 0 0 2px #1d2233;margin-bottom:10px}
.gp-tbar i{display:block;height:100%;background:#4caf62;transform-origin:left}
.gp-time.warn+.gp-tbar i{background:#e53935}
.gp-st{font-size:13px;font-weight:700;text-align:center;padding:6px 2px;background:#1d2233;color:#7dff8a;margin-top:6px}
.gp-st.wait{color:#ffd54a}.gp-st.bad{color:#ff6b6b}
.gp-bot{position:absolute;left:96px;top:458px;width:660px;height:82px;display:flex;align-items:center;gap:14px;z-index:3}
.gp-shut{width:150px;height:70px;border:0;background:#e53935;color:#fff;font:inherit;font-size:17px;font-weight:700;cursor:pointer;text-shadow:2px 2px 0 #7a1010}
.gp-shut:hover{background:#ff5248}.gp-shut:active{transform:translateY(2px)}
.gp-shut:disabled{background:#8a8f99;cursor:default;text-shadow:none}
.gp-shut small{display:block;font-size:11px;font-weight:400;margin-top:2px}
.gp-key{font-size:12px;color:#fffdf8;text-shadow:1px 1px 0 #000;line-height:1.4;width:120px}
.gp-key kbd{display:inline-block;font:inherit;background:#f3ecdc;color:#1d2233;padding:1px 8px;box-shadow:0 0 0 2px #1d2233,inset 0 -2px 0 #b9ae98}
.gp-slots{flex:1;display:flex;gap:12px;justify-content:flex-end}
.gp-slot{width:116px;height:80px;background:#f3ecdc;padding:4px 4px 12px;position:relative}
.gp-slot canvas{width:108px;height:64px;display:block;background:#3a3f4d}
.gp-slot span{position:absolute;left:0;right:0;bottom:0;font-size:10px;text-align:center;color:#5a6075}
.gp-slot.on{animation:gpIn .35s steps(5)}
.gp-slot.off{opacity:.35}
@keyframes gpIn{0%{transform:translateY(-40px) scale(1.3)}100%{transform:none}}
.gp-res{position:absolute;inset:0;z-index:8;background:rgba(10,12,20,.72);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px}
.gp-res .ph{display:flex;gap:16px}
.gp-print{background:#fffdf8;padding:8px 8px 22px;box-shadow:0 0 0 2px #141826,6px 6px 0 rgba(0,0,0,.4);position:relative}
.gp-print canvas{display:block}
.gp-print span{position:absolute;left:0;right:0;bottom:4px;text-align:center;font-size:11px;color:#5a6075}
.gp-print.bad{transform:rotate(-1.5deg)}
.gp-msg{background:#fffdf8;padding:10px 16px;max-width:680px;text-align:center;font-size:14px;line-height:1.5;box-shadow:0 0 0 2px #141826}
.gp-msg b{display:block;font-size:20px;margin-bottom:2px}
.gp-msg.ok b{color:#2e7d32}.gp-msg.ng b{color:#c62828}
`;

/* 워크숍 단체사진 그림: 배경 5종(426×274 도트, 코드로 그림) · 인물 그리기(ODD_IMG 직원 도트 9명 + 지부장 도트) · 눈은 데이터대로 한쪽씩 */
const PH_ART = (() => {
  const W = 426, H = 274;
  const cv = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  const rng = seed => { let s = seed; return () => (s = s * 16807 % 2147483647) / 2147483647; };
  const BGS = [
    { id: 'hq', name: '지력상사 사옥 앞' }, { id: 'sakura', name: '벚꽃 공원' }, { id: 'camp', name: '워크숍 산장' }, { id: 'roof', name: '옥상 정원 노을' }, { id: 'winter', name: '겨울 사옥' }];
  function paint(id) {
    const c = cv(W, H), g = c.getContext('2d'), r = rng({ hq: 11, sakura: 23, camp: 37, roof: 41, winter: 53 }[id]);
    const R = (x, y, w, h, col) => { g.fillStyle = col; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
    const bands = (cols, y0, y1) => { const n = cols.length, hh = (y1 - y0) / n; cols.forEach((col, i) => { R(0, y0 + i * hh, W, hh + 1, col); if (i) for (let x = (i % 2) * 2; x < W; x += 4) R(x, y0 + i * hh - 1, 2, 1, col); }); };
    const cloud = (x, y, s, col, sh) => { [[0, 2, 10, 4], [3, 0, 8, 6], [8, 1, 9, 5], [13, 3, 7, 3]].forEach(([a, b, w, h]) => R(x + a * s, y + b * s, w * s, h * s, col)); R(x + 1 * s, y + 5 * s, 18 * s, 1 * s, sh); };
    const blob = (x, y, rad, cols) => { for (let yy = -rad; yy <= rad; yy++) for (let xx = -rad; xx <= rad; xx++) { const d = Math.hypot(xx, yy * 1.15) + r() * 1.6; if (d < rad) R(x + xx, y + yy, 1, 1, cols[d < rad * .45 ? 0 : d < rad * .8 ? 1 : 2]); } };
    const building = (x, y, w, h, wall, win, lit, line) => {
      R(x, y, w, h, wall); R(x, y, w, 3, line); R(x + w - 3, y, 3, h, 'rgba(0,0,0,.12)');
      for (let yy = y + 8; yy < y + h - 10; yy += 11) for (let xx = x + 5; xx < x + w - 9; xx += 10) { R(xx, yy, 6, 7, win); if (lit && r() < lit) R(xx, yy, 6, 7, '#ffd98a'); R(xx, yy, 6, 1, 'rgba(255,255,255,.35)'); }
    };
    const sign = (x, y, w, col, txt, fg) => { R(x - 1, y - 1, w + 2, 12, '#241C1A'); R(x, y, w, 10, col); g.fillStyle = fg || '#fff'; g.font = 'bold 8px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, x + w / 2, y + 5.5); };
    const grass = (y0, cols) => { R(0, y0, W, H - y0, cols[0]); for (let i = 0; i < 900; i++) { const x = r() * W, y = y0 + r() * (H - y0); R(x, y, 1, 2, cols[1 + (i % 2)]); } };
    if (id === 'hq') {
      bands(['#5fa8e8', '#6db3ec', '#7cbdf0', '#8cc7f2', '#9fd2f4', '#b4ddf6'], 0, 120);
      cloud(40, 20, 2, '#ffffff', '#dbeaf6'); cloud(250, 34, 2, '#ffffff', '#dbeaf6'); cloud(340, 12, 1, '#ffffff', '#dbeaf6');
      R(360, 14, 14, 14, '#fff4c2'); R(362, 12, 10, 18, '#fff4c2'); R(358, 16, 18, 10, '#fff4c2');
      building(110, 30, 206, 110, '#d9dde6', '#7fa4c9', 0, '#b9c0cc'); building(60, 62, 52, 78, '#c7ccd6', '#7398bd', 0, '#a8b0bd'); building(314, 56, 60, 84, '#c7ccd6', '#7398bd', 0, '#a8b0bd');
      R(186, 96, 54, 44, '#4d5d75'); R(190, 100, 22, 40, '#9fc4e6'); R(214, 100, 22, 40, '#9fc4e6'); R(212, 100, 2, 40, '#4d5d75');
      sign(168, 82, 90, '#2B3A55', '지력상사 JIRYEOK', '#F2BB66');
      grass(140, ['#6fb553', '#5ea445', '#82c463']); R(0, 140, W, 4, '#4f8f3c');
      for (let x = 0; x < W; x += 22) blob(x + 8, 143, 9, ['#4f9a40', '#3f8634', '#2f6e28']);
      for (let i = 0; i < 40; i++) R(r() * W, 152 + r() * 20, 2, 2, ['#f2c84b', '#e86a7a', '#ffffff'][i % 3]);
    } else if (id === 'sakura') {
      bands(['#9ccbe8', '#a9d3ec', '#b7dbef', '#c6e2f1', '#d6eaf3', '#e6f1f4'], 0, 130);
      cloud(70, 26, 2, '#ffffff', '#e2eef6'); cloud(300, 18, 1, '#ffffff', '#e2eef6');
      for (const [x, y, s] of [[40, 70, 34], [140, 56, 40], [260, 60, 38], [370, 70, 34], [205, 78, 26]]) { R(x - 3, y, 6, 80, '#6b4a3a'); R(x - 6, y + 20, 3, 20, '#6b4a3a'); blob(x, y, s, ['#ffe1ea', '#f7bfd0', '#e595b0']); }
      grass(140, ['#93c46c', '#82b45c', '#a3d07c']); R(150, 140, 126, H - 140, '#e8d7b5'); for (let y = 140; y < H; y += 6) R(150 + (y % 12 ? 0 : 3), y, 120, 1, '#d8c39c');
      for (let i = 0; i < 90; i++) R(r() * W, 140 + r() * 130, 2, 1, '#f7bfd0');
    } else if (id === 'camp') {
      bands(['#7fb3d9', '#8ebedf', '#a0c9e4', '#b4d4e8', '#c8deeb'], 0, 110);
      g.fillStyle = '#8aa0b8'; g.beginPath(); g.moveTo(0, 100); [[60, 40], [120, 80], [190, 30], [260, 76], [330, 36], [426, 90], [426, 120], [0, 120]].forEach(p => g.lineTo(p[0], p[1])); g.fill();
      R(185, 30, 10, 6, '#eef3f7'); R(325, 36, 10, 6, '#eef3f7');
      g.fillStyle = '#5f7d64'; g.beginPath(); g.moveTo(0, 112); [[80, 70], [160, 104], [240, 66], [330, 100], [426, 76], [426, 130], [0, 130]].forEach(p => g.lineTo(p[0], p[1])); g.fill();
      for (let x = -6; x < W; x += 13) { const h = 26 + (x * 7) % 14; for (let k = 0; k < h; k += 2) R(x + 6 - k / 3, 128 - h + k, 2 * k / 3 + 1, 2, k % 4 ? '#2f5a3a' : '#3c6c46'); R(x + 5, 128, 2, 4, '#4a3428'); }
      R(110, 52, 206, 22, '#241C1A'); R(112, 54, 202, 18, '#fffdf8'); g.fillStyle = '#B8402F'; g.font = 'bold 10px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('2026 지력상사 하반기 워크숍', 213, 63.5);
      R(116, 74, 2, 60, '#6b4a3a'); R(308, 74, 2, 60, '#6b4a3a');
      grass(132, ['#7aa957', '#6a9848', '#8bb866']);
    } else if (id === 'roof') {
      bands(['#3b2f5c', '#5a3a6e', '#7d4670', '#a8566c', '#d16f62', '#ea935c', '#f4b56a'], 0, 120);
      R(300, 92, 30, 30, '#ffd28a'); R(296, 98, 38, 18, '#ffd28a');
      for (let x = 0; x < W; x += 30 + (x % 3) * 8) { const h = 30 + (x * 13) % 50; building(x, 120 - h, 26 + (x % 2) * 8, h, '#3a2f4a', '#2a2238', .35, '#4a3d5c'); }
      R(0, 118, W, 4, '#2a2238');
      R(0, 122, W, H - 122, '#8a7c74'); for (let x = 0; x < W; x += 16) R(x, 122, 1, H, '#7a6c64'); for (let y = 122; y < H; y += 12) R(0, y, W, 1, '#7a6c64');
      R(0, 108, W, 3, '#c9ced6'); for (let x = 4; x < W; x += 18) R(x, 108, 2, 16, '#c9ced6'); R(0, 116, W, 2, '#aab0ba');
      for (const x of [20, 70, 350, 400]) { R(x - 8, 120, 16, 12, '#b86a4a'); blob(x, 112, 10, ['#6fb553', '#4f9a40', '#2f6e28']); }
      for (let i = 0; i < 6; i++) { const x = 30 + i * 72; R(x, 104, 1, 1, '#ffe9a8'); }
    } else {
      bands(['#a9b8cc', '#b4c2d4', '#c0ccdb', '#cdd6e2', '#dbe2ea'], 0, 130);
      building(110, 40, 206, 96, '#d4d8e0', '#8aa4c2', .25, '#ffffff'); R(108, 36, 210, 6, '#ffffff'); building(56, 70, 54, 66, '#c8ccd6', '#7f98b6', .2, '#ffffff'); R(54, 66, 58, 5, '#ffffff'); building(316, 64, 58, 72, '#c8ccd6', '#7f98b6', .2, '#ffffff'); R(314, 60, 62, 5, '#ffffff');
      sign(168, 88, 90, '#2B3A55', '지력상사 JIRYEOK', '#ffffff');
      for (const x of [26, 400]) { R(x - 2, 70, 4, 66, '#5a4438'); for (let k = 0; k < 6; k++) { R(x - 2 - k * 3, 78 + k * 8, k * 3, 1, '#5a4438'); R(x + 2, 74 + k * 8, k * 3, 1, '#5a4438'); } }
      grass(136, ['#f4f7fb', '#e3e9f1', '#ffffff']); R(0, 136, W, 3, '#d5dde8');
    }
    return c;
  }
  const cache = {};
  const bg = id => cache[id] || (cache[id] = paint(id));
  /* 날리는 것(꽃잎 · 눈 · 구름) — 판정과 무관, 인물 뒤에만 */
  function weather(g, id, t) {
    if (id === 'sakura') { g.fillStyle = '#f7bfd0'; for (let i = 0; i < 26; i++) { const x = (i * 53 + t * 18 + Math.sin(t + i) * 10) % W, y = (i * 37 + t * 22) % 150; g.fillRect(Math.round(x), Math.round(y), 2, 1); } }
    else if (id === 'winter') { g.fillStyle = '#ffffff'; for (let i = 0; i < 40; i++) { const x = (i * 41 + Math.sin(t * .8 + i) * 8 + 426) % W, y = (i * 29 + t * 16) % 160; g.fillRect(Math.round(x), Math.round(y), 1 + (i % 3 === 0), 1 + (i % 3 === 0)); } }
    else if (id === 'hq' || id === 'camp') { g.fillStyle = 'rgba(255,255,255,.85)'; const x = (t * 6) % (W + 60) - 40; g.fillRect(Math.round(x), 44, 22, 4); g.fillRect(Math.round(x) + 4, 41, 12, 3); }
  }

  /* ---------- 인물 ---------- */
  const SM = () => ODD_META.staff, CW = 46, CH = 36;
  const FACE = { neutral: 0, smile: 2, blink: 3, drowsy: 6, startled: 9, fluster: 10, puzzled: 12, relief: 13, talk: 15 };
  const BOSSF = { neutral: 0, smile: 1, startled: 2, fluster: 3, puzzled: 5, talk: 1 };
  /* 지부장 눈(지부장 도트 칸 좌표): 안경 안쪽 눈 자리 */
  const BEYE = [[13, 21, 5], [20, 20, 5]];
  const eyeSrc = st => st === 'CLOSED' ? 'blink' : st === 'CLOSING' || st === 'OPENING' ? 'drowsy' : null;
  /* x = 인물 가운데, top = 머리 칸 위(저해상도 좌표), s = 눈 상태(데이터), face = 끝 연출 표정(있으면 눈 덮어쓰기 안 함), bob = 숨쉬기 1px */
  function person(g, im, bim, id, x, top, s, face, bob, bottom) {
    if (id === '01') {
      const f = face ? (BOSSF[face] != null ? BOSSF[face] : 0) : 0, y = top - 2 + bob, bt = y + 33;
      g.drawImage(bim, 0, 36, 36, 9, x - 18, bt, 36, 9);                                   // 재킷 윗부분(다리 · 손은 빼고)
      g.drawImage(bim, 0, 41, 36, 1, x - 18, bt + 9, 36, Math.max(0, bottom - bt - 9));    // 재킷을 아래로 이어 그림(직원과 같은 상반신 구도)
      g.drawImage(bim, f * 36, 0, 36, 36, x - 18, y, 36, 36);
      if (!face) BEYE.forEach(([ex, ey, w], i) => { const st = i ? s.R : s.L; if (st === 'OPEN') return;
        const X = x - 18 + ex, Y = y + ey; g.fillStyle = '#eeb58f'; g.fillRect(X, Y - 1, w, 3);
        g.fillStyle = '#4a2a20'; if (st === 'CLOSED') { g.fillRect(X, Y, w, 1); g.fillRect(X, Y - 1, 1, 1); g.fillRect(X + w - 1, Y - 1, 1, 1); }
        else { g.fillRect(X, Y - 1, w, 1); g.fillStyle = '#1e120e'; g.fillRect(X + 1, Y, w - 2, 1); } });
      return { eyeY: y + 21, x };
    }
    const m = SM().staff[id], row = m.row, by = top + (m.yc - 2) + bob, hy = top + bob;
    g.drawImage(im, SM().body * CW, row * CH, CW, m.bh, x - 17, by, CW, m.bh);
    g.drawImage(im, SM().body * CW, row * CH + m.bh - 2, CW, 1, x - 17, by + m.bh, CW, Math.max(0, bottom - by - m.bh));
    const base = face ? FACE[face] : s.smile ? FACE.smile : FACE.neutral;
    g.drawImage(im, base * CW, row * CH, CW, CH, x - 16, hy, CW, CH);
    if (!face) m.ex.forEach((ex, i) => { const st = i ? s.R : s.L; let src = eyeSrc(st); if (!src) return; if (st === 'CLOSED' && s.style === 'smile') src = 'relief'; if (st === 'CLOSED' && s.style === 'sleepy') src = 'blink';
      const sx = FACE[src] * CW + ex - 2, sy = row * CH + m.ey - 2; g.drawImage(im, sx, sy, 9, 8, x - 16 + ex - 2, hy + m.ey - 2, 9, 8); });
    return { eyeY: hy + m.ey + 2, x: x - 16 + m.cx };
  }
  return { W, H, BGS, bg, weather, person, FACE };
})();

