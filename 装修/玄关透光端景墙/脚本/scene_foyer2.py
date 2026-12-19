# 一楼玄关效果图 v2（按户主喜欢的 ChatGPT 图：白天、白墙白顶、胡桃木立板、白色柜子、现代条案、白玉水墨透光石）
# 原 v1：北面透光岩板端景墙（原创水墨梅花）+ 条案，900x1800 维罗纳灰亮光砖竖铺，按一层平面图尺寸
import sys, os
SRC=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','三楼效果图','scene3f.py')).read()
exec(SRC[:SRC.index('# 地砖')])
exec(SRC[SRC.index('# ---------- 几何 ----------'):SRC.index('# 地面、顶面')])
H=3.15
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
RUG=fabric('rug',(0.30,0.27,0.23),0.95,600,0.4); RUGB=fabric('rugb',(0.16,0.14,0.12),0.95,600,0.4)
PILLOW1=fabric('p1',(0.62,0.58,0.50)); PILLOW2=fabric('p2',(0.20,0.27,0.22))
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
box('beam',7.58,12.11,4.86,5.10,H-0.45,H,WALL)
# ---------------- 玄关 ----------------
EXT=pmat('ext',(0.80,0.77,0.71),0.9); DARKST=pmat('darkstone',(0.045,0.042,0.040),0.28)
PORCH=pmat('porch',(0.40,0.39,0.37),0.55); DOORM=pmat('doorbronze',(0.085,0.065,0.045),0.33,0.85)
TRIM=pmat('trim',(0.62,0.50,0.33),0.28,1.0); SHADOW=pmat('shadowgap',(0.01,0.01,0.01),0.6)
# 西墙（北段到楼梯厅，中间留通往走廊的门洞）
wall_y(3.69,0.20,0.0,9.61,[(5.18,6.05,0.0,2.40)],win=False)
for yp in (5.18,5.615):
    box('wdoor',3.62,3.66,yp+0.005,yp+0.43,0.0,2.39,WALNUT,0.003)
box('wjamb',3.79,3.82,5.15,5.18,0,2.43,DOORM); box('wjamb',3.79,3.82,6.05,6.08,0,2.43,DOORM); box('wjamb',3.79,3.82,5.15,6.08,2.40,2.43,DOORM)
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
box('nwall',5.14,7.58,4.90,5.06,0,H,WALL)
box('lightbox',5.14,7.38,5.06,5.17,0.0,H,WALL)
PAN=bpy.data.materials.new('onyxpanel')
try: PAN.use_nodes=True
except Exception: pass
nt=PAN.node_tree; pb=nt.nodes['Principled BSDF']
ia=nt.nodes.new('ShaderNodeTexImage'); ia.image=bpy.data.images.load(os.path.join(D,'foyer','albedo2.png'))
ie=nt.nodes.new('ShaderNodeTexImage'); ie.image=bpy.data.images.load(os.path.join(D,'foyer','emit2.png'))
nt.links.new(ia.outputs['Color'],pb.inputs['Base Color']); nt.links.new(ie.outputs['Color'],pb.inputs['Emission Color'])
pb.inputs['Emission Strength'].default_value=PSTR; pb.inputs['Roughness'].default_value=0.12
try: pb.inputs['Coat Weight'].default_value=0.3; pb.inputs['Coat Roughness'].default_value=0.05
except Exception: pass
PX0,PX1,PZ0,PZ1,PY=5.16,7.36,0.05,3.12,5.18
bm=bmesh.new(); uvl=bm.loops.layers.uv.new()
vs=[bm.verts.new((PX0,Y(PY),PZ0)),bm.verts.new((PX1,Y(PY),PZ0)),bm.verts.new((PX1,Y(PY),PZ1)),bm.verts.new((PX0,Y(PY),PZ1))]
f=bm.faces.new(vs)
for lp,uv in zip(f.loops,[(0,0),(1,0),(1,1),(0,1)]): lp[uvl].uv=uv
mk('onyx',bm,PAN)
box('seam',6.2595,6.2605,5.178,5.181,PZ0,PZ1,SHADOW)
for (x0,x1,z0,z1) in [(5.14,5.16,0.03,3.15),(7.36,7.38,0.03,3.15),(5.14,7.38,3.12,3.15),(5.14,7.38,0.03,0.05)]:
    box('trim',x0,x1,5.06,5.19,z0,z1,TRIM)
box('kickgap',5.14,7.38,5.06,5.17,0.0,0.03,SHADOW)
# 西北角格栅（玄关与楼梯厅之间，胡桃木竖条，落地到顶）
WAL2=texmat('wal2','oak_veneer_01',2.0,0.7,tint=(0.40,0.26,0.16))
box('pwall',3.79,4.70,4.90,5.06,0,H,WALL)
box('walL',4.70,5.14,4.90,5.19,0,H,WAL2,0.003)
box('walR',7.37,7.62,4.90,5.345,0,H,WAL2,0.003)
box('walgap',4.70,4.705,5.0,5.195,0,H,SHADOW)
# 楼梯厅（格栅后面）：后墙、洗手台、镜子、灯
box('backwall',3.79,7.38,-0.2,0.0,0,H,WALL)
box('sinkcab',3.80,4.40,3.45,4.75,0.12,0.84,CABW,0.003); box('sinktop',3.80,4.42,3.43,4.77,0.84,0.87,QUARTZ,0.003)
box('mirror',3.79,3.80,3.60,4.60,1.10,1.95,MIRROR)
pl=bpy.data.lights.new('hall','POINT'); pl.energy=35; pl.shadow_soft_size=0.2; pl.color=(1.0,0.88,0.72)
po=bpy.data.objects.new('hall',pl); po.location=(4.6,Y(3.6),2.8); sc.collection.objects.link(po)
# 鞋柜（东侧近门）+ 西墙格栅屏风
CABW2=pmat('cabw2',(0.90,0.89,0.86),0.45)
GROOVE=pmat('groove',(0.25,0.24,0.22),0.8)
for (y0,y1,z0,z1) in [(6.12,6.60,0.10,H),(7.60,9.30,0.10,H),(6.60,7.60,0.10,1.00),(6.60,7.60,1.50,H)]:
    box('wcab',3.79,4.17,y0,y1,z0,z1,CABW2,0.002)
box('wcabtoe',3.79,4.12,6.12,9.30,0,0.10,SHADOW)
for (x0,x1,y0,y1,z0,z1) in [(3.79,3.81,6.60,7.60,1.00,1.50),(3.81,4.17,6.60,7.60,1.00,1.02),(3.81,4.17,6.60,7.60,1.48,1.50),(3.81,4.17,6.60,6.62,1.00,1.50),(3.81,4.17,7.58,7.60,1.00,1.50)]:
    box('niche',x0,x1,y0,y1,z0,z1,WAL2)
box('nicheled',4.08,4.14,6.63,7.57,1.474,1.479,emismat('nled',(1.0,0.86,0.66),6.0))
for yp in (6.60,7.60,8.15,8.72):
    box('wgroove',4.170,4.173,yp-0.0015,yp+0.0015,0.10,H,GROOVE)
for z in (1.00,1.50):
    box('wgrooveh',4.170,4.173,6.60,7.60,z-0.0015,z+0.0015,GROOVE)
box('ceilslot',4.26,4.31,6.15,9.25,H-0.004,H-0.001,emismat('slot',(1.0,0.92,0.80),9.0))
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
box('ctop',5.45,7.07,5.24,5.62,TOP-0.03,TOP,WAL2,0.004)
box('capron',5.50,7.02,5.27,5.59,TOP-0.09,TOP-0.03,WAL2,0.002)
def leg(x,yp):
    bm=bmesh.new(); r0,r1=0.020,0.013
    ring0=[bm.verts.new((x+dx*r0,Y(yp)+dy*r0,0.0)) for (dx,dy) in ((-1,-1),(1,-1),(1,1),(-1,1))]
    ring1=[bm.verts.new((x+dx*r1,Y(yp)+dy*r1,TOP-0.03)) for (dx,dy) in ((-1,-1),(1,-1),(1,1),(-1,1))]
    for i in range(4): bm.faces.new((ring0[i],ring0[(i+1)%4],ring1[(i+1)%4],ring1[i]))
    bm.faces.new(ring1); bm.faces.new(list(reversed(ring0)))
    mk('leg',bm,WAL2)
for (x,yp) in ((5.50,5.28),(7.02,5.28),(5.50,5.58),(7.02,5.58)): leg(x,yp)
GLAZE=pmat('glaze',(0.50,0.50,0.48),0.18)
prof=[(0.0,0.0),(0.075,0.0),(0.105,0.035),(0.128,0.11),(0.124,0.19),(0.098,0.26),(0.058,0.305),(0.045,0.33),(0.050,0.345),(0.056,0.352)]
bm=bmesh.new(); rings=[]
for (rr,zz) in prof:
    rings.append([bm.verts.new((5.98+rr*math.cos(2*math.pi*i/48),Y(5.43)+rr*math.sin(2*math.pi*i/48),TOP+zz)) for i in range(48)])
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
M=Vector((5.98,Y(5.43),TOP+0.30))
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
place('potted_plant_02',3.99,7.10,1.02,40,0.55)   # 白柜壁龛里的小绿植
box('teatop',8.94,10.69,1.82,2.60,0.69,0.75,WALNUT,0.006)
for x in (9.12,10.51): box('tealeg',x-0.03,x+0.03,1.92,2.50,0.0,0.69,WALNUT,0.004)
box('teastr',9.15,10.48,2.18,2.24,0.10,0.16,WALNUT)
box('teatray',9.50,10.10,2.05,2.40,0.75,0.78,pmat('tray',(0.05,0.03,0.02),0.3),0.005)
sphere('teapot',9.80,2.22,0.84,0.065,TEAPOT); cyl('spout',9.87,2.22,0.84,0.008,0.08,TEAPOT,axis='X')
for (x,yp) in [(9.60,2.12),(9.65,2.33),(9.98,2.12),(10.0,2.33)]: cyl('cup',x,yp,0.78,0.025,0.035,CUPM)
place('ceramic_vase_01',10.45,2.0,0.75,0,0.9)
place('chinese_armchair',9.82,1.45,0,0,0.92)
for x in (9.30,9.82,10.34): place('chinese_stool',x,2.95,0,0,0.72)
ch=place('chinese_chandelier',9.82,2.21,2.55,0,0.85); cyl('rod',9.82,2.21,2.55,0.006,H-2.55,BLACKM)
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
box('rugb',8.25,10.95,7.00,10.20,0,0.010,RUGB,0.003); box('rug',8.33,10.87,7.08,10.12,0,0.012,RUG,0.003)
# 沙发（新中式：胡桃木底座 + 浅色布艺坐垫，面朝西）
sx0,sx1,sy0,sy1=10.48,11.40,7.45,9.70
box('sofabase',sx0+0.04,sx1,sy0,sy1,0.06,0.20,WALNUT,0.008)
for yp in (sy0+0.06,sy1-0.06): box('sofaleg',sx0+0.08,sx1-0.04,yp-0.03,yp+0.03,0.0,0.06,WALNUT)
def soft(name,x0,x1,y0,y1,z0,z1,mat,r=0.04):
    o=box(name,x0,x1,y0,y1,z0,z1,mat); md=o.modifiers.new('b','BEVEL'); md.width=r; md.segments=4
    sm=o.modifiers.new('s','SUBSURF'); sm.levels=2; sm.render_levels=2
    for p in o.data.polygons: p.use_smooth=True
    return o
for k in range(3):
    a=sy0+0.16+k*(sy1-sy0-0.32)/3; b_=a+(sy1-sy0-0.32)/3-0.01
    soft('seat',sx0+0.02,sx1-0.20,a,b_,0.20,0.43,CUSH,0.05)
    soft('back',sx1-0.24,sx1-0.04,a,b_,0.40,0.80,CUSH,0.06)
for (a,b_) in ((sy0,sy0+0.16),(sy1-0.16,sy1)): soft('arm',sx0+0.04,sx1-0.02,a,b_,0.20,0.62,SOFA,0.04)
box('sofaback',sx1-0.06,sx1,sy0+0.16,sy1-0.16,0.20,0.62,SOFA,0.01)
for (yp,m,rot) in ((sy0+0.40,PILLOW1,0.25),(sy0+0.80,PILLOW2,0.1),(sy1-0.45,PILLOW1,-0.2)):
    o=soft('pillow',sx1-0.36,sx1-0.22,yp-0.21,yp+0.21,0.43,0.85,m,0.06); o.rotation_euler=(0,0,0)
r=place('modern_coffee_table_01',9.78,8.58,0,90)
box('book',9.55,9.80,8.30,8.48,0.39,0.42,pmat('bk',(0.6,0.58,0.52),0.6)); sphere('fruitbowl',9.95,8.85,0.42,0.09,pmat('bowl',(0.12,0.10,0.09),0.25)).scale=(1,1,0.35)
place('modern_arm_chair_01',8.62,7.50,0,48)
place('modern_arm_chair_01',8.55,9.95,0,128)
for yp in (8.22,9.0): cyl('pouf',8.42,yp,0.0,0.21,0.40,POUF,seg=48)
place('side_table_01',10.95,7.08,0,90); place('side_table_01',10.95,10.10,0,90)
cyl('lampbase',10.95,10.10,0.55,0.06,0.28,pmat('lb',(0.8,0.78,0.72),0.3)); cyl('lampshade',10.95,10.10,0.83,0.16,0.24,SHADE,r2=0.13)
ll=bpy.data.lights.new('tl','POINT'); ll.energy=25; ll.shadow_soft_size=0.12; ll.color=(1,0.85,0.65)
lo=bpy.data.objects.new('tl',ll); lo.location=(10.95,Y(10.10),0.95); sc.collection.objects.link(lo)
place('potted_plant_01',11.72,10.40,0,30,1.05)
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
box('artframe',12.07,12.11,7.85,9.35,1.30,2.15,WALNUT,0.003); box('art',12.065,12.07,7.90,9.30,1.35,2.10,INK)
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
for (x,yp) in [(x,yp) for x in (8.4,9.85,11.3) for yp in (3.4,6.4,8.6,10.3)]+[(8.4,1.2),(11.3,1.2)]:
    cyl('dlring',x,yp,H-0.005,0.045,0.006,CABW); cyl('dlemit',x,yp,H-0.006,0.03,0.002,DLE)
    l=bpy.data.lights.new('dl','SPOT'); l.energy=40; l.spot_size=math.radians(80); l.spot_blend=0.7; l.shadow_soft_size=0.03; l.color=(1.0,0.90,0.78)
    o=bpy.data.objects.new('dl',l); o.location=(x,Y(yp),H-0.02); sc.collection.objects.link(o)
for (x,yp) in [(5.59,7.1),(5.59,8.6)]:
    l=bpy.data.lights.new('fd','SPOT'); l.energy=60; l.spot_size=math.radians(75); l.spot_blend=0.7; l.color=(1.0,0.90,0.78)
    o=bpy.data.objects.new('fd',l); o.location=(x,Y(yp),H-0.02); sc.collection.objects.link(o)
for (x,yp) in [(5.85,5.75),(6.67,5.75)]:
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
elif VIEW=='C': # 玄关中间正对端景墙
    co.location=(float(A.get('cx','6.26')),Y(float(A.get('cy','8.9'))),1.55); co.rotation_euler=(math.radians(90),0,0); cam.lens=float(A.get('lens','20')); cam.shift_y=0.0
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
