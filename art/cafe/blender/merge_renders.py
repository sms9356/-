# render2/3/4(병렬 렌더) 결과를 render/ 로 합침 — 지정한 접두사·ID만
import json, os, shutil, sys
D = os.path.dirname(os.path.abspath(__file__)); R = os.path.join(D, 'render'); mp = os.path.join(R, 'meta.json')
meta = json.load(open(mp))
for spec in sys.argv[1:]:          # 예: render2:F  render3:E  render4:R008,R010,M005
    src, want = spec.split(':'); want = want.split(','); sm = json.load(open(os.path.join(D, src, 'meta.json')))
    n = 0
    for fid, modes in sm.items():
        if not any(fid == w or (len(w) == 1 and fid[0] == w) for w in want): continue
        for mode, m in modes.items():
            shutil.copy(os.path.join(D, src, mode, fid + '.png'), os.path.join(R, mode, fid + '.png')); meta.setdefault(fid, {})[mode] = m; n += 1
    print(src, n)
json.dump(meta, open(mp, 'w'), indent=0)
print('foods with 3 modes:', sum(1 for v in meta.values() if len(v) == 3))
