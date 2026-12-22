# 숨은 미션 게임(HID 목록 안) 교체: python build/tools/swap_hid.py <id> <새 블록 파일>
# HID 안의 `  <id>: { id: '<id>', … `    } }`(쉼표는 있거나 없음) 를 파일 내용으로 바꾼다.
# 새 블록은 `  /* HID-BEGIN <id>` 로 시작해 `  /* HID-END <id> */` 로 끝나야 하고, 다음부터는 그 표시로 찾는다.
import io, re, sys, os
gid, src = sys.argv[1], sys.argv[2]
p = os.path.join(os.path.dirname(__file__), '..', '..', 'index.html'); s = io.open(p, encoding='utf-8', newline='').read()
b0, e0 = '  /* HID-BEGIN %s ' % gid, '  /* HID-END %s */' % gid
new = io.open(src, encoding='utf-8', newline='').read().replace('\r\n', '\n').rstrip('\n')
assert new.startswith(b0) and new.endswith(e0) and new.count("  %s: { id: '%s'," % (gid, gid)) == 1, '새 블록 형식이 다름'
assert '/*@' not in new, '채우지 않은 자리표시가 남음'
if s.count(b0) == 1: a = s.index(b0); b = s.index(e0, a) + len(e0)
else:
    start = "  %s: { id: '%s'," % (gid, gid); assert s.count(start) == 1, s.count(start)
    a = s.index(start); m = re.compile(r'^    \} \},?(?=\r?$)', re.M).search(s, a); b = m.end()
    h = s.rfind('\n  /* ', 0, a); ln = s[h + 1:a]
    if h > 0 and ln.count('\n') == 1 and ln.rstrip().endswith('*/'): a = h + 1      # 바로 윗줄 설명 주석도 함께
if '\r\n' in s: new = new.replace('\n', '\r\n')
io.open(p, 'w', encoding='utf-8', newline='').write(s[:a] + new + s[b:]); print('swap ok', gid, b - a, '->', len(new))
