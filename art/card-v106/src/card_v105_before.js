G.card = { id: 'card', name: '출입카드', cmd: '서류 더미를 치우고 내 사원증을 찾아라', hint: '서류를 끌어 치우기 · 김사원 사원증만 집기', boss: '사원증 없으면 문이 안 열릴 텐데?', time: 16,
  setup(root, c) {
    const W = root.clientWidth, H = root.clientHeight; let z = 5;
    root.append(CARDART.desk(W, H));
    const memo = h('button', { class: 'cd-memo', type: 'button', tabindex: '-1', 'aria-hidden': 'true', onclick: () => { if (c.over || memo.dataset.on) return; memo.dataset.on = '1'; mission('memo'); } }); root.append(memo);
    const names = shuffle(SHEETS.slice()); let ni = 0;
    const sheet = (x, y) => {
      const nm = names[ni++ % names.length];
      const el = h('div', { class: 'sheet', style: `left:${clamp(x, 4, W - 218)}px;top:${clamp(y, 4, H - 156)}px;--r:${rand(-8, 8).toFixed(1)}deg;z-index:${++z}` }, CARDART.sheet(nm), h('b', null, nm));
      let ox = 0, oy = 0, drag = false;
      el.addEventListener('pointerdown', e => { if (c.over) return; drag = true; try { el.setPointerCapture(e.pointerId); } catch (x2) {} const [px, py] = pt(e, root); ox = px - el.offsetLeft; oy = py - el.offsetTop; el.style.zIndex = ++z; el.classList.add('drag'); e.preventDefault(); });
      el.addEventListener('pointermove', e => { if (!drag) return; const [px, py] = pt(e, root); el.style.left = clamp(px - ox, -120, W - 90) + 'px'; el.style.top = clamp(py - oy, -80, H - 60) + 'px'; });
      const up = () => { drag = false; el.classList.remove('drag'); };
      el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
      root.append(el);
    };
    /* 사원증: 내 것 1장 + 동료 것 3~4장(매번 다른 사람) + 엉뚱한 카드 1장 */
    const badge = cd => {
      const ph = h('span', { class: 'id-ph' });
      if (cd.ok) ph.innerHTML = ME.replace('viewBox="0 0 16 29"', 'viewBox="1.5 0 12 12.5"'); else ph.append(h('img', { src: FACES[cd.n], alt: '', draggable: 'false' }));
      return h('button', { class: 'idc id strap', type: 'button', 'aria-label': `${cd.n} 사원증` }, h('span', { class: 'id-h' }, '지력상사'), ph, h('b', null, cd.n), h('span', { class: 'id-t' }, `${cd.team} · ${cd.role}`), h('i', { class: 'id-bar' }));
    };
    const other = cd => {
      const kids = [h('b', null, cd.n)];
      if (cd.k === 'coupon') kids.push(h('i', { class: 'cp' }, Array.from({ length: 10 }, (_, i) => h('u', { class: i < 9 ? 'on' : '' })))); else kids.push(h('span', null, cd.sub));
      return h('button', { class: 'idc mc k-' + cd.k + (cd.k === 'case' ? ' strap' : ''), type: 'button' }, kids);
    };
    const mates = shuffle(Object.keys(FACES)).slice(0, irand(3, 4)).map(nm => { const st = STAFF[nm] || { rank: '사원', team: pick(ID_TEAMS) }; return { id: true, n: nm, role: st.rank, team: st.team }; });
    const cards = shuffle([{ id: true, ok: true, n: '김사원', role: '사원', team: '영업팀' }, ...mates, shuffle(DECOY_CARDS.slice())[0]]);
    const slots = shuffle([0, 1, 2, 3, 4, 5, 6, 7]);
    cards.forEach((cd, i) => {
      const tall = cd.id || cd.k === 'case', cw = tall ? 104 : 128, ch = tall ? 146 : 80, col = slots[i] % 4, row = slots[i] >> 2;
      const x = 40 + col * 170 + rand(8, 170 - cw - 8), y = 34 + row * 244 + rand(tall ? 34 : 50, 244 - ch - 12);
      const el = cd.id ? badge(cd) : other(cd);
      el.style.cssText = `left:${x.toFixed(0)}px;top:${y.toFixed(0)}px;--r:${rand(-6, 6).toFixed(1)}deg;--hc:${(cd.id && { '총무팀': '#b8402f', '영업팀': '#c98a1c', '개발팀': '#33507a', '부장실': '#22355f' }[cd.team]) || pick(ID_BANDS)}`;
      el.addEventListener('click', () => { if (c.over) return; cd.ok ? c.win() : c.fail(cd.id ? `집어 든 카드: ${cd.n} ${cd.role}의 사원증\n남의 사원증으로는 퇴근 기록이 찍히지 않습니다.` : `집어 든 카드: ${cd.n}\n사원증이 아니면 문이 열리지 않습니다.`); });
      root.append(el);
      const cx = x + cw / 2, cy = y + ch / 2;
      for (let k = cd.ok ? 2 : irand(1, 2); k > 0; k--) sheet(cx - 107 + rand(-12, 12), cy - 76 + rand(-10, 10));
    });
    for (let k = 0; k < 3; k++) sheet(rand(30, W - 350), rand(20, H - 180));
  } };
