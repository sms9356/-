# 패치노트 추가 + 버전 올리기
#   리마스터: python build/tools/add_note.py <새 버전> <날짜 2026.12.23> --remaster "업무 · 업무 · 업무"   → 맨 위 「업무 리마스터 모음」 한 칸의 버전 · 날짜 · "최근:" 줄만 바꿈(새 칸을 만들지 않음)
#   그 밖:    python build/tools/add_note.py <새 버전> <날짜> <제목> <한 줄> [둘째 줄]
# 사용자: "패치노트도 조금 축약해서 리마스터는 모아서 하나로해줘" · "패치노트도 요약해서 해줘 너무 길어"
import io, sys, os, json
RM = '업무 리마스터 모음'; ver, date, a3, rest = sys.argv[1], sys.argv[2], sys.argv[3], sys.argv[4:]
p = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'index.html'); s = io.open(p, encoding='utf-8', newline='').read()
tag = '<script type="application/json" id="patch-data">'; assert s.count(tag) == 1; a = s.index('{', s.index(tag)); d, n = json.JSONDecoder().raw_decode(s[a:]); old = d['ver']; assert old != ver
if a3 == '--remaster':
    assert len(rest) == 1 and len(rest[0]) <= 60; e = next(x for x in d['notes'] if x['t'] == RM); d['notes'].remove(e); e['v'], e['d'] = ver, date; e['n'][0] = '최근: ' + rest[0]; assert len(e['n']) <= 3
else:
    assert 1 <= len(rest) <= 2; e = {'v': ver, 'd': date, 't': a3, 'n': rest}
d['notes'].insert(0, e); d['ver'] = ver
nl = '\r\n' if '\r\n' in s[a:a + n] else '\n'; s = s[:a] + json.dumps(d, ensure_ascii=False, indent=1).replace('\n', nl) + s[a + n:]
c = '<p class="t-credit">ver %s · ' % old; assert s.count(c) == 1; s = s.replace(c, '<p class="t-credit">ver %s · ' % ver)
io.open(p, 'w', encoding='utf-8', newline='').write(s); print('note ok', old, '->', ver, len(d['notes']))
