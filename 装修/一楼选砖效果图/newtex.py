import cv2, numpy as np
U='/root/.claude/uploads/2b7c28ca-6615-5a56-bad0-a1cfb2e2d4a3/'
SRC={'a':('349196e6-image.jpg',[(69,312),(875,284),(893,1770),(197,1806)]),
     'b':('606fcd22-image.jpg',[(128,380),(918,366),(894,1843),(203,1853)])}
for n,(f,c) in SRC.items():
    im=cv2.imread(U+f).astype(np.float32)/255
    c=np.float32(c); ins=6
    ctr=c.mean(0); c2=c+np.sign(ctr-c)*ins
    M=cv2.getPerspectiveTransform(c2,np.float32([(0,0),(900,0),(900,1800),(0,1800)]))
    t=cv2.warpPerspective(im,M,(900,1800),flags=cv2.INTER_CUBIC)
    g=cv2.cvtColor(t,cv2.COLOR_BGR2GRAY)
    base=cv2.medianBlur((g*255).astype(np.uint8),41).astype(np.float32)/255
    hl=((g-base)>0.07).astype(np.uint8)
    if n=='a':   # 顶部灯箱的大块反光
        hl[0:420,:]|=((g[0:420]-np.median(g))>0.06).astype(np.uint8)
    hl=cv2.dilate(hl,np.ones((9,9),np.uint8))
    cv2.imwrite(f'newtile/{n}_mask.png',hl*255)
    t8=(np.clip(t,0,1)*255).astype(np.uint8)
    if n=='a':
        # 大反光区用下方同宽的纹理带替换，再对剩余小亮点做修补
        t8[0:430]=t8[430:860][::-1]; hl[0:430]=0
        g2=cv2.cvtColor(t8.astype(np.float32)/255,cv2.COLOR_BGR2GRAY); b2=cv2.medianBlur(t8[...,1],41).astype(np.float32)/255
        hl=np.maximum(hl,cv2.dilate(((g2-b2)>0.07).astype(np.uint8),np.ones((9,9),np.uint8)))
    if n=='b':
        t8[0:310,0:125]=t8[0:310,125:250][:,::-1]; hl[0:310,0:125]=0
    t8[-25:]=t8[-50:-25][::-1]
    g3=cv2.cvtColor(t8,cv2.COLOR_BGR2GRAY).astype(np.float32); b3=cv2.GaussianBlur(g3,(0,0),25)
    hl=np.maximum(hl,cv2.dilate(((g3-b3)>12).astype(np.uint8),np.ones((7,7),np.uint8)))
    t8=cv2.inpaint(t8,hl,7,cv2.INPAINT_TELEA)
    t=t8.astype(np.float32)/255
    low=cv2.GaussianBlur(t,(0,0),200); t=t/np.maximum(low,1e-3)*t.reshape(-1,3).mean(0)*{'a':1.14,'b':1.31}[n]
    # 去掉竖向/横向的反光条纹：列均值、行均值的中频成分
    for ax in (0,1):
        prof=t.mean(axis=ax,keepdims=True)
        sm=cv2.GaussianBlur(prof,(0,0),sigmaX=60 if ax==0 else 1,sigmaY=1 if ax==0 else 60)
        t=t-(prof-sm)
    cv2.imwrite(f'newtile/{n}_tex.png',(np.clip(t,0,1)*255).astype(np.uint8)); print(n,(t.reshape(-1,3).mean(0)*255).round(1))

for n,name in (('a','norm'),('b','verreal')):
    tex=cv2.imread(f'newtile/{n}_tex.png').astype(np.float32)/255
    vars_=[tex,tex[::-1,::-1],tex[:,::-1],tex[::-1,:]]
    J=2; W,H=2*(900+J),2*(1800+J); grout=tex.reshape(-1,3).mean(0)*0.82
    img=np.ones((H,W,3),np.float32)*grout; k=0
    for i in range(2):
        for j in range(2):
            img[j*(1800+J):j*(1800+J)+1800,i*(900+J):i*(900+J)+900]=vars_[k]; k+=1
    cv2.imwrite(f'floor_{name}_900x1800.png',(np.clip(img,0,1)*255).astype(np.uint8))
