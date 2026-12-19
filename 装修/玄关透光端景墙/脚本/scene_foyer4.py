# 一楼玄关 + 客厅效果图 v4（按户主第二张参考图：西墙到顶胡桃木柜 + 展示格 + 胡桃木隐形门，整面发光的白玉/蜂蜜色石纹；
# 客厅：风管机平顶 2.90、线性风口、美式吊扇、黑色真皮大沙发、大茶几；玄关两只换鞋凳）
# 原 v1：北面透光岩板端景墙（原创水墨梅花）+ 条案，900x1800 维罗纳灰亮光砖竖铺，按一层平面图尺寸
import sys, os
SRC=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','三楼效果图','scene3f.py')).read()
exec(SRC[:SRC.index('# 地砖')])
exec(SRC[SRC.index('# ---------- 几何 ----------'):SRC.index('# 地面、顶面')])
H=3.15
HL=float(A.get('hl','2.90'))   # 客餐厅平顶（包住 C 轴梁和风管机）
TILE=A.get('tile','verona'); VIEW=A.get('view','A'); PSTR=float(A.get('pstr','6.0'))
# ---- 亮光砖 ----
FL=bpy.data.materials.new('floor1f')
try: FL.use_nodes=True
except Exception: pass
nt=FL.node_tree; b=nt.nodes['Principled BSDF']
tc=nt.nodes.new('ShaderNodeTexCoord'); mp=nt.nodes.new('ShaderNodeMapping')
mp.inputs['Scale'].default_value=(1/1.804,1/3.604,1); mp.inputs['Location'].default_value=(-5.59/1.804,9.362/3.604,0)
im=nt.nodes.new('ShaderNodeTexImage'); im.image=bpy.data.images.load(os.path.join(D,f'floor_{TILE}_900x1800.png')); im.interpolation='Cubic'
nt.links.new(tc.outputs['Object'],mp.inputs['Vector']); nt.links.new(mp.outputs['Vector'],im.inputs['Vector']); nt.links.new(im.outputs['Color'],b.inputs['Base Color'])
nz=nt.nodes.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value=2.0
mr=nt.nodes.new('ShaderNodeMapRange'); mr.inputs['To Min'].default_value=0.035; mr.inputs['To Max'].default_value=0.075
nt.links.new(nz.outputs['Fac'],mr.inputs['Value']); nt.links.new(mr.outputs['Result'],b.inputs['Roughness'])
def fabric(name,col,rough=0.9,scale=400,strength=0.25):
    m=pmat(name,col,rough); nt=m.node_tree; b=nt.nodes['Principled BSDF']
    n=nt.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value=scale; n.inputs['Detail'].default_value=4
    bp=nt.nodes.new('ShaderNodeBump'); bp.inputs['Strength'].default_value=strength
    nt.links.new(n.outputs['Fac'],bp.inputs['Height']); nt.links.new(bp.outputs['Normal'],b.inputs['Normal'])
    try: b.inputs['Sheen Weight'].default_value=0.05
    except Exception: pass
    return m
SOFA=fabric('sofa',(0.50,0.47,0.42)); CUSH=fabric('cush',(0.56,0.53,0.48))
RUG=fabric('rug',(0.62,0.60,0.56),0.95,600,0.4); RUGB=fabric('rugb',(0.45,0.43,0.40),0.95,600,0.4)
PILLOW1=fabric('p1',(0.70,0.66,0.58)); PILLOW2=fabric('p2',(0.55,0.24,0.08))
POUF=fabric('pouf',(0.40,0.36,0.30),0.9,300,0.5)
TEAPOT=pmat('teapot',(0.85,0.84,0.80),0.08); CUPM=pmat('cup',(0.88,0.87,0.83),0.1)
SHADE=emismat('shade',(1.0,0.86,0.68),3.0)
# ---- 地面、顶 ----
box('floor',3.6,12.35,-0.1,11.0,-0.05,0.0,FL)
box('ceiling',3.4,12.5,-0.3,11.2,H,H+0.12,CEIL)
# ---- 墙 ----
wall_x(0.0,0.24,7.38,12.35,[(9.3,10.4,1.1,2.3)])
wall_y(12.23,0.24,0.0,10.95,[(3.8,4.6,0.9,2.4)])
wall_x(10.95,0.24,7.38,12.35,[(8.5,9.9,0.6,2.5)])
wall_y(7.48,0.20,0.0,10.95,[(5.32,9.37,0.0,2.6)],win=False)
box('ceilL',7.58,12.11,0.12,10.83,HL,H,CEIL)
# ---------------- 玄关 ----------------
EXT=pmat('ext',(0.80,0.77,0.71),0.9); DARKST=pmat('darkstone',(0.045,0.042,0.040),0.28)
PORCH=pmat('porch',(0.40,0.39,0.37),0.55); DOORM=pmat('doorbronze',(0.085,0.065,0.045),0.33,0.85)
TRIM=pmat('trim',(0.62,0.50,0.33),0.28,1.0); SHADOW=pmat('shadowgap',(0.01,0.01,0.01),0.6)
# 西墙（北段到楼梯厅，中间留通往走廊的门洞）
wall_y(3.69,0.20,0.0,9.61,[(5.18,6.05,0.0,2.40)],win=False)

# 南墙：大门洞 2000 宽 x 2450 高
box('swall',3.59,4.59,9.37,9.61,0,H,WALL); box('swall',6.59,7.58,9.37,9.61,0,H,WALL); box('swall',4.59,6.59,9.37,9.61,2.45,H,WALL)
for (x0,x1,z0,z1) in [(4.53,4.59,0,2.51),(6.59,6.65,0,2.51),(4.53,6.65,2.45,2.51)]:
    box('ijamb',x0,x1,9.33,9.37,z0,z1,DOORM)
# 外墙面（水包砂）+ 深色石材门套
box('ext',2.8,4.47,9.61,9.63,-0.1,3.3,EXT); box('ext',6.71,7.9,9.61,9.63,-0.1,3.3,EXT); box('ext',4.47,6.71,9.61,9.63,2.57,3.3,EXT)
for (x0,x1,z0,z1) in [(4.47,4.59,-0.02,2.57),(6.59,6.71,-0.02,2.57),(4.47,6.71,2.45,2.57)]:
    box('surround',x0,x1,9.60,9.66,z0,z1,DARKST,0.004)
box('threshold',4.59,6.59,9.37,9.62,-0.02,0.004,DARKST,0.002)
# 连廊：地面、顶（二楼阳台底板）、筒灯
box('porchfl',2.8,7.9,9.62,11.2,-0.08,-0.02,PORCH)
box('porchceil',2.8,7.9,9.63,11.2,3.30,3.42,CEIL)
box('porchbeam',2.8,7.9,11.05,11.2,3.05,3.30,EXT)
# 大门：两扇深古铜色，A 视角向内开，B 视角关着
if VIEW=='A' or A.get('door','')=='open':
    box('leafL',4.59,4.65,8.38,9.33,0.01,2.44,DOORM,0.004); box('leafR',6.53,6.59,8.38,9.33,0.01,2.44,DOORM,0.004)
    for (x,yp) in ((4.67,8.50),(6.51,8.50)): box('pull',x-0.012,x+0.012,yp-0.01,yp+0.01,0.75,1.65,TRIM)
else:
    box('leafL',4.60,5.585,9.33,9.37,0.01,2.44,DOORM,0.004); box('leafR',5.595,6.58,9.33,9.37,0.01,2.44,DOORM,0.004)
    for x in (5.50,5.68): box('pull',x-0.012,x+0.012,9.30,9.33,0.75,1.65,TRIM)
# 北墙 + 透光岩板灯箱（面板 2200 x 3070，两块对画拼接）
box('nwall',3.79,7.58,4.90,5.06,0,H,WALL)
box('lightbox',4.17,7.37,5.06,5.17,0.0,H,WALL)
PAN=bpy.data.materials.new('onyxpanel')
try: PAN.use_nodes=True
except Exception: pass
nt=PAN.node_tree; pb=nt.nodes['Principled BSDF']
ia=nt.nodes.new('ShaderNodeTexImage'); ia.image=bpy.data.images.load(os.path.join(D,'foyer','albedo4.png'))
ie=nt.nodes.new('ShaderNodeTexImage'); ie.image=bpy.data.images.load(os.path.join(D,'foyer','emit4.png'))
nt.links.new(ia.outputs['Color'],pb.inputs['Base Color']); nt.links.new(ie.outputs['Color'],pb.inputs['Emission Color'])
pb.inputs['Emission Strength'].default_value=PSTR; pb.inputs['Roughness'].default_value=0.12
try: pb.inputs['Coat Weight'].default_value=0.3; pb.inputs['Coat Roughness'].default_value=0.05
except Exception: pass
PX0,PX1,PZ0,PZ1,PY=4.19,7.35,0.05,3.12,5.18
bm=bmesh.new(); uvl=bm.loops.layers.uv.new()
vs=[bm.verts.new((PX0,Y(PY),PZ0)),bm.verts.new((PX1,Y(PY),PZ0)),bm.verts.new((PX1,Y(PY),PZ1)),bm.verts.new((PX0,Y(PY),PZ1))]
f=bm.faces.new(vs)
for lp,uv in zip(f.loops,[(0,0),(1,0),(1,1),(0,1)]): lp[uvl].uv=uv
mk('onyx',bm,PAN)
for xs in (5.77,): box('seam',xs-0.0005,xs+0.0005,5.178,5.181,PZ0,PZ1,SHADOW)
for (x0,x1,z0,z1) in [(4.17,4.19,0.03,3.15),(7.35,7.37,0.03,3.15),(4.17,7.37,3.12,3.15),(4.17,7.37,0.03,0.05)]:
    box('trim',x0,x1,5.06,5.19,z0,z1,TRIM)
box('kickgap',4.17,7.37,5.06,5.17,0.0,0.03,SHADOW)
# 西北角格栅（玄关与楼梯厅之间，胡桃木竖条，落地到顶）
WAL2=texmat('wal2','oak_veneer_01',2.0,0.7,tint=(0.40,0.26,0.16))
box('walR',7.37,7.62,4.90,5.345,0,H,WAL2,0.003)
# 楼梯厅（格栅后面）：后墙、洗手台、镜子、灯
box('backwall',3.79,7.38,-0.2,0.0,0,H,WALL)
box('sinkcab',3.80,4.40,3.45,4.75,0.12,0.84,CABW,0.003); box('sinktop',3.80,4.42,3.43,4.77,0.84,0.87,QUARTZ,0.003)
box('mirror',3.79,3.80,3.60,4.60,1.10,1.95,MIRROR)
pl=bpy.data.lights.new('hall','POINT'); pl.energy=35; pl.shadow_soft_size=0.2; pl.color=(1.0,0.88,0.72)
po=bpy.data.objects.new('hall',pl); po.location=(4.6,Y(3.6),2.8); sc.collection.objects.link(po)
# 西墙：胡桃木到顶柜（6.72–9.30）+ 开放展示格（6.12–6.72）+ 胡桃木隐形门（5.19–6.10，与柜面齐平）
GROOVE=pmat('groove',(0.03,0.025,0.02),0.8)
SS=pmat('brushedsteel',(0.62,0.60,0.57),0.30,1.0)
PANDA=bpy.data.materials.new('panda')
try: PANDA.use_nodes=True
except Exception: pass
_nt=PANDA.node_tree; _b=_nt.nodes['Principled BSDF']; _im=_nt.nodes.new('ShaderNodeTexImage'); _im.image=bpy.data.images.load(os.path.join(D,'foyer','panda.png'))
_nt.links.new(_im.outputs['Color'],_b.inputs['Base Color']); _b.inputs['Roughness'].default_value=0.12
def uvquad(name,x,y0p,y1p,z0,z1,mat):   # 竖直面（平行于 yz），朝 +x
    bm=bmesh.new(); uvl=bm.loops.layers.uv.new()
    vs=[bm.verts.new((x,Y(y1p),z0)),bm.verts.new((x,Y(y0p),z0)),bm.verts.new((x,Y(y0p),z1)),bm.verts.new((x,Y(y1p),z1))]
    f=bm.faces.new(vs)
    for lp,uv in zip(f.loops,[(0,0),(1,0),(1,1),(0,1)]): lp[uvl].uv=uv
    return mk(name,bm,mat)
CF=4.17   # 柜面
box('wcab',3.79,CF,6.72,9.30,0.08,H,WAL2,0.002)
box('wtoe',3.79,CF-0.03,6.12,9.30,0.0,0.08,SS)
for yp in (7.365,8.01,8.655):
    box('wgroove',CF-0.001,CF+0.0005,yp-0.0015,yp+0.0015,0.08,H,GROOVE)
box('wgrooveh',CF-0.001,CF+0.0005,6.72,9.30,2.10-0.0015,2.10+0.0015,GROOVE)
for yp in (7.30,7.43,7.95,8.08):   # 竖向拉槽（门缝里藏的暗拉手）
    pass
# 展示格
box('nside',3.79,CF,6.10,6.14,0.0,H,WAL2,0.002); box('nside',3.79,CF,6.70,6.72,0.08,H,WAL2,0.002)
box('ntop',3.79,CF,6.14,6.70,2.40,H,WAL2,0.002)
box('nbase',3.79,CF,6.14,6.70,0.0,0.12,SS)
uvquad('nback',3.805,6.14,6.70,0.12,2.40,PANDA)
NLED=emismat('nled',(1.0,0.86,0.66),9.0)
for z in (0.55,1.00,1.45,1.90):
    box('shelf',3.81,CF-0.02,6.14,6.70,z-0.025,z,WAL2,0.002)
    box('sled',CF-0.06,CF-0.035,6.15,6.69,z-0.029,z-0.025,NLED)
def lathe(name,x,yp,z0,prof,mat,seg=40):
    bm=bmesh.new(); rings=[]
    for (rr,zz) in prof:
        rings.append([bm.verts.new((x+rr*math.cos(2*math.pi*i/seg),Y(yp)+rr*math.sin(2*math.pi*i/seg),z0+zz)) for i in range(seg)])
    for j in range(len(rings)-1):
        for i in range(seg): bm.faces.new((rings[j][i],rings[j][(i+1)%seg],rings[j+1][(i+1)%seg],rings[j+1][i]))
    return mk(name,bm,mat,smooth=True)
ORANGE=pmat('orangeglaze',(0.78,0.22,0.03),0.18); WHITEC=pmat('whiteceramic',(0.88,0.87,0.84),0.25); DARKC=pmat('darkceramic',(0.06,0.055,0.05),0.3)
lathe('v1',3.99,6.42,1.90,[(0,0),(0.045,0),(0.06,0.05),(0.055,0.11),(0.03,0.15),(0.022,0.17),(0.028,0.18)],ORANGE)
lathe('v2',4.02,6.30,1.45,[(0,0),(0.04,0),(0.055,0.06),(0.05,0.13),(0.025,0.17),(0.018,0.19),(0.022,0.20)],DARKC)
bm=bmesh.new(); bmesh.ops.create_cone(bm,cap_ends=False,segments=48,radius1=0.08,radius2=0.08,depth=0.035)
_t=bpy.data.objects  # 白色圆环摆件
tor=bpy.ops.mesh.primitive_torus_add(major_radius=0.075,minor_radius=0.025,location=(3.99,Y(6.52),1.45+0.10),rotation=(0,math.radians(90),0))
_o=bpy.context.active_object; _o.data.materials.append(WHITEC)
for p in _o.data.polygons: p.use_smooth=True
lathe('v3',3.98,6.42,1.00,[(0,0),(0.045,0),(0.06,0.06),(0.058,0.16),(0.035,0.24),(0.02,0.27),(0.025,0.28)],WHITEC)
for i,(c,w) in enumerate(((0.20,0.040),(0.55,0.035),(0.35,0.030))):
    box('book',3.83,4.05,6.20+i*0.05,6.20+i*0.05+w,0.55,0.80,pmat(f'bk{i}',(c,c*0.9,c*0.8),0.7))
# 隐形门：门扇 + 上方木饰面到顶，与柜面齐平
box('hdoor',CF-0.04,CF,5.22,6.07,0.0,2.40,WAL2,0.002)
box('hdoorup',CF-0.04,CF,5.19,6.10,2.405,H,WAL2,0.002)
box('hdgap',CF-0.045,CF+0.0005,5.19,5.22,0.0,2.405,GROOVE); box('hdgap',CF-0.045,CF+0.0005,6.07,6.10,0.0,2.405,GROOVE)
box('hdgaph',CF-0.045,CF+0.0005,5.19,6.10,2.40,2.405,GROOVE)
box('hdhandle',CF,CF+0.025,5.995,6.02,0.80,1.70,BLACKM,0.004)
box('hdline',3.79,CF-0.04,5.19,5.20,0.0,H,WAL2)   # 门洞北侧胡桃木门套侧板
# 两只换鞋凳（胡桃木框 + 焦糖色皮面）
COG=pmat('cognac',(0.30,0.14,0.055),0.42)
for yp in (8.05,8.65):
    for (dx,dy) in ((-0.17,-0.13),(0.17,-0.13),(-0.17,0.13),(0.17,0.13)):
        box('stleg',4.62+dx-0.015,4.62+dx+0.015,yp+dy-0.015,yp+dy+0.015,0.0,0.36,WAL2)
    box('stframe',4.43,4.81,yp-0.16,yp+0.16,0.36,0.39,WAL2,0.004)
    o=box('stseat',4.44,4.80,yp-0.15,yp+0.15,0.39,0.46,COG,0.02)
# 踢脚线
for args in [(7.58,12.11,10.818,10.83),(7.58,12.11,0.12,0.132)]: box('skirt',args[0],args[1],args[2],args[3],0,0.08,SKIRT)
for args in [(12.098,12.11,0.12,10.83),(7.58,7.592,0.12,5.32),(7.58,7.592,9.37,10.83)]: box('skirt',args[0],args[1],args[2],args[3],0,0.08,SKIRT)
# 外景
box('ground',-60,80,-70,80,-0.6,-0.55,GROUND)
for (x0,x1,y0,y1,h) in [(15,23,-6,2,7),(20,30,4,12,9),(-12,-2,14,22,8),(2,10,22,30,9),(9,17,-16,-9,7),(-10,-1,-14,-6,6),(14,22,16,24,8)]:
    box('house',x0,x1,y0,y1,-0.6,h,HOUSE); box('roof',x0-0.3,x1+0.3,y0-0.3,y1+0.3,h,h+0.3,ROOF)
# ---- 厨房（北墙，镜头背后，主要为反射） ----
box('fridge',7.62,8.50,0.14,0.85,0.0,1.85,STEEL,0.01)
box('basecab',8.55,12.11,0.12,0.72,0.1,0.86,CABW,0.003); box('ktop',8.55,12.11,0.12,0.75,0.86,0.90,QUARTZ,0.003)
for (a,b_) in ((8.55,9.2),(10.5,12.11)): box('uppercab',a,b_,0.12,0.47,1.55,2.45,CABW,0.003)
# ---- 茶桌区 ----
def append(blend,filt=None):
    with bpy.data.libraries.load(os.path.join(D,'ph',blend),link=False) as (s,d): d.objects=[n for n in s.objects if (filt is None or filt(n)) and not n.startswith('wdg_')]
    root=bpy.data.objects.new('grp',None); sc.collection.objects.link(root)
    for o in d.objects:
        sc.collection.objects.link(o)
        if o.parent is None: o.parent=root
    return root
def place(name,x,yp,z=0.0,rot=0.0,s=1.0):
    r=append(f'{name}/{name}.blend'); r.location=(x,Y(yp),z); r.rotation_euler=(0,0,math.radians(rot)); r.scale=(s,s,s); return r
# ---- 玄关条案（1630 x 390 x 880）和摆件 ----
TOP=0.85
box('ctop',4.96,6.58,5.24,5.62,TOP-0.03,TOP,WAL2,0.004)
box('capron',5.01,6.53,5.27,5.59,TOP-0.09,TOP-0.03,WAL2,0.002)
def leg(x,yp):
    bm=bmesh.new(); r0,r1=0.020,0.013
    ring0=[bm.verts.new((x+dx*r0,Y(yp)+dy*r0,0.0)) for (dx,dy) in ((-1,-1),(1,-1),(1,1),(-1,1))]
    ring1=[bm.verts.new((x+dx*r1,Y(yp)+dy*r1,TOP-0.03)) for (dx,dy) in ((-1,-1),(1,-1),(1,1),(-1,1))]
    for i in range(4): bm.faces.new((ring0[i],ring0[(i+1)%4],ring1[(i+1)%4],ring1[i]))
    bm.faces.new(ring1); bm.faces.new(list(reversed(ring0)))
    mk('leg',bm,WAL2)
for (x,yp) in ((5.01,5.28),(6.53,5.28),(5.01,5.58),(6.53,5.58)): leg(x,yp)
GLAZE=pmat('glaze',(0.50,0.50,0.48),0.18)
prof=[(0.0,0.0),(0.075,0.0),(0.105,0.035),(0.128,0.11),(0.124,0.19),(0.098,0.26),(0.058,0.305),(0.045,0.33),(0.050,0.345),(0.056,0.352)]
bm=bmesh.new(); rings=[]
for (rr,zz) in prof:
    rings.append([bm.verts.new((5.55+rr*math.cos(2*math.pi*i/48),Y(5.43)+rr*math.sin(2*math.pi*i/48),TOP+zz)) for i in range(48)])
for j in range(len(rings)-1):
    for i in range(48): bm.faces.new((rings[j][i],rings[j][(i+1)%48],rings[j+1][(i+1)%48],rings[j+1][i]))
mk('vase',bm,GLAZE,smooth=True)
BR=pmat('branch',(0.20,0.13,0.08),0.7); BERRY=pmat('berry',(0.85,0.36,0.06),0.35)
def stick(p0,p1,r):
    bm=bmesh.new(); d=Vector(p1)-Vector(p0); L=d.length
    res=bmesh.ops.create_cone(bm,cap_ends=True,segments=6,radius1=r,radius2=r*0.6,depth=L)
    q=Vector((0,0,1)).rotation_difference(d.normalized())
    for vv in bm.verts: vv.co=q@vv.co+(Vector(p0)+Vector(p1))/2
    mk('br',bm,BR)
import random as _r; _r.seed(8)
M=Vector((5.55,Y(5.43),TOP+0.30))
def branch(p,dirv,L,r,depth):
    if depth==0 or L<0.05: return
    q=p+dirv*L; stick(tuple(p),tuple(q),r)
    for i in range(int(L/0.035)):
        t=_r.uniform(0.3,1.0); c=p+(q-p)*t+Vector((_r.uniform(-1,1),_r.uniform(-1,1),_r.uniform(-1,1))).normalized()*_r.uniform(0.006,0.02)
        sphere('berry',c.x,-c.y,c.z,_r.uniform(0.006,0.010),BERRY)
    for k in range(2):
        nd=(dirv+Vector((_r.uniform(-0.6,0.6),_r.uniform(-0.25,0.25),_r.uniform(-0.1,0.4)))).normalized()
        branch(q,nd,L*_r.uniform(0.55,0.75),r*0.7,depth-1)
for (dx,dz) in ((-0.55,1.0),(-0.15,1.0),(0.30,1.0),(0.65,0.9),(-0.85,0.7)):
    branch(M,Vector((dx,_r.uniform(-0.15,0.15),dz)).normalized(),_r.uniform(0.22,0.32),0.005,3)
box('teatop',8.94,10.69,1.82,2.60,0.69,0.75,WALNUT,0.006)
for x in (9.12,10.51): box('tealeg',x-0.03,x+0.03,1.92,2.50,0.0,0.69,WALNUT,0.004)
box('teastr',9.15,10.48,2.18,2.24,0.10,0.16,WALNUT)
box('teatray',9.50,10.10,2.05,2.40,0.75,0.78,pmat('tray',(0.05,0.03,0.02),0.3),0.005)
sphere('teapot',9.80,2.22,0.84,0.065,TEAPOT); cyl('spout',9.87,2.22,0.84,0.008,0.08,TEAPOT,axis='X')
for (x,yp) in [(9.60,2.12),(9.65,2.33),(9.98,2.12),(10.0,2.33)]: cyl('cup',x,yp,0.78,0.025,0.035,CUPM)
place('ceramic_vase_01',10.45,2.0,0.75,0,0.9)
place('chinese_armchair',9.82,1.45,0,0,0.92)
for x in (9.30,9.82,10.34): place('chinese_stool',x,2.95,0,0,0.72)
ch=place('chinese_chandelier',9.82,2.21,2.55,0,0.85); cyl('rod',9.82,2.21,2.55,0.006,HL-2.55,BLACKM)
pl=bpy.data.lights.new('lantern','POINT'); pl.energy=45; pl.shadow_soft_size=0.15; pl.color=(1.0,0.82,0.6)
po=bpy.data.objects.new('lantern',pl); po.location=(9.82,Y(2.21),2.2); sc.collection.objects.link(po)
# ---- 鱼缸隔断（C 轴梁下） ----
box('aqcab',10.48,11.91,4.98,5.37,0.10,0.75,WALNUT,0.004); box('aqtoe',10.52,11.87,5.0,5.35,0.0,0.10,BLACKM)
box('aqtank',10.52,11.87,5.0,5.35,0.75,1.35,GLASS); box('aqwater',10.53,11.86,5.01,5.34,0.77,1.30,WATER)
box('aqgravel',10.53,11.86,5.01,5.34,0.755,0.80,GRAVEL); box('aqlid',10.52,11.87,5.0,5.35,1.35,1.38,BLACKM)
box('aqled',10.55,11.84,5.05,5.30,1.345,1.35,emismat('aqled',(0.85,0.95,1.0),6.0))
import random; random.seed(5)
for i in range(22):
    cyl('aqp',random.uniform(10.58,11.82),random.uniform(5.06,5.30),0.80,random.uniform(0.006,0.016),random.uniform(0.12,0.42),PLANTG,seg=8,r2=0.003)
for i in range(9):
    o=sphere('fish',random.uniform(10.6,11.8),random.uniform(5.1,5.28),random.uniform(0.9,1.2),0.016,pmat('fishc',(0.9,0.35,0.05),0.3)); o.scale=(2.0,0.6,0.9)
# ---- 客厅 ----
box('rugb',8.05,11.35,6.85,10.35,0,0.010,RUGB,0.003); box('rug',8.13,11.27,6.93,10.27,0,0.012,RUG,0.003)
# 黑色真皮大沙发（四人位 3.1 m，靠东墙，面朝西）
LEATHER=bpy.data.materials.new('leather')
try: LEATHER.use_nodes=True
except Exception: pass
_nt=LEATHER.node_tree; _b=_nt.nodes['Principled BSDF']; _b.inputs['Base Color'].default_value=(0.018,0.017,0.016,1); _b.inputs['Roughness'].default_value=0.38
try: _b.inputs['Coat Weight'].default_value=0.15; _b.inputs['Coat Roughness'].default_value=0.25
except Exception: pass
_n=_nt.nodes.new('ShaderNodeTexNoise'); _n.inputs['Scale'].default_value=900; _n.inputs['Detail'].default_value=6
_bp=_nt.nodes.new('ShaderNodeBump'); _bp.inputs['Strength'].default_value=0.12
_nt.links.new(_n.outputs['Fac'],_bp.inputs['Height']); _nt.links.new(_bp.outputs['Normal'],_b.inputs['Normal'])
sx0,sx1,sy0,sy1=10.95,12.05,7.05,10.15
def soft(name,x0,x1,y0,y1,z0,z1,mat,r=0.04):
    o=box(name,x0,x1,y0,y1,z0,z1,mat); md=o.modifiers.new('b','BEVEL'); md.width=r; md.segments=4
    sm=o.modifiers.new('s','SUBSURF'); sm.levels=2; sm.render_levels=2
    for p in o.data.polygons: p.use_smooth=True
    return o
soft('sofabase',sx0+0.02,sx1,sy0,sy1,0.08,0.24,LEATHER,0.03)
for (x,yp) in ((sx0+0.08,sy0+0.08),(sx0+0.08,sy1-0.08),(sx1-0.08,sy0+0.08),(sx1-0.08,sy1-0.08)): box('sofaleg',x-0.02,x+0.02,yp-0.02,yp+0.02,0,0.08,BLACKM)
for k in range(3):
    a_=sy0+0.20+k*(sy1-sy0-0.40)/3; b_=a_+(sy1-sy0-0.40)/3-0.012
    soft('seat',sx0+0.02,sx1-0.26,a_,b_,0.24,0.45,LEATHER,0.06)
    soft('back',sx1-0.30,sx1-0.05,a_,b_,0.42,0.86,LEATHER,0.07)
for (a_,b_) in ((sy0,sy0+0.20),(sy1-0.20,sy1)): soft('arm',sx0+0.02,sx1-0.02,a_,b_,0.20,0.62,LEATHER,0.05)
soft('sofaback',sx1-0.08,sx1,sy0+0.20,sy1-0.20,0.24,0.70,LEATHER,0.02)
for (yp,m) in ((sy0+0.48,PILLOW2),(sy0+0.95,PILLOW1),(sy1-0.95,PILLOW1),(sy1-0.48,PILLOW2)):
    soft('pillow',sx1-0.42,sx1-0.28,yp-0.22,yp+0.22,0.45,0.88,m,0.06)
# 大茶几 1.70×0.95×0.38：黑色石材台面 + 胡桃木内缩底座
BSTONE=pmat('blackstone',(0.03,0.03,0.032),0.08)
soft('cttop',9.30,10.25,7.75,9.45,0.32,0.38,BSTONE,0.015)
box('ctbase',9.45,10.10,7.92,9.28,0.0,0.32,WAL2,0.004)
FLW=pmat('flower',(0.93,0.92,0.88),0.6)
cyl('fvase',9.70,8.30,0.38,0.07,0.20,pmat('fglass',(0.85,0.85,0.83),0.05),seg=32)
import random as _rr; _rr.seed(3)
for i in range(16):
    sphere('flw',9.70+_rr.uniform(-0.12,0.12),8.30+_rr.uniform(-0.12,0.12),0.64+_rr.uniform(-0.04,0.06),_rr.uniform(0.035,0.05),FLW)
box('book',9.85,10.15,8.85,9.10,0.38,0.42,pmat('bk',(0.55,0.52,0.46),0.6))
place('modern_arm_chair_01',8.62,7.50,0,48)
place('modern_arm_chair_01',8.55,9.95,0,128)
for yp in (8.22,9.0): cyl('pouf',8.42,yp,0.0,0.21,0.40,POUF,seg=48)
place('side_table_01',11.45,6.72,0,90)
cyl('lampbase',11.45,6.72,0.55,0.06,0.28,pmat('lb',(0.8,0.78,0.72),0.3)); cyl('lampshade',11.45,6.72,0.83,0.16,0.24,SHADE,r2=0.13)
ll=bpy.data.lights.new('tl','POINT'); ll.energy=25; ll.shadow_soft_size=0.12; ll.color=(1,0.85,0.65)
lo=bpy.data.objects.new('tl',ll); lo.location=(11.45,Y(6.72),0.95); sc.collection.objects.link(lo)
place('potted_plant_01',11.72,10.55,0,30,1.05)
place('potted_plant_02',7.85,4.95,0,0,1.0)
# 沙发墙挂画（水墨）
INK=bpy.data.materials.new('ink')
try: INK.use_nodes=True
except Exception: pass
nt=INK.node_tree; b=nt.nodes['Principled BSDF']; b.inputs['Roughness'].default_value=0.8
tc=nt.nodes.new('ShaderNodeTexCoord'); sep=nt.nodes.new('ShaderNodeSeparateXYZ'); nt.links.new(tc.outputs['Object'],sep.inputs['Vector'])
n1=nt.nodes.new('ShaderNodeTexNoise'); n1.inputs['Scale'].default_value=1.2; n1.inputs['Detail'].default_value=8
nt.links.new(tc.outputs['Object'],n1.inputs['Vector'])
mt=nt.nodes.new('ShaderNodeMath'); mt.operation='SUBTRACT'; nt.links.new(sep.outputs['Z'],mt.inputs[0]); mt.inputs[1].default_value=1.45
m2=nt.nodes.new('ShaderNodeMath'); m2.operation='ADD'; nt.links.new(mt.outputs[0],m2.inputs[0]); nt.links.new(n1.outputs['Fac'],m2.inputs[1])
cr=nt.nodes.new('ShaderNodeValToRGB'); cr.color_ramp.elements[0].position=0.52; cr.color_ramp.elements[0].color=(0.12,0.12,0.12,1)
cr.color_ramp.elements[1].position=0.62; cr.color_ramp.elements[1].color=(0.86,0.84,0.78,1)
nt.links.new(m2.outputs[0],cr.inputs['Fac']); nt.links.new(cr.outputs['Color'],b.inputs['Base Color'])
box('artframe',12.07,12.11,7.55,9.65,1.25,2.30,WALNUT,0.003); box('art',12.065,12.07,7.60,9.60,1.30,2.25,INK)
# 南窗纱帘
SHEER=bpy.data.materials.new('sheer')
try: SHEER.use_nodes=True
except Exception: pass
nt=SHEER.node_tree; nt.nodes.clear(); o_=nt.nodes.new('ShaderNodeOutputMaterial')
df=nt.nodes.new('ShaderNodeBsdfDiffuse'); df.inputs['Color'].default_value=(0.92,0.91,0.88,1)
tl=nt.nodes.new('ShaderNodeBsdfTranslucent'); tl.inputs['Color'].default_value=(0.95,0.93,0.88,1)
tp=nt.nodes.new('ShaderNodeBsdfTransparent')
m1=nt.nodes.new('ShaderNodeMixShader'); m1.inputs['Fac'].default_value=0.55; nt.links.new(df.outputs[0],m1.inputs[1]); nt.links.new(tl.outputs[0],m1.inputs[2])
m2=nt.nodes.new('ShaderNodeMixShader'); m2.inputs['Fac'].default_value=0.30; nt.links.new(m1.outputs[0],m2.inputs[1]); nt.links.new(tp.outputs[0],m2.inputs[2])
nt.links.new(m2.outputs[0],o_.inputs['Surface'])
def curtain(c,a0,a1,amp=0.035,per=0.15):
    bm=bmesh.new(); n=max(4,int((a1-a0)/0.015)); rows=[]
    for z in (0.015,1.5,H-0.05):
        rows.append([bm.verts.new((a0+(a1-a0)*i/n,Y(c-(0.16+amp*math.sin(2*math.pi*i*(a1-a0)/n/per))),z)) for i in range(n+1)])
    for j in range(2):
        for i in range(n): bm.faces.new((rows[j][i],rows[j][i+1],rows[j+1][i+1],rows[j+1][i]))
    mk('curtain',bm,SHEER,smooth=True)
curtain(10.95,7.75,8.65); curtain(10.95,9.75,10.75)
# ---- 灯 ----
for (x,yp) in [(8.4,1.2),(11.3,1.2),(8.4,3.4),(11.3,3.4),(8.3,6.3),(11.3,6.3),(8.3,10.0),(11.0,10.0),(11.75,7.6),(11.75,9.6)]:
    cyl('dlring',x,yp,HL-0.005,0.045,0.006,CABW); cyl('dlemit',x,yp,HL-0.006,0.03,0.002,DLE)
    l=bpy.data.lights.new('dl','SPOT'); l.energy=40; l.spot_size=math.radians(80 if x<11.7 else 40); l.spot_blend=0.7; l.shadow_soft_size=0.03; l.color=(1.0,0.90,0.78)
    o=bpy.data.objects.new('dl',l); o.location=(x,Y(yp),HL-0.02); sc.collection.objects.link(o)
# 风管机线性风口（无边框，示意位置：客厅机在南窗边，茶桌区机在 C 轴梁旁）
VENT=pmat('ventslot',(0.02,0.02,0.02),0.6); VW=pmat('ventbar',(0.92,0.92,0.90),0.4)
def lvent(x0,x1,yp,w=0.12):
    box('vent',x0,x1,yp-w/2,yp+w/2,HL-0.003,HL+0.002,VENT)
    n=int(round(w/0.03))
    for i in range(1,n): box('vbar',x0,x1,yp-w/2+i*w/n-0.002,yp-w/2+i*w/n+0.002,HL-0.004,HL-0.001,VW)
lvent(8.40,10.80,10.38)          # 客厅送风
lvent(10.95,11.95,10.38,0.18)    # 客厅回风
lvent(8.60,10.90,4.55)           # 茶桌区送风
lvent(10.95,11.75,5.55,0.18)     # 茶桌区回风
box('curtainpocket',7.58,12.11,10.68,10.83,HL-0.003,HL+0.15,pmat('pocket',(0.30,0.29,0.28),0.8))   # 暗藏窗帘盒
# 美式吊扇（60 寸 / 1.52 m，胡桃木扇叶，古铜电机，磨砂玻璃灯碗），吊在茶几正上方，预埋吊钩固定在楼板上
FX,FY=9.78,8.60
BRZ=pmat('bronze',(0.10,0.07,0.045),0.35,0.9)
cyl('fcan',FX,FY,HL-0.06,0.075,0.06,BRZ); cyl('frod',FX,FY,HL-0.30,0.011,0.24,BRZ)
cyl('fmotor',FX,FY,HL-0.44,0.14,0.14,BRZ,r2=0.11); cyl('fmotor2',FX,FY,HL-0.47,0.11,0.03,BRZ)
FBL=pmat('bowl',(0.95,0.93,0.88),0.3,transmission_weight=0.4) if False else emismat('fbowl',(1.0,0.90,0.74),2.5)
lathe('fbowl',FX,FY,HL-0.47,[(0,-0.075),(0.05,-0.068),(0.09,-0.045),(0.112,-0.01),(0.115,0.0)],FBL)
for k in range(5):
    ang=2*math.pi*k/5+0.3
    bm=bmesh.new(); bmesh.ops.create_cube(bm,size=1.0)
    for v in bm.verts:
        v.co.x=0.47+v.co.x*0.58; v.co.y=v.co.y*(0.15 if v.co.x<0 else 0.17); v.co.z=v.co.z*0.008
    rot=mathutils.Matrix.Rotation(math.radians(12),4,'X'); bmesh.ops.transform(bm,matrix=rot,verts=bm.verts)
    rot=mathutils.Matrix.Rotation(ang,4,'Z'); bmesh.ops.transform(bm,matrix=rot,verts=bm.verts)
    bmesh.ops.translate(bm,vec=Vector((FX,Y(FY),HL-0.38)),verts=bm.verts)
    mk('fblade',bm,WAL2,0.002)
    bm=bmesh.new(); bmesh.ops.create_cube(bm,size=1.0)
    for v in bm.verts: v.co.x=0.17+v.co.x*0.14; v.co.y=v.co.y*0.03; v.co.z=v.co.z*0.012
    bmesh.ops.transform(bm,matrix=mathutils.Matrix.Rotation(ang,4,'Z'),verts=bm.verts)
    bmesh.ops.translate(bm,vec=Vector((FX,Y(FY),HL-0.375)),verts=bm.verts)
    mk('firon',bm,BRZ)
fl_=bpy.data.lights.new('fanlight','POINT'); fl_.energy=6; fl_.shadow_soft_size=0.1; fl_.color=(1.0,0.86,0.66)
fo_=bpy.data.objects.new('fanlight',fl_); fo_.location=(FX,Y(FY),HL-0.60); sc.collection.objects.link(fo_)
for (x,yp) in [(5.59,7.1),(5.59,8.6)]:
    l=bpy.data.lights.new('fd','SPOT'); l.energy=60; l.spot_size=math.radians(75); l.spot_blend=0.7; l.color=(1.0,0.90,0.78)
    o=bpy.data.objects.new('fd',l); o.location=(x,Y(yp),H-0.02); sc.collection.objects.link(o)
for (x,yp) in [(5.36,5.75),(6.18,5.75)]:
    cyl('dlring',x,yp,H-0.005,0.045,0.006,CABW); cyl('dlemit',x,yp,H-0.006,0.03,0.002,DLE)
    l=bpy.data.lights.new('cd','SPOT'); l.energy=30; l.spot_size=math.radians(36); l.spot_blend=0.6; l.shadow_soft_size=0.02; l.color=(1.0,0.86,0.68)
    o=bpy.data.objects.new('cd',l); o.location=(x,Y(yp),H-0.02); sc.collection.objects.link(o)
for (x,yp) in [(5.59,7.1),(5.59,8.6)]:
    cyl('dlring',x,yp,H-0.005,0.045,0.006,CABW); cyl('dlemit',x,yp,H-0.006,0.03,0.002,DLE)
cyl('pdl',5.59,10.3,3.295,0.045,0.006,CABW); cyl('pdle',5.59,10.3,3.294,0.03,0.002,DLE)
l=bpy.data.lights.new('pd','SPOT'); l.energy=25; l.spot_size=math.radians(80); l.spot_blend=0.7; l.color=(1.0,0.88,0.72)
o=bpy.data.objects.new('pd',l); o.location=(5.59,Y(10.3),3.28); sc.collection.objects.link(o)
fl=bpy.data.lights.new('fill','AREA'); fl.shape='RECTANGLE'; fl.size=3.0; fl.size_y=3.8; fl.energy=float(A.get('fill','260')); fl.color=(1.0,0.95,0.88)
fo=bpy.data.objects.new('fill',fl); fo.location=(5.6,Y(7.2),H-0.08); sc.collection.objects.link(fo)
try: fo.visible_camera=False; fo.visible_glossy=False
except Exception: pass
sun=bpy.data.lights.new('sun','SUN'); sun.energy=float(A.get('sun','2.2')); sun.angle=math.radians(0.6); sun.color=(1.0,0.95,0.88)
so=bpy.data.objects.new('sun',sun); sc.collection.objects.link(so)
s=Vector((math.sin(math.radians(28))*math.cos(math.radians(32)),-math.cos(math.radians(28))*math.cos(math.radians(32)),math.sin(math.radians(32))))
so.rotation_euler=(-s).to_track_quat('-Z','Y').to_euler()
w=bpy.data.worlds.new('w'); sc.world=w
try: w.use_nodes=True
except Exception: pass
bg=w.node_tree.nodes['Background']; bg.inputs['Color'].default_value=(0.62,0.74,0.95,1); bg.inputs['Strength'].default_value=float(A.get('sky','2.8'))
# ---- 相机：茶桌区北边往南看 ----
cam=bpy.data.cameras.new('cam'); cam.sensor_width=36
co=bpy.data.objects.new('cam',cam); sc.collection.objects.link(co); sc.camera=co
if VIEW=='A':   # 站在连廊上，从敞开的大门往里看（竖构图）
    co.location=(5.59,Y(float(A.get('cy','11.0'))),1.48); co.rotation_euler=(math.radians(90),0,0); cam.lens=float(A.get('lens','18')); cam.shift_y=0.02
elif VIEW=='L1':  # 客厅东南角往西北看：沙发、茶几、吊扇，远处玄关石墙
    co.location=(float(A.get('cx','11.72')),Y(float(A.get('cy','10.62'))),float(A.get('cz','1.45'))); co.rotation_euler=(math.radians(float(A.get('rx','92'))),0,math.radians(float(A.get('rz','52')))); cam.lens=float(A.get('lens','16')); cam.shift_y=0.04
elif VIEW=='L2':  # 从玄关口往东看沙发墙
    co.location=(float(A.get('cx','7.72')),Y(float(A.get('cy','8.60'))),float(A.get('cz','1.35'))); co.rotation_euler=(math.radians(90),0,math.radians(-90)); cam.lens=float(A.get('lens','16')); cam.shift_y=float(A.get('sy','0.10'))
elif VIEW=='B4':  # 站在玄关东南往西看：胡桃木柜、展示格、隐形门、换鞋凳、石墙侧面
    co.location=(float(A.get('cx','6.95')),Y(float(A.get('cy','9.25'))),1.45); co.rotation_euler=(math.radians(90),0,math.radians(float(A.get('rz','50')))); cam.lens=float(A.get('lens','17')); cam.shift_y=0.04
elif VIEW=='C': # 玄关中间正对端景墙
    co.location=(float(A.get('cx','5.59')),Y(float(A.get('cy','8.9'))),1.55); co.rotation_euler=(math.radians(90),0,0); cam.lens=float(A.get('lens','20')); cam.shift_y=0.0
else:           # 站在鞋柜西侧往西北看端景墙和格栅
    co.location=(float(A.get('cx','6.55')),Y(float(A.get('cy','8.7'))),1.48); co.rotation_euler=(math.radians(90),0,math.radians(float(A.get('rz','22')))); cam.lens=float(A.get('lens','18')); cam.shift_y=0.04
r=sc.render; r.engine='CYCLES'; r.resolution_x=RESX if VIEW!='A' else int(RESX*2/3); r.resolution_y=int(RESX*9/16) if VIEW!='A' else RESX; r.resolution_percentage=100
cy=sc.cycles; cy.device='CPU'; cy.samples=SPP; cy.use_adaptive_sampling=True; cy.adaptive_threshold=0.02
cy.max_bounces=10; cy.diffuse_bounces=5; cy.glossy_bounces=6; cy.transmission_bounces=10; cy.transparent_max_bounces=12
cy.caustics_reflective=False; cy.caustics_refractive=False; cy.sample_clamp_indirect=8.0; cy.blur_glossy=0.5
cy.use_denoising=True
vs=sc.view_settings; vs.view_transform=A.get('vt','AgX')
try: vs.look=A.get('look','AgX - Medium High Contrast')
except Exception: pass
vs.exposure=float(A.get('exp','0.0'))
r.image_settings.file_format='PNG'; r.filepath=os.path.join(D,OUT)
bpy.ops.render.render(write_still=True)
print('done',r.filepath)
