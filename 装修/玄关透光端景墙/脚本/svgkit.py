import math
FONT="'WenQuanYi Zen Hei','Noto Sans CJK SC',sans-serif"
class SVG:
    def __init__(s,w,h): s.w=w; s.h=h; s.e=[]
    def add(s,x): s.e.append(x)
    def line(s,x1,y1,x2,y2,w=1,c='#111',dash=None,cap='butt'):
        d=f' stroke-dasharray="{dash}"' if dash else ''
        s.add(f'<line x1="{x1:.1f}" y1="{y1:.1f}" x2="{x2:.1f}" y2="{y2:.1f}" stroke="{c}" stroke-width="{w}" stroke-linecap="{cap}"{d}/>')
    def pl(s,pts,w=1,c='#111',fill='none',dash=None,close=False,op=None):
        d=' '.join(f'{x:.1f},{y:.1f}' for x,y in pts); tag='polygon' if close else 'polyline'
        da=f' stroke-dasharray="{dash}"' if dash else ''; o=f' fill-opacity="{op}"' if op else ''
        s.add(f'<{tag} points="{d}" fill="{fill}" stroke="{c}" stroke-width="{w}" stroke-linejoin="miter"{da}{o}/>')
    def rect(s,x,y,w,h,fill='none',c='#111',sw=1,dash=None):
        if w<0: x,w=x+w,-w
        if h<0: y,h=y+h,-h
        da=f' stroke-dasharray="{dash}"' if dash else ''
        s.add(f'<rect x="{x:.1f}" y="{y:.1f}" width="{w:.1f}" height="{h:.1f}" fill="{fill}" stroke="{c}" stroke-width="{sw}"{da}/>')
    def circ(s,x,y,r,fill='none',c='#111',sw=1):
        s.add(f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{r:.1f}" fill="{fill}" stroke="{c}" stroke-width="{sw}"/>')
    def text(s,x,y,t,size=12,anchor='start',weight='normal',c='#111',rot=None,bg=False):
        r=f' transform="rotate({rot} {x:.1f} {y:.1f})"' if rot is not None else ''
        if bg:
            w=len(t)*size*0.95 if any(ord(ch)>255 for ch in t) else len(t)*size*0.6
            x0={'start':x,'middle':x-w/2,'end':x-w}[anchor]
            s.add(f'<rect x="{x0-2:.1f}" y="{y-size*0.95:.1f}" width="{w+4:.1f}" height="{size*1.25:.1f}" fill="#fff"{r}/>')
        s.add(f'<text x="{x:.1f}" y="{y:.1f}" font-size="{size}" text-anchor="{anchor}" font-weight="{weight}" fill="{c}" font-family="{FONT}"{r}>{t}</text>')
    def arrow(s,x1,y1,x2,y2,w=1.2,c='#111',head=7):
        s.line(x1,y1,x2,y2,w,c); a=math.atan2(y2-y1,x2-x1)
        p=[(x2,y2),(x2-head*math.cos(a-0.35),y2-head*math.sin(a-0.35)),(x2-head*math.cos(a+0.35),y2-head*math.sin(a+0.35))]
        s.pl(p,0,c,fill=c,close=True)
    def tick(s,x,y,c='#111'):
        s.line(x-3.5,y+3.5,x+3.5,y-3.5,1.4,c)
    def dimh(s,x1,x2,y,label,ext=None,size=11,c='#111'):
        s.line(x1-6,y,x2+6,y,0.7,c); s.tick(x1,y,c); s.tick(x2,y,c)
        if ext is not None:
            for x in (x1,x2): s.line(x,ext,x,y+(4 if ext<y else -4),0.5,c)
        s.text((x1+x2)/2,y-4,label,size,'middle',c=c)
    def dimv(s,y1,y2,x,label,ext=None,size=11,c='#111',side='left'):
        s.line(x,y1-6,x,y2+6,0.7,c); s.tick(x,y1,c); s.tick(x,y2,c)
        if ext is not None:
            for y in (y1,y2): s.line(ext,y,x+(4 if ext<x else -4),y,0.5,c)
        tx=x-4 if side=='left' else x+12
        s.text(tx,(y1+y2)/2,label,size,'middle',c=c,rot=-90)
    def elev(s,x,y,label,size=11,dirn=1,ln=70,c='#111'):
        # ▽ 标高符号：尖点在 (x,y)
        s.pl([(x,y),(x-6,y-7),(x+6,y-7)],0.8,c,close=True)
        s.line(x-6,y-7,x+dirn*ln,y-7,0.8,c)
        s.text(x+(8 if dirn>0 else -8),y-10,label,size,'start' if dirn>0 else 'end',c=c)
    def leader(s,pts,label,size=11.5,c='#111',dot=True,anchor='start'):
        s.pl(pts,0.7,c)
        if dot: s.circ(pts[0][0],pts[0][1],1.8,fill=c,c=c,sw=0)
        x,y=pts[-1]
        s.text(x+(4 if anchor=='start' else -4),y+4,label,size,anchor,c=c)
    def bubble(s,x,y,t,r=12,size=13):
        s.circ(x,y,r,fill='#fff',sw=1); s.text(x,y+size*0.36,t,size,'middle')
    def defs(s):
        return '''<defs>
<pattern id="brick" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="7" height="7" fill="#f3e3d3"/><line x1="0" y1="0" x2="0" y2="7" stroke="#9a6b4b" stroke-width="0.8"/></pattern>
<pattern id="conc" width="14" height="14" patternUnits="userSpaceOnUse"><rect width="14" height="14" fill="#ececea"/><circle cx="3" cy="4" r="0.9" fill="#777"/><circle cx="10" cy="9" r="0.7" fill="#777"/><path d="M6 11 l2 -3 l1.5 3z" fill="none" stroke="#777" stroke-width="0.6"/></pattern>
<pattern id="concd" width="14" height="14" patternUnits="userSpaceOnUse"><rect width="14" height="14" fill="#dcdcd8"/><circle cx="3" cy="4" r="0.9" fill="#666"/><circle cx="10" cy="9" r="0.7" fill="#666"/><path d="M6 11 l2 -3 l1.5 3z" fill="none" stroke="#666" stroke-width="0.6"/></pattern>
<pattern id="gravel" width="16" height="12" patternUnits="userSpaceOnUse"><rect width="16" height="12" fill="#f4f1ea"/><ellipse cx="4" cy="4" rx="2.6" ry="1.8" fill="none" stroke="#8a8170" stroke-width="0.7"/><ellipse cx="12" cy="8.5" rx="2.2" ry="1.6" fill="none" stroke="#8a8170" stroke-width="0.7"/></pattern>
<pattern id="earth" width="22" height="22" patternUnits="userSpaceOnUse"><rect width="22" height="22" fill="#f6f2ea"/><path d="M0 22 L22 0" stroke="#a89f8c" stroke-width="0.7"/><path d="M-5 11 L11 -5 M11 27 L27 11" stroke="#a89f8c" stroke-width="0.4"/></pattern>
<pattern id="stone" width="9" height="9" patternUnits="userSpaceOnUse"><rect width="9" height="9" fill="#3b3b3e"/><circle cx="2" cy="3" r="0.7" fill="#bbb"/><circle cx="6.5" cy="7" r="0.6" fill="#999"/></pattern>
<pattern id="mortar" width="6" height="6" patternUnits="userSpaceOnUse"><rect width="6" height="6" fill="#e9e6df"/><circle cx="2" cy="2" r="0.5" fill="#888"/><circle cx="5" cy="4.5" r="0.4" fill="#888"/></pattern>
<pattern id="apronp" width="10" height="10" patternUnits="userSpaceOnUse"><rect width="10" height="10" fill="#eeeeec"/><circle cx="2.5" cy="2.5" r="0.6" fill="#999"/><circle cx="7.5" cy="7.5" r="0.6" fill="#999"/></pattern>
<pattern id="water" width="10" height="6" patternUnits="userSpaceOnUse"><rect width="10" height="6" fill="#d7e7f5"/></pattern>
</defs>'''
    def html(s,title):
        body=f'<svg xmlns="http://www.w3.org/2000/svg" width="{s.w}" height="{s.h}" viewBox="0 0 {s.w} {s.h}">{s.defs()}<rect width="{s.w}" height="{s.h}" fill="#fff"/>'+'\n'.join(s.e)+'</svg>'
        return f'<!DOCTYPE html><html><head><meta charset="utf-8"><title>{title}</title><style>body{{margin:0;background:#fff}}</style></head><body><div class="w" style="width:{s.w}px">{body}</div></body></html>'
def frame(s,title,no,scale,extra=''):
    W,Hh=s.w,s.h
    s.rect(14,14,W-28,Hh-28,sw=1.2); s.rect(22,22,W-44,Hh-44,sw=2.2)
    x0=W-470; y0=Hh-150
    s.rect(x0,y0,448,128,sw=1.6)
    for yy in (y0+46,y0+74,y0+102): s.line(x0,yy,x0+448,yy,0.8)
    s.line(x0+90,y0+46,x0+90,y0+128,0.8); s.line(x0+250,y0+74,x0+250,y0+128,0.8); s.line(x0+320,y0+74,x0+320,y0+128,0.8)
    s.text(x0+224,y0+22,'自建住宅 · 室外工程',13,'middle',c='#444'); s.text(x0+224,y0+40,title,16,'middle','bold')
    s.text(x0+45,y0+65,'工程',12,'middle'); s.text(x0+100,y0+65,'勒脚、散水、排水沟（方案深化）',12)
    s.text(x0+45,y0+93,'比例',12,'middle'); s.text(x0+100,y0+93,scale,12)
    s.text(x0+285,y0+93,'图号',12,'middle'); s.text(x0+330,y0+93,no,12,'start','bold')
    s.text(x0+45,y0+120,'日期',12,'middle'); s.text(x0+100,y0+120,'2026-12',12)
    s.text(x0+285,y0+120,'状态',12,'middle'); s.text(x0+330,y0+120,'施工前复核',12)
