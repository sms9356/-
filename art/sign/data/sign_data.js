/* ---------- 결재냐 반려냐(sign) 리마스터 v4.6 — 설정 · 서류 50종 ---------- */
const SIGN_CONFIG = {
  TIME_LIMIT: 60,
  GAME_SPEED: 1.0, ANIMATION_SPEED: 1.0,
  DOCUMENT_POOL_SIZE: 50,
  DOCUMENTS_PER_ROUND: 20, RELAXED_DOCUMENTS_PER_ROUND: 15,
  APPROVAL_RATIO: 0.5, REJECTION_RATIO: 0.5,
  RANDOM_DOCUMENT: true, RANDOM_EMPLOYEE: true, RANDOM_SIGNATURE: true, RANDOM_SEAL: true, RANDOM_DATE: true, RANDOM_MISSING_FIELDS: true,
  PREVENT_DUPLICATE_DOCUMENTS: true, PREVENT_CONSECUTIVE_PATTERN_REPEAT: true,
  ENABLE_DOCUMENT_TRANSITION: true, ENABLE_APPROVAL_STAMP: true, ENABLE_REJECTION_STAMP: true, ENABLE_PAPER_EFFECTS: true, ENABLE_EMPLOYEE_PORTRAIT: true,
  SHOW_ANSWER_HINT_BEFORE_DECISION: false,
  STAMP_ANIMATION_MS: 180, DOCUMENT_EXIT_MS: 150, DOCUMENT_ENTER_MS: 180,
  FAIL_ON_WRONG_DECISION: true,
  ENABLE_MOUSE: true, ENABLE_TOUCH: true, ENABLE_KEYBOARD: true,
  MAX_SAME_ANSWER_RUN: 3,                 // 같은 정답(결재/반려) 최대 연속
  MISSING_WEIGHTS: [70, 25, 5]            // 누락 1칸 · 2칸 · 3칸(%)
};
/* 분류: 이름 · 관련 부서 · 문서번호 머리 · 포인트 색 · 양식 칸 이름 */
const SIGN_CATS = {
  hr:    { name: '인사·총무', dept: '인사팀', code: 'HR', color: '#34508f', tint: '#e8edf8' },
  fin:   { name: '회계·재무', dept: '회계팀', code: 'FIN', color: '#2f8a57', tint: '#e6f3ea' },
  sales: { name: '영업·구매', dept: '영업지원팀', code: 'SALES', color: '#d9772a', tint: '#fbeedd' },
  plan:  { name: '경영·기획', dept: '경영기획팀', code: 'PLAN', color: '#7350b5', tint: '#efe8f8' },
  ga:    { name: '시설·사내', dept: '총무팀', code: 'GA', color: '#6f7783', tint: '#eceef1' }
};
/* 가상 값 모음(실제 회사 · 개인 정보 아님) */
const SIGN_POOL = {
  vendor: ['별빛문구', '초록물산', '구름인쇄소', '달빛식자재', '바람전자', '솔잎상회', '모래시계컴퍼니', '은하유통', '새싹가구', '파도물류'],
  place: ['부산 지사', '대전 연구소', '제주 리조트', '광주 물류센터', '인천 공항점', '강릉 연수원', '수원 공장'],
  item: ['A4 용지 10박스', '무선 마우스', '모니터 받침대', '사무용 의자', '복합기 토너', '화이트보드 마커', '노트북 거치대', '서류 보관함', '전동 드릴', '커피 원두'],
  product: ['지력 프린터 JP-200', '사무용 책상 세트', '업무용 태블릿', '포장 상자(대)', '전자 칠판', '무선 헤드셋', '보안 USB'],
  reason: ['개인 사정', '가족 행사', '병원 진료', '자기 계발', '이사', '경조사', '컨디션 난조'],
  edu: ['엑셀 실무 과정', '보고서 작성법', '협상 스킬', '정보 보안 교육', '리더십 과정', '데이터 분석 기초'],
  project: ['신제품 출시', '사내 메신저 개선', '거래처 확대', '물류 효율화', '지력 앱 2.0', '고객 만족 향상'],
  room: ['대회의실', '소회의실 A', '소회의실 B', '화상회의실', '라운지'],
  car: ['12가 3456', '34나 7890', '56다 1234'],
  meal: ['김치찌개 외 3', '짜장면 외 5', '도시락 6개', '피자 2판', '국밥 4그릇'],
  card: ['법인카드 A', '법인카드 B', '부서 카드'],
  purpose: ['업무용', '신규 입사자 지급', '고장 교체', '행사 준비', '고객 미팅', '야근 지원'],
  goal: ['매출 10% 성장', '비용 5% 절감', '신규 거래처 3곳', '불량률 1% 이하', '고객 응답 1일 이내']
};
/* [id, 제목, 분류, 양식 칸 4개(이름 · 값 규칙)] — 값 규칙: 배열(무작위 하나) 또는 '#종류' */
const SIGN_DOCS = [
  ['D001', '연차 신청서', 'hr', [['휴가 기간', '#period'], ['사용 일수', '#days'], ['신청 사유', 'reason'], ['인사팀 확인', '#check']]],
  ['D002', '반차 신청서', 'hr', [['사용 일자', '#day'], ['구분', ['오전 반차', '오후 반차']], ['신청 사유', 'reason'], ['인사팀 확인', '#check']]],
  ['D003', '휴가 신청서', 'hr', [['휴가 종류', ['하계 휴가', '포상 휴가', '경조 휴가']], ['휴가 기간', '#period'], ['비상 연락', '#phone'], ['인사팀 확인', '#check']]],
  ['D004', '근태 정정 신청서', 'hr', [['정정 일자', '#day'], ['정정 내용', ['출근 미기록', '퇴근 미기록', '외근 처리']], ['실제 시각', '#time'], ['인사팀 확인', '#check']]],
  ['D005', '출장 신청서', 'hr', [['출장지', 'place'], ['출장 기간', '#period'], ['교통수단', ['KTX', '회사 차량', '항공']], ['인사팀 확인', '#check']]],
  ['D006', '인사발령 품의서', 'hr', [['대상', '#staff'], ['발령 내용', ['부서 이동', '직무 변경', '겸직']], ['발령 일자', '#day'], ['인사팀 확인', '#check']]],
  ['D007', '교육 참가 신청서', 'hr', [['교육 과정', 'edu'], ['교육 기간', '#period'], ['교육비', '#won:150000:600000'], ['인사팀 확인', '#check']]],
  ['D008', '신입사원 채용 요청서', 'hr', [['채용 부서', '#team'], ['채용 인원', '#num:1:3:명'], ['희망 입사일', '#day'], ['인사팀 확인', '#check']]],
  ['D009', '사원증 재발급 신청서', 'hr', [['사원 번호', '#empno'], ['재발급 사유', ['분실', '파손', '사진 변경']], ['수령 방법', ['직접 수령', '사내 배송']], ['인사팀 확인', '#check']]],
  ['D010', '사무용품 지급 신청서', 'hr', [['신청 품목', 'item'], ['수량', '#num:1:10:개'], ['사용 부서', '#team'], ['인사팀 확인', '#check']]],
  ['D011', '법인카드 정산서', 'fin', [['카드 구분', 'card'], ['사용 금액', '#won:20000:400000'], ['비용 항목', ['업무 경비', '접대비', '소모품']], ['영수증', '#receipt']]],
  ['D012', '지출결의서', 'fin', [['지출 금액', '#won:50000:2000000'], ['지급 항목', ['외주 용역비', '소모품 구입', '행사 비용']], ['지급 방법', ['계좌 이체', '법인카드']], ['영수증', '#receipt']]],
  ['D013', '출장비 정산서', 'fin', [['출장지', 'place'], ['교통비', '#won:30000:200000'], ['숙박비', '#won:60000:240000'], ['영수증', '#receipt']]],
  ['D014', '야근 식대 청구서', 'fin', [['식사 내역', 'meal'], ['청구 금액', '#won:30000:120000'], ['인원', '#num:2:8:명'], ['영수증', '#receipt']]],
  ['D015', '회식비 품의서', 'fin', [['예정 장소', ['지력 고깃집', '사거리 횟집', '구내 라운지']], ['참석 인원', '#num:4:14:명'], ['예상 금액', '#won:200000:900000'], ['영수증', '#receipt']]],
  ['D016', '교통비 청구서', 'fin', [['이용 구간', ['본사 ↔ 거래처', '본사 ↔ 지사', '야근 귀가']], ['교통수단', ['택시', '버스', '지하철']], ['청구 금액', '#won:5000:60000'], ['영수증', '#receipt']]],
  ['D017', '세금계산서', 'fin', [['공급자', 'vendor'], ['공급가액', '#won:100000:3000000'], ['세액', '#tax'], ['영수증', '#receipt']]],
  ['D018', '비용 지급 요청서', 'fin', [['지급처', 'vendor'], ['지급 금액', '#won:80000:1500000'], ['지급 예정일', '#day'], ['영수증', '#receipt']]],
  ['D019', '예산 사용 신청서', 'fin', [['예산 항목', ['교육 예산', '홍보 예산', '복리후생']], ['사용 금액', '#won:300000:3000000'], ['잔여 예산', '#won:1000000:9000000'], ['영수증', '#receipt']]],
  ['D020', '접대비 정산서', 'fin', [['거래처', 'vendor'], ['사용 금액', '#won:50000:500000'], ['참석 인원', '#num:2:6:명'], ['영수증', '#receipt']]],
  ['D021', '거래처 견적서', 'sales', [['거래처', 'vendor'], ['상품명', 'product'], ['수량', '#num:1:50:개'], ['단가', '#won:10000:800000']]],
  ['D022', '제품 발주서', 'sales', [['발주처', 'vendor'], ['상품명', 'product'], ['수량', '#num:5:200:개'], ['단가', '#won:5000:300000']]],
  ['D023', '거래명세서', 'sales', [['거래처', 'vendor'], ['상품명', 'product'], ['수량', '#num:1:80:개'], ['합계', '#won:100000:5000000']]],
  ['D024', '구매 요청서', 'sales', [['구매 품목', 'item'], ['수량', '#num:1:30:개'], ['예상 금액', '#won:20000:900000'], ['구매처', 'vendor']]],
  ['D025', '거래처 등록 신청서', 'sales', [['거래처', 'vendor'], ['업종', ['도소매', '제조', '물류', '인쇄']], ['담당자', '#vperson'], ['등록 구분', ['신규', '변경']]]],
  ['D026', '계약 승인 요청서', 'sales', [['계약 상대', 'vendor'], ['계약 금액', '#won:1000000:30000000'], ['계약 기간', '#period'], ['계약 형태', ['연간 계약', '단건 계약']]]],
  ['D027', '신규 거래처 보고서', 'sales', [['거래처', 'vendor'], ['예상 거래액', '#won:2000000:20000000'], ['첫 거래일', '#day'], ['주요 상품', 'product']]],
  ['D028', '납품 확인서', 'sales', [['납품처', 'vendor'], ['상품명', 'product'], ['납품 수량', '#num:10:300:개'], ['검수 결과', ['이상 없음', '일부 교체']]]],
  ['D029', '반품 요청서', 'sales', [['반품처', 'vendor'], ['상품명', 'product'], ['반품 수량', '#num:1:20:개'], ['반품 사유', ['파손', '오배송', '불량']]]],
  ['D030', '판매 실적 보고서', 'sales', [['보고 기간', '#month'], ['판매 수량', '#num:120:980:개'], ['매출액', '#won:5000000:90000000'], ['전월 대비', '#pct']]],
  ['D031', '사업계획서', 'plan', [['사업명', 'project'], ['추진 기간', '#period'], ['목적', 'goal'], ['예상 예산', '#won:5000000:80000000']]],
  ['D032', '프로젝트 기획서', 'plan', [['프로젝트', 'project'], ['일정', '#period'], ['투입 인원', '#num:3:12:명'], ['예상 예산', '#won:2000000:30000000']]],
  ['D033', '월간 업무보고서', 'plan', [['보고 기간', '#month'], ['주요 업무', 'project'], ['달성률', '#pct'], ['다음 달 계획', 'goal']]],
  ['D034', '주간 업무보고서', 'plan', [['보고 주간', '#week'], ['주요 업무', 'project'], ['진행률', '#pct'], ['특이 사항', ['없음', '일정 지연', '인력 충원 필요']]]],
  ['D035', '회의록', 'plan', [['회의 일시', '#day'], ['장소', 'room'], ['참석자', '#num:3:9:명'], ['결정 사항', ['다음 주 재논의', '안건 승인', '담당자 지정']]]],
  ['D036', '워크숍 계획서', 'plan', [['장소', 'place'], ['일정', '#period'], ['참석 인원', '#num:10:40:명'], ['예상 예산', '#won:1000000:8000000']]],
  ['D037', '신규 사업 제안서', 'plan', [['사업명', 'project'], ['기대 효과', 'goal'], ['검토 기간', '#period'], ['예상 예산', '#won:10000000:90000000']]],
  ['D038', '광고 집행 품의서', 'plan', [['매체', ['지하철 광고', '온라인 배너', '라디오']], ['집행 기간', '#period'], ['광고비', '#won:1000000:15000000'], ['목적', ['신제품 홍보', '브랜드 인지도', '채용 홍보']]]],
  ['D039', '업무 개선 제안서', 'plan', [['개선 대상', ['결재 절차', '회의 시간', '보고서 양식', '비품 관리']], ['개선 방안', ['전자 결재 확대', '30분 회의', '양식 통일', '재고 목록화']], ['기대 효과', 'goal'], ['시행 시기', '#month']]],
  ['D040', '분기 목표 보고서', 'plan', [['분기', ['1분기', '2분기', '3분기', '4분기']], ['목표', 'goal'], ['달성률', '#pct'], ['담당 부서', '#team']]],
  ['D041', '비품 구매 요청서', 'ga', [['신청 품목', 'item'], ['사용 목적', 'purpose'], ['관리 부서', '총무팀'], ['자산번호', '#asset']]],
  ['D042', '시설 수리 신청서', 'ga', [['수리 위치', ['3층 탕비실', '회의실 조명', '화장실 문', '복합기']], ['고장 내용', ['작동 안 됨', '소음 발생', '파손']], ['관리 부서', '총무팀'], ['자산번호', '#asset']]],
  ['D043', '업무용 노트북 지급 신청서', 'ga', [['장비명', ['지력북 14', '지력북 Pro 16']], ['사용 목적', 'purpose'], ['관리 부서', '정보보안팀'], ['자산번호', '#asset']]],
  ['D044', '업무폰 지급 신청서', 'ga', [['지급 대상', '#staff'], ['사용 목적', 'purpose'], ['관리 부서', '총무팀'], ['자산번호', '#asset']]],
  ['D045', '회의실 사용 신청서', 'ga', [['회의실', 'room'], ['사용 일시', '#time'], ['사용 목적', ['주간 회의', '거래처 미팅', '면접']], ['관리 부서', '총무팀']]],
  ['D046', '회사 차량 사용 신청서', 'ga', [['차량 번호', 'car'], ['운행 시간', '#time'], ['목적지', 'place'], ['관리 부서', '총무팀']]],
  ['D047', '보안 출입 신청서', 'ga', [['출입 구역', ['서버실', '자료 보관실', '야간 출입']], ['출입 기간', '#period'], ['관리 부서', '정보보안팀'], ['출입증 번호', '#asset']]],
  ['D048', '문서 폐기 승인서', 'ga', [['폐기 문서', ['보존 기한 만료', '중복 사본', '시안 초안']], ['수량', '#num:1:12:박스'], ['폐기 방법', ['파쇄', '소각 위탁']], ['관리 부서', '총무팀']]],
  ['D049', '초과근무 신청서', 'ga', [['근무 일자', '#day'], ['근무 시간', ['18:00 ~ 21:00', '18:00 ~ 22:30', '19:00 ~ 23:00']], ['업무 내용', 'project'], ['관리 부서', '인사팀']]],
  ['D050', '조기 퇴근 신청서', 'ga', [['퇴근 시간', ['15:00', '16:00', '16:30', '17:00']], ['신청 사유', 'reason'], ['업무 인계', ['완료', '동료에게 인계']], ['관리 부서', '인사팀']]]
];
/* 반려 누락 조합 7종: [서명, 도장, 날짜] 있음(true) / 빠짐(false) */
const SIGN_MISSING = [
  { id: 1, name: '서명 누락', f: [false, true, true] }, { id: 2, name: '도장 누락', f: [true, false, true] }, { id: 3, name: '날짜 누락', f: [true, true, false] },
  { id: 4, name: '서명 · 도장 누락', f: [false, false, true] }, { id: 5, name: '서명 · 날짜 누락', f: [false, true, false] }, { id: 6, name: '도장 · 날짜 누락', f: [true, false, false] },
  { id: 7, name: '서명 · 도장 · 날짜 모두 누락', f: [false, false, false] }
];
const SIGN_DRAFTERS = ['한아련', '메루', '모나양', '라무', '목츄리', '이투', '김병살', '싱유', '김쿼카'];   // 지부장(지피티) 제외

/* 정답 규칙: 서명 · 도장 · 날짜가 모두 있어야 결재 */
function signCanApprove(d) { return !!(d.signaturePresent && d.sealPresent && d.datePresent); }

/* 한 판의 서류 묶음을 게임 시작 때 확정 */
function signGenerateRound(relaxed, rnd = Math.random) {
  const C = SIGN_CONFIG, count = relaxed ? C.RELAXED_DOCUMENTS_PER_ROUND : C.DOCUMENTS_PER_ROUND;
  const ri = (a, b) => a + Math.floor(rnd() * (b - a + 1)), rp = a => a[Math.floor(rnd() * a.length)];
  const shuf = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const pool = SIGN_DOCS.slice(0, C.DOCUMENT_POOL_SIZE);
  const docs = !C.RANDOM_DOCUMENT ? pool.slice(0, count) : C.PREVENT_DUPLICATE_DOCUMENTS ? shuf(pool.slice()).slice(0, count) : Array.from({ length: count }, () => rp(pool));
  // 결재 수: 일반 10/20, 완화 15장이면 7 또는 8
  const ratio = C.APPROVAL_RATIO / (C.APPROVAL_RATIO + C.REJECTION_RATIO), exact = count * ratio;
  const nOk = Number.isInteger(exact) ? exact : Math.floor(exact) + (rnd() < .5 ? 0 : 1);
  let oks = null;
  for (let t = 0; t < 400; t++) {
    const a = shuf(Array.from({ length: count }, (_, i) => i < nOk));
    let run = 1, maxRun = 1, alt = 0;
    for (let i = 1; i < a.length; i++) { if (a[i] === a[i - 1]) { run++; maxRun = Math.max(maxRun, run); } else { run = 1; alt++; } }
    if (maxRun <= C.MAX_SAME_ANSWER_RUN && alt < a.length - 2) { oks = a; break; }   // 매번 번갈아 나오는 배열도 제외
  }
  if (!oks) oks = Array.from({ length: count }, (_, i) => [true, true, false, true, false, false, true, false, false, true, true, false, true, false, true, false, false, true, false, true][i % 20]);
  const W = C.MISSING_WEIGHTS; let lastMiss = 0, lastDr = null; const used = new Set();
  return docs.map((d, i) => {
    const [id, title, cat, fields] = d, ok = oks[i];
    let miss = null;
    if (!ok) {
      for (let t = 0; t < 20; t++) {
        const r = rnd() * 100, pool = r < W[0] ? [1, 2, 3] : r < W[0] + W[1] ? [4, 5, 6] : [7];
        miss = rp(pool); if (!C.PREVENT_CONSECUTIVE_PATTERN_REPEAT || miss !== lastMiss) break;
      }
      lastMiss = miss;
    }
    const f = ok ? [true, true, true] : SIGN_MISSING[miss - 1].f.slice();
    let dr; do { dr = C.RANDOM_EMPLOYEE ? rp(SIGN_DRAFTERS) : SIGN_DRAFTERS[0]; } while (dr === lastDr && C.RANDOM_EMPLOYEE); lastDr = dr;
    let no; do { no = ri(1, 299); } while (used.has(cat + no)); used.add(cat + no);
    // 가상 업무일(주말 제외) 2026.11.02 ~ 2026.12.31
    let dt; do { dt = new Date(2026, 10, 2 + ri(0, 59)); } while (dt.getDay() === 0 || dt.getDay() === 6);
    return {
      uid: i + 1, id, title, cat, fields, ok, missType: miss, drafter: dr,
      signaturePresent: f[0], sealPresent: f[1], datePresent: f[2],
      sigVariant: C.RANDOM_SIGNATURE ? ri(0, 2) : 0, sealVariant: C.RANDOM_SEAL ? ri(0, 1) : 0, sealTilt: ri(-9, 9),
      date: C.RANDOM_DATE ? dt : new Date(2026, 11, 11), dateFmt: ri(0, 3),
      docNo: `JRC-${SIGN_CATS[cat].code}-2026-${String(no).padStart(3, '0')}`, seed: ri(1, 1e9)
    };
  });
}
/* 1,000판 모의 검증(테스트용) */
function signValidate(n = 1000) {
  const bad = []; let missCount = [0, 0, 0, 0, 0, 0, 0, 0], docSeen = new Set(), maxRun = 0, alternating = 0, consecutiveMiss = 0;
  for (let g = 0; g < n; g++) {
    const relaxed = g % 4 === 3, r = signGenerateRound(relaxed), need = relaxed ? 15 : 20;
    if (r.length !== need) bad.push('count');
    if (new Set(r.map(d => d.id)).size !== r.length) bad.push('dup');
    const okN = r.filter(d => d.ok).length; if (relaxed ? (okN < 7 || okN > 8) : okN !== 10) bad.push('ratio ' + okN);
    let run = 1, alt = 0;
    r.forEach((d, i) => {
      docSeen.add(d.id); if (d.ok !== signCanApprove(d)) bad.push('rule');
      if (!d.ok) missCount[d.missType]++;
      if (i) { if (d.ok === r[i - 1].ok) { run++; maxRun = Math.max(maxRun, run); } else { run = 1; alt++; } }
    });
    if (alt === r.length - 1) alternating++;
    const rej = r.filter(d => !d.ok); rej.forEach((d, i) => { if (i && d.missType === rej[i - 1].missType) consecutiveMiss++; });
  }
  return { games: n, bad: bad.length, badKinds: [...new Set(bad)], docsSeen: docSeen.size, maxRun, alternating, consecutiveMiss, missCount: missCount.slice(1) };
}
