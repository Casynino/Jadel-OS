"""The sign-in scene as a 30-second vertical reel (1080×1920, 30 fps) for social media.

    python3 docs/scene/reel.py            renders marketing/jadel-matchday-reel.mp4
    python3 docs/scene/reel.py --stills   a few frames only, to look at

The world's own 15-second loop plays twice while a slow camera moves over one large drawing:
the whole evening, in to the pitch, across to the shop, and back out. Needs ffmpeg.
"""
import math, os, sys, subprocess, tempfile, shutil, time
from multiprocessing import Pool
from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import world, r3d

ROOT = os.path.dirname(os.path.dirname(HERE))
FPS, SECONDS, LOOP = 30, 30, 15.0
OUT_W, OUT_H = 1080, 1920
MASTER = (1944, 3456)          # drawn larger than the film so the camera can come close without softening
world.CAMS["reel"] = dict(size=MASTER, target=(150, 0, 100), dist=5100, az=-40, el=30, fov=46)

# camera: (second, centre x, centre y as fractions of the drawing, zoom)
KEYS = [(0.0, .50, .50, 1.06), (3.5, .50, .50, 1.10),
        (8.5, .36, .50, 1.70), (13.0, .43, .52, 1.74),      # the stand and the move on the pitch
        (18.0, .70, .46, 1.78), (22.5, .67, .49, 1.82),     # the shop, the shoppers, the road
        (27.0, .50, .50, 1.08), (30.0, .50, .50, 1.05)]


def camera(s):
    for (a, ax, ay, az), (b, bx, by, bz) in zip(KEYS, KEYS[1:]):
        if a <= s <= b:
            k = (s - a) / (b - a)
            k = k * k * k * (k * (k * 6 - 15) + 10)          # eases in and out: no jolt at any key
            return ax + (bx - ax) * k, ay + (by - ay) * k, az + (bz - az) * k
    return KEYS[-1][1:]


def font(name, size):
    for path in world_fonts(name):
        if os.path.exists(path):
            return ImageFont.truetype(path, size)
    raise SystemExit("No font found for the titles")


def world_fonts(name):
    bold = ["/System/Library/Fonts/Supplemental/DIN Condensed Bold.ttf", "/System/Library/Fonts/Supplemental/Arial Narrow Bold.ttf", "/System/Library/Fonts/Supplemental/Arial Bold.ttf"]
    plain = ["/System/Library/Fonts/Supplemental/Arial.ttf", "/System/Library/Fonts/Helvetica.ttc"]
    return bold if name == "bold" else plain


def shade(height, top):
    """A soft darkening at the head or foot so words sit on calm ground."""
    g = Image.new("L", (1, height))
    for y in range(height):
        k = 1 - y / height if top else y / height
        g.putpixel((0, y), int(205 * k ** 1.7))
    layer = Image.new("RGBA", (OUT_W, height), (4, 8, 12, 0))
    layer.putalpha(g.resize((OUT_W, height)))
    return layer


def titles():
    im = Image.new("RGBA", (OUT_W, OUT_H), (0, 0, 0, 0))
    im.alpha_composite(shade(520, True), (0, 0))
    im.alpha_composite(shade(300, False), (0, OUT_H - 300))
    d = ImageDraw.Draw(im)
    crest = Image.open(os.path.join(ROOT, "public/images/brand/jfa-crest.png")).convert("RGBA")
    crest.thumbnail((104, 120), Image.LANCZOS)
    big = font("bold", 112)
    w = crest.width + 24 + d.textlength("JADEL", font=big)
    x = int((OUT_W - w) / 2)
    im.alpha_composite(crest, (x, 150))
    d.text((x + crest.width + 24, 150 + crest.height / 2), "JADEL", font=big, fill=(255, 255, 255, 255), anchor="lm")
    # the two names sit under the lockup, with JADEL's short yellow rule between
    d.rounded_rectangle([OUT_W / 2 - 42, 296, OUT_W / 2 + 42, 302], radius=3, fill=(246, 194, 27, 255))
    d.text((OUT_W / 2, 352), "Football Academy  ·  FA Sports", font=font("bold", 50), fill=(255, 255, 255, 255), anchor="mm")
    return im


_TITLES = None


def scene(job):
    """One moment of the world's loop, drawn large. Used twice: the loop plays twice in the film."""
    i, folder = job
    world.frame("reel", i / (FPS * LOOP)).save(os.path.join(folder, f"scene-{i:04d}.jpg"), quality=95, subsampling=0)


def draw(job):
    i, folder = job
    global _TITLES
    _TITLES = _TITLES or titles()
    s = i / FPS
    world_image = Image.open(os.path.join(folder, f"scene-{i % int(FPS * LOOP):04d}.jpg"))
    cx, cy, zoom = camera(s)
    w, h = MASTER[0] / zoom, MASTER[1] / zoom
    x = min(max(cx * MASTER[0] - w / 2, 0), MASTER[0] - w)
    y = min(max(cy * MASTER[1] - h / 2, 0), MASTER[1] - h)
    shot = world_image.resize((OUT_W, OUT_H), Image.LANCZOS, box=(x, y, x + w, y + h)).convert("RGBA")
    shot.alpha_composite(_TITLES)
    fade = min(1.0, s / 0.7, (SECONDS - 1 / FPS - s) / 0.7)      # up from black, down to black
    if fade < 1:
        shot = Image.blend(Image.new("RGBA", shot.size, (0, 0, 0, 255)), shot, max(0.0, fade))
    shot.convert("RGB").save(os.path.join(folder, f"{i:04d}.jpg"), quality=95)


def main():
    folder = tempfile.mkdtemp(prefix="jadel-reel-", dir=os.environ.get("REEL_TMP"))
    frames = [30, 270, 600, 810] if "--stills" in sys.argv else range(FPS * SECONDS)
    t0 = time.time()
    with Pool(max(1, (os.cpu_count() or 2) - 1)) as pool:
        for name, job, items in (("scenes", scene, sorted({i % int(FPS * LOOP) for i in frames})), ("film frames", draw, list(frames))):
            for n, _ in enumerate(pool.imap_unordered(job, [(i, folder) for i in items], chunksize=2), 1):
                if n % 90 == 0: print(f"  {n} {name}  {time.time() - t0:.0f}s", flush=True)
    if "--stills" in sys.argv:
        return print(folder)
    out = os.path.join(ROOT, "marketing", "jadel-matchday-reel.mp4")
    os.makedirs(os.path.dirname(out), exist_ok=True)
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-framerate", str(FPS), "-i", os.path.join(folder, "%04d.jpg"),
                    "-f", "lavfi", "-i", "anullsrc=r=44100:cl=stereo", "-shortest",
                    "-c:v", "libx264", "-preset", "slow", "-crf", "18", "-pix_fmt", "yuv420p", "-profile:v", "high",
                    "-c:a", "aac", "-movflags", "+faststart", out], check=True)
    shutil.rmtree(folder)
    print(out, f"{os.path.getsize(out) / 1048576:.1f} MB  {time.time() - t0:.0f}s")


if __name__ == "__main__":
    main()
