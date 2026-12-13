from PIL import Image, ImageDraw
import numpy as np
S='C:/Users/sms93/bujang-toegun/art/characters/staff/'
names=['02_kimbyeongsal','03_singyu','04_mokchuri','05_lamu','06_meru','07_kimquokka','08_hanaryeon','09_itu','10_monayang']
F=6.4
def ds(n, K=40):
    im=Image.open(S+n+'.png').convert('RGBA'); w,h=im.size
    a=np.array(im); op=a[...,3]>128
    q=np.array(im.convert('RGB').quantize(K,method=Image.MEDIANCUT,dither=Image.NONE).convert('RGB'))
    W=round(w/F); H=round(h/F); out=np.zeros((H,W,4),np.uint8)
    for y in range(H):
        for x in range(W):
            y0=int(y*h/H); y1=max(y0+1,int((y+1)*h/H)); x0=int(x*w/W); x1=max(x0+1,int((x+1)*w/W))
            m=op[y0:y1,x0:x1]
            if m.mean()<.45: continue
            cols=q[y0:y1,x0:x1][m].reshape(-1,3)
            keys=cols[:,0].astype(int)<<16|cols[:,1].astype(int)<<8|cols[:,2]
            u,c=np.unique(keys,return_counts=True); k=u[c.argmax()]
            out[y,x]=[k>>16&255,k>>8&255,k&255,255]
    return out
if __name__=='__main__':
    outs=[ds(n)[:36] for n in names]
    W=sum(o.shape[1]+3 for o in outs); H=36
    s=Image.new('RGBA',(W,H),(70,70,80,255)); x=0
    for o in outs: s.alpha_composite(Image.fromarray(o,'RGBA'),(x,0)); x+=o.shape[1]+3
    s.resize((W*6,H*6),Image.NEAREST).save('ds2.png')
