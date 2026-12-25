// 집과 주말 대본 — 첫 출근 날 아침(home_pro), 토요일 나들이(<id>_w1 · <id>_w2)
// 주말 장면은 사복 차림(@dress casual)이고, 두 번째 토요일 장면에는 히든 컷(@hidden 인물 필요한_호감도)이 들어 있다
'use strict';

STORY(`
# home_pro | 첫 출근 날 아침
@bg home day
@bgm calm
4월 1일 목요일, 아침 7시. 알람이 울리기 3분 전에 눈이 떠졌다.
(오늘은 지력상사 첫 출근 날이다. 어젯밤에 다려 둔 정장이 옷장 문에 걸려 있다.)
me: 좋아. 침착하게. 지각만 안 하면 절반은 성공이야.
(방을 한 바퀴 둘러보고, 준비가 끝나면 현관으로 나가자.)

// ══════════ 지피티 ══════════
# gpt_w1 | 계획에 없던 휴식
@bg park day
@dress casual
@fx sakura
토요일 오전의 공원. 벤치에 낯익은 사람이 앉아 있다. 정장이 아닌 지부장님은 처음 본다.
@show gpt center
@emo gpt !
gpt.surprise: {name} 사원. …주말에 직원을 만나면 뭐라고 인사해야 하는지, 매뉴얼에 없습니다.
me: 「안녕하세요」면 되지 않을까요.
gpt.think: 주말 계획표에 10시부터 「휴식」이라고 적어 놨는데, 휴식을 어떻게 시작하는지 몰라서 앉아 있었습니다.
? 뭐라고 할까
- "휴식은 계획 없이 하는 거예요" | gpt+2
gpt.flustered: 계획 없는 일정이라… 결재 라인이 없군요. 어렵습니다.
- "그럼 산책부터 같이 하실래요?" | gpt+3
gpt.smile: …좋습니다. 보폭은 제가 맞추겠습니다.
?end
(벚꽃 길을 한 바퀴 돌았다. 지부장님은 꽃잎이 어깨에 앉을 때마다 한 장씩 조심스럽게 떼어 냈다.)
@emo gpt shine
gpt.happy: 오늘 「휴식」 항목은 달성으로 적겠습니다. 덕분입니다.

# gpt_w2 | 페이스 메이커
@bg river eve
@dress casual
토요일 저녁의 한강. 러닝 코스 끝에서 누가 무릎에 손을 짚고 숨을 고르고 있다. 지부장님이다.
@show gpt center run
gpt.surprise: …봤습니까.
me: 지금 그 시계에 뜬 거, 「10킬로미터 완주」요?
gpt.flustered: 정시에 퇴근하니 저녁 시간이 생겼습니다. 생긴 시간에는 계획이 필요하고요. 다음 목표는 하프 마라톤입니다.
@hidden gpt 30
(시계 기록을 들여다보는 얼굴이 진지하다. 품의서를 볼 때와 똑같은 얼굴이다.)
@cg off
? 뭐라고 할까
- "다음엔 제가 옆에서 같이 뛰어 드릴게요" | gpt+3
gpt.happy: 그럼 첫 공동 훈련 결재는 {name} 사원에게 올리겠습니다. 속도는… 살살 부탁합니다.
- "지부장님도 힘든 게 있네요" | gpt+2
gpt.smile: 많습니다. 보고하지 않았을 뿐입니다.
?end
@show gpt stretch
(돌아가는 길에 그는 편의점에서 이온 음료 두 병을 사서, 한 병을 말없이 내밀었다.)

// ══════════ 메루 ══════════
# meru_w1 | 소품 가게 원정
@bg downtown day
@dress casual
토요일 낮의 번화가. 소품 가게 앞에서 누가 양손에 쇼핑백을 든 채 손을 흔든다.
@show meru center wwave
@emo meru music
meru.joy: 후배님! 여기서 다 만나네! 마침 잘됐다, 이거 좀 들어 봐. 아니, 들어 달라는 게 아니라 골라 달라는 거야.
meru.think: 팀 책상에 둘 화분 받침인데. 고양이랑 곰 중에 뭐가 더 「기획전략팀」 같아?
? 어느 쪽을 고를까
- "고양이요. 아이디어가 튀어 다니니까" | meru+3
meru.happy: 오, 근거 있는 답변! 지부장님이 들었으면 합격 줬겠다.
- "둘 다 사서 번갈아 두죠" | meru+2
meru.wink: 예산 초과야, 신입. …근데 좋은 생각이니까 내 돈으로 산다!
?end
(선배는 가게를 나서면서 포장지에 「{name} 씨 선정」이라고 적어 붙였다.)
meru.smile: 월요일에 책상 보면 오늘 생각나겠다. 그치?

# meru_w2 | 야간 개장
@bg amuse eve
@dress casual
토요일 저녁의 놀이공원. 해가 지자 회전목마에 불이 들어온다.
@show meru center
meru.happy: 왔다! 야간 개장은 지금부터가 진짜야. 줄 서는 동안 회의… 는 안 할게. 오늘은 진짜로.
me: 선배, 방금 수첩 꺼내려다 넣었죠.
meru.flustered: 봤어? 버릇이라서… 「관람차 대기 줄 동선」 같은 게 자꾸 눈에 들어온단 말이야.
@hidden meru 30
(관람차에 불이 켜지는 순간, 선배가 내 소매를 잡아당겼다. 수첩은 가방 안에 그대로다.)
@cg off
? 뭐라고 할까
- "오늘은 제가 대신 적을게요. '재미있었음'" | meru+3
meru.joy: 그 한 줄이면 보고서 끝이네! 승인!
- "아이디어는 월요일의 선배한테 맡겨요" | meru+2
meru.smile: …그러게. 토요일의 나는 좀 쉬어도 되겠지.
?end
@fx sparkle
(관람차가 꼭대기에 닿았을 때, 선배는 처음으로 아무 말도 하지 않고 야경을 봤다.)

// ══════════ 싱유 ══════════
# singyu_w1 | 악보 서가
@bg bookstore day
@dress casual
토요일 낮의 서점. 악보 서가 앞에서 누군가 허공에 손가락을 움직이고 있다.
@show singyu center wsheet
@emo singyu !
singyu.surprise: {name} 씨. …지금 건 운지 연습이에요. 계산기 두드리는 거 아니에요.
me: 주말에도 숫자 세는 줄 알았어요.
singyu.smile: 박자도 숫자긴 하죠. 4분의 3박자는 영수증보다 정직해요.
? 뭐라고 할까
- "어떤 곡 악보를 찾는 거예요?" | singyu+3
singyu.happy: 다음 공연 곡이요. 제목은… 들으러 오면 알려 줄게요.
- "악보도 영수증처럼 모아요?" | singyu+2
singyu.think: 연도별로요. 항목은 「기뻤던 곡」, 「힘들었던 곡」. 증빙은 제 손가락이고요.
?end
(그녀는 악보 한 권을 사면서 영수증을 반으로 접어 책갈피로 꽂았다.)

# singyu_w2 | 반반 팝콘
@bg cinema day
@dress casual
토요일 저녁의 영화관. 예매 창구 앞에서 싱유 씨가 표 두 장을 들고 서 있다.
@show singyu center
singyu.flustered: 오해하지 마세요. 2인 예매가 1인보다 1,500원 싸서… 한 장이 남았을 뿐이에요.
me: 남은 한 장, 제가 정산해도 돼요?
singyu.think: …현금 말고요. 팝콘으로 받을게요. 반반으로.
@hidden singyu 30
(달콤한 맛과 짭짤한 맛의 경계선을, 그녀는 정확히 가운데에 그었다.)
@cg off
? 영화가 끝나고
- "음악이 제일 좋았어요" | singyu+3
singyu.happy: 저도요. 엔딩 곡에서 왼손이 저절로 움직였어요. …봤어요?
- "사실 옆자리를 더 많이 봤어요" | singyu+3
singyu.flustered: 그, 그건 관람료에 포함이 안 돼요. …추가 정산이에요.
?end
@emo singyu blush
(영화표를 그녀는 버리지 않고 지갑 안쪽 칸에 넣었다. 영수증 칸이 아니라.)

// ══════════ 병살 ══════════
# byeong_w1 | 주말 캐치볼
@bg river eve
@dress casual
토요일 저녁의 한강. 잔디밭에서 누가 혼자 공을 위로 던졌다 받고 있다.
@show byeong center
byeong.smile: 어. 신입. 주말에도 회사 사람 만나면 운 없는 거라던데.
me: 저는 운 좋은 것 같은데요.
byeong.surprise: …직구네. 내가 가르쳤나.
? 뭐라고 할까
- "글러브 하나 더 있어요?" | byeong+3
byeong.happy: 있지. 항상 두 개 들고 다녀. 받아 줄 사람이 언제 나타날지 모르니까.
- "혼자 하는 캐치볼은 뭐예요?" | byeong+2
byeong.think: 아이디어 안 나올 때 하는 거. 공이 올라갔다 내려오는 동안은 아무 생각을 안 해도 되거든.
?end
(공이 열 번쯤 오갔다. 선배의 공은 빠르지 않았다. 받기 좋은 자리로만 왔다.)
byeong.smile: 손 아프면 말해. 참는 건 회사에서만 해.

# byeong_w2 | 시장 조사
@bg downtown day
@dress casual
토요일 낮의 번화가. 줄이 길게 선 크레페 가게 앞에 병살 선배가 팔짱을 끼고 서 있다.
@show byeong center
byeong.focus: 오해하지 마. 시장 조사야. 요즘 뭐가 줄을 세우는지 봐야 카피가 나와.
me: 선배, 손에 든 거 번호표죠.
byeong.flustered: …조사는 직접 먹어 봐야 끝나는 거야.
@hidden byeong 30
(딸기 크레페를 받아 든 선배는, 한 입 먹고 3초쯤 말이 없었다.)
@cg off
? 뭐라고 할까
- "한 줄 평 부탁드려요" | byeong+3
byeong.proud: 「줄 선 시간이 아깝지 않은 맛」. …아니다. 「같이 줄 서면 더 맛있는 맛」.
- "저도 한 입만요" | byeong+3
byeong.surprise: 야. …여기. 딸기 많은 쪽으로 먹어.
?end
@emo byeong blush
(선배는 번호표를 구겨 버리지 않고 주머니에 넣었다. 조사 자료라고 했다.)

// ══════════ 이투 ══════════
# itwo_w1 | 해 질 녘 산책
@bg park eve
@dress casual
토요일 해 질 무렵의 공원. 벤치에 이투 씨가 책을 덮어 놓고 앉아 있다.
@show itwo center wbook
itwo.smile: 어머, {name} 씨. 주말에 보니까 반갑네요. 오늘은 면담 아니니까 편하게 앉아요.
me: 무슨 책이에요?
itwo.think: 읽으려고 가져왔는데 한 장도 못 넘겼어요. 지나가는 사람들 표정 보는 게 더 재미있어서요.
? 뭐라고 할까
- "제 표정은 지금 어때 보여요?" | itwo+3
itwo.wink: 음… 「오늘 나오길 잘했다」요. 맞죠? 후훗.
- "주말에는 사람 구경 말고 쉬셔야죠" | itwo+2
itwo.smile: 쉬고 있어요. 듣지 않아도 되는 사람 구경은, 저한테는 휴식이거든요.
?end
(노을이 질 때까지 둘 다 별말이 없었다. 이상하게 그게 편했다.)
itwo.happy: 고마워요. 아무 말 안 하고 같이 있어 주는 것도 재주예요.

# itwo_w2 | 조용한 수조 앞
@bg aquarium day
@dress casual
토요일 낮의 수족관. 큰 수조 앞 벤치에 이투 씨가 앉아 물속을 올려다보고 있다.
@show itwo center
itwo.smile: {name} 씨도 왔어요? 여긴 제 비밀 장소인데. 물고기는 하소연을 안 하거든요.
me: 그럼 오늘은 제가 조용히 있을게요.
itwo.surprise: 어머. 그 말을 먼저 해 준 사람은 처음이에요.
@hidden itwo 30
(가오리가 머리 위를 천천히 지나갔다. 그녀가 나보다 먼저 웃었다.)
@cg off
? 뭐라고 할까
- "오늘은 이투 씨 얘기를 듣고 싶어요" | itwo+3
itwo.flustered: 제 얘기요? …저는 저 거북이가 좋아요. 느려도 아무도 재촉을 안 하잖아요.
- "다음에도 같이 와도 돼요?" | itwo+3
itwo.happy: 네. 비밀 장소에 손님 한 명은 괜찮아요. 한 명만요.
?end
@emo itwo blush
(나가는 길에 그녀는 기념품 가게에서 거북이 열쇠고리를 두 개 샀다. 하나는 내 손에 쥐여 줬다.)

// ══════════ 쿼카 ══════════
# quokka_w1 | 굿즈샵 2회차
@bg downtown eve
@dress casual
토요일 저녁의 번화가. 굿즈 가게 앞에 줄 선 사람들 사이에서 누가 까치발을 들고 있다.
@show quokka center
@emo quokka !
quokka.surprise: 어, {name} 님?! 여긴 어떻게… 아, 저는 한정판 키캡 2차 판매 때문에요. 1차는 서버가 터져서 놓쳤거든요.
me: 헤드셋이… 없네요?
quokka.flustered: 주, 주말에는 안 써요. 연습 중이에요. 사람 많은 데서 방패 없이 버티기.
? 뭐라고 할까
- "그럼 오늘은 제가 파티원 할게요" | quokka+3
quokka.joy: 진짜요? 그럼 탱커는 {name} 님이에요! 줄 앞쪽은 맡길게요!
- "지금 난이도는 몇쯤 돼요?" | quokka+2
quokka.think: 원래 '지옥'인데… 방금 '어려움'으로 내려갔어요. 아는 얼굴 버프예요.
?end
(그녀는 키캡을 손에 넣자 봉투째로 머리 위에 들어 올렸다. 줄 선 사람들이 작게 박수를 쳤다.)
quokka.happy: 깼다! 오늘 퀘스트 클리어예요!

# quokka_w2 | 정기 레이드
@bg pcbang day
@dress casual
토요일 낮의 PC방. 구석 자리에서 낯익은 뒷머리가 모니터를 노려보고 있다.
@show quokka center
quokka.focus: 힐 들어가요, 3, 2… 어? {name} 님?! 잠깐만요, 이 판만 끝내고요!
(화면 속의 그녀는 회사에서보다 열 배쯤 빠르게 말한다.)
quokka.flustered: 그… 옆자리 비었는데요. 혹시, 한 판만 같이 해 볼래요? 제가 다 알려 줄게요.
@hidden quokka 30
(헤드셋 없이, 목소리로만 지시를 내리는 길드 마스터. 내 캐릭터는 그 뒤만 따라다녔다.)
@cg off
? 판이 끝나고
- "마스터 덕분에 살았어요" | quokka+3
quokka.joy: 아니에요! {name} 님이 끝까지 안 죽어서 깬 거예요! 오늘 MVP예요!
- "게임 속 쿼카 씨, 멋있었어요" | quokka+3
quokka.flustered: 게, 게임 밖에서도… 조금씩 그렇게 해 보려고요. 지금처럼요.
?end
@emo quokka blush
(그녀는 내 자리의 남은 시간을 자기 카드로 한 시간 더 충전했다. 말없이.)

// ══════════ 라무 ══════════
# ramu_w1 | 츄러스 영업
@bg amuse day
@dress casual
토요일 낮의 놀이공원. 츄러스 가게 앞에서 누가 직원과 한참 이야기를 나누고 있다.
@show ramu center
ramu.happy: 어! {name} 씨! 여기 츄러스 사장님이랑 방금 친구 됐어요! 하나 더 얹어 주셨어요!
me: 주말에도 영업하시는 거예요?
ramu.think: 영업 아니에요! 그냥… 맛있다고 말했더니 사장님이 좋아하셔서. 어? 이게 영업인가?
? 뭐라고 할까
- "그게 라무 씨 재능이죠" | ramu+3
ramu.wink: 헤헤, 그럼 재능으로 얻은 츄러스니까 반 나눠요! 큰 쪽 드세요!
- "저도 그 비법 배우고 싶어요" | ramu+2
ramu.smile: 비법은 하나예요. 좋은 건 좋다고 바로 말하기! 지금도요. {name} 씨 만나서 좋아요!
?end
(츄러스의 설탕이 그녀 코끝에 묻었다. 알려 주자 귀까지 빨개졌다.)

# ramu_w2 | 빵집 신메뉴
@bg downtown eve
@dress casual
토요일 저녁의 번화가. 빵집 앞에 「오늘의 신메뉴」 푯말이 서 있고, 라무 씨가 맨 앞에 서 있다.
@show ramu center wwave
ramu.happy: {name} 씨! 딱 맞춰 왔어요! 5분 뒤에 꿀빵이 나와요. 제가 한 시간 전부터 지켰어요!
me: 한 시간이나요?
ramu.focus: 거래처는 기다려 주지 않지만, 빵은 기다린 만큼 보답하거든요.
@hidden ramu 30
(갓 나온 꿀빵을, 그녀는 받자마자 반으로 갈랐다. 김이 올랐다.)
@cg off
? 뭐라고 할까
- "큰 쪽은 라무 씨가 드세요" | ramu+3
ramu.surprise: 어… 저 그런 말 처음 들어요. 맨날 제가 큰 쪽 드리는 사람이었는데.
- "한 시간 기다린 맛이에요" | ramu+2
ramu.happy: 그쵸! 그리고 같이 먹으면 두 시간 기다린 맛이 나요!
?end
@emo ramu heart
(돌아가는 길에 그녀는 꿀빵 봉투를 품에 안고 걸었다. 식을까 봐서라고 했다.)

// ══════════ 목츄리 ══════════
# mok_w1 | 퍼레이드 답사
@bg amuse eve
@dress casual
토요일 저녁의 놀이공원. 퍼레이드가 지나가는 길목에서 누가 수첩에 뭔가를 맹렬히 적고 있다.
@show mok center
@emo mok fire
mok.joy: {name} 씨! 봤어요? 방금 그 조명 전환! 창립기념일 때 저거 할 거예요! 예산은 지금부터 생각하고요!
me: 주말에도 행사 준비하는 거예요?
mok.wink: 답사예요, 답사! 노는 것처럼 보이는 건 착시고요!
? 뭐라고 할까
- "그럼 저는 관객 반응 담당 할게요" | mok+3
mok.happy: 채용! 지금부터 박수는 크게, 환호는 더 크게 부탁해요!
- "오늘은 그냥 놀아도 되잖아요" | mok+2
mok.surprise: 그냥… 놀아요? 준비 안 하고요? …그거 어떻게 하는 거였더라.
?end
@fx confetti
(퍼레이드의 색종이가 쏟아졌다. 그녀는 수첩을 덮고, 머리에 앉은 색종이를 떼지도 않고 웃었다.)

# mok_w2 | 돗자리 1호 손님
@bg park day
@dress casual
@fx sakura
토요일 낮의 공원. 벚나무 아래에 돗자리가 펴져 있고, 츄리 씨가 혼자 김밥 도시락 여섯 개를 늘어놓고 있다.
@show mok center
mok.surprise: 어?! {name} 씨! 진짜 왔어요? 상태 메시지 보고요? 아무도 안 올 줄 알았는데!
me: 여섯 개나 쌌어요?
mok.focus: 혹시 많이 올까 봐서요. 행사는 항상 넉넉하게 준비하는 거예요. …한 명도 안 오면 제가 다 먹으려고 했고요.
@hidden mok 30
(벚꽃잎이 김밥 위로 떨어졌다. 그녀는 그걸 「토핑」이라고 불렀다.)
@cg off
? 뭐라고 할까
- "1호 손님이라 영광이에요" | mok+3
mok.joy: 1호이자 VIP예요! 김밥은 참치부터 드세요! 제일 자신 있는 거예요!
- "다음엔 제가 음료 가져올게요" | mok+3
mok.happy: 다음…! 다음이 있는 행사가 제일 좋은 행사예요!
?end
@emo mok heart
(여섯 개 중에 네 개를 둘이서 먹었다. 남은 두 개는 월요일에 사무실로 가져간다고 했다.)

// ══════════ 한아련 ══════════
# aryeon_w1 | 색 보러 온 사람
@bg aquarium day
@dress casual
토요일 낮의 수족관. 수조 앞에 선 누군가가 색 견본 카드를 유리에 대 보고 있다.
@show aryeon center
aryeon.think: …신입. 조용히 해. 지금 저 파랑이 몇 번인지 보는 중이니까.
me: 물고기 보러 온 게 아니에요?
aryeon.smile: 물고기는 덤이야. 이 조명 아래의 파랑은 모니터로는 안 나와. 그래서 가끔 와.
? 뭐라고 할까
- "제 눈에는 그냥 다 파란색인데요" | aryeon+2
aryeon.proud: 그러니까 넌 굴림체를 썼지. …저기 봐. 위쪽은 초록이 섞였고, 아래는 보라가 섞였어.
- "저 파랑, 아련 씨 타블렛 케이스 색이네요" | aryeon+3
aryeon.surprise: …그걸 봤어? 눈이 있긴 하네.
?end
(그녀는 견본 카드 한 장을 뽑아 내 손에 놓았다. 뒷면에 연필로 「오늘의 파랑」이라고 적혀 있었다.)

# aryeon_w2 | 방해 금지
@bg bookstore day
@dress casual
토요일 낮의 서점. 디자인 서가 구석, 2인용 탁자에 아련 씨가 책을 쌓아 놓고 앉아 있다.
@show aryeon center wbook
aryeon.think: 방해 금지라고 써 놨을 텐데.
me: 맞은편 자리가 비어 있길래요.
aryeon.flustered: …비워 둔 거야. 여백은 일부러 두는 거라고.
@hidden aryeon 30
(그녀는 쌓아 둔 책 중에 한 권을 내 쪽으로 밀었다. 표지에는 『처음 만나는 타이포그래피』.)
@cg off
? 뭐라고 할까
- "이거 저 읽으라고 골라 둔 거예요?" | aryeon+3
aryeon.surprise: 지나가다 눈에 띄었을 뿐이야. …37쪽부터 봐. 거기가 네 약점이니까.
- "조용히 옆에서 읽을게요" | aryeon+2
aryeon.smile: 그래. 넘기는 소리는 작게.
?end
@emo aryeon blush
(두 시간 동안 둘 다 한마디도 하지 않았다. 일어설 때 그녀가 말했다. 「다음에도 이 자리.」)

// ══════════ 모나양 ══════════
# mona_w1 | 문구 서가의 요정
@bg bookstore eve
@dress casual
토요일 저녁의 서점. 문구 서가 앞에서 누가 포스트잇 묶음을 색깔별로 들었다 놨다 하고 있다.
@show mona center wbag
@emo mona !
mona.surprise: 아…! {name} 님…! 저, 저는 그냥 메모지를 보충하러… 회사 건 회사 걸로 사야 하니까, 이건 제 거예요.
me: 색깔을 엄청 신중하게 고르네요.
mona.think: 노랑은 안내용, 분홍은 응원용이에요. 연두는… 아직 쓸 데를 못 정했어요.
? 뭐라고 할까
- "연두는 저한테 쓰는 걸로 해요" | mona+3
mona.flustered: {name} 님 전용이요…? 그, 그럼 연두는 아껴 써야겠네요…
- "분홍 메모, 저도 받아 봤어요" | mona+2
mona.happy: 읽으셨어요…? 「오늘도 수고하셨어요」였죠. 그거, 세 번 고쳐 쓴 거예요.
?end
(그녀는 연두색 묶음을 장바구니 맨 위에 올렸다. 다른 것들에 눌리지 않게.)

# mona_w2 | 해파리 수조
@bg aquarium eve
@dress casual
토요일 저녁의 수족관. 사람이 빠진 시간, 해파리 수조 앞에 모나양이 혼자 서 있다.
@show mona center
mona.smile: 아, {name} 님… 여긴 저녁이 제일 조용해요. 해파리는 말을 안 해도 되니까 좋아요.
me: 방해한 건 아니죠?
mona.worry: 아, 아니요…! 저… 사실 상태 메시지, 누가 볼까 봐 세 번 지웠다가 올린 거예요.
@hidden mona 30
(해파리 불빛이 그녀의 옆얼굴을 천천히 지나갔다. 오늘은 손에 포스트잇이 없다.)
@cg off
? 뭐라고 할까
- "올려 줘서 다행이에요. 덕분에 왔으니까" | mona+3
mona.flustered: 그, 그럼… 다음에도 올릴게요. 지우지 않고요.
- "저기 제일 느린 해파리, 귀엽네요" | mona+2
mona.happy: 저도 저 아이가 제일 좋아요. 느려도… 끝까지 가거든요.
?end
@emo mona blush
mona.proud: 저… 같이 봐요. 조금만 더요. …방금 건 안 고치고 말한 거예요.
`);

// ══════════ 4월 18일 일요일 — 해안도로 자전거 여행 (CAL wk: 오전·오후를 통째로 쓴다) ══════════
STORY(`
# bike | 해안도로 자전거 여행
@title 4월 18일 일요일 | 해안도로 자전거 여행
@bgm fun
@bg coast day dip
@dress sport
@ill bike0
아침 8시, 회사 앞. 대여 자전거 열 대가 줄지어 서 있었다. 버스로 한 시간을 달려 바다가 보이는 해안도로 입구에 내렸다.
(앞에서부터 메루 선배, 신규 씨, 지부장님, 라무 씨… 알록달록한 헬멧이 바닷가 길을 따라 한 줄로 늘어섰다.)
@ill off
@show mok center
@act mok hop
@emo mok fire
mok.joy: 제1회 지력상사 해안도로 라이딩! 오늘 코스는 총 32킬로미터! 중간 쉼터에서 단체 사진, 점심은 바닷가 칼국수입니다!
@show mok left
@show gpt right run
gpt.focus: 출발 전 점검. 헬멧 턱끈은 손가락 두 개가 들어갈 만큼. 브레이크는 양쪽 다 쥐어 보십시오.
@act gpt nod
gpt.smile: …{name} 사원도. 턱끈이 조금 헐겁습니다.
me: 앗, 네! 지금 조이겠습니다.
mok.wink: 지부장님은 어제 코스 답사까지 다녀오셨대요. 계획서가 열두 장이에요!
gpt.flustered: …열한 장입니다. 한 장은 표지라서.
@hide all
@sfx whoosh
(출발. 바닷바람이 헬멧 틈으로 들어온다. 파도 소리가 페달 박자를 따라온다.)

@show byeong center
@emo byeong fire
byeong.proud: 저기 오르막 보이지? 꼭대기까지 쉬지 않고 가는 사람이 오늘의 MVP.
(눈앞에 꽤 가파른 오르막이 나타났다. 허벅지가 벌써 항의한다.)
? 첫 오르막, 어떻게 할까
- "끝까지 페달을 밟는다" | byeong+3
@fx shake
(기어를 내리고 엉덩이를 들었다. 숨이 턱까지 찼지만 바퀴는 멈추지 않았다.)
@act byeong hop
byeong.joy: 오, 따라오네! 좋아, 꼭대기에서 하이파이브!
- "내려서 끌고 간다" | itwo+3
@hide byeong
@show itwo center
itwo.smile: 저도 내릴래요. 걸으면 바다가 더 오래 보이거든요.
(둘이 나란히 자전거를 끌고 올라갔다. 이투 씨는 숨이 찬 와중에도 갈매기 숫자를 셌다.)
@emo itwo music
itwo.happy: 일곱 마리. …아, 여덟.
- "뒤처진 사람이 없는지 살핀다" | mona+3
@hide byeong
@show mona center
@emo mona sweat
mona.flustered: 저, 저는 괜찮아요! 먼저 가셔도… 진짜로요…
me: 같이 가요. 저도 사실 힘들어요.
@act mona nod
mona.happy: …그럼, 제가 앞에서 끌어 드릴게요. 거짓말이에요. 옆에서만요.
?end
@hide all

@sfx boom
@fx shake
(내리막 끝에서 「퍽!」 하는 소리. 라무 씨 자전거 뒷바퀴가 납작하게 주저앉았다.)
@show ramu center
@act ramu jolt
@emo ramu sweat
ramu.surprise: 으앗! 제 자전거가… 꿀단지처럼 찌그러졌어요!
@show ramu left
@show singyu right
singyu.think: 펑크예요. 남은 거리는 쉼터까지 4.2킬로미터. 걸으면 50분, 고치면 15분이요.
? 어떻게 할까
- "예비 튜브 있어요. 제가 갈아 볼게요" | ramu+3, singyu+1
(유튜브에서 본 대로 바퀴를 빼고 튜브를 갈았다. 손이 시커매졌지만 바람은 들어갔다.)
@act ramu hop
ramu.happy: 고쳤다! {name} 씨 손, 제가 물티슈로 닦아 드릴게요. 꿀 냄새 나는 거예요!
singyu.smile: 12분. 예상보다 빨랐네요. …잘했어요.
- "쉼터까지 같이 끌고 가요" | ramu+2, singyu+2
@emo ramu heart
ramu.wink: 그럼 걷는 동안 노래해요! 꿀, 단지, 꿀, 단지!
singyu.happy: 박자가 일정해서 걷기 좋네요. 계산에 넣어 둘게요.
?end
@hide all

@bgm calm
@fx sparkle
@ill bike1
정오. 숲 그늘이 드리운 쉼터에 모두 모였다. 지부장님이 셀카봉을 꺼냈다.
(메루 선배가 카메라 쪽으로 손을 뻗고, 라무 씨는 노란 장갑으로 손을 흔들고, 병살 씨는 핸들에 턱을 괴었다. 아련 씨는 담벼락에 앉아 구도를 고쳐 줬다.)
@sfx pop
(찰칵. 「신입은 가운데!」 등 떠밀려 한가운데에 섰다. 나까지 열한 명, 전부 웃고 있다. 회사 단톡방 사진첩에 「쉼터의 단체 사진」이 올라왔다.)
@ill off
@show aryeon center
aryeon.think: …역광이었는데, 이 정도면 괜찮아. 다들 표정이 좋아서.
@show aryeon left
@show quokka right
@emo quokka sparkle
quokka.happy: 단체 사진 획득! 이건 레어 보상이에요. 배경화면 확정!
@hide all
(바닷가 칼국수로 점심을 먹었다. 오후 구간은 두 명씩 나란히 달리기로 했다.)
@pick bike 오후 구간, 누구 옆에서 나란히 달릴까?

@bg coast eve
@bgm love
@fx bokeh
@ill bike2
해 질 무렵. 마지막 쉼터 담벼락에 자전거 두 대가 나란히 기대 서 있다. 헬멧 두 개, 물병 두 개.
(바다가 주황색으로 물들었다. 오늘 하루가 페달 한 바퀴처럼 동그랗게 끝나 간다.)
@ill off
@fx bokeh off
@show gpt center run
gpt.happy: 전원 무사고, 완주. 오늘 일정은 계획서보다 좋았습니다. …계획에 없던 일이 더 좋았던 것 같습니다.
@show gpt right run
@show mok left
@act mok hop
mok.joy: 다음엔 야간 라이딩이에요! 다들 반사판 준비!
gpt.worry: 그건 결재한 기억이…
mok.wink: 방금 웃으셨으니까 결재하신 걸로!
@hide all
(돌아가는 버스에서 거의 다 잠들었다. 허벅지는 내일 분명히 아플 것이다. 그래도 저녁은 아직 남아 있다.)

# bike_gpt
@show gpt center run
gpt.focus: 케이던스 분당 85회. {name} 사원, 페이스 좋습니다.
me: 지부장님, 라이딩도 숫자로 하세요?
@act gpt nod
gpt.smile: 숫자로 시작해서… 오늘은 바다를 보느라 세는 걸 잊었습니다. 보고서에는 적지 않겠습니다.

# bike_meru
@show meru center
@act meru hop
meru.joy: 후배님, 저기 등대까지 경주! 지는 사람이 아이스크림!
me: 선배, 출발 신호도 안 했잖아요!
@emo meru heart
meru.wink: 신호는 마음으로 줬어! …에이, 같이 도착하자. 아이스크림은 반반.

# bike_singyu
@show singyu center
singyu.think: 바람이 맞바람이라 제 뒤에 붙으면 힘이 18퍼센트 덜 들어요.
me: 그럼 신규 씨 뒤에 붙을게요.
@emo singyu blush
singyu.flustered: …그 계산엔 뒤에서 들리는 숨소리가 신경 쓰인다는 변수가 없었네요.

# bike_byeong
@show byeong center
@emo byeong fire
byeong.proud: 나란히 달리는 거면 내가 바깥쪽. 차 오면 내가 먼저 보니까.
me: 병살 씨, 의외로 세심하네요.
@act byeong jolt
byeong.flustered: 의외는 빼. …그냥 직구로 말하면, 옆에 있는 게 좋아서 그래.

# bike_itwo
@show itwo center
itwo.smile: 천천히 가요. 바퀴 소리랑 파도 소리가 겹치는 게 좋아서요.
me: 이투 씨랑 있으면 시간이 느리게 가요.
@emo itwo blush
itwo.wink: 후훗, 느리게 가는 거, 저는 좋아해요. 오래 가니까.

# bike_quokka
@show quokka center
@emo quokka fire
quokka.focus: 파티 이동 속도는 제일 느린 사람 기준. 그러니까 저한테 맞춰 주세요.
me: 그럼 쿼카 씨가 파티장이에요?
@act quokka hop
quokka.joy: 네! 첫 번째 명령, 저기 편의점에서 아이스크림 버프 받기!

# bike_ramu
@show ramu center
@emo ramu music
ramu.happy: 아까 바퀴 고쳐 준 거, 아직 고마워서 계속 웃음이 나요!
me: 라무 씨 바퀴는 이제 괜찮아요?
@act ramu hop
ramu.wink: 완전 빵빵해요! 갓 구운 식빵처럼요!

# bike_mok
@show mok center
@act mok hop
mok.joy: 사실 이 코스, 노을 시간 맞추려고 출발 시각을 세 번 바꿨어요!
me: 그래서 이렇게 딱 맞았구나.
@emo mok sparkle
mok.wink: 행사는 타이밍이죠. …같이 보고 싶은 사람이 있으면 더 중요하고요.

# bike_aryeon
@show aryeon center
aryeon.think: …잠깐 서. 저기 바위랑 바다랑 너, 삼분할로 딱 맞아.
me: 저도 그림에 들어가요?
@emo aryeon blush
aryeon.smile: 풍경만 그리면 심심하니까. …여백이 하나 있으면 좋겠다고 생각했어.

# bike_mona
@show mona center
@emo mona sweat
mona.flustered: 저, 저 옆에서 달려도 돼요? 속도 못 맞추면 말해 주세요…
me: 지금 딱 좋아요.
@act mona nod
mona.happy: …다행이다. 바퀴가 둘 다 같은 박자로 굴러가요. 그거면 돼요.
`);
