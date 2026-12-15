# captcha/CREDITS.md: 사진 출처(제목 · 작가 · 라이선스 · 원본 주소) + Poly Haven CC0 자료
import json, os, collections, re, urllib.parse
def dec(x):
  if not x: return x
  x = re.sub(r'%u([0-9a-fA-F]{4})', lambda m: chr(int(m.group(1), 16)), x)
  return urllib.parse.unquote(x)
D = json.load(open('cap_data.json', encoding='utf-8')); C = D['_credits']; R = r'C:\Users\sms93\bujang-toegun\captcha'
used = set()
for t in 'AC':
  for lst in D[t]['img'].values(): used |= set(lst)
for t in 'BDE':
  for s in D[t]['sets']: used.add(s['f'])
L = ['# 보안 인증(captcha) 사진 · 렌더 출처', '',
     '「부장님, 퇴근하겠습니다」의 보안 인증 미니게임에 쓰는 그림입니다. 사진은 모두 CC0 또는 퍼블릭 도메인(Public Domain Mark)이며 Openverse에서 찾았습니다.',
     '3D 장면 · 모델은 Poly Haven(CC0)의 HDRI와 모델을 Blender 5.3으로 렌더했습니다. 사진은 정사각형으로 자르고 크기를 줄여 WebP로 저장했습니다.', '',
     '## 사진 (a/ 물체 · c/ 동물)', '', '| 파일 | 제목 | 작가 | 라이선스 | 원본 |', '|---|---|---|---|---|']
for k in sorted(x for x in C if x[:2] in ('a/', 'c/') and x in used):
  m = C[k]; lic = (m.get('license') or '').upper() + (' ' + m['license_version'] if m.get('license_version') else '')
  t = dec(m.get('title') or '').replace('|', '/'); L.append(f"| {k} | {t} | {dec(m.get('creator')) or '-'} | {lic} | {m.get('landing') or ''} |")
ph = collections.defaultdict(set)
for k in sorted(C):
  m = C[k]
  if k not in used or 'polyhaven' not in m: continue
  ph['HDRI' if m.get('kind') == 'hdri' else '모델'].add(m['polyhaven'])
  for x in m.get('models', []): ph['모델'].add(x)
L += ['', '## Poly Haven (CC0 1.0) — https://polyhaven.com', '']
for k in ('HDRI', '모델'): L.append(f"- {k}: " + ', '.join(sorted(ph[k])))
L += ['', '- b/ 한 장 사진 16칸: Poly Haven 거리 HDRI 위에 Poly Haven 모델을 배치해 렌더(정답 칸은 렌더 마스크로 계산)',
      '- d/ 퍼즐: Poly Haven HDRI를 원근 화면으로 렌더', '- e/ 회전: Poly Haven 모델 스튜디오 렌더(일부 문제는 a/ · c/ 사진을 그대로 회전)', '']
open(os.path.join(R, 'CREDITS.md'), 'w', encoding='utf-8').write('\n'.join(L)); print(len(L), 'lines', len(used), 'files')
# 쓰지 않는 파일 확인
allf = {os.path.relpath(os.path.join(dp, f), R).replace('\\', '/') for dp, _, fs in os.walk(R) for f in fs if f.endswith('.webp')}
print('unused files', sorted(allf - used)[:10], 'missing', sorted(used - allf)[:10])
