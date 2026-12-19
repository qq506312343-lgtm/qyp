# 原创水墨梅花透光岩板图案：暖灰石底 + 水墨云雾 + 墨色梅枝 + 金色梅花 + 底部琥珀色光雾
# 输出 albedo.png（不开灯时的样子）和 emit.png（背光透出来的光），1 px = 1 mm
import numpy as np, cv2, math, random, sys
W,H=2180,3130
rng=np.random.default_rng(7); random.seed(7)
def noise(scale,octaves=5,seed=0):
    r=np.random.default_rng(seed); acc=np.zeros((H,W),np.float32); amp=1; tot=0
    for o in range(octaves):
        s=max(2,int(scale/(2**o)))
        g=r.random((H//s+2,W//s+2)).astype(np.float32)
        acc+=amp*cv2.resize(g,(W,H),interpolation=cv2.INTER_CUBIC); tot+=amp; amp*=0.5
    a=acc/tot; return (a-a.min())/(a.max()-a.min())
yy,xx=np.mgrid[0:H,0:W].astype(np.float32); v=yy/H; u=xx/W
# ---- 石底 ----
n1=noise(700,5,1); n2=noise(60,3,2)
base=np.stack([200+14*(n1-0.5)+5*(n2-.5),191+13*(n1-0.5)+5*(n2-.5),176+12*(n1-0.5)+5*(n2-.5)],-1)
# ---- 水墨云雾（上半部偏灰、局部深）----
mist=noise(900,6,3); mist=np.clip((mist-0.42)*2.2,0,1)**1.4
mist*=np.clip(1.25-v*1.1,0.2,1)
# 远山：左下淡青灰山影
mount=np.zeros((H,W),np.float32)
for k,(cx,amp,base_y,wid,col) in enumerate([(0.25,0.20,0.80,0.55,0.55),(0.62,0.14,0.86,0.5,0.40)]):
    ridge=base_y-amp*np.exp(-((u-cx)/wid*2.2)**2)+0.025*(noise(300,4,10+k)[0:1,:]-0.5)
    m=(v>ridge).astype(np.float32); m=cv2.GaussianBlur(m,(0,0),18)
    m*=np.clip(1-(v-ridge)*3.0,0,1)
    mount=np.maximum(mount,m*col)
# ---- 琥珀色光雾（透光最强的部分）----
g=noise(800,6,5)
glowmask=np.clip((g-0.38)*3.0,0,1)
glowmask*=np.clip((v-0.58)*2.8,0,1)                # 下半部
glowmask=np.maximum(glowmask, np.clip((noise(500,5,6)-0.66)*4,0,1)*np.clip(1-abs(v-0.40)*3.2,0,1)*0.9)  # 中部几团
glowmask=cv2.GaussianBlur(glowmask,(0,0),6)
# 玉石纹：细小脉络
veins=noise(140,4,8); veins=np.exp(-((veins-0.5)/0.025)**2)
# ---- 梅枝 ----
ink=np.zeros((H,W),np.float32); tips=[]
def branch(x,y,ang,length,w,depth):
    n=max(3,int(length/45)); seg=length/n; pts=[(x,y)]
    for i in range(n):
        ang+=random.uniform(-0.38,0.38)+(0.25 if i%2==0 else -0.25)*random.random()
        nx=x+seg*math.cos(ang); ny=y-seg*math.sin(ang)
        wn=max(1.0,w*0.93)
        cv2.line(ink,(int(x),int(y)),(int(nx),int(ny)),1.0,max(1,int(round(w))),cv2.LINE_AA)
        if w>6: cv2.circle(ink,(int(nx),int(ny)),int(w/2),1.0,-1,cv2.LINE_AA)
        x,y,w=nx,ny,wn; pts.append((x,y))
        if depth<4 and w>2.5 and random.random()<0.20:
            branch(x,y,ang+random.choice([-1,1])*random.uniform(0.5,1.05),length*random.uniform(0.35,0.6),w*random.uniform(0.45,0.65),depth+1)
        if w<4 and random.random()<0.18: tips.append((x,y))
        if not(-200<x<W+200 and -200<y<H+200): break
    tips.append((x,y))
    if depth<5 and w>2.0:
        for s in (-1,1):
            if random.random()<0.55:
                branch(x,y,ang+s*random.uniform(0.35,0.9),length*random.uniform(0.3,0.5),w*0.55,depth+1)
    return pts
# 主干：左下进入，向右上弯
random.seed(21)
P=branch(120,3260,math.radians(72),1950,96,1)
a=P[int(len(P)*0.30)]; b=P[int(len(P)*0.55)]; c=P[int(len(P)*0.80)]
branch(a[0],a[1],math.radians(18),1500,46,1)
branch(b[0],b[1],math.radians(80),1100,30,2)
branch(c[0],c[1],math.radians(35),1000,26,2)
branch(2120,520,math.radians(200),850,20,2)   # 右上方垂下的一枝
# 飞白和墨晕
inkn=noise(30,3,11)
dry=np.clip(ink*1.35-inkn*0.55,0,1)
dry=np.maximum(dry,cv2.GaussianBlur(ink,(0,0),3)*0.35)
inkc=cv2.GaussianBlur(dry,(0,0),1.2)
# ---- 梅花 ----
flower=np.zeros((H,W),np.float32); fcenter=np.zeros((H,W),np.float32)
for (x,y) in tips:
    if random.random()>0.62: continue
    for _ in range(random.randint(1,3)):
        fx=int(x+random.gauss(0,22)); fy=int(y+random.gauss(0,22))
        if not(0<fx<W and 0<fy<H): continue
        r=random.uniform(9,18)
        for k in range(5):
            a=k*2*math.pi/5+random.random()
            cv2.circle(flower,(int(fx+r*0.62*math.cos(a)),int(fy+r*0.62*math.sin(a))),int(r*0.55),1.0,-1,cv2.LINE_AA)
        cv2.circle(fcenter,(fx,fy),max(2,int(r*0.22)),1.0,-1,cv2.LINE_AA)
flower=cv2.GaussianBlur(flower,(0,0),1.0); fcenter=cv2.GaussianBlur(fcenter,(0,0),0.8)
# 金箔碎点
gold=(np.random.default_rng(12).random((H,W))>0.99965).astype(np.float32)
gold=cv2.dilate(gold,np.ones((3,3),np.uint8)); gold*=np.clip(glowmask*1.5+mist*0.3,0,1)
# ---- 合成 albedo ----
alb=base.copy()
alb=alb*(1-mist[...,None]*0.38)+np.array([120,118,114])*mist[...,None]*0.38
alb=alb*(1-mount[...,None])+np.array([150,158,160])*mount[...,None]
amber=np.array([214,158,62]); alb=alb*(1-glowmask[...,None]*0.55)+amber*glowmask[...,None]*0.55
alb=alb*(1-veins[...,None]*0.12)+np.array([235,228,210])*veins[...,None]*0.12
alb=alb*(1-inkc[...,None])+np.array([28,26,24])*inkc[...,None]
fl=np.clip(flower-inkc*0.3,0,1)
alb=alb*(1-fl[...,None])+np.array([232,176,52])*fl[...,None]
alb=alb*(1-fcenter[...,None]*0.8)+np.array([120,60,20])*fcenter[...,None]*0.8
alb=alb*(1-gold[...,None])+np.array([210,170,90])*gold[...,None]
alb=np.clip(alb,0,255).astype(np.uint8)
cv2.imwrite('albedo.png',cv2.cvtColor(alb,cv2.COLOR_RGB2BGR))
# ---- 透光（emit）：石底少量透光，光雾最亮，墨枝挡光，梅花透金光 ----
T=0.035+0.025*n1
T=T*(1-mist*0.6)*(1-mount*0.4)
T=T+glowmask*0.95+veins*0.06*glowmask
T=T*(1-inkc*0.96)
T=np.maximum(T,fl*0.80*(1-fcenter*0.6))
T=np.clip(T,0,1)
col_stone=np.array([1.0,0.70,0.36]); col_glow=np.array([1.0,0.46,0.06])
cm=np.clip(glowmask*1.2+fl,0,1)[...,None]
emit=T[...,None]*(col_stone*(1-cm)+col_glow*cm)
emit=np.clip(emit*255,0,255).astype(np.uint8)
cv2.imwrite('emit.png',cv2.cvtColor(emit,cv2.COLOR_RGB2BGR))
# 预览：开灯后的样子
lit=np.clip(alb.astype(np.float32)*0.45+emit.astype(np.float32)*1.3,0,255).astype(np.uint8)
cv2.imwrite('lit_preview.jpg',cv2.cvtColor(cv2.resize(lit,(545,782)),cv2.COLOR_RGB2BGR))
cv2.imwrite('alb_preview.jpg',cv2.cvtColor(cv2.resize(alb,(545,782)),cv2.COLOR_RGB2BGR))
print('tips',len(tips))
