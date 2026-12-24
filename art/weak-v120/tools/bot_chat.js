/* 지부장님의 메시지(chat) 자동 플레이 봇 — 페이지 안에서 돎(addScriptTag 로 넣고 T.play('chat') 뒤에 부름)
   window.__bot_chat(good, 반응 초, 실수 확률, 유형)
   good=true: 질문마다 반응 초(×0.7~1.3) 뒤에 답을 고름. 실수 확률은 질문 하나마다 틀린 답을 고를 확률
   good=false: 일부러 틀린 답(유형 'A'~'F' 를 주면 그 유형이 있을 때 그것). good=null: 아무것도 안 함(시간 초과) */
window.__bot_chat = (good, rt = .3, miss = 0, code = '') => {
  const K = window.__toegun.chat; if (good === null || !K) return; const live = () => window.__toegun && window.__toegun.chat === K, w = s => new Promise(r => setTimeout(r, s * 1000));
  (async () => { while (live()) { const s = K.st(); if (s.st !== 'play') return; if (s.state !== 'PLAYING') { await w(.03); continue; } await w(rt * (.7 + Math.random() * .6)); if (!live()) return; if (K.st().state !== 'PLAYING') continue;
    const o = K.opts(), a = K.answer(), bad = o.map((x, i) => i).filter(i => i !== a), want = code ? bad.filter(i => o[i].code === code) : []; K.pick(good === false || Math.random() < miss ? (want.length ? want[0] : bad[Math.floor(Math.random() * bad.length)]) : a); await w(.2); } })();
};
