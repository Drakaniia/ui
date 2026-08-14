import sys

from PIL import Image

path = sys.argv[1]
img = Image.open(path).convert("L")
w, h = img.size
px = img.load()

print(f"image {w}x{h}")
for y in range(h):
    vals = [px[x, y] for x in range(w)]
    mn = min(vals)
    run = 0
    best = 0
    for v in vals:
        if v <= 235:
            run += 1
            best = max(best, run)
        else:
            run = 0
    if mn <= 235:
        print(f"y={y:3d} min={mn:3d} maxRun<236={best:4d}")
