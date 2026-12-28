# -*- coding: utf-8 -*-
"""Bake 56 articulated pixel-art action frames per MBTI character into compact sprite data.

Design grounded in the public 2D skills fetched for this project:
- pixel-art-sprites: 4-phase attack keys (wind-up, swing, contact, recovery), 6-frame run,
  2 hurt keys, silhouette readability, integer fixed bottom-center pivot, nearest-neighbour.
- pixelfx: act timeline (anticipation -> release pose -> impact hold -> recover), bent elbows
  (arms never rubber-stretch; body steps in via dx), inspect contact sheets & planted feet.
- create-game-assets: identity/palette locked from original asset, shared bottom-center pivot,
  contact sheet rendered over a contrasting arena background at game scale.
- pixelbolt: joint socket caps so rotated limbs never open gaps at shoulders/hips.

Output: src/frames.js (pure JS data; NO data:image URIs, NO external files needed at runtime).
"""
import base64
import json
import math
import os
import sys
from collections import Counter

from PIL import Image, ImageDraw, ImageFont

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from part_preview import ROOT, CODES, CFG, segment

CELL_W = 112
CELL_H = 112
ANCHOR_X = 56
ANCHOR_Y = 102          # ground contact baseline inside cell
GAME_SCALE = 1.4        # drawn at 112*1.4 ≈ 157 canvas px (matches legacy 80->112 mapping)


def detect_pil_sign():
    im = Image.new('L', (21, 21), 0)
    im.putpixel((15, 10), 255)  # east of centre (10,10)
    r = im.rotate(90, resample=Image.NEAREST, center=(10, 10))
    found = [(x, y) for y in range(21) for x in range(21) if r.getpixel((x, y)) > 0]
    assert len(found) == 1, found
    fx, fy = found[0]
    # Our screen-clockwise +90 takes east (5,0) -> south (0,+5).
    return 1 if (fx - 10, fy - 10) == (0, 5) else -1


def rot_layer_self_check():
    im = Image.new('L', (21, 21), 0)
    im.putpixel((15, 10), 255)  # east of centre (10,10)
    r = im.rotate(-90, resample=Image.NEAREST, center=(10, 10))
    found = [(x, y) for y in range(21) for x in range(21) if r.getpixel((x, y)) > 0]
    # PIL rotate(-90) should move east (5,0) to our screen-clockwise +90 -> south (0,+5)
    assert len(found) == 1 and found[0][1] == 15 and abs(found[0][0] - 10) <= 1, found


rot_layer_self_check()


def rot_pt(dx, dy, deg):
    r = math.radians(deg)
    c, s = math.cos(r), math.sin(r)
    return (dx * c - dy * s, dx * s + dy * c)


def at_screen_angle(deg, length):
    r = math.radians(deg)
    return (math.cos(r) * length, math.sin(r) * length)


# ---- Pose library: angles are absolute target direction on screen clock ----
# 0 = right (forward), -90 = up (12 o'clock), +90 = down (6 o'clock), 180/-180 = left (back).
# la_deg / ra_deg steer the hand grip point; ll_deg / rl_deg steer the foot point.
# t_ang = torso clockwise lean (+ leans forward), h_ang = head extra tilt, dx/dy = pelvis shift.
def P(t=0, h=0, la=80, ra=55, ll=88, rl=94, dx=0, dy=0):
    return dict(t=t, h=h, la=la, ra=ra, ll=ll, rl=rl, dx=dx, dy=dy)


POSE_ORDER = [
    'IDLE0', 'IDLE1',
    'RUN0', 'RUN1', 'RUN2', 'RUN3', 'RUN4', 'RUN5',
    'JUMP_UP', 'JUMP_APEX', 'FALL', 'LAND',
    'DASH0', 'DASH1', 'STEP', 'GUARD', 'PARRY',
    'A0_W', 'A0_S', 'A0_H', 'A0_R',
    'A1_W', 'A1_S', 'A1_H', 'A1_R',
    'A2_W', 'A2_S', 'A2_H', 'A2_R',
    'A3_W', 'A3_S', 'A3_H', 'A3_R',
    'UP_W', 'UP_H',
    'SW_W', 'SW_H',
    'AIR0_W', 'AIR0_H', 'AIR1_W', 'AIR1_H',
    'DIVE_W', 'DIVE_H',
    'CAST_W', 'CAST_FIRE', 'CAST_UP', 'CAST_DOWN',
    'ULT_W', 'ULT_FIRE', 'ULT_REC',
    'HURT0', 'HURT1', 'GBREAK',
    'UKEMI0', 'UKEMI1',
    'WIN',
]
assert len(POSE_ORDER) == 56, len(POSE_ORDER)
FR_IDX = {name: i for i, name in enumerate(POSE_ORDER)}

POSES = {
    # Idle & locomotion
    'IDLE0': P(t=0, h=0, la=96, ra=74, ll=88, rl=93, dx=0, dy=0),
    'IDLE1': P(t=1, h=-1, la=92, ra=68, ll=88, rl=93, dx=0, dy=1),
    # 6-frame run: opposite arm & leg, torso pitched forward
    'RUN0': P(t=15, h=-4, la=140, ra=32, ll=40, rl=134, dx=3, dy=3),
    'RUN1': P(t=17, h=-4, la=126, ra=46, ll=64, rl=114, dx=4, dy=5),
    'RUN2': P(t=14, h=-3, la=106, ra=66, ll=86, rl=64, dx=4, dy=0),
    'RUN3': P(t=15, h=-4, la=32, ra=140, ll=136, rl=40, dx=3, dy=3),
    'RUN4': P(t=17, h=-4, la=46, ra=126, ll=114, rl=64, dx=4, dy=5),
    'RUN5': P(t=14, h=-3, la=66, ra=106, ll=64, rl=86, dx=4, dy=0),
    # Jump / fall / land
    'JUMP_UP': P(t=10, h=-6, la=-32, ra=-58, ll=34, rl=66, dx=2, dy=-4),
    'JUMP_APEX': P(t=3, h=0, la=-144, ra=-22, ll=44, rl=72, dx=1, dy=-3),
    'FALL': P(t=-5, h=4, la=-136, ra=-26, ll=78, rl=102, dx=0, dy=-1),
    'LAND': P(t=18, h=-2, la=36, ra=24, ll=40, rl=124, dx=3, dy=12),
    # Dash / Youbu / Guard / Parry
    'DASH0': P(t=26, h=-6, la=160, ra=12, ll=32, rl=132, dx=6, dy=10),
    'DASH1': P(t=23, h=-5, la=148, ra=24, ll=50, rl=118, dx=5, dy=7),
    'STEP': P(t=28, h=-8, la=174, ra=162, ll=50, rl=132, dx=7, dy=9),
    'GUARD': P(t=7, h=2, la=-14, ra=-34, ll=78, rl=106, dx=-1, dy=5),
    'PARRY': P(t=-8, h=-4, la=130, ra=-30, ll=70, rl=114, dx=-2, dy=2),

    # J1 horizontal slash
    'A0_W': P(t=-14, h=4, la=4, ra=148, ll=80, rl=106, dx=-5, dy=4),
    'A0_S': P(t=14, h=-3, la=120, ra=22, ll=44, rl=124, dx=5, dy=5),
    'A0_H': P(t=25, h=-6, la=166, ra=-8, ll=30, rl=134, dx=14, dy=9),
    'A0_R': P(t=10, h=0, la=128, ra=42, ll=68, rl=106, dx=5, dy=3),
    # J2 upward diagonal backhand slash
    'A1_W': P(t=16, h=4, la=28, ra=64, ll=44, rl=120, dx=2, dy=8),
    'A1_S': P(t=-2, h=-8, la=128, ra=-26, ll=74, rl=104, dx=5, dy=-1),
    'A1_H': P(t=-10, h=-12, la=154, ra=-54, ll=80, rl=104, dx=10, dy=-7),
    'A1_R': P(t=2, h=-4, la=110, ra=-22, ll=86, rl=98, dx=3, dy=0),
    # J3 spinning slash: torso + distinct arm/leg poses (NO whole-portrait rotation)
    'A2_W': P(t=-22, h=8, la=-30, ra=148, ll=52, rl=124, dx=-6, dy=9),
    'A2_S': P(t=26, h=-8, la=-130, ra=12, ll=34, rl=136, dx=11, dy=6),
    'A2_H': P(t=32, h=-10, la=-150, ra=34, ll=28, rl=130, dx=14, dy=5),
    'A2_R': P(t=8, h=0, la=112, ra=66, ll=78, rl=100, dx=3, dy=2),
    # J4 heavy finisher cleave
    'A3_W': P(t=-24, h=10, la=138, ra=-134, ll=50, rl=122, dx=-8, dy=11),
    'A3_S': P(t=8, h=-6, la=80, ra=-24, ll=42, rl=126, dx=6, dy=7),
    'A3_H': P(t=30, h=-6, la=166, ra=26, ll=26, rl=138, dx=18, dy=12),
    'A3_R': P(t=14, h=2, la=130, ra=62, ll=64, rl=108, dx=6, dy=4),

    # W+J launcher (skyward rising strike)
    'UP_W': P(t=22, h=6, la=105, ra=96, ll=34, rl=128, dx=-3, dy=14),
    'UP_H': P(t=-8, h=-16, la=-44, ra=-90, ll=88, rl=106, dx=6, dy=-9),
    # S+J low sweep (one leg extended along the floor, torso leans back off the kick)
    'SW_W': P(t=20, h=2, la=50, ra=110, ll=38, rl=122, dx=0, dy=16),
    'SW_H': P(t=-26, h=10, la=156, ra=30, ll=72, rl=10, dx=-2, dy=23),

    # Air normals & dive
    'AIR0_W': P(t=-14, h=6, la=-10, ra=-96, ll=38, rl=68, dx=-2, dy=-4),
    'AIR0_H': P(t=22, h=-6, la=140, ra=32, ll=32, rl=62, dx=8, dy=-2),
    'AIR1_W': P(t=-16, h=4, la=-20, ra=140, ll=26, rl=44, dx=-3, dy=-6),
    'AIR1_H': P(t=16, h=-8, la=-158, ra=8, ll=36, rl=78, dx=7, dy=-4),
    'DIVE_W': P(t=-12, h=8, la=-70, ra=-88, ll=30, rl=58, dx=-2, dy=-6),
    'DIVE_H': P(t=44, h=-14, la=172, ra=150, ll=58, rl=98, dx=8, dy=4),

    # Skills (variants 0 / 1 / 2 + ult)
    'CAST_W': P(t=-8, h=3, la=6, ra=-18, ll=78, rl=100, dx=-3, dy=5),
    'CAST_FIRE': P(t=17, h=-3, la=4, ra=-2, ll=42, rl=122, dx=7, dy=5),
    'CAST_UP': P(t=-5, h=-12, la=12, ra=-88, ll=80, rl=100, dx=1, dy=-3),
    'CAST_DOWN': P(t=22, h=2, la=44, ra=30, ll=36, rl=124, dx=8, dy=11),
    'ULT_W': P(t=-16, h=8, la=150, ra=152, ll=48, rl=126, dx=-4, dy=9),
    'ULT_FIRE': P(t=-6, h=-14, la=-136, ra=-44, ll=62, rl=118, dx=2, dy=-6),
    'ULT_REC': P(t=10, h=-2, la=132, ra=42, ll=72, rl=106, dx=3, dy=4),

    # Hurt / guard-break / tech / win
    'HURT0': P(t=-24, h=-18, la=-128, ra=-42, ll=72, rl=108, dx=-4, dy=3),
    'HURT1': P(t=-32, h=-14, la=-154, ra=-26, ll=56, rl=96, dx=-6, dy=-2),
    'GBREAK': P(t=-28, h=22, la=52, ra=118, ll=64, rl=116, dx=-5, dy=15),
    'UKEMI0': P(t=34, h=-10, la=48, ra=42, ll=14, rl=30, dx=2, dy=18),
    'UKEMI1': P(t=46, h=-14, la=36, ra=30, ll=26, rl=40, dx=3, dy=16),
    'WIN': P(t=-4, h=-8, la=104, ra=-88, ll=84, rl=98, dx=0, dy=-2),
}


class CharacterBaker:
    def __init__(self, idx, code):
        self.idx, self.code = idx, code
        im, part_sets, meta = segment(idx, code)
        self.meta0 = meta
        # Palette: 24 colors from opaque pixels, no dithering
        opaque_pixels = []
        px = im.load()
        coords = []
        for y in range(80):
            for x in range(80):
                if px[x, y][3] > 0:
                    coords.append((x, y))
                    opaque_pixels.append(px[x, y][:3])
        pal_img = Image.new('RGB', (len(opaque_pixels), 1))
        pal_img.putdata(opaque_pixels)
        q = pal_img.quantize(colors=24, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE)
        pal_full = list(q.getpalette() or [])
        while len(pal_full) < 72:
            pal_full.append(0)
        self.palette = [(pal_full[i], pal_full[i + 1], pal_full[i + 2]) for i in range(0, 72, 3)]

        # Quantized RGBA layer per part (index-mapped for exact palette & tiny RLE)
        self.part_idx_imgs = {}
        self.part_rgba = {}

        for k, (s, _, _) in part_sets.items():
            li = Image.new('L', (80, 80), 255)  # 255 = transparent marker
            lip = li.load()
            for (x, y) in s:
                # nearest palette index for pixel's rgb
                r, g, b = px[x, y][:3]
                best_i, best_d = 0, 1e9
                for pi, (pr, pg, pb) in enumerate(self.palette):
                    d = (r - pr) ** 2 + (g - pg) ** 2 + (b - pb) ** 2
                    if d < best_d:
                        best_d, best_i = d, pi
                lip[x, y] = best_i
            self.part_idx_imgs[k] = li

        # Socket caps on torso & legs (drawn with palette indices so colours stay limited)
        ti = self.part_idx_imgs['torso'].copy()
        td = ImageDraw.Draw(ti)
        hip_cx, hip_cy = self.meta0['hipL'][0], round((self.meta0['hipL'][1] + self.meta0['hipR'][1]) / 2)
        # dominant torso colour just above hip (pants/skirt) & near shoulders (jacket)
        def dom_idx_near(cx, cy, rad, exclude_set):
            cc = Counter()
            for y in range(max(0, cy - rad), min(80, cy + rad + 1)):
                for x in range(max(0, cx - rad), min(80, cx + rad + 1)):
                    if (x, y) in exclude_set:
                        continue
                    v = ti.getpixel((x, y))
                    if v != 255:
                        cc[v] += 1
            return cc.most_common(1)[0][0] if cc else 0

        torso_pts = part_sets['torso'][0]
        hip_col = dom_idx_near(hip_cx, hip_cy - 3, 4, part_sets['legL'][0] | part_sets['legR'][0])
        shL = self.meta0['shL']
        shR = self.meta0['shR']
        shL_col = dom_idx_near(shL[0] + 2, shL[1] - 1, 3, part_sets['armL'][0])
        shR_col = dom_idx_near(shR[0] - 2, shR[1] - 1, 3, part_sets['armR'][0])
        td.ellipse((shL[0] - 3, shL[1] - 3, shL[0] + 3, shL[1] + 3), fill=shL_col)
        td.ellipse((shR[0] - 3, shR[1] - 3, shR[0] + 3, shR[1] + 3), fill=shR_col)
        # pelvic bridge block (under coat/skirt hem) so wide lunges never open crotch holes
        td.rectangle((self.meta0['hipL'][0] - 3, hip_cy - 5, self.meta0['hipR'][0] + 3, hip_cy + 3), fill=hip_col)
        # skirt hem stays on torso; don't overwrite opaque torso pixels below hem with block if non-leg
        self.part_idx_imgs['torso'] = ti

        for lk, hp in (('legL', self.meta0['hipL']), ('legR', self.meta0['hipR'])):
            li = self.part_idx_imgs[lk].copy()
            ld = ImageDraw.Draw(li)
            lcol = dom_idx_near(hp[0], hp[1] + 2, 3, set())
            ld.ellipse((hp[0] - 2, hp[1] - 2, hp[0] + 2, hp[1] + 2), fill=lcol)
            self.part_idx_imgs[lk] = li

        # Convert index layers to RGBA for crisp PIL rotation
        self.layers = {}
        for k, li in self.part_idx_imgs.items():
            out = Image.new('RGBA', (80, 80), (0, 0, 0, 0))
            op = out.load()
            lp = li.load()
            for y in range(80):
                for x in range(80):
                    v = lp[x, y]
                    if v != 255:
                        r, g, b = self.palette[v]
                        op[x, y] = (r, g, b, 255)
            self.layers[k] = out

        # Rest geometry
        self.H0 = ((self.meta0['hipL'][0] + self.meta0['hipR'][0]) / 2.0, hip_cy)
        self.foot_bottom = self.meta0['foot_bottom']
        self.OX = round(ANCHOR_X - self.H0[0])
        self.OY = round(ANCHOR_Y - self.foot_bottom)
        self.shL = tuple(self.meta0['shL'])
        self.shR = tuple(self.meta0['shR'])
        self.handL = tuple(self.meta0['handL'])
        self.handR = tuple(self.meta0['handR'])
        self.hipL = tuple(self.meta0['hipL'])
        self.hipR = tuple(self.meta0['hipR'])
        self.neck = tuple(self.meta0['neck'])

        # Foot rest reference point = centroid of lowest 4 rows of each leg set
        def foot_ref(ps):
            ys = [p[1] for p in ps]
            ym = max(ys)
            bot = [p for p in ps if p[1] >= ym - 3]
            fx = sum(p[0] for p in bot) / len(bot)
            fy = sum(p[1] for p in bot) / len(bot)
            return (fx, fy)
        self.footL = foot_ref(part_sets['legL'][0])
        self.footR = foot_ref(part_sets['legR'][0])

        self.rest_deg_armL = math.degrees(math.atan2(self.handL[1] - self.shL[1], self.handL[0] - self.shL[0]))
        self.rest_deg_armR = math.degrees(math.atan2(self.handR[1] - self.shR[1], self.handR[0] - self.shR[0]))
        self.rest_deg_legL = math.degrees(math.atan2(self.footL[1] - self.hipL[1], self.footL[0] - self.hipL[0]))
        self.rest_deg_legR = math.degrees(math.atan2(self.footR[1] - self.hipR[1], self.footR[0] - self.hipR[0]))
        self.len_armL = max(5.0, math.hypot(self.handL[0] - self.shL[0], self.handL[1] - self.shL[1]))
        self.len_armR = max(5.0, math.hypot(self.handR[0] - self.shR[0], self.handR[1] - self.shR[1]))

    def place_rotated_layer(self, canvas, layer, orig_pivot, target_cell_pt, screen_deg):
        """Exact affine mapping: out = target + R(theta) * (src - orig_pivot), no double rounding."""
        r = math.radians(screen_deg)
        c, s = math.cos(r), math.sin(r)
        # Inverse map for PIL: src = orig_pivot + R(-theta) * (out - target)
        a = c
        b = s
        cc = orig_pivot[0] - (target_cell_pt[0] * c + target_cell_pt[1] * s)
        d = -s
        e = c
        ff = orig_pivot[1] - (-target_cell_pt[0] * s + target_cell_pt[1] * c)
        warped = layer.transform((CELL_W, CELL_H), Image.AFFINE, (a, b, cc, d, e, ff), resample=Image.NEAREST)
        canvas.alpha_composite(warped, (0, 0))
        return warped

    def render(self, name):
        q = POSES[name]
        t_ang = q['t']
        body_dx, body_dy = q['dx'], q['dy']
        torso_ox = self.OX + body_dx
        torso_oy = self.OY + body_dy
        hip_c_cell = (self.H0[0] + torso_ox, self.H0[1] + torso_oy)

        def torso_pt_to_cell(p):
            rx, ry = rot_pt(p[0] - self.H0[0], p[1] - self.H0[1], t_ang)
            return (self.H0[0] + rx + torso_ox, self.H0[1] + ry + torso_oy)

        legL_piv_cell = (self.hipL[0] + self.OX + body_dx, self.hipL[1] + self.OY + body_dy)
        legR_piv_cell = (self.hipR[0] + self.OX + body_dx, self.hipR[1] + self.OY + body_dy)
        shL_c = torso_pt_to_cell(self.shL)
        shR_c = torso_pt_to_cell(self.shR)
        neck_c = torso_pt_to_cell(self.neck)

        legL_deg = q['ll'] - self.rest_deg_legL
        legR_deg = q['rl'] - self.rest_deg_legR
        armL_delta = q['la'] - self.rest_deg_armL
        armR_delta = q['ra'] - self.rest_deg_armR
        head_world = t_ang * 0.6 + q['h']

        cell = Image.new('RGBA', (CELL_W, CELL_H), (0, 0, 0, 0))
        self.place_rotated_layer(cell, self.layers['legL'], self.hipL, legL_piv_cell, legL_deg)
        self.place_rotated_layer(cell, self.layers['armL'], self.shL, shL_c, armL_delta)
        self.place_rotated_layer(cell, self.layers['legR'], self.hipR, legR_piv_cell, legR_deg)
        self.place_rotated_layer(cell, self.layers['torso'], self.H0, hip_c_cell, t_ang)
        self.place_rotated_layer(cell, self.layers['head'], self.neck, neck_c, head_world)
        self.place_rotated_layer(cell, self.layers['armR'], self.shR, shR_c, armR_delta)

        # Hand R grip world position in cell: shoulder_cell + arm length along target angle
        hrx, hry = at_screen_angle(q['ra'], self.len_armR)
        handR_cell = (shR_c[0] + hrx, shR_c[1] + hry)
        # Also compute left hand for optional off-hand FX
        hlx, hly = at_screen_angle(q['la'], self.len_armL)
        handL_cell = (shL_c[0] + hlx, shL_c[1] + hly)

        # Bounding box of non-transparent pixels
        alpha = cell.getchannel('A')
        bbox = alpha.getbbox() or (0, 0, 1, 1)
        hx_cell = round(handR_cell[0])
        hy_cell = round(handR_cell[1])
        hx2_cell = round(handL_cell[0])
        hy2_cell = round(handL_cell[1])
        return cell, dict(bbox=list(bbox), hx=hx_cell, hy=hy_cell, lx=hx2_cell, ly=hy2_cell)


# ---- Palette-index packing + scanline RLE (row-by-row horizontal runs) ----
def frame_to_pal_indices(baker, cell_rgba):
    """Map rendered RGBA cell pixels back to exact palette index (0..23); 255 = transparent."""
    # Fast nearest lookup via colour dict cache
    cache = {}
    pal = baker.palette
    out = bytearray(CELL_W * CELL_H)
    cp = cell_rgba.load()
    for y in range(CELL_H):
        for x in range(CELL_W):
            r, g, b, a = cp[x, y]
            if a == 0:
                out[y * CELL_W + x] = 255
            else:
                key = (r, g, b)
                idx = cache.get(key)
                if idx is None:
                    idx = min(range(len(pal)), key=lambda i: (pal[i][0] - r) ** 2 + (pal[i][1] - g) ** 2 + (pal[i][2] - b) ** 2)
                    cache[key] = idx
                out[y * CELL_W + x] = idx
    return out


def solid_run(row, x, w):
    v = row[x]
    n = 1
    while x + n < w and n < 64 and row[x + n] == v:
        n += 1
    return n


def rle_encode_frame_strict(pal_arr, bbox):
    """PackBits-style 3-kind RLE per row:
    header [x0,y0,w,h]; each row consumes exactly w pixels (no row marker).
      kind 0 (00xxxxxx): skip (len) transparent px, len=(t&63)+1
      kind 1 (01xxxxxx): literal run of (len) palette indices following token
      kind 2 (10xxxxxx): solid run of (len) px with 1 palette index byte following token
    """
    bx, by, bx1, by1 = bbox
    x0 = max(0, bx - 1); y0 = max(0, by - 1)
    x1 = min(CELL_W, bx1 + 1); y1 = min(CELL_H, by1 + 1)
    w = x1 - x0
    h = y1 - y0
    raw = bytearray((x0, y0, w, h))
    for y in range(y0, y1):
        row = pal_arr[y * CELL_W + x0: y * CELL_W + x1]
        x = 0
        while x < w:
            v = row[x]
            if v == 255:
                ln = 1
                while x + ln < w and row[x + ln] == 255 and ln < 64:
                    ln += 1
                raw.append((0 << 6) | (ln - 1))
                x += ln
                continue
            sl = solid_run(row, x, w)
            if sl >= 4:
                raw.append(0x80 | (sl - 1))
                raw.append(v)
                x += sl
                continue
            lx = x
            while x < w:
                if row[x] == 255:
                    break
                sl2 = solid_run(row, x, w)
                if sl2 >= 4:
                    break
                x += 1
                if x - lx >= 64:
                    break
            ln = x - lx
            raw.append(0x40 | (ln - 1))
            raw.extend(row[lx:x])
    return bytes(raw)


def rle_decode_verify(rec):
    x0, y0, w, h = rec[0], rec[1], rec[2], rec[3]
    p = 4
    out = bytearray([255]) * (w * h)
    for r in range(h):
        x = 0
        base = r * w
        while x < w:
            t = rec[p]; p += 1
            kind = t >> 6
            ln = (t & 63) + 1
            assert x + ln <= w, f'row overflow {x}+{ln}>{w}'
            if kind == 0:
                x += ln
            elif kind == 1:
                out[base + x: base + x + ln] = rec[p:p + ln]
                p += ln
                x += ln
            elif kind == 2:
                v = rec[p]; p += 1
                for k in range(ln):
                    out[base + x + k] = v
                x += ln
            else:
                raise AssertionError('bad kind 3')
        assert x == w
    assert p == len(rec), f'trailing bytes {len(rec) - p}'
    return out


def bake_all():
    out_frames_js = os.path.join(ROOT, 'src', 'frames.js')
    packs = []
    total_b64 = 0
    # Full 16-char contact sheet: 10 poses per row
    check_poses = ['IDLE0', 'RUN1', 'DASH0', 'A0_H', 'A2_S', 'A3_H', 'UP_H', 'SW_H', 'CAST_FIRE', 'ULT_FIRE']
    cw, ch = 118, 140
    sheet = Image.new('RGB', (len(check_poses) * cw, len(CODES) * ch), (36, 38, 48))
    sd = ImageDraw.Draw(sheet)

    for idx, code in enumerate(CODES):
        baker = CharacterBaker(idx, code)
        stream = bytearray()
        offs = []
        metas = []
        cells_cache = {}
        for fi, pname in enumerate(POSE_ORDER):
            cell, m = baker.render(pname)
            cells_cache[pname] = cell
            pal_arr = frame_to_pal_indices(baker, cell)
            rec = rle_encode_frame_strict(pal_arr, m['bbox'])
            # Strict lossless round-trip check: decoded non-padded content must equal source crop
            dec = rle_decode_verify(rec)
            rx0, ry0, rw, rh = rec[0], rec[1], rec[2], rec[3]
            for yy in range(rh):
                src_row = pal_arr[(ry0 + yy) * CELL_W + rx0: (ry0 + yy) * CELL_W + rx0 + rw]
                assert bytes(src_row) == bytes(dec[yy * rw:(yy + 1) * rw]), f'{code} {pname} row {yy} mismatch'
            offs.append(len(stream))
            stream.extend(rec)
            metas.append([m['hx'] - ANCHOR_X, ANCHOR_Y - m['hy'], m['lx'] - ANCHOR_X, ANCHOR_Y - m['ly']])
        offs.append(len(stream))
        b64 = base64.b64encode(bytes(stream)).decode('ascii')
        total_b64 += len(b64)
        packs.append(dict(pal=[list(c) for c in baker.palette], offs=offs, hands=metas, data=b64))
        print(f'{code}: stream={len(stream)}B b64={len(b64)}')

        # Contact sheet cell
        for ci, pname in enumerate(check_poses):
            sc = cells_cache[pname]
            # draw at native 1x centered on anchor so all 16 fit crisply
            slot_x = ci * cw + cw // 2
            ground_y = idx * ch + 118
            sd.line([(ci * cw + 4, ground_y), (ci * cw + cw - 4, ground_y)], fill=(115, 105, 88), width=1)
            px0 = round(slot_x - ANCHOR_X)
            py0 = round(ground_y - ANCHOR_Y)
            sheet.paste(sc, (px0, py0), sc)
            if ci == 0:
                sd.text((ci * cw + 2, idx * ch + 3), code, fill=(255, 226, 150))
            if idx == 0:
                pass
    # column header on first row band
    for ci, pname in enumerate(check_poses):
        sd.text((ci * cw + 22, 122), pname, fill=(210, 225, 255))

    for tag, sl in (('_poses_zodiac_12.png', slice(16, 28)), ('_poses_sins_7.png', slice(28, 35))):
        sub = Image.new('RGB', (len(check_poses) * cw, (sl.stop - sl.start) * ch), (36, 38, 48))
        sub.paste(sheet.crop((0, sl.start * ch, sheet.width, sl.stop * ch)), (0, 0))
        sdt = ImageDraw.Draw(sub)
        for ci, pname in enumerate(check_poses):
            sdt.text((ci * cw + 14, (sl.stop - sl.start) * ch - 18), pname, fill=(210, 225, 255))
        sub.save(os.path.join(ROOT, 'tests', 'screenshots', tag))
    sheet_path = os.path.join(ROOT, 'tests', 'screenshots', '_poses16_all.png')
    sheet.save(sheet_path)

    js = (
        '// AUTO-GENERATED by tools/bake_sprites.py — 35 characters x 56 articulated pixel frames.\n'
        '// Fixed bottom-center pivot (56,102) in 112x112 cells; hand grip offsets relative to pivot.\n'
        'const SPRITE_FRAME_CONFIG = ' + json.dumps(dict(cellW=CELL_W, cellH=CELL_H, ax=ANCHOR_X, ay=ANCHOR_Y, scale=GAME_SCALE)) + ';\n'
        'const SPRITE_POSE_NAMES = ' + json.dumps(POSE_ORDER, separators=(',', ':')) + ';\n'
        'const SPRITE_FRAME_PACK = ' + json.dumps(packs, separators=(',', ':')) + ';\n'
    )
    with open(out_frames_js, 'w', encoding='utf-8', newline='\n') as f:
        f.write(js)
    print('Total base64 chars:', total_b64, '-> src/frames.js bytes:', os.path.getsize(out_frames_js))
    print('Saved contact sheet:', sheet_path)


if __name__ == '__main__':
    if '--preview' in sys.argv:
        pass
    else:
        bake_all()
        sys.exit(0)
