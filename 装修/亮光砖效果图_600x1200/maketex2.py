# 600x1200 产品砖（整片砖面）生成卫生间墙地贴图 + 三楼地面贴图，1 px = 1 mm
import random, sys, os
from PIL import Image, ImageEnhance
NAME=sys.argv[1]; FACES=int(sys.argv[2]); GROUT=tuple(int(v) for v in sys.argv[3].split(','))
random.seed(11)
face=Image.open(f't600/{NAME}.png').convert('RGB')     # 600 x 1200
def variant():
    p=face
    if FACES>1 and random.random()<0.5: p=p.transpose(Image.FLIP_LEFT_RIGHT)   # 用镜像近似不同面
    if random.random()<0.5: p=p.rotate(180)
    return ImageEnhance.Brightness(p).enhance(random.uniform(0.985,1.015))
def piece(w,h,horiz=False):
    tw,th=(h,w) if horiz else (w,h)
    p=variant(); x=random.choice([0,600-tw]); y=random.choice([0,1200-th])
    p=p.crop((x,y,x+tw,y+th))
    return p.rotate(90,expand=True) if horiz else p
OUT=f'bath/tx_{NAME}'; os.makedirs(OUT,exist_ok=True)
def surface(name,W,H,cols,rows,horiz=False):
    im=Image.new('RGB',(W,H),GROUT); mk=Image.new('L',(W,H),255)
    for (cx,cw) in cols:
        for (ry,rh) in rows:
            im.paste(piece(cw,rh,horiz),(cx,H-ry-rh)); mk.paste(0,(cx,H-ry-rh,cx+cw,H-ry))
    im.save(f'{OUT}/{name}.png'); mk.save(f'{OUT}/{name}_mask.png')
def seq(ws,start=0,j=2):
    out=[]; c=start
    for w in ws: out.append((c,w)); c+=w+j
    return out
R2=seq([1200,1198])
surface('wall_S',3415,2400,[(0,298),(300,375),(677,342),(1021,342),(1365,595),(1962,347),(2311,347),(2660,455),(3117,298)],R2)
surface('wall_E',1740,2400,seq([536,600,600]),R2)
surface('wall_W',1740,2400,seq([536,600,600]),R2)
surface('wall_N',3415,2400,seq([101,600,600])+seq([101,600,598],2112),R2)
surface('floor',3415,1740,seq([1011,1200,1200]),seq([536,600,600]),horiz=True)
surface('reveal',1200,1200,[(0,1200)],seq([100]*11,0,2)[:11])
# 三楼地面：8 列 x 4 排，竖铺对缝，周期 4.816 x 4.808 m
im=Image.new('RGB',(4816,4808),GROUT); mk=Image.new('L',(4816,4808),255)
for c in range(8):
    for r in range(4):
        im.paste(variant(),(c*602,r*1202)); mk.paste(0,(c*602,r*1202,c*602+600,r*1202+1200))
im.save(f'floor3f_{NAME}.png'); mk.save(f'floor3f_{NAME}_mask.png'); print('ok',NAME)
