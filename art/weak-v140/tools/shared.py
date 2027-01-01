# 새 네 업무를 끼우기 전에 먼저 실행할 것
# 1) 공통 세 곳: 업무가 끝난 장면(시계가 멈춘 동안)에는 구석의 화난 지부장(#loom)이 결과 카드를 덮지 않게 비켜 섬. 시계가 다시 가면 원래대로
import io,sys
p=sys.argv[1] if len(sys.argv)>1 else 'C:/Users/sms93/bujang-toegun/index.html'
raw=io.open(p,encoding='utf-8',newline='').read(); nl='\r\n' if raw.count('\r\n')>1000 else '\n'; s=raw.replace('\r\n','\n')
E=[("@keyframes loomsh{50%{margin-right:2px}}\n","@keyframes loomsh{50%{margin-right:2px}}\n#loom.hold{opacity:0;transform:translate(62%,40%);animation:none}\n"),
("    pause(b) { paused = b; },\n","    pause(b) { paused = b; $('#loom').classList.toggle('hold', !!b); },\n"),
("    start() { ctx.started = true; last = performance.now(); raf = requestAnimationFrame(loop); },\n","    start() { $('#loom').classList.remove('hold'); ctx.started = true; last = performance.now(); raf = requestAnimationFrame(loop); },\n")]
# 2) 결과 카드의 「걸린 시간」: 배속이 곱해진 게임 시간(또는 끝난 뒤까지 센 시간) 대신 화면 시계와 같은 실제 시간. 이미 낸 11종만(새 네 업무는 처음부터 실제 시간)
T="(c.elapsed() / 1000).toFixed(1) + '초'"
for v,n in (('t1',7),('t',3),('t0',1)):
    o=f"'걸린 시간', {v}.toFixed(1) + '초'"; k=s.count(o)
    if k==0 and s.count("'걸린 시간', "+T)>=11: print('이미 적용',v); continue
    assert k==n,(v,k); s=s.replace(o,"'걸린 시간', "+T)
for o,n in E:
    if s.count(n)==1: print('이미 적용'); continue
    assert s.count(o)==1,(s.count(o),o[:60]); s=s.replace(o,n)
io.open(p,'w',encoding='utf-8',newline='').write(s.replace('\n',nl)); print('shared ok')
