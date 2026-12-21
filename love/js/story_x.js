// 8차 대본 — 퇴근 후 취미 장면(<id>_h), 전화·메시지(<id>_call · <id>_msg2 · sig_*), 수습 과제 「사내 소식지」(main1~4), 돌발 상황(sud1~8)
// 취미 장면은 엔진이 장소 배경을 먼저 깔아 준다(평일 저녁 · 주말 낮 어느 쪽이든 맞게). 그래서 첫 줄에 @bg 가 없다
'use strict';

STORY(`
# gpt_h | 한강 러닝 코스의 지부장
@show gpt center run
한강 러닝 코스. 가로등 아래에서 누군가 스마트워치를 보며 숨을 고르고 있다. 정장이 아니라 러닝복 차림이다.
@emo gpt !
gpt.surprise: …{name} 사원. 이건, 현장 조사입니다. 스포츠 용품 수입 건 때문에.
me: 지부장님, 운동화 밑창이 다 닳았는데요. 꽤 오래 뛰셨죠?
gpt.flustered: …석 달 됐습니다. 보고하지 않았을 뿐입니다.
@emo gpt sweat
gpt.think: 예전엔 저녁을 늘 책상 앞에서 보냈습니다. 그런데 요즘 6시에 퇴근하니까, 저녁 시간이 생겨서요.
gpt.worry: 시간이 생기니 뭘 해야 할지 모르겠더군요. 그래서 몸부터 챙기기로 했습니다. 계획표에도 적었습니다.
? 뭐라고 할까?
- "처음엔 천천히 해요. 걷다 뛰다 하는 거요" | gpt+3
gpt.proud: 인터벌. 걷기 2분, 뛰기 1분. 근거 있는 시작이군요. 그걸로 하죠.
- "저도 같이 뛸래요. 기록 공유해요" | gpt+2, flag:gpt_run
@emo gpt shine
gpt.happy: 공동 프로젝트군요. 좋습니다. 기록은 월요일 점심에 서로 검수하는 걸로.
- "지부장님이 뛰는 모습, 상상이 안 돼요" | gpt+1
gpt.smile: 저도 안 됐습니다. 그래서 해 보는 겁니다.
?end
@show gpt stretch
gpt.smile: …그리고 이 일은, 사내 소식지에는 싣지 말아 주세요. 지부장 체면이라는 게 있으니까.
me: (방금 수첩에 「지부장님 취미: 한강 러닝」이라고 적었는데…)

# meru_h | 소품 가게 원정대
@show meru center
@emo meru music
번화가 골목, 소품 가게 앞. 빨간 리본이 진열대 사이를 바쁘게 오간다.
meru.joy: 후배님!! 마침 잘 왔어요! 이 스티커 봐요, 「결재 완료」 도장 모양이야! 이건 사야 돼!
me: 선배, 장바구니가 벌써 꽉 찼는데요.
meru.wink: 기획자는 영감을 수집하는 사람이에요. 이건 낭비가 아니라 투자! 아이디어 노트 표지도 다 여기서 산 거예요.
meru.happy: 그리고 마지막 코스는 저기, 네컷 사진관! 오늘 찍은 사진은 노트 맨 앞에 붙일 거예요.
? 사진 포즈는?
- 선배가 시키는 대로 결재판 들고 절규 포즈 | meru+3
@fx flash
@sfx stamp
meru.joy: 푸하하! 이거 완전 걸작이다! 회의 자료 표지로 써도 되겠어!
- 둘이 손가락 하트 | meru+2
@emo meru blush
meru.flustered: …어, 의외로 이런 거 잘하네, 후배님. 이건… 노트 안쪽에 붙일게.
- 얼굴 반쯤 가리고 브이 | meru+1
meru.smile: 수줍은 신입 컨셉! 나쁘지 않아요!
?end
@hide all
@show meru center
meru.smile: 있잖아요. 나 이렇게 혼자 돌아다니는 거, 회사 사람한테 들킨 건 처음이에요.
meru.wink: 들킨 김에 공범 해요. 다음 원정에도 부를 거니까!

# singyu_h | 왼손의 박자
@fx bokeh
@ill piano
지하 재즈 바. 무대 위 피아노 앞에, 낮에는 영수증을 넘기던 손이 놓여 있다.
연주가 끝나자 몇 안 되는 손님들이 박수를 친다. 싱유 씨가 고개를 숙이다가 나와 눈이 마주쳤다.
@ill off
@show singyu center
@emo singyu !
singyu.surprise: …{name} 씨? 여기 어떻게…
me: 지나가다 피아노 소리에 끌려서요. 엄청 잘 치세요.
singyu.flustered: 틀린 음이 네 개 있었어요. 세어 봤어요.
singyu.think: 숫자는 틀리면 안 되잖아요. 1원이라도. 그런데 재즈는 틀려도 다음 음으로 이어 가면 돼요. 그게 좋아서 시작했어요.
? 무슨 말을 할까?
- "틀린 음은 못 들었어요. 그냥 좋았어요" | singyu+3
@emo singyu blush
singyu.happy: …그런 대답은 반려할 수가 없네요.
- "다음 곡, 신청해도 돼요?" | singyu+2
singyu.wink: 신청곡 접수. 수수료는 박수 두 번이에요.
@sfx fanfare
- "회사에서는 비밀로 할게요" | singyu+1
singyu.smile: 고마워요. 재무팀이 밤에 피아노 친다고 하면, 다들 계산기 두드리는 줄 알 거예요.
?end
@fx bokeh off
singyu.smile: 수요일이랑 금요일에 쳐요. …그냥, 정보 공유예요.

# byeong_h | 9회말의 어묵 국물
@fx steam
@show byeong center
포장마차 비닐 천막 안. 작은 TV에서 야구 중계가 나오고, 김병살 씨가 어묵 꼬치를 든 채 화면을 노려보고 있다.
byeong.focus: …신입. 조용히 앉아. 지금 9회말 2아웃 만루야.
(옆자리에 조용히 앉았다. 사장님이 말없이 국물 한 컵을 내 앞에 놓아 준다.)
@sfx boom
@ill pocha
byeong.joy: 쳤다! 넘어간다! 넘어간다아!
@ill off
@emo byeong fire
byeong.happy: 봤어? 끝내기야! 오늘 시안 세 번 까인 거, 이걸로 퉁친다!
me: 야구 진짜 좋아하시네요.
byeong.think: 아버지가 야구광이었어. 내 이름도 그래서 이 모양이고. 어릴 땐 싫었는데…
byeong.smile: 지금은 병살 쳐도 다음 타석은 온다는 거, 그거 하나는 배웠지.
? 뭐라고 할까?
- "다음에 배팅 센터 같이 가요" | byeong+3
byeong.proud: 콜. 대신 헛스윙하면 어묵 네가 산다.
- "오늘 시안, 저한테도 보여 주세요" | byeong+2
byeong.surprise: …진짜? 그럼 내일 아침에 보여 줄게. 솔직하게 말해야 돼. 직구로.
- 말없이 국물을 같이 마신다 | byeong+1
byeong.smile: …너 그거 알아? 그게 제일 좋은 대답이야.
?end
@fx steam off

# itwo_h | 심야 상영관의 상담사
@show itwo center
심야 상영 직전의 영화관 로비. 공포 영화 포스터 앞에서 팝콘을 든 이투 씨가 포스터 속 귀신과 눈싸움을 하고 있다.
@emo itwo !
itwo.surprise: 어머, {name} 씨. …들켰네요. 저 이거 보러 왔어요. 「4층 끝방」. 평점은 별로인데 결말이 반전이래요.
me: 이투 씨가 공포 영화요? 의외인데요.
itwo.smile: 하루 종일 남의 고민을 들으면요, 무서운 게 하나도 안 무서워져요. 그래서 진짜로 무서운 걸 보러 와요. 심장이 아직 뛰는지 확인하려고.
itwo.wink: 추리소설도 좋아해요. 범인 맞히는 거, 면담이랑 비슷하거든요. 말끝이 흔들리는 사람이 꼭 뭔가 숨겨요.
@emo itwo dots
itwo.think: …그런데 이상하죠. 남의 비밀은 잘 찾으면서, 제 얘기는 아무한테도 안 해요. 그것도 미스터리예요.
? 어떻게 할까?
- "같이 봐요. 무서우면 팔걸이 양보할게요" | itwo+3
@sfx tick
@fx shake
(불이 꺼지고 4층 끝방 문이 열리는 순간, 왼팔이 꽉 붙잡혔다.)
@emo itwo blush
itwo.flustered: …방금 건 반사 신경이에요. 상담사도 놀랄 땐 놀라요. 놓을까요? …아니면 조금만 더요.
- "그 미스터리, 제가 풀어 봐도 돼요?" | itwo+2
itwo.happy: 후훗, 단서는 이미 하나 줬어요. 「아무한테도 안 한 얘기」를 방금 {name} 씨한테 했잖아요.
- "범인 맞히기 내기해요. 진 사람이 팝콘" | itwo+1
itwo.proud: 좋아요. 저는 「제일 친절한 사람」에 걸게요. 공포 영화는 늘 그렇거든요.
?end
itwo.smile: 심야 상영, 금요일마다 와요. …인사팀 정보 공유예요. 비밀 유지 서약 필수, 후훗.

# quokka_h | 길드 마스터의 정체
@fx bokeh
@show quokka center
PC방 구석 자리. 모니터 세 대에 공략표를 띄운 채 고양이 귀 헤드셋이 쉴 새 없이 움직이고 있다.
quokka.focus: 탱커 앞으로! 힐러는 기둥 뒤! 3초 뒤 광역기—지금!
@sfx boom
quokka.joy: 클리어! 다들 수고하셨어요! …어?
@emo quokka !
quokka.surprise: {name} 님?! 어, 어디서부터 보셨어요?
me: "탱커 앞으로"부터요. 완전 지휘관이던데요.
quokka.flustered: 회사에서는 "껐다 켜 보셨어요?"밖에 못 하는데, 여기서는 말이 잘 나와요. 헤드셋이 방패 같은 거라서요.
? 뭐라고 할까?
- "저도 길드 들어가도 돼요?" | quokka+3
quokka.joy: 진짜요?! 초대 보낼게요! 닉네임은요? 아, 제가 지어 드려도 돼요? 「결재요정」 어때요?
- "회사에서도 그렇게 말하면 멋있을 텐데" | quokka+2
@emo quokka blush
quokka.think: …연습해 볼게요. 「서버 점검 들어갑니다, 다들 기둥 뒤로」 이런 거요? 헤헤.
- "헤드셋 벗은 쿼카 씨도 궁금해요" | quokka+1
quokka.flustered: 그, 그건 아직 레벨이 부족해요…
?end
@fx bokeh off

# ramu_h | 아홉 번째 팀의 맛집 수첩
@show ramu center
퇴근길 골목의 오래된 순대국집 앞. 줄 맨 끝에서 곰돌이 텀블러를 든 라무 씨가 수첩을 펴고 있다.
ramu.happy: {name} 씨! 타이밍 완벽해요! 지금 줄 서면 딱 아홉 번째 팀이에요. 30분이면 들어가요!
@sfx page
ramu.joy: 이거요? 맛집 수첩이에요! 거래처 동네마다 맛집이 하나씩 있거든요. 벌써 이 권이 세 권째예요. 별점, 웨이팅 시간, 사장님 성함까지!
@sfx pop
문이 열리자 뽀얀 국물 냄새가 골목까지 쏟아져 나왔다.
ramu.think: 사실 영업이 힘든 날이 많아요. 웃으면서 문 두드려도, 닫힌 문이 더 많아요.
ramu.smile: 그럴 땐 맛있는 걸 먹으러 가요. 뜨끈한 국물 한 숟갈이면, 내일 다음 문을 두드릴 힘이 나거든요.
? 뭐라고 할까?
- "오늘은 제가 살게요. 라무 씨 추천 메뉴로" | ramu+3
@emo ramu heart
ramu.joy: 와, 진짜요? 그럼 순대국 특 두 그릇에 머릿고기 작은 거! 다 먹고 2차는 호떡이에요. 그건 제가 살게요!
- "닫힌 문 얘기, 더 해 줘요" | ramu+2
ramu.surprise: …들어 주는 거예요? 헤헤, 그럼 오늘 있었던 일부터— 아, 줄 줄어든다! 들어가서 마저 할게요!
- 수첩 맨 뒷장에 같이 별을 그려 준다 | ramu+1
ramu.wink: 오, 공동 평가단이다! 앞으로 이 수첩, {name} 씨 도장 받아야 별을 붙일 수 있어요. 그게 규칙!
?end

# mok_h | 줄 서는 시간도 행사
@show mok center
@emo mok music
번화가의 새로 생긴 디저트 가게 앞. 줄 중간에서 목츄리 씨가 양손을 흔든다.
mok.joy: {name} 씨! 여기, 여기! 제 앞자리 비워 놨어요! …아니 새치기 아니에요, 일행이에요!
mok.happy: 오늘 오픈한 크림 붕어빵 가게예요. 맛집 지도에 별 붙이는 게 제 취미거든요. 벌써 핀이 312개예요!
me: 312개요?
mok.wink: 회식 장소, 깜짝 간식, 신입 환영 디저트… 전부 이 지도에서 나와요. 운영팀의 비밀 무기!
@emo mok dots
mok.smile: …사실 저, 혼자 밥 먹는 걸 잘 못 해요. 그래서 맛집을 찾아 두면, 누구라도 같이 가 줄 것 같아서.
? 뭐라고 할까?
- "그럼 313번째 핀은 같이 꽂아요" | mok+3
@fx confetti
mok.joy: 꺄아! 약속했어요! 핀 이름은 「{name} 씨랑 처음 간 곳」!
- "줄 서는 동안 노래 한 곡 해 줘요" | mok+2
mok.happy: 사가(社歌) 1절 갑니다! 「지력이여, 영원하라~」
- "츄리 씨 지도, 저도 공유해 주세요" | mok+1
mok.smile: 공유 링크 보낼게요! 대신 별점은 정직하게!
?end
@fx confetti off

# aryeon_h | 다리 불빛의 색
@ill sketch pan bokeh
한강 둔치 계단. 스케치북을 무릎에 올린 아련 씨가 다리 불빛을 보며 연필을 움직이고 있다.
aryeon.think: …쉿. 지금 불빛 색 바뀌는 타이밍이야. 3분마다 한 번.
(조용히 한 칸 떨어져 앉았다. 다리 조명이 파랑에서 분홍으로 넘어간다.)
@ill off
@show aryeon center
@fx sparkle
aryeon.smile: …됐다. 저 색. 회사 모니터로는 절대 안 나오는 색이야.
aryeon.tired: 낮에는 남이 원하는 색을 만들잖아. 그러니까 밤에는 내가 보고 싶은 색을 그려.
me: 한 장만 보여 주면 안 돼요?
@emo aryeon blush
aryeon.flustered: …한 장만이야. 뒷장은 넘기지 마.
(펼쳐진 페이지에는 다리 불빛과, 그 아래 계단에 앉은 작은 사람 하나가 그려져 있었다.)
? 뭐라고 할까?
- "이거… 저예요?" | aryeon+3
aryeon.flustered: 구, 구도상 사람이 하나 필요했어. 마침 네가 거기 있었고. 그뿐이야.
- "색이 정말 예뻐요" | aryeon+2
aryeon.proud: 당연하지. …고마워.
- 아무 말 없이 고개를 끄덕인다 | aryeon+1
aryeon.smile: 그래. 그런 반응이 제일 편해.
?end

# mona_h | 고양이 이름은 결재
@ill cat breathe firefly
공원 화단 옆. 모나양 씨가 쪼그려 앉아 있고, 그 앞에 치즈색 고양이 한 마리가 밥을 먹고 있다.
@ill off
@show mona center
mona.surprise: 앗…! {name} 씨…! 쉬, 쉿… 이 아이 겁이 많아요.
mona.smile: 이름은 「결재」예요. 회사 서류 위에 자꾸 올라와서… 총무팀에서 몰래 그렇게 불러요.
mona.think: 저는요, 시들어 가는 거나 배고픈 걸 보면 그냥 못 지나가요. 화분도, 고양이도, 사람도.
@emo mona blush
mona.flustered: …사람은 빼 주세요. 방금 그거 이상한 말이었어요.
? 어떻게 할까?
- 조심스럽게 손을 내밀어 본다 | mona+3
@emo mona heart
(결재가 내 손 냄새를 맡더니, 이마를 툭 부딪쳤다.)
mona.happy: …결재가 승인했어요. 이런 건 처음이에요. 저한테도 사흘 걸렸는데.
- "사람도 빼지 마요. 저도 챙겨 줬잖아요" | mona+2
mona.flustered: 그, 그건… 포스트잇에도 못 적을 말이에요…
- 사료 봉지를 같이 들어 준다 | mona+1
mona.smile: 감사합니다. 다음엔 참치맛으로 사 올게요.
?end

// ══════════ 걸려 오는 전화 (하트 2.7개 · 첫 이야기 이후) ══════════
# gpt_call
gpt.think: {name} 사원. 지피티입니다. 늦은 시간에 미안합니다. 업무 건은 아닙니다.
gpt.worry: …그게 문제군요. 업무 건이 아닌데 전화를 건 건 7년 만이라서, 용건을 정리하지 못했습니다.
? 뭐라고 할까?
- "용건 없어도 돼요. 그냥 얘기해요" | gpt+3
gpt.flustered: …그럼. 오늘 저녁에 한강을 5킬로미터 뛰었습니다. 처음으로 한 번도 안 쉬었습니다. 그걸 말하고 싶었던 것 같습니다.
- "지부장님, 혹시 아직 사무실이에요?" | gpt+1
gpt.surprise: …정확합니다. 지금 나가겠습니다. 전화한 보람이 있군요.
?end
gpt.smile: 잘 자요, {name} 사원. 내일 9시에 봅시다. …8시 50분도 괜찮습니다.

# meru_call
meru.happy: 후배님! 자요? 안 자죠? 목소리 들으니까 안 자는 거 맞네!
meru.think: 있잖아요, 오늘 기획안 피드백 받았는데… 지부장님이 「무난합니다」 했어요. 무난하대. 나한테!
meru.flustered: 무난한 거 제일 싫어하는 사람이 나인데… 그래서 그냥, 목소리 듣고 싶었어요.
? 뭐라고 할까?
- "선배 기획은 절대 무난하지 않아요. 제가 증인이에요" | meru+3
meru.joy: …히잉, 그 말 녹음할걸. 내일 출근하면 기획안 다시 뜯어고친다! 고마워요!
- "내일 아침에 같이 보면서 고쳐요" | meru+2
meru.wink: 공동 작업! 커피는 내가 살게. 사수의 품격!
?end

# singyu_call
singyu.think: {name} 씨. 싱유예요. 지금 통화 괜찮아요? 3분이면 돼요.
singyu.smile: 다음 주 금요일 재즈 바에서 짧게 공연해요. 한 곡이요. 그래서… 관객 석이 하나 비는데.
singyu.flustered: 아니, 비는 게 아니라 비워 둔 거예요. 정확히 말하면.
? 어떻게 대답할까?
- "꼭 갈게요. 맨 앞자리로요" | singyu+3
singyu.happy: …맨 앞자리는 긴장돼서 틀릴 것 같은데. 그래도 거기 앉아 주세요.
- "어떤 곡이에요?" | singyu+1
singyu.wink: 그건 와서 들어야 알아요. 정답은 현장 확인이에요.
?end
singyu.smile: 3분 12초 통화했네요. 예상보다 12초 길었어요. …좋은 오차예요.

# byeong_call
byeong.think: 어, 나야. 자? …안 자는구나. 잠깐만.
byeong.focus: 들어 봐. 「퇴근길이 기다려지는 이유가 생겼다」. 카피야. 어때.
byeong.flustered: 너한테 제일 먼저 들려주고 싶었어. …아니, 객관적인 의견이 필요해서.
? 뭐라고 할까?
- "좋아요. 근데 그 이유가 뭔데요?" | byeong+3
byeong.surprise: …그걸 물어보면 어떡해. 그건 2탄 카피야. 다음에 알려 줄게.
- "조금 더 짧으면 좋겠어요" | byeong+2
byeong.proud: 역시. 직구로 말해 주는 사람이 필요했어. 고칠게.
?end

# itwo_call
itwo.smile: {name} 씨, 이투예요. 혹시… 잠깐 얘기할 수 있어요?
itwo.think: 오늘 면담이 좀 길었어요. 다른 사람 고민을 들어 주다가, 제가 지쳐 버렸나 봐요.
itwo.flustered: 이런 전화, 누구한테 해 본 적이 없어서요. 들어 주는 건 제 일인데.
? 어떻게 할까?
- "오늘은 이투 씨가 말하는 날이에요" | itwo+3
@emo itwo heart
itwo.happy: …고마워요. 그럼 처음부터 말할게요. 아침에 커피를 쏟았는데요—
(통화는 한 시간을 넘겼다. 대부분 사소하고, 그래서 좋은 이야기였다.)
- "내일 점심, 제가 맛있는 거 살게요" | itwo+2
itwo.smile: 후훗, 그거 상담 수당이에요? 좋아요, 받을게요.
?end

# quokka_call
quokka.surprise: 으, 으앗, 걸렸다! 아니 제가 건 거 맞아요! 쿼카예요!
quokka.flustered: 그, 레이드 끝나고 다들 나갔는데… 갑자기 조용해서요. {name} 님 목소리가 듣고 싶어서… 아니 이건 버그예요!
? 뭐라고 할까?
- "버그 아니에요. 저도 듣고 싶었어요" | quokka+3
@emo quokka blush
quokka.joy: …패치 노트에 적어 둘게요. 「정상 작동 확인」.
- "버그면 껐다 켜 보세요" | quokka+1
quokka.happy: 아하하! 제 대사 뺏겼다! …껐다 켜도 안 고쳐지는 버그예요, 이건.
?end

# ramu_call
ramu.happy: {name} 씨! 라무예요! 저 오늘 대박 났어요!
ramu.joy: 석 달 동안 문 안 열어 주던 거래처 사장님이 계약서에 도장 찍었어요! 꿀차 한 병 들고 열두 번 갔거든요!
ramu.flustered: 팀장님보다, 엄마보다 {name} 씨한테 먼저 전화했어요. 왜 그랬는지는… 저도 모르겠어요.
? 뭐라고 할까?
- "라무 씨라서 된 거예요. 축하해요!" | ramu+3
@emo ramu heart
ramu.joy: 헤헤… 그 말 들으려고 전화했나 봐요. 내일 꿀빵 쏩니다!
- "엄마한테도 얼른 전화해요" | ramu+1
ramu.wink: 앗, 맞다! 지금 바로 할게요! 그래도 1등은 {name} 씨!
?end

# mok_call
mok.joy: 여보세요오! 목츄리예요! 지금 바빠요? 안 바쁘죠?
mok.happy: 창립기념일 파티 디저트 테이블 메뉴 정하는데요, 마카롱이랑 붕어빵 중에 못 고르겠어요! 한 표만 주세요!
? 어느 쪽?
- 마카롱 | mok+2
mok.joy: 역시! 제 마음을 읽었어! 피스타치오로 할게요!
- 붕어빵 | mok+2
mok.happy: 의외의 선택! 좋아요, 팥이랑 슈크림 반반!
- "둘 다요" | mok+3
@fx confetti
mok.joy: 꺄! 정답! 왜 그 생각을 못 했지! 예산은… 제가 싱유 씨한테 빌어 볼게요!
?end
mok.smile: …사실 메뉴는 핑계였어요. 그냥 전화하고 싶었어요. 헤헤, 잘 자요!

# aryeon_call
aryeon.think: …나야. 안 자지.
aryeon.smile: 지금 창밖에 달 떴어. 색이 이상해. 노랑도 아니고 주황도 아닌.
aryeon.flustered: 그 색 이름을 아는 사람이 없어서. …너라면 뭐라고 부를지 궁금해서 건 거야.
? 그 색의 이름은?
- "오늘 퇴근길 색이요" | aryeon+3
@emo aryeon blush
aryeon.flustered: …그거 좋다. 팔레트에 그 이름으로 저장할게.
- "아련 씨 머리끈 색이요" | aryeon+2
aryeon.surprise: …내 머리끈 색까지 기억해? 관찰력 합격.
- "그냥 달색이요" | aryeon+1
aryeon.smile: 0점. …그래도 웃었으니까 봐준다.
?end

# mona_call
mona.flustered: 아, 아… 여보세요…! 저, 모나양이에요…! 전화 거는 연습을 사흘 했어요…!
mona.happy: 「결재」가 오늘 처음으로 제 무릎에 올라왔어요. 그 얘기를 누구한테 하고 싶었는데… 제일 먼저 떠오른 사람이 {name} 씨여서요.
? 뭐라고 할까?
- "사흘이나 연습한 전화, 받아서 다행이에요" | mona+3
@emo mona heart
mona.flustered: …으, 그 말은 너무 반칙이에요… 포스트잇이 모자라요…
- "결재 사진 보내 주세요!" | mona+2
mona.smile: 네, 네! 제일 잘 나온 거로 보낼게요. 사진 이름은 「승인」이에요.
?end

// ══════════ 메시지 2 (하트 3.4개 · 두 번째 이야기 이후) ══════════
# gpt_msg2
@phone open gpt
@msg gpt {name} 사원. 내일 기획전략팀 회의 자료, 한 장 추가해 주세요.
@msg gpt 제목은 「팀장 후보 검토」입니다.
@msg gpt …농담입니다. 아직은.
? 답장
- 지부장님 농담, 처음 들어 봐요 | gpt+2
@msg me 지부장님 농담, 처음 들어 봐요
@msg gpt 저도 처음 해 봤습니다. 반응이 좋으니 분기마다 한 번 하겠습니다.
- 아직은, 이 무슨 뜻이에요? | gpt+3
@msg me 아직은, 이 무슨 뜻이에요?
@msg gpt 근거가 더 쌓이면 말하겠습니다. 지금은 잘 자라는 뜻입니다.
?end

# meru_msg2
@phone open meru
@msg meru 후배님ㅠㅠ 나 방금 깨달았어
@msg meru 요즘 아이디어 노트에 후배님 이름이 너무 많이 나와
@msg meru 이거 업무 노트 맞나…?
? 답장
- 제 이름 저작권료 주세요 | meru+2
@msg me 제 이름 저작권료 주세요
@msg meru ㅋㅋㅋ 딸기라떼로 퉁 치자!!
- 그 노트 저도 보고 싶어요 | meru+3
@msg me 그 노트 저도 보고 싶어요
@msg meru 안 돼!! 절대 안 돼!! …나중에. 아주 나중에.
?end

# singyu_msg2
@phone open singyu
@msg singyu 결산 끝났어요.
@msg singyu 이번 달 장부에서 계산이 안 맞는 항목이 하나 있었어요.
@msg singyu 「{name} 씨와 보낸 시간」. 가치 평가가 안 돼요.
? 답장
- 그건 비과세로 해 주세요 | singyu+3
@msg me 그건 비과세로 해 주세요
@msg singyu …재무팀 사람한테 그런 답장 보내면 반칙이에요.
- 회계 원칙상 어떻게 처리돼요? | singyu+2
@msg me 회계 원칙상 어떻게 처리돼요?
@msg singyu 무형자산이요. 감가상각 없음.
?end

# byeong_msg2
@phone open byeong
@msg byeong 야
@msg byeong 2탄 카피 나왔어
@msg byeong 「그 이유는 매일 5층에 있다」
@msg byeong …광고 아님
? 답장
- 5층에 누가 있는데요? | byeong+3
@msg me 5층에 누가 있는데요?
@msg byeong 그걸 꼭 말로 해야 알아?
@msg byeong 직구로 던졌는데 왜 못 받아
- 광고 아니면 뭔데요 | byeong+2
@msg me 광고 아니면 뭔데요
@msg byeong 몰라. 내일 옥상에서 말해 줄게.
?end

# itwo_msg2
@phone open itwo
@msg itwo {name} 씨, 인사팀 비밀 하나 알려 줄까요?
@msg itwo 수습 평가 항목에 「동료와의 관계」가 있는데요
@msg itwo 이번엔 제가 그 칸을 쓰기가 좀 어려워요. 객관적일 자신이 없어서요.
? 답장
- 왜 객관적일 수가 없어요? | itwo+3
@msg me 왜 객관적일 수가 없어요?
@msg itwo …그건 면담실에서 말할게요. 문 닫고요.
- 그냥 「매우 우수」로 써 주세요 | itwo+2
@msg me 그냥 「매우 우수」로 써 주세요
@msg itwo 후훗, 청탁은 반려예요. …근데 원래 그렇게 쓸 생각이었어요.
?end

# quokka_msg2
@phone open quokka
@msg quokka {name} 님 {name} 님
@msg quokka 제 노트북 배경화면 바꿨어요
@msg quokka 수호신 말고 다른 걸로요
@msg quokka 뭔지는 안 알려 줄 거예요 히히
? 답장
- 설마 제 사진은 아니죠? | quokka+3
@msg me 설마 제 사진은 아니죠?
@msg quokka (입력 중…)
@msg quokka (입력 중…)
@msg quokka 서버 점검 들어갑니다 다들 기둥 뒤로
- 원격으로 확인해 봐도 돼요? | quokka+2
@msg me 원격으로 확인해 봐도 돼요?
@msg quokka 안 돼요!!! 보안 정책 위반!!!
?end

# ramu_msg2
@phone open ramu
@msg ramu {name} 씨 내일 아침 8시 반에 로비로 와요!
@msg ramu 빵집 사장님이 신메뉴 시식 부탁하셨는데
@msg ramu 제가 「제일 맛있게 먹는 사람」 데려간다고 했어요
? 답장
- 제가 그 사람이에요? | ramu+3
@msg me 제가 그 사람이에요?
@msg ramu 당연하죠! 영업팀 조사 결과 1위예요!
- 8시 반 너무 이른데… 갈게요 | ramu+2
@msg me 8시 반 너무 이른데… 갈게요
@msg ramu 헤헤 꿀차도 챙겨 갈게요! 졸음 방지용!
?end

# mok_msg2
@phone open mok
@msg mok 긴급 공지!! 📢
@msg mok 창립기념일 파티 자리 배치표를 짜는데요
@msg mok {name} 씨 옆자리를 누가 할지 신청이 몰려서
@msg mok 운영팀장 권한으로 제가 하기로 했어요!! 권력 남용!!
? 답장
- 남용 승인합니다 | mok+3
@msg me 남용 승인합니다
@msg mok 꺄!! 결재 완료!! 도장 쾅!!
- 신청한 사람 명단 공개해 주세요 | mok+2
@msg me 신청한 사람 명단 공개해 주세요
@msg mok 그건 운영팀 기밀이에요 🤫 근데 꽤 많아요!
?end

# aryeon_msg2
@phone open aryeon
@msg aryeon 지금 그리는 거
@msg aryeon 사내 소식지 표지
@msg aryeon 모델이 필요해. 내일 점심 비워.
? 답장
- 모델이 저예요? | aryeon+3
@msg me 모델이 저예요?
@msg aryeon 다른 사람이면 너한테 말했겠냐
@msg aryeon …움직이지 마. 그거만 지키면 돼
- 포즈는 정해 주세요 | aryeon+2
@msg me 포즈는 정해 주세요
@msg aryeon 평소처럼. 네가 제일 잘하는 거
?end

# mona_msg2
@phone open mona
@msg mona {name} 씨… 오늘 책상에 포스트잇 붙였는데 보셨어요…?
@msg mona 아, 아직 안 보셨으면 내일 보지 말고 버려 주세요…!
@msg mona 아니에요, 봐 주세요…
? 답장
- 봤어요. 저도 같은 마음이에요 | mona+3
@msg me 봤어요. 저도 같은 마음이에요
@msg mona …………
@msg mona 지금 이불 속에서 소리 질렀어요
- 내일 아침에 제일 먼저 볼게요 | mona+2
@msg me 내일 아침에 제일 먼저 볼게요
@msg mona 네… 그럼 저 오늘 못 잘 것 같아요…
?end

// ══════════ 단체 대화방: 직원끼리 가까워졌을 때 ══════════
# sig_pair1
@phone group meru byeong
@msg meru 병살 씨 이번 공모전 카피 좀 봐 줘요ㅠㅠ
@msg byeong 기획이 별로면 카피로 못 살려
@msg meru 아 진짜 너무해!! 후배님 이 사람 좀 봐요
@msg byeong …근데 3번 아이디어는 괜찮더라
@msg meru 헐 칭찬했다 방금 칭찬했다
? 답장
- 두 분 사이 좋네요 ㅋㅋ | meru+1, byeong+1
@msg me 두 분 사이 좋네요 ㅋㅋ
@msg byeong 아님
@msg meru 아님!!
- 3번 아이디어 저도 좋아요 | meru+2
@msg me 3번 아이디어 저도 좋아요
@msg meru 봤죠?! 2대 1!
?end

# sig_pair2
@phone group singyu ramu
@msg singyu 라무 씨. 이 영수증 꿀 묻어 있어요.
@msg ramu 헉 또요?! 텀블러가 새나 봐요ㅠㅠ
@msg singyu 이번 달만 네 번째예요.
@msg singyu …텀블러 새 거 하나 사요. 그건 경비 처리 해 줄게요.
@msg ramu 싱유 씨… 천사…
? 답장
- 싱유 씨 의외로 다정하네요 | singyu+2
@msg me 싱유 씨 의외로 다정하네요
@msg singyu 의외라는 말은 반려예요.
- 라무 씨 영수증 지퍼백 선물할게요 | ramu+2
@msg me 라무 씨 영수증 지퍼백 선물할게요
@msg ramu 와 완벽한 해결책!
?end

# sig_pair3
@phone group quokka mok
@msg mok 쿼카 씨! 파티 빔프로젝터 테스트 언제 해요?
@msg quokka 내일 점심이요! 근데 츄리 씨가 또 빨리빨리 버튼 찾으면 안 돼요
@msg mok 그런 버튼 없다며!!
@msg quokka 그러니까요!!
@msg mok {name} 씨도 테스트 같이 해요! 관객 역할!
? 답장
- 관객 역할 자신 있어요 | mok+1, quokka+1
@msg me 관객 역할 자신 있어요
@msg quokka 박수 타이밍 연습해 오세요!
- 빨리빨리 버튼 제가 만들어 드릴게요 | mok+2
@msg me 빨리빨리 버튼 제가 만들어 드릴게요
@msg mok 꺄 드디어!!
@msg quokka 안 돼요 그거 누르면 서버 다운돼요
?end

# sig_pair4
@phone group itwo aryeon
@msg itwo 아련 씨, 오늘 점심도 안 먹었죠?
@msg aryeon 시안 마감
@msg itwo 인사팀은 다 알아요. 탕비실에 샌드위치 뒀어요.
@msg aryeon …먹었어. 고마워.
@msg itwo {name} 씨도 아련 씨 좀 챙겨 줘요. 이 사람 안 챙기면 안 먹어요.
? 답장
- 제가 점심 감시 담당 할게요 | aryeon+2, itwo+1
@msg me 제가 점심 감시 담당 할게요
@msg aryeon …감시는 싫은데 너면 봐준다
- 이투 씨는 챙겨 주는 사람 있어요? | itwo+2
@msg me 이투 씨는 챙겨 주는 사람 있어요?
@msg itwo …방금 생긴 것 같네요. 후훗.
?end

# sig_pair5
@phone group gpt mona
@msg gpt 모나양 사원. 지부장실 화분, 누가 물을 주고 있습니까?
@msg mona 아, 저, 저예요… 죄송합니다, 허락 없이…
@msg gpt 아닙니다. 덕분에 7년 만에 꽃이 피었습니다. 고맙습니다.
@msg mona …!!
@msg gpt {name} 사원도 와서 보세요. 근거 자료입니다.
? 답장
- 내일 꼭 보러 갈게요 | gpt+1, mona+1
@msg me 내일 꼭 보러 갈게요
@msg mona 꽃 이름은 「결재」예요… 고양이랑 같은 이름…
- 모나양 씨 대단해요 | mona+2
@msg me 모나양 씨 대단해요
@msg mona 저, 저는 물만 줬을 뿐이에요…!
?end

// ══════════ 업무에 따른 연락 ══════════
# sig_work1
@phone open gpt
@msg gpt {name} 사원. 오늘 제출한 보고서 읽었습니다.
@msg gpt 표 열 너비가 맞춰져 있더군요. 3초를 벌었습니다.
@msg gpt 이 정도면 수습 평가 업무 항목은 걱정하지 않아도 됩니다.
? 답장
- 지부장님한테 배운 거예요 | gpt+2
@msg me 지부장님한테 배운 거예요
@msg gpt …그렇다면 제 평가도 올려야겠군요.
- 칭찬은 결재 도장으로 주세요 | gpt+1
@msg me 칭찬은 결재 도장으로 주세요
@msg gpt 내일 아침 책상을 확인하세요.
?end

# sig_work2
gpt.focus: {name} 사원. 지피티입니다. 업무 건입니다. 이번에는 정말로.
gpt.think: 다음 분기 신규 거래처 제안서, 초안을 {name} 사원에게 맡기고 싶습니다. 수습사원에게 맡기는 건 처음입니다.
gpt.smile: 요즘 아침 일찍 불 켜는 사람이 누군지, 저도 알고 있습니다.
? 대답은?
- "해 보겠습니다. 근거 있게요" | gpt+3
@work 2
gpt.proud: 좋습니다. 그 말을 기다렸습니다. …그리고 정시 퇴근은 지키세요. 그것까지가 업무입니다.
- "제가 해도 될까요?" | gpt+1
@work 1
gpt.smile: 제가 맡긴다고 했습니다. 근거는 제가 댔습니다. 걱정은 제 몫입니다.
?end

# sig_lazy
@phone open meru
@msg meru 후배님~ 오늘 지부장님이 후배님 자리 보면서 한숨 쉬던데…?
@msg meru 요즘 사람 만나느라 바쁜 거 알지만ㅋㅋ
@msg meru 일도 조금만! 아침에 일찍 오거나, 퇴근 전에 조금 남거나!
? 답장
- 내일부터 일찍 갈게요! | meru+2
@msg me 내일부터 일찍 갈게요!
@msg meru 좋아! 내일 8시 10분, 사무실에서 보자!
- 선배가 대신 해 주면 안 돼요? | meru+1
@msg me 선배가 대신 해 주면 안 돼요?
@msg meru 이 후배가 진짜!! …회의록 한 번만이다
?end

# sig_news
@phone open itwo
@msg itwo {name} 씨, 소식지 초안 슬쩍 봤어요.
@msg itwo 「지력상사 사람들의 퇴근 후」 코너요.
@msg itwo 다섯 명이나 취재했네요. 사람들이 자기 얘기를 이렇게 해 준 건 처음 봐요.
? 답장
- 다들 먼저 말해 줬어요 | itwo+2
@msg me 다들 먼저 말해 줬어요
@msg itwo 그게 재능이에요. 말하게 만드는 사람.
- 이투 씨 코너도 넣을까요? | itwo+3
@msg me 이투 씨 코너도 넣을까요?
@msg itwo …제 얘기는 아직 부끄러워요. 마지막 호에 넣어 주세요.
?end
`);
