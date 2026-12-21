# 패치노트 추가 + 버전 올리기: python build/tools/add_note.py <새 버전> <날짜 2026.12.20> <제목> <줄1> [줄2] [줄3]
# 줄은 3줄 이내로 짧게(사용자: "패치노트도 요약해서 해줘 너무 길어")
import io, re, sys, os, json
ver, date, title, lines = sys.argv[1], sys.argv[2], sys.argv[3], sys.argv[4:]
assert 1 <= len(lines) <= 3
p = os.path.join(os.path.dirname(__file__), '..', '..', 'index.html'); s = io.open(p, encoding='utf-8', newline='').read()
m = re.search(r'"ver": "([0-9.]+)",(\r?\n) "notes": \[\r?\n', s); assert m and len(re.findall(r'"ver": "[0-9.]+",\r?\n "notes": \[', s)) == 1
old, nl = m.group(1), m.group(2); assert old != ver
txt = json.dumps({"v": ver, "d": date, "t": title, "n": lines}, ensure_ascii=False, indent=1)
txt = nl.join('  ' + l for l in txt.split('\n'))
s = s[:m.start()] + '"ver": "%s",%s "notes": [%s' % (ver, nl, nl) + txt + ',' + nl + s[m.end():]
c = '<p class="t-credit">ver %s · ' % old; assert s.count(c) == 1; s = s.replace(c, '<p class="t-credit">ver %s · ' % ver)
io.open(p, 'w', encoding='utf-8', newline='').write(s); print('note ok', old, '->', ver)
