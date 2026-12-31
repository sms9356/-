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
    cuts: ['doc', 'meeting', 'think', 'laptop', 'phone'], alts: ['doc', 'watch', 'run', 'stretch', 'pdoc'],
    tag: '퇴근을 모르는 완벽주의 지부장', love: 'americano', like: ['darkchoco'],
    profile: '책임감 강한 지부장. 직원은 칼퇴시키고 본인은 남는다. 퇴근 후 운동과 기록 도전, 종합게임을 즐기는 승부사. 일할 때는 단호하지만 편한 자리에서는 장난도 친다.',
    gift: { love: '아메리카노… 샷 추가까지. 제 취향을 정확히 분석했군요. 합격입니다.', like: '고맙습니다. 야근할 때 딱 좋겠네요.', ok: '마음은 잘 받겠습니다. 다음엔 제가 사죠.' },
  },
  meru: {
    name: '메루', role: '기획전략팀 사원 · 나의 사수', age: 26, h: 167, color: '#b0303f',
    faces: ['smile', 'happy', 'wink', 'surprise', 'think', 'focus', 'flustered', 'joy', 'work'],
    cuts: ['cg', 'tablet', 'hug', 'phone', 'coffee'], alts: ['idea', 'coffee', 'wphone', 'wwave', 'pglass'],
    tag: '아이디어가 넘치는 햇살 사수', love: 'strawlatte', like: ['honeybread', 'macaron'],
    profile: '밝고 적극적인 기획전략팀 2년 차. 신입의 사수를 자청했다. 아이디어 노트와 빨간 리본을 늘 챙긴다. 협동게임도 좋아하고 장난스러운 미션을 자주 만든다.',
    gift: { love: '딸기라떼?! 꺄, 어떻게 알았어요? 오늘 기획안 세 개는 더 쓰겠다!', like: '와, 달달한 거! 당 떨어질 때 최고죠. 고마워요!', ok: '챙겨 주는 거예요? 후배가 사수를 챙기네, 기특해라.' },
  },
  singyu: {
    name: '싱유', role: '재무팀 사원', age: 27, h: 170, color: '#3a3f9a',
    faces: ['smile', 'happy', 'focus', 'surprise', 'think', 'wink', 'joy', 'flustered'],
    cuts: ['cg', 'hold', 'desk', 'tablet', 'coffee', 'phone'], alts: ['cross', 'open', 'cafe', 'wsheet', 'wwave', 'pcross'],
    tag: '1원도 놓치지 않는 재무팀의 음표', love: 'darkchoco', like: ['herbtea', 'americano'],
    profile: '숫자에 강한 재무팀 사원. 영수증 검토는 꼼꼼하지만 사석에서는 웃음이 많고 반응도 솔직하다. 퇴근 후 피아노와 노래, 종합게임을 즐긴다. 음표 클립이 힌트.',
    gift: { love: '카카오 72퍼센트… 정확히 제가 먹는 함량이에요. 이건 반려할 수가 없네요.', like: '감사해요. 결산 시즌에 큰 힘이 되겠어요.', ok: '고마워요. 영수증은… 농담이에요.' },
  },
  byeong: {
    name: '김병살', role: '마케팅팀 사원', age: 25, h: 165, color: '#8a4fd0',
    faces: ['smile', 'happy', 'focus', 'surprise', 'think', 'proud', 'flustered', 'joy', 'tired'],
    cuts: ['cg'], alts: ['laptop', 'phone', 'coffee', 'cross', 'hold', 'sit', 'wbat', 'wcan', 'pglass'],
    tag: '직구만 던지는 트렌드 헌터', love: 'energy', like: ['americano'],
    profile: '아이디어와 추진력의 마케터. 업무에서는 직구를 던지지만 친해지면 장난스럽고 다정한 말투가 나온다. 야구 응원과 게임, 노래 및 보컬 녹음을 즐기는 다재다능한 직원.',
    gift: { love: '오, 에너지드링크. 센스 뭐야? 오늘 카피 스무 개 뽑는다.', like: '땡큐. 카페인은 언제나 환영.', ok: '뭐야, 뇌물? …받긴 받을게.' },
  },
  itwo: {
    name: '이투', role: '인사팀 사원', age: 26, h: 165, color: '#a33a3a',
    faces: ['smile', 'happy', 'surprise', 'think', 'flustered', 'worry', 'tired', 'proud', 'wink'],
    cuts: [], alts: ['tea', 'wave', 'wtea', 'wbook', 'pglass'],
    tag: '마음을 읽는 인사팀의 상담사', love: 'herbtea', like: ['yujatea', 'macaron'],
    profile: '공감력과 세심함의 인사팀 사원. 일할 때는 차분하게 듣지만 퇴근 후 공포게임과 미스터리 도전을 즐긴다. 괴담을 들려줄 때는 오히려 신이 나는 반전 매력이 있다.',
    gift: { love: '캐모마일이네요. 제 책상 서랍에 있는 거랑 같은 거… 관찰력이 좋으시네요, 후훗.', like: '따뜻한 거 좋아해요. 고마워요.', ok: '어머, 저 챙겨 주시는 거예요? 면담 점수에 반영할게요. 농담이에요.' },
  },
  quokka: {
    name: '김쿼카', role: 'IT팀 사원', age: 24, h: 164, color: '#4a6fd8',
    faces: ['smile', 'happy', 'wink', 'think', 'surprise', 'flustered', 'focus', 'joy', 'tired'],
    cuts: ['cg', 'laptop', 'tablet', 'cheer', 'back'], alts: ['laptop', 'phone', 'wgame', 'wbag', 'pwave'],
    bust: { casual: 'nh', party: 'nh', date: 'nh' },   // 사복·파티 옷에서는 헤드셋을 벗은 초상화(e_nh_*)를 쓴다
    tag: '전산실에 사는 고양이 귀 해결사', love: 'jelly', like: ['energy'],
    profile: '고양이 귀 헤드셋이 트레이드마크인 IT팀 막내. 문제 해결과 게임 미션에 적극적이다. 협동게임에서는 서로 도우면서도 이기고 싶은 승부욕이 있고, 친해지면 말장난도 한다.',
    gift: { love: '헉, 젤리! 그것도 콜라맛! 이거 서버실 금지 품목인데… 몰래 먹을게요, 히히.', like: '오, 버프 아이템이다. 감사합니다!', ok: '오? 주시는 거예요? 인벤토리에 저장~' },
  },
  ramu: {
    name: '라무', role: '영업팀 사원', age: 24, h: 167, color: '#c78a2a',
    faces: ['smile', 'happy', 'wink', 'focus', 'surprise', 'think'],
    cuts: ['eye'], alts: ['phone', 'wave', 'wbread', 'wwave', 'pglass'],
    tag: '거래처를 녹이는 곰돌이 영업왕', love: 'honeybread', like: ['strawlatte', 'jelly'],
    profile: '밝은 에너지로 팀 분위기를 이끄는 영업팀 사원. 곰돌이 텀블러를 챙기고 맛집 수첩을 쓴다. 퇴근 후 협동게임과 노래, 가벼운 산책도 즐긴다. 함께하는 시간을 소중히 여긴다.',
    gift: { love: '허니브레드다아! 저 꿀 들어간 건 다 좋아하거든요. 반 나눠 먹어요, 우리!', like: '우와, 달콤한 거! 외근 가방에 넣어 둘게요.', ok: '헤헤, 고마워요. 저도 다음에 꼭 사 올게요!' },
  },
  mok: {
    name: '목츄리', role: '운영팀 사원', age: 24, h: 160, color: '#e0862a',
    faces: ['smile', 'happy', 'wink', 'surprise', 'focus', 'joy'],
    cuts: ['cg', 'face'], alts: ['cheer', 'clip', 'wcamera', 'wmic', 'pballoon'],
    tag: '회사 행사의 살아 있는 폭죽', love: 'macaron', like: ['strawlatte', 'jelly'],
    profile: '운영팀의 분위기 메이커. 일정과 행사 진행이 특기이며 목소리 연기와 노래로 분위기를 환기한다. 카페, 사진, 디저트를 좋아하는 설정은 지력상사 세계관의 창작 요소다.',
    gift: { love: '마카롱!! 그것도 피스타치오!! 오늘부터 우리 베프예요, 아니 그 이상이에요!', like: '꺄, 디저트다! 사진 먼저 찍어도 돼요?', ok: '오오, 선물? 신난다! 잘 먹을게요!' },
  },
  aryeon: {
    name: '한아련', role: '디자인팀 사원', age: 25, h: 165, color: '#3c3c46',
    faces: ['smile', 'happy', 'surprise', 'think', 'flustered', 'worry', 'tired', 'proud', 'wink'],
    cuts: [], alts: ['tablet', 'cross', 'wsketch', 'wbook', 'psketch'],
    tag: '1픽셀도 양보 없는 시크한 디자이너', love: 'milktea', like: ['darkchoco', 'americano'],
    profile: '디테일과 감각의 디자인팀 사원. 자간과 색을 꼼꼼히 보지만 친해지면 밝고 장난스러운 모습도 보인다. 스케치와 전시뿐 아니라 라이브 음악과 노래를 즐긴다.',
    gift: { love: '…밀크티. 당도 30퍼센트. 어떻게 안 거야. …고마워. 진짜로.', like: '흥, 센스는 나쁘지 않네. 받을게.', ok: '갑자기 뭐야. …둘 데 없으면 내가 받아 주지 뭐.' },
  },
  mona: {
    name: '모나양', role: '총무팀 사원', age: 24, h: 163, color: '#d8788a',
    faces: ['smile', 'happy', 'surprise', 'think', 'flustered', 'worry', 'tired', 'proud', 'wink'],
    cuts: [], alts: ['postit', 'tray', 'wplant', 'wbag', 'pshy'],
    tag: '포스트잇으로 말하는 탕비실 요정', love: 'yujatea', like: ['herbtea', 'macaron'],
    profile: '꼼꼼하고 배려 깊은 총무팀 사원. 화분과 포스트잇으로 동료를 챙긴다. 여유 있을 때에는 게임과 즉흥 상황극을 좋아하고 리액션이 크다. 진심을 전하는 순간에는 말이 느려지기도 한다.',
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

// 회사 장소: floor = 지도에서 묶이는 층, slots = 갈 수 있는 시간대(0 점심, 1 퇴근 전, 2 퇴근 후 — 퇴근 후는 ELOCS 지도)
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
  park: { name: '회사 앞 공원', floor: '밖', slots: [0, 2], desc: '점심 산책 코스' },
  store: { name: '편의점', floor: '밖', slots: [0, 2], desc: '회사 앞 24시' },
  street: { name: '퇴근길', floor: '밖', slots: [2], desc: '가로수가 늘어선 거리' },
  river: { name: '한강공원', floor: '밖', slots: [2], desc: '퇴근 후의 강바람' },
  bar: { name: '재즈 바', floor: '밖', slots: [2], desc: '피아노가 있는 지하 바' },
  pocha: { name: '포장마차', floor: '밖', slots: [2], desc: '어묵 국물과 속 얘기' },
};
const FLOORS = ['RF', '7F', '5F', '2F', '1F', '밖'];

// 인물별 이벤트 위치(순서대로 1·2·3화)와 평소 머무는 곳 [점심, 퇴근 전]. 회사 밖 이벤트는 퇴근 후(2)에 열린다
const ROUTE = {
  gpt: { ev: [['meeting', 0], ['office', 1], ['rooftop', 1]], idle: ['chief', 'chief'] },
  meru: { ev: [['cafe', 0], ['office', 1], ['street', 2]], idle: ['cafeteria', 'cafe'] },
  singyu: { ev: [['office', 0], ['bar', 2], ['river', 2]], idle: ['cafe', 'office'] },
  byeong: { ev: [['rooftop', 0], ['store', 2], ['river', 2]], idle: ['rooftop', 'copy'] },
  itwo: { ev: [['meeting', 0], ['pantry', 1], ['rooftop', 1]], idle: ['lobby', 'meeting'] },
  quokka: { ev: [['server', 0], ['server', 1], ['store', 2]], idle: ['server', 'server'] },
  ramu: { ev: [['cafeteria', 0], ['lobby', 1], ['street', 2]], idle: ['cafeteria', 'lobby'] },
  mok: { ev: [['lobby', 0], ['cafeteria', 0], ['river', 2]], idle: ['park', 'lobby'] },
  aryeon: { ev: [['studio', 0], ['studio', 1], ['rooftop', 1]], idle: ['studio', 'stairs'] },
  mona: { ev: [['pantry', 0], ['pantry', 1], ['street', 2]], idle: ['copy', 'pantry'] },
};

// 호감도 기준: 2화·3화 해금, 고백 가능
const NEED = { ev2: 20, ev3: 50, end: 100 };
// 이야기 2화·3화는 이 날짜(G.day) 이후에만 열린다 — 한 사람만 따라가도 이야기가 한 달에 걸쳐 펼쳐지도록
const EV_DAY = [0, 7, 16];
const DAY_NAMES = ['월요일', '화요일', '수요일', '목요일', '금요일', '토요일', '일요일'];
const SLOT_NAMES = ['점심시간(낮 12시)', '퇴근 전(오후 5시)', '퇴근 후(오후 6시)'];
const MONEY = { start: 10000, daily: 3000, overtime: 5000, pay: 12000, cafe: 1500, gacha: 2000 };
const TOTAL_DAYS = 30;
// 4월 한 달: G.day 0 = 4월 1일(목요일), 29 = 4월 30일(금요일, 창립기념일)
const WD = d => (d + 3) % 7;   // 0 월 … 6 일
const WK_IDX = d => Math.floor((d + 3) / 7);   // 몇 번째 주말인지(0~3)
// 날짜별 사건: am = 출근 직후 장면, eve = 퇴근 후 대신 열리는 행사, wk = 주말 오전·오후를 통째로 쓰는 행사(저녁은 자유), cal = 달력에 적힌 말
const CAL = {
  0: { cal: '입사' }, 1: { am: 'rnd1' }, 4: { am: 'main1', cal: '수습 과제' }, 6: { am: 'rnd2' }, 8: { eve: 'fri1', cal: '환영 회식' },
  11: { am: 'main2', cal: '1차 점검' }, 13: { am: 'rnd4' }, 15: { am: 'rnd5', cal: '팝업 행사' }, 17: { wk: 'bike', cal: '자전거 여행' }, 18: { am: 'rnd3', cal: '주간 회의' }, 19: { am: 'main3' }, 20: { am: 'rnd6' },
  22: { eve: 'fri2', cal: '한강 야유회' }, 25: { am: 'main4', cal: '소식지 발행' }, 28: { am: 'rnd7', cal: '리허설' }, 29: { eve: 'fin', cal: '창립기념일' },
};

// 옷차림(전신 그림 a_<이름>.webp): sport = 야유회 운동복, party = 창립기념일 파티 옷, casual = 주말 사복, coat = 평일 퇴근 후 봄 외투
// 아래 두 표는 tools/outfit_anchors.py 가 그림 파일을 보고 다시 써넣는다 (직접 고치지 말 것)
// OUTFIT_ANCH: 옷차림별 머리 위치 [얼굴 중심 x, 머리 꼭대기, 눈높이, 턱, 머리 너비] (그림 높이의 %). 소품·감정 연출이 여기에 붙는다
// <outfits>
const OUTFITS = { gpt: ['casual', 'coat', 'date', 'party'], meru: ['casual', 'coat', 'date', 'party', 'sport'], singyu: ['casual', 'coat', 'date', 'party', 'sport'], byeong: ['casual', 'coat', 'date', 'party', 'sport'], itwo: ['casual', 'coat', 'date', 'party', 'sport'], quokka: ['casual', 'coat', 'date', 'party', 'sport'], ramu: ['casual', 'coat', 'date', 'party', 'sport'], mok: ['casual', 'coat', 'date', 'party', 'sport'], aryeon: ['casual', 'coat', 'date', 'party', 'sport'], mona: ['casual', 'coat', 'date', 'party', 'sport'] };
const OUTFIT_ANCH = {
  'gpt/casual': [-0.3, 0.4, 8.5, 13.3, 13.0],
  'gpt/coat': [-2.9, 0.6, 7.8, 11.6, 10.8],
  'gpt/date': [-1.0, 0.5, 8.2, 12.2, 11.4],
  'gpt/doc': [-1.3, 3.3, 10.4, 14.0, 10.6],
  'gpt/party': [-0.1, 0.3, 8.3, 13.0, 13.0],
  'gpt/pdoc': [-0.9, 0.8, 8.5, 12.5, 11.4],
  'gpt/run': [0.3, 0.9, 8.5, 12.3, 11.2],
  'gpt/stretch': [-3.5, 1.7, 9.4, 13.4, 11.4],
  'gpt/watch': [-3.6, 1.5, 9.1, 12.9, 11.2],
  'meru/casual': [0.2, 0.8, 9.5, 13.0, 12.7],
  'meru/coat': [-0.1, 0.6, 9.8, 13.6, 13.5],
  'meru/coffee': [-0.4, 0.5, 9.9, 13.7, 13.8],
  'meru/date': [0.2, 0.8, 9.5, 13.0, 12.7],
  'meru/idea': [1.2, 0.6, 10.0, 13.8, 13.8],
  'meru/party': [-0.1, 0.6, 9.4, 13.0, 13.0],
  'meru/pglass': [3.8, 2.1, 10.8, 14.3, 12.7],
  'meru/sport': [-0.1, 0.8, 9.8, 13.4, 13.2],
  'meru/wphone': [-2.2, 1.7, 10.1, 13.5, 12.4],
  'meru/wwave': [1.6, 0.8, 9.5, 13.0, 12.7],
  'singyu/cafe': [-0.6, 0.6, 10.2, 14.0, 13.5],
  'singyu/casual': [-0.6, 0.8, 10.2, 13.8, 13.2],
  'singyu/coat': [-0.8, 0.6, 10.2, 14.0, 13.5],
  'singyu/cross': [-0.6, 0.6, 10.2, 14.0, 13.5],
  'singyu/date': [-0.8, 0.8, 10.2, 13.8, 13.2],
  'singyu/open': [-2.6, 1.9, 10.9, 14.4, 12.7],
  'singyu/party': [-1.5, 0.8, 10.0, 13.6, 13.0],
  'singyu/pcross': [-1.5, 0.7, 9.9, 13.5, 13.0],
  'singyu/sport': [-0.8, 0.6, 10.4, 14.2, 13.8],
  'singyu/wsheet': [-0.8, 0.8, 10.2, 13.8, 13.2],
  'singyu/wwave': [-0.1, 0.8, 10.2, 13.8, 13.2],
  'byeong/casual': [1.0, 0.6, 9.0, 13.2, 14.5],
  'byeong/coat': [0.6, 0.5, 9.2, 13.6, 15.1],
  'byeong/coffee': [-0.0, 0.5, 9.2, 13.6, 15.1],
  'byeong/cross': [0.4, 0.3, 9.2, 13.7, 15.4],
  'byeong/date': [0.4, 0.6, 9.0, 13.2, 14.5],
  'byeong/hold': [0.0, 0.5, 9.2, 13.6, 15.1],
  'byeong/laptop': [-4.8, 0.6, 9.1, 13.4, 14.8],
  'byeong/party': [0.6, 0.7, 9.1, 13.3, 14.5],
  'byeong/pglass': [-1.5, 0.6, 9.0, 13.2, 14.5],
  'byeong/phone': [1.0, 0.3, 9.0, 13.4, 15.1],
  'byeong/sit': [2.3, 0.8, 11.4, 16.8, 18.4],
  'byeong/sport': [0.4, 0.6, 9.5, 14.0, 15.4],
  'byeong/wbat': [2.5, 0.3, 8.8, 13.1, 14.8],
  'byeong/wcan': [1.7, 0.6, 9.0, 13.2, 14.5],
  'itwo/casual': [0.6, 2.1, 11.5, 15.3, 13.2],
  'itwo/coat': [-0.9, 1.4, 11.0, 14.8, 13.4],
  'itwo/date': [0.7, 2.4, 11.8, 15.6, 13.2],
  'itwo/party': [0.6, 1.2, 10.2, 13.8, 12.6],
  'itwo/pglass': [0.7, 1.6, 11.2, 15.0, 13.4],
  'itwo/sport': [1.4, 0.9, 10.5, 14.3, 13.4],
  'itwo/tea': [1.0, 0.4, 10.2, 14.2, 13.7],
  'itwo/wave': [2.9, 1.2, 10.6, 14.4, 13.2],
  'itwo/wbook': [-0.3, 1.2, 10.6, 14.4, 13.2],
  'itwo/wtea': [0.7, 1.3, 10.7, 14.5, 13.2],
  'quokka/casual': [-0.4, 3.8, 12.4, 17.0, 16.5],
  'quokka/coat': [-1.1, 3.4, 11.4, 15.6, 15.3],
  'quokka/date': [-0.5, 3.8, 12.4, 17.0, 16.5],
  'quokka/laptop': [-2.9, 4.1, 11.4, 15.3, 14.0],
  'quokka/party': [-0.4, 3.7, 12.7, 17.4, 17.2],
  'quokka/phone': [-0.6, 4.1, 12.1, 16.3, 15.3],
  'quokka/pwave': [-5.5, 5.4, 14.2, 18.9, 16.9],
  'quokka/sport': [-0.3, 3.4, 11.5, 15.8, 15.6],
  'quokka/wbag': [4.5, 3.5, 12.3, 17.0, 16.9],
  'quokka/wgame': [-0.6, 4.2, 12.7, 17.2, 16.2],
  'ramu/casual': [-0.1, 2.7, 11.6, 15.6, 14.7],
  'ramu/coat': [1.7, 2.5, 12.0, 16.2, 15.6],
  'ramu/date': [0.7, 2.7, 11.6, 15.6, 14.7],
  'ramu/party': [0.3, 2.5, 11.4, 15.4, 14.7],
  'ramu/pglass': [-3.2, 8.3, 16.6, 20.3, 13.7],
  'ramu/phone': [-0.8, 2.5, 11.8, 16.0, 15.3],
  'ramu/sport': [-0.3, 2.7, 11.8, 15.8, 15.0],
  'ramu/wave': [-4.5, 7.2, 16.1, 20.1, 14.7],
  'ramu/wbread': [1.2, 2.7, 11.6, 15.6, 14.7],
  'ramu/wwave': [5.1, 6.7, 15.3, 19.1, 14.0],
  'mok/casual': [-0.3, 1.8, 10.2, 15.6, 17.4],
  'mok/cheer': [0.0, 2.1, 9.9, 14.9, 16.1],
  'mok/clip': [6.2, 1.4, 9.0, 13.9, 15.8],
  'mok/coat': [1.9, 1.4, 9.0, 13.9, 15.8],
  'mok/date': [-0.7, 3.6, 11.8, 17.1, 17.1],
  'mok/party': [-0.3, 1.6, 9.8, 15.1, 17.1],
  'mok/pballoon': [-1.7, 7.2, 14.8, 19.7, 15.8],
  'mok/sport': [-0.3, 2.0, 9.8, 14.8, 16.1],
  'mok/wcamera': [3.0, 1.7, 10.2, 15.7, 17.7],
  'mok/wmic': [-4.2, 1.5, 10.0, 15.5, 17.7],
  'aryeon/casual': [-0.4, 1.3, 12.2, 15.9, 13.0],
  'aryeon/coat': [-0.5, 1.3, 12.2, 15.9, 13.0],
  'aryeon/cross': [-0.4, 1.5, 12.4, 16.1, 13.0],
  'aryeon/date': [-0.5, 2.5, 13.1, 16.8, 12.7],
  'aryeon/party': [-0.4, 1.3, 12.2, 15.9, 13.0],
  'aryeon/psketch': [-0.7, 1.6, 12.2, 15.9, 12.7],
  'aryeon/sport': [-0.4, 1.4, 12.3, 16.0, 13.0],
  'aryeon/tablet': [-2.7, 2.3, 11.5, 16.6, 13.3],
  'aryeon/wbook': [-0.2, 1.3, 12.2, 15.9, 13.0],
  'aryeon/wsketch': [-3.2, 2.1, 11.1, 16.1, 13.0],
  'mona/casual': [-0.4, 0.5, 10.8, 15.2, 16.5],
  'mona/coat': [-0.2, 0.5, 10.8, 15.2, 16.5],
  'mona/date': [-0.6, 0.6, 10.9, 15.3, 16.5],
  'mona/party': [-0.4, 0.6, 10.9, 15.3, 16.5],
  'mona/postit': [-2.2, 2.6, 12.0, 16.1, 15.2],
  'mona/pshy': [-0.6, 0.8, 11.1, 15.5, 16.5],
  'mona/sport': [-0.4, 0.5, 10.8, 15.2, 16.5],
  'mona/tray': [-0.8, 0.6, 10.9, 15.3, 16.5],
  'mona/wbag': [-0.5, 0.4, 10.7, 15.1, 16.5],
  'mona/wplant': [-0.4, 0.5, 10.8, 15.2, 16.5],
};
// </outfits>
for (const id in CHARS) CHARS[id].outfits = OUTFITS[id] || [];

// 그림으로 된 배경(img/bg/<장소>_<시간>.webp)과 히든 일러스트(img/cg/<이름>.webp) 목록.
// tools/bgs.py 가 src_sheets/bg 폴더를 보고 다시 써넣는다 (직접 고치지 말 것). 그림이 없는 장소는 bg.js 의 SVG 배경을 쓴다
// <bgimg>
const BG_IMG = { amuse: ['day', 'eve'], coast: ['day', 'eve'], aquarium: ['day'], bakery: ['eve'], bar: ['night'], batting: ['night'], bookstore: ['day'], busstop: ['day', 'night'], cafe: ['day'], cafeteria: ['day'], chief: ['day', 'night'], cinema: ['day'], copy: ['day'], downtown: ['day', 'eve'], elevator: ['day'], hall: ['day', 'night'], home: ['day', 'night'], karaoke: ['night'], lobby: ['day', 'night'], meeting: ['day'], office: ['day', 'night'], pantry: ['day', 'night'], park: ['day', 'eve'], pcbang: ['day'], pocha: ['eve', 'night'], pub: ['night'], river: ['eve', 'night'], rooftop: ['day', 'eve', 'night'], server: ['day', 'night'], stairs: ['day', 'night'], store: ['night'], street: ['eve', 'night'], studio: ['day', 'night'] };
const CG_IMG = ['flower', 'ill_aryeon3', 'ill_byeong3', 'ill_cat', 'ill_fin', 'ill_fri1', 'ill_fri2', 'ill_gpt3', 'ill_hands', 'ill_itwo3', 'ill_meru3', 'ill_mok3', 'ill_mona3', 'ill_news', 'ill_piano', 'ill_pocha', 'ill_pro', 'ill_quokka3', 'ill_ramu3', 'ill_rnd1', 'ill_rnd4', 'ill_rnd7', 'ill_singyu3', 'ill_sketch', 'nightview', 'rest',
  'ill_pl_quokka', 'ill_pl_gpt', 'ill_pl_meru', 'ill_pl_byeong', 'ill_pl_itwo', 'ill_pl_ramu', 'ill_pl_mok', 'ill_pl_singyu', 'ill_pl_aryeon', 'ill_pl_mona', 'ill_sud1', 'ill_sud6', 'ill_sud8', 'ill_bike0', 'ill_bike1', 'ill_bike2', 'ill_interview', 'ill_brief', 'ill_ot', 'ill_rain', 'ill_pocha_solo', 'ill_cookie', 'ill_date_gpt', 'ill_date_meru', 'ill_date_singyu', 'ill_date_byeong', 'ill_date_itwo', 'ill_date_quokka', 'ill_date_ramu', 'ill_date_mok', 'ill_date_aryeon', 'ill_date_mona', 'end_gpt', 'end_meru', 'end_singyu', 'end_byeong', 'end_itwo', 'end_quokka', 'end_ramu', 'end_mok', 'end_aryeon', 'end_mona'];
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
  gpt: [['park', 0], ['river', 1]], meru: [['downtown', 0], ['amuse', 1]], singyu: [['bookstore', 0], ['cinema', 1]],
  byeong: [['river', 1], ['downtown', 0]], itwo: [['park', 1], ['aquarium', 0]], quokka: [['downtown', 1], ['pcbang', 0]],
  ramu: [['amuse', 0], ['downtown', 1]], mok: [['amuse', 1], ['park', 0]], aryeon: [['aquarium', 0], ['bookstore', 0]], mona: [['bookstore', 1], ['aquarium', 1]],
};
// 토요일 아침 휴대폰에서 보이는 상태 메시지 (어디에 있을지 알려 주는 단서)
// 주말 데이트: 호감도가 DATE_NEED(하트 3개) 이상이면 주말 아침에 데이트 신청이 온다. 장면은 <id>_date (story_d.js), 오전·오후를 통째로 쓴다
const DATE_NEED = 60;
const DATE_INVITE = {
  gpt: '{name} 사원, 오늘 오전 한강 러닝 코스를 뛸 예정입니다. 페이스 메이커가… 필요합니다. 업무 지시는 아닙니다.',
  meru: '후배님! 오늘 놀이공원 가자! 관람차 2인 탑승권이 생겼어. 아니 사실 내가 샀어. 같이 타 줘!',
  singyu: '오늘 저녁 공원에 길거리 피아노가 나온대요. …들어 줄 사람이 한 명 필요해서요.',
  byeong: '야구 보러 가자. 표 두 장. 한 장 남았는데, 너 말고 줄 사람 없어. 직구야.',
  itwo: '오늘 날씨가 좋아서 유채꽃밭에 돗자리 펴려고요. 차도 두 잔 끓여 놨어요. 같이 가실래요?',
  quokka: '놀이공원 신규 던전… 아니 귀신의 집 오픈했대요. 파티원 1명 구합니다. {name} 님 지정 초대.',
  ramu: '{name} 씨! 놀이공원 회전목마 옆에 츄러스 신메뉴 나왔어요! 반 나눠 먹을 사람 구해요!',
  mok: '오늘 한강 바람 최고예요! 연날리기 행사 사전 답사… 라는 핑계로 같이 놀아요!',
  aryeon: '오늘 언덕에 노을 그리러 가. 모델이 필요해. …너면 돼.',
  mona: '저, 저기… 튤립 정원이 지금 제일 예쁘대요. 혹시… 같이… 아, 아니면 괜찮아요!',
};
const WEEKEND_SAY = {
  gpt: ['주말 일정: 10시 공원, 휴식(계획 중)', '저녁에 한강. 10km 기록 측정'], meru: ['번화가 소품 가게 털러 간다!!', '오늘 저녁은 놀이공원 야간 개장♪'],
  singyu: ['낮에 서점. 악보 코너.', '저녁 7시 영화 예매 완료.'], byeong: ['저녁에 한강. 글러브 챙김', '낮에 번화가 시장 조사. 놀러 가는 거 아님'],
  itwo: ['해 질 때쯤 공원. 공원 괴담이 진짜인지 확인하러요', '낮에 수족관. 심해어 코너가 은근히 미스터리해서요'], quokka: ['저녁에 번화가 굿즈샵 오픈런(2회차)', '낮 PC방. 길드 정기 레이드'],
  ramu: ['놀이공원! 낮에! 츄러스! 회오리감자!', '저녁에 번화가 맛집 웨이팅 갑니다! 줄 서는 것도 맛이에요!'], mok: ['놀이공원 야간 퍼레이드 답사 갑니다!', '낮에 공원에서 돗자리 폅니다! 오실 분!'],
  aryeon: ['낮. 수족관. 색 보러.', '낮. 서점. 방해 금지.'], mona: ['저, 저녁에 서점에… 갈지도 몰라요', '저녁에 수족관… 해파리가 보고 싶어서요'],
};
// 히든 컷: bg·time = 사진의 배경, cap = 사진 아래 손글씨, at = 배경에서 보여 줄 자리. img/cg/<이름>.webp 가 있으면 그 그림을 대신 쓴다
const HIDDEN = {
  gpt: { bg: 'river', time: 'eve', look: 'run', cap: '한강 러닝 코스의 지부장님 — 기록을 볼 때도 품의서를 볼 때와 같은 얼굴이었다' },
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
  interview: { t: '최종 면접' }, pro: { t: '첫 출근' }, brief: { t: '아침 9시의 작은 회의' }, ot: { t: '야근 동지들' }, rain: { t: '비 오는 퇴근길' }, pocha_solo: { t: '이모의 국물 한 컵' }, fri1: { t: '환영 회식' }, fri2: { t: '한강 야유회' }, fin: { t: '스무 번째 창립기념일' }, hands: { t: '마음 결재, 승인' },
  rnd1: { t: '4층과 5층 사이' }, cookie: { t: '다음 결재 대기 중' }, bike0: { t: '해안도로, 열 대의 자전거' }, bike1: { t: '쉼터의 단체 사진' }, bike2: { t: '노을 앞의 두 대' }, rnd4: { t: '우산 하나, 세 사람' }, rnd7: { t: '리허설' },
  gpt3: { t: '처음 해 보는 정시 퇴근', who: 'gpt' }, meru3: { t: '벚꽃 퇴근길', who: 'meru' }, singyu3: { t: '계산이 안 되는 것', who: 'singyu' },
  byeong3: { t: '한강의 캐치볼', who: 'byeong' }, itwo3: { t: '상담 신청서', who: 'itwo' }, quokka3: { t: '방패 없는 날', who: 'quokka' },
  ramu3: { t: '꿀차 한 모금', who: 'ramu' }, mok3: { t: '파티가 끝난 뒤', who: 'mok' }, aryeon3: { t: '움직이지 마', who: 'aryeon' }, mona3: { t: '포스트잇 없는 퇴근길', who: 'mona' },
  news: { t: '「지력 위클리」 창간호' }, piano: { t: '왼손의 박자', who: 'singyu' }, sketch: { t: '다리 불빛의 색', who: 'aryeon' }, cat: { t: '고양이 이름은 결재', who: 'mona' }, pocha: { t: '9회말의 어묵 국물', who: 'byeong' },
};

// ───────── 하루 네 번의 선택 (8차) ─────────
// 아침(출근 전) → 점심 → 퇴근 → 저녁(회사 밖). 아침·저녁은 누가 나올지 확률로 정해진다
// 아침에 갈 수 있는 곳: who = 마주칠 수 있는 사람과 확률(%). 대사는 AM_SAY['<인물>.<장소>'] = '표정|대사'
const AM_SPOTS = {
  store: { name: '편의점 들르기', ic: '🏪', desc: '선물할 간식을 산다', who: {} },
  cafe: { name: '로비 카페 모닝커피', ic: '☕', desc: '커피 1,500원 · 마주치면 한 잔 더 살 수 있다', who: { meru: 35, singyu: 30, mok: 25, itwo: 15 } },
  office: { name: '일찍 출근하기', ic: '🏢', desc: '업무 +2 · 조용한 사무실', who: { gpt: 65, mona: 30, aryeon: 20, quokka: 15 } },
  park: { name: '공원 한 바퀴', ic: '🌳', desc: '돈이 들지 않는 아침 산책', who: { ramu: 30, byeong: 25, itwo: 25, mona: 20 } },
};
const AM_SAY = {
  'meru.cafe': 'happy|어, 후배님! 모닝커피 동지네! 좋아, 오늘 기획안은 이 커피 향에 걸어 본다!',
  'singyu.cafe': 'smile|…{name} 씨도 모닝커피예요? 아침부터 동선이 겹치네요. 좋은 아침이에요.',
  'mok.cafe': 'joy|꺄, 아침부터 만났네요! 오늘 하루 운세 최고! 라떼 아트 사진 찍고 올라갈게요!',
  'itwo.cafe': 'happy|어머, {name} 씨. 아침에 누가 먼저 인사해 주는 건 오랜만이에요. 좋은 아침이에요.',
  'gpt.office': 'surprise|…{name} 사원. 8시 10분입니다. 일찍 오는 건 평가 항목이 아닙니다. 다만, 보기 좋군요.',
  'mona.office': 'flustered|아, 안녕하세요…! 화분 물 주는 시간이라… 5층 창가 애들은 아침에 줘야 하거든요.',
  'aryeon.office': 'think|…일찍이네. 아침 빛이 색 보기 제일 좋아서 왔어. 방해만 안 하면 옆에 있어도 돼.',
  'quokka.office': 'tired|어… 벌써 아침이에요? 서버 점검하다가… 저 퇴근을 안 한 것 같아요. 비밀이에요.',
  'ramu.park': 'happy|어! {name} 씨도 아침 산책이에요? 저는 배 비우는 중이에요. 오늘 점심 맛집이 칼국수 곱빼기 집이거든요!',
  'byeong.park': 'proud|뭐야, 신입. 아침부터 걷고. …나? 스윙 연습. 출근 전에 스무 번은 휘둘러야 머리가 돌아.',
  'itwo.park': 'smile|좋은 아침이에요. 어젯밤 추리소설 마지막 장 읽느라 잠을 설쳤어요. 저 벤치까지 같이 걸어요. 범인 얘기, 스포 없이 해 줄게요.',
  'mona.park': 'surprise|앗…! 고, 고양이 밥 주고 있었어요. 이름은 「결재」예요. 서류 위에 자꾸 앉아서요…',
};

// 회사 밖 장소(퇴근 후 지도 · 주말 지도). time = 평일 저녁의 배경 시간대, eve = 평일 퇴근 후에 갈 수 있는지, wk = 주말에 열리는 때(0 오전 · 1 오후 · 2 저녁)
const ELOCS = {
  street: { name: '퇴근길', area: '거리', time: 'eve', eve: 1, wk: [], desc: '가로수가 늘어선 거리' },
  downtown: { name: '번화가', area: '거리', time: 'eve', eve: 1, wk: [0, 1, 2], desc: '소품 가게와 캡슐 뽑기' },
  bookstore: { name: '서점', area: '거리', time: 'eve', eve: 1, wk: [0, 1, 2], desc: '혼자 가면 업무 책을 읽는다 (업무 +1)' },
  cinema: { name: '영화관', area: '즐길 거리', time: 'night', eve: 1, wk: [1, 2], desc: '심야 상영 전의 조용한 로비' },
  pcbang: { name: 'PC방', area: '즐길 거리', time: 'night', eve: 1, wk: [1, 2], desc: '퇴근한 직장인들의 2차 출근지' },
  amuse: { name: '놀이공원', area: '즐길 거리', time: 'eve', eve: 0, wk: [0, 1, 2], desc: '관람차와 회전목마 (주말만)' },
  aquarium: { name: '수족관', area: '즐길 거리', time: 'day', eve: 0, wk: [0, 1], desc: '가오리가 지나가는 푸른 수조 (주말만)' },
  park: { name: '공원', area: '산책', time: 'eve', eve: 1, wk: [0, 1, 2], desc: '산책로와 벤치 (기분 전환)' },
  river: { name: '한강공원', area: '산책', time: 'night', eve: 1, wk: [1, 2], desc: '강바람과 야경' },
  store: { name: '편의점', area: '산책', time: 'night', eve: 1, wk: [0, 1, 2], desc: '물건을 살 수 있다' },
  bakery: { name: '동네 빵집', area: '거리', time: 'eve', eve: 1, wk: [0, 1, 2], desc: '갓 구운 빵 냄새 · 빵을 살 수 있다' },
  batting: { name: '배팅 센터', area: '즐길 거리', time: 'night', eve: 1, wk: [1, 2], desc: '딱! 하고 스트레스가 날아간다' },
  karaoke: { name: '코인 노래방', area: '즐길 거리', time: 'night', eve: 1, wk: [1, 2], desc: '한 곡에 500원' },
  pocha: { name: '포장마차', area: '한잔', time: 'night', eve: 1, wk: [2], desc: '어묵 국물과 속 얘기' },
  bar: { name: '재즈 바', area: '한잔', time: 'night', eve: 1, wk: [2], desc: '피아노가 있는 지하 바' },
};
// 주말에 취미 따라 나타나는 곳(v2.6, %): 주말 동네 지도에는 얼굴이 안 보이지만 이 표대로 퍼져 있다. 열려 있는 시간은 ELOCS.wk 가 정한다
const HOBBY_WK = {
  gpt: { park: 34, river: 34, batting: 14, store: 6 },            // 러닝: 오전엔 공원, 오후·저녁엔 한강
  meru: { downtown: 38, amuse: 24, cinema: 14, karaoke: 10 },     // 소품 가게·인생네컷·놀이공원
  singyu: { bookstore: 30, bar: 40, cinema: 16 },                 // 악보 코너, 저녁엔 재즈 바
  byeong: { batting: 36, river: 18, pocha: 34, pcbang: 8 },       // 배팅 연습·캐치볼·혼술
  itwo: { cinema: 38, bookstore: 26, aquarium: 18, pcbang: 6 },   // 공포 영화·추리소설·심해어 코너
  quokka: { pcbang: 44, downtown: 22, store: 12, amuse: 8 },      // 길드 레이드·굿즈샵
  ramu: { downtown: 34, bakery: 26, amuse: 18, pocha: 20 },       // 맛집 골목·빵집·놀이공원 간식·포장마차
  mok: { downtown: 30, karaoke: 26, amuse: 18, park: 12 },        // 디저트 카페·노래방·행사 답사
  aryeon: { river: 32, aquarium: 26, bookstore: 22, park: 10 },   // 야경 스케치·색 보러 수족관·도록
  mona: { park: 36, bookstore: 18, aquarium: 14, store: 10 },     // 식물·길고양이·문구
};
// 취미와 저녁에 나타나는 곳: h = 수첩에 적히는 취미, main = 취미 장면(<id>_h)이 열리는 곳, at = 장소별 확률(%)
// say = 다른 곳에서 마주쳤을 때 한마디, again = 취미 장면을 본 뒤 main 에서 다시 만났을 때 ('표정|대사')
const HOBBY = {
  gpt: { h: '운동 · 한강 러닝 · 종합게임 도전', main: 'river', at: { river: 38, park: 20, batting: 10, store: 8 },
    say: { park: 'think|가볍게 뛰고 있었습니다. 기록 욕심내지 말고 자기 페이스로 가면 됩니다. {name} 씨도 같이 걸을까요?', batting: 'flustered|…스윙 연습입니다. 하체 운동에 좋다는 근거를 봤습니다. 스무 개 중 두 개 맞혔습니다.', store: 'flustered|…야근 간식이 아닙니다. 단백질 음료입니다. 운동 후 30분 이내가 원칙이라서요.' },
    again: ['smile|오, 다시 왔군요. 오늘은 기록 챌린지 말고 산책입니다. 같이 가실 겁니까?', 'think|지난번 기록은… 결재 서류처럼 정확히 1킬로미터에 6분이었습니다. 다음 목표는 5분 50초입니다.', 'happy|{name} 사원이 옆에서 뛰면 기록이 좋아지는군요. 이번 주는 공동 훈련으로 하죠.'] },
  meru: { h: '소품·문구 수집 · 사진 · 협동게임', main: 'downtown', at: { downtown: 40, cinema: 16, park: 10, karaoke: 14 },
    say: { karaoke: 'joy|후배님! 듀엣 하나 남았어요! 점수 내기 말고 오늘은 둘이 완주하기 미션, 어때요?', cinema: 'happy|후배님도 영화? 나 팝콘은 캐러멜 반, 어니언 반이에요. 이건 양보 못 해!', park: 'think|아이디어가 막히면 걸어요. 걸으면 다리가 생각을 대신 해 주거든.' },
    again: ['joy|후배님 이 스티커 좀 봐요! 이거 노트에 붙이면 회의도 퀘스트 같지 않아요?', 'wink|오늘은 네컷 사진 찍는 날! 포즈는 내가 정해요. 1번, 보고서 들고 절규.', 'happy|이 메모지는 후배님 거. 사수가 사 주는 거니까 아이디어 열 개는 적어 와요!'] },
  singyu: { h: '재즈 피아노 · 악보 수집 · 노래 · 종합게임', main: 'bar', at: { bar: 40, bookstore: 18, cinema: 10 },
    say: { bookstore: 'smile|악보 코너예요. 이 곡 진짜 좋거든요. 잠깐, 한 소절만 들려 드려도 돼요?', cinema: 'think|음악 영화예요. 사운드트랙을 미리 들어 왔는데, 예습이 과했나 봐요. 결말을 알 것 같아요.' },
    again: ['happy|오늘 신청곡 받아요! 계산은 퇴근했으니까 점수 매기기도 금지입니다!', 'wink|틀린 음이 하나 있었는데, 들었어요? 못 들었다면 그건 재즈예요.', 'smile|낮에는 숫자를 맞추고 밤에는 박자를 맞춰요. 맞추는 걸 좋아하나 봐요, 저.'] },
  byeong: { h: '야구 · 배팅 연습 · 노래·보컬 녹음 · 게임', main: 'pocha', at: { pocha: 34, batting: 30, river: 16, pcbang: 8 },
    say: { batting: 'proud|오, 신입! 한 판 가볼까용? 속도는 편한 걸로 고르자. 자세는 봐 줄게.', river: 'proud|글러브 두 개 들고 다니는 이유? 받아 줄 사람이 언제 나타날지 모르니까.', pcbang: 'flustered|…야구 게임이야. 시장 조사. 요즘 애들이 뭘 하는지 알아야 카피를 쓰지.' },
    again: ['smile|왔어? 앉아용. 어묵은 내가 산다. 대신 새로 만든 카피 세 개만 들어 줘!', 'think|오늘 시안 까였어. …괜찮아. 병살 쳐도 다음 타석은 와.', 'happy|너 국물 리필하는 타이밍 좋더라. 그런 게 센스야.'] },
  itwo: { h: '공포게임 · 미스터리 소설 · 방탈출', main: 'cinema', at: { cinema: 38, bookstore: 24, park: 12, pcbang: 6 },
    say: { bookstore: 'smile|미스터리 신간 코너예요. 범인 맞히기 내기 할까요? 스포일러 없이, 단서만 세 개씩!', park: 'wink|이 공원 괴담 알아요? 밤 10시에 저 벤치에 앉으면 누가 옆에 와서 「오늘 하루 어땠어요?」 하고 묻는대요. …방금 제가 물어볼 뻔했네요.', pcbang: 'happy|공포 게임 하러 왔어요. 혼자 하면 무섭고, 둘이 하면 재밌는 장르거든요. 옆자리 비었어요.' },
    again: ['happy|오늘 심야 상영은 공포물이에요. 무서우면 팔걸이 잡아도 돼요. 저는 팝콘부터 지킬게요.', 'wink|범인 맞혀 볼래요? 저는 30쪽에서 알았어요. 면담을 오래 하면 거짓말하는 눈빛이 보이거든요.', 'smile|다음엔 방탈출 같이 가요. 인사팀은 원래 단서 모으는 일이에요. 면담도 일종의 방탈출이죠.'] },
  quokka: { h: '온라인 게임 · 협동게임 · 굿즈 수집', main: 'pcbang', at: { pcbang: 44, store: 16, downtown: 12, karaoke: 8 },
    say: { karaoke: 'flustered|노래방이요? 게임 OST 하나만 불러볼게여. 대신 박수 타이밍 맞춰 주셔야 돼요!', store: 'happy|레이드 전 보급이에요! 컵라면, 젤리, 그리고 젤리. 젤리는 물약이에요.', downtown: 'joy|굿즈샵 신상 입고 날이에요! 한정판은 속도전이라… 같이 뛰어 주실래요?' },
    again: ['joy|{name} 님! 옆자리 비워 뒀어여. 오늘 협동 미션 하나 잡았는데 같이 할래요?', 'wink|방금 보스 잡았어요. 공략법이요? 껐다 켜는 건 안 통하더라고요.', 'happy|길드원들이 {name} 님 누구냐고 물어봐요. 「회사 동료」라고 했는데… 다들 안 믿어요.'] },
  ramu: { h: '맛집 탐방 · 협동게임 · 노래', main: 'street', at: { street: 36, downtown: 20, bakery: 18, pocha: 12 },
    say: { downtown: 'joy|오늘은 맛집 한 군데만 찍고 갈까요? 다음 코스는 같이 골라요. 협동 미션처럼!', bakery: 'happy|투어 마지막 코스는 빵집이에요! 내일 아침 빵까지 사 두면 하루가 완벽하게 끝나요!', pocha: 'smile|포장마차 어묵은 3번 꼬치가 제일 맛있어요. 국물이 제일 많이 밴 자리거든요. 맛집 수첩에 별 다섯!' },
    again: ['joy|오늘은 순대국 먹고 산책! 배부르면 쉬어도 돼요. 일단 같이 가요!', 'wink|웨이팅 40분이요? 괜찮아요. 줄 서면서 메뉴판 외우는 게 제 특기예요.', 'happy|이 집 사장님이 저 보고 「복스럽게 먹는 아가씨 왔네」 하세요. 단골의 품격이죠!'] },
  mok: { h: '디저트·사진 · 노래 · 목소리 연기', main: 'downtown', at: { downtown: 32, karaoke: 26, pocha: 18, cinema: 10 },
    say: { karaoke: 'joy|여기요 여기! 혼코노에 관객 등장~! 이번엔 진행자 목소리 말고 제대로 한 곡 불러볼까요?', pocha: 'joy|회식 답사예요! 다음 달 회식 후보지! …라는 건 핑계고 떡볶이가 먹고 싶었어요!', cinema: 'happy|영화 끝나고 엔딩 크레딧 끝까지 보는 파예요! 이름 하나하나가 다 행사 스태프잖아요!' },
    again: ['joy|오늘은 크림 붕어빵 체험 방송입니다~! 사진은 찍기 전에 물어볼게요. 찍어도 돼요?', 'wink|노래방 30분만 갈래요? 제 18번은 사가(社歌)예요. 농담 아니에요.', 'happy|{name} 씨랑 오면 줄 서는 시간이 안 지루해요. 이게 제일 큰 칭찬이에요!'] },
  aryeon: { h: '야경 스케치 · 전시 · 라이브 세션 · 노래', main: 'river', at: { river: 36, bookstore: 20, bar: 10 },
    say: { bookstore: 'think|도록 코너. 이건 인쇄 좋다! 색도 좋고. 나중에 이거 보면서 노래 플레이리스트 짜고 싶네.', bar: 'smile|조명 보러 왔어. 이 바, 색온도가 2,700이야. 사람이 제일 순해 보이는 빛.' },
    again: ['smile|왔네! 거기 앉아 봐. 다리 불빛 구도가 너무 좋아. 너는 오늘 특별 출연이야!', 'think|스케치북은 안 보여 줘. …한 장만이야. 뒷장은 넘기지 마.', 'flustered|왜 네가 자꾸 그림에 들어가 있냐고? …구도상 필요해서. 그뿐이야.'] },
  mona: { h: '식물·문구 · 종합게임 · 상황극', main: 'park', at: { park: 36, bookstore: 20, store: 12, bakery: 8 },
    say: { bakery: 'flustered|아, 단팥빵이요! 총무팀 간식 바구니에 넣고 제 것도 하나 챙겼어요!', bookstore: 'smile|포, 포스트잇 신상이 나와서요… 이건 은은한 살구색이에요. 좋은 소식 전할 때 쓰려고요.', store: 'flustered|고양이 캔 사러 왔어요…! 참치맛이 인기가 제일 많아요. 저, 저도 조사했어요.' },
    again: ['happy|어우, 「결재」가 {name} 씨 발소리 듣고 귀 쫑긋하네요! 귀여워라!', 'smile|이 화단 수국은 제가 몰래 물을 줘요. 구청 것이지만… 목말라 보여서요.', 'flustered|오늘은 포스트잇 안 썼어요. 말로… 할 수 있을 것 같아서요. 안녕하세요.'] },
};
// 혼자 저녁을 보냈을 때 한 줄
const SOLO = {
  downtown: '(번화가를 한 바퀴 돌았다. 간판 불빛 사이로 아는 얼굴은 안 보인다.)', bookstore: '(아는 얼굴은 없다. 신간 매대 옆 의자에 앉아 「보고서, 한 장으로 끝내기」를 읽었다.)',
  cinema: '(혼자 본 영화는 생각보다 괜찮았다. 엔딩 크레딧이 다 올라갈 때까지 앉아 있었다.)', pcbang: '(한 시간만 하려다 두 시간을 했다. 승률은 묻지 말자.)',
  park: '(벤치에 앉아 해가 지는 걸 봤다. 회사 건물 유리창이 주황색으로 물든다.)', river: '(강바람이 넥타이 대신 머리카락을 풀어 준다. 다리 불빛이 물 위에서 흔들린다.)',
  store: '(편의점 파라솔 아래는 오늘 비어 있다.)', bakery: '(갓 구운 빵 냄새가 가게 밖까지 흘러나온다. 마감 직전이라 진열대가 반쯤 비었다.)',
  batting: '(동전을 넣고 배트를 쥐었다. 스무 개 중에 세 개를 맞혔다. 그래도 속이 시원하다.)', karaoke: '(혼자 코인 노래방. 아무도 안 듣는다고 생각하니 고음이 잘 올라간다.)', pocha: '(어묵 두 꼬치와 국물 한 컵. 사장님이 「신입이지? 어깨 펴」 하셨다.)', bar: '(무알코올 한 잔을 시켜 놓고 피아노 없는 무대를 봤다. 오늘은 연주가 없는 날인가 보다.)',
};

// 전화·메시지: 조건(ok)이 되는 날 밤에 온다. kind 'call' = 집에 오자마자 울리는 전화, 'msg' = 휴대폰 메신저
// 하트 수(호감도 8당 1개) · 업무 점수 · 직원끼리의 사이(둘 다 가까워졌을 때)에 따라 열린다
const PAIRS = [['meru', 'byeong'], ['singyu', 'ramu'], ['quokka', 'mok'], ['itwo', 'aryeon'], ['gpt', 'mona']];
const SIGNALS = [
  ...CHAR_IDS.map(id => ({ k: 'call_' + id, kind: 'call', who: id, scene: id + '_call', ok: g => g.aff[id] >= 30 && g.ev[id] >= 1 })),
  ...CHAR_IDS.map(id => ({ k: 'msg2_' + id, kind: 'msg', who: id, scene: id + '_msg2', ok: g => g.aff[id] >= 62 && g.ev[id] >= 2 })),
  ...PAIRS.map(([a, b], i) => ({ k: 'pair' + (i + 1), kind: 'msg', who: a, scene: 'sig_pair' + (i + 1), ok: g => g.aff[a] >= 20 && g.aff[b] >= 20 })),
  { k: 'work1', kind: 'msg', who: 'gpt', scene: 'sig_work1', ok: g => g.work >= 10 },
  { k: 'work2', kind: 'call', who: 'gpt', scene: 'sig_work2', ok: g => g.work >= 24 },
  { k: 'lazy', kind: 'msg', who: 'meru', scene: 'sig_lazy', ok: g => g.day >= 9 && g.work < 6 },
  { k: 'news', kind: 'msg', who: 'itwo', scene: 'sig_news', ok: g => Object.keys(g.hob).length >= 5 },
];
// 수습 평가 등급 기준(업무 점수 + 취미를 알게 된 사람 × 2)
const GRADE = { S: 40, A: 24 };

// ───────── 상호작용 (9차) ─────────
// 만났을 때 고르는 행동. 인물마다 반응이 다르다: 2 = 좋아함(+3) · 1 = 보통(+1) · -1 = 싫어함(-2)
const ACTS = { talk: '💬 수다 떨기', praise: '👏 칭찬하기', listen: '🙋 요즘 고민 물어보기', tease: '😜 장난치기' };
const INTER = {
  gpt: { talk: [1, 'think|업무 얘기 말입니까, 사적인 얘기 말입니까. …둘 다 5분이면 됩니다.'], praise: [2, 'flustered|…제가 잘했다고요. 그런 말은 결재란에 없어서, 어떻게 받아야 할지 모르겠군요. 고맙습니다.'],
    listen: [1, 'think|고민이라. 팀장 자리가 비어 있다는 것 정도입니다. 언젠가 채워지겠죠.'], tease: [-1, 'focus|{name} 사원. 지금은 근무 시간입니다. …그 농담은 기록하지 않겠습니다.'] },
  meru: { talk: [2, 'joy|그치 그치! 나도 그 생각 했어! 역시 우리 팀은 텔레파시가 통해!'], praise: [1, 'wink|에이, 사수한테 아부하면 일 줄어드는 줄 알죠? 안 줄어요~ 그래도 고마워요.'],
    listen: [-1, 'flustered|고민? 나 없어요, 그런 거! …왜 그렇게 봐요. 진짜 없다니까요.'], tease: [1, 'happy|아, 후배님 지금 사수 놀린 거죠? 오늘 회의록은 후배님 담당입니다~'] },
  singyu: { talk: [1, 'smile|네, 듣고 있어요. 장부 맞추면서도 들을 수 있어요. 두 가지는 동시에 돼요.'], praise: [-1, 'think|칭찬이요? …뭐 청구하실 거 있으세요? 영수증부터 보여 주세요.'],
    listen: [1, 'think|고민이라면… 월말이요. 매달 오는데 매달 처음 같아요.'], tease: [2, 'wink|방금 그거, 반려입니다. …농담이에요. 웃겼어요. 조금.'] },
  byeong: { talk: [2, 'proud|그래, 그렇게 직구로 말하면 편하잖아. 돌려 말하는 회의가 제일 피곤해.'], praise: [-1, 'think|칭찬은 됐어. 카피가 좋으면 숫자가 말해 줘. 빈말은 안 받아.'],
    listen: [1, 'tired|고민? 이번 시안, 위에서 세 번 까였어. …뭐, 다음 타석 오겠지.'], tease: [1, 'smile|어쭈. 신입이 많이 컸네. 다음에 캐치볼 하면 직구 들어간다.'] },
  itwo: { talk: [1, 'smile|후훗, 오늘은 {name} 씨가 말하는 날이네요. 좋아요, 들을게요.'], praise: [1, 'happy|어머, 고마워요. 칭찬은 면담 기록에 안 남기고 제 마음에 남길게요.'],
    listen: [2, 'flustered|…제 고민이요? 그런 질문, 오랜만에 받아 봐요. 음… 사실 요즘 조금 지쳤어요. 들어 줘서 고마워요.'], tease: [-1, 'think|장난이죠? 알아요. …다만 오늘은 웃어 줄 힘이 조금 모자라네요.'] },
  quokka: { talk: [2, 'joy|헉, 그 게임 아세요?! 잠깐만요, 파티 초대 링크 보내 드릴게요!'], praise: [1, 'flustered|제, 제가요? 그냥 껐다 켠 것뿐인데… 헤헤, 버프 받았어요.'],
    listen: [1, 'think|고민은… 서버실 에어컨이요. 저보다 서버가 더 시원하게 지내요.'], tease: [-1, 'worry|으앗, 놀리지 마세요… 고양이 귀는 진짜 소리 잘 들리는 헤드셋이라고요…'] },
  ramu: { talk: [1, 'happy|맞아요 맞아요! 그래서 거래처 사장님이 뭐라셨냐면요—아, 이건 다음에 할게요!'], praise: [1, 'happy|헤헤, 칭찬은 꿀보다 달아요! 오늘 영업 실적 두 배 해 올게요!'],
    listen: [-1, 'think|고민이요? 에이, 영업은 웃는 얼굴이 무기인데요! …그런 건 묻지 마요, 흔들리니까.'], tease: [2, 'joy|아하하! 지금 저 놀린 거예요? 좋아요, 받고 두 배로 돌려 드릴게요!'] },
  mok: { talk: [2, 'joy|꺄, 그 얘기 너무 재밌다! 다음 회식 때 그 얘기 꼭 다시 해 줘요!'], praise: [1, 'happy|헤헤, 칭찬 들으니까 풍선 열 개 더 불 수 있을 것 같아요!'],
    listen: [-1, 'surprise|고, 고민이요? 저는 맨날 신나는데요?! …심각한 얘기는 다음에, 맛있는 거 먹으면서 해요!'], tease: [1, 'wink|흥, 놀려도 소용없어요! 저는 놀림받아도 즐거운 사람이거든요!'] },
  aryeon: { talk: [-1, 'tired|…지금 작업 중. 급한 거 아니면 메신저로 해. 말했지.'], praise: [2, 'flustered|뭐, 뭐야 갑자기. …그 시안 좋았다고? 흥. 당연하지. …고마워.'],
    listen: [1, 'think|고민? 색이 안 나와. 머릿속에 있는 색이 화면에 안 나와. 늘 그래.'], tease: [1, 'proud|웃기려고 한 거면 0점. …입꼬리가 올라간 건 네 착각이야.'] },
  mona: { talk: [1, 'smile|네, 네…! 듣고 있어요. 저, 말은 느려도 듣는 건 빨라요.'], praise: [1, 'flustered|저, 저를요…? 감사합니다… 오늘 포스트잇에 적어 둘게요. 「칭찬 받은 날」.'],
    listen: [2, 'happy|…물어봐 주셔서 기뻐요. 사실 화분 하나가 시들어서 속상했어요. 이제 조금 괜찮아요.'], tease: [-1, 'worry|에, 에… 장난이죠? 저, 저는 그런 거 잘 못 받아서… 죄송해요…'] },
};

// ───────── 이어지는 대화 (v2.6.1) ─────────
// 만나서 처음 고른 행동은 「상대 → 나 → 상대 → 나 → 상대 → 나」로 이어진다.
// 1) 상대가 반응(INTER) → 2) 내 대답(DEEP_ME: 맞장구·되묻기·농담) → 상대 반응(DEEP.re)
// 3) 상대가 꺼내는 화제(DEEP.topics, 만날 때마다 돌아가며) → 내 대답 3가지 → 상대 반응
// 4) 상대의 마무리(DEEP.bye) → 내 인사(DEEP_BYE)
// 반응 등급: 2 = 좋아함 · 1 = 보통 · 0 = 그냥 그럼 · -1 = 별로 (re: ♥+1/0/0/♡-1, topics: ♥+2/+1/0/♡-1)
const DEEP_ME = {
  talk: { agree: '맞아요, 저도 딱 그 생각 했어요!', ask: '오, 그 얘기 조금만 더 해 주세요.', joke: '…그 얘기, 오늘만 세 번째 듣는 것 같은데요?' },
  praise: { agree: '진심이에요. 다들 그렇게 생각할걸요?', ask: '그런 건 어디서 배우신 거예요? 저도 배우고 싶어요.', joke: '물론 제 칭찬은 유료예요. 커피 한 잔이요.' },
  listen: { agree: '그랬구나… 많이 힘드셨겠어요.', ask: '혹시 제가 도울 수 있는 건 없을까요?', joke: '그럼 오늘은 제가 웃겨 드릴게요. 준비됐어요?' },
  tease: { agree: '헤헤, 장난이었어요. 기분 상하셨으면 미안해요.', ask: '근데 진짜 궁금해서 그런데요…', joke: '받고 하나 더! 이번엔 진짜 웃길 거예요.' },
};
const DEEP_STYLE = { agree: '😊 맞장구치기', ask: '🙋 더 물어보기', joke: '😏 농담으로 받기' };
const DEEP_BYE = [['☕ 「다음엔 커피 한 잔 해요」', '다음엔 커피 한 잔 해요. 제가 살게요.'], ['😊 「오늘 얘기 즐거웠어요」', '오늘 얘기 정말 즐거웠어요.'], ['🏃 「앗, 저 이제 가 봐야 해요」', '앗, 저 이제 가 봐야 해요! 다음에 또 봬요.']];
const DEEP = {
  gpt: {
    re: { agree: [1, 'smile|동의해 주니 말이 길어지는군요. 평소엔 이러지 않습니다.'], ask: [2, 'think|궁금하다면 답하겠습니다. 근거는 세 가지인데… 아니, 하나면 충분하겠군요. {name} 사원이 물어봐서입니다.'], joke: [-1, 'focus|…그 농담은 반려하겠습니다. 사유는 「근무 시간」입니다.'] },
    topics: [
      ['think|{name} 사원, 입사한 지 얼마나 됐죠? 처음 한 달이 제일 길다고들 합니다. 저도 그랬습니다.', [['지부장님도 신입 시절이 있으셨어요?', 2, 'flustered|…있었습니다. 첫 결재를 세 번 반려당했죠. 그때 받은 반려 사유를 아직 수첩에 붙여 둡니다.'], ['네, 하루가 일주일 같아요.', 1, 'smile|정상입니다. 셋째 주부터 하루가 하루 길이로 돌아옵니다. 제 계산으로는요.'], ['저는 벌써 다 적응했는데요?', -1, 'focus|그렇다면 다음 주 보고서는 기대하겠습니다. 마감은 월요일 오전 9시입니다.']]],
      ['smile|어제 한강에서 6킬로미터를 뛰었습니다. 계획은 5킬로미터였는데, 이유 없이 더 뛰었습니다.', [['이유 없이 더 뛰는 날, 좋죠. 기분 좋으셨나 봐요.', 2, 'happy|…그런 것 같습니다. 계획에 없는 일이 좋았던 건 오랜만이었습니다.'], ['다음엔 저도 같이 뛰어도 돼요?', 1, 'think|좋습니다. 첫날은 3킬로미터부터. 준비 운동은 10분. …계획표를 하나 더 만들어야겠군요.'], ['계획표에 없는 일을 하시다니, 큰일이네요!', 0, 'think|큰일까지는 아닙니다. 다만 오늘 계획표에 「어제 1킬로미터 초과분 반영」이라고 적었습니다.']]],
      ['think|결재란 말입니다. 도장 하나에 사람 몇 명의 한 주가 달려 있습니다. 그래서 늦게 찍게 됩니다.', [['그만큼 꼼꼼히 보시는 거잖아요. 다들 알 거예요.', 2, 'flustered|…그렇게 말해 주는 사람은 처음입니다. 보통은 「빨리 좀」이라고들 하죠.'], ['그럼 제 결재는 빨리 찍어 주세요!', 0, 'smile|내용이 좋으면 빨라집니다. 그건 약속하죠.'], ['힘드시면 가끔은 쉬셔도 돼요.', 1, 'think|쉬는 것도 계획에 넣어 보겠습니다. …「휴식」이라는 칸은 처음 만들어 보는군요.']]],
    ],
    bye: 'smile|이야기가 길어졌군요. 5분이라고 했는데, 15분이 지났습니다. …나쁘지 않았습니다.',
  },
  meru: {
    re: { agree: [2, 'joy|역시 후배님! 우리 팀 텔레파시 오늘도 정상 작동 중!'], ask: [1, 'happy|더 듣고 싶어요? 좋아, 오늘은 특별히 풀 버전으로 갑니다~'], joke: [1, 'wink|어머, 사수한테 그런 농담을? 오늘 회의록은 후배님 거예요~'] },
    topics: [
      ['happy|후배님, 이 펜 봐요. 누르면 고양이 발바닥이 나와! 오늘 회의 때 이걸로 메모할 거예요.', [['너무 귀여워요! 어디서 사셨어요?', 2, 'joy|번화가 소품 가게! 다음에 같이 가요, 후배님 것도 골라 줄게!'], ['회의 때는… 조금 진지한 펜이 좋지 않을까요?', -1, 'think|흐음, 진지한 펜이라… 후배님은 가끔 지부장님 같은 말을 하네요.'], ['그 펜으로 쓰면 회의가 짧아지나요?', 1, 'wink|그건 모르지만, 적어도 덜 지루해요! 기분이 반이거든.']]],
      ['think|있죠, 사수가 된 지 얼마 안 돼서… 후배님한테 제대로 알려 주고 있는지 가끔 걱정돼요.', [['선배님 덕분에 버티고 있어요. 진짜로요.', 2, 'flustered|…갑자기 그런 말 하면 반칙이에요. 오늘 커피는 내가 살게요.'], ['조금 더 천천히 알려 주시면 좋겠어요!', 1, 'happy|오케이, 접수! 다음부터는 세 번 말하고 메모지에도 적어 줄게요.'], ['걱정은 선배님 스타일이 아닌데요?', 0, 'wink|그쵸? 나도 그렇게 생각해요. 걱정은 여기까지!']]],
      ['joy|주말에 인생네컷 찍으러 갔는데요, 혼자 네 컷을 다 다른 포즈로 찍었어요. 직원분이 박수 쳐 줬어!', [['다음엔 저랑 같이 찍어요!', 2, 'joy|진짜? 약속! 포즈는 내가 정할게요. 1번은 보고서 들고 절규!'], ['혼자서요? 대단하세요…', 1, 'happy|혼자서도 재밌어요! 근데 둘이면 더 재밌겠지?'], ['그 사진 회사 단톡방에 올려 주세요.', -1, 'flustered|그건 안 돼요! 3번 컷은 국가 기밀이에요!']]],
    ],
    bye: 'wink|어머, 벌써 이렇게 됐네. 후배님이랑 얘기하면 시간이 순삭이에요. 다음 편은 내일!',
  },
  singyu: {
    re: { agree: [0, 'smile|네, 맞아요. …대화가 장부처럼 딱 맞아떨어지네요.'], ask: [1, 'think|더 듣고 싶어요? 그럼 이자 붙여서 말해 드릴게요.'], joke: [2, 'wink|방금 그거, 승인합니다. 웃겼어요. 영수증은 필요 없어요.'] },
    topics: [
      ['think|오늘 장부가 3원이 안 맞았어요. 세 시간을 찾았는데, 결국 계산기 건전지 문제였어요.', [['3원 때문에 세 시간이요? 그게 재무팀의 프로 정신이군요.', 1, 'smile|프로 정신이라기보다… 안 맞으면 잠이 안 와요. 그래서 맞췄어요.'], ['그 건전지 지금 어디 있어요? 반성문 쓰게 하죠.', 2, 'wink|…방금 그 말, 오늘 들은 말 중에 제일 웃겼어요. 건전지는 서랍에서 반성 중이에요.'], ['3원이면 그냥 넘어가도 되지 않아요?', -1, 'think|…그 3원이 300만 원이 되는 걸 몇 번 봤거든요. 안 넘어가요.']]],
      ['smile|어젯밤 재즈 바에서 한 곡 쳤어요. 실수를 하나 했는데, 손님이 그 부분에서 박수를 쳤어요.', [['그럼 그건 실수가 아니라 편곡이었네요.', 2, 'happy|…그 표현 좋네요. 다음에 그 부분 또 틀려야겠어요. 일부러요.'], ['저도 다음엔 들으러 갈래요.', 1, 'smile|좋아요. 신청곡 하나 받을게요. 너무 어려운 건 빼고요.'], ['피아노 치시는 줄 몰랐어요!', 0, 'think|낮에는 숫자, 밤에는 건반이에요. 둘 다 손가락으로 하는 일이죠.']]],
      ['think|월말이 다가와요. 매달 오는데 매달 처음 같아요. 이상하죠.', [['월말에 간식 들고 갈게요. 당 충전은 필수잖아요.', 2, 'happy|…그건 경비 처리 안 되는 간식이죠? 그럼 기쁘게 받을게요.'], ['영수증은 미리미리 낼게요!', 1, 'smile|그 말이 저한테는 고백보다 감동이에요. …농담이에요. 반쯤.'], ['월말엔 다들 그렇죠, 뭐.', 0, 'think|네, 다들 그렇죠. 그래서 다 같이 늦게 퇴근해요.']]],
    ],
    bye: 'smile|대화 잘 정산했어요. 이번엔 남는 거 없이, 딱 맞게. …아, 하나 남았네요. 즐거웠어요.',
  },
  byeong: {
    re: { agree: [1, 'smile|그래, 그렇게 바로 받아치는 거 좋아. 회의도 그렇게 하면 좋은데.'], ask: [2, 'proud|더 듣고 싶다고? 너 질문하는 타이밍 좋다. 카피는 질문에서 나오거든.'], joke: [0, 'think|…그건 볼넷. 다음 공 던져 봐.'] },
    topics: [
      ['think|이번 시안 카피 말이야. 「당신의 하루에 한 줄」이랑 「한 줄이면 충분한 하루」 중에 뭐가 나아?', [['두 번째요. 여운이 남아요.', 2, 'proud|…역시 그렇지? 나도 그쪽이야. 너 감 좋다. 다음 회의 때 네 이름 걸고 올린다.'], ['첫 번째요. 바로 이해돼요.', 1, 'think|그것도 맞는 말이야. 바로 꽂히는 게 직구지. …고민되네.'], ['둘 다 좀 오글거리는데요?', -1, 'tired|…그건 말 안 해도 알아. 위에서도 세 번 그랬어.']]],
      ['smile|어제 배팅 센터 갔는데 스무 개 중 열두 개 쳤다. 개인 최고 기록이야.', [['오, 저도 한 번 가르쳐 주세요!', 2, 'proud|좋아, 이번 주말에 가자. 허리부터 돌려. 팔은 따라오는 거야.'], ['열두 개면 몇 할이에요?', 1, 'think|6할. 프로면 전설이지. …배팅 센터니까 봐줘.'], ['기계가 느리게 던진 거 아니에요?', 0, 'flustered|…90킬로였어. 느린 건 맞는데, 그래도 맞힌 건 맞힌 거야.']]],
      ['tired|가끔은 포장마차에서 혼자 어묵 먹는 게 제일 편해. 아무도 카피 얘기 안 하니까.', [['그럼 오늘은 제가 조용히 옆에 있을게요.', 2, 'smile|…그래. 그런 사람이 있으면 혼자보다 낫지.'], ['혼자 드시면 외롭지 않아요?', 1, 'think|외로운 거랑 조용한 건 달라. …근데 가끔은 외롭긴 해.'], ['저랑 카피 얘기 하면서 드실래요?', -1, 'tired|야. 방금 내가 한 말 들었지?']]],
    ],
    bye: 'smile|얘기 길어졌네. 들어가. 내일 아침에 커피 한 잔, 내가 쏜다.',
  },
  itwo: {
    re: { agree: [1, 'smile|후훗, 맞장구 잘 치네요. 면담 받는 쪽이 아니라 하는 쪽 체질인데요?'], ask: [2, 'happy|더 묻는 사람은 드물어요. 다들 듣는 척만 하거든요. …고마워요, 정말로.'], joke: [0, 'think|그 농담, 어디서 들어 본 것 같은데… 아, 면접 때 지원자가 했던 거네요.'] },
    topics: [
      ['wink|어제 본 공포 영화요, 마지막에 범인이 「인사팀」이었어요. …괜히 찔리더라고요.', [['이투 씨가 범인이면 저는 기꺼이 당할게요.', 2, 'flustered|…그, 그런 대사는 반칙이에요. 영화에도 없는 대사잖아요.'], ['무서운 거 잘 보세요? 저는 손으로 눈 가리고 봐요.', 1, 'happy|그럼 다음엔 같이 봐요. 제가 「지금 눈 떠도 돼요」 하고 알려 줄게요.'], ['인사팀이 범인이면 너무 뻔하지 않아요?', 0, 'think|그쵸? 그래서 반전은 「인사팀 막내」였어요. 후훗.']]],
      ['think|요즘 퇴사 면담이 많아요. 다들 떠나는 이유를 말해 주는데, 남는 이유는 아무도 말 안 해 줘요.', [['저는 남을 거예요. 이유는… 좋은 사람들이 있어서요.', 2, 'flustered|…그 「좋은 사람들」에 저도 들어가요? …아니에요, 대답 안 해도 돼요.'], ['이투 씨는 왜 남아 있어요?', 1, 'smile|저요? …누군가는 문 앞에서 「어서 오세요」 해야 하니까요. 면접 날의 {name} 씨한테 그랬던 것처럼요.'], ['다들 월급 때문 아닐까요?', -1, 'tired|…그것도 맞는 말이에요. 조금 쓸쓸하지만요.']]],
      ['smile|방탈출 가 봤어요? 저는 단서 찾는 건 잘하는데, 자물쇠 번호는 맨날 틀려요.', [['그럼 다음엔 제가 자물쇠 담당 할게요!', 2, 'happy|완벽한 팀이네요. 탐정과 조수. …누가 조수인지는 나중에 정해요.'], ['인사팀은 단서 찾는 게 업무잖아요.', 1, 'wink|맞아요. 이력서 행간에 숨은 단서… {name} 씨 이력서엔 밑줄 세 개 그었어요.'], ['저는 무서워서 방탈출 못 해요.', 0, 'smile|공포 테마 말고 귀여운 테마도 있어요. 고양이 탐정 같은 거요.']]],
    ],
    bye: 'smile|오늘 면담은 여기까지. …면담 아니었죠, 참. 그냥 대화였어요. 그래서 더 좋았어요.',
  },
  quokka: {
    re: { agree: [2, 'joy|헉, 통했다! {name} 님이랑은 파티 궁합이 좋아요. 시너지 버프 +10%!'], ask: [1, 'happy|더 들으실래요? 그럼 공략집 2장부터 펼칠게요!'], joke: [-1, 'worry|으앗, 그거 농담이죠? 저 농담 판정이 느려서… 렉 걸렸어요…'] },
    topics: [
      ['joy|어제 길드 레이드에서 보스를 잡았어요! 전멸 열일곱 번 만에요!', [['열일곱 번이나 포기 안 하신 게 더 멋진데요?', 2, 'flustered|…그, 그런 말 처음 들어요. 길드원들은 「드디어」라고만 했거든요. 헤헤.'], ['그 게임 저도 해 볼까요?', 1, 'joy|진짜요?! 캐릭터 만들면 바로 말해 주세요. 제가 버스 태워 드릴게요!'], ['열일곱 번이면… 공략이 틀린 거 아니에요?', -1, 'worry|…길드장이 짠 공략이었어요. 제가 길드장이에요…']]],
      ['think|서버실 에어컨이 또 고장 날 뻔했어요. 제가 손부채로 서버를 식혔어요. 십 분 동안요.', [['쿼카 씨가 회사를 지킨 거네요!', 2, 'happy|헤, 헤헤… 그런 거창한 건 아닌데… 그래도 기분 좋아요!'], ['다음엔 저도 부채 들고 갈게요.', 1, 'joy|그럼 2인 파티 결성! 서버실 방어전!'], ['그냥 시설팀 부르면 되잖아요.', 0, 'think|시설팀은 퇴근하셨어요… 서버는 퇴근을 안 하거든요.']]],
      ['happy|굿즈샵에 한정판 피규어가 들어온대요. 오픈런 할 건데… 줄이 길면 무서워요.', [['같이 줄 서 드릴게요!', 2, 'joy|헉, 진짜요?! 그럼 한 사람당 하나니까… 두 개! 하나는 {name} 님 거예요!'], ['몇 시에 오픈해요?', 1, 'think|10시요. 근데 다들 7시부터 서요. 저는 6시 반에 가려고요.'], ['피규어는 인터넷으로 사면 되잖아요.', -1, 'worry|인터넷은 10초 만에 품절이에요… 그리고 줄 서는 것도 추억이라서요…']]],
    ],
    bye: 'happy|앗, 벌써 이렇게 됐네요. 오늘 대화… 경험치 많이 받았어요. 로그아웃 아쉽다…',
  },
  ramu: {
    re: { agree: [1, 'happy|그쵸 그쵸! 역시 말이 통해요. 영업 파트너 하실래요?'], ask: [0, 'think|더요? 음… 그건 영업 비밀이에요! 대신 맛집 하나 알려 드릴게요.'], joke: [2, 'smile|아하하! 받고 두 배로 돌려 드려야겠네요. 오늘 점심은 {name} 씨가 사는 걸로!'] },
    topics: [
      ['happy|어제 순대국집 웨이팅이 아홉 팀이었는데요, 기다린 보람이 있었어요. 국물이… 아, 말로 설명이 안 돼요!', [['다음엔 저도 데려가 주세요!', 2, 'happy|당연하죠! 제 맛집 수첩 3쪽에 {name} 씨 이름 적어 둘게요. 「동행 1순위」!'], ['아홉 팀이면 한 시간은 기다리신 거예요?', 1, 'smile|딱 52분이요! 줄 서면서 메뉴판을 다 외웠어요. 특기예요!'], ['그냥 옆집 가면 되잖아요.', -1, 'think|…옆집도 맛있죠. 근데 기다린 국물은 맛이 달라요. 진짜예요.']]],
      ['smile|오늘 거래처 사장님이 사탕을 한 움큼 주셨어요. 계약은 못 했는데, 사탕은 받았어요!', [['사탕도 실적이죠! 다음엔 계약도 받을 거예요.', 2, 'happy|그쵸?! 사탕 하나 드릴게요. 이건 {name} 씨 몫의 실적이에요!'], ['괜찮아요? 속상하진 않아요?', 1, 'think|…조금요. 근데 웃는 얼굴로 나와야 다음에 또 들어갈 수 있거든요.'], ['사탕만 받고 오면 어떡해요~', 0, 'wink|어머, 사탕도 받기 어려운 거예요! 이건 관계 영업이라고요.']]],
      ['wink|퀴즈! 떡볶이, 순대, 튀김 중에 딱 하나만 먹을 수 있다면?', [['당연히 떡볶이죠!', 1, 'happy|정답! 근데 사실 오답은 없어요. 다 맛있으니까요!'], ['못 골라요… 셋 다 먹을래요.', 2, 'smile|역시! 그게 진짜 정답이에요. 오늘 저녁 3종 세트 콜?'], ['저는 다이어트 중이라서요.', 0, 'think|그럼 어묵 국물만이라도! 국물은 칼로리가 없어요. …제 이론으로는요.']]],
    ],
    bye: 'happy|아, 배고파졌다! 얘기하면 배가 고파지는 건 맛집 얘기를 해서겠죠? 다음엔 먹으면서 얘기해요!',
  },
  mok: {
    re: { agree: [2, 'joy|꺄, 역시! 이 텐션 그대로 회식 사회 봐 주실래요?'], ask: [1, 'happy|더 들으실래요? 그럼 2부 시작합니다! 박수!'], joke: [1, 'wink|오, 농담 실력 늘었는데요? 장기자랑 후보 명단에 올려 둘게요!'] },
    topics: [
      ['joy|창립기념일 행사 준비 중인데요, 풍선을 몇 개 불어야 할지 계산해 봤어요. 오백 개요!', [['제가 백 개 불어 드릴게요!', 2, 'joy|진짜요?! 그럼 이백 개! …아니 백 개면 충분해요. 고마워요!'], ['오백 개면 펌프 사셔야겠어요.', 1, 'happy|펌프 있어요! 근데 마지막 열 개는 꼭 입으로 불어요. 그게 정성이에요.'], ['풍선 없어도 되지 않아요?', -1, 'surprise|풍선 없는 행사는… 팥 없는 붕어빵이에요! 상상도 하기 싫어요!']]],
      ['happy|이 근처에 크림 붕어빵 새로 생긴 거 알아요? 사진 찍으면 크림이 하트 모양이에요!', [['같이 가서 사진 찍어요!', 2, 'joy|좋아요! 제가 각도 잡을게요. 붕어빵은 45도에서 제일 예뻐요!'], ['하트 모양 크림이라니 신기하네요.', 1, 'smile|그쵸? 근데 먹으면 하트가 반으로 갈라져요. 조금 슬퍼요.'], ['붕어빵은 그냥 팥이 최고 아니에요?', 0, 'wink|팥파셨구나! 괜찮아요, 그 집 팥도 맛있어요. 둘 다 사요!']]],
      ['focus|회식 장소 정하는 거 생각보다 어려워요. 고기파, 회파, 그리고 「아무거나」파…', [['「아무거나」파는 제가 설득해 볼게요.', 2, 'joy|최고! {name} 씨는 오늘부터 회식 준비 위원회 명예 위원이에요!'], ['투표로 정하면 어때요?', 1, 'happy|좋은 생각! 근데 지난번엔 동점이 나왔어요. 그래서 둘 다 갔어요.'], ['그냥 회식을 안 하면 되죠.', -1, 'surprise|에엑?! 그건 제 존재 이유를 부정하는 거예요!']]],
    ],
    bye: 'joy|헉, 벌써 시간이! {name} 씨랑 얘기하면 행사 하나 끝낸 기분이에요. 좋은 쪽으로요!',
  },
  aryeon: {
    re: { agree: [0, 'think|…그래. 알았어. 동의는 접수.'], ask: [2, 'flustered|더 듣고 싶다고? …이상한 애. 좋아, 조금만 더 얘기해 줄게.'], joke: [1, 'proud|0점. …아니, 3점. 입꼬리 올라간 건 착각이 아니었나 봐.'] },
    topics: [
      ['think|오늘 노을 색이 이상했어. 주황도 아니고 분홍도 아니고. 그 색을 못 찾아서 계속 보고 있었어.', [['그 색, 다음에 같이 찾아봐요.', 2, 'flustered|…같이? 흥. 노을은 혼자 보는 거야. …라고 생각했는데, 뭐. 한 번쯤은.'], ['연어색 아니었을까요?', 1, 'think|연어색보다 조금 더 탁했어. …근데 비슷한 걸 찾아 준 사람은 네가 처음이야.'], ['노을은 그냥 노을이죠.', -1, 'tired|…그래. 너한텐 그렇겠지.']]],
      ['smile|어제 한강에서 야경을 그렸는데, 다리 불빛이 마음에 들게 나왔어. …보여 줄 생각은 없어.', [['한 장만 보여 주면 안 돼요?', 2, 'flustered|…한 장만이야. 뒷장은 넘기지 마. 절대로.'], ['다리 불빛을 그리는 게 어렵나요?', 1, 'think|빛은 그리는 게 아니라 주변을 어둡게 그리는 거야. …너 질문은 제법이네.'], ['나중에 전시회 하시면 갈게요.', 0, 'think|전시회는 무슨. …초대장 보내면 진짜 올 거야?']]],
      ['tired|수정 요청이 또 왔어. 「좀 더 화사하게, 근데 차분하게」. 그게 무슨 색이야.', [['아련 씨라면 그 색도 찾아낼 거예요.', 2, 'flustered|…부담 주지 마. 근데 찾을 거야. 찾고 나서 네 자리에 제일 먼저 보여 줄게.'], ['그 요청은 반려하셔도 돼요.', 1, 'proud|반려하고 싶지. 지부장님 결재 도장을 빌릴까.'], ['그냥 하라는 대로 하면 되잖아요.', -1, 'tired|…그러면 내 그림이 아니게 돼. 넌 모르겠지만.']]],
    ],
    bye: 'smile|…말이 많았네, 오늘. 원래 이러지 않는데. 너 때문이야. 간다.',
  },
  mona: {
    re: { agree: [1, 'smile|네, 네…! 맞장구쳐 주시니까 말이 술술 나와요. 신기해요.'], ask: [2, 'happy|더, 더 물어봐 주시는 거예요…? 저 원래 말 잘 안 하는데… 오늘은 해 볼게요.'], joke: [-1, 'worry|에, 에… 농담이죠? 저 농담 알아듣는 데 삼 초 걸려요… 죄송해요…'] },
    topics: [
      ['smile|저, 공원 길고양이한테 이름 붙였어요. 「결재」예요. 도장 찍듯이 앞발로 꾹 눌러서요.', [['이름 너무 잘 어울려요! 저도 보고 싶어요.', 2, 'happy|정말요…? 그럼 저녁에 공원에 와요. 결재가 사람을 가려요. 근데 {name} 씨는 괜찮을 것 같아요.'], ['고양이도 결재를 받아요?', 1, 'smile|네, 츄르를 올리면 앞발로 승인해 줘요. 반려는… 한 번도 없었어요.'], ['회사 이름으로 고양이 이름을 짓다니…', 0, 'flustered|이, 이상한가요…? 그래도 결재는 마음에 들어 하는 것 같아요…']]],
      ['flustered|총무팀 비품 신청서에 포스트잇을 백 개 적었는데… 너무 많다고 반려됐어요.', [['포스트잇은 모나양 씨한테 필수품인데!', 2, 'happy|그, 그쵸…? 말로 못 하는 걸 포스트잇이 대신 해 주거든요. {name} 씨는 알아주시네요.'], ['그럼 제 몫으로 오십 개 신청할게요.', 1, 'surprise|에…? 그, 그래도 돼요? …절반은 {name} 씨 책상에 붙일게요. 좋은 말로요.'], ['백 개는 좀 많긴 하죠.', -1, 'worry|…역시 그렇죠. 죄송해요. 다음엔 칠십 개로 할게요…']]],
      ['think|사무실 창가 화분이 요즘 기운이 없어요. 물을 줘도 축 처져 있어서… 걱정돼요.', [['햇빛 좋은 자리로 같이 옮겨 볼까요?', 2, 'happy|네…! 같이 옮겨 주시면 화분도 기운 낼 것 같아요. 저도요.'], ['모나양 씨가 잘 돌보니까 곧 괜찮아질 거예요.', 1, 'smile|…그렇게 말해 주시니까 저도 괜찮아질 것 같아요.'], ['화분은 새로 사면 되잖아요.', -1, 'worry|…그 화분, 입사 첫날 받은 거라서요. 바꾸고 싶지 않아요.']]],
    ],
    bye: 'flustered|저, 저… 오늘 말을 이렇게 많이 한 거 처음이에요. 포스트잇 없이도요. …고마워요.',
  },
};

// 휴대폰으로 먼저 보내는 메시지: 주제별 [하트 2개 미만, 하트 2개 이상] 답장 (줄바꿈 = 메시지 여러 개)
const TOPICS = { thanks: '오늘 고마웠어요', lunch: '내일 점심 같이 할래요?', chat: '뭐 하고 있어요?' };
const REPLY = {
  gpt: { thanks: ['고마울 일은 아닙니다. 업무의 일부입니다.', '…고맙다는 말은 제가 해야 할 것 같군요.\n오늘 수고 많았습니다. 푹 쉬세요.'], lunch: ['점심은 보통 김밥입니다. 그래도 괜찮다면.', '좋습니다. 12시 10분, 로비 카페에서 뵙죠.\n김밥은 이번엔 제가 사겠습니다.'], chat: ['보고서 검토 중입니다. 업무 시간 외 연락은 자제 바랍니다.', '보고서 보는 중입니다.\n…라고 쓰려다가, 방금 덮었습니다. 무슨 일입니까?'] },
  meru: { thanks: ['ㅋㅋ 별말씀을! 사수니까 당연하지!', '아 뭐야 감동이잖아ㅠㅠ\n내일도 고마운 일 만들어 줄게, 각오해!'], lunch: ['오 좋아요! 구내식당 제육 어때요?', '당연하지!! 로비 카페에서 만나요!\n내가 쏜다, 사수의 품격!'], chat: ['아이디어 노트 정리 중! 후배님은?', '침대에서 기획안 생각 중ㅋㅋ\n근데 후배님 생각도 조금 했어요. 조금!'] },
  singyu: { thanks: ['별말씀을요. 기록해 둘게요.', '고맙다는 말, 장부에 남겨 둘게요.\n차변에요. 갚을 생각 없다는 뜻이에요.'], lunch: ['점심이요? …일정 확인해 볼게요.', '네. 12시 정각, 로비 카페.\n늦으면 1분당 커피 한 모금 차감이에요.'], chat: ['악보 보고 있어요.', '피아노 앞이에요.\n방금 친 곡 제목은 비밀이에요. 맞히면 알려 줄게요.'] },
  byeong: { thanks: ['ㅇㅇ', '뭘 이런 걸로.\n…그래도 기분은 좋네. 잘 자.'], lunch: ['내일 미팅 봐서.', '콜.\n로비 카페. 늦으면 네가 산다.'], chat: ['야구 봄', '야구 보는 중. 9회말 2아웃.\n…역전했다! 너 연락하니까 이겼네. 자주 해.'] },
  itwo: { thanks: ['어머, 저야말로요. 잘 자요.', '고마워요, {name} 씨.\n오늘 그 말 듣고 싶었나 봐요. 이상하죠.'], lunch: ['네, 일정 비면 같이 해요.', '좋아요. 로비 카페에서 만나요.\n이번엔 제가 들을 차례 말고, 그냥 밥 먹어요.'], chat: ['불 끄고 공포 영화 보는 중이에요.', '추리소설 마지막 장이에요.\n…범인이 누군지 알 것 같은데, 무서워서 책장을 못 넘기고 있었어요.'] },
  quokka: { thanks: ['넵! 별말씀을요!', '헉 감사 인사 받았다!!\n오늘 레이드 운 좋겠다 히히'], lunch: ['서버 점검 없으면요!', '좋아요!! 로비 카페 12시!\n점검 일정 미뤄 놓을게요 (팀장님한테 비밀)'], chat: ['레이드 중이에요!', '길드 레이드 중이에요!\n잠깐만요… 방금 보스한테 맞았어요. {name} 님 때문 아니에요!'] },
  ramu: { thanks: ['헤헤 아니에요!', '아니 제가 더 고맙죠!!\n내일 꿀차 한 잔 드릴게요🍯'], lunch: ['외근 없으면 좋아요!', '완전 좋아요!\n로비 카페에서 봐요, 빵은 제가 챙길게요!'], chat: ['맛집 웨이팅 줄이에요! 앞에 아홉 팀!', '방금 줄 서서 먹은 순대국 대박이었어요!\n맛집 수첩에 별 다섯 개 붙였어요 ㅎㅎ'] },
  mok: { thanks: ['헤헤 천만에요!', '꺄 감동!! 오늘 일기에 쓸게요!\n「{name} 씨가 고맙다고 함」 별 다섯 개!'], lunch: ['좋아요 좋아요!', '완전 좋아!! 로비 카페 12시!\n디저트 맛집 리스트 들고 갈게요!'], chat: ['맛집 검색 중!', '다음 회식 장소 고르는 중이에요!\n{name} 씨 의견 1표 추가해 드릴게요!'] },
  aryeon: { thanks: ['ㅇ', '…뭘.\n잘 자. 내일 늦지 마.'], lunch: ['봐서.', '…12시. 로비 카페.\n늦으면 그 자리 그림으로 그려 버린다.'], chat: ['작업', '스케치 중.\n…뭐 그리는지는 안 알려 줘. 궁금해하지 마.'] },
  mona: { thanks: ['아, 아니에요…!', '저, 저야말로 감사해요…!\n오늘 포스트잇에 적어 뒀어요. 「고마운 사람」'], lunch: ['저, 저랑요…? 일정 보고 말씀드릴게요…', '네, 네…! 로비 카페에서요!\n…설레서 잠 못 잘 것 같아요.'], chat: ['화분 물 주고 있었어요…', '고양이 「결재」 사진 정리하고 있었어요.\n한 장 보내 드릴까요…? 제일 잘 나온 거예요.'] },
};
// 내가 거는 전화: [받았지만 짧게(하트 1개), 길게 통화(하트 2개 이상)] — 각 줄 '표정|대사'
const CALL_LINE = {
  gpt: [['surprise|…{name} 사원? 무슨 일 있습니까.', 'smile|그냥 걸었다고요. …그렇군요. 내일 봅시다.'], ['surprise|…{name} 사원. 이 시간에 전화라니, 급한 일입니까.', 'think|아니라고요. 그냥 목소리가… 그렇군요.', 'flustered|저는 지금 사무실입니다. 네, 압니다. 정시 퇴근. …지금 나갑니다. 전화 덕분에요.']],
  meru: [['happy|오, 후배님? 무슨 일이야?', 'smile|그냥? ㅎㅎ 내일 봐요!'], ['joy|후배니이임! 마침 심심했는데!', 'happy|나 오늘 기획안 하나 통과됐다? 제일 먼저 말하고 싶었어!', 'wink|…누구한테 제일 먼저 말하고 싶었는지는, 비밀!']],
  singyu: [['think|네, 싱유입니다. …아, {name} 씨.', 'smile|그렇군요. 내일 봬요.'], ['surprise|…전화요? 메신저가 아니라?', 'smile|목소리로 들으니까 조금 다르네요. 숫자로는 안 적히는 차이예요.', 'happy|이 통화는… 경비 처리 안 할게요. 제 개인 시간이니까.']],
  byeong: [['think|어. 왜.', 'smile|별일 없으면 됐어. 끊는다.'], ['surprise|…어, 너야? 웬일이야.', 'proud|나 지금 배팅 센터. 방금 홈런 쳤어. 들었어? 딱 소리.', 'smile|…다음엔 직접 들으러 와. 자리 하나 비워 둘게.']],
  itwo: [['smile|네, 이투예요. 무슨 일 있어요?', 'happy|안부 전화라니, 고마워요.'], ['happy|어머, {name} 씨. 전화 기다리고 있었… 아, 아니에요.', 'smile|오늘 하루 어땠어요? 아니, 이번엔 제가 말할게요. 오늘은요—', 'flustered|…세상에, 제가 30분이나 혼자 떠들었네요. 이런 적 처음이에요.']],
  quokka: [['surprise|으앗 전화다! 네, 쿼카예요!', 'happy|아 그냥이요? 헤헤, 넵!'], ['joy|{name} 님! 마침 레이드 끝났어요!', 'happy|길드원들이 「누구 전화?」 하는데 제가 「중요한 사람」이라고 했어요.', 'flustered|…아, 방금 그거 마이크 켜져 있었다. 길드 채팅 난리 났어요…']],
  ramu: [['happy|네에, 라무예요! 무슨 일이에요?', 'smile|헤헤, 그냥 거셨어요? 좋은 밤 되세요!'], ['joy|{name} 씨다! 저 지금 맛집 웨이팅 줄이에요!', 'happy|이 집 만두 포장되는데… 내일 아침에 하나 드릴게요. 지금 찜!', 'wink|영업 비밀 하나 알려 줄까요? 전화 받을 때 웃으면, 목소리에 다 묻어나요.']],
  mok: [['happy|여보세요오! 목츄리예요!', 'joy|그냥이요? 좋아요, 그냥 전화 최고!'], ['joy|꺄, {name} 씨! 저 지금 노래방이에요! 들려요?', 'happy|방금 100점 나왔어요! 축하 전화죠? 그쵸?', 'wink|다음엔 같이 와요. 듀엣 곡 하나 연습해 둘게요!']],
  aryeon: [['think|…왜.', 'smile|그래. 끊어.'], ['surprise|…전화는 왜 했어. 메신저로 하라니까.', 'think|지금 한강. 다리 불빛 그리는 중. …바람 소리 들리지.', 'flustered|…끊지 마. 아니, 끊어도 되는데. 다 그릴 때까지만.']],
  mona: [['surprise|아, 앗, 여보세요…! 모나양이에요…!', 'smile|그, 그냥이세요…? 네, 좋은 밤 되세요…!'], ['flustered|아, {name} 씨…! 전, 전화 처음 받아 봐요, 회사 분한테…', 'happy|지금 고양이 「결재」가 무릎에 있어요. 골골 소리… 들리세요?', 'smile|…포스트잇으로는 못 할 말인데요. 전화해 줘서, 고마워요.']],
};

// 잠들기 전 혼잣말(v2.4). 오늘 가장 가까워진 사람이 있으면 그 사람 생각이 먼저 난다
const BED_LINES = {
  any: ['(불을 끄고 누웠다. 이불에서 오늘 하루 냄새가 난다.)', '(알람을 맞추고 누웠다. 천장에 오늘 만난 얼굴들이 지나간다.)', '(누우니까 다리가 녹는다. 내일의 나에게 맡기자.)',
    '(휴대폰을 엎어 두고 눈을 감았다. 메신저 알림 소리가 들리는 것 같은 건 기분 탓이다.)', '(내일 입을 셔츠를 의자에 걸어 두었다. 다림질은… 내일 아침의 나에게.)',
    '(창밖에서 마지막 버스가 지나간다. 저 버스에도 누군가의 퇴근이 실려 있겠지.)', '(오늘 들은 말 중에 하나만 기억하기로 했다. 고르다 보니 잠이 왔다.)',
    '(베개를 두 번 두드렸다. 수습 3주 차의 베개는 입사 첫날보다 푹신하다.)', '(이불을 머리끝까지 덮었다. 오늘 한 실수는 이불 밖에 두고 잔다.)'],
  wk: ['(주말 밤은 시계가 느리게 간다. 그래도 월요일은 온다. …조금 기다려지기도 한다.)', '(오늘은 사원증을 한 번도 안 만졌다. 그게 이렇게 가벼운 거였구나.)'],
  sun: ['(일요일 밤. 내일 아침 엘리베이터에서 누구를 만날지 생각하다가, 그 생각에 웃었다.)'],
  late: ['(창립기념일이 며칠 안 남았다. 그날 누구 옆에 서 있을지, 눈을 감아도 답이 떠오른다.)', '(달력의 동그라미가 가까워진다. 수습이 끝나면 이 방도 조금 달라 보일까.)'],
  gpt: ['(눈을 감으니 「근거가 있습니까?」라는 목소리가 들린다. …근거는 없는데, 자꾸 생각난다.)', '(지부장님 결재 도장 소리가 귀에 남았다. 탁. 이상하게 마음이 놓이는 소리다.)'],
  meru: ['(「후배님!」 하고 부르는 목소리가 아직 귀에 남아 있다. 내일도 먼저 불러 주려나.)', '(메루 선배가 해 준 피드백을 수첩에 옮겨 적었다. 끝에 붙은 「잘했어!」까지 그대로.)'],
  singyu: ['(싱유 씨가 오늘 센 숫자를 떠올리며 양 대신 세다가… 열둘에서 잠이 들 것 같다.)', '(피아노 소리가 들리는 것 같다. 왼손 박자가 조금 느린, 그 사람의 피아노.)'],
  byeong: ['(「직구가 좋아」라던 병살 선배 말이 떠올랐다. 내일은 나도 돌려 말하지 말아야지.)', '(눈을 감으니 배트 소리가 난다. 딱. 오늘 하루도 안타는 쳤다.)'],
  itwo: ['(「오늘 하루는 어땠어요?」 이투 씨의 목소리로 하루를 다시 돌려 봤다. 괜찮은 하루였다.)', '(이투 씨가 준 차 향이 손에 남아 있다. 내일은 내가 먼저 안부를 물어야지.)'],
  quokka: ['(쿼카 씨의 키보드 소리를 흉내 내며 손가락을 두드리다 웃었다. 타닥, 타다닥.)', '(로그아웃하기 전에 「내일 봬요」라고 보냈다. 고양이 이모티콘이 바로 돌아왔다.)'],
  ramu: ['(라무 씨가 나눠 준 빵 냄새가 아직 가방에서 난다. 행복은 가끔 소보로 모양이다.)', '(「내일도 파이팅!」 라무 씨의 목소리는 자기 전에 들어도 파이팅이 된다.)'],
  mok: ['(목츄리 씨가 찍어 준 사진을 다시 봤다. 내가 저렇게 웃는 줄 몰랐다.)', '(오늘 일정표에 목츄리 씨가 그린 하트가 있었다. 업무용인지 아닌지는… 내일 물어보자.)'],
  aryeon: ['(아련 씨가 「…구도 괜찮네」라고 했던 게 떠오른다. 칭찬이었겠지?)', '(눈을 감으니 아련 씨의 스케치북 속 선들이 떠오른다. 그 안에 나도 있을까.)'],
  mona: ['(모나양 씨의 분홍 포스트잇을 수첩 첫 장에 붙였다. 「오늘도 수고하셨어요」.)', '(모나양 씨가 물 준 화분 이야기를 하던 얼굴이 떠오른다. 우리 집 화분에도 물을 줬다.)'],
};

// 장소 컷신(v2.4): 회사 밖에서 그 사람을 그곳에서 만나면 그 장소다운 모습이 일러스트로 먼저 나온다.
// '<인물>.<장소>': [STILLS 이름, '표정|첫마디']. 그림(img/cg/ill_<이름>.webp)이 CG_IMG 에 없으면 건너뛴다
const PLACE_ILL = {
  'quokka.pcbang': ['pl_quokka', 'joy|{name} 님! 마침 레이드 시작이에요. 옆자리 비어 있어요!'],
  'gpt.river': ['pl_gpt', 'smile|…{name} 사원. 마침 반환점입니다. 남은 2.5킬로미터, 같이 뛰겠습니까?'],
  'meru.downtown': ['pl_meru', 'joy|후배님! 딱 좋은 타이밍. 이 사진 부스, 2인용이야!'],
  'byeong.batting': ['pl_byeong', 'smile|어, 신입. 봤어? 방금 그거 홈런 판정이야.'],
  'itwo.park': ['pl_itwo', 'happy|{name} 씨. 같이 걸을래요? 이 길은 천천히 걸어야 더 예뻐요.'],
  'ramu.bakery': ['pl_ramu', 'joy|{name} 씨! 이거 방금 나온 거예요. 반 나눠 먹어요!'],
  'mok.karaoke': ['pl_mok', 'joy|딱 맞춰 왔다! 다음 곡 듀엣이에요. 예약해 놨어요!'],
  'singyu.bookstore': ['pl_singyu', 'smile|여기 악보 코너, 매주 신간이 들어와요. 확률상 오늘쯤 올 줄 알았어요.'],
  'aryeon.bookstore': ['pl_aryeon', 'think|…이 도록, 무거워. 들어 줄 거면 들어도 돼.'],
  'mona.bookstore': ['pl_mona', 'flustered|아, {name} 님…! 포스트잇 새로 나왔길래… 분홍만 세 개 샀어요.'],
};
Object.assign(STILLS, {
  date_gpt: { t: '해 뜨는 러닝 코스', who: 'gpt' }, date_meru: { t: '관람차 꼭대기', who: 'meru' }, date_singyu: { t: '벚꽃 아래 길거리 피아노', who: 'singyu' },
  date_byeong: { t: '9회 말의 콜라', who: 'byeong' }, date_itwo: { t: '유채꽃밭의 찻잔', who: 'itwo' }, date_quokka: { t: '귀신의 집 손전등', who: 'quokka' },
  date_ramu: { t: '회전목마와 츄러스', who: 'ramu' }, date_mok: { t: '한강 연날리기', who: 'mok' }, date_aryeon: { t: '노을 언덕의 스케치', who: 'aryeon' }, date_mona: { t: '튤립 꽃다발', who: 'mona' },
  sud1: { t: '어둠 속의 3번 차단기', who: 'quokka' }, sud6: { t: '결재판 위의 결재', who: 'mona' }, sud8: { t: '불 꺼진 탕비실의 케이크', who: 'singyu' },
  pl_quokka: { t: '길드 마스터의 밤', who: 'quokka' }, pl_gpt: { t: '1킬로미터 6분의 근거', who: 'gpt' }, pl_meru: { t: '인생네컷은 두 장씩', who: 'meru' },
  pl_byeong: { t: '스트레스는 시속 120킬로미터', who: 'byeong' }, pl_itwo: { t: '저녁 산책의 속도', who: 'itwo' }, pl_ramu: { t: '갓 구운 소보로', who: 'ramu' },
  pl_mok: { t: '500원의 앙코르', who: 'mok' }, pl_singyu: { t: '악보 코너의 오후', who: 'singyu' }, pl_aryeon: { t: '도록의 무게', who: 'aryeon' }, pl_mona: { t: '문구 코너의 분홍', who: 'mona' },
});

// 엔딩 화보 크레딧(v2.4): 고른 사람에 따라 제목, 마지막 한마디, 화보(img/cg/end_<id>.webp 가 있으면 첫 장)가 달라진다
const END_CREDIT = {
  gpt: ['정시 퇴근의 근거', '…다음 결재도, 같이 올리죠. 근거는 충분합니다.'],
  meru: ['사수와 후배, 그다음', '이제 후배님 말고 이름으로 불러도 돼? …대답은 내일 출근길에!'],
  singyu: ['계산 밖의 숫자', '확률은 이제 안 세요. 옆에 있으면 100이니까요.'],
  byeong: ['직구 승부', '1루, 2루 다 밟았어. 이제 홈으로 들어오기만 하면 돼.'],
  itwo: ['이번엔 제가 들을게요', '오늘 하루는 어땠어요? …앞으로도 매일 물어볼게요.'],
  quokka: ['로그아웃하지 않는 밤', '오늘은 접속 종료 안 해요. 계속 온라인이에요, {name} 님 옆에서.'],
  ramu: ['꿀차 두 잔', '내일 아침 빵은 제가 사 올게요. 두 개, 아니 반으로 나눌 한 개!'],
  mok: ['손님 한 명짜리 파티', '다음 파티 일정표, 벌써 짰어요. 손님은 이번에도 한 명!'],
  aryeon: ['반 걸음의 구도', '…움직이지 마. 지금 이 구도, 오래 기억하고 싶어.'],
  mona: ['분홍 포스트잇의 답장', '포스트잇 없이도… 이제 말할 수 있어요. 좋아해요, {name} 님.'],
  normal: ['모두의 동료', '정규직 전환을 축하합니다. 내일도, 지력상사에서.'],
};

// ═════════ v2.7 ═════════
// ── 날씨: 날짜마다 정해져 있다 (s 맑음 · c 흐림 · r 비 · p 벚꽃 바람) ──
// 비 오는 날은 바깥 장소에서 덜, 실내에서 더 자주 마주친다. 벚꽃 바람이 부는 날은 공원·한강·퇴근길에 사람이 몰린다
const WEATHER = { s: { ic: '☀️', name: '맑음' }, c: { ic: '⛅', name: '흐림' }, r: { ic: '🌧️', name: '비' }, p: { ic: '🌸', name: '벚꽃 바람' } };
const WEATHER_DAYS = 'ssppcrspsp' + 'csrcsscssr' + 'csscrcrsss';
const OUTDOOR = ['park', 'river', 'street', 'downtown', 'batting', 'amuse', 'coast', 'busstop', 'rooftop', 'pocha'];
const WX_SAY = {
  r: ['(창밖에 비가 온다. 우산 꽂이에 우산이 빼곡하다.)', '(빗소리가 사무실 창을 두드린다. 다들 목소리가 반 톤 낮아졌다.)'],
  p: ['(바람이 불 때마다 벚꽃잎이 창문에 붙는다. 오늘은 다들 창가 자리를 탐낸다.)', '(출근길 내내 벚꽃잎이 어깨에 내려앉았다. 사원증에도 한 장 붙어 있다.)'],
  c: ['(하늘이 낮게 깔렸다. 커피 머신 앞 줄이 평소보다 길다.)'], s: ['(하늘이 맑다. 블라인드 사이로 들어온 볕이 키보드 위에 줄무늬를 그린다.)'],
};

// ── 아침 업무 시간(오전 9시)에 머무는 곳 ──
const AM_IDLE = { gpt: 'chief', meru: 'office', singyu: 'office', byeong: 'pantry', itwo: 'meeting', quokka: 'server', ramu: 'lobby', mok: 'lobby', aryeon: 'studio', mona: 'copy' };

// ── 허탕 쳐도 할 수 있는 일 ──
// 아무도 없는 곳에 가면 그곳 사람(가게 주인·알바생…)과 이야기하거나 뭔가를 살 수 있고, 가끔 작은 일이 생긴다
// npc = 이야기 상대, talk = 갈 때마다 돌아가며 나오는 이야기, buy = [고르는 글, 값, 효과, 해설]
// 효과: fresh = 기분 전환(다음 만남 ♥+1), work = 업무 +1, 아이템 이름 = 그 아이템, money:n = 돈
// ev = 가끔(30%) 생기는 일 [해설, 효과, 컷신(있으면)]
const LOCALS = {
  pocha: { npc: '포장마차 이모', ic: '🏮', talk: ['이모: 「신입이지? 어깨가 아직 굳어 있네. 국물부터 한 모금 해.」', '이모: 「여기 앉았던 사람들 다 처음엔 신입이었어. 지금은 다들 부장님이지. 너도 금방이야.」', '이모: 「오늘 어묵은 3번 꼬치가 맛있어. 국물이 제일 많이 뱄거든. 비밀이다?」', '이모: 「얼굴 보니까 오늘 하루 고생했네. 고생한 날은 떡볶이 국물에 밥 비벼 먹는 거야.」'],
    buy: [['🍢 어묵 두 꼬치 (2,000원)', 2000, 'fresh', '(뜨끈한 국물이 목을 타고 내려간다. 하루치 긴장이 같이 내려간다.)'], ['🌶 떡볶이 1인분 (3,500원)', 3500, 'fresh', '(매콤달콤한 떡볶이. 이모가 「서비스」라며 튀김 하나를 얹어 줬다.)']],
    ev: [['(옆자리 아저씨가 「신입 환영!」이라며 어묵 한 꼬치를 사 주셨다. 직장 선배는 회사 밖에도 있었다.)', 'fresh', 'pocha_solo'], ['(이모가 남은 김밥을 싸 주셨다. 「내일 아침에 먹어. 굶고 출근하지 말고.」)', 'honeybread', 'pocha_solo']] },
  store: { npc: '편의점 알바생', ic: '🏪', talk: ['알바생: 「또 오셨네요. 오늘은 1+1 행사가 젤리 쪽이에요. 저라면 그거 사요.」', '사장님: 「회사 앞이라 저녁엔 다 넥타이 부대야. 다들 컵라면 하나에 위로받고 가지.」', '알바생: 「저 다음 달에 공채 면접 봐요. …회사 다니는 거, 할 만해요?」', '사장님: 「단골은 얼굴 보면 알아. 자네는 커피 우유파지? 오늘 새로 들어왔어.」'],
    buy: [], ev: [['(계산대 옆 「오늘의 행운 복권」이 당첨됐다! 알바생이 박수를 쳐 줬다.)', 'money:3000'], ['(유통기한이 오늘까지인 삼각김밥을 사장님이 그냥 주셨다. 「버리긴 아까워서.」)', 'fresh']] },
  bakery: { npc: '빵집 사장님', ic: '🥐', talk: ['사장님: 「마감 30분 전엔 남은 빵에 스티커가 붙어요. 빨간 스티커가 반값이에요.」', '사장님: 「이 단팥빵, 회사 앞 총무팀 아가씨가 매주 사 가요. 바구니에 넣는다던데.」', '사장님: 「빵은 아침 5시에 구워요. 그래서 저녁엔 저도 퇴근하고 싶어요, 하하.」'],
    buy: [['🍯 허니브레드 (3,500원)', 3500, 'honeybread', '(갓 나온 허니브레드를 종이봉투에 담았다. 봉투가 따뜻하다.)'], ['🥖 마감 할인 빵 (1,500원)', 1500, 'fresh', '(빨간 스티커 빵을 샀다. 반값인데 맛은 반이 아니다.)']],
    ev: [['(마감 직전이라 사장님이 「하나 더」라며 소보로빵을 넣어 주셨다.)', 'fresh']] },
  downtown: { npc: '노점 붕어빵 아저씨', ic: '🛍️', talk: ['아저씨: 「팥이야, 슈크림이야? 요즘 젊은 사람들은 슈크림이더라.」', '아저씨: 「이 거리 간판은 내가 다 외워. 매달 세 개씩 바뀌거든. 장사는 어렵다니까.」', '아저씨: 「넥타이 맨 거 보니 회사원이구먼. 붕어빵은 머리부터 먹어야 일이 잘 풀려.」'],
    buy: [['🐟 붕어빵 세 마리 (2,000원)', 2000, 'fresh', '(머리부터 먹었다. 일이 잘 풀릴 것 같다.)']],
    ev: [['(길거리 공연팀이 노래를 시작했다. 한 곡이 끝날 때까지 서서 들었다.)', 'fresh']] },
  bookstore: { npc: '서점 직원', ic: '📚', talk: ['직원: 「신간 매대 맨 오른쪽 책, 요즘 회사원분들이 제일 많이 사 가세요. 「보고서, 한 장으로 끝내기」.」', '직원: 「추리소설 코너에 자주 오시는 분이 있는데, 꼭 결말부터 읽으시더라고요.」', '직원: 「악보 코너는 저녁에 한 분이 오래 계세요. 피아노 치시나 봐요.」'],
    buy: [['📘 실무서 한 권 (업무 +1 · 5,000원)', 5000, 'work', '(「무역 실무, 이것만 알면 된다」를 샀다. 표지만 봐도 든든하다.)']],
    ev: [['(작가 사인회가 열리고 있었다. 줄을 섰더니 「힘내요, 직장인!」이라는 사인을 받았다.)', 'fresh']] },
  cinema: { npc: '매표소 직원', ic: '🎬', talk: ['직원: 「오늘 심야 상영은 공포 영화예요. 혼자 보시는 분이 생각보다 많아요.」', '직원: 「팝콘은 반반이 제일 많이 나가요. 캐러멜 반, 어니언 반.」', '직원: 「엔딩 크레딧 끝까지 보시는 분 드물어요. 그런 분들 보면 괜히 반가워요.」'],
    buy: [['🍿 팝콘 하나 들고 한 편 (6,000원)', 6000, 'fresh', '(혼자 본 영화는 생각보다 괜찮았다. 엔딩 크레딧이 다 올라갈 때까지 앉아 있었다.)']],
    ev: [['(오늘의 관객 경품 추첨에 당첨됐다. 영화 포스터 엽서를 받았다.)', 'fresh']] },
  pcbang: { npc: 'PC방 알바생', ic: '🎮', talk: ['알바생: 「요즘 저녁마다 오는 길드가 있는데, 길드장님이 고양이 귀 헤드셋을 쓰세요. 엄청 잘해요.」', '알바생: 「라면 시키시면 계란 하나 서비스예요. 오늘만요. …사실 매일이에요.」'],
    buy: [['🍜 라면에 계란 하나 (3,000원)', 3000, 'fresh', '(PC방 라면은 왜 집에서 끓인 것보다 맛있을까. 오늘의 미스터리다.)']],
    ev: [['(옆자리 초등학생에게 게임을 졌다. 「아저씨, 다음엔 힐러 하세요.」)', 'fresh'], ['(이벤트 경품에 당첨됐다. 계산대에서 젤리를 하나 줬다.)', 'jelly']] },
  park: { npc: '산책하는 할아버지', ic: '🌸', talk: ['할아버지: 「젊은이, 벤치는 볕 드는 쪽이 좋아. 저쪽은 비둘기 자리야.」', '할아버지: 「저기 단발머리 아가씨가 매일 고양이 밥을 줘. 고양이 이름이 「결재」래. 허허.」', '할아버지: 「회사 일은 힘들어도 사람은 남아. 나는 40년 다녔는데, 남은 건 사람이야.」'],
    buy: [], ev: [['(길고양이 한 마리가 다가와 발등에 앉았다. 앞발로 꾹 누르더니 사라졌다. …결재받은 기분이다.)', 'fresh']] },
  river: { npc: '한강 러닝 크루', ic: '🌉', talk: ['러너: 「처음이세요? 저희 매주 목요일 7시에 뛰어요. 안경 쓰신 분이 제일 빨라요, 계획표 들고 다니시는 분.」', '자전거 대여점 사장님: 「바람 좋은 날은 강 따라 한 시간이면 돼. 다음에 한 대 빌려 가.」'],
    buy: [['🥤 편의점 라면 + 강바람 (2,500원)', 2500, 'fresh', '(한강에서 먹는 라면은 맛이 두 배다. 다리 불빛이 물 위에서 흔들린다.)']],
    ev: [['(강변에서 버스킹이 시작됐다. 사람들 사이에서 박자를 맞추다 보니 하루가 가볍다.)', 'fresh']] },
  batting: { npc: '배팅 센터 사장님', ic: '⚾', talk: ['사장님: 「허리부터 돌려. 팔은 따라오는 거야. 보라색 머리 단골이 맨날 하는 말이야.」', '사장님: 「90킬로부터 해. 처음부터 110 하다가 어깨 나가.」'],
    buy: [['⚾ 한 게임 (2,000원)', 2000, 'fresh', '(스무 개 중에 일곱 개를 맞혔다. 마지막 공은 제법 멀리 갔다.)']],
    ev: [['(홈런 표적에 공이 맞았다! 사장님이 음료수를 하나 주셨다.)', 'fresh']] },
  karaoke: { npc: '노래방 사장님', ic: '🎤', talk: ['사장님: 「혼코노도 박수 소리 넣어 줄까? 기계가 쳐 줘.」', '사장님: 「사가를 부르는 손님이 있어. 회사 노래. 그것도 진지하게. 요즘 보기 드문 애사심이야.」'],
    buy: [['🎤 혼자 30분 (2,000원)', 2000, 'fresh', '(아무도 안 듣는다고 생각하니 고음이 잘 올라간다. 점수 92점.)']],
    ev: [['(옆방에서 들려오는 사가(社歌)를 따라 불렀다. 벽 너머에서 「누구세요?!」 소리가 났다.)', 'fresh']] },
  bar: { npc: '바텐더', ic: '🎹', talk: ['바텐더: 「피아노는 목요일 밤에 쳐요. 낮에 숫자 다루는 분이라던데, 박자가 정확해요.」', '바텐더: 「무알코올 칵테일 이름이 「정시 퇴근」이에요. 제일 잘 나가요.」'],
    buy: [['🍹 무알코올 「정시 퇴근」 (5,000원)', 5000, 'fresh', '(상큼한 레몬 맛이 난다. 정시 퇴근은 이런 맛이구나.)']],
    ev: [['(오늘은 손님 신청곡 날이다. 누군가 신청한 곡이 낯익다. 회사 엘리베이터 대기 음악이다.)', 'fresh']] },
  street: { npc: '퇴근길 꽃집 아주머니', ic: '🚶', talk: ['아주머니: 「퇴근길에 꽃 한 송이 사 가는 회사원은 드물어. 그래서 기억해.」', '아주머니: 「봄엔 프리지아야. 첫 출근, 첫 월급, 첫 데이트. 다 프리지아.」'],
    buy: [['💐 프리지아 한 송이 (3,000원)', 3000, 'fresh', '(노란 프리지아 한 송이를 샀다. 책상 위가 봄이 될 것 같다.)']],
    ev: [['(퇴근길 가로수 아래에서 오래된 동네 강아지와 눈이 마주쳤다. 꼬리를 세 번 흔들어 줬다.)', 'fresh']] },
  amuse: { npc: '놀이공원 직원', ic: '🎡', talk: ['직원: 「관람차는 해 질 녘이 제일 예뻐요. 꼭대기에서 회사 건물도 보여요.」', '직원: 「인형 뽑기는 오른쪽 기계가 잘 돼요. 제가 말했다고 하지 마세요.」'],
    buy: [['🍭 츄러스 하나 (3,000원)', 3000, 'fresh', '(설탕이 손에 묻었다. 놀이공원에서는 그것도 기분 좋다.)']],
    ev: [['(퍼레이드가 지나갔다. 탈 쓴 곰이 하이파이브를 해 줬다.)', 'fresh']] },
  aquarium: { npc: '수족관 안내원', ic: '🐠', talk: ['안내원: 「심해어 코너는 조용해서 좋아요. 자주 오시는 분이 있는데, 거기서 한참 서 계세요.」', '안내원: 「해파리 수조 앞에서 스케치하시는 분이 있어요. 색이 예쁘다고요.」'],
    buy: [], ev: [['(먹이 주기 시간이었다. 펭귄이 줄을 서서 차례를 기다린다. 우리 회사 구내식당 같다.)', 'fresh']] },
};

// ── 야근(퇴근 후 6시에 고를 수 있다): 같이 남아 있는 사람들 ──
const OT_CREW = ['gpt', 'singyu', 'quokka', 'aryeon', 'byeong', 'meru', 'mona'];
const OT_SAY = {
  gpt: ['think|…{name} 사원도 남았습니까. 정시 퇴근이 원칙인데, 오늘은 둘 다 원칙 위반이군요.', 'tired|결재 서류가 하루치 남았습니다. 내일의 제가 고마워하겠죠.'],
  singyu: ['tired|월말이 다가오면 장부가 저를 안 놔줘요. 3원이 또 안 맞아요.', 'smile|야근할 때는 계산기 소리가 피아노 소리처럼 들려요. …피곤해서 그런가 봐요.'],
  quokka: ['tired|서버 점검이에요… 새벽 2시까지요. 그래도 컵라면이 있으니까 버틸 수 있어요.', 'happy|{name} 님도 야근이에요? 야근 파티 결성! 버프는 컵라면이에요!'],
  aryeon: ['tired|수정 요청 7차. …말 걸지 마. 아니, 말 걸어도 돼. 졸려.', 'think|밤 사무실 조명은 색이 이상해. 그래서 밤에 그린 시안은 아침에 다시 봐야 해.'],
  byeong: ['tired|카피 열 개 쓰고 아홉 개 지웠어. 남은 하나도 내일 지울 것 같아.', 'smile|야근엔 편의점 커피야. 회사 커피는 낮에만 맛있어.'],
  meru: ['tired|후배님, 왜 남았어요? …나? 기획서가 나를 안 놔줘요. 같이 끝내고 같이 퇴근해요!', 'happy|야근도 둘이 하면 반은 회식이에요. 떡볶이 시킬까?'],
  mona: ['flustered|비, 비품 재고 정리가 남아서요… 포스트잇이 백 개쯤 부족해요…', 'smile|밤 사무실 화분은 낮보다 조용해 보여요. 저처럼요.'],
};
const OT_ACT = [['🍜 「컵라면 같이 먹을래요?」', 2, 'happy|…좋아요. 야근엔 역시 컵라면이죠. 고마워요.'], ['📄 「제가 그거 좀 도와드릴게요」', 1, 'smile|정말요? 덕분에 30분은 일찍 끝나겠어요.'], ['🎧 각자 일에 집중한다', 0, '']];

// ── 휴대폰 메시지 더하기: 주제 두 가지 + 답장 뒤에 한 번 더 주고받기 ──
const TOPICS2 = { weekend: '주말에 뭐 해요?', night: '오늘 하루 수고했어요. 잘 자요 🌙' };
const REPLY2 = {
  gpt: { weekend: ['계획표대로 한강 러닝입니다.', '한강 러닝 10킬로미터, 그리고… 계획표에 빈칸이 하나 있습니다.\n{name} 사원이 채워도 됩니다.'], night: ['네. 내일 9시에 봅시다.', '…잘 자라는 말을 듣는 건 오랜만이군요.\n{name} 사원도 푹 쉬세요. 이건 업무 지시가 아닙니다.'] },
  meru: { weekend: ['번화가 소품 가게 털러 가요ㅋㅋ', '소품 가게 → 인생네컷 → 떡볶이 코스!\n후배님도 올래요? 네컷 한 칸 비워 둘게!'], night: ['굿밤~', '후배님도 수고했어요🥹\n내일 아침 커피는 내가 쏜다! 잘 자요!'] },
  singyu: { weekend: ['재즈 바에서 한 곡 쳐요.', '토요일 밤에 재즈 바에서 쳐요.\n신청곡 받을게요. …{name} 씨 거만요.'], night: ['네, 잘 자요.', '수고했어요, 오늘도.\n오늘 하루 정산 완료. 남은 건 좋은 기분이에요.'] },
  byeong: { weekend: ['배팅 센터.', '배팅 센터 가고 포장마차.\n…같이 갈래? 자세 봐 줄게.'], night: ['ㅇㅇ', '너도 수고했어.\n내일 커피 한 잔, 내가 산다. 잘 자.'] },
  itwo: { weekend: ['심야 영화 볼 거예요.', '공포 영화 심야 상영이요.\n팔걸이 하나 남는데… {name} 씨 거예요.'], night: ['잘 자요, {name} 씨.', '고마워요. 오늘 그 말이 제일 듣고 싶었어요.\n{name} 씨도 좋은 꿈 꿔요. 무서운 꿈 말고요.'] },
  quokka: { weekend: ['길드 레이드요!', '토요일 밤 길드 레이드요!!\n{name} 님 자리 있어요. 힐러 환영!'], night: ['넵! 굿나잇!', '으앗 감동…\n{name} 님도 굿나잇이에요! 로그아웃 아쉽다 헤헤'] },
  ramu: { weekend: ['맛집 투어요!', '토요일 맛집 투어 3차까지 있어요!\n{name} 씨 자리 예약해 둘까요?🍜'], night: ['헤헤 잘 자요!', '오늘도 수고했어요!!\n꿈에서 순대국 먹어요🍲 잘 자요!'] },
  mok: { weekend: ['디저트 카페 투어요!', '크림 붕어빵 집 오픈런!\n{name} 씨도 같이 가요! 사진 찍어 줄게요📸'], night: ['굿나잇이에요!', '꺄 수고했어요!!\n내일도 텐션 업! 잘 자요🌙'] },
  aryeon: { weekend: ['스케치.', '한강에서 야경 스케치.\n…와도 돼. 조용히만 있으면.'], night: ['ㅇ', '…너도.\n잘 자. 내일 늦지 마.'] },
  mona: { weekend: ['고, 고양이 밥 주러요…', '공원에서 「결재」 밥 주고 화분 물 줘요…\n{name} 씨도 오시면… 결재가 좋아할 것 같아요.'], night: ['네, 넷…! 잘 자요…!', '저, 저도… 수고하셨어요…!\n오늘 포스트잇에 「잘 자요」 적어서 붙여 뒀어요. 마음속에요.'] },
};
// 답장 뒤에 내가 고르는 한마디와 그 사람의 마지막 답장 [ㅋㅋ, 좋아요, 내일 봬요]
const MSG_ME = [['😂 「ㅋㅋㅋㅋ」', 'ㅋㅋㅋㅋㅋ'], ['👍 「좋아요!」', '좋아요!'], ['🥰 「내일 봬요!」', '내일 봬요!']];
const MSG_BACK = {
  gpt: ['…웃을 일이었습니까. 다행입니다.', '좋습니다.', '네. 9시 정각에 봅시다.'], meru: ['ㅋㅋㅋㅋㅋ 후배님 웃음 포인트 나랑 같아', '오케이 접수~👍', '내일 봐요 후배님!!'],
  singyu: ['웃었다니 다행이에요.', '승인.', '내일 봬요. 늦지 마세요.'], byeong: ['ㅋ', 'ㅇㅋ', 'ㅇㅇ 내일 봐'],
  itwo: ['후훗, 웃어 줘서 고마워요.', '좋아요 :)', '내일 봬요. 로비에서 기다릴게요.'], quokka: ['ㅋㅋㅋㅋ 헤헤', '넵넵!!', '내일 봬요!! (꾸벅)'],
  ramu: ['아하하 ㅋㅋㅋ', '좋아요🍯', '내일 봬요! 꿀차 챙겨 갈게요!'], mok: ['ㅋㅋㅋㅋㅋㅋ 꺄', '좋아요 좋아요!!', '내일 봬요🎉'],
  aryeon: ['…ㅋ', '응.', '…내일 봐.'], mona: ['헤, 헤헤…', '네, 넷…!', '내, 내일 봬요…!'],
};
Object.assign(TOPICS, TOPICS2);
for (const id in REPLY2) Object.assign(REPLY[id], REPLY2[id]);
