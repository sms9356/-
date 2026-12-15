/* ==== 파일이 사라졌다(files) v6.7 리마스터 — FILE EXPLORER PIXEL REMASTER V2.0 ==== */
const FE_BAG = { staff: [], bg: [], lastStaff: '', lastBg: -1 };
const FE_BGS = [
  { id: 'night', name: '야근 중인 사무실' }, { id: 'morning', name: '이른 아침 사무실' }, { id: 'rain', name: '비 오는 날 사무실' },
  { id: 'sunset', name: '퇴근 직전 노을' }, { id: 'weekend', name: '주말 출근 사무실' }];
/* 직원 9명(지피티 = 지부장이라 제외) — 도트 머리 · 몸은 조는 동료 깨우기와 같은 공식 도트 그림(ODD_IMG.staff)을 씀 */
const FE_STAFF = [['02', '김병살'], ['03', '싱유'], ['04', '목츄리'], ['05', '라무'], ['06', '메루'], ['07', '김쿼카'], ['08', '한아련'], ['09', '이투'], ['10', '모나양']];
/* 표정 · 행동 12종 → 도트 표정 이름 */
const FE_FACE = { idle: 'neutral', search: 'focus', monitor: 'focus', think: 'puzzled', panic: 'startled', click: 'smile', keyboard: 'resume',
  hurry: 'fluster', submit: 'talk', wrong: 'caught', cheer: 'relief', despair: 'tired' };
const FE_LINES = {
  start: ['지부장님이 찾으라는 파일이 어디 있더라?', '최신 파일… 분명 어딘가 있을 텐데!', '폴더 세 개, 하나씩 열어 보자!'],
  folder: ['여기도 한번 확인해 보자!', '이 폴더는 뭐가 들었지?', '수정한 시각부터 보자.'],
  select: ['파일 이름 말고 수정 시간을 확인해야 해!', '‘최종’이라고 다 최종이 아니지…', '날짜부터, 그다음 시각!'],
  notyet: ['아직 확인하지 않은 폴더가 있어요!', '폴더 세 개를 다 열어 봐야 해요!'],
  nosel: ['제출할 파일을 먼저 골라 주세요!'],
  hurry: ['이러다가 퇴근 못 하겠는데?!', '시간이 얼마 안 남았어!'],
  win: ['찾았다! 이게 진짜 최신 파일이야!', '휴, 이걸로 퇴근이다!'],
  lose: ['아니, 이 파일이 아니라고요?!', '이름에 속았나 봐…'] };
/* 픽셀 아이콘(코드로 찍음, 한 번만 만들어 둠) */
let FE_ICON = null;
function feIcons() {
  if (FE_ICON) return FE_ICON;
  const mk = (w, h, fn) => { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const g = cv.getContext('2d'); fn((x, y, ww, hh, col) => { g.fillStyle = col; g.fillRect(x, y, ww, hh); }); return cv.toDataURL(); };
  const K = '#1d2233';
  /* 3×5 글자 */
  const GL = { H: ['101', '101', '111', '101', '101'], W: ['101', '101', '101', '111', '101'], X: ['101', '101', '010', '101', '101'], P: ['110', '101', '110', '100', '100'], A: ['010', '101', '111', '101', '101'] };
  const glyph = (R, ch, x, y, col) => GL[ch].forEach((row, j) => [...row].forEach((v, i) => { if (v === '1') R(x + i, y + j, 1, 1, col); }));
  /* 문서 바탕 12×14: 접힌 귀퉁이 + 먹선 */
  const page = (R, paper, fold) => {
    R(1, 0, 8, 1, K); R(9, 1, 1, 1, K); R(10, 2, 1, 1, K); R(11, 3, 1, 11, K); R(1, 0, 1, 14, K); R(1, 13, 11, 1, K);
    R(2, 1, 7, 12, paper); R(9, 2, 1, 11, paper); R(10, 3, 1, 10, paper);
    R(8, 1, 1, 3, fold); R(8, 3, 3, 1, fold); R(9, 2, 1, 1, fold);
    R(2, 12, 9, 1, 'rgba(0,0,0,.12)');
  };
  const badge = (R, col, ch) => { R(0, 6, 7, 7, K); R(1, 7, 5, 5, col); glyph(R, ch, 2, 7, '#fff'); };
  const lines = (R, col, y0, n) => { for (let k = 0; k < n; k++) R(4, y0 + k * 2, k % 2 ? 4 : 6, 1, col); };
  const ic = {};
  ic.hwp = mk(12, 14, R => { page(R, '#eef4ff', '#9fb8e8'); lines(R, '#7c9bd6', 3, 2); badge(R, '#2f6fd0', 'H'); });
  ic.docx = mk(12, 14, R => { page(R, '#f2f4fb', '#a7b0cc'); lines(R, '#5a6a9a', 3, 2); badge(R, '#22336b', 'W'); });
  ic.xlsx = mk(12, 14, R => { page(R, '#effaf1', '#a5d6b0'); for (let y = 3; y < 12; y += 2) R(7, y, 3, 1, '#58b06c'); R(8, 2, 1, 10, '#58b06c'); badge(R, '#1f8a43', 'X'); });
  ic.pptx = mk(12, 14, R => { page(R, '#fff4ec', '#f0c09c'); R(6, 8, 1, 3, '#e0702a'); R(8, 5, 1, 6, '#e0702a'); R(4, 3, 5, 1, '#f0a070'); badge(R, '#d9622a', 'P'); });
  ic.pdf = mk(12, 14, R => { page(R, '#ffffff', '#d0d0d0'); lines(R, '#b8b8b8', 3, 2); R(2, 7, 9, 5, '#d23a32'); glyph(R, 'P', 3, 7, '#fff'); glyph(R, 'A', 7, 7, '#fff'); });
  ic.txt = mk(12, 14, R => { page(R, '#f7f7f4', '#c8c8c0'); lines(R, '#8a8a84', 3, 5); });
  ic.csv = mk(12, 14, R => { page(R, '#f6ffe6', '#c6e59a'); for (let y = 3; y < 12; y += 3) R(3, y, 7, 1, '#7cc23a'); for (let x = 5; x < 10; x += 3) R(x, 2, 1, 10, '#a8d870'); R(4, 5, 1, 2, '#3c7a14'); R(7, 8, 1, 2, '#3c7a14'); });
  ic.zip = mk(12, 14, R => { R(0, 2, 12, 12, K); R(1, 3, 10, 10, '#e8b84a'); R(1, 3, 10, 2, '#f6d27a'); R(0, 1, 5, 2, K); R(1, 2, 3, 1, '#f6d27a'); for (let y = 3; y < 12; y += 2) { R(5, y, 1, 1, '#555'); R(6, y + 1, 1, 1, '#555'); } R(4, 10, 4, 3, '#8a8f99'); R(5, 11, 2, 1, K); });
  ic.png = mk(12, 14, R => { R(0, 1, 12, 12, K); R(1, 2, 10, 10, '#8fd0f2'); R(1, 8, 10, 4, '#4fae5a'); R(3, 6, 2, 2, '#4fae5a'); R(4, 5, 2, 3, '#3c8c46'); R(7, 7, 3, 1, '#3c8c46'); R(8, 3, 2, 2, '#fff'); R(1, 11, 10, 1, '#2f7a3a'); });
  ic.jpg = mk(12, 14, R => { R(0, 1, 12, 12, K); R(1, 2, 10, 10, '#fff'); R(2, 3, 8, 6, '#f4b86a'); R(7, 4, 2, 2, '#fff3a8'); R(2, 7, 8, 2, '#7a5a3a'); R(3, 6, 3, 1, '#7a5a3a'); R(2, 10, 5, 1, '#c8c8c8'); });
  /* 폴더 16×13: 종류 3(업무 노랑 · 헷갈림 회청 · 장난 분홍) × 상태 4(닫힘 · 열림 · 확인함 · 지금 보는 중) = 12 */
  const FC = { work: ['#f2c14e', '#f8d987', '#c9952a'], trap: ['#9fb1c9', '#c3d0e2', '#6f84a3'], fun: ['#f29bb6', '#f8c2d3', '#c96b8a'] };
  const folder = (R, c, st) => {
    R(0, 1, 7, 2, K); R(1, 2, 5, 1, c[1]); R(0, 3, 16, 10, K); R(1, 4, 14, 8, c[0]); R(1, 4, 14, 1, c[1]); R(1, 11, 14, 1, c[2]);
    if (st === 'open' || st === 'cur') { R(3, 4, 10, 3, '#fffaf0'); R(4, 5, 7, 1, '#c8c0aa'); R(0, 6, 16, 7, K); R(2, 7, 13, 5, c[1]); R(2, 11, 13, 1, c[0]); }
    if (st === 'seen' || st === 'cur') { R(9, 6, 7, 7, K); R(10, 7, 5, 5, '#4caf62'); R(11, 9, 1, 1, '#fff'); R(12, 10, 1, 1, '#fff'); R(13, 9, 1, 1, '#fff'); R(14, 8, 1, 1, '#fff'); }
  };
  ic.folder = {};
  for (const k in FC) { ic.folder[k] = {}; for (const st of ['closed', 'open', 'seen', 'cur']) ic.folder[k][st] = mk(16, 13, R => folder(R, FC[k], st)); }
  ic.drive = mk(16, 13, R => { R(0, 3, 16, 9, K); R(1, 4, 14, 7, '#c9c3b5'); R(1, 4, 14, 2, '#e9e4d6'); R(11, 8, 2, 2, '#4caf62'); R(2, 8, 7, 1, '#7d7769'); });
  ic.logo = mk(12, 12, R => { R(1, 3, 10, 9, '#1d2233'); R(2, 4, 3, 8, '#ffd54a'); R(6, 1, 4, 11, '#ffd54a'); R(3, 5, 1, 1, K); R(3, 8, 1, 1, K); R(7, 3, 1, 1, K); R(8, 6, 1, 1, K); R(7, 9, 1, 1, K); });
  ic.ok = mk(12, 12, R => { R(0, 0, 12, 12, '#2f8a46'); R(1, 1, 10, 10, '#4caf62'); [[2, 6], [3, 7], [4, 8], [5, 7], [6, 6], [7, 5], [8, 4], [9, 3]].forEach(([x, y]) => R(x, y, 1, 2, '#fff')); });
  ic.bad = mk(12, 12, R => { R(0, 0, 12, 12, '#8c2626'); R(1, 1, 10, 10, '#d23a32'); for (let k = 0; k < 7; k++) { R(2 + k, 2 + k, 2, 1, '#fff'); R(9 - k, 2 + k, 2, 1, '#fff'); } });
  return FE_ICON = ic;
}
/* 폴더 이름 → 종류(아이콘 색만 정함, 정답 위치와 무관) */
const feKind = n => FX_DATA.FOLDERS.work.includes(n) ? 'work' : FX_DATA.FOLDERS.trap.includes(n) ? 'trap' : 'fun';
/* 이름은 '_' 뒤와 확장자 앞에서만 줄바꿈(밑줄 없는 긴 덩어리는 CSS가 끊음) */
const feBreak = n => n.replace(/_/g, '_\u200b').replace(/\.(\w+)$/, '\u200b.$1');
const FE_TYPE_SHORT = { hwp: '한글', docx: 'Word', xlsx: 'Excel', pptx: 'PPT', pdf: 'PDF', txt: '텍스트', csv: 'CSV', zip: '압축', png: 'PNG', jpg: 'JPG' };

G.files = { id: 'files', name: '파일이 사라졌다', cmd: '가장 최근에 수정한 파일을 제출하라', hint: '폴더 3개를 모두 열어 확인 · 이름 말고 ‘수정한 시각’ 비교 · 제출은 1개', boss: '아까 그 파일 최신본, 어디 갔나?', time: 40,
  setup(root, c) {
    /* v6.7: 고정 폴더 3개 · 10파일 → 무작위 폴더 3개(이름 40종) · 폴더당 4~8파일(난이도) · 실제 날짜/시각 비교, 폴더 3개를 다 열어야 제출 가능.
       판정은 화면이 아니라 데이터(modifiedAt, FX_DATA.answerOf)로 함. 정답 여부는 DOM · CSS 어디에도 적지 않음. */
    if (!document.getElementById('fe-css')) document.head.append(h('style', { id: 'fe-css' }, FE_CSS));
    const T = window.__filesTest || null, D = FX_DATA, IC = feIcons();
    const dk = T && T.diff || D.diffOf(c.tier, c.relax), mode = T && T.mode || 'A';
    const seed = T && T.seed != null ? T.seed : (Math.random() * 4294967296) >>> 0;
    const gm = D.generate(seed, dk, mode) || D.generate(seed + 1, dk, mode);
    const bagNext = (key, all, last) => { if (!FE_BAG[key].length) { FE_BAG[key] = shuffle(all.slice()); if (FE_BAG[key][0] === FE_BAG[last] && FE_BAG[key].length > 1) FE_BAG[key].push(FE_BAG[key].shift()); } const v = FE_BAG[key].shift(); FE_BAG[last] = v; return v; };
    const bgI = T && T.bg != null ? T.bg : bagNext('bg', [0, 1, 2, 3, 4], 'lastBg');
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
      file: () => tone(880, .035, 'square', .03),
      deselect: () => { tone(520, .04, 'square', .025); tone(390, .05, 'square', .025, .04); },
      key: () => noise(.025, 3200, .05),
      mouse: () => noise(.02, 5200, .06),
      hint: () => { [784, 988, 1175].forEach((f, i) => tone(f, .08, 'triangle', .04, i * .07)); },
      hurry: () => tone(1320, .05, 'square', .03),
      send: () => { for (let i = 0; i < 6; i++) tone(500 + i * 90, .05, 'square', .025, i * .1); },
      win: () => { [523, 659, 784, 1047].forEach((f, i) => tone(f, .14, 'square', .045, i * .1)); },
      fail: () => { tone(220, .2, 'sawtooth', .045); tone(165, .3, 'sawtooth', .045, .18); } };
    const play = k => { cov.snd[k] = (cov.snd[k] || 0) + 1; SND[k](); };

    /* ---------- 화면 뼈대 ---------- */
    const el = (t, cls, kids, at) => h(t, Object.assign({ class: cls }, at || {}), kids);
    const bgCv = h('canvas', { class: 'fe-bg', width: 426, height: 274 }), bg = bgCv.getContext('2d');
    const chCv = h('canvas', { width: 80, height: 89 }), cg = chCv.getContext('2d');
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
    const help = () => pop('help', '도움말', [h('ul', null, [h('li', null, '왼쪽 폴더 3개를 모두 열어 보세요(진행 0/3 → 3/3).'), h('li', null, '세 폴더 전체에서 수정한 시각이 가장 늦은 파일 1개를 고릅니다.'), h('li', null, '파일 이름의 ‘최종’ · ‘FINAL’은 믿지 마세요.'), h('li', null, '열 머리(이름 · 수정한 시각 · 크기)를 누르면 지금 폴더 안에서만 정렬됩니다.'), h('li', null, '키보드: 1·2·3 폴더 · ↑↓ 파일 · Enter 제출 · Esc 선택 해제 · Backspace 뒤로')])], true);
    const wrap = el('div', 'fe', [bgCv,
      el('div', 'fe-top', [el('div', 'fe-logo', [h('i', { style: `background-image:url(${IC.logo})` }), h('div', null, [h('b', null, '지력상사'), h('span', null, '미니게임' + (S.practice ? ' · 연습' : ''))])]),
        el('div', 'fe-mis', [h('b', null, fill(M.cmd) + '!'), h('span', null, '폴더 3개를 모두 확인하세요. 파일 이름은 믿지 말 것!')]),
        h('button', { class: 'fe-tbtn fe-px', type: 'button', onclick: help }, '? 도움말')]),
      el('div', 'fe-clip fe-px', el('div', 'fe-paper', [h('h4', null, '📋 미션 정보'),
        h('dl', null, [h('dt', null, '찾을 파일'), h('dd', null, '1개'), h('dt', null, '확인할 폴더'), h('dd', null, '3개'), h('dt', null, '제한 시간'), h('dd', null, Math.round(c.limit / 1000) + '초'), h('dt', null, '난이도'), h('dd', null, D.DIFF[dk].name)]),
        el('div', 'fe-cond', '성공 조건: ' + fill(M.cond)), el('div', 'fe-prog', [...progI, progN]), nowEl])),
      el('div', 'fe-char', [chCv, bub]), win,
      el('div', 'fe-side fe-px', [tmBox, hintBtn, h('div', null, [h('h5', null, '폴더 확인'), chk]), h('h5', { style: 'margin:0' }, '선택한 파일'), prev]),
      el('div', 'fe-bot fe-px', [selBox, bClr, bGo]), toastEl, el('div', 'fe-scan')]);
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

    /* ---------- 캐릭터(도트 머리 + 몸 + 팔, 2배) ---------- */
    const SM = ODD_META.staff, SE = SM.staff[sid];
    const sIm = new Image(); sIm.src = ODD_IMG.staff;
    let act = 'idle', actUntil = 0, actNext = 'idle', blinkAt = 2, t = 0;
    const setAct = (a, sec, then) => { act = a; cov.faces[a] = 1; actUntil = sec ? t + sec : 0; actNext = then || 'idle'; };
    const drawChar = () => {
      const g = cg; g.clearRect(0, 0, 80, 89);
      if (act !== 'idle' && actUntil && t > actUntil) setAct(actNext);
      const J = SE.jacket, SK = '#fde6d6', K = '#3b2226';
      const shake = act === 'hurry' || act === 'panic' ? (Math.floor(t * 20) % 2 ? 1 : -1) : 0;
      const slump = act === 'despair' ? 4 : 0, lean = act === 'monitor' || act === 'search' ? 2 : 0;
      const hop = act === 'cheer' ? Math.round(Math.abs(Math.sin(t * 9)) * 3) : 0;
      const br = Math.sin(t * 2.2) > .6 ? 1 : 0;
      const bx = 40 + shake, bodyTop = 89 - 22 - SE.bh + slump - hop + 4;
      if (sIm.complete && sIm.naturalWidth) {
        g.imageSmoothingEnabled = false;
        g.drawImage(sIm, SM.body * SM.cw, SE.row * SM.ch, 46, SE.bh, bx - 17, bodyTop + br, 46, SE.bh);
        let f = FE_FACE[act] || 'neutral';
        if (f === 'neutral' && t > blinkAt) { f = 'blink'; if (t > blinkAt + .14) blinkAt = t + 2 + Math.random() * 3; }
        const fi = Math.max(0, SM.order.indexOf(f));
        g.drawImage(sIm, fi * SM.cw, SE.row * SM.ch, 46, 36, bx - 16, bodyTop - (SE.yc - 2) + br + lean + slump, 46, 36);
      }
      /* 팔(소매 + 손) */
      const arm = (x0, y0, x1, y1) => { const d = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1); for (let k = 0; k <= d; k++) { const x = Math.round(x0 + (x1 - x0) * k / d), y = Math.round(y0 + (y1 - y0) * k / d); g.fillStyle = K; g.fillRect(x - 2, y - 2, 4, 4); } for (let k = 0; k <= d; k++) { const x = Math.round(x0 + (x1 - x0) * k / d), y = Math.round(y0 + (y1 - y0) * k / d); g.fillStyle = J[0]; g.fillRect(x - 1, y - 1, 2, 2); } g.fillStyle = K; g.fillRect(x1 - 2, y1 - 2, 4, 4); g.fillStyle = SK; g.fillRect(x1 - 1, y1 - 1, 2, 2); };
      const sy = bodyTop + 6 + br, deskY = 73;
      const tap = Math.floor(t * 12) % 2;
      if (act === 'cheer') { arm(bx - 14, sy, bx - 20, sy - 14 - hop); arm(bx + 14, sy, bx + 20, sy - 14 - hop); }
      else if (act === 'think') { arm(bx - 14, sy, bx - 14, deskY - 2); arm(bx + 14, sy, bx + 6, sy - 6); }
      else if (act === 'panic' || act === 'hurry') { arm(bx - 14, sy, bx - 20 - shake, sy - 8); arm(bx + 14, sy, bx + 20 + shake, sy - 8); }
      else if (act === 'keyboard') { arm(bx - 14, sy, bx - 8, deskY + tap); arm(bx + 14, sy, bx + 8, deskY + 1 - tap); }
      else if (act === 'click' || act === 'search' || act === 'monitor') { arm(bx - 14, sy, bx - 9, deskY); arm(bx + 14, sy, bx + 22 + (act === 'click' ? tap : 0), deskY + 1); }
      else if (act === 'despair') { arm(bx - 14, sy, bx - 6, deskY - 4); arm(bx + 14, sy, bx + 6, deskY - 4); }
      else { arm(bx - 14, sy, bx - 9, deskY); arm(bx + 14, sy, bx + 9, deskY); }
      /* 책상 앞면 · 자판 · 마우스 · 사원증 줄은 몸 그림에 있음 */
      g.fillStyle = '#5c3d1e'; g.fillRect(0, deskY + 2, 80, 2); g.fillStyle = '#8a5a30'; g.fillRect(0, deskY + 4, 80, 13); g.fillStyle = '#a8743f'; g.fillRect(0, deskY + 4, 80, 2);
      g.fillStyle = '#2b2f3e'; g.fillRect(bx - 16, deskY - 1, 30, 5); g.fillStyle = '#c9c3b5'; for (let k = 0; k < 6; k++) g.fillRect(bx - 15 + k * 5, deskY, 4, 1);
      if (act === 'keyboard') { g.fillStyle = '#ffd54a'; g.fillRect(bx - 15 + (Math.floor(t * 12) % 6) * 5, deskY, 4, 1); }
      g.fillStyle = '#1d2233'; g.fillRect(bx + 19, deskY - 1, 6, 5); g.fillStyle = '#e9e4d6'; g.fillRect(bx + 20, deskY, 4, 3);
      if (act === 'click' && tap) { g.fillStyle = '#ffd54a'; g.fillRect(bx + 20, deskY - 4, 1, 2); g.fillRect(bx + 24, deskY - 4, 1, 2); }
    };

    /* ---------- 배경 5종(426×274, 2배로 보임) ---------- */
    const BGS = FE_BGS[bgI].id;
    const rnd = (() => { let a = seed ^ 0x9e3779b9; return () => { a = (a + 0x6D2B79F5) >>> 0; let x = a; x = Math.imul(x ^ (x >>> 15), x | 1); x ^= x + Math.imul(x ^ (x >>> 7), x | 61); return ((x ^ (x >>> 14)) >>> 0) / 4294967296; }; })();
    const SKY = { night: ['#141a33', '#1f2850', '#2c3768'], morning: ['#ffd9a0', '#f6e6c2', '#bfe0f4'], rain: ['#4a5664', '#5d6a78', '#748290'], sunset: ['#ff9a52', '#e86a5a', '#6a4a8a'], weekend: ['#9cc7e8', '#b8d8ef', '#d6eaf6'] }[BGS];
    const LIT = { night: .62, morning: .08, rain: .3, sunset: .25, weekend: .05 }[BGS];
    const blds = [], lights = [];
    { let x = -4; while (x < 430) { const w = 18 + Math.floor(rnd() * 26), hh = 40 + Math.floor(rnd() * 90); blds.push({ x, w, h: hh, far: 1 }); x += w + 2; } x = -10; while (x < 430) { const w = 24 + Math.floor(rnd() * 30), hh = 30 + Math.floor(rnd() * 70); blds.push({ x, w, h: hh, far: 0 }); x += w + 4 + Math.floor(rnd() * 10); } }
    const stat0 = document.createElement('canvas'); stat0.width = 426; stat0.height = 274;
    {
      const g = stat0.getContext('2d'), R = (x, y, w, hh, col) => { g.fillStyle = col; g.fillRect(x, y, w, hh); };
      for (let y = 0; y < 200; y++) { const k = y / 200, i = k < .5 ? 0 : 1, kk = k < .5 ? k * 2 : (k - .5) * 2; const a = SKY[i], b = SKY[i + 1]; const mix = (p, q) => Math.round(parseInt(a.slice(p, q), 16) * (1 - kk) + parseInt(b.slice(p, q), 16) * kk); const dith = (y % 2) * .5; R(0, y, 426, 1, `rgb(${mix(1, 3)},${mix(3, 5)},${mix(5, 7)})`); }
      if (BGS === 'morning') { R(330, 40, 22, 22, '#fff3c4'); R(334, 36, 14, 30, '#fff3c4'); R(326, 44, 30, 14, '#fff3c4'); }
      if (BGS === 'sunset') { R(80, 150, 40, 18, '#ffd07a'); R(86, 144, 28, 30, '#ffd07a'); }
      if (BGS === 'night') for (let k = 0; k < 40; k++) R(Math.floor(rnd() * 426), Math.floor(rnd() * 90), 1, 1, '#dfe6ff');
      for (const b of blds) {
        const top = 200 - b.h - (b.far ? 20 : 0), col = b.far ? { night: '#232c55', morning: '#c8b8a8', rain: '#56626e', sunset: '#7a4a6a', weekend: '#a4b8cc' }[BGS] : { night: '#1a2044', morning: '#a89888', rain: '#46505c', sunset: '#5a3a58', weekend: '#8ca2b8' }[BGS];
        R(b.x, top, b.w, 200 - top, col);
        for (let y = top + 4; y < 196; y += 6) for (let x = b.x + 3; x < b.x + b.w - 3; x += 5) { const on = rnd() < LIT; R(x, y, 3, 3, on ? (BGS === 'night' ? '#ffe08a' : '#fff3c4') : 'rgba(0,0,0,.18)'); if (on && BGS === 'night' && rnd() < .15) lights.push([x, y]); }
      }
      /* 창틀 + 벽 + 책상 */
      const wall = { night: '#3a3550', morning: '#e8dcc6', rain: '#9a9aa6', sunset: '#c89a8a', weekend: '#d8d2c4' }[BGS];
      for (let x = 0; x < 426; x += 106) R(x, 0, 6, 210, wall); R(0, 0, 426, 6, wall); R(0, 100, 426, 4, wall);
      R(0, 200, 426, 74, wall); R(0, 200, 426, 3, 'rgba(0,0,0,.25)');
      R(0, 236, 426, 38, BGS === 'night' ? '#4a3420' : '#8a5a30'); R(0, 236, 426, 3, BGS === 'night' ? '#6a4a2a' : '#a8743f');
      /* 소품: 서류 더미 · 화분 · 스탠드 · 머그 · 달력 · 모니터 */
      R(392, 214, 26, 22, '#f4f0e4'); R(394, 210, 22, 4, '#e8e2d2'); R(393, 222, 24, 1, '#c8c0aa'); R(393, 228, 24, 1, '#c8c0aa');
      R(372, 220, 12, 16, '#b8643a'); R(370, 206, 16, 16, '#4caf62'); R(374, 202, 8, 6, '#3c8c46');
      R(360, 150, 30, 24, '#f4f0e4'); R(360, 150, 30, 6, '#d23a32'); for (let k = 0; k < 4; k++) R(363 + k * 7, 160, 5, 4, '#c8c0aa');
      R(186, 205, 54, 31, '#1d2233'); R(189, 208, 48, 24, BGS === 'night' ? '#2f6fd0' : '#3a7ad8'); R(208, 233, 10, 3, '#1d2233');
      if (BGS === 'weekend') { [[250, 214], [300, 214]].forEach(([x, y]) => { R(x, y, 22, 22, '#3a3f55'); R(x + 2, y - 12, 18, 14, '#4a5068'); }); }
      if (BGS === 'night') { R(150, 196, 4, 40, '#2b2f3e'); R(140, 190, 20, 8, '#ffd54a'); g.fillStyle = 'rgba(255,220,120,.12)'; g.beginPath(); g.moveTo(140, 198); g.lineTo(160, 198); g.lineTo(190, 236); g.lineTo(110, 236); g.fill(); }
    }
    const drawBg = () => {
      bg.drawImage(stat0, 0, 0);
      const R = (x, y, w, hh, col) => { bg.fillStyle = col; bg.fillRect(x, y, w, hh); };
      if (BGS === 'night') lights.forEach(([x, y], i) => { if (Math.sin(t * 2 + i * 1.7) > .7) R(x, y, 3, 3, '#3a3050'); });
      if (BGS === 'rain') { bg.fillStyle = 'rgba(210,225,240,.55)'; for (let k = 0; k < 70; k++) { const x = (k * 53 + Math.floor(t * 40) * (k % 3 + 1)) % 426, y = (k * 97 + Math.floor(t * 180)) % 200; bg.fillRect(x, y, 1, 4); } }
      if (BGS === 'morning') { bg.fillStyle = `rgba(255,240,190,${.05 + .03 * Math.sin(t)})`; bg.fillRect(0, 0, 426, 236); }
      if (BGS === 'sunset') { const bx = (Math.floor(t * 12) % 500) - 40; R(bx, 60, 3, 1, '#3a2040'); R(bx + 3, 59, 2, 1, '#3a2040'); R(bx - 2, 59, 2, 1, '#3a2040'); }
      /* 머그와 김(모든 배경) · 모니터 LED */
      R(250, 222, 12, 14, '#f4f0e4'); R(262, 225, 4, 6, '#f4f0e4'); R(251, 223, 10, 2, '#5c3d1e');
      for (let k = 0; k < 3; k++) { const y = 216 - ((t * 10 + k * 6) % 18), x = 253 + k * 3 + Math.round(Math.sin(t * 3 + k) * 1.5); bg.fillStyle = `rgba(255,255,255,${.5 - ((t * 10 + k * 6) % 18) / 40})`; bg.fillRect(x, Math.round(y), 2, 2); }
      R(234, 230, 2, 2, Math.floor(t * 1.5) % 2 ? '#4caf62' : '#1f5e2c');
    };

    /* ---------- 탐색기 ---------- */
    const mins = Math.round(c.limit / 1000);
    const kindIcon = (fo, stt) => IC.folder[feKind(fo.name)][stt];
    const renderTree = () => {
      tree.replaceChildren(h('button', { class: 'fe-tn', type: 'button', 'aria-current': String(st.cur === null), onclick: () => go(null) }, [h('img', { src: IC.drive, alt: '' }), h('span', null, '공유 드라이브')]),
        ...gm.folders.map((fo, i) => { const seen = st.visited.has(fo.id), cur = st.cur === fo.id;
          return h('button', { class: 'fe-tn sub', type: 'button', 'aria-current': String(cur), 'data-f': i, onclick: () => go(fo.id) }, [h('img', { src: kindIcon(fo, cur ? 'cur' : seen ? 'seen' : 'closed'), alt: '' }), h('span', null, fo.name), seen ? h('i', { class: 'ok' }) : null]); }));
      chk.replaceChildren(...gm.folders.map(fo => h('li', { class: st.visited.has(fo.id) ? 'on' : '' }, [h('i'), fo.name])));
      const n = st.visited.size; progI.forEach((x, i) => x.classList.toggle('on', i < n)); progN.textContent = `${n} / 3`;
      nowEl.textContent = n < 3 ? `안 연 폴더 ${3 - n}개가 남았습니다.` : st.sel ? '선택한 파일이 정말 가장 최근인지 확인하고 제출!' : '세 폴더를 다 봤습니다. 가장 최근 파일을 고르세요.';
      bBack.disabled = st.hi <= 0; bFwd.disabled = st.hi >= st.hist.length - 1;
      renderFoot();
    };
    const rowFor = f => {
      const row = h('button', { class: 'fe-row in' + (st.sel === f.id ? ' sel' : ''), type: 'button', 'aria-pressed': String(st.sel === f.id), onclick: () => { setSel(f.id); } },
        [h('i', { class: 'cb' }), h('img', { src: IC[f.iconKey], alt: '' }), h('span', { class: 'nm' }, feBreak(f.fileName)), h('span', { class: 'tm' }, D.fmtWhen(f.modifiedAt)), h('span', { class: 'sz' }, D.fmtSize(f.sizeBytes)), h('span', { class: 'ty' }, FE_TYPE_SHORT[f.extension])]);
      row._id = f.id; return row;
    };
    const sorted = fo => { const fs = fo.fileIds.map(id => byId.get(id)); if (!st.sort) return fs; const { k, dir } = st.sort;
      const key = k === 'name' ? (a, b) => a.fileName.localeCompare(b.fileName, 'ko') : k === 'time' ? (a, b) => a.modifiedAt - b.modifiedAt : (a, b) => a.sizeBytes - b.sizeBytes;
      return fs.slice().sort((a, b) => key(a, b) * dir); };
    const head = () => { const hb = (k, label) => h('button', { type: 'button', 'aria-sort': st.sort && st.sort.k === k ? (st.sort.dir > 0 ? 'ascending' : 'descending') : 'none', onclick: () => { st.sort = st.sort && st.sort.k === k ? { k, dir: -st.sort.dir } : { k, dir: k === 'name' ? 1 : -1 }; cov.sorts++; play('mouse'); renderList(false); } }, label);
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
      if (fid === null) { renderList(false); renderTree(); return; }
      /* 픽셀 로딩(짧게) → 목록 */
      list.replaceChildren(el('div', 'fe-load', [h('span', null, '폴더 여는 중…'), h('i')]));
      renderTree();
      loadT = setTimeout(() => { if (st.cur !== fid || st.state !== 'PLAYING') return; const first = !st.visited.has(fid); st.visited.add(fid); renderList(anim); renderTree();
        if (first) { if (st.visited.size === 3) { toast('폴더 3개를 모두 확인했습니다!'); setAct('think', 1.4, 'monitor'); } else { say('folder', 1500); setAct('search', 1.2, 'monitor'); } } }, T && T.fast ? 0 : 220);
    };
    const go = fid => { if (st.state !== 'PLAYING') return; if (fid === st.cur) return; st.hist = st.hist.slice(0, st.hi + 1); st.hist.push(fid); st.hi = st.hist.length - 1; play(fid === null ? 'mouse' : 'folder'); show(fid, true); };
    const nav = d => { if (st.state !== 'PLAYING') return; const ni = st.hi + d; if (ni < 0 || ni >= st.hist.length) return; st.hi = ni; cov[d < 0 ? 'back' : 'fwd']++; play('mouse'); show(st.hist[ni], true); };

    /* ---------- 선택 · 미리보기 · 제출 ---------- */
    const setSel = (id, byBtn) => {
      if (st.state !== 'PLAYING') return;
      if (id === st.sel) id = null;
      st.sel = id; play(id ? 'file' : 'deselect');
      if (id) { setAct('click', .6, 'monitor'); if (Math.random() < .35) say('select', 1800); } else if (byBtn) toast('선택을 해제했습니다.');
      if (rowsEl) [...rowsEl.children].forEach(r => { const on = r._id === st.sel; r.classList.toggle('sel', on); r.setAttribute('aria-pressed', String(on)); });
      renderTree(); renderList(false);
    };
    const renderFoot = () => {
      const f = st.sel && byId.get(st.sel);
      if (f) {
        const fo = fOf(f.folderId);
        selBox.replaceChildren(h('img', { src: IC[f.iconKey], alt: '' }), el('div', 't', [h('b', null, f.fileName), h('span', null, ['수정한 시각 ', h('em', null, D.fmtWhen(f.modifiedAt)), ` · ${fo.name} 폴더`])]));
        prev.replaceChildren(h('img', { src: IC[f.iconKey], alt: '' }), h('b', null, feBreak(f.fileName)), h('div', null, '수정: ' + D.fmtWhen(f.modifiedAt)), h('div', null, '크기: ' + D.fmtSize(f.sizeBytes)), h('div', null, '형식: ' + f.fileType), h('div', null, '위치: ' + fo.name));
      } else { selBox.replaceChildren(el('div', 't', [h('b', null, '선택한 파일 없음'), h('span', null, '목록에서 파일을 눌러 고르세요 (1개만)')])); prev.replaceChildren(h('span', { class: 'no' }, '파일을 고르면\n정보가 보입니다')); }
      bClr.disabled = !f;
      const ok = f && st.visited.size === 3;
      bGo.classList.toggle('off', !ok); bGo.setAttribute('aria-disabled', String(!ok));
      bGo.lastChild.textContent = ok ? '선택한 파일 1개' : st.visited.size < 3 ? `폴더 ${st.visited.size}/3 확인` : '파일을 고르세요';
    };
    const doHint = () => {
      if (st.hintUsed || st.state !== 'PLAYING') return; st.hintUsed = true; hintBtn.disabled = true; hintBtn.textContent = '💡 힌트 사용함'; play('hint'); setAct('think', 1.5, 'monitor');
      pop('hintp', '💡 힌트', [h('div', null, '① 날짜 먼저: 오늘 › 어제 › 그제 › N일 전 › 날짜'), h('div', null, '② 같은 날이면 시:분이 큰 쪽이 최신 (어제 23:59보다 오늘 09:15가 최신)'), h('div', null, '③ ‘수정한 시각’ 열 머리를 누르면 폴더 안에서 정렬돼요'), h('div', null, '④ ‘최종’ · ‘FINAL’ 같은 이름은 정답과 관계없어요')], true);
    };
    let result = null;
    const submit = () => {
      if (st.state !== 'PLAYING') return;
      if (!st.sel) { toast('제출할 파일을 먼저 선택하세요.'); say('nosel', 1600); setAct('think', 1, 'monitor'); shake(bGo); return; }
      if (st.visited.size < 3) { toast(`아직 확인하지 않은 폴더가 ${3 - st.visited.size}개 있어요!`); say('notyet', 1800); setAct('panic', 1, 'monitor'); shake(bGo); return; }
      st.state = 'SUBMITTING'; c.pause(true); play('send'); setAct('submit', 1, 'submit');
      const f = byId.get(st.sel), good = st.sel === gm.correctFileId;
      pop('send', '파일 전송', [h('div', null, `「${f.fileName}」 제출 중…`), el('div', 'bar', h('i'))]);
      c.after(T && T.fast ? 50 : 800, () => {
        const best = byId.get(gm.correctFileId), bf = fOf(best.folderId);
        result = good ? 'win' : 'fail'; st.state = good ? 'SUCCESS' : 'FAILED';
        if (good) { play('win'); setAct('cheer', 9); say('win', 3000);
          pop('res ok', '제출 결과', [h('img', { class: 'ic', src: IC.ok, alt: '' }), h('b', null, '제출 성공!'), h('div', null, '최신 수정 파일이 확인되었습니다.'), h('div', { style: 'margin-top:4px;color:#5a6075' }, `${f.fileName} · ${D.fmtWhen(f.modifiedAt)}`), el('div', 'fe-stamp ok', '제출\n완료')]);
          c.after(1500, () => c.win()); }
        else { play('fail'); setAct('wrong', 1.2, 'despair'); say('lose', 3000);
          pop('res bad', '오류', [h('img', { class: 'ic', src: IC.bad, alt: '' }), h('b', null, '제출 실패!'), h('div', null, '가장 최근에 수정된 파일이 아닙니다.'), h('div', { style: 'margin-top:4px;color:#5a6075' }, `최신: ${best.fileName} · ${D.fmtWhen(best.modifiedAt)} (${bf.name})`), el('div', 'fe-stamp', '반려')]);
          c.after(1600, () => c.fail(`제출한 파일: ${f.fileName} (${D.fmtWhen(f.modifiedAt)})\n최신 파일: ${best.fileName} (${D.fmtWhen(best.modifiedAt)}) · ${bf.name} 폴더`)); }
      });
    };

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
    let lastWhole = 99, frameAcc = 1;
    c.frame(dt => {
      t += dt; frameAcc += dt;
      const rem = Math.max(0, (c.limit - c.elapsed()) / 1000), whole = Math.ceil(rem);
      tmB.textContent = `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, '0')}`;
      tmBar.firstChild.style.transform = `scaleX(${(rem / (c.limit / 1000)).toFixed(4)})`;
      const warn = rem <= 10 && st.state === 'PLAYING';
      tmBox.classList.toggle('warn', warn); win.classList.toggle('warn', warn);
      if (warn && whole < lastWhole && whole > 0) { play('hurry'); if (whole === 10) { say('hurry', 2000); setAct('hurry', 1.6, 'monitor'); } }
      lastWhole = whole;
      if (frameAcc >= 1 / 15) { frameAcc = 0; drawBg(); drawChar(); }   // 도트 그림은 15fps면 충분
    });

    /* ---------- 시작 ---------- */
    st.state = 'PLAYING'; renderTree(); renderList(false); win.classList.add('open'); play('boot'); c.after(300, () => play('explorer'));
    setAct('monitor'); c.after(250, () => say('start', 2600));

    window.__toegun = window.__toegun || {};
    window.__toegun.files = {
      st: () => ({ state: st.state, difficulty: dk, mode, seed, bg: st.bg, staff: sid, staffName, visited: st.visited.size, sel: st.sel, cur: st.cur, hint: st.hintUsed, nFiles: gm.files.length, per: gm.folders.map(f => f.fileIds.length), folders: gm.folders.map(f => f.name), sort: st.sort, result, cov, hist: st.hist.length, limit: c.limit }),
      answer: () => gm.correctFileId, files: () => gm.files.map(f => ({ id: f.id, folderId: f.folderId, name: f.fileName, when: D.fmtWhen(f.modifiedAt), at: f.modifiedAt })),
      go: i => go(i == null ? null : gm.folders[i].id), pick: id => setSel(id), submit, hint: doHint, nav };
    c.cleanup(() => { clearTimeout(tt); clearTimeout(bubT); clearTimeout(loadT); if (window.__toegun && window.__toegun.files) delete window.__toegun.files; });
  } };
