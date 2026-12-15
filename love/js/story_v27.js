// v2.7 대본 — 0일차 면접 프롤로그 · 업무 시작 전 아침 이야기
// 문법은 story_main.js 와 같다
'use strict';

STORY(`
# pro0
@bgm tense
@title 프롤로그 0 | 3월 18일 목요일, 최종 면접
@bg lobby day
3월 18일 목요일, 오후 2시 50분. 종합무역회사 지력상사 1층 로비.
(최종 면접. 넥타이를 세 번 고쳐 맸다. 엘리베이터 거울 속의 나는 아직도 조금 삐뚤다.)
@sfx pop
@show mok center
mok.joy: 최종 면접 보러 오셨죠? 대기실은 이쪽이에요! 긴장되면 사탕 하나 드세요, 딸기맛이에요!
me: 아, 감사합니다…! (사탕 포장지가 손 떨림 때문에 잘 안 뜯긴다.)
mok.wink: 괜찮아요. 오늘 면접관님들, 생각보다 안 무서워요. …한 분 빼고요. 농담이에요!
@hide all
@bg meeting day wipe
@sfx stamp
똑똑. 「네, 들어오세요.」
@ill interview
문을 열자 긴 책상 너머에 두 사람이 앉아 있었다. 이력서를 든 안경 쓴 남자, 그리고 클립보드를 든 단발머리 여자.
(의자에 앉았다. 등받이에 등을 붙여야 하나, 떼야 하나. 그것부터 모르겠다.)
@ill off
@show gpt left
@show itwo right
itwo.smile: 안녕하세요, 인사팀 이투예요. 편하게 앉으세요. 이쪽은 우리 지부의 지부장님이세요.
gpt.think: 지부장 지피티입니다. 이력서는 다 읽었습니다. 세 번요.
me: (세 번이나…?) 안녕하십니까! 지원자 {name}입니다. 잘 부탁드립니다!
itwo.happy: 목소리 좋네요. 그럼 첫 번째 질문이에요. 지력상사에 지원한 이유가 뭔가요?
? 지원 동기를 어떻게 말할까?
- "무역으로 사람과 사람을 잇는 일을 하고 싶었습니다." | gpt+3
gpt.smile: …교과서 같은 답이군요. 그런데 눈은 진심입니다. 메모해 두겠습니다.
- "사람이 좋은 회사라고 들었습니다." | itwo+3
@emo itwo blush
itwo.flustered: 어머, 그런 소문이 났어요? …그 소문, 지켜야겠네요.
- "솔직히… 정시 퇴근한다는 말에 끌렸습니다." | gpt+2, itwo+1
gpt.surprise: …솔직하군요. 정시 퇴근은 이 지부의 원칙입니다. 근거 있는 지원 동기입니다.
itwo.smile: 후훗, 지부장님이 웃으셨어요. 드문 일이에요.
?end
@fx focus
gpt.focus: 다음 질문입니다. 입사 첫 주에 상사가 서로 다른 지시를 두 개 내렸습니다. 어떻게 하겠습니까?
? 어떻게 대답할까?
- "두 분께 우선순위를 여쭤보고, 근거를 남기겠습니다." | gpt+3
@emo gpt shine
gpt.proud: 근거를 남긴다. 좋습니다. 그 말을 듣고 싶었습니다.
- "일단 둘 다 해 보겠습니다. 밤을 새워서라도요!" | itwo+1
itwo.think: 열정은 좋아요. 그런데 우리 회사는 밤새우는 사람을 칭찬하지 않아요. …걱정은 하죠.
gpt.think: 정시 퇴근이 원칙이라고 했을 텐데요.
- "동료들에게 먼저 물어보겠습니다. 혼자 정하지 않겠습니다." | itwo+3
itwo.happy: 동료에게 묻는다. 인사팀이 제일 좋아하는 대답이에요.
?end
itwo.smile: 마지막 질문이에요. 지력상사에서 한 달 뒤, 어떤 사람이 되어 있고 싶어요?
me: (한 달 뒤… 수습이 끝나는 날.)
? 마지막 대답
- "누구와 점심을 먹어도 어색하지 않은 사람이요." | itwo+2, gpt+1
itwo.flustered: …그거, 제가 신입 때 수첩에 적었던 말이랑 똑같아요.
- "일 잘하는 신입이요. 첫 결재를 한 번에 받고 싶습니다." | gpt+3
gpt.smile: 한 번에는 어렵습니다. 저도 세 번 반려당했습니다. …그래도 목표는 좋습니다.
- "아직 모르겠습니다. 그래서 여기서 찾고 싶습니다." | gpt+2, itwo+2
gpt.think: …모른다고 말하는 지원자는 처음입니다.
itwo.happy: 정직한 대답이에요. 저는 그런 대답이 좋아요.
?end
gpt.smile: 수고했습니다. 결과는 인사팀에서 연락드릴 겁니다.
itwo.wink: 문 닫고 나가실 때 손잡이가 좀 뻑뻑해요. 그것까지가 면접이에요. …농담이에요.
@hide all
@bg lobby day wipe
@bgm calm
(면접장을 나오자 다리에 힘이 쭉 빠졌다. 로비 창으로 들어오는 볕이 따뜻하다.)
(사탕을 그제야 입에 넣었다. 딸기맛이다. …붙든 떨어지든, 오늘 하루는 잘 버텼다.)
@hide all
@bg home night dip
3월 19일 금요일, 저녁 7시. 휴대폰이 울렸다.
@phone open itwo
@msg itwo 안녕하세요, {name} 님. 지력상사 인사팀 이투입니다.
@msg itwo 최종 합격을 진심으로 축하드려요! 🎉
@msg itwo 첫 출근은 4월 1일 목요일 오전 9시예요. 1층 로비에서 기다릴게요.
@msg itwo P.S. 면접 때 그 대답, 지부장님이 회의 끝나고 한 번 더 읽어 보셨어요. 비밀이에요.
@msg me 감사합니다! 열심히 하겠습니다!!
@phone close
@fx sakura
@sfx fanfare
(합격이다. 이불 위에서 세 번 굴렀다. …4월 1일, 지력상사 사원 {name}.)
@fx sakura off

# brief1 | 아침 9시의 작은 회의
@bg office day
@ill brief
오전 9시. 사무실 한가운데 둥근 스탠딩 테이블에 사람들이 모였다. 하루를 여는 5분 회의다.
@ill off
@show gpt left
@show meru right
gpt.think: 오늘 할 일은 세 가지입니다. 거래처 회신, 주간 보고, 그리고… 점심 메뉴 결정.
meru.joy: 마지막 게 제일 어려운 거 아시죠? 후배님, 오늘 점심 뭐 먹고 싶어요?
? 점심 메뉴 추천
- "제육볶음이요. 구내식당 오늘 메뉴예요." | gpt+2
gpt.smile: 근거 있는 추천이군요. 구내식당으로 하죠. 이동 시간 0분입니다.
- "선배님이 고르시는 걸로요!" | meru+2
meru.happy: 오, 사수 믿어 주는 후배! 그럼 오늘은 칼국수!
- "회의를 5분 안에 끝내면 그 5분으로 커피를 마시죠." | gpt+1, meru+1
gpt.think: …회의 시간을 줄이자는 제안이군요. 채택합니다.
meru.wink: 후배님, 지부장님 다루는 법을 벌써 알아 버렸네?
?end

# brief2 | 영수증 한 장의 행방
@bg office day
@show singyu left
@show ramu right
오전 9시. 재무팀 자리 앞에서 라무가 두 손을 모으고 서 있다.
ramu.think: 싱유 씨… 어제 거래처 미팅 영수증이요, 주머니에서 빨래가 됐어요…
singyu.think: 빨래요. …세제 향은 경비 처리가 안 돼요.
ramu.surprise: {name} 씨! 도와줘요! 이거 어떻게 해요?
? 어떻게 도울까?
- "카드사 앱에서 사용 내역을 뽑으면 돼요." | singyu+2, ramu+1
singyu.smile: 정답이에요. 신입이 저보다 먼저 말했네요. 기록해 둘게요.
- "영수증을 다리미로 펴 볼까요?" | ramu+2
ramu.happy: 아하하! 해 볼래요! 혹시 살아날지도 몰라요!
singyu.tired: …살아나면 저한테도 알려 주세요. 과학의 영역이에요.
?end

# brief3 | 인사팀 공지 사항
@bg office day
@show itwo left
@show mona right
오전 9시. 이투가 게시판에 공지를 붙이고, 모나양이 옆에서 압정을 건넨다.
itwo.smile: 다음 주 건강검전 안내예요. …아, 오타네요. 건강검진.
mona.flustered: 저, 제가 포스트잇으로 고쳐 둘게요…! 「진」 한 글자만…
itwo.happy: {name} 씨, 수습 기간에도 건강검진은 꼭 받아요. 몸이 재산이에요.
? 뭐라고 할까?
- "모나양 씨 포스트잇 글씨, 엄청 예쁘네요." | mona+2
mona.flustered: 그, 그런 말 처음 들어요… 오늘 하루 종일 힘낼 수 있을 것 같아요.
- "이투 씨도 요즘 피곤해 보여요. 검진 꼭 받으세요." | itwo+2
itwo.flustered: …들켰네요. 인사팀이 인사받으니까 이상하게 좋네요.
?end

# brief4 | 카피냐 디자인이냐
@bg office day
@show byeong left
@show aryeon right
오전 9시. 모니터 하나를 사이에 두고 두 사람이 팔짱을 끼고 있다.
byeong.think: 카피가 길어야 뜻이 산다니까.
aryeon.tired: 카피가 길면 그림이 죽어. …신입, 너가 봐. 둘 중에 뭐가 나아?
? 어느 편을 들까?
- "카피를 반으로 줄이고, 줄인 반을 그림으로 보여 주면요?" | byeong+1, aryeon+1
byeong.proud: …둘 다 사는 방법이네. 너 회의 체질이다.
aryeon.smile: 흥. 나쁘지 않아. 반만 맞았어. 그게 칭찬이야.
- "그림이 먼저 눈에 들어와요." | aryeon+2
aryeon.flustered: 당연하지. …그래도 그렇게 말해 주니까 기분은 좋네.
- "카피가 마음에 남아요." | byeong+2
byeong.smile: 봤지? 신입도 안다니까. 오늘 커피는 내가 쏜다.
?end

# brief5 | 아침의 업데이트
@bg office day
@show quokka left
@show mok right
오전 9시. 사무실 컴퓨터 절반이 동시에 「업데이트 중」 화면이 됐다.
quokka.worry: 으앗, 자동 업데이트가… 10분만 기다려 주세요! 제가 서버실에서 막아 볼게요!
mok.joy: 그럼 10분 동안 행사 풍선 불기 시간! {name} 씨, 같이 불어요!
? 10분 동안 뭘 할까?
- "쿼카 씨 따라가서 서버실을 돕는다" | quokka+2
quokka.joy: 헉, 파티원 합류! 케이블 좀 잡아 주세요! …업데이트 막았어요!
- "추리 씨랑 풍선을 분다" | mok+2
mok.happy: 하나, 둘, 셋! …{name} 씨 풍선이 제일 커요! 폐활량 인정!
?end

# brief6 | 커피 머신 앞 줄
@bg pantry day
@show meru left
@show mona right
오전 9시. 탕비실 커피 머신 앞에 줄이 길다. 맨 앞에서 모나양이 머신과 씨름 중이다.
mona.worry: 저, 원두 통이 비어서… 채우고 있었는데 뚜껑이 안 닫혀요…
meru.happy: 이건 요령이 있어요. 왼쪽부터 꾹! …어, 안 되네?
? 어떻게 할까?
- "제가 뚜껑을 잡고 있을게요." | mona+2
mona.happy: 가, 감사합니다…! 딸깍, 닫혔어요!
- "선배님, 오늘은 로비 카페 가요! 제가 살게요." | meru+2
meru.joy: 오, 후배님이 쏜다고? 모나양 씨도 같이 가요!
?end

# brief7 | 숫자 하나
@bg office day
@show gpt left
@show singyu right
오전 9시. 지부장 자리 앞에서 싱유가 서류 한 장을 내민다.
singyu.think: 지부장님, 지난달 비품비가 예산보다 3천 원 넘었어요.
gpt.think: 3천 원. …원인은 무엇입니까.
singyu.smile: 탕비실 포스트잇이요. 반려할까요?
? 뭐라고 거들까?
- "포스트잇 덕분에 다들 메모를 잘 남겨요. 효과가 있어요." | gpt+1, singyu+1
gpt.smile: 근거 있는 지출이군요. 승인합니다.
singyu.wink: 승인 사유, 「신입 의견」이라고 적어 둘게요.
- "다음 달엔 제가 비품 재고를 같이 챙길게요." | gpt+2
gpt.proud: 좋습니다. 업무를 스스로 찾는 사원이군요.
?end

# brief8 | 아침 간식 대작전
@bg office day
@show ramu left
@show mok right
오전 9시. 영업팀 책상 위에 빵 봉지가 산처럼 쌓여 있다.
ramu.happy: 오늘 아침에 빵집 마감 할인 빵을 샀어요! 팀마다 나눠 줄 거예요!
mok.joy: 그럼 제가 배달 담당! {name} 씨는 어느 층 맡을래요?
? 어디를 맡을까?
- "7층이요. 디자인실이랑 전산실." | mok+1, ramu+1
mok.happy: 좋아요! 아련 씨는 소보로, 쿼카 씨는 크림빵이에요!
- "제가 하나 먼저 먹어 봐도 돼요?" | ramu+2
ramu.happy: 당연하죠! 맛 검수 담당 임명! 어때요?
?end
`);
