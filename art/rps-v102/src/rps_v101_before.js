G.rps = { id: 'rps', name: '접대 가위바위보', cmd: '지부장이 시키는 대로 가위바위보를 하라', hint: '“져라”면 지고 “비겨라”면 비길 것 · 다섯 판', boss: '가위바위보 한 판 하지. 눈치껏 하게.', time: 16,
  setup(root, c) {
    const H = ['✊', '✌️', '🖐️'], N = ['바위', '가위', '보'], rounds = 5, per = c.relax ? 3 : 2; let r = 0, bh = 0, mode = 'lose', left = per, wait = false;
    const fb = h('div', { class: 'rp-boss', 'data-mood': 'smug' }); fb.innerHTML = BOSS;
    const hand = h('div', { class: 'rp-hand' }), ord = h('div', { class: 'rp-ord' }), bar = h('i'), cnt = h('p', { class: 'dot-hud' });
    const next = () => { r++; if (r > rounds) { c.win(); return; } bh = irand(0, 2); mode = Math.random() < .6 ? 'lose' : Math.random() < .6 ? 'draw' : 'win'; left = per; wait = false; hand.textContent = H[bh]; ord.textContent = mode === 'lose' ? '져라!' : mode === 'draw' ? '비겨라!' : '이겨 봐라!'; ord.dataset.m = mode; cnt.textContent = `${r} / ${rounds} 판`; fb.dataset.mood = mode === 'win' ? 'sus' : 'smug'; tone(500, .05, 'square', .04); };
    const btns = H.map((e, i) => h('button', { class: 'btn rp-btn', type: 'button', onclick: () => {
      if (c.over || wait) return; const res = i === bh ? 'draw' : (i + 1) % 3 === bh ? 'win' : 'lose';
      if (res !== mode) { c.fail(`지부장: ${N[bh]} · 나: ${N[i]}\n“${ord.textContent}”라고 했는데 ${res === 'win' ? '이겨' : res === 'lose' ? '져' : '비겨'} 버렸습니다.`); return; }
      wait = true; sfx.ok(); fb.dataset.mood = 'idle'; c.after(350, next);
    } }, h('i', null, e), N[i]));
    root.append(h('div', { class: 'pad col ctr' }, h('div', { class: 'rp-top' }, fb, hand, ord), h('div', { class: 'rp-bar' }, bar), h('div', { class: 'rp-btns' }, btns)), cnt);
    next();
    c.frame(dt => { if (wait) return; left -= dt; bar.style.transform = `scaleX(${Math.max(0, left / per)})`; if (left <= 0) c.fail('머뭇거리다 타이밍을 놓쳤습니다.\n“자네, 눈치가 없구먼.”'); });
  } };
