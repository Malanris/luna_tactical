"""Original low-pixel AOD artwork, matching normal hand dims/pivots."""
from pathlib import Path
from PIL import Image, ImageDraw
from math import sin, cos, radians
ROOT=Path(__file__).resolve().parent.parent
OUT=ROOT/"assets"/"480x480-amazfit-t-rex-3-pro-48-mm"/"aod"
OUT.mkdir(parents=True,exist_ok=True)
S=3
def make(w,h): return Image.new("RGBA",(w*S,h*S))
def point(x,y): return (round(x*S),round(y*S))
def save(im,name):
    out=im.resize((im.width//S,im.height//S),Image.Resampling.LANCZOS)
    out.save(OUT/name,optimize=True);return out
marks=make(480,480);d=ImageDraw.Draw(marks)
for i in range(12):
    a=radians(30*i)
    # Narrow white indices at normal indicator radius; double top mark.
    for off in ([-7.5,7.5] if i==0 else [0]):
        def pos(x,y):
            return point(240+(x+off)*cos(a)+(189+y)*sin(a),240+(x+off)*sin(a)-(189+y)*cos(a))
        d.polygon([pos(-3,-10),pos(3,-10),pos(3,10),pos(-3,10)],fill="#ffffff")
m=save(marks,"marks.png")
def hand(w,h,pivot,length,width,name):
    im=make(w,h);d=ImageDraw.Draw(im);c=w/2;a=width/2
    shape=[(c,pivot-length),(c+a,pivot-length+17),(c+a*.86,pivot-28),(c+4,pivot+8),(c-4,pivot+8),(c-a*.86,pivot-28),(c-a,pivot-length+17)]
    d.polygon([point(*p) for p in shape],fill="#000000")
    # Preserve the full normal silhouette/pivot, inset the bright white strokes.
    d.line([point(c,pivot-length+14),point(c,pivot-16)],fill="#ffffff",width=5*S)
    d.polygon([point(c,pivot-length+3),point(c-5,pivot-length+21),point(c+5,pivot-length+21)],fill="#ffffff")
    return save(im,name)
hr=hand(42,151,132,124,26,"hour.png")
mn=hand(38,191,172,164,22,"minute.png")
hub=make(26,26);d=ImageDraw.Draw(hub);d.ellipse([point(10,10),point(16,16)],fill="#ffffff")
h=save(hub,"hub.png")
def rotated(im,pivot,angle):
    layer=Image.new("RGBA",(480,480));layer.alpha_composite(im,(240-im.width//2,240-pivot))
    return layer.rotate(-angle,Image.Resampling.BICUBIC,center=(240,240))
preview=Image.new("RGBA",(480,480),"#000000")
preview.alpha_composite(m)
for im,pivot,angle in [(hr,132,304.5),(mn,172,54)]:preview.alpha_composite(rotated(im,pivot,angle))
preview.alpha_composite(h,(227,227))
preview.convert("RGB").save(ROOT/"docs"/"preview-aod.png",optimize=True)
# Conservative upper bound: add lit counts and allow 3x for rotation/resampling.
def bright(im): return sum(1 for r,g,b,a in im.getdata() if a and max(r,g,b)>0)
bound=bright(m)+3*(bright(hr)+bright(mn))+bright(h)
assert bound<23040, bound
print(f"Conservative AOD lit pixel upper bound {bound} / 230400 ({bound/2304:.2f}%)")
