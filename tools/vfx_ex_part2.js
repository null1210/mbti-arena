
  // 抛物弹地面落点预告：按下落剩余高度与当前垂直速度实时估算落点与落地时刻，画克制的精确小十字环（帮玩家判断走位/跳台规避）。
  function drawExLobLandingMark(g, x, y, vx, vy, r) {
    if (vy > 20) return; // 仍在上升（如浮力气球）不画落地预警
    const h = Math.max(8, GROUND_Y - y);
    const vyDown = Math.max(0, -vy);
    const gAcc = 1400;
    const tFall = (Math.sqrt(vyDown * vyDown + 2 * gAcc * h) - vyDown) / gAcc;
    if (tFall < 0.04 || tFall > 1.6) return;
    const lx = Math.round(x + vx * tFall);
    const mr = Math.max(12, Math.min(44, Math.round(r * 1.6)));
    const ry = Math.max(4, Math.round(mr * 0.26));
    pxEllipseRing(g, lx, GROUND_Y, mr + 2, ry + 1, COLORS.outline, 5);
    pxEllipseRing(g, lx, GROUND_Y, mr, ry, COLORS.brassHi, 2);
    const ir = Math.max(4, Math.round(mr * clamp(tFall / 0.9, 0.18, 1)));
    pxEllipseRing(g, lx, GROUND_Y, ir, Math.max(2, Math.round(ir * 0.26)), '#d9482b', 2);
  }

  function drawSteelSealPx(g, s, bodyCol, topCol) {
    // 钢印方章：印身 + 印柄 + 底面红金印面，竖直端正直飞
    boxPx(g, -s * 0.5, -s * 0.45, s, s * 0.9, bodyCol);
    boxPx(g, -s * 0.24, -s * 0.95, s * 0.48, s * 0.5, topCol);
    boxPx(g, -s * 0.34, -s * 1.1, s * 0.68, s * 0.2, topCol);
    rectPx(g, -s * 0.42, s * 0.26, s * 0.84, s * 0.2, '#d9482b');
    rectPx(g, -s * 0.4, -s * 0.3, s * 0.8, 3, COLORS.brassHi);
  }

  function drawFistPx(g, r) {
    // 巨型像素铁拳：四节指骨 + 拇指块 + 深蓝护腕袖口，拳背朝上、局部 X 由调用方按方向处理
    const s = r / 24;
    boxPx(g, -r * 1.65, -r * 0.78, r * 1.05, r * 1.56, '#3f6073');
    rectPx(g, -r * 0.75, -r * 0.78, r * 0.22, r * 1.56, '#e4c670');
    pxShape(g, [
      [-r * 0.58, -r * 0.98], [r * 0.72, -r * 0.98], [r * 1.05, -r * 0.62], [r * 1.08, r * 0.62],
      [r * 0.68, r * 0.96], [-r * 0.58, r * 0.96],
    ], '#c3cbd6', COLORS.outline);
    for (let i = 0; i < 4; i++) {
      const fy = (-0.72 + i * 0.5) * r;
      boxPx(g, r * 0.62, fy, r * 0.5, r * 0.42, '#e2e6ea');
    }
    pxShape(g, [[-r * 0.42, -r * 0.96], [r * 0.24, -r * 1.32], [r * 0.56, -r * 0.96]], '#aeb8c6', COLORS.outline);
    rectPx(g, -r * 0.4, -r * 0.72, r * 0.7, 4, '#f5f8fb');
    void s;
  }

  function drawSoundRingPx(g, r, phase) {
    // 正视侧角立体中空声波环（窄椭圆外框 + 金环 + 奶白高光边），环面朝飞行方向，随推进微脉动
    const rx = Math.max(6, Math.round(r * (0.42 + Math.sin(phase) * 0.05)));
    const ry = Math.max(10, Math.round(r * 1.06));
    pxEllipseRing(g, 0, 0, rx + 3, ry + 3, COLORS.outline, 8);
    pxEllipseRing(g, 0, 0, rx, ry, '#bf9a44', 5);
    pxEllipseRing(g, 0, 0, Math.max(3, rx - 3), ry - 4, COLORS.cream, 2);
    pxRing(g, 0, -ry - 4, 3, COLORS.cream, 2);
  }

  function drawPaperPlanePx(g, r, accent) {
    pxShape(g, [[r * 1.9, 0], [-r * 1.35, -r * 1.05], [-r * 0.75, -r * 0.08], [-r * 1.15, r * 0.85]], '#fbf3df', COLORS.outline);
    pxPoly(g, [[r * 1.75, 0], [-r * 0.75, -r * 0.08], [-r * 1.15, r * 0.85], [-r * 0.35, r * 0.2]], '#d9c8b4');
    pxPoly(g, [[r * 1.9, 0], [-r * 1.35, -r * 1.05], [-r * 0.75, -r * 0.08]], '#ffffff');
    pxLine(g, -r * 0.55, -r * 0.42, r * 0.9, -r * 0.08, accent, 3);
  }

  function drawFeatherPx(g, len, fill, vein) {
    drawPetalBlade(g, -len * 0.5, 0, len, len * 0.36, 0, fill, vein);
    pxLine(g, -len * 0.55, 0, len * 0.44, 0, vein, 2);
  }

  function drawBrushPx(g, len) {
    boxPx(g, -len * 0.55, -3, len * 0.9, 6, '#9c6b3e');
    rectPx(g, -len * 0.5, -2, len * 0.8, 2, '#e4c670');
    boxPx(g, len * 0.28, -5, 6, 10, COLORS.brassHi);
    pxShape(g, [[len * 0.36, -6], [len * 0.62, -3], [len * 0.7, 0], [len * 0.62, 3], [len * 0.36, 6]], '#c44a36', COLORS.outline);
  }

  function drawSteelBladePx(g, r, colMain, colHi) {
    const L = r * 3.2;
    pxShape(g, [[L * 0.5, 0], [L * 0.1, -r * 0.52], [-L * 0.44, -r * 0.34], [-L * 0.5, r * 0.12], [L * 0.05, r * 0.42]], colMain, COLORS.outline);
    pxPoly(g, [[L * 0.44, 0], [L * 0.08, -r * 0.34], [-L * 0.34, -r * 0.2], [L * 0.02, 0]], colHi);
    rectPx(g, -L * 0.46, -r * 0.18, 6, r * 0.5, '#e4c670');
  }

  function drawToxicHookPx(g, r, tipCol) {
    // 分节蝎尾毒钩（上三节弧形尾节 + 下弯剧毒钩刺，局部朝 +X 正刺出）
    const pts = [[-r * 1.7, r * 0.55], [-r * 0.95, r * 0.32], [-r * 0.25, -r * 0.12], [r * 0.42, -r * 0.2]];
    for (let i = 0; i < pts.length - 1; i++) {
      const w = Math.max(7, Math.round(r * (0.68 - i * 0.1)));
      pxRibbon(g, [pts[i], pts[i + 1]], w, i % 2 ? '#8a2f62' : '#6b1f4c', '#b55288');
      pixelDisc(g, pts[i][0], pts[i][1], w * 0.42, COLORS.outline);
      pixelDisc(g, pts[i][0], pts[i][1], w * 0.3, i % 2 ? '#9c3a70' : '#7a2858');
    }
    pxShape(g, [[r * 0.3, -r * 0.48], [r * 1.45, -r * 0.22], [r * 0.78, r * 0.26], [r * 0.22, r * 0.06]], tipCol, COLORS.outline);
    pxPoly(g, [[r * 0.55, -r * 0.28], [r * 1.28, -r * 0.2], [r * 0.72, -r * 0.04]], COLORS.cream);
  }

  function drawRainbowFlameCrest(g, r, c1, c2, c3) {
    // 前冲火焰浪：外红中层金内奶白火舌，局部朝 +X
    pxShape(g, [[-r * 1.5, -r * 0.7], [-r * 0.5, -r * 1.35], [-r * 0.1, -r * 0.85], [r * 0.6, -r * 1.2], [r * 0.95, -r * 0.4], [r * 1.45, 0], [r * 0.95, r * 0.4], [r * 0.5, r * 1.05], [-r * 0.4, r * 0.8], [-r * 1.5, r * 0.65]], c1, COLORS.outline);
    pxPoly(g, [[-r * 1.1, -r * 0.35], [-r * 0.2, -r * 0.85], [r * 0.45, -r * 0.55], [r * 1.1, 0], [r * 0.45, r * 0.6], [-r * 0.5, r * 0.45]], c2);
    pxShape(g, [[-r * 0.5, 0], [r * 0.3, -r * 0.4], [r * 0.85, 0], [r * 0.3, r * 0.35]], c3, null);
  }

  // ---------------- 四技 L+U（tag 0 主弹 / tag 1 副弹） ----------------
  function drawExtraFlyingBranch3(g, k, x, y, r, behavior, tag, idx, age, turnAge, vx, vy, fx) {
    const dir = vx >= 0 ? 1 : -1;
    // 仅 behavior 2/5 真正积分 vy；behavior 0/4 纯水平，behavior 1 回旋镖旋转
    const angle = behavior === 5 || behavior === 2 ? Math.atan2(-vy, vx) : 0;
    const sgn = dir >= 0 ? 1 : -1;
    const pal = [COLORS.brassHi, COLORS.red, COLORS.cream, '#7cc86a', '#5ec8c0'];

    if (behavior === 6) {
      g.save();
      g.translate(Math.round(x), Math.round(y));
      if (idx === 3) {
        // ENTP 诡辩引号诡雷：漂浮金引号 + 旋转警戒虚环 + 倒数脉动
        const pulse = Math.sin(age * 11) * 0.12;
        pxEllipseRing(g, 0, 0, Math.round(r + 12 + age % 0.2 * 20), Math.round(r + 12 + age % 0.2 * 20), COLORS.brassHi, 2);
        g.rotate(Math.sin(age * 4) * 0.18);
        g.scale(1 + pulse, 1 + pulse);
        drawMiniQuoteGlyph(g, 0, 0, 2.0, COLORS.brassHi);
        drawSparkleCross(g, r + 8, -r, 5, COLORS.cream, fx.hi);
      } else if (idx === 4) {
        // INFJ 漂浮心灯：暖金心灯托绿金灯罩
        drawEnergyOrb(g, 0, 0, r * 0.72, '#e4c670', '#fff3c4', COLORS.cream);
        pxShape(g, [[-r * 0.85, -r * 0.6], [0, -r * 1.2], [r * 0.85, -r * 0.6], [r * 0.6, r * 0.7], [-r * 0.6, r * 0.7]], '#5c8a6a', COLORS.outline);
        drawPixelHeart(g, 0, r * 0.12, 1.8, '#f5c231', COLORS.outline);
      } else if (idx === 19) {
        // 巨蟹护背水泡：清透水珠 + 十字高光
        drawBubblePixel(g, 0, 0, r, fx.hi);
        drawSparkleCross(g, -r * 0.35, -r * 0.35, 4, COLORS.cream, COLORS.cream);
      } else if (idx === 27) {
        drawDirFishPx(g, r * 1.1, sgn, Math.sin(age * 9) * 0.22, tag === 0 ? '#5ec8c0' : '#d56a9e', '#fbf3df', tag === 0 ? '#b5f4ec' : '#f2a7cb', age * 16 + k, true);
      } else {
        drawEnergyOrb(g, 0, 0, r * 0.8, fx.main, fx.hi, COLORS.cream);
      }
      g.restore();
      return;
    }

    g.save();
    g.translate(Math.round(x), Math.round(y));

    switch (idx) {
      case 0:
        g.rotate(angle);
        pxPoly(g, [[-r * 4.2, -2], [-r * 1.2, -2], [-r * 1.2, 2], [-r * 4.2, 2]], fx.trail);
        drawPrismLancePx(g, r * 3.4, fx.main, fx.hi, COLORS.cream);
        break;
      case 1:
        // INTP 酸碱双瓶：tag0 绿瓶低平抛，tag1 紫瓶高抛，翻滚飞行
        g.rotate(Math.sin(age * 12) * 0.55 + (age * 4) % 6.28 * 0.2);
        drawFlaskPx(g, r, tag === 0 ? '#7cc88a' : '#9b6bb0', tag === 0 ? '#e6ffd9' : '#f1d9ff', '#e6e2f0');
        break;
      case 2:
        // ENTJ 令旗枪标冲击：红金令旗长枪矛波
        g.rotate(angle);
        pxRibbon(g, [[-r * 4.5, 0], [-r * 1.2, 0]], 10, '#c44a36', '#e4c670');
        boxPx(g, -r * 1.9, -r * 0.18, r * 3.4, r * 0.36, '#e4c670');
        pxShape(g, [[-r * 0.2, -r * 1.3], [-r * 1.8, -r * 1.1], [-r * 1.35, -r * 0.5], [-r * 0.2, -r * 0.45]], '#c44a36', COLORS.outline);
        pxShape(g, [[r * 2.2, 0], [r * 1.2, -r * 0.62], [r * 0.7, -r * 0.5], [r * 0.7, r * 0.5], [r * 1.2, r * 0.62]], '#e4c670', COLORS.outline);
        break;
      case 3:
        drawMiniQuoteGlyph(g, 0, 0, 1.5, fx.hi);
        break;
      case 4:
        drawPixelHeart(g, 0, 0, 2.4, '#8fc08a', COLORS.outline);
        break;
      case 5:
        // INFP 落英花瓣刃：粉瓣白脉轻柔翻滚散落
        g.rotate(age * 8 * (k % 2 ? 1 : -1) + k);
        drawPetalBlade(g, -r * 1.2, 0, r * 2.7, r * 1.25, 0, '#f2a7cb', '#fbf3df');
        pxLine(g, -r * 1.1, 0, r * 1.2, 0, '#d56a9e', 2);
        break;
      case 6:
        // ENFJ 金色上扬声波弧
        g.rotate(angle - 0.18);
        drawSoundWavePx(g, r * 1.25, '#e4c670', '#fbf3df');
        break;
      case 7:
        // ENFP 折纸飞机：三架涂装色机纹
        g.rotate(Math.max(-0.55, Math.min(0.55, angle)));
        drawPaperPlanePx(g, r, [COLORS.red, '#3ea8e8', COLORS.brassHi][((k % 3) + 3) % 3]);
        break;
      case 8:
        // ISTJ 回旋游标卡尺：L 型卡尺旋转飞刃
        g.rotate(age * 15);
        drawCaliperPx(g, r * 2.5);
        break;
      case 9:
        // ISFJ 急救十字镖：青白急救十字旋转飞镖
        g.rotate(angle + age * 6);
        pxShape(g, [[-r * 0.4, -r * 1.25], [r * 0.4, -r * 1.25], [r * 0.4, -r * 0.4], [r * 1.25, -r * 0.4], [r * 1.25, r * 0.4], [r * 0.4, r * 0.4], [r * 0.4, r * 1.25], [-r * 0.4, r * 1.25], [-r * 0.4, r * 0.4], [-r * 1.25, r * 0.4], [-r * 1.25, -r * 0.4], [-r * 0.4, -r * 0.4]], '#fbf3df', COLORS.outline);
        pxShape(g, [[-r * 0.24, -r * 0.8], [r * 0.24, -r * 0.8], [r * 0.24, -r * 0.24], [r * 0.8, -r * 0.24], [r * 0.8, r * 0.24], [r * 0.24, r * 0.24], [r * 0.24, r * 0.8], [-r * 0.24, r * 0.8], [-r * 0.24, r * 0.24], [-r * 0.8, r * 0.24], [-r * 0.8, -r * 0.24], [-r * 0.24, -r * 0.24]], '#5aa6a8', null);
        break;
      case 10:
        // ESTJ 贴地翻滚重锤
        g.save();
        g.rotate(age * 14 * dir);
        drawHammerPx(g, r * 0.95);
        g.restore();
        rectPx(g, -dir * r - 4, r * 0.7, 5, 4, COLORS.brassHi);
        break;
      case 11:
        if (tag === 0) {
          g.rotate(Math.sin(age * 14) * 0.35);
          drawGiftPx(g, r * 1.8, '#4a7fa8', '#f0c8a0');
        } else {
          // 礼花星点与彩带（槽位固定色不闪）
          const col = pal[((k * 7) % pal.length + pal.length) % pal.length];
          pxLine(g, -vx * 0.025, vy * 0.025, 0, 0, col, 2);
          pxStar(g, 0, 0, r * 0.95, r * 0.36, 4, age * 10, col, COLORS.outline);
        }
        break;
      case 12:
        g.rotate(angle);
        pxPoly(g, [[-r * 4.2, 0], [-r * 1.6, -3], [-r * 1.6, 3]], tag === 0 ? '#8d96a3' : '#c3cbd6');
        drawSteelBladePx(g, r, '#b4bec9', '#eef3f7');
        break;
      case 13:
        g.rotate(age * 13 * (tag === 0 ? 1 : -1));
        drawBrushPx(g, r * 2.8);
        break;
      case 14:
        g.save();
        g.rotate(angle);
        drawSkateboardPx(g, r, true);
        g.restore();
        break;
      case 15: {
        // ESFP 复古金色麦克风光束：金波束 + 前端网罩麦克风 + 尾随两道声波环
        g.rotate(angle);
        pxShape(g, [[-r * 3.4, -r * 0.5], [r * 1.4, -r * 0.75], [r * 2.4, 0], [r * 1.4, r * 0.75], [-r * 3.4, r * 0.5], [-r * 3.8, 0]], '#bf9a44', COLORS.outline);
        pxLine(g, -r * 3.2, 0, r * 1.8, 0, '#fbf3df', 5);
        boxPx(g, r * 0.6, -r * 0.42, r * 1.2, r * 0.84, '#e4c670');
        pixelDisc(g, r * 1.85, 0, r * 0.88 + 2, COLORS.outline);
        pixelDisc(g, r * 1.85, 0, r * 0.88, '#d8d2c8');
        for (let q = -1; q <= 1; q++) rectPx(g, r * 1.3, q * r * 0.4 - 1.5, Math.round(r * 1.1), 3, '#6b5a3a');
        pxRing(g, -r * 2.3, 0, Math.round(r * 1.1), COLORS.brassHi, 3);
        break;
      }
      case 16:
        // 白羊 赤角破军：火浪顶端叠一双弯金羊角
        g.save();
        g.scale(sgn, 1);
        drawRainbowFlameCrest(g, r * 1.05, '#c4432b', '#f07a2e', '#ffe08a');
        g.translate(-r * 0.1, -r * 0.55);
        g.rotate(-0.25);
        drawRamHornsPx(g, r * 0.92, '#ffd27a');
        g.restore();
        break;
      case 17:
        // 金牛 金脉山岩：多边形岩块贴地翻滚
        g.rotate(age * 9 * dir);
        pxShape(g, [[r * 1.15, 0], [r * 0.5, -r * 1.05], [-r * 0.55, -r * 0.95], [-r * 1.15, -r * 0.1], [-r * 0.6, r * 1.0], [r * 0.65, r * 0.95]], '#8a6a3a', COLORS.outline);
        pxPoly(g, [[r * 1.0, -0.05 * r], [r * 0.45, -r * 0.9], [-r * 0.45, -r * 0.8], [0, -r * 0.15]], '#b8944a');
        pxLine(g, -r * 0.8, -r * 0.3, r * 0.5, r * 0.55, '#f7dd8a', 3);
        pxLine(g, -r * 0.1, -r * 0.8, r * 0.2, r * 0.7, '#f7dd8a', 2);
        break;
      case 18:
        // 双子 金小星镖 + 青色侧后包抄回旋星
        if (tag === 0) {
          g.rotate(age * 14);
          pxStar(g, 0, 0, r * 1.5, r * 0.55, 4, 0, '#f6dc72', COLORS.outline);
          rectPx(g, -2, -2, 4, 4, COLORS.cream);
        } else {
          g.rotate(age * 12);
          pxStar(g, 0, 0, r * 1.6, r * 0.5, 5, 0, '#5ec8c0', COLORS.outline);
          pxStar(g, 0, 0, r * 0.8, r * 0.3, 5, 0.4, '#d8fffb', null);
        }
        break;
      case 19:
        // 巨蟹 交叉弯月水刃
        g.rotate(angle + (tag === 0 ? -0.25 : 0.25));
        g.scale(1, tag === 0 ? 1 : -1);
        pxRibbon(g, [[-r * 3.2, -r * 0.2], [-r * 1.4, 0]], 5, '#3c76a8', '#bce8f7');
        drawCrescentPx(g, r * 1.15, false);
        break;
      case 20: {
        // 狮子 狮王裂空爪：窄净金红爪痕（三条独立细锐利弧带，不宽厚）
        g.rotate(angle);
        const tint = Math.sin(age * 20 + y) > 0;
        pxLine(g, -r * 3.4, r * 0.32, r * 0.8, -r * 0.22, COLORS.red, 7);
        pxLine(g, -r * 3.1, r * 0.24, r * 1.2, -r * 0.24, '#f5c231', 3);
        pxLine(g, -r * 2.2, -r * 0.3, r * 1.5, -r * 0.46, COLORS.cream, 2);
        if (tint) rectPx(g, r * 1.25, -r * 0.34, 4, 4, COLORS.brassHi);
        break;
      }
      case 21:
        g.rotate(Math.max(-0.75, Math.min(0.75, angle)));
        drawFeatherPx(g, r * 2.8, '#fbf3df', COLORS.brassHi);
        break;
      case 22:
        // 天秤 完整十字圣剑破防剑气
        g.save();
        if (vx < 0) { /* 局部 +X 为剑尖，rotate(angle) 已处理朝向 */ }
        g.rotate(angle);
        drawCrossSwordPx(g, r * 3.4, '#f5f1ff', '#b4a8ea', '#e4c670', '#6d62b5');
        g.restore();
        break;
      case 23:
        g.save();
        g.scale(sgn, 1);
        drawToxicHookPx(g, r * 1.15, '#c8f25e');
        g.restore();
        break;
      case 24:
        g.rotate(angle);
        drawArrowPixel(g, r * 4.2, '#e4c670', '#fff0a6', '#d9482b');
        break;
      case 25:
        g.rotate(angle);
        pxLine(g, -r * 4.5, 0, -r * 1.6, 0, '#7ad2c8', 4);
        drawTridentPx(g, r * 3.1, '#2f6b78', '#c2ecdc', '#e4c670');
        break;
      case 26:
        // 水瓶 星河瀑布浪：层叠碧蓝卷浪与泡沫星点（正立，局部 X 乘方向）
        g.save();
        g.scale(sgn, 1);
        pxShape(g, [[-r * 1.4, r * 0.85], [r * 1.2, r * 0.85], [r * 1.55, r * 0.2], [r * 1.15, -r * 0.75], [r * 0.2, -r * 1.1], [-r * 0.2, -r * 0.45], [r * 0.4, -r * 0.35], [-r * 0.5, -r * 0.1], [-r * 1.2, -r * 0.4]], '#2b96d6', COLORS.outline);
        pxPoly(g, [[-r * 0.8, r * 0.6], [r * 0.95, r * 0.6], [r * 1.1, 0], [r * 0.5, -r * 0.35], [-r * 0.3, r * 0.05]], '#7ad2f5');
        pxPoly(g, [[r * 1.35, r * 0.25], [r * 1.12, -r * 0.65], [r * 0.35, -r * 0.95], [r * 0.2, -r * 0.6], [r * 0.85, -r * 0.1]], COLORS.cream);
        rectPx(g, -r * 0.5, r * 0.15, 4, 4, COLORS.cream);
        rectPx(g, r * 0.1, r * 0.35, 3, 3, '#d2f7ff');
        g.restore();
        break;
      default:
        drawDirFishPx(g, r * 1.1, sgn, Math.sin(age * 10 + tag) * 0.22, tag === 0 ? '#5ec8c0' : '#d56a9e', '#fbf3df', tag === 0 ? '#b5f4ec' : '#f2a7cb', age * 15 + k, true);
        break;
    }
    g.restore();
    void turnAge; void nowExtraUnused;
  }
  const nowExtraUnused = 0;

  // ---------------- W+I 半气超杀（全部 tag 2，靠 behavior / r / k 槽位精确区分主副） ----------------
  function drawExtraFlyingSuper(g, k, x, y, r, behavior, idx, age, vx, vy, fx) {
    const dir = vx >= 0 ? 1 : -1;
    const sgn = dir >= 0 ? 1 : -1;
    const angle = behavior === 2 || behavior === 5 ? Math.atan2(-vy, vx) : 0;

    if (behavior === 6) {
      g.save();
      g.translate(Math.round(x), Math.round(y));
      switch (idx) {
        case 5: {
          // INFP 蝴蝶风暴：三色振翅灵蝶，翅膀按 sin(age*26+k) 扇动
          const cols = [['#5aa6c8', '#b5e6f7'], ['#d56a9e', '#f8c8dc'], ['#7a6ab8', '#e4dcff']][((k % 3) + 3) % 3];
          g.rotate(Math.sin(age * 6 + k) * 0.2);
          drawButterflyPx(g, r * 1.25, '#4a3538', cols[0], cols[1], age * 26 + k * 1.05);
          drawSparkleCross(g, -sgn * (r * 1.6), Math.round(Math.sin(age * 12 + k) * 8), 5, cols[1], COLORS.cream);
          break;
        }
        case 9: {
          // ISFJ 热茶暖浪：青金双层茶浪弧 + 茶色小汤点
          drawSoundWavePx(g, r * 1.1, '#4f8a7c', '#e4c670');
          rectPx(g, Math.round(-r * 0.6), Math.round(Math.sin(age * 14 + k) * 8) - 2, 5, 5, '#a86b3a');
          drawSparkleCross(g, Math.round(r * 0.8), -Math.round(r * 0.6), 5, COLORS.cream, '#e4c670');
          break;
        }
        case 18: {
          // 双子 双面戏法：一金一青反相缠绕双生星（槽位奇偶定色，恒定不闪）
          const gold = ((k % 2) + 2) % 2 === 0;
          g.rotate(age * 8);
          pxStar(g, 0, 0, r * 1.45, r * 0.62, 4, Math.PI / 4, gold ? '#f6dc72' : '#5ec8c0', COLORS.outline);
          pxStar(g, 0, 0, r * 0.82, r * 0.34, 4, 0, gold ? '#fff6d6' : '#d8fffb', null);
          g.rotate(-age * 8);
          pxRing(g, 0, 0, Math.round(r * 1.2), gold ? '#d8a828' : '#2f9aa8', 2);
          break;
        }
        case 25: {
          // 摩羯 深海漩涡戟：旋转深海大三叉戟 + 水旋外环
          pxRing(g, 0, 0, Math.round(r * 1.22), '#c2ecdc', 3);
          g.rotate(age * 10);
          drawTridentPx(g, r * 2.7, '#335f75', '#c2ecdc', '#e4c670');
          break;
        }
        case 26: {
          // 水瓶 伴生小冰星（behavior 6 小 r）：旋转六角冰晶
          g.rotate(age * 7);
          pxStar(g, 0, 0, r * 1.5, r * 0.72, 6, 0, '#7ad2f5', COLORS.outline);
          pxStar(g, 0, 0, r * 0.85, r * 0.4, 6, 0, COLORS.cream, null);
          break;
        }
        default: {
          // 双鱼 月光泡影（explode_radius 64）：多彩梦幻大泡泡 + 内嵌小星/小鱼
          const tints = ['#f2a7cb', '#b5f4ec', '#f7dd8a', '#d8c8ff'];
          drawBubblePixel(g, 0, 0, r * 1.15, tints[((k % 4) + 4) % 4]);
          pxStar(g, Math.round(Math.sin(age * 6 + k) * r * 0.25), Math.round(Math.cos(age * 5 + k) * r * 0.25), r * 0.36, r * 0.15, 4, age * 4, COLORS.cream, null);
          break;
        }
      }
      g.restore();
      return;
    }

    if (behavior === 2 && vy < -10) drawExLobLandingMark(g, x, y, vx, vy, r);

    g.save();
    g.translate(Math.round(x), Math.round(y));

    switch (idx) {
      case 0:
        // INTJ 两道横向破防棱镜束：长菱形棱镜光矛
        g.rotate(angle);
        pxPoly(g, [[-r * 6, 0], [-r * 2, -r * 0.5], [-r * 2, r * 0.5]], fx.trail);
        drawPrismLancePx(g, r * 6.4, '#7c5ca8', '#c8b4f0', COLORS.cream);
        break;
      case 1:
        // INTP 高压试剂穿透浪：宽试剂浪带泡（不旋转成竖片，保持波面朝前）
        pxShape(g, [[-r * 2.1, -r * 0.95], [r * 0.9, -r * 1.1], [r * 1.55, -r * 0.5], [r * 1.7, r * 0.5], [r * 0.9, r * 1.1], [-r * 2.1, r * 0.95]], '#6d4f7c', COLORS.outline);
        pxPoly(g, [[-r * 1.5, -r * 0.65], [r * 0.8, -r * 0.7], [r * 1.25, 0], [r * 0.8, r * 0.7], [-r * 1.5, r * 0.65]], '#9fd0b0');
        rectPx(g, -r * 0.6, -3, r * 1.6, 6, COLORS.cream);
        rectPx(g, -r * 1.1, -r * 0.35, 5, 5, COLORS.cream);
        rectPx(g, -r * 0.2, r * 0.25, 4, 4, COLORS.cream);
        break;
      case 2:
        // ENTJ 高抛巨型军令旗重物
        g.rotate(Math.sin(age * 9) * 0.45);
        boxPx(g, -4, -r * 1.9, 8, r * 3.5, '#8a6624');
        pxShape(g, [[4, -r * 1.8], [r * 2.2, -r * 1.5], [r * 1.8, -r * 0.4], [4, -r * 0.5]], '#c44a36', COLORS.outline);
        pxShape(g, [[8, -r * 1.5], [r * 1.5, -r * 1.3], [r * 1.2, -r * 0.75], [8, -r * 0.8]], '#e4c670', null);
        pxShape(g, [[0, -r * 1.2], [-r * 1.6, -r * 1.5], [-r * 1.9, -r * 0.7], [0, -r * 0.5]], '#d9482b', COLORS.outline);
        boxPx(g, -r * 0.75, r * 0.65, r * 1.5, r * 0.95, '#3d4858');
        rectPx(g, -r * 0.65, r * 0.72, r * 1.3, 4, COLORS.brassHi);
        break;
      case 3:
        // ENTP 三枚大引号回旋镖（扇面旋转）
        g.rotate(age * 16);
        drawMiniQuoteGlyph(g, -r * 0.2, 0, 2.6, '#d9c8dd');
        pxRing(g, 0, 0, Math.round(r * 1.35), COLORS.brassHi, 2);
        break;
      case 4:
        // INFJ 天灯抛物洒落：暖金孔明灯（灯体始终端正朝上）
        drawSkyLantern(g, 0, 0, 1.15);
        break;
      case 7:
        // ENFP 缤纷气球潮：七只彩色气球正浮力上飘，永远竖直朝上不翻转！
        drawBalloonPx(g, r, ['#e8564a', '#f5c842', '#3ea8e8', '#7cc86a', '#d56a9e', '#f28c3c', '#9b6bb0'][((k % 7) + 7) % 7], COLORS.cream, false);
        break;
      case 8:
        // ISTJ 逐项销号钢印方章：端正直飞，后方短拖影
        pxPoly(g, [[-sgn * r * 2.6, -r * 0.55], [-sgn * r * 1.2, -r * 0.4], [-sgn * r * 1.2, r * 0.4], [-sgn * r * 2.6, r * 0.55]], '#c3cbd6');
        drawSteelSealPx(g, r * 1.7, '#3f6073', '#8d96a3');
        break;
      case 10:
        // ESTJ 巨型像素铁拳破防：拳头朝 vx 方向（局部 X 乘方向，拇指永朝上）
        g.save();
        g.scale(sgn, 1);
        pxPoly(g, [[-r * 3.8, -r * 0.85], [-r * 1.6, -r * 0.6], [-r * 1.6, r * 0.6], [-r * 3.8, r * 0.85]], '#d8664f');
        pxLine(g, -r * 3.4, 0, -r * 1.6, 0, '#f5c231', 4);
        drawFistPx(g, r * 1.15);
        g.restore();
        break;
      case 11:
        // ESFJ 礼盒轰炸：高抛翻滚礼盒 vs 平直快礼盒（behavior 0/5 不旋转平飞）
        if (behavior === 2) g.rotate(age * 7);
        drawGiftPx(g, r * 1.85, behavior === 2 ? '#c44a36' : '#4a7fa8', COLORS.brassHi);
        break;
      case 12:
        // ISTP 六角螺母环刃：六角中空螺母旋转（零齿轮齿）
        drawNutRingPx(g, r * 1.15, age * 18);
        break;
      case 13:
        // ISFP 巨型向日葵花盘飞轮：14 瓣慢旋
        drawSunflowerPx(g, r * 1.05, age * 7.5, 14);
        break;
      case 14:
        // ESTP U池腾跃：8 枚环形滑板轮特技弹（behavior 4 另为破防滑板冲击波）
        if (behavior === 4) {
          g.save();
          g.scale(sgn, 1);
          drawSkateboardPx(g, r * 1.35, true);
          g.restore();
        } else {
          g.save();
          g.rotate(age * 24);
          pixelDisc(g, 0, 0, r + 2, COLORS.outline);
          pixelDisc(g, 0, 0, r, '#f0c231');
          pixelDisc(g, 0, 0, r * 0.58, '#c44a36');
          pixelDisc(g, 0, 0, r * 0.26, '#3b3130');
          for (let sp = 0; sp < 4; sp++) {
            const a = sp * Math.PI * 0.5;
            pxLine(g, 0, 0, Math.cos(a) * r * 0.85, Math.sin(a) * r * 0.85, COLORS.cream, 2);
          }
          g.restore();
        }
        break;
      case 15:
        // ESFP 三道金色中空声波圆环推进（侧角环）
        drawSoundRingPx(g, r * 1.08, age * 18 + k);
        break;
      case 16:
        // 白羊 W+I：s0 巨型羊角熔岩陨石（behavior 2 翻滚）+ s1 两支火焰矛叉（behavior 4 直飞）
        if (behavior === 2) {
          g.save();
          g.rotate(age * 5);
          pxShape(g, [[r * 1.05, 0], [r * 0.4, -r * 1.0], [-r * 0.7, -r * 0.85], [-r * 1.1, r * 0.1], [-r * 0.4, r * 1.05], [r * 0.6, r * 0.85]], '#7a3b2c', COLORS.outline);
          pxLine(g, -r * 0.7, -r * 0.3, r * 0.7, r * 0.35, '#ffd27a', 4);
          pxLine(g, -r * 0.2, -r * 0.8, -r * 0.1, r * 0.7, '#d9482b', 4);
          g.save(); g.translate(-r * 0.2, -r * 0.45); drawRamHornsPx(g, r * 0.95, '#ffd27a'); g.restore();
          g.restore();
          pxPoly(g, [[-vx * 0.06, -r * 0.3], [-vx * 0.11, 0], [-vx * 0.06, r * 0.3]], '#d9482b');
        } else {
          g.save();
          g.scale(sgn, 1);
          drawFlameBolt(g, r * 1.3, '#d9482b', '#ffd27a', age * 18);
          pxShape(g, [[r * 2.6, 0], [r * 1.4, -r * 0.9], [r * 1.6, 0], [r * 1.4, r * 0.9]], '#ffd27a', COLORS.outline);
          g.restore();
        }
        break;
      case 21:
        // 处女 七片金边白圣羽（扇形散射）
        g.rotate(Math.max(-0.85, Math.min(0.85, angle)));
        drawFeatherPx(g, r * 2.8, '#fbf3df', COLORS.brassHi);
        break;
      case 22:
        // 天秤 大天平回旋镖：横梁随摆动倾斜（不做 360 翻转），双盘金光闪烁
        g.save();
        g.rotate(Math.sin(age * 13) * 0.32);
        drawScalesMotif(g, 0, -r * 0.2, r * 2.3, '#e4c670', '#f5f1ff');
        g.restore();
        pxEllipseRing(g, 0, Math.round(r * 0.8), Math.round(r * 1.15), 6, '#e4c670', 2);
        break;
      case 23:
        // 天蝎 14 枚碧绿细毒针（behavior 5 沿真实 vy 扇形散射，带紫尾）
        g.rotate(angle);
        pxPoly(g, [[-r * 5.2, -3], [-r * 0.8, -2], [-r * 0.8, 2], [-r * 5.2, 3]], '#8a2f62');
        pxShape(g, [[r * 2.6, 0], [-r * 1.2, -r * 0.36], [-r * 0.8, 0], [-r * 1.2, r * 0.36]], '#7cc86a', COLORS.outline);
        pxLine(g, -r * 0.8, -1, r * 1.8, -1, '#dcff8a', 2);
        break;
      case 24:
        // 射手 超巨型黄金落日神箭（破防穿透 3 次）
        g.save();
        if (vx < 0) g.scale(-1, 1); // drawArrowPixel 自身对称，scale 只调局部朝向，这里统一改用 rotate
        g.restore();
        g.rotate(angle);
        drawArrowPixel(g, r * 5.2, '#e4c670', '#fff0a6', '#d9482b');
        // 金红火焰翼尾与彗星尾迹（随飞行方向镜像局部 X，保持尾翼上下对称）
        pxPoly(g, [[-r * 3.6, 0], [-r * 6.8, -r * 0.5], [-r * 5.4, 0], [-r * 6.8, r * 0.5]], '#d9482b');
        pxLine(g, -r * 3.2, 0, -r * 5.8, 0, '#ffd76e', 3);
        break;
      case 26: {
        // 水瓶 极星冰晶瓶（behavior 5 主瓶）
        g.rotate(Math.sin(age * 5) * 0.2);
        drawFlaskPx(g, r * 1.05, '#2b96d6', '#d2f7ff', '#7ad2f5');
        pxStar(g, 0, Math.round(r * 0.35), r * 0.5, r * 0.22, 6, 0, COLORS.cream, null);
        break;
      }
      default:
        drawEnergyOrb(g, 0, 0, r * 1.1, fx.main, fx.hi, COLORS.cream);
        break;
    }
    g.restore();
  }

  // ---------------- S+I 满气极意奥义（tag 3 主视觉 / tag 4 副视觉） ----------------
  function drawExtraFlyingApex(g, k, x, y, r, behavior, tag, idx, age, vx, vy, fx) {
    const dir = vx >= 0 ? 1 : -1;
    const sgn = dir >= 0 ? 1 : -1;
    const angle = behavior === 2 || behavior === 5 ? Math.atan2(-vy, vx) : 0;
    const slotHash = ((k * 37 + 11) % 97 + 97) % 97;

    if (behavior === 6) {
      // 双鱼 十颗巨型梦幻光泡包围漂浮
      g.save();
      g.translate(Math.round(x), Math.round(y));
      const tints = ['#f2a7cb', '#b5f4ec', '#f7dd8a'];
      drawBubblePixel(g, 0, 0, r * 1.2, tints[slotHash % 3]);
      g.save();
      g.scale(0.42, 0.42);
      drawDirFishPx(g, r, sgn, 0, slotHash % 2 ? '#5ec8c0' : '#d56a9e', '#fbf3df', COLORS.cream, age * 14 + k, false);
      g.restore();
      g.restore();
      return;
    }

    if (behavior === 2 && vy < -10) drawExLobLandingMark(g, x, y, vx, vy, r);

    g.save();
    g.translate(Math.round(x), Math.round(y));

    switch (idx) {
      case 0:
        // INTJ 巨型破防棱镜长城（五道横扫棱镜巨矛）
        g.rotate(angle);
        pxPoly(g, [[-r * 6.5, -r * 0.55], [-r * 1.6, -r * 0.4], [-r * 1.6, r * 0.4], [-r * 6.5, r * 0.55]], '#7c5ca8');
        drawPrismLancePx(g, r * 6.8, '#6b4d9c', '#d4c2ff', COLORS.cream);
        break;
      case 1:
        // INTP 八只巨型绿/紫试剂瓶倾巢抛落（tag 3 绿、tag 4 紫）
        g.rotate(age * 5.5 * (tag === 3 ? 1 : -1));
        drawFlaskPx(g, r * 1.05, tag === 3 ? '#7cc88a' : '#9b6bb0', tag === 3 ? '#e6ffd9' : '#f1d9ff', '#e6e2f0');
        break;
      case 2:
        // ENTJ 四层铁骑军令洪流：大型破阵骑枪令旗波
        pxShape(g, [[-r * 2.4, -r * 1.1], [r * 1.5, -r * 0.95], [r * 2.2, 0], [r * 1.5, r * 0.95], [-r * 2.4, r * 1.1]], '#8f2c22', COLORS.outline);
        pxPoly(g, [[-r * 1.8, -r * 0.65], [r * 1.2, -r * 0.55], [r * 1.6, 0], [r * 1.2, r * 0.55], [-r * 1.8, r * 0.65]], '#e4c670');
        pxLine(g, -r * 2.0, 0, r * 2.6, 0, COLORS.cream, 5);
        pxShape(g, [[r * 3.1, 0], [r * 1.9, -r * 0.65], [r * 1.9, r * 0.65]], '#e4c670', COLORS.outline);
        pxShape(g, [[0, -r * 1.15], [-r * 1.4, -r * 1.5], [-r * 1.1, -r * 0.85]], '#d9482b', COLORS.outline);
        break;
      case 3:
        // ENTP 终极悖论：tag3 正射引号巨矛 / tag4 从对手身后对向射回引号巨矛（均沿真实 vx 方向）
        g.rotate(angle);
        pxPoly(g, [[-r * 6.2, -r * 0.5], [-r * 1.8, -r * 0.35], [-r * 1.8, r * 0.35], [-r * 6.2, r * 0.5]], tag === 3 ? '#6d4f7c' : '#bf9a44');
        pxShape(g, [[r * 3.4, 0], [r * 1.4, -r * 0.85], [-r * 1.6, -r * 0.65], [-r * 2.0, r * 0.65], [r * 1.4, r * 0.85]], tag === 3 ? '#d9c8dd' : '#f3df8e', COLORS.outline);
        drawMiniQuoteGlyph(g, r * 0.4, 0, 1.6, tag === 3 ? '#6d4f7c' : '#8f3426');
        break;
      case 4:
        // INFJ 巨型引路圣灯：大灯体端正竖直慢漂 + 外围净化光环
        pxEllipseRing(g, 0, 0, Math.round(r * 1.45), Math.round(r * 1.45), COLORS.brassHi, 3);
        pxEllipseRing(g, 0, 0, Math.round(r * 1.7 + Math.sin(age * 8) * 3), Math.round(r * 1.7 + Math.sin(age * 8) * 3), COLORS.cream, 2);
        drawSkyLantern(g, 0, 0, 2.6);
        break;
      case 5:
        // INFP 飘落花瓣雨：粉白花瓣轻旋飘落
        g.rotate(Math.sin(age * 5 + slotHash) * 1.1 + age * 1.8);
        drawPetalBlade(g, -r * 1.2, 0, r * 2.8, r * 1.45, 0, slotHash % 3 === 0 ? '#fbf3df' : '#f2a7cb', '#d56a9e');
        break;
      case 6:
        // ENFJ 巨型绿金圣光洪流波
        g.save();
        g.scale(sgn, 1);
        pxShape(g, [[-r * 2.4, -r * 1.1], [r * 1.1, -r * 1.35], [r * 1.75, 0], [r * 1.1, r * 1.35], [-r * 2.4, r * 1.1]], '#3f7a5c', COLORS.outline);
        pxPoly(g, [[-r * 1.9, -r * 0.7], [r * 0.9, -r * 0.8], [r * 1.3, 0], [r * 0.9, r * 0.8], [-r * 1.9, r * 0.7]], '#8fc08a');
        pxLine(g, -r * 2.0, 0, r * 1.5, 0, COLORS.cream, 6);
        drawSparkleCross(g, r * 1.45, 0, Math.round(r * 0.85), COLORS.cream, '#e4c670');
        g.restore();
        break;
      case 7:
        // ENFP：behavior 1 四色彩虹风车回旋镖；behavior 2 彩条热气球雨（热气球始终竖直朝上）
        if (behavior === 1) drawPinwheelPx(g, r * 1.25, age * (tag === 3 ? 14 : -14));
        else drawBalloonPx(g, r, ['#e8564a', '#3ea8e8', '#f5c842'][slotHash % 3], COLORS.cream, true);
        break;
      case 8:
        // ISTJ 上中下三道巨型标尺光闸：保持水平的长钢尺光闸带刻度齿线
        pxShape(g, [[-r * 5.5, -r * 0.68], [r * 4.6, -r * 0.68], [r * 5.5, 0], [r * 4.6, r * 0.68], [-r * 5.5, r * 0.68]], '#3f6073', COLORS.outline);
        rectPx(g, -r * 5.0, -r * 0.5, r * 9.6, 4, COLORS.brassHi);
        for (let i = 0; i < 14; i++) {
          const tx = Math.round(-r * 4.8 + i * r * 0.7) * (sgn >= 0 ? 1 : 1);
          rectPx(g, tx, -r * 0.5, 2, i % 4 === 0 ? r * 0.8 : r * 0.45, COLORS.cream);
        }
        pxPoly(g, [[-sgn * r * 6.2, 0], [-sgn * r * 5.4, -r * 0.55], [-sgn * r * 5.4, r * 0.55]], '#e4c670');
        break;
      case 9:
        // ISFJ 药剂雨：青白药剂瓶缓缓翻滚
        g.rotate(age * 4.5 + (slotHash % 7) * 0.4);
        drawFlaskPx(g, r * 1.0, '#4f8a8c', '#e2fffb', '#e9f7f5');
        rectPx(g, -4, r * 0.3, 8, 3, COLORS.cream);
        rectPx(g, -1, r * 0.3 - 3, 3, 9, COLORS.cream);
        break;
      case 10:
        // ESTJ 赤红重拳冲击波：赤红拳波外壳 + 钢拳骨节
        g.save();
        g.scale(sgn, 1);
        pxPoly(g, [[-r * 4.4, -r * 1.05], [-r * 1.2, -r * 1.1], [-r * 1.2, r * 1.1], [-r * 4.4, r * 1.05]], '#d9482b');
        pxShape(g, [[-r * 1.5, -r * 1.15], [r * 1.3, -r * 1.15], [r * 1.7, 0], [r * 1.3, r * 1.15], [-r * 1.5, r * 1.15]], '#c44a36', COLORS.outline);
        for (let q = -1; q <= 1; q++) boxPx(g, r * 0.5, q * r * 0.7 - r * 0.26, r * 0.9, r * 0.52, '#e2e6ea');
        rectPx(g, -r * 0.8, -r * 0.2, r * 1.2, 4, '#ffd27a');
        g.restore();
        break;
      case 11:
        // ESFJ 丝带礼盒盛宴雨：慢速翻滚多色礼盒
        g.rotate(age * 5 + (slotHash % 5) * 0.5);
        drawGiftPx(g, r * 1.75, ['#c44a36', '#4a7fa8', '#7a6ab8'][slotHash % 3], COLORS.brassHi);
        break;
      case 12:
        // ISTP 交错冷钢薄刃流（tag 3/4 统一为冷钢薄刃，tag 4 略偏银蓝）
        g.rotate(angle);
        drawSteelBladePx(g, r, tag === 3 ? '#b4bec9' : '#7d96b0', '#f2f7ff');
        pxLine(g, -r * 3.8, 0, -r * 1.5, 0, '#d4e4f4', 2);
        break;
      case 13:
        // ISFP 巨幅颜料泼团雨：主色红/黄/绿大颜料团 + 飞溅小色点
        g.rotate(Math.sin(age * 7 + slotHash) * 0.35);
        const pc = ['#d9482b', '#f0c231', '#5c8a6a'][slotHash % 3];
        pxShape(g, [[r * 1.15, -r * 0.2], [r * 0.65, -r * 1.0], [-r * 0.4, -r * 1.1], [-r * 1.15, -r * 0.35], [-r * 0.95, r * 0.7], [-r * 0.1, r * 1.1], [r * 0.95, r * 0.65]], pc, COLORS.outline);
        pixelDisc(g, -r * 0.25, -r * 0.25, r * 0.32, COLORS.cream);
        rectPx(g, r * 1.2, -r * 0.9, 5, 5, pc);
        rectPx(g, -r * 1.5, r * 0.4, 4, 4, pc);
        break;
      case 14:
        // ESTP 滑板喷漆轰炸雨：旋转滑板（带火焰尾）
        g.rotate(age * 11 * (tag === 3 ? 1 : -1));
        drawSkateboardPx(g, r * 1.15, true);
        break;
      case 15:
        // ESFP 金音符雨：八分音符 / 双八分音符交替，符杆朝上轻摆
        g.save();
        g.rotate(Math.sin(age * 7 + slotHash) * 0.16);
        drawNotePx(g, 1.05 + (r / 40), slotHash % 2 === 0, COLORS.brassHi);
        g.restore();
        break;
      case 16:
        // 白羊 巨型圣羊冲顶火潮（穿透 4 次）
        g.save();
        g.scale(sgn, 1);
        drawRainbowFlameCrest(g, r * 1.25, '#c4432b', '#f07a2e', '#ffe08a');
        g.translate(-r * 0.15, -r * 0.55);
        drawRamHornsPx(g, r * 1.15, '#ffd27a');
        g.restore();
        break;
      case 17:
        // 金牛 金纹陨石雨：金脉熔岩块微滚
        g.rotate(age * 4 * dir);
        pxShape(g, [[r * 1.15, 0], [r * 0.45, -r * 1.05], [-r * 0.7, -r * 0.9], [-r * 1.1, r * 0.2], [-r * 0.3, r * 1.05], [r * 0.8, r * 0.8]], '#8a5a2b', COLORS.outline);
        pxLine(g, -r * 0.8, -r * 0.3, r * 0.6, r * 0.4, '#f7dd8a', 4);
        pxLine(g, -r * 0.1, -r * 0.85, r * 0.2, r * 0.8, '#f7dd8a', 3);
        break;
      case 18:
        // 双子 双星神谕：tag3 金巨型星核、tag4 青巨型星核对冲（zone 已在前面截走）
        g.rotate(age * (tag === 3 ? 6 : -6));
        pxStar(g, 0, 0, r * 1.4, r * 0.6, 4, 0, tag === 3 ? '#f6dc72' : '#5ec8c0', COLORS.outline);
        pxStar(g, 0, 0, r * 0.9, r * 0.4, 4, Math.PI / 4, tag === 3 ? '#fff6d6' : '#d8fffb', null);
        g.rotate(-age * (tag === 3 ? 6 : -6));
        pxRing(g, 0, 0, Math.round(r * 1.25), tag === 3 ? '#d8a828' : '#2f9aa8', 3);
        break;
      case 19:
        // 巨蟹 五道白浪顶层叠海啸巨浪墙（高 ~96px 卷浪墙推进，正立不翻转）
        g.save();
        g.scale(sgn, 1);
        pxShape(g, [
          [-r * 0.95, r * 1.25], [r * 1.05, r * 1.25], [r * 1.35, r * 0.2], [r * 1.0, -r * 1.15],
          [r * 0.1, -r * 1.42], [-r * 0.45, -r * 0.95], [-r * 0.05, -r * 0.55], [r * 0.42, -r * 0.62],
          [-r * 0.5, -r * 0.2], [-r * 0.95, r * 0.3],
        ], '#2c6a9e', COLORS.outline);
        pxPoly(g, [[-r * 0.7, r * 1.05], [r * 0.8, r * 1.05], [r * 1.05, 0], [r * 0.35, -r * 0.4], [-r * 0.45, r * 0.35]], '#5aa6d8');
        // 白浪泡沫冠 + 碎沫点
        pxShape(g, [[r * 1.05, r * 0.1], [r * 1.18, -r * 0.95], [r * 0.2, -r * 1.28], [-r * 0.38, -r * 0.98], [-r * 0.1, -r * 0.78], [r * 0.45, -r * 0.85], [r * 0.65, -r * 0.3]], COLORS.cream, null);
        for (let b = 0; b < 4; b++) {
          const bx = r * (1.15 - ((age * 1.6 + b * 0.25) % 1) * 1.9);
          const by = -r * 1.45 - b * 6 + Math.sin(age * 8 + b) * 4;
          rectPx(g, Math.round(bx) - 3, Math.round(by) - 3, 6, 6, COLORS.cream);
        }
        g.restore();
        break;
      case 20:
        // 狮子 超巨型太阳星核砸落（ex_lob_at r46）
        g.save();
        g.rotate(age * 5);
        drawSunDiscPx(g, r * 0.95, 0);
        g.restore();
        pxPoly(g, [[-vx * 0.05, -r * 0.4], [-vx * 0.09, 0], [-vx * 0.05, r * 0.4]], '#e08b1d');
        break;
      case 21:
        // 处女 白圣羽雨（ex_rain 斜落金边白圣羽）
        g.save();
        g.rotate(Math.max(-0.6, Math.min(0.6, angle + Math.PI * 0.5 * 0.0)) + Math.sin(age * 6 + slotHash) * 0.2);
        drawFeatherPx(g, r * 3.0, '#fbf3df', COLORS.brassHi);
        g.restore();
        break;
      case 22:
        // 天秤 双向圣剑气（从两侧对向飞来的十字圣剑气，剑尖沿真实 vx）
        g.rotate(angle);
        drawCrossSwordPx(g, r * 3.5, '#f5f1ff', '#b4a8ea', '#e4c670', '#6d62b5');
        break;
      case 23:
        // 天蝎 剧毒之心高抛溅射：紫心酸绿毒斑 + 酸滴环绕
        g.rotate(Math.sin(age * 9) * 0.28);
        drawPixelHeart(g, 0, 0, 5.4, '#8a2f62', COLORS.outline);
        drawPixelHeart(g, -3, -3, 3.0, '#b55288', null);
        pxLine(g, -r * 0.55, -r * 0.1, r * 0.1, r * 0.4, '#c8f25e', 3);
        pxLine(g, r * 0.05, r * 0.35, r * 0.45, -r * 0.25, '#c8f25e', 3);
        for (let d = 0; d < 3; d++) {
          const a = age * 5 + d * 2.09;
          rectPx(g, Math.round(Math.cos(a) * r * 1.2) - 3, Math.round(Math.sin(a) * r * 1.2) - 3, 6, 6, '#c8f25e');
        }
        break;
      case 24:
        // 射手 斜坠火焰流星箭雨（ex_rain）
        g.rotate(angle);
        drawFlameBolt(g, r * 1.15, '#d9482b', '#ffd76e', age * 20);
        drawArrowPixel(g, r * 3.3, '#e4c670', '#fff0a6', '#d9482b');
        break;
      case 25:
        // 摩羯 垂直贯下巨型海皇三叉戟（ex_rain r30 巨大金青三叉戟尖端向下）
        g.rotate(angle);
        drawTridentPx(g, r * 3.8, '#335f75', '#c2ecdc', '#f3e08a');
        break;
      case 26:
        // 水瓶 螺旋星系核缓推：双旋臂星系带缓旋 + 亮核 + 外环星点
        g.save();
        g.rotate(age * 5);
        pxEllipseRing(g, 0, 0, Math.round(r * 1.35), Math.round(r * 0.82), '#2b96d6', 4);
        pxRibbon(g, [[-r * 1.4, r * 0.2], [-r * 0.4, -r * 0.65], [r * 0.5, r * 0.65], [r * 1.4, -r * 0.2]], 6, '#7ad2f5', COLORS.cream);
        g.restore();
        drawEnergyOrb(g, 0, 0, r * 0.52, '#d2f7ff', '#ffffff', '#ffffff');
        for (let s = 0; s < 4; s++) {
          const a = -age * 3 + s * Math.PI * 0.5;
          rectPx(g, Math.round(Math.cos(a) * r * 1.35) - 2, Math.round(Math.sin(a) * r * 0.85) - 2, 4, 4, COLORS.cream);
        }
        break;
      default:
        drawBubblePixel(g, 0, 0, r * 1.15, '#b5f4ec');
        break;
    }
    g.restore();
  }

  // 新招式 style 500..639 主绘制入口（签名与 drawProjectiles 钩子及 __ARENA_QA__ 调用一致）
  function drawExtraSkillObject(g, k, x, y, r, behavior, style, now) {
    if (style < 500 || style >= 640) return;
    const idx = Math.max(0, Math.min(27, Math.floor((style - 500) / 5)));
    const tag = (style - 500) % 5;
    const fx = TYPE_FX[idx] || TYPE_FX[0];
    const age = wasm.get_projectile(k, 12);
    const turnAge = wasm.get_projectile(k, 14);
    const vx = wasm.get_projectile(k, 3);
    const vy = wasm.get_projectile(k, 11);
    const prog = wasm.get_projectile(k, 9);
    const life = wasm.get_projectile(k, 7);

    if (behavior === 7) {
      drawExtraZoneVfx(g, x, y, r, age, turnAge, idx, tag, fx, now, life);
      return;
    }
    if (behavior === 3) {
      drawExtraBurstVfx(g, x, y, r, prog, idx, tag, fx);
      return;
    }

    if (tag <= 1) drawExtraFlyingBranch3(g, k, x, y, r, behavior, tag, idx, age, turnAge, vx, vy, fx);
    else if (tag === 2) drawExtraFlyingSuper(g, k, x, y, r, behavior, idx, age, vx, vy, fx);
    else drawExtraFlyingApex(g, k, x, y, r, behavior, tag, idx, age, vx, vy, fx);
  }
