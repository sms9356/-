// 8차 대본 — 수습 과제 「사내 소식지」(main1~4, 달력에 적힌 날 아침) · 돌발 상황(sud1~8, 평일 점심·퇴근 전에 가끔)
'use strict';

STORY(`
# main1
@bgm calm
@title 4월 5일 월요일 | 수습 과제
@bg meeting day
@show gpt left
@show itwo right
월요일 아침, 회의실. 지부장님과 이투 씨가 나란히 앉아 있다. 테이블 위에 서류 한 장.
gpt.focus: {name} 사원. 수습 과제를 드리겠습니다. 창립 20주년 기념 사내 소식지, 「지력 위클리」 창간호입니다.
itwo.smile: 매년 수습사원한테 하나씩 과제를 주는데요, 올해는 제가 이걸 추천했어요. 사람을 만나는 과제거든요.
gpt.think: 발행일은 4월 26일 월요일. 창립기념일 나흘 전입니다. 분량은 자유, 단 근거 있게.
me: 소식지라면… 뭘 실어야 할까요?
? 어떤 코너를 메인으로 할까?
- "「퇴근 후의 얼굴」 — 동료들의 취미를 취재할게요" | itwo+3, flag:news_hobby
@emo itwo shine
itwo.happy: 좋아요. 회사에서는 다들 한 가지 얼굴만 보여 주잖아요. 나머지 얼굴을 찾아 주세요.
gpt.smile: 퇴근 후라. 제 원칙과도 맞는군요. 단, 저는 취재 대상에서 빼 주세요.
- "「업무 꿀팁」 — 선배들의 노하우를 모을게요" | gpt+3, flag:news_work
gpt.proud: 실용적이군요. 열 너비 맞추는 법은 제가 기고하죠.
itwo.smile: 후훗, 그럼 사람 얘기는 사이사이에 넣어 주세요. 그래야 읽혀요.
- "「회사 근처 맛집 지도」 — 점심 고민을 해결할게요" | mok+3, flag:news_food
@show mok righter
@emo mok sparkle
mok.joy: 맛집이요?! 제 핀 312개 다 드릴게요! 공동 기자로 이름 올려 주세요!
gpt.think: …추리 사원은 언제부터 거기 있었습니까.
?end
@hide all
@show itwo center
itwo.smile: 어떤 코너든, 결국 사람 이야기가 들어가야 해요. 퇴근 후에 동료들을 만나 보세요. 회사에서는 안 하는 이야기를 들을 수 있을 거예요.
itwo.wink: 동료들의 취미를 알게 되면 📒 수첩에 적어 두세요. 그게 다 취재 기록이에요.
(수습 평가는 업무 점수와 취재 기록으로 매겨진다고 했다. 일찍 출근하고, 가끔 남고, 퇴근 후에는 사람을 만나자.)
@work 1

# main2
@bgm fun
@title 4월 12일 월요일 | 1차 점검
@bg office day
@show meru left
@show quokka right
사무실. 소식지 초안을 띄운 모니터 앞에 메루 선배와 쿼카 씨가 붙어 앉았다.
meru.think: 음… 후배님, 초안 좋은데? 근데 하나만. 제목이 너무 얌전해.
quokka.focus: 저는 사내망 게시 담당이에요. 근데 파일이 80메가예요… 사진 원본을 그대로 넣으셨죠?
me: (둘 다 맞는 말이다.)
? 무엇부터 고칠까?
- 메루 선배와 제목 회의를 한다 | meru+3
meru.joy: 좋아! 후보 열 개 뽑자! 「지력 위클리: 퇴근이 기다려지는 회사」 어때?
meru.wink: …지부장님이 보면 감동해서 울 거야.
- 쿼카 씨와 사진 용량부터 줄인다 | quokka+3
quokka.happy: 압축하니까 4메가! 이제 사내망에 올라가요. {name} 님, 일머리 있다!
- 둘 다 점심 먹고 하자고 한다 | meru+1, quokka+1
meru.happy: 역시 우리 후배님, 사람 다루는 법을 알아!
quokka.joy: 점심 먹으면 압축률이 올라가요. 과학이에요.
?end
@hide all
@show gpt center
gpt.think: 진행 상황 들었습니다. 절반 왔군요.
gpt.smile: 하나 조언하자면, 소식지는 쓰는 사람이 즐거워야 읽는 사람도 즐겁습니다. …라고 7년 전 제 사수가 말했습니다.
@work 1

# main3
@bgm calm
@title 4월 20일 화요일 | 디자인 회의
@bg studio day
@show aryeon left
@show mok right
디자인실. 표지 시안 두 장을 두고 아련 씨와 추리 씨가 팽팽하게 맞서 있다.
aryeon.think: 흰 바탕에 제목 하나. 여백이 말하게 해야 돼. 그게 20주년의 품격이야.
mok.surprise: 에이, 축제잖아요! 풍선, 색종이, 다 같이 웃는 사진! 보는 순간 신나야죠!
@emo aryeon steam
@emo mok fire
aryeon.proud: 신입. 네가 정해. 편집장이잖아.
? 표지는?
- 아련 씨의 여백 있는 표지 | aryeon+3, mok-1
@emo aryeon shine
aryeon.smile: …역시 눈이 있어. 여백은 비어 있는 게 아니라 숨 쉴 자리야.
mok.worry: 으으… 그럼 뒤표지는 제 거로 해 주세요… 풍선 하나만…
- 추리 씨의 축제 표지 | mok+3, aryeon-1
@fx confetti
mok.joy: 꺄! 편집장님 최고! 풍선 200개 그려 넣을게요!
aryeon.tired: …200개는 내가 막는다. 50개까지만.
- 반반: 앞은 여백, 펼치면 축제 | aryeon+2, mok+2
@emo aryeon blush
aryeon.think: …펼치면 터지는 구조. 생각 못 했다. 나쁘지 않아.
mok.happy: 펼치는 순간 짠! 행사 기획이랑 똑같다! 좋아요!
@fx confetti off
?end
@hide all
@show mona center
@emo mona nervous
mona.worry: 저, 저기… 인쇄소에 넘길 부수 정해야 해서요… 전 직원 수만큼, 그리고…
mona.smile: …한 부 더 해도 될까요? 「결재」한테 보여 주려고요. 고양이요.
@work 1

# main4
@bgm party
@title 4월 26일 월요일 | 「지력 위클리」 창간
@bg lobby day
@ill news
아침 9시, 1층 로비. 갓 인쇄된 소식지가 안내 데스크 위에 쌓여 있다.
(종이 냄새가 아직 따뜻하다. 표지에 적힌 「편집: {name}」이라는 글자가 낯설고, 좋다.)
@ill off
(맨 위 한 부를 집어 들었다. 내가 만든 첫 소식지다.)
@weekly
@show ramu left
@show byeong right
ramu.joy: 와, 나왔다! 제가 거래처에도 돌릴게요! 우리 회사 이렇게 재밌는 회사라고!
byeong.think: …카피 몇 개는 내가 썼으면 더 좋았겠지만. 제목은 인정. 잘 뽑았어.
@hide all
@show singyu left
@show itwo right
singyu.focus: 인쇄비, 예산 대비 98퍼센트 집행. 2퍼센트 남았네요. 완벽해요.
singyu.smile: …그리고 제 페이지, 세 번 읽었어요. 피아노 얘기는 빼 달라고 했던 거 같은데.
itwo.happy: 사람들이 로비에서 서서 읽고 있어요. 소식지 들고 웃는 사람, 처음 봐요.
@hide all
@show gpt center
gpt.focus: {name} 사원.
gpt.think: 창간호를 처음부터 끝까지 읽었습니다. 근거, 충분합니다.
@emo gpt shine
gpt.proud: …수습 과제, 통과입니다. 정식 평가는 금요일입니다만, 이건 제 개인적인 결재입니다.
@sfx stamp
@fx flash
@fx sparkle
(지부장님이 소식지 귀퉁이에 작은 도장을 찍어 내밀었다. 「승인」.)
@work 2

// ══════════ 돌발 상황 ══════════
# sud1
@bgm tense
@title 돌발 상황 | 정전
@bg office day
@fx dark
@sfx boom
갑자기 5층 전체의 불이 꺼졌다. 모니터들이 동시에 꺼지며 탄식이 터져 나온다.
@show quokka center
@emo quokka !
@ill sud1
quokka.surprise: 으앗! 저장 안 하신 분?! 손 들지 마세요, 다 알아요!
quokka.focus: 서버는 무정전 장치로 버티는데… 10분이에요. 그 안에 차단기를 올려야 해요!
@ill off
? 어떻게 할까?
- 휴대폰 손전등을 켜고 쿼카 씨를 따라 배전반으로 간다 | quokka+3
@bg stairs day wipe
quokka.happy: 빛 담당 감사합니다! 여기, 3번 차단기! 하나, 둘—
@fx dark off
@sfx fanfare
quokka.joy: 살았다! {name} 님, 오늘 레이드 MVP!
- 사람들을 진정시키고 저장 안 된 파일 목록을 받는다 | gpt+2, quokka+1
@show gpt left
gpt.smile: 침착하군요. 파일 목록은 IT팀에 바로 넘기죠. 복구 순서가 빨라집니다.
@fx dark off
- 어둠 속에서 「괜찮아요!」 하고 크게 외친다 | quokka-1, mok+1
@emo quokka sweat
quokka.worry: 으, 귀가… 헤드셋 볼륨이 최대였어요…
@fx dark off
?end
불이 다시 들어왔다. 사무실에 박수가 터졌다.

# sud2
@bgm tense
@title 돌발 상황 | 거래처 사장님 깜짝 방문
@bg lobby day
@show ramu left
@show singyu right
로비가 소란스럽다. 라무 씨의 단골 거래처 사장님이 예고 없이 찾아왔다고 한다.
ramu.surprise: 사장님이 계약서 금액을 바꾸고 싶으시대요! 지금 당장! 저 혼자는 무리예요!
singyu.focus: 금액이 바뀌면 재무 검토가 필요해요. 30분은 걸려요.
? 어떻게 할까?
- 라무 씨와 사장님을 카페로 모시고 시간을 번다 | ramu+3
@bg cafe day wipe
ramu.happy: 사장님, 여기 꿀차 진짜 맛있어요! {name} 씨, 사장님 손주 사진 얘기 좀 들어 드려요!
(사장님 손주는 세 명이었고, 사진은 이백 장이었다. 30분이 순식간에 지나갔다.)
- 싱유 씨 옆에서 숫자를 같이 맞춘다 | singyu+3
singyu.smile: 빠르네요. 계산기 두드리는 속도가 저랑 비슷해요. 20분 만에 끝났어요.
- 「다음에 다시 오시라고 하면 안 돼요?」 | ramu-2, singyu+1
@emo ramu gloom
ramu.worry: …사장님은 오늘 오신 거예요. 다음은 없을 수도 있어요.
singyu.think: 원칙적으로는 맞는 말이지만… 영업은 타이밍이에요.
?end
계약은 무사히 마무리됐다. 라무 씨가 로비에서 사장님께 허리 숙여 인사하는 게 보였다.

# sud3
@bgm fun
@title 돌발 상황 | 탕비실 간식 실종 사건
@bg pantry day
@show mona left
@show mok right
@emo mona nervous
mona.worry: 가, 간식 바구니가 텅 비었어요… 어제 채워 놨는데… 초코파이 서른 개가…
mok.focus: 이건 사건이에요! 범인을 찾아야 해요! 제가 탐정 할게요!
? 어떻게 할까?
- 추리 씨와 탐정 놀이를 한다 | mok+3
mok.joy: 단서 1! 바닥에 초코 부스러기! 서버실 쪽으로 이어져 있어요!
(범인은 밤새 서버 점검을 한 IT팀이었다. 쿼카 씨가 사과문을 포스트잇으로 붙였다.)
- 모나양 씨와 바구니를 다시 채운다 | mona+3
@emo mona heart
mona.happy: …같이 채우니까 금방이네요. 범인은 몰라도 괜찮아요. 배고팠던 사람이 먹었으면 됐어요.
- 「누가 먹었는지 CCTV 보면 되잖아요」 | mona-1, mok+1
mona.flustered: CC, CCTV까지는… 간식인데요…
mok.wink: 오, 과학 수사! 근데 탕비실엔 카메라가 없어요!
?end

# sud4
@bgm tense
@title 돌발 상황 | 지부장실 호출
@bg chief day
@show gpt center
@fx focus
지부장실. 지난주 제출한 보고서가 책상 위에 펼쳐져 있다. 숫자 하나에 빨간 동그라미.
gpt.focus: {name} 사원. 3페이지, 단위가 틀렸습니다. 천 원이 아니라 백만 원입니다.
me: (…큰일이다.)
? 어떻게 대답할까?
- "제 실수입니다. 오늘 안에 고쳐서 다시 올리겠습니다" | gpt+3
gpt.smile: 좋습니다. 실수는 누구나 합니다. 인정하는 속도가 실력입니다.
@work 1
- "메루 선배가 검토해 주셨는데…" | gpt-2, meru-2
@emo gpt gloom
gpt.think: 검토자에게 책임을 넘기는 건 근거가 아닙니다. 기안자는 {name} 사원입니다.
@show meru right
@emo meru sweat
meru.flustered: 후, 후배님… 그건 좀…
- 긴장해서 아무 말도 못 한다 | gpt+1
gpt.smile: …괜찮습니다. 저도 첫 보고서 때 단위를 두 번 틀렸습니다. 비밀입니다.
?end
@fx focus off

# sud5
@bgm tense
@title 돌발 상황 | 소방 대피 훈련
@sfx shock
@bg stairs day
@show itwo left
@show byeong right
비상벨이 울렸다. 소방 대피 훈련이라는 방송이 흘러나온다. 비상계단이 사람들로 붐빈다.
itwo.focus: 인사팀이에요! 천천히, 한 줄로! 뛰지 마세요!
byeong.tired: 훈련인데 진짜 계단으로 내려가야 돼? 7층인데.
? 어떻게 할까?
- 이투 씨를 도와 인원을 센다 | itwo+3
itwo.happy: 고마워요. 마흔둘, 마흔셋… 다 나왔네요. 이 일은 혼자 하면 늘 한 명이 모자라요.
- 병살 씨와 나란히 계단을 내려간다 | byeong+2
byeong.smile: 계단 내려가면서 카피 하나 떠올랐어. 「비상구는 늘 가까이에」. 연애 광고로 쓸까.
- 몰래 엘리베이터를 탄다 | itwo-2, byeong+1
@emo itwo anger
itwo.worry: {name} 씨…! 화재 때 엘리베이터는 절대 안 돼요. 훈련도 실전처럼요.
byeong.smile: 크크, 걸렸네.
?end
@bg lobby day wipe
훈련은 14분 만에 끝났다. 지부장님이 「작년보다 1분 단축」이라며 만족스러워했다.

# sud6
@bgm fun
@title 돌발 상황 | 사무실의 불청객
@bg office day
@show mona left
@show aryeon right
어디선가 「야옹」 소리. 치즈색 고양이 한 마리가 결재판 위에 떡하니 앉아 있다.
@ill sud6
@emo mona !
mona.surprise: 겨, 결재?! 어떻게 5층까지…!
aryeon.surprise: 내 시안 위에 앉지 마. …아, 털. 시안에 털.
@ill off
? 어떻게 할까?
- 모나양 씨와 고양이를 조심히 안아 1층으로 데려간다 | mona+3
@emo mona heart
mona.happy: 결재가 {name} 씨 품에서 얌전해요… 이건 진짜 승인이에요.
- 아련 씨 시안에서 털을 떼어 준다 | aryeon+3
@emo aryeon blush
aryeon.flustered: …테이프로 하나씩. 꼼꼼하네. 고마워.
- 고양이 사진을 찍어 사내 메신저에 올린다 | mok+1, mona-1
mona.worry: 앗, 올리면 총무팀장님이 보세요…! 몰래 밥 주는 거 들켜요…!
?end
고양이는 결국 1층 경비실에서 간식을 얻어먹고 사라졌다. 결재판에는 발자국 도장이 남았다.

# sud7
@bgm calm
@title 돌발 상황 | 사내 공모전 투표
@bg meeting day
@show meru left
@show byeong right
회의실 앞에 공모전 후보작이 붙어 있다. 메루 선배의 기획안과 병살 씨의 캠페인이 결선에 올랐다.
meru.happy: 후배님! 한 표! 사수 찬스!
byeong.focus: 친분 투표는 반칙이야. 내용 보고 찍어.
? 누구에게 투표할까?
- 메루 선배의 기획안 | meru+3, byeong-1
meru.joy: 역시 내 후배! 오늘 점심은 내가 쏜다!
byeong.think: …흥. 다음 공모전에서 보자.
- 병살 씨의 캠페인 | byeong+3, meru-1
byeong.proud: 보는 눈 있네. 직구가 통했어.
@emo meru gloom
meru.worry: 배, 배신이야… 사수의 마음에 금이 갔어…
- 「둘을 합치면 최고일 것 같아요」라고 쪽지를 남긴다 | meru+1, byeong+1
meru.think: 합치자고? …어, 그거 괜찮은데?
byeong.smile: 기획은 메루, 카피는 나. 나쁘지 않네.
?end

# sud8
@bgm party
@title 돌발 상황 | 깜짝 생일 파티
@bg pantry day
@show mok left
@show singyu right
@emo mok sparkle
탕비실에 고깔모자를 쓴 추리 씨가 케이크를 들고 숨어 있다. 오늘은 싱유 씨 생일이라고 한다.
mok.joy: (속닥) 싱유 씨 들어오면 하나, 둘, 셋에 「축하해요」! 알았죠?
singyu.surprise: …다들 여기서 뭐 해요? 탕비실에 왜 불이 꺼져—
@fx confetti
@ill sud8
[모두]: 생일 축하해요!
singyu.flustered: …이, 이게 다 뭐예요. 촛불이… 스물여덟 개.
@ill off
? 뭐라고 할까?
- "싱유 씨, 생일 축하해요! 케이크 첫 조각은 싱유 씨 거예요" | singyu+3
@emo singyu blush
singyu.flustered: …이런 건 예산에 없었는데. 고마워요. 진짜로.
- 추리 씨에게 「기획 대성공이에요」라고 속삭인다 | mok+3
mok.joy: 헤헤, 깜짝 파티는 들킬 듯 말 듯이 제일 재밌어요!
- 「케이크 영수증은 누가 처리해요?」 | singyu+1, mok-1
singyu.wink: …그 질문, 제가 하려던 거예요. 오늘은 제가 처리 안 할게요. 생일이니까.
mok.worry: 아, 영수증… 어디 뒀더라…
?end
@fx confetti off
`);
