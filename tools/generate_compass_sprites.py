"""Generate original 32x32 compass indicators for Luna Tactical; no external art."""
from pathlib import Path
from PIL import Image, ImageDraw
from math import cos, sin, radians
ROOT=Path(__file__).resolve().parent.parent
OUT=ROOT/"assets"/"480x480-amazfit-t-rex-3-pro-48-mm"/"outdoor"/"compass"
OUT.mkdir(parents=True,exist_ok=True)
S=4
for i in range(72):
    # Triangle points outward at zero (12 o'clock); positive clockwise.
    a=radians(i*5)
    def point(x,y):
        return (round((16+x*cos(a)-y*sin(a))*S),
                round((16+x*sin(a)+y*cos(a))*S))
    im=Image.new("RGBA",(32*S,32*S))
    ImageDraw.Draw(im).polygon([point(0,-9),point(-10,6),point(10,6)],fill="#ff8d32",outline="#ffe0a4",width=S)
    im.resize((32,32),Image.Resampling.LANCZOS).save(OUT/f"tri{i}.png",optimize=True)
print("Generated 72 original triangle sprites")
