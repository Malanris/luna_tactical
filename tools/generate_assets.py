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
outdoor_seed=bg.copy()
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



# Outdoor Sensors 0.2.0. Three equal date-style apertures and unframed battery.
OUTDOOR=OUT/"outdoor"
OUTDOOR.mkdir(exist_ok=True)
FIELD="#111510"
INK="#e0ddc9"
def dash(d,x,y):
    line(d,(x-4,y),(x+4,y),"#989b88",1.8)
def panel_circle(d,x,y,r):
    d.ellipse(box(x-r,y-r,x+r,y+r),fill="#101410",outline="#8b907c",width=round(1.2*S))
    d.ellipse(box(x-r+2.2,y-r+2.2,x+r-2.2,y+r-2.2),outline="#30392c",width=S)
# Revision 9 outdoor-only ring and indices. The 0.1.0 artwork above is unchanged.
outdoor_seed=base.resize((480*S,480*S),Image.Resampling.BICUBIC).convert("RGBA")
od=ImageDraw.Draw(outdoor_seed)
for r,col,w in ((237,"#42483d",.75),(235,"#10120f",1),(206,"#4b5040",.9),(204,"#080a07",1.2),(174,"#34392f",.7),(172,"#080907",.9)):
    disc(od,r,None,col,w)
for a in range(0,360,15):
    if a%30==0:
        val={0:"N",90:"E",180:"S",270:"W"}.get(a,str(a))
        x,y=polar(222,a)
        text(od,x,y,val,20 if a%90==0 else 15,"#ca7041" if a%90==0 else "#a3a596",True)
    else:
        line(od,polar(217,a),polar(228,a),"#76796c",1.7)
for i in range(60):
    if i%5:
        line(od,polar(188,i*6),polar(201,i*6),"#888977",2)
outdoor_marks=canvas(480,480)
for h in range(12):
    a=h*30
    if h==0:
        for dx in (-7.5,7.5):
            cap=capsule(10,30,ORANGE); x,y=polar(189,a)
            outdoor_marks.alpha_composite(cap,(round((x+dx)*S-cap.width/2),round(y*S-cap.height/2)))
    else:
        cap=capsule(12,30,GREEN).rotate(-a,Image.Resampling.BICUBIC,expand=True)
        x,y=polar(189,a)
        outdoor_marks.alpha_composite(cap,(round(x*S-cap.width/2),round(y*S-cap.height/2)))
def comp_background(lang):
    # Rebuild from the undecorated ring instead of painting over hour numerals.
    im=outdoor_seed.copy()
    d=ImageDraw.Draw(im)
    # All twelve hour numerals are omitted, but all tritium hour markers remain.
    # Branding unchanged, more breathing room in lower half.
    d.ellipse(box(230,118,250,138),fill="#b8c19d")
    d.ellipse(box(236,114,253,132),fill="#101310")
    text(d,240,151,"LUNA TACTICAL",18,"#d4d6bd",True)
    text(d,240,169,"F I E L D   S E R I E S",9,"#929b82",False)
    # Three identical 104x42 apertures: weather left, date right, altitude below.
    for x,y in ((75,218),(301,218),(188,321)):
        rr(d,(x,y,x+104,y+42),3,"#070908","#9c9e8a",1)
        rr(d,(x+3,y+3,x+101,y+39),2,FIELD,"#333a2e",.6)
    dash(d,127,239)
    dash(d,240,342)
    # Battery is an unframed number above the lunar emblem.
    im.alpha_composite(outdoor_marks)
    return finish(im,OUTDOOR/f"dial-{lang}.png",rgb=True)
out_en=comp_background("en")
out_ru=comp_background("ru")
def comp_digit(s,w,h,sz,name):
    im=Image.new("RGBA",(w*S,h*S),FIELD)
    d=ImageDraw.Draw(im); text(d,w/2,h/2,s,sz,INK)
    return finish(im,OUTDOOR/name)
for n in range(10):
    comp_digit(str(n),15,32,26,f"num{n}.png")
    comp_digit(str(n),15,34,26,f"temp{n}.png")
    comp_digit(str(n),14,27,23,f"small{n}.png")
    glyph(str(n),15,29,24,OUTDOOR/f"date{n}.png")
    glyph(str(n),14,29,23,OUTDOOR/f"battery{n}.png")
for key,w,h,sz in [("num",15,32,26),("temp",15,34,26),("small",14,27,23)]:
    comp_digit("-",w,h,sz,f"{key}-minus.png")
comp_digit("°",12,34,25,"degree.png")
comp_digit("м",19,32,21,"meter-ru.png")
comp_digit("m",19,32,21,"meter-en.png")
glyph("-",14,29,23,OUTDOOR/"battery-minus.png")
glyph("%",19,29,21,OUTDOOR/"percent.png")
for lang,labels in (("ru",weeklabels["ru"]),("en",["MO","TU","WE","TH","FR","SA","SU"])):
    for i,label in enumerate(labels):
        glyph(label,32,29,20,OUTDOOR/f"week-{lang}{i}.png")
# Remove obsolete pressure-specific generated art, nothing else.
for lang in ("ru","en"):
    (OUTDOOR/f"pressure-mm-{lang}.png").unlink(missing_ok=True)
# Original 36×28 weather symbols, matched to documented Zepp forecast codes.
def weather_icon(kind):
    im=canvas(36,28); d=ImageDraw.Draw(im); col="#d0d4bf"; glow="#b4c18c"
    def cloud(y=7):
        d.ellipse(box(5,y+4,17,y+15),fill=FIELD,outline=col,width=2*S)
        d.ellipse(box(11,y,24,y+15),fill=FIELD,outline=col,width=2*S)
        d.ellipse(box(20,y+4,31,y+15),fill=FIELD,outline=col,width=2*S)
        d.rectangle(box(10,y+8,26,y+13),fill=FIELD)
        line(d,(10,y+15),(27,y+15),col,2)
    if kind=="sun":
        d.ellipse(box(12,8,24,20),outline=glow,width=2*S)
        for a in range(0,360,45):
            r=math.radians(a)
            line(d,(18+8*math.cos(r),14+8*math.sin(r)),(18+12*math.cos(r),14+12*math.sin(r)),glow,1.5)
    elif kind=="moon":
        d.ellipse(box(9,3,27,23),fill=glow)
        d.ellipse(box(16,0,31,17),fill=FIELD)
    elif kind=="fog" or kind=="dust":
        for y in (7,13,19): line(d,(5+(y%3),y),(31-(y%3),y),glow if kind=="dust" else col,2)
    elif kind=="unknown":
        line(d,(13,14),(23,14),"#989b88",2)
    else:
        cloud(2 if kind in ("rain","snow","storm","mixed") else 6)
        if kind in ("rain","mixed"):
            for x in (10,18,26): line(d,(x+1,20),(x-2,25),"#acc2d0",1.8)
        if kind in ("snow","mixed"):
            for x in ((10,26) if kind=="mixed" else (10,18,26)):
                d.ellipse(box(x-1.9,21,x+1.9,25),fill=col)
        if kind=="storm":
            d.polygon([pt(19,17),pt(14,23),pt(19,23),pt(16,28),pt(25,20),pt(20,20)],fill="#e9bd6b")
    return finish(im,OUTDOOR/f"weather-{kind}.png")
weather_icons={k:weather_icon(k) for k in ("sun","moon","cloud","rain","snow","storm","fog","dust","mixed","unknown")}
# Click overlays are empty; physical firmware decides whether it can open the app.
Image.new("RGBA",(104,104),(0,0,0,0)).save(OUTDOOR/"click.png")
Image.new("RGBA",(108,32),(0,0,0,0)).save(OUTDOOR/"click-small.png")
Image.new("RGBA",(84,42),(0,0,0,0)).save(OUTDOOR/"click-weather.png")
Image.new("RGBA",(104,42),(0,0,0,0)).save(OUTDOOR/"click-altitude.png")
Image.new("RGBA",(104,42),(0,0,0,0)).save(OUTDOOR/"click-panel.png")
Image.new("RGBA",(84,32),(0,0,0,0)).save(OUTDOOR/"click-battery.png")
# Illustrative preview only. Runtime native data is never replaced by sample readings.
p=out_ru.copy()
def value_preview(s,center,y,kind,unit=None):
    w={"num":15,"temp":15,"battery":14}[kind]
    unit_im=Image.open(OUTDOOR/unit).convert("RGBA") if unit else None
    x=int(center-(len(s)*w+(unit_im.width if unit_im else 0))/2)
    for c in s:
        f=f"{kind}{c}.png" if c.isdigit() else f"{kind}-minus.png"
        p.alpha_composite(Image.open(OUTDOOR/f).convert("RGBA"),(x,y));x+=w
    if unit_im: p.alpha_composite(unit_im,(x,y))
value_preview("1248",240,326,"num","meter-ru.png")
value_preview("-12",127,222,"temp","degree.png")
value_preview("87",240,76,"battery","percent.png")
p.alpha_composite(Image.open(OUTDOOR/"date0.png"),(321,225))
p.alpha_composite(Image.open(OUTDOOR/"date1.png"),(336,225))
p.alpha_composite(Image.open(OUTDOOR/"week-ru4.png"),(355,225))
for im,pivot,angle in ((hour,132,304.5),(minute,172,54),(second,193,216)):
    p.alpha_composite(rotated(im,pivot,angle))
p.alpha_composite(hub480,(227,227))
p.save(ROOT/"docs"/"preview-outdoor.png",optimize=True)
p.resize((144,144),Image.Resampling.LANCZOS).save(OUT/"icon.png",optimize=True)
print("Outdoor artwork created (preview values only in docs/icon).")




# Compass 0.3.0: tiny orange triangle only, with its rotation pivot at the dial center.
# All transparent pixels between the tip and pivot keep the dial unobstructed.
cp=canvas(24,241); cd=ImageDraw.Draw(cp)
cd.polygon([pt(12,26),pt(3,37),pt(21,37)],fill="#ff8d32",outline="#ffe0a4",width=S)
pointer=finish(cp,OUTDOOR/"compass-pointer.png")
# Design preview only: sample position at 135 degrees; never a runtime reading.
comp=Image.open(ROOT/"docs"/"preview-outdoor.png").convert("RGBA")
layer=Image.new("RGBA",(480,480));layer.alpha_composite(pointer,(228,0))
comp.alpha_composite(layer.rotate(-135,Image.Resampling.BICUBIC,center=(240,240)))
comp.save(ROOT/"docs"/"preview-compass.png",optimize=True)
