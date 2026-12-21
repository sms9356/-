# 업무 블록 교체: python build/tools/swap_block.py <id> <새 블록 파일>
# index.html 에서 그 업무의 블록(머리 주석 `/* ==== …(<id>)` 이 있으면 거기부터, 없으면 `add({ id: '<id>',` 부터 `  } });` 줄까지)을 파일 내용으로 바꾼다.
import io, re, sys, os
gid, src = sys.argv[1], sys.argv[2]
p = os.path.join(os.path.dirname(__file__), '..', '..', 'index.html'); s = io.open(p, encoding='utf-8', newline='').read()
start = "add({ id: '%s'," % gid
assert s.count(start) == 1, ('add count', s.count(start))
a = s.index(start); m = re.compile(r'^  \} \}\);(?=\r?$)', re.M).search(s, a); b = m.end()
prev = s.rfind("add({ id: '", 0, a); h = s.rfind('/* ==== ', 0, a)
if h > prev and ('(%s)' % gid) in s[h:s.index('\n', h)]: a = h
new = io.open(src, encoding='utf-8', newline='').read().replace('\r\n', '\n').rstrip('\n')
if '\r\n' in s: new = new.replace('\n', '\r\n')
assert new.count("add({ id: '") == 1 and start in new
out = s[:a] + new + s[b:]
# 최상위 이름(들여쓰기 없는 const/let/var/function/class)이 겹치면 스크립트 전체가 멈추므로 쓰지 않고 멈춤
import collections
dup = [k for k, v in collections.Counter(re.findall(r'^(?:const|let|var|function|class) ([A-Za-z_$][\w$]*)', out, re.M)).items() if v > 1]
assert not dup, ('최상위 이름 중복', dup)
io.open(p, 'w', encoding='utf-8', newline='').write(out); print('swap ok', gid, b - a, '->', len(new))
