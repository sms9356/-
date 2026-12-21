// v4.5 감정 루트의 깊이 — 갈등(love2_<id>_conflict) · 화해(love2_<id>_repair) 20편
// 갈등은 무작위 질투가 아니라 그 사람의 성격·직무에서 생긴다. 두 선택지 모두 의미 있는 길(표현 / 배려).
// 강요·압박은 정답이 아니다. 효과는 flag:rc_<장면>_<번호> 만 — 관계 기록은 romance_arc.js 가 남긴다(점수 아님).
// 만난 자리의 배경·옷을 그대로 쓰므로 @bg / @show 는 넣지 않는다.
'use strict';

STORY(`
# love2_meru_conflict | 사수와 동료 사이
(회의가 끝나고 메루 씨가 아이디어 노트를 조용히 덮었다.)
meru.think: 후배님이 혼자 발표한 거, 멋있었어요. 그런데 좀 이상해요. 제가 없어도 되는 것 같아서.
meru.flustered: 아, 이상한 말이죠. 사수가 할 소리는 아닌데.
? 어떻게 말할까?
- 배운 걸 바탕으로 혼자 해 보고 싶었어요. | flag:rc_love2_meru_conflict_0
meru.smile: 아, 제가 너무 사수 모드였나 봐요. 그건 정말 좋은 소식인데.
- 퇴근 후에 편하게 얘기할까요? | flag:rc_love2_meru_conflict_1
meru.smile: 좋아요. 지금은 일부터 마무리해요. 저도 조금 생각해 볼게요.
?end
(노트 옆에 새 별표가 하나 그려졌다.)

# love2_meru_repair | 별표 옆의 빈칸
(잠깐 짬이 난 사이, 메루 씨가 노트 한쪽을 펼쳤다.)
@if flag:rc_love2_meru_conflict_0
meru.smile: 혼자 해 보고 싶다고 했잖아요. 다음번엔 제가 먼저 응원할게요.
@else
meru.smile: 퇴근 후에 이야기하자고 했던 거, 좋았어요. 생각 정리할 시간이 생겼거든요.
@endif
meru.think: 사수랑 후배 말고, 다른 칸도 하나 있으면 좋겠어요. 아직 이름은 안 붙였지만.
? 지금 어떻게 할까?
- 우리 서로 잘하는 걸 배우죠. | flag:rc_love2_meru_repair_0
meru.happy: 좋아요! 그럼 이번엔 동료 모드네요.
- 속도를 천천히 맞춰요. | flag:rc_love2_meru_repair_1
meru.smile: 좋아요. 여유 있는 빈칸도 좋은 기획이니까.
?end
(서로의 속도가 조금씩 맞춰졌다.)

# love2_singyu_conflict | 맞지 않는 1원
(월말 결산 마감 전날. 싱유 씨 모니터에 같은 표가 열두 번째 열려 있다.)
singyu.focus: 1원이 안 맞아요. 1원. 제가 어디서 틀렸는지 모르겠어요.
singyu.think: 도와주신다는 말은 고마운데요… 지금은 혼자 찾아야 해요. 틀린 사람이 저니까요.
? 어떻게 할까?
- 틀려도 도움을 청해도 괜찮아요. | flag:rc_love2_singyu_conflict_0
singyu.surprise: …그 말, 결산표에는 없는 항목이네요.
singyu.smile: 세 번만 더 보고, 그래도 안 되면 부탁할게요. 약속해요.
- 끝나면 따뜻한 차 한 잔 가져올게요. | flag:rc_love2_singyu_conflict_1
singyu.flustered: 네. 그 차, 식기 전에 끝낼게요.
singyu.smile: …기다려 준다는 거, 생각보다 든든하네요.
?end
(밤 9시, 1원은 반올림 칸에서 나왔다. 싱유 씨는 웃지도 화내지도 않고 한참 그 칸을 바라봤다.)

# love2_singyu_repair | 틀린 음 다음 마디
(싱유 씨가 휴대폰을 내밀었다. 동호회 작은 연주회 녹음이라고 했다.)
@ill date_singyu breathe petal
@if flag:rc_love2_singyu_conflict_0
singyu.smile: 그날 1원, 결국 같이 찾았잖아요. 혼자였으면 아직 그 표 앞에 있었을 거예요.
@else
singyu.smile: 그날 차, 식기 전에 마셨어요. 기다려 준 사람이 있으니까 끝이 보이더라고요.
@endif
singyu.flustered: 여기, 2분 10초요. 틀렸어요. 그런데 멈추지 않고 그냥 다음 마디로 갔어요. 처음이에요.
@ill off
? 뭐라고 할까?
- 틀린 음도 연주의 일부였어요. | flag:rc_love2_singyu_repair_0
singyu.happy: 그렇게 들렸어요? …다음엔 일부러 틀려 볼까 봐요. 농담이에요.
- 끝까지 이어 간 게 제일 좋았어요. | flag:rc_love2_singyu_repair_1
singyu.smile: 네. 정산도 연주도, 멈추지만 않으면 다음 칸이 있더라고요.
?end
(녹음은 2분 10초에서 아주 조금 흔들리고, 다시 단단해졌다.)

# love2_mona_conflict | 아무거나 괜찮아요
(팀 간식 주문. 모두 한마디씩 고르는데 모나 씨 차례에서 펜이 멈췄다.)
mona.flustered: 저, 저는 아무거나 괜찮아요. 다들 고른 걸로요.
mona.think: …사실 먹고 싶은 게 있었는데요. 말하면 주문이 복잡해질 것 같아서요.
? 어떻게 할까?
- 다음엔 모나 씨 것도 꼭 적어 주세요. | flag:rc_love2_mona_conflict_0
mona.surprise: 제, 제 것도요…?
mona.smile: …네. 연습 중이니까요. 다음엔 꼭.
- 지금 대답 안 해도 괜찮아요. | flag:rc_love2_mona_conflict_1
mona.smile: …고마워요. 재촉하지 않아 줘서요.
mona.think: 생각해 두고, 다음에 꼭 말할게요.
?end
(주문서 맨 아래, 모나 씨 이름 옆 칸은 이번에도 비어 있었다.)

# love2_mona_repair | 내가 고른 화분
(모나 씨가 손바닥만 한 화분 하나를 두 손으로 들고 왔다.)
@if flag:rc_love2_mona_conflict_0
mona.flustered: 다음엔 제 것도 적으라고 하셨잖아요. 그래서 이건… 처음부터 끝까지 제가 골랐어요.
@else
mona.smile: 대답 안 해도 된다고 하셨잖아요. 그래서 천천히 골랐어요. 사흘 걸렸어요.
@endif
mona.happy: 남들이 추천한 거 말고, 제가 보기에 예쁜 걸로요. 잎이 동그란 게 좋아요.
? 뭐라고 할까?
- 모나 씨가 고른 게 제일 잘 어울려요. | flag:rc_love2_mona_repair_0
mona.happy: …네! 제 책상에 둘 거예요. 이름도 제가 지을래요.
- 다음엔 어떤 걸 고를지 궁금해요. | flag:rc_love2_mona_repair_1
mona.smile: 다음이요? …그럼 다음에도 제가 고를게요. 보여 드릴게요.
?end
(총무팀 책상 한쪽에 작은 화분이 놓였다. 비품 목록에는 없는, 모나 씨만의 물건이다.)

# love2_gpt_conflict | 평가 기간
(수습 평가 서류를 든 지부장님이 복도에서 걸음을 멈췄다.)
gpt.focus: {name} 씨. 이번 주는 수습 평가 기간입니다. 그동안은 사적인 대화를 줄이겠습니다.
gpt.think: 평가는 업무로만 합니다. 다른 이유로 점수가 바뀌었다는 말이 나오면, 당신에게 불리합니다.
? 어떻게 말할까?
- 평가는 엄격하게 해 주세요. 저도 그게 좋아요. | flag:rc_love2_gpt_conflict_0
gpt.surprise: …그렇게 말해 줄 줄은 몰랐습니다.
gpt.smile: 알겠습니다. 엄격하게. 그리고 끝나면, 커피는 제가 사겠습니다.
- 지부장님이 편한 방식으로 해요. 기다릴게요. | flag:rc_love2_gpt_conflict_1
gpt.think: 기다린다, 라. 결재 대기라는 말은 많이 들었지만, 이런 뜻으로는 처음입니다.
gpt.smile: …금요일까지만입니다.
?end
(평가서에는 업무 기록만 적혔다. 지부장님은 서류를 세 번 다시 읽었다.)

# love2_gpt_repair | 결재가 끝난 뒤
(평가서를 인사팀에 넘긴 날, 지부장님이 넥타이를 조금 느슨하게 했다.)
@if flag:rc_love2_gpt_conflict_0
gpt.smile: 엄격하게 해 달라고 했죠. 그렇게 했습니다. 점수는 당신이 일한 만큼입니다.
@else
gpt.smile: 기다려 줘서 고맙습니다. 평가는 업무로만 했습니다. 그건 약속드립니다.
@endif
gpt.think: 이제부터는 지부장 말고, 그냥 커피 한 잔 같이 마시는 사람으로 말해도 되겠습니까.
? 어떻게 할까?
- 네, 그 사람이랑 이야기하고 싶었어요. | flag:rc_love2_gpt_repair_0
gpt.flustered: …그렇습니까. 그럼, 블랙 말고 오늘은 달달한 걸로 하겠습니다.
- 천천히요. 회사 밖에서부터요. | flag:rc_love2_gpt_repair_1
gpt.smile: 좋습니다. 일과 사람을 구분하는 건, 제가 제일 잘하는 일이니까요.
?end
(그날 오후, 지부장실 문은 평소보다 조금 더 열려 있었다.)

# love2_byeong_conflict | 회의실의 한마디
(아이디어 회의 직후. 김병살 씨가 회의실 문 앞에서 머뭇거렸다.)
byeong.think: …아까 네 안. 「그건 안 돼」라고 한 거. 다들 웃었지.
byeong.flustered: 안이 별로라는 게 아니라 예산이 안 된다는 거였어. 말이 먼저 나갔어.
? 어떻게 할까?
- 솔직히 조금 서운했어요. | flag:rc_love2_byeong_conflict_0
byeong.surprise: …그렇지. 서운했겠지.
byeong.think: 말해 줘서 다행이다. 모르고 넘어갔으면 또 그랬을 거야.
- 이유를 들으니 괜찮아졌어요. | flag:rc_love2_byeong_conflict_1
byeong.smile: …그래도 다음 회의 땐 이유부터 말할게. 경기도 사인부터 맞추고 던지는 거니까.
?end
(김병살 씨는 회의록 여백에 「이유 먼저」라고 크게 적었다.)

# love2_byeong_repair | 제대로 된 사과
(김병살 씨가 캔커피 두 개를 들고 왔다. 하나를 말없이 내밀었다.)
@if flag:rc_love2_byeong_conflict_0
byeong.think: 서운했다고 해 줘서 고마워. 그 말 들은 날 집에 가서 한참 생각했어.
@else
byeong.think: 괜찮다고 해 줬지만, 그래도 한 번은 제대로 말하고 싶었어.
@endif
byeong.flustered: 미안해. 회의에서 그렇게 말한 거. 네 안, 다음 분기 예산으로 다시 올려 보자.
? 뭐라고 할까?
- 사과 받을게요. 같이 다시 올려요. | flag:rc_love2_byeong_repair_0
byeong.happy: 좋아! 이번엔 내가 너 편에서 발표 박자 맞춰 줄게.
- 다음엔 저도 이유를 먼저 물어볼게요. | flag:rc_love2_byeong_repair_1
byeong.smile: 그래. 서로 이유부터. 그게 팀이지.
?end
(캔커피가 부딪히는 소리가 회의실보다 조금 더 크게 울렸다.)

# love2_itwo_conflict | 상담 모드
(이투 씨에게 요즘 어떻게 지내는지 물었더니, 대답 대신 질문이 돌아왔다.)
itwo.smile: 저요? 음, 그보다 {name} 씨는 요즘 잠은 잘 자요? 회사 적응은요?
itwo.think: …아. 또 그랬네요. 제 얘기 하려고 하면 자꾸 면담하는 쪽으로 돌아가요.
? 어떻게 할까?
- 오늘은 이투 씨 이야기가 듣고 싶어요. | flag:rc_love2_itwo_conflict_0
itwo.surprise: 제 이야기요? …그런 말 들으면 오히려 할 말이 없어지네요.
itwo.smile: 생각해 볼게요. 숙제로요.
- 말하고 싶어질 때까지 기다릴게요. | flag:rc_love2_itwo_conflict_1
itwo.smile: …고마워요. 기다려 주는 건 원래 제 일인데. 이상하게 편하네요.
?end
(면담 일지 귀퉁이에 이름 없는 메모가 하나 늘었다. 「나는 요즘 어떤가」.)

# love2_itwo_repair | 면담 기록에 없는 이야기
(이투 씨가 먼저 말을 꺼냈다. 질문이 아니라 이야기였다.)
@if flag:rc_love2_itwo_conflict_0
itwo.smile: 숙제 해 왔어요. 제 이야기요. 생각보다 오래 걸렸어요.
@else
itwo.smile: 기다려 준다고 했잖아요. 그래서 오늘은 제가 먼저 말해 볼게요.
@endif
itwo.think: 사실 저, 남의 이야기 들어 주는 게 좋아서 이 일 시작했는데요. 가끔은 저도 누가 들어 줬으면 했어요.
? 뭐라고 할까?
- 이제 제가 들을 차례예요. | flag:rc_love2_itwo_repair_0
itwo.happy: …네. 그럼 오늘은 제가 내담자예요. 길어질 거예요.
- 말해 줘서 고마워요. | flag:rc_love2_itwo_repair_1
itwo.smile: 고맙다는 말, 듣는 쪽이 되니까 좋네요. 다음에도 해도 돼요?
?end
(그날 이투 씨는 질문을 하나도 하지 않았다.)

# love2_quokka_conflict | 밤샘 레이드
(김쿼카 씨 눈 밑이 까맣다. 헬프데스크 티켓을 처리하는 손이 평소보다 빠르다.)
quokka.tired: 어제 길드 레이드에서 제가 실수했어요. 공략 순서를 틀려서 다 같이 전멸했어요.
quokka.focus: 그래서 새벽까지 혼자 연습했어요. 다시는 안 틀리게요. 지금 티켓도 밀려서 바빠요!
? 어떻게 할까?
- 실수 하나로 길드 마스터가 바뀌진 않아요. | flag:rc_love2_quokka_conflict_0
quokka.surprise: …그쵸? 다들 괜찮다고 했는데, 제가 안 괜찮았나 봐요.
quokka.smile: 말로 들으니까 조금 믿겨요.
- 오늘 티켓, 하나는 제가 받아 볼게요. | flag:rc_love2_quokka_conflict_1
quokka.flustered: 프린터 걸려 있는 거요? 그거 진짜 어려운데… 그럼 같이 봐요.
quokka.smile: 파티 플레이네요. 회사에서도.
?end
(헬프데스크 화면 구석의 길드 채팅창에 「오늘은 휴식」 공지가 올라왔다.)

# love2_quokka_repair | 로그아웃
(퇴근 시간. 김쿼카 씨가 노트북을 닫고 기지개를 켰다.)
@if flag:rc_love2_quokka_conflict_0
quokka.smile: 길드 마스터 안 바뀐다고 해 줬잖아요. 길드원들도 똑같이 말했어요. 전멸도 추억이래요.
@else
quokka.smile: 그날 프린터, 같이 고쳤잖아요. 혼자 붙잡고 있을 땐 안 보이던 게 보이더라고요.
@endif
quokka.happy: 오늘은 접속 안 해요. 로그아웃! 화면 말고 진짜 하늘 보면서 걸을래요.
? 어떻게 할까?
- 그럼 같이 걸어요. | flag:rc_love2_quokka_repair_0
quokka.joy: 좋아요! 걷기도 협동 플레이예요. 보폭 맞추기 미션!
- 오늘은 푹 쉬어요. | flag:rc_love2_quokka_repair_1
quokka.smile: 네. 푹 자고, 내일 재접속할게요. 회사에도요.
?end
(김쿼카 씨 상태 메시지가 바뀌었다. 「휴식 중 · 내일 봐요」.)

# love2_ramu_conflict | 괜찮아요의 개수
(외근에서 돌아온 라무 씨가 웃으며 들어왔다. 점심은 건너뛰고 바로 전화를 건다.)
ramu.happy: 괜찮아요! 계약은 다음에 하면 되죠. 괜찮아요, 진짜로요!
ramu.think: …오늘 「괜찮아요」를 몇 번 했는지 모르겠어요. 거래처에서 한 번, 팀장님께 한 번, 지금 또.
? 어떻게 할까?
- 괜찮지 않아도 괜찮아요. | flag:rc_love2_ramu_conflict_0
ramu.surprise: …그 말은 반칙이에요.
ramu.think: 사실 오늘 좀 속상했어요. 준비 많이 했거든요.
- 전화 끝나면 밥부터 먹어요. 기다릴게요. | flag:rc_love2_ramu_conflict_1
ramu.surprise: 아, 점심. 까먹었어요.
ramu.smile: …기다려 준다니까 전화를 빨리 끝내고 싶어지네요.
?end
(라무 씨 수첩에 오늘은 맛집 대신 한 줄이 적혔다. 「괜찮아요 4번」.)

# love2_ramu_repair | 쉬는 식사
(외근 다음 날, 라무 씨가 조용한 밥집으로 앞장섰다. 별점 얘기는 하지 않았다.)
@if flag:rc_love2_ramu_conflict_0
ramu.smile: 괜찮지 않아도 된다고 해 줬잖아요. 그래서 오늘은 텐션 안 올릴래요.
@else
ramu.smile: 그날 기다려 줘서, 저 그날 처음으로 밥을 천천히 먹었어요.
@endif
ramu.think: 여긴 별점 안 매기는 집이에요. 맛있는지 따지지 않고, 그냥 쉬러 오는 곳이요.
? 어떻게 할까?
- 오늘은 말없이 먹어도 좋아요. | flag:rc_love2_ramu_repair_0
ramu.smile: …네. 이런 밥, 진짜 오랜만이에요.
- 다음 계약 땐 제가 응원할게요. | flag:rc_love2_ramu_repair_1
ramu.happy: 진짜요? 그럼 이번엔 「괜찮아요」 말고 「해 볼게요」라고 할게요!
?end
(라무 씨 맛집 지도에 별점 없는 집이 하나 생겼다.)

# love2_mok_conflict | 행사가 끝난 다음 날
(행사 다음 날 아침. 목츄리 씨가 남은 풍선 끈을 하나씩 감고 있다.)
mok.focus: 어제는 정말 대단했잖아요. 근데 오늘은… 아무도 얘기 안 해요. 원래 그래요. 행사는 끝나면 끝.
mok.surprise: 앗, 이상한 소리 했다. 운영팀이 이러면 안 되는데!
? 어떻게 할까?
- 저는 기억해요. 풍선 개수까지요. | flag:rc_love2_mok_conflict_0
mok.surprise: 개수까지요? …몇 개였는데요?
mok.joy: 맞았어! 우와, 이건 추리보다 더 놀라워요.
- 오늘은 아무것도 안 해도 되는 날이에요. | flag:rc_love2_mok_conflict_1
mok.smile: …아무것도요? 그런 날, 저한테 있었나?
mok.smile: 한번 해 볼게요. 아무것도 안 하기 행사.
?end
(감던 풍선 끈이 책상 서랍에 들어갔다. 버리지 않았다.)

# love2_mok_repair | 평범한 날
(아무 행사도 없는 수요일. 목츄리 씨가 아무 이유 없이 웃고 있었다.)
@if flag:rc_love2_mok_conflict_0
mok.happy: 풍선 개수 기억해 준 거, 아직도 생각나요. 기억해 주는 사람이 있으면 끝난 행사도 안 끝나더라고요.
@else
mok.happy: 아무것도 안 하기 행사, 해 봤어요! 엄청 어려웠어요. 그래도 성공!
@endif
mok.smile: 오늘은 그냥 평범한 날이에요. 그런데 이상하게 기념하고 싶어요.
? 뭐라고 할까?
- 평범한 날도 같이 기념해요. | flag:rc_love2_mok_repair_0
mok.joy: 좋아요! 이름은 「아무 날」! 케이크 없음, 풍선 없음, 대신 같이 있음!
- 특별하지 않아도 좋은 날이에요. | flag:rc_love2_mok_repair_1
mok.smile: …네. 오늘은 범인도 사건도 없는 날. 그것도 좋네요.
?end
(목츄리 씨 달력 빈칸에 작은 동그라미가 하나 그려졌다.)

# love2_aryeon_conflict | 표지 색
(보고서 표지 시안. 한아련 씨가 고른 회색과 내가 부탁한 주황색이 나란히 놓였다.)
aryeon.think: 주황은 너무 시끄러워. 내용보다 표지가 먼저 말하잖아.
aryeon.flustered: …내 전문 분야에서 다른 의견 들으니까 좀 날카로워졌어. 미안.
? 어떻게 할까?
- 제 이유도 말해도 될까요? | flag:rc_love2_aryeon_conflict_0
aryeon.surprise: 이유? …들어 볼게. 말해 봐.
aryeon.think: 첫 보고서니까 기억에 남게, 라. 그건 내가 생각 못 한 쪽이네.
- 아련 씨 생각부터 더 듣고 싶어요. | flag:rc_love2_aryeon_conflict_1
aryeon.smile: …그래. 회색은 비어 보이지만 글자를 앞으로 꺼내 줘. 그게 내 이유야.
aryeon.think: 그런데 네 표정 보니까 너도 이유가 있는 것 같네.
?end
(두 시안은 그날 밤 같은 폴더에 나란히 저장됐다.)

# love2_aryeon_repair | 두 시선
(한아련 씨가 새 시안을 내밀었다. 회색 바탕 아래쪽에 아주 얇은 주황 선이 있었다.)
@if flag:rc_love2_aryeon_conflict_0
aryeon.smile: 네 이유, 계속 생각났어. 기억에 남는 표지. 그래서 선 하나만 빌렸어.
@else
aryeon.smile: 내 얘기 먼저 들어 줬잖아. 그래서 나도 네 쪽을 한 번 더 봤어.
@endif
aryeon.flustered: 둘 다 맞는 시선이었어. 하나만 고를 필요는 없더라.
? 뭐라고 할까?
- 이 선 하나로 충분해요. | flag:rc_love2_aryeon_repair_0
aryeon.happy: 그치? 구체적으로 칭찬하니까 좋네. 이 선, 2포인트야.
- 다음엔 처음부터 같이 골라요. | flag:rc_love2_aryeon_repair_1
aryeon.smile: 좋아. 다음 시안은 처음부터 둘이서. 대신 마감은 지켜.
?end
(표지 파일 이름이 바뀌었다. 「최종_진짜최종」 대신 「둘이_고른_색」.)
`);
