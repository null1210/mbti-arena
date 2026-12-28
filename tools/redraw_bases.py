# -*- coding: utf-8 -*-
"""统一重绘 35 张角色立绘 v2：80x80 RGBA、原生朝右、共享关节锚点 + 统一 CFG。

v2 画风：3 头身 Q 版像素立绘 —— 大而亮的动漫眼、层次分明的发型（刘海/鬓发/双马尾/呆毛）、
高饱和平涂服装（领口/翻领/腰带/裙褶/披肩）、清晰的手持道具，纯色块无渐变无排线。
部件严格落在互不重叠的 CFG 矩形内：head [14,1)-[50,33)、armL [11,35)-[22,54)、armR [42,14)-[79,74)、
legL [18,56)-[29,74)、legR [30,56)-[40,74)，其余归 torso；外描边 #1a1412。
"""
import math
import os
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT_DIR = os.path.join(ROOT, 'assets', 'characters')
os.makedirs(OUT_DIR, exist_ok=True)

OUTLINE = '#1a1412'
WHITE = '#fffaf2'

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
    shL=(19, 39), shR=(46, 39),
    handL=(18, 50), handR=(50, 50),
    hipL=(24, 58), hipR=(34, 58),
    neck=(33, 32),
)


def mix(a, b, t):
    a = a.lstrip('#')
    b = b.lstrip('#')
    return '#%02x%02x%02x' % tuple(
        int(round(int(a[i:i + 2], 16) * (1 - t) + int(b[i:i + 2], 16) * t)) for i in (0, 2, 4))


class Pix:
    def __init__(self):
        self.c = {}

    def p(self, x, y, col):
        x, y = int(round(x)), int(round(y))
        if 0 <= x < 80 and 0 <= y < 80:
            self.c[(x, y)] = col

    def rect(self, x0, y0, x1, y1, col):
        if x1 < x0:
            x0, x1 = x1, x0
        if y1 < y0:
            y0, y1 = y1, y0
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
                if ((x - cx) / max(0.5, rx)) ** 2 + ((y - cy) / max(0.5, ry)) ** 2 <= 1.05:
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
        poly = []
        for k in range(pts * 2):
            rr = r1 if k % 2 == 0 else r2
            a = math.radians(rot + k * 180.0 / pts)
            poly.append((cx + math.cos(a) * rr, cy + math.sin(a) * rr))
        self.poly(poly, col)

    def stamp(self, x, y, rows, cmap):
        for dy, row in enumerate(rows):
            for dx, ch in enumerate(row):
                if ch in cmap:
                    self.p(x + dx, y + dy, cmap[ch])

    def erase(self, x, y):
        self.c.pop((int(round(x)), int(round(y))), None)

    def erase_rect(self, x0, y0, x1, y1):
        for y in range(int(y0), int(y1) + 1):
            for x in range(int(x0), int(x1) + 1):
                self.c.pop((x, y), None)

    def erase_disc(self, cx, cy, r):
        for dy in range(-int(r) - 1, int(r) + 2):
            for dx in range(-int(r) - 1, int(r) + 2):
                if dx * dx + dy * dy <= r * r + r * 0.6:
                    self.c.pop((int(round(cx)) + dx, int(round(cy)) + dy), None)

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


# ================= 脸部与眼睛 =================

EYE_NEAR = [
    " ##### ",
    "#Wiiii#",
    "#WSiPI#",
    "#WIPPI#",
    "#WIIHH#",
    " #IHH# ",
    "  ###  ",
]
EYE_FAR = [
    " ### ",
    "#Wii#",
    "#SPI#",
    "#IPH#",
    " #HH# ",
    "  ##  ",
]


def eye(P, x, y, iris, size='near', lash=False):
    cmap = {
        '#': OUTLINE, 'W': WHITE, 'S': WHITE,
        'i': mix(iris, OUTLINE, 0.42), 'I': iris,
        'P': mix(iris, OUTLINE, 0.70), 'H': mix(iris, WHITE, 0.45),
    }
    P.stamp(x, y, EYE_NEAR if size == 'near' else EYE_FAR, cmap)
    if lash:
        if size == 'near':
            P.p(x - 1, y + 1, OUTLINE); P.p(x - 2, y + 1, OUTLINE); P.p(x - 2, y + 2, OUTLINE)
        else:
            P.p(x - 1, y + 1, OUTLINE)


def face_base(P, skin, sh):
    P.ellipse(35, 19, 13, 11, skin)      # x22..48, y8..30
    P.ellipse(38, 22, 10, 8, skin)       # cheek fill
    P.ellipse(35, 25, 8, 5, skin)        # jaw / chin rounding
    # ear (back-left side)
    P.ellipse(22, 21, 2, 3, skin)
    P.rect(22, 22, 22, 24, sh)
    # gentle jaw shade
    P.rect(25, 28, 28, 29, sh)
    P.p(29, 30, sh)
    P.rect(23, 25, 23, 28, sh)


def face_features(P, skin_sh, iris, brow, mouth='#a2464c', blush=None,
                  lash=False, expr='calm', sleepy=False, open_mouth=False):
    if sleepy:
        P.rect(29, 17, 32, 18, OUTLINE)
        P.p(28, 17, OUTLINE); P.p(33, 18, OUTLINE)
        P.rect(38, 17, 42, 18, OUTLINE)
        P.p(37, 17, OUTLINE); P.p(43, 18, OUTLINE)
    else:
        eye(P, 28, 14, iris, 'far')
        eye(P, 37, 13, iris, 'near', lash=lash)
    # brows
    if expr == 'firm':
        P.rect(28, 11, 29, 11, brow); P.p(30, 12, brow); P.rect(31, 12, 32, 12, brow)
        P.rect(37, 12, 39, 12, brow); P.p(40, 11, brow); P.rect(41, 11, 42, 11, brow); P.p(43, 11, brow)
    elif expr == 'happy':
        P.p(28, 12, brow); P.rect(29, 11, 31, 11, brow); P.p(32, 12, brow)
        P.p(37, 11, brow); P.rect(38, 10, 41, 10, brow); P.p(42, 11, brow)
    elif expr == 'sly':
        P.rect(28, 12, 32, 12, brow)
        P.p(37, 11, brow); P.rect(38, 10, 42, 10, brow)
    elif expr == 'angry':
        P.p(28, 10, brow); P.rect(29, 11, 30, 11, brow); P.p(31, 12, brow); P.p(32, 12, brow)
        P.p(37, 12, brow); P.p(38, 12, brow); P.rect(39, 11, 40, 11, brow); P.p(41, 10, brow); P.p(42, 10, brow)
    else:  # calm / gentle
        P.rect(28, 12, 32, 12, brow)
        P.rect(37, 11, 43, 11, brow)
    # nose
    P.p(47, 20, skin_sh); P.p(46, 21, skin_sh)
    # mouth (centre ~ x41)
    if open_mouth:
        P.rect(40, 23, 42, 24, mouth)
        P.p(41, 24, '#ff9aa0')
    elif expr == 'sly':
        P.p(39, 24, mouth); P.rect(40, 23, 42, 23, mouth)
    elif expr == 'firm':
        P.rect(40, 23, 42, 23, mouth)
    else:
        P.p(40, 23, mouth); P.p(41, 24, mouth); P.p(42, 23, mouth)
    if blush:
        P.rect(24, 21, 26, 22, blush)
        P.rect(44, 21, 46, 22, blush)


# ================= 发型 =================

def hair_back(P, style, main, dk, hi):
    if style in ('long', 'long_wavy'):
        P.poly([(17, 11), (24, 11), (24, 31), (21, 32), (16, 31), (15, 24), (16, 16)], main)
        P.poly([(15, 19), (18, 19), (18, 31), (16, 32), (14, 29), (14, 23)], dk)
        if style == 'long_wavy':
            P.poly([(15, 25), (19, 26), (18, 32), (15, 32)], main)
            P.rect(15, 27, 16, 31, dk)
        P.rect(19, 14, 20, 26, hi)
    elif style == 'bob':
        P.poly([(16, 11), (24, 11), (24, 25), (22, 29), (18, 30), (15, 26), (15, 18)], main)
        P.poly([(15, 19), (18, 19), (18, 28), (16, 29), (14, 26), (14, 21)], dk)
    elif style == 'twin':
        P.poly([(16, 11), (24, 11), (24, 27), (21, 31), (16, 29)], main)
        # left tail
        P.poly([(18, 10), (14, 14), (13, 22), (14, 30), (17, 32), (21, 29), (21, 20), (22, 13)], main)
        P.poly([(14, 17), (16, 16), (16, 28), (15, 31), (13, 26)], dk)
        P.rect(17, 14, 18, 20, hi)
        # right tail
        P.poly([(43, 11), (47, 13), (48, 22), (47, 29), (45, 32), (42, 29), (43, 20)], main)
        P.poly([(46, 18), (47, 18), (47, 27), (45, 31), (44, 29)], dk)
        P.rect(44, 14, 45, 20, hi)
    elif style == 'ponytail':
        P.poly([(19, 8), (16, 10), (14, 17), (14, 25), (16, 31), (19, 32), (22, 29), (22, 22), (24, 15), (24, 10)], main)
        P.poly([(15, 18), (18, 17), (18, 28), (16, 31), (14, 25)], dk)
        P.rect(18, 11, 19, 19, hi)
        P.rect(16, 13, 16, 22, hi)
    else:
        # short nape
        P.poly([(17, 12), (24, 12), (24, 25), (20, 27), (17, 23)], main)
        P.rect(17, 17, 18, 23, dk)


ZIGS = {
    'hero': [(22, 13), (24, 7), (26, 12), (28, 6), (31, 12), (33, 7), (35, 12), (38, 6), (41, 12), (43, 7), (45, 11), (47, 13)],
    'neat': [(22, 13), (25, 11), (30, 10), (35, 10), (40, 11), (44, 12), (47, 13)],
    'center': [(22, 13), (24, 11), (27, 13), (30, 10), (33, 9), (36, 10), (39, 13), (42, 11), (45, 13), (47, 13)],
    'sweep': [(22, 13), (25, 11), (29, 12), (33, 10), (37, 12), (41, 14), (45, 12), (47, 14)],
    'tousle': [(22, 13), (24, 7), (26, 12), (28, 8), (30, 13), (32, 7), (35, 12), (37, 6), (40, 12), (42, 8), (44, 13), (47, 12)],
}


def face_base(P, skin, sh):
    P.ellipse(35, 19, 13, 11, skin)      # x22..48, y8..30
    P.ellipse(38, 22, 10, 8, skin)       # cheek fill
    P.ellipse(35, 25, 8, 5, skin)        # jaw / chin rounding
    # ear (back-left side)
    P.ellipse(22, 21, 2, 3, skin)
    P.rect(22, 22, 22, 24, sh)
    # gentle jaw shade
    P.rect(25, 28, 28, 29, sh)
    P.p(29, 30, sh)
    P.rect(23, 25, 23, 28, sh)


def face_features(P, skin_sh, iris, brow, mouth='#a2464c', blush=None,
                  lash=False, expr='calm', sleepy=False, open_mouth=False):
    if sleepy:
        P.rect(29, 17, 32, 18, OUTLINE)
        P.p(28, 17, OUTLINE); P.p(33, 18, OUTLINE)
        P.rect(38, 17, 42, 18, OUTLINE)
        P.p(37, 17, OUTLINE); P.p(43, 18, OUTLINE)
    else:
        eye(P, 28, 14, iris, 'far')
        eye(P, 37, 13, iris, 'near', lash=lash)
    # brows
    if expr == 'firm':
        P.rect(28, 11, 29, 11, brow); P.p(30, 12, brow); P.rect(31, 12, 32, 12, brow)
        P.rect(37, 12, 39, 12, brow); P.p(40, 11, brow); P.rect(41, 11, 42, 11, brow); P.p(43, 11, brow)
    elif expr == 'happy':
        P.p(28, 12, brow); P.rect(29, 11, 31, 11, brow); P.p(32, 12, brow)
        P.p(37, 11, brow); P.rect(38, 10, 41, 10, brow); P.p(42, 11, brow)
    elif expr == 'sly':
        P.rect(28, 12, 32, 12, brow)
        P.p(37, 11, brow); P.rect(38, 10, 42, 10, brow)
    elif expr == 'angry':
        P.p(28, 10, brow); P.rect(29, 11, 30, 11, brow); P.p(31, 12, brow); P.p(32, 12, brow)
        P.p(37, 12, brow); P.p(38, 12, brow); P.rect(39, 11, 40, 11, brow); P.p(41, 10, brow); P.p(42, 10, brow)
    else:  # calm / gentle
        P.rect(28, 12, 32, 12, brow)
        P.rect(37, 11, 43, 11, brow)
    # nose
    P.p(47, 20, skin_sh); P.p(46, 21, skin_sh)
    # mouth (centre ~ x41)
    if open_mouth:
        P.rect(40, 23, 42, 24, mouth)
        P.p(41, 24, '#ff9aa0')
    elif expr == 'sly':
        P.p(39, 24, mouth); P.rect(40, 23, 42, 23, mouth)
    elif expr == 'firm':
        P.rect(40, 23, 42, 23, mouth)
    else:
        P.p(40, 23, mouth); P.p(41, 24, mouth); P.p(42, 23, mouth)
    if blush:
        P.rect(24, 21, 26, 22, blush)
        P.rect(44, 21, 46, 22, blush)


# ================= 发型 =================

def hair_back(P, style, main, dk, hi):
    if style in ('long', 'long_wavy'):
        P.poly([(17, 11), (24, 11), (24, 31), (21, 32), (16, 31), (15, 24), (16, 16)], main)
        P.poly([(15, 19), (18, 19), (18, 31), (16, 32), (14, 29), (14, 23)], dk)
        if style == 'long_wavy':
            P.poly([(15, 25), (19, 26), (18, 32), (15, 32)], main)
            P.rect(15, 27, 16, 31, dk)
        P.rect(19, 14, 20, 26, hi)
    elif style == 'bob':
        P.poly([(16, 11), (24, 11), (24, 25), (22, 29), (18, 30), (15, 26), (15, 18)], main)
        P.poly([(15, 19), (18, 19), (18, 28), (16, 29), (14, 26), (14, 21)], dk)
    elif style == 'twin':
        P.poly([(16, 11), (24, 11), (24, 27), (21, 31), (16, 29)], main)
        # left tail
        P.poly([(18, 10), (14, 14), (13, 22), (14, 30), (17, 32), (21, 29), (21, 20), (22, 13)], main)
        P.poly([(14, 17), (16, 16), (16, 28), (15, 31), (13, 26)], dk)
        P.rect(17, 14, 18, 20, hi)
        # right tail
        P.poly([(43, 11), (47, 13), (48, 22), (47, 29), (45, 32), (42, 29), (43, 20)], main)
        P.poly([(46, 18), (47, 18), (47, 27), (45, 31), (44, 29)], dk)
        P.rect(44, 14, 45, 20, hi)
    elif style == 'ponytail':
        P.poly([(19, 8), (16, 10), (14, 17), (14, 25), (16, 31), (19, 32), (22, 29), (22, 22), (24, 15), (24, 10)], main)
        P.poly([(15, 18), (18, 17), (18, 28), (16, 31), (14, 25)], dk)
        P.rect(18, 11, 19, 19, hi)
        P.rect(16, 13, 16, 22, hi)
    else:
        # short nape
        P.poly([(17, 12), (24, 12), (24, 25), (20, 27), (17, 23)], main)
        P.rect(17, 17, 18, 23, dk)


ZIGS = {
    'hero': [(22, 14), (24, 8), (26, 13), (28, 6), (31, 13), (33, 8), (35, 13), (38, 6), (41, 13), (43, 8), (45, 12), (47, 14)],
    'neat': [(22, 14), (24, 10), (29, 9), (35, 9), (40, 10), (44, 12), (47, 14)],
    'center': [(22, 14), (24, 11), (27, 14), (30, 9), (33, 8), (36, 9), (39, 14), (42, 11), (45, 13), (47, 14)],
    'sweep': [(22, 13), (24, 8), (28, 7), (33, 9), (37, 12), (41, 14), (45, 12), (47, 14)],
    'tousle': [(22, 14), (24, 8), (26, 13), (28, 9), (30, 14), (32, 8), (35, 13), (37, 7), (40, 13), (42, 9), (44, 14), (47, 13)],
}


def hair_front(P, style, main, dk, hi, skin, ribbon=None):
    if style == 'spiky':
        for pts in [[(19, 8), (15, 2), (24, 6)], [(25, 5), (27, 2), (32, 5)],
                    [(35, 5), (39, 2), (42, 6)], [(43, 7), (48, 3), (46, 11)],
                    [(17, 14), (14, 9), (21, 11)]]:
            P.poly(pts, main)
        P.ellipse(33, 9, 15, 7, main)
        P.rect(21, 8, 24, 9, dk)
        P.rect(34, 7, 37, 8, dk)
    elif style == 'curly':
        for cx, cy, r in [(21, 7, 5), (29, 4, 5), (38, 4, 5), (46, 8, 4), (18, 13, 4), (47, 13, 4)]:
            P.disc(cx, cy, r, main)
        P.ellipse(33, 10, 14, 6, main)
        P.disc(22, 5, 2, hi); P.disc(30, 3, 2, hi); P.disc(40, 4, 2, hi)
        P.rect(18, 11, 20, 13, dk)
        P.rect(45, 11, 47, 13, dk)
    elif style == 'messy':
        for pts in [[(19, 8), (16, 3), (23, 6)], [(27, 5), (31, 2), (34, 5)],
                    [(37, 5), (43, 3), (41, 8)], [(19, 13), (15, 11), (20, 11)]]:
            P.poly(pts, main)
        P.ellipse(33, 9, 15, 7, main)
    elif style == 'swept':
        P.poly([(18, 10), (22, 5), (31, 2), (41, 3), (48, 7), (48, 12), (40, 9), (30, 9), (22, 11), (19, 14)], main)
        P.poly([(24, 5), (33, 3), (42, 5), (34, 5), (26, 7)], hi)
        P.poly([(19, 12), (25, 9), (23, 14), (19, 17)], main)
    else:
        P.ellipse(33, 9, 15, 7, main)

    # 顶部高光条 / 背光暗部
    if style in ('long', 'long_wavy', 'bob', 'twin', 'ponytail', 'undercut', 'short_neat', 'bun'):
        P.rect(24, 5, 32, 5, hi)
        P.rect(25, 4, 29, 4, hi)
    if style not in ('spiky', 'curly', 'messy', 'swept'):
        P.rect(18, 10, 20, 15, dk)

    # 刘海：用肤色在发盖下缘切出锯齿发际线
    zig_name = {'spiky': 'hero', 'messy': 'tousle', 'swept': 'sweep', 'short_neat': 'neat', 'undercut': 'sweep',
                'curly': 'tousle'}.get(style, 'center')
    zig = ZIGS[zig_name]
    P.poly(list(zig) + [(47, 17), (22, 17)], skin)

    # 鬓发（左后侧大束 + 右前侧小束）
    P.poly([(16, 9), (22, 10), (22, 22), (20, 27), (16, 24)], main)
    P.rect(16, 13, 17, 22, dk)
    P.p(20, 11, hi)
    if style in ('long', 'long_wavy', 'bob', 'twin', 'ponytail'):
        P.poly([(45, 10), (48, 11), (48, 23), (46, 27), (44, 21)], main)
        P.rect(47, 14, 47, 22, dk)
    else:
        P.poly([(45, 10), (48, 11), (48, 18), (46, 21), (44, 16)], main)

    if style == 'twin':
        # 右侧垂尾（脸颊外侧下方，避免盖脸）
        P.poly([(44, 21), (48, 22), (48, 29), (46, 32), (42, 30), (43, 25)], main)
        P.rect(46, 24, 47, 29, dk)

    if style == 'bun':
        P.disc(23, 6, 4, main)
        P.disc(22, 5, 1, hi)
        P.rect(21, 8, 24, 8, dk)

    if ribbon:
        rd = mix(ribbon, OUTLINE, 0.35)
        if style == 'twin':
            for bx in (18, 45):
                P.rect(bx - 1, 11, bx + 2, 12, ribbon)
                P.p(bx - 2, 10, ribbon); P.p(bx + 3, 10, ribbon)
                P.p(bx, 13, rd)
        elif style == 'ponytail':
            P.rect(18, 8, 21, 9, ribbon)
            P.p(17, 7, ribbon); P.p(22, 7, ribbon)
            P.p(19, 9, rd)


# ================= 帽子 / 头饰 =================

def hat(P, kind, c1='#ffd447', c2=None, c3=None):
    c2 = c2 or mix(c1, OUTLINE, 0.35)
    c3 = c3 or WHITE
    if kind == 'crown':
        P.rect(24, 7, 42, 10, c1)
        P.poly([(24, 7), (26, 2), (29, 7)], c1)
        P.poly([(29, 7), (33, 2), (37, 7)], c1)
        P.poly([(37, 7), (40, 2), (42, 7)], c1)
        P.rect(24, 10, 42, 10, c2)
        P.p(26, 9, c3); P.p(33, 9, c3); P.p(40, 9, c3)
    elif kind == 'sun_crown':
        P.rect(23, 8, 43, 11, c1)
        for tx in (23, 28, 33, 38, 42):
            P.poly([(tx, 8), (tx + 1, 3), (tx + 2, 8)], c1)
        P.rect(23, 10, 43, 11, c2)
        P.p(27, 9, c3); P.p(33, 9, c3); P.p(39, 9, c3)
    elif kind == 'tiara':
        P.rect(26, 9, 41, 10, c1)
        P.poly([(31, 4), (34, 9), (28, 9)], c1)
        P.p(26, 9, c3); P.p(41, 9, c3); P.p(33, 7, c3)
    elif kind == 'laurel':
        for (x, y) in [(20, 10), (22, 7), (25, 5), (29, 4), (34, 3), (39, 4), (43, 5), (46, 8)]:
            P.disc(x, y, 2, c1)
            P.p(x, y, c3)
    elif kind == 'ram_horns':
        P.poly([(19, 8), (15, 8), (13, 12), (15, 16), (19, 16), (17, 13), (16, 11)], c1)
        P.poly([(45, 8), (48, 8), (48, 12), (46, 15), (43, 14), (44, 11)], c1)
        P.p(15, 11, c2); P.p(46, 11, c2); P.p(17, 14, c2); P.p(44, 13, c2)
    elif kind == 'bull_horns':
        P.poly([(20, 10), (15, 7), (14, 4), (17, 6), (22, 8)], c1)
        P.poly([(44, 10), (48, 7), (48, 4), (45, 6), (41, 8)], c1)
        P.p(16, 6, c2); P.p(46, 6, c2)
        P.rect(30, 6, 36, 7, c2)
    elif kind == 'goat_horns':
        P.poly([(20, 9), (15, 6), (14, 2), (18, 5), (22, 7)], c1)
        P.poly([(44, 9), (48, 6), (48, 2), (45, 5), (41, 7)], c1)
        P.p(16, 4, c2); P.p(46, 4, c2)
    elif kind == 'demon_horns':
        P.poly([(20, 9), (16, 5), (15, 2), (18, 5), (23, 8)], c1)
        P.poly([(44, 9), (48, 5), (48, 2), (46, 5), (41, 8)], c1)
        P.p(17, 4, c2); P.p(46, 4, c2)
    elif kind == 'chef_hat':
        P.disc(26, 5, 5, c1); P.disc(34, 3, 6, c1); P.disc(41, 5, 5, c1)
        P.rect(23, 7, 44, 10, c1)
        P.rect(23, 9, 44, 10, c2)
        P.rect(27, 3, 31, 4, c3)
    elif kind == 'cap':
        P.ellipse(32, 8, 14, 6, c1)
        P.rect(21, 9, 43, 11, c1)
        P.rect(40, 10, 47, 12, c2)
        P.rect(31, 5, 34, 7, c3)
    elif kind == 'beret':
        P.ellipse(30, 7, 14, 6, c1)
        P.rect(20, 10, 44, 11, c2)
        P.p(40, 2, c2)
        P.rect(25, 4, 33, 4, c3)
    elif kind == 'goggles':
        P.rect(20, 9, 45, 10, c1)
        P.disc(29, 9, 4, c1); P.disc(39, 9, 4, c1)
        P.disc(29, 9, 2, c2); P.disc(39, 9, 2, c2)
        P.p(28, 8, c3); P.p(38, 8, c3)
    elif kind == 'headband':
        P.rect(21, 10, 45, 11, c1)
        P.poly([(21, 11), (15, 14), (16, 17), (22, 13)], c1)
        P.rect(28, 10, 38, 10, c3)
    elif kind == 'sleepcap':
        P.poly([(21, 10), (30, 3), (40, 4), (47, 13), (45, 20), (40, 13)], c1)
        P.rect(21, 10, 45, 12, c2)
        P.disc(46, 21, 2, c3)
        P.star(31, 8, 2, 1, c3)
    elif kind == 'flowers':
        for (fx, fy, fc) in [(21, 9, c1), (43, 8, c2 or c1), (25, 5, c2 or c1)]:
            P.disc(fx, fy, 2, fc); P.p(fx, fy, c3)
        P.p(19, 12, '#4fae62'); P.p(45, 11, '#4fae62')
    elif kind == 'star_halo':
        P.rect(27, 2, 39, 2, c1); P.rect(27, 3, 39, 3, c1)
        P.p(25, 3, c1); P.p(25, 4, c1); P.p(41, 3, c1); P.p(41, 4, c1)
        P.p(29, 2, c3); P.p(33, 2, c3); P.p(37, 2, c3)
    elif kind == 'glasses':
        P.rect(27, 18, 32, 18, c1); P.rect(27, 24, 32, 24, c1)
        P.rect(27, 18, 27, 24, c1); P.rect(32, 18, 32, 24, c1)
        P.rect(35, 17, 41, 17, c1); P.rect(35, 24, 41, 24, c1)
        P.rect(35, 17, 35, 24, c1); P.rect(41, 17, 41, 24, c1)
        P.rect(33, 19, 34, 19, c1)


# ================= 披风 / 身体 / 四肢 =================

def back_cape(P, main, sh, trim=None, length=54):
    """身后的披风/披肩，x 控制在 <=10 或肩顶 y33..34，避免撞进 armL 掩码。"""
    P.poly([(22, 33), (10, 35), (6, 42), (5, length + 2), (9, length), (12, length + 4), (10, length - 4), (13, 40), (22, 34)], main)
    P.poly([(8, 37), (10, 36), (9, length - 2), (6, length + 1)], sh)
    if trim:
        P.poly([(5, length + 2), (9, length), (12, length + 4), (9, length + 1)], trim)


def back_scarf(P, main, sh, length=52):
    P.poly([(22, 34), (10, 36), (6, 40), (7, 45), (11, 43), (9, length - 4), (13, length + 2), (12, 42), (22, 36)], main)
    P.poly([(8, 38), (10, 37), (11, 42), (8, 44)], sh)


def legs(P, kind, pants, boot, psh=None, boot_hi=None, trim=None, sock=None, skin=None):
    psh = psh or mix(pants, OUTLINE, 0.30)
    boot_hi = boot_hi or mix(boot, WHITE, 0.35)

    def rrect(x0, y0, x1, y1, col, sh=None):
        P.rect(x0 + 1, y0, x1 - 1, y1, col)
        P.rect(x0, y0 + 1, x1, y1 - 1, col)
        if sh:
            P.rect(x0 + 1, y0 + 1, x0 + 1, y1 - 1, sh)

    def boot_at(x0, x1, y0, y1=72):
        P.rect(x0 + 1, y0, x1 - 1, y0, boot)
        P.rect(x0, y0 + 1, x1, y1 - 2, boot)
        P.rect(x0, y1 - 1, x1 + 1, y1, boot)
        P.rect(x0, y1, x1 + 1, y1, psh)
        P.rect(x0 + 1, y0, x1 - 1, y0, boot_hi)
        P.p(x1, y0 + 2, boot_hi)

    if kind == 'robe':
        rrect(19, 56, 38, 66, pants, psh)
        if trim:
            P.rect(20, 64, 37, 66, trim)
            P.rect(19, 64, 20, 66, mix(trim, OUTLINE, 0.3))
        boot_at(20, 26, 67)
        boot_at(31, 37, 67)
    elif kind == 'skirt':
        sc = sock or skin or pants
        scsh = mix(sc, OUTLINE, 0.22)
        rrect(21, 56, 26, 63, sc, scsh)
        rrect(32, 56, 37, 63, sc, scsh)
        boot_at(20, 27, 64)
        boot_at(31, 38, 64)
        if trim:
            P.rect(21, 64, 26, 64, trim)
            P.rect(32, 64, 37, 64, trim)
    elif kind == 'greaves':
        P.rect(20, 56, 26, 56, boot)
        P.rect(31, 56, 37, 56, boot)
        P.rect(19, 57, 27, 63, boot)
        P.rect(30, 57, 38, 63, boot)
        P.rect(20, 64, 26, 70, boot)
        P.rect(31, 64, 37, 70, boot)
        P.rect(19, 71, 28, 72, boot)
        P.rect(30, 71, 39, 72, boot)
        P.rect(19, 71, 28, 72, psh)
        P.rect(30, 71, 39, 72, psh)
        P.rect(19, 57, 20, 63, psh)
        P.rect(30, 57, 31, 63, psh)
        P.rect(20, 64, 21, 70, psh)
        P.rect(31, 64, 32, 70, psh)
        P.rect(21, 56, 25, 56, boot_hi)
        P.rect(32, 56, 36, 56, boot_hi)
        if trim:
            P.rect(19, 62, 27, 63, trim)
            P.rect(30, 62, 38, 63, trim)
            P.rect(21, 66, 23, 68, trim)
            P.rect(33, 66, 35, 68, trim)
    elif kind == 'tall':
        rrect(19, 56, 27, 60, pants, psh)
        rrect(30, 56, 38, 60, pants, psh)
        boot_at(19, 27, 61)
        boot_at(30, 38, 61)
        if trim:
            P.rect(20, 61, 26, 61, trim)
            P.rect(31, 61, 37, 61, trim)
    else:  # pants
        rrect(19, 56, 27, 63, pants, psh)
        rrect(30, 56, 38, 63, pants, psh)
        boot_at(19, 27, 64)
        boot_at(30, 38, 64)
        if trim:
            P.rect(20, 64, 26, 64, trim)
            P.rect(31, 64, 37, 64, trim)


def body(P, c):
    kind = c['kind']
    main, sh, hi = c['main'], c['sh'], c['hi']
    trim, trim_dk, trim_hi = c['trim'], c['trim_dk'], c['trim_hi']
    inner, belt, buckle = c['inner'], c['belt'], c['buckle']
    # base torso silhouette (x23..41, y34..55)
    P.rect(26, 34, 40, 34, main)
    P.rect(23, 35, 40, 36, main)
    P.rect(23, 37, 40, 45, main)
    P.rect(25, 46, 40, 48, main)
    P.rect(23, 49, 41, 55, main)
    # back-side shadow
    P.rect(23, 35, 24, 45, sh)
    P.rect(25, 46, 26, 48, sh)
    P.rect(23, 49, 24, 55, sh)
    # front highlight
    P.rect(39, 37, 40, 45, hi)
    P.rect(40, 49, 41, 54, hi)

    if kind == 'coat':
        P.poly([(28, 34), (38, 34), (34, 43), (32, 43)], inner)
        P.rect(32, 35, 33, 43, inner)
        P.rect(32, 35, 32, 42, mix(inner, OUTLINE, 0.2))
        P.poly([(26, 34), (29, 34), (33, 43), (29, 42), (25, 37)], sh)
        P.poly([(37, 34), (40, 34), (40, 37), (36, 43), (34, 43)], trim)
        P.p(33, 38, buckle); P.p(33, 41, buckle)
        P.rect(25, 46, 40, 47, belt)
        P.rect(31, 46, 34, 48, buckle); P.p(32, 47, trim_dk)
        P.rect(32, 50, 32, 55, sh)
        P.rect(23, 55, 41, 55, trim)
        P.p(28, 52, hi); P.p(37, 52, hi)
    elif kind == 'suit':
        P.poly([(28, 34), (38, 34), (34, 44), (32, 44)], inner)
        P.rect(32, 35, 33, 44, inner)
        P.poly([(32, 35), (34, 35), (34, 42), (33, 44), (32, 42)], trim)
        P.p(33, 38, trim_hi); P.p(33, 41, trim_dk)
        P.poly([(26, 34), (29, 34), (33, 44), (29, 42), (25, 37)], sh)
        P.poly([(37, 34), (40, 34), (40, 37), (35, 44), (33, 44)], hi)
        P.rect(38, 40, 39, 41, trim)
        P.rect(25, 47, 40, 48, belt)
        P.rect(31, 47, 34, 48, buckle); P.p(32, 48, trim_dk)
        P.rect(32, 49, 32, 55, sh); P.rect(23, 55, 41, 55, trim_dk)
    elif kind == 'armor':
        P.rect(23, 34, 27, 38, trim); P.rect(36, 34, 41, 38, trim)
        P.rect(23, 37, 27, 38, trim_dk); P.rect(36, 37, 41, 38, trim_dk)
        P.rect(23, 34, 25, 35, trim_hi); P.rect(36, 34, 38, 35, trim_hi)
        P.rect(28, 38, 36, 39, trim)
        P.poly([(32, 40), (36, 43), (32, 46), (28, 43)], trim)
        P.poly([(32, 42), (34, 43), (32, 44), (30, 43)], c['gem'] if 'gem' in c else trim_dk)
        P.rect(26, 41, 27, 45, sh); P.rect(37, 41, 38, 45, sh)
        P.rect(25, 46, 40, 48, belt)
        P.rect(30, 46, 34, 48, buckle); P.p(32, 47, trim_dk)
        P.rect(24, 49, 26, 55, trim); P.rect(30, 49, 32, 55, trim); P.rect(37, 49, 40, 55, trim)
        P.rect(27, 50, 29, 55, sh); P.rect(33, 50, 36, 55, sh)
        P.rect(24, 54, 26, 55, trim_dk); P.rect(30, 54, 32, 55, trim_dk); P.rect(37, 54, 40, 55, trim_dk)
    elif kind == 'robe':
        P.poly([(27, 34), (32, 34), (38, 46), (34, 46)], trim)
        P.poly([(36, 34), (40, 34), (40, 41), (34, 46)], trim_dk)
        P.rect(31, 36, 32, 43, trim_hi)
        P.rect(25, 45, 40, 47, trim)
        P.rect(25, 45, 27, 47, trim_dk)
        P.poly([(26, 48), (29, 48), (28, 54), (25, 53)], trim)
        P.p(27, 50, trim_hi)
        P.rect(23, 54, 41, 55, trim)
        P.rect(23, 55, 41, 55, trim_dk)
    elif kind == 'dress':
        P.poly([(28, 34), (38, 34), (35, 40), (31, 40)], inner)
        P.rect(32, 35, 33, 39, trim)
        P.p(32, 37, trim_hi)
        # bodice side accents
        P.poly([(26, 34), (28, 34), (31, 40), (27, 40)], sh)
        P.poly([(38, 34), (39, 34), (39, 40), (36, 40)], hi)
        # waist ribbon
        P.rect(25, 43, 40, 44, trim)
        P.rect(31, 43, 34, 46, trim)
        P.p(32, 45, trim_dk); P.p(33, 45, trim_hi)
        # flared skirt with pleats
        P.poly([(25, 44), (40, 44), (41, 55), (23, 55)], main)
        P.poly([(25, 44), (27, 44), (25, 55), (23, 55)], sh)
        for px in (30, 35, 39):
            P.rect(px, 46, px, 53, hi)
        P.rect(28, 46, 28, 53, sh); P.rect(33, 46, 33, 53, sh)
        P.rect(23, 54, 41, 55, trim)
        P.rect(23, 55, 41, 55, trim_dk)
        P.p(25, 54, inner); P.p(29, 54, inner); P.p(33, 54, inner); P.p(37, 54, inner)
    elif kind == 'hoodie':
        P.rect(26, 34, 38, 35, sh)
        P.rect(29, 36, 35, 37, sh)
        P.rect(30, 36, 30, 43, inner); P.rect(34, 36, 34, 43, inner)
        P.p(30, 44, buckle); P.p(34, 44, buckle)
        P.poly([(26, 47), (39, 47), (39, 53), (26, 53)], sh)
        P.rect(27, 48, 38, 48, trim)
        P.rect(23, 54, 41, 55, trim)
        P.rect(23, 55, 41, 55, trim_dk)
        P.rect(38, 50, 39, 52, hi)
    elif kind == 'chef':
        P.poly([(29, 34), (37, 34), (38, 47), (28, 47)], inner)
        P.poly([(27, 34), (31, 34), (32, 39), (28, 38)], trim)
        P.poly([(36, 34), (39, 34), (39, 38), (35, 39)], trim_dk)
        P.p(30, 41, buckle); P.p(36, 41, buckle); P.p(30, 45, buckle); P.p(36, 45, buckle)
        P.rect(25, 47, 40, 48, belt)
        P.rect(31, 47, 34, 48, buckle)
        P.rect(23, 55, 41, 55, trim)
    elif kind == 'pajama':
        P.poly([(28, 34), (34, 34), (39, 45), (36, 46)], trim)
        P.poly([(35, 34), (39, 34), (39, 40), (36, 46)], trim_dk)
        P.rect(31, 37, 32, 43, trim_hi)
        P.rect(25, 45, 40, 47, belt)
        P.rect(25, 45, 27, 47, mix(belt, OUTLINE, 0.3))
        P.rect(28, 48, 30, 54, belt); P.p(29, 51, mix(belt, WHITE, 0.4))
        P.rect(23, 54, 41, 55, trim)
        P.poly([(34, 50), (38, 50), (38, 53), (35, 53)], sh)
    elif kind == 'starlet':
        P.poly([(28, 34), (38, 34), (36, 41), (30, 41)], inner)
        P.rect(32, 35, 33, 39, trim)
        P.star(34, 42, 3, 1.2, trim)
        P.p(34, 42, trim_hi)
        P.rect(25, 44, 40, 45, trim)
        P.poly([(25, 46), (40, 46), (41, 55), (23, 55)], main)
        P.poly([(25, 46), (27, 46), (25, 55), (23, 55)], sh)
        P.rect(30, 48, 30, 53, hi); P.rect(36, 48, 36, 53, hi)
        P.rect(23, 54, 41, 55, trim)
        P.p(26, 54, trim_hi); P.p(31, 54, trim_hi); P.p(36, 54, trim_hi); P.p(40, 54, trim_hi)


def armL(P, main, sh=None, cuff=None, hand=None, hand_sh=None, puff=False):
    sh = sh or mix(main, OUTLINE, 0.30)
    cuff = cuff or sh
    hand = hand or '#ffe4c8'
    hand_sh = hand_sh or '#ecb78c'
    if puff:
        P.rect(16, 35, 21, 35, main)
        P.rect(14, 36, 21, 41, main)
        P.rect(14, 36, 15, 41, sh)
        P.rect(16, 37, 18, 39, mix(main, WHITE, 0.35))
        P.rect(14, 42, 21, 43, cuff)
        P.rect(17, 44, 21, 46, main)
        P.rect(17, 44, 18, 46, sh)
    else:
        P.rect(17, 35, 21, 36, main)
        P.rect(16, 37, 21, 44, main)
        P.rect(16, 37, 17, 44, sh)
        P.rect(18, 36, 20, 38, mix(main, WHITE, 0.3))
    P.rect(15, 45, 21, 47, cuff)
    P.rect(16, 48, 20, 50, hand)
    P.rect(16, 51, 19, 51, hand_sh)
    P.p(19, 50, hand_sh)


def armR(P, main, sh=None, cuff=None, hand=None, hand_sh=None, puff=False):
    sh = sh or mix(main, OUTLINE, 0.30)
    cuff = cuff or sh
    hand = hand or '#ffe4c8'
    hand_sh = hand_sh or '#ecb78c'
    if puff:
        P.rect(43, 35, 50, 35, main)
        P.rect(43, 36, 51, 40, main)
        P.rect(43, 36, 44, 40, sh)
        P.rect(48, 37, 50, 39, mix(main, WHITE, 0.35))
        P.rect(44, 41, 51, 42, cuff)
        P.rect(44, 43, 49, 46, main)
        P.rect(44, 43, 45, 46, sh)
    else:
        P.rect(43, 36, 48, 36, main)
        P.rect(43, 37, 49, 45, main)
        P.rect(43, 37, 44, 45, sh)
        P.rect(46, 37, 48, 39, mix(main, WHITE, 0.3))
    P.rect(45, 46, 51, 48, cuff)
    P.rect(47, 49, 51, 51, hand)
    P.rect(47, 52, 50, 52, hand_sh)


# ================= 手持道具（全部落在 armR 矩形 x42..79, y14..74 内） =================

def sword(P, blade, blade_hi, guard, grip='#6b4226', length=22, w=2, angle=-52):
    a = math.radians(angle)
    x0, y0 = 48, 49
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
        P.rect(48, 43, 66, 50, c1)
        P.rect(49, 44, 65, 46, c3)
        P.rect(47, 42, 50, 51, c2)
        P.rect(64, 42, 67, 51, c2)
        P.line(52, 48, 61, 48, c4)
        P.line(52, 49, 59, 49, c4)
        P.disc(57, 46, 2, c2)
    elif kind == 'flask':
        P.poly([(48, 40), (55, 40), (62, 56), (55, 66), (46, 60)], c1)
        P.poly([(49, 46), (55, 48), (60, 58), (54, 62), (48, 57)], c2)
        P.rect(50, 35, 55, 40, c3)
        P.disc(54, 54, 2, WHITE)
        P.p(52, 49, WHITE); P.disc(57, 60, 1, c3)
    elif kind == 'flag':
        P.rect(55, 15, 56, 70, c4)
        P.poly([(57, 16), (77, 21), (73, 29), (77, 37), (57, 33)], c1)
        P.poly([(57, 16), (64, 19), (64, 32), (57, 33)], c2)
        P.disc(68, 27, 3, c3)
        P.p(55, 14, c3)
    elif kind == 'quill':
        P.poly([(48, 54), (54, 32), (61, 19), (72, 16), (65, 31), (57, 46)], c1)
        P.line(50, 52, 68, 21, c2)
        P.poly([(61, 19), (72, 16), (66, 25)], c3)
        P.line(48, 54, 44, 59, c4, 2)
        P.p(66, 35, c1); P.p(69, 40, c1); P.p(62, 42, c2)
    elif kind == 'lantern':
        P.rect(52, 13, 53, 24, c4)
        P.rect(54, 13, 62, 14, c4)
        P.rect(54, 18, 60, 19, c3)
        P.poly([(52, 19), (62, 19), (64, 23), (50, 23)], c2)
        P.rect(52, 23, 62, 40, c1)
        P.rect(54, 25, 60, 38, c3)
        P.rect(56, 28, 58, 35, WHITE)
        P.rect(51, 40, 63, 42, c2)
        P.line(57, 42, 55, 45, c2)
        P.p(49, 27, c3); P.p(65, 30, c3); P.p(48, 34, c3)
    elif kind == 'bfly':
        P.line(47, 54, 62, 40, c4, 2)
        P.disc(62, 39, 2, c4)
        P.ellipse(63, 31, 2, 7, OUTLINE)
        P.poly([(61, 29), (55, 20), (50, 22), (51, 30), (58, 32)], c1)
        P.poly([(65, 29), (71, 20), (77, 22), (76, 30), (68, 32)], c1)
        P.poly([(61, 35), (52, 38), (50, 46), (57, 44), (62, 38)], c2)
        P.poly([(65, 35), (73, 38), (75, 46), (67, 44), (64, 38)], c2)
        P.disc(54, 25, 2, c3)
        P.disc(72, 25, 2, c3)
        P.p(55, 41, c3); P.p(71, 41, c3)
        P.p(61, 25, c3); P.p(65, 25, c3)
        P.p(62, 22, OUTLINE); P.p(60, 20, OUTLINE)
        P.p(64, 22, OUTLINE); P.p(66, 20, OUTLINE)
        P.poly([(72, 50), (77, 47), (78, 53), (73, 54)], c2)
        P.poly([(73, 55), (78, 57), (75, 61), (72, 58)], c1)
        P.p(71, 53, OUTLINE); P.p(71, 54, OUTLINE)
    elif kind == 'starwand':
        P.line(49, 52, 60, 31, c4, 2)
        P.star(62, 27, 9, 4, c1)
        P.star(62, 27, 5, 2, c3)
        P.p(47, 43, c2); P.p(70, 14, c2); P.p(72, 38, c2); P.p(51, 18, c2)
    elif kind == 'balloon':
        P.line(50, 50, 63, 25, c4)
        P.ellipse(64, 19, 9, 10, c1)
        P.ellipse(61, 15, 3, 4, c3)
        P.poly([(64, 28), (62, 31), (66, 31)], c2)
        P.poly([(56, 38), (61, 42), (57, 46)], c2)
        P.poly([(70, 40), (74, 44), (70, 48)], c2)
        P.p(71, 13, WHITE)
    elif kind == 'ledger':
        P.rect(48, 35, 66, 60, c2)
        P.rect(50, 37, 63, 58, c1)
        P.rect(50, 37, 63, 39, c3)
        for yy in (43, 47, 51):
            P.rect(53, yy, 61, yy, c2)
        P.rect(66, 35, 68, 60, c4)
        P.rect(62, 40, 63, 45, c3)
        P.p(52, 55, c4); P.p(56, 55, c4); P.p(60, 55, c4)
    elif kind == 'medkit':
        P.rect(48, 38, 71, 61, c1)
        P.rect(48, 38, 71, 40, c3)
        P.rect(48, 58, 71, 61, c2)
        P.rect(57, 43, 63, 56, WHITE)
        P.rect(53, 47, 67, 51, WHITE)
        P.rect(58, 44, 62, 55, c2)
        P.rect(54, 48, 66, 50, c2)
        P.rect(50, 42, 52, 44, c4); P.rect(67, 42, 69, 44, c4)
    elif kind == 'seal':
        # 金色大印章/徽章
        P.rect(50, 44, 62, 52, c4)
        P.disc(64, 44, 12, c1)
        P.disc(64, 44, 8, c3)
        P.star(64, 44, 6, 2.5, c2)
        P.poly([(52, 52), (62, 56), (60, 68), (54, 66)], c2)
        P.poly([(66, 56), (74, 52), (72, 66), (66, 68)], c2)
    elif kind == 'gift':
        P.rect(48, 40, 69, 65, c1)
        P.rect(48, 46, 69, 48, c2)
        P.rect(55, 40, 58, 65, c2)
        P.poly([(55, 40), (49, 31), (55, 34)], c2)
        P.poly([(59, 40), (65, 31), (59, 34)], c2)
        P.disc(57, 36, 2, c2)
        P.rect(50, 52, 53, 56, c3)
        P.rect(48, 61, 69, 65, c4)
    elif kind == 'wrench':
        P.rect(45, 47, 52, 53, c4)
        P.line(49, 50, 62, 34, c2, 6)
        P.line(49, 49, 62, 33, c1, 4)
        P.line(50, 47, 60, 34, c3, 1)
        P.disc(66, 25, 11, c2)
        P.disc(66, 25, 9, c1)
        P.disc(62, 21, 3, c3)
        for t in range(0, 9):
            P.erase_disc(67 + t, 26 - t, 3)
        P.line(64, 27, 68, 23, c2)
        P.line(71, 29, 75, 25, c2)
    elif kind == 'brush':
        P.line(48, 52, 62, 28, c4, 3)
        P.rect(61, 24, 66, 29, c2)
        P.poly([(64, 23), (73, 15), (71, 26), (66, 29)], c1)
        P.disc(56, 48, 5, c3)
        P.disc(56, 48, 3, c1)
        P.p(54, 47, c2); P.p(58, 50, c2)
        P.p(52, 38, c1); P.p(58, 36, c2); P.p(66, 46, c3)
    elif kind == 'skate':
        P.poly([(46, 54), (73, 44), (75, 48), (48, 60)], c1)
        P.poly([(50, 54), (69, 47), (70, 49), (51, 56)], c2)
        P.disc(52, 62, 3, c4); P.disc(66, 57, 3, c4)
        P.disc(52, 62, 1, c3); P.disc(66, 57, 1, c3)
        P.line(48, 50, 58, 38, c1, 2)
        P.p(66, 45, c3)
    elif kind == 'maraca':
        P.rect(46, 47, 52, 52, c4)
        P.line(49, 47, 57, 28, c4, 3)
        P.ellipse(60, 23, 7, 9, c1)
        P.rect(55, 19, 59, 21, c3)
        P.rect(61, 25, 65, 27, c2)
        P.rect(57, 13, 63, 15, c2)
        P.p(72, 28, c2); P.rect(74, 31, 74, 35, c2); P.p(73, 36, c2)
        P.p(70, 38, c1); P.p(68, 22, c3)
    elif kind == 'mic':
        P.rect(44, 48, 50, 54, c4)
        P.line(48, 48, 58, 30, c4, 3)
        P.disc(62, 26, 7, c2)
        P.disc(62, 26, 5, c1)
        P.rect(58, 24, 60, 28, c3)
        P.rect(63, 24, 65, 28, c3)
    elif kind == 'bow':
        pts = [(57, 31), (68, 22), (74, 34), (71, 48), (63, 62), (55, 67)]
        for a, b in zip(pts[:-1], pts[1:]):
            P.line(a[0], a[1], b[0], b[1], c1, 3)
        P.line(57, 31, 55, 67, c3)
        P.line(48, 49, 74, 43, c4, 2)
        P.poly([(74, 43), (78, 38), (77, 46)], c2)
        P.poly([(48, 49), (44, 46), (45, 52)], c2)
    elif kind == 'trident':
        P.rect(55, 30, 56, 71, c4)
        P.rect(47, 46, 65, 49, c2)
        for tx in (49, 55, 61):
            P.rect(tx, 22, tx + 1, 46, c1)
            P.poly([(tx - 1, 24), (tx + 1, 16), (tx + 2, 24)], c3)
        P.rect(46, 44, 67, 46, c1)
        P.p(56, 40, c3); P.rect(54, 50, 57, 52, c3)
    elif kind == 'scales':
        P.rect(60, 22, 61, 68, c4)
        P.rect(49, 27, 71, 29, c1)
        P.line(51, 29, 51, 37, c3)
        P.line(69, 29, 69, 37, c3)
        P.poly([(44, 38), (58, 38), (55, 46), (47, 46)], c2)
        P.poly([(62, 38), (76, 38), (73, 46), (65, 46)], c2)
        P.rect(46, 37, 56, 38, c3)
        P.rect(64, 37, 74, 38, c3)
        P.disc(60, 21, 3, c3)
        P.disc(60, 21, 1, c1)
    elif kind == 'scythe':
        P.line(49, 56, 64, 30, c4, 3)
        P.line(51, 54, 45, 60, c4, 2)
        # 新月形弯刃
        P.poly([(60, 26), (68, 14), (79, 13), (76, 22), (70, 30), (64, 33)], c1)
        P.poly([(63, 25), (69, 18), (76, 17), (73, 22), (67, 28)], c3)
        P.disc(63, 29, 3, c2)
        P.p(65, 33, c2)
    elif kind == 'sun_staff':
        P.rect(53, 34, 54, 70, c4)
        P.disc(61, 24, 10, c1)
        P.disc(61, 24, 7, c2)
        P.disc(61, 24, 4, c3)
        for k in range(8):
            a = math.radians(k * 45)
            P.p(61 + math.cos(a) * 12, 24 + math.sin(a) * 12, c2)
            if k % 2 == 0:
                P.rect(61 + math.cos(a) * 11, 24 + math.sin(a) * 11,
                       61 + math.cos(a) * 12, 24 + math.sin(a) * 12, c1)
    elif kind == 'wing_staff':
        P.rect(54, 36, 55, 70, c4)
        P.disc(60, 31, 4, c3)
        P.disc(60, 31, 2, c1)
        P.poly([(61, 28), (73, 19), (78, 24), (68, 34), (62, 35)], c1)
        P.poly([(58, 30), (51, 24), (49, 32), (55, 37)], c1)
        P.line(64, 28, 73, 22, c2)
        P.line(53, 28, 51, 31, c2)
        P.p(60, 40, c1); P.p(68, 42, c1)
    elif kind == 'ram_hammer':
        P.rect(52, 44, 53, 70, c4)
        P.rect(48, 38, 70, 52, c1)
        P.rect(50, 40, 68, 43, c3)
        P.poly([(48, 41), (43, 34), (45, 45), (50, 48)], c2)
        P.poly([(70, 41), (78, 33), (76, 45), (70, 48)], c2)
        P.rect(54, 44, 64, 46, c2)
        P.disc(59, 45, 2, c3)
    elif kind == 'shield':
        P.poly([(50, 38), (68, 34), (77, 46), (73, 65), (62, 74), (49, 63)], c1)
        P.poly([(54, 42), (66, 39), (72, 48), (69, 61), (61, 67), (54, 59)], c2)
        P.rect(60, 44, 63, 64, c3)
        P.rect(53, 51, 71, 54, c3)
        P.disc(62, 40, 2, c3)
        P.poly([(57, 29), (61, 19), (65, 29)], c1)
        P.poly([(66, 29), (70, 20), (74, 31)], c1)
    elif kind == 'claw':
        P.rect(45, 47, 54, 53, c4)
        P.disc(56, 48, 7, c2)
        P.disc(56, 48, 5, c1)
        P.poly([(58, 43), (72, 24), (79, 30), (70, 42), (62, 48)], c1)
        P.poly([(60, 41), (72, 27), (76, 30), (66, 43)], c3)
        P.poly([(60, 50), (74, 42), (80, 49), (74, 58), (62, 55)], c2)
        P.poly([(63, 51), (74, 45), (77, 49), (68, 55)], c1)
        P.disc(56, 48, 2, c3)
    elif kind == 'fish_pair':
        P.line(46, 51, 60, 41, c4, 3)
        P.line(46, 51, 60, 61, c4, 3)
        for (fx, fy, fc, fb) in ((67, 36, c1, c3), (67, 63, c2, c3)):
            P.ellipse(fx, fy, 9, 5, fc)
            P.poly([(fx - 8, fy), (fx - 14, fy - 5), (fx - 13, fy + 5)], fc)
            P.rect(fx - 3, fy - 1, fx + 5, fy + 1, fb)
            P.p(fx + 4, fy - 2, OUTLINE)
            P.p(fx + 1, fy + 2, OUTLINE)
        P.p(64, 32, WHITE); P.p(64, 59, WHITE)
    elif kind == 'bottle':
        P.rect(53, 30, 56, 42, c1)
        P.rect(52, 25, 57, 30, c2)
        P.rect(51, 27, 58, 30, c3)
        P.ellipse(58, 50, 9, 13, c1)
        P.ellipse(58, 53, 7, 9, c2)
        P.rect(55, 42, 57, 58, c3)
        P.disc(62, 46, 2, WHITE)
        P.p(68, 34, c2); P.p(70, 40, c1); P.p(66, 29, c2); P.p(63, 68, c2)
    elif kind == 'coins':
        P.rect(47, 44, 57, 58, c4)
        P.rect(49, 42, 55, 46, c2)
        P.disc(52, 42, 3, c2)
        P.disc(61, 50, 8, c1)
        P.disc(61, 50, 5, c3)
        P.p(61, 50, c2)
        P.disc(69, 62, 7, c1)
        P.disc(69, 62, 4, c3)
        P.disc(67, 36, 6, c1)
        P.disc(67, 36, 3, c3)
        P.p(65, 34, WHITE); P.p(59, 48, WHITE)
    elif kind == 'fork_meat':
        P.rect(51, 44, 52, 70, c4)
        P.rect(48, 34, 56, 40, c1)
        for tx in (48, 51, 54):
            P.rect(tx, 21, tx + 1, 34, c1)
        P.rect(48, 30, 56, 33, c3)
        # 叉子上的大鸡腿
        P.ellipse(68, 44, 9, 8, c2)
        P.ellipse(66, 42, 5, 4, c3)
        P.rect(58, 47, 62, 52, WHITE)
        P.p(72, 48, c4); P.p(73, 46, c4)
        P.disc(54, 38, 2, c1)
    elif kind == 'heart_fan':
        P.line(48, 53, 58, 41, c4, 2)
        P.poly([(52, 45), (65, 25), (77, 29), (73, 44), (59, 47)], c1)
        P.poly([(54, 47), (65, 36), (75, 40), (69, 53), (57, 53)], c2)
        P.poly([(63, 43), (65, 41), (67, 43), (67, 45), (65, 47), (63, 45)], c3)
        P.rect(61, 28, 67, 30, c3)
        P.p(70, 34, c3)
    elif kind == 'snake_dagger':
        P.line(48, 51, 63, 25, c3, 2)
        P.poly([(61, 23), (69, 13), (68, 23), (65, 27)], c1)
        P.poly([(45, 55), (59, 43), (67, 51), (59, 63), (51, 61)], c2)
        P.disc(67, 49, 2, c1)
        P.p(57, 51, c1); P.p(55, 55, c1)
        P.p(48, 48, c2); P.p(61, 27, c3)
    elif kind == 'axe':
        P.line(49, 57, 65, 25, c4, 3)
        P.poly([(58, 25), (76, 15), (78, 35), (66, 41)], c1)
        P.poly([(64, 25), (74, 19), (75, 31), (68, 35)], c3)
        P.poly([(58, 25), (50, 29), (52, 39), (62, 37)], c2)
    elif kind == 'pillow':
        P.ellipse(61, 40, 12, 9, c1)
        P.ellipse(59, 38, 8, 5, c3)
        P.rect(67, 44, 71, 48, c2)
        P.line(59, 24, 59, 30, c4, 2)
        P.disc(59, 22, 2, c2)
        # Zzz
        P.rect(68, 20, 72, 20, c3); P.p(71, 21, c3); P.p(70, 22, c3); P.rect(68, 23, 72, 23, c3)
        P.rect(62, 14, 65, 14, c3); P.p(64, 15, c3); P.rect(62, 16, 65, 16, c3)
    elif kind == 'tophat' or False:
        pass
    else:
        P.disc(56, 46, 7, c1)
        P.disc(56, 46, 4, c3)


# ================= 调色小工具 =================

def bod(kind, main, trim='#f5c542', inner=WHITE, belt=None, buckle=None, **kw):
    d = dict(kind=kind, main=main, sh=mix(main, OUTLINE, 0.30), hi=mix(main, WHITE, 0.30),
             trim=trim, trim_dk=mix(trim, OUTLINE, 0.35), trim_hi=mix(trim, WHITE, 0.45),
             inner=inner, belt=belt or mix(main, OUTLINE, 0.58), buckle=buckle or trim)
    d.update(kw)
    return d


def lg(kind, pants, boot, boot_hi=None, trim=None, sock=None):
    return dict(kind=kind, pants=pants, boot=boot, boot_hi=boot_hi, trim=trim, sock=sock)


# ================= 35 角色 =================

def draw_intj(P):
    back_cape(P, '#4a32a0', '#2c1c6a', '#f5c542', 54)
    legs(P, **lg('tall', '#2c2545', '#4a35a0', '#8f74e6', '#f5c542'))
    body(P, bod('coat', '#5a3fb8', '#f5c542', '#fff1d6'))
    armL(P, '#5a3fb8', cuff='#f5c542', hand='#2c2545', hand_sh='#1d1830')
    armR(P, '#5a3fb8', cuff='#f5c542', hand='#2c2545', hand_sh='#1d1830')
    face_base(P, '#ffe4c8', '#ecb78c')
    hair_back(P, 'long', '#3a2a72', '#241a4a', '#6b56c4')
    hair_front(P, 'swept', '#3a2a72', '#241a4a', '#6b56c4', '#ffe4c8')
    face_features(P, '#ecb78c', '#7d5be0', '#2a1f52', expr='calm')
    prop(P, 'scroll', '#f6ecd4', '#f5c542', '#fffaf0', '#5a3fb8')
    P.save(os.path.join(OUT_DIR, 'INTJ.png'))


def draw_intp(P):
    legs(P, **lg('pants', '#3c4a66', '#f2efe6', '#ffffff'))
    body(P, bod('coat', '#f6f2ea', '#3fa7e0', '#dff4ff', belt='#3c4a66'))
    armL(P, '#f6f2ea', cuff='#3fa7e0', hand='#3c4a66', hand_sh='#283750')
    armR(P, '#f6f2ea', cuff='#3fa7e0', hand='#3c4a66', hand_sh='#283750')
    face_base(P, '#ffe4c8', '#ecb78c')
    hair_back(P, 'messy', '#5a6b9a', '#3a466e', '#93a7d8')
    hair_front(P, 'messy', '#5a6b9a', '#3a466e', '#93a7d8', '#ffe4c8')
    face_features(P, '#ecb78c', '#3fa7e0', '#3a466e', expr='sly')
    hat(P, 'goggles', '#3a466e', '#3fa7e0', '#dff4ff')
    prop(P, 'flask', '#bfe9ff', '#3fa7e0', '#e8f8ff', '#ffe066')
    P.save(os.path.join(OUT_DIR, 'INTP.png'))


def draw_entj(P):
    back_cape(P, '#a81b31', '#6e0f1f', '#ffd447', 54)
    legs(P, **lg('tall', '#2b2233', '#4a2f3a', '#b8374d', '#ffd447'))
    body(P, bod('armor', '#c22741', '#ffd447'))
    armL(P, '#c22741', cuff='#ffd447', hand='#2b2233', hand_sh='#1a1420')
    armR(P, '#c22741', cuff='#ffd447', hand='#2b2233', hand_sh='#1a1420')
    face_base(P, '#fbd3ad', '#e0a273')
    hair_back(P, 'swept', '#2a2238', '#171224', '#51436b')
    hair_front(P, 'swept', '#2a2238', '#171224', '#51436b', '#fbd3ad')
    face_features(P, '#e0a273', '#e8a020', '#171224', expr='firm')
    hat(P, 'sun_crown', '#ffd447', '#ffb020', '#e0503a')
    prop(P, 'flag', '#ffd447', '#e0503a', '#fffbdc', '#7a4a24')
    P.save(os.path.join(OUT_DIR, 'ENTJ.png'))


def draw_entp(P):
    legs(P, **lg('pants', '#25415c', '#f2a33a', '#ffd67a'))
    body(P, bod('coat', '#1f9a92', '#ffb347', '#d8fff8', belt='#253a4c'))
    armL(P, '#1f9a92', cuff='#ffb347', hand='#253a4c', hand_sh='#16283a')
    armR(P, '#1f9a92', cuff='#ffb347', hand='#253a4c', hand_sh='#16283a')
    face_base(P, '#ffe4c8', '#ecb78c')
    hair_back(P, 'spiky', '#9a5a2c', '#6b3a16', '#e0a050')
    hair_front(P, 'spiky', '#9a5a2c', '#6b3a16', '#e0a050', '#ffe4c8')
    face_features(P, '#ecb78c', '#1fb3a6', '#4a2c14', expr='sly', open_mouth=True)
    hat(P, 'goggles', '#ffb347', '#1fb3a6', '#ffffff')
    prop(P, 'quill', '#5fe0d2', '#ffffff', '#ffb347', '#7a4a24')
    P.save(os.path.join(OUT_DIR, 'ENTP.png'))


def draw_infj(P):
    back_cape(P, '#2f8a6c', '#1d5a46', '#ffe9a8', 54)
    legs(P, **lg('robe', '#2a7a60', '#6b4a34', '#e8c98a', '#ffe9a8'))
    body(P, bod('robe', '#2f8a6c', '#ffe9a8', '#eafff4'))
    armL(P, '#2f8a6c', cuff='#ffe9a8', hand='#ffe4c8')
    armR(P, '#2f8a6c', cuff='#ffe9a8', hand='#ffe4c8')
    face_base(P, '#ffe4c8', '#ecb78c')
    hair_back(P, 'long', '#2e4454', '#1b2a36', '#5c7f94')
    hair_front(P, 'long', '#2e4454', '#1b2a36', '#5c7f94', '#ffe4c8')
    face_features(P, '#ecb78c', '#3fb48c', '#1b2a36', lash=True, expr='gentle')
    hat(P, 'tiara', '#ffe066', '#ffe066', '#7fe6c0')
    prop(P, 'lantern', '#3a8a72', '#e2b444', '#ffec9c', '#5a3b22')
    P.save(os.path.join(OUT_DIR, 'INFJ.png'))


def draw_infp(P):
    legs(P, **lg('skirt', '#ffd6e6', '#f59cc2', '#ffd6ea', sock='#fff4f8'))
    body(P, bod('dress', '#ffd6e6', '#f26fa6', '#ffffff'))
    armL(P, '#ffd6e6', cuff='#ffffff', puff=True, hand='#ffe4c8')
    armR(P, '#ffd6e6', cuff='#ffffff', puff=True, hand='#ffe4c8')
    face_base(P, '#ffe4c8', '#ecb78c')
    hair_back(P, 'long_wavy', '#ffc487', '#e0965a', '#ffe6bc')
    hair_front(P, 'long_wavy', '#ffc487', '#e0965a', '#ffe6bc', '#ffe4c8')
    face_features(P, '#ecb78c', '#f07bb0', '#a05836', lash=True, expr='happy',
                  blush='#ffb2c2', mouth='#d9587a', open_mouth=True)
    hat(P, 'flowers', '#ff8fbe', '#ffd65c', '#fff6c8')
    prop(P, 'bfly', '#ff8fc2', '#ffd65c', '#ffffff', '#c95f8f')
    P.save(os.path.join(OUT_DIR, 'INFP.png'))


def draw_enfj(P):
    back_cape(P, '#e8485c', '#a8263a', '#ffd447', 54)
    legs(P, **lg('tall', '#3a2c44', '#c98a1c', '#fff0b0', '#ffd447'))
    body(P, bod('armor', '#e8485c', '#ffd447'))
    armL(P, '#e8485c', cuff='#ffd447', hand='#3a2c44', hand_sh='#241a2c')
    armR(P, '#e8485c', cuff='#ffd447', hand='#3a2c44', hand_sh='#241a2c')
    face_base(P, '#fbd3ad', '#e0a273')
    hair_back(P, 'ponytail', '#c05a30', '#8a3a1c', '#f09060')
    hair_front(P, 'ponytail', '#c05a30', '#8a3a1c', '#f09060', '#fbd3ad', ribbon='#ffd447')
    face_features(P, '#e0a273', '#e89028', '#7a3c1c', lash=True, expr='happy', blush='#ffb89e')
    hat(P, 'laurel', '#ffd447', '#ffd447', '#fff3c0')
    prop(P, 'starwand', '#ffe066', '#7fe6ff', '#ffffff', '#cf6a2e')
    P.save(os.path.join(OUT_DIR, 'ENFJ.png'))


def draw_enfp(P):
    legs(P, **lg('pants', '#2f5c9e', '#ffd447', '#fff0a0'))
    body(P, bod('hoodie', '#ffd23f', '#ff6f9e', '#fff7d0', belt='#2f5c9e'))
    armL(P, '#ffd23f', cuff='#ff6f9e', hand='#2f5c9e', hand_sh='#1e3e70')
    armR(P, '#ffd23f', cuff='#ff6f9e', hand='#2f5c9e', hand_sh='#1e3e70')
    face_base(P, '#ffe4c8', '#ecb78c')
    hair_back(P, 'curly', '#ff8438', '#d4541a', '#ffc46a')
    hair_front(P, 'curly', '#ff8438', '#d4541a', '#ffc46a', '#ffe4c8')
    face_features(P, '#ecb78c', '#3f9ee8', '#c06a2e', expr='happy', blush='#ffb09a',
                  mouth='#e0505c', open_mouth=True)
    prop(P, 'balloon', '#ff6fa0', '#ffd23f', '#fff5c8', '#6b4226')
    P.save(os.path.join(OUT_DIR, 'ENFP.png'))


def draw_istj(P):
    legs(P, **lg('pants', '#2b3c56', '#22202a', '#8a8fa8'))
    body(P, bod('suit', '#2f4a6e', '#c9372c', '#eef4fb', belt='#22202a', buckle='#ffd447'))
    armL(P, '#2f4a6e', cuff='#eef4fb', hand='#eef4fb', hand_sh='#c9c5b8')
    armR(P, '#2f4a6e', cuff='#eef4fb', hand='#eef4fb', hand_sh='#c9c5b8')
    face_base(P, '#fbd3ad', '#e0a273')
    hair_back(P, 'short_neat', '#30364e', '#1c2034', '#5c6a8c')
    hair_front(P, 'short_neat', '#30364e', '#1c2034', '#5c6a8c', '#fbd3ad')
    face_features(P, '#e0a273', '#3f6ea0', '#1c2034', expr='calm')
    hat(P, 'glasses', '#3a3448')
    prop(P, 'ledger', '#f8f0dc', '#3f6ea0', '#d9a441', '#6b4226')
    P.save(os.path.join(OUT_DIR, 'ISTJ.png'))


def draw_isfj(P):
    legs(P, **lg('skirt', '#fdf8ee', '#7fd6c2', '#d4f8ee', sock='#fffdf8'))
    body(P, bod('dress', '#7fd6c4', '#fffaf0', '#ffffff', belt='#f59cc2', buckle='#ffd447'))
    armL(P, '#7fd6c4', cuff='#ffffff', puff=True, hand='#fffaf0', hand_sh='#e8e2d2')
    armR(P, '#7fd6c4', cuff='#ffffff', puff=True, hand='#fffaf0', hand_sh='#e8e2d2')
    face_base(P, '#ffe4c8', '#ecb78c')
    hair_back(P, 'bob', '#9a6444', '#6b4028', '#c48e64')
    hair_front(P, 'bob', '#9a6444', '#6b4028', '#c48e64', '#ffe4c8')
    face_features(P, '#ecb78c', '#3fa896', '#6b4028', lash=True, expr='gentle',
                  blush='#ffb6a8', mouth='#d9706a')
    hat(P, 'tiara', '#ffd447', '#ffd447', '#ff9cc7')
    prop(P, 'medkit', '#f6f1e4', '#e0503a', '#ffd9a8', '#8a6a4a')
    P.save(os.path.join(OUT_DIR, 'ISFJ.png'))


def draw_estj(P):
    legs(P, **lg('tall', '#4a3a2c', '#2f2a26', '#a08a6a', '#ffd447'))
    body(P, bod('suit', '#8a5a2c', '#ffd447', '#fff4dc', belt='#2f2a26', buckle='#ffd447'))
    armL(P, '#8a5a2c', cuff='#ffd447', hand='#3a2a1c', hand_sh='#23180e')
    armR(P, '#8a5a2c', cuff='#ffd447', hand='#3a2a1c', hand_sh='#23180e')
    face_base(P, '#fbd3ad', '#e0a273')
    hair_back(P, 'short_neat', '#5a3a24', '#3a2414', '#8a5a3a')
    hair_front(P, 'short_neat', '#5a3a24', '#3a2414', '#8a5a3a', '#fbd3ad')
    face_features(P, '#e0a273', '#c2622a', '#3a2414', expr='firm', mouth='#7a4034')
    P.rect(39, 25, 44, 26, '#5a3a24'); P.rect(41, 25, 44, 25, '#7a5236')  # 小胡子
    prop(P, 'seal', '#ffd447', '#e0503a', '#fff5c8', '#5a3a22')
    P.save(os.path.join(OUT_DIR, 'ESTJ.png'))


def draw_esfj(P):
    legs(P, **lg('skirt', '#fff2e2', '#ff7f9e', '#ffc6d6', sock='#fffaf4'))
    body(P, bod('dress', '#ff7f9e', '#ffd447', '#fffaf0', belt='#d9506e', buckle='#ffd447'))
    armL(P, '#ff7f9e', cuff='#fffaf0', puff=True, hand='#fffaf0', hand_sh='#e8e2d2')
    armR(P, '#ff7f9e', cuff='#fffaf0', puff=True, hand='#fffaf0', hand_sh='#e8e2d2')
    face_base(P, '#ffe4c8', '#ecb78c')
    hair_back(P, 'long', '#c0623c', '#8e3c20', '#f09a6a')
    hair_front(P, 'long', '#c0623c', '#8e3c20', '#f09a6a', '#ffe4c8')
    face_features(P, '#ecb78c', '#e0507e', '#8a3e50', lash=True, expr='happy',
                  blush='#ffb0c0', mouth='#e0506e', open_mouth=True)
    hat(P, 'tiara', '#ffd447', '#ffd447', '#ff9cc7')
    prop(P, 'gift', '#ffd447', '#e0503a', '#fffaf0', '#e0503a')
    P.save(os.path.join(OUT_DIR, 'ESFJ.png'))


def draw_istp(P):
    legs(P, **lg('greaves', '#2f3d4c', '#f08a2a', '#ffc45c', '#bfe4ff', '#1c2834'))
    body(P, bod('coat', '#3f5f7a', '#f08a2a', '#fff0dc', belt='#2f2a26'))
    armL(P, '#3f5f7a', cuff='#f08a2a', hand='#2f2a26', hand_sh='#1a1714')
    armR(P, '#3f5f7a', cuff='#f08a2a', hand='#2f2a26', hand_sh='#1a1714')
    face_base(P, '#efb98a', '#cc8c5c')
    hair_back(P, 'undercut', '#343a4c', '#1e2230', '#67748e')
    hair_front(P, 'undercut', '#343a4c', '#1e2230', '#67748e', '#efb98a')
    face_features(P, '#cc8c5c', '#f08a2a', '#1e2230', expr='firm')
    hat(P, 'headband', '#f08a2a', '#f08a2a', '#ffd08a')
    prop(P, 'wrench', '#c9d6e0', '#7f93a8', '#ffffff', '#f08a2a')
    P.save(os.path.join(OUT_DIR, 'ISTP.png'))


def draw_isfp(P):
    legs(P, **lg('skirt', '#fff0dc', '#e0503a', '#ffb8a0', sock='#fff6ea'))
    body(P, bod('dress', '#ffb07a', '#7bc47a', '#fff5e2', belt='#8a5a3a', buckle='#ffe066'))
    armL(P, '#ffb07a', cuff='#fff0d8', hand='#fff0d8', hand_sh='#e2d0b4')
    armR(P, '#ffb07a', cuff='#fff0d8', hand='#fff0d8', hand_sh='#e2d0b4')
    face_base(P, '#ffe4c8', '#ecb78c')
    hair_back(P, 'bob', '#7a4a2c', '#52301a', '#b07a54')
    hair_front(P, 'bob', '#7a4a2c', '#52301a', '#b07a54', '#ffe4c8')
    face_features(P, '#ecb78c', '#c98a4a', '#52301a', lash=True, expr='gentle', blush='#ffb09a')
    hat(P, 'beret', '#f0604a', '#b03a2a', '#ffb8a8')
    prop(P, 'brush', '#ff7fa8', '#7bd88a', '#ffe066', '#8a5a3a')
    P.save(os.path.join(OUT_DIR, 'ISFP.png'))


def draw_estp(P):
    legs(P, **lg('pants', '#2f3440', '#ff7f2a', '#ffc45c'))
    body(P, bod('coat', '#ff7f2a', '#fff3dc', '#fffaf0', belt='#2f3440', buckle='#40e0d0'))
    armL(P, '#ff7f2a', cuff='#2f3440', hand='#2f3440', hand_sh='#1a1e26')
    armR(P, '#ff7f2a', cuff='#2f3440', hand='#2f3440', hand_sh='#1a1e26')
    face_base(P, '#efb98a', '#cc8c5c')
    hair_back(P, 'spiky', '#4a3424', '#2a1c12', '#7e5c40')
    hair_front(P, 'spiky', '#4a3424', '#2a1c12', '#7e5c40', '#efb98a')
    face_features(P, '#cc8c5c', '#e07020', '#2a1c12', expr='sly', open_mouth=True)
    hat(P, 'headband', '#40e0d0', '#40e0d0', '#d8fffb')
    prop(P, 'skate', '#40e0d0', '#ffd447', '#ffffff', '#2f3440')
    P.save(os.path.join(OUT_DIR, 'ESTP.png'))


def draw_esfp(P):
    legs(P, **lg('skirt', '#8a4fc4', '#ffd447', '#fff0a0', sock='#ffe6fa', trim='#ffe066'))
    body(P, bod('starlet', '#ff5fa6', '#ffe066', '#fff5fb', belt='#8a4fc4', buckle='#ffe066'))
    armL(P, '#ff5fa6', cuff='#ffe066', hand='#ffe066', hand_sh='#d9a820')
    armR(P, '#ff5fa6', cuff='#ffe066', hand='#ffe066', hand_sh='#d9a820')
    face_base(P, '#ffe4c8', '#ecb78c')
    hair_back(P, 'twin', '#ffd24a', '#dda020', '#fff2a8')
    hair_front(P, 'twin', '#ffd24a', '#dda020', '#fff2a8', '#ffe4c8', ribbon='#ff5fa6')
    face_features(P, '#ecb78c', '#d8388a', '#8a4a1a', lash=True, expr='happy',
                  blush='#ffb0c8', mouth='#e0406e', open_mouth=True)
    hat(P, 'star_halo', '#ffe066')
    prop(P, 'maraca', '#ffd447', '#ff5fa6', '#fffaf0', '#8a4fc4')
    P.save(os.path.join(OUT_DIR, 'ESFP.png'))


def draw_aries(P):
    back_cape(P, '#d63a2a', '#96201a', '#ffd447', 53)
    legs(P, **lg('greaves', '#5d3426', '#c9452e', '#ffb87a', '#ffd447', '#3a2016'))
    body(P, bod('armor', '#d9442c', '#ffd447'))
    armL(P, '#d9442c', cuff='#ffd447', hand='#6b3a22', hand_sh='#3f2010')
    armR(P, '#d9442c', cuff='#ffd447', hand='#6b3a22', hand_sh='#3f2010')
    face_base(P, '#fbd3ad', '#e0a273')
    hair_back(P, 'curly', '#f6ead2', '#d5c19e', '#fffdf5')
    hair_front(P, 'curly', '#f6ead2', '#d5c19e', '#fffdf5', '#fbd3ad')
    face_features(P, '#e0a273', '#e0502a', '#6b5a40', expr='firm')
    hat(P, 'ram_horns', '#e8b03c', '#a06a1c', '#fff0b8')
    prop(P, 'ram_hammer', '#d9a441', '#c9452e', '#fff0b8', '#7a4a24')
    P.save(os.path.join(OUT_DIR, 'ARIES.png'))


def draw_taurus(P):
    back_cape(P, '#4f7a3a', '#335226', '#e8c453', 53)
    legs(P, **lg('greaves', '#4a3322', '#7a5030', '#d9a441', '#ffe066', '#2c1c10'))
    body(P, bod('armor', '#8a6a34', '#e8c453'))
    armL(P, '#8a6a34', cuff='#e8c453', hand='#4a2e1a', hand_sh='#2a180c')
    armR(P, '#8a6a34', cuff='#e8c453', hand='#4a2e1a', hand_sh='#2a180c')
    face_base(P, '#efb98a', '#cc8c5c')
    hair_back(P, 'short_neat', '#6b4226', '#452614', '#a06a42')
    hair_front(P, 'short_neat', '#6b4226', '#452614', '#a06a42', '#efb98a')
    face_features(P, '#cc8c5c', '#b0702a', '#452614', expr='firm')
    hat(P, 'bull_horns', '#fff0d0', '#e0b445', '#ffffff')
    prop(P, 'shield', '#e0b445', '#8a5a34', '#fff3c0', '#ffe066')
    P.save(os.path.join(OUT_DIR, 'TAURUS.png'))


def draw_gemini(P):
    back_cape(P, '#5d5470', '#3e384d', '#e8c453', 53)
    legs(P, **lg('tall', '#3c3448', '#3f9e8f', '#8fe0d0', '#f0cd50'))
    body(P, bod('coat', '#3fa896', '#f0cd50', '#fff6d8', belt='#3e384d', buckle='#ffe066'))
    P.rect(37, 35, 40, 45, '#f0cd50'); P.rect(38, 37, 39, 43, '#ffe68a')
    P.rect(24, 49, 32, 55, '#f0cd50'); P.rect(25, 50, 31, 51, '#ffe68a')
    armL(P, '#3fa896', cuff='#e8c453', hand='#e8c453', hand_sh='#b8901e')
    armR(P, '#f0cd50', cuff='#3fa896', hand='#e8c453', hand_sh='#b8901e')
    face_base(P, '#ffe4c8', '#ecb78c')
    hair_back(P, 'twin', '#2d273d', '#1a1626', '#6a5d8c')
    hair_front(P, 'twin', '#2d273d', '#1a1626', '#6a5d8c', '#ffe4c8')
    # 右半边金色挑染
    P.rect(35, 12, 38, 14, '#f0cd50'); P.p(39, 13, '#ffe68a'); P.p(41, 15, '#f0cd50')
    face_features(P, '#ecb78c', '#2fa896', '#2d273d', expr='calm')
    hat(P, 'tiara', '#f0cd50', '#f0cd50', '#3fa896')
    prop(P, 'daggers', '#3fa896', '#f0cd50', '#ffffff', '#5d5470')
    P.save(os.path.join(OUT_DIR, 'GEMINI.png'))


def draw_cancer(P):
    back_cape(P, '#2f6d7e', '#1f4b57', '#ffe0c0', 53)
    legs(P, **lg('greaves', '#2b4f5c', '#d65838', '#ffb08a', '#fff0d0', '#1a3642'))
    body(P, bod('armor', '#e0603c', '#f5eee2', '#bfeaf2'))
    armL(P, '#e0603c', cuff='#f5eee2', hand='#2f6d7e', hand_sh='#1c4754')
    armR(P, '#e0603c', cuff='#f5eee2', hand='#2f6d7e', hand_sh='#1c4754')
    face_base(P, '#ffe4c8', '#ecb78c')
    hair_back(P, 'bob', '#2f6a88', '#1a4258', '#68a8c8')
    hair_front(P, 'bob', '#2f6a88', '#1a4258', '#68a8c8', '#ffe4c8')
    face_features(P, '#ecb78c', '#e8683c', '#1a3c52', lash=True, expr='happy', blush='#ffb09a')
    hat(P, 'headband', '#f5eee2', '#f5eee2', '#e0603c')
    prop(P, 'claw', '#f07a4a', '#c9532e', '#ffd0a8', '#2f6d7e')
    P.save(os.path.join(OUT_DIR, 'CANCER.png'))


def draw_leo(P):
    back_cape(P, '#c2341c', '#841c0e', '#ffd447', 54)
    legs(P, **lg('greaves', '#5a2f18', '#e0a020', '#fff0a0', '#ffd447', '#38180c'))
    body(P, bod('armor', '#f0a020', '#ffd447', gem='#c2341c'))
    armL(P, '#f0a020', cuff='#ffd447', hand='#7a3a14', hand_sh='#4a1e08')
    armR(P, '#f0a020', cuff='#ffd447', hand='#7a3a14', hand_sh='#4a1e08')
    face_base(P, '#efb98a', '#cc8c5c')
    hair_back(P, 'spiky', '#f09420', '#b85c10', '#ffd24a')
    hair_front(P, 'spiky', '#f09420', '#b85c10', '#ffd24a', '#efb98a')
    face_features(P, '#cc8c5c', '#e08a1a', '#7a340e', expr='firm')
    hat(P, 'sun_crown', '#ffe066', '#ff9a20', '#c2341c')
    prop(P, 'sun_staff', '#ffe066', '#ff9a20', '#ffffff', '#7a3a14')
    P.save(os.path.join(OUT_DIR, 'LEO.png'))


def draw_virgo(P):
    back_cape(P, '#3f8a5e', '#275a3c', '#fffaf0', 54)
    legs(P, **lg('robe', '#e8f4e0', '#fff8e8', '#e8d9b8', '#4fa86a'))
    body(P, bod('robe', '#e8f4e0', '#4fa86a', '#ffffff', belt='#4fa86a', buckle='#ffe066'))
    armL(P, '#e8f4e0', cuff='#4fa86a', hand='#f6f0e0', hand_sh='#d8cfb8')
    armR(P, '#e8f4e0', cuff='#4fa86a', hand='#f6f0e0', hand_sh='#d8cfb8')
    face_base(P, '#ffe4c8', '#ecb78c')
    hair_back(P, 'long', '#f7e8b6', '#d8bf78', '#fffbe6')
    hair_front(P, 'long', '#f7e8b6', '#d8bf78', '#fffbe6', '#ffe4c8')
    face_features(P, '#ecb78c', '#3f9a6a', '#b89a58', lash=True, expr='gentle', blush='#ffc8c8')
    hat(P, 'laurel', '#5fbe7a', '#5fbe7a', '#fff3c0')
    prop(P, 'wing_staff', '#ffffff', '#ffd447', '#8fe0b0', '#7a5a2a')
    P.save(os.path.join(OUT_DIR, 'VIRGO.png'))


def draw_libra(P):
    back_cape(P, '#3f6aa0', '#264572', '#ffd447', 54)
    legs(P, **lg('tall', '#2f4468', '#d9a441', '#fff0b8', '#ffd447'))
    body(P, bod('armor', '#4f80c4', '#ffd447', gem='#9fd0ff'))
    armL(P, '#4f80c4', cuff='#ffd447', hand='#2f3444', hand_sh='#1c202c')
    armR(P, '#4f80c4', cuff='#ffd447', hand='#2f3444', hand_sh='#1c202c')
    face_base(P, '#ffe4c8', '#ecb78c')
    hair_back(P, 'bob', '#e0c680', '#ac8e46', '#fff0b2')
    hair_front(P, 'bob', '#e0c680', '#ac8e46', '#fff0b2', '#ffe4c8')
    face_features(P, '#ecb78c', '#5f9ae8', '#7a6a34', lash=True, expr='gentle')
    hat(P, 'headband', '#ffd447', '#ffd447', '#fff3c0')
    prop(P, 'scales', '#ffd447', '#fff0b8', '#e8d070', '#7a5a2a')
    P.save(os.path.join(OUT_DIR, 'LIBRA.png'))


def draw_scorpio(P):
    back_cape(P, '#4a2a6a', '#2c1844', '#d94040', 54)
    legs(P, **lg('greaves', '#2c2038', '#5a2f7a', '#b06ae0', '#ff6a6a', '#1a1224'))
    body(P, bod('armor', '#5c3288', '#d94040', gem='#ff7a7a'))
    armL(P, '#5c3288', cuff='#d94040', hand='#241a30', hand_sh='#120c1a')
    armR(P, '#5c3288', cuff='#d94040', hand='#241a30', hand_sh='#120c1a')
    face_base(P, '#fbd3ad', '#e0a273')
    hair_back(P, 'spiky', '#32204a', '#1a1030', '#6e4c9c')
    hair_front(P, 'spiky', '#32204a', '#1a1030', '#6e4c9c', '#fbd3ad')
    P.rect(34, 7, 38, 8, '#d94040'); P.p(40, 10, '#ff6a6a')
    face_features(P, '#e0a273', '#d83c50', '#1a1030', expr='sly')
    prop(P, 'scythe', '#c94a6a', '#7a2a4a', '#ff9cb8', '#3a2a44')
    P.save(os.path.join(OUT_DIR, 'SCORPIO.png'))


def draw_sagittarius(P):
    back_cape(P, '#7a4a24', '#4e2c12', '#ffd447', 53)
    legs(P, **lg('tall', '#4a3524', '#7a5030', '#e8b870', '#ffd447'))
    body(P, bod('coat', '#b06a30', '#ffd447', '#fff0d8', belt='#3a2614'))
    armL(P, '#b06a30', cuff='#ffd447', hand='#3a2614', hand_sh='#201208')
    armR(P, '#b06a30', cuff='#ffd447', hand='#3a2614', hand_sh='#201208')
    face_base(P, '#efb98a', '#cc8c5c')
    hair_back(P, 'ponytail', '#7a4520', '#4c2810', '#b87844')
    hair_front(P, 'ponytail', '#7a4520', '#4c2810', '#b87844', '#efb98a', ribbon='#ffd447')
    face_features(P, '#cc8c5c', '#e08028', '#3a2414', expr='firm')
    hat(P, 'headband', '#ffd447', '#ffd447', '#fff3c0')
    prop(P, 'bow', '#ffd447', '#e0503a', '#fff0c0', '#6b4226')
    P.save(os.path.join(OUT_DIR, 'SAGITTARIUS.png'))


def draw_capricorn(P):
    back_cape(P, '#274a5a', '#16303c', '#e8c453', 54)
    legs(P, **lg('greaves', '#3a4a52', '#3f6a7a', '#7faab8', '#e8c453', '#22303a'))
    body(P, bod('armor', '#3f7284', '#e8c453', gem='#9ad0dc'))
    armL(P, '#3f7284', cuff='#e8c453', hand='#27323a', hand_sh='#141c22')
    armR(P, '#3f7284', cuff='#e8c453', hand='#27323a', hand_sh='#141c22')
    face_base(P, '#ffe4c8', '#ecb78c')
    hair_back(P, 'short_neat', '#6b7c86', '#435058', '#a4b8c0')
    hair_front(P, 'short_neat', '#6b7c86', '#435058', '#a4b8c0', '#ffe4c8')
    face_features(P, '#ecb78c', '#c9922a', '#34424a', expr='firm')
    hat(P, 'goat_horns', '#e8c453', '#a07a1c', '#fff0b8')
    prop(P, 'trident', '#d9a441', '#8a5a24', '#fff0b8', '#6b4a2a')
    P.save(os.path.join(OUT_DIR, 'CAPRICORN.png'))


def draw_aquarius(P):
    back_scarf(P, '#ff8a3c', '#c95a20', 50)
    legs(P, **lg('tall', '#2c5a7a', '#4fb8e0', '#bfeeff', '#ffe066'))
    body(P, bod('coat', '#3fa2dc', '#ffe066', '#e8fbff', belt='#274a5c'))
    armL(P, '#3fa2dc', cuff='#ffe066', hand='#274a5c', hand_sh='#162e3a')
    armR(P, '#3fa2dc', cuff='#ffe066', hand='#274a5c', hand_sh='#162e3a')
    face_base(P, '#fbd3ad', '#e0a273')
    hair_back(P, 'swept', '#f07830', '#b04818', '#ffb866')
    hair_front(P, 'swept', '#f07830', '#b04818', '#ffb866', '#fbd3ad')
    face_features(P, '#e0a273', '#3f9ed6', '#6b2c14', expr='calm')
    hat(P, 'headband', '#ffe066', '#ffe066', '#7fd8ff')
    prop(P, 'bottle', '#7fd8ff', '#3f9ed6', '#ffffff', '#bfeeff')
    P.save(os.path.join(OUT_DIR, 'AQUARIUS.png'))


def draw_pisces(P):
    back_cape(P, '#5a4fc0', '#382c8a', '#ff9cd8', 54)
    legs(P, **lg('robe', '#6a5ad0', '#7f6ae0', '#c0b0ff', '#ff9cd8'))
    body(P, bod('robe', '#7f6ae0', '#ff9cd8', '#f0eaff', belt='#4f3ea8', buckle='#ffd447'))
    armL(P, '#7f6ae0', cuff='#ff9cd8', hand='#ffd0ec', hand_sh='#e0a8c8')
    armR(P, '#7f6ae0', cuff='#ff9cd8', hand='#ffd0ec', hand_sh='#e0a8c8')
    face_base(P, '#ffe4c8', '#ecb78c')
    hair_back(P, 'long_wavy', '#63d4e4', '#33a0b6', '#b8f6ff')
    hair_front(P, 'long_wavy', '#63d4e4', '#33a0b6', '#b8f6ff', '#ffe4c8')
    face_features(P, '#ecb78c', '#8a6ae8', '#4f3ea8', lash=True, expr='gentle', blush='#ffb8e0')
    hat(P, 'tiara', '#ffd447', '#ffd447', '#ff9cd8')
    prop(P, 'fish_pair', '#5fe0e8', '#ff8fd0', '#fff0d8', '#7a6ae0')
    P.save(os.path.join(OUT_DIR, 'PISCES.png'))


def draw_pride(P):
    back_cape(P, '#f0e8ff', '#c0b0e8', '#ffd447', 54)
    legs(P, **lg('tall', '#4a4060', '#c9a838', '#fffbe0', '#ffd447'))
    body(P, bod('armor', '#f6f0ff', '#ffd447', gem='#b49aff'))
    armL(P, '#f6f0ff', cuff='#ffd447', hand='#8a7ab0', hand_sh='#5c4e86')
    armR(P, '#f6f0ff', cuff='#ffd447', hand='#8a7ab0', hand_sh='#5c4e86')
    face_base(P, '#ffe4c8', '#ecb78c')
    hair_back(P, 'long', '#f2ecff', '#c2b2ec', '#ffffff')
    hair_front(P, 'long', '#f2ecff', '#c2b2ec', '#ffffff', '#ffe4c8')
    face_features(P, '#ecb78c', '#9a6ae8', '#6a5a8a', lash=True, expr='calm')
    hat(P, 'crown', '#ffd447', '#c9981c', '#ff6a8a')
    prop(P, 'sword', '#ffe066', '#ffffff', '#7f6ae0', '#5a4a80')
    P.save(os.path.join(OUT_DIR, 'PRIDE.png'))


def draw_envy(P):
    back_scarf(P, '#2a6a3c', '#17381f', 52)
    legs(P, **lg('pants', '#24402c', '#3f7a44', '#9fe066'))
    body(P, bod('coat', '#3fa24c', '#c9f06a', '#eaffd8', belt='#1e3320', buckle='#d9ff66'))
    armL(P, '#3fa24c', cuff='#c9f06a', hand='#1e3320', hand_sh='#0e1c10')
    armR(P, '#3fa24c', cuff='#c9f06a', hand='#1e3320', hand_sh='#0e1c10')
    face_base(P, '#efb98a', '#cc8c5c')
    hair_back(P, 'spiky', '#284e34', '#122a1a', '#5c9e50')
    hair_front(P, 'spiky', '#284e34', '#122a1a', '#5c9e50', '#efb98a')
    P.rect(30, 6, 35, 7, '#9fe066')
    face_features(P, '#cc8c5c', '#7cdc4a', '#122a1a', expr='sly')
    prop(P, 'snake_dagger', '#c9f06a', '#3fa24c', '#e8e4d0', '#256a2e')
    P.save(os.path.join(OUT_DIR, 'ENVY.png'))


def draw_wrath(P):
    back_cape(P, '#7a1414', '#4a0808', '#ffb020', 54)
    legs(P, **lg('greaves', '#3a1818', '#7a1e1e', '#e05a3a', '#ffb020', '#220c0c'))
    body(P, bod('armor', '#c22828', '#ffb020', gem='#ff6a2a'))
    armL(P, '#c22828', cuff='#ffb020', hand='#3a1818', hand_sh='#1e0c0c')
    armR(P, '#c22828', cuff='#ffb020', hand='#3a1818', hand_sh='#1e0c0c')
    face_base(P, '#d99b6c', '#b3714a')
    hair_back(P, 'spiky', '#2c1616', '#140808', '#66302c')
    hair_front(P, 'spiky', '#2c1616', '#140808', '#66302c', '#d99b6c')
    face_features(P, '#b3714a', '#ffb020', '#140808', expr='angry', mouth='#6e1a1a')
    hat(P, 'demon_horns', '#e8c8a8', '#a87858', '#fff0d8')
    prop(P, 'axe', '#e0502a', '#a82a14', '#ffd080', '#5a2e1a')
    P.save(os.path.join(OUT_DIR, 'WRATH.png'))


def draw_sloth(P):
    back_cape(P, '#6a6480', '#454058', '#c8c0e0', 54)
    legs(P, **lg('robe', '#9a92b8', '#e8a8b8', '#ffd8e0', '#c8c0e0'))
    body(P, bod('pajama', '#a69cc4', '#e8e0f8', '#f6f0ff', belt='#8fd0c0', buckle='#fff0b8'))
    armL(P, '#a69cc4', cuff='#e8e0f8', hand='#f6f0ff', hand_sh='#d8d0e8')
    armR(P, '#a69cc4', cuff='#e8e0f8', hand='#f6f0ff', hand_sh='#d8d0e8')
    face_base(P, '#ffe4c8', '#ecb78c')
    hair_back(P, 'messy', '#8a7ea4', '#5c5278', '#b8acd0')
    hair_front(P, 'messy', '#8a7ea4', '#5c5278', '#b8acd0', '#ffe4c8')
    face_features(P, '#ecb78c', '#8a80a8', '#4a4658', expr='gentle', sleepy=True,
                  mouth='#8a6a8a')
    hat(P, 'sleepcap', '#9a92b8', '#e8e0f8', '#ffd447')
    prop(P, 'pillow', '#efe8fb', '#b8a8e0', '#ffffff', '#8a80a8')
    P.save(os.path.join(OUT_DIR, 'SLOTH.png'))


def draw_greed(P):
    back_cape(P, '#1e4a3a', '#123024', '#ffd447', 54)
    legs(P, **lg('tall', '#2c3a30', '#a87a20', '#ffe066', '#ffd447'))
    body(P, bod('coat', '#2f7a58', '#ffd447', '#fff3c8', belt='#1c2a22'))
    armL(P, '#2f7a58', cuff='#ffd447', hand='#1c2a22', hand_sh='#0c1610')
    armR(P, '#2f7a58', cuff='#ffd447', hand='#1c2a22', hand_sh='#0c1610')
    face_base(P, '#ffe4c8', '#ecb78c')
    hair_back(P, 'swept', '#3a2e1c', '#1c140c', '#6b5638')
    hair_front(P, 'swept', '#3a2e1c', '#1c140c', '#6b5638', '#ffe4c8')
    face_features(P, '#ecb78c', '#f0b020', '#1c140c', expr='sly')
    hat(P, 'tiara', '#ffd447', '#ffd447', '#ffe066')
    prop(P, 'coins', '#ffd447', '#a87a20', '#fff5b8', '#6b4226')
    P.save(os.path.join(OUT_DIR, 'GREED.png'))


def draw_gluttony(P):
    legs(P, **lg('pants', '#4a2e1a', '#d97a2a', '#ffd080'))
    body(P, bod('chef', '#e8842c', '#fff0d0', '#fff6e4', belt='#4a2e1a', buckle='#ffe066'))
    armL(P, '#e8842c', cuff='#fff0d0', hand='#4a2e1a', hand_sh='#2a180c')
    armR(P, '#e8842c', cuff='#fff0d0', hand='#4a2e1a', hand_sh='#2a180c')
    face_base(P, '#efb98a', '#cc8c5c')
    hair_back(P, 'messy', '#8a5628', '#573312', '#c4844c')
    hair_front(P, 'messy', '#8a5628', '#573312', '#c4844c', '#efb98a')
    face_features(P, '#cc8c5c', '#d9602a', '#4a2e1a', expr='happy', blush='#ffb090',
                  mouth='#b04a3a', open_mouth=True)
    hat(P, 'chef_hat', '#fffaf0', '#e0503a', '#ffffff')
    prop(P, 'fork_meat', '#e0e0e8', '#d9602a', '#fff0c0', '#6b4226')
    P.save(os.path.join(OUT_DIR, 'GLUTTONY.png'))


def draw_lust(P):
    back_cape(P, '#7a2a6a', '#4c1644', '#ff9cd8', 54)
    legs(P, **lg('skirt', '#8a3078', '#ff5fa2', '#ffc0e0', sock='#ffb8d8', trim='#ffe066'))
    body(P, bod('starlet', '#d84c96', '#ffe066', '#fff2fa', belt='#7a2a6a', buckle='#ff5fa2'))
    armL(P, '#d84c96', cuff='#ffe066', hand='#ffe066', hand_sh='#d9a820')
    armR(P, '#d84c96', cuff='#ffe066', hand='#ffe066', hand_sh='#d9a820')
    face_base(P, '#ffe4c8', '#ecb78c')
    hair_back(P, 'long_wavy', '#8a3284', '#5a1c58', '#cc64c4')
    hair_front(P, 'long_wavy', '#8a3284', '#5a1c58', '#cc64c4', '#ffe4c8')
    face_features(P, '#ecb78c', '#f050a0', '#5a2450', lash=True, expr='sly',
                  blush='#ffb0d0', mouth='#d93a6a')
    hat(P, 'tiara', '#ffe066', '#ffe066', '#ff5fa2')
    prop(P, 'heart_fan', '#ff5fa2', '#c94a8a', '#fff0f8', '#ffe066')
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