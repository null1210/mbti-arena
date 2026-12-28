# -*- coding: utf-8 -*-
"""程序化像素底图生成器：12 星座可选角色 + 7 七宗罪援助角色。

严格对齐现有 16 型底图规范：
- 80x80 RGBA、正面朝右（NATIVE_LEFT=False）、描边 #1a1412、平涂色块无渐变。
- 共享关节锚点（全局坐标）：
    neck=(31,33), shL=(18,39), shR=(43,39), hipL=(25,58), hipR=(34,58),
    handL=(18,47), handR=(46,51)
- 部件像素区域严格落在互不重叠的 CFG 多边形内（含外描边），确保 flood 切分零串色、武器随 armR 整件旋转。
"""
import json
import os
import sys
from PIL import Image, ImageDraw

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT_DIR = os.path.join(ROOT, 'assets', 'characters')
os.makedirs(OUT_DIR, exist_ok=True)

OUTLINE = '#1a1412'
SKIN = '#f6d9bc'
SKIN_SH = '#d9a882'
WHITE = '#fffaf0'

ZODIAC_CODES = ['ARIES', 'TAURUS', 'GEMINI', 'CANCER', 'LEO', 'VIRGO',
                'LIBRA', 'SCORPIO', 'SAGITTARIUS', 'CAPRICORN', 'AQUARIUS', 'PISCES']
SIN_CODES = ['PRIDE', 'ENVY', 'WRATH', 'SLOTH', 'GREED', 'GLUTTONY', 'LUST']
NEW_CODES = ZODIAC_CODES + SIN_CODES

# 共享 CFG（坐标在半开区间 [x0,x1) x [y0,y1) 内互不重叠）


def R(x0, y0, x1, y1):
    return [(x0, y0), (x1, y0), (x1, y1), (x0, y1)]


def polys(*items):
    out = []
    for it in items:
        if len(it) == 4 and isinstance(it[0], (int, float)):
            out.append(R(*it))
        else:
            out.append(it)
    return out


def make_cfg(head_polys=None, armL_polys=None, armR_polys=None):
    hp = head_polys if head_polys is not None else [R(14, 1, 50, 33)]
    lp = armL_polys if armL_polys is not None else [R(11, 35, 22, 54)]
    rp = armR_polys if armR_polys is not None else [R(42, 14, 79, 74)]
    return dict(
        head=polys(*hp),
        armL=polys(*lp),
        armR=polys(*rp),
        legL=polys(R(18, 56, 29, 74)),
        legR=polys(R(30, 56, 40, 74)),
        shL=(18, 39), shR=(43, 39),
        handL=(18, 47), handR=(46, 51),
        hipL=(25, 58), hipR=(34, 58),
        neck=(31, 33),
    )


NEW_CFG = {code: make_cfg() for code in NEW_CODES}


class Pix:
    def __init__(self):
        self.c = {}

    def p(self, x, y, col):
        x, y = int(round(x)), int(round(y))
        if 0 <= x < 80 and 0 <= y < 80:
            self.c[(x, y)] = col

    def get(self, x, y):
        return self.c.get((int(x), int(y)))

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
        r = w // 2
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


def draw_legs(P, boot, boot_hi, pants):
    # 左腿（后侧） x in [20,29), 右腿（前侧） x in [30,40)
    P.rect(21, 56, 27, 67, pants)
    P.rect(20, 65, 28, 70, boot)
    P.rect(20, 68, 28, 70, OUTLINE)
    P.rect(21, 65, 27, 66, boot_hi)
    P.rect(31, 56, 37, 67, pants)
    P.rect(30, 65, 38, 70, boot)
    P.rect(30, 68, 38, 70, OUTLINE)
    P.rect(31, 65, 37, 66, boot_hi)


def draw_armL_base(P, sleeve, sleeve_sh, cuff):
    # 左臂严格画在 x in [15,21), y in [37,51]，外描边落在 x in [14,21] 均在 [11,22) 内
    P.line(18, 39, 18, 46, sleeve_sh, 6)
    P.line(18, 39, 17, 44, sleeve, 5)
    P.rect(15, 43, 20, 45, cuff)
    P.rect(15, 46, 20, 50, SKIN)
    P.rect(15, 48, 20, 50, SKIN_SH)


def draw_armR_base(P, sleeve, sleeve_sh, glove):
    # 右臂严格从 x >= 43 起画（外描边 x=42 在 [42,79) 内），连接 handR=(46,51)
    P.line(44, 39, 46, 49, sleeve_sh, 7)
    P.line(44, 39, 45, 47, sleeve, 5)
    P.rect(42, 46, 49, 48, OUTLINE)
    P.line(46, 49, 46, 51, glove, 6)
    P.rect(43, 50, 48, 52, glove)


def face_base(P, skin=SKIN, skin_sh=SKIN_SH, eye=OUTLINE, lash=False, blush=None, pupil=None):
    P._face = dict(skin=skin, skin_sh=skin_sh, eye=eye, pupil=pupil, lash=lash)
    P.rect(23, 19, 40, 30, skin)
    P.rect(24, 28, 40, 30, skin_sh)
    P.rect(40, 23, 41, 27, skin)
    # 眼睛：后眼 (27..28) 前眼 (34..35)
    P.rect(27, 23, 28, 26, eye)
    P.p(28, 23, WHITE)
    P.rect(34, 23, 36, 26, eye)
    P.p(35, 23, WHITE)
    if pupil:
        P.p(35, 25, pupil)
        P.p(28, 25, pupil)
    if lash:
        P.rect(33, 22, 37, 22, OUTLINE)
        P.p(38, 22, OUTLINE)
    P.p(32, 28, '#a96252' if not lash else '#c94f68')


def hair_cap(P, main, sh, hi, long_side=False):
    # 基础头发轮廓（头顶到刘海），画在 head poly x in [14,50), y in [1,33) 内
    P.ellipse(30, 15, 13, 11, main)
    P.rect(18, 11, 43, 18, main)
    P.rect(18, 11, 21, 27 if long_side else 23, sh)
    # 刘海锯齿
    P.poly([(21, 17), (25, 19), (27, 17), (30, 20), (33, 17), (36, 19), (40, 16), (41, 18), (21, 18)], main)
    P.rect(21, 12, 36, 13, hi)


def cape_back(P, main, sh, tip_zig=True):
    # 披风主体在 x in [5,11)（11 以下），用 y=33,34 横桥与躯干 x=24 相连（桥 y<35 不进 armL poly）
    P.rect(6, 33, 25, 34, main)
    P.rect(6, 35, 10, 53, main)
    P.rect(6, 35, 7, 53, sh)
    if tip_zig:
        P.poly([(6, 53), (11, 53), (9, 56), (7, 54)], main)
    else:
        P.rect(6, 51, 10, 55, main)


def torso_suit(P, main, sh, hi, belt='#5a3b28', buckle='#d9a441', skirt=False):
    # 躯干填充严格 x in [24,40), y in [34,54) -> 外描边 x in [23,41), y in [33,54)
    P.rect(24, 34, 39, 53, main)
    P.rect(24, 34, 27, 53, sh)
    P.rect(35, 35, 38, 45, hi)
    # 肩部覆盖块（x=22..23 与 39..40 属于 torso，桥接两侧手臂）
    P.rect(22, 35, 25, 38, main)
    P.rect(37, 35, 40, 38, main)
    P.rect(22, 35, 23, 35, sh)
    P.rect(24, 47, 39, 49, belt)
    P.rect(30, 47, 33, 49, buckle)
    if skirt:
        P.poly([(24, 50), (39, 50), (40, 54), (23, 54)], main)
    P.poly([(26, 34), (35, 34), (31, 38)], sh)


def draw_zodiac():
    # 16 ARIES 白羊座
    P = Pix()
    cape_back(P, '#b93628', '#8b251b')
    draw_legs(P, '#5d3426', '#8a5340', '#3c2b28')
    torso_suit(P, '#c9432e', '#962b1e', '#e86a4a', '#5d3426', '#e4c670')
    P.rect(29, 39, 33, 42, '#d9a441')
    draw_armL_base(P, '#c9432e', '#8f2a1e', '#d9a441')
    draw_armR_base(P, '#c9432e', '#8f2a1e', '#6b422b')
    P.line(44, 45, 50, 61, '#7d5234', 3)
    P.rect(43, 55, 58, 63, '#d9a441')
    P.rect(45, 56, 56, 62, '#c9432e')
    P.rect(46, 56, 54, 58, '#f0895e')
    P.rect(55, 56, 58, 63, '#e4c670')
    face_base(P)
    hair_cap(P, '#f5ead6', '#d6c5a6', '#fffaf0')
    for (cx, cy, r) in [(20, 11, 4), (25, 8, 5), (31, 7, 5), (37, 8, 5), (41, 11, 4)]:
        P.disc(cx, cy, r, '#f5ead6')
        P.disc(cx - 1, cy - 1, max(1, r - 2), '#fffaf0')
    P.rect(20, 18, 41, 19, '#c9432e')
    P.rect(30, 18, 33, 20, '#d9a441')
    for pts in [[(19, 16), (14, 14), (14, 8), (16, 3), (20, 4), (20, 7), (17, 8), (17, 12), (21, 13)],
                [(41, 16), (47, 14), (48, 8), (45, 3), (41, 4), (41, 7), (44, 8), (44, 12), (39, 13)]]:
        P.poly(pts, '#c9964e')
    for (lx, ly) in [(15, 10), (17, 5), (46, 10), (44, 5)]:
        P.rect(lx - 1, ly, lx + 1, ly + 1, '#8c5d28')
    P.save(os.path.join(OUT_DIR, 'ARIES.png'))

    # 17 TAURUS 金牛座
    P = Pix()
    cape_back(P, '#5e7f43', '#3f592d')
    draw_legs(P, '#4a3322', '#7b5539', '#3b2c20')
    torso_suit(P, '#7a5030', '#57381f', '#a16b42', '#3b2c20', '#d9a441')
    P.rect(28, 35, 35, 44, '#d9a441')
    P.rect(30, 37, 33, 42, '#b5832e')
    draw_armL_base(P, '#7a5030', '#5a3a22', '#d9a441')
    P.disc(17, 43, 5, '#d9a441')
    P.disc(17, 43, 4, '#8a5a36')
    P.disc(17, 43, 2, '#d9a441')
    P.p(14, 40, '#e4c670')
    draw_armR_base(P, '#7a5030', '#5a3a22', '#b58252')
    P.rect(42, 46, 57, 59, '#d9a441')
    P.rect(44, 48, 55, 57, '#b5832e')
    P.rect(45, 48, 54, 50, '#e4c670')
    P.poly([(54, 48), (64, 46), (61, 51), (55, 52)], '#f5ead6')
    P.poly([(54, 54), (64, 57), (60, 60), (54, 58)], '#f5ead6')
    face_base(P)
    hair_cap(P, '#7a4d2c', '#57351e', '#a16b42')
    P.rect(20, 17, 41, 19, '#5e7f43')
    for pts in [[(20, 11), (16, 9), (15, 4), (17, 2), (19, 6), (23, 9)],
                [(41, 11), (45, 9), (46, 4), (44, 2), (42, 6), (38, 9)]]:
        P.poly(pts, '#f5ead6')
    P.rect(38, 29, 41, 29, '#d9a441')
    P.save(os.path.join(OUT_DIR, 'TAURUS.png'))

    # 18 GEMINI 双子座
    P = Pix()
    cape_back(P, '#5d5470', '#3e384d')
    draw_legs(P, '#3c3448', '#655b78', '#2f283b')
    # 双拼袍：左青右黄
    torso_suit(P, '#3f9e8f', '#28685f', '#63c4b4', '#3e384d', '#e8c453')
    P.rect(32, 34, 39, 53, '#e8c453')
    P.rect(35, 35, 38, 44, '#f2d77a')
    P.rect(24, 47, 39, 49, '#3e384d')
    draw_armL_base(P, '#3f9e8f', '#28685f', '#e8c453')
    P.line(14, 49, 20, 41, '#dfe9e6', 3)
    P.rect(15, 47, 20, 49, '#e8c453')
    draw_armR_base(P, '#e8c453', '#b5912d', '#5d5470')
    P.line(45, 47, 55, 68, '#3f9e8f', 3)
    P.line(47, 46, 59, 63, '#f4efe6', 2)
    P.line(48, 49, 62, 56, '#e8c453', 3)
    P.line(50, 50, 62, 55, '#fffaf0', 1)
    P.rect(43, 48, 50, 50, '#d9a441')
    face_base(P)
    P.ellipse(30, 14, 13, 11, '#2d273d')
    P.rect(32, 4, 43, 18, '#e8c453')
    P.poly([(33, 5), (43, 11), (40, 18), (33, 18)], '#e8c453')
    P.poly([(21, 17), (25, 20), (28, 17), (31, 19), (34, 17), (38, 19), (40, 17)], '#2d273d')
    P.poly([(34, 17), (38, 19), (41, 17), (40, 15), (34, 15)], '#e8c453')
    P.rect(17, 12, 20, 26, '#2d273d')
    P.rect(24, 13, 25, 15, '#3f9e8f')
    P.rect(28, 12, 29, 14, '#e8c453')
    # 肩侧双子假面（x<=40 属 torso）
    P.rect(36, 35, 40, 39, '#f4efe6')
    P.p(37, 36, OUTLINE)
    P.p(39, 36, OUTLINE)
    P.save(os.path.join(OUT_DIR, 'GEMINI.png'))

    # 19 CANCER 巨蟹座
    P = Pix()
    cape_back(P, '#2f6d7e', '#1f4b57', tip_zig=False)
    draw_legs(P, '#2b4f5c', '#437988', '#233e48')
    torso_suit(P, '#d65a38', '#96371f', '#f08b6a', '#2f6d7e', '#f5eee2')
    P.rect(29, 38, 34, 43, '#f5eee2')
    P.rect(30, 39, 33, 42, '#2f6d7e')
    draw_armL_base(P, '#d65a38', '#96371f', '#f5eee2')
    P.disc(17, 44, 5, '#d65a38')
    P.disc(17, 44, 3, '#f08b6a')
    draw_armR_base(P, '#d65a38', '#96371f', '#d65a38')
    P.ellipse(49, 55, 7, 7, '#d65a38')
    P.poly([(52, 50), (63, 50), (62, 55), (52, 55)], '#d65a38')
    P.poly([(52, 58), (62, 62), (60, 66), (50, 61)], '#c44a2c')
    P.p(62, 51, '#f5eee2')
    P.p(61, 64, '#f5eee2')
    P.rect(46, 51, 50, 53, '#f08b6a')
    face_base(P)
    hair_cap(P, '#2f6d7e', '#1e4b58', '#4c93a6')
    P.ellipse(30, 12, 14, 9, '#d65a38')
    P.rect(16, 12, 45, 16, '#d65a38')
    P.rect(20, 8, 40, 10, '#f08b6a')
    P.rect(18, 14, 43, 15, '#f5eee2')
    P.rect(24, 4, 25, 8, '#f5eee2')
    P.rect(35, 4, 36, 8, '#f5eee2')
    P.rect(23, 2, 26, 4, '#2f6d7e')
    P.rect(34, 2, 37, 4, '#2f6d7e')
    P.p(24, 2, '#fffaf0')
    P.p(35, 2, '#fffaf0')
    P.save(os.path.join(OUT_DIR, 'CANCER.png'))

    # 20 LEO 狮子座
    P = Pix()
    cape_back(P, '#b8332a', '#87211b')
    draw_legs(P, '#5c3322', '#8c5236', '#8b3b22')
    torso_suit(P, '#e6a92e', '#b67917', '#f5c95c', '#5c3322', '#b8332a')
    P.disc(31, 41, 4, '#b67917')
    P.disc(31, 41, 2, '#b8332a')
    draw_armL_base(P, '#e6a92e', '#b67917', '#8b471e')
    draw_armR_base(P, '#e6a92e', '#b67917', '#e6a92e')
    P.ellipse(50, 54, 8, 7, '#e6a92e')
    P.rect(46, 48, 54, 53, '#f2c14e')
    P.p(52, 50, OUTLINE)
    P.rect(48, 57, 54, 59, '#b67917')
    for yy in (48, 53, 58):
        P.poly([(55, yy), (64, yy + 2), (56, yy + 4)], '#fffaf0')
    P.disc(30, 19, 15, '#8b471e')
    P.disc(30, 19, 12, '#b5622a')
    face_base(P)
    P.ellipse(31, 15, 10, 5, '#8b471e')
    P.rect(25, 15, 37, 17, '#b5622a')
    P.poly([(24, 8), (24, 3), (28, 6), (31, 2), (34, 6), (38, 3), (38, 8)], '#e6a92e')
    P.rect(25, 7, 37, 8, '#d9a441')
    P.p(31, 5, '#c94032')
    P.save(os.path.join(OUT_DIR, 'LEO.png'))

    # 21 VIRGO 处女座
    P = Pix()
    cape_back(P, '#4f8545', '#34612e', tip_zig=False)
    draw_legs(P, '#6b4b2c', '#8e6b45', '#34612e')
    torso_suit(P, '#4f8545', '#34612e', '#70a363', '#b3892f', '#e3bd54', skirt=True)
    P.poly([(28, 35), (35, 35), (36, 53), (27, 53)], '#f7f0dc')  # 奶白围裙
    P.rect(28, 47, 35, 49, '#e3bd54')
    draw_armL_base(P, '#4f8545', '#34612e', '#f7f0dc')
    for ox in (0, 3):
        P.line(15 + ox, 50, 17 + ox, 40, '#e3bd54', 1)
        P.rect(15 + ox, 39, 17 + ox, 42, '#f2d57e')
    draw_armR_base(P, '#4f8545', '#34612e', '#e3bd54')
    # 更醒目的大麦穗长杖
    P.line(44, 44, 52, 67, '#8a6337', 4)
    P.poly([(48, 49), (54, 54), (57, 64), (51, 63), (46, 56)], '#e3bd54')
    P.rect(51, 51, 54, 62, '#f4d77c')
    P.line(47, 53, 54, 61, '#b3892f', 1)
    P.poly([(48, 50), (43, 49), (46, 56)], '#4f8545')
    face_base(P)
    hair_cap(P, '#e3bd54', '#b3892f', '#f4d77c', long_side=True)
    P.rect(20, 24, 22, 33, '#e3bd54')
    P.rect(20, 28, 22, 28, '#b3892f')
    for (mx, my) in [(21, 11), (25, 8), (30, 7), (35, 8), (39, 11)]:
        P.rect(mx - 1, my - 1, mx + 1, my + 1, '#f2d57e')
    P.disc(23, 12, 2, '#9a86b8')
    P.disc(37, 11, 2, '#9a86b8')
    P.save(os.path.join(OUT_DIR, 'VIRGO.png'))

    # 22 LIBRA 天秤座
    P = Pix()
    cape_back(P, '#3c6fa8', '#284e7c')
    draw_legs(P, '#5e6b7c', '#9aa8b8', '#284e7c')
    torso_suit(P, '#e6eaee', '#a6b0bc', '#ffffff', '#d8ab45', '#3c6fa8')
    # 群青斜绶带
    P.line(25, 34, 37, 50, '#3c6fa8', 3)
    P.line(25, 34, 37, 50, '#6fa2dc', 1)
    draw_armL_base(P, '#e6eaee', '#a6b0bc', '#d8ab45')
    # 左手提小天平（严格 x in [11,21]）
    P.rect(12, 38, 20, 39, '#d8ab45')
    P.rect(15, 36, 17, 38, '#d8ab45')
    P.line(13, 39, 13, 43, '#d8ab45', 1)
    P.line(19, 39, 19, 43, '#d8ab45', 1)
    P.rect(11, 43, 15, 44, '#d8ab45')
    P.rect(17, 43, 20, 44, '#d8ab45')
    draw_armR_base(P, '#e6eaee', '#a6b0bc', '#d8ab45')
    P.line(44, 47, 55, 68, '#d8ab45', 5)
    P.line(46, 48, 56, 66, '#e6eaee', 4)
    P.line(46, 47, 54, 63, '#ffffff', 1)
    P.rect(42, 47, 51, 50, '#d8ab45')
    P.poly([(54, 66), (58, 68), (55, 70)], '#d8ab45')
    face_base(P)
    hair_cap(P, '#e6eaee', '#a6b0bc', '#ffffff')
    P.rect(15, 8, 47, 10, '#d8ab45')
    P.rect(29, 3, 32, 9, '#d8ab45')
    P.rect(15, 10, 17, 13, '#d8ab45')
    P.rect(44, 10, 46, 13, '#d8ab45')
    P.save(os.path.join(OUT_DIR, 'LIBRA.png'))

    # 23 SCORPIO 天蝎座
    P = Pix()
    cape_back(P, '#4a285e', '#2b173b', tip_zig=False)
    draw_legs(P, '#2b173b', '#4a285e', '#241233')
    torso_suit(P, '#4a285e', '#2b173b', '#7b48a1', '#241233', '#b8333e')
    # 标志性大蝎尾：在披风之后再画，x<=10 竖段、y<=34 勾回弯钩，桥 y=33..34 连背（x<=12 不进 head x>=14；x<=10 不进 armL x>=11）
    P.rect(8, 33, 24, 34, '#4a285e')
    P.line(8, 50, 6, 26, '#4a285e', 5)
    P.line(6, 26, 9, 18, '#4a285e', 5)
    P.line(9, 18, 12, 16, '#4a285e', 4)
    for (sx, sy) in [(7, 44), (6, 36), (8, 28), (10, 20)]:
        P.p(sx, sy, '#9a63c4')
    P.poly([(11, 17), (13, 22), (8, 21)], '#3ec9a7')
    draw_armL_base(P, '#4a285e', '#2b173b', '#7b48a1')
    draw_armR_base(P, '#4a285e', '#2b173b', '#3a214d')
    P.line(45, 48, 54, 62, '#7b48a1', 4)
    P.poly([(51, 58), (60, 61), (57, 68), (51, 64)], '#c9d2dc')
    P.poly([(57, 66), (59, 61), (61, 65)], '#3ec9a7')
    face_base(P, skin='#ecd8dc', skin_sh='#c9abb4', eye=OUTLINE, pupil='#7b48a1')
    P.ellipse(30, 12, 13, 9, '#4a285e')
    P.rect(18, 10, 43, 17, '#4a285e')
    P.poly([(19, 12), (16, 22), (22, 25), (24, 17)], '#4a285e')
    P.poly([(41, 11), (46, 18), (42, 22), (40, 17)], '#4a285e')
    P.rect(23, 17, 40, 18, '#2b173b')
    P.p(31, 19, '#3ec9a7')
    P.save(os.path.join(OUT_DIR, 'SCORPIO.png'))

    # 24 SAGITTARIUS 射手座
    P = Pix()
    P.rect(6, 33, 25, 34, '#5e3a1e')
    P.rect(6, 30, 10, 50, '#8d5b32')
    for ax in (6, 8, 10):
        P.line(ax, 32, ax - 1, 23, '#d6a147', 1)
        P.rect(ax - 2, 23, ax, 25, '#c94032')
    draw_legs(P, '#4e321e', '#7b5232', '#3f6d4e')
    torso_suit(P, '#3f6d4e', '#2b4d37', '#5d946c', '#5e3a1e', '#d6a147')
    P.line(25, 34, 37, 46, '#8d5b32', 2)
    draw_armL_base(P, '#3f6d4e', '#2b4d37', '#8d5b32')
    draw_armR_base(P, '#3f6d4e', '#2b4d37', '#8d5b32')
    # 标准 C 形反曲长弓：上弓臂向右上弯，下弓臂向右下弯，握把在 handR，弦拉到左后 nock 点 (44,50)，箭沿手臂方向射出
    P.poly([(47, 23), (53, 26), (59, 38), (55, 50), (59, 61), (51, 70), (48, 68), (54, 60), (50, 50), (54, 38), (49, 28)], '#8d5b32')
    P.line(48, 25, 56, 38, '#d6a147', 1)
    P.line(47, 23, 44, 50, '#f4efe6', 1)
    P.line(49, 68, 44, 50, '#f4efe6', 1)
    P.rect(48, 48, 54, 53, '#d6a147')  # 弓把金缠
    # 搭箭斜向右下沿手臂轴方向（从 nock (44,50) 指向 (61,62)）
    P.line(44, 50, 61, 62, '#d6a147', 2)
    P.poly([(59, 59), (65, 64), (58, 63)], '#e6eaee')
    P.rect(44, 48, 46, 51, '#c94032')
    face_base(P)
    hair_cap(P, '#b87c3e', '#855626', '#d8a361', long_side=True)
    P.poly([(20, 11), (14, 12), (15, 25), (18, 28), (19, 18)], '#b87c3e')
    P.rect(20, 16, 41, 18, '#c94032')
    P.poly([(20, 17), (16, 5), (19, 3), (23, 15)], '#c94032')
    P.save(os.path.join(OUT_DIR, 'SAGITTARIUS.png'))

    # 25 CAPRICORN 摩羯座
    P = Pix()
    P.rect(6, 33, 25, 34, '#2c5f63')
    P.poly([(6, 34), (10, 34), (10, 51), (11, 55), (6, 53), (5, 55), (6, 51)], '#2c5f63')
    for yy in (38, 43, 48):
        P.rect(6, yy, 9, yy, '#488d8a')
    draw_legs(P, '#434a52', '#6f7780', '#2c5f63')
    torso_suit(P, '#2c5f63', '#1e4548', '#488d8a', '#434a52', '#b08b4f')
    for yy in (37, 41, 45):
        P.line(26, yy, 37, yy, '#488d8a', 1)
        for xx in range(26, 38, 3):
            P.p(xx, yy + 1, '#1e4548')
    draw_armL_base(P, '#2c5f63', '#1e4548', '#b08b4f')
    draw_armR_base(P, '#2c5f63', '#1e4548', '#b08b4f')
    # 粗杆三叉戟 + 并排三股粗尖刺
    P.line(44, 44, 52, 67, '#b08b4f', 4)
    P.line(45, 45, 52, 65, '#d9b675', 1)
    P.rect(45, 55, 56, 59, '#d9a441')
    for ox in (0, 5, 10):
        P.line(45 + ox, 57, 48 + ox, 66, '#e6eaee', 3)
        P.p(49 + ox, 67, '#488d8a')
    P.rect(47, 60, 50, 63, '#3aa69b')  # 戟颈青色飘穗
    face_base(P)
    hair_cap(P, '#5d656e', '#434a52', '#8b949e')
    for pts in [[(20, 14), (14, 16), (14, 9), (16, 3), (21, 4), (20, 8), (17, 8), (18, 11), (22, 10)],
                [(40, 14), (46, 16), (47, 9), (44, 3), (39, 4), (40, 8), (43, 8), (42, 11), (38, 10)]]:
        P.poly(pts, '#a5834c')
    for (lx, ly) in [(15, 11), (17, 5), (45, 11), (43, 5)]:
        P.rect(lx, ly, lx + 1, ly + 1, '#6f542b')
    P.rect(23, 16, 39, 18, '#b08b4f')
    P.save(os.path.join(OUT_DIR, 'CAPRICORN.png'))

    # 26 AQUARIUS 水瓶座
    P = Pix()
    cape_back(P, '#3aa7c9', '#237593', tip_zig=True)
    draw_legs(P, '#e8f2f5', '#ffffff', '#237593')
    torso_suit(P, '#e8f2f5', '#b8d6e0', '#ffffff', '#237593', '#3aa7c9')
    P.poly([(25, 35), (38, 35), (36, 44), (28, 44)], '#3aa7c9')
    P.line(28, 38, 35, 40, '#9be0f0', 2)
    draw_armL_base(P, '#e8f2f5', '#b8d6e0', '#3aa7c9')
    draw_armR_base(P, '#e8f2f5', '#b8d6e0', '#3aa7c9')
    P.ellipse(49, 52, 6, 6, '#3aa7c9')
    P.ellipse(48, 51, 4, 4, '#6ccbe4')
    P.rect(46, 46, 51, 48, '#9be0f0')
    P.rect(54, 52, 57, 56, '#237593')
    P.line(56, 56, 67, 63, '#3aa7c9', 3)
    P.line(56, 55, 65, 60, '#9be0f0', 2)
    P.p(68, 64, '#e8f2f5')
    P.rect(65, 66, 67, 67, '#9be0f0')
    P.rect(63, 56, 65, 57, '#9be0f0')
    face_base(P)
    hair_cap(P, '#7fd4ea', '#47a8c7', '#bfeff8', long_side=True)
    P.rect(18, 23, 21, 32, '#7fd4ea')
    P.rect(39, 22, 42, 30, '#7fd4ea')
    P.rect(20, 16, 41, 17, '#e8f2f5')
    P.p(31, 16, '#3aa7c9')
    P.save(os.path.join(OUT_DIR, 'AQUARIUS.png'))

    # 27 PISCES 双鱼座
    P = Pix()
    P.rect(6, 33, 25, 34, '#36a69b')
    P.poly([(6, 34), (9, 34), (7, 42), (10, 49), (6, 54), (5, 46)], '#36a69b')
    draw_legs(P, '#f8f1e6', '#ffffff', '#e57b8c')
    torso_suit(P, '#36a69b', '#22716a', '#6ccbc2', '#22716a', '#e57b8c', skirt=True)
    # 胸前珊瑚粉大蝴蝶结
    P.poly([(31, 37), (26, 34), (26, 40)], '#e57b8c')
    P.poly([(31, 37), (36, 34), (36, 40)], '#e57b8c')
    P.rect(30, 36, 32, 38, '#dca84b')
    draw_armL_base(P, '#36a69b', '#22716a', '#f8f1e6')
    P.disc(17, 48, 2, '#e57b8c')
    draw_armR_base(P, '#36a69b', '#22716a', '#e57b8c')
    # 更醒目珊瑚灵珠杖
    P.line(45, 46, 51, 67, '#dca84b', 4)
    P.line(48, 55, 43, 59, '#e57b8c', 3)
    P.line(49, 57, 55, 60, '#e57b8c', 3)
    P.disc(50, 58, 5, '#dca84b')
    P.disc(50, 58, 4, '#f8f1e6')
    P.p(49, 56, '#ffffff')
    P.ellipse(46, 63, 3, 2, '#36a69b')
    P.ellipse(54, 62, 3, 2, '#e57b8c')
    face_base(P, blush=True)
    hair_cap(P, '#e57b8c', '#b55065', '#f6abb8', long_side=True)
    P.poly([(26, 8), (30, 6), (33, 16), (29, 18)], '#f8f1e6')
    P.rect(18, 22, 21, 32, '#e57b8c')
    P.rect(40, 22, 42, 31, '#e57b8c')
    P.ellipse(19, 15, 3, 2, '#36a69b')
    P.p(20, 15, OUTLINE)
    P.ellipse(41, 14, 3, 2, '#dca84b')
    P.p(40, 14, OUTLINE)
    P.save(os.path.join(OUT_DIR, 'PISCES.png'))


def draw_sins():
    # 28 PRIDE 傲慢
    P = Pix()
    cape_back(P, '#3a2358', '#241438', tip_zig=False)
    draw_legs(P, '#241438', '#4b3070', '#241438')
    torso_suit(P, '#4a2d70', '#311b4d', '#6e49a0', '#241438', '#e4c670', skirt=True)
    P.rect(22, 33, 40, 35, '#e4c670')
    P.rect(31, 38, 32, 45, '#e4c670')
    P.rect(28, 40, 35, 41, '#e4c670')
    draw_armL_base(P, '#4a2d70', '#311b4d', '#e4c670')
    draw_armR_base(P, '#4a2d70', '#311b4d', '#e4c670')
    P.line(44, 44, 52, 67, '#d9a441', 3)
    P.disc(50, 59, 4, '#e4c670')
    P.poly([(50, 54), (56, 60), (50, 66), (44, 60)], '#9b59d0')
    P.p(49, 59, '#f0d8ff')
    face_base(P, skin='#f2dfd6', skin_sh='#cfa99c', eye=OUTLINE, pupil='#8e44ad')
    hair_cap(P, '#8e5ab8', '#5e3785', '#b98be0', long_side=True)
    P.rect(19, 22, 22, 33, '#8e5ab8')
    P.rect(40, 22, 43, 33, '#8e5ab8')
    P.poly([(21, 11), (21, 3), (25, 7), (29, 2), (32, 6), (36, 2), (40, 7), (42, 3), (42, 11)], '#e4c670')
    P.rect(22, 9, 41, 11, '#d9a441')
    P.p(31, 8, '#9b59d0')
    P.save(os.path.join(OUT_DIR, 'PRIDE.png'))

    # 29 ENVY 嫉妒
    P = Pix()
    cape_back(P, '#1f6b52', '#124838')
    draw_legs(P, '#173f31', '#2b6b53', '#1f5a45')
    torso_suit(P, '#2e8b6b', '#1f624b', '#47b58f', '#173f31', '#d9c44a')
    for yy in (37, 41, 45):
        P.line(26, yy, 37, yy, '#47b58f', 1)
    draw_armL_base(P, '#2e8b6b', '#1f624b', '#d9c44a')
    P.disc(18, 48, 3, '#4ee0a8')
    draw_armR_base(P, '#2e8b6b', '#1f624b', '#2e8b6b')
    P.line(45, 48, 56, 65, '#4ee0a8', 3)
    P.line(47, 52, 52, 55, '#1a1412', 1)
    P.poly([(54, 62), (60, 68), (53, 66)], '#d9c44a')
    face_base(P, skin='#e3f0df', skin_sh='#b2cbb2', eye=OUTLINE, pupil='#f0d040')
    P.rect(24, 27, 40, 31, '#2e8b6b')
    P.rect(24, 27, 40, 27, '#1f624b')
    P.ellipse(30, 12, 13, 9, '#1f6b52')
    P.rect(18, 10, 43, 19, '#2e8b6b')
    P.poly([(20, 11), (14, 6), (15, 15), (21, 18)], '#2e8b6b')
    P.poly([(40, 11), (47, 6), (45, 15), (40, 18)], '#2e8b6b')
    P.rect(23, 17, 40, 20, '#1f6b52')
    for (sx, sy) in [(24, 12), (30, 9), (36, 12), (28, 14)]:
        P.p(sx, sy, '#d9c44a')
    P.save(os.path.join(OUT_DIR, 'ENVY.png'))

    # 30 WRATH 暴怒
    P = Pix()
    cape_back(P, '#8f1d1d', '#5c1111')
    draw_legs(P, '#222024', '#4a444c', '#2b272b')
    torso_suit(P, '#b52b25', '#7a1a17', '#e04a38', '#222024', '#8d8f98')
    # 胸肌块与伤痕
    P.rect(26, 36, 36, 42, '#d46b5a')
    P.line(28, 36, 34, 43, '#7a1a17', 1)
    draw_armL_base(P, '#b52b25', '#7a1a17', '#2b2a30')
    draw_armR_base(P, '#b52b25', '#7a1a17', '#2b2a30')
    P.line(44, 44, 52, 66, '#2b2a30', 4)
    P.poly([(45, 53), (61, 55), (64, 65), (55, 69), (47, 64)], '#b52b25')
    P.poly([(58, 56), (64, 59), (63, 65), (56, 68)], '#e8e4dc')
    P.rect(48, 56, 52, 61, '#e65b3a')
    P.disc(30, 16, 14, '#7a1a17')
    face_base(P, skin='#f0c6ad', skin_sh='#c9967e')
    P.rect(23, 18, 41, 22, '#2b2a30')
    P.poly([(25, 23), (39, 23), (38, 30), (26, 30)], '#3b3942')
    P.rect(26, 24, 29, 25, '#ff3b2f')
    P.rect(34, 24, 37, 25, '#ff3b2f')
    for tx in (28, 31, 34, 36):
        P.p(tx, 28, '#f4efe6')
    P.poly([(20, 17), (15, 3), (19, 3), (24, 14)], '#d8d2c4')
    P.poly([(40, 17), (45, 3), (42, 3), (37, 14)], '#d8d2c4')
    P.rect(23, 33, 41, 37, '#2b2a30')
    P.poly([(24, 34), (23, 29), (28, 33)], '#8d8f98')
    P.poly([(36, 33), (41, 29), (40, 35)], '#8d8f98')
    P.save(os.path.join(OUT_DIR, 'WRATH.png'))

    # 31 SLOTH 懒惰
    P = Pix()
    cape_back(P, '#6f7fa6', '#4d5b80', tip_zig=False)
    draw_legs(P, '#4d5b80', '#7d8bb0', '#6f7fa6')
    torso_suit(P, '#8e9ac0', '#6f7fa6', '#b8c2de', '#6f7fa6', '#e9eef7', skirt=True)
    P.p(28, 42, '#f4d57e')
    P.p(29, 41, '#8e9ac0')
    draw_armL_base(P, '#8e9ac0', '#6f7fa6', '#b8c2de')
    draw_armR_base(P, '#8e9ac0', '#6f7fa6', '#e9eef7')
    P.ellipse(51, 55, 9, 8, '#e9eef7')
    P.ellipse(49, 53, 6, 5, '#ffffff')
    P.rect(46, 58, 54, 59, '#b8c2de')
    P.rect(51, 53, 54, 56, '#8fa4d8')
    face_base(P, skin='#f0e6de', skin_sh='#d4c4bc')
    P.rect(26, 23, 30, 24, '#e0cfc4')
    P.rect(27, 25, 29, 25, OUTLINE)
    P.rect(33, 23, 37, 24, '#e0cfc4')
    P.rect(34, 25, 36, 25, OUTLINE)
    P.ellipse(30, 12, 13, 9, '#6f7fa6')
    P.poly([(22, 10), (16, 9), (14, 18), (18, 20), (22, 16)], '#6f7fa6')
    P.disc(15, 20, 3, '#f4efe6')
    P.rect(21, 17, 41, 20, '#9aa7ce')
    P.rect(33, 2, 37, 3, '#e9eef7')
    P.rect(33, 5, 37, 6, '#e9eef7')
    P.line(36, 3, 34, 5, '#e9eef7', 1)
    P.save(os.path.join(OUT_DIR, 'SLOTH.png'))

    # 32 GREED 贪婪
    P = Pix()
    cape_back(P, '#1e6b45', '#12472e')
    draw_legs(P, '#173d29', '#2e6e4a', '#1e4f35')
    torso_suit(P, '#258052', '#195e3b', '#3aa86c', '#173d29', '#e4c670')
    draw_armL_base(P, '#258052', '#195e3b', '#e4c670')
    P.rect(12, 39, 20, 49, '#d9a441')
    P.rect(13, 40, 19, 48, '#3a2c18')
    for by in (41, 44, 47):
        P.rect(14, by, 18, by, '#f4d57e')
        P.p(16, by, '#c94032')
    draw_armR_base(P, '#258052', '#195e3b', '#e4c670')
    P.ellipse(50, 56, 7, 7, '#d9a441')
    P.ellipse(50, 56, 5, 5, '#f4c84a')
    P.rect(46, 48, 54, 50, '#a67c1e')
    P.rect(48, 45, 53, 47, '#f4c84a')
    P.rect(48, 45, 49, 45, '#fff4b8')
    P.disc(58, 50, 3, '#f4c84a')
    P.disc(60, 58, 3, '#f4c84a')
    P.p(58, 50, '#fff4b8')
    P.rect(49, 53, 51, 59, '#a67c1e')
    face_base(P, eye='#e4c670')
    P.rect(27, 23, 29, 26, '#e4c670')
    P.p(28, 25, '#a67c1e')
    P.rect(34, 23, 36, 26, '#e4c670')
    P.p(35, 25, '#a67c1e')
    P.poly([(31, 28), (26, 30), (27, 31), (32, 29)], '#3b2a1c')
    P.poly([(32, 28), (38, 30), (37, 31), (32, 29)], '#3b2a1c')
    P.rect(18, 14, 43, 16, '#1e6b45')
    P.rect(21, 4, 40, 14, '#258052')
    P.rect(22, 5, 25, 12, '#3aa86c')
    P.rect(21, 12, 40, 13, '#d9a441')
    P.poly([(38, 12), (46, 4), (45, 12)], '#f4c84a')
    P.line(26, 34, 31, 40, '#e4c670', 2)
    P.line(37, 34, 32, 40, '#e4c670', 2)
    P.disc(31, 41, 3, '#f4c84a')
    P.rect(28, 39, 34, 42, '#f4c84a')
    P.p(30, 40, '#fff4b8')
    P.save(os.path.join(OUT_DIR, 'GREED.png'))

    # 33 GLUTTONY 暴食
    P = Pix()
    cape_back(P, '#5e3b52', '#422538', tip_zig=False)
    draw_legs(P, '#3b2833', '#634656', '#4e3244')
    torso_suit(P, '#8a5568', '#684052', '#a86d80', '#3b2833', '#e8b89a', skirt=True)
    P.ellipse(32, 48, 7, 5, '#a86d80')
    P.poly([(25, 33), (38, 33), (37, 44), (26, 44)], '#f8f1e6')
    P.p(31, 37, '#c94f45')
    P.p(33, 40, '#c94f45')
    draw_armL_base(P, '#8a5568', '#684052', '#e8b89a')
    P.ellipse(17, 46, 5, 3, '#e6a84c')
    P.rect(13, 47, 20, 49, '#6b3d22')
    P.ellipse(17, 50, 5, 3, '#d99438')
    P.p(15, 45, '#fff4d6')
    draw_armR_base(P, '#8a5568', '#684052', '#e8b89a')
    P.line(45, 49, 53, 61, '#e8d8be', 4)
    P.disc(52, 62, 3, '#f8efe0')
    P.disc(55, 61, 3, '#f8efe0')
    P.ellipse(48, 52, 7, 6, '#a85628')
    P.ellipse(47, 50, 5, 4, '#d48242')
    P.p(46, 49, '#f4b06a')
    face_base(P, skin='#d7b4c2', skin_sh='#b08a9a')
    P.rect(25, 25, 37, 31, '#2a1420')
    for tx in range(26, 37, 3):
        P.rect(tx, 25, tx + 1, 26, '#fffaf0')
        P.rect(tx + 1, 29, tx + 2, 30, '#fffaf0')
    P.p(38, 31, '#d48242')
    hair_cap(P, '#5e3b52', '#422538', '#8a5e78')
    P.ellipse(20, 6, 3, 4, '#c96a5a')
    P.ellipse(41, 6, 3, 4, '#c96a5a')
    P.poly([(24, 10), (31, 2), (38, 10)], '#fffaf0')
    P.rect(24, 9, 38, 11, '#f0e6d4')
    P.save(os.path.join(OUT_DIR, 'GLUTTONY.png'))

    # 34 LUST 色欲
    P = Pix()
    P.rect(6, 33, 25, 34, '#d94378')
    P.poly([(6, 34), (10, 34), (8, 43), (11, 52), (6, 55), (5, 44)], '#d94378')
    draw_legs(P, '#2b1420', '#5a2840', '#d94378')
    torso_suit(P, '#d94378', '#a82b59', '#f2759f', '#2b1420', '#e4c670', skirt=True)
    P.line(29, 35, 33, 53, '#2b1420', 1)
    draw_armL_base(P, '#d94378', '#a82b59', '#f2c6cf')
    P.poly([(14, 48), (11, 38), (16, 35), (20, 39), (20, 48)], '#e85d92')
    P.line(14, 48, 16, 36, '#e4c670', 1)
    P.line(14, 48, 19, 40, '#e4c670', 1)
    draw_armR_base(P, '#d94378', '#a82b59', '#3b1a2c')
    P.line(45, 46, 51, 63, '#e4c670', 2)
    P.poly([(49, 60), (45, 57), (46, 54), (50, 56), (53, 54), (56, 57), (53, 62), (51, 64)], '#d92f68')
    P.p(48, 57, '#ff9ec2')
    face_base(P, skin='#fce2df', skin_sh='#e4b4b5', eye=OUTLINE, lash=True, blush=True)
    P.rect(32, 28, 34, 29, '#c92d5b')
    hair_cap(P, '#d94378', '#9e2450', '#f2759f', long_side=True)
    P.rect(18, 20, 21, 31, '#d94378')
    P.rect(40, 20, 43, 31, '#d94378')
    P.poly([(21, 10), (18, 3), (23, 7)], '#8e1d46')
    P.poly([(40, 10), (43, 3), (38, 7)], '#8e1d46')
    P.rect(26, 33, 36, 34, '#e4c670')
    P.p(31, 35, '#d92f68')
    P.save(os.path.join(OUT_DIR, 'LUST.png'))


def main():
    draw_zodiac()
    draw_sins()
    # 2x 放大预览图（3 列星座 + 分块展示）
    scale = 2
    cell = 90 * scale
    cols = 7
    rows = 3
    sheet = Image.new('RGBA', (cols * cell, rows * (cell + 24)), (46, 48, 60, 255))
    d = ImageDraw.Draw(sheet)
    for i, code in enumerate(NEW_CODES):
        im = Image.open(os.path.join(OUT_DIR, code + '.png'))
        r, c = divmod(i, cols)
        x0, y0 = c * cell + 10, r * (cell + 24) + 6
        sheet.alpha_composite(im.resize((80 * scale, 80 * scale), Image.NEAREST), (x0, y0))
        d.line([(x0, y0 + 71 * scale), (x0 + 80 * scale, y0 + 71 * scale)], fill=(180, 160, 120, 255))
        d.text((x0 + 8, y0 + cell + 2), f'{28 and ""}{code} ({i})', fill=(255, 226, 150, 255))
    out = os.path.join(ROOT, 'tests', 'screenshots', '_new_bases_19.png')
    sheet.save(out)
    print('saved', len(NEW_CODES), 'sprites and preview ->', out)


# ---- 脸部开窗修正 ----
# hair_cap 的椭圆下缘延伸到 y=26，会把 face_base 画在 y=23..26 的眼睛整片盖住，
# 导致多数星座/宗罪角色只剩头盔/头发色块、看不出眼睛和朝向。保存前在头部多边形安全区
# (x in 26..40, y in 21..30) 内重新开一扇 3/4 朝右的脸窗（背眼在左 28..29、前眼在右 34..36、鼻/嘴靠右）。
def polish_face_open(P):
    f = getattr(P, '_face', None) or dict(skin=SKIN, skin_sh=SKIN_SH, eye=OUTLINE, pupil=None, lash=False)
    skin, skin_sh, eye_col = f['skin'], f['skin_sh'], f['eye']
    for y in range(21, 31):
        col = skin if y <= 28 else skin_sh
        for x in range(26, 41):
            P.p(x, y, col)
    # 背眼（左，2x4）
    P.rect(28, 23, 29, 26, OUTLINE)
    if eye_col != OUTLINE:
        P.rect(29, 24, 29, 25, eye_col)
    P.p(28, 23, WHITE)
    # 前眼（右，3x4 主视觉）
    P.rect(34, 23, 36, 26, OUTLINE)
    if f.get('pupil'):
        P.rect(34, 24, 35, 25, f['pupil'])
    elif eye_col != OUTLINE:
        P.p(35, 24, eye_col)
        P.p(35, 25, eye_col)
    P.p(35, 23, WHITE)
    if f.get('lash'):
        P.p(37, 22, OUTLINE)
        P.p(37, 23, OUTLINE)
    # 鼻尖高光与嘴（靠右，强化朝右视线）
    P.p(39, 26, '#d99c80')
    P.p(40, 25, skin)
    P.p(40, 26, skin)
    P.rect(33, 28, 34, 28, '#c92d5b' if f.get('lash') else '#b9655a')


_PIX_SAVE_ORIG = Pix.save


def _pix_save_polished(self, path):
    base = os.path.splitext(os.path.basename(path))[0]
    if base in NEW_CODES:
        polish_face_open(self)
    return _PIX_SAVE_ORIG(self, path)


Pix.save = _pix_save_polished


if __name__ == '__main__':
    main()
