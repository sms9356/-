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
    profile: '분석적이고 책임감 강한 지력상사 지부장. 공석인 기획전략팀장직까지 겸하고 있다. 직원은 칼퇴시키고 본인은 남는다. 칭찬이 서툴러서 결재 도장으로 대신한다.',
    gift: { love: '아메리카노… 샷 추가까지. 제 취향을 정확히 분석했군요. 합격입니다.', like: '고맙습니다. 야근할 때 딱 좋겠네요.', ok: '마음은 잘 받겠습니다. 다음엔 제가 사죠.' },
  },
  meru: {
    name: '메루', role: '기획전략팀 사원 · 나의 사수', age: 26, h: 167, color: '#b0303f',
    faces: ['smile', 'happy', 'wink', 'surprise', 'think', 'focus', 'flustered', 'joy', 'work'],
    cuts: ['cg', 'tablet', 'hug', 'phone', 'coffee'], alts: ['idea', 'coffee', 'wphone', 'wwave', 'pglass'],
    tag: '아이디어가 넘치는 햇살 사수', love: 'strawlatte', like: ['honeybread', 'macaron'],
    profile: '밝고 적극적인 기획전략팀 2년 차. 신입의 사수를 자청했다. 아이디어 노트를 늘 들고 다니고, 빨간 리본은 행운의 부적이라고.',
    gift: { love: '딸기라떼?! 꺄, 어떻게 알았어요? 오늘 기획안 세 개는 더 쓰겠다!', like: '와, 달달한 거! 당 떨어질 때 최고죠. 고마워요!', ok: '챙겨 주는 거예요? 후배가 사수를 챙기네, 기특해라.' },
  },
  singyu: {
    name: '싱유', role: '재무팀 사원', age: 27, h: 170, color: '#3a3f9a',
    faces: ['smile', 'happy', 'focus', 'surprise', 'think', 'wink', 'joy', 'flustered'],
    cuts: ['cg', 'hold', 'desk', 'tablet', 'coffee', 'phone'], alts: ['cross', 'open', 'cafe', 'wsheet', 'wwave', 'pcross'],
    tag: '1원도 놓치지 않는 재무팀의 음표', love: 'darkchoco', like: ['herbtea', 'americano'],
    profile: '숫자에 강하고 차분한 재무팀 사원. 영수증 반려의 여왕이지만, 퇴근 후에는 피아노 앞에 앉는다. 머리의 음표 클립이 힌트.',
    gift: { love: '카카오 72퍼센트… 정확히 제가 먹는 함량이에요. 이건 반려할 수가 없네요.', like: '감사해요. 결산 시즌에 큰 힘이 되겠어요.', ok: '고마워요. 영수증은… 농담이에요.' },
  },
  byeong: {
    name: '김병살', role: '마케팅팀 사원', age: 25, h: 165, color: '#8a4fd0',
    faces: ['smile', 'happy', 'focus', 'surprise', 'think', 'proud', 'flustered', 'joy', 'tired'],
    cuts: ['cg'], alts: ['laptop', 'phone', 'coffee', 'cross', 'hold', 'sit', 'wbat', 'wcan', 'pglass'],
    tag: '직구만 던지는 트렌드 헌터', love: 'energy', like: ['americano'],
    profile: '아이디어와 추진력의 마케터. 말은 직구, 신발은 워커. 야구광 아버지가 지어 준 이름에 대해서는 먼저 묻지 않는 게 좋다.',
    gift: { love: '오, 에너지드링크. 센스 뭐야? 오늘 카피 스무 개 뽑는다.', like: '땡큐. 카페인은 언제나 환영.', ok: '뭐야, 뇌물? …받긴 받을게.' },
  },
  itwo: {
    name: '이투', role: '인사팀 사원', age: 26, h: 165, color: '#a33a3a',
    faces: ['smile', 'happy', 'surprise', 'think', 'flustered', 'worry', 'tired', 'proud', 'wink'],
    cuts: [], alts: ['tea', 'wave', 'wtea', 'wbook', 'pglass'],
    tag: '마음을 읽는 인사팀의 상담사', love: 'herbtea', like: ['yujatea', 'macaron'],
    profile: '공감력과 세심함의 인사팀 사원. 누구의 고민이든 들어 주지만, 자기 이야기는 좀처럼 하지 않는다. 수습사원 면담 담당. 의외로 공포 영화와 추리소설 마니아.',
    gift: { love: '캐모마일이네요. 제 책상 서랍에 있는 거랑 같은 거… 관찰력이 좋으시네요, 후훗.', like: '따뜻한 거 좋아해요. 고마워요.', ok: '어머, 저 챙겨 주시는 거예요? 면담 점수에 반영할게요. 농담이에요.' },
  },
  quokka: {
    name: '김쿼카', role: 'IT팀 사원', age: 24, h: 164, color: '#4a6fd8',
    faces: ['smile', 'happy', 'wink', 'think', 'surprise', 'flustered', 'focus', 'joy', 'tired'],
    cuts: ['cg', 'laptop', 'tablet', 'cheer', 'back'], alts: ['laptop', 'phone', 'wgame', 'wbag', 'pwave'],
    bust: { casual: 'nh', party: 'nh', date: 'nh' },   // 사복·파티 옷에서는 헤드셋을 벗은 초상화(e_nh_*)를 쓴다
    tag: '전산실에 사는 고양이 귀 해결사', love: 'jelly', like: ['energy'],
    profile: '고양이 귀 헤드셋이 트레이드마크인 IT팀 막내. "껐다 켜 보셨어요?"가 입버릇. 밤에는 길드 마스터로 변신한다.',
    gift: { love: '헉, 젤리! 그것도 콜라맛! 이거 서버실 금지 품목인데… 몰래 먹을게요, 히히.', like: '오, 버프 아이템이다. 감사합니다!', ok: '오? 주시는 거예요? 인벤토리에 저장~' },
  },
  ramu: {
    name: '라무', role: '영업팀 사원', age: 24, h: 167, color: '#c78a2a',
    faces: ['smile', 'happy', 'wink', 'focus', 'surprise', 'think'],
    cuts: ['eye'], alts: ['phone', 'wave', 'wbread', 'wwave', 'pglass'],
    tag: '거래처를 녹이는 곰돌이 영업왕', love: 'honeybread', like: ['strawlatte', 'jelly'],
    profile: '밝은 에너지로 팀 분위기를 이끄는 영업팀 사원. 곰돌이 텀블러에는 꿀차가 들어 있다. 거래처 근처 맛집은 전부 꿰고 있는 먹방 영업왕. 웃는 얼굴 뒤에 책임감이 단단하다.',
    gift: { love: '허니브레드다아! 저 꿀 들어간 건 다 좋아하거든요. 반 나눠 먹어요, 우리!', like: '우와, 달콤한 거! 외근 가방에 넣어 둘게요.', ok: '헤헤, 고마워요. 저도 다음에 꼭 사 올게요!' },
  },
  mok: {
    name: '목추리', role: '운영팀 사원', age: 24, h: 160, color: '#e0862a',
    faces: ['smile', 'happy', 'wink', 'surprise', 'focus', 'joy'],
    cuts: ['cg', 'face'], alts: ['cheer', 'clip', 'wcamera', 'wmic', 'pballoon'],
    tag: '회사 행사의 살아 있는 폭죽', love: 'macaron', like: ['strawlatte', 'jelly'],
    profile: '운영팀의 분위기 메이커. 일정·행사·현장 대응 담당. 카페와 디저트, 팀 회식을 사랑한다. "작은 일도 즐겁게, 함께!"',
    gift: { love: '마카롱!! 그것도 피스타치오!! 오늘부터 우리 베프예요, 아니 그 이상이에요!', like: '꺄, 디저트다! 사진 먼저 찍어도 돼요?', ok: '오오, 선물? 신난다! 잘 먹을게요!' },
  },
  aryeon: {
    name: '한아련', role: '디자인팀 사원', age: 25, h: 165, color: '#3c3c46',
    faces: ['smile', 'happy', 'surprise', 'think', 'flustered', 'worry', 'tired', 'proud', 'wink'],
    cuts: [], alts: ['tablet', 'cross', 'wsketch', 'wbook', 'psketch'],
    tag: '1픽셀도 양보 없는 시크한 디자이너', love: 'milktea', like: ['darkchoco', 'americano'],
    profile: '디테일과 감각의 디자인팀 사원. 자간 1포인트에 목숨을 건다. 차가워 보이지만 스케치북에는 회사 사람들이 따뜻하게 그려져 있다.',
    gift: { love: '…밀크티. 당도 30퍼센트. 어떻게 안 거야. …고마워. 진짜로.', like: '흥, 센스는 나쁘지 않네. 받을게.', ok: '갑자기 뭐야. …둘 데 없으면 내가 받아 주지 뭐.' },
  },
  mona: {
    name: '모나양', role: '총무팀 사원', age: 24, h: 163, color: '#d8788a',
    faces: ['smile', 'happy', 'surprise', 'think', 'flustered', 'worry', 'tired', 'proud', 'wink'],
    cuts: [], alts: ['postit', 'tray', 'wplant', 'wbag', 'pshy'],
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
  'itwo/sport': [1.3, 1.0, 10.4, 14.2, 13.2],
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
  'aryeon/casual': [0.1, 2.2, 11.2, 16.2, 13.0],
  'aryeon/coat': [-1.0, 2.1, 11.5, 16.7, 13.5],
  'aryeon/cross': [-0.2, 2.1, 11.5, 16.7, 13.5],
  'aryeon/date': [-0.8, 4.3, 13.2, 18.1, 12.7],
  'aryeon/party': [-0.0, 2.0, 11.2, 16.3, 13.2],
  'aryeon/psketch': [-0.1, 2.2, 11.2, 16.2, 13.0],
  'aryeon/sport': [-0.1, 2.2, 11.2, 16.2, 13.0],
  'aryeon/tablet': [-2.7, 2.3, 11.5, 16.6, 13.3],
  'aryeon/wbook': [-0.0, 1.9, 11.1, 16.2, 13.2],
  'aryeon/wsketch': [-3.2, 2.1, 11.1, 16.1, 13.0],
  'mona/casual': [-0.4, 1.6, 11.2, 16.4, 18.2],
  'mona/coat': [-0.9, 1.6, 11.4, 16.7, 18.6],
  'mona/date': [-1.0, 1.6, 11.2, 16.4, 18.2],
  'mona/party': [-1.2, 1.6, 11.2, 16.4, 18.2],
  'mona/postit': [-0.3, 2.9, 12.5, 17.7, 18.2],
  'mona/pshy': [-2.0, 1.5, 11.1, 16.3, 18.2],
  'mona/sport': [-1.2, 1.6, 11.2, 16.4, 18.2],
  'mona/tray': [-0.7, 1.6, 11.4, 16.7, 18.6],
  'mona/wbag': [-1.1, 1.6, 11.2, 16.4, 18.2],
  'mona/wplant': [-1.1, 1.5, 11.1, 16.3, 18.2],
};
// </outfits>
for (const id in CHARS) CHARS[id].outfits = OUTFITS[id] || [];

// 그림으로 된 배경(img/bg/<장소>_<시간>.webp)과 히든 일러스트(img/cg/<이름>.webp) 목록.
// tools/bgs.py 가 src_sheets/bg 폴더를 보고 다시 써넣는다 (직접 고치지 말 것). 그림이 없는 장소는 bg.js 의 SVG 배경을 쓴다
// <bgimg>
const BG_IMG = { amuse: ['day', 'eve'], coast: ['day', 'eve'], aquarium: ['day'], bakery: ['eve'], bar: ['night'], batting: ['night'], bookstore: ['day'], busstop: ['day', 'night'], cafe: ['day'], cafeteria: ['day'], chief: ['day', 'night'], cinema: ['day'], copy: ['day'], downtown: ['day', 'eve'], elevator: ['day'], hall: ['day', 'night'], home: ['day', 'night'], karaoke: ['night'], lobby: ['day', 'night'], meeting: ['day'], office: ['day', 'night'], pantry: ['day', 'night'], park: ['day', 'eve'], pcbang: ['day'], pocha: ['eve', 'night'], pub: ['night'], river: ['eve', 'night'], rooftop: ['day', 'eve', 'night'], server: ['day', 'night'], stairs: ['day', 'night'], store: ['night'], street: ['eve', 'night'], studio: ['day', 'night'] };
const CG_IMG = ['flower', 'ill_aryeon3', 'ill_byeong3', 'ill_cat', 'ill_fin', 'ill_fri1', 'ill_fri2', 'ill_gpt3', 'ill_hands', 'ill_itwo3', 'ill_meru3', 'ill_mok3', 'ill_mona3', 'ill_news', 'ill_piano', 'ill_pocha', 'ill_pro', 'ill_quokka3', 'ill_ramu3', 'ill_rnd1', 'ill_rnd4', 'ill_rnd7', 'ill_singyu3', 'ill_sketch', 'nightview', 'rest',
  'ill_pl_quokka', 'ill_pl_gpt', 'ill_pl_meru', 'ill_pl_byeong', 'ill_pl_itwo', 'ill_pl_ramu', 'ill_pl_mok', 'ill_pl_singyu', 'ill_pl_aryeon', 'ill_pl_mona', 'ill_sud1', 'ill_sud6', 'ill_sud8', 'ill_bike0', 'ill_bike1', 'ill_bike2', 'ill_cookie', 'ill_date_gpt', 'ill_date_meru', 'ill_date_singyu', 'ill_date_byeong', 'ill_date_itwo', 'ill_date_quokka', 'ill_date_ramu', 'ill_date_mok', 'ill_date_aryeon', 'ill_date_mona', 'end_gpt', 'end_meru', 'end_singyu', 'end_byeong', 'end_itwo', 'end_quokka', 'end_ramu', 'end_mok', 'end_aryeon', 'end_mona'];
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
  pro: { t: '첫 출근' }, fri1: { t: '환영 회식' }, fri2: { t: '한강 야유회' }, fin: { t: '스무 번째 창립기념일' }, hands: { t: '마음 결재, 승인' },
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
// 취미와 저녁에 나타나는 곳: h = 수첩에 적히는 취미, main = 취미 장면(<id>_h)이 열리는 곳, at = 장소별 확률(%)
// say = 다른 곳에서 마주쳤을 때 한마디, again = 취미 장면을 본 뒤 main 에서 다시 만났을 때 ('표정|대사')
const HOBBY = {
  gpt: { h: '운동 · 퇴근 후 한강 러닝 (계획표대로 주 4회)', main: 'river', at: { river: 38, park: 20, batting: 10, store: 8 },
    say: { park: 'think|걷기 다음 단계로 가볍게 뛰는 중입니다. 계획표에 「인터벌 3세트」라고 적어 놨습니다.', batting: 'flustered|…스윙 연습입니다. 하체 운동에 좋다는 근거를 봤습니다. 스무 개 중 두 개 맞혔습니다.', store: 'flustered|…야근 간식이 아닙니다. 단백질 음료입니다. 운동 후 30분 이내가 원칙이라서요.' },
    again: ['smile|또 뵙는군요. 오늘은 5킬로미터 기록 측정일입니다. 기록에도 근거가 필요하더군요.', 'think|지난번 기록은… 결재 서류처럼 정확히 1킬로미터에 6분이었습니다. 다음 목표는 5분 50초입니다.', 'happy|{name} 사원이 옆에서 뛰면 기록이 좋아지는군요. 이번 주는 공동 훈련으로 하죠.'] },
  meru: { h: '소품·문구 수집 · 인생네컷 찍기', main: 'downtown', at: { downtown: 40, cinema: 16, park: 10, karaoke: 14 },
    say: { karaoke: 'joy|후배님! 마침 잘 왔어, 듀엣 곡 하나 남았어요! 점수 90점 넘으면 내일 커피는 내가 쏜다!', cinema: 'happy|후배님도 영화? 나 팝콘은 캐러멜 반, 어니언 반이에요. 이건 양보 못 해!', park: 'think|아이디어가 막히면 걸어요. 걸으면 다리가 생각을 대신 해 주거든.' },
    again: ['joy|후배님! 이 스티커 봐요. 「회의는 짧게」래. 지부장님 결재판에 몰래 붙일까?', 'wink|오늘은 네컷 사진 찍는 날! 포즈는 내가 정해요. 1번, 보고서 들고 절규.', 'happy|이 메모지는 후배님 거. 사수가 사 주는 거니까 아이디어 열 개는 적어 와요!'] },
  singyu: { h: '재즈 피아노 · 악보 수집', main: 'bar', at: { bar: 40, bookstore: 18, cinema: 10 },
    say: { bookstore: 'smile|악보 코너예요. 이 곡은 왼손이 어려워서… 아, 계산 얘기가 아니라 박자 얘기예요.', cinema: 'think|음악 영화예요. 사운드트랙을 미리 들어 왔는데, 예습이 과했나 봐요. 결말을 알 것 같아요.' },
    again: ['happy|오늘 신청곡 받을게요. …영수증은 필요 없어요.', 'wink|틀린 음이 하나 있었는데, 들었어요? 못 들었다면 그건 재즈예요.', 'smile|낮에는 숫자를 맞추고 밤에는 박자를 맞춰요. 맞추는 걸 좋아하나 봐요, 저.'] },
  byeong: { h: '야구 (배팅 연습 · 캐치볼) · 포장마차 혼술', main: 'pocha', at: { pocha: 34, batting: 30, river: 16, pcbang: 8 },
    say: { batting: 'proud|오, 신입. 한 게임 해. 시속 110은 무리고, 90부터. …자세 봐 줄게. 허리부터 돌려.', river: 'proud|글러브 두 개 들고 다니는 이유? 받아 줄 사람이 언제 나타날지 모르니까.', pcbang: 'flustered|…야구 게임이야. 시장 조사. 요즘 애들이 뭘 하는지 알아야 카피를 쓰지.' },
    again: ['smile|왔어? 앉아. 오늘 어묵은 내가 산다. 대신 카피 세 개만 들어 줘.', 'think|오늘 시안 까였어. …괜찮아. 병살 쳐도 다음 타석은 와.', 'happy|너 국물 리필하는 타이밍 좋더라. 그런 게 센스야.'] },
  itwo: { h: '공포 영화 · 미스터리 소설 · 방탈출', main: 'cinema', at: { cinema: 38, bookstore: 24, park: 12, pcbang: 6 },
    say: { bookstore: 'smile|미스터리 신간 코너예요. 범인은 보통 제일 친절한 사람이더라고요. …저 말고요, 후훗.', park: 'wink|이 공원 괴담 알아요? 밤 10시에 저 벤치에 앉으면 누가 옆에 와서 「오늘 하루 어땠어요?」 하고 묻는대요. …방금 제가 물어볼 뻔했네요.', pcbang: 'happy|공포 게임 하러 왔어요. 혼자 하면 무섭고, 둘이 하면 재밌는 장르거든요. 옆자리 비었어요.' },
    again: ['happy|오늘 심야 상영은 좀비물이에요. 팔걸이는 {name} 씨가 써요. …제가 잡을 수도 있으니까요.', 'wink|범인 맞혀 볼래요? 저는 30쪽에서 알았어요. 면담을 오래 하면 거짓말하는 눈빛이 보이거든요.', 'smile|다음엔 방탈출 같이 가요. 인사팀은 원래 단서 모으는 일이에요. 면담도 일종의 방탈출이죠.'] },
  quokka: { h: '온라인 게임 (길드 마스터) · 굿즈 수집', main: 'pcbang', at: { pcbang: 44, store: 16, downtown: 12, karaoke: 8 },
    say: { karaoke: 'flustered|노, 노래방은… 게임 OST만 불러요. 가사 없는 구간이 길어서 마이크 들고 서 있기만 해요.', store: 'happy|레이드 전 보급이에요! 컵라면, 젤리, 그리고 젤리. 젤리는 물약이에요.', downtown: 'joy|굿즈샵 신상 입고 날이에요! 한정판은 속도전이라… 같이 뛰어 주실래요?' },
    again: ['joy|{name} 님! 옆자리 비워 놨어요. 오늘은 힐러 해 주세요, 제가 지켜 드릴게요!', 'wink|방금 보스 잡았어요. 공략법이요? 껐다 켜는 건 안 통하더라고요.', 'happy|길드원들이 {name} 님 누구냐고 물어봐요. 「회사 동료」라고 했는데… 다들 안 믿어요.'] },
  ramu: { h: '맛집 탐방 · 먹방 투어 · 웨이팅 줄 서기', main: 'street', at: { street: 36, downtown: 20, bakery: 18, pocha: 12 },
    say: { downtown: 'joy|맛집 투어 2차예요! 1차는 칼국수, 2차는 떡볶이, 3차는… 디저트 배는 따로 있거든요. 영업팀 위장 구조예요!', bakery: 'happy|투어 마지막 코스는 빵집이에요! 내일 아침 빵까지 사 두면 하루가 완벽하게 끝나요!', pocha: 'smile|포장마차 어묵은 3번 꼬치가 제일 맛있어요. 국물이 제일 많이 밴 자리거든요. 맛집 수첩에 별 다섯!' },
    again: ['joy|오늘 코스는 순대국 → 호떡 → 붕어빵! 세 집 돌 거예요. 배 비워 오셨죠?', 'wink|웨이팅 40분이요? 괜찮아요. 줄 서면서 메뉴판 외우는 게 제 특기예요.', 'happy|이 집 사장님이 저 보고 「복스럽게 먹는 아가씨 왔네」 하세요. 단골의 품격이죠!'] },
  mok: { h: '디저트·카페 탐방 · 사진 · 노래방', main: 'downtown', at: { downtown: 32, karaoke: 26, pocha: 18, cinema: 10 },
    say: { karaoke: 'joy|여기요 여기! 혼코노 중이었는데 관객 등장! 사가 1절부터 다시 갑니다!', pocha: 'joy|회식 답사예요! 다음 달 회식 후보지! …라는 건 핑계고 떡볶이가 먹고 싶었어요!', cinema: 'happy|영화 끝나고 엔딩 크레딧 끝까지 보는 파예요! 이름 하나하나가 다 행사 스태프잖아요!' },
    again: ['joy|여기요, 여기! 오늘의 디저트는 크림 붕어빵! 사진 먼저! 하나, 둘!', 'wink|노래방 30분만 갈래요? 제 18번은 사가(社歌)예요. 농담 아니에요.', 'happy|{name} 씨랑 오면 줄 서는 시간이 안 지루해요. 이게 제일 큰 칭찬이에요!'] },
  aryeon: { h: '야경 스케치 · 전시 도록 모으기', main: 'river', at: { river: 36, bookstore: 20, bar: 10 },
    say: { bookstore: 'think|도록 코너. …이건 인쇄가 잘 나왔네. 종이 냄새 맡는 거 아니야. 맡는 거 맞아.', bar: 'smile|조명 보러 왔어. 이 바, 색온도가 2,700이야. 사람이 제일 순해 보이는 빛.' },
    again: ['smile|또 왔네. 거기 앉아. 오늘은 다리 불빛이 주인공이니까 넌 조연.', 'think|스케치북은 안 보여 줘. …한 장만이야. 뒷장은 넘기지 마.', 'flustered|왜 네가 자꾸 그림에 들어가 있냐고? …구도상 필요해서. 그뿐이야.'] },
  mona: { h: '식물 가꾸기 · 길고양이 밥 주기 · 문구', main: 'park', at: { park: 36, bookstore: 20, store: 12, bakery: 8 },
    say: { bakery: 'flustered|아, 단팥빵이요… 총무팀 간식 바구니에 넣으려고요. 제, 제 것도 하나 샀지만요…', bookstore: 'smile|포, 포스트잇 신상이 나와서요… 이건 은은한 살구색이에요. 좋은 소식 전할 때 쓰려고요.', store: 'flustered|고양이 캔 사러 왔어요…! 참치맛이 인기가 제일 많아요. 저, 저도 조사했어요.' },
    again: ['happy|「결재」가 {name} 씨 발소리를 알아요. 귀가 이쪽으로 돌아갔어요.', 'smile|이 화단 수국은 제가 몰래 물을 줘요. 구청 것이지만… 목말라 보여서요.', 'flustered|오늘은 포스트잇 안 썼어요. 말로… 할 수 있을 것 같아서요. 안녕하세요.'] },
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
  mok: [['happy|여보세요오! 목추리예요!', 'joy|그냥이요? 좋아요, 그냥 전화 최고!'], ['joy|꺄, {name} 씨! 저 지금 노래방이에요! 들려요?', 'happy|방금 100점 나왔어요! 축하 전화죠? 그쵸?', 'wink|다음엔 같이 와요. 듀엣 곡 하나 연습해 둘게요!']],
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
  ramu: ['(라무 씨가 나눠 준 빵 냄새가 아직 가방에서 난다. 행복은 가끔 소보로 모양이다.)', '(「내일도 화이팅!」 라무 씨의 목소리는 자기 전에 들어도 화이팅이 된다.)'],
  mok: ['(목추리 씨가 찍어 준 사진을 다시 봤다. 내가 저렇게 웃는 줄 몰랐다.)', '(오늘 일정표에 목추리 씨가 그린 하트가 있었다. 업무용인지 아닌지는… 내일 물어보자.)'],
  aryeon: ['(아련 씨가 「…구도 괜찮네」라고 했던 게 떠오른다. 칭찬이었겠지?)', '(눈을 감으니 아련 씨의 스케치북 속 선들이 떠오른다. 그 안에 나도 있을까.)'],
  mona: ['(모나 씨의 분홍 포스트잇을 수첩 첫 장에 붙였다. 「오늘도 수고하셨어요」.)', '(모나 씨가 물 준 화분 이야기를 하던 얼굴이 떠오른다. 우리 집 화분에도 물을 줬다.)'],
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
