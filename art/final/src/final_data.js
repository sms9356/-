/* 지부장님, 먼저 퇴근하겠습니다!(final) v7.5 — 문제은행 · 낱말 결합 · 함정 · 트릭 · 퇴근하기 버튼 경로 · 판정
   DOM/캔버스 없이 동작: 게임과 node 검사(t_final.js)가 같은 코드를 씀. 판정은 토큰 ID 순서로만 함. */
const FN_DATA = (() => {
  const rng = s => { let x = (s >>> 0) || 1; return () => { x ^= x << 13; x >>>= 0; x ^= x >> 17; x ^= x << 5; x >>>= 0; return x / 4294967296; }; };
  const pick = (r, a) => a[Math.floor(r() * a.length) % a.length];
  const shuffle = (r, a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const wpick = (r, o) => { let s = 0; for (const k in o) s += o[k]; let v = r() * s; for (const k in o) { v -= o[k]; if (v <= 0) return k; } return Object.keys(o)[0]; };

  /* ---------- 분류 15 · 상황 · 등장 대사 · 어울리는 배경 ---------- */
  const CAT = {
    basic:    { name: '기본 퇴근',   bg: ['sunset', 'night', 'rain'], sit: ['오후 6시, 가방을 챙겼다.', '모니터를 끄고 일어섰다.', '오늘 일은 여기까지다.'], intro: ['음? 김사원, 할 말 있나?', '어디 가나, 자네?', '…무슨 일인가?'] },
    ontime:   { name: '정시 퇴근',   bg: ['sunset', 'friday'], sit: ['시계가 정확히 6시를 가리킨다.', '정시 퇴근 알림이 울렸다.', '6시 정각, 사무실이 조용해졌다.'], intro: ['벌써 6시인가?', '시계는 왜 자꾸 보나?', '정시라… 그래서?'] },
    done:     { name: '업무 완료',   bg: ['sunset', 'monthend', 'night'], sit: ['오늘 할 일을 전부 끝냈다.', '마지막 보고서를 저장했다.', '할 일 목록이 모두 지워졌다.'], intro: ['일은 다 끝났나?', '보고서는 어떻게 됐나?', '오늘 진도는 어디까지인가?'] },
    refuseOT: { name: '야근 거절',   bg: ['night', 'rain', 'sunset'], sit: ['지부장님이 야근 이야기를 꺼낼 것 같다.', '사무실에 야식 메뉴판이 돌고 있다.', '다들 눈치만 보고 있다.'], intro: ['오늘 다들 좀 남지?', '저녁은 시켜 먹을까 하는데…', '자네 오늘 바쁜가?'] },
    refuseMore:{ name: '추가 업무 거절', bg: ['monthend', 'night', 'sunset'], sit: ['지부장님 손에 새 서류가 들려 있다.', '퇴근 직전, 업무 요청 메신저가 왔다.', '책상 위에 낯선 파일이 놓였다.'], intro: ['아, 이거 하나만 더…', '이건 지금 해 줄 수 있지?', '급한 건 아닌데 말이야…'] },
    friday:   { name: '금요일',     bg: ['friday', 'sunset'], sit: ['금요일 오후 6시다!', '달력에 주말 표시가 반짝인다.', '이번 주도 끝났다.'], intro: ['금요일이군. 그래서?', '벌써 주말인가?', '이번 주 마무리는 잘 됐나?'] },
    weekend:  { name: '주말',       bg: ['friday', 'sunset'], sit: ['주말 계획이 머릿속에 가득하다.', '내일은 토요일이다.', '주말 날씨가 맑다고 한다.'], intro: ['주말에 뭐 하나?', '주말엔 출근 안 하나?', '이번 주말 일정은?'] },
    meeting:  { name: '회의',       bg: ['sunset', 'monthend'], sit: ['긴 회의가 방금 끝났다.', '회의실 불을 껐다.', '회의록을 막 저장했다.'], intro: ['회의는 잘 정리됐나?', '회의록은?', '내일 회의 준비는?'] },
    trip:     { name: '출장 복귀',   bg: ['rain', 'night', 'sunset'], sit: ['출장에서 막 돌아왔다.', '캐리어를 끌고 사무실에 들렀다.', 'KTX에서 내리자마자 왔다.'], intro: ['출장은 어땠나?', '돌아왔군. 보고는?', '출장 정산은 어떻게 됐나?'] },
    vacation: { name: '휴가 전후',   bg: ['sunset', 'friday'], sit: ['내일부터 휴가다.', '휴가 신청서가 승인됐다.', '휴가에서 막 돌아왔다.'], intro: ['휴가라고 했나?', '자리 비우는 동안 일은?', '휴가 잘 다녀왔나?'] },
    submit:   { name: '서류 제출',   bg: ['monthend', 'sunset'], sit: ['서류를 모두 제출했다.', '제출 마감 10분 전이다.', '제출 확인 메일이 왔다.'], intro: ['서류는 냈나?', '제출 기한이 오늘이지?', '서류는 어디 있나?'] },
    approval: { name: '결재',       bg: ['monthend', 'sunset', 'night'], sit: ['결재 서류를 올려 두었다.', '결재함에 내 서류가 있다.', '결재 도장이 찍혀 돌아왔다.'], intro: ['결재는 올렸나?', '결재 서류는?', '결재받을 건 남았나?'] },
    email:    { name: '이메일',     bg: ['sunset', 'night', 'rain'], sit: ['받은 메일함이 0이 됐다.', '마지막 메일을 보냈다.', '메일 알림이 잠잠해졌다.'], intro: ['메일은 확인했나?', '거래처 회신은?', '메일 보낸 건 어떻게 됐나?'] },
    handover: { name: '인수인계',   bg: ['monthend', 'sunset'], sit: ['인수인계 문서를 정리했다.', '후임에게 설명을 마쳤다.', '인계 목록을 출력했다.'], intro: ['인수인계는 끝났나?', '자네 업무는 누가 보나?', '인계 문서는?'] },
    final:    { name: '최종 퇴근',   bg: ['sunset', 'night', 'rain'], sit: ['오늘의 마지막 업무, 퇴근 인사다.', '문 앞까지 왔다. 인사만 남았다.', '가방끈을 꽉 쥐었다.'], intro: ['…그래, 할 말 있으면 해 보게.', '김사원? 거기 서 보게.', '나한테 할 말이 있다고?'] } };
  const CATS = Object.keys(CAT);

  /* ---------- 문장 120개(| = 띄어 씀, + = 붙여 씀) ---------- */
  const S = {
    basic: ['지부장님,|먼저|퇴근+하겠습니다.', '지부장님,|오늘은|먼저|들어가보겠습니다.', '먼저|퇴근+하겠습니다.|내일|뵙겠습니다.', '지부장님,|저|먼저|일어나겠습니다.',
      '오늘|하루도|고생하셨습니다.|먼저|가보겠습니다.', '지부장님,|내일|아침에|다시|뵙겠습니다.', '그럼|저는|이만|퇴근+하겠습니다.', '모두|고생하셨습니다.|먼저|들어가겠습니다.'],
    ontime: ['6시|됐습니다.|정시|퇴근+하겠습니다.', '지부장님,|정시라서|먼저|나가보겠습니다.', '오늘은|정시에|퇴근+하겠습니다.', '업무|시간이|끝났으니|먼저|가보겠습니다.',
      '시계를|보니|퇴근|시간입니다.', '지부장님,|6시|정각입니다.|들어가보겠습니다.', '칼퇴+하겠습니다.|내일|일찍|오겠습니다.'],
    done: ['오늘|업무는|모두|마쳤습니다.|먼저|퇴근+하겠습니다.', '보고서는|책상에|올려두었습니다.|먼저|가보겠습니다.', '맡은|일을|끝냈습니다.|퇴근+하겠습니다.', '오늘|할|일은|다|끝냈습니다.',
      '자료|정리를|마쳤습니다.|내일|뵙겠습니다.', '남은|업무는|내일|처리+하겠습니다.', '검토|끝났습니다.|먼저|들어가보겠습니다.', '업무|일지를|작성했습니다.|퇴근+하겠습니다.',
      '지부장님,|오늘|업무는|모두|마쳤습니다.|먼저|퇴근+하겠습니다.', '오늘|맡은|보고서는|모두|끝내서|공유|폴더에|올렸습니다.'],
    refuseOT: ['오늘은|약속이|있어서|먼저|들어가겠습니다.', '죄송하지만|오늘은|남기가|어렵습니다.', '내일|일찍|와서|마무리+하겠습니다.', '오늘은|선약이|있어서|정시에|먼저|들어가보겠습니다.', '오늘은|집에|일이|있어서|먼저|가보겠습니다.',
      '지부장님,|오늘은|정시에|가야|합니다.', '병원|예약이|있어서|먼저|나가보겠습니다.', '남은|건은|내일|오전까지|끝내겠습니다.',
      '남은|자료는|내일|오전까지|정리해서|메일로|보내드리겠습니다.'],
    refuseMore: ['그|건은|내일|아침에|바로|하겠습니다.', '추가|업무는|내일|확인+하겠습니다.', '오늘은|여기까지|하고|내일|이어서|하겠습니다.', '지금|바로는|어렵고|내일|처리+하겠습니다.',
      '내일|첫|업무로|챙기겠습니다.', '메모해|두었다가|내일|진행+하겠습니다.', '지부장님,|그건|월요일에|하겠습니다.', '그|자료는|내일|오전|중으로|꼭|정리해서|드리겠습니다.'],
    friday: ['즐거운|주말|보내세요.|월요일에|뵙겠습니다.', '지부장님,|불금|보내세요.|먼저|퇴근+하겠습니다.', '이번|주도|고생하셨습니다.|월요일에|뵙겠습니다.', '금요일이라|오늘은|먼저|들어가보겠습니다.',
      '한|주|마무리|잘|하셨습니다.', '주말|잘|쉬시고|월요일에|뵙겠습니다.', '지부장님도|편안한|주말|되세요.', '지부장님,|이번|주도|고생하셨습니다.|월요일|아침에|뵙겠습니다.', '이번|주도|정말|고생하셨습니다.|즐거운|주말|보내세요.'],
    weekend: ['주말에는|푹|쉬고|오겠습니다.', '이번|주말엔|가족과|보내겠습니다.', '주말|잘|보내시고|건강하세요.', '월요일|아침에|힘차게|출근+하겠습니다.',
      '토요일엔|쉬겠습니다.|먼저|가보겠습니다.', '즐거운|휴일|되세요.|먼저|들어가겠습니다.', '주말|동안|충전해서|오겠습니다.', '주말|동안|푹|쉬고|월요일에|더|열심히|하겠습니다.'],
    meeting: ['회의록은|정리해서|메일로|보냈습니다.', '내일|회의|자료는|준비해두었습니다.', '회의|끝났으니|먼저|퇴근+하겠습니다.', '회의|내용은|내일|공유+하겠습니다.',
      '내일|오전|회의에서|뵙겠습니다.', '회의실|정리까지|모두|마쳤습니다.', '오늘|회의|수고|많으셨습니다.', '회의록은|공유|폴더에|올렸고|내일|아침에|보고+드리겠습니다.'],
    trip: ['출장|보고는|내일|드리겠습니다.', '출장에서|막|돌아왔습니다.|오늘은|들어가보겠습니다.', '출장|정산은|내일|올리겠습니다.', '다녀왔습니다.|자세한|보고는|내일|하겠습니다.',
      '출장|잘|다녀왔습니다.|먼저|퇴근+하겠습니다.', '영수증은|책상에|두고|가겠습니다.', '지방|출장이라|피곤해서|먼저|들어가겠습니다.', '출장|보고서는|내일|오전|회의|전에|드리겠습니다.'],
    vacation: ['내일부터|휴가입니다.|잘|다녀오겠습니다.', '휴가|동안|잘|부탁드리겠습니다.', '휴가|잘|다녀오겠습니다.|먼저|퇴근+하겠습니다.', '휴가|복귀|후에|열심히|하겠습니다.',
      '다음|주|월요일에|복귀+하겠습니다.', '연차|쓰겠습니다.|급한|건은|연락주세요.', '휴가|잘|다녀와서|뵙겠습니다.', '휴가|동안|급한|건은|옆자리|대리님께|부탁드렸습니다.'],
    submit: ['서류는|제출했습니다.|먼저|들어가보겠습니다.', '보고서|제출을|모두|완료했습니다.', '견적서는|거래처에|메일로|보내드렸습니다.', '기획서|초안은|공유|폴더에|올렸습니다.',
      '내일까지|제출할|서류는|다|냈습니다.', '제출|서류|확인|부탁드립니다.', '서류|원본은|캐비닛에|넣어두었습니다.', '오늘|마감인|서류는|모두|제출했고|사본은|책상에|있습니다.'],
    approval: ['결재|올려두었습니다.|확인|부탁드립니다.', '결재|서류는|책상|위에|있습니다.', '오늘|결재는|모두|마쳤습니다.', '결재가|끝나면|내일|진행+하겠습니다.',
      '지부장님,|결재|감사합니다.|먼저|가보겠습니다.', '전자|결재로|오늘|상신했습니다.', '오늘|올린|결재|서류는|내일|오전에|확인|부탁드립니다.', '결재|반려|건은|내일|수정+하겠습니다.', '지부장님,|결재|올려두었습니다.|확인하시면|내일|진행+하겠습니다.'],
    email: ['메일로|보고|드렸습니다.|확인|부탁드립니다.', '거래처|메일은|모두|답장했습니다.', '급한|메일은|휴대폰으로|확인+하겠습니다.', '요청하신|자료는|메일로|보내드렸습니다.',
      '회신은|내일|오전에|드리겠습니다.', '오늘|메일함|정리까지|끝냈습니다.', '지부장님도|참조로|넣어서|보내두었습니다.', '거래처|메일에는|답장했고|급한|건은|내일|처리+하겠습니다.'],
    handover: ['인수인계|문서는|공유|폴더에|있습니다.', '업무|인계는|마쳤습니다.|먼저|퇴근+하겠습니다.', '후임에게|업무를|잘|설명해두었습니다.', '인계|목록은|메일로|보냈습니다.',
      '급한|건은|옆자리에|부탁해두었습니다.', '인수인계는|내일|오전에|마무리+하겠습니다.', '담당자|연락처도|함께|남겨두었습니다.', '인수인계|문서까지|정리했으니|먼저|퇴근+하겠습니다.'],
    final: ['지부장님,|오늘도|고생하셨습니다.|먼저|퇴근+하겠습니다.', '지부장님,|먼저|퇴근+하겠습니다.|좋은|저녁|되세요.', '오늘도|감사했습니다.|내일|뵙겠습니다.', '지부장님,|저는|이만|가보겠습니다.',
      '불|끄고|문|잠그고|가겠습니다.', '지부장님도|너무|늦지|마세요.', '정말|먼저|퇴근+하겠습니다.|안녕히|계세요.', '내일도|힘내겠습니다.|안녕히|계세요.',
      '오늘|정말|수고|많으셨습니다.', '그럼|이만|실례+하겠습니다.', '지부장님,|오늘도|감사했습니다.|내일|아침에|뵙겠습니다.', '오늘|하루도|정말|수고|많으셨습니다.|먼저|들어가겠습니다.', '지부장님,|오늘은|여기까지만|하고|먼저|퇴근+하겠습니다.', '지부장님,|내일|아침|9시에|다시|뵙겠습니다.|안녕히|계세요.'] };
  /* 출현 묶음(사양 비율): 일반 퇴근 25 · 업무 완료 20 · 다양한 문장 20 (+ 트릭 35) */
  const GROUP = { general: ['basic', 'ontime', 'final'], done: ['done', 'submit', 'approval', 'handover', 'email'], various: ['refuseOT', 'refuseMore', 'friday', 'weekend', 'meeting', 'trip', 'vacation'] };
  const SCN = []; for (const cat of CATS) S[cat].forEach((s, i) => {
    const toks = []; s.split('|').forEach(w => w.split('+').forEach((p, k) => toks.push({ text: p, tight: k > 0 })));
    SCN.push({ id: `${cat}_${String(i + 1).padStart(2, '0')}`, cat, toks }); });

  /* ---------- 함정 낱말 150+ (묶음별 · 실패 문구 종류) ---------- */
  const TRAP = {
    ot: ['야근', '밤새', '오늘 밤', '새벽까지', '추가로', '조금만 더', '열심히', '남아서', '마저', '야근하겠습니다.', '밤까지', '늦게까지', '남겠습니다.', '철야', '10시까지', '밤샘', '야식', '야근 수당', '내일 새벽', '막차까지', '내일 아침까지', '퇴근 미루기', '자정까지', '연장 근무', '잔업'],
    weekend: ['주말에도', '토요일에', '일요일에도', '휴일에', '출근', '다음 주까지', '주말 근무', '토요일 출근', '휴일 출근', '일요일까지', '주말 내내', '연휴에도', '공휴일에', '일요일 아침', '주말 출장', '토요일 오전', '주말 당직', '휴일 근무', '토요일까지'],
    dinner: ['회식', '술자리', '2차', '노래방', '예약', '참석', '회식은', '한잔', '건배!', '삼겹살', '3차까지', '참석하겠습니다.', '회식 자리', '노래방도', '소주', '맥주', '노래방 예약', '회식비', '고기', '회식 2차', '단체 회식', '회식 장소'],
    work: ['보고서', '회의록', '견적서', '결재', '수정본', '추가 업무', '자료 더', '복사', '프린트', '이메일', '엑셀', '기획안', '재검토', '다시 작성', '피피티', '통계', '정산', '품의서', '발표 자료', '수정하겠습니다.', '검토하겠습니다.', '시작하겠습니다.', '처리 중', '결재 올림', '서류 더', '체크리스트', '회의 준비', '인수인계서', '메일 더', '프린터', '스캔', '팩스', '도장', '결재 대기', '보고 준비'],
    comic: ['충성!', '넵!', '당연하죠!', '제가요?', '아이고!', '잠깐만요!', '살려주세요!', '집에 가고 싶어요!', '네넵!', '앗!', '헉!', '음…', '어머!', '오예!', '하하하', '퇴사', '사직서', '로또', '배고파요', '졸려요', '히익!', '우와!', '대박!', '사랑합니다!', '퇴근 취소', '안 가요', '배불러요', '집 가고파', '야호!'],
    misc: ['죄송합니다', '늦게', '아직', '천천히', '혼자', '대신', '전부', '계속', '그만', '나중에', '언제', '여기서', '가끔', '매일', '항상', '절대', '조금', '많이', '빨리', '이미', '벌써', '오늘만', '영원히', '혹시', '아마도', '대충'] };
  const TRAP_KIND = {}; for (const k in TRAP) for (const w of TRAP[k]) TRAP_KIND[w] = k;
  const TRAP_N = Object.values(TRAP).reduce((a, b) => a + b.length, 0);
  /* 분류마다 더 잘 나오는 함정 묶음 */
  const CAT_TRAP = { refuseOT: ['ot', 'ot', 'dinner'], refuseMore: ['work', 'work', 'ot'], friday: ['dinner', 'weekend', 'weekend'], weekend: ['weekend', 'weekend', 'dinner'], meeting: ['work', 'ot'], done: ['work', 'ot'], submit: ['work'], approval: ['work'], email: ['work'], handover: ['work', 'ot'], trip: ['work', 'dinner'], vacation: ['weekend', 'work'], basic: ['ot', 'dinner'], ontime: ['ot'], final: ['ot', 'dinner', 'weekend'] };

  /* ---------- 비슷한 말 함정(트릭 1~5): 시간 · 퇴근/출근 · 완료 표현 · 조사 · 존댓말 ---------- */
  const tail = w => { const m = w.match(/^(.*?)([.,!?…]*)$/); return [m[1], m[2]]; };
  const batchim = ch => { const c = ch.charCodeAt(0) - 0xAC00; return c >= 0 && c < 11172 && c % 28 !== 0; };
  const SIM = {
    time: [[/^내일$/, ['오늘', '모레']], [/^오늘$/, ['내일', '모레']], [/^오늘은$/, ['내일은', '모레는']], [/^오늘도$/, ['내일도']], [/^내일부터$/, ['오늘부터', '모레부터']], [/^내일까지$/, ['오늘까지', '모레까지']],
      [/^월요일에$/, ['화요일에', '일요일에']], [/^아침에$/, ['저녁에', '밤에']], [/^오전에$/, ['오후에', '밤에']], [/^오전까지$/, ['오후까지', '밤까지']], [/^오전$/, ['오후']], [/^6시$/, ['9시', '10시']], [/^정시에$/, ['늦게']], [/^지금$/, ['나중에']], [/^저녁$/, ['아침']]],
    commute: [[/^퇴근$/, ['출근']], [/^들어가겠습니다$/, ['나오겠습니다']], [/^들어가보겠습니다$/, ['나와보겠습니다']], [/^가보겠습니다$/, ['와보겠습니다']], [/^나가보겠습니다$/, ['들어와보겠습니다']], [/^칼퇴$/, ['칼출근']]],
    finish: [[/^마쳤습니다$/, ['시작했습니다', '미뤘습니다']], [/^끝냈습니다$/, ['시작했습니다', '미뤘습니다']], [/^완료했습니다$/, ['시작했습니다', '확인했습니다']], [/^제출했습니다$/, ['확인했습니다', '시작했습니다']],
      [/^끝났습니다$/, ['시작됐습니다']], [/^하겠습니다$/, ['했습니다', '확인했습니다']], [/^보냈습니다$/, ['받았습니다']], [/^올렸습니다$/, ['내렸습니다']], [/^답장했습니다$/, ['미뤘습니다']]],
    honor: [[/^하겠습니다$/, ['하시겠습니다', '하셨습니다']], [/^고생하셨습니다$/, ['고생했습니다', '고생하겠습니다']], [/^많으셨습니다$/, ['많았습니다']], [/^들어가겠습니다$/, ['들어가시겠습니다']],
      [/^가보겠습니다$/, ['가보시겠습니다']], [/^뵙겠습니다$/, ['보겠습니다']], [/^드리겠습니다$/, ['주겠습니다']], [/^부탁드립니다$/, ['부탁합니다']], [/^보내드렸습니다$/, ['보내줬습니다']], [/^감사했습니다$/, ['고마웠습니다']], [/^되세요$/, ['돼라']], [/^계세요$/, ['있어라']]] };
  /* 조사: 받침에 맞춰 는/를/도/가 ↔ 은/을/도/이 */
  const JOSA = w => { const [b, p] = tail(w); const m = b.match(/^(.+?)(은|는|을|를|도|이|가)$/); if (!m || m[1].length < 1) return [];
    if (/[에서로께]$/.test(m[1])) return [];
    const st = m[1], bc = batchim(st[st.length - 1]), set = bc ? ['은', '을', '도', '이'] : ['는', '를', '도', '가'];
    return set.filter(j => j !== m[2]).map(j => st + j + p); };
  const similar = (w, kinds) => { const [b, p] = tail(w), out = [];
    for (const k of kinds) { if (k === 'josa') { for (const x of JOSA(w)) out.push([x, 'josa']); continue; }
      for (const [re, alts] of SIM[k] || []) if (re.test(b)) for (const a of alts) out.push([a + p, k]); }
    return out; };

  /* ---------- 지부장 대사 60+ ---------- */
  const LINES = {
    start: ['…말해 보게.', '듣고 있네.', '그래, 뭔가?', '어디 한번 들어 보지.'],
    nod: ['음.', '그래서?', '계속해 보게.', '흠, 흠.', '오호.', '그렇지.', '응, 응.', '그래, 그래서?'],
    hesitate: ['천천히 말해 보게.', '왜 말을 하다 마나?', '…듣고 있다니까.', '목소리가 작구먼.', '할 말이 뭔가?'],
    wrong: ['응? 자네, 다시 말해 보게.', '뭐라고?', '방금 그건 뭔가?', '어허, 순서가 이상한데?'],
    done: ['그래, 알겠네.', '…그래, 가 보게.', '허허, 알았네.', '그래그래, 수고했네.', '흠, 그렇게 하게.', '알았으니 어서 가 보게.'],
    interrupt: ['잠깐, 그 보고서는 다 됐나?', '아, 그러고 보니 내일 회의가…', '내 커피 어디 갔지?', '오늘 날씨 참 좋군.', '그 엑셀 파일 말이야…', '요즘 젊은 사람들은 말이야…', '아참, 회식 날짜 잡아야 하는데.', '내 안경 어디 뒀더라.', '그나저나 다음 주 워크숍 말이야…', '요즘 회사 커피가 맛이 없어.', '자네 넥타이 괜찮군.'],
    button: ['잠깐만! 자네!', '아, 그러고 보니…', '가기 전에 하나만…', '어어, 그 버튼 말고!'],
    win: ['그래, 수고했네. 내일 보세.', '조심히 들어가게.', '오늘도 고생 많았네.', '허허, 칼같구먼. 가 보게.', '내일 늦지 말고!'],
    fail: { word: '자네, 방금 뭐라고 했나?', order: '그게 무슨 소리인가?', ot: '오, 야근을 하겠다고? 좋지!', dinner: '그래! 회식 참석하는 걸로 알겠네!', weekend: '주말에도 나오겠다고? 기특하군!', fake: '오, 그 버튼을 눌렀군!', time: '할 말이 없으면 업무나 마저 하게!' },
    staff: { win: ['안녕히 계세요!', '내일 뵙겠습니다!', '퇴근합니다~!'], fail: ['어… 어?', '그게 아니라…', '아아…'] } };
  const FAIL = {
    word: ['퇴근 인사를 잘못 말했습니다!', '“{s}”\n말이 헛나왔습니다.'], order: ['문장 순서가 올바르지 않습니다!', '“{s}”\n순서가 꼬였습니다.'],
    ot: ['실수로 야근을 신청했습니다!', '“{s}”\n야근 신청으로 접수됐습니다.'], dinner: ['회식에 참석하게 되었습니다!', '“{s}”\n회식 명단에 올랐습니다.'],
    weekend: ['주말 근무를 신청했습니다!', '“{s}”\n주말 출근이 확정됐습니다.'], fake: ['가짜 버튼을 눌렀습니다!', '“{b}” 버튼을 눌렀습니다.\n{x}'] };
  const FAKES = [{ text: '야근하기', icon: 'moon', kind: 'ot', x: '오늘 밤 야근이 확정됐습니다.' }, { text: '회식 참석', icon: 'beer', kind: 'dinner', x: '회식 명단에 올랐습니다.' },
    { text: '주말 출근', icon: 'cal', kind: 'weekend', x: '주말 출근이 확정됐습니다.' }, { text: '업무 추가', icon: 'doc', kind: 'work', x: '새 업무가 배정됐습니다.' }];
  const RESULT = ['퇴근 승인!', '칼퇴 성공!', '오늘도 고생하셨습니다!'];

  /* ---------- 난이도 ---------- */
  const DIFF = {
    easy:   { name: '쉬움',  tok: [4, 5], speed: [90, 110], fakes: [1, 1], reshuffle: 0, change: 0 },
    normal: { name: '보통',  tok: [4, 6], speed: [90, 130], fakes: [1, 2], reshuffle: 0, change: 0 },
    hard:   { name: '어려움', tok: [6, 8], speed: [100, 150], fakes: [2, 2], reshuffle: 1, change: 1 } };
  const diffOf = (tier, relax, r) => relax ? 'easy' : !tier ? (r < .35 ? 'easy' : 'normal') : tier === 1 ? (r < .75 ? 'normal' : 'hard') : (r < .55 ? 'normal' : 'hard');
  /* 트릭 비율(사양): 일반 25 · 업무 완료 20 · 다양한 문장 20 · 비슷한 낱말 15 · 조사/존댓말 10 · 방해 대사 5 · 재배치 3 · 복합 2 */
  const TRICK_W = { general: 25, done: 20, various: 20, similar: 15, josa: 10, interrupt: 5, reshuffle: 3, complex: 2 };

  /* ---------- 퇴근하기 버튼 구역 · 경로 8종 ---------- */
  const ZONE = { x: 22, y: 222, w: 808, h: 212 }, BTN = { w: 160, h: 64 };
  const LANE = { x0: ZONE.x + BTN.w / 2 + 6, x1: ZONE.x + ZONE.w - BTN.w / 2 - 6, y0: ZONE.y + BTN.h / 2 + 6, y1: ZONE.y + 136 - BTN.h / 2 };
  const FAKE_Y = ZONE.y + ZONE.h - BTN.h / 2 - 6;
  const PATTERNS = ['pingpong', 'diagonal', 'circle', 'zigzag', 'movestop', 'loop', 'burst', 'free'];
  const PNAME = { pingpong: '좌우 왕복', diagonal: '짧은 대각선', circle: '작은 원', zigzag: '완만한 지그재그', movestop: '이동 후 정지', loop: '하단 좌우 순환', burst: '느린 이동 + 짧은 가속', free: '범위 안 자유 이동' };
  /* 경로 = [t, x, y] 점 목록(사이는 직선) · 속도 v0~v1 px/s · 방향 유지 1~2초 · 멈춤 0.5~0.8초 · 순간이동 없음 */
  function path(pat, r, sp, change) {
    const P = [], cl = (v, a, b) => Math.max(a, Math.min(b, v)); let t = 0, x = cl((LANE.x0 + LANE.x1) / 2 + (r() - .5) * 200, LANE.x0, LANE.x1), y = (LANE.y0 + LANE.y1) / 2;
    const V = () => sp[0] + r() * (sp[1] - sp[0]);
    const go = (nx, ny, v) => { nx = cl(nx, LANE.x0, LANE.x1); ny = cl(ny, LANE.y0, LANE.y1); const d = Math.hypot(nx - x, ny - y); if (d < .5) return; t += d / v; x = nx; y = ny; P.push([t, x, y]); };
    const stop = () => { t += .5 + r() * .3; P.push([t, x, y]); };
    P.push([0, x, y]);
    let cur = pat, guard = 0;
    while (t < 40 && guard++ < 4000) {
      if (change && t > 6 && cur === pat) { cur = PATTERNS[(PATTERNS.indexOf(pat) + 3) % 8]; }
      if (cur === 'pingpong') { const v = V(), dir = x < (LANE.x0 + LANE.x1) / 2 ? 1 : -1, d = Math.min(v * (1 + r()), dir > 0 ? LANE.x1 - x : x - LANE.x0); go(x + dir * Math.max(60, d), y, v); if (x <= LANE.x0 + 1 || x >= LANE.x1 - 1) stop(); }
      else if (cur === 'diagonal') { const v = V(), dur = 1 + r() * .8, a = (r() < .5 ? 1 : -1) * (Math.PI / 4), dir = x < (LANE.x0 + LANE.x1) / 2 ? 1 : -1; go(x + dir * Math.cos(a) * v * dur, y + Math.sin(a) * v * dur * (y > (LANE.y0 + LANE.y1) / 2 ? -1 : 1), v); stop(); }
      else if (cur === 'circle') { const v = V(), R = (LANE.y1 - LANE.y0) / 2, cx = cl(x, LANE.x0 + R, LANE.x1 - R), cy = (LANE.y0 + LANE.y1) / 2, a0 = Math.atan2(y - cy, x - cx) || 0, n = 24, dir = r() < .5 ? 1 : -1;
        for (let k = 1; k <= n; k++) { const a = a0 + dir * k / n * Math.PI * 2; go(cx + Math.cos(a) * R, cy + Math.sin(a) * R, v); }
        const sx = r() < .5 ? -1 : 1; go(x + sx * (80 + r() * 120), y, v); }
      else if (cur === 'zigzag') { const v = V(), dir = x < (LANE.x0 + LANE.x1) / 2 ? 1 : -1; for (let k = 0; k < 4; k++) go(x + dir * (70 + r() * 30), k % 2 ? LANE.y0 + 4 : LANE.y1 - 4, v); }
      else if (cur === 'movestop') { const v = V(), dur = 1 + r(); const a = r() * Math.PI * 2; go(x + Math.cos(a) * v * dur, y + Math.sin(a) * v * dur * .35, v); stop(); }
      else if (cur === 'loop') { const v = V(); go(LANE.x1, LANE.y0, v); go(LANE.x1, LANE.y1, v); go(LANE.x0, LANE.y1, v); go(LANE.x0, LANE.y0, v); }
      else if (cur === 'burst') { const dir = r() < .5 ? -1 : 1; go(x + dir * (90 + r() * 60) * 1.2, y + (r() - .5) * 30, sp[0]); go(x + dir * sp[1] * .4, y, sp[1]); if (x <= LANE.x0 + 1 || x >= LANE.x1 - 1) stop(); }
      else { const v = V(), dur = 1 + r(), a = r() * Math.PI * 2; go(x + Math.cos(a) * v * dur, y + Math.sin(a) * v * dur * .4, v); if (r() < .3) stop(); }
    }
    return P;
  }
  const at = (P, t) => { if (t <= 0) return [P[0][1], P[0][2]]; for (let i = 1; i < P.length; i++) if (P[i][0] >= t) { const a = P[i - 1], b = P[i], u = b[0] > a[0] ? (t - a[0]) / (b[0] - a[0]) : 1; return [a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u]; } const l = P[P.length - 1]; return [l[1], l[2]]; };

  /* ---------- 한 판 만들기 ---------- */
  const textOf = toks => toks.map((t, i) => (i && !t.tight ? ' ' : '') + t.text).join('');
  function generate(seed, dk, opt) {
    opt = opt || {}; const D = DIFF[dk] || DIFF.normal;
    for (let tr = 0; tr < 30; tr++) {
      const r = rng((seed >>> 0) + tr * 104729);
      let trick = opt.trick || wpick(r, TRICK_W);
      if (trick === 'reshuffle' && !D.reshuffle) trick = 'similar';
      const pool = SCN.filter(s => s.toks.length >= D.tok[0] && s.toks.length <= D.tok[1] && (!opt.recent || !opt.recent.includes(s.id)));
      let cands = pool;
      if (GROUP[trick]) cands = pool.filter(s => GROUP[trick].includes(s.cat));
      if (opt.scenario) cands = SCN.filter(s => s.id === opt.scenario);
      if (!cands.length) cands = pool;
      const sc = pick(r, cands), cat = CAT[sc.cat];
      const toks = sc.toks.map((t, i) => ({ id: `${sc.id}#${i}`, text: t.text, tight: t.tight, correct: true, kind: 'answer', order: i }));
      const used = new Set(toks.map(t => t.text)), bare = new Set(toks.map(t => tail(t.text)[0]));
      const traps = [];
      const addTrap = (text, kind) => { if (traps.length + toks.length >= 15) return; const b = tail(text)[0]; if (used.has(text) || bare.has(b) || text.length > 9) return; used.add(text); traps.push({ id: `trap#${traps.length}`, text, tight: false, correct: false, kind }); };
      /* 비슷한 말 함정 */
      const simKinds = trick === 'similar' ? ['time', 'commute', 'finish'] : trick === 'josa' ? ['josa', 'honor'] : trick === 'complex' || trick === 'reshuffle' ? ['time', 'commute', 'finish', 'josa', 'honor'] : dk === 'easy' ? [] : ['time', 'commute'];
      const sims = shuffle(r, toks.flatMap(t => similar(t.text, simKinds)));
      const simMax = trick === 'similar' || trick === 'josa' ? 4 : trick === 'complex' ? 5 : dk === 'easy' ? 0 : 2;
      for (const [s, k] of sims) { if (traps.length >= simMax) break; addTrap(s, k); }
      /* 분류에 맞는 함정 묶음 + 나머지 묶음 */
      const groups = (CAT_TRAP[sc.cat] || []).concat(['comic', 'misc', 'work', 'ot', 'dinner', 'weekend']);
      for (let k = 0; traps.length + toks.length < 15 && k < 200; k++) { const gk = k < 40 ? pick(r, groups) : pick(r, Object.keys(TRAP)); addTrap(pick(r, TRAP[gk]), gk); }
      const all = shuffle(r, toks.concat(traps));
      if (all.length !== 15 || new Set(all.map(t => t.text)).size !== 15) continue;
      const nFake = D.fakes[0] + Math.floor(r() * (D.fakes[1] - D.fakes[0] + 1));
      const fakes = shuffle(r, FAKES).slice(0, nFake);
      const pat = opt.pattern || pick(r, PATTERNS.filter(p => p !== opt.lastPattern));
      const P = path(pat, r, D.speed, D.change && r() < .5);
      const bg = opt.bg || pick(r, cat.bg);
      return { seed, dk, tries: tr + 1, trick, scenario: sc.id, cat: sc.cat, catName: cat.name, sentence: textOf(toks), answer: toks.map(t => t.id), toks, buttons: all, fakes, pattern: pat, path: P, bg,
        situation: pick(r, cat.sit), intro: pick(r, cat.intro), staff: Math.floor(r() * 9), interruptAt: trick === 'interrupt' || trick === 'complex' ? 1 + Math.floor(r() * Math.max(1, toks.length - 2)) : -1,
        reshuffleAt: trick === 'reshuffle' ? 2 : -1, win: pick(r, LINES.win), result: pick(r, RESULT), interruptLine: pick(r, LINES.interrupt), buttonLine: pick(r, LINES.button) };
    }
    return null;
  }
  /* 누름 판정: 다음 정답 토큰이면 ok, 아니면 실패 종류 */
  const press = (G, k, id) => { if (G.answer[k] === id) return { ok: true, done: k + 1 === G.answer.length };
    const b = G.buttons.find(t => t.id === id); const kind = !b ? 'word' : b.correct ? 'order' : b.kind === 'ot' || b.kind === 'dinner' || b.kind === 'weekend' ? b.kind : 'word'; return { ok: false, kind }; };
  const composed = (G, ids) => ids.map((id, i) => { const t = G.buttons.find(b => b.id === id); return (i && !t.tight ? ' ' : '') + t.text; }).join('');

  return { CAT, CATS, S, SCN, TRAP, TRAP_KIND, TRAP_N, SIM, JOSA, similar, LINES, FAIL, FAKES, RESULT, DIFF, diffOf, TRICK_W, ZONE, BTN, LANE, FAKE_Y, PATTERNS, PNAME, path, at, generate, press, composed, textOf, rng, shuffle,
    bagNext: (bag, n, last, rnd) => { if (!bag.length) { for (let i = 0; i < n; i++) bag.push(i); for (let i = n - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [bag[i], bag[j]] = [bag[j], bag[i]]; } if (bag[bag.length - 1] === last && n > 1) [bag[0], bag[bag.length - 1]] = [bag[bag.length - 1], bag[0]]; } return bag.pop(); } };
})();
if (typeof module !== 'undefined') module.exports = FN_DATA;
