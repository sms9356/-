// 본편 대본 — 프롤로그 · 출근길 돌발 이벤트 · 금요일 행사 · 공통 엔딩
// 문법:  # 장면id | 제목      @명령 인자      인물.표정: 대사      me: 내 대사      [이름]: 엑스트라      그 외는 해설
//        ? 질문  /  - 선택지 | 인물+호감도, item:아이템  /  ?end
'use strict';

STORY(`
# pro
@bgm calm
@title 프롤로그 | 4월 1일 목요일, 입사 첫날
@bg lobby day
@ill pro
4월 1일 목요일, 아침 8시 45분. 유리 건물이 아침 햇빛을 통째로 받아 내고 있다.
(면접 날에는 올려다볼 여유도 없었다. …오늘부터 여기가 내 회사다.)
@ill off
아침 8시 50분. 종합무역회사 지력상사 1층 로비.
(면접 때는 몰랐는데… 로고가 생각보다 크다. 심장도 생각보다 크게 뛴다.)
me: 좋아. 오늘부터 나도 직장인이다. 일단 사원증부터 받고…
@sfx pop
@show mok center
@emo mok !
mok.joy: 찾았다아! 오늘 입사하는 {name} 씨 맞죠? 맞죠!
@cg mok cg
mok.happy: 운영팀 목츄리예요! 신입 안내 담당! 지력상사에 온 걸 진심으로, 온몸으로 환영해요!
me: (첫 만남에 하이파이브를 요구하는 손이 날아왔다…)
@cg off
mok.wink: 자, 제일 중요한 것부터! 사원증이에요. 이게 있어야 게이트도 열리고, 밥도 나와요.
@ill idcard
(안내 데스크 위로 사원증이 건너왔다. 플라스틱 한 장인데 생각보다 묵직하다.)
@ill off
mok.happy: 목걸이 줄 색은 고를 수 있어요! 증명사진도요. 인사팀에 세 장 냈죠? 마음에 드는 걸로!
@idcard
@sfx chime
(사원증을 목에 걸고 게이트에 댔다. 「삑」. 초록 불이 들어오고 문이 열렸다.)
me: (…열렸다. 진짜 직원이다.)
mok.joy: 삑 소리 좋죠! 저는 아직도 들을 때마다 신나요! 그리고 이건 웰컴 키트! 안에 마카롱 들어 있어요. 제가 골랐어요, 헤헤.
@item macaron
@show mok left
@show itwo right
itwo.smile: 츄리 씨, 신입분 귀 아프시겠어요. 안녕하세요, 인사팀 이투입니다.
itwo.smile: 수습 기간은 딱 한 달이에요. 4월 30일 금요일이 우리 회사 창립기념일인데, 그날 수습 평가 결과가 나와요.
itwo.happy: 너무 긴장하진 마세요. 일보다 먼저… 사람을 많이 만나 보세요. 그게 제일 빨라요.
me: 사람을요?
itwo.smile: 네. 누구와 점심을 먹고, 누구와 퇴근하는지. 회사 생활은 결국 그거거든요.
@hide all
@bg elevator day wipe
@show byeong left
엘리베이터 안. 보라색 머리의 누군가가 벽에 기대어 폰을 보고 있다.
byeong.think: …신입? 구두 새 거네. 뒤꿈치 까질 텐데. 밴드 붙여.
me: 아, 네! 감사합니다. 저는 기획전략팀에…
byeong.proud: 마케팅팀 김병살. 이름으로 웃으면 삼진 아웃이야.
@sfx whoosh
@show ramu right
@act ramu jolt
ramu.surprise: 잠깐만요오! 같이 타요! …아, 죄송합니다! 발 밟았죠?!
me: 괜찮아요! (곰… 귀?)
ramu.happy: 영업팀 라무예요! 신입분이시구나! 저도 신입 때 이 엘리베이터에서 지부장님 구두 밟았어요. 우리 동기 같은 거네요!
byeong.smile: 그건 동기가 아니라 전과야.
@hide all
@bg office day wipe
5층 사무실. 창밖으로 도시가 한눈에 들어온다.
@show gpt center
@cut gpt meeting 지부장 지피티
gpt.smile: {name} 사원. 지력상사 지부장 지피티입니다. 입사를 환영합니다.
gpt.think: 기획전략팀장 자리가 비어 있어서, 당분간 팀장 일도 제가 겸합니다. 보고는 저한테 직접 하면 됩니다.
gpt.focus: 우리 지부 원칙은 하나입니다. 근거 있는 일, 그리고 정시 퇴근.
me: 정시 퇴근이요? (좋은 회사다…!)
gpt.think: …직원들은, 말입니다. 저는 예외입니다만.
@cut off
@show gpt left
@show meru right
@emo meru sparkle
meru.happy: 지부장님, 신입한테 첫날부터 무서운 얘기 하지 마세요! 안녕하세요, 기획전략팀 메루예요.
gpt.smile: 메루 사원이 회사를 한 바퀴 안내할 겁니다. 다녀오세요.
@hide gpt
@show meru center
@cut meru tablet 사수 메루
meru.wink: 오늘부터 내가 {name} 씨 사수! 모르는 건 뭐든 물어봐요. 아는 것도 물어봐요. 나 말하는 거 좋아하거든.
@cut off
@show meru right
@show singyu left
singyu.focus: 지나가다 한마디만. 재무팀 싱유예요. 법인카드 영수증은 당일 제출입니다. 하루 늦으면 반려, 이틀 늦으면… 저를 만나게 돼요.
meru.flustered: 싱유 선배 반려 도장은 전설이에요. 진짜 조심해요.
singyu.smile: 겁주려는 건 아니에요. 환영해요, {name} 씨.
@hide all
@bg server day wipe
@show quokka center
7층 전산실. 서버 불빛 사이로 고양이 귀가 까딱거린다.
quokka.happy: 오! 신입 계정 주인공이시다! IT팀 김쿼카예요. 노트북 세팅 끝났어요!
quokka.wink: 뭐가 안 되면 일단 껐다 켜 보시고, 그래도 안 되면 저를 부르세요. 저도 껐다 켜 볼게요.
@bg studio day wipe
@hide all
@show aryeon center
바로 옆 디자인실. 트윈테일의 디자이너가 모니터에서 눈을 떼지 않는다.
aryeon.think: …신입? 사원증 사진, 여백이 2밀리 틀어졌어. 누가 찍은 거야.
me: 아, 그건 제가 편의점 포토 부스에서…
aryeon.smile: 한아련. 디자인팀. 급한 거 아니면 메신저로 해. …사진은 내가 나중에 다시 맞춰 줄게.
@bg pantry day wipe
@fx steam
@hide all
5층 탕비실. 커피 머신 옆에 분홍 머리의 사원이 서 있다가, 눈이 마주치자 화들짝 놀란다.
@show mona center
@emo mona sweat
mona.flustered: 아, 안, 안녕하세요…! 총무팀 모나양입니다…!
@emo mona blush
그녀는 말 대신 포스트잇 한 장을 내 손에 쥐여 주고 총총 사라졌다.
@hide mona
(「환영합니다. 커피 머신은 왼쪽 버튼이에요. 오른쪽은 3년째 고장입니다. — 모나양」)
me: (…좋은 사람들인 것 같다. 전부 개성이 넘치긴 하지만.)
@fx steam off
@bg copy day wipe
@show meru center
meru.smile: 안내 계속할게요! 여긴 복사실. 종이가 걸리면 발로 차지 말고 모나양 씨를 불러요. 차면 더 걸려요. 경험담이에요.
@bg meeting day wipe
meru.think: 회의실은 예약제예요. 오후 3시쯤엔 주간 회의가 자주 열려요. 문 닫히는 소리가 유난히 크게 들리는 방이죠.
@hide all
@bg cafeteria day wipe
2층 구내식당. 점심 전인데 벌써 국 냄새가 계단까지 올라온다.
[영양사 선생님]: 새 얼굴이네! 사원증을 찍으면 식권이 빠져요. 수습 식권 열 장 넣어 놨으니까 굶지 말고 와요.
@show meru center
meru.joy: 수요일은 돈가스 데이! 그날은 11시 50분에 뛰어야 해요. 진짜로 뛰어요.
@bg rooftop day wipe
옥상 정원. 문을 열자 바람이 먼저 인사한다. 벤치 몇 개와 화분, 그 너머로 도시가 내려다보인다.
meru.happy: 여긴 모두의 쉼터! 도시락 들고 올라오는 사람도 많아요. 비 오는 날만 빼고요.
me: (바람이 좋다. …여기서 먹는 점심은 무슨 맛일까.)
meru.wink: 자, 이건 사수가 직접 만든 사내 안내도! 길을 잃으면 펴 봐요. 휴대폰 사원증 앱에도 넣어 놨어요.
@sfx page
@tour
@hide all
@bg chief day wipe
마지막 코스는 5층 맨 안쪽 지부장실. 책상 위에 결재판이 탑처럼 쌓여 있다.
@show gpt center
gpt.smile: 한 바퀴 돌았군요. 마지막으로 하나만.
gpt.proud: 점심시간과 퇴근 후의 시간은 온전히 {name} 사원의 것입니다. 누구와 보내든 자유입니다.
@emo gpt gloom
gpt.think: 다만 한 달 뒤 창립기념일 파티에서… 옆에 서 있을 사람 한 명쯤은 만들어 두는 게 좋을 겁니다. 경험담입니다.
@hide all
@fx sparkle
이렇게 지력상사에서의 한 달이 시작됐다.
평일에는 아침·점심·퇴근 전·퇴근 후 네 번, 주말에는 오전·오후·저녁 세 번 어디로 갈지 고른다. 점심은 구내식당이나 밖에서 먹을 수도 있고, 오후 3시에는 맡을 일을 하나 고른다. 화면 위 📒 수첩과 📅 달력에서 호감도와 일정을 확인하자.

# rnd1
@bgm tense
@title 출근길 돌발 상황 | 멈춰 버린 엘리베이터
@bg elevator day
@show singyu left
@show quokka right
출근길 엘리베이터. 5층 버튼이 깜빡이더니—
@fx shake
@fx dark red
@ill rnd1
층수 표시가 4와 5 사이에서 멈췄다. 비상등만 붉다.
@ill off
@emo quokka !
quokka.surprise: 어, 어어? 멈췄어요! 이건 제 담당이 아닌데! 엘리베이터는 시설팀인데!
singyu.focus: 침착하세요. 비상 호출까지 평균 대기 시간 7분. 그동안 산소는 충분합니다. 계산해 봤어요.
me: (계산을 했다고…?)
? 이 어색한 7분을 어떻게 보낼까?
- 비상벨을 누르고 침착하게 상황을 전한다 | singyu+2
@emo singyu shine
singyu.smile: 층수, 인원, 상태까지. 보고가 깔끔하네요. 재무팀으로 오실래요?
- "이것도 추억이죠" 하고 셋이 셀카를 찍는다 | quokka+2
quokka.joy: 좋아요! 제목은 '갇힌 자들'! 사내 게시판에 올려도 돼요?
singyu.flustered: 저는… 눈 감았으니까 다시 찍죠.
- 가방에서 젤리를 꺼내 나눠 준다 | quokka+1, singyu+1
quokka.happy: 헉, 비상식량! 생존 확률이 올라갔어요!
@emo singyu blush
singyu.happy: …하나만 더 받아도 될까요.
?end
@fx dark off
@sfx notify
엘리베이터가 덜컹, 다시 올라가기 시작했다. 지각은 면했다.

# rnd2
@bgm fun
@title 출근길 돌발 상황 | 커피 머신의 반란
@bg pantry day
@fx steam
@show mona left
@show meru right
탕비실에서 연기가 난다. 커피 머신이 커피 대신 뜨거운 물을 사방으로 뿜고 있다.
@fx shake
@emo mona nervous
mona.surprise: 오, 오른쪽 버튼을 누가 눌렀어요…! 3년째 고장인데…!
meru.flustered: 나야… 미안. 포스트잇이 떨어져 있었단 말이야!
? 어떻게 도울까?
- 재빨리 전원 플러그를 뽑는다 | mona+2
mona.happy: 가, 감사합니다…! 저는 무서워서 손이 안 갔어요.
- 행주를 들고 메루 선배와 같이 닦는다 | meru+2
meru.happy: 역시 내 후배! 사고는 같이 수습해야 정이 드는 법이지!
- "오늘의 메뉴: 온수" 라고 새 포스트잇을 써 붙인다 | mona+1, meru+1
meru.joy: 푸핫, 그거 좋다! 기획안에 유머 5점 추가!
mona.smile: …글씨, 예쁘네요. 그 메모는 떼지 말아야겠어요.
?end
@fx steam off
김이 걷히고 나니 탕비실 창문이 온통 뿌옇다. 커피 향은 하나도 안 난다.
아침부터 바닥을 닦았지만, 이상하게 기분은 나쁘지 않았다.

# rnd3
@bgm calm
@title 출근길 돌발 상황 | 월요일 주간 회의
@bg meeting day
@show gpt left
@show meru right
@fx focus
월요일 아침 주간 회의. 지부장님의 시선이 정확히 나에게 꽂혔다.
gpt.focus: {name} 사원. 지난주 경쟁사 신제품, 우리에게 주는 시사점이 뭐라고 봅니까.
@emo meru sweat
메루 선배가 지부장님 뒤에서 입 모양으로 뭔가를 필사적으로 알려 주고 있다. (가… 격…? 가래떡…?)
? 뭐라고 대답할까?
- "가격이 아니라 구독 모델로 붙어야 한다고 봅니다" | gpt+3
gpt.proud: 근거가 있군요. 좋습니다. 수요일까지 한 장으로 정리해 주세요.
me: (칭찬인지 일감인지 모르겠다…)
- 메루 선배의 입 모양을 그대로 읽는다: "가래떡입니다" | meru+3
gpt.surprise: …가래떡.
meru.joy: 푸흡… 죄, 죄송합니다 지부장님. 제가 '가격대'라고 했는데…!
gpt.smile: 분위기는 좋아졌군요. 다음.
- "아직 파악 중입니다. 오늘 안에 정리하겠습니다" | gpt+1, meru+1
gpt.smile: 모르는 걸 모른다고 하는 건 나쁘지 않습니다.
@emo meru shine
meru.wink: (잘했어. 점심 먹고 같이 보자.)
?end
회의는 정확히 29분 만에 끝났다. 지부장님 회의는 30분을 넘긴 적이 없다고 한다.

# rnd4
@bgm night
@title 출근길 돌발 상황 | 우산은 하나
@bg busstop day
@fx rain
회사 앞 횡단보도에서 갑자기 소나기가 쏟아졌다. 내 우산은 하나.
횡단보도 옆 버스 정류장 지붕이 이 근방의 유일한 처마다.
@show itwo left
@show aryeon right
@ill rnd4
왼쪽에는 서류 봉투를 끌어안은 이투 씨, 오른쪽에는 타블렛을 품에 넣은 아련 씨가 처마 밑에 서 있다.
@ill off
@emo aryeon gloom
aryeon.tired: …보지 마. 일기예보를 안 믿은 내 잘못이니까.
itwo.smile: 어머, {name} 씨. 우산 예쁘네요. 부럽다.
? 우산은 하나뿐인데…
- 이투 씨에게 씌워 준다 | itwo+3
@emo itwo shine
itwo.happy: 고마워요. 면담 기록에 '배려심 우수'라고 적어 둘게요. 진짜로요.
aryeon.pout: 흥. 난 뛰면 돼.
- 아련 씨에게 씌워 준다 | aryeon+3
@emo aryeon blush
aryeon.flustered: 뭐, 뭐야. 타블렛 때문에 받는 거야. 타블렛 때문에.
itwo.wink: 후훗, 저는 봉투가 방수라 괜찮아요. 두 분 잘 어울리네요.
- 우산을 둘에게 주고 나는 뛴다 | itwo+2, aryeon+2
itwo.surprise: 어머, 잠깐만요! …감기 걸리면 인사팀으로 와요. 쌍화탕 있어요.
@emo aryeon blush
aryeon.smile: …바보 아냐. 수건, 디자인실에 있으니까 들러.
?end
@fx rain off
9시 정각, 조금 젖은 채로 사원증을 찍었다.

# rnd5
@bgm fun
@title 출근길 돌발 상황 | 복사기와의 전쟁
@bg copy day
@show byeong left
@show mok right
복사기 앞에 두 사람이 무릎을 꿇고 있다. 팝업 행사 전단 500장이 안에 갇혔다고 한다.
byeong.tired: 행사가 한 시간 뒤야. 이 기계는 나한테 원한이 있어.
mok.surprise: 제가 '빨리빨리' 버튼을 세 번 눌러서 그런가 봐요…! 그런 버튼이 없었나?!
? 어떻게 할까?
- 옆 덮개를 열고 걸린 종이를 한 장씩 빼낸다 | byeong+3
byeong.proud: 오. 손이 침착하네. 신입, 오늘부터 복사기 담당 임명.
- 츄리 씨와 함께 2층 복사기로 뛰어간다 | mok+3
@hide byeong
@bg stairs day wipe
@show mok center
(엘리베이터를 기다릴 시간은 없다. 비상계단을 두 칸씩 뛰어 내려갔다.)
mok.joy: 달리기는 자신 있어요! 하나, 둘, 하나, 둘! 우리 호흡 완전 좋다!
- 쿼카에게 메신저를 보내고, 그동안 전단을 접는다 | byeong+1, mok+1, quokka+1
@emo mok shine
mok.happy: 오, 분업! 조직적이야!
byeong.smile: 일머리 있네.
?end
@bg copy day
전단 500장은 무사히 나왔다. 손끝에 토너가 묻었다.
@ill popup
(한 시간 뒤, 번화가 팝업 행사장. 병살 선배가 전단을 건네고, 츄리 씨가 사람들에게 손을 흔든다. 줄이 골목 끝까지 이어졌다.)
@ill off

# rnd6
@bgm tense
@title 출근길 돌발 상황 | 사라진 영수증
@bg office day
@show singyu left
@show ramu right
재무팀 앞. 라무 씨가 가방을 뒤집어 털고 있고, 싱유 씨가 팔짱을 끼고 서 있다.
singyu.focus: 어제 거래처 식대 영수증. 4만 2천 원. 당일 제출이 원칙이에요.
ramu.surprise: 분명히 텀블러 옆 주머니에 넣었는데요…! 꿀차가 새서 붙어 버렸나?!
? 끼어들까?
- 어제 같이 있었다고 증언하고 카드 내역 출력을 제안한다 | ramu+3
@emo ramu shine
ramu.happy: 맞아요! 카드 매출전표! {name} 씨 천재예요!
singyu.smile: …대체 증빙으로 인정합니다. 이번만이에요.
- 싱유 씨 편을 든다: "규정은 규정이니까요" | singyu+3, ramu-1
singyu.wink: 드물게 말이 통하는 분이네요.
@emo ramu gloom
ramu.think: 으으… 맞는 말이라 할 말이 없어요.
- 라무 씨 텀블러 밑을 들여다본다 | ramu+2, singyu+1
@sfx pop
@fx focus
ramu.surprise: 붙어 있었어어! 꿀에!
singyu.happy: 끈적이지만 유효합니다. 접수할게요.
?end
영수증 한 장에 아침이 다 갔다. 재무팀은 무서운 곳이다.

# rnd7
@bgm party
@title 출근길 돌발 상황 | 창립기념일 전날
@bg hall day
@ill rnd7
내일이 창립기념일. 대회의장은 리허설로 아수라장이다.
@ill off
@show mok lefter
@show mona left
@show quokka right
@show aryeon righter
mok.surprise: 풍선이 200개 모자라요! 누가 좀 불어 줘요!
@emo mona nervous
mona.worry: 며, 명패 순서가 섞였어요…
quokka.tired: 마이크에서 제 목소리가 헬륨 버전으로 나와요…
@emo aryeon steam
aryeon.angry: 현수막 자간. 누가 건드렸어. 자수해.
@ill rnd7b
(풍선 더미 속에서 츄리 씨와 모나양 씨가 풍선 끈 묶음을 들고 웃음을 터뜨렸다. 풍선에 파묻혀 얼굴만 보인다.)
@ill off
? 누구를 도울까?
- 츄리 씨와 풍선을 분다 | mok+3
mok.joy: 후우, 후우! 같이 하니까 두 배로 빨라요! 숨도 두 배로 차지만!
- 모나양과 명패를 맞춘다 | mona+3
@emo mona blush
mona.smile: 직급 순, 그다음 가나다순이에요. …옆에 있어 주셔서 든든해요.
- 쿼카와 마이크를 잡는다 | quokka+3
quokka.joy: 아, 아. 마이크 테스트. {name} 님 최고. 됐다, 정상 목소리!
- 아련 씨와 현수막을 다시 단다 | aryeon+3
@emo aryeon shine
aryeon.smile: 오른쪽 3밀리. …됐어. 눈이 있네, 신입.
?end
@fx confetti
머리 위에서 색종이 대포가 시험 삼아 한 발 터졌다. 리허설은 합격인 모양이다.
내일이면 한 달이 끝난다. 생각보다 빨랐다.

# fri1
@bgm fun
@title 4월 9일 금요일 | 신입 환영 회식
@bg pub night dip
@fx steam
금요일 저녁, 회사 앞 고깃집 '지글지글'. 지력상사 전 직원이 모였다.
불판마다 김이 오르고, 테이블마다 집게 소리가 난다.
@show gpt center
gpt.focus: 건배사는 짧게 하겠습니다. {name} 사원의 입사를 환영하며.
gpt.smile: '오늘도' 하면 '칼퇴' 해 주세요. 오늘도!
@ill fri1
[모두]: 칼퇴!
@ill off
@fx sparkle
@sfx fanfare
@hide gpt
@show byeong left
@show ramu right
byeong.focus: 집게 내려놔. 삼겹살은 한 번만 뒤집는 거야. 이건 마케팅이 아니라 과학이야.
ramu.happy: 저는 사이다로 건배할게요! 영업은 맨정신이 무기거든요!
@hide all
@ill fri1b
불판 앞에서 병살 선배가 집게를 잡았다. 라무 씨가 사이다 잔을 들고, 메루 선배는 쌈을 싸서 내 쪽으로 내민다.
(고기 굽는 소리, 웃음소리, 건배 소리. 입사 아흐레 만에 처음으로 「우리 회사」라는 말이 입에 붙는다.)
@ill off
(자리가 섞이기 시작했다. 누구 옆에 앉을까?)
@pick fri1 누구 옆자리에 앉을까?
@fx steam off
@bg busstop night dip
@bgm night
회식은 정확히 9시에 끝났다. 2차는 없다는 게 지력상사의 오랜 전통이라고 한다.
회사 앞 정류장. 전광판에 집 가는 버스가 「3분 후 도착」이라고 떴다. 막차 걱정이 없는 회식은 처음이다.
@ill fri1c
정류장 지붕 아래, 이투 씨와 싱유 씨가 오늘 회식비 얘기로 웃고 있다. 「1인당 2만 7천 원이요.」 「그 얘기 오늘만 세 번째예요.」
@ill off
(입사하고 아흐레. 이름과 얼굴이 이제야 겹쳐진다. 다음 주에는 누구를 더 알게 될까.)

# fri1_gpt
@show gpt center
@emo gpt gloom
gpt.think: 여기 앉습니까. 지부장 옆자리는 보통 다들 피하는데.
me: 고기는 지부장님 옆이 제일 잘 익던데요.
gpt.happy: 하하, 근거 있는 선택이군요. 이쪽이 화력이 좋긴 합니다. 많이 드세요.

# fri1_meru
@show meru center
meru.joy: 여기 여기! 내 옆 비워 놨지! 쌈은 내가 싸 줄게, 사수의 특권이야.
me: 선배, 마늘이 다섯 개 들어갔는데요.
@emo meru shine
meru.wink: 신입 환영의 맛이야. 아~ 해 봐요.

# fri1_singyu
@show singyu center
singyu.smile: 오늘 회식비는 1인당 2만 7천 원이에요. 예산 안이죠. …아, 직업병이네요.
@emo singyu blush
me: 그럼 한 점 더 먹어도 예산 안인가요?
singyu.happy: 후후. 세 점까지는 제가 승인할게요.

# fri1_byeong
@show byeong center
byeong.proud: 오, 내 옆? 그럼 고기 굽는 법 배워. 불판 가장자리가 예열 존이야.
me: 선배 거의 장인인데요.
byeong.joy: 그치? 이 맛에 회식 온다니까. 자, 이건 신입 몫.

# fri1_itwo
@show itwo center
itwo.smile: 일주일 어땠어요? 면담 아니니까 편하게 말해요.
me: 정신없었는데… 재밌었어요.
@emo itwo flower
itwo.happy: 그 말이면 됐어요. 자, 이 냉면 반 나눠요. 이 집은 이게 진짜예요.

# fri1_quokka
@show quokka center
quokka.happy: {name} 님! 여기 콘센트 자리예요, 명당! 폰 충전하면서 고기 먹을 수 있어요!
me: 회식 자리를 콘센트로 고르셨어요?
@emo quokka nervous
quokka.wink: 배터리 20퍼센트 밑으로 떨어지면 불안해서요. 자, 볶음밥은 제가 하트로 볶아 드릴게요.

# fri1_ramu
@show ramu center
ramu.happy: 와, 제 옆이에요? 사이다 한 잔 받으세요! 짠!
@if flag:arcA
ramu.wink: 그리고 이건 견적서 은인한테 드리는 한 잔이에요. 조용히 말해 준 값이에요, 헤헤.
@endif
@if flag:arcC
ramu.think: …저 그날 경위서 썼어요. 처음 써 봤어요. 근데 쓰고 나니까 0은 안 잊어버리겠더라고요.
@endif
me: 라무 씨는 진짜 한 잔도 안 마셔요?
@emo ramu blush
ramu.wink: 비밀인데요, 한 잔 마시면 잠들어요. 곰이라 겨울잠 자나 봐요, 헤헤.

# fri1_mok
@show mok center
@wear mok partyhat
(회식 자리에 고깔모자를 쓰고 온 사람은 그녀뿐이다.)
mok.joy: 꺄, 제 옆! 우리 테이블이 제일 시끄러울 예정이에요! 각오됐죠?
me: 이미 제일 시끄러운 것 같은데요.
@emo mok shine
mok.happy: 그럼 목표 달성! 자, 건배사 하나씩 돌려요! {name} 씨부터!

# fri1_aryeon
@show aryeon center
aryeon.think: …왜 여기 앉아. 구석인데.
me: 조용해서요.
@emo aryeon blush
aryeon.smile: …그래. 조용한 건 좋지. 된장찌개, 덜어 줄게. 흘리지 마.

# fri1_mona
@show mona center
@emo mona nervous
mona.surprise: 저, 저 옆에요…? 여긴 수저통 자리인데…
me: 수저 놓는 거 도와드리려고요.
@emo mona blush
mona.smile: …감사해요. 사실 혼자 하면 스무 번 왔다 갔다 해야 하거든요.

# fri2
@bgm party
@title 4월 23일 금요일 | 한강 야유회
@bg river eve dip
@dress sport
@fx leaves
@ill fri2
금요일 오후 4시, 조기 퇴근. 한강공원 잔디밭에 지력상사 돗자리가 깔렸다.
직원들은 남색 줄이 들어간 회사 체육복으로 갈아입었다. 지부장님만 정장에 구두 그대로다.
@ill off
운영팀이 흰 머리띠를 한 묶음 풀었다. 지부장님은 머리띠 대신 수건을 목에 둘렀다.
@show mok center
@wear mok headband
@emo mok fire
mok.joy: 지금부터 제1회 지력상사 2인 3각 대회를 시작합니다! 우승 상품은 지부장님 법인카드로 먹는 치킨!
@show mok left
@show gpt right
@wear gpt towel
gpt.worry: 그건 결재한 기억이 없습니다만.
mok.wink: 방금 구두로 결재하셨어요!
@hide all
@ill fri2b
출발선. 츄리 씨가 확성기를 들었고, 지부장님은 누구보다 진지한 얼굴로 발목 리본을 확인하고 있다.
mok.joy: 제자리에, 준비— 꺄, 지부장님 벌써 출발하시면 안 돼요!
@ill off
(발을 묶을 짝을 정해야 한다. 누구와 뛸까?)
@pick fri2 누구와 2인 3각을 할까?
@fx leaves off
@bg river night
@fx firefly
@bgm night
@ill fri2c
해 질 녘 돗자리. 치킨 상자가 열리고, 캔 부딪히는 소리가 잔디밭에 퍼졌다. 노을이 체육복 남색 줄무늬를 주황색으로 물들인다.
@ill off
해가 지고, 다리에 불이 하나둘 켜졌다. 치킨은 결국 지부장님이 샀다.
(다음 주 금요일이면 창립기념일. 내 옆에 서 있을 사람은… 누구일까.)

# fri2_gpt
@show gpt center
@wear gpt towel
gpt.focus: 보폭 70센티, 박자는 초당 2회. 왼발부터 갑니다.
me: 지부장님, 달리기도 기획하세요?
@sfx fanfare
@wear gpt off
@wear gpt medal
gpt.happy: 하하. 결과는… 2등이군요. 변수는 제 구두였습니다. 다음엔 운동화부터 결재해 두겠습니다.
(은메달은 초콜릿이었다. 지부장님은 그것도 정확히 반으로 나눠 줬다.)

# fri2_meru
@show meru center
@wear meru headband
meru.joy: 하나 둘, 하나 둘! 꺄, 넘어진다!
@fx shake
me: 선배, 괜찮아요?!
meru.flustered: …잡아 줬네. 고마워. 어, 손은 이제 놔도 되는데… 아냐, 결승선까지만 잡고 있자.

# fri2_singyu
@show singyu cafe
singyu.think: 우리 둘의 다리 길이 차이는 4센티. 제가 반 박자 늦게 딛으면 맞아요.
me: 진짜 맞네요…!
@emo singyu sweat
singyu.happy: 숫자는 거짓말을 안 하거든요. …숨이 차는 건 계산에 없었지만요.

# fri2_byeong
@show byeong center
@wear byeong headband
byeong.proud: 전략은 하나야. 출발 신호에 제일 먼저 튀어 나간다. 끝.
me: 그게 전략이에요?
@sfx fanfare
@wear byeong medal
byeong.joy: 1등! 봤지? 고민은 결승선 지나고 하는 거야. 하이파이브.

# fri2_itwo
@show itwo center
@wear itwo headband
itwo.smile: 천천히 가요. 호흡 맞추는 게 먼저니까. 들이쉬고, 왼발.
me: 이투 씨랑 뛰니까 마음이 편하네요.
@emo itwo blush
itwo.wink: 후훗, 그거 2인 3각 얘기 맞죠? …저도 그래요.

# fri2_quokka
@show quokka center
@wear quokka headband
@emo quokka fire
quokka.focus: 이건 협동 퀘스트예요. 제가 탱커, {name} 님이 딜러. 가요!
me: 역할이 왜 필요한지는 모르겠지만 갑시다!
quokka.joy: 클리어! 보상은 치킨! 파티 플레이 최고!

# fri2_ramu
@show ramu center
@wear ramu headband
ramu.happy: 제가 박자 셀게요! 꿀, 단지, 꿀, 단지!
me: 구호가 왜 그거예요?
@emo ramu music
ramu.wink: 힘이 나잖아요! 봐요, 우리가 제일 빨라요! 꿀, 단지!

# fri2_mok
@show mok center
@wear mok headband
mok.joy: 주최자가 뛰면 반칙인가? 몰라, 뛸래요! {name} 씨 발목 주세요!
me: 끈을 리본으로 묶으셨는데요.
@emo mok shine
mok.happy: 예쁘잖아요! 우승하면 이 리본, 기념으로 가져요!

# fri2_aryeon
@show aryeon center
aryeon.proud: 난 안 뛰어. 스케치하러 온 거야.
me: 그럼 저 혼자 한 발로 뛰어야 하는데요.
aryeon.smile: …하. 한 번만이야. 넘어지면 네 책임이고. …박자는 내가 맞출게.
@wear aryeon headband
(머리띠는 받자마자 맸다. 좌우 길이를 재느라 출발이 10초 늦었다.)

# fri2_mona
@show mona center
@wear mona headband
mona.worry: 저, 저는 느려서 폐가 될 텐데요…
me: 꼴찌 해도 돼요. 같이 뛰는 게 목적이니까.
mona.happy: …꼴찌인데, 이렇게 웃어 본 건 처음이에요. 한 번 더 뛰어도 돼요?

# fin
@bgm party
@title 4월 30일 금요일 | 창립기념일
@bg hall night dip
@dress party
지력상사 창립 20주년 기념 파티. 한 달 전에는 이름도 몰랐던 사람들이, 이제는 손을 흔들어 준다.
천장에는 풍선이 빼곡하다. 어제 모자란다던 200개까지 전부.
@ill fin2
gpt.smile: 지력상사 스무 번째 생일입니다. 건배사는 짧게. 「오늘도」 하면 「칼퇴」—아니, 오늘은 「함께」로 하죠. 오늘도!
[모두]: 함께!
@ill off
@show gpt center
@wear gpt corsage
gpt.focus: 마지막 순서입니다. 수습사원 {name}의 평가 결과를 발표하겠습니다.
@fx spot
(…심장이 입사 첫날보다 더 크게 뛴다.)
@grade
gpt.proud: 그리고 동료 평가. 전원 동의로—
@fx spot off
@sfx stamp
@fx flash
@fx sparkle
@fx confetti
gpt.happy: 합격입니다. 정규직 전환을 축하합니다.
[모두]: 축하해요!
@sfx fanfare
@show mok right
@wear mok partyhat
츄리 씨가 달려와 내 머리에 고깔모자를 씌웠다. 본인 머리에는 이미 하나 얹혀 있다.
@ill fin3
3단 케이크가 등장했다. 츄리 씨가 자랑스럽게 받쳐 들고, 라무 씨가 박수를 치고, 쿼카 씨는 휴대폰으로 그 장면을 찍는다.
@ill off
gpt.smile: 케이크 커팅은 오늘의 주인공이 맡아 주시죠. …그리고 전원, 앞으로 나오세요. 오늘 사진에는 한 명도 빠지면 안 됩니다.
@ill cake_all
@fx confetti
무대 앞 긴 테이블. 열 명이 나를 가운데 두고 나란히 섰다. 칼자루를 쥔 손 위로 박수 소리가 쏟아진다.
meru.joy: 하나, 둘, 셋 하면 자르는 거야! 하나, 둘—
[모두]: 셋!
@sfx fanfare
칼끝이 첫 번째 단을 가르자, 뒷줄에서 누군가 브이를 그리며 「찰칵!」 하고 외쳤다.
mok.joy: 베스트 컷 나왔어요! 이건 내일 로비 게시판 1번 자리예요!
(한 달 전 로비에서 처음 찍은 단체 사진. 그때는 긴장해서 웃는 얼굴이 굳어 있었는데, 오늘은 저절로 웃음이 난다.)
@ill off
@hide all
@fx confetti off
@bg rooftop night dip
@bgm love
@fx fireworks
파티의 마지막은 옥상 불꽃놀이. 사람들이 삼삼오오 난간으로 모여든다.
(한 달 동안 점심을 먹고, 같이 퇴근한 사람들. 그중에서도, 지금 제일 먼저 떠오르는 얼굴은…)
@finale

# end_normal
@bg rooftop night
@dress party
@fx fireworks
@fx boom
@ill fin
난간에 기대자, 양옆으로 하나둘 사람들이 와서 섰다.
@show meru left
@wear meru corsage
@show mok right
@wear mok corsage
meru.happy: 여기 있었네! 혼자 폼 잡고 있으면 안 되지, 정규직!
mok.joy: 다 같이 사진 찍어요! 하나, 둘, 지력!
@hide all
@ill off
@cg group
@fx confetti
@fx boom
나까지 열한 명의 얼굴이 웃고 있다. 입사 첫 주에 로비에서 찍었던 단체 사진과 똑같은 순서로.
(셔터 소리에 맞춰 색종이가 터졌다. 로비 게시판의 첫 단체 사진 옆에, 오늘 사진이 나란히 걸릴 것이다.)
(특별한 한 사람은 아직 없지만, 특별한 열 명이 생겼다.)
(…다음 한 달에는, 조금 더 용기를 내 봐도 좋겠다.)
@fx hearts
— 엔딩: 모두의 동료 —
`);
