# 지부장 전신 아바타: 전신 그림의 몸 + BOSS_FACE 표정 6개의 머리(원본 화소)
from PIL import Image, ImageDraw, ImageFilter
import numpy as np
class nd:
    @staticmethod
    def sh(m,dx,dy):
        o=np.zeros_like(m); H,W=m.shape; o[max(0,dy):H+min(0,dy),max(0,dx):W+min(0,dx)]=m[max(0,-dy):H+min(0,-dy),max(0,-dx):W+min(0,-dx)]; return o
    @staticmethod
    def binary_dilation(m,iterations=1):
        for _ in range(iterations): m=m|nd.sh(m,1,0)|nd.sh(m,-1,0)|nd.sh(m,0,1)|nd.sh(m,0,-1)
        return m
    @staticmethod
    def binary_opening(m,iterations=1): return nd.binary_dilation(~nd.binary_dilation(~m,iterations),iterations)&m
    @staticmethod
    def comp(m,y,x):
        im=Image.fromarray((m*255).astype('uint8')).copy(); ImageDraw.floodfill(im,(x,y),128); return np.array(im)==128
    @staticmethod
    def binary_fill_holes(m):
        p=np.pad(m,1); return ~nd.comp(~p,0,0)[1:-1,1:-1]
N=['idle','smug','shock','sus','angry','down']
body=Image.open('body.png').convert('RGBA'); BW,BH=body.size
# 1) 몸: 옛 머리와 목을 걷어 냄(3배 확대 좌표 → 원본)
v=lambda P:[(x/3+70,y/3) for x,y in P]
cut=v([(-200,-10),(-200,480),(150,560),(235,512),(258,528),(288,536),(306,568),(340,574),(385,574),(420,566),(440,520),(445,492),(520,492),(900,470),(900,-10)])
m=Image.new('L',(BW*4,BH*4),255); ImageDraw.Draw(m).polygon([(x*4,y*4) for x,y in cut],fill=0); m=np.array(m.resize((BW,BH),Image.BOX))>127
b=np.array(body); b[...,3]=np.where(m,b[...,3],0)
keep=nd.comp(b[...,3]>40,220,195); keep=nd.binary_dilation(keep,iterations=1); b[...,3]=np.where(keep,b[...,3],0)
torso=Image.fromarray(b)
S=.94
JAW={'idle':(100,226),'smug':(100,226),'shock':(100,228),'sus':(140,226),'angry':(100,226),'down':(100,226)}
def head(n):
    f=np.array(Image.open(n+'.png').convert('RGBA')).astype(int); r,g,bl,a=[f[...,i] for i in range(4)]
    blue=(bl>r+12)&(a>60); grey=(abs(r-bl)<34)&(bl>=r-8)&(r>120)&(a>60)
    Y,X=np.mgrid[:240,:240]
    skin=(a>60)&~((blue|grey)&(Y>196))
    er=nd.binary_opening(skin,iterations=1); comp=nd.comp(er,80,130)
    comp=nd.binary_dilation(comp,iterations=1)&skin; comp=nd.binary_fill_holes(comp)
    return f,comp
# 표정마다: 턱 끝(x,y), 오른쪽 귀밑(x,y), 붙일 자리 보정(dx,dy)
G={'idle':((108,226),(180,172),0,0),'smug':((108,214),(196,172),0,3),'shock':((118,234),(184,172),0,0),'sus':((150,232),(196,160),0,0),'angry':((118,238),(196,160),0,0),'down':((108,208),(188,172),0,6)}
NK={'idle':(231,168,160),'smug':(231,168,160),'shock':(231,168,160),'sus':(229,168,163),'angry':(231,168,160),'down':(231,168,166)}
def compose(n):
    f,c=head(n); (cx,cy),(ex,ey),dx,dy=G[n]
    Y,X=np.mgrid[:240,:240]
    if n=='down': c=c&~((X<48)&(Y<128)&(X<48-0))&~((X<40)); c=nd.comp(c,130,110)
    # 어깨선 찌꺼기(가는 선) 제거: 턱 아래쪽만
    e=c&~((Y>150)&(X<=cx)|(Y>158)&(X>cx)&(X<200)|(Y>150)&(X>=190)); th=nd.binary_dilation(nd.binary_opening(c,3),2)&c; c2=e|th
    line=np.where(X<=cx,cy+4,cy+4+(ey-cy-4)*(X-cx)/(ex-cx)); line=np.where(X>ex,ey+14,line)
    over=c2&(Y<=line)
    def lay(m):
        q=f.copy(); q[...,3]=np.where(m,q[...,3],0); q=Image.fromarray(q.astype('uint8')); w=round(240*S)
        # 알파 곱한 뒤 줄이기(가장자리 번짐 방지)
        p=np.array(q).astype(float); p[...,:3]*=p[...,3:]/255; ch=[Image.fromarray(p[...,k].astype('float32')).resize((w,w),Image.LANCZOS) for k in range(4)]; p=np.stack([np.array(x) for x in ch],-1); al=np.clip(p[...,3:],0,255); p[...,:3]=np.where(al>1,p[...,:3]*255/np.maximum(al,1),0); p[...,3:]=al; return Image.fromarray(np.clip(p,0,255).astype('uint8'))
    top=np.where(over.any(1))[0][0]; OX=round(105-40*S)+dx; OY=-33+dy
    o=Image.new('RGBA',(BW,BH+20),(0,0,0,0))
    # 목: 옷깃 안쪽 모양으로만(밖으로 삐져나온 어깨 선 제거) + 얼굴 그림의 목 살색, 오른쪽 목선
    K=4; pol=[(x,y+20) for x,y in [(160,140),*([(251,112),(243,142),(229,172)] if n=='sus' else [(NK[n][0]+3,126),(NK[n][0]+1,154),(226,174)]),(221,190),(208,198),(180,199),(165,190),*([(136,176),(134,158)] if n=='down' else [(NK[n][2],172)])]]
    base=Image.new('RGBA',(BW*K,(BH+20)*K),(0,0,0,0)); d=ImageDraw.Draw(base); d.polygon([(x*K,y*K) for x,y in pol],fill=(222,158,120,255)); d.line([(x*K,y*K) for x,y in pol[1:5]],fill=(20,14,14,255),width=9)
    if n=='down': d.line([(x*K,y*K) for x,y in [pol[-1],pol[-2]]],fill=(20,14,14,255),width=9)
    o.alpha_composite(base.resize((BW,BH+20),Image.BOX))
    pm=Image.new('L',(BW,BH+20),0); ImageDraw.Draw(pm).polygon([(x-(9 if i in(1,2,3,4) else 0),y) for i,(x,y) in enumerate(pol)],fill=255)
    nk=Image.new('RGBA',o.size,(0,0,0,0)); nk.alpha_composite(lay(c&(Y<238)),(OX,OY+20)); q=np.array(nk); q[...,3]=np.minimum(q[...,3],np.array(pm)); dark=q[...,:3].sum(-1)<190; q[...,3]=np.where(dark,0,q[...,3]); o.alpha_composite(Image.fromarray(q))
    o.alpha_composite(torso,(0,20)); o.alpha_composite(lay(over),(OX,OY+20)); 
    # 남은 짧은 선 지우기
    q=np.array(o); 
    for x0,y0,x1,y1 in {'sus':[(252,140,262,160)],'down':[],'idle':[],'shock':[(246,150,256,166)]}.get(n,[]): q[y0:y1,x0:x1,3]=0
    # 반투명 찌꺼기 정리 + 외톨이 조각 제거
    a=q[...,3]; k=nd.comp(a>50,220,195); k=nd.binary_dilation(k,1); q[...,3]=np.where(k,a,0); o=Image.fromarray(q); return o
if __name__=='__main__':
    o=Image.new('RGB',(230*6*1,404),'#ffcc66')
    for i,n in enumerate(N):
        im=compose(n).crop((75,0,305,404)); im.save('full_'+n+'.png'); o.paste(im,(i*230,0),im)
    # 게임에 넣을 그림: 발 가운데 기준, 무손실 webp
    import base64,io,json; R={}
    for n in N:
        im=Image.open('full_'+n+'.png'); R[n]=im
    bb=[min(R[n].getbbox()[0] for n in N),min(R[n].getbbox()[1] for n in N),max(R[n].getbbox()[2] for n in N),max(R[n].getbbox()[3] for n in N)]; out={'w':bb[2]-bb[0],'h':bb[3]-bb[1]}
    for n in N:
        im=R[n].crop(bb); im.save('web_'+n+'.png'); q=io.BytesIO(); im.save(q,'WEBP',quality=92,alpha_quality=100,method=6); out[n]='data:image/webp;base64,'+base64.b64encode(q.getvalue()).decode(); print(n,len(out[n]))
    al=np.array(R['idle'].crop(bb))[...,3]>128; ys=[(y,np.where(al[y])[0]) for y in range(0,al.shape[0],20)]; print(out['w'],out['h'],[(y,x[0],x[-1]) for y,x in ys if len(x)])
    for y in range(270,out['h'],8):
        x=np.where(al[y])[0]; g=np.where(np.diff(x)>1)[0]; print(y,[(int(x[i]),int(x[i+1])) for i in g],int(x[0]),int(x[-1]))
    json.dump(out,open('boss_full.json','w'))
    o.save('step.png'); o.crop((0,130,1380,230)).resize((2760,200),Image.NEAREST).crop((0,0,1380,200)).save('z1.png'); z=Image.new('RGB',(1380,600)); [z.paste(o.crop((i*230+5,100,i*230+5+215,224)).resize((460,265),Image.LANCZOS),((i%3)*460,(i//3)*300)) for i in range(6)]; z.save('z.png'); t=Image.new('RGB',(600,404),'#ffcc66'); t.paste(torso,(0,0),torso); t.save('torso.png')
