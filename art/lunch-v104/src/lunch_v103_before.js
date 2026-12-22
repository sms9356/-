add({ id: 'lunch', d3: 'screen', name: '점심 주문 받기', cmd: '누가 뭘 시켰는지 외워 맞혀라', hint: '주문은 잠깐만 보입니다 · 질문 두 번 · 틀리면 실패', boss: '중국집에 전화 좀 하게. 다들 뭐 먹는댔지?', time: 22, lv: 2, icon: '🍜',
  setup(root, c) {
    const MENU = ['짜장면', '짬뽕', '볶음밥', '탕수육', '군만두', '울면', '잡채밥', '마파두부'], who = shuffle(NAMES.slice()).slice(0, c.relax ? 3 : 4), menu = who.map(() => pick(MENU)), w = XW(root); let qn = 0; const order = shuffle(who.map((_, i) => i));
    const row = h('div', { class: 'x-ppl' }, who.map((nm, i) => h('div', { class: 'x-pp' }, h('em', { class: 'x-bub' }, menu[i]), pf(nm), h('b', null, nm))));
    const q = h('div', { class: 'x-q' }, '주문을 외우세요'), opts = h('div', { class: 'x-row' }); w.append(row, q, opts);
    const ask = () => { const i = order[qn], o = new Set([menu[i]]); while (o.size < 4) o.add(pick(MENU)); q.textContent = `${who[i]} 님이 시킨 메뉴는?`; [...row.children].forEach((el, j) => el.classList.toggle('ask', j === i));
      opts.replaceChildren(...shuffle([...o]).map(m => h('button', { class: 'btn', type: 'button', onclick: () => { if (c.over) return; if (m === menu[i]) { sfx.ok(); qn++; if (qn >= 2) c.win(); else ask(); } else c.fail(`${who[i]} 님은 ${menu[i]}을(를) 시켰습니다.\n${m}이(가) 배달돼 점심시간이 싸늘해졌습니다.`); } }, m))); };
    c.after(c.relax ? 4200 : 3400, () => { row.classList.add('hide'); ask(); });
  } });
