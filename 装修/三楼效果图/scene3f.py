# 三楼活动大厅效果图：米白柔光砖 750x1500、白墙、平顶射灯；水吧台、台球桌、健身区（按平面图尺寸）
import bpy, bmesh, math, sys, os, mathutils
from mathutils import Vector, Euler
A=dict(a.split('=',1) for a in sys.argv[sys.argv.index('--')+1:]) if '--' in sys.argv else {}
CAM=A.get('cam','A'); SPP=int(A.get('spp','32')); RESX=int(A.get('res','480')); OUT=A.get('out','r3/test.png')
D=os.path.dirname(os.path.abspath(__file__))
bpy.ops.wm.read_factory_settings(use_empty=True)
sc=bpy.context.scene; H=2.85
def Y(yp): return -yp
# ---------- 材质 ----------
def pmat(name,col,rough=0.5,metal=0.0,**kw):
    m=bpy.data.materials.new(name)
    try: m.use_nodes=True
    except Exception: pass
    b=m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value=(*col,1); b.inputs['Roughness'].default_value=rough; b.inputs['Metallic'].default_value=metal
    for k,v in kw.items():
        b.inputs[k].default_value=v if not isinstance(v,tuple) else (*v,1) if len(v)==3 else v
    return m
def texmat(name,folder,scale=1.0,rough_mul=1.0,tint=None):
    m=bpy.data.materials.new(name)
    try: m.use_nodes=True
    except Exception: pass
    nt=m.node_tree; b=nt.nodes['Principled BSDF']
    tc=nt.nodes.new('ShaderNodeTexCoord'); mp=nt.nodes.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value=(scale,scale,scale)
    nt.links.new(tc.outputs['Object'],mp.inputs['Vector'])
    def img(fn,cs):
        n=nt.nodes.new('ShaderNodeTexImage'); n.image=bpy.data.images.load(os.path.join(D,'ph',folder,fn)); n.image.colorspace_settings.name=cs
        n.projection='BOX'; n.projection_blend=0.2; nt.links.new(mp.outputs['Vector'],n.inputs['Vector']); return n
    dif=img('diff.jpg','sRGB'); rg=img('rough.jpg','Non-Color'); nm=img('nor.jpg','Non-Color')
    if tint:
        mx=nt.nodes.new('ShaderNodeMix'); mx.data_type='RGBA'; mx.blend_type='MULTIPLY'; mx.inputs['Factor'].default_value=1
        nt.links.new(dif.outputs['Color'],mx.inputs['A']); mx.inputs['B'].default_value=(*tint,1); nt.links.new(mx.outputs['Result'],b.inputs['Base Color'])
    else: nt.links.new(dif.outputs['Color'],b.inputs['Base Color'])
    mr=nt.nodes.new('ShaderNodeMath'); mr.operation='MULTIPLY'; mr.inputs[1].default_value=rough_mul
    nt.links.new(rg.outputs['Color'],mr.inputs[0]); nt.links.new(mr.outputs[0],b.inputs['Roughness'])
    nmap=nt.nodes.new('ShaderNodeNormalMap'); nmap.inputs['Strength'].default_value=0.6
    nt.links.new(nm.outputs['Color'],nmap.inputs['Color']); nt.links.new(nmap.outputs['Normal'],b.inputs['Normal'])
    return m
def glassmat(name,tint=(1,1,1),ior=1.45,rough=0.0):
    m=bpy.data.materials.new(name)
    try: m.use_nodes=True
    except Exception: pass
    nt=m.node_tree; nt.nodes.clear()
    out=nt.nodes.new('ShaderNodeOutputMaterial'); mix=nt.nodes.new('ShaderNodeMixShader')
    g=nt.nodes.new('ShaderNodeBsdfGlass'); g.inputs['Color'].default_value=(*tint,1); g.inputs['IOR'].default_value=ior; g.inputs['Roughness'].default_value=rough
    tr=nt.nodes.new('ShaderNodeBsdfTransparent'); tr.inputs['Color'].default_value=(*tint,1)
    lp=nt.nodes.new('ShaderNodeLightPath')
    nt.links.new(lp.outputs['Is Shadow Ray'],mix.inputs['Fac']); nt.links.new(g.outputs[0],mix.inputs[1]); nt.links.new(tr.outputs[0],mix.inputs[2])
    nt.links.new(mix.outputs[0],out.inputs['Surface']); return m
def emismat(name,col,strength):
    m=bpy.data.materials.new(name)
    try: m.use_nodes=True
    except Exception: pass
    nt=m.node_tree; nt.nodes.clear(); o=nt.nodes.new('ShaderNodeOutputMaterial'); e=nt.nodes.new('ShaderNodeEmission')
    e.inputs['Color'].default_value=(*col,1); e.inputs['Strength'].default_value=strength; nt.links.new(e.outputs[0],o.inputs['Surface']); return m
WALL=pmat('wall',(0.86,0.85,0.82),0.6); CEIL=pmat('ceil',(0.88,0.88,0.87),0.85)
SKIRT=pmat('skirt',(0.84,0.83,0.80),0.35)
FRAME=pmat('frame',(0.035,0.035,0.037),0.35,0.7)
GLASS=glassmat('glass',(0.96,0.98,0.98))
BLACKM=pmat('blackmetal',(0.018,0.018,0.02),0.38,0.75); CHROME=pmat('chrome',(0.9,0.9,0.9),0.08,1.0)
RUBBER=pmat('rubber',(0.025,0.025,0.026),0.85); LEATHER=pmat('leather',(0.02,0.02,0.022),0.45)
QUARTZ=pmat('quartz',(0.86,0.85,0.82),0.12); CABW=pmat('cabwhite',(0.80,0.79,0.76),0.45)
WALNUT=texmat('walnut','oak_veneer_01',2.0,0.75,tint=(0.36,0.22,0.13)); OAK=texmat('oak','oak_veneer_01',2.0,0.9,tint=(0.95,0.9,0.82))
FELT=pmat('felt',(0.010,0.13,0.065),0.95); POCKET=pmat('pocket',(0.01,0.01,0.01),0.6)
FRIDGE=pmat('fridge',(0.80,0.72,0.55),0.22); WATER=glassmat('water',(0.86,0.95,0.97),1.33)
GRAVEL=pmat('gravel',(0.45,0.40,0.33),0.9); PLANTG=pmat('aquaplant',(0.08,0.30,0.08),0.6)
MIRROR=pmat('mirror',(0.95,0.95,0.95),0.02,1.0); STEEL=pmat('steel',(0.55,0.56,0.57),0.25,1.0)
YOGA=pmat('yoga',(0.33,0.22,0.42),0.8); MATG=pmat('matgray',(0.09,0.09,0.095),0.85)
POT=pmat('pot',(0.82,0.81,0.78),0.35); SOIL=pmat('soil',(0.07,0.05,0.035),0.95)
BIRDW=pmat('birdwire',(0.88,0.86,0.80),0.3,0.6); BALCF=pmat('balcony',(0.55,0.55,0.53),0.6)
GROUND=pmat('ground',(0.22,0.26,0.18),0.95); HOUSE=pmat('house',(0.75,0.74,0.71),0.8); ROOF=pmat('roof',(0.18,0.19,0.21),0.7)
LAMPE=emismat('lampe',(1.0,0.86,0.70),18.0); DLE=emismat('dle',(1.0,0.90,0.78),25.0)
# 地砖
FLOOR=bpy.data.materials.new('floor')
try: FLOOR.use_nodes=True
except Exception: pass
nt=FLOOR.node_tree; b=nt.nodes['Principled BSDF']
tc=nt.nodes.new('ShaderNodeTexCoord'); mp=nt.nodes.new('ShaderNodeMapping')
mp.inputs['Scale'].default_value=(1/1.504,1/3.004,1); mp.inputs['Location'].default_value=(-3.815/1.504,3.458/3.004,0)
im=nt.nodes.new('ShaderNodeTexImage'); im.image=bpy.data.images.load(os.path.join(D,'floor_cream_750x1500.png')); im.interpolation='Cubic'
nt.links.new(tc.outputs['Object'],mp.inputs['Vector']); nt.links.new(mp.outputs['Vector'],im.inputs['Vector']); nt.links.new(im.outputs['Color'],b.inputs['Base Color'])
nz=nt.nodes.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value=3.0
mr=nt.nodes.new('ShaderNodeMapRange'); mr.inputs['To Min'].default_value=0.22; mr.inputs['To Max'].default_value=0.34
nt.links.new(nz.outputs['Fac'],mr.inputs['Value']); nt.links.new(mr.outputs['Result'],b.inputs['Roughness'])
# ---------- 几何 ----------
def mk(name,bm,mat,bevel=0.0,smooth=False,col=None):
    me=bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    if smooth:
        for p in me.polygons: p.use_smooth=True
    o=bpy.data.objects.new(name,me); (col or sc.collection).objects.link(o); me.materials.append(mat)
    if bevel>0:
        md=o.modifiers.new('bev','BEVEL'); md.width=bevel; md.segments=3; md.limit_method='ANGLE'; md.harden_normals=False
    return o
def box(name,x0,x1,y0p,y1p,z0,z1,mat,bevel=0.0):
    bm=bmesh.new(); bmesh.ops.create_cube(bm,size=1.0)
    for v in bm.verts:
        v.co.x=x0+(v.co.x+0.5)*(x1-x0); v.co.y=Y(y1p)+(v.co.y+0.5)*(y1p-y0p); v.co.z=z0+(v.co.z+0.5)*(z1-z0)
    return mk(name,bm,mat,bevel)
def cyl(name,x,yp,z0,r,h,mat,axis='Z',seg=40,r2=None,smooth=True):
    bm=bmesh.new(); bmesh.ops.create_cone(bm,cap_ends=True,segments=seg,radius1=r,radius2=r if r2 is None else r2,depth=h)
    rot={'Z':None,'X':mathutils.Matrix.Rotation(math.pi/2,4,'Y'),'Y':mathutils.Matrix.Rotation(math.pi/2,4,'X')}[axis]
    if rot: bmesh.ops.transform(bm,matrix=rot,verts=bm.verts)
    off=Vector((x,Y(yp),z0+h/2)) if axis=='Z' else Vector((x,Y(yp),z0))
    bmesh.ops.translate(bm,vec=off,verts=bm.verts)
    return mk(name,bm,mat,smooth=smooth)
def sphere(name,x,yp,z,r,mat):
    bm=bmesh.new(); bmesh.ops.create_uvsphere(bm,u_segments=32,v_segments=16,radius=r)
    bmesh.ops.translate(bm,vec=Vector((x,Y(yp),z)),verts=bm.verts); return mk(name,bm,mat,smooth=True)
# 窗：框 + 中梃 + 玻璃（沿 x 的墙 axis='x'，沿 y 的墙 axis='y'）
def window(axis,c,a0,a1,z0,z1,th,mull=1):
    fw=0.05; d=0.07
    def seg(u0,u1,za,zb,mat,dd=d):
        if axis=='x': box('win',u0,u1,c-dd/2,c+dd/2,za,zb,mat)
        else: box('win',c-dd/2,c+dd/2,u0,u1,za,zb,mat)
    seg(a0,a1,z0,z0+fw,FRAME); seg(a0,a1,z1-fw,z1,FRAME); seg(a0,a0+fw,z0,z1,FRAME); seg(a1-fw,a1,z0,z1,FRAME)
    for k in range(1,mull+1):
        u=a0+(a1-a0)*k/(mull+1); seg(u-0.025,u+0.025,z0,z1,FRAME)
    seg(a0+fw,a1-fw,z0+fw,z1-fw,GLASS,0.008)
    # 内窗台
    if z0>0.05:
        if axis=='x': box('sill',a0-0.05,a1+0.05,c-th/2-0.03 if c<5 else c-th/2-0.03,c-th/2+0.03,z0-0.03,z0,QUARTZ) if False else None
def wall_x(yc,th,x0,x1,ops,name='w'):
    ops=sorted(ops); cur=x0
    for a,b_,za,zb in ops:
        if a>cur: box(name,cur,a,yc-th/2,yc+th/2,0,H,WALL)
        if za>0: box(name,a,b_,yc-th/2,yc+th/2,0,za,WALL)
        box(name,a,b_,yc-th/2,yc+th/2,zb,H,WALL); cur=b_
        window('x',yc,a,b_,za,zb,th,mull=1 if b_-a>1.2 else 0)
    if x1>cur: box(name,cur,x1,yc-th/2,yc+th/2,0,H,WALL)
def wall_y(xc,th,y0,y1,ops,name='w',win=True):
    ops=sorted(ops); cur=y0
    for a,b_,za,zb in ops:
        if a>cur: box(name,xc-th/2,xc+th/2,cur,a,0,H,WALL)
        if za>0: box(name,xc-th/2,xc+th/2,a,b_,0,za,WALL)
        box(name,xc-th/2,xc+th/2,a,b_,zb,H,WALL); cur=b_
        if win: window('y',xc,a,b_,za,zb,th,mull=1 if b_-a>1.2 else 0)
    if y1>cur: box(name,xc-th/2,xc+th/2,cur,y1,0,H,WALL)
# 地面、顶面
box('floor',3.6,12.35,-0.1,11.0,-0.05,0.0,FLOOR)
box('ceiling',3.4,12.5,-0.3,11.2,H,H+0.12,CEIL)
# 墙
wall_x(0.0,0.24,7.38,12.35,[(8.6,10.9,1.05,2.45)])                 # 北墙（吧台窗）
wall_y(12.23,0.24,0.0,10.95,[(3.57,4.47,0.9,2.4)])                 # 东墙
wall_x(10.95,0.24,7.38,12.35,[(8.23,10.16,0.45,2.45)])              # 南墙（东跨）
wall_y(7.48,0.20,9.37,10.95,[(9.6,10.5,0.9,2.4)])                   # 东跨西墙南段（朝阳台的窗）
wall_x(9.49,0.24,3.59,7.58,[(4.37,6.25,0.0,2.4)])                   # 中跨南墙：重型移门
wall_y(3.69,0.20,0.0,9.61,[(3.55,4.35,0.0,2.1)],win=False)          # 西墙（西卧门）
wall_y(7.48,0.20,0.0,3.45,[])                                       # 楼梯间和水吧之间
wall_x(0.0,0.24,3.59,7.38,[])                                       # 楼梯间北墙
# 西卧门（关着，白色）
box('door',3.785,3.80,3.57,4.33,0.0,2.08,CABW,0.003); cyl('doorknob',3.83,4.22,1.0,0.012,0.12,CHROME,axis='X')
box('doorframe',3.78,3.82,3.52,3.57,0,2.13,CABW); box('doorframe',3.78,3.82,4.33,4.38,0,2.13,CABW); box('doorframe',3.78,3.82,3.52,4.38,2.08,2.13,CABW)
# 楼梯口吊轨玻璃移门 + 上方墙
for k in range(5):
    x=3.79+k*(3.59/4); box('gdm',x-0.02,x+0.02,3.38,3.43,0,2.4,FRAME)
box('gdr',3.79,7.38,3.38,3.43,2.36,2.4,FRAME); box('gdr',3.79,7.38,3.38,3.43,0,0.03,FRAME)
box('gdg',3.79,7.38,3.40,3.41,0.03,2.36,GLASS); box('gdh',3.79,7.38,3.30,3.45,2.4,H,WALL)
# 楼梯（玻璃门后）：东半上行踏步 + 中间扶手
for i in range(10):
    yf=3.25-i*0.26; box('step',5.62,7.38,yf-0.26,yf,0,(i+1)*0.15,CEIL)
box('stairwall',5.58,5.62,0.3,3.25,0,1.0,WALL); box('rail',5.585,5.615,0.3,3.25,1.0,1.04,BLACKM)
# 踢脚线
for args in [(7.58,12.11,0.12,0.132),(7.58,12.11,10.818,10.83),(3.79,4.37,9.358,9.37),(6.25,7.38,9.358,9.37)]:
    box('skirt',args[0],args[1],args[2],args[3],0,0.08,SKIRT)
for args in [(12.098,12.11,0.12,10.83),(7.58,7.592,9.37,10.83),(3.79,3.802,4.38,9.37),(7.58,7.592,0.12,3.45)]:
    box('skirt',args[0],args[1],args[2],args[3],0,0.08,SKIRT)
# 阳台 + 外景
box('balc',3.4,7.6,9.61,10.5,-0.08,-0.02,BALCF); box('balcrail',3.4,7.6,10.45,10.5,0,1.1,GLASS); box('balcrailtop',3.4,7.6,10.44,10.51,1.08,1.12,BLACKM)
box('ground',-60,80,-70,80,-7.0,-6.95,GROUND)
for (x0,x1,y0,y1,h) in [(14,22,-6,2,6),(20,30,4,12,8),(-12,-2,14,22,7),(2,10,18,26,9),(9,17,-16,-9,7),(-10,-1,-14,-6,6)]:
    box('house',x0,x1,y0,y1,-7,h-7,HOUSE); box('roof',x0-0.3,x1+0.3,y0-0.3,y1+0.3,h-7,h-6.7,ROOF)
# ---------- 水吧台（北墙） ----------
box('cab_sink',7.62,8.45,0.14,0.70,0.10,0.86,WALNUT,0.004); box('toe',7.66,8.45,0.16,0.66,0,0.10,BLACKM)
box('cab_aqua',9.60,10.88,0.14,0.70,0.10,0.86,WALNUT,0.004); box('toe',9.62,10.86,0.16,0.66,0,0.10,BLACKM)
for x in (8.035,10.24): box('seam',x-0.002,x+0.002,0.699,0.705,0.12,0.84,BLACKM)
box('back_knee',8.45,9.60,0.12,0.16,0,0.86,WALNUT)
box('top',7.60,10.90,0.12,0.74,0.86,0.90,QUARTZ,0.003)
box('sink',7.82,8.30,0.26,0.62,0.86,0.905,STEEL); box('sinkin',7.85,8.27,0.29,0.59,0.70,0.906,pmat('sinkin',(0.3,0.3,0.31),0.3,1.0))
cyl('faucet',8.06,0.22,0.90,0.014,0.30,CHROME); cyl('spout',8.06,0.22,1.19,0.012,0.17,CHROME,axis='Y')
# 鱼缸
box('aqtank',9.68,10.82,0.20,0.62,0.90,1.50,GLASS); box('aqwater',9.69,10.81,0.21,0.61,0.92,1.44,WATER)
box('aqgravel',9.69,10.81,0.21,0.61,0.905,0.95,GRAVEL); box('aqlid',9.68,10.82,0.20,0.62,1.50,1.53,BLACKM)
box('aqbase',9.68,10.82,0.20,0.62,0.90,0.915,BLACKM)
import random; random.seed(3)
for i in range(16):
    x=random.uniform(9.75,10.75); yp=random.uniform(0.28,0.55); h=random.uniform(0.12,0.38)
    cyl('aqp',x,yp,0.95,random.uniform(0.008,0.02),h,PLANTG,seg=8,r2=0.003)
for i in range(7):
    o=sphere('fish',random.uniform(9.8,10.7),random.uniform(0.3,0.5),random.uniform(1.05,1.35),0.018,pmat('fishc',(0.9,0.35,0.05),0.3)); o.scale=(2.0,0.6,0.9)
# 复古冰箱
fr=box('fridge',10.95,11.55,0.16,0.82,0.03,1.55,FRIDGE,0.045); box('frgap',10.952,11.548,0.82,0.825,1.02,1.035,pmat('gap',(0.3,0.27,0.2),0.5))
cyl('frhandle',11.0,0.86,1.12,0.012,0.36,CHROME); cyl('frhandle2',11.0,0.86,0.62,0.012,0.30,CHROME)
for x in (11.0,11.5): cyl('frleg',x,0.75,0.0,0.02,0.04,CHROME)
# 吧椅（Poly Haven）
def append(blend,filt=None):
    with bpy.data.libraries.load(os.path.join(D,'ph',blend),link=False) as (s,d): d.objects=[n for n in s.objects if (filt is None or filt(n))]
    for o in d.objects: sc.collection.objects.link(o)
    return list(d.objects)
for x in (8.75,9.32):
    for o in append('bar_chair_round_01/bar_chair_round_01.blend'):
        o.location=(x,Y(1.02),0); o.scale=(0.9,0.9,0.9)
# ---------- DIY 区、鸟笼、零配件柜 ----------
box('diytop',9.2,10.7,1.93,2.63,0.72,0.76,OAK,0.004)
for (x,yp) in [(9.25,1.98),(10.65,1.98),(9.25,2.58),(10.65,2.58)]: box('diyleg',x-0.025,x+0.025,yp-0.025,yp+0.025,0,0.72,BLACKM)
box('diyshelf',9.25,10.65,1.98,2.58,0.18,0.20,OAK)
box('cutmat',9.45,10.05,2.05,2.45,0.76,0.763,pmat('cutmat',(0.05,0.25,0.15),0.7))
box('organizer',10.15,10.6,2.30,2.58,0.76,0.86,pmat('org',(0.12,0.12,0.13),0.5),0.004)
for i in range(4): box('drawer',10.17+i*0.108,10.17+i*0.108+0.1,2.579,2.585,0.775,0.845,pmat('drw',(0.7,0.7,0.68),0.4))
cyl('mug',9.35,2.5,0.76,0.04,0.09,pmat('mug',(0.9,0.9,0.88),0.2))
for x in (9.6,10.3):
    for o in append('metal_stool_02/metal_stool_02.blend'): o.location=(x,Y(3.0),0); o.rotation_euler=(0,0,0.3)
box('birdbase',7.62,8.12,1.62,2.48,0.0,0.75,BLACKM,0.003); box('birdtray',7.60,8.14,1.60,2.50,0.75,0.80,CABW,0.005)
x0,x1,y0,y1,zb,zt=7.62,8.12,1.62,2.48,0.80,1.62
pts=[]; st=0.028
for k in range(int((x1-x0)/st)+1): pts+= [(x0+k*st,y0),(x0+k*st,y1)]
for k in range(1,int((y1-y0)/st)): pts+= [(x0,y0+k*st),(x1,y0+k*st)]
for (x,yp) in pts: box('bar',x-0.002,x+0.002,yp-0.002,yp+0.002,zb,zt,BIRDW)
for z in (zb+0.01,zb+0.35,zt-0.01):
    for (a,b_,c_,d_) in [(x0,x1,y0-0.004,y0+0.004),(x0,x1,y1-0.004,y1+0.004),(x0-0.004,x0+0.004,y0,y1),(x1-0.004,x1+0.004,y0,y1)]: box('ring',a,b_,c_,d_,z-0.006,z+0.006,BIRDW)
box('cagetop',x0-0.01,x1+0.01,y0-0.01,y1+0.01,zt,zt+0.03,BIRDW,0.005); cyl('cagehook',(x0+x1)/2,(y0+y1)/2,zt+0.03,0.03,0.08,BIRDW,r2=0.008)
cyl('perch',7.87,2.05,1.15,0.008,0.5,OAK,axis='Y')
for yp in (1.56,2.46):
    box('partcab',11.66,12.11,yp,yp+0.9,0.0,2.0,CABW,0.003); box('seam',11.655,11.66,yp+0.449,yp+0.451,0.05,1.98,pmat('seam2',(0.4,0.4,0.4),0.5))
    for d_ in (0.42,0.48): box('handle',11.64,11.655,yp+d_-0.004,yp+d_+0.004,0.9,1.25,BLACKM)
# 挂钟（Poly Haven）
for o in append('wall_clock/wall_clock.blend'):
    o.location=(7.60,Y(2.05),2.2); o.rotation_euler=(0,0,math.pi/2)
# 发财树
cyl('pot',11.84,0.55,0.0,0.2,0.42,POT,r2=0.17); cyl('soil',11.84,0.55,0.40,0.18,0.02,SOIL)
for o in append('pachira_aquatica_01/pachira_aquatica_01.blend',lambda n:n.endswith('_d')):
    o.location=(o.location.x+11.84-4.06,o.location.y+Y(0.55)-0.10,o.location.z+0.41)
# ---------- 台球区 ----------
cx,cyp=9.45,7.95; LX,LY=1.57,2.84
box('apron',cx-LX/2,cx+LX/2,cyp-LY/2,cyp+LY/2,0.56,0.76,WALNUT,0.01)
box('bed',cx-LX/2+0.15,cx+LX/2-0.15,cyp-LY/2+0.15,cyp+LY/2-0.15,0.70,0.775,FELT)
rw=0.15
for (x0,x1,y0,y1) in [(cx-LX/2,cx+LX/2,cyp-LY/2,cyp-LY/2+rw),(cx-LX/2,cx+LX/2,cyp+LY/2-rw,cyp+LY/2),(cx-LX/2,cx-LX/2+rw,cyp-LY/2,cyp+LY/2),(cx+LX/2-rw,cx+LX/2,cyp-LY/2,cyp+LY/2)]:
    box('rail',x0,x1,y0,y1,0.76,0.815,WALNUT,0.008)
for (x0,x1,y0,y1) in [(cx-LX/2+rw-0.04,cx+LX/2-rw+0.04,cyp-LY/2+rw-0.04,cyp-LY/2+rw),(cx-LX/2+rw-0.04,cx+LX/2-rw+0.04,cyp+LY/2-rw,cyp+LY/2-rw+0.04),
                      (cx-LX/2+rw-0.04,cx-LX/2+rw,cyp-LY/2+rw,cyp+LY/2-rw),(cx+LX/2-rw,cx+LX/2-rw+0.04,cyp-LY/2+rw,cyp+LY/2-rw)]:
    box('cushion',x0,x1,y0,y1,0.775,0.81,FELT,0.006)
for (dx,dy) in [(-1,-1),(1,-1),(-1,0),(1,0),(-1,1),(1,1)]:
    cyl('pocket',cx+dx*(LX/2-rw+0.01),cyp+dy*(LY/2-rw+0.01),0.772,0.062,0.046,POCKET)
for (dx,dy) in [(-1,-1),(1,-1),(-1,0),(1,0),(-1,1),(1,1)]:
    box('leg',cx+dx*(LX/2-0.22)-0.08,cx+dx*(LX/2-0.22)+0.08,cyp+dy*(LY/2-0.3)-0.08,cyp+dy*(LY/2-0.3)+0.08,0,0.56,WALNUT,0.01)
for dy in (-1,1): box('foot',cx-LX/2+0.1,cx+LX/2-0.1,cyp+dy*(LY/2-0.3)-0.06,cyp+dy*(LY/2-0.3)+0.06,0,0.06,WALNUT,0.01)
R=0.0286; z=0.775+R; cols=[(0.9,0.7,0.05),(0.05,0.15,0.6),(0.7,0.05,0.04),(0.3,0.05,0.4),(0.9,0.35,0.02),(0.03,0.35,0.1),(0.4,0.05,0.04),(0.01,0.01,0.01)]
k=0; fy=cyp+0.62
for row in range(5):
    for i in range(row+1):
        c=cols[k%8] if k!=4 else (0.01,0.01,0.01)
        sphere('ball',cx+(i-row/2)*2*R*1.01,fy+row*R*1.75,z,R,pmat('ball',c,0.06,0.0,**{'Coat Weight':1.0})); k+=1
sphere('cue',cx+0.1,cyp-0.65,z,R,pmat('cueb',(0.9,0.88,0.82),0.06))
cue=cyl('cuestick',0,0,0,0.0065,1.45,pmat('maple',(0.75,0.6,0.38),0.35),axis='Y',r2=0.015); cue.location=(cx-0.25,Y(cyp)+0.2,0.83); cue.rotation_euler=(0.02,0,0.5)
# 台球灯（长条吊灯）
box('lamp',cx-0.12,cx+0.12,cyp-0.85,cyp+0.85,1.80,1.88,BLACKM,0.01); box('lampdiff',cx-0.10,cx+0.10,cyp-0.83,cyp+0.83,1.795,1.80,LAMPE)
for dy in (-0.7,0.7): cyl('wire',cx,cyp+dy,1.88,0.002,H-1.88,BLACKM,seg=6)
ld=bpy.data.lights.new('billiard','AREA'); ld.shape='RECTANGLE'; ld.size=0.18; ld.size_y=1.6; ld.energy=110; ld.color=(1.0,0.88,0.74)
lo=bpy.data.objects.new('billiard',ld); lo.location=(cx,Y(cyp),1.79); sc.collection.objects.link(lo)
# 球杆架（东墙）
box('cuerack',12.06,12.11,7.25,8.35,1.25,1.33,WALNUT,0.004); box('cuerack2',12.03,12.11,7.25,8.35,0.18,0.24,WALNUT,0.004)
for i in range(5):
    yp=7.38+i*0.21; cyl('rackcue',12.075,yp,0.2,0.0065,1.42,pmat('maple2',(0.72,0.56,0.35),0.35),r2=0.014)
# ---------- 健身区（中跨） ----------
box('gymmat',5.05,7.36,4.55,6.45,0,0.015,RUBBER)
for (x,yp) in [(5.35,4.85),(7.30,4.85),(5.35,6.15),(7.30,6.15)]:
    box('upr',x-0.04,x+0.04,yp-0.04,yp+0.04,0.015,2.2,BLACKM,0.005)
for yp in (4.85,6.15): box('topx',5.31,7.34,yp-0.04,yp+0.04,2.12,2.2,BLACKM,0.005)
for x in (5.35,7.30): box('topy',x-0.04,x+0.04,4.81,6.19,2.12,2.2,BLACKM,0.005); box('basey',x-0.04,x+0.04,4.75,6.25,0.015,0.09,BLACKM,0.005)
for x in (5.62,7.03): cyl('smithrod',x,5.2,0.09,0.014,2.03,CHROME)
cyl('bar',5.0,5.2,1.28,0.014,2.7,CHROME,axis='X'); 
for (x,r) in [(5.08,0.225),(5.14,0.2),(7.56,0.225),(7.62,0.2)]: cyl('plate',x,5.2,1.28,r,0.045,RUBBER,axis='X')
for x in (5.62,7.03): box('hook',x-0.03,x+0.03,5.16,5.28,1.20,1.26,BLACKM)
box('stack',6.18,6.52,5.95,6.12,0.10,1.05,STEEL,0.004); 
for x in (6.16,6.54): cyl('guide',x,6.03,0.09,0.01,1.9,CHROME)
for x in (5.35,7.30): cyl('peg',x,6.20,0.5,0.02,0.25,CHROME,axis='Y')
for x,o_ in ((5.35,0),(7.30,0)): cyl('storeplate',x,6.42,0.5,0.225,0.05,RUBBER,axis='Y')
box('bench',6.20,6.50,4.95,6.05,0.40,0.47,LEATHER,0.02); box('benchleg',6.30,6.40,5.05,5.95,0.015,0.40,BLACKM)
box('benchfoot',6.12,6.58,5.0,5.1,0.015,0.06,BLACKM); box('benchfoot',6.12,6.58,5.9,6.0,0.015,0.06,BLACKM)
# 跑步机
box('tmdeck',4.28,5.0,7.20,8.95,0.0,0.18,BLACKM,0.02); box('tmbelt',4.36,4.92,7.45,8.90,0.18,0.20,RUBBER)
box('tmside',4.28,4.36,7.45,8.95,0.18,0.205,STEEL); box('tmside',4.92,5.0,7.45,8.95,0.18,0.205,STEEL)
box('tmhood',4.28,5.0,7.15,7.45,0.0,0.26,BLACKM,0.03)
for x in (4.32,4.96):
    u=box('tmup',x-0.03,x+0.03,7.22,7.30,0.2,1.25,BLACKM,0.01); u.rotation_euler=(0,0,0)
    box('tmhand',x-0.02,x+0.02,7.25,7.75,1.0,1.04,BLACKM,0.01)
cons=box('tmcons',4.30,4.98,7.18,7.45,1.20,1.30,BLACKM,0.02); 
box('tmscreen',4.45,4.83,7.28,7.42,1.30,1.302,emismat('screen',(0.1,0.3,0.5),1.5))
# 自由训练区
box('trainmat',5.55,6.95,7.40,8.75,0,0.012,MATG); box('yogamat',5.75,6.35,7.55,8.95,0.012,0.018,YOGA,0.004)
cyl('roller',6.6,7.7,0.012,0.075,0.45,pmat('roller',(0.1,0.3,0.7),0.6),axis='X'); 
sphere('kb',6.7,8.3,0.13,0.11,BLACKM); 
t=bpy.ops.mesh.primitive_torus_add(major_radius=0.07,minor_radius=0.013,location=(6.7,Y(8.3),0.26),rotation=(math.pi/2,0,0)); bpy.context.object.data.materials.append(BLACKM)
# 哑铃架（南墙）
box('dbrack',6.25,7.05,8.95,9.30,0,0.06,BLACKM); 
for x in (6.28,7.02):
    box('dbup',x-0.02,x+0.02,9.0,9.04,0,0.85,BLACKM); box('dbup',x-0.02,x+0.02,9.25,9.29,0,0.70,BLACKM)
box('dbt1',6.25,7.05,9.0,9.29,0.70,0.73,BLACKM); box('dbt2',6.25,7.05,9.0,9.29,0.38,0.41,BLACKM)
for tier,zz in ((0,0.73),(1,0.41)):
    for i in range(5):
        x=6.36+i*0.15; r=0.045+i*0.008+tier*0.01
        cyl('dbh',x,9.14,zz+r,0.015,0.13,CHROME,axis='Y')
        for dy in (-0.105,0.065): cyl('dbhead',x,9.14+dy+0.02,zz+r,r,0.06,RUBBER,axis='Y',seg=6)
# 镜子（西墙）
box('mirror',3.80,3.81,4.95,8.85,0.25,2.15,MIRROR); 
for (y0,y1,z0,z1) in [(4.93,8.87,0.23,0.25),(4.93,8.87,2.15,2.17),(4.93,4.95,0.23,2.17),(8.85,8.87,0.23,2.17)]: box('mframe',3.80,3.815,y0,y1,z0,z1,BLACKM)
# 绿植
for o in append('potted_plant_02/potted_plant_02.blend'): o.location=(o.location.x+4.2,o.location.y+Y(3.85),o.location.z)

# ---------- 追加：台灯、飞镖盘、窗帘、空调出风口、开关插座、楼梯灯 ----------
def append_group(blend,loc,rotz=0.0,scale=1.0):
    with bpy.data.libraries.load(os.path.join(D,'ph',blend),link=False) as (s_,d_): d_.objects=[n for n in s_.objects if not n.startswith('wdg_')]
    root=bpy.data.objects.new('grp',None); sc.collection.objects.link(root)
    for o in d_.objects:
        sc.collection.objects.link(o)
        if o.parent is None: o.parent=root
    root.location=loc; root.rotation_euler=(0,0,rotz); root.scale=(scale,scale,scale); return root
append_group('desk_lamp_arm_01/desk_lamp_arm_01.blend',(9.35,Y(2.1),0.76+0.063),rotz=math.radians(-120),scale=0.9)
for o in append('dartboard/dartboard.blend'):
    o.location=(12.105,Y(5.6),1.73); o.rotation_euler=(0,0,-math.pi/2)
box('dartsurround',12.09,12.11,5.15,6.05,1.28,2.18,pmat('dsur',(0.06,0.06,0.065),0.7),0.003)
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
def curtain(axis,c,a0,a1,inward,z0=0.015,z1=H-0.04,amp=0.035,per=0.15):
    bm=bmesh.new(); n=max(4,int((a1-a0)/0.015)); rows=[]
    for j,z in enumerate((z0,(z0+z1)/2,z1)):
        row=[]
        for i in range(n+1):
            u=a0+(a1-a0)*i/n; w=amp*math.sin(2*math.pi*(u-a0)/per)*(1.0 if j>0 else 1.15)
            if axis=='x': row.append(bm.verts.new((u,Y(c+inward*(0.16+w)),z)))
            else: row.append(bm.verts.new((c+inward*(0.16+w),Y(u),z)))
        rows.append(row)
    for j in range(2):
        for i in range(n): bm.faces.new((rows[j][i],rows[j][i+1],rows[j+1][i+1],rows[j+1][i]))
    o=mk('curtain',bm,SHEER,smooth=True)
    if axis=='x': box('track',a0-0.05,a1+0.05,c+inward*0.12-0.02 if inward>0 else c+inward*0.20,c+inward*0.12+0.02 if inward>0 else c+inward*0.12,H-0.04,H,pmat('trk',(0.85,0.85,0.84),0.4))
    return o
# 东跨南窗（两侧收拢）、东墙窗、东跨西南窗、中跨阳台移门两侧
curtain('x',10.95,7.70,8.55,-1); curtain('x',10.95,9.85,10.70,-1)
curtain('y',12.23,3.30,3.75,-1); curtain('y',12.23,4.30,4.75,-1)
curtain('y',7.48,9.45,10.10,+1)
curtain('x',9.49,3.82,4.70,-1); curtain('x',9.49,5.95,6.95,-1)
# 吧台窗：半落的白色卷帘
box('roller',8.6,10.9,0.14,0.20,1.85,2.45,pmat('roller2',(0.9,0.89,0.86),0.8)); box('rollerbar',8.6,10.9,0.14,0.21,1.82,1.85,CABW)
# 中央空调线型出风口
VENT=pmat('vent',(0.05,0.05,0.055),0.6)
for (x0,x1,y0,y1) in [(8.2,9.8,0.55,0.70),(10.2,11.8,0.55,0.70),(11.75,11.9,5.0,6.6),(4.1,5.7,9.0,9.15)]:
    box('ventframe',x0-0.02,x1+0.02,y0-0.02,y1+0.02,H-0.004,H,CABW); box('vent',x0,x1,y0,y1,H-0.006,H-0.003,VENT)
# 开关、插座
PLATE=pmat('plate',(0.88,0.88,0.86),0.3)
for (x,yp,z,ax) in [(12.10,9.2,1.3,'y'),(12.10,9.2,0.3,'y'),(12.10,2.2,0.3,'y'),(7.59,1.2,1.3,'y'),(3.81,4.6,1.3,'y'),(3.81,9.0,0.3,'y'),(9.0,10.82,0.3,'x'),(7.0,9.36,1.3,'x')]:
    if ax=='y': box('plate',x-0.006,x+0.006,yp-0.043,yp+0.043,z-0.043,z+0.043,PLATE,0.002)
    else: box('plate',x-0.043,x+0.043,yp-0.006,yp+0.006,z-0.043,z+0.043,PLATE,0.002)
# 楼梯间灯
pl=bpy.data.lights.new('stair','POINT'); pl.energy=60; pl.shadow_soft_size=0.3; pl.color=(1.0,0.9,0.78)
plo=bpy.data.objects.new('stair',pl); plo.location=(6.0,Y(1.8),2.6); sc.collection.objects.link(plo)

# ---------- 射灯 ----------
spots=[(x,yp) for x in (8.4,9.85,11.3) for yp in (1.3,3.0,4.7,6.3,9.6)]+[(x,yp) for x in (8.4,11.3) for yp in (7.95,)]+[(x,yp) for x in (4.75,6.45) for yp in (4.3,5.9,7.5,8.9)]
for (x,yp) in spots:
    cyl('dlring',x,yp,H-0.005,0.045,0.006,CABW); cyl('dlemit',x,yp,H-0.006,0.03,0.002,DLE)
    l=bpy.data.lights.new('dl','SPOT'); l.energy=28; l.spot_size=math.radians(75); l.spot_blend=0.7; l.shadow_soft_size=0.03; l.color=(1.0,0.90,0.78)
    o=bpy.data.objects.new('dl',l); o.location=(x,Y(yp),H-0.02); sc.collection.objects.link(o)
# ---------- 日光 ----------
sun=bpy.data.lights.new('sun','SUN'); sun.energy=3.2; sun.angle=math.radians(0.6); sun.color=(1.0,0.95,0.88)
so=bpy.data.objects.new('sun',sun); sc.collection.objects.link(so)
s=Vector((math.sin(math.radians(28))*math.cos(math.radians(32)),-math.cos(math.radians(28))*math.cos(math.radians(32)),math.sin(math.radians(32))))
so.rotation_euler=(-s).to_track_quat('-Z','Y').to_euler()
w=bpy.data.worlds.new('w'); sc.world=w
try: w.use_nodes=True
except Exception: pass
wn=w.node_tree; bg=wn.nodes['Background']
try:
    sk=wn.nodes.new('ShaderNodeTexSky'); sk.sky_type='NISHITA'; sk.sun_disc=False; sk.sun_elevation=math.radians(32); sk.sun_rotation=math.radians(180-28)
    wn.links.new(sk.outputs['Color'],bg.inputs['Color']); bg.inputs['Strength'].default_value=0.35
except Exception as e:
    print('sky fallback',e); bg.inputs['Color'].default_value=(0.62,0.74,0.95,1); bg.inputs['Strength'].default_value=1.4
# ---------- 相机 ----------
cam=bpy.data.cameras.new('cam'); cam.sensor_width=36
co=bpy.data.objects.new('cam',cam); sc.collection.objects.link(co); sc.camera=co
if CAM=='A':   # 东南角看西北：台球桌、水吧台、DIY 区、健身区
    co.location=(11.80,Y(10.55),1.42); co.rotation_euler=(math.radians(90),0,math.radians(34)); cam.lens=19; cam.shift_y=-0.05; cam.shift_x=0.0
else:          # 东北角看西南：台球桌、健身区、阳台移门
    co.location=(11.15,Y(1.30),1.42); co.rotation_euler=(math.radians(90),0,math.radians(143)); cam.lens=18; cam.shift_y=-0.05
# ---------- 渲染 ----------
r=sc.render; r.engine='CYCLES'; r.resolution_x=RESX; r.resolution_y=int(RESX*9/16); r.resolution_percentage=100
cy=sc.cycles; cy.device='CPU'; cy.samples=SPP; cy.use_adaptive_sampling=True; cy.adaptive_threshold=0.02
cy.max_bounces=10; cy.diffuse_bounces=5; cy.glossy_bounces=5; cy.transmission_bounces=10; cy.transparent_max_bounces=12
cy.caustics_reflective=False; cy.caustics_refractive=False; cy.sample_clamp_indirect=8.0; cy.blur_glossy=1.0
try:
    cy.use_denoising=True; cy.denoiser='OPENIMAGEDENOISE'
except Exception as e: print('denoise',e)
vs=sc.view_settings
try: vs.view_transform='AgX'
except Exception: pass
for lk in (A.get('look','AgX - Base Contrast'),'AgX - Base Contrast','None'):
    try: vs.look=lk; break
    except Exception: pass
vs.exposure=float(A.get('exp','0.0'))
r.image_settings.file_format='PNG'; r.filepath=os.path.join(D,OUT)
bpy.ops.render.render(write_still=True)
print('done',r.filepath)
