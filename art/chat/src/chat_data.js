/* 지부장님의 메시지 v7.2 — 데이터 · 판정(화면과 분리, node 테스트 가능). 판정은 answerId(데이터)로만 함 */
const CH_DATA = (() => {
  const B = typeof CH_BANK !== 'undefined' ? CH_BANK : require('./chat_bank.js');
  const CATS = { leave: '퇴근 방해', overtime: '야근', weekend: '주말 근무', errand: '개인 심부름', dinner: '회식', trip: '출장', transfer: '업무 전가', vacation: '휴가 방해', messenger: '퇴근 후 연락 · 단체방', trick: '직장생활 트릭' };
  const DIFF = { easy: '쉬움', normal: '보통', hard: '어려움', boss: '지부장 연속 질문' };
  const TRICK = { ask: '유도 질문', scope: '범위 확대', praise: '칭찬 · 책임감', time: '시간 표현', tone: '말투 함정', part: '부분 수락', att: '첨부파일', prev: '이전 대화', edit: '메시지 정정 · 삭제', multi: '복합 업무 구분', group: '단체방 호출', read: '읽음 표시 유도', ptrans: '공손한 전가', noreply: '답장 안 해도 돼' };
  /* 실패 유형: 지부장 반응 · 결과 문구 · 표정 */
  const FAIL = {
    A: { line: '역시 자네밖에 없군! 오늘 안에 부탁하네.', res: '추가 업무를 떠맡았습니다!', face: 'grin' },
    B: { line: '자네, 지금 나한테 그렇게 말한 건가?', res: '부적절한 답장으로 실패했습니다!', face: 'angry' },
    C: { line: '다른 직원에게 떠넘기라는 이야기가 아니네.', res: '다른 직원에게 업무를 전가했습니다!', face: 'serious' },
    D: { line: '좋네. 그럼 나머지 작업도 가능하겠군.', res: '일부 업무를 수락했습니다!', face: 'satisfied' },
    E: { line: '방금 보낸 메시지는 확인한 건가?', res: '최신 메시지를 제대로 확인하지 않았습니다!', face: 'doubt' },
    F: { line: '그건 원래 자네가 담당하던 업무 아닌가?', res: '기존 담당 업무와 추가 업무를 구분하지 못했습니다!', face: 'doubt' },
    G: { line: '답장이 없군. 알겠네, 그럼 자네가 맡는 걸로 하지.', res: '제한 시간 내 답장하지 못했습니다!', face: 'meaningful' } };
  const RES_E = { att: '첨부파일 내용을 제대로 확인하지 않았습니다!', prev: '이전 대화 내용을 제대로 확인하지 않았습니다!' };
  const WIN_LINES = ['알겠네. 그럼 내일 이야기하지.', '그래, 오늘은 먼저 들어가게.', '흠... 그렇군. 알았네.', '그럼 오늘은 여기까지 하지.', '확인했네. 내일 다시 이야기하세.'];
  /* 화면 위 부제(답을 알려 주지 않는 말만) */
  const SUB = { prev: '이전 대화 내용을 확인하라!', att: '첨부파일을 먼저 확인하라!', ptrans: '다른 직원에게 업무를 떠넘기지 마라!', edit: '이전 대화 내용을 확인하라!', ask: '지부장의 함정 질문을 조심하라!', scope: '지부장의 함정 질문을 조심하라!', time: '지부장의 함정 질문을 조심하라!' };
  const SUB_ANY = ['일을 떠맡거나 무례하게 답하면 실패!', '퇴근 시간을 지켜라!'];
  const BGS = { sunset: '노을 사무실', night: '야근 중인 밤', rain: '비 오는 저녁', weekend: '주말의 조용한 회사', morning: '이른 아침' };
  const NAMES = ['지피티', '김병살', '싱유', '목츄리', '라무', '메루', '김쿼카', '한아련', '이투', '모나양'];
  const RANK = { 지피티: '지부장', 한아련: '팀장', 메루: '대리', 모나양: '사원', 라무: '팀장', 목츄리: '대리', 이투: '사원', 김병살: '팀장', 싱유: '대리', 김쿼카: '사원' };
  const TEAM = { 지피티: '부장실', 한아련: '총무팀', 메루: '총무팀', 모나양: '총무팀', 라무: '영업팀', 목츄리: '영업팀', 이투: '영업팀', 김병살: '개발팀', 싱유: '개발팀', 김쿼카: '개발팀' };
  const title = n => n === '지피티' ? '지부장님' : n === '김사원' ? '김사원' : `${n} ${RANK[n] || ''}님`;

  /* 은행 → 정식 데이터 */
  const CODE = ['ok', 'A', 'B', 'C', 'D', 'E', 'F'];
  const norm = s => {
    const ctx = s.ctx || {}, spk = ctx.spk || '지피티';
    const tasks = (ctx.tasks || '보고서+|회의록+|자료 정리+').split('|').map(x => ({ name: x.slice(0, -1), done: x.endsWith('+') }));
    const nodes = s.n.map((n, k) => {
      const opts = n.o.map((raw, j) => { const i = raw.indexOf(':'), code = raw.slice(0, i), text = raw.slice(i + 1);
        return { answerId: `${s.id}-${k + 1}${'abc'[j]}`, code, text, isCorrect: code === 'ok', acceptsAdditionalWork: code === 'A', isRude: code === 'B', transfersWork: code === 'C', partial: code === 'D', ignoresContext: code === 'E', rejectsExistingDuty: code === 'F',
          nextDialogueNodeId: code === 'ok' && k < s.n.length - 1 ? `${s.id}-n${k + 2}` : null, failureType: code === 'ok' ? null : code,
          feedbackMessage: code === 'ok' ? (k < s.n.length - 1 ? n.r : null) : FAIL[code].line }; });
      return { nodeId: `${s.id}-n${k + 1}`, messages: n.m, reply: n.r || null, answerOptions: opts, correctAnswerId: (opts.find(o => o.isCorrect) || {}).answerId };
    });
    const atts = (ctx.att || []).map((a, i) => Object.assign({ attachmentId: `${s.id}-f${i + 1}` }, a));
    return { scenarioId: s.id, title: s.t, category: s.cat, difficulty: s.d, isTrick: !!s.tr, trickType: s.tr || null, speakerId: spk, chatType: ctx.room ? 'group' : 'dm', room: ctx.room || null,
      context: { now: ctx.now || null, off: ctx.off || '18:00', tasks, sched: ctx.sched || [], car: ctx.car || null, away: ctx.away || [], duty: ctx.duty || [], notice: ctx.notice || [], extra: ctx.extra || [] },
      previousMessages: ctx.prev || [], attachments: atts, availableBackgroundIds: ctx.bg || ['sunset', 'rain', 'night'], dialogueNodes: nodes, multiStep: nodes.length > 1,
      failureTypes: [...new Set(nodes.flatMap(n => n.answerOptions.filter(o => !o.isCorrect).map(o => o.code)))], timeLimit: null };
  };
  const SCEN = B.map(norm), BY = Object.fromEntries(SCEN.map(s => [s.scenarioId, s]));

  /* 검사 — 한 노드에 정답 정확히 1개 · 선택지 3개 · 같은 글 없음 · 코드 · 첨부 · 등장인물 · 어려움은 모두 정중(B 없음) */
  const validate = () => {
    const bad = [], seen = new Set();
    for (const s of SCEN) {
      if (seen.has(s.scenarioId)) bad.push([s.scenarioId, 'dup id']); seen.add(s.scenarioId);
      if (!CATS[s.category]) bad.push([s.scenarioId, 'cat']); if (!DIFF[s.difficulty]) bad.push([s.scenarioId, 'diff']);
      if (s.trickType && !TRICK[s.trickType]) bad.push([s.scenarioId, 'trick']);
      if (!NAMES.includes(s.speakerId)) bad.push([s.scenarioId, 'speaker']);
      if (s.dialogueNodes.length > 3) bad.push([s.scenarioId, 'chain>3']);
      s.dialogueNodes.forEach((n, k) => {
        const o = n.answerOptions;
        if (o.length !== 3) bad.push([s.scenarioId, k, 'opts']);
        if (o.filter(x => x.isCorrect).length !== 1) bad.push([s.scenarioId, k, 'correct!=1']);
        if (new Set(o.map(x => x.text)).size !== 3) bad.push([s.scenarioId, k, 'dup text']);
        if (o.some(x => !CODE.includes(x.code))) bad.push([s.scenarioId, k, 'code']);
        if (k === 0 && !n.messages.length) bad.push([s.scenarioId, 'no first message']);
        if (k > 0 && !s.dialogueNodes[k - 1].reply) bad.push([s.scenarioId, k, 'no reply before node']);
        if (k < s.dialogueNodes.length - 1 && !o.find(x => x.isCorrect).nextDialogueNodeId) bad.push([s.scenarioId, k, 'broken branch']);
        if (s.difficulty === 'hard' && o.some(x => x.isRude)) bad.push([s.scenarioId, k, 'hard has rude']);
        for (const m of n.messages) { if (m && m.att != null && !s.attachments[m.att]) bad.push([s.scenarioId, 'missing att']); if (m && m.f && !NAMES.includes(m.f)) bad.push([s.scenarioId, 'staff ' + m.f]); }
        /* 정답 문장에 다른 직원에게 넘기는 말이 들어가면 안 됨 */
        const ok = o.find(x => x.isCorrect); if (ok && /(께|에게|한테) (부탁|넘기|전달)|하라고 전달/.test(ok.text)) bad.push([s.scenarioId, k, 'correct transfers']);
      });
      if (s.trickType === 'att' && !s.attachments.length) bad.push([s.scenarioId, 'att trick w/o file']);
      if (s.trickType === 'prev' && !s.previousMessages.length && !s.dialogueNodes[0].messages.some(m => m && m.q) && !/(보고서|회의록|자료)\(/.test(JSON.stringify(s.context.tasks))) bad.push([s.scenarioId, 'prev trick w/o history']);
      if (s.trickType === 'edit' && !s.dialogueNodes[0].messages.some(m => m && (m.ed || m.del))) bad.push([s.scenarioId, 'edit trick w/o edit']);
      if (s.trickType === 'group' && s.chatType !== 'group') bad.push([s.scenarioId, 'group trick w/o room']);
    }
    return bad;
  };

  const rng = seed => { let a = seed >>> 0 || 1; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
  const shuffle = (a, r) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  /* 난이도: 완화 = 쉬움 · 앞 구간(대부분 여기) = 쉬움 · 보통 위주 · 뒤 구간일수록 어려움 · 연속 질문 */
  const diffOf = (tier, relax, r) => {
    if (relax) return r < .8 ? 'easy' : 'normal';
    const W = [[.42, .38, .13, .07], [.1, .4, .3, .2], [0, .2, .45, .35]][Math.min(2, tier || 0)], K = ['easy', 'normal', 'hard', 'boss'];
    let x = r; for (let i = 0; i < 4; i++) { x -= W[i]; if (x < 0) return K[i]; } return 'hard'; };
  const pool = dk => SCEN.filter(s => dk === 'normal' ? s.difficulty === 'normal' : s.difficulty === dk);

  /* 한 판 — recent: 최근에 나온 시나리오 id(되풀이 피함) */
  const generate = (seed, dk, opt) => {
    opt = opt || {}; const r = rng(seed);
    let list = opt.id ? [BY[opt.id]] : pool(dk); if (!list.length) list = SCEN.slice();
    const recent = opt.recent || [], fresh = list.filter(s => !recent.includes(s.scenarioId));
    const S = (fresh.length ? fresh : list)[Math.floor(r() * (fresh.length ? fresh : list).length)];
    const bg = opt.bg && S.availableBackgroundIds.includes(opt.bg) ? opt.bg : S.availableBackgroundIds[Math.floor(r() * S.availableBackgroundIds.length)];
    const now = S.context.now || `17:${String(41 + Math.floor(r() * 17)).padStart(2, '0')}`;
    /* 선택지 자리는 노드마다 무작위(정답 자리 고정 없음) */
    const order = S.dialogueNodes.map(n => shuffle(n.answerOptions.slice(), r));
    const sub = SUB[S.trickType] || SUB_ANY[Math.floor(r() * SUB_ANY.length)];
    const win = WIN_LINES[Math.floor(r() * WIN_LINES.length)];
    return { seed, dk, S, bg, now, order, sub, win };
  };
  /* 판정: answerId로 */
  const judge = (S, k, answerId) => {
    const n = S.dialogueNodes[k], o = n && n.answerOptions.find(x => x.answerId === answerId);
    if (!o) return { ok: false, type: 'E', res: FAIL.E.res, line: FAIL.E.line };
    if (o.isCorrect) return { ok: true, last: k === S.dialogueNodes.length - 1, next: o.nextDialogueNodeId, line: n.reply };
    const res = o.code === 'E' && RES_E[S.trickType] || FAIL[o.code].res;
    return { ok: false, type: o.code, res, line: FAIL[o.code].line, face: FAIL[o.code].face };
  };
  /* 타자 시간(초): 짧은 글 0.4초 ~ 긴 글 1.2초(아주 긴 글 2초 이하) */
  const typing = t => Math.min(String(t || '').length > 70 ? 2 : 1.2, Math.max(.4, .3 + String(t || '').length * .016));
  const stats = () => {
    const o = { total: SCEN.length, byCat: {}, byDiff: {}, trick: 0, multi: 0, multiMsg: 0, att: 0, group: 0, staffSpeaker: 0, fails: {} };
    for (const s of SCEN) { o.byCat[s.category] = (o.byCat[s.category] || 0) + 1; o.byDiff[s.difficulty] = (o.byDiff[s.difficulty] || 0) + 1; if (s.isTrick) o.trick++; if (s.multiStep) o.multi++;
      if (s.dialogueNodes[0].messages.length > 1) o.multiMsg++; if (s.attachments.length) o.att++; if (s.chatType === 'group') o.group++; if (s.speakerId !== '지피티') o.staffSpeaker++;
      for (const t of s.failureTypes) o.fails[t] = (o.fails[t] || 0) + 1; }
    return o; };
  return { CATS, DIFF, TRICK, FAIL, RES_E, WIN_LINES, SUB, SUB_ANY, BGS, NAMES, RANK, TEAM, title, SCEN, BY, validate, rng, shuffle, diffOf, pool, generate, judge, typing, stats };
})();
if (typeof module !== 'undefined') module.exports = CH_DATA;
