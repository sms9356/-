// v5.4 5월 「내 휴대폰」: 메신저(지난 대화) · 수첩 · 취미 · 일정. season2_ui.js 가 연다. 점수 · 5월 저장은 건드리지 않는다.
'use strict';
const LoveLifeUI = (() => {
  const K = () => LoveLifeCore, esc = t => String(t ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const WD = d => ['토', '일', '월', '화', '수', '목', '금'][(d - 1) % 7];   // 2021년 5월 1일 = 토요일
  const WHY = { life_unreadable: '생활 기록을 읽을 수 없어요. 원본은 지우지 않고 그대로 두었어요.', life_already: '이미 정한 기록이에요. 한 회차에 한 번만 고를 수 있어요.', life_locked: '아직 열리지 않은 기록이에요.', life_write: '브라우저 저장 공간에 쓰지 못했어요.' };
  const why = e => WHY[e && e.message] || '기록을 저장하지 못했어요. 5월 진행은 그대로예요.';
  const badge = run => { try { return K().view(localStorage, run).unread; } catch (e) { return 0; } };
  const LAB = { chat: '💬 새 메시지', note: '📒 수첩 한 장', hobby: '🎨 취미 기록', plan: '🗓 일정 기록' };
  const arrived = (route, day) => K().unlockedOn(route, day).map(k => LAB[k]);
  const clock = (route, day, i) => { let h = 11; for (const c of route + day) h = (h * 31 + c.charCodeAt(0)) >>> 0; const m = 19 * 60 + 10 + h % 130 + i * (1 + h % 3); return `오후 ${Math.floor(m / 60) - 12}:${String(m % 60).padStart(2, '0')}`; };

  function open({ A, run, faceOf, download }) {
    const cid = run.characterId, team = !CHARS[cid], nm = id => id === 'me' ? run.name : CHARS[id] ? CHARS[id].name : '동료', fmt = t => esc(String(t).replace(/\{name\}/g, run.name));
    const who = w => w === '@' ? cid : w, face = id => `<img src="${faceOf(id, 'smile')}" alt="">`;
    let tab = 'chat', sel = null, msg = '';
    const load = () => K().view(localStorage, run);
    const head = v => `<div class="lftabs" role="tablist">${[['chat', '💬 메신저', v.unread], ['note', '📒 수첩', 0], ['hobby', '🎨 취미', v.hobby.open && v.hobby.choice === null ? 'N' : 0], ['plan', '🗓 일정', v.plan.open && v.plan.choice === null ? 'N' : 0]].map(([k, l, n]) => `<button role="tab" data-tab="${k}" aria-selected="${tab === k}">${l}${n ? `<i class="lfn">${n}</i>` : ''}</button>`).join('')}</div>`;
    const lock = d => `<div class="lflock">🔒 5월 ${d}일을 마치면 열려요</div>`;
    function chatHtml(v) {
      const on = v.threads.filter(t => t.open).reverse(), next = v.threads.find(t => !t.open), cur = v.threads.find(t => t.day === sel && t.open);
      const others = cur ? [...new Set(cur.msgs.map(m => who(m[0])).filter(w => w !== 'me' && w !== cid))] : [];
      const title = team ? '지력상사 5월 방' : nm(cid) + (others.length ? `, ${others.map(nm).join(', ')}` : '');
      const list = on.map(t => { const last = t.msgs[3]; return `<button class="lfth${t.day === sel ? ' on' : ''}" data-day="${t.day}">${t.read ? '' : '<i class="lfdot" aria-label="안 읽음"></i>'}<small>5월 ${t.day}일 ${WD(t.day)}요일</small><b>${esc(t.title)}</b><span>${fmt(last[1])}</span></button>`; }).join('');
      let prev = null;
      const talk = cur ? cur.msgs.map((m, i) => { const w = who(m[0]), me = w === 'me', first = w !== prev; prev = w; return `<div class="lfm${me ? ' me' : ''}">${me ? '' : `<span class="av">${first ? face(w) : ''}</span>`}<div>${!me && first ? `<em>${esc(nm(w))}</em>` : ''}<p>${fmt(m[1])}</p></div><time>${clock(run.route, cur.day, i)}</time></div>`; }).join('') : `<div class="lfempty">${on.length ? '왼쪽에서 대화를 골라 주세요' : '아직 온 메시지가 없어요'}</div>`;
      return `<div class="lfchat"><div class="lflist">${list}${next ? lock(next.day) : ''}</div><div class="lfphone"><div class="lftop">${team ? '<span class="grp">👥</span>' : face(cid)}<b>${esc(title)}</b></div><div class="lftalk" tabindex="0">${cur ? `<div class="lfday">5월 ${cur.day}일 ${WD(cur.day)}요일</div>` : ''}${talk}</div><div class="lfend">${cur ? '지난 대화예요 · 관계 점수는 바뀌지 않아요' : ''}</div></div></div>`;
    }
    const noteHtml = v => `<div class="lfnotes">${v.notes.map(n => n.open ? `<article><small>5월 ${n.day}일</small><b>${esc(n.title)}</b><p>${fmt(n.text)}</p></article>` : `<article class="lk">${lock(n.day)}</article>`).join('')}</div>`;
    function actHtml(k, a) {
      if (!a.open) return `<div class="lfact">${lock(a.day)}</div>`;
      const done = a.choice !== null;
      return `<div class="lfact"><b>${esc(a.title)}</b><p>${fmt(a.text)}</p>${done ? `<div class="res"><small>내가 고른 것 · ${esc(a.opts[a.choice][0])}</small><p>${fmt(a.opts[a.choice][1])}</p></div>` : `<div class="ops">${a.opts.map((o, i) => `<button data-pick="${i}">${esc(o[0])}</button>`).join('')}</div>`}<small class="tip">${done ? '이 회차의 기록으로 남았어요' : '한 번 고르면 이 회차에서는 바꿀 수 없어요 · 관계 점수는 바뀌지 않아요'}</small></div>`;
    }
    function body() {
      let v; try { v = load(); } catch (e) { return `<div class="lfact"><b>⚠ 기록을 열 수 없어요</b><p>${esc(why(e))}</p><div class="ops"><button data-raw>💾 원본 받기</button></div></div>`; }
      return head(v) + (msg ? `<div class="lfmsg" role="status">${esc(msg)}</div>` : '') + (tab === 'chat' ? chatHtml(v) : tab === 'note' ? noteHtml(v) : actHtml(tab, v[tab]));
    }
    return A.modal(`<h3>📱 ${esc(run.name)}의 휴대폰</h3><div class="life"></div>`, m => {
      m.querySelector('.sheet').classList.add('lifesheet');
      const box = m.querySelector('.life');
      const draw = focus => { const y = (box.querySelector('.lflist') || {}).scrollTop || 0; box.innerHTML = body(); const l = box.querySelector('.lflist'); if (l) l.scrollTop = y; if (focus) { const f = box.querySelector(focus); if (f) f.focus({ preventScroll: true }); } };
      const pickDay = day => { sel = day; msg = ''; try { K().markRead(localStorage, run, day); } catch (e) { msg = why(e); } draw(`[data-day="${day}"]`); };
      box.onclick = e => {
        const b = e.target.closest('button'); if (!b) return; SND.sfx('click');
        if (b.dataset.tab) { tab = b.dataset.tab; msg = ''; return draw(`[data-tab="${tab}"]`); }
        if (b.dataset.day) return pickDay(+b.dataset.day);
        if (b.dataset.pick) { try { K().choose(localStorage, run, tab, +b.dataset.pick); msg = ''; } catch (ex) { msg = why(ex); } return draw(`[data-tab="${tab}"]`); }
        if ('raw' in b.dataset) download('jiryeok-love-life-raw.json', localStorage.getItem(K().KEY) || '');
      };
      let v = null; try { v = load(); } catch (e) { /* body() 가 안내한다 */ }
      const first = v && ([...v.threads].reverse().find(t => t.open && !t.read) || [...v.threads].reverse().find(t => t.open));
      if (first) pickDay(first.day); else draw();
    });
  }
  return { open, badge, arrived };
})();
