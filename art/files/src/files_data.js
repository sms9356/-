/* 파일이 사라졌다(files) v6.7 — 가상 파일 데이터 생성 · 검증(브라우저와 node 검사가 같은 코드).
   실제 컴퓨터 파일은 건드리지 않음. 정답 = 세 폴더 전체에서 modifiedAt이 가장 큰 파일 1개(기본 모드 A). */
const FX_DATA = (() => {
  /* 게임 기준 시각: 금요일 오후 5시 46분(본 게임 시계와 같음) — 모든 날짜는 이 시각 기준, 미래 없음 */
  const NOW = new Date(2026, 11, 18, 17, 46).getTime(), MIN = 60000, DAY = 1440;
  const FOLDERS = {
    work: ['보고서', '업무자료', '거래처자료', '회의자료', '인사팀', '총무팀', '기획팀', '영업팀', '결재대기', '제출용', '프로젝트', '실적관리', '월간보고', '계약서', '제안서'],
    trap: ['보고서_백업', '보고서_최종', '보고서_임시', '새 폴더', '새 폴더 (2)', '새 폴더 (3)', '최종자료', '최종자료_진짜', '백업', '백업_복사본', '임시저장', '다운로드', '수정본', '제출완료', '나중에정리'],
    fun: ['지부장님_확인용', '절대삭제금지', '퇴근전제출', '진짜마지막', '이게최종임', '건들지마세요', '나중에확인', '어디있지', '정리해야함', '오늘까지제출'] };
  const ALLF = [].concat(FOLDERS.work, FOLDERS.trap, FOLDERS.fun);
  const DOCS = ['업무보고서', '주간보고서', '월간보고서', '사업제안서', '회의록', '출장보고서', '예산안', '결재서류', '구매요청서', '계약서',
    '업무일지', '실적보고서', '거래명세서', '프로젝트계획서', '인사보고서', '급여명세서', '일정표', '발표자료', '재고현황', '견적서'];
  const FINALS = ['최종', 'FINAL', '진짜최종', '최종최종', '최종_수정', '최종_진짜', '확정', '완료'];
  const PLAIN = ['수정본', '마지막수정', '복사본', '백업', '제출용', '임시', '검토용', 'v1', 'v2', 'v3', 'v4', '지부장님확인'];
  const SUFS = FINALS.concat(PLAIN);
  /* 형식: 아이콘 키 · 표시 이름 · 크기 범위(KB) */
  const TYPES = {
    hwp: { n: '한글 문서', kb: [180, 3800] }, docx: { n: 'Word 문서', kb: [40, 2600] }, xlsx: { n: 'Excel 통합 문서', kb: [18, 2100] },
    pptx: { n: 'PowerPoint 발표', kb: [900, 15800] }, pdf: { n: 'PDF 문서', kb: [120, 6400] }, txt: { n: '텍스트 문서', kb: [1, 40] },
    csv: { n: 'CSV 데이터', kb: [4, 820] }, zip: { n: '압축 파일', kb: [1200, 48000] }, png: { n: 'PNG 이미지', kb: [90, 4200] }, jpg: { n: 'JPG 사진', kb: [120, 5200] } };
  const EXT_W = [['hwp', 6], ['docx', 4], ['xlsx', 4], ['pptx', 3], ['pdf', 4], ['txt', 1], ['csv', 1], ['zip', 1], ['png', 1], ['jpg', 1]];
  /* 문서마다 어울리는 형식(가끔은 아무 형식) */
  const PREF = { 예산안: ['xlsx', 'hwp'], 재고현황: ['xlsx', 'csv'], 거래명세서: ['xlsx', 'pdf'], 급여명세서: ['pdf', 'xlsx'], 일정표: ['xlsx', 'hwp'], 발표자료: ['pptx', 'pdf'],
    사업제안서: ['hwp', 'pptx', 'pdf'], 견적서: ['xlsx', 'pdf'], 회의록: ['hwp', 'docx', 'txt'], 계약서: ['hwp', 'pdf', 'docx'] };
  /* 난이도: 폴더당 파일 수 · 문서 종류 수 · 최근 후보들의 시간 차(분) */
  const DIFF = {
    easy: { name: '쉬움', per: [4, 4], docs: [2, 3], top: [25, 90], near: 0, sameDay: [0, 1], sufs: [1, 1] },
    normal: { name: '보통', per: [5, 6], docs: [1, 2], top: [10, 40], near: 2, sameDay: [2, 4], sufs: [1, 2] },
    hard: { name: '어려움', per: [7, 8], docs: [1, 2], top: [1, 10], near: 3, sameDay: [4, 6], sufs: [1, 3] } };
  /* 기존 난이도 전달: 완화 → 쉬움, 단계 0 → 보통, 1 이상 → 어려움 */
  const diffOf = (tier, relax) => relax ? 'easy' : !tier ? 'normal' : 'hard';
  const MODES = {
    A: { name: '최신 파일 찾기', cmd: '가장 최근에 수정한 파일을 제출하라', cond: '세 폴더 전체에서 수정한 시각이 가장 늦은 파일 1개' },
    B: { name: '오래된 파일 찾기', cmd: '가장 오래전에 수정한 파일을 제출하라', cond: '세 폴더 전체에서 수정한 시각이 가장 이른 파일 1개' },
    C: { name: '지정 형식 찾기', cmd: '가장 최근에 수정한 {x} 파일을 제출하라', cond: '{x} 파일 중 수정한 시각이 가장 늦은 1개' },
    D: { name: '지정 업무 찾기', cmd: '가장 최근에 수정한 「{x}」 파일을 제출하라', cond: '「{x}」 파일 중 수정한 시각이 가장 늦은 1개' },
    E: { name: '특정 날짜 찾기', cmd: '{x}에 마지막으로 수정한 파일을 제출하라', cond: '{x}에 수정한 파일 중 시각이 가장 늦은 1개' } };

  const rng = seed => { let a = (seed >>> 0) || 1; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
  const ri = (r, a, b) => a + Math.floor(r() * (b - a + 1));
  const pk = (r, a) => a[Math.floor(r() * a.length)];
  const shuffle = (r, arr) => { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const wpick = (r, w) => { let t = r() * w.reduce((s, x) => s + x[1], 0); for (const [k, v] of w) { if ((t -= v) < 0) return k; } return w[0][0]; };

  /* 표시: 오늘 · 어제 · 그제 · N일 전 · 날짜 — 실제 timestamp로 계산(같은 기준 시각 · 같은 시간대) */
  const dayIndex = ts => { const d = new Date(ts); return Math.round((new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime() - new Date(2026, 11, 18).getTime()) / 86400000); };
  const pad = n => String(n).padStart(2, '0');
  function fmtWhen(ts) {
    const d = new Date(ts), k = -dayIndex(ts), hm = pad(d.getHours()) + ':' + pad(d.getMinutes());
    if (k === 0) return '오늘 ' + hm; if (k === 1) return '어제 ' + hm; if (k === 2) return '그제 ' + hm;
    if (k <= 6) return k + '일 전 ' + hm;
    return `${d.getFullYear()}.${pad(d.getMonth() + 1)}.${pad(d.getDate())} ${hm}`;
  }
  const fmtDate = ts => { const k = -dayIndex(ts); return k === 0 ? '오늘' : k === 1 ? '어제' : k === 2 ? '그제' : fmtWhen(ts).split(' ').slice(0, -1).join(' '); };
  function fmtSize(b) { if (b < 1024 * 1024) return Math.max(1, Math.round(b / 1024)) + ' KB'; const m = b / 1048576; return (m < 10 ? m.toFixed(1) : String(Math.round(m))) + ' MB'; }

  /* 분 단위 시각(기준 시각에서 몇 분 전) → timestamp */
  const at = ago => NOW - ago * MIN;
  /* 그날의 시:분으로(오늘이면 지금보다 이른 시각만) */
  const onDay = (k, m) => NOW - ((17 * 60 + 46) - m) * MIN - k * DAY * MIN;

  function genOnce(r, dk, mode) {
    const D = DIFF[dk];
    /* 폴더 3개(서로 다름 · 순서 랜덤) */
    const fnames = shuffle(r, ALLF).slice(0, 3);
    const folders = fnames.map((n, i) => ({ id: 'f' + i, name: n }));
    const per = folders.map(() => ri(r, D.per[0], D.per[1])); const total = per.reduce((s, x) => s + x, 0);
    const docs = shuffle(r, DOCS).slice(0, ri(r, D.docs[0], D.docs[1]));
    /* 시각 만들기: 정답(가장 최근) → 가까운 후보 → 같은 날 → 함정(어제 늦은 밤) → 나머지(며칠 전) */
    const used = new Set(), mins = [];
    const put = ago => { ago = Math.round(ago); if (ago < 1 || used.has(ago)) return false; used.add(ago); mins.push(ago); return true; };
    const top = ri(r, dk === 'hard' ? 2 : 5, dk === 'easy' ? 160 : 120);            // 정답: 오늘, 지금보다 top분 전
    put(top);
    for (let i = 0; i < D.near; i++) { let ok = false; for (let t = 0; t < 40 && !ok; t++) ok = put(top + ri(r, D.top[0], D.top[1]) + i * (dk === 'hard' ? 1 : 3)); }
    const nSame = ri(r, D.sameDay[0], D.sameDay[1]);
    for (let i = 0; i < nSame && mins.length < total; i++) { let ok = false; for (let t = 0; t < 40 && !ok; t++) ok = put(ri(r, top + (dk === 'easy' ? 60 : 12), 17 * 60 + 46 - 8 * 60)); }   // 오늘 08시 이후
    /* 함정: 어제 · 그제 늦은 시각(시:분 숫자는 정답보다 큼) */
    if (mins.length < total) { let ok = false; for (let t = 0; t < 40 && !ok; t++) ok = put((17 * 60 + 46) + ri(r, 1, 150) + (dk === 'easy' ? DAY : 0)); }
    while (mins.length < total) {
      const k = dk === 'easy' ? ri(r, 1, 9) : pk(r, [1, 1, 1, 2, 2, 3, 4, 5, 6, 8]);
      put(k * DAY + (17 * 60 + 46) - ri(r, 8 * 60, 23 * 60 + 59));            // k일 전 08:00~23:59
    }
    /* 파일 이름(유일) · 형식 · 크기 */
    const names = new Set(), files = [];
    const mkName = (doc, ext, allowFinal) => {
      for (let t = 0; t < 60; t++) {
        const n = ri(r, D.sufs[0], D.sufs[1]), parts = [];
        for (let i = 0; i < n; i++) { const s = pk(r, allowFinal === false ? PLAIN : SUFS); if (!parts.includes(s)) parts.push(s); }
        const nm = doc + '_' + parts.join('_') + '.' + ext;
        if (!names.has(nm)) { names.add(nm); return nm; }
      }
      const nm = doc + '_' + names.size + '.' + ext; names.add(nm); return nm;
    };
    const extFor = doc => PREF[doc] && r() < .7 ? pk(r, PREF[doc]) : wpick(r, EXT_W);
    mins.forEach((ago, i) => {
      const doc = pk(r, docs), ext = extFor(doc), T = TYPES[ext];
      /* 정답 파일 이름에는 '최종' 류를 덜 씀(70%는 평범한 접미사) — 이름으로 맞히지 못하게 */
      const allowFinal = i === 0 ? r() < .3 : i <= D.near ? true : undefined;
      const kb = ri(r, T.kb[0], T.kb[1]);
      files.push({ id: '', folderId: '', fileName: mkName(doc, ext, allowFinal), extension: ext, fileType: T.n, modifiedAt: at(ago), sizeBytes: kb * 1024 + ri(r, 0, 1023), iconKey: ext, doc });
    });
    /* 폴더 배치: 정답 폴더 랜덤(어려움에서는 처음 열리는 폴더가 아닌 곳), 가까운 후보들은 다른 폴더로 흩음 */
    const slots = []; folders.forEach((f, i) => { for (let k = 0; k < per[i]; k++) slots.push(i); });
    let order = shuffle(r, slots);
    const ansF = dk === 'hard' ? ri(r, 1, 2) : ri(r, 0, 2);
    const ai = order.indexOf(ansF); [order[0], order[ai]] = [order[ai], order[0]];
    if (dk !== 'easy') for (let i = 1; i <= D.near && i < order.length; i++) {   // 가까운 후보는 정답과 다른 폴더 우선
      if (order[i] === ansF) { const j = order.findIndex((x, k) => k > D.near && x !== ansF); if (j > 0) [order[i], order[j]] = [order[j], order[i]]; }
    }
    files.forEach((f, i) => { f.folderId = folders[order[i]].id; });
    /* 폴더 안 순서: 랜덤(정답이 맨 위로 오지 않게: 보통 · 어려움) */
    const out = [];
    folders.forEach((fo, fi) => {
      let fs = shuffle(r, files.filter(f => f.folderId === fo.id));
      if (dk !== 'easy' && fs[0] === files[0] && fs.length > 1) { const j = ri(r, 1, fs.length - 1); [fs[0], fs[j]] = [fs[j], fs[0]]; }
      fs.forEach((f, k) => { f.id = `${fo.id}_${k}_${Math.floor(r() * 1e6).toString(36)}`; out.push(f); });
      fo.fileIds = fs.map(f => f.id);
    });
    /* 확장 모드의 조건값 */
    let arg = null;
    if (mode === 'C') arg = pk(r, [...new Set(out.map(f => f.extension))]);
    if (mode === 'D') arg = pk(r, docs);
    if (mode === 'E') arg = fmtDate(pk(r, out).modifiedAt);
    const g = { difficulty: dk, missionType: mode, arg, folders, files: out, now: NOW };
    g.correctFileId = answerOf(g);
    return g;
  }
  function pool(g) {
    const m = g.missionType;
    if (m === 'C') return g.files.filter(f => f.extension === g.arg);
    if (m === 'D') return g.files.filter(f => f.doc === g.arg);
    if (m === 'E') return g.files.filter(f => fmtDate(f.modifiedAt) === g.arg);
    return g.files;
  }
  /* 정답: 화면 순서 · 이름 · 크기 · 형식과 무관하게 modifiedAt만 비교 */
  function answerOf(g) {
    const P = pool(g); if (!P.length) return null;
    const best = P.reduce((a, b) => (g.missionType === 'B' ? b.modifiedAt < a.modifiedAt : b.modifiedAt > a.modifiedAt) ? b : a);
    return best.id;
  }
  function verify(g) {
    const D = DIFF[g.difficulty], err = [];
    if (g.folders.length !== 3 || new Set(g.folders.map(f => f.name)).size !== 3) err.push('폴더 3개');
    if (g.folders.some(f => !ALLF.includes(f.name))) err.push('폴더 이름');
    for (const fo of g.folders) { const n = g.files.filter(f => f.folderId === fo.id).length; if (n < D.per[0] || n > D.per[1]) err.push('폴더당 파일 수'); if (n !== fo.fileIds.length) err.push('목록'); }
    if (new Set(g.files.map(f => f.id)).size !== g.files.length) err.push('id 중복');
    if (new Set(g.files.map(f => f.fileName)).size !== g.files.length) err.push('이름 중복');
    if (g.files.some(f => !(f.modifiedAt < g.now) || !Number.isFinite(f.modifiedAt))) err.push('미래 · 잘못된 시각');
    if (g.files.some(f => !TYPES[f.extension] || f.iconKey !== f.extension || !(f.sizeBytes > 0) || !f.fileName.endsWith('.' + f.extension))) err.push('형식 · 크기');
    const P = pool(g); if (!P.length) err.push('정답 없음');
    const id = answerOf(g); if (!id || id !== g.correctFileId) err.push('정답 불일치');
    const best = g.files.find(f => f.id === id);
    if (best) {
      if (P.filter(f => f.modifiedAt === best.modifiedAt).length !== 1) err.push('정답 중복');
      if (P.filter(f => fmtWhen(f.modifiedAt) === fmtWhen(best.modifiedAt)).length !== 1) err.push('표시 중복');
    }
    if (new Set(g.files.map(f => f.modifiedAt)).size !== g.files.length) err.push('같은 시각');
    return err;
  }
  function generate(seed, dk, mode) {
    const r = rng(seed); mode = mode || 'A';
    for (let k = 0; k < 30; k++) { const g = genOnce(r, dk, mode); if (!verify(g).length) { g.seed = seed; g.tries = k + 1; return g; } }
    return null;
  }
  const api = { NOW, FOLDERS, ALLF, DOCS, SUFS, FINALS, TYPES, DIFF, MODES, diffOf, generate, verify, answerOf, fmtWhen, fmtDate, fmtSize, dayIndex };
  if (typeof module !== 'undefined') module.exports = api;
  return api;
})();
