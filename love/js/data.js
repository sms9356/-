// 지력상사 오피스 로맨스 — 기본 데이터 (인물 · 장소 · 선물)
'use strict';

// 표정 키가 없는 인물은 왼쪽부터 차례로 대체한다.
const FACE_FALLBACK = {
  smile: ['smile'],
  happy: ['happy', 'joy', 'glad', 'warm', 'smile'],
  joy: ['joy', 'happy', 'warm', 'smile'],
  wink: ['wink', 'happy', 'warm', 'smile'],
  surprise: ['surprise', 'flustered', 'glad', 'smile'],
  think: ['think', 'focus', 'calm', 'smile'],
  focus: ['focus', 'work', 'think', 'calm', 'smile'],
  flustered: ['flustered', 'surprise', 'glad', 'warm', 'smile'],
  shy: ['flustered', 'warm', 'smile'],
  proud: ['proud', 'wink', 'happy', 'smile'],
  worry: ['worry', 'think', 'focus', 'calm', 'smile'],
  tired: ['tired', 'think', 'calm', 'smile'],
  warm: ['warm', 'joy', 'happy', 'smile'],
  calm: ['calm', 'smile'],
};

// 인물: h = 키(cm, 스탠딩 크기 비율), faces = 실제로 있는 표정 파일
const CHARS = {
  gpt: {
    name: '지피티', role: '지부장', age: 33, h: 185, color: '#2f4f8f',
    faces: ['smile', 'happy', 'focus', 'think', 'surprise', 'wink', 'flustered', 'worry', 'proud', 'tired'],
    cuts: ['doc', 'meeting', 'think', 'laptop', 'phone'], alts: [],
    tag: '퇴근을 모르는 완벽주의 지부장', love: 'americano', like: ['darkchoco'],
    profile: '분석적이고 책임감 강한 지력상사 지부장. 공석인 기획전략팀장직까지 겸하고 있다. 직원은 칼퇴시키고 본인은 남는다. 칭찬이 서툴러서 결재 도장으로 대신한다.',
    gift: { love: '아메리카노… 샷 추가까지. 제 취향을 정확히 분석했군요. 합격입니다.', like: '고맙습니다. 야근할 때 딱 좋겠네요.', ok: '마음은 잘 받겠습니다. 다음엔 제가 사죠.' },
  },
  meru: {
    name: '메루', role: '기획전략팀 사원 · 나의 사수', age: 26, h: 167, color: '#b0303f',
    faces: ['smile', 'happy', 'wink', 'surprise', 'think', 'focus', 'flustered', 'joy', 'work'],
    cuts: ['cg', 'tablet', 'hug', 'phone', 'coffee'], alts: [],
    tag: '아이디어가 넘치는 햇살 사수', love: 'strawlatte', like: ['honeybread', 'macaron'],
    profile: '밝고 적극적인 기획전략팀 2년 차. 신입의 사수를 자청했다. 아이디어 노트를 늘 들고 다니고, 빨간 리본은 행운의 부적이라고.',
    gift: { love: '딸기라떼?! 꺄, 어떻게 알았어요? 오늘 기획안 세 개는 더 쓰겠다!', like: '와, 달달한 거! 당 떨어질 때 최고죠. 고마워요!', ok: '챙겨 주는 거예요? 후배가 사수를 챙기네, 기특해라.' },
  },
  singyu: {
    name: '싱유', role: '재무팀 사원', age: 27, h: 170, color: '#3a3f9a',
    faces: ['smile', 'happy', 'focus', 'surprise', 'think', 'wink', 'joy', 'flustered'],
    cuts: ['cg', 'hold', 'desk', 'idea', 'tablet', 'coffee', 'phone'], alts: ['cross', 'open', 'cafe'],
    tag: '1원도 놓치지 않는 재무팀의 음표', love: 'darkchoco', like: ['herbtea', 'americano'],
    profile: '숫자에 강하고 차분한 재무팀 사원. 영수증 반려의 여왕이지만, 퇴근 후에는 피아노 앞에 앉는다. 머리의 음표 클립이 힌트.',
    gift: { love: '카카오 72퍼센트… 정확히 제가 먹는 함량이에요. 이건 반려할 수가 없네요.', like: '감사해요. 결산 시즌에 큰 힘이 되겠어요.', ok: '고마워요. 영수증은… 농담이에요.' },
  },
  byeong: {
    name: '김병살', role: '마케팅팀 사원', age: 25, h: 165, color: '#8a4fd0',
    faces: ['smile', 'happy', 'focus', 'surprise', 'think', 'proud', 'flustered', 'joy', 'tired'],
    cuts: ['cg'], alts: ['laptop', 'phone', 'coffee', 'cross', 'hold', 'sit'],
    tag: '직구만 던지는 트렌드 헌터', love: 'energy', like: ['americano'],
    profile: '아이디어와 추진력의 마케터. 말은 직구, 신발은 워커. 야구광 아버지가 지어 준 이름에 대해서는 먼저 묻지 않는 게 좋다.',
    gift: { love: '오, 에너지드링크. 센스 뭐야? 오늘 카피 스무 개 뽑는다.', like: '땡큐. 카페인은 언제나 환영.', ok: '뭐야, 뇌물? …받긴 받을게.' },
  },
  itwo: {
    name: '이투', role: '인사팀 사원', age: 26, h: 165, color: '#a33a3a',
    faces: ['smile', 'happy', 'surprise', 'think', 'flustered', 'worry', 'tired', 'proud', 'wink'],
    cuts: [], alts: [],
    tag: '마음을 읽는 인사팀의 상담사', love: 'herbtea', like: ['yujatea', 'macaron'],
    profile: '공감력과 세심함의 인사팀 사원. 누구의 고민이든 들어 주지만, 자기 이야기는 좀처럼 하지 않는다. 수습사원 면담 담당.',
    gift: { love: '캐모마일이네요. 제 책상 서랍에 있는 거랑 같은 거… 관찰력이 좋으시네요, 후훗.', like: '따뜻한 거 좋아해요. 고마워요.', ok: '어머, 저 챙겨 주시는 거예요? 면담 점수에 반영할게요. 농담이에요.' },
  },
  quokka: {
    name: '김쿼카', role: 'IT팀 사원', age: 24, h: 164, color: '#4a6fd8',
    faces: ['smile', 'happy', 'wink', 'think', 'surprise', 'flustered', 'focus', 'joy', 'tired'],
    cuts: ['cg', 'laptop', 'tablet', 'cheer', 'back'], alts: [],
    bust: { casual: 'nh', party: 'nh' },   // 사복·파티 옷에서는 헤드셋을 벗은 초상화(e_nh_*)를 쓴다
    tag: '전산실에 사는 고양이 귀 해결사', love: 'jelly', like: ['energy'],
    profile: '고양이 귀 헤드셋이 트레이드마크인 IT팀 막내. "껐다 켜 보셨어요?"가 입버릇. 밤에는 길드 마스터로 변신한다.',
    gift: { love: '헉, 젤리! 그것도 콜라맛! 이거 서버실 금지 품목인데… 몰래 먹을게요, 히히.', like: '오, 버프 아이템이다. 감사합니다!', ok: '오? 주시는 거예요? 인벤토리에 저장~' },
  },
  ramu: {
    name: '라무', role: '영업팀 사원', age: 24, h: 167, color: '#c78a2a',
    faces: ['smile', 'happy', 'wink', 'focus', 'surprise', 'think'],
    cuts: ['eye'], alts: [],
    tag: '거래처를 녹이는 곰돌이 영업왕', love: 'honeybread', like: ['strawlatte', 'jelly'],
    profile: '밝은 에너지로 팀 분위기를 이끄는 영업팀 사원. 곰돌이 텀블러에는 꿀차가 들어 있다. 웃는 얼굴 뒤에 책임감이 단단하다.',
    gift: { love: '허니브레드다아! 저 꿀 들어간 건 다 좋아하거든요. 반 나눠 먹어요, 우리!', like: '우와, 달콤한 거! 외근 가방에 넣어 둘게요.', ok: '헤헤, 고마워요. 저도 다음에 꼭 사 올게요!' },
  },
  mok: {
    name: '목추리', role: '운영팀 사원', age: 24, h: 160, color: '#e0862a',
    faces: ['smile', 'happy', 'wink', 'surprise', 'focus', 'joy'],
    cuts: ['cg', 'face'], alts: [],
    tag: '회사 행사의 살아 있는 폭죽', love: 'macaron', like: ['strawlatte', 'jelly'],
    profile: '운영팀의 분위기 메이커. 일정·행사·현장 대응 담당. 카페와 디저트, 팀 회식을 사랑한다. "작은 일도 즐겁게, 함께!"',
    gift: { love: '마카롱!! 그것도 피스타치오!! 오늘부터 우리 베프예요, 아니 그 이상이에요!', like: '꺄, 디저트다! 사진 먼저 찍어도 돼요?', ok: '오오, 선물? 신난다! 잘 먹을게요!' },
  },
  aryeon: {
    name: '한아련', role: '디자인팀 사원', age: 25, h: 165, color: '#3c3c46',
    faces: ['smile', 'happy', 'surprise', 'think', 'flustered', 'worry', 'tired', 'proud', 'wink'],
    cuts: [], alts: [],
    tag: '1픽셀도 양보 없는 시크한 디자이너', love: 'milktea', like: ['darkchoco', 'americano'],
    profile: '디테일과 감각의 디자인팀 사원. 자간 1포인트에 목숨을 건다. 차가워 보이지만 스케치북에는 회사 사람들이 따뜻하게 그려져 있다.',
    gift: { love: '…밀크티. 당도 30퍼센트. 어떻게 안 거야. …고마워. 진짜로.', like: '흥, 센스는 나쁘지 않네. 받을게.', ok: '갑자기 뭐야. …둘 데 없으면 내가 받아 주지 뭐.' },
  },
  mona: {
    name: '모나양', role: '총무팀 사원', age: 24, h: 163, color: '#d8788a',
    faces: ['smile', 'happy', 'surprise', 'think', 'flustered', 'worry', 'tired', 'proud', 'wink'],
    cuts: [], alts: [],
    tag: '포스트잇으로 말하는 탕비실 요정', love: 'yujatea', like: ['herbtea', 'macaron'],
    profile: '꼼꼼하고 배려 깊은 총무팀 사원. 비품과 화분과 사람을 조용히 챙긴다. 말보다 포스트잇 메모가 먼저 나가는 수줍은 성격.',
    gift: { love: '유, 유자차… 제가 좋아하는 거예요. 누가 저를 챙겨 준 건 처음이라… 감사합니다.', like: '따뜻한 거네요. 아껴 마실게요.', ok: '저, 저한테요? 감사합니다… 메모지에 적어 둘게요.' },
  },
};
const CHAR_IDS = Object.keys(CHARS);

// 선물: p = 편의점 값(원). 편의점은 날마다 여섯 가지를 들여놓는다
const ITEMS = {
  americano: { name: '아이스 아메리카노', icon: '🧊', p: 2000 },
  strawlatte: { name: '딸기라떼', icon: '🍓', p: 3500 },
  darkchoco: { name: '다크초콜릿', icon: '🍫', p: 2500 },
  energy: { name: '에너지드링크', icon: '⚡', p: 2000 },
  herbtea: { name: '캐모마일 티', icon: '🌼', p: 3000 },
  jelly: { name: '콜라맛 젤리', icon: '🍬', p: 1500 },
  honeybread: { name: '허니브레드', icon: '🍯', p: 3500 },
  macaron: { name: '마카롱', icon: '🧁', p: 4000 },
  milktea: { name: '밀크티', icon: '🧋', p: 3500 },
  yujatea: { name: '유자차', icon: '🍋', p: 3000 },
};
// 선물이 아닌 편의점 물건
const GOODS = {
  ribbon: { name: '포장 리본', icon: '🎀', p: 1000, desc: '다음 선물의 호감도 +2' },
  capsule: { name: '행운 캡슐', icon: '🎰', p: 1200, desc: '간식 하나가 무작위로' },
};

// 장소: floor = 지도에서 묶이는 층, slots = 갈 수 있는 시간대(0 점심, 1 퇴근 후)
const LOCS = {
  rooftop: { name: '옥상 정원', floor: 'RF', slots: [0, 1], desc: '바람이 잘 드는 사내 쉼터' },
  studio: { name: '디자인실', floor: '7F', slots: [0, 1], desc: '무드보드와 타블렛의 방' },
  server: { name: '전산실', floor: '7F', slots: [0, 1], desc: '서버 불빛이 깜빡이는 곳' },
  chief: { name: '지부장실', floor: '7F', slots: [0, 1], desc: '결재 서류가 쌓이는 방' },
  office: { name: '사무실', floor: '5F', slots: [0, 1], desc: '기획·재무·영업이 모인 층' },
  meeting: { name: '회의실', floor: '5F', slots: [0, 1], desc: '결재와 면담이 오가는 방' },
  pantry: { name: '탕비실', floor: '5F', slots: [0, 1], desc: '커피 향과 포스트잇' },
  copy: { name: '복사실', floor: '5F', slots: [0, 1], desc: '용지 걸림이 일상인 곳' },
  cafeteria: { name: '구내식당', floor: '2F', slots: [0], desc: '오늘의 메뉴는 제육볶음' },
  stairs: { name: '비상계단', floor: '2F', slots: [0, 1], desc: '혼자 있고 싶을 때' },
  lobby: { name: '1층 로비', floor: '1F', slots: [0, 1], desc: '지력상사의 얼굴' },
  cafe: { name: '로비 카페', floor: '1F', slots: [0, 1], desc: '사원증 할인 10%' },
  park: { name: '회사 앞 공원', floor: '밖', slots: [0], desc: '점심 산책 코스' },
  store: { name: '편의점', floor: '밖', slots: [0, 1], desc: '회사 앞 24시' },
  street: { name: '퇴근길', floor: '밖', slots: [1], desc: '가로수가 늘어선 거리' },
  river: { name: '한강공원', floor: '밖', slots: [1], desc: '퇴근 후의 강바람' },
  bar: { name: '재즈 바', floor: '밖', slots: [1], desc: '피아노가 있는 지하 바' },
  pocha: { name: '포장마차', floor: '밖', slots: [1], desc: '어묵 국물과 속 얘기' },
};
const FLOORS = ['RF', '7F', '5F', '2F', '1F', '밖'];

// 인물별 이벤트 위치(순서대로 1·2·3화)와 평소 머무는 곳 [점심, 퇴근 후]
const ROUTE = {
  gpt: { ev: [['meeting', 0], ['office', 1], ['rooftop', 1]], idle: ['chief', 'chief'] },
  meru: { ev: [['cafe', 0], ['office', 1], ['street', 1]], idle: ['cafeteria', 'cafe'] },
  singyu: { ev: [['office', 0], ['bar', 1], ['river', 1]], idle: ['cafe', 'office'] },
  byeong: { ev: [['rooftop', 0], ['store', 1], ['river', 1]], idle: ['rooftop', 'pocha'] },
  itwo: { ev: [['meeting', 0], ['pantry', 1], ['rooftop', 1]], idle: ['lobby', 'meeting'] },
  quokka: { ev: [['server', 0], ['server', 1], ['store', 1]], idle: ['server', 'server'] },
  ramu: { ev: [['cafeteria', 0], ['lobby', 1], ['street', 1]], idle: ['cafeteria', 'lobby'] },
  mok: { ev: [['lobby', 0], ['cafeteria', 0], ['river', 1]], idle: ['park', 'lobby'] },
  aryeon: { ev: [['studio', 0], ['studio', 1], ['rooftop', 1]], idle: ['studio', 'stairs'] },
  mona: { ev: [['pantry', 0], ['pantry', 1], ['street', 1]], idle: ['copy', 'pantry'] },
};

// 호감도 기준: 2화·3화 해금, 고백 가능
const NEED = { ev2: 10, ev3: 24, end: 40 };
const DAY_NAMES = ['월요일', '화요일', '수요일', '목요일', '금요일'];
const SLOT_NAMES = ['점심시간', '퇴근 후'];
const MONEY = { start: 10000, daily: 3000, overtime: 5000, pay: 12000, cafe: 1500, gacha: 2000 };
const TOTAL_DAYS = 15;

// 옷차림(전신 그림 a_<이름>.webp): sport = 야유회 운동복, party = 창립기념일 파티 옷, casual = 퇴근 후 사복
// 아래 두 표는 tools/outfit_anchors.py 가 그림 파일을 보고 다시 써넣는다 (직접 고치지 말 것)
// OUTFIT_ANCH: 옷차림별 머리 위치 [얼굴 중심 x, 머리 꼭대기, 눈높이, 턱, 머리 너비] (그림 높이의 %). 소품·감정 연출이 여기에 붙는다
// <outfits>
const OUTFITS = { gpt: ['casual', 'party'], meru: ['casual', 'party', 'sport'], singyu: ['casual', 'party', 'sport'], byeong: ['casual', 'party', 'sport'], itwo: ['casual', 'party', 'sport'], quokka: ['casual', 'party', 'sport'], ramu: ['casual', 'party', 'sport'], mok: ['casual', 'party', 'sport'], aryeon: ['casual', 'party', 'sport'], mona: ['casual', 'party', 'sport'] };
const OUTFIT_ANCH = {
  'gpt/casual': [-0.3, 0.4, 8.5, 13.3, 13.0],
  'gpt/party': [-0.1, 0.3, 8.3, 13.0, 13.0],
  'meru/casual': [0.2, 0.8, 9.4, 13.0, 12.7],
  'meru/party': [0.0, 0.7, 9.5, 13.1, 13.0],
  'meru/sport': [0.0, 0.8, 9.8, 13.4, 13.3],
  'singyu/casual': [-0.5, 0.9, 10.3, 13.9, 13.3],
  'singyu/party': [-1.6, 0.7, 9.9, 13.5, 13.0],
  'singyu/sport': [-0.8, 0.6, 10.4, 14.2, 13.8],
  'byeong/casual': [1.0, 0.6, 9.0, 13.2, 14.5],
  'byeong/party': [0.6, 0.7, 9.1, 13.3, 14.5],
  'byeong/sport': [0.4, 0.8, 9.5, 13.9, 15.1],
  'itwo/casual': [-0.4, 0.7, 10.0, 14.2, 13.0],
  'itwo/party': [-0.4, 0.6, 9.6, 13.6, 12.5],
  'itwo/sport': [-0.2, 0.5, 9.8, 14.0, 13.0],
  'quokka/casual': [-0.6, 3.6, 12.4, 17.1, 16.8],
  'quokka/party': [-0.6, 3.7, 12.5, 17.3, 17.1],
  'quokka/sport': [-0.4, 3.4, 11.5, 15.9, 15.6],
  'ramu/casual': [-0.0, 2.7, 11.7, 15.7, 14.7],
  'ramu/party': [0.4, 2.5, 11.5, 15.5, 14.7],
  'ramu/sport': [-0.3, 2.6, 11.8, 15.8, 15.0],
  'mok/casual': [-0.2, 2.0, 10.3, 15.6, 17.3],
  'mok/party': [-0.2, 1.6, 9.8, 15.1, 17.0],
  'mok/sport': [-0.1, 2.1, 9.8, 14.8, 16.1],
  'aryeon/casual': [0.2, 2.1, 11.1, 16.1, 13.0],
  'aryeon/party': [0.0, 2.1, 11.1, 16.1, 13.0],
  'aryeon/sport': [0.0, 2.1, 11.1, 16.1, 13.0],
  'mona/casual': [-0.4, 1.6, 11.2, 16.4, 18.3],
  'mona/party': [-1.1, 1.6, 11.2, 16.4, 18.3],
  'mona/sport': [-1.2, 1.5, 11.1, 16.3, 18.3],
};
// </outfits>
for (const id in CHARS) CHARS[id].outfits = OUTFITS[id] || [];

// 그림으로 된 배경(img/bg/<장소>_<시간>.webp)과 히든 일러스트(img/cg/<이름>.webp) 목록.
// tools/bgs.py 가 src_sheets/bg 폴더를 보고 다시 써넣는다 (직접 고치지 말 것). 그림이 없는 장소는 bg.js 의 SVG 배경을 쓴다
// <bgimg>
const BG_IMG = { amuse: ['day', 'eve'], aquarium: ['day'], bar: ['night'], bookstore: ['day'], busstop: ['day', 'night'], cafe: ['day'], cafeteria: ['day'], chief: ['day', 'night'], cinema: ['day'], copy: ['day'], downtown: ['day', 'eve'], elevator: ['day'], hall: ['day', 'night'], home: ['day', 'night'], lobby: ['day', 'night'], meeting: ['day'], office: ['day', 'night'], pantry: ['day', 'night'], park: ['day', 'eve'], pcbang: ['day'], pocha: ['eve', 'night'], pub: ['night'], river: ['eve', 'night'], rooftop: ['day', 'eve', 'night'], server: ['day', 'night'], stairs: ['day', 'night'], store: ['night'], street: ['eve', 'night'], studio: ['day', 'night'] };
const CG_IMG = ['flower', 'ill_aryeon3', 'ill_byeong3', 'ill_fin', 'ill_fri1', 'ill_fri2', 'ill_gpt3', 'ill_hands', 'ill_itwo3', 'ill_meru3', 'ill_mok3', 'ill_mona3', 'ill_pro', 'ill_quokka3', 'ill_ramu3', 'ill_rnd1', 'ill_rnd4', 'ill_rnd7', 'ill_singyu3', 'nightview', 'rest'];
// </bgimg>

// ───────── 주말 ─────────
// 토요일에 갈 수 있는 곳
const WLOCS = {
  amuse: { name: '놀이공원', area: '나들이', desc: '관람차와 회전목마' },
  aquarium: { name: '수족관', area: '나들이', desc: '가오리가 지나가는 푸른 수조' },
  cinema: { name: '영화관', area: '나들이', desc: '팝콘 냄새가 나는 로비' },
  downtown: { name: '번화가', area: '거리', desc: '카페와 소품 가게 골목' },
  bookstore: { name: '서점', area: '거리', desc: '사다리가 있는 큰 서점' },
  pcbang: { name: 'PC방', area: '거리', desc: '키보드 불빛이 번쩍이는 곳' },
  park: { name: '공원', area: '산책', desc: '벚꽃이 한창인 산책로' },
  river: { name: '한강공원', area: '산책', desc: '강바람과 돗자리' },
};
// 인물별 [1주차 토요일, 2주차 토요일] 에 있는 곳: [장소, 0 = 낮 · 1 = 저녁]. 장면은 <id>_w1, <id>_w2 (story_w.js)
const WEEKEND = {
  gpt: [['park', 0], ['bookstore', 1]], meru: [['downtown', 0], ['amuse', 1]], singyu: [['bookstore', 0], ['cinema', 1]],
  byeong: [['river', 1], ['downtown', 0]], itwo: [['park', 1], ['aquarium', 0]], quokka: [['downtown', 1], ['pcbang', 0]],
  ramu: [['amuse', 0], ['downtown', 1]], mok: [['amuse', 1], ['park', 0]], aryeon: [['aquarium', 0], ['bookstore', 0]], mona: [['bookstore', 1], ['aquarium', 1]],
};
// 토요일 아침 휴대폰에서 보이는 상태 메시지 (어디에 있을지 알려 주는 단서)
const WEEKEND_SAY = {
  gpt: ['주말 일정: 10시 공원, 휴식(계획 중)', '저녁에 서점. 참고 도서 구입'], meru: ['번화가 소품 가게 털러 간다!!', '오늘 저녁은 놀이공원 야간 개장♪'],
  singyu: ['낮에 서점. 악보 코너.', '저녁 7시 영화 예매 완료.'], byeong: ['저녁에 한강. 글러브 챙김', '낮에 번화가 시장 조사. 놀러 가는 거 아님'],
  itwo: ['해 질 때쯤 공원 산책해요', '낮에 수족관. 조용한 곳이 좋아서요'], quokka: ['저녁에 번화가 굿즈샵 오픈런(2회차)', '낮 PC방. 길드 정기 레이드'],
  ramu: ['놀이공원! 낮에! 츄러스!', '저녁에 번화가 빵집 신메뉴 나오는 날이에요!'], mok: ['놀이공원 야간 퍼레이드 답사 갑니다!', '낮에 공원에서 돗자리 폅니다! 오실 분!'],
  aryeon: ['낮. 수족관. 색 보러.', '낮. 서점. 방해 금지.'], mona: ['저, 저녁에 서점에… 갈지도 몰라요', '저녁에 수족관… 해파리가 보고 싶어서요'],
};
// 히든 컷: bg·time = 사진의 배경, cap = 사진 아래 손글씨, at = 배경에서 보여 줄 자리. img/cg/<이름>.webp 가 있으면 그 그림을 대신 쓴다
const HIDDEN = {
  gpt: { bg: 'bookstore', time: 'eve', cap: '요리책 서가 앞의 지부장님 — 표정은 품의서를 볼 때와 같았다' },
  meru: { bg: 'amuse', time: 'eve', cap: '관람차 불이 켜지던 순간 — "후배님, 저기 봐!"' },
  singyu: { bg: 'cinema', time: 'day', cap: '팝콘은 반반, 계산은 정확히 — 영화보다 옆자리가 기억난다' },
  byeong: { bg: 'downtown', time: 'day', cap: '"시장 조사야." 손에는 크레페 — 직구가 빗나간 날' },
  itwo: { bg: 'aquarium', time: 'day', cap: '가오리가 지나갈 때, 듣는 사람이 처음으로 먼저 웃었다' },
  quokka: { bg: 'pcbang', time: 'day', cap: '헤드셋 없이 클리어 — 오늘의 MVP는 옆자리 파티원' },
  ramu: { bg: 'downtown', time: 'eve', cap: '갓 나온 꿀빵 반쪽 — "큰 쪽이 {name} 씨 거예요!"' },
  mok: { bg: 'park', time: 'day', cap: '벚꽃 돗자리 1호 손님 — 폭죽 없이도 시끄럽고 좋았다' },
  aryeon: { bg: 'bookstore', time: 'day', cap: '"방해 금지"라더니 옆자리를 비워 뒀다 — 여백은 일부러 두는 거라고' },
  mona: { bg: 'aquarium', time: 'eve', cap: '해파리 수조 앞 — 포스트잇 없이 건넨 첫 번째 "같이 봐요"' },
  flower: { bg: 'home', time: 'day', at: '36% 42%', cap: '여섯 번 물을 준 아침 — 이름 모를 화분이 먼저 꽃을 피웠다' },
  rest: { bg: 'home', time: 'night', cap: '아무 데도 안 나간 토요일 — 떡볶이와 예능, 이것도 훌륭한 주말' },
  nightview: { bg: 'home', time: 'night', at: '50% 30%', cap: '우리 집 창밖 — 저기 불 켜진 층이, 내일 내가 갈 곳이다' },
};

// ───────── 컷신 일러스트 ─────────
// 대본의 @ill <이름> 이 img/cg/ill_<이름>.webp 를 영화 화면처럼 띄운다. t = 앨범에 적히는 제목, who = 관련 인물
const STILLS = {
  pro: { t: '첫 출근' }, fri1: { t: '환영 회식' }, fri2: { t: '한강 야유회' }, fin: { t: '스무 번째 창립기념일' }, hands: { t: '마음 결재, 승인' },
  rnd1: { t: '4층과 5층 사이' }, rnd4: { t: '우산 하나, 세 사람' }, rnd7: { t: '리허설' },
  gpt3: { t: '처음 해 보는 정시 퇴근', who: 'gpt' }, meru3: { t: '벚꽃 퇴근길', who: 'meru' }, singyu3: { t: '계산이 안 되는 것', who: 'singyu' },
  byeong3: { t: '한강의 캐치볼', who: 'byeong' }, itwo3: { t: '상담 신청서', who: 'itwo' }, quokka3: { t: '방패 없는 날', who: 'quokka' },
  ramu3: { t: '꿀차 한 모금', who: 'ramu' }, mok3: { t: '파티가 끝난 뒤', who: 'mok' }, aryeon3: { t: '움직이지 마', who: 'aryeon' }, mona3: { t: '포스트잇 없는 퇴근길', who: 'mona' },
};

// ───────── 하루 네 번의 선택 (8차) ─────────
// 아침(출근 전) → 점심 → 퇴근 → 저녁(회사 밖). 아침·저녁은 누가 나올지 확률로 정해진다
// 아침에 갈 수 있는 곳: who = 마주칠 수 있는 사람과 확률(%). 대사는 AM_SAY['<인물>.<장소>'] = '표정|대사'
const AM_SPOTS = {
  store: { name: '편의점 들르기', ic: '🏪', desc: '선물할 간식을 산다', who: {} },
  cafe: { name: '로비 카페 모닝커피', ic: '☕', desc: '커피 1,500원 · 마주치면 한 잔 더 건넨다', who: { meru: 35, singyu: 30, mok: 25, itwo: 15 } },
  office: { name: '일찍 출근하기', ic: '🏢', desc: '업무 +2 · 조용한 사무실', who: { gpt: 65, mona: 30, aryeon: 20, quokka: 15 } },
  park: { name: '공원 한 바퀴', ic: '🌳', desc: '돈이 들지 않는 아침 산책', who: { ramu: 30, byeong: 25, itwo: 25, mona: 20 } },
};
const AM_SAY = {
  'meru.cafe': 'happy|어, 후배님! 모닝커피 동지네! …내 것까지 샀어요? 오늘 기획안은 후배님한테 바친다!',
  'singyu.cafe': 'smile|…제 것까지요? 2,000원은 장부에 적어 둘게요. 갚는다는 뜻이에요. 고마워요.',
  'mok.cafe': 'joy|꺄, 아침부터 커피 선물! 오늘 하루 운세 최고! 라떼 아트 사진 찍고 마실게요!',
  'itwo.cafe': 'happy|어머, 저한테요? 아침에 누가 뭘 건네주는 건 오랜만이에요. 잘 마실게요.',
  'gpt.office': 'surprise|…{name} 사원. 8시 10분입니다. 일찍 오는 건 평가 항목이 아닙니다. 다만, 보기 좋군요.',
  'mona.office': 'flustered|아, 안녕하세요…! 화분 물 주는 시간이라… 5층 창가 애들은 아침에 줘야 하거든요.',
  'aryeon.office': 'think|…일찍이네. 아침 빛이 색 보기 제일 좋아서 왔어. 방해만 안 하면 옆에 있어도 돼.',
  'quokka.office': 'tired|어… 벌써 아침이에요? 서버 점검하다가… 저 퇴근을 안 한 것 같아요. 비밀이에요.',
  'ramu.park': 'happy|어! {name} 씨도 아침 러닝이에요? 저 세 바퀴째예요! 같이 한 바퀴만 더 돌아요!',
  'byeong.park': 'proud|뭐야, 신입. 아침부터 걷고. …나? 스윙 연습. 출근 전에 스무 번은 휘둘러야 머리가 돌아.',
  'itwo.park': 'smile|좋은 아침이에요. 출근 전에 10분만 걸어도 하루가 달라져요. 같이 저 벤치까지만 갈까요?',
  'mona.park': 'surprise|앗…! 고, 고양이 밥 주고 있었어요. 이름은 「결재」예요. 서류 위에 자꾸 앉아서요…',
};

// 퇴근 뒤 저녁에 갈 수 있는 곳(회사 밖). time = 배경 시간대
const ELOCS = {
  downtown: { name: '번화가', area: '거리', time: 'eve', desc: '소품 가게와 캡슐 뽑기' },
  bookstore: { name: '서점', area: '거리', time: 'eve', desc: '혼자 가면 업무 책을 읽는다' },
  cinema: { name: '영화관', area: '거리', time: 'night', desc: '심야 상영 전의 조용한 로비' },
  pcbang: { name: 'PC방', area: '거리', time: 'night', desc: '퇴근한 직장인들의 2차 출근지' },
  park: { name: '공원', area: '산책', time: 'eve', desc: '해 질 녘 산책로' },
  river: { name: '한강공원', area: '산책', time: 'night', desc: '강바람과 야경' },
  store: { name: '편의점', area: '산책', time: 'night', desc: '물건을 살 수 있다' },
  pocha: { name: '포장마차', area: '한잔', time: 'night', desc: '어묵 국물과 속 얘기' },
  bar: { name: '재즈 바', area: '한잔', time: 'night', desc: '피아노가 있는 지하 바' },
};
// 취미와 저녁에 나타나는 곳: h = 수첩에 적히는 취미, main = 취미 장면(<id>_h)이 열리는 곳, at = 장소별 확률(%)
// say = 다른 곳에서 마주쳤을 때 한마디, again = 취미 장면을 본 뒤 main 에서 다시 만났을 때 ('표정|대사')
const HOBBY = {
  gpt: { h: '요리책 모으기 · 퇴근 후 혼자 하는 요리 연습', main: 'bookstore', at: { bookstore: 36, store: 16, river: 10 },
    say: { store: 'flustered|…야근 간식이 아닙니다. 계란입니다. 오늘은 달걀말이에 재도전할 예정이라.', river: 'think|걷는 중입니다. 하루 7천 보. 계획표에 「산책」이라고 적어 놨더니 안 지키면 찜찜해서요.' },
    again: ['smile|또 뵙는군요. 오늘은 「국물 요리의 기초」입니다. 육수에도 근거가 필요하더군요.', 'think|지난번 달걀말이는… 모양이 품의서 같았습니다. 네모나고 딱딱했습니다.', 'happy|{name} 사원이 고른 책이라면 믿고 사겠습니다. 이번 주 실습 과제로 하죠.'] },
  meru: { h: '소품·문구 수집 · 인생네컷 찍기', main: 'downtown', at: { downtown: 40, cinema: 16, park: 10 },
    say: { cinema: 'happy|후배님도 영화? 나 팝콘은 캐러멜 반, 어니언 반이에요. 이건 양보 못 해!', park: 'think|아이디어가 막히면 걸어요. 걸으면 다리가 생각을 대신 해 주거든.' },
    again: ['joy|후배님! 이 스티커 봐요. 「회의는 짧게」래. 지부장님 결재판에 몰래 붙일까?', 'wink|오늘은 네컷 사진 찍는 날! 포즈는 내가 정해요. 1번, 보고서 들고 절규.', 'happy|이 메모지는 후배님 거. 사수가 사 주는 거니까 아이디어 열 개는 적어 와요!'] },
  singyu: { h: '재즈 피아노 · 악보 수집', main: 'bar', at: { bar: 40, bookstore: 18, cinema: 10 },
    say: { bookstore: 'smile|악보 코너예요. 이 곡은 왼손이 어려워서… 아, 계산 얘기가 아니라 박자 얘기예요.', cinema: 'think|음악 영화예요. 사운드트랙을 미리 들어 왔는데, 예습이 과했나 봐요. 결말을 알 것 같아요.' },
    again: ['happy|오늘 신청곡 받을게요. …영수증은 필요 없어요.', 'wink|틀린 음이 하나 있었는데, 들었어요? 못 들었다면 그건 재즈예요.', 'smile|낮에는 숫자를 맞추고 밤에는 박자를 맞춰요. 맞추는 걸 좋아하나 봐요, 저.'] },
  byeong: { h: '야구 (배팅 연습 · 캐치볼) · 포장마차 혼술', main: 'pocha', at: { pocha: 38, river: 22, pcbang: 8 },
    say: { river: 'proud|글러브 두 개 들고 다니는 이유? 받아 줄 사람이 언제 나타날지 모르니까.', pcbang: 'flustered|…야구 게임이야. 시장 조사. 요즘 애들이 뭘 하는지 알아야 카피를 쓰지.' },
    again: ['smile|왔어? 앉아. 오늘 어묵은 내가 산다. 대신 카피 세 개만 들어 줘.', 'think|오늘 시안 까였어. …괜찮아. 병살 쳐도 다음 타석은 와.', 'happy|너 국물 리필하는 타이밍 좋더라. 그런 게 센스야.'] },
  itwo: { h: '저녁 산책 · 차 마시기 · 에세이 읽기', main: 'park', at: { park: 38, bookstore: 20, river: 10 },
    say: { bookstore: 'smile|에세이 코너예요. 남의 이야기를 종일 듣고 나면, 글로 쓴 남의 이야기가 읽고 싶어져요. 이상하죠.', river: 'happy|강까지 걸어왔네요. 오늘은 들을 이야기가 많았거든요. 물소리로 씻는 중이에요.' },
    again: ['happy|오늘도 걷네요, 우리. 이쯤 되면 산책 동호회예요. 회원은 둘.', 'wink|오늘 제 얘기 차례죠? …음, 점심에 먹은 김치찌개가 맛있었어요. 됐죠?', 'smile|보온병에 캐모마일 넣어 왔어요. 컵이 하나라, 뚜껑은 {name} 씨가 써요.'] },
  quokka: { h: '온라인 게임 (길드 마스터) · 굿즈 수집', main: 'pcbang', at: { pcbang: 44, store: 16, downtown: 12 },
    say: { store: 'happy|레이드 전 보급이에요! 컵라면, 젤리, 그리고 젤리. 젤리는 물약이에요.', downtown: 'joy|굿즈샵 신상 입고 날이에요! 한정판은 속도전이라… 같이 뛰어 주실래요?' },
    again: ['joy|{name} 님! 옆자리 비워 놨어요. 오늘은 힐러 해 주세요, 제가 지켜 드릴게요!', 'wink|방금 보스 잡았어요. 공략법이요? 껐다 켜는 건 안 통하더라고요.', 'happy|길드원들이 {name} 님 누구냐고 물어봐요. 「회사 동료」라고 했는데… 다들 안 믿어요.'] },
  ramu: { h: '빵집 순례 · 저녁 러닝', main: 'downtown', at: { downtown: 34, river: 24, park: 12 },
    say: { river: 'happy|러닝 중이에요! 5킬로 뛰면 빵 하나가 0칼로리가 되거든요. 영업팀 계산법이에요!', park: 'smile|오늘은 걷기만 해요. 거래처에서 꿀떡을 받아서… 뛰면 흔들리니까요.' },
    again: ['happy|오늘 빵 나오는 시간은 7시 10분! 저 이 동네 빵 시간표 다 외워요!', 'wink|반 나눠 먹어요. 큰 쪽은 {name} 씨 거. 영업은 양보에서 시작하거든요.', 'joy|이 집 사장님이 저 보고 「꿀빵 총각… 아니 아가씨 왔네」 하세요. 단골의 품격이죠!'] },
  mok: { h: '맛집·카페 탐방 · 사진 · 노래방', main: 'downtown', at: { downtown: 36, pocha: 20, cinema: 12 },
    say: { pocha: 'joy|회식 답사예요! 다음 달 회식 후보지! …라는 건 핑계고 떡볶이가 먹고 싶었어요!', cinema: 'happy|영화 끝나고 엔딩 크레딧 끝까지 보는 파예요! 이름 하나하나가 다 행사 스태프잖아요!' },
    again: ['joy|여기요, 여기! 오늘의 디저트는 크림 붕어빵! 사진 먼저! 하나, 둘!', 'wink|노래방 30분만 갈래요? 제 18번은 사가(社歌)예요. 농담 아니에요.', 'happy|{name} 씨랑 오면 줄 서는 시간이 안 지루해요. 이게 제일 큰 칭찬이에요!'] },
  aryeon: { h: '야경 스케치 · 전시 도록 모으기', main: 'river', at: { river: 36, bookstore: 20, bar: 10 },
    say: { bookstore: 'think|도록 코너. …이건 인쇄가 잘 나왔네. 종이 냄새 맡는 거 아니야. 맡는 거 맞아.', bar: 'smile|조명 보러 왔어. 이 바, 색온도가 2,700이야. 사람이 제일 순해 보이는 빛.' },
    again: ['smile|또 왔네. 거기 앉아. 오늘은 다리 불빛이 주인공이니까 넌 조연.', 'think|스케치북은 안 보여 줘. …한 장만이야. 뒷장은 넘기지 마.', 'flustered|왜 네가 자꾸 그림에 들어가 있냐고? …구도상 필요해서. 그뿐이야.'] },
  mona: { h: '식물 가꾸기 · 길고양이 밥 주기 · 문구', main: 'park', at: { park: 36, bookstore: 20, store: 12 },
    say: { bookstore: 'smile|포, 포스트잇 신상이 나와서요… 이건 은은한 살구색이에요. 좋은 소식 전할 때 쓰려고요.', store: 'flustered|고양이 캔 사러 왔어요…! 참치맛이 인기가 제일 많아요. 저, 저도 조사했어요.' },
    again: ['happy|「결재」가 {name} 씨 발소리를 알아요. 귀가 이쪽으로 돌아갔어요.', 'smile|이 화단 수국은 제가 몰래 물을 줘요. 구청 것이지만… 목말라 보여서요.', 'flustered|오늘은 포스트잇 안 썼어요. 말로… 할 수 있을 것 같아서요. 안녕하세요.'] },
};
// 혼자 저녁을 보냈을 때 한 줄
const SOLO = {
  downtown: '(번화가를 한 바퀴 돌았다. 간판 불빛 사이로 아는 얼굴은 안 보인다.)', bookstore: '(아는 얼굴은 없다. 신간 매대 옆 의자에 앉아 「보고서, 한 장으로 끝내기」를 읽었다.)',
  cinema: '(혼자 본 영화는 생각보다 괜찮았다. 엔딩 크레딧이 다 올라갈 때까지 앉아 있었다.)', pcbang: '(한 시간만 하려다 두 시간을 했다. 승률은 묻지 말자.)',
  park: '(벤치에 앉아 해가 지는 걸 봤다. 회사 건물 유리창이 주황색으로 물든다.)', river: '(강바람이 넥타이 대신 머리카락을 풀어 준다. 다리 불빛이 물 위에서 흔들린다.)',
  store: '(편의점 파라솔 아래는 오늘 비어 있다.)', pocha: '(어묵 두 꼬치와 국물 한 컵. 사장님이 「신입이지? 어깨 펴」 하셨다.)', bar: '(무알코올 한 잔을 시켜 놓고 피아노 없는 무대를 봤다. 오늘은 연주가 없는 날인가 보다.)',
};

// 전화·메시지: 조건(ok)이 되는 날 밤에 온다. kind 'call' = 집에 오자마자 울리는 전화, 'msg' = 휴대폰 메신저
// 하트 수(호감도 8당 1개) · 업무 점수 · 직원끼리의 사이(둘 다 가까워졌을 때)에 따라 열린다
const PAIRS = [['meru', 'byeong'], ['singyu', 'ramu'], ['quokka', 'mok'], ['itwo', 'aryeon'], ['gpt', 'mona']];
const SIGNALS = [
  ...CHAR_IDS.map(id => ({ k: 'call_' + id, kind: 'call', who: id, scene: id + '_call', ok: g => g.aff[id] >= 16 && g.ev[id] >= 1 })),
  ...CHAR_IDS.map(id => ({ k: 'msg2_' + id, kind: 'msg', who: id, scene: id + '_msg2', ok: g => g.aff[id] >= 30 && g.ev[id] >= 2 })),
  ...PAIRS.map(([a, b], i) => ({ k: 'pair' + (i + 1), kind: 'msg', who: a, scene: 'sig_pair' + (i + 1), ok: g => g.aff[a] >= 12 && g.aff[b] >= 12 })),
  { k: 'work1', kind: 'msg', who: 'gpt', scene: 'sig_work1', ok: g => g.work >= 8 },
  { k: 'work2', kind: 'call', who: 'gpt', scene: 'sig_work2', ok: g => g.work >= 18 },
  { k: 'lazy', kind: 'msg', who: 'meru', scene: 'sig_lazy', ok: g => g.day >= 6 && g.work < 5 },
  { k: 'news', kind: 'msg', who: 'itwo', scene: 'sig_news', ok: g => Object.keys(g.hob).length >= 5 },
];
// 수습 과제(사내 소식지) 장면이 나오는 날 아침과, 수습 평가 등급 기준(업무 + 취재한 사람 × 2)
const MAIN_DAYS = { 2: 'main1', 6: 'main2', 10: 'main3', 12: 'main4' };
const GRADE = { S: 26, A: 14 };
