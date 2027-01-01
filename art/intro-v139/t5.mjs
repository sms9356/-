/* 진짜 도전의 모든 길에서 설명이 실제로 몇 초 떠 있는지: 시계를 멈추고 0.05초씩 감으며, 설명이 뜬 순간부터 업무가 열린 순간까지를 셈 */
export default async page=>{ await page.setViewportSize({width:1280,height:720}); await page.clock.install(); await page.reload(); await page.waitForFunction(()=>window.__toegun&&window.__toegun.ids,null,{timeout:100000}); await page.clock.pauseAt(new Date(Date.now()+3600e3)); const C=page.clock,r={};
 const S=()=>page.evaluate(()=>{const T=window.__toegun.state,c=T.ctx,b=document.querySelector('#banner');return {intro:!b.hidden&&b.classList.contains('wait'),on:!!(c&&c.started&&!c.over),g:T.secret?T.secret.id:(T.order[T.idx]||{}).id,ev:document.querySelector('#bn-ev').hidden?'':document.querySelector('#bn-ev').textContent,cls:b.className};});
 const T=(f,a)=>page.evaluate(f,a), check=async()=>{ let w=0; while(!(await S()).intro&&w<9000){ await C.runFor(50); w+=50; } const a=await S(); if(!a.intro) return ['NO INTRO',w,a]; await C.runFor(13000); let ms=13000; const mid=await S(); while(!(await S()).on&&ms<20000){ await C.runFor(50); ms+=50; } return [ms>=14900&&ms<=15100&&mid.intro&&!mid.on?'ok':'BAD',ms/1000+'초',a.g,a.ev.slice(0,40),'설명 전 '+w+'ms']; };
 const win=()=>T(()=>window.__toegun.state.ctx.win()), clr=()=>T(()=>{const s=window.__toegun.state; s.sec.q.length=0; s.sec.done.add('x'); s.gift=true; if(s.luck)s.luck.done=true; for(const k in s.ev)s.ev[k]=null;});
 await T(()=>{document.querySelector('#b-start').click();}); await C.runFor(400); await T(()=>document.querySelector('#b-brief-ok').click()); r.first=await check(); await clr();
 await T(()=>{window.__toegun.state.ev[1]='golden';}); await win(); r.event=await check();
 await T(()=>{const s=window.__toegun.state; s.ev[2]=null; s.shield=0;}); await win(); r.normal=await check();
 await T(()=>{const s=window.__toegun.state; s.shield=1; s.ctx.fail('시험');}); r.shield=await check();
 await T(()=>{const s=window.__toegun.state; s.casual=true; s.ctx.fail('시험');}); r.casual=await check();
 await T(()=>{const s=window.__toegun.state; s.ev[s.idx+1]='swap';}); await win(); { let w=0; while(!/was/.test((await S()).cls)&&w<6000){ await C.runFor(50); w+=50; } const a=await S(); let ms=0; while(/was/.test((await S()).cls)&&ms<6000){ await C.runFor(50); ms+=50; } r.swapFirst=[ms/1000+'초',a.g,a.ev]; } r.swap=await check();
 await T(()=>{window.__toegun.state.sec.q.push('safe');}); await win(); r.secret=await check();
 await T(()=>{const s=window.__toegun.state; for(const k in s.ev)s.ev[k]=null; s.ctx.win();}); r.afterSecret=await check();
 await T(()=>{const s=window.__toegun.state; s.idx=s.order.length-2;}); await win(); r.boss=await check();
 await T(()=>{const s=window.__toegun.state; s.casual=false; s.shield=0; s.ctx.fail('시험');}); await C.runFor(4000); r.failShown=await T(()=>!document.querySelector('#fail').hidden); await T(()=>{const b=[...document.querySelectorAll('#fail button')].find(b=>!b.hidden&&/다시|도전/.test(b.textContent)); window.__rb=b&&b.textContent; if(b)b.click();}); await C.runFor(400); r.retryBtn=await T(()=>window.__rb); await T(()=>{const b=document.querySelector('#b-brief-ok'); if(b&&b.offsetParent)b.click();}); r.retry=await check();
 return r; };
