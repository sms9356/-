# v47 파일들을 index에 넣을 한 덩어리(dinner.js)로 — rebuild.sh에서 씀
import os
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'src'))   # 저장소에서는 src/ 파일을 합침
FILES=['dinner_faces.js','dinner_data.js','dinner_art.js','dinner_css.js','dinner_game.js']
def body():
    b=''.join(open(f,encoding='utf-8').read()+'\n' for f in FILES)
    b=b.replace("  if (typeof module !== 'undefined') module.exports = api;\n","")
    assert 'module.exports' not in b
    return b
if __name__=='__main__':
    b=body(); open('dinner.js','w',encoding='utf-8').write(b); print('dinner.js', len(b))
