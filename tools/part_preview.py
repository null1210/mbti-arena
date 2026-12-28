# -*- coding: utf-8 -*-
"""Per-character anatomical part segmentation (explicit, hand-verified anchors).
All coordinates are in the normalized 80x80 space where every character faces RIGHT
(NATIVE_LEFT characters are horizontally flipped once before slicing).
"""
from PIL import Image, ImageDraw
from collections import deque
import os

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CODES = ['INTJ','INTP','ENTJ','ENTP','INFJ','INFP','ENFJ','ENFP',
         'ISTJ','ISFJ','ESTJ','ESFJ','ISTP','ISFP','ESTP','ESFP',
         'ARIES','TAURUS','GEMINI','CANCER','LEO','VIRGO',
         'LIBRA','SCORPIO','SAGITTARIUS','CAPRICORN','AQUARIUS','PISCES',
         'PRIDE','ENVY','WRATH','SLOTH','GREED','GLUTTONY','LUST']
NATIVE_LEFT = [False, True, True, False, True, True, False, False,
               True, False, True, True, True, False, False, False] + [False] * 19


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


# Each entry: head (polys), armL, armR, legL, legR (polys),
# shL, shR (shoulder pivots), hipL, hipR (leg pivots), handL, handR (grip ref point), neck (head pivot).
CFG = {
    'INTJ': dict(
        head=polys(R(17, 3, 48, 32)), shL=(24, 35), shR=(38, 35),
        armL=polys(R(7, 26, 25, 53)), armR=polys(R(37, 24, 55, 52)),
        handL=(15, 34), handR=(48, 28),
        hipL=(26, 58), hipR=(36, 58), legL=polys(R(18, 57, 32, 72)), legR=polys(R(33, 57, 45, 72)),
        neck=(31, 31),
    ),
    'INTP': dict(
        head=polys(R(19, 3, 63, 32)), shL=(39, 37), shR=(56, 37),
        armL=polys(R(30, 35, 43, 56)), armR=polys(R(53, 33, 71, 55)),
        handL=(37, 47), handR=(61, 40),
        hipL=(41, 59), hipR=(51, 59), legL=polys(R(32, 59, 47, 72)), legR=polys(R(48, 59, 61, 72)),
        neck=(47, 33),
    ),
    'ENTJ': dict(
        head=polys(R(29, 3, 56, 31)), shL=(35, 35), shR=(50, 36),
        armL=polys(R(27, 32, 39, 53)), armR=polys(R(50, 31, 72, 49)),
        handL=(35, 47), handR=(66, 39),
        hipL=(40, 56), hipR=(50, 56), legL=polys(R(33, 56, 45, 71)), legR=polys(R(46, 56, 61, 71)),
        neck=(43, 32),
    ),
    'ENTP': dict(
        head=polys(R(18, 3, 49, 33)), shL=(23, 36), shR=(42, 36),
        armL=polys(R(9, 34, 28, 50)), armR=polys(R(42, 14, 69, 49)),
        handL=(15, 40), handR=(50, 37),
        hipL=(27, 60), hipR=(36, 60), legL=polys(R(18, 60, 32, 74)), legR=polys(R(33, 60, 45, 74)),
        neck=(33, 33),
    ),
    'INFJ': dict(
        head=polys(R(24, 3, 53, 33)), shL=(31, 35), shR=(47, 35),
        armL=polys(R(14, 33, 34, 63)), armR=polys(R(45, 30, 65, 60)),
        handL=(23, 50), handR=(50, 39),
        hipL=(33, 64), hipR=(44, 64), legL=polys(R(27, 64, 38, 76)), legR=polys(R(39, 64, 53, 76)),
        neck=(40, 33),
    ),
    'INFP': dict(
        head=polys(R(28, 3, 64, 39)), shL=(35, 38), shR=(50, 38),
        armL=polys(R(28, 35, 38, 53)), armR=polys(R(45, 35, 58, 52)),
        handL=(32, 47), handR=(47, 43),
        hipL=(41, 62), hipR=(50, 62), legL=polys(R(36, 62, 47, 71)), legR=polys(R(48, 62, 56, 71)),
        neck=(44, 35),
    ),
    'ENFJ': dict(
        head=polys(R(27, 3, 51, 32)), shL=(29, 37), shR=(47, 38),
        armL=polys(R(12, 25, 31, 49)), armR=polys(R(46, 38, 51, 47), R(50, 41, 67, 56)),
        handL=(18, 31), handR=(62, 50),
        hipL=(33, 62), hipR=(45, 62), legL=polys(R(25, 62, 39, 76)), legR=polys(R(40, 62, 55, 76)),
        neck=(39, 33),
    ),
    'ENFP': dict(
        head=polys(R(13, 3, 44, 32)), shL=(22, 35), shR=(36, 35),
        armL=polys(R(8, 17, 24, 42)), armR=polys(R(37, 26, 55, 43), R(50, 10, 64, 32)),
        handL=(16, 26), handR=(54, 24),
        hipL=(25, 50), hipR=(34, 50), legL=polys(R(8, 51, 26, 66)), legR=polys(R(27, 51, 50, 66)),
        neck=(29, 33),
    ),
    'ISTJ': dict(
        head=polys(R(29, 3, 56, 32)), shL=(35, 36), shR=(47, 36),
        armL=polys(R(35, 38, 46, 52)), armR=polys(R(44, 33, 70, 52)),
        handL=(44, 46), handR=(61, 40),
        hipL=(39, 58), hipR=(50, 58), legL=polys(R(33, 58, 45, 71)), legR=polys(R(46, 58, 59, 71)),
        neck=(42, 33),
    ),
    'ISFJ': dict(
        head=polys(R(18, 3, 58, 35)), shL=(27, 37), shR=(44, 38),
        armL=polys(R(10, 32, 29, 50)), armR=polys(R(42, 37, 62, 61)),
        handL=(19, 38), handR=(51, 51),
        hipL=(25, 63), hipR=(35, 63), legL=polys(R(19, 63, 30, 71)), legR=polys(R(31, 63, 41, 71)),
        neck=(36, 34),
    ),
    'ESTJ': dict(
        head=polys(R(27, 3, 51, 32)), shL=(28, 37), shR=(50, 37),
        armL=polys(R(20, 34, 34, 54), R(34, 44, 41, 54)), armR=polys(R(44, 33, 58, 54)),
        handL=(37, 48), handR=(49, 46),
        hipL=(33, 63), hipR=(44, 63), legL=polys(R(26, 63, 39, 76)), legR=polys(R(40, 63, 53, 76)),
        neck=(39, 33),
    ),
    'ESFJ': dict(
        head=polys(R(17, 3, 46, 33)), shL=(27, 38), shR=(41, 38),
        armL=polys(R(22, 37, 37, 53)), armR=polys(R(38, 33, 59, 53)),
        handL=(35, 46), handR=(49, 40),
        hipL=(32, 63), hipR=(41, 63), legL=polys(R(28, 63, 37, 76)), legR=polys(R(38, 63, 49, 76)),
        neck=(33, 34),
    ),
    'ISTP': dict(
        head=polys(R(34, 3, 62, 31)), shL=(38, 36), shR=(55, 36),
        armL=polys(R(31, 33, 41, 56)), armR=polys(R(56, 20, 73, 50)),
        handL=(36, 50), handR=(65, 28),
        hipL=(40, 59), hipR=(52, 59), legL=polys(R(33, 59, 46, 69)), legR=polys(R(47, 59, 61, 69)),
        neck=(48, 32),
    ),
    'ISFP': dict(
        head=polys(R(14, 3, 47, 32)), shL=(24, 36), shR=(40, 36),
        armL=polys(R(19, 33, 28, 46)), armR=polys(R(39, 33, 63, 48)),
        handL=(22, 40), handR=(58, 40),
        hipL=(28, 58), hipR=(38, 58), legL=polys(R(23, 58, 33, 68)), legR=polys(R(34, 58, 45, 68)),
        neck=(31, 33),
    ),
    'ESTP': dict(
        head=polys([ (19,3),(58,3),(56,25),(51,37),(21,37),(18,22) ]), shL=(29, 44), shR=(47, 44),
        armL=polys(R(11, 38, 32, 58)), armR=polys(R(46, 28, 64, 54)),
        handL=(17, 44), handR=(57, 34),
        hipL=(34, 62), hipR=(46, 62), legL=polys(R(27, 62, 41, 76)), legR=polys(R(42, 62, 60, 76)),
        neck=(39, 40),
    ),
    'ESFP': dict(
        head=polys(R(13, 3, 45, 32)), shL=(22, 38), shR=(32, 38),
        armL=polys(R(15, 34, 26, 54)),
        armR=polys([(30,34),(46,25),(59,11),(71,17),(55,41),(40,48),(31,45)]),
        handL=(20, 48), handR=(63, 22),
        hipL=(26, 60), hipR=(32, 60), legL=polys(R(20, 59, 28, 72)), legR=polys(R(29, 59, 38, 72)),
        neck=(28, 33),
    ),
}


def point_in_poly(x, y, poly):
    inside = False
    j = len(poly) - 1
    for i in range(len(poly)):
        xi, yi = poly[i]
        xj, yj = poly[j]
        if ((yi > y) != (yj > y)) and (x < (xj - xi) * (y - yi) / ((yj - yi) or 1e-9) + xi):
            inside = not inside
        j = i
    return inside


def in_polys(x, y, ps):
    return any(point_in_poly(x, y, p) for p in ps)


def mask_of(ps):
    m = [False] * 6400
    for y in range(80):
        for x in range(80):
            if in_polys(x, y, ps):
                m[y * 80 + x] = True
    return m


def nearest_opaque(px, x, y, max_r=6):
    best, bd = None, 1e9
    for dy in range(-max_r, max_r + 1):
        for dx in range(-max_r, max_r + 1):
            xx, yy = x + dx, y + dy
            if 0 <= xx < 80 and 0 <= yy < 80 and px[xx, yy][3] > 0:
                d = dx * dx + dy * dy
                if d < bd:
                    bd, best = d, (xx, yy)
    return best


def flood(seed, allowed, px, conn8=True):
    if seed is None or not allowed[seed[1] * 80 + seed[0]]:
        return set()
    out = {seed}
    q = deque([seed])
    steps = [(-1,-1),(0,-1),(1,-1),(-1,0),(1,0),(-1,1),(0,1),(1,1)] if conn8 else \
            [(0,-1),(-1,0),(1,0),(0,1)]
    while q:
        x, y = q.popleft()
        for dx, dy in steps:
            nx, ny = x + dx, y + dy
            if 0 <= nx < 80 and 0 <= ny < 80:
                idx = ny * 80 + nx
                if allowed[idx] and (nx, ny) not in out and px[nx, ny][3] > 0:
                    out.add((nx, ny))
                    q.append((nx, ny))
    return out


def _segment_base(idx, code):
    im = Image.open(os.path.join(ROOT, 'assets', 'characters', code + '.png')).convert('RGBA')
    if NATIVE_LEFT[idx]:
        im = im.transpose(Image.FLIP_LEFT_RIGHT)
    px = im.load()
    c = CFG[code]

    head_allowed = mask_of(c['head'])
    if code == 'ENFP':
        # 左侧袖口色块不并入头部图层，留给 armL 洪泛
        for yy in range(22, 34):
            for xx in range(0, 19):
                head_allowed[yy * 80 + xx] = False
    head_set = flood(nearest_opaque(px, c['neck'][0], c['neck'][1] - 12), head_allowed, px)

    def build_part(ps, seed_pt, exclude):
        allowed = mask_of(ps)
        for i in range(6400):
            if i in exclude:
                allowed[i] = False
        st = flood(nearest_opaque(px, seed_pt[0], seed_pt[1]), allowed, px)
        if len(st) < 8:
            st = {(x, y) for y in range(80) for x in range(80)
                  if allowed[y * 80 + x] and px[x, y][3] > 0}
        # Include detached small prop pixels inside the poly that are close (<=4px) to the flooded limb,
        # so separated gloves/butterflies don't stay glued to torso in mid-air.
        changed = True
        st_set = set(st)
        while changed:
            changed = False
            for y in range(80):
                for x in range(80):
                    if px[x, y][3] > 0 and allowed[y * 80 + x] and (x, y) not in st_set:
                        near = any((x + dx, y + dy) in st_set
                                   for dx in range(-3, 4) for dy in range(-3, 4)
                                   if abs(dx) + abs(dy) <= 4)
                        if near:
                            st_set.add((x, y))
                            changed = True
        return st_set

    exclude = set(head_set) | { (y * 80 + x) for (x, y) in head_set }
    ex_idx = {y * 80 + x for (x, y) in head_set}
    armL_set = build_part(c['armL'], c['shL'], ex_idx)
    ex_idx |= {y * 80 + x for (x, y) in armL_set}
    armR_set = build_part(c['armR'], c['shR'], ex_idx)

    ex_idx |= {y * 80 + x for (x, y) in armR_set}
    legL_set = build_part(c['legL'], c['hipL'], ex_idx)
    ex_idx |= {y * 80 + x for (x, y) in legL_set}
    legR_set = build_part(c['legR'], c['hipR'], ex_idx)

    all_pts = {(x, y) for y in range(80) for x in range(80) if px[x, y][3] > 0}
    torso_set = all_pts - head_set - armL_set - armR_set - legL_set - legR_set

    parts = {
        'head': (head_set, c['neck'][0], c['neck'][1]),
        'torso': (torso_set, c['hipL'][0], c['hipL'][1]),
        'armL': (armL_set, c['shL'][0], c['shL'][1]),
        'armR': (armR_set, c['shR'][0], c['shR'][1]),
        'legL': (legL_set, c['hipL'][0], c['hipL'][1]),
        'legR': (legR_set, c['hipR'][0], c['hipR'][1]),
    }
    foot_bot = max(y for (x, y) in (legL_set | legR_set))
    meta = dict(
        cx=round((c['hipL'][0] + c['hipR'][0]) / 2), foot_bottom=foot_bot,
        neck=list(c['neck']), hipL=list(c['hipL']), hipR=list(c['hipR']),
        shL=list(c['shL']), shR=list(c['shR']),
        handL=list(c['handL']), handR=list(c['handR']),
    )
    return im, parts, meta


if __name__ == '__main__':
    sheet = Image.new('RGBA', (4 * 140, 4 * 160), (42, 40, 50, 255))
    d = ImageDraw.Draw(sheet)
    cols = {'head': (255, 225, 80, 255), 'torso': (240, 240, 240, 255),
            'armL': (80, 220, 255, 255), 'armR': (255, 110, 220, 255),
            'legL': (110, 255, 120, 255), 'legR': (90, 140, 255, 255)}
    for idx, code in enumerate(CODES):
        im, parts, meta = segment(idx, code)
        ox, oy = (idx % 4) * 140 + 20, (idx // 4) * 160 + 10
        out = Image.new('RGBA', (80, 80), (0, 0, 0, 0))
        op = out.load()
        for k, (s, _, _) in parts.items():
            for (x, y) in s:
                op[x, y] = cols[k]
        out = out.resize((120, 120), Image.NEAREST)
        sheet.paste(out, (ox, oy), out)
        d.text((ox + 26, oy + 126), f"{code} {len(parts['legL'])+len(parts['legR'])}L", fill=(255, 230, 180))
    sheet.save(os.path.join(ROOT, 'tests', 'screenshots', '_parts16.png'))
    print('saved _parts16.png')


# ---- 新 19 角色切分配置 ----
try:
    from gen_new_bases import NEW_CFG as _NEW_CFG
except ImportError:
    from tools.gen_new_bases import NEW_CFG as _NEW_CFG
CFG.update(_NEW_CFG)

# ---- 原生朝右归一化 ----
# 8x 像素网格实测：0 INTJ、3 ENTP、5 INFP 经旧 NATIVE_LEFT 预翻转后，SEG_HEAD 面部仍朝左，
# 而 POSES 的手臂角全部以“朝右”为前方。直接在切分结果上把图像与部件一起水平镜像，
# 并交换 L/R 标签，使 armR/shR/handR 重新成为右前方主臂，烘焙出的全部 35 人帧统一原生朝右。
SEG_MIRROR_TO_RIGHT = {0, 3, 5}


def _mirror_pts(pts):
    return {(79 - x, y) for (x, y) in pts}


def _mx(pt):
    return [79 - int(pt[0]), int(pt[1])]


def _paint_eye_dots(im, parts, coords, col):
    hs = parts['head'][0]
    for (x, y, hl) in coords:
        if (x, y) not in hs:
            continue
        if hl:
            im.putpixel((x, y), (255, 250, 236, 255))
        else:
            im.putpixel((x, y), col)


def segment(idx, code):
    im, parts, meta = _segment_base(idx, code)
    if idx not in SEG_MIRROR_TO_RIGHT:
        im = im.copy()
        if idx == 13:  # ISFP：长刘海下露出两颗深棕眼睛，视线略偏右
            _paint_eye_dots(im, parts, [(29,25,False),(30,25,False),(29,26,False),(30,26,False),
                                        (34,25,False),(35,25,False),(34,26,False),(35,26,False)], (46, 34, 26))
        return im, parts, meta
    im2 = im.transpose(Image.FLIP_LEFT_RIGHT)
    head_s = _mirror_pts(parts['head'][0])
    torso_s = _mirror_pts(parts['torso'][0])
    arm_new_l = _mirror_pts(parts['armR'][0])
    arm_new_r = _mirror_pts(parts['armL'][0])
    leg_new_l = _mirror_pts(parts['legR'][0])
    leg_new_r = _mirror_pts(parts['legL'][0])
    hipL2, hipR2 = _mx(meta['hipR']), _mx(meta['hipL'])
    shL2, shR2 = _mx(meta['shR']), _mx(meta['shL'])
    handL2, handR2 = _mx(meta['handR']), _mx(meta['handL'])
    neck2 = _mx(meta['neck'])
    foot_bot = max(y for (x, y) in (leg_new_l | leg_new_r))
    parts2 = {
        'head': (head_s, neck2[0], neck2[1]),
        'torso': (torso_s, hipL2[0], hipL2[1]),
        'armL': (arm_new_l, shL2[0], shL2[1]),
        'armR': (arm_new_r, shR2[0], shR2[1]),
        'legL': (leg_new_l, hipL2[0], hipL2[1]),
        'legR': (leg_new_r, hipR2[0], hipR2[1]),
    }
    meta2 = dict(
        cx=round((hipL2[0] + hipR2[0]) / 2), foot_bottom=foot_bot,
        neck=neck2, hipL=hipL2, hipR=hipR2,
        shL=shL2, shR=shR2, handL=handL2, handR=handR2,
    )
    if idx == 5:  # INFP 小蝴蝶：在原有两处眼位加深并提亮眼神光，卷发不再糊掉脸
        _paint_eye_dots(im2, parts2, [(30,28,False),(31,28,False),(30,29,False),(31,29,True),
                                      (38,28,True),(39,28,False),(38,29,False),(39,29,False)], (54, 44, 38))
    return im2, parts2, meta2
