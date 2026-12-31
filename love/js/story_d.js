// 주말 데이트(<id>_date) · 불금 번개(bul1 · bul2 → 2차 bul_<id>) · 크레딧 뒤 쿠키(cookie · cookie_<id>)
// 데이트는 하트 3개(DATE_NEED) 이상일 때 주말 아침 메시지로 열린다. 옷차림은 @dress date (데이트 사복)
'use strict';

STORY(`
// ══════════ 주말 데이트 ══════════
# gpt_date | 해 뜨는 러닝 코스
@title 주말 데이트 | 지피티 — 한강 러닝
@bgm fun
@bg river eve dip
@dress date
아침 6시 반의 한강. 해가 다리 사이로 막 올라오고 있다. 러닝 코스 입구에 지부장님이 먼저 와 있었다.
@show gpt center stretch
@emo gpt !
gpt.surprise: 6시 28분. 2분 일찍 왔군요. …저는 6시 10분에 왔습니다.
me: 지부장님이 더 일찍 오셨잖아요!
gpt.focus: 준비 운동부터 합니다. 종아리, 허벅지, 어깨 순서. 따라 하십시오.
@act gpt nod
(지부장님이 한 동작씩 숫자를 세며 몸을 푼다. 하나, 둘, 셋… 여덟에서 꼭 숨을 한 번 고른다.)
@show gpt center run
gpt.smile: 오늘 목표는 5킬로미터. 대화가 가능한 속도로 뜁니다. 그래야 운동이 오래 갑니다.
@sfx whoosh
@ill date_gpt
(강바람을 가르며 나란히 달렸다. 지부장님의 수건이 바람에 펄럭인다. 땀이 나는데 이상하게 웃음도 난다.)
@ill off
@fx shake
(3킬로미터 지점. 옆구리가 찌르르 아파 왔다.)
? 숨이 차오른다
- "조금만 더! 끝까지 뛸게요" | gpt+3
@act gpt hop
gpt.happy: 좋습니다. 숨은 내쉬는 데 집중하십시오. …같이 끝까지 갑시다.
- "지부장님, 잠깐만 걸어요…" | gpt+2
gpt.smile: 걷는 것도 훈련입니다. 계획표에 「휴식」 칸을 하나 더 만들어 두었습니다. 당신 몫으로.
?end
@show gpt center stretch
@emo gpt shine
gpt.proud: 5킬로미터, 31분 12초. …제 개인 기록보다 4분 느립니다.
me: 저 때문에 느려지셨네요.
@emo gpt blush
gpt.flustered: 아닙니다. 오늘은 기록이 아니라… 같이 뛴 사람을 적고 싶은 날입니다. 다음 주 일요일도, 같은 시각에.
@fx hearts

# meru_date | 관람차 꼭대기
@title 주말 데이트 | 메루 — 놀이공원
@bgm fun
@bg amuse eve dip
@dress date
@fx confetti
토요일 오후의 놀이공원. 입구에서 메루 선배가 머리띠 두 개를 흔들고 있다.
@show meru center
@act meru hop
meru.joy: 후배님! 여기! 토끼 귀랑 곰 귀 중에 골라! 둘 다 사 왔어!
me: 선배는 뭐 하시게요?
meru.wink: 내가 남은 거 하면 되지! 오늘은 후배님이 고르는 날이야.
@fx confetti off
? 첫 번째로 탈 놀이기구는
- "롤러코스터부터 가요!" | meru+3
@sfx shock
@fx shake
(꼭대기에서 떨어지는 순간, 선배가 소매를 꽉 잡았다. 내려와서는 다리가 풀려 둘이 같이 벤치에 주저앉았다.)
@emo meru sweat
meru.flustered: 하, 하나도 안 무서웠어! 소매 잡은 건… 균형 잡으려고!
- "회전컵 돌리러 가요" | meru+2
@act meru hop
(선배가 핸들을 있는 힘껏 돌렸다. 세상이 빙글빙글 돌고, 선배 웃음소리도 빙글빙글 돌았다.)
meru.happy: 어지러워! 근데 재밌어! 한 번 더!
?end
@bgm love
해가 질 무렵, 선배가 관람차 앞에서 걸음을 멈췄다.
meru.smile: 마지막은 이거. …사실 오늘 이거 타려고 부른 거야.
@ill date_meru
(작은 곤돌라가 천천히 올라간다. 놀이공원 불빛이 하나둘 켜지고, 선배는 무릎 위에 손을 모은 채 창밖 대신 나를 보고 있었다.)
@ill off
@show meru center
@emo meru blush
meru.flustered: 관람차 꼭대기에서 소원 빌면 이루어진대. …나 방금 빌었는데, 뭔지는 비밀.
? 뭐라고 할까
- "저도 방금 빌었어요. 아마 같은 거요" | meru+4
@emo meru love
meru.happy: …진짜? 그럼 이건 반칙 아니다. 둘이 빌었으니까 두 배로 이루어지는 거야.
- "선배 소원, 제가 맞혀 볼까요?" | meru+3
@act meru jolt
meru.flustered: 안 돼! 말하면 안 이루어진단 말이야! …내려가서 알려 줄게. 아마.
?end
@fx hearts

# singyu_date | 벚꽃 아래 길거리 피아노
@title 주말 데이트 | 싱유 — 공원의 피아노
@bgm calm
@bg park eve dip
@dress date
@fx sakura
토요일 저녁의 공원. 벚꽃 나무 아래 낡은 갈색 피아노 한 대가 놓여 있다. 「누구나 연주하세요」.
@show singyu center
singyu.smile: 왔네요. 정각이에요. …역시 계산대로.
me: 싱유 씨가 연주하시는 거예요?
@emo singyu blush
singyu.flustered: 사람 앞에서 치는 건 4년 만이에요. 관객은 한 명으로 계산했어요. 그 이상이면 도망갈 거예요.
@ill date_singyu
(첫 음이 떨어지자 벚꽃잎도 같이 떨어졌다. 지나가던 사람들이 하나둘 걸음을 멈춘다. 싱유 씨는 건반에 손을 올린 채 고개를 돌려 나만 봤다.)
@ill off
@sfx fanfare
(곡이 끝나자 박수가 터졌다. 관객은 한 명이 아니라 스물세 명이었다.)
@show singyu center
@act singyu jolt
@emo singyu sweat
singyu.surprise: 스, 스물세 명…! 계산이 틀렸어요.
? 뭐라고 할까
- "틀려서 다행이에요. 이렇게 멋진 걸 저 혼자 듣긴 아깝잖아요" | singyu+3
singyu.happy: …그런 해석도 있네요. 그래도 처음부터 끝까지 듣고 있던 건 한 명뿐이었어요.
- "다음엔 저만 들을 수 있게 쳐 주세요" | singyu+4
@emo singyu love
singyu.flustered: …그건, 계산 안 해 봐도 답이 나와요. 네.
?end
@fx sakura off
@fx hearts

# byeong_date | 9회 말의 콜라
@title 주말 데이트 | 김병살 — 야구장
@bgm fun
@bg batting night dip
@dress date
경기 시작 두 시간 전. 병살 씨는 야구장 대신 배팅 센터 앞에 서 있었다.
@show byeong center
@emo byeong fire
byeong.proud: 몸부터 풀어야지. 응원도 체력이야. 열 개씩 치고 가자.
@sfx stamp
(딱! 병살 씨의 공은 그물 끝까지 날아갔다. 내 공은… 바로 앞에 떨어졌다.)
byeong.joy: 괜찮아, 괜찮아! 맞힌 게 어디야. 자, 이제 진짜 가자.
@hide byeong
@ill date_byeong
(조명이 쏟아지는 야구장. 병살 씨는 커다란 콜라 컵을 두 손으로 들고, 홈런이 나올 때마다 나보다 먼저 일어나 소리를 질렀다.)
@ill off
@show byeong center
@fx shake
(9회 말 2아웃 만루. 관중 전체가 숨을 멈췄다.)
? 마지막 타석, 병살 씨에게
- "같이 응원해요! 소리 질러요!" | byeong+3
@act byeong hop
@sfx fanfare
byeong.joy: 끝내기 안타! 봤지?! 소리 지르니까 진짜 들어갔잖아!
- "무서워서 못 보겠어요. 대신 봐 주세요" | byeong+2
byeong.smile: …눈 떠. 이건 같이 봐야 되는 거야. 봐, 넘어간다!
?end
@emo byeong blush
byeong.flustered: 오늘 직구로 말할게. 야구는 혼자 봐도 재밌는데, 너랑 보니까 그보다 훨씬 재밌어. …끝.
@fx hearts

# itwo_date | 유채꽃밭의 찻잔
@title 주말 데이트 | 이투 — 유채꽃 소풍
@bgm calm
@bg park day dip
@dress date
@fx dust
일요일 오후. 강가의 유채꽃밭이 온통 노랗다. 체크무늬 돗자리 위에서 이투 씨가 손을 흔들었다.
@show itwo center
itwo.smile: 여기예요. 바람 덜 부는 자리 찾느라 세 번 옮겼어요.
me: 이투 씨가 자리 잡는 데 진심이었네요.
@act itwo nod
itwo.happy: 오늘은 듣는 사람 말고, 같이 앉아 있는 사람이 되고 싶어서요.
itwo.wink: 아, 그리고 가방에 추리소설 한 권 넣어 왔어요. 「유채꽃밭 살인 사건」. …장소 고른 이유, 이제 알겠죠?
me: 설마 소풍 장소를 소설 보고 고른 거예요?
itwo.smile: 후훗, 반은 맞혔어요. 나머지 반은 {name} 씨가 노란색 잘 어울릴 것 같아서요. 이건 반전이에요.
@ill date_itwo
(이투 씨가 보온병에서 차를 따라 종이컵을 건넸다. 유채꽃 향과 보리차 향이 섞였다. 우리는 한참 아무 말도 하지 않았다. 그게 하나도 어색하지 않았다.)
@ill off
@show itwo center
itwo.think: {name} 씨는 저한테 하고 싶은 말 없어요? 오늘은 제가 들을 차례가 아니라… 물어볼 차례예요.
? 뭐라고 할까
- "사실 이투 씨 옆이 제일 편해요" | itwo+4
@emo itwo blush
itwo.flustered: …그 말, 제가 제일 듣고 싶던 말이에요. 들키지 않으려고 차만 계속 따랐는데.
- "이투 씨 얘기가 더 듣고 싶어요" | itwo+3
itwo.smile: 후훗. 그럼 오늘은 제 얘기 해 볼게요. 처음으로, 제가 먼저.
?end
@fx dust off
@fx hearts

# quokka_date | 귀신의 집 손전등
@title 주말 데이트 | 쿼카 — 놀이공원 귀신의 집
@bgm tense
@bg amuse eve dip
@dress date
토요일 저녁의 놀이공원. 쿼카 씨는 헤드셋 대신 후드 주머니에 손을 넣고, 귀신의 집 앞에서 비장하게 서 있었다.
@show quokka center
@emo quokka fire
quokka.focus: 신규 던전 「폐병원 7층」. 난이도 지옥. 파티원은 {name} 님 한 명. 저는 탱커, {name} 님은 힐러.
me: 저 힐 못 하는데요.
quokka.wink: 옆에 있으면 자동 회복이에요. 패시브 스킬.
@hide quokka
@ill date_quokka
(복도가 어둡다. 손전등 불빛이 흔들린다. 쿼카 씨는 손전등을 가슴에 꼭 안고 한 발짝도 내 옆에서 떨어지지 않았다.)
@sfx shock
@fx shake
(「으아아아!」 — 천장에서 뭔가가 떨어졌다.)
@ill off
@show quokka center
@act quokka jolt
@emo quokka sweat
quokka.surprise: 무, 무, 무리! 이건 무리예요! 탱커 포기! 탱커 포기!
? 어떻게 할까
- "제 뒤로 오세요! 제가 앞장설게요" | quokka+3
@act quokka hop
quokka.happy: …{name} 님이 탱커였어. 역할 재배정, 승인합니다.
- "같이 뛰어요! 출구까지!" | quokka+3
@sfx whoosh
quokka.joy: 클리어! 도망도 공략이에요! …손, 아직 잡고 있네요. 이건 보상이니까 놓지 마요.
?end
@bgm love
@emo quokka blush
quokka.flustered: 다음 던전도 같이 가요. 솔플은 이제 재미없어졌거든요. {name} 님 때문에.
@fx hearts

# ramu_date | 회전목마와 츄러스
@title 주말 데이트 | 라무 — 놀이공원 회전목마
@bgm fun
@bg amuse day dip
@dress date
일요일 낮의 놀이공원. 라무 씨가 츄러스 두 개를 들고 뛰어왔다.
@show ramu center
@act ramu hop
ramu.happy: {name} 씨! 신메뉴 꿀 츄러스예요! 하나는 시나몬, 하나는 꿀! 반반 해요!
me: 라무 씨는 꿀 쪽이죠?
@emo ramu heart
ramu.wink: 들켰다! 그럼 꿀 쪽 반을 드릴게요. 제일 좋아하는 걸 나누는 게 진짜 나누는 거래요!
? 먼저 탈 것은
- "범퍼카로 정면 승부!" | ramu+2
@fx shake
@sfx boom
(쾅! 라무 씨 범퍼카가 정확히 내 옆구리를 들이받았다.)
ramu.joy: 히히, 꿀벌 돌격이에요! 이번엔 제가 이겼어요!
- "회전목마부터 타요" | ramu+3
ramu.happy: 좋아요! 저 흰 말이 제일 예뻐요. 제가 찜해 뒀어요!
?end
@bgm love
@ill date_ramu
(반짝이는 회전목마가 천천히 돌았다. 라무 씨는 흰 말 위에서 츄러스를 흔들며, 한 바퀴 돌 때마다 나를 찾아 웃었다.)
@ill off
@show ramu center
@emo ramu blush
ramu.flustered: 회전목마는요, 아무리 돌아도 앞의 말을 못 따라잡아서 슬프대요. 근데 저는 오늘… 옆 말이라서 좋았어요.
? 뭐라고 할까
- "다음에도 옆 말 할게요" | ramu+4
@emo ramu love
ramu.happy: 약속이에요! 꿀단지 걸고 약속!
- "그럼 다음엔 같은 말 타요" | ramu+3
@act ramu jolt
ramu.flustered: 가, 같은 말은 두 명 못 타요…! 아, 아마요? 확인해 볼게요!
?end
@fx hearts

# mok_date | 한강 연날리기
@title 주말 데이트 | 목츄리 — 한강 연날리기
@bgm fun
@bg river eve dip
@dress date
@fx leaves
바람이 센 토요일 오후. 한강공원 잔디밭에서 목츄리 씨가 커다란 무지개 연을 펼치고 있었다.
@show mok center
@act mok hop
mok.joy: 오셨다! 오늘은 「제1회 연날리기 축제」 사전 답사예요. 참가자는 두 명이지만요!
me: 축제 답사에 참가자가 두 명이에요?
mok.wink: 원래 좋은 행사는 소규모 시범 운영부터예요! 자, 실 잡아 주세요. 하나, 둘, 셋에 뛰어요!
@sfx whoosh
@fx shake
(둘이 동시에 뛰었다. 연이 한 번 고꾸라졌다가, 바람을 타고 쑥 올라갔다.)
@ill date_mok
(무지개 연이 하늘 높이 떴다. 목츄리 씨는 실패를 두 손으로 꼭 쥐고, 벙거지 모자가 날아갈 뻔한 것도 모른 채 웃었다.)
@ill off
@show mok center
mok.think: 행사 기획할 때는 늘 사람들 표정만 봤거든요. 근데 오늘은… 제가 이렇게 웃고 있는 게 신기해요.
? 뭐라고 할까
- "츄리 씨가 웃으니까 저도 계속 웃게 돼요" | mok+4
@emo mok blush
mok.flustered: 그, 그건 행사 성공 지표로 기록해 둘게요. 만족도 100점. …제 만족도요.
- "이 축제, 진짜로 만들어요. 제가 도울게요" | mok+3
@act mok hop
mok.happy: 진짜죠? 그럼 공동 기획자예요! 기획서 첫 줄에 이름 나란히 쓸게요!
?end
@fx leaves off
@fx hearts

# aryeon_date | 노을 언덕의 스케치
@title 주말 데이트 | 한아련 — 노을 언덕
@bgm calm
@bg park eve dip
@dress date
일요일 해 질 녘. 도시가 내려다보이는 언덕. 한아련 씨는 오늘 머리를 한쪽으로 땋아 내리고 왔다.
@show aryeon center
me: 머리, 오늘 다르네요.
@emo aryeon blush
aryeon.flustered: …바람에 안 날리게. 그림 그릴 때 방해되니까. 그뿐이야.
aryeon.think: 거기 서 봐. 노을 쪽으로 조금. …아니, 너무 많이. 그래, 거기.
@ill date_aryeon
(한아련 씨가 스케치북을 무릎에 세우고 연필을 움직였다. 가끔 고개를 들어 나를 보고, 다시 종이를 봤다. 노을보다 그 눈빛이 더 오래 남았다.)
@ill off
@show aryeon center
? 스케치를 보여 달라고 할까
- "다 그리면 보여 줄 거죠?" | aryeon+3
aryeon.smile: 다 그리면. …아마 평생 안 끝날 것 같지만.
- "저도 아련 씨 그려 볼게요" | aryeon+4
@act aryeon jolt
aryeon.surprise: 네가? …못 그려도 돼. 아니, 못 그리는 게 좋아. 그래야 내가 계속 고쳐 줄 수 있으니까.
?end
@emo aryeon love
aryeon.happy: 여백은 일부러 두는 거라고 했지. 이 그림 옆자리는… 너 거야.
@fx hearts

# mona_date | 튤립 꽃다발
@title 주말 데이트 | 모나양 — 튤립 정원
@bgm love
@bg park day dip
@dress date
@fx sakura
토요일 오전의 튤립 정원. 분홍, 노랑, 하양. 정원 입구에서 모나양 씨가 두 손을 모으고 서 있었다.
@show mona center
@emo mona sweat
mona.flustered: 와, 와 주셨네요…! 안 오시면 어떡하나 해서, 30분 일찍 와 버렸어요.
me: 저도 20분 일찍 왔는데, 모나양 씨가 이겼네요.
@act mona nod
mona.happy: 이, 이긴 거예요? 저 원래 뭐든 지는 편인데…
(꽃길을 천천히 걸었다. 모나양 씨는 튤립 이름을 하나하나 알려 줬다. 「핑크 임프레션」, 「퍼플 프린스」…)
@ill date_mona
(정원 끝 꽃가게에서 모나양 씨가 작은 분홍 튤립 꽃다발을 샀다. 두 손으로 가슴 앞에 꼭 안고, 한참을 망설이다가 내밀었다.)
@ill off
@show mona center
@emo mona blush
mona.flustered: 부, 분홍 튤립 꽃말은… 「사랑의 시작」이래요. 아, 아니 그냥 예뻐서 산 거예요! 꽃말은 우연이에요!
? 꽃다발을 받으며
- "우연이어도, 저는 꽃말대로 받을게요" | mona+4
@emo mona love
mona.happy: …네. 그럼 저도 우연인 척, 그만할게요.
- "고마워요. 다음엔 제가 꽃 사 올게요" | mona+3
mona.proud: 그, 그럼 저는 꽃병 사 둘게요. 제일 예쁜 걸로요!
?end
@fx sakura off
@fx hearts

// ══════════ 불금 번개 ══════════
# bul1 | 첫 불금
@title 금요일 오후 7시 | 🔥 불금 번개
@bgm party
@bg pocha night dip
@dress coat
@fx steam
회사 앞 포장마차. 주황 천막 아래 플라스틱 의자가 여섯 개. 어묵 국물 김이 하얗게 올라온다.
@show mok center
@act mok hop
@emo mok fire
mok.joy: 신입님 오셨다! 첫 불금 환영합니다! 여기 앉으세요, 상석이에요!
@show mok left
@show byeong right
byeong.proud: 상석은 무슨. 국물 제일 가까운 자리야. 먹어.
@hide all
@show meru left
@show ramu right
meru.happy: 후배님, 불금이 뭔지 알아? 월요일부터 목요일까지 참은 걸 오늘 다 푸는 거야!
ramu.wink: 저는 떡볶이랑 꼬치랑 순대랑 다 시켰어요! 불금은 칼로리 계산 안 하는 날이래요!
@hide all
@show quokka center
quokka.focus: 신입 이벤트 퀘스트. 건배사를 하면 경험치 두 배.
(모두의 시선이 나에게 쏠렸다. 종이컵에 사이다를 따랐다.)
? 건배사는
- "「지력상사를 위하여!」 정석으로" | mok+2, gpt+1
@sfx fanfare
mok.joy: 위하여! 정석이 최고예요! 지부장님한테 그대로 보고할게요!
- "「오늘도 무사 퇴근!」" | byeong+2, meru+1
@act byeong hop
byeong.joy: 무사 퇴근! 그거지! 직장인 건배사 1위야, 그거.
- "「불금은! 짧고! 우리는! 길다!」" | ramu+2, quokka+2
@emo ramu music
ramu.happy: 길다아! 무슨 뜻인지 몰라도 멋있어요!
?end
@hide all
@fx steam off
(9시. 누군가 「2차는 노래방!」을 외쳤다. 코인 노래방은 5분 거리다.)
@bg karaoke night
@bgm fun
@pick bul 2차 노래방, 누구 옆에 앉을까?
(막차 시간. 「다음 주 금요일에 또!」 단톡방에 사진 열두 장이 올라왔다.)

# bul2 | 불금 2탄
@title 금요일 오후 7시 | 🔥 불금 번개 2탄
@bgm party
@bg pocha night dip
@dress coat
@fx steam
불금 번개 2탄. 이번엔 포장마차 천막이 꽉 찼다. 의자를 두 개나 더 빌렸다.
@show singyu center
singyu.think: 오늘 인원 아홉 명, 주문 금액 12만 7천 원. 1인당 1만 4,111원. 끝자리는 제가 낼게요.
@show singyu left
@show itwo right
itwo.smile: 싱유 씨는 계산할 때 제일 즐거워 보여요.
singyu.happy: 숫자가 딱 떨어지면 기분 좋잖아요. …오늘은 안 떨어지지만.
@hide all
@sfx stamp
@fx shake
(그때, 천막이 걷히고 정장 차림의 그림자가 들어왔다. 지부장님이다.)
@show gpt center
@emo gpt !
gpt.surprise: …단톡방 「불금 번개」의 정체가 이것이었군요.
(포장마차가 순간 조용해졌다.)
? 어떻게 할까
- "지부장님도 한 잔 하세요! 자리 있어요" | gpt+3
@act gpt nod
gpt.smile: …그럼 한 잔만. 오늘 계산은 법인카드가 아니라 제 카드로 하겠습니다. 결재 필요 없습니다.
- "지부장님, 이건 회식 아니고 친목이에요!" | gpt+2, mok+1
gpt.think: 친목. 그렇군요. 친목에도 참석 신청이 가능합니까. …신청하겠습니다.
?end
@hide all
@show aryeon left
@show mona right
aryeon.think: 지부장님 넥타이 푸는 거 처음 봐. 그려 둬야겠다.
@emo mona sweat
mona.flustered: 저, 저도 사진 찍어도 돼요? 아, 다들 찍네요…
@hide all
@fx steam off
(10시. 지부장님까지 포함해서 「2차는 노래방!」. 지부장님 애창곡은 90년대 발라드라는 정보를 입수했다.)
@bg karaoke night
@bgm fun
@pick bul 2차 노래방, 누구 옆에 앉을까?
(막차 직전 해산. 지부장님이 마지막으로 말했다. 「…다음 불금도 신청합니다.」)

# bul_gpt
@show gpt center
gpt.focus: 90년대 발라드 3곡을 준비했습니다. 음정은 계획대로, 박자는… 여러분께 맡기겠습니다.
@sfx fanfare
@emo gpt music
(지부장님 노래는 생각보다 훨씬 잘했다. 고음에서 눈을 감는 것까지 진지했다.)
gpt.flustered: …점수 98점. 오늘 들은 것은 업무 평가에 반영하지 마십시오.

# bul_meru
@show meru center
@act meru hop
meru.joy: 후배님, 듀엣 하자! 나 이거 화음 넣는 거 연습했어!
me: 언제요?
@emo meru blush
meru.wink: 언젠가 후배님이랑 부르려고. …방금 그 말 못 들은 걸로 해.

# bul_singyu
@show singyu center
singyu.think: 노래방 점수는 음정 60퍼센트, 박자 30퍼센트, 비브라토 10퍼센트예요.
me: 그럼 싱유 씨는 100점이겠네요.
@emo singyu music
singyu.happy: 오늘은 점수 말고, 옆에서 따라 부르는 사람 목소리를 들을래요. 계산 밖이니까요.

# bul_byeong
@show byeong center
@emo byeong fire
byeong.proud: 응원가 메들리 간다. 다 같이 일어나!
@fx shake
@act byeong hop
byeong.joy: 홈런! 홈런! …너 지금 박자 틀렸어. 괜찮아, 내가 맞춰 줄게.

# bul_itwo
@show itwo center
itwo.smile: 저는 노래보다 다른 사람 노래 듣는 게 좋아요. 탬버린 담당 할게요.
@emo itwo music
itwo.wink: 근데 {name} 씨 차례에는 탬버린 쉬어요. 목소리 잘 들리게.

# bul_quokka
@show quokka center
quokka.focus: 애니송 메들리. 고음 구간은 보스전이에요. 서포트 부탁해요.
@sfx fanfare
quokka.joy: 보스 클리어! 99점! …1점은 {name} 님이 옆에서 웃어서 깎인 거예요. 책임져요.

# bul_ramu
@show ramu center
@emo ramu music
ramu.happy: 동요 불러도 돼요? 곰 세 마리요! 다 같이 율동해요!
@act ramu hop
(노래방에서 곰 세 마리 율동을 하는 직장인 아홉 명. 불금은 이상하고 즐거웠다.)

# bul_mok
@show mok center
@act mok hop
mok.joy: 노래방 행사 진행은 제가 합니다! 다음 곡 예약 순서 발표!
mok.wink: 1번 {name} 님, 2번 {name} 님, 3번… 아 잘못 눌렀다. 아니, 그냥 그대로 가요!

# bul_aryeon
@show aryeon center
aryeon.think: 난 안 불러. 대신 화면 색감 별로라서 조명 바꿀래.
@emo aryeon blush
aryeon.flustered: …한 곡만. 너 혼자 부르면 심심해 보이니까. 그것 때문이야.

# bul_mona
@show mona center
@emo mona sweat
mona.flustered: 저, 저 노래방 처음이에요…! 마이크 어떻게 잡는 거예요?
@act mona nod
mona.happy: …불러 보니까, 생각보다 재밌어요. 옆에 계셔서 그런가 봐요.

// ══════════ 크레딧 뒤 쿠키 ══════════
# cookie
@bgm tense
@bg lobby day
@ill cookie
5월 3일 월요일, 아침 8시 50분. 지력상사 본관 앞.
(유리문 앞에 낯선 그림자가 서 있다. 캐리어 하나, 하얀 봉투 하나. 바람에 마지막 벚꽃잎이 흩날린다.)
@ill off
@bg chief day
@show gpt center
gpt.think: {name} 사원. 아침부터 공문이 두 장 내려왔습니다.
gpt.focus: 첫 번째. 「신규 수습사원 1명, 기획전략팀 배치. 사수: {name}」.
me: 네? 제가… 사수요?
@act gpt nod
gpt.smile: 수습 딱지를 뗀 사람에게 주는 첫 번째 결재입니다. 축하합니다.
@emo gpt dots
gpt.worry: 그리고 두 번째. 「본사 특별 감사팀, 5월 한 달간 지부 상주」. …명단의 이름 칸이 비어 있습니다.
(창밖, 로비 유리문 너머로 아까 그 그림자가 고개를 들었다. 눈이 마주친 것 같았다.)

# cookie_gpt
@show gpt center
gpt.smile: …그리고 개인적인 결재 하나. 이번 주 일요일, 같은 러닝 코스. 이번엔 기록보다 오래 뛰겠습니다.
me: 감사팀 대응은요?
gpt.think: 평일에 하겠습니다. 일요일 아침은 결재 대상이 아닙니다. …그리고 그 그림자, 본사에서 본 적 있는 얼굴 같습니다.
(그가 안경을 고쳐 썼다. 처음 보는, 조금 굳은 표정이었다.)

# cookie_meru
@show meru center
@act meru hop
meru.joy: 후배님이 사수라니! 그럼 나는 사수의 사수네? …근데 그 신입, 후배님한테 너무 붙어 있으면 내가 끼어들 거야.
me: 사수의 사수면 뭐라고 불러야 해요?
meru.wink: 「대선배님」. 아니, 그냥 메루 선배. …근데 그 신입, 이력서 사진이 어디서 본 얼굴이더라.
(선배가 고개를 갸웃했다. 결론부터 말하는 사람이 결론을 못 내는 건 처음 봤다.)

# cookie_singyu
@show singyu center
singyu.think: 감사팀이 오면 숫자를 전부 다시 맞춰야 해요. …괜찮아요. 제 옆자리 숫자는 이미 정해졌으니까.
me: 제 옆자리 숫자요?
singyu.flustered: …정확히는 1이요. 1원도 틀림없이. …그나저나 감사팀 명단, 이름 칸이 비어 있는 게 이상해요.
(그녀가 계산기를 두 번 두드렸다. 숫자가 안 맞을 때 나오는 버릇이었다.)

# cookie_byeong
@show byeong center
@emo byeong fire
byeong.proud: 감사팀? 신입? 상관없어. 직구로 말할게. 내 옆자리는 안 바뀌어.
me: 직구, 잘 받았어요.
byeong.joy: …그래. 근데 그 감사팀 녀석, 폼이 수상해. 변화구 던질 타입이야.
(선배가 글러브를 고쳐 꼈다. 괜히 든든했다.)

# cookie_itwo
@show itwo center
itwo.smile: 새로운 사람이 오면, 또 들어 줄 이야기가 생기겠죠. …그래도 제일 먼저 듣고 싶은 건 여전히 {name} 씨 얘기예요.
me: 제 얘기는 언제든지요.
itwo.think: …다행이에요. 그런데 그 신입 서류, 추천인 칸이 비어 있었어요. 인사팀에선 처음 보는 일이에요.
(그녀가 면담 수첩에 무언가 적었다. 이번에는 지우지 않았다.)

# cookie_quokka
@show quokka center
quokka.focus: 새 시즌 업데이트 공지 떴네요. 신규 캐릭터 추가, 신규 레이드 「본사 감사」. …파티는 그대로 유지예요.
me: 레이드 공략은요?
quokka.focus: 탱커는 {name} 님, 힐러는 저예요. …근데 이 보스, 접속 기록이 본사 서버에서 와요. 수상해요.
(모니터 속 로그 한 줄이 깜빡였다. 그녀가 헤드셋을 다시 썼다.)

# cookie_ramu
@show ramu center
@emo ramu heart
ramu.wink: 신입 환영 빵 구워 올게요! 근데 꿀빵은 {name} 씨 거예요. 그건 양보 못 해요!
me: 꿀빵은 제 거죠?
ramu.wink: 당연하죠! …참, 그 신입 분이요. 아침에 빵집에서 마주쳤는데, 우리 회사 이름을 듣더니 웃더라고요. 이상하죠?
(그녀가 맛집 수첩 맨 뒷장에 물음표를 하나 그렸다.)

# cookie_mok
@show mok center
@act mok hop
mok.joy: 5월은 신입 환영회에 감사팀 대응에… 행사가 산더미예요! 공동 기획자님, 이번 달도 잘 부탁해요!
me: 환영회 준비, 저도 도울게요.
mok.joy: 좋아요! 환영회 사진은 제가 찍을게요. …근데 감사팀 그 사람, 사진 찍히는 걸 엄청 싫어하더라고요.
(그녀의 카메라 속 로비 사진, 한쪽 구석에 그 그림자가 흐릿하게 찍혀 있었다.)

# cookie_aryeon
@show aryeon center
aryeon.think: 그 그림자, 구도가 좋았어. …신경 쓰이는 건 그것뿐이야. 진짜야.
me: 진짜요?
aryeon.think: …진짜야. 다만 그 사람, 어디서 본 것 같아. 내가 예전에 그린 크로키 중에.
(그녀가 스케치북을 거꾸로 넘기기 시작했다. 아주 오래된 페이지 쪽으로.)

# cookie_mona
@show mona center
@emo mona sweat
mona.flustered: 시, 신입이 오면 저도 선배가 되는 거예요…? 저, 잘할 수 있을까요. …옆에 계시면요.
me: 옆에 있을게요.
mona.happy: …네. 그럼 할 수 있을 것 같아요. 아, 그런데 결재가 아침에 그 사람한테 하악질을 했어요. 처음 있는 일이에요…
(「결재」가 창밖을 보며 꼬리를 잔뜩 부풀렸다.)
`);
