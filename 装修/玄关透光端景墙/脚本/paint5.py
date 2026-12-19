# 透光石图案 v4（参考户主发的第二张图）：整面温暖发光的白玉/蜂蜜色晶簇底，黑灰枝状脉络从左上斜到中右，下部更亮更琥珀
# 石材从隐形门门套做到右侧柱子：两块 1580×3070 对画；输出 albedo4.png、emit4.png（1 px ≈ 1 mm）
import numpy as np, cv2
W,H=3160,3070
def noise(scale,octaves=5,seed=0):
    r=np.random.default_rng(seed); acc=np.zeros((H,W),np.float32); amp=1; tot=0
    for o in range(octaves):
        s=max(2,int(scale/(2**o)))
        g=r.random((H//s+2,W//s+2)).astype(np.float32)
        acc+=amp*cv2.resize(g,(W,H),interpolation=cv2.INTER_CUBIC); tot+=amp; amp*=0.55
    a=acc/tot; return (a-a.min())/(a.max()-a.min())
def ss(e0,e1,x): t=np.clip((x-e0)/(e1-e0),0,1); return t*t*(3-2*t)
yy,xx=np.mgrid[0:H,0:W].astype(np.float32); v=yy/H; u=xx/W; U=xx/H
wx=(noise(260,4,91)-0.5)*110; wy=(noise(260,4,92)-0.5)*110
def cells(n,seed,blur=1.1):
    r=np.random.default_rng(seed)
    img=np.ones((H,W),np.uint8)
    px=r.integers(0,W,n); py=r.integers(0,H,n); img[py,px]=0
    dist,lab=cv2.distanceTransformWithLabels(img,cv2.DIST_L2,5,labelType=cv2.DIST_LABEL_PIXEL)
    mx=np.clip(xx+wx,0,W-1).astype(np.int32); my=np.clip(yy+wy,0,H-1).astype(np.int32)
    lab=lab[my,mx]; dist=dist[my,mx]
    val=r.random(lab.max()+1).astype(np.float32); cid=val[lab]
    e=np.zeros((H,W),np.float32)
    e[:,1:]+= (lab[:,1:]!=lab[:,:-1]); e[1:,:]+= (lab[1:,:]!=lab[:-1,:])
    e=np.clip(e,0,1)
    return cid,cv2.GaussianBlur(e,(0,0),blur),e,dist
cA,eA,eA0,dA=cells(3700,1)       # 晶簇（约 50mm）
cB,eB,_,_=cells(23000,2)         # 小晶粒（约 20mm）
cC,eC,eC0,_=cells(600,3,1.4)     # 大块（约 120mm），裂纹和脉络沿它走
n1=noise(600,5,11); nf=noise(30,3,12)
# 晶簇"鼓起来"的感觉：每个晶簇中心亮、边缘暗（背光下像花椰菜/冰糖）
soft=cv2.GaussianBlur(eA0,(0,0),11.0); soft=soft/soft.max()
dome=1-np.clip(soft*1.6,0,1)
# ---------- 黑灰脉络：几条带子的并集，带子里沿晶簇边和大块边画枝状线，再填一些小晶粒 ----------
def stroke(pts,wid,strength,seed):
    acc=np.zeros((H,W),np.float32)
    nn=(noise(500,3,seed)-0.5)*0.10
    for (x0,y0),(x1,y1) in zip(pts[:-1],pts[1:]):
        dx,dy=x1-x0,y1-y0; L2=dx*dx+dy*dy
        t=np.clip(((U-x0)*dx+(v-y0)*dy)/L2,0,1)
        px=x0+t*dx; py=y0+t*dy
        d=np.sqrt((U-px)**2+(v-py)**2)+nn
        acc=np.maximum(acc,np.exp(-(d/wid)**2))
    return acc*strength
band_dark=np.maximum(stroke([(1.02,0.20),(0.86,0.30),(0.70,0.38),(0.58,0.46)],0.075,1.0,201),
                     stroke([(0.78,0.30),(0.70,0.18),(0.62,0.12)],0.045,0.8,202))
band_grey=np.maximum.reduce([stroke([(0.00,0.36),(0.18,0.30),(0.34,0.36),(0.50,0.44),(0.58,0.46)],0.07,1.0,203),
                             stroke([(0.58,0.46),(0.46,0.58),(0.34,0.66),(0.22,0.74)],0.065,1.0,204),
                             stroke([(0.12,0.60),(0.06,0.80),(0.02,0.92)],0.05,0.8,205),
                             stroke([(0.40,0.14),(0.30,0.22),(0.22,0.20)],0.045,0.75,206),
                             stroke([(0.86,0.30),(0.92,0.52),(0.98,0.66)],0.045,0.8,207)])
band=np.maximum(band_dark,band_grey)
inkn=noise(380,6,31)
pr=band*(0.55+0.6*inkn)
vein=np.clip(eA0*1.0+eC0*1.0,0,1); vein=cv2.GaussianBlur(vein,(0,0),1.4)*1.6
lines=np.clip(vein*ss(0.15,0.55,pr),0,1)                           # 枝状细线
fill=((cB<pr*0.42).astype(np.float32)*ss(0.40,0.80,pr)); fill=cv2.GaussianBlur(fill,(0,0),1.6)
ink=np.clip(np.maximum(lines,fill*0.9),0,1)
darkness=ss(0.15,0.65,band_dark/np.maximum(band,1e-3)*band)        # 右中偏黑，其他偏灰
wash=band*ss(0.30,0.70,inkn)*0.50
# ---------- 背光：整面发光；上部偏奶白，下部琥珀；下部大块裂纹 ----------
gn=noise(520,6,41)
amber=np.clip(ss(0.35,0.95,v+0.18*(gn-0.5))*0.85+0.35*ss(0.55,0.85,gn)*ss(0.25,0.6,v),0,1)
spark=((cB>0.962)&(nf>0.45)).astype(np.float32)*ss(0.55,0.05,v); spark=cv2.GaussianBlur(spark,(0,0),2.0)
crack=cv2.GaussianBlur(eC0,(0,0),1.0)*2.0*ss(0.45,0.85,v)
# ---------- 关灯颜色 ----------
w0=np.array([238,230,212],np.float32)
base=w0*(0.94+0.06*cA[...,None])*(0.97+0.03*cB[...,None])*(0.97+0.03*n1[...,None])*(0.96+0.04*dome[...,None])
base=base*(1-eB[...,None]*0.02)*(1-eA[...,None]*0.04)
alb=base*(1-amber[...,None]*0.30)+np.array([222,170,96])*amber[...,None]*0.30
alb=alb*(1-wash[...,None]*0.30)+np.array([150,148,144])*wash[...,None]*0.30
inkc=np.array([120,118,114])*(1-darkness[...,None])+np.array([24,24,25])*darkness[...,None]
alb=alb*(1-ink[...,None]*0.85)+inkc*ink[...,None]*0.85
alb=alb*(1-np.clip(crack,0,1)[...,None]*0.25)+np.array([160,110,50])*np.clip(crack,0,1)[...,None]*0.25
alb=np.clip(alb,0,255).astype(np.uint8)
cv2.imwrite('albedo4.png',cv2.cvtColor(alb,cv2.COLOR_RGB2BGR))
# ---------- 背光强度和颜色 ----------
T=(0.50+0.14*cA+0.06*n1)*(0.72+0.28*dome)*(1-eB*0.06)
T=T*(0.80+0.45*amber)+spark*0.35
T=T*(1-wash*0.45)*(1-ink*(0.55+0.43*darkness))*(1-np.clip(crack,0,1)*0.45)
T=np.clip(T,0,1)
cw=np.array([1.0,0.90,0.70]); cg=np.array([1.0,0.70,0.24])
am=np.clip(amber*1.1,0,1)[...,None]
emit=T[...,None]*(cw*(1-am)+cg*am)
emit=np.clip(emit*255,0,255).astype(np.uint8)
cv2.imwrite('emit4.png',cv2.cvtColor(emit,cv2.COLOR_RGB2BGR))
lit=alb.astype(np.float32)*0.35+emit.astype(np.float32)*1.0
lit=np.clip(lit*(255/max(lit.max(),255)),0,255).astype(np.uint8)
cv2.imwrite('lit4_preview.jpg',cv2.cvtColor(cv2.resize(lit,(790,768),interpolation=cv2.INTER_AREA),cv2.COLOR_RGB2BGR))
cv2.imwrite('alb4_preview.jpg',cv2.cvtColor(cv2.resize(alb,(790,768),interpolation=cv2.INTER_AREA),cv2.COLOR_RGB2BGR))
print('ok ink',round(float(ink.mean()),3),'amber',round(float(amber.mean()),3),'T',round(float(T.mean()),3))
