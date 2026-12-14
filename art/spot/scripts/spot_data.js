/* ===== 지력상사 인물 찾기(spot) v5.6 — 설정 · 공식 캐릭터 10명 × 분장 10종 · 일반 NPC 50종 · 인상착의 단서 · 라운드 생성 ===== */
const SPOT_CONFIG = {
  TIME_LIMIT: 60,
  GAME_SPEED: 1.0,
  ANIMATION_SPEED: 1.0,
  DEFAULT_MODE: 'mixed',
  MODE_WEIGHTS: { boss: 0.5, employee: 0.5 },
  NORMAL_ROUNDS: 5,
  RELAXED_ROUNDS: 3,
  NORMAL_CROWD_COUNTS: [22, 28, 34, 40, 46],
  RELAXED_CROWD_COUNTS: [16, 20, 24],
  NORMAL_ALLOWED_MISTAKES: 1,
  RELAXED_ALLOWED_MISTAKES: 2,
  OFFICIAL_CHARACTER_COUNT: 10,
  COSTUMES_PER_CHARACTER: 10,
  BOSS_COSTUME_COUNT: 10,
  GENERIC_NPC_COUNT: 50,
  BACKGROUND_VARIANTS: 8,
  NORMAL_MOVE_SPEED: 12,
  RELAXED_MOVE_SPEED: 7,
  MOVE_INTERVAL_MIN: 1.5,
  MOVE_INTERVAL_MAX: 2.8,
  ROUND_START_STILL_TIME: 1.5,
  FIRST_HINT_TIME: 8,
  SECOND_HINT_TIME: 14,
  FINAL_HINT_TIME: 20,
  ROUND_TRANSITION_MS: 450,
  CHARACTER_BASE_WIDTH: 48,
  CHARACTER_BASE_HEIGHT: 72,
  WALK_FRAMES: 8,
  IDLE_FRAMES: 4,
  UNIQUE_TARGET: true,
  RANDOM_TARGET: true,
  RANDOM_COSTUME: true,
  RANDOM_CROWD: true,
  RANDOM_POSITION: true,
  RANDOM_BACKGROUND: true,
  PREVENT_CONSECUTIVE_TARGET_REPEAT: true,
  ENABLE_CHARACTER_PREVIEW: true,
  ENABLE_APPEARANCE_CLUES: true,
  ENABLE_CROWD_MOVEMENT: true,
  ENABLE_CHARACTER_ANIMATION: true,
  ENABLE_TARGET_REACTION: true,
  ENABLE_HINTS: true,
  ENABLE_MISTAKE_RECOVERY: true,
  ENABLE_MOUSE: true,
  ENABLE_TOUCH: true,
  SHOW_TARGET_NAME_TAG_IN_CROWD: false,
  HIGHLIGHT_TARGET_BEFORE_FOUND: false
};
/* 논리 좌표(옛 KD 213칸) → 이 게임 캔버스(852칸) 배율. 이동 속도 12 = 초당 48칸 */
const SPOT_LOGIC = 852 / 213;

/* 이름 있는 색 — 단서 비교는 이 이름으로 한다(실제 화면에서 구분되는 색만) */
const SPOT_COLORS = {
  black: ['검은색', '#2e2e36'], white: ['흰색', '#f4f2ec'], gray: ['회색', '#8d939c'], navy: ['남색', '#26365e'], blue: ['파란색', '#2f6fd0'], sky: ['하늘색', '#7cc4f0'],
  red: ['빨간색', '#d0342c'], pink: ['분홍색', '#f08cb4'], orange: ['주황색', '#f08a24'], yellow: ['노란색', '#f2c230'], lime: ['연두색', '#9ad04a'], green: ['초록색', '#2f8a4a'],
  purple: ['보라색', '#8a4fc4'], brown: ['갈색', '#8a5634'], beige: ['베이지색', '#d8c09a'], gold: ['금색', '#d8a830'], wine: ['와인색', '#8a1f3a'], mint: ['민트색', '#5ad0b4'], khaki: ['카키색', '#6f7444'], silver: ['은색', '#c3c8cf']
};
/* 서로 헷갈릴 수 있는 색 묶음 — 유사 인물을 만들 때 같은 묶음 색으로는 바꾸지 않는다 */
const SPOT_COLOR_GROUP = { black: 'dark', navy: 'dark', gray: 'grey', silver: 'grey', white: 'light', beige: 'light', red: 'red', wine: 'red', pink: 'pink', orange: 'warm', gold: 'warm', yellow: 'yel', blue: 'blue', sky: 'sky', lime: 'grn', green: 'grn', mint: 'mint', khaki: 'grn', purple: 'pur', brown: 'brn' };
const CX = n => SPOT_COLORS[n][1], CW = n => SPOT_COLORS[n][0];
const dark = (h, k = .7) => '#' + [1, 3, 5].map(i => Math.round(parseInt(h.slice(i, i + 2), 16) * k).toString(16).padStart(2, '0')).join('');
const josa = (w, a, b) => { const ch = w.charCodeAt(w.length - 1); if (ch < 0xac00 || ch > 0xd7a3) return w + b; return w + ((ch - 0xac00) % 28 ? a : b); };

/* ---------- 옷 · 모자 · 소지품 조립 부품: 화가 매개변수 + 단서 키 + 한국어 ---------- */
const P_ = (slot, t, c, word, paint, extra) => Object.assign({ slot, t, c, key: slot + ':' + t + (c ? ':' + c : ''), word, paint }, extra || {});
const SPOT_TOP = {
  suit: (c, o = {}) => P_('top', 'suit', c, CW(c) + ' 정장', { k: 'jacket', c: CX(c), open: 1, inner: o.inner || '#f4f2ec', lapel: 1, buttons: 2, lanyard: o.lanyard === 0 ? 0 : 1, collar: 'shirt', tie: o.tie, bow: o.bow }),
  shirt: (c, o = {}) => P_('top', 'shirt', c, CW(c) + ' 셔츠', { c: CX(c), collar: 'shirt', buttons: 3, tie: o.tie, lanyard: o.lanyard, pocket: 1 }),
  blouse: (c, o = {}) => P_('top', 'blouse', c, CW(c) + ' 블라우스', { c: CX(c), collar: 'frill', lanyard: o.lanyard, bow: o.bow }),
  trench: c => P_('top', 'trench', c, CW(c) + ' 트렌치코트', { c: CX(c), long: 1, lapel: 1, buttons: 3, double: 1, belt: dark(CX(c), .62), collar: 'shirt' }),
  coat: c => P_('top', 'coat', c, CW(c) + ' 롱코트', { c: CX(c), long: 1, lapel: 1, buttons: 3, open: 0 }),
  padding: (c, sc) => P_('top', 'padding', c, CW(c) + ' 패딩 코트', { c: CX(c), puffy: 1, zip: true, long: 1, collar: 'fur', scarf: sc ? CX(sc) : null }),
  hoodie: c => P_('top', 'hoodie', c, CW(c) + ' 후드티', { c: CX(c), collar: 'hood', hoodBack: 1, pocket: 0 }),
  tee: (c, o = {}) => P_('top', 'tee', c, CW(c) + ' 티셔츠', { c: CX(c), sleeve: 'short', chain: o.chain ? 1 : 0, letter: o.letter ? CX(o.letter) : null }),
  jersey: (c, c2) => P_('top', 'jersey', c, CW(c) + ' 유니폼', { c: CX(c), sleeve: 'short', number: CX(c2), collar: 'polo' }),
  track: (c, c2) => P_('top', 'track', c, CW(c) + ' 운동복', { c: CX(c), zip: '#f4f2ec', sleeve: 'stripe', c2: CX(c2) }),
  apron: (c, under) => P_('top', 'apron', c, CW(c) + ' 앞치마', { c: CX(under || 'white'), apron: CX(c), collar: 'shirt' }),
  labcoat: () => P_('top', 'labcoat', 'white', '흰색 실험 가운', { c: '#f4f2ec', long: 1, lapel: 1, buttons: 3, pocket: 1, open: 1, inner: '#8fb0d0' }),
  hanbok: (c, rib) => P_('top', 'hanbok', c, CW(c) + ' 한복', { c: CX(c), collar: 'hanbok', tieRibbon: CX(rib), sleeve: 'wide' }),
  robe: (c, c2) => P_('top', 'robe', c, CW(c) + ' 마법사 로브', { c: CX(c), long: 2, flare: 1, sleeve: 'wide', pattern: 'stars', c2: CX(c2 || 'gold') }),
  onesie: (c, animal, belly) => P_('top', 'onesie_' + animal, c, CW(c) + ' ' + { cat: '고양이', bear: '곰', dino: '공룡', rabbit: '토끼' }[animal] + ' 잠옷', { c: CX(c), belly: belly ? CX(belly) : null, zip: false }),
  costume_bear: c => P_('top', 'bearsuit', c, CW(c) + ' 곰 인형옷', { c: CX(c), belly: '#f0dcb8', puffy: 1 }),
  dress: (c, o = {}) => P_('top', 'dress_' + (o.kind || 'one'), c, CW(c) + ' ' + (o.word || '원피스'), { c: CX(c), long: o.long || 1, flare: 1, sleeve: o.sleeve || 'short', trim: o.trim ? CX(o.trim) : null, pattern: o.pattern || null, c2: o.c2 ? CX(o.c2) : null, collar: o.collar || null, belt: o.belt ? CX(o.belt) : null }),
  santa: () => P_('top', 'santa', 'red', '빨간색 산타복', { c: CX('red'), trim: '#f4f2ec', belt: '#2b2b33', buckle: '#e8c050', collar: 'fur' }),
  chef: () => P_('top', 'chef', 'white', '흰색 요리사복', { c: '#f4f2ec', double: 1, buttons: 3, collar: 'shirt', bandana: CX('red') }),
  king: () => P_('top', 'king', 'red', '빨간색 왕의 옷', { c: '#b8202a', long: 2, flare: 1, collar: 'ermine', trim: '#e8c050' }),
  pirate: c => P_('top', 'pirate', c, CW(c) + ' 해적 코트', { c: CX(c), long: 1, lapel: 1, buttons: 4, double: 1, btn: '#e8c050', collar: 'frill' }),
  vest: (c, under, o = {}) => P_('top', 'vest', c, CW(c) + ' 조끼', { c: CX(under || 'white'), vest: CX(c), collar: 'shirt', pattern: o.check ? 'check' : null, c2: o.check ? CX(o.check) : null, bandana: o.bandana ? CX(o.bandana) : null, tie: o.tie ? CX(o.tie) : null }),
  leather: (c, o = {}) => P_('top', 'leather', c, CW(c) + ' 가죽 재킷', { c: CX(c), zip: '#c3c8cf', lapel: 1, studs: o.studs ? 1 : 0, chain: o.chain ? 1 : 0 }),
  cardigan: (c, under) => P_('top', 'cardigan', c, CW(c) + ' 카디건', { c: CX(c), open: 1, inner: CX(under || 'white'), buttons: 3, collar: 'shirt' }),
  attendant: (c, sc) => P_('top', 'attendant', c, CW(c) + ' 승무원 유니폼', { c: CX(c), lapel: 1, buttons: 2, scarf: CX(sc), badge: '#e8c050' }),
  nurse: () => P_('top', 'nurse', 'white', '흰색 간호사복', { c: '#f4f2ec', long: 1, flare: 1, buttons: 3, collar: 'shirt', sleeve: 'short', pocket: 1 }),
  overall: (c, under) => P_('top', 'overall', c, CW(c) + ' 작업복', { c: CX(under || 'white'), straps: CX(c), sleeve: 'short' }),
  cheer: (c, letter) => P_('top', 'cheer', c, CW(c) + ' 응원복', { c: CX(c), sleeve: 'none', letter: CX(letter) }),
  polo: c => P_('top', 'polo', c, CW(c) + ' 테니스복', { c: CX(c), sleeve: 'short', collar: 'polo' }),
  safari: c => P_('top', 'safari', c, CW(c) + ' 탐험복', { c: CX(c), pocket: 1, buttons: 3, collar: 'shirt', belt: '#5a3a22' }),
  spacesuit: () => P_('top', 'space', 'white', '흰색 우주복', { c: '#f4f2ec', zip: '#c3c8cf', badge: CX('blue'), puffy: 1 }),
  stage: (c, o = {}) => P_('top', 'stage', c, CW(c) + ' 무대 의상', { c: CX(c), pattern: 'sequin', open: 1, inner: CX(o.inner || 'white'), lapel: 1, trim: o.trim ? CX(o.trim) : null }),
  sweater: c => P_('top', 'sweater', c, CW(c) + ' 스웨터', { c: CX(c), collar: 'shirt' }),
  check: (c, c2) => P_('top', 'check', c, CW(c) + ' 체크 셔츠', { c: CX(c), pattern: 'check', c2: CX(c2 || 'white'), collar: 'shirt', buttons: 3 }),
  raincoat: c => P_('top', 'raincoat', c, CW(c) + ' 우비', { c: CX(c), long: 1, buttons: 3, collar: 'hood', hoodBack: 1 }),
  bomber: c => P_('top', 'bomber', c, CW(c) + ' 점퍼', { c: CX(c), zip: '#e8c050', collar: 'fur', cuff: '#2b2b33' }),
  gothic: () => P_('top', 'gothic', 'black', '검은색 고딕 드레스', { c: CX('black'), long: 1, flare: 1, collar: 'frill', pattern: 'dots', c2: '#f4f2ec', sleeve: 'normal' }),
  guard: c => P_('top', 'guard', c, CW(c) + ' 경비 제복', { c: CX(c), buttons: 3, collar: 'shirt', badge: '#e8c050', pocket: 1, tie: '#2b2b33' }),
  safety: (c, under) => P_('top', 'safety', c, CW(c) + ' 안전 조끼', { c: CX(under || 'gray'), vest: CX(c), pattern: null, collar: 'shirt' })
};
const SPOT_BOTTOM = {
  pants: c => P_('bottom', 'pants', c, CW(c) + ' 바지', { k: 'pants', c: CX(c) }),
  skirt: (c, tights) => P_('bottom', 'skirt', c, CW(c) + ' 치마', { k: 'skirt', c: CX(c), legs: tights ? CX(tights) : null }),
  long: c => P_('bottom', 'long', c, CW(c) + ' 긴 치마', { k: 'long', c: CX(c) }),
  shorts: c => P_('bottom', 'shorts', c, CW(c) + ' 반바지', { k: 'shorts', c: CX(c) }),
  track: (c, s) => P_('bottom', 'trackpants', c, CW(c) + ' 운동복 바지', { k: 'pants', c: CX(c), stripe: CX(s) }),
  none: tights => P_('bottom', 'none', null, '', { k: 'none', legs: tights ? CX(tights) : null })
};
const SPOT_HAT = {
  fedora: (c, b) => P_('hat', 'fedora', c, CW(c) + ' 중절모', { k: 'fedora', c: CX(c), c2: CX(b || 'black') }),
  deer: c => P_('hat', 'deerstalker', c, CW(c) + ' 탐정 모자', { k: 'deerstalker', c: CX(c) }),
  cowboy: c => P_('hat', 'cowboy', c, CW(c) + ' 카우보이모자', { k: 'cowboy', c: CX(c) }),
  santa: () => P_('hat', 'santa', 'red', '빨간색 산타 모자', { k: 'santa', c: CX('red') }),
  tricorn: () => P_('hat', 'tricorn', 'black', '검은색 해적 모자', { k: 'tricorn', c: '#26232a', c2: '#d8a830' }),
  crown: () => P_('hat', 'crown', 'gold', '금색 왕관', { k: 'crown' }),
  chef: () => P_('hat', 'chef', 'white', '흰색 요리사 모자', { k: 'chef' }),
  toque: () => P_('hat', 'toque', 'white', '흰색 파티시에 모자', { k: 'toque' }),
  beret: c => P_('hat', 'beret', c, CW(c) + ' 베레모', { k: 'beret', c: CX(c) }),
  wizard: (c, c2) => P_('hat', 'wizard', c, CW(c) + ' 마법사 모자', { k: 'wizard', c: CX(c), c2: CX(c2 || 'gold') }),
  cap: (c, c2) => P_('hat', 'cap', c, CW(c) + ' 야구 모자', { k: 'cap', c: CX(c), c2: c2 ? CX(c2) : null }),
  capback: c => P_('hat', 'capback', c, CW(c) + ' 뒤로 쓴 모자', { k: 'cap_back', c: CX(c) }),
  bucket: c => P_('hat', 'bucket', c, CW(c) + ' 버킷햇', { k: 'bucket', c: CX(c) }),
  straw: c => P_('hat', 'straw', c, '밀짚모자', { k: 'straw', c: CX(c) }),
  beanie: (c, p) => P_('hat', 'beanie', c, CW(c) + ' 털모자', { k: 'beanie', c: CX(c), c2: p ? CX(p) : null }),
  tiara: () => P_('hat', 'tiara', 'gold', '작은 왕관', { k: 'tiara' }),
  space: () => P_('hat', 'space', 'white', '우주 헬멧', { k: 'space' }),
  pith: c => P_('hat', 'pith', c, CW(c) + ' 탐험 모자', { k: 'pith', c: CX(c) }),
  nurse: () => P_('hat', 'nursecap', 'white', '간호사 모자', { k: 'nurse' }),
  rain: c => P_('hat', 'rainhat', c, CW(c) + ' 비옷 모자', { k: 'rainhat', c: CX(c) }),
  party: (c, c2) => P_('hat', 'party', c, CW(c) + ' 고깔모자', { k: 'party', c: CX(c), c2: CX(c2 || 'yellow') }),
  antlers: () => P_('hat', 'antlers', 'brown', '사슴뿔 머리띠', { k: 'antlers' }),
  helmet: c => P_('hat', 'helmet', c, CW(c) + ' 안전모', { k: 'helmet', c: CX(c) }),
  police: c => P_('hat', 'police', c, CW(c) + ' 제복 모자', { k: 'police', c: CX(c) }),
  bandana: c => P_('hat', 'bandana', c, CW(c) + ' 두건', { k: 'bandana', c: CX(c) }),
  earmuff: c => P_('hat', 'earmuff', c, CW(c) + ' 귀마개', { k: 'earmuff', c: CX(c) }),
  hood: (animal, c, c2) => P_('hat', 'hood_' + animal, c, CW(c) + ' ' + { cat: '고양이', bear: '곰', dino: '공룡', rabbit: '토끼' }[animal] + ' 후드', { k: 'hood_' + animal, c: CX(c), c2: c2 ? CX(c2) : null })
};
const SPOT_HELD = {
  notebook: c => P_('held', 'notebook', c, CW(c) + ' 업무 수첩', { k: 'notebook', c: CX(c) }),
  book: c => P_('held', 'book', c, CW(c) + ' 책', { k: 'book', c: CX(c) }),
  books: () => P_('held', 'books', null, '책 더미', { k: 'books', c: CX('brown') }),
  mug: c => P_('held', 'mug', c, CW(c) + ' 머그컵', { k: 'mug', c: CX(c) }),
  cup: () => P_('held', 'cup', null, '커피잔', { k: 'cup', c: '#f4f2ec' }),
  controller: c => P_('held', 'controller', c, CW(c) + ' 게임패드', { k: 'controller', c: CX(c) }),
  magnifier: () => P_('held', 'magnifier', null, '돋보기', { k: 'magnifier' }),
  staff: c => P_('held', 'staff', c, '마법 지팡이', { k: 'staff', c: CX(c || 'sky') }),
  mic: () => P_('held', 'mic', null, '마이크', { k: 'mic' }),
  bouquet: () => P_('held', 'bouquet', null, '꽃다발', { k: 'bouquet' }),
  tray: () => P_('held', 'tray', null, '쟁반', { k: 'tray' }),
  flask: c => P_('held', 'flask', c, '실험용 플라스크', { k: 'flask', c: CX(c || 'mint') }),
  laptop: () => P_('held', 'laptop', null, '노트북', { k: 'laptop' }),
  wrench: () => P_('held', 'wrench', null, '렌치', { k: 'wrench' }),
  brush: () => P_('held', 'brush', null, '붓', { k: 'brush' }),
  palette: () => P_('held', 'palette', null, '팔레트', { k: 'palette' }),
  racket: () => P_('held', 'racket', null, '테니스 라켓', { k: 'racket' }),
  umbrella: c => P_('held', 'umbrella', c, CW(c) + ' 우산', { k: 'umbrella', c: CX(c) }),
  pompom: c => P_('held', 'pompom', c, CW(c) + ' 응원 수술', { k: 'pompom', c: CX(c) }),
  sack: () => P_('held', 'sack', null, '선물 자루', { k: 'sack' }),
  scepter: () => P_('held', 'scepter', null, '왕홀', { k: 'scepter' }),
  whisk: () => P_('held', 'whisk', null, '거품기', { k: 'whisk' }),
  camera: () => P_('held', 'camera', null, '카메라', { k: 'camera' }),
  map: () => P_('held', 'map', null, '지도', { k: 'map' }),
  starnote: () => P_('held', 'starnote', null, '천체 관측 수첩', { k: 'starnote' }),
  guitar: c => P_('held', 'guitar', c, CW(c) + ' 기타', { k: 'guitar', c: CX(c) }),
  vinyl: () => P_('held', 'vinyl', null, 'LP판', { k: 'vinyl' }),
  briefcase: c => P_('held', 'briefcase', c, CW(c) + ' 서류 가방', { k: 'briefcase', c: CX(c) }),
  bag: c => P_('held', 'bag', c, CW(c) + ' 가방', { k: 'bag', c: CX(c) }),
  lightstick: c => P_('held', 'lightstick', c, CW(c) + ' 응원봉', { k: 'lightstick', c: CX(c) }),
  broom: () => P_('held', 'broom', null, '빗자루', { k: 'broom' }),
  box: () => P_('held', 'box', null, '택배 상자', { k: 'box' }),
  clipboard: () => P_('held', 'clipboard', null, '클립보드', { k: 'clipboard' }),
  cake: () => P_('held', 'cake', null, '케이크', { k: 'cake' }),
  flag: c => P_('held', 'flag', c, CW(c) + ' 깃발', { k: 'flag', c: CX(c) }),
  ball: c => P_('held', 'ball', c, '공', { k: 'ball', c: CX(c) }),
  helmetheld: () => P_('held', 'helmetheld', null, '오토바이 헬멧', { k: 'helmet' }),
  lantern: () => P_('held', 'lantern', null, '캠핑 랜턴', { k: 'lantern' })
};
const SPOT_BACK = {
  cape: (c, c2) => P_('back', 'cape', c, CW(c) + ' 망토', { k: 'cape', c: CX(c), c2: c2 ? CX(c2) : null }),
  backpack: c => P_('back', 'backpack', c, CW(c) + ' 배낭', { k: 'backpack', c: CX(c) }),
  tail: (c, animal) => P_('back', 'tail', c, '꼬리', { k: 'tail', c: CX(c) }),
  parrot: () => P_('back', 'parrot', null, '어깨 위 앵무새', { k: 'parrot' }),
  wings: () => P_('back', 'wings', null, '흰 날개', { k: 'wings' })
};
/* 얼굴 · 머리 장식: 키는 종류+색 */
const SPOT_ACC = {
  starpin: c => P_('acc', 'starpin', c, CW(c) + ' 별 머리핀', { k: 'starpin', c: CX(c) }),
  flowerpin: c => P_('acc', 'flowerpin', c, (c === 'red' ? '붉은색' : CW(c)) + ' 꽃 머리핀', { k: 'flowerpin', c: CX(c) }),
  ribbon: (c, at) => P_('acc', 'ribbon', c, (c === 'red' ? '붉은' : CW(c)) + ' 머리 리본', { k: 'ribbon', c: CX(c), at }),
  bearears: c => P_('acc', 'bearears', c, '곰 귀 장식', { k: 'bearears', c: CX(c) }),
  headset: (c, cat) => P_('acc', 'headset' + (cat ? '_cat' : ''), c, CW(c) + (cat ? ' 고양이 헤드셋' : ' 헤드셋'), { k: 'headset', c: CX(c), cat: !!cat }),
  headband: c => P_('acc', 'headband', c, CW(c) + ' 머리띠', { k: 'headband', c: CX(c) }),
  bow: c => P_('acc', 'bow', c, (c === 'red' ? '붉은색' : CW(c)) + ' 목 리본', { k: 'bow', c: CX(c) }),
  scarf: c => P_('acc', 'scarf', c, (c === 'red' ? '붉은' : CW(c)) + ' 스카프', { k: 'scarf', c: CX(c) })
};
const SPOT_FACE = {
  round: () => P_('glasses', 'round', 'black', '검은색 둥근 안경', { glasses: 'round' }),
  square: c => P_('glasses', 'square', c, CW(c) + ' 안경', { glasses: 'square', gc: CX(c) }),
  sun: () => P_('glasses', 'sun', 'black', '선글라스', { glasses: 'sun' }),
  goggles: () => P_('goggles', 'goggles', null, '이마 위 고글', { goggles: 1 }),
  beard: () => P_('beard', 'beard', 'white', '흰 수염', { beard: '#f4f2ec' }),
  patch: () => P_('patch', 'patch', null, '검은 안대', { patch: 1 }),
  mask: c => P_('mask', 'mask', c, CW(c) + ' 마스크', { mask: CX(c) })
};
const T_ = SPOT_TOP, B_ = SPOT_BOTTOM, H_ = SPOT_HAT, I_ = SPOT_HELD, K_ = SPOT_BACK, A_ = SPOT_ACC, F_ = SPOT_FACE;

/* ---------- 공식 캐릭터 10명(번호 · 이름 고정). 지부장 = 01 지피티(프로젝트 STAFF 표 '지피티: 지부장') ---------- */
const SPOT_SKIN = '#f8dcc4';
const SPOT_CHARACTERS = [
  { id: 'CHAR_01', name: '지피티', referenceIndex: 1, folder: 'CHAR_01_GPT', sex: 'm', skin: '#f6d8bc', hair: { style: 'wavy_m', c: '#2a2628', key: 'wavy_m:black', word: '검은색 웨이브 머리' }, eyes: { c: '#6a4630' }, eyeWord: '갈색 눈', ident: () => [F_.round()], boss: true,
    costumes: [
      ['정장', () => [T_.suit('black', { tie: CX('navy') }), B_.pants('black'), I_.briefcase('brown')]],
      ['탐정', () => [T_.trench('beige'), B_.pants('brown'), H_.deer('brown'), I_.magnifier()]],
      ['카우보이', () => [T_.vest('brown', 'beige'), A_.scarf('red'), B_.pants('blue'), H_.cowboy('brown')]],
      ['산타', () => [T_.santa(), B_.pants('red'), H_.santa(), F_.beard(), I_.sack()], { boots: 1, shoes: '#2b2b33' }],
      ['해적', () => [T_.pirate('wine'), B_.pants('black'), H_.tricorn(), F_.patch(), K_.parrot()], { boots: 1 }],
      ['왕', () => [T_.king(), B_.none(), H_.crown(), I_.scepter(), K_.cape('red')]],
      ['과학자', () => [T_.labcoat(), B_.pants('gray'), F_.goggles(), I_.flask('mint')]],
      ['요리사', () => [T_.chef(), B_.pants('black'), H_.chef(), I_.whisk()]],
      ['아이돌', () => [T_.stage('purple', { trim: 'gold' }), B_.pants('black'), I_.mic()]],
      ['선글라스 보스', () => [T_.suit('black', { tie: CX('red'), lanyard: 0 }), B_.pants('black'), K_.cape('black', 'red')], { sun: 1 }]
    ] },
  { id: 'CHAR_02', name: '김병살', referenceIndex: 2, folder: 'CHAR_02_KIMBYEONGSAL', sex: 'f', skin: SPOT_SKIN, hair: { style: 'bob', c: '#9a5ad0', key: 'bob:purple', word: '보라색 단발머리' }, eyes: { c: '#8a3ab0' }, eyeWord: '보라색 눈', ident: () => [],
    costumes: [
      ['정장', () => [T_.suit('black'), B_.skirt('black'), I_.notebook('purple')]],
      ['연구원', () => [T_.labcoat(), B_.skirt('navy'), I_.clipboard(), F_.square('purple')]],
      ['마법사', () => [T_.robe('purple', 'gold'), B_.none(), H_.wizard('purple', 'gold'), I_.staff('sky')]],
      ['바리스타', () => [T_.apron('brown', 'white'), B_.pants('black'), I_.cup(), H_.beret('brown')]],
      ['탐정', () => [T_.trench('brown'), B_.skirt('brown'), H_.deer('beige'), I_.magnifier()]],
      ['겨울 코트', () => [T_.padding('white', 'purple'), B_.pants('navy'), H_.beanie('purple', 'white')]],
      ['한복', () => [T_.hanbok('purple', 'pink'), B_.long('navy')]],
      ['운동복', () => [T_.track('purple', 'white'), B_.track('purple', 'white'), H_.cap('white')]],
      ['화가', () => [T_.apron('gray', 'sky'), B_.pants('brown'), H_.beret('red'), I_.palette()]],
      ['고양이 잠옷', () => [T_.onesie('gray', 'cat', 'white'), B_.pants('gray'), H_.hood('cat', 'gray', 'pink'), K_.tail('gray')]]
    ] },
  { id: 'CHAR_03', name: '싱유', referenceIndex: 3, folder: 'CHAR_03_SINGYU', sex: 'f', skin: SPOT_SKIN, hair: { style: 'long', c: '#2a3a8a', key: 'long:navy', word: '남색 긴 머리' }, eyes: { c: '#7a4ab0', c2: '#d8a040' }, eyeWord: '보라·금빛 눈', ident: () => [A_.starpin('white')],
    costumes: [
      ['정장', () => [T_.suit('black'), B_.pants('black')]],
      ['천문학자', () => [T_.robe('navy', 'yellow'), B_.none(), I_.starnote()]],
      ['마법사', () => [T_.robe('sky', 'white'), B_.none(), H_.wizard('navy', 'white'), I_.staff('yellow')]],
      ['승무원', () => [T_.attendant('navy', 'red'), B_.skirt('navy'), I_.bag('red')]],
      ['도서관 직원', () => [T_.cardigan('green', 'white'), B_.long('brown'), I_.books()]],
      ['겨울 코트', () => [T_.coat('beige'), B_.pants('brown'), A_.scarf('red'), H_.earmuff('white')]],
      ['한복', () => [T_.hanbok('sky', 'red'), B_.long('pink')]],
      ['탐험가', () => [T_.safari('khaki'), B_.shorts('khaki'), H_.pith('beige'), I_.map()], { boots: 1, shoes: '#5a3a22' }],
      ['아이돌', () => [T_.stage('sky', { inner: 'white' }), B_.skirt('white'), I_.mic()]],
      ['우주비행사', () => [T_.spacesuit(), B_.pants('white'), H_.space()], { boots: 1, shoes: '#c3c8cf' }]
    ] },
  { id: 'CHAR_04', name: '목츄리', referenceIndex: 4, folder: 'CHAR_04_MOKCHURI', sex: 'f', skin: SPOT_SKIN, hair: { style: 'bob', c: '#f08a24', key: 'bob:orange', word: '주황색 단발머리' }, eyes: { c: '#6a4630', style: 'happy' }, eyeWord: '웃는 눈', ident: () => [A_.flowerpin('red')],
    costumes: [
      ['정장', () => [T_.suit('black'), B_.pants('black')]],
      ['응원단', () => [T_.cheer('red', 'white'), B_.skirt('white'), I_.pompom('yellow')]],
      ['운동복', () => [T_.track('red', 'white'), B_.track('red', 'white'), I_.ball('orange')], { shoes: '#f4f2ec' }],
      ['파티시에', () => [T_.chef(), B_.pants('brown'), H_.toque(), I_.cake()]],
      ['꽃집 직원', () => [T_.apron('green', 'yellow'), B_.pants('beige'), I_.bouquet()]],
      ['산타걸', () => [T_.dress('red', { trim: 'white', word: '산타 원피스', kind: 'santa' }), B_.none('white'), H_.santa()], { boots: 1, shoes: '#2b2b33' }],
      ['우비', () => [T_.raincoat('yellow'), B_.pants('blue'), H_.rain('yellow'), I_.umbrella('sky')], { boots: 1, shoes: '#f2c230' }],
      ['탐정', () => [T_.trench('gray'), B_.pants('black'), H_.fedora('gray'), I_.magnifier()]],
      ['아이돌', () => [T_.stage('pink', { trim: 'gold' }), B_.skirt('white'), I_.lightstick('pink')]],
      ['공룡 잠옷', () => [T_.onesie('green', 'dino', 'yellow'), B_.pants('green'), H_.hood('dino', 'green', 'yellow'), K_.tail('green')]]
    ] },
  { id: 'CHAR_05', name: '라무', referenceIndex: 5, folder: 'CHAR_05_RAMU', sex: 'f', skin: SPOT_SKIN, hair: { style: 'twin', c: '#f2d27a', key: 'twin:blond', word: '금발 트윈테일' }, eyes: { c: '#d89a20' }, eyeWord: '황금색 눈', ident: () => [A_.bearears('beige')],
    costumes: [
      ['정장', () => [T_.suit('black'), B_.skirt('black')]],
      ['곰 인형옷', () => [T_.costume_bear('brown'), B_.pants('brown'), K_.tail('brown')], { gloves: '#8a5634', shoes: '#5a3a22' }],
      ['카페 직원', () => [T_.apron('green', 'white'), B_.skirt('black'), I_.tray()]],
      ['공주', () => [T_.dress('pink', { long: 2, trim: 'gold', word: '공주 드레스', kind: 'princess', sleeve: 'normal' }), B_.none(), H_.tiara()]],
      ['여행객', () => [T_.tee('sky'), B_.shorts('beige'), K_.backpack('orange'), I_.camera(), H_.straw('pink')]],
      ['한복', () => [T_.hanbok('yellow', 'red'), B_.long('red')]],
      ['마법사', () => [T_.robe('pink', 'white'), B_.none(), H_.wizard('pink', 'white'), I_.staff('pink')]],
      ['산타걸', () => [T_.dress('red', { trim: 'white', word: '산타 원피스', kind: 'santa' }), B_.none('white'), H_.santa(), I_.sack()], { boots: 1 }],
      ['캠핑복', () => [T_.vest('khaki', 'red', { check: 'black' }), B_.pants('brown'), H_.bucket('khaki'), I_.lantern()], { boots: 1, shoes: '#5a3a22' }],
      ['테니스복', () => [T_.polo('white'), B_.skirt('white'), I_.racket()], { shoes: '#f4f2ec' }]
    ] },
  { id: 'CHAR_06', name: '메루', referenceIndex: 6, folder: 'CHAR_06_MERU', sex: 'f', skin: SPOT_SKIN, hair: { style: 'long_bun', c: '#8a5a3a', key: 'long_bun:brown', word: '갈색 긴 올림머리' }, eyes: { c: '#c83a3a' }, eyeWord: '붉은색 눈', ident: () => [A_.ribbon('red', 'bun')],
    costumes: [
      ['정장', () => [T_.suit('beige'), B_.skirt('beige'), I_.mug('white')]],
      ['바리스타', () => [T_.apron('black', 'white'), B_.pants('black'), I_.cup()]],
      ['회계 직원', () => [T_.vest('navy', 'white', { tie: 'red' }), B_.skirt('navy'), I_.clipboard(), F_.square('brown')]],
      ['요리사', () => [T_.chef(), B_.pants('gray'), H_.chef(), I_.tray()]],
      ['겨울 코트', () => [T_.padding('red', 'white'), B_.pants('black'), H_.beanie('white', 'red')]],
      ['한복', () => [T_.hanbok('pink', 'purple'), B_.long('purple')]],
      ['탐정', () => [T_.trench('beige'), B_.skirt('brown'), H_.deer('brown'), I_.magnifier()]],
      ['캠핑복', () => [T_.vest('orange', 'green', { check: 'white' }), B_.pants('khaki'), H_.bucket('beige'), I_.mug('orange')], { boots: 1, shoes: '#5a3a22' }],
      ['연구원', () => [T_.labcoat(), B_.skirt('brown'), I_.flask('pink')]],
      ['곰 잠옷', () => [T_.onesie('brown', 'bear', 'beige'), B_.pants('brown'), H_.hood('bear', 'brown', 'beige'), I_.mug('white')]]
    ] },
  { id: 'CHAR_07', name: '김쿼카', referenceIndex: 7, folder: 'CHAR_07_KIMQUOKKA', sex: 'f', skin: SPOT_SKIN, hair: { style: 'bob', c: '#26232a', key: 'bob:black', word: '검은색 단발머리' }, eyes: { c: '#2f7ad3' }, eyeWord: '파란색 눈', ident: () => [A_.headset('sky', true)],
    costumes: [
      ['정장', () => [T_.suit('black'), B_.skirt('black', 'black'), I_.controller('black')]],
      ['게임 스트리머', () => [T_.hoodie('pink'), B_.shorts('black'), I_.mic()]],
      ['프로게이머', () => [T_.jersey('navy', 'yellow'), B_.pants('black'), I_.controller('black')]],
      ['개발자', () => [T_.check('red', 'black'), B_.pants('blue'), I_.laptop(), F_.square('black')]],
      ['로봇 정비사', () => [T_.overall('orange', 'white'), B_.pants('orange'), I_.wrench(), F_.goggles()]],
      ['우주비행사', () => [T_.spacesuit(), B_.pants('white'), H_.space()], { boots: 1, shoes: '#c3c8cf' }],
      ['고양이 잠옷', () => [T_.onesie('black', 'cat', 'white'), B_.pants('black'), H_.hood('cat', 'black', 'pink'), K_.tail('black')]],
      ['마법사', () => [T_.robe('navy', 'sky'), B_.none(), H_.wizard('blue', 'yellow'), I_.staff('blue')]],
      ['운동복', () => [T_.track('navy', 'sky'), B_.track('navy', 'sky')], { shoes: '#f4f2ec' }],
      ['DJ', () => [T_.bomber('black'), B_.pants('gray'), H_.capback('red'), I_.vinyl()]]
    ] },
  { id: 'CHAR_08', name: '한아련', referenceIndex: 8, folder: 'CHAR_08_HANARYEON', sex: 'f', skin: SPOT_SKIN, hair: { style: 'long_streak', c: '#26232a', streak: '#f2c230', key: 'long:black:yellowstreak', word: '노란 브리지가 있는 검은색 긴 머리' }, eyes: { c: '#d89a20' }, eyeWord: '황금색 눈', ident: () => [],
    costumes: [
      ['정장', () => [T_.suit('black'), B_.pants('black')]],
      ['선글라스 패션', () => [T_.suit('white', { lanyard: 0 }), B_.pants('white'), A_.scarf('pink')], { sun: 1 }],
      ['탐정', () => [T_.coat('black'), B_.pants('black'), H_.fedora('black', 'red'), I_.magnifier()]],
      ['라이더', () => [T_.leather('black'), B_.pants('black'), I_.helmetheld()], { boots: 1, gloves: '#2b2b33' }],
      ['록스타', () => [T_.leather('red', { studs: 1 }), B_.pants('black'), I_.guitar('red')], { boots: 1 }],
      ['운동복', () => [T_.track('black', 'yellow'), B_.track('black', 'yellow'), H_.cap('yellow')], { shoes: '#f4f2ec' }],
      ['검은색 코트', () => [T_.coat('black'), B_.pants('black'), A_.scarf('gray')]],
      ['마법사', () => [T_.robe('black', 'yellow'), B_.none(), H_.wizard('black', 'yellow'), I_.staff('yellow')]],
      ['힙합 패션', () => [T_.tee('yellow', { chain: 1 }), B_.pants('blue'), H_.capback('black')]],
      ['한복', () => [T_.hanbok('black', 'yellow'), B_.long('wine')]]
    ] },
  { id: 'CHAR_09', name: '이투', referenceIndex: 9, folder: 'CHAR_09_ITOO', sex: 'f', skin: SPOT_SKIN, hair: { style: 'long_tips', c: '#26232a', c2: '#8a1f3a', tips: 1, key: 'long:black:winetips', word: '끝이 와인색인 검은색 긴 머리' }, eyes: { c: '#c8202a' }, eyeWord: '붉은색 눈', ident: () => [],
    costumes: [
      ['정장', () => [T_.suit('black', { bow: CX('red') }), A_.bow('red'), B_.skirt('black', 'black'), I_.book('brown')]],
      ['도서관 직원', () => [T_.cardigan('wine', 'white'), A_.bow('red'), B_.long('black'), I_.books()]],
      ['고딕 패션', () => [T_.gothic(), A_.bow('red'), B_.none('black'), A_.headband('white')]],
      ['탐정', () => [T_.trench('wine'), B_.skirt('black', 'black'), H_.deer('gray'), I_.magnifier()]],
      ['마법사', () => [T_.robe('wine', 'gold'), B_.none(), H_.wizard('black', 'red'), I_.book('red')]],
      ['연구원', () => [T_.labcoat(), A_.bow('red'), B_.skirt('black'), I_.flask('red')]],
      ['한복', () => [T_.hanbok('white', 'red'), B_.long('wine')]],
      ['겨울 코트', () => [T_.coat('wine'), B_.pants('black'), A_.scarf('white'), H_.beret('black')]],
      ['화가', () => [T_.apron('white', 'wine'), B_.pants('black'), H_.beret('wine'), I_.brush()]],
      ['카페 직원', () => [T_.apron('brown', 'black'), B_.skirt('black'), I_.tray()]]
    ] },
  { id: 'CHAR_10', name: '모나양', referenceIndex: 10, folder: 'CHAR_10_MONAYANG', sex: 'f', skin: SPOT_SKIN, hair: { style: 'bob', c: '#f4b8c8', key: 'bob:pink', word: '분홍색 단발머리' }, eyes: { c: '#d89a20' }, eyeWord: '황금색 눈', ident: () => [A_.flowerpin('white')],
    costumes: [
      ['정장', () => [T_.suit('beige'), B_.skirt('beige')]],
      ['꽃집 직원', () => [T_.apron('pink', 'white'), B_.pants('beige'), I_.bouquet()]],
      ['파티시에', () => [T_.chef(), B_.skirt('pink'), H_.toque(), I_.whisk()]],
      ['간호사', () => [T_.nurse(), B_.none('white'), H_.nurse(), I_.clipboard()], { shoes: '#f4f2ec' }],
      ['토끼 잠옷', () => [T_.onesie('white', 'rabbit', 'pink'), B_.pants('white'), H_.hood('rabbit', 'white', 'pink')]],
      ['한복', () => [T_.hanbok('pink', 'green'), B_.long('sky')]],
      ['봄나들이복', () => [T_.dress('mint', { word: '원피스', collar: 'shirt' }), B_.none(), H_.straw('pink'), I_.bag('beige')]],
      ['산타걸', () => [T_.dress('red', { trim: 'white', word: '산타 원피스', kind: 'santa' }), B_.none('white'), H_.santa()], { boots: 1 }],
      ['아이돌', () => [T_.stage('white', { trim: 'pink' }), B_.skirt('pink'), I_.mic()]],
      ['우비', () => [T_.raincoat('pink'), B_.pants('white'), H_.rain('pink'), I_.umbrella('yellow')], { boots: 1, shoes: '#f08cb4' }]
    ] }
];
const SPOT_BOSS = { characterId: 'CHAR_01', name: '지부장', display: '지부장 지피티' };

/* ---------- 일반 NPC 50종(남 15 · 여 15 · 시설 5 · 방문객 5 · 외근 5 · 행사 5) ---------- */
const NH = (style, color, word) => ({ style, c: { black: '#2a2628', brown: '#6a4630', dbrown: '#4a3424', gray: '#8a8a90', white: '#e8e6e2', blond: '#e8c878', red: '#b8482e', ash: '#a89a8a', navy: '#2a3a6a', green: '#3d7a4a', blue: '#3a6ab8', purple: '#7a4ab0', pink: '#f0a8c0', orange: '#e8842a' }[color], key: style + ':' + color, word: { black: '검은색', brown: '갈색', dbrown: '짙은 갈색', gray: '회색', white: '흰색', blond: '금발', red: '붉은색', ash: '잿빛', navy: '남색', green: '초록색', blue: '파란색', purple: '보라색', pink: '분홍색', orange: '주황색' }[color] + ' ' + { short_m: '짧은 머리', side_m: '가르마 머리', buzz: '스포츠머리', curly: '곱슬머리', bald: '민머리', wavy_m: '웨이브 머리', bob: '단발머리', long: '긴 머리', ponytail: '묶은 머리', bun: '똥머리', long_wavy: '긴 웨이브 머리', twin: '트윈테일', long_bun: '긴 올림머리' }[style], hc: color });
const SPOT_NPCS = [
  /* 남성 회사원 15 */
  ['M01', '남성 회사원', 'm', NH('short_m', 'black'), () => [T_.suit('navy', { tie: CX('red') }), B_.pants('navy'), I_.briefcase('black')]],
  ['M02', '남성 회사원', 'm', NH('side_m', 'brown'), () => [T_.suit('gray', { tie: CX('blue') }), B_.pants('gray'), F_.square('black')]],
  ['M03', '남성 회사원', 'm', NH('buzz', 'black'), () => [T_.shirt('sky', { tie: CX('navy'), lanyard: 1 }), B_.pants('black')]],
  ['M04', '남성 회사원', 'm', NH('curly', 'dbrown'), () => [T_.sweater('green'), B_.pants('beige'), I_.cup()]],
  ['M05', '남성 회사원', 'm', NH('bald', 'black'), () => [T_.suit('brown', { tie: CX('gold') }), B_.pants('brown'), F_.round()]],
  ['M06', '남성 회사원', 'm', NH('wavy_m', 'brown'), () => [T_.cardigan('gray', 'white'), B_.pants('navy'), I_.laptop()]],
  ['M07', '남성 회사원', 'm', NH('short_m', 'gray'), () => [T_.vest('gray', 'white', { tie: 'navy' }), B_.pants('gray'), F_.square('brown')]],
  ['M08', '남성 회사원', 'm', NH('side_m', 'black'), () => [T_.suit('black', { tie: CX('pink') }), B_.pants('black'), I_.clipboard()]],
  ['M09', '남성 회사원', 'm', NH('short_m', 'dbrown'), () => [T_.shirt('white', { tie: CX('red'), lanyard: 1 }), B_.pants('navy'), I_.mug('blue')]],
  ['M10', '남성 회사원', 'm', NH('buzz', 'brown'), () => [T_.hoodie('gray'), B_.pants('black'), I_.bag('black')]],
  ['M11', '남성 회사원', 'm', NH('wavy_m', 'black'), () => [T_.suit('navy', { tie: CX('gold') }), B_.pants('navy'), F_.round()]],
  ['M12', '남성 회사원', 'm', NH('curly', 'black'), () => [T_.check('blue', 'white'), B_.pants('beige'), I_.laptop()]],
  ['M13', '남성 회사원', 'm', NH('side_m', 'gray'), () => [T_.suit('khaki', { tie: CX('brown') }), B_.pants('khaki'), I_.briefcase('brown')]],
  ['M14', '남성 회사원', 'm', NH('short_m', 'brown'), () => [T_.sweater('navy'), B_.pants('gray'), F_.square('black'), I_.book('blue')]],
  ['M15', '남성 회사원', 'm', NH('bald', 'gray'), () => [T_.shirt('pink', { tie: CX('navy') }), B_.pants('gray'), I_.cup()]],
  /* 여성 회사원 15 */
  ['F01', '여성 회사원', 'f', NH('bob', 'brown'), () => [T_.suit('navy'), B_.skirt('navy'), I_.clipboard()]],
  ['F02', '여성 회사원', 'f', NH('long', 'black'), () => [T_.blouse('white', { lanyard: 1 }), B_.skirt('black'), I_.mug('pink')]],
  ['F03', '여성 회사원', 'f', NH('ponytail', 'dbrown'), () => [T_.cardigan('beige', 'white'), B_.pants('navy'), I_.laptop()]],
  ['F04', '여성 회사원', 'f', NH('bun', 'black'), () => [T_.suit('gray'), B_.pants('gray'), F_.square('black')]],
  ['F05', '여성 회사원', 'f', NH('long_wavy', 'brown'), () => [T_.blouse('pink'), B_.skirt('gray'), I_.bag('beige')]],
  ['F06', '여성 회사원', 'f', NH('bob', 'black'), () => [T_.sweater('mint'), B_.skirt('beige'), I_.book('green')]],
  ['F07', '여성 회사원', 'f', NH('long', 'ash'), () => [T_.suit('black'), B_.skirt('black'), I_.cup()]],
  ['F08', '여성 회사원', 'f', NH('ponytail', 'red'), () => [T_.blouse('sky', { lanyard: 1 }), B_.pants('black'), I_.clipboard()]],
  ['F09', '여성 회사원', 'f', NH('long_bun', 'dbrown'), () => [T_.cardigan('pink', 'white'), B_.skirt('navy')]],
  ['F10', '여성 회사원', 'f', NH('bob', 'blond'), () => [T_.suit('white'), B_.skirt('white'), I_.bag('black')]],
  ['F11', '여성 회사원', 'f', NH('long_wavy', 'black'), () => [T_.dress('navy', { collar: 'shirt' }), B_.none(), I_.mug('white')]],
  ['F12', '여성 회사원', 'f', NH('bun', 'brown'), () => [T_.blouse('yellow'), B_.skirt('brown'), F_.round()]],
  ['F13', '여성 회사원', 'f', NH('long', 'brown'), () => [T_.suit('wine'), B_.skirt('wine'), I_.laptop()]],
  ['F14', '여성 회사원', 'f', NH('bob', 'dbrown'), () => [T_.sweater('beige'), B_.pants('brown'), I_.books()]],
  ['F15', '여성 회사원', 'f', NH('ponytail', 'black'), () => [T_.shirt('white', { lanyard: 1 }), B_.skirt('navy'), F_.square('red')]],
  /* 시설관리 5 */
  ['S01', '시설관리 직원', 'm', NH('short_m', 'gray'), () => [T_.overall('gray', 'white'), B_.pants('gray'), H_.cap('gray'), I_.broom()]],
  ['S02', '경비 직원', 'm', NH('short_m', 'black'), () => [T_.guard('navy'), B_.pants('navy'), H_.police('navy')]],
  ['S03', '설비 기사', 'm', NH('buzz', 'brown'), () => [T_.safety('orange', 'gray'), B_.pants('navy'), H_.helmet('yellow'), I_.wrench()]],
  ['S04', '미화 직원', 'f', NH('bun', 'gray'), () => [T_.apron('sky', 'white'), B_.pants('navy'), H_.bandana('sky')]],
  ['S05', '전기 기사', 'm', NH('short_m', 'dbrown'), () => [T_.overall('navy', 'sky'), B_.pants('navy'), H_.cap('navy'), I_.clipboard()]],
  /* 방문객 5 */
  ['V01', '방문객', 'm', NH('short_m', 'brown'), () => [T_.hoodie('green'), B_.pants('blue'), K_.backpack('black')]],
  ['V02', '방문객', 'f', NH('long_wavy', 'ash'), () => [T_.coat('beige'), B_.pants('black'), I_.bag('brown'), H_.beret('beige')]],
  ['V03', '방문 학생', 'f', NH('ponytail', 'brown'), () => [T_.tee('white'), B_.skirt('navy'), K_.backpack('pink'), H_.cap('pink')]],
  ['V04', '택배 기사', 'm', NH('short_m', 'black'), () => [T_.shirt('green', { lanyard: 0 }), B_.pants('black'), H_.cap('green'), I_.box()]],
  ['V05', '방문객', 'm', NH('bald', 'white'), () => [T_.cardigan('brown', 'beige'), B_.pants('gray'), H_.fedora('gray')]],
  /* 외근 직원 5 */
  ['O01', '외근 직원', 'm', NH('side_m', 'black'), () => [T_.trench('khaki'), B_.pants('navy'), I_.briefcase('black')]],
  ['O02', '외근 직원', 'f', NH('bob', 'brown'), () => [T_.padding('navy'), B_.pants('black'), I_.bag('red')]],
  ['O03', '외근 직원', 'm', NH('short_m', 'dbrown'), () => [T_.raincoat('navy'), B_.pants('black'), I_.umbrella('black')]],
  ['O04', '외근 사진사', 'f', NH('long', 'black'), () => [T_.vest('khaki', 'gray'), B_.pants('khaki'), I_.camera(), H_.bucket('khaki')]],
  ['O05', '외근 영업', 'm', NH('wavy_m', 'brown'), () => [T_.coat('gray'), B_.pants('black'), I_.map(), A_.scarf('navy')]],
  /* 이벤트 분장 5 */
  ['E01', '행사 참가자', 'f', NH('long', 'brown'), () => [T_.sweater('red'), B_.skirt('black'), H_.santa()]],
  ['E02', '행사 참가자', 'm', NH('short_m', 'black'), () => [T_.sweater('green'), B_.pants('brown'), H_.antlers()]],
  ['E03', '행사 참가자', 'f', NH('bob', 'black'), () => [T_.tee('pink'), B_.skirt('white'), H_.party('pink', 'yellow'), I_.lightstick('yellow')]],
  ['E04', '행사 참가자', 'm', NH('curly', 'brown'), () => [T_.robe('green', 'white'), B_.none(), H_.wizard('green', 'white')]],
  ['E05', '행사 마스코트', 'f', NH('ponytail', 'black'), () => [T_.onesie('yellow', 'bear', 'white'), B_.pants('yellow'), H_.hood('bear', 'yellow', 'orange')]]
];
/* 무작위로 섞어 입힐 분장 조각(행사 · 계절 느낌) — 특별한 분장이 혼자 튀지 않게 */
const SPOT_EXTRA_HATS = () => [H_.santa(), H_.beret('red'), H_.beret('black'), H_.cap('blue'), H_.cap('red'), H_.bucket('beige'), H_.beanie('red', 'white'), H_.fedora('brown'), H_.wizard('purple'), H_.party('sky'), H_.straw('pink'), H_.deer('brown'), H_.cowboy('brown'), H_.earmuff('pink'), H_.antlers()];
const SPOT_NPC_TOPS = () => [T_.trench('beige'), T_.trench('brown'), T_.coat('black'), T_.coat('gray'), T_.padding('white'), T_.padding('black'), T_.hoodie('navy'), T_.hoodie('pink'), T_.apron('brown'), T_.apron('green'), T_.labcoat(), T_.track('red', 'white'), T_.track('navy', 'white'), T_.tee('yellow'), T_.sweater('red'), T_.robe('purple'), T_.vest('brown', 'beige'), T_.leather('black'), T_.cardigan('wine')];
const SPOT_SKINS = ['#f8dcc4', '#f6d8bc', '#efcaa6', '#e8bc96', '#f9e2cf', '#dcae86'];
const SPOT_EYES = ['#5a3a2a', '#3a2a22', '#6a4630', '#2a3a5a', '#4a5a3a'];

/* ---------- 인물(instance) → 화가용 모습 · 단서 특징 ---------- */
function spotLook(p) {
  const L = { sex: p.sex, skin: p.skin, hair: Object.assign({}, p.hair), eyes: p.eyes, face: {}, acc: [], top: { c: '#2e2e36' }, bottom: { k: 'pants', c: '#2e2e36' }, shoes: p.shoes || '#2b2b33', boots: p.boots, gloves: p.gloves };
  for (const part of p.parts) {
    if (part.slot === 'top') L.top = Object.assign({}, part.paint);
    else if (part.slot === 'bottom') L.bottom = Object.assign({}, part.paint);
    else if (part.slot === 'hat') L.hat = Object.assign({}, part.paint);
    else if (part.slot === 'held') L.held = Object.assign({}, part.paint);
    else if (part.slot === 'back') L.back = Object.assign({}, part.paint);
    else if (part.slot === 'acc') { if (part.t === 'scarf') L.top.scarf = part.paint.c; else if (part.t === 'bow') L.top.bow = part.paint.c; else L.acc.push(Object.assign({}, part.paint)); }
    else Object.assign(L.face, part.paint);
  }
  for (const part of p.parts) if (part.slot === 'acc' && (part.t === 'scarf' || part.t === 'bow')) { if (part.t === 'scarf') L.top.scarf = part.paint.c; else L.top.bow = part.paint.c; }
  if (L.top.k === undefined && p.parts.some(q => q.slot === 'top' && q.t.startsWith('onesie_'))) L.top.zip = false;
  if (p.parts.some(q => q.t === 'onesie_cat' || q.t === 'onesie_bear' || q.t === 'onesie_rabbit' || q.t === 'onesie_dino')) L.top.lanyard = 0;
  return L;
}
/* 단서로 쓸 수 있는 특징: 키(같음 비교) · 한국어 · 눈에 띄는 정도 */
function spotTraits(p) {
  const T = { hair: { key: 'hair:' + p.hair.key, word: p.hair.word, w: 3 } };
  for (const part of p.parts) {
    if (!part.word) continue;
    const w = part.slot === 'back' && (part.t === 'tail' || part.t === 'backpack') ? .9 : { top: 3, hat: 3.2, held: 2.2, back: 2.4, acc: 2.4, bottom: 1.1, glasses: 1.6, goggles: 1.8, beard: 2.4, patch: 2.2, mask: 2 }[part.slot] || 1;
    const slot = part.slot === 'acc' ? 'acc:' + part.t : part.slot;
    T[slot] = { key: part.key, word: part.word, w };
  }
  return T;
}
const spotSig = p => Object.values(spotTraits(p)).map(t => t.key).sort().join('|');

/* ---------- 난수 ---------- */
function spotRng(seed) { let s = (seed >>> 0) || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }
const rpick = (r, a) => a[Math.floor(r() * a.length)];
function rshuffle(r, a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

/* ---------- 인물 만들기 ---------- */
let SPOT_UID = 0;
function spotStaff(ci, cos) {
  const C = SPOT_CHARACTERS[ci], [cname, fn, ex] = C.costumes[cos], parts = C.ident().concat(fn());
  if (ex && ex.sun) { const i = parts.findIndex(q => q.slot === 'glasses'); if (i >= 0) parts.splice(i, 1); parts.push(F_.sun()); }
  return Object.assign({ uid: ++SPOT_UID, kind: 'staff', ci, cos, charId: C.id, name: C.name, costumeId: C.id + '_COSTUME_' + String(cos + 1).padStart(2, '0'), costumeName: cname, sex: C.sex, skin: C.skin, hair: C.hair, eyes: C.eyes, parts }, ex ? { boots: ex.boots, shoes: ex.shoes, gloves: ex.gloves } : {});
}
function spotNpc(r, ni, recolor = true) {
  const N = SPOT_NPCS[ni], parts = N[4]().filter(Boolean);
  const p = { uid: ++SPOT_UID, kind: 'npc', ni, npcId: N[0], name: N[1], sex: N[2], skin: rpick(r, SPOT_SKINS), hair: N[3], eyes: { c: rpick(r, SPOT_EYES) }, parts };
  /* 복장 변형(50종 × 색 4가지 = 200 목표): 상의 · 하의 색을 바꿈 */
  if (recolor && r() < .55) { const i = parts.findIndex(q => q.slot === 'top'), q = parts[i]; const alt = spotRecolor(r, q); if (alt) parts[i] = alt; }
  if (recolor && r() < .3) { const i = parts.findIndex(q => q.slot === 'bottom'), q = parts[i]; if (q && q.c) { const alt = spotRecolor(r, q); if (alt) parts[i] = alt; } }
  return p;
}
/* 부품 색 바꾸기: 원래 만든 함수를 다른 이름 색으로 다시 호출 */
const SPOT_REBUILD = {};
for (const [slot, tbl] of [['top', SPOT_TOP], ['bottom', SPOT_BOTTOM], ['hat', SPOT_HAT], ['held', SPOT_HELD], ['back', SPOT_BACK], ['acc', SPOT_ACC]]) for (const k in tbl) SPOT_REBUILD[slot + ':' + k] = tbl[k];
function spotRecolor(r, part, avoid) {
  if (!part || !part.c || !SPOT_COLORS[part.c]) return null;
  const fnName = Object.keys(SPOT_REBUILD).find(k => k.startsWith(part.slot + ':') && (() => { try { const t = SPOT_REBUILD[k](part.c); return t && t.t === part.t; } catch (e) { return false; } })());
  if (!fnName) return null;
  const g = SPOT_COLOR_GROUP[part.c], cands = Object.keys(SPOT_COLORS).filter(c => SPOT_COLOR_GROUP[c] !== g && c !== avoid);
  for (let k = 0; k < 8; k++) { const c = rpick(r, cands); try { const t = SPOT_REBUILD[fnName](c, part.c2n); if (t && t.t === part.t && t.key !== part.key) return t; } catch (e) {} }
  return null;
}

/* ---------- 라운드 계획(혼합 모드: 지부장 · 직원 각 50%, 둘 다 한 번 이상, 같은 인물 연속 금지) ---------- */
function spotPlan(r, relax, mode) {
  const n = relax ? SPOT_CONFIG.RELAXED_ROUNDS : SPOT_CONFIG.NORMAL_ROUNDS;
  let modes;
  for (let tries = 0; tries < 50; tries++) {
    modes = []; for (let i = 0; i < n; i++) modes.push(mode === 'boss' ? 'FIND_BOSS' : mode === 'employee' ? 'FIND_EMPLOYEE' : (r() < SPOT_CONFIG.MODE_WEIGHTS.boss ? 'FIND_BOSS' : 'FIND_EMPLOYEE'));
    if (mode && mode !== 'mixed') break;
    const okBoth = modes.includes('FIND_BOSS') && modes.includes('FIND_EMPLOYEE'), noRepeat = modes.every((m, i) => !(i && m === 'FIND_BOSS' && modes[i - 1] === 'FIND_BOSS'));
    if (okBoth && (noRepeat || !SPOT_CONFIG.PREVENT_CONSECUTIVE_TARGET_REPEAT)) break;
  }
  const staffBag = rshuffle(r, [1, 2, 3, 4, 5, 6, 7, 8, 9]), bossCos = rshuffle(r, [...Array(10).keys()]);
  let si = 0, bi = 0, last = -1;
  return modes.map((m, i) => {
    let ci;
    if (m === 'FIND_BOSS') ci = 0; else { ci = staffBag[si++ % 9]; if (ci === last) ci = staffBag[si++ % 9]; }
    last = ci;
    const cos = m === 'FIND_BOSS' ? bossCos[bi++] : Math.floor(r() * 10);
    return { mode: m, ci, cos, crowd: (relax ? SPOT_CONFIG.RELAXED_CROWD_COUNTS : SPOT_CONFIG.NORMAL_CROWD_COUNTS)[i], round: i };
  });
}
/* 라운드별 공개: 전신 이미지 · 단서 수 */
function spotReveal(round, relax, r) {
  if (relax) return { body: true, clues: 4 };
  return [{ body: true, clues: 3 }, { body: true, clues: 3 }, { body: false, clues: 3 }, { body: false, clues: r() < .5 ? 3 : 4 }, { body: false, clues: 4 }][round];
}
const spotMatch = (p, clues) => { const T = spotTraits(p); return clues.every(c => Object.values(T).some(t => t.key === c.key)); };

/* ---------- 한 라운드 사람들 + 단서 ---------- */
function spotRound(r, plan, relax, opts = {}) {
  const target = spotStaff(plan.ci, plan.cos); target.target = true;
  const TT = spotTraits(target), keys = Object.keys(TT);
  /* 단서: 눈에 띄는 정도 가중 무작위. 머리 · 상의 중 하나는 꼭 */
  const rv = spotReveal(plan.round, relax, r), want = rv.clues;
  const pool = keys.slice(), chosen = [];
  const must = TT.hat && r() < .5 ? 'hat' : r() < .5 ? 'hair' : 'top'; chosen.push(must); pool.splice(pool.indexOf(must), 1);
  while (chosen.length < Math.min(want, keys.length) && pool.length) { const tot = pool.reduce((s, k) => s + TT[k].w, 0); let x = r() * tot, k = pool[0]; for (const q of pool) { x -= TT[q].w; if (x <= 0) { k = q; break; } } chosen.push(k); pool.splice(pool.indexOf(k), 1); }
  const extra = pool.length ? pool.sort((a, b) => TT[b].w - TT[a].w)[0] : null;
  const clues = chosen.map(k => Object.assign({ slot: k }, TT[k])), hintClue = extra ? Object.assign({ slot: extra }, TT[extra]) : null;
  const people = [target];
  /* 다른 공식 직원 2~4명(다른 분장) */
  const others = rshuffle(r, [...Array(10).keys()].filter(i => i !== plan.ci)).slice(0, Math.min(plan.crowd - 1, relax ? 2 : 2 + Math.floor(r() * 3)));
  for (const ci of others) people.push(spotStaff(ci, Math.floor(r() * 10)));
  /* 유사 인물: 단서를 하나만 빼고 모두 가진 사람 */
  const nearN = Math.min(plan.crowd - people.length, relax ? 2 + plan.round : 3 + plan.round);
  for (let i = 0; i < nearN; i++) people.push(spotNear(r, target, clues[i % clues.length], clues));
  /* 나머지: 일반 NPC(가끔 특별한 모자 · 겉옷) */
  const bag = rshuffle(r, [...Array(SPOT_NPCS.length).keys()]); let bi = 0;
  while (people.length < plan.crowd) {
    const p = spotNpc(r, bag[bi++ % bag.length]);
    if (r() < .22) { const h = rpick(r, SPOT_EXTRA_HATS().filter(Boolean)); const i = p.parts.findIndex(q => q.slot === 'hat'); if (i >= 0) p.parts[i] = h; else p.parts.push(h); }
    else if (r() < .15) { const t = rpick(r, SPOT_NPC_TOPS()); const i = p.parts.findIndex(q => q.slot === 'top'); p.parts[i] = t; }
    people.push(p);
  }
  /* 정답 유일성: 단서(+추가 힌트 단서)를 모두 가진 사람은 목표 한 명. 어긋나면 그 사람 부품을 바꿈 */
  const all = clues.concat(hintClue ? [hintClue] : []), tsig = spotSig(target);
  for (let pass = 0; pass < 4; pass++) {
    let bad = 0;
    for (const p of people) if (p !== target && (spotMatch(p, clues) || spotSig(p) === tsig)) { bad++; spotBreak(r, p, clues); }
    if (!bad) break;
  }
  return { target, people, clues, hintClue, reveal: rv, mode: plan.mode, plan };
}
function spotNear(r, target, drop, clues) {
  const ni = Math.floor(r() * SPOT_NPCS.length), p = spotNpc(r, ni, false), keep = clues.filter(c => c !== drop);
  p.near = drop.slot;
  for (const c of keep) {
    if (c.slot === 'hair') { p.hair = target.hair; continue; }
    const src = target.parts.find(q => q.key === c.key); if (!src) continue;
    const i = p.parts.findIndex(q => (q.slot === 'acc' ? 'acc:' + q.t : q.slot) === c.slot); if (i >= 0) p.parts[i] = src; else p.parts.push(src);
  }
  /* 빠진 단서는 확실히 다르게 */
  if (drop.slot === 'hair') { if (p.hair.key === target.hair.key) p.hair = rpick(r, SPOT_NPCS.filter(n => n[3].key !== target.hair.key))[3]; }
  else {
    const src = target.parts.find(q => q.key === drop.key), i = p.parts.findIndex(q => (q.slot === 'acc' ? 'acc:' + q.t : q.slot) === drop.slot);
    const alt = src && spotRecolor(r, src);
    if (alt && r() < .7) { if (i >= 0) p.parts[i] = alt; else p.parts.push(alt); }
    else if (i >= 0 && p.parts[i].key === drop.key) p.parts.splice(i, 1);
    const j = p.parts.findIndex(q => q.key === drop.key); if (j >= 0) p.parts.splice(j, 1);
    if (drop.slot === 'top' && !p.parts.some(q => q.slot === 'top')) p.parts.push(T_.suit(rpick(r, ['navy', 'gray', 'brown']), { lanyard: 1 }));
    if (drop.slot === 'bottom' && !p.parts.some(q => q.slot === 'bottom')) p.parts.push(B_.pants(rpick(r, ['navy', 'gray', 'brown'])));
  }
  /* 공식 직원의 상징 장식(별 머리핀 등)은 유사 인물도 단서에 있을 때만 */
  return p;
}
function spotBreak(r, p, clues) {
  /* 단서 하나를 확실히 다르게 */
  for (const c of rshuffle(r, clues)) {
    if (c.slot === 'hair') { if (p.kind === 'npc') { p.hair = rpick(r, SPOT_NPCS.filter(n => n[3].key !== p.hair.key))[3]; return; } continue; }
    const i = p.parts.findIndex(q => q.key === c.key); if (i < 0) continue;
    const alt = spotRecolor(r, p.parts[i]); if (alt) { p.parts[i] = alt; return; }
    if (p.kind === 'npc') { p.parts.splice(i, 1); if (c.slot === 'top') p.parts.push(T_.suit('gray')); return; }
  }
  if (p.kind === 'staff') { p.cos = (p.cos + 1) % 10; Object.assign(p, spotStaff(p.ci, p.cos), { uid: p.uid }); }
}

/* ---------- 배치: 걷는 사각형 안, 머리 · 상체가 가려지지 않는 간격 ---------- */
const SPOT_GAP = { dx: 30, dy: 46 };
const spotClash = (a, b) => Math.abs(a.x - b.x) < SPOT_GAP.dx && Math.abs(a.y - b.y) < SPOT_GAP.dy;
function spotPlace(r, people, walk) {
  const X0 = walk.x0 + 18, X1 = walk.x1 - 18, Y0 = walk.y0 + 4, Y1 = walk.y1 - 6, placed = [];
  for (const p of rshuffle(r, people)) {
    let ok = false;
    for (let k = 0; k < 400 && !ok; k++) {
      const x = X0 + r() * (X1 - X0), y = Y0 + r() * (Y1 - Y0);
      if (p.target) { const cx = (X0 + X1) / 2, cy = (Y0 + Y1) / 2; if (Math.abs(x - cx) < 70 && Math.abs(y - cy) < 50 && k < 300) continue; }
      if (placed.every(q => !spotClash({ x, y }, q))) { p.x = x; p.y = y; placed.push(p); ok = true; }
    }
    if (!ok) return false;
  }
  return true;
}
/* 목표가 클릭 가능한지: 얼굴 중심점을 덮는 앞사람이 없음 */
function spotFaceClear(people, t) {
  const fx = t.x, fy = t.y - 50;
  return people.every(p => p === t || p.y <= t.y || !(Math.abs(p.x - fx) < 20 && fy > p.y - 70 && fy < p.y));
}

const SPOT_TEXT = {
  title: '지력상사 인물 찾기', sub: '지부장 또는 지정된 직원을 찾아라!',
  cmd: '인파 속 지부장 또는 지정된 직원을 찾아 눌러라', hint: '인상착의 카드를 보고 딱 한 사람을 찾기 · 일반 5명(실수 1번까지) · 완화 3명(실수 2번까지)',
  boss: '오늘은 누가 숨어 있을까? 흠흠.',
  modeBoss: '지부장 찾기', modeEmp: '직원 찾기',
  foundStaff: [n => n + ' 발견!', n => josa(n, '을', '를') + ' 찾았습니다!', n => n + ' 발견 완료!'],
  foundBoss: ['지부장님, 찾았습니다!', '변장이 들켰습니다!', '퇴근길에 발각된 지부장!'],
  wrong: ['저 아닌데요?', '다른 사람을 찾으시는 것 같은데요?', '저는 그냥 퇴근하려는 건데요!', '지부장님은 저쪽에 계시지 않을까요?', '사람 잘못 보셨어요!', '저는 평범한 회사원입니다…'],
  chatter: ['퇴근 시간 아직인가?', '오늘 회의 너무 길었어.', '커피 한 잔 해야겠다.', '서류 어디에 뒀지?', '엘리베이터 언제 오지?', '지부장님 아직 계시나?', '오늘 저녁 뭐 먹지?', '보고서 다 썼다!', '내일 연차다…', '메일 하나만 더 보내고.', '주말까지 이틀!', '택배 왔나?', '야근은 싫어.', '점심 맛있었다.', '회의실 예약했어?', '오늘 날씨 좋네.'],
  win1: '지력상사 인물 찾기 완료!', win2: '모든 인물을 발견했습니다.',
  failMiss: '엉뚱한 사람을 지목했습니다.\n“저… 그 사람 아닌데요?”', timeUp: '인파 속으로 사라졌습니다.'
};

if (typeof module !== 'undefined') module.exports = { SPOT_CONFIG, SPOT_LOGIC, SPOT_COLORS, SPOT_CHARACTERS, SPOT_NPCS, SPOT_BOSS, SPOT_TEXT, SPOT_TOP, SPOT_HAT, spotLook, spotTraits, spotSig, spotRng, spotPlan, spotRound, spotPlace, spotFaceClear, spotClash, spotMatch, spotStaff, spotNpc, spotReveal, SPOT_GAP, josa, rshuffle };
