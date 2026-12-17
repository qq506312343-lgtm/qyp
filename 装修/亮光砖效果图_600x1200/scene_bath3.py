# 卫生间效果图：按瓷砖店 3 楼卫排版（墙地 600x1200 维罗纳灰），finish=gloss 亮光 / soft 柔光
import bpy, bmesh, math, sys, os
from mathutils import Vector
A=dict(a.split('=',1) for a in sys.argv[sys.argv.index('--')+1:]) if '--' in sys.argv else {}
FIN=A.get('finish','gloss'); TX=A.get('tex',''); FTX=A.get('ftex',TX); SPP=int(A.get('spp','32')); RESX=int(A.get('res','640')); OUT=A.get('out','test.png')
D=os.path.dirname(os.path.abspath(__file__))
bpy.ops.wm.read_factory_settings(use_empty=True)
sc=bpy.context.scene
W=3.415; L=1.74; H=2.40
def newmat(name):
    m=bpy.data.materials.new(name)
    try: m.use_nodes=True
    except Exception: pass
    return m
def pmat(name,col,rough=0.5,metal=0.0,**kw):
    m=newmat(name); b=m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value=(*col,1); b.inputs['Roughness'].default_value=rough; b.inputs['Metallic'].default_value=metal
    for k,v in kw.items(): b.inputs[k].default_value=v
    return m
def emismat(name,col,s):
    m=newmat(name); nt=m.node_tree; nt.nodes.clear(); o=nt.nodes.new('ShaderNodeOutputMaterial'); e=nt.nodes.new('ShaderNodeEmission')
    e.inputs['Color'].default_value=(*col,1); e.inputs['Strength'].default_value=s; nt.links.new(e.outputs[0],o.inputs['Surface']); return m
def glassmat(name,tint=(1,1,1)):
    m=newmat(name); nt=m.node_tree; nt.nodes.clear()
    out=nt.nodes.new('ShaderNodeOutputMaterial'); mix=nt.nodes.new('ShaderNodeMixShader')
    g=nt.nodes.new('ShaderNodeBsdfGlass'); g.inputs['Color'].default_value=(*tint,1); g.inputs['IOR'].default_value=1.5; g.inputs['Roughness'].default_value=0.0
    tr=nt.nodes.new('ShaderNodeBsdfTransparent'); tr.inputs['Color'].default_value=(*tint,1)
    lp=nt.nodes.new('ShaderNodeLightPath')
    nt.links.new(lp.outputs['Is Shadow Ray'],mix.inputs['Fac']); nt.links.new(g.outputs[0],mix.inputs[1]); nt.links.new(tr.outputs[0],mix.inputs[2])
    nt.links.new(mix.outputs[0],out.inputs['Surface']); return m
def frosted(name):
    m=newmat(name); nt=m.node_tree; nt.nodes.clear()
    out=nt.nodes.new('ShaderNodeOutputMaterial'); mix=nt.nodes.new('ShaderNodeMixShader'); mix.inputs['Fac'].default_value=0.10
    t=nt.nodes.new('ShaderNodeBsdfTranslucent'); t.inputs['Color'].default_value=(0.92,0.93,0.93,1)
    gl=nt.nodes.new('ShaderNodeBsdfGlossy'); gl.inputs['Roughness'].default_value=0.04
    nt.links.new(t.outputs[0],mix.inputs[1]); nt.links.new(gl.outputs[0],mix.inputs[2]); nt.links.new(mix.outputs[0],out.inputs['Surface']); return m
def tilemat(name,img,ax_u,u0,u1,ax_v,v0,v1,rep=False,tx=None):
    m=newmat(name); nt=m.node_tree; b=nt.nodes['Principled BSDF']; L_=nt.links.new
    tc=nt.nodes.new('ShaderNodeTexCoord'); sp=nt.nodes.new('ShaderNodeSeparateXYZ'); L_(tc.outputs['Object'],sp.inputs[0])
    def rng(ax,a,b_):
        r=nt.nodes.new('ShaderNodeMapRange'); r.clamp=False; r.inputs['From Min'].default_value=a; r.inputs['From Max'].default_value=b_
        L_(sp.outputs[ax],r.inputs['Value']); return r
    cb=nt.nodes.new('ShaderNodeCombineXYZ'); L_(rng(ax_u,u0,u1).outputs[0],cb.inputs['X']); L_(rng(ax_v,v0,v1).outputs[0],cb.inputs['Y'])
    def tex(fn,cs,interp):
        n=nt.nodes.new('ShaderNodeTexImage'); n.image=bpy.data.images.load(os.path.join(D,'tx_'+(tx or TX) if (tx or TX) else '',fn)); n.image.colorspace_settings.name=cs
        n.interpolation=interp; n.extension='REPEAT' if rep else 'EXTEND'; L_(cb.outputs[0],n.inputs['Vector']); return n
    col=tex(img+'.png','sRGB','Cubic'); mk=tex(img+'_mask.png','Non-Color','Linear')
    L_(col.outputs['Color'],b.inputs['Base Color'])
    nz=nt.nodes.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value=1.2; L_(tc.outputs['Object'],nz.inputs['Vector'])
    rr=nt.nodes.new('ShaderNodeMapRange')
    lo,hi=(0.025,0.045) if FIN=='gloss' else (0.27,0.33)
    rr.inputs['To Min'].default_value=lo; rr.inputs['To Max'].default_value=hi; L_(nz.outputs['Fac'],rr.inputs['Value'])
    mx=nt.nodes.new('ShaderNodeMix'); mx.data_type='FLOAT'; L_(mk.outputs['Color'],mx.inputs['Factor']); L_(rr.outputs[0],mx.inputs['A']); mx.inputs['B'].default_value=0.8
    L_(mx.outputs['Result'],b.inputs['Roughness'])
    # 缝略凹 + 大砖轻微不平（亮光砖反光里能看出来）
    inv=nt.nodes.new('ShaderNodeMath'); inv.operation='SUBTRACT'; inv.inputs[0].default_value=1.0; L_(mk.outputs['Color'],inv.inputs[1])
    nz2=nt.nodes.new('ShaderNodeTexNoise'); nz2.inputs['Scale'].default_value=0.9; nz2.inputs['Detail'].default_value=1.0; L_(tc.outputs['Object'],nz2.inputs['Vector'])
    bp1=nt.nodes.new('ShaderNodeBump'); bp1.inputs['Strength'].default_value=0.06; bp1.inputs['Distance'].default_value=0.002; L_(nz2.outputs['Fac'],bp1.inputs['Height'])
    bp2=nt.nodes.new('ShaderNodeBump'); bp2.inputs['Strength'].default_value=0.6; bp2.inputs['Distance'].default_value=0.0008; L_(inv.outputs[0],bp2.inputs['Height']); L_(bp1.outputs[0],bp2.inputs['Normal'])
    L_(bp2.outputs[0],b.inputs['Normal'])
    return m
FLOOR=tilemat('floor','floor','X',0,W,'Y',0,L,tx=FTX)
WS=tilemat('wS','wall_S','X',0,W,'Z',0,2.4); WN=tilemat('wN','wall_N','X',0,W,'Z',0,2.4)
WE=tilemat('wE','wall_E','Y',0,L,'Z',0,2.4); WW=tilemat('wW','wall_W','Y',0,L,'Z',0,2.4)
REVV=tilemat('revV','reveal','Z',0,1.2,'Y',-0.1,1.1,rep=True)   # 窗洞两侧：长条竖向
REVH=tilemat('revH','reveal','X',0,1.2,'Y',-0.1,1.1,rep=True)   # 窗台、窗顶
CEIL=pmat('ceil',(0.86,0.86,0.85),0.8); PAINT=pmat('paint',(0.80,0.79,0.76),0.8)
FRAME=pmat('frame',(0.06,0.062,0.066),0.4,0.6); BLACK=pmat('black',(0.015,0.015,0.016),0.32,0.8)
STONE=pmat('stone',(0.02,0.02,0.021),0.2); CERAM=pmat('ceram',(0.86,0.86,0.85),0.06)
QUARTZ=pmat('quartz',(0.85,0.84,0.81),0.15); MIRROR=pmat('mirror',(0.93,0.93,0.93),0.01,1.0)
GLASS=glassmat('glass',(0.96,0.985,0.98)); FROST=frosted('frost')
TOWEL=pmat('towel',(0.60,0.58,0.54),0.95); LEAF=pmat('leaf',(0.05,0.20,0.06),0.6); POTM=pmat('potm',(0.80,0.78,0.74),0.5)
LED=emismat('led',(1.0,0.93,0.84),6.0); DL=emismat('dl',(1.0,0.95,0.88),40.0); HALLF=pmat('hallf',(0.30,0.20,0.12),0.5)
# 木纹（胡桃色）
WOOD=newmat('wood'); nt=WOOD.node_tree; b=nt.nodes['Principled BSDF']
tc=nt.nodes.new('ShaderNodeTexCoord'); im=nt.nodes.new('ShaderNodeTexImage')
im.image=bpy.data.images.load(os.path.join(D,'..','ph','oak_veneer_01','diff.jpg')); im.projection='BOX'; im.projection_blend=0.2
mp=nt.nodes.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value=(1.5,1.5,1.5); nt.links.new(tc.outputs['Object'],mp.inputs['Vector']); nt.links.new(mp.outputs[0],im.inputs['Vector'])
mx=nt.nodes.new('ShaderNodeMix'); mx.data_type='RGBA'; mx.blend_type='MULTIPLY'; mx.inputs['Factor'].default_value=1; mx.inputs['B'].default_value=(0.36,0.22,0.13,1)
nt.links.new(im.outputs['Color'],mx.inputs['A']); nt.links.new(mx.outputs['Result'],b.inputs['Base Color']); b.inputs['Roughness'].default_value=0.45
# ---------- 几何 ----------
def mk(name,bm,mat,bevel=0.0,seg=3):
    me=bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    o=bpy.data.objects.new(name,me); sc.collection.objects.link(o); me.materials.append(mat)
    if bevel>0:
        md=o.modifiers.new('bev','BEVEL'); md.width=bevel; md.segments=seg; md.limit_method='ANGLE'
        for p in me.polygons: p.use_smooth=True
        try: o.modifiers.new('wn','WEIGHTED_NORMAL')
        except Exception: pass
    return o
def box(name,x0,x1,y0,y1,z0,z1,mat,bevel=0.0,seg=3):
    bm=bmesh.new(); bmesh.ops.create_cube(bm,size=1.0)
    for v in bm.verts:
        v.co.x=x0+(v.co.x+0.5)*(x1-x0); v.co.y=y0+(v.co.y+0.5)*(y1-y0); v.co.z=z0+(v.co.z+0.5)*(z1-z0)
    return mk(name,bm,mat,bevel,seg)
def cyl(name,x,y,z0,r,h,mat,axis='Z',seg=32):
    bm=bmesh.new(); bmesh.ops.create_cone(bm,cap_ends=True,segments=seg,radius1=r,radius2=r,depth=h)
    if axis=='X': bmesh.ops.rotate(bm,verts=bm.verts,cent=(0,0,0),matrix=__import__('mathutils').Matrix.Rotation(math.pi/2,3,'Y'))
    if axis=='Y': bmesh.ops.rotate(bm,verts=bm.verts,cent=(0,0,0),matrix=__import__('mathutils').Matrix.Rotation(math.pi/2,3,'X'))
    off=Vector((x,y,z0+h/2)) if axis=='Z' else Vector((x+h/2,y,z0)) if axis=='X' else Vector((x,y+h/2,z0))
    bmesh.ops.translate(bm,vec=off,verts=bm.verts)
    o=mk(name,bm,mat)
    for p in o.data.polygons: p.use_smooth=True
    return o
def panel(p0,p1,z0,z1,t,mat):
    (x0,y0),(x1,y1)=p0,p1; dx,dy=x1-x0,y1-y0; n=math.hypot(dx,dy); nx,ny=-dy/n*t/2,dx/n*t/2
    bm=bmesh.new(); vs=[bm.verts.new(v) for v in [(x0+nx,y0+ny,z0),(x1+nx,y1+ny,z0),(x1-nx,y1-ny,z0),(x0-nx,y0-ny,z0),
                                                    (x0+nx,y0+ny,z1),(x1+nx,y1+ny,z1),(x1-nx,y1-ny,z1),(x0-nx,y0-ny,z1)]]
    for f in ((0,1,2,3),(7,6,5,4),(0,4,5,1),(1,5,6,2),(2,6,7,3),(3,7,4,0)): bm.faces.new([vs[i] for i in f])
    bmesh.ops.recalc_face_normals(bm,faces=bm.faces); return mk('panel',bm,mat)
T=0.24
box('floor',-T,W+T,-T,L+T,-0.06,0.0,FLOOR)
box('ceil',-T,W+T,-T,L+T,H,H+0.06,CEIL)
# 南墙（两扇窗）
WINS=[(0.675,1.365),(1.960,2.660)]; Z0,Z1=0.90,H
cur=-T
for a,b_ in WINS:
    box('wS',cur,a,-T,0,0,H,WS); box('wS',a,b_,-T,0,0,Z0,WS); cur=b_
box('wS',cur,W+T,-T,0,0,H,WS)
for a,b_ in WINS:
    rv=0.10; e=0.012
    box('rev',a,a+e,-rv,0,Z0,Z1,REVV); box('rev',b_-e,b_,-rv,0,Z0,Z1,REVV)
    box('rev',a,b_,-rv,0,Z0,Z0+e,REVH); box('rev',a,b_,-rv,0,Z1-e,Z1,REVH)
    # 窗框：外框 + 中间横档（上亮子固定、下面平开）
    f=0.05; y0,y1=-0.17,-0.10
    box('fr',a,b_,y0,y1,Z0,Z0+f,FRAME); box('fr',a,b_,y0,y1,Z1-f-e,Z1-e,FRAME)
    box('fr',a+e,a+e+f,y0,y1,Z0,Z1,FRAME); box('fr',b_-e-f,b_-e,y0,y1,Z0,Z1,FRAME)
    box('fr',a,b_,y0,y1,1.93,1.98,FRAME)
    box('fg',a+e+f,b_-e-f,-0.14,-0.132,Z0+f,Z1-f,FROST)
    box('hdl',b_-e-f-0.02,b_-e-f+0.005,y1,y1+0.03,1.30,1.45,BLACK,0.006)
    # 窗台上一盆绿植（西窗）
box('pot',0.93,1.05,-0.085,-0.02,Z0+e,Z0+e+0.10,POTM,0.01)
for k,(dx,dz,s) in enumerate([(0,0.16,0.07),(-0.03,0.21,0.05),(0.035,0.20,0.055),(0.0,0.26,0.045)]):
    bm=bmesh.new(); bmesh.ops.create_icosphere(bm,subdivisions=2,radius=s)
    bmesh.ops.translate(bm,vec=Vector((0.99+dx,-0.05,Z0+e+dz)),verts=bm.verts); mk('leaf',bm,LEAF)
# 东、西墙
box('wE',W,W+T,-T,L+T,0,H,WE); box('wW',-T,0,-T,L+T,0,H,WW)
# 北墙（门洞，相机在门口）
DX0,DX1,DZ=1.31,2.11,2.10
box('wN',-T,DX0,L,L+T,0,H,WN); box('wN',DX1,W+T,L,L+T,0,H,WN); box('wN',DX0,DX1,L,L+T,DZ,H,WN)
box('casing',DX0-0.01,DX0+0.01,L,L+T,0,DZ,WOOD); box('casing',DX1-0.01,DX1+0.01,L,L+T,0,DZ,WOOD)
box('hall',0.5,3.0,L+T,3.6,-0.06,0,HALLF); box('hallw',0.5,3.0,3.6,3.7,0,2.8,PAINT); box('hallc',0.5,3.0,L+T,3.7,2.6,2.7,CEIL)
box('hallsw',0.4,0.5,L+T,3.7,0,2.8,PAINT); box('hallse',3.0,3.1,L+T,3.7,0,2.8,PAINT)
# 淋浴房：东北角钻石形，8 mm 钢化玻璃 + 黑色五金 + 黑色石材挡水条
P=[(2.245,L),(2.245,L-0.459),(2.704,L-0.917),(W,L-0.917)]
for p0,p1 in zip(P[:-1],P[1:]):
    panel(p0,p1,0.0,0.035,0.05,STONE)
    panel(p0,p1,0.035,2.0,0.008,GLASS)
panel(P[1],P[2],1.97,2.0,0.02,BLACK)     # 门顶
box('prof',2.235,2.255,L-0.02,L,0.035,2.0,BLACK); box('prof',W-0.02,W,L-0.927,L-0.907,0.035,2.0,BLACK)
mx_,my_=(P[1][0]+P[2][0])/2,(P[1][1]+P[2][1])/2
for zz in (0.35,1.70): box('hinge',P[1][0]-0.02,P[1][0]+0.03,P[1][1]-0.04,P[1][1]+0.01,zz,zz+0.08,BLACK,0.004)
panel((P[2][0]-0.06,P[2][1]+0.05),(P[2][0]-0.06+0.001,P[2][1]+0.051),0.85,1.25,0.022,BLACK)
# 淋浴：东墙黑色花洒 + 长条地漏
cyl('col',W-0.06,1.30,0.95,0.012,1.10,BLACK); cyl('arm',W-0.06,1.30,2.04,0.010,0.32,BLACK,'X') if False else None
box('arm',W-0.38,W-0.05,1.29,1.31,2.03,2.05,BLACK,0.004); cyl('head',W-0.26,1.30,2.00,0.13,0.012,BLACK,seg=48)
box('mixer',W-0.06,W,1.25,1.35,1.02,1.10,BLACK,0.008)
box('drain',W-0.09,W-0.03,L-0.88,L-0.06,0.0,0.002,pmat('drn',(0.10,0.10,0.10),0.3,0.8))
# 马桶（一体式智能马桶，靠南墙东段）：按截面放样，圆润的蛋形座体
TXC=3.04
def loft(name,secs,mat,n=56,ex=2.6,cap_top=True):
    bm=bmesh.new(); rings=[]
    for (z,a,bb,yc) in secs:
        ring=[]
        for k in range(n):
            t=2*math.pi*k/n; c,s_=math.cos(t),math.sin(t)
            x=a*math.copysign(abs(c)**(2/ex),c); y=bb*math.copysign(abs(s_)**(2/ex),s_)
            ring.append(bm.verts.new((TXC+x,yc+y,z)))
        rings.append(ring)
    for r0,r1 in zip(rings[:-1],rings[1:]):
        for k in range(n): bm.faces.new((r0[k],r0[(k+1)%n],r1[(k+1)%n],r1[k]))
    bm.faces.new(rings[0][::-1])
    if cap_top: bm.faces.new(rings[-1])
    o=mk(name,bm,mat)
    for p in o.data.polygons: p.use_smooth=True
    return o
loft('body',[(0.0,0.125,0.215,0.33),(0.03,0.13,0.225,0.33),(0.15,0.14,0.245,0.335),(0.27,0.165,0.29,0.35),(0.35,0.18,0.31,0.355),(0.385,0.183,0.315,0.355),(0.392,0.181,0.312,0.355)],CERAM)
loft('seat',[(0.392,0.178,0.305,0.36),(0.405,0.180,0.308,0.36),(0.418,0.178,0.305,0.36)],CERAM)
loft('lid',[(0.418,0.172,0.29,0.37),(0.432,0.170,0.287,0.37),(0.44,0.162,0.275,0.37)],CERAM)
box('back',TXC-0.19,TXC+0.19,0.0,0.20,0.30,0.50,CERAM,0.06,8)
box('btn',TXC+0.11,TXC+0.15,0.10,0.16,0.50,0.503,pmat('btnm',(0.6,0.6,0.62),0.3,0.8),0.004)
# 浴室柜（西墙，悬挂）+ 台上盆 + 入墙龙头 + 背光镜
VY0,VY1=0.55,1.45
box('cab',0.0,0.48,VY0,VY1,0.40,0.82,WOOD,0.004); box('top',0.0,0.50,VY0,VY1,0.82,0.85,QUARTZ,0.003)
box('undled',0.03,0.44,VY0+0.03,VY1-0.03,0.396,0.40,emismat('uled',(1.0,0.92,0.80),3.5))
box('gap',0.47,0.482,VY0+0.02,VY1-0.02,0.60,0.62,pmat('gapd',(0.02,0.015,0.01),0.6))
bm=bmesh.new(); bmesh.ops.create_cube(bm,size=1.0)
for v in bm.verts: v.co.x=0.27+v.co.x*0.32; v.co.y=1.0+v.co.y*0.46; v.co.z=0.915+v.co.z*0.13
top=[f for f in bm.faces if f.normal.z>0.9][0]
r=bmesh.ops.inset_region(bm,faces=[top],thickness=0.012,depth=0)
bmesh.ops.translate(bm,vec=Vector((0,0,-0.10)),verts=top.verts)
mk('basin',bm,CERAM,0.02,4)
cyl('spout',0.0,1.0,1.06,0.011,0.19,BLACK,'X'); box('plate',0.0,0.01,0.95,1.05,1.12,1.20,BLACK,0.003)
box('ledglow',0.0,0.004,0.64,1.36,1.14,1.90,LED)
box('mirror',0.022,0.032,0.62,1.38,1.12,1.92,MIRROR,0.003)
# 台面小物：洗手液瓶、托盘、漱口杯
box('tray',0.08,0.22,0.60,0.78,0.85,0.858,pmat('trayb',(0.03,0.03,0.03),0.3),0.003)
cyl('soap',0.12,0.66,0.858,0.03,0.15,pmat('amber',(0.25,0.12,0.04),0.15)); cyl('pump',0.12,0.66,1.008,0.012,0.03,BLACK)
cyl('cup',0.17,0.73,0.858,0.03,0.09,pmat('cupw',(0.75,0.74,0.72),0.2))
# 两窗之间：毛巾杆 + 毛巾
box('bar',1.47,1.86,0.05,0.065,1.45,1.465,BLACK,0.004)
for xx in (1.47,1.86): box('st',xx-0.008,xx+0.008,0.0,0.065,1.445,1.47,BLACK)
box('towel',1.52,1.81,0.045,0.072,0.98,1.47,TOWEL,0.012,3)
# 顶：筒灯 + 风暖浴霸
for (x,y) in ((0.75,1.0),(1.75,0.55),(2.58,1.52)):
    cyl('dl',x,y,H-0.003,0.035,0.002,DL)
    lt=bpy.data.lights.new('spot','SPOT'); lt.energy=9; lt.spot_size=math.radians(110); lt.spot_blend=0.6; lt.shadow_soft_size=0.10; lt.color=(1.0,0.95,0.88)
    o=bpy.data.objects.new('spot',lt); o.location=(x,y,H-0.01); sc.collection.objects.link(o)
box('heater',1.57,1.93,1.02,1.38,H-0.004,H,pmat('heat',(0.80,0.80,0.80),0.4))
for k in range(9): box('slot',1.61,1.89,1.05+k*0.035,1.06+k*0.035,H-0.005,H-0.004,pmat('slt',(0.15,0.15,0.15),0.5))
# ---------- 天光 ----------
w=bpy.data.worlds.new('w'); sc.world=w
try: w.use_nodes=True
except Exception: pass
wn=w.node_tree; bg=wn.nodes['Background']
try:
    sk=wn.nodes.new('ShaderNodeTexSky'); sk.sky_type='NISHITA'; sk.sun_disc=False; sk.sun_elevation=math.radians(35); sk.sun_rotation=math.radians(160)
    wn.links.new(sk.outputs['Color'],bg.inputs['Color']); bg.inputs['Strength'].default_value=0.35
except Exception as e:
    print('sky',e); bg.inputs['Color'].default_value=(0.62,0.74,0.95,1); bg.inputs['Strength'].default_value=1.2
sun=bpy.data.lights.new('sun','SUN'); sun.energy=3.2; sun.angle=math.radians(1.0); sun.color=(1.0,0.96,0.90)
so=bpy.data.objects.new('sun',sun); so.rotation_euler=(math.radians(90-35),0,math.radians(-20)); sc.collection.objects.link(so)
# ---------- 相机：门口看向南面两扇窗 ----------
cam=bpy.data.cameras.new('cam'); cam.sensor_width=36; cam.lens=float(A.get('lens','15.5')); cam.shift_y=float(A.get('sy','-0.07')); cam.clip_start=0.05
co=bpy.data.objects.new('cam',cam); sc.collection.objects.link(co); sc.camera=co
co.location=(float(A.get('cx','1.71')),float(A.get('cy','1.84')),float(A.get('cz','1.36'))); co.rotation_euler=(math.radians(90),0,math.radians(180+float(A.get('yaw','0'))))
r=sc.render; r.engine='CYCLES'; r.resolution_x=RESX; r.resolution_y=int(RESX*3/4); r.resolution_percentage=100
cy=sc.cycles; cy.device='CPU'; cy.samples=SPP; cy.use_adaptive_sampling=True; cy.adaptive_threshold=0.02
cy.max_bounces=12; cy.diffuse_bounces=5; cy.glossy_bounces=8; cy.transmission_bounces=10; cy.transparent_max_bounces=12
cy.caustics_reflective=False; cy.caustics_refractive=False; cy.sample_clamp_indirect=10.0; cy.blur_glossy=0.5
try: cy.use_denoising=True; cy.denoiser='OPENIMAGEDENOISE'
except Exception as e: print('dn',e)
vs=sc.view_settings
try: vs.view_transform='AgX'
except Exception: pass
for lk in (A.get('look','AgX - Medium High Contrast'),'AgX - Base Contrast','None'):
    try: vs.look=lk; break
    except Exception: pass
vs.exposure=float(A.get('exp','0.0'))
r.image_settings.file_format='PNG'; r.filepath=os.path.join(D,OUT)
bpy.ops.render.render(write_still=True); print('done',r.filepath)
