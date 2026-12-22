G.simon = { id: 'simon', name: '지시 복창', cmd: '지부장의 지시를 순서대로 따라 눌러라', hint: '불이 켜지는 순서를 외울 것 · 한 번 틀리면 실패', boss: '한 번만 말하네. 잘 듣게.', time: 12,
  setup(root, c) {
    const L = [['복사', '#3b5bbd', 330], ['결재', '#B8402F', 392], ['회의', '#3D755D', 494], ['보고', '#c98a1e', 587]], n = c.relax ? 4 : 5, gapMs = c.relax ? 640 : 500, seq = []; for (let k = 0; k < n; k++) seq.push(irand(0, 3));
    let i = 0, ready = false; const info = h('p', { class: 'sm-info' }, '지시를 잘 보세요…');
    const lit = k => { const b = pads[k]; b.classList.add('on'); tone(L[k][2], .16, 'square', .05); c.after(240, () => b.classList.remove('on')); };
    const pads = L.map((q, k) => { const b = h('button', { class: 'sm-pad', type: 'button', style: `--c:${q[1]}` }, q[0]); b.addEventListener('pointerdown', e => {
      e.preventDefault(); if (c.over || !ready) return; lit(k);
      if (k !== seq[i]) { c.fail(`${i + 1}번째 지시는 “${L[seq[i]][0]}”였습니다.\n“${q[0]}”를 눌렀습니다.`); return; }
      i++; info.textContent = `따라 누르세요 · ${i} / ${n}`; if (i >= n) c.win();
    }); return b; });
    root.append(h('div', { class: 'pad col ctr' }, info, h('div', { class: 'sm-grid' }, pads)));
    c.pause(true); seq.forEach((k, j) => c.after(600 + j * gapMs, () => lit(k)));
    c.after(600 + n * gapMs + 100, () => { ready = true; c.pause(false); info.textContent = `따라 누르세요 · 0 / ${n}`; });
  } };
