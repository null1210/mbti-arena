# -*- coding: utf-8 -*-
"""为 mbti-arena 追加 28 个 L+U 四技(variant=3) 与 28×2 个 W+I 超杀 / S+I 极意奥义(ult variant 1/2)。
幂等保护：若已含 fn fire_branch3 则跳过。所有锚点替换均带精确出现次数断言。"""
from pathlib import Path
import sys

ROOT = Path(__file__).resolve().parent.parent
LIB = ROOT / "src" / "lib.rs"
text = LIB.read_text(encoding="utf-8")

if "fn fire_branch3(" in text:
    print("Already patched lib.rs, skipping.")
    sys.exit(0)


def rep(old: str, new: str, count: int = 1) -> None:
    global text
    found = text.count(old)
    if found != count:
        raise SystemExit(f"Anchor count mismatch: expected {count}, found {found} for:\n{old[:240]}")
    text = text.replace(old, new)


# 1) Player 新字段 branch_cd3
rep("    branch_cd1: f32,\n    branch_cd2: f32,",
    "    branch_cd1: f32,\n    branch_cd2: f32,\n    branch_cd3: f32,")
rep("stamina: STAMINA_MAX, stamina_delay: 0.0, branch_cd1: 0.0, branch_cd2: 0.0,",
    "stamina: STAMINA_MAX, stamina_delay: 0.0, branch_cd1: 0.0, branch_cd2: 0.0, branch_cd3: 0.0,")

# 2) Game 新输入缓冲字段
rep("    skill_buf_up: [bool; 2],\n    skill_buf_down: [bool; 2],\n    ult_buf: [f32; 2],",
    "    skill_buf_up: [bool; 2],\n    skill_buf_down: [bool; 2],\n    skill_buf_dash: [bool; 2],\n    ult_buf: [f32; 2],\n    ult_buf_up: [bool; 2],\n    ult_buf_down: [bool; 2],")
rep("            skill_buf_up: [false; 2],\n            skill_buf_down: [false; 2],\n            ult_buf: [0.0; 2],",
    "            skill_buf_up: [false; 2],\n            skill_buf_down: [false; 2],\n            skill_buf_dash: [false; 2],\n            ult_buf: [0.0; 2],\n            ult_buf_up: [false; 2],\n            ult_buf_down: [false; 2],")
rep("        self.ult_buf = [0.0, 0.0];",
    "        self.ult_buf = [0.0, 0.0];\n        self.skill_buf_dash = [false, false];\n        self.ult_buf_up = [false, false];\n        self.ult_buf_down = [false, false];",
    count=3)

# 3) 顿帧输入锁存与普通输入锁存
rep("""            if inp.skill && !self.prev_skill[i] {
                self.skill_buf[i] = 0.24;
                self.skill_buf_up[i] = inp.up;
                self.skill_buf_down[i] = inp.guard;
            }
            if inp.ult && !self.prev_ult[i] {
                self.ult_buf[i] = 0.24;
            }""",
"""            if inp.skill && !self.prev_skill[i] {
                self.skill_buf[i] = 0.24;
                self.skill_buf_up[i] = inp.up;
                self.skill_buf_down[i] = inp.guard;
                self.skill_buf_dash[i] = inp.dash;
            }
            if inp.ult && !self.prev_ult[i] {
                self.ult_buf[i] = 0.24;
                self.ult_buf_up[i] = inp.up;
                self.ult_buf_down[i] = inp.guard;
            }""")

rep("            p.branch_cd2 = (p.branch_cd2 - cd_rate).max(0.0);",
    "            p.branch_cd2 = (p.branch_cd2 - cd_rate).max(0.0);\n            p.branch_cd3 = (p.branch_cd3 - cd_rate).max(0.0);")

rep("""            self.skill_buf[i] = (self.skill_buf[i] - dt).max(0.0);
            self.ult_buf[i] = (self.ult_buf[i] - dt).max(0.0);""",
"""            self.skill_buf[i] = (self.skill_buf[i] - dt).max(0.0);
            if self.skill_buf[i] <= 0.0 {
                self.skill_buf_dash[i] = false;
            }
            self.ult_buf[i] = (self.ult_buf[i] - dt).max(0.0);
            if self.ult_buf[i] <= 0.0 {
                self.ult_buf_up[i] = false;
                self.ult_buf_down[i] = false;
            }""")

rep("""            if skill_pressed[i] {
                self.skill_buf[i] = 0.24;
                self.skill_buf_up[i] = cur[i].up;
                self.skill_buf_down[i] = cur[i].guard;
            }
            if ult_pressed[i] {
                self.ult_buf[i] = 0.24;
            }""",
"""            if skill_pressed[i] {
                self.skill_buf[i] = 0.24;
                self.skill_buf_up[i] = cur[i].up;
                self.skill_buf_down[i] = cur[i].guard;
                self.skill_buf_dash[i] = cur[i].dash;
            }
            if ult_pressed[i] {
                self.ult_buf[i] = 0.24;
                self.ult_buf_up[i] = cur[i].up;
                self.ult_buf_down[i] = cur[i].guard;
            }""")

# 4) L+U 四技起手拦截（置于幽步判定之前，支持自由态/普攻可收招期/按住 L 冲刺中直接取消）
rep("""            // 幽步：W+L 幽腾斜上突进 / S+L 地面滑步、空中 S+L 幽坠下劈；可打断普攻与已出手技能后摇（奥义仅后段可幽步）。""",
"""            // 四技（L+U / 3+4，variant=3）：独立四技冷却、不耗能量、不污染主 U 冷却；可在冲刺按住 L 时直接取消冲刺出四技。
            let four_skill_want = (skill_pressed[i] || self.skill_buf[i] > 0.0)
                && !self.skill_buf_up[i] && !self.skill_buf_down[i]
                && !cur[i].up && !cur[i].guard
                && (cur[i].dash || self.skill_buf_dash[i]);
            if four_skill_want {
                let pa = self.players[i];
                let can_four = pa.action == ACT_FREE || self.attack_skill_cancel_ok(i) || (pa.action == ACT_DASH && cur[i].dash);
                if can_four {
                    let ok3 = self.try_start_skill(i, cur[i].dx, 3);
                    self.skill_buf[i] = 0.0;
                    self.skill_buf_dash[i] = false;
                    self.dash_buf[i] = 0.0;
                    self.youbu_buf[i] = 0.0;
                    if ok3 {
                        continue;
                    }
                    // 四技冷却中时保底退回普通主 U（自由态/普攻收招期），且绝不误触发一次空冲刺。
                    if (pa.action == ACT_FREE || self.attack_skill_cancel_ok(i)) && self.try_start_skill(i, cur[i].dx, 0) {
                        continue;
                    }
                    if pa.action == ACT_DASH {
                        continue;
                    }
                }
            }

            // 幽步：W+L 幽腾斜上突进 / S+L 地面滑步、空中 S+L 幽坠下劈；可打断普攻与已出手技能后摇（奥义仅后段可幽步）。""")

# 5) 奥义消费支持 W+I 与 S+I 修饰方向
rep("""            if (ult_pressed[i] || self.ult_buf[i] > 0.0) && ult_can_from {
                if self.try_start_ult(i, cur[i].dx) {
                    self.ult_buf[i] = 0.0;
                    self.skill_buf[i] = 0.0;
                    continue;
                }
                if ult_pressed[i] {
                    self.ult_buf[i] = 0.0;
                }
            }""",
"""            if (ult_pressed[i] || self.ult_buf[i] > 0.0) && ult_can_from {
                let uvar: u8 = if self.ult_buf_up[i] || cur[i].up {
                    1
                } else if self.ult_buf_down[i] || cur[i].guard {
                    2
                } else {
                    0
                };
                if self.try_start_ult_ex(i, cur[i].dx, uvar) {
                    self.ult_buf[i] = 0.0;
                    self.ult_buf_up[i] = false;
                    self.ult_buf_down[i] = false;
                    self.skill_buf[i] = 0.0;
                    continue;
                }
                self.ult_buf[i] = 0.0;
                if ult_pressed[i] {
                    self.ult_buf_up[i] = false;
                    self.ult_buf_down[i] = false;
                }
            }""")

# 6) 第 6 步加入四技本体冲撞判定
rep("""            self.resolve_skill_dash(i);
            if self.phase != PHASE_PLAYING {
                return;
            }""",
"""            self.resolve_skill_dash(i);
            if self.phase != PHASE_PLAYING {
                return;
            }
            self.resolve_branch3_strike(i);
            if self.phase != PHASE_PLAYING {
                return;
            }""")

# 7) try_start_skill / try_start_ult / start_skill_action 扩展
rep("""    fn try_start_skill(&mut self, i: usize, cur_dx: f32, variant: u8) -> bool {
        let v = variant.min(2);
        let cd = match v {
            0 => self.players[i].skill_cd,
            1 => self.players[i].branch_cd1,
            _ => self.players[i].branch_cd2,
        };""",
"""    fn try_start_skill(&mut self, i: usize, cur_dx: f32, variant: u8) -> bool {
        let v = variant.min(3);
        let cd = match v {
            0 => self.players[i].skill_cd,
            1 => self.players[i].branch_cd1,
            2 => self.players[i].branch_cd2,
            _ => self.players[i].branch_cd3,
        };""")

rep("""    fn try_start_ult(&mut self, i: usize, cur_dx: f32) -> bool {
        if self.players[i].energy < 99.999 {
            return false;
        }
        self.start_skill_action(i, cur_dx, true, 0);
        true
    }""",
"""    fn try_start_ult(&mut self, i: usize, cur_dx: f32) -> bool {
        self.try_start_ult_ex(i, cur_dx, 0)
    }

    /// 多档奥义：uvar 0 = 经典 I（满 100 气清空）；uvar 1 = W+I 半气超杀（50 气，觉醒 40 气，余气保留）；uvar 2 = S+I 满气极意奥义（满 100 气）。
    fn try_start_ult_ex(&mut self, i: usize, cur_dx: f32, uvar: u8) -> bool {
        let p = self.players[i];
        let cost = match uvar {
            1 => if p.awakened { 40.0 } else { 50.0 },
            _ => 100.0,
        };
        if p.energy + 0.001 < cost {
            return false;
        }
        self.start_skill_action(i, cur_dx, true, uvar);
        true
    }""")

rep("        let variant = if is_ult { 0 } else { variant.min(2) };",
    "        let variant = if is_ult { variant.min(2) } else { variant.min(3) };")

rep("""            if is_ult {
                q.energy = 0.0;
                q.skill_cd = q.skill_cd.max(1.2);
                q.ult_flash = 0.85;
                self.events |= EV_ULT_0 << i;
            } else if variant == 0 {
                // U 主技固定 0.75s 冷却；二技/三技走独立冷却槽，不再与 U 互相锁死。
                q.skill_cd = U_SKILL_CD;
                q.skill_cd_max = U_SKILL_CD;
                self.events |= EV_SKILL_0 << i;
            } else if variant == 1 {
                q.branch_cd1 = branch_cooldown(typ, 1);
                self.events |= EV_SKILL_0 << i;
            } else {
                q.branch_cd2 = branch_cooldown(typ, 2);
                self.events |= EV_SKILL_0 << i;
            }""",
"""            if is_ult {
                if variant == 0 {
                    q.energy = 0.0;
                    q.skill_cd = q.skill_cd.max(1.2);
                    q.ult_flash = 0.85;
                } else if variant == 1 {
                    // W+I 超必杀：扣半气、保留余气，短霸体起手，不进长无敌（保留博弈）。
                    let cost = if q.awakened { 40.0 } else { 50.0 };
                    q.energy = (q.energy - cost).max(0.0);
                    q.skill_cd = q.skill_cd.max(0.75);
                    q.ult_flash = 0.62;
                    q.anchor = q.anchor.max(0.18);
                } else {
                    // S+I 极意奥义：清空能量，带起手无敌与硬身保证仪式感。
                    q.energy = 0.0;
                    q.skill_cd = q.skill_cd.max(1.5);
                    q.ult_flash = 1.05;
                    q.invuln = q.invuln.max(0.44);
                    q.anchor = q.anchor.max(0.42);
                }
                self.events |= EV_ULT_0 << i;
            } else if variant == 0 {
                // U 主技固定 0.75s 冷却；二技/三技/四技走独立冷却槽，互不锁死。
                q.skill_cd = U_SKILL_CD;
                q.skill_cd_max = U_SKILL_CD;
                self.events |= EV_SKILL_0 << i;
            } else if variant == 1 {
                q.branch_cd1 = branch_cooldown(typ, 1);
                self.events |= EV_SKILL_0 << i;
            } else if variant == 2 {
                q.branch_cd2 = branch_cooldown(typ, 2);
                self.events |= EV_SKILL_0 << i;
            } else {
                q.branch_cd3 = branch_cooldown(typ, 3);
                self.events |= EV_SKILL_0 << i;
            }""")

rep("        } else if typ == 14 && variant == 1 {",
    "        } else if !is_ult && typ == 14 && variant == 1 {")

rep("""        } else {
            let dur = skill_duration(typ, is_ult) * if variant > 0 { 0.92 } else { 1.0 };
            let q = &mut self.players[i];
            q.action = ACT_SKILL;
        q.j_active = false;
            q.action_dur = dur;
            if q.grounded(self.stage) {
                q.vx = 0.0;
                q.vy = 0.0;
            }
        }""",
"""        } else {
            let dur = if !is_ult && variant == 3 {
                0.30
            } else if is_ult && variant == 1 {
                0.34
            } else if is_ult && variant == 2 {
                0.50
            } else {
                skill_duration(typ, is_ult) * if variant > 0 { 0.92 } else { 1.0 }
            };
            let q = &mut self.players[i];
            q.action = ACT_SKILL;
            q.j_active = false;
            q.action_dur = dur;
            if !is_ult && variant == 3 {
                q.anchor = q.anchor.max(0.15);
            }
            if q.grounded(self.stage) {
                q.vx = 0.0;
                q.vy = 0.0;
            }
        }""")

# 8) ACT_SKILL 运动中支持四技水平冲刺窗口
rep("""        } else if p.action == ACT_SKILL {
            vx *= (1.0 - 14.0 * dt).max(0.0);""",
"""        } else if p.action == ACT_SKILL {
            if p.skill_variant == 3 && !p.skill_is_ult {
                let typ = self.type_of(i);
                let bs = branch3_spec(typ);
                let ft = skill_fire_time(typ);
                if p.action_t >= ft && p.action_t < ft + bs[1] {
                    vx = p.facing * bs[0] * speed_stat;
                } else {
                    vx *= (1.0 - 12.0 * dt).max(0.0);
                }
            } else {
                vx *= (1.0 - 14.0 * dt).max(0.0);
            }""")

# 9) fire_skill 分发：多档奥义与 variant 3 四技优先于星座/二技三技分支
rep("""        let is_ult = p.skill_is_ult;
        let typ = self.type_of(i);
        if typ >= 16 {""",
"""        let is_ult = p.skill_is_ult;
        let typ = self.type_of(i);
        if is_ult && p.skill_variant > 0 {
            self.fire_super_ult(i, p.skill_variant);
            return;
        }
        if !is_ult && p.skill_variant == 3 {
            self.fire_branch3(i);
            return;
        }
        if typ >= 16 {""")

# 10) 四技冷却表 variant 3
rep("""        2 => match typ {
            4 | 9 => 3.4,
            _ => 2.6,
        },
        _ => U_SKILL_CD,""",
"""        2 => match typ {
            4 | 9 => 3.4,
            _ => 2.6,
        },
        3 => match typ {
            // 强无敌穿身 / 重破防冲锋类冷却稍长，后撤风筝类略短。
            2 | 4 | 8 | 10 | 12 | 16 | 17 | 22 | 23 => 2.8,
            1 | 15 | 21 | 26 => 2.3,
            _ => 2.45,
        },
        _ => U_SKILL_CD,""")

# 11) get_player 导出 field 52 = branch_cd3
rep("        51 => p.no_dash_t,\n        _ => 0.0,",
    "        51 => p.no_dash_t,\n        52 => p.branch_cd3,\n        _ => 0.0,")

# 12) AI：少量份额轮换四技（不增加出手频率，不引入瞬间弹反/高频压制）；经典满气奥义维持原样
rep("""                let cd2 = p.branch_cd2 <= 0.0;
                if cd0 || cd1 || cd2 {
                    if (self.next_rand() % 100) < 32 {
                        let vroll = self.next_rand() % 100;
                        let variant: u8 = if vroll < 16 && cd1 {
                            1
                        } else if vroll >= 16 && vroll < 28 && cd2 {
                            2
                        } else if cd0 {
                            0
                        } else if cd1 {
                            1
                        } else {
                            2
                        };
                        input.skill = true;
                        if variant == 1 {
                            input.up = true;
                        } else if variant == 2 {
                            input.guard = true;
                        }""",
"""                let cd2 = p.branch_cd2 <= 0.0;
                let cd3 = p.branch_cd3 <= 0.0;
                if cd0 || cd1 || cd2 || cd3 {
                    if (self.next_rand() % 100) < 32 {
                        let vroll = self.next_rand() % 100;
                        let variant: u8 = if vroll < 10 && cd3 && dist > 110.0 {
                            3
                        } else if vroll < 24 && cd1 {
                            1
                        } else if vroll >= 24 && vroll < 34 && cd2 {
                            2
                        } else if cd0 {
                            0
                        } else if cd3 {
                            3
                        } else if cd1 {
                            1
                        } else {
                            2
                        };
                        input.skill = true;
                        if variant == 1 {
                            input.up = true;
                        } else if variant == 2 {
                            input.guard = true;
                        } else if variant == 3 {
                            input.dash = true;
                        }""")

# 13) 注入四技参数表（顶层函数，放在 branch_cooldown 前）
BRANCH3_SPEC_RUST = r'''
/// 四技（L+U，variant=3）运动与本体冲撞参数：
/// [0]=水平速度(px/s，正前冲负后撤) [1]=位移窗口秒 [2]=出手垂直初速 [3]=本体冲撞伤害(0=无本体碰撞) [4]=击退 [5]=浮空 [6]=是否破防(1/0)
pub fn branch3_spec(typ: u32) -> [f32; 7] {
    match typ {
        0 => [860.0, 0.14, 0.0, 8.0, 200.0, 120.0, 0.0],      // INTJ 棱镜折射闪
        1 => [-340.0, 0.11, 140.0, 0.0, 0.0, 0.0, 0.0],       // INTP 酸碱双瓶
        2 => [1080.0, 0.17, 0.0, 10.5, 440.0, 160.0, 1.0],    // ENTJ 铁骑冲锋
        3 => [960.0, 0.13, 0.0, 7.0, 90.0, 40.0, 0.0],        // ENTP 偷梁换柱（低击退起手）
        4 => [860.0, 0.14, 0.0, 0.0, 0.0, 0.0, 0.0],          // INFJ 灯影穿尘（无敌穿身）
        5 => [900.0, 0.14, 80.0, 8.5, 220.0, 180.0, 0.0],     // INFP 落英突袭
        6 => [960.0, 0.14, 60.0, 9.0, 200.0, 300.0, 0.0],     // ENFJ 领袖冲阵（挑空起手）
        7 => [920.0, 0.12, 120.0, 7.5, 180.0, 140.0, 0.0],    // ENFP 纸飞机突袭
        8 => [860.0, 0.12, 0.0, 10.0, 360.0, 60.0, 1.0],      // ISTJ 卡尺突检
        9 => [780.0, 0.13, 120.0, 7.5, 150.0, 120.0, 0.0],    // ISFJ 急救飞扑
        10 => [1040.0, 0.14, 0.0, 11.5, 460.0, 100.0, 1.0],   // ESTJ 铁砧冲压
        11 => [880.0, 0.12, 0.0, 8.0, 210.0, 140.0, 0.0],     // ESFJ 礼花滑步
        12 => [1120.0, 0.14, 0.0, 9.5, 240.0, 220.0, 1.0],    // ISTP 冷钢突切
        13 => [940.0, 0.14, 0.0, 8.5, 210.0, 150.0, 0.0],     // ISFP 泼墨冲刺
        14 => [980.0, 0.13, 0.0, 9.5, 280.0, 140.0, 1.0],     // ESTP 尾鳍漂移
        15 => [-640.0, 0.14, 0.0, 0.0, 0.0, 0.0, 0.0],        // ESFP 即兴滑步（后撤滑步反击）
        16 => [1140.0, 0.16, 0.0, 10.5, 480.0, 180.0, 1.0],   // 白羊座 赤角破军
        17 => [980.0, 0.15, 0.0, 11.0, 430.0, 120.0, 0.0],    // 金牛座 岩角掘进
        18 => [980.0, 0.12, 0.0, 8.0, 170.0, 130.0, 0.0],     // 双子座 双生残影
        19 => [960.0, 0.14, 0.0, 9.5, 300.0, 100.0, 0.0],     // 巨蟹座 横蟹突袭
        20 => [1040.0, 0.13, 0.0, 9.5, 260.0, 160.0, 0.0],    // 狮子座 狮王裂空爪
        21 => [-560.0, 0.12, 200.0, 0.0, 0.0, 0.0, 0.0],      // 处女座 圣穗羽矢（后跃羽箭）
        22 => [1000.0, 0.13, 0.0, 9.5, 230.0, 150.0, 1.0],    // 天秤座 正义裁决斩
        23 => [1100.0, 0.12, 0.0, 8.0, 90.0, 60.0, 0.0],      // 天蝎座 冥蝎尾刺（近身压制起手）
        24 => [640.0, 0.12, 380.0, 6.5, 150.0, 80.0, 0.0],    // 射手座 踏星连珠（跳跃连射）
        25 => [920.0, 0.13, 420.0, 7.0, 180.0, 120.0, 0.0],   // 摩羯座 山羊登岩（跃起劈戟）
        26 => [-480.0, 0.11, 100.0, 0.0, 0.0, 0.0, 0.0],      // 水瓶座 星瓶倾泻（后跃泼水）
        _ => [1080.0, 0.13, 0.0, 8.0, 160.0, 140.0, 0.0],     // 双鱼座 双鱼跃渊（无敌穿身）
    }
}

'''
rep("/// 分支技能独立冷却：variant 1 = W+U 第二技能", BRANCH3_SPEC_RUST + "/// 分支技能独立冷却：variant 1 = W+U 第二技能")

# 14) 追加 84 个新招的核心实现（通用辅助 + 四技本体判定 + 四技发射 + 双档奥义发射）
EXTRA_IMPL = r'''
    // ==================== 新分支四技与多档奥义（style 500..639） ====================

    #[allow(clippy::too_many_arguments)]
    fn ex_shot(&mut self, i: usize, x: f32, y: f32, vx: f32, vy: f32, r: f32, dmg: f32, kb: f32, lu: f32, st: f32, life: f32, style: u32) -> usize {
        let b = if vy.abs() > 0.01 { 5 } else { 0 };
        let s = self.z_shot(i, x, y, vx, vy, r, dmg, kb, lu, st, life, b, style);
        self.projectiles[s].hit_cd_max = 0.22;
        s
    }

    /// 穿透直飞弹（behavior 5 匀速直线，支持斜向 vx/vy，命中 hits 次后消失）。
    #[allow(clippy::too_many_arguments)]
    fn ex_pierce(&mut self, i: usize, x: f32, y: f32, vx: f32, vy: f32, r: f32, dmg: f32, kb: f32, lu: f32, st: f32, life: f32, hits: u32, style: u32) -> usize {
        let s = self.z_shot(i, x, y, vx, vy, r, dmg, kb, lu, st, life, 5, style);
        let pr = &mut self.projectiles[s];
        pr.gravity = 0.0;
        pr.hits_left = hits.max(1);
        pr.hit_cd_max = 0.22;
        s
    }

    /// 破防穿透直飞（behavior 4，水平直飞不可格挡，最多穿透 hits 次）。
    #[allow(clippy::too_many_arguments)]
    fn ex_breaker(&mut self, i: usize, x: f32, y: f32, vx: f32, r: f32, dmg: f32, kb: f32, lu: f32, st: f32, life: f32, hits: u32, style: u32) -> usize {
        let s = self.z_shot(i, x, y, vx, 0.0, r, dmg, kb, lu, st, life, 4, style);
        let pr = &mut self.projectiles[s];
        pr.hits_left = hits.max(1);
        pr.hit_cd_max = 0.22;
        s
    }

    /// 回旋镖（behavior 1，turn_age 秒后折返，往返均可命中，命中间隔 hit_cd_max）。
    #[allow(clippy::too_many_arguments)]
    fn ex_boomerang(&mut self, i: usize, x: f32, y: f32, vx: f32, r: f32, dmg: f32, kb: f32, lu: f32, st: f32, life: f32, turn_age: f32, hits: u32, style: u32) -> usize {
        let s = self.z_shot(i, x, y, vx, 0.0, r, dmg, kb, lu, st, life, 1, style);
        let pr = &mut self.projectiles[s];
        pr.turn_age = turn_age;
        pr.hits_left = hits.max(1);
        pr.hit_cd_max = 0.26;
        s
    }

    /// 正弦游动弹（behavior 6，围绕显式 base_y 振幅游动）。
    #[allow(clippy::too_many_arguments)]
    fn ex_wave(&mut self, i: usize, x: f32, y: f32, vx: f32, r: f32, dmg: f32, kb: f32, lu: f32, st: f32, life: f32, amp: f32, freq: f32, phase: f32, hits: u32, style: u32) -> usize {
        let s = self.z_shot(i, x, y, vx, 0.0, r, dmg, kb, lu, st, life, 6, style);
        let pr = &mut self.projectiles[s];
        pr.base_y = y;
        pr.amp = amp;
        pr.freq = freq;
        pr.phase = phase;
        pr.hits_left = hits.max(1);
        pr.hit_cd_max = 0.24;
        s
    }

    #[allow(clippy::too_many_arguments)]
    fn ex_lob(&mut self, i: usize, x: f32, y: f32, vx: f32, vy: f32, grav: f32, r: f32, dmg: f32, kb: f32, lu: f32, st: f32, expl_r: f32, life: f32, style: u32) -> usize {
        self.z_lob(i, x, y, vx, vy, grav, r, dmg, kb, lu, st, expl_r, life, style)
    }

    #[allow(clippy::too_many_arguments)]
    fn ex_zone(&mut self, i: usize, x: f32, r: f32, dmg: f32, kb: f32, lu: f32, st: f32, warn: f32, active_life: f32, hits: u32, style: u32) {
        self.z_zone(i, x, r, dmg, kb, lu, st, warn, active_life, hits, style);
    }

    fn ex_fx(&mut self, i: usize, x: f32, y: f32, r: f32, life: f32, style: u32) {
        self.z_fx(i, x, y, r, life, style);
    }

    /// 四技（L+U，variant=3）本体冲撞判定：与发射的远端弹道各司其职，命中后标记本段动作不再重复碰撞。
    fn resolve_branch3_strike(&mut self, i: usize) {
        let p = self.players[i];
        if p.action != ACT_SKILL || p.skill_is_ult || p.skill_variant != 3 || p.hit_done {
            return;
        }
        let typ = self.type_of(i);
        let b = branch3_spec(typ);
        let ft = skill_fire_time(typ);
        if b[3] <= 0.0 || p.action_t < ft || p.action_t > ft + b[1] + 0.06 {
            return;
        }
        let other = 1 - i;
        let d = self.players[other];
        if (d.x - p.x).abs() < 80.0 && (d.y - p.y).abs() < 96.0 {
            self.players[i].hit_done = true;
            let dir = if d.x >= p.x { 1.0 } else { -1.0 };
            self.apply_hit_ex(other, i, dir, b[3], b[4], b[5], 0.36, true, b[6] > 0.5, false);
            self.ex_fx(i, (p.x + d.x) * 0.5, (p.y + d.y) * 0.5 + 44.0, 50.0, 0.28, 500 + typ * 5 + 1);
        }
    }

    /// L+U 四技：28 名角色各自的突进/后撤/穿身/包夹分支（style base+0 主视觉，base+1 副视觉）。
    fn fire_branch3(&mut self, i: usize) {
        let p = self.players[i];
        let typ = self.type_of(i);
        let dir = p.facing;
        let py = p.y;
        let base = 500 + typ * 5;
        let s0 = base;
        let s1 = base + 1;
        self.events |= EV_PROJ_0 << i;
        match typ {
            0 => {
                // INTJ 棱镜折射闪：反手扇形三枚菱形晶刺封位（本体前突 8 伤）。
                for (ox, oy, vx, vy) in [(54.0, 64.0, 760.0, 0.0), (50.0, 74.0, 710.0, 125.0), (50.0, 54.0, 710.0, -125.0)] {
                    self.ex_pierce(i, p.x + dir * ox, py + oy, dir * vx, vy, 12.0, 4.2, 220.0, 80.0, 0.26, 1.4, 1, s0);
                }
            }
            1 => {
                // INTP 酸碱双瓶：低平直抛绿瓶 + 高抛紫瓶，双色试剂爆。
                self.ex_lob(i, p.x + dir * 36.0, py + 62.0, dir * 480.0, 220.0, -1350.0, 15.0, 7.5, 300.0, 180.0, 0.32, 88.0, 1.8, s0);
                self.ex_lob(i, p.x + dir * 28.0, py + 78.0, dir * 330.0, 620.0, -1350.0, 16.0, 7.5, 320.0, 240.0, 0.34, 96.0, 1.8, s1);
            }
            2 => {
                // ENTJ 铁骑冲锋：本体破防重冲后横扫一面令旗枪标。
                self.ex_pierce(i, p.x + dir * 66.0, py + 60.0, dir * 860.0, 0.0, 20.0, 5.5, 360.0, 140.0, 0.32, 1.2, 1, s0);
            }
            3 => {
                // ENTP 偷梁换柱：原地留下一枚漂浮诡辩引号雷，自身前刺低击退便于接招。
                let s = self.ex_wave(i, p.x - dir * 10.0, py + 56.0, dir * 135.0, 17.0, 6.5, 280.0, 220.0, 0.34, 1.2, 14.0, 4.2, 0.0, 1, s1);
                self.projectiles[s].explode_radius = 86.0;
            }
            4 => {
                // INFJ 灯影穿尘：无敌穿身（位移端）并在原地与身侧放两盏正弦漂浮心灯。
                self.buff_self(i, 0.0, 0.0, 0.0, 0.20);
                self.ex_wave(i, p.x - dir * 26.0, py + 62.0, -dir * 210.0, 15.0, 5.5, 240.0, 120.0, 0.3, 1.7, 22.0, 3.4, 0.4, 1, s0);
                self.ex_wave(i, p.x + dir * 60.0, py + 50.0, dir * 280.0, 15.0, 5.5, 240.0, 120.0, 0.3, 1.7, 26.0, 3.8, 1.8, 1, s0);
            }
            5 => {
                // INFP 落英突袭：五片旋转花瓣刃扇形散落，近身铺花路。
                for (ox, vy, k) in [(42.0, 240.0, 0), (52.0, 90.0, 1), (56.0, -30.0, 0), (46.0, 330.0, 1), (40.0, -110.0, 0)] {
                    let s = self.ex_shot(i, p.x + dir * ox, py + 60.0, dir * (520.0 + k as f32 * 70.0), vy, 11.0, 4.0, 160.0, 60.0, 0.28, 1.3, s0);
                    self.projectiles[s].gravity = -560.0;
                }
            }
            6 => {
                // ENFJ 领袖冲阵：向上斜挑的三道金色声波弧，空中接连段。
                for k in 0..3 {
                    self.ex_shot(i, p.x + dir * (54.0 + k as f32 * 10.0), py + 42.0 + k as f32 * 18.0, dir * (640.0 + k as f32 * 70.0), 260.0, 15.0, 4.5, 180.0, 220.0, 0.3, 1.1, s0);
                }
            }
            7 => {
                // ENFP 纸飞机突袭：三架折纸飞机平直/上仰/下俯航线飞行。
                for (ox, oy, vx, vy) in [(50.0, 62.0, 900.0, 0.0), (44.0, 76.0, 820.0, 210.0), (44.0, 50.0, 820.0, -150.0)] {
                    self.ex_shot(i, p.x + dir * ox, py + oy, dir * vx, vy, 12.0, 4.4, 170.0, 80.0, 0.3, 1.5, s0);
                }
            }
            8 => {
                // ISTJ 卡尺突检：回旋游标卡尺（L 型钢尺旋转飞刃往返）。
                self.ex_boomerang(i, p.x + dir * 54.0, py + 54.0, dir * 780.0, 19.0, 6.5, 260.0, 80.0, 0.3, 1.5, 0.52, 2, s0);
            }
            9 => {
                // ISFJ 急救飞扑：扑进护盾 0.6s，菱形散出四枚急救十字镖。
                self.buff_self(i, 0.0, 0.6, 0.2, 0.12);
                for (oy, vx, vy) in [(72.0, 740.0, 0.0), (56.0, 700.0, 110.0), (56.0, 700.0, -110.0), (40.0, 680.0, -30.0)] {
                    self.ex_pierce(i, p.x + dir * 48.0, py + oy, dir * vx, vy, 12.0, 3.8, 180.0, 70.0, 0.28, 1.3, 1, s0);
                }
            }
            10 => {
                // ESTJ 铁砧冲压：本体破防重撞并贴地滚出两柄重锤。
                for ox in [56.0, 84.0] {
                    self.ex_shot(i, p.x + dir * ox, py + 26.0, dir * 620.0, 0.0, 18.0, 5.0, 340.0, 160.0, 0.3, 1.3, s0);
                }
            }
            11 => {
                // ESFJ 礼花滑步：滑步后向四周撒出一圈 8 枚彩带礼花星点（短距散开）。
                for k in 0..8 {
                    let ang = (k as f32) * core::f32::consts::PI * 0.25;
                    let vx = ang.cos() * 360.0 * dir.abs().max(1.0);
                    let vy = ang.sin() * 340.0 + 90.0;
                    let s = self.ex_shot(i, p.x + dir * 20.0, py + 60.0, if k % 2 == 0 { dir * vx.abs() } else { vx }, vy, 9.0, 3.4, 140.0, 90.0, 0.26, 0.65, s1);
                    self.projectiles[s].gravity = -700.0;
                }
                // 前方同步推出一枚带蝴蝶结的礼盒弹，保证前向压制力。
                self.ex_shot(i, p.x + dir * 56.0, py + 56.0, dir * 680.0, 0.0, 16.0, 5.5, 240.0, 120.0, 0.3, 1.3, s0);
            }
            12 => {
                // ISTP 冷钢突切：短无敌滑步并向前上方甩出两枚冷钢薄刃。
                self.buff_self(i, 0.0, 0.0, 0.0, 0.14);
                self.ex_shot(i, p.x + dir * 56.0, py + 52.0, dir * 880.0, 0.0, 14.0, 5.5, 240.0, 100.0, 0.3, 1.3, s0);
                self.ex_shot(i, p.x + dir * 46.0, py + 66.0, dir * 820.0, 230.0, 12.0, 4.5, 200.0, 180.0, 0.3, 1.2, s1);
            }
            13 => {
                // ISFP 泼墨冲刺：向地面泼一条持续冒彩泡的颜料滩（短预警法阵）+ 两支画笔。
                self.ex_zone(i, p.x - dir * 20.0, 72.0, 4.2, 120.0, 140.0, 0.26, 0.12, 1.1, 2, s1);
                self.ex_boomerang(i, p.x + dir * 50.0, py + 64.0, dir * 760.0, 14.0, 5.5, 200.0, 110.0, 0.3, 1.4, 0.48, 2, s0);
            }
            14 => {
                // ESTP 尾鳍漂移：甩尾后踢出一枚板底带火纹的滑板弹。
                self.buff_self(i, 0.0, 0.0, 0.0, 0.10);
                let s = self.ex_shot(i, p.x + dir * 58.0, py + 34.0, dir * 840.0, 260.0, 19.0, 6.5, 300.0, 200.0, 0.32, 1.4, s0);
                self.projectiles[s].gravity = -900.0;
            }
            15 => {
                // ESFP 即兴滑步：后撤滑步同时向正前方送出复古金麦克强光束（穿透 2 段）。
                self.ex_pierce(i, p.x + dir * 58.0, py + 64.0, dir * 980.0, 0.0, 18.0, 8.5, 280.0, 120.0, 0.32, 1.4, 2, s0);
            }
            16 => {
                // 白羊座 赤角破军：向前射出火焰羊角冲顶尖浪。
                self.ex_pierce(i, p.x + dir * 70.0, py + 56.0, dir * 920.0, 0.0, 24.0, 6.5, 380.0, 180.0, 0.32, 1.2, 1, s0);
            }
            17 => {
                // 金牛座 岩角掘进：两块金脉山岩贴地翻滚前碾。
                for (ox, r, vx) in [(54.0, 21.0, 540.0), (92.0, 17.0, 620.0)] {
                    self.ex_shot(i, p.x + dir * ox, py + r, dir * vx, 0.0, r, 5.5, 320.0, 140.0, 0.3, 1.4, s0);
                }
            }
            18 => {
                // 双子座 双生残影：镜像青星从对手侧后方包抄折返（起点在自身前方 210px 向自身飞）。
                self.ex_boomerang(i, p.x + dir * 220.0, py + 62.0, -dir * 760.0, 16.0, 6.0, 200.0, 140.0, 0.3, 1.4, 0.55, 2, s1);
                self.ex_shot(i, p.x + dir * 50.0, py + 48.0, dir * 820.0, 0.0, 12.0, 4.5, 180.0, 90.0, 0.28, 1.2, s0);
            }
            19 => {
                // 巨蟹座 横蟹突袭：双钳剪出两枚交叉弯月水刃，原地留一枚上浮水泡护背。
                self.ex_shot(i, p.x + dir * 52.0, py + 70.0, dir * 720.0, 80.0, 17.0, 5.5, 240.0, 140.0, 0.3, 1.3, s0);
                self.ex_shot(i, p.x + dir * 52.0, py + 44.0, dir * 720.0, -60.0, 17.0, 5.5, 240.0, 140.0, 0.3, 1.3, s1);
                let s = self.ex_wave(i, p.x - dir * 24.0, py + 40.0, -dir * 70.0, 15.0, 4.5, 180.0, 220.0, 0.3, 1.3, 30.0, 3.0, 0.0, 1, s0);
                self.projectiles[s].explode_radius = 66.0;
            }
            20 => {
                // 狮子座 狮王裂空爪：三道平行金红狮爪抓痕冲击波。
                for oy in [44.0, 62.0, 80.0] {
                    self.ex_pierce(i, p.x + dir * 60.0, py + oy, dir * 960.0, 0.0, 12.0, 4.2, 240.0, 90.0, 0.28, 1.2, 1, s0);
                }
            }
            21 => {
                // 处女座 圣穗羽矢：后跃撒出五片扇形白羽金边圣羽。
                for vy in [-180.0, -90.0, 0.0, 90.0, 180.0] {
                    self.ex_shot(i, p.x + dir * 36.0, py + 70.0, dir * 780.0, vy, 12.0, 4.2, 190.0, 90.0, 0.3, 1.5, s0);
                }
            }
            22 => {
                // 天秤座 正义裁决斩：刺出一柄完整十字圣剑破防剑气，并给自己短盾。
                self.buff_self(i, 0.0, 0.7, 0.0, 0.0);
                self.ex_breaker(i, p.x + dir * 64.0, py + 60.0, dir * 1020.0, 18.0, 7.0, 320.0, 140.0, 0.32, 1.4, 2, s0);
            }
            23 => {
                // 天蝎座 冥蝎尾刺：尾后甩出分节蝎尾毒钩直刺（短无敌已配穿身，低击退接招）。
                self.buff_self(i, 0.0, 0.0, 0.0, 0.14);
                self.ex_pierce(i, p.x + dir * 60.0, py + 58.0, dir * 1040.0, 0.0, 14.0, 6.0, 220.0, 120.0, 0.3, 1.3, 2, s0);
            }
            24 => {
                // 射手座 踏星连珠：跃起后向下前方平行连射三支金红强矢。
                for k in 0..3 {
                    self.ex_pierce(i, p.x + dir * (48.0 + k as f32 * 8.0), py + 74.0 - k as f32 * 12.0, dir * 920.0, -110.0, 12.0, 4.5, 200.0, 60.0, 0.28, 1.3, 1, s0);
                }
            }
            25 => {
                // 摩羯座 山羊登岩：跃至高处向前下方斜劈一支深海三叉戟（重力加速下扎）。
                let s = self.ex_shot(i, p.x + dir * 50.0, py + 76.0, dir * 760.0, -520.0, 22.0, 8.0, 340.0, 160.0, 0.34, 1.4, s0);
                self.projectiles[s].gravity = -1250.0;
            }
            26 => {
                // 水瓶座 星瓶倾泻：后跃向地面倾倒三道层层递进的星河瀑布浪。
                for k in 0..3 {
                    self.ex_shot(i, p.x + dir * (36.0 + k as f32 * 18.0), py + 30.0 + k as f32 * 14.0, dir * (620.0 + k as f32 * 90.0), 0.0, 20.0, 4.8, 220.0, 140.0, 0.3, 1.3, s0);
                }
            }
            _ => {
                // 双鱼座 双鱼跃渊：无敌穿身后首尾两尾灵鱼反向交错游弋。
                self.buff_self(i, 0.0, 0.0, 0.0, 0.18);
                self.ex_wave(i, p.x + dir * 54.0, py + 62.0, dir * 520.0, 15.0, 5.0, 200.0, 140.0, 0.3, 1.5, 18.0, 5.0, 0.0, 1, s0);
                self.ex_wave(i, p.x - dir * 20.0, py + 42.0, -dir * 480.0, 14.0, 4.5, 180.0, 120.0, 0.3, 1.4, 16.0, 5.5, 1.6, 1, s1);
            }
        }
    }

    /// 多档奥义发射：uvar 1 = W+I 超必杀（50/40 气，总伤约 12~15，节奏利落）；uvar 2 = S+I 极意奥义（满 100 气，总伤预算 25~32，宏大立体演出）。
    fn fire_super_ult(&mut self, i: usize, uvar: u8) {
        let p = self.players[i];
        let typ = self.type_of(i);
        let dir = p.facing;
        let py = p.y;
        let base = 500 + typ * 5;
        let main_tag = if uvar == 1 { 2 } else { 3 };
        let sub_tag = if uvar == 1 { 2 } else { 4 };
        let s0 = base + main_tag;
        let s1 = base + sub_tag;
        let target_x = self.players[1 - i].x;
        self.events |= EV_PROJ_0 << i;
        self.events |= EV_ULT_0 << i;

        if uvar == 1 {
            match typ {
                0 => {
                    // INTJ 几何裁决阵：前方棱镜晶簇拔地而起（2 段），加两道破防棱镜束。
                    self.ex_zone(i, p.x + dir * 165.0, 96.0, 6.2, 300.0, 240.0, 0.36, 0.36, 0.65, 2, s0);
                    for oy in [52.0, 88.0] {
                        self.ex_breaker(i, p.x + dir * 58.0, py + oy, dir * 1180.0, 14.0, 4.5, 280.0, 140.0, 0.3, 1.4, 1, s0);
                    }
                }
                1 => {
                    // INTP 剧烈中和：高压试剂浪（穿透 2）+ 前方沸腾试剂池法阵（3 段）。
                    self.ex_pierce(i, p.x + dir * 56.0, py + 48.0, dir * 860.0, 0.0, 24.0, 6.5, 280.0, 150.0, 0.32, 1.4, 2, s0);
                    self.ex_zone(i, target_x, 88.0, 4.2, 180.0, 160.0, 0.3, 0.42, 0.95, 3, s0);
                }
                2 => {
                    // ENTJ 军令如山：高抛巨型军令旗砸阵 + 战旗冲击法阵 2 座。
                    self.ex_lob(i, p.x + dir * 44.0, py + 86.0, dir * 480.0, 660.0, -1500.0, 26.0, 8.5, 380.0, 240.0, 0.38, 120.0, 1.8, s0);
                    self.ex_zone(i, p.x + dir * 300.0, 84.0, 4.5, 220.0, 180.0, 0.32, 0.44, 0.8, 2, s0);
                }
                3 => {
                    // ENTP 灵魂拷问：三枚大引号回旋镖扇面飞旋 + 近中距扩音破防音浪。
                    for (oy, vx, ta) in [(78.0, 720.0, 0.55), (58.0, 780.0, 0.48), (38.0, 680.0, 0.62)] {
                        self.ex_boomerang(i, p.x + dir * 50.0, py + oy, dir * vx, 19.0, 5.0, 240.0, 140.0, 0.3, 1.5, ta, 2, s0);
                    }
                    self.skill_strike(i, 175.0, 30.0, 78.0, 4.5, 260.0, 120.0, 0.3, true);
                    self.ex_fx(i, p.x + dir * 110.0, py + 58.0, 66.0, 0.3, s0);
                }
                4 => {
                    // INFJ 明灯普照：环形圣光震开近身 + 四盏天灯抛物洒落。
                    self.buff_self(i, 0.0, 0.8, 0.3, 0.0);
                    self.skill_radial(i, 170.0, 7.0, 320.0, 260.0, 0.34, false);
                    self.ex_fx(i, p.x, py + 50.0, 120.0, 0.38, s0);
                    for (k, ox) in [140.0, 230.0, 320.0, 410.0].iter().enumerate() {
                        let ox = *ox;
                        self.ex_lob(i, p.x + dir * 30.0, py + 96.0, dir * (ox * 1.7), 520.0 + k as f32 * 40.0, -1350.0, 15.0, 3.6, 180.0, 160.0, 0.3, 72.0, 1.8, s0);
                    }
                }
                5 => {
                    // INFP 蝴蝶风暴：六只振翅灵蝶三色交错游飞（扇翅由 age 驱动），自身小护盾。
                    self.buff_self(i, 4.0, 0.7, 0.0, 0.0);
                    for k in 0..6 {
                        let oy = 36.0 + (k % 3) as f32 * 24.0;
                        let ph = k as f32 * 1.05;
                        self.ex_wave(i, p.x + dir * (48.0 + k as f32 * 8.0), py + oy, dir * (540.0 + (k % 2) as f32 * 140.0), 14.0, 3.4, 150.0, 120.0, 0.28, 1.8, 28.0, 7.5, ph, 1, s0);
                    }
                }
                6 => {
                    // ENFJ 共鸣圣裁：前方十字圣光法阵 + 三枚圣辉十字星 + 自疗护盾。
                    self.buff_self(i, 8.0, 0.9, 0.3, 0.0);
                    self.ex_zone(i, p.x + dir * 170.0, 92.0, 5.8, 260.0, 220.0, 0.34, 0.32, 0.65, 2, s0);
                    for vy in [-110.0, 0.0, 110.0] {
                        self.ex_pierce(i, p.x + dir * 52.0, py + 66.0, dir * 840.0, vy, 14.0, 3.6, 180.0, 100.0, 0.3, 1.3, 1, s0);
                    }
                }
                7 => {
                    // ENFP 缤纷气球潮：七只彩色气球正浮力上飘寻敌（behavior 2 正 gravity 上升，碰人范围爆炸）。
                    let cols_k = [0.0, 1.0, 2.0, 3.0, 4.0, 5.0, 6.0];
                    for (k, ck) in cols_k.iter().enumerate() {
                        let vx = dir * (240.0 + (k % 3) as f32 * 120.0) * (1.0 + ck * 0.05);
                        let vy0 = -40.0 + (k % 2) as f32 * 80.0;
                        self.ex_lob(i, p.x + dir * (30.0 + k as f32 * 4.0), py + 60.0 + ck * 6.0, vx, vy0, 290.0, 17.0, 3.5, 160.0, 180.0, 0.3, 68.0, 1.6, s0);
                    }
                }
                8 => {
                    // ISTJ 逐项销号：一排五枚钢印方章依次纵队飞出（时间差连打）+ 短霸体。
                    self.buff_self(i, 0.0, 0.0, 0.4, 0.0);
                    for k in 0..5 {
                        self.ex_shot(i, p.x + dir * (54.0 - k as f32 * 22.0), py + 60.0, dir * 1120.0, 0.0, 16.0, 3.8, 150.0, 80.0, 0.28, 1.2, s0);
                    }
                }
                9 => {
                    // ISFJ 温茶疗盾：近中距三道热茶暖浪 + 近身震开 + 治疗补盾（防守反击型超杀）。
                    self.buff_self(i, 12.0, 1.4, 0.4, 0.0);
                    self.skill_radial(i, 160.0, 5.5, 360.0, 200.0, 0.34, false);
                    for k in 0..3 {
                        self.ex_wave(i, p.x + dir * (50.0 + k as f32 * 16.0), py + 48.0 + k as f32 * 18.0, dir * (640.0 + k as f32 * 60.0), 22.0, 3.8, 200.0, 120.0, 0.3, 1.4, 16.0, 6.0, k as f32 * 1.6, 1, s0);
                    }
                }
                10 => {
                    // ESTJ 一票否决：一记巨型像素铁拳直线破防轰出（速度 1250），近身震退。
                    self.buff_self(i, 0.0, 0.0, 0.3, 0.0);
                    self.skill_strike(i, 120.0, 25.0, 76.0, 4.0, 320.0, 160.0, 0.3, false);
                    self.ex_breaker(i, p.x + dir * 76.0, py + 60.0, dir * 1250.0, 32.0, 10.5, 480.0, 220.0, 0.38, 1.3, 2, s0);
                }
                11 => {
                    // ESFJ 盛大欢迎礼：高抛三枚大礼盒与三枚平直快礼盒交错轰炸 + 自疗。
                    self.buff_self(i, 6.0, 0.7, 0.0, 0.0);
                    for (k, vx) in [320.0, 470.0, 620.0].iter().enumerate() {
                        self.ex_lob(i, p.x + dir * 38.0, py + 78.0, dir * *vx, 560.0, -1450.0, 18.0, 4.6, 220.0, 180.0, 0.32, 86.0, 1.8, s0);
                        self.ex_shot(i, p.x + dir * 54.0, py + 42.0 + k as f32 * 20.0, dir * (760.0 + k as f32 * 60.0), 0.0, 14.0, 3.2, 180.0, 90.0, 0.28, 1.3, s0);
                    }
                }
                12 => {
                    // ISTP 六角风暴：三枚大号六角螺母环刃扇面回旋。
                    self.buff_self(i, 0.0, 0.0, 0.4, 0.0);
                    for (oy, vx, ta) in [(84.0, 740.0, 0.52), (58.0, 820.0, 0.46), (32.0, 700.0, 0.58)] {
                        self.ex_boomerang(i, p.x + dir * 52.0, py + oy, dir * vx, 22.0, 5.2, 260.0, 140.0, 0.3, 1.5, ta, 2, s0);
                    }
                }
                13 => {
                    // ISFP 向日葵绽放：巨型向日葵花盘飞轮慢速往返 + 自疗护盾。
                    self.buff_self(i, 6.0, 0.8, 0.0, 0.0);
                    self.ex_boomerang(i, p.x + dir * 56.0, py + 62.0, dir * 560.0, 34.0, 7.0, 280.0, 200.0, 0.34, 1.9, 0.78, 3, s0);
                }
                14 => {
                    // ESTP U池腾跃：自身跃起 + 短无敌，环形甩出 8 枚滑板轮特技弹（被包围时的反击神技）。
                    self.buff_self(i, 0.0, 0.0, 0.0, 0.28);
                    self.players[i].vy = 540.0;
                    self.players[i].vx = dir * 320.0;
                    self.players[i].y = py.max(2.0);
                    for k in 0..8 {
                        let ang = k as f32 * core::f32::consts::PI * 0.25;
                        self.ex_shot(i, p.x + dir * 20.0, py + 64.0, ang.cos() * 660.0, ang.sin() * 660.0, 14.0, 3.6, 200.0, 140.0, 0.3, 1.1, s0);
                    }
                }
                15 => {
                    // ESFP 高音咏叹调：三道向外扩张的金色声波圆环向前推进 + 自疗。
                    self.buff_self(i, 8.0, 0.0, 0.2, 0.0);
                    for k in 0..3 {
                        self.ex_pierce(i, p.x + dir * (52.0 + k as f32 * 20.0), py + 62.0, dir * (680.0 + k as f32 * 70.0), 0.0, 28.0 + k as f32 * 4.0, 4.8, 280.0, 180.0, 0.32, 1.5, 2, s0);
                    }
                }
                16 => {
                    // 白羊座 火星陨角：巨型羊角熔岩陨石高抛砸落 + 两支火焰矛叉。
                    self.ex_lob(i, p.x + dir * 36.0, py + 92.0, dir * 520.0, 640.0, -1500.0, 30.0, 9.5, 440.0, 260.0, 0.4, 126.0, 1.9, s0);
                    for oy in [44.0, 76.0] {
                        self.ex_breaker(i, p.x + dir * 54.0, py + oy, dir * 1100.0, 14.0, 3.5, 260.0, 100.0, 0.28, 1.3, 1, s1);
                    }
                }
                17 => {
                    // 金牛座 黄金开垦：五座金脉岩刺从近到远依次刺出（阶梯推进，全部破防浮空）。
                    for k in 0..5 {
                        self.ex_zone(i, p.x + dir * (80.0 + k as f32 * 80.0), 56.0, 4.2, 200.0, 320.0, 0.34, 0.20 + k as f32 * 0.07, 0.28, 1, s0);
                    }
                    self.buff_self(i, 0.0, 0.0, 0.5, 0.0);
                }
                18 => {
                    // 双子座 双面戏法：一金一青两枚双生星弹正弦反相缠绕飞行（DNA 星轨），各穿透 2 次。
                    self.ex_wave(i, p.x + dir * 54.0, py + 62.0, dir * 760.0, 18.0, 6.5, 260.0, 150.0, 0.3, 1.7, 34.0, 10.5, 0.0, 2, s0);
                    self.ex_wave(i, p.x + dir * 54.0, py + 62.0, dir * 760.0, 18.0, 6.5, 260.0, 150.0, 0.3, 1.7, 34.0, 10.5, core::f32::consts::PI, 2, s1);
                }
                19 => {
                    // 巨蟹座 月潮回响：银蓝弯月抱珠慢速宽幅穿透（3 次）+ 蟹壳护盾回血。
                    self.buff_self(i, 10.0, 1.5, 0.6, 0.0);
                    self.ex_pierce(i, p.x + dir * 58.0, py + 64.0, dir * 460.0, 0.0, 38.0, 6.0, 320.0, 200.0, 0.34, 2.2, 3, s0);
                }
                20 => {
                    // 狮子座 王者日轮：12 芒燃烧太阳圆盘飞轮慢速大回旋（穿透 3 段）。
                    self.buff_self(i, 0.0, 0.0, 0.3, 0.0);
                    self.ex_boomerang(i, p.x + dir * 56.0, py + 64.0, dir * 620.0, 36.0, 5.5, 280.0, 220.0, 0.34, 2.0, 0.82, 3, s0);
                }
                21 => {
                    // 处女座 圣洁洗礼：圣辉净化回血厚盾 + 前方黄金丰饶角法阵（3 段涌流）+ 七片金边圣羽。
                    self.buff_self(i, 14.0, 1.4, 1.0, 0.0);
                    self.ex_zone(i, target_x, 96.0, 4.5, 220.0, 200.0, 0.34, 0.36, 0.95, 3, s0);
                    for vy in [-200.0, -130.0, -60.0, 0.0, 60.0, 130.0, 200.0] {
                        self.ex_shot(i, p.x + dir * 44.0, py + 70.0, dir * 860.0, vy, 11.0, 2.8, 150.0, 70.0, 0.26, 1.3, s1);
                    }
                }
                22 => {
                    // 天秤座 等价交换：大天平回旋镖（横梁双盘随飞行倾斜摆动）+ 自身回复护盾。
                    self.buff_self(i, 6.0, 0.8, 0.3, 0.0);
                    self.ex_boomerang(i, p.x + dir * 60.0, py + 64.0, dir * 720.0, 30.0, 6.5, 280.0, 160.0, 0.32, 1.6, 0.58, 2, s0);
                }
                23 => {
                    // 天蝎座 剧毒蚀骨针雨：扇面 14 枚碧毒蝎针齐射 + 脚下护位毒雾法阵。
                    for k in 0..14 {
                        let vy = (k as f32 - 6.5) * 52.0;
                        self.ex_shot(i, p.x + dir * 48.0, py + 62.0, dir * (1060.0 - (k % 2) as f32 * 90.0), vy, 9.0, 2.6, 120.0, 40.0, 0.24, 1.2, s0);
                    }
                    self.ex_zone(i, p.x + dir * 40.0, 86.0, 4.0, 180.0, 100.0, 0.3, 0.15, 1.0, 2, s1);
                }
                24 => {
                    // 射手座 破晓黄金弓：贯穿战场的超巨型黄金落日神箭（破防穿透 3 次，极速 1500）。
                    self.buff_self(i, 0.0, 0.0, 0.3, 0.12);
                    self.ex_breaker(i, p.x + dir * 84.0, py + 64.0, dir * 1500.0, 26.0, 13.5, 520.0, 240.0, 0.38, 1.3, 3, s0);
                }
                25 => {
                    // 摩羯座 深海漩涡戟：大三叉戟回旋穿刺（3 段）+ 海潮护盾回血。
                    self.buff_self(i, 10.0, 1.4, 0.4, 0.0);
                    self.ex_wave(i, p.x + dir * 56.0, py + 62.0, dir * 760.0, 30.0, 6.0, 280.0, 160.0, 0.32, 1.7, 26.0, 5.0, 0.0, 3, s0);
                }
                26 => {
                    // 水瓶座 极星冰晶瓶：冰晶星瓶慢速漂移（穿透 3），外围 4 颗小冰星伴生环绕。
                    self.ex_pierce(i, p.x + dir * 56.0, py + 64.0, dir * 440.0, 0.0, 26.0, 5.0, 240.0, 180.0, 0.32, 2.2, 3, s0);
                    for k in 0..4 {
                        self.ex_wave(i, p.x + dir * 56.0, py + 64.0, dir * 440.0, 10.0, 2.8, 140.0, 80.0, 0.26, 2.1, 36.0, 4.5, k as f32 * 1.57, 1, s1);
                    }
                }
                _ => {
                    // 双鱼座 月光泡影：七颗梦幻彩泡正弦漂浮飘向对手，触碰或超时即范围爆破。
                    self.buff_self(i, 6.0, 0.6, 0.0, 0.0);
                    for k in 0..7 {
                        let oy = 32.0 + (k % 3) as f32 * 26.0;
                        let s = self.ex_wave(i, p.x + dir * (46.0 + k as f32 * 10.0), py + oy, dir * (330.0 + (k % 3) as f32 * 55.0), 15.0 + (k % 3) as f32 * 4.0, 3.8, 180.0, 160.0, 0.3, 2.1, 24.0, 3.4 + k as f32 * 0.3, k as f32 * 0.9, 1, s0);
                        self.projectiles[s].explode_radius = 64.0;
                    }
                }
            }
            return;
        }

        // ==================== uvar == 2：S+I 极意奥义（满气终结级演出） ====================
        self.buff_self(i, 0.0, 0.0, 0.5, 0.48);
        match typ {
            0 => {
                // INTJ 神谕蓝图·终焉矩阵：五座棱镜矩阵巨柱交错压阵 + 五根巨型破防棱镜长城横扫。
                for k in 0..5 {
                    self.ex_zone(i, p.x + dir * (120.0 + k as f32 * 135.0), 78.0, 5.6, 260.0, 220.0, 0.34, 0.38 + k as f32 * 0.05, 0.65, 1, s0);
                }
                for (oy, vx) in [(36.0, 880.0), (66.0, 980.0), (98.0, 880.0), (82.0, 1050.0), (52.0, 940.0)] {
                    self.ex_breaker(i, p.x + dir * 62.0, py + oy, dir * vx, 20.0, 4.2, 300.0, 140.0, 0.32, 1.6, 2, s1);
                }
            }
            1 => {
                // INTP 链式反应风暴：八只巨型彩色试剂瓶倾巢抛落（双抛物层次）+ 两座链式反应大釜法阵。
                for k in 0..8 {
                    let vx = 300.0 + k as f32 * 62.0;
                    let vy = 560.0 + (k % 3) as f32 * 110.0;
                    let st = if k % 2 == 0 { s0 } else { s1 };
                    self.ex_lob(i, p.x + dir * 40.0, py + 88.0, dir * vx, vy, -1450.0, 20.0, 5.2, 280.0, 220.0, 0.36, 104.0, 2.1, st);
                }
                self.ex_zone(i, target_x - dir * 90.0, 96.0, 6.5, 260.0, 200.0, 0.36, 0.62, 0.5, 1, s0);
                self.ex_zone(i, target_x + dir * 90.0, 96.0, 6.5, 260.0, 200.0, 0.36, 0.76, 0.5, 1, s0);
            }
            2 => {
                // ENTJ 万马千军·决战号令：四层铁骑军令洪流推进 + 自身霸体回血盾 + 双决战令旗法阵。
                self.buff_self(i, 8.0, 1.2, 0.9, 0.0);
                for k in 0..4 {
                    self.ex_breaker(i, p.x + dir * (60.0 + k as f32 * 36.0), py + 56.0, dir * (880.0 + k as f32 * 80.0), 30.0, 6.0, 360.0, 180.0, 0.36, 1.6, 2, s0);
                }
                self.ex_zone(i, target_x - dir * 80.0, 90.0, 6.0, 260.0, 200.0, 0.36, 0.42, 0.6, 1, s1);
                self.ex_zone(i, target_x + dir * 90.0, 90.0, 6.0, 260.0, 200.0, 0.36, 0.62, 0.6, 1, s1);
            }
            3 => {
                // ENTP 终极悖论：四座言灵声波塔封锁脚下 + 左右两侧对向交错贯穿的引号巨矛交叉火力！
                for k in 0..4 {
                    self.ex_zone(i, target_x + dir * (k as f32 * 95.0 - 140.0), 72.0, 4.8, 220.0, 200.0, 0.32, 0.40 + k as f32 * 0.06, 0.7, 2, s0);
                }
                for k in 0..4 {
                    let oy = 36.0 + k as f32 * 24.0;
                    // 从对手身后方向射回的一组弹幕，与自身正射弹幕对穿，形成立体交叉火线。
                    self.ex_pierce(i, target_x + dir * 680.0, py + oy + 10.0, -dir * (960.0 + k as f32 * 70.0), 0.0, 16.0, 4.0, 240.0, 120.0, 0.3, 1.6, 2, s1);
                    self.ex_pierce(i, p.x + dir * 50.0, py + oy + 4.0, dir * (980.0 + k as f32 * 60.0), 0.0, 15.0, 4.0, 240.0, 120.0, 0.3, 1.6, 2, s0);
                }
            }
            4 => {
                // INFJ 万家灯火·彼岸长明：大幅治疗护体无敌 + 前方六座心灯圣坛光柱 + 一盏巨型引路圣灯缓漂净化。
                self.buff_self(i, 18.0, 2.2, 1.2, 0.6);
                for k in 0..6 {
                    self.ex_zone(i, target_x + dir * (k as f32 * 96.0 - 220.0), 74.0, 5.2, 220.0, 200.0, 0.32, 0.38 + (k % 3) as f32 * 0.08, 0.65, 1, s0);
                }
                self.ex_pierce(i, p.x + dir * 60.0, py + 68.0, dir * 390.0, 0.0, 38.0, 6.5, 280.0, 160.0, 0.34, 2.4, 4, s1);
            }
            5 => {
                // INFP 永恒春日·万花圣域：五座花田圣域巨花绽放（地面）+ 十八片空中花瓣雨（立体双重封锁），自疗厚盾。
                self.buff_self(i, 15.0, 1.6, 0.8, 0.4);
                for k in 0..5 {
                    self.ex_zone(i, target_x + dir * (k as f32 * 115.0 - 230.0), 86.0, 5.4, 220.0, 200.0, 0.32, 0.38 + k as f32 * 0.05, 0.7, 2, s0);
                }
                for k in 0..14 {
                    let ox = dir * (80.0 + k as f32 * 44.0);
                    let s = self.ex_shot(i, target_x + ox, py + 250.0 + (k % 3) as f32 * 34.0, dir * 120.0, -120.0, 12.0, 3.0, 140.0, 80.0, 0.26, 2.4, s1);
                    self.projectiles[s].gravity = -190.0;
                }
            }
            6 => {
                // ENFJ 理想国降临·万众一心：七道圣光审判柱连降 + 巨型绿金圣光洪流 + 满增益护体。
                self.buff_self(i, 20.0, 2.0, 1.4, 0.6);
                for k in 0..7 {
                    self.ex_zone(i, target_x + dir * (k as f32 * 92.0 - 260.0), 70.0, 5.8, 240.0, 220.0, 0.34, 0.42 + k as f32 * 0.05, 0.6, 1, s0);
                }
                self.ex_pierce(i, p.x + dir * 68.0, py + 60.0, dir * 900.0, 0.0, 34.0, 7.5, 360.0, 180.0, 0.36, 1.5, 3, s1);
            }
            7 => {
                // ENFP 彩虹嘉年华·奇想环游：双向彩虹风车风暴 + 十四只彩条热气球雨 + 自疗无敌。
                self.buff_self(i, 14.0, 1.5, 0.8, 0.4);
                self.ex_boomerang(i, p.x + dir * 54.0, py + 64.0, dir * 720.0, 32.0, 6.0, 280.0, 180.0, 0.34, 2.0, 0.85, 3, s0);
                self.ex_boomerang(i, p.x - dir * 54.0, py + 64.0, -dir * 680.0, 30.0, 5.0, 240.0, 160.0, 0.32, 1.6, 0.65, 2, s1);
                for k in 0..12 {
                    let vx = 240.0 + (k % 6) as f32 * 85.0;
                    self.ex_lob(i, p.x + dir * 30.0, py + 110.0, dir * vx, 660.0 + (k % 3) as f32 * 60.0, -1450.0, 18.0, 4.6, 240.0, 180.0, 0.32, 88.0, 2.1, s0);
                }
            }
            8 => {
                // ISTJ 绝对流程·全库封存：四座钢印巨玺砸阵法阵 + 上中下三道巨型标尺光闸横扫。
                for k in 0..4 {
                    self.ex_zone(i, target_x + dir * (k as f32 * 110.0 - 160.0), 84.0, 6.8, 280.0, 220.0, 0.36, 0.40 + k as f32 * 0.06, 0.55, 1, s0);
                }
                for oy in [34.0, 62.0, 90.0] {
                    self.ex_breaker(i, p.x + dir * 64.0, py + oy, dir * 980.0, 14.0, 4.8, 300.0, 120.0, 0.32, 1.6, 2, s1);
                }
            }
            9 => {
                // ISFJ 仁心壁垒·生命涌泉：巨额回血 + 超长护盾霸体 + 四座守护十字光塔 + 十二瓶药剂轰炸。
                self.buff_self(i, 28.0, 2.6, 2.0, 1.0);
                for k in 0..4 {
                    self.ex_zone(i, target_x + dir * (k as f32 * 120.0 - 180.0), 88.0, 6.2, 260.0, 220.0, 0.34, 0.42 + k as f32 * 0.06, 0.65, 2, s0);
                }
                for k in 0..10 {
                    let vx = 300.0 + k as f32 * 52.0;
                    self.ex_lob(i, p.x + dir * 36.0, py + 92.0, dir * vx, 600.0, -1450.0, 14.0, 4.0, 200.0, 160.0, 0.3, 80.0, 2.0, s1);
                }
            }
            10 => {
                // ESTJ 铁腕统治·终极裁决：五座巨锤铁砧天降法阵 + 四道赤红重拳冲击波连轰。
                self.buff_self(i, 0.0, 1.0, 1.0, 0.6);
                for k in 0..5 {
                    self.ex_zone(i, target_x + dir * (k as f32 * 105.0 - 210.0), 86.0, 7.5, 340.0, 180.0, 0.38, 0.40 + k as f32 * 0.06, 0.5, 1, s0);
                }
                for k in 0..4 {
                    self.ex_breaker(i, p.x + dir * (64.0 + k as f32 * 28.0), py + 40.0 + (k % 2) as f32 * 36.0, dir * (1020.0 + k as f32 * 80.0), 22.0, 4.6, 360.0, 160.0, 0.34, 1.4, 2, s1);
                }
            }
            11 => {
                // ESFJ 皇家盛宴·万礼归心：五座三层豪华礼盒塔法阵 + 十四只丝带礼盒高抛盛宴雨 + 自疗。
                self.buff_self(i, 16.0, 1.8, 1.2, 0.6);
                for k in 0..5 {
                    self.ex_zone(i, target_x + dir * (k as f32 * 120.0 - 230.0), 82.0, 5.8, 240.0, 200.0, 0.34, 0.38 + k as f32 * 0.05, 0.65, 1, s0);
                }
                for k in 0..14 {
                    let vx = 260.0 + (k % 7) as f32 * 72.0;
                    self.ex_lob(i, p.x + dir * 34.0, py + 104.0, dir * vx, 620.0 + (k % 3) as f32 * 70.0, -1450.0, 17.0, 4.4, 220.0, 180.0, 0.32, 86.0, 2.2, s1);
                }
            }
            12 => {
                // ISTP 精密分解·万刃工坊：四座磁力机械卡钳咬合阵 + 八枚交错冷钢薄刃与扳手流。
                self.buff_self(i, 0.0, 1.0, 0.8, 0.3);
                for k in 0..4 {
                    self.ex_zone(i, target_x + dir * (k as f32 * 120.0 - 175.0), 88.0, 5.4, 240.0, 160.0, 0.32, 0.40 + k as f32 * 0.05, 0.8, 2, s0);
                }
                for k in 0..8 {
                    let oy = 30.0 + (k % 4) as f32 * 24.0;
                    let st = if k % 2 == 0 { s1 } else { s0 };
                    self.ex_pierce(i, p.x + dir * (54.0 + k as f32 * 10.0), py + oy, dir * (920.0 + k as f32 * 40.0), 0.0, 14.0, 3.8, 220.0, 120.0, 0.3, 1.4, 2, st);
                }
            }
            13 => {
                // ISFP 大师真迹·向日葵原野：五座调色盘法阵盛开巨型向日葵柱 + 三排巨幅颜料倾盆泼墨。
                self.buff_self(i, 14.0, 1.6, 0.8, 0.5);
                for k in 0..5 {
                    self.ex_zone(i, target_x + dir * (k as f32 * 118.0 - 230.0), 88.0, 6.4, 240.0, 200.0, 0.34, 0.38 + k as f32 * 0.05, 0.65, 2, s0);
                }
                for k in 0..12 {
                    let vx = 260.0 + (k % 4) as f32 * 120.0;
                    self.ex_lob(i, p.x + dir * 34.0, py + 118.0, dir * vx, 720.0, -1500.0, 20.0, 4.4, 240.0, 160.0, 0.32, 86.0, 2.1, s1);
                }
            }
            14 => {
                // ESTP 街头传奇·终极特技秀：滑板极速狂飙前冲 200px + 六连街头涂鸦火焰滑板阵 + 十二枚滑板喷漆轰炸。
                self.buff_self(i, 0.0, 1.0, 0.6, 0.7);
                self.players[i].vx = dir * 980.0;
                for k in 0..6 {
                    self.ex_zone(i, p.x + dir * (110.0 + k as f32 * 110.0), 78.0, 7.2, 320.0, 240.0, 0.36, 0.26 + k as f32 * 0.06, 0.45, 1, s0);
                }
                for k in 0..10 {
                    let vx = 360.0 + k as f32 * 55.0;
                    let s = self.ex_shot(i, p.x + dir * 40.0, py + 130.0, dir * vx, 240.0, 16.0, 3.8, 220.0, 140.0, 0.3, 1.8, s1);
                    self.projectiles[s].gravity = -1250.0;
                }
            }
            15 => {
                // ESFP 巨星演唱会·安可永不停歇：五座巨型音响塔声波舞台法阵 + 十四枚金音符雨 + 自疗厚盾。
                self.buff_self(i, 15.0, 1.8, 1.0, 0.5);
                for k in 0..5 {
                    self.ex_zone(i, target_x + dir * (k as f32 * 118.0 - 230.0), 86.0, 4.8, 220.0, 180.0, 0.32, 0.38 + k as f32 * 0.05, 0.85, 2, s0);
                }
                for k in 0..14 {
                    let vx = 220.0 + (k % 7) as f32 * 68.0;
                    self.ex_lob(i, p.x + dir * 30.0, py + 120.0, dir * vx, 680.0, -1400.0, 16.0, 3.8, 180.0, 160.0, 0.3, 76.0, 2.2, s1);
                }
            }
            16 => {
                // 白羊座 白羊圣域·黄道第一击：七颗羊角火流星砸阵成圣火图腾柱 + 巨型金色圣羊冲顶火潮（穿透 4 次）。
                self.buff_self(i, 0.0, 1.0, 0.8, 0.4);
                for k in 0..7 {
                    self.ex_zone(i, target_x + dir * (k as f32 * 96.0 - 270.0), 70.0, 5.6, 260.0, 200.0, 0.34, 0.36 + k as f32 * 0.05, 0.55, 1, s0);
                }
                self.ex_pierce(i, p.x + dir * 70.0, py + 62.0, dir * 980.0, 0.0, 48.0, 6.5, 380.0, 200.0, 0.36, 1.8, 4, s1);
            }
            17 => {
                // 金牛座 金牛神座·大地沉眠：两座超宽大地圣坛巨岩神牛柱 + 八颗金纹陨石天降 + 近身震地。
                self.buff_self(i, 12.0, 2.0, 1.2, 0.3);
                self.ex_zone(i, target_x - dir * 120.0, 124.0, 5.8, 260.0, 200.0, 0.36, 0.42, 0.85, 3, s0);
                self.ex_zone(i, target_x + dir * 130.0, 124.0, 5.8, 260.0, 200.0, 0.36, 0.52, 0.85, 3, s0);
                for k in 0..8 {
                    let vx = 220.0 + (k % 4) as f32 * 120.0;
                    self.ex_lob(i, p.x + dir * 30.0, py + 120.0, dir * vx, 680.0, -1500.0, 22.0, 4.8, 260.0, 180.0, 0.34, 92.0, 2.1, s1);
                }
            }
            18 => {
                // 双子座 双子座·双星神谕：金青六座交错双星法阵 + 一金一青两颗巨型星核从左右对向对冲穿透！
                for k in 0..6 {
                    let st = if k % 2 == 0 { s0 } else { s1 };
                    self.ex_zone(i, target_x + dir * (k as f32 * 92.0 - 230.0), 68.0, 5.4, 220.0, 200.0, 0.32, 0.38 + (k % 2) as f32 * 0.06, 0.6, 1, st);
                }
                self.ex_pierce(i, p.x + dir * 60.0, py + 62.0, dir * 880.0, 0.0, 32.0, 7.5, 340.0, 200.0, 0.36, 1.6, 3, s0);
                self.ex_pierce(i, target_x + dir * 620.0, py + 62.0, -dir * 880.0, 0.0, 32.0, 7.5, 340.0, 200.0, 0.36, 1.6, 3, s1);
            }
            19 => {
                // 巨蟹座 巨蟹宫·满月大潮汐：五道带白浪顶的层叠巨型海啸浪墙推进 + 三座满月潮汐漩涡柱。
                for k in 0..5 {
                    self.ex_pierce(i, p.x + dir * (60.0 + k as f32 * 34.0), py + 42.0, dir * (720.0 + k as f32 * 60.0), 0.0, 38.0, 5.6, 300.0, 170.0, 0.34, 1.5, 2, s0);
                }
                for k in 0..3 {
                    self.ex_zone(i, target_x + dir * (k as f32 * 140.0 - 140.0), 94.0, 6.2, 260.0, 220.0, 0.34, 0.38 + k as f32 * 0.08, 0.7, 2, s1);
                }
            }
            20 => {
                // 狮子座 狮子宫·日神王座降临：三座巨型烈焰日冕王座法阵 + 超巨型太阳星核砸落放射日珥！
                for k in 0..3 {
                    self.ex_zone(i, target_x + dir * (k as f32 * 150.0 - 150.0), 96.0, 5.8, 240.0, 200.0, 0.34, 0.38 + k as f32 * 0.08, 0.85, 3, s0);
                }
                self.ex_lob(i, p.x + dir * 40.0, py + 130.0, dir * 460.0, 760.0, -1550.0, 46.0, 10.0, 460.0, 280.0, 0.42, 165.0, 2.1, s1);
            }
            21 => {
                // 处女座 处女宫·雅典娜星穗圣典：六座巨型圣书光柱法阵 + 十八条金麦叶白圣羽斜雨（空域封锁），自疗无敌。
                self.buff_self(i, 20.0, 1.8, 1.0, 0.7);
                for k in 0..6 {
                    self.ex_zone(i, target_x + dir * (k as f32 * 100.0 - 250.0), 76.0, 6.2, 240.0, 200.0, 0.34, 0.38 + k as f32 * 0.05, 0.65, 2, s0);
                }
                for k in 0..16 {
                    let ox = dir * (60.0 + k as f32 * 38.0);
                    let s = self.ex_shot(i, target_x + ox, py + 260.0 + (k % 2) as f32 * 40.0, dir * 160.0, -260.0, 12.0, 2.8, 130.0, 60.0, 0.26, 2.2, s1);
                    self.projectiles[s].gravity = -220.0;
                }
            }
            22 => {
                // 天秤座 天秤宫·最终审判天平：三座巨型天平圣剑插地法阵 + 上中下六层双向圣剑气交错封场。
                for k in 0..3 {
                    self.ex_zone(i, target_x + dir * (k as f32 * 150.0 - 150.0), 96.0, 7.0, 280.0, 200.0, 0.36, 0.40 + k as f32 * 0.07, 0.6, 1, s0);
                }
                for oy in [32.0, 58.0, 86.0] {
                    self.ex_breaker(i, p.x + dir * 60.0, py + oy, dir * 1060.0, 16.0, 4.4, 280.0, 120.0, 0.32, 1.5, 2, s1);
                    self.ex_breaker(i, target_x + dir * 680.0, py + oy + 10.0, -dir * 980.0, 15.0, 4.0, 260.0, 110.0, 0.3, 1.5, 2, s1);
                }
            }
            23 => {
                // 天蝎座 天蝎宫·冥府剧毒之心：三条巨型盘旋蝎尾毒钩柱法阵 + 剧毒之心高抛溅射十二滴毒雨。
                self.buff_self(i, 0.0, 1.0, 0.8, 0.4);
                for k in 0..3 {
                    self.ex_zone(i, target_x + dir * (k as f32 * 155.0 - 155.0), 98.0, 5.4, 220.0, 180.0, 0.34, 0.40 + k as f32 * 0.07, 0.95, 3, s0);
                }
                self.ex_lob(i, p.x + dir * 40.0, py + 112.0, dir * 480.0, 680.0, -1450.0, 32.0, 8.0, 320.0, 220.0, 0.38, 145.0, 2.0, s1);
            }
            24 => {
                // 射手座 射手宫·人马座流星雨：十八支斜坠火焰流星箭砸遍前方战场（高空斜向轰炸）+ 三座星落余烬法阵。
                self.buff_self(i, 0.0, 1.2, 0.6, 0.6);
                for k in 0..14 {
                    let ox = dir * (30.0 + k as f32 * 44.0);
                    self.ex_lob(i, target_x + ox - dir * 180.0, py + 340.0 + (k % 3) as f32 * 30.0, dir * 360.0, -860.0, -900.0, 16.0, 4.4, 240.0, 180.0, 0.32, 82.0, 1.5, s1);
                }
                for k in 0..3 {
                    self.ex_zone(i, target_x + dir * (k as f32 * 150.0 - 150.0), 88.0, 6.0, 260.0, 180.0, 0.34, 0.36 + k as f32 * 0.07, 0.7, 2, s0);
                }
            }
            25 => {
                // 摩羯座 摩羯宫·山海镇狱：四座深海巨礁山柱法阵 + 三柄巨型海皇三叉戟从苍穹垂直贯入！
                self.buff_self(i, 10.0, 1.8, 0.8, 0.5);
                for k in 0..4 {
                    self.ex_zone(i, target_x + dir * (k as f32 * 128.0 - 192.0), 92.0, 6.4, 260.0, 220.0, 0.34, 0.38 + k as f32 * 0.06, 0.65, 2, s0);
                }
                for k in 0..3 {
                    self.ex_lob(i, target_x + dir * (k as f32 * 135.0 - 135.0), py + 390.0, dir * 20.0, -980.0, -900.0, 30.0, 8.5, 360.0, 220.0, 0.38, 130.0, 1.4, s1);
                }
            }
            26 => {
                // 水瓶座 水瓶宫·银河潮汐永劫：六座螺旋银河光柱法阵 + 三颗螺旋星系核缓推（穿透 4 次）。
                self.buff_self(i, 10.0, 1.6, 0.8, 0.5);
                for k in 0..6 {
                    self.ex_zone(i, target_x + dir * (k as f32 * 96.0 - 230.0), 78.0, 5.2, 220.0, 200.0, 0.34, 0.38 + k as f32 * 0.05, 0.85, 3, s0);
                }
                for k in 0..3 {
                    self.ex_pierce(i, p.x + dir * (54.0 + k as f32 * 22.0), py + 44.0 + k as f32 * 22.0, dir * (420.0 + k as f32 * 40.0), 0.0, 30.0, 5.6, 280.0, 160.0, 0.34, 2.0, 4, s1);
                }
            }
            _ => {
                // 双鱼座 双鱼宫·沧海永恒之梦：五座泡沫海法阵（双鱼盘旋跃海）+ 十二颗巨型梦幻光泡包围漂浮。
                self.buff_self(i, 16.0, 2.0, 0.8, 0.6);
                for k in 0..5 {
                    self.ex_zone(i, target_x + dir * (k as f32 * 115.0 - 225.0), 88.0, 5.6, 240.0, 200.0, 0.34, 0.38 + k as f32 * 0.05, 0.85, 3, s0);
                }
                for k in 0..10 {
                    let oy = 30.0 + (k % 4) as f32 * 26.0;
                    let s = self.ex_wave(i, p.x + dir * (48.0 + k as f32 * 18.0), py + oy, dir * (310.0 + (k % 3) as f32 * 40.0), 18.0, 4.2, 180.0, 160.0, 0.3, 2.4, 26.0, 3.2, k as f32 * 0.7, 1, s1);
                    self.projectiles[s].explode_radius = 72.0;
                }
            }
        }

        // 觉醒状态下的极意奥义统一视觉增幅（同步放大预警判定半径与绘制半径，不改变法阵外逻辑）。
        if p.awakened {
            self.ex_fx(i, p.x, py + 58.0, 110.0, 0.45, s0);
        }
    }

'''

rep("    fn fire_skill(&mut self, i: usize) {", EXTRA_IMPL + "    fn fire_skill(&mut self, i: usize) {")

LIB.write_text(text, encoding="utf-8")
print("lib.rs patched successfully. Lines:", len(text.splitlines()))
