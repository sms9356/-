// v2.8 대본 — 새 행사(벚꽃 피크닉 · 볼링 대회 · 플리마켓 · 옥상 바비큐) · 새 돌발 상황 4개
// 문법은 story_main.js 와 같다
'use strict';

STORY(`
# picnic
@bgm fun
@title 4월 7일 수요일 | 벚꽃 도시락 피크닉
@bg park day dip
@fx sakura
낮 12시. 회사 앞 공원 벚나무 아래에 돗자리 열 장이 깔렸다. 도시락은 회사가 쏜다는 공지가 오전 내내 단톡방을 달궜다.
@ill picnic
mok.joy: 자, 도시락 뚜껑 오픈! 오늘의 메뉴는 유부초밥, 계란말이, 그리고 벚꽃 모양 어묵!
(돗자리 위로 꽃잎이 한 장씩 떨어진다. 도시락 위에도, 머리 위에도.)
@ill off
@show mona left
@show itwo right
mona.flustered: 차, 차 따라 드릴게요… 보리차랑 유자차가 있어요.
itwo.smile: 모나 씨, 본인 것부터 따라요. 오늘은 다 같이 먹는 날이에요.
@hide all
@ill picnic2
건너편 돗자리. 지부장님은 정장 차림 그대로 정좌를 하고 샌드위치를 네모반듯하게 드시고 계신다.
아련 씨는 젓가락 대신 연필을 들고 벚나무를 그리고, 쿼카 씨는 돗자리에 누워 꽃잎이 떨어지는 걸 보고 있다.
@ill off
? 어느 돗자리에 앉을까?
- 지부장님 옆, 각 잡힌 돗자리 | gpt+3
@show gpt center
gpt.think: …앉으십시오. 피크닉의 목적은 휴식입니다. 그런데 저는 쉬는 법을 잘 모르겠군요.
me: 신발 벗고 다리 펴시는 것부터 해 보세요.
@emo gpt blush
gpt.flustered: …구두를 벗는 건 계획에 없었습니다. 그래도, 해 보죠.
- 그림 그리는 아련 씨 옆 | aryeon+3
@show aryeon center
aryeon.think: …앉아도 돼. 그림자 지지 않게 오른쪽으로.
me: 벚꽃 그리세요?
@emo aryeon blush
aryeon.smile: 벚꽃 말고 빛. 꽃잎 사이로 새는 빛. …너도 지금 그 빛 안에 있어.
- 누워 있는 쿼카 씨 옆 | quokka+3
@show quokka center
quokka.happy: {name} 님도 누워 봐요! 꽃잎이 떨어지는 게 꼭 로딩 화면 같아요!
me: 무슨 게임 로딩 화면이 이렇게 예뻐요?
@emo quokka music
quokka.joy: 인생 게임이요! 오늘 그래픽 옵션은 최고 설정이에요!
- 도시락 담당 츄리 씨를 돕는다 | mok+2, mona+1
@show mok left
@show mona right
mok.joy: 계란말이 배급 담당 임명! 하나씩만이에요, 진짜 하나씩!
mona.smile: …같이 나르니까 금방이네요. 고마워요.
?end
@hide all
@fx sakura off
(오후 1시. 돗자리를 개는데 꽃잎이 주머니에서 계속 나왔다. 오후 업무 내내 책상 위에 꽃잎 한 장이 굴러다녔다.)

# bowl
@bgm fun
@title 4월 14일 수요일 | 사내 볼링 대회
@bg bowling night dip
퇴근 후 6시 반. 회사 앞 볼링장 레인 여섯 개를 지력상사가 통째로 빌렸다.
@ill bowl
레인 끝 핀들이 하얗게 줄지어 있다. 병살 선배가 공을 들고 서자 주변이 조용해졌다.
[모두]: …스트라이크!
@ill off
@show byeong left
@show ramu right
byeong.proud: 폼이 반이야. 공은 던지는 게 아니라 놓는 거고.
ramu.joy: 선배 멋있어요! 근데 저 오늘 생일이라 거터 나도 봐주는 거죠? 진짜 생일이에요!
@hide all
@show gpt center
gpt.focus: 규칙을 확인하겠습니다. 팀별 합산, 꼴찌 팀은 내일 아침 커피 당번.
gpt.worry: …제가 쥔 이 공, 손가락 구멍이 셋인데 손가락은 다섯 개입니다. 나머지 둘은 어디에 둡니까.
@hide all
? 누구와 한 팀이 될까?
- 병살 선배 팀 (우승 후보) | byeong+3
@show byeong center
byeong.smile: 좋아. 내가 스트라이크, 너는 스페어. 분업이야.
me: 저 스페어도 자신 없는데요.
@emo byeong fire
byeong.proud: 그럼 연습하면 되지. 발 박자부터. 하나, 둘, 셋, 놓고.
- 라무 씨 팀 (생일 주인공) | ramu+4
@show ramu center
ramu.happy: 와, 저랑 한 팀이에요? 생일 선물 받은 기분이에요!
me: 오늘 라무 씨 생일이잖아요. 꼭 이겨요.
@emo ramu heart
ramu.joy: 졌을 때 커피 당번도 같이 해 줄 거죠? 그럼 져도 좋아요!
- 쿼카 씨 · 츄리 씨 팀 (분위기 담당) | quokka+2, mok+2
@ill bowl2
(첫 프레임. 내가 굴린 공이 굴러가 핀 열 개를 전부 쓰러뜨렸다.)
[쿼카 · 츄리]: 스트라이크! 하이파이브!
@ill off
@show quokka left
@show mok right
quokka.joy: 크리티컬 히트! {name} 님 숨겨진 스탯 있었어요!
mok.joy: 사진 찍었어요! 오늘의 베스트 컷!
- 지부장님에게 공 잡는 법을 알려 드린다 | gpt+3
@show gpt center
me: 엄지는 여기, 가운데 두 손가락은 여기요. 나머지 둘은 그냥 편하게 두세요.
gpt.surprise: …편하게. 그런 지시는 처음 받아 봅니다.
@sfx pop
@emo gpt shine
gpt.happy: 핀이 일곱 개 넘어갔습니다. 70퍼센트. 제 첫 기록치고는 근거 있는 성과군요.
?end
@hide all
결과는 병살 선배 팀 우승. 꼴찌는… 지부장님 팀이었다. 내일 아침 커피는 지부장님이 산다.
(볼링장을 나서는데 손바닥이 얼얼하다. 하이파이브를 너무 많이 했다.)

# market
@bgm calm
@title 4월 21일 수요일 | 로비 플리마켓
@bg lobby day dip
낮 12시. 1층 로비에 접이식 테이블이 늘어섰다. 직원들이 집에서 가져온 물건을 파는 사내 플리마켓이다. 수익금은 전부 공원 고양이 밥값으로 간다고 한다.
@ill market
메루 선배는 스티커 앞에서 지갑을 열었다 닫았다 하고, 모나 씨는 작은 다육이 화분을 두 손으로 들고 있다. 아련 씨는 수채화 엽서를 한 장씩 빛에 비춰 본다.
@ill off
? 어느 테이블부터 볼까?
- 메루 선배와 스티커 테이블 | meru+3
@show meru center
meru.joy: 후배님! 이거 봐요, 「결재 완료」 도장 스티커! 이건 사야 해, 업무용이야!
me: 선배, 그거 벌써 세 장째예요.
@emo meru shine
meru.wink: 한 장은 후배님 거. 사수가 주는 첫 번째 결재 도장이야.
- 모나 씨와 화분 테이블 | mona+3
@show mona center
mona.happy: 이 다육이 이름이 「반려」래요. 반려 식물이라서요… 회사에서 지으니까 이렇게 됐어요.
me: 그럼 「승인」이랑 짝을 지어 주면 되겠네요.
@emo mona flower
mona.smile: …「승인」이요. 지금 하나 더 살게요. 둘이 같이 키울래요?
- 아련 씨와 엽서 테이블 | aryeon+3
@show aryeon center
aryeon.think: 이 엽서, 인쇄 아니야. 진짜 수채화. 번진 데 보이지? 이게 손으로 그린 증거야.
me: 아련 씨 그림도 여기 내놓으면 바로 팔리겠는데요.
@emo aryeon blush
aryeon.flustered: …안 팔아. 내 그림은 줄 사람한테만 줘.
- 고양이 밥값 모금함에 천 원을 넣는다 | mona+1, mok+1
@sfx coin
@show mok center
mok.joy: 꺄, 기부 1호 감사합니다! 「결재」가 오늘 저녁 참치캔 먹을 수 있어요!
?end
@hide all
(점심시간이 끝났다. 손에는 아무것도 안 샀는데 이상하게 뭔가 잔뜩 받은 기분이다.)

# bbq
@bgm fun
@title 4월 28일 수요일 | 옥상 바비큐
@bg rooftop eve dip
퇴근 후 6시. 옥상 정원에 그릴 두 대가 놓였다. 창립기념일 이틀 전, 준비 팀을 위한 작은 바비큐 파티다.
@ill bbq
병살 선배가 집게를 쥐고, 라무 씨가 접시를 들고 그릴 앞에 섰다. 싱유 씨는 영수증 뭉치를 들고 그 옆에서 미소 짓고 있다.
@ill off
@show singyu left
@show ramu right
singyu.smile: 소시지 마흔 개, 꼬치 서른 개. 1인당 정확히 일곱 개예요. 라무 씨, 지금 아홉 번째죠?
ramu.flustered: 세, 세고 있었어요?! 생일 다음 주라 봐주는 거 아니었어요?
@hide all
@bg rooftop night
해가 지고 도시에 불이 켜졌다. 그릴 불이 잦아들 무렵, 쿼카 씨가 커다란 가방에서 망원경을 꺼냈다.
@ill bbq2 breathe stars
quokka.joy: 오늘 날씨 최고예요! 저기, 저 밝은 별이 목성이에요. 렌즈 들여다봐요!
itwo.smile: 별 보러 옥상에 오는 회사, 여기밖에 없을 거예요.
(렌즈 너머로 작은 점 하나가 또렷해졌다. 줄무늬까지 보인다.)
@ill off
? 누구 옆에서 별을 볼까?
- 망원경을 챙겨 온 쿼카 씨 | quokka+3
@show quokka center
quokka.happy: 별은 서버 불빛이랑 비슷해요. 멀리서 보면 다 깜빡이는데, 가까이 보면 다 자기 자리가 있어요.
@emo quokka blush
quokka.flustered: …방금 좀 멋있는 말 했죠? 저도 놀랐어요.
- 별자리를 아는 이투 씨 | itwo+3
@show itwo center
itwo.smile: 저건 처녀자리, 저건 사자자리. …사실 다 아는 건 아니고, 앱 보고 있어요. 비밀이에요.
@emo itwo flower
itwo.happy: 그래도 같이 찾으니까 재밌네요. 이런 시간, 오래 기억할 것 같아요.
- 그릴을 정리하는 병살 선배 | byeong+3
@show byeong center
byeong.smile: 마지막 꼬치는 신입 몫. 남겨 뒀어.
@emo byeong blush
byeong.proud: 별은 보면 뭐 해. 목 아파. …그래도 오늘 하늘은 좀 괜찮네.
?end
@hide all
(이틀 뒤면 창립기념일. 옥상에서 내려가는 계단에서, 누군가 「벌써 아쉽다」고 중얼거렸다.)

# sud9
@bgm rain
@title 돌발 상황 | 우산 하나
@bg lobby night
퇴근 시간. 로비 유리문 밖으로 비가 쏟아진다. 우산꽂이가 텅 비어 있다.
@show mona center
@emo mona nervous
mona.worry: 아, 우산을… 아침에 비품실에 두고 왔어요. 비품실은 벌써 잠겼고요…
? 어떻게 할까?
- 내 우산을 같이 쓰자고 한다 | mona+4
@ill umbrella zoom rain
투명한 우산 하나. 손잡이를 같이 잡았다. 우산이 자꾸 그녀 쪽으로 기운다.
mona.flustered: 어, 어깨 젖으세요… 우산을 저 쪽으로만 하시면…
me: 괜찮아요. 저 오늘 비 맞고 싶었어요.
@ill off
@emo mona blush
mona.smile: …그런 날도 있죠. 저도 오늘은, 조금 그래요.
- 편의점으로 뛰어가 우산을 하나 더 사 온다 | mona+2
@sfx coin
(편의점까지 왕복 2분. 새 우산을 건네자 그녀가 두 손으로 받았다.)
mona.happy: 감사해요… 우산값은 내일 포스트잇이랑 같이 드릴게요.
?end

# sud10
@bgm tense
@title 돌발 상황 | 택배 대작전
@bg lobby day
@show singyu left
@show quokka right
로비 한가운데 상자 스무 개가 쌓여 있다. 창립기념일 기념품이 하루 일찍 도착했다고 한다.
singyu.focus: 수량 확인이 먼저예요. 주문서는 스무 상자, 지금 보이는 건 열아홉.
quokka.surprise: 한 상자는 어디 갔지?! 서버실로 잘못 간 건 아니겠죠…?
? 어떻게 할까?
- 송장 번호를 하나씩 대조한다 | singyu+3
singyu.smile: …좋아요. 이런 걸 같이 해 줄 사람이 있으면 숫자가 덜 무서워요.
- 쿼카 씨와 서버실로 뛰어간다 | quokka+3
@bg server day wipe
@show quokka center
quokka.joy: 있다! 서버 랙 옆에! 택배 기사님이 「전산실」을 「전달실」로 읽으셨나 봐요!
- 상자 탑을 다시 쌓으며 세어 본다 | singyu+1, quokka+1
(다시 세어 보니 스무 상자. 한 상자가 다른 상자 뒤에 숨어 있었다.)
?end
기념품은 지력상사 로고가 박힌 텀블러였다. 하나를 몰래 내 책상에 올려놓은 사람이 누구인지는 아직 모른다.

# sud11
@bgm fun
@title 돌발 상황 | 사내 방송 출연
@bg meeting day
@show mok left
@show meru right
mok.joy: {name} 씨! 사내 방송 「지력 라디오」 신입 인터뷰 코너, 오늘 게스트예요!
meru.wink: 후배님, 사수가 대본 써 줬어요. 1번 질문, 「회사의 첫인상은?」
? 「회사의 첫인상은?」
- "처음 봤을 때보다, 지금이 더 좋아요." | meru+2, mok+2
mok.joy: 꺄, 명대사! 엔딩 멘트로 쓸게요!
- "엘리베이터가 4층과 5층 사이에서 멈출 때가 제일 기억나요." | quokka+2, mok+1
@show quokka center
quokka.flustered: 그, 그건 제 책임 아니에요! 엘리베이터는 제 담당 아니에요!
- "다들 퇴근을 너무 정확히 해서 놀랐어요." | gpt+3
@show gpt center
gpt.proud: …지부장으로서 가장 듣고 싶은 소감입니다.
?end
@hide all
방송은 점심시간 내내 사내 스피커로 흘러나왔다. 복도를 지나갈 때마다 누군가 엄지를 들어 보였다.

# sud12
@bgm calm
@title 돌발 상황 | 탕비실 커피 머신 고장
@bg pantry day
@show gpt left
@show byeong right
탕비실 커피 머신에 빨간 불이 깜빡인다. 그 앞에 두 사람이 나란히 서서 아무 말도 하지 않는다.
gpt.tired: 커피 없이 오후 회의 세 개. 근거를 찾을 수 없는 일정입니다.
byeong.tired: …카피도 안 나와. 머리가 커피로 돌아가는데.
? 어떻게 할까?
- 물통을 갈고 원두 통을 흔들어 본다 | byeong+2, gpt+2
@sfx pop
(빨간 불이 초록 불로 바뀌었다. 머신이 우웅, 하고 다시 숨을 쉰다.)
byeong.proud: …살았다. 신입, 오늘 MVP.
gpt.smile: 첫 잔은 {name} 사원 몫입니다. 결재하죠.
- 로비 카페에서 커피 세 잔을 사 온다 | gpt+3, byeong+1
@sfx coin
gpt.flustered: …사 왔습니까. 다음 회의 끝나면 제가 갚겠습니다. 근거는 고마움입니다.
- 모나 씨를 부른다 (비품 담당) | mona+3
@show mona center
mona.happy: 아, 이건 물통이 비어서 그래요…! 여기, 이렇게… 됐다!
?end
`);
