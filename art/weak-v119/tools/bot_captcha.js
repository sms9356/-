/* 보안 인증(captcha) 자동 플레이 봇 — 페이지 안에서 돎(addScriptTag 로 넣고 T.play('captcha') 뒤에 부름)
   window.__bot_captcha(good, 반응 초, 실수 확률)
   good=true: 문제마다 살펴보는 시간(반응 초 × 유형별 배수) 뒤 하나씩 누르고 확인. 실수 확률은 "사진 한 장(칸 · 조각 · 각도)마다 잘못 볼 확률"이고, 틀리면 다시 살펴보고 고침(다시 볼 때는 실수 확률 절반)
   good=false: 일부러 틀린 답만 내서 짐. good=null: 아무것도 안 함(시간 초과) */
window.__bot_captcha = (good, rt = .12, miss = 0) => {
  const K = window.__toegun.captcha; if (good === null || !K) return; const live = () => window.__toegun && window.__toegun.captcha === K, w = s => new Promise(r => setTimeout(r, s * 1000)), j = () => .7 + Math.random() * .6;
  (async () => {
    let lastSi = -1, tries = 0;
    while (live()) {
      const s = K.st(), i = K.info(); if (s.st !== 'play') return; if (i.state !== 'PLAYING' || i.busy) { await w(.03); continue; }
      if (s.si !== lastSi) { lastSi = s.si; tries = 0; } else tries++;
      const t = i.type, d = i.d, m = tries ? miss * .5 : miss, a = K.answer(); if (a == null) { await w(.03); continue; }
      if (t === 'D') { const n = i.pieces; await w(rt * (6 + n * 1.5) * j()); if (!live()) return; let k = a; if (good === false || Math.random() < m * 1.5) k = (a + 1 + Math.floor(Math.random() * (n - 1))) % n; K.drop(k); await w(.5); continue; }
      if (t === 'E') { await w(rt * 5 * j()); if (!live()) return; const q = i.rot, full = 360 / q.step; let n = K.answer().steps; if (good === false || Math.random() < m) n = (n + 1) % full; const dir = n > full / 2 ? -1 : 1, c = n > full / 2 ? full - n : n; for (let u = 0; u < c; u++) { K.turn(dir); await w(rt * j()); if (!live()) return; } if (good === false && K.answer().steps === 0) K.turn(1); await w(rt * 2); K.confirm(); await w(.5); continue; }
      const N = t === 'B' ? 16 : 9, want = new Set(t === 'B' ? a.yes : a), free = new Set(t === 'B' ? a.free : []), cur = new Set(i.sel); await w(rt * (t === 'B' ? 5 : 3) * j()); if (!live()) return;
      const see = []; for (let k = 0; k < N; k++) see.push(free.has(k) ? cur.has(k) : (Math.random() < m * (1 + d * .25)) !== want.has(k)); if (good === false) { const k = [...Array(N).keys()].find(k => !free.has(k) && !want.has(k)); see[k] = true; }
      for (let k = 0; k < N; k++) { if (see[k] !== cur.has(k)) { K.toggle(k); await w(rt * j()); if (!live()) return; } else await w(rt * .35); }
      await w(rt * 1.5); if (!live()) return; if (!K.info().sel.length) K.toggle(0); K.confirm(); await w(.55);
    }
  })();
};
