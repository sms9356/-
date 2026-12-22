add({ id: 'math', d3: 'screen', name: '영수증 합계', cmd: '회식 영수증의 합계를 골라라', hint: '암산해서 맞는 합계 클릭 · 틀리면 실패', boss: '영수증 합계 좀 불러 보게. 계산기는 없어.', time: 26, lv: 2, icon: '🧾',
  setup(root, c) {
    const MENU = [['김치찌개', 8000], ['된장찌개', 7500], ['제육볶음', 9000], ['공기밥', 1000], ['계란말이', 6500], ['소주', 5000], ['맥주', 5500], ['사이다', 2000], ['삼겹살', 15000], ['냉면', 9500], ['파전', 12000]], need = c.relax ? 2 : 3, w = XW(root); let n = 0;
    const round = () => { const items = shuffle(MENU.slice()).slice(0, 3 + Math.min(1, n)).map(m => ({ n: m[0], p: m[1], q: m[1] <= 6500 && Math.random() < .5 ? irand(2, 3) : 1 })), sum = items.reduce((a, i) => a + i.p * i.q, 0), o = new Set([sum]); while (o.size < 4) { const v = sum + pick([-2000, -1500, -1000, -500, 500, 1000, 1500, 2000]); if (v > 0) o.add(v); }
      w.replaceChildren(h('span', { class: 'x-step' }, `${n + 1} / ${need}`), h('div', { class: 'x-card x-rcpt' }, h('b', null, '(주)지력상사 회식'), items.map(i => h('p', null, h('span', null, i.n + (i.q > 1 ? ` × ${i.q}` : '')), h('em', null, (i.p * i.q).toLocaleString()))), h('p', { class: 'x-sum' }, h('span', null, '합계'), h('em', null, '?'))),
        h('div', { class: 'x-row' }, shuffle([...o]).map(v => h('button', { class: 'btn', type: 'button', onclick: () => { if (c.over) return; if (v === sum) { sfx.ok(); n++; if (n >= need) c.win(); else round(); } else c.fail(`합계는 ${sum.toLocaleString()}원이었습니다.\n${Math.abs(v - sum).toLocaleString()}원이 틀렸습니다.`); } }, v.toLocaleString() + '원')))); };
    round();
  } });
