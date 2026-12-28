# -*- coding: utf-8 -*-
"""统一重绘 35 张角色立绘：80x80 RGBA、原生朝右、共享关节锚点 + 统一 CFG。

- 比例约 2.2 头身，五官清晰（眼白+瞳孔+高光+嘴+腮红可选），配色按人设自由发挥（允许高饱和撞色与撞色阴影）。
- 部件严格落在互不重叠的 CFG 矩形内：head [14,1)-[50,33)、armL [11,35)-[22,54)、armR [42,14)-[79,74)、
  legL [18,56)-[29,74)、legR [30,56)-[40,74)，其余归 torso；外描边 #1a1412。
"""
import os
import sys
from PIL import Image, ImageDraw

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT_DIR = os.path.join(ROOT, 'assets', 'characters')
os.makedirs(OUT_DIR, exist_ok=True)

OUTLINE = '#1a1412'
WHITE = '#fffaf0'
SK = '#ffe2c4'
SK_SH = '#e7b48c'
SK_D = '#c88f6a'

CODES = ['INTJ', 'INTP', 'ENTJ', 'ENTP', 'INFJ', 'INFP', 'ENFJ', 'ENFP',
         'ISTJ', 'ISFJ', 'ESTJ', 'ESFJ', 'ISTP', 'ISFP', 'ESTP', 'ESFP',
         'ARIES', 'TAURUS', 'GEMINI', 'CANCER', 'LEO', 'VIRGO',
         'LIBRA', 'SCORPIO', 'SAGITTARIUS', 'CAPRICORN', 'AQUARIUS', 'PISCES',
         'PRIDE', 'ENVY', 'WRATH', 'SLOTH', 'GREED', 'GLUTTONY', 'LUST']


def R(x0, y0, x1, y1):
    return [(x0, y0), (x1, y0), (x1, y1), (x0, y1)]


SHARED_CFG = dict(
    head=[R(14, 1, 50, 33)],
    armL=[R(11, 35, 22, 54)],
    armR=[R(42, 14, 79, 74)],
    legL=[R(18, 56, 29, 74)],
    legR=[R(30, 56, 40, 74)],
    shL=(18, 39), shR=(43, 39),
    handL=(18, 47), handR=(46, 51),
    hipL=(25, 58), hipR=(34, 58),
    neck=(31, 33),
)


class Pix:
    def __init__(self):
        self.c = {}

    def p(self, x, y, col):
        x, y = int(round(x)), int(round(y))
        if 0 <= x < 80 and 0 <= y < 80:
            self.c[(x, y)] = col

    def rect(self, x0, y0, x1, y1, col):
        for y in range(int(y0), int(y1) + 1):
            for x in range(int(x0), int(x1) + 1):
                self.p(x, y, col)

    def line(self, x0, y0, x1, y1, col, w=1):
        x0, y0, x1, y1 = int(round(x0)), int(round(y0)), int(round(x1)), int(round(y1))
        dx, dy = abs(x1 - x0), -abs(y1 - y0)
        sx = 1 if x0 < x1 else -1
        sy = 1 if y0 < y1 else -1
        err = dx + dy
        r = (w - 1) // 2
        while True:
            for yy in range(y0 - r, y0 - r + w):
                for xx in range(x0 - r, x0 - r + w):
                    self.p(xx, yy, col)
            if x0 == x1 and y0 == y1:
                break
            e2 = 2 * err
            if e2 >= dy:
                err += dy
                x0 += sx
            if e2 <= dx:
                err += dx
                y0 += sy

    def disc(self, cx, cy, r, col):
        cx, cy = int(round(cx)), int(round(cy))
        r = int(round(r))
        for dy in range(-r, r + 1):
            for dx in range(-r, r + 1):
                if dx * dx + dy * dy <= r * r + (r // 2):
                    self.p(cx + dx, cy + dy, col)

    def ellipse(self, cx, cy, rx, ry, col):
        for y in range(int(cy - ry) - 1, int(cy + ry) + 2):
            for x in range(int(cx - rx) - 1, int(cx + rx) + 2):
                if ((x - cx) / max(0.5, rx)) ** 2 + ((y - cy) / max(0.5, ry)) ** 2 <= 1.08:
                    self.p(x, y, col)

    def poly(self, pts, col):
        pts = [(float(x), float(y)) for x, y in pts]
        ys = [p[1] for p in pts]
        for y in range(int(min(ys)), int(max(ys)) + 1):
            xs = []
            n = len(pts)
            for i in range(n):
                x0, y0 = pts[i]
                x1, y1 = pts[(i + 1) % n]
                if (y0 <= y < y1) or (y1 <= y < y0):
                    xs.append(x0 + (y - y0) * (x1 - x0) / (y1 - y0))
            xs.sort()
            for i in range(0, len(xs) - 1, 2):
                for x in range(int(round(xs[i])), int(round(xs[i + 1])) + 1):
                    self.p(x, y, col)

    def star(self, cx, cy, r1, r2, col, pts=5, rot=-90):
        import math
        poly = []
        for k in range(pts * 2):
            rr = r1 if k % 2 == 0 else r2
            a = math.radians(rot + k * 180.0 / pts)
            poly.append((cx + math.cos(a) * rr, cy + math.sin(a) * rr))
        self.poly(poly, col)

    def save(self, path):
        out = {}
        for (x, y) in self.c:
            for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                nx, ny = x + dx, y + dy
                if (nx, ny) not in self.c and 0 <= nx < 80 and 0 <= ny < 80:
                    out[(nx, ny)] = OUTLINE
        out.update(self.c)
        im = Image.new('RGBA', (80, 80), (0, 0, 0, 0))
        px = im.load()
        for (x, y), col in out.items():
            h = col.lstrip('#')
            px[x, y] = (int(h[0:2], 16), int(h[2:4], 16), int(h[4:6], 16), 255)
        im.save(path)


# ================= 通用部件 =================

def face(P, skin=SK, sh=SK_SH, eye='#33263f', iris='#7b5bd6', blush=None, mouth='#b0584e', lash=False, brow=None):
    P.ellipse(32, 24, 10, 8, skin)
    P.rect(23, 19, 41, 29, skin)
    P.rect(24, 28, 40, 30, sh)
    P.rect(40, 23, 42, 26, skin)
    P.rect(41, 25, 42, 26, sh)
    # 后眼（左）与前眼（右）
    for ex in (26, 34):
        P.rect(ex, 23, ex + 3, 26, WHITE)
        P.rect(ex + 2, 23, ex + 3, 26, iris)
        P.rect(ex + 2, 24, ex + 3, 25, eye)
        P.p(ex + 3, 23, WHITE)
        if lash:
            P.rect(ex - 1, 22, ex + 3, 22, OUTLINE)
    if brow:
        P.rect(26, 21, 29, 21, brow)
        P.rect(34, 21, 37, 21, brow)
    if blush:
        P.rect(25, 28, 27, 28, blush)
        P.rect(37, 28, 39, 28, blush)
    P.rect(31, 29, 33, 29, mouth)


def hair_cap(P, main, sh, hi):
    P.ellipse(31, 14, 13, 10, main)
    P.rect(18, 12, 44, 18, main)
    P.poly([(19, 16), (23, 19), (26, 16), (29, 20), (33, 16), (36, 19), (40, 15), (43, 18), (43, 13), (19, 13)], main)
    P.rect(21, 9, 37, 11, hi)
    P.rect(18, 14, 20, 24, sh)


def hair(P, style, main, sh, hi):
    hair_cap(P, main, sh, hi)
    if style == 'swept':
        P.poly([(20, 12), (30, 16), (44, 12), (46, 17), (36, 20), (24, 18)], main)
        P.poly([(30, 13), (42, 11), (45, 14), (34, 16)], hi)
        P.rect(41, 16, 45, 24, main)
    elif style == 'spiky':
        for pts in [[(19, 12), (15, 7), (22, 9)], [(24, 8), (24, 2), (29, 8)],
                    [(31, 7), (34, 2), (37, 8)], [(38, 9), (44, 4), (43, 12)]]:
            P.poly(pts, main)
        P.rect(20, 9, 30, 10, hi)
    elif style == 'messy':
        P.poly([(18, 12), (15, 5), (23, 8), (26, 3), (31, 8), (36, 3), (39, 8), (45, 5), (44, 13)], main)
        P.rect(22, 10, 34, 12, hi)
        P.poly([(19, 16), (24, 20), (27, 16), (31, 20), (35, 16), (39, 19), (42, 15)], main)
    elif style == 'long':
        P.rect(16, 16, 21, 31, main)
        P.rect(16, 20, 17, 31, sh)
        P.rect(43, 17, 47, 29, main)
        P.rect(46, 20, 47, 29, sh)
        P.poly([(21, 18), (26, 22), (29, 18), (34, 22), (38, 18), (42, 21), (43, 17), (21, 17)], main)
    elif style == 'bob':
        P.rect(16, 14, 20, 27, main)
        P.rect(43, 15, 47, 27, main)
        P.ellipse(31, 18, 15, 10, main)
        P.poly([(20, 18), (26, 21), (30, 18), (35, 21), (40, 17), (44, 19), (44, 14), (20, 14)], main)
        P.rect(22, 11, 32, 12, hi)
    elif style == 'bun':
        P.disc(22, 7, 5, main)
        P.disc(21, 6, 2, hi)
    elif style == 'twin':
        P.rect(15, 18, 19, 31, main)
        P.rect(15, 22, 16, 31, sh)
        P.rect(43, 17, 47, 28, main)
    elif style == 'ponytail':
        P.poly([(17, 14), (11, 18), (9, 30), (12, 32), (16, 22)], main)
        P.poly([(11, 21), (10, 28), (12, 31), (14, 23)], sh)
    elif style == 'curly':
        for (cx, cy, r) in [(20, 10, 6), (27, 6, 6), (35, 6, 6), (42, 10, 6),
                            (17, 17, 5), (44, 16, 5), (24, 12, 4)]:
            P.disc(cx, cy, r, main)
        for (cx, cy, r) in [(22, 8, 2), (30, 5, 2), (38, 7, 2)]:
            P.disc(cx, cy, r, hi)
    elif style == 'undercut':
        P.rect(20, 14, 26, 18, sh)
        P.poly([(20, 14), (26, 10), (38, 8), (46, 12), (43, 16), (30, 15)], hi)


def hat(P, kind, c1, c2=None, c3=None):
    c2 = c2 or c1
    c3 = c3 or WHITE
    if kind == 'crown':
        P.rect(23, 8, 40, 11, c1)
        for tx in (23, 29, 35):
            P.poly([(tx, 8), (tx + 2, 2), (tx + 5, 8)], c1)
        P.p(31, 10, c3)
        P.p(26, 10, c2)
        P.p(38, 10, c2)
    elif kind == 'sun_crown':
        P.rect(22, 8, 41, 11, c1)
        for k in range(7):
            x = 22 + k * 3
            P.poly([(x, 8), (x + 1, 2 + (k % 2) * 2), (x + 2, 8)], c2)
        P.rect(28, 9, 35, 10, c3)
    elif kind == 'wizard':
        P.poly([(18, 12), (33, 1), (45, 12)], c1)
        P.poly([(26, 8), (35, 2), (40, 8)], c2)
        P.rect(17, 12, 45, 14, c2)
        P.star(35, 7, 2, 1, c3)
    elif kind == 'beret':
        P.ellipse(31, 11, 14, 7, c1)
        P.rect(18, 13, 45, 15, c2)
        P.p(41, 6, c2)
    elif kind == 'cap':
        P.ellipse(31, 12, 13, 7, c1)
        P.rect(19, 13, 44, 15, c2)
        P.rect(42, 14, 47, 15, c2)
        P.rect(29, 7, 33, 10, c3)
    elif kind == 'hood':
        P.ellipse(31, 15, 17, 14, c1)
        P.poly([(17, 22), (15, 32), (22, 30), (22, 24)], c1)
        P.poly([(45, 22), (48, 31), (42, 29), (42, 24)], c1)
        P.rect(20, 11, 42, 13, c2)
    elif kind == 'helm':
        P.ellipse(31, 14, 14, 11, c1)
        P.rect(18, 14, 45, 17, c2)
        P.rect(29, 16, 34, 21, c3)
        P.poly([(43, 16), (48, 14), (46, 20)], c2)
    elif kind == 'halo':
        P.ellipse(32, 5, 10, 3, c1)
        P.ellipse(32, 5, 7, 1, c2)
    elif kind == 'laurel':
        for k in range(5):
            P.disc(20 + k * 1.4, 12 - k * 1.8, 2, c1)
            P.disc(43 - k * 1.4, 12 - k * 1.8, 2, c1)
        P.p(18, 14, c2)
        P.p(45, 14, c2)
    elif kind == 'ram_horns':
        for sgn, ox in ((1, 0), (-1, 40)):
            P.poly([(20 + ox * 0.0 - 0, 0)], c1) if False else None
        P.poly([(18, 11), (13, 9), (12, 3), (17, 6), (21, 8)], c1)
        P.poly([(43, 11), (48, 9), (49, 3), (44, 6), (40, 8)], c1)
        P.line(16, 8, 14, 5, c2)
        P.line(45, 8, 47, 5, c2)
    elif kind == 'bull_horns':
        P.poly([(19, 11), (14, 8), (13, 5), (17, 6), (22, 9)], c1)
        P.poly([(42, 11), (47, 8), (48, 5), (44, 6), (39, 9)], c1)
        P.rect(28, 4, 35, 7, c2)
    elif kind == 'cat_ears':
        P.poly([(20, 9), (22, 2), (28, 8)], c1)
        P.poly([(34, 8), (40, 2), (42, 9)], c1)
        P.poly([(23, 8), (23, 5), (26, 8)], c2)
        P.poly([(36, 8), (39, 5), (39, 8)], c2)
    elif kind == 'tiara':
        P.rect(25, 8, 38, 9, c1)
        P.poly([(31, 3), (34, 8), (28, 8)], c1)
        P.p(26, 8, c2)
        P.p(37, 8, c2)
    elif kind == 'sleepcap':
        P.poly([(18, 14), (30, 3), (44, 12), (46, 20), (40, 16)], c1)
        P.rect(18, 13, 44, 15, c2)
        P.disc(46, 21, 2, c3)
    elif kind == 'headband':
        P.rect(18, 15, 45, 16, c1)
        P.poly([(18, 16), (12, 20), (14, 23), (19, 18)], c1)
    elif kind == 'antlers':
        for ox in (20, 42):
            P.line(ox, 10, ox + (2 if ox < 30 else -2), 3, c1, 2)
            P.line(ox + 1, 6, ox + 5, 4, c1, 1)
            P.line(ox + 1, 8, ox - 4, 6, c1, 1)
    elif kind == 'leaf_hat':
        P.poly([(16, 12), (31, 2), (46, 12), (31, 10)], c1)
        P.line(31, 3, 31, 10, c2)
        P.line(24, 8, 31, 6, c2)
        P.line(38, 8, 31, 6, c2)
    elif kind == 'goggles':
        P.rect(21, 10, 42, 12, c1)
        P.rect(26, 9, 30, 13, c2)
        P.rect(34, 9, 38, 13, c2)
        P.p(27, 10, c3)
        P.p(35, 10, c3)
    elif kind == 'wreath':
        for k in range(6):
            P.disc(20 + k * 4.4, 10 - (0 if k in (0, 5) else 3), 2, c1)
        P.p(28, 8, c2)
        P.p(36, 8, c2)


def cape(P, main, sh, length=54, trim=None):
    P.rect(7, 34, 10, length, main)
    P.rect(7, 34, 8, length, sh)
    P.rect(7, 33, 24, 33, main)
    if trim:
        P.rect(7, length - 2, 10, length, trim)


def body(P, main, sh, hi, trim='#f4c542', belt='#4a3228', buckle='#f4c542', kind='coat', skirt=False):
    P.rect(24, 34, 39, 53, main)
    P.rect(24, 34, 27, 53, sh)
    P.rect(36, 35, 39, 50, hi)
    if kind == 'armor':
        P.rect(24, 34, 39, 39, sh)
        P.rect(28, 38, 36, 45, trim)
        P.rect(31, 39, 33, 43, sh)
        P.rect(22, 35, 27, 38, trim)
        P.rect(36, 35, 41, 38, trim)
        P.rect(23, 36, 26, 37, WHITE)
        P.rect(37, 36, 40, 37, WHITE)
    elif kind == 'robe':
        P.poly([(24, 36), (40, 36), (41, 54), (23, 54)], main)
        P.poly([(24, 36), (28, 36), (27, 54), (23, 54)], sh)
        P.poly([(26, 34), (37, 34), (32, 42), (30, 42)], trim)
        P.rect(24, 46, 40, 46, trim)
        P.rect(28, 50, 36, 51, hi)
    elif kind == 'suit':
        P.poly([(28, 34), (36, 34), (32, 45)], WHITE)
        P.rect(31, 36, 32, 45, trim)
        P.rect(27, 34, 28, 45, sh)
        P.rect(36, 34, 37, 45, sh)
        P.rect(24, 34, 26, 40, main)
        P.rect(37, 34, 39, 40, main)
    elif kind == 'dress':
        P.poly([(24, 43), (40, 43), (41, 54), (23, 54)], main)
        P.rect(24, 43, 40, 44, trim)
        P.rect(27, 34, 31, 39, WHITE)
        P.rect(34, 34, 38, 39, WHITE)
        P.rect(31, 34, 32, 43, sh)
        P.rect(26, 49, 38, 50, hi)
    else:
        P.poly([(26, 34), (38, 34), (33, 42), (30, 42)], trim)
        P.rect(31, 41, 33, 53, sh)
        P.rect(31, 42, 32, 52, buckle)
        P.rect(34, 38, 38, 42, hi)
    P.rect(22, 35, 24, 37, main)
    P.rect(39, 35, 40, 37, main)
    P.rect(24, 47, 39, 49, belt)
    P.rect(30, 47, 33, 49, buckle)
    if skirt:
        P.poly([(24, 50), (39, 50), (40, 54), (23, 54)], main)


def armL(P, sleeve, sh, cuff=None, glove=None, skin=SK):
    P.rect(16, 38, 20, 45, sleeve)
    P.rect(16, 38, 17, 45, sh)
    P.rect(15, 45, 20, 46, cuff or sh)
    if glove:
        P.rect(16, 47, 20, 50, glove)
        P.rect(16, 49, 20, 50, sh)
    else:
        P.rect(16, 47, 20, 50, skin)
        P.rect(16, 49, 20, 50, SK_SH)


def armR(P, sleeve, sh, cuff=None, glove=None, skin=SK):
    P.rect(43, 38, 47, 45, sleeve)
    P.rect(43, 38, 44, 45, sh)
    P.rect(43, 45, 48, 46, cuff or sh)
    if glove:
        P.rect(43, 47, 48, 51, glove)
        P.rect(43, 50, 48, 51, sh)
    else:
        P.rect(43, 47, 48, 51, skin)
        P.rect(43, 49, 48, 51, SK_SH)


def legs(P, pants, psh, boot, boot_hi, kind='pants', trim=None):
    if kind == 'robe':
        P.rect(20, 56, 28, 68, pants)
        P.rect(20, 56, 21, 68, psh)
        P.rect(30, 56, 38, 68, pants)
        P.rect(30, 56, 31, 68, psh)
        P.rect(21, 69, 27, 71, boot)
        P.rect(21, 69, 27, 69, boot_hi)
        P.rect(31, 69, 37, 71, boot)
        P.rect(31, 69, 37, 69, boot_hi)
        return
    if kind == 'skirt':
        P.rect(21, 56, 27, 66, pants)
        P.rect(31, 56, 37, 66, pants)
        P.rect(21, 66, 27, 71, boot)
        P.rect(21, 66, 27, 67, boot_hi)
        P.rect(31, 66, 37, 71, boot)
        P.rect(31, 66, 37, 67, boot_hi)
        return
    P.rect(21, 54, 27, 64, pants)
    P.rect(21, 54, 22, 64, psh)
    P.rect(31, 54, 37, 64, pants)
    P.rect(31, 54, 32, 64, psh)
    if kind == 'tall':
        P.rect(20, 60, 28, 71, boot)
        P.rect(20, 60, 28, 61, boot_hi)
        P.rect(20, 64, 28, 65, psh)
        P.rect(30, 60, 38, 71, boot)
        P.rect(30, 60, 38, 61, boot_hi)
        P.rect(30, 64, 38, 65, psh)
    elif kind == 'greaves':
        P.rect(20, 56, 28, 70, boot)
        P.rect(20, 56, 28, 57, boot_hi)
        P.rect(30, 56, 38, 70, boot)
        P.rect(30, 56, 38, 57, boot_hi)
        if trim:
            P.rect(23, 63, 25, 65, trim)
            P.rect(33, 63, 35, 65, trim)
    else:
        P.rect(20, 64, 28, 71, boot)
        P.rect(20, 64, 28, 65, boot_hi)
        P.rect(30, 64, 38, 71, boot)
        P.rect(30, 64, 38, 65, boot_hi)
        P.rect(20, 70, 28, 71, boot_hi)
        P.rect(30, 70, 38, 71, boot_hi)


def xp(P, x, y, r, c1, c2):
    P.disc(x, y, r, c1)
    P.p(x - 1, y - 1, c2)


# ================= 手持道具 / 武器（全部落在 armR 多边形内） =================

def sword(P, blade, blade_hi, guard, grip='#6b4226', length=22, w=2, angle=-52):
    import math
    a = math.radians(angle)
    x0, y0 = 47, 48
    x1, y1 = x0 + math.cos(a) * length, y0 + math.sin(a) * length
    P.line(x0, y0, x1, y1, blade, w)
    P.line(x0 + 1, y0 - 1, x1 + 1, y1 - 1, blade_hi, 1)
    P.line(x0, y0, x0 - 3, y0 + 3, grip, 2)
    px, py = x0 + math.cos(a) * 2.5, y0 + math.sin(a) * 2.5
    P.line(px - math.sin(a) * 4, py + math.cos(a) * 4, px + math.sin(a) * 4, py - math.cos(a) * 4, guard, 2)


def prop(P, kind, c1, c2, c3=None, c4=None):
    c3 = c3 or WHITE
    c4 = c4 or '#6b4226'
    if kind == 'sword':
        sword(P, c1, c2, c3, c4, 26, 3, -54)
        return
    if kind == 'scroll':
        P.rect(46, 44, 62, 50, c1)
        P.rect(47, 45, 61, 47, c3)
        P.rect(45, 43, 48, 51, c2)
        P.rect(60, 43, 63, 51, c2)
        P.line(50, 48, 58, 48, c4)
        P.line(50, 49, 56, 49, c4)
    elif kind == 'flask':
        P.poly([(45, 40), (52, 40), (59, 56), (52, 66), (43, 60)], c1)
        P.poly([(46, 46), (52, 48), (57, 58), (51, 62), (45, 57)], c2)
        P.rect(47, 36, 52, 40, c3)
        P.disc(51, 54, 2, c4 or WHITE)
        P.p(49, 49, WHITE)
    elif kind == 'flag':
        P.rect(52, 16, 53, 70, c4)
        P.poly([(54, 17), (74, 22), (70, 30), (74, 38), (54, 34)], c1)
        P.poly([(54, 17), (62, 20), (62, 33), (54, 34)], c2)
        P.disc(65, 28, 3, c3)
    elif kind == 'quill':
        P.poly([(46, 52), (52, 30), (60, 18), (72, 16), (64, 30), (56, 44)], c1)
        P.line(48, 50, 68, 20, c2)
        P.poly([(60, 18), (72, 16), (66, 24)], c3)
        P.line(46, 52, 42, 57, c4, 2)
    elif kind == 'lantern':
        P.rect(50, 14, 51, 24, c4)
        P.rect(52, 14, 60, 15, c4)
        P.rect(52, 18, 58, 19, c3)
        P.poly([(50, 19), (60, 19), (62, 23), (48, 23)], c2)
        P.rect(50, 23, 60, 40, c1)
        P.rect(52, 25, 58, 38, c3)
        P.rect(54, 28, 56, 35, WHITE)
        P.rect(49, 40, 61, 42, c2)
        P.line(55, 42, 53, 45, c2)
    elif kind == 'bfly':
        P.line(46, 52, 60, 26, c4, 2)
        P.poly([(58, 22), (68, 16), (70, 24), (62, 27)], c1)
        P.poly([(60, 28), (70, 30), (66, 38), (60, 33)], c2)
        P.poly([(56, 24), (48, 16), (52, 28), (57, 28)], c1)
        P.poly([(57, 30), (50, 36), (56, 40), (60, 32)], c2)
        P.rect(59, 25, 60, 30, OUTLINE)
        P.p(65, 21, c3)
    elif kind == 'starwand':
        P.line(47, 51, 58, 30, c4, 2)
        P.star(60, 26, 9, 4, c1)
        P.star(60, 26, 5, 2, c3)
        P.p(44, 42, c2)
        P.p(66, 40, c2)
    elif kind == 'balloon':
        P.line(49, 47, 62, 24, c4)
        P.ellipse(62, 18, 8, 9, c1)
        P.ellipse(60, 15, 3, 4, c3)
        P.poly([(62, 26), (60, 29), (64, 29)], c2)
        P.poly([(55, 36), (60, 40), (56, 44)], c2)
    elif kind == 'ledger':
        P.rect(46, 36, 64, 60, c2)
        P.rect(48, 38, 62, 58, c1)
        P.rect(48, 38, 62, 40, c3)
        for yy in (44, 48, 52):
            P.rect(51, yy, 59, yy, c2)
        P.rect(64, 36, 66, 60, c4)
        P.rect(60, 40, 62, 44, c3)
    elif kind == 'medkit':
        P.rect(48, 38, 70, 60, c1)
        P.rect(48, 38, 70, 40, c3)
        P.rect(56, 43, 62, 55, WHITE)
        P.rect(52, 47, 66, 51, c2)
        P.rect(56, 43, 62, 55, c2) if False else None
        P.rect(58, 42, 60, 56, c2)
        P.rect(54, 47, 64, 49, c2)
        P.rect(48, 57, 70, 60, c2)
    elif kind == 'seal':
        P.rect(46, 44, 54, 50, c4)
        P.rect(52, 36, 68, 52, c1)
        P.rect(54, 32, 66, 38, c2)
        P.rect(57, 26, 63, 32, c4)
        P.disc(60, 24, 4, c3)
        P.rect(55, 42, 65, 44, c3)
    elif kind == 'gift':
        P.rect(46, 40, 66, 64, c1)
        P.rect(46, 46, 66, 48, c2)
        P.rect(54, 40, 57, 64, c2)
        P.poly([(54, 40), (48, 32), (54, 34)], c2)
        P.poly([(58, 40), (64, 32), (58, 34)], c2)
        P.disc(56, 36, 2, c2)
        P.rect(48, 50, 52, 54, c3)
    elif kind == 'wrench':
        P.rect(46, 46, 52, 52, c4)
        P.line(50, 48, 68, 30, c1, 4)
        P.line(50, 47, 68, 29, c3, 1)
        P.disc(70, 28, 7, c1)
        P.rect(70, 22, 74, 34, '#00000000') if False else None
        P.disc(71, 28, 4, c2)
        P.rect(71, 18, 74, 40, c1) if False else None
        P.rect(20, 20, 20, 20, c1) if False else None
        P.disc(70, 28, 2, '#ffffff') if False else None
    elif kind == 'brush':
        P.line(46, 50, 62, 26, c4, 3)
        P.rect(61, 22, 66, 28, c2)
        P.poly([(64, 21), (72, 14), (70, 24), (66, 27)], c1)
        P.disc(54, 46, 5, c3)
        P.disc(54, 46, 3, c1)
        P.p(52, 44, c2)
        P.p(56, 48, c2)
    elif kind == 'skate':
        P.poly([(44, 54), (72, 44), (74, 48), (46, 60)], c1)
        P.poly([(48, 54), (68, 47), (69, 49), (49, 56)], c2)
        P.disc(50, 62, 3, c4)
        P.disc(64, 57, 3, c4)
        P.disc(50, 62, 1, c3)
        P.disc(64, 57, 1, c3)
        P.line(46, 50, 56, 38, c1, 2)
    elif kind == 'maraca':
        P.rect(44, 46, 50, 52, c4)
        P.line(47, 46, 56, 26, c4, 3)
        P.ellipse(59, 22, 7, 9, c1)
        P.rect(54, 18, 58, 20, c3)
        P.rect(60, 24, 64, 26, c2)
        P.rect(56, 12, 62, 14, c2)
    elif kind == 'mic':
        P.rect(44, 48, 50, 54, c4)
        P.line(48, 48, 58, 30, c4, 3)
        P.disc(62, 26, 7, c2)
        P.disc(62, 26, 5, c1)
        P.rect(58, 24, 60, 28, c3)
        P.rect(63, 24, 65, 28, c3)
    elif kind == 'bow':
        pts = [(56, 30), (68, 22), (73, 34), (70, 48), (62, 62), (54, 66)]
        for a, b in zip(pts[:-1], pts[1:]):
            P.line(a[0], a[1], b[0], b[1], c1, 3)
        P.line(56, 30, 54, 66, c3)
        P.line(48, 48, 72, 42, c4, 2)
        P.poly([(72, 42), (76, 38), (75, 46)], c2)
    elif kind == 'trident':
        P.rect(54, 30, 55, 71, c4)
        P.rect(46, 46, 64, 49, c2)
        for tx in (48, 54, 60):
            P.rect(tx, 22, tx + 1, 46, c1)
            P.poly([(tx - 1, 24), (tx + 1, 16), (tx + 2, 24)], c3)
        P.rect(45, 44, 66, 46, c1)
        P.p(55, 40, c3)
    elif kind == 'scales':
        P.rect(54, 20, 55, 68, c4)
        P.rect(42, 26, 68, 28, c1)
        P.line(43, 28, 43, 38, c3)
        P.line(67, 28, 67, 38, c3)
        P.poly([(36, 38), (50, 38), (47, 46), (39, 46)], c2)
        P.poly([(60, 38), (74, 38), (71, 46), (63, 46)], c2)
        P.rect(38, 37, 48, 38, c3)
        P.rect(62, 37, 72, 38, c3)
        P.disc(55, 19, 3, c3)
    elif kind == 'scythe':
        P.line(48, 54, 66, 30, c4, 3)
        P.poly([(62, 26), (76, 16), (78, 22), (72, 34), (66, 32)], c1)
        P.poly([(66, 28), (76, 20), (76, 24), (70, 32)], c3)
        P.line(50, 52, 44, 58, c4, 2)
    elif kind == 'sun_staff':
        P.rect(52, 34, 53, 70, c4)
        P.disc(60, 24, 10, c1)
        P.disc(60, 24, 7, c2)
        P.disc(60, 24, 4, c3)
        for k in range(8):
            import math
            a = math.radians(k * 45)
            P.p(60 + math.cos(a) * 12, 24 + math.sin(a) * 12, c2)
    elif kind == 'wing_staff':
        P.rect(52, 30, 53, 70, c4)
        P.disc(58, 24, 4, c3)
        P.poly([(58, 22), (72, 12), (70, 22), (62, 26)], c1)
        P.poly([(50, 22), (38, 14), (40, 23), (48, 26)], c1)
        P.line(64, 18, 70, 15, c2)
        P.line(44, 18, 39, 16, c2)
    elif kind == 'ram_hammer':
        P.rect(50, 38, 51, 68, c4)
        P.rect(46, 28, 68, 42, c1)
        P.rect(48, 30, 66, 33, c3)
        P.poly([(46, 30), (40, 24), (42, 34), (48, 36)], c2)
        P.poly([(68, 30), (76, 22), (74, 34), (68, 36)], c2)
        P.rect(52, 34, 62, 36, c2)
    elif kind == 'shield':
        P.poly([(50, 40), (68, 36), (76, 48), (72, 66), (62, 74), (50, 64)], c1)
        P.poly([(54, 44), (66, 41), (71, 50), (68, 62), (61, 68), (54, 60)], c2)
        P.rect(60, 46, 63, 64, c3)
        P.rect(53, 52, 70, 55, c3)
        P.disc(62, 42, 2, c3)
        P.poly([(58, 30), (62, 20), (66, 30)], c1)
        P.poly([(66, 30), (70, 20), (74, 32)], c1)
    elif kind == 'claw':
        P.rect(44, 46, 52, 54, c4)
        P.poly([(50, 44), (72, 30), (76, 36), (64, 48), (52, 50)], c1)
        P.poly([(52, 50), (70, 52), (76, 62), (62, 58), (50, 56)], c2)
        P.line(56, 44, 72, 34, c3)
        P.line(56, 54, 72, 59, c3)
        P.disc(48, 48, 2, c3)
    elif kind == 'fish_pair':
        P.line(46, 50, 60, 40, c4, 3)
        P.line(46, 50, 60, 60, c4, 3)
        for (fx, fy, fc, fb) in ((66, 36, c1, c3), (66, 62, c2, c3)):
            P.ellipse(fx, fy, 9, 5, fc)
            P.poly([(fx - 8, fy), (fx - 14, fy - 5), (fx - 13, fy + 5)], fc)
            P.rect(fx - 3, fy - 1, fx + 5, fy + 1, fb)
            P.p(fx + 4, fy - 2, OUTLINE)
    elif kind == 'bottle':
        P.rect(52, 30, 55, 42, c1)
        P.rect(51, 26, 56, 30, c2)
        P.rect(50, 28, 57, 30, c3)
        P.ellipse(56, 50, 9, 13, c1)
        P.ellipse(56, 53, 7, 9, c2)
        P.rect(53, 42, 55, 58, c3)
        P.disc(60, 46, 2, WHITE)
    elif kind == 'coins':
        P.rect(46, 42, 56, 58, c4)
        P.rect(48, 40, 54, 44, c2)
        P.disc(52, 40, 3, c2)
        P.disc(60, 50, 8, c1)
        P.disc(60, 50, 5, c3)
        P.p(60, 50, c2)
        P.disc(68, 62, 7, c1)
        P.disc(68, 62, 4, c3)
        P.disc(66, 36, 6, c1)
        P.disc(66, 36, 3, c3)
    elif kind == 'fork':
        P.rect(50, 44, 51, 68, c4)
        P.rect(47, 34, 55, 40, c1)
        for tx in (47, 50, 53):
            P.rect(tx, 22, tx + 1, 34, c1)
        P.rect(47, 30, 55, 33, c3)
        P.poly([(52, 38), (68, 40), (72, 50), (62, 58), (52, 54)], c2)
        P.disc(62, 48, 4, c3)
        P.rect(56, 42, 60, 45, c3)
    elif kind == 'heart_fan':
        P.line(46, 52, 56, 40, c4, 2)
        P.poly([(50, 44), (64, 26), (76, 30), (72, 44), (58, 46)], c1)
        P.poly([(52, 46), (64, 36), (74, 40), (68, 52), (56, 52)], c2)
        P.poly([(62, 42), (64, 40), (66, 42), (66, 44), (64, 46), (62, 44)], c3)
        P.rect(60, 28, 66, 30, c3)
    elif kind == 'snake_dagger':
        P.line(46, 50, 62, 24, c3, 2)
        P.poly([(60, 22), (68, 12), (67, 22), (64, 26)], c1)
        P.poly([(44, 54), (58, 42), (66, 50), (58, 62), (50, 60)], c2)
        P.disc(66, 48, 2, c1)
        P.p(56, 50, c1)
        P.p(54, 54, c1)
    elif kind == 'axe':
        P.line(48, 56, 64, 24, c4, 3)
        P.poly([(58, 24), (76, 14), (78, 34), (66, 40)], c1)
        P.poly([(64, 24), (74, 18), (75, 30), (68, 34)], c3)
        P.poly([(58, 24), (50, 28), (52, 38), (62, 36)], c2)
    elif kind == 'daggers':
        P.line(46, 48, 60, 30, c1, 3)
        P.line(47, 47, 60, 30, c3, 1)
        P.line(50, 52, 36, 40, '#ffffff00') if False else None
        P.line(50, 54, 62, 44, c2, 2)
        P.rect(44, 50, 49, 54, c4)
    elif kind == 'pillow':
        P.ellipse(60, 40, 12, 9, c1)
        P.ellipse(58, 38, 8, 5, c3)
        P.rect(66, 44, 70, 48, c2)
        P.line(58, 24, 58, 30, c4, 2)
        P.disc(58, 22, 2, c2)
    elif kind == 'candle':
        P.rect(50, 34, 58, 58, c1)
        P.rect(51, 30, 57, 34, c3)
        P.poly([(52, 30), (54, 22), (56, 30)], c2)
        P.poly([(53, 28), (54, 24), (55, 28)], WHITE)
        P.rect(50, 44, 58, 46, c3)
    else:
        P.disc(54, 46, 7, c1)
        P.disc(54, 46, 4, c3)


# ================= 35 角色 =================

def draw_intj(P):
    cape(P, '#5b3fb0', '#3a2678', 53, '#ffd166')
    legs(P, '#2e2340', '#20182e', '#5b3fb0', '#9a7be0', 'tall')
    body(P, '#6a4bc4', '#442c8c', '#9b82ea', '#ffd166', '#2e2340', '#ffd166', 'coat')
    armL(P, '#6a4bc4', '#442c8c', '#ffd166', glove='#2e2340')
    armR(P, '#6a4bc4', '#442c8c', '#ffd166', glove='#2e2340')
    prop(P, 'scroll', '#f6ecd4', '#d9a441', '#fffaf0', '#6b4bc4')
    face(P, eye='#33263f', iris='#8b6be0', brow='#3a2b5c')
    hair(P, 'swept', '#3b2c6b', '#281d4d', '#6a55b5')
    P.rect(27, 18, 39, 19, '#ffd166')
    P.save(os.path.join(OUT_DIR, 'INTJ.png'))


def draw_intp(P):
    legs(P, '#3a4c66', '#283750', '#4b6b8c', '#8fc0e0', 'pants')
    body(P, '#f3f1ea', '#c9c8d6', '#ffffff', '#4a9ed6', '#5a7d9a', '#8fd3ff', 'coat')
    P.rect(27, 36, 30, 45, '#57b7e8')
    armL(P, '#f3f1ea', '#c9c8d6', '#57b7e8', glove='#4c6f8f')
    armR(P, '#f3f1ea', '#c7c6d6', '#57b7e8', glove='#4c6f8f')
    prop(P, 'flask', '#bfe9ff', '#3fa7e0', '#e8f8ff', '#ffe066')
    face(P, iris='#3fa7e0', brow='#6b5a4a')
    hair(P, 'messy', '#77604c', '#523f30', '#a58a6e')
    P.rect(23, 12, 42, 14, '#6fe3ff')
    P.rect(31, 10, 36, 14, '#dff8ff')
    P.save(os.path.join(OUT_DIR, 'INTP.png'))


def draw_entj(P):
    cape(P, '#a81b31', '#6e0f1f', 54, '#ffd447')
    legs(P, '#2b2233', '#1a1420', '#4a2f3a', '#b8374d', 'tall')
    body(P, '#c22741', '#841529', '#ef6a80', '#ffd447', '#2b2233', '#ffd447', 'armor')
    armL(P, '#c22741', '#841529', '#ffd447', glove='#2b2233')
    armR(P, '#c22741', '#841529', '#ffd447', glove='#2b2233')
    prop(P, 'flag', '#ffd447', '#e0503a', '#fffbdc', '#7a4a24')
    face(P, iris='#e0a020', brow='#2b2233', lash=False)
    hair(P, 'swept', '#2b2233', '#17111d', '#4d3f5c')
    hat(P, 'sun_crown', '#ffd447', '#ffb020', '#e0503a')
    P.save(os.path.join(OUT_DIR, 'ENTJ.png'))


def draw_entp(P):
    legs(P, '#25415c', '#182c40', '#f2a33a', '#ffd67a', 'pants')
    body(P, '#1f8f8a', '#13625f', '#5fe0d2', '#ffb347', '#253a4c', '#ffe066', 'vest' if False else 'coat')
    armL(P, '#1f8f8a', '#13625f', '#ffb347', glove='#253a4c')
    armR(P, '#1f8f8a', '#13625f', '#ffb347', glove='#253a4c')
    prop(P, 'quill', '#7df0e0', '#ffffff', '#ffb347', '#7a4a24')
    face(P, iris='#25b0a8', brow='#3a2c26', blush='#ffb8a8')
    hair(P, 'spiky', '#8a5a2c', '#5d3a18', '#ffb347')
    hat(P, 'goggles', '#ffb347', '#25b0a8', '#ffffff')
    P.save(os.path.join(OUT_DIR, 'ENTP.png'))


def draw_infj(P):
    cape(P, '#2f6e5e', '#1d473c', 54, '#ffe9a8')
    legs(P, '#28524a', '#18352f', '#6b4a34', '#e8c98a', 'robe')
    body(P, '#2f8569', '#1f5b48', '#7bd8b2', '#ffe9a8', '#214238', '#ffe9a8', 'robe')
    armL(P, '#2f8569', '#1f5b48', '#ffe9a8', glove='#214238')
    armR(P, '#2f8569', '#1f5b48', '#ffe9a8', glove='#214238')
    prop(P, 'lantern', '#3a8a72', '#e2b444', '#ffec9c', '#5a3b22')
    face(P, iris='#3aa884', brow='#264a3f', lash=True)
    hair(P, 'long', '#2f3f4e', '#1c2832', '#557084')
    P.rect(24, 6, 39, 8, '#ffe9a8')
    P.p(31, 7, '#7fe6c0')
    P.save(os.path.join(OUT_DIR, 'INFJ.png'))


def draw_infp(P):
    legs(P, '#d9a6be', '#b57f98', '#fff3e0', '#ffc4dc', 'skirt')
    body(P, '#ffd9e4', '#f4a7c2', '#fff5fa', '#ffffff', '#e07aa0', '#fff0f5', 'dress')
    armL(P, '#ffd9e4', '#f4a7c2', '#ffffff')
    armR(P, '#ffd9e4', '#f4a7c2', '#ffffff')
    prop(P, 'bfly', '#ff9cc7', '#ffd65c', '#ffffff', '#c95f8f')
    face(P, iris='#e878a8', brow='#8a4a52', blush='#ffb8cf', mouth='#d96a86')
    hair(P, 'long', '#f5b37e', '#d98d55', '#ffe2b8')
    hat(P, 'leaf_hat', '#7bd88a', '#3e9a58')
    P.save(os.path.join(OUT_DIR, 'INFP.png'))


def draw_enfj(P):
    cape(P, '#d6334f', '#941f35', 54, '#ffd447')
    legs(P, '#3a2c44', '#241a2c', '#ffd447', '#fff0b0', 'tall')
    body(P, '#e8485c', '#ae293b', '#ff8f96', '#ffd447', '#3a2c44', '#ffd447', 'armor')
    armL(P, '#e8485c', '#ae293b', '#ffd447', glove='#3a2c44')
    armR(P, '#e8485c', '#ae293b', '#ffd447', glove='#3a2c44')
    prop(P, 'starwand', '#ffe066', '#7fe6ff', '#ffffff', '#cf6a2e')
    face(P, iris='#f0a030', brow='#7a3c2e', lash=True, blush='#ffc2a8')
    hair(P, 'bun', '#9c4a2e', '#6e2f1c', '#e08a54')
    hat(P, 'wreath', '#ffd447', '#e8485c')
    P.save(os.path.join(OUT_DIR, 'ENFJ.png'))


def draw_enfp(P):
    legs(P, '#2f5c9e', '#1e3e70', '#ffd447', '#fff0a0', 'pants')
    body(P, '#ffcb3a', '#e08a20', '#fff0a8', '#ff6fa0', '#2f5c9e', '#ff6fa0', 'coat')
    P.rect(26, 38, 30, 42, '#ff6fa0')
    armL(P, '#ffcb3a', '#e08a20', '#ff6fa0', glove='#2f5c9e')
    armR(P, '#ffcb3a', '#e08a20', '#ff6fa0', glove='#2f5c9e')
    prop(P, 'balloon', '#ff6fa0', '#ffcb3a', '#fff5c8', '#6b4226')
    face(P, iris='#3f9ee8', brow='#c06a2e', blush='#ffb09a', mouth='#e0505c')
    hair(P, 'curly', '#f2782e', '#c9521a', '#ffc25c')
    P.rect(32, 10, 36, 12, '#fff0a0')
    P.save(os.path.join(OUT_DIR, 'ENFP.png'))


def draw_istj(P):
    legs(P, '#27384f', '#182538', '#2f2a33', '#8a8fa8', 'pants')
    body(P, '#2f4a6e', '#1d3049', '#6a92c4', '#c9d6e8', '#2b2733', '#ffd447', 'suit')
    P.rect(30, 36, 33, 46, '#e0503a')
    armL(P, '#2f4a6e', '#1d3049', '#c9d6e8', glove='#e8e4d8')
    armR(P, '#2f4a6e', '#1d3049', '#c9d6e8', glove='#e8e4d8')
    prop(P, 'ledger', '#f8f0dc', '#3f6ea0', '#d9a441', '#6b4226')
    face(P, iris='#3f6ea0', brow='#2b2733')
    hair(P, 'short', '#3a3440', '#221e28', '#6e6878')
    P.rect(17, 14, 45, 15, '#a8b8cc')
    P.save(os.path.join(OUT_DIR, 'ISTJ.png'))


def draw_isfj(P):
    legs(P, '#3c7a6b', '#2a5a4e', '#f4e8d0', '#ffd9a8', 'skirt')
    body(P, '#7fd6c2', '#4fa896', '#c8f5ea', '#fffaf0', '#3c7a6b', '#ffe9a8', 'dress')
    P.rect(26, 34, 30, 38, '#fffaf0')
    P.rect(34, 34, 38, 38, '#fffaf0')
    armL(P, '#7fd6c2', '#4fa896', '#fffaf0', glove='#fffaf0')
    armR(P, '#7fd6c2', '#4fa896', '#fffaf0', glove='#fffaf0')
    prop(P, 'medkit', '#f4f0e4', '#e0503a', '#ffd9a8', '#8a6a4a')
    face(P, iris='#3fa896', brow='#6e4a3a', blush='#ffb8a8', mouth='#d9706a')
    hair(P, 'bob', '#8a5a3c', '#5e3a24', '#c08a5c')
    hat(P, 'tiara', '#ffd447', '#ff9cc7')
    P.save(os.path.join(OUT_DIR, 'ISFJ.png'))


def draw_estj(P):
    legs(P, '#4a3a2c', '#30241a', '#2f2a26', '#a08a6a', 'tall')
    body(P, '#7a4a2c', '#55301a', '#b87a4a', '#ffd447', '#2f2a26', '#ffd447', 'suit')
    P.rect(31, 36, 32, 45, '#ffd447')
    armL(P, '#7a4a2c', '#55301a', '#ffd447', glove='#3a2a1c')
    armR(P, '#7a4a2c', '#55301a', '#ffd447', glove='#3a2a1c')
    prop(P, 'seal', '#ffd447', '#e0503a', '#fff5c8', '#5a3a22')
    face(P, iris='#c2622a', brow='#3a2a1c', mouth='#8a5a4a')
    hair(P, 'swept', '#5a3a24', '#3a2414', '#8a5a3a')
    P.rect(33, 29, 34, 30, '#3a2a1c')
    P.save(os.path.join(OUT_DIR, 'ESTJ.png'))


def draw_esfj(P):
    legs(P, '#b85a7a', '#8a3e58', '#fff0d8', '#ffb8cc', 'skirt')
    body(P, '#ff7f9e', '#d9506e', '#ffc0d0', '#fffaf0', '#b85a7a', '#fff0d8', 'dress')
    P.rect(27, 34, 31, 39, '#fffaf0')
    P.rect(33, 34, 37, 39, '#fffaf0')
    armL(P, '#ff7f9e', '#d9506e', '#fffaf0', glove='#fffaf0')
    armR(P, '#ff7f9e', '#d9506e', '#fffaf0', glove='#fffaf0')
    prop(P, 'gift', '#ffd447', '#e0503a', '#fffaf0', '#e0503a')
    face(P, iris='#e0507e', brow='#8a3e50', lash=True, blush='#ffb0c0', mouth='#e0506e')
    hair(P, 'long', '#c0623c', '#8e3c20', '#f09a6a')
    hat(P, 'tiara', '#ffd447', '#ff9cc7')
    P.save(os.path.join(OUT_DIR, 'ESFJ.png'))


def draw_istp(P):
    legs(P, '#2f3d4c', '#1c2834', '#f08a2a', '#ffc45c', 'greaves', '#bfe4ff')
    body(P, '#3f5a72', '#263c50', '#6f93b0', '#f08a2a', '#2f2a26', '#f08a2a', 'coat')
    P.rect(25, 40, 38, 42, '#8a5a3a')
    armL(P, '#3f5a72', '#263c50', '#f08a2a', glove='#2f2a26')
    armR(P, '#3f5a72', '#263c50', '#f08a2a', glove='#2f2a26')
    prop(P, 'wrench', '#c9d6e0', '#7f93a8', '#ffffff', '#7a4a24')
    face(P, iris='#f08a2a', brow='#2b2a30', mouth='#a05a4a')
    hair(P, 'undercut', '#2f3440', '#1c2028', '#5d6b80')
    P.rect(24, 17, 42, 18, '#f08a2a')
    P.save(os.path.join(OUT_DIR, 'ISTP.png'))


def draw_isfp(P):
    legs(P, '#6a8f4a', '#4a6a30', '#c96a4a', '#ffb27a', 'skirt')
    body(P, '#ffb07a', '#e07a4a', '#ffe0c0', '#7bc47a', '#8a5a3a', '#ffe066', 'dress')
    P.rect(26, 35, 30, 40, '#fff0d8')
    P.rect(34, 35, 38, 40, '#fff0d8')
    armL(P, '#ffb07a', '#e07a4a', '#fff0d8', glove='#fff0d8')
    armR(P, '#ffb07a', '#e07a4a', '#fff0d8', glove='#fff0d8')
    prop(P, 'brush', '#ff7fa8', '#7bd88a', '#ffe066', '#8a5a3a')
    face(P, iris='#c98a4a', brow='#7a4a2a', blush='#ffb09a', lash=True)
    hair(P, 'bob', '#7a4a2c', '#52301a', '#b07a54')
    hat(P, 'beret', '#e0503a', '#a83424')
    P.save(os.path.join(OUT_DIR, 'ISFP.png'))


def draw_estp(P):
    legs(P, '#2f3440', '#1c2028', '#ff6f2a', '#ffc45c', 'pants')
    body(P, '#ff7f2a', '#c9501a', '#ffc27a', '#fffaf0', '#2f3440', '#40e0d0', 'coat')
    P.rect(25, 38, 30, 43, '#2f3440')
    armL(P, '#ff7f2a', '#c9501a', '#2f3440', glove='#2f3440')
    armR(P, '#ff7f2a', '#c9501a', '#2f3440', glove='#2f3440')
    prop(P, 'skate', '#40e0d0', '#ffd447', '#ffffff', '#2f3440')
    face(P, iris='#c96a1a', brow='#2a2420', mouth='#b0503a')
    hair(P, 'spiky', '#3a2c24', '#221812', '#6b5040')
    P.rect(25, 17, 42, 18, '#40e0d0')
    P.save(os.path.join(OUT_DIR, 'ESTP.png'))


def draw_esfp(P):
    legs(P, '#8a4fc4', '#5c2f8c', '#ffd447', '#fff0a0', 'skirt')
    body(P, '#ff5fa2', '#c42a70', '#ffa8d0', '#ffe066', '#8a4fc4', '#ffe066', 'dress')
    P.rect(26, 34, 30, 39, '#ffe066')
    P.rect(34, 34, 38, 39, '#ffe066')
    armL(P, '#ff5fa2', '#c42a70', '#ffe066', glove='#ffe066')
    armR(P, '#ff5fa2', '#c42a70', '#ffe066', glove='#ffe066')
    prop(P, 'maraca', '#ffd447', '#ff5fa2', '#fffaf0', '#8a4fc4')
    face(P, iris='#c42a86', brow='#7a2a4a', blush='#ffb0c8', mouth='#e0406e')
    hair(P, 'twin', '#ffcf4f', '#d99a20', '#fff0a0')
    hat(P, 'halo', '#ffe066', '#fff8d0')
    P.save(os.path.join(OUT_DIR, 'ESFP.png'))


def draw_aries(P):
    cape(P, '#d63a2a', '#96201a', 53, '#ffd447')
    legs(P, '#5d3426', '#3a2016', '#c9452e', '#ffb87a', 'greaves', '#ffd447')
    body(P, '#d9442c', '#9c281a', '#ff8466', '#ffd447', '#5d3426', '#ffd447', 'armor')
    armL(P, '#d9442c', '#9c281a', '#ffd447', glove='#6b3a22')
    armR(P, '#d9442c', '#9c281a', '#ffd447', glove='#6b3a22')
    prop(P, 'ram_hammer', '#d9a441', '#c9452e', '#fff0b8', '#7a4a24')
    face(P, iris='#d95a2a', brow='#8a3a20', mouth='#a04a3a')
    hair(P, 'curly', '#f8eed8', '#d9c8a8', '#ffffff')
    hat(P, 'ram_horns', '#d9a441', '#8a5a24')
    P.rect(22, 18, 41, 19, '#d9442c')
    P.save(os.path.join(OUT_DIR, 'ARIES.png'))


def draw_taurus(P):
    cape(P, '#4f7a3a', '#335226', 53, '#e8c453')
    legs(P, '#4a3322', '#2c1c10', '#7a5030', '#d9a441', 'greaves', '#ffe066')
    body(P, '#8a5a34', '#5e3a1e', '#c08a58', '#e8c453', '#3b2a1a', '#ffe066', 'armor')
    armL(P, '#8a5a34', '#5e3a1e', '#e8c453', glove='#4a2e1a')
    armR(P, '#8a5a34', '#5e3a1e', '#e8c453', glove='#4a2e1a')
    prop(P, 'shield', '#e0b445', '#8a5a34', '#fff3c0', '#ffe066')
    face(P, iris='#b0702a', brow='#4a2e1a', mouth='#8a5a44')
    hair(P, 'short', '#6b4226', '#452614', '#a06a42')
    hat(P, 'bull_horns', '#fff0d0', '#e0b445')
    P.save(os.path.join(OUT_DIR, 'TAURUS.png'))


def draw_gemini(P):
    cape(P, '#5d5470', '#3e384d', 53, '#e8c453')
    legs(P, '#3c3448', '#282234', '#3f9e8f', '#8fe0d0', 'tall')
    body(P, '#3fa896', '#276c62', '#7fe0cc', '#e8c453', '#3e384d', '#ffe066', 'coat')
    P.rect(32, 34, 39, 53, '#f0cd50')
    P.rect(35, 36, 38, 46, '#ffe68a')
    armL(P, '#3fa896', '#276c62', '#e8c453', glove='#e8c453')
    armR(P, '#f0cd50', '#b8901e', '#3fa896', glove='#5d5470')
    prop(P, 'daggers', '#3fa896', '#f0cd50', '#ffffff', '#5d5470')
    face(P, iris='#2fa896', brow='#2d273d')
    hair(P, 'swept', '#2d273d', '#1a1626', '#5d5470')
    P.rect(33, 6, 43, 10, '#f0cd50')
    P.p(27, 11, '#3fa896')
    P.p(38, 9, '#3fa896')
    P.save(os.path.join(OUT_DIR, 'GEMINI.png'))


def draw_cancer(P):
    cape(P, '#2f6d7e', '#1f4b57', 53, '#ffe0c0')
    legs(P, '#2b4f5c', '#1a3642', '#d65838', '#ffb08a', 'greaves', '#fff0d0')
    body(P, '#e0603c', '#a03a20', '#ff9a76', '#f5eee2', '#2b4f5c', '#f5eee2', 'armor')
    armL(P, '#e0603c', '#a03a20', '#f5eee2', glove='#2f6d7e')
    armR(P, '#e0603c', '#a03a20', '#f5eee2', glove='#2f6d7e')
    prop(P, 'claw', '#f07a4a', '#c9532e', '#ffd0a8', '#2f6d7e')
    face(P, iris='#e0603c', brow='#7a3020', blush='#ffb09a')
    hair(P, 'bob', '#2f5f78', '#1a3c52', '#5f9ab8')
    P.rect(23, 8, 41, 10, '#f5eee2')
    P.disc(32, 8, 3, '#e0603c')
    P.save(os.path.join(OUT_DIR, 'CANCER.png'))


def draw_leo(P):
    cape(P, '#c2341c', '#841c0e', 54, '#ffd447')
    legs(P, '#5a2f18', '#38180c', '#e0a020', '#fff0a0', 'greaves', '#ffd447')
    body(P, '#f0a020', '#b86a10', '#ffe066', '#b8271a', '#5a2f18', '#ffd447', 'armor')
    armL(P, '#f0a020', '#b86a10', '#b8271a', glove='#7a3a14')
    armR(P, '#f0a020', '#b86a10', '#b8271a', glove='#7a3a14')
    prop(P, 'sun_staff', '#ffe066', '#ff9a20', '#ffffff', '#7a3a14')
    face(P, iris='#e08a1a', brow='#6a2a14', mouth='#a04a2a')
    hair(P, 'spiky', '#d9801e', '#a85410', '#ffd447')
    hat(P, 'sun_crown', '#ffe066', '#ff9a20', '#b8271a')
    P.save(os.path.join(OUT_DIR, 'LEO.png'))


def draw_virgo(P):
    cape(P, '#3f8a5e', '#275a3c', 54, '#fffaf0')
    legs(P, '#3f7a5a', '#295240', '#fff8e8', '#e8d9b8', 'robe')
    body(P, '#e8f4e0', '#a8c9a8', '#ffffff', '#4fa86a', '#3f7a5a', '#ffe066', 'robe')
    P.rect(28, 43, 36, 45, '#e0c85a')
    armL(P, '#e8f4e0', '#a8c9a8', '#4fa86a', glove='#f6f0e0')
    armR(P, '#e8f4e0', '#a8c9a8', '#4fa86a', glove='#f6f0e0')
    prop(P, 'wing_staff', '#ffffff', '#ffd447', '#8fe0b0', '#7a5a2a')
    face(P, iris='#3f9a6a', brow='#7a8a6a', lash=True, blush='#ffc8c8')
    hair(P, 'long', '#f8e8b8', '#d9c07a', '#fffbe8')
    hat(P, 'laurel', '#5fbe7a', '#ffe066')
    P.save(os.path.join(OUT_DIR, 'VIRGO.png'))


def draw_libra(P):
    cape(P, '#3f6aa0', '#264572', 54, '#ffd447')
    legs(P, '#2f4468', '#1c2c48', '#d9a441', '#fff0b8', 'tall')
    body(P, '#4f7fc0', '#2f5590', '#8fb8ee', '#ffd447', '#2f3444', '#ffd447', 'armor')
    armL(P, '#4f7fc0', '#2f5590', '#ffd447', glove='#2f3444')
    armR(P, '#4f7fc0', '#2f5590', '#ffd447', glove='#2f3444')
    prop(P, 'scales', '#ffd447', '#fff0b8', '#e8d070', '#7a5a2a')
    face(P, iris='#5f9ae8', brow='#2f3444', lash=True)
    hair(P, 'bob', '#d9c07a', '#a08a48', '#fff0b0')
    hat(P, 'headband', '#ffd447')
    P.save(os.path.join(OUT_DIR, 'LIBRA.png'))


def draw_scorpio(P):
    cape(P, '#4a2a6a', '#2c1844', 54, '#d94040')
    legs(P, '#2c2038', '#1a1224', '#5a2f7a', '#b06ae0', 'greaves', '#ff6a6a')
    body(P, '#5c3288', '#381c5a', '#9a62d0', '#d94040', '#241a30', '#ff6a6a', 'armor')
    armL(P, '#5c3288', '#381c5a', '#d94040', glove='#241a30')
    armR(P, '#5c3288', '#381c5a', '#d94040', glove='#241a30')
    prop(P, 'scythe', '#c94a6a', '#7a2a4a', '#ff9cb8', '#3a2a44')
    face(P, iris='#c94a6a', brow='#241a30', mouth='#8a3a4a')
    hair(P, 'spiky', '#2c1f3f', '#170e22', '#6a4a8a')
    P.rect(22, 16, 42, 17, '#d94040')
    P.p(26, 15, '#ff6a6a')
    P.p(37, 15, '#ff6a6a')
    P.save(os.path.join(OUT_DIR, 'SCORPIO.png'))


def draw_sagittarius(P):
    cape(P, '#7a4a24', '#4e2c12', 53, '#ffd447')
    legs(P, '#4a3524', '#2c1e12', '#7a5030', '#e8b870', 'tall')
    body(P, '#a8642e', '#6e3c16', '#e0a45a', '#ffd447', '#3a2614', '#ffe066', 'coat')
    armL(P, '#a8642e', '#6e3c16', '#ffd447', glove='#3a2614')
    armR(P, '#a8642e', '#6e3c16', '#ffd447', glove='#3a2614')
    prop(P, 'bow', '#ffd447', '#e0503a', '#fff0c0', '#6b4226')
    face(P, iris='#d97a2a', brow='#3a2414', mouth='#8a5a3a')
    hair(P, 'ponytail', '#6a3a1e', '#3f2210', '#a86a3a')
    hat(P, 'headband', '#ffd447')
    P.save(os.path.join(OUT_DIR, 'SAGITTARIUS.png'))


def draw_capricorn(P):
    cape(P, '#274a5a', '#16303c', 54, '#e8c453')
    legs(P, '#3a4a52', '#22303a', '#d9a441', '#fff0b8', 'greaves', '#ffe066')
    body(P, '#3f6a7a', '#264752', '#7faab8', '#e8c453', '#27323a', '#ffe066', 'armor')
    armL(P, '#3f6a7a', '#264752', '#e8c453', glove='#27323a')
    armR(P, '#3f6a7a', '#264752', '#e8c453', glove='#27323a')
    prop(P, 'trident', '#d9a441', '#8a5a24', '#fff0b8', '#6b4a2a')
    face(P, iris='#c9922a', brow='#27323a', mouth='#8a6a4a')
    hair(P, 'short', '#5a6a72', '#3a464c', '#90a4ac')
    hat(P, 'bull_horns', '#e8c453', '#8a5a24')
    P.save(os.path.join(OUT_DIR, 'CAPRICORN.png'))


def draw_aquarius(P):
    cape(P, '#c95a20', '#8a3810', 53, '#ffe066')
    legs(P, '#2c5a7a', '#1a3c54', '#4fb8e0', '#bfeeff', 'tall')
    body(P, '#3f9ed6', '#226c9c', '#9fe0ff', '#ffe066', '#274a5c', '#ffe066', 'coat')
    P.rect(25, 38, 30, 44, '#ffe066')
    armL(P, '#3f9ed6', '#226c9c', '#ffe066', glove='#274a5c')
    armR(P, '#3f9ed6', '#226c9c', '#ffe066', glove='#274a5c')
    prop(P, 'bottle', '#7fd8ff', '#3f9ed6', '#ffffff', '#bfeeff')
    face(P, iris='#3f9ed6', brow='#2c5a7a')
    hair(P, 'swept', '#e86a2a', '#a8401a', '#ffb05a')
    hat(P, 'headband', '#ffe066')
    P.save(os.path.join(OUT_DIR, 'AQUARIUS.png'))


def draw_pisces(P):
    cape(P, '#5a4fc0', '#382c8a', 54, '#ff9cd8')
    legs(P, '#3a3478', '#221e52', '#6a5ad0', '#b8a8ff', 'robe')
    body(P, '#7f6ae0', '#4f3ea8', '#c0b0ff', '#ff9cd8', '#3a3478', '#ffd0ec', 'robe')
    armL(P, '#7f6ae0', '#4f3ea8', '#ff9cd8', glove='#4f3ea8')
    armR(P, '#7f6ae0', '#4f3ea8', '#ff9cd8', glove='#4f3ea8')
    prop(P, 'fish_pair', '#5fe0e8', '#ff8fd0', '#fff0d8', '#7a6ae0')
    face(P, iris='#7f6ae0', brow='#4f3ea8', lash=True, blush='#ffb8e0')
    hair(P, 'long', '#5fd0e0', '#329ab0', '#b0f5ff')
    hat(P, 'tiara', '#ffd447', '#ff9cd8')
    P.save(os.path.join(OUT_DIR, 'PISCES.png'))


def draw_pride(P):
    cape(P, '#e8e0ff', '#b8a8e0', 54, '#ffd447')
    legs(P, '#4a4060', '#2e2840', '#e8d8a0', '#fffbe0', 'tall')
    body(P, '#f6f0ff', '#c0b0e8', '#ffffff', '#ffd447', '#6a5a8a', '#ffd447', 'armor')
    armL(P, '#f6f0ff', '#c0b0e8', '#ffd447', glove='#8a7ab0')
    armR(P, '#f6f0ff', '#c0b0e8', '#ffd447', glove='#8a7ab0')
    prop(P, 'sword', '#ffe066', '#ffffff', '#7f6ae0', '#5a4a80')
    face(P, iris='#9a6ae8', brow='#6a5a8a', lash=True, mouth='#b06a8a')
    hair(P, 'long', '#f0e8ff', '#b8a8e8', '#ffffff')
    hat(P, 'crown', '#ffd447', '#ff6a8a', '#ff9cd8')
    P.save(os.path.join(OUT_DIR, 'PRIDE.png'))


def draw_envy(P):
    cape(P, '#2a5a3a', '#17381f', 53, '#9fe066')
    legs(P, '#24402c', '#142618', '#3f7a44', '#9fe066', 'pants')
    body(P, '#3f9a4a', '#256a2e', '#8fe060', '#c9f06a', '#1e3320', '#d9ff66', 'coat')
    armL(P, '#3f9a4a', '#256a2e', '#c9f06a', glove='#1e3320')
    armR(P, '#3f9a4a', '#256a2e', '#c9f06a', glove='#1e3320')
    prop(P, 'snake_dagger', '#c9f06a', '#3f9a4a', '#e8e4d0', '#256a2e')
    face(P, iris='#6ac84a', brow='#1e3320', mouth='#4a7a3a')
    hair(P, 'pleased' if False else 'spiky', '#254a2c', '#122a16', '#5a9a4a')
    P.rect(25, 17, 41, 18, '#c9f06a')
    P.save(os.path.join(OUT_DIR, 'ENVY.png'))


def draw_wrath(P):
    cape(P, '#7a1414', '#4a0808', 54, '#ffb020')
    legs(P, '#3a1818', '#220c0c', '#7a1e1e', '#e05a3a', 'greaves', '#ffb020')
    body(P, '#b82626', '#7a1212', '#f05a3a', '#ffb020', '#2a1414', '#ffb020', 'armor')
    armL(P, '#b82626', '#7a1212', '#ffb020', glove='#3a1818')
    armR(P, '#b82626', '#7a1212', '#ffb020', glove='#3a1818')
    prop(P, 'axe', '#e0502a', '#a82a14', '#ffd080', '#5a2e1a')
    face(P, eye='#3a0c0c', iris='#ffb020', brow='#2a1414', mouth='#7a1a1a')
    hair(P, 'spiky', '#2a1414', '#140808', '#5a2e24')
    hat(P, 'bull_horns', '#e0c0a0', '#7a1414')
    P.rect(25, 30, 28, 31, '#ffb020')
    P.save(os.path.join(OUT_DIR, 'WRATH.png'))


def draw_sloth(P):
    cape(P, '#6a6480', '#454058', 54, '#c8c0e0')
    legs(P, '#4a4658', '#2e2a3a', '#8a80a8', '#d0c8e8', 'robe')
    body(P, '#9a92b8', '#666080', '#c8c0e8', '#a8d8c8', '#4a4658', '#a8d8c8', 'robe')
    armL(P, '#9a92b8', '#666080', '#a8d8c8', glove='#666080')
    armR(P, '#9a92b8', '#666080', '#a8d8c8', glove='#666080')
    prop(P, 'pillow', '#e8e0f8', '#b8a8e0', '#ffffff', '#8a80a8')
    face(P, iris='#8a80a8', brow='#4a4658', lash=True, mouth='#8a7a8a')
    hair(P, 'short', '#7a7090', '#4e4660', '#a89ec0')
    hat(P, 'sleepcap', '#9a92b8', '#e8e0f8', '#ffd447')
    P.rect(26, 25, 29, 26, '#4a4658')  # 眯眯眼
    P.rect(34, 25, 37, 26, '#4a4658')
    P.save(os.path.join(OUT_DIR, 'SLOTH.png'))


def draw_greed(P):
    cape(P, '#1e4a3a', '#123024', 54, '#ffd447')
    legs(P, '#2c3a30', '#1a241c', '#a87a20', '#ffe066', 'tall')
    body(P, '#2f6b4f', '#1c4632', '#6fb892', '#ffd447', '#1c2a22', '#ffe066', 'coat')
    armL(P, '#2f6b4f', '#1c4632', '#ffd447', glove='#1c2a22')
    armR(P, '#2f6b4f', '#1c4632', '#ffd447', glove='#1c2a22')
    prop(P, 'coins', '#ffd447', '#a87a20', '#fff5b8', '#6b4226')
    face(P, iris='#d9a020', brow='#1c2a22', mouth='#6b5a3a')
    hair(P, 'swept', '#2a2018', '#140e0a', '#5a4630')
    hat(P, 'tophat' if False else 'goggles', '#ffd447', '#ffd447', '#ffffff')
    P.save(os.path.join(OUT_DIR, 'GREED.png'))


def draw_gluttony(P):
    cape(P, '#8a3a14', '#55200a', 53, '#ffe066')
    legs(P, '#4a2e1a', '#2c1a0c', '#d97a2a', '#ffd080', 'pants')
    body(P, '#e07a2a', '#a04e12', '#ffb860', '#fff0d0', '#4a2e1a', '#ffe066', 'coat')
    P.rect(25, 38, 38, 48, '#fff0d0')
    P.rect(27, 40, 36, 46, '#e0503a')
    armL(P, '#e07a2a', '#a04e12', '#fff0d0', glove='#4a2e1a')
    armR(P, '#e07a2a', '#a04e12', '#fff0d0', glove='#4a2e1a')
    prop(P, 'fork', '#e0e0e8', '#d9602a', '#fff0c0', '#6b4226')
    face(P, iris='#d9602a', brow='#4a2e1a', blush='#ffb090', mouth='#b04a3a')
    hair(P, 'messy', '#7a4a24', '#4e2c10', '#b87a44')
    hat(P, 'cap', '#e0503a', '#a83424', '#fff0c0')
    P.save(os.path.join(OUT_DIR, 'GLUTTONY.png'))


def draw_lust(P):
    cape(P, '#7a2a6a', '#4c1644', 54, '#ff9cd8')
    legs(P, '#4a2850', '#2c1432', '#c94a8a', '#ffc0e0', 'tall')
    body(P, '#c94a8a', '#8a2660', '#ff9cd8', '#ffe066', '#3a1c40', '#ffe066', 'dress')
    armL(P, '#c94a8a', '#8a2660', '#ffe066', glove='#ffe066')
    armR(P, '#c94a8a', '#8a2660', '#ffe066', glove='#ffe066')
    prop(P, 'heart_fan', '#ff5fa2', '#c94a8a', '#fff0f8', '#ffe066')
    face(P, iris='#e0509a', brow='#5a2450', lash=True, blush='#ffb0d0', mouth='#d93a6a')
    hair(P, 'long', '#6a2a6a', '#42143e', '#b05ac0')
    hat(P, 'tiara', '#ffe066', '#ff5fa2')
    P.save(os.path.join(OUT_DIR, 'LUST.png'))


DRAWERS = {
    'INTJ': draw_intj, 'INTP': draw_intp, 'ENTJ': draw_entj, 'ENTP': draw_entp,
    'INFJ': draw_infj, 'INFP': draw_infp, 'ENFJ': draw_enfj, 'ENFP': draw_enfp,
    'ISTJ': draw_istj, 'ISFJ': draw_isfj, 'ESTJ': draw_estj, 'ESFJ': draw_esfj,
    'ISTP': draw_istp, 'ISFP': draw_isfp, 'ESTP': draw_estp, 'ESFP': draw_esfp,
    'ARIES': draw_aries, 'TAURUS': draw_taurus, 'GEMINI': draw_gemini, 'CANCER': draw_cancer,
    'LEO': draw_leo, 'VIRGO': draw_virgo, 'LIBRA': draw_libra, 'SCORPIO': draw_scorpio,
    'SAGITTARIUS': draw_sagittarius, 'CAPRICORN': draw_capricorn, 'AQUARIUS': draw_aquarius,
    'PISCES': draw_pisces, 'PRIDE': draw_pride, 'ENVY': draw_envy, 'WRATH': draw_wrath,
    'SLOTH': draw_sloth, 'GREED': draw_greed, 'GLUTTONY': draw_gluttony, 'LUST': draw_lust,
}


def main():
    for code in CODES:
        DRAWERS[code](Pix())
    print('redrew', len(CODES), 'base sprites ->', OUT_DIR)


if __name__ == '__main__':
    main()