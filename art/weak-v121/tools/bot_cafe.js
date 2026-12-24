/* 구내식당 배식(cafe) 자동 플레이 봇 — 페이지 안에서 돎(addScriptTag 로 넣고 T.play('cafe') 뒤에 부름)
   window.__bot_cafe(good, 반응 초, 실수 확률, 지는 방법)
   good=true: 반찬 하나마다 반응 초의 0.7~1.8배쯤 이름표를 읽고 식권 반찬을 누름. 누르는 자리는 반응 초에 비례해 어긋남(±px).
              실수 확률은 "누를 때마다" 이며, 실수하면 그때 화면에 있는 식권에 없는 반찬을 누름(= 실패)
   good=false: 두 개 담은 뒤 일부러 식권에 없는 반찬을 누름. 지는 방법 'now' 면 바로. good=null: 아무것도 안 함(시간 초과) */
window.__bot_cafe = (good, rt = .12, miss = 0, how) => {
  const K = window.__toegun.cafe; if (good === null || !K) return; const live = () => window.__toegun && window.__toegun.cafe === K && K.st().st === 'play' && !K.st().finished, w = s => new Promise(r => setTimeout(r, s * 1000));
  (async () => { while (live()) { const s = K.st(); if (!s.ready || s.t <= 0) { await w(.03); continue; }
    const inf = K.info(), seen = K.pans().filter(p => p.x > 30 && p.x < 800), ok = seen.filter(p => p.want && !inf.served.includes(p.id)), no = seen.filter(p => !p.want);
    if (good === false && (s.n >= 2 || how === 'now')) { if (no.length) { K.press(no[no.length >> 1].x); return; } await w(.05); continue; }
    if (!ok.length) { await w(.04); continue; }
    const tg = ok[Math.floor(Math.random() * ok.length)].id; await w(rt * (.7 + Math.random() * 1.1)); if (!live()) return;
    if (Math.random() < miss) { const n2 = K.pans().filter(p => !p.want && p.x > 30 && p.x < 820); if (n2.length) { K.press(n2[Math.floor(Math.random() * n2.length)].x); await w(.05); continue; } }
    const p = K.pans().find(q => q.id === tg && q.x > 20 && q.x < 840); if (p) K.press(p.x + (Math.random() - .5) * Math.min(90, rt * 90)); await w(.06); } })();
};
