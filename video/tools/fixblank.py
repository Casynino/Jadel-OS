# The admin's order list goes blank for a moment while a step is saved. Cut those frames out of
# footage/orders-d.mp4 and move the marks after them, so the film never shows an empty screen.
import json, subprocess, statistics, os, sys
F = os.path.join(os.path.dirname(__file__), "..", "footage")
src, raw = f"{F}/orders-d.mp4", f"{F}/orders-d.raw.mp4"
out = subprocess.run(["ffmpeg", "-loglevel", "error", "-i", src, "-vf", "crop=iw*0.6:ih*0.2:iw*0.2:ih*0.1,signalstats,metadata=print:key=lavfi.signalstats.YAVG:file=-", "-f", "null", "-"], capture_output=True, text=True).stdout
ys = [float(l.split("=")[1]) for l in out.splitlines() if "YAVG" in l]
base = statistics.median(ys)
runs, start = [], None
for i, y in enumerate(ys + [base]):
    blank = y < base - 4
    if blank and start is None: start = i
    if not blank and start is not None:
        if i - start >= 4: runs.append((start, i))
        start = None
if not runs: print("no blank frames"); sys.exit()
os.replace(src, raw)
expr = "+".join(f"between(n,{a},{b - 1})" for a, b in runs)
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", raw, "-vf", f"select='not({expr})',setpts=N/30/TB", "-r", "30", "-c:v", "libx264", "-crf", "14", "-pix_fmt", "yuv420p", "-g", "1", "-an", src], check=True)
m = json.load(open(f"{F}/marks.json"))
for k, t in m["orders-d"].items():
    m["orders-d"][k] = round(t - sum((b - a) / 30 for a, b in runs if a / 30 < t), 2)
json.dump(m, open(f"{F}/marks.json", "w"), indent=1)
os.remove(raw)
print("cut", [(round(a / 30, 2), round(b / 30, 2)) for a, b in runs], m["orders-d"])
