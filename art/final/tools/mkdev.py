# 개발용: 저장소 index.html에 final 블록만 바꿔 dev.html로(커밋하지 않음)
import io, os
os.chdir(os.path.dirname(os.path.abspath(__file__)))
s = io.open('C:/Users/sms93/bujang-toegun/index.html', encoding='utf-8', newline='').read()
new = io.open('final.js', encoding='utf-8').read().rstrip('\n')
start = "G.final = { id: 'final',"; a = s.index(start); b = s.index("  } };", a) + 6
assert b - a < 12000, b - a
s = s[:a] + new + s[b:]
io.open('dev.html', 'w', encoding='utf-8', newline='').write(s); print('dev.html', len(s))
