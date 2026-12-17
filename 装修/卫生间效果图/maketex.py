# 3楼卫（按瓷砖店排版图）墙地砖贴图：600x1200 维罗纳灰，2 mm 缝，1 px = 1 mm
import random
from PIL import Image, ImageEnhance
import numpy as np
random.seed(7)
src=Image.open('newtile/b_tex.png').convert('RGB').resize((1800,3600),Image.LANCZOS)
SW,SH=src.size
SAFE_W=int(SW*0.88)          # 右边一条有拍照反光，不用
GROUT=(204,202,197)
def piece(w,h,horiz=False):
    tw,th=(h,w) if horiz else (w,h)          # 横贴的砖先竖着切再转 90°
    x=random.randint(0,SAFE_W-tw); y=random.randint(0,SH-th)
    p=src.crop((x,y,x+tw,y+th))
    if random.random()<0.5: p=p.rotate(180)
    if horiz: p=p.rotate(90,expand=True)
    return ImageEnhance.Brightness(p).enhance(random.uniform(0.975,1.025))
def surface(name,W,H,cols,rows,holes=(),horiz=False):
    """cols/rows: 每块的 (起点mm, 宽mm)；holes: (x0,x1,y0,y1) 从左下算，不贴"""
    im=Image.new('RGB',(W,H),GROUT); mk=Image.new('L',(W,H),255)
    for (cx,cw) in cols:
        for (ry,rh) in rows:
            p=piece(cw,rh,horiz)
            im.paste(p,(cx,H-ry-rh)); mk.paste(0,(cx,H-ry-rh,cx+cw,H-ry))
    im.save(f'bath/{name}.png'); mk.save(f'bath/{name}_mask.png'); print(name,W,H)
def seq(ws,start=0,j=2):
    out=[]; c=start
    for w in ws: out.append((c,w)); c+=w+j
    return out
R2=seq([1200,1198])                       # 两排 1200，顶上 2.40 m 吊顶
# 南墙（窗墙）从西往东
surface('wall_S',3415,2400,
        seq([298,375,342,342,595,347,347,455,298][:2])+[(677,342),(1021,342),(1365,595),(1962,347),(2311,347),(2660,455),(3117,298)],R2)
# 东墙、西墙：从南往北 536 / 600 / 600（跟地砖对缝）
surface('wall_E',1740,2400,seq([536,600,600]),R2)
surface('wall_W',1740,2400,seq([536,600,600]),R2)
# 北墙（门墙）从西往东
surface('wall_N',3415,2400,seq([101,600,600])+seq([101,600,598],2112),R2)
# 地面：从西往东 1011/1200/1200，从南往北 536/600/600，砖横贴
surface('floor',3415,1740,seq([1011,1200,1200]),seq([536,600,600]),horiz=True)
# 窗内框长条
surface('reveal',1200,1200,[(0,1200)],seq([100]*11,0,2)[:11])
