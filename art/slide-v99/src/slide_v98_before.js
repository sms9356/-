add({ id: 'slide', name: '증명사진 퍼즐', cmd: '조각을 밀어 지부장 사진을 맞춰라', hint: '빈칸 옆 조각을 누르면 밀립니다 · 번호 순서대로 · 막히면 반짝이는 조각', boss: '내 증명사진이 조각났더군. 맞춰 놓고 가게.', time: 36, lv: 2, icon: '🧩',
  setup(root, c) {
    const w = XW(root, 'x-wood'), bd = h('div', { class: 'x-slide', style: `--img:url(${BOSS_FACE.smug})` }), pos = [0, 1, 2, 3, 4, 5, 6, 7, 8]; let blank = 8, done = false;
    const adj = i => { const x = i % 3, y = (i / 3) | 0, o = []; if (x > 0) o.push(i - 1); if (x < 2) o.push(i + 1); if (y > 0) o.push(i - 3); if (y < 2) o.push(i + 3); return o; };
    const path = [8]; let prev = -1, idle = 0; for (let i = 0; i < (c.relax ? 3 : 4); i++) { const o = adj(blank).filter(j => j !== prev), j = pick(o); pos[blank] = pos[j]; pos[j] = 8; prev = blank; blank = j; path.push(j); }
    const tiles = []; for (let v = 0; v < 8; v++) { const t = h('button', { class: 'x-st', type: 'button', style: `background-position:${(v % 3) * 50}% ${((v / 3) | 0) * 50}%`, onclick: () => move(pos.indexOf(v)) }, h('b', null, String(v + 1))); tiles.push(t); bd.append(t); }
    const lay = () => tiles.forEach((t, v) => { const i = pos.indexOf(v); t.style.transform = `translate(${(i % 3) * 110}px,${((i / 3) | 0) * 110}px)`; t.classList.toggle('fit', i === v); t.classList.remove('hintme'); });
    function move(i) { if (done || c.over || !adj(blank).includes(i)) return; pos[blank] = pos[i]; pos[i] = 8; blank = i; idle = 0; if (path.length > 1 && path[path.length - 2] === i) path.pop(); else path.push(i); sfx.tap(); lay(); if (pos.every((v, j) => v === j)) { done = true; bd.classList.add('ok'); sfx.ok(); c.after(550, () => c.win()); } }
    c.on(window, 'keydown', e => { const d = { ArrowLeft: 1, ArrowRight: -1, ArrowUp: 3, ArrowDown: -3 }[e.code]; if (!d) return; e.preventDefault(); const j = blank + d; if (j < 0 || j > 8) return; if (Math.abs(d) === 1 && ((j / 3) | 0) !== ((blank / 3) | 0)) return; move(j); });
    const ref = h('div', { class: 'x-ref' }, h('img', { src: BOSS_FACE.smug, alt: '' }), h('small', null, '완성본')); w.append(h('div', { class: 'x-row x-mid' }, bd, ref)); lay();
    c.every(500, () => { if (done || c.over) return; idle += .5; if (idle >= (c.relax ? 2.5 : 4) && path.length > 1) { const v = pos[path[path.length - 2]]; if (v < 8) tiles[v].classList.add('hintme'); } });
  } });
