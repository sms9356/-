add({ id: 'bridge', d3: 'screen', name: '징검다리 연휴', cmd: '연차 하루로 가장 길게 쉬는 날을 골라라', hint: '빨간 날(주말·공휴일) 사이에 낀 평일 하루를 클릭 · 틀리면 실패', boss: '연차? 하루만 써. 하루만.', time: 16, lv: 2, icon: '🗓️',
  setup(root, c) {
    const w = XW(root, 'x-top'), first = irand(0, 6), days = pick([30, 31]), wk = irand(1, 3), side = Math.random() < .5 ? 2 : 4, hol = [], cells = [];
    const dateAt = (week, dow) => week * 7 + dow - first + 1; let hd = dateAt(wk, side), ans = dateAt(wk, side === 2 ? 1 : 5); let dk = wk === 1 ? 3 : 1, dec = dateAt(dk, 3);
    hol.push(hd, dec); const cal = h('div', { class: 'x-cal' }, ['일', '월', '화', '수', '목', '금', '토'].map((d, i) => h('i', { class: i === 0 || i === 6 ? 'red' : '' }, d)));
    for (let i = 0; i < 42; i++) { const d = i - first + 1, dow = i % 7; if (d < 1 || d > days) { cal.append(h('span')); continue; } const red = dow === 0 || dow === 6 || hol.includes(d), b = h('button', { type: 'button', class: red ? 'red' : '', onclick: () => { if (c.over) return; if (red) { sfx.tap(); return; } if (d === ans) { b.classList.add('ok'); sfx.ok(); c.after(300, () => c.win()); } else c.fail(`${d}일에 연차를 냈습니다.\n${ans}일에 냈다면 나흘을 내리 쉴 수 있었습니다.`); } }, String(d), hol.includes(d) ? h('small', null, '공휴일') : null); cal.append(b); }
    w.append(h('div', { class: 'x-sub' }, `${irand(1, 12)}월 · 공휴일이 이틀 있습니다`), cal);
  } });
