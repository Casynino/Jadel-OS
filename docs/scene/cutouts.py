"""Turns subject-masked PNGs (docs/scene/cutout.swift) into rail cutouts in public/images/cutout/.
Each canvas is padded so the topmost point of the item is dead centre: that is where it hangs from."""
import sys, pathlib
from PIL import Image

KEEP = {  # name: (left, top, right, bottom) fraction kept of the masked image
    "tee-white": (0, 0, 1, 1), "jersey-black-custom": (0, .015, 1, .985), "hoodie-white": (0, 0, .72, 1),
    "hoodie-brown": (0, 0, 1, .9), "running-red": (0, 0, 1, 1), "bball-shoes-red": (0, 0, 1, 1),
    "sneakers-white-orange": (0, 0, 1, 1), "backpack-navy": (0, 0, 1, 1), "shoe-bag": (0, 0, 1, 1),
    "duffel-green": (0, 0, 1, 1), "cap-white": (0, 0, 1, 1),
}
src, out = pathlib.Path(sys.argv[1]), pathlib.Path("public/images/cutout")
out.mkdir(parents=True, exist_ok=True)
for name, (l, t, r, b) in KEEP.items():
    im = Image.open(src / f"{name}.png").convert("RGBA")
    w, h = im.size
    im = im.crop((int(l * w), int(t * h), int(r * w), int(b * h)))
    im = im.crop(im.getchannel("A").point(lambda a: 255 if a > 40 else 0).getbbox())
    w, h = im.size
    alpha = im.getchannel("A")
    band = alpha.crop((0, 0, w, max(2, h // 40)))
    xs = [x for x in range(w) if any(band.getpixel((x, y)) > 128 for y in range(band.height))]
    top = (xs[0] + xs[-1]) / 2 if xs else w / 2
    if name in ("hoodie-white", "hoodie-brown", "jersey-black-custom"):
        top = w / 2                                   # garments hang by the shoulders, centred
    half = int(max(top, w - top)) + 1
    canvas = Image.new("RGBA", (half * 2, h))
    canvas.paste(im, (half - int(top), 0))
    canvas.thumbnail((640, 800), Image.LANCZOS)
    canvas.save(out / f"{name}.webp", quality=88, method=6)
    print(name, canvas.size)
