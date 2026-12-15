# v46 파일들을 index에 넣을 한 덩어리(darts.js)로 — rebuild.sh에서 씀
import os
os.chdir(os.path.dirname(os.path.abspath(__file__)))
FILES=['darts_data.js','darts_art.js','darts_css.js','darts_game.js']
def body():
    b=''.join(open(f,encoding='utf-8').read()+'\n' for f in FILES)
    for m in ['DA_DATA']: b=b.replace("if (typeof module !== 'undefined') module.exports = %s;\n"%m,"")
    return b
if __name__=='__main__':
    b=body(); open('darts.js','w',encoding='utf-8').write(b); print('darts.js', len(b))
