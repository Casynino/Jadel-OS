# JADEL films: spec

GOAL:    the viewer knows JADEL has a new website where they can follow the Academy and order kit, and (staff) that the whole business runs from one admin.
OUTPUT:  HyperFrames, 1080 x 1920, 30 fps. Two films from one generator (tools/gen.mjs): intro (58.3 s), order (46.3 s).
TIME:    music bed at 140 BPM, one beat = 0.4288 s (12.9 frames). Scenes start on bars; lengths in beats are in gen.mjs.
LOOK:    ground = the site's stadium shader at 720x1280, full brightness in the opening and the goal, 50% behind devices.
         ink #ffffff; accent JADEL yellow #f6c21b on the second line of a title, step numbers and the link only.
         display = Barlow Condensed 800 italic (the site's poster face), 92 px titles, 206-230 px openers.
         body = Sora 500, 34-44 px. Nothing under 28 px.
         medium = device mockups (phone, tablet, laptop) with a 2 px edge and a 70 px soft shadow; real footage inside.
OBJECTS: phone (bezel, island), tablet, laptop (lid and base), the match ball and the goal (in the shader), the JFA crest (the real file).
MOTION:  enter = expo.out 0.65-0.75 s with a 24-38 degree 3D turn settling flat; letters = blur-in 0.2 s, 0.028 s apart;
         camera inside a screen = power2.inOut 0.5-0.7 s; exit = scale 1.06 + fade over 0.24 s under a streak of light.
SHOTS:   see the scene blocks in gen.mjs: each names its hero move and what is read.
BANNED:  invented screens or numbers; glow orbs; purple gradients; text moving while read; the logo docked in a corner;
         real customers' or children's details in admin footage (local test data only).
QA:      frame 0 of each film (the hook), each scene's middle, the goal frame, the end card; phone-width legibility of every title.
