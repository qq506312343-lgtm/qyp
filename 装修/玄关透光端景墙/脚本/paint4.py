# 透光石图案 v3（参考户主喜欢的 ChatGPT 图）：白玉晶粒底 + 右上到左下的黑灰水墨纹 + 右下金黄色透光区 + 顶部零星透光晶粒
# v3 通宽版：石材从左边门口一直做到右边柱子，三块对画；输出 albedo3.png、emit3.png，1 px ≈ 1 mm（3540×3070）
import numpy as np, cv2
W,H=3540,3070
rng=np.random.default_rng(5)
def noise(scale,octaves=5,seed=0):
    r=np.random.default_rng(seed); acc=np.zeros((H,W),np.float32); amp=1; tot=0
    for o in range(octaves):
        s=max(2,int(scale/(2**o)))
        g=r.random((H//s+2,W//s+2)).astype(np.float32)
        acc+=amp*cv2.resize(g,(W,H),interpolation=cv2.INTER_CUBIC); tot+=amp; amp*=0.55
    a=acc/tot; return (a-a.min())/(a.max()-a.min())
def ss(e0,e1,x): t=np.clip((x-e0)/(e1-e0),0,1); return t*t*(3-2*t)
yy,xx=np.mgrid[0:H,0:W].astype(np.float32); v=yy/H; u=xx/W; U=xx/H   # U：按高度归一的横坐标，晶粒和墨带不会被横向拉宽
# 扭曲坐标，让晶粒边不那么规则
wx=(noise(260,4,91)-0.5)*90; wy=(noise(260,4,92)-0.5)*90
def cells(n,seed):
    r=np.random.default_rng(seed)
    img=np.ones((H,W),np.uint8)
    px=r.integers(0,W,n); py=r.integers(0,H,n); img[py,px]=0
    _,lab=cv2.distanceTransformWithLabels(img,cv2.DIST_L2,5,labelType=cv2.DIST_LABEL_PIXEL)
    mx=np.clip(xx+wx,0,W-1).astype(np.int32); my=np.clip(yy+wy,0,H-1).astype(np.int32)
    lab=lab[my,mx]
    val=r.random(lab.max()+1).astype(np.float32)
    cid=val[lab]
    e=np.zeros((H,W),np.float32)
    e[:,1:]+= (lab[:,1:]!=lab[:,:-1]); e[1:,:]+= (lab[1:,:]!=lab[:-1,:])
    e=cv2.GaussianBlur(np.clip(e,0,1),(0,0),1.1)
    return cid,np.clip(e*1.6,0,1)
cA,eA=cells(4180,1)      # 中等晶粒（约 50mm）
cB,eB=cells(25700,2)     # 小晶粒（约 20mm）
cC,eC=cells(680,3)       # 大块（约 120mm）
n1=noise(600,5,11); nf=noise(30,3,12)
# ---------- 水墨：右上 → 左下的斜带，加左上、左下零星墨点 ----------
ax,ay,bx,by=1.07,0.10,0.46,0.80
dx,dy=bx-ax,by-ay; L=(dx*dx+dy*dy)**0.5
d=((U-ax)*dy-(v-ay)*dx)/L*1.0+(noise(700,3,77)-0.5)*0.22+(noise(160,3,78)-0.5)*0.06
t=((U-ax)*dx+(v-ay)*dy)/(L*L)
band=np.exp(-(d/(0.12+0.08*np.clip(1-t,0,1)))**2)*ss(-0.05,0.08,t)*(1-ss(0.85,1.05,t))*(1.0-0.45*ss(0.45,0.9,t))
band=np.maximum(band, 0.55*np.exp(-(((U-0.20)/0.13)**2+((v-0.20)/0.10)**2)))   # 左上一小团
band=np.maximum(band, 0.45*np.exp(-(((U-0.08)/0.06)**2+((v-0.55)/0.16)**2)))   # 左边靠门一缕淡墨
band=np.maximum(band, 0.62*np.exp(-(((U-0.78)/0.08)**2+((v-0.28)/0.05)**2)))   # 墨带分叉
band=np.maximum(band, 0.70*np.exp(-(((U-0.22)/0.10)**2+((v-0.84)/0.06)**2)))   # 左下一小团
inkn=noise(380,6,31)
pr=band*(0.55+0.6*inkn)
ink=(cB<pr*0.85).astype(np.float32)*ss(0.25,0.55,pr)        # 小晶粒被"染黑"，形成碎花状墨迹
ink=np.maximum(ink,(cA<pr*0.35).astype(np.float32)*ss(0.40,0.65,pr))
ink=cv2.GaussianBlur(ink,(0,0),1.6)
ink=np.clip(ink*(0.7+0.5*nf),0,1)
dark=ink*ss(0.55,0.85,pr+0.30*(noise(120,3,35)-0.5))
wash=band*ss(0.35,0.75,inkn)*0.55
grey=np.clip(ink-dark,0,1)
# ---------- 透光区：右下大片，边缘沿晶粒走；顶部零星发光晶粒 ----------
gn=noise(520,6,41)
gp=(u*0.80+v*0.95)-1.40+gn*0.40
glow=ss(-0.04,0.06,gp+0.10*(cA-0.5))                        # 边缘按晶粒参差
glow=np.maximum(glow, ss(0.90,0.98,v)*ss(0.35,0.55,gn+0.2*(cA-0.5))*ss(0.45,0.75,u))
spark=((cB>0.958)|((cA>0.975)&(nf>0.5))).astype(np.float32)*ss(0.50,0.05,v)*ss(0.38,0.60,noise(300,4,53))
spark=cv2.GaussianBlur(spark,(0,0),2.0)
glow=np.clip(glow+spark*0.95,0,1)*(1-dark*0.9)
# ---------- 关灯颜色（albedo） ----------
w0=np.array([242,234,216],np.float32)
base=w0*(0.93+0.07*cA[...,None])*(0.96+0.04*cB[...,None])*(0.97+0.03*n1[...,None])
base=base*(1-eB[...,None]*0.05)
base=base*(1-eA[...,None]*0.12)
base=base*(1-eC[...,None]*0.10)*(0.9+0.1*cC[...,None])
alb=base*(1-wash[...,None]*0.35)+np.array([150,148,144])*wash[...,None]*0.35
alb=alb*(1-grey[...,None]*0.80)+np.array([112,110,106])*grey[...,None]*0.80
alb=alb*(1-dark[...,None])+np.array([22,22,23])*dark[...,None]
alb=alb*(1-glow[...,None]*0.65)+np.array([214,146,34])*glow[...,None]*0.80
speck=((cB<0.014)&(noise(500,3,61)>0.55)).astype(np.float32)*ss(0.95,0.6,v)
speck=cv2.GaussianBlur(speck,(0,0),1.3)
goldsp=((cB>0.978)&(cB<0.99)).astype(np.float32); goldsp=cv2.GaussianBlur(goldsp,(0,0),1.3)
alb=alb*(1-goldsp[...,None]*0.7)+np.array([176,128,62])*goldsp[...,None]*0.7
alb=alb*(1-speck[...,None]*0.9)+np.array([30,30,30])*speck[...,None]*0.9
crack=np.clip(eA+eC,0,1)*glow
alb=alb*(1-crack[...,None]*0.45)+np.array([170,110,40])*crack[...,None]*0.45
alb=np.clip(alb,0,255).astype(np.uint8)
cv2.imwrite('albedo3.png',cv2.cvtColor(alb,cv2.COLOR_RGB2BGR))
# ---------- 背光（emit） ----------
T=(0.20+0.06*cA+0.03*n1)*(1-eA*0.5)*(1-eB*0.25)
T=T*(1-wash*0.4)*(1-grey*0.75)*(1-dark*0.97)*(1-speck*0.9)
T=T+glow*(0.85+0.15*cA)*(1-crack*0.55)
T=np.clip(T,0,1)
cw=np.array([1.0,0.93,0.80]); cg=np.array([1.0,0.75,0.24])
gm=np.clip(glow*1.2,0,1)[...,None]
emit=T[...,None]*(cw*(1-gm)+cg*gm)
emit=np.clip(emit*255,0,255).astype(np.uint8)
cv2.imwrite('emit3.png',cv2.cvtColor(emit,cv2.COLOR_RGB2BGR))
# 预览：近似"开灯 + 白天"的样子
lit=alb.astype(np.float32)*0.62+emit.astype(np.float32)*np.array([0.9,0.8,0.7])
m=lit.max(); lit=np.clip(lit*(255/max(m,255)),0,255).astype(np.uint8)
cv2.imwrite('lit3_preview.jpg',cv2.cvtColor(cv2.resize(lit,(886,768),interpolation=cv2.INTER_AREA),cv2.COLOR_RGB2BGR))
cv2.imwrite('alb3_preview.jpg',cv2.cvtColor(cv2.resize(alb,(886,768),interpolation=cv2.INTER_AREA),cv2.COLOR_RGB2BGR))
print('ok ink',round(float(ink.mean()),3),'dark',round(float(dark.mean()),3),'glow',round(float(glow.mean()),3))
