  dark: { id: 'dark', mis: 'dark', name: '정전된 창고', cmd: '손전등으로 퇴근 도장 세 개를 찾아라', hint: '불빛이 마우스(손가락)를 따라옵니다 · 도장을 클릭 · 빨간 물건은 −2초', boss: '창고는 정전이네. 거긴 왜 들어가나?', time: 24, icon: '🔦', prize: '진한 커피 2잔',
    reward() { S.boost = Math.max(S.boost, 2); },
    setup(root, c) {
      const W = root.clientWidth, need = 3, ROWS = [146, 268, 390, 512], N = 12, room = h('div', { class: 'dk-room' }), hud = h('p', { class: 'dk-hud' }), dark = h('div', { class: 'dk-dark' }); let found = 0;
      const show = () => { hud.textContent = `퇴근 도장 ${found} / ${need}`; }; show();
      const spots = shuffle([...Array(ROWS.length * N).keys()]), stampAt = new Set(spots.slice(0, need));
      ROWS.forEach((y, r) => { room.append(h('i', { class: 'dk-shelf', style: `top:${y}px` }));
        for (let i = 0; i < N; i++) { const id = r * N + i, x = 8 + i * ((W - 16) / N), cw = (W - 16) / N;
          if (stampAt.has(id)) { const b = h('button', { class: 'dk-st', type: 'button', 'aria-label': '퇴근 도장', style: `left:${(x + rand(6, cw - 34)).toFixed(0)}px;top:${y - 34}px`, onclick: () => { if (c.over || b.classList.contains('got')) return; b.classList.add('got'); found++; show(); sfx.ok(); if (found >= need) { c.pause(true); c.after(600, () => c.win()); } } }); room.append(b); continue; }
          const k = Math.random(); if (k < .14) continue;
          const kind = k < .44 ? 'box' : k < .64 ? 'bind' : k < .76 ? 'can' : k < .86 ? 'pile' : k < .93 ? 'ext' : 'redf', hh = kind === 'box' ? irand(40, 72) : kind === 'bind' ? irand(52, 66) : kind === 'can' ? 42 : kind === 'pile' ? irand(16, 30) : kind === 'ext' ? 62 : 56, ww = kind === 'ext' ? 24 : kind === 'can' ? 38 : kind === 'redf' ? 20 : Math.min(cw - 6, irand(46, 62));
          room.append(h('i', { class: 'dk-p ' + kind, onclick: kind === 'ext' || kind === 'redf' ? () => { if (!c.over) { c.penalty(2); tone(150, .12, 'sawtooth', .05); } } : null, style: `left:${(x + rand(2, Math.max(3, cw - ww - 2))).toFixed(0)}px;top:${y - hh}px;width:${ww}px;height:${hh}px;--h:${irand(0, 4)}` })); } });
      root.append(room, dark, hud);
      const aim = e => { const [x, y] = pt(e, root); root.style.setProperty('--mx', x.toFixed(0) + 'px'); root.style.setProperty('--my', y.toFixed(0) + 'px'); };
      root.style.setProperty('--mx', W / 2 + 'px'); root.style.setProperty('--my', '270px');
      c.on(root, 'pointermove', aim); c.on(root, 'pointerdown', aim); c.cleanup(() => { root.style.removeProperty('--mx'); root.style.removeProperty('--my'); });
    } }
