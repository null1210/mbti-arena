# -*- coding: utf-8 -*-
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from part_preview import ROOT, CODES, NATIVE_LEFT, Image, segment

for i, c in enumerate(CODES):
    im = Image.open(os.path.join(ROOT, 'assets', 'characters', c + '.png')).convert('RGBA')
    if NATIVE_LEFT[i]:
        im = im.transpose(Image.FLIP_LEFT_RIGHT)
    px = im.load()
    opaque = [(x, y) for y in range(80) for x in range(80) if px[x, y][3] > 0]
    ys = [y for (x, y) in opaque]
    y0, y1 = min(ys), max(ys)
    _, _, m = segment(i, c)
    rows = []
    for y in range(m['neck_y'], y1 + 1, 2):
        xs = [x for x in range(80) if px[x, y][3] > 0]
        runs = []
        if xs:
            s = p = xs[0]
            for x in xs[1:]:
                if x > p + 1:
                    runs.append((s, p))
                    s = x
                p = x
            runs.append((s, p))
        rows.append(f"{y}:" + ",".join(f"{a}-{b}" for a, b in runs))
    print(f"{c} y0={y0} y1={y1} neck={m['neck_y']} legTop={m['leg_top']} shL={m['shL']} shR={m['shR']} cx={m['cx']}")
    print("   " + " | ".join(rows[3:]))
