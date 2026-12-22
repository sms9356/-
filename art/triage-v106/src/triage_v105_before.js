G.triage = { id: 'triage', name: '야근 지시', cmd: '“오늘 마감” 업무만 눌러 처리하라', hint: '다른 업무를 누르거나 오늘 마감을 놓치면 실패', boss: '이것도, 이것도, 아 이것도 좀 보게.', time: 16, need: 7.2,
  setup(root, c) {
    const W = root.clientWidth, H = root.clientHeight, lanes = 4, cw = 184, ch = 74, total = 9, mustN = 4;
    const kinds = shuffle([...Array(mustN).fill(1), ...Array(total - mustN).fill(0)]);
    const decoys = ['내일 마감', '다음 주 마감', '오늘 마감 아님', '어제 마감', '오늘 회식', '내일 마감'];
    const tasks = shuffle(TASKS.slice()), cards = [], speed = c.relax ? 95 : 125, gap = c.relax ? 1.05 : 0.85;
    let spawned = 0, acc = gap - 0.2, lastLane = -1;
    root.append(h('div', { class: 'tri-floor' }));
    const check = () => { if (spawned >= total && cards.every(k => k.done || !k.must)) c.win(); };
    const spawn = () => {
      let lane; do { lane = irand(0, lanes - 1); } while (lane === lastLane); lastLane = lane;
      const must = !!kinds[spawned], tag = must ? '오늘 마감' : pick(decoys);
      const el = h('button', { class: 'tcard', type: 'button' }, h('b', null, tag), h('span', null, tasks[spawned % tasks.length]));
      const card = { el, must, done: false, y: -ch, x: lane * (W / lanes) + (W / lanes - cw) / 2 };
      const hit = e => {
        if (e) e.preventDefault(); if (c.over || card.done) return;
        if (must) { card.done = true; el.classList.add('ok'); sfx.ok(); c.after(220, () => el.remove()); check(); }
        else c.fail(`“${tag}” 업무까지 떠안았습니다.\n“오늘 마감”만 처리하면 됩니다.`);
      };
      el.addEventListener('pointerdown', hit); el.addEventListener('click', hit);
      el.style.transform = `translate(${card.x}px,${card.y}px)`;
      root.append(el); cards.push(card); spawned++; check();
    };
    c.frame(dt => {
      acc += dt; if (spawned < total && acc >= gap) { acc = 0; spawn(); }
      for (const k of cards) {
        if (k.done) continue;
        k.y += speed * dt; k.el.style.transform = `translate(${k.x}px,${k.y}px)`;
        if (k.y > H - 18) { if (k.must) { c.fail('“오늘 마감” 업무를 놓쳤습니다.'); return; } k.done = true; k.el.remove(); check(); }
      }
    });
  } };
