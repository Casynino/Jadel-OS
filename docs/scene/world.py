"""The sign-in scene for JADEL, rendered as a looping film.

The same method as the ZELab sign-in world (Hao-Stock docs/mockups/world.py) and the same small
renderer (r3d.py): a low-poly world, drawn frame by frame, saved as an animated WebP.

The story it tells is JADEL's two halves on one evening in Harare:
  * a floodlit mini pitch where the blue academy side passes the ball round the yellow bibs and
    shoots; the keeper sends it back and the move starts again
  * a small stand of parents who jump when the shot goes in
  * the JADEL FA Sports shop beside it — sign, kit rail, the branded car — with shoppers leaving
    with bags, and a delivery bike and the shop van on the road in front

    python3 docs/scene/world.py --preview landscape        one frame, to look at
    python3 docs/scene/world.py --preview portrait --t 0.6
    python3 docs/scene/world.py --loop landscape           the full loop (a few minutes)
    python3 docs/scene/world.py --loop portrait

Writes into public/scene/: landscape.webp + landscape-poster.webp, portrait.webp + portrait-poster.webp

Everything periodic divides the loop exactly, so it joins without a seam.
Units: a grown-up is ~146 tall. X runs along the pitch, Z comes toward the camera, Y is up.

The world is drawn in bands so each frame only redraws what moves: the far still things once,
then the players, then the near still things, then the road traffic, then the nearest trees.
"""

import math, os, sys, argparse, time, random
from PIL import Image, ImageDraw, ImageFont, ImageFilter

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import r3d

OUT = os.path.normpath(os.path.join(HERE, "..", "..", "public", "scene"))
os.makedirs(OUT, exist_ok=True)
FONT = "/System/Library/Fonts/Supplemental/Arial Bold.ttf"
font = lambda size: ImageFont.truetype(FONT, size)

# ── materials: top, side, end ───────────────────────────────────────────────
def M(top, side, end): return (top, side, end)
GROUND = M((30, 44, 36), (22, 32, 26), (26, 38, 31))
GRASS_A = M((46, 132, 62), (0, 0, 0), (0, 0, 0))
GRASS_B = M((38, 116, 54), (0, 0, 0), (0, 0, 0))
LINE = M((236, 240, 236), (200, 204, 200), (218, 222, 218))
TARMAC = M((52, 56, 66), (38, 41, 50), (45, 48, 58))
DASH = M((220, 214, 190), (170, 164, 142), (196, 190, 166))
PAVE = M((112, 112, 118), (84, 84, 90), (98, 98, 104))
WALL = M((240, 238, 232), (204, 202, 196), (222, 220, 214))
ROOFG = M((120, 128, 140), (84, 90, 100), (100, 108, 120))
NAVY = M((22, 44, 100), (12, 26, 66), (16, 34, 82))
BLUE = M((40, 96, 216), (22, 62, 160), (30, 78, 190))
RED = M((228, 52, 58), (176, 30, 36), (204, 40, 46))
YELLOW = M((250, 200, 36), (208, 158, 18), (230, 180, 26))
WHITE = M((246, 246, 244), (212, 212, 208), (230, 230, 226))
DARK = M((20, 22, 30), (12, 14, 20), (16, 18, 25))
STEEL = M((120, 126, 138), (80, 86, 98), (98, 104, 116))
SKIN = M((120, 82, 58), (94, 62, 42), (106, 72, 50))
SKIN2 = M((92, 60, 42), (70, 44, 30), (80, 52, 36))
LAMP = M((255, 244, 214), (255, 244, 214), (255, 244, 214))
GLASS = M((36, 52, 80), (26, 38, 60), (30, 44, 70))
BUSH = M((34, 84, 48), (20, 54, 30), (26, 68, 38))
TRUNK = M((60, 42, 30), (42, 30, 22), (50, 36, 26))
HOUSE = M((204, 196, 186), (158, 150, 142), (182, 174, 164))
TILE = M((150, 78, 58), (108, 54, 40), (128, 66, 48))
GREEN = M((64, 170, 96), (38, 120, 62), (50, 146, 78))
PINK = M((236, 120, 170), (186, 82, 128), (210, 100, 148))
ORANGE = M((244, 132, 40), (196, 96, 22), (220, 114, 30))
CROWD = (RED, WHITE, YELLOW, GREEN, PINK, BLUE, ORANGE)


def f(mat, **over):
    top, side, end = mat
    d = {"top": top, "right": side, "left": side, "front": end, "back": end}
    d.update(over)
    return d


def flat(W, D, mat, pos, yaw=0, y0=0, layer=0):
    """A surface, not a box: only the top face, no sheen."""
    return r3d.box_quads(W, 1, D, {"top": mat[0]}, pos=pos, yaw=yaw, y0=y0, layer=layer, sheen=0.0)


def box(W, H, D, mat, pos, yaw=0, y0=0, layer=0, tex=None, sheen=0.06):
    return r3d.box_quads(W, H, D, tex or f(mat), pos=pos, yaw=yaw, y0=y0, layer=layer, sheen=sheen)


def yaw_about(local, yaw):
    a = math.radians(yaw)
    x, y, z = local
    return (x * math.cos(a) + z * math.sin(a), y, -x * math.sin(a) + z * math.cos(a))


def part(W, H, D, mat, pos, yaw, local, layer=0, tex=None):
    lx, ly, lz = local
    off = yaw_about((lx, 0, lz), yaw)
    return r3d.box_quads(W, H, D, tex or f(mat), pos=(pos[0] + off[0], 0, pos[2] + off[2]), yaw=yaw, y0=ly, layer=layer, sheen=0.04)


def heading(dx, dz):
    """The yaw that turns a figure's forward (+x) to face along (dx, dz)."""
    return math.degrees(math.atan2(-dz, dx))


# ── painted panels ──────────────────────────────────────────────────────────
def panel_text(w, h, text, bg, fg, stripe=None, size=None):
    im = Image.new("RGBA", (w, h), bg + (255,))
    d = ImageDraw.Draw(im)
    if stripe:
        d.rectangle([0, h - h // 7, w, h], fill=stripe + (255,))
    fnt = font(size or int(h * 0.5))
    while d.textlength(text, font=fnt) > w * 0.9:
        fnt = font(fnt.size - 2)
    d.text((w / 2, h / 2 - (h // 14 if stripe else 0)), text, font=fnt, fill=fg + (255,), anchor="mm")
    return im


def panel_shopfront(w=900, h=330):
    """The shop's face: the sign across the top, a lit window of kits, the open door."""
    im = Image.new("RGBA", (w, h), WALL[2] + (255,))
    d = ImageDraw.Draw(im)
    d.rectangle([0, 0, w, 86], fill=(26, 70, 190, 255))
    d.rectangle([0, 86, w, 96], fill=(216, 44, 50, 255))
    d.text((w / 2, 44), "JADEL FA SPORTS", font=font(52), fill=(255, 255, 255, 255), anchor="mm")
    # window with kits on show
    d.rectangle([40, 130, 520, 300], fill=(255, 238, 200, 255))
    cols = [(210, 40, 48), (26, 70, 190), (240, 240, 236), (250, 200, 36), (20, 120, 80)]
    for i, c in enumerate(cols):
        x = 66 + i * 90
        d.polygon([(x, 160), (x + 18, 150), (x + 46, 150), (x + 64, 160), (x + 56, 182), (x + 48, 176), (x + 48, 262), (x + 16, 262), (x + 16, 176), (x + 8, 182)], fill=c + (255,))
    d.rectangle([40, 130, 520, 300], outline=(30, 40, 60, 255), width=6)
    # door, open and lit
    d.rectangle([610, 120, 800, 330], fill=(255, 226, 170, 255))
    d.rectangle([610, 120, 800, 330], outline=(30, 40, 60, 255), width=6)
    return im


def panel_shopside(w=640, h=330):
    im = Image.new("RGBA", (w, h), WALL[1] + (255,))
    d = ImageDraw.Draw(im)
    d.rectangle([0, 0, w, 86], fill=(20, 56, 160, 255))
    d.rectangle([0, 86, w, 96], fill=(180, 34, 40, 255))
    d.text((w / 2, 44), "KITS · BOOTS · BALLS", font=font(40), fill=(255, 255, 255, 255), anchor="mm")
    d.rectangle([90, 140, 550, 290], fill=(250, 232, 190, 255))
    d.rectangle([90, 140, 550, 290], outline=(30, 40, 60, 255), width=6)
    for i in range(5):
        cx = 140 + i * 90
        d.ellipse([cx - 26, 200, cx + 26, 252], fill=(245, 245, 245, 255), outline=(30, 30, 30, 255), width=4)
        d.regular_polygon((cx, 226, 10), 5, fill=(30, 30, 30, 255))
    return im


def panel_van(w=520, h=230):
    im = Image.new("RGBA", (w, h), WHITE[1] + (255,))
    d = ImageDraw.Draw(im)
    d.rectangle([0, h - 70, w, h - 40], fill=(26, 70, 190, 255))
    d.rectangle([0, h - 40, w, h - 28], fill=(216, 44, 50, 255))
    d.text((w * 0.42, 64), "JADEL FA SPORTS", font=font(40), fill=(22, 44, 100, 255), anchor="mm")
    d.text((w * 0.42, 112), "WE DELIVER IN HARARE", font=font(22), fill=(216, 44, 50, 255), anchor="mm")
    d.rectangle([w - 120, 24, w - 16, 104], fill=(40, 56, 84, 255))
    return im


def panel_car(w=380, h=130):
    im = Image.new("RGBA", (w, h), BLUE[1] + (255,))
    d = ImageDraw.Draw(im)
    d.polygon([(60, 0), (250, 0), (380, 130), (190, 130)], fill=(216, 44, 50, 255))
    d.text((w / 2, h / 2), "JFA", font=font(72), fill=(255, 255, 255, 255), anchor="mm")
    return im


SHOP_FRONT = panel_shopfront()
SHOP_SIDE = panel_shopside()
VAN_SIDE = panel_van()
CAR_SIDE = panel_car()
BOARDS = [
    panel_text(700, 90, "JADEL FOOTBALL ACADEMY", (12, 30, 78), (250, 200, 36)),
    panel_text(700, 90, "THE 2034 WORLD CUP PROJECT", (250, 200, 36), (10, 22, 60)),
    panel_text(700, 90, "JADEL FA SPORTS", (216, 44, 50), (255, 255, 255)),
    panel_text(700, 90, "BEIJING · HARARE · BULAWAYO", (12, 30, 78), (255, 255, 255)),
]
BIKE_BOX = panel_text(120, 110, "JFA", (26, 70, 190), (255, 255, 255))

# ── the lie of the land ─────────────────────────────────────────────────────
PX0, PX1, PZ0, PZ1 = -1150, 550, -480, 480        # the pitch
PCX = (PX0 + PX1) / 2
SHOP = (1230, 0, -210)
ROAD_Z = 900
DOOR = (1330, 0, 60)


def figure(pos, yaw, shirt, shorts=NAVY, k=1.0, phase=None, layer=0, skin=SKIN, bag=None, arms=0.0):
    """Somebody, k times a grown-up's size. A phase makes the legs and arms swing; a bag hangs from the hand."""
    sw = math.sin(phase * 2 * math.pi) * 16 * k if phase is not None else 0
    q = []
    q += part(18 * k, 56 * k, 20 * k, skin, pos, yaw, (sw, 0, -11 * k), layer=layer)
    q += part(18 * k, 56 * k, 20 * k, skin, pos, yaw, (-sw, 0, 11 * k), layer=layer)
    q += part(26 * k, 20 * k, 44 * k, shorts, pos, yaw, (0, 44 * k, 0), layer=layer)
    q += part(38 * k, 54 * k, 40 * k, shirt, pos, yaw, (0, 62 * k, 0), layer=layer)
    q += part(12 * k, 44 * k, 12 * k, skin, pos, yaw, (-sw * 0.8, (70 + arms) * k, -27 * k), layer=layer)
    q += part(12 * k, 44 * k, 12 * k, skin, pos, yaw, (sw * 0.8, (70 + arms) * k, 27 * k), layer=layer)
    q += part(26 * k, 26 * k, 26 * k, skin, pos, yaw, (0, 118 * k, 0), layer=layer)
    q += part(28 * k, 8 * k, 28 * k, DARK, pos, yaw, (0, 142 * k, 0), layer=layer)
    if bag is not None:
        q += part(12 * k, 40 * k, 34 * k, bag, pos, yaw, (sw * 0.8, 32 * k, 44 * k), layer=layer)
    return q


def tree(pos, h, rnd, layer=0):
    q = box(14, h, 14, TRUNK, pos, sheen=0, layer=layer)
    w = h * rnd.uniform(1.0, 1.4)
    q += box(w, h * 0.75, w, BUSH, pos, y0=h * 0.8, sheen=0, layer=layer)
    q += box(w * 0.65, h * 0.4, w * 0.65, BUSH, pos, y0=h * 1.5, sheen=0, layer=layer)
    return q


def mast(pos, layer=0):
    q = box(22, 640, 22, STEEL, pos, sheen=0, layer=layer)
    q += box(150, 60, 40, DARK, pos, y0=640, yaw=heading(PCX - pos[0], -pos[2]) + 90, layer=layer, sheen=0)
    q += box(140, 46, 46, LAMP, pos, y0=647, yaw=heading(PCX - pos[0], -pos[2]) + 90, layer=layer, sheen=0)
    return q


def goal(x, facing):
    """Posts and bar in white, a net of thin white bands behind."""
    q = []
    for z in (-130, 130):
        q += box(10, 100, 10, WHITE, (x, 0, z), sheen=0)
    q += box(10, 10, 270, WHITE, (x, 0, 0), y0=100, sheen=0)
    back = x - facing * 60
    for z in (-130, 130):
        q += box(6, 70, 6, STEEL, (back, 0, z), sheen=0)
    net = (214, 220, 226)
    for i in range(5):
        q += box(4, 3, 262, M(net, net, net), (back, 0, 0), y0=10 + i * 15, sheen=0)
    for z in range(-120, 121, 40):
        q += box(4, 72, 3, M(net, net, net), (back, 0, z), sheen=0)
    return q


def lamp_post(pos, layer=0):
    q = box(10, 300, 10, STEEL, pos, sheen=0, layer=layer)
    q += box(70, 12, 16, STEEL, (pos[0], 0, pos[2] + 26), y0=296, sheen=0, layer=layer)
    q += box(40, 10, 22, LAMP, (pos[0], 0, pos[2] + 52), y0=288, sheen=0, layer=layer)
    return q


def house(pos, yaw, rnd):
    w, d, h = rnd.uniform(220, 320), rnd.uniform(180, 240), rnd.uniform(110, 150)
    q = box(w, h, d, HOUSE, pos, yaw=yaw, sheen=0)
    q += box(w + 24, 34, d + 24, TILE, pos, yaw=yaw, y0=h, sheen=0)
    q += box(w * 0.6, 26, d * 0.6, TILE, pos, yaw=yaw, y0=h + 34, sheen=0)
    lit = M((255, 220, 150), (255, 220, 150), (255, 220, 150))
    off = yaw_about((w * 0.2, 0, d / 2 + 2), yaw)
    q += box(46, 40, 4, lit, (pos[0] + off[0], 0, pos[2] + off[2]), yaw=yaw, y0=h * 0.4, sheen=0)
    return q


# ── the still world, in three bands ─────────────────────────────────────────
def still_far():
    rnd = random.Random(11)
    q, sh, lights = [], [], []
    # the ground, in tiles (one huge plane would pass behind the camera and be dropped whole)
    for gx in range(-5400, 5401, 900):
        for gz in range(-5400, 2701, 900):
            q += flat(900, 900, GROUND, (gx, 0, gz), layer=-6)
    for gx in range(-21000, 21001, 3000):                                # and far land out to the horizon
        for gz in range(-30000, -5800, 3000):
            q += flat(3000, 3000, GROUND, (gx, 0, gz - 1050), layer=-6.5)
        for side in (-1, 1):
            pass
    for gx in list(range(-21000, -6000, 3000)) + list(range(7350, 21001, 3000)):
        for gz in range(-5400, 2701, 3000):
            q += flat(3000, 3000, GROUND, (gx, 0, gz), layer=-6.5)
    # the pitch: mown bands, then the lines
    n = 10
    bw = (PX1 - PX0) / n
    for i in range(n):
        q += flat(bw, PZ1 - PZ0, GRASS_A if i % 2 else GRASS_B, (PX0 + bw * (i + 0.5), 0, 0), layer=-5)
    q += flat(PX1 - PX0 + 120, PZ1 - PZ0 + 120, M((34, 100, 48), 0, 0), (PCX, 0, 0), layer=-5.5)
    L = lambda W, D, x, z: flat(W, D, LINE, (x, 0, z), layer=-4)
    q += L(PX1 - PX0, 8, PCX, PZ0) + L(PX1 - PX0, 8, PCX, PZ1) + L(8, PZ1 - PZ0, PX0, 0) + L(8, PZ1 - PZ0, PX1, 0) + L(8, PZ1 - PZ0, PCX, 0)
    for k in range(40):                                              # the centre circle, as short strokes
        a = k * math.pi / 20
        q += flat(31, 8, LINE, (PCX + 190 * math.cos(a), 0, 190 * math.sin(a)), yaw=-math.degrees(a) - 90, layer=-4)
    q += flat(16, 16, LINE, (PCX, 0, 0), layer=-4)
    for gx, s in ((PX0, 1), (PX1, -1)):                              # penalty boxes
        q += L(8, 520, gx + s * 260, 0) + L(260, 8, gx + s * 130, -260) + L(260, 8, gx + s * 130, 260)
        q += L(8, 260, gx + s * 100, 0) + L(100, 8, gx + s * 50, -130) + L(100, 8, gx + s * 50, 130)
    q += goal(PX0, 1) + goal(PX1, -1)
    # boards along the far touchline, and the far two masts
    for i, x in enumerate(range(int(PX0) + 220, int(PX1) - 100, 420)):
        q += box(400, 52, 12, NAVY, (x, 0, PZ0 - 70), tex=f(NAVY, front=BOARDS[i % 4]), sheen=0)
    for mx in (PX0 - 90, PX1 + 90):
        q += mast((mx, 0, PZ0 - 120))
        sh.append((-11, 11, -11, 11, 640, (mx, 0, PZ0 - 120), 0, 0.5))
    # the little stand behind the far touchline: three steps
    for i in range(3):
        q += box(900, 34 * (i + 1), 60, PAVE, (PCX, 0, PZ0 - 190 - i * 60), sheen=0)
    q += box(900, 150, 14, NAVY, (PCX, 0, PZ0 - 380), sheen=0)
    # the shop: walls with painted faces, a flat roof with a parapet, an awning over the door
    sx, _, sz = SHOP
    q += box(700, 250, 520, WALL, SHOP, tex=f(WALL, front=SHOP_FRONT, left=SHOP_SIDE), sheen=0.03)
    q += box(730, 22, 550, ROOFG, SHOP, y0=250, sheen=0)
    q += box(250, 12, 110, RED, (sx + 100, 0, sz + 310), y0=176, sheen=0)
    q += box(250, 12, 40, BLUE, (sx + 100, 0, sz + 385), y0=168, sheen=0)
    sh.append((-350, 350, -260, 260, 250, SHOP, 0, 0.8))
    q += flat(760, 300, PAVE, (sx, 0, sz + 410), layer=-4.5)                       # forecourt
    q += flat(180, ROAD_Z - 110 - (sz + 560), PAVE, (DOOR[0], 0, (sz + 560 + ROAD_Z - 110) / 2), layer=-4.5)   # path to the road
    # a rail of kits outside, and a bin of balls
    rail = (sx - 190, 0, sz + 360)
    q += box(8, 130, 8, STEEL, (rail[0] - 100, 0, rail[2]), sheen=0) + box(8, 130, 8, STEEL, (rail[0] + 100, 0, rail[2]), sheen=0)
    q += box(210, 6, 8, STEEL, rail, y0=128, sheen=0)
    for i, c in enumerate((RED, BLUE, WHITE, YELLOW, GREEN, BLUE, RED)):
        q += box(22, 74, 46, c, (rail[0] - 84 + i * 28, 0, rail[2]), y0=50, sheen=0)
    binp = (sx - 20, 0, sz + 350)
    q += box(90, 60, 90, NAVY, binp, sheen=0)
    for dx, dz in ((-20, -18), (18, -14), (-6, 20), (22, 22)):
        q += box(30, 30, 30, WHITE, (binp[0] + dx, 0, binp[2] + dz), y0=52, sheen=0)
    # the branded car, parked on the forecourt
    car = (sx + 250, 0, sz + 440)
    q += box(300, 70, 140, BLUE, car, y0=26, tex=f(BLUE, front=CAR_SIDE, back=CAR_SIDE), sheen=0.12)
    q += box(170, 56, 126, GLASS, (car[0] - 10, 0, car[2]), y0=96, sheen=0.14)
    for wx in (-95, 95):
        for wz in (-66, 66):
            q += box(56, 56, 22, DARK, (car[0] + wx, 0, car[2] + wz), sheen=0)
    sh.append((-150, 150, -70, 70, 150, car, 0, 0.8))
    # houses and trees behind: the suburb
    for i in range(9):
        hx = -3300 + i * 800 + rnd.uniform(-120, 120)
        q += house((hx, 0, rnd.uniform(-2300, -1500)), rnd.choice((0, 0, 12, -10)), rnd)
    for _ in range(70):
        x, z = rnd.uniform(-4600, 4600), rnd.uniform(-4200, -980)
        if abs(x - sx) < 520 and z > -700: continue
        q += tree((x, 0, z), rnd.uniform(110, 190), rnd)
    for _ in range(14):                                                # a few round the sides
        side = rnd.choice((-1, 1))
        q += tree((side * rnd.uniform(1900, 3400), 0, rnd.uniform(-900, 500)), rnd.uniform(120, 200), rnd)
    # light: the four masts pool on the pitch, the shop glows out of its door and window
    for cx in (PX0 + 360, PCX, PX1 - 360):
        for cz in (-230, 230):
            lights.append(((cx, 0, cz), 420, 300, (255, 248, 220), 0.20))
    lights.append(((sx + 100, 0, sz + 400), 260, 190, (255, 214, 140), 0.50))
    lights.append(((sx - 170, 0, sz + 380), 300, 170, (255, 226, 170), 0.34))
    return q, sh, lights


def still_mid():
    """What stands between the pitch and the road: the near masts, the parents on the touchline, street lamps."""
    rnd = random.Random(5)
    q, sh, lights = [], [], []
    for mx in (PX0 - 90, PX1 + 90):
        q += mast((mx, 0, PZ1 + 120))
        sh.append((-11, 11, -11, 11, 640, (mx, 0, PZ1 + 120), 0, 0.5))
    for i, x in enumerate((-760, -640, -180, 120, 210)):               # parents and a coach, watching
        q += figure((x, 0, PZ1 + 90 + rnd.uniform(-10, 20)), heading(0, -1), CROWD[i % 7] if i != 2 else NAVY, shorts=DARK, skin=SKIN if i % 2 else SKIN2)
        sh.append((-20, 20, -22, 22, 140, (x, 0, PZ1 + 95), 0, 0.7))
    for x in (-1700, -500, 700, 1900):
        q += lamp_post((x, 0, ROAD_Z - 150))
        lights.append(((x, 0, ROAD_Z - 60), 240, 170, (255, 226, 170), 0.30))
    for x in (-2300, -1500, 2300, 3100):
        q += tree((x, 0, ROAD_Z - 250 + rnd.uniform(-40, 40)), rnd.uniform(130, 180), rnd)
    return q, sh, lights


def still_road():
    q = []
    q += flat(9000, 240, TARMAC, (0, 0, ROAD_Z), layer=-3)
    for x in range(-4400, 4401, 220):
        q += flat(90, 8, DASH, (x, 0, ROAD_Z), layer=-2)
    q += flat(9000, 50, PAVE, (0, 0, ROAD_Z - 145), layer=-3)
    return q


def still_front():
    rnd = random.Random(21)
    q = []
    for x in (-2700, -1250, 1500, 2850):
        q += tree((x, 0, ROAD_Z + 230 + rnd.uniform(-20, 60)), rnd.uniform(150, 210), rnd)
    return q


# ── the move: five blue passes, a shot, the keeper's kick back ─────────────
WAY = [(-800, -200), (-470, 210), (-150, -260), (140, 170), (330, -40), (PX1 - 30, 60), (-800, -200)]
LEGS = len(WAY) - 1
LOFT = [0, 18, 0, 26, 12, 210]         # how high the ball rises on each leg: the last is the keeper's long kick


def ball_at(t):
    u = (t % 1.0) * LEGS
    i = int(u) % LEGS
    k = u - int(u)
    e = k * k * (3 - 2 * k)
    (x0, z0), (x1, z1) = WAY[i], WAY[i + 1]
    return (x0 + (x1 - x0) * e, 0, z0 + (z1 - z0) * e)


def ball_loft(t):
    u = (t % 1.0) * LEGS
    return LOFT[int(u) % LEGS] * math.sin(math.pi * (u - int(u)))


def moving_pitch(t):
    """The players, the ball, the keepers, the stand, the shoppers."""
    q, sh = [], []
    bx, _, bz = ball_at(t)
    by = 9 + ball_loft(t)
    q += box(26, 26, 26, WHITE, (bx, 0, bz), y0=by, sheen=0.2)
    q += box(27, 9, 27, DARK, (bx, 0, bz), y0=by + 8, sheen=0)
    sh.append((-13, 13, -13, 13, 26, (bx, 0, bz), 0, 0.9))
    step = t * 30                                                      # stride cycles in the loop
    # the blue side: one at each point of the move, drifting about it and turning to the ball
    for i, (wx, wz) in enumerate(WAY[:5]):
        px = wx + 46 * math.sin(2 * math.pi * (t * 3 + i * 0.21))
        pz = wz + 40 * math.cos(2 * math.pi * (t * 2 + i * 0.37))
        yaw = heading(bx - px, bz - pz)
        q += figure((px, 0, pz), yaw, BLUE, shorts=NAVY, k=0.74, phase=step + i * 0.3, skin=SKIN if i % 2 else SKIN2)
        sh.append((-16, 16, -18, 18, 105, (px, 0, pz), yaw, 0.8))
    # the yellow bibs: each chases where the ball was a moment ago
    for j, (lag, ox, oz) in enumerate(((0.045, 60, 40), (0.09, -70, 60), (0.14, 40, -80), (0.2, -90, -50))):
        cx, _, cz = ball_at(t - lag)
        px = max(PX0 + 60, min(PX1 - 160, cx + ox))
        pz = max(PZ0 + 50, min(PZ1 - 50, cz + oz))
        nx, _, nz = ball_at(t - lag + 0.01)
        yaw = heading(nx - cx or 1, nz - cz)
        q += figure((px, 0, pz), yaw, YELLOW, shorts=NAVY, k=0.72, phase=step + j * 0.25, skin=SKIN2 if j % 2 else SKIN)
        sh.append((-16, 16, -18, 18, 100, (px, 0, pz), yaw, 0.8))
    # the keepers: side to side on their lines
    for gx, face, shirt in ((PX0 + 40, 1, ORANGE), (PX1 - 50, -1, GREEN)):
        gz = 70 * math.sin(2 * math.pi * (t * 2 + (0 if face > 0 else 0.25)))
        if face < 0: gz = max(-100, min(100, bz * 0.5 + gz * 0.4))
        q += figure((gx, 0, gz), heading(face, 0), shirt, shorts=DARK, k=0.78, phase=step * 0.5, arms=20)
        sh.append((-16, 16, -18, 18, 110, (gx, 0, gz), 0, 0.8))
    # the stand: parents sitting; they jump when the shot goes in
    u = (t % 1.0) * LEGS
    cheer = max(0.0, math.sin(math.pi * (u - 4.75))) if 4.75 <= u < 5.75 else 0.0
    rnd = random.Random(3)
    for row in range(3):
        for sx in range(-400, 401, 66):
            if rnd.random() < 0.22: continue
            shirt = CROWD[rnd.randrange(7)]
            hop = cheer * (26 + 20 * rnd.random()) * abs(math.sin(2 * math.pi * (t * 12 + rnd.random())))
            p = (PCX + sx + rnd.uniform(-8, 8), 0, PZ0 - 190 - row * 60)
            y = 34 * (row + 1) + hop
            q += box(34, 46, 30, shirt, p, y0=y, sheen=0)
            q += box(22, 22, 22, SKIN if rnd.random() < 0.5 else SKIN2, p, y0=y + 46, sheen=0)
            if cheer > 0.2:
                q += box(8, 30, 8, SKIN, (p[0] - 18, 0, p[2]), y0=y + 40, sheen=0) + box(8, 30, 8, SKIN, (p[0] + 18, 0, p[2]), y0=y + 40, sheen=0)
    # shoppers: out of the door and down the path with a bag, and back
    for k, (ph, x_off, shirt, bag) in enumerate(((0.0, -34, PINK, YELLOW), (0.36, 30, WHITE, RED), (0.68, 0, GREEN, BLUE))):
        s = 0.5 - 0.5 * math.cos(2 * math.pi * (t + ph))
        going = math.sin(2 * math.pi * (t + ph)) >= 0
        z = DOOR[2] + 130 + s * (ROAD_Z - 190 - DOOR[2] - 130)
        p = (DOOR[0] + x_off, 0, z)
        yaw = heading(0, 1 if going else -1)
        q += figure(p, yaw, shirt, shorts=DARK, phase=t * 18 + k * 0.3, bag=bag if going else None, skin=SKIN if k % 2 else SKIN2)
        sh.append((-20, 20, -22, 22, 140, p, yaw, 0.8))
    return q, sh, []


def moving_road(t):
    """The delivery bike one way, the shop van the other."""
    q, sh, lights = [], [], []
    span = 6200
    # the bike: rider, a JFA box behind
    x = -span / 2 + span * ((t + 0.1) % 1.0)
    p = (x, 0, ROAD_Z - 50)
    q += box(150, 40, 30, RED, p, y0=40, sheen=0.1)
    for wx in (-62, 62):
        q += box(56, 56, 14, DARK, (x + wx, 0, p[2]), sheen=0)
    q += box(34, 52, 36, BLUE, (x - 10, 0, p[2]), y0=80, sheen=0)
    q += box(24, 24, 24, WHITE, (x - 6, 0, p[2]), y0=132, sheen=0.1)
    q += box(62, 56, 60, BLUE, (x - 66, 0, p[2]), y0=80, tex=f(BLUE, front=BIKE_BOX, back=BIKE_BOX), sheen=0)
    sh.append((-80, 80, -20, 20, 130, p, 0, 0.8))
    lights.append(((x + 200, 0, p[2]), 170, 70, (255, 240, 200), 0.34))
    # the van
    vx = span / 2 - span * ((t * 1 + 0.55) % 1.0)
    vp = (vx, 0, ROAD_Z + 58)
    q += box(420, 190, 170, WHITE, vp, y0=30, tex=f(WHITE, front=VAN_SIDE, back=VAN_SIDE), sheen=0.08)
    q += box(110, 120, 164, WHITE, (vx - 262, 0, vp[2]), y0=30, sheen=0.08)
    q += box(40, 60, 150, GLASS, (vx - 300, 0, vp[2]), y0=92, sheen=0.14)
    for wx in (-250, 130):
        for wz in (-80, 80):
            q += box(64, 64, 24, DARK, (vx + wx, 0, vp[2] + wz), sheen=0)
    sh.append((-320, 210, -85, 85, 220, vp, 0, 0.85))
    lights.append(((vx - 520, 0, vp[2]), 240, 90, (255, 240, 200), 0.38))
    return q, sh, lights


# ── light, sky, air ─────────────────────────────────────────────────────────
def paint_lights(canvas, cam, lights):
    """Pools of light on the ground, projected through the same camera."""
    for (p, rx, rz, colour, alpha) in lights:
        pr = [cam.project((p[0] + rx * math.cos(a), 0, p[2] + rz * math.sin(a))) for a in [k * math.pi / 8 for k in range(16)]]
        if any(pt[2] <= 1 for pt in pr): continue
        pts = [pt[:2] for pt in pr]
        xs = [pt[0] for pt in pts]; ys = [pt[1] for pt in pts]
        # room for the whole blur on every side, or the pool ends in a visible square at larger sizes
        blur = max(6, int(min(max(xs) - min(xs), max(ys) - min(ys)) // 4))
        pad = max(int(40 * r3d.SS), blur * 3)
        x0, y0 = max(int(min(xs)) - pad, 0), max(int(min(ys)) - pad, 0)
        x1, y1 = min(int(max(xs)) + pad, canvas.width), min(int(max(ys)) + pad, canvas.height)
        if x1 - x0 < 2 or y1 - y0 < 2: continue
        w, h = x1 - x0, y1 - y0
        m = Image.new("L", (w, h), 0)
        ImageDraw.Draw(m).polygon([(x - x0, y - y0) for x, y in pts], fill=int(255 * alpha))
        m = m.filter(ImageFilter.GaussianBlur(blur))
        glow = Image.new("RGBA", (w, h), colour + (0,)); glow.putalpha(m)
        canvas.alpha_composite(glow, (x0, y0))


def sky(W, H, horizon):
    """Dusk over Harare: deep navy, a band of gold where the sun went, the first stars."""
    im = Image.new("RGB", (W, H), (5, 9, 24))
    d = ImageDraw.Draw(im)
    for y in range(H):
        k = max(0.0, 1 - abs(y - horizon) / (H * 0.5)) ** 2.4
        d.line([(0, y), (W, y)], fill=(int(5 + 150 * k), int(9 + 96 * k), int(24 + 26 * k)))
    rnd = random.Random(7)
    for _ in range(int(W * H / 16000)):
        x, y = rnd.randrange(W), rnd.randrange(max(1, int(horizon * 0.9)))
        b = rnd.randrange(90, 210)
        d.point((x, y), fill=(b, b, min(255, b + 20)))
    return im.convert("RGBA")


def haze(canvas, horizon):
    """Distance: the dusk's own colour laid over the far land, solid at the horizon, gone a quarter down."""
    W, H = canvas.size
    band = int(H * 0.22)
    grad = Image.new("L", (1, band))
    for y in range(band):
        grad.putpixel((0, y), int(228 * ((1 - y / band) ** 1.5)))
    mask = Image.new("L", (W, H), 0)
    mask.paste(grad.resize((W, band)), (0, horizon))
    fog = Image.new("RGBA", (W, H), (96, 66, 44, 0)); fog.putalpha(mask)
    canvas.alpha_composite(fog)


def lamp_glow(canvas, cam):
    """The floodlights themselves: a soft bloom round each lamp head."""
    for (mx, mz) in ((PX0 - 90, PZ0 - 120), (PX1 + 90, PZ0 - 120), (PX0 - 90, PZ1 + 120), (PX1 + 90, PZ1 + 120)):
        x, y, z = cam.project((mx, 670, mz))
        if z <= 1: continue
        r = int(cam.f * 150 / z)
        if r < 4: continue
        g = Image.new("L", (r * 4, r * 4), 0)
        ImageDraw.Draw(g).ellipse([r, r, r * 3, r * 3], fill=150)
        g = g.filter(ImageFilter.GaussianBlur(r * 0.6))
        glow = Image.new("RGBA", g.size, (255, 244, 214, 0)); glow.putalpha(g)
        canvas.alpha_composite(glow, (int(x - r * 2), int(y - r * 2)))


CAMS = {
    # A computer: the pitch across the middle, the shop on the right, the road along the foot.
    "landscape": dict(size=(1600, 900), target=(230, 0, 130), dist=3250, az=-24, el=21, fov=36),
    # A phone, held upright: nearer and steeper, the pitch above and the shop and the road below it.
    "portrait": dict(size=(840, 1680), target=(520, 0, 120), dist=4700, az=-58, el=24, fov=44),
}
LIGHT = (0.35, 0.85, 0.5)


def horizon_of(c):
    return 0.5 - math.tan(math.radians(c["el"])) / (2 * math.tan(math.radians(c["fov"]) / 2))


_STILL = {}


def stills(name):
    """The three still bands of this camera, drawn once and kept."""
    if name in _STILL: return _STILL[name]
    c = CAMS[name]
    W, H = c["size"]
    cam = r3d.Camera(target=c["target"], dist=c["dist"], az=c["az"], el=c["el"], fov=c["fov"], W=W, H=H)
    hz = int(cam.H * horizon_of(c))
    q, sh, lights = still_far()
    shade, obj = r3d.render(q + still_road(), cam, light=LIGHT, ambient=0.62, shadows=sh)
    far = sky(cam.W, cam.H, hz)
    far.alpha_composite(obj)
    far.alpha_composite(shade)
    paint_lights(far, cam, lights)
    haze(far, hz)
    q, sh, lights = still_mid()
    shade, mid = r3d.render(q, cam, light=LIGHT, ambient=0.62, shadows=sh)
    mid_layer = Image.new("RGBA", far.size, (0, 0, 0, 0))
    mid_layer.alpha_composite(shade); mid_layer.alpha_composite(mid)
    paint_lights(far, cam, lights)
    _, front = r3d.render(still_front(), cam, light=LIGHT, ambient=0.5)
    _STILL[name] = (cam, far, mid_layer, front)
    return _STILL[name]


def frame(name, t):
    c = CAMS[name]
    W, H = c["size"]
    cam, far, mid, front = stills(name)
    canvas = far.copy()
    q, sh, _ = moving_pitch(t)
    shade, obj = r3d.render(q, cam, light=LIGHT, ambient=0.66, shadows=sh)
    canvas.alpha_composite(shade); canvas.alpha_composite(obj)
    canvas.alpha_composite(mid)
    q, sh, lights = moving_road(t)
    shade, obj = r3d.render(q, cam, light=LIGHT, ambient=0.66, shadows=sh)
    paint_lights(canvas, cam, lights)
    canvas.alpha_composite(shade); canvas.alpha_composite(obj)
    canvas.alpha_composite(front)
    lamp_glow(canvas, cam)
    return canvas.convert("RGB").resize((W, H), Image.LANCZOS)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--preview", choices=CAMS.keys())
    ap.add_argument("--loop", choices=CAMS.keys())
    ap.add_argument("--frames", type=int, default=168)
    ap.add_argument("--fps", type=int, default=12)
    ap.add_argument("--t", type=float, default=0.0)
    a = ap.parse_args()
    if a.preview:
        t0 = time.time()
        im = frame(a.preview, a.t)
        p = os.path.join(OUT, f"{a.preview}-preview.png")
        im.save(p)
        print(p, im.size, f"{time.time() - t0:.1f}s")
    if a.loop:
        frames, t0 = [], time.time()
        for i in range(a.frames):
            frames.append(frame(a.loop, i / a.frames))
            if i % 12 == 0: print(f"  {i}/{a.frames}  {time.time() - t0:.0f}s", flush=True)
        poster = os.path.join(OUT, f"{a.loop}-poster.webp")
        frames[0].save(poster, "WEBP", quality=82, method=6)
        p = os.path.join(OUT, f"{a.loop}.webp")
        frames[0].save(p, "WEBP", save_all=True, append_images=frames[1:], duration=int(1000 / a.fps),
                       loop=0, quality=66, method=4, minimize_size=True, allow_mixed=True, kmax=a.frames)
        print(f"{p}  {os.path.getsize(p) / 1048576:.2f} MB   poster {os.path.getsize(poster) / 1024:.0f} KB   {time.time() - t0:.0f}s")


if __name__ == "__main__":
    main()
