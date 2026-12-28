// 파일이 사라졌다(files) 봇: 화면의 실제 단추를 눌러 폴더 3개를 열고, 줄을 하나씩 읽은 뒤 파일 1개를 골라 제출. d = 반응(초), r = 한 줄 읽는 시간, e = 잘못 볼 확률
window.__bot = window.__bot || {}; window.__botSpec = window.__botSpec || {};
window.__bot.files = o => {
  const T = () => window.__toegun && window.__toegun.files, K0 = T(); if (!K0) return; const t0 = performance.now(), now = () => (performance.now() - t0) / 1000, rn = v => v * (.7 + Math.random() * .6);
  const click = e => { if (!e) return; const r = e.getBoundingClientRect(), a = { bubbles: true, cancelable: true, clientX: r.left + r.width / 2, clientY: r.top + r.height / 2, pointerId: 1 }; e.dispatchEvent(new PointerEvent('pointerdown', a)); e.dispatchEvent(new PointerEvent('pointerup', a)); e.dispatchEvent(new MouseEvent('click', a)); };
  const $ = s => document.querySelector('.fe ' + s), F = K0.files().slice().sort((a, b) => b.at - a.at), ans = K0.answer(), steps = [], folderOf = id => +F.find(f => f.id === id).folderId.slice(1), nm = id => F.find(f => f.id === id).name;
  const open = i => steps.push([rn(o.d), () => click($(`.fe-big[data-f="${i}"]`) || $(`.fe-tn[data-f="${i}"]`))]), read = i => steps.push([.25 + F.filter(f => folderOf(f.id) === i).length * rn(o.r), () => {}]);
  const pickRow = id => steps.push([rn(o.d), () => { const rows = [...document.querySelectorAll('.fe .fe-row')], n = nm(id); click(rows.find(r => r.querySelector('.nm').textContent.replace(/\u200b/g, '') === n)); }]), send = () => steps.push([rn(o.d), () => click($('.fe-go'))]);
  let want = ans; if (o.bad === 'near') want = F[1].id; else if (o.bad === 'far') want = F[F.length - 1].id; else if (!o.bad && Math.random() < (o.e || 0)) want = F[1 + Math.floor(Math.random() * 2)].id;
  if (o.bad === 'one') { open((folderOf(ans) + 1) % 3); steps.push([99, () => {}]); }
  else { for (const i of [0, 1, 2]) { open(i); read(i); if (o.e && Math.random() < .3) steps.push([.4, () => click(document.querySelectorAll('.fe .fe-head button')[1])]); } if (folderOf(want) !== 2) open(folderOf(want)); steps.push([.3, () => {}]); if (o.hint) steps.push([.2, () => click($('.fe-hint'))], [1, () => click($('.fe-pop em'))]); pickRow(want); if (o.bad !== 'hold') send(); }
  let k = 0, next = now() + (steps[0] ? steps[0][0] : 0); (function loop() { const S = T(); if (!S || S !== K0 || (S.st().st || (S.st().state === 'PLAYING' ? 'play' : 'end')) !== 'play' || k >= steps.length) return; if (now() >= next) { steps[k][1](); k++; if (steps[k]) next = now() + steps[k][0]; } requestAnimationFrame(loop); })();
};
/* near = 두 번째로 늦은 파일, far = 가장 오래된 파일, one = 폴더 하나만 열고 시간 초과, hold = 정답을 골라 두고 제출하지 않아 시간 초과 */
window.__botSpec.files = { good: { d: .3, r: .12, e: 0 }, human: { d: .75, r: .55, e: .12 }, bads: ['near', 'far', 'one', 'hold'], shotAt: 1.0, idle: 60 };
