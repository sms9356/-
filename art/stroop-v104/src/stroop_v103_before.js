add({ id: 'stroop', d3: 'screen', name: '색깔 지시', cmd: '지시가 말하는 색을 골라라', hint: '“잉크 색”이면 글자가 칠해진 색, “글자 뜻”이면 글자가 말하는 색 · 틀리면 실패', boss: '빨간 펜으로 “파랑”이라고 써 놨네. 헷갈리지 말게.', time: 15, lv: 2, icon: '🎨',
  setup(root, c) {
    const COL = [['빨강', '#B8402F'], ['파랑', '#3b5bbd'], ['초록', '#3D755D'], ['노랑', '#c98a1e']], need = c.relax ? 4 : 6, w = XW(root); let n = 0;
    const round = () => { const word = irand(0, 3); let ink; do ink = irand(0, 3); while (ink === word); const byInk = Math.random() < .6, ans = byInk ? ink : word;
      w.replaceChildren(h('span', { class: 'x-step' }, `${n + 1} / ${need}`), h('div', { class: 'x-mode ' + (byInk ? 'ink' : 'word') }, byInk ? '잉크 색을 고르세요' : '글자 뜻을 고르세요'), h('div', { class: 'x-word', style: `color:${COL[ink][1]}` }, COL[word][0]),
        h('div', { class: 'x-row' }, COL.map((cc, i) => h('button', { class: 'btn', type: 'button', onclick: () => { if (c.over) return; if (i === ans) { sfx.ok(); n++; if (n >= need) c.win(); else round(); } else c.fail(byInk ? `글자는 ${COL[ink][0]}색으로 칠해져 있었습니다.` : `글자는 “${COL[word][0]}”이라고 적혀 있었습니다.`); } }, cc[0])))); };
    round();
  } });
