G.files = { id: 'files', name: '파일이 사라졌다', cmd: '가장 최근에 수정한 파일을 제출하라', hint: '폴더 3개를 모두 열어 확인 · 이름 말고 ‘수정한 시각’ 비교 · 제출은 1개', boss: '아까 그 파일 최신본, 어디 갔나?', time: 40,
  setup(root, c) {
    /* v6.7: 고정 폴더 3개 · 10파일 → 무작위 폴더 3개(이름 40종) · 폴더당 4~8파일(난이도) · 실제 날짜/시각 비교, 폴더 3개를 다 열어야 제출 가능.
       판정은 화면이 아니라 데이터(modifiedAt, FX_DATA.answerOf)로 함. 정답 여부는 DOM · CSS 어디에도 적지 않음. */
    if (!document.getElementById('fe-css')) document.head.append(h('style', { id: 'fe-css' }, FE_CSS));
    const T = window.__filesTest || null, D = FX_DATA, IC = hiIcons();
    const dk = T && T.diff || D.diffOf(c.tier, c.relax), mode = T && T.mode || 'A';
    const seed = T && T.seed != null ? T.seed : (Math.random() * 4294967296) >>> 0;
    const gm = D.generate(seed, dk, mode) || D.generate(seed + 1, dk, mode);
    const bagNext = (key, all, last) => { if (!FE_BAG[key].length) { FE_BAG[key] = shuffle(all.slice()); if (FE_BAG[key][0] === FE_BAG[last] && FE_BAG[key].length > 1) FE_BAG[key].push(FE_BAG[key].shift()); } const v = FE_BAG[key].shift(); FE_BAG[last] = v; return v; };
    const bgI = T && T.bg != null ? T.bg : T && T.map != null ? T.map % 5 : bagNext('bg', [0, 1, 2, 3, 4], 'lastBg');
    const sid = T && T.staff || bagNext('staff', FE_STAFF.map(s => s[0]), 'lastStaff');
    const staffName = FE_STAFF.find(s => s[0] === sid)[1];
    const M = D.MODES[mode], fill = s => s.replace('{x}', mode === 'C' ? FE_TYPE_SHORT[gm.arg] : gm.arg);
    const byId = new Map(gm.files.map(f => [f.id, f]));
    const fOf = id => gm.folders.find(f => f.id === id);
    const st = { state: 'INIT', difficulty: dk, missionType: mode, visited: new Set(), sel: null, hintUsed: false, bg: FE_BGS[bgI].id, characterId: sid, cur: null, sort: null, hist: [null], hi: 0 };
    const cov = { snd: {}, faces: {}, sorts: 0, back: 0, fwd: 0, keys: 0 };

    /* ---------- 소리 12종 ---------- */
    let nb = null;
    const noise = (sec, f, vol, when) => { if (opt.muted || !actx) return; try { if (!nb) { nb = actx.createBuffer(1, actx.sampleRate / 2, actx.sampleRate); const d = nb.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; } const s = actx.createBufferSource(), fl = actx.createBiquadFilter(), gn = actx.createGain(), t1 = actx.currentTime + (when || 0); s.buffer = nb; fl.type = 'bandpass'; fl.frequency.value = f; gn.gain.setValueAtTime(vol, t1); gn.gain.exponentialRampToValueAtTime(.0001, t1 + sec); s.connect(fl); fl.connect(gn); gn.connect(out()); s.start(t1); s.stop(t1 + sec + .05); } catch (e) {} };
    const SND = {
      boot: () => { [262, 330, 392, 523].forEach((f, i) => tone(f, .12, 'square', .035, i * .09)); },
      explorer: () => { tone(660, .05, 'square', .03); tone(990, .07, 'square', .03, .05); },
      folder: () => { noise(.06, 1800, .05); tone(440, .04, 'triangle', .04, .03); tone(587, .05, 'triangle', .04, .07); },
      file: () => { tone(880, .035, 'square', .03); noise(.05, 3000, .07); noise(.07, 4600, .05, .06); },
      paper: () => { for (let i = 0; i < 4; i++) noise(.045, 2200 + i * 700, .07, i * .035); },
      check: n => { noise(.05, 420, .12); tone(120, .08, 'sine', .1); [523, 659, 784].slice(0, n).forEach((f, i) => tone(f * (1 + n * .06), .09, 'triangle', .045, .04 + i * .06)); },
      ready: () => { [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, .12, 'triangle', .045, i * .06)); noise(.3, 6200, .03); },
      row: i => { noise(.04, 2600, .06); tone(587 * Math.pow(1.2, i), .08, 'triangle', .04); },
      stamp: () => { tone(84, .16, 'sine', .15); noise(.09, 700, .13); },
      late: () => { [784, 659, 523, 392].forEach((f, i) => tone(f, .16, 'triangle', .05, i * .13)); tone(98, .4, 'sine', .07, .5); },
      deselect: () => { tone(520, .04, 'square', .025); tone(390, .05, 'square', .025, .04); },
      key: () => noise(.025, 3200, .05),
      mouse: () => noise(.02, 5200, .06),
      hint: () => { [784, 988, 1175].forEach((f, i) => tone(f, .08, 'triangle', .04, i * .07)); },
      hurry: () => tone(1320, .05, 'square', .03),
      send: () => { for (let i = 0; i < 6; i++) tone(500 + i * 90, .05, 'square', .025, i * .1); },
      win: () => { [523, 659, 784, 1047].forEach((f, i) => tone(f, .14, 'square', .045, i * .1)); },
      fail: () => { tone(220, .2, 'sawtooth', .045); tone(165, .3, 'sawtooth', .045, .18); } };
    const play = k => { cov.snd[k] = (cov.snd[k] || 0) + 1; SND[k](); };

    /* v12.8: 창 다섯 색 · 눌리는 단추 · 창밖이 비치는 유리판. 정답과 관계있는 값은 여기에도 적지 않음 */
    const TH = [['#4a2f9a', '#8a3fb4', 'rgba(18,13,48,.82)', 'rgba(20,16,56,.76)', '#ff8ad8'], ['#b8643a', '#e79a55', 'rgba(74,44,66,.74)', 'rgba(62,44,74,.78)', '#ffd68a'], ['#24506e', '#3f7f9f', 'rgba(14,30,46,.82)', 'rgba(16,36,54,.74)', '#9adfff'], ['#96323f', '#dc6a34', 'rgba(70,20,46,.78)', 'rgba(62,22,52,.76)', '#ffc46a'], ['#3b6cac', '#6da6d6', 'rgba(32,56,96,.8)', 'rgba(30,50,90,.8)', '#dff2ff']][bgI];
    const fxCss = h('style', null, `
.fe2,.fe2 canvas,.fe2 img{image-rendering:auto}
.fe2{--ac:${TH[4]};font-family:'IBM Plex Sans KR','Noto Sans KR','Malgun Gothic',sans-serif;font-weight:600}
.fe2 .fe-go{font-size:20px;font-weight:700}.fe2 .fe-mis b,.fe2 .fe-time b{font-family:'Galmuri Display','Malgun Gothic',sans-serif}
.fe2 .fe-bg,.fe2 .fe-amb,.fe2 .fe-lt,.fe2 .fe-fxc,.fe2 .fe-hot{position:absolute;left:0;top:0;width:852px;height:548px;pointer-events:none}
.fe2 .fe-lt{z-index:5;opacity:.9;animation:fe2-lt 6s ease-in-out infinite alternate}@keyframes fe2-lt{from{opacity:.62}to{opacity:1}}
.fe2 .fe-fxc{z-index:9}.fe2 .fe-hot{z-index:5;opacity:0}
.fe2 .fe-dim{position:absolute;inset:0;z-index:8;pointer-events:none;opacity:0;transition:opacity .3s}
.fe2 .fe-dim.on{opacity:1;pointer-events:auto}.fe2 .fe-dim.d-send{background:radial-gradient(circle at 50% 42%,rgba(28,40,84,.72),rgba(8,10,28,.88))}.fe2 .fe-dim.d-win{background:radial-gradient(circle at 50% 40%,rgba(58,46,24,.95),rgba(12,16,34,.94) 72%)}.fe2 .fe-dim.d-bad{background:radial-gradient(circle at 50% 40%,rgba(66,22,34,.95),rgba(18,8,20,.95) 72%)}.fe2 .fe-dim.d-late{background:radial-gradient(circle at 50% 40%,rgba(36,36,78,.95),rgba(8,8,24,.95) 72%)}
.fe2 .fe-top{background:linear-gradient(90deg,rgba(10,8,26,.3) 18%,${TH[2]} 32%,${TH[2]} 70%,rgba(10,8,26,.3) 84%);border-bottom:2px solid var(--ac)}
.fe2 .fe-logo{font-size:14px;line-height:1.2;text-shadow:0 1px 3px #000}.fe2 .fe-logo b{font-size:15px}.fe2 .fe-mis b{font-size:20px;line-height:22px}.fe2 .fe-mis span{font-size:14.5px;line-height:18px;color:#eef3ff;margin-top:1px}
.fe2 .fe-tbtn{font-size:14px;border-radius:6px;font-weight:700;transition:transform .08s}.fe2 .fe-tbtn:active{transform:translateY(2px)}
.fe2 .fe-clip{height:228px;z-index:6;border-radius:7px;background:linear-gradient(#b9834a,#8d5c30)}.fe2 .fe-clip::before{border-radius:5px}
.fe2 .fe-paper{padding:6px 8px;font-size:14.5px;line-height:18px;border-radius:2px;background-image:repeating-linear-gradient(#fffaf0 0 17px,#e6eefb 17px 18px)}
.fe2 .fe-paper h4{font-size:15px;margin-bottom:3px}.fe2 .fe-cond{font-size:14px;line-height:17.5px;margin-top:4px;color:#252a40;word-break:keep-all}.fe2 .fe-prog{margin-top:8px;font-size:15px}.fe2 .fe-prog i{border-radius:3px}
.fe2 .fe-now{font-size:14px;line-height:17.5px;min-height:35px;word-break:keep-all;font-weight:700}
.fe2 .fe-char{top:290px;height:250px;z-index:6}.fe2 .fe-char canvas{height:250px}
.fe2 .fe-dsk{position:absolute;left:0;top:478px;width:174px;height:70px;z-index:6;pointer-events:none}
.fe2 .fe-bub{font-size:14px;line-height:17px;border-radius:8px;top:auto;bottom:208px;word-break:keep-all;text-align:center;box-shadow:0 0 0 2px #1b1530,0 3px 0 rgba(0,0,0,.35)}
.fe2 .fe-win{border-radius:8px;overflow:hidden;box-shadow:0 0 0 2px #141826,0 7px 0 rgba(8,8,22,.34)}
.fe2 .fe-win.open{animation:fe2-open .34s cubic-bezier(.2,1.5,.4,1) both}@keyframes fe2-open{from{transform:scale(.72) translateY(26px);opacity:0}to{transform:none;opacity:1}}
.fe2 .fe-win.warn{box-shadow:0 0 0 2px #141826,0 0 0 5px #e8463a}
.fe2 .fe-tt{font-size:13.5px;background:linear-gradient(90deg,${TH[0]},${TH[1]});font-weight:700}
.fe2 .fe-tt em{border-radius:3px}
.fe2 .fe-nb{border-radius:4px;transition:transform .07s}.fe2 .fe-nb:not(:disabled):active{transform:scale(.88)}
.fe2 .fe-path{font-size:14px;border-radius:4px;font-weight:700}
.fe2 .fe-tree{width:114px;padding:6px 3px}.fe2 .fe-tn.sub{padding-left:4px}.fe2 .fe-tn img{width:21px;height:17px}.fe2 .fe-tn{font-size:13.5px;letter-spacing:-.4px;gap:3px;border-radius:5px;transition:transform .09s,background .12s;padding:9px 2px}.fe2 .fe-tn:not([aria-current="true"]):hover{transform:translateX(3px)}.fe2 .fe-tn:active{transform:scale(.95)}
.fe2 .fe-tn[aria-current="true"]{background:linear-gradient(90deg,${TH[0]},${TH[1]})}
.fe2 .fe-tn .ok{display:none}.fe2 .fe-tn span{word-break:keep-all;overflow-wrap:anywhere}
.fe2 .fe-head,.fe2 .fe-row{grid-template-columns:15px 25px 1fr 117px 47px 36px;column-gap:3px;padding:0 5px}
.fe2 .fe-head{font-size:13.5px;font-weight:700}.fe2 .fe-head button{font-size:13.5px;font-weight:700;border-radius:4px}.fe2 .fe-head button:active{transform:translateY(1px)}
.fe2 .fe-row{font-weight:600;font-size:13.5px;transition:transform .09s}.fe2 .fe-row:not(.sel):hover{transform:translateX(3px)}.fe2 .fe-row:active{transform:scale(.985)}
.fe2 .fe-row .nm{line-height:15.6px;max-height:32px;letter-spacing:-.3px}.fe2 .fe-row .nm.lg{font-size:12.5px}.fe2 .fe-row .tm{font-size:14.5px;font-weight:700;letter-spacing:-.35px}.fe2 .fe-row .sz,.fe2 .fe-row .ty{font-size:12.5px;letter-spacing:-.4px}
.fe2 .fe-row.sel{background:linear-gradient(90deg,#2560bd,#3b82dc);box-shadow:inset 0 0 0 2px #ffd54a}
.fe2 .fe-row .cb{border-radius:3px}
.fe2 .fe-row.in{animation:fe2-in .24s cubic-bezier(.2,1.3,.5,1) both}@keyframes fe2-in{from{opacity:0;transform:translate(26px,8px)}to{opacity:1;transform:none}}
.fe2 .fe-root{padding:34px 14px}.fe2 .fe-big{font-size:15px;font-weight:700;border-radius:10px;padding:12px 4px;transition:transform .13s cubic-bezier(.2,1.6,.4,1),background .12s;animation:fe2-pop .42s cubic-bezier(.2,1.6,.4,1) both}
.fe2 .fe-big:nth-child(2){animation-delay:.07s}.fe2 .fe-big:nth-child(3){animation-delay:.14s}@keyframes fe2-pop{from{transform:translateY(34px) scale(.5);opacity:0}}
.fe2 .fe-big img{width:80px;height:65px}.fe2 .fe-big:hover{transform:translateY(-6px)}.fe2 .fe-big:active{transform:scale(.93)}
.fe2 .fe-root-msg{font-size:15px;margin-top:16px}
.fe2 .fe-load{justify-content:flex-start;padding-top:204px;font-size:14.5px;gap:7px}.fe2 .fe-load i{border-radius:7px}
.fe2 .fe-stat{font-size:13.5px}
.fe2 .fe-side,.fe2 .fe-bot{background:${TH[3]};border-radius:8px;box-shadow:0 0 0 2px #141826,inset 0 0 0 1px rgba(255,255,255,.2)}
.fe2 .fe-side{gap:6px}.fe2 .fe-side h5{font-size:14px;line-height:17px;margin-bottom:2px;color:#d5e0f8;font-weight:700}
.fe2 .fe-time.warn b{color:#fff1ea;text-shadow:2px 2px 0 #c2180c,0 0 2px #c2180c;animation:fe2-beat .5s ease-out infinite}@keyframes fe2-beat{0%{transform:scale(1.1)}60%,100%{transform:none}}.fe2 .fe-time b{transform-origin:0 50%}
.fe2 .fe-tbar{border-radius:4px;overflow:hidden}
.fe2 .fe-hint{border-radius:7px;font-size:14.5px;font-weight:700;transition:transform .08s}.fe2 .fe-hint:not(:disabled):hover{transform:translateY(-1px)}.fe2 .fe-hint:not(:disabled):active{transform:translateY(2px)}
.fe2 .fe-chk{font-size:14px}.fe2 .fe-chk li{padding:3px 0 3px 2px;gap:7px;color:#dbe3f5}.fe2 .fe-chk li i{border-radius:3px}
.fe2 .fe-prev{font-size:13.5px;line-height:17px;letter-spacing:-.3px;border-radius:6px;color:#e3e9f8;background:rgba(10,14,34,.72)}.fe2 .fe-prev b{font-size:13.5px;line-height:16px;margin-bottom:3px}.fe2 .fe-prev .no{color:#b9c4de;white-space:pre-line}.fe2 .fe-prev img{width:30px;height:35px;margin:0 auto 3px;animation:fe2-prev .26s cubic-bezier(.2,1.7,.4,1)}@keyframes fe2-prev{from{transform:scale(.4) translateY(-14px);opacity:0}}
.fe2 .fe-selbox{border-radius:6px;background:rgba(10,14,34,.72)}.fe2 .fe-selbox .t{font-size:15px}.fe2 .fe-selbox .t span{font-size:14.5px;color:#cfdaf2}
.fe2 .fe-clr{font-size:14px;border-radius:7px;font-weight:700;transition:transform .08s}.fe2 .fe-clr:not(:disabled):active{transform:translateY(2px)}
.fe2 .fe-go{border-radius:9px;transition:transform .08s;overflow:hidden}.fe2 .fe-go:active{transform:translateY(3px)}.fe2 .fe-go small{font:600 13.5px 'IBM Plex Sans KR','Malgun Gothic',sans-serif;margin-top:2px}
.fe2 .fe-go:not(.off)::after{content:"";position:absolute;left:0;top:-10px;width:34px;height:80px;background:rgba(255,255,255,.4);transform:translateX(-60px) rotate(18deg);animation:fe2-shine 1.5s ease-in-out infinite}@keyframes fe2-shine{55%,100%{transform:translateX(190px) rotate(18deg)}}
.fe2 .fe-pop{border-radius:9px;overflow:hidden}.fe2 .fe-pop .in{word-break:keep-all;font-size:14px;letter-spacing:-.2px}.fe2 .fe-pop.hintp{left:346px;width:342px}
.fe2 .fe-toast span{font-size:14.5px;border-radius:7px;font-weight:700}
.work.low:has(.fe2){animation:none;box-shadow:0 0 0 5px rgba(255,90,60,.55)}.work.low:has(.fe2) #lowfx{display:none}.work.low:has(.fe-fin){box-shadow:none}
@media (prefers-reduced-motion:reduce){.fe2 .fe-lt,.fe2 .fe-go:not(.off)::after,.fe2 .fe-big,.fe2 .fe-time.warn b{animation:none}}`);
    /* ---------- 화면 뼈대 ---------- */
    const el = (t, cls, kids, at) => h(t, Object.assign({ class: cls }, at || {}), kids);
    const bgCv = h('canvas', { class: 'fe-bg', width: 1704, height: 1096 }), bg = bgCv.getContext('2d'), ambCv = h('canvas', { class: 'fe-amb', width: 1278, height: 822 }), fxCv = h('canvas', { class: 'fe-fxc', width: 1278, height: 822 }), hotCv = h('canvas', { class: 'fe-hot', width: 213, height: 137 }), dim = h('div', { class: 'fe-dim' });
    /* 직원 캔버스: 실제 화면 픽셀 크기로 맞춰 그림(사용자 제공 전신 그림을 고품질로 줄임 · 늘이기 없음) */
    const chView = h('canvas', { width: 160, height: 178 });
    const bub = el('div', 'fe-bub');
    const progI = [0, 1, 2].map(() => h('i')), progN = h('b', null, '0 / 3'), nowEl = el('div', 'fe-now');
    const tmB = h('b', null, '0:40'), tmBar = el('div', 'fe-tbar', h('i')), tmBox = el('div', 'fe-time', [h('h5', null, '남은 시간'), tmB, tmBar]);
    const hintBtn = h('button', { class: 'fe-hint', type: 'button', onclick: () => doHint() }, '💡 힌트 (1회)');
    const chk = el('ul', 'fe-chk'), prev = el('div', 'fe-prev');
    const path = el('div', 'fe-path'), bBack = h('button', { class: 'fe-nb', type: 'button', title: '뒤로', onclick: () => nav(-1) }, '◀'), bFwd = h('button', { class: 'fe-nb', type: 'button', title: '앞으로', onclick: () => nav(1) }, '▶');
    const bUp = h('button', { class: 'fe-nb', type: 'button', title: '공유 드라이브로', onclick: () => go(null) }, '▲');
    const tree = el('div', 'fe-tree'), list = el('div', 'fe-list'), stat = el('div', 'fe-stat', [h('span'), h('span')]);
    const win = el('div', 'fe-win fe-px', [
      el('div', 'fe-tt', [h('i', { style: `background-image:url(${IC.drive})` }), h('span', null, '파일 탐색기 — 지력상사 공유 드라이브'), h('em', { 'aria-hidden': 'true' }, '_'), h('em', { 'aria-hidden': 'true' }, '□'), h('em', { 'aria-hidden': 'true' }, '×')]),
      el('div', 'fe-tool', [bBack, bFwd, bUp, path]), el('div', 'fe-body', [tree, list]), stat]);
    const selBox = el('div', 'fe-selbox'), bClr = h('button', { class: 'fe-clr', type: 'button', onclick: () => setSel(null, true) }, '선택 해제');
    const bGo = h('button', { class: 'fe-go', type: 'button', onclick: () => submit() }, ['제출하기', h('small')]);
    const toastEl = el('div', 'fe-toast', h('span'));
    const help = () => st.state !== 'PLAYING' ? null : pop('help', '도움말', [h('ul', null, [h('li', null, '왼쪽 폴더 3개를 모두 열어 보세요(진행 0/3 → 3/3).'), h('li', null, '세 폴더 전체에서 수정한 시각이 가장 늦은 파일 1개를 고릅니다.'), h('li', null, '파일 이름의 ‘최종’ · ‘FINAL’은 믿지 마세요.'), h('li', null, '열 머리(이름 · 수정한 시각 · 크기)를 누르면 지금 폴더 안에서만 정렬됩니다.'), h('li', null, '키보드: 1·2·3 폴더 · ↑↓ 파일 · Enter 제출 · Esc 선택 해제 · Backspace 뒤로')])], true);
    const wrap = el('div', 'fe fe2', [fxCss, bgCv, ambCv,
      el('div', 'fe-top', [el('div', 'fe-logo', [h('i', { style: `background-image:url(${IC.logo})` }), h('div', null, [h('b', null, '지력상사'), h('span', null, '미니게임' + (S.practice ? ' · 연습' : ''))])]),
        el('div', 'fe-mis', [h('b', null, fill(M.cmd) + '!'), h('span', null, '폴더 3개를 모두 확인하세요. 파일 이름은 믿지 말 것!')]),
        h('button', { class: 'fe-tbtn fe-px', type: 'button', onclick: help }, '? 도움말')]),
      el('div', 'fe-clip fe-px', el('div', 'fe-paper', [h('h4', null, '📋 미션 정보'),
        h('dl', null, [h('dt', null, '제한 시간'), h('dd', null, Math.round(c.limit / 1000) + '초'), h('dt', null, '난이도'), h('dd', null, D.DIFF[dk].name)]),
        el('div', 'fe-cond', fill(M.cond)), el('div', 'fe-prog', [...progI, progN]), nowEl])),
      el('div', 'fe-char', [chView, bub]), win,
      el('div', 'fe-side fe-px', [tmBox, hintBtn, h('div', null, [h('h5', null, '폴더 확인'), chk]), h('h5', { style: 'margin:0' }, '선택한 파일'), prev]),
      el('div', 'fe-bot fe-px', [selBox, bClr, bGo]), toastEl, el('div', 'fe-scan'), hotCv, dim, fxCv]);
    root.append(wrap);

    let popEl = null;
    function pop(cls, title, kids, closable) {
      if (popEl) popEl.remove();
      popEl = el('div', 'fe-pop ' + cls, [el('div', 'fe-tt', [h('span', null, title), closable ? h('em', { role: 'button', style: 'cursor:pointer', onclick: () => { popEl.remove(); popEl = null; } }, '×') : null]), el('div', 'in', kids)]);
      wrap.append(popEl); return popEl;
    }
    let tt = 0;
    const toast = s => { toastEl.firstChild.textContent = s; toastEl.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => toastEl.classList.remove('on'), 1600); };
    let bubT = 0;
    const say = (k, ms) => { const a = FE_LINES[k]; bub.textContent = a[Math.floor(Math.random() * a.length)]; bub.classList.add('on'); clearTimeout(bubT); bubT = setTimeout(() => bub.classList.remove('on'), ms || 2200); };

    /* v12.8: 폴더 · 파일 그림을 선명하게 다시 그림(작은 도트를 4배 늘리던 것 대신). 색 · 모양은 이름과 형식만으로 정해지고 정답과 무관 */
    function pFolder(q, kind, state, part) {   // 64×52 칸. part: 'back' 뒷장만 · 'front' 앞장만 · 없음 = 전부
      const C = { work: ['#ffe08a', '#f5bf3c', '#d99a1e', '#8a5a10'], trap: ['#cddcf0', '#9db3d2', '#7089ad', '#3c4f6c'], fun: ['#ffcfe0', '#f596b8', '#d56a92', '#84304f'] }[kind], open = state === 'open' || state === 'cur', g = (y0, y1, a, b) => { const v = q.createLinearGradient(0, y0, 0, y1); v.addColorStop(0, a); v.addColorStop(1, b); return v; };
      q.lineJoin = 'round';
      if (part !== 'front') { q.fillStyle = g(3, 48, C[2], C[2]); q.strokeStyle = '#231d2c'; q.lineWidth = 2.4; q.beginPath(); q.moveTo(4, 8); q.quadraticCurveTo(4, 4, 8, 4); q.lineTo(23, 4); q.lineTo(29, 10); q.lineTo(56, 10); q.quadraticCurveTo(60, 10, 60, 14); q.lineTo(60, 44); q.quadraticCurveTo(60, 48, 56, 48); q.lineTo(8, 48); q.quadraticCurveTo(4, 48, 4, 44); q.closePath(); q.fill(); q.stroke(); q.fillStyle = 'rgba(255,255,255,.35)'; q.fillRect(8, 6, 14, 2.4); }
      if (!part && open) { q.fillStyle = '#fffdf6'; q.strokeStyle = '#8d8578'; q.lineWidth = 1; q.fillRect(10, 8, 42, 24); q.strokeRect(10, 8, 42, 24); q.fillStyle = '#b7c3d8'; q.fillRect(15, 12, 24, 2); q.fillRect(15, 16, 30, 2); }
      if (part !== 'back') { const t0 = open ? 21 : 15; q.fillStyle = g(t0, 48, C[0], C[1]); q.strokeStyle = '#231d2c'; q.lineWidth = 2.4; q.beginPath(); if (open) { q.moveTo(9, t0); q.lineTo(62, t0); q.lineTo(57, 48); q.lineTo(5, 48); } else { q.moveTo(7, t0); q.lineTo(57, t0); q.quadraticCurveTo(60, t0, 60, t0 + 3); q.lineTo(60, 45); q.quadraticCurveTo(60, 48, 57, 48); q.lineTo(7, 48); q.quadraticCurveTo(4, 48, 4, 45); q.lineTo(4, t0 + 3); q.quadraticCurveTo(4, t0, 7, t0); } q.closePath(); q.fill(); q.stroke();
        q.fillStyle = 'rgba(255,255,255,.6)'; q.fillRect(open ? 12 : 8, t0 + 2, 44, 1.8); q.fillStyle = 'rgba(60,30,10,.14)'; q.fillRect(6, 43, 52, 3.6); q.fillStyle = 'rgba(255,255,255,.75)'; q.beginPath(); q.roundRect(open ? 15 : 12, t0 + 9, 22, 8, 2); q.fill(); q.fillStyle = C[3]; q.globalAlpha = .45; q.fillRect(open ? 18 : 15, t0 + 12, 15, 2); q.globalAlpha = 1; }
      if (!part && (state === 'seen' || state === 'cur')) { q.fillStyle = '#2fa75a'; q.strokeStyle = '#fff'; q.lineWidth = 2.2; q.beginPath(); q.arc(52, 40, 10.5, 0, 7); q.fill(); q.stroke(); q.lineWidth = 3; q.lineCap = 'round'; q.beginPath(); q.moveTo(47, 40.5); q.lineTo(51, 44.5); q.lineTo(57.5, 36.5); q.stroke(); }
    }
    function pFile(q, ext) {   // 48×56 칸
      const [col, dark, s] = { hwp: ['#3d86ea', '#1f55a8', '한'], docx: ['#3a55b4', '#22336f', 'W'], xlsx: ['#2a9d54', '#14662f', 'X'], pptx: ['#e8702e', '#9c3f0e', 'P'], pdf: ['#dc3b32', '#8e1a14', 'PDF'], txt: ['#7c8494', '#4a5160', 'TXT'], csv: ['#77b430', '#446e12', 'CSV'], zip: ['#d99a1e', '#80560a', 'ZIP'], png: ['#3aa0cf', '#1b617f', 'PNG'], jpg: ['#c8743a', '#7a3d14', 'JPG'] }[ext];
      const v = q.createLinearGradient(0, 2, 0, 54); v.addColorStop(0, '#ffffff'); v.addColorStop(1, '#e6ebf4'); q.lineJoin = 'round'; q.fillStyle = v; q.strokeStyle = '#231d2c'; q.lineWidth = 2.4; q.beginPath(); q.moveTo(6, 2); q.lineTo(31, 2); q.lineTo(43, 14); q.lineTo(43, 54); q.lineTo(6, 54); q.closePath(); q.fill(); q.stroke();
      q.fillStyle = '#c2cbdc'; q.beginPath(); q.moveTo(31, 2); q.lineTo(31, 14); q.lineTo(43, 14); q.closePath(); q.fill(); q.lineWidth = 1.8; q.stroke();
      if (ext === 'png' || ext === 'jpg') { q.fillStyle = ext === 'png' ? '#a8dcf4' : '#ffd9a0'; q.fillRect(11, 17, 27, 14); q.fillStyle = '#5aa85c'; q.beginPath(); q.moveTo(11, 31); q.lineTo(20, 21); q.lineTo(27, 28); q.lineTo(31, 24); q.lineTo(38, 31); q.fill(); q.fillStyle = '#fff6c0'; q.beginPath(); q.arc(32, 20.5, 2.4, 0, 7); q.fill(); }
      else if (ext === 'zip') { q.fillStyle = '#8a93a4'; for (let i = 0; i < 6; i++) q.fillRect(i % 2 ? 22 : 25.5, 4 + i * 4.4, 4, 3); }
      else { q.fillStyle = '#b4bfd4'; for (const [y, w] of [[10, 16], [17, 26], [24, 22]]) q.fillRect(11, y, w, 2.6); }
      q.fillStyle = col; q.strokeStyle = dark; q.lineWidth = 1.8; q.beginPath(); q.roundRect(1.5, 33, 34, 17, 3); q.fill(); q.stroke(); q.fillStyle = 'rgba(255,255,255,.28)'; q.fillRect(3.5, 34.6, 30, 3);
      q.fillStyle = '#fff'; q.font = `700 ${s.length > 1 ? 12 : 14.5}px 'IBM Plex Sans KR','Malgun Gothic',sans-serif`; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText(s, 18.5, 42.4);
    }
    function hiIcons() {
      const base = feIcons(); if (G.files.hi) return G.files.hi; const ic = Object.assign({}, base), mk0 = (w, hh, fn) => { const k = document.createElement('canvas'); k.width = w * 2; k.height = hh * 2; const q = k.getContext('2d'); q.scale(2, 2); fn(q); return k.toDataURL(); };
      for (const e of ['hwp', 'docx', 'xlsx', 'pptx', 'pdf', 'txt', 'csv', 'zip', 'png', 'jpg']) ic[e] = mk0(48, 56, q => pFile(q, e));
      ic.folder = {}; for (const k of ['work', 'trap', 'fun']) { ic.folder[k] = {}; for (const s of ['closed', 'open', 'seen', 'cur']) ic.folder[k][s] = mk0(64, 52, q => pFolder(q, k, s)); }
      ic.drive = mk0(32, 26, q => { q.fillStyle = '#dfe5ef'; q.strokeStyle = '#231d2c'; q.lineWidth = 1.8; q.beginPath(); q.roundRect(2, 5, 28, 17, 3); q.fill(); q.stroke(); q.fillStyle = '#aab6ca'; q.fillRect(3.5, 14, 25, 6.6); q.fillStyle = '#3ecb74'; q.beginPath(); q.arc(25, 17.4, 2, 0, 7); q.fill(); q.fillStyle = '#6f7d95'; q.fillRect(6, 16.4, 12, 2); });
      return document.fonts && document.fonts.status === 'loaded' ? (G.files.hi = ic) : ic;
    }
    /* ---- 효과 층(art/weak-v122/src/fx.js 를 네 업무에 끼워 넣음 · 852×548 좌표에 그리는 입자 · 고리 · 빛 · 글자, 전부 미리 구운 조각을 붙임) ---- */
    const FXL = (() => {
      const mk = (w, hh, s) => { const k = document.createElement('canvas'); k.width = Math.ceil(w * (s || 2)); k.height = Math.ceil(hh * (s || 2)); const q = k.getContext('2d'); q.scale(s || 2, s || 2); return [k, q]; };
      const RGB = { gold: '255,214,110', white: '255,250,235', red: '255,86,66', green: '110,240,150', blue: '110,190,255', ice: '196,238,255', orange: '255,150,70', pink: '255,140,190', violet: '176,130,255' }, GLOW = {}, STREAK = {}, STAR = {}, RAY = {}, EDGE = {};
      const glow = c0 => GLOW[c0] || (GLOW[c0] = (() => { const [k, q] = mk(64, 64), v = RGB[c0], gr = q.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, `rgba(${v},.95)`); gr.addColorStop(.35, `rgba(${v},.42)`); gr.addColorStop(1, `rgba(${v},0)`); q.fillStyle = gr; q.fillRect(0, 0, 64, 64); return k; })());
      const PUFF = {}, puff = v => PUFF[v] || (PUFF[v] = (() => { const [k, q] = mk(32, 32); for (const [x, y, r] of [[16, 16, 14], [11, 13, 8], [21, 12, 8], [19, 21, 8]]) { const gr = q.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, v); gr.addColorStop(1, 'rgba(0,0,0,0)'); q.globalAlpha = .5; q.fillStyle = gr; q.beginPath(); q.arc(x, y, r, 0, 6.29); q.fill(); } return k; })());
      const streak = c0 => STREAK[c0] || (STREAK[c0] = (() => { const [k, q] = mk(48, 8), v = RGB[c0], gr = q.createLinearGradient(0, 0, 48, 0); gr.addColorStop(0, `rgba(${v},0)`); gr.addColorStop(.75, `rgba(${v},.85)`); gr.addColorStop(1, 'rgba(255,255,255,.95)'); q.fillStyle = gr; q.beginPath(); q.moveTo(0, 4); q.lineTo(42, 1); q.arc(44, 4, 3, -1.5, 1.5); q.lineTo(0, 4); q.fill(); return k; })());
      const star = c0 => STAR[c0] || (STAR[c0] = (() => { const [k, q] = mk(32, 32), v = RGB[c0]; q.translate(16, 16); for (const [r, w, a] of [[15, 3.6, .55], [13, 2, 1]]) { q.fillStyle = `rgba(${a === 1 ? '255,255,255' : v},${a})`; q.beginPath(); for (let i = 0; i < 8; i++) { const an = i * Math.PI / 4, rr = i % 2 ? w : r; q.lineTo(Math.cos(an) * rr, Math.sin(an) * rr); } q.fill(); } return k; })());
      /* 돌아가는 빛살(한 장으로 구움, 바깥은 부드럽게 사라짐) */
      const rayCv = c0 => RAY[c0] || (RAY[c0] = (() => { const [k, q] = mk(512, 512, 1), v = RGB[c0], gr = q.createRadialGradient(256, 256, 0, 256, 256, 256); gr.addColorStop(0, `rgba(${v},.75)`); gr.addColorStop(.5, `rgba(${v},.28)`); gr.addColorStop(1, `rgba(${v},0)`); q.fillStyle = gr; q.translate(256, 256); for (let i = 0; i < 12; i++) { q.save(); q.rotate(i * Math.PI / 6); q.translate(-256, -256); q.beginPath(); q.moveTo(256, 256); q.lineTo(512, 226); q.lineTo(512, 286); q.fill(); q.restore(); } return k; })());
      /* 가장자리 빛 테(색마다 한 장) */
      const edgeCv = v => EDGE[v] || (EDGE[v] = (() => { const [k, q] = mk(284, 183, 1), gr = q.createRadialGradient(142, 92, 74, 142, 92, 172); gr.addColorStop(0, `rgba(${v},0)`); gr.addColorStop(1, `rgba(${v},1)`); q.fillStyle = gr; q.fillRect(0, 0, 284, 183); return k; })());
      const P = [], RI = [], GL = [], PO = [], pick1 = a => Array.isArray(a) ? a[Math.floor(Math.random() * a.length)] : a, F = (q, px) => { q.font = `900 ${px}px 'Galmuri11','Galmuri Display',sans-serif`; };
      const CONF = ['#ffd36b', '#8affa0', '#9ad0ff', '#ff9ab0', '#fff', '#c9a2ff'], LEAF = ['#8fd46a', '#6cc05a', '#cfe88a'];
      const put = o => { if (P.length < 420) P.push(Object.assign({ t: 0, vx: 0, vy: 0, g: 0, drag: 0, r: 0, vr: 0, s: 3, life: .7, k: 'dot', a: 1 }, o)); };
      /* 뿌리기: 부채꼴(ang ± spread) */
      const burst = (x, y, n, o) => { o = o || {}; const sp = o.sp || 160, wide = o.spread == null ? Math.PI : o.spread; for (let i = 0; i < n; i++) { const a = (o.ang || 0) + (Math.random() * 2 - 1) * wide, v = sp * (.35 + Math.random() * .8); put({ k: o.k || 'streak', c: pick1(o.c || 'gold'), x: x + (Math.random() - .5) * (o.w || 0), y: y + (Math.random() - .5) * (o.h || 0), vx: Math.cos(a) * v, vy: Math.sin(a) * v - (o.lift || 0), g: o.g == null ? 260 : o.g, drag: o.drag == null ? 1.6 : o.drag, s: (o.s || 3) * (.7 + Math.random() * .6), life: (o.life || .6) * (.7 + Math.random() * .5), r: Math.random() * 6.28, vr: (Math.random() - .5) * 10, a: o.a || 1 }); } };
      const ring = (x, y, r, c0, w, life) => RI.push({ x, y, r, c: RGB[c0] || c0, w: w || 6, t: 0, life: life || .5 });
      const flare = (x, y, r, c0, life, a) => GL.push({ x, y, r, c: c0, t: 0, life: life || .4, a: a || 1 });
      const pop = (s, x, y, c0, px, o) => PO.push(Object.assign({ s, x, y, c: c0 || '#fff', px: px || 22, t: 0, life: 1, rise: 34 }, o));
      const confetti = (x, y, n, w, up) => { for (let i = 0; i < n; i++) put({ k: 'conf', c: CONF[i % 6], x: x + (Math.random() - .5) * (w || 300), y: y + (Math.random() - .5) * 90, vx: (Math.random() - .5) * 380, vy: -(up == null ? 170 : up) - Math.random() * 220, g: 330, drag: .9, life: 2 + Math.random() * .6, r: Math.random() * 6, vr: (Math.random() - .5) * 13, s: 4 + Math.random() * 3 }); };
      const firework = (x, y, c0) => { flare(x, y, 90, c0, .45); ring(x, y, 74, c0, 5, .5); burst(x, y, 26, { c: [c0, 'white'], sp: 210, g: 130, life: .9, drag: 1.9 }); burst(x, y, 8, { k: 'star', c: c0, sp: 120, g: 60, life: .9, s: 9 }); };
      const step = dt => { const go = (A, f) => { for (let i = A.length - 1; i >= 0; i--) { const p = A[i]; p.t += dt; if (p.t >= p.life) A.splice(i, 1); else if (f) f(p); } };
        go(P, p => { const k = Math.max(0, 1 - p.drag * dt); p.vx *= k; p.vy = p.vy * k + p.g * dt; p.x += (p.vx + (p.sway ? Math.sin(p.t * 4 + p.r) * p.sway : 0)) * dt; p.y += p.vy * dt; if (p.k !== 'streak') p.r += p.vr * dt; }); go(RI); go(GL); go(PO); };
      const drawP = (g, p) => { const u = p.t / p.life, a = Math.min(1, (1 - u) * 1.8) * p.a; g.globalAlpha = a;
        if (p.k === 'streak') { const v = Math.hypot(p.vx, p.vy), l = Math.min(44, 8 + v * .11); g.save(); g.translate(p.x, p.y); g.rotate(Math.atan2(p.vy, p.vx)); g.drawImage(streak(p.c), -l, -p.s * .8, l, p.s * 1.6); g.restore(); }
        else if (p.k === 'glow') { const s = p.s * (1 - u * .5); g.drawImage(glow(p.c), p.x - s, p.y - s, s * 2, s * 2); }
        else if (p.k === 'star') { const s = p.s * (.6 + .4 * Math.sin(p.t * 14 + p.r)); g.drawImage(star(p.c), p.x - s, p.y - s, s * 2, s * 2); }
        else if (p.k === 'smoke') { const s = p.s * (1 + u * 1.8); g.globalAlpha = a * .8; g.drawImage(puff(p.c), p.x - s * 1.3, p.y - s * 1.3, s * 2.6, s * 2.6); }
        else if (p.k === 'ink') { g.fillStyle = p.c; g.beginPath(); g.ellipse(p.x, p.y, p.s * 1.25, p.s * .8, Math.atan2(p.vy, p.vx), 0, 6.29); g.fill(); }
        else if (p.k === 'snow') { g.strokeStyle = '#eaf8ff'; g.lineWidth = Math.max(1, p.s * .2); const s = p.s, ca = Math.cos(p.r), sa = Math.sin(p.r); g.beginPath(); for (let i = 0; i < 3; i++) { const an = p.r + i * Math.PI / 3, X = Math.cos(an) * s, Y = Math.sin(an) * s; g.moveTo(p.x - X, p.y - Y); g.lineTo(p.x + X, p.y + Y); } g.stroke(); }
        else { g.save(); g.translate(p.x, p.y); g.rotate(p.r); const fl = p.k === 'chip' || p.k === 'shard' ? 1 : .25 + .75 * Math.abs(Math.cos(p.t * 6 + p.s)); g.scale(1, fl); g.fillStyle = p.c;
          if (p.k === 'conf') g.fillRect(-p.s, -p.s * .6, p.s * 2, p.s * 1.2); else if (p.k === 'paper') { g.fillRect(-p.s, -p.s * 1.25, p.s * 2, p.s * 2.5); g.fillStyle = '#a9b0be'; for (let i = 0; i < 3; i++) g.fillRect(-p.s * .65, -p.s * .8 + i * p.s * .55, p.s * (i === 2 ? .7 : 1.3), Math.max(1, p.s * .14)); }
          else if (p.k === 'leaf') { g.beginPath(); g.moveTo(-p.s, 0); g.quadraticCurveTo(0, -p.s * .8, p.s, 0); g.quadraticCurveTo(0, p.s * .8, -p.s, 0); g.fill(); }
          else if (p.k === 'shard') { g.beginPath(); g.moveTo(-p.s, p.s * .5); g.lineTo(0, -p.s * 1.3); g.lineTo(p.s * .8, p.s * .7); g.fill(); g.fillStyle = 'rgba(255,255,255,.55)'; g.beginPath(); g.moveTo(-p.s, p.s * .5); g.lineTo(0, -p.s * 1.3); g.lineTo(-p.s * .1, p.s * .5); g.fill(); }
          else g.fillRect(-p.s, -p.s * .5, p.s * 2, p.s); g.restore(); } g.globalAlpha = 1; };
      const LIT = { streak: 1, glow: 1, star: 1 };
      /* 그리기: 빛은 더하기 합성, 나머지는 보통 합성 */
      const draw = g => { g.save(); g.lineCap = 'round'; for (const p of P) if (!LIT[p.k]) drawP(g, p);
        g.globalCompositeOperation = 'lighter'; for (const p of GL) { const u = p.t / p.life, s = p.r * (.6 + .5 * u); g.globalAlpha = (1 - u) * (1 - u) * p.a; g.drawImage(glow(p.c), p.x - s, p.y - s, s * 2, s * 2); } g.globalAlpha = 1; for (const p of P) if (LIT[p.k]) drawP(g, p); g.globalCompositeOperation = 'source-over';
        for (const p of RI) { const u = p.t / p.life, e = 1 - (1 - u) * (1 - u); g.strokeStyle = `rgba(${p.c},${(1 - u).toFixed(3)})`; g.lineWidth = Math.max(.6, p.w * (1 - u)); g.beginPath(); g.arc(p.x, p.y, p.r * (.25 + .75 * e), 0, 6.29); g.stroke(); } g.restore(); };
      const label = (g, s, x, y, px, col, lw) => { F(g, px); g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = lw || px * .26; g.strokeStyle = 'rgba(20,16,20,.94)'; g.strokeText(s, x, y); g.fillStyle = col; g.fillText(s, x, y); };
      const drawPop = g => { for (const p of PO) { const k = Math.min(1, p.t / .14), z = k < 1 ? .5 + .7 * k : 1 + .2 * Math.max(0, 1 - (p.t - .14) / .12); g.save(); g.globalAlpha = Math.min(1, (p.life - p.t) * 4); g.translate(p.x, p.y - p.t * p.rise); g.scale(z, z); label(g, p.s, 0, 0, p.px, p.c); g.restore(); } };
      const rays = (g, x, y, r, c0, a, rot) => { g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = a; g.translate(x, y); g.rotate(rot); g.drawImage(rayCv(c0), -r, -r, r * 2, r * 2); g.restore(); };
      const edge = (g, v, a, W, H) => { if (a <= .01) return; g.globalAlpha = Math.min(1, a); g.drawImage(edgeCv(v), 0, 0, W || 852, H || 548); g.globalAlpha = 1; };
      const spr = (g, kind, c0, x, y, s, a) => { g.globalAlpha = a == null ? 1 : a; g.drawImage(kind === 'star' ? star(c0) : glow(c0), x - s, y - s, s * 2, s * 2); g.globalAlpha = 1; };
      return { P, mk, put, burst, ring, flare, pop, confetti, firework, step, draw, drawPop, rays, edge, spr, label, streak, LEAF, CONF, RGB, clear: () => { P.length = RI.length = GL.length = PO.length = 0; } };
    })();
    /* ---- 여기까지 효과 층 ---- */
    Object.assign(FXL.RGB, { ember: '255,120,40' });
    const RM = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches), KF = (px, wt) => `${wt || 700} ${px}px 'IBM Plex Sans KR','Noto Sans KR','Malgun Gothic',sans-serif`;
    /* ---------- v12.8 캐릭터: 사용자 제공 직원 전신 그림(STAFF_FULL) 그대로, 책상 뒤에 섬. 실제 화면 픽셀로 한 번 줄여 두고 정수 칸으로만 움직임 ---------- */
    const SF = STAFF_FULL[sid], sImg = staffImg(sid);
    let act = 'idle', actUntil = 0, actNext = 'idle', t = 0, chC = null, chW = 0;
    const setAct = (a, sec, then) => { act = a; cov.faces[a] = 1; actUntil = sec ? t + sec : 0; actNext = then || 'idle'; };
    const EMO = { think: '?', panic: '!', hurry: 'sweat', despair: '…', cheer: '♪' };
    const drawChar = () => {
      if (act !== 'idle' && actUntil && t > actUntil) setAct(actNext);
      const r = chView.getBoundingClientRect(); if (!r.width) return; const dpr = window.devicePixelRatio || 1, W = Math.round(r.width * dpr), H = Math.round(r.height * dpr), k = W / 160;
      if (chView.width !== W || chView.height !== H) { chView.width = W; chView.height = H; }
      if (sImg.complete && sImg.naturalWidth && chW !== W) { chW = W; const s = 208 * k / SF.h; chC = document.createElement('canvas'); chC.width = Math.round(SF.w * s); chC.height = Math.round(SF.h * s); const q = chC.getContext('2d'); q.imageSmoothingEnabled = true; q.imageSmoothingQuality = 'high'; q.drawImage(sImg, 0, 0, chC.width, chC.height); chC.cx = Math.round(SF.cx * s); }
      const g = chView.getContext('2d'), P = v => Math.round(v * k); g.clearRect(0, 0, W, H); if (!chC) return;
      const jit = !RM && (act === 'hurry' || act === 'panic') ? (Math.floor(t * 20) % 2 ? 1 : -1) : 0, look = act === 'search' || act === 'monitor' ? (Math.floor(t * 1.1) % 2 ? 1 : -1) : 0;
      const hop = act === 'cheer' ? Math.abs(Math.sin(t * 9)) * 7 : act === 'panic' ? 4 : act === 'click' ? 2 : 0, y = P(40 + (act === 'despair' ? 9 : 0) + (Math.sin(t * 2.2) > .6 ? 1 : 0) + (act === 'keyboard' ? Math.floor(t * 12) % 2 : 0) - hop), x = P(80 + jit + look);
      g.drawImage(chC, x - chC.cx, y);
      const e = EMO[act]; if (e) { g.save(); g.translate(P(134), P(66)); g.scale(k, k); g.lineJoin = 'round';
        if (e === 'sweat') { const d = Math.floor(t * 3) % 2 * 2; g.fillStyle = '#9fdcff'; g.strokeStyle = '#1d3f66'; g.lineWidth = 2; g.beginPath(); g.moveTo(0, -11 + d); g.quadraticCurveTo(10, 4 + d, 0, 8 + d); g.quadraticCurveTo(-10, 4 + d, 0, -11 + d); g.fill(); g.stroke(); }
        else { g.font = KF(26); g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 6; g.strokeStyle = '#1b1530'; g.fillStyle = e === '!' ? '#ffd54a' : e === '?' ? '#bfe6ff' : '#ffb3d1'; g.strokeText(e, 0, 0); g.fillText(e, 0, 0); }
        g.restore(); }
    };

    /* ---------- v12.8 배경 5곳: 네온 켜진 밤 · 이른 아침 햇살 · 비 오는 날 · 노을 · 눈 오는 주말. 852×548 좌표를 2배로 한 번 굽고, 움직이는 것만 따로 그림 ---------- */
    const BGS = FE_BGS[bgI].id, MOOD = ['night', 'dawn', 'rain', 'sunset', 'snow'][bgI];
    const rnd = (() => { let a = 77 + bgI * 991; return () => (a = a * 16807 % 2147483647) / 2147483647; })(), rR = (a, b) => a + rnd() * (b - a);
    const PAL = [{ sky: ['#0a0d2e', '#231a5c', '#7a2f86'], far: '#2a2160', near: '#130f36', wall: '#2c2450', edge: '#5a4a92', desk: ['#6a4630', '#3a2418'], lit: ['#ffd97a', '#ff9ad8', '#8ae6ff'], on: .5 },
      { sky: ['#7fa6dc', '#ffc7a4', '#ffeebc'], far: '#d9a9a2', near: '#a9788a', wall: '#f0dcc0', edge: '#fff6e2', desk: ['#d99a5c', '#96602e'], lit: ['#fff0b8', '#ffdf9a'], on: .16 },
      { sky: ['#2f4152', '#516a80', '#8ba3b4'], far: '#50677a', near: '#2c3e4e', wall: '#6f7f8e', edge: '#a4b4c2', desk: ['#7c5c44', '#463224'], lit: ['#ffe6a8', '#cfe9ff'], on: .3 },
      { sky: ['#5b2f7e', '#e35a5c', '#ffc25e'], far: '#a2485f', near: '#552547', wall: '#9a5648', edge: '#ffb88a', desk: ['#b4683a', '#6a331c'], lit: ['#ffe08a', '#ffb45a'], on: .34 },
      { sky: ['#8fb0dc', '#c6daf0', '#f4f9ff'], far: '#b2c6de', near: '#7f9abb', wall: '#dbe4f0', edge: '#ffffff', desk: ['#c08d62', '#7c5236'], lit: ['#ffe9b0', '#ffffff'], on: .2 }][bgI];
    const lg = (q, x0, y0, x1, y1, ...cs) => { const v = q.createLinearGradient(x0, y0, x1, y1); cs.forEach((s, i) => v.addColorStop(i / Math.max(1, cs.length - 1), s)); return v; };
    const rg = (q, x, y, r, ...cs) => { const v = q.createRadialGradient(x, y, 0, x, y, r); cs.forEach((s, i) => v.addColorStop(i / Math.max(1, cs.length - 1), s)); return v; };
    const SUNP = MOOD === 'dawn' ? [30, 372] : [142, 384], NEON = [];
    { const q = bg; q.setTransform(2, 0, 0, 2, 0, 0); q.fillStyle = lg(q, 0, 0, 0, 500, ...PAL.sky); q.fillRect(0, 0, 852, 548);
      if (MOOD === 'night') { for (let i = 0; i < 90; i++) { q.fillStyle = `rgba(230,236,255,${rR(.3, 1).toFixed(2)})`; q.fillRect(rR(0, 852), rR(0, 300), rR(.8, 2), rR(.8, 2)); } q.fillStyle = rg(q, 166, 25, 34, 'rgba(255,246,206,.55)', 'rgba(255,246,206,.2)', 'rgba(255,246,206,0)'); q.fillRect(132, -9, 68, 68); q.fillStyle = '#fff4cf'; q.beginPath(); q.arc(166, 25, 14, 0, 7); q.fill(); q.fillStyle = '#e4d3a0'; q.beginPath(); q.arc(161, 21, 3, 0, 7); q.arc(171, 30, 3.6, 0, 7); q.fill(); }
      if (MOOD !== 'night') for (let i = 0; i < 26; i++) { const x = rR(-60, 852), y = i < 9 ? rR(4, 44) : rR(290, 400), w = rR(40, 130), c1 = { dawn: '255,244,226', rain: '58,76,94', sunset: '255,176,130', snow: '255,255,255' }[MOOD]; q.fillStyle = `rgba(${c1},${rR(.22, .5).toFixed(2)})`; q.beginPath(); q.ellipse(x, y, w * .5, 5 + w * .05, 0, 0, 7); q.ellipse(x + w * .22, y - 5, w * .26, 7, 0, 0, 7); q.fill(); }
      /* 건물 두 겹: 밝은 면 · 어두운 면 · 창 · (눈) 지붕 */
      for (const far of [1, 0]) { let x = -8; while (x < 860) { const w = far ? rR(22, 40) : rR(30, 54), hh = far ? rR(95, 196) : rR(38, 104), y = 506 - hh; q.fillStyle = far ? PAL.far : PAL.near; q.fillRect(x, y, w, hh); q.fillStyle = 'rgba(255,255,255,.1)'; q.fillRect(x, y, 3, hh); q.fillRect(x, y, w, 2); q.fillStyle = 'rgba(0,0,10,.18)'; q.fillRect(x + w * .68, y, w * .32, hh);
        for (let yy = y + 7; yy < 500; yy += 9) for (let xx = x + 5; xx < x + w - 6; xx += 7.5) { const on = rnd() < PAL.on; q.fillStyle = on ? PAL.lit[Math.floor(rnd() * PAL.lit.length)] : 'rgba(0,0,20,.24)'; q.globalAlpha = on ? rR(.6, 1) : 1; q.fillRect(xx, yy, 4, 5); } q.globalAlpha = 1;
        if (rnd() < .4) { q.fillStyle = far ? PAL.far : PAL.near; q.fillRect(x + w * .4, y - 13, 2, 13); q.fillRect(x + w * .4 - 4, y - 9, 10, 1.6); }
        if (MOOD === 'snow') { q.fillStyle = '#fff'; q.beginPath(); q.moveTo(x - 2, y + 3); q.quadraticCurveTo(x + w * .5, y - 7, x + w + 2, y + 3); q.lineTo(x + w + 2, y + 6); q.lineTo(x - 2, y + 6); q.fill(); } x += w + rR(0, far ? 3 : 12); }
        if (far) {
        if (MOOD === 'dawn' || MOOD === 'sunset') { const [x, y] = SUNP, hot = MOOD === 'dawn'; q.fillStyle = rg(q, x, y, 230, hot ? 'rgba(255,250,214,.98)' : 'rgba(255,226,130,.95)', hot ? 'rgba(255,226,160,.5)' : 'rgba(255,150,70,.5)', 'rgba(255,190,110,0)'); q.fillRect(x - 230, y - 230, 460, 460); q.fillStyle = hot ? '#fffbe4' : '#ffe48a'; q.beginPath(); q.arc(x, y, hot ? 21 : 27, 0, 7); q.fill(); if (!hot) { q.fillStyle = 'rgba(238,96,80,.5)'; for (let i = 0; i < 4; i++) q.fillRect(x - 40, y + i * 6, 80, 1.4 + i * .6); } }
          q.fillStyle = lg(q, 0, 400, 0, 506, 'rgba(255,255,255,0)', { night: 'rgba(196,70,190,.42)', dawn: 'rgba(255,240,206,.5)', rain: 'rgba(160,184,202,.62)', sunset: 'rgba(255,140,84,.34)', snow: 'rgba(255,255,255,.72)' }[MOOD]); q.fillRect(0, 380, 852, 126); } }
      /* 창틀(칸 사이 틈으로 보임) + 책상 */
      const bar = (x, y, w, hh, up) => { q.fillStyle = PAL.wall; q.fillRect(x, y, w, hh); q.fillStyle = PAL.edge; q.fillRect(x, y, up ? w : 1.6, up ? 1.6 : hh); q.fillStyle = 'rgba(0,0,0,.28)'; if (up) q.fillRect(x, y + hh - 1.8, w, 1.8); else q.fillRect(x + w - 1.8, y, 1.8, hh); };
      bar(0, 48, 852, 9, 1); bar(166, 48, 9, 460, 0); bar(690, 48, 9, 460, 0); bar(0, 48, 4, 460, 0); bar(846, 48, 6, 460, 0); bar(0, 494, 852, 8, 1); bar(166, 455, 686, 10, 1); q.fillStyle = lg(q, 0, 500, 0, 548, PAL.desk[0], PAL.desk[1]); q.fillRect(0, 502, 852, 46);
      if (MOOD === 'snow') { q.fillStyle = '#fff'; q.beginPath(); q.moveTo(0, 502); for (let i = 0; i <= 12; i++) q.lineTo(i * 14, 490 - 4 * Math.sin(i * 1.3) - (i % 3)); q.lineTo(168, 502); q.fill(); const fr = q.createLinearGradient(0, 280, 46, 330); fr.addColorStop(0, 'rgba(255,255,255,.8)'); fr.addColorStop(1, 'rgba(255,255,255,0)'); q.fillStyle = fr; q.fillRect(4, 284, 80, 90); } }
    /* 책상 앞면: 직원 앞에 놓임(자판 · 머그 · 분위기 소품) */
    const dsk = h('canvas', { class: 'fe-dsk', width: 348, height: 140 });
    { const q = dsk.getContext('2d'); q.scale(2, 2); q.translate(0, -478); q.fillStyle = 'rgba(10,6,20,.3)'; q.fillRect(0, 498, 174, 5); q.fillStyle = lg(q, 0, 502, 0, 522, PAL.desk[0], PAL.desk[0]); q.fillRect(0, 502, 174, 20); q.fillStyle = 'rgba(255,255,255,.3)'; q.fillRect(0, 502, 174, 1.8); q.fillStyle = lg(q, 0, 522, 0, 548, PAL.desk[1], '#1c120e'); q.fillRect(0, 522, 174, 26); q.fillStyle = 'rgba(0,0,0,.25)'; q.fillRect(0, 521, 174, 2.4);
      q.fillStyle = 'rgba(0,0,0,.32)'; q.beginPath(); q.ellipse(88, 518, 46, 4, 0, 0, 7); q.fill(); q.fillStyle = '#20243a'; q.beginPath(); q.moveTo(50, 503); q.lineTo(126, 503); q.lineTo(132, 517); q.lineTo(44, 517); q.closePath(); q.fill(); for (let r = 0; r < 3; r++) for (let i = 0; i < 11; i++) { const w = 6.4 + r * .4, x = 51.5 - r * 2 + i * (w + .5); q.fillStyle = i % 4 === 1 && r === 1 ? TH[4] : '#e8ebf5'; q.fillRect(x, 504.6 + r * 4.1, w - .7, 3.1); }
      q.fillStyle = 'rgba(0,0,0,.3)'; q.beginPath(); q.ellipse(24, 517, 14, 3.4, 0, 0, 7); q.fill(); q.strokeStyle = '#231d2c'; q.lineWidth = 2; q.beginPath(); q.arc(35, 505, 5, -1.3, 1.5); q.stroke(); q.fillStyle = lg(q, 13, 0, 34, 0, '#fff', '#c9cfde'); q.beginPath(); q.roundRect(13, 494, 21, 23, 4); q.fill(); q.stroke(); q.fillStyle = TH[1]; q.fillRect(14, 502, 19, 5); q.fillStyle = '#5b3a22'; q.beginPath(); q.ellipse(23.5, 496, 8.5, 2, 0, 0, 7); q.fill();
      q.lineWidth = 2; if (MOOD === 'snow') { q.fillStyle = '#2f8a56'; q.strokeStyle = '#173f2a'; for (const [y, w] of [[508, 13], [499, 10], [491, 7]]) { q.beginPath(); q.moveTo(152 - w, y); q.lineTo(152, y - 12); q.lineTo(152 + w, y); q.closePath(); q.fill(); q.stroke(); } q.fillStyle = '#8a5a30'; q.fillRect(149, 508, 6, 8); for (const [x, y, s] of [[147, 505, '#ff6a6a'], [156, 497, '#ffd54a'], [151, 489, '#8ae6ff']]) { q.fillStyle = s; q.beginPath(); q.arc(x, y, 2.2, 0, 7); q.fill(); } }
      else { q.strokeStyle = '#231d2c'; q.fillStyle = { night: '#4a3f7a', dawn: '#f2f4fa', rain: '#5b7488', sunset: '#d2693c' }[MOOD]; q.beginPath(); q.moveTo(143, 503); q.lineTo(163, 503); q.lineTo(160, 517); q.lineTo(146, 517); q.closePath(); q.fill(); q.stroke(); q.fillStyle = MOOD === 'sunset' ? '#f0b43c' : '#46a35c'; q.strokeStyle = MOOD === 'sunset' ? '#8a5a10' : '#1f5a33'; q.lineWidth = 1.4; for (const [a, l] of [[-2.5, 15], [-2, 19], [-1.57, 21], [-1.1, 19], [-.6, 15]]) { q.save(); q.translate(153, 504); q.rotate(a); q.beginPath(); q.moveTo(0, 0); q.quadraticCurveTo(l * .5, -5, l, 0); q.quadraticCurveTo(l * .5, 5, 0, 0); q.fill(); q.stroke(); q.restore(); } } }
    /* 화면 위로 번지는 창밖 빛: 작게 그려 크게 붙인 그림 한 장(글자를 가리지 않게 옅게, 가장자리 쪽으로) */
    const ltCv = h('canvas', { class: 'fe-lt', width: 213, height: 137 });
    { const q = ltCv.getContext('2d'); q.scale(.25, .25); const blob = (x, y, r, a) => { q.fillStyle = rg(q, x, y, r, a, a.replace(/[\d.]+\)$/, '0)')); q.fillRect(0, 0, 852, 548); }, beam = (x, w, a) => { q.fillStyle = lg(q, x, 0, x + 260, 548, a, a.replace(/[\d.]+\)$/, '.02)')); q.beginPath(); q.moveTo(x, 0); q.lineTo(x + w, 0); q.lineTo(x + w + 330, 548); q.lineTo(x + 300, 548); q.fill(); };
      if (MOOD === 'night') { blob(0, 420, 300, 'rgba(255,60,190,.24)'); blob(852, 120, 340, 'rgba(60,220,255,.26)'); blob(852, 548, 240, 'rgba(255,190,60,.14)'); }
      if (MOOD === 'dawn') { beam(60, 90, 'rgba(255,232,160,.34)'); beam(240, 60, 'rgba(255,232,160,.26)'); beam(400, 120, 'rgba(255,232,160,.24)'); blob(0, 400, 260, 'rgba(255,236,170,.34)'); }
      if (MOOD === 'rain') { q.fillStyle = lg(q, 0, 0, 0, 548, 'rgba(60,100,140,.24)', 'rgba(60,100,140,.08)', 'rgba(40,74,108,.24)'); q.fillRect(0, 0, 852, 548); for (let i = 0; i < 46; i++) { const e = rnd() < .5, x = e ? rR(0, 190) : rR(660, 852), y = rR(0, 548), l = rR(14, 70); q.fillStyle = `rgba(214,236,255,${rR(.1, .24).toFixed(2)})`; q.fillRect(x, y, rR(2, 5), l); } }
      if (MOOD === 'sunset') { for (const [x, y] of [[250, 60], [420, 60], [590, 60], [300, 250], [470, 250], [640, 250]]) { q.fillStyle = 'rgba(255,128,44,.19)'; q.beginPath(); q.moveTo(x, y); q.lineTo(x + 130, y + 16); q.lineTo(x + 180, y + 186); q.lineTo(x + 50, y + 166); q.fill(); } blob(0, 440, 330, 'rgba(255,120,50,.32)'); }
      if (MOOD === 'snow') { for (const [x, y] of [[0, 0], [852, 0], [0, 548], [852, 548]]) blob(x, y, 260, 'rgba(255,255,255,.44)'); blob(0, 380, 240, 'rgba(190,220,255,.3)'); } }
    wrap.insertBefore(dsk, win); wrap.append(ltCv);
    /* 움직이는 것 조각 */
    const spriteOf = (w, hh, fn) => { const [k, q] = FXL.mk(w, hh); fn(q); return k; }, rN = (n, f) => Array.from({ length: Math.round(n * (RM ? .4 : 1)) }, (_, i) => f(i));
    const DROP = MOOD === 'rain' && spriteOf(10, 40, q => { q.strokeStyle = lg(q, 8, 0, 2, 40, 'rgba(220,238,255,0)', 'rgba(230,244,255,.9)'); q.lineWidth = 1.7; q.beginPath(); q.moveTo(8, 0); q.lineTo(2, 39); q.stroke(); }), BEAD = MOOD === 'rain' && spriteOf(12, 46, q => { q.fillStyle = lg(q, 0, 0, 0, 38, 'rgba(210,232,250,0)', 'rgba(210,232,250,.4)'); q.fillRect(4.5, 0, 3, 38); q.fillStyle = 'rgba(214,236,252,.85)'; q.beginPath(); q.ellipse(6, 38, 4, 5.6, 0, 0, 7); q.fill(); q.fillStyle = '#fff'; q.beginPath(); q.arc(4.6, 36, 1.3, 0, 7); q.fill(); });
    const signOf = (s, col, vert) => { const w = vert ? 24 : 46, hh = vert ? 18 * s.length + 12 : 24; return [spriteOf(w + 20, hh + 20, q => { q.translate(10, 10); q.fillStyle = 'rgba(12,8,34,.92)'; q.beginPath(); q.roundRect(0, 0, w, hh, 5); q.fill(); q.strokeStyle = col; q.shadowColor = col; q.shadowBlur = 14; q.lineWidth = 2.4; q.stroke(); q.stroke(); q.shadowBlur = 8; q.fillStyle = '#fff'; q.font = "700 15px 'IBM Plex Sans KR','Malgun Gothic',sans-serif"; q.textAlign = 'center'; q.textBaseline = 'middle'; [...(vert ? s : [s])].forEach((c1, i) => q.fillText(c1, w / 2, vert ? 15 + i * 18 : hh / 2 + 1)); }), w + 20, hh + 20]; };
    if (MOOD === 'night') { NEON.push([signOf('야식', '#ff4fc0', 1), -4, 344, 0], [signOf('24시', '#48e0ff', 1), 132, 352, 1.7], [signOf('PC방', '#7dff9a'), -6, 440, 4.4], [signOf('OPEN', '#ffb63c'), 672, 2, 2.6]); }
    const PLANE = MOOD === 'sunset' && spriteOf(92, 16, q => { q.fillStyle = lg(q, 0, 0, 70, 0, 'rgba(255,240,220,0)', 'rgba(255,240,220,.85)'); q.fillRect(0, 7, 70, 2.6); q.fillStyle = '#4a2040'; q.beginPath(); q.ellipse(78, 8, 11, 2.6, 0, 0, 7); q.moveTo(74, 8); q.lineTo(68, 15); q.lineTo(80, 9); q.moveTo(69, 7); q.lineTo(65, 1); q.lineTo(73, 7); q.fill(); });
    const drops = MOOD === 'rain' ? rN(80, () => ({ x: rR(-10, 880), y: rR(0, 540), v: rR(560, 820), s: rR(.6, 1.2) })) : [], beads = MOOD === 'rain' ? rN(16, i => ({ x: i < 9 ? rR(8, 160) : rR(174, 846), y: rR(0, 500), p: rR(0, 6), s: rR(.6, 1.15) })) : [];
    const flakes = MOOD === 'snow' ? rN(90, i => ({ x: rR(0, 852), y: rR(0, 540), v: rR(24, 60), s: i % 4 ? rR(2, 4) : rR(4.4, 7), p: rR(0, 6) })) : [], motes = rN(MOOD === 'dawn' ? 34 : 10, () => ({ x: rR(4, 852), y: rR(0, 540), v: rR(4, 13), s: rR(1.6, 4), p: rR(0, 6) })), leaves = MOOD === 'sunset' ? rN(12, i => ({ x: i < 8 ? rR(0, 170) : rR(0, 852), y: rR(280, 500), v: rR(16, 34), p: rR(0, 6), s: rR(3.5, 6) })) : [];
    let bolt = 4, boltA = 0;
    const drawAmb = dt => { const q = ambCv.getContext('2d'); q.setTransform(1.5, 0, 0, 1.5, 0, 0); q.clearRect(0, 0, 852, 548);
      if (MOOD === 'night') for (const [[cv, w, hh], x, y, p] of NEON) { const bad = Math.sin(t * 1.3 + p * 7) > .93 && Math.sin(t * 47) > 0 && !RM; q.globalAlpha = bad ? .3 : .84 + .16 * Math.sin(t * 3 + p); q.drawImage(cv, x, y, w, hh); q.globalAlpha = 1; }
      if (MOOD === 'dawn') { FXL.rays(q, SUNP[0], SUNP[1], 330, 'gold', .3 + .06 * Math.sin(t * .8), RM ? 0 : t * .05); q.strokeStyle = '#6a4a5a'; q.lineWidth = 1.8; for (let i = 0; i < 3; i++) { const x = (t * 11 + i * 23) % 230 - 30, y = 336 + i * 9 + Math.sin(t + i) * 4, w = 5 + 2 * Math.sin(t * 7 + i); q.beginPath(); q.moveTo(x - 7, y - w * .5); q.quadraticCurveTo(x - 3, y - 3, x, y); q.quadraticCurveTo(x + 3, y - 3, x + 7, y - w * .5); q.stroke(); } }
      if (MOOD === 'sunset') { FXL.spr(q, 'glow', 'orange', SUNP[0], SUNP[1], 120 + 6 * Math.sin(t), .34); q.drawImage(PLANE, (t * 24) % 1000 - 110, 20, 92, 16); for (const l of leaves) { l.y += l.v * dt; l.x += Math.sin(t * 1.4 + l.p) * 26 * dt; if (l.y > 506) { l.y = 280; l.x = Math.random() * 176; } q.save(); q.translate(l.x, l.y); q.rotate(Math.sin(t * 1.6 + l.p) * 1.1); q.fillStyle = l.p > 3 ? '#ffc23e' : '#e8662e'; q.beginPath(); q.moveTo(-l.s * 1.4, 0); q.quadraticCurveTo(0, -l.s, l.s * 1.4, 0); q.quadraticCurveTo(0, l.s, -l.s * 1.4, 0); q.fill(); q.restore(); } }
      if (MOOD === 'rain') { q.globalAlpha = .8; for (const d of drops) { d.y += d.v * dt; d.x -= d.v * .16 * dt; if (d.y > 510) { d.y = -40; d.x = Math.random() * 900; } q.drawImage(DROP, d.x, d.y, 10 * d.s, 40 * d.s); } q.globalAlpha = 1; for (const b of beads) { b.y += Math.max(3, 60 * Math.sin(t * .9 + b.p)) * dt; if (b.y > 500) b.y = -46; q.drawImage(BEAD, b.x, b.y, 12 * b.s, 46 * b.s); }
        bolt -= dt; if (bolt < 0) { bolt = 6 + Math.random() * 6; if (!RM) boltA = 1; if (st.state === 'PLAYING') noise(1.1, 110, .05); } if (boltA > 0) { boltA = Math.max(0, boltA - dt * 2.4); q.globalAlpha = .55 * boltA * (boltA > .74 || boltA < .55 ? 1 : .3); q.fillStyle = '#e4f1ff'; q.fillRect(0, 0, 852, 548); q.globalAlpha = 1; } }
      if (MOOD === 'snow') { for (const f of flakes) { f.y += f.v * dt; f.x += Math.sin(t * .9 + f.p) * 14 * dt; if (f.y > 500) { f.y = -8; f.x = Math.random() * 852; } FXL.spr(q, 'glow', 'white', f.x, f.y, f.s * 1.5, .95); } q.strokeStyle = 'rgba(30,60,50,.8)'; q.lineWidth = 2; q.beginPath(); for (let i = 0; i <= 14; i++) q.lineTo(4 + i * 11.6, 294 + 6 * Math.abs(Math.sin(i * .785))); q.stroke(); for (let i = 0; i < 8; i++) { const x = 12 + i * 21, y = 302 + (i % 2) * 3, c1 = ['red', 'gold', 'green', 'blue'][i % 4]; FXL.spr(q, 'glow', c1, x, y, 15, .4 + .6 * Math.max(0, Math.sin(t * 2.4 + i * 2))); q.fillStyle = `rgb(${FXL.RGB[c1]})`; q.beginPath(); q.arc(x, y, 3, 0, 7); q.fill(); } }
      q.globalCompositeOperation = 'lighter'; for (const m of motes) { m.y -= m.v * dt; m.x += Math.sin(t * .5 + m.p) * 6 * dt; if (m.y < -6) { m.y = 500; m.x = Math.random() * 852; } FXL.spr(q, 'glow', MOOD === 'rain' || MOOD === 'snow' ? 'ice' : MOOD === 'night' ? 'pink' : 'gold', m.x, m.y, m.s * 2, .4 + .4 * Math.sin(t * 1.6 + m.p)); } q.globalCompositeOperation = 'source-over';
      for (let i = 0; i < 4; i++) { const p = (t * .5 + i / 4) % 1; FXL.spr(q, 'glow', 'white', 23 + Math.sin(t * 2 + i * 2) * 3, 492 - p * 30, 6 + p * 7, .45 * Math.sin(p * 3.1416)); }   // 머그 김
    };
    /* ---------- v12.8 효과: 폴더가 튀며 서류가 솟음 · 목록이 빛과 함께 바뀜 · 확인 도장 · 비교 준비 완료 · 고른 줄 빛 테두리 · 힌트 전구 · 남은 10초 ---------- */
    const fg = fxCv.getContext('2d'), Q = [];
    const cl = v => Math.max(0, Math.min(1, v)), eo = u => 1 - Math.pow(1 - cl(u), 3), eb = u => { const k = cl(u) - 1; return 1 + 2.6 * k * k * k + 1.6 * k * k; }, N_ = n => Math.max(1, Math.round(n * (RM ? .4 : 1)));
    const KT = (q, s, x, y, px, col, al, wt) => { q.font = KF(px, wt); q.textAlign = al || 'left'; q.textBaseline = 'middle'; q.fillStyle = col; q.fillText(s, x, y); };
    const RRp = (q, x, y, w, hh, r, f, s, lw) => { q.beginPath(); q.roundRect(x, y, w, hh, r); if (f) { q.fillStyle = f; q.fill(); } if (s) { q.strokeStyle = s; q.lineWidth = lw || 2; q.stroke(); } };
    /* 화면 요소의 자리(852×548 좌표) */
    const box = e => { const r = e.getBoundingClientRect(), w = wrap.getBoundingClientRect(), k = 852 / (w.width || 852); return [(r.left - w.left) * k, (r.top - w.top) * k, r.width * k, r.height * k]; }, mid = e => { const b = box(e); return [b[0] + b[2] / 2, b[1] + b[3] / 2]; };
    /* 한 가지 연출 = 시간(초)과 그리는 함수. key 가 같으면 앞의 것을 지우고 새로 */
    const fx = (life, fn, key) => { if (key) for (let i = Q.length - 1; i >= 0; i--) if (Q[i].key === key) Q.splice(i, 1); Q.push({ t: 0, life, fn, key, once: {} }); };
    const at = (o, k, when, fn) => { if (o.t >= when && !o.once[k]) { o.once[k] = 1; fn(); } };
    const comet = (g, ax, ay, bx, by, u, c0, lift, sz) => { g.globalCompositeOperation = 'lighter'; for (let j = 0; j < 8; j++) { const v = Math.max(0, u - j * .05), w = 1 - v, mx = (ax + bx) / 2, my = Math.min(ay, by) - (lift || 0); FXL.spr(g, 'glow', c0, w * w * ax + 2 * w * v * mx + v * v * bx, w * w * ay + 2 * w * v * my + v * v * by, (sz || 16) - j * 1.4, .85 - j * .09); } g.globalCompositeOperation = 'source-over'; };
    const edgePt = (b, u) => { const [x, y, w, hh] = b, L = 2 * (w + hh); let d = ((u % 1) + 1) % 1 * L; if (d < w) return [x + d, y]; d -= w; if (d < hh) return [x + w, y + d]; d -= hh; if (d < w) return [x + w - d, y + hh]; return [x, y + hh - (d - w)]; };
    const FOLD = {}, foldSpr = kind => FOLD[kind] || (FOLD[kind] = ['back', 'front'].map(p => spriteOf(128, 104, q => { q.scale(2, 2); pFolder(q, kind, 'open', p); })));
    const SHEET = spriteOf(44, 54, q => { q.fillStyle = 'rgba(0,0,0,.25)'; q.fillRect(4, 5, 37, 47); q.fillStyle = lg(q, 0, 0, 0, 50, '#ffffff', '#eceff7'); q.strokeStyle = '#4a4660'; q.lineWidth = 1.8; q.fillRect(2, 2, 37, 47); q.strokeRect(2, 2, 37, 47); q.fillStyle = '#9fb2d2'; q.fillRect(8, 9, 16, 3); q.fillStyle = '#c4cddd'; for (let i = 0; i < 5; i++) q.fillRect(8, 17 + i * 5.6, i === 4 ? 14 : 25, 2.4); });
    const CHECK = spriteOf(40, 40, q => { RRp(q, 3, 3, 34, 34, 9, lg(q, 0, 3, 0, 37, '#5fe08c', '#23914c'), '#fff', 3); q.strokeStyle = '#fff'; q.lineWidth = 6; q.lineCap = q.lineJoin = 'round'; q.beginPath(); q.moveTo(11, 21); q.lineTo(18, 28); q.lineTo(30, 12); q.stroke(); });
    const BULB = spriteOf(80, 96, q => { q.translate(40, 40); q.fillStyle = rg(q, 0, 0, 40, 'rgba(255,240,150,.95)', 'rgba(255,214,90,.35)', 'rgba(255,214,90,0)'); q.fillRect(-40, -40, 80, 80); q.strokeStyle = '#3a2a10'; q.lineWidth = 2.6; q.fillStyle = lg(q, 0, -24, 0, 22, '#fffbe0', '#ffcf3e'); q.beginPath(); q.arc(0, -2, 22, 2.35, .79); q.quadraticCurveTo(9, 19, 9, 24); q.lineTo(-9, 24); q.quadraticCurveTo(-9, 19, -15.5, 13.6); q.closePath(); q.fill(); q.stroke(); q.strokeStyle = '#c87a12'; q.lineWidth = 2.2; q.beginPath(); q.moveTo(-5, 22); q.lineTo(-7, 2); q.lineTo(-2, 8); q.lineTo(2, 2); q.lineTo(7, 8); q.lineTo(5, 22); q.stroke(); q.fillStyle = 'rgba(255,255,255,.9)'; q.beginPath(); q.ellipse(-10, -11, 3.6, 7, .6, 0, 7); q.fill(); RRp(q, -9, 25, 18, 6, 2, '#aab2c2', '#3a2a10', 2); RRp(q, -7, 32, 14, 6, 2, '#8a93a6', '#3a2a10', 2); });
    const READY = spriteOf(392, 48, q => { RRp(q, 4, 5, 384, 38, 19, lg(q, 0, 5, 0, 43, '#2c3a6e', '#141b3c'), '#ffd35c', 3); ['work', 'trap', 'fun'].forEach((k, i) => { q.save(); q.translate(18 + i * 25, 14); q.scale(.36, .36); pFolder(q, k, 'seen'); q.restore(); }); KT(q, '비교 준비 완료!', 104, 24.5, 20, '#ffe27a'); KT(q, '1개 골라 제출', 370, 25, 15.5, '#e6ecff', 'right'); });
    const GLARE = spriteOf(150, 60, q => { q.fillStyle = lg(q, 0, 0, 150, 0, 'rgba(255,255,255,0)', 'rgba(255,255,255,.55)', 'rgba(255,255,255,.12)', 'rgba(255,255,255,.4)', 'rgba(255,255,255,0)'); q.fillRect(0, 0, 150, 60); });
    { const q = hotCv.getContext('2d'); q.scale(.25, .25); const v = q.createRadialGradient(426, 274, 300, 426, 274, 520); v.addColorStop(0, 'rgba(255,40,30,0)'); v.addColorStop(1, 'rgba(255,40,30,.95)'); q.fillStyle = v; q.fillRect(0, 0, 852, 548); }
    const LISTB = [292, 114, 398, 322], MIDX = 491;

    /* 폴더 열기: 어느 폴더든 똑같은 연출(서류 다섯 장) */
    const fxOpen = fid => { const i = gm.folders.findIndex(f => f.id === fid), src = (st.cur === null && list.querySelector(`.fe-big[data-f="${i}"] img`)) || tree.querySelector(`.fe-tn[data-f="${i}"] img`), [sx, sy] = src ? mid(src) : [MIDX, 230], [bk, ft] = foldSpr(feKind(gm.folders[i].name));
      FXL.ring(sx, sy, 60, 'gold', 6, .3); FXL.burst(sx, sy, N_(10), { c: ['gold', 'white'], sp: 220, life: .4, g: 0 });
      fx(.5, (g, u, o) => { const k = eo(o.t / .11), x = sx + (MIDX - sx) * k, y = sy + (238 - sy) * k, s = (.5 + .5 * eb(o.t / .22)) * (1 + .06 * Math.sin(o.t * 30) * (1 - cl(o.t / .3))), a = 1 - cl((o.t - .3) / .18), w = 128 * s, hh = 104 * s; g.globalAlpha = a;
        g.drawImage(bk, x - w / 2, y - hh / 2, w, hh);
        for (let j = 0; j < 5; j++) { const p = eo((o.t - .08 - j * .02) / .28); if (p <= 0) continue; g.save(); g.translate(x + (j - 2) * (8 + 26 * p), y - 10 - p * (62 - Math.abs(j - 2) * 11)); g.rotate((j - 2) * .2 * p); g.drawImage(SHEET, -22, -27, 44, 54); g.restore(); }
        g.drawImage(ft, x - w / 2, y - hh / 2, w, hh); g.globalAlpha = 1;
        at(o, 'a', .12, () => { SND.paper(); FXL.ring(MIDX, 238, 110, 'white', 5, .34); FXL.burst(MIDX, 214, N_(16), { c: ['gold', 'white', 'ice'], ang: -1.57, spread: 1.2, sp: 260, life: .55 }); FXL.burst(MIDX, 210, N_(5), { k: 'star', c: 'gold', ang: -1.57, spread: 1.3, sp: 170, g: 90, life: .6, s: 8 }); }); }, 'open'); };
    /* 목록이 바뀔 때: 위에서 아래로 빛띠 */
    const fxList = () => fx(.36, (g, u) => { const y = LISTB[1] + LISTB[3] * eo(u); g.globalCompositeOperation = 'lighter'; g.globalAlpha = .75 * (1 - u); g.drawImage(FXL.streak('ice'), LISTB[0], y - 9, LISTB[2], 18); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; }, 'list');
    /* 폴더 확인 칸에 체크 도장 */
    const fxCheck = (i, n) => { const li = chk.children[i], b = li && mid(li.firstChild); if (!b) return; const pb = progI[n - 1] && mid(progI[n - 1]);
      fx(.5, (g, u, o) => { const s = o.t < .16 ? 3.4 - 2.4 * eo(o.t / .16) : 1 + .25 * Math.max(0, 1 - (o.t - .16) / .12), z = 19 * s; g.globalAlpha = Math.min(1, o.t * 14) * (1 - cl((o.t - .4) / .1)); g.drawImage(CHECK, b[0] - z / 2, b[1] - z / 2, z, z); g.globalAlpha = 1;
        at(o, 'a', .15, () => { SND.check(n); FXL.ring(b[0], b[1], 40, 'green', 6, .4); FXL.burst(b[0], b[1], N_(16 + n * 5), { c: ['green', 'white', 'gold'], sp: 210, life: .55 }); if (pb) { FXL.ring(pb[0], pb[1], 26, 'green', 4, .35); FXL.burst(pb[0], pb[1], N_(8), { k: 'star', c: 'green', sp: 90, g: 40, life: .5, s: 6 }); } }); }); };
    /* 세 폴더를 다 연 순간: 도장 셋에서 제출 단추로 빛이 모이고 띠가 뜸 */
    const fxReady = () => { const ps = [...chk.children].map(li => mid(li.firstChild)), [bx, by] = mid(bGo);
      fx(2, (g, u, o) => { for (let i = 0; i < 3; i++) { const v = (o.t - i * .07) / .42; if (v > 0 && v < 1) comet(g, ps[i][0], ps[i][1], bx, by, v, 'gold', -20); }
        at(o, 'a', .5, () => { SND.ready(); FXL.ring(bx, by, 96, 'gold', 8, .55); FXL.flare(bx, by, 110, 'gold', .5); FXL.burst(bx, by, N_(28), { c: ['gold', 'green', 'white'], sp: 270, life: .7 }); });
        const k = o.t - .28; if (k > 0) { const s = eb(k / .26), a = Math.min(1, (o.life - o.t) * 4), w = 392 * s, hh = 48 * s; g.globalAlpha = a; g.drawImage(READY, MIDX - w / 2, 434 - hh / 2, w, hh); g.globalAlpha = 1; at(o, 'b', .42, () => { FXL.burst(MIDX - 130, 434, N_(8), { k: 'star', c: 'gold', sp: 130, g: 60, life: .7, s: 9 }); FXL.burst(MIDX + 130, 434, N_(8), { k: 'star', c: 'gold', sp: 130, g: 60, life: .7, s: 9 }); }); } }, 'ready'); };
    /* 파일 고르기: 고른 줄 테두리를 도는 빛 + 종이가 「선택한 파일」 칸으로. 모든 파일이 똑같음 */
    const fxPick = () => { const row = rowsEl && [...rowsEl.children].find(r => r._id === st.sel); if (!row) return; const b = box(row), ic0 = mid(row.children[1]), [px, py] = mid(prev);
      FXL.ring(ic0[0], ic0[1], 30, 'gold', 4, .3); FXL.burst(ic0[0], ic0[1], N_(7), { k: 'star', c: ['gold', 'white'], sp: 110, g: 30, life: .45, s: 6 });
      fx(.62, (g, u, o) => { const a = 1 - u; g.strokeStyle = `rgba(255,222,110,${a.toFixed(2)})`; g.lineWidth = 3; g.beginPath(); g.roundRect(b[0] - 1 - u * 3, b[1] - 1 - u * 3, b[2] + 2 + u * 6, b[3] + 2 + u * 6, 5); g.stroke(); g.globalCompositeOperation = 'lighter'; for (let s = 0; s < 2; s++) for (let j = 0; j < 7; j++) { const [x, y] = edgePt(b, o.t * 1.25 + s * .5 - j * .012); FXL.spr(g, 'glow', 'gold', x, y, 13 - j * 1.4, (.95 - j * .12) * Math.min(1, a * 2)); } g.globalCompositeOperation = 'source-over';
        const v = cl(o.t / .3); if (v < 1) { const w = 1 - v, mx = (ic0[0] + px) / 2, my = Math.min(ic0[1], py) - 50, x = w * w * ic0[0] + 2 * w * v * mx + v * v * px, y = w * w * ic0[1] + 2 * w * v * my + v * v * py; comet(g, ic0[0], ic0[1], px, py, v, 'ice', 25, 13); g.save(); g.translate(x, y); g.rotate(v * .5); g.drawImage(SHEET, -14, -17, 28, 34); g.restore(); }
        at(o, 'a', .29, () => { FXL.ring(px, py, 62, 'ice', 5, .35); FXL.burst(px, py, N_(9), { c: ['ice', 'white'], sp: 170, life: .4, g: 0 }); }); }, 'pick'); };
    const fxDrop = () => { const [x, y] = mid(selBox); FXL.burst(x, y, N_(10), { k: 'chip', c: ['#9fb0d0', '#d6deee'], sp: 150, g: 320, life: .45, s: 3 }); FXL.ring(x, y, 50, '170,184,214', 4, .3); };
    /* 줄 세우기: 줄이 미끄러지며 자리를 바꿈(이름 · 시각 · 크기 모두 같은 연출) */
    const tops = () => { const m = new Map(); if (rowsEl) for (const r of rowsEl.children) m.set(r._id, r.offsetTop); return m; };
    const fxSort = (m, idx) => { if (!rowsEl) return; if (!RM) for (const r of rowsEl.children) { const d = (m.get(r._id) || 0) - r.offsetTop; if (d) try { r.animate([{ transform: `translateY(${d}px)` }, { transform: 'none' }], { duration: 190, easing: 'cubic-bezier(.2,1.2,.4,1)' }); } catch (e) {} } const hb = list.querySelectorAll('.fe-head button')[idx]; if (hb) { const [x, y] = mid(hb); FXL.ring(x, y, 34, 'ice', 4, .3); FXL.burst(x, y, N_(8), { c: ['ice', 'white'], sp: 130, life: .35, g: 0 }); } };
    /* 제출할 수 없을 때: 아직 안 연 폴더(또는 빈 선택 칸)를 붉게 짚음 */
    const fxNo = open => { const bs = open ? gm.folders.map((f, i) => [f, i]).filter(([f]) => !st.visited.has(f.id)).flatMap(([f, i]) => [box(tree.querySelector(`.fe-tn[data-f="${i}"]`)), box(chk.children[i])]) : [box(selBox)]; for (const b of bs) FXL.ring(b[0] + b[2] / 2, b[1] + b[3] / 2, Math.min(70, b[2] * .5), 'red', 5, .4);
      fx(1, (g, u) => { g.strokeStyle = `rgba(255,86,66,${((1 - u) * (.75 + .25 * Math.sin(u * 28))).toFixed(2)})`; g.lineWidth = 3.4; for (const b of bs) { g.beginPath(); g.roundRect(b[0] - 3, b[1] - 3, b[2] + 6, b[3] + 6, 6); g.stroke(); } }, 'no'); };
    const fxHint = () => { const [hx, hy] = mid(hintBtn), X = 318, Y = 214; fx(2.3, (g, u, o) => { const v = o.t / .26; if (v < 1) { comet(g, hx, hy, X, Y, v, 'gold', 40); return; } at(o, 'a', .26, () => { FXL.ring(X, Y, 90, 'gold', 8, .5); FXL.flare(X, Y, 130, 'gold', .5); FXL.burst(X, Y, N_(22), { c: ['gold', 'white'], sp: 250, life: .6, g: 60 }); FXL.burst(X, Y, N_(7), { k: 'star', c: 'gold', sp: 140, g: 0, life: .7, s: 10 }); }); const s = eb((o.t - .26) / .24) * (1 + .03 * Math.sin(o.t * 9)), a = Math.min(1, (o.life - o.t) * 3); FXL.rays(g, X, Y, 104, 'gold', .5 * a, RM ? 0 : o.t * 1.1); g.globalAlpha = a; g.drawImage(BULB, X - 40 * s, Y - 40 * s, 80 * s, 96 * s); g.globalAlpha = 1; }, 'hint'); };
    /* 남은 10초: 시계 고리 + 붉은 테두리 숨쉬기 + 마지막 5초 불티 */
    const fxTick = n => { const b = box(tmBox), hot = n <= 5, bb = box(tmBar), x = bb[0] + bb[2] * cl(n / (c.limit / 1000)), y = bb[1] + bb[3] / 2; hotT = 0;
      fx(.6, (g, u) => { const p = 7 * eo(u); g.strokeStyle = `rgba(255,90,64,${(1 - u).toFixed(2)})`; g.lineWidth = hot ? 4.4 : 3; g.beginPath(); g.roundRect(b[0] - 3 - p, b[1] - 3 - p, b[2] + 6 + p * 2, b[3] + 8 + p * 2, 9); g.stroke(); }, 'tick');   // 숫자를 가리지 않게 시계 칸 둘레에만
      FXL.ring(x, y, hot ? 30 : 20, 'red', 4, .35); FXL.burst(x, y, N_(hot ? 14 : 6), { c: hot ? ['ember', 'gold', 'white'] : ['orange', 'gold'], ang: .6, spread: .9, sp: hot ? 190 : 120, life: .4, g: 160 }); if (hot) tone(n <= 3 ? 1560 : 1420, .05, 'square', .03, .12); };
    let hotT = 9, glT = 5.4, wet = true, FT = 0; FXL.til = 0;
    for (const n of ['burst', 'ring', 'flare', 'pop', 'confetti', 'firework']) { const f = FXL[n]; FXL[n] = (...a) => { FXL.til = FT + 1.4; return f(...a); }; }   // 그릴 것이 없으면 캔버스를 건드리지 않게

    /* ---------- v12.8 끝 장면: 서버로 전송 → 세 폴더 비교표(성공) · 두 파일 나란히(잘못 제출) · 정답이 있던 폴더(시간 초과). 모두 이번 판의 실제 데이터로 그림 ---------- */
    let END = null, SEND = 0, why = '', ME = null; const GOALN = mode === 'A' ? '최신 파일' : '정답 파일', now = () => performance.now() / 1000;
    const BF = {}; for (const f of ['idle', 'smug', 'sus', 'angry']) { const im = new Image(); im.src = BOSS_FACE[f] || BOSS_FACE.idle; BF[f] = im; }
    staffParts(sid, 430, p => { try { const a = [p.u, p.l, p.r], x0 = Math.min(...a.map(o => o.x)), y0 = Math.min(...a.map(o => o.y)), x1 = Math.max(...a.map(o => o.x + o.c.width)), y1 = Math.max(...a.map(o => o.y + o.c.height)), k = document.createElement('canvas'); k.width = x1 - x0; k.height = y1 - y0; const q = k.getContext('2d'); for (const o of [p.l, p.r, p.u]) q.drawImage(o.c, o.x - x0, o.y - y0); ME = { c: k, x: x0 / 2, y: y0 / 2 }; } catch (e) { console.error('files staff ' + e); } });
    /* 직원 전신: 원본 픽셀 그대로(2배 캔버스에서 1:1). 폴짝은 위아래로만 */
    const drawMe = (g, x, y, jump, say1) => { g.fillStyle = `rgba(0,0,0,${(.42 - jump * .008).toFixed(2)})`; g.beginPath(); g.ellipse(x, y, 46 - jump * .7, 8 - jump * .12, 0, 0, 7); g.fill(); if (ME) g.drawImage(ME.c, Math.round((x + ME.x) * 2) / 2, Math.round((y + ME.y - jump) * 2) / 2, ME.c.width / 2, ME.c.height / 2); if (say1) g.drawImage(say1.c, x - say1.w / 2, y - 226 - say1.h, say1.w, say1.h); };
    const wrapT = (q, s, w, px, wt) => { q.font = KF(px, wt); const L = ['']; for (const ch of (s.match(/[^_ .]*[_ ]|\.\w+|[^_ .]+|./g) || [])) { const i = L.length - 1; if (q.measureText(L[i] + ch).width <= w) L[i] += ch; else if (q.measureText(ch).width <= w && L[i]) L.push(ch); else for (const c1 of ch) { const j = L.length - 1; if (q.measureText(L[j] + c1).width <= w) L[j] += c1; else L.push(c1); } } return L.map(x => x.trim()); };
    /* 칸 안에 맞춰 쓰기: 줄 수가 넘으면 글자를 줄임 */
    const KW = (q, s, x, y, w, px, col, o) => { o = o || {}; let p = px, L; do { L = wrapT(q, s, w, p, o.wt); if (L.length <= (o.n || 2)) break; p -= .5; } while (p > 11); L = L.slice(0, o.n || 2); const lh = p * 1.24; L.forEach((l, i) => KT(q, l, x, y + (i - (L.length - 1) / 2) * lh, p, col, o.al, o.wt)); };
    const card = (w, hh, fn) => ({ c: spriteOf(w, hh, fn), w, h: hh }), put1 = (g, k, x, y, s) => g.drawImage(k.c, x + k.w * (1 - s) / 2, y + k.h * (1 - s) / 2, k.w * s, k.h * s);
    const bubble = (s, w, tail) => card(w, 58, q => { RRp(q, 3, 3, w - 6, 42, 11, '#fffdf6', '#231d2c', 2.6); q.fillStyle = '#fffdf6'; q.strokeStyle = '#231d2c'; q.lineWidth = 2.6; q.beginPath(); if (tail === 'l') { q.moveTo(26, 44); q.lineTo(18, 55); q.lineTo(42, 44); } else { q.moveTo(w / 2 - 8, 44); q.lineTo(w / 2, 55); q.lineTo(w / 2 + 8, 44); } q.stroke(); q.fill(); q.fillRect(tail === 'l' ? 25 : w / 2 - 8, 40, 17, 4.6); KW(q, s, w / 2, 24.5, w - 16, 16, '#231d2c', { al: 'center' }); });
    const bossFr = face => card(116, 136, q => { RRp(q, 5, 7, 108, 126, 8, 'rgba(0,0,0,.4)'); RRp(q, 3, 3, 108, 126, 8, lg(q, 0, 3, 0, 129, '#ffe08a', '#b87a1e'), '#231d2c', 2.6); q.fillStyle = lg(q, 0, 9, 0, 107, '#dbe6f8', '#8fa6cc'); q.fillRect(8, 8, 98, 98); const im = BF[face]; q.imageSmoothingQuality = 'high'; if (im && im.naturalWidth) q.drawImage(im, 8, 8, 98, 98); q.strokeStyle = '#231d2c'; q.lineWidth = 2; q.strokeRect(8, 8, 98, 98); KT(q, '지부장', 57, 117, 16, '#3a2408', 'center'); });
    const stampOf = (a, b, col) => card(124, 124, q => { q.translate(62, 62); q.rotate(-.16); RRp(q, -50, -50, 100, 100, 14, 'rgba(255,250,240,.96)', col, 6); RRp(q, -41, -41, 82, 82, 8, null, col, 2); KT(q, a, 0, -17, 31, col, 'center'); KT(q, b, 0, 19, 31, col, 'center'); });
    const headT = (s, sub, c1, c2) => card(640, 64, q => { q.textAlign = 'center'; q.textBaseline = 'middle'; q.font = KF(32); q.lineJoin = 'round'; q.lineWidth = 9; q.strokeStyle = 'rgba(14,10,24,.95)'; q.strokeText(s, 320, 22); q.fillStyle = lg(q, 0, 6, 0, 40, c1, c2); q.fillText(s, 320, 22); q.font = KF(17, 600); q.lineWidth = 6; q.strokeText(sub, 320, 53); KT(q, sub, 320, 53, 17, '#f2f4ff', 'center', 600); });
    const nameCard = (q, x, y, w, f) => { q.save(); q.translate(x, y); q.scale(1.12, 1.12); pFile(q, f.extension); q.restore(); KW(q, f.fileName, x + 64, y + 31, w - 64, 17, '#231d2c', { n: 3 }); };
    const foldAt = (q, fo, x, y, s, state) => { q.save(); q.translate(x, y); q.scale(s, s); pFolder(q, feKind(fo.name), state || 'closed'); q.restore(); };
    const [SRV, sq] = FXL.mk(150, 176); { RRp(sq, 9, 11, 136, 160, 10, 'rgba(0,0,0,.4)'); RRp(sq, 5, 5, 136, 160, 10, lg(sq, 5, 0, 141, 0, '#4d5a86', '#26305a'), '#141226', 3); for (let i = 0; i < 4; i++) { RRp(sq, 15, 15 + i * 36, 116, 30, 5, lg(sq, 0, 15 + i * 36, 0, 45 + i * 36, '#1c2446', '#0f1530'), '#7f8fc4', 1.6); for (let j = 0; j < 7; j++) { sq.fillStyle = '#3a4676'; sq.fillRect(62 + j * 9, 23 + i * 36, 5, 14); } } }
    /* 시각 차이(분 단위 실제 값) */
    const gapT = (a, b) => { let m = Math.round(Math.abs(a - b) / 60000); const d = Math.floor(m / 1440), hh = Math.floor(m % 1440 / 60); m %= 60; return d ? `${d}일${hh ? ` ${hh}시간` : ''}` : hh ? `${hh}시간${m ? ` ${m}분` : ''}` : `${m}분`; };
    const FN = n => `「${n}」` + (/폴더/.test(n) ? '' : ' 폴더');
    const lineOf = { win: ['그래, 바로 이 파일이야!', '시각을 제대로 봤군.', '좋아, 이걸로 보고하지.'], bad: ['이건 최신본이 아니잖나!', '이걸로 회의하란 말인가?', '더 새 파일이 있을 텐데?'], late: ['아직도 못 찾았나?', '파일 하나에 한나절이군.', '회의가 벌써 끝났네.'] };
    const meLine = { win: ['찾았다! 이게 최신이야!', '휴, 이걸로 퇴근이다!'], bad: ['이게 아니라고요?!', '시각을 다시 볼걸…'], late: ['조금만 더 있었으면…', '으악, 시간이 다 됐어!'] };
    const tipOf = s => card(290, 100, q => { RRp(q, 5, 7, 280, 90, 12, 'rgba(0,0,0,.4)'); RRp(q, 4, 4, 280, 90, 12, '#fff3c4', '#c98a1a', 3); q.save(); q.translate(10, 10); q.scale(.74, .74); q.drawImage(BULB, 0, 0, 80, 96); q.restore(); KW(q, s, 74, 49, 200, 16.5, '#4a2c08', { n: 3 }); });
    const closeUi = () => { if (popEl) { popEl.remove(); popEl = null; } clearTimeout(tt); toastEl.classList.remove('on'); clearTimeout(bubT); bub.classList.remove('on'); Q.length = 0; FXL.clear(); };
    const dimTo = k => { dim.className = 'fe-dim on d-' + k; }, X0 = 426, SY = 214;
    const endAt = (kind, f, best) => { const bf = fOf(best.folderId), boss1 = kind === 'win' ? 'smug' : kind === 'bad' ? 'angry' : 'sus'; closeUi(); hotCv.style.opacity = 0; wrap.classList.add('fe-fin'); dimTo(kind);
      END = { kind, at: now(), f, best, once: {}, boss: bossFr(boss1), bl: bubble(pick(lineOf[kind]), 218, 'l'), ml: bubble(pick(meLine[kind]), 176) };
      if (kind === 'win') { END.head = headT(mode === 'A' ? '최신 파일을 찾았어요!' : '맞는 파일을 찾았어요!', '폴더마다 가장 늦은 파일을 하나씩 비교한 결과', '#fff6c0', '#ffc53a'); END.stamp = stampOf('제출', '완료', '#1f8f4a');
        const tops3 = gm.folders.map(fo => fo.fileIds.map(id => byId.get(id)).reduce((a, b) => b.modifiedAt > a.modifiedAt ? b : a)).sort((a, b) => b.modifiedAt - a.modifiedAt);
        END.rows = [card(640, 26, q => { RRp(q, 4, 1, 632, 23, 8, 'rgba(12,12,30,.86)'); [['폴더', 58, 'left'], ['가장 늦게 수정한 파일', 218, 'left'], ['수정한 시각', 474, 'center'], ['1등과 차이', 588, 'center']].forEach(([s, x, al]) => KT(q, s, x, 13, 15.5, '#ffe6a8', al)); }), ...tops3.map((v, i) => { const fo = fOf(v.folderId), one = i === 0; return card(640, 62, q => { RRp(q, 4, 6, 632, 54, 10, 'rgba(0,0,0,.35)'); RRp(q, 4, 3, 632, 54, 10, one ? lg(q, 0, 3, 0, 57, '#fff8d6', '#ffdf80') : lg(q, 0, 3, 0, 57, '#fdfcf8', '#dfe4ef'), one ? '#e79a14' : '#5b6480', one ? 3.4 : 2); q.fillStyle = one ? '#e79a14' : '#8a93ab'; q.beginPath(); q.arc(28, 30, 14, 0, 7); q.fill(); KT(q, String(i + 1), 28, 31, 17, '#fff', 'center');
          foldAt(q, fo, 50, 15, .56); KW(q, fo.name, 92, 30.5, 118, 16, '#231d2c'); q.save(); q.translate(218, 10); q.scale(.7, .7); pFile(q, v.extension); q.restore(); KW(q, v.fileName, 258, 30.5, 150, 15, '#231d2c'); KW(q, D.fmtWhen(v.modifiedAt), 474, 30.5, 122, one ? 21 : 18, one ? '#a8480a' : '#38405c', { al: 'center', n: 1 }); if (one) { RRp(q, 545, 16, 84, 28, 14, '#1f9a50', '#fff', 2); KT(q, '가장 늦음', 587, 31, 15.5, '#fff', 'center'); } else KW(q, gapT(tops3[0].modifiedAt, v.modifiedAt), 588, 30.5, 90, 17, '#38405c', { al: 'center', n: 1 }); }); })]; }
      if (kind === 'bad') { END.head = headT(mode === 'A' ? '더 늦게 수정한 파일이 있어요' : '조건에 맞는 파일이 아니에요', mode === 'A' ? '이름이 아니라 ‘수정한 시각’이 기준이에요' : '두 파일을 비교해 보세요', '#ffe0d0', '#ff8a6a');
        const fc = (v, ok) => card(318, 236, q => { const c0 = ok ? '#1f9a50' : '#d63a30'; RRp(q, 6, 9, 306, 222, 14, 'rgba(0,0,0,.42)'); RRp(q, 4, 4, 306, 222, 14, '#fffdf7', c0, 4); q.save(); q.beginPath(); q.roundRect(6, 6, 302, 38, [11, 11, 0, 0]); q.fillStyle = c0; q.fill(); q.restore(); KT(q, ok ? GOALN : '제출한 파일', 58, 26, 18, '#fff'); q.strokeStyle = '#fff'; q.lineWidth = 5; q.lineCap = 'round'; q.beginPath(); if (ok) { q.moveTo(25, 26); q.lineTo(33, 34); q.lineTo(46, 17); } else { q.moveTo(27, 18); q.lineTo(43, 34); q.moveTo(43, 18); q.lineTo(27, 34); } q.stroke(); nameCard(q, 18, 56, 280, v); const fo = fOf(v.folderId); q.fillStyle = '#d9dce6'; q.fillRect(18, 126, 278, 1.6); foldAt(q, fo, 18, 134, .56); KW(q, /폴더/.test(fo.name) ? fo.name : fo.name + ' 폴더', 62, 149, 234, 17, '#38405c', { n: 1 }); RRp(q, 16, 170, 282, 46, 9, ok ? '#e2f7e8' : '#ffe9e4'); KT(q, '수정', 26, 194, 15, '#5a6075'); KW(q, D.fmtWhen(v.modifiedAt), 176, 194, 226, 27, ok ? '#137a3c' : '#b9291f', { al: 'center', n: 1 }); });
        END.a = fc(f, false); END.b = fc(best, true); END.gap = mode === 'A' ? gapT(best.modifiedAt, f.modifiedAt) + ' 더 늦음' : '';
        /* 왜 틀렸는지: 그 폴더 안에서만 가장 늦었는지 · 날짜가 달랐는지 · 같은 날 시:분이 달랐는지 */
        const fo = fOf(f.folderId), top = fo.fileIds.every(id => byId.get(id).modifiedAt <= f.modifiedAt), same = D.dayIndex(f.modifiedAt) === D.dayIndex(best.modifiedAt);
        if (mode === 'A') END.tip = tipOf(top ? `${FN(fo.name)} 안에서만 가장 늦은 파일이었어요` : same ? `둘 다 ${D.fmtDate(f.modifiedAt)} 수정 · 시:분이 큰 쪽이 최신이에요` : '날짜부터 비교해요. 오늘이 어제보다 최신!'); }
      if (kind === 'late') { const un = gm.folders.filter(x => !st.visited.has(x.id)), hit = st.sel === best.id, ai = gm.folders.indexOf(bf); END.ai = ai; END.tip = tipOf(un.length ? '다음엔 폴더 3개부터 먼저 다 열어 봐요' : hit ? '파일을 골랐으면 바로 제출하기!' : '폴더마다 가장 늦은 파일 하나씩만 기억해요'); END.head = headT('시간 초과!', un.length ? `아직 안 연 폴더: ${un.map(x => x.name).join(' · ')}` : hit ? '제출 단추를 누르지 못했어요' : '폴더는 다 열었지만 제출하지 못했어요', '#e6ecff', '#9fb4ff');
        END.tiles = gm.folders.map((fo, i) => card(206, 122, q => { const seen = st.visited.has(fo.id), me = i === ai; RRp(q, 5, 7, 196, 110, 12, 'rgba(0,0,0,.4)'); RRp(q, 4, 4, 196, 110, 12, me ? '#eafbef' : '#f4f3ef', me ? '#1f9a50' : '#6b7390', me ? 4 : 2.4); foldAt(q, fo, 14, 18, .95); KW(q, fo.name, 137, 40, 114, 16.5, '#231d2c', { al: 'center' }); RRp(q, 14, 80, 176, 26, 13, seen ? '#3f6db4' : '#7a7f92'); KT(q, seen ? '열어 봤음' : '안 열어 봄', 102, 94, 15.5, '#fff', 'center'); }));
        END.b = card(626, 150, q => { RRp(q, 5, 8, 616, 138, 14, 'rgba(0,0,0,.42)'); RRp(q, 4, 4, 616, 138, 14, '#fffdf7', '#1f9a50', 4); RRp(q, 6, 6, 612, 34, [11, 11, 0, 0], '#1f9a50'); KT(q, hit ? `골라 둔 이 파일이 ${GOALN}이었어요` : `${GOALN}은 ${FN(bf.name)}에 있었어요`, 20, 24, 18, '#fff'); nameCard(q, 20, 56, 318, best); RRp(q, 356, 60, 250, 62, 10, '#e2f7e8'); KT(q, '수정한 시각', 481, 75, 15, '#4c6a58', 'center'); KW(q, D.fmtWhen(best.modifiedAt), 481, 101, 234, 26, '#137a3c', { al: 'center', n: 1 }); }); }
      return bf; };
    const slide = (o, d, len) => eo((o - d) / (len || .28)), pop1 = (o, d) => { const u = (o - d) / .24; return u <= 0 ? 0 : eb(u); };
    const once = (k, when, e, fn) => { if (e >= when && !END.once[k]) { END.once[k] = 1; fn(); } };
    const drawSrv = (g, e, led, al, dy) => { g.globalAlpha = al; g.drawImage(SRV, X0 - 75, SY - 88 + dy, 150, 176); for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) { const on = led ? true : Math.sin(e * 24 + i * 2.1 + j * 1.3) > 0; if (on) { g.fillStyle = led === 'green' ? '#5ff0a0' : led === 'red' ? '#ff5a48' : j === 1 ? '#ffd35c' : '#7fd0ff'; g.fillRect(X0 - 52 + j * 11, SY - 64 + i * 36 + dy, 6, 6); FXL.spr(g, 'glow', led || (j === 1 ? 'gold' : 'blue'), X0 - 49 + j * 11, SY - 61 + i * 36 + dy, 11, .8 * al); } } g.globalAlpha = 1; };
    const drawEnd = g => { const f = byId.get(st.sel);
      if (!END) { const e = now() - SEND, u = cl(e / .56), a = cl(e / .14); drawSrv(g, e, '', a, 14 * (1 - eo(e / .2))); FXL.draw(g); const v = u * u * (3 - 2 * u), w = 1 - v, x = w * w * 330 + 2 * w * v * 180 + v * v * X0, y = w * w * 500 + 2 * w * v * 250 + v * v * (SY - 30); comet(g, 330, 500, X0, SY - 30, v, 'ice', 60, 18); if (f) { const s = 1.15 - .5 * v; g.save(); g.translate(x, y); g.rotate(Math.sin(e * 16) * .1); g.scale(s, s); g.drawImage(FLY.c, -30, -34, 60, 68); g.restore(); } KT(g, `제출 중… ${Math.round(u * 100)}%`, X0, SY + 118, 18, '#e8f0ff', 'center'); return; }
      const e = now() - END.at, K = END.kind, bossY = K === 'win' ? 372 : 404;
      if (K !== 'late' && e < .42) drawSrv(g, e, K === 'win' ? 'green' : 'red', 1 - cl((e - .16) / .24), 0);
      if (K === 'win') { FXL.rays(g, 100, 330, 230, 'gold', .5 * cl(e * 2), RM ? 0 : e * .35); FXL.rays(g, X0, 200, 460, 'gold', .22 * cl(e * 2), RM ? 0 : -e * .16); }
      if (K === 'bad') { FXL.rays(g, 178, 190, 260, 'red', .16 * cl(e * 2), 0); }
      FXL.draw(g);
      const hs = pop1(e, .06); if (hs) { g.globalAlpha = cl(hs); put1(g, END.head, 106, 14, hs); g.globalAlpha = 1; }
      if (K === 'win') { END.rows.forEach((r, i) => { const d = .16 + i * .1, k = slide(e, d); if (k <= 0) return; g.globalAlpha = k; g.drawImage(r.c, 200 + 60 * (1 - k), i ? 112 + (i - 1) * 66 : 86, r.w, r.h); g.globalAlpha = 1; }); once('t', .26, e, () => { SND.row(0); }); once('t2', .36, e, () => SND.row(1)); once('t3', .46, e, () => SND.row(2));
        if (e > .5) { const u = ((e - .5) * .55) % 1; for (let j = 0; j < 7; j++) { const [x, y] = edgePt([204, 115, 632, 54], u - j * .01); FXL.spr(g, 'glow', 'gold', x, y, 14 - j * 1.5, .9 - j * .11); } }
        const s = e < .62 ? 0 : 1 + 1.6 * Math.max(0, 1 - (e - .62) / .13); if (s) { g.globalAlpha = cl((e - .62) / .06); put1(g, END.stamp, 240, 362, s); g.globalAlpha = 1; once('s', .74, e, () => { SND.stamp(); FXL.ring(302, 424, 120, 'green', 10, .5); FXL.burst(302, 424, N_(30), { c: ['green', 'gold', 'white'], sp: 300, life: .7 }); FXL.confetti(302, 380, N_(26), 240); }); }
        const j = RM ? 0 : Math.abs(Math.sin(Math.max(0, e - .1) * 5.4)) * 17 * Math.max(.45, 1 - e * .16); drawMe(g, 100, 484, j, e > .5 ? END.ml : null); }
      if (K === 'bad') { const ka = slide(e, .12), kb = slide(e, .34); if (ka > 0) { g.globalAlpha = ka; g.drawImage(END.a.c, 20 - 70 * (1 - ka), 88, 318, 236); g.globalAlpha = 1; } if (kb > 0) { g.globalAlpha = kb; g.drawImage(END.b.c, 356 + 70 * (1 - kb), 88, 318, 236); g.globalAlpha = 1; } once('x', .16, e, () => FXL.burst(178, 200, N_(22), { c: ['red', 'orange'], sp: 260, life: .5 })); once('g', .4, e, () => { SND.row(2); FXL.ring(515, 206, 190, 'green', 8, .5); FXL.burst(515, 200, N_(18), { c: ['green', 'white'], sp: 260, life: .6 }); });
        /* 시간 줄: 낸 파일 → 정답 파일까지의 차이 */
        const k = cl((e - .6) / .4), L = [150, 520], y = 356; if (END.gap && k > 0) { g.lineCap = 'round'; g.strokeStyle = 'rgba(0,0,0,.6)'; g.lineWidth = 9; g.beginPath(); g.moveTo(L[0], y); g.lineTo(L[0] + (L[1] - L[0]) * eo(k), y); g.stroke(); g.strokeStyle = '#7de8a4'; g.lineWidth = 4; g.stroke(); g.fillStyle = '#ff6a58'; g.strokeStyle = '#fff'; g.lineWidth = 2.4; g.beginPath(); g.arc(L[0], y, 8, 0, 7); g.fill(); g.stroke(); if (k >= 1) { g.fillStyle = '#2fc06c'; g.beginPath(); g.moveTo(L[1] + 15, y); g.lineTo(L[1] - 4, y - 12); g.lineTo(L[1] - 4, y + 12); g.closePath(); g.fill(); g.stroke(); const s = pop1(e, 1); GAPC(g, 335, y, s); } }
        drawMe(g, 762, 452, 0, e > .45 ? END.ml : null); }
      if (K === 'late') { END.tiles.forEach((r, i) => { const s = pop1(e, .12 + i * .07); if (s) { g.globalAlpha = cl(s); put1(g, r, 22 + i * 211, 86, s); g.globalAlpha = 1; } }); const k = slide(e, .5), ax = 22 + END.ai * 211 + 102; if (e > .4) { const d = RM ? 0 : Math.sin(e * 8) * 3; g.fillStyle = '#2fc06c'; g.strokeStyle = '#fff'; g.lineWidth = 2.4; g.lineJoin = 'round'; g.beginPath(); g.moveTo(ax - 9, 204 + d); g.lineTo(ax + 9, 204 + d); g.lineTo(ax + 9, 216 + d); g.lineTo(ax + 19, 216 + d); g.lineTo(ax, 233 + d); g.lineTo(ax - 19, 216 + d); g.lineTo(ax - 9, 216 + d); g.closePath(); g.fill(); g.stroke(); } if (k > 0) { g.globalAlpha = k; g.drawImage(END.b.c, 22, 238 + 40 * (1 - k), 626, 150); g.globalAlpha = 1; } once('g', .5, e, () => { SND.row(2); FXL.ring(ax, 142, 120, 'green', 8, .5); FXL.burst(ax, 210, N_(18), { c: ['green', 'white'], sp: 220, life: .6 }); }); drawMe(g, 762, 452, 0, e > .45 ? END.ml : null); }
      const tp = pop1(e, .95); if (END.tip && tp) { g.globalAlpha = cl(tp); put1(g, END.tip, 376, K === 'late' ? 410 : 420, tp); g.globalAlpha = 1; }
      const bs = pop1(e, .6), bx = K === 'win' ? 446 : 26; if (bs) { g.globalAlpha = cl(bs); put1(g, END.boss, bx, bossY, bs); if (e > .8) g.drawImage(END.bl.c, bx + 118, bossY + 22, 218, 58); g.globalAlpha = 1; }
      FXL.drawPop(g); };
    const GAPC = (g, x, y, s) => { if (!END.gc) END.gc = card(210, 38, q => { RRp(q, 3, 3, 204, 32, 16, '#1d2140', '#7de8a4', 3); KW(q, END.gap, 105, 20, 184, 18, '#c8ffdb', { al: 'center', n: 1 }); }); if (s) put1(g, END.gc, x - 105, y - 19, s); };
    let FLY = null;
    const lastOf = (s, w) => { why = w; window.__filesLast = { st: s, map: bgI, why: w, relax: !!c.relax, t: +(c.elapsed() / 1000).toFixed(2), seen: st.visited.size, staff: sid, seed }; };

    /* ---------- 매 프레임 ---------- */
    const fxFrame = dt => { FT += dt; FXL.step(dt); for (let i = Q.length - 1; i >= 0; i--) { Q[i].t += dt; if (Q[i].t >= Q[i].life) Q.splice(i, 1); }
      const ending = SEND || END, busy = ending || Q.length || FXL.P.length || FT < FXL.til || glT < 1; glT += dt / .95; if (glT > 8.4) glT = RM ? 1 : 0; if (!busy && !wet) return; wet = busy;
      fg.setTransform(1.5, 0, 0, 1.5, 0, 0); fg.clearRect(0, 0, 852, 548); if (ending) { drawEnd(fg); return; }
      if (glT < 1) { fg.save(); fg.beginPath(); fg.rect(174, 82, 516, 374); fg.clip(); fg.globalAlpha = .34 * Math.sin(glT * 3.1416); fg.transform(1, 0, -.5, 1, 40 + glT * 900, 82); fg.drawImage(GLARE, 0, 0, 150, 374); fg.restore(); }
      for (const o of Q.slice()) o.fn(fg, o.t / o.life, o); fg.globalAlpha = 1; FXL.draw(fg); FXL.drawPop(fg); };

    /* ---------- 탐색기 ---------- */
    const mins = Math.round(c.limit / 1000);
    const kindIcon = (fo, stt) => IC.folder[feKind(fo.name)][stt];
    const renderTree = () => {
      tree.replaceChildren(h('button', { class: 'fe-tn', type: 'button', 'aria-current': String(st.cur === null), onclick: () => go(null) }, [h('img', { src: IC.drive, alt: '' }), h('span', null, '공유 드라이브')]),
        ...gm.folders.map((fo, i) => { const seen = st.visited.has(fo.id), cur = st.cur === fo.id;
          return h('button', { class: 'fe-tn sub', type: 'button', 'aria-current': String(cur), 'data-f': i, onclick: () => go(fo.id) }, [h('img', { src: kindIcon(fo, cur ? 'cur' : seen ? 'seen' : 'closed'), alt: '' }), h('span', null, feBreak(fo.name)), seen ? h('i', { class: 'ok' }) : null]); }));
      chk.replaceChildren(...gm.folders.map(fo => h('li', { class: st.visited.has(fo.id) ? 'on' : '' }, [h('i'), fo.name])));
      const n = st.visited.size; progI.forEach((x, i) => x.classList.toggle('on', i < n)); progN.textContent = `${n} / 3`;
      nowEl.textContent = n < 3 ? `안 연 폴더 ${3 - n}개` : st.sel ? '이 시각이 맞는지 확인하고 제출!' : mode === 'A' ? '이제 가장 최근 파일을 고르세요.' : '이제 파일을 고르세요.';
      bBack.disabled = st.hi <= 0; bFwd.disabled = st.hi >= st.hist.length - 1;
      renderFoot();
    };
    const rowFor = f => {
      const row = h('button', { class: 'fe-row in' + (st.sel === f.id ? ' sel' : ''), type: 'button', 'aria-pressed': String(st.sel === f.id), onclick: () => { setSel(f.id); } },
        [h('i', { class: 'cb' }), h('img', { src: IC[f.iconKey], alt: '' }), h('span', { class: 'nm' + (f.fileName.length > 23 ? ' lg' : '') }, feBreak(f.fileName)), h('span', { class: 'tm' }, D.fmtWhen(f.modifiedAt)), h('span', { class: 'sz' }, D.fmtSize(f.sizeBytes)), h('span', { class: 'ty' }, FE_TYPE_SHORT[f.extension])]);
      row._id = f.id; return row;
    };
    const sorted = fo => { const fs = fo.fileIds.map(id => byId.get(id)); if (!st.sort) return fs; const { k, dir } = st.sort;
      const key = k === 'name' ? (a, b) => a.fileName.localeCompare(b.fileName, 'ko') : k === 'time' ? (a, b) => a.modifiedAt - b.modifiedAt : (a, b) => a.sizeBytes - b.sizeBytes;
      return fs.slice().sort((a, b) => key(a, b) * dir); };
    const head = () => { const hb = (k, label) => h('button', { type: 'button', 'aria-sort': st.sort && st.sort.k === k ? (st.sort.dir > 0 ? 'ascending' : 'descending') : 'none', onclick: () => { if (st.state !== 'PLAYING') return; st.sort = st.sort && st.sort.k === k ? { k, dir: -st.sort.dir } : { k, dir: k === 'name' ? 1 : -1 }; cov.sorts++; play('mouse'); const m = tops(); renderList(false); fxSort(m, { name: 0, time: 1, size: 2 }[k]); } }, label);
      return h('div', { class: 'fe-head' }, [h('span'), h('span'), hb('name', '이름'), hb('time', '수정한 시각'), hb('size', '크기'), h('span', null, '형식')]); };
    let rowsEl = null;
    const renderList = anim => {
      if (st.cur === null) {
        path.textContent = '공유 드라이브';
        list.replaceChildren(el('div', 'fe-root', [...gm.folders.map((fo, i) => h('button', { class: 'fe-big', type: 'button', 'data-f': i, onclick: () => go(fo.id) }, [h('img', { src: kindIcon(fo, st.visited.has(fo.id) ? 'seen' : 'closed'), alt: '' }), h('span', null, fo.name)])),
          el('div', 'fe-root-msg', '폴더를 눌러 파일을 확인하세요.')]));
        stat.firstChild.textContent = '폴더 3개'; stat.lastChild.textContent = st.sel ? '1개 선택됨' : ''; rowsEl = null; return;
      }
      const fo = fOf(st.cur); path.textContent = '공유 드라이브 › ' + fo.name;
      rowsEl = el('div', 'fe-rows', sorted(fo).map((f, i) => { const r = rowFor(f); if (anim) r.style.animationDelay = (i * 25) + 'ms'; else r.classList.remove('in'); return r; }));
      list.replaceChildren(head(), rowsEl);
      stat.firstChild.textContent = `항목 ${fo.fileIds.length}개`;
      stat.lastChild.textContent = (st.sort ? `정렬: ${{ name: '이름', time: '수정한 시각', size: '크기' }[st.sort.k]} ${st.sort.dir > 0 ? '▲' : '▼'}` : '정렬 안 함') + (st.sel ? ' · 1개 선택됨' : '');
    };
    let loadT = 0;
    const show = (fid, anim) => {
      st.cur = fid; st.sort = null; clearTimeout(loadT);
      if (fid === null) { renderList(false); renderTree(); fxList(); return; }
      /* 픽셀 로딩(짧게) → 목록 */
      list.replaceChildren(el('div', 'fe-load', [h('span', null, '폴더 여는 중…'), h('i')]));
      renderTree();
      loadT = setTimeout(() => { if (st.cur !== fid || st.state !== 'PLAYING') return; const first = !st.visited.has(fid); st.visited.add(fid); renderList(anim); renderTree(); fxList(); if (first) fxCheck(gm.folders.findIndex(f => f.id === fid), st.visited.size);
        if (first) { if (st.visited.size === 3) { c.after(340, () => { if (st.state === 'PLAYING') fxReady(); }); setAct('think', 1.4, 'monitor'); } else { say('folder', 1500); setAct('search', 1.2, 'monitor'); } } }, T && T.fast ? 0 : 220);
    };
    const go = fid => { if (st.state !== 'PLAYING') return; if (fid === st.cur) return; st.hist = st.hist.slice(0, st.hi + 1); st.hist.push(fid); st.hi = st.hist.length - 1; play(fid === null ? 'mouse' : 'folder'); if (fid !== null) fxOpen(fid); show(fid, true); };
    const nav = d => { if (st.state !== 'PLAYING') return; const ni = st.hi + d; if (ni < 0 || ni >= st.hist.length) return; st.hi = ni; cov[d < 0 ? 'back' : 'fwd']++; play('mouse'); if (st.hist[ni] !== null) fxOpen(st.hist[ni]); show(st.hist[ni], true); };

    /* ---------- 선택 · 미리보기 · 제출 ---------- */
    const setSel = (id, byBtn) => {
      if (st.state !== 'PLAYING') return;
      if (id === st.sel) id = null;
      st.sel = id; play(id ? 'file' : 'deselect');
      if (id) { setAct('click', .6, 'monitor'); if (Math.random() < .35) say('select', 1800); } else if (byBtn) toast('선택을 해제했습니다.');
      if (rowsEl) [...rowsEl.children].forEach(r => { const on = r._id === st.sel; r.classList.toggle('sel', on); r.setAttribute('aria-pressed', String(on)); });
      renderTree(); renderList(false); if (id) fxPick(); else fxDrop();
    };
    const renderFoot = () => {
      const f = st.sel && byId.get(st.sel);
      if (f) {
        const fo = fOf(f.folderId);
        selBox.replaceChildren(h('img', { src: IC[f.iconKey], alt: '' }), el('div', 't', [h('b', null, f.fileName), h('span', null, ['수정한 시각 ', h('em', null, D.fmtWhen(f.modifiedAt)), ` · ${FN(fo.name)}`])]));
        prev.replaceChildren(h('img', { src: IC[f.iconKey], alt: '' }), h('b', null, feBreak(f.fileName)), h('div', null, '수정: ' + D.fmtWhen(f.modifiedAt)), h('div', null, '크기: ' + D.fmtSize(f.sizeBytes)), h('div', null, '폴더: ' + fo.name));
      } else { selBox.replaceChildren(el('div', 't', [h('b', null, '선택한 파일 없음'), h('span', null, '목록에서 파일을 눌러 고르세요 (1개만)')])); prev.replaceChildren(h('span', { class: 'no' }, '파일을 고르면\n정보가 보입니다')); }
      bClr.disabled = !f;
      const ok = f && st.visited.size === 3;
      bGo.classList.toggle('off', !ok); bGo.setAttribute('aria-disabled', String(!ok));
      bGo.lastChild.textContent = ok ? '선택한 파일 1개' : st.visited.size < 3 ? `폴더 ${st.visited.size}/3 확인` : '파일을 고르세요';
    };
    const doHint = () => {
      if (st.hintUsed || st.state !== 'PLAYING') return; st.hintUsed = true; hintBtn.disabled = true; hintBtn.textContent = '💡 힌트 사용함'; play('hint'); setAct('think', 1.5, 'monitor');
      pop('hintp', '💡 힌트', [h('div', null, '① 날짜 먼저: 오늘 › 어제 › 그제 › N일 전 › 날짜'), h('div', null, '② 같은 날이면 시:분이 큰 쪽이 최신 (어제 23:59보다 오늘 09:15가 최신)'), h('div', null, '③ ‘수정한 시각’ 열 머리를 누르면 폴더 안에서 정렬돼요'), h('div', null, '④ ‘최종’ · ‘FINAL’ 같은 이름은 정답과 관계없어요')], true); fxHint();
    };
    let result = null;
    const submit = () => {
      if (st.state !== 'PLAYING') return;
      if (!st.sel) { toast('제출할 파일을 먼저 선택하세요.'); fxNo(false); say('nosel', 1600); setAct('think', 1, 'monitor'); shake(bGo); return; }
      if (st.visited.size < 3) { toast(`아직 확인하지 않은 폴더가 ${3 - st.visited.size}개 있어요!`); fxNo(true); say('notyet', 1800); setAct('panic', 1, 'monitor'); shake(bGo); return; }
      st.state = 'SUBMITTING'; c.pause(true); play('send'); setAct('submit', 1, 'submit');
      const f = byId.get(st.sel), good = st.sel === gm.correctFileId;
      closeUi(); dimTo('send'); wrap.classList.add('fe-fin'); FLY = card(60, 68, q => { q.translate(4, 2); q.scale(1.1, 1.1); pFile(q, f.extension); }); SEND = now();
      c.after(T && T.fast ? 50 : 600, () => {
        const best = byId.get(gm.correctFileId), bf = fOf(best.folderId);
        result = good ? 'win' : 'fail'; st.state = good ? 'SUCCESS' : 'FAILED';
        if (good) { play('win'); setAct('cheer', 9); lastOf('won', ''); endAt('win', f, best); FXL.ring(X0, SY, 170, 'green', 9, .5); FXL.flare(X0, SY, 190, 'gold', .5); FXL.burst(X0, SY, N_(40), { c: ['green', 'gold', 'white'], sp: 380, life: .8 }); FXL.confetti(X0, 120, N_(60), 700); c.after(1100, () => FXL.confetti(X0, 40, N_(40), 760, 60));
          c.after(2400, () => c.win()); }
        else { play('fail'); setAct('wrong', 1.2, 'despair'); const w = mode === 'A' ? `더 늦게 수정한 파일이 있었습니다(${gapT(best.modifiedAt, f.modifiedAt)} 차이).\n최신 파일: ${best.fileName} · ${D.fmtWhen(best.modifiedAt)} · ${FN(bf.name)}` : `제출한 파일: ${f.fileName} (${D.fmtWhen(f.modifiedAt)})\n정답 파일: ${best.fileName} (${D.fmtWhen(best.modifiedAt)}) · ${FN(bf.name)}`;
          lastOf('fail', w); endAt('bad', f, best); FXL.ring(X0, SY, 160, 'red', 9, .5); FXL.burst(X0, SY, N_(34), { c: ['red', 'orange', 'white'], sp: 340, life: .7 }); if (!RM) shake(wrap);
          c.after(2600, () => c.fail(w)); }
      });
    };
    /* 시간 초과: 공통 처리 바로 앞(60ms 안)에서 잡아 정답이 어느 폴더에 있었는지 보여 준 뒤 끝냄. 이미 제출했으면 건드리지 않음 */
    const timeOver = () => { if (st.state !== 'PLAYING') return; st.state = 'FAILED'; result = 'time'; c.pause(true); clearTimeout(loadT); SND.late(); setAct('despair', 9); const best = byId.get(gm.correctFileId), bf = fOf(best.folderId), un = gm.folders.filter(x => !st.visited.has(x.id));
      const w = `시간 초과! ${GOALN}은 ${FN(bf.name)}에 있었습니다.\n${best.fileName} · ${D.fmtWhen(best.modifiedAt)}` + (un.length ? ` · 안 연 폴더 ${un.length}개` : ''); lastOf('fail', w); endAt('late', st.sel ? byId.get(st.sel) : null, best); c.after(2700, () => c.fail(w)); };

    /* ---------- 키보드 ---------- */
    c.on(document, 'keydown', e => {
      if (st.state !== 'PLAYING' || e.repeat && !/Arrow/.test(e.key)) return;
      const k = e.key; let used = true;
      if (/^[123]$/.test(k)) go(gm.folders[+k - 1].id);
      else if ((k === 'ArrowDown' || k === 'ArrowUp') && st.cur) { const fs = sorted(fOf(st.cur)); let i = fs.findIndex(f => f.id === st.sel); i = i < 0 ? (k === 'ArrowDown' ? 0 : fs.length - 1) : Math.max(0, Math.min(fs.length - 1, i + (k === 'ArrowDown' ? 1 : -1))); if (fs[i].id !== st.sel) setSel(fs[i].id); }
      else if (k === 'Enter') submit();
      else if (k === 'Escape') { if (popEl && !popEl.classList.contains('send')) { popEl.remove(); popEl = null; } else if (st.sel) setSel(null, true); }
      else if (k === 'Backspace' || (e.altKey && k === 'ArrowLeft')) nav(-1);
      else if (e.altKey && k === 'ArrowRight') nav(1);
      else used = false;
      if (used) { e.preventDefault(); cov.keys++; play('key'); if (act === 'idle' || act === 'monitor') setAct('keyboard', .5, 'monitor'); }
    });

    /* ---------- 시계 · 그림 ---------- */
    let lastWhole = 99, frameAcc = 1, ambAcc = 1;
    c.frame(dt => {
      t += dt; frameAcc += dt;
      const rem = Math.max(0, (c.limit - c.elapsed()) / 1000), whole = result === 'time' ? 0 : Math.ceil(rem);
      tmB.textContent = `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, '0')}`;
      tmBar.firstChild.style.transform = `scaleX(${(rem / (c.limit / 1000)).toFixed(4)})`;
      const warn = rem <= 10 && st.state === 'PLAYING';
      tmBox.classList.toggle('warn', warn); win.classList.toggle('warn', warn);
      if (warn && whole < lastWhole && whole > 0) { play('hurry'); fxTick(whole); if (whole === 10) { say('hurry', 2000); setAct('hurry', 1.6, 'monitor'); } }
      lastWhole = whole;
      ambAcc += dt; if (ambAcc >= 1 / 31) { drawAmb(Math.min(.1, ambAcc)); ambAcc = 0; }
      if (frameAcc >= 1 / 15) { frameAcc = 0; if (!END) drawChar(); }   // 직원은 15fps면 충분
      hotT += dt; if (warn) hotCv.style.opacity = ((whole <= 5 ? .3 : .16) + (RM ? 0 : (whole <= 5 ? .3 : .18) * Math.max(0, 1 - hotT / .7))).toFixed(2);
      fxFrame(dt / (c.speed || 1));
      if (st.state === 'PLAYING' && c.limit - c.elapsed() <= 60) timeOver();
    });

    /* ---------- 시작 ---------- */
    st.state = 'PLAYING'; renderTree(); renderList(false); win.classList.add('open'); play('boot'); c.after(300, () => play('explorer'));
    setAct('monitor'); c.after(250, () => say('start', 2600));
    c.after(60, () => { FXL.ring(MIDX, 250, 230, 'ice', 7, .5); for (const b of list.querySelectorAll('.fe-big img')) { const [x, y] = mid(b); FXL.burst(x, y, N_(9), { k: 'star', c: ['gold', 'white'], sp: 130, g: 40, life: .7, s: 8 }); } fxList(); });

    window.__toegun = window.__toegun || {};
    window.__toegun.files = {
      st: () => ({ st: st.state === 'SUCCESS' ? 'won' : st.state === 'FAILED' ? 'fail' : 'play', t: +FT.toFixed(2), endT: END ? +(now() - END.at).toFixed(2) : 0, ready: st.state !== 'INIT', map: bgI, left: +((c.limit - c.elapsed()) / 1000).toFixed(2), q: Q.length, parts: FXL.P.length, state: st.state, difficulty: dk, mode, seed, bg: st.bg, staff: sid, staffName, visited: st.visited.size, sel: st.sel, cur: st.cur, hint: st.hintUsed, nFiles: gm.files.length, per: gm.folders.map(f => f.fileIds.length), folders: gm.folders.map(f => f.name), sort: st.sort, result, cov, hist: st.hist.length, limit: c.limit }),
      answer: () => gm.correctFileId, files: () => gm.files.map(f => ({ id: f.id, folderId: f.folderId, name: f.fileName, when: D.fmtWhen(f.modifiedAt), at: f.modifiedAt })),
      go: i => go(i == null ? null : gm.folders[i].id), pick: id => setSel(id), submit, hint: doHint, nav };
    c.cleanup(() => { FXL.clear(); Q.length = 0; fxCss.remove(); clearTimeout(tt); clearTimeout(bubT); clearTimeout(loadT); if (window.__toegun && window.__toegun.files) delete window.__toegun.files; });
  } };
