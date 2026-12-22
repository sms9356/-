G.email = { id: 'email', name: '마지막 이메일', cmd: '지부장 지시대로 메일을 보내라', hint: '받는 사람과 첨부 파일을 고른 뒤 전송', boss: '김사원, 가기 전에 메일 하나만 보내게.', time: 12,
  setup(root, c) {
    const rset = pick(RCPTS), base = pick(['3분기_보고서', '주간회의록', '견적서_수정', '워크숍_예산']), ext = pick(['.xlsx', '.hwp', '.pptx']);
    const vars = shuffle(['_최종', '_최종_진짜', '_최종_수정', '_초안', '_최종(1)', '_진짜_최종']).slice(0, 4);
    const tr = pick(rset), tf = base + pick(vars) + ext;
    let sr = null, sf = null;
    const group = (list, set, cls) => list.map(v => { const b = h('button', { class: 'opt ' + cls, type: 'button', 'aria-pressed': 'false', onclick: () => { set(v); [...b.parentNode.children].forEach(x => x.setAttribute('aria-pressed', String(x === b))); sfx.tap(); } }, v); return b; });
    const msg = h('p', { class: 'form-msg' });
    root.style.background = `url(${MAIL_BG}) center/100% 100% no-repeat`;
    const others = shuffle([['한아련 비서', '회의록 공유드립니다'], ['총무팀', '탕비실 간식 수요 조사'], ['김병살 팀장', 'RE: 견적서 확인 부탁'], ['모나양 사원', '워크숍 일정 안내'], ['인사팀', '연차 사용 촉진 안내'], ['메루 대리', '법인카드 영수증 제출'], ['목츄리 대리', 'FW: 거래처 회신']]).slice(0, 5);
    const rows = [['지부장', '메일 하나만 보내게']].concat(others).map(([a, b], k) => h('div', { class: 'ml-row', style: `top:${[182, 230, 281, 333, 384, 436][k] - 17}px` }, h('b', null, a), h('span', null, b)));
    const side = [['받은편지함', 178], ['보낸편지함', 217], ['임시보관함', 252], ['중요', 287], ['휴지통', 321], ['업무', 392], ['결재', 422], ['야근', 453]].map(([t, y]) => h('span', { class: 'ml-side', style: `top:${y - 9}px` }, t));
    root.append(h('div', { class: 'ml' },
      h('span', { class: 'ml-title' }, '사내 메일'), h('span', { class: 'ml-new' }, '메일 쓰기'), h('span', { class: 'ml-find' }, '메일 검색'), side, rows,
      h('div', { class: 'ml-pane' },
        h('div', { class: 'memo' }, h('b', null, '지부장 메모'), `“${tr}한테 ${tf} 보내게. 다른 사람이나 다른 버전은 안 되네.”`),
        h('label', null, '받는 사람'), h('div', { class: 'opts' }, group(shuffle(rset.slice()), v => sr = v, '')),
        h('label', null, '첨부 파일'), h('div', { class: 'opts' }, group(vars.map(v => base + v + ext), v => sf = v, 'file')),
        h('div', { class: 'mail-foot' }, msg, h('button', { class: 'btn go', type: 'button', onclick: () => {
          if (!sr || !sf) { msg.textContent = '둘 다 고르세요.'; shake(msg); return; }
          (sr === tr && sf === tf) ? c.win() : c.fail(`보낸 메일: ${sr} · ${sf}\n지시 내용: ${tr} · ${tf}`);
        } }, '전송')))));
  } };
