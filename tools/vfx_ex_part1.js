// ================= 四技(L+U) / 超必杀(W+I) / 极意奥义(S+I) 专属像素视觉模块 (style 500..639) =================
// 硬边平涂色块 + 1~2px 深色描边：零渐变、零光晕模糊、零齿轮/铭牌/装饰方格/空文字标签/水印。
// 剑箭戟钩沿真实飞行速度方向 rotate；灵鱼保持正立朝向真实游动方向；法阵预警/激活与判定窗口严格同步。

  function drawTridentPx(g, len, shaftCol, headCol, hiCol) {
    const L = len, tip = L * 0.68;
    boxPx(g, -L * 0.58, -2.5, L * 1.12, 5, shaftCol);
    rectPx(g, -L * 0.52, -1.5, L * 0.9, 2, hiCol);
    boxPx(g, L * 0.18, -8, 6, 16, '#e4c670');
    pxShape(g, [[L * 0.32, -16], [L * 0.46, -16], [L * 0.52, -11], [L * 0.44, -6], [L * 0.32, -6]], headCol, COLORS.outline);
    pxShape(g, [[L * 0.32, 16], [L * 0.46, 16], [L * 0.52, 11], [L * 0.44, 6], [L * 0.32, 6]], headCol, COLORS.outline);
    pxShape(g, [[L * 0.28, -4], [tip - 8, -4], [tip, 0], [tip - 8, 4], [L * 0.28, 4]], headCol, COLORS.outline);
    pxPoly(g, [[L * 0.4, -2], [tip - 8, -2], [tip - 4, 0]], hiCol);
    rectPx(g, L * 0.3, -16, 4, 11, hiCol);
    rectPx(g, L * 0.3, 5, 4, 11, hiCol);
  }

  function drawCrossSwordPx(g, len, bladeCol, bevelCol, guardCol, gemCol) {
    const L = len;
    boxPx(g, -L * 0.5, -3.5, L * 0.3, 7, '#4a3538');
    pxShape(g, [[-L * 0.62, 0], [-L * 0.52, -7], [-L * 0.44, 0], [-L * 0.52, 7]], gemCol, COLORS.outline);
    pxShape(g, [[-L * 0.22, -L * 0.34], [L * 0.0, -L * 0.3], [L * 0.02, -L * 0.21], [-L * 0.17, -L * 0.2]], guardCol, COLORS.outline);
    pxShape(g, [[-L * 0.22, L * 0.34], [L * 0.0, L * 0.3], [L * 0.02, L * 0.21], [-L * 0.17, L * 0.2]], guardCol, COLORS.outline);
    boxPx(g, -L * 0.22, -L * 0.22, 11, L * 0.44, guardCol);
    drawEnergyOrb(g, -L * 0.18, 0, 5.5, gemCol, COLORS.cream, '#ffffff');
    const tipX = L * 0.62, shoulder = L * 0.0;
    pxShape(g, [[shoulder, -11], [tipX - 20, -10], [tipX, 0], [tipX - 20, 10], [shoulder, 11]], bladeCol, COLORS.outline);
    pxPoly(g, [[shoulder, 0], [tipX - 14, 0], [tipX - 2, 0], [tipX - 18, 6], [shoulder, 8]], bevelCol);
    rectPx(g, shoulder + 4, -2, Math.max(4, Math.round(tipX - shoulder - 18)), 3, COLORS.cream);
  }

  function drawPrismLancePx(g, len, main, hi, core) {
    const h = len * 0.5;
    pxShape(g, [[h, 0], [h * 0.35, -13], [-h * 0.55, -10], [-h * 0.85, 0], [-h * 0.55, 10], [h * 0.35, 13]], main, COLORS.outline);
    pxPoly(g, [[h - 3, 0], [h * 0.35, -10], [-h * 0.5, -7], [0, 0]], hi);
    pxPoly(g, [[h - 2, 0], [-h * 0.5, 0], [0, 3]], core);
    boxPx(g, -h * 0.36, -16, 5, 32, '#bf9a44');
    pixelDiamondMark(g, h * 0.3, 0, 4, core, null);
  }

  function drawFlaskPx(g, r, liqCol, liqHi, glassCol) {
    const s = r / 15;
    pxShape(g, [[-5 * s, -r * 1.3], [5 * s, -r * 1.3], [5 * s, -r * 0.4], [r * 0.95, r * 0.75], [r * 0.7, r * 1.05], [-r * 0.7, r * 1.05], [-r * 0.95, r * 0.75], [-5 * s, -r * 0.4]], glassCol, COLORS.outline);
    pxPoly(g, [[-r * 0.45, -r * 0.05], [r * 0.45, -r * 0.05], [r * 0.82, r * 0.74], [r * 0.6, r * 0.9], [-r * 0.6, r * 0.9], [-r * 0.82, r * 0.74]], liqCol);
    rectPx(g, -r * 0.38, -r * 0.02, r * 0.76, 3, liqHi);
    boxPx(g, -7 * s, -r * 1.42, 14 * s, 5 * s, liqHi);
    rectPx(g, -r * 0.62, r * 0.25, 3, 3, COLORS.cream);
    rectPx(g, r * 0.18, r * 0.45, 3, 3, COLORS.cream);
    rectPx(g, -r * 0.2, r * 0.68, 4, 4, liqHi);
  }

  function drawGiftPx(g, s, boxCol, ribCol) {
    boxPx(g, -s * 0.5, -s * 0.42, s, s * 0.86, boxCol);
    rectPx(g, -s * 0.5, -s * 0.4, s, 4, boxCol);
    boxPx(g, -s * 0.56, -s * 0.5, s * 1.12, s * 0.2, boxCol, COLORS.outline);
    rectPx(g, -s * 0.12, -s * 0.48, s * 0.24, s * 0.92, ribCol);
    rectPx(g, -s * 0.5, -s * 0.06, s, s * 0.2, ribCol);
    pxShape(g, [[0, -s * 0.5], [-s * 0.3, -s * 0.88], [-s * 0.4, -s * 0.66], [-s * 0.12, -s * 0.46]], ribCol, COLORS.outline);
    pxShape(g, [[0, -s * 0.5], [s * 0.3, -s * 0.88], [s * 0.4, -s * 0.66], [s * 0.12, -s * 0.46]], ribCol, COLORS.outline);
    rectPx(g, -3, -s * 0.56, 6, 6, COLORS.cream);
  }

  function drawCaliperPx(g, len) {
    const L = len;
    boxPx(g, -L * 0.62, -3.5, L * 1.24, 7, '#3f6073');
    for (let i = 0; i < 11; i++) rectPx(g, -L * 0.56 + i * L * 0.105, -3, 2, (i % 5 === 0 ? 5 : 3), '#e4c670');
    boxPx(g, L * 0.38, -L * 0.34, 8, L * 0.32, '#c3d3d8');
    boxPx(g, L * 0.38, 2, 8, L * 0.26, '#c3d3d8');
    boxPx(g, -L * 0.2, -L * 0.32, 14, L * 0.66, '#8d8f8d');
    rectPx(g, -L * 0.2 + 3, -L * 0.26, 8, 4, '#e4c670');
    boxPx(g, -L * 0.15, -L * 0.12, 7, L * 0.12, '#8d8f8d');
    boxPx(g, -L * 0.15, L * 0.02, 7, L * 0.11, '#8d8f8d');
  }

  function drawHammerPx(g, r) {
    boxPx(g, -r * 2.1, -3, r * 2.4, 6, '#5a3d28');
    boxPx(g, r * 0.05, -r * 0.95, r * 1.45, r * 1.9, '#8d8f8d');
    rectPx(g, r * 0.1, -r * 0.9, r * 1.35, 4, '#e2e6ea');
    rectPx(g, r * 0.62, -r * 0.95, 6, r * 1.9, '#d8664f');
    boxPx(g, -r * 0.1, -r * 1.05, 7, r * 2.1, '#e4c670');
  }

  function drawSkateboardPx(g, r, withFlame) {
    if (withFlame) {
      pxShape(g, [[-r * 1.2, -5], [-r * 2.5, -9], [-r * 2.0, -3], [-r * 2.9, 0], [-r * 2.0, 4], [-r * 2.5, 9], [-r * 1.2, 5]], '#d9482b', COLORS.outline);
      pxShape(g, [[-r * 1.3, -3], [-r * 2.2, 0], [-r * 1.3, 3]], '#ffd76e', null);
    }
    pxShape(g, [[-r * 1.55, -1], [-r * 1.18, -8], [r * 1.18, -8], [r * 1.55, -1], [r * 1.1, 4], [-r * 1.1, 4]], '#d8a03a', COLORS.outline);
    pxPoly(g, [[-r * 1.1, 0], [r * 1.1, 0], [r * 0.95, 3], [-r * 0.95, 3]], '#c44a36');
    pixelDisc(g, -r * 0.76, 7, r * 0.32 + 1.5, COLORS.outline);
    pixelDisc(g, -r * 0.76, 7, r * 0.32, '#f5ead0');
    pixelDisc(g, r * 0.76, 7, r * 0.32 + 1.5, COLORS.outline);
    pixelDisc(g, r * 0.76, 7, r * 0.32, '#f5ead0');
  }

  function drawNutRingPx(g, r, spin) {
    g.save();
    g.rotate(spin);
    const hex = (rad) => {
      const pts = [];
      for (let i = 0; i < 6; i++) {
        const a = i * Math.PI / 3;
        pts.push([Math.cos(a) * rad, Math.sin(a) * rad]);
      }
      return pts;
    };
    pxShape(g, hex(r * 1.12), '#8d96a3', COLORS.outline);
    pxPoly(g, hex(r * 0.88), '#c3cbd6');
    pixelDisc(g, 0, 0, r * 0.48 + 2, '#7d8590');
    pixelDisc(g, 0, 0, r * 0.44, COLORS.outline);
    rectPx(g, -r * 0.25, -r * 0.36, r * 0.4, 3, '#e8edf2');
    for (let i = 0; i < 6; i++) {
      const a = (i + 0.5) * Math.PI / 3;
      rectPx(g, Math.cos(a) * r * 0.96 - 2, Math.sin(a) * r * 0.96 - 2, 4, 4, i % 2 ? '#e4c670' : '#f5f8fb');
    }
    g.restore();
  }

  function drawSunflowerPx(g, r, spin, petals) {
    g.save();
    g.rotate(spin);
    const n = petals || 13;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      drawPetalBlade(g, Math.cos(a) * r * 0.45, Math.sin(a) * r * 0.45, r * 0.82, r * 0.46, a, '#f5c231', '#fff0a6');
    }
    pixelDisc(g, 0, 0, r * 0.62 + 2, COLORS.outline);
    pixelDisc(g, 0, 0, r * 0.62, '#5b3a1e');
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2 + 0.3;
      rectPx(g, Math.cos(a) * r * 0.4 - 1.5, Math.sin(a) * r * 0.4 - 1.5, 3, 3, '#d8a03a');
    }
    pixelDisc(g, 0, 0, r * 0.2, '#3d2712');
    g.restore();
  }

  function drawSunDiscPx(g, r, spin) {
    g.save();
    g.rotate(spin);
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      const ca = Math.cos(a), sa = Math.sin(a), pa = a + Math.PI / 2;
      const ro = r * 1.38, ri = r * 0.78, hw = r * 0.2;
      pxShape(g, [[ca * ro, sa * ro], [ca * ri + Math.cos(pa) * hw, sa * ri + Math.sin(pa) * hw], [ca * ri - Math.cos(pa) * hw, sa * ri - Math.sin(pa) * hw]], i % 2 ? '#e08b1d' : '#f5bd45', COLORS.outline);
    }
    pixelDisc(g, 0, 0, r * 0.85 + 2, COLORS.outline);
    pixelDisc(g, 0, 0, r * 0.85, '#e08b1d');
    pixelDisc(g, 0, 0, r * 0.64, '#ffd24a');
    pixelDisc(g, 0, 0, r * 0.42, '#fff3c4');
    g.restore();
  }

  function drawButterflyPx(g, r, bodyCol, w1, w2, phase) {
    const open = 0.38 + 0.62 * Math.abs(Math.sin(phase));
    for (const s of [-1, 1]) {
      pxShape(g, [[s * 2, -r * 0.2], [s * r * 1.25, -r * 1.35 * open], [s * r * 1.45, -r * 0.35 * open], [s * r * 0.45, r * 0.15]], w1, COLORS.outline);
      pxShape(g, [[s * 2, r * 0.05], [s * r * 1.0, r * 0.45 * open], [s * r * 0.85, r * 1.05 * open], [s * 2, r * 0.75]], w2, COLORS.outline);
      rectPx(g, s * r * 0.85 - 2, -r * 0.75 * open - 2, 4, 4, COLORS.cream);
    }
    boxPx(g, -2.5, -r * 0.95, 5, r * 1.95, bodyCol);
    pxLine(g, -1, -r * 0.9, -r * 0.45, -r * 1.4, bodyCol, 2);
    pxLine(g, 1, -r * 0.9, r * 0.45, -r * 1.4, bodyCol, 2);
  }

  function drawBalloonPx(g, r, bodyCol, hiCol, hotAir) {
    if (hotAir) {
      pxLine(g, -r * 0.45, r * 0.85, -r * 0.38, r * 1.65, '#3b3130', 2);
      pxLine(g, r * 0.45, r * 0.85, r * 0.38, r * 1.65, '#3b3130', 2);
      boxPx(g, -r * 0.42, r * 1.6, r * 0.84, r * 0.5, '#9c6b3e');
      pxShape(g, [[-4, r * 1.05], [0, r * 1.5], [4, r * 1.05]], '#f5c231', null);
    } else {
      pxLine(g, 0, r * 1.08, 3, r * 1.48, '#3b3130', 2);
      pxLine(g, 3, r * 1.48, -2, r * 1.9, '#3b3130', 2);
      pxShape(g, [[0, r * 0.85], [-4, r * 1.14], [4, r * 1.14]], bodyCol, COLORS.outline);
    }
    pixelDisc(g, 0, -r * 0.1, r + 2, COLORS.outline);
    pixelDisc(g, 0, -r * 0.1, r, bodyCol);
    pixelEllipse(g, -r * 0.3, -r * 0.42, Math.max(3, r * 0.22), Math.max(4, r * 0.3), hiCol);
    rectPx(g, r * 0.4, r * 0.2, 3, 4, hiCol);
  }

  function drawCrescentPx(g, r, withPearl) {
    pxShape(g, [
      [r * 0.1, -r * 1.3], [r * 0.75, -r * 1.05], [r * 1.15, -r * 0.4], [r * 1.15, r * 0.4], [r * 0.75, r * 1.05], [r * 0.1, r * 1.3],
      [r * 0.42, r * 0.7], [r * 0.55, 0], [r * 0.42, -r * 0.7],
    ], '#3c76a8', COLORS.outline);
    pxLine(g, r * 0.3, -r * 1.05, r * 0.85, -r * 0.4, '#bce8f7', 3);
    pxLine(g, r * 0.85, -r * 0.4, r * 0.85, r * 0.4, '#bce8f7', 3);
    pxLine(g, r * 0.85, r * 0.4, r * 0.3, r * 1.05, '#bce8f7', 3);
    if (withPearl) drawEnergyOrb(g, r * 0.55, 0, r * 0.38, '#fff0a6', '#ffffff', '#ffffff');
  }

  function drawRamHornsPx(g, r, hornCol) {
    const left = [[-r * 0.18, r * 0.3], [-r * 0.75, r * 0.4], [-r * 1.15, -r * 0.05], [-r * 1.0, -r * 0.7], [-r * 0.45, -r * 0.85], [-r * 0.32, -r * 0.48]];
    for (const s of [-1, 1]) {
      const pts = left.map((p) => [p[0] * s, p[1]]);
      pxRibbon(g, pts, Math.max(5, Math.round(r * 0.3)), hornCol, COLORS.cream);
    }
  }

  // 正立灵鱼：局部 X 乘以方向 dir（不用 canvas scale(-1,1)），俯仰角钳制在 ±0.85 rad，腹部永朝上不翻车。
  function drawDirFishPx(g, r, dir, pitch, bodyCol, bellyCol, finCol, phase, starry) {
    const sgn = dir >= 0 ? 1 : -1;
    g.save();
    g.rotate(Math.max(-0.85, Math.min(0.85, pitch)));
    const wag = Math.sin(phase) * r * 0.24 * sgn;
    pxShape(g, [
      [-r * 0.62 * sgn, -r * 0.12], [-r * 1.28 * sgn, -r * 0.52 + wag], [-r * 1.08 * sgn, wag], [-r * 1.28 * sgn, r * 0.52 + wag], [-r * 0.62 * sgn, r * 0.14],
    ], finCol, COLORS.outline);
    pxShape(g, [[-r * 0.38 * sgn, -r * 0.48], [-r * 0.08 * sgn, -r * 0.92], [r * 0.26 * sgn, -r * 0.5]], finCol, COLORS.outline);
    pxShape(g, [
      [r * 1.12 * sgn, 0], [r * 0.72 * sgn, -r * 0.46], [r * 0.05 * sgn, -r * 0.6], [-r * 0.56 * sgn, -r * 0.34], [-r * 0.72 * sgn, 0],
      [-r * 0.56 * sgn, r * 0.34], [r * 0.05 * sgn, r * 0.52], [r * 0.72 * sgn, r * 0.4],
    ], bodyCol, COLORS.outline);
    pxPoly(g, [[-r * 0.44 * sgn, r * 0.16], [r * 0.62 * sgn, r * 0.14], [r * 0.42 * sgn, r * 0.34], [-r * 0.32 * sgn, r * 0.3]], bellyCol);
    pxShape(g, [[r * 0.05 * sgn, r * 0.06], [-r * 0.22 * sgn, r * 0.36], [-r * 0.34 * sgn, r * 0.08]], finCol, COLORS.outline);
    rectPx(g, r * 0.6 * sgn - 2, -r * 0.18 - 2, 5, 5, COLORS.outline);
    rectPx(g, r * 0.6 * sgn - 1, -r * 0.18 - 2, 2, 2, COLORS.cream);
    if (starry) {
      for (let k = 0; k < 3; k++) rectPx(g, (-r * 0.32 + k * r * 0.24) * sgn - 1, -r * 0.24 + (k % 2) * 4, 3, 3, COLORS.cream);
    }
    g.restore();
  }

  function drawPinwheelPx(g, r, spin) {
    const cols = ['#e8564a', '#f5c842', '#3ea8e8', '#7cc86a'];
    g.save();
    g.rotate(spin);
    for (let i = 0; i < 4; i++) {
      const a = i * Math.PI * 0.5;
      const c = Math.cos(a), s = Math.sin(a);
      const ca = Math.cos(a + 0.85), sa = Math.sin(a + 0.85);
      pxShape(g, [[0, 0], [c * r * 1.3, s * r * 1.3], [ca * r * 1.35, sa * r * 1.35]], cols[i], COLORS.outline);
      pxLine(g, c * r * 0.2, s * r * 0.2, c * r * 1.1, s * r * 1.1, COLORS.cream, 2);
    }
    drawEnergyOrb(g, 0, 0, r * 0.2, COLORS.brassHi, COLORS.cream, COLORS.cream);
    g.restore();
  }

  function drawNotePx(g, s, beamed, col) {
    g.save();
    g.scale(s, s);
    // 八分音符头（斜椭圆块）+ 音符杆 + 符尾/连梁
    pxShape(g, [[-9, 2], [-3, -3], [7, -2], [9, 4], [3, 8], [-7, 7]], col, COLORS.outline);
    boxPx(g, 5, -24, 4, 27, col);
    if (beamed) {
      pxShape(g, [[7, -26], [28, -31], [30, -6], [25, -4], [24, -21], [7, -16]], col, COLORS.outline);
      pxShape(g, [[25, -12], [31, -13], [31, -4], [23, -3], [23, 3], [16, 5], [21, -1]], col, COLORS.outline);
    } else {
      pxShape(g, [[8, -24], [19, -18], [20, -6], [14, -9], [12, -16], [8, -17]], col, COLORS.outline);
    }
    g.restore();
  }

  function drawSoundWavePx(g, r, main, hi) {
    pxRibbon(g, [[-r * 1.1, -r * 1.1], [r * 0.2, -r * 0.75], [r * 0.95, 0], [r * 0.2, r * 0.75], [-r * 1.1, r * 1.1]], Math.max(5, Math.round(r * 0.3)), main, hi);
    pxRibbon(g, [[-r * 1.5, -r * 1.5], [-r * 0.4, -r * 1.05], [-r * 0.2, -r * 0.8]], Math.max(3, Math.round(r * 0.18)), hi, null);
    pxRibbon(g, [[-r * 1.5, r * 1.5], [-r * 0.4, r * 1.05], [-r * 0.2, r * 0.8]], Math.max(3, Math.round(r * 0.18)), hi, null);
  }

  // 爆裂视觉环（behavior 3）：双层扩散硬边像素环 + 8 枚主题菱晶/星点碎屑 + 中心十字闪光，快收不拖泥带水。
  function drawExtraBurstVfx(g, x, y, r, prog, idx, tag, fx) {
    const p = clamp(prog, 0, 1);
    const rad = Math.max(8, Math.round(r * (0.24 + 0.86 * p)));
    pxRing(g, x, y, rad + 3, COLORS.outline, 6);
    pxRing(g, x, y, rad, tag >= 2 ? fx.hi : fx.main, 3);
    if (p < 0.72) pxRing(g, x, y, Math.round(rad * 0.64), COLORS.cream, 2);
    const shards = 8;
    for (let j = 0; j < shards; j++) {
      const a = (j / shards) * Math.PI * 2 + idx * 0.31;
      const dist = rad * (1.02 + (j % 2) * 0.2);
      const sx = Math.round(x + Math.cos(a) * dist);
      const sy = Math.round(y + Math.sin(a) * dist * 0.92);
      const sr = Math.max(2, Math.round(r * 0.2 * (1 - p * 0.85)));
      pixelDiamondMark(g, sx, sy, sr, j % 2 ? fx.main : fx.hi, COLORS.outline);
    }
    if (p < 0.38) drawSparkleCross(g, x, y, Math.max(6, Math.round(r * 0.55 * (1 - p))), COLORS.cream, fx.hi);
  }

  // 法阵专属预警与激活视觉：预警外环对应真实判定半宽(r+16)并缓降预告物；激活后立起主题光柱 + 立体主题巨物。
  function drawExtraZoneVfx(g, x, groundY, r, age, turnAge, idx, tag, fx, now, remLife) {
    x = Math.round(x); groundY = Math.round(groundY);
    const rX = Math.max(20, Math.round(r));
    const rY = Math.max(7, Math.round(rX * 0.26));
    const warnT = Math.max(0.05, turnAge || 0.35);

    if (age < warnT) {
      const wp = clamp(age / warnT, 0, 1);
      pxEllipseRing(g, x, groundY, rX + 3, rY + 2, COLORS.outline, 7);
      pxEllipseRing(g, x, groundY, rX, rY, tag <= 1 ? COLORS.brassHi : fx.main, 3);
      pxEllipseRing(g, x, groundY, Math.round(rX * (1.34 - 0.42 * wp)), Math.max(4, Math.round(rY * (1.34 - 0.42 * wp))), fx.hi, 2);
      pixelEllipse(g, x, groundY, Math.round(rX * (0.28 + 0.42 * wp)), Math.max(3, Math.round(rY * (0.28 + 0.42 * wp))), wp > 0.7 ? fx.hi : fx.trail);
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2 + age * 3.2;
        rectPx(g, x + Math.cos(a) * (rX - 5) - 2, groundY + Math.sin(a) * (rY - 1) - 2, 4, 4, i % 2 ? COLORS.cream : fx.hi);
      }
      for (let ly = groundY - 12; ly > groundY - 108; ly -= 13) rectPx(g, x - 1, ly - 6, 3, 6, wp > 0.6 ? fx.hi : fx.trail);
      const oy = Math.round(groundY - 128 + wp * 70 + Math.sin(age * 20) * 2);
      pixelDiamondMark(g, x, oy, Math.round(7 + wp * 4), fx.main, COLORS.outline);
      drawSparkleCross(g, x, oy, 6, fx.hi, COLORS.cream);
      return;
    }

    const at = age - warnT;
    // 四技小法阵（如 ISFP 颜料滩）：画地面主题湿颜料池，不立巨型纪念碑。
    if (tag <= 1) {
      const shrink = 1 - clamp(at / 1.2, 0, 0.28);
      pixelEllipse(g, x, groundY, Math.round(rX * shrink) + 2, Math.max(5, Math.round(rY * shrink)) + 1, COLORS.outline);
      pixelEllipse(g, x, groundY, Math.round(rX * shrink), Math.max(4, Math.round(rY * shrink)), '#c44a36');
      pixelEllipse(g, x - Math.round(rX * 0.28), groundY + 1, Math.round(rX * 0.38), Math.max(3, Math.round(rY * 0.45)), '#e4c670');
      pixelEllipse(g, x + Math.round(rX * 0.34), groundY - 1, Math.round(rX * 0.32), Math.max(3, Math.round(rY * 0.42)), '#5c8a6a');
      pxEllipseRing(g, x, groundY, rX, rY, COLORS.cream, 2);
      for (let i = 0; i < 6; i++) {
        const a = i * Math.PI / 3 + now / 260;
        const bx = x + Math.round(Math.cos(a) * rX * 0.55), by = groundY + Math.round(Math.sin(a) * rY * 0.45);
        const br = 2 + Math.floor((age * 9 + i) % 4);
        rectPx(g, bx - br, by - br - 3, br * 2, br * 2, i % 2 ? COLORS.cream : '#f2a7cb');
      }
      return;
    }

    g.save();
    const fade = remLife > 0 && remLife < 0.13 ? Math.max(0.25, remLife / 0.13) : 1;
    g.globalAlpha = fade;
    pixelEllipse(g, x, groundY, rX, rY, fx.trail);
    pixelEllipse(g, x, groundY, Math.round(rX * 0.74), Math.max(4, Math.round(rY * 0.74)), fx.main);
    pxEllipseRing(g, x, groundY, rX + 2, rY + 1, COLORS.outline, 6);
    pxEllipseRing(g, x, groundY, rX, rY, fx.hi, 3);
    pxEllipseRing(g, x, groundY, Math.round(rX * 0.72), Math.max(4, Math.round(rY * 0.72)), COLORS.cream, 2);

    if (at < 0.09) {
      const sp = 1 + at / 0.09 * 0.6;
      pxEllipseRing(g, x, groundY, Math.round(rX * sp), Math.round(rY * sp), COLORS.cream, 3);
    }

    const isW2 = tag === 2;
    const colH = isW2 ? 128 : 158;
    const bw = Math.max(22, Math.min(64, Math.round(rX * (isW2 ? 0.5 : 0.58))));
    // 立体三段能量柱（深主色外柱 + 亮色内柱 + 奶白芯线），高度与判定高度 ~170 对应。
    boxPx(g, x - Math.round(bw / 2), groundY - colH, bw, colH, fx.main);
    rectPx(g, x - Math.round(bw * 0.3), groundY - colH, Math.max(6, Math.round(bw * 0.6)), colH, fx.hi);
    rectPx(g, x - 2, groundY - colH, 4, colH, COLORS.cream);
    // 柱顶飘散的像素光屑
    for (let k = 0; k < 5; k++) {
      const hx = x + Math.round(Math.sin(now / 140 + k * 2.3) * (rX * 0.72));
      const rise = ((age * 90 + k * 37) % 70);
      rectPx(g, hx - 2, groundY - colH + 30 - rise, 4, 4, k % 2 ? COLORS.cream : fx.hi);
    }

    drawUltMonument(g, x, groundY, idx, tag, fx, age, at, now);
    g.restore();
  }

  // 28 座极意/超杀主题立体巨物（局部原点位于地面中心，向上伸展至 -150 左右）
  function drawUltMonument(g, x, groundY, idx, tag, fx, age, at, now) {
    g.save();
    g.translate(Math.round(x), Math.round(groundY));
    const sc = tag === 2 ? 0.85 : 1.0;
    g.scale(sc, sc);
    switch (idx) {
      case 0: {
        // INTJ 棱镜矩阵巨柱：三面分色六棱尖晶塔 + 两侧悬浮棱晶 + 黄铜横轨
        drawCrystalPillar(g, 0, 0, 34, 128, fx.main, fx.hi, COLORS.cream);
        pxShape(g, [[-17, -126], [0, -158], [17, -126]], fx.hi, COLORS.outline);
        pxPoly(g, [[0, -154], [15, -126], [0, -122]], COLORS.cream);
        boxPx(g, -42, -96, 84, 6, '#bf9a44');
        boxPx(g, -36, -48, 72, 5, '#bf9a44');
        for (const s of [-1, 1]) {
          const fy = Math.round(Math.sin(age * 8 + s) * 5);
          pxShape(g, [[s * 48, -96 + fy], [s * 38, -80 + fy], [s * 48, -62 + fy], [s * 58, -80 + fy]], fx.main, COLORS.outline);
          pxPoly(g, [[s * 48, -92 + fy], [s * 42, -80 + fy], [s * 48, -68 + fy]], fx.hi);
        }
        break;
      }
      case 1: {
        // INTP 试剂大釜：巨型烧瓶反应釜 + 绿紫双色试剂层 + 沸腾方泡 + 冷凝管
        pxShape(g, [[-16, -136], [16, -136], [16, -86], [48, -22], [40, 0], [-40, 0], [-48, -22], [-16, -86]], '#d9c8dd', COLORS.outline);
        pxPoly(g, [[-30, -56], [30, -56], [44, -22], [36, -5], [-36, -5], [-44, -22]], '#9fd0b0');
        pxPoly(g, [[-28, -56], [28, -56], [32, -42], [-32, -42]], '#6d4f7c');
        boxPx(g, -24, -142, 48, 10, '#e4c670');
        for (let k = 0; k < 5; k++) {
          const by = -20 - ((age * 50 + k * 23) % 75);
          rectPx(g, -20 + k * 10 - 3, Math.round(by) - 3, 6, 6, k % 2 ? '#fbf3df' : '#6d4f7c');
        }
        pxLine(g, -52, -130, -52, -28, '#bf9a44', 6);
        pxLine(g, 52, -130, 52, -28, '#bf9a44', 6);
        pxLine(g, -52, -130, 0, -148, '#e4c670', 5);
        pxLine(g, 52, -130, 0, -148, '#e4c670', 5);
        break;
      }
      case 2: {
        // ENTJ 令旗战阵：交叉长戟 + 主旗杆 + 大金红战旗飘带
        pxLine(g, -30, 0, 26, -146, COLORS.outline, 9);
        pxLine(g, -30, 0, 26, -146, '#8a6624', 5);
        pxLine(g, 30, 0, -26, -146, COLORS.outline, 9);
        pxLine(g, 30, 0, -26, -146, '#8a6624', 5);
        pxShape(g, [[-26, -146], [-38, -126], [-20, -130]], '#e4c670', COLORS.outline);
        boxPx(g, -4, -156, 8, 156, '#bf9a44');
        const wave = Math.sin(age * 12) * 5;
        pxShape(g, [[4, -152], [56, -146 + wave], [44, -122 + wave * 0.5], [60, -98], [4, -100]], '#c44a36', COLORS.outline);
        pxShape(g, [[8, -144], [42, -138 + wave], [34, -122], [8, -122]], '#e4c670', null);
        pxShape(g, [[0, -174], [-10, -154], [10, -154]], '#e4c670', COLORS.outline);
        break;
      }
      case 3: {
        // ENTP 言灵声波塔：双层扩音巨塔 + 巨型引号圣像 + 环形金色声浪纹
        boxPx(g, -34, -44, 68, 44, '#7a4f8c');
        pxShape(g, [[-28, -44], [-48, -110], [48, -110], [28, -44]], '#d9c8dd', COLORS.outline);
        boxPx(g, -52, -118, 104, 12, '#fbf3df');
        drawMiniQuoteGlyph(g, 0, -80, 2.6, COLORS.cream);
        for (let k = 0; k < 3; k++) {
          const rr = 62 + ((age * 40 + k * 22) % 52);
          pxRing(g, 0, -86, Math.round(rr), k % 2 ? COLORS.brassHi : '#fbf3df', 3);
        }
        break;
      }
      case 4: {
        // INFJ 心灯圣坛：苔绿六角灯殿 + 暖金灯芯 + 双挂灯流苏
        boxPx(g, -42, -16, 84, 16, '#4f6b55');
        boxPx(g, -32, -28, 64, 12, '#e4c670');
        pxShape(g, [[-28, -28], [-32, -92], [0, -106], [32, -92], [28, -28]], '#4f6b55', COLORS.outline);
        pxShape(g, [[-18, -32], [-20, -86], [0, -96], [20, -86], [18, -32]], '#f0e0a8', null);
        rectPx(g, -6, -78, 12, 36, COLORS.cream);
        pxShape(g, [[-44, -104], [0, -142], [44, -104]], '#e4c670', COLORS.outline);
        rectPx(g, -2, -154, 4, 14, '#e4c670');
        for (const s of [-1, 1]) {
          pxLine(g, s * 36, -108, s * 36, -76, '#e4c670', 2);
          drawEnergyOrb(g, s * 36, -66 + Math.round(Math.sin(age * 7 + s) * 3), 7, '#e4c670', '#fff3c4', COLORS.cream);
        }
        break;
      }
      case 5: {
        // INFP 永恒花田圣花：粗绿花茎 + 双叶 + 八瓣粉白巨花 + 顶端灵蝶
        pxLine(g, 0, 0, -4, -88, COLORS.outline, 14);
        pxLine(g, 0, 0, -4, -88, '#4f6b55', 9);
        drawPetalBlade(g, -2, -30, 38, 16, -2.5, '#7a9a70', '#cbd6c4');
        drawPetalBlade(g, -2, -46, 34, 14, -0.6, '#7a9a70', '#cbd6c4');
        for (let i = 0; i < 8; i++) {
          const a = i * Math.PI / 4 + Math.sin(age * 3) * 0.06;
          drawPetalBlade(g, 0, -96, 46, 30, a, i % 2 ? '#d9a4b8' : '#f4dbe4', COLORS.cream);
        }
        drawEnergyOrb(g, 0, -96, 14, '#e4c670', '#fff0a6', COLORS.cream);
        g.save();
        g.translate(22, -146);
        drawButterflyPx(g, 11, '#6d4f7c', '#f4dbe4', '#d9a4b8', age * 22);
        g.restore();
        break;
      }
      case 6: {
        // ENFJ 理想国圣裁柱：翠绿金边圣十字巨柱 + 顶冠日轮 + 对称圣翼
        boxPx(g, -38, -20, 76, 20, '#3f7a5c');
        boxPx(g, -14, -136, 28, 118, '#3f7a5c');
        boxPx(g, -52, -106, 104, 24, '#3f7a5c');
        rectPx(g, -5, -132, 10, 108, '#e4c670');
        rectPx(g, -48, -97, 96, 6, '#e4c670');
        for (const s of [-1, 1]) {
          pxShape(g, [[s * 18, -68], [s * 64, -104], [s * 56, -74], [s * 64, -60], [s * 48, -56], [s * 52, -42], [s * 18, -42]], COLORS.cream, COLORS.outline);
        }
        pxStar(g, 0, -148, 24, 11, 8, age * 1.5, '#e4c670', COLORS.outline);
        drawEnergyOrb(g, 0, -148, 7, COLORS.cream, '#ffffff', '#ffffff');
        break;
      }
      case 7: {
        // ENFP 彩虹风车奇想塔：风车塔身 + 四色彩糖风车叶 + 顶部金星与彩球
        pxShape(g, [[-22, 0], [-14, -96], [14, -96], [22, 0]], COLORS.cream, COLORS.outline);
        rectPx(g, -18, -40, 36, 8, '#e8564a');
        rectPx(g, -16, -62, 32, 8, '#3ea8e8');
        g.save();
        g.translate(0, -98);
        drawPinwheelPx(g, 38, age * 5.5);
        g.restore();
        pxStar(g, 0, -158, 14, 6, 5, 0, '#f5c842', COLORS.outline);
        break;
      }
      case 8: {
        // ISTJ 全库封存钢印大玺：深蓝金边巨方玺 + 把手印钮 + 几何封条刻线（无文字）
        boxPx(g, -44, -74, 88, 74, '#3f6073');
        rectPx(g, -40, -68, 80, 7, '#e4c670');
        rectPx(g, -40, -12, 80, 6, '#c44a36');
        boxPx(g, -32, -84, 64, 12, '#c3d3d8');
        boxPx(g, -12, -124, 24, 40, '#3f6073');
        boxPx(g, -24, -138, 48, 16, '#e4c670');
        rectPx(g, -30, -48, 60, 4, '#e4c670');
        rectPx(g, -28, -38, 24, 4, COLORS.cream);
        rectPx(g, 4, -38, 24, 4, COLORS.cream);
        rectPx(g, -4, -64, 8, 42, '#e4c670');
        break;
      }
      case 9: {
        // ISFJ 仁心守护光塔：青白十字药殿 + 顶冠暖金爱心 + 双侧护盾翼
        boxPx(g, -40, -14, 80, 14, '#4f7f8c');
        boxPx(g, -16, -124, 32, 110, COLORS.cream);
        boxPx(g, -50, -92, 100, 28, COLORS.cream);
        rectPx(g, -7, -118, 14, 98, '#4f7f8c');
        rectPx(g, -42, -85, 84, 14, '#4f7f8c');
        drawPixelHeart(g, 0, -144, 5, '#e86a6a', COLORS.outline);
        for (const s of [-1, 1]) {
          pxShape(g, [[s * 32, -70], [s * 64, -88], [s * 60, -40], [s * 34, -20]], '#8fc08a', COLORS.outline);
        }
        break;
      }
      case 10: {
        // ESTJ 天降巨锤铁砧：厚重铁砧底座 + 巨型裁决铁锤高举下砸 + 铁红饰条
        pxShape(g, [[-46, 0], [46, 0], [34, -18], [40, -36], [-40, -36], [-34, -18]], '#3d4858', COLORS.outline);
        boxPx(g, -40, -50, 80, 16, '#8d8f8d');
        pxShape(g, [[20, -50], [58, -44], [48, -34], [34, -34]], '#8d8f8d', COLORS.outline);
        pxLine(g, 0, -42, 0, -124, '#5a3d28', 12);
        boxPx(g, -40, -136, 80, 42, '#8d8f8d');
        rectPx(g, -36, -130, 72, 7, '#e2e6ea');
        rectPx(g, -8, -136, 16, 42, '#d8664f');
        break;
      }
      case 11: {
        // ESFJ 三层叠皇家礼盒塔：大中小三层礼盒 + 奶油/金双丝带蝴蝶结
        g.save(); g.translate(0, -24); drawGiftPx(g, 78, '#4a7fa8', '#f0c8a0'); g.restore();
        g.save(); g.translate(0, -68); drawGiftPx(g, 56, '#c44a36', COLORS.cream); g.restore();
        g.save(); g.translate(0, -106); drawGiftPx(g, 38, '#e4c670', '#c44a36'); g.restore();
        for (let k = 0; k < 6; k++) {
          const a = age * 2 + k * 1.05;
          rectPx(g, Math.cos(a) * 50 - 2, -134 + Math.sin(a) * 16 - 2, 5, 5, ['#e4c670', '#f0c8a0', '#fbf3df'][k % 3]);
        }
        break;
      }
      case 12: {
        // ISTP 精密卡钳夹具巨构：机械卡钳双爪 + 中空六角螺母环（无齿轮）
        boxPx(g, -10, -20, 20, 20, '#5b6570');
        for (const s of [-1, 1]) {
          pxShape(g, [[s * 6, -20], [s * 50, -52], [s * 42, -98], [s * 22, -108], [s * 24, -86], [s * 26, -56], [s * 8, -40]], '#8d8f8d', COLORS.outline);
        }
        g.save();
        g.translate(0, -92);
        drawNutRingPx(g, 36, age * 4);
        g.restore();
        boxPx(g, -26, -150, 52, 8, '#e4c670');
        break;
      }
      case 13: {
        // ISFP 大师真迹向日葵主花：粗花茎 + 双大叶 + 巨型 14 瓣向日葵花盘
        pxLine(g, 0, 0, 4, -96, COLORS.outline, 14);
        pxLine(g, 0, 0, 4, -96, '#4f7a44', 9);
        drawPetalBlade(g, 2, -34, 42, 20, -2.65, '#5c8a6a', '#a8cb6e');
        drawPetalBlade(g, 2, -52, 38, 18, -0.5, '#5c8a6a', '#a8cb6e');
        g.save(); g.translate(4, -108); drawSunflowerPx(g, 46, age * 1.8, 14); g.restore();
        break;
      }
      case 14: {
        // ESTP 街头火焰涂鸦星芒阵：斜插滑板 + 橙黄涂鸦爆裂星芒（纯星形无文字）
        g.save();
        g.translate(0, -36);
        g.rotate(-0.32);
        drawSkateboardPx(g, 34, true);
        g.restore();
        pxStar(g, 0, -96, 64, 30, 12, age * 0.8, '#f5c231', COLORS.outline);
        pxStar(g, 0, -96, 38, 18, 8, -age * 1.2, '#e8562c', COLORS.outline);
        drawEnergyOrb(g, 0, -96, 12, '#fff0a6', COLORS.cream, COLORS.cream);
        break;
      }
      case 15: {
        // ESFP 立式巨星音响塔：双层大音箱 + 同心喇叭盆 + 金色音符光柱
        for (const topY of [-124, -62]) {
          boxPx(g, -38, topY, 76, 62, '#3b3238');
          pixelDisc(g, 0, topY + 31, 25, COLORS.outline);
          pixelDisc(g, 0, topY + 31, 22, '#b0624a');
          pixelDisc(g, 0, topY + 31, 14, '#e4c670');
          pixelDisc(g, 0, topY + 31, 6, '#3b3238');
        }
        g.save(); g.translate(-12, -150); drawNotePx(g, 1.1, false, COLORS.brassHi); g.restore();
        for (let k = 0; k < 3; k++) pxEllipseRing(g, 0, -40, Math.round(52 + k * 16 + (age * 20 % 12)), 16, k % 2 ? COLORS.cream : COLORS.brassHi, 2);
        break;
      }
      case 16: {
        // 白羊 圣火图腾柱：赤金图腾柱 + 双卷羊角 + 烈焰圣火菱冠
        boxPx(g, -18, -114, 36, 114, '#a9321c');
        boxPx(g, -26, -20, 52, 20, '#d9482b');
        for (let y = -104; y < -20; y += 22) rectPx(g, -18, y, 36, 5, '#ffd27a');
        g.save(); g.translate(0, -120); drawRamHornsPx(g, 36, '#ffd27a'); g.restore();
        pxShape(g, [[0, -156], [-18, -130], [0, -112], [18, -130]], '#d9482b', COLORS.outline);
        pxShape(g, [[0, -148], [-9, -130], [0, -118], [9, -130]], '#ffd27a', null);
        break;
      }
      case 17: {
        // 金牛 黄金圣坛神牛巨岩：三层阶梯圣坛 + 金角神牛徽冠
        boxPx(g, -56, -16, 112, 16, '#7d5c28');
        boxPx(g, -44, -32, 88, 16, '#b8863b');
        boxPx(g, -32, -48, 64, 16, '#d9b35e');
        pxShape(g, [[-26, -48], [-30, -92], [0, -108], [30, -92], [26, -48]], '#8a6a34', COLORS.outline);
        g.save(); g.translate(0, -96); drawRamHornsPx(g, 44, '#f7dd8a'); g.restore();
        pxLine(g, -14, -80, 10, -58, '#f7dd8a', 4);
        pxLine(g, 12, -82, -8, -56, '#f7dd8a', 3);
        pixelDiamondMark(g, 0, -112, 7, '#f7dd8a', COLORS.outline);
        break;
      }
      case 18: {
        // 双子 双星神谕双柱：一金一青双子塔 + 双星环绕呼应
        drawCrystalPillar(g, -22, 0, 22, 104, '#2f9aa8', '#8de0e4', COLORS.cream);
        drawCrystalPillar(g, 22, 0, 22, 104, '#d8a828', '#f6dc72', COLORS.cream);
        const a = age * 3.2;
        pxStar(g, Math.cos(a) * 26, -124 + Math.sin(a) * 10, 18, 7, 4, 0, '#f6dc72', COLORS.outline);
        pxStar(g, -Math.cos(a) * 26, -124 - Math.sin(a) * 10, 18, 7, 4, 0, '#8de0e4', COLORS.outline);
        boxPx(g, -42, -64, 84, 5, '#fbf3df');
        break;
      }
      case 19: {
        // 巨蟹 满月潮汐漩涡柱：弯月抱珠圣座 + 螺旋上升水流带 + 水泡
        pxRibbon(g, [[-34, -6], [26, -30], [-24, -62], [24, -98], [-10, -128], [12, -146]], 9, '#3c76a8', '#bce8f7');
        g.save(); g.translate(0, -76); g.scale(1.8, 1.8); drawCrescentPx(g, 26, true); g.restore();
        for (let k = 0; k < 5; k++) {
          const by = -20 - ((age * 38 + k * 29) % 118);
          drawBubblePixel(g, (k % 2 ? -1 : 1) * (36 + k * 3), Math.round(by), 6 + (k % 3) * 2, '#bce8f7');
        }
        break;
      }
      case 20: {
        // 狮子 日神王座：金红高背王座 + 扶手 + 顶端 12 芒日冕神轮
        boxPx(g, -34, -12, 68, 12, '#a85d12');
        boxPx(g, -30, -96, 60, 86, '#a85d12');
        boxPx(g, -42, -48, 14, 40, '#e08b1d');
        boxPx(g, 28, -48, 14, 40, '#e08b1d');
        boxPx(g, -30, -46, 60, 14, '#e08b1d');
        rectPx(g, -18, -88, 36, 40, '#c44a36');
        g.save(); g.translate(0, -124); drawSunDiscPx(g, 30, age * 1.6); g.restore();
        break;
      }
      case 21: {
        // 处女 雅典娜巨型黄金圣书：摊开双白页金边圣典 + 麦穗扇 + 顶星
        for (let k = -3; k <= 3; k++) {
          drawPetalBlade(g, k * 9, -62, 78 - Math.abs(k) * 8, 10, -Math.PI / 2 + k * 0.22, '#e4c670', COLORS.cream);
        }
        pxShape(g, [[-56, -78], [-8, -96], [0, -90], [8, -96], [56, -78], [52, -40], [0, -54], [-52, -40]], '#e4c670', COLORS.outline);
        pxPoly(g, [[-48, -74], [-6, -88], [-6, -58], [-46, -48]], COLORS.cream);
        pxPoly(g, [[48, -74], [6, -88], [6, -58], [46, -48]], COLORS.cream);
        boxPx(g, -4, -92, 8, 40, '#bf9a44');
        drawSparkleCross(g, 0, -144, 13, '#f3e08a', COLORS.cream);
        break;
      }
      case 22: {
        // 天秤 圣剑天平：插地圣剑巨刃 + 横梁天平（随时间微摆）
        pxShape(g, [[-15, -98], [15, -98], [14, -24], [0, 12], [-14, -24]], '#f5f1ff', COLORS.outline);
        pxPoly(g, [[-10, -94], [0, -94], [0, 4], [-10, -24]], '#d8d2f5');
        rectPx(g, -2, -96, 4, 92, '#6d62b5');
        boxPx(g, -44, -110, 88, 12, '#e4c670');
        boxPx(g, -6, -134, 12, 24, '#6d62b5');
        drawEnergyOrb(g, 0, -140, 8, '#6d62b5', '#b4a8ea', COLORS.cream);
        g.save();
        g.translate(0, -108);
        g.rotate(Math.sin(age * 4.5) * 0.18);
        drawScalesMotif(g, 0, 0, 76, '#e4c670', '#f5f1ff');
        g.restore();
        break;
      }
      case 23: {
        // 天蝎 分节盘旋巨型蝎尾毒钩柱：6 节毒甲弯曲盘绕 + 酸绿毒钩刺
        const segs = [[0, -16], [8, -38], [10, -62], [2, -86], [-16, -106], [-26, -126]];
        for (let i = 0; i < segs.length; i++) {
          const sx = segs[i][0], sy = segs[i][1];
          pixelDisc(g, sx, sy, 15 - i * 0.8 + 2, COLORS.outline);
          pixelDisc(g, sx, sy, 14 - i * 0.8, i % 2 ? '#8a2f62' : '#6b1f4c');
          rectPx(g, sx - 4, sy - 6, 6, 4, '#c05c92');
        }
        pxShape(g, [[-26, -138], [-38, -158], [-16, -150], [-6, -138], [-22, -140]], '#c8f25e', COLORS.outline);
        pixelEllipse(g, -32, -134 + Math.round((age * 30) % 16), 3, 5, '#c8f25e');
        break;
      }
      case 24: {
        // 射手 人马座黄金巨弓：拉满的金色巨弓弦 + 搭弓三支圣箭斜指苍穹
        pxRibbon(g, [[-36, -140], [4, -106], [20, -74], [4, -42], [-36, -10]], 11, '#ffd76e', '#fff0a6');
        pxLine(g, -36, -140, -36, -10, COLORS.cream, 3);
        for (let k = 0; k < 3; k++) {
          g.save();
          g.translate(-8, -44 - k * 34);
          g.rotate(-0.65);
          drawArrowPixel(g, 96, '#2c8f7c', '#ffd76e', '#c44a36');
          g.restore();
        }
        pxStar(g, 26, -132, 14, 5, 4, age * 2, '#ffd76e', COLORS.outline);
        break;
      }
      case 25: {
        // 摩羯 深海巨礁三叉戟山：黑青礁岩珊瑚山 + 斜指苍穹的黄金三叉戟
        g.save();
        g.translate(12, -36);
        g.rotate(-Math.PI / 2);
        drawTridentPx(g, 136, '#335f75', '#c2ecdc', '#f3e08a');
        g.restore();
        pxShape(g, [[-52, 0], [-44, -40], [-24, -56], [-10, -36], [12, -48], [34, -30], [50, 0]], '#335f75', COLORS.outline);
        pxShape(g, [[-26, -48], [-30, -68], [-20, -70], [-18, -54]], '#c2ecdc', COLORS.outline);
        pxShape(g, [[24, -34], [32, -52], [40, -48], [34, -30]], '#c2ecdc', COLORS.outline);
        rectPx(g, -34, -22, 8, 5, '#e4c670');
        rectPx(g, 16, -18, 7, 5, '#e4c670');
        break;
      }
      case 26: {
        // 水瓶 螺旋银河光柱：倾斜星瓶倾倒 + 双螺旋星带 + 环绕冰晶六角星
        g.save();
        g.translate(26, -130);
        g.rotate(-0.7);
        drawFlaskPx(g, 24, '#2b96d6', '#d2f7ff', '#7ad2f5');
        g.restore();
        pxRibbon(g, [[14, -114], [-26, -86], [22, -52], [-20, -20], [0, 0]], 13, '#2b96d6', '#d2f7ff');
        pxRibbon(g, [[-10, -118], [30, -88], [-26, -56], [18, -24], [6, -2]], 8, '#7ad2f5', COLORS.cream);
        for (let k = 0; k < 4; k++) {
          const a = age * 2.8 + k * Math.PI * 0.5;
          pxStar(g, Math.cos(a) * 50, -74 + Math.sin(a) * 48, 10, 4, 6, a, '#d2f7ff', COLORS.outline);
        }
        break;
      }
      default: {
        // 双鱼 沧海永恒之梦：两条一粉一青巨大灵鱼首尾盘旋绕泡沫梦核
        const ang = age * 3.6;
        for (let k = 0; k < 2; k++) {
          const a = ang + k * Math.PI;
          const fx0 = Math.cos(a) * 34, fy0 = -80 + Math.sin(a) * 42;
          g.save();
          g.translate(Math.round(fx0), Math.round(fy0));
          const pitch = Math.cos(a) >= 0 ? -0.55 : 0.55;
          drawDirFishPx(g, 18, Math.cos(a) >= 0 ? 1 : -1, pitch, k === 0 ? '#d56a9e' : '#5ec8c0', '#fbf3df', k === 0 ? '#f2a7cb' : '#b5f4ec', age * 16 + k, true);
          g.restore();
        }
        drawBubblePixel(g, 0, -80, 22, '#b5f4ec');
        drawSparkleCross(g, 0, -146, 12, COLORS.cream, '#b5f4ec');
        break;
      }
    }
    g.restore();
  }
