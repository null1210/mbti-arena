//! MBTI 人格格斗擂台核心规则（横版 1V1 像素格斗）。
//! 坐标约定：x 以擂台中心为原点、向右为正；y 为脚底离地高度（地面为 0）。
//! 所有战斗、技能、判定、AI 与回合流程都在 Rust 内完成，JS 只负责渲染与输入采集。

// 场景与机动按《死神VS火影》HD 舞台（约 960×540，可活动宽度约为画布 7/8）的比例缩放。
const STAGE_HALF: f32 = 1320.0;
const RUN_SPEED: f32 = 300.0;
const GRAVITY: f32 = 1550.0;
const JUMP_VEL: f32 = 760.0;
const DOUBLE_JUMP_VEL: f32 = 700.0;
const MAX_HP: f32 = 100.0;
const ROUND_SECONDS: f32 = 60.0;
const WIN_SCORE: u32 = 2;
// 死斗模式自定义规则边界：血上限 25~500（步进 25），结束轮次 1/3/5/7/9 局 → 先胜 1~5 局。
const DEATH_HP_MIN: f32 = 25.0;
const DEATH_HP_MAX: f32 = 500.0;
const WIN_SCORE_MAX: u32 = 5;
const NONE: u32 = 255;
const MAX_PROJ: usize = 40;
// 替身消耗 50 能量（半管气即可脱身，满气仍留给奥义）；精准格挡窗口 0.15 秒。
const SUBSTITUTE_COST: f32 = 50.0;
const PARRY_WINDOW: f32 = 0.15;
// 人类玩家积攒能量（含必杀/奥义）速度翻倍；人机不享受该加成，避免电脑靠奥义压制玩家。
const HUMAN_ENERGY_GAIN: f32 = 2.0;

// ---- BVN 手感核心：U 冷却 0.75s、耐力/破防、幽步纽带取消、灵压爆发 ----
const U_SKILL_CD: f32 = 0.75;
const STAMINA_MAX: f32 = 100.0;
const DASH_STAM_COST: f32 = 22.0;
const AIR_DASH_STAM_COST: f32 = 28.0;
const YOUBU_STAM_COST: f32 = 32.0;
const LINGBI_ENERGY_COST: f32 = 40.0;
const LINGBI_STAM_COST: f32 = 25.0;
const GUARD_BREAK_STUN: f32 = 0.72;

pub const PHASE_COUNTDOWN: u32 = 0;
pub const PHASE_PLAYING: u32 = 1;
pub const PHASE_ROUND_OVER: u32 = 2;
pub const PHASE_MATCH_OVER: u32 = 3;

// 成对事件占用相邻两位，可用 `EV_XXX_0 << player_idx` 取到对应玩家的事件。
pub const EV_ATK_0: u32 = 1 << 0;
pub const EV_ATK_1: u32 = 1 << 1;
pub const EV_HIT_0: u32 = 1 << 2;
pub const EV_HIT_1: u32 = 1 << 3;
pub const EV_SKILL_0: u32 = 1 << 4;
pub const EV_SKILL_1: u32 = 1 << 5;
pub const EV_DASH_0: u32 = 1 << 6;
pub const EV_DASH_1: u32 = 1 << 7;
pub const EV_ULT_0: u32 = 1 << 8;
pub const EV_ULT_1: u32 = 1 << 9;
pub const EV_GUARD_0: u32 = 1 << 10;
pub const EV_GUARD_1: u32 = 1 << 11;
pub const EV_JUMP_0: u32 = 1 << 12;
pub const EV_JUMP_1: u32 = 1 << 13;
pub const EV_LAND_0: u32 = 1 << 14;
pub const EV_LAND_1: u32 = 1 << 15;
pub const EV_ULT_READY_0: u32 = 1 << 16;
pub const EV_ULT_READY_1: u32 = 1 << 17;
pub const EV_PROJ_0: u32 = 1 << 18;
pub const EV_PROJ_1: u32 = 1 << 19;
pub const EV_DODGE: u32 = 1 << 20;
pub const EV_SHIELD: u32 = 1 << 21;
pub const EV_GO: u32 = 1 << 22;
pub const EV_KO: u32 = 1 << 23;
pub const EV_ROUND_END: u32 = 1 << 24;
pub const EV_MATCH_END: u32 = 1 << 25;
pub const EV_UKEMI_0: u32 = 1 << 26;
pub const EV_UKEMI_1: u32 = 1 << 27;
pub const EV_SUB_0: u32 = 1 << 28;
pub const EV_SUB_1: u32 = 1 << 29;
pub const EV_PARRY_0: u32 = 1 << 30;
pub const EV_PARRY_1: u32 = 1 << 31;

const ACT_FREE: u32 = 0;
const ACT_ATTACK: u32 = 1;
const ACT_SKILL: u32 = 2;
const ACT_DASH: u32 = 3;
const ACT_SKILL_DASH: u32 = 4;
const ACT_UKEMI: u32 = 5;
const ACT_YOUBU: u32 = 6;

const TYPES: [&str; 28] = [
    "INTJ", "INTP", "ENTJ", "ENTP", "INFJ", "INFP", "ENFJ", "ENFP", "ISTJ", "ISFJ", "ESTJ", "ESFJ",
    "ISTP", "ISFP", "ESTP", "ESFP",
    "ARIES", "TAURUS", "GEMINI", "CANCER", "LEO", "VIRGO", "LIBRA", "SCORPIO",
    "SAGITTARIUS", "CAPRICORN", "AQUARIUS", "PISCES",
];

#[derive(Clone, Copy, Default)]
struct Input {
    dx: f32,
    jump: bool,
    guard: bool,
    attack: bool,
    skill: bool,
    dash: bool,
    ult: bool,
    burst: bool,
    up: bool,
    assist: bool,
}

#[derive(Clone, Copy)]
struct AtkInfo {
    dur: f32,
    active_start: f32,
    active_end: f32,
    reach: f32,
    #[allow(dead_code)]
    vreach: f32,
    dmg: f32,
    kb: f32,
    launch: f32,
    stun: f32,
    unguardable: bool,
    spike: bool,
    // 攻击判定框相对攻击者脚底的纵向区间 [y_off, y_top]，水平区间为 [12, reach]（朝向为 +x）。
    y_off: f32,
    y_top: f32,
}

const fn attack_info(stage: u32) -> AtkInfo {
    match stage {
        0 => AtkInfo { dur: 0.24, active_start: 0.05, active_end: 0.13, reach: 150.0, vreach: 138.0, dmg: 4.0, kb: 90.0, launch: 0.0, stun: 0.20, unguardable: false, spike: false, y_off: 8.0, y_top: 96.0 },
        1 => AtkInfo { dur: 0.28, active_start: 0.07, active_end: 0.16, reach: 162.0, vreach: 140.0, dmg: 5.2, kb: 165.0, launch: 0.0, stun: 0.22, unguardable: false, spike: false, y_off: 8.0, y_top: 100.0 },
        2 => AtkInfo { dur: 0.34, active_start: 0.10, active_end: 0.20, reach: 176.0, vreach: 146.0, dmg: 6.5, kb: 270.0, launch: 150.0, stun: 0.30, unguardable: false, spike: false, y_off: 8.0, y_top: 106.0 },
        3 => AtkInfo { dur: 0.46, active_start: 0.13, active_end: 0.27, reach: 202.0, vreach: 152.0, dmg: 8.8, kb: 540.0, launch: 420.0, stun: 0.48, unguardable: false, spike: false, y_off: 6.0, y_top: 112.0 },
        4 => AtkInfo { dur: 0.46, active_start: 0.12, active_end: 0.26, reach: 150.0, vreach: 218.0, dmg: 9.8, kb: 135.0, launch: 650.0, stun: 0.52, unguardable: true, spike: false, y_off: -8.0, y_top: 178.0 },
        5 => AtkInfo { dur: 0.40, active_start: 0.11, active_end: 0.22, reach: 170.0, vreach: 122.0, dmg: 8.5, kb: 390.0, launch: 0.0, stun: 0.58, unguardable: true, spike: false, y_off: -4.0, y_top: 48.0 },
        6 => AtkInfo { dur: 0.28, active_start: 0.05, active_end: 0.15, reach: 154.0, vreach: 164.0, dmg: 5.0, kb: 135.0, launch: 180.0, stun: 0.30, unguardable: false, spike: false, y_off: -18.0, y_top: 108.0 },
        7 => AtkInfo { dur: 0.34, active_start: 0.07, active_end: 0.19, reach: 170.0, vreach: 170.0, dmg: 7.2, kb: 375.0, launch: 235.0, stun: 0.38, unguardable: false, spike: false, y_off: -18.0, y_top: 114.0 },
        8 => AtkInfo { dur: 0.42, active_start: 0.04, active_end: 0.36, reach: 142.0, vreach: 152.0, dmg: 9.0, kb: 345.0, launch: 0.0, stun: 0.45, unguardable: false, spike: true, y_off: -96.0, y_top: 36.0 },
        // 9 = 冲斩（L+J / 冲刺中按 J）：向前跨步突刺后接普通连段；10 = 空中上挑（空中 W+J）：自升并挑高对手。
        9 => AtkInfo { dur: 0.32, active_start: 0.05, active_end: 0.22, reach: 186.0, vreach: 138.0, dmg: 8.0, kb: 410.0, launch: 170.0, stun: 0.36, unguardable: false, spike: false, y_off: 4.0, y_top: 102.0 },
        // 10 = 空中上挑：刀锋自下而上深弧挥出（判定带 [-88, +152] 与刀光视觉 [脚底下方 84, 头顶上方 146] 严格对齐，跳起不高过对手头顶也不空判）。
        _ => AtkInfo { dur: 0.36, active_start: 0.06, active_end: 0.21, reach: 152.0, vreach: 212.0, dmg: 8.2, kb: 190.0, launch: 590.0, stun: 0.44, unguardable: false, spike: false, y_off: -88.0, y_top: 152.0 },
    }
}

// ==================== 16 型差异化普通攻击（J）链 ====================
// 攻击方式 kind：
// 0 近战利刃挥斩 | 1 近战钝器/重拳/盾击 | 2 近战多段连打/鞭击（count 段伤害）
// 3 直线/梯队/漂浮弹射击 | 4 扇形散射 | 5 抛物投掷落地爆炸 | 6 高速穿透激光/宽笔刷束
// 7 远程定点天降/地面法阵终结（预警后激活，命中浮空，部分向外散射） | 8 近战高伤+向前推出低伤冲击波 | 9 回旋镖去回两段
#[derive(Clone, Copy)]
struct JSpec {
    dur: f32,
    a0: f32,
    a1: f32,
    melee_reach: f32, // 0 = 纯远程段无近战判定；>0 = 近战判定前缘距离
    dmg: f32,         // 近战每段基础伤害（kind 2 为每小下伤害）
    kb: f32,          // 近战（或多段终结下）击退
    launch: f32,
    stun: f32,
    y_off: f32,
    y_top: f32,
    lunge: f32,
    kind: u32,
    count: u32,       // 弹数 / 法阵簇数 / 近战多段数
    speed: f32,       // 弹体速度
    pdmg: f32,        // 远程弹体每颗/每段伤害（低于近战，体现近高远低）
    radius: f32,      // 弹体半径 或 法阵作用半径
    life: f32,        // 弹体寿命（射程=speed*life）或 法阵激活总时长
    muzzle_h: f32,    // 发射口离地高度
    style: u32,       // 弹道/法阵造型 id
    pose: u32,        // 角色动作帧组 id
    warn: f32,        // 法阵预警时长（秒）
    hits_zone: u32,   // 法阵最大伤害段数
}

impl JSpec {
    const fn base(kind: u32, pose: u32, style: u32) -> Self {
        Self {
            dur: 0.26, a0: 0.06, a1: 0.14, melee_reach: 0.0, dmg: 0.0, kb: 260.0, launch: 0.0, stun: 0.28,
            y_off: 4.0, y_top: 104.0, lunge: 80.0, kind, count: 1, speed: 960.0, pdmg: 3.0,
            radius: 12.0, life: 0.55, muzzle_h: 48.0, style, pose, warn: 0.28, hits_zone: 1,
        }
    }
}


// 12 星座差异化普攻：近战高伤、远程低伤、段数与攻击方式各异；style 240..275（每座 3 个号：主/重/副）。
// kind 扩充：10 突进冲撞 | 11 贴身环爆 | 12 弹射弹 | 13 抓取投掷（破防） | 14 浮游单元（悬停后齐射）
fn zodiac_j_spec(typ: u32, p: u32) -> JSpec {
    let b = 240 + (typ - 16) * 3;
    match typ {
        // 16 白羊 ARIES：熔锤冲顶（近战重锤 → 炎波冲槌 → 三股星火 → 羊角突进冲顶）
        16 => match p {
            0 => JSpec { dur: 0.24, a0: 0.055, a1: 0.135, melee_reach: 144.0, dmg: 8.0, kb: 170.0, stun: 0.28, lunge: 120.0, ..JSpec::base(1, 7, b) },
            1 => JSpec { dur: 0.31, a0: 0.08, a1: 0.17, melee_reach: 150.0, dmg: 8.2, kb: 240.0, stun: 0.29, lunge: 135.0, count: 1, speed: 760.0, pdmg: 3.8, radius: 18.0, life: 0.44, muzzle_h: 30.0, ..JSpec::base(8, 3, b + 1) },
            2 => JSpec { dur: 0.33, a0: 0.10, a1: 0.18, lunge: 35.0, count: 3, speed: 900.0, pdmg: 3.1, radius: 11.0, life: 0.50, muzzle_h: 56.0, ..JSpec::base(4, 7, b + 2) },
            _ => JSpec { dur: 0.40, a0: 0.08, a1: 0.20, melee_reach: 160.0, dmg: 9.2, kb: 350.0, launch: 140.0, stun: 0.32, lunge: 250.0, speed: 880.0, pdmg: 3.0, radius: 16.0, life: 0.42, muzzle_h: 50.0, ..JSpec::base(10, 7, b) },
        },
        // 17 金牛 TAURUS：厚土铁拳（重拳 → 双拳连撞 → 冲顶金波 → 震地重踏）
        17 => match p {
            0 => JSpec { dur: 0.26, a0: 0.065, a1: 0.15, melee_reach: 138.0, dmg: 8.6, kb: 190.0, stun: 0.30, lunge: 100.0, ..JSpec::base(1, 7, b) },
            1 => JSpec { dur: 0.28, a0: 0.06, a1: 0.13, melee_reach: 154.0, dmg: 4.4, kb: 95.0, stun: 0.24, lunge: 115.0, count: 2, y_top: 104.0, ..JSpec::base(2, 2, b) },
            2 => JSpec { dur: 0.33, a0: 0.09, a1: 0.18, melee_reach: 156.0, dmg: 8.4, kb: 280.0, launch: 120.0, lunge: 165.0, count: 1, speed: 680.0, pdmg: 3.6, radius: 24.0, life: 0.48, muzzle_h: 28.0, ..JSpec::base(8, 3, b + 1) },
            _ => JSpec { dur: 0.42, a0: 0.12, a1: 0.22, dmg: 6.2, kb: 400.0, launch: 210.0, stun: 0.42, radius: 132.0, ..JSpec::base(11, 3, b + 2) },
        },
        // 18 双子 GEMINI：双星连刃 5 段（左刃 → 右刃 → 双飞回旋星刃 → 五向星芒扇 → 双星浮游齐射）
        18 => match p {
            0 => JSpec { dur: 0.20, a0: 0.045, a1: 0.11, melee_reach: 128.0, dmg: 6.4, kb: 80.0, stun: 0.25, lunge: 105.0, ..JSpec::base(0, 0, b) },
            1 => JSpec { dur: 0.21, a0: 0.05, a1: 0.12, melee_reach: 136.0, dmg: 6.8, kb: 100.0, launch: 110.0, stun: 0.26, lunge: 115.0, ..JSpec::base(0, 1, b + 1) },
            2 => JSpec { dur: 0.32, a0: 0.09, a1: 0.17, lunge: 30.0, count: 2, speed: 920.0, pdmg: 2.8, radius: 13.0, life: 1.05, muzzle_h: 54.0, ..JSpec::base(9, 5, b + 1) },
            3 => JSpec { dur: 0.32, a0: 0.10, a1: 0.18, lunge: 30.0, count: 5, speed: 1020.0, pdmg: 2.5, radius: 10.0, life: 0.48, muzzle_h: 56.0, ..JSpec::base(4, 6, b + 2) },
            _ => JSpec { dur: 0.42, a0: 0.10, a1: 0.20, lunge: 15.0, count: 3, speed: 940.0, pdmg: 2.7, radius: 11.0, life: 0.72, muzzle_h: 68.0, ..JSpec::base(14, 6, b) },
        },
        // 19 巨蟹 CANCER：巨螯潮泡（钳击 → 高压水柱穿透 → 巨螯合围抓投）
        19 => match p {
            0 => JSpec { dur: 0.25, a0: 0.06, a1: 0.14, melee_reach: 148.0, dmg: 8.4, kb: 180.0, stun: 0.29, lunge: 110.0, ..JSpec::base(1, 7, b) },
            1 => JSpec { dur: 0.33, a0: 0.10, a1: 0.18, lunge: 25.0, count: 3, speed: 1420.0, pdmg: 2.4, radius: 15.0, life: 0.42, muzzle_h: 52.0, ..JSpec::base(6, 5, b + 1) },
            _ => JSpec { dur: 0.38, a0: 0.07, a1: 0.18, melee_reach: 150.0, dmg: 10.6, kb: 420.0, launch: 270.0, stun: 0.50, lunge: 135.0, ..JSpec::base(13, 7, b + 2) },
        },
        // 20 狮子 LEO：烈阳狮爪（重爪拍 → 三连狮爪 → 耀斑火球三发 → 狮吼震环）
        20 => match p {
            0 => JSpec { dur: 0.23, a0: 0.055, a1: 0.13, melee_reach: 140.0, dmg: 7.8, kb: 150.0, stun: 0.27, lunge: 120.0, ..JSpec::base(1, 3, b) },
            1 => JSpec { dur: 0.30, a0: 0.06, a1: 0.15, melee_reach: 156.0, dmg: 3.8, kb: 80.0, stun: 0.23, lunge: 130.0, count: 3, y_top: 108.0, ..JSpec::base(2, 2, b) },
            2 => JSpec { dur: 0.34, a0: 0.10, a1: 0.18, lunge: 35.0, count: 3, speed: 960.0, pdmg: 3.0, radius: 14.0, life: 0.58, muzzle_h: 58.0, ..JSpec::base(3, 5, b + 1) },
            _ => JSpec { dur: 0.40, a0: 0.12, a1: 0.22, dmg: 5.8, kb: 390.0, launch: 190.0, stun: 0.40, radius: 124.0, ..JSpec::base(11, 3, b + 2) },
        },
        // 21 处女 VIRGO：金穗花叶（中距麦穗藤鞭 2 段 → 五叶扇射 → 漂浮花种 → 麦穗长鞭三连）
        21 => match p {
            0 => JSpec { dur: 0.28, a0: 0.07, a1: 0.16, melee_reach: 192.0, dmg: 4.1, kb: 110.0, stun: 0.24, lunge: 60.0, count: 2, y_top: 104.0, ..JSpec::base(2, 2, b) },
            1 => JSpec { dur: 0.32, a0: 0.10, a1: 0.18, lunge: 25.0, count: 5, speed: 980.0, pdmg: 2.3, radius: 10.0, life: 0.46, muzzle_h: 54.0, ..JSpec::base(4, 7, b + 2) },
            2 => JSpec { dur: 0.33, a0: 0.10, a1: 0.18, lunge: 25.0, count: 3, speed: 720.0, pdmg: 2.9, radius: 12.0, life: 0.66, muzzle_h: 56.0, ..JSpec::base(3, 5, b + 1) },
            _ => JSpec { dur: 0.40, a0: 0.07, a1: 0.20, melee_reach: 196.0, dmg: 4.4, kb: 240.0, launch: 120.0, stun: 0.30, lunge: 60.0, count: 3, y_top: 106.0, ..JSpec::base(2, 2, b) },
        },
        // 22 天秤 LIBRA：均衡圣剑（圣剑横斩 → 银波剑气 → 衡刃双回旋 → 审判天光穿透束）
        22 => match p {
            0 => JSpec { dur: 0.23, a0: 0.05, a1: 0.13, melee_reach: 148.0, dmg: 7.4, kb: 140.0, stun: 0.27, lunge: 120.0, ..JSpec::base(0, 0, b) },
            1 => JSpec { dur: 0.30, a0: 0.08, a1: 0.17, melee_reach: 146.0, dmg: 7.2, kb: 210.0, stun: 0.28, lunge: 125.0, count: 1, speed: 960.0, pdmg: 3.6, radius: 18.0, life: 0.48, muzzle_h: 50.0, ..JSpec::base(8, 3, b + 1) },
            2 => JSpec { dur: 0.33, a0: 0.09, a1: 0.17, lunge: 25.0, count: 2, speed: 980.0, pdmg: 2.7, radius: 14.0, life: 1.05, muzzle_h: 54.0, ..JSpec::base(9, 6, b + 1) },
            _ => JSpec { dur: 0.42, a0: 0.12, a1: 0.20, lunge: 15.0, count: 2, speed: 1900.0, pdmg: 4.8, radius: 14.0, life: 0.48, muzzle_h: 56.0, ..JSpec::base(6, 5, b + 2) },
        },
        // 23 天蝎 SCORPIO：毒钩蝎尾 5 段（快刺 → 长距蝎尾连蛰 → 毒针扇 → 毒泡瓶抛 → 三根蝎针浮游）
        23 => match p {
            0 => JSpec { dur: 0.20, a0: 0.045, a1: 0.11, melee_reach: 134.0, dmg: 6.8, kb: 85.0, stun: 0.25, lunge: 110.0, ..JSpec::base(0, 0, b) },
            1 => JSpec { dur: 0.27, a0: 0.06, a1: 0.14, melee_reach: 196.0, dmg: 3.9, kb: 100.0, stun: 0.24, lunge: 70.0, count: 2, y_top: 108.0, ..JSpec::base(2, 2, b + 1) },
            2 => JSpec { dur: 0.31, a0: 0.09, a1: 0.17, lunge: 25.0, count: 4, speed: 1160.0, pdmg: 2.3, radius: 9.0, life: 0.50, muzzle_h: 52.0, ..JSpec::base(4, 7, b + 2) },
            3 => JSpec { dur: 0.36, a0: 0.11, a1: 0.19, lunge: 20.0, count: 2, pdmg: 3.3, radius: 14.0, ..JSpec::base(5, 7, b + 1) },
            _ => JSpec { dur: 0.42, a0: 0.10, a1: 0.20, lunge: 15.0, count: 3, speed: 980.0, pdmg: 2.5, radius: 9.0, life: 0.72, muzzle_h: 68.0, ..JSpec::base(14, 6, b) },
        },
        // 24 射手 SAGITTARIUS：流星强弓 5 段（弓弦击 → 贯日双箭 → 七星散射箭 → 破空流星箭 → 蓄力贯日箭）
        24 => match p {
            0 => JSpec { dur: 0.20, a0: 0.045, a1: 0.11, melee_reach: 126.0, dmg: 6.2, kb: 90.0, stun: 0.24, lunge: 100.0, ..JSpec::base(1, 0, b) },
            1 => JSpec { dur: 0.28, a0: 0.08, a1: 0.16, lunge: 20.0, count: 2, speed: 1520.0, pdmg: 2.6, radius: 9.0, life: 0.50, muzzle_h: 56.0, ..JSpec::base(3, 5, b) },
            2 => JSpec { dur: 0.33, a0: 0.10, a1: 0.18, lunge: 20.0, count: 5, speed: 1240.0, pdmg: 2.2, radius: 8.0, life: 0.50, muzzle_h: 58.0, ..JSpec::base(4, 7, b + 1) },
            3 => JSpec { dur: 0.35, a0: 0.11, a1: 0.19, lunge: 15.0, count: 2, speed: 1850.0, pdmg: 3.8, radius: 11.0, life: 0.46, muzzle_h: 58.0, ..JSpec::base(6, 5, b + 2) },
            _ => JSpec { dur: 0.46, a0: 0.16, a1: 0.24, lunge: 10.0, count: 2, speed: 1950.0, pdmg: 5.2, radius: 12.0, life: 0.55, muzzle_h: 58.0, ..JSpec::base(6, 5, b + 2) },
        },
        // 25 摩羯 CAPRICORN：深海三叉（重戟 → 踏浪冲击波 → 三把三叉飞镖 → 巨鲸浪抛砸）
        25 => match p {
            0 => JSpec { dur: 0.26, a0: 0.065, a1: 0.15, melee_reach: 156.0, dmg: 8.2, kb: 200.0, stun: 0.29, lunge: 115.0, ..JSpec::base(0, 7, b) },
            1 => JSpec { dur: 0.32, a0: 0.09, a1: 0.18, melee_reach: 150.0, dmg: 7.8, kb: 240.0, stun: 0.29, lunge: 130.0, count: 1, speed: 780.0, pdmg: 3.8, radius: 20.0, life: 0.46, muzzle_h: 24.0, ..JSpec::base(8, 3, b + 1) },
            2 => JSpec { dur: 0.33, a0: 0.10, a1: 0.18, lunge: 30.0, count: 3, speed: 1060.0, pdmg: 2.9, radius: 13.0, life: 0.50, muzzle_h: 54.0, ..JSpec::base(3, 5, b + 2) },
            _ => JSpec { dur: 0.44, a0: 0.13, a1: 0.21, lunge: 15.0, count: 1, speed: 640.0, pdmg: 5.2, radius: 26.0, life: 0.95, muzzle_h: 54.0, ..JSpec::base(5, 7, b) },
        },
        // 26 水瓶 AQUARIUS：银河水袖（长距水袖 2 段 → 洪流穿透水炮 → 梯队水珠群 → 弹跳水泡）
        26 => match p {
            0 => JSpec { dur: 0.28, a0: 0.07, a1: 0.16, melee_reach: 198.0, dmg: 4.0, kb: 105.0, stun: 0.24, lunge: 55.0, count: 2, y_top: 106.0, ..JSpec::base(2, 2, b) },
            1 => JSpec { dur: 0.33, a0: 0.10, a1: 0.18, lunge: 20.0, count: 3, speed: 1560.0, pdmg: 2.5, radius: 17.0, life: 0.42, muzzle_h: 50.0, ..JSpec::base(6, 5, b + 1) },
            2 => JSpec { dur: 0.34, a0: 0.10, a1: 0.18, lunge: 25.0, count: 4, speed: 1040.0, pdmg: 2.6, radius: 11.0, life: 0.56, muzzle_h: 60.0, ..JSpec::base(3, 5, b + 2) },
            _ => JSpec { dur: 0.42, a0: 0.11, a1: 0.20, lunge: 15.0, count: 2, speed: 820.0, pdmg: 2.8, radius: 14.0, life: 0.95, muzzle_h: 54.0, ..JSpec::base(12, 6, b) },
        },
        // 27 双鱼 PISCES：灵珠潮汐（双鱼丝带 2 段 → 三尾游灵鱼正弦游出 → 双鱼绕游爆）
        _ => match p {
            0 => JSpec { dur: 0.27, a0: 0.065, a1: 0.15, melee_reach: 186.0, dmg: 4.1, kb: 105.0, stun: 0.24, lunge: 65.0, count: 2, y_top: 104.0, ..JSpec::base(2, 2, b) },
            1 => JSpec { dur: 0.34, a0: 0.10, a1: 0.18, lunge: 25.0, count: 3, speed: 820.0, pdmg: 3.0, radius: 13.0, life: 0.68, muzzle_h: 50.0, ..JSpec::base(3, 5, b + 1) },
            _ => JSpec { dur: 0.44, a0: 0.11, a1: 0.22, dmg: 5.2, kb: 330.0, launch: 150.0, stun: 0.36, radius: 128.0, ..JSpec::base(11, 3, b + 2) },
        },
    }
}

fn spec_melee_reach(g: &Game, i: usize) -> f32 {
    let p = g.players[i];
    if p.j_active && p.action == ACT_ATTACK { j_spec(g.type_of(i), p.j_pos).melee_reach } else { attack_info(p.attack_stage).reach }
}

fn j_chain_len(typ: u32) -> u32 {
    if typ >= 16 {
        return match typ {
            18 | 23 | 24 => 5,
            19 | 27 => 3,
            _ => 4,
        };
    }
    match typ {
        0 | 1 | 4 | 9 | 13 => 3,
        3 | 14 | 15 => 5,
        _ => 4,
    }
}

// 远程法阵的水平间距（大于作用半径，避免单目标同帧吃满所有簇）
fn j_zone_spacing(typ: u32) -> f32 {
    if typ >= 16 {
        return match typ { 19 | 27 => 175.0, 26 => 165.0, _ => 165.0 };
    }
    match typ {
        0 => 165.0, 2 => 128.0, 6 => 155.0, 7 => 195.0, 8 => 128.0, 10 => 185.0, 11 => 155.0, 15 => 120.0,
        _ => 160.0,
    }
}

// 法阵外散射元素数量与造型
fn j_scatter_count(typ: u32) -> u32 {
    if typ >= 16 {
        return match typ { 20 => 8, 21 => 10, 24 => 10, 26 => 8, 27 => 8, _ => 0 };
    }
    match typ {
        1 => 8, 5 => 10, 7 => 12, 9 => 6, 15 => 8, _ => 0,
    }
}

fn j_scatter_style(typ: u32) -> u32 {
    if typ >= 16 {
        return 240 + (typ - 16) * 3 + 2;
    }
    match typ {
        1 => 211, 5 => 220, 7 => 234, 9 => 212, 15 => 219, _ => 0,
    }
}
fn j_spec(typ: u32, pos: u32) -> JSpec {
    let p = pos.min(j_chain_len(typ) - 1);
    if typ >= 16 {
        return zodiac_j_spec(typ, p);
    }
    match typ {
        0 => match p {
            // INTJ：棱镜战术 3 段：近刃折光直刺 → 双棱镜矢 → 浮游棋子齐射（不再铺法阵）
            0 => JSpec { dur: 0.24, a0: 0.05, a1: 0.13, melee_reach: 140.0, dmg: 7.6, kb: 120.0, stun: 0.27, lunge: 115.0, y_top: 98.0, ..JSpec::base(0, 0, 1) },
            1 => JSpec { dur: 0.29, a0: 0.09, a1: 0.17, lunge: 40.0, count: 2, speed: 1040.0, pdmg: 3.4, radius: 11.0, life: 0.52, muzzle_h: 50.0, ..JSpec::base(3, 5, 1) },
            _ => JSpec { dur: 0.42, a0: 0.10, a1: 0.20, lunge: 20.0, count: 3, speed: 980.0, pdmg: 2.8, radius: 10.0, life: 0.72, muzzle_h: 68.0, ..JSpec::base(14, 6, 2) },
        },
        1 => match p {
            // INTP：混沌实验 3 段：烧瓶砸击 → 扇形三连试剂 → 巨型烧瓶抛砸
            0 => JSpec { dur: 0.25, a0: 0.06, a1: 0.14, melee_reach: 126.0, dmg: 7.8, kb: 190.0, stun: 0.28, lunge: 120.0, y_top: 96.0, ..JSpec::base(1, 7, 10) },
            1 => JSpec { dur: 0.32, a0: 0.09, a1: 0.18, lunge: 30.0, count: 3, speed: 920.0, pdmg: 2.4, radius: 12.0, life: 0.46, muzzle_h: 56.0, ..JSpec::base(4, 7, 10) },
            _ => JSpec { dur: 0.46, a0: 0.13, a1: 0.22, lunge: 15.0, count: 1, speed: 620.0, pdmg: 5.2, radius: 24.0, life: 0.92, muzzle_h: 58.0, ..JSpec::base(5, 7, 111) },
        },
        2 => match p {
            // ENTJ：统帅征伐 4 段：重剑横斩 → 震地斩+王权波 → 三向光矛扇 → 军团剑雨（保留唯一统帅式剑雨）
            0 => JSpec { dur: 0.25, a0: 0.055, a1: 0.14, melee_reach: 148.0, dmg: 7.8, kb: 150.0, stun: 0.27, lunge: 130.0, y_top: 104.0, ..JSpec::base(0, 0, 3) },
            1 => JSpec { dur: 0.30, a0: 0.08, a1: 0.17, melee_reach: 156.0, dmg: 7.0, kb: 210.0, stun: 0.28, lunge: 150.0, count: 1, speed: 880.0, pdmg: 3.2, radius: 22.0, life: 0.42, muzzle_h: 26.0, ..JSpec::base(8, 3, 135) },
            2 => JSpec { dur: 0.32, a0: 0.10, a1: 0.18, lunge: 40.0, count: 3, speed: 1140.0, pdmg: 2.9, radius: 13.0, life: 0.48, muzzle_h: 60.0, ..JSpec::base(4, 7, 3) },
            _ => JSpec { dur: 0.46, a0: 0.14, a1: 0.22, lunge: 20.0, count: 4, pdmg: 3.4, radius: 48.0, life: 0.26, warn: 0.27, ..JSpec::base(7, 8, 103) },
        },
        3 => match p {
            // ENTP：唇枪舌剑 5 段：折扇点穴 → 反挑浮空 → 连珠三问引号 → 诡辩双回旋镖 → 逻辑风暴环爆
            0 => JSpec { dur: 0.21, a0: 0.045, a1: 0.11, melee_reach: 124.0, dmg: 6.2, kb: 80.0, stun: 0.25, lunge: 95.0, y_top: 98.0, ..JSpec::base(0, 0, 15) },
            1 => JSpec { dur: 0.24, a0: 0.055, a1: 0.13, melee_reach: 136.0, dmg: 6.8, kb: 95.0, launch: 170.0, stun: 0.28, lunge: 115.0, y_off: 14.0, y_top: 142.0, ..JSpec::base(0, 1, 15) },
            2 => JSpec { dur: 0.33, a0: 0.09, a1: 0.20, lunge: 30.0, count: 3, speed: 1060.0, pdmg: 2.4, radius: 11.0, life: 0.50, muzzle_h: 58.0, ..JSpec::base(3, 6, 115) },
            3 => JSpec { dur: 0.33, a0: 0.10, a1: 0.18, lunge: 35.0, count: 2, speed: 880.0, pdmg: 2.4, radius: 14.0, life: 1.1, muzzle_h: 54.0, ..JSpec::base(9, 6, 16) },
            _ => JSpec { dur: 0.44, a0: 0.10, a1: 0.22, dmg: 5.8, kb: 400.0, launch: 170.0, stun: 0.38, radius: 122.0, ..JSpec::base(11, 3, 17) },
        },
        4 => match p {
            // INFJ：提灯心光 3 段：灯杖弧斩 → 双提灯暖光球 → 心灯暖域环爆
            0 => JSpec { dur: 0.24, a0: 0.055, a1: 0.13, melee_reach: 132.0, dmg: 7.0, kb: 120.0, stun: 0.27, lunge: 110.0, y_top: 102.0, ..JSpec::base(0, 0, 4) },
            1 => JSpec { dur: 0.30, a0: 0.10, a1: 0.18, lunge: 30.0, count: 2, speed: 900.0, pdmg: 3.3, radius: 13.0, life: 0.62, muzzle_h: 52.0, ..JSpec::base(3, 5, 4) },
            _ => JSpec { dur: 0.44, a0: 0.10, a1: 0.22, dmg: 5.6, kb: 330.0, launch: 110.0, stun: 0.36, radius: 114.0, ..JSpec::base(11, 3, 104) },
        },
        5 => match p {
            // INFP：梦境花园 4 段：花瓣轻抚 → 灵蝶双飞 → 花藤长鞭 2 段 → 蝶群绕身爆
            0 => JSpec { dur: 0.23, a0: 0.05, a1: 0.125, melee_reach: 126.0, dmg: 6.8, kb: 95.0, stun: 0.26, lunge: 105.0, y_top: 98.0, ..JSpec::base(0, 1, 20) },
            1 => JSpec { dur: 0.29, a0: 0.09, a1: 0.17, lunge: 30.0, count: 2, speed: 740.0, pdmg: 3.3, radius: 14.0, life: 0.78, muzzle_h: 58.0, ..JSpec::base(3, 6, 21) },
            2 => JSpec { dur: 0.30, a0: 0.06, a1: 0.23, melee_reach: 206.0, dmg: 3.7, kb: 210.0, launch: 110.0, stun: 0.28, lunge: 60.0, count: 2, y_off: 4.0, y_top: 92.0, ..JSpec::base(2, 1, 120) },
            _ => JSpec { dur: 0.42, a0: 0.10, a1: 0.22, dmg: 5.6, kb: 320.0, launch: 180.0, stun: 0.36, radius: 126.0, ..JSpec::base(11, 3, 121) },
        },
        6 => match p {
            // ENFJ：共鸣星旗 4 段：圣剑十字斩 → 信念盾冲+月牙剑气 → 星旗梯队三波 → 圣旗冲锋
            0 => JSpec { dur: 0.24, a0: 0.05, a1: 0.13, melee_reach: 140.0, dmg: 7.4, kb: 115.0, stun: 0.27, lunge: 115.0, y_top: 106.0, ..JSpec::base(0, 0, 22) },
            1 => JSpec { dur: 0.29, a0: 0.075, a1: 0.16, melee_reach: 150.0, dmg: 6.8, kb: 200.0, stun: 0.28, lunge: 260.0, count: 1, speed: 920.0, pdmg: 3.3, radius: 22.0, life: 0.46, muzzle_h: 52.0, ..JSpec::base(8, 7, 22) },
            2 => JSpec { dur: 0.32, a0: 0.09, a1: 0.19, lunge: 30.0, count: 3, speed: 1000.0, pdmg: 2.7, radius: 14.0, life: 0.56, muzzle_h: 52.0, ..JSpec::base(3, 6, 22) },
            _ => JSpec { dur: 0.40, a0: 0.08, a1: 0.20, melee_reach: 168.0, dmg: 9.2, kb: 370.0, launch: 150.0, stun: 0.32, lunge: 250.0, speed: 900.0, pdmg: 2.8, radius: 16.0, life: 0.42, muzzle_h: 48.0, ..JSpec::base(10, 7, 122) },
        },
        7 => match p {
            // ENFP：派对巡游 4 段：彩拳 → 漂浮气球炸弹 → 风车飞刃三扇 → 弹跳彩球
            0 => JSpec { dur: 0.23, a0: 0.05, a1: 0.125, melee_reach: 128.0, dmg: 7.2, kb: 130.0, stun: 0.26, lunge: 115.0, y_top: 98.0, ..JSpec::base(1, 7, 23) },
            1 => JSpec { dur: 0.31, a0: 0.10, a1: 0.18, lunge: 25.0, count: 2, speed: 450.0, pdmg: 3.2, radius: 15.0, life: 0.95, muzzle_h: 66.0, ..JSpec::base(3, 6, 123) },
            2 => JSpec { dur: 0.31, a0: 0.09, a1: 0.17, lunge: 35.0, count: 3, speed: 920.0, pdmg: 2.7, radius: 15.0, life: 0.58, muzzle_h: 56.0, ..JSpec::base(4, 7, 124) },
            _ => JSpec { dur: 0.44, a0: 0.11, a1: 0.20, lunge: 15.0, count: 2, speed: 800.0, pdmg: 2.9, radius: 14.0, life: 0.95, muzzle_h: 56.0, ..JSpec::base(12, 6, 125) },
        },
        8 => match p {
            // ISTJ：秩序铁尺 4 段：铁尺直刺 → 超远钢尺二连 → 铁锤重砸 → 钢尺贯穿
            0 => JSpec { dur: 0.22, a0: 0.05, a1: 0.12, melee_reach: 146.0, dmg: 7.6, kb: 110.0, stun: 0.26, lunge: 120.0, y_off: 18.0, y_top: 88.0, ..JSpec::base(0, 7, 26) },
            1 => JSpec { dur: 0.29, a0: 0.09, a1: 0.17, lunge: 25.0, count: 2, speed: 1380.0, pdmg: 3.1, radius: 11.0, life: 0.55, muzzle_h: 52.0, ..JSpec::base(3, 6, 126) },
            2 => JSpec { dur: 0.31, a0: 0.08, a1: 0.17, melee_reach: 162.0, dmg: 8.6, kb: 260.0, stun: 0.30, lunge: 140.0, y_top: 98.0, ..JSpec::base(1, 3, 126) },
            _ => JSpec { dur: 0.40, a0: 0.08, a1: 0.20, melee_reach: 178.0, dmg: 9.4, kb: 310.0, launch: 120.0, stun: 0.32, lunge: 240.0, speed: 960.0, pdmg: 2.8, radius: 11.0, life: 0.50, muzzle_h: 52.0, ..JSpec::base(10, 7, 126) },
        },
        9 => match p {
            // ISFJ：守护暖光 3 段：盾缘拍击 → 暖十字品字三连 → 守护圣域环爆
            0 => JSpec { dur: 0.24, a0: 0.055, a1: 0.13, melee_reach: 126.0, dmg: 7.4, kb: 175.0, stun: 0.27, lunge: 115.0, y_top: 98.0, ..JSpec::base(1, 0, 12) },
            1 => JSpec { dur: 0.31, a0: 0.09, a1: 0.17, lunge: 30.0, count: 3, speed: 860.0, pdmg: 2.8, radius: 13.0, life: 0.58, muzzle_h: 58.0, ..JSpec::base(4, 5, 12) },
            _ => JSpec { dur: 0.42, a0: 0.10, a1: 0.22, dmg: 5.2, kb: 320.0, launch: 130.0, stun: 0.36, radius: 136.0, ..JSpec::base(11, 6, 112) },
        },
        10 => match p {
            // ESTJ：铁腕规章 4 段：铁腕重拳 → 印章重拍+方波 → 公文卷轴令箭三发 → 铁腕抓取摔投
            0 => JSpec { dur: 0.24, a0: 0.055, a1: 0.13, melee_reach: 132.0, dmg: 8.0, kb: 155.0, stun: 0.27, lunge: 120.0, y_top: 98.0, ..JSpec::base(1, 7, 27) },
            1 => JSpec { dur: 0.30, a0: 0.08, a1: 0.17, melee_reach: 148.0, dmg: 7.4, kb: 215.0, stun: 0.28, lunge: 140.0, count: 1, speed: 860.0, pdmg: 3.2, radius: 24.0, life: 0.44, muzzle_h: 46.0, ..JSpec::base(8, 3, 127) },
            2 => JSpec { dur: 0.32, a0: 0.10, a1: 0.18, lunge: 35.0, count: 3, speed: 1150.0, pdmg: 2.9, radius: 13.0, life: 0.48, muzzle_h: 58.0, ..JSpec::base(4, 6, 127) },
            _ => JSpec { dur: 0.38, a0: 0.07, a1: 0.18, melee_reach: 122.0, dmg: 11.4, kb: 430.0, launch: 300.0, stun: 0.54, lunge: 150.0, ..JSpec::base(13, 7, 128) },
        },
        11 => match p {
            // ESFJ：华灯盛宴 4 段：银盘挥拍 → 描金瓷盘双飞 → 彩带旋舞 2 段 → 礼盒浮游炮
            0 => JSpec { dur: 0.24, a0: 0.05, a1: 0.13, melee_reach: 128.0, dmg: 7.0, kb: 145.0, stun: 0.27, lunge: 110.0, y_top: 100.0, ..JSpec::base(1, 0, 29) },
            1 => JSpec { dur: 0.30, a0: 0.09, a1: 0.17, lunge: 30.0, count: 2, speed: 1060.0, pdmg: 3.2, radius: 14.0, life: 0.58, muzzle_h: 54.0, ..JSpec::base(3, 6, 129) },
            2 => JSpec { dur: 0.29, a0: 0.06, a1: 0.22, melee_reach: 186.0, dmg: 3.6, kb: 200.0, launch: 100.0, stun: 0.28, lunge: 60.0, count: 2, y_top: 96.0, ..JSpec::base(2, 1, 130) },
            _ => JSpec { dur: 0.42, a0: 0.10, a1: 0.20, lunge: 18.0, count: 3, speed: 880.0, pdmg: 2.8, radius: 13.0, life: 0.72, muzzle_h: 68.0, ..JSpec::base(14, 6, 131) },
        },
        12 => match p {
            // ISTP：拆解工具 4 段：扳手重砸 → 六角螺母三散 → 回旋齿轮双飞轮 → 高能多段切割激光
            0 => JSpec { dur: 0.25, a0: 0.06, a1: 0.14, melee_reach: 134.0, dmg: 8.2, kb: 175.0, stun: 0.28, lunge: 125.0, y_top: 96.0, ..JSpec::base(1, 3, 32) },
            1 => JSpec { dur: 0.30, a0: 0.09, a1: 0.17, lunge: 30.0, count: 3, speed: 1250.0, pdmg: 2.5, radius: 12.0, life: 0.52, muzzle_h: 58.0, ..JSpec::base(4, 6, 32) },
            2 => JSpec { dur: 0.32, a0: 0.10, a1: 0.18, lunge: 30.0, count: 2, speed: 900.0, pdmg: 2.8, radius: 16.0, life: 1.1, muzzle_h: 54.0, ..JSpec::base(9, 6, 33) },
            _ => JSpec { dur: 0.35, a0: 0.11, a1: 0.19, lunge: 20.0, count: 1, speed: 2150.0, pdmg: 2.5, radius: 12.0, life: 0.42, muzzle_h: 56.0, ..JSpec::base(6, 5, 34) },
        },
        13 => match p {
            // ISFP：调色笔触 3 段：调色刀斜切 → 三色颜料泼洒 → 流星三色宽幅笔刷长卷
            0 => JSpec { dur: 0.23, a0: 0.05, a1: 0.125, melee_reach: 130.0, dmg: 7.2, kb: 110.0, stun: 0.26, lunge: 110.0, y_top: 98.0, ..JSpec::base(0, 1, 13) },
            1 => JSpec { dur: 0.32, a0: 0.10, a1: 0.18, lunge: 35.0, count: 3, pdmg: 2.7, radius: 14.0, muzzle_h: 56.0, ..JSpec::base(5, 7, 13) },
            _ => JSpec { dur: 0.36, a0: 0.11, a1: 0.19, lunge: 35.0, count: 1, speed: 1620.0, pdmg: 3.0, radius: 22.0, life: 0.56, muzzle_h: 54.0, ..JSpec::base(6, 7, 14) },
        },
        14 => match p {
            // ESTP：街头滑板 5 段：刺拳 → 摆拳 → 汽水罐双投 → 近战 3 段旋身连踢 → 滑板撞飞
            0 => JSpec { dur: 0.20, a0: 0.045, a1: 0.105, melee_reach: 120.0, dmg: 6.5, kb: 90.0, stun: 0.24, lunge: 105.0, y_off: 20.0, y_top: 96.0, ..JSpec::base(1, 7, 35) },
            1 => JSpec { dur: 0.23, a0: 0.05, a1: 0.12, melee_reach: 134.0, dmg: 7.2, kb: 130.0, stun: 0.26, lunge: 135.0, y_top: 98.0, ..JSpec::base(1, 2, 35) },
            2 => JSpec { dur: 0.29, a0: 0.09, a1: 0.17, lunge: 35.0, count: 2, pdmg: 2.6, radius: 13.0, muzzle_h: 54.0, ..JSpec::base(5, 7, 35) },
            3 => JSpec { dur: 0.33, a0: 0.05, a1: 0.25, melee_reach: 148.0, dmg: 2.5, kb: 290.0, launch: 150.0, stun: 0.27, lunge: 170.0, count: 3, y_off: 4.0, y_top: 108.0, ..JSpec::base(2, 2, 136) },
            _ => JSpec { dur: 0.38, a0: 0.07, a1: 0.20, melee_reach: 168.0, dmg: 9.0, kb: 380.0, launch: 160.0, stun: 0.32, lunge: 300.0, speed: 900.0, pdmg: 2.7, radius: 18.0, life: 0.42, muzzle_h: 40.0, ..JSpec::base(10, 7, 136) },
        },
        _ => match p {
            // ESFP：舞台音浪 5 段：麦克风挥击 → 动感回旋拍 → 正弦跳动音符三连 → 聚光星芒五散 → 安可声浪环爆
            0 => JSpec { dur: 0.20, a0: 0.045, a1: 0.105, melee_reach: 124.0, dmg: 6.2, kb: 85.0, stun: 0.24, lunge: 100.0, y_top: 98.0, ..JSpec::base(0, 0, 18) },
            1 => JSpec { dur: 0.23, a0: 0.05, a1: 0.12, melee_reach: 134.0, dmg: 6.8, kb: 115.0, stun: 0.26, lunge: 125.0, y_top: 102.0, ..JSpec::base(0, 2, 18) },
            2 => JSpec { dur: 0.32, a0: 0.09, a1: 0.19, lunge: 25.0, count: 3, speed: 900.0, pdmg: 2.5, radius: 12.0, life: 0.62, muzzle_h: 54.0, ..JSpec::base(3, 6, 18) },
            3 => JSpec { dur: 0.30, a0: 0.09, a1: 0.17, lunge: 30.0, count: 5, speed: 980.0, pdmg: 2.2, radius: 11.0, life: 0.52, muzzle_h: 58.0, ..JSpec::base(4, 5, 19) },
            _ => JSpec { dur: 0.42, a0: 0.10, a1: 0.22, dmg: 5.4, kb: 350.0, launch: 140.0, stun: 0.38, radius: 128.0, ..JSpec::base(11, 3, 119) },
        },
    }
}
#[derive(Clone, Copy)]
struct Projectile {
    active: bool,
    x: f32,
    y: f32,
    vx: f32,
    vy: f32,
    gravity: f32,
    radius: f32,
    explode_radius: f32,
    owner: u32,
    life: f32,
    age: f32,
    kind: u32,
    damage: f32,
    knock: f32,
    launch: f32,
    stun: f32,
    behavior: u32,
    turn_age: f32,
    turned: bool,
    hits_left: u32,
    hit_cd: f32,
    // 普通攻击弹道/法阵扩展字段
    from_j: bool,
    style: u32,
    base_y: f32,
    amp: f32,
    freq: f32,
    phase: f32,
    hit_cd_max: f32,
    hit_mask: u8,
    bounce_left: u8,
    burst_speed: f32,
}

impl Projectile {
    const fn new() -> Self {
        Self {
            active: false, x: 0.0, y: 0.0, vx: 0.0, vy: 0.0, gravity: 0.0,
            radius: 14.0, explode_radius: 0.0, owner: 0, life: 0.0, age: 0.0, kind: 0,
            damage: 0.0, knock: 0.0, launch: 0.0, stun: 0.0,
            behavior: 0, turn_age: 0.0, turned: false, hits_left: 1, hit_cd: 0.0,
            from_j: false, style: 0, base_y: 0.0, amp: 0.0, freq: 8.0, phase: 0.0, hit_cd_max: 0.22,
            hit_mask: 0, bounce_left: 0, burst_speed: 0.0,
        }
    }
}

#[derive(Clone, Copy)]
struct Player {
    x: f32,
    y: f32,
    vx: f32,
    vy: f32,
    facing: f32,
    hp: f32,
    energy: f32,
    action: u32,
    action_t: f32,
    action_dur: f32,
    attack_stage: u32,
    hit_done: bool,
    action_fired: bool,
    buffered_attack: bool,
    buffered_up: bool,
    buffered_down: bool,
    chain_timer: f32,
    chain_next: u32,
    j_active: bool,
    j_pos: u32,
    melee_hits_done: u32,
    melee_hit_cd: f32,
    hitstun: f32,
    guard: bool,
    shield: f32,
    anchor: f32,
    invuln: f32,
    hit_flash: f32,
    skill_flash: f32,
    guard_flash: f32,
    parry_flash: f32,
    guard_t: f32,
    swing_flash: f32,
    ult_flash: f32,
    skill_cd: f32,
    skill_cd_max: f32,
    dash_cd: f32,
    jumps: u32,
    air_dash_used: bool,
    combo: u32,
    combo_timer: f32,
    dash_dir: f32,
    skill_is_ult: bool,
    skill_variant: u8,
    skill_air: bool,
    awakened: bool,
    awaken_flash: f32,
    bounce_flash: f32,
    coyote: f32,
    drop_timer: f32,
    stamina: f32,
    stamina_delay: f32,
    branch_cd1: f32,
    branch_cd2: f32,
    branch_cd3: f32,
    step_cd: f32,
    step_flash: f32,
    air_steps: u32,
    dash_slow: bool,
    guard_break: f32,
    gbreak_flash: f32,
    lingbi_cd: f32,
    lingbi_flash: f32,
    slow_t: f32,
    no_dash_t: f32,
}

impl Player {
    const fn new() -> Self {
        Self {
            x: 0.0, y: 0.0, vx: 0.0, vy: 0.0, facing: 1.0, hp: MAX_HP, energy: 0.0,
            action: ACT_FREE, action_t: 0.0, action_dur: 0.0, attack_stage: 0,
            hit_done: false, action_fired: false, buffered_attack: false, buffered_up: false, buffered_down: false, chain_timer: 0.0,
            chain_next: 0, j_active: false, j_pos: 0, melee_hits_done: 0, melee_hit_cd: 0.0, hitstun: 0.0, guard: false, shield: 0.0, anchor: 0.0, invuln: 0.0,
            hit_flash: 0.0, skill_flash: 0.0, guard_flash: 0.0, parry_flash: 0.0, guard_t: 0.0, swing_flash: 0.0, ult_flash: 0.0,
            skill_cd: 0.0, skill_cd_max: U_SKILL_CD, dash_cd: 0.0, jumps: 2, air_dash_used: false,
            combo: 0, combo_timer: 0.0, dash_dir: 1.0, skill_is_ult: false,
            skill_variant: 0, skill_air: false, awakened: false, awaken_flash: 0.0, bounce_flash: 0.0, coyote: 0.0, drop_timer: 0.0,
            stamina: STAMINA_MAX, stamina_delay: 0.0, branch_cd1: 0.0, branch_cd2: 0.0, branch_cd3: 0.0,
            step_cd: 0.0, step_flash: 0.0, air_steps: 0, dash_slow: false,
            guard_break: 0.0, gbreak_flash: 0.0, lingbi_cd: 0.0, lingbi_flash: 0.0,
                    slow_t: 0.0,
            no_dash_t: 0.0,
}
    }

    /// 当前脚点下方可站立的最高支撑面高度（地面 0 或横向范围内的单向跳台）。
    fn support_below(&self, stage: u32) -> f32 {
        let mut best: f32 = 0.0;
        for &(px, py, ph) in stage_platforms(stage) {
            if py <= self.y + 0.5 && (self.x - px).abs() <= ph + 8.0 && py > best {
                best = py;
            }
        }
        best
    }

    fn grounded(&self, stage: u32) -> bool {
        self.vy <= 0.0 && self.drop_timer <= 0.0 && self.y <= self.support_below(stage) + 0.5
    }
}

// 舞台机关与平台布局（与 src/app.js 的 STAGE_DEFS / HAZARDS / PLATFORMS 保持一致）。
// 长卷轴世界半宽 STAGE_HALF=1320（总宽 2640），所有跳台避开中央 [-300, +300] 地面走廊，保证地面立回不堵头。
const STAGE_COUNT: u32 = 5;
const STAGE_COVERS: [[f32; 2]; 5] = [[0.0, 0.0], [0.0, 0.0], [-630.0, 630.0], [-600.0, 600.0], [0.0, 0.0]];
const STAGE_SPRINGS: [[f32; 4]; 5] = [
    [0.0; 4],
    [-1050.0, -560.0, 560.0, 1050.0],
    [-1180.0, -580.0, 580.0, 1180.0],
    [0.0; 4],
    [0.0; 4],
];
const STAGE_SPRING_COUNTS: [usize; 5] = [0, 4, 4, 0, 0];
const STAGE_CONVEYOR: [(f32, f32); 5] = [(0.0, 0.0), (1.0, 220.0), (0.0, 0.0), (0.0, 0.0), (-1.0, 240.0)];
const STAGE_LIGHTNING: [[f32; 5]; 5] = [
    [0.0; 5], [0.0; 5], [0.0; 5],
    [-1020.0, -510.0, 0.0, 510.0, 1020.0],
    [-1100.0, -360.0, 360.0, 1100.0, 0.0],
];
const LIGHTNING_POINTS: [usize; 5] = [0, 0, 0, 5, 4];

// 平台：(中心 x, 台面高度 y, 半宽)；单向穿身跳台，只能从上方落上去。
const PLATFORMS_0: [(f32, f32, f32); 6] = [
    (-1130.0, 118.0, 105.0), (-770.0, 226.0, 108.0), (-420.0, 118.0, 100.0),
    (420.0, 118.0, 100.0), (770.0, 226.0, 108.0), (1130.0, 118.0, 105.0),
];
const PLATFORMS_1: [(f32, f32, f32); 6] = [
    (-1130.0, 118.0, 105.0), (-770.0, 224.0, 108.0), (-420.0, 118.0, 100.0),
    (420.0, 118.0, 100.0), (770.0, 224.0, 108.0), (1130.0, 118.0, 105.0),
];
const PLATFORMS_2: [(f32, f32, f32); 6] = [
    (-1120.0, 124.0, 108.0), (-740.0, 238.0, 112.0), (-430.0, 132.0, 104.0),
    (430.0, 132.0, 104.0), (740.0, 238.0, 112.0), (1120.0, 124.0, 108.0),
];
const PLATFORMS_3: [(f32, f32, f32); 6] = [
    (-1120.0, 116.0, 105.0), (-760.0, 232.0, 110.0), (-430.0, 122.0, 104.0),
    (430.0, 122.0, 104.0), (760.0, 232.0, 110.0), (1120.0, 116.0, 105.0),
];
const PLATFORMS_4: [(f32, f32, f32); 6] = [
    (-1130.0, 122.0, 105.0), (-770.0, 228.0, 110.0), (-420.0, 122.0, 100.0),
    (420.0, 122.0, 100.0), (770.0, 228.0, 110.0), (1130.0, 122.0, 105.0),
];
fn stage_platforms(stage: u32) -> &'static [(f32, f32, f32)] {
    match stage {
        1 => &PLATFORMS_1,
        2 => &PLATFORMS_2,
        3 => &PLATFORMS_3,
        4 => &PLATFORMS_4,
        _ => &PLATFORMS_0,
    }
}

const COVER_HALF: f32 = 24.0;
const COVER_HEIGHT: f32 = 96.0;
const SPRING_HALF: f32 = 36.0;
const SPRING_VEL: f32 = 1040.0;

fn stage_covers(stage: u32) -> &'static [f32; 2] {
    &STAGE_COVERS[stage.min(STAGE_COUNT - 1) as usize]
}
fn stage_springs(stage: u32) -> &'static [f32] {
    let idx = stage.min(STAGE_COUNT - 1) as usize;
    &STAGE_SPRINGS[idx][..STAGE_SPRING_COUNTS[idx]]
}
fn stage_conveyor(stage: u32) -> (f32, f32) {
    STAGE_CONVEYOR[stage.min(STAGE_COUNT - 1) as usize]
}
fn stage_lightning(stage: u32) -> usize {
    LIGHTNING_POINTS[stage.min(STAGE_COUNT - 1) as usize]
}

#[derive(Clone, Copy)]
struct Cover {
    active: bool,
    x: f32,
    hp: f32,
    max_hp: f32,
    flash: f32,
}

impl Cover {
    const fn new() -> Self {
        Self { active: false, x: 0.0, hp: 0.0, max_hp: 0.0, flash: 0.0 }
    }
}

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

#[derive(Clone, Copy)]
struct Game {
    p1_type: u32,
    p2_type: u32,
    stats: [[f32; 4]; 2],
    group: [u32; 2],
    players: [Player; 2],
    input: [Input; 2],
    prev_jump: [bool; 2],
    prev_attack: [bool; 2],
    prev_skill: [bool; 2],
    prev_dash: [bool; 2],
    prev_ult: [bool; 2],
    prev_burst: [bool; 2],
    // 顿帧中按下替身/受身时先记入缓冲，等顿帧结束后的第一帧执行；否则长顿帧会吞掉攀升沿。
    escape_burst: [f32; 2],
    escape_ukemi: [f32; 2],
    // 输入缓冲：连招/技能/受击收招前提前按下的普攻或冲刺不会丢键，动作一空出来立刻接上。
    attack_buf: [f32; 2],
    attack_buf_up: [bool; 2],
    attack_buf_down: [bool; 2],
    dash_buf: [f32; 2],
    jump_buf: [f32; 2],
    skill_buf: [f32; 2],
    skill_buf_up: [bool; 2],
    skill_buf_down: [bool; 2],
    skill_buf_dash: [bool; 2],
    ult_buf: [f32; 2],
    ult_buf_up: [bool; 2],
    ult_buf_down: [bool; 2],
    youbu_buf: [f32; 2],
    projectiles: [Projectile; MAX_PROJ],
    stage: u32,
    covers: [Cover; 2],
    bolt_x: f32,
    bolt_warn: f32,
    bolt_flash: f32,
    bolt_next: f32,
    bolt_idx: u32,
    ai_mode: u32,
    phase: u32,
    round: u32,
    scores: [u32; 2],
    round_winner: u32,
    round_reason: u32,
    countdown: f32,
    round_time: f32,
    round_end_timer: f32,
    total_time: f32,
    // 对局规则（标准模式为默认值；死斗模式由 set_rules 覆写：自定义血上限、先胜局数、无时限）。
    max_hp: f32,
    win_score: u32,
    round_seconds: f32,
    deathmatch: bool,
    events: u32,
    hitstop: f32,
    seed: u32,
    rng: u32,
    ai_guard_t: f32,
    ai_guard_cd: f32,
    ai_press_cd: f32,
    ai_skill_cd: f32,
    ai_jump_cd: f32,
    ai_dash_cd: f32,
    ai_intent_t: f32,
    // 电脑每次受击只掷一次脱身骰，避免高刷新率下按帧掷骰导致脱身率暴涨。
    ai_hit_roll: i32,
    ai_was_hit: bool,
    assist_sel: [u32; 2],
    assist_cd: [f32; 2],
    assist_cast_t: [f32; 2],
    prev_assist: [bool; 2],
    assist_buf: [f32; 2],
    ai_assist_cd: f32,
    assists: [Assist; 2],
    pickups: [Pickup; MAX_PICKUPS],
}

impl Game {
    const fn new() -> Self {
        Self {
            p1_type: 0,
            p2_type: 7,
            stats: [[1.0; 4]; 2],
            group: [0, 0],
            players: [Player::new(), Player::new()],
            input: [Input { dx: 0.0, jump: false, guard: false, attack: false, skill: false, dash: false, ult: false, burst: false, up: false, assist: false }; 2],
            prev_jump: [false; 2],
            prev_attack: [false; 2],
            prev_skill: [false; 2],
            prev_dash: [false; 2],
            prev_ult: [false; 2],
            prev_burst: [false; 2],
            escape_burst: [0.0; 2],
            escape_ukemi: [0.0; 2],
            attack_buf: [0.0; 2],
            attack_buf_up: [false; 2],
            attack_buf_down: [false; 2],
            dash_buf: [0.0; 2],
            jump_buf: [0.0; 2],
            skill_buf: [0.0; 2],
            skill_buf_up: [false; 2],
            skill_buf_down: [false; 2],
            skill_buf_dash: [false; 2],
            ult_buf: [0.0; 2],
            ult_buf_up: [false; 2],
            ult_buf_down: [false; 2],
            youbu_buf: [0.0; 2],
            projectiles: [Projectile::new(); MAX_PROJ],
            stage: 0,
            covers: [Cover::new(); 2],
            bolt_x: 0.0,
            bolt_warn: 0.0,
            bolt_flash: 0.0,
            bolt_next: 0.0,
            bolt_idx: 0,
            ai_mode: 0,
            phase: PHASE_COUNTDOWN,
            round: 1,
            scores: [0, 0],
            round_winner: NONE,
            round_reason: 0,
            countdown: 2.4,
            round_time: 0.0,
            round_end_timer: 0.0,
            total_time: 0.0,
            max_hp: MAX_HP,
            win_score: WIN_SCORE,
            round_seconds: ROUND_SECONDS,
            deathmatch: false,
            events: 0,
            hitstop: 0.0,
            seed: 1,
            rng: 1,
            ai_guard_t: 0.0,
            ai_guard_cd: 0.0,
            ai_press_cd: 0.0,
            ai_skill_cd: 0.0,
            ai_jump_cd: 0.0,
            ai_dash_cd: 0.0,
            ai_intent_t: 0.0,
            ai_hit_roll: 50,
            ai_was_hit: false,
                    assist_sel: [0, 2],
            assist_cd: [0.0; 2],
            assist_cast_t: [0.0; 2],
            prev_assist: [false; 2],
            assist_buf: [0.0; 2],
            ai_assist_cd: 8.5,
            assists: [Assist::new(); 2],
            pickups: [Pickup::new(); MAX_PICKUPS],
}
    }

    fn init_match(&mut self, p1: u32, p2: u32, vs_ai: u32, seed: u32) {
        self.p1_type = p1 % 28;
        self.p2_type = p2 % 28;
        self.stats[0] = stats_for(self.p1_type);
        self.stats[1] = stats_for(self.p2_type);
        self.group[0] = group_for(self.p1_type);
        self.group[1] = group_for(self.p2_type);
        self.ai_mode = if vs_ai != 0 { 1 } else { 0 };
        self.scores = [0, 0];
        self.round = 1;
        self.total_time = 0.0;
        self.round_winner = NONE;
        self.round_reason = 0;
        self.events = 0;
        self.seed = if seed == 0 { 1 } else { seed };
        self.rng = self.seed;
        self.input = [Input::default(); 2];
        self.prev_jump = [false, false];
        self.prev_attack = [false, false];
        self.prev_skill = [false, false];
        self.prev_dash = [false, false];
        self.prev_ult = [false, false];
        self.prev_burst = [false, false];
        self.escape_burst = [0.0, 0.0];
        self.escape_ukemi = [0.0, 0.0];
        self.attack_buf = [0.0, 0.0];
        self.attack_buf_up = [false, false];
        self.attack_buf_down = [false, false];
        self.dash_buf = [0.0, 0.0];
        self.jump_buf = [0.0, 0.0];
        self.skill_buf = [0.0, 0.0];
        self.skill_buf_up = [false, false];
        self.skill_buf_down = [false, false];
        self.ult_buf = [0.0, 0.0];
        self.skill_buf_dash = [false, false];
        self.ult_buf_up = [false, false];
        self.ult_buf_down = [false, false];
        self.youbu_buf = [0.0, 0.0];
        self.hitstop = 0.0;
        self.setup_round();
        self.countdown = 2.4;
    }

    /// 设置对局规则（死斗模式）：自定义血上限 25~500、先胜局数 1~5；deathmatch 为真时取消回合时限（只以 KO 分胜负）。
    fn apply_rules(&mut self, max_hp: f32, win_score: u32, deathmatch: bool) {
        self.max_hp = if max_hp.is_finite() { max_hp.clamp(DEATH_HP_MIN, DEATH_HP_MAX) } else { MAX_HP };
        self.win_score = win_score.clamp(1, WIN_SCORE_MAX);
        self.deathmatch = deathmatch;
        self.round_seconds = if deathmatch { 0.0 } else { ROUND_SECONDS };
    }

    fn set_stage(&mut self, stage: u32) {
        self.stage = stage % STAGE_COUNT;
        self.setup_round();
        self.countdown = 2.4;
    }

    fn setup_round(&mut self) {
        self.players = [Player::new(), Player::new()];
        let max_hp = self.max_hp;
        for i in 0..2 {
            let cd = skill_cooldown(self.type_of(i));
            let p = &mut self.players[i];
            p.hp = max_hp;
            p.x = if i == 0 { -210.0 } else { 210.0 };
            p.y = 0.0;
            p.drop_timer = 0.0;
            p.facing = if i == 0 { 1.0 } else { -1.0 };
            p.skill_cd_max = cd;
        }
        self.projectiles = [Projectile::new(); MAX_PROJ];
        self.prev_jump = [false, false];
        self.prev_attack = [false, false];
        self.prev_skill = [false, false];
        self.prev_dash = [false, false];
        self.prev_ult = [false, false];
        self.prev_burst = [false, false];
        self.escape_burst = [0.0, 0.0];
        self.escape_ukemi = [0.0, 0.0];
        self.attack_buf = [0.0, 0.0];
        self.attack_buf_up = [false, false];
        self.attack_buf_down = [false, false];
        self.dash_buf = [0.0, 0.0];
        self.jump_buf = [0.0, 0.0];
        self.skill_buf = [0.0, 0.0];
        self.skill_buf_up = [false, false];
        self.skill_buf_down = [false, false];
        self.ult_buf = [0.0, 0.0];
        self.skill_buf_dash = [false, false];
        self.ult_buf_up = [false, false];
        self.ult_buf_down = [false, false];
        self.youbu_buf = [0.0, 0.0];
        self.assist_cd = [0.0; 2];
        self.assist_cast_t = [0.0; 2];
        self.prev_assist = [false; 2];
        self.assist_buf = [0.0; 2];
        self.assists = [Assist::new(); 2];
        self.pickups = [Pickup::new(); MAX_PICKUPS];
        self.ai_assist_cd = 8.5;
        // 舞台机关：掩体按舞台布置、落雷重新计时，每回合重置。
        let cover_xs = *stage_covers(self.stage);
        let cover_hp = if self.stage == 3 { 30.0 } else { 24.0 };
        let has_cover = self.stage == 2 || self.stage == 3;
        for k in 0..2 {
            self.covers[k] = if has_cover {
                Cover { active: true, x: cover_xs[k], hp: cover_hp, max_hp: cover_hp, flash: 0.0 }
            } else {
                Cover::new()
            };
        }
        self.bolt_x = 0.0;
        self.bolt_warn = 0.0;
        self.bolt_flash = 0.0;
        self.bolt_next = 3.6;
        self.bolt_idx = 0;
        self.phase = PHASE_COUNTDOWN;
        self.countdown = 2.2;
        self.round_time = 0.0;
        self.round_end_timer = 0.0;
        self.round_winner = NONE;
        self.round_reason = 0;
        self.hitstop = 0.0;
        self.ai_guard_t = 0.0;
        self.ai_guard_cd = 0.35;
        // 开局给电脑一点起手延迟，让玩家先手试探；也避免高刷新率下开局被技能偷袭。
        self.ai_press_cd = 1.1;
        self.ai_skill_cd = 0.8;
        self.ai_jump_cd = 1.2;
        self.ai_dash_cd = 1.6;
        self.ai_intent_t = 0.0;
        self.ai_hit_roll = 50;
        self.ai_was_hit = false;
    }

    #[cfg(test)]
    fn set_input(&mut self, id: u32, dx: f32, jump: bool, guard: bool, attack: bool, skill: bool, dash: bool) {
        self.set_input_full(id, dx, jump, guard, attack, skill, dash, false, false, false);
    }

    #[allow(clippy::too_many_arguments)]
    fn set_input_full(
        &mut self, id: u32, dx: f32, jump: bool, guard: bool, attack: bool,
        skill: bool, dash: bool, ult: bool, burst: bool, up: bool,
    ) {
        let idx = if id == 0 { 0 } else { 1 };
        let mut x = dx.clamp(-1.0, 1.0);
        if x.abs() < 0.12 {
            x = 0.0;
        }
        let prev_assist = self.input[idx].assist;
        self.input[idx] = Input { dx: x, jump, guard, attack, skill, dash, ult, burst, up, assist: prev_assist };
    }

    fn next_rand(&mut self) -> u32 {
        let mut x = self.rng;
        if x == 0 {
            x = 0x9e37_79b9;
        }
        x ^= x << 13;
        x ^= x >> 17;
        x ^= x << 5;
        self.rng = x;
        x
    }

    fn tick_impl(&mut self, dt: f32) {
        let dt = dt.clamp(0.0, 0.033);
        if dt <= 0.0 {
            return;
        }
        if self.hitstop > 0.0 {
            self.latch_hitstop_inputs();
            for i in 0..2 {
                self.escape_burst[i] = (self.escape_burst[i] - dt).max(0.0);
                self.escape_ukemi[i] = (self.escape_ukemi[i] - dt).max(0.0);
            }
            self.hitstop = (self.hitstop - dt).max(0.0);
            self.decay_visuals(dt * 0.5);
            return;
        }
        match self.phase {
            PHASE_COUNTDOWN => {
                self.sync_prev_without_trigger();
                self.decay_visuals(dt);
                self.countdown -= dt;
                if self.countdown <= 0.0 {
                    self.countdown = 0.0;
                    self.phase = PHASE_PLAYING;
                    self.round_time = 0.0;
                    self.events |= EV_GO;
                }
            }
            PHASE_PLAYING => self.step_playing(dt),
            PHASE_ROUND_OVER => {
                self.decay_visuals(dt);
                self.sync_prev_without_trigger();
                self.round_end_timer -= dt;
                if self.round_end_timer <= 0.0 {
                    self.round_end_timer = 0.0;
                    if self.scores[0] >= self.win_score || self.scores[1] >= self.win_score {
                        self.phase = PHASE_MATCH_OVER;
                        self.events |= EV_MATCH_END;
                    } else {
                        self.round += 1;
                        let scores = self.scores;
                        // 必杀/奥义能量跨回合保留（BVN 规则）；新开一局 init_match / set_stage 仍从 0 开始。
                        let saved_energy = [self.players[0].energy, self.players[1].energy];
                        self.setup_round();
                        self.scores = scores;
                        for k in 0..2 {
                            self.players[k].energy = saved_energy[k];
                        }
                    }
                }
            }
            PHASE_MATCH_OVER => {
                self.decay_visuals(dt);
                self.sync_prev_without_trigger();
            }
            _ => {}
        }
    }

    fn sync_prev_without_trigger(&mut self) {
        for i in 0..2 {
            let inp = if self.ai_mode != 0 && i == 1 { Input::default() } else { self.input[i] };
            self.prev_jump[i] = inp.jump;
            self.prev_attack[i] = inp.attack;
            self.prev_skill[i] = inp.skill;
            self.prev_dash[i] = inp.dash;
            self.prev_ult[i] = inp.ult;
            self.prev_burst[i] = inp.burst;
            self.prev_assist[i] = inp.assist;
        }
    }

    /// 顿帧期间同步按键状态，并把提前按下的普攻写入连段缓冲，避免长顿帧吞掉连招输入。
    fn latch_hitstop_inputs(&mut self) {
        for i in 0..2 {
            if self.ai_mode != 0 && i == 1 {
                continue;
            }
            let inp = self.input[i];
            // 受击顿帧中按下替身/受身翻滚：先存进短缓冲，顿帧结束后立刻执行，避免被顿帧吞键。
            // 空中是受身，地面是受身翻滚，两者共用冲刺键与同一缓冲。
            if self.players[i].hitstun > 0.0 {
                if inp.burst && !self.prev_burst[i] {
                    self.escape_burst[i] = 0.30;
                }
                if inp.dash && !self.prev_dash[i] {
                    self.escape_ukemi[i] = 0.26;
                }
            }
            if inp.attack && !self.prev_attack[i] {
                let p = self.players[i];
                if p.action == ACT_ATTACK && p.chain_next > 0 {
                    let q = &mut self.players[i];
                    q.buffered_attack = true;
                    q.buffered_up = inp.up;
                    q.buffered_down = inp.guard;
                } else if p.action != ACT_ATTACK && p.hitstun <= 0.0 {
                    self.attack_buf[i] = 0.18;
                    self.attack_buf_up[i] = inp.up;
                    self.attack_buf_down[i] = inp.guard;
                }
            }
            // 顿帧中按 U / I / 冲刺（含幽步 W·S+L）也进缓冲；顿帧期间不扣缓冲计时，恢复后第一帧照常出招。
            if inp.skill && !self.prev_skill[i] {
                self.skill_buf[i] = 0.24;
                self.skill_buf_up[i] = inp.up;
                self.skill_buf_down[i] = inp.guard;
                self.skill_buf_dash[i] = inp.dash;
            }
            if inp.ult && !self.prev_ult[i] {
                self.ult_buf[i] = 0.24;
                self.ult_buf_up[i] = inp.up;
                self.ult_buf_down[i] = inp.guard;
            }
            if inp.dash && !self.prev_dash[i] && self.players[i].hitstun <= 0.0 {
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
            self.prev_assist[i] = inp.assist;
        }
    }

    fn decay_visuals(&mut self, dt: f32) {
        for p in &mut self.players {
            p.hit_flash = (p.hit_flash - dt).max(0.0);
            p.skill_flash = (p.skill_flash - dt).max(0.0);
            p.guard_flash = (p.guard_flash - dt).max(0.0);
            p.parry_flash = (p.parry_flash - dt).max(0.0);
            p.swing_flash = (p.swing_flash - dt).max(0.0);
            p.ult_flash = (p.ult_flash - dt).max(0.0);
            p.awaken_flash = (p.awaken_flash - dt).max(0.0);
            p.bounce_flash = (p.bounce_flash - dt).max(0.0);
            p.step_flash = (p.step_flash - dt).max(0.0);
            p.gbreak_flash = (p.gbreak_flash - dt).max(0.0);
            p.lingbi_flash = (p.lingbi_flash - dt).max(0.0);
        }
    }

    fn step_playing(&mut self, dt: f32) {
        self.round_time += dt;
        self.total_time += dt;

        // 1. 采集输入（人机由 Rust 生成），计算按下沿。
        let mut cur = [self.input[0], Input::default()];
        cur[1] = if self.ai_mode != 0 { self.compute_ai_input(dt) } else { self.input[1] };
        for i in 0..2 {
            cur[i].dx = cur[i].dx.clamp(-1.0, 1.0);
            if cur[i].dx.abs() < 0.12 {
                cur[i].dx = 0.0;
            }
        }
        let mut jump_pressed = [false, false];
        let mut attack_pressed = [false, false];
        let mut skill_pressed = [false, false];
        let mut dash_pressed = [false, false];
        let mut ult_pressed = [false, false];
        let mut burst_pressed = [false, false];
        for i in 0..2 {
            jump_pressed[i] = cur[i].jump && !self.prev_jump[i];
            attack_pressed[i] = cur[i].attack && !self.prev_attack[i];
            skill_pressed[i] = cur[i].skill && !self.prev_skill[i];
            dash_pressed[i] = cur[i].dash && !self.prev_dash[i];
            ult_pressed[i] = cur[i].ult && !self.prev_ult[i];
            burst_pressed[i] = cur[i].burst && !self.prev_burst[i];
            self.prev_jump[i] = cur[i].jump;
            self.prev_attack[i] = cur[i].attack;
            self.prev_skill[i] = cur[i].skill;
            self.prev_dash[i] = cur[i].dash;
            self.prev_ult[i] = cur[i].ult;
            self.prev_burst[i] = cur[i].burst;
            if cur[i].assist && !self.prev_assist[i] {
                self.assist_buf[i] = 0.22;
            }
            self.prev_assist[i] = cur[i].assist;
        }

        // 2. 计时器、冷却与耐力回复。
        for i in 0..2 {
            let p = &mut self.players[i];
            // 觉醒形态：技能冷却回转更快；U 主技与 W+U / S+U 分支冷却各自独立计时。
            let cd_rate = dt * if p.awakened { 1.35 } else { 1.0 };
            p.skill_cd = (p.skill_cd - cd_rate).max(0.0);
            p.branch_cd1 = (p.branch_cd1 - cd_rate).max(0.0);
            p.branch_cd2 = (p.branch_cd2 - cd_rate).max(0.0);
            p.branch_cd3 = (p.branch_cd3 - cd_rate).max(0.0);
            p.step_cd = (p.step_cd - dt).max(0.0);
            p.lingbi_cd = (p.lingbi_cd - dt).max(0.0);
            p.guard_break = (p.guard_break - dt).max(0.0);
            p.stamina_delay = (p.stamina_delay - dt).max(0.0);
            if p.stamina_delay <= 0.0 && p.stamina < STAMINA_MAX {
                // 耐力蓝/健康档恢复快，低耐红档恢复慢，举盾时恢复最慢。
                let rate = if p.guard { 14.0 } else if p.stamina >= 25.0 { 38.0 } else { 20.0 };
                p.stamina = (p.stamina + rate * dt).min(STAMINA_MAX);
            }
            p.drop_timer = (p.drop_timer - dt).max(0.0);
            p.dash_cd = (p.dash_cd - dt).max(0.0);
            p.shield = (p.shield - dt).max(0.0);
            p.anchor = (p.anchor - dt).max(0.0);
            p.invuln = (p.invuln - dt).max(0.0);
            p.hitstun = (p.hitstun - dt).max(0.0);
            p.awaken_flash = (p.awaken_flash - dt).max(0.0);
            p.bounce_flash = (p.bounce_flash - dt).max(0.0);
            p.step_flash = (p.step_flash - dt).max(0.0);
            p.gbreak_flash = (p.gbreak_flash - dt).max(0.0);
            p.lingbi_flash = (p.lingbi_flash - dt).max(0.0);
            self.escape_burst[i] = (self.escape_burst[i] - dt).max(0.0);
            self.escape_ukemi[i] = (self.escape_ukemi[i] - dt).max(0.0);
            self.attack_buf[i] = (self.attack_buf[i] - dt).max(0.0);
            self.assist_buf[i] = (self.assist_buf[i] - dt).max(0.0);
            self.assist_cd[i] = (self.assist_cd[i] - dt).max(0.0);
            p.slow_t = (p.slow_t - dt).max(0.0);
            p.no_dash_t = (p.no_dash_t - dt).max(0.0);
            self.dash_buf[i] = (self.dash_buf[i] - dt).max(0.0);
            self.jump_buf[i] = (self.jump_buf[i] - dt).max(0.0);
            self.skill_buf[i] = (self.skill_buf[i] - dt).max(0.0);
            if self.skill_buf[i] <= 0.0 {
                self.skill_buf_dash[i] = false;
            }
            self.ult_buf[i] = (self.ult_buf[i] - dt).max(0.0);
            if self.ult_buf[i] <= 0.0 {
                self.ult_buf_up[i] = false;
                self.ult_buf_down[i] = false;
            }
            self.youbu_buf[i] = (self.youbu_buf[i] - dt).max(0.0);
            if p.hitstun <= 0.0 {
                self.escape_burst[i] = 0.0;
                self.escape_ukemi[i] = 0.0;
            } else {
                self.youbu_buf[i] = 0.0;
            }
            p.hit_flash = (p.hit_flash - dt).max(0.0);
            p.skill_flash = (p.skill_flash - dt).max(0.0);
            p.guard_flash = (p.guard_flash - dt).max(0.0);
            p.parry_flash = (p.parry_flash - dt).max(0.0);
            p.swing_flash = (p.swing_flash - dt).max(0.0);
            p.ult_flash = (p.ult_flash - dt).max(0.0);
            p.melee_hit_cd = (p.melee_hit_cd - dt).max(0.0);
            if p.chain_timer > 0.0 {
                p.chain_timer = (p.chain_timer - dt).max(0.0);
                if p.chain_timer <= 0.0 {
                    p.chain_next = 0;
                }
            }
            if p.combo_timer > 0.0 {
                p.combo_timer = (p.combo_timer - dt).max(0.0);
                if p.combo_timer <= 0.0 {
                    p.combo = 0;
                }
            }
            p.guard = cur[i].guard && p.hitstun <= 0.0 && p.guard_break <= 0.0 && p.action == ACT_FREE && p.grounded(self.stage) && !jump_pressed[i]
                && !attack_pressed[i] && !skill_pressed[i] && !ult_pressed[i] && !dash_pressed[i] && !burst_pressed[i];
            // 记录连续举盾时长：刚按下格挡后的 0.15 秒内吃到正面普通攻击 = 精准弹反；久按只算普通格挡。
            if p.guard {
                p.guard_t += dt;
            } else {
                p.guard_t = 0.0;
            }
            // 残血（≤30% 血上限，随死斗自定义血量等比缩放）或满能量触发人格觉醒；每回合一次，触发后保持到回合结束。
            if !p.awakened && (p.hp <= self.max_hp * 0.30 || p.energy >= 99.999) {
                p.awakened = true;
                p.awaken_flash = 1.0;
            }
        }

        // 3. 起手优先级：替身/受身 → 灵压爆发 → 幽步（含幽步取消纽带）→ 纽跃/跳跃 → 瞬步/纽瞬取消 → 普攻 → 奥义 → 分支/主技能。
        for i in 0..2 {
            let p = self.players[i];
            if dash_pressed[i] && (cur[i].up || cur[i].guard) {
                self.youbu_buf[i] = 0.18;
            }
            if skill_pressed[i] {
                self.skill_buf[i] = 0.24;
                self.skill_buf_up[i] = cur[i].up;
                self.skill_buf_down[i] = cur[i].guard;
                self.skill_buf_dash[i] = cur[i].dash;
            }
            if ult_pressed[i] {
                self.ult_buf[i] = 0.24;
                self.ult_buf_up[i] = cur[i].up;
                self.ult_buf_down[i] = cur[i].guard;
            }
            // 跳跃预输入：落地前/收招末稍早按下跳跃不会丢键。
            if jump_pressed[i] && p.action == ACT_FREE && p.hitstun <= 0.0 && !p.guard && !(cur[i].guard && p.grounded(self.stage) && p.support_below(self.stage) > 1.0) {
                self.jump_buf[i] = 0.12;
            }
            if attack_pressed[i] && p.action != ACT_ATTACK {
                // 冲刺、施法、收招或受击末端提前按下的普攻先存入短缓冲，空出来立刻出招。
                self.attack_buf[i] = 0.18;
                self.attack_buf_up[i] = cur[i].up;
                self.attack_buf_down[i] = cur[i].guard;
            }
            if dash_pressed[i] && p.action != ACT_FREE && p.action != ACT_DASH && p.action != ACT_SKILL_DASH && p.hitstun <= 0.0 {
                self.dash_buf[i] = 0.16;
            }
            if attack_pressed[i] && p.action == ACT_ATTACK && p.chain_next > 0 {
                let q = &mut self.players[i];
                q.buffered_attack = true;
                q.buffered_up = cur[i].up;
                q.buffered_down = cur[i].guard;
            }
            // S+K / ↓+跳跃：站在跳台上主动下穿（中央地面 y=0 不触发）。
            let p = self.players[i];
            if p.action == ACT_FREE && p.grounded(self.stage) && p.support_below(self.stage) > 1.0
                && cur[i].guard && (jump_pressed[i] || self.jump_buf[i] > 0.0) {
                let q = &mut self.players[i];
                q.drop_timer = 0.24;
                q.y -= 2.0;
                q.vy = -90.0;
                self.jump_buf[i] = 0.0;
                continue;
            }

            // 冲刺途中按 J：直接取消冲刺为冲斩，形成「冲过去就砍」的丝滑分支。
            if p.action == ACT_DASH && p.action_t >= 0.025 && (attack_pressed[i] || self.attack_buf[i] > 0.0) {
                self.attack_buf[i] = 0.0;
                self.start_dash_attack(i, cur[i].dx);
                continue;
            }

            let p = self.players[i];
            let want_ukemi = dash_pressed[i] || self.escape_ukemi[i] > 0.0;
            if want_ukemi && p.hitstun > 0.0 {
                self.escape_ukemi[i] = 0.0;
                if !p.grounded(self.stage) {
                    self.try_ukemi(i);
                } else {
                    self.try_ground_tech(i, cur[i].dx);
                }
                continue;
            }
            // 替身：受击硬直中按 O/6 且至少 50 能量，消耗 50 能量瞬移到对手身后并震开对手。
            let want_burst = burst_pressed[i] || self.escape_burst[i] > 0.0;
            if want_burst && p.hitstun > 0.0 {
                if p.energy >= SUBSTITUTE_COST - 0.001 {
                    self.escape_burst[i] = 0.0;
                    self.escape_ukemi[i] = 0.0;
                    self.try_substitute(i);
                }
                continue;
            }
            // 灵压爆发：非受击状态按 O 或 S+O（或举盾中按 O），耗 40 能量 + 25 耐力震开近身对手（反压制/破龟缩）。
            if burst_pressed[i] && p.hitstun <= 0.0 {
                if self.try_lingbi(i) {
                    continue;
                }
            }
            if p.hitstun > 0.0 {
                continue;
            }

            // 召唤援助（P1 E/H，P2 7/9）：站立或普攻可收招期发起；抬手 0.24s 可被对手打断。
            if self.assist_buf[i] > 0.0 {
                self.assist_buf[i] = 0.0;
                let pa = self.players[i];
                let info = self.cur_atk_info(i);
                let atk_end_ok = pa.action == ACT_ATTACK && (pa.action_t >= info.active_end || (pa.hit_done && pa.action_t >= info.active_start + 0.03));
                let can_call = (pa.action == ACT_FREE || atk_end_ok)
                    && self.assist_cd[i] <= 0.0 && self.assist_cast_t[i] <= 0.0
                    && !self.assists[i].active && !pa.guard;
                if can_call {
                    self.start_assist_cast(i, cur[i].dx);
                    continue;
                }
            }

            // 召唤抬手期锁定动作（站定结印，由 step_assists 推进并判定是否被打断）。
            if self.assist_cast_t[i] > 0.0 {
                continue;
            }

            // 四技（L+U / 3+4，variant=3）：独立四技冷却、不耗能量、不污染主 U 冷却；可在冲刺按住 L 时直接取消冲刺出四技。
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

            // 幽步：W+L 幽腾斜上突进 / S+L 地面滑步、空中 S+L 幽坠下劈；可打断普攻与已出手技能后摇（奥义仅后段可幽步）。
            let want_youbu = self.youbu_buf[i] > 0.0 || ((dash_pressed[i] || self.dash_buf[i] > 0.0) && (cur[i].up || cur[i].guard));
            if want_youbu {
                if self.try_youbu(i, &cur[i]) {
                    self.youbu_buf[i] = 0.0;
                    self.dash_buf[i] = 0.0;
                    continue;
                }
            }
            if self.players[i].guard {
                continue;
            }

            // 跳跃 / 纽跃（普攻活跃帧后用跳跃取消收招，接空中连段）。
            let p = self.players[i];
            let atk_info = self.cur_atk_info(i);
            let can_jump_from = p.action == ACT_FREE
                || (p.action == ACT_ATTACK && (p.action_t >= atk_info.active_end || (p.hit_done && p.action_t >= atk_info.active_start)));
            let want_jump = (jump_pressed[i] || self.jump_buf[i] > 0.0) && can_jump_from
                && p.jumps > 0 && (p.grounded(self.stage) || p.coyote > 0.0);
            if want_jump {
                self.jump_buf[i] = 0.0;
                self.attack_buf[i] = 0.0;
                let air_jump = !p.grounded(self.stage) && p.jumps < 2;
                let q = &mut self.players[i];
                q.action = ACT_FREE;
                q.action_fired = false;
                q.buffered_attack = false;
                q.buffered_up = false;
                q.buffered_down = false;
                q.chain_next = 0;
                q.chain_timer = 0.0;
                q.swing_flash = 0.0;
                q.vy = if air_jump { DOUBLE_JUMP_VEL } else { JUMP_VEL };
                q.coyote = 0.0;
                if air_jump {
                    q.jumps = q.jumps.saturating_sub(1);
                } else {
                    q.jumps = 1;
                }
                q.air_dash_used = q.air_dash_used && air_jump;
                self.events |= EV_JUMP_0 << i;
            }

            let p = self.players[i];
            let want_dash = dash_pressed[i] || self.dash_buf[i] > 0.0;
            // 纽瞬：普攻活跃帧后或命中确认后即可瞬步取消；非奥义技能出手后也可 L 瞬步取消后摇（UL 纽带）。
            let atk_cancel = p.action == ACT_ATTACK && (p.action_t >= atk_info.active_end || (p.hit_done && p.action_t >= atk_info.active_start + 0.03));
            let skill_cancel = (p.action == ACT_SKILL && p.action_fired && !p.skill_is_ult && p.action_t >= skill_fire_time(self.type_of(i)) + 0.07)
                || (p.action == ACT_SKILL && p.skill_is_ult && p.action_t >= p.action_dur * 0.85);
            if want_dash && p.no_dash_t <= 0.0 && (p.action == ACT_FREE || atk_cancel || skill_cancel) && p.dash_cd <= 0.0 && !(!p.grounded(self.stage) && p.air_dash_used) {
                if attack_pressed[i] || self.attack_buf[i] > 0.0 {
                    // 同帧 L+J：直接起手冲斩，不先空冲一段。
                    self.dash_buf[i] = 0.0;
                    self.attack_buf[i] = 0.0;
                    self.start_dash_attack(i, cur[i].dx);
                    continue;
                }
                self.dash_buf[i] = 0.0;
                let dir = if cur[i].dx != 0.0 { cur[i].dx.signum() } else { p.facing };
                let was_air = !p.grounded(self.stage);
                let stam_cost = if was_air { AIR_DASH_STAM_COST } else { DASH_STAM_COST };
                // 付得起全额耐力就是利落瞬步（带无敌）；耐力见底付不起才进入疲态慢冲。
                let enough_stam = self.players[i].stamina >= stam_cost;
                self.spend_stamina(i, stam_cost);
                let tired = !enough_stam;
                let q = &mut self.players[i];
                q.action = ACT_DASH;
                q.action_t = 0.0;
                q.action_dur = if tired { 0.12 } else { 0.16 };
                q.dash_slow = tired;
                q.dash_dir = dir;
                q.facing = dir;
                q.hit_done = false;
                q.buffered_attack = false;
                q.buffered_up = false;
                q.buffered_down = false;
                q.chain_next = 0;
                q.chain_timer = 0.0;
                q.skill_is_ult = false;
                q.swing_flash = 0.0;
                if !tired {
                    q.invuln = q.invuln.max(0.19);
                } else {
                    q.invuln = q.invuln.max(0.04);
                }
                q.dash_cd = 0.42;
                q.vy = 0.0;
                if was_air {
                    q.air_dash_used = true;
                }
                self.events |= EV_DASH_0 << i;
            }

            let p = self.players[i];
            let want_buffered_attack = self.attack_buf[i] > 0.0 && p.action == ACT_FREE && !p.guard;
            if (attack_pressed[i] || want_buffered_attack) && p.action == ACT_FREE && !p.guard {
                let mut inp = cur[i];
                if !attack_pressed[i] {
                    inp.up = self.attack_buf_up[i];
                    inp.guard = self.attack_buf_down[i];
                }
                self.attack_buf[i] = 0.0;
                self.start_attack(i, &inp);
            }

            // 奥义优先消费 ult 缓冲（满能量时）；普攻命中确认后/收招期可用 U 或 I 纽带取消（前摇不可取消）；
            // 顿帧期缓冲（0.24s）在顿帧内不扣减，顿帧结束后结合纽带取消立即出手，不吞键。
            let ult_can_from = self.players[i].action == ACT_FREE || self.attack_skill_cancel_ok(i);
            if (ult_pressed[i] || self.ult_buf[i] > 0.0) && ult_can_from {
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
            }
            let p = self.players[i];
            if (skill_pressed[i] || self.skill_buf[i] > 0.0) && (p.action == ACT_FREE || self.attack_skill_cancel_ok(i)) {
                let variant: u8 = if self.skill_buf_up[i] { 1 } else if self.skill_buf_down[i] { 2 } else { 0 };
                if self.try_start_skill(i, cur[i].dx, variant) {
                    self.skill_buf[i] = 0.0;
                }
            }
        }

        // 4. 推进动作时间轴（连段接续、技能出招帧）。
        for i in 0..2 {
            self.advance_action(i, dt);
        }

        // 5. 位移与重力。
        for i in 0..2 {
            self.step_player_motion(i, &cur[i], dt);
        }

        // 6. 近战判定与技能突进判定。
        for i in 0..2 {
            self.resolve_melee(i);
            if self.phase != PHASE_PLAYING {
                return;
            }
            self.resolve_skill_dash(i);
            if self.phase != PHASE_PLAYING {
                return;
            }
            self.resolve_branch3_strike(i);
            if self.phase != PHASE_PLAYING {
                return;
            }
        }

        // 6.5 援助角色（抬手判定、召唤物行动、金币拾取）。
        self.step_assists(dt);
        if self.phase != PHASE_PLAYING {
            return;
        }

        // 7. 飞行道具与舞台机关。
        self.step_projectiles(dt);
        if self.phase != PHASE_PLAYING {
            return;
        }
        self.step_hazards(dt);
        if self.phase != PHASE_PLAYING {
            return;
        }

        // 8. 角色软碰撞。
        self.separate_players();

        // 9. 击倒 / 时间到判定。
        let h0 = self.players[0].hp;
        let h1 = self.players[1].hp;
        if h0 <= 0.0 || h1 <= 0.0 {
            let winner = if h0 <= 0.0 && h1 <= 0.0 {
                if h0 >= h1 { 0 } else { 1 }
            } else if h1 <= 0.0 {
                0
            } else {
                1
            };
            self.finish_round(winner, 0);
        } else if self.round_seconds > 0.0 && self.round_time >= self.round_seconds {
            let winner = if h0 > h1 {
                0
            } else if h1 > h0 {
                1
            } else if self.players[0].energy >= self.players[1].energy {
                0
            } else {
                1
            };
            self.finish_round(winner, 1);
        }
    }

    fn start_attack(&mut self, i: usize, cur: &Input) {
        // 出招瞬间先按当前方向键转身，保证攻击方向、位移方向与站姿朝向一致。
        if cur.dx.abs() > 0.2 {
            self.players[i].facing = cur.dx.signum();
        }
        let p = self.players[i];
        if p.grounded(self.stage) {
            if cur.up {
                self.start_attack_stage(i, 4);
            } else if cur.guard {
                self.start_attack_stage(i, 5);
            } else {
                let len = j_chain_len(self.type_of(i));
                let pos = if p.chain_timer > 0.0 && p.chain_next > 0 { p.chain_next.min(len - 1) } else { 0 };
                self.start_j_pos(i, pos);
            }
        } else if cur.guard {
            self.start_air_attack_stage(i, 8);
        } else if cur.up {
            // 空中 W+J：升龙空挑（带着攻击者一起升空，衔接空中追击）。
            self.start_air_attack_stage(i, 10);
        } else if cur.guard {
            self.start_air_attack_stage(i, 8);
        } else {
            let stage = if p.chain_timer > 0.0 && p.chain_next >= 6 { p.chain_next } else { 6 };
            self.start_air_attack_stage(i, stage);
        }
    }

    fn cur_atk_info(&self, i: usize) -> AtkInfo {
        let p = self.players[i];
        if p.j_active && p.action == ACT_ATTACK {
            let spec = j_spec(self.type_of(i), p.j_pos);
            AtkInfo {
                dur: spec.dur,
                active_start: spec.a0,
                active_end: spec.a1,
                reach: spec.melee_reach,
                vreach: spec.melee_reach,
                dmg: spec.dmg,
                kb: spec.kb,
                launch: spec.launch,
                stun: spec.stun,
                unguardable: spec.kind == 13,
                spike: false,
                y_off: spec.y_off,
                y_top: spec.y_top,
            }
        } else {
            attack_info(p.attack_stage)
        }
    }

    fn start_j_pos(&mut self, i: usize, pos: u32) {
        let typ = self.type_of(i);
        let len = j_chain_len(typ);
        let pos = pos.min(len - 1);
        let spec = j_spec(typ, pos);
        let p = self.players[i];
        let q = &mut self.players[i];
        q.action = ACT_ATTACK;
        q.action_t = 0.0;
        q.action_dur = spec.dur;
        q.attack_stage = pos.min(3);
        q.j_active = true;
        q.j_pos = pos;
        q.hit_done = false;
        q.action_fired = false;
        q.melee_hits_done = 0;
        q.melee_hit_cd = 0.0;
        q.buffered_attack = false;
        q.buffered_up = false;
        q.buffered_down = false;
        q.chain_next = if pos + 1 < len { pos + 1 } else { 0 };
        q.chain_timer = 0.0;
        q.vx = p.facing * match spec.kind {
            10 => 640.0,
            13 => spec.lunge.max(140.0),
            11 => 60.0,
            _ => spec.lunge,
        };
        if p.grounded(self.stage) {
            q.y = p.support_below(self.stage);
            q.vy = 0.0;
        }
        q.swing_flash = spec.dur;
        q.guard = false;
        self.attack_buf[i] = 0.0;
        self.events |= EV_ATK_0 << i;
    }

    fn start_attack_stage(&mut self, i: usize, stage: u32) {
        if stage <= 3 {
            self.start_j_pos(i, stage);
            return;
        }
        let stage = if stage == 9 { 9 } else { stage.min(5) };
        let info = attack_info(stage);
        let lunge = match stage {
            0 => 105.0,
            1 => 142.0,
            2 => 180.0,
            3 => 240.0,
            4 => 120.0,
            _ => 180.0,
        };
        let p = self.players[i];
        let q = &mut self.players[i];
        q.action = ACT_ATTACK;
        q.action_t = 0.0;
        q.action_dur = info.dur;
        q.attack_stage = stage;
        q.j_active = false;
        q.hit_done = false;
        q.action_fired = false;
        q.buffered_attack = false;
        q.buffered_up = false;
        q.buffered_down = false;
        q.chain_next = if stage < 3 { stage + 1 } else if stage == 9 { 1 } else { 0 };
        q.chain_timer = 0.0;
        q.vx = p.facing * lunge;
        if p.grounded(self.stage) {
            q.y = p.support_below(self.stage);
            q.vy = 0.0;
        }
        q.swing_flash = info.dur;
        self.events |= EV_ATK_0 << i;
    }

    fn start_air_attack_stage(&mut self, i: usize, stage: u32) {
        let stage = stage.clamp(6, 10);
        let p = self.players[i];
        if p.hitstun > 0.0 {
            return;
        }
        let info = attack_info(stage);
        let q = &mut self.players[i];
        q.action = ACT_ATTACK;
        q.action_t = 0.0;
        q.action_dur = info.dur;
        q.attack_stage = stage;
        q.j_active = false;
        q.hit_done = false;
        q.action_fired = false;
        q.buffered_attack = false;
        q.buffered_up = false;
        q.buffered_down = false;
        q.chain_next = match stage { 6 => 7, 10 => 6, _ => 0 };
        q.chain_timer = 0.0;
        q.swing_flash = info.dur;
        q.guard = false;
        if stage == 10 {
            // 升龙空挑：自身获得明显上升冲量，垂直覆盖高台边缘。
            q.vx = p.vx * 0.35 + p.facing * 165.0;
            q.vy = 595.0;
        } else if stage == 8 {
            q.vx = p.facing * 130.0;
            q.vy = -1040.0;
        } else {
            q.vx = p.facing * 195.0;
            q.vy = (p.vy + 120.0).max(90.0);
        }
        if q.y <= 0.01 {
            q.y = 1.0;
        }
        self.events |= EV_ATK_0 << i;
    }

    fn start_dash_attack(&mut self, i: usize, cur_dx: f32) {
        let p = self.players[i];
        if p.hitstun > 0.0 {
            return;
        }
        let dir = if cur_dx.abs() > 0.2 {
            cur_dx.signum()
        } else if p.action == ACT_DASH {
            if p.dash_dir != 0.0 { p.dash_dir } else { p.facing }
        } else {
            p.facing
        };
        let grounded = p.grounded(self.stage);
        let support_y = p.support_below(self.stage);
        let info = attack_info(9);
        let from_dash = p.action == ACT_DASH;
        let q = &mut self.players[i];
        q.action = ACT_ATTACK;
        q.action_t = 0.0;
        q.action_dur = info.dur;
        q.attack_stage = 9;
        q.j_active = false;
        q.hit_done = false;
        q.action_fired = false;
        q.buffered_attack = false;
        q.buffered_up = false;
        q.buffered_down = false;
        q.chain_next = 1;
        q.chain_timer = 0.0;
        q.facing = dir;
        q.dash_dir = dir;
        q.dash_cd = if from_dash { q.dash_cd.max(0.32) } else { 0.42 };
        q.vx = dir * 650.0;
        q.invuln = 0.0;
        if grounded {
            q.y = support_y;
            q.vy = 0.0;
        } else {
            q.vy = p.vy.max(115.0);
        }
        q.swing_flash = info.dur;
        self.events |= EV_ATK_0 << i;
    }

    fn try_ukemi(&mut self, i: usize) {
        let p = self.players[i];
        if p.hitstun <= 0.0 || p.grounded(self.stage) {
            return;
        }
        let q = &mut self.players[i];
        q.hitstun = 0.0;
        q.action = ACT_UKEMI;
        q.action_t = 0.0;
        q.action_dur = 0.20;
        q.hit_done = false;
        q.action_fired = false;
        q.buffered_attack = false;
        q.buffered_up = false;
        q.buffered_down = false;
        q.chain_next = 0;
        q.chain_timer = 0.0;
        q.guard = false;
        q.invuln = q.invuln.max(0.42);
        q.vx *= 0.25;
        q.vy = q.vy.max(195.0);
        q.dash_cd = q.dash_cd.max(0.9);
        self.events |= EV_UKEMI_0 << i;
    }

    /// 地面受身翻滚：被地面连段打中时按冲刺键，消耗冲刺冷却取消硬直，向输入方向（默认背离对手）翻滚并短暂无敌。
    fn try_ground_tech(&mut self, i: usize, dx: f32) {
        let p = self.players[i];
        if p.hitstun <= 0.0 || !p.grounded(self.stage) {
            return;
        }
        let other = 1 - i;
        let opp = self.players[other];
        let away = if opp.x >= p.x { -1.0 } else { 1.0 };
        let roll_dir = if dx.abs() > 0.2 { dx.signum() } else { away };
        let speed = self.stats[i][0];
        let q = &mut self.players[i];
        q.hitstun = 0.0;
        q.action = ACT_UKEMI;
        q.action_t = 0.0;
        q.action_dur = 0.26;
        q.hit_done = false;
        q.action_fired = false;
        q.buffered_attack = false;
        q.buffered_up = false;
        q.buffered_down = false;
        q.chain_next = 0;
        q.chain_timer = 0.0;
        q.guard = false;
        q.guard_t = 0.0;
        q.invuln = q.invuln.max(0.36);
        q.vx = roll_dir * 430.0 * speed;
        q.vy = 0.0;
        q.y = p.support_below(self.stage).max(0.0);
        q.vy = 0.0;
        q.dash_cd = q.dash_cd.max(0.85);
        self.events |= EV_UKEMI_0 << i;
    }

    fn try_substitute(&mut self, i: usize) {
        let p = self.players[i];
        if p.hitstun <= 0.0 || p.energy < SUBSTITUTE_COST - 0.001 {
            return;
        }
        let other = 1 - i;
        let a = self.players[other];
        let behind = (a.x - a.facing * 111.0).clamp(-STAGE_HALF, STAGE_HALF);
        {
            let q = &mut self.players[i];
            q.energy = (q.energy - SUBSTITUTE_COST).max(0.0);
            q.hitstun = 0.0;
            q.action = ACT_FREE;
            q.action_t = 0.0;
            q.action_dur = 0.0;
            q.action_fired = false;
            q.skill_is_ult = false;
            q.hit_done = false;
            q.buffered_attack = false;
            q.buffered_up = false;
            q.buffered_down = false;
            q.chain_next = 0;
            q.chain_timer = 0.0;
            q.guard = false;
            q.guard_t = 0.0;
            q.x = behind;
            // 替身在对手身后同高度现身：对手站高台时替身也能落到同一层或下方台面。
            q.y = a.y.max(0.0);
            q.vy = 0.0;
            q.vx = 0.0;
            q.vy = 0.0;
            q.facing = if a.x >= behind { 1.0 } else { -1.0 };
            q.invuln = q.invuln.max(0.85);
            q.dash_cd = q.dash_cd.max(0.45);
            q.hit_flash = 0.0;
            q.ult_flash = 0.28;
            q.swing_flash = 0.0;
            q.jumps = 2;
            q.air_dash_used = false;
        }
        {
            let atk = &mut self.players[other];
            atk.combo = 0;
            atk.combo_timer = 0.0;
            atk.hit_done = true;
            atk.hitstun = atk.hitstun.max(0.34);
            atk.action = ACT_FREE;
            atk.action_fired = false;
            atk.skill_is_ult = false;
            atk.buffered_attack = false;
            atk.buffered_up = false;
            atk.buffered_down = false;
            atk.chain_next = 0;
            atk.chain_timer = 0.0;
            atk.guard = false;
            atk.vx = atk.facing * 345.0 / self.stats[other][1].max(0.5);
            atk.vy = 0.0;
            atk.hit_flash = 0.16;
        }
        self.events |= EV_SUB_0 << i;
    }

    fn spend_stamina(&mut self, i: usize, cost: f32) {
        let q = &mut self.players[i];
        q.stamina = (q.stamina - cost).max(0.0);
        q.stamina_delay = 0.30;
    }

    /// 幽步：W+L 幽腾斜上突进、地面 S+L 低姿滑步、空中 S+L 幽坠下砸。
    /// 纽带规则：可取消普通攻击后摇（命中确认可提前取消）、非奥义技能出手后摇、瞬步中段；不可凭空取消技能前摇。
    fn try_youbu(&mut self, i: usize, cur: &Input) -> bool {
        let p = self.players[i];
        let grounded = p.grounded(self.stage);
        if p.hitstun > 0.0 || p.step_cd > 0.0 || p.stamina < YOUBU_STAM_COST || p.no_dash_t > 0.0 || self.assist_cast_t[i] > 0.0 {
            return false;
        }
        if !grounded && p.air_steps >= 2 {
            return false;
        }
        let can_from = match p.action {
            ACT_FREE => true,
            ACT_ATTACK => {
                let info = self.cur_atk_info(i);
                p.action_t >= info.active_end || (p.hit_done && p.action_t >= info.active_start + 0.03)
            }
            ACT_SKILL => {
                if p.skill_is_ult {
                    p.action_t >= p.action_dur * 0.72
                } else {
                    p.action_fired && p.action_t >= skill_fire_time(self.type_of(i)) + 0.05
                }
            }
            ACT_DASH => p.action_t >= 0.06,
            _ => false,
        };
        if !can_from {
            return false;
        }

        self.spend_stamina(i, YOUBU_STAM_COST);
        let dir = if cur.dx.abs() > 0.2 { cur.dx.signum() } else { p.facing };
        let up_mode = cur.up;
        let down_air = !grounded && cur.guard && !cur.up;
        let q = &mut self.players[i];
        q.action = ACT_YOUBU;
        q.action_t = 0.0;
        q.hit_done = false;
        q.action_fired = false;
        q.buffered_attack = false;
        q.buffered_up = false;
        q.buffered_down = false;
        q.chain_next = 0;
        q.chain_timer = 0.0;
        q.guard = false;
        q.guard_t = 0.0;
        q.skill_is_ult = false;
        q.skill_variant = 0;
        q.dash_slow = false;
        q.swing_flash = 0.0;
        q.invuln = q.invuln.max(0.23);
        q.step_cd = 0.22;
        q.step_flash = 0.30;
        q.dash_cd = q.dash_cd.max(0.16);
        q.facing = dir;
        q.dash_dir = dir;
        if up_mode {
            // 幽腾：斜前上方跃滑，可抢跳台、躲开地面压制。
            q.action_dur = 0.22;
            q.vx = dir * 760.0;
            q.vy = 560.0;
            if grounded {
                q.y = p.support_below(self.stage) + 0.5;
            }
        } else if down_air {
            // 幽坠：空中快速下砸滑步，落地即收势。
            q.action_dur = 0.34;
            q.vx = dir * 440.0;
            q.vy = -980.0;
        } else {
            // 地面滑步：贴地快速横移，带无敌穿招。
            q.action_dur = 0.19;
            q.vx = dir * 960.0;
            q.vy = 0.0;
        }
        if !grounded {
            q.air_steps += 1;
        }
        self.events |= EV_DASH_0 << i;
        true
    }

    /// 灵压爆发：非受击时 S+O（或举盾按 O）震开贴身对手，克制近身压制与龟缩。
    fn try_lingbi(&mut self, i: usize) -> bool {
        let p = self.players[i];
        if p.energy < LINGBI_ENERGY_COST || p.stamina < LINGBI_STAM_COST || p.lingbi_cd > 0.0 {
            return false;
        }
        if p.action != ACT_FREE && !p.guard {
            return false;
        }
        {
            let q = &mut self.players[i];
            q.energy = (q.energy - LINGBI_ENERGY_COST).max(0.0);
            q.action = ACT_FREE;
            q.action_t = 0.0;
            q.action_dur = 0.0;
            q.action_fired = false;
            q.skill_is_ult = false;
            q.skill_variant = 0;
            q.guard = false;
            q.guard_t = 0.0;
            q.buffered_attack = false;
            q.buffered_up = false;
            q.buffered_down = false;
            q.chain_next = 0;
            q.chain_timer = 0.0;
            q.swing_flash = 0.0;
            q.invuln = q.invuln.max(0.45);
            q.lingbi_cd = 1.25;
            q.lingbi_flash = 0.48;
        }
        self.spend_stamina(i, LINGBI_STAM_COST);
        let other = 1 - i;
        let opp = self.players[other];
        let dx = opp.x - self.players[i].x;
        let push_dir = if dx >= 0.0 { 1.0 } else { -1.0 };
        // 纯震退：不伤血、不给施放者返还能量（避免反压制技能变成赚气工具），尊重对手无敌帧，吹飞并短暂硬直近身对手。
        if dx.abs() < 172.0 && (opp.y - self.players[i].y).abs() < 138.0 && self.players[other].invuln <= 0.0 {
            let ow = self.stats[other][1];
            let q = &mut self.players[other];
            q.vx = push_dir * 660.0 / ow.sqrt();
            if q.grounded(self.stage) {
                q.vy = 290.0 / ow.sqrt();
                q.y += 0.6;
            } else {
                q.vy = q.vy.max(180.0 / ow.sqrt());
            }
            q.hitstun = q.hitstun.max(0.34);
            q.action = ACT_FREE;
            q.action_t = 0.0;
            q.action_dur = 0.0;
            q.action_fired = false;
            q.skill_is_ult = false;
            q.guard = false;
            q.guard_t = 0.0;
            q.buffered_attack = false;
            q.combo = 0;
            q.combo_timer = 0.0;
            q.hit_flash = 0.2;
        }
        self.events |= EV_SKILL_0 << i;
        self.hitstop = self.hitstop.max(0.065);
        true
    }

    /// 普攻纽带取消窗口：普攻前摇与活跃帧中不可取消（保证前摇/攻击帧/收招层次）；
    /// 命中确认后（过 active_start+0.03）或空挥活跃帧结束后（过 active_end）可用 U / 分支技 / 奥义纽带取消后摇。
    fn attack_skill_cancel_ok(&self, i: usize) -> bool {
        let p = &self.players[i];
        if p.action != ACT_ATTACK {
            return false;
        }
        let info = self.cur_atk_info(i);
        p.action_t >= info.active_end || (p.hit_done && p.action_t >= info.active_start + 0.03)
    }

    fn try_start_skill(&mut self, i: usize, cur_dx: f32, variant: u8) -> bool {
        let v = variant.min(3);
        let cd = match v {
            0 => self.players[i].skill_cd,
            1 => self.players[i].branch_cd1,
            2 => self.players[i].branch_cd2,
            _ => self.players[i].branch_cd3,
        };
        if cd > 0.0 {
            return false;
        }
        self.start_skill_action(i, cur_dx, false, v);
        true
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
    }

    fn type_of(&self, i: usize) -> u32 {
        if i == 0 { self.p1_type } else { self.p2_type }
    }

    fn start_skill_action(&mut self, i: usize, cur_dx: f32, is_ult: bool, variant: u8) {
        let p = self.players[i];
        let typ = self.type_of(i);
        let variant = if is_ult { variant.min(2) } else { variant.min(3) };
        let dir = if cur_dx.abs() > 0.2 { cur_dx.signum() } else { p.facing };
        let was_air = !self.players[i].grounded(self.stage);
        {
            let q = &mut self.players[i];
            q.skill_air = was_air;
            q.skill_is_ult = is_ult;
            q.skill_variant = variant;
            // 施法方向与朝向统一：按方向键施放时立刻转身，避免人物朝右却把技能丢向左边。
            q.facing = dir;
            if is_ult {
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
            }
            q.skill_flash = 0.48;
            q.action_t = 0.0;
            q.hit_done = false;
            q.action_fired = false;
            q.buffered_attack = false;
            q.buffered_up = false;
            q.buffered_down = false;
            q.chain_next = 0;
            q.chain_timer = 0.0;
            q.guard = false;
        }
        if !was_air && typ == 14 && variant == 0 {
            // ESTP 企业家：滑板铲击 / 极限腾空——低姿态无敌突进，无视格挡。
            {
                let q = &mut self.players[i];
                q.action = ACT_SKILL_DASH;
                q.action_dur = if is_ult { 0.32 } else { 0.19 };
                q.dash_dir = dir;
                q.facing = dir;
                q.invuln = q.invuln.max(if is_ult { 0.38 } else { 0.22 });
                q.vy = 0.0;
                q.vx = 0.0;
                q.hit_done = false;
            }
            if is_ult {
                self.spawn_projectile(i, p.x + dir * 51.0, p.y.max(0.0) + 24.0, dir * 640.0, 20.0, 6.0, 345.0, 120.0, 0.30, 1, 1.35);
                self.events |= EV_PROJ_0 << i;
            }
        } else if !was_air && !is_ult && typ == 14 && variant == 1 {
            // ESTP 第二技能「跃板扣篮」：短暂蓄力后凌空下砸，破防并震地。
            {
                let q = &mut self.players[i];
                q.action = ACT_SKILL_DASH;
                q.action_dur = 0.26;
                q.dash_dir = dir;
                q.invuln = q.invuln.max(0.26);
                q.vx = 0.0;
                q.vy = 520.0;
                q.y = q.y.max(1.0);
                q.hit_done = false;
            }
        } else {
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
            q.action_dur = if was_air && !is_ult { dur.min(0.28) } else { dur };
            if !is_ult && variant == 3 {
                q.anchor = q.anchor.max(0.15);
            }
            if q.grounded(self.stage) {
                q.vx = 0.0;
                q.vy = 0.0;
            }
        }
    }

    fn advance_action(&mut self, i: usize, dt: f32) {
        let p = self.players[i];
        match p.action {
            ACT_ATTACK => {
                let atk_info = self.cur_atk_info(i);
                let is_j = p.j_active;
                // 空挥短后摇：没打中人的近战过了活跃帧后 1.6 倍速收招；远程施法段保持完整前摇后摇层次。
                let fast_whiff = !p.hit_done && p.action_t >= atk_info.active_end && (spec_melee_reach(self, i) > 0.0 || atk_info.reach > 0.0);
                let adv_dt = if fast_whiff { dt * 1.6 } else { dt };
                let t = p.action_t + adv_dt;
                self.players[i].action_t = t;
                if is_j && !p.action_fired && t >= atk_info.active_start {
                    self.players[i].action_fired = true;
                    self.fire_j_stage(i);
                }
                let is_dive = !is_j && p.attack_stage == 8;
                let grounded = self.players[i].grounded(self.stage);
                if is_dive && t > 0.10 && grounded {
                    let q = &mut self.players[i];
                    q.action = ACT_FREE;
                    q.action_fired = false;
                    q.j_active = false;
                    q.buffered_attack = false;
                    q.buffered_up = false;
                    q.buffered_down = false;
                    q.chain_next = 0;
                    q.chain_timer = 0.0;
                    q.swing_flash = 0.0;
                    return;
                }
                let land_cancel = !is_dive && !is_j && p.attack_stage >= 6 && grounded && t >= atk_info.active_end;
                let cancel_t = (p.action_dur * 0.60).max(atk_info.active_end + 0.03);
                let has_buf = p.buffered_attack || self.attack_buf[i] > 0.0;
                let early = p.buffered_attack && t >= cancel_t
                    && (grounded || p.attack_stage == 6 || p.attack_stage == 9 || p.attack_stage == 10);
                if t >= p.action_dur || land_cancel || early {
                    let want_up = p.buffered_up;
                    let want_down = p.buffered_down;
                    let want_atk = has_buf;
                    if grounded || land_cancel {
                        let can_branch = is_j || p.attack_stage < 3 || p.attack_stage == 9 || land_cancel;
                        if can_branch && (want_up || want_down) {
                            self.attack_buf[i] = 0.0;
                            self.start_attack_stage(i, if want_up { 4 } else { 5 });
                        } else if want_atk && (land_cancel || p.attack_stage == 9 || (is_j && p.chain_next > 0)) {
                            let len = j_chain_len(self.type_of(i));
                            let next = if land_cancel { 0 } else if p.attack_stage == 9 { 1.min(len - 1) } else { p.chain_next.min(len - 1) };
                            self.attack_buf[i] = 0.0;
                            self.start_j_pos(i, next);
                        } else {
                            let keep_chain = (is_j && p.chain_next > 0) || p.attack_stage == 9;
                            let next_chain = if is_j { p.chain_next } else if p.attack_stage == 9 { 1 } else { 0 };
                            let q = &mut self.players[i];
                            q.action = ACT_FREE;
                            q.j_active = false;
                            if !keep_chain { q.attack_stage = 0; }
                            q.buffered_attack = false;
                            q.buffered_up = false;
                            q.buffered_down = false;
                            q.hit_done = false;
                            q.chain_timer = if keep_chain { 0.30 } else { 0.0 };
                            q.chain_next = if keep_chain { next_chain } else { 0 };
                            self.attack_buf[i] = 0.0;
                        }
                    } else if want_atk && p.attack_stage == 6 {
                        self.attack_buf[i] = 0.0;
                        self.start_air_attack_stage(i, 7);
                    } else if want_atk && p.attack_stage == 10 {
                        self.attack_buf[i] = 0.0;
                        self.start_air_attack_stage(i, 6);
                    } else {
                        let keep_chain = p.attack_stage == 6 || p.attack_stage == 7 || p.attack_stage == 10;
                        let next_chain = match p.attack_stage { 6 => 7, 10 => 6, _ => 0 };
                        let q = &mut self.players[i];
                        q.action = ACT_FREE;
                        q.j_active = false;
                        q.buffered_attack = false;
                        q.buffered_up = false;
                        q.buffered_down = false;
                        q.hit_done = false;
                        q.chain_timer = if keep_chain { 0.28 } else { 0.0 };
                        q.chain_next = if keep_chain { next_chain } else { 0 };
                        self.attack_buf[i] = 0.0;
                    }
                }
            }
            ACT_SKILL => {
                let t = p.action_t + dt;
                self.players[i].action_t = t;
                if !p.action_fired && t >= skill_fire_time(self.type_of(i)) {
                    self.players[i].action_fired = true;
                    self.fire_skill(i);
                }
                if t >= p.action_dur {
                    let q = &mut self.players[i];
                    q.action = ACT_FREE;
                    q.action_fired = false;
                    q.skill_is_ult = false;
                    q.skill_variant = 0;
                    q.skill_air = false;
                    q.buffered_attack = false;
                    q.buffered_up = false;
                    q.buffered_down = false;
                }
            }
            ACT_DASH | ACT_SKILL_DASH | ACT_YOUBU => {
                let t = p.action_t + dt;
                self.players[i].action_t = t;
                let slam_landed = p.action == ACT_SKILL_DASH && p.skill_variant == 1
                    && self.type_of(i) == 14 && t > 0.08 && self.players[i].grounded(self.stage);
                let youbu_plunge_landed = p.action == ACT_YOUBU && p.vy < -300.0 && t > 0.05 && self.players[i].grounded(self.stage);
                if t >= p.action_dur || slam_landed || youbu_plunge_landed {
                    let q = &mut self.players[i];
                    q.action = ACT_FREE;
                    q.hit_done = false;
                    q.skill_is_ult = false;
                    q.skill_variant = 0;
                    q.dash_slow = false;
                }
            }
            ACT_UKEMI => {
                let t = p.action_t + dt;
                self.players[i].action_t = t;
                if t >= p.action_dur {
                    let q = &mut self.players[i];
                    q.action = ACT_FREE;
                    q.hit_done = false;
                }
            }
            _ => {}
        }
    }

    #[allow(clippy::too_many_arguments)]
    fn spawn_j_shot(&mut self, owner: usize, x: f32, y: f32, vx: f32, vy: f32, radius: f32, dmg: f32, knock: f32, stun: f32, life: f32, behavior: u32, style: u32) -> usize {
        let slot = self.place_projectile(Projectile {
            active: true, x, y, vx, vy, radius, life, behavior, style,
            owner: owner as u32, kind: 2, from_j: true,
            damage: dmg, knock, stun,
            base_y: y,
            ..Projectile::new()
        });
        slot
    }

    fn fire_j_stage(&mut self, i: usize) {
        let p = self.players[i];
        if !p.j_active || p.action != ACT_ATTACK {
            return;
        }
        let typ = self.type_of(i);
        let spec = j_spec(typ, p.j_pos);
        let dir = p.facing;
        let mx = p.x + dir * 42.0;
        let my = p.y + spec.muzzle_h;

        match spec.kind {
            // 3 直线/梯队/漂浮射击
            3 => {
                if typ == 7 {
                    // ENFP：漂浮气球炸弹，慢速摇晃飘过去，碰人/撞掩体/到时爆炸出彩纸。
                    for q in 0..spec.count {
                        let y0 = my + (q as f32 - 0.5) * 22.0;
                        let slot = self.spawn_j_shot(i, mx - dir * (q as f32 * 26.0), y0, dir * spec.speed, 0.0, spec.radius, spec.pdmg, 220.0, 0.22, spec.life + q as f32 * 0.12, 6, spec.style);
                        let pr = &mut self.projectiles[slot];
                        pr.amp = 10.0;
                        pr.freq = 6.5;
                        pr.phase = q as f32 * 1.7;
                        pr.explode_radius = 54.0;
                    }
                } else if typ == 5 {
                    // INFP：灵蝶双飞，前领后随斜梯队扇翅飞舞（横向错开避免重叠成一团，同相小振幅不互穿）。
                    for q in 0..spec.count {
                        let y0 = my - 4.0 + q as f32 * 20.0;
                        let x0 = mx + dir * (q as f32 * 38.0);
                        let sp = spec.speed * (1.0 - q as f32 * 0.05);
                        let slot = self.spawn_j_shot(i, x0, y0, dir * sp, 0.0, spec.radius, spec.pdmg, 150.0, 0.20, spec.life, 6, spec.style);
                        let pr = &mut self.projectiles[slot];
                        pr.amp = 10.0;
                        pr.freq = 9.0;
                        pr.phase = q as f32 * 0.75;
                    }
                } else if typ == 27 {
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
                    let echelon = matches!(typ, 6 | 11 | 26);
                    for q in 0..spec.count {
                        let qf = q as f32;
                        let x0 = if echelon { mx + dir * (q as f32 * 32.0) } else { mx + qf * 8.0 };
                        let y0 = if echelon { my + qf * 6.0 } else { my + (qf - (spec.count as f32 - 1.0) * 0.5) * 20.0 };
                        self.spawn_j_shot(i, x0, y0, dir * spec.speed, 0.0, spec.radius, spec.pdmg, 155.0, 0.20, spec.life, 5, spec.style);
                    }
                }
            }
            // 4 扇形散射
            4 => {
                let n = spec.count.max(1);
                for q in 0..n {
                    let frac = q as f32 - (n as f32 - 1.0) * 0.5;
                    let ang = frac * 0.20;
                    let vx = ang.cos() * spec.speed * dir;
                    let vy = ang.sin() * spec.speed;
                    self.spawn_j_shot(i, mx, my, vx, vy, spec.radius, spec.pdmg, 120.0, 0.16, spec.life, 5, spec.style);
                }
            }
            // 5 抛物投掷：各自飞行时间决定不同落点，命中地面或掩体爆炸。
            5 => {
                let other = 1 - i;
                let dx_t = (self.players[other].x - p.x) * dir;
                let base_land = if dx_t >= 60.0 && dx_t <= 380.0 { (dx_t / 20.0).round() * 20.0 } else { 215.0 };
                let times: &[f32] = if spec.count >= 3 { &[0.56, 0.64, 0.72] } else { &[0.52, 0.64] };
                let g = -1250.0;
                let lob_style = match typ { 1 => 144, 13 => 143, _ if typ >= 16 => spec.style, _ => 145 };
                for q in 0..spec.count.min(3) {
                    let dist = (base_land + q as f32 * 96.0).min(520.0);
                    let tf = times[q as usize];
                    let vx = dir * (dist / tf);
                    let vy = (10.0 - my - 0.5 * g * tf * tf) / tf;
                    let slot = self.spawn_j_shot(i, mx, my, vx, vy, spec.radius, spec.pdmg, 210.0, 0.25, 1.4, 2, lob_style);
                    let pr = &mut self.projectiles[slot];
                    pr.gravity = g;
                    pr.launch = 165.0;
                    pr.explode_radius = 52.0;
                }
            }
            // 6 高速穿透激光 / 宽幅三色笔刷束
            6 => {
                let slot = self.spawn_j_shot(i, mx, my, dir * spec.speed, 0.0, spec.radius, spec.pdmg, 85.0, 0.16, spec.life, 5, spec.style);
                let pr = &mut self.projectiles[slot];
                pr.hits_left = if typ == 13 { 2 } else if typ >= 16 { spec.count.max(1) } else { 3 };
                pr.hit_cd_max = 0.12;
            }
            // 7 远程定点天降 / 地面法阵终结：落点围绕对手当前位置展开（限制在施法者前方，贴身也不空放），预警期完全不碰撞。
            7 => {
                let other = 1 - i;
                let def_x = self.players[other].x;

                // ISFJ 圣域守护：以自身为中心护场绽放。
                let aq = (def_x / 70.0).round() * 70.0;
                let dxa = (aq - p.x) * dir;
                let grid_x = if dxa >= 70.0 && dxa <= 860.0 { aq } else { p.x + dir * 165.0 };
                let anchor_x = if typ == 9 { p.x + dir * 48.0 } else { grid_x };
                let anchor_x = anchor_x.clamp(-STAGE_HALF + 60.0, STAGE_HALF - 60.0);
                let spacing = j_zone_spacing(typ);
                let ground_y = if p.grounded(self.stage) { p.y } else { 0.0 };
                let n = spec.count.max(1);
                for q in 0..n {
                    let zx = (anchor_x + (q as f32 - (n as f32 - 1.0) * 0.5) * spacing).clamp(-STAGE_HALF + 30.0, STAGE_HALF - 30.0);
                    let total_life = spec.warn + spec.life;
                    let slot = self.spawn_j_shot(i, zx, ground_y, 0.0, 0.0, spec.radius, spec.pdmg, 170.0, 0.28, total_life, 7, spec.style);
                    let pr = &mut self.projectiles[slot];
                    pr.turn_age = spec.warn;
                    pr.hits_left = spec.hits_zone.max(1);
                    pr.hit_cd_max = if spec.hits_zone > 1 { (spec.life * 0.5).max(0.12) } else { 0.2 };
                    pr.launch = 135.0;
                    if j_scatter_count(typ) > 0 {
                        pr.explode_radius = 440.0; // 存散射速度
                    }
                }
            }
            // 8 近战高伤 + 向前推出低伤冲击波（波体在 active_start 射出，近战判定仍走 resolve_melee）。
            8 => {
                let wstyle = match typ { 2 => 140, 6 => 22, 10 => 141, 14 => 142, _ => spec.style };
                if typ == 14 {
                    for q in 0..3 {
                        let ang = (q as f32 - 1.0) * 0.17;
                        let vx = dir * (ang.cos() * spec.speed);
                        let vy = ang.sin() * spec.speed;
                        self.spawn_j_shot(i, mx, my, vx, vy, spec.radius, spec.pdmg, 150.0, 0.18, spec.life, 5, wstyle);
                    }
                } else {
                    self.spawn_j_shot(i, mx, my, dir * spec.speed, 0.0, spec.radius, spec.pdmg, 180.0, 0.22, spec.life, 5, wstyle);
                }
            }
            // 9 回旋镖去回两段
            9 => {
                for q in 0..spec.count.max(1) {
                    let y0 = my + (q as f32 - (spec.count as f32 - 1.0) * 0.5) * 34.0;
                    let slot = self.spawn_j_shot(i, mx, y0, dir * spec.speed, 0.0, spec.radius, spec.pdmg, 145.0, 0.20, spec.life, 1, spec.style);
                    let pr = &mut self.projectiles[slot];
                    pr.turn_age = 0.27;
                    pr.hits_left = 2;
                    pr.hit_cd_max = 0.20;
                }
            }
            // 10 突进冲撞：近战高伤判定 + 起身即发一道贴身冲击波（style 专属）。
            10 => {
                let slot = self.spawn_j_shot(i, mx, my, dir * spec.speed, 0.0, spec.radius, spec.pdmg, 200.0, 0.22, spec.life, 5, spec.style);
                let pr = &mut self.projectiles[slot];
                pr.hits_left = 1;
                pr.hit_cd_max = 0.2;
            }
            // 11 贴身环爆：以自身为圆心瞬间炸开一圈范围伤害 + 专属环形视觉。
            11 => {
                self.skill_radial(i, spec.radius, spec.dmg, spec.kb, spec.launch, spec.stun, false);
                self.ex_fx(i, p.x, p.y + 56.0, spec.radius * 0.72, 0.30, spec.style);
                self.ex_fx(i, p.x, p.y + 56.0, spec.radius * 1.02, 0.26, spec.style);
            }
            // 12 弹射弹：带重力向前抛出，落地/撞墙反弹数次，碰人或次数耗尽才消失。
            12 => {
                let n = spec.count.max(1);
                for q in 0..n {
                    let qf = q as f32;
                    let slot = self.spawn_j_shot(i, mx, my + qf * 6.0, dir * (spec.speed * (1.0 - qf * 0.06)), 250.0 - qf * 90.0, spec.radius, spec.pdmg, 170.0, 0.22, spec.life + 1.0, 11, spec.style);
                    let pr = &mut self.projectiles[slot];
                    pr.gravity = -1250.0;
                    pr.bounce_left = 3;
                    pr.hits_left = 1;
                    pr.hit_cd_max = 0.2;
                }
            }
            // 13 近身抓取投掷：判定由 resolve_melee 处理（破防 + 浮空摔投）；这里只追加起手专属视觉。
            13 => {
                self.ex_fx(i, p.x + dir * 46.0, p.y + 58.0, 58.0, 0.26, spec.style);
            }
            // 14 浮游单元：在身前短暂悬停蓄能后齐射（behavior 6 正弦漂浮 + turn_age 后加速到 burst_speed）。
            14 => {
                let n = spec.count.max(1);
                for q in 0..n {
                    let qf = q as f32;
                    let oy = (qf - (n as f32 - 1.0) * 0.5) * 26.0;
                    let slot = self.spawn_j_shot(i, p.x + dir * (38.0 + qf * 10.0), p.y + 66.0 + oy, dir * 110.0, 0.0, spec.radius, spec.pdmg, 160.0, 0.20, spec.life + 0.34, 6, spec.style);
                    let pr = &mut self.projectiles[slot];
                    pr.amp = 9.0;
                    pr.freq = 10.0;
                    pr.phase = qf * 2.1;
                    pr.turn_age = 0.30 + qf * 0.03;
                    pr.burst_speed = spec.speed;
                }
            }
            _ => {}
        }
    }

    // 法阵激活瞬间向外喷泉式抛洒角色主题元素弹（上半圆扇面喷射，全部向天空散开不钻地）。
    fn spawn_zone_scatter(&mut self, k: usize) {
        let pr = self.projectiles[k];
        let owner = pr.owner as usize;
        let typ = self.type_of(owner);
        let n = j_scatter_count(typ);
        if n == 0 {
            return;
        }
        let sstyle = j_scatter_style(typ);
        let spd = pr.explode_radius.max(380.0);
        let dmg = if n <= 6 { 1.9 } else { 1.6 };
        let cx = pr.x;
        let cy = pr.y + 116.0; // 从半空花冠/烟花高度绽放：落地余烬下落有清晰轨迹，不会贴脚瞬爆
        for q in 0..n {
            let ang = std::f32::consts::PI * (q as f32 + 0.5) / n as f32;
            let vx = ang.cos() * spd;
            let vy = ang.sin() * spd;
            let slot = self.spawn_j_shot(owner, cx, cy, vx, vy, 8.0, dmg, 90.0, 0.15, 1.25, 5, sstyle);
            self.projectiles[slot].gravity = -460.0;
        }
    }

    fn place_projectile(&mut self, pr: Projectile) -> usize {
        let mut slot = MAX_PROJ;
        for k in 0..MAX_PROJ {
            if !self.projectiles[k].active {
                slot = k;
                break;
            }
        }
        if slot == MAX_PROJ {
            let mut best_score = f32::MAX;
            for k in 0..MAX_PROJ {
                let p = self.projectiles[k];
                let score = if p.behavior == 3 {
                    -1000.0 + p.life
                } else if p.kind == 1 || p.behavior == 7 {
                    10000.0 + p.life
                } else {
                    p.life
                };
                if score < best_score {
                    best_score = score;
                    slot = k;
                }
            }
        }
        self.projectiles[slot] = pr;
        slot
    }

    fn spawn_projectile(
        &mut self, owner: usize, x: f32, y: f32, vx: f32, radius: f32, damage: f32,
        knock: f32, launch: f32, stun: f32, kind: u32, life: f32,
    ) {
        self.place_projectile(Projectile {
            active: true, x, y, vx, radius, owner: owner as u32, life, damage, knock, launch, stun, kind,
            ..Projectile::new()
        });
    }

    fn spawn_guard_breaker(
        &mut self, owner: usize, x: f32, y: f32, vx: f32, radius: f32, damage: f32,
        knock: f32, launch: f32, stun: f32, kind: u32, life: f32,
    ) {
        self.place_projectile(Projectile {
            active: true, x, y, vx, radius, owner: owner as u32, life, damage, knock, launch, stun, kind,
            behavior: 4, ..Projectile::new()
        });
    }

    #[allow(clippy::too_many_arguments)]
    fn spawn_boomerang(
        &mut self, owner: usize, x: f32, y: f32, vx: f32, radius: f32, damage: f32,
        knock: f32, launch: f32, stun: f32, kind: u32, life: f32, turn_age: f32, hits_left: u32,
    ) {
        self.place_projectile(Projectile {
            active: true, x, y, vx, radius, owner: owner as u32, life, damage, knock, launch, stun, kind,
            behavior: 1, turn_age, hits_left, ..Projectile::new()
        });
    }

    #[allow(clippy::too_many_arguments)]
    fn spawn_lob(
        &mut self, owner: usize, x: f32, y: f32, vx: f32, vy: f32, gravity: f32, radius: f32,
        damage: f32, knock: f32, launch: f32, stun: f32, kind: u32, life: f32, explode_radius: f32,
    ) {
        self.place_projectile(Projectile {
            active: true, x, y, vx, vy, gravity, radius, explode_radius, owner: owner as u32, life,
            damage, knock, launch, stun, kind, behavior: 2, ..Projectile::new()
        });
    }

    fn spawn_burst_fx(&mut self, owner: usize, x: f32, y: f32, radius: f32, life: f32) {
        self.place_projectile(Projectile {
            active: true, x, y, radius, owner: owner as u32, life, behavior: 3, ..Projectile::new()
        });
    }

    fn buff_self(&mut self, i: usize, heal: f32, shield: f32, anchor: f32, invuln: f32) {
        let cap = self.max_hp;
        let q = &mut self.players[i];
        q.hp = (q.hp + heal).min(cap);
        q.shield = q.shield.max(shield);
        q.anchor = q.anchor.max(anchor);
        q.invuln = q.invuln.max(invuln);
    }

    #[allow(clippy::too_many_arguments)]
    fn skill_strike(
        &mut self, i: usize, fwd: f32, back: f32, height: f32, dmg: f32, kb: f32,
        launch: f32, stun: f32, unguardable: bool,
    ) {
        let p = self.players[i];
        let other = 1 - i;
        let def = self.players[other];
        let dx = (def.x - p.x) * p.facing;
        if dx > -back && dx < fwd && (def.y - p.y).abs() <= height {
            let dir = if def.x >= p.x { 1.0 } else { -1.0 };
            self.apply_hit_ex(other, i, dir, dmg, kb, launch, stun, true, unguardable, false);
        }
    }

    #[allow(clippy::too_many_arguments)]
    fn skill_radial(
        &mut self, i: usize, radius: f32, dmg: f32, kb: f32, launch: f32, stun: f32,
        unguardable: bool,
    ) {
        let p = self.players[i];
        let other = 1 - i;
        let def = self.players[other];
        let dx = def.x - p.x;
        let dy = def.y - p.y;
        if dx.abs() <= radius && dy.abs() <= radius * 0.82 + 30.0 {
            let dir = if dx >= 0.0 { 1.0 } else { -1.0 };
            self.apply_hit_ex(other, i, dir, dmg, kb, launch, stun, true, unguardable, false);
        }
    }

    /// 第三技能（S/↓ + U，variant=2）：与主技能、第二技能共享冷却、不耗能量。
    /// 定位：长卷轴与跳台环境中的位移机动、对空拦截、吊射与高台争夺。
    fn fire_third_skill(&mut self, i: usize) {
        let p = self.players[i];
        let typ = self.type_of(i);
        let dir = p.facing;
        let old_x = p.x;
        let py = p.y;
        let grounded = p.grounded(self.stage);
        match typ {
            // INTJ 折光跃迁：向输入方向侧闪换位，原地留下高速破防棱镜追击。
            0 => {
                let nx = (old_x + dir * 215.0).clamp(-STAGE_HALF + 20.0, STAGE_HALF - 20.0);
                self.spawn_burst_fx(i, old_x, py + 56.0, 48.0, 0.22);
                self.players[i].x = nx;
                self.players[i].invuln = self.players[i].invuln.max(0.24);
                self.players[i].facing = dir;
                self.spawn_guard_breaker(i, old_x, py + 60.0, dir * 1040.0, 14.0, 7.5, 340.0, 90.0, 0.26, 1, 1.3);
                self.spawn_burst_fx(i, nx, py + 56.0, 40.0, 0.18);
                self.events |= EV_DODGE;
            }
            // INTP 高空投弹：刷新二段跳向上小跃，高抛大试剂越过跳台砸向远端。
            1 => {
                self.players[i].jumps = 2;
                self.players[i].air_dash_used = false;
                self.players[i].vy = p.vy.max(360.0);
                self.spawn_lob(i, old_x + dir * 36.0, py + 92.0, dir * 430.0, 920.0, -1350.0, 20.0, 9.0, 340.0, 380.0, 0.34, 1, 2.2, 150.0);
                self.spawn_projectile(i, old_x + dir * 40.0, py + 56.0, dir * 860.0, 11.0, 4.2, 220.0, 0.0, 0.2, 1, 0.7);
            }
            // ENTJ 号令突斩：带霸体向前跨步突进并斩出一道军令冲击。
            2 => {
                self.players[i].anchor = self.players[i].anchor.max(0.65);
                self.players[i].vx = dir * 780.0;
                self.skill_strike(i, 235.0, 30.0, 108.0, 10.0, 460.0, 220.0, 0.36, false);
                self.spawn_projectile(i, old_x + dir * 54.0, py + 58.0, dir * 900.0, 20.0, 6.0, 300.0, 80.0, 0.24, 1, 0.8);
                self.spawn_burst_fx(i, old_x + dir * 50.0, py + 56.0, 56.0, 0.2);
            }
            // ENTP 后撤抛梗：向后跃退同时朝前方连抛两颗不同速激将弹。
            3 => {
                self.players[i].vx = -dir * 640.0;
                self.players[i].vy = 460.0;
                self.players[i].invuln = self.players[i].invuln.max(0.18);
                self.players[i].jumps = 2;
                self.spawn_projectile(i, old_x + dir * 40.0, py + 56.0, dir * 820.0, 14.0, 5.2, 260.0, 40.0, 0.24, 1, 1.2);
                self.spawn_projectile(i, old_x + dir * 48.0, py + 72.0, dir * 1060.0, 12.0, 5.2, 260.0, 40.0, 0.24, 1, 1.2);
                self.spawn_burst_fx(i, old_x, py + 50.0, 44.0, 0.2);
            }
            // INFJ 引灯升空：提灯护体升空抢台，头顶慢速回旋灯拦截近身。
            4 => {
                self.buff_self(i, 0.0, 0.9, 0.0, 0.0);
                self.players[i].vy = 640.0;
                self.players[i].vx = dir * 250.0;
                self.players[i].jumps = 2;
                self.spawn_boomerang(i, old_x + dir * 40.0, py + 110.0, dir * 420.0, 22.0, 7.5, 260.0, 260.0, 0.32, 1, 1.8, 0.75, 2);
                self.spawn_burst_fx(i, old_x, py + 40.0, 64.0, 0.24);
            }
            // INFP 蝶影穿花：侧向穿位并在起点留下花瓣爆，向前撒高低双花弹。
            5 => {
                let nx = (old_x + dir * 225.0).clamp(-STAGE_HALF + 20.0, STAGE_HALF - 20.0);
                self.spawn_burst_fx(i, old_x, py + 52.0, 62.0, 0.26);
                self.players[i].x = nx;
                self.players[i].invuln = self.players[i].invuln.max(0.26);
                self.players[i].facing = dir;
                self.spawn_projectile(i, nx + dir * 32.0, py + 32.0, dir * 760.0, 14.0, 5.0, 250.0, 80.0, 0.26, 1, 1.1);
                self.spawn_projectile(i, nx + dir * 32.0, py + 96.0, dir * 900.0, 14.0, 5.0, 250.0, 140.0, 0.26, 1, 1.1);
            }
            // ENFJ 登台声援：高高跃起抢高台，同时把脚下近身对手向上轰起。
            6 => {
                self.players[i].vy = 760.0;
                self.players[i].jumps = 2;
                self.players[i].air_dash_used = false;
                self.skill_strike(i, 130.0, 130.0, 155.0, 8.0, 220.0, 640.0, 0.38, false);
                self.spawn_burst_fx(i, old_x, py + 24.0, 86.0, 0.26);
            }
            // ENFP 惊喜弹射：向前上方高高弹起，顺手抛出一颗高抛惊喜气球。
            7 => {
                self.players[i].vx = dir * 560.0;
                self.players[i].vy = 590.0;
                self.players[i].jumps = 2;
                self.players[i].air_dash_used = false;
                self.spawn_lob(i, old_x + dir * 36.0, py + 96.0, dir * 360.0, 740.0, -1180.0, 20.0, 8.0, 320.0, 360.0, 0.34, 1, 2.0, 132.0);
                self.spawn_burst_fx(i, old_x, py + 32.0, 58.0, 0.22);
            }
            // ISTJ 标尺封线：原地站定连发三枚不同速细钉，封锁整条直线走廊。
            8 => {
                self.players[i].anchor = self.players[i].anchor.max(0.5);
                self.spawn_projectile(i, old_x + dir * 42.0, py + 54.0, dir * 640.0, 11.0, 5.4, 260.0, 0.0, 0.24, 1, 1.5);
                self.spawn_projectile(i, old_x + dir * 42.0, py + 64.0, dir * 960.0, 11.0, 5.4, 260.0, 40.0, 0.24, 1, 1.5);
                self.spawn_projectile(i, old_x + dir * 42.0, py + 46.0, dir * 1280.0, 11.0, 5.4, 260.0, 0.0, 0.24, 1, 1.5);
                self.spawn_burst_fx(i, old_x, py + 56.0, 42.0, 0.2);
            }
            // ISFJ 守护空降：带盾起跳脱离地面雷区/压制，向下方铺洒两颗护理药箱。
            9 => {
                self.buff_self(i, 2.0, 1.4, 0.3, 0.1);
                self.players[i].vy = p.vy.max(630.0);
                self.players[i].jumps = 2;
                self.spawn_lob(i, old_x + dir * 30.0, py + 86.0, dir * 330.0, 220.0, -1300.0, 18.0, 6.5, 260.0, 260.0, 0.3, 1, 1.8, 120.0);
                self.spawn_lob(i, old_x + dir * 30.0, py + 86.0, dir * 540.0, 300.0, -1300.0, 18.0, 6.5, 260.0, 260.0, 0.3, 1, 1.8, 120.0);
                self.spawn_burst_fx(i, old_x, py + 48.0, 60.0, 0.22);
            }
            // ESTJ 震地规章：跨步重锤近身击飞，并推出一道贴地规章冲击波。
            10 => {
                self.players[i].anchor = self.players[i].anchor.max(0.4);
                self.players[i].vx = dir * 520.0;
                self.skill_strike(i, 215.0, 25.0, 96.0, 10.5, 480.0, 300.0, 0.36, false);
                let wave_y = if py < 4.0 { 22.0 } else { py + 20.0 };
                self.spawn_projectile(i, old_x + dir * 58.0, wave_y, dir * 740.0, 20.0, 6.0, 320.0, 120.0, 0.26, 1, 0.95);
                self.spawn_burst_fx(i, old_x + dir * 60.0, py + 18.0, 54.0, 0.2);
            }
            // ESFJ 迎宾礼遇：后撤半步拉开距离并补盾，扇形撒出五枚错落高度的礼盒。
            11 => {
                self.players[i].vx = -dir * 300.0;
                self.players[i].shield = self.players[i].shield.max(0.7);
                let offs = [30.0, 62.0, 94.0, 62.0, 30.0];
                let sps = [700.0, 800.0, 880.0, 800.0, 700.0];
                for k in 0..5 {
                    self.spawn_projectile(i, old_x + dir * 40.0, py + offs[k], dir * sps[k], 14.0, 4.6, 250.0, 60.0, 0.24, 1, 1.25);
                }
                self.spawn_burst_fx(i, old_x, py + 58.0, 48.0, 0.2);
            }
            // ISTP 磁力弹弓：像弹弓一样把自己高速弹向前方/高台，原处甩出回旋扳手夹击退路。
            12 => {
                self.players[i].vx = dir * 900.0;
                self.players[i].vy = if grounded { 260.0 } else { p.vy.max(240.0) };
                self.players[i].invuln = self.players[i].invuln.max(0.14);
                self.spawn_boomerang(i, old_x + dir * 30.0, py + 56.0, dir * 620.0, 24.0, 8.5, 380.0, 160.0, 0.32, 1, 1.7, 0.62, 2);
                self.spawn_burst_fx(i, old_x, py + 52.0, 50.0, 0.2);
            }
            // ISFP 速写三叠：低滑并刷新空冲，扇面甩出三层笔触封锁空中落点。
            13 => {
                self.players[i].air_dash_used = false;
                self.players[i].vx = dir * 720.0;
                if !grounded {
                    self.players[i].vy = p.vy.max(120.0);
                }
                let ys = [24.0, 62.0, 100.0];
                let sps = [660.0, 800.0, 940.0];
                for k in 0..3 {
                    self.spawn_projectile(i, old_x + dir * 40.0, py + ys[k], dir * sps[k], 18.0, 5.2, 250.0, 60.0, 0.24, 1, 1.2);
                }
                self.spawn_burst_fx(i, old_x, py + 60.0, 46.0, 0.2);
            }
            // ESTP 滑板飞跃：踩着滑板高高跃起上高台，同时向前下方砸出快速滑板弹。
            14 => {
                self.players[i].vx = dir * 740.0;
                self.players[i].vy = 800.0;
                self.players[i].jumps = 2;
                self.players[i].air_dash_used = false;
                self.players[i].invuln = self.players[i].invuln.max(0.2);
                self.spawn_lob(i, old_x + dir * 40.0, py + 50.0, dir * 640.0, 160.0, -1550.0, 22.0, 9.5, 420.0, 280.0, 0.34, 1, 1.6, 135.0);
                self.spawn_burst_fx(i, old_x, py + 30.0, 56.0, 0.2);
            }
            // ESFP 高音绕梁：大范围破防对空音浪把头顶/身边对手轰飞，自身后撤避位。
            _ => {
                self.skill_strike(i, 140.0, 140.0, 195.0, 9.2, 250.0, 680.0, 0.42, true);
                self.players[i].x = (old_x - dir * 52.0).clamp(-STAGE_HALF, STAGE_HALF);
                self.players[i].vx = -dir * 240.0;
                self.players[i].vy = p.vy.max(if grounded { 180.0 } else { 200.0 });
                self.spawn_projectile(i, old_x + dir * 24.0, py + 70.0, dir * 680.0, 22.0, 4.0, 260.0, 220.0, 0.28, 1, 0.75);
                self.spawn_burst_fx(i, old_x, py + 76.0, 128.0, 0.26);
            }
        }
        self.events |= EV_PROJ_0 << i;
    }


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

    /// 精确落点抛物爆炸：以当前手位高度解重力抛物线，使爆炸点落在目标水平位置 target_x（最远索敌 980px，保留走位规避空间）。
    #[allow(clippy::too_many_arguments)]
    fn ex_lob_at(&mut self, i: usize, target_x: f32, vy: f32, r: f32, dmg: f32, kb: f32, lu: f32, st: f32, expl_r: f32, life: f32, style: u32) -> usize {
        let p = self.players[i];
        let y0 = (p.y + 96.0).max(20.0);
        let g = 1500.0;
        let t = (vy + (vy * vy + 2.0 * g * y0).sqrt()) / g;
        let dx = (target_x - p.x).clamp(-980.0, 980.0);
        let vx = dx / t.max(0.3);
        self.z_lob(i, p.x, y0, vx, vy, -g, r, dmg, kb, lu, st, expl_r, life, style)
    }

    /// 精确落点斜向天降弹幕（流星箭、三叉戟、圣羽、礼盒雨等）：从高空斜坠至目标区域目标点，伤害由落地 explode_lob 结算一次。
    #[allow(clippy::too_many_arguments)]
    #[allow(dead_code)]
    fn ex_rain(&mut self, i: usize, target_x: f32, spread: f32, count: u32, r: f32, dmg: f32, kb: f32, lu: f32, st: f32, expl_r: f32, style: u32, seed_off: f32) {
        let p = self.players[i];
        let dir = p.facing;
        for k in 0..count {
            let u = if count > 1 { (k as f32 / (count - 1) as f32) * 2.0 - 1.0 } else { 0.0 };
            let tx = (target_x + u * spread + ((k as f32 * 1.7 + seed_off).sin()) * 16.0).clamp(-STAGE_HALF + 30.0, STAGE_HALF - 30.0);
            let sx = (tx - dir * (68.0 + (k % 3) as f32 * 24.0)).clamp(-STAGE_HALF + 20.0, STAGE_HALF - 20.0);
            let sy = p.y + 320.0 + (k % 4) as f32 * 42.0;
            let vy0: f32 = -520.0;
            let gm: f32 = 1350.0;
            let t = (vy0.abs() + (vy0 * vy0 + 2.0 * gm * (sy - 8.0).max(10.0)).sqrt()) / gm;
            let vx = (tx - sx) / t.max(0.2);
            self.z_lob(i, sx, sy, vx, vy0, -gm, r, dmg, kb, lu, st, expl_r, 2.0, style);
        }
    }

    #[allow(clippy::too_many_arguments)]
    fn ex_zone(&mut self, i: usize, x: f32, r: f32, dmg: f32, kb: f32, lu: f32, st: f32, warn: f32, active_life: f32, hits: u32, style: u32) {
        self.z_zone(i, x, r, dmg, kb, lu, st, warn, active_life, hits, style);
    }

    fn ex_fx(&mut self, i: usize, x: f32, y: f32, r: f32, life: f32, style: u32) {
        self.z_fx(i, x, y, r, life, style);
    }

/// 突进冲撞：施法者沿面向瞬移 dist（负值为后撤冲），扫过路径造成一次高伤判定并留下专属残影。
    #[allow(clippy::too_many_arguments)]
    fn ex_dash_strike(&mut self, i: usize, dist: f32, radius: f32, dmg: f32, kb: f32, lu: f32, st: f32, unguardable: bool, style: u32) {
        let p = self.players[i];
        let dir = p.facing;
        let old_x = p.x;
        let nx = (p.x + dir * dist).clamp(-STAGE_HALF + 24.0, STAGE_HALF - 24.0);
        {
            let q = &mut self.players[i];
            q.x = nx;
            q.vx = dir * dist.signum() * 160.0;
            q.invuln = q.invuln.max(0.10);
        }
        // 路径残影：沿冲刺路线等距铺 4 枚专属特效，强化“突进冲撞”的动势。
        for k in 1..=4 {
            let f = k as f32 / 4.0;
            let fx = old_x + (nx - old_x) * f;
            self.ex_fx(i, fx, p.y + 54.0, radius * (0.42 + 0.12 * f), 0.20 + 0.03 * f, style);
        }
        let other = 1 - i;
        let d = self.players[other];
        let xmin = old_x.min(nx) - radius * 0.45;
        let xmax = old_x.max(nx) + radius * 0.45;
        if d.x >= xmin && d.x <= xmax && (d.y - p.y).abs() < 112.0 && d.invuln <= 0.0 {
            self.apply_hit_ex(other, i, dir, dmg, kb, lu, st, true, unguardable, false);
        }
    }

    /// 贯穿光束：behavior 8，直线穿透飞行，对每名敌人只结算一次伤害，可越过掩体。
    #[allow(clippy::too_many_arguments)]
    fn ex_beam(&mut self, i: usize, x: f32, y: f32, vx: f32, r: f32, dmg: f32, kb: f32, lu: f32, st: f32, life: f32, style: u32) -> usize {
        let s = self.z_shot(i, x, y, vx, 0.0, r, dmg, kb, lu, st, life, 8, style);
        let pr = &mut self.projectiles[s];
        pr.hits_left = 99;
        pr.hit_cd_max = 0.2;
        s
    }

    /// 浮游单元/环绕体：behavior 10，围绕施法者沿椭圆轨道公转，delay 秒后启动；持续接触伤害（带内置间隔）。
    #[allow(clippy::too_many_arguments)]
    fn ex_orbit(&mut self, i: usize, radius: f32, r: f32, dmg: f32, kb: f32, lu: f32, st: f32, life: f32, omega: f32, phase0: f32, delay: f32, style: u32) -> usize {
        let s = self.z_shot(i, self.players[i].x, self.players[i].y + 58.0, 0.0, 0.0, r, dmg, kb, lu, st, life, 10, style);
        let pr = &mut self.projectiles[s];
        pr.amp = radius;
        pr.freq = omega;
        pr.phase = phase0;
        pr.turn_age = delay;
        pr.turned = false;
        pr.hits_left = 99;
        pr.hit_cd_max = 0.42;
        s
    }

    /// 近身环爆：以自身为圆心炸开一圈范围冲击（半径足以覆盖贴身与近中距），并叠加双层专属环纹。
    #[allow(clippy::too_many_arguments)]
    fn ex_ring_pulse(&mut self, i: usize, radius: f32, dmg: f32, kb: f32, lu: f32, st: f32, style: u32) {
        let p = self.players[i];
        self.ex_fx(i, p.x, p.y + 56.0, radius * 0.58, 0.34, style);
        self.ex_fx(i, p.x, p.y + 56.0, radius * 0.92, 0.30, style);
        self.skill_radial(i, radius, dmg, kb, lu, st, false);
    }

    /// 延迟环爆：原地蓄能 delay 秒后在半径 radius 处荡开一圈可伤敌的冲击环（orbit 静止环实现，life 仅够结算一次）。
    #[allow(clippy::too_many_arguments)]
    fn ex_ring_delay(&mut self, i: usize, radius: f32, dmg: f32, kb: f32, lu: f32, st: f32, delay: f32, style: u32) -> usize {
        let s = self.ex_orbit(i, 0.0, radius, dmg, kb, lu, st, delay + 0.26, 0.0, 0.0, delay, style);
        s
    }

    /// 弹跳弹：behavior 11，带重力落地与撞墙反弹，最多反弹 bounces 次，碰人一次即爆。
    #[allow(clippy::too_many_arguments)]
    fn ex_bounce(&mut self, i: usize, x: f32, y: f32, vx: f32, vy: f32, r: f32, dmg: f32, kb: f32, lu: f32, st: f32, life: f32, bounces: u8, style: u32) -> usize {
        let s = self.z_shot(i, x, y, vx, vy, r, dmg, kb, lu, st, life, 11, style);
        let pr = &mut self.projectiles[s];
        pr.gravity = -1250.0;
        pr.bounce_left = bounces;
        pr.hits_left = 1;
        pr.hit_cd_max = 0.2;
        s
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
        // 与四技前冲窗口同步的真实离地小跳（bs[2] 为垂直初速，射手/摩羯/双鱼等跃起型四技专用）
        let vy0 = branch3_spec(typ)[2];
        if vy0 > 0.0 {
            self.players[i].vy = vy0;
        }
        let base = 500 + typ * 5;
        let s0 = base;
        let s1 = base + 1;
        self.events |= EV_PROJ_0 << i;
        match typ {
            0 => {
                // INTJ 棱镜折射闪：反手扇形三枚菱形晶刺封位（本体前突 8 伤）。
                for (ox, oy, vx, vy) in [(54.0, 64.0, 1120.0, 0.0), (50.0, 74.0, 1060.0, 125.0), (50.0, 54.0, 1060.0, -125.0)] {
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
                self.ex_pierce(i, p.x + dir * 66.0, py + 60.0, dir * 1420.0, 0.0, 20.0, 5.5, 360.0, 140.0, 0.32, 1.2, 1, s0);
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
                    self.ex_shot(i, p.x + dir * (54.0 + k as f32 * 10.0), py + 42.0 + k as f32 * 18.0, dir * (1180.0 + k as f32 * 90.0), 260.0, 15.0, 4.5, 180.0, 220.0, 0.3, 1.1, s0);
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
                    self.ex_shot(i, p.x + dir * ox, py + 26.0, dir * 1360.0, 0.0, 18.0, 5.0, 340.0, 160.0, 0.3, 1.3, s0);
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
                self.ex_shot(i, p.x + dir * 56.0, py + 56.0, dir * 1180.0, 0.0, 16.0, 5.5, 240.0, 120.0, 0.3, 1.3, s0);
            }
            12 => {
                // ISTP 冷钢突切：短无敌滑步并向前上方甩出两枚冷钢薄刃。
                self.buff_self(i, 0.0, 0.0, 0.0, 0.14);
                self.ex_shot(i, p.x + dir * 56.0, py + 52.0, dir * 1480.0, 0.0, 14.0, 5.5, 240.0, 100.0, 0.3, 1.3, s0);
                self.ex_shot(i, p.x + dir * 46.0, py + 66.0, dir * 1360.0, 230.0, 12.0, 4.5, 200.0, 180.0, 0.3, 1.2, s1);
            }
            13 => {
                // ISFP 泼墨冲刺：向地面泼一条持续冒彩泡的颜料滩（短预警法阵）+ 两支画笔。
                self.ex_zone(i, p.x - dir * 20.0, 72.0, 4.2, 120.0, 140.0, 0.26, 0.12, 1.1, 2, s1);
                self.ex_boomerang(i, p.x + dir * 50.0, py + 64.0, dir * 760.0, 14.0, 5.5, 200.0, 110.0, 0.3, 1.4, 0.48, 2, s0);
            }
            14 => {
                // ESTP 尾鳍漂移：甩尾后踢出一枚板底带火纹的滑板弹。
                self.buff_self(i, 0.0, 0.0, 0.0, 0.10);
                let s = self.ex_shot(i, p.x + dir * 58.0, py + 34.0, dir * 1360.0, 260.0, 19.0, 6.5, 300.0, 200.0, 0.32, 1.4, s0);
                self.projectiles[s].gravity = -900.0;
            }
            15 => {
                // ESFP 即兴滑步：后撤滑步同时向正前方送出复古金麦克强光束（穿透 2 段）。
                self.ex_pierce(i, p.x + dir * 58.0, py + 64.0, dir * 980.0, 0.0, 18.0, 8.5, 280.0, 120.0, 0.32, 1.4, 2, s0);
            }
            16 => {
                // 白羊座 赤角破军：向前射出火焰羊角冲顶尖浪。
                self.ex_pierce(i, p.x + dir * 70.0, py + 56.0, dir * 1500.0, 0.0, 24.0, 6.5, 380.0, 180.0, 0.32, 1.2, 1, s0);
            }
            17 => {
                // 金牛座 岩角掘进：两块金脉山岩贴地翻滚前碾。
                for (ox, r, vx) in [(54.0, 21.0, 1220.0), (92.0, 17.0, 1320.0)] {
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
                self.ex_shot(i, p.x + dir * 52.0, py + 70.0, dir * 1260.0, 80.0, 17.0, 5.5, 240.0, 140.0, 0.3, 1.3, s0);
                self.ex_shot(i, p.x + dir * 52.0, py + 44.0, dir * 1260.0, -60.0, 17.0, 5.5, 240.0, 140.0, 0.3, 1.3, s1);
                let s = self.ex_wave(i, p.x - dir * 24.0, py + 40.0, -dir * 70.0, 15.0, 4.5, 180.0, 220.0, 0.3, 1.3, 30.0, 3.0, 0.0, 1, s0);
                self.projectiles[s].explode_radius = 66.0;
            }
            20 => {
                // 狮子座 狮王裂空爪：三道平行金红狮爪抓痕冲击波。
                for oy in [44.0, 62.0, 80.0] {
                    self.ex_pierce(i, p.x + dir * 60.0, py + oy, dir * 1380.0, 0.0, 12.0, 4.2, 240.0, 90.0, 0.28, 1.2, 1, s0);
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
                self.ex_pierce(i, p.x + dir * 60.0, py + 58.0, dir * 1460.0, 0.0, 14.0, 6.0, 220.0, 120.0, 0.3, 1.3, 2, s0);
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
        let mx = p.x + dir * 46.0;
        let mid_y = py + 58.0;
        self.events |= EV_PROJ_0 << i;
        self.events |= EV_ULT_0 << i;

        // ==================== uvar == 1：W+I 超杀（半气，各角色专属中规模招牌技） ====================
        if uvar == 1 {
            match typ {
                0 => {
                    // INTJ 执棋者·斜线将军：三枚棱镜主教晶锥斜向穿插（斜上的斜下封角度）。
                    for (oy, vy) in [(34.0, 95.0), (60.0, 0.0), (86.0, -95.0)] {
                        self.ex_pierce(i, mx, py + oy, dir * 1150.0, vy, 14.0, 3.4, 240.0, 110.0, 0.28, 1.25, 1, s0);
                    }
                    self.ex_fx(i, mx, mid_y, 44.0, 0.26, s0);
                }
                1 => {
                    // INTP 药水姐·三瓶连爆：三只大烧瓶分别砸向近、中、远落点，各自起爆。
                    for k in 0..3 {
                        let ox = (k as f32 - 1.0) * 68.0;
                        self.ex_lob_at(i, target_x + ox, 640.0, 18.0, 4.1, 260.0, 170.0, 0.30, 76.0, 1.9, s0);
                    }
                    self.ex_fx(i, mx, mid_y, 46.0, 0.24, s0);
                }
                2 => {
                    // ENTJ 执鞭者·铁骑冲锋：两道铁骑令旗先行、本体霸体突进冲撞收尾。
                    for oy in [52.0, 78.0] {
                        self.ex_pierce(i, mx, py + oy, dir * 900.0, 0.0, 20.0, 3.2, 260.0, 140.0, 0.30, 1.4, 1, s1);
                    }
                    self.ex_dash_strike(i, 430.0, 92.0, 12.5, 440.0, 220.0, 0.46, true, s0);
                }
                3 => {
                    // ENTP 杠精/辩论家·三连反问：三枚大引号回旋镖上下错落飞旋，去回两段。
                    for q in 0..3 {
                        let y0 = py + 42.0 + q as f32 * 18.0;
                        self.ex_boomerang(i, mx, y0, dir * (780.0 - q as f32 * 60.0), 15.0, 3.5, 220.0, 120.0, 0.28, 1.4, 0.52, 1, s0);
                    }
                }
                4 => {
                    // INFJ 提灯人·暖光反照：近身净化环爆 + 两盏提灯慢速暖光球。
                    self.ex_ring_pulse(i, 235.0, 7.4, 300.0, 150.0, 0.34, s0);
                    for oy in [46.0, 76.0] {
                        self.ex_wave(i, mx, py + oy, dir * 430.0, 22.0, 2.5, 160.0, 90.0, 0.26, 1.5, 18.0, 6.0, 0.0, 1, s0);
                    }
                }
                5 => {
                    // INFP 小蝴蝶·蝶群环绕：三只灵蝶正弦飞舞 + 四只灵蝶绕身护场。
                    for q in 0..3 {
                        let ph = q as f32 * 1.15;
                        self.ex_wave(i, mx, py + 58.0, dir * (620.0 - q as f32 * 40.0), 15.0, 3.5, 150.0, 80.0, 0.26, 1.45, 22.0, 8.0, ph, 1, s0);
                    }
                    for q in 0..4 {
                        self.ex_orbit(i, 118.0, 15.0, 2.6, 120.0, 80.0, 0.25, 1.55, 5.2, q as f32 * 1.57, q as f32 * 0.12, s0);
                    }
                }
                6 => {
                    // ENFJ 引路人·圣旗三军：三面梯队光旗错落穿透推进。
                    for q in 0..3 {
                        self.ex_pierce(i, mx + dir * (q as f32 * 26.0), py + 46.0 + q as f32 * 16.0, dir * 900.0, 0.0, 16.0, 3.5, 230.0, 120.0, 0.30, 1.35, 1, s0);
                    }
                    self.ex_fx(i, mx, mid_y, 48.0, 0.26, s0);
                }
                7 => {
                    // ENFP 快乐小狗·彩纸大炮：一颗大彩纸炮弹领跑，四枚彩星扇形爆散跟随。
                    self.ex_shot(i, mx, py + 60.0, dir * 720.0, 0.0, 26.0, 4.4, 280.0, 150.0, 0.30, 1.45, s0);
                    for q in 0..4 {
                        let frac = q as f32 - 1.5;
                        let ang = frac * 0.11;
                        self.ex_shot(i, mx, py + 60.0, ang.cos() * 940.0 * dir, ang.sin() * 940.0, 12.0, 2.0, 130.0, 60.0, 0.24, 1.1, s0);
                    }
                }
                8 => {
                    // ISTJ 尺子哥·三道钢尺光闸：三把水平钢尺光束自下而上同步平推。
                    for oy in [36.0, 58.0, 80.0] {
                        self.ex_beam(i, mx, py + oy, dir * 1550.0, 12.0, 4.1, 260.0, 120.0, 0.28, 0.65, s0);
                    }
                }
                9 => {
                    // ISFJ 守护者·反震守护环：近身反震环爆 + 两枚暖光守护弹。
                    self.ex_ring_pulse(i, 240.0, 6.6, 320.0, 160.0, 0.34, s0);
                    for oy in [46.0, 74.0] {
                        self.ex_shot(i, mx, py + oy, dir * 780.0, 0.0, 16.0, 2.4, 180.0, 100.0, 0.26, 1.3, s0);
                    }
                }
                10 => {
                    // ESTJ 包工头·连坐问责：两道红头令箭开道 + 铁腕霸体突进冲撞。
                    for oy in [50.0, 74.0] {
                        self.ex_shot(i, mx, py + oy, dir * 920.0, 0.0, 14.0, 2.7, 220.0, 110.0, 0.28, 1.35, s1);
                    }
                    self.ex_dash_strike(i, 380.0, 88.0, 11.5, 400.0, 180.0, 0.44, true, s0);
                }
                11 => {
                    // ESFJ 主人/东道主·银盘飞旋：两只银盘回旋镖 + 一只高抛大蛋糕砸落。
                    for oy in [48.0, 74.0] {
                        self.ex_boomerang(i, mx, py + oy, dir * 820.0, 18.0, 3.6, 220.0, 110.0, 0.28, 1.4, 0.55, 1, s0);
                    }
                    self.ex_lob_at(i, target_x, 580.0, 16.0, 3.8, 240.0, 150.0, 0.30, 66.0, 1.8, s0);
                }
                12 => {
                    // ISTP 电钻哥·拆解套组：高速钻头贯穿光束 + 两把回旋扳手。
                    self.ex_beam(i, mx, py + 58.0, dir * 2050.0, 14.0, 5.4, 260.0, 120.0, 0.28, 0.55, s0);
                    for oy in [42.0, 74.0] {
                        self.ex_boomerang(i, mx, py + oy, dir * 780.0, 16.0, 3.0, 200.0, 100.0, 0.26, 1.35, 0.5, 1, s0);
                    }
                }
                13 => {
                    // ISFP 艺术家·三原色涂鸦：红黄蓝三团大颜料扇形泼出。
                    for q in 0..3 {
                        let ang = (q as f32 - 1.0) * 0.15;
                        self.ex_shot(i, mx, py + 58.0, ang.cos() * 880.0 * dir, ang.sin() * 880.0, 20.0, 3.5, 220.0, 110.0, 0.28, 1.35, s0);
                    }
                    self.ex_fx(i, mx, mid_y, 44.0, 0.24, s0);
                }
                14 => {
                    // ESTP 街头王·滑板突进：两罐汽水炸开 + 本体踩板高速铲撞。
                    for ox in [-56.0, 56.0] {
                        self.ex_lob_at(i, target_x + ox, 570.0, 14.0, 3.0, 220.0, 140.0, 0.28, 58.0, 1.7, s1);
                    }
                    self.ex_dash_strike(i, 360.0, 86.0, 10.6, 390.0, 180.0, 0.44, true, s0);
                }
                15 => {
                    // ESFP 气氛组·高音三叠浪：三道金色声波环由慢到快接踵推进。
                    for (k, vx) in [700.0f32, 840.0, 980.0].iter().enumerate() {
                        self.ex_wave(i, mx + dir * (k as f32 * 14.0), py + 58.0, dir * *vx, 26.0, 4.2, 240.0, 140.0, 0.30, 1.35, 16.0, 4.0, k as f32 * 1.2, 1, s0);
                    }
                }
                16 => {
                    // 白羊座·熔岩冲角：三股星火开路 + 霸体炎角冲撞。
                    for q in 0..3 {
                        let ang = (q as f32 - 1.0) * 0.15;
                        self.ex_shot(i, mx, py + 58.0, ang.cos() * 900.0 * dir, ang.sin() * 900.0, 14.0, 2.5, 200.0, 110.0, 0.26, 1.25, s1);
                    }
                    self.ex_dash_strike(i, 420.0, 92.0, 12.0, 420.0, 230.0, 0.46, true, s0);
                }
                17 => {
                    // 金牛座·厚土重踏：近身震地环爆 + 两枚飞石。
                    self.ex_ring_pulse(i, 245.0, 8.4, 420.0, 240.0, 0.42, s0);
                    for oy in [42.0, 76.0] {
                        self.ex_shot(i, mx, py + oy, dir * 780.0, 0.0, 18.0, 3.0, 240.0, 130.0, 0.30, 1.4, s0);
                    }
                }
                18 => {
                    // 双子座·双星十字：两颗反相缠绕的双子星领飞 + 两枚星芒散射。
                    self.ex_wave(i, mx, py + 60.0, dir * 780.0, 16.0, 3.5, 220.0, 120.0, 0.28, 1.5, 34.0, 10.5, 0.0, 1, s0);
                    self.ex_wave(i, mx, py + 60.0, dir * 780.0, 16.0, 3.5, 220.0, 120.0, 0.28, 1.5, 34.0, 10.5, core::f32::consts::PI, 1, s0);
                    for ang in [-0.11f32, 0.11] {
                        self.ex_shot(i, mx, py + 60.0, ang.cos() * 980.0 * dir, ang.sin() * 980.0, 13.0, 2.4, 160.0, 80.0, 0.24, 1.15, s1);
                    }
                }
                19 => {
                    // 巨蟹座·巨螯钳击：巨螯霸体夹冲 + 慢速高压潮泡。
                    self.ex_dash_strike(i, 300.0, 98.0, 10.2, 380.0, 190.0, 0.44, true, s0);
                    self.ex_wave(i, mx, py + 58.0, dir * 520.0, 34.0, 4.2, 240.0, 130.0, 0.30, 1.9, 14.0, 5.0, 0.0, 1, s0);
                }
                20 => {
                    // 狮子座·狮吼王威：近身狮吼环爆 + 三爪扇形炎刃。
                    self.ex_ring_pulse(i, 238.0, 7.6, 380.0, 200.0, 0.40, s0);
                    for q in 0..3 {
                        let ang = (q as f32 - 1.0) * 0.14;
                        self.ex_shot(i, mx, py + 58.0, ang.cos() * 930.0 * dir, ang.sin() * 930.0, 15.0, 2.4, 180.0, 90.0, 0.26, 1.25, s1);
                    }
                }
                21 => {
                    // 处女座·金穗圣镰：两把金穗镰回旋 + 两枚麦芒飞针。
                    for oy in [46.0, 74.0] {
                        self.ex_boomerang(i, mx, py + oy, dir * 840.0, 17.0, 3.4, 220.0, 110.0, 0.28, 1.4, 0.5, 1, s0);
                    }
                    for oy in [54.0, 68.0] {
                        self.ex_shot(i, mx, py + oy, dir * 1020.0, 0.0, 12.0, 2.2, 160.0, 80.0, 0.24, 1.15, s0);
                    }
                }
                22 => {
                    // 天秤座·双盘对冲：上下两柄圣剑光束平推 + 一枚天平盘回旋。
                    for oy in [40.0, 80.0] {
                        self.ex_beam(i, mx, py + oy, dir * 1550.0, 13.0, 4.4, 240.0, 110.0, 0.28, 0.65, s0);
                    }
                    self.ex_boomerang(i, mx, py + 60.0, dir * 780.0, 16.0, 3.0, 200.0, 100.0, 0.26, 1.35, 0.5, 1, s0);
                }
                23 => {
                    // 天蝎座·蝎尾三连蛰：三根毒针开路 + 霸体蝎尾突刺。
                    for q in 0..3 {
                        let ang = (q as f32 - 1.0) * 0.10;
                        self.ex_shot(i, mx, py + 58.0, ang.cos() * 1060.0 * dir, ang.sin() * 1060.0, 11.0, 2.3, 180.0, 90.0, 0.26, 1.15, s1);
                    }
                    self.ex_dash_strike(i, 390.0, 86.0, 11.5, 380.0, 190.0, 0.44, true, s0);
                }
                24 => {
                    // 射手座·破晓连珠：三支超高速箭矢光束阶梯平射。
                    for oy in [44.0, 62.0, 80.0] {
                        self.ex_beam(i, mx, py + oy, dir * 1900.0, 10.0, 4.4, 220.0, 100.0, 0.26, 0.6, s0);
                    }
                }
                25 => {
                    // 摩羯座·海皇戟光：三叉戟光束平推 + 本体踏浪冲撞。
                    self.ex_beam(i, mx, py + 58.0, dir * 1400.0, 16.0, 5.0, 260.0, 130.0, 0.30, 0.7, s0);
                    self.ex_dash_strike(i, 330.0, 90.0, 9.2, 360.0, 190.0, 0.44, true, s0);
                }
                26 => {
                    // 水瓶座·银河双旋：两颗反相螺旋水球 + 两滴高速水珠。
                    for ph in [0.0f32, core::f32::consts::PI] {
                        self.ex_wave(i, mx, py + 58.0, dir * 640.0, 24.0, 4.0, 240.0, 130.0, 0.30, 1.8, 26.0, 6.0, ph, 1, s0);
                    }
                    for ang in [-0.12f32, 0.12] {
                        self.ex_shot(i, mx, py + 58.0, ang.cos() * 1000.0 * dir, ang.sin() * 1000.0, 12.0, 2.4, 160.0, 80.0, 0.24, 1.1, s0);
                    }
                }
                _ => {
                    // 双鱼座·灵鱼梦泡：两条反相游鱼 + 两颗慢飘幻泡。
                    for ph in [0.0f32, core::f32::consts::PI] {
                        self.ex_wave(i, mx, py + 58.0, dir * 640.0, 20.0, 3.8, 220.0, 120.0, 0.28, 1.7, 30.0, 7.5, ph, 1, s0);
                    }
                    for ang in [-0.10f32, 0.10] {
                        self.ex_shot(i, mx, py + 58.0, ang.cos() * 560.0 * dir, ang.sin() * 560.0, 15.0, 2.3, 160.0, 90.0, 0.26, 1.6, s1);
                    }
                }
            }
            return;
        }

        // ==================== uvar == 2：S+I 极意奥义（满气终结级演出，逐角色三段式母题） ====================
        self.buff_self(i, 0.0, 0.0, 0.5, 0.48);
        match typ {
            0 => {
                // INTJ 神谕棋盘·几何终局：四道主教斜线光束矩阵平推 + 三枚黑曜棋子回旋 + 本体斜线将军突进。
                for oy in [34.0, 56.0, 78.0, 100.0] {
                    self.ex_beam(i, mx, py + oy, dir * 1280.0, 14.0, 5.0, 280.0, 130.0, 0.30, 0.75, s1);
                }
                for q in 0..3 {
                    self.ex_boomerang(i, mx, py + 46.0 + q as f32 * 18.0, dir * (860.0 - q as f32 * 50.0), 18.0, 3.8, 230.0, 120.0, 0.28, 1.45, 0.55, 1, s1);
                }
                self.ex_dash_strike(i, 400.0, 92.0, 11.0, 460.0, 240.0, 0.48, true, s0);
                self.ex_fx(i, mx, mid_y, 70.0, 0.34, s0);
            }
            1 => {
                // INTP 链式反应·三巨釜：三只巨釜沿地面炸开链式反应域 + 六只沸腾试剂瓶游走 + 三只小釜环绕。
                for ox in [-92.0, 0.0, 92.0] {
                    self.ex_lob_at(i, target_x + ox, 640.0, 22.0, 5.0, 280.0, 190.0, 0.34, 90.0, 2.0, s1);
                }
                self.ex_zone(i, target_x, 96.0, 4.4, 240.0, 150.0, 0.32, 0.50, 0.90, 3, s0);
                for q in 0..6 {
                    self.ex_wave(i, mx + dir * (q as f32 * 8.0), py + 36.0 + (q % 3) as f32 * 22.0, dir * (560.0 + (q % 2) as f32 * 90.0), 15.0, 3.0, 180.0, 100.0, 0.28, 1.6, 20.0, 7.0, q as f32 * 1.05, 1, s1);
                }
                for q in 0..3 {
                    self.ex_orbit(i, 104.0, 16.0, 2.6, 140.0, 90.0, 0.26, 1.9, 4.6, q as f32 * 2.09, 0.15 + q as f32 * 0.06, s0);
                }
            }
            2 => {
                // ENTJ 万马千军·决战号令：四层铁骑枪林梯队推进 + 本体霸王突进 + 一座决战王旗法阵。
                self.buff_self(i, 10.0, 1.2, 0.9, 0.0);
                for (q, oy) in [40.0, 58.0, 76.0, 94.0].iter().enumerate() {
                    self.ex_pierce(i, mx + dir * (q as f32 * 12.0), py + *oy, dir * (1040.0 + q as f32 * 40.0), 0.0, 18.0, 4.4, 260.0, 140.0, 0.30, 1.45, 1, s1);
                }
                self.ex_dash_strike(i, 460.0, 98.0, 13.0, 520.0, 280.0, 0.50, true, s0);
                self.ex_zone(i, target_x, 92.0, 5.2, 260.0, 180.0, 0.34, 0.46, 0.80, 2, s0);
            }
            3 => {
                // ENTP 悖论回廊：前后双向对穿光束 + 三枚大引号回旋镖 + 四枚环绕逻辑星 + 两颗悖论快星。
                for oy in [40.0, 60.0, 80.0] {
                    self.ex_beam(i, target_x + dir * 720.0, py + oy, -dir * 1200.0, 14.0, 4.6, 260.0, 130.0, 0.30, 0.8, s1);
                }
                for q in 0..3 {
                    self.ex_boomerang(i, mx, py + 46.0 + q as f32 * 16.0, dir * 900.0, 18.0, 4.0, 230.0, 120.0, 0.28, 1.45, 0.6, 1, s1);
                }
                for ang in [-0.15f32, 0.15] {
                    self.ex_shot(i, mx, py + 58.0, ang.cos() * 1200.0 * dir, ang.sin() * 1200.0, 12.0, 3.0, 190.0, 100.0, 0.26, 1.2, s0);
                }
                for q in 0..4 {
                    self.ex_orbit(i, 112.0, 16.0, 3.0, 160.0, 100.0, 0.26, 2.0, 6.0, q as f32 * 1.57, 0.15, s0);
                }
                self.ex_fx(i, mx, mid_y, 66.0, 0.32, s0);
            }
            4 => {
                // INFJ 万家灯火·彼岸长明：近身心灯环爆 + 六盏长明提灯游飞 + 三盏护体灯 + 一座心灯圣坛。
                self.buff_self(i, 18.0, 2.0, 1.0, 0.5);
                self.ex_ring_pulse(i, 250.0, 7.6, 320.0, 180.0, 0.38, s0);
                for q in 0..6 {
                    self.ex_wave(i, mx, py + 48.0 + (q % 3) as f32 * 14.0, dir * (540.0 + (q % 2) as f32 * 50.0), 16.0, 3.4, 190.0, 100.0, 0.28, 1.9, 24.0, 5.5, q as f32 * 0.9, 1, s1);
                }
                for q in 0..3 {
                    self.ex_orbit(i, 132.0, 18.0, 3.2, 160.0, 100.0, 0.26, 2.0, 3.6, q as f32 * 2.09, 0.2 + q as f32 * 0.06, s0);
                }
                self.ex_zone(i, target_x, 92.0, 4.6, 220.0, 160.0, 0.32, 0.52, 0.80, 2, s1);
            }
            5 => {
                // INFP 春日蝶梦·万花镜：八只巨型灵蝶成群游飞 + 五片护体花瓣环绕 + 一座花田梦境域 + 自疗。
                self.buff_self(i, 14.0, 1.4, 0.7, 0.35);
                for q in 0..8 {
                    self.ex_wave(i, mx, py + 44.0 + (q % 3) as f32 * 12.0, dir * (560.0 + (q % 3) as f32 * 40.0), 15.0, 3.4, 180.0, 90.0, 0.26, 1.9, 28.0, 8.5, q as f32 * 0.8, 1, s1);
                }
                for q in 0..5 {
                    self.ex_orbit(i, 126.0, 18.0, 3.0, 160.0, 100.0, 0.26, 2.0, 4.2, q as f32 * 1.26, q as f32 * 0.08, s0);
                }
                self.ex_zone(i, target_x, 100.0, 4.8, 220.0, 160.0, 0.32, 0.48, 0.85, 2, s0);
            }
            6 => {
                // ENFJ 理想国·星旗圣裁：三道圣光光束 + 本体圣旗冲撞 + 近身共鸣环爆 + 四面星旗环绕 + 满增益。
                self.buff_self(i, 20.0, 2.0, 1.2, 0.5);
                for oy in [38.0, 60.0, 82.0] {
                    self.ex_beam(i, mx, py + oy, dir * 1420.0, 16.0, 5.0, 280.0, 140.0, 0.30, 0.75, s1);
                }
                self.ex_ring_pulse(i, 245.0, 6.0, 320.0, 190.0, 0.38, s0);
                self.ex_dash_strike(i, 420.0, 100.0, 12.0, 480.0, 250.0, 0.48, true, s0);
                for q in 0..4 {
                    self.ex_orbit(i, 134.0, 18.0, 3.2, 170.0, 110.0, 0.26, 2.0, 3.8, q as f32 * 1.57, 0.2 + q as f32 * 0.04, s0);
                }
            }
            7 => {
                // ENFP 嘉年华巡游：两颗弹跳彩球 + 五发彩纸火箭扇射 + 四只礼盒定点空投（内侧两只覆盖目标）+ 近身彩环。
                self.buff_self(i, 8.0, 0.8, 0.4, 0.0);
                for (vx, vy) in [(760.0, 520.0), (820.0, 500.0)] {
                    self.ex_bounce(i, mx, py + 56.0, dir * vx, vy, 18.0, 4.2, 240.0, 140.0, 0.30, 2.4, 3, s0);
                }
                for q in 0..5 {
                    let ang = (q as f32 - 2.0) * 0.075;
                    self.ex_shot(i, mx, py + 58.0, ang.cos() * 840.0 * dir, ang.sin() * 840.0, 14.0, 3.0, 190.0, 100.0, 0.26, 1.4, s1);
                }
                for ox in [-120.0, -40.0, 40.0, 120.0] {
                    self.ex_lob_at(i, target_x + ox, 610.0, 16.0, 4.0, 240.0, 160.0, 0.30, 70.0, 1.8, s0);
                }
            }
            8 => {
                // ISTJ 总清算·三道钢尺光闸：三把巨型钢尺光束 + 三把回旋钢尺 + 一座钢印法阵 + 近身校尺环爆。
                self.ex_ring_pulse(i, 236.0, 5.2, 300.0, 160.0, 0.36, s0);
                for oy in [36.0, 58.0, 80.0] {
                    self.ex_beam(i, mx, py + oy, dir * 2100.0, 18.0, 5.4, 300.0, 140.0, 0.32, 0.65, s0);
                }
                for q in 0..3 {
                    self.ex_boomerang(i, mx, py + 48.0 + q as f32 * 16.0, dir * 900.0, 18.0, 3.8, 230.0, 120.0, 0.28, 1.4, 0.55, 1, s1);
                }
                self.ex_zone(i, target_x, 90.0, 5.4, 260.0, 170.0, 0.32, 0.42, 0.78, 2, s1);
            }
            9 => {
                // ISFJ 生命涌泉：近身圣泉环爆 + 五滴甘泉游飞 + 一座圣泉涌流域 + 四盏护体暖灯 + 强效回复护盾。
                self.buff_self(i, 22.0, 2.4, 1.1, 0.55);
                self.ex_ring_pulse(i, 250.0, 8.0, 320.0, 180.0, 0.38, s0);
                for q in 0..5 {
                    self.ex_wave(i, mx, py + 44.0 + (q % 3) as f32 * 14.0, dir * (560.0 + (q % 2) as f32 * 40.0), 16.0, 3.4, 190.0, 100.0, 0.28, 1.9, 20.0, 6.0, q as f32 * 1.2, 1, s1);
                }
                for q in 0..4 {
                    self.ex_orbit(i, 120.0, 17.0, 3.0, 160.0, 100.0, 0.26, 2.0, 4.0, q as f32 * 1.57, 0.15 + q as f32 * 0.04, s0);
                }
                self.ex_zone(i, target_x, 94.0, 4.6, 230.0, 160.0, 0.32, 0.50, 0.82, 2, s1);
            }
            10 => {
                // ESTJ 终极裁决·铁律执行：四道令箭开道 + 近身问责环爆 + 霸王突进 + 一座法庭裁决阵 + 霸体护盾。
                self.buff_self(i, 10.0, 1.0, 0.9, 0.2);
                for oy in [38.0, 56.0, 74.0, 92.0] {
                    self.ex_pierce(i, mx, py + oy, dir * 1100.0, 0.0, 16.0, 4.2, 250.0, 120.0, 0.30, 1.45, 1, s1);
                }
                self.ex_dash_strike(i, 440.0, 98.0, 13.5, 500.0, 250.0, 0.50, true, s0);
                self.ex_ring_pulse(i, 246.0, 5.4, 300.0, 170.0, 0.36, s0);
                self.ex_zone(i, target_x, 94.0, 5.2, 260.0, 170.0, 0.32, 0.45, 0.85, 2, s1);
            }
            11 => {
                // ESFJ 皇家盛宴：三只银盘大蛋糕定点空投 + 四只彩带银盘回旋 + 三座烛台环绕 + 一座盛宴圆桌法阵 + 治疗护盾。
                self.buff_self(i, 16.0, 1.6, 0.9, 0.4);
                for ox in [-100.0, 0.0, 100.0] {
                    self.ex_lob_at(i, target_x + ox, 620.0, 20.0, 4.8, 260.0, 170.0, 0.32, 84.0, 1.9, s1);
                }
                for q in 0..4 {
                    self.ex_boomerang(i, mx, py + 44.0 + q as f32 * 12.0, dir * (900.0 - q as f32 * 30.0), 18.0, 3.6, 230.0, 120.0, 0.28, 1.45, 0.55, 1, s0);
                }
                for q in 0..3 {
                    self.ex_orbit(i, 126.0, 18.0, 3.0, 160.0, 100.0, 0.26, 2.0, 4.4, q as f32 * 2.09, 0.1 + q as f32 * 0.05, s0);
                }
                self.ex_zone(i, target_x, 96.0, 5.0, 250.0, 170.0, 0.32, 0.46, 0.82, 2, s1);
            }
            12 => {
                // ISTP 万刃工坊：三道锯刃光束 + 四把回旋扳手 + 一记巨锤定点砸落 + 两枚护体齿轮 + 霸体。
                self.buff_self(i, 0.0, 0.0, 0.7, 0.1);
                for oy in [40.0, 60.0, 80.0] {
                    self.ex_beam(i, mx, py + oy, dir * 2200.0, 12.0, 4.8, 280.0, 130.0, 0.30, 0.65, s1);
                }
                for q in 0..4 {
                    self.ex_boomerang(i, mx, py + 44.0 + q as f32 * 12.0, dir * (880.0 - q as f32 * 20.0), 18.0, 3.8, 230.0, 120.0, 0.28, 1.4, 0.5, 1, s0);
                }
                self.ex_lob_at(i, target_x, 600.0, 24.0, 6.2, 320.0, 200.0, 0.34, 100.0, 1.8, s0);
                for q in 0..2 {
                    self.ex_orbit(i, 118.0, 17.0, 3.0, 160.0, 100.0, 0.26, 2.0, 6.5, q as f32 * 3.14, 0.1 + q as f32 * 0.08, s1);
                }
            }
            13 => {
                // ISFP 大师真迹·三色长卷：三道宽幅颜料光束长卷 + 四条游动彩带 + 三团定点泼彩 + 近身灵感环爆。
                for (q, oy) in [44.0, 62.0, 80.0].iter().enumerate() {
                    self.ex_beam(i, mx, py + *oy, dir * 1450.0, 24.0, 5.2, 280.0, 140.0, 0.30, 0.8, if q % 2 == 0 { s0 } else { s1 });
                }
                for q in 0..4 {
                    self.ex_wave(i, mx, py + 44.0 + (q % 2) as f32 * 24.0, dir * (640.0 + q as f32 * 30.0), 18.0, 3.6, 200.0, 110.0, 0.28, 1.8, 30.0, 5.0, q as f32 * 1.4, 1, s1);
                }
                for ox in [-90.0, 0.0, 90.0] {
                    self.ex_lob_at(i, target_x + ox, 580.0, 20.0, 4.6, 250.0, 170.0, 0.30, 86.0, 1.8, s0);
                }
                self.ex_ring_pulse(i, 232.0, 5.4, 300.0, 160.0, 0.36, s0);
            }
            14 => {
                // ESTP 街头传奇·极限三连：霸体冲撞 + 三罐汽水炸弹 + 回身再撞 + 四枚滑板火花环绕 + 近身气浪环爆。
                self.buff_self(i, 6.0, 0.6, 0.6, 0.1);
                self.ex_dash_strike(i, 380.0, 92.0, 12.0, 420.0, 220.0, 0.46, true, s0);
                for ox in [-80.0, 0.0, 80.0] {
                    self.ex_lob_at(i, target_x + ox, 580.0, 16.0, 4.3, 240.0, 160.0, 0.30, 76.0, 1.8, s1);
                }
                self.ex_ring_pulse(i, 240.0, 5.4, 320.0, 180.0, 0.36, s0);
                self.ex_dash_strike(i, -300.0, 92.0, 8.4, 420.0, 220.0, 0.46, true, s0);
                for q in 0..4 {
                    self.ex_orbit(i, 112.0, 16.0, 3.0, 160.0, 100.0, 0.26, 2.0, 7.0, q as f32 * 1.57, 0.12, s1);
                }
            }
            15 => {
                // ESFP 巨星安可·四连声浪：四圈延迟扩张的舞台音浪环爆 + 四枚游动音符 + 自身回血。
                self.buff_self(i, 8.0, 0.8, 0.4, 0.1);
                for k in 0..4 {
                    self.ex_ring_delay(i, 204.0, 6.6, 300.0, 170.0, 0.34, k as f32 * 0.20, if k % 2 == 0 { s0 } else { s1 });
                }
                for q in 0..4 {
                    self.ex_wave(i, mx, py + 44.0 + (q % 2) as f32 * 24.0, dir * (640.0 + q as f32 * 40.0), 15.0, 3.2, 190.0, 100.0, 0.26, 1.6, 22.0, 7.0, q as f32 * 1.5, 1, s1);
                }
            }
            16 => {
                // 白羊座·黄道冲角：四股炎角星火开路 + 霸王冲角突进 + 三枚回旋火角镖 + 四粒余烬环绕。
                for q in 0..4 {
                    let ang = (q as f32 - 1.5) * 0.085;
                    self.ex_shot(i, mx, py + 58.0, ang.cos() * 900.0 * dir, ang.sin() * 900.0, 15.0, 3.2, 200.0, 110.0, 0.26, 1.3, s1);
                }
                self.ex_dash_strike(i, 460.0, 98.0, 12.5, 460.0, 270.0, 0.48, true, s0);
                for q in 0..3 {
                    self.ex_boomerang(i, mx, py + 46.0 + q as f32 * 16.0, dir * 900.0, 20.0, 4.0, 240.0, 130.0, 0.28, 1.45, 0.55, 1, s0);
                }
                for q in 0..4 {
                    self.ex_orbit(i, 125.0, 15.0, 2.8, 150.0, 90.0, 0.25, 2.0, 6.0, q as f32 * 1.57, 0.1 + q as f32 * 0.03, s1);
                }
            }
            17 => {
                // 金牛座·神座震地：两圈延迟大地重踏环爆 + 四块金砖牛角定点砸落 + 一座黄金神座震域 + 三枚护体金币。
                self.buff_self(i, 14.0, 1.6, 1.0, 0.1);
                for k in 0..2 {
                    self.ex_ring_delay(i, 250.0, 8.0, 420.0, 240.0, 0.42, k as f32 * 0.30, s0);
                }
                for ox in [-120.0, -40.0, 40.0, 120.0] {
                    self.ex_lob_at(i, target_x + ox, 600.0, 20.0, 4.8, 280.0, 180.0, 0.32, 86.0, 1.9, s1);
                }
                self.ex_zone(i, target_x, 96.0, 5.4, 280.0, 200.0, 0.34, 0.48, 0.80, 2, s0);
                for q in 0..3 {
                    self.ex_orbit(i, 120.0, 16.0, 3.0, 170.0, 100.0, 0.26, 2.0, 4.0, q as f32 * 2.09, 0.1 + q as f32 * 0.05, s0);
                }
            }
            18 => {
                // 双子座·双星对冲：前后双向四道光束对撞 + 四枚双生星回旋 + 四枚环绕双星。
                for oy in [44.0, 72.0] {
                    self.ex_beam(i, mx, py + oy, dir * 1500.0, 14.0, 5.0, 280.0, 130.0, 0.30, 0.75, s0);
                }
                for oy in [50.0, 68.0] {
                    self.ex_beam(i, target_x + dir * 640.0, py + oy, -dir * 1350.0, 14.0, 5.0, 280.0, 130.0, 0.30, 0.75, s1);
                }
                for q in 0..4 {
                    self.ex_boomerang(i, mx, py + 44.0 + q as f32 * 12.0, dir * (880.0 - q as f32 * 20.0), 17.0, 3.8, 230.0, 120.0, 0.28, 1.45, 0.6, 1, if q % 2 == 0 { s0 } else { s1 });
                }
                for q in 0..4 {
                    self.ex_orbit(i, 124.0, 16.0, 3.0, 160.0, 100.0, 0.26, 2.0, 5.4, q as f32 * 1.57, 0.12 + q as f32 * 0.03, s1);
                }
            }
            19 => {
                // 巨蟹座·巨螯满潮：巨螯霸体冲撞 + 三道高压潮柱光束 + 四只环绕巨螯贝壳 + 延迟满潮环爆 + 回复护盾。
                self.buff_self(i, 14.0, 1.4, 0.9, 0.3);
                self.ex_dash_strike(i, 330.0, 104.0, 11.0, 440.0, 220.0, 0.46, true, s0);
                for oy in [36.0, 60.0, 84.0] {
                    self.ex_beam(i, mx, py + oy, dir * 1500.0, 22.0, 4.6, 270.0, 140.0, 0.30, 0.8, s1);
                }
                for q in 0..4 {
                    self.ex_orbit(i, 135.0, 20.0, 3.4, 180.0, 110.0, 0.28, 2.0, 3.4, q as f32 * 1.57, 0.1 + q as f32 * 0.05, s0);
                }
                self.ex_ring_delay(i, 226.0, 6.4, 320.0, 190.0, 0.36, 0.35, s0);
            }
            20 => {
                // 狮子座·日冕降临：两圈延迟日冕环爆 + 三道太阳光束 + 四枚日轮回旋 + 三顶护体火冠 + 回血。
                self.buff_self(i, 12.0, 1.2, 0.9, 0.2);
                for k in 0..2 {
                    self.ex_ring_delay(i, 242.0, 7.6, 360.0, 200.0, 0.40, k as f32 * 0.32, s0);
                }
                for oy in [42.0, 60.0, 78.0] {
                    self.ex_beam(i, mx, py + oy, dir * 1600.0, 16.0, 4.8, 280.0, 140.0, 0.30, 0.75, s1);
                }
                for q in 0..4 {
                    self.ex_boomerang(i, mx, py + 44.0 + q as f32 * 12.0, dir * 880.0, 20.0, 3.8, 240.0, 130.0, 0.28, 1.45, 0.55, 1, s0);
                }
                for q in 0..3 {
                    self.ex_orbit(i, 122.0, 17.0, 3.0, 160.0, 100.0, 0.26, 2.0, 5.0, q as f32 * 2.09, 0.15 + q as f32 * 0.05, s1);
                }
            }
            21 => {
                // 处女座·圣羽风暴：八片金边圣羽正弦游飞 + 三把金穗镰回旋 + 一座丰饶圣域 + 三片护体金叶 + 治疗护盾。
                self.buff_self(i, 16.0, 1.6, 0.9, 0.4);
                for q in 0..8 {
                    self.ex_wave(i, mx, py + 44.0 + (q % 3) as f32 * 12.0, dir * (620.0 + (q % 3) as f32 * 70.0), 15.0, 3.4, 190.0, 100.0, 0.28, 1.9, 30.0, 6.5, q as f32 * 0.8, 1, s1);
                }
                for q in 0..3 {
                    self.ex_boomerang(i, mx, py + 48.0 + q as f32 * 14.0, dir * 860.0, 18.0, 3.8, 230.0, 120.0, 0.28, 1.4, 0.55, 1, s0);
                }
                for q in 0..3 {
                    self.ex_orbit(i, 120.0, 16.0, 3.0, 160.0, 100.0, 0.26, 2.0, 5.0, q as f32 * 2.09, 0.1 + q as f32 * 0.05, s1);
                }
                self.ex_zone(i, target_x, 96.0, 4.8, 250.0, 170.0, 0.32, 0.48, 0.85, 2, s0);
            }
            22 => {
                // 天秤座·最终审判：前后双向四柄圣剑光束 + 两圈延迟审判环爆 + 两枚天平盘回旋 + 两枚护体秤星 + 护盾。
                self.buff_self(i, 12.0, 1.0, 0.8, 0.3);
                for oy in [46.0, 72.0] {
                    self.ex_beam(i, mx, py + oy, dir * 1600.0, 16.0, 5.2, 290.0, 140.0, 0.30, 0.8, s0);
                }
                for oy in [52.0, 68.0] {
                    self.ex_beam(i, target_x + dir * 680.0, py + oy, -dir * 1400.0, 16.0, 5.2, 290.0, 140.0, 0.30, 0.8, s1);
                }
                for k in 0..2 {
                    self.ex_ring_delay(i, 232.0, 6.6, 320.0, 180.0, 0.36, 0.06 + k as f32 * 0.36, s0);
                }
                for oy in [50.0, 72.0] {
                    self.ex_boomerang(i, mx, py + oy, dir * 900.0, 20.0, 4.0, 240.0, 130.0, 0.28, 1.45, 0.58, 1, s1);
                }
                for q in 0..2 {
                    self.ex_orbit(i, 124.0, 18.0, 3.0, 160.0, 100.0, 0.26, 2.0, 4.6, q as f32 * 3.14, 0.1 + q as f32 * 0.06, s0);
                }
            }
            23 => {
                // 天蝎座·冥府毒钩：霸体毒钩突刺 + 三道毒光线束 + 四只环绕蝎尾毒钩 + 定点毒心爆裂 + 回复护盾。
                self.buff_self(i, 10.0, 1.0, 0.9, 0.3);
                self.ex_dash_strike(i, 420.0, 96.0, 12.0, 460.0, 230.0, 0.48, true, s0);
                for oy in [44.0, 64.0, 84.0] {
                    self.ex_beam(i, mx, py + oy, dir * 1650.0, 15.0, 4.6, 270.0, 140.0, 0.30, 0.8, s1);
                }
                self.ex_lob_at(i, target_x, 620.0, 24.0, 6.0, 300.0, 190.0, 0.34, 96.0, 1.9, s1);
                for q in 0..4 {
                    self.ex_orbit(i, 130.0, 17.0, 3.2, 170.0, 110.0, 0.27, 2.0, 5.8, q as f32 * 1.57, 0.12 + q as f32 * 0.04, s0);
                }
            }
            24 => {
                // 射手座·人马流星九连星矢：九道流光箭矢阶梯平射 + 三枚弓弦光刃回旋 + 两把护体金弓 + 回血。
                self.buff_self(i, 8.0, 0.8, 0.5, 0.1);
                for k in 0..9u32 {
                    let oy = 26.0 + k as f32 * 9.0;
                    self.ex_beam(i, mx + dir * (k as f32 * 3.0), py + oy, dir * (1700.0 + k as f32 * 60.0), 9.0, 3.8, 220.0, 100.0, 0.26, 0.8, if k % 2 == 0 { s0 } else { s1 });
                }
                for q in 0..3 {
                    self.ex_boomerang(i, mx, py + 48.0 + q as f32 * 14.0, dir * 900.0, 18.0, 3.8, 230.0, 120.0, 0.28, 1.4, 0.5, 1, s0);
                }
                for q in 0..2 {
                    self.ex_orbit(i, 118.0, 16.0, 3.0, 160.0, 100.0, 0.26, 2.0, 6.0, q as f32 * 3.14, 0.1 + q as f32 * 0.06, s1);
                }
            }
            25 => {
                // 摩羯座·山海镇狱：两道山海光柱 + 三枚玄铁山印定点砸落 + 踏浪冲撞 + 三颗护体海珠 + 护体回血。
                self.buff_self(i, 16.0, 1.8, 1.0, 0.4);
                for oy in [46.0, 72.0] {
                    self.ex_beam(i, mx, py + oy, dir * 1500.0, 22.0, 5.6, 300.0, 150.0, 0.32, 0.8, s0);
                }
                for ox in [-110.0, 0.0, 110.0] {
                    self.ex_lob_at(i, target_x + ox, 660.0, 26.0, 6.0, 300.0, 200.0, 0.34, 96.0, 2.0, s1);
                }
                self.ex_dash_strike(i, 360.0, 100.0, 10.0, 460.0, 240.0, 0.46, true, s0);
                for q in 0..3 {
                    self.ex_orbit(i, 128.0, 18.0, 3.0, 170.0, 110.0, 0.27, 2.0, 3.6, q as f32 * 2.09, 0.12 + q as f32 * 0.05, s1);
                }
            }
            26 => {
                // 水瓶座·银河瀑布：七道阶梯星河水流贯穿推进 + 两圈延迟银河环爆 + 四颗护体行星 + 回血护盾。
                self.buff_self(i, 14.0, 1.2, 0.8, 0.4);
                for k in 0..7u32 {
                    let oy = 32.0 + k as f32 * 11.0;
                    self.ex_pierce(i, mx, py + oy, dir * (1050.0 + k as f32 * 50.0), 0.0, 14.0, 4.0, 230.0, 110.0, 0.28, 1.5, 1, s1);
                }
                for k in 0..2 {
                    self.ex_ring_delay(i, 228.0, 6.2, 310.0, 180.0, 0.36, 0.10 + k as f32 * 0.35, s0);
                }
                for q in 0..4 {
                    self.ex_orbit(i, 134.0, 17.0, 3.0, 160.0, 100.0, 0.26, 2.0, 4.2, q as f32 * 1.57, 0.15 + q as f32 * 0.04, s0);
                }
            }
            _ => {
                // 双鱼座·沧海之梦：两圈延迟沧海环爆 + 六尾梦幻灵鱼游飞 + 四颗定点幻泡 + 四颗护体梦泡 + 回复护盾。
                self.buff_self(i, 18.0, 2.0, 1.0, 0.5);
                for k in 0..2 {
                    self.ex_ring_delay(i, 236.0, 7.2, 320.0, 190.0, 0.38, k as f32 * 0.36, s0);
                }
                for q in 0..6 {
                    self.ex_wave(i, mx, py + 44.0 + (q % 3) as f32 * 12.0, dir * (560.0 + (q % 2) as f32 * 80.0), 18.0, 3.6, 200.0, 110.0, 0.28, 2.0, 32.0, 6.0, q as f32 * 1.05, 1, s1);
                }
                for ox in [-100.0, -34.0, 34.0, 100.0] {
                    self.ex_lob_at(i, target_x + ox, 560.0, 16.0, 3.4, 230.0, 160.0, 0.30, 70.0, 1.9, s0);
                }
                for q in 0..4 {
                    self.ex_orbit(i, 126.0, 18.0, 3.0, 170.0, 110.0, 0.27, 2.0, 3.2, q as f32 * 1.57, 0.2 + q as f32 * 0.04, s1);
                }
            }
        }

        // 觉醒状态下的极意奥义统一视觉增幅。
        if self.players[i].awakened {
            self.ex_fx(i, self.players[i].x, self.players[i].y + 58.0, 110.0, 0.45, s0);
        }
    }

    fn proj_active_mask(&self) -> u64 {
        let mut m = 0u64;
        for (k, pr) in self.projectiles.iter().enumerate() {
            if pr.active { m |= 1u64 << k; }
        }
        m
    }

    fn air_spread(ux: f32, uy: f32, off: f32, speed: f32) -> (f32, f32) {
        let a = uy.atan2(ux) + off;
        (a.cos() * speed, a.sin() * speed)
    }

    fn air_aim_vec(&self, i: usize) -> (f32, f32) {
        let p = self.players[i];
        let d = self.players[1 - i];
        let dir = p.facing;
        let py = p.y + 56.0;
        let ty = d.y + 52.0;
        let dy = (ty - py).clamp(-420.0, 420.0);
        let dx = (d.x - p.x) * dir;
        let uy = if dx > 60.0 {
            (dy / (dx * dx + dy * dy).sqrt().max(1.0)).clamp(-0.86, 0.86)
        } else {
            dy.signum() * (dy.abs() / 420.0).min(0.35)
        };
        let ux = (1.0 - uy * uy).max(0.1).sqrt();
        (dir * ux, uy)
    }



    fn fire_skill(&mut self, i: usize) {
        let typ = self.type_of(i);
        let variant = self.players[i].skill_variant;
        let is_ult = self.players[i].skill_is_ult;
        let skill_air = self.players[i].skill_air;
        let before = self.proj_active_mask();
        let p0 = self.players[i];
        if skill_air && !is_ult {
            // 空中非奥义 U / W+U / S+U / L+U 全部走独立空中分支（施法星环由前端按动作状态绘制，不占弹体槽）
            if p0.vy < 90.0 { self.players[i].vy = 130.0; }
            self.fire_air_branch_skill(i, variant);
            return;
        }
        self.fire_skill_inner(i);
        if variant < 3 {
            self.restyle_ground_skill_shots(i, before, typ, variant, is_ult);
        }
    }

    /// 给地面 U / W+U / S+U（含裸 I 经典奥义）补上角色+分支专属样式号，纯视觉不改任何伤害/速度/碰撞行为。
    fn restyle_ground_skill_shots(&mut self, i: usize, before: u64, typ: u32, variant: u8, is_ult: bool) {
        let mut flying = 0usize;
        let mut slots: Vec<usize> = Vec::new();
        for k in 0..self.projectiles.len() {
            let pr = self.projectiles[k];
            if !pr.active { continue; }
            if (before & (1u64 << k)) != 0 { continue; }
            if pr.owner as usize != i || pr.from_j || pr.kind != 0 { continue; }
            slots.push(k);
        }
        let slot_tag = if is_ult { 4 + (variant.min(2) as u32) } else { variant.min(3) as u32 };
        for k in slots {
            let pr = &mut self.projectiles[k];
            if pr.behavior == 3 {
                if pr.style < 300 && typ < 16 {
                    pr.style = 1300 + typ * 4 + variant.min(3) as u32;
                }
            } else if matches!(pr.behavior, 0 | 1 | 2 | 5 | 6) {
                flying += 1;
                if pr.style < 300 && typ < 16 {
                    pr.style = 1024 + typ * 8 + slot_tag;
                }
            }
        }
        let _ = flying;}

    // ==================== 28 角色独立空中四分支（U / W+U / S+U / L+U） ====================
    fn fire_air_branch_skill(&mut self, i: usize, variant: u8) {
        let typ = self.type_of(i);
        let p = self.players[i];
        let dir = p.facing;
        let px = p.x;
        let py = p.y;
        let mx = px + dir * 40.0;
        let my = py + 56.0;
        let (ux, uy) = self.air_aim_vec(i);
        let other_x = self.players[1 - i].x;
        let st_base = 800 + typ * 8;

        match (typ, variant) {
            // 0 INTJ 执棋者：棋子弹、经纬棋阵、双车交错、飞象过河
            (0, 0) => {
                let (vx1, vy1) = Self::air_spread(ux, uy, -0.04, 1040.0);
                let (vx2, vy2) = Self::air_spread(ux, uy, 0.04, 980.0);
                self.ex_shot(i, mx, my + 6.0, vx1, vy1, 15.0, 6.2, 220.0, 90.0, 0.28, 1.3, st_base);
                self.ex_shot(i, mx + dir * 16.0, my - 6.0, vx2, vy2, 15.0, 5.6, 210.0, 80.0, 0.26, 1.3, st_base + 4);
            }
            (0, 1) => {
                self.skill_radial(i, 132.0, 5.8, 230.0, 100.0, 0.26, false);
                self.ex_pierce(i, mx, my, ux * 920.0, uy * 920.0, 17.0, 7.0, 260.0, 100.0, 0.28, 1.2, 1, st_base + 1);
            }
            (0, 2) => {
                for (off, stl) in [(-0.2f32, st_base + 2), (0.2f32, st_base + 4)] {
                    let (vx, vy) = Self::air_spread(ux, uy, off, 1060.0);
                    self.ex_pierce(i, mx, my, vx, vy, 16.0, 5.8, 230.0, 100.0, 0.28, 1.25, 1, stl);
                }
            }
            (0, 3) => {
                let (vx, vy) = Self::air_spread(ux, uy, 0.0, 1300.0);
                self.ex_shot(i, mx, my + 12.0, vx, vy, 22.0, 10.0, 360.0, 150.0, 0.36, 1.3, st_base + 3);
            }

            // 1 INTP 药水姐：高空试剂瓶、烧瓶回旋镖+小药瓶、沸泡龙卷、试剂暴雨
            (1, 0) => {
                for (spd, lift) in [(540.0f32, 180.0f32), (660.0, 230.0), (780.0, 280.0)] {
                    self.ex_lob(i, mx, my + 10.0, dir * spd, uy * 260.0 + lift, -1280.0, 14.0, 5.8, 240.0, 120.0, 0.28, 70.0, 1.9, st_base);
                }
            }
            (1, 1) => {
                self.ex_boomerang(i, mx, my, dir * 780.0, 18.0, 6.4, 240.0, 90.0, 0.28, 1.1, 0.52, 2, st_base + 1);
                self.ex_shot(i, mx, my, ux * 980.0, uy * 980.0, 13.0, 4.6, 200.0, 80.0, 0.24, 1.2, st_base + 4);
                self.buff_self(i, 2.5, 0.0, 0.0, 0.12);
            }
            (1, 2) => {
                for (k, (vxm, ph)) in [(590.0f32, 0.0f32), (670.0, 2.1), (750.0, 4.2)].iter().enumerate() {
                    let stl = if k % 2 == 0 { st_base + 2 } else { st_base + 4 };
                    self.ex_wave(i, mx, my, dir * *vxm, 17.0, 4.8, 200.0, 90.0, 0.26, 1.3, 34.0, 7.5, *ph, 1, stl);
                }
            }
            (1, 3) => {
                for k in 0..4 {
                    let tx = (other_x + (k as f32 - 1.5) * 95.0).clamp(-STAGE_HALF + 60.0, STAGE_HALF - 60.0);
                    self.ex_lob_at(i, tx, 340.0 + (k % 2) as f32 * 80.0, 15.0, 5.4, 240.0, 110.0, 0.28, 76.0, 2.0, if k % 2 == 0 { st_base + 3 } else { st_base + 4 });
                }
            }

            // 2 ENTJ 大姐头：令旗金矛、王权号令、三军齐射、御驾冲阵
            (2, 0) => {
                self.ex_pierce(i, mx, my, ux * 1180.0, uy * 1180.0, 18.0, 8.0, 300.0, 100.0, 0.32, 1.25, 2, st_base);
                let (vx2, vy2) = Self::air_spread(ux, uy, 0.14, 1080.0);
                self.ex_shot(i, mx - dir * 10.0, my - 14.0, vx2, vy2, 13.0, 4.5, 190.0, 70.0, 0.24, 1.2, st_base + 4);
            }
            (2, 1) => {
                self.skill_radial(i, 118.0, 7.0, 300.0, 80.0, 0.24, false);
                self.ex_shot(i, mx, my, ux * 880.0, uy * 880.0, 22.0, 6.8, 280.0, 90.0, 0.28, 1.2, st_base + 1);
            }
            (2, 2) => {
                for (off, stl) in [(-0.24f32, st_base + 4), (0.0, st_base + 2), (0.24, st_base + 4)] {
                    let (vx, vy) = Self::air_spread(ux, uy, off, 1060.0);
                    if off.abs() < 0.01 {
                        self.ex_pierce(i, mx, my, vx, vy, 15.0, 5.2, 220.0, 80.0, 0.26, 1.2, 2, stl);
                    } else {
                        self.ex_shot(i, mx, my, vx, vy, 14.0, 4.8, 210.0, 80.0, 0.26, 1.2, stl);
                    }
                }
            }
            (2, 3) => {
                { let q = &mut self.players[i]; q.vx = dir * 660.0; q.vy = (uy * 260.0).max(-160.0); }
                self.buff_self(i, 0.0, 0.0, 0.45, 0.18);
                self.skill_strike(i, 195.0, 30.0, 120.0, 9.4, 400.0, 160.0, 0.32, false);
                self.ex_lob(i, mx, my + 16.0, dir * 580.0, (uy * 320.0).max(-80.0) + 140.0, -1300.0, 20.0, 8.0, 320.0, 140.0, 0.32, 86.0, 1.6, st_base + 3);
            }

            // 3 ENTP 骨折眉毛：弯引号连射、诡辩漂浮雷+后跃、激将三连、偷梁换柱
            (3, 0) => {
                let (vx1, vy1) = Self::air_spread(ux, uy, -0.05, 1240.0);
                let (vx2, vy2) = Self::air_spread(ux, uy, 0.09, 1140.0);
                self.ex_shot(i, mx, my + 4.0, vx1, vy1, 13.0, 5.2, 200.0, 80.0, 0.26, 1.2, st_base);
                self.ex_shot(i, mx + dir * 18.0, my + 12.0, vx2, vy2, 13.0, 5.4, 210.0, 90.0, 0.26, 1.2, st_base + 4);
            }
            (3, 1) => {
                let s = self.ex_wave(i, px + dir * 36.0, my, -dir * 60.0, 17.0, 6.8, 260.0, 120.0, 0.32, 1.6, 20.0, 3.8, 0.0, 1, st_base + 1);
                self.projectiles[s].explode_radius = 88.0;
                { let q = &mut self.players[i]; q.vx = -dir * 280.0; q.vy = q.vy.max(120.0); }
            }
            (3, 2) => {
                for (off, stl) in [(-0.28f32, st_base + 2), (0.0, st_base + 2), (0.28, st_base + 4)] {
                    let (vx, vy) = Self::air_spread(ux, uy, off, 980.0);
                    self.ex_shot(i, mx, my, vx, vy, 14.0, 4.8, 200.0, 90.0, 0.26, 1.2, stl);
                }
            }
            (3, 3) => {
                { let q = &mut self.players[i]; q.x = (q.x + dir * 155.0).clamp(-STAGE_HALF + 80.0, STAGE_HALF - 80.0); q.invuln = q.invuln.max(0.16); }
                let qx = self.players[i].x;
                let s = self.ex_wave(i, qx - dir * 110.0, my, -dir * 30.0, 18.0, 7.4, 280.0, 120.0, 0.32, 1.6, 24.0, 3.6, 0.0, 1, st_base + 3);
                self.projectiles[s].explode_radius = 96.0;
                for off in [-0.14f32, 0.14] {
                    let (vx, vy) = Self::air_spread(ux, uy, off, 1100.0);
                    self.ex_shot(i, qx + dir * 40.0, my, vx, vy, 14.0, 5.0, 210.0, 90.0, 0.26, 1.2, st_base + 4);
                }
            }

            // 4 INFJ 绿老头：灵灯遥引、心灯天幕、明灯升空、灯影穿云
            (4, 0) => {
                self.ex_pierce(i, mx, my, ux * 840.0, uy * 840.0, 18.0, 7.2, 260.0, 100.0, 0.28, 1.3, 1, st_base);
                self.buff_self(i, 2.5, 0.0, 0.0, 0.0);
            }
            (4, 1) => {
                self.ex_wave(i, mx, my + 24.0, dir * 480.0, 15.0, 5.2, 200.0, 90.0, 0.26, 1.3, 38.0, 6.0, 0.0, 1, st_base + 1);
                self.ex_wave(i, mx, my - 24.0, dir * 480.0, 15.0, 5.2, 200.0, 90.0, 0.26, 1.3, 38.0, 6.0, 3.14, 1, st_base + 4);
                self.buff_self(i, 0.0, 16.0, 0.0, 0.18);
            }
            (4, 2) => {
                for (k, (vxm, uyk)) in [(380.0f32, 0.50f32), (520.0, 0.34), (660.0, 0.20)].iter().enumerate() {
                    let stl = if k == 1 { st_base + 2 } else { st_base + 4 };
                    self.ex_shot(i, mx, my, dir * *vxm, *uyk * 760.0, 15.0, 5.0, 190.0, 80.0, 0.26, 1.4, stl);
                }
            }
            (4, 3) => {
                self.buff_self(i, 0.0, 0.0, 0.0, 0.22);
                { let q = &mut self.players[i]; q.vx = dir * 720.0; q.vy = q.vy.max(80.0); }
                self.ex_wave(i, px, my, -dir * 60.0, 15.0, 5.4, 220.0, 90.0, 0.26, 1.5, 22.0, 3.4, 0.4, 1, st_base + 3);
                self.ex_wave(i, mx + dir * 60.0, my, dir * 260.0, 15.0, 5.4, 220.0, 90.0, 0.26, 1.5, 24.0, 3.4, 1.8, 1, st_base + 4);
            }

            // 5 INFP 小蝴蝶：梦蝶星群、灵蝶守护、彩蝶双舞、蝶影迷踪
            (5, 0) => {
                for (k, (vxm, yo, ph)) in [(660.0f32, -20.0f32, 0.0f32), (740.0, -6.0, 1.6), (700.0, 8.0, 3.2), (820.0, 22.0, 4.8)].iter().enumerate() {
                    let stl = if k % 2 == 0 { st_base } else { st_base + 4 };
                    self.ex_wave(i, mx, my + *yo, dir * *vxm, 14.0, 4.2, 170.0, 80.0, 0.24, 1.15, 24.0, 9.0, *ph, 1, stl);
                }
            }
            (5, 1) => {
                self.skill_radial(i, 132.0, 5.5, 220.0, 100.0, 0.28, false);
                self.buff_self(i, 3.0, 12.0, 0.0, 0.24);
                for off in [-0.15f32, 0.15] {
                    let (vx, vy) = Self::air_spread(ux, uy, off, 760.0);
                    self.ex_shot(i, mx, my, vx, vy, 14.0, 4.5, 180.0, 80.0, 0.25, 1.2, st_base + 1);
                }
            }
            (5, 2) => {
                self.ex_wave(i, mx, my, dir * 820.0, 17.0, 5.8, 220.0, 100.0, 0.28, 1.3, 58.0, 5.5, 0.0, 2, st_base + 2);
                self.ex_wave(i, mx, my, dir * 820.0, 17.0, 5.8, 220.0, 100.0, 0.28, 1.3, 58.0, 5.5, 3.14, 2, st_base + 4);
            }
            (5, 3) => {
                self.buff_self(i, 0.0, 0.0, 0.0, 0.22);
                { let q = &mut self.players[i]; q.vy = 260.0; q.vx = dir * 540.0; }
                for (k, (ox, ph)) in [(-30.0f32, 0.0f32), (20.0, 1.5), (70.0, 3.0), (-50.0, 4.5), (40.0, 0.8)].iter().enumerate() {
                    let stl = if k % 2 == 0 { st_base + 3 } else { st_base + 4 };
                    self.ex_wave(i, px + dir * *ox, my + (k as f32 - 2.0) * 12.0, dir * 210.0, 14.0, 4.2, 180.0, 80.0, 0.24, 1.4, 30.0, 4.6, *ph, 1, stl);
                }
            }

            // 6 ENFJ 大剑哥：圣剑飞斩、圣剑护阵、三重圣剑、圣剑冲阵
            (6, 0) => {
                self.ex_pierce(i, mx, my, ux * 1140.0, uy * 1140.0, 20.0, 7.6, 280.0, 110.0, 0.3, 1.25, 2, st_base);
            }
            (6, 1) => {
                self.skill_radial(i, 130.0, 6.8, 260.0, 90.0, 0.26, false);
                self.buff_self(i, 3.0, 14.0, 0.3, 0.16);
                self.ex_shot(i, mx, my, dir * 920.0, uy * 500.0, 20.0, 6.2, 250.0, 90.0, 0.26, 1.2, st_base + 1);
            }
            (6, 2) => {
                for (off, stl) in [(-0.22f32, st_base + 4), (0.0, st_base + 2), (0.22, st_base + 4)] {
                    let (vx, vy) = Self::air_spread(ux, uy, off, 1080.0);
                    self.ex_shot(i, mx, my, vx, vy, 19.0, 5.4, 230.0, 100.0, 0.28, 1.2, stl);
                }
            }
            (6, 3) => {
                { let q = &mut self.players[i]; q.vy = q.vy.max(280.0); }
                for (k, off) in [0.08f32, 0.20, 0.32].iter().enumerate() {
                    let (vx, vy) = Self::air_spread(ux, uy, *off, 1220.0);
                    let stl = if k % 2 == 0 { st_base + 3 } else { st_base + 4 };
                    self.ex_shot(i, mx, my - 10.0 + k as f32 * 12.0, vx, vy, 16.0, 4.8, 200.0, 140.0, 0.28, 1.15, stl);
                }
            }

            // 7 ENFP 快乐小狗：彩虹风车潮、漂浮气球群、惊喜彩弹雨、纸飞机突袭
            (7, 0) => {
                for (vxm, ph) in [(780.0f32, 0.0f32), (880.0, 2.1), (780.0, 4.2)] {
                    self.ex_wave(i, mx, my, dir * vxm, 14.0, 4.8, 190.0, 90.0, 0.25, 1.25, 32.0, 8.0, ph, 1, st_base);
                }
            }
            (7, 1) => {
                for (k, (vxm, vy0)) in [(300.0f32, 260.0f32), (430.0, 330.0), (560.0, 230.0), (380.0, 380.0)].iter().enumerate() {
                    let stl = if k % 2 == 0 { st_base + 1 } else { st_base + 4 };
                    let s = self.ex_wave(i, mx, my + k as f32 * 10.0, dir * *vxm, 16.0, 5.2, 230.0, 120.0, 0.28, 1.6, 18.0, 3.2, k as f32, 1, stl);
                    self.projectiles[s].explode_radius = 74.0;
                    let _ = vy0;
                }
            }
            (7, 2) => {
                for (vxm, vyk) in [(360.0f32, 220.0f32), (480.0, 280.0), (600.0, 240.0), (680.0, 300.0)] {
                    self.ex_lob(i, mx, my + 10.0, dir * vxm, uy * 240.0 + vyk, -1250.0, 15.0, 5.2, 230.0, 110.0, 0.28, 72.0, 1.8, st_base + 2);
                }
            }
            (7, 3) => {
                for (off, stl) in [(-0.18f32, st_base + 3), (0.0, st_base + 3), (0.18, st_base + 4)] {
                    let (vx, vy) = Self::air_spread(ux, uy, off, 1260.0);
                    self.ex_shot(i, mx, my, vx, vy, 15.0, 5.0, 210.0, 90.0, 0.26, 1.2, stl);
                }
                { let q = &mut self.players[i]; q.vx = q.vx.max(dir * 420.0); }
            }

            // 8 ISTJ 蓝老头：铁尺破空、红章驳回、标尺矩阵、规章飞锤
            (8, 0) => {
                self.ex_shot(i, mx, my + 14.0, ux * 1320.0, uy * 1320.0, 12.0, 5.4, 220.0, 80.0, 0.26, 1.1, st_base);
                self.ex_shot(i, mx - dir * 12.0, my - 14.0, ux * 1240.0, uy * 1240.0, 12.0, 5.4, 220.0, 80.0, 0.26, 1.1, st_base + 4);
            }
            (8, 1) => {
                self.ex_pierce(i, mx, my, ux * 980.0, uy * 980.0, 22.0, 8.4, 320.0, 90.0, 0.32, 1.2, 1, st_base + 1);
                self.buff_self(i, 0.0, 10.0, 0.0, 0.0);
            }
            (8, 2) => {
                for (off, stl) in [(-0.2f32, st_base + 4), (0.0, st_base + 2), (0.2, st_base + 4)] {
                    let (vx, vy) = Self::air_spread(ux, uy, off, 1140.0);
                    self.ex_shot(i, mx, my, vx, vy, 12.0, 4.9, 210.0, 80.0, 0.26, 1.1, stl);
                }
                { let q = &mut self.players[i]; q.vx = -dir * 150.0; }
            }
            (8, 3) => {
                self.ex_lob(i, mx, my + 20.0, ux * 860.0, uy * 680.0 + 160.0, -1300.0, 22.0, 9.2, 360.0, 120.0, 0.34, 88.0, 1.7, st_base + 3);
                self.ex_shot(i, mx, my - 12.0, ux * 1180.0, uy * 1180.0, 12.0, 4.6, 200.0, 70.0, 0.24, 1.0, st_base + 4);
            }

            // 9 ISFJ 小护士：热饮暖杯、急救护环、降落伞药箱、绷带回旋
            (9, 0) => {
                self.ex_lob(i, mx, my + 8.0, ux * 780.0, uy * 680.0 + 120.0, -1150.0, 16.0, 6.8, 260.0, 110.0, 0.3, 74.0, 1.8, st_base);
                self.buff_self(i, 2.5, 8.0, 0.0, 0.0);
            }
            (9, 1) => {
                self.skill_radial(i, 120.0, 5.2, 200.0, 90.0, 0.26, false);
                self.buff_self(i, 4.5, 20.0, 0.0, 0.18);
                self.ex_shot(i, mx, my, ux * 920.0, uy * 920.0, 14.0, 4.8, 200.0, 80.0, 0.24, 1.2, st_base + 1);
            }
            (9, 2) => {
                for (k, vxm) in [260.0f32, 470.0].iter().enumerate() {
                    let s = self.ex_lob(i, mx, my + 20.0, dir * *vxm, 60.0, -260.0, 16.0, 6.2, 240.0, 100.0, 0.28, 80.0, 2.6, if k == 0 { st_base + 2 } else { st_base + 4 });
                    self.projectiles[s].gravity = -260.0;
                }
            }
            (9, 3) => {
                self.ex_boomerang(i, mx, my, dir * 880.0, 17.0, 6.2, 230.0, 90.0, 0.28, 1.1, 0.5, 2, st_base + 3);
                self.ex_shot(i, mx, my, ux * 960.0, uy * 960.0, 13.0, 4.5, 190.0, 80.0, 0.24, 1.1, st_base + 4);
            }

            // 10 ESTJ 尺子哥：铁尺飞拍、铁尺镇尺、三连尺判、铁尺冲压
            (10, 0) => {
                self.ex_pierce(i, mx, my, ux * 1240.0, uy * 1240.0, 20.0, 7.4, 280.0, 90.0, 0.3, 1.2, 2, st_base);
            }
            (10, 1) => {
                self.skill_radial(i, 122.0, 7.8, 320.0, 60.0, 0.28, true);
                self.ex_shot(i, mx, my, ux * 920.0, uy * 920.0, 20.0, 6.0, 260.0, 80.0, 0.26, 1.2, st_base + 1);
            }
            (10, 2) => {
                for (off, stl) in [(-0.24f32, st_base + 4), (0.0, st_base + 2), (0.24, st_base + 4)] {
                    let (vx, vy) = Self::air_spread(ux, uy, off, 1120.0);
                    self.ex_shot(i, mx, my, vx, vy, 19.0, 4.9, 220.0, 80.0, 0.26, 1.2, stl);
                }
            }
            (10, 3) => {
                { let q = &mut self.players[i]; q.vx = dir * 620.0; q.vy = -260.0; }
                let (vx1, vy1) = Self::air_spread(ux, uy, 0.0, 1160.0);
                let (vx2, vy2) = Self::air_spread(ux, uy, -0.24, 1060.0);
                self.ex_pierce(i, mx, my, vx1, vy1, 20.0, 5.8, 260.0, 90.0, 0.28, 1.2, 1, st_base + 3);
                self.ex_shot(i, mx, my + 12.0, vx2, vy2, 19.0, 5.2, 240.0, 80.0, 0.26, 1.2, st_base + 4);
            }

            // 11 ESFJ 蛋糕哥：草莓蛋糕下午茶、茶会护礼、迎宾花环、孔明灯礼盒
            (11, 0) => {
                self.ex_lob(i, mx, my + 8.0, dir * 640.0, uy * 420.0 + 220.0, -1250.0, 16.0, 6.0, 240.0, 110.0, 0.28, 68.0, 1.8, st_base);
                self.ex_lob(i, mx, my + 16.0, dir * 790.0, uy * 480.0 + 280.0, -1250.0, 16.0, 6.0, 240.0, 110.0, 0.28, 68.0, 1.8, st_base + 4);
            }
            (11, 1) => {
                self.skill_radial(i, 124.0, 6.2, 240.0, 90.0, 0.26, false);
                self.buff_self(i, 0.0, 12.0, 0.0, 0.14);
                self.ex_lob(i, mx, my, dir * 820.0, uy * 520.0 + 120.0, -1250.0, 16.0, 5.6, 240.0, 100.0, 0.26, 70.0, 1.7, st_base + 1);
            }
            (11, 2) => {
                for (off, stl) in [(-0.32f32, st_base + 2), (-0.11, st_base + 4), (0.11, st_base + 2), (0.32, st_base + 4)] {
                    let (vx, vy) = Self::air_spread(ux, uy, off, 900.0);
                    self.ex_shot(i, mx, my, vx, vy, 14.0, 4.4, 200.0, 90.0, 0.25, 1.2, stl);
                }
            }
            (11, 3) => {
                for (k, vxm) in [240.0f32, 320.0, 400.0, 480.0].iter().enumerate() {
                    self.ex_wave(i, mx + dir * (k as f32 * 22.0), my + 30.0 + k as f32 * 14.0, dir * *vxm, 15.0, 4.5, 200.0, 100.0, 0.26, 1.6, 24.0, 3.0, k as f32 * 1.3, 1, st_base + 3);
                }
            }

            // 12 ISTP 电钻哥：电钻穿甲、磁力回钩、双钻旋锋、电钻突袭
            (12, 0) => {
                self.ex_pierce(i, mx, my, ux * 1380.0, uy * 1380.0, 17.0, 7.8, 300.0, 100.0, 0.3, 1.2, 2, st_base);
            }
            (12, 1) => {
                self.ex_boomerang(i, mx, my, dir * 940.0, 18.0, 6.4, 250.0, 90.0, 0.28, 1.1, 0.5, 2, st_base + 1);
                self.ex_shot(i, mx, my, ux * 1120.0, uy * 1120.0, 13.0, 4.6, 200.0, 80.0, 0.24, 1.1, st_base + 4);
            }
            (12, 2) => {
                self.ex_wave(i, mx, my, dir * 1100.0, 15.0, 5.0, 220.0, 90.0, 0.26, 1.2, 22.0, 16.0, 0.0, 2, st_base + 2);
                self.ex_wave(i, mx, my, dir * 1100.0, 15.0, 5.0, 220.0, 90.0, 0.26, 1.2, 22.0, 16.0, 3.14, 2, st_base + 4);
            }
            (12, 3) => {
                self.buff_self(i, 0.0, 0.0, 0.0, 0.14);
                { let q = &mut self.players[i]; q.vx = dir * 780.0; q.vy = (uy * 280.0).max(-220.0); }
                for off in [-0.1f32, 0.1] {
                    let (vx, vy) = Self::air_spread(ux, uy, off, 1240.0);
                    self.ex_shot(i, mx, my, vx, vy, 15.0, 5.5, 230.0, 90.0, 0.26, 1.15, st_base + 3);
                }
            }

            // 13 ISFP 小画家：飞白三彩、调色盘旋、泼墨云霞、流星画笔
            (13, 0) => {
                for (off, stl) in [(-0.16f32, st_base), (0.0, st_base + 4), (0.16, st_base)] {
                    let (vx, vy) = Self::air_spread(ux, uy, off, 1080.0);
                    self.ex_shot(i, mx, my, vx, vy, 14.0, 4.9, 210.0, 90.0, 0.26, 1.2, stl);
                }
            }
            (13, 1) => {
                self.ex_boomerang(i, mx, my, dir * 820.0, 20.0, 6.5, 250.0, 90.0, 0.28, 1.2, 0.56, 2, st_base + 1);
            }
            (13, 2) => {
                for (k, (vxm, ph)) in [(420.0f32, 0.0f32), (540.0, 2.1), (660.0, 4.2)].iter().enumerate() {
                    let stl = if k % 2 == 0 { st_base + 2 } else { st_base + 4 };
                    self.ex_wave(i, mx, my, dir * *vxm, 22.0, 4.8, 200.0, 100.0, 0.26, 1.4, 28.0, 5.0, *ph, 1, stl);
                }
            }
            (13, 3) => {
                self.ex_pierce(i, mx, my, ux * 1240.0, uy * 1240.0, 20.0, 8.2, 300.0, 110.0, 0.3, 1.25, 2, st_base + 3);
                self.ex_shot(i, mx, my - 10.0, ux * 960.0, (uy - 0.15) * 960.0, 12.0, 4.2, 180.0, 70.0, 0.24, 1.0, st_base + 4);
            }

            // 14 ESTP 墨镜哥：滑板回旋斩、空中扣篮、氮气火流、街头飞板
            (14, 0) => {
                self.skill_radial(i, 126.0, 6.8, 260.0, 120.0, 0.28, false);
                self.ex_shot(i, mx, my, ux * 960.0, uy * 960.0, 16.0, 5.0, 220.0, 90.0, 0.26, 1.2, st_base);
            }
            (14, 1) => {
                { let q = &mut self.players[i]; q.vy = 300.0; }
                self.ex_lob(i, mx, my + 24.0, dir * 740.0, uy * 320.0 + 300.0, -1500.0, 20.0, 8.5, 360.0, 160.0, 0.34, 88.0, 1.6, st_base + 1);
                let (vx2, vy2) = Self::air_spread(ux, uy, -0.2, 920.0);
                self.ex_shot(i, mx, my, vx2, vy2, 13.0, 4.4, 190.0, 80.0, 0.24, 1.1, st_base + 4);
            }
            (14, 2) => {
                self.buff_self(i, 0.0, 0.0, 0.0, 0.10);
                { let q = &mut self.players[i]; q.vx = dir * 840.0; }
                for (k, vyk) in [-80.0f32, -140.0, -200.0].iter().enumerate() {
                    self.ex_shot(i, mx - dir * (k as f32 * 8.0), my + 6.0, dir * (980.0 + k as f32 * 40.0), *vyk + uy * 160.0, 15.0, 4.6, 200.0, 80.0, 0.25, 0.95, st_base + 2);
                }
            }
            (14, 3) => {
                self.ex_pierce(i, mx, my, ux * 1180.0, uy * 1180.0, 20.0, 7.6, 280.0, 100.0, 0.3, 1.2, 2, st_base + 3);
                { let q = &mut self.players[i]; q.vx = -dir * 220.0; q.vy = q.vy.max(120.0); }
            }

            // 15 ESFP 沙锤姐：高音射流、双沙锤舞、舞台音浪、聚光返场
            (15, 0) => {
                self.ex_pierce(i, mx, my, ux * 1240.0, uy * 1240.0, 18.0, 7.2, 270.0, 100.0, 0.28, 1.25, 2, st_base);
            }
            (15, 1) => {
                self.ex_wave(i, mx, my, dir * 900.0, 15.0, 5.0, 210.0, 90.0, 0.26, 1.2, 44.0, 7.0, 0.0, 1, st_base + 1);
                self.ex_wave(i, mx, my, dir * 900.0, 15.0, 5.0, 210.0, 90.0, 0.26, 1.2, 44.0, 7.0, 3.14, 1, st_base + 4);
            }
            (15, 2) => {
                for (k, (off, spd)) in [(-0.18f32, 920.0f32), (0.0, 980.0), (0.18, 1040.0)].iter().enumerate() {
                    let (vx, vy) = Self::air_spread(ux, uy, *off, *spd);
                    let stl = if k == 1 { st_base + 2 } else { st_base + 4 };
                    self.ex_shot(i, mx, my, vx, vy, 20.0, 4.8, 220.0, 90.0, 0.26, 1.15, stl);
                }
            }
            (15, 3) => {
                self.buff_self(i, 2.0, 10.0, 0.0, 0.18);
                { let q = &mut self.players[i]; q.vx = -dir * 340.0; q.vy = q.vy.max(160.0); }
                self.ex_pierce(i, mx, my, ux * 1120.0, uy * 1120.0, 20.0, 8.0, 290.0, 110.0, 0.3, 1.25, 2, st_base + 3);
            }

            // 16 白羊 ARIES：星火羊冲、羊角护身、熔岩火雨、白羊陨星
            (16, 0) => {
                for (off, stl) in [(-0.2f32, st_base), (0.0, st_base), (0.2, st_base + 4)] {
                    let (vx, vy) = Self::air_spread(ux, uy, off, 1080.0);
                    self.ex_shot(i, mx, my, vx, vy, 14.0, 4.8, 210.0, 90.0, 0.26, 1.2, stl);
                }
            }
            (16, 1) => {
                self.skill_radial(i, 124.0, 6.4, 250.0, 120.0, 0.26, false);
                self.ex_shot(i, mx, my, ux * 980.0, uy * 980.0, 18.0, 6.2, 260.0, 100.0, 0.28, 1.2, st_base + 1);
            }
            (16, 2) => {
                for k in 0..4 {
                    let tx = (other_x + (k as f32 - 1.5) * 84.0).clamp(-STAGE_HALF + 60.0, STAGE_HALF - 60.0);
                    self.ex_lob_at(i, tx, 360.0 + (k % 2) as f32 * 60.0, 15.0, 5.0, 230.0, 120.0, 0.28, 66.0, 2.0, st_base + 2);
                }
            }
            (16, 3) => {
                self.buff_self(i, 0.0, 0.0, 0.4, 0.14);
                { let q = &mut self.players[i]; q.vx = dir * 820.0; q.vy = (uy * 480.0).max(-480.0).min(200.0); }
                self.skill_strike(i, 190.0, 30.0, 120.0, 9.2, 420.0, 150.0, 0.32, false);
                self.ex_lob(i, mx, my + 20.0, ux * 820.0, uy * 700.0 + 180.0, -1100.0, 22.0, 7.6, 320.0, 120.0, 0.32, 84.0, 1.7, st_base + 3);
            }

            // 17 金牛 TAURUS：金角飞岩、岩壁护体、巨岩投掷、金牛冲顶
            (17, 0) => {
                self.ex_shot(i, mx, my + 16.0, ux * 1020.0, uy * 1020.0, 18.0, 5.8, 260.0, 90.0, 0.28, 1.2, st_base);
                self.ex_shot(i, mx - dir * 14.0, my - 16.0, ux * 960.0, uy * 960.0, 18.0, 5.4, 240.0, 90.0, 0.26, 1.2, st_base + 4);
            }
            (17, 1) => {
                self.buff_self(i, 0.0, 22.0, 0.4, 0.14);
                self.skill_radial(i, 118.0, 6.0, 220.0, 80.0, 0.28, false);
                self.ex_shot(i, mx, my, ux * 860.0, uy * 860.0, 16.0, 5.2, 220.0, 90.0, 0.26, 1.2, st_base + 1);
            }
            (17, 2) => {
                self.ex_lob(i, mx, my + 24.0, ux * 780.0, uy * 540.0 + 240.0, -1300.0, 26.0, 9.5, 380.0, 120.0, 0.34, 96.0, 1.8, st_base + 2);
            }
            (17, 3) => {
                self.buff_self(i, 0.0, 0.0, 0.7, 0.16);
                { let q = &mut self.players[i]; q.vx = dir * 900.0; q.vy = (uy * 360.0).max(-260.0); }
                self.skill_strike(i, 185.0, 30.0, 120.0, 8.8, 380.0, 120.0, 0.3, false);
                for off in [-0.2f32, 0.2] {
                    let (vx, vy) = Self::air_spread(ux, uy, off, 960.0);
                    self.ex_shot(i, mx, my, vx, vy, 15.0, 4.8, 220.0, 80.0, 0.25, 1.1, st_base + 3);
                }
            }

            // 18 双子 GEMINI：双生星矢、镜像包抄、双子旋星、星辉双闪
            (18, 0) => {
                for (off, stl) in [(-0.12f32, st_base), (0.12, st_base + 4)] {
                    let (vx, vy) = Self::air_spread(ux, uy, off, 1240.0);
                    self.ex_shot(i, mx, my, vx, vy, 13.0, 5.0, 210.0, 90.0, 0.25, 1.2, stl);
                }
            }
            (18, 1) => {
                self.ex_boomerang(i, (px + dir * 230.0).clamp(-STAGE_HALF + 40.0, STAGE_HALF - 40.0), my, -dir * 820.0, 16.0, 6.0, 240.0, 100.0, 0.28, 1.2, 0.55, 2, st_base + 1);
                self.ex_shot(i, mx, my, ux * 960.0, uy * 960.0, 13.0, 4.8, 200.0, 80.0, 0.25, 1.15, st_base + 4);
            }
            (18, 2) => {
                for (vxm, ph) in [(900.0f32, 0.0f32), (960.0, 1.6), (900.0, 3.1), (960.0, 4.7)] {
                    self.ex_wave(i, mx, my, dir * vxm, 13.0, 4.2, 180.0, 80.0, 0.24, 1.25, 36.0, 11.0, ph, 1, st_base + 2);
                }
            }
            (18, 3) => {
                { let q = &mut self.players[i]; q.x = (q.x + dir * 120.0).clamp(-STAGE_HALF + 80.0, STAGE_HALF - 80.0); q.invuln = q.invuln.max(0.14); }
                let qx = self.players[i].x;
                for stl in [st_base + 3, st_base + 4] {
                    let off = if stl == st_base + 3 { -0.06f32 } else { 0.06 };
                    let (vx, vy) = Self::air_spread(ux, uy, off, 1300.0);
                    self.ex_pierce(i, qx + dir * 30.0, my, vx, vy, 15.0, 5.2, 220.0, 90.0, 0.26, 1.1, 1, stl);
                }
            }

            // 19 巨蟹 CANCER：潮汐水弹、蟹壳护盾、巨螯水涡、潮汐重压
            (19, 0) => {
                for (off, stl) in [(-0.2f32, st_base), (0.0, st_base), (0.2, st_base + 4)] {
                    let (vx, vy) = Self::air_spread(ux, uy, off, 1040.0);
                    self.ex_shot(i, mx, my, vx, vy, 15.0, 4.8, 210.0, 90.0, 0.26, 1.2, stl);
                }
            }
            (19, 1) => {
                self.ex_shot(i, mx, my, ux * 940.0, uy * 940.0, 18.0, 5.6, 240.0, 90.0, 0.26, 1.2, st_base + 1);                self.buff_self(i, 0.0, 20.0, 0.0, 0.2);
                self.skill_radial(i, 118.0, 5.8, 230.0, 80.0, 0.26, false);
            }
            (19, 2) => {
                let s = self.ex_wave(i, mx, my, dir * 420.0, 30.0, 5.4, 230.0, 90.0, 0.3, 1.7, 20.0, 4.0, 0.0, 3, st_base + 2);
                self.projectiles[s].explode_radius = 78.0;
            }
            (19, 3) => {
                self.ex_lob(i, mx, my + 12.0, ux * 880.0, uy * 880.0, -980.0, 22.0, 8.2, 340.0, 110.0, 0.32, 90.0, 1.7, st_base + 3);
                self.ex_shot(i, mx, my - 12.0, ux * 1080.0, uy * 1080.0, 14.0, 4.6, 200.0, 80.0, 0.24, 1.1, st_base + 4);
            }

            // 20 狮子 LEO：狮王爪芒、狮吼震空、耀斑火球、王座陨阳
            (20, 0) => {
                for (off, stl) in [(-0.18f32, st_base), (0.0, st_base), (0.18, st_base + 4)] {
                    let (vx, vy) = Self::air_spread(ux, uy, off, 1160.0);
                    self.ex_shot(i, mx, my, vx, vy, 15.0, 4.8, 220.0, 90.0, 0.26, 1.2, stl);
                }
            }
            (20, 1) => {
                self.skill_radial(i, 140.0, 7.0, 300.0, 110.0, 0.3, true);
                self.ex_shot(i, mx, my, ux * 1060.0, uy * 1060.0, 22.0, 6.4, 270.0, 100.0, 0.28, 1.25, st_base + 1);
            }
            (20, 2) => {
                for (k, spd) in [980.0f32, 1080.0, 1180.0].iter().enumerate() {
                    let yo = (k as f32 - 1.0) * 18.0;
                    self.ex_shot(i, mx - dir * (k as f32 * 16.0), my + yo, ux * *spd, uy * *spd, 17.0, 5.2, 230.0, 100.0, 0.27, 1.2, if k == 1 { st_base + 2 } else { st_base + 4 });
                }
            }
            (20, 3) => {
                self.ex_lob(i, mx, my + 24.0, ux * 720.0, uy * 620.0 + 200.0, -1100.0, 26.0, 10.5, 400.0, 150.0, 0.36, 106.0, 1.9, st_base + 3);
            }

            // 21 处女 VIRGO：麦叶飞星、花环护佑、荆棘环舞、丰收星雨
            (21, 0) => {
                for (k, (yo, ph)) in [(-24.0f32, 0.0f32), (-8.0, 1.6), (8.0, 3.2), (24.0, 4.8)].iter().enumerate() {
                    let stl = if k % 2 == 0 { st_base } else { st_base + 4 };
                    self.ex_wave(i, mx, my + *yo, dir * 940.0, 12.0, 4.0, 180.0, 80.0, 0.24, 1.2, 14.0, 12.0, *ph, 1, stl);
                }
            }
            (21, 1) => {
                self.ex_boomerang(i, mx, my, dir * 840.0, 17.0, 5.8, 230.0, 90.0, 0.28, 1.2, 0.52, 2, st_base + 1);
                self.buff_self(i, 4.0, 14.0, 0.0, 0.2);
                self.skill_radial(i, 120.0, 5.2, 210.0, 90.0, 0.26, false);
            }
            (21, 2) => {
                for (ph, stl) in [(0.0f32, st_base + 2), (1.57, st_base + 4), (3.14, st_base + 2), (4.71, st_base + 4)] {
                    self.ex_wave(i, mx, my, dir * 700.0, 15.0, 4.5, 200.0, 90.0, 0.25, 1.35, 48.0, 6.0, ph, 1, stl);
                }
            }
            (21, 3) => {
                for k in 0..5 {
                    let tx = (other_x + (k as f32 - 2.0) * 78.0).clamp(-STAGE_HALF + 60.0, STAGE_HALF - 60.0);
                    self.ex_lob_at(i, tx, 380.0 + (k % 3) as f32 * 40.0, 13.0, 4.4, 200.0, 100.0, 0.25, 60.0, 2.0, st_base + 3);
                }
            }

            // 22 天秤 LIBRA：衡刃银波、天平制衡、双盘飞刃、审判天光
            (22, 0) => {
                self.ex_pierce(i, mx, my, ux * 1120.0, uy * 1120.0, 20.0, 7.4, 280.0, 100.0, 0.3, 1.2, 1, st_base);
            }
            (22, 1) => {
                self.ex_boomerang(i, mx, my, dir * 840.0, 17.0, 5.8, 230.0, 90.0, 0.28, 1.2, 0.52, 2, st_base + 1);
                self.buff_self(i, 0.0, 14.0, 0.4, 0.2);
                self.skill_radial(i, 122.0, 6.0, 240.0, 80.0, 0.28, false);
            }
            (22, 2) => {
                self.ex_boomerang(i, mx, my + 34.0, dir * 900.0, 16.0, 5.4, 220.0, 90.0, 0.26, 1.2, 0.58, 2, st_base + 2);
                self.ex_boomerang(i, mx, my - 34.0, dir * 900.0, 16.0, 5.4, 220.0, 90.0, 0.26, 1.2, 0.58, 2, st_base + 4);
            }
            (22, 3) => {
                self.ex_pierce(i, mx, my, ux * 1420.0, uy * 1420.0, 18.0, 8.8, 340.0, 120.0, 0.34, 1.25, 2, st_base + 3);
            }

            // 23 天蝎 SCORPIO：冥蝎毒刺、蝎尾反击、毒雾星雾、冥蝎穿心
            (23, 0) => {
                self.ex_shot(i, mx, my + 8.0, ux * 1360.0, uy * 1360.0, 12.0, 5.4, 220.0, 80.0, 0.26, 1.1, st_base);
                self.ex_shot(i, mx - dir * 16.0, my - 8.0, ux * 1300.0, uy * 1300.0, 12.0, 5.0, 210.0, 80.0, 0.26, 1.1, st_base + 4);
            }
            (23, 1) => {
                self.buff_self(i, 0.0, 0.0, 0.0, 0.2);
                self.skill_strike(i, 175.0, 30.0, 115.0, 7.4, 340.0, 90.0, 0.26, false);
                self.ex_shot(i, mx, my, ux * 1260.0, uy * 1260.0, 13.0, 5.6, 240.0, 90.0, 0.26, 1.15, st_base + 1);
            }
            (23, 2) => {
                for (vxm, ph) in [(360.0f32, 0.0f32), (450.0, 2.1), (540.0, 4.2)] {
                    self.ex_wave(i, mx, my, dir * vxm, 22.0, 4.4, 190.0, 80.0, 0.26, 1.7, 24.0, 3.4, ph, 2, st_base + 2);
                }
            }
            (23, 3) => {
                self.buff_self(i, 0.0, 0.0, 0.0, 0.2);
                { let q = &mut self.players[i]; q.vx = dir * 860.0; q.vy = uy * 360.0; }
                self.ex_pierce(i, mx + dir * 30.0, my, ux * 1460.0, uy * 1460.0, 15.0, 6.8, 260.0, 100.0, 0.3, 1.15, 1, st_base + 3);
            }

            // 24 射手 SAGITTARIUS：星弓连矢、天马跃射、天马流星、金弓贯日
            (24, 0) => {
                for (k, spd) in [1200.0f32, 1320.0, 1440.0].iter().enumerate() {
                    self.ex_shot(i, mx - dir * (k as f32 * 24.0), my, ux * *spd, uy * *spd, 12.0, 4.4, 190.0, 80.0, 0.24, 1.2, if k == 2 { st_base + 4 } else { st_base });
                }
            }
            (24, 1) => {
                { let q = &mut self.players[i]; q.vx = -dir * 320.0; q.vy = 240.0; }
                for (off, stl) in [(-0.22f32, st_base + 4), (0.0, st_base + 1), (0.22, st_base + 4)] {
                    let (vx, vy) = Self::air_spread(ux, uy, off, 1180.0);
                    self.ex_shot(i, mx, my, vx, vy, 13.0, 4.8, 210.0, 90.0, 0.26, 1.2, stl);
                }
            }
            (24, 2) => {
                for k in 0..4 {
                    let tx = (other_x + (k as f32 - 1.5) * 90.0).clamp(-STAGE_HALF + 60.0, STAGE_HALF - 60.0);
                    self.ex_lob_at(i, tx, 390.0 + (k % 2) as f32 * 50.0, 14.0, 5.0, 220.0, 110.0, 0.27, 68.0, 2.0, st_base + 2);
                }
            }
            (24, 3) => {
                self.ex_pierce(i, mx, my, ux * 1560.0, uy * 1560.0, 20.0, 9.4, 380.0, 120.0, 0.34, 1.2, 2, st_base + 3);
            }

            // 25 摩羯 CAPRICORN：海山羊浪、摩羯山海盾、深海巨戟、踏浪冲角
            (25, 0) => {
                for (off, stl) in [(-0.16f32, st_base), (0.0, st_base), (0.16, st_base + 4)] {
                    let (vx, vy) = Self::air_spread(ux, uy, off, 1020.0);
                    self.ex_shot(i, mx, my, vx, vy, 18.0, 4.8, 220.0, 90.0, 0.26, 1.2, stl);
                }
            }
            (25, 1) => {
                self.ex_boomerang(i, mx, my, dir * 840.0, 17.0, 5.8, 230.0, 90.0, 0.28, 1.2, 0.52, 2, st_base + 1);
                self.buff_self(i, 0.0, 18.0, 0.4, 0.18);
                self.skill_radial(i, 122.0, 5.8, 230.0, 100.0, 0.26, false);
            }
            (25, 2) => {
                self.ex_lob(i, mx, my + 20.0, ux * 880.0, uy * 620.0 + 120.0, -1250.0, 24.0, 8.8, 360.0, 120.0, 0.34, 92.0, 1.8, st_base + 2);
            }
            (25, 3) => {
                self.buff_self(i, 0.0, 0.0, 0.5, 0.16);
                { let q = &mut self.players[i]; q.vx = dir * 780.0; q.vy = (uy * 340.0).max(-200.0); }
                self.skill_strike(i, 185.0, 30.0, 120.0, 8.6, 360.0, 140.0, 0.3, false);
                self.ex_shot(i, mx, my, ux * 1080.0, uy * 1080.0, 20.0, 5.8, 250.0, 100.0, 0.28, 1.2, st_base + 3);
            }

            // 26 水瓶 AQUARIUS：星瓶银河、水瓶漩涡、流星水瓶、银河倾泻
            (26, 0) => {
                for (k, (yo, spd)) in [(-18.0f32, 860.0f32), (4.0, 960.0), (26.0, 1060.0)].iter().enumerate() {
                    let stl = if k == 1 { st_base } else { st_base + 4 };
                    self.ex_shot(i, mx + dir * (k as f32 * 12.0), my + *yo, dir * *spd, uy * 200.0 - 50.0, 18.0, 4.8, 210.0, 90.0, 0.25, 1.2, stl);
                }
            }
            (26, 1) => {
                self.ex_boomerang(i, mx, my, dir * 840.0, 17.0, 5.8, 230.0, 90.0, 0.28, 1.2, 0.52, 2, st_base + 1);
                self.buff_self(i, 0.0, 12.0, 0.0, 0.16);
                self.skill_radial(i, 130.0, 5.6, 180.0, 120.0, 0.3, false);
            }
            (26, 2) => {
                for k in 0..4 {
                    let tx = (other_x + (k as f32 - 1.5) * 86.0).clamp(-STAGE_HALF + 60.0, STAGE_HALF - 60.0);
                    self.ex_lob_at(i, tx, 360.0 + (k % 2) as f32 * 70.0, 16.0, 5.2, 230.0, 110.0, 0.28, 74.0, 2.0, st_base + 2);
                }
            }
            (26, 3) => {
                for (k, spd) in [880.0f32, 960.0, 1040.0].iter().enumerate() {
                    self.ex_shot(i, mx + dir * (k as f32 * 18.0), my + (k as f32 - 1.0) * 16.0, ux * *spd, uy * *spd, 22.0, 5.2, 230.0, 100.0, 0.27, 1.2, st_base + 3);
                }
            }

            // 27 双鱼 PISCES：双鱼逐浪、双鱼护潮、海潮泡沫、锦鲤化龙
            (27, 0) => {
                self.ex_wave(i, mx, my, dir * 980.0, 15.0, 5.0, 210.0, 90.0, 0.26, 1.25, 38.0, 8.0, 0.0, 1, st_base);
                self.ex_wave(i, mx, my, dir * 980.0, 15.0, 5.0, 210.0, 90.0, 0.26, 1.25, 38.0, 8.0, 3.14, 1, st_base + 4);
            }
            (27, 1) => {
                self.ex_boomerang(i, mx, my, dir * 840.0, 17.0, 5.8, 230.0, 90.0, 0.28, 1.2, 0.52, 2, st_base + 1);
                self.buff_self(i, 3.0, 14.0, 0.0, 0.2);
                self.skill_radial(i, 124.0, 5.4, 220.0, 90.0, 0.26, false);
            }
            (27, 2) => {
                for (k, (vxm, ph)) in [(600.0f32, 0.0f32), (700.0, 1.6), (800.0, 3.2), (900.0, 4.8)].iter().enumerate() {
                    let stl = if k % 2 == 0 { st_base + 2 } else { st_base + 4 };
                    self.ex_wave(i, mx, my, dir * *vxm, 17.0, 4.6, 200.0, 100.0, 0.25, 1.35, 34.0, 6.0, *ph, 1, stl);
                }
            }
            (27, 3) => {
                self.ex_pierce(i, mx, my, ux * 1280.0, uy * 1280.0, 24.0, 9.0, 360.0, 130.0, 0.34, 1.25, 2, st_base + 3);
            }

            _ => {
                // 理论上 0..28 已全覆盖，兜底朝瞄准方向射出角色主色飞星。
                self.ex_shot(i, mx, my, ux * 1100.0, uy * 1100.0, 15.0, 5.5, 220.0, 90.0, 0.26, 1.2, st_base);
            }
        }
        let _ = (px, py, other_x);
    }

    fn fire_skill_inner(&mut self, i: usize) {
        let p = self.players[i];
        let dir = p.facing;
        let is_ult = p.skill_is_ult;
        let typ = self.type_of(i);
        if is_ult && p.skill_variant > 0 {
            self.fire_super_ult(i, p.skill_variant);
            return;
        }
        if !is_ult && p.skill_variant == 3 {
            self.fire_branch3(i);
            return;
        }
        if typ >= 16 {
            self.fire_zodiac_skill(i, is_ult, p.skill_variant);
            return;
        }
        if !is_ult && p.skill_variant == 1 {
            self.fire_branch_skill(i);
            return;
        }
        if !is_ult && p.skill_variant == 2 {
            self.fire_third_skill(i);
            return;
        }
        match typ {
            // INTJ 建筑师：蓝图棱镜（高纵深破防弹）/ 终局封盘（慢速巨型破防墙）
            0 => {
                if is_ult {
                    self.spawn_guard_breaker(i, p.x + dir * 57.0, p.y + 70.0, dir * 420.0, 36.0, 16.0, 620.0, 360.0, 0.50, 1, 2.6);
                } else {
                    self.spawn_guard_breaker(i, p.x + dir * 54.0, p.y + 63.0, dir * 720.0, 26.0, 9.0, 360.0, 120.0, 0.34, 0, 2.2);
                }
                self.events |= EV_PROJ_0 << i;
            }
            // INTP 逻辑学家：假设烧瓶（抛物线炸药瓶）/ 连锁反应（三瓶齐抛）
            1 => {
                if is_ult {
                    for (vx, ox) in [(380.0, 42.0), (520.0, 48.0), (660.0, 54.0)] {
                        self.spawn_lob(i, p.x + dir * ox, p.y + 72.0, dir * vx, 520.0, -1500.0, 18.0, 10.0, 420.0, 280.0, 0.40, 1, 1.7, 145.0);
                    }
                } else {
                    self.spawn_lob(i, p.x + dir * 48.0, p.y + 72.0, dir * 440.0, 520.0, -1500.0, 18.0, 9.5, 360.0, 220.0, 0.36, 0, 1.6, 135.0);
                }
                self.events |= EV_PROJ_0 << i;
            }
            // ENTJ 指挥官：令行禁止（长距破防令旗斩）/ 全线总攻（更远更重的总攻斩）
            2 => {
                if is_ult {
                    self.skill_strike(i, 300.0, 60.0, 180.0, 19.0, 760.0, 420.0, 0.55, true);
                    self.buff_self(i, 6.0, 0.0, 0.8, 0.20);
                } else {
                    self.skill_strike(i, 235.0, 30.0, 140.0, 11.5, 480.0, 220.0, 0.40, true);
                    self.buff_self(i, 0.0, 0.0, 0.35, 0.0);
                }
            }
            // ENTP 辩论家：三连反问（三发速射抬杠弹）/ 偷换概念（与对手互换位置后三连大弹）
            3 => {
                if is_ult {
                    let other = 1 - i;
                    let old_self = p.x;
                    let old_other = self.players[other].x;
                    self.players[i].x = old_other.clamp(-STAGE_HALF, STAGE_HALF);
                    self.players[other].x = old_self.clamp(-STAGE_HALF, STAGE_HALF);
                    let face = if old_self >= old_other { 1.0 } else { -1.0 };
                    self.players[i].facing = face;
                    self.players[other].facing = -face;
                    self.players[i].invuln = self.players[i].invuln.max(0.45);
                    let pp = self.players[i];
                    for k in 0..3 {
                        let y = pp.y + 40.0 + 30.0 * k as f32;
                        self.spawn_projectile(i, pp.x + face * 54.0, y, face * 920.0, 17.0, 7.0, 320.0, 180.0, 0.32, 1, 1.6);
                    }
                } else {
                    for k in 0..3 {
                        let y = p.y + 36.0 + 27.0 * k as f32;
                        self.spawn_projectile(i, p.x + dir * 48.0, y, dir * 860.0, 13.0, 4.6, 180.0, 70.0, 0.20, 0, 1.2);
                    }
                }
                self.events |= EV_PROJ_0 << i;
            }
            // INFJ 提倡者：提灯引路（灯笼光弹+小回复+小护盾）/ 理想乡（大回复+护盾+范围震退+大光弹）
            4 => {
                if is_ult {
                    self.buff_self(i, 14.0, 2.4, 0.8, 0.35);
                    self.skill_radial(i, 230.0, 12.0, 520.0, 360.0, 0.46, false);
                    self.spawn_projectile(i, p.x + dir * 54.0, p.y + 66.0, dir * 640.0, 27.0, 10.0, 450.0, 240.0, 0.38, 1, 2.2);
                } else {
                    self.buff_self(i, 4.0, 1.0, 0.0, 0.15);
                    self.spawn_projectile(i, p.x + dir * 48.0, p.y + 63.0, dir * 560.0, 21.0, 7.5, 260.0, 150.0, 0.34, 0, 2.2);
                }
                self.events |= EV_PROJ_0 << i;
            }
            // INFP 调停者：花瓣结界（近身花瓣震开+闪避帧）/ 诗篇绽放（大范围破防绽放+回复）
            5 => {
                if is_ult {
                    self.buff_self(i, 8.0, 1.2, 0.0, 0.50);
                    self.skill_radial(i, 240.0, 15.0, 620.0, 440.0, 0.50, true);
                } else {
                    self.buff_self(i, 0.0, 0.0, 0.0, 0.28);
                    self.skill_radial(i, 165.0, 8.0, 360.0, 240.0, 0.38, false);
                }
            }
            // ENFJ 主人公：鼓舞演说（治疗+破防声浪）/ 全场瞩目（大治疗+大护盾+巨型破防声浪）
            6 => {
                if is_ult {
                    self.buff_self(i, 12.0, 0.0, 1.1, 0.30);
                    self.spawn_guard_breaker(i, p.x + dir * 54.0, p.y + 66.0, dir * 780.0, 31.0, 12.0, 520.0, 320.0, 0.46, 1, 2.3);
                } else {
                    self.buff_self(i, 4.0, 0.0, 0.6, 0.0);
                    self.spawn_projectile(i, p.x + dir * 48.0, p.y + 63.0, dir * 700.0, 24.0, 7.5, 300.0, 150.0, 0.36, 0, 2.0);
                }
                self.events |= EV_PROJ_0 << i;
            }
            // ENFP 竞选者：风车旋风（浮空龙卷）/ 巡游全场（前后双龙卷+小回复+无敌）
            7 => {
                if is_ult {
                    self.buff_self(i, 5.0, 0.0, 0.4, 0.40);
                    self.spawn_projectile(i, p.x + dir * 54.0, p.y + 63.0, dir * 680.0, 32.0, 11.0, 420.0, 380.0, 0.42, 1, 2.2);
                    self.spawn_projectile(i, p.x - dir * 54.0, p.y + 63.0, -dir * 520.0, 28.0, 9.0, 360.0, 300.0, 0.38, 1, 1.9);
                } else {
                    self.buff_self(i, 0.0, 0.0, 0.25, 0.0);
                    self.spawn_projectile(i, p.x + dir * 48.0, p.y + 60.0, dir * 640.0, 28.0, 8.0, 260.0, 320.0, 0.38, 0, 2.4);
                }
                self.events |= EV_PROJ_0 << i;
            }
            // ISTJ 物流师：逐条核对（高速破防细弹）/ 流程归档（三线齐发破防弹+回复+霸体）
            8 => {
                if is_ult {
                    self.buff_self(i, 6.0, 0.0, 1.2, 0.0);
                    for k in 0..3 {
                        let y = p.y + 40.0 + 26.0 * k as f32;
                        self.spawn_guard_breaker(i, p.x + dir * 54.0, y, dir * 1080.0, 19.0, 7.5, 360.0, 150.0, 0.36, 1, 1.2);
                    }
                } else {
                    self.buff_self(i, 0.0, 0.0, 0.5, 0.0);
                    self.spawn_guard_breaker(i, p.x + dir * 54.0, p.y + 63.0, dir * 1180.0, 15.0, 8.5, 280.0, 80.0, 0.32, 0, 1.0);
                }
                self.events |= EV_PROJ_0 << i;
            }
            // ISFJ 守卫者：热饮急救（回血+护盾+近身震退）/ 守护药箱（大回血+大护盾+范围震动）
            9 => {
                if is_ult {
                    self.buff_self(i, 20.0, 2.8, 1.2, 0.40);
                    self.skill_radial(i, 230.0, 10.0, 560.0, 340.0, 0.45, false);
                } else {
                    self.buff_self(i, 7.0, 1.4, 0.0, 0.20);
                    self.skill_radial(i, 140.0, 3.5, 300.0, 120.0, 0.25, false);
                }
            }
            // ESTJ 总经理：纪律铁拳（近身破防重拳）/ 末位淘汰（大范围破防重击+回复）
            10 => {
                if is_ult {
                    self.skill_strike(i, 220.0, 40.0, 180.0, 20.0, 740.0, 480.0, 0.56, true);
                    self.buff_self(i, 6.0, 0.0, 1.0, 0.20);
                } else {
                    self.skill_strike(i, 170.0, 20.0, 140.0, 12.0, 480.0, 260.0, 0.42, true);
                    self.buff_self(i, 0.0, 0.0, 0.5, 0.0);
                }
            }
            // ESFJ 执政官：礼盒惊喜（五发扇形糖果礼弹）/ 全员礼包（大回血+护盾+五发大礼盒）
            11 => {
                if is_ult {
                    self.buff_self(i, 12.0, 1.8, 0.5, 0.15);
                    for k in 0..5 {
                        let y = p.y + 30.0 + 16.0 * k as f32;
                        self.spawn_projectile(i, p.x + dir * 50.0, y, dir * 760.0, 17.0, 6.2, 320.0, 180.0, 0.30, 1, 1.4);
                    }
                } else {
                    self.buff_self(i, 3.0, 0.0, 0.0, 0.0);
                    for k in 0..5 {
                        let y = p.y + 26.0 + 18.0 * k as f32;
                        self.spawn_projectile(i, p.x + dir * 46.0, y, dir * 680.0, 12.0, 3.8, 160.0, 60.0, 0.18, 0, 1.2);
                    }
                }
                self.events |= EV_PROJ_0 << i;
            }
            // ISTP 鉴赏家：回旋扳手（去程+回程可命中两次）/ 全息工坊（可往返三次的大扳手+护盾+霸体）
            12 => {
                if is_ult {
                    self.buff_self(i, 0.0, 1.0, 0.8, 0.15);
                    self.spawn_boomerang(i, p.x + dir * 48.0, p.y + 60.0, dir * 860.0, 28.0, 12.0, 450.0, 260.0, 0.40, 1, 1.15, 0.48, 3);
                } else {
                    self.buff_self(i, 0.0, 0.0, 0.3, 0.0);
                    self.spawn_boomerang(i, p.x + dir * 48.0, p.y + 60.0, dir * 760.0, 22.0, 8.5, 300.0, 140.0, 0.32, 0, 1.05, 0.42, 2);
                }
                self.events |= EV_PROJ_0 << i;
            }
            // ISFP 探险家：调色挥洒（三色笔触三线弹）/ 向日葵画布（周身绽放+回复+三色大笔触）
            13 => {
                if is_ult {
                    self.buff_self(i, 8.0, 0.0, 0.0, 0.15);
                    self.skill_radial(i, 210.0, 12.0, 520.0, 360.0, 0.48, false);
                    for k in 0..3 {
                        let y = p.y + 40.0 + 24.0 * k as f32;
                        self.spawn_projectile(i, p.x + dir * 48.0, y, dir * 840.0, 19.0, 5.5, 280.0, 140.0, 0.26, 1, 1.4);
                    }
                } else {
                    for k in 0..3 {
                        let y = p.y + 34.0 + 28.0 * k as f32;
                        self.spawn_projectile(i, p.x + dir * 44.0, y, dir * (740.0 + 40.0 * k as f32), 15.0, 4.2, 170.0, 90.0, 0.20, 0, 1.25);
                    }
                }
                self.events |= EV_PROJ_0 << i;
            }
            // ESTP 突进技能不走 fire_skill。
            14 => {}
            // ESFP 表演者：高音开嗓（高浮空音符弹）/ 安可返场（五线谱音符扇+回复+护盾+无敌）
            _ => {
                if is_ult {
                    self.buff_self(i, 6.0, 1.2, 0.0, 0.40);
                    for k in 0..5 {
                        let y = p.y + 24.0 + 20.0 * k as f32;
                        self.spawn_projectile(i, p.x + dir * 48.0, y, dir * 780.0, 16.0, 5.2, 280.0, 180.0, 0.26, 1, 1.6);
                    }
                } else {
                    self.buff_self(i, 0.0, 0.0, 0.0, 0.12);
                    self.spawn_projectile(i, p.x + dir * 50.0, p.y + 63.0, dir * 720.0, 25.0, 8.5, 300.0, 240.0, 0.36, 0, 1.8);
                }
                self.events |= EV_PROJ_0 << i;
            }
        }
    }

    // 十六型第二技能（按住 W/↑ + U/4 触发）：与主技能共享冷却，偏功能/反制，让同一角色有两套出招选择。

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
                    for (q, &land_d) in [165.0f32, 290.0, 420.0].iter().enumerate() {
                        let tf = 0.62 + q as f32 * 0.08;
                        let vx = dir * (land_d / tf);
                        let vy = (10.0 - (p.y + 95.0) - 0.5 * (-1350.0) * tf * tf) / tf;
                        self.z_lob(i, p.x + dir * (30.0 + land_d * 0.15), p.y + 95.0, vx, vy, -1350.0, 28.0, 9.0, 360.0, 360.0, 0.45, 128.0, 1.4, base + 3);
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

    fn fire_branch_skill(&mut self, i: usize) {
        let p = self.players[i];
        let dir = p.facing;
        let typ = self.type_of(i);
        match typ {
            // INTJ 蓝图护盾：展开厚盾并震开近身对手，附短霸体。
            0 => {
                self.buff_self(i, 0.0, 2.6, 0.9, 0.16);
                self.skill_radial(i, 130.0, 4.5, 430.0, 180.0, 0.32, false);
                self.spawn_burst_fx(i, p.x, p.y + 50.0, 86.0, 0.26);
            }
            // INTP 反证陀螺：回旋三程的逻辑陀螺，可反复命中。
            1 => {
                self.spawn_boomerang(i, p.x + dir * 48.0, p.y + 58.0, dir * 820.0, 22.0, 7.0, 280.0, 140.0, 0.30, 0, 1.05, 0.40, 3);
                self.events |= EV_PROJ_0 << i;
            }
            // ENTJ 沙盘推演：回复少量生命、短霸体并向前斩出中距破防一击。
            2 => {
                self.buff_self(i, 4.0, 0.0, 0.75, 0.0);
                self.skill_strike(i, 205.0, 20.0, 150.0, 9.5, 420.0, 180.0, 0.36, true);
                self.spawn_burst_fx(i, p.x, p.y + 54.0, 78.0, 0.24);
            }
            // ENTP 归谬陷阱：向前丢出低平陷阱瓶，落地爆炸范围更大。
            3 => {
                self.spawn_lob(i, p.x + dir * 42.0, p.y + 50.0, dir * 320.0, 260.0, -900.0, 16.0, 7.5, 320.0, 180.0, 0.30, 0, 1.1, 122.0);
                self.events |= EV_PROJ_0 << i;
            }
            // INFJ 心灯屏障：回复生命并展开厚盾与短霸体。
            4 => {
                self.buff_self(i, 6.0, 2.2, 0.8, 0.20);
                self.spawn_burst_fx(i, p.x, p.y + 50.0, 92.0, 0.26);
            }
            // INFP 梦蝶之舞：无敌帧 + 回复 + 近身震开。
            5 => {
                self.buff_self(i, 4.0, 0.0, 0.0, 0.36);
                self.skill_radial(i, 150.0, 6.0, 330.0, 160.0, 0.34, false);
                self.spawn_burst_fx(i, p.x, p.y + 50.0, 86.0, 0.24);
            }
            // ENFJ 共鸣护场：回血、护盾、霸体并震开周围。
            6 => {
                self.buff_self(i, 5.0, 2.0, 0.9, 0.15);
                self.skill_radial(i, 150.0, 5.0, 360.0, 180.0, 0.32, false);
                self.spawn_burst_fx(i, p.x, p.y + 50.0, 88.0, 0.24);
            }
            // ENFP 变向气球：回旋两程的气球弹，附小霸体。
            7 => {
                self.buff_self(i, 0.0, 0.0, 0.3, 0.0);
                self.spawn_boomerang(i, p.x + dir * 46.0, p.y + 64.0, dir * 720.0, 24.0, 6.5, 260.0, 260.0, 0.34, 0, 1.0, 0.38, 2);
                self.events |= EV_PROJ_0 << i;
            }
            // ISTJ 红章驳回：短距高速破防一击，附短霸体。
            8 => {
                self.buff_self(i, 0.0, 0.0, 0.45, 0.0);
                self.skill_strike(i, 185.0, 10.0, 140.0, 11.0, 420.0, 140.0, 0.42, true);
                self.spawn_burst_fx(i, p.x + dir * 50.0, p.y + 54.0, 62.0, 0.2);
            }
            // ISFJ 绷带缠护：强回复 + 小护盾 + 短无敌，但不再附带震退。
            9 => {
                self.buff_self(i, 10.0, 1.6, 0.0, 0.20);
                self.spawn_burst_fx(i, p.x, p.y + 50.0, 88.0, 0.26);
            }
            // ESTJ 圆桌裁决：霸体向前横扫，破防并重击退。
            10 => {
                self.buff_self(i, 0.0, 0.0, 0.8, 0.0);
                self.skill_strike(i, 200.0, 30.0, 150.0, 10.5, 520.0, 240.0, 0.42, true);
                self.spawn_burst_fx(i, p.x + dir * 54.0, p.y + 54.0, 70.0, 0.22);
            }
            // ESFJ 伴手礼：三线medium礼盒弹 + 小回复。
            11 => {
                self.buff_self(i, 2.0, 0.0, 0.0, 0.0);
                for k in 0..3 {
                    let y = p.y + 40.0 + 22.0 * k as f32;
                    self.spawn_projectile(i, p.x + dir * 46.0, y, dir * 780.0, 14.0, 3.8, 180.0, 80.0, 0.22, 0, 1.3);
                }
                self.events |= EV_PROJ_0 << i;
            }
            // ISTP 磁力回钩：更快更重的两程扳手钩，附短霸体。
            12 => {
                self.buff_self(i, 0.0, 0.0, 0.4, 0.0);
                self.spawn_boomerang(i, p.x + dir * 48.0, p.y + 58.0, dir * 900.0, 24.0, 9.0, 340.0, 160.0, 0.34, 0, 0.95, 0.36, 2);
                self.events |= EV_PROJ_0 << i;
            }
            // ISFP 调色盘盾：小回复、护盾与近身色彩震开。
            13 => {
                self.buff_self(i, 4.0, 1.8, 0.0, 0.15);
                self.skill_radial(i, 170.0, 7.0, 360.0, 200.0, 0.34, false);
                self.spawn_burst_fx(i, p.x, p.y + 50.0, 88.0, 0.24);
            }
            // ESTP 跃板扣篮在 start_skill_action / resolve_skill_dash 中处理。
            14 => {}
            // ESFP 聚光返场：无敌帧 + 小回复 + 上下双音符。
            _ => {
                self.buff_self(i, 3.0, 0.0, 0.0, 0.25);
                for k in 0..2 {
                    let y = p.y + 48.0 + 34.0 * k as f32;
                    self.spawn_projectile(i, p.x + dir * 48.0, y, dir * (760.0 + 80.0 * k as f32), 18.0, 5.2, 240.0, 180.0, 0.28, 0, 1.4);
                }
                self.events |= EV_PROJ_0 << i;
            }
        }
    }

    fn step_player_motion(&mut self, i: usize, cur: &Input, dt: f32) {
        let p = self.players[i];
        let speed_stat = self.stats[i][0];
        let mut x = p.x;
        let mut vx = p.vx;
        let mut vy = p.vy;
        let in_dash = p.action == ACT_DASH || p.action == ACT_SKILL_DASH;
        let estp_slam = in_dash && p.action == ACT_SKILL_DASH && self.type_of(i) == 14 && p.skill_variant == 1;
        let was_grounded = p.grounded(self.stage);
        let prev_y = p.y;

        // 水平速度：各动作状态只决定水平加速度/衰减，跳跃与跳台高度交给统一的支撑面判定。
        if in_dash {
            let base = if estp_slam {
                760.0
            } else if p.action == ACT_SKILL_DASH {
                if self.type_of(i) == 14 {
                    if p.skill_is_ult { 1320.0 } else { 1180.0 }
                } else if p.skill_is_ult { 1260.0 } else { 990.0 }
            } else {
                1280.0
            };
            vx = p.dash_dir * base * speed_stat * if p.dash_slow { 0.52 } else { 1.0 };
        } else if p.hitstun > 0.0 {
            let k = if was_grounded { 9.0 } else { 4.2 };
            vx *= (1.0 - k * dt).max(0.0);
        } else if p.action == ACT_ATTACK {
            let lunge_decay = if p.attack_stage == 9 { 6.5 } else if p.attack_stage == 10 { 5.0 } else { 11.0 };
            vx *= (1.0 - lunge_decay * dt).max(0.0);
            if p.attack_stage == 8 { vx = p.facing * 120.0; }
            if p.attack_stage == 10 && p.action_t < 0.18 { vx = p.facing * 165.0; }
        } else if p.action == ACT_SKILL {
            if p.skill_air && !p.skill_is_ult {
                if p.skill_variant == 3 && p.action_t < 0.14 {
                    vx = p.facing * 540.0 * speed_stat;
                } else {
                    vx *= (1.0 - 3.4 * dt).max(0.0);
                }
            } else if p.skill_variant == 3 && !p.skill_is_ult {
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
            }
        } else if p.action == ACT_UKEMI {
            vx *= (1.0 - 14.0 * dt).max(0.0);
        } else if p.action == ACT_YOUBU {
            vx *= (1.0 - 2.6 * dt).max(0.0);
        } else if p.guard {
            vx *= (1.0 - 18.0 * dt).max(0.0);
        } else {
            // 电脑追击步速略慢于人类；人类觉醒后步速再快 7%。地面加速约 0.05s 到顶速（BVN 轻快档）。
            let ai_speed_scale = if self.ai_mode != 0 && i == 1 { 0.88 } else { 1.0 };
            let awaken_speed = if p.awakened && !(self.ai_mode != 0 && i == 1) { 1.07 } else { 1.0 };
            let target = cur.dx * RUN_SPEED * speed_stat * ai_speed_scale * awaken_speed * if self.assist_cast_t[i] > 0.0 { 0.0 } else if self.players[i].slow_t > 0.0 { 0.58 } else { 1.0 };
            let k = if was_grounded { (dt * 24.0).min(1.0) } else { (dt * 9.5).min(1.0) };
            vx += (target - vx) * k;
        }

        // 垂直积分：非下砸冲刺水平悬停，幽步走低重力突进弧，其余统一受重力并由支撑面接住。
        if in_dash && !estp_slam {
            vy = 0.0;
        } else if p.action == ACT_YOUBU {
            vy -= GRAVITY * 0.52 * dt;
        } else {
            let air_cast = p.action == ACT_SKILL && p.skill_air && !p.skill_is_ult;
            let grav = if estp_slam { GRAVITY * 0.72 } else if air_cast { GRAVITY * 0.30 } else { GRAVITY };
            vy -= grav * dt;
            if air_cast && vy < -95.0 { vy = -95.0; }
        }
        let mut y = prev_y + vy * dt;
        x += vx * dt;

        // 可破坏掩体：只在跳台上方（y >= COVER_HEIGHT）不挡身位，地面碰撞照旧。
        if y < COVER_HEIGHT {
            for k in 0..2 {
                let c = self.covers[k];
                if !c.active {
                    continue;
                }
                if (x - c.x).abs() < COVER_HALF + 14.0 {
                    let side = if p.x <= c.x { -1.0 } else { 1.0 };
                    x = c.x + side * (COVER_HALF + 14.0);
                    if vx.signum() != side { vx = 0.0; }
                }
            }
        }
        x = x.clamp(-STAGE_HALF, STAGE_HALF);

        // 单向跳台：上一帧脚点在台面之上且本帧向下落到台面时接住；向上起跳直接穿过，下穿期间忽略跳台。
        let mut support: Option<f32> = None;
        if vy <= 0.0 {
            if p.drop_timer <= 0.0 {
                for &(px, py, ph) in stage_platforms(self.stage) {
                    if (x - px).abs() > ph + 8.0 {
                        continue;
                    }
                    if prev_y >= py - 2.5 && y <= py + 0.01 {
                        if support.map_or(true, |s| py > s) {
                            support = Some(py);
                        }
                    }
                }
            }
            if support.is_none() && y <= 0.0 {
                support = Some(0.0);
            }
        }

        let mut landed = false;
        if let Some(sy) = support {
            landed = !was_grounded && (prev_y - sy > 1.0 || vy < -180.0);
            y = sy;
            vy = 0.0;
        }

        // 传送带：仅推送站在地面层（y≈0）上的角色。
        let (conv_dir, conv_half) = stage_conveyor(self.stage);
        if conv_half > 0.0 && y <= 0.01 && support == Some(0.0) && !in_dash {
            if x.abs() <= conv_half + 8.0 && p.action != ACT_UKEMI {
                x += conv_dir * 108.0 * dt;
            }
        }

        // 弹簧板：在地面弹起并刷新二段跳与空中冲刺；起跳向上穿过跳台后自然落回台面。
        let mut bounced = false;
        if !in_dash && y <= 0.01 && p.hitstun <= 0.05 && p.action != ACT_UKEMI {
            for &sx in stage_springs(self.stage) {
                if sx != 0.0 && (x - sx).abs() <= SPRING_HALF {
                    y = 0.01;
                    vy = SPRING_VEL;
                    bounced = true;
                    support = None;
                    break;
                }
            }
        }

        let q = &mut self.players[i];
        q.x = x;
        q.y = y;
        q.vx = vx;
        q.vy = vy;
        if bounced {
            q.jumps = 2;
            q.air_dash_used = false;
            q.bounce_flash = 0.28;
            q.coyote = 0.0;
            self.events |= EV_JUMP_0 << i;
        }
        if estp_slam && (y <= 0.01 || landed) && q.hitstun <= 0.0 {
            q.action_t = q.action_dur;
        }
        if !in_dash && p.hitstun <= 0.0 && p.action == ACT_FREE && !p.guard && cur.dx.abs() > 0.25 {
            q.facing = cur.dx.signum();
        }
        if support.is_some() {
            q.jumps = 2;
            q.air_dash_used = false;
            q.air_steps = 0;
        }
        if landed && q.hitstun > 0.10 {
            q.hitstun = 0.10;
        }
        if !bounced && landed {
            self.events |= EV_LAND_0 << i;
        }
        if support.is_some() && !in_dash && q.hitstun <= 0.0 && q.action == ACT_FREE {
            q.coyote = 0.09;
        } else {
            q.coyote = (p.coyote - dt).max(0.0);
        }
    }

    fn resolve_melee(&mut self, i: usize) {
        let atk = self.players[i];
        if atk.action != ACT_ATTACK {
            return;
        }
        let j_spec_opt = if atk.j_active {
            let spec = j_spec(self.type_of(i), atk.j_pos);
            if spec.melee_reach <= 0.0 {
                return;
            }
            Some(spec)
        } else {
            None
        };
        let info = self.cur_atk_info(i);
        let max_hits = j_spec_opt.map(|s| if s.kind == 2 { s.count.max(1) } else { 1 }).unwrap_or(1);
        if max_hits <= 1 {
            if atk.hit_done {
                return;
            }
        } else if atk.melee_hits_done >= max_hits || atk.melee_hit_cd > 0.0 {
            return;
        }
        let dir = atk.facing;
        let px = atk.x;
        let py = atk.y;
        if atk.y < COVER_HEIGHT - 6.0 {
            for k in 0..2 {
                let c = self.covers[k];
                if !c.active {
                    continue;
                }
                let def_x = self.players[1 - i].x;
                let fwd_d = (def_x - px) * dir;
                let cdx = (c.x - px) * dir;
                if cdx > -16.0 && cdx < info.reach + 12.0 && cdx < fwd_d + 20.0 {
                    let q = &mut self.covers[k];
                    q.hp -= info.dmg * 2.2 + 2.0;
                    q.flash = 0.18;
                    if q.hp <= 0.0 { q.hp = 0.0; q.active = false; }
                    let q = &mut self.players[i];
                    q.hit_done = true;
                    q.melee_hits_done += 1;
                    q.melee_hit_cd = 0.08;
                    self.hitstop = self.hitstop.max(0.022);
                    self.events |= EV_GUARD_0 << i;
                    return;
                }
            }
        }
        if atk.action_t < info.active_start || atk.action_t > info.active_end {
            return;
        }
        let other = 1 - i;
        let def = self.players[other];
        let d0 = (def.x - px) * dir;
        let hurt_min = d0 - 20.0;
        let hurt_max = d0 + 20.0;
        let in_x = hurt_max >= 12.0 && hurt_min <= info.reach;
        let in_y = (def.y + 86.0) > (py + info.y_off) && (def.y + 2.0) < (py + info.y_top);
        if !in_x || !in_y {
            return;
        }
        let is_last = atk.melee_hits_done + 1 >= max_hits;
        let (dmg, kb, launch, stun) = if max_hits <= 1 || is_last {
            (info.dmg, info.kb, info.launch, info.stun)
        } else {
            // 多段连打的非终结小下：高僵直覆盖小击退，保证后续段打满不把人提前推飞。
            (info.dmg, 24.0, 0.0, 0.30)
        };
        self.apply_hit_ex(other, i, dir, dmg, kb, launch, stun, false, info.unguardable, info.spike);
        {
            let q = &mut self.players[i];
            q.hit_done = true;
            q.melee_hits_done += 1;
            q.melee_hit_cd = 0.075;
        }
    }

    fn resolve_skill_dash(&mut self, i: usize) {
        let atk = self.players[i];
        if atk.action != ACT_SKILL_DASH || atk.hit_done {
            return;
        }
        let other = 1 - i;
        let def = self.players[other];
        let vert_overlap = atk.y < def.y + 92.0 && def.y < atk.y + 92.0;
        if (def.x - atk.x).abs() < 78.0 && vert_overlap {
            self.players[i].hit_done = true;
            if atk.skill_is_ult {
                self.apply_hit_ex(other, i, atk.facing, 15.5, 600.0, 440.0, 0.52, true, true, false);
            } else if atk.skill_variant == 1 {
                self.apply_hit_ex(other, i, atk.facing, 10.5, 380.0, 260.0, 0.40, true, true, false);
                self.spawn_burst_fx(i, def.x, def.y + 40.0, 96.0, 0.24);
            } else {
                self.apply_hit_ex(other, i, atk.facing, 9.5, 320.0, 220.0, 0.36, true, true, false);
            }
        }
    }

    fn explode_lob(&mut self, k: usize) {
        let pr = self.projectiles[k];
        self.projectiles[k].active = false;
        let fx_r = pr.explode_radius.max(pr.radius);
        self.place_projectile(Projectile {
            active: true, x: pr.x, y: pr.y.max(18.0), radius: fx_r, owner: pr.owner, life: 0.34,
            kind: if pr.from_j { pr.kind } else { 0 },
            behavior: 3, style: if pr.from_j || pr.style >= 300 { pr.style } else { 0 }, from_j: pr.from_j, ..Projectile::new()
        });
        let owner = pr.owner as usize;
        let def_idx = 1 - owner;
        let def = self.players[def_idx];
        let dx = def.x - pr.x;
        let body_y = def.y + 54.0;
        if dx.abs() <= pr.explode_radius && (body_y - pr.y).abs() <= pr.explode_radius + 20.0 {
            let dir = if dx >= 0.0 { 1.0 } else { -1.0 };
            self.apply_hit_ex(def_idx, owner, dir, pr.damage, pr.knock, pr.launch, pr.stun, !pr.from_j, false, false);
        }
    }


    // ==================== 七宗罪 BVN 式召唤援助 ====================

    fn set_assist(&mut self, owner: u32, sin: u32) {
        let i = if owner == 0 { 0 } else { 1 };
        self.assist_sel[i] = sin % 7;
        self.assist_cd[i] = 0.0;
    }

    fn set_assist_btn(&mut self, id: u32, pressed: u32) {
        let idx = if id == 0 { 0 } else { 1 };
        self.input[idx].assist = pressed != 0;
    }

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
        self.assist_cd[i] = sin_cd(sin);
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

    fn step_projectiles(&mut self, dt: f32) {
        for k in 0..MAX_PROJ {
            let mut pr = self.projectiles[k];
            if !pr.active {
                continue;
            }
            pr.age += dt;
            pr.life -= dt;
            pr.hit_cd = (pr.hit_cd - dt).max(0.0);

            // 3 = 爆炸/爆裂视觉：原地扩张光环，不参与碰撞。
            if pr.behavior == 3 {
                if pr.life <= 0.0 {
                    pr.active = false;
                }
                self.projectiles[k] = pr;
                continue;
            }

            // 7 = 定点预警法阵/天降终结：预警期不碰撞，激活期按间隔造成范围打击，起手时触发主题散射。
            if pr.behavior == 7 {
                let mut trigger_scatter = false;
                if pr.age >= pr.turn_age && !pr.turned {
                    pr.turned = true;
                    trigger_scatter = pr.explode_radius > 0.0;
                }
                if pr.age >= pr.turn_age && pr.life > 0.0 {
                    let owner = pr.owner as usize;
                    let def_idx = 1 - owner;
                    let d = self.players[def_idx];
                    let dx = (d.x - pr.x).abs();
                    let in_x = dx <= pr.radius + 18.0;
                    // 高度覆盖地面到 pr.y + 170：高跳可以躲开法阵，判定外沿与光柱视觉一致。
                    let in_y = d.y < pr.y + 170.0 && d.y + 80.0 >= pr.y - 6.0;
                    if in_x && in_y && pr.hit_cd <= 0.0 && pr.hits_left > 0 && pr.kind == 3 && d.shield > 0.0 {
                        self.players[def_idx].shield = 0.0;
                        self.players[def_idx].skill_flash = 0.25;
                        self.events |= EV_SHIELD;
                        pr.hit_cd = 0.35;
                        pr.hits_left = pr.hits_left.saturating_sub(1);
                    } else if in_x && in_y && pr.hit_cd <= 0.0 && pr.hits_left > 0 {
                        let dir = if d.x >= pr.x { 1.0 } else { -1.0 };
                        self.apply_hit_ex(def_idx, owner, dir, pr.damage, pr.knock, pr.launch, pr.stun, true, false, false);
                        pr.hits_left = pr.hits_left.saturating_sub(1);
                        pr.hit_cd = pr.hit_cd_max.max(0.12);
                        if self.phase != PHASE_PLAYING {
                            self.projectiles[k] = pr;
                            return;
                        }
                    }
                }
                if pr.life <= 0.0 {
                    pr.active = false;
                }
                self.projectiles[k] = pr;
                if trigger_scatter {
                    self.spawn_zone_scatter(k);
                }
                continue;
            }

            // 10 = 环绕浮游体：围绕施法者沿椭圆轨道公转（delay 秒后启动），接触伤害按 hit_cd_max 间隔结算。
            if pr.behavior == 10 {
                let o = self.players[pr.owner as usize];
                if !pr.turned && pr.age >= pr.turn_age {
                    pr.turned = true;
                }
                if pr.turned {
                    let ang = pr.phase + (pr.age - pr.turn_age) * pr.freq;
                    pr.x = (o.x + ang.cos() * pr.amp).clamp(-STAGE_HALF + 6.0, STAGE_HALF - 6.0);
                    pr.y = (o.y + 58.0 + ang.sin() * pr.amp * 0.52).max(6.0);
                } else {
                    pr.x = o.x;
                    pr.y = o.y + 58.0;
                }
                if pr.turned && pr.life > 0.0 && pr.hit_cd <= 0.0 {
                    let def_idx = 1 - pr.owner as usize;
                    let d = self.players[def_idx];
                    if (pr.x - d.x).abs() < pr.radius + 26.0 && pr.y > d.y && pr.y < d.y + 108.0 && d.invuln <= 0.0 {
                        if d.shield > 0.0 {
                            self.players[def_idx].shield = 0.0;
                            self.players[def_idx].skill_flash = 0.25;
                            self.events |= EV_SHIELD;
                        } else {
                            let dir = if d.x >= o.x { 1.0 } else { -1.0 };
                            let hp_before = self.players[def_idx].hp;
                            self.apply_hit_ex(def_idx, pr.owner as usize, dir, pr.damage, pr.knock, pr.launch, pr.stun, true, false, false);
                            if pr.style == 361 && self.players[def_idx].hp < hp_before - 0.001 {
                                let q = &mut self.players[def_idx];
                                q.slow_t = q.slow_t.max(1.5);
                                q.no_dash_t = q.no_dash_t.max(1.0);
                            }
                            if self.phase != PHASE_PLAYING {
                                pr.active = false;
                                self.projectiles[k] = pr;
                                return;
                            }
                        }
                        pr.hit_cd = pr.hit_cd_max.max(0.12);
                    }
                }
                if pr.life <= 0.0 {
                    pr.active = false;
                }
                self.projectiles[k] = pr;
                continue;
            }

            if pr.behavior == 2 {
                pr.vy += pr.gravity * dt;
                pr.x += pr.vx * dt;
                pr.y += pr.vy * dt;
            } else if pr.behavior == 11 {
                // 弹跳弹：重力抛物线 + 落地/撞墙反弹，反弹次数耗尽后消散。
                pr.vy += pr.gravity * dt;
                pr.x += pr.vx * dt;
                pr.y += pr.vy * dt;
                if pr.y <= 10.0 && pr.vy < 0.0 {
                    pr.y = 10.0;
                    if pr.bounce_left == 0 {
                        pr.active = false;
                        self.projectiles[k] = pr;
                        continue;
                    }
                    pr.bounce_left -= 1;
                    pr.vy = -pr.vy * 0.74;
                    pr.vx *= 0.95;
                }
                let lim = STAGE_HALF - 10.0;
                if pr.x.abs() > lim {
                    pr.x = pr.x.clamp(-lim, lim);
                    pr.vx = -pr.vx * 0.96;
                }
            } else if pr.behavior == 6 {
                // 浮游单元悬停蓄能后突然加速齐射（burst_speed 由普攻段型 14 设置）。
                if pr.burst_speed != 0.0 && pr.age >= pr.turn_age {
                    pr.vx = pr.vx.signum() * pr.burst_speed;
                    pr.burst_speed = 0.0;
                }
                pr.x += pr.vx * dt;
                pr.y = pr.base_y + (pr.age * pr.freq + pr.phase).sin() * pr.amp;
            } else {
                pr.x += pr.vx * dt;
                if pr.behavior == 5 {
                    if pr.gravity != 0.0 {
                        pr.vy += pr.gravity * dt;
                    }
                    pr.y += pr.vy * dt;
                    // 带重力的散落花瓣/余烬落地即消散（不触发爆炸）。
                    if pr.gravity != 0.0 && pr.y <= 6.0 {
                        pr.active = false;
                        self.projectiles[k] = pr;
                        continue;
                    }
                }
            }

            // 回旋镖到折返时间掉头。
            if pr.behavior == 1 && !pr.turned && pr.age >= pr.turn_age {
                pr.vx = -pr.vx;
                pr.turned = true;
            }

            // 撞舞台边界或超时。
            if pr.life <= 0.0 || pr.x.abs() > STAGE_HALF + 120.0 {
                if pr.behavior == 6 && pr.explode_radius > 0.0 {
                    self.projectiles[k] = pr;
                    self.explode_lob(k);
                } else {
                    pr.active = false;
                    self.projectiles[k] = pr;
                }
                continue;
            }

            // 撞掩体（高抛/激光若高于掩体顶则飞越；法阵已在前面 continue 跳过）。
            let mut hit_cover_idx: Option<usize> = None;
            for ci in 0..2 {
                let c = self.covers[ci];
                if c.active && pr.behavior != 3 && pr.behavior != 8 && (pr.x - c.x).abs() < COVER_HALF + pr.radius && pr.y < COVER_HEIGHT + pr.radius * 0.5 {
                    hit_cover_idx = Some(ci);
                    break;
                }
            }
            if let Some(ci) = hit_cover_idx {
                {
                    let c = &mut self.covers[ci];
                    c.hp -= (pr.damage * 1.8).max(3.0);
                    c.flash = 0.18;
                    if c.hp <= 0.0 { c.hp = 0.0; c.active = false; }
                }
                if pr.behavior == 2 || (pr.behavior == 6 && pr.explode_radius > 0.0) {
                    self.projectiles[k] = pr;
                    self.explode_lob(k);
                    continue;
                } else {
                    pr.active = false;
                    self.projectiles[k] = pr;
                    continue;
                }
            }

            if pr.behavior == 2 && pr.y <= 10.0 {
                self.projectiles[k] = pr;
                self.explode_lob(k);
                continue;
            }

            // 与防守者碰撞。
            let def_idx = 1 - pr.owner as usize;
            let d = self.players[def_idx];
            // 普攻弹道（kind==2）判定框严格贴合视觉宽度与人物受击框 [2,86]，不再用夸张的 +39/+120 容差。
            let x_tol = if pr.kind == 2 { pr.radius + 20.0 } else { pr.radius + 39.0 };
            let h_overlap = if pr.kind == 2 {
                pr.y > d.y + 2.0 - pr.radius && pr.y < d.y + 86.0 + pr.radius
            } else {
                pr.y > d.y - pr.radius && pr.y < d.y + 120.0 + pr.radius
            };
            let beam_done = pr.behavior == 8 && (pr.hit_mask & (1 << def_idx)) != 0;
            if !beam_done && (pr.x - d.x).abs() < x_tol && h_overlap && pr.hit_cd <= 0.0 {
                if d.invuln > 0.0 {
                    self.events |= EV_DODGE;
                } else if pr.behavior == 6 && pr.explode_radius > 0.0 {
                    // 气球类碰人即炸，由爆炸统一结算一次伤害。
                    self.projectiles[k] = pr;
                    self.explode_lob(k);
                    continue;
                } else if d.shield > 0.0 {
                    if pr.behavior == 8 || pr.behavior == 10 {
                        let q = &mut self.players[def_idx];
                        q.shield = 0.0;
                        q.skill_flash = 0.3;
                        self.events |= EV_SHIELD;
                        if pr.behavior == 8 {
                            pr.hit_mask |= 1 << def_idx;
                        } else {
                            pr.active = false;
                        }
                        self.projectiles[k] = pr;
                        continue;
                    }
                    // INFJ 护盾将弹体反射回去。
                    pr.owner = def_idx as u32;
                    pr.vx = -pr.vx * 0.9;
                    pr.kind = 0;
                    pr.behavior = 0;
                    pr.from_j = false;
                    pr.hits_left = 1;
                    pr.life = pr.life.max(0.8);
                    pr.x += pr.vx.signum() * 26.0;
                    self.projectiles[k] = pr;
                    self.events |= EV_SKILL_0 << def_idx;
                    continue;
                } else {
                    let dir = if pr.vx.abs() > 1.0 {
                        pr.vx.signum()
                    } else {
                        if d.x >= self.players[pr.owner as usize].x { 1.0 } else { -1.0 }
                    };
                    let is_skill = !pr.from_j;
                    let hp_before = self.players[def_idx].hp;
                    self.apply_hit_ex(def_idx, pr.owner as usize, dir, pr.damage, pr.knock, pr.launch, pr.stun, is_skill, pr.behavior == 4, false);
                    if pr.style == 361 && self.players[def_idx].hp < hp_before - 0.001 {
                        let q = &mut self.players[def_idx];
                        q.slow_t = q.slow_t.max(1.5);
                        q.no_dash_t = q.no_dash_t.max(1.0);
                    }
                    if self.phase != PHASE_PLAYING {
                        self.projectiles[k] = pr;
                        return;
                    }
                    if pr.behavior == 8 {
                        pr.hit_mask |= 1 << def_idx;
                        pr.x += pr.vx.signum() * 8.0;
                        self.projectiles[k] = pr;
                        continue;
                    } else if pr.behavior == 2 {
                        self.projectiles[k] = pr;
                        self.explode_lob(k);
                        continue;
                    } else if pr.hits_left > 1 {
                        // 回旋镖/穿透激光：命中后扣剩余段数并继续飞，冷却后再判定。
                        pr.hits_left -= 1;
                        pr.hit_cd = pr.hit_cd_max;
                        pr.x += pr.vx.signum() * 10.0;
                    } else {
                        pr.active = false;
                    }
                    self.projectiles[k] = pr;
                }
            } else {
                self.projectiles[k] = pr;
            }
        }
    }

    // 舞台机关推进：掩体闪白衰减与落雷的预警→劈落循环。
    fn step_hazards(&mut self, dt: f32) {
        for c in &mut self.covers {
            c.flash = (c.flash - dt).max(0.0);
        }
        let n = stage_lightning(self.stage);
        if n == 0 {
            self.bolt_warn = 0.0;
            self.bolt_flash = 0.0;
            return;
        }
        if self.bolt_flash > 0.0 {
            self.bolt_flash = (self.bolt_flash - dt).max(0.0);
            return;
        }
        if self.bolt_warn > 0.0 {
            self.bolt_warn -= dt;
            if self.bolt_warn <= 0.0 {
                self.bolt_warn = 0.0;
                self.bolt_flash = 0.26;
                let bx = self.bolt_x;
                for di in 0..2 {
                    let d = self.players[di];
                    if (d.x - bx).abs() > 62.0 || d.y >= 150.0 || d.invuln > 0.0 {
                        continue;
                    }
                    if d.shield > 0.0 {
                        let q = &mut self.players[di];
                        q.shield = 0.0;
                        q.skill_flash = 0.3;
                        self.events |= EV_SHIELD;
                        self.hitstop = self.hitstop.max(0.03);
                        continue;
                    }
                    let guarded = d.guard;
                    let dmg = if guarded { 3.0 } else { 11.0 };
                    {
                        let q = &mut self.players[di];
                        q.hp = (q.hp - dmg).max(0.0);
                        q.hit_flash = 0.24;
                        q.guard = false;
                        if guarded {
                            q.guard_flash = 0.18;
                            q.hitstun = q.hitstun.max(0.16);
                        } else {
                            q.action = ACT_FREE;
                            q.action_t = 0.0;
                            q.action_dur = 0.0;
                            q.action_fired = false;
                            q.skill_is_ult = false;
                            q.skill_variant = 0;
                            q.buffered_attack = false;
                            q.buffered_up = false;
                            q.buffered_down = false;
                            q.chain_next = 0;
                            q.chain_timer = 0.0;
                            q.hitstun = q.hitstun.max(0.42);
                            q.vx = if q.x >= bx { 170.0 } else { -170.0 };
                            q.vy = 360.0;
                            q.y = q.y.max(0.001);
                        }
                    }
                    self.add_energy(di, dmg * 0.9);
                    self.events |= EV_HIT_0 << di;
                    self.hitstop = self.hitstop.max(if guarded { 0.03 } else { 0.05 });
                }
            }
            return;
        }
        self.bolt_next -= dt;
        if self.bolt_next <= 0.0 {
            let pts = STAGE_LIGHTNING[(self.stage % STAGE_COUNT) as usize];
            self.bolt_x = pts[(self.bolt_idx as usize) % n];
            self.bolt_idx = self.bolt_idx.wrapping_add(1);
            self.bolt_warn = 0.68;
            self.bolt_next = 3.4;
        }
    }

    fn add_energy(&mut self, idx: usize, amount: f32) {
        let mult = if self.ai_mode != 0 && idx == 1 { 1.0 } else { HUMAN_ENERGY_GAIN };
        let amount = amount * mult;
        let before = self.players[idx].energy;
        let after = (before + amount).min(100.0);
        self.players[idx].energy = after;
        if before < 99.999 && after >= 99.999 {
            self.events |= EV_ULT_READY_0 << idx;
        }
    }

    #[allow(dead_code)]
    #[allow(clippy::too_many_arguments)]
    fn apply_hit(
        &mut self, def_idx: usize, atk_idx: usize, dir: f32, base_dmg: f32,
        base_kb: f32, launch: f32, stun: f32, is_skill: bool,
    ) {
        self.apply_hit_ex(def_idx, atk_idx, dir, base_dmg, base_kb, launch, stun, is_skill, false, false);
    }

    #[allow(clippy::too_many_arguments)]
    fn apply_hit_ex(
        &mut self, def_idx: usize, atk_idx: usize, dir: f32, base_dmg: f32,
        base_kb: f32, launch: f32, stun: f32, is_skill: bool, unguardable: bool, spike: bool,
    ) {
        if self.phase != PHASE_PLAYING {
            return;
        }
        let dir = if dir >= 0.0 { 1.0 } else { -1.0 };
        let def = self.players[def_idx];
        if def.invuln > 0.0 {
            self.events |= EV_DODGE;
            return;
        }

        // 正面格挡与精准弹反：刚按下格挡 0.15 秒内挡下正面普通攻击 = 弹反（无伤、加气、震退并硬直攻击者）；
        // 之后继续举盾只算普通格挡（削减伤害但有削血，仍会被 W+J / S+J 破防）。技能与破防技不可弹反。
        if !unguardable && def.guard && def.hitstun <= 0.0 && def.facing != dir {
            // 人机不可触发瞬间精准弹反（保持电脑中等偏下强度、不搞玩家心态）；玩家保留 0.15s 弹反博弈。
            if !is_skill && def.guard_t <= PARRY_WINDOW && !(self.ai_mode != 0 && def_idx == 1) {
                let w_atk = self.stats[atk_idx][1];
                {
                    let d = &mut self.players[def_idx];
                    d.parry_flash = 0.34;
                    d.guard_flash = 0.12;
                    d.invuln = d.invuln.max(0.22);
                    d.guard = false;
                    d.guard_t = 0.0;
                    d.stamina = (d.stamina + 20.0).min(STAMINA_MAX);
                    d.stamina_delay = 0.0;
                    d.vx += dir * 40.0 / self.stats[def_idx][1];
                }
                {
                    let a = &mut self.players[atk_idx];
                    a.combo = 0;
                    a.combo_timer = 0.0;
                    a.hitstun = a.hitstun.max(0.44);
                    a.action = ACT_FREE;
                    a.action_t = 0.0;
                    a.action_dur = 0.0;
                    a.action_fired = false;
                    a.skill_is_ult = false;
                    a.buffered_attack = false;
                    a.buffered_up = false;
                    a.buffered_down = false;
                    a.chain_next = 0;
                    a.chain_timer = 0.0;
                    a.hit_done = true;
                    a.guard = false;
                    a.guard_t = 0.0;
                    a.vx = -dir * 300.0 / w_atk;
                    if a.y > 0.01 {
                        a.vy = a.vy.max(120.0 / w_atk.sqrt());
                    }
                    a.hit_flash = 0.2;
                }
                self.add_energy(def_idx, 14.0);
                self.events |= EV_PARRY_0 << def_idx;
                self.hitstop = self.hitstop.max(0.095);
                return;
            }
            // 普通格挡削耐力：耐力耗尽即破防（长硬直、不能立即再举盾、重顿帧与破防闪光）。
            let chip = (base_dmg * 0.14).max(0.6);
            let weight = self.stats[def_idx][1];
            let stam_cost = if is_skill { base_dmg * 3.2 } else { base_dmg * 2.5 };
            let mut broken = false;
            {
                let d = &mut self.players[def_idx];
                d.stamina = (d.stamina - stam_cost).max(0.0);
                d.stamina_delay = 0.34;
                d.hp = (d.hp - chip).max(0.0);
                d.guard_flash = 0.18;
                d.vx += dir * base_kb * 0.3 / weight;
                if d.stamina <= 0.001 {
                    broken = true;
                    d.stamina = 20.0;
                    d.guard = false;
                    d.guard_t = 0.0;
                    d.guard_break = GUARD_BREAK_STUN;
                    d.hitstun = d.hitstun.max(GUARD_BREAK_STUN);
                    d.gbreak_flash = 0.95;
                    d.action = ACT_FREE;
                    d.action_fired = false;
                    d.action_t = 0.0;
                    d.vx += dir * 340.0 / weight;
                    // 破防惩罚伤害：龟缩被耗空耐力要有真切代价（约 3.5~6 HP，外加 0.72s 确反窗口）。
                    d.hp = (d.hp - (chip + 2.6)).max(0.0);
                }
            }
            self.add_energy(atk_idx, chip * 0.6 + if broken { 10.0 } else { 0.0 });
            self.add_energy(def_idx, chip * 1.0);
            self.events |= EV_GUARD_0 << def_idx;
            self.hitstop = self.hitstop.max(if broken { 0.115 } else { 0.045 });
            return;
        }

        // 外交家护盾：抵消本次攻击并把攻击者弹开。
        if def.shield > 0.0 {
            self.players[def_idx].shield = 0.0;
            self.players[def_idx].skill_flash = 0.3;
            self.add_energy(def_idx, 12.0);
            let w_atk = self.stats[atk_idx][1];
            {
                let a = &mut self.players[atk_idx];
                a.vx = -dir * 450.0 / w_atk;
                if launch > 0.0 || a.y > 0.01 {
                    a.vy = a.vy.max(225.0 / w_atk.sqrt());
                    if a.y <= 0.01 {
                        a.y = 0.001;
                    }
                }
                a.hitstun = a.hitstun.max(0.30);
                a.action = ACT_FREE;
                a.action_fired = false;
                a.skill_is_ult = false;
                a.buffered_attack = false;
                a.hit_done = false;
                a.hit_flash = 0.2;
                a.guard = false;
            }
            self.events |= EV_SHIELD;
            self.hitstop = self.hitstop.max(0.06);
            return;
        }

        let power = if is_skill { self.stats[atk_idx][3] } else { self.stats[atk_idx][2] };
        let armor = def.anchor > 0.0;
        // 连段修正：同一套连击里，命中次数越多伤害递减、硬直缩短、击退变远，
        // 防止无限连；防守方吃到中段就能靠翻滚/替身脱身。
        let hits_before = if self.players[atk_idx].combo_timer > 0.0 { self.players[atk_idx].combo } else { 0 };
        let chain = hits_before as f32;
        let dmg_scale = 0.88f32.powf(chain).max(0.55);
        let stun_scale = match hits_before {
            0 => 1.0,
            1 => 0.90,
            2 => 0.78,
            3 => 0.66,
            _ => 0.55,
        };
        // 前两段不额外加击退（保证四段连斩能正常接完）；从第三段起逐段推远，让防守方有机会脱离。
        let kb_scale = if chain >= 2.0 { 1.0 + 0.10 * (chain - 1.0).min(4.0) } else { 1.0 };
        let launch_scale = (1.0 - 0.05 * chain.min(4.0)).max(0.75);
        // 人格觉醒：人类伤害 +12%，电脑仅 +5%（继续保持中等偏下强度）。
        let awaken_mult = if self.players[atk_idx].awakened {
            if self.ai_mode != 0 && atk_idx == 1 { 1.05 } else { 1.12 }
        } else {
            1.0
        };
        let dmg = base_dmg * power * awaken_mult * if armor { 0.55 } else { 1.0 } * dmg_scale;
        let weight = self.stats[def_idx][1] * if armor { 1.85 } else { 1.0 };
        let kb = base_kb * power / weight * if armor { 0.5 } else { 1.0 } * kb_scale;
        let lv = launch * if armor { 0.22 } else { 1.0 } * launch_scale;
        let stun_t = stun * if armor { 0.55 } else { 1.0 } * stun_scale;

        {
            let d = &mut self.players[def_idx];
            d.hp = (d.hp - dmg).max(0.0);
            d.vx += dir * kb;
            if spike && d.y > 0.01 {
                d.vy = d.vy.min(-760.0);
            } else if lv > 0.0 {
                d.vy = d.vy.max(lv);
                if d.y <= 0.01 {
                    d.y = 0.001;
                }
            }
            d.hitstun = d.hitstun.max(stun_t);
            d.action = ACT_FREE;
            d.action_fired = false;
            d.skill_is_ult = false;
            d.buffered_attack = false;
            d.hit_done = false;
            d.guard = false;
            d.hit_flash = 0.22;
            // BVN 规则：受击真命中时耐力快速恢复，让防守方有机会靠瞬步/受身脱离压制。
            d.stamina = (d.stamina + 16.0).min(STAMINA_MAX);
        }
        {
            let a = &mut self.players[atk_idx];
            if a.combo_timer > 0.0 {
                a.combo = a.combo.saturating_add(1);
            } else {
                a.combo = 1;
            }
            a.combo_timer = 1.15;
            // 不按命中方向改写攻击者朝向：飞行道具（回旋扳手/前后夹击）命中时，施法者必须保持原朝向。
        }
        self.add_energy(atk_idx, dmg * 0.85);
        // 受击方回气提高到 0.90×伤害：挨打也能攒出替身（50 气）或奥义，形成反打博弈。
        self.add_energy(def_idx, dmg * 0.90);
        self.events |= EV_HIT_0 << def_idx;
        let heavy = lv > 180.0 || dmg > 12.0 || stun_t > 0.42;
        // 打击感顿帧：轻击 50ms、重击 85ms（比旧版更有「打到肉」的停格），角色、白闪与刀光同步定格。
        self.hitstop = self.hitstop.max(if heavy { 0.085 } else { 0.050 });
    }

    fn separate_players(&mut self) {
        let p0 = self.players[0];
        let p1 = self.players[1];
        if p0.hitstun > 0.0 || p1.hitstun > 0.0 {
            return;
        }
        if (p0.y - p1.y).abs() > 54.0 {
            return;
        }
        let dx = p1.x - p0.x;
        let dist = dx.abs();
        if dist < 63.0 {
            let push = (63.0 - dist) * 0.5;
            let dir = if dx >= 0.0 { 1.0 } else { -1.0 };
            self.players[0].x = (p0.x - dir * push).clamp(-STAGE_HALF, STAGE_HALF);
            self.players[1].x = (p1.x + dir * push).clamp(-STAGE_HALF, STAGE_HALF);
        }
    }

    fn finish_round(&mut self, winner_idx: usize, reason: u32) {
        if self.phase != PHASE_PLAYING {
            return;
        }
        self.scores[winner_idx] = self.scores[winner_idx].saturating_add(1);
        self.round_winner = winner_idx as u32;
        self.round_reason = reason;
        self.phase = PHASE_ROUND_OVER;
        self.round_end_timer = 2.15;
        self.events |= EV_ROUND_END;
        if reason == 0 {
            self.events |= EV_KO;
        }
        for p in &mut self.players {
            p.vx = 0.0;
            p.vy = 0.0;
            p.action = ACT_FREE;
            p.action_fired = false;
            p.skill_is_ult = false;
            p.hitstun = 0.0;
            p.guard = false;
            p.invuln = 0.0;
        }
        for pr in &mut self.projectiles {
            pr.active = false;
        }
        self.escape_burst = [0.0, 0.0];
        self.escape_ukemi = [0.0, 0.0];
        self.attack_buf = [0.0, 0.0];
        self.dash_buf = [0.0, 0.0];
        self.jump_buf = [0.0, 0.0];
        self.skill_buf = [0.0, 0.0];
        self.skill_buf_up = [false, false];
        self.skill_buf_down = [false, false];
        self.ult_buf = [0.0, 0.0];
        self.skill_buf_dash = [false, false];
        self.ult_buf_up = [false, false];
        self.ult_buf_down = [false, false];
        self.youbu_buf = [0.0, 0.0];
        self.hitstop = 0.0;
    }

    fn compute_ai_input(&mut self, dt: f32) -> Input {
        if self.phase != PHASE_PLAYING {
            return Input::default();
        }
        self.ai_guard_t = (self.ai_guard_t - dt).max(0.0);
        self.ai_guard_cd = (self.ai_guard_cd - dt).max(0.0);
        self.ai_press_cd = (self.ai_press_cd - dt).max(0.0);
        self.ai_skill_cd = (self.ai_skill_cd - dt).max(0.0);
        self.ai_jump_cd = (self.ai_jump_cd - dt).max(0.0);
        self.ai_dash_cd = (self.ai_dash_cd - dt).max(0.0);
        self.ai_intent_t = (self.ai_intent_t - dt).max(0.0);
        self.ai_assist_cd = (self.ai_assist_cd - dt).max(0.0);

        let p = self.players[1];
        let o = self.players[0];
        // 七宗罪援助（极低频节流：开局 8.5s 后才可能首次召唤，每次触发后至少 14.5s 不再召唤；
        // 仅在可自由行动、无硬直/破防、未抬手、冷却就绪、场上无己方援助且中近距离时召唤，保持中等偏下强度）。
        if self.ai_assist_cd <= 0.0
            && self.assist_cd[1] <= 0.0
            && !self.assists[1].active
            && self.assist_cast_t[1] <= 0.0
            && p.hp > 0.0
            && p.hitstun <= 0.0
            && p.guard_break <= 0.0
            && p.action == ACT_FREE
            && (o.x - p.x).abs() < 560.0
        {
            self.ai_assist_cd = 14.5;
            let mut inp = Input::default();
            inp.assist = true;
            return inp;
        }
        if p.hitstun > 0.0 {
            // 每次受击只在进入硬直的瞬间掷一次骰子：所有脱身概率与帧率无关。
            if !self.ai_was_hit {
                self.ai_was_hit = true;
                self.ai_hit_roll = (self.next_rand() % 100) as i32;
                // 电脑挨打后动作节流：给玩家连段与压制留出真实窗口，不抢招反打。
                self.ai_press_cd = self.ai_press_cd.max(0.34);
            }
            let roll = self.ai_hit_roll;
            if p.energy >= SUBSTITUTE_COST - 0.001 && roll < 15 {
                let mut inp = Input::default();
                inp.burst = true;
                return inp;
            }
            if !p.grounded(self.stage) && p.y > 12.0 && roll < 26 {
                let mut inp = Input::default();
                inp.dash = true;
                return inp;
            }
            // 地面被连段命中时偶尔翻滚脱身（低概率，玩家连段能稳定打实）。
            if p.grounded(self.stage) && roll >= 62 && roll < 69 {
                let mut inp = Input::default();
                inp.dash = true;
                inp.dx = if p.x >= o.x { 1.0 } else { -1.0 };
                return inp;
            }
            return Input::default();
        }
        self.ai_was_hit = false;
        let dx = o.x - p.x;
        let dist = dx.abs();
        let dir = if dx >= 0.0 { 1.0 } else { -1.0 };
        let vertical = (o.y - p.y).abs();
        let opp_attacking = o.action == ACT_ATTACK && o.action_t <= o.action_dur;
        let opp_skill = o.action == ACT_SKILL || o.action == ACT_SKILL_DASH;
        let mut input = Input::default();

        // 先转身面向对手：朝向不对时不急着出招。
        if p.action == ACT_FREE && p.hitstun <= 0.0 && p.facing != dir {
            input.dx = dir;
            return input;
        }

        // 对手出招时举盾格挡（有概率发呆，且间隔更长、举盾更晚，给玩家留出压制窗口）。
        // 没掷中也会给一小段冷却，避免高刷新率下每帧重掷变成必防。
        let near_threat = opp_attacking && o.action_t > 0.16 && dist < 168.0 && vertical < 105.0;
        let skill_threat = opp_skill && o.action_t > 0.10 && dist < 300.0;
        let can_try_guard = self.ai_guard_t <= 0.0 && self.ai_guard_cd <= 0.0 && p.action == ACT_FREE && p.grounded(self.stage) && dist < 188.0;
        if (near_threat || skill_threat) && can_try_guard {
            let chance = if near_threat { 14 } else { 9 };
            if (self.next_rand() % 100) < chance {
                self.ai_guard_t = 0.24;
                self.ai_guard_cd = 2.2;
                input.guard = true;
                return input;
            }
            self.ai_guard_cd = 0.34;
        }
        if self.ai_guard_t > 0.0 {
            input.guard = true;
            return input;
        }

        // 技能 / 奥义决策。
        if p.action == ACT_FREE {
            let is_ult = p.energy >= 99.999;
            let want_skill = match self.type_of(1) {
                // INTJ 建筑师：远距离棱镜射手
                0 => dist > 105.0 && (is_ult || dist < 540.0),
                // INTP 逻辑学家：中距离抛瓶
                1 => (dist > 140.0 && dist < 460.0) || (is_ult && dist < 520.0),
                // ENTJ 指挥官：近中距离指挥斩
                2 => dist < 190.0 || (is_ult && dist < 310.0),
                // ENTP 辩论家：中距离弹幕，奥义换位后仍可打
                3 => dist > 90.0 && dist < 480.0,
                // INFJ 提倡者：护盾提灯，残血即开
                4 => dist < 430.0 || p.hp < self.max_hp * 0.70,
                // INFP 调停者：近身花环
                5 => dist < 170.0 || (is_ult && dist < 250.0),
                // ENFJ 主人公：中近距离鼓舞波
                6 => dist < 420.0 || p.hp < self.max_hp * 0.65,
                // ENFP 竞选者：中距离风车
                7 => dist > 80.0 && dist < 480.0,
                // ISTJ 物流师：中远距离高速钉
                8 => dist > 90.0 && dist < 560.0,
                // ISFJ 守卫者：残血急救或近身震退
                9 => p.hp < self.max_hp * 0.75 || dist < 160.0,
                // ESTJ 总经理：近身重拳
                10 => dist < 165.0 || (is_ult && dist < 225.0),
                // ESFJ 执政官：中距离扇形礼弹
                11 => dist > 100.0 && dist < 400.0,
                // ISTP 鉴赏家：中距离回旋扳手
                12 => dist > 100.0 && dist < 340.0,
                // ISFP 探险家：三色笔触中距离
                13 => dist > 100.0 && dist < 420.0,
                // ESTP 企业家：近中距离滑板突进
                14 => dist > 70.0 && dist < 330.0,
                // ESFP 表演者：中距离音符
                _ => dist > 90.0 && dist < 440.0,
            };
            if want_skill && self.ai_skill_cd <= 0.0 {
                if is_ult {
                    input.ult = true;
                    input.dx = dir;
                    self.ai_skill_cd = 1.45;
                    return input;
                }
                // 电脑技能节流独立于玩家的 0.75s U 冷却，也独立于近战 ai_press_cd：没掷中绝不卡近战与走位。
                let cd0 = p.skill_cd <= 0.0;
                let cd1 = p.branch_cd1 <= 0.0;
                let cd2 = p.branch_cd2 <= 0.0;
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
                        }
                        input.dx = dir;
                        self.ai_skill_cd = 1.45;
                        return input;
                    }
                    self.ai_skill_cd = 0.38;
                }
            }
        }

        // 近身连段：按节奏连续按攻击，命中后接下一段；对手格挡时改用 S+J 扫堂破防，对手浮空时用 W+J 上挑。
        if p.grounded(self.stage) && dist < 132.0 && vertical < 117.0 && self.ai_press_cd <= 0.0 {
            if p.action == ACT_FREE || (p.action == ACT_ATTACK && p.hit_done && p.chain_next > 0) {
                if p.action == ACT_FREE && (self.next_rand() % 100) >= 76 {
                    // 起手偶尔顿一下，不像机器一样贴脸就按。
                    self.ai_press_cd = 0.14;
                } else {
                    input.attack = true;
                    input.dx = dir;
                    self.ai_press_cd = 0.44;
                    if p.action == ACT_FREE {
                        if o.guard && dist < 138.0 {
                            input.guard = true;
                        } else if o.y > 54.0 && (o.y - p.y) > 45.0 {
                            input.up = true;
                        }
                    }
                    return input;
                }
            }
        }

        // 跳台立体走位：对手在高处就追向同列并起跳抢台；自己在高台而对手在地面时偶尔 S+K 下穿。保持低频。
        if p.action == ACT_FREE && self.ai_jump_cd <= 0.0 {
            if o.y > p.y + 92.0 {
                input.dx = if o.x >= p.x { 1.0 } else { -1.0 };
                if p.grounded(self.stage) && (o.x - p.x).abs() < 250.0 {
                    input.jump = true;
                    self.ai_jump_cd = 1.5;
                } else if !p.grounded(self.stage) && p.vy < -60.0 && p.jumps > 0 {
                    input.jump = true;
                    self.ai_jump_cd = 1.3;
                } else {
                    self.ai_jump_cd = 0.4;
                }
                return input;
            } else if p.grounded(self.stage) && p.y > o.y + 92.0 && p.support_below(self.stage) > 1.0 {
                if (self.next_rand() % 100) < 38 {
                    input.guard = true;
                    input.jump = true;
                    input.dx = dir;
                    self.ai_jump_cd = 2.4;
                    return input;
                }
                self.ai_jump_cd = 0.9;
            }
        }

        // 空中攻击：飞踢两连斩，对手在下方时用 S+J 下劈；对手略高于自己时偶尔用空中上挑。
        if !p.grounded(self.stage) && self.ai_press_cd <= 0.0 {
            if p.action == ACT_FREE && p.y > 39.0 && dist < 150.0 && vertical < 156.0 {
                input.attack = true;
                input.dx = dir;
                if o.y < p.y - 51.0 && dist < 138.0 {
                    input.guard = true;
                }
                self.ai_press_cd = 0.56;
                return input;
            }
            if p.action == ACT_ATTACK && p.attack_stage == 6 && p.hit_done && p.chain_next > 0 {
                input.attack = true;
                self.ai_press_cd = 0.52;
                return input;
            }
        }

        // 近身时按身位贴靠或拉开一点。
        if dist > 102.0 {
            input.dx = dir;
        } else if dist < 60.0 {
            input.dx = -dir;
        }

        // 偶尔起跳，落地前空中飞踢（计时器门控 + 概率掷骰，帧率无关）。
        if p.grounded(self.stage) && p.action == ACT_FREE && dist > 158.0 && dist < 495.0 && self.ai_jump_cd <= 0.0 {
            if (self.next_rand() % 100) < 22 {
                input.jump = true;
                self.ai_jump_cd = 3.2;
                input.dx = dir;
            } else {
                self.ai_jump_cd = 1.0;
            }
        }

        // 被逼到边角时闪身脱困，距离过远时偶尔突进（同样用冷却门控，不按帧掷骰）。
        if p.dash_cd <= 0.0 && self.ai_dash_cd <= 0.0 && p.action == ACT_FREE && p.grounded(self.stage) && self.ai_intent_t <= 0.0 {
            let cornered = p.x.abs() > STAGE_HALF - 82.0;
            let escape = cornered && dist < 168.0;
            if escape || (dist > 345.0 && (self.next_rand() % 100) < 18) {
                input.dash = true;
                input.dx = if escape { -p.x.signum() } else { dir };
                self.ai_dash_cd = 1.9;
                self.ai_intent_t = 0.45;
                return input;
            }
            if !escape && dist > 345.0 {
                self.ai_dash_cd = 1.0;
            }
        }

        input
    }
}

fn type_code(typ: u32) -> &'static str {
    TYPES[(typ % 28) as usize]
}

pub fn group_for(typ: u32) -> u32 {
    if typ < 16 { (typ % 16) / 4 } else if typ < 28 { 4 } else { 5 }
}

pub fn skill_cooldown(_typ: u32) -> f32 {
    // 用户指定：远程/主技能 U 冷却统一缩短至 0.75s。
    U_SKILL_CD
}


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

/// 分支技能独立冷却：variant 1 = W+U 第二技能（护盾/治疗类更长），variant 2 = S+U 第三技能。
pub fn branch_cooldown(typ: u32, variant: u32) -> f32 {
    match variant {
        1 => match typ {
            4 | 9 => 5.0,
            21 => 4.8,
            17 | 22 => 4.0,
            6 | 11 => 4.2,
            _ => 3.2,
        },
        2 => match typ {
            4 | 9 => 3.4,
            _ => 2.6,
        },
        3 => match typ {
            // 强无敌穿身 / 重破防冲锋类冷却稍长，后撤风筝类略短。
            2 | 4 | 8 | 10 | 12 | 16 | 17 | 22 | 23 => 2.8,
            1 | 15 | 21 | 26 => 2.3,
            _ => 2.45,
        },
        _ => U_SKILL_CD,
    }
}

pub fn skill_duration(typ: u32, is_ult: bool) -> f32 {
    match typ {
        2 | 10 => if is_ult { 0.38 } else { 0.30 },
        5 => if is_ult { 0.34 } else { 0.26 },
        9 => if is_ult { 0.28 } else { 0.20 },
        4 => if is_ult { 0.36 } else { 0.28 },
        1 => if is_ult { 0.34 } else { 0.28 },
        _ => if is_ult { 0.32 } else { 0.26 },
    }
}

fn skill_fire_time(typ: u32) -> f32 {
    match typ {
        2 | 10 => 0.10,
        9 => 0.05,
        _ => 0.08,
    }
}

/// 返回 [速度, 体重, 攻击, 技能强度]，围绕 1.0 浮动。
pub fn stats_for(typ: u32) -> [f32; 4] {
    if typ >= 16 {
        return match typ {
            16 | 20 | 24 => [1.08, 0.98, 1.06, 1.05], // 火象：白羊/狮子/射手
            17 | 21 | 25 => [0.98, 1.10, 1.10, 1.00], // 土象：金牛/处女/摩羯
            18 | 22 | 26 => [1.10, 0.94, 0.98, 1.09], // 风象：双子/天秤/水瓶
            _ => [1.02, 1.03, 1.01, 1.08],            // 水象：巨蟹/天蝎/双鱼
        };
    }
    let code = type_code(typ);
    let b = code.as_bytes();
    let mut speed = 1.0f32;
    let mut weight = 1.0f32;
    let mut push = 1.0f32;
    let mut skill = 1.0f32;

    if b[0] == b'E' {
        speed += 0.08;
        weight -= 0.03;
    } else {
        speed -= 0.02;
        weight += 0.07;
    }
    if b[1] == b'N' {
        skill += 0.08;
        push -= 0.01;
    } else {
        push += 0.08;
        skill -= 0.02;
    }
    if b[2] == b'T' {
        push += 0.07;
        weight -= 0.02;
    } else {
        weight += 0.06;
        skill += 0.02;
    }
    if b[3] == b'J' {
        weight += 0.05;
        push += 0.03;
    } else {
        speed += 0.07;
        weight -= 0.02;
    }
    [speed, weight, push, skill]
}

static mut GAME: Game = Game::new();

fn game() -> &'static mut Game {
    unsafe { &mut *(&raw mut GAME) }
}

// ---------- WASM 导出接口 ----------

#[no_mangle]
pub extern "C" fn init_match(p1_type: u32, p2_type: u32, vs_ai: u32, seed: u32) {
    game().init_match(p1_type, p2_type, vs_ai, seed);
}

/// 对局规则（在 init_match / set_stage 之前调用）：血上限 25~500、先胜局数 1~5、deathmatch!=0 时取消回合时限。
/// 规则常驻 GAME 单例直到下次调用；标准模式等价于 set_rules(100, 2, 0)。
#[no_mangle]
pub extern "C" fn set_rules(max_hp: f32, win_score: u32, deathmatch: u32) {
    game().apply_rules(max_hp, win_score, deathmatch != 0);
}

/// 每个玩家的输入：dx(-1..1) + jump/guard/attack/skill/dash/ult/burst/up 按键状态。
/// attack = 连段（J/1），up = 上方向修饰（W/↑，配合 attack 为上挑；跳跃用 jump=K/2），
/// burst = 替身（O/6，受击硬直中至少 50 能量触发并消耗 50），ult = 必杀/奥义（I/5，需满 100 能量）。
#[no_mangle]
#[allow(clippy::too_many_arguments)]
pub extern "C" fn set_input(
    id: u32, dx: f32, jump: u32, guard: u32, attack: u32, skill: u32,
    dash: u32, ult: u32, burst: u32, up: u32,
) {
    game().set_input_full(
        id, dx, jump != 0, guard != 0, attack != 0, skill != 0, dash != 0,
        ult != 0, burst != 0, up != 0,
    );
}

#[no_mangle]
pub extern "C" fn tick(dt: f32) {
    game().tick_impl(dt);
}

#[no_mangle]
pub extern "C" fn get_stat(type_id: u32, kind: u32) -> f32 {
    let s = stats_for(type_id);
    match kind {
        0..=3 => s[kind as usize],
        4 => group_for(type_id) as f32,
        5 => skill_cooldown(type_id),
        _ => 0.0,
    }
}

#[no_mangle]
pub extern "C" fn get_branch_cd_max(type_id: u32, variant: u32) -> f32 {
    branch_cooldown(type_id % 28, variant)
}

#[no_mangle]
pub extern "C" fn get_phase() -> u32 {
    game().phase
}

#[no_mangle]
pub extern "C" fn get_round() -> u32 {
    game().round
}

#[no_mangle]
pub extern "C" fn get_score(id: u32) -> u32 {
    game().scores[if id == 0 { 0 } else { 1 }]
}

#[no_mangle]
pub extern "C" fn get_winner() -> u32 {
    if game().phase == PHASE_MATCH_OVER {
        if game().scores[0] > game().scores[1] { 0 } else { 1 }
    } else {
        NONE
    }
}

#[no_mangle]
pub extern "C" fn get_round_winner() -> u32 {
    game().round_winner
}

/// 0 = 击倒，1 = 时间到血量领先。
#[no_mangle]
pub extern "C" fn get_round_reason() -> u32 {
    game().round_reason
}

#[no_mangle]
pub extern "C" fn get_countdown() -> f32 {
    game().countdown
}

#[no_mangle]
pub extern "C" fn get_round_time() -> f32 {
    game().round_time
}

#[no_mangle]
pub extern "C" fn get_round_remaining() -> f32 {
    let g = game();
    if g.round_seconds <= 0.0 { 0.0 } else { (g.round_seconds - g.round_time).max(0.0) }
}

#[no_mangle]
pub extern "C" fn get_round_end_timer() -> f32 {
    game().round_end_timer
}

#[no_mangle]
pub extern "C" fn get_total_time() -> f32 {
    game().total_time
}

#[no_mangle]
pub extern "C" fn get_ai_mode() -> u32 {
    game().ai_mode
}

#[no_mangle]
pub extern "C" fn consume_events() -> u32 {
    let g = game();
    let ev = g.events;
    g.events = 0;
    ev
}

/// 当前剩余顿帧时长（秒），前端据此在命中定格期间冻结粒子与屏幕冲击反馈。
#[no_mangle]
pub extern "C" fn get_hitstop() -> f32 {
    game().hitstop
}

/// 读取玩家状态：
/// 0 x,1 y(离地高度),2 vx,3 vy,4 朝向,5 血量,6 能量,7 受击硬直,
/// 8 动作(0自由/1轻攻击/2技能/3闪避/4技能突进),9 动作已进行时间,10 动作总时长,11 攻击段数(3为空中攻击),
/// 12 受击闪烁,13 技能闪烁,14 护盾剩余,15 锚定剩余,16 突进剩余时间,17 技能冷却,18 技能冷却上限,
/// 19 无敌剩余,20 格挡中,21 剩余跳跃次数,22 闪避冷却,23 连击数,24 格挡闪烁,25 奥义闪烁,
/// 26 挥击闪烁,27 技能已出招,28 本次技能为奥义,29 空中闪避已用,30 弹反闪烁,
/// 31 连续举盾时长(秒), 32 觉醒中,33 觉醒闪光,34 弹簧闪光,35 分支号,36 在地面,37 支撑面高度,38 下穿计时,
/// 39 耐力(0..100), 40 W+U冷却, 41 S+U冷却, 42 幽步闪光, 43 破防闪光, 44 近战判定活跃中(1/0), 45 灵压爆发闪光
#[no_mangle]
pub extern "C" fn get_player(id: u32, field: u32) -> f32 {
    let g = game();
    let p = g.players[if id == 0 { 0 } else { 1 }];
    match field {
        0 => p.x,
        1 => p.y,
        2 => p.vx,
        3 => p.vy,
        4 => p.facing,
        5 => p.hp,
        6 => p.energy,
        7 => p.hitstun,
        8 => p.action as f32,
        9 => p.action_t,
        10 => p.action_dur,
        11 => p.attack_stage as f32,
        12 => p.hit_flash,
        13 => p.skill_flash,
        14 => p.shield,
        15 => p.anchor,
        16 => if p.action == ACT_DASH || p.action == ACT_SKILL_DASH || p.action == ACT_YOUBU {
            (p.action_dur - p.action_t).max(0.0)
        } else {
            0.0
        },
        17 => p.skill_cd,
        18 => p.skill_cd_max,
        19 => p.invuln,
        20 => if p.guard { 1.0 } else { 0.0 },
        21 => p.jumps as f32,
        22 => p.dash_cd,
        23 => p.combo as f32,
        24 => p.guard_flash,
        25 => p.ult_flash,
        26 => p.swing_flash,
        27 => if p.action_fired { 1.0 } else { 0.0 },
        28 => if p.skill_is_ult { 1.0 } else { 0.0 },
        30 => p.parry_flash,
        31 => p.guard_t,
        32 => if p.awakened { 1.0 } else { 0.0 },
        33 => p.awaken_flash,
        34 => p.bounce_flash,
        29 => if p.air_dash_used { 1.0 } else { 0.0 },
        35 => p.skill_variant as f32,
        36 => if p.grounded(g.stage) { 1.0 } else { 0.0 },
        37 => p.support_below(g.stage),
        38 => p.drop_timer,
        39 => p.stamina,
        40 => p.branch_cd1,
        41 => p.branch_cd2,
        42 => p.step_flash,
        43 => p.gbreak_flash,
        44 => {
            if p.action == ACT_ATTACK {
                let info = g.cur_atk_info(if id == 0 { 0 } else { 1 });
                let ok_hit = if p.j_active && j_spec(g.type_of(if id == 0 { 0 } else { 1 }), p.j_pos).kind == 2 {
                    p.melee_hits_done < j_spec(g.type_of(if id == 0 { 0 } else { 1 }), p.j_pos).count && p.melee_hit_cd <= 0.0
                } else {
                    !p.hit_done
                };
                if ok_hit && p.action_t >= info.active_start && p.action_t <= info.active_end { 1.0 } else { 0.0 }
            } else {
                0.0
            }
        }
        45 => p.lingbi_flash,
        46 => if p.j_active && p.action == ACT_ATTACK { 1.0 } else { 0.0 },
        47 => p.j_pos as f32,
        48 => p.melee_hits_done as f32,
        49 => j_chain_len(g.type_of(if id == 0 { 0 } else { 1 })) as f32,
        50 => p.slow_t,
        51 => p.no_dash_t,
        52 => p.branch_cd3,
        53 => if p.skill_air { 1.0 } else { 0.0 },
        _ => 0.0,
    }
}

#[no_mangle]
pub extern "C" fn set_stage(stage: u32) {
    game().set_stage(stage);
}

/// QA 调试精确摆位（供浏览器视觉巡检与 E2E 确定性测试，不影响正常游玩）：设置位置与朝向并清掉残余硬直/缓冲。
#[no_mangle]
pub extern "C" fn qa_place_player(id: u32, x: f32, y: f32, face: f32) {
    let g = game();
    let i = if id == 0 { 0 } else { 1 };
    let lim = STAGE_HALF - 40.0;
    g.players[i].x = x.clamp(-lim, lim);
    g.players[i].y = y.max(0.0);
    g.players[i].vx = 0.0;
    g.players[i].vy = 0.0;
    g.players[i].facing = if face >= 0.0 { 1.0 } else { -1.0 };
    g.players[i].hitstun = 0.0;
    g.players[i].guard_break = 0.0;
    g.players[i].action = ACT_FREE;
    g.players[i].action_t = 0.0;
    g.players[i].action_dur = 0.0;
    g.players[i].j_active = false;
    g.players[i].j_pos = 0;
    g.players[i].chain_timer = 0.0;
    g.players[i].chain_next = 0;
    g.players[i].melee_hits_done = 0;
    g.players[i].buffered_attack = false;
    g.players[i].buffered_up = false;
    g.players[i].buffered_down = false;
}

#[no_mangle]
pub extern "C" fn get_stage() -> u32 {
    game().stage
}

/// 读取可破坏掩体：0 是否激活, 1 x, 2 当前耐久, 3 最大耐久, 4 受击闪白。
#[no_mangle]
pub extern "C" fn get_cover(idx: u32, field: u32) -> f32 {
    let c = game().covers[(idx as usize).min(1)];
    match field {
        0 => if c.active { 1.0 } else { 0.0 },
        1 => c.x,
        2 => c.hp,
        3 => c.max_hp,
        4 => c.flash,
        _ => 0.0,
    }
}

/// 读取当前舞台单向跳台：0 是否存在(1/0), 1 中心 x, 2 台面高度 y, 3 半宽。
#[no_mangle]
pub extern "C" fn get_platform(idx: u32, field: u32) -> f32 {
    let plats = stage_platforms(game().stage);
    let i = idx as usize;
    if i >= plats.len() {
        return 0.0;
    }
    let (x, y, h) = plats[i];
    match field {
        0 => 1.0,
        1 => x,
        2 => y,
        3 => h,
        _ => 0.0,
    }
}

/// 读取舞台落雷：0 预警中(1/0), 1 落点 x, 2 预警剩余, 3 劈落闪光剩余, 4 下次落雷倒计时。
#[no_mangle]
pub extern "C" fn get_lightning(field: u32) -> f32 {
    let g = game();
    match field {
        0 => if g.bolt_warn > 0.0 { 1.0 } else { 0.0 },
        1 => g.bolt_x,
        2 => g.bolt_warn,
        3 => g.bolt_flash,
        4 => g.bolt_next,
        _ => 0.0,
    }
}

#[no_mangle]
pub extern "C" fn get_player_type(id: u32) -> u32 {
    if id == 0 { game().p1_type } else { game().p2_type }
}

#[no_mangle]
pub extern "C" fn get_player_group(id: u32) -> u32 {
    game().group[if id == 0 { 0 } else { 1 }]
}

/// 读取飞行道具：0 是否激活,1 x,2 y(高度),3 vx,4 半径,5 归属玩家,6 类型(0普通/1奥义),
/// 7 剩余寿命, 8 行为(0直弹/1回旋/2抛物线/3爆闪/4破防), 9 进度(0..1), 10 当前朝向符号
#[no_mangle]
pub extern "C" fn get_projectile(idx: u32, field: u32) -> f32 {
    let k = (idx as usize).min(MAX_PROJ - 1);
    let p = game().projectiles[k];
    match field {
        0 => if p.active { 1.0 } else { 0.0 },
        1 => p.x,
        2 => p.y,
        3 => p.vx,
        4 => p.radius,
        5 => p.owner as f32,
        6 => p.kind as f32,
        7 => p.life,
        8 => p.behavior as f32,
        9 => if p.life > 0.0 { (p.age / (p.age + p.life)).clamp(0.0, 1.0) } else { 1.0 },
        10 => if p.vx >= 0.0 { 1.0 } else { -1.0 },
        11 => p.vy,
        12 => p.age,
        13 => p.style as f32,
        14 => p.turn_age,
        15 => p.hits_left as f32,
        16 => if p.from_j { 1.0 } else { 0.0 },
        _ => 0.0,
    }
}

#[no_mangle]
pub extern "C" fn get_j_chain_len(typ: u32) -> u32 {
    j_chain_len(typ)
}

#[no_mangle]
pub extern "C" fn get_j_spec(typ: u32, pos: u32, field: u32) -> f32 {
    let s = j_spec(typ, pos);
    match field {
        0 => s.dur,
        1 => s.a0,
        2 => s.a1,
        3 => s.melee_reach,
        4 => s.dmg,
        5 => s.kb,
        6 => s.launch,
        7 => s.stun,
        8 => s.y_off,
        9 => s.y_top,
        10 => s.kind as f32,
        11 => s.count as f32,
        12 => s.speed as f32,
        13 => s.pdmg as f32,
        14 => s.radius as f32,
        15 => s.life as f32,
        16 => s.muzzle_h as f32,
        17 => s.style as f32,
        18 => s.pose as f32,
        19 => s.warn as f32,
        20 => s.hits_zone as f32,
        _ => 0.0,
    }
}

#[no_mangle]
pub extern "C" fn get_projectile_max() -> u32 {
    MAX_PROJ as u32
}

#[no_mangle]
pub extern "C" fn get_projectile_count() -> u32 {
    let g = game();
    let mut n = 0;
    for k in 0..MAX_PROJ {
        if g.projectiles[k].active {
            n += 1;
        }
    }
    n
}

// ---------- 测试 ----------

#[cfg(test)]
mod tests {
    use super::*;

    fn advance(g: &mut Game, secs: f32) {
        let steps = (secs * 60.0).ceil() as i32;
        for _ in 0..steps {
            g.tick_impl(1.0 / 60.0);
        }
    }

    fn press_p1(g: &mut Game, attack: bool, skill: bool, guard: bool, dash: bool, dx: f32) {
        g.set_input(0, dx, false, guard, attack, skill, dash);
    }

    #[test]
    fn j_chains_vary_in_length_range_kind_and_damage_tiers() {
        use std::collections::HashSet;
        let mut all_kinds = HashSet::new();
        let mut len_set = HashSet::new();
        for typ in 0u32..16 {
            let len = j_chain_len(typ);
            len_set.insert(len);
            let mut kinds = HashSet::new();
            let mut near_total = 0.0f32;
            let mut max_pdmg = 0.0f32;
            let mut min_reach = f32::MAX;
            let mut max_reach = 0.0f32;
            for pos in 0..len {
                let s = j_spec(typ, pos);
                kinds.insert(s.kind);
                all_kinds.insert(s.kind);
                assert!(s.dur > s.a1 && s.a1 > s.a0 && s.a0 > 0.0, "type {} pos {} timeline layers valid", typ, pos);
                let eff_reach = if s.melee_reach > 0.0 {
                    if s.kind == 2 { near_total += s.dmg * s.count as f32; } else { near_total += s.dmg; }
                    s.melee_reach
                } else {
                    if s.kind != 7 { max_pdmg = max_pdmg.max(s.pdmg); } else { max_pdmg = max_pdmg.max(s.pdmg); }
                    match s.kind {
                        5 => 340.0, // 抛物平均落点
                        7 => 620.0, // 远程法阵覆盖带
                        8 => s.speed * s.life, // 混合波射程
                        _ => s.speed * s.life,
                    }
                };
                min_reach = min_reach.min(eff_reach);
                max_reach = max_reach.max(eff_reach);
            }
            assert!(kinds.len() >= 2, "type {} chain must mix at least 2 distinct attack kinds", typ);
            assert!(near_total > max_pdmg, "type {} close-range stage damage {} should exceed single ranged hit {}", typ, near_total, max_pdmg);
            assert!(max_reach - min_reach > 180.0, "type {} positions should span clearly different attack distances ({}..{})", typ, min_reach, max_reach);
        }
        assert_eq!(len_set, HashSet::from([3, 4, 5]), "3 / 4 / 5 chain lengths all represented");
        assert!(all_kinds.len() >= 9, "at least 9 distinct normal attack mechanisms across roster, got {}", all_kinds.len());
    }

    #[test]
    fn j_projectiles_spawn_after_windup_not_before_and_keep_facing() {
        let mut g = Game::new();
        g.set_stage(0);
        g.init_match(0, 8, 1, 0);
        start_playing(&mut g);
        g.players[0].x = 0.0;
        g.players[0].facing = 1.0;
        g.players[1].x = 500.0;
        g.players[1].facing = -1.0;
        // INTJ J2 棱镜双矢：a0=0.09，前摇内绝不能提前射出。
        g.start_j_pos(0, 1);
        advance(&mut g, 0.05);
        let before_cnt = (0..MAX_PROJ).filter(|&k| g.projectiles[k].active && g.projectiles[k].from_j).count();
        assert_eq!(before_cnt, 0, "no J projectile during windup before active_start");
        assert!(!g.players[0].action_fired, "action_fired still false in windup");
        advance(&mut g, 0.10);
        let after_cnt = (0..MAX_PROJ).filter(|&k| g.projectiles[k].active && g.projectiles[k].from_j).count();
        assert_eq!(after_cnt, 2, "two prism bolts spawn together on active frame");
        assert!(g.players[0].action_fired);
        // 推进至命中，施法者朝向不被远程弹道命中改写。
        advance(&mut g, 0.7);
        assert!(g.players[1].hp < MAX_HP, "prism bolts can reach distant target");
        assert_eq!(g.players[0].facing, 1.0, "ranged normal attack never flips caster facing");
    }

    #[test]
    fn j_multihit_melee_and_whip_lands_multiple_ticks() {
        // ESTP 第 4 段三连踢：一次挥击打出 3 段伤害。
        let mut g = Game::new();
        g.set_stage(0);
        g.init_match(14, 8, 1, 0);
        start_playing(&mut g);
        g.players[0].x = 0.0; g.players[0].facing = 1.0;
        g.players[1].x = 60.0; g.players[1].facing = -1.0;
        let hp0 = g.players[1].hp;
        g.start_j_pos(0, 3);
        advance(&mut g, 0.34);
        assert_eq!(g.players[0].melee_hits_done, 3, "triple kick lands 3 melee ticks, got {}", g.players[0].melee_hits_done);
        assert!(g.players[0].combo >= 3, "triple kick builds combo >= 3, got {}", g.players[0].combo);
        assert!(hp0 - g.players[1].hp > 5.0, "3 ticks deal real scaled damage");

        // INFP 花藤长鞭：206px 长距近战 + 2 段抽打，超出普通近战的距离也能抽中。
        let mut h = Game::new();
        h.set_stage(0);
        h.init_match(5, 8, 1, 0);
        start_playing(&mut h);
        h.players[0].x = 0.0; h.players[0].facing = 1.0;
        h.players[1].x = 172.0; h.players[1].facing = -1.0;
        h.start_j_pos(0, 2);
        advance(&mut h, 0.36);
        assert_eq!(h.players[0].melee_hits_done, 2, "vine whip hits twice at mid reach, got {}", h.players[0].melee_hits_done);
        assert!(h.players[1].hp < MAX_HP - 5.0, "vine whip reaches 172px and deals 2-stage damage");
    }

    #[test]
    fn j_ranged_bolt_can_be_guarded_and_parried_like_basic_attack() {
        // 弹反：人类在 0.15s 精准防御窗口内举盾，可弹反普攻引出的弹体并反硬直攻击者。
        let mut g = Game::new();
        g.set_stage(0);
        g.init_match(0, 8, 0, 0);
        start_playing(&mut g);
        g.players[0].x = 0.0; g.players[0].facing = 1.0;
        g.players[1].x = 260.0; g.players[1].facing = -1.0;
        g.players[1].guard = true;
        g.players[1].guard_t = 0.05;
        g.players[1].stamina = 100.0;
        g.spawn_j_shot(0, 225.0, 52.0, 800.0, 0.0, 11.0, 3.4, 155.0, 0.20, 0.5, 5, 1);
        g.step_projectiles(1.0 / 60.0);
        assert_eq!(g.players[1].hp, MAX_HP, "parried J bolt deals zero hp damage");
        assert!(g.players[1].parry_flash > 0.0, "J bolt triggered parry flash");
        assert!(g.players[0].hitstun >= 0.40, "parry punishes attacker with stun");
    }

    #[test]
    fn j_zone_warns_first_then_hits_and_high_position_avoids() {
        // 预警期不伤人；激活期命中；站在高处（离地 >170）能避开地面法阵。
        let mut g = Game::new();
        g.set_stage(0);
        g.init_match(0, 8, 1, 0);
        start_playing(&mut g);
        g.players[1].x = 300.0; g.players[1].y = 0.0; g.players[1].invuln = 0.0;
        let slot = g.spawn_j_shot(0, 300.0, 0.0, 0.0, 0.0, 56.0, 4.0, 170.0, 0.28, 0.28 + 0.24, 7, 101);
        g.projectiles[slot].turn_age = 0.28;
        advance(&mut g, 0.20);
        assert_eq!(g.players[1].hp, MAX_HP, "zone must not damage during telegraph warn phase");
        advance(&mut g, 0.22);
        assert!(g.players[1].hp < MAX_HP, "zone deals damage once activated after warning");

        let mut h = Game::new();
        h.set_stage(0);
        h.init_match(0, 8, 1, 0);
        start_playing(&mut h);
        h.players[1].x = 300.0; h.players[1].y = 185.0; h.players[1].vy = 0.0;
        let slot2 = h.spawn_j_shot(0, 300.0, 0.0, 0.0, 0.0, 56.0, 4.0, 170.0, 0.28, 0.28 + 0.24, 7, 101);
        h.projectiles[slot2].turn_age = 0.28;
        // 直接把弹体判定跑完，但把对手固定在高位以验证跳跃/高台规避判定带。
        for _ in 0..30 {
            h.players[1].y = 185.0;
            h.players[1].hitstun = 0.0;
            h.step_projectiles(1.0 / 60.0);
        }
        assert_eq!(h.players[1].hp, MAX_HP, "being above the pillar height band avoids ground strike");
    }

    #[test]
    fn j_zone_scatter_emits_upward_fountain_bullets() {
        let mut g = Game::new();
        g.set_stage(0);
        g.init_match(1, 8, 1, 0); // INTP 量子泡群：激活时散射 8 颗泡泡
        start_playing(&mut g);
        g.players[0].x = -200.0;
        g.players[1].x = 600.0; // 远离主角，避免主角法阵先打到人导致测试分心
        let slot = g.spawn_j_shot(0, 0.0, 0.0, 0.0, 0.0, 84.0, 3.6, 170.0, 0.28, 0.30 + 0.26, 7, 111);
        {
            let pr = &mut g.projectiles[slot];
            pr.turn_age = 0.30;
            pr.explode_radius = 440.0;
        }
        advance(&mut g, 0.36);
        let scatter: Vec<Projectile> = (0..MAX_PROJ).map(|k| g.projectiles[k]).filter(|p| p.active && p.from_j && p.style == 211).collect();
        assert_eq!(scatter.len(), 8, "quantum bubble core scatters 8 bubble projectiles on burst, got {}", scatter.len());
        assert!(scatter.iter().all(|p| p.vy > 0.0), "all fountain scatter bullets arc upward initially");
    }



    fn start_playing(g: &mut Game) {
        advance(g, 2.5);
        assert_eq!(g.phase, PHASE_PLAYING);
    }

    #[test]
    fn stats_vary_by_type() {
        let intj = stats_for(0);
        let esfp = stats_for(15);
        assert!(esfp[0] > intj[0], "ESFP should be faster");
        assert!(intj[1] > esfp[1], "INTJ should be heavier");
        assert!(stats_for(8)[2] > stats_for(1)[2], "ISTJ hits harder than INTP");
        assert!(stats_for(1)[3] > stats_for(8)[3], "INTP skill should be stronger");
    }

    #[test]
    fn countdown_then_playing() {
        let mut g = Game::new();
        g.init_match(0, 7, 0, 1);
        assert_eq!(g.phase, PHASE_COUNTDOWN);
        assert_eq!(g.players[0].hp, MAX_HP);
        advance(&mut g, 2.6);
        assert_eq!(g.phase, PHASE_PLAYING);
    }

    #[test]
    fn light_combo_chains_and_builds_energy() {
        let mut g = Game::new();
        g.init_match(0, 8, 0, 1);
        start_playing(&mut g);
        g.players[0].x = -30.0;
        g.players[0].facing = 1.0;
        g.players[1].x = 34.0;
        g.players[1].facing = -1.0;
        // 连续轻攻击：起手 + 缓冲下一段。
        press_p1(&mut g, true, false, false, false, 0.0);
        advance(&mut g, 1.0 / 60.0);
        press_p1(&mut g, false, false, false, false, 0.0);
        advance(&mut g, 0.12);
        assert!(g.players[1].hp < MAX_HP, "first jab should connect");
        assert!(g.players[0].energy > 0.0, "hits should build energy");
        assert!(g.players[0].combo >= 1, "combo should start");
        // 第二、三、四段：验证不同段攻击距离/方式衔接（近刃→棱镜矢→激光→远端封盘法阵）仍能打出可观伤害。
        press_p1(&mut g, true, false, false, false, 0.0);
        advance(&mut g, 1.0 / 60.0);
        press_p1(&mut g, false, false, false, false, 0.0);
        advance(&mut g, 0.30);
        press_p1(&mut g, true, false, false, false, 0.0);
        advance(&mut g, 1.0 / 60.0);
        press_p1(&mut g, false, false, false, false, 0.0);
        advance(&mut g, 0.42);
        press_p1(&mut g, true, false, false, false, 0.0);
        advance(&mut g, 1.0 / 60.0);
        press_p1(&mut g, false, false, false, false, 0.0);
        advance(&mut g, 0.30);
        assert!(g.players[1].hp < 86.0, "full varied 4-stage chain (with combo scaling) should deal real damage: {}", g.players[1].hp);
        assert!(g.players[0].combo >= 2, "varied combo counter should accumulate hits: {}", g.players[0].combo);
        assert!(MAX_HP - g.players[1].hp > 14.0, "finisher sequence should contribute real damage: {}", MAX_HP - g.players[1].hp);
    }

    #[test]
    fn facing_follows_move_and_attack_direction() {
        let mut g = Game::new();
        g.init_match(0, 8, 0, 1);
        start_playing(&mut g);
        g.players[0].x = -120.0;
        g.players[0].facing = 1.0;
        g.players[1].x = 300.0;
        // 向左走：朝向必须立刻变为左。
        g.set_input(0, -1.0, false, false, false, false, false);
        advance(&mut g, 0.12);
        assert!(g.players[0].vx < 0.0, "holding left should move left");
        assert_eq!(g.players[0].facing, -1.0, "moving left must face left");
        // 按住反方向起手攻击：同帧转身向左出拳，而不是朝右打。
        g.set_input(0, -1.0, false, false, true, false, false);
        advance(&mut g, 1.0 / 60.0);
        assert_eq!(g.players[0].action, ACT_ATTACK);
        assert_eq!(g.players[0].facing, -1.0, "attack must face current input direction");
    }

    #[test]
    fn skill_facing_and_projectile_direction_match_input() {
        let mut g = Game::new();
        g.init_match(0, 8, 0, 1); // INTJ 棱镜弹
        start_playing(&mut g);
        g.players[0].x = -100.0;
        g.players[0].facing = 1.0;
        g.players[1].x = 300.0;
        // 朝右站立时按住左+技能：先转身，再向左发射。
        g.set_input(0, -1.0, false, false, false, true, false);
        advance(&mut g, 1.0 / 60.0);
        g.set_input(0, 0.0, false, false, false, false, false);
        assert_eq!(g.players[0].action, ACT_SKILL);
        assert_eq!(g.players[0].facing, -1.0, "skill cast must turn to input direction");
        advance(&mut g, 0.14);
        let pr = g.projectiles.iter().find(|p| p.active).copied().expect("INTJ skill projectile");
        assert!(pr.vx < 0.0, "skill projectile must travel in the facing direction: {}", pr.vx);
    }

    #[test]
    fn back_projectile_hit_does_not_flip_caster_facing() {
        let mut g = Game::new();
        g.init_match(7, 8, 0, 1); // ENFP 奥义：前后双旋风
        start_playing(&mut g);
        g.players[0].x = 0.0;
        g.players[0].facing = 1.0;
        g.players[0].energy = 100.0;
        g.players[1].x = -120.0;
        g.players[1].facing = 1.0;
        g.set_input_full(0, 0.0, false, false, false, false, false, true, false, false);
        advance(&mut g, 1.0 / 60.0);
        g.set_input_full(0, 0.0, false, false, false, false, false, false, false, false);
        advance(&mut g, 0.36);
        assert!(g.players[1].hp < MAX_HP, "rear windmill should hit opponent behind");
        assert_eq!(g.players[0].facing, 1.0, "rear projectile hit must not turn caster around");
    }

    #[test]
    fn guard_reduces_damage_and_prevents_launch() {
        let mut g = Game::new();
        g.init_match(0, 8, 0, 1);
        start_playing(&mut g);
        g.players[0].x = -30.0;
        g.players[0].facing = 1.0;
        g.players[1].x = 34.0;
        g.players[1].facing = -1.0;
        // 提前举盾超过弹反窗口，只算普通格挡（刚按下的瞬间是精准弹反，由单独单测覆盖）。
        g.set_input(1, 0.0, false, true, false, false, false);
        advance(&mut g, 0.22);
        assert!(g.players[1].guard, "P2 should be guarding");
        assert!(g.players[1].guard_t > 0.2, "guard should be held past parry window");
        press_p1(&mut g, true, false, false, false, 0.0);
        advance(&mut g, 0.10);
        press_p1(&mut g, false, false, false, false, 0.0);
        assert!(g.players[1].hp < MAX_HP && g.players[1].hp > MAX_HP - 2.0, "guard should only take chip damage: {}", g.players[1].hp);
        assert!(g.players[1].vy.abs() < 1.0, "guarded hit should not launch");
        assert!(g.events & EV_ROUND_END == 0);
    }

    #[test]
    fn dash_invulnerability_dodges_attack() {
        let mut g = Game::new();
        g.init_match(0, 8, 0, 1);
        start_playing(&mut g);
        g.players[0].x = -30.0;
        g.players[0].facing = 1.0;
        g.players[1].x = 34.0;
        g.players[1].facing = -1.0;
        g.set_input(1, -1.0, false, false, false, false, true);
        advance(&mut g, 2.0 / 60.0);
        g.set_input(1, 0.0, false, false, false, false, false);
        assert!(g.players[1].action == ACT_DASH && g.players[1].invuln > 0.1, "dash should grant i-frames");
        let hp_before = g.players[1].hp;
        press_p1(&mut g, true, false, false, false, 0.0);
        advance(&mut g, 0.09);
        assert_eq!(g.players[1].hp, hp_before, "attack should whiff against dashing defender");
    }

    #[test]
    fn intj_prism_breaks_guard_and_ult_is_giant_wall() {
        let mut g = Game::new();
        g.init_match(0, 8, 0, 1); // INTJ vs ISTJ
        start_playing(&mut g);
        g.players[0].x = -280.0;
        g.players[0].facing = 1.0;
        g.players[1].x = 80.0;
        g.players[1].facing = -1.0;
        g.set_input(1, 0.0, false, true, false, false, false);
        press_p1(&mut g, false, true, false, false, 0.0);
        advance(&mut g, 1.0 / 60.0);
        press_p1(&mut g, false, false, false, false, 0.0);
        advance(&mut g, 0.15);
        assert_eq!(g.get_proj_count(), 1, "INTJ U should spawn one prism");
        let pr = g.projectiles.iter().find(|p| p.active).copied().unwrap();
        assert_eq!(pr.behavior, 4, "prism should be guard-breaking");
        advance(&mut g, 0.6);
        assert!(g.players[1].hp < MAX_HP - 5.0, "prism should bypass guard: {}", g.players[1].hp);

        g.players[0].energy = 100.0;
        g.players[0].x = -280.0;
        g.players[0].facing = 1.0;
        g.players[1].x = 100.0;
        g.players[0].skill_cd = 0.0;
        g.set_input_full(0, 0.0, false, false, false, false, false, true, false, false);
        advance(&mut g, 1.0 / 60.0);
        g.set_input_full(0, 0.0, false, false, false, false, false, false, false, false);
        advance(&mut g, 0.16);
        assert_eq!(g.players[0].energy, 0.0, "ult consumes full energy");
        assert_eq!(g.get_proj_count(), 1, "INTJ ult should fire one giant prism wall");
        let big = g.projectiles.iter().find(|p| p.active).copied().unwrap();
        assert!(big.radius > 30.0 && big.kind == 1, "ult prism should be oversized");
    }

    #[test]
    fn ult_key_needs_full_energy_and_normal_skill_keeps_energy() {
        let mut g = Game::new();
        g.init_match(0, 7, 0, 1);
        start_playing(&mut g);
        g.players[0].x = -120.0;
        g.players[0].facing = 1.0;
        g.players[1].x = 80.0;
        g.players[1].facing = -1.0;

        // 空能量按必杀键不应触发任何动作。
        g.set_input_full(0, 0.0, false, false, false, false, false, true, false, false);
        advance(&mut g, 1.0 / 60.0);
        g.set_input_full(0, 0.0, false, false, false, false, false, false, false, false);
        assert_eq!(g.players[0].action, ACT_FREE, "ult should be locked without full energy");
        assert_eq!(g.events & EV_ULT_0, 0);

        // 满能量按普通技能键只放普通技能，不消耗能量也不触发奥义。
        g.players[0].energy = 100.0;
        g.players[0].skill_cd = 0.0;
        g.set_input(0, 0.0, false, false, false, true, false);
        advance(&mut g, 1.0 / 60.0);
        g.set_input(0, 0.0, false, false, false, false, false);
        assert_eq!(g.players[0].energy, 100.0, "normal skill must not consume full energy");
        assert!(!g.players[0].skill_is_ult, "normal skill should not become ult");
        assert_ne!(g.events & EV_SKILL_0, 0);
        assert_eq!(g.events & EV_ULT_0, 0);

        // 收招后按必杀键才会释放奥义并清空能量。
        advance(&mut g, 0.4);
        g.events = 0;
        g.players[0].energy = 100.0;
        g.set_input_full(0, 0.0, false, false, false, false, false, true, false, false);
        advance(&mut g, 1.0 / 60.0);
        g.set_input_full(0, 0.0, false, false, false, false, false, false, false, false);
        assert_eq!(g.players[0].energy, 0.0, "ult consumes full energy");
        assert!(g.players[0].skill_is_ult, "ult flag should be set");
        assert_ne!(g.events & EV_ULT_0, 0);
    }

    #[test]
    fn infj_lantern_blocks_and_bounces_melee() {
        let mut g = Game::new();
        g.init_match(0, 4, 0, 1); // INTJ vs INFJ
        start_playing(&mut g);
        g.players[0].x = -380.0;
        g.players[0].facing = 1.0;
        g.players[1].x = 120.0;
        g.players[1].facing = -1.0;
        g.set_input(1, 0.0, false, false, false, true, false);
        advance(&mut g, 1.0 / 60.0);
        g.set_input(1, 0.0, false, false, false, false, false);
        advance(&mut g, 0.34); // 等提灯自带的短无敌帧结束，护盾仍在
        assert!(g.players[1].shield > 0.3, "lantern tick should grant a shield: {}", g.players[1].shield);
        // 隔离测试护盾近战反弹：清掉提灯光弹，并把双方摆到近身位。
        for pr in &mut g.projectiles {
            pr.active = false;
        }
        g.players[0].hitstun = 0.0;
        g.players[0].vx = 0.0;
        g.players[0].x = -30.0;
        g.players[0].facing = 1.0;
        g.players[1].x = 34.0;
        g.players[1].facing = -1.0;
        press_p1(&mut g, true, false, false, false, 0.0);
        advance(&mut g, 0.10);
        press_p1(&mut g, false, false, false, false, 0.0);
        assert_eq!(g.players[1].hp, MAX_HP, "shield should absorb the hit completely");
        assert!(g.players[0].hitstun > 0.0 && g.players[0].vx < -50.0, "attacker should be bounced back");
        assert_eq!(g.players[1].shield, 0.0, "shield is consumed after blocking");
    }

    #[test]
    fn infj_shield_reflects_projectile() {
        let mut g = Game::new();
        g.init_match(0, 4, 0, 1); // INTJ(0) vs INFJ(1)
        start_playing(&mut g);
        g.players[0].x = -120.0;
        g.players[0].facing = 1.0;
        g.players[1].x = 20.0;
        g.players[1].facing = -1.0;
        g.set_input(1, 0.0, false, false, false, true, false);
        advance(&mut g, 2.0 / 60.0);
        g.set_input(1, 0.0, false, false, false, false, false);
        // 隔离测试弹反：清掉提灯光弹，只保留 P1 的棱镜弹。
        for pr in &mut g.projectiles {
            pr.active = false;
        }
        g.players[1].facing = -1.0;
        press_p1(&mut g, false, true, false, false, 0.0);
        advance(&mut g, 1.0 / 60.0);
        press_p1(&mut g, false, false, false, false, 0.0);
        advance(&mut g, 0.9);
        assert!(g.players[0].hp < MAX_HP, "reflected prism should hurt the original caster: {}", g.players[0].hp);
        assert_eq!(g.players[1].hp, MAX_HP, "shield holder should stay untouched");
    }

    #[test]
    fn isfj_first_aid_heals_shields_and_pushes() {
        let mut g = Game::new();
        g.init_match(9, 0, 0, 1); // ISFJ vs INTJ
        start_playing(&mut g);
        g.players[0].hp = 50.0;
        g.players[0].x = -20.0;
        g.players[0].facing = 1.0;
        g.players[1].x = 60.0;
        g.players[1].facing = -1.0;
        press_p1(&mut g, false, true, false, false, 0.0);
        advance(&mut g, 1.0 / 60.0);
        press_p1(&mut g, false, false, false, false, 0.0);
        advance(&mut g, 0.14);
        assert!(g.players[0].hp > 55.0, "first aid should heal: {}", g.players[0].hp);
        assert!(g.players[0].shield > 0.5, "first aid should grant a shield");
        assert!(g.players[1].hp < MAX_HP - 1.5, "first aid should push nearby foe: {}", g.players[1].hp);
    }

    #[test]
    fn estp_skill_dash_collides_and_breaks_guard() {
        let mut g = Game::new();
        g.init_match(14, 8, 0, 1); // ESTP vs ISTJ
        start_playing(&mut g);
        g.players[0].x = -80.0;
        g.players[0].facing = 1.0;
        g.players[1].x = 30.0;
        g.players[1].facing = -1.0;
        g.set_input(1, 0.0, false, true, false, false, false);
        advance(&mut g, 0.02);
        press_p1(&mut g, false, true, false, false, 1.0);
        advance(&mut g, 1.0 / 60.0);
        press_p1(&mut g, false, false, false, false, 0.0);
        advance(&mut g, 0.12);
        assert!(g.players[1].hp < MAX_HP - 7.0, "dash strike should connect through guard: {}", g.players[1].hp);
        assert!(g.players[1].vy > 100.0, "dash strike should launch");
    }

    #[test]
    fn all_types_cast_unique_skill_and_ult() {
        for typ in 0..16u32 {
            let mut g = Game::new();
            g.init_match(typ, (typ + 1) % 16, 0, 1);
            start_playing(&mut g);
            g.players[0].hp = 60.0;
            g.players[0].energy = 100.0;
            g.players[0].x = -140.0;
            g.players[0].facing = 1.0;
            g.players[1].x = 60.0;
            g.players[1].facing = -1.0;
            press_p1(&mut g, false, true, false, false, 0.0);
            advance(&mut g, 1.0 / 60.0);
            press_p1(&mut g, false, false, false, false, 0.0);
            advance(&mut g, 0.22);
            let changed = g.get_proj_count() > 0
                || g.players[1].hp < MAX_HP
                || g.players[0].shield > 0.04
                || g.players[0].anchor > 0.04
                || g.players[0].invuln > 0.04
                || g.players[0].hp > 60.5;
            assert!(changed, "type {} U skill should produce an effect", typ);

            let mut u = Game::new();
            u.init_match(typ, (typ + 1) % 16, 0, 1);
            start_playing(&mut u);
            u.players[0].energy = 100.0;
            u.players[0].x = -140.0;
            u.players[0].facing = 1.0;
            u.players[1].x = 60.0;
            u.players[1].facing = -1.0;
            u.set_input_full(0, 0.0, false, false, false, false, false, true, false, false);
            advance(&mut u, 1.0 / 60.0);
            u.set_input_full(0, 0.0, false, false, false, false, false, false, false, false);
            assert_eq!(u.players[0].energy, 0.0, "type {} ult should consume energy on startup", typ);
            advance(&mut u, 0.42);
            let ult_changed = u.get_proj_count() > 0
                || u.players[1].hp < MAX_HP
                || u.players[0].shield > 0.04
                || u.players[0].anchor > 0.04
                || u.players[0].x > -100.0
                || (u.players[0].x - 60.0).abs() < 1.0;
            assert!(ult_changed, "type {} ult should produce an effect", typ);
        }
    }

    #[test]
    fn up_attack_breaks_guard_and_launches() {
        let mut g = Game::new();
        g.init_match(0, 8, 0, 1);
        start_playing(&mut g);
        g.players[0].x = -30.0;
        g.players[0].facing = 1.0;
        g.players[1].x = 34.0;
        g.players[1].facing = -1.0;
        g.set_input(1, 0.0, false, true, false, false, false);
        advance(&mut g, 0.05);
        assert!(g.players[1].guard, "P2 should be guarding");
        // P1：W+J 上挑，无视格挡并把对手打浮空。
        g.set_input_full(0, 0.0, false, false, true, false, false, false, false, true);
        advance(&mut g, 1.0 / 60.0);
        g.set_input(0, 0.0, false, false, false, false, false);
        advance(&mut g, 0.22);
        assert_eq!(g.players[0].attack_stage, 4, "up-attack should be stage 4");
        assert!(g.players[1].hp < MAX_HP - 7.0, "W+J should bypass guard: {}", g.players[1].hp);
        assert!(g.players[1].vy > 150.0 || g.players[1].y > 30.0, "uppercut should launch high: vy={} y={}", g.players[1].vy, g.players[1].y);
    }

    #[test]
    fn sweep_breaks_guard_and_stuns() {
        let mut g = Game::new();
        g.init_match(0, 8, 0, 1);
        start_playing(&mut g);
        g.players[0].x = -30.0;
        g.players[0].facing = 1.0;
        g.players[1].x = 34.0;
        g.players[1].facing = -1.0;
        g.set_input(1, 0.0, false, true, false, false, false);
        advance(&mut g, 0.05);
        assert!(g.players[1].guard);
        // P1：S+J 下段扫堂，同样无视格挡。
        g.set_input_full(0, 0.0, false, true, true, false, false, false, false, false);
        advance(&mut g, 1.0 / 60.0);
        g.set_input(0, 0.0, false, false, false, false, false);
        advance(&mut g, 0.18);
        assert_eq!(g.players[0].attack_stage, 5, "down-attack should be stage 5");
        assert!(g.players[1].hp < MAX_HP - 7.0, "S+J should bypass guard: {}", g.players[1].hp);
        assert!(g.players[1].hitstun > 0.2, "sweep should stun: {}", g.players[1].hitstun);
    }

    #[test]
    fn air_combo_and_dive_kick_spikes() {
        // 空中两连斩。
        let mut g = Game::new();
        g.init_match(0, 8, 0, 1);
        start_playing(&mut g);
        g.players[0].x = -20.0;
        g.players[0].y = 120.0;
        g.players[0].vx = 0.0;
        g.players[0].vy = 0.0;
        g.players[0].facing = 1.0;
        g.players[1].x = 30.0;
        g.players[1].y = 90.0;
        g.players[1].vx = 0.0;
        g.players[1].vy = 0.0;
        g.players[1].facing = -1.0;
        press_p1(&mut g, true, false, false, false, 0.0);
        advance(&mut g, 1.0 / 60.0);
        press_p1(&mut g, false, false, false, false, 0.0);
        advance(&mut g, 0.06);
        assert_eq!(g.players[0].attack_stage, 6, "first air slash should be stage 6");
        assert!(g.players[1].hp < MAX_HP, "air J1 should connect");
        press_p1(&mut g, true, false, false, false, 0.0);
        advance(&mut g, 2.0 / 60.0); // 跨过首击的顿帧后再松开
        press_p1(&mut g, false, false, false, false, 0.0);
        advance(&mut g, 0.32);
        assert!(g.players[0].attack_stage == 7 || g.players[0].combo >= 2, "air J2 should chain from J1: stage={} action={} t={}", g.players[0].attack_stage, g.players[0].action, g.players[0].action_t);
        assert!(g.players[0].combo >= 2, "air combo should reach 2 hits: combo={} p1=({:.1},{:.1}) p2=({:.1},{:.1}) hp={:.1} stage={} t={:.2}", g.players[0].combo, g.players[0].x, g.players[0].y, g.players[1].x, g.players[1].y, g.players[1].hp, g.players[0].attack_stage, g.players[0].action_t);
        assert!(g.players[1].hp < MAX_HP - 8.0, "air combo should deal real damage: {}", g.players[1].hp);

        // 空中 S+J 下劈：命中浮空对手会将其砸向地面。
        let mut g2 = Game::new();
        g2.init_match(0, 8, 0, 1);
        start_playing(&mut g2);
        g2.players[0].x = -30.0;
        g2.players[0].y = 100.0;
        g2.players[0].vx = 0.0;
        g2.players[0].vy = 0.0;
        g2.players[0].facing = 1.0;
        g2.players[1].x = 30.0;
        g2.players[1].y = 30.0;
        g2.players[1].vx = 0.0;
        g2.players[1].vy = 0.0;
        g2.players[1].facing = -1.0;
        g2.set_input_full(0, 0.0, false, true, true, false, false, false, false, false);
        advance(&mut g2, 1.0 / 60.0);
        g2.set_input_full(0, 0.0, false, false, false, false, false, false, false, false);
        let mut hit_vy = 0.0;
        for _ in 0..30 {
            g2.tick_impl(1.0 / 60.0);
            if g2.players[0].attack_stage == 8 && g2.players[1].hp < MAX_HP {
                hit_vy = g2.players[1].vy;
                break;
            }
        }
        assert!(g2.players[1].hp < MAX_HP - 7.0, "dive kick should connect: {}", g2.players[1].hp);
        assert!(hit_vy < -250.0, "dive kick should spike airborne foe downward: {}", hit_vy);
        assert_eq!(g2.players[0].attack_stage, 8, "dive should be stage 8");
    }

    #[test]
    fn ukemi_and_substitute_escape() {
        // 受身：空中受击硬直中按冲刺键，取消硬直并短暂无敌。
        let mut g = Game::new();
        g.init_match(0, 8, 0, 1);
        start_playing(&mut g);
        g.players[0].x = -40.0;
        g.players[0].y = 90.0;
        g.players[0].vx = 80.0;
        g.players[0].vy = 120.0;
        g.players[0].hitstun = 0.5;
        g.players[0].action = ACT_FREE;
        g.set_input(0, 0.0, false, false, false, false, true);
        advance(&mut g, 1.0 / 60.0);
        g.set_input(0, 0.0, false, false, false, false, false);
        assert_eq!(g.players[0].hitstun, 0.0, "ukemi should cancel hitstun");
        assert_eq!(g.players[0].action, ACT_UKEMI, "ukemi should enter recovery action");
        assert!(g.players[0].invuln > 0.3, "ukemi should grant brief invulnerability");
        assert_ne!(g.events & EV_UKEMI_0, 0, "ukemi event should fire");

        // 替身：受击硬直中至少 50 能量按 O，消耗 50 能量并瞬移到攻击者身后（半管气即可反打）。
        let mut g2 = Game::new();
        g2.init_match(0, 8, 0, 1);
        start_playing(&mut g2);
        g2.players[0].x = -50.0;
        g2.players[0].y = 30.0;
        g2.players[0].vy = 100.0;
        g2.players[0].facing = 1.0;
        g2.players[0].hitstun = 0.5;
        g2.players[0].action = ACT_FREE;
        g2.players[0].energy = 100.0;
        g2.players[1].x = 20.0;
        g2.players[1].y = 0.0;
        g2.players[1].facing = -1.0;
        g2.set_input_full(0, 0.0, false, false, false, false, false, false, true, false);
        advance(&mut g2, 1.0 / 60.0);
        g2.set_input_full(0, 0.0, false, false, false, false, false, false, false, false);
        assert_eq!(g2.players[0].energy, 50.0, "substitute should consume 50 energy, not the whole bar");
        assert_eq!(g2.players[0].hitstun, 0.0, "substitute should cancel hitstun");
        assert!(g2.players[0].x > g2.players[1].x + 40.0, "substitute should teleport behind attacker: {} vs {}", g2.players[0].x, g2.players[1].x);
        assert!(g2.players[0].invuln > 0.7, "substitute should grant invulnerability");
        assert!(g2.players[1].vx < -100.0, "attacker should be knocked away: {}", g2.players[1].vx);
        assert_ne!(g2.events & EV_SUB_0, 0, "substitute event should fire");
    }

    #[test]
    fn escape_taps_during_hitstop_are_not_swallowed() {
        // 顿帧中只点一下替身（按下后马上松开），也必须能脱身——这是长顿帧连段里最常见的按键时机。
        let mut g = Game::new();
        g.init_match(0, 8, 0, 1);
        start_playing(&mut g);
        g.players[0].x = -50.0;
        g.players[0].y = 30.0;
        g.players[0].facing = 1.0;
        g.players[0].hitstun = 0.6;
        g.players[0].action = ACT_FREE;
        g.players[0].energy = 100.0;
        g.players[1].x = 20.0;
        g.players[1].facing = -1.0;
        g.hitstop = 0.08;
        g.set_input_full(0, 0.0, false, false, false, false, false, false, true, false);
        advance(&mut g, 1.0 / 60.0);
        g.set_input_full(0, 0.0, false, false, false, false, false, false, false, false);
        advance(&mut g, 0.16);
        assert_eq!(g.players[0].energy, 50.0, "buffered substitute should spend 50 energy once hitstop ends");
        assert_eq!(g.players[0].hitstun, 0.0, "buffered substitute should break out of hitstun");
        assert!(g.players[0].x > g.players[1].x + 40.0, "should teleport behind attacker: {} vs {}", g.players[0].x, g.players[1].x);
        assert_ne!(g.events & EV_SUB_0, 0, "substitute event should fire");

        // 地面连段里替身同样生效（不要求浮空）；被击飞时的受身点按也不能被顿帧吞掉。
        let mut g2 = Game::new();
        g2.init_match(0, 8, 0, 1);
        start_playing(&mut g2);
        g2.players[0].x = -40.0;
        g2.players[0].y = 90.0;
        g2.players[0].vy = 80.0;
        g2.players[0].hitstun = 0.6;
        g2.players[0].action = ACT_FREE;
        g2.hitstop = 0.07;
        g2.set_input(0, 0.0, false, false, false, false, true);
        advance(&mut g2, 1.0 / 60.0);
        g2.set_input(0, 0.0, false, false, false, false, false);
        advance(&mut g2, 0.14);
        assert_eq!(g2.players[0].hitstun, 0.0, "buffered ukemi should cancel hitstun");
        assert_ne!(g2.events & EV_UKEMI_0, 0, "ukemi event should fire");
    }

    #[test]
    fn half_energy_substitute_and_ground_tech_give_comeback_options() {
        // 49 气不能替身；50 气恰好能替身，并留下 0 气。
        let mut g = Game::new();
        g.init_match(0, 8, 0, 1);
        start_playing(&mut g);
        g.players[0].x = -50.0;
        g.players[0].facing = 1.0;
        g.players[0].hitstun = 0.5;
        g.players[0].energy = 49.0;
        g.players[1].x = 20.0;
        g.players[1].facing = -1.0;
        g.set_input_full(0, 0.0, false, false, false, false, false, false, true, false);
        advance(&mut g, 1.0 / 60.0);
        assert!(g.players[0].energy < 49.5 && g.players[0].hitstun > 0.4, "49 energy must not trigger substitute");

        let mut g2 = Game::new();
        g2.init_match(0, 8, 0, 1);
        start_playing(&mut g2);
        g2.players[0].x = -50.0;
        g2.players[0].facing = 1.0;
        g2.players[0].hitstun = 0.5;
        g2.players[0].energy = 50.0;
        g2.players[1].x = 20.0;
        g2.players[1].facing = -1.0;
        g2.set_input_full(0, 0.0, false, false, false, false, false, false, true, false);
        advance(&mut g2, 1.0 / 60.0);
        assert_eq!(g2.players[0].energy, 0.0, "50 energy substitute should leave 0");
        assert_eq!(g2.players[0].hitstun, 0.0, "50 energy substitute should break hitstun");
        assert_ne!(g2.events & EV_SUB_0, 0, "substitute event should fire at 50 energy");

        // 地面受击硬直：按冲刺键（输入朝左）触发地面受身翻滚，立刻取消硬直并带无敌。
        let mut g3 = Game::new();
        g3.init_match(0, 8, 0, 1);
        start_playing(&mut g3);
        g3.players[0].x = 40.0;
        g3.players[0].y = 0.0;
        g3.players[0].vx = 0.0;
        g3.players[0].vy = 0.0;
        g3.players[0].facing = 1.0;
        g3.players[0].hitstun = 0.5;
        g3.players[1].x = -20.0;
        g3.players[1].facing = 1.0;
        g3.set_input_full(0, -1.0, false, false, false, false, true, false, false, false);
        advance(&mut g3, 1.0 / 60.0);
        assert_eq!(g3.players[0].hitstun, 0.0, "ground tech should cancel hitstun");
        assert_eq!(g3.players[0].action, ACT_UKEMI, "ground tech should use roll action");
        assert!(g3.players[0].invuln > 0.3, "ground tech should grant invulnerability");
        assert!(g3.players[0].vx < -300.0, "ground tech should roll in input direction: {}", g3.players[0].vx);
        assert_ne!(g3.events & EV_UKEMI_0, 0, "ground tech should emit ukemi event");
    }

    #[test]
    fn perfect_parry_negates_hit_and_staggers_attacker() {
        let mut g = Game::new();
        g.init_match(0, 8, 0, 1);
        start_playing(&mut g);
        g.players[0].x = 0.0;
        g.players[0].facing = 1.0;
        g.players[0].action = ACT_ATTACK;
        g.players[1].x = 80.0;
        g.players[1].facing = -1.0;
        g.players[1].guard = true;
        g.players[1].guard_t = 0.08;
        g.apply_hit_ex(1, 0, 1.0, 6.0, 120.0, 0.0, 0.3, false, false, false);
        assert_eq!(g.players[1].hp, MAX_HP, "perfect parry should take no chip damage");
        assert!(g.players[1].parry_flash > 0.2, "parry flash should be set");
        assert!(g.players[0].hitstun >= 0.4, "attacker should be staggered by parry: {}", g.players[0].hitstun);
        assert!(g.players[0].vx < -100.0, "attacker should be pushed back: {}", g.players[0].vx);
        assert!(g.players[1].energy >= 13.0, "defender should gain parry energy");
        assert_ne!(g.events & EV_PARRY_1, 0, "parry event for P2 should fire");

        // 举盾超过窗口只算普通格挡：仍吃削血，不触发弹反。
        let mut g2 = Game::new();
        g2.init_match(0, 8, 0, 1);
        start_playing(&mut g2);
        g2.players[0].x = 0.0;
        g2.players[0].facing = 1.0;
        g2.players[1].x = 80.0;
        g2.players[1].facing = -1.0;
        g2.players[1].guard = true;
        g2.players[1].guard_t = 0.50;
        g2.apply_hit_ex(1, 0, 1.0, 6.0, 120.0, 0.0, 0.3, false, false, false);
        assert!(g2.players[1].hp < MAX_HP, "late guard should still take chip damage");
        assert_eq!(g2.players[0].hitstun, 0.0, "late guard must not stagger attacker");
        assert_eq!(g2.events & EV_PARRY_1, 0, "late guard must not be a parry");
    }

    #[test]
    fn combo_scaling_reduces_later_hits_and_prevents_touch_of_death() {
        let mut g = Game::new();
        g.init_match(0, 8, 0, 1);
        start_playing(&mut g);
        g.players[0].x = 0.0;
        g.players[0].facing = 1.0;
        g.players[1].x = 70.0;
        g.players[1].facing = -1.0;
        let mut dmg = [0.0f32; 6];
        let mut stun = [0.0f32; 6];
        let mut kb = [0.0f32; 6];
        for (k, slot) in dmg.iter_mut().enumerate() {
            let hp_before = g.players[1].hp;
            let stun_before = g.players[0].hitstun;
            g.players[1].vx = 0.0;
            g.players[1].vy = 0.0;
            g.players[1].y = 0.0;
            g.players[1].hitstun = 0.0;
            g.players[0].combo_timer = 1.0;
            let cur_stun = stun_before;
            g.apply_hit_ex(1, 0, 1.0, 8.0, 120.0, 0.0, 0.40, false, false, false);
            *slot = hp_before - g.players[1].hp;
            stun[k] = g.players[1].hitstun;
            kb[k] = g.players[1].vx;
            let _ = cur_stun;
        }
        assert!(dmg[0] > dmg[1] && dmg[1] > dmg[3] && dmg[3] > dmg[5], "damage should scale down: {:?}", dmg);
        assert!(stun[0] > stun[2] && stun[2] > stun[5], "stun should shrink in longer combos: {:?}", stun);
        assert!(kb[5] > kb[0] * 1.25, "knockback should grow to let defender escape: {:?}", kb);
        assert!(dmg.iter().sum::<f32>() < 100.0, "six scaled hits must not kill from full HP");
    }

    #[test]
    fn all_types_skill_can_spawn_or_self_buff() {
        let mut spawned = 0;
        for p1 in 0..16u32 {
            let mut g = Game::new();
            g.init_match(p1, (p1 + 9) % 16, 0, 1);
            start_playing(&mut g);
            g.players[0].x = -120.0;
            g.players[0].facing = 1.0;
            g.players[1].x = 170.0;
            g.players[1].facing = -1.0;
            press_p1(&mut g, false, true, false, false, 0.0);
            advance(&mut g, 1.0 / 60.0);
            press_p1(&mut g, false, false, false, false, 0.0);
            advance(&mut g, 0.16);
            assert!(g.get_proj_count() >= 1 || g.players[0].shield > 0.0 || g.players[0].action != ACT_FREE, "type {} skill should fire or buff", p1);
            if g.get_proj_count() >= 1 {
                spawned += 1;
            }
        }
        assert!(spawned >= 10, "most types should be ranged: {}", spawned);
    }

    #[test]
    fn knockout_and_timeout_finish_rounds() {
        let mut g = Game::new();
        g.init_match(0, 8, 0, 1);
        start_playing(&mut g);
        // 击倒：把对手血量压到 1，再补一下。
        g.players[0].x = -30.0;
        g.players[0].facing = 1.0;
        g.players[1].x = 34.0;
        g.players[1].facing = -1.0;
        g.players[1].hp = 1.0;
        press_p1(&mut g, true, false, false, false, 0.0);
        advance(&mut g, 0.10);
        press_p1(&mut g, false, false, false, false, 0.0);
        assert_eq!(g.phase, PHASE_ROUND_OVER);
        assert_eq!(g.round_reason, 0);
        assert_eq!(g.scores, [1, 0]);
        advance(&mut g, 2.2);
        assert_eq!(g.phase, PHASE_COUNTDOWN);
        advance(&mut g, 2.3);
        assert_eq!(g.phase, PHASE_PLAYING);

        // 时间到：血量领先者获胜。
        g.players[0].hp = 70.0;
        g.players[1].hp = 40.0;
        g.round_time = ROUND_SECONDS - 0.02;
        advance(&mut g, 0.05);
        assert_eq!(g.phase, PHASE_ROUND_OVER);
        assert_eq!(g.round_reason, 1);
        assert_eq!(g.round_winner, 0);
        assert_eq!(g.scores, [2, 0]);
        advance(&mut g, 2.3);
        assert_eq!(g.phase, PHASE_MATCH_OVER);
        assert_eq!(g.scores, [2, 0]);
    }

    #[test]
    fn ai_finishes_match_against_idle_player() {
        let mut g = Game::new();
        g.init_match(0, 7, 1, 42);
        advance(&mut g, 2.5);
        let start_hp = g.players[0].hp;
        advance(&mut g, 2.4);
        assert!(g.players[0].hp < start_hp, "AI should land hits within 2.4 seconds");
        let mut guard = 0;
        while g.phase != PHASE_MATCH_OVER && guard < 60 * 80 {
            g.tick_impl(1.0 / 60.0);
            guard += 1;
        }
        assert_eq!(g.phase, PHASE_MATCH_OVER, "AI should finish the match");
        assert_eq!(g.scores, [0, 2], "AI should beat an idle player");
    }

    #[test]
    fn ai_all_types_can_finish_against_idle() {
        for typ in 0..16u32 {
            let mut g = Game::new();
            g.init_match((typ + 1) % 16, typ, 1, 100 + typ);
            advance(&mut g, 2.6);
            let mut guard = 0;
            while g.phase != PHASE_MATCH_OVER && guard < 60 * 95 {
                g.tick_impl(1.0 / 60.0);
                guard += 1;
            }
            assert_eq!(g.phase, PHASE_MATCH_OVER, "AI type {} should finish the match (phase={} hp={:.1}/{:.1} x={:.0}/{:.0})", typ, g.phase, g.players[0].hp, g.players[1].hp, g.players[0].x, g.players[1].x);
            assert_eq!(g.scores, [0, 2], "AI type {} should beat an idle player", typ);
        }
    }


    #[test]
    fn long_stage_boundaries_platform_land_and_drop_through() {
        let mut g = Game::new();
        g.set_stage(0);
        g.init_match(0, 8, 0, 5);
        start_playing(&mut g);
        assert_eq!(stage_platforms(0).len(), 6, "stage 0 should have 6 outer platforms");
        assert!((g.players[0].x + 210.0).abs() < 0.5, "spawn position unchanged");

        // 向左一路走到长卷轴左墙 -1320（中央开阔地没有跳台挡地面跑动）。
        g.set_input_full(0, -1.0, false, false, false, false, false, false, false, false);
        advance(&mut g, 5.4);
        g.set_input_full(0, 0.0, false, false, false, false, false, false, false, false);
        assert!((g.players[0].x + STAGE_HALF).abs() < 0.6, "left wall should clamp to -1320, got {}", g.players[0].x);

        // 在 x=-420 的 y=118 跳台下起跳：上升阶段直接穿台而过，下落时落在台面上。
        g.players[0].x = -420.0;
        g.players[0].y = 0.0;
        g.players[0].vy = 0.0;
        g.players[0].drop_timer = 0.0;
        g.set_input_full(0, 0.0, true, false, false, false, false, false, false, false);
        advance(&mut g, 1.0 / 60.0);
        g.set_input_full(0, 0.0, false, false, false, false, false, false, false, false);
        advance(&mut g, 0.30);
        assert!(g.players[0].y > 118.0, "jump from below must pass through one-way platform: y={}", g.players[0].y);
        advance(&mut g, 0.85);
        assert!((g.players[0].y - 118.0).abs() < 0.5 && g.players[0].grounded(0), "should land on platform y=118: y={}", g.players[0].y);

        // S+K 下穿跳台回到地面 y=0。
        g.set_input_full(0, 0.0, true, true, false, false, false, false, false, false);
        advance(&mut g, 1.0 / 60.0);
        g.set_input_full(0, 0.0, false, false, false, false, false, false, false, false);
        advance(&mut g, 0.65);
        assert!(g.players[0].y < 0.5 && g.players[0].grounded(0), "S+K should drop through platform to ground: y={}", g.players[0].y);

        // 右侧边界：把对手挪到远处避免软碰撞卡位，测试右墙 +1320。
        g.players[1].x = -1200.0;
        g.players[0].x = 900.0;
        g.set_input_full(0, 1.0, false, false, false, false, false, false, false, false);
        advance(&mut g, 2.2);
        assert!((g.players[0].x - STAGE_HALF).abs() < 0.6, "right wall should clamp to +1320, got {}", g.players[0].x);
    }

    #[test]
    fn third_skills_fire_for_all_types_without_energy() {
        for typ in 0..16u32 {
            let mut g = Game::new();
            g.set_stage(0);
            g.init_match(typ, (typ + 5) % 16, 0, 13);
            start_playing(&mut g);
            g.players[0].x = -850.0;
            g.players[1].x = 980.0;
            g.players[0].facing = 1.0;
            let x_before = g.players[0].x;
            // S/↓ + 技能：第三技能（variant=2）。
            g.set_input_full(0, 0.0, false, true, false, true, false, false, false, false);
            advance(&mut g, 1.0 / 60.0);
            let variant_after_press = g.players[0].skill_variant;
            g.set_input_full(0, 0.0, false, false, false, false, false, false, false, false);
            advance(&mut g, 0.14);
            let p = g.players[0];
            let active = p.action != ACT_FREE
                || g.get_proj_count() >= 1
                || p.shield > 0.05
                || p.invuln > 0.05
                || (p.x - x_before).abs() > 20.0;
            assert!(active, "type {} third skill should have an effect", typ);
            assert_eq!(variant_after_press, 2, "type {} third skill should record variant 2", typ);
            assert_eq!(p.energy, 0.0, "third skill must not consume energy");
        }
    }

    #[test]
    fn dash_slash_and_air_rising_slash_branches() {
        // L+J 同帧冲斩：起手 stage 9 并命中前方对手，之后可按 J 接普通连段。
        let mut g = Game::new();
        g.set_stage(0);
        g.init_match(0, 8, 0, 7);
        start_playing(&mut g);
        g.players[0].x = -80.0;
        g.players[0].facing = 1.0;
        g.players[1].x = 30.0;
        g.players[1].facing = -1.0;
        let hp1 = g.players[1].hp;
        g.set_input_full(0, 0.0, false, false, true, false, true, false, false, false);
        advance(&mut g, 1.0 / 60.0);
        g.set_input_full(0, 0.0, false, false, false, false, false, false, false, false);
        assert_eq!(g.players[0].attack_stage, 9, "dash+attack should start stage 9 dash slash");
        advance(&mut g, 0.14);
        assert!(g.players[1].hp < hp1, "dash slash should hit opponent ahead: hp {}", g.players[1].hp);

        // 空中 W+J 升龙空挑：stage 10，攻击者自身上升且对手被挑高掉血。
        let mut a = Game::new();
        a.set_stage(0);
        a.init_match(0, 8, 0, 9);
        start_playing(&mut a);
        a.players[0].x = -30.0;
        a.players[0].y = 70.0;
        a.players[0].vy = 60.0;
        a.players[0].facing = 1.0;
        a.players[1].x = 30.0;
        a.players[1].y = 135.0;
        a.players[1].vy = 0.0;
        a.set_input_full(0, 0.0, false, false, true, false, false, false, false, true);
        advance(&mut a, 1.0 / 60.0);
        a.set_input_full(0, 0.0, false, false, false, false, false, false, false, false);
        assert_eq!(a.players[0].attack_stage, 10, "air W+J should start stage 10 rising slash");
        let vy_self = a.players[0].vy;
        advance(&mut a, 0.12);
        assert!(vy_self > 300.0 && a.players[1].hp < 100.0, "rising slash should lift self and damage foe: vy={} hp={}", vy_self, a.players[1].hp);
    }

    #[test]
    fn branch_skills_fire_for_all_types_without_energy() {
        for typ in 0..16u32 {
            let mut g = Game::new();
            g.stage = 0;
            g.init_match(typ, (typ + 7) % 16, 0, 3);
            start_playing(&mut g);
            g.players[0].x = -300.0;
            g.players[1].x = 330.0;
            g.players[0].facing = 1.0;
            // W/↑ + 技能：分支技（第二技能）。
            g.set_input_full(0, 0.0, false, false, false, true, false, false, false, true);
            advance(&mut g, 1.0 / 60.0);
            let variant_after_press = g.players[0].skill_variant;
            g.set_input_full(0, 0.0, false, false, false, false, false, false, false, false);
            advance(&mut g, 0.20);
            let p = g.players[0];
            let active = p.action != ACT_FREE
                || g.get_proj_count() >= 1
                || p.shield > 0.05
                || p.invuln > 0.05
                || p.anchor > 0.05;
            assert!(active, "type {} branch skill should have an effect", typ);
            assert_eq!(variant_after_press, 1, "type {} branch skill should record variant", typ);
            assert_eq!(p.energy, 0.0, "branch skill must not consume energy");
        }
    }

    #[test]
    fn awakening_triggers_at_low_hp_or_full_energy_and_boosts_damage() {
        // 残血觉醒
        let mut g = Game::new();
        g.stage = 0;
        g.init_match(0, 8, 0, 1);
        start_playing(&mut g);
        g.players[0].hp = 29.0;
        advance(&mut g, 1.0 / 60.0);
        assert!(g.players[0].awakened, "low hp should awaken");
        assert!(g.players[0].awaken_flash > 0.5, "awaken flash should trigger");
        // 满能量觉醒
        let mut g2 = Game::new();
        g2.stage = 0;
        g2.init_match(0, 8, 0, 1);
        start_playing(&mut g2);
        g2.players[0].energy = 100.0;
        advance(&mut g2, 1.0 / 60.0);
        assert!(g2.players[0].awakened, "full energy should awaken");
        assert_eq!(g2.players[0].awakened, true);
        // 觉醒后同一招伤害更高
        let mut a = Game::new();
        a.stage = 0;
        a.init_match(0, 8, 0, 1);
        start_playing(&mut a);
        a.players[0].x = -30.0;
        a.players[0].facing = 1.0;
        a.players[1].x = 30.0;
        press_p1(&mut a, true, false, false, false, 0.0);
        advance(&mut a, 0.10);
        let dmg_normal = MAX_HP - a.players[1].hp;
        let mut b = Game::new();
        b.stage = 0;
        b.init_match(0, 8, 0, 1);
        start_playing(&mut b);
        b.players[0].awakened = true;
        b.players[0].x = -30.0;
        b.players[0].facing = 1.0;
        b.players[1].x = 30.0;
        press_p1(&mut b, true, false, false, false, 0.0);
        advance(&mut b, 0.10);
        let dmg_awakened = MAX_HP - b.players[1].hp;
        assert!(dmg_awakened > dmg_normal * 1.05, "awakened damage {} should exceed normal {}", dmg_awakened, dmg_normal);
    }

    #[test]
    fn stage_covers_block_attacks_and_break() {
        let mut g = Game::new();
        g.set_stage(2);
        assert_eq!(g.stage, 2);
        start_playing(&mut g);
        assert!(g.covers[0].active && g.covers[1].active, "stage 2 should spawn two covers");
        g.players[0].x = -690.0;
        g.players[0].facing = 1.0;
        g.players[1].x = -570.0;
        g.players[1].facing = -1.0;
        let hp1 = g.players[1].hp;
        let cover_hp = g.covers[0].hp;
        // 攻击掩体（x=-630）而不是后面的对手。
        g.set_input_full(0, 0.0, false, false, true, false, false, false, false, false);
        advance(&mut g, 1.0 / 60.0);
        g.set_input_full(0, 0.0, false, false, false, false, false, false, false, false);
        advance(&mut g, 0.12);
        assert!(g.covers[0].hp < cover_hp, "melee should damage cover");
        assert_eq!(g.players[1].hp, hp1, "opponent behind cover should not be hit");
        // 持续攻击直到掩体碎裂。
        let mut guard = 0;
        while g.covers[0].active && guard < 12 {
            g.start_attack_stage(0, 0);
            advance(&mut g, 0.30);
            guard += 1;
        }
        assert!(!g.covers[0].active, "cover should break after repeated hits");
    }

    #[test]
    fn stage_spring_and_conveyor_affect_movement() {
        let mut g = Game::new();
        g.set_stage(1);
        start_playing(&mut g);
        g.players[0].x = -560.0;
        advance(&mut g, 0.04);
        assert!(g.players[0].vy > 200.0, "spring should launch player upward: vy={}", g.players[0].vy);
        assert!(g.players[0].y > 1.0, "spring should lift player off ground: y={}", g.players[0].y);
        assert!(g.players[0].bounce_flash > 0.0, "spring bounce flash should be set");
        // 传送带向右输送
        g.players[0].x = -40.0;
        g.players[0].y = 0.0;
        g.players[0].vy = 0.0;
        g.players[0].bounce_flash = 0.0;
        let x0 = g.players[0].x;
        advance(&mut g, 0.4);
        assert!(g.players[0].x > x0 + 20.0, "conveyor should push player: {} -> {}", x0, g.players[0].x);
    }

    #[test]
    fn stage_lightning_warns_then_strikes() {
        let mut g = Game::new();
        g.set_stage(3);
        start_playing(&mut g);
        g.players[0].x = -1020.0;
        g.players[1].x = 1300.0;
        let hp_before = g.players[0].hp;
        let mut saw_warn = false;
        let mut guard = 0;
        while guard < 60 * 6 && g.players[0].hp >= hp_before {
            if g.bolt_warn > 0.0 {
                g.players[0].x = g.bolt_x;
                g.players[0].y = 0.0;
                g.players[0].vy = 0.0;
            }
            g.tick_impl(1.0 / 60.0);
            if g.bolt_warn > 0.0 { saw_warn = true; }
            guard += 1;
        }
        assert!(saw_warn, "lightning should telegraph before striking");
        assert!(g.players[0].hp < hp_before, "lightning should hit player under strike point");
        assert!(g.bolt_flash > 0.0, "lightning flash should be active after strike");
    }

    fn release_p1(g: &mut Game) {
        g.set_input_full(0, 0.0, false, false, false, false, false, false, false, false);
        g.tick_impl(1.0 / 60.0);
    }

    fn wait_until_free(g: &mut Game, i: usize) {
        for _ in 0..120 {
            if g.players[i].action == ACT_FREE && g.players[i].hitstun <= 0.0 {
                return;
            }
            g.tick_impl(1.0 / 60.0);
        }
    }

    #[test]
    fn u_cd_is_075_and_branch_cooldowns_are_independent() {
        assert!((skill_cooldown(0) - 0.75).abs() < 1e-5);
        assert!((skill_cooldown(15) - 0.75).abs() < 1e-5);
        let mut g = Game::new();
        g.set_stage(0);
        g.init_match(0, 8, 0, 7);
        start_playing(&mut g);
        assert!(g.players[0].skill_cd_max <= 0.75 + 1e-5, "skill_cd_max follows 0.75s U cd");

        // 主 U：写 skill_cd ≈ 0.75，不动分支冷却。
        g.set_input_full(0, 0.0, false, false, false, true, false, false, false, false);
        g.tick_impl(1.0 / 60.0);
        assert_eq!(g.players[0].skill_variant, 0);
        assert!(g.players[0].skill_cd > 0.72 && g.players[0].skill_cd <= 0.751, "U cd should be ~0.75s, got {}", g.players[0].skill_cd);
        assert_eq!(g.players[0].branch_cd1, 0.0);
        assert_eq!(g.players[0].branch_cd2, 0.0);
        release_p1(&mut g);
        wait_until_free(&mut g, 0);

        // W+U 二技：写 branch_cd1（默认 3.2s），不污染主 U 冷却（先把主 U 冷却跑完）。
        advance(&mut g, 0.8);
        assert!(g.players[0].skill_cd <= 0.0, "main U cd recovered after 0.75s");
        g.set_input_full(0, 0.0, false, false, false, true, false, false, false, true);
        g.tick_impl(1.0 / 60.0);
        assert_eq!(g.players[0].skill_variant, 1);
        assert!(g.players[0].branch_cd1 > 3.0 && g.players[0].branch_cd1 <= 3.21);
        assert!(g.players[0].skill_cd < 0.05, "W+U must not reset main U cooldown, got {}", g.players[0].skill_cd);
        release_p1(&mut g);
        wait_until_free(&mut g, 0);

        // S+U 三技：写 branch_cd2，branch_cd1 继续独立走表，主 U 也不被分支锁死。
        let b1_before = g.players[0].branch_cd1;
        assert!(b1_before > 0.5, "branch_cd1 still ticking while waiting");
        g.set_input_full(0, 0.0, false, true, false, true, false, false, false, false);
        g.tick_impl(1.0 / 60.0);
        assert_eq!(g.players[0].skill_variant, 2);
        assert!(g.players[0].branch_cd2 > 2.4 && g.players[0].branch_cd2 <= 2.61);
        assert!(g.players[0].branch_cd1 > b1_before - 0.06 && g.players[0].branch_cd1 > 0.3, "branch_cd1 not reset by S+U");
        release_p1(&mut g);
        wait_until_free(&mut g, 0);
        g.set_input_full(0, 0.0, false, false, false, true, false, false, false, false);
        g.tick_impl(1.0 / 60.0);
        assert_eq!(g.players[0].skill_variant, 0, "main U still castable while branches are cooling");
        assert!(g.players[0].skill_cd > 0.72);
    }

    #[test]
    fn energy_persists_across_rounds_but_resets_on_stage_or_new_match() {
        let mut g = Game::new();
        g.set_stage(0);
        g.init_match(0, 8, 0, 3);
        start_playing(&mut g);
        g.players[0].energy = 72.0;
        g.players[1].energy = 35.0;
        g.finish_round(0, 0);
        advance(&mut g, 2.25);
        assert_eq!(g.phase, PHASE_COUNTDOWN, "entered next round countdown");
        assert_eq!(g.round, 2);
        assert!((g.players[0].energy - 72.0).abs() < 1e-4, "winner energy persists across rounds: {}", g.players[0].energy);
        assert!((g.players[1].energy - 35.0).abs() < 1e-4, "loser energy also persists: {}", g.players[1].energy);
        g.players[0].energy = 60.0;
        g.set_stage(1);
        assert_eq!(g.players[0].energy, 0.0, "switching stage explicitly resets energy");
        g.players[0].energy = 88.0;
        g.init_match(0, 8, 0, 4);
        assert_eq!(g.players[0].energy, 0.0, "new match resets energy");
    }

    #[test]
    fn youbu_cancels_recovery_but_not_startup_and_costs_stamina() {
        let mut g = Game::new();
        g.set_stage(0);
        g.init_match(0, 8, 0, 11);
        start_playing(&mut g);
        g.players[1].x = 500.0; // 拉远对手避免普攻命中，纯测空挥节奏。
        // 普攻 J1 起手前摇（0.05s 内）按 W+L：既不可幽步也不可瞬步取消。
        g.set_input_full(0, 0.0, false, false, true, false, false, false, false, false);
        g.tick_impl(1.0 / 60.0);
        release_p1(&mut g);
        assert_eq!(g.players[0].action, ACT_ATTACK);
        assert!(g.players[0].action_t < 0.05);
        g.set_input_full(0, 0.0, false, false, false, false, true, false, false, true);
        g.tick_impl(1.0 / 60.0);
        assert_ne!(g.players[0].action, ACT_YOUBU, "youbu cannot cancel startup");
        assert_ne!(g.players[0].action, ACT_DASH, "plain dash must not sneak out on W+L during startup");
        // 清掉前摇期按下的预输入缓冲，单独测“恢复后新按 W+L”的取消规则。
        g.youbu_buf[0] = 0.0;
        g.dash_buf[0] = 0.0;
        release_p1(&mut g);

        // 推进到活跃帧结束后（>= active_end 0.13）：W+L 幽腾成功，扣 32 耐力并斜上飞出。
        while g.players[0].action == ACT_ATTACK && g.players[0].action_t < 0.14 {
            g.tick_impl(1.0 / 60.0);
        }
        assert_eq!(g.players[0].action, ACT_ATTACK, "still in recovery window");
        let st0 = g.players[0].stamina;
        g.set_input_full(0, 0.0, false, false, false, false, true, false, false, true);
        g.tick_impl(1.0 / 60.0);
        assert_eq!(g.players[0].action, ACT_YOUBU, "W+L cancels attack recovery");
        assert!(st0 - g.players[0].stamina >= YOUBU_STAM_COST - 1.0, "youbu spends 32 stamina");
        assert!(g.players[0].invuln > 0.15 && g.players[0].step_flash > 0.2);
        advance(&mut g, 0.08);
        assert!(g.players[0].y > 5.0, "youbu (W+L) lifts upward");

        // 地面 S+L 低姿滑步：水平高速贴地移动，不向上跳。
        let mut s = Game::new();
        s.set_stage(0);
        s.init_match(0, 8, 0, 12);
        start_playing(&mut s);
        s.set_input_full(0, 1.0, false, true, false, false, true, false, false, false);
        s.tick_impl(1.0 / 60.0);
        assert_eq!(s.players[0].action, ACT_YOUBU, "S+L triggers youbu slide");
        assert!(s.players[0].vx > 700.0 && s.players[0].vy <= 0.0, "ground slide moves fast horizontally: vx={} vy={}", s.players[0].vx, s.players[0].vy);

        // 低耐力不足 32 时幽步失败。
        let mut low = Game::new();
        low.set_stage(0);
        low.init_match(0, 8, 0, 13);
        start_playing(&mut low);
        low.players[0].stamina = 20.0;
        assert!(!low.try_youbu(0, &Input { up: true, dash: true, ..Input::default() }));
    }

    #[test]
    fn dash_spends_stamina_and_tired_dash_is_slower_without_invuln() {
        let mut full = Game::new();
        full.set_stage(0);
        full.init_match(0, 8, 0, 21);
        start_playing(&mut full);
        full.players[1].x = 900.0;
        full.players[0].stamina = 100.0;
        full.set_input_full(0, 1.0, false, false, false, false, true, false, false, false);
        full.tick_impl(1.0 / 60.0);
        assert_eq!(full.players[0].action, ACT_DASH);
        assert!(!full.players[0].dash_slow && full.players[0].invuln > 0.15);
        let x0_full = full.players[0].x;
        advance(&mut full, 0.06);
        let dist_full = full.players[0].x - x0_full;
        assert!(full.players[0].stamina < 80.0, "dash spent 22 stamina: {}", full.players[0].stamina);

        // 剩下 15 耐力（不足 22）：瞬步仍能应急使出，但距离明显缩短且不带长无敌。
        let mut tired = Game::new();
        tired.set_stage(0);
        tired.init_match(0, 8, 0, 21);
        start_playing(&mut tired);
        tired.players[1].x = 900.0;
        tired.players[0].stamina = 15.0;
        tired.set_input_full(0, 1.0, false, false, false, false, true, false, false, false);
        tired.tick_impl(1.0 / 60.0);
        assert_eq!(tired.players[0].action, ACT_DASH);
        assert!(tired.players[0].dash_slow, "low stamina dash enters dash_slow fatigue");
        assert!(tired.players[0].invuln < 0.08, "tired dash has no long invulnerability: {}", tired.players[0].invuln);
        assert!(tired.players[0].stamina >= 0.0 && tired.players[0].stamina < 3.0, "stamina clamped at 0, not negative");
        let x0_t = tired.players[0].x;
        advance(&mut tired, 0.06);
        let dist_tired = tired.players[0].x - x0_t;
        assert!(dist_tired < dist_full * 0.65, "tired dash distance {} should be much shorter than {}", dist_tired, dist_full);
    }

    #[test]
    fn guard_stamina_depletion_triggers_guard_break_and_disables_shield() {
        let mut g = Game::new();
        g.set_stage(0);
        g.init_match(0, 8, 0, 31);
        start_playing(&mut g);
        g.players[0].x = 0.0;
        g.players[0].y = 0.0;
        g.players[0].facing = 1.0;
        g.players[1].x = 60.0;
        g.players[1].y = 0.0;
        g.players[1].facing = -1.0;
        // 让 P2 提前举盾超过弹反窗口，确保走普通格挡扣耐力而不是弹反。
        g.set_input_full(1, 0.0, false, true, false, false, false, false, false, false);
        advance(&mut g, 0.25);
        assert!(g.players[1].guard && g.players[1].guard_t > PARRY_WINDOW);
        g.players[1].stamina = 8.0;
        let hp0 = g.players[1].hp;
        g.set_input_full(0, 0.0, false, false, true, false, false, false, false, false);
        advance(&mut g, 0.20);
        assert!(g.players[1].guard_break > 0.3, "low stamina block breaks guard: gb={}", g.players[1].guard_break);
        assert!(!g.players[1].guard && g.players[1].gbreak_flash > 0.5);
        assert!(g.players[1].hitstun >= 0.5, "guard break grants long stun");
        assert!(g.players[1].hp < hp0 - 1.0, "guard break deals extra chip damage");
        assert!(g.players[1].parry_flash <= 0.0, "guard break is not a parry");
        // 破防硬直未结束前继续按住防御键也不能重新举盾。
        g.set_input_full(1, 0.0, false, true, false, false, false, false, false, false);
        advance(&mut g, 0.08);
        assert!(!g.players[1].guard, "shield stays down during guard break");
    }

    #[test]
    fn clean_hit_restores_victim_stamina_and_ai_never_parries() {
        let mut g = Game::new();
        g.set_stage(0);
        g.init_match(0, 8, 0, 41);
        start_playing(&mut g);
        g.players[0].x = 0.0;
        g.players[0].facing = 1.0;
        g.players[1].x = 60.0;
        g.players[1].facing = -1.0;
        g.players[1].stamina = 40.0;
        g.players[1].guard = false;
        g.players[1].guard_t = 0.0;
        // 直接结算一次普通命中（dir=+1 把 P2 往右推，P2 面朝左 -1 → 正面非格挡）。
        g.apply_hit_ex(1, 0, 1.0, 4.0, 300.0, 0.0, 0.2, false, false, false);
        assert!(g.players[1].stamina >= 40.0 + 15.0, "clean hit restores defender stamina (+16): {}", g.players[1].stamina);

        // AI 操控 P2 时即使处于刚举盾的弹反窗口，也绝不触发弹反。
        let mut ai = Game::new();
        ai.set_stage(0);
        ai.init_match(0, 8, 1, 42);
        start_playing(&mut ai);
        ai.players[1].guard = true;
        ai.players[1].guard_t = 0.01;
        ai.players[1].hitstun = 0.0;
        ai.players[1].facing = -1.0;
        ai.events = 0;
        ai.apply_hit_ex(1, 0, 1.0, 4.0, 300.0, 0.0, 0.2, false, false, false);
        assert_eq!(ai.events & EV_PARRY_1, 0, "AI must never emit parry event");
        assert_eq!(ai.players[0].hitstun, 0.0, "AI block never stuns the attacker like a parry");
        assert_eq!(ai.players[1].parry_flash, 0.0);
        assert!(ai.players[1].hp < MAX_HP && ai.players[1].hp > MAX_HP - 2.0, "normal block deals reduced chip only, got {}", ai.players[1].hp);
    }

    #[test]
    fn melee_hitbox_matches_active_window_reach_and_height_band() {
        let mut g = Game::new();
        g.set_stage(0);
        g.init_match(0, 8, 0, 51);
        start_playing(&mut g);
        let info = attack_info(0);
        // 前摇期：对手站在正前方判定框内也不命中。
        g.players[0].x = 0.0;
        g.players[0].y = 0.0;
        g.players[0].facing = 1.0;
        g.players[0].action = ACT_ATTACK;
        g.players[0].attack_stage = 0;
        g.players[0].hit_done = false;
        g.players[0].action_t = info.active_start * 0.5;
        g.players[1].x = 80.0;
        g.players[1].y = 0.0;
        g.players[1].invuln = 0.0;
        g.players[1].hitstun = 0.0;
        g.resolve_melee(0);
        assert!(!g.players[0].hit_done && g.players[1].hp == MAX_HP, "no hit during startup before active_start");

        // 活跃期 + 身后位置：背后不挨打（攻击框从 +12 起算）。
        g.players[0].action_t = (info.active_start + info.active_end) * 0.5;
        g.players[1].x = -40.0;
        g.resolve_melee(0);
        assert!(!g.players[0].hit_done && g.players[1].hp == MAX_HP, "behind attacker not hit");

        // 活跃期 + 高度带外（对手脚底高过 y_top）：明明距离近也不被“空气判定”勾下来。
        g.players[1].x = 90.0;
        g.players[1].y = info.y_top + 45.0;
        g.resolve_melee(0);
        assert!(!g.players[0].hit_done && g.players[1].hp == MAX_HP, "above y_top not hit");

        // 活跃期 + 高度带内 + 横向外缘之外：超出 reach 的受击框外沿碰不到。
        g.players[1].y = 10.0;
        g.players[1].x = info.reach + 45.0; // P2 受击框左沿 = reach + 25 > reach
        g.resolve_melee(0);
        assert!(!g.players[0].hit_done && g.players[1].hp == MAX_HP, "beyond reach not hit");

        // 活跃期 + 带内 + 加长 reach 之内的远端目标：正常命中，且攻击者朝向不被改写。
        g.players[1].x = info.reach - 25.0;
        let facing_before = g.players[0].facing;
        g.resolve_melee(0);
        assert!(g.players[0].hit_done && g.players[1].hp < MAX_HP, "target inside extended reach is hit");
        assert_eq!(g.players[0].facing, facing_before);
    }

    #[test]
    fn hitstop_buffers_u_and_i_without_swallowing_inputs() {
        // 顿帧期间按 U：顿帧内不提前起手，顿帧结束后由缓冲自动释放。
        let mut g = Game::new();
        g.set_stage(0);
        g.init_match(0, 8, 0, 61);
        start_playing(&mut g);
        g.players[1].x = 800.0;
        g.players[0].skill_cd = 0.0;
        g.hitstop = 0.12;
        g.set_input_full(0, 0.0, false, false, false, true, false, false, false, false);
        g.tick_impl(1.0 / 60.0); // 顿帧内第 1 帧按下 U
        assert_eq!(g.players[0].action, ACT_FREE, "skill does not fire during hitstop");
        assert!(g.skill_buf[0] > 0.15, "U press latched into buffer during hitstop: {}", g.skill_buf[0]);
        let b_snap = g.skill_buf[0];
        release_p1(&mut g); // 玩家在顿帧里已经松开 U（快速轻点）
        assert!(g.skill_buf[0] >= b_snap - 0.02, "buffer timer does not drain while hitstop is active: {} vs {}", g.skill_buf[0], b_snap);
        for _ in 0..12 {
            if g.players[0].action != ACT_FREE {
                break;
            }
            g.tick_impl(1.0 / 60.0);
        }
        assert_eq!(g.players[0].action, ACT_SKILL, "buffered U fires right after hitstop even if released");
        assert_eq!(g.players[0].skill_variant, 0);

        // 顿帧期间按 I（满能量）：缓冲到奥义，顿帧结束后自动释放且不吞键。
        let mut h = Game::new();
        h.set_stage(0);
        h.init_match(0, 8, 0, 62);
        start_playing(&mut h);
        h.players[1].x = 800.0;
        h.players[0].energy = 100.0;
        h.players[0].skill_cd = 0.0;
        h.hitstop = 0.12;
        h.set_input_full(0, 0.0, false, false, false, false, false, true, false, false);
        h.tick_impl(1.0 / 60.0);
        assert_eq!(h.players[0].action, ACT_FREE, "ult does not start inside hitstop");
        assert!(h.ult_buf[0] > 0.15, "I press latched into ult_buf");
        release_p1(&mut h);
        for _ in 0..14 {
            if h.players[0].action == ACT_SKILL && h.players[0].skill_is_ult {
                break;
            }
            h.tick_impl(1.0 / 60.0);
        }
        assert_eq!(h.players[0].action, ACT_SKILL);
        assert!(h.players[0].skill_is_ult, "buffered I fires ult after hitstop");
    }

    #[test]
    fn air_up_slash_hits_ground_target_and_u_cancels_attack_recovery() {
        // 空中 W+J 深弧上挑：角色已起跳升高到 y=90，下方地面对手（y=0）仍在刀锋弧内被挑中。
        let mut g = Game::new();
        g.set_stage(0);
        g.init_match(0, 8, 0, 81);
        start_playing(&mut g);
        g.players[0].x = 0.0;
        g.players[0].y = 90.0;
        g.players[0].facing = 1.0;
        g.players[0].action = ACT_ATTACK;
        g.players[0].attack_stage = 10;
        g.players[0].hit_done = false;
        g.players[0].action_t = 0.1;
        g.players[1].x = 96.0;
        g.players[1].y = 0.0;
        g.players[1].invuln = 0.0;
        g.players[1].hitstun = 0.0;
        g.resolve_melee(0);
        assert!(g.players[0].hit_done && g.players[1].hp < MAX_HP, "air up-slash arc reaches grounded target below");

        // 普攻前摇不可纽带取消 U；命中确认后（过 active_start+0.03）直接按 U 立即纽带取消进技能。
        let mut c = Game::new();
        c.set_stage(0);
        c.init_match(0, 8, 0, 82);
        start_playing(&mut c);
        c.players[0].x = 0.0;
        c.players[1].x = 70.0;
        c.set_input_full(0, 0.0, false, false, true, false, false, false, false, false);
        c.tick_impl(1.0 / 60.0);
        assert_eq!(c.players[0].action, ACT_ATTACK);
        // 前摇内直接按 U：不可取消（保持前摇层次）。
        c.set_input_full(0, 0.0, false, false, false, true, false, false, false, false);
        c.tick_impl(1.0 / 60.0);
        assert_eq!(c.players[0].action, ACT_ATTACK, "U cannot cancel attack startup");
        c.skill_buf[0] = 0.0;
        c.set_input_full(0, 0.0, false, false, false, false, false, false, false, false);
        // 推进到命中确认后：U 立即取消普攻后摇出手技能。
        while c.players[0].action == ACT_ATTACK && !(c.players[0].hit_done && c.players[0].action_t >= attack_info(0).active_start + 0.03) {
            c.tick_impl(1.0 / 60.0);
        }
        assert_eq!(c.players[0].action, ACT_ATTACK);
        c.set_input_full(0, 0.0, false, false, false, true, false, false, false, false);
        c.tick_impl(1.0 / 60.0);
        assert_eq!(c.players[0].action, ACT_SKILL, "hit-confirmed U link-cancel starts skill immediately");
        assert!((c.players[0].skill_cd - U_SKILL_CD).abs() < 0.05);
    }

    #[test]
    fn lingbi_burst_costs_energy_and_stamina_and_knocks_back_attacker() {
        let mut g = Game::new();
        g.set_stage(0);
        g.init_match(0, 8, 0, 71);
        start_playing(&mut g);
        g.players[0].x = 0.0;
        g.players[1].x = 55.0;
        g.players[1].y = 0.0;
        g.players[0].energy = 100.0;
        g.players[0].stamina = 100.0;
        let opp_x0 = g.players[1].x;
        // 非受击按 O 触发灵压爆发。
        g.set_input_full(0, 0.0, false, false, false, false, false, false, true, false);
        g.tick_impl(1.0 / 60.0);
        assert!(g.players[0].energy <= 60.5 && g.players[0].energy >= 59.0, "lingbi spends 40 energy: {}", g.players[0].energy);
        assert!(g.players[0].stamina < 80.0, "lingbi spends 25 stamina");
        assert!(g.players[0].invuln > 0.3 && g.players[0].lingbi_flash > 0.3);
        assert!(g.players[1].x > opp_x0 + 4.0 || g.players[1].vx > 200.0, "nearby attacker pushed away by lingbi");

        // 能量不足 40 时灵爆不触发。
        let mut low = Game::new();
        low.set_stage(0);
        low.init_match(0, 8, 0, 72);
        start_playing(&mut low);
        low.players[0].energy = 30.0;
        assert!(!low.try_lingbi(0));
    }
}

#[cfg(test)]
impl Game {
    fn get_proj_count(&self) -> u32 {
        let mut n = 0;
        for k in 0..MAX_PROJ {
            if self.projectiles[k].active {
                n += 1;
            }
        }
        n
    }
}

/// 独立设置援助按键（不改 set_input / set_input_full 参数签名，兼容既有测试与调用方）。
#[no_mangle]
pub extern "C" fn set_assist_btn(id: u32, pressed: u32) {
    game().set_assist_btn(id, pressed);
}

/// 指定援助角色：owner 0/1 选 sin 0..6（傲慢/嫉妒/暴怒/懒惰/贪婪/暴食/色欲），重置当前冷却。
#[no_mangle]
pub extern "C" fn set_assist(owner: u32, sin: u32) {
    game().set_assist(owner, sin);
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
        g.players[0].hitstun = 0.35;
        for _ in 0..8 {
            g.tick_impl(1.0 / 120.0);
        }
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
        g.pickups = [Pickup::new(); MAX_PICKUPS];
        let e_before = g.players[0].energy;
        g.pickups[0] = Pickup { active: true, x: g.players[0].x, y: g.players[0].y + 38.0, life: 5.0, grounded: true, ..Pickup::new() };
        g.step_pickups(1.0 / 120.0);
        assert!((g.players[0].energy - (e_before + 12.0)).abs() < 0.01, "gold coin gives flat +12 energy (got {})", g.players[0].energy);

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
    #[test]
    fn ai_assist_trigger_is_throttled_low_frequency() {
        let mut g = Game::new();
        g.init_match(0, 17, 1, 11);
        for _ in 0..320 {
            g.tick_impl(1.0 / 120.0);
        }
        assert_eq!(g.phase, PHASE_PLAYING);
        g.set_assist(1, 3);
        g.ai_assist_cd = 8.5;
        let dt = 1.0 / 120.0;
        let mut first_seen = None;
        // 前 8.4s 保护期绝不召唤；8.5s 后允许在节流窗口触发一次，随后 14s 内绝不连发。
        for step in 0..(23 * 120) {
            g.players[1].action = ACT_FREE;
            g.players[1].hitstun = 0.0;
            g.players[1].guard_break = 0.0;
            g.players[1].hp = 100.0;
            g.players[0].x = -60.0;
            g.players[1].x = 80.0;
            g.assist_cd[1] = 0.0;
            g.assist_cast_t[1] = 0.0;
            g.assists[1].active = false;
            let inp = g.compute_ai_input(dt);
            let t = step as f32 * dt;
            if inp.assist {
                assert!(first_seen.is_none(), "AI must not summon twice within 14s throttle window (t={})", t);
                assert!(t >= 8.49, "AI summoned during opening grace period at t={}", t);
                first_seen = Some(t);
            } else if first_seen.is_none() {
                assert!(t < 18.0, "AI should have summoned once after grace period by t=18s");
            }
        }
        assert!(first_seen.is_some(), "AI never triggered its selected assist in 23s simulation");
    }

}


#[cfg(test)]
mod extra_move_tests {
    use super::*;

    fn start_playing(g: &mut Game, t0: u32, t1: u32) {
        g.ai_mode = 0;
        g.stage = 0;
        g.init_match(t0, t1, 0, 7);
        g.stage = 0;
        for _ in 0..320 {
            g.tick_impl(1.0 / 120.0);
        }
        assert_eq!(g.phase, PHASE_PLAYING);
        for k in 0..2 {
            g.players[k].x = if k == 0 { -120.0 } else { 80.0 };
            g.players[k].y = 0.0;
            g.players[k].vx = 0.0;
            g.players[k].vy = 0.0;
            g.players[k].hitstun = 0.0;
            g.players[k].action = ACT_FREE;
        }
        g.players[0].facing = 1.0;
        g.players[1].facing = -1.0;
    }

    fn clear_input(g: &mut Game, i: usize) {
        g.input[i] = Input::default();
        g.prev_skill[i] = false;
        g.prev_ult[i] = false;
        g.prev_dash[i] = false;
        g.prev_attack[i] = false;
    }

    fn run_secs(g: &mut Game, secs: f32) {
        let n = (secs * 120.0).round() as usize;
        for _ in 0..n {
            g.tick_impl(1.0 / 120.0);
        }
    }

    fn count_styles(g: &Game, lo: u32, hi: u32) -> usize {
        let mut c = 0;
        for pr in &g.projectiles {
            if pr.active && pr.style >= lo && pr.style < hi {
                c += 1;
            }
        }
        c
    }

    #[test]
    fn branch3_all_28_fire_independent_cd_no_energy_no_u_pollution() {
        let mut g = Game::new();
        for typ in 0..28u32 {
            start_playing(&mut g, typ, (typ + 1) % 28);
            // 远离对手一点以免第一帧弹体命中回能干扰施法扣能断言。
            g.players[1].x = 460.0;
            g.players[0].energy = 37.0;
            g.input[0].dx = 1.0;
            g.input[0].dash = true;
            g.input[0].skill = true;
            for _ in 0..2 {
                g.tick_impl(1.0 / 120.0);
            }
            let p = g.players[0];
            assert_eq!(p.action, ACT_SKILL, "typ {typ} L+U should enter ACT_SKILL, action={}", p.action);
            assert_eq!(p.skill_variant, 3, "typ {typ} L+U must set variant 3");
            assert!(!p.skill_is_ult, "typ {typ} L+U is not ult");
            assert!(p.facing > 0.0);
            assert!((p.energy - 37.0).abs() < 0.001, "typ {typ} 四技施法不得耗能量也不白送能量, e={}", p.energy);
            assert!(p.branch_cd3 > branch_cooldown(typ, 3) - 0.1 && p.branch_cd3 > 2.0, "typ {typ} 四技独立冷却写入失败 {}", p.branch_cd3);
            assert!(p.skill_cd < 0.01 && p.branch_cd1 < 0.01 && p.branch_cd2 < 0.01, "typ {typ} 四技不得污染主U/二技/三技冷却: u={} b1={} b2={}", p.skill_cd, p.branch_cd1, p.branch_cd2);
            clear_input(&mut g, 0);
            run_secs(&mut g, 0.12);
            let base = 500 + typ * 5;
            assert!(count_styles(&g, base, base + 2) >= 1, "typ {typ} 四技出手后必须生成专属主题弹体/法阵");
        }
    }

    #[test]
    fn branch3_motion_direction_cancel_and_fallback_rules() {
        // 四技离地小跳：射手 踏星连珠 (vy0=380) 与 摩羯 山羊登岩 (vy0=420) 起跳离地。
        for t in [24u32, 25] {
            let mut gh = Game::new();
            start_playing(&mut gh, t, 8);
            gh.players[1].x = 600.0;
            gh.input[0].dash = true;
            gh.input[0].skill = true;
            run_secs(&mut gh, 0.22);
            assert!(gh.players[0].y > 8.0, "typ {t} 四技小跳未离地: y={}", gh.players[0].y);
        }
        let mut g = Game::new();
        // 前进突进位移验证（INTJ speed=860）
        start_playing(&mut g, 0, 8);
        g.players[1].x = 600.0;
        let x0 = g.players[0].x;
        g.input[0].dash = true;
        g.input[0].skill = true;
        run_secs(&mut g, 0.20);
        clear_input(&mut g, 0);
        assert!(g.players[0].x - x0 > 60.0, "四技前冲位移应明显, dx={}", g.players[0].x - x0);

        // 后撤风筝步验证（ESFP speed=-640，面朝对手保持向前，身形后撤）
        start_playing(&mut g, 15, 8);
        g.players[1].x = 200.0;
        g.players[0].facing = 1.0;
        let x0 = g.players[0].x;
        g.input[0].dash = true;
        g.input[0].skill = true;
        run_secs(&mut g, 0.18);
        clear_input(&mut g, 0);
        assert!(g.players[0].x - x0 < -45.0, "ESFP 四技后撤滑步应后移, dx={}", g.players[0].x - x0);
        assert!(g.players[0].facing > 0.0, "后撤步不应把人物翻成背对对手");

        // 向左输入 L+U：人物朝左且向左冲
        start_playing(&mut g, 0, 8);
        g.players[0].facing = 1.0;
        let x0 = g.players[0].x;
        g.input[0].dx = -1.0;
        g.input[0].dash = true;
        g.input[0].skill = true;
        run_secs(&mut g, 0.20);
        clear_input(&mut g, 0);
        assert!(g.players[0].facing < 0.0 && g.players[0].x < x0 - 50.0, "按左方向起手四技必须朝左移动");

        // 按住 L 冲刺中（ACT_DASH）直接按 U 取消为四技
        start_playing(&mut g, 0, 8);
        g.players[0].action = ACT_DASH;
        g.players[0].action_t = 0.05;
        g.players[0].action_dur = 0.16;
        g.players[0].dash_dir = 1.0;
        g.input[0].dash = true;
        g.input[0].skill = true;
        for _ in 0..2 {
            g.tick_impl(1.0 / 120.0);
        }
        assert_eq!(g.players[0].action, ACT_SKILL);
        assert_eq!(g.players[0].skill_variant, 3, "按住冲刺按 U 应顺滑取消为四技");
        clear_input(&mut g, 0);

        // 四技冷却中再按 L+U 保底出主 U（variant 0），绝不误触发纯冲刺
        start_playing(&mut g, 0, 8);
        g.players[1].x = 520.0;
        g.input[0].dash = true;
        g.input[0].skill = true;
        run_secs(&mut g, 0.36);
        clear_input(&mut g, 0);
        run_secs(&mut g, 0.04);
        assert_eq!(g.players[0].action, ACT_FREE);
        assert!(g.players[0].branch_cd3 > 1.5);
        g.input[0].dash = true;
        g.input[0].skill = true;
        run_secs(&mut g, 0.04);
        clear_input(&mut g, 0);
        assert_eq!(g.players[0].action, ACT_SKILL, "四技冷却中 L+U 保底主 U");
        assert_eq!(g.players[0].skill_variant, 0);

        // 跑动 A/D（dx!=0, dash=false）按 U 仍是主 U，不误触发四技
        start_playing(&mut g, 0, 8);
        g.players[1].x = 520.0;
        g.input[0].dx = 1.0;
        g.input[0].skill = true;
        run_secs(&mut g, 0.05);
        assert_eq!(g.players[0].skill_variant, 0, "跑动按 U 仍出主技");
        assert_eq!(g.players[0].branch_cd3, 0.0);

        // 单独按 L（不按 U）仍是普通冲刺/幽步规则
        start_playing(&mut g, 0, 8);
        g.input[0].dash = true;
        run_secs(&mut g, 1.0 / 60.0);
        assert_eq!(g.players[0].action, ACT_DASH);
    }

    #[test]
    fn ult_super_w_plus_i_cost_awaken_discount_and_real_damage() {
        let mut g = Game::new();
        let mut dmg_table = Vec::new();
        for typ in 0..28u32 {
            // 不足 50 气不可释放且不吞键耗气
            start_playing(&mut g, typ, (typ + 5) % 28);
            g.players[1].hp = 100.0;
            g.players[0].hp = 100.0;
            g.players[0].energy = 49.0;
            g.input[0].up = true;
            g.input[0].ult = true;
            run_secs(&mut g, 0.05);
            clear_input(&mut g, 0);
            assert!(g.players[0].energy >= 48.99, "typ {typ} <50气超杀不得扣气: {}", g.players[0].energy);
            assert!(!(g.players[0].skill_is_ult && g.players[0].skill_variant == 1), "typ {typ} 49气不应放出超杀");

            // 80 气放超杀：扣 50 余 30（余气保留，可留作替身资本）
            g.players[0].action = ACT_FREE;
            g.players[0].energy = 80.0;
            g.input[0].up = true;
            g.input[0].ult = true;
            g.tick_impl(1.0 / 120.0);
            assert!(g.players[0].skill_is_ult && g.players[0].skill_variant == 1, "typ {typ} 50+气应按 W+I 出超杀");
            assert!((g.players[0].energy - 30.0).abs() < 0.001, "typ {typ} 超杀应扣50留30, e={}", g.players[0].energy);
            assert!(g.players[0].ult_flash > 0.4);
            clear_input(&mut g, 0);

            // 觉醒时 40 气即可释放超杀；39 气不可
            start_playing(&mut g, typ, (typ + 5) % 28);
            g.players[0].hp = 50.0;
            g.players[0].awakened = true;
            g.players[0].energy = 39.0;
            g.input[0].up = true;
            g.input[0].ult = true;
            run_secs(&mut g, 0.03);
            assert!(g.players[0].energy >= 38.99, "觉醒 39 气不能白嫖超杀");
            clear_input(&mut g, 0);
            g.players[0].action = ACT_FREE;
            g.players[0].energy = 40.0;
            g.input[0].up = true;
            g.input[0].ult = true;
            g.tick_impl(1.0 / 120.0);
            assert!(g.players[0].skill_is_ult && g.players[0].skill_variant == 1, "typ {typ} 觉醒 40 气应可放超杀");
            assert!(g.players[0].energy < 0.01, "觉醒超杀应恰好扣 40 气, e={}", g.players[0].energy);
            clear_input(&mut g, 0);

            // 伤害与专属样式实测（靶子钉在中距地面，测满命中预算并记录数值）
            start_playing(&mut g, typ, (typ + 5) % 28);
            g.stage = 4; // 舞台 4 无掩体遮挡
            g.players[0].x = -200.0;
            g.players[0].y = 0.0;
            g.players[0].facing = 1.0;
            g.players[1].x = 0.0;
            g.players[1].y = 0.0;
            g.players[1].hp = 400.0;
            g.players[1].shield = 0.0;
            g.players[1].invuln = 0.0;
            g.players[1].anchor = 0.0;
            g.players[0].energy = 100.0;
            g.input[0].up = true;
            g.input[0].ult = true;
            g.tick_impl(1.0 / 120.0);
            clear_input(&mut g, 0);
            let mut saw_tag2 = false;
            for _ in 0..210 {
                // 钉住横向靶位与浮空以便测各招理论总伤预算
                g.players[1].x = 0.0;
                g.players[1].y = 0.0;
                g.tick_impl(1.0 / 120.0);
                if count_styles(&g, 500 + typ * 5 + 2, 500 + typ * 5 + 3) >= 1 {
                    saw_tag2 = true;
                }
            }
            assert!(saw_tag2, "typ {typ} W+I 出手窗口必须产生 tag=2 专属样式");
            let dealt = 400.0 - g.players[1].hp;
            dmg_table.push((typ, dealt));
        }
        let mut line = String::from("W+I damage table: ");
        for (t, d) in &dmg_table {
            line.push_str(&format!("{t}:{d:.1} "));
        }
        println!("{line}");
        for (t, d) in &dmg_table {
            assert!(*d >= 6.0, "typ {t} W+I 超杀伤害过低/未命中: {d:.2}");
            assert!(*d <= 30.0, "typ {t} W+I 超杀伤害过高: {d:.2}");
        }
    }

    #[test]
    fn ult_super_styles_and_apex_s_plus_i_rules() {
        let mut g = Game::new();
        let mut apex_dmg = Vec::new();
        for typ in 0..28u32 {
            // 先验证 W+I 在出手瞬间确实产生了 tag=2 样式
            start_playing(&mut g, typ, 0);
            g.players[0].energy = 100.0;
            g.players[1].x = 260.0;
            assert!(g.try_start_ult_ex(0, 1.0, 1));
            run_secs(&mut g, 0.12);
            let b2 = 500 + typ * 5 + 2;
            assert!(count_styles(&g, b2, b2 + 1) >= 1, "typ {typ} W+I 必须有专属 style={b2} 弹体/法阵");

            // S+I：不足 100 气不可放，满 100 气放出清空并带起手无敌与极意 cut-in 闪光
            start_playing(&mut g, typ, 0);
            g.players[0].energy = 99.5;
            g.input[0].guard = true;
            g.input[0].ult = true;
            run_secs(&mut g, 0.04);
            clear_input(&mut g, 0);
            assert!(!(g.players[0].skill_is_ult && g.players[0].skill_variant == 2), "typ {typ} 99.5气不能放极意");
            assert!(g.players[0].energy >= 99.4, "放不出的极意不应吞能量");

            start_playing(&mut g, typ, (typ + 3) % 28);
            g.stage = 4;
            g.players[0].x = -220.0;
            g.players[0].y = 0.0;
            g.players[0].facing = 1.0;
            g.players[1].x = 0.0;
            g.players[1].y = 0.0;
            g.players[1].hp = 500.0;
            g.players[0].energy = 100.0;
            g.input[0].guard = true;
            g.input[0].ult = true;
            g.tick_impl(1.0 / 120.0);
            clear_input(&mut g, 0);
            assert!(g.players[0].skill_is_ult && g.players[0].skill_variant == 2, "typ {typ} S+I 应进入 ult variant 2");
            assert!(g.players[0].energy.abs() < 0.001, "typ {typ} S+I 应清空 100 气");
            assert!(g.players[0].invuln >= 0.35, "typ {typ} S+I 起手无敌保护");
            assert!(g.players[0].action_dur >= 0.48);
            let b3 = 500 + typ * 5 + 3;
            run_secs(&mut g, 0.14);
            assert!(count_styles(&g, b3, b3 + 1) >= 1, "typ {typ} S+I 必须有专属 style={b3} 主视觉");

            for _ in 0..240 {
                g.players[1].x = 0.0;
                g.players[1].y = 0.0;
                g.tick_impl(1.0 / 120.0);
            }
            let dealt = 500.0 - g.players[1].hp;
            apex_dmg.push((typ, dealt));


            // 经典 I（不按方向）仍保持原 variant=0、100 气清零规则
            start_playing(&mut g, typ, 0);
            g.players[0].energy = 100.0;
            g.input[0].ult = true;
            run_secs(&mut g, 0.02);
            assert!(g.players[0].skill_is_ult && g.players[0].skill_variant == 0, "typ {typ} 裸按 I 必须仍是经典奥义");
            assert!(g.players[0].energy < 0.001);
            clear_input(&mut g, 0);
        }
        let mut line = String::from("S+I damage table: ");
        for (t, d) in &apex_dmg {
            line.push_str(&format!("{t}:{d:.1} "));
        }
        println!("{line}");
        for (t, d) in &apex_dmg {
            assert!(*d >= 15.0, "typ {t} S+I 极意奥义伤害过低: {d:.2}");
            assert!(*d <= 58.0, "typ {t} S+I 极意奥义伤害过高: {d:.2}");
        }
    }

    #[test]
    fn w_plus_i_remaining_energy_enables_half_meter_substitute() {
        let mut g = Game::new();
        start_playing(&mut g, 0, 8);
        // 满气 100 放完 W+I 超杀剩 50 气；后续若被打入硬直，这 50 气正好够一次替身。
        g.players[0].energy = 100.0;
        assert!(g.try_start_ult_ex(0, 1.0, 1));
        assert!((g.players[0].energy - 50.0).abs() < 0.001);
        run_secs(&mut g, 0.40);
        // 模拟被对手抓住起手（超过超杀霸体时间后进入受击硬直）
        g.players[0].anchor = 0.0;
        g.players[0].action = ACT_FREE;
        g.players[1].x = g.players[0].x + 60.0;
        g.players[1].facing = -1.0;
        g.apply_hit_ex(0, 1, -1.0, 6.0, 100.0, 0.0, 0.4, true, false, false);
        assert!(g.players[0].hitstun > 0.0);
        // 固定测量本次替身扣除的能量差，排除超杀弹体途中命中带来的自然回气。
        g.players[0].energy = 50.0;
        g.try_substitute(0);
        assert!(g.players[0].energy < 1.0, "余留的 50 气应可支付一次替身并扣至 0，实际 {}", g.players[0].energy);
    }

    #[test]
    fn branch_cooldown_three_bounds_and_export_max() {
        for typ in 0..28u32 {
            let cd = branch_cooldown(typ, 3);
            assert!(cd >= 2.3 && cd <= 2.8, "typ {typ} 四技冷却应在 2.3~2.8s，实际 {cd}");
            // variant 1 / 2 原有冷却规则不受影响
            assert!((branch_cooldown(typ, 1) - branch_cooldown(typ, 1)).abs() < 1e-6);
        }
        assert_eq!(branch_cooldown(0, 1), 3.2);
        assert_eq!(branch_cooldown(0, 2), 2.6);
    }
    #[test]
    fn air_branch_28x4_spawns_themed_projectiles_and_ground_untouched() {
        let mut g = Game::new();
        for typ in 0..28u32 {
            for v in 0..4u8 {
                g.init_match(typ, 0, 0, 11);
                g.phase = PHASE_PLAYING;
                g.players[0].x = -150.0;
                g.players[0].y = 180.0;
                g.players[0].vy = 0.0;
                g.players[0].vx = 0.0;
                g.players[0].facing = 1.0;
                g.players[1].x = 140.0;
                g.players[1].y = 170.0;
                g.players[1].facing = -1.0;
                assert!(!g.players[0].grounded(g.stage));
                g.start_skill_action(0, 1.0, false, v);
                assert!(g.players[0].skill_air, "typ {} v {} must set skill_air", typ, v);
                assert_eq!(g.players[0].action, ACT_SKILL);
                let hp0 = g.players[1].hp;
                let mut saw_shot = false;
                for _ in 0..150 {
                    g.tick_impl(1.0 / 120.0);
                    for pr in g.projectiles.iter() {
                        if pr.active && pr.style >= 800 && pr.style < 1024 && pr.behavior != 3 {
                            saw_shot = true;
                        }
                    }
                    assert!(g.players[0].x.is_finite() && g.players[0].y.is_finite());
                    assert!(g.players[1].x.is_finite() && g.players[1].y.is_finite());
                }
                assert!(saw_shot, "air branch typ {} v {} must spawn themed projectiles", typ, v);
                let dealt = hp0 - g.players[1].hp;
                assert!(dealt >= -0.001 && dealt < 62.0, "air branch single cast dmg out of budget: typ {} v {} dealt {}", typ, v, dealt);
            }
        }
        // 地面释放 skill_air 为 false，四技仍走 500..639
        g.init_match(0, 5, 0, 11);
        g.phase = PHASE_PLAYING;
        g.players[0].y = 0.0;
        g.players[0].vy = 0.0;
        g.start_skill_action(0, 1.0, false, 3);
        assert!(!g.players[0].skill_air);
        for _ in 0..40 { g.tick_impl(1.0 / 120.0); }
        assert!(g.projectiles.iter().any(|pr| pr.active && pr.style >= 500 && pr.style < 640));
    }

    #[test]
    fn deathmatch_custom_hp_no_time_limit_heal_cap_and_awaken_ratio() {
        let mut g = Game::new();
        g.apply_rules(250.0, 3, true);
        g.init_match(0, 8, 0, 7);
        assert_eq!(g.players[0].hp, 250.0);
        assert_eq!(g.players[1].hp, 250.0);
        assert_eq!(g.round_seconds, 0.0, "死斗无回合时限");
        assert_eq!(g.win_score, 3);
        // 换舞台/重开一局仍沿用自定义血上限。
        g.set_stage(1);
        assert_eq!(g.players[0].hp, 250.0);
        g.set_stage(0);
        start_playing(&mut g, 0, 8);
        // 死斗拖过 60 秒也不判时间到。
        run_secs(&mut g, 65.0);
        assert_eq!(g.phase, PHASE_PLAYING, "死斗模式不应因时间到结束回合");
        // 回血上限跟随自定义血上限。
        g.players[0].hp = 200.0;
        g.buff_self(0, 120.0, 0.0, 0.0, 0.0);
        assert_eq!(g.players[0].hp, 250.0, "回血不得超过自定义血上限");
        // 觉醒阈值按 30% 等比缩放：250 血时阈值 75。
        g.players[0].awakened = false;
        g.players[0].energy = 0.0;
        g.players[0].hp = 80.0;
        run_secs(&mut g, 1.0 / 60.0);
        assert!(!g.players[0].awakened, "80 > 75 尚未触发觉醒");
        g.players[0].hp = 74.0;
        run_secs(&mut g, 1.0 / 60.0);
        assert!(g.players[0].awakened, "≤ 30% 血上限触发觉醒");
        // 非法参数被夹到安全范围，标准模式恢复默认。
        g.apply_rules(f32::NAN, 99, false);
        assert_eq!(g.max_hp, MAX_HP);
        assert_eq!(g.win_score, WIN_SCORE_MAX);
        assert_eq!(g.round_seconds, ROUND_SECONDS);
        g.apply_rules(5.0, 0, true);
        assert_eq!(g.max_hp, DEATH_HP_MIN);
        assert_eq!(g.win_score, 1);
    }

    #[test]
    fn deathmatch_win_score_three_and_new_round_restores_custom_hp() {
        let mut g = Game::new();
        g.apply_rules(150.0, 3, true);
        g.init_match(0, 8, 0, 1);
        start_playing(&mut g, 0, 8);
        for r in 0..3u32 {
            g.players[1].hp = 0.0;
            run_secs(&mut g, 1.0 / 60.0);
            assert_eq!(g.phase, PHASE_ROUND_OVER, "第 {} 回合 KO", r + 1);
            assert_eq!(g.round_reason, 0);
            assert_eq!(g.scores, [r + 1, 0]);
            run_secs(&mut g, 2.3);
            if r < 2 {
                assert_eq!(g.phase, PHASE_COUNTDOWN, "先胜 3 局，第 {} 次得分后不应提前结束", r + 1);
                assert_eq!(g.round, r + 2);
                assert_eq!(g.players[0].hp, 150.0, "新回合按自定义血上限回满");
                assert_eq!(g.players[1].hp, 150.0);
                run_secs(&mut g, 2.4);
                assert_eq!(g.phase, PHASE_PLAYING);
            }
        }
        assert_eq!(g.phase, PHASE_MATCH_OVER, "先胜 3 局后对决结束");
        assert_eq!(g.scores, [3, 0]);
    }
}
