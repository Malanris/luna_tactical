"""Luna Tactical AOD: only the normal watchface's luminous inserts."""
from pathlib import Path
from PIL import Image, ImageDraw
from math import sin, cos, radians
ROOT=Path(__file__).resolve().parent.parent
OUT=ROOT/"assets"/"480x480-amazfit-t-rex-3-pro-48-mm"/"aod"
OUT.mkdir(parents=True,exist_ok=True)
S=3
GREEN=(142,218,83)
ORANGE=(255,143,39)
def make(w,h): return Image.new("RGBA",(w*S,h*S))
def point(x,y): return (round(x*S),round(y*S))
def rounded(d,coords,r,fill,outline=None,width=1):
    d.rounded_rectangle(tuple(round(v*S) for v in coords),radius=round(r*S),fill=fill,outline=outline,width=max(1,round(width*S)))
def save(im,name):
    out=im.resize((im.width//S,im.height//S),Image.Resampling.LANCZOS)
    out.save(OUT/name,optimize=True);return out
def capsule(w,h,color):
    # Identical dimensions, color, insets and rotation to the normal capsules;
    # leave out their wide glow, glass body and outline to keep the OLED black.
    im=make(w+18,h+18);d=ImageDraw.Draw(im);x=y=9
    rounded(d,(x+1.6,y+1.2,x+w-1.6,y+h-1.2),2,(*color,255),"#172513",.6)
    rounded(d,(x+3,y+2.6,x+w-3,y+h-2.6),1.5,(*tuple(min(255,int(v*.55+115)) for v in color),255))
    d.line([point(x+3,y+3),point(x+3,y+h-3)],fill="#ebffd1" if color==GREEN else "#fff2c1",width=round(.7*S))
    return im
marks=make(480,480)
for i in range(12):
    a=i*30;r=radians(a);x=240+189*sin(r);y=240-189*cos(r)
    if i==0:
        for dx in (-7.5,7.5):
            cap=capsule(10,30,ORANGE)
            marks.alpha_composite(cap,(round((x+dx)*S-cap.width/2),round(y*S-cap.height/2)))
    else:
        cap=capsule(12,30,GREEN).rotate(-a,Image.Resampling.BICUBIC,expand=True)
        marks.alpha_composite(cap,(round(x*S-cap.width/2),round(y*S-cap.height/2)))
m=save(marks,"marks.png")
def hand(w,h,pivot,length,name):
    im=make(w,h);d=ImageDraw.Draw(im);c=w/2
    # Exactly the two normal hand lume rectangles, without the outline/body/tip.
    rounded(d,(c-4,pivot-length+18,c+4,pivot-30),2,"#81c752","#142510",.7)
    rounded(d,(c-2.4,pivot-length+20,c+2.4,pivot-32),1.3,"#dffcad")
    return save(im,name)
hr=hand(42,151,132,124,"hour.png")
mn=hand(38,191,172,164,"minute.png")
def rotated(im,pivot,angle):
    layer=Image.new("RGBA",(480,480));layer.alpha_composite(im,(240-im.width//2,240-pivot))
    return layer.rotate(-angle,Image.Resampling.BICUBIC,center=(240,240))
preview=Image.new("RGBA",(480,480),"#000000")
preview.alpha_composite(m)
for im,pivot,angle in [(hr,132,304.5),(mn,172,54)]:preview.alpha_composite(rotated(im,pivot,angle))
preview.convert("RGB").save(ROOT/"docs"/"preview-aod.png",optimize=True)
def bright(im): return sum(1 for r,g,b,a in im.get_flattened_data() if a and max(r,g,b)>0)
bound=bright(m)+3*(bright(hr)+bright(mn))
assert bound<23040,bound
for needle,pivot,length in [(hr,132,124),(mn,172,164)]:
    lit=[(r,g,b) for r,g,b,a in needle.get_flattened_data() if a>200 and g>64]
    assert lit and all(g>r and g>b for r,g,b in lit)
    bbox=needle.getchannel("A").getbbox()
    assert bbox[1]>=pivot-length+14 and bbox[3]<=pivot-26,bbox
print(f"Conservative AOD lit pixel upper bound {bound} / 230400 ({bound/2304:.2f}%)")
