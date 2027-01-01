# 업무 설명 화면(v13.9): 15초 그대로 보이게 — 화면 전체 클릭 대신 「바로 시작」 단추, 연타 무시, 마지막 3초 알림, 지시 번복 첫 설명 늘림
import io,sys
R='C:/Users/sms93/bujang-toegun/index.html'; s=io.open(R,encoding='utf-8',newline='').read(); N='\r\n' if '\r\n' in s[:5000] else '\n'
def rep(o,n):
    global s
    o=o.replace('\n',N); n=n.replace('\n',N); assert s.count(o)==1,(s.count(o),o[:120]); s=s.replace(o,n)
# 1) 화면
rep('<div class="bn-go" id="bn-go" hidden><b>화면을 클릭하면 바로 시작</b><span id="bn-n"></span><i><u id="bn-bar"></u></i></div>',
    '<div class="bn-go" id="bn-go" hidden><button class="btn" id="bn-start" type="button">바로 시작<em>Enter</em></button><span id="bn-n"></span><i><u id="bn-bar"></u></i></div>')
# 2) 모양
rep('/* 업무 설명 화면: 클릭하면 바로, 그대로 두면 15초 뒤 시작 */','/* 업무 설명 화면: 15초 동안 그대로 보이고 저절로 시작, 「바로 시작」 단추를 누르면 바로 */')
rep('.banner.wait{cursor:pointer;padding-bottom:104px}\n.bn-go{position:absolute;left:0;right:0;bottom:24px;display:flex;flex-direction:column;align-items:center;gap:5px;font:600 15px/1.4 var(--body);color:#aeb8cc;font-variant-numeric:tabular-nums}',
    '.banner.wait{padding:22px 30px 148px;gap:11px}\n.banner.wait>i{font-size:54px}\n.bn-go{position:absolute;left:0;right:0;bottom:20px;display:flex;flex-direction:column;align-items:center;gap:7px;font:700 17px/1.35 var(--body);color:#dbe2f0;font-variant-numeric:tabular-nums}')
rep('.bn-go b{font:700 19px/1.4 var(--body);color:var(--paper);animation:bngo 1.1s ease-in-out infinite}\n',
    '#bn-start{display:flex;align-items:center;gap:12px;font:400 27px/1 var(--display);padding:13px 34px 15px;border-radius:14px;box-shadow:0 5px 0 var(--ink);background:var(--go);color:#fff;transition:opacity .2s}\n#bn-start em{font:700 13px/1 var(--body);padding:4px 7px 5px;border-radius:6px;background:rgba(0,0,0,.28);color:#e6f6ee}\n.touch #bn-start em{display:none}\n#bn-start.lock{opacity:.45}\n#bn-start.hop{animation:bnhop .42s ease-out}\n.bn-go span.soon{color:var(--sun);animation:bngo .5s ease-in-out infinite}\n')
rep('.banner .bn-go i{display:block;width:260px;height:6px;','.banner .bn-go i{display:block;width:300px;height:7px;font-size:0;')
rep('.banner.intro.boss.wait{padding-bottom:140px}\n.banner.intro.boss .bn-go{bottom:58px}\n@keyframes bngo{50%{opacity:.55}}\n@media (prefers-reduced-motion: reduce){.bn-go b{animation:none}}',
    '.banner.intro.boss.wait{padding:48px 30px 176px}\n.banner.intro.boss .bn-go{bottom:52px}\n@keyframes bngo{50%{opacity:.55}}\n@keyframes bnhop{30%{transform:scale(1.1)}60%{transform:scale(.97)}}\n@media (prefers-reduced-motion: reduce){#bn-start.hop,.bn-go span.soon{animation:none}}')
# 3) 움직임
rep('''/* 업무 설명 화면: 클릭 · Enter · 스페이스로 바로 시작, 그대로 두면 15초 뒤 저절로 시작.
   앞 업무의 연타가 설명을 넘기지 않게 처음 0.5초는 받지 않고, 누름과 뗌이 모두 이 화면에서 일어나야 시작함(뗀 뒤에 업무가 열려 입력이 새지 않음).
   점검 도구(__toegun.play)는 S.quick 으로 예전 시간(ms)만 기다림 */
const INTRO_MS = 15000; let introGo = null, introArm = '';
''','''/* 업무 설명 화면: 어느 길로 들어와도 15초 동안 보이고 저절로 시작. 더 빨리 하려면 「바로 시작」 단추 · Enter · 스페이스(게임패드는 A · B · Start).
   v13.9: 예전에는 화면 아무 데나 눌러도 시작해서, 앞 업무에서 연타하던 손이 설명을 1초 만에 넘겨 버렸음(사용자 피드백 "너무 빨라서").
   그래서 처음 1.5초는 받지 않고, 그 뒤에도 0.5초 넘게 손을 멈췄다가 누른 것만 받음. 누름과 뗌이 모두 이 화면에서 일어나야 시작함(뗀 뒤에 업무가 열려 입력이 새지 않음).
   점검 도구(__toegun.play)는 S.quick 으로 예전 시간(ms)만 기다림 */
const INTRO_MS = 15000, INTRO_LOCK = 1500, INTRO_QUIET = 500, bnStart = $('#bn-start'); let introGo = null, introArm = '', introAt = -1e6, introGap = 1e6;
const introMark = e => { if (e.repeat) return; const now = performance.now(); introGap = now - introAt; introAt = now; };
for (const k of ['pointerdown', 'keydown']) addEventListener(k, introMark, true);
''')
rep('''  const step = () => { if (introGo !== me) { clearInterval(iv); return; } n.textContent = `${Math.max(1, Math.ceil((D - performance.now() + t0) / 1000))}초 뒤 자동 시작`; }, iv = setInterval(step, 200);
  introGo = me; introArm = '';''','''  let was = 99; const step = () => { if (introGo !== me) { clearInterval(iv); return; } const past = performance.now() - t0, left = Math.max(1, Math.ceil((D - past) / 1000)); n.textContent = `${left}초 뒤 자동 시작`; bnStart.classList.toggle('lock', past < INTRO_LOCK);
    n.classList.toggle('soon', left <= 3); if (!S.quick && left <= 3 && left < was) tone(520 + (3 - left) * 70, .06, 'triangle', .04); was = left; }, iv = setInterval(step, 200);
  introGo = me; introArm = '';''')
rep('''const introReady = () => introGo && performance.now() - introGo.t0 > 500;
bannerEl.addEventListener('pointerdown', () => { introArm = introReady() ? 'p' : ''; });
bannerEl.addEventListener('click', () => { if (introReady() && introArm === 'p') { sfx.tap(); introGo.run(); } });
''','''const introReady = () => introGo && performance.now() - introGo.t0 > INTRO_LOCK && introGap > INTRO_QUIET;
/* 단추(게임패드 커서는 화면 아무 데나 A)만 시작으로 받고, 다른 곳을 누르면 단추가 살짝 튀어 어디를 눌러야 하는지 알려 줌 */
const introHit = e => (e.target.closest && e.target.closest('#bn-start')) || GP.show;
bannerEl.addEventListener('pointerdown', e => { introArm = introHit(e) && introReady() ? 'p' : ''; if (introGo && !introArm) { bnStart.classList.remove('hop'); void bnStart.offsetWidth; bnStart.classList.add('hop'); } });
bannerEl.addEventListener('click', e => { if (introGo && introHit(e) && (introArm === 'p' || (!e.detail && !GP.show && introReady()))) { sfx.tap(); introGo.run(); } });
''')
# 4) 지시 번복: 취소되는 첫 설명이 0.95초 만에 사라지던 것
rep('''old.cmd, old.icon); renderPad();
      S.t1 = setTimeout(() => { S.order[S.idx] = pick(cand); tone(196, .12, 'sawtooth', .05); runStage(); }, 950);''',
'''old.cmd, old.icon); renderPad(); { const e = $('#bn-ev'); e.replaceChildren('지시 번복', h('small', null, '이 업무는 취소 · 곧 다른 업무로 바뀝니다')); e.hidden = false; }
      S.t1 = setTimeout(() => { S.order[S.idx] = pick(cand); tone(196, .12, 'sawtooth', .05); runStage(); }, S.quick ? 950 : 2600);''')
io.open(R,'w',encoding='utf-8',newline='').write(s); print('ok')
