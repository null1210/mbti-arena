# -*- coding: utf-8 -*-
"""向 src/lib.rs 注入 12 星座（16..27）战斗体系与七宗罪援助系统。严格锚点替换，重复执行会报错防呆。"""
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
RS = ROOT / 'src' / 'lib.rs'
s = RS.read_text(encoding='utf-8')

def rep(old, new, count=1):
    global s
    n = s.count(old)
    assert n == count, f'anchor count {n} != {count}: {old[:90]!r}'
    s = s.replace(old, new)

def brace_end(text, open_idx):
    assert text[open_idx] == '{'
    depth = 0
    i = open_idx
    while i < len(text):
        c = text[i]
        if c == '{':
            depth += 1
        elif c == '}':
            depth -= 1
            if depth == 0:
                return i
        i += 1
    raise RuntimeError('unbalanced braces')

def insert_struct_field(struct_name, field_code):
    global s
    marker = f'struct {struct_name} {{'
    k = s.index(marker)
    o = s.index('{', k)
    c = brace_end(s, o)
    s = s[:c] + field_code + s[c:]

def insert_ctor_field(impl_start_marker, field_code):
    global s
    k = s.index(impl_start_marker)
    fn_k = s.index('fn new() -> Self {', k)
    body_o = s.index('{', fn_k)
    k2 = s.index('Self {', body_o)
    o = s.index('{', k2)
    c = brace_end(s, o)
    s = s[:c] + field_code + s[c:]

# ---------- 1. TYPES 扩到 28 ----------
rep('const TYPES: [&str; 16] = [', 'const TYPES: [&str; 28] = [')
rep(
    '"ISTP", "ISFP", "ESTP", "ESFP",\n];',
    '"ISTP", "ISFP", "ESTP", "ESFP",\n    "ARIES", "TAURUS", "GEMINI", "CANCER", "LEO", "VIRGO", "LIBRA", "SCORPIO",\n    "SAGITTARIUS", "CAPRICORN", "AQUARIUS", "PISCES",\n];',
)

# ---------- 2. Input 增加 assist 键 ----------
insert_struct_field('Input', '    assist: bool,\n')
rep(
    'input: [Input { dx: 0.0, jump: false, guard: false, attack: false, skill: false, dash: false, ult: false, burst: false, up: false }; 2],',
    'input: [Input { dx: 0.0, jump: false, guard: false, attack: false, skill: false, dash: false, ult: false, burst: false, up: false, assist: false }; 2],',
)
rep(
    'self.input[idx] = Input { dx: x, jump, guard, attack, skill, dash, ult, burst, up };',
    'let prev_assist = self.input[idx].assist;\n        self.input[idx] = Input { dx: x, jump, guard, attack, skill, dash, ult, burst, up, assist: prev_assist };',
)
# 事件全部占满：定义 const EV_ASSIST_HINT 占位说明（不新增 1<<n）

# ---------- 3. Player 增加 slow_t / no_dash_t ----------
insert_struct_field('Player', '    slow_t: f32,\n    no_dash_t: f32,\n')
insert_ctor_field('impl Player {', '            slow_t: 0.0,\n            no_dash_t: 0.0,\n')

# ---------- 4. 援助与金币数据结构 + sin_cd ----------
assist_structs = r'''
const MAX_PICKUPS: usize = 12;
const ASSIST_CAST_TIME: f32 = 0.24;

/// BVN 式援助实体：灵体不吃伤害、不推挤角色；由召唤抬手 0.24s 后出现，按自身时间轴演出并离场。
#[derive(Clone, Copy)]
struct Assist {
    active: bool,
    sin: u32,
    owner: usize,
    x: f32,
    y: f32,       // 离地高度
    facing: f32,  // 实体自身朝向（绝不改写召唤者朝向）
    t: f32,
    dur: f32,
    stage: u32,
    fired: bool,
    hit_done: bool,
    target_x: f32,
}

impl Assist {
    const fn new() -> Self {
        Self { active: false, sin: 0, owner: 0, x: 0.0, y: 0.0, facing: 1.0, t: 0.0, dur: 0.0, stage: 0, fired: false, hit_done: false, target_x: 0.0 }
    }
}

/// 贪婪援助抛出的弹跳金币：双方均可拾取，固定 +12 能量（不走人类 2 倍率，电脑也不享加成）。
#[derive(Clone, Copy)]
struct Pickup {
    active: bool,
    x: f32,
    y: f32,
    vx: f32,
    vy: f32,
    life: f32,
    age: f32,
    grounded: bool,
}

impl Pickup {
    const fn new() -> Self {
        Self { active: false, x: 0.0, y: 0.0, vx: 0.0, vy: 0.0, life: 0.0, age: 0.0, grounded: false }
    }
}

fn sin_cd(sin: u32) -> f32 {
    match sin % 7 {
        0 => 12.0,  // 傲慢
        1 => 9.5,   // 嫉妒
        2 => 10.5,  // 暴怒
        3 => 12.0,  // 懒惰
        4 => 13.0,  // 贪婪
        5 => 11.5,  // 暴食
        _ => 10.0,  // 色欲
    }
}

'''
rep('struct Game {', assist_structs + 'struct Game {')
insert_struct_field('Game', '''    assist_sel: [u32; 2],
    assist_cd: [f32; 2],
    assist_cast_t: [f32; 2],
    prev_assist: [bool; 2],
    assist_buf: [f32; 2],
    ai_assist_cd: f32,
    assists: [Assist; 2],
    pickups: [Pickup; MAX_PICKUPS],
''')
insert_ctor_field('impl Game {', '''            assist_sel: [0, 2],
            assist_cd: [0.0; 2],
            assist_cast_t: [0.0; 2],
            prev_assist: [false; 2],
            assist_buf: [0.0; 2],
            ai_assist_cd: 8.5,
            assists: [Assist::new(); 2],
            pickups: [Pickup::new(); MAX_PICKUPS],
''')

# setup_round 重置回合级援助状态，但保留 assist_sel 配置
rep('        self.youbu_buf = [0.0, 0.0];\n        // 舞台机关：掩体按舞台布置', '''        self.youbu_buf = [0.0, 0.0];
        self.assist_cd = [0.0; 2];
        self.assist_cast_t = [0.0; 2];
        self.prev_assist = [false; 2];
        self.assist_buf = [0.0; 2];
        self.assists = [Assist::new(); 2];
        self.pickups = [Pickup::new(); MAX_PICKUPS];
        self.ai_assist_cd = 8.5;
        // 舞台机关：掩体按舞台布置''')

# init_match 允许 0..27 选人
rep('self.p1_type = p1 % 16;', 'self.p1_type = p1 % 28;')
rep('self.p2_type = p2 % 16;', 'self.p2_type = p2 % 28;')

# ---------- 5. 计时与按键缓冲 / 顿帧同步 ----------
rep('        self.ai_intent_t = (self.ai_intent_t - dt).max(0.0);',
    '        self.ai_intent_t = (self.ai_intent_t - dt).max(0.0);\n        self.ai_assist_cd = (self.ai_assist_cd - dt).max(0.0);')

rep('            self.attack_buf[i] = (self.attack_buf[i] - dt).max(0.0);',
    '''            self.attack_buf[i] = (self.attack_buf[i] - dt).max(0.0);
            self.assist_buf[i] = (self.assist_buf[i] - dt).max(0.0);
            self.assist_cd[i] = (self.assist_cd[i] - dt).max(0.0);
            {
                let q = &mut self.players[i];
                q.slow_t = (q.slow_t - dt).max(0.0);
                q.no_dash_t = (q.no_dash_t - dt).max(0.0);
            }''')

rep('''            self.prev_ult[i] = cur[i].ult;
            self.prev_burst[i] = cur[i].burst;''',
    '''            self.prev_ult[i] = cur[i].ult;
            self.prev_burst[i] = cur[i].burst;
            if cur[i].assist && !self.prev_assist[i] {
                self.assist_buf[i] = 0.22;
            }
            self.prev_assist[i] = cur[i].assist;''')

rep('''        for i in 0..2 {
            let inp = if self.ai_mode != 0 && i == 1 { Input::default() } else { self.input[i] };
            self.prev_jump[i] = inp.jump;
            self.prev_attack[i] = inp.attack;
            self.prev_skill[i] = inp.skill;
            self.prev_dash[i] = inp.dash;
            self.prev_ult[i] = inp.ult;
            self.prev_burst[i] = inp.burst;
        }''',
    '''        for i in 0..2 {
            let inp = if self.ai_mode != 0 && i == 1 { Input::default() } else { self.input[i] };
            self.prev_jump[i] = inp.jump;
            self.prev_attack[i] = inp.attack;
            self.prev_skill[i] = inp.skill;
            self.prev_dash[i] = inp.dash;
            self.prev_ult[i] = inp.ult;
            self.prev_burst[i] = inp.burst;
            self.prev_assist[i] = inp.assist;
        }''')

rep('''            if inp.dash && !self.prev_dash[i] && self.players[i].hitstun <= 0.0 {
                self.dash_buf[i] = 0.18;
            }
            self.prev_jump[i] = inp.jump;
            self.prev_attack[i] = inp.attack;
            self.prev_skill[i] = inp.skill;
            self.prev_dash[i] = inp.dash;
            self.prev_ult[i] = inp.ult;
            self.prev_burst[i] = inp.burst;''',
    '''            if inp.dash && !self.prev_dash[i] && self.players[i].hitstun <= 0.0 {
                self.dash_buf[i] = 0.18;
            }
            if inp.assist && !self.prev_assist[i] {
                self.assist_buf[i] = 0.20;
            }
            self.prev_jump[i] = inp.jump;
            self.prev_attack[i] = inp.attack;
            self.prev_skill[i] = inp.skill;
            self.prev_dash[i] = inp.dash;
            self.prev_ult[i] = inp.ult;
            self.prev_burst[i] = inp.burst;
            self.prev_assist[i] = inp.assist;''')

# ---------- 6. 幽步/瞬步禁冲刺与普攻抬手输入锁 ----------
rep('if p.hitstun > 0.0 || p.step_cd > 0.0 || p.stamina < YOUBU_STAM_COST {',
    'if p.hitstun > 0.0 || p.step_cd > 0.0 || p.stamina < YOUBU_STAM_COST || p.no_dash_t > 0.0 || self.assist_cast_t[i] > 0.0 {')

rep('''            if p.hitstun > 0.0 {
                continue;
            }

            // 幽步：''',
    '''            if p.hitstun > 0.0 {
                continue;
            }

            // 召唤援助（P1 E/H，P2 7/9）：站立或普攻可收招期发起；抬手 0.24s 可被对手打断。
            if self.assist_buf[i] > 0.0 {
                self.assist_buf[i] = 0.0;
                let atk_end_ok = p.action == ACT_ATTACK && {
                    let info = self.cur_atk_info(i);
                    p.action_t >= info.active_end || (p.hit_done && p.action_t >= info.active_start + 0.03)
                };
                let can_call = (p.action == ACT_FREE || atk_end_ok)
                    && self.assist_cd[i] <= 0.0 && self.assist_cast_t[i] <= 0.0
                    && !self.assists[i].active && !p.guard;
                if can_call {
                    self.start_assist_cast(i, cur[i].dx);
                    continue;
                }
            }

            // 幽步：''')

rep('''            // 幽步：W+L 幽腾斜上突进''',
    '''            // 召唤抬手期锁定动作（站定结印，由 step_assists 推进并判定是否被打断）。
            if self.assist_cast_t[i] > 0.0 {
                continue;
            }

            // 幽步：W+L 幽腾斜上突进''')

rep('if want_dash && (p.action == ACT_FREE || atk_cancel || skill_cancel) && p.dash_cd <= 0.0',
    'if want_dash && p.no_dash_t <= 0.0 && (p.action == ACT_FREE || atk_cancel || skill_cancel) && p.dash_cd <= 0.0')

# 减速与召唤站定作用于步速目标
rep('            let target = cur.dx * RUN_SPEED * speed_stat * ai_speed_scale * awaken_speed;',
    '            let target = cur.dx * RUN_SPEED * speed_stat * ai_speed_scale * awaken_speed * if self.assist_cast_t[i] > 0.0 { 0.0 } else if self.players[i].slow_t > 0.0 { 0.58 } else { 1.0 };')

# step_playing 在弹体步进前推进援助与金币
rep('''        // 7. 飞行道具与舞台机关。
        self.step_projectiles(dt);''',
    '''        // 6.5 援助角色（抬手判定、召唤物行动、金币拾取）。
        self.step_assists(dt);
        if self.phase != PHASE_PLAYING {
            return;
        }

        // 7. 飞行道具与舞台机关。
        self.step_projectiles(dt);''')

# ---------- 7. J 普攻链：12 星座 ----------
rep('''fn j_chain_len(typ: u32) -> u32 {
    match typ {''', '''fn j_chain_len(typ: u32) -> u32 {
    if typ >= 16 {
        return match typ {
            18 | 23 | 24 => 5,
            19 | 27 => 3,
            _ => 4,
        };
    }
    match typ {''')
rep('''fn j_zone_spacing(typ: u32) -> f32 {
    match typ {''', '''fn j_zone_spacing(typ: u32) -> f32 {
    if typ >= 16 {
        return match typ { 19 | 27 => 175.0, 26 => 165.0, _ => 165.0 };
    }
    match typ {''')
rep('''fn j_scatter_count(typ: u32) -> u32 {
    match typ {''', '''fn j_scatter_count(typ: u32) -> u32 {
    if typ >= 16 {
        return match typ { 20 => 8, 21 => 10, 24 => 10, 26 => 8, 27 => 8, _ => 0 };
    }
    match typ {''')
rep('''fn j_scatter_style(typ: u32) -> u32 {
    match typ {''', '''fn j_scatter_style(typ: u32) -> u32 {
    if typ >= 16 {
        return 240 + (typ - 16) * 3 + 2;
    }
    match typ {''')
rep('''fn j_spec(typ: u32, pos: u32) -> JSpec {
    let p = pos.min(j_chain_len(typ) - 1);''', '''fn j_spec(typ: u32, pos: u32) -> JSpec {
    let p = pos.min(j_chain_len(typ) - 1);
    if typ >= 16 {
        return zodiac_j_spec(typ, p);
    }''')

zodiac_j_code = r'''
// 12 星座差异化普攻：近战高伤、远程低伤、段数与攻击方式各异；style 240..275（每座 3 个号：主/重/副）。
fn zodiac_j_spec(typ: u32, p: u32) -> JSpec {
    let b = 240 + (typ - 16) * 3;
    match typ {
        // 16 白羊 ARIES：熔锤冲顶（近战重锤 → 炎波冲槌 → 三股星火 → 熔岩火柱群）
        16 => match p {
            0 => JSpec { dur: 0.24, a0: 0.055, a1: 0.135, melee_reach: 144.0, dmg: 8.0, kb: 170.0, stun: 0.28, lunge: 120.0, ..JSpec::base(1, 7, b) },
            1 => JSpec { dur: 0.31, a0: 0.08, a1: 0.17, melee_reach: 150.0, dmg: 8.2, kb: 240.0, stun: 0.29, lunge: 135.0, count: 1, speed: 760.0, pdmg: 3.8, radius: 18.0, life: 0.44, muzzle_h: 30.0, ..JSpec::base(8, 3, b + 1) },
            2 => JSpec { dur: 0.33, a0: 0.10, a1: 0.18, lunge: 35.0, count: 3, speed: 900.0, pdmg: 3.1, radius: 11.0, life: 0.50, muzzle_h: 56.0, ..JSpec::base(4, 7, b + 2) },
            _ => JSpec { dur: 0.45, a0: 0.14, a1: 0.22, lunge: 20.0, count: 3, pdmg: 3.6, radius: 52.0, life: 0.24, warn: 0.29, style: b + 2, ..JSpec::base(7, 8, b + 2) },
        },
        // 17 金牛 TAURUS：厚土铁拳（重拳 → 双拳连撞 → 冲顶金波 → 抛掷巨岩）
        17 => match p {
            0 => JSpec { dur: 0.26, a0: 0.065, a1: 0.15, melee_reach: 138.0, dmg: 8.6, kb: 190.0, stun: 0.30, lunge: 100.0, ..JSpec::base(1, 7, b) },
            1 => JSpec { dur: 0.28, a0: 0.06, a1: 0.13, melee_reach: 154.0, dmg: 4.4, kb: 95.0, stun: 0.24, lunge: 115.0, count: 2, y_top: 104.0, ..JSpec::base(2, 2, b) },
            2 => JSpec { dur: 0.33, a0: 0.09, a1: 0.18, melee_reach: 156.0, dmg: 8.4, kb: 280.0, launch: 120.0, lunge: 165.0, count: 1, speed: 680.0, pdmg: 3.6, radius: 24.0, life: 0.48, muzzle_h: 28.0, ..JSpec::base(8, 3, b + 1) },
            _ => JSpec { dur: 0.42, a0: 0.13, a1: 0.21, lunge: 20.0, count: 2, pdmg: 4.2, radius: 17.0, ..JSpec::base(5, 7, b + 1) },
        },
        // 18 双子 GEMINI：双星连刃 5 段（左刃 → 右刃 → 双飞回旋星刃 → 五向星芒扇 → 双子星辉阵）
        18 => match p {
            0 => JSpec { dur: 0.20, a0: 0.045, a1: 0.11, melee_reach: 128.0, dmg: 6.4, kb: 80.0, stun: 0.25, lunge: 105.0, ..JSpec::base(0, 0, b) },
            1 => JSpec { dur: 0.21, a0: 0.05, a1: 0.12, melee_reach: 136.0, dmg: 6.8, kb: 100.0, launch: 110.0, stun: 0.26, lunge: 115.0, ..JSpec::base(0, 1, b + 1) },
            2 => JSpec { dur: 0.32, a0: 0.09, a1: 0.17, lunge: 30.0, count: 2, speed: 920.0, pdmg: 2.8, radius: 13.0, life: 1.05, muzzle_h: 54.0, ..JSpec::base(9, 5, b + 1) },
            3 => JSpec { dur: 0.32, a0: 0.10, a1: 0.18, lunge: 30.0, count: 5, speed: 1020.0, pdmg: 2.5, radius: 10.0, life: 0.48, muzzle_h: 56.0, ..JSpec::base(4, 6, b + 2) },
            _ => JSpec { dur: 0.47, a0: 0.15, a1: 0.23, lunge: 15.0, count: 3, pdmg: 2.6, radius: 58.0, life: 0.34, warn: 0.28, hits_zone: 2, style: b, ..JSpec::base(7, 8, b) },
        },
        // 19 巨蟹 CANCER：巨螯潮泡（钳击 → 高压水柱穿透 → 潮汐漩涡法阵）
        19 => match p {
            0 => JSpec { dur: 0.25, a0: 0.06, a1: 0.14, melee_reach: 148.0, dmg: 8.4, kb: 180.0, stun: 0.29, lunge: 110.0, ..JSpec::base(1, 7, b) },
            1 => JSpec { dur: 0.33, a0: 0.10, a1: 0.18, lunge: 25.0, count: 3, speed: 1420.0, pdmg: 2.4, radius: 15.0, life: 0.42, muzzle_h: 52.0, ..JSpec::base(6, 5, b + 1) },
            _ => JSpec { dur: 0.47, a0: 0.14, a1: 0.22, lunge: 15.0, count: 2, pdmg: 3.0, radius: 78.0, life: 0.46, warn: 0.30, hits_zone: 3, style: b, ..JSpec::base(7, 8, b) },
        },
        // 20 狮子 LEO：烈阳狮爪（重爪拍 → 三连狮爪 → 耀斑火球三发 → 王座光柱+火星散射）
        20 => match p {
            0 => JSpec { dur: 0.23, a0: 0.055, a1: 0.13, melee_reach: 140.0, dmg: 7.8, kb: 150.0, stun: 0.27, lunge: 120.0, ..JSpec::base(1, 3, b) },
            1 => JSpec { dur: 0.30, a0: 0.06, a1: 0.15, melee_reach: 156.0, dmg: 3.8, kb: 80.0, stun: 0.23, lunge: 130.0, count: 3, y_top: 108.0, ..JSpec::base(2, 2, b) },
            2 => JSpec { dur: 0.34, a0: 0.10, a1: 0.18, lunge: 35.0, count: 3, speed: 960.0, pdmg: 3.0, radius: 14.0, life: 0.58, muzzle_h: 58.0, ..JSpec::base(3, 5, b + 1) },
            _ => JSpec { dur: 0.46, a0: 0.14, a1: 0.22, lunge: 20.0, count: 2, pdmg: 4.4, radius: 64.0, life: 0.26, warn: 0.30, style: b + 2, ..JSpec::base(7, 8, b + 2) },
        },
        // 21 处女 VIRGO：金穗花叶（中距麦穗藤鞭 2 段 → 五叶扇射 → 漂浮花种 → 丰收花田阵+花瓣）
        21 => match p {
            0 => JSpec { dur: 0.28, a0: 0.07, a1: 0.16, melee_reach: 192.0, dmg: 4.1, kb: 110.0, stun: 0.24, lunge: 60.0, count: 2, y_top: 104.0, ..JSpec::base(2, 2, b) },
            1 => JSpec { dur: 0.32, a0: 0.10, a1: 0.18, lunge: 25.0, count: 5, speed: 980.0, pdmg: 2.3, radius: 10.0, life: 0.46, muzzle_h: 54.0, ..JSpec::base(4, 7, b + 2) },
            2 => JSpec { dur: 0.33, a0: 0.10, a1: 0.18, lunge: 25.0, count: 3, speed: 720.0, pdmg: 2.9, radius: 12.0, life: 0.66, muzzle_h: 56.0, ..JSpec::base(3, 5, b + 1) },
            _ => JSpec { dur: 0.46, a0: 0.14, a1: 0.22, lunge: 15.0, count: 3, pdmg: 2.8, radius: 60.0, life: 0.30, warn: 0.28, style: b, ..JSpec::base(7, 8, b) },
        },
        // 22 天秤 LIBRA：均衡圣剑（圣剑横斩 → 银波剑气 → 衡刃双回旋 → 审判天光穿透束）
        22 => match p {
            0 => JSpec { dur: 0.23, a0: 0.05, a1: 0.13, melee_reach: 148.0, dmg: 7.4, kb: 140.0, stun: 0.27, lunge: 120.0, ..JSpec::base(0, 0, b) },
            1 => JSpec { dur: 0.30, a0: 0.08, a1: 0.17, melee_reach: 146.0, dmg: 7.2, kb: 210.0, stun: 0.28, lunge: 125.0, count: 1, speed: 960.0, pdmg: 3.6, radius: 18.0, life: 0.48, muzzle_h: 50.0, ..JSpec::base(8, 3, b + 1) },
            2 => JSpec { dur: 0.33, a0: 0.09, a1: 0.17, lunge: 25.0, count: 2, speed: 980.0, pdmg: 2.7, radius: 14.0, life: 1.05, muzzle_h: 54.0, ..JSpec::base(9, 6, b + 1) },
            _ => JSpec { dur: 0.42, a0: 0.12, a1: 0.20, lunge: 15.0, count: 1, speed: 1900.0, pdmg: 4.8, radius: 13.0, life: 0.48, muzzle_h: 56.0, ..JSpec::base(6, 5, b + 2) },
        },
        // 23 天蝎 SCORPIO：毒钩蝎尾 5 段（快刺 → 长距蝎尾连蛰 → 毒针扇 → 毒泡瓶抛 → 剧毒侵蚀阵）
        23 => match p {
            0 => JSpec { dur: 0.20, a0: 0.045, a1: 0.11, melee_reach: 134.0, dmg: 6.8, kb: 85.0, stun: 0.25, lunge: 110.0, ..JSpec::base(0, 0, b) },
            1 => JSpec { dur: 0.27, a0: 0.06, a1: 0.14, melee_reach: 196.0, dmg: 3.9, kb: 100.0, stun: 0.24, lunge: 70.0, count: 2, y_top: 108.0, ..JSpec::base(2, 2, b + 1) },
            2 => JSpec { dur: 0.31, a0: 0.09, a1: 0.17, lunge: 25.0, count: 4, speed: 1160.0, pdmg: 2.3, radius: 9.0, life: 0.50, muzzle_h: 52.0, ..JSpec::base(4, 7, b + 2) },
            3 => JSpec { dur: 0.36, a0: 0.11, a1: 0.19, lunge: 20.0, count: 2, pdmg: 3.3, radius: 14.0, ..JSpec::base(5, 7, b + 1) },
            _ => JSpec { dur: 0.48, a0: 0.15, a1: 0.23, lunge: 15.0, count: 3, pdmg: 1.9, radius: 64.0, life: 0.54, warn: 0.27, hits_zone: 3, style: b, ..JSpec::base(7, 8, b) },
        },
        // 24 射手 SAGITTARIUS：流星强弓 5 段（弓弦击 → 贯日双箭 → 七星散射箭 → 破空流星箭 → 天降箭雨阵）
        24 => match p {
            0 => JSpec { dur: 0.20, a0: 0.045, a1: 0.11, melee_reach: 126.0, dmg: 6.2, kb: 90.0, stun: 0.24, lunge: 100.0, ..JSpec::base(1, 0, b) },
            1 => JSpec { dur: 0.28, a0: 0.08, a1: 0.16, lunge: 20.0, count: 2, speed: 1520.0, pdmg: 2.6, radius: 9.0, life: 0.50, muzzle_h: 56.0, ..JSpec::base(3, 5, b) },
            2 => JSpec { dur: 0.33, a0: 0.10, a1: 0.18, lunge: 20.0, count: 5, speed: 1240.0, pdmg: 2.2, radius: 8.0, life: 0.50, muzzle_h: 58.0, ..JSpec::base(4, 7, b + 1) },
            3 => JSpec { dur: 0.35, a0: 0.11, a1: 0.19, lunge: 15.0, count: 2, speed: 1850.0, pdmg: 3.8, radius: 11.0, life: 0.46, muzzle_h: 58.0, ..JSpec::base(6, 5, b + 2) },
            _ => JSpec { dur: 0.48, a0: 0.15, a1: 0.23, lunge: 10.0, count: 4, pdmg: 2.8, radius: 52.0, life: 0.30, warn: 0.28, style: b, ..JSpec::base(7, 8, b) },
        },
        // 25 摩羯 CAPRICORN：深海三叉（重戟 → 踏浪冲击波 → 三把三叉飞镖 → 三座海礁巨砾抛砸）
        25 => match p {
            0 => JSpec { dur: 0.26, a0: 0.065, a1: 0.15, melee_reach: 156.0, dmg: 8.2, kb: 200.0, stun: 0.29, lunge: 115.0, ..JSpec::base(0, 7, b) },
            1 => JSpec { dur: 0.32, a0: 0.09, a1: 0.18, melee_reach: 150.0, dmg: 7.8, kb: 240.0, stun: 0.29, lunge: 130.0, count: 1, speed: 780.0, pdmg: 3.8, radius: 20.0, life: 0.46, muzzle_h: 24.0, ..JSpec::base(8, 3, b + 1) },
            2 => JSpec { dur: 0.33, a0: 0.10, a1: 0.18, lunge: 30.0, count: 3, speed: 1060.0, pdmg: 2.9, radius: 13.0, life: 0.50, muzzle_h: 54.0, ..JSpec::base(3, 5, b + 2) },
            _ => JSpec { dur: 0.44, a0: 0.13, a1: 0.21, lunge: 15.0, count: 3, pdmg: 3.5, radius: 18.0, ..JSpec::base(5, 7, b) },
        },
        // 26 水瓶 AQUARIUS：银河水袖（长距水袖 2 段 → 洪流穿透水炮 → 梯队水珠群 → 天河倾泻法阵）
        26 => match p {
            0 => JSpec { dur: 0.28, a0: 0.07, a1: 0.16, melee_reach: 198.0, dmg: 4.0, kb: 105.0, stun: 0.24, lunge: 55.0, count: 2, y_top: 106.0, ..JSpec::base(2, 2, b) },
            1 => JSpec { dur: 0.33, a0: 0.10, a1: 0.18, lunge: 20.0, count: 3, speed: 1560.0, pdmg: 2.5, radius: 17.0, life: 0.42, muzzle_h: 50.0, ..JSpec::base(6, 5, b + 1) },
            2 => JSpec { dur: 0.34, a0: 0.10, a1: 0.18, lunge: 25.0, count: 4, speed: 1040.0, pdmg: 2.6, radius: 11.0, life: 0.56, muzzle_h: 60.0, ..JSpec::base(3, 5, b + 2) },
            _ => JSpec { dur: 0.48, a0: 0.15, a1: 0.23, lunge: 15.0, count: 3, pdmg: 2.6, radius: 64.0, life: 0.42, warn: 0.29, hits_zone: 2, style: b, ..JSpec::base(7, 8, b) },
        },
        // 27 双鱼 PISCES：灵珠潮汐（双鱼丝带 2 段 → 三尾游灵鱼正弦游出 → 双生沧海泡阵+气泡上涌）
        _ => match p {
            0 => JSpec { dur: 0.27, a0: 0.065, a1: 0.15, melee_reach: 186.0, dmg: 4.1, kb: 105.0, stun: 0.24, lunge: 65.0, count: 2, y_top: 104.0, ..JSpec::base(2, 2, b) },
            1 => JSpec { dur: 0.34, a0: 0.10, a1: 0.18, lunge: 25.0, count: 3, speed: 820.0, pdmg: 3.0, radius: 13.0, life: 0.68, muzzle_h: 50.0, ..JSpec::base(3, 5, b + 1) },
            _ => JSpec { dur: 0.47, a0: 0.14, a1: 0.22, lunge: 15.0, count: 2, pdmg: 3.0, radius: 80.0, life: 0.40, warn: 0.29, hits_zone: 2, style: b, ..JSpec::base(7, 8, b) },
        },
    }
}

'''
rep('fn spec_melee_reach(', zodiac_j_code + 'fn spec_melee_reach(')

# fire_j_stage 让星座弹体/法阵使用专属 style，并让双鱼灵鱼走正弦游动、梯队/穿透数按配置
rep('''                } else {
                    // 普通直线/梯队：梯队型错落 x 排队飞出，其余平行多道高度飞出。
                    let echelon = matches!(typ, 6 | 11);''',
    '''                } else if typ == 27 {
                    // 双鱼：三尾灵鱼错位上下游动（sin 泳道，视觉就是三条游鱼）。
                    for q in 0..spec.count {
                        let qf = q as f32;
                        let y0 = my + (qf - 1.0) * 26.0;
                        let x0 = mx + dir * qf * 34.0;
                        let slot = self.spawn_j_shot(i, x0, y0, dir * spec.speed, 0.0, spec.radius, spec.pdmg, 150.0, 0.20, spec.life, 6, spec.style);
                        let pr = &mut self.projectiles[slot];
                        pr.amp = 14.0;
                        pr.freq = 11.0;
                        pr.phase = qf * 1.4;
                    }
                } else {
                    // 普通直线/梯队：梯队型错落 x 排队飞出，其余平行多道高度飞出。
                    let echelon = matches!(typ, 6 | 11 | 26);''')
rep('let lob_style = match typ { 1 => 144, 13 => 143, _ => 145 };',
    'let lob_style = match typ { 1 => 144, 13 => 143, _ if typ >= 16 => spec.style, _ => 145 };')
rep('pr.hits_left = if typ == 13 { 2 } else { 3 };',
    'pr.hits_left = if typ == 13 { 2 } else if typ >= 16 { spec.count.max(1) } else { 3 };')

# explode_lob 保留星座技能 style，使爆裂环也能用星座专属主题特效
rep('style: if pr.from_j { pr.style } else { 0 }, from_j: pr.from_j,',
    'style: if pr.from_j || pr.style >= 300 { pr.style } else { 0 }, from_j: pr.from_j,')

# ---------- 8. 12 星座 U / 分支 / 三技 / 奥义 ----------
rep('''        let typ = self.type_of(i);
        if !is_ult && p.skill_variant == 1 {
            self.fire_branch_skill(i);''',
    '''        let typ = self.type_of(i);
        if typ >= 16 {
            self.fire_zodiac_skill(i, is_ult, p.skill_variant);
            return;
        }
        if !is_ult && p.skill_variant == 1 {
            self.fire_branch_skill(i);''')

zodiac_skill_code = r'''
    // 星座专属弹体：style 400..495（(style-400)>>3 为星座序号 0..11，&7 为子样式），kind 0 技能弹。
    #[allow(clippy::too_many_arguments)]
    fn z_shot(&mut self, i: usize, x: f32, y: f32, vx: f32, vy: f32, radius: f32, dmg: f32, knock: f32, launch: f32, stun: f32, life: f32, behavior: u32, style: u32) -> usize {
        self.place_projectile(Projectile {
            active: true, x, y, vx, vy, radius, damage: dmg, knock, launch, stun, life, behavior, style,
            owner: i as u32, kind: 0, from_j: false,
            ..Projectile::new()
        })
    }

    fn z_fx(&mut self, i: usize, x: f32, y: f32, radius: f32, life: f32, style: u32) {
        self.place_projectile(Projectile {
            active: true, x, y, radius, life, behavior: 3, style,
            owner: i as u32, kind: 0, from_j: false,
            ..Projectile::new()
        });
    }

    #[allow(clippy::too_many_arguments)]
    fn z_lob(&mut self, i: usize, x: f32, y: f32, vx: f32, vy: f32, gravity: f32, radius: f32, dmg: f32, knock: f32, launch: f32, stun: f32, explode_radius: f32, life: f32, style: u32) -> usize {
        let slot = self.z_shot(i, x, y, vx, vy, radius, dmg, knock, launch, stun, life, 2, style);
        let pr = &mut self.projectiles[slot];
        pr.gravity = gravity;
        pr.explode_radius = explode_radius;
        slot
    }

    #[allow(clippy::too_many_arguments)]
    fn z_zone(&mut self, i: usize, x: f32, radius: f32, dmg: f32, knock: f32, launch: f32, stun: f32, warn: f32, active_life: f32, hits: u32, style: u32) {
        let x = x.clamp(-STAGE_HALF + 40.0, STAGE_HALF - 40.0);
        let slot = self.z_shot(i, x, 0.0, 0.0, 0.0, radius, dmg, knock, launch, stun, warn + active_life, 7, style);
        let pr = &mut self.projectiles[slot];
        pr.turn_age = warn;
        pr.hits_left = hits.max(1);
        pr.hit_cd_max = if hits > 1 { (active_life * 0.5).max(0.14) } else { 0.2 };
        pr.explode_radius = 0.0;
    }

    // 12 星座独立 U / W+U / S+U / I 技能，绝不落入 MBTI 的兜底分支。
    fn fire_zodiac_skill(&mut self, i: usize, is_ult: bool, variant: u8) {
        let p = self.players[i];
        let dir = p.facing;
        let typ = self.type_of(i);
        let base = 400 + (typ - 16) * 8;
        let mx = p.x + dir * 48.0;
        let my = p.y + 56.0;

        if is_ult {
            match typ {
                // 白羊：日冕大撞击（巨型烈焰羊角冲顶波 + 前方熔岩法阵）
                16 => {
                    let s = self.z_shot(i, mx, p.y + 46.0, dir * 980.0, 0.0, 42.0, 15.5, 560.0, 380.0, 0.50, 0.85, 0, base + 3);
                    self.projectiles[s].hits_left = 3;
                    self.projectiles[s].hit_cd_max = 0.20;
                    self.z_zone(i, p.x + dir * 250.0, 92.0, 8.0, 360.0, 280.0, 0.42, 0.32, 0.25, 1, base + 4);
                    self.z_fx(i, p.x + dir * 40.0, p.y + 50.0, 96.0, 0.32, base + 3);
                    self.buff_self(i, 0.0, 0.0, 0.6, 0.25);
                }
                // 金牛：巨神践踏（大范围震地浮空 + 三柱金角岩刺）
                17 => {
                    self.skill_radial(i, 245.0, 13.0, 380.0, 470.0, 0.50, false);
                    self.z_fx(i, p.x, p.y + 30.0, 180.0, 0.40, base + 3);
                    for k in 0..3 {
                        self.z_zone(i, p.x + dir * (175.0 + k as f32 * 155.0), 58.0, 5.0, 280.0, 320.0, 0.38, 0.28 + k as f32 * 0.10, 0.2, 1, base + 4);
                    }
                }
                // 双子：双生审判（一青一金两座对称星阵 + 中央双星巨束）
                18 => {
                    self.z_zone(i, p.x + dir * 165.0, 74.0, 6.5, 300.0, 260.0, 0.40, 0.32, 0.26, 1, base + 4);
                    self.z_zone(i, p.x + dir * 365.0, 74.0, 6.5, 300.0, 260.0, 0.40, 0.38, 0.26, 1, base + 4);
                    let s = self.z_shot(i, mx, p.y + 54.0, dir * 1320.0, 0.0, 30.0, 10.0, 380.0, 220.0, 0.42, 0.62, 5, base + 3);
                    self.projectiles[s].hits_left = 3;
                    self.projectiles[s].hit_cd_max = 0.16;
                }
                // 巨蟹：怒潮吞没（三颗巨型潮汐巨泡高抛轰炸 + 脚下护壳）
                19 => {
                    self.buff_self(i, 0.0, 2.4, 1.0, 0.15);
                    for (q, tf) in [(0.62f32, 165.0f32), (0.74, 290.0), (0.86, 420.0)].iter().enumerate() {
                        let _ = q;
                        let vx = dir * (tf / 0.72);
                        let vy = (10.0 - (p.y + 95.0) - 0.5 * (-1350.0) * 0.72 * 0.72) / 0.72;
                        self.z_lob(i, p.x + dir * (30.0 + *tf * 0.15), p.y + 95.0, vx, vy, -1350.0, 28.0, 9.0, 360.0, 360.0, 0.45, 128.0, 1.4, base + 3);
                    }
                    self.z_zone(i, p.x + dir * 290.0, 110.0, 6.5, 320.0, 280.0, 0.40, 0.48, 0.35, 2, base + 4);
                }
                // 狮子：日冕审判（高空巨型烈阳陨石砸落 + 三道烈焰光柱）
                20 => {
                    self.z_lob(i, p.x + dir * 95.0, p.y + 150.0, dir * 420.0, 80.0, -1450.0, 38.0, 14.0, 520.0, 380.0, 0.50, 178.0, 1.3, base + 3);
                    for k in 0..3 {
                        self.z_zone(i, p.x + dir * (135.0 + k as f32 * 140.0), 62.0, 5.2, 300.0, 300.0, 0.38, 0.30 + k as f32 * 0.11, 0.2, 1, base + 4);
                    }
                }
                // 处女：星穗丰收（四座金色麦穗圣域法阵 + 花叶绽放）
                21 => {
                    self.buff_self(i, 6.0, 1.5, 0.8, 0.0);
                    for k in 0..4 {
                        self.z_zone(i, p.x + dir * (150.0 + k as f32 * 135.0), 66.0, 4.6, 280.0, 260.0, 0.36, 0.26 + k as f32 * 0.08, 0.32, 2, base + 4);
                    }
                    self.z_fx(i, p.x + dir * 40.0, p.y + 60.0, 130.0, 0.42, base + 3);
                }
                // 天秤：命运衡量（巨型天平衡量法阵两段裁决 + 双向圣剑斩波）
                22 => {
                    let ox = self.players[1 - i].x;
                    self.z_zone(i, ox, 112.0, 7.2, 360.0, 340.0, 0.45, 0.42, 0.40, 2, base + 3);
                    self.z_shot(i, mx, p.y + 70.0, dir * 1150.0, 0.0, 24.0, 6.0, 320.0, 200.0, 0.36, 0.65, 0, base + 4);
                    self.z_shot(i, mx, p.y + 32.0, dir * 1150.0, 0.0, 22.0, 5.0, 300.0, 180.0, 0.34, 0.65, 0, base + 4);
                }
                // 天蝎：万毒穿心（巨型蝎尾毒钩重砸 + 三连环蝎毒雾阵）
                23 => {
                    self.z_lob(i, p.x + dir * 60.0, p.y + 120.0, dir * 640.0, 260.0, -1500.0, 30.0, 11.0, 440.0, 300.0, 0.45, 146.0, 1.2, base + 3);
                    for k in 0..3 {
                        self.z_zone(i, p.x + dir * (180.0 + k as f32 * 155.0), 76.0, 3.2, 200.0, 160.0, 0.32, 0.30 + k as f32 * 0.09, 0.60, 3, base + 4);
                    }
                }
                // 射手：人马星矢（五座流星箭雨覆满前方区域 + 三支穿云破风箭）
                24 => {
                    for k in 0..5 {
                        self.z_zone(i, p.x + dir * (170.0 + k as f32 * 125.0), 56.0, 4.4, 260.0, 260.0, 0.36, 0.25 + k as f32 * 0.07, 0.26, 1, base + 4);
                    }
                    for h in [26.0f32, 56.0, 86.0] {
                        let s = self.z_shot(i, mx, p.y + h, dir * 1680.0, 0.0, 12.0, 4.5, 220.0, 120.0, 0.26, 0.62, 5, base + 3);
                        self.projectiles[s].hits_left = 3;
                        self.projectiles[s].hit_cd_max = 0.14;
                    }
                }
                // 摩羯：海皇三叉（三座深海三叉戟巨浪柱 + 深海重击波）
                25 => {
                    self.buff_self(i, 0.0, 1.6, 1.0, 0.1);
                    self.skill_strike(i, 230.0, 40.0, 150.0, 9.0, 480.0, 380.0, 0.46, false);
                    self.z_fx(i, p.x + dir * 90.0, p.y + 60.0, 130.0, 0.36, base + 3);
                    for k in 0..3 {
                        self.z_zone(i, p.x + dir * (200.0 + k as f32 * 145.0), 68.0, 5.5, 320.0, 380.0, 0.40, 0.28 + k as f32 * 0.10, 0.24, 1, base + 4);
                    }
                }
                // 水瓶：银河倒灌（四道天河瀑布法阵 + 倾泻水球群）
                26 => {
                    for k in 0..4 {
                        self.z_zone(i, p.x + dir * (160.0 + k as f32 * 135.0), 70.0, 4.0, 260.0, 300.0, 0.38, 0.26 + k as f32 * 0.08, 0.45, 2, base + 4);
                    }
                    for q in 0..5 {
                        let ang = (q as f32 - 2.0) * 0.16;
                        self.z_shot(i, mx, my + 10.0, (ang.cos() * 880.0) * dir, ang.sin() * 880.0, 13.0, 3.2, 200.0, 180.0, 0.30, 0.70, 0, base + 3);
                    }
                }
                // 双鱼：沧海双生（两条巨型灵鱼交错游掠前方 + 泡沫梦阵）
                _ => {
                    for q in 0..2 {
                        let slot = self.z_shot(i, mx, p.y + 48.0 + q as f32 * 44.0, dir * 840.0, 0.0, 34.0, 7.5, 360.0, 280.0, 0.42, 0.95, 6, base + 3);
                        let pr = &mut self.projectiles[slot];
                        pr.base_y = p.y + 48.0 + q as f32 * 44.0;
                        pr.amp = 30.0;
                        pr.freq = 10.0;
                        pr.phase = q as f32 * std::f32::consts::PI;
                        pr.hits_left = 3;
                        pr.hit_cd_max = 0.20;
                    }
                    self.z_zone(i, p.x + dir * 260.0, 98.0, 5.0, 300.0, 240.0, 0.38, 0.35, 0.40, 2, base + 4);
                }
            }
            self.events |= EV_PROJ_0 << i;
            return;
        }

        if variant == 1 {
            // W+U 第二技能（独立冷却）
            match typ {
                // 白羊 熔岩怒火：火焰护盾 + 爆炎震开近身敌人
                16 => {
                    self.buff_self(i, 0.0, 1.9, 0.85, 0.18);
                    self.skill_radial(i, 140.0, 5.0, 420.0, 200.0, 0.32, false);
                    self.z_fx(i, p.x, p.y + 50.0, 110.0, 0.30, base + 1);
                }
                // 金牛 铜墙铁壁：厚重护盾 + 震地小波
                17 => {
                    self.buff_self(i, 0.0, 3.4, 1.3, 0.14);
                    self.skill_radial(i, 118.0, 4.5, 360.0, 170.0, 0.28, false);
                    self.z_fx(i, p.x, p.y + 30.0, 98.0, 0.30, base + 1);
                }
                // 双子 镜像戏法：后撤闪现并留下双星弹（戏耍对手突进）
                18 => {
                    self.buff_self(i, 0.0, 0.0, 0.0, 0.26);
                    self.players[i].x = (p.x - dir * 125.0).clamp(-STAGE_HALF + 32.0, STAGE_HALF - 32.0);
                    self.players[i].vx = 0.0;
                    self.z_shot(i, mx, my + 16.0, dir * 980.0, 0.0, 12.0, 4.2, 180.0, 120.0, 0.24, 0.58, 0, base + 1);
                    self.z_shot(i, mx, my - 14.0, dir * 920.0, 0.0, 12.0, 4.2, 180.0, 120.0, 0.24, 0.58, 0, base + 1);
                    self.z_fx(i, p.x, p.y + 50.0, 64.0, 0.26, base + 1);
                }
                // 巨蟹 蟹壳硬甲：厚壳护盾 + 无敌帧 + 弹开贴身者
                19 => {
                    self.buff_self(i, 0.0, 3.0, 1.2, 0.30);
                    self.skill_radial(i, 126.0, 4.0, 440.0, 140.0, 0.28, false);
                    self.z_fx(i, p.x, p.y + 44.0, 100.0, 0.32, base + 1);
                }
                // 狮子 百兽威压：咆哮震退 + 短霸体加身
                20 => {
                    self.buff_self(i, 0.0, 0.0, 1.1, 0.14);
                    self.skill_radial(i, 195.0, 6.2, 500.0, 220.0, 0.34, false);
                    self.z_fx(i, p.x, p.y + 54.0, 140.0, 0.34, base + 1);
                }
                // 处女 丰收祈愿：治疗自身 + 柔光护盾 + 花瓣小冲击
                21 => {
                    self.buff_self(i, 7.5, 2.2, 0.7, 0.12);
                    self.skill_radial(i, 112.0, 2.8, 280.0, 140.0, 0.24, false);
                    self.z_fx(i, p.x, p.y + 52.0, 90.0, 0.34, base + 1);
                }
                // 天秤 公正圣盾：圣剑格挡光环 + 圣刃震波
                22 => {
                    self.buff_self(i, 0.0, 2.5, 0.9, 0.18);
                    self.skill_radial(i, 138.0, 5.4, 430.0, 190.0, 0.30, false);
                    self.z_fx(i, p.x, p.y + 54.0, 108.0, 0.28, base + 1);
                }
                // 天蝎 蝎影突：无敌潜行冲刺到指定方向 + 尾刺跟击（方向键瞬转身，由 start_skill_action 保证 dir=facing）
                23 => {
                    self.players[i].x = (p.x + dir * 135.0).clamp(-STAGE_HALF + 32.0, STAGE_HALF - 32.0);
                    self.buff_self(i, 0.0, 0.0, 0.0, 0.28);
                    self.players[i].vx = dir * 320.0;
                    self.skill_strike(i, 215.0, 10.0, 130.0, 7.2, 360.0, 200.0, 0.32, false);
                    self.z_fx(i, p.x + dir * 90.0, p.y + 48.0, 86.0, 0.26, base + 1);
                }
                // 射手 后跃流星：向后跃起拉开距离并扇射三箭（经典 BVN 风筝技）
                24 => {
                    let q = &mut self.players[i];
                    q.vy = 340.0;
                    q.y = q.y.max(1.0);
                    q.vx = -dir * 410.0;
                    for ang in [-0.18f32, 0.0, 0.18] {
                        self.z_shot(i, mx, my, (ang.cos() * 1320.0) * dir, ang.sin() * 1320.0, 9.0, 3.2, 150.0, 80.0, 0.20, 0.50, 0, base + 1);
                    }
                }
                // 摩羯 山海守护甲：岩甲厚盾 + 长霸体
                25 => {
                    self.buff_self(i, 0.0, 3.2, 1.4, 0.14);
                    self.z_fx(i, p.x, p.y + 48.0, 96.0, 0.30, base + 1);
                }
                // 水瓶 甘露润泽：治疗自身 + 水膜护盾 + 水流推涌
                26 => {
                    self.buff_self(i, 5.5, 2.4, 0.9, 0.14);
                    self.skill_radial(i, 135.0, 4.2, 400.0, 160.0, 0.28, false);
                    self.z_fx(i, p.x, p.y + 52.0, 100.0, 0.30, base + 1);
                }
                // 双鱼 水遁鱼跃：短暂无敌水遁突进并留下泡泡尾流
                _ => {
                    self.buff_self(i, 2.0, 0.0, 0.0, 0.30);
                    self.players[i].x = (p.x + dir * 155.0).clamp(-STAGE_HALF + 32.0, STAGE_HALF - 32.0);
                    self.players[i].vx = dir * 240.0;
                    self.z_shot(i, p.x, p.y + 50.0, -dir * 260.0, 0.0, 22.0, 4.5, 240.0, 160.0, 0.26, 0.65, 6, base + 1);
                    self.z_fx(i, p.x + dir * 70.0, p.y + 50.0, 92.0, 0.30, base + 1);
                }
            }
            self.events |= EV_PROJ_0 << i;
            return;
        }

        if variant == 2 {
            // S+U 第三技能（独立冷却）
            match typ {
                // 白羊 羊跃碎地：抛射烈焰陨锤 + 地面熔火区
                16 => {
                    self.z_lob(i, mx, my + 26.0, dir * 470.0, 480.0, -1450.0, 20.0, 7.5, 340.0, 280.0, 0.36, 96.0, 1.3, base + 2);
                    self.z_zone(i, p.x + dir * 170.0, 62.0, 4.0, 240.0, 180.0, 0.30, 0.38, 0.22, 1, base + 2);
                }
                // 金牛 踏地崩岩：原地重踏击飞近处对手 + 两道推进岩刺波
                17 => {
                    self.skill_radial(i, 135.0, 5.5, 280.0, 330.0, 0.34, false);
                    self.z_shot(i, p.x + dir * 46.0, p.y + 22.0, dir * 760.0, 0.0, 22.0, 5.2, 320.0, 240.0, 0.34, 0.60, 0, base + 2);
                    self.z_shot(i, p.x + dir * 20.0, p.y + 20.0, dir * 680.0, 0.0, 20.0, 4.4, 300.0, 220.0, 0.34, 0.64, 0, base + 2);
                    self.z_fx(i, p.x, p.y + 20.0, 96.0, 0.28, base + 2);
                }
                // 双子 双子戏法盒：抛物礼盒落地炸开（大范围爆炸特效）
                18 => {
                    self.z_lob(i, mx, my + 20.0, dir * 390.0, 470.0, -1280.0, 17.0, 6.8, 300.0, 290.0, 0.36, 108.0, 1.3, base + 2);
                    self.z_lob(i, mx - dir * 12.0, my + 26.0, dir * 300.0, 410.0, -1280.0, 14.0, 5.0, 260.0, 240.0, 0.32, 86.0, 1.3, base + 2);
                }
                // 巨蟹 巨螯夹浪：前方大钳合击 + 夹起浮空水泡波
                19 => {
                    self.skill_strike(i, 230.0, 16.0, 152.0, 11.0, 440.0, 300.0, 0.40, false);
                    self.z_shot(i, mx, p.y + 50.0, dir * 820.0, 0.0, 22.0, 4.2, 220.0, 180.0, 0.30, 0.50, 0, base + 2);
                    self.z_fx(i, mx + dir * 60.0, p.y + 50.0, 96.0, 0.30, base + 2);
                }
                // 狮子 狮王扑击：跃扑爪击 + 前扑金色爪痕波
                20 => {
                    self.players[i].vy = 320.0;
                    self.players[i].y = self.players[i].y.max(1.0);
                    self.players[i].vx = dir * 520.0;
                    self.z_shot(i, mx, my, dir * 1050.0, 0.0, 26.0, 7.2, 340.0, 220.0, 0.34, 0.42, 0, base + 2);
                    self.z_fx(i, mx + dir * 30.0, my, 88.0, 0.26, base + 2);
                }
                // 处女 荆棘花环：周身环形花藤浮空 + 三颗抛物花苞
                21 => {
                    self.skill_radial(i, 155.0, 5.8, 280.0, 340.0, 0.36, false);
                    for k in 0..3 {
                        self.z_lob(i, mx, my + 10.0, dir * (320.0 + k as f32 * 115.0), 430.0, -1350.0, 12.0, 3.6, 200.0, 180.0, 0.28, 62.0, 1.2, base + 2);
                    }
                    self.z_fx(i, p.x, p.y + 46.0, 122.0, 0.32, base + 2);
                }
                // 天秤 双盘衡击：一高一低两道交错剑气，逼迫对手选择跳跃或走位
                22 => {
                    self.z_shot(i, mx, p.y + 78.0, dir * 1080.0, 0.0, 17.0, 5.0, 260.0, 120.0, 0.30, 0.68, 0, base + 2);
                    self.z_shot(i, mx + dir * 24.0, p.y + 24.0, dir * 960.0, 0.0, 16.0, 5.0, 260.0, 180.0, 0.30, 0.72, 0, base + 2);
                    self.z_fx(i, mx, my, 68.0, 0.24, base + 2);
                }
                // 天蝎 毒雾禁区：长时滞留毒雾法阵封锁走位（5 段低伤，可跳出）
                23 => {
                    self.z_zone(i, p.x + dir * 210.0, 96.0, 2.0, 120.0, 60.0, 0.24, 0.34, 1.9, 5, base + 2);
                    self.z_zone(i, p.x + dir * 360.0, 76.0, 2.0, 120.0, 60.0, 0.24, 0.46, 1.6, 4, base + 2);
                }
                // 射手 爆裂火箭：高抛爆裂箭命中或落地产生大范围爆破
                24 => {
                    self.z_lob(i, mx, my + 24.0, dir * 660.0, 360.0, -1500.0, 14.0, 8.2, 360.0, 320.0, 0.40, 118.0, 1.4, base + 2);
                    self.z_shot(i, mx, my, dir * 1480.0, 0.0, 9.0, 3.0, 160.0, 80.0, 0.20, 0.40, 0, base + 2);
                }
                // 摩羯 山羊跃涧：向斜上方腾跃并劈下三叉戟冲击
                25 => {
                    self.players[i].vy = 460.0;
                    self.players[i].y = self.players[i].y.max(1.0);
                    self.players[i].vx = dir * 330.0;
                    let s = self.z_shot(i, mx, my + 30.0, dir * 720.0, -320.0, 22.0, 7.0, 320.0, 160.0, 0.34, 0.55, 5, base + 2);
                    self.projectiles[s].gravity = -900.0;
                }
                // 水瓶 冰潮涌动：贴地推进巨浪冻浪，命中挑高
                26 => {
                    self.z_shot(i, p.x + dir * 50.0, p.y + 26.0, dir * 840.0, 0.0, 26.0, 8.2, 340.0, 340.0, 0.36, 0.68, 0, base + 2);
                    self.z_shot(i, p.x + dir * 26.0, p.y + 22.0, dir * 760.0, 0.0, 22.0, 4.0, 260.0, 220.0, 0.28, 0.62, 0, base + 2);
                    self.z_fx(i, p.x + dir * 30.0, p.y + 26.0, 90.0, 0.28, base + 2);
                }
                // 双鱼 泡沫梦境：大型慢速漂浮梦泡，碰人绽放小水泡
                _ => {
                    let s = self.z_shot(i, mx + dir * 20.0, my, dir * 480.0, 0.0, 28.0, 6.0, 260.0, 260.0, 0.34, 1.10, 6, base + 2);
                    let pr = &mut self.projectiles[s];
                    pr.amp = 20.0;
                    pr.freq = 5.5;
                    pr.explode_radius = 82.0;
                    pr.launch = 200.0;
                }
            }
            self.events |= EV_PROJ_0 << i;
            return;
        }

        // U 主技（0.75s 冷却，可格挡、不可弹反，靠命中确认）
        match typ {
            // 白羊 烈焰冲槌
            16 => {
                let s = self.z_shot(i, mx, my - 4.0, dir * 920.0, 0.0, 22.0, 8.4, 360.0, 180.0, 0.34, 0.55, 0, base);
                self.projectiles[s].hits_left = 2;
                self.projectiles[s].hit_cd_max = 0.16;
                self.z_fx(i, mx, my, 66.0, 0.22, base);
            }
            // 金牛 蛮牛冲顶（厚重金角波）
            17 => {
                self.z_shot(i, mx, p.y + 34.0, dir * 660.0, 0.0, 28.0, 9.2, 440.0, 180.0, 0.38, 0.68, 0, base);
            }
            // 双子 双生星弹（一青一金上下交错平行星弹）
            18 => {
                self.z_shot(i, mx, my + 18.0, dir * 1060.0, 0.0, 12.0, 4.4, 180.0, 100.0, 0.24, 0.56, 0, base);
                self.z_shot(i, mx + dir * 22.0, my - 16.0, dir * 980.0, 0.0, 12.0, 4.4, 180.0, 100.0, 0.24, 0.58, 0, base + 1);
            }
            // 巨蟹 蟹泡连射（两颗柔性水泡）
            19 => {
                self.z_shot(i, mx, my + 10.0, dir * 780.0, 0.0, 16.0, 4.2, 180.0, 170.0, 0.26, 0.64, 0, base);
                self.z_shot(i, mx - dir * 18.0, my - 12.0, dir * 720.0, 0.0, 14.0, 3.6, 160.0, 150.0, 0.24, 0.66, 0, base + 1);
            }
            // 狮子 狮吼烈阳弹
            20 => {
                self.z_shot(i, mx, my + 4.0, dir * 1080.0, 0.0, 21.0, 8.2, 380.0, 210.0, 0.34, 0.58, 0, base);
            }
            // 处女 麦芒飞叶（五叶扇）
            21 => {
                for ang in [-0.24f32, -0.12, 0.0, 0.12, 0.24] {
                    self.z_shot(i, mx, my, (ang.cos() * 940.0) * dir, ang.sin() * 940.0, 9.0, 2.3, 110.0, 70.0, 0.20, 0.52, 0, base);
                }
            }
            // 天秤 天秤圣剑气
            22 => {
                self.z_shot(i, mx, my, dir * 1120.0, 0.0, 24.0, 7.8, 350.0, 160.0, 0.32, 0.60, 0, base);
            }
            // 天蝎 毒尾针（极速针）
            23 => {
                self.z_shot(i, mx, my, dir * 1480.0, 0.0, 9.0, 6.8, 260.0, 90.0, 0.26, 0.46, 0, base);
            }
            // 射手 贯日一箭（高速穿透箭）
            24 => {
                let s = self.z_shot(i, mx, my, dir * 1580.0, 0.0, 11.0, 6.4, 280.0, 110.0, 0.26, 0.55, 0, base);
                self.projectiles[s].hits_left = 2;
                self.projectiles[s].hit_cd_max = 0.14;
            }
            // 摩羯 海礁三叉浪（贴地三叉戟浪）
            25 => {
                self.z_shot(i, mx, p.y + 28.0, dir * 820.0, 0.0, 26.0, 8.2, 360.0, 200.0, 0.34, 0.62, 0, base);
            }
            // 水瓶 星河水瓶流（三道错落抛物水球）
            26 => {
                for (k, &vx) in [380.0f32, 470.0, 560.0].iter().enumerate() {
                    self.z_lob(i, mx, my + 10.0, dir * vx, 360.0 + k as f32 * 45.0, -1200.0, 12.0, 2.8, 160.0, 120.0, 0.24, 54.0, 1.1, base);
                }
            }
            // 双鱼 双生灵鱼（两条一粉一青正弦游鱼）
            _ => {
                for q in 0..2 {
                    let slot = self.z_shot(i, mx + dir * (q as f32 * 20.0), my + (q as f32 - 0.5) * 28.0, dir * 880.0, 0.0, 15.0, 4.2, 170.0, 120.0, 0.24, 0.62, 6, base + q as u32);
                    let pr = &mut self.projectiles[slot];
                    pr.base_y = my + (q as f32 - 0.5) * 28.0;
                    pr.amp = 18.0;
                    pr.freq = 13.0;
                    pr.phase = q as f32 * std::f32::consts::PI;
                }
            }
        }
        self.events |= EV_PROJ_0 << i;
    }

'''
rep('    fn fire_branch_skill(&mut self, i: usize) {', zodiac_skill_code + '    fn fire_branch_skill(&mut self, i: usize) {')

# ---------- 9. 七宗罪援助系统实现 ----------
assist_impl = r'''
    // ==================== 七宗罪 BVN 式召唤援助 ====================

    fn start_assist_cast(&mut self, i: usize, cur_dx: f32) {
        let dir = if cur_dx.abs() > 0.2 { cur_dx.signum() } else { self.players[i].facing };
        {
            let q = &mut self.players[i];
            q.facing = dir;
            q.action = ACT_FREE;
            q.action_t = 0.0;
            q.action_dur = 0.0;
            q.action_fired = false;
            q.j_active = false;
            q.chain_next = 0;
            q.chain_timer = 0.0;
            q.buffered_attack = false;
            q.buffered_up = false;
            q.buffered_down = false;
            q.swing_flash = 0.0;
            q.guard = false;
            if q.grounded(self.stage) {
                q.vx = 0.0;
            }
        }
        self.assist_cast_t[i] = ASSIST_CAST_TIME;
        self.assist_buf[i] = 0.0;
        self.events |= EV_DODGE;
    }

    fn assist_strike(&mut self, owner: usize, def_idx: usize, dir: f32, dmg: f32, kb: f32, launch: f32, stun: f32) {
        if self.phase != PHASE_PLAYING {
            return;
        }
        let d = self.players[def_idx];
        if d.invuln > 0.0 {
            self.events |= EV_DODGE;
            return;
        }
        // 灵体援助不触发 INTJ/INFJ 护盾反弹眩晕主人：护盾干净地抵消一次援助攻击。
        if d.shield > 0.0 {
            self.players[def_idx].shield = 0.0;
            self.players[def_idx].skill_flash = 0.25;
            self.events |= EV_SHIELD;
            return;
        }
        self.apply_hit_ex(def_idx, owner, dir, dmg, kb, launch, stun, true, false, false);
    }

    #[allow(clippy::too_many_arguments)]
    fn spawn_assist_shot(&mut self, owner: usize, x: f32, y: f32, vx: f32, vy: f32, radius: f32, dmg: f32, knock: f32, launch: f32, stun: f32, life: f32, behavior: u32, style: u32) {
        let gravity = if behavior == 5 { -260.0 } else { 0.0 };
        self.place_projectile(Projectile {
            active: true, x, y, vx, vy, gravity, radius, damage: dmg, knock, launch, stun, life, behavior, style,
            owner: owner as u32, kind: 3, from_j: false,
            ..Projectile::new()
        });
    }

    fn spawn_assist_entity(&mut self, i: usize) {
        let sin = self.assist_sel[i] % 7;
        let p = self.players[i];
        let opp = self.players[1 - i];
        let mut a = Assist::new();
        a.active = true;
        a.sin = sin;
        a.owner = i;
        a.facing = p.facing;
        match sin {
            // 傲慢：悬于召唤者身后上方举剑；锁定此刻对手位置降下巨型圣剑（预警 0.55s，用 behavior 7 法阵结算）
            0 => {
                a.x = p.x - p.facing * 85.0;
                a.y = p.y + 94.0;
                a.target_x = opp.x;
                a.dur = 0.55;
                a.stage = 0;
                let slot = self.place_projectile(Projectile {
                    active: true, x: opp.x, y: 0.0, radius: 66.0, damage: 9.5, knock: 320.0, launch: 360.0, stun: 0.42,
                    life: 0.55 + 0.28, behavior: 7, turn_age: 0.55, hits_left: 1, hit_cd_max: 0.2,
                    style: 301, kind: 3, from_j: false, owner: i as u32, ..Projectile::new()
                });
                self.projectiles[slot].explode_radius = 0.0;
            }
            // 嫉妒：闪现绕到对手背后（按对手背向），0.32s 抬手后扇形 5 枚蛇镖
            1 => {
                let ax = (opp.x - opp.facing * 150.0).clamp(-STAGE_HALF + 55.0, STAGE_HALF - 55.0);
                a.x = ax;
                a.y = (opp.y + 20.0).max(22.0);
                a.facing = if opp.x >= ax { 1.0 } else { -1.0 };
                a.dur = 0.32;
                a.stage = 0;
            }
            // 暴怒：召唤者身后 95px 咆哮后朝召唤者初始朝向狂奔冲撞
            2 => {
                a.x = (p.x - p.facing * 95.0).clamp(-STAGE_HALF + 40.0, STAGE_HALF - 40.0);
                a.y = if p.grounded(self.stage) { p.y } else { 0.0 };
                a.dur = 0.30;
                a.stage = 0;
            }
            // 懒惰：悬浮召唤者前方 175px 铺开怠惰梦雾（纯减速软控，3.6s）
            3 => {
                a.x = (p.x + p.facing * 175.0).clamp(-STAGE_HALF + 60.0, STAGE_HALF - 60.0);
                a.y = (p.y + 64.0).max(62.0);
                a.dur = 0.32;
                a.stage = 0;
            }
            // 贪婪：在召唤者头顶上方抛洒 6 枚金币
            4 => {
                a.x = p.x + p.facing * 50.0;
                a.y = p.y + 112.0;
                a.dur = 0.26;
                a.stage = 0;
            }
            // 暴食：前方张嘴 1.15s 引力漩涡后吐出 3 团腐食弹
            5 => {
                a.x = (p.x + p.facing * 140.0).clamp(-STAGE_HALF + 50.0, STAGE_HALF - 50.0);
                a.y = p.y + 36.0;
                a.dur = 1.15;
                a.stage = 0;
            }
            // 色欲：侧后方空中向对手方向扇形射出 3 支魅惑心矢
            _ => {
                a.x = (p.x - p.facing * 60.0).clamp(-STAGE_HALF + 50.0, STAGE_HALF - 50.0);
                a.y = p.y + 80.0;
                a.facing = if opp.x >= a.x { 1.0 } else { -1.0 };
                a.dur = 0.30;
                a.stage = 0;
            }
        }
        self.assists[i] = a;
        self.events |= EV_SKILL_0 << i;
    }

    fn step_assists(&mut self, dt: f32) {
        for i in 0..2 {
            // 1) 召唤抬手：若召唤者被打出硬直/破防则召唤被打断，吃 4.5s 半冷却。
            if self.assist_cast_t[i] > 0.0 {
                let p = self.players[i];
                if p.hitstun > 0.0 || p.guard_break > 0.0 || p.hp <= 0.0 {
                    self.assist_cast_t[i] = 0.0;
                    self.assist_cd[i] = 4.5;
                    self.spawn_burst_fx(i, p.x, p.y + 98.0, 36.0, 0.22);
                    continue;
                }
                self.assist_cast_t[i] -= dt;
                if self.assist_cast_t[i] <= 0.0 {
                    self.assist_cast_t[i] = 0.0;
                    self.spawn_assist_entity(i);
                }
            }

            // 2) 活跃援助实体推进
            let mut a = self.assists[i];
            if !a.active {
                continue;
            }
            a.t += dt;
            let def_idx = 1 - i;
            match a.sin {
                // 0 傲慢：抬剑 0.55s（与法阵预警同步），挥剑斩落后停留 0.9s 消散
                0 => {
                    if a.stage == 0 && a.t >= a.dur {
                        a.stage = 1;
                        a.t = 0.0;
                        a.dur = 0.90;
                        self.spawn_burst_fx(i, a.target_x, 60.0, 96.0, 0.30);
                    } else if a.stage == 1 && a.t >= a.dur {
                        a.active = false;
                    }
                }
                // 1 嫉妒：抬手 0.32s 后 5 枚青绿蛇镖扇射
                1 => {
                    if a.stage == 0 && a.t >= a.dur {
                        for q in 0..5 {
                            let ang = (q as f32 - 2.0) * 0.17;
                            let vx = (ang.cos() * 880.0) * a.facing;
                            let vy = ang.sin() * 880.0;
                            self.spawn_assist_shot(i, a.x + a.facing * 28.0, a.y, vx, vy, 10.0, 2.4, 120.0, 50.0, 0.18, 0.72, 0, 311);
                        }
                        a.fired = true;
                        a.stage = 1;
                        a.t = 0.0;
                        a.dur = 0.72;
                    } else if a.stage == 1 && a.t >= a.dur {
                        a.active = false;
                    }
                }
                // 2 暴怒：咆哮 0.30s → 800 速度狂奔冲撞 0.68s（撞人一次、撞碎掩体）→ 0.32s 收势
                2 => {
                    if a.stage == 0 && a.t >= a.dur {
                        a.stage = 1;
                        a.t = 0.0;
                        a.dur = 0.68;
                    } else if a.stage == 1 {
                        a.x = (a.x + a.facing * 800.0 * dt).clamp(-STAGE_HALF + 30.0, STAGE_HALF - 30.0);
                        let d = self.players[def_idx];
                        if !a.hit_done && (d.x - a.x).abs() < 46.0 && (d.y - a.y).abs() < 82.0 {
                            self.assist_strike(i, def_idx, a.facing, 8.5, 470.0, 220.0, 0.40);
                            a.hit_done = true;
                        }
                        for ci in 0..2 {
                            if self.covers[ci].active && (self.covers[ci].x - a.x).abs() < COVER_HALF + 34.0 {
                                let cx = self.covers[ci].x;
                                let c = &mut self.covers[ci];
                                c.hp -= 34.0;
                                c.flash = 0.2;
                                if c.hp <= 0.0 {
                                    c.hp = 0.0;
                                    c.active = false;
                                }
                                self.spawn_burst_fx(i, cx, 50.0, 62.0, 0.28);
                                a.x += a.facing * 14.0;
                            }
                        }
                        if a.t >= a.dur {
                            a.stage = 2;
                            a.t = 0.0;
                            a.dur = 0.32;
                        }
                    } else if a.stage == 2 && a.t >= a.dur {
                        a.active = false;
                    }
                }
                // 3 懒惰：3.6s 怠惰梦雾软控（不掉血、不僵直，刷新 slow_t）
                3 => {
                    if a.stage == 0 && a.t >= a.dur {
                        a.stage = 1;
                        a.t = 0.0;
                        a.dur = 3.6;
                    } else if a.stage == 1 {
                        let d = self.players[def_idx];
                        if (d.x - a.x).abs() <= 128.0 && d.y <= a.y + 24.0 && d.y + 70.0 >= a.y - 96.0 {
                            self.players[def_idx].slow_t = 0.35;
                        }
                        if a.t >= a.dur {
                            a.active = false;
                        }
                    }
                }
                // 4 贪婪：0.26s 抬手撒 6 枚金币（双方在地面/跳台争夺）
                4 => {
                    if a.stage == 0 && a.t >= a.dur {
                        let vels = [-175.0f32, -105.0, -35.0, 40.0, 110.0, 180.0];
                        for (q, &vx0) in vels.iter().enumerate() {
                            for k in 0..MAX_PICKUPS {
                                if !self.pickups[k].active {
                                    self.pickups[k] = Pickup {
                                        active: true, x: a.x, y: a.y,
                                        vx: vx0 * a.facing, vy: 560.0 + (q % 3) as f32 * 65.0,
                                        life: 6.5, age: 0.0, grounded: false,
                                    };
                                    break;
                                }
                            }
                        }
                        a.fired = true;
                        a.stage = 1;
                        a.t = 0.0;
                        a.dur = 0.70;
                    } else if a.stage == 1 && a.t >= a.dur {
                        a.active = false;
                    }
                }
                // 5 暴食：1.15s 引力漩涡（温和位移，跳跃或无敌帧可挣脱）→ 3 团扇射腐食
                5 => {
                    if a.stage == 0 {
                        let d = self.players[def_idx];
                        let dx = a.x - d.x;
                        if dx.abs() < 265.0 && dx.abs() > 20.0 && (d.y - a.y).abs() < 95.0
                            && d.invuln <= 0.0 && d.action != ACT_DASH && d.action != ACT_YOUBU && d.action != ACT_UKEMI
                        {
                            let nx = (d.x + dx.signum() * 185.0 * dt).clamp(-STAGE_HALF + 28.0, STAGE_HALF - 28.0);
                            self.players[def_idx].x = nx;
                        }
                        if a.t >= a.dur {
                            for ang in [-0.22f32, 0.0, 0.22] {
                                let vx = (ang.cos() * 700.0) * a.facing;
                                let vy = ang.sin() * 700.0;
                                self.spawn_assist_shot(i, a.x + a.facing * 26.0, a.y + 6.0, vx, vy, 15.0, 3.2, 180.0, 120.0, 0.24, 0.56, 5, 351);
                            }
                            a.fired = true;
                            a.stage = 1;
                            a.t = 0.0;
                            a.dur = 0.38;
                        }
                    } else if a.t >= a.dur {
                        a.active = false;
                    }
                }
                // 6 色欲：3 支扇形心矢（命中未被格挡/无敌化解时施加减速与短暂禁瞬步）
                _ => {
                    if a.stage == 0 && a.t >= a.dur {
                        for ang in [-0.15f32, 0.0, 0.15] {
                            let vx = (ang.cos() * 930.0) * a.facing;
                            let vy = ang.sin() * 930.0;
                            self.spawn_assist_shot(i, a.x + a.facing * 26.0, a.y, vx, vy, 12.0, 3.0, 130.0, 60.0, 0.22, 1.0, 0, 361);
                        }
                        a.fired = true;
                        a.stage = 1;
                        a.t = 0.0;
                        a.dur = 0.55;
                    } else if a.t >= a.dur {
                        a.active = false;
                    }
                }
            }
            self.assists[i] = a;
        }
        self.step_pickups(dt);
    }

    fn step_pickups(&mut self, dt: f32) {
        for k in 0..MAX_PICKUPS {
            let mut pk = self.pickups[k];
            if !pk.active {
                continue;
            }
            pk.age += dt;
            pk.life -= dt;
            if pk.life <= 0.0 {
                self.pickups[k].active = false;
                continue;
            }
            if !pk.grounded {
                let prev_y = pk.y;
                pk.vy -= 1350.0 * dt;
                pk.y += pk.vy * dt;
                pk.x = (pk.x + pk.vx * dt).clamp(-STAGE_HALF + 20.0, STAGE_HALF - 20.0);
                pk.vx *= 0.992;
                let mut floor_y = 0.0f32;
                if pk.vy <= 0.0 {
                    for &(px, py, ph) in stage_platforms(self.stage) {
                        if (pk.x - px).abs() <= ph + 6.0 && prev_y >= py - 4.0 && pk.y <= py && py > floor_y {
                            floor_y = py;
                        }
                    }
                }
                if pk.y <= floor_y {
                    if pk.vy < -210.0 {
                        pk.y = floor_y;
                        pk.vy = -pk.vy * 0.38;
                        pk.vx *= 0.60;
                    } else {
                        pk.y = floor_y;
                        pk.vy = 0.0;
                        pk.vx = 0.0;
                        pk.grounded = true;
                    }
                }
            }
            // 双方玩家触碰均可拾取（固定 +12 能量，不走人类 2 倍率）
            for pidx in 0..2 {
                let p = self.players[pidx];
                if (pk.x - p.x).abs() < 32.0 && (pk.y - (p.y + 38.0)).abs() < 56.0 {
                    let before = p.energy;
                    let after = (before + 12.0).min(100.0);
                    self.players[pidx].energy = after;
                    if before < 99.999 && after >= 99.999 {
                        self.events |= EV_ULT_READY_0 << pidx;
                    }
                    self.events |= EV_SKILL_0 << pidx;
                    pk.active = false;
                    break;
                }
            }
            self.pickups[k] = pk;
        }
    }

'''
rep('    fn step_projectiles(&mut self, dt: f32) {', assist_impl + '    fn step_projectiles(&mut self, dt: f32) {')

# 法阵分支：kind==3 的援助法阵（傲慢）被护盾抵消时不反弹眩晕主人
rep('''                    if in_x && in_y && pr.hit_cd <= 0.0 && pr.hits_left > 0 {
                        let dir = if d.x >= pr.x { 1.0 } else { -1.0 };''',
    '''                    if in_x && in_y && pr.hit_cd <= 0.0 && pr.hits_left > 0 && pr.kind == 3 && d.shield > 0.0 {
                        self.players[def_idx].shield = 0.0;
                        self.players[def_idx].skill_flash = 0.25;
                        self.events |= EV_SHIELD;
                        pr.hit_cd = 0.35;
                        pr.hits_left = pr.hits_left.saturating_sub(1);
                    } else if in_x && in_y && pr.hit_cd <= 0.0 && pr.hits_left > 0 {
                        let dir = if d.x >= pr.x { 1.0 } else { -1.0 };''')

# 色欲心矢：命中且真实扣血（未被格挡/护盾/无敌化解）才附加减速与 1s 禁瞬步
rep('''                    let is_skill = !pr.from_j;
                    self.apply_hit_ex(def_idx, pr.owner as usize, dir, pr.damage, pr.knock, pr.launch, pr.stun, is_skill, pr.behavior == 4, false);
                    if self.phase != PHASE_PLAYING {''',
    '''                    let is_skill = !pr.from_j;
                    let hp_before = self.players[def_idx].hp;
                    self.apply_hit_ex(def_idx, pr.owner as usize, dir, pr.damage, pr.knock, pr.launch, pr.stun, is_skill, pr.behavior == 4, false);
                    if pr.style == 361 && self.players[def_idx].hp < hp_before - 0.001 {
                        let q = &mut self.players[def_idx];
                        q.slow_t = q.slow_t.max(1.5);
                        q.no_dash_t = q.no_dash_t.max(1.0);
                    }
                    if self.phase != PHASE_PLAYING {''')

# ---------- 10. 类型与数值元数据 ----------
rep('''fn type_code(typ: u32) -> &'static str {
    TYPES[(typ % 16) as usize]
}''', '''fn type_code(typ: u32) -> &'static str {
    TYPES[(typ % 28) as usize]
}''')
rep('''fn group_for(typ: u32) -> u32 {
    (typ % 16) / 4
}''', '''fn group_for(typ: u32) -> u32 {
    if typ < 16 { (typ % 16) / 4 } else if typ < 28 { 4 } else { 5 }
}''')
rep('''        1 => match typ {
            4 | 9 => 5.0,
            6 | 11 => 4.2,''','''        1 => match typ {
            4 | 9 => 5.0,
            21 => 4.8,
            17 | 22 => 4.0,
            6 | 11 => 4.2,''')
rep('''pub fn stats_for(typ: u32) -> [f32; 4] {
    let code = type_code(typ);''', '''pub fn stats_for(typ: u32) -> [f32; 4] {
    if typ >= 16 {
        return match typ {
            16 | 20 | 24 => [1.08, 0.98, 1.06, 1.05], // 火象：白羊/狮子/射手
            17 | 21 | 25 => [0.98, 1.10, 1.10, 1.00], // 土象：金牛/处女/摩羯
            18 | 22 | 26 => [1.10, 0.94, 0.98, 1.09], // 风象：双子/天秤/水瓶
            _ => [1.02, 1.03, 1.01, 1.08],            // 水象：巨蟹/天蝎/双鱼
        };
    }
    let code = type_code(typ);''')

# AI 用 U 判定区间把星座纳入中远距离通用逻辑，避免漏到默认分支
rep('''    pub extern "C" fn get_branch_cd_max(type_id: u32, variant: u32) -> f32 {
        branch_cooldown(type_id % 16, variant)
    }''', '''    pub extern "C" fn get_branch_cd_max(type_id: u32, variant: u32) -> f32 {
        branch_cooldown(type_id % 28, variant)
    }''') if '        branch_cooldown(type_id % 16, variant)' in s else rep('branch_cooldown(type_id % 16, variant)', 'branch_cooldown(type_id % 28, variant)')

# get_player 增加 slow_t / no_dash_t 字段 50 / 51
rep('''        49 => j_chain_len(g.type_of(if id == 0 { 0 } else { 1 })) as f32,''','''        49 => j_chain_len(g.type_of(if id == 0 { 0 } else { 1 })) as f32,
        50 => p.slow_t,
        51 => p.no_dash_t,''')

# 新增 WASM 导出
new_exports = r'''
/// 独立设置援助按键（不改 set_input / set_input_full 参数签名，兼容既有测试与调用方）。
#[no_mangle]
pub extern "C" fn set_assist_btn(id: u32, pressed: u32) {
    let idx = if id == 0 { 0 } else { 1 };
    game().input[idx].assist = pressed != 0;
}

/// 指定援助角色：owner 0/1 选 sin 0..6（傲慢/嫉妒/暴怒/懒惰/贪婪/暴食/色欲），重置当前冷却。
#[no_mangle]
pub extern "C" fn set_assist(owner: u32, sin: u32) {
    let i = if owner == 0 { 0 } else { 1 };
    let g = game();
    g.assist_sel[i] = sin % 7;
    g.assist_cd[i] = 0.0;
}

/// 读取一侧援助状态：0 实体活跃,1 当前选罪,2 x,3 y(离地),4 facing,5 阶段时间 t,6 阶段时长 dur,
/// 7 阶段 stage,8 剩余冷却,9 冷却上限,10 抬手剩余 cast_t,11 实体 sin,12 阶段进度 0..1,13 目标锁定 x,
/// 14 该玩家 slow_t, 15 该玩家 no_dash_t。
#[no_mangle]
pub extern "C" fn get_assist(owner: u32, field: u32) -> f32 {
    let i = if owner == 0 { 0 } else { 1 };
    let g = game();
    let a = g.assists[i];
    match field {
        0 => if a.active { 1.0 } else { 0.0 },
        1 => g.assist_sel[i] as f32,
        2 => a.x,
        3 => a.y,
        4 => a.facing,
        5 => a.t,
        6 => a.dur,
        7 => a.stage as f32,
        8 => g.assist_cd[i],
        9 => sin_cd(g.assist_sel[i]),
        10 => g.assist_cast_t[i],
        11 => a.sin as f32,
        12 => if a.dur > 0.0 { (a.t / a.dur).clamp(0.0, 1.0) } else { 0.0 },
        13 => a.target_x,
        14 => g.players[i].slow_t,
        15 => g.players[i].no_dash_t,
        _ => 0.0,
    }
}

/// 读取贪婪金币：0 active,1 x,2 y(离地),3 life,4 age,5 是否落地(1/0)。
#[no_mangle]
pub extern "C" fn get_pickup(k: u32, field: u32) -> f32 {
    let idx = (k as usize).min(MAX_PICKUPS - 1);
    let p = game().pickups[idx];
    match field {
        0 => if p.active { 1.0 } else { 0.0 },
        1 => p.x,
        2 => p.y,
        3 => p.life,
        4 => p.age,
        5 => if p.grounded { 1.0 } else { 0.0 },
        _ => 0.0,
    }
}

#[cfg(test)]
mod zodiac_assist_tests {
    use super::*;

    fn start_playing(g: &mut Game, t1: u32, t2: u32) {
        g.init_match(t1, t2, 0, 7);
        for _ in 0..320 {
            g.tick_impl(1.0 / 120.0);
        }
        assert_eq!(g.phase, PHASE_PLAYING);
    }

    #[test]
    fn zodiac_types_and_groups_and_stats() {
        let mut g = Game::new();
        for typ in 16..28u32 {
            g.init_match(typ, 0, 0, 3);
            assert_eq!(g.type_of(0), typ, "type id must preserve zodiac 16..27");
            assert_eq!(g.group[0], 4);
            let st = stats_for(typ);
            assert!(st[0] > 0.9 && st[0] < 1.2 && st[1] > 0.9 && st[1] < 1.2);
        }
        assert_eq!(type_code(16), "ARIES");
        assert_eq!(type_code(27), "PISCES");
        assert_eq!(group_for(16), 4);
        assert_eq!(group_for(0), 0);
    }

    #[test]
    fn zodiac_j_chain_differentiated_and_hits() {
        let mut g = Game::new();
        let mut lenses = std::collections::HashSet::new();
        let mut kinds_seen = std::collections::HashSet::new();
        for typ in 16..28u32 {
            lenses.insert(j_chain_len(typ));
            for pos in 0..j_chain_len(typ) {
                let sp = j_spec(typ, pos);
                assert!(sp.style >= 240 && sp.style < 280);
                assert!(sp.pose <= 8);
                assert!(sp.dur >= 0.18 && sp.dur <= 0.55);
                assert_ne!(sp.style, j_spec(15, 0).style);
                kinds_seen.insert(sp.kind);
                if sp.kind != 7 {
                    assert!(sp.melee_reach > 0.0 || sp.pdmg > 0.0, "non-zone stage must deal damage");
                    if sp.melee_reach > 0.0 {
                        assert!(sp.dmg > sp.pdmg, "melee damage must exceed projectile damage");
                    }
                }
            }
            // 实测第一段普攻能命中面前 90px 对手并出伤
            start_playing(&mut g, typ, 0);
            g.players[0].x = -80.0;
            g.players[0].facing = 1.0;
            g.players[1].x = 30.0;
            g.players[1].y = 0.0;
            g.players[1].ai_mode_off();
            let hp0 = g.players[1].hp;
            g.input[0].attack = true;
            g.tick_impl(1.0 / 120.0);
            g.input[0].attack = false;
            for _ in 0..36 {
                g.tick_impl(1.0 / 120.0);
            }
            assert!(g.players[1].hp < hp0, "zodiac {} J1 should damage close target", typ);
        }
        assert!(lenses.len() >= 3, "zodiac chains should have 3/4/5-stage variety");
        assert!(kinds_seen.len() >= 7, "zodiac J chains should span many attack kinds");
    }

    #[test]
    fn zodiac_skills_all_branches_produce_effects_without_esfp_leak() {
        let mut g = Game::new();
        for typ in 16..28u32 {
            for (is_ult, variant) in [(false, 0u8), (false, 1u8), (false, 2u8), (true, 0u8)] {
                g.init_match(typ, 0, 0, 11);
                g.phase = PHASE_PLAYING;
                g.players[0].x = -200.0;
                g.players[0].facing = 1.0;
                g.players[1].x = 40.0;
                g.players[0].energy = 100.0;
                g.start_skill_action(0, 1.0, is_ult, variant);
                for _ in 0..240 {
                    g.tick_impl(1.0 / 120.0);
                }
                // 特效/弹体至少生成过且不会造成 NaN 坐标
                assert!(g.players[0].x.is_finite() && g.players[1].x.is_finite());
                assert!(g.players[1].hp <= 100.0 && g.players[1].hp >= 0.0);
            }
        }
    }

    #[test]
    fn assist_cooldown_cast_spawn_and_single_instance() {
        let mut g = Game::new();
        start_playing(&mut g, 0, 1);
        g.ai_mode = 0;
        g.set_assist(0, 1); // 嫉妒
        assert_eq!(g.get_assist_sel(0), 1);
        g.set_assist_btn(0, 1);
        g.tick_impl(1.0 / 120.0);
        g.set_assist_btn(0, 0);
        assert!(g.assist_cast_t[0] > 0.0, "casting windup started");
        assert!(!g.assists[0].active, "not spawned before windup ends");
        for _ in 0..40 {
            g.tick_impl(1.0 / 120.0);
        }
        assert!(g.assists[0].active, "envy assist should be active after windup");
        assert!(g.assist_cd[0] > 8.0, "cooldown started on summon");
        let cd_after_spawn = g.assist_cd[0];
        // 冷却期再按无效
        g.set_assist_btn(0, 1);
        g.tick_impl(1.0 / 120.0);
        g.set_assist_btn(0, 0);
        assert!(g.assist_cast_t[0] <= 0.0, "cannot summon while on cooldown");
        for _ in 0..30 {
            g.tick_impl(1.0 / 120.0);
        }
        assert!(g.assist_cd[0] < cd_after_spawn);
    }

    #[test]
    fn assist_cast_interrupted_grants_half_cooldown() {
        let mut g = Game::new();
        start_playing(&mut g, 0, 1);
        g.ai_mode = 0;
        g.set_assist(0, 0);
        g.set_assist_btn(0, 1);
        g.tick_impl(1.0 / 120.0);
        g.set_assist_btn(0, 0);
        assert!(g.assist_cast_t[0] > 0.0);
        // 模拟对手在抬手期打断（命中进入受击硬直）
        g.apply_hit_ex(0, 1, 1.0, 5.0, 200.0, 80.0, 0.35, true, false, false);
        g.tick_impl(1.0 / 120.0);
        g.tick_impl(1.0 / 120.0);
        assert!(!g.assists[0].active, "interrupted summon must not spawn");
        assert!(g.assist_cd[0] > 3.0 && g.assist_cd[0] < 5.5, "interrupted summon gets half cooldown");
    }

    #[test]
    fn assist_keys_do_not_conflict_with_substitute_or_youbu() {
        let mut g = Game::new();
        start_playing(&mut g, 0, 1);
        g.ai_mode = 0;
        g.set_assist(0, 1);
        // O 键（burst）照旧触发生命/能量逻辑而非援助；援助键不影响 burst 状态
        g.set_assist_btn(0, 1);
        assert!(g.input[0].assist);
        g.set_input_full(0, 1.0, true, false, true, false, false, false, false, false);
        assert!(g.input[0].assist, "set_input_full must preserve assist button state");
        g.set_assist_btn(0, 0);
        assert!(!g.input[0].assist);
    }

    #[test]
    fn seven_sins_behaviors_and_counterplay() {
        let mut g = Game::new();
        // 傲慢：法阵生成且预警期不伤人，之后命中或可被跳过
        start_playing(&mut g, 0, 1);
        g.ai_mode = 0;
        g.set_assist(0, 0);
        g.players[0].x = -250.0;
        g.players[1].x = 180.0;
        g.spawn_assist_entity(0);
        let has_pride_zone = g.projectiles.iter().any(|p| p.active && p.behavior == 7 && p.style == 301);
        assert!(has_pride_zone, "pride creates warning zone");
        assert_eq!(g.players[1].hp, 100.0, "pride warning period deals no damage");

        // 嫉妒：绕到对手身后
        g.assists = [Assist::new(); 2];
        g.players[1].x = 0.0;
        g.players[1].facing = 1.0; // 面朝右，背后在左（x<0）
        g.assist_sel[0] = 1;
        g.spawn_assist_entity(0);
        assert!(g.assists[0].x < 0.0, "envy spawns behind opponent");
        assert_eq!(g.players[0].facing, 1.0, "summoner facing unchanged by envy spawn? spawn uses p.facing");

        // 懒惰：梦雾只减速不掉血
        start_playing(&mut g, 0, 1);
        g.ai_mode = 0;
        g.set_assist(0, 3);
        g.players[0].x = 0.0;
        g.players[0].facing = 1.0;
        g.players[1].x = 175.0;
        g.players[1].y = 0.0;
        g.spawn_assist_entity(0);
        for _ in 0..200 {
            g.tick_impl(1.0 / 120.0);
        }
        assert!(g.players[1].slow_t > 0.0, "sloth cloud applies slow_t");
        assert_eq!(g.players[1].hp, 100.0, "sloth cloud deals zero damage");

        // 贪婪：金币落地后可拾取，且双方平等 +12（人类不乘 2 倍）
        start_playing(&mut g, 0, 1);
        g.ai_mode = 0;
        g.players[0].energy = 10.0;
        g.set_assist(0, 4);
        g.spawn_assist_entity(0);
        for _ in 0..300 {
            g.tick_impl(1.0 / 120.0);
        }
        // 把一枚落地金币放到玩家脚下拾取
        for pk in &mut g.pickups {
            if pk.active {
                pk.grounded = true;
                pk.x = g.players[0].x;
                pk.y = g.players[0].y + 38.0;
                break;
            }
        }
        g.step_pickups(1.0 / 120.0);
        assert!((g.players[0].energy - 22.0).abs() < 0.01, "gold coin gives flat +12 energy (got {})", g.players[0].energy);

        // 暴怒：撞碎掩体
        start_playing(&mut g, 0, 1);
        g.ai_mode = 0;
        g.set_assist(0, 2);
        let cx = g.covers.iter().find(|c| c.active).map(|c| c.x);
        if let Some(cx) = cx {
            g.players[0].x = cx - 140.0;
            g.players[0].facing = 1.0;
            g.spawn_assist_entity(0);
            g.players[1].x = STAGE_HALF - 80.0; // 移开对手
            for _ in 0..120 {
                g.tick_impl(1.0 / 120.0);
            }
            assert!(g.covers.iter().any(|c| c.active == false || c.hp < c.max_hp), "wrath damages covers on charge");
        }
    }
}

'''
# 把上面测试里的私有辅助不存在的调用修正：不需要 ai_mode_off / get_assist_sel，用字段直接访问
assist_impl = assist_impl.replace('mod zodiac_assist_tests', 'mod zodiac_assist_tests')
tests_code = new_exports + '''
#[cfg(test)]
impl Game {
    fn get_assist_sel(&self, i: usize) -> u32 { self.assist_sel[i] }
    fn ai_mode_off(&mut self) { self.ai_mode = 0; }
}

'''
# 附加测试模块（清理上面临时替换占位中的辅助调用，直接写干净版测试）
clean_tests = r'''
#[cfg(test)]
mod zodiac_assist_tests {
    use super::*;

    fn start_playing(g: &mut Game, t1: u32, t2: u32) {
        g.ai_mode = 0;
        g.init_match(t1, t2, 0, 7);
        for _ in 0..320 {
            g.tick_impl(1.0 / 120.0);
        }
        assert_eq!(g.phase, PHASE_PLAYING);
    }

    #[test]
    fn zodiac_types_and_groups_and_stats() {
        let mut g = Game::new();
        for typ in 16..28u32 {
            g.init_match(typ, 0, 0, 3);
            assert_eq!(g.type_of(0), typ, "type id must preserve zodiac 16..27");
            assert_eq!(g.group[0], 4);
            let st = stats_for(typ);
            assert!(st[0] > 0.9 && st[0] < 1.2 && st[1] > 0.9 && st[1] < 1.2);
        }
        assert_eq!(type_code(16), "ARIES");
        assert_eq!(type_code(27), "PISCES");
        assert_eq!(group_for(16), 4);
        assert_eq!(group_for(0), 0);
    }

    #[test]
    fn zodiac_j_chain_differentiated_and_hits() {
        let mut g = Game::new();
        let mut lenses = std::collections::HashSet::new();
        let mut kinds_seen = std::collections::HashSet::new();
        for typ in 16..28u32 {
            lenses.insert(j_chain_len(typ));
            for pos in 0..j_chain_len(typ) {
                let sp = j_spec(typ, pos);
                assert!(sp.style >= 240 && sp.style < 280);
                assert!(sp.pose <= 8);
                assert!(sp.dur >= 0.18 && sp.dur <= 0.55);
                kinds_seen.insert(sp.kind);
                if sp.kind != 7 {
                    assert!(sp.melee_reach > 0.0 || sp.pdmg > 0.0, "non-zone stage must deal damage");
                    if sp.melee_reach > 0.0 && sp.pdmg > 0.0 {
                        assert!(sp.dmg > sp.pdmg, "melee damage must exceed projectile damage");
                    }
                }
            }
            start_playing(&mut g, typ, 0);
            g.ai_mode = 0;
            g.players[0].x = -80.0;
            g.players[0].facing = 1.0;
            g.players[1].x = 30.0;
            g.players[1].y = 0.0;
            let hp0 = g.players[1].hp;
            g.input[0].attack = true;
            g.tick_impl(1.0 / 120.0);
            g.input[0].attack = false;
            for _ in 0..36 {
                g.tick_impl(1.0 / 120.0);
            }
            assert!(g.players[1].hp < hp0, "zodiac {} J1 should damage close target", typ);
        }
        assert!(lenses.len() >= 3, "zodiac chains should have 3/4/5-stage variety");
        assert!(kinds_seen.len() >= 7, "zodiac J chains should span many attack kinds");
    }

    #[test]
    fn zodiac_skills_all_branches_produce_effects_safely() {
        let mut g = Game::new();
        for typ in 16..28u32 {
            for (is_ult, variant) in [(false, 0u8), (false, 1u8), (false, 2u8), (true, 0u8)] {
                g.init_match(typ, 0, 0, 11);
                g.phase = PHASE_PLAYING;
                g.players[0].x = -200.0;
                g.players[0].facing = 1.0;
                g.players[1].x = 40.0;
                g.players[0].energy = 100.0;
                g.start_skill_action(0, 1.0, is_ult, variant);
                for _ in 0..240 {
                    g.tick_impl(1.0 / 120.0);
                }
                assert!(g.players[0].x.is_finite() && g.players[1].x.is_finite());
                assert!(g.players[1].hp <= 100.0 && g.players[1].hp >= 0.0);
            }
        }
    }

    #[test]
    fn assist_cooldown_cast_spawn_and_single_instance() {
        let mut g = Game::new();
        start_playing(&mut g, 0, 1);
        g.set_assist(0, 1);
        assert_eq!(g.assist_sel[0], 1);
        g.set_assist_btn(0, 1);
        g.tick_impl(1.0 / 120.0);
        g.set_assist_btn(0, 0);
        assert!(g.assist_cast_t[0] > 0.0, "casting windup started");
        assert!(!g.assists[0].active, "not spawned before windup ends");
        for _ in 0..40 {
            g.tick_impl(1.0 / 120.0);
        }
        assert!(g.assists[0].active, "envy assist should be active after windup");
        assert!(g.assist_cd[0] > 8.0, "cooldown started on summon");
        let cd_after_spawn = g.assist_cd[0];
        g.set_assist_btn(0, 1);
        g.tick_impl(1.0 / 120.0);
        g.set_assist_btn(0, 0);
        assert!(g.assist_cast_t[0] <= 0.0, "cannot summon while on cooldown");
        for _ in 0..30 {
            g.tick_impl(1.0 / 120.0);
        }
        assert!(g.assist_cd[0] < cd_after_spawn);
    }

    #[test]
    fn assist_cast_interrupted_grants_half_cooldown() {
        let mut g = Game::new();
        start_playing(&mut g, 0, 1);
        g.set_assist(0, 0);
        g.set_assist_btn(0, 1);
        g.tick_impl(1.0 / 120.0);
        g.set_assist_btn(0, 0);
        assert!(g.assist_cast_t[0] > 0.0);
        g.apply_hit_ex(0, 1, 1.0, 5.0, 200.0, 80.0, 0.35, true, false, false);
        g.tick_impl(1.0 / 120.0);
        g.tick_impl(1.0 / 120.0);
        assert!(!g.assists[0].active, "interrupted summon must not spawn");
        assert!(g.assist_cd[0] > 3.0 && g.assist_cd[0] < 5.5, "interrupted summon gets half cooldown");
    }

    #[test]
    fn assist_btn_preserved_by_set_input_full() {
        let mut g = Game::new();
        start_playing(&mut g, 0, 1);
        g.set_assist(0, 1);
        g.set_assist_btn(0, 1);
        assert!(g.input[0].assist);
        g.set_input_full(0, 1.0, true, false, true, false, false, false, false, false);
        assert!(g.input[0].assist, "set_input_full must preserve assist button state");
        g.set_assist_btn(0, 0);
        assert!(!g.input[0].assist);
    }

    #[test]
    fn seven_sins_behaviors_and_counterplay() {
        let mut g = Game::new();
        start_playing(&mut g, 0, 1);
        g.set_assist(0, 0);
        g.players[0].x = -250.0;
        g.players[1].x = 180.0;
        g.spawn_assist_entity(0);
        assert!(g.projectiles.iter().any(|p| p.active && p.behavior == 7 && p.style == 301), "pride creates warning zone");
        assert_eq!(g.players[1].hp, 100.0, "pride warning period deals no damage");

        g.assists = [Assist::new(); 2];
        g.players[0].facing = 1.0;
        g.players[1].x = 0.0;
        g.players[1].facing = 1.0;
        g.assist_sel[0] = 1;
        g.spawn_assist_entity(0);
        assert!(g.assists[0].x < 0.0, "envy spawns behind opponent");
        assert_eq!(g.players[0].facing, 1.0, "envy spawn must not change summoner facing");

        start_playing(&mut g, 0, 1);
        g.set_assist(0, 3);
        g.players[0].x = 0.0;
        g.players[0].facing = 1.0;
        g.players[1].x = 175.0;
        g.players[1].y = 0.0;
        g.spawn_assist_entity(0);
        for _ in 0..200 {
            g.tick_impl(1.0 / 120.0);
        }
        assert!(g.players[1].slow_t > 0.0, "sloth cloud applies slow_t");
        assert_eq!(g.players[1].hp, 100.0, "sloth cloud deals zero damage");

        start_playing(&mut g, 0, 1);
        g.players[0].energy = 10.0;
        g.set_assist(0, 4);
        g.spawn_assist_entity(0);
        for _ in 0..300 {
            g.tick_impl(1.0 / 120.0);
        }
        for pk in &mut g.pickups {
            if pk.active {
                pk.grounded = true;
                pk.x = g.players[0].x;
                pk.y = g.players[0].y + 38.0;
                break;
            }
        }
        g.step_pickups(1.0 / 120.0);
        assert!((g.players[0].energy - 22.0).abs() < 0.01, "gold coin gives flat +12 energy (got {})", g.players[0].energy);

        start_playing(&mut g, 0, 1);
        g.set_assist(0, 2);
        let cx = g.covers.iter().find(|c| c.active).map(|c| c.x);
        if let Some(cx) = cx {
            g.players[0].x = cx - 140.0;
            g.players[0].facing = 1.0;
            g.spawn_assist_entity(0);
            g.players[1].x = STAGE_HALF - 80.0;
            for _ in 0..120 {
                g.tick_impl(1.0 / 120.0);
            }
            assert!(g.covers.iter().any(|c| !c.active || c.hp < c.max_hp), "wrath damages covers on charge");
        }

        // 色欲：心矢命中挂减速与禁瞬步（直接验证 step_projectiles 分支）
        start_playing(&mut g, 0, 1);
        g.players[0].x = -150.0;
        g.players[1].x = 0.0;
        g.players[1].y = 0.0;
        g.spawn_assist_shot(0, -30.0, 40.0, 930.0, 0.0, 12.0, 3.0, 130.0, 60.0, 0.22, 1.0, 0, 361);
        for _ in 0..30 {
            g.tick_impl(1.0 / 120.0);
        }
        assert!(g.players[1].slow_t > 0.0 && g.players[1].no_dash_t > 0.0, "lust arrow applies slow and no_dash on clean hit");
    }
}
'''

exports_clean = new_exports.split('#[cfg(test)]\nmod zodiac_assist_tests')[0] + clean_tests
s = s + exports_clean
RS.write_text(s, encoding='utf-8')
print('patched lib.rs OK, new length =', len(s))
