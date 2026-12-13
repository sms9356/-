import numpy as np
from PIL import Image
from PIL import ImageDraw
def mode_ds(a, W, H, K=36):
    im=Image.fromarray(a,'RGBA'); h,w=a.shape[:2]; op=a[...,3]>128
    q=np.array(im.convert('RGB').quantize(K,method=Image.MEDIANCUT,dither=Image.NONE).convert('RGB'))
    out=np.zeros((H,W,4),np.uint8)
    for y in range(H):
        for x in range(W):
            y0=int(y*h/H); y1=max(y0+1,int((y+1)*h/H)); x0=int(x*w/W); x1=max(x0+1,int((x+1)*w/W))
            m=op[y0:y1,x0:x1]
            if m.mean()<.45: continue
            cols=q[y0:y1,x0:x1][m].reshape(-1,3); keys=cols[:,0].astype(int)<<16|cols[:,1].astype(int)<<8|cols[:,2]
            u,c=np.unique(keys,return_counts=True); k=u[c.argmax()]; out[y,x]=[k>>16&255,k>>8&255,k&255,255]
    return out
res={}
for k in ['idle','smug','shock','sus','angry','down']:
    a=np.array(Image.open('boss_src/%s.png'%k).convert('RGBA'))
    m=Image.fromarray(np.where(a[...,3]>40,255,0).astype(np.uint8)).convert('L'); ImageDraw.floodfill(m,(120,200),128); keep=np.array(m)==128
    a[~keep]=0
    res[k]=mode_ds(a,36,36)
np.save('boss_heads.npy',np.stack([res[k] for k in ['idle','smug','shock','sus','angry','down']]))
s=Image.new('RGBA',(6*38,36),(70,70,80,255))
for i,k in enumerate(['idle','smug','shock','sus','angry','down']): s.alpha_composite(Image.fromarray(res[k]),(i*38,0))
s.resize((s.width*5,s.height*5),Image.NEAREST).save('pv_bh.png')
