"""Create original Luna Tactical art; Pillow, deterministic 3x supersampling.
Usage: python tools/generate_assets.py [--font path/to/ArialBold.ttf]
No source imagery is copied into runtime assets.
"""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont, ImageFilter
import argparse, math, random, os

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "assets" / "480x480-amazfit-t-rex-3-pro-48-mm"
S = 3
C = 240
PALE = "#dfdcc8"
GREEN = (142, 218, 83)
ORANGE = (255, 143, 39)
parser = argparse.ArgumentParser()
parser.add_argument("--font", default=os.environ.get("LUNA_FONT", str(Path(os.environ.get("WINDIR", "C:/Windows")) / "Fonts" / "arialbd.ttf")))
args = parser.parse_args()
if not Path(args.font).is_file():
    raise SystemExit("Provide --font pointing to a bold TTF with Cyrillic coverage.")
OUT.mkdir(parents=True, exist_ok=True)
(OUT / "date").mkdir(exist_ok=True)
(ROOT / "docs").mkdir(exist_ok=True)

def box(x0,y0,x1,y1): return tuple(round(v*S) for v in (x0,y0,x1,y1))
def pt(x,y): return (round(x*S),round(y*S))
def font(sz): return ImageFont.truetype(args.font, round(sz*S))
def canvas(w,h): return Image.new("RGBA",(w*S,h*S),(0,0,0,0))
def finish(im, path, rgb=False):
    out = im.resize((im.width//S,im.height//S),Image.Resampling.LANCZOS)
    if rgb: out=out.convert("RGB")
    out.save(path,optimize=True)
    return out.convert("RGBA")
def text(d,x,y,value,sz,color=PALE,shadow=False):
    if shadow:
        d.text(pt(x+.55,y+1),value,font=font(sz),fill="#040504",anchor="mm")
    d.text(pt(x,y),value,font=font(sz),fill=color,anchor="mm")
def polar(radius, deg):
    a=math.radians(deg)
    return C+radius*math.sin(a), C-radius*math.cos(a)
def disc(d,r,color,outline=None,width=1):
    d.ellipse(box(C-r,C-r,C+r,C+r),fill=color,outline=outline,width=max(1,round(width*S)))
def line(d,a,b,fill,width=1):
    d.line([pt(*a),pt(*b)],fill=fill,width=max(1,round(width*S)))
def rr(d,b,r,fill,outline=None,width=1):
    d.rounded_rectangle(box(*b),radius=round(r*S),fill=fill,outline=outline,width=max(1,round(width*S)))

# Subtle matte radial grain, restricted to the round glass. Nothing resembles a physical case.
rng=random.Random(28621)
base=Image.new("RGB",(480,480))
pixels=[]
for y in range(480):
    for x in range(480):
        r=math.hypot(x-239.5,y-239.5)
        if r>239.6: pixels.append((0,0,0)); continue
        n=rng.gauss(0,2.1)
        edge=3.0*math.cos(r/240*math.pi)
        v=max(5, min(29, int(15+edge+n)))
        if r>=211: v=max(7,min(32,int(20+n+4*math.sin(r*1.5))))
        pixels.append((v,v+1,max(0,v-1)))
base.putdata(pixels)
bg=base.resize((480*S,480*S),Image.Resampling.BICUBIC).convert("RGBA")
d=ImageDraw.Draw(bg)
# Fine engraved compass bezel, just artwork inside the display.
for r,col,w in ((237,"#42483d",.75),(235,"#10120f",1),(212,"#4b5040",.9),(210,"#080a07",1.2),(187,"#34392f",.7),(185,"#080907",.9)):
    disc(d,r,None,col,w)
for a in range(0,360,15):
    if a % 30 == 0:
        val={0:"N",90:"E",180:"S",270:"W"}.get(a,str(a))
        x,y=polar(224,a)
        text(d,x,y,val,17 if a%90==0 else 12,"#ca7041" if a%90==0 else "#a3a596",True)
    else:
        line(d,polar(221,a),polar(229,a),"#76796c",1.3)
for i in range(60):
    a=i*6
    if i%5==0: continue
    line(d,polar(196 if i%5 else 190,a),polar(205,a),"#888977",1.7)
# Traditional large indices, all twelve retained. Date/brand fit the inner field.
for h in range(1,13):
    x,y=polar(158,h*30)
    text(d,x,y,str(h),35 if h in (12,3,6,9) else 30,PALE,True)
# A small lunar emblem and engraved labels, not a third-party badge.
d.ellipse(box(230,118,250,138),fill="#b8c19d")
d.ellipse(box(236,114,253,132),fill="#101310")
text(d,240,151,"LUNA TACTICAL",18,"#d4d6bd",True)
text(d,240,169,"F I E L D   S E R I E S",9,"#929b82",False)
# Date aperture below the pivot, slate metal recess.
rr(d,(165,310,315,343),5,"#070908","#575a4c",1)
rr(d,(168,313,312,340),3,"#121611","#23291f",.7)
line(d,(216,315),(216,338),"#363b2f",.7)
line(d,(251,315),(251,338),"#363b2f",.7)
# A subtle terrain silhouette beneath date, rather than fake metrics.
for j,(points,col,w) in enumerate([
 ([(203,360),(219,348),(228,355),(241,344),(260,358),(272,352),(282,360)],"#515a46",1.1),
 ([(219,348),(222,354),(227,352)],"#747d60",.8),
 ([(241,344),(243,351),(248,349)],"#747d60",.8)]):
    d.line([pt(*p) for p in points],fill=col,width=round(w*S))
bg480=finish(bg,OUT/"dial.png",rgb=True)

# Individual transparent lume overlay, all capsules drawn with glass edge and glow.
marks=canvas(480,480)
def capsule(w,h,color,dual=False):
    im=canvas(w+18,h+18); di=ImageDraw.Draw(im); xx=9; yy=9
    mask=Image.new("L",im.size,0); md=ImageDraw.Draw(mask)
    md.rounded_rectangle(box(xx,yy,xx+w,yy+h),radius=3*S,fill=160)
    glow=Image.new("RGBA",im.size,(*color,0)); glow.putalpha(mask.filter(ImageFilter.GaussianBlur(4*S)))
    im.alpha_composite(glow)
    di=ImageDraw.Draw(im); rr(di,(xx,yy,xx+w,yy+h),3,"#080c07", "#536148",.9)
    rr(di,(xx+1.6,yy+1.2,xx+w-1.6,yy+h-1.2),2,(*color,255),"#172513",.6)
    rr(di,(xx+3,yy+2.6,xx+w-3,yy+h-2.6),1.5,(*tuple(min(255,int(v*.55+115)) for v in color),255))
    line(di,(xx+3,yy+3),(xx+3,yy+h-3),"#ebffd1" if color==GREEN else "#fff2c1",.7)
    return im
for h in range(12):
    a=h*30
    if h==0:
        for dx in (-6.5,6.5):
            cap=capsule(9,24,ORANGE); x,y=polar(196,a); marks.alpha_composite(cap,(round((x+dx)*S-cap.width/2),round(y*S-cap.height/2)))
    else:
        cap=capsule(10,24,GREEN).rotate(-a,Image.Resampling.BICUBIC,expand=True)
        x,y=polar(196,a); marks.alpha_composite(cap,(round(x*S-cap.width/2),round(y*S-cap.height/2)))
marks480=finish(marks,OUT/"lume.png")
runtime=bg480.copy(); runtime.alpha_composite(marks480); runtime.convert("RGB").save(OUT/"dial-runtime.png",optimize=True)

def hand(name,w,h,pivot,length,body):
    im=canvas(w,h); d=ImageDraw.Draw(im); cx=w/2; py=pivot
    if name=="second":
        # Red-orange seconds needle, counterweight in blackened steel.
        d.polygon([pt(cx-1.6,py-length),pt(cx+1.6,py-length),pt(cx+2.5,py+12),pt(cx-2.5,py+12)],fill="#a8301e")
        line(d,(cx,py-length),(cx,py-9),"#e47038",1.3)
        rr(d,(cx-3.5,py+6,cx+3.5,py+20),1.5,"#343a32","#72766a",.6)
    else:
        a=body/2
        poly=[(cx,py-length),(cx+a,py-length+17),(cx+a*.86,py-28),(cx+4,py+8),(cx-4,py+8),(cx-a*.86,py-28),(cx-a,py-length+17)]
        d.polygon([pt(x,y) for x,y in poly],fill="#171c17",outline="#828879",width=round(1*S))
        d.polygon([pt(cx,py-length+2),pt(cx-1,py-5),pt(cx-a*.67,py-27),pt(cx-a*.7,py-length+18)],fill="#424b40")
        rr(d,(cx-4,py-length+18,cx+4,py-30),2,"#81c752","#142510",.7)
        rr(d,(cx-2.4,py-length+20,cx+2.4,py-32),1.3,"#dffcad")
        line(d,(cx-a*.65,py-length+18),(cx-a*.54,py-29),"#b2b9a5",.8)
    return finish(im,OUT/(name+".png"))
hour=hand("hour",42,151,132,124,26)
minute=hand("minute",38,191,172,164,22)
second=hand("second",20,216,193,185,5)
hub=canvas(26,26); d=ImageDraw.Draw(hub)
for r,col in ((12,"#060806"),(10.5,"#555c51"),(8.5,"#262c25"),(5.5,"#72796a"),(4,"#181d18")):
    d.ellipse(box(13-r,13-r,13+r,13+r),fill=col)
line(d,(10,9),(15,9),"#a0a794",.7)
hub480=finish(hub,OUT/"hub.png")

def glyph(s,w,h,sz,path):
    im=canvas(w,h); d=ImageDraw.Draw(im); text(d,w/2,h/2,s,sz,"#e0ddc9")
    return finish(im,path)
for n in range(10): glyph(str(n),14,24,22,OUT/"date"/f"digit{n}.png")
weeklabels={"en":["MON","TUE","WED","THU","FRI","SAT","SUN"],"ru":["ПН","ВТ","СР","ЧТ","ПТ","СБ","ВС"]}
monthlabels={"en":["JAN","FEB","MAR","APR","MAY","JUN","JUL","AUG","SEP","OCT","NOV","DEC"],"ru":["ЯНВ","ФЕВ","МАР","АПР","МАЙ","ИЮН","ИЮЛ","АВГ","СЕН","ОКТ","НОЯ","ДЕК"]}
for lang,labels in weeklabels.items():
    for i,t in enumerate(labels): glyph(t,42,24,16,OUT/"date"/f"week_{lang}{i}.png")
for lang,labels in monthlabels.items():
    for i,t in enumerate(labels): glyph(t,53,24,16,OUT/"date"/f"month_{lang}{i}.png")
# Preview is illustrative (not the installed live date or time), same exact runtime art.
preview=bg480.copy(); preview.alpha_composite(marks480)
for path,xy in (("week_en4.png",(172,314)),("digit0.png",(220,314)),("digit1.png",(234,314)),("month_en0.png",(257,314))):
    preview.alpha_composite(Image.open(OUT/"date"/path).convert("RGBA"),xy)
def rotated(im,pivot,angle):
    layer=Image.new("RGBA",(480,480))
    layer.alpha_composite(im,(240-im.width//2,240-pivot))
    return layer.rotate(-angle,Image.Resampling.BICUBIC,center=(240,240))
for im,pivot,angle in ((hour,132,304.5),(minute,172,54),(second,193,216)):
    preview.alpha_composite(rotated(im,pivot,angle))
preview.alpha_composite(hub480,(227,227))
preview.save(ROOT/"docs"/"preview.png",optimize=True)
preview.resize((144,144),Image.Resampling.LANCZOS).save(OUT/"icon.png",optimize=True)
print("Created",len(list(OUT.rglob("*.png"))),"original PNG assets.")


