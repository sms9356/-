import fs from 'fs';
export default async function run(page) {
  await page.waitForFunction(() => window.__AC && document.fonts, null, { timeout: 30000 }); await page.evaluate(() => document.fonts.ready);
  const d = await page.evaluate(() => {
    const { AC_ART: A } = window.__AC, P = A.PROPS, ids = Object.keys(P).filter(id => P[id].w > 0 && !['wall_ac', 'pendant', 'curtain'].includes(id)), CW = 120, CH = 140, COLS = 9;
    const k = document.createElement('canvas'); k.width = COLS * CW * 2; k.height = Math.ceil(ids.length / COLS) * CH * 2 + 60; const q = k.getContext('2d'); q.imageSmoothingEnabled = false;
    q.fillStyle = '#EAD5AC'; q.fillRect(0, 0, k.width, k.height); q.fillStyle = '#241a17'; q.font = 'bold 28px Galmuri11, sans-serif'; q.fillText('에어컨 온도 전쟁 — 소품 ' + Object.keys(P).length + '종 중 단독 그림 ' + ids.length + '종 — 벽걸이 에어컨 · 펜던트 · 커튼 · 블라인드 · 창 · 배관 · 전선은 방에서 움직이며 그려져 빠짐, 대형 화분 잎 · 선풍기 날개도 움직이는 부분', 16, 40);
    ids.forEach((id, i) => { const c = document.createElement('canvas'); c.width = CW; c.height = CH; const g = c.getContext('2d'); const p = P[id]; const s = Math.min(1, 100 / p.w, 112 / p.h); g.save(); g.translate((CW - p.w * s) / 2, 6 + (112 - p.h * s)); g.scale(s, s); A.put(g, id, 0, 0, { seed: 3 }); g.restore();
      const X = (i % COLS) * CW * 2, Y = 60 + Math.floor(i / COLS) * CH * 2; q.drawImage(c, X, Y, CW * 2, CH * 2); q.fillStyle = '#241a17'; q.font = 'bold 17px Galmuri11, sans-serif'; q.textAlign = 'center'; q.fillText(p.n, X + CW, Y + CH * 2 - 12); q.textAlign = 'left'; });
    const out = { props: k.toDataURL() };
    const m = document.createElement('canvas'); m.width = 426 * 2 * 2; m.height = 274 * 3 * 2 + 0; const mq = m.getContext('2d'); mq.imageSmoothingEnabled = false; mq.fillStyle = '#241a17'; mq.fillRect(0, 0, m.width, m.height);
    ['A', 'B', 'C', 'D', 'E'].forEach((id, i) => { const r = A.room(id); const g = r.cv.getContext('2d'); for (const a of r.anims) a.fn(g, 3, { wind: .5 }); mq.drawImage(r.cv, (i % 2) * 852, Math.floor(i / 2) * 548, 852, 548); });
    out.maps = m.toDataURL(); return out; });
  fs.writeFileSync('sheet_props.png', Buffer.from(d.props.split(',')[1], 'base64')); fs.writeFileSync('sheet_maps.png', Buffer.from(d.maps.split(',')[1], 'base64'));
  return 'ok';
}
