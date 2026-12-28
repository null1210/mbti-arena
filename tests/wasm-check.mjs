// 直接验证 game.wasm 的导出接口、横版格斗核心状态机与 AI 完赛能力。
// 键位对齐《死神VS火影》：K/2 = 跳跃，W/↑ 与 S/↓ 为组合方向键；
// J 四段连段 / W+J 上挑 / S+J 扫堂 / 空中 J 两连斩 / 空中 S+J 下劈；L 冲刺与受身，O 替身（满能量），U 技能，I 必杀。
// 用法：node tests/wasm-check.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const bytes = fs.readFileSync(path.join(ROOT, 'game.wasm'));
const { instance } = await WebAssembly.instantiate(bytes, {});
const w = instance.exports;

let passed = 0;
let failed = 0;
function check(name, cond, detail = '') {
  if (cond) { passed++; console.log(`PASS  ${name}${detail ? '  · ' + detail : ''}`); }
  else { failed++; console.log(`FAIL  ${name}${detail ? '  · ' + detail : ''}`); }
}
function run(seconds) {
  const steps = Math.round(seconds * 60);
  for (let i = 0; i < steps; i++) w.tick(1 / 60);
}
function approx(v, target, tol) { return Math.abs(v - target) <= tol; }
// set_input(id, dx, jump, guard, attack, skill, dash, ult, burst, up)
const set = (id, dx = 0, jump = 0, guard = 0, attack = 0, skill = 0, dash = 0, ult = 0, burst = 0, up = 0) => {
  w.set_input(id, dx, jump, guard, attack, skill, dash, ult, burst, up);
};
const tap = (id, dx = 0, jump = 0, guard = 0, attack = 0, skill = 0, dash = 0, ult = 0, burst = 0, up = 0) => {
  set(id, dx, jump, guard, attack, skill, dash, ult, burst, up);
  run(1 / 60);
  set(id);
};
const EV = {
  ATK0: 1 << 0, ATK1: 1 << 1, HIT0: 1 << 2, HIT1: 1 << 3,
  SKILL0: 1 << 4, SKILL1: 1 << 5, DASH0: 1 << 6, DASH1: 1 << 7,
  ULT0: 1 << 8, ULT1: 1 << 9, GUARD0: 1 << 10, GUARD1: 1 << 11,
  JUMP0: 1 << 12, JUMP1: 1 << 13, LAND0: 1 << 14, LAND1: 1 << 15,
  READY0: 1 << 16, READY1: 1 << 17, PROJ0: 1 << 18, PROJ1: 1 << 19,
  DODGE: 1 << 20, SHIELD: 1 << 21, GO: 1 << 22, KO: 1 << 23,
  ROUND_END: 1 << 24, MATCH_END: 1 << 25,
  UKEMI0: 1 << 26, UKEMI1: 1 << 27, SUB0: 1 << 28, SUB1: 1 << 29,
};
const P = {
  X: 0, Y: 1, VX: 2, VY: 3, FACING: 4, HP: 5, ENERGY: 6, HITSTUN: 7,
  ACTION: 8, ACTION_T: 9, ACTION_DUR: 10, ATK_STAGE: 11, HIT_FLASH: 12,
  SKILL_FLASH: 13, SHIELD: 14, ANCHOR: 15, DASH_T: 16, SKILL_CD: 17,
  SKILL_CD_MAX: 18, INVULN: 19, GUARD: 20, JUMPS: 21, DASH_CD: 22,
  COMBO: 23, GUARD_FLASH: 24, ULT_FLASH: 25, SWING_FLASH: 26,
  ACTION_FIRED: 27, SKILL_ULT: 28, AIR_DASH_USED: 29,
  PARRY_FLASH: 30, GUARD_AGE: 31, AWAKENED: 32, AWAKEN_FLASH: 33, BOUNCE_FLASH: 34,
  SKILL_VARIANT: 35, ON_GROUND: 36, SUPPORT_Y: 37, DROP_T: 38,
  STAMINA: 39, BRANCH_CD1: 40, BRANCH_CD2: 41, STEP_FLASH: 42, GBREAK_FLASH: 43,
  HIT_ACTIVE: 44, LINGBI_FLASH: 45, BRANCH_CD3: 52,
};
const p = (i, f) => w.get_player(i, f);

function startMatch(a, b) {
  w.set_stage(0);
  w.init_match(a, b, 0, 1);
  w.set_stage(0);
  run(2.5);
  w.consume_events();
}
function approachP1() {
  set(0, 1);
  run(1.08);
  set(0);
  run(0.05);
}

const exportsNeeded = [
  'init_match', 'set_input', 'tick', 'get_stat', 'get_phase', 'get_round', 'get_score', 'get_winner',
  'get_round_winner', 'get_round_reason', 'get_countdown', 'get_round_time', 'get_round_remaining',
  'get_round_end_timer', 'get_total_time', 'get_ai_mode', 'consume_events', 'get_player',
  'get_hitstop', 'get_player_type', 'get_player_group', 'get_projectile', 'get_projectile_count',
  'get_platform', 'set_stage', 'get_stage', 'get_cover', 'get_lightning', 'get_branch_cd_max',
];
check('wasm 导出接口齐全', exportsNeeded.every((k) => typeof w[k] === 'function'), `${Object.keys(w).length} exports`);

// 属性、分组、技能冷却
const intjSpeed = w.get_stat(0, 0), esfpSpeed = w.get_stat(15, 0);
const intjAtk = w.get_stat(0, 2), esfpAtk = w.get_stat(15, 2);
const group0 = w.get_stat(0, 4), group15 = w.get_stat(15, 4), cd0 = w.get_stat(0, 5);
check('16 型属性差异与分组可读（U 冷却统一 0.75s）', esfpSpeed > intjSpeed && intjAtk > esfpAtk && group0 === 0 && group15 === 3 && Math.abs(cd0 - 0.75) < 0.001,
  `INTJ 速${intjSpeed.toFixed(2)}/攻${intjAtk.toFixed(2)}，ESFP 速${esfpSpeed.toFixed(2)}/攻${esfpAtk.toFixed(2)}，INTJ CD=${cd0}`);

// 开局倒计时 → 对战
w.init_match(0, 7, 0, 1);
check('开局为倒计时且双方 100 血、场地居中', w.get_phase() === 0 && approx(w.get_countdown(), 2.4, 0.02) && p(0, P.HP) === 100 && p(1, P.HP) === 100 && approx(p(0, P.X), -210, 0.5) && approx(p(1, P.X), 210, 0.5), `phase=${w.get_phase()} countdown=${w.get_countdown().toFixed(2)} x=${p(0, P.X).toFixed(1)}/${p(1, P.X).toFixed(1)}`);
run(2.5);
const evGo = w.consume_events();
check('倒计时结束进入对战并派发 GO 事件', w.get_phase() === 1 && (evGo & EV.GO) !== 0 && w.get_round_remaining() > 59, `phase=${w.get_phase()} events=${evGo}`);

// P1 向右移动、K 跳跃与落地
set(0, 1);
run(0.5);
set(0);
const xMoved = p(0, P.X);
check('P1 dx=+1 向右移动（约 300px/s 的 BVN 档移速）', xMoved > -90 && xMoved < -68, `x=${xMoved.toFixed(1)}`);
set(0, 0, 1);
run(1 / 60);
set(0);
run(0.16);
const jumpY = p(0, P.Y);
const evJump = w.consume_events();
check('K 起跳后离地（y>30）并播报跳跃事件', jumpY > 30 && (evJump & EV.JUMP0) !== 0, `y=${jumpY.toFixed(1)} events=${evJump}`);
run(1.1);
check('重力使角色落回地面', approx(p(0, P.Y), 0, 0.01), `y=${p(0, P.Y).toFixed(2)}`);

// P2 方向键向左移动（双人输入端）
startMatch(0, 7);
set(1, -1);
run(0.5);
set(1);
const x1Moved = p(1, P.X);
check('P2 dx=-1 向左移动', x1Moved > 45 && x1Moved < 72, `x=${x1Moved.toFixed(1)}`);

// 场景尺寸：长卷轴逻辑世界左右墙在 ±1320（总可活动宽 2640，画布仍 960×540 横向卷轴）。
startMatch(0, 8);
set(0, -1);
run(5.4);
set(0);
const xLeftWall = p(0, P.X);
check('长卷轴左墙位于 -1320（总宽 2640）', approx(xLeftWall, -1320, 0.5), `x=${xLeftWall.toFixed(1)}`);
startMatch(0, 8);
set(0, 1); set(1, 1); // 双方一起向右跑，避免 P1 半路撞上挂机的 P2
run(5.4);
set(0); set(1);
check('长卷轴右墙位于 +1320', approx(p(1, P.X), 1320, 0.5) && p(0, P.X) > 1200, `x0=${p(0, P.X).toFixed(1)} x1=${p(1, P.X).toFixed(1)}`);
// 跳跃高度：单跳最高约 186px（旧版约 112px），接近 BVN 的纵向空间。
startMatch(0, 8);
tap(0, 0, 1);
run(0.40);
check('单跳高度与 BVN 对齐：最高点超过 160px', p(0, P.Y) > 160, `y=${p(0, P.Y).toFixed(1)}`);

// P1 靠近后 J 四段连段与能量积累
startMatch(0, 7);
approachP1();
const beforeAtkHp = p(1, P.HP);
tap(0, 0, 0, 0, 1);
run(0.12);
const evAtk = w.consume_events();
const hpAfterF = p(1, P.HP);
const energyAfterF = p(0, P.ENERGY);
check('J 轻攻击命中：对手掉血、攻击者获得能量、连击启动', hpAfterF < beforeAtkHp - 2 && energyAfterF > 1 && (evAtk & EV.ATK0) !== 0 && (evAtk & EV.HIT1) !== 0,
  `hp=${hpAfterF.toFixed(1)} energy=${energyAfterF.toFixed(1)} events=${evAtk}`);
// 连按第二、三、四段，第四段终结击飞。
tap(0, 0, 0, 0, 1);
run(0.30);
tap(0, 0, 0, 0, 1);
run(0.42);
tap(0, 0, 0, 0, 1);
run(0.50);
const hpAfterCombo = p(1, P.HP);
const combo = p(0, P.COMBO);
check('差异化 J 连段可以衔接、多段命中压低对手血量', combo >= 4 && hpAfterCombo < hpAfterF - 9 && (beforeAtkHp - hpAfterCombo) > 15,
  `hp=${hpAfterCombo.toFixed(1)} combo=${combo} totalDmg=${(beforeAtkHp - hpAfterCombo).toFixed(1)}`);

// 差异化普攻体系导出契约：3/4/5 段数、10 种机制混合、远近伤害分层、j_active 标记与弹体字段
check('get_j_chain_len 返回 3/4/5 三种普攻段数', w.get_j_chain_len(0) === 3 && w.get_j_chain_len(1) === 3 && w.get_j_chain_len(6) === 4 && w.get_j_chain_len(3) === 5 && w.get_j_chain_len(19) === 3 && w.get_j_chain_len(18) === 5,
  `l0=${w.get_j_chain_len(0)} l1=${w.get_j_chain_len(1)} l6=${w.get_j_chain_len(6)} l3=${w.get_j_chain_len(3)} l19=${w.get_j_chain_len(19)} l18=${w.get_j_chain_len(18)}`);
{
  let mixedOk = 0, dmgTierOk = 0, nonZoneFin = 0, zoneCnt = 0;
  const kindSet = new Set();
  for (let t = 0; t < 28; t++) {
    const len = w.get_j_chain_len(t);
    const ks = new Set();
    let near = 0, farDmg = 0;
    for (let pos = 0; pos < len; pos++) {
      const kind = w.get_j_spec(t, pos, 10);
      ks.add(kind); kindSet.add(kind);
      const reach = w.get_j_spec(t, pos, 3);
      if (t < 16) {
        if (reach > 0) near += w.get_j_spec(t, pos, 4) * (kind === 2 ? w.get_j_spec(t, pos, 11) : 1);
        else farDmg = Math.max(farDmg, w.get_j_spec(t, pos, 13));
      }
      if (pos === len - 1) {
        if (kind === 7) zoneCnt++; else nonZoneFin++;
      }
    }
    if (ks.size >= 2) mixedOk++;
    if (t >= 16 || near > farDmg) dmgTierOk++;
  }
  check('28 型普攻链全部混合至少两种攻击方式、近战单段伤害高于远程、新段型覆盖且终结段不再清一色法阵',
    mixedOk === 28 && dmgTierOk === 28 && kindSet.size >= 13 && zoneCnt <= 2 && nonZoneFin >= 26,
    `mixed=${mixedOk}/28 dmgTier=${dmgTierOk}/28 kinds=${kindSet.size} zoneFin=${zoneCnt} nonZoneFin=${nonZoneFin}`);
}
startMatch(0, 8);
approachP1();
tap(0, 0, 0, 0, 1);
run(0.06);
const jActiveFlag = w.get_player(0, 46), jPos0 = w.get_player(0, 47), jLenHud = w.get_player(0, 49);
tap(0, 0, 0, 0, 1);
run(0.22);
const jPos1 = w.get_player(0, 47);
let sawFromJ = false, sawNonZeroStyle = false;
for (let k = 0; k < 40; k++) {
  if (w.get_projectile(k, 0) > 0.5 && w.get_projectile(k, 16) > 0.5) {
    sawFromJ = true;
    if (w.get_projectile(k, 13) > 0.5 && w.get_projectile(k, 6) === 2) sawNonZeroStyle = true;
  }
}
check('普攻段 j_active/j_pos/chain_len 与弹体 from_j/style 导出一致', jActiveFlag === 1 && jPos0 === 0 && jLenHud === 3 && jPos1 === 1 && sawFromJ && sawNonZeroStyle,
  `active=${jActiveFlag} pos0=${jPos0} pos1=${jPos1} len=${jLenHud} fromJ=${sawFromJ} styleOk=${sawNonZeroStyle}`);
// 远程方向技 W+J 不应带 j_active 标记
startMatch(0, 8);
tap(0, 0, 0, 0, 1, 0, 0, 0, 0, 1);
run(0.05);
check('W+J 方向技保持原机制且 j_active=0', w.get_player(0, 46) === 0 && p(0, P.ATK_STAGE) === 4, `jActive=${w.get_player(0, 46)} stage=${p(0, P.ATK_STAGE)}`);

// W+J 上挑破防
startMatch(0, 8); // INTJ vs ISTJ
approachP1();
set(1, 0, 0, 1); // P2 按住 S/↓ 防御
run(0.05);
const guarding = p(1, P.GUARD) > 0.5;
const hpBeforeUp = p(1, P.HP);
tap(0, 0, 0, 0, 1, 0, 0, 0, 0, 1); // P1: J + W
run(0.22);
check('W+J 上挑无视防御命中并打浮空', guarding && p(0, P.ATK_STAGE) === 4 && p(1, P.HP) < hpBeforeUp - 7 && (p(1, P.VY) > 100 || p(1, P.Y) > 20),
  `guardBefore=${guarding} hp=${p(1, P.HP).toFixed(1)} vy=${p(1, P.VY).toFixed(1)} y=${p(1, P.Y).toFixed(1)}`);
set(1);

// S+J 下段扫堂破防
startMatch(0, 8);
approachP1();
set(1, 0, 0, 1);
run(0.05);
const hpBeforeSweep = p(1, P.HP);
tap(0, 0, 0, 1, 1); // P1: J + S（下方向）
run(0.18);
check('S+J 扫堂无视防御命中并造成较长硬直', p(0, P.ATK_STAGE) === 5 && p(1, P.HP) < hpBeforeSweep - 7 && p(1, P.HITSTUN) > 0.2,
  `hp=${p(1, P.HP).toFixed(1)} stun=${p(1, P.HITSTUN).toFixed(2)}`);
set(1);

// 空中 J：起跳后按连段键进入空中斩击段
startMatch(0, 8);
approachP1();
tap(0, 0, 1); // K 起跳
run(0.10);
tap(0, 0, 0, 0, 1);
run(1 / 60);
check('空中按 J/1 进入空中斩击（stage 6）', p(0, P.ACTION) === 1 && p(0, P.ATK_STAGE) === 6 && p(0, P.Y) > 0,
  `action=${p(0, P.ACTION)} stage=${p(0, P.ATK_STAGE)} y=${p(0, P.Y).toFixed(1)}`);

// 受身：被 W+J 挑空后，空中硬直中按 L 取消硬直并短暂无敌
startMatch(0, 8);
approachP1();
tap(1, 0, 0, 0, 1, 0, 0, 0, 0, 1); // P2 W+J 上挑 P1
let airborneLaunched = false;
for (let i = 0; i < 40; i++) {
  w.tick(1 / 60);
  if (p(0, P.Y) > 15 && p(0, P.HITSTUN) > 0.0) { airborneLaunched = true; break; }
}
// 按住 L 数帧，跨过命中顿帧，确保按下沿被识别。
set(0, 0, 0, 0, 0, 0, 1);
run(4 / 60);
set(0);
const evUkemi = w.consume_events();
check('空中受击按 L/3 受身：取消硬直、短暂无敌并派发 UKEMI 事件',
  airborneLaunched && p(0, P.HITSTUN) === 0 && p(0, P.ACTION) === 5 && p(0, P.INVULN) > 0.2 && (evUkemi & EV.UKEMI0) !== 0,
  `launched=${airborneLaunched} y=${p(0, P.Y).toFixed(1)} stun=${p(0, P.HITSTUN).toFixed(2)} action=${p(0, P.ACTION)} invuln=${p(0, P.INVULN).toFixed(2)} events=${evUkemi}`);

// 十六型各自独立的 U 技能：远程型放弹、近身/自身型产生专属状态
let rangedTypes = 0;
const silentTypes = [];
for (let t = 0; t < 16; t++) {
  startMatch(t, (t + 1) % 16);
  tap(0, 0, 0, 0, 0, 1);
  run(0.16);
  const fired = w.get_projectile_count() >= 1
    || p(0, P.ACTION) !== 0
    || p(0, P.SHIELD) > 0.05
    || p(0, P.INVULN) > 0.05
    || p(0, P.ANCHOR) > 0.05;
  if (w.get_projectile_count() >= 1) rangedTypes++;
  if (!fired) silentTypes.push(t);
}
check('16 型人格的 U/4 技能各自生效（11 种远程弹道 + 5 种近身/自身技）', rangedTypes >= 10 && silentTypes.length === 0, `rangedTypes=${rangedTypes}/16 silent=[${silentTypes.join(',')}]`);

// 分析家飞行弹技能（U/4）与必杀键（I/5）能量门槛
startMatch(0, 8);
tap(0, 0, 0, 0, 0, 1);
run(0.16);
const projCount = w.get_projectile_count();
const projX = w.get_projectile(0, 1), projOwner = w.get_projectile(0, 5);
const evSkill = w.consume_events();
check('U 技能生成 1 枚归属 P1 的飞行弹', projCount === 1 && (evSkill & (EV.SKILL0 | EV.PROJ0)) !== 0 && projOwner === 0 && projX > -110, `count=${projCount} x=${projX.toFixed(1)} events=${evSkill}`);
const cdAfterSkill = p(0, P.SKILL_CD);
// 把对手放近一点保证命中
run(0.75);
check('飞行弹命中对手并进入 0.75s U 技能冷却', p(1, P.HP) < 100 - 5 && cdAfterSkill > 0.4 && cdAfterSkill <= 0.751, `hp=${p(1, P.HP).toFixed(1)} cdAt016=${cdAfterSkill.toFixed(2)} max=${p(0, P.SKILL_CD_MAX).toFixed(2)}`);

// 空能量按必杀键不触发
startMatch(0, 8);
tap(0, 0, 0, 0, 0, 0, 0, 1);
run(1 / 60);
const evUltLocked = w.consume_events();
check('必杀键（I/5）能量不足 100 时不会触发奥义', p(0, P.ACTION) === 0 && (evUltLocked & EV.ULT0) === 0 && p(0, P.ENERGY) < 100,
  `action=${p(0, P.ACTION)} energy=${p(0, P.ENERGY).toFixed(1)} events=${evUltLocked}`);

// 护盾、闪避
startMatch(0, 4);
tap(1, 0, 0, 0, 0, 1);
run(0.14);
check('P2 INFJ 提灯护盾生成且回血技不超上限', p(1, P.SHIELD) > 0.5 && p(1, P.HP) <= 100, `shield=${p(1, P.SHIELD).toFixed(2)} hp=${p(1, P.HP).toFixed(1)}`);

// 空挥与闪避无敌
startMatch(12, 8);
tap(0, 0, 0, 0, 0, 0, 1);
run(1 / 60);
const evDash = w.consume_events();
check('L 冲刺/闪避触发无敌帧与 DASH 事件', p(0, P.INVULN) > 0.1 && (evDash & EV.DASH0) !== 0, `invuln=${p(0, P.INVULN).toFixed(2)} events=${evDash}`);

// 双静止：60 秒时间到按血量判定（平局按能量，再按 P1）
startMatch(0, 7);
run(60.2);
check('60 秒未击倒时进入回合结算且原因为时间到', w.get_phase() === 2 && w.get_round_reason() === 1 && w.get_round_winner() === 0 && w.get_score(0) === 1 && p(0, P.HP) === 100,
  `phase=${w.get_phase()} reason=${w.get_round_reason()} winner=${w.get_round_winner()} score0=${w.get_score(0)}`);
run(2.3);
check('回合结束 2.15 秒后进入下一回合倒计时', w.get_phase() === 0 && w.get_round() === 2, `phase=${w.get_phase()} round=${w.get_round()}`);

// 人机：电脑主动打完两回合
w.init_match(0, 7, 1, 42);
check('人机模式初始化：电脑 ENFP（外交家）', w.get_ai_mode() === 1 && w.get_player_type(1) === 7 && w.get_player_group(1) === 1);
let guard = 0;
while (w.get_phase() !== 3 && guard < 60 * 90) { w.tick(1 / 60); guard++; }
check('电脑会主动连段/技能并完成整场（P1 挂机必败）', w.get_phase() === 3 && w.get_score(1) === 2 && w.get_score(0) === 0 && w.get_winner() === 1,
  `elapsed=${(guard / 60).toFixed(1)}s phase=${w.get_phase()} score=${w.get_score(0)}:${w.get_score(1)}`);

// ---------- 长卷轴、跳台与新攻击分支 / 第三技能专项 ----------

// 五个舞台各 6 块对称跳台且台面高于地面。
let platOk = true;
const platInfo = [];
for (let st = 0; st < 5; st++) {
  w.set_stage(st);
  let cnt = 0;
  const xs = [];
  for (let i = 0; i < 8; i++) {
    if (w.get_platform(i, 0) < 0.5) break;
    cnt++;
    const x = w.get_platform(i, 1), y = w.get_platform(i, 2), half = w.get_platform(i, 3);
    xs.push(x);
    if (y < 110 || half < 80) platOk = false;
  }
  for (let k = 0; k < cnt / 2; k++) {
    if (Math.abs(xs[k] + xs[cnt - 1 - k]) > 0.01) platOk = false;
  }
  platInfo.push(cnt);
}
w.set_stage(0);
check('5 个舞台各有 6 块左右对称高跳台（get_platform 导出）', platOk && platInfo.every((n) => n === 6), `platforms=${platInfo.join('/')}`);

// 跳台：从下方跳起穿台、落在 y≈118 台面、再按 S+K 下穿回地面。
startMatch(0, 8);
let guardSteps = 0;
while (p(0, P.X) > -420 && guardSteps++ < 300) { set(0, -1); run(1 / 60); }
set(0);
run(0.05);
const xBeforePlatJump = p(0, P.X);
tap(0, 0, 1); // K 跳起穿过台面
let landedOnPlat = false, maxYInJump = 0;
for (let s = 0; s < 100; s++) {
  run(1 / 60);
  maxYInJump = Math.max(maxYInJump, p(0, P.Y));
  if (p(0, P.ON_GROUND) > 0.5 && Math.abs(p(0, P.Y) - 118) < 1.5) { landedOnPlat = true; break; }
}
check('单向跳台可从下方穿过并落在台面（y≈118）', landedOnPlat && maxYInJump > 140 && Math.abs(xBeforePlatJump + 420) < 12,
  `x=${xBeforePlatJump.toFixed(1)} maxY=${maxYInJump.toFixed(1)} landY=${p(0, P.Y).toFixed(1)} onGround=${p(0, P.ON_GROUND)}`);
// 站台上按 S+K 下穿（先松开全部键清 prev 沿）
set(0); run(0.1);
set(0, 0, 1, 1); run(0.08); set(0);
run(0.85);
check('站跳台上按 S+K 下穿跳台回到地面 y=0', approx(p(0, P.Y), 0, 0.5) && p(0, P.ON_GROUND) > 0.5, `y=${p(0, P.Y).toFixed(2)} support=${p(0, P.SUPPORT_Y).toFixed(1)}`);

// L+J 冲斩（stage 9）
startMatch(12, 8);
approachP1();
set(0, 1, 0, 0, 1, 0, 1); // dx=+1 + attack(J) + dash(L)
run(0.08);
const dashSlashStage = p(0, P.ATK_STAGE), dashSlashAct = p(0, P.ACTION);
run(0.2);
set(0);
check('L+J 冲斩分支触发（stage 9）并命中前方对手', dashSlashAct === 1 && dashSlashStage === 9 && p(1, P.HP) < 100 - 4,
  `stage=${dashSlashStage} hp1=${p(1, P.HP).toFixed(1)}`);

// 空中 W+J 上挑（stage 10）
startMatch(12, 8);
approachP1();
tap(0, 0, 1);
run(0.08);
set(0, 0, 0, 0, 1, 0, 0, 0, 0, 1); // attack + up
run(0.06);
const airUpStage = p(0, P.ATK_STAGE), airUpY0 = p(0, P.Y), airUpVy = p(0, P.VY);
set(0);
run(0.2);
check('空中 W+J 触发空中上挑（stage 10）且自身升空并打伤对手', airUpStage === 10 && airUpVy > 200 && (airUpY0 > 40 || p(0, P.Y) > 60) && p(1, P.HP) < 100,
  `stage=${airUpStage} vy=${airUpVy.toFixed(0)} y=${p(0, P.Y).toFixed(1)} hp1=${p(1, P.HP).toFixed(1)}`);

// 16 型 S+U 第三技能：variant=2、进入共享冷却、各自有招式效果、不耗能量起手。
let thirdOk = 0;
const thirdFail = [];
for (let t = 0; t < 16; t++) {
  startMatch(t, (t + 1) % 16);
  const en0 = p(0, P.ENERGY);
  tap(0, 0, 0, 1, 0, 1); // S(guard) + U(skill)
  run(0.14);
  const fired = w.get_projectile_count() >= 1 || p(0, P.ACTION) !== 0 || p(0, P.SHIELD) > 0.05 || p(0, P.INVULN) > 0.05 || p(0, P.VX) * p(0, P.FACING) > 120 || Math.abs(p(0, P.VY)) > 100 || p(0, P.ANCHOR) > 0.05;
  if (p(0, P.SKILL_VARIANT) === 2 && p(0, P.BRANCH_CD2) > 0.4 && p(0, P.SKILL_CD) < 0.05 && fired && p(0, P.ENERGY) <= en0 + 0.01) thirdOk++;
  else thirdFail.push(`${t}(v=${p(0, P.SKILL_VARIANT)},cd2=${p(0, P.BRANCH_CD2).toFixed(1)},cdU=${p(0, P.SKILL_CD).toFixed(1)},act=${p(0, P.ACTION)})`);
}
check('16 型 S+U 第三技能全部可释放（variant=2、独立三技冷却、不耗能量）', thirdOk === 16, `ok=${thirdOk}/16 fail=[${thirdFail.join(', ')}]`);

// 五个舞台的人机都能完赛（不被新跳台/长卷轴/机关卡死）。
w.set_stage(0);
for (let st = 0; st < 5; st++) {
  w.init_match(0, 7, 1, 420 + st);
  w.set_stage(st);
  run(2.5);
  let g2 = 0;
  while (w.get_phase() !== 3 && g2 < 60 * 110) { w.tick(1 / 60); g2++; }
  check(`舞台 ${st} 人机可主动击败挂机玩家并完赛`, w.get_phase() === 3 && w.get_score(1) === 2 && w.get_score(0) === 0,
    `time=${(g2 / 60).toFixed(1)}s phase=${w.get_phase()} score=${w.get_score(0)}:${w.get_score(1)}`);
}
w.set_stage(0);

// ---------- BVN 手感与博弈机制 WASM 导出接口验证 ----------
// 黑盒走位攒气辅助：反复靠近并挥 J，直到 P1 能量达到目标值。
function farmP1Energy(target, maxTries = 60) {
  for (let k = 0; k < maxTries && p(0, P.ENERGY) < target; k++) {
    const dir = p(1, P.X) > p(0, P.X) ? 1 : -1;
    const dist = Math.abs(p(1, P.X) - p(0, P.X));
    if (dist > 100) { set(0, dir); run(0.12); set(0); run(0.03); }
    tap(0, 0, 0, 0, 1);
    run(0.28);
    if (p(1, P.HP) < 22) break; // 别把对手打死提前换回合
  }
  set(0);
  for (let k = 0; k < 50 && (p(0, P.ACTION) !== 0 || p(0, P.HITSTUN) > 0.01); k++) run(1 / 60);
}

// 1) 初始耐力 100、分支冷却导出 get_branch_cd_max 与独立冷却槽
startMatch(0, 8);
check('开局双方满耐力 100 且 get_branch_cd_max 导出正确',
  approx(p(0, P.STAMINA), 100, 0.1) && approx(p(1, P.STAMINA), 100, 0.1)
  && approx(w.get_branch_cd_max(0, 1), 3.2, 0.01) && approx(w.get_branch_cd_max(0, 2), 2.6, 0.01),
  `stam=${p(0, P.STAMINA).toFixed(1)} b1max=${w.get_branch_cd_max(0, 1)} b2max=${w.get_branch_cd_max(0, 2)}`);

tap(0, 0, 0, 0, 0, 1, 0, 0, 0, 1); // W + U 二技
run(0.08);
const wuVar = p(0, P.SKILL_VARIANT), wuBcd1 = p(0, P.BRANCH_CD1), wuUcd = p(0, P.SKILL_CD), wuBcd2 = p(0, P.BRANCH_CD2);
run(0.55); // 等二技动作收势
tap(0, 0, 0, 0, 0, 1); // 再按普通 U
run(0.08);
check('W+U 只写 branch_cd1 不写主 U 冷却，普通 U 独立进入 0.75s 冷却且不清除二技 CD',
  wuVar === 1 && wuBcd1 > 2.5 && wuUcd < 0.05 && wuBcd2 < 0.05 && p(0, P.SKILL_CD) > 0.4 && p(0, P.SKILL_CD) <= 0.751 && p(0, P.BRANCH_CD1) > 2,
  `variant=${wuVar} bcd1@u=${wuBcd1.toFixed(2)} ucd@w+u=${wuUcd.toFixed(2)} ucdLater=${p(0, P.SKILL_CD).toFixed(2)} bcd1Later=${p(0, P.BRANCH_CD1).toFixed(2)}`);

// 2) 幽步：前摇不可幽步/瞬步；活跃结束后 W+L 幽腾取消后摇、扣 32 耐力并斜上；S+L 地面低姿滑步
startMatch(0, 8);
tap(0, 0, 0, 0, 1);
set(0, 0, 0, 0, 0, 0, 1, 0, 0, 1); // W + L（前摇内按下）
run(1 / 60);
set(0);
check('普攻前摇内按 W+L 既不能幽步也不能普通瞬步', p(0, P.ACTION) === 1 && p(0, P.ACTION) !== 6 && p(0, P.DASH_T) === 0,
  `action=${p(0, P.ACTION)} dashT=${p(0, P.DASH_T).toFixed(2)}`);

startMatch(0, 8);
tap(0, 0, 0, 0, 1);
run(0.15); // 进入活跃结束后的收招期（active_end=0.13, dur=0.24）
const stBeforeYoubu = p(0, P.STAMINA), actBeforeYoubu = p(0, P.ACTION);
set(0, 0, 0, 0, 0, 0, 1, 0, 0, 1);
run(1 / 60);
set(0);
const ybStCost = stBeforeYoubu - p(0, P.STAMINA), ybAct = p(0, P.ACTION), ybFlash = p(0, P.STEP_FLASH);
run(0.1);
check('普攻后摇按 W+L 幽腾取消后摇：ACT_YOUBU=6、扣约 32 耐力、step_flash 起跳并向上飞出',
  actBeforeYoubu === 1 && ybAct === 6 && ybStCost > 28 && ybStCost < 34 && ybFlash > 0.2 && p(0, P.Y) > 5,
  `before=${actBeforeYoubu} after=${ybAct} cost=${ybStCost.toFixed(1)} flash=${ybFlash.toFixed(2)} y=${p(0, P.Y).toFixed(1)}`);

startMatch(0, 8);
set(0, 1, 0, 1, 0, 0, 1); // dx=+1 + S(guard) + L(dash)
run(1 / 60);
set(0);
check('地面 S+L 触发幽步低姿滑步（ACT=6 高速贴地水平移动、不向上跳）', p(0, P.ACTION) === 6 && p(0, P.VX) > 650 && p(0, P.VY) <= 1,
  `action=${p(0, P.ACTION)} vx=${p(0, P.VX).toFixed(0)} vy=${p(0, P.VY).toFixed(1)}`);

// 3) 顿帧期按 U 不吞键：真实命中触发顿帧 → 顿帧内轻点 U 后立即松开 → 顿帧结束缓冲自动放出 U
startMatch(0, 8);
approachP1();
tap(0, 0, 0, 0, 1);
let sawHitstop = false;
for (let k = 0; k < 24; k++) {
  if (w.get_hitstop() > 0.015) { sawHitstop = true; break; }
  w.tick(1 / 60);
}
if (sawHitstop) {
  set(0, 0, 0, 0, 0, 1);
  w.tick(1 / 60); w.tick(1 / 60);
  set(0);
}
const cdInsideHitstop = p(0, P.SKILL_CD);
run(0.28);
check('顿帧内点按 U 后松开不吞键：顿帧内不提前出手，顿帧后由输入缓冲自动释放',
  sawHitstop && cdInsideHitstop < 0.05 && p(0, P.SKILL_CD) > 0.3,
  `sawHitstop=${sawHitstop} cdDuringStop=${cdInsideHitstop.toFixed(2)} cdAfter=${p(0, P.SKILL_CD).toFixed(2)}`);

// 4) 灵压爆发（非受击按 O）：攒气 ≥45 后按 O，扣 40 能量与 25 耐力、自身短暂无敌并置 lingbi_flash
startMatch(0, 8);
farmP1Energy(48);
// 等待可自由行动帧再按 O（电脑对手攻击节奏不同会偶发硬直中按键不生效）
for (let k = 0; k < 90 && !(p(0, P.ACTION) === 0 && p(0, P.HITSTUN) <= 0.02 && p(0, P.ON_GROUND) > 0.5); k++) w.tick(1 / 60);
if (p(0, P.ENERGY) < 45) farmP1Energy(48);
for (let k = 0; k < 90 && !(p(0, P.ACTION) === 0 && p(0, P.HITSTUN) <= 0.02 && p(0, P.ON_GROUND) > 0.5); k++) w.tick(1 / 60);
let enPreLb = p(0, P.ENERGY), stPreLb = p(0, P.STAMINA), actPreLb = p(0, P.ACTION);
for (let tries = 0; tries < 240; tries++) {
  w.tick(1 / 60);
  if (p(0, P.ACTION) === 0 && p(0, P.HITSTUN) <= 0.01 && p(0, P.ON_GROUND) > 0.5 && p(0, P.STAMINA) >= 28) {
    if (p(0, P.ENERGY) < 42) { farmP1Energy(48); continue; }
    enPreLb = p(0, P.ENERGY); stPreLb = p(0, P.STAMINA); actPreLb = p(0, P.ACTION);
    set(0, 0, 0, 0, 0, 0, 0, 0, 1); w.tick(1 / 60); set(0);
    if (p(0, P.LINGBI_FLASH) > 0.3) break;
  }
}
const lbEnCost = enPreLb - p(0, P.ENERGY), lbStCost = stPreLb - p(0, P.STAMINA), lbFlash = p(0, P.LINGBI_FLASH);
check('非受击按 O 触发灵压爆发：扣 40 能量 + 25 耐力、置 lingbi_flash 与无敌帧',
  enPreLb >= 40 && actPreLb === 0 && lbEnCost > 36 && lbEnCost < 44 && lbStCost > 21 && lbStCost < 28 && lbFlash > 0.3 && p(0, P.INVULN) > 0.3,
  `actPre=${actPreLb} en0=${enPreLb.toFixed(1)} enCost=${lbEnCost.toFixed(1)} stCost=${lbStCost.toFixed(1)} flash=${lbFlash.toFixed(2)}`);

// 5) 必杀能量跨回合保留，set_stage 与 init_match 清零
startMatch(0, 8);
farmP1Energy(26);
const enDuringR1 = p(0, P.ENERGY);
run(62); // 时间耗尽进入第 1 回合结算
run(2.25); // 2.15s 回合结算后进入第 2 回合倒计时（setup_round 后恢复 saved_energy）
const enRound2 = p(0, P.ENERGY);
check('必杀能量跨回合保留（回合结束到第 2 回合不清零）',
  enDuringR1 > 10 && w.get_round() === 2 && (w.get_phase() === 0 || w.get_phase() === 1) && enRound2 > 10 && enRound2 >= enDuringR1 - 1.0,
  `r1EndEn≈${enDuringR1.toFixed(1)} round2En=${enRound2.toFixed(1)} round=${w.get_round()} phase=${w.get_phase()}`);
w.set_stage(1);
check('显式 set_stage 清零能量（区别于跨回合换边重置）', p(0, P.ENERGY) === 0, `en=${p(0, P.ENERGY)}`);
w.set_stage(0);


// ================= 本轮新增：四技(L+U) / 半气超杀(W+I) / 极意奥义(S+I) 导出接口与状态机验证 =================
// 四技冷却表独立可读且在合理范围，且不影响旧二技/三技冷却上限
check('四技 get_branch_cd_max(typ, 3) 覆盖 28 人且为独立冷却（2.2~2.9s）',
  Array.from({ length: 28 }, (_, t) => w.get_branch_cd_max(t, 3)).every((c) => c >= 2.2 && c <= 2.9) &&
  approx(w.get_branch_cd_max(0, 1), 3.2, 0.01) && approx(w.get_branch_cd_max(0, 2), 2.6, 0.01),
  `t0v3=${w.get_branch_cd_max(0, 3)} t2v3=${w.get_branch_cd_max(2, 3)}`);

// 全 28 人四技均能靠 dash+skill 输入打出 variant=3、独立冷却 field 52 生效、不污染主 U 冷却且真实产出 500..639 弹体
let b3AllOk = true, b3Detail = '';
for (let typ = 0; typ < 28; typ++) {
  startMatch(typ, (typ + 7) % 28);
  const en0 = p(0, P.ENERGY);
  set(0, 0, 0, 0, 0, 1, 1, 0, 0, 0); // skill + dash
  run(0.06);
  set(0);
  const v = p(0, P.SKILL_VARIANT), ult = p(0, P.SKILL_ULT), cd3 = p(0, P.BRANCH_CD3), ucd = p(0, P.SKILL_CD);
  let foundStyle = false;
  for (let step = 0; step < 24; step++) {
    for (let k = 0; k < 40; k++) {
      if (w.get_projectile(k, 0) > 0.5) {
        const st = w.get_projectile(k, 13);
        if (st >= 500 + typ * 5 && st <= 500 + typ * 5 + 1 && w.get_projectile(k, 4) > 0) foundStyle = true;
      }
    }
    run(1 / 60);
  }
  if (!(v === 3 && ult < 0.5 && cd3 > 2.0 && ucd < 0.05 && foundStyle)) {
    b3AllOk = false;
    b3Detail = `typ=${typ} v=${v} ult=${ult} cd3=${cd3.toFixed(2)} ucd=${ucd.toFixed(2)} fx=${foundStyle}`;
    break;
  }
  void en0;
}
check('全 28 人四技 L+U 出 variant=3、写 branch_cd3(field 52)、不占主 U 冷却且生成专属 500..639 弹体/法阵', b3AllOk, b3Detail);

// 四技冷却中再按 L+U 保底退回主 U；不按 L 只按方向跑动 + U 仍是主 U
startMatch(0, 8);
set(0, 0, 0, 0, 0, 1, 1, 0, 0, 0); run(0.05); set(0);
run(0.85);
const cd3Rem = p(0, P.BRANCH_CD3);
set(0, 0, 0, 0, 0, 1, 1, 0, 0, 0); run(0.05); set(0);
const fbVar = p(0, P.SKILL_VARIANT);
run(0.35);
const fbUcd = p(0, P.SKILL_CD), cd3AfterFb = p(0, P.BRANCH_CD3);
check('四技冷却中按 L+U 自动保底退回主 U（variant=0、主 U 进入冷却、四技冷却不被重置）',
  cd3Rem > 1.0 && fbVar === 0 && fbUcd > 0.2 && cd3AfterFb < cd3Rem,
  `cd3Rem=${cd3Rem.toFixed(2)} fbVar=${fbVar} fbUcd=${fbUcd.toFixed(2)} cd3After=${cd3AfterFb.toFixed(2)}`);

startMatch(0, 8);
set(0, 1, 0, 0, 0, 1, 0, 0, 0, 0); run(0.06); set(0); // dx=1 + skill（不按 dash）
check('只按 A/D 跑动不按冲刺 L 时按 U 仍出主技能（不误触四技）', p(0, P.SKILL_VARIANT) === 0 && p(0, P.BRANCH_CD3) === 0,
  `variant=${p(0, P.SKILL_VARIANT)} cd3=${p(0, P.BRANCH_CD3)}`);

// W+I 半气超杀：不足 50 气不可放；50~70 气（未觉醒）扣 50 余气保留且 is_ult=true variant=1
startMatch(0, 8);
farmP1Energy(22);
const enLow = p(0, P.ENERGY);
tap(0, 0, 0, 0, 0, 0, 0, 1, 0, 1); // ult + up (W+I)
run(0.08);
check('W+I 半气超杀能量不足 50（约 20+）时放不出也不扣气',
  p(0, P.ENERGY) >= enLow - 0.5 && !(p(0, P.SKILL_ULT) > 0.5 && p(0, P.SKILL_VARIANT) === 1),
  `enBefore=${enLow.toFixed(1)} enAfter=${p(0, P.ENERGY).toFixed(1)} ultFlag=${p(0, P.SKILL_ULT)}`);

startMatch(0, 8);
farmP1Energy(53);
run(0.2); // 等积攒余波稳定，确保能量仍在 [50, 99) 未觉醒区间
const enSuper = p(0, P.ENERGY);
set(0, 0, 0, 0, 0, 0, 0, 1, 0, 1); run(0.06); set(0); // ult + up
const supUlt = p(0, P.SKILL_ULT), supVar = p(0, P.SKILL_VARIANT), enAfterSuper = p(0, P.ENERGY), awkSup = p(0, P.AWAKENED);
let supStyleSeen = false;
run(0.3);
for (let k = 0; k < 40; k++) {
  if (w.get_projectile(k, 0) > 0.5 && Math.round(w.get_projectile(k, 13)) === 502) supStyleSeen = true;
}
check('未觉醒 W+I 半气超杀消耗约 50 气（余气保留 >0）、skill_is_ult=1 且 variant=1、产出 tag2 超杀弹道',
  enSuper >= 50 && enSuper < 99 && awkSup < 0.5 && supUlt > 0.5 && supVar === 1 && Math.abs((enSuper - enAfterSuper) - 50) < 3.0 && enAfterSuper > 0.5 && supStyleSeen,
  `en=${enSuper.toFixed(1)}->${enAfterSuper.toFixed(1)} ult=${supUlt} var=${supVar} style502=${supStyleSeen}`);

// 满气触发人格觉醒后，超杀只扣 40 气且连放两次余气保留逻辑成立（100 → 60 → 第二次 20）
startMatch(0, 8);
farmP1Energy(100);
run(0.12);
const enFullForAwk = p(0, P.ENERGY);
set(0, 0, 0, 0, 0, 0, 0, 1, 0, 1); run(0.06); set(0);
const enAfterAwkSuper = p(0, P.ENERGY);
check('觉醒状态 W+I 超杀只扣 40 气（100 → 60，余气 60 > 0 可用于替身）',
  enFullForAwk >= 99.5 && Math.abs((enFullForAwk - enAfterAwkSuper) - 40) < 2.5 && enAfterAwkSuper > 55 && p(0, P.SKILL_VARIANT) === 1,
  `en=${enFullForAwk.toFixed(1)}->${enAfterAwkSuper.toFixed(1)}`);

// S+I 极意奥义：非满气放不出；满 100 气释放后能量清 0、skill_is_ult=1 variant=2、带长起手无敌并生成 tag3/tag4 大招视觉
startMatch(0, 8);
farmP1Energy(25);
const enMid = p(0, P.ENERGY);
set(0, 0, 1, 1, 0, 0, 0, 1, 0, 0); run(0.06); set(0); // guard(S) + ult
run(0.08);
check('S+I 极意奥义在非满气（约 25 气）时放不出且不扣气',
  p(0, P.ENERGY) >= enMid - 1.0 && !(p(0, P.SKILL_ULT) > 0.5 && p(0, P.SKILL_VARIANT) === 2),
  `enBefore=${enMid.toFixed(1)} enAfter=${p(0, P.ENERGY).toFixed(1)}`);

let s3AllOk = true, s3Detail = '';
for (const typ of [0, 5, 7, 13, 19, 20, 22, 25, 26, 27]) {
  startMatch(typ, (typ + 11) % 28);
  farmP1Energy(100);
  run(0.08);
  const enBefore = p(0, P.ENERGY);
  for (let tries = 0; tries < 40 && !(p(0, P.SKILL_ULT) > 0.5 && p(0, P.SKILL_VARIANT) === 2); tries++) {
    if (p(0, P.HITSTUN) > 0.02 || p(0, P.ACTION) !== 0) { w.tick(1 / 60); continue; }
    set(0, 0, 0, 1, 0, 0, 0, 1, 0, 0); w.tick(1 / 60); w.tick(1 / 60); set(0);
    if (p(0, P.SKILL_ULT) > 0.5 && p(0, P.SKILL_VARIANT) === 2) break;
    for (let w2 = 0; w2 < 6; w2++) w.tick(1 / 60);
  }
  const en0 = p(0, P.ENERGY), uFlag = p(0, P.SKILL_ULT), vFlag = p(0, P.SKILL_VARIANT), inv = p(0, P.INVULN);
  run(0.65);
  let hasApexObj = false;
  for (let k = 0; k < 40; k++) {
    if (w.get_projectile(k, 0) > 0.5) {
      const st = Math.round(w.get_projectile(k, 13));
      if (st >= 500 + typ * 5 + 3 && st <= 500 + typ * 5 + 4) hasApexObj = true;
    }
  }
  // 注意部分角色 S+I 全为近战/法阵已有 zone（behavior 7 也是 projectile 槽，上面循环同样能抓到 zone）
  if (!(enBefore >= 99.5 && en0 < 6.0 && uFlag > 0.5 && vFlag === 2 && inv > 0.2 && hasApexObj)) {
    s3AllOk = false;
    s3Detail = `typ=${typ} en=${enBefore.toFixed(1)}->${en0.toFixed(1)} ult=${uFlag} var=${vFlag} inv=${inv.toFixed(2)} obj=${hasApexObj}`;
    break;
  }
}
check('S+I 满 100 气极意奥义清空气槽、置 ult+variant=2、起手无敌生效且生成 tag3/4 法阵或弹幕实体', s3AllOk, s3Detail);

console.log(`\nSUMMARY  passed=${passed} failed=${failed}`);
if (failed) process.exitCode = 1;