// 인물별 대본 (2) — 김쿼카 · 라무 · 목츄리 · 한아련 · 모나양
'use strict';

STORY(`
// ══════════ 김쿼카 — 전산실의 고양이 귀 ══════════
# quokka1 | 껐다 켜 보셨어요?
@bgm fun
@bg server day
점심시간. 파란 화면만 띄우는 노트북을 안고 7층 전산실 문을 두드렸다.
@show quokka center laptop
@cut quokka laptop 출동 대기 중
quokka.focus: 블루스크린이군요. 진단 들어갑니다. 첫 번째 질문. 껐다 켜 보셨어요?
me: 다섯 번이요.
quokka.surprise: 다섯 번! 모범 사용자시네요. 보통은 열두 번 누르고 부수고 오시는데.
@sfx pop
@fx focus
(타닥타닥. 손가락이 안 보일 만큼 빠르다. 그리고 키보드 옆에… 콜라맛 젤리 봉지?)
? 뭐라고 할까?
- "우와, 방금 뭐 하신 거예요? 마법 같아요" | quokka+4
quokka.joy: 헤헤, 마법 아니고 드라이버 재설치예요! 근데 그렇게 말해 주니까 마법사 된 기분!
- "원인이 뭐였어요? 저도 알아 두려고요" | quokka+5
@emo quokka !
quokka.happy: 헉, 원인을 궁금해하는 분은 처음이에요! 업데이트가 충돌한 거예요. 앉아 보세요, 그림으로 설명해 드릴게요!
- "서버실에 젤리 반입 금지 아니에요?" | quokka+3
@emo quokka sweat
quokka.flustered: 앗. 그, 그건 당 충전용 긴급 장비예요…! 하나 드릴 테니까 공범 해요.
?end
@cut off
quokka.wink: 수리 완료! 이 헤드셋은 신경 쓰지 마세요. 서버 소음 차단용이에요. 귀는… 옵션이고요.
@emo quokka blush
quokka.smile: 또 고장 나면 오세요. 안 고장 나도… 오셔도 되고요.

# quokka2 | 길드 마스터의 밤
@bgm night
@bg server night
밤 9시, 서버 정기 점검 날. 두고 간 충전기를 찾으러 전산실에 들렀다. 안에서 목소리가 들린다.
@show quokka center
@fx focus
quokka.focus: 탱커 앞으로! 힐러는 내 뒤에! 3, 2, 1, 지금!
@emo quokka !
@act quokka jolt
quokka.surprise: 히익?! {name} 님?! 어, 언제부터…!
me: '탱커 앞으로'부터요.
quokka.flustered: 저, 점검은 자동으로 돌아가는 거라서 기다리는 동안만… 길드 레이드가 오늘밖에 안 돼서…
@cut quokka cg 길드 마스터 '서버지기냥'
@emo quokka nervous
quokka.think: 저 사실 길드 마스터예요. 길드원이 80명인데, 제가 스물넷 직장인인 건 아무도 몰라요.
quokka.tired: 게임에선 말이 술술 나오는데 회사에선… 헤드셋 없으면 말 걸기가 무서워요. 이게 제 방패거든요.
? 뭐라고 할까?
- "저한테는 처음부터 술술 말했잖아요" | quokka+5
quokka.surprise: 어… 그러네요? 왜지? {name} 님은… 접속 장벽이 낮은가 봐요.
quokka.joy: 헤헤. 그럼 {name} 님은 제 현실 길드원 1호예요!
- "레이드 구경해도 돼요? 응원할게요" | quokka+4
quokka.happy: 진짜요? 그럼 여기 앉아요! 관전자 버프 받으면 딜이 20퍼센트 올라요! 제 통계예요!
- "헤드셋, 멋있는데요. 방패여도" | quokka+3
quokka.wink: 그쵸? 귀에 조명도 들어와요. 보여 드릴까요?
?end
@cut off
@sfx fanfare
quokka.joy: 클리어! 봤어요? 방금 제 지휘! …누가 봐 주는 데서 이긴 건 처음이에요.
@emo quokka heart

# quokka3 | 방패 없는 날
@bgm love
@bg store night
@dress casual
@ill quokka3
퇴근 후 편의점 앞. 쿼카가 파라솔 아래에서 손을 흔든다. 그런데 뭔가 다르다.
@show quokka center
(…고양이 귀 헤드셋이 없다. 목에도 안 걸려 있다.)
@ill off
quokka.flustered: 아, 알아챘어요? 오늘은… 전산실 서랍에 두고 왔어요. 실험이에요.
quokka.think: 방패 없이 누구랑 30분 이야기하기. 난이도 '지옥'인데, 파티원이 {name} 님이면 깰 수 있을 것 같아서요.
@cut quokka tablet 실험 1일 차
? 뭐라고 할까?
- "그럼 제가 힐러 할게요. 막히면 제가 말 이을게요" | quokka+5
@emo quokka heart
quokka.joy: 힐러! 제일 필요한 직업이에요! …벌써 5분 지났는데 하나도 안 무서워요.
- "귀 없어도 쿼카는 쿼카네요" | quokka+5
@emo quokka steam
quokka.flustered: 그, 그런 대사는 엔딩 직전에 나오는 건데요…! 반칙이에요!
- 컵라면 두 개를 내민다. "일단 보급부터" | quokka+3
@fx steam
quokka.happy: 보급품! 역시 뭘 아시네요. 저 치즈 넣어 먹어요. 같이 넣어요!
?end
@cut off
@fx bokeh
quokka.smile: 저요, 게임에서는 길드원 80명을 이끄는데요. 요즘은 한 명한테 끌려다녀요.
quokka.flustered: 로그인하면 제일 먼저 {name} 님 메신저 상태부터 확인해요. 초록 불이면 그날 컨디션이 좋아져요. 버그인가 했는데… 아닌 것 같아요.
@emo quokka heart
@emo quokka blush
(헤드셋 없는 그녀의 귀가, 편의점 불빛에도 숨길 수 없을 만큼 빨갰다.)

# quokka_t1
quokka.happy: 오늘의 IT 상식! 모니터는 눈높이보다 살짝 아래. 목 디스크는 패치가 없어요.
me: 쿼카 님 모니터는 세 개던데요.
quokka.wink: 하나는 업무, 하나는 로그, 하나는… 비밀이에요. 길드 채팅 아니에요. 진짜로.
@emo quokka nervous

# quokka_t2
@emo quokka zzz
quokka.tired: 하암… 어제 서버 이전이 새벽 4시에 끝났어요. 지금 제 뇌는 절전 모드예요.
me: 젤리 필요해요?
quokka.joy: 충전 케이블이 걸어 들어왔다!

# quokka_t3
quokka.think: 회사 사람들 비밀번호 1위가 뭔지 아세요? 'jiryeok1234'예요. 아, 이거 말하면 안 되는데.
@emo quokka nervous
me: …제 건데요.
quokka.surprise: 당장 바꾸세요! 제가 옆에서 지켜볼게요! 눈은 감고요!

# quokka_msg
@phone open quokka
@msg quokka {name} 님 {name} 님 주무세요?
@msg quokka 노트북 원격으로 봤는데 배경화면이 기본이길래 제가 하나 만들었어요!
? 답장
- 뭔데요? 궁금해요 | quokka+2
@msg me 뭔데요? 궁금해요.
@msg quokka 고양이 귀 단 서버 그림이에요. 제목은 '수호신'.
@msg quokka 마음에 안 들면 롤백해 드릴게요… (제발 마음에 들어라)
- 원격으로 제 화면을 보셨다고요?! | quokka+1
@msg me 원격으로 제 화면을 보셨다고요?!
@msg quokka 앗 업무상 점검이었어요!! 다른 건 안 봤어요!! 진짜!!
?end

# quokka_end
@bg rooftop night
@dress party
@fx fireworks
@bgm love
@show quokka center pwave
@wear quokka corsage
quokka.happy: {name} 님! 여기요! 불꽃놀이 소리 커서 헤드셋 쓸까 했는데… 안 썼어요. 오늘은 다 듣고 싶어서.
(헤드셋도 노트북도 없다. 오늘 그녀의 장비는 흔드는 손 하나가 전부다.)
me: 그럼 잘 들어요. 한 번만 말할 거니까.
@fx zoom
@fx spot
me: 좋아해요. 게임 속 길드 마스터 말고, 지금 여기 있는 김쿼카를요.
@emo quokka !
@fx boom
@emo quokka steam
quokka.flustered: 어, 어어… 잠깐만요, 렉 걸렸어요. 다시… 아니, 다시 말하지 마요, 심장이 다운돼요.
@fx spot off
@cut quokka cheer 김쿼카
quokka.joy: 저도요! 저도 좋아해요! 와, 말했다! 헤드셋 없이 말했어요!
? 마지막 한마디
- "현실 길드, 둘이서 시작할까요?" | quokka+5
- "이 고백은 롤백 안 돼요" | quokka+5
?end
@cut off
@fx hearts
@emo quokka heart
quokka.wink: 승인! 길드 이름은 제가 정할게요. '퇴근 후 2인 파티'. 정원은 영원히 두 명이에요.
@fx boom
@ill hands zoom bokeh
(그녀가 주머니에서 젤리 하나를 꺼내 반으로 나눴다. 콜라맛이었다.)
@ill end_quokka_a
(헤드셋 없는 귀가 빨갰다. 오늘은 모든 소리를 다 듣겠다던 사람의 얼굴이었다.)
@ill off
@letter quokka
@ill end_quokka_b
(한 달 뒤, 주말의 PC방. 길드 채팅창에 「마스터 커플 탄생」이라는 축하가 쏟아졌다. 그녀는 양팔을 번쩍 들었다.)
quokka.joy: 축하 이모티콘이 백 개 넘었어요! 길드원들이 레이드보다 이걸 더 열심히 해요!
me: 마스터 커플 칭호도 받는 거예요?
quokka.wink: 벌써 장착했어요. 효과는 「서로 부활 무제한」. …현실에서도 적용되는 걸로 해요.
(헤드셋을 벗은 그녀가 내 쪽으로 의자를 붙였다. 다음 판도 같은 파티, 같은 자리였다.)
@ill off
— 엔딩: 퇴근 후 2인 파티, 결성 —

// ══════════ 라무 — 곰돌이 영업왕 ══════════
# ramu1 | 식판 위의 영업 비밀
@bgm calm
@bg cafeteria day
@fx steam
구내식당. 제육볶음을 산처럼 쌓은 식판이 내 앞에 놓였다. 식판 주인의 곰 귀가 쫑긋거린다.
@show ramu center wave
ramu.happy: 같이 먹어요! 영업은 체력이에요. 오후에 거래처 세 군데 돌아야 하거든요!
me: 그 수첩은 뭐예요? 밥 먹으면서도 보네요.
@cut ramu eye 반짝이는 눈
ramu.focus: 이거요? 제 보물이에요. 거래처 분들 생일, 강아지 이름, 좋아하는 야구팀. 전부 적어 놨어요.
ramu.smile: 물건은 어디서나 살 수 있잖아요. 그런데 '김 사장님, 초코 다리 수술 잘 됐어요?' 하고 묻는 사람은 저뿐이거든요.
? 뭐라고 할까?
- "그건 영업이 아니라 그냥 좋은 사람인데요" | ramu+5
@emo ramu !
@emo ramu blush
ramu.surprise: 어… 그런 말은 처음 들어요. 다들 '수완 좋다'고만 하는데.
ramu.happy: 헤헤, 기분 좋다. 제육 더 드세요. 이건 영업 아니고 진심이에요!
- "제 것도 적혀 있어요?" | ramu+4
@emo ramu shine
ramu.wink: 당연하죠! '{name} 씨, 입사 첫날 내가 발 밟음. 착함.' 여기요.
- "저도 수첩 써야겠네요. 첫 장은 라무 씨로" | ramu+4
ramu.happy: 우와, 그럼 뭐라고 쓸 거예요? '곰 귀, 꿀차, 제육 좋아함'? 다 맞아요!
?end
@cut off
ramu.smile: 아, 이 머리띠요? 첫 계약 따던 날 거래처 사장님 딸이 준 거예요. '언니는 곰돌이 같아요' 하면서. 그날부터 제 부적이에요.
@emo ramu flower
(웃을 때마다 곰 귀가 같이 웃는 것 같다.)

# ramu2 | 로비에서 5분
@bgm night
@bg lobby night
퇴근하려는데, 불 꺼진 로비 소파에 누가 웅크리고 있다. 곰 귀가 축 처져 있다.
@show ramu center
@emo ramu dots
ramu.smile: 어, {name} 씨! 아직 안 갔어요? 저는 그냥… 다리가 좀 아파서 쉬고 있었어요! 헤헤.
(웃고 있는데, 눈가가 빨갛다.)
me: 무슨 일 있었죠.
@emo ramu gloom
ramu.think: …들켰네요. 석 달 공들인 계약이 오늘 다른 회사로 갔어요. 가격이 300만 원 쌌대요.
ramu.cry: 영업은 웃어야 해요. 그래서 우는 건 여기서 5분만 하고 가려고 했는데… 오늘은 5분으로 안 되네요.
? 어떻게 할까?
- 옆에 앉아 꿀차 텀블러를 건넨다. "5분 더 써요. 제가 시간 잴게요" | ramu+5
@emo ramu tear
ramu.surprise: …제 텀블러가 왜 {name} 씨 손에…
me: 책상에 두고 갔길래요. 따뜻한 물 채워 왔어요.
ramu.tear: 흑… 이런 건 수첩에 뭐라고 적어야 해요. 칸이 모자라요.
- "수첩에 적힌 사람들은 가격 때문에 떠나지 않을 거예요" | ramu+5
ramu.surprise: …그럴까요?
@emo ramu shine
ramu.smile: 그러네요. 김 사장님은 남았어요. 초코도요. 고마워요, 그 말이 필요했나 봐요.
- "내일 같이 그 거래처 가요. 저 짐 들게요" | ramu+3
ramu.happy: 신입이 외근 따라온다고요? 든든하네요! 그럼 가방 말고 응원 담당으로 채용이에요!
?end
ramu.wink: 좋아요, 충전 완료! 내일은 다시 곰돌이 영업왕으로 출근할게요.
@emo ramu heart
@emo ramu blush
ramu.smile: …오늘 본 건 비밀이에요. 아니다. {name} 씨한테만은, 안 숨겨도 될 것 같아요.

# ramu3 | 꿀차 한 모금
@bgm love
@bg street eve
@fx sakura
퇴근길. 뒤에서 누가 전력 질주로 뛰어온다. 곰 귀가 바람에 눕는다.
@show ramu center
@act ramu jolt
@fx focus
ramu.happy: {name} 씨이! 잡았다! 하아, 하아… 들어 봐요! 그 계약, 다시 왔어요!
ramu.surprise: 싼 데로 갔던 그 회사요! 납품이 세 번 늦었대요. 그래서 사장님이 '역시 라무 씨밖에 없다'고…!
@fx sparkle
me: 축하해요! 거 봐요, 사람은 가격으로 안 움직인다니까요.
ramu.smile: 그 말, 그날 {name} 씨가 해 줬잖아요. 제일 먼저 말해 주고 싶어서 뛰었어요. 팀장님보다 먼저요.
? 뭐라고 할까?
- "그럼 축하주 해요. 꿀차로" | ramu+5
ramu.happy: 최고의 메뉴 선정! 자, 한 모금. 제 텀블러 처음으로 나눠 마시는 거예요. 진짜예요.
- "뛰어오는 거 보고 제가 더 기뻤어요" | ramu+5
@emo ramu heart
@emo ramu blush
ramu.surprise: …그런 말 하면 영업 사원 표정 관리가 안 돼요.
- 흐트러진 곰 귀 머리띠를 바로잡아 준다 | ramu+4
@emo ramu blush
ramu.surprise: 아… 고, 고마워요. 부적이 비뚤어졌었네요.
?end
@fx bokeh
ramu.focus: 저요, 수첩에 사람들 좋아하는 걸 적잖아요. 그런데 {name} 씨 장은 자꾸 길어져요.
@emo ramu blush
ramu.smile: 커피는 연하게, 웃을 때 왼쪽 눈이 먼저 감김, 비 오는 날 우산을 남한테 줌. 이건 영업용이 아니에요. 그냥… 제가 알고 싶어서요.
@emo ramu heart
@ill ramu3 rise petal
(꽃잎 하나가 텀블러 뚜껑 위에 내려앉았다.)

# ramu_t1
ramu.happy: 영업 꿀팁 하나! 명함은 두 손으로, 눈은 상대 눈썹 사이! 그럼 덜 떨려요.
me: 저랑 얘기할 때도 눈썹 사이 봐요?
ramu.wink: {name} 씨는 눈을 봐요. 안 떨리니까요. …어, 조금 떨리나?
@emo ramu blush

# ramu_t2
@emo ramu nervous
ramu.think: 오늘 거래처 강아지 이름이 '부장'이었어요. '부장, 앉아!' 할 때마다 제가 움찔했어요.
me: 푸핫.
ramu.happy: 웃었다! 오늘 영업 목표 달성이에요.

# ramu_t3
ramu.smile: 이 텀블러, 뚜껑에 곰 얼굴 있죠? 제 얼굴 같아서 샀어요. 닮았어요?
me: 귀가 똑같네요.
@emo ramu shine
ramu.happy: 헤헤, 그럼 이건 제 명함 2호예요.

# ramu_msg
@phone open ramu
@msg ramu {name} 씨! 라무예요! 🐻
@msg ramu 오늘 외근 갔다가 호두과자 샀는데 내일 책상에 올려 둘게요. 몇 시에 출근해요?
? 답장
- 8시 반이요. 라무 씨는요? | ramu+2
@msg me 8시 반이요. 라무 씨는요?
@msg ramu 저는 8시요! 그럼 30분 동안 호두과자 지키고 있을게요!
@msg ramu (수첩에 적음: 8시 반 출근, 호두과자 좋아함 추정)
- 저 호두과자 엄청 좋아해요 | ramu+1
@msg me 저 호두과자 엄청 좋아해요.
@msg ramu 역시! 제 영업 감이 맞았어요! 두 봉지 살걸!
?end

# ramu_end
@bg rooftop night
@dress party
@fx fireworks
@bgm love
@show ramu center pglass
@wear ramu corsage
ramu.happy: 와아, 불꽃 진짜 크다! 저 영업 3년 차인데 창립기념일에 누구랑 같이 보는 건 처음이에요.
(높이 든 잔에 꿀차 자국이 남아 있다. 건배를 열 번쯤 한 사람의 잔이다.)
me: 라무 씨. 수첩 좀 빌려줄래요? 제 장에 한 줄 추가할 게 있어서.
ramu.surprise: 네? 여, 여기요. 뭘 쓰려고…
@fx zoom
@fx spot
(나는 '{name}' 장의 맨 아래에 또박또박 적었다. 「라무를 좋아함」.)
@emo ramu !
@fx boom
ramu.surprise: …이, 이거. 정보가 틀리면 안 되는데요. 확실한 거예요?
me: 출처는 본인입니다.
@fx spot off
@emo ramu blush
@cut ramu f_happy 라무
ramu.happy: 그럼… 저도 한 줄 쓸게요. 「라무도 {name} 씨를 좋아함. 계약 기간: 평생.」
? 마지막 한마디
- "그 계약, 제가 사인할게요" | ramu+5
- "다음 외근은 저랑 가요. 퇴근 후에, 한강으로" | ramu+5
?end
@cut off
@fx hearts
@emo ramu heart
ramu.wink: 계약 성사! 제 영업 인생 최고의 계약이에요. 가격도 안 깎았는데!
@fx boom
@ill hands zoom bokeh
(곰 귀 위로 불꽃이 번졌다. 꿀차는 식었지만, 오늘 밤은 하나도 춥지 않았다.)
@ill end_ramu_a
(수첩 맨 아래 한 줄을 그녀가 몇 번이고 다시 읽었다. 「라무를 좋아함」. 별점은 다섯 개였다.)
@ill off
@letter ramu
@ill end_ramu_b
(한 달 뒤, 맛집 골목. 붕어빵 두 개 중 큰 쪽이 내 손에 쥐여졌다. 「단골의 품격이에요!」)
ramu.happy: 큰 쪽은 단골 거예요. 그게 이 골목 규칙이에요. 제가 방금 정했어요!
me: 그럼 작은 쪽은 라무 씨 거네요.
ramu.wink: 아뇨, 작은 쪽은 반 나눠 먹는 거예요. 그래야 둘 다 단골이 되죠. 다음 집은 꿀호떡이에요!
(그녀의 맛집 수첩 마지막 줄에는 가게 이름 대신 내 이름이 적혀 있었다. 별 다섯 개와 함께.)
@ill off
— 엔딩: 평생 계약, 가격 협상 없음 —

// ══════════ 목츄리 — 살아 있는 폭죽 ══════════
# mok1 | 풍선 아치 대작전
@bgm fun
@bg lobby day
점심시간의 로비. 풍선 더미 속에서 주황색 머리가 불쑥 솟아오른다.
@show mok center cheer
@emo mok !
mok.joy: 구세주다! {name} 씨, 손 두 개 있죠? 빌려줘요! 3시에 거래처 환영 행사인데 아치가 자꾸 쓰러져요!
me: 이걸 혼자 다 하고 있었어요?
mok.happy: 혼자 아니에요! 풍선 200개랑 같이요! 걔네가 말을 안 들어서 그렇지!
? 어떻게 도울까?
- 아치 기둥을 붙잡고 무게추부터 단다 | mok+4
mok.surprise: 무게추! 그런 게 있었지! 저는 계속 풍선한테 '서!'라고 말만 했어요!
- 같이 풍선을 불며 색깔 순서를 맞춘다 | mok+4
@emo mok shine
mok.happy: 주황, 네이비, 흰색! 회사 색이에요. 오, {name} 씨 폐활량 좋다! 합격!
- "츄리 씨는 지휘해요. 몸 쓰는 건 제가 할게요" | mok+5
@emo mok heart
mok.surprise: 지휘…? 저 지휘 처음 해 봐요! 맨날 제가 뛰어다녔는데!
mok.joy: 좋아요! 왼쪽으로 10센티! 완벽해! 와, 시키는 거 편하다!
?end
@sfx fanfare
@fx sparkle
@cg mok cg
mok.joy: 완성! 봐요, 예쁘죠! 하이파이브!
mok.wink: 저는 행사가 좋아요. 사람들이 문 열고 들어와서 '와' 하는 그 1초. 그 1초 때문에 일주일을 뛰는 거예요.
@cg off
(행사가 시작되자 그녀는 벌써 다음 일을 향해 뛰어가고 있었다.)

# mok2 | 마지막 한 조각
@bgm calm
@bg cafeteria day
한 달에 한 번, 구내식당 디저트 뷔페 날. 츄리 씨가 기획한 행사다. 줄이 식당 밖까지 이어졌다.
@show mok center
mok.happy: 어서 오세요! 접시는 여기, 포크는 저기! 피스타치오 마카롱은 1인당 두 개까지예요!
(그런데 정작 그녀는 접시도 없이 계속 빈 쟁반을 채우고 있다.)
me: 츄리 씨는 안 먹어요? 디저트 제일 좋아하면서.
mok.smile: 저요? 저는 괜찮아요! 다들 맛있게 먹는 거 보면 배불러요, 진짜로!
@emo mok sweat
(꼬르륵. 타이밍 좋게 그녀의 배에서 소리가 났다.)
@emo mok blush
mok.surprise: …방금 건 에어컨 소리예요.
? 어떻게 할까?
- 내 접시의 마카롱 하나를 입에 넣어 준다 | mok+5
@emo mok !
mok.surprise: 읍?! …맛있어. 이게 이런 맛이었구나. 맨날 고르기만 하고 먹어 본 적이 없었네요.
mok.joy: 하나 더 줘요! 아니, 반만! 아니, 하나 다!
- 쟁반을 뺏어 든다. "10분만 교대해요. 가서 먹고 와요" | mok+5
mok.surprise: 어, 어어? 제 쟁반…!
@emo mok shine
mok.happy: …진짜 가도 돼요? 딱 10분만! 저 케이크 줄 맨 뒤에 서 볼래요! 손님으로 서는 건 처음이에요!
- 마지막 남은 케이크 한 조각을 따로 챙겨 둔다 | mok+3
mok.wink: 어, 그거 제 거예요? 감동이다. 이따가 뒷정리 끝나고 먹을게요. 꼭 먹을게요!
?end
@cut mok face 손님이 된 주최자
@emo mok flower
mok.joy: 있잖아요. 파티 여는 사람은 파티를 못 즐긴대요. 근데 오늘은 저도 손님이 된 것 같았어요. {name} 씨 덕분에!
@cut off

# mok3 | 파티가 끝난 뒤
@bgm love
@bg river night
@fx firefly
회사 행사가 끝난 밤. 뒷정리를 마친 츄리 씨와 한강까지 걸었다. 그녀가 오늘따라 조용하다.
@show mok center
mok.smile: 이상하죠. 저 지금 말 안 하고 있죠.
mok.focus: 행사 끝나면 항상 이래요. 풍선은 터뜨리고, 현수막은 접고, 다들 '수고했어' 하고 가고. 그럼 제일 시끄럽던 제가 제일 먼저 조용해져요.
@emo mok gloom
mok.smile: 불 꺼진 행사장에 혼자 서 있으면… 저만 아직 파티에 남아 있는 것 같아서요.
@fx zoom
? 뭐라고 할까?
- "그럼 다음부터는 뒷정리까지 같이 있을게요. 끝까지" | mok+5
@emo mok tear
mok.tear: …끝까지요? 뒷정리는 재미없는데. 쓰레기봉투도 묶어야 하는데.
mok.joy: 진짜죠? 약속했어요! 손가락 걸어요! 도장도 찍어요!
- "조용한 츄리 씨도 좋은데요" | mok+5
@emo mok !
mok.surprise: 어… 그건 한 번도 안 들어 본 말이에요. 다들 제가 시끄러워서 좋다고 하는데.
@emo mok blush
mok.smile: …그럼 {name} 씨 앞에서는 가끔 조용해도 돼요?
- 편의점에서 사 온 작은 폭죽에 불을 붙인다. "애프터 파티예요" | mok+4
@fx boom
mok.joy: 꺄! 뭐예요, 이런 걸 준비했어요?! 손님이 둘뿐인 파티, 처음이에요!
?end
@fx zoom off
@if flag:mood_mok
mok.happy: 저요, 사람들을 웃게 하는 건 자신 있는데요. 누가 저를 웃게 해 주려고 애쓰는 건… 탕비실에서 한 번, 오늘 또 한 번. 아직도 안 익숙해요.
@else
mok.happy: 저요, 사람들을 웃게 하는 건 자신 있는데요. 누가 저를 웃게 해 주려고 애쓰는 건 처음 봤어요.
@endif
mok.wink: 그래서 결심했어요. 다음 행사는 제가 손님 한 명만 초대하는 파티예요. 초대장은… 곧 갈 거예요.
@emo mok heart
@ill mok3
(돌아가는 길, 강가 계단에서 편의점 폭죽 하나에 불을 붙였다. 손님이 둘뿐인 파티가 조금 더 이어졌다.)

# mok_t1
@emo mok fire
mok.joy: 오늘의 운영팀 소식! 3층 화장실 휴지가 3겹으로 업그레이드됐습니다! 제가 싸워서 얻어냈어요!
me: 그게 그렇게 큰 뉴스예요?
mok.happy: 삶의 질이에요, 삶의 질!

# mok_t2
mok.think: 음… 다음 달 생일자가 일곱 명인데 케이크를 따로 할까, 큰 거 하나로 할까.
me: 큰 거 하나에 초 일곱 개요.
@emo mok idea
mok.joy: 그리고 다 같이 불기! 좋아요, 채택! 기획비 드릴게요. 사탕으로!

# mok_t3
mok.happy: 저 주말에 강릉 가요! 커피 거리! 맛있는 집 찾으면 지도에 저장해 둘게요.
me: 저도 알려 줘요.
mok.wink: 알려 주는 것보다… 같이 가는 게 더 정확하지 않을까요? 농담이에요! 반만!
@emo mok blush

# mok_msg
@phone open mok
@msg mok {name} 씨!!!! 자요??? 안 자죠???
@msg mok 다음 주 수요일 깜짝 간식 뭐가 좋을지 투표 중이에요! 붕어빵 vs 와플!
? 답장
- 붕어빵. 팥으로 | mok+2
@msg me 붕어빵. 팥으로.
@msg mok 팥!!! 근본!!! 저랑 취향 똑같아요!!!
@msg mok {name} 씨 건 제가 제일 따뜻한 걸로 빼 둘게요 히히
- 츄리 씨가 먹고 싶은 걸로 해요 | mok+2
@msg me 츄리 씨가 먹고 싶은 걸로 해요.
@msg mok 어… 제가 먹고 싶은 거요? 그걸 물어본 사람은 처음인데…
@msg mok 그럼 와플이요! 생크림 많이!
?end

# mok_end
@bg rooftop night
@dress party
@fx fireworks
@bgm love
@show mok center pballoon
@wear mok corsage
mok.joy: 찾았다! 초대장 받았죠? 손님 한 명짜리 파티! 장소는 옥상 난간 왼쪽 끝, 시간은 지금!
(손에 든 분홍 풍선 끈이 바람에 흔들린다. 주최자는 소품도 대충 고르지 않는다.)
me: 주최자가 먼저 와 있네요.
mok.smile: 오늘 불꽃놀이, 제가 기획했어요. 순서도 제가 짰고요. 마지막 한 발이 제일 커요. 그게 터질 때… 말하려고 했는데.
@fx zoom
@fx spot
mok.focus: 못 기다리겠어요. 지금 말할래요. 좋아해요, {name} 씨! 엄청, 많이, 시끄럽게!
@emo mok heart
@fx boom
me: 저도요. 시끄러운 츄리 씨도, 조용한 츄리 씨도 전부.
@fx spot off
@cg mok cg
mok.joy: 꺄아! 들었어요? 다들 들었어요?! 아, 아니다. 이건 우리 둘만 아는 걸로!
? 마지막 한마디
- "뒷정리, 평생 같이 해요" | mok+5
- "다음 파티 손님 명단, 맨 위에 제 이름 써 줘요" | mok+5
?end
@cg off
@fx hearts
@emo mok love
mok.wink: 승인! 손가락 걸고, 도장 찍고, 복사까지! 이건 취소 안 되는 계약이에요!
@fx boom
@fx boom
@ill hands zoom bokeh
(마지막 한 발이 하늘을 가득 채웠다. 파티가 끝나도, 이번에는 아무도 혼자 남지 않았다.)
@ill end_mok_a
(마지막 한 발이 제일 컸다. 그녀의 목소리는 그보다 더 컸다.)
@ill off
@letter mok
@ill end_mok_b
(한 달 뒤, 디저트 카페. 「오늘의 베스트 컷!」 셀카 속 두 사람의 볼에 크림이 묻어 있었다.)
mok.joy: 이거 봐요, 크림 묻은 것까지 완벽해요! 오늘의 베스트 컷 확정!
me: 닦고 다시 찍을까요?
mok.happy: 안 돼요! 이게 진짜예요. 공동 기획자님, 다음 행사 기획안도 벌써 짰어요. 제목은 「우리 둘 100일」!
(그녀의 휴대폰 배경 화면이 방금 바뀌었다. 크림 묻은 두 얼굴로.)
@ill off
— 엔딩: 끝나지 않는 애프터 파티 —

// ══════════ 한아련 — 1픽셀의 디자이너 ══════════
# aryeon1 | 굴림체는 범죄야
@bgm calm
@bg studio day
점심시간의 디자인실. 내 발표 자료를 넘겨 보던 아련 씨의 눈썹이 천천히 올라간다.
@show aryeon center tablet
aryeon.think: …이거 네가 만들었어?
me: 네! 밤새 만들었는데요.
@fx focus
aryeon.surprise: 굴림체. 그림자 효과. 무지개 그러데이션. 한 장에 범죄가 세 건이야.
@emo aryeon anger
aryeon.angry: 내용은 좋아. 그래서 더 화가 나. 좋은 내용이 이런 옷을 입고 있으면 안 되지.
? 뭐라고 할까?
- "가르쳐 주세요. 제대로 배우고 싶어요" | aryeon+5
@emo aryeon !
aryeon.surprise: …보통은 삐지는데. 너 좀 다르네.
aryeon.smile: 앉아. 딱 세 가지만 알려 줄게. 폰트는 두 개까지, 색은 세 개까지, 여백은 겁내지 말 것.
- "그 무지개, 제일 공들인 건데요…" | aryeon+2
@emo aryeon gloom
aryeon.worry: 공들인 게 보여. 그래서 슬퍼. …알았어, 울상 짓지 마. 고쳐 줄 테니까 옆에서 봐.
- "아련 씨가 고쳐 주시면 안 돼요? 밀크티 살게요" | aryeon+4
aryeon.think: 뇌물이야? …당도는 30퍼센트. 얼음 적게.
aryeon.proud: 10분만 줘. 네 내용이 뭘 입어야 하는지 보여 줄게.
?end
타닥, 타닥. 그녀의 손이 지나가자 내 슬라이드가 전혀 다른 문서가 됐다.
@emo aryeon blush
aryeon.smile: 됐어. 가져가. …내일 발표 끝나면 반응 알려 줘. 궁금한 건 아니고, 작업 기록용으로.
@emo aryeon sparkle

# aryeon2 | 서른일곱 번째 시안
@bgm night
@bg studio night
밤 9시. 디자인실에만 스탠드 불빛이 남아 있다. 모니터에는 창립기념일 포스터가 떠 있다. 파일 이름은 '최종_진짜최종_37'.
@show aryeon center
@emo aryeon gloom
aryeon.tired: …뭐야, 신입. 이 시간에. 방해하지 마. 자간이 아직 0.5포인트 떠 있어.
me: 37번째예요? 36번째랑 뭐가 달라요?
aryeon.think: 로고가 1픽셀 올라갔어. 아무도 모르겠지. 근데 내가 알잖아.
@sfx pop
(그때 책상 끝에서 스케치북이 떨어져 펼쳐졌다. 연필로 그린 사람들. 지부장님의 안경, 메루 선배의 리본, 쿼카의 헤드셋… 그리고.)
@emo aryeon !
@act aryeon jolt
aryeon.flustered: 보, 보지 마! 그거 그냥 손 풀려고 그린 거야!
@fx focus
(…마지막 장에, 사원증 줄을 만지작거리는 내가 있다. 생각보다 훨씬 따뜻한 선으로.)
? 뭐라고 할까?
- "저를 이렇게 봐 주고 있었어요?" | aryeon+5
@emo aryeon blush
aryeon.flustered: 아, 아니. 구도 연습이야. 네가 하필 창가에 서 있었고… 빛이 괜찮았고…
aryeon.think: …맨날 사원증 줄 만지는 버릇 있더라. 그게 눈에 걸렸을 뿐이야.
- "차갑다고 생각했는데, 그림은 엄청 따뜻하네요" | aryeon+5
@emo aryeon sweat
aryeon.surprise: 차갑다고 생각했어? …뭐, 틀린 말은 아니지.
aryeon.smile: 말로는 잘 못 해. 그래서 그려. 그게 더 정확하니까.
- 스케치북을 조용히 덮어 돌려준다 | aryeon+3
aryeon.smile: …고마워. 못 본 걸로 해 줘. 반만.
?end
aryeon.smile: 시안은 36번으로 할래. 37번은… 내 욕심이었어. 누가 '충분하다'고 말해 주길 기다렸나 봐.
me: 충분해요. 36번도, 아련 씨도.
@emo aryeon steam
aryeon.flustered: …가. 얼른 가. 얼굴 보지 말고.
@emo aryeon heart

# aryeon3 | 움직이지 마
@bgm love
@bg rooftop eve
퇴근 후 옥상. 아련 씨가 스케치북을 무릎에 올리고 앉아 있다. 나를 보더니 연필로 난간을 가리킨다.
@show aryeon center
aryeon.think: 거기 서. 난간에 팔 올리고. 고개는 15도 왼쪽. 지금 빛이 20분밖에 안 남았어.
me: 모델이에요, 저?
aryeon.smile: 창립기념일 포스터에 사람이 필요해. …라는 건 핑계고. 그냥 그리고 싶었어. 제대로, 허락받고.
@fx zoom
@fx leaves
사각, 사각. 연필 소리와 바람 소리만 들린다.
aryeon.think: 움직이지 마. …웃지도 마. 웃으면 선이 흔들려.
? 어떻게 할까?
- 참지 못하고 웃어 버린다 | aryeon+4
@emo aryeon !
aryeon.smile: 웃지 말랬잖아. …하. 됐어. 그 얼굴로 다시 그릴게. 그게 더 너 같으니까.
- "다 그리면 저도 아련 씨를 그려도 돼요?" | aryeon+5
aryeon.surprise: 네가? 굴림체 쓰던 손으로?
aryeon.smile: …좋아. 못 그려도 돼. 네 눈에 내가 어떻게 보이는지, 좀 궁금하긴 했어.
- 가만히, 그녀만 바라본다 | aryeon+5
aryeon.flustered: …그렇게 보지 마. 모델은 먼 데를 봐야지.
@emo aryeon blush
aryeon.worry: 손이 떨려서 선이 안 나오잖아.
?end
@fx zoom off
@fx bokeh
aryeon.smile: 다 됐어. 봐. …나 원래 사람 얼굴은 안 그려. 표정은 1픽셀로 못 재니까. 근데 네 얼굴은 자꾸 그리게 돼.
@emo aryeon blush
aryeon.smile: 서른일곱 장째야. 이건 '최종'이라고 못 하겠어. 계속 고치고 싶어서. 계속… 보고 싶어서.
@emo aryeon heart
@ill aryeon3
(스케치북 속의 나는, 내가 아는 나보다 조금 더 좋은 사람처럼 웃고 있었다.)

# aryeon_t1
@emo aryeon gloom
aryeon.think: 엘리베이터 버튼 스티커, 봤어? 4층만 폰트가 달라. 3년째 신경 쓰여.
me: 그걸 3년이나요?
aryeon.wink: 내일 몰래 바꿀 거야. 망봐 줘.

# aryeon_t2
aryeon.proud: 밀크티는 당도 30. 50은 설탕물이고 0은 벌칙이야.
me: 기준이 확실하네요.
aryeon.smile: 기준 없는 디자인은 없어. 음료도 그래. …너는 몇이야. 다음에 참고하게.
@emo aryeon blush

# aryeon_t3
aryeon.proud: 이 리본, 매일 각도 재서 매. 좌우 2밀리 차이 나면 하루가 꼬여.
me: 오늘은 완벽한데요.
@emo aryeon blush
aryeon.flustered: …그걸 왜 봐. 아니, 봐도 돼. 맞게 맸으니까.

# aryeon_msg
@phone open aryeon
@msg aryeon 신입.
@msg aryeon 발표 반응 어땠어. 작업 기록용이야.
? 답장
- 대박이었어요! 디자인 칭찬만 다섯 번 들었어요 | aryeon+2
@msg me 대박이었어요! 디자인 칭찬만 다섯 번 들었어요.
@msg aryeon 당연하지. 누가 했는데.
@msg aryeon …내용이 좋았던 거야. 옷은 거들었을 뿐이고. 잘 자.
- 아련 씨 이름도 같이 말했어요 | aryeon+2
@msg me 아련 씨 이름도 같이 말했어요.
@msg aryeon 뭘 그런 걸 해.
@msg aryeon …고마워. 밀크티는 내가 살게.
?end

# aryeon_end
@bg rooftop night
@dress party
@fx fireworks
@bgm love
@show aryeon center psketch
@wear aryeon corsage
aryeon.smile: 늦었어. 불꽃놀이 구도는 여기가 제일 좋아. 네 자리 비워 놨어. 왼쪽으로 반 걸음.
(작은 스케치북을 품에 꼭 안고 있다. 파티에도 들고 오는 사람이다.)
me: 아련 씨. 저도 그림 하나 그려 왔어요.
aryeon.surprise: 네가? …줘 봐.
@fx zoom
@fx spot
(삐뚤빼뚤한 선으로 그린 트윈테일의 옆얼굴. 그 아래에 한 줄. 「좋아합니다. 최종_진짜최종」)
@emo aryeon !
@fx boom
aryeon.think: …비율 엉망이야. 눈은 짝짝이고. 리본은 각도가 틀렸고.
@emo aryeon blush
aryeon.flustered: 근데 왜… 내가 그린 서른일곱 장보다 이게 더 좋지.
? 마지막 한마디
- "수정 요청은 평생 받을게요" | aryeon+5
- "이 시안, 통과인가요?" | aryeon+5
?end
@fx spot off
@fx hearts
@emo aryeon heart
aryeon.happy: 통과. 수정 없이. …내가 이 말을 하다니. 처음이야, 한 번에 통과시킨 건.
aryeon.smile: 나도 좋아해. 이건 1픽셀도 안 고칠 거야.
@emo aryeon love
@fx boom
@ill hands zoom bokeh
(그녀가 내 그림을 스케치북 맨 앞장에 끼웠다. 불꽃이 터질 때마다, 삐뚤어진 리본이 환하게 빛났다.)
@ill end_aryeon_a
(삐뚤빼뚤한 그림을 그녀가 한참 들여다봤다. 「…구도는 0점. 마음은, 만점.」)
@ill off
@letter aryeon
@ill end_aryeon_b
(한 달 뒤, 다리 불빛이 켜지는 강가. 스케치북 뒷장, 그동안 아무도 못 본 페이지에 내 옆얼굴이 있었다.)
aryeon.flustered: …보지 말라고 했잖아. 아직 완성 안 됐어.
me: 제가 이렇게 생겼어요? 실물보다 나은데요.
aryeon.smile: 실물 그대로야. 내 눈에 보인 대로 그렸으니까. …다음 장은 둘이 같이 나오는 걸로 할 거야. 모델료는 없어.
(강물에 다리 불빛이 번졌다. 그녀는 스케치북을 덮지 않고, 내 쪽으로 조금 밀어 주었다.)
@ill off
— 엔딩: 최종_진짜최종, 수정 없음 —

// ══════════ 모나양 — 포스트잇으로 말하는 사람 ══════════
# mona1 | 탕비실의 요정
@bgm calm
@bg pantry day
@fx steam
점심시간의 탕비실. 커피 캡슐 통이 어느새 가득 차 있고, 선반마다 작은 포스트잇이 붙어 있다.
(「컵은 물기를 털어서 엎어 주세요 :)」 「설탕은 두 번째 서랍」 「오늘도 수고 많으세요」)
@show mona center tray
@emo mona sweat
mona.surprise: 아…! 저, 저는 그냥 캡슐을 채우려고… 금방 나갈게요…!
me: 이 메모들, 전부 모나양 씨가 쓴 거예요?
mona.smile: …네. 말로 하면 잔소리 같잖아요. 글로 쓰면… 읽고 싶은 사람만 읽으니까요.
? 뭐라고 할까?
- "저 매일 읽어요. 아침마다 기분이 좋아져서" | mona+5
@emo mona !
mona.flustered: 저, 정말요…? 읽는 분이 계신 줄 몰랐어요. 다들 그냥 지나가시길래…
@emo mona blush
mona.happy: 그럼… 내일 건 더 예쁘게 쓸게요.
- 포스트잇을 한 장 빌려 답장을 써 붙인다. 「늘 고맙습니다」 | mona+5
@emo mona blush
mona.surprise: 어…? 답장이 달린 건 처음이에요…
mona.flustered: 이건 떼어서 가져갈게요. 다이어리에 붙이려고요. …죄송해요, 이상하죠.
- "총무팀 일이 이렇게 많은지 몰랐어요" | mona+3
mona.smile: 아무도 모르는 게 잘하고 있는 거예요. 캡슐이 떨어진 날에만 다들 총무팀을 찾거든요.
?end
mona.smile: 저… {name} 님 자리 서랍이 삐걱거리죠. 오늘 오후에 기름칠해 둘게요.
me: 그걸 어떻게 알았어요?
mona.smile: 지나가다 소리를 들었어요. 그런 걸… 듣는 게 제 일이라서요.
@emo mona flower

# mona2 | 이름 붙은 화분들
@bgm night
@bg pantry night
퇴근 무렵의 탕비실. 창가에 작은 화분이 줄지어 있고, 모나양이 물뿌리개를 들고 있다. 화분마다 이름표가 꽂혀 있다.
@show mona center
mona.smile: 아, {name} 님. 구경하셔도 돼요. 이쪽이 지부장님이에요. 선인장인데, 물을 너무 안 드셔서 걱정이에요.
mona.happy: 이 방울토마토는 츄리 씨. 혼자 너무 빨리 자라서 지지대를 세 번 바꿨어요. 이 고사리는 아련 씨. 직사광선을 싫어해요.
me: 직원마다 화분이 있는 거예요?
@emo mona nervous
mona.worry: 그, 그게… 사람한테는 '요즘 힘들어 보여요'라고 말을 못 하겠어서요. 대신 화분한테 물을 더 줘요. 바보 같죠.
@sfx pop
(맨 끝에, 아직 싹만 튼 작은 화분이 있다. 이름표에는 또박또박한 글씨로 '{name} 님'.)
? 뭐라고 할까?
- "제 화분, 제가 같이 키워도 돼요? 매일 올게요" | mona+5
@emo mona !
mona.flustered: 매, 매일요…? 그럼 물 주는 시간을… 맞춰야 하니까… 6시 5분은 어떠세요.
mona.happy: …기뻐요. 화분이랑 저랑, 둘 다요.
- "그럼 모나양 씨 화분은 어디 있어요?" | mona+5
mona.worry: 저요…? 제 건… 없어요. 저는 물 주는 사람이니까요.
me: 그럼 내일 제가 하나 사 올게요. 이름표도 쓰고.
@emo mona tear
mona.tear: …누가 제 화분을 생각해 준 건 처음이에요. 어떡해. 포스트잇에 못 적겠어요, 이 기분은.
- "싹이 났네요. 3주 만에" | mona+3
mona.smile: 네. 입사하신 날 심었어요. 잘 적응하시라고… 물은 이틀에 한 번이에요.
?end
mona.think: 저는 말이 느려요. 한마디 하려면 머릿속에서 세 번 고쳐 써요. 그래서 글이 편해요. 글은 고칠 수 있으니까.
@emo mona blush
mona.smile: 그런데 {name} 님이랑 있으면… 가끔 고치기 전에 말이 나와요. 지금처럼요.
@emo mona heart

# mona3 | 포스트잇 없는 퇴근길
@bgm love
@bg street eve
@dress coat
@fx sakura
퇴근길. 모나양이 내 걸음에 맞춰 조금 빠르게 걷고 있다. 손에는 늘 들고 다니던 포스트잇 묶음이 없다.
@show mona center
mona.proud: 오, 오늘은 메모지를 책상에 두고 왔어요. 연습하려고요. 말로 하는 연습.
mona.smile: 첫 번째. 오늘 점심, 같이 먹어서 맛있었어요.
@emo mona blush
mona.happy: 두 번째. 서랍 기름칠, 사실 세 번 했어요. 한 번으로 충분했는데… 자리에 갈 핑계가 필요해서.
@emo mona sweat
mona.flustered: 세, 세 번째는… 아, 안 되겠어요. 이건 역시 적어야…
@fx zoom
? 어떻게 할까?
- "천천히 해요. 저 시간 많아요. 벚꽃 다 질 때까지 기다릴게요" | mona+5
mona.smile: …그렇게 말해 주면, 정말 말할 수 있을 것 같잖아요.
mona.flustered: 세 번째. {name} 님이 탕비실에 오는 발소리를… 저, 구분할 수 있어요.
- 주머니에서 포스트잇을 꺼내 내민다. "제 거 빌려줄게요" | mona+4
mona.surprise: 가, 가지고 다니세요…?
me: 답장 쓰려고요. 모나양 씨 메모에.
mona.proud: …그럼 한 장만. 아니, 오늘은 안 쓸래요. 말로 할래요.
- "세 번째는 제가 먼저 말해도 돼요?" | mona+5
@emo mona !
mona.surprise: 네…? 머, 먼저요…?
me: 저도 탕비실 갈 핑계를 매일 만들어요.
mona.flustered: …캡슐, 일부러 하나씩만 가져가셨던 거예요? 저는 그것도 모르고 매일 채웠는데…
?end
@fx zoom off
mona.think: 저, 누군가를 챙기는 건 익숙한데요. 누가 저를 기다려 주는 건 익숙하지가 않아요.
@emo mona blush
mona.smile: 그런데 싫지 않아요. 하나도요. 이건… 안 고치고 말한 거예요.
@emo mona heart
@ill mona3 rise petal
(꽃잎이 그녀의 분홍 머리 위에 내려앉았는데, 어느 쪽이 꽃인지 구분이 안 됐다.)

# mona_t1
mona.smile: 저… A4 용지는 왼쪽 캐비닛이에요. 오른쪽은 A3인데, 다들 헷갈려서 메모를 네 번 붙였어요.
me: 네 번이나요?
@emo mona idea
mona.happy: 다섯 번째는 그림으로 그리려고요. 화살표를 크게.

# mona_t2
@emo mona nervous
mona.smile: 오, 오늘 간식 바구니에 귤을 넣었는데… 하나에 얼굴을 그려 뒀어요.
me: 제가 그거 집었어요. 웃는 얼굴.
mona.flustered: …그게 {name} 님한테 갔으면 했어요. 다행이다.

# mona_t3
mona.smile: 비 오는 날은 로비 우산꽂이가 넘쳐요. 그래서 여분 우산을 다섯 개 숨겨 뒀어요.
me: 어디에요?
@emo mona flower
mona.wink: 비밀인데… {name} 님한테만. 탕비실 냉장고 옆이에요.

# mona_msg
@phone open mona
@msg mona 안녕하세요. 총무팀 모나양입니다.
@msg mona (이 메시지를 쓰는 데 20분 걸렸습니다.) 서랍, 이제 조용한가요?
? 답장
- 완전 조용해요! 고마워요 | mona+2
@msg me 완전 조용해요! 고마워요.
@msg mona 다행이에요.
@msg mona …혹시 또 삐걱거리는 게 있으면 말씀해 주세요. 의자라든가, 마음이라든가.
@msg mona 죄송해요 마지막 건 못 본 걸로 해 주세요
- 20분 걸린 메시지, 저장했어요 | mona+2
@msg me 20분 걸린 메시지, 저장했어요.
@msg mona 저, 저장을요…?
@msg mona 그럼 다음엔 30분 걸려서 더 잘 쓸게요.
?end

# mona_end
@bg rooftop night
@dress party
@fx fireworks
@bgm love
@show mona center pshy
@wear mona corsage
mona.surprise: 아, {name} 님…! 사람이 많아서 구석에 있었어요. 여기서도 잘 보여요.
(손에 쥔 포스트잇보다 볼이 더 분홍색이다.)
그녀가 떨리는 손으로 포스트잇 한 장을 내민다. 분홍색. 글씨가 평소보다 삐뚤다.
(「좋아합니다. — 모나양」)
@fx zoom
@fx spot
me: 모나양 씨. 이건 받을게요. 그런데… 한 번만, 소리 내서 들려줄래요?
@emo mona !
mona.flustered: 소, 소리 내서요…? 그건… 고칠 수가 없는데…
@fx boom
@emo mona blush
mona.smile: …좋아해요. {name} 님을, 좋아해요.
mona.happy: 마, 말했다… 한 번에. 안 고치고.
? 마지막 한마디
- "저도 좋아해요. 이건 포스트잇 말고 매일 말로 할게요" | mona+5
- 그 포스트잇을 사원증 뒤에 붙인다. "평생 안 뗄게요" | mona+5
?end
@fx spot off
@fx hearts
@emo mona heart
mona.happy: …그럼 저도 매일 말할게요. 느려도요. 세 번 고치지 않고요.
@fx boom
@ill hands zoom bokeh
(창가의 내 화분에는, 그날 아침 첫 꽃이 피어 있었다고 한다. 그녀가 나중에 알려 줬다. 소리 내어서.)
@ill end_mona_a
(내민 포스트잇이 바람에 떨렸다. 그리고 그녀가, 처음으로 소리 내어 말했다.)
@ill off
@letter mona
@ill end_mona_b
(한 달 뒤, 공원 벤치. 「결재」가 두 사람 사이에 앉아 꼬리를 흔들었다. 연두색 포스트잇에는 「오늘도, 고마워요」.)
mona.flustered: 겨, 결재가 {name} 님한테만 머리를 비벼요… 저보다 더 솔직해요.
me: 모나양 씨도 지금 충분히 솔직한데요.
mona.happy: …네. 이제 포스트잇 없이도 말할 수 있어요. 오늘도, 고마워요. 내일도요.
(「결재」가 짧게 한 번 「야옹」 했다. 승인이라는 뜻인 것 같았다.)
@ill off
— 엔딩: 고치지 않은 한마디 —
`);
