# 自建房外立面 3D 模型（按 2025 方案图 + 现场照片）  坐标：x 向东，y 向北，z 向上，原点 = ①轴/Ⓐ轴交点；单位 m
import bpy, bmesh, math, sys, os, random
from mathutils import Vector, Matrix
import os; D=os.environ.get('ASSET_DIR', '.')  # 贴图、HDRI、植物模型所在目录（tex/ hdri/ ph/）
A=dict(a.split('=',1) for a in (sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else []))
bpy.ops.wm.read_factory_settings(use_empty=True)
sc=bpy.context.scene
random.seed(7)
X1,X2,X3,X4=0.0,3.70,7.49,12.25
YA,YB,YC,YD,YE,YG=0.0,1.5,2.78,6.0,7.78,11.0
T=0.24; H=T/2
Z1,Z2,Z3,ZR=0.0,3.5,6.6,9.7

# ---------------- 材质 ----------------
def N(mat): return mat.node_tree.nodes
def L(mat,a,b): mat.node_tree.links.new(a,b)
def newmat(name):
    m=bpy.data.materials.new(name); m.use_nodes=True
    return m,N(m)['Principled BSDF']
def pmat(name,col,rough=0.5,metal=0.0,spec=0.5):
    m,p=newmat(name); p.inputs['Base Color'].default_value=(*col,1); p.inputs['Roughness'].default_value=rough
    p.inputs['Metallic'].default_value=metal; return m
def math_node(m,op,a=None,b=None,c=None):
    n=N(m).new('ShaderNodeMath'); n.operation=op
    for i,v in enumerate((a,b,c)):
        if v is None: continue
        if isinstance(v,(int,float)): n.inputs[i].default_value=v
        else: L(m,v,n.inputs[i])
    return n.outputs[0]
def wallmat(name,col,grooves=True,rough=0.92):
    m,p=newmat(name); nt=N(m)
    tc=nt.new('ShaderNodeTexCoord'); sx=nt.new('ShaderNodeSeparateXYZ'); L(m,tc.outputs['Object'],sx.inputs[0])
    gm=nt.new('ShaderNodeNewGeometry'); sn=nt.new('ShaderNodeSeparateXYZ'); L(m,gm.outputs['Normal'],sn.inputs[0])
    ax=math_node(m,'ABSOLUTE',sn.outputs[0]); ay=math_node(m,'ABSOLUTE',sn.outputs[1]); az=math_node(m,'ABSOLUTE',sn.outputs[2])
    # 细颗粒（真石漆）
    nz=nt.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value=260; nz.inputs['Detail'].default_value=3
    L(m,tc.outputs['Object'],nz.inputs['Vector'])
    big=nt.new('ShaderNodeTexNoise'); big.inputs['Scale'].default_value=0.6; big.inputs['Detail'].default_value=2
    L(m,tc.outputs['Object'],big.inputs['Vector'])
    if grooves:
        hz=math_node(m,'PINGPONG',math_node(m,'SUBTRACT',sx.outputs[2],0.4),0.3875)
        def g(x):
            mr=nt.new('ShaderNodeMapRange'); mr.clamp=True; L(m,x,mr.inputs['Value'])
            mr.inputs['From Min'].default_value=0.003; mr.inputs['From Max'].default_value=0.0065
            mr.inputs['To Min'].default_value=1.0; mr.inputs['To Max'].default_value=0.0; return mr.outputs[0]
        groove=math_node(m,'MULTIPLY',g(hz),math_node(m,'SUBTRACT',1.0,az))   # 只有横向分格线，无竖线
    else:
        groove=math_node(m,'MULTIPLY',0.0,0.0)
    shade=math_node(m,'MULTIPLY',math_node(m,'ADD',0.955,math_node(m,'MULTIPLY',big.outputs['Fac'],0.09)),
                    math_node(m,'SUBTRACT',1.0,math_node(m,'MULTIPLY',groove,0.16)))
    rgb=nt.new('ShaderNodeRGB'); rgb.outputs[0].default_value=(*col,1)
    mix=nt.new('ShaderNodeMix'); mix.data_type='RGBA'; mix.blend_type='MULTIPLY'; mix.inputs['Factor'].default_value=1.0
    L(m,rgb.outputs[0],mix.inputs[6]); cmb=nt.new('ShaderNodeCombineXYZ')
    for i in range(3): L(m,shade,cmb.inputs[i])
    L(m,cmb.outputs[0],mix.inputs[7]); L(m,mix.outputs[2],p.inputs['Base Color'])
    p.inputs['Roughness'].default_value=rough
    bump=nt.new('ShaderNodeBump'); bump.inputs['Strength'].default_value=0.55; bump.inputs['Distance'].default_value=0.004
    L(m,math_node(m,'SUBTRACT',math_node(m,'MULTIPLY',nz.outputs['Fac'],0.35),groove),bump.inputs['Height'])
    L(m,bump.outputs['Normal'],p.inputs['Normal'])
    return m
WALL=wallmat('wall',(0.60,0.565,0.485))
TRIM=wallmat('trim',(0.64,0.61,0.53),grooves=False,rough=0.85)
INT=pmat('interior',(0.62,0.60,0.56),0.9)
INTF=pmat('intfloor',(0.42,0.40,0.37),0.6)
CEIL=pmat('ceiling',(0.75,0.75,0.73),0.9)
FASCIA=pmat('fascia',(0.055,0.057,0.062),0.55)
SOFFIT=wallmat('soffit',(0.74,0.73,0.70),grooves=False,rough=0.9)
PLINTH=pmat('plinth',(0.16,0.16,0.16),0.8)
FRAME=pmat('frame',(0.030,0.032,0.036),0.32,metal=0.65)
HANDLE=pmat('handle',(0.55,0.55,0.55),0.3,metal=1.0)
RAIL=pmat('rail',(0.035,0.037,0.04),0.4,metal=0.5)
PIPE=pmat('pipe',(0.78,0.78,0.76),0.45)
ACU=pmat('acunit',(0.80,0.80,0.78),0.5)
DARKG=pmat('darkgrille',(0.03,0.03,0.03),0.6)
STEEL=pmat('steel',(0.4,0.4,0.42),0.4,metal=0.8)
LAMP=pmat('downlight',(0.85,0.85,0.85),0.3)
def glassmat():
    m=bpy.data.materials.new('glass'); m.use_nodes=True; nt=N(m); nt.clear()
    out=nt.new('ShaderNodeOutputMaterial')
    tr=nt.new('ShaderNodeBsdfTransparent'); tr.inputs[0].default_value=(0.66,0.74,0.75,1)
    gl=nt.new('ShaderNodeBsdfGlossy'); gl.inputs['Roughness'].default_value=0.0; gl.inputs['Color'].default_value=(0.80,0.88,0.95,1)
    fr=nt.new('ShaderNodeFresnel'); fr.inputs['IOR'].default_value=1.52
    f2=math_node(m,'ADD',fr.outputs[0],0.16)
    mx=nt.new('ShaderNodeMixShader'); L(m,f2,mx.inputs[0]); L(m,tr.outputs[0],mx.inputs[1]); L(m,gl.outputs[0],mx.inputs[2])
    L(m,mx.outputs[0],out.inputs['Surface']); return m
GLASS=glassmat()
def railglass():
    m=bpy.data.materials.new('railglass'); m.use_nodes=True; nt=N(m); nt.clear()
    out=nt.new('ShaderNodeOutputMaterial')
    tr=nt.new('ShaderNodeBsdfTransparent'); tr.inputs[0].default_value=(0.80,0.89,0.87,1)
    gl=nt.new('ShaderNodeBsdfGlossy'); gl.inputs['Roughness'].default_value=0.0; gl.inputs['Color'].default_value=(0.85,0.92,0.95,1)
    fr=nt.new('ShaderNodeFresnel'); fr.inputs['IOR'].default_value=1.52
    f2=math_node(m,'ADD',fr.outputs[0],0.07)
    mx=nt.new('ShaderNodeMixShader'); L(m,f2,mx.inputs[0]); L(m,tr.outputs[0],mx.inputs[1]); L(m,gl.outputs[0],mx.inputs[2])
    L(m,mx.outputs[0],out.inputs['Surface']); return m
RGLASS=railglass()
GEDGE=pmat('glassedge',(0.30,0.48,0.43),0.15,spec=0.6)
def texmat(name,folder,tint=(1,1,1),scale=1.0,rough_mul=1.0,uv=False,normal=1.0):
    m,p=newmat(name); nt=N(m)
    tc=nt.new('ShaderNodeTexCoord'); mp=nt.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value=(1/scale,1/scale,1/scale)
    L(m,tc.outputs['UV' if uv else 'Object'],mp.inputs['Vector'])
    def img(fn,col=True):
        t=nt.new('ShaderNodeTexImage'); t.image=bpy.data.images.load(os.path.join(D,'ext/tex',folder,fn))
        if not col: t.image.colorspace_settings.name='Non-Color'
        if not uv: t.projection='BOX'; t.projection_blend=0.2
        L(m,mp.outputs[0],t.inputs['Vector']); return t
    dif=img('Diffuse.jpg'); mx=nt.new('ShaderNodeMix'); mx.data_type='RGBA'; mx.blend_type='MULTIPLY'; mx.inputs['Factor'].default_value=1
    L(m,dif.outputs[0],mx.inputs[6]); mx.inputs[7].default_value=(*tint,1); L(m,mx.outputs[2],p.inputs['Base Color'])
    fd=os.path.join(D,'ext/tex',folder)
    if os.path.exists(os.path.join(fd,'Rough.jpg')):
        r=img('Rough.jpg',False); L(m,math_node(m,'MULTIPLY',r.outputs[0],rough_mul),p.inputs['Roughness'])
    if os.path.exists(os.path.join(fd,'nor_gl.jpg')) and uv:
        nm=nt.new('ShaderNodeNormalMap'); nm.inputs['Strength'].default_value=normal; n=img('nor_gl.jpg',False)
        L(m,n.outputs[0],nm.inputs['Color']); L(m,nm.outputs[0],p.inputs['Normal'])
    return m
ROOF=texmat('rooftile','grey_roof_tiles_02',tint=(0.42,0.43,0.45),scale=2.6,uv=True,normal=1.0)
CAP=pmat('ridgecap',(0.05,0.052,0.056),0.5)
YARD=texmat('yard','granular_concrete',tint=(0.78,0.78,0.78),scale=3.0)
def add_joints(m,size=4.0):
    nt=N(m); p=nt['Principled BSDF']; tc=nt.new('ShaderNodeTexCoord')
    br=nt.new('ShaderNodeTexBrick'); br.offset=0.0; br.inputs['Scale'].default_value=1.0/size
    br.inputs['Brick Width'].default_value=1.0; br.inputs['Row Height'].default_value=1.0; br.inputs['Mortar Size'].default_value=0.006/size
    br.inputs['Mortar Smooth'].default_value=0.3
    br.inputs['Color1'].default_value=(1,1,1,1); br.inputs['Color2'].default_value=(1,1,1,1); br.inputs['Mortar'].default_value=(0.45,0.45,0.45,1)
    L(m,tc.outputs['Object'],br.inputs['Vector'])
    src=p.inputs['Base Color'].links[0].from_socket
    mx=nt.new('ShaderNodeMix'); mx.data_type='RGBA'; mx.blend_type='MULTIPLY'; mx.inputs['Factor'].default_value=1
    L(m,src,mx.inputs[6]); L(m,br.outputs['Color'],mx.inputs[7]); L(m,mx.outputs[2],p.inputs['Base Color'])
add_joints(YARD,4.0)
ROAD=texmat('road','clean_asphalt',tint=(0.9,0.9,0.9),scale=4.0)
APRON=texmat('apron','concrete_floor_02',tint=(0.80,0.79,0.76),scale=2.5)
def desat(m,sat=0.12,val=1.0):
    nt=N(m); p=nt['Principled BSDF']; src=p.inputs['Base Color'].links[0].from_socket
    hs=nt.new('ShaderNodeHueSaturation'); hs.inputs['Saturation'].default_value=sat; hs.inputs['Value'].default_value=val
    L(m,src,hs.inputs['Color']); L(m,hs.outputs['Color'],p.inputs['Base Color'])
desat(APRON,0.10,1.12)
def flatten(m,col,f):
    nt=N(m); p=nt['Principled BSDF']; src=p.inputs['Base Color'].links[0].from_socket
    mx=nt.new('ShaderNodeMix'); mx.data_type='RGBA'; mx.blend_type='MIX'; mx.inputs['Factor'].default_value=f
    L(m,src,mx.inputs[6]); mx.inputs[7].default_value=(*col,1); L(m,mx.outputs[2],p.inputs['Base Color'])
flatten(APRON,(0.34,0.34,0.33),0.50)
def granite():
    m,p=newmat('porch'); nt=N(m); tc=nt.new('ShaderNodeTexCoord')
    nz=nt.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value=120; L(m,tc.outputs['Object'],nz.inputs['Vector'])
    br=nt.new('ShaderNodeTexBrick'); br.inputs['Scale'].default_value=1.0; br.inputs['Mortar Size'].default_value=0.004
    br.inputs['Brick Width'].default_value=0.6; br.inputs['Row Height'].default_value=0.6; br.offset=0.0
    br.inputs['Color1'].default_value=(0.30,0.30,0.29,1); br.inputs['Color2'].default_value=(0.33,0.33,0.32,1); br.inputs['Mortar'].default_value=(0.18,0.18,0.18,1)
    L(m,tc.outputs['Object'],br.inputs['Vector'])
    mx=nt.new('ShaderNodeMix'); mx.data_type='RGBA'; mx.blend_type='MULTIPLY'; mx.inputs['Factor'].default_value=0.5
    L(m,br.outputs['Color'],mx.inputs[6]); L(m,nz.outputs['Color'],mx.inputs[7]); L(m,mx.outputs[2],p.inputs['Base Color'])
    p.inputs['Roughness'].default_value=0.55; return m
PORCH=granite()
def stonemat():
    m,p=newmat('stone'); nt=N(m); tc=nt.new('ShaderNodeTexCoord')
    nz=nt.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value=240; nz.inputs['Detail'].default_value=3.0
    L(m,tc.outputs['Object'],nz.inputs['Vector'])
    cr=nt.new('ShaderNodeValToRGB'); L(m,nz.outputs['Fac'],cr.inputs['Fac'])
    e=cr.color_ramp.elements; e[0].position=0.40; e[0].color=(0.030,0.030,0.032,1); e[1].position=0.60; e[1].color=(0.15,0.15,0.155,1)
    nz2=nt.new('ShaderNodeTexNoise'); nz2.inputs['Scale'].default_value=900; L(m,tc.outputs['Object'],nz2.inputs['Vector'])
    cr2=nt.new('ShaderNodeValToRGB'); L(m,nz2.outputs['Fac'],cr2.inputs['Fac'])
    f=cr2.color_ramp.elements; f[0].position=0.66; f[0].color=(0,0,0,1); f[1].position=0.70; f[1].color=(0.22,0.22,0.22,1)
    ad=nt.new('ShaderNodeMix'); ad.data_type='RGBA'; ad.blend_type='ADD'; ad.inputs['Factor'].default_value=1
    L(m,cr.outputs[0],ad.inputs[6]); L(m,cr2.outputs[0],ad.inputs[7])
    sep=nt.new('ShaderNodeSeparateXYZ'); L(m,tc.outputs['Object'],sep.inputs[0])
    fr=math_node(m,'FRACT',math_node(m,'DIVIDE',math_node(m,'ADD',sep.outputs[0],sep.outputs[1]),0.8))
    j=math_node(m,'LESS_THAN',fr,0.004)
    mx=nt.new('ShaderNodeMix'); mx.data_type='RGBA'; mx.blend_type='MIX'; L(m,j,mx.inputs[0])
    L(m,ad.outputs[2],mx.inputs[6]); mx.inputs[7].default_value=(0.012,0.012,0.012,1); L(m,mx.outputs[2],p.inputs['Base Color'])
    p.inputs['Roughness'].default_value=0.80
    bp=nt.new('ShaderNodeBump'); bp.inputs['Strength'].default_value=0.25; bp.inputs['Distance'].default_value=0.002
    L(m,nz.outputs['Fac'],bp.inputs['Height']); L(m,bp.outputs['Normal'],p.inputs['Normal'])
    return m
ST=stonemat()
SEAL=pmat('seal',(0.018,0.018,0.02),0.45)
DCON=texmat('drainconc','granular_concrete',tint=(0.42,0.42,0.41),scale=1.5)
GALV=pmat('galv',(0.50,0.51,0.52),0.42,metal=0.85)
def grassmat():
    m,p=newmat('grass'); nt=N(m); tc=nt.new('ShaderNodeTexCoord')
    n1=nt.new('ShaderNodeTexNoise'); n1.inputs['Scale'].default_value=0.35; n1.inputs['Detail'].default_value=6; L(m,tc.outputs['Object'],n1.inputs['Vector'])
    n2=nt.new('ShaderNodeTexNoise'); n2.inputs['Scale'].default_value=40; n2.inputs['Detail'].default_value=4; L(m,tc.outputs['Object'],n2.inputs['Vector'])
    cr=nt.new('ShaderNodeValToRGB'); cr.color_ramp.elements[0].color=(0.075,0.095,0.035,1); cr.color_ramp.elements[1].color=(0.20,0.20,0.09,1)
    L(m,math_node(m,'ADD',math_node(m,'MULTIPLY',n1.outputs['Fac'],0.7),math_node(m,'MULTIPLY',n2.outputs['Fac'],0.3)),cr.inputs[0])
    L(m,cr.outputs[0],p.inputs['Base Color']); p.inputs['Roughness'].default_value=0.95
    bp=nt.new('ShaderNodeBump'); bp.inputs['Strength'].default_value=0.6; L(m,n2.outputs['Fac'],bp.inputs['Height']); L(m,bp.outputs[0],p.inputs['Normal'])
    return m
GRASS=grassmat()
HILL=pmat('hill',(0.17,0.22,0.21),0.95)
def woodmat(name,tint,rough=0.55):
    m,p=newmat(name); nt=N(m); tc=nt.new('ShaderNodeTexCoord'); mp=nt.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value=(1.2,1.2,1.2)
    L(m,tc.outputs['Object'],mp.inputs['Vector'])
    t=nt.new('ShaderNodeTexImage'); t.image=bpy.data.images.load(os.path.join(D,'ph/oak_veneer_01/textures/oak_veneer_01_diff_1k.jpg')) if os.path.exists(os.path.join(D,'ph/oak_veneer_01/textures/oak_veneer_01_diff_1k.jpg')) else None
    if t.image is None:
        import glob; f=glob.glob(os.path.join(D,'ph/oak_veneer_01/**/*diff*'),recursive=True); t.image=bpy.data.images.load(f[0])
    t.projection='BOX'; t.projection_blend=0.2; L(m,mp.outputs[0],t.inputs['Vector'])
    mx=nt.new('ShaderNodeMix'); mx.data_type='RGBA'; mx.blend_type='MULTIPLY'; mx.inputs['Factor'].default_value=1
    L(m,t.outputs[0],mx.inputs[6]); mx.inputs[7].default_value=(*tint,1); L(m,mx.outputs[2],p.inputs['Base Color'])
    p.inputs['Roughness'].default_value=rough; return m
DOORWOOD=woodmat('doorframe',(0.22,0.15,0.11),0.6)
DOORLEAF=pmat('doorleaf',(0.045,0.034,0.026),0.35,metal=0.55)
GOLD=pmat('gold',(0.75,0.55,0.28),0.25,metal=1.0)
CURT=[pmat('curtain_a',(0.72,0.69,0.62),0.95),pmat('curtain_b',(0.55,0.50,0.44),0.95)]
for c in CURT:
    p=N(c)['Principled BSDF']; p.inputs['Transmission Weight'].default_value=0.0
    try: p.inputs['Subsurface Weight'].default_value=0.0
    except Exception: pass
SHEER=pmat('sheer',(0.85,0.85,0.83),0.9); N(SHEER)['Principled BSDF'].inputs['Alpha'].default_value=0.55
NEIGH=wallmat('neighbour',(0.66,0.63,0.58),grooves=False)
NEIGH2=pmat('neighbour2',(0.55,0.42,0.36),0.85)
NWIN=pmat('nwin',(0.03,0.035,0.04),0.15,metal=0.2)
NROOF=pmat('nroof',(0.09,0.09,0.095),0.7)

# ---------------- 几何累加器 ----------------
GEO={}
def poly(mat,vs):
    g=GEO.setdefault(mat.name,{'m':mat,'v':[],'f':[]}); b=len(g['v']); g['v'].extend([tuple(v) for v in vs]); g['f'].append(tuple(range(b,b+len(vs))))
def box(mat,x0,x1,y0,y1,z0,z1,fm=None):
    if x1<x0: x0,x1=x1,x0
    if y1<y0: y0,y1=y1,y0
    if z1<z0: z0,z1=z1,z0
    if x1-x0<1e-5 or y1-y0<1e-5 or z1-z0<1e-5: return
    fm=fm or {}
    F=lambda k: fm.get(k,mat)
    poly(F('-z'),[(x0,y0,z0),(x0,y1,z0),(x1,y1,z0),(x1,y0,z0)])
    poly(F('+z'),[(x0,y0,z1),(x1,y0,z1),(x1,y1,z1),(x0,y1,z1)])
    poly(F('-y'),[(x0,y0,z0),(x1,y0,z0),(x1,y0,z1),(x0,y0,z1)])
    poly(F('+y'),[(x1,y1,z0),(x0,y1,z0),(x0,y1,z1),(x1,y1,z1)])
    poly(F('-x'),[(x0,y1,z0),(x0,y0,z0),(x0,y0,z1),(x0,y1,z1)])
    poly(F('+x'),[(x1,y0,z0),(x1,y1,z0),(x1,y1,z1),(x1,y0,z1)])
def cyl(mat,x,y,z0,z1,r,seg=16,axis='z'):
    vs_b=[];vs_t=[]
    for i in range(seg):
        a=2*math.pi*i/seg; c,s=math.cos(a)*r,math.sin(a)*r
        if axis=='z': vs_b.append((x+c,y+s,z0)); vs_t.append((x+c,y+s,z1))
    for i in range(seg):
        j=(i+1)%seg; poly(mat,[vs_b[i],vs_b[j],vs_t[j],vs_t[i]])
    poly(mat,vs_t); poly(mat,vs_b[::-1])
# 墙体局部坐标：axis='x' 表示墙沿 x 方向（法线 ±y）；c=轴线坐标；ins=+1 室内在 +y（或 +x）侧
def lbox(mat,axis,u0,u1,w0,w1,z0,z1,fm=None):
    if axis=='x': box(mat,u0,u1,w0,w1,z0,z1,fm)
    else:
        fm2=None
        if fm: fm2={ {'-y':'-x','+y':'+x','-x':'-y','+x':'+y'}.get(k,k):v for k,v in fm.items()}
        box(mat,w0,w1,u0,u1,z0,z1,fm2)
def wall(axis,c,a0,a1,z0,z1,ops,ins):
    if axis=='y': a0+=2*H; a1-=2*H
    key_in=('+y' if ins>0 else '-y')
    fm={key_in:INT}
    ops=sorted(ops)
    def B(a,b,za,zb): lbox(WALL,axis,a,b,c-H,c+H,za,zb,fm)
    cur=a0
    for (oa,ob,oz0,oz1) in ops:
        B(cur,oa,z0,z1); B(oa,ob,z0,oz0); B(oa,ob,oz1,z1); cur=ob
    B(cur,a1,z0,z1)

# ---------------- 门窗 ----------------
WINS=[]   # (axis,c,a0,a1,z0,z1,ins,kind,trim,sill)
def win(axis,c,a0,a1,z0,z1,ins,kind,trim=True,sill=True,curtain=None):
    WINS.append((axis,c,a0,a1,z0,z1,ins,kind,trim,sill,curtain))
def build_window(axis,c,a0,a1,z0,z1,ins,kind,trim,sill,curtain):
    out=-ins; face=c+out*H; fp=face-out*0.10   # 框中心面
    fw=0.065; fd=0.075
    def bar(u0,u1,za,zb,d=fd,off=0.0,mat=FRAME):
        w0=fp-d/2+off*out; lbox(mat,axis,u0,u1,w0,w0+d,za,zb)
    # 外框
    bar(a0,a1,z0,z0+fw); bar(a0,a1,z1-fw,z1); bar(a0,a0+fw,z0,z1); bar(a1-fw,a1,z0,z1)
    panes=[]
    if kind=='slide2':
        mid=(a0+a1)/2
        bar(mid-0.04,mid+0.04,z0,z1,d=fd*1.4)
        for (u0,u1,o) in [(a0+fw,mid,0.012),(mid,a1-fw,-0.012)]:
            bar(u0,u0+0.045,z0+fw,z1-fw,d=0.04,off=o); bar(u1-0.045,u1,z0+fw,z1-fw,d=0.04,off=o)
            bar(u0,u1,z0+fw,z0+fw+0.045,d=0.04,off=o); bar(u0,u1,z1-fw-0.045,z1-fw,d=0.04,off=o)
        panes=[(a0+fw,a1-fw,z0+fw,z1-fw)]
        # 把手
        lbox(HANDLE,axis,mid-0.07,mid-0.05,fp+out*0.05-0.01,fp+out*0.05+0.01,z0+1.0,z0+1.25)
    elif kind=='fixside':
        cw=0.58; m=a1-cw
        bar(m-0.035,m+0.035,z0+fw,z1-fw)
        tz=z0+(z1-z0)*0.30; bar(m,a1-fw,tz-0.03,tz+0.03)
        # 上部内开内倒扇框
        bar(m+0.035,a1-fw,tz+0.03,tz+0.075,d=0.05,off=0.01); bar(m+0.035,a1-fw,z1-fw-0.045,z1-fw,d=0.05,off=0.01)
        bar(m+0.035,m+0.08,tz+0.03,z1-fw,d=0.05,off=0.01); bar(a1-fw-0.045,a1-fw,tz+0.03,z1-fw,d=0.05,off=0.01)
        panes=[(a0+fw,a1-fw,z0+fw,z1-fw)]
    elif kind=='single':
        tz=z1-0.45 if z1-z0>1.2 else None
        if tz and (z1-z0)>2.4: tz=z0+2.15
        if tz: bar(a0,a1,tz-0.03,tz+0.03)
        zt=(tz-0.03) if tz else z1-fw
        bar(a0+fw,a1-fw,z0+fw,z0+fw+0.045,d=0.05,off=0.01); bar(a0+fw,a1-fw,zt-0.045,zt,d=0.05,off=0.01)
        bar(a0+fw,a0+fw+0.045,z0+fw,zt,d=0.05,off=0.01); bar(a1-fw-0.045,a1-fw,z0+fw,zt,d=0.05,off=0.01)
        panes=[(a0+fw,a1-fw,z0+fw,z1-fw)]
    for (u0,u1,za,zb) in panes:
        w=fp
        if axis=='x': vs=[(u0,w,za),(u1,w,za),(u1,w,zb),(u0,w,zb)]
        else: vs=[(w,u0,za),(w,u1,za),(w,u1,zb),(w,u0,zb)]
        poly(GLASS,vs)
    if trim:
        tw=0.13; pr=0.03
        w0=face; w1=face+out*pr
        lbox(TRIM,axis,a0-tw,a1+tw,min(w0,w1),max(w0,w1),z1,z1+tw)
        lbox(TRIM,axis,a0-tw,a0,min(w0,w1),max(w0,w1),z0-(0.0 if not sill else 0.0),z1)
        lbox(TRIM,axis,a1,a1+tw,min(w0,w1),max(w0,w1),z0,z1)
        if sill:
            w2=face+out*0.065; lbox(TRIM,axis,a0-tw-0.05,a1+tw+0.05,min(w0,w2),max(w0,w2),z0-0.07,z0)
        else:
            lbox(TRIM,axis,a0-tw,a1+tw,min(w0,w1),max(w0,w1),z0-0.0,z0+0.0)
    if curtain:
        kind_c,cov=curtain; wi=c+ins*(H+0.12)
        build_curtain(axis,wi,a0,a1,z0,z1,kind_c,cov)
def build_curtain(axis,w,a0,a1,z0,z1,kind_c,cov):
    mat=SHEER if kind_c=='sheer' else CURT[0 if kind_c=='a' else 1]
    ztop=min(z1+0.25,z1+0.25); zb=z0+0.01 if z0<0.5 else max(z0-0.15,0.05)
    segs=[]
    if kind_c=='sheer': segs=[(a0-0.1,a1+0.1)]
    else:
        wid=(a1-a0+0.2)*cov/2
        segs=[(a0-0.1,a0-0.1+wid),(a1+0.1-wid,a1+0.1)]
    for (s0,s1) in segs:
        n=max(6,int((s1-s0)/0.05)); pts=[]
        for i in range(n+1):
            u=s0+(s1-s0)*i/n; d=0.035*math.sin(i*math.pi/2.0)
            pts.append((u,w+d))
        for i in range(n):
            (u0,w0),(u1,w1)=pts[i],pts[i+1]
            if axis=='x': vs=[(u0,w0,zb),(u1,w1,zb),(u1,w1,ztop),(u0,w0,ztop)]
            else: vs=[(w0,u0,zb),(w1,u1,zb),(w1,u1,ztop),(w0,u0,ztop)]
            poly(mat,vs)

# ---------------- 外墙 + 门窗洞 ----------------
# 窗高：南向 1F 窗台 0.4 高 2.5；2F/3F 窗台 0.4 高 2.1；北/东/西 1F 窗台 1.0 高 1.9；2F/3F 窗台 1.0 高 1.5
S1=[(0.65,3.05,0.0,2.9),(4.6,6.6,0.0,2.75)]                    # 南墙 B 轴 1F：南卧移门 + 入户门
S2=[(0.65,3.05,Z2+0.4,Z2+2.5),(4.6,6.6,Z2,Z2+2.4)]
S3m=[(4.6,6.6,Z3,Z3+2.4)]                                       # 3F 中跨移门（B 轴）
S3w=[(0.95,2.75,Z3,Z3+2.4)]                                     # 3F 西跨移门（C 轴）
EA=[(8.67,11.07,0.4,2.9),(8.67,11.07,Z2+0.4,Z2+2.5),(8.67,11.07,Z3+0.4,Z3+2.5)]
EW=[(0.35,1.15,0.0,2.9),(0.35,1.15,Z2+1.0,Z2+2.5),(0.35,1.15,Z3+1.0,Z3+2.5)]  # 东跨西侧墙（③轴，A–B）
EE=[(6.63,7.53,0.0,2.9),(6.63,7.53,Z2+1.0,Z2+2.5),(6.63,7.53,Z3+1.0,Z3+2.5)]  # 东山墙
NX=[(0.82,1.62),(2.08,2.88),(3.92,4.82),(6.37,7.27)]
N1=[(a,b,1.0,2.9) for a,b in NX]+[(8.67,11.07,1.0,2.9)]
N2=[(a,b,Z2+1.0,Z2+2.5) for a,b in NX]+[(8.67,11.07,Z2+1.0,Z2+2.5)]
N3=[(a,b,Z3+1.0,Z3+2.5) for a,b in NX]+[(8.69,9.47,Z3+1.0,Z3+2.5),(10.27,11.05,Z3+1.0,Z3+2.5)]
W1=[(7.9,8.7,1.0,2.9),(6.27,7.07,1.0,2.9)]
W2=[(7.9,8.7,Z2+1.0,Z2+2.5),(6.27,7.07,Z2+1.0,Z2+2.5)]
W3=[(7.9,8.7,Z3+1.0,Z3+2.5)]
def floorwalls(z0,z1,s,ea,ew,ee,n,w,third=False):
    if not third:
        wall('x',YB,X1-H,X3+H,z0,z1,s,+1)
        wall('y',X1,YB-H,YG+H,z0,z1,w,+1)
    else:
        wall('x',YC,X1-H,X2+H,z0,z1,S3w,+1)
        wall('x',YB,X2-H,X3+H,z0,z1,S3m,+1)
        wall('y',X2,YB-H,YC+H,z0,z1,[],+1)
        wall('y',X1,YC-H,YG+H,z0,z1,w,+1)
    wall('x',YA,X3-H,X4+H,z0,z1,[ea],+1)
    wall('y',X3,YA-H,YB+H,z0,z1,[ew],+1)
    wall('y',X4,YA-H,YG+H,z0,z1,[ee],-1)
    wall('x',YG,X1-H,X4+H,z0,z1,n,-1)
floorwalls(Z1,Z2,S1,EA[0],EW[0],EE[0],N1,W1)
floorwalls(Z2,Z3,S2,EA[1],EW[1],EE[1],N2,W2)
floorwalls(Z3,ZR,None,EA[2],EW[2],EE[2],N3,W3,third=True)
# 门窗
win('x',YB,0.65,3.05,0.0,2.9,+1,'slide2',sill=False,curtain=('sheer',1))
win('x',YB,0.65,3.05,Z2+0.4,Z2+2.5,+1,'slide2',curtain=('a',0.55))
win('x',YB,4.6,6.6,Z2,Z2+2.4,+1,'slide2',sill=False,curtain=('b',0.5))
win('x',YB,4.6,6.6,Z3,Z3+2.4,+1,'slide2',sill=False,curtain=('sheer',1))
win('x',YC,0.95,2.75,Z3,Z3+2.4,+1,'slide2',sill=False,curtain=('a',0.6))
for i,(a,b,z0,z1) in enumerate(EA): win('x',YA,a,b,z0,z1,+1,'fixside',curtain=[None,('a',0.5),('sheer',1)][i])
for (a,b,z0,z1) in EW: win('y',X3,a,b,z0,z1,+1,'single',sill=z0>0.1)
for (a,b,z0,z1) in EE: win('y',X4,a,b,z0,z1,-1,'single',sill=z0>0.1)
for (a,b,z0,z1) in N1+N2+N3:
    k='fixside' if b-a>2 else 'single'
    win('x',YG,a,b,z0,z1,-1,k)
for (a,b,z0,z1) in W1+W2+W3: win('y',X1,a,b,z0,z1,+1,'single')
for wv in WINS: build_window(*wv)

# 入户门：深色木纹门套 + 铸铝装甲门
dz=2.75; out=-1; face=YB-H
for (u0,u1,za,zb) in [(4.6-0.24,4.6,0.0,dz+0.24),(6.6,6.6+0.24,0.0,dz+0.24),(4.6,6.6,dz,dz+0.24)]:
    box(DOORWOOD,u0,u1,face-0.07,face,za,zb)
box(DOORWOOD,4.6,4.66,face,YB+0.02,0,dz); box(DOORWOOD,6.54,6.6,face,YB+0.02,0,dz); box(DOORWOOD,4.6,6.6,face,YB+0.02,dz-0.06,dz)
for (u0,u1) in [(4.66,5.6),(5.6,6.54)]:
    box(DOORLEAF,u0+0.004,u1-0.004,YB-0.04,YB+0.02,0.0,dz-0.06)
    for (pz0,pz1) in [(0.25,1.05),(1.25,2.5)]:
        box(DOORLEAF,u0+0.12,u1-0.12,YB-0.06,YB-0.04,pz0,pz1)
        box(GOLD,u0+0.12,u1-0.12,YB-0.062,YB-0.058,pz1-0.012,pz1); box(GOLD,u0+0.12,u1-0.12,YB-0.062,YB-0.058,pz0,pz0+0.012)
for x in (5.52,5.68):
    box(GOLD,x-0.015,x+0.015,YB-0.12,YB-0.09,0.75,1.55); box(GOLD,x-0.012,x+0.012,YB-0.10,YB-0.04,0.80,0.83); box(GOLD,x-0.012,x+0.012,YB-0.10,YB-0.04,1.47,1.50)

# ---------------- 外装：勒脚、壁柱、雨棚、三层挑板、栏杆、檐口 ----------------
def plinth_run(axis,c,a0,a1,out,gaps=()):
    segs=[(a0,a1)]
    for (g0,g1) in gaps:
        nw=[]
        for (s0,s1) in segs:
            if g1<=s0 or g0>=s1: nw.append((s0,s1)); continue
            if g0>s0: nw.append((s0,g0))
            if g1<s1: nw.append((g1,s1))
        segs=nw
    for (s0,s1) in segs:
        w0=c+out*H; w1=w0+out*0.045; lbox(ST,axis,s0,s1,min(w0,w1),max(w0,w1),-0.30,0.27)
        w2=w0+out*0.058; lbox(ST,axis,s0,s1,min(w0,w2),max(w0,w2),0.27,0.30)
plinth_run('x',YG,X1-H-0.06,X4+H+0.06,+1); plinth_run('y',X4,YA-H-0.06,YG+H+0.06,+1,gaps=[(6.63,7.53)]); plinth_run('y',X1,YB-H-0.06,YG+H+0.06,-1)
plinth_run('x',YA,X3-H-0.06,X4+H+0.06,-1); plinth_run('y',X3,YA-H-0.06,YB-H,-1,gaps=[(0.35,1.15)])
def pilaster(cx,cy,sx,sy,z0,z1,cap=True):
    p=0.05; W=0.46
    ox=cx+sx*H; oy=cy+sy*H
    # x 面（法线 sx）
    box(TRIM,ox,ox+sx*p,oy+sy*p,oy-sy*W,z0,z1); box(TRIM,ox,ox-sx*W,oy,oy+sy*p,z0,z1)
    # 柱础
    q=0.10; box(TRIM,ox,ox+sx*q,oy+sy*q,oy-sy*(W+0.05),-0.30,0.55); box(TRIM,ox,ox-sx*(W+0.05),oy,oy+sy*q,-0.30,0.55)
    q2=0.075; box(TRIM,ox,ox+sx*q2,oy+sy*q2,oy-sy*(W+0.03),0.55,0.62); box(TRIM,ox,ox-sx*(W+0.03),oy,oy+sy*q2,0.55,0.62)
    q3=0.14; box(ST,ox,ox+sx*q3,oy+sy*q3,oy-sy*(W+0.09),-0.30,0.27); box(ST,ox,ox-sx*(W+0.09),oy,oy+sy*q3,-0.30,0.27)
    q4=0.153; box(ST,ox,ox+sx*q4,oy+sy*q4,oy-sy*(W+0.103),0.27,0.30); box(ST,ox,ox-sx*(W+0.103),oy,oy+sy*q4,0.27,0.30)
    if cap:
        zc=z1-0.62
        for (q,za,zb,wx) in [(0.07,zc,zc+0.06,0.03),(0.085,z1-0.12,z1-0.05,0.05),(0.11,z1-0.05,z1,0.07)]:
            box(TRIM,ox,ox+sx*q,oy+sy*q,oy-sy*(W+wx),za,zb); box(TRIM,ox,ox-sx*(W+wx),oy,oy+sy*q,za,zb)
        for k in range(5):  # 凹槽线脚
            t=0.06+k*0.085
            box(TRIM,ox+sx*p,ox+sx*(p+0.012),oy-sy*(t),oy-sy*(t+0.03),zc+0.10,z1-0.16)
            box(TRIM,ox-sx*(t),ox-sx*(t+0.03),oy+sy*p,oy+sy*(p+0.012),zc+0.10,z1-0.16)
pilaster(X4,YA,+1,-1,0.0,ZR); pilaster(X3,YA,-1,-1,0.0,ZR); pilaster(X4,YG,+1,+1,0.0,ZR); pilaster(X1,YG,-1,+1,0.0,ZR)
pilaster(X1,YB,-1,-1,0.0,Z3-0.22)
# 入户雨棚（2F 楼面处，B→A）
box(FASCIA,X2-H,X3-H,YA-0.15,YB-H,3.18,3.46,{'-z':SOFFIT,'+z':PLINTH})
for x in (4.6,5.6,6.6):
    cyl(LAMP,x,0.65,3.17,3.18,0.06)
# 三层挑板：南侧通长（-0.68~③轴，y 0.73~B）+ 西侧设备平台 + 西跨阳台楼面
box(FASCIA,-0.80,X3-H,0.73,YB,Z3-0.22,Z3,{'-z':SOFFIT,'+z':PORCH})
box(FASCIA,-0.80,X1-H,YB,6.2,Z3-0.22,Z3,{'-z':SOFFIT,'+z':PORCH})   # 从 B 轴起，避免与南侧挑板重叠
box(PORCH,X1-H,X2+H,YB,YC-H,Z3-0.22,Z3)
def railing(pts,z0,h=1.1):
    # 整块 10+10 钢化夹胶玻璃：U 型地槽埋在阳台地面里（只露 35 mm），顶上深灰铝合金细扶手，扶手顶 1.10 m
    t=0.021; bw=0.07; bh=0.035; hw=0.055; hh=0.045
    for (p0,p1) in zip(pts[:-1],pts[1:]):
        L_=math.dist(p0,p1); dx=(p1[0]-p0[0])/L_; dy=(p1[1]-p0[1])/L_
        x0,x1=sorted((p0[0],p1[0])); y0,y1=sorted((p0[1],p1[1]))
        def strip(w,za,zb,mat,ext):
            if abs(dx)>0.5: box(mat,x0-ext,x1+ext,y0-w/2,y1+w/2,za,zb)
            else: box(mat,x0-w/2,x1+w/2,y0-ext,y1+ext,za,zb)
        strip(bw,z0,z0+bh,FRAME,bw/2)                  # 地槽露出部分
        strip(hw,z0+h-hh,z0+h,FRAME,hw/2)              # 扶手
        za=z0+bh; zb=z0+h-hh
        n=max(1,math.ceil(L_/6.0)); pw=L_/n            # 每边一整块；超过 6 m 才分块，胶缝 4 mm
        for i in range(n):
            a=i*pw+(0.002 if i>0 else 0.0); b=(i+1)*pw-(0.002 if i<n-1 else 0.0)
            ax_,ay_=p0[0]+dx*a,p0[1]+dy*a; bx_,by_=p0[0]+dx*b,p0[1]+dy*b
            poly(RGLASS,[(ax_,ay_,za),(bx_,by_,za),(bx_,by_,zb),(ax_,ay_,zb)])
        nx,ny=-dy*t/2,dx*t/2
        for (ex,ey) in ((p0[0],p0[1]),(p1[0],p1[1])):   # 只在两端露玻璃边
            poly(GEDGE,[(ex-nx,ey-ny,za),(ex+nx,ey+ny,za),(ex+nx,ey+ny,zb),(ex-nx,ey-ny,zb)])
railing([(-0.72,6.15),(-0.72,0.80),(X3-H-0.02,0.80)],Z3)
railing([(X2-H+0.07,YB-H),(X2-H+0.07,YA-0.15+0.07),(X3-H,YA-0.15+0.07)],3.46)   # 二层入户雨棚阳台
# 空调外机（西侧设备平台）
for y in (2.4,4.0):
    box(ACU,-0.66,-0.36,y-0.42,y+0.42,Z3,Z3+0.62); cyl(DARKG,0,0,0,0,0.01)  # 占位
    box(DARKG,-0.665,-0.66,y-0.36,y+0.12,Z3+0.08,Z3+0.54)
# 檐口：外挑 0.55（墙外皮起），檐底 9.70，封檐板顶 10.00
OV=0.55+H
P=[(X1,YC),(X2,YC),(X2,YB),(X3,YB),(X3,YA),(X4,YA),(X4,YG),(X1,YG)]
def offset_ortho(P,d):
    n=len(P); res=[]
    for i in range(n):
        p0=Vector(P[i-1]); p1=Vector(P[i]); p2=Vector(P[(i+1)%n])
        e0=(p1-p0).normalized(); e1=(p2-p1).normalized()
        n0=Vector((e0.y,-e0.x)); n1=Vector((e1.y,-e1.x))
        a=p1+n0*d; b=p1+n1*d
        # 两条偏移线交点
        den=e0.x*e1.y-e0.y*e1.x
        t=((b-a).x*e1.y-(b-a).y*e1.x)/den
        res.append(tuple(a+e0*t))
    return res
E=offset_ortho(P,OV)
def prism(mat,pts,z0,z1,fm_bot=None,fm_top=None):
    n=len(pts)
    poly(fm_bot or mat,[(x,y,z0) for (x,y) in pts[::-1]]); poly(fm_top or mat,[(x,y,z1) for (x,y) in pts])
    for i in range(n):
        (xa,ya),(xb,yb)=pts[i],pts[(i+1)%n]; poly(mat,[(xa,ya,z0),(xb,yb,z0),(xb,yb,z1),(xa,ya,z1)])
prism(FASCIA,E,ZR,ZR+0.30,fm_bot=SOFFIT)
# 落水管
for (x,y) in [(X4+H+0.115,0.55),(X4+H+0.115,YG-0.55),(X1-H-0.115,YG-0.55)]:
    cyl(PIPE,x,y,-0.27,ZR,0.055); box(GALV,x-0.08,x+0.08,y-0.08,y+0.08,-0.30,-0.248)
    for z in (1.5,4.5,7.5): cyl(STEEL,x,y,z,z+0.03,0.062)
# 门廊（B 轴前，西跨+中跨）与台阶、散水
box(PORCH,X1-H-0.02,X3-H,YA-H,YB-H,-0.30,-0.02)
box(PORCH,4.1,7.1,YA-H-0.36,YA-H,-0.30,-0.16)
box(ST,X1-H-0.065,X3-H,YA-H-0.045,YA-H,-0.30,-0.02); box(ST,X1-H-0.065,X1-H-0.02,YA-H-0.045,YB-H,-0.30,-0.02)
box(GALV,0.62,3.08,YB-H-0.16,YB-H-0.10,-0.02,-0.017); box(SEAL,0.64,3.06,YB-H-0.134,YB-H-0.126,-0.017,-0.0165)
box(ST,X4+H,X4+H+0.36,6.43,7.73,-0.30,-0.13)

# ---- 散水 800（坡 4%）+ 盖板排水沟（净宽 250，沟壁 100）----
x0r,x1r,y0r,y1r=X1-H-0.045,X4+H+0.045,YA-H-0.045,YG+H+0.045     # R0：勒脚外皮
SIDES={'N':(x0r,x1r),'S':(x0r,x1r),'E':(y0r,y1r),'W':(y0r,y1r)}
def rp(sd,t,d):
    return {'N':(t,y1r+d),'S':(t,y0r-d),'E':(x1r+d,t),'W':(x0r-d,t)}[sd]
def zap(d): return -0.258-(d-0.02)*0.04
def solid(mat,pts2,ztop,zbot):
    a=sum(pts2[i][0]*pts2[(i+1)%len(pts2)][1]-pts2[(i+1)%len(pts2)][0]*pts2[i][1] for i in range(len(pts2)))
    idx=list(range(len(pts2)))
    if a<0: idx=idx[::-1]
    P2=[pts2[i] for i in idx]; ZT=[ztop[i] for i in idx]
    poly(mat,[(x,y,z) for (x,y),z in zip(P2,ZT)])
    n=len(P2)
    for i in range(n):
        j=(i+1)%n; (xa,ya),(xb,yb)=P2[i],P2[j]
        poly(mat,[(xa,ya,zbot),(xb,yb,zbot),(xb,yb,ZT[j]),(xa,ya,ZT[i])])
def ring_piece(mat,sd,t0,t1,d0,d1,zf,zbot,c0,c1,cg=0.0):
    lo,hi=SIDES[sd]
    # c0/c1：该端是否在转角（45° 斜接）
    ti0=(lo-d0+cg) if c0 else t0; to0=(lo-d1+cg) if c0 else t0
    ti1=(hi+d0-cg) if c1 else t1; to1=(hi+d1-cg) if c1 else t1
    pts=[rp(sd,ti0,d0),rp(sd,ti1,d0),rp(sd,to1,d1),rp(sd,to0,d1)]
    solid(mat,pts,[zf(d0),zf(d0),zf(d1),zf(d1)],zbot)
JOINTS={'N':[X2,X3],'S':[X2,X3],'E':[YC,YE],'W':[YC,YE]}
PIT=('N',6.125,0.30)
for sd in 'NSEW':
    lo,hi=SIDES[sd]
    # 密封胶底层（墙边缝、分格缝里看到的部分）
    ring_piece(SEAL,sd,lo,hi,0.0,0.845,lambda d:zap(d)-0.006,-0.40,True,True)
    cuts=[lo-0.845]+JOINTS[sd]+[hi+0.845]
    for k in range(len(cuts)-1):
        t0=cuts[k]+(0.01 if k>0 else 0); t1=cuts[k+1]-(0.01 if k<len(cuts)-2 else 0)
        ring_piece(APRON,sd,t0,t1,0.02,0.845,zap,-0.40,k==0,k==len(cuts)-2,cg=0.014)
    # 排水沟：内外沟壁、沟底、镀锌角钢护边、格栅盖板（南面不做沟，东西两侧从南面散水外沿起，北面转角斜接）
    if sd=='S': continue
    spans=[(lo,hi,True,True)]
    if sd in 'EW':
        spans=[(lo-0.845,hi,False,True)]
        ring_piece(DCON,sd,lo-0.945,lo-0.845,0.845,1.295,lambda d:-0.292,-0.60,False,False)   # 沟头堵头
    if sd==PIT[0]:
        pc,ph=PIT[1],PIT[2]; spans=[(lo,pc-ph,True,False),(pc+ph,hi,False,True)]
    for (a,b,c0,c1) in spans:
        ring_piece(DCON,sd,a,b,0.845,0.945,lambda d:-0.292,-0.60,c0,c1)
        ring_piece(DCON,sd,a,b,1.195,1.295,lambda d:-0.292,-0.60,c0,c1)
        ring_piece(GALV,sd,a,b,0.933,0.947,lambda d:-0.2905,-0.30,c0,c1)
        ring_piece(GALV,sd,a,b,1.193,1.207,lambda d:-0.2905,-0.30,c0,c1)
        for k in range(8):
            dk=0.957+k*0.0326
            ring_piece(GALV,sd,a,b,dk,dk+0.005,lambda d:-0.295,-0.325,c0,c1)
        t=a-(1.195 if c0 else 0)+0.05
        while t<b+(1.195 if c1 else 0)-0.04:
            dmin=0.947
            if c0 and t<lo: dmin=max(dmin,lo-t)
            if c1 and t>hi: dmin=max(dmin,t-hi)
            if dmin<1.19:
                p0=rp(sd,t-0.003,dmin); p1=rp(sd,t+0.003,1.193)
                box(GALV,p0[0],p1[0],p0[1],p1[1],-0.301,-0.295)
            t+=0.10
    ring_piece(DCON,sd,lo-(0.845 if sd in 'EW' else 0),hi,0.945,1.195,lambda d:-0.56,-0.60,sd=='N',True)
# 沉砂井（北侧中间，内净 600×450，井底 -0.95）
pc,ph=PIT[1],PIT[2]
a0p=rp('N',pc-ph,0.845); a1p=rp('N',pc+ph,1.295)
box(SEAL,a0p[0],a1p[0],a0p[1],a1p[1],-0.96,-0.95)
for k in range(14):
    xx=pc-ph+0.03+k*(2*ph-0.06)/13
    box(GALV,xx-0.006,xx+0.006,a0p[1]+0.03,a1p[1]-0.03,-0.33,-0.289)
box(GALV,a0p[0],a1p[0],a0p[1],a0p[1]+0.03,-0.33,-0.289); box(GALV,a0p[0],a1p[0],a1p[1]-0.03,a1p[1],-0.33,-0.289)
box(GALV,a0p[0],a0p[0]+0.03,a0p[1],a1p[1],-0.33,-0.289); box(GALV,a1p[0]-0.03,a1p[0],a0p[1],a1p[1],-0.33,-0.289)
box(DCON,a0p[0]-0.12,a0p[0],a0p[1],a1p[1],-0.95,-0.33); box(DCON,a1p[0],a1p[0]+0.12,a0p[1],a1p[1],-0.95,-0.33)

# ---------------- 室内（透过玻璃看到的部分） ----------------
FP12=[(X1,X3,YB,YG),(X3,X4,YA,YG)]; FP3=[(X1,X2,YC,YG),(X2,X3,YB,YG),(X3,X4,YA,YG)]
for (z,fp) in [(Z1,FP12),(Z2,FP12),(Z3,FP3)]:
    for (x0,x1,y0,y1) in fp:
        box(INTF,x0+H,x1-H if x1==X4 else x1+H,y0+H,y1-H,z-0.12,z+0.0)
for (z,fp) in [(Z2,FP12),(Z3,FP12),(ZR,FP3)]:
    for (x0,x1,y0,y1) in fp:
        box(CEIL,x0+H,x1-H if x1==X4 else x1+H,y0+H,y1-H,z-0.26,z-0.13)
def part(axis,c,a0,a1,z0,z1,doors):
    cur=a0
    for (d0,d1) in doors+[(a1,a1)]:
        if d0>cur: lbox(INT,axis,cur,d0,c-0.06,c+0.06,z0,z1-0.12)
        if d1>d0: lbox(INT,axis,d0,d1,c-0.06,c+0.06,z0+2.1,z1-0.12)
        cur=d1
for (z0,z1) in [(Z1,Z2),(Z2,Z3),(Z3,ZR)]:
    part('y',X2,YB if z0<Z3 else YC,YG,z0,z1,[(3.2,4.1),(8.0,8.9)])
    part('y',X3,YD,YG,z0,z1,[(6.8,7.7)])
    part('x',YE,X1,X2,z0,z1,[(2.2,3.1)])
    part('x',YE,X3,X4,z0,z1,[(8.0,8.9)])
    part('x',YD,X1,X2,z0,z1,[(2.6,3.5)])

# ---------------- 屋面：正交多边形四坡顶 = 各极大矩形四坡顶的并集 ----------------
ZB=ZR+0.30; SL=0.40
def hip_solid(name,x0,x1,y0,y1):
    w=x1-x0; d=y1-y0; h=min(w,d)/2; zt=ZB+SL*h
    bm=bmesh.new()
    b=[bm.verts.new(v) for v in [(x0,y0,ZB),(x1,y0,ZB),(x1,y1,ZB),(x0,y1,ZB)]]
    if w>=d:
        r=[bm.verts.new((x0+h,(y0+y1)/2,zt)),bm.verts.new((x1-h,(y0+y1)/2,zt))]
        bm.faces.new([b[3],b[2],b[1],b[0]]); bm.faces.new([b[0],b[1],r[1],r[0]]); bm.faces.new([b[1],b[2],r[1]])
        bm.faces.new([b[2],b[3],r[0],r[1]]); bm.faces.new([b[3],b[0],r[0]])
    else:
        r=[bm.verts.new(((x0+x1)/2,y0+h,zt)),bm.verts.new(((x0+x1)/2,y1-h,zt))]
        bm.faces.new([b[3],b[2],b[1],b[0]]); bm.faces.new([b[0],b[1],r[0]]); bm.faces.new([b[1],b[2],r[1],r[0]])
        bm.faces.new([b[2],b[3],r[1]]); bm.faces.new([b[3],b[0],r[0],r[1]])
    me=bpy.data.meshes.new(name); bm.to_mesh(me); bm.free(); o=bpy.data.objects.new(name,me); sc.collection.objects.link(o); return o
ex=[v[0] for v in E]; ey=[v[1] for v in E]
xa,xb,xc,xd=sorted(set(round(v,4) for v in ex)); ya,yb,yc,yd=sorted(set(round(v,4) for v in ey))
R1=hip_solid('roofA',xa,xd,yc,yd); R2=hip_solid('roofB',xb,xd,yb,yd); R3=hip_solid('roofC',xc,xd,ya,yd)
for o in (R2,R3):
    md=R1.modifiers.new('u','BOOLEAN'); md.operation='UNION'; md.solver='EXACT'; md.object=o
bpy.context.view_layer.objects.active=R1; R1.select_set(True)
dg=bpy.context.evaluated_depsgraph_get(); me=bpy.data.meshes.new_from_object(R1.evaluated_get(dg))
for o in (R1,R2,R3): bpy.data.objects.remove(o)
roof=bpy.data.objects.new('roof',me); sc.collection.objects.link(roof)
bm=bmesh.new(); bm.from_mesh(me); bmesh.ops.dissolve_limit(bm,angle_limit=math.radians(0.5),verts=bm.verts,edges=bm.edges)
bm.normal_update()
uvl=bm.loops.layers.uv.new('UVMap')
me.materials.clear(); me.materials.append(ROOF); me.materials.append(FASCIA)
caps=[]
for f in bm.faces:
    n=f.normal
    if n.z<0.05: f.material_index=1; continue
    t=Vector((-n.y,n.x,0)).normalized(); s=n.cross(t).normalized()
    if s.z<0: s=-s
    for l in f.loops:
        p=l.vert.co; l[uvl].uv=(p.dot(t),p.dot(s))
for e in bm.edges:
    if len(e.link_faces)!=2: continue
    f1,f2=e.link_faces
    if f1.normal.z<0.05 or f2.normal.z<0.05: continue
    if f1.normal.dot(f2.normal)>0.999: continue
    ov=[v for v in f2.verts if v not in e.verts][0]
    if f1.normal.dot(ov.co-e.verts[0].co)<-1e-4: caps.append((e.verts[0].co.copy(),e.verts[1].co.copy()))
bm.to_mesh(me); bm.free()
# 脊瓦
for (a,b) in caps:
    d=(b-a); L_=d.length; mid=(a+b)/2
    cy_=bpy.data.meshes.new('cap'); bm=bmesh.new(); bmesh.ops.create_cone(bm,cap_ends=True,segments=12,radius1=0.085,radius2=0.085,depth=L_)
    bm.to_mesh(cy_); bm.free(); o=bpy.data.objects.new('ridgecap',cy_); sc.collection.objects.link(o)
    o.location=mid+Vector((0,0,0.035)); o.rotation_euler=Vector((0,0,1)).rotation_difference(d.normalized()).to_euler(); cy_.materials.append(CAP)

# ---------------- 场地 ----------------
hx0,hx1,hy0,hy1=x0r-1.295,x1r+1.295,y0r-1.295,y1r+1.295
YR=hy1+0.9
ys=y0r-0.945   # 南面不做沟：院子水泥地直接接到散水外沿
box(YARD,-7.0,26.0,-22.0,ys,-0.32,-0.30); box(YARD,-7.0,26.0,hy1,YR,-0.32,-0.30)
box(YARD,x0r-0.845,x1r+0.845,ys,y0r-0.845,-0.32,-0.30)
box(YARD,-7.0,hx0,ys,hy1,-0.32,-0.30); box(YARD,hx1,26.0,ys,hy1,-0.32,-0.30)
box(ROAD,-90,110,YR,YR+5.6,-0.33,-0.30)
# 院子水泥地切缝（约 4 m 一格）
for xg in [x0r-0.845+4.0*k for k in range(-1,5)]:
    if -7.0<xg<26.0: box(SEAL,xg-0.004,xg+0.004,-22.0,ys,-0.30,-0.2995)
for yg in [ys-4.0*k for k in range(1,6)]:
    box(SEAL,-7.0,26.0,yg-0.004,yg+0.004,-0.30,-0.2995)
box(GRASS,-400,400,-400,400,-0.40,-0.34)

# 远山
for i in range(14):
    a=2*math.pi*i/14+random.uniform(-0.15,0.15); r=random.uniform(320,520)
    bpy.ops.mesh.primitive_uv_sphere_add(segments=24,ring_count=12,location=(math.sin(a)*r+6,math.cos(a)*r+5,-20))
    o=bpy.context.active_object; o.scale=(random.uniform(120,220),random.uniform(80,140),random.uniform(35,75)); o.data.materials.append(HILL)
    bpy.ops.object.shade_smooth()
# 邻居房子（简化体块）
def hip_simple(x0,x1,y0,y1,z0,mat):
    w=x1-x0; d=y1-y0; h=min(w,d)/2; zt=z0+0.42*h
    if w>=d: r=[(x0+h,(y0+y1)/2,zt),(x1-h,(y0+y1)/2,zt)]; fs=[[0,1,5,4],[1,2,5],[2,3,4,5],[3,0,4]]
    else: r=[((x0+x1)/2,y0+h,zt),((x0+x1)/2,y1-h,zt)]; fs=[[0,1,4],[1,2,5,4],[2,3,5],[3,0,4,5]]
    vs=[(x0,y0,z0),(x1,y0,z0),(x1,y1,z0),(x0,y1,z0)]+r
    for f in fs: poly(mat,[vs[i] for i in f])
def neighbour(x0,x1,y0,y1,floors,mat,face):
    zt=floors*3.1
    box(mat,x0,x1,y0,y1,-0.3,zt)
    hip_simple(x0-0.5,x1+0.5,y0-0.5,y1+0.5,zt,NROOF)
    for f in range(floors):
        zb=f*3.1+1.0
        if face in ('s','n'):
            yy=y0-0.01 if face=='s' else y1+0.01
            for xx in [x0+1.2+k*2.6 for k in range(int((x1-x0-1.5)/2.6))]:
                box(NWIN,xx,xx+1.4,yy-0.005,yy+0.005,zb,zb+1.5)
        else:
            xx=x1+0.01 if face=='e' else x0-0.01
            for yy in [y0+1.2+k*2.6 for k in range(int((y1-y0-1.5)/2.6))]:
                box(NWIN,xx-0.005,xx+0.005,yy,yy+1.4,zb,zb+1.5)


# ---------------- 生成网格对象 ----------------
for k,g in GEO.items():
    me=bpy.data.meshes.new(k); me.from_pydata(g['v'],[],g['f']); me.update()
    bm=bmesh.new(); bm.from_mesh(me); bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=1e-5); bm.to_mesh(me); bm.free()
    me.materials.append(g['m']); o=bpy.data.objects.new(k,me); sc.collection.objects.link(o)

# ---------------- 植物 ----------------
def append(blend,names):
    with bpy.data.libraries.load(os.path.join(D,'ph',blend),link=False) as (s,d): d.objects=[n for n in s.objects if n in names]
    coll=bpy.data.collections.new(blend.split('/')[0]); 
    for o in d.objects: coll.objects.link(o); o.location=(0,0,0)
    return coll
def inst(coll,x,y,z=-0.3,rot=0.0,s=1.0):
    e=bpy.data.objects.new('i_'+coll.name,None); e.instance_type='COLLECTION'; e.instance_collection=coll
    e.location=(x,y,z); e.rotation_euler=(0,0,rot); e.scale=(s,s,s); sc.collection.objects.link(e); return e
TREE=append('tree_small_02/tree_small_02.blend',['tree_small_02_LOD1','tree_small_02_trunk'])
SH=[append('shrub_02/shrub_02.blend',[f'shrub_02_{c}_LOD1']) for c in 'abcd']
for (x,y,s,r) in [(-10.5,1.5,2.1,0.3),(19.5,4.0,2.2,1.2),(27.0,12.0,2.4,2.0),(-13.0,13.0,2.2,0.8),(12.0,-30.0,1.9,2.6),(-9.0,-26.0,1.8,4.0),(34,-4,2.3,5.0),(-16,6,2.4,1.7),(-14,26,2.6,2.9),(10,30,2.5,0.4),(32,24,2.2,3.3),(-20,-12,2.0,5.5)]:
    inst(TREE,x,y,-0.3,r,s)
random.seed(11)
for k in range(34):
    a=2*math.pi*k/34+random.uniform(-0.06,0.06); r=random.uniform(34,62)
    x=6+math.sin(a)*r*1.1; y=5+math.cos(a)*r
    inst(TREE,x,y,-0.3,random.uniform(0,6.28),random.uniform(2.0,3.0))


# ---------------- 天空、太阳、渲染 ----------------
w=bpy.data.worlds.new('w'); sc.world=w
try: w.use_nodes=True
except Exception: pass
wn=w.node_tree.nodes; wl=w.node_tree.links
bg=wn['Background']; env=wn.new('ShaderNodeTexEnvironment'); env.image=bpy.data.images.load(os.path.join(D,'ext/hdri/kloofendal_48d_partly_cloudy_puresky.hdr'))
tc=wn.new('ShaderNodeTexCoord'); mp=wn.new('ShaderNodeMapping'); wl.new(tc.outputs['Generated'],mp.inputs['Vector']); wl.new(mp.outputs[0],env.inputs['Vector']); wl.new(env.outputs[0],bg.inputs['Color'])
bg.inputs['Strength'].default_value=float(A.get('sky','1.0'))
# 找 HDRI 太阳
import numpy as np
im=env.image; Wd,Hd=im.size; px=np.empty(Wd*Hd*4,dtype=np.float32); im.pixels.foreach_get(px); px=px.reshape(Hd,Wd,4)
lum=px[...,0]*0.2+px[...,1]*0.7+px[...,2]*0.1; j,i=np.unravel_index(np.argmax(lum),lum.shape)
u=(i+0.5)/Wd; v=(j+0.5)/Hd; el=(v-0.5)*math.pi; ang=(0.5-u)*2*math.pi
dsun=Vector((-math.cos(ang)*math.cos(el),math.sin(ang)*math.cos(el),math.sin(el)))
bear=math.radians(float(A.get('sunaz','215')))
want_az=math.atan2(math.cos(bear),math.sin(bear))   # 世界方位角（自 +x 逆时针）
have_az=math.atan2(dsun.y,dsun.x)
mp.inputs['Rotation'].default_value=(0,0,have_az-want_az)
print('HDRI sun elev',round(math.degrees(el),1))

cam=bpy.data.cameras.new('cam'); cam.sensor_width=36; co=bpy.data.objects.new('cam',cam); sc.collection.objects.link(co); sc.camera=co
VIEWS={
 'S':  ((6.1,-14.2,1.6),(6.1,5.0),26,5.7),
 'SE': ((21.5,-12.5,1.65),(6.6,4.6),24,5.4),
 'SW': ((-10.5,-12.5,1.65),(5.6,4.6),24,5.4),
 'BAL':((1.6,-9.8,1.65),(4.2,1.0),26,5.9),
 'SSE':((15.5,-15.0,1.65),(6.6,3.0),30,5.6),
 'NW': ((-8.0,19.5,1.6),(5.0,8.0),22,5.4),
 'NE': ((21.0,20.0,1.65),(7.0,6.5),24,5.4),
 'AIR':((30.0,-24.0,21.0),(6.0,5.0),30,3.0),
 'DET':((16.6,-3.6,1.55),(12.0,0.9),28,-0.15),
 'DETN':((9.6,15.6,1.6),(6.4,11.6),28,-0.2),
}
v=VIEWS[A.get('cam','SE')]
(cx,cy_,cz),(tx,ty),lens,tz=v
co.location=(cx,cy_,cz); cam.lens=lens
yaw=math.atan2(ty-cy_,tx-cx)
dist=math.hypot(tx-cx,ty-cy_)
if A.get('cam') in ('AIR','DET','DETN'):
    pitch=math.atan2(tz-cz,dist); co.rotation_euler=(math.pi/2+pitch,0,yaw-math.pi/2)
else:
    co.rotation_euler=(math.pi/2,0,yaw-math.pi/2); cam.shift_y=(tz-cz)/dist*lens/36*float(A.get('shiftk','1.0'))*(float(A.get('resx','1800'))/float(A.get('resx','1800')))
r=sc.render; r.engine='CYCLES'; r.resolution_x=int(A.get('resx','1800')); r.resolution_y=int(int(A.get('resx','1800'))*2/3); r.resolution_percentage=100
cam.sensor_fit='HORIZONTAL'
cyc=sc.cycles; cyc.device='CPU'; cyc.samples=int(A.get('spp','128')); cyc.use_adaptive_sampling=True; cyc.adaptive_threshold=0.02
cyc.max_bounces=8; cyc.diffuse_bounces=4; cyc.glossy_bounces=4; cyc.transmission_bounces=8; cyc.transparent_max_bounces=16
cyc.caustics_reflective=False; cyc.caustics_refractive=False; cyc.sample_clamp_indirect=10.0; cyc.use_denoising=True
vs=sc.view_settings; vs.view_transform='AgX'
try: vs.look='AgX - Medium High Contrast'
except Exception: pass
vs.exposure=float(A.get('exp','0.0'))
if A.get('blend'): bpy.ops.wm.save_as_mainfile(filepath=A['blend'])
if A.get('glb'):
    # 交互模型：去掉树和远山，材质换成 glTF 能识别的简单 PBR
    for o in list(sc.objects):
        if o.name.startswith('i_') or o.name.startswith('Sphere') or o.type in ('CAMERA','LIGHT'): bpy.data.objects.remove(o)
    for c in list(bpy.data.collections): bpy.data.collections.remove(c)
    g=bpy.data.objects.get('grass')
    if g:
        for v in g.data.vertices: v.co.x=max(-45,min(55,v.co.x)); v.co.y=max(-40,min(50,v.co.y))
    COL={'wall':(0.62,0.585,0.51),'trim':(0.66,0.63,0.56),'soffit':(0.72,0.71,0.68),'interior':(0.5,0.48,0.45),'intfloor':(0.35,0.33,0.30),
         'ceiling':(0.6,0.6,0.58),'fascia':(0.05,0.052,0.056),'plinth':(0.16,0.16,0.16),'frame':(0.03,0.032,0.036),'handle':(0.6,0.6,0.6),
         'rail':(0.035,0.037,0.04),'pipe':(0.78,0.78,0.76),'acunit':(0.8,0.8,0.78),'darkgrille':(0.03,0.03,0.03),'steel':(0.4,0.4,0.42),
         'downlight':(0.85,0.85,0.85),'ridgecap':(0.05,0.052,0.056),'yard':(0.36,0.355,0.34),'road':(0.07,0.07,0.075),'apron':(0.30,0.30,0.29),
         'porch':(0.17,0.17,0.165),'stone':(0.08,0.08,0.085),'seal':(0.02,0.02,0.02),'drainconc':(0.30,0.30,0.29),'galv':(0.5,0.51,0.52),'grass':(0.11,0.13,0.05),'glassedge':(0.30,0.48,0.43),'doorframe':(0.06,0.035,0.022),'doorleaf':(0.045,0.034,0.026),'gold':(0.75,0.55,0.28),
         'curtain_a':(0.72,0.69,0.62),'curtain_b':(0.55,0.50,0.44),'sheer':(0.85,0.85,0.83)}
    cache={}
    def simple(name):
        if name in cache: return cache[name]
        m=bpy.data.materials.new('x_'+name); m.use_nodes=True; p=N(m)['Principled BSDF']
        if name=='railglass':
            p.inputs['Base Color'].default_value=(0.80,0.90,0.88,1); p.inputs['Roughness'].default_value=0.02; p.inputs['Alpha'].default_value=0.25
        elif name=='glass':
            p.inputs['Base Color'].default_value=(0.55,0.65,0.70,1); p.inputs['Roughness'].default_value=0.02; p.inputs['Alpha'].default_value=0.28
            p.inputs['Metallic'].default_value=0.0
        elif name=='rooftile':
            t=N(m).new('ShaderNodeTexImage'); t.image=bpy.data.images.load(os.path.join(D,'ext/viewer/roof_dark.jpg'))
            L(m,t.outputs[0],p.inputs['Base Color']); p.inputs['Roughness'].default_value=0.7
            tc=N(m).new('ShaderNodeTexCoord'); mp=N(m).new('ShaderNodeMapping'); mp.inputs['Scale'].default_value=(1/2.6,1/2.6,1)
            L(m,tc.outputs['UV'],mp.inputs['Vector']); L(m,mp.outputs[0],t.inputs['Vector'])
        else:
            c=COL.get(name,(0.6,0.6,0.6)); p.inputs['Base Color'].default_value=(*c,1)
            p.inputs['Roughness'].default_value=0.35 if name in ('frame','rail','doorleaf','gold','handle','steel','galv') else 0.85
            p.inputs['Metallic'].default_value=0.6 if name in ('frame','rail','doorleaf','gold','handle','steel','galv') else 0.0
            if name=='sheer': p.inputs['Alpha'].default_value=0.5
        cache[name]=m; return m
    for o in sc.objects:
        if o.type!='MESH': continue
        for i,ms in enumerate(o.data.materials):
            if ms: o.data.materials[i]=simple(ms.name)
    bpy.ops.export_scene.gltf(filepath=A['glb'],export_format='GLB',export_yup=True,export_apply=True,export_image_format='JPEG')
    print('glb done',A['glb'])
if A.get('out'):
    r.image_settings.file_format='PNG'; r.filepath=A['out']; bpy.ops.render.render(write_still=True); print('done',A['out'])
