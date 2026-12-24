/* 자판기 심부름(vend) 자동 플레이 봇 — 페이지 안에서 돎(addScriptTag 로 넣고 T.play('vend') 뒤에 부름)
   window.__bot_vend(good, 반응 초, 실수 확률, 지는 방법)
   good=true: 주문마다 읽고 찾는 시간(반응 초 × 6) 뒤 동전을 하나씩(반응 초 × 1) 넣고 음료를 누름. 실수 확률은 "주문 하나마다" 이며, 실수하면 다른 음료 / 100원 덜 / 100원 더 중 하나.
              실수의 절반은 누르기 전에 알아채서 반환하고 다시 넣음(사람처럼)
   good=false: 두 번째 주문에서 일부러 짐. 지는 방법 'wrong' | 'short' | 'over'(없으면 무작위). good=null: 아무것도 안 함(시간 초과) */
window.__bot_vend = (good, rt = .12, miss = 0, how) => {
  const K = window.__toegun.vend; if (good === null || !K) return; const live = () => window.__toegun && window.__toegun.vend === K && K.st().st === 'play', w = s => new Promise(r => setTimeout(r, s * 1000)), j = () => .7 + Math.random() * .6;
  const pay = async m => { while (m >= 500) { K.insert(500); m -= 500; await w(rt * j()); if (!live()) return false; } while (m > 0) { K.insert(100); m -= 100; await w(rt * j()); if (!live()) return false; } return true; };
  (async () => {
    while (live()) {
      const s = K.info(); if (s.lock || !s.started) { await w(.02); continue; }
      const cur = s.cur, p = s.want.price; await w(rt * 6 * j()); if (!live()) return;
      if (good === false && (s.n >= 1 || how)) { const k = how || ['wrong', 'short', 'over'][Math.floor(Math.random() * 3)]; await pay(k === 'short' ? Math.max(0, p - 200) : k === 'over' ? p + 300 : p); await w(.35); K.buy(k === 'wrong' ? (cur + 1) % 9 : cur); return; }
      if (Math.random() < miss) { const k = Math.floor(Math.random() * 3); if (!await pay(k === 1 ? p - 100 : k === 2 ? p + 100 : p)) return; await w(rt * 2); if (!live()) return; if (Math.random() < .5) { K.giveBack(); await w(rt * 4); if (!live()) return; } else { K.buy(k === 0 ? (cur + 1 + Math.floor(Math.random() * 8)) % 9 : cur); return; } }
      if (!await pay(p)) return; await w(rt * 1.5 * j()); if (!live()) return; K.buy(cur); await w(.05);
    }
  })();
};
