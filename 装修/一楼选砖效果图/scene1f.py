# 一楼东跨（茶桌区 + 鱼缸隔断 + 客厅）效果图：900x1800 亮光砖竖铺，按一层平面图摆家具
import sys, os
SRC=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'scene3f.py')).read()
exec(SRC[:SRC.index('# 地砖')])
exec(SRC[SRC.index('# ---------- 几何 ----------'):SRC.index('# 地面、顶面')])
H=3.15
TILE=A.get('tile','rio')
# ---- 亮光砖 ----
FL=bpy.data.materials.new('floor1f')
try: FL.use_nodes=True
except Exception: pass
nt=FL.node_tree; b=nt.nodes['Principled BSDF']
tc=nt.nodes.new('ShaderNodeTexCoord'); mp=nt.nodes.new('ShaderNodeMapping')
mp.inputs['Scale'].default_value=(1/1.804,1/3.604,1); mp.inputs['Location'].default_value=(-7.588/1.804,9.362/3.604,0)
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
# 玄关（开口后面）：地面、西墙、南墙大门、鞋柜、格栅
wall_y(3.69,0.20,4.9,9.61,[])
wall_x(9.49,0.24,3.59,7.58,[(4.55,6.10,0.0,2.45)])
box('entrydoorL',4.57,5.32,9.40,9.46,0.0,2.43,WALNUT,0.004); box('entrydoorR',5.33,6.08,9.40,9.46,0.0,2.43,WALNUT,0.004)
for x in (5.25,5.40): box('pull',x-0.01,x+0.01,9.37,9.40,0.8,1.6,pmat('brass',(0.75,0.58,0.32),0.25,1.0))
box('foyerback',3.79,7.38,4.90,5.06,0,H,WALL)
box('shoecab',6.98,7.38,7.90,9.37,0.15,2.35,WALNUT,0.004); box('shoetoe',7.02,7.38,7.90,9.37,0.0,0.15,BLACKM)
for yp in (8.39,8.88): box('shoeseam',6.975,6.98,yp-0.002,yp+0.002,0.17,2.33,BLACKM)
for k in range(40):
    yp=6.16+k*0.08; box('lattice',3.80,3.92,yp,yp+0.035,0.0,2.6,WALNUT)
box('latticetop',3.79,3.93,6.12,9.37,2.6,2.66,WALNUT)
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
for (x,yp) in [(5.5,7.0),(5.5,8.6)]:
    l=bpy.data.lights.new('fd','SPOT'); l.energy=30; l.spot_size=math.radians(75); l.spot_blend=0.7; l.color=(1.0,0.90,0.78)
    o=bpy.data.objects.new('fd',l); o.location=(x,Y(yp),H-0.02); sc.collection.objects.link(o)
sun=bpy.data.lights.new('sun','SUN'); sun.energy=3.2; sun.angle=math.radians(0.6); sun.color=(1.0,0.95,0.88)
so=bpy.data.objects.new('sun',sun); sc.collection.objects.link(so)
s=Vector((math.sin(math.radians(28))*math.cos(math.radians(32)),-math.cos(math.radians(28))*math.cos(math.radians(32)),math.sin(math.radians(32))))
so.rotation_euler=(-s).to_track_quat('-Z','Y').to_euler()
w=bpy.data.worlds.new('w'); sc.world=w
try: w.use_nodes=True
except Exception: pass
bg=w.node_tree.nodes['Background']; bg.inputs['Color'].default_value=(0.62,0.74,0.95,1); bg.inputs['Strength'].default_value=1.4
# ---- 相机：茶桌区北边往南看 ----
cam=bpy.data.cameras.new('cam'); cam.sensor_width=36
co=bpy.data.objects.new('cam',cam); sc.collection.objects.link(co); sc.camera=co
co.location=(float(A.get('cx','11.45')),Y(float(A.get('cy','1.05'))),1.45); co.rotation_euler=(math.radians(90),0,math.radians(float(A.get('rz','158')))); cam.lens=float(A.get('lens','17')); cam.shift_y=-0.07
r=sc.render; r.engine='CYCLES'; r.resolution_x=RESX; r.resolution_y=int(RESX*9/16); r.resolution_percentage=100
cy=sc.cycles; cy.device='CPU'; cy.samples=SPP; cy.use_adaptive_sampling=True; cy.adaptive_threshold=0.02
cy.max_bounces=10; cy.diffuse_bounces=5; cy.glossy_bounces=6; cy.transmission_bounces=10; cy.transparent_max_bounces=12
cy.caustics_reflective=False; cy.caustics_refractive=False; cy.sample_clamp_indirect=8.0; cy.blur_glossy=0.5
cy.use_denoising=True
vs=sc.view_settings; vs.view_transform='AgX'
try: vs.look=A.get('look','AgX - Medium High Contrast')
except Exception: pass
vs.exposure=float(A.get('exp','0.0'))
r.image_settings.file_format='PNG'; r.filepath=os.path.join(D,OUT)
bpy.ops.render.render(write_still=True)
print('done',r.filepath)
