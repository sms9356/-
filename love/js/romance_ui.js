/* Relationship and archive view templates, no direct mutation. */
(function(root,factory){
  const core=typeof module==='object'&&module.exports?require('./romance_core.js'):root.LoveRomanceCore;
  const content=typeof module==='object'&&module.exports?require('./romance_content.js'):root.LoveRomanceContent;
  const cgReg=typeof module==='object'&&module.exports?require('./romance_cg.js'):root.LoveRomanceCG;
  const value=factory(core,content,cgReg);if(typeof module==='object'&&module.exports)module.exports=value;else root.LoveRomanceUI=value;
})(typeof globalThis!=='undefined'?globalThis:this,function(R,C,K){
  'use strict';
  const esc=s=>String(s??'').replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));
  const name=(roster,id)=>roster[id]?.name||id;
  const kindName={emotion:'감정',date:'데이트',common:'일상',pov:'캐릭터 시점',after:'연애 후일담',conflict:'갈등',repair:'화해'};
  const safePath=p=>typeof p==='string'&&/^img\/(?:ch|cg)\/[a-zA-Z0-9_./-]+\.webp$/.test(p)&&!p.includes('..')?p:'';
  // v4.6: 로맨스 CG 경로·상태는 레지스트리(K)로만 푼다. K가 없으면 예전처럼 releasedCG(빈 목록)
  const cgOf=key=>K?(K.resolve(key)||''):safePath(C.releasedCG[key]);
  const cgState=key=>K?K.state(key):(cgOf(key)?'released':key?'planned':'none');
  const CG_LABEL={released:'CG 감상 가능',production:'CG 준비 중',planned:'CG 제작 예정',none:''};
  function face(faceFor,id,label){const src=safePath(faceFor?.(id));return src?`<img class="rom-face" src="${esc(src)}" alt="${esc(label)}" loading="lazy">`:'<span class="rom-face rom-placeholder" aria-hidden="true">♥</span>';}
  function shell(title,sub,html,back='닫기'){
    return `<section class="rom-root" aria-label="${esc(title)}"><header class="rom-head"><div><h3>${esc(title)}</h3><p>${esc(sub)}</p></div><button class="rom-button secondary" type="button" data-rom-close>${esc(back)}</button></header><div class="rom-scroll">${html}</div></section>`;
  }
  function note(g,roster,faceFor){
    const ids=C.ids.slice().sort((a,b)=>Number(R.isMet(g,b))-Number(R.isMet(g,a))||R.aff(g,b)-R.aff(g,a));
    const cards=ids.map(id=>{
      const met=R.isMet(g,id), memories=R.listMemories(g,id), stage=R.stage(g,id), label=met?name(roster,id):'???';
      return `<article class="rom-card ${met?'':'locked'}">${met?face(faceFor,id,label):'<span class="rom-face rom-placeholder" aria-hidden="true">?</span>'}<div class="rom-sub"><b>${esc(label)}</b><small>${met?esc(roster[id]?.role||''):'아직 만나지 않은 동료'}</small><span class="rom-tag">${esc(stage)}</span><small>${met?`추억 ${memories.length}개`:'만나면 정보가 열려요'}</small></div>${met?`<button class="rom-button" data-rom-who="${esc(id)}">추억 보기</button>`:''}</article>`;
    }).join('');
    return shell('마음 수첩','지금까지 함께한 순간을 기록해요. 호감도와 엔딩 조건에는 영향이 없어요.',`<div class="rom-grid">${cards}</div>`,'수첩으로');
  }
  function detail(g,who,roster,faceFor,ctx){
    const title=name(roster,who), stage=R.stage(g,who);let list=R.listMemories(g,who);
    const nr=!!(ctx&&ctx.noRomance&&ctx.noRomance(who));   // LOVE_V511_NOROM: 지피티는 멘토 — 연애·데이트 힌트를 보이지 않는다
    const dates=nr?[]:R.dateOptions(g,who,ctx);
    const next=nr?null:R.nextEmotion(g,who,{anyLoc:true});
    const dl=d=>ctx?.dayLabel?ctx.dayLabel(d):'4월 '+(d+1)+'일', pn=k=>ctx?.placeName?ctx.placeName(k):k;
    const pending=C.scenes.find(e=>e.who===who&&e.kind==='emotion'&&!R.seen(g,e.id));
    const why=e=>{const r=[];if(g.day<e.firstDay)r.push(dl(e.firstDay)+'부터');if(R.aff(g,who)<e.minAff)r.push('호감도 '+e.minAff+' 이상 (지금 '+R.aff(g,who)+')');
      const req=e.requires.filter(x=>!R.seen(g,x));if(req.length)r.push('「'+req.map(x=>C.byId[x].title).join('」, 「')+'」 뒤에');if(e.sideLocations)r.push(at(e)+'에서 만났을 때');return r;};
    const at=e=>e.sideLocations.map(pn).join(' 또는 ');
    const hint=nr?'<ul class="rom-hints"><li>지부장님과는 멘토이자 동료로 지내요. 업무 이야기와 동료 대화는 그대로 이어져요.</li>':'<ul class="rom-hints">'+(next?'<li>오늘 '+(next.sideLocations?esc(at(next))+'에서 ':'')+'만나서 이야기를 나누면 <b>「'+esc(next.title)+'」</b> 이야기가 이어져요.</li>':
      pending?'<li>다음 이야기 <b>「'+esc(pending.title)+'」</b> — '+esc(why(pending).join(' · ')||'오늘은 이미 다른 추억을 만들었어요. 내일 다시 만나 보세요')+'</li>':'<li>감정 이야기를 모두 함께했어요.</li>');
    const dateLeft=C.scenes.filter(e=>e.who===who&&e.kind==='date'&&!R.seen(g,e.id));
    const dateHint=nr?'</ul>':(dateLeft.length?dateLeft.map(e=>'<li>데이트 <b>「'+esc(e.title)+'」</b> · '+esc(pn(e.loc))+(why(e).length?' — '+esc(why(e).join(' · ')):' — 지금 약속할 수 있어요')+'</li>').join(''):'<li>데이트 이야기 두 편을 모두 함께했어요.</li>')+'</ul>';
    // v4.5: 갈등·화해 기억도 같은 연표에 (날짜순)
    const arc=ctx&&ctx.arc, arcRows=Array.isArray(arc?.memories)?arc.memories:[];
    list=list.map(r=>({...r,title:C.byId[r.eventId]?.title})).concat(arcRows).sort((a,b)=>a.day-b.day);
    const arcHint=arc?.hint?'<li>화해 이야기 <b>「'+esc(arc.hint.title)+'」</b> — '+(arc.hint.ready?'오늘 만나서 이야기를 나누면 이어져요.':'하루 이상 지난 뒤 다시 만나 보세요.')+'</li>':'';
    const words=arc?.words&&(arc.words.tags.length||arc.words.bounds.length)?'<div class="rom-box rom-rapport"><h4>함께 쌓아 온 것</h4><p class="rom-muted">점수가 아니라, 지금까지 고른 방식의 기록이에요.</p>'+
      (arc.words.tags.length?'<p>'+arc.words.tags.map(t=>'<span class="rom-tag">'+esc(t)+'</span>').join(' ')+'</p>':'')+
      (arc.words.bounds.length?'<p>지켜 온 것: '+arc.words.bounds.map(t=>'<span class="rom-tag">'+esc(t)+'</span>').join(' ')+'</p>':'')+'</div>':'';
    const rows=list.length?list.slice().reverse().map(r=>`<li><span>4월 ${r.day+1}일 · ${esc(kindName[r.kind]||'추억')}</span><b>${esc(r.title||'추억')}</b><p>${esc(r.memory)}</p></li>`).join(''):'<li class="rom-muted">아직 특별한 추억이 없어요.</li>';
    const bookings=(g.appts||[]).map((a,i)=>[a,i]).filter(([a])=>R.dateAppt(a)&&a.id===who&&a.day>=g.day).map(([a,i])=>`<li class="rom-book"><span>${esc(dl(a.day))} · 저녁 6시 · ${esc(pn(a.loc))} · ${esc(C.byId[a.romanceEvent].title)}</span>${a.day>g.day?`<span class="rom-book-btns"><button class="rom-button secondary" type="button" data-rom-move="${i}">날짜 변경</button><button class="rom-button secondary" type="button" data-rom-cancel="${i}">취소</button></span>`:'<small>오늘 저녁</small>'}</li>`).join('');
    return shell(`${title} · 관계 기록`,'선택의 정답보다는 함께한 이유와 기억을 보여 줍니다.',
      `<div class="rom-profile">${face(faceFor,who,title)}<div><h4>${esc(title)}</h4><span class="rom-tag">${esc(stage)}</span><p>현재 호감도 ${R.aff(g,who)}</p></div></div>`+
      `<div class="rom-box"><h4>다음 만남</h4>${hint}${arcHint}${dateHint}<p>${dates.length?'지금 데이트를 제안할 수 있어요. 만나서 이야기한 뒤 「다음 만남을 약속한다」를 고르세요.':'예약 가능 여부는 그때의 일정에 따라 달라져요.'}</p>${bookings?`<h4>잡아 둔 약속</h4><ul class="rom-books">${bookings}</ul><p class="rom-muted">약속을 바꾸거나 취소해도 호감도는 줄지 않아요.</p>`:''}</div>${words}<h4 class="rom-section-title">함께한 순간</h4><ol class="rom-timeline">${rows}</ol>`,'목록으로');
  }
  function archive(al,roster,faceFor,filter='all',list=null,run='all'){
    const all=Array.isArray(list)?list:R.archiveEntries(al);
    // v4.7: 회차 필터 — 그 회차에 실제로 남은 기록만 본다(이전 기록은 따로 묶음)
    const runs=[];for(const x of all)if(x.unlocked&&x.runKey&&!runs.some(r=>r[0]===x.runKey))runs.push([x.runKey,x.runKey==='legacy'?'이전 기록':String(x.runLabel||'').replace(/ 엔딩/,'')]);
    if(run!=='all'&&!runs.some(r=>r[0]===run))run='all';
    const entries=all.filter(x=>(filter==='all'||x.who===filter)&&(run==='all'||x.runKey===run));
    const filters=['all',...C.ids].map(x=>`<button class="rom-filter${x===filter?' active':''}" data-rom-filter="${esc(x)}" aria-pressed="${x===filter}">${esc(x==='all'?'전체':name(roster,x))}</button>`).join('');
    const rows=entries.map(x=>{
      const e=x.event, title=x.unlocked?e.title:'???';
      const cst=cgState(e.cgKey);
      return `<article class="rom-album-card ${x.unlocked?'':'locked'}">${x.unlocked?face(faceFor,x.who,name(roster,x.who)):'<span class="rom-face rom-placeholder">🔒</span>'}<div><small>${esc(kindName[e.kind]||'추억')}</small><b>${esc(title)}</b><small>${x.unlocked?esc(name(roster,x.who)):'해당 캐릭터 엔딩 후 해금'}</small>${x.unlocked&&x.runLabel?`<small class="rom-run${x.legacy?' legacy':''}">${esc(x.runLabel)}</small>`:''}${x.unlocked&&e.cgKey?`<small class="rom-cgstate ${cst}">${CG_LABEL[cst]}</small>`:''}</div><button class="rom-button" ${x.unlocked?`data-rom-entry="${esc(x.key)}"`:'disabled'}>${x.unlocked?'감상':'잠김'}</button></article>`;
    }).join('')||'<p class="rom-muted">이 캐릭터와의 추억을 더 만들어 보세요.</p>';
    return shell('마음 앨범','완료한 회차의 추억과 엔딩 이후 외전을 감상합니다. 호감도와 일정은 바뀌지 않아요.',`<div class="rom-filters" aria-label="캐릭터 필터">${filters}</div>${runs.length>1?`<div class="rom-filters rom-runs" aria-label="회차 필터">${[['all','모든 회차'],...runs].map(([k,l])=>`<button class="rom-filter${k===run?' active':''}" data-rom-run="${esc(k)}" aria-pressed="${k===run}">${esc(l)}</button>`).join('')}</div>`:''}<div class="rom-grid">${rows}</div>`,'앨범으로');
  }
  function lineHtml(l,roster,faceFor,me){
    if(l.ask!==undefined)return '';
    if(l.ill)return /^img\/cg\/(?:ill|rom)_[a-z0-9_]+\.webp$/.test(l.ill)?`<figure class="rom-ill"><img src="${esc(l.ill)}" alt="${esc(l.title||'')}" loading="lazy" onerror="this.loading='eager';this.parentNode.hidden=true" onload="this.parentNode.hidden=false"><figcaption>🎬 ${esc(l.title||'')}</figcaption></figure>`:'';
    if(l.pick)return `<p class="rom-choice-record">나의 선택: ${esc(l.pick)}</p>`;
    if(l.who==='me')return `<p class="rom-line me"><b>${esc(me||'나')}</b><span>${esc(l.text)}</span></p>`;
    if(l.who&&roster[l.who]){const src=safePath(faceFor?.(l.who,l.expr));
      return `<p class="rom-line">${src?`<img class="rom-face sm" src="${esc(src)}" alt="" loading="lazy">`:''}<b>${esc(name(roster,l.who))}</b><span>${esc(l.text)}</span></p>`;}
    if(l.name)return `<p class="rom-line"><b>${esc(l.name)}</b><span>${esc(l.text)}</span></p>`;
    return `<p class="rom-narr">${esc(l.text)}</p>`;
  }
  function replay(entry,roster,faceFor,index=null,lines=null,me=''){
    if(Array.isArray(lines)&&lines.length){
      const e=entry.event, cg=lines.some(l=>l.ill&&l.ill===cgOf(e.cgKey))?'':cgOf(e.cgKey), ask=lines.find(l=>l.ask!==undefined);
      return shell(e.title,`${name(roster,entry.who)} · ${kindName[e.kind]} · 읽기 전용${entry.runLabel?' · '+entry.runLabel:''}`,
        `<div class="rom-replay">${entry.legacy?'<p class="rom-muted">회차 정보가 없는 이전 기록이라, 앞선 선택을 기억하는 대사는 빼고 보여 줘요.</p>':''}${cg?`<img class="rom-cg" src="${esc(cg)}" alt="${esc(e.title)} CG">`:''}${lines.map(l=>lineHtml(l,roster,faceFor,me)).join('')}`+
        (ask?`<p class="rom-choice-record">${esc(ask.ask||'어떻게 할까?')}</p><div class="rom-replay-choices">${ask.opts.map((c,i)=>`<button class="rom-button" data-rom-reply="${i}">${esc(c)}</button>`).join('')}</div>`:'')+
        '<p class="rom-muted">감상 내용을 본편 진행에 반영하지 않습니다.</p></div>','목록으로');
    }
    const e=entry.event, selected=entry.receipt?entry.receipt.choice:index, picked=Number.isInteger(selected)?e.choices[selected]:null;
    const cg=cgOf(e.cgKey);
    return shell(e.title,`${name(roster,entry.who)} · ${kindName[e.kind]} · 읽기 전용${entry.runLabel?" · "+entry.runLabel:""}`,
      `<div class="rom-replay">${entry.legacy?'<p class="rom-muted">회차 정보가 없는 이전 기록이라, 앞선 선택을 기억하는 대사는 빼고 보여 줘요.</p>':""}<div class="rom-profile">${face(faceFor,entry.who,name(roster,entry.who))}<h4>${esc(name(roster,entry.who))}</h4></div>`+
      `${cg?`<img class="rom-cg" src="${esc(cg)}" alt="${esc(e.title)} CG">`:''}<p class="rom-narr">${esc(e.intro)}</p><p class="rom-spoken">${esc(e.line)}</p>`+
      (picked?`<p class="rom-choice-record">나의 선택: ${esc(picked.label)}</p><p class="rom-spoken">${esc(picked.response)}</p><p class="rom-narr">${esc(e.end)}</p>`:
       `<div class="rom-replay-choices">${e.choices.map((c,i)=>`<button class="rom-button" data-rom-reply="${i}">${esc(c.label)}</button>`).join('')}</div>`)+
      '<p class="rom-muted">감상 내용을 본편 진행에 반영하지 않습니다.</p></div>','목록으로');
  }
  // Small choice sheet used for moving or cancelling a booking.
  function pick(title,sub,items,empty='',foot=''){
    const body=items.length?`<div class="rom-pick">${items.map(x=>`<button class="rom-button" type="button" data-rom-pick="${esc(x.value)}">${esc(x.label)}</button>`).join('')}</div>`:`<p class="rom-muted">${esc(empty)}</p>`;
    return shell(title,sub,body+(foot?`<p class="rom-muted">${esc(foot)}</p>`:''),'돌아가기');
  }
  return Object.freeze({esc,safePath,note,detail,archive,replay,pick});
});
