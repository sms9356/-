add({ id: 'typo', d3: 'screen', name: '오탈자 찾기', cmd: '보고서에서 틀린 글자를 찾아 눌러라', hint: '하나만 다르게 적혀 있습니다 · 3번 · 멀쩡한 글자를 누르면 실패', boss: '보고서에 오타가 있던데. 찾아서 고치고 가게.', time: 20, lv: 2, icon: '🔤',
    setup(root, c) {
      const need = 3, w = XW(root, 'x-typo-wrap'), pool = (window.__typoForce ? window.__typoForce.map(i => TYPO_SET[i]) : shuffle(TYPO_SET.slice())).slice(0, need); let n = 0;
      if (window.__typoTest && window.__toegun) window.__toegun.typo = { set: TYPO_SET };
      /* 글자 폭: 한글 1, 띄어쓰기 .4 */
      const len = s => [...s].reduce((a, ch) => a + (ch === ' ' ? .4 : 1), 0);
      const round = () => {
        const [ok, bad] = pool[n], wrong = pick(bad), L = Math.max(len(ok), len(wrong));
        const cols = L <= 3 ? 6 : L <= 4 ? 5 : L <= 6 ? 4 : 3, N = cols * (3 + n), at = irand(0, N - 1);
        const grid = h('div', { class: 'x-typo', style: `grid-template-columns:repeat(${cols},minmax(0,1fr))` }, Array.from({ length: N }, (_, i) => h('button', { type: 'button', onclick: () => {
          if (c.over) return;
          if (i === at) { sfx.ok(); n++; if (n >= need) c.win(); else round(); }
          else c.fail(`멀쩡한 “${ok}”를 고쳤습니다.\n오타는 “${wrong}”였습니다.`);
        } }, i === at ? wrong : ok)));
        w.replaceChildren(h('span', { class: 'x-step' }, `${n + 1} / ${need}`), h('div', { class: 'x-sub' }, `“${ok}”가 아닌 글자를 찾으세요`), grid);
        /* 맞추기: 칸 안에서 한 줄로, 화면 안에 다 들어갈 때까지 */
        let fs = Math.min(26, Math.floor(620 / cols / (L + .9)));
        const over = () => w.scrollHeight > w.clientHeight + 1 || [...grid.children].some(b => b.scrollWidth > b.clientWidth + 1);
        grid.style.setProperty('--fs', fs + 'px');
        while (fs > 12 && over()) { fs--; grid.style.setProperty('--fs', fs + 'px'); }
      };
      round();
    } });
