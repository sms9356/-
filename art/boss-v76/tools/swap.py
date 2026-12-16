# G.bossfight 블록(첫 줄 ~ 0열의 "  } };" 줄)을 새 코드로 바꿈. BF2(다른 게임이 씀)는 그대로 둠
import re
def swap(s, new):
    start = "G.bossfight = { id: 'bossfight',"
    assert s.count(start) == 1, s.count(start)
    a = s.index(start)
    m = re.compile(r'^  \} \};\r?$', re.M).search(s, a)
    b = m.end()
    blk = s[a:b]
    assert 'setup(root, c)' in blk and blk.count('G.bossfight') == 1 and b - a < 60000, (b - a)
    crlf = '\r\n' in s[:5000]
    if crlf: new = new.replace('\r\n', '\n').replace('\n', '\r\n')
    return s[:a] + new.rstrip('\r\n') + s[b:]
