/* ==== 자판기 심부름(vend) v12.0 효과 보강 — Blender 자판기 5종 · 음료 50종 · 배경 5종은 그대로 · 진열창 속 조명과 나선 선반 · 전구가 달리는 간판 · 책상 뒤 지부장(BOSS_FACE 상반신)과 배달 쟁반 · 직원 9명(사용자 전신 그림 그대로) ==== */
/* 규칙은 v5.1 그대로: 정확한 금액만 성공 · 거스름돈 없음 · 다른 음료 / 모자람 / 넘침은 바로 실패 · 60초 · 주문 5개(완화 3개) · 동전 100/500 · 반환 단추 · 정답 힌트 없음
   화면: 도트 직원 · 도트 지부장을 전신 그림 · 상반신으로 바꾸고, 가격표 · 금액 · 주문 글씨를 키움. 금액이 바뀔 때의 빛은 언제나 똑같음(맞았는지 알려 주지 않음)
   효과: 동전이 손끝에서 투입구로 포물선 · 불꽃 · 금액 숫자가 튐 / 음료 단추 → 나선이 돌며 앞으로 밀려나와 떨어짐 → 용기별 움직임(캔 구르기 · 페트 통통 · 유리병 살짝 · 팩 찌그덕 · 종이컵 찰랑 · 더운 김)
        / 꺼낸 음료가 지부장 쟁반으로 날아감 · 도장 · 연속 배달 / 반환은 넣은 동전이 우르르 / 마지막 주문은 방이 어두워지고 금빛 / 성공은 음료가 줄지어 섬 / 실패 · 시간 초과는 경고등과 이유 카드
   시간은 그대로: 음료 하나에 걸리는 1.52초(나오기 .8 + 배달 .72). 배달이 끝나기 직전(.35초 안)에 미리 누른 동전은 다음 주문이 시작될 때 이어서 들어감 */
/* ---- 데이터 · 출제 · 판정 · 문구는 v5.1 그대로(조립 도구가 머리 주석부터 바꾸므로 함께 둠) ---- */
const VEND_CONFIG = {
  TIME_LIMIT: 60, GAME_SPEED: 1.0, ANIMATION_SPEED: 1.0,
  DRINK_POOL_SIZE: 50, DISPLAY_DRINK_COUNT: 9, GRID_COLUMNS: 3, GRID_ROWS: 3,
  NORMAL_ORDER_COUNT: 5, RELAXED_ORDER_COUNT: 3, COIN_VALUES: [100, 500],
  RANDOM_DRINK_SELECTION: true, RANDOM_DRINK_POSITION: true, RANDOM_ORDER: true,
  RANDOM_PRICE: false, PRICE_MIN: 300, PRICE_MAX: 1500, PRICE_STEP: 100,
  VENDING_MACHINE_VARIANTS: 5, BACKGROUND_VARIANTS: 5, RANDOM_MACHINE: true, RANDOM_BACKGROUND: true, RANDOM_EMPLOYEE: true,
  PREVENT_DUPLICATE_DRINKS: true, PREVENT_CONSECUTIVE_ORDER_REPEAT: true,
  ENABLE_COIN_ANIMATION: true, ENABLE_COIN_RETURN_ANIMATION: true, ENABLE_DRINK_DISPENSE_ANIMATION: true, ENABLE_BUTTON_ANIMATION: true,
  ENABLE_LCD_ANIMATION: true, ENABLE_CHARACTER_ANIMATION: true, ENABLE_BOSS_REACTION: true, ENABLE_EMPLOYEE_REACTION: true,
  ENABLE_MACHINE_LIGHTS: true, ENABLE_REFLECTIONS: true, ENABLE_DYNAMIC_SHADOWS: true,
  COIN_INSERT_MS: 180, COIN_RETURN_MS: 350, DRINK_DISPENSE_MS: 650,
  REQUIRE_EXACT_PAYMENT: true, GIVE_CHANGE: false, FAIL_ON_WRONG_DRINK: true, FAIL_ON_WRONG_AMOUNT: true,
  SHOW_CORRECT_DRINK_HINT: false, ENABLE_MOUSE: true, ENABLE_TOUCH: true, ENABLE_KEYBOARD: true
};

/* [id, 이름, 분류, 가격, 용기, 재질, 주색, 보조색] — 기존 9종(밀크커피·블랙커피·율무차·코코아·유자차·캔콜라·식혜·이온음료·두유) 가격은 그대로 */
const VEND_DRINK_ROWS = [
  ['D001', '밀크커피', 'coffee', 400, 'slim', 'aluminum', '#c89566', '#fff4e0'], ['D002', '블랙커피', 'coffee', 300, 'slim', 'aluminum', '#2b211d', '#d9a35b'],
  ['D003', '카페라테', 'coffee', 800, 'pet', 'plastic', '#e6cfae', '#6b4a33'], ['D004', '바닐라라테', 'coffee', 900, 'slim', 'aluminum', '#f3e6c4', '#8a6a44'],
  ['D005', '카라멜마키아토', 'coffee', 1200, 'pet', 'plastic', '#d08a3c', '#fff1d6'], ['D006', '아메리카노', 'coffee', 700, 'can', 'aluminum', '#3c2a22', '#e9e1d4'],
  ['D007', '헤이즐넛커피', 'coffee', 800, 'slim', 'aluminum', '#8a5a34', '#f0d9b5'], ['D008', '모카커피', 'coffee', 900, 'slim', 'aluminum', '#5a3426', '#f2c9a0'],
  ['D009', '연유커피', 'coffee', 1000, 'small', 'glass', '#d9b98a', '#3d6db5'], ['D010', '콜드브루', 'coffee', 1300, 'glass', 'glass', '#1f1a1a', '#c9a24a'],
  ['D011', '율무차', 'tea', 500, 'cup', 'paper', '#efe2c6', '#9a7a4a'], ['D012', '유자차', 'tea', 700, 'glass', 'glass', '#f2bb3a', '#fff6d0'],
  ['D013', '식혜', 'tea', 800, 'can', 'aluminum', '#f3e3b6', '#b8402f'], ['D014', '수정과', 'tea', 900, 'can', 'aluminum', '#7a3a22', '#f2d29a'],
  ['D015', '녹차', 'tea', 500, 'pet', 'plastic', '#6aa84f', '#eef7e4'], ['D016', '보리차', 'tea', 400, 'pet', 'plastic', '#b5823c', '#f6ead2'],
  ['D017', '옥수수수염차', 'tea', 600, 'pet', 'plastic', '#e8c24a', '#4f8a3c'], ['D018', '홍차', 'tea', 700, 'can', 'aluminum', '#9a2a2a', '#f2e0c0'],
  ['D019', '생강차', 'tea', 800, 'cup', 'paper', '#e0b060', '#7a4a1a'], ['D020', '대추차', 'tea', 900, 'glass', 'glass', '#8a2a1a', '#f0d0a0'],
  ['D021', '두유', 'milk', 1200, 'carton', 'paper', '#f6efe0', '#c9a24a'], ['D022', '코코아', 'milk', 600, 'cup', 'paper', '#6a3424', '#f3d9c0'],
  ['D023', '초코우유', 'milk', 900, 'carton', 'paper', '#6b3f2a', '#fff4e6'], ['D024', '딸기우유', 'milk', 900, 'carton', 'paper', '#f4a6b8', '#ffffff'],
  ['D025', '바나나우유', 'milk', 1000, 'carton', 'paper', '#f6dc6a', '#ffffff'], ['D026', '흰우유', 'milk', 800, 'carton', 'paper', '#ffffff', '#3b7dd8'],
  ['D027', '검은콩두유', 'milk', 1300, 'carton', 'paper', '#2a2a2a', '#e8dcc0'], ['D028', '아몬드음료', 'milk', 1400, 'carton', 'paper', '#c89a6a', '#fff7ea'],
  ['D029', '오트음료', 'milk', 1400, 'carton', 'paper', '#e2cf9a', '#5a7a3a'], ['D030', '요구르트음료', 'milk', 700, 'small', 'plastic', '#f7f2ea', '#e0405a'],
  ['D031', '캔콜라', 'soda', 900, 'can', 'aluminum', '#4a1e1a', '#e8e0d8'], ['D032', '제로콜라', 'soda', 1000, 'can', 'aluminum', '#1a1a1e', '#e04848'],
  ['D033', '사이다', 'soda', 900, 'can', 'aluminum', '#3aa860', '#eaf7ef'], ['D034', '제로사이다', 'soda', 1000, 'can', 'aluminum', '#d8eee2', '#1e7a4a'],
  ['D035', '오렌지탄산', 'soda', 800, 'can', 'aluminum', '#f28a2a', '#fff0d8'], ['D036', '포도탄산', 'soda', 800, 'can', 'aluminum', '#6a3a9a', '#efe2ff'],
  ['D037', '레몬탄산', 'soda', 900, 'slim', 'aluminum', '#f2e04a', '#2f8a3a'], ['D038', '크림소다', 'soda', 1100, 'glass', 'glass', '#7ad0c0', '#ffffff'],
  ['D039', '진저에일', 'soda', 1200, 'slim', 'aluminum', '#c9a24a', '#2a5a3a'], ['D040', '탄산수', 'soda', 700, 'pet', 'plastic', '#bfe6f2', '#2a6a9a'],
  ['D041', '이온음료', 'juice', 1100, 'pet', 'plastic', '#5aa8e8', '#ffffff'], ['D042', '오렌지주스', 'juice', 1200, 'glass', 'glass', '#f29a2a', '#3a8a3a'],
  ['D043', '사과주스', 'juice', 1100, 'small', 'glass', '#d8402a', '#f2e8c0'], ['D044', '포도주스', 'juice', 1200, 'glass', 'glass', '#5a2a6a', '#d8c8e8'],
  ['D045', '복숭아아이스티', 'juice', 1000, 'pet', 'plastic', '#f2a07a', '#fff0e6'], ['D046', '레몬아이스티', 'juice', 1000, 'pet', 'plastic', '#e8c040', '#8a4a1a'],
  ['D047', '매실음료', 'juice', 800, 'can', 'aluminum', '#7ab84a', '#f6f2d8'], ['D048', '알로에음료', 'juice', 1300, 'pet', 'plastic', '#bfe0a0', '#2f7a3a'],
  ['D049', '비타민음료', 'juice', 1500, 'small', 'glass', '#f2a020', '#7a3a10'], ['D050', '생수', 'juice', 500, 'pet', 'plastic', '#d8f0fa', '#3a8ad8']
];
const VEND_CONTAINER = {   // 용기별 표시 크기(게임 화면 px) · 떨어질 때 움직임
  can: { label: 'can', w: 30, h: 50, anim: 'roll' }, slim: { label: 'slim can', w: 26, h: 56, anim: 'roll' },
  pet: { label: 'plastic bottle', w: 26, h: 64, anim: 'bounce' }, glass: { label: 'glass bottle', w: 26, h: 60, anim: 'gentle' },
  carton: { label: 'carton', w: 32, h: 50, anim: 'soft' }, small: { label: 'small bottle', w: 24, h: 44, anim: 'gentle' },
  cup: { label: 'paper cup', w: 34, h: 46, anim: 'cup' }
};
const VEND_DRINKS = VEND_DRINK_ROWS.map(([id, name, category, price, ct, material, primaryColor, secondaryColor]) => ({
  id, name, category, price, asset: id.toLowerCase(), containerType: VEND_CONTAINER[ct].label, ct, material, primaryColor, secondaryColor,
  dispenseAnimation: VEND_CONTAINER[ct].anim, width: VEND_CONTAINER[ct].w, height: VEND_CONTAINER[ct].h
}));

/* 지부장 주문 대사: 음료마다 1개 이상, 음료 이름을 그대로 말함(모호한 주문 없음). {n}은 그 음료 이름 */
const VEND_LINES = {
  D001: ['밀크커피 하나 뽑아 오게.', '달달한 밀크커피 하나.'], D002: ['오늘은 블랙커피로 하지.', '블랙커피 하나. 설탕 없는 걸로.'], D003: ['카페라테 하나 부탁하네.'], D004: ['바닐라라테 하나 가져오게.'],
  D005: ['카라멜마키아토로 하나.'], D006: ['아메리카노 하나 뽑아 오게.', '시원하게 아메리카노로 하지.'], D007: ['헤이즐넛커피 하나 부탁하네.'], D008: ['모카커피로 하나 가져오게.'],
  D009: ['연유커피 하나. 단 게 필요하네.'], D010: ['콜드브루 하나 뽑아 오게.'], D011: ['따뜻한 율무차 하나.', '율무차로 하지.'], D012: ['따뜻한 유자차 하나 부탁하네.'],
  D013: ['식혜로 하나 가져오게.'], D014: ['수정과 하나 뽑아 오게.'], D015: ['녹차 하나 가져오게.'], D016: ['보리차 하나면 되네.'], D017: ['옥수수수염차 하나 부탁하네.'],
  D018: ['홍차 하나 뽑아 오게.'], D019: ['목이 칼칼하군. 생강차로.'], D020: ['대추차 하나 가져오게.'], D021: ['두유 하나 뽑아 오게.'], D022: ['오늘은 단 게 당기는군. 코코아로.'],
  D023: ['초코우유 하나 가져오게.'], D024: ['딸기우유 하나. 남들한테 말하지 말고.'], D025: ['바나나우유 하나 부탁하네.'], D026: ['흰우유 하나 뽑아 오게.'], D027: ['검은콩두유로 하나.'],
  D028: ['아몬드음료 하나 가져오게.'], D029: ['오트음료 하나 부탁하네.'], D030: ['요구르트음료 하나면 되네.'], D031: ['캔콜라 하나 뽑아 오게.', '시원한 캔콜라 하나.'],
  D032: ['콜라 말고 제로콜라로.'], D033: ['사이다 하나 가져오게.'], D034: ['사이다 말고 제로사이다로.'], D035: ['오렌지탄산 하나 뽑아 오게.'], D036: ['포도탄산 하나 부탁하네.'],
  D037: ['레몬탄산 하나 가져오게.'], D038: ['크림소다 하나. 옛날 생각나는군.'], D039: ['진저에일 하나 뽑아 오게.'], D040: ['탄산수 하나면 되네.'], D041: ['이온음료 하나 가져오게.', '땀 좀 났네. 이온음료로.'],
  D042: ['오렌지주스 하나 부탁하네.'], D043: ['사과주스 하나 뽑아 오게.'], D044: ['포도주스 하나 가져오게.'], D045: ['복숭아아이스티 하나.'], D046: ['레몬아이스티로 하지.'],
  D047: ['매실음료 하나. 속이 더부룩하군.'], D048: ['알로에음료 하나 부탁하네.'], D049: ['피곤하군. 비타민음료 하나.'], D050: ['생수 하나면 되네.', '그냥 생수로 하지.']
};
const VEND_MACHINES = { red: '빨강 클래식', blue: '파랑·은색 현대형', ivory: '아이보리 레트로', steel: '스테인리스 프리미엄', jr: '지력상사 전용' };
const VEND_BGS = { pantry: '야근 탕비실', lounge: '일반 휴게실', corridor: '레트로 복도', cafeteria: '구내식당', winter: '겨울 야근 휴게실' };
const VEND_EMPLOYEES = ['02', '03', '04', '05', '06', '07', '08', '09', '10'];

/* 동전 조합: 금액을 100·500원으로 맞출 수 있는지(거스름돈 없음 — 정확히 같아야 성공) */
function vendJudge(drink, want, money) {
  if (drink.id !== want.id) return { ok: false, code: 'WRONG_DRINK' };
  if (money < drink.price) return { ok: false, code: 'INSUFFICIENT' };
  if (money > drink.price) return { ok: false, code: 'EXCESS' };
  return { ok: true, code: 'OK' };
}
function vendFailText(code, drink, want, money) {
  const w = n => n.toLocaleString();
  const eul = n => { const k = n.charCodeAt(n.length - 1) - 0xAC00; return n + (k >= 0 && k < 11172 && k % 28 ? '을' : '를'); };
  if (code === 'WRONG_DRINK') return `${eul(want.name)} 시켰는데 ${eul(drink.name)} 뽑았습니다.`;
  if (code === 'INSUFFICIENT') return `돈이 모자랍니다. ${w(drink.price)}원인데 ${w(money)}원만 넣었습니다.`;
  return `돈을 너무 많이 넣었습니다. 이 자판기는 거스름돈이 나오지 않습니다.\n(${drink.name} ${w(drink.price)}원 · 넣은 돈 ${w(money)}원)`;
}
/* 진열 9종 · 가격 · 주문 목록을 한 판 시작할 때 한 번만 정함 */
function vendSetupRound(rng = Math.random, relax = false) {
  const C = VEND_CONFIG, pool = VEND_DRINKS.slice(0, C.DRINK_POOL_SIZE).map(d => ({ ...d }));
  const sh = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  let shown = C.RANDOM_DRINK_SELECTION ? sh(pool).slice(0, C.DISPLAY_DRINK_COUNT) : pool.slice(0, C.DISPLAY_DRINK_COUNT);
  if (!C.PREVENT_DUPLICATE_DRINKS) shown = shown.map(() => pool[Math.floor(rng() * pool.length)]);
  if (C.RANDOM_DRINK_POSITION) sh(shown);
  if (C.RANDOM_PRICE) for (const d of shown) d.price = C.PRICE_MIN + Math.floor(rng() * ((C.PRICE_MAX - C.PRICE_MIN) / C.PRICE_STEP + 1)) * C.PRICE_STEP;
  const need = relax ? C.RELAXED_ORDER_COUNT : C.NORMAL_ORDER_COUNT, orders = [];
  const left = C.RANDOM_ORDER ? sh(shown.map((_, i) => i)) : shown.map((_, i) => i);
  for (let k = 0; k < need; k++) {
    let i = left[k % left.length];
    if (C.PREVENT_CONSECUTIVE_ORDER_REPEAT && orders.length && orders[orders.length - 1] === i) i = left[(k + 1) % left.length];
    orders.push(i);
  }
  return { shown, orders, need };
}
function vendLine(d, rng = Math.random) { const L = VEND_LINES[d.id] || [`${d.name} 하나 뽑아 오게.`]; return L[Math.floor(rng() * L.length)]; }
/* 자판기 심부름 전용 스타일 — 모든 선택자는 vd- 접두사(공통 CSS와 겹치지 않게) */
const VEND_CSS = [
  '.vd-root{overflow:hidden;background:#2a2030;user-select:none;-webkit-user-select:none;touch-action:none}',
  '.vd-cv{position:absolute;left:0;top:0;width:852px;height:548px;opacity:0;transition:opacity .2s}',
  '.vd-ready .vd-cv{opacity:1}'
].join('');
let VEND_BAG = { bg: [], vm: [] }, VEND_LAST = { bg: null, vm: null, emp: null };
add({ id: 'vend', name: '자판기 심부름', cmd: '딱 맞는 돈을 넣고 시킨 음료를 뽑아라', hint: '동전 버튼으로 금액을 맞춘 뒤 음료 선택! 거스름돈이 나오지 않는 자판기입니다', boss: '자판기에서 하나 뽑아 오게. 잔돈은 안 나와.', time: VEND_CONFIG.TIME_LIMIT, lv: 2, icon: '🥫',
  setup(root, c) {
    if (!document.getElementById('vd-css')) document.head.append(h('style', { id: 'vd-css' }, VEND_CSS));
    /* 공통 그림 도구는 안쪽 함수에 가둠. 캔버스는 이것 하나만 쓰고 장면도 여기에 그림 */
    const FX = (() => {
      const MAPS = Object.keys(VEND_BGS).map(id => ({ id, name: VEND_BGS[id] })), TAG = '', BUSTD = 118, BUSTH = 64;
    /* ---- 공통 그림 도구(art/p3-kit/kit.js 를 블록마다 끼워 넣음 · 이 업무 안에서만 쓰는 지역 이름) ---- */
    const W = 852, H = 548, PH = 430, PF = 538, TST = window.__vendTest || null;
    let sd = TST && TST.seed ? TST.seed : 0; const R = sd ? () => { sd = (sd * 16807) % 2147483647; return (sd - 1) / 2147483646; } : Math.random; if (sd) for (let k = 0; k < 4; k++) R();
    const RI = (a, b) => a + Math.floor(R() * (b - a + 1)), mixA = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
    const SNAME = { '02': '김병살', '03': '싱유', '04': '목츄리', '05': '라무', '06': '메루', '07': '김쿼카', '08': '한아련', '09': '이투', '10': '모나양' }, SIDS = Object.keys(SNAME);
    let mi = TST && TST.map ? Math.max(0, MAPS.findIndex(m => m.id === TST.map)) : Math.floor(Math.random() * 5); if (!(TST && TST.map) && mi === G.vend.lastMap) mi = (mi + 1 + Math.floor(Math.random() * 4)) % 5; G.vend.lastMap = mi; const M = MAPS[mi];
    let ds = 37 + mi * 89; const rr = () => { ds = (ds * 16807) % 2147483647; return (ds - 1) / 2147483646; };
    const FACES = {}; for (const f of ['idle', 'smug', 'sus', 'angry', 'shock']) { const im = new Image(); im.src = BOSS_FACE[f] || BOSS_FACE.idle; FACES[f] = im; }
    /* 지부장 상반신: BOSS_FACE 원본(배경 없는 그림)을 그대로 두고, 그림 아래 셔츠를 그림 속 색으로 이어 그림 */
    const mkBust = (im, D, BH) => { const P = 240, tc = document.createElement('canvas'); tc.width = tc.height = P; const tq = tc.getContext('2d'); tq.drawImage(im, 0, 0, P, P);
      const d = tq.getImageData(0, 0, P, P).data, A = (x, y) => d[(y * P + x) * 4 + 3], C = (x, y) => { const i = (y * P + x) * 4; return [d[i], d[i + 1], d[i + 2]]; };
      const yb = P - 2, isSkin = c => c[0] > 160 && c[0] - c[2] > 40, isBlue = c => c[2] > c[0] + 25; let xL = 0, xR = P - 1; while (xL < P - 1 && A(xL, yb) < 128) xL++; while (xR > 0 && A(xR, yb) < 128) xR--;
      let sL = -1, sR = -1, sk = [0, 0, 0], ns = 0; for (let x = xL + 12; x <= xR - 12; x++) { const c = C(x, yb); if (isSkin(c) && A(x, yb) > 200) { if (sL < 0) sL = x; sR = x; sk = sk.map((v, j) => v + c[j]); ns++; } }
      let n = 0, bs = [0, 0, 0]; for (let y = P - 16; y < P; y++) for (let x = xL; x <= xR; x++) { if (A(x, y) < 220) continue; const c = C(x, y); if (isBlue(c)) { bs = bs.map((v, j) => v + c[j]); n++; } }
      const base = n ? bs.map(v => v / n) : [67, 86, 148], col = (k2, a) => `rgba(${base.map(v => Math.round(Math.min(255, v * k2))).join(',')},${a == null ? 1 : a})`, skinRGB = ns ? sk.map(v => Math.round(v / ns)) : [228, 154, 117], skinC = `rgb(${skinRGB.join(',')})`, skinA = a => `rgba(${skinRGB.join(',')},${a})`;
      const cutAt = x => { for (let y = 150; y < P; y++) if (A(x, y) > 128) return y; return P; }, cR = xR >= P - 2 ? cutAt(P - 1) : P, cL = xL <= 1 ? cutAt(0) : P;
      const topAt = x => { for (let y = P - 46; y < P; y++) if (A(Math.max(0, Math.min(P - 1, x)), y) > 128) return y; return P - 4; };
      const s = D / P, pad = 34, bh = BH / s, Wp = P + pad * 2, Hp = P + bh, k = document.createElement('canvas'), sc = s * 2; k.width = Math.ceil(Wp * sc); k.height = Math.ceil(Hp * sc); const q = k.getContext('2d'); q.scale(sc, sc); q.translate(pad, 0);
      const yT = P - 6, yB = P + bh, L = cL < P ? [[0, cL + 2], [-18, cL + 12], [-26, cL + 40], [-28, yB]] : [[xL + 2, yT], [xL - 12, yT + 6], [xL - 18, yT + 30], [xL - 20, yB]], Rr = cR < P ? [[P - 1, cR + 2], [P + 17, cR + 12], [P + 25, cR + 40], [P + 27, yB]] : [[xR - 2, yT], [xR + 12, yT + 6], [xR + 18, yT + 30], [xR + 20, yB]];
      const side = (pts, first) => { if (first) q.moveTo(pts[0][0], pts[0][1]); else q.lineTo(pts[0][0], pts[0][1]); q.quadraticCurveTo(pts[1][0], pts[1][1], pts[2][0], pts[2][1]); q.lineTo(pts[3][0], pts[3][1]); };
      q.beginPath(); side(L, true); q.lineTo(Rr[3][0], Rr[3][1]); q.lineTo(Rr[2][0], Rr[2][1]); q.quadraticCurveTo(Rr[1][0], Rr[1][1], Rr[0][0], Rr[0][1]);
      for (let x = Rr[0][0]; x >= L[0][0]; x -= 3) q.lineTo(x, topAt(x) + 4); q.closePath();
      const gr = q.createLinearGradient(0, yT, 0, yB); gr.addColorStop(0, col(1)); gr.addColorStop(.55, col(.86)); gr.addColorStop(1, col(.7)); q.fillStyle = gr; q.fill();
      q.beginPath(); side(L, true); q.lineTo(Rr[3][0], Rr[3][1]); q.lineTo(Rr[2][0], Rr[2][1]); q.quadraticCurveTo(Rr[1][0], Rr[1][1], Rr[0][0], Rr[0][1]); q.strokeStyle = '#1d1b22'; q.lineWidth = 3.5; q.lineJoin = 'round'; q.stroke();
      q.strokeStyle = col(.74); q.lineWidth = 3; q.lineCap = 'round'; for (const [x0, dx] of [[L[2][0], 1], [Rr[2][0], -1]]) { q.beginPath(); q.moveTo(x0 + dx * 26, P + 18); q.quadraticCurveTo(x0 + dx * 30, P + bh * .5, x0 + dx * 28, yB); q.stroke(); }
      let vm = P / 2, vd = 0; if (sL >= 0 && sR - sL > 6) { vm = (sL + sR) / 2; vd = Math.min(bh * .45, (sR - sL) * .8 + 10); q.fillStyle = skinC; q.beginPath(); q.moveTo(sL - 1, yT); q.lineTo(sR + 1, yT); q.lineTo(vm, P + vd); q.closePath(); q.fill();
        q.fillStyle = 'rgba(120,60,40,.18)'; q.beginPath(); q.moveTo(vm - (sR - sL) * .25, P); q.lineTo(vm + (sR - sL) * .25, P); q.lineTo(vm, P + vd * .8); q.fill();
        q.strokeStyle = '#cfd8e6'; q.lineWidth = 6; q.lineJoin = 'round'; q.beginPath(); q.moveTo(sL - 3, yT); q.lineTo(vm, P + vd); q.lineTo(sR + 3, yT); q.stroke(); q.strokeStyle = 'rgba(90,100,130,.5)'; q.lineWidth = 1.5; q.beginPath(); q.moveTo(sL - 7, yT); q.lineTo(vm, P + vd + 4); q.lineTo(sR + 7, yT); q.stroke(); }
      q.drawImage(im, 0, 0, P, P);
      q.save(); q.globalCompositeOperation = 'source-atop'; const BND = 30, og = q.createLinearGradient(0, P - BND, 0, P); og.addColorStop(0, col(1, 0)); og.addColorStop(.6, col(1, .55)); og.addColorStop(1, col(1, 1)); q.fillStyle = og;
      if (sL >= 0 && sR - sL > 6) { q.fillRect(-pad, P - BND, sL - 6 + pad, BND); q.fillRect(sR + 6, P - BND, P + pad - sR - 6, BND);
        const kg = q.createLinearGradient(0, P - 14, 0, P); kg.addColorStop(0, skinA(0)); kg.addColorStop(1, skinA(.9)); q.fillStyle = kg; q.beginPath(); q.moveTo(sL + 2, P - 14); q.lineTo(sR - 2, P - 14); q.lineTo(sR, P); q.lineTo(sL, P); q.fill();
        q.globalCompositeOperation = 'source-over'; q.strokeStyle = '#cfd8e6'; q.lineWidth = 6; q.beginPath(); q.moveTo(sL - 3, P - 4); q.lineTo(vm, P + vd); q.lineTo(sR + 3, P - 4); q.stroke(); }
      else q.fillRect(-pad, P - BND, P + pad * 2, BND); q.restore();
      return { c: k, x: pad * s, w: Wp * s, h: Hp * s, shirt: col(1) };
    };
    const BUST = {}, bustOf = (im, key, D, BH) => { if (BUST[key]) return BUST[key]; if (!(im && im.complete && im.naturalWidth)) return null; return BUST[key] = mkBust(im, D, BH); };
    for (const f in FACES) { const go = () => bustOf(FACES[f], f, BUSTD, BUSTH); if (FACES[f].complete && FACES[f].naturalWidth) go(); else FACES[f].addEventListener('load', go, { once: true }); }
    if (!document.getElementById('vdk-css')) document.head.append(h('style', { id: 'vdk-css' }, `
.vdk{position:absolute;inset:0;overflow:hidden;font-family:'Galmuri11','Galmuri Display',sans-serif;user-select:none;-webkit-user-select:none;touch-action:manipulation;color:#fff}
.vdk-cv{position:absolute;left:0;top:0;width:100%;height:100%;display:block}
.vdk-vig{position:absolute;inset:0;pointer-events:none;background:radial-gradient(ellipse at 50% 52%,rgba(0,0,0,0) 58%,rgba(8,8,16,.42) 100%)}
.vdk-vig.hurry{animation:vdkHurry .7s ease-in-out infinite alternate}
@keyframes vdkHurry{from{box-shadow:inset 0 0 0 0 rgba(255,40,40,0)}to{box-shadow:inset 0 0 70px 10px rgba(255,40,40,.55)}}
.vdk-flash{position:absolute;inset:0;pointer-events:none;opacity:0;transition:opacity .4s}
.vdk-flash.ok{background:radial-gradient(ellipse at 50% 55%,rgba(255,244,200,.95),rgba(255,230,150,.25) 60%,rgba(255,230,150,0))}
.vdk-flash.bad{background:rgba(255,50,40,.42)}
.vdk-tag{position:absolute;left:12px;top:10px;padding:5px 10px;border-radius:8px;background:rgba(16,14,12,.74);box-shadow:0 0 0 2px rgba(255,255,255,.14) inset;font-size:12px;line-height:1.3;pointer-events:none}
.vdk-tag b{display:block;font-size:15px;color:#ffd36b}
.vdk-st{position:absolute;right:12px;top:10px;padding:7px 12px;border-radius:10px;background:rgba(16,14,12,.78);box-shadow:0 0 0 2px rgba(255,255,255,.14) inset;font-size:14px;white-space:nowrap;pointer-events:none}
.vdk-st.hot{background:rgba(160,110,10,.92);color:#fff6c8;box-shadow:0 0 0 2px #ffd36b inset}
.vdk-st.ok{background:rgba(30,120,60,.92);color:#eaffe8;box-shadow:0 0 0 2px #8affa0 inset}
.vdk-st.bad{background:rgba(150,30,30,.92);color:#ffe8e8;box-shadow:0 0 0 2px #ff8a8a inset}
.vdk-b{position:absolute;margin:0;padding:0;border:0;border-radius:12px;background:transparent;color:transparent;cursor:pointer;font-size:1px;touch-action:manipulation}
.vdk-b:focus{outline:none}.vdk-b:focus-visible{outline:3px solid #ffd36b;outline-offset:1px}
`));
    root.classList.add('vdk');
    const cv = h('canvas', { class: 'vdk-cv', width: W * 2, height: H * 2 }), g = cv.getContext('2d'), flashEl = h('div', { class: 'vdk-flash' }), vigEl = h('div', { class: 'vdk-vig' }), stEl = h('div', { class: 'vdk-st' }, ''), tagEl = h('div', { class: 'vdk-tag' }, h('b', null, M.name), TAG);
    root.append(cv, vigEl, flashEl, tagEl, stEl);
    const hot = (x, y, w, hh, label, attr) => { const b = h('button', Object.assign({ class: 'vdk-b', type: 'button', 'aria-label': label, style: `left:${x}px;top:${y}px;width:${w}px;height:${hh}px` }, attr || {}), label); root.append(b); return b; };
    const mk = (w, hh) => { const k = document.createElement('canvas'); k.width = Math.ceil(w * 2); k.height = Math.ceil(hh * 2); const q = k.getContext('2d'); q.scale(2, 2); return [k, q]; };
    const F = (q, px, wt) => { q.font = `${wt || 900} ${px}px 'Galmuri11',sans-serif`; };
    const G2 = (q, y0, y1, cols) => { const gr = q.createLinearGradient(0, y0, 0, y1); cols.forEach((cc, i) => gr.addColorStop(i / (cols.length - 1), cc)); return gr; }, GX = (q, x0, x1, cols) => { const gr = q.createLinearGradient(x0, 0, x1, 0); cols.forEach((cc, i) => gr.addColorStop(i / (cols.length - 1), cc)); return gr; };
    const RR = (q, x, y, w, hh, r, f, s, lw) => { q.beginPath(); q.roundRect(x, y, w, hh, r); if (f) { q.fillStyle = f; q.fill(); } if (s) { q.strokeStyle = s; q.lineWidth = lw || 2; q.stroke(); } };
    const TX = (q, s, x, y, px, col, al, wt) => { F(q, px, wt); q.textAlign = al || 'center'; q.textBaseline = 'middle'; q.fillStyle = col; q.fillText(s, x, y); q.textBaseline = 'alphabetic'; };
    const OT = (q, s, x, y, px, col, lw) => { F(q, px); q.textAlign = 'center'; q.textBaseline = 'middle'; q.lineJoin = 'round'; q.lineWidth = lw || 6; q.strokeStyle = '#141210'; q.strokeText(s, x, y); q.fillStyle = col; q.fillText(s, x, y); q.textBaseline = 'alphabetic'; };
    const glowOf = (r1, g1, b1) => { const [k, q] = mk(64, 64), gr = q.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, `rgba(${r1},${g1},${b1},.95)`); gr.addColorStop(1, `rgba(${r1},${g1},${b1},0)`); q.fillStyle = gr; q.fillRect(0, 0, 64, 64); return k; };
    const glowW = glowOf(255, 236, 180), glowG = glowOf(110, 255, 150), glowR = glowOf(255, 70, 50);
    let t = 0, endT = 0, shk = 0, OX = 0, OY = 0, hurry = false, lastSt = '';
    const sparks = [], rings = [], conf = [], pops = [], amb = []; for (let i = 0; i < 26; i++) amb.push({ x: Math.random(), y: Math.random(), ph: Math.random() * 6, v: 6 + Math.random() * 12 });
    const setSt = (s, cl) => { const k = s + '|' + (cl || ''); if (k === lastSt) return; lastSt = k; stEl.textContent = s; stEl.className = 'vdk-st' + (cl ? ' ' + cl : ''); };
    const flash2 = cl => { flashEl.className = 'vdk-flash ' + cl; flashEl.style.opacity = '1'; c.after(200, () => { flashEl.style.opacity = '0'; }); };
    const pop = (s, x, y, col, sz) => pops.push({ s, x, y, t: 0, col: col || '#fff', sz: sz || 22 });
    const burst2 = (x, y, n, col, sp0) => { for (let i = 0; i < n; i++) { const a = Math.random() * Math.PI * 2, sp = (sp0 || 80) * (.5 + Math.random()); sparks.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 30, t: 0, life: .6, col: col || '#ffe08a' }); } };
    const ring = (x, y, r, col) => rings.push({ x, y, r: r || 40, t: 0, col: col || '255,220,120' });
    const party = (x, y, n) => { for (let i = 0; i < (n || 56); i++) conf.push({ x: x + (Math.random() - .5) * 320, y: y + (Math.random() - .5) * 130, vx: (Math.random() - .5) * 500, vy: -160 - Math.random() * 230, r: Math.random() * 6, vr: (Math.random() - .5) * 12, t: 0, c: ['#ffd36b', '#8affa0', '#9ad0ff', '#ff9ab0', '#fff'][i % 5] }); };
    /* 사람(원본 그림 그대로, 정수 칸 이동만) · 통통 튀기 */
    const PART = {}, need1 = (sid, hp) => { const k = sid + ':' + (hp || PH); if (!(k in PART)) { PART[k] = null; staffParts(sid, hp || PH, p => { PART[k] = p; }); } return PART[k]; };
    const person = (sid, fx, foot, lift, hp) => { const P2 = need1(sid, hp); if (!P2) return; g.save(); g.setTransform(1, 0, 0, 1, Math.round(OX * 2), Math.round(OY * 2)); const ox = Math.round(fx * 2), oy = Math.round((foot - (lift || 0)) * 2); g.drawImage(P2.l.c, ox + P2.l.x, oy + P2.l.y); g.drawImage(P2.r.c, ox + P2.r.x, oy + P2.r.y); g.drawImage(P2.u.c, ox + P2.u.x, oy + P2.u.y); g.restore(); };
    const mkActor = (sid, x, foot) => ({ sid, x, foot: foot || PF, j: 0, jv: 0, say: '', sayT: 0, mark: '', markT: 0 }), hop = (a, v) => { a.jv = v || 110; }, talk = (a, s, d) => { a.say = s; a.sayT = d || 1.6; hop(a); }, markOf = (a, s, d) => { a.mark = s; a.markT = d || 1.3; };
    const shadow = a => { g.fillStyle = 'rgba(0,0,0,.28)'; g.beginPath(); g.ellipse(a.x, a.foot - 1, Math.max(6, 36 - a.j * .3), 6, 0, 0, 7); g.fill(); };
    const actorStep = (a, dt) => { if (a.jv || a.j) { a.jv -= 600 * dt; a.j += a.jv * dt; if (a.j <= 0) { a.j = 0; a.jv = 0; } } a.sayT = Math.max(0, a.sayT - dt); a.markT = Math.max(0, a.markT - dt); };
    const bubble = (s, x, y, px, f, x0, x1) => { F(g, px || 14); const w = g.measureText(s).width + (px || 14) * 1.5, hh = (px || 14) * 2.3, bx = Math.max((x0 || 6) + w / 2, Math.min((x1 || W - 6) - w / 2, x)); RR(g, bx - w / 2, y - hh / 2, w, hh, 10, f || '#fffdf6', '#1d1b22', 2.4); g.beginPath(); g.moveTo(x - 7, y + hh / 2 - 1); g.lineTo(x, y + hh / 2 + 10); g.lineTo(x + 7, y + hh / 2 - 1); g.fillStyle = f || '#fffdf6'; g.fill(); g.stroke(); g.fillRect(x - 6, y + hh / 2 - 4, 12, 4); TX(g, s, bx, y + 1, px || 14, '#1d1b22'); };
    const actorTop = a => { if (a.markT > 0) OT(g, a.mark, a.x + 48, a.foot - 200 - a.j, 24, /[?!]/.test(a.mark) ? '#ff9a8a' : '#ffd36b', 5); if (a.sayT > 0) bubble(a.say, a.x, a.foot - 242 - a.j, 13); };
    const boss = (face, x, y, w) => { const bu = bustOf(FACES[face], face, BUSTD, BUSTH); if (bu) g.drawImage(bu.c, x - BUSTD / 2 - bu.x, y, bu.w, bu.h); };
    const beginFrame = (dt, end, hurryAt) => { t += dt; if (end) endT += dt; shk = Math.max(0, shk - dt * 10); OX = shk ? (Math.random() - .5) * shk * 2 : 0; OY = shk ? (Math.random() - .5) * shk * 1.4 : 0; const hu = !end && (c.limit - c.elapsed()) / 1000 < hurryAt; if (hu !== hurry) { hurry = hu; vigEl.className = 'vdk-vig' + (hu ? ' hurry' : ''); } g.setTransform(2, 0, 0, 2, OX * 2, OY * 2); };
    const drawFx = dt => {
      for (let i = rings.length - 1; i >= 0; i--) { const p = rings[i]; p.t += dt; if (p.t > .5) { rings.splice(i, 1); continue; } const k = p.t / .5; g.strokeStyle = `rgba(${p.col},${1 - k})`; g.lineWidth = 6 * (1 - k) + 1; g.beginPath(); g.arc(p.x, p.y, p.r * (.5 + k), 0, 7); g.stroke(); }
      for (let i = sparks.length - 1; i >= 0; i--) { const p = sparks[i]; p.t += dt; if (p.t > p.life) { sparks.splice(i, 1); continue; } p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 180 * dt; const s2 = 3.6 * (1 - p.t / p.life); g.fillStyle = p.col; g.fillRect(p.x - s2, p.y - .9, s2 * 2, 1.8); g.fillRect(p.x - .9, p.y - s2, 1.8, s2 * 2); }
      for (let i = conf.length - 1; i >= 0; i--) { const p = conf[i]; p.t += dt; if (p.t > 2) { conf.splice(i, 1); continue; } p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 420 * dt; p.vx *= 1 - dt; p.r += p.vr * dt; g.save(); g.translate(p.x, p.y); g.rotate(p.r); g.fillStyle = p.c; g.fillRect(-4, -2.5, 8, 5); g.restore(); }
      for (let i = pops.length - 1; i >= 0; i--) { const p = pops[i]; p.t += dt; if (p.t > .9) { pops.splice(i, 1); continue; } const k = Math.min(1, p.t / .12); g.globalAlpha = Math.min(1, (1 - p.t / .9) * 1.6); OT(g, p.s, p.x, p.y - p.t * 34, Math.round(p.sz * (1.3 - .3 * k)), p.col, 5); g.globalAlpha = 1; } };
    const stamp = (s, ok, x, y, since) => { if (since < 0) return; const k = Math.min(1, since / .12), col = ok ? '#2a9a4a' : '#c8302a'; F(g, 32); const w = Math.max(200, g.measureText(s).width + 50); g.save(); g.translate(x, y); g.rotate(-.09); g.scale(1.6 - .6 * k, 1.6 - .6 * k); g.globalAlpha = k; g.fillStyle = 'rgba(255,255,255,.93)'; g.fillRect(-w / 2, -32, w, 64); g.strokeStyle = col; g.lineWidth = 5; g.strokeRect(-w / 2, -32, w, 64); TX(g, s, 0, 2, 32, col); g.restore(); g.globalAlpha = 1; };
    const dustFx = (col, x0, x1, y1) => { g.fillStyle = col; g.beginPath(); for (const p of amb) g.rect(x0 + p.x * (x1 - x0) + Math.sin(t + p.ph) * 9, (p.y * y1 + t * p.v) % y1, 1.8, 1.8); g.fill(); };
    const rainFx = (x, y, w, hh, col) => { g.save(); g.beginPath(); g.rect(x, y, w, hh); g.clip(); g.strokeStyle = col || 'rgba(190,215,255,.5)'; g.lineWidth = 1.3; g.beginPath(); for (const p of amb) { const yy = y + ((p.y * hh + t * 260) % (hh + 14)) - 7, xx = x + p.x * w; g.moveTo(xx, yy); g.lineTo(xx - 3, yy + 11); } g.stroke(); g.restore(); };
    /* 방 한 칸: 벽 무늬 · 바닥 · 창문(날씨) · 칸막이와 명패 · 후광 */
    const SKYS = { day: ['#7ec4f0', '#e2f4ff'], sunset: ['#ff8a5a', '#ffe0a0'], night: ['#0c1230', '#2a3464'], rain: ['#4a5670', '#7a88a0'], snow: ['#8aa4cc', '#e4eefa'] };
    const room = (q, o) => { const fy = o.fy || 416; q.fillStyle = G2(q, 0, fy, o.wall); q.fillRect(0, 0, W, fy); q.save(); q.beginPath(); q.rect(0, 0, W, fy); q.clip(); q.fillStyle = o.line || 'rgba(0,0,0,.1)';
      if (o.pat === 'tile') { for (let y = 0; y < fy; y += 30) q.fillRect(0, y, W, 1.5); for (let x = 0; x < W; x += 42) q.fillRect(x, 0, 1.5, fy); } else if (o.pat === 'brick') { for (let y = 0; y < fy; y += 24) for (let x = (y / 24 % 2) * 26 - 26; x < W; x += 52) { q.fillRect(x + 1, y + 22, 50, 2); q.fillRect(x, y, 2, 22); } } else if (o.pat === 'wood') { for (let y = 0; y < fy; y += 36) q.fillRect(0, y, W, 3); } else if (o.pat === 'stripe') { for (let x = 0; x < W; x += 72) q.fillRect(x, 0, 36, fy); } else if (o.pat === 'panel') { for (let x = 0; x < W; x += 71) q.fillRect(x, 0, 2, fy); q.fillRect(0, fy - 92, W, 3); }
      q.restore(); for (const w of o.win || []) { RR(q, w[0], w[1], w[2], w[3], 3, G2(q, w[1], w[1] + w[3], SKYS[w[4]]), '#4e4038', 6); q.save(); q.beginPath(); q.rect(w[0] + 3, w[1] + 3, w[2] - 6, w[3] - 6); q.clip(); for (let x = w[0]; x < w[0] + w[2]; x += 19) { const b = w[3] * (.2 + rr() * .34); q.fillStyle = w[4] === 'day' || w[4] === 'snow' ? 'rgba(90,120,150,.55)' : 'rgba(24,30,58,.75)'; q.fillRect(x, w[1] + w[3] - b, 17, b); q.fillStyle = 'rgba(255,226,150,.85)'; if (w[4] !== 'day') for (let yy = w[1] + w[3] - b + 5; yy < w[1] + w[3] - 5; yy += 9) for (let xx = x + 3; xx < x + 15; xx += 6) if (rr() < .4) q.fillRect(xx, yy, 2.6, 3.6); } q.restore(); q.fillStyle = '#4e4038'; q.fillRect(w[0] + w[2] / 2 - 2, w[1], 4, w[3]); }
      q.fillStyle = G2(q, fy, H, o.floor); q.fillRect(0, fy, W, H - fy); q.fillStyle = 'rgba(255,255,255,.26)'; q.fillRect(0, fy, W, 3); q.fillStyle = 'rgba(0,0,0,.09)'; for (let y = fy + 24; y < H; y += 22) q.fillRect(0, y, W, 2); };
    const roomFx = o => { for (const w of o.win || []) { const [x, y, ww, hh, sk] = w; if (sk === 'rain') rainFx(x + 3, y + 3, ww - 6, hh - 6); else if (sk === 'snow') { g.fillStyle = '#fff'; for (const p of amb) g.fillRect(x + 4 + ((p.x * (ww - 10) + Math.sin(t + p.ph) * 6 + ww) % (ww - 10)), y + 4 + (p.y * hh + t * 22) % (hh - 10), 2.5, 2.5); } else if (sk === 'night') { g.fillStyle = '#fff'; for (let i = 0; i < 12; i++) { const p = amb[i]; g.globalAlpha = Math.max(0, .4 + .5 * Math.sin(t * 2 + p.ph)); g.fillRect(x + 6 + p.x * (ww - 14), y + 6 + p.y * hh * .4, 1.8, 1.8); } g.globalAlpha = 1; } else { g.save(); g.beginPath(); g.rect(x + 3, y + 3, ww - 6, hh - 6); g.clip(); g.fillStyle = 'rgba(255,255,255,.75)'; for (let i = 0; i < 2; i++) { const cx = x + ((t * 6 + i * ww * .7) % (ww + 60)) - 30, cy = y + 24 + i * 20; g.beginPath(); g.ellipse(cx, cy, 20, 7, 0, 0, 7); g.ellipse(cx - 6, cy - 5, 10, 8, 0, 0, 7); g.fill(); } g.restore(); } } };
    const partition = (q, x, y) => { q.fillStyle = '#3a4456'; q.fillRect(x + 3, y + 4, W - x, 64); q.fillStyle = G2(q, y + 8, y + 68, ['#8290a6', '#5e6b80']); q.fillRect(x + 7, y + 14, W - x, 54); q.fillStyle = '#dfe6ee'; q.fillRect(x, y, W - x, 9); const cx = x + 68; RR(q, cx - 53, y + 23, 106, 25, 4, '#f2e2b0', '#4a3a1c', 2); TX(q, '지부장 지피티', cx, y + 36, 12.5, '#3a2a10'); };
    const bossBehind = (face, x, y, up) => { g.save(); g.beginPath(); g.rect(x, y - 200, W - x, 200); g.clip(); boss(face, x + 68, y + 2 - BUSTD * 1.262 + Math.sin(t * 1.5) * 2 - (up || 0)); g.restore(); };
    const rays = (x, y, rgb, a, mode) => { g.save(); g.globalCompositeOperation = mode || 'lighter'; g.translate(x, y); g.rotate(t * .55); g.fillStyle = `rgba(${rgb},${a})`; for (let i = 0; i < 11; i++) { g.rotate(Math.PI * 2 / 11); g.beginPath(); g.moveTo(0, 0); g.lineTo(760, -78); g.lineTo(760, 78); g.fill(); } g.restore(); };
    const fitPx = (q, s, w, px) => { for (let p = px; ; p -= .5) { F(q, p); if (p <= 8 || q.measureText(s).width <= w) return p; } };
    const jingle = ok => { if (ok) [523, 659, 784, 1047].forEach((f, i) => tone(f, .1, 'triangle', .05, i * .07)); else { tone(140, .3, 'sawtooth', .06); c.after(170, () => tone(100, .32, 'sawtooth', .06)); } };
    /* 종이 날리기(v11.0): papers(x, y, 장수, 세기) 로 뿌리고 매 프레임 sheetFx(dt) */
    const SHEET = ['#8a94a6', '#c8302a', '#3b5bbd'].map(cc => { const [k, q] = mk(20, 25); RR(q, 1.5, 1.5, 17, 22, 1.5, '#fffdf6', '#1d1b22', 1.8); q.fillStyle = cc; q.fillRect(4.5, 5, 7, 2.6); q.fillStyle = '#b4bac6'; for (let i = 0; i < 4; i++) q.fillRect(4.5, 10 + i * 3, i === 3 ? 6 : 11, 1.4); return k; }), sheets = [];
    const papers = (x, y, n, sp0) => { for (let i = 0; i < n && sheets.length < 90; i++) { const a = Math.random() * Math.PI * 2, sp = (sp0 || 200) * (.35 + Math.random()); sheets.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - (sp0 || 200) * .5, r: Math.random() * 6, vr: (Math.random() - .5) * 9, ph: Math.random() * 6, t: 0, life: 1.3 + Math.random() * .6, k: i % 3 }); } };
    const sheetFx = dt => { for (let i = sheets.length - 1; i >= 0; i--) { const p = sheets[i]; p.t += dt; if (p.t > p.life || p.y > H + 30) { sheets.splice(i, 1); continue; } p.vx *= 1 - 1.6 * dt; p.vy += (p.vy < 130 ? 420 : -200) * dt; p.x += (p.vx + Math.sin(p.t * 6 + p.ph) * 40) * dt; p.y += p.vy * dt; p.r += p.vr * dt; g.save(); g.globalAlpha = Math.min(1, (p.life - p.t) * 3); g.translate(p.x, p.y); g.rotate(p.r); g.scale(1, .35 + .65 * Math.abs(Math.cos(p.t * 5 + p.ph))); g.drawImage(SHEET[p.k], -10, -12.5, 20, 25); g.restore(); } };
    /* ---- 여기까지 공통 그림 도구 ---- */
      tagEl.remove(); stEl.remove(); vigEl.remove();
      if (!document.getElementById('vdk-x-css')) document.head.append(h('style', { id: 'vdk-x-css' }, `
.vd-root .vdk-flash.ok{background:radial-gradient(ellipse at 50% 50%,rgba(255,240,180,.42),rgba(255,226,140,.14) 60%,rgba(255,226,140,0))}
.vd-root .vdk-flash.bad{background:rgba(255,50,40,.3)}
.vd-cv.vdk-cv{touch-action:none}
.stage-wrap:has(.vdk-cv)>#atmo,.stage-wrap:has(.vdk-cv)>#lens{display:none}
#game:has(.vdk-cv)::after{background:radial-gradient(ellipse at center,transparent 66%,rgba(21,28,40,.24))}
.work.low:has(.vdk-cv){animation:none;box-shadow:0 0 0 5px rgba(255,90,60,.55)}
.work.low:has(.vdk-cv) #lowfx{animation:none;opacity:0}
.work.low:has(.vdk-fin){box-shadow:none}
.vdk-hur{position:absolute;inset:0;pointer-events:none;opacity:0;display:none;will-change:opacity;background:radial-gradient(ellipse at 50% 50%,rgba(255,40,40,0) 62%,rgba(255,40,40,.46) 100%)}`));
      return { cv, g, R, TST, SIDS, flashEl, beginFrame, drawFx, dustFx, flash2, pop, burst2, party, boss, stamp, jingle, glowOf, mk, G2, GX, RR, TX, OT, F, bubble, mkActor, hop, talk, markOf, shadow, person, actorStep, FIN: 'vdk-fin', HUR: 'vdk-hur', ready: () => Object.keys(FACES).every(f => FACES[f].complete), shake: v => { shk = Math.max(shk, v); } };
    })();
    const { cv, g, TST, G2, GX, RR, TX, OT, F, mk, glowOf } = FX;
    const C = VEND_CONFIG, IMG = VEND_IMG, LY0 = VEND_META.layout, AS = (C.ANIMATION_SPEED || 1) * (C.GAME_SPEED || 1);
    const W = 852, H = 548, INK = '#1d1b22', PAD = 12, won = n => n.toLocaleString() + '원';
    const cl = v => Math.max(0, Math.min(1, v)), ease = q => 1 - Math.pow(1 - cl(q), 3), back = q => { q = cl(q) - 1; return 1 + 2.7 * q * q * q + 1.7 * q * q; }, lerp = (a, b, k) => a + (b - a) * k;
    const bagPick = (k, keys) => { if (!VEND_BAG[k].length) { VEND_BAG[k] = shuffle(keys.slice()); if (VEND_BAG[k][0] === VEND_LAST[k]) VEND_BAG[k].push(VEND_BAG[k].shift()); } return VEND_LAST[k] = VEND_BAG[k].shift(); };
    const bgId = TST && IMG.bg[TST.map] ? TST.map : C.RANDOM_BACKGROUND ? bagPick('bg', Object.keys(IMG.bg)) : 'pantry', vmId = TST && IMG.vm[TST.vm] ? TST.vm : C.RANDOM_MACHINE ? bagPick('vm', Object.keys(IMG.vm)) : 'red';
    const empId = TST && VEND_EMPLOYEES.includes(TST.staff) ? TST.staff : C.RANDOM_EMPLOYEE ? pick(VEND_EMPLOYEES.filter(e => e !== VEND_LAST.emp)) : '07'; VEND_LAST.emp = empId;
    const RD = vendSetupRound(FX.R, c.relax), shown = RD.shown, orders = RD.orders, need = RD.need;
    root.classList.add('vd-root'); cv.classList.add('vd-cv');
    const hurEl = h('div', { class: FX.HUR }); FX.flashEl.before(hurEl); let hurOn = false;

    /* ---------- 자판기 · 배경별 색 ---------- */
    const VM = { red: { ac: '255,132,104', in: ['#e6ecfb', '#a9b7dc', '#8795c2'], led: '255,250,236' }, blue: { ac: '104,200,255', in: ['#e2f0ff', '#9cbfe8', '#7a9dcf'], led: '226,244,255' },
      ivory: { ac: '255,188,92', in: ['#fff4dc', '#dcc198', '#bb9c72'], led: '255,244,214' }, steel: { ac: '255,208,112', in: ['#e6eaf4', '#a0a9c2', '#7e87a4'], led: '246,248,255' }, jr: { ac: '255,216,112', in: ['#e8ecff', '#a2add8', '#808cbe'], led: '244,246,255' } }[vmId];
    const DK = { pantry: { top: ['#c98a52', '#9a5f34'], fr: ['#7c4826', '#4a2814'], tr: '#e8b070' }, lounge: { top: ['#f0d6ac', '#cfa877'], fr: ['#b98d5c', '#7d5a36'], tr: '#fff0d2' }, corridor: { top: ['#b88a58', '#87602f'], fr: ['#5d4426', '#352513'], tr: '#dcb880' },
      cafeteria: { top: ['#eef3f8', '#b9c5d3'], fr: ['#8c9bb0', '#58667c'], tr: '#ffffff' }, winter: { top: ['#d9945c', '#a8643a'], fr: ['#8a4f2e', '#552d18'], tr: '#f6c48e' } }[bgId];

    /* ---------- 그림 불러오기: 진열 9종만, 다 불러올 때까지 시계 정지 ---------- */
    const load = src => new Promise(res => { const i = new Image(); i.onload = () => (i.decode ? i.decode().catch(() => {}) : Promise.resolve()).then(() => res(i)); i.onerror = () => res(null); i.src = src; });
    const IM = { drink: {} }; c.pause(true);
    const needs = [load(IMG.bg[bgId]).then(i => IM.bg = i), load(IMG.vm[vmId].body).then(i => IM.body = i), load(IMG.vm[vmId].front).then(i => IM.front = i), load(IMG.coin[100]).then(i => IM.c100 = i), load(IMG.coin[500]).then(i => IM.c500 = i)];
    shown.forEach(d => needs.push(load(IMG.drink[d.id]).then(i => IM.drink[d.id] = i)));

    /* ---------- 소리(전용 합성 · 공통 음소거 따름 · 같은 소리 연타 제한) ---------- */
    const last = {}, gate = (k, ms) => { const n = performance.now(); if (last[k] && n - last[k] < ms) return false; last[k] = n; return true; };
    const noise = (sec, type, f, vol, qq = 1, when = 0) => { if (opt.muted || !actx) return; try {
      const n = Math.floor(actx.sampleRate * sec), b = actx.createBuffer(1, n, actx.sampleRate), dd = b.getChannelData(0);
      for (let i = 0; i < n; i++) dd[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 1.6);
      const s = actx.createBufferSource(), fl = actx.createBiquadFilter(), gn = actx.createGain(); s.buffer = b; fl.type = type; fl.frequency.value = f; fl.Q.value = qq; gn.gain.value = vol;
      s.connect(fl); fl.connect(gn); gn.connect(out()); s.start(actx.currentTime + when); } catch (e) {} };
    const loops = new Set();
    const SND = {
      coin: v => { if (!gate('coin', 40)) return; const f = v === 500 ? 2300 : 3100; tone(f, .05, 'triangle', .05); tone(f * 1.34, .08, 'sine', .035, .03); noise(.04, 'highpass', 5000, .05); },
      accept: () => { tone(1320, .04, 'square', .025); tone(3600, .12, 'sine', .02, .01); tone(4700, .09, 'sine', .012, .04); },
      ret: k => { for (let i = 0; i < Math.min(12, k); i++) { tone(2400 + Math.random() * 1200, .05, 'triangle', .035, .08 + i * .045); noise(.03, 'highpass', 4500, .035, 1, .08 + i * .045); } tone(420, .06, 'triangle', .03, .05); noise(.25, 'bandpass', 700, .03, 1, .02); },
      btn: () => { if (gate('btn', 50)) { noise(.025, 'bandpass', 1800, .09, 2); tone(220, .03, 'square', .02); } },
      motor: () => { noise(.34, 'lowpass', 260, .08, 3); tone(90, .3, 'sawtooth', .022); for (let i = 0; i < 4; i++) noise(.02, 'bandpass', 1500, .03, 3, .04 + i * .07); },
      drop: kind => { const t = .56; if (kind === 'roll') { tone(900, .05, 'triangle', .06, t); noise(.06, 'bandpass', 3200, .09, 3, t); tone(1200, .04, 'triangle', .03, t + .08); tone(640, .05, 'triangle', .02, t + .15); }
        else if (kind === 'soft') noise(.09, 'lowpass', 500, .15, 1, t);
        else if (kind === 'cup') { tone(600, .03, 'sine', .04, t - .06); noise(.4, 'bandpass', 1400, .05, .8, t); }
        else if (kind === 'gentle') { tone(1900, .12, 'sine', .03, t); tone(2500, .1, 'sine', .018, t + .03); noise(.05, 'lowpass', 700, .08, 1, t); }
        else { noise(.06, 'lowpass', 700, .13, 1, t); noise(.05, 'lowpass', 900, .07, 1, t + .12); } tone(74, .12, 'sine', .08, t); },
      flap: () => { noise(.04, 'bandpass', 1100, .07, 2); noise(.22, 'bandpass', 2400, .02, .8, .02); },
      buy: () => { [784, 988, 1175].forEach((f, i) => tone(f, .09, 'triangle', .045, i * .06)); },
      give: k => { [988, 1319, 1568].forEach((f, i) => tone(f * Math.pow(1.06, k), .1, 'triangle', .04, i * .05)); tone(130, .12, 'square', .05); noise(.07, 'lowpass', 700, .05); },
      order: () => { tone(1480, .06, 'triangle', .03); tone(1976, .1, 'triangle', .028, .07); },
      final: () => { [523, 659, 784, 1047].forEach((f, i) => tone(f, .12, 'square', .026, i * .08)); tone(98, .5, 'sine', .06); },
      alarm: () => { tone(960, .62, 'square', .04); tone(960, .3, 'square', .034, .78); },
      short: () => { tone(330, .14, 'square', .05); tone(247, .2, 'square', .05, .12); },
      excess: () => { tone(520, .1, 'square', .045); tone(520, .1, 'square', .045, .14); tone(392, .22, 'square', .045, .28); },
      wrong: () => { tone(196, .3, 'sawtooth', .06); tone(185, .3, 'square', .03, .02); },
      done: () => { [659, 784, 988, 1319, 1568].forEach((f, i) => tone(f, .16, 'triangle', .05, i * .09)); tone(131, .5, 'sine', .06); noise(.6, 'highpass', 6000, .02, .5, .2); },
      stamp: () => { tone(120, .12, 'square', .07); noise(.08, 'lowpass', 700, .06); },
      clink: i => { tone(1568 * Math.pow(1.06, i * 2), .09, 'sine', .03); },
      nope: () => { if (gate('nope', 160)) tone(180, .05, 'square', .02); },
      hover: () => { if (gate('hover', 90)) tone(2200, .015, 'sine', .01); }
    };
    let amb = null;
    if (C.ENABLE_MACHINE_LIGHTS && !opt.muted && actx) try {   // 냉장 모터 웅웅(업무가 끝나면 멈춤)
      const o = actx.createOscillator(), gn = actx.createGain(), fl = actx.createBiquadFilter(); o.type = 'sawtooth'; o.frequency.value = 58; fl.type = 'lowpass'; fl.frequency.value = 160; gn.gain.value = .0;
      o.connect(fl); fl.connect(gn); gn.connect(out()); o.start(); amb = { o, gn }; loops.add(amb); gn.gain.setTargetAtTime(.012, actx.currentTime, .6);
    } catch (e) {}
    const stopAmb = () => { if (!amb) return; try { amb.gn.gain.setTargetAtTime(0, actx.currentTime, .08); const a = amb; setTimeout(() => { try { a.o.stop(); } catch (e) {} loops.delete(a); }, 400); } catch (e) { loops.delete(amb); } amb = null; };
    c.cleanup(() => { for (const a of loops) try { a.o.stop(); } catch (e) {} loops.clear(); });

    /* ---------- 상태 ---------- */
    const DISP = .8, GIVE = .72, LAND = .42, FT = [.3, .56];   // 나오기 · 배달 · 쟁반에 닿는 때 · [밀려나옴 끝, 배출구에 닿음]
    let money = 0, shownMoney = 0, ledT = 9, ledV = 0, n = 0, ordN = 0, cur = orders[0], line = '', lineT = 0, cardT = 9, lock = true, done = null, kind = '', why = '', t = 0, started = false, endT = 0, idleT = 0, orderT = 0, combo = 0, spent = 0, lastOn = 0;
    let hover = -1, press = { k: null, t: -9 }, fall = null, held = null, slotGone = -1, slotBack = 0, card = null, flap = 0, flapV = 0, mx = .5, tapPt = null, qCoins = [], twT = .6, sweepT = 1.2, slotFl = 0, cupFl = 0, deskFl = 0, neonA = 0, neonC = 'ac';
    let ins = []; const coinsF = [], retCoins = [], ps = [], waves = [], tray = [];
    const stampT = Array(need).fill(null), DX = k => need === 5 ? 602 + k * 55 : 650 + k * 62, DY = 404;
    const emp = FX.mkActor(empId, 116, 538), bs = { face: 'idle', until: 0, jolt: 0, talk: 0 };
    const bossSet = (f, s) => { if (!C.ENABLE_BOSS_REACTION) return; bs.face = f; bs.until = t + s; };
    const say = (s, d) => { if (C.ENABLE_EMPLOYEE_REACTION) FX.talk(emp, s, d || 1.4); };
    const heat = (k, a) => { if (a >= neonA) { neonA = a; neonC = k; } };
    const order = () => {
      cur = orders[n]; ordN = n; line = vendLine(shown[cur], FX.R); lineT = t; cardT = 0; bs.talk = .9; bossSet('idle', .9); lock = false; idleT = 0; orderT = t; SND.order();
      if (need > 1 && n === need - 1) { lastOn = Math.max(lastOn, .001); SND.final(); heat('gold', 1.3); say('마지막 주문이다!', 1.6); burstStar(405, 30, 14, 170, 7, .8); }
      const q = qCoins.filter(o => t - o.t < .4); qCoins = []; for (const o of q) insert(o.v);
    };

    /* ---------- 좌표 ---------- */
    const SL = LY0.slots.flat(), BTN = { 500: LY0.b500, 100: LY0.b100, ret: LY0.bret }, BW = 62, BH = 28, VMB = VEND_META.vm[vmId], WIN = LY0.window, SLOT = LY0.slot;
    const FNM = 11, TW = 60, tagW2 = TW / 2, SUF = ['아이스티', '마키아토', '수염차', '음료', '탄산', '커피', '우유', '주스', '라테', '두유', '콜라', '사이다', '에일', '소다', '브루'];
    const nameRows = nm => { F(g, FNM); if (g.measureText(nm).width <= TW - 5) return [nm]; for (const sf of SUF) if (nm.endsWith(sf) && nm.length > sf.length) return [nm.slice(0, nm.length - sf.length), sf]; const k = Math.ceil(nm.length / 2); return [nm.slice(0, k), nm.slice(k)]; };
    const NR = shown.map(d => nameRows(d.name));
    const tagBox = i => { const s = SL[i]; return [s.tag[0] - tagW2, s.foot[1] + 2, TW, NR[i].length > 1 ? 38 : 29]; };
    const slotRect = i => { const [x, y, w, hh] = tagBox(i), s = SL[i]; return [x, s.top[1] - 2, w, y + hh - s.top[1] + 2]; };
    const hit = (x, y) => {
      for (const k of ['500', '100', 'ret']) { const b = BTN[k]; if (Math.abs(x - b[0]) < BW / 2 + 8 && Math.abs(y - b[1]) < 16.4) return k; }
      for (let i = 0; i < SL.length; i++) { const r = slotRect(i); if (x >= r[0] - 1 && x <= r[0] + r[2] + 1 && y >= r[1] && y <= r[1] + r[3]) return i; }
      return -1; };
    const lxy = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * W, (e.clientY - r.top) / r.height * H]; };

    /* ---------- 조작 ---------- */
    const insert = v => {
      if (!started || c.over || done) return;
      if (lock) { if (held && GIVE - held.t < .35 && n < need) { qCoins.push({ v, t }); press = { k: String(v), t }; SND.btn(); } else SND.nope(); return; }
      money += v; ins.push(v); idleT = 0;          // 누르는 순간 금액 반영
      press = { k: String(v), t }; SND.btn(); SND.coin(v); if (emp.j === 0 && ins.length % 3 === 1) FX.hop(emp, 60);
      const b = BTN[v], p = tapPt && Math.abs(tapPt[0] - b[0]) < 44 && Math.abs(tapPt[1] - b[1]) < 20 ? tapPt : b, m = money; coinsF.push({ v, x0: p[0], y0: p[1], t: 0, dur: C.COIN_INSERT_MS / 1000, m, sp: rand(7, 11) }); tapPt = null;
    };
    const coinIn = f => {   // 동전이 투입구에 들어간 순간(금액과 상관없이 늘 같은 빛)
      if (done || (lock && !money)) return; shownMoney = Math.min(money, Math.max(shownMoney, f.m)); ledT = 0; ledV = f.v; slotFl = 1; SND.accept(); burstStar(SLOT[0], SLOT[1], f.v === 500 ? 9 : 6, 150, f.v === 500 ? 7 : 5.5, .5); wave(SLOT[0], SLOT[1], f.v === 500 ? 36 : 28, .34, 1, 'gold'); heat('ac', .5); };
    const giveBack = () => {
      if (!started || c.over || done) return; if (lock) { SND.nope(); return; } press = { k: 'ret', t }; SND.btn(); idleT = 0;
      if (!money) { FX.markOf(emp, '?', .9); say('넣은 돈이 없어요', 1.2); SND.nope(); return; }
      const L = ins.slice(-16), cr = LY0.cret; money = 0; shownMoney = 0; ledT = 0; ledV = 0; ins = []; coinsF.length = 0; SND.ret(L.length); if (L.length > 3) FX.pop('와르르!', 614, 338, '#ffe27a', 21); cupFl = 1;
      L.forEach((v, i) => retCoins.push({ v, x: (cr[0][0] + cr[1][0]) / 2 + rand(-15, 15), y: cr[0][1] - 8, vx: rand(-14, 14), vy: 60 + rand(0, 60), floor: cr[2][1] - 8 - (i % 3) * 5, t: -i * .042, life: 1.5 + rand(0, .3), bn: 0, over: i > 4 && i % 5 !== 4, ph: rand(0, 6) }));
    };
    const buy = i => {
      if (!started || c.over || done) return; if (lock || !shown[i]) { SND.nope(); return; } const d = shown[i], want = shown[cur]; press = { k: i, t }; SND.btn(); idleT = 0;
      const J = vendJudge(d, want, money);
      if (!J.ok) { failNow(J.code, d); return; }   // 기존 규칙 그대로: 다른 음료 · 모자람 · 넘침은 바로 실패(확정 뒤 뒤집히지 않음)
      n++; spent += money; money = 0; shownMoney = 0; ledT = 0; ledV = -1; ins = []; coinsF.length = 0; lock = true; SND.buy(); SND.motor(); SND.drop(d.dispenseAnimation); bossSet('smug', 1.2); heat('ac', 1);
      if (n >= need) c.pause(true);   // 마지막 성공은 그 순간 시계 정지
      combo++; slotGone = i; slotBack = 0; const s = SL[i], df = LY0.disp_floor; tagWave(i, 'gold'); wave(s.foot[0], s.foot[1] - 22, 52, .42, 1, 'gold');
      fall = { i, d, t: 0, x0: s.foot[0], y0: s.foot[1], x1: df[0] + rand(-30, 26), y1: df[1] - 1, anim: d.dispenseAnimation, hot: d.ct === 'cup', landed: false, w: rand(-1, 1) };
    };
    const tagWave = (i, col) => { const [x, y, w, hh] = tagBox(i); wave(x + w / 2, y + hh / 2, 46, .36, .62, col); };
    c.on(cv, 'pointermove', e => { const p = lxy(e), k = hit(p[0], p[1]); mx = cl(p[0] / W); if (k !== hover && k !== -1 && !lock && !done) SND.hover(); hover = k; cv.style.cursor = k !== -1 && !lock && !done ? 'pointer' : 'default'; });
    c.on(cv, 'pointerleave', () => { hover = -1; });
    c.on(cv, 'pointerdown', e => { const p = lxy(e), k = hit(p[0], p[1]); if (k === -1) return; e.preventDefault(); tapPt = p; if (k === '500' || k === '100') insert(+k); else if (k === 'ret') giveBack(); else buy(k); if (e.pointerType === 'touch') hover = -1; });
    if (C.ENABLE_KEYBOARD) c.on(window, 'keydown', e => {
      if (e.repeat || e.ctrlKey || e.metaKey || e.altKey) return; const k = e.key; tapPt = null;
      if (k >= '1' && k <= '9') { e.preventDefault(); buy(+k - 1); } else if (e.code === 'KeyQ') { e.preventDefault(); insert(100); } else if (e.code === 'KeyW') { e.preventDefault(); insert(500); } else if (e.code === 'KeyR') { e.preventDefault(); giveBack(); }
    });

    /* ---------- 미리 굽는 빛 조각 ---------- */
    const COL = { ac: VM.ac, gold: '255,206,86', red: '255,52,40', cold: '170,220,255', ok: '110,240,150' }, GL = {}; for (const k in COL) GL[k] = glowOf(...COL[k].split(',').map(Number)); GL.w = glowOf(255, 248, 226);
    const gl = (k, x, y, r, a, ry) => { if (a <= .006) return; g.globalAlpha = Math.min(1, a); g.drawImage(k, x - r, y - (ry || r), r * 2, (ry || r) * 2); g.globalAlpha = 1; };
    const starOf = col => { const [k, q] = mk(20, 20); q.translate(10, 10); for (const [cc, a1, a2] of [[col, 9.4, 2.1], ['#fff', 5.6, 1.2]]) { q.fillStyle = cc; q.beginPath(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, r = i % 2 ? a2 : a1; q.lineTo(Math.cos(a) * r, Math.sin(a) * r); } q.closePath(); q.fill(); } return k; };
    const STARS = [starOf('#ffd45a'), starOf('#fff2c0'), starOf(`rgb(${VM.ac})`)], STARC = starOf('#a8e0ff');
    const SHOCK = {}; for (const c1 in COL) { const [k, q] = mk(120, 120), gr = q.createRadialGradient(60, 60, 22, 60, 60, 59), s = COL[c1]; gr.addColorStop(0, `rgba(${s},0)`); gr.addColorStop(.62, `rgba(${s},.12)`); gr.addColorStop(.86, `rgba(${s},.85)`); gr.addColorStop(.92, 'rgba(255,255,255,.95)'); gr.addColorStop(1, `rgba(${s},0)`); q.fillStyle = gr; q.fillRect(0, 0, 120, 120); SHOCK[c1] = k; }
    const puffOf = (a, b) => { const [k, q] = mk(48, 48), gr = q.createRadialGradient(24, 24, 1, 24, 24, 24); gr.addColorStop(0, `rgba(${a},.85)`); gr.addColorStop(.55, `rgba(${b},.34)`); gr.addColorStop(1, `rgba(${b},0)`); q.fillStyle = gr; q.fillRect(0, 0, 48, 48); return k; };
    const PUFF = { cold: puffOf('244,251,255', '196,226,250'), hot: puffOf('255,252,246', '240,226,210'), dust: puffOf('232,226,214', '200,190,176') };
    const burstStar = (x, y, m, sp, sz, life) => { for (let i = 0; i < m && ps.length < 200; i++) { const a = Math.random() * 6.283, s = sp * (.3 + Math.random() * .7); ps.push({ k: STARS[i % 3], x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 40, gy: 230, s: sz * (.6 + Math.random() * .8), gr: -.7, life: life * (.7 + Math.random() * .6), t: 0, a: 1, r: Math.random() * 6 }); } };
    const puff = (kd, x, y, m, sp, up, s0, life, a) => { for (let i = 0; i < m && ps.length < 210; i++) ps.push({ k: PUFF[kd], x: x + rand(-1, 1) * s0 * .4, y: y + rand(-1, 1) * 3, vx: rand(-1, 1) * sp, vy: -up * rand(.4, 1), gy: 0, s: s0 * rand(.6, 1.1), gr: 1.1, life: life * rand(.7, 1.2), t: 0, a: a || .7, r: 0 }); };
    const chips = (x, y, cols, m, sp) => { for (let i = 0; i < m && ps.length < 210; i++) { const a = Math.random() * 6.283, s = sp * (.4 + Math.random() * .6); ps.push({ c: cols[i % cols.length], x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 50, gy: 420, s: 1.6 + Math.random() * 1.6, gr: 0, life: .5 + Math.random() * .35, t: 0, a: 1, r: 0 }); } };
    const wave = (x, y, r, dur, flat, col) => { if (waves.length < 14) waves.push({ x, y, r, dur, flat, col, t: 0 }); };
    const rayK = (() => { const [k, q] = mk(420, 420); q.translate(210, 210); for (let i = 0; i < 14; i++) { q.rotate(Math.PI / 7); const gr = q.createLinearGradient(0, 0, 208, 0); gr.addColorStop(0, 'rgba(255,232,150,.5)'); gr.addColorStop(.5, 'rgba(255,214,110,.22)'); gr.addColorStop(1, 'rgba(255,206,90,0)'); q.fillStyle = gr; q.beginPath(); q.moveTo(8, 0); q.lineTo(208, i % 2 ? -15 : -25); q.lineTo(208, i % 2 ? 15 : 25); q.closePath(); q.fill(); } return k; })();
    /* 테두리 네온: 색마다 한 장(간판 · 진열창) */
    const neonOf = (w, hh, rgb) => { const [k, q] = mk(w + 40, hh + 40); q.lineJoin = 'round'; for (const [lw, a] of [[22, .07], [15, .1], [9, .2], [5, .6]]) { q.strokeStyle = `rgba(${rgb},${a})`; q.lineWidth = lw; q.beginPath(); q.roundRect(20, 20, w, hh, 5); q.stroke(); } q.strokeStyle = 'rgba(255,255,255,.95)'; q.lineWidth = 1.8; q.beginPath(); q.roundRect(20, 20, w, hh, 5); q.stroke(); return k; };
    const SG = [262, 38, 288, 36], WR = [265, 81, 190, 276], NS = {}, NW = {}; for (const k of ['ac', 'gold', 'red']) { NS[k] = neonOf(SG[2], SG[3], COL[k]); NW[k] = neonOf(WR[2], WR[3], COL[k]); }
    const frame4 = (k, x, y, w, hh, a, nb) => { if (a <= .01) return; const e = 26, X = x - 20, Y = y - 20, ww = w + 40, h2 = hh + 40; g.globalAlpha = Math.min(1, a); g.drawImage(k, 0, 0, ww * 2, e * 2, X, Y, ww, e); if (!nb) g.drawImage(k, 0, (h2 - e) * 2, ww * 2, e * 2, X, Y + h2 - e, ww, e); g.drawImage(k, 0, e * 2, e * 2, (h2 - 2 * e) * 2, X, Y + e, e, h2 - 2 * e); g.drawImage(k, (ww - e) * 2, e * 2, e * 2, (h2 - 2 * e) * 2, X + ww - e, Y + e, e, h2 - 2 * e); g.globalAlpha = 1; };
    /* 간판 둘레 전구: 위치는 한 번 정하고 세 무리로 나눠 구움 */
    const BULB = []; { const [x, y, w, hh] = SG, per = 2 * (w + hh), m = 54; for (let i = 0; i < m; i++) { let d = i / m * per; BULB.push(d < w ? [x + d, y] : (d -= w) < hh ? [x + w, y + d] : (d -= hh) < w ? [x + w - d, y + hh] : [x, y + hh - (d - w)]); } }
    const bulbK = [0, 1, 2].map(p => { const [k, q] = mk(SG[2] + 24, SG[3] + 24), gk = GL.gold; BULB.forEach(([x, y], i) => { if (i % 3 !== p) return; const X = x - SG[0] + 12, Y = y - SG[1] + 12; q.drawImage(gk, X - 7, Y - 7, 14, 14); q.fillStyle = '#fffbe6'; q.beginPath(); q.arc(X, Y, 1.9, 0, 7); q.fill(); }); return k; });
    const bandK = (() => { const [k, q] = mk(150, 280); q.beginPath(); q.moveTo(90, 0); q.lineTo(130, 0); q.lineTo(50, 280); q.lineTo(10, 280); q.closePath(); q.fillStyle = 'rgba(255,255,255,.5)'; q.fill(); q.beginPath(); q.moveTo(140, 0); q.lineTo(149, 0); q.lineTo(69, 280); q.lineTo(60, 280); q.closePath(); q.fillStyle = 'rgba(255,255,255,.34)'; q.fill(); return k; })();
    const beamK = (() => { const [k, q] = mk(150, 150); q.translate(75, 75); for (const s of [0, Math.PI]) { q.save(); q.rotate(s); const gr = q.createLinearGradient(0, 0, 74, 0); gr.addColorStop(0, 'rgba(255,90,70,.85)'); gr.addColorStop(1, 'rgba(255,60,40,0)'); q.fillStyle = gr; q.beginPath(); q.moveTo(0, -3); q.lineTo(74, -20); q.lineTo(74, 20); q.lineTo(0, 3); q.fill(); q.restore(); } return k; })();
    const DIMK = (() => { const k = document.createElement('canvas'); k.width = 219; k.height = 143; const q = k.getContext('2d'), gr = q.createRadialGradient(104, 74, 34, 104, 74, 128); gr.addColorStop(0, 'rgba(8,6,28,0)'); gr.addColorStop(.42, 'rgba(8,6,28,.36)'); gr.addColorStop(1, 'rgba(8,6,28,.86)'); q.fillStyle = gr; q.fillRect(0, 0, 219, 143); return k; })();   // 마지막 주문: 방만 어두워짐(4배로 늘려 그림)

    /* ---------- 고정 그림 ---------- */
    const coilBack = (q, x, y, ph) => { for (let i = 3; i >= 0; i--) { const d = Math.max(0, i - ph), r = 21 * (1 - d * .075), cy = y - 19 - d * 3.6; q.strokeStyle = 'rgba(38,44,70,.45)'; q.lineWidth = 3; q.beginPath(); q.arc(x, cy + .8, r, 0, 7); q.stroke(); q.strokeStyle = ['#d5deef', '#aab5cd', '#8b96b2', '#717c9a'][i]; q.lineWidth = 2 - d * .2; q.beginPath(); q.arc(x, cy, r, 0, 7); q.stroke(); } };
    const coilFront = (q, x, y, a0) => { const cy = y - 19; q.lineCap = 'round'; q.strokeStyle = 'rgba(34,38,60,.8)'; q.lineWidth = 3.8; q.beginPath(); q.arc(x, cy, 21, .16 * Math.PI, .84 * Math.PI); q.stroke(); q.strokeStyle = '#eef3fc'; q.lineWidth = 1.9; q.beginPath(); q.arc(x, cy, 21, .16 * Math.PI, .84 * Math.PI); q.stroke(); if (a0 != null) { q.strokeStyle = '#fff6c8'; q.lineWidth = 3; q.beginPath(); q.arc(x, cy, 21, a0, a0 + .7); q.stroke(); } q.lineCap = 'butt'; };
    const drinkOn = (q, d, x, y, sc) => { const im = IM.drink[d.id]; if (im) q.drawImage(im, x - im.width / 4 * sc, y - im.height / 2 * sc, im.width / 2 * sc, im.height / 2 * sc); };
    const drink = (d, x, y, sc = 1, al = 1, rot = 0, sx = 0) => {   // x, y = 바닥 가운데
      const im = IM.drink[d.id]; if (!im) return; const w = im.width / 2 * sc, hh = im.height / 2 * sc; g.globalAlpha = al;
      if (rot || sx) { g.save(); g.translate(x, y - (rot ? hh / 2 : 0)); g.rotate(rot); g.scale(1 + sx, 1 - sx); g.drawImage(im, -w / 2, rot ? -hh / 2 : -hh, w, hh); g.restore(); } else g.drawImage(im, x - w / 2, y - hh, w, hh); g.globalAlpha = 1; };
    const coinK = {}; const coin = (v, x, y, s, spin = 1) => { const im = coinK[v]; if (!im) return; const r = s * (v === 500 ? 1.1 : 1), w = Math.max(.16, Math.abs(spin)); g.drawImage(im, x - r * w, y - r, r * 2 * w, r * 2); };
    let LB = null, LF = null, SP = [], BT = {}, TG = [], CARD = {}, DESK = null, bakeN = 0, FR = null, TL = [];
    const layer = () => { const k = document.createElement('canvas'); k.width = (W + PAD * 2) * 2; k.height = (H + PAD * 2) * 2; const q = k.getContext('2d'); q.setTransform(2, 0, 0, 2, PAD * 2, PAD * 2); q.imageSmoothingQuality = 'high'; return [k, q]; };
    const poly = (q, pts) => { q.beginPath(); pts.forEach((p, i) => i ? q.lineTo(p[0], p[1]) : q.moveTo(p[0], p[1])); q.closePath(); };
    const bakeBack = () => { const [k, q] = layer();
      if (IM.bg) q.drawImage(IM.bg, -PAD, -PAD, W + PAD * 2, H + PAD * 2); else { q.fillStyle = '#4a3a50'; q.fillRect(-PAD, -PAD, W + PAD * 2, H + PAD * 2); }
      { const gr = q.createRadialGradient(404, 270, 190, 404, 270, 560); gr.addColorStop(0, 'rgba(10,8,24,0)'); gr.addColorStop(1, 'rgba(10,8,24,.42)'); q.fillStyle = gr; q.fillRect(-PAD, -PAD, W + PAD * 2, H + PAD * 2); }   // 방 가장자리를 살짝 눌러 자판기가 돋보이게
      { const gr = q.createRadialGradient(404, 300, 60, 404, 300, 330), a = VM.ac; gr.addColorStop(0, `rgba(${a},.34)`); gr.addColorStop(1, `rgba(${a},0)`); q.fillStyle = gr; q.fillRect(60, -PAD, 700, H + PAD * 2); q.fillStyle = 'rgba(6,4,14,.34)'; for (let i = 0; i < 4; i++) { q.beginPath(); q.ellipse(400, 540, 205 - i * 12, 12 - i * 2, 0, 0, 7); q.fill(); } }
      const b = VMB.body; if (IM.body) q.drawImage(IM.body, b[0], b[1], b[2], b[3]);
      /* 진열창 속: 칸마다 깊이 그늘 · 위쪽 조명관 */
      q.save(); poly(q, WIN); q.clip(); q.globalCompositeOperation = 'multiply'; for (const [y0, y1] of [[82, 168], [168, 258], [258, 356]]) { q.fillStyle = G2(q, y0, y1, VM.in); q.fillRect(260, y0, 200, y1 - y0); q.fillStyle = GX(q, 266, 454, ['rgba(70,80,130,.55)', 'rgba(255,255,255,0)', 'rgba(255,255,255,0)', 'rgba(70,80,130,.5)']); q.fillRect(260, y0, 200, y1 - y0); }
      q.globalCompositeOperation = 'source-over'; for (const y of [86, 177, 267]) { q.fillStyle = G2(q, y, y + 46, [`rgba(${VM.led},.75)`, `rgba(${VM.led},.16)`, `rgba(${VM.led},0)`]); q.beginPath(); q.moveTo(276, y); q.lineTo(446, y); q.lineTo(456, y + 46); q.lineTo(264, y + 46); q.fill(); RR(q, 274, y - 3, 173, 4.6, 2.3, '#fffef6', 'rgba(90,100,140,.6)', .8); }
      for (const y of [165.5, 255.5, 345.5]) { q.fillStyle = 'rgba(30,34,60,.4)'; q.fillRect(264, y - 1, 192, 5); q.fillStyle = 'rgba(255,255,255,.7)'; q.fillRect(264, y - 2, 192, 1.4); } q.restore();
      /* 배출구 안쪽 그늘 */
      { const p = LY0.disp; q.save(); poly(q, p); q.clip(); q.fillStyle = G2(q, 443, 503, ['rgba(4,4,12,.9)', 'rgba(20,20,34,.5)', 'rgba(70,72,96,.35)']); q.fillRect(278, 440, 160, 66); q.fillStyle = 'rgba(180,190,220,.22)'; q.fillRect(278, 497, 160, 7); q.restore(); }
      /* 경고등(자판기 위) */
      RR(q, 389, 17, 32, 8, 3, G2(q, 17, 25, ['#6c7488', '#2c313e']), INK, 1.8);
      /* 왼쪽 위 장소 팻말 */
      { const s = VEND_BGS[bgId]; F(q, 14); const w = q.measureText(s).width + 26; q.fillStyle = 'rgba(8,6,16,.35)'; q.beginPath(); q.roundRect(16, 15, w, 27, 7); q.fill(); RR(q, 14, 12, w, 27, 7, G2(q, 12, 39, ['#3e4866', '#232a40']), INK, 2.4); RR(q, 17, 15, w - 6, 21, 5, null, 'rgba(255,214,120,.8)', 1.4); TX(q, s, 14 + w / 2, 26.5, 14, '#ffe7a8'); }
      /* 포스트잇: 심부름 방법 */
      q.save(); q.translate(107, 172); q.rotate(-.035); q.fillStyle = 'rgba(24,12,8,.32)'; q.fillRect(-82, -72, 172, 152); q.fillStyle = G2(q, -76, 76, ['#ffe998', '#f8cf5e']); q.beginPath(); q.moveTo(-86, -76); q.lineTo(86, -76); q.lineTo(86, 56); q.lineTo(66, 76); q.lineTo(-86, 76); q.closePath(); q.fill(); q.strokeStyle = 'rgba(110,70,16,.75)'; q.lineWidth = 1.8; q.stroke(); q.fillStyle = '#d9a640'; q.beginPath(); q.moveTo(86, 56); q.lineTo(66, 56); q.lineTo(66, 76); q.closePath(); q.fill(); q.stroke();
      q.fillStyle = 'rgba(0,0,0,.25)'; q.beginPath(); q.arc(2, -72, 7, 0, 7); q.fill(); q.fillStyle = '#d8402f'; q.beginPath(); q.arc(0, -75, 7, 0, 7); q.fill(); q.strokeStyle = '#6a1a12'; q.lineWidth = 1.6; q.stroke(); q.fillStyle = 'rgba(255,255,255,.75)'; q.beginPath(); q.arc(-2.4, -77.4, 2.2, 0, 7); q.fill();
      TX(q, '심부름 방법', 0, -54, 16, '#b0301f'); [['1', '시킨 음료 확인'], ['2', '동전으로 딱 맞게'], ['3', '음료 눌러 뽑기']].forEach(([a, s], j) => { const yy = -31 + j * 22; q.fillStyle = '#2f7a55'; q.beginPath(); q.arc(-70, yy, 8.4, 0, 7); q.fill(); TX(q, a, -70, yy + .5, 12, '#fff'); TX(q, s, -56, yy + .5, 13.5, '#3a2418', 'left'); });
      q.fillStyle = 'rgba(120,80,30,.4)'; q.fillRect(-72, 28, 144, 1.4); TX(q, '거스름돈은 안 나와요!', 0, 39, 12.5, '#c0301f'); TX(q, 'Q 100 · W 500 · R 반환', -4, 54, 11, '#5a3f22'); TX(q, '1~9 음료', -4, 67, 11, '#5a3f22'); q.restore();
      return k; };
    const paintTag = (q, i, x, y, dn) => { const d = shown[i], [, , w, hh] = tagBox(i), rows = NR[i]; q.fillStyle = 'rgba(8,8,20,.45)'; q.beginPath(); q.roundRect(x + .8, y + 2.6, w, hh, 5); q.fill(); const dy = dn ? 1.6 : 0; RR(q, x, y + dy, w, hh, 5, dn ? G2(q, y, y + hh, ['#ffe9a4', '#ffcf5e']) : G2(q, y, y + hh, ['#ffffff', '#f3ead6']), INK, 1.6); q.fillStyle = 'rgba(255,255,255,.8)'; q.fillRect(x + 4, y + 1.6 + dy, w - 8, 1.2);
      rows.forEach((r, j) => TX(q, r, x + w / 2, y + (rows.length > 1 ? 8 : 9) + j * 11 + dy, FNM, '#241a18')); TX(q, won(d.price), x + w / 2, y + hh - 8 + dy, 13, '#c22a1c');
      q.fillStyle = INK; q.beginPath(); q.arc(x + 1, y - 3.4 + dy, 7.6, 0, 7); q.fill(); q.fillStyle = dn ? '#2f9a50' : '#3b4a78'; q.beginPath(); q.arc(x + 1, y - 3.4 + dy, 6.2, 0, 7); q.fill(); TX(q, String(i + 1), x + 1, y - 2.8 + dy, 11, '#fff'); };
    const paintBtn = (q, k, x, y, st) => { const ret = k === 'ret', dn = st === 'dn', yy = y + (dn ? 2.4 : 0); q.fillStyle = 'rgba(0,0,0,.55)'; q.beginPath(); q.roundRect(x, y + 3, BW, BH, 8); q.fill(); RR(q, x, yy, BW, BH, 8, G2(q, yy, yy + BH, ret ? (dn ? ['#ffb62e', '#c07a10'] : ['#ffe27a', '#e09a20']) : dn ? ['#b8c6dc', '#7d8ca8'] : ['#ffffff', '#a9b6cb']), INK, 2); q.fillStyle = 'rgba(255,255,255,.75)'; q.beginPath(); q.roundRect(x + 4, yy + 2.4, BW - 8, 4.4, 2.2); q.fill();
      if (ret) { q.strokeStyle = INK; q.lineWidth = 2.6; q.beginPath(); q.arc(x + 15, yy + BH / 2 + 1, 5.4, -2.4, 1.8); q.stroke(); q.fillStyle = INK; q.beginPath(); q.moveTo(x + 5.4, yy + BH / 2 - 6.6); q.lineTo(x + 13, yy + BH / 2 - 5); q.lineTo(x + 7.4, yy + BH / 2 + 1.4); q.fill(); TX(q, '반환', x + 41, yy + BH / 2 + 1, 14, INK); }
      else { const im = coinK[k]; if (im) q.drawImage(im, x + 3.4, yy + BH / 2 - 8.6, 18, 18); TX(q, k + '원', x + 41.5, yy + BH / 2 + 1, 13, INK); } };
    const bakeFront = () => { const [k, q] = layer(), f = VMB.front; if (IM.front) q.drawImage(IM.front, f[0], f[1], f[2], f[3]);
      if (C.ENABLE_REFLECTIONS) { q.save(); poly(q, WIN); q.clip(); const gr = q.createLinearGradient(266, 82, 454, 355); gr.addColorStop(0, 'rgba(255,255,255,.2)'); gr.addColorStop(.35, 'rgba(255,255,255,.02)'); gr.addColorStop(.6, 'rgba(255,255,255,.08)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); q.fillStyle = gr; q.fillRect(260, 80, 200, 280); q.restore(); }
      /* 앞판에 입체감: 왼쪽 밝고 오른쪽 어두운 결 · 배출구 턱 */
      q.save(); q.globalCompositeOperation = 'source-atop'; q.fillStyle = GX(q, 249, 558, ['rgba(255,255,255,.2)', 'rgba(255,255,255,0)', 'rgba(0,0,0,0)', 'rgba(10,6,24,.2)']); q.fillRect(249, 76, 309, 446); q.fillStyle = G2(q, 380, 522, ['rgba(8,4,20,0)', 'rgba(8,4,20,.3)']); q.fillRect(249, 380, 309, 142); q.restore();
      for (const [x, y] of BULB) { q.fillStyle = '#4a3a28'; q.beginPath(); q.arc(x, y, 2.7, 0, 7); q.fill(); q.fillStyle = '#d6b982'; q.beginPath(); q.arc(x - .4, y - .5, 1.7, 0, 7); q.fill(); }
      TX(q, '투입 금액', 509, 90.5, 11, '#eef2f8'); for (let i = 0; i < SL.length; i++) { const b = tagBox(i); paintTag(q, i, b[0], b[1], false); } for (const b of ['500', '100', 'ret']) paintBtn(q, b, BTN[b][0] - BW / 2, BTN[b][1] - BH / 2, 'up');
      TX(q, '동전 반환', 509, 297.5, 11, '#dfe5ef'); const oc = vmId === 'ivory' ? '#7a4a24' : 'rgba(255,255,255,.92)'; TX(q, '나오는 곳', 357, 433, 12, oc); q.strokeStyle = oc; q.lineWidth = 2; q.lineCap = 'round'; for (const s of [-1, 1]) { const x = 357 + s * 36; q.beginPath(); q.moveTo(x - 4, 431); q.lineTo(x, 436); q.lineTo(x + 4, 431); q.stroke(); }
      return k; };
    const bakeDesk = () => { const [k, q] = mk(310, 200); q.translate(-556, -362);   // 지부장 책상 겸 배달 쟁반
      q.fillStyle = 'rgba(6,4,14,.3)'; q.fillRect(560, 420, 312, 140); q.beginPath(); q.moveTo(590, 374); q.lineTo(872, 374); q.lineTo(872, 418); q.lineTo(570, 418); q.closePath(); q.fillStyle = G2(q, 374, 418, DK.top); q.fill(); q.strokeStyle = INK; q.lineWidth = 2.8; q.lineJoin = 'round'; q.stroke(); q.fillStyle = 'rgba(255,255,255,.35)'; q.fillRect(592, 376, 280, 2);
      const tw = DX(need - 1) - DX(0) + 52, tx = DX(0) - 26; q.fillStyle = 'rgba(10,6,16,.35)'; q.beginPath(); q.roundRect(tx + 2, 393, tw, 19, 9); q.fill(); RR(q, tx, 389, tw, 19, 9, G2(q, 389, 408, ['#f7fbff', '#aebace', '#dfe7f2']), INK, 2.2); RR(q, tx + 5, 392.5, tw - 10, 12, 6, 'rgba(110,126,158,.42)', 'rgba(255,255,255,.7)', 1); for (let i = 0; i < need; i++) { q.fillStyle = 'rgba(40,50,80,.34)'; q.beginPath(); q.ellipse(DX(i), 399.5, 18, 5, 0, 0, 7); q.fill(); }
      q.fillStyle = G2(q, 418, 560, DK.fr); q.fillRect(570, 418, 300, 142); q.fillStyle = DK.tr; q.fillRect(570, 418, 300, 7); q.fillStyle = 'rgba(0,0,0,.28)'; q.fillRect(570, 425, 300, 4); q.strokeStyle = INK; q.lineWidth = 2.8; q.strokeRect(570, 418, 300, 150); q.beginPath(); q.moveTo(570, 425.6); q.lineTo(870, 425.6); q.lineWidth = 1.6; q.stroke();
      for (const [x, w] of [[584, 82], [758, 84]]) { RR(q, x, 474, w, 58, 6, 'rgba(0,0,0,.16)', 'rgba(0,0,0,.4)', 2); q.fillStyle = 'rgba(255,255,255,.16)'; q.fillRect(x + 4, 477, w - 8, 2); RR(q, x + w / 2 - 12, 494, 24, 6, 3, '#f0c868', INK, 1.6); }
      RR(q, 676, 474, 72, 58, 6, 'rgba(0,0,0,.16)', 'rgba(0,0,0,.4)', 2); OT(q, 'JR', 712, 503, 24, '#ffd97a', 5);
      RR(q, 634, 438, 156, 27, 5, G2(q, 438, 465, ['#fff0bc', '#dcb45c']), INK, 2.4); RR(q, 637.5, 441.5, 149, 20, 3, null, 'rgba(120,80,20,.55)', 1.2); TX(q, '지부장 지피티', 712, 452, 15, '#3a2608'); return k; };
    const cardOf = (hd, bg) => { const [k, q] = mk(292, 186); q.translate(8, 8); const w = 266, hh = 148, path = () => { q.beginPath(); q.moveTo(13, 0); q.arcTo(w, 0, w, hh, 13); q.arcTo(w, hh, 0, hh, 13); q.lineTo(182, hh); q.lineTo(164, hh + 19); q.lineTo(150, hh); q.arcTo(0, hh, 0, 0, 13); q.arcTo(0, 0, w, 0, 13); q.closePath(); };
      q.save(); q.translate(3, 5); path(); q.fillStyle = 'rgba(8,4,16,.36)'; q.fill(); q.restore(); path(); q.fillStyle = G2(q, 30, hh, bg); q.fill(); q.save(); path(); q.clip(); q.fillStyle = G2(q, 0, 36, hd); q.fillRect(0, 0, w, 36); q.fillStyle = 'rgba(255,255,255,.22)'; q.fillRect(0, 2, w, 8); q.fillStyle = 'rgba(0,0,0,.3)'; q.fillRect(0, 36, w, 2); q.fillStyle = 'rgba(160,140,110,.24)'; for (let y = 66; y < 146; y += 27) q.fillRect(14, y, w - 28, 1.2); q.restore(); path(); q.strokeStyle = INK; q.lineWidth = 3; q.lineJoin = 'round'; q.stroke(); return k; };
    const bakeAll = () => { if (c.over) return; bakeN++;
      for (const v of [100, 500]) { const im = v === 500 ? IM.c500 : IM.c100, [k, q] = mk(30, 30); q.fillStyle = INK; q.beginPath(); q.arc(15, 15, 14.6, 0, 7); q.fill(); if (im) q.drawImage(im, 1.4, 1.4, 27.2, 27.2); q.strokeStyle = 'rgba(255,255,255,.8)'; q.lineWidth = 1.6; q.beginPath(); q.arc(15, 15, 11.6, 3.5, 4.9); q.stroke(); coinK[v] = k; }
      LB = bakeBack(); LF = bakeFront(); DESK = bakeDesk(); { const x0 = 243, y0 = 24, x1 = 563, y1 = 526; FR = [(x0 + PAD) * 2, (y0 + PAD) * 2, (x1 - x0) * 2, (y1 - y0) * 2, x0, y0, x1 - x0, y1 - y0]; }
      SP = SL.map((s, i) => { const [k, q] = mk(66, 92); q.imageSmoothingQuality = 'high'; coilBack(q, 33, 78, 0); q.fillStyle = 'rgba(20,24,50,.45)'; q.beginPath(); q.ellipse(33, 78, 15, 3.4, 0, 0, 7); q.fill(); q.save(); q.shadowColor = 'rgba(16,18,44,.75)'; q.shadowBlur = 7; q.shadowOffsetY = 2; drinkOn(q, shown[i], 33, 78, 1); q.restore(); coilFront(q, 33, 78); return k; });
      TG = SL.map((s, i) => { const b = tagBox(i), [k, q] = mk(b[2] + 20, b[3] + 20); paintTag(q, i, 10, 10, true); return k; }); TL = [0, 3, 6].map(i => { const b = tagBox(i), [k, q] = mk(b[2] + 20, b[3] + 20); paintTag(q, i, 10, 10, false); return [k, b[0] - 10, b[1] - 10, b[2] + 20, b[3] + 20]; }); for (const b of ['500', '100', 'ret']) { const [k, q] = mk(BW + 8, BH + 12); paintBtn(q, b, 4, 4, 'dn'); BT[b] = k; }
      CARD = { n: cardOf(['#4a66b4', '#2c4080'], ['#fffef8', '#f4ead6']), last: cardOf(['#e8a828', '#b0700e'], ['#fffdf0', '#ffeec0']), ok: cardOf(['#3aa864', '#1c7040'], ['#f8fff4', '#dcf4d8']), bad: cardOf(['#d8463c', '#961e20'], ['#fff6f2', '#f8d8d0']) }; };
    const STM = (() => { const [k, q] = mk(26, 26); RR(q, 1.5, 1.5, 23, 23, 6, G2(q, 2, 24, ['#5ed488', '#239150']), INK, 2); q.strokeStyle = '#fff'; q.lineWidth = 3.6; q.lineCap = 'round'; q.lineJoin = 'round'; q.beginPath(); q.moveTo(7, 13.4); q.lineTo(11.4, 18); q.lineTo(19, 8.4); q.stroke(); return k; })();
    const go = () => { if (started || c.over) return; started = true; bakeAll(); if (document.fonts && document.fonts.status !== 'loaded') document.fonts.ready.then(bakeAll); root.classList.add('vd-ready'); c.pause(false); sweepT = .2; c.after(250, order); };
    Promise.all(needs).then(go); const fb = setTimeout(go, 4000); c.cleanup(() => clearTimeout(fb));

    /* ---------- 끝 ---------- */
    const finish = () => { window.__vendLast = { st: done === 'win' ? 'won' : 'fail', map: bgId, vm: vmId, staff: empId, why, relax: !!c.relax, t: +t.toFixed(2), n, need, kind }; };
    const wantNow = () => shown[orders[Math.min(n, need - 1)]];
    const failNow = (code, d) => {
      done = 'fail'; kind = code; endT = t; c.pause(true); lock = true; stopAmb(); const want = d ? shown[cur] : wantNow(), diff = Math.abs(want.price - money);
      SND.alarm(); FX.shake(7); FX.flash2('bad'); root.classList.add(FX.FIN); lastOn = 0; heat('red', 1.4); shownMoney = money; coinsF.length = 0; emp.sayT = 0;
      if (code === 'WRONG_DRINK') { SND.wrong(); bossSet('angry', 9); why = `${vendFailText(code, d, want, money)}\n시킨 ${want.name}의 가격은 ${won(want.price)}, 넣은 돈은 ${won(money)}입니다.`; line = '이게 아니잖나!'; say('앗, 다른 음료…!', 3); }
      else if (code === 'INSUFFICIENT') { SND.short(); bossSet('angry', 9); why = `${vendFailText(code, d, want, money)}\n${won(diff)}을 더 넣어야 했습니다.`; line = '돈이 모자라잖나.'; say('덜 넣었어요…!', 3); }
      else if (code === 'EXCESS') { SND.excess(); bossSet('shock', 9); why = vendFailText(code, d, want, money); line = '내 거스름돈은?!'; say('너무 넣었어요…!', 3); }
      else { SND.short(); bossSet('angry', 9); why = `시간이 다 됐습니다. 음료 ${need}개 중 ${n}개만 배달했습니다.\n못 뽑은 주문은 ${want.name}(${won(want.price)})입니다.`; line = '목말라 쓰러지겠네!'; say('조금만 더 있었으면…', 3); const f = held && held.t < LAND ? held : fall; if (f) { tray.push({ d: f.d, k: n - 1, t: 0, hot: f.hot }); stampT[n - 1] = t; } if (fall) slotGone = -1; fall = null; held = null; }
      lineT = t; bs.talk = 1; FX.markOf(emp, '!', 3); card = failCard(code, d, want, money, diff);
      c.after(300, () => SND.stamp()); c.after(2800, () => { finish(); if (!c.over) c.fail(why); });
    };
    const failCard = (code, d, want, m, diff) => { const w = 336, hh = 214, [k, q] = mk(w + 14, hh + 16); q.imageSmoothingQuality = 'high'; q.translate(5, 5); q.fillStyle = 'rgba(8,2,8,.42)'; q.beginPath(); q.roundRect(4, 7, w, hh, 15); q.fill(); RR(q, 0, 0, w, hh, 15, G2(q, 0, hh, ['#fffaf0', '#f3e4cc']), INK, 3.6);
      const tm = code === 'TIME', ttl = tm ? '시간 끝! 0.0초' : code === 'WRONG_DRINK' ? '다른 음료를 눌렀어요' : code === 'INSUFFICIENT' ? '돈이 모자라요' : '돈을 너무 많이 넣었어요'; q.save(); q.beginPath(); q.roundRect(1.8, 1.8, w - 3.6, hh - 3.6, 13); q.clip(); q.fillStyle = G2(q, 0, 40, tm ? ['#5a6cae', '#36437a'] : ['#ea564c', '#ab2828']); q.fillRect(0, 0, w, 40); q.fillStyle = 'rgba(255,255,255,.2)'; q.fillRect(0, 2, w, 9); q.restore(); TX(q, ttl, w / 2, 22, 19, '#fff');
      const pic = (dr, x, lab, col) => { RR(q, x - 38, 54, 76, 82, 9, G2(q, 54, 136, ['#dfe8fa', '#a9b8da']), INK, 2.2); drinkOn(q, dr, x, 132, 1.18); F(q, 12); const lw = q.measureText(lab).width + 14; RR(q, x - lw / 2, 45, lw, 19, 6, col, INK, 1.8); TX(q, lab, x, 55, 12, '#fff'); let px = 14; F(q, px); while (px > 11 && q.measureText(dr.name).width > 116) F(q, px -= .5); TX(q, dr.name, x, 148, px, '#2a1c18'); TX(q, won(dr.price), x, 165, 14, '#c22a1c'); };
      const row = (a, b, y, col, px) => { TX(q, a, 168, y, 13, '#5a463c', 'left'); TX(q, b, 318, y, px || 16, col || '#2a1c18', 'right'); };
      if (code === 'WRONG_DRINK') { pic(want, 82, '시킨 음료', '#2f8a50'); pic(d, w - 82, '누른 음료', '#c8362c'); OT(q, '≠', w / 2, 92, 30, '#ff7a5e', 5); }
      else if (tm) { pic(want, 82, '못 뽑은 주문', '#36437a'); row('배달한 음료', `${n} / ${need}개`, 72); row('남은 주문', `${need - n}개`, 100, '#c22a1c'); row('넣은 돈', won(m), 128); }
      else { pic(want, 82, '시킨 음료', '#2f8a50'); row('가격', won(want.price), 70); row('넣은 돈', won(m), 97); q.fillStyle = INK; q.fillRect(168, 113, 150, 2); const s = code === 'INSUFFICIENT'; RR(q, 166, 122, 156, 44, 8, s ? '#fde0d8' : '#fff0c4', '#c22a1c', 2.2); TX(q, (s ? '−' : '+') + won(diff), 244, 137, 18, '#c22a1c'); TX(q, s ? '모자람' : '넘침 · 거스름돈 없음', 244, 156, 11.5, '#7a2a1c'); }
      TX(q, tm ? '500원부터 넣으면 더 빨라요' : code === 'WRONG_DRINK' ? `넣은 돈 ${won(m)} · 이름을 한 번 더 보고 눌러요` : '반환을 누르면 다시 넣을 수 있어요', w / 2, 194, 12.5, '#6a5548'); return k; };
    const winNow = () => { done = 'win'; endT = t; root.classList.add(FX.FIN); SND.done(); bossSet('shock', .5); stopAmb(); lock = true; FX.flash2('ok'); FX.shake(4); heat('gold', 1.6); line = '캬, 시원하다! 수고했네.'; lineT = t; bs.talk = 1.2; cardT = 0; emp.sayT = 0;
      c.after(420, () => { bossSet('smug', 9); say('심부름 끝!', 3); }); for (let i = 0; i < need; i++) c.after(260 + i * 90, () => { SND.clink(i); burstStar(LX(i), 372, 7, 170, 7, .7); wave(LX(i), 380, 30, .34, .4, 'gold'); });
      c.after(780, () => FX.party(405, 130, 60)); c.after(1150, () => { SND.stamp(); FX.shake(3); }); c.after(2500, () => { finish(); if (!c.over) c.win(); }); };
    const LX = k => 405 + (k - (need - 1) / 2) * 62;

    /* ---------- 부분 그리기 ---------- */
    const drawFall = () => { const Q = fall, tt = Q.t, d = Q.d, s = SL[Q.i];
      if (tt < FT[0]) { const k = tt / FT[0], ph = k * 2; g.save(); gl(GL.gold, s.foot[0], s.foot[1] - 24, 46, .95 * (1 - k * .5)); coilBack(g, s.foot[0], s.foot[1], ph % 1); if (k < .75) { drink(d, Q.x0 + Math.sin(tt * 70) * .9, Q.y0 + k * 4, 1 + k * .26); coilFront(g, s.foot[0], s.foot[1], ph * 6.28); } else { coilFront(g, s.foot[0], s.foot[1], ph * 6.28); drink(d, Q.x0, Q.y0 + k * 4, 1 + k * .26, 1, (k - .75) * Q.w); } g.restore(); return; }
      coilBack(g, s.foot[0], s.foot[1], 0); coilFront(g, s.foot[0], s.foot[1]);
      const im = IM.drink[d.id], hh = im ? im.height / 2 : 50, wd = im ? im.width / 2 : 24, lie = Q.y1 - wd / 2 + hh / 2;
      if (tt < FT[1]) { const k = (tt - FT[0]) / (FT[1] - FT[0]), y = lerp(Q.y0 + 4, Q.anim === 'roll' || Q.anim === 'bounce' ? lie : Q.y1, k * k), x = lerp(Q.x0, Q.x1, k); if (Q.anim === 'gentle') gl(GL.w, x, y - hh / 2, 34, .5); g.globalAlpha = .35 * k; g.fillStyle = '#fff'; for (const o of [-9, 0, 9]) g.fillRect(x + o - .8, y - hh - 34 * k, 1.6, 30 * k); g.globalAlpha = 1; drink(d, x, y, 1.2, 1, Q.anim === 'roll' ? k * 4.71 : Q.anim === 'bounce' ? k * 1.57 : Q.w * .3 * k); return; }
      const k = cl((tt - FT[1]) / (DISP - FT[1])); restDrink(Q, d, k, lie); };
    const restDrink = (Q, d, k, lie) => { const x = Q.x1; if (Q.anim === 'roll') { const r = 1 - Math.pow(1 - k, 2); drink(d, x + r * 20, lie - Math.abs(Math.sin(k * 6)) * 5 * (1 - k), 1.1, 1, 4.71 + r * 3.14); } else if (Q.anim === 'bounce') drink(d, x + k * 8, lie - Math.abs(Math.sin(k * 7)) * 13 * (1 - k), 1.1, 1, 1.57 + Math.sin(k * 7) * .3 * (1 - k)); else if (Q.anim === 'soft') drink(d, x, Q.y1, 1.06, 1, 0, .16 * Math.cos(k * 9) * (1 - k)); else if (Q.anim === 'cup') { drink(d, x, Q.y1, 1.06, 1, 0, .06 * Math.sin(k * 14) * (1 - k)); } else drink(d, x, Q.y1, 1.06, 1, Math.sin(k * 9) * .05 * (1 - k)); };
    const heldPos = () => { const q = cl(held.t / LAND), e = q < .5 ? 2 * q * q : 1 - Math.pow(-2 * q + 2, 2) / 2, x2 = DX(held.k), y2 = DY, cx = (held.x0 + x2) / 2 + 20, cy = 250; return [(1 - e) * (1 - e) * held.x0 + 2 * (1 - e) * e * cx + e * e * x2, (1 - e) * (1 - e) * held.y0 + 2 * (1 - e) * e * cy + e * e * y2, e, q]; };
    const drawLED = () => { const l = LY0.led, x0 = l[0][0] + 1.5, y0 = l[0][1] + 1, ww = l[1][0] - l[0][0] - 3, hh = l[2][1] - l[1][1] - 2, cy = y0 + hh / 2, k = cl(ledT / .28), bad = done === 'fail', s = won(shownMoney), blink = bad && Math.sin((t - endT) * 14) < -.2;
      g.save(); g.beginPath(); g.rect(x0, y0, ww, hh); g.clip(); g.fillStyle = bad ? '#2c0a0a' : '#07160c'; g.fillRect(x0, y0, ww, hh); g.fillStyle = bad ? 'rgba(255,90,70,.07)' : 'rgba(110,255,150,.07)'; for (let y = y0 + 2; y < y0 + hh; y += 4) g.fillRect(x0, y, ww, 1.4);
      if (k < 1) { g.globalAlpha = 1 - k; g.drawImage(SHOCK.ok, x0 + ww / 2 - 60 * k - 8, cy - 26 * k - 6, 120 * k + 16, 52 * k + 12); g.globalAlpha = 1; gl(GL.ok, x0 + ww * 1.3 * k - 8, cy, 22, .8 * (1 - k), 30); }
      { const z = ledT < .22 ? 1 + .3 * Math.sin(cl(ledT / .22) * Math.PI) : 1; F(g, 17); const w0 = g.measureText(s).width, fit = Math.min(1, (ww - 5) / w0), px = 17 * fit; g.save(); g.translate(x0 + ww / 2, cy + .8); g.scale(Math.min(z, (ww - 1) / (w0 * fit)), z); TX(g, s, 0, 0, px, bad ? (blink ? '#d9503c' : '#ff9a84') : ledT < .2 ? '#eaffee' : '#7dffa0'); g.restore(); }
      g.restore();
      if (ledT < .75 && ledV > 0) { g.fillStyle = '#2c313c'; g.fillRect(480, 84, 58, 13); TX(g, '+' + won(ledV), 509, 90.5 - Math.max(0, .12 - ledT) * 30, 12, '#8dffab'); } };
    const drawBoss = () => { const nd = done, face = bs.until > t ? bs.face : lock && !nd ? 'idle' : idleT > 7 ? 'angry' : idleT > 4 ? 'sus' : 'idle', tk = bs.talk > 0 ? Math.abs(Math.sin(t * 16)) * 2.4 : 0, j = bs.jolt > 0 ? Math.abs(Math.sin(bs.jolt * 11)) * 9 * Math.min(1, bs.jolt * 1.6) : 0;
      gl(GL.w, 742, 300, 130, .22 + .12 * lastOn); if (nd === 'win') gl(GL.gold, 742, 290, 150, .6);
      g.save(); g.beginPath(); g.rect(600, 160, 264, 218); g.clip(); FX.boss(face, 742, 204 + Math.sin(t * 1.5) * 1.6 - tk - j); g.restore();
      if (DESK) g.drawImage(DESK, 556, 362, 310, 200); if (deskFl > 0) { gl(GL.gold, DX(Math.max(0, n - 1)), 400, 74, .7 * deskFl, 24); }
      for (const p of tray) { const q = p.t < .3 ? Math.sin(p.t / .3 * Math.PI) : 0; if (nd === 'win' && t - endT > .12 + p.k * .09) continue; drink(p.d, DX(p.k), DY, 1, 1, 0, .16 * q * (1 - p.t / .3)); if (p.hot && Math.random() < .05) puff('hot', DX(p.k), DY - 48, 1, 5, 24, 8, .9, .35); }
      if (nd !== 'win' && nd !== 'fail') for (const p of tray) if (Math.sin(t * 1.7 + p.k * 2.1) > .985) gl(GL.w, DX(p.k) + 7, DY - 40, 9, .9); };
    const ROWS = new Map(), rowsOf = (s, px, w) => { let r = ROWS.get(s); if (r) return r; F(g, px); r = []; let a = ''; for (const wd of s.split(' ')) { const tt = a ? a + ' ' + wd : wd; if (g.measureText(tt).width > w && a) { r.push(a); a = wd; } else a = tt; } if (a) r.push(a); ROWS.set(s, r); return r; };
    const drawCard = () => { const X = 578, Y = 9, lastO = !done && lastOn > 0, K = done === 'win' ? CARD.ok : done === 'fail' ? CARD.bad : lastO ? CARD.last : CARD.n, z = cardT < .3 ? .9 + .1 * back(cardT / .3) : 1; if (!K) return;
      g.save(); if (z !== 1) { g.translate(X + 160, Y + 160); g.scale(z, z); g.translate(-X - 160, -Y - 160); } g.drawImage(K, X - 8, Y - 8, 292, 186);
      TX(g, done === 'win' ? '배달 끝' : done === 'fail' ? '심부름 실패' : lastO ? '마지막 주문' : `주문 ${ordN + 1} / ${need}`, X + 14, Y + 19, 16, '#fff', 'left');
      for (let k = 0; k < need; k++) { const x = X + 249 - (need - k) * 25 + 4, y = Y + 7, a = stampT[k] == null ? -1 : t - stampT[k]; RR(g, x, y, 22, 22, 6, 'rgba(8,12,34,.42)', 'rgba(255,255,255,.4)', 1.3); if (k === ordN && a < 0 && !done) TX(g, String(k + 1), x + 11, y + 11.6, 13, '#fff'); if (a >= 0) { const s = a < .18 ? 2.2 - 1.2 * ease(a / .18) : 1; g.globalAlpha = cl(a / .1); g.drawImage(STM, x + 11 - 13 * s, y + 11 - 13 * s, 26 * s, 26 * s); g.globalAlpha = 1; } }
      let px = ROWS.get('px' + line); if (!px) { px = 21; F(g, 21); const w = g.measureText(line).width; if (w > 240 && w <= 265) px = Math.floor(21 * 241 / w * 2) / 2; ROWS.set('px' + line, px); } const rows = rowsOf(line, px, 242); let left = done ? 99 : Math.floor((t - lineT) * 40); const y0 = Y + 90 - (Math.min(3, rows.length) - 1) * 14; for (let j = 0; j < rows.length && j < 3 && left > 0; j++) { TX(g, rows[j].slice(0, left), X + 15, y0 + j * 28, px, done === 'fail' ? '#a02018' : '#221816', 'left'); left -= rows[j].length + 1; }
      g.restore(); };
    const drawStaff = dt => { FX.actorStep(emp, dt); FX.shadow(emp); if (done === 'win') gl(GL.gold, emp.x, 430, 110, .4); FX.person(empId, emp.x, emp.foot, Math.round(emp.j)); if (emp.markT > 0) OT(g, emp.mark, emp.x + 52, 344 - emp.j, 28, emp.mark === '!' ? '#ff8a78' : '#ffd86a', 5); if (emp.sayT > 0) FX.bubble(emp.say, emp.x, 294 - emp.j * .5, 14, '#fffdf6', 8, 212); };
    const winRect = [WIN[0][0], WIN[1][1], WIN[1][0] - WIN[0][0], WIN[2][1] - WIN[1][1]];

    /* ---------- 한 프레임 ---------- */
    const draw = dt => {
      g.globalAlpha = 1; g.imageSmoothingEnabled = true; if (LB) g.drawImage(LB, -PAD, -PAD, W + PAD * 2, H + PAD * 2);
      /* 방: 눈 · 별 · 먼지 */
      if (bgId === 'winter' || bgId === 'pantry') { g.fillStyle = '#fff'; for (let i = 0; i < 12; i++) { const a = i * 2.4; if (bgId === 'winter') g.fillRect(14 + (i * 37 + Math.sin(t + a) * 6 + t * 4) % 108, 44 + (i * 23 + t * 20) % 44, 2.2, 2.2); else { g.globalAlpha = Math.max(0, .5 + .5 * Math.sin(t * 2 + a)); g.fillRect(22 + (i * 41) % 100, 44 + (i * 17) % 34, 1.8, 1.8); } } g.globalAlpha = 1; } else FX.dustFx('rgba(255,250,226,.5)', 60, W - 60, 500);
      if (lastOn > 0) { g.globalAlpha = .8 * lastOn; g.drawImage(DIMK, -PAD, -PAD, W + PAD * 2, H + PAD * 2); g.globalAlpha = 1; }
      /* 진열창 속: 조명 숨쉬기(배출 중 깜빡) · 음료 · 나선 */
      const fli = fall ? (Math.sin(t * 62) > -.2 ? .75 : .2) : done === 'fail' ? 0 : .34 + .12 * Math.sin(t * 1.7) + (lastOn > 0 ? .1 : 0); for (const y of [87, 178, 268]) gl(lastOn > .5 ? GL.gold : GL.w, 360, y, 100, fli, 26);
      for (let i = 0; i < SL.length; i++) { const s = SL[i]; let al = 1, dy = 0; if (i === slotGone) { if (fall) continue; al = cl(slotBack / .3); dy = (1 - back(al)) * -10; } if (press.k === i && t - press.t < .16) dy += 2; if (!SP[i]) continue; if (al < 1) { coilBack(g, s.foot[0], s.foot[1], 0); g.globalAlpha = al; } g.drawImage(SP[i], s.foot[0] - 33, s.foot[1] - 78 + dy, 66, 92); g.globalAlpha = 1; }
      if (fall) { g.save(); g.beginPath(); g.rect(262, 78, 196, 428); g.clip(); drawFall(); g.restore(); }
      if (held && held.t < .05) restDrink(held, held.d, 1, held.lie);
      if (C.ENABLE_REFLECTIONS) { g.save(); g.beginPath(); g.rect(...winRect); g.clip(); g.globalAlpha = .15; g.drawImage(bandK, 290 + (mx - .5) * -70 + Math.sin(t * .4) * 10, 78, 150, 280); if (sweepT < .9) { g.globalAlpha = .5; g.drawImage(bandK, lerp(120, 470, sweepT / .9), 78, 150, 280); } g.globalAlpha = 1; g.restore(); }
      for (const r of retCoins) if (r.t >= 0 && !r.out) { coin(r.v, r.x, r.y, 9, Math.cos(r.t * 18 * (r.vy ? 1 : 0) + r.ph * (r.vy ? 1 : 0))); }
      if (LF) g.drawImage(LF, FR[0], FR[1], FR[2], FR[3], FR[4], FR[5], FR[6], FR[7]);
      /* 배출구 덮개: 떨어질 때 출렁, 꺼낼 때 들림 */
      { const dp = LY0.disp, x0 = dp[0][0] + 2, x1 = dp[1][0] - 2, y0 = dp[0][1] + 1, hh = (dp[2][1] - dp[0][1]) * cl(.5 - flap * .4); g.fillStyle = 'rgba(150,176,220,.22)'; g.fillRect(x0, y0, x1 - x0, hh); g.fillStyle = 'rgba(255,255,255,.5)'; g.fillRect(x0, y0 + hh - 2, x1 - x0, 1.6); if (cupFl > 0) gl(GL.gold, 509, 324, 46, .7 * cupFl); }
      /* 간판: 네온 테두리 + 달리는 전구 + 훑는 빛 */
      { const fast = lastOn > 0 || done === 'win', bad = done === 'fail', st = Math.floor(t * (bad ? 7 : fast ? 9 : 4.5)), nk = bad ? 'red' : fast ? 'gold' : 'ac', fk = Math.sin(t * 1.9) > .985 && !fast ? .25 : 1; frame4(NS[nk], SG[0], SG[1], SG[2], SG[3], (bad ? .5 + .5 * Math.sin(t * 22) : .5 + .16 * Math.sin(t * 2.6)) * fk);
        for (let p = 0; p < 3; p++) if (bad ? st % 2 : p === st % 3 || (fast && p === (st + 1) % 3)) g.drawImage(bulbK[p], SG[0] - 12, SG[1] - 12, SG[2] + 24, SG[3] + 24);
        if (sweepT > .5 && sweepT < 1.5) { g.save(); g.beginPath(); g.rect(SG[0] + 3, SG[1] + 3, SG[2] - 6, SG[3] - 6); g.clip(); g.globalAlpha = .75; g.drawImage(bandK, lerp(150, 560, sweepT - .5), 34, 110, 44); g.restore(); g.globalAlpha = 1; } }
      frame4(NW[neonC], WR[0], WR[1], WR[2], WR[3], neonA * (done === 'fail' ? .6 + .4 * Math.sin(t * 22) : 1) + (lastOn > 0 && !done ? .34 + .14 * Math.sin(t * 4) : .1), 1);
      for (const a of TL) g.drawImage(...a);   // 왼쪽 줄 번호 · 가격표는 네온 테두리 위에
      /* 경고등 */
      { const bad = done === 'fail', on = bad ? 1 : lastOn > 0 || done === 'win' ? .8 : .24; if (bad) { g.save(); g.translate(405, 12); g.rotate(t * 7); g.drawImage(beamK, -75, -75, 150, 150); g.restore(); } gl(bad ? GL.red : GL.gold, 405, 12, bad ? 60 : 30, on * (.8 + .2 * Math.sin(t * 5))); g.fillStyle = bad ? '#ff4a3a' : on > .5 ? '#ffce4a' : '#c98a34'; g.strokeStyle = INK; g.lineWidth = 2; g.beginPath(); g.moveTo(394, 17); g.arcTo(394, 3, 405, 3, 9); g.arcTo(416, 3, 416, 17, 9); g.lineTo(416, 17); g.closePath(); g.fill(); g.stroke(); g.fillStyle = 'rgba(255,255,255,.75)'; g.fillRect(397.5, 6.5, 3, 6.5); }
      /* 진열 칸 위에 올린 표시(모든 음료 같은 효과 — 정답 강조 없음) */
      if (typeof hover === 'number' && hover >= 0 && !lock && !done) { const r = slotRect(hover); g.globalAlpha = .7 + .3 * Math.sin(t * 8); RR(g, r[0], r[1], r[2], r[3], 7, null, '#ffe27a', 2.6); g.globalAlpha = 1; }
      if (typeof press.k === 'number' && (t - press.t < .22 || (done === 'fail' && kind !== 'TIME')) && TG[press.k]) { const b = tagBox(press.k); g.drawImage(TG[press.k], b[0] - 10, b[1] - 10, b[2] + 20, b[3] + 20); }
      for (const k of ['500', '100', 'ret']) { const b = BTN[k]; if (press.k === k && t - press.t < .13) { g.drawImage(BT[k], b[0] - BW / 2 - 4, b[1] - BH / 2 - 4, BW + 8, BH + 12); RR(g, b[0] - BW / 2 - 2, b[1] - BH / 2, BW + 4, BH + 4, 9, null, k === 'ret' ? '#ffb040' : '#9fe0ff', 2.6); } else if (hover === k && !lock && !done) RR(g, b[0] - BW / 2 - 2, b[1] - BH / 2 - 2, BW + 4, BH + 5, 9, null, '#ffe27a', 2.4); }
      if (slotFl > 0) gl(GL.gold, SLOT[0], SLOT[1], 30, slotFl); else if (!lock && !done) { const a = .5 + .5 * Math.sin(t * 5); g.fillStyle = `rgba(120,255,160,${a})`; g.beginPath(); g.moveTo(487, 154); g.lineTo(492, 158.6); g.lineTo(487, 163); g.fill(); g.beginPath(); g.moveTo(531, 154); g.lineTo(526, 158.6); g.lineTo(531, 163); g.fill(); }
      drawLED(); if (done === 'fail') { g.fillStyle = `rgba(255,24,16,${(.1 + .1 * Math.sin(t * 22)).toFixed(3)})`; g.fillRect(250, 30, 307, 491); }
      /* 넣는 동전(포물선) · 넘쳐 떨어지는 동전 */
      for (const f of coinsF) { const q = cl(f.t / f.dur), cx = f.x0 + 40, cy = 112 + (f.y0 - 195) * .3, x = (1 - q) * (1 - q) * f.x0 + 2 * (1 - q) * q * cx + q * q * SLOT[0], y = (1 - q) * (1 - q) * f.y0 + 2 * (1 - q) * q * cy + q * q * SLOT[1]; gl(GL.gold, x, y, 18, .6); coin(f.v, x, y, 14 - 7 * q, Math.cos(q * f.sp)); }
      for (const r of retCoins) if (r.t >= 0 && r.out) { g.globalAlpha = cl((r.life - r.t) / .3); coin(r.v, r.x, r.y, 10, Math.cos(r.t * 14 + r.ph)); } g.globalAlpha = 1;
      if (done === 'win') drawWinBack();
      drawStaff(dt); drawBoss(); drawCard();
      if (held && held.t >= .05 && held.t < LAND) { const [x, y, e, q] = heldPos(), sc = 1 + Math.sin(q * Math.PI) * .8, im = IM.drink[held.d.id], hh = im ? im.height / 2 * sc : 50; gl(held.hot ? GL.gold : GL.cold, x, y - hh / 2, 52 * sc * .7, .75); drink(held.d, x, y, sc, 1, held.rot * (1 - ease(e * 1.5)) + Math.sin(q * Math.PI) * .25); if (Math.random() < .7) ps.push({ k: held.hot ? STARS[1] : STARC, x: x + rand(-12, 12), y: y - hh / 2 + rand(-12, 12), vx: rand(-20, 20), vy: 20, gy: 60, s: rand(3, 7), gr: -.7, life: .5, t: 0, a: 1, r: 0 }); }
      /* 입자 · 물결 */
      for (let i = waves.length - 1; i >= 0; i--) { const w = waves[i]; w.t += dt; if (w.t > w.dur) { waves.splice(i, 1); continue; } const k = ease(w.t / w.dur), r = w.r * (.3 + .7 * k); g.globalAlpha = 1 - w.t / w.dur; g.drawImage(SHOCK[w.col], w.x - r, w.y - r * w.flat, r * 2, r * 2 * w.flat); } g.globalAlpha = 1;
      for (let i = ps.length - 1; i >= 0; i--) { const p = ps[i]; p.t += dt; if (p.t > p.life) { ps.splice(i, 1); continue; } p.x += p.vx * dt; p.y += p.vy * dt; p.vy += p.gy * dt; const k = p.t / p.life, s = p.s * (1 + p.gr * k); g.globalAlpha = p.a * (1 - k); if (p.k) g.drawImage(p.k, p.x - s, p.y - s, s * 2, s * 2); else { g.fillStyle = p.c; g.fillRect(p.x - s, p.y - s, s * 2, s * 2); } } g.globalAlpha = 1;
      FX.drawFx(dt); if (done === 'win') drawWinTop(); if (done === 'fail') drawFail();
    };
    const drawWinBack = () => { const q = cl((t - endT) / .35); g.fillStyle = `rgba(16,8,34,${(.76 * q).toFixed(3)})`; g.fillRect(-PAD, -PAD, W + PAD * 2, H + PAD * 2); g.globalAlpha = q * .95; g.save(); g.translate(405, 300); g.rotate(t * .22); g.drawImage(rayK, -330, -330, 660, 660); g.restore(); g.globalAlpha = 1; gl(GL.gold, 405, 350, 200, .5 * q, 90); };
    const drawWinTop = () => { const e = t - endT, tw = (need - 1) * 62 + 84;   // 음료가 줄지어 선 쟁반 · 제목 · 도장
      { const a = cl(e / .25), y = 392; g.globalAlpha = a; RR(g, 405 - tw / 2 + 2, y - 5, tw, 24, 12, 'rgba(8,4,18,.5)'); RR(g, 405 - tw / 2, y - 10, tw, 24, 12, '#c4cfe2', INK, 2.8); RR(g, 405 - tw / 2 + 5, y - 6, tw - 10, 13, 6.5, '#eef4fc'); g.globalAlpha = 1; }
      for (const p of tray) { const q = cl((e - .12 - p.k * .09) / .26); if (q <= 0) continue; const k = ease(q), x = lerp(DX(p.k), LX(p.k), k), y = lerp(DY, 392, k) - Math.sin(q * Math.PI) * 90, b = q >= 1 ? Math.abs(Math.sin((e - p.k * .13) * 5)) * 5 * Math.max(0, 1 - (e - .5) / 2) : 0; drink(p.d, x, y - b, lerp(1, 1.62, k)); }
      const a = cl((e - .5) / .3); if (a > 0) { const z = 1.7 - .7 * back(a); g.save(); g.translate(405, 152); g.scale(z, z); g.globalAlpha = cl(a * 2); OT(g, '심부름 완료!', 0, 0, 44, '#ffe27a', 11); g.restore(); g.globalAlpha = 1; const b = cl((e - .75) / .25); if (b > 0) { g.globalAlpha = b; RR(g, 405 - 116, 188, 232, 30, 15, 'rgba(24,14,44,.92)', '#ffd36b', 2.4); TX(g, `음료 ${need}개 · 모두 ${won(spent)}`, 405, 204, 15, '#fff6d8'); g.globalAlpha = 1; } }
      FX.stamp('잔돈 0원', true, 405, 462, e - 1.15); };
    const drawFail = () => { const e = t - endT - .28; if (!card || e < 0) return; const z = 1.35 - .35 * back(cl(e / .22)), w = 350, hh = 230; g.save(); g.translate(405, 262); g.scale(z, z); g.globalAlpha = cl(e / .1); g.drawImage(card, -w / 2, -hh / 2, w, hh); g.restore(); g.globalAlpha = 1; };

    c.frame(dt0 => {
      if (!started) return;
      const dt = Math.min(.1, dt0 / (c.speed || 1)) * AS; t += dt; if (!lock && !done) idleT += dt; FX.beginFrame(dt, !!done, -1);
      const left = (c.limit - c.elapsed()) / 1000, hu = !done && left < 10; if (hu !== hurOn) { hurOn = hu; hurEl.style.display = hu ? 'block' : 'none'; if (hu) say('서둘러야 해요!', 1.5); } if (hu) hurEl.style.opacity = (.45 + .4 * Math.sin(t * 7)).toFixed(2);
      if (!done && n < need && c.limit - c.elapsed() <= 60) failNow('TIME', null);   // 시간 초과: 이유를 보여 준 뒤 끝냄
      ledT += dt; cardT += dt; sweepT += dt; if (sweepT > 5.4) sweepT = 0; neonA = Math.max(0, neonA - dt * 1.7); slotFl = Math.max(0, slotFl - dt * 4); cupFl = Math.max(0, cupFl - dt * 1.4); deskFl = Math.max(0, deskFl - dt * 2); if (bs.talk > 0) bs.talk -= dt; if (bs.jolt > 0) bs.jolt -= dt;
      if (lastOn > 0) lastOn = Math.min(1, lastOn + dt * 2);
      flapV += (-flap * 190 - flapV * 9) * dt; flap += flapV * dt; if (held && held.t < .2) { flap = Math.max(flap, .9); flapV = 0; }
      for (let i = coinsF.length - 1; i >= 0; i--) { const f = coinsF[i]; if ((f.t += dt) >= f.dur) { coinsF.splice(i, 1); coinIn(f); } }
      if (shownMoney !== money && !coinsF.length && !done) shownMoney = money;
      const cr = LY0.cret;
      for (let i = retCoins.length - 1; i >= 0; i--) { const r = retCoins[i], was = r.t; r.t += dt; if (r.t < 0) continue; if (was < 0) chips(r.x, r.y + 12, ['#fff2c0', '#ffd45a'], 1, 80); if (r.t > r.life) { retCoins.splice(i, 1); continue; }
        r.vy += 900 * dt; r.y += r.vy * dt; r.x += r.vx * dt; if (!r.out) r.x = clamp(r.x, cr[0][0] + 8, cr[1][0] - 8); if (r.y > r.floor && r.vy > 0) { r.y = r.floor; if (!r.bn++) { if (r.over) { r.out = 1; r.vy = -rand(150, 240); r.vx = rand(-60, 90); r.floor = 531 + rand(-4, 4); r.life += .5; continue; } } if (r.vy > 60) { r.vy *= -.36; if (r.out && r.bn < 4) tone(2800 + Math.random() * 900, .03, 'triangle', .02); } else { r.vy = 0; r.vx *= .9; } } }
      /* 꺼짐 없이 늘 살아 있는 것: 찬 김 · 커피 그림 김 · 반짝 */
      if ((twT -= dt) <= 0 && !done) { twT = .34; const i = Math.floor(Math.random() * 9), s = SL[i]; if (i !== slotGone) ps.push({ k: STARC, x: s.foot[0] + rand(-9, 9), y: s.foot[1] - rand(14, 44), vx: 0, vy: 0, gy: 0, s: rand(4, 7), gr: -.6, life: .5, t: 0, a: .9, r: 0 }); puff('cold', rand(286, 428), 500, 1, 12, 7, 15, 1.5, .26); if (Math.random() < .5) puff('hot', 507, 388, 1, 3, 20, 7, 1, .5); }
      if (slotGone >= 0 && !fall) { slotBack += dt; if (slotBack > .5) slotGone = -1; }
      if (fall) { const was = fall.t, Q = fall; Q.t += dt; if (was < FT[0] && Q.t >= FT[0]) { burstStar(Q.x0, Q.y0 - 10, 6, 110, 5, .45); }
        if (was < FT[1] && Q.t >= FT[1]) { flapV = 9; FX.shake(Q.anim === 'gentle' || Q.anim === 'cup' ? 1.6 : 4); wave(clamp(Q.x1, 330, 384), 494, 54, .4, .26, Q.hot ? 'gold' : 'cold'); puff('dust', Q.x1, 499, 7, 90, 16, 11, .5, .6); puff(Q.hot ? 'hot' : 'cold', Q.x1, 488, 9, 70, 44, 16, 1, .75); burstStar(Q.x1, 490, 8, 150, 5.5, .5); if (Q.anim === 'gentle') burstStar(Q.x1, 470, 6, 90, 6, .6); }
        if (Q.anim === 'roll' && Q.t > FT[1] && Math.random() < .5) chips(Q.x1 + 10, 499, ['#fff6c8'], 1, 90);
        if (Q.t >= DISP) { fall = null; const im = IM.drink[Q.d.id], hh = im ? im.height / 2 : 50, wd = im ? im.width / 2 : 24, lie = Q.y1 - wd / 2 + hh / 2, down = Q.anim === 'roll' || Q.anim === 'bounce'; held = { d: Q.d, k: n - 1, anim: Q.anim, hot: Q.hot, x1: Q.x1, y1: Q.y1, lie, x0: Q.x1 + (Q.anim === 'roll' ? 20 : Q.anim === 'bounce' ? 8 : 0), y0: down ? lie : Q.y1, rot: down ? 1.57 : 0, t: 0 }; SND.flap(); FX.hop(emp, 130); puff(Q.hot ? 'hot' : 'cold', held.x0, 480, 6, 60, 50, 18, .9, .7); } }
      if (held) { const was = held.t; held.t += dt;
        if (was < LAND && held.t >= LAND) { const k = held.k; tray.push({ d: held.d, k, t: 0, hot: held.hot }); stampT[k] = t; SND.give(k); deskFl = 1; bs.jolt = .8; bossSet('smug', .7); burstStar(DX(k), DY - 26, 14, 190, 8, .7); wave(DX(k), DY, 48, .42, .34, 'gold'); if (n >= need && !done) winNow(); else if (!done) { const fast = t - orderT < 7.2; FX.pop(k ? `${k + 1}연속!` : '나이스!', 617, 232, k > 1 ? '#ffd24a' : '#b4ffcc', 24 + k * 3); if (fast && k) say(['번개 배달!', '척척이다!', '딱 맞췄다!'][k % 3], 1.2); else if (!k) say('딱 맞췄다!', 1.2); } }
        if (held.t > GIVE) { held = null; if (!done && n < need) order(); } }
      for (const p of tray) p.t += dt;
      draw(dt);
    });

    c.cleanup(() => { if (window.__toegun && window.__toegun.vend === API) delete window.__toegun.vend; root.classList.remove(FX.FIN); });
    const API = {
      st: () => ({ st: !done ? 'play' : done === 'win' ? 'won' : 'fail', t: +t.toFixed(2), endT: done ? +(t - endT).toFixed(2) : 0, ready: started && !!LB, map: bgId, vm: vmId, staff: empId, n, need, money, lock, kind }),
      info: () => ({ started, done, n, need, money, shownMoney, lock, cur, want: shown[cur] && { id: shown[cur].id, name: shown[cur].name, price: shown[cur].price }, line,
        shown: shown.map(d => ({ id: d.id, name: d.name, price: d.price, ct: d.ct })), orders, bg: bgId, vm: vmId, emp: empId, t: +t.toFixed(2), limit: c.limit, elapsed: c.elapsed(), relax: c.relax, cover: c.over,
        loops: loops.size, coinsF: coinsF.length, retCoins: retCoins.length, falling: !!fall, held: !!held, delivered: tray.length, bossFace: bs.face, parts: ps.length }),
      xy: (x, y) => { const r = cv.getBoundingClientRect(); return [r.left + x / W * r.width, r.top + y / H * r.height]; },
      pos: k => { if (typeof k === 'number') { const r = slotRect(k); return [r[0] + r[2] / 2, r[1] + r[3] / 2]; } return BTN[k].slice(); },
      insert, giveBack, buy
    };
    window.__toegun = window.__toegun || {}; window.__toegun.vend = API;
  } });
