# 검토 뒤 고친 것(2027-01-01): 창을 벗어났다 오면 15초 다시 · 소리 단추 초점 돌려주기 · 게임패드 표시 중 손가락/마우스 구분 · 선물/음료 화면 연타 막기 · 단추 모양
import io,sys
P='C:/Users/sms93/bujang-toegun/index.html'; s=io.open(P,encoding='utf-8',newline='').read(); crlf='\r\n' in s; s=s.replace('\r\n','\n')
E=[
("padding:13px 34px 15px;border-radius:14px;box-shadow:0 5px 0 var(--ink);background:var(--go);color:#fff;transition:opacity .2s}","padding:13px 34px 15px;background:var(--go);color:#fff;transition:opacity .2s}"),
('"바로 하고 싶으면 「바로 시작」 단추나 Enter를 누르세요."','"바로 하고 싶으면 「바로 시작」 버튼이나 Enter를 누르세요."'),
("bannerEl.hidden = true; go(); }, me = { run, t0 };","bannerEl.hidden = true; go(); }, me = { run, t0, again: () => { clearTimeout(S.t1); introWait(ms, hint, go); } };"),
("if (!S.quick && left <= 3 && left < was) tone(","if (!S.quick && left <= 3 && left < was && !document.hidden) tone("),
("  introGo = me; introArm = ''; if (hint) {","  introGo = me; introArm = ''; bnStart.classList.remove('hop'); if (hint) {"),
("const introReady = () => introGo &&","/* 다른 창이나 앱을 보고 오면 읽던 설명을 처음부터 다시 15초 보여 줌 */\ndocument.addEventListener('visibilitychange', () => { if (!introGo || S.quick) return; if (document.hidden) clearTimeout(S.t1); else introGo.again(); });\n/* 선물 · 음료 고르기: 화면이 뜬 직후나 연타하던 손은 받지 않음 */\nconst mashing = at => !S.quick && (performance.now() - at < 600 || introGap <= INTRO_QUIET);\nconst introReady = () => introGo &&"),
("const introHit = e => (e.target.closest && e.target.closest('#bn-start')) || GP.show;","const introHit = e => (e.target.closest && e.target.closest('#bn-start')) || (GP.show && !e.isTrusted);"),
("say('어딜 가나, 김사원? 아직 업무가 남았네.', 'angry'); shake($('#b-leave')); });","say('어딜 가나, 김사원? 아직 업무가 남았네.', 'angry'); shake($('#b-leave')); });\n/* 마우스로 누른 뒤에는 초점을 돌려줌(Enter · 스페이스가 다시 이 단추로 가지 않게). Tab 으로 온 사람은 그대로 */\nfor (const id of ['#b-sound2', '#b-music2', '#b-leave']) $(id).addEventListener('click', e => { if (e.detail) e.currentTarget.blur(); });"),
("  const take = k => { if ($('#gift').hidden) return; $('#gift').hidden = true;","  const at = performance.now(), take = k => { if ($('#gift').hidden || mashing(at)) return; $('#gift').hidden = true;"),
("  let picked = false;\n  const done = () => { if ($('#luck').hidden) return;","  let picked = false; const at = performance.now();\n  const done = () => { if ($('#luck').hidden) return;"),
("    if (picked || $('#luck').hidden) return; picked = true; S.luckTake = null;","    if (picked || $('#luck').hidden || mashing(at)) return; picked = true; S.luckTake = null;"),
]
for i,(a,b) in enumerate(E): assert s.count(a)==1,(i,s.count(a),a[:90]); s=s.replace(a,b)
io.open(P,'w',encoding='utf-8',newline='').write(s.replace('\n','\r\n') if crlf else s)
i=s.index("\n<script>\n(() => {\n'use strict';")+10; io.open('intro/m.js','w',encoding='utf-8').write(s[i:s.index('\n</script>',i)]); print('applied',len(E),'crlf',crlf)
