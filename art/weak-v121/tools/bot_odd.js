/* 조는 동료 깨우기(odd) 자동 플레이 봇 — 페이지 안에서 돎(addScriptTag 로 넣고 T.play('odd') 뒤에 부름)
   window.__bot_odd(good, 반응 초, 실수 확률)
   good=true: 자리마다 Zz 가 뜬 뒤 반응 초(×0.7~1.3)에 누름. 손이 하나라 한 번 누르면 0.22초 쉼. 실수 확률은 누를 때마다 엉뚱한 사람을 먼저 누를 확률
   good=false: 처음 3명은 깨우고 그다음부터 가만히 있어 들킴. good=null: 아무것도 안 함 */
window.__bot_odd = (good, rt = .5, miss = 0) => {
  const K = window.__toegun.odd; if (good === null || !K) return; const at = {}; let busy = 0;
  const loop = () => { if (!window.__toegun || window.__toegun.odd !== K) return; const s = K.info(); if (s.done || s.over) return; requestAnimationFrame(loop); if (!s.started || s.t < busy || (good === false && s.n >= 3)) return;
    for (const e of s.emps) { if (e.st !== 'sleep') { delete at[e.i]; continue; } if (at[e.i] == null) at[e.i] = rt * (.7 + Math.random() * .6); }
    const c = s.emps.filter(e => e.st === 'sleep' && e.z >= at[e.i]).sort((a, b) => b.z - a.z)[0]; if (!c) return; busy = s.t + .22;
    if (Math.random() < miss) { const o = s.emps.filter(e => e.st === 'work' && e.huh <= 0); if (o.length) { K.wake(o[Math.floor(Math.random() * o.length)].i); busy = s.t + .45; return; } } K.wake(c.i); }; loop();
};
