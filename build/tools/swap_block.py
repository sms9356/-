# 업무 블록 교체: python build/tools/swap_block.py <id> <새 블록 파일>
# index.html 에서 그 업무의 블록을 파일 내용으로 바꾼다. 두 형식을 지원:
#   add({ id: '<id>', … `  } });` 줄까지      (머리 주석 `/* ==== …(<id>)` 이 바로 앞에 있으면 거기부터)
#   G.<id> = { id: '<id>', … `  } };` 줄까지  (DOM 시절 업무, EXIT 목록 등이 G.<id> 를 직접 가리킴)
# 새 블록은 원래와 같은 형식이어야 한다(G 형식 업무를 add 형식으로 바꾸면 G.<id> 참조가 깨짐).
import io, re, sys, os, collections
gid, src = sys.argv[1], sys.argv[2]
p = os.path.join(os.path.dirname(__file__), '..', '..', 'index.html'); s = io.open(p, encoding='utf-8', newline='').read()
forms = [("add({ id: '%s'," % gid, r'^  \} \}\);(?=\r?$)'), ("G.%s = { id: '%s'," % (gid, gid), r'^  \} \};(?=\r?$)')]
hit = [(st, end) for st, end in forms if s.count(st) == 1]
assert len(hit) == 1, ('블록 찾기 실패', [s.count(st) for st, _ in forms])
start, endp = hit[0]
a = s.index(start); m = re.compile(endp, re.M).search(s, a); b = m.end()
prev = max(s.rfind("add({ id: '", 0, a), s.rfind("\nG.", 0, a)); h = s.rfind('/* ==== ', 0, a)
if h > prev and ('(%s)' % gid) in s[h:s.index('\n', h)]: a = h
new = io.open(src, encoding='utf-8', newline='').read().replace('\r\n', '\n').rstrip('\n')
if '\r\n' in s: new = new.replace('\n', '\r\n')
assert new.count(start) == 1 and new.count("add({ id: '") + new.count(" = { id: '") == 1, '새 블록 형식이 원래와 다름'
out = s[:a] + new + s[b:]
# 최상위 이름(들여쓰기 없는 const/let/var/function/class)이 겹치면 스크립트 전체가 멈추므로 쓰지 않고 멈춤
dup = [k for k, v in collections.Counter(re.findall(r'^(?:const|let|var|function|class) ([A-Za-z_$][\w$]*)', out, re.M)).items() if v > 1]
assert not dup, ('최상위 이름 중복', dup)
io.open(p, 'w', encoding='utf-8', newline='').write(out); print('swap ok', gid, b - a, '->', len(new))
