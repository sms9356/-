add({ id: 'floors', name: '엘리베이터 버튼', cmd: '사람들이 말한 층을 전부 눌러 줘라', hint: '말한 층을 외웠다가 버튼 클릭 · 말하지 않은 층을 누르면 실패', boss: '엘리베이터 버튼은 문 앞 사람이 누르는 거야.', time: 22, lv: 2, icon: '🛗',
  setup(root, c) {
    const FL = ['B2', 'B1', '1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12', '13', '14'], cnt = c.relax ? 3 : 4, want = shuffle(FL.slice()).slice(0, cnt), who = shuffle(NAMES.slice()).slice(0, cnt), SAY = ['층이요', '층 부탁해요', '층 좀 눌러 주세요', '층!'], w = XW(root, 'x-dark'), talk = h('div', { class: 'x-talk' }), pan = h('div', { class: 'x-panel' }); let ready = false, left = cnt;
    w.append(talk, pan);
    FL.slice().reverse().forEach(f => { const b = h('button', { class: 'x-fl', type: 'button', onclick: () => { if (!ready || c.over || b.classList.contains('on')) return; if (!want.includes(f)) { c.fail(`아무도 ${f}층을 말하지 않았습니다.\n엘리베이터가 엉뚱한 층에 섰습니다.`); return; } b.classList.add('on'); tone(700, .06, 'square', .05); if (--left === 0) c.after(350, () => c.win()); } }, f); pan.append(b); });
    want.forEach((f, i) => c.after(300 + i * (c.relax ? 1250 : 1000), () => { talk.replaceChildren(pf(who[i]), h('b', null, `${who[i]}: “${f}${pick(SAY)}”`)); tone(500 + i * 60, .05, 'square', .04); }));
    c.after(300 + cnt * (c.relax ? 1250 : 1000), () => { ready = true; talk.replaceChildren(h('b', null, '몇 층이라고 했더라…')); pan.classList.add('on'); });
  } });
