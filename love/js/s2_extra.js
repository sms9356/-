// v5.0 R2 — 5월 「수습 딱지를 떼고」 연출 데이터(읽기 전용).
// R2 정본(season2_r2_content.js)의 장면·선택지·효과는 그대로 두고, 화면에 보일 배경·옷차림·음악·효과와
// 덧붙이는 대사(점수 변화 없음)만 여기에 둔다. 5월 초여름: 반팔 출근, 에어컨, 장미, 빙수, 소나기, 야시장, 수박, 반딧불이, 휴가 계획.
'use strict';
const S2X = (() => {
  // 장소 → [배경, 시간]. 바깥 장소는 퇴근 후 옷(casual)로 갈아입는다
  const PLACE = { lobby: ['lobby', 'day'], meeting: ['meeting', 'day'], office: ['office', 'day'], hall: ['hall', 'day'], studio: ['studio', 'day'], rooftop: ['rooftop', 'eve'], chief: ['chief', 'day'],
    park: ['spark', 'eve'], cafe: ['cafe', 'day'], bar: ['bar', 'night'], river: ['sriver', 'eve'], copy: ['copy', 'day'], server: ['server', 'day'], gallery: ['gallery', 'day'], pantry: ['pantry', 'day'], flower: ['flower', 'day'], home: ['home', 'night'] };
  const OUTSIDE = ['park', 'cafe', 'bar', 'river', 'gallery', 'flower'];
  const BGM = { common: 'office', romance: 'love', friendship: 'fun', workplace: 'office', team: 'calm', free: 'calm', event: 'walk', end: 'ed' };
  const STAT_NAME = { work: '업무', trust: '업무신뢰', balance: '균형', affection: '연애감정', friendship: '우정' };
  const REL_STAT = { romance: 'affection', friendship: 'friendship', workplace: 'trust', team: 'trust' };
  const REL_STAT_NAME = { romance: '연애감정', friendship: '우정', workplace: '업무신뢰', team: '팀 신뢰' };
  const CAT_NAME = { together: '최고의 결말', steady: '꾸준한 결말', pace: '나만의 속도', main: '완주 결말' };

  // 공통 7일: 정본 대사 앞에 깔리는 초여름 분위기(누구 경로든 같다)
  const COMMON = {
    s2_common_01: { fx: ['sparkle'], pre: [
      [null, '', '(5월 1일. 아침 공기가 벌써 미지근하다. 재킷을 벗어 팔에 걸고 회사 정문을 지났다.)'],
      ['mona', 'smile', '아, {name} 님…! 새 사원증 나왔어요. 수습 글자 빠진 거, 제가 제일 먼저 확인했어요.'],
      [null, '', '(목에 건 사원증이 가볍다. 글자 두 개가 빠졌을 뿐인데.)']] },
    s2_common_05: { pre: [
      [null, '', '(회의실 창으로 초여름 햇살이 길게 들어온다. 블라인드를 반쯤 내렸다.)'],
      ['quokka', 'happy', '빔프로젝터 연결 완료! 오늘 회의는 렉 없이 갑니다.']] },
    s2_common_10: { fx: ['steam'], pre: [
      [null, '', '(오후 2시. 사무실 에어컨이 덜컹거리며 돌기 시작했다. 다들 부채질 중이다.)'],
      ['byeong', 'think', '이 날씨에 견적서까지 틀리면 진짜 땀나겠다.']] },
    s2_common_14: { pre: [
      [null, '', '(중간 점검 회의 세 시간째. 테이블 위 아이스커피 얼음이 다 녹았다.)'],
      ['ramu', 'happy', '제가 시원한 거 다시 사 올게요! 회의는 길어도 음료는 차가워야죠!']] },
    s2_common_20: { fx: ['confetti'], pre: [
      [null, '', '(로비가 작은 박람회장이 됐다. 부서마다 초여름 색깔 풍선을 달았다.)'],
      ['aryeon', 'think', '저 풍선 색, 우리 팀 로고랑 안 맞아. …근데 오늘은 봐줄게.']] },
    s2_common_25: { pre: [
      [null, '', '(마감 엿새 전. 창밖은 해가 길어졌는데 사무실 시계는 더 빨리 간다.)'],
      ['singyu', 'focus', '예산표는 맞췄어요. 이제 남은 건 시간 계산이에요.']] },
    s2_common_31: { fx: ['sparkle'], pre: [
      [null, '', '(5월 31일 저녁. 옥상 정원의 수국이 처음으로 색을 띠었다. 바람이 따뜻하다.)'],
      ['itwo', 'smile', '한 달 동안 정말 수고 많았어요. 오늘은 다들 조금 일찍 올라왔네요.']] },
  };

  // 초여름 이벤트(자유 일정 날 앞에 붙는다). '@' = 이번 회차의 그 사람, npc 가 그 사람이면 건너뛴다
  const EVENTS = [
    { day: 2, k: 'sleeve', t: '반팔 출근 첫날', bg: ['lobby', 'day'], fx: ['sparkle'], npc: ['meru', 'happy', '다들 오늘 반팔이에요! 단체로 여름 맞이 공지라도 받은 것 같아요.'],
      lines: [[null, '', '(엘리베이터에 탄 사람 절반이 반팔이었다. 누가 먼저랄 것도 없이 웃음이 터졌다.)']] },
    { day: 6, k: 'aircon', t: '에어컨 리모컨 회의', bg: ['office', 'day'], fx: [], npc: ['gpt', 'think', '실내 적정 온도는 26도입니다. 다만 의견은 듣겠습니다. 3분 안에.'],
      lines: [[null, '', '(사무실 에어컨 첫 가동일. 리모컨 하나를 두고 작은 회의가 열렸다.)']] },
    { day: 9, k: 'rose', t: '꽃집 앞 장미', bg: ['flower', 'day'], fx: ['sparkle'], dress: 'casual', npc: ['singyu', 'smile', '꽃집 앞에 장미 화분이 한 줄로 놓였어요. 꼭 오선지 같아요.'],
      lines: [[null, '', '(회사 앞 꽃집에 붉은 장미가 한가득 들어왔다. 문을 열 때마다 꽃향기가 거리로 번진다.)']] },
    { day: 12, k: 'bingsu', t: '올해 첫 빙수', bg: ['cafe', 'day'], fx: ['steam'], dress: 'casual', npc: ['ramu', 'happy', '올해 첫 빙수는 무조건 팥이에요! 이건 영업팀 전통이에요!'],
      lines: [[null, '', '(카페 메뉴판 맨 위에 「빙수 개시」라는 종이가 붙었다. 점심시간 줄이 길다.)']] },
    { day: 16, k: 'garden', t: '옥상 정원 물 주기', bg: ['rooftop', 'day'], fx: ['leaves'], npc: ['mona', 'happy', '옥상 텃밭 상추가 벌써 손바닥만 해요… 물 주는 당번, 같이 해 주실래요?'],
      lines: [[null, '', '(옥상 정원에 물뿌리개가 줄지어 놓였다. 초여름 햇볕에 잎이 반짝인다.)']] },
    { day: 19, k: 'shower', t: '갑작스러운 소나기', bg: ['lobby', 'day'], fx: ['rain'], npc: ['quokka', 'surprise', '기상청 예보 0퍼센트였는데요?! 이건 버그예요, 버그!'],
      lines: [[null, '', '(퇴근 직전, 하늘이 갑자기 어두워지더니 굵은 빗방울이 로비 유리문을 두드렸다.)']] },
    { day: 23, k: 'nightmkt', t: '한강 야시장 개장', bg: ['nightmkt', 'night'], fx: ['bokeh'], dress: 'casual', npc: ['mok', 'joy', '야시장 개장 첫날이에요! 줄 서는 것도 축제의 일부라고요!'],
      lines: [[null, '', '(강변을 따라 노란 전구가 줄지어 켜졌다. 꼬치 굽는 냄새와 버스킹 노래가 섞여 흐른다.)']] },
    { day: 26, k: 'watermelon', t: '탕비실 수박 파티', bg: ['pantry', 'day'], fx: ['confetti'], npc: ['byeong', 'joy', '수박 한 통 들고 왔다! 씨 멀리 뱉기 내기, 진 사람이 설거지!'],
      lines: [[null, '', '(탕비실 테이블에 수박 한 통이 통째로 올라왔다. 누군가 칼을 들자 박수가 터졌다.)']] },
    { day: 28, k: 'firefly', t: '반딧불이 산책로', bg: ['camp', 'night'], fx: ['firefly'], dress: 'casual', npc: ['itwo', 'smile', '강변 캠핑장 풀숲에 반딧불이가 나왔대요. 조용히 걸으면 보인대요.'],
      lines: [[null, '', '(해가 지고 한참 뒤. 강변 풀숲에서 작은 빛 몇 개가 천천히 떠올랐다.)']] },
    { day: 30, k: 'vacation', t: '여름휴가 신청서', bg: ['office', 'day'], fx: ['sparkle'], npc: ['aryeon', 'think', '휴가 신청서 양식, 내가 다시 디자인했어. 적는 칸이 너무 작았거든.'],
      lines: [[null, '', '(사내 게시판에 「여름휴가 신청 시작」 공지가 올라왔다. 다들 달력을 들여다본다.)']] },
  ];

  // 그 사람의 초여름 한마디(관계와 상관없이 어울리는 말 — 연애 표현 없음)
  const SAY = {
    gpt: { sleeve: ['think', '반팔이군요. 저도 셔츠 소매를 걷었습니다. 규정 위반은 아닙니다.'], aircon: ['proud', '26도로 결정합니다. 추운 사람은 담요, 더운 사람은 선풍기. 이게 합의입니다.'], rose: ['smile', '장미가 피면 상반기 절반이 지난 겁니다. 계획표를 한 번 점검할 시기죠.'], bingsu: ['think', '빙수는 처음입니다. …녹기 전에 먹는 게 핵심이군요. 마감과 같습니다.'], garden: ['smile', '물은 아침이나 저녁에. 한낮에 주면 잎이 상합니다. 사람도 비슷하고요.'], shower: ['proud', '우산은 제 차에 두 개 있습니다. 하나는 빌려 드리죠. 반납 기한은 없습니다.'], nightmkt: ['think', '야시장은 처음입니다. 동선이 비효율적인데… 이상하게 즐겁군요.'], watermelon: ['smile', '수박은 제가 자르겠습니다. 정확히 등분하는 건 자신 있습니다.'], firefly: ['think', '반딧불이는 깨끗한 물가에만 삽니다. 이 동네가 아직 괜찮다는 뜻이겠죠.'], vacation: ['proud', '휴가는 반드시 쓰십시오. 쉬지 않는 사람의 결재는 제가 반려합니다.'] },
    meru: { sleeve: ['happy', '후배님도 반팔! 오늘부터 여름 미션 시작이에요!'], aircon: ['wink', '전 25도파예요! 아이디어는 시원할 때 잘 나오거든요.'], rose: ['joy', '장미 사진 미션! 제일 예쁜 한 송이 찾기, 시작!'], bingsu: ['happy', '빙수는 나눠 먹어야 제맛이죠! 숟가락 두 개 주세요!'], garden: ['smile', '물 주기 당번표 만들었어요. 스티커는 제가 붙일게요!'], shower: ['surprise', '앗, 비다! 편의점까지 달리기 미션이에요!'], nightmkt: ['joy', '야시장 먹방 미션! 꼬치 세 개 클리어하기!'], watermelon: ['happy', '수박 씨 개수 맞히기 해요! 저는 백 개에 걸게요!'], firefly: ['smile', '쉿, 반딧불이 미션은 조용히 해야 성공이래요.'], vacation: ['wink', '휴가 계획도 기획이에요! 일정표부터 짜 볼까요?'] },
    singyu: { sleeve: ['smile', '반팔 입으니까 손목이 가벼워서 계산기가 더 빨라요.'], aircon: ['think', '1도 올리면 전기료가 약 7퍼센트 줄어요. 26도에 한 표요.'], rose: ['happy', '꽃잎 떨어지는 속도가 딱 4분의 3박자예요.'], bingsu: ['flustered', '빙수 가격 대비 양이… 아, 계산 안 할게요. 오늘은요.'], garden: ['smile', '물 양을 매일 기록하면 어느 날 제일 잘 자랐는지 알 수 있어요.'], shower: ['think', '우산 없을 확률을 계산 안 했어요. 제 실수예요.'], nightmkt: ['happy', '버스킹 곡이 제 재생목록에 있는 거예요. 운이 좋네요.'], watermelon: ['joy', '수박 한 통을 열한 명이면… 정확히 열한 조각으로 잘라야 해요.'], firefly: ['smile', '반딧불이 깜빡이는 간격, 생각보다 일정해요. 꼭 메트로놈 같아요.'], vacation: ['think', '휴가비 정산 서류는 미리 저한테 주세요. 반려 없이 볼게요.'] },
    byeong: { sleeve: ['joy', '반팔 개시! 이제 진짜 야구 시즌이다.'], aircon: ['smile', '24도. 더위는 못 참아. 추운 사람은 내 바람막이 빌려 가.'], rose: ['think', '장미는 사진보다 실물이 낫네. 인정.'], bingsu: ['joy', '빙수 먼저 다 먹는 사람이 이기는 거다. 머리 띵해도 참아.'], garden: ['smile', '물 주는 것도 근력 운동이다. 물뿌리개 두 개 들어.'], shower: ['joy', '소나기는 그냥 맞는 거야. 3분이면 그친다.'], nightmkt: ['happy', '꼬치 내기 하자. 매운맛 먼저 포기하는 사람이 계산.'], watermelon: ['joy', '씨 멀리 뱉기 신기록 나왔다! 2미터!'], firefly: ['think', '…조용히 하라고? 알았어. 나도 조용히 할 줄 알아.'], vacation: ['smile', '휴가 때 직관 갈 거다. 시즌권 이미 끊었어.'] },
    itwo: { sleeve: ['smile', '옷이 가벼워지니까 다들 표정도 가벼워 보여요.'], aircon: ['think', '추운 분, 더운 분 자리를 바꾸면 리모컨 싸움이 줄어요. 인사팀 노하우예요.'], rose: ['smile', '장미 보러 꽃집에 잠깐 들른 거, 오늘 제일 잘한 일 같아요.'], bingsu: ['happy', '찬 거 먹으면 이야기가 술술 나와요. 신기하죠.'], garden: ['smile', '식물한테 말 걸면 잘 자란대요. 사람도 그렇고요.'], shower: ['think', '비 그칠 때까지 로비에서 이야기해요. 급할 거 없잖아요.'], nightmkt: ['happy', '사람 많은 데 오면 다들 무슨 이야기 하는지 들려서 재밌어요.'], watermelon: ['smile', '이런 날엔 평소 말 없던 분들도 한마디씩 해요. 좋아요.'], firefly: ['smile', '조용히 걸으니까 생각이 정리되네요. 같이 와서 다행이에요.'], vacation: ['think', '휴가 신청 망설이는 분들, 제가 먼저 말 걸어 보려고요.'] },
    quokka: { sleeve: ['happy', '여름 스킨 장착 완료! {name} 님도요!'], aircon: ['focus', '서버실은 18도예요. 더우면 잠깐 피신 오세요. 비밀이에요.'], rose: ['wink', '장미 사진 찍었어요. 오늘부터 배경화면은 이거예요!'], bingsu: ['joy', '빙수 레이드! 녹기 전에 클리어해야 해요!'], garden: ['think', '물 주기 알림 앱 만들까요? 매일 아침 띠링!'], shower: ['surprise', '예보 데이터 다시 받아 볼게요. 이건 패치가 필요해요.'], nightmkt: ['joy', '야시장 맵 전부 탐험 완료하면 업적이에요!'], watermelon: ['happy', '수박 아이템 획득! 체력 전부 회복!'], firefly: ['smile', '반딧불이 빛, 로딩 화면 아이콘 같아요. 귀엽다.'], vacation: ['wink', '휴가 땐 게임 페스티벌 갈 거예요. 오프라인 이벤트!'] },
    ramu: { sleeve: ['happy', '반팔이면 이제 아이스크림 시즌이에요!'], aircon: ['think', '거래처는 다 25도예요. 손님 기준으로 하면 어때요?'], rose: ['happy', '장미 옆 빵집에서 장미 모양 빵 판대요! 가요!'], bingsu: ['happy', '팥 듬뿍, 떡 듬뿍! 이게 진짜 빙수예요!'], garden: ['happy', '상추 자라면 점심에 쌈 싸 먹어요! 제가 고기 살게요!'], shower: ['wink', '비 오는 날엔 부침개죠. 퇴근하고 한 장 어때요?'], nightmkt: ['happy', '야시장 맛집 지도 벌써 만들어 왔어요!'], watermelon: ['happy', '수박은 가운데가 제일 달아요. 가운데 양보할게요!'], firefly: ['smile', '배부르게 먹고 천천히 걷는 거, 이게 행복이에요.'], vacation: ['happy', '휴가 땐 지방 맛집 투어예요. 리스트 공유할게요!'] },
    mok: { sleeve: ['joy', '반팔 출근 첫날 기념! 단체 사진 한 장 갑니다!'], aircon: ['wink', '리모컨은 사회자가 진행할게요! 자, 25도 찬성 손!'], rose: ['happy', '장미 화분 사이에서 행사하면 진짜 예쁘겠다. 메모!'], bingsu: ['joy', '빙수 앞에서 다 같이 짠! 숟가락으로요!'], garden: ['smile', '옥상 정원에서 작은 음악회 하면 어때요? 기획안 써 볼까?'], shower: ['surprise', '비다! 행사 우천 시 대책, 바로 이거였어!'], nightmkt: ['joy', '버스킹 무대 비었네? 사회 한 번 볼까요? 농담이에요!'], watermelon: ['happy', '수박 파티 사회는 제가 봅니다! 첫 조각 주인공은 {name} 씨!'], firefly: ['smile', '오늘은 마이크 없이 조용히. 저도 가끔은 쉬어요.'], vacation: ['wink', '휴가 때 페스티벌 스태프 지원했어요. 쉬는 것도 행사예요!'] },
    aryeon: { sleeve: ['think', '반팔 색 조합, 오늘 사무실 전체가 파스텔이네.'], aircon: ['smile', '난 27도. 손 시리면 선이 떨려.'], rose: ['think', '빨강이 이렇게 많은데 하나도 안 겹쳐. 자연은 반칙이야.'], bingsu: ['smile', '빙수 위 색 배치는 괜찮네. 맛은… 응, 맛있어.'], garden: ['think', '잎 초록이 매일 조금씩 달라. 스케치해 둘래.'], shower: ['smile', '비 오는 창, 그리기 좋아. 잠깐만 있다 가자.'], nightmkt: ['happy', '전구 불빛 번지는 거 봐. 이건 사진으로 안 담겨.'], watermelon: ['wink', '수박 단면 색 대비, 완벽해. 먹기 전에 한 장만 그릴게.'], firefly: ['smile', '어두운 데서 작은 빛. 이런 거 좋아해.'], vacation: ['think', '휴가 땐 바다 그리러 갈 거야. 파란색 물감 새로 샀어.'] },
    mona: { sleeve: ['flustered', '반팔… 처음엔 좀 어색했는데, 다들 입으니까 괜찮아요.'], aircon: ['worry', '저는 추위를 많이 타서… 담요 하나 챙겨 왔어요.'], rose: ['smile', '꽃집 사장님이 장미 한 송이 덤으로 주셨어요. 탕비실 컵에 꽂아 둘게요.'], bingsu: ['happy', '빙수… 혼자서는 다 못 먹어서 늘 못 시켰는데, 오늘은 시켜요.'], garden: ['happy', '어제보다 상추가 조금 컸어요. 매일 보니까 알 수 있어요.'], shower: ['smile', '비품실에 여분 우산 있어요. 이럴 때 쓰려고 모아 뒀어요.'], nightmkt: ['flustered', '사람 많은 데는 좀 무서웠는데… 같이 오니까 괜찮아요.'], watermelon: ['smile', '수박 껍질은 제가 정리할게요. 쓰레기 분리도요.'], firefly: ['happy', '반딧불이… 포스트잇에 그려 둘래요. 오늘 날짜도 같이.'], vacation: ['think', '휴가 신청서, 비품실에 넉넉히 뽑아 뒀어요. 필요하면 말해 주세요.'] },
  };
  // 관계마다 이벤트 끝에 붙는 한 줄(나레이션). 연애 표현은 연애 경로에만
  const REL_NOTE = {
    romance: ['(돌아오는 길, 손등이 한 번 스쳤다. 둘 다 모른 척했지만 걸음이 조금 느려졌다.)', '(오늘의 장면을 마음속 앨범에 한 장 더 끼워 넣었다.)', '(헤어질 때 「내일 봐요」가 평소보다 조금 길었다.)'],
    friendship: ['(별일 아닌 하루였는데, 같이 웃은 일이 하나 늘었다.)', '(단체 채팅방에 오늘 사진이 올라왔다. 다들 표정이 편했다.)', '(다음에도 이렇게 가볍게 모이자는 말이 자연스럽게 나왔다.)'],
    workplace: ['(일 이야기를 하지 않은 시간 덕분에, 내일 회의가 조금 편해질 것 같았다.)', '(서로의 업무 습관을 하나씩 더 알게 됐다. 그것도 협업이다.)', '(돌아와서 자리 정리를 했다. 내일 할 일이 선명했다.)'],
    team: ['(팀 사람들의 얼굴이 한 달 전보다 훨씬 익숙해졌다.)', '(혼자였다면 몰랐을 초여름이었다.)', '(오늘도 정규직 한 사람 몫을 해냈다.)'],
  };
  // 경로 장면 뒤, 관계별 짧은 여운(점수 없음)
  const AFTER = {
    romance: ['(돌아서는 뒷모습을 한 번 더 보게 됐다.)', '(대답을 듣고 나서야 숨을 쉬었다는 걸 알았다.)', '(오늘 일을 오래 기억할 것 같았다.)'],
    friendship: ['(괜히 웃음이 났다. 친구가 생긴다는 건 이런 거구나.)', '(부담 없는 대화가 하루를 가볍게 만들었다.)', '(다음엔 내가 먼저 말을 걸어 보기로 했다.)'],
    workplace: ['(믿고 맡길 수 있는 사람이 있다는 게 든든했다.)', '(일이 한 칸 앞으로 나아갔다.)', '(서로의 몫을 확인하고 각자 자리로 돌아갔다.)'],
    team: ['(팀의 일이 내 일처럼 느껴지기 시작했다.)', '(작은 성장이 하나 쌓였다.)', '(정규직의 하루가 또 하나 지나갔다.)'],
  };
  const eventOf = day => EVENTS.find(e => e.day === day) || null;
  return { PLACE, OUTSIDE, BGM, STAT_NAME, REL_STAT, REL_STAT_NAME, CAT_NAME, COMMON, EVENTS, SAY, REL_NOTE, AFTER, eventOf };
})();
if (typeof module === 'object' && module.exports) module.exports = S2X;
