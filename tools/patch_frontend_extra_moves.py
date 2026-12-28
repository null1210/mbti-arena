# -*- coding: utf-8 -*-
"""mbti-arena 前端：28 角色四技(L+U) / 半气超杀(W+I) / 极意奥义(S+I) 数据、键位、cut-in、光环、HUD 与 VFX 接线。
带精确锚点计数断言，若已打过补丁则直接跳过对应段落（安全可重入）。"""
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
APP = ROOT / "src" / "app.js"
SHELL = ROOT / "src" / "shell.html"

app = APP.read_text(encoding="utf-8")
shell = SHELL.read_text(encoding="utf-8")


def rep(text: str, old: str, new: str, label: str, count: int = 1) -> str:
    if new in text and old not in text:
        print(f"[skip] {label}")
        return text
    found = text.count(old)
    if found != count:
        raise SystemExit(f"Anchor mismatch [{label}]: found {found}, expected {count}\n---OLD---\n{old[:300]}")
    print(f"[ok] {label}")
    return text.replace(old, new)


# 1) 四技 + 超杀 + 极意 全量文案（精确对应 Rust 机制）
FOURTH = [
    'L/3+U「棱镜折射闪」：前突冲撞并扇射三枚菱形晶刺（平/上/下三线封位）。',
    'L/3+U「酸碱双瓶」：后跃小跳脱身，低平绿瓶与高抛紫瓶交错抛投并范围爆炸。',
    'L/3+U「铁骑冲锋」：本体破防重冲撞飞对手，再甩出一面令旗枪标冲击波。',
    'L/3+U「偷梁换柱」：低击退前刺方便接招，身后留下漂浮引号诡雷游弋并范围炸开。',
    'L/3+U「灯影穿尘」：短暂无敌穿身突进，沿途留下两盏正弦漂浮心灯拦截追击。',
    'L/3+U「落英突袭」：轻跃前扑并在前方扇面撒出五片旋转花瓣刃散落封路。',
    'L/3+U「领袖冲阵」：跃起冲阵以身体挑空起手，向上斜挑三道金色上扬声波弧接空中连段。',
    'L/3+U「纸飞机突袭」：跃起冲刺同时放出三架折纸飞机（平直/上仰/下俯三条航线）。',
    'L/3+U「卡尺突检」：本体破防突检冲顶，甩出回旋游标卡尺往返飞斩（最多命中 2 次）。',
    'L/3+U「急救飞扑」：带护盾与短暂无敌飞扑，菱形散出四枚急救十字镖护身开路。',
    'L/3+U「铁砧冲压」：本体破防冲压重撞，同时贴地滚出两柄铁砧重锤封地面。',
    'L/3+U「礼花滑步」：滑步向四周撒出八枚彩带礼花星点，并前推一枚蝴蝶结礼盒弹。',
    'L/3+U「冷钢突切」：带短无敌破防滑步突切，向前平甩与斜上抛出两枚冷钢薄刃。',
    'L/3+U「泼墨冲刺」：前冲甩出画笔回旋镖往返夹击，并在身后泼出持续冒彩泡的颜料滩法阵。',
    'L/3+U「尾鳍漂移」：带短无敌破防漂移冲撞，甩尾踢出一枚重力下坠的火焰滑板弹。',
    'L/3+U「即兴滑步」：后撤滑步拉开距离，同时向正前方送出穿透两段的复古金色麦克光束。',
    'L/3+U「赤角破军」：本体破防猛冲顶，并向前轰出火焰羊角冲顶尖浪（击退凶猛）。',
    'L/3+U「岩角掘进」：驱动两块金脉多边形山岩贴地翻滚前碾，配合本体冲撞压制走位。',
    'L/3+U「双生残影」：正射金色星镖的同时，一枚镜像青星从对手侧后方折返包抄夹击。',
    'L/3+U「横蟹突袭」：双钳剪出交叉双弯月水刃，原地留一枚上浮水泡护背（触碰炸开）。',
    'L/3+U「狮王裂空爪」：突进挥出三道细窄金红狮爪抓痕冲击波，三高度同时压线。',
    'L/3+U「圣穗羽矢」：后跃小跳拉开身位，撒出五片扇形白羽金边圣羽覆盖前方空域。',
    'L/3+U「正义裁决斩」：本体破防裁决斩并补一层短护盾，刺出穿透两次的十字圣剑破防剑气。',
    'L/3+U「冥蝎尾刺」：带短无敌低击退近身压制起手，甩出分节蝎尾毒钩直刺（命中两段）。',
    'L/3+U「踏星连珠」：腾空小跳拉开高度差，向下前方平行连射三支金红强矢。',
    'L/3+U「山羊登岩」：高高跃起登岩，向前下方斜劈一支重力加速下扎的深海三叉戟。',
    'L/3+U「星瓶倾泻」：后跃小跳拉开距离，向地面倾倒三道层层递进的星河瀑布浪。',
    'L/3+U「双鱼跃渊」：短暂无敌穿身突进，放出一青一粉首尾两尾灵鱼反向交错游弋。',
]

ULT2 = [
    '几何裁决阵', '剧烈中和', '军令如山', '灵魂拷问', '明灯普照', '蝴蝶风暴', '共鸣圣裁', '缤纷气球潮',
    '逐项销号', '温茶疗盾', '一票否决', '盛大欢迎礼', '六角风暴', '向日葵绽放', 'U池腾跃', '高音咏叹调',
    '火星陨角', '黄金开垦', '双面戏法', '月潮回响', '王者日轮', '圣洁洗礼', '等价交换', '剧毒蚀骨针雨',
    '破晓黄金弓', '深海漩涡戟', '极星冰晶瓶', '月光泡影',
]
ULT2_DESC = [
    '前方棱镜矩阵拔地而起（预警后多段绞杀），再接两道破防棱镜光束。',
    '推出高压试剂穿透浪（两段），并在对手脚下生成沸腾试剂池法阵持续腐蚀。',
    '高抛巨型军令旗砸向对手区域大爆炸，并展开战旗冲击法阵压制走位。',
    '三枚大引号回旋镖扇面飞旋往返（各两段），配合近中距扩音破防音浪。',
    '环形圣光震开近身对手并补护盾，同时四盏天灯高抛洒落对手周围轰炸。',
    '六只振翅灵蝶三色交错上下飞舞拦截（自疗小护盾），封锁空中与中路。',
    '前方展开十字圣光法阵，齐射三枚扇形圣辉十字星，并自疗补盾。',
    '放飞七只带正浮力的彩色气球向上升腾飘移，触碰或超时范围爆开。',
    '五枚钢印方章依次纵队飞出形成时间差连打，并获短霸体。',
    '近身震开并推出三道热茶暖浪，治疗自身 12 点并套厚盾（防守反击型）。',
    '一记巨型像素铁拳直线破防轰出（命中两段）并带近身震退，获短霸体。',
    '三枚大礼盒高抛落在对手周围、三枚快礼盒平直快射交错夹击，自疗回盾。',
    '三枚大号六角螺母环刃扇面回旋切割（各两段），附带短霸体。',
    '推出巨型向日葵花盘飞轮慢速大回旋（最多三段往返），自疗并补护盾。',
    '自身跃起并获得短无敌，向周身环形甩出八枚滑板轮并补一道破防滑板冲击波。',
    '三道向外扩张的金色声波圆环向前推进（各两段穿透），并治疗自身。',
    '巨型羊角熔岩陨石砸向对手位置大范围爆炎，同时连射两支破防火焰矛叉。',
    '五座金脉岩刺从近到远阶梯刺出（全部破防浮空），并获 0.5s 霸体。',
    '一金一青两枚双生星弹正弦反相缠绕飞行（DNA 星轨），各穿透两段。',
    '推出银蓝弯月抱珠慢速宽幅光轮（穿透三次），并获得蟹壳厚盾回血。',
    '12 芒燃烧太阳圆盘飞轮慢速大回旋（最多命中三段），并获短霸体。',
    '圣辉净化自疗厚盾，在对手脚下展开黄金圣杯法阵并扇射七片金边圣羽。',
    '掷出大天平回旋镖（横梁双盘随飞行摆动，往返命中），自疗回盾。',
    '扇面 14 枚碧毒蝎针齐射封空，并在自己脚下铺出护位毒雾法阵。',
    '射出贯穿战场的超巨型黄金落日神箭（破防穿透三次，极速飞行），起手短暂无敌。',
    '放出深海三叉戟正弦穿刺（两段），并在对手脚下唤起深海漩涡法阵，附海潮护盾回血。',
    '冰晶星瓶慢速漂移穿透三次，外围四颗小冰星正弦伴生环绕扩大打击面。',
    '七颗梦幻彩泡正弦漂浮飘向对手，触碰或超时绽放泡沫爆炸，附小护盾。',
]

ULT3 = [
    '神谕蓝图·终焉矩阵', '链式反应风暴', '万马千军·决战号令', '终极悖论', '万家灯火·彼岸长明', '永恒春日·万花圣域', '理想国降临·万众一心', '彩虹嘉年华·奇想环游',
    '绝对流程·全库封存', '仁心壁垒·生命涌泉', '铁腕统治·终极裁决', '皇家盛宴·万礼归心', '精密分解·万刃工坊', '大师真迹·向日葵原野', '街头传奇·终极特技秀', '巨星演唱会·安可永不停歇',
    '白羊圣域·黄道第一击', '金牛神座·大地沉眠', '双子座·双星神谕', '巨蟹宫·满月大潮汐', '狮子宫·日神王座降临', '处女宫·雅典娜星穗圣典', '天秤宫·最终审判天平', '天蝎宫·冥府剧毒之心',
    '射手宫·人马座流星雨', '摩羯宫·山海镇狱', '水瓶宫·银河潮汐永劫', '双鱼宫·沧海永恒之梦',
]
ULT3_DESC = [
    '五座棱镜矩阵巨柱交错压阵，五道破防棱镜长城多段横扫封锁整条战线。',
    '八只巨型试剂瓶倾泻轰炸对手周围，接两座链式反应大釜法阵引爆终段。',
    '四层铁骑军令洪流破防推进，双决战令旗法阵封退路，自身大幅回盾霸体。',
    '四座言灵声波塔封锁脚下，左右两侧对向交错贯穿的引号巨矛交叉火力。',
    '巨额治疗护体，前方六座心灯圣坛光柱连降，并放出一盏巨型引路圣灯缓漂净化。',
    '五座花田圣域巨花绽放（各两段），叠加十四朵高空花瓣斜雨形成立体花狱。',
    '七道圣光审判柱在对手区域连降，再接巨型绿金圣光洪流贯穿，自疗厚盾拉满。',
    '前后双向彩虹风车回旋夹击，高空十二只彩条热气球雨轰炸，附自疗护盾。',
    '四座钢印巨玺依次砸阵法阵，上中下三道巨型标尺光闸破防横扫。',
    '超大额回血与超长厚盾，四座守护十字光塔护场并降下十瓶药剂轰炸对手。',
    '五座巨锤铁砧天降法阵重砸，四道赤红重拳冲击波破防连轰，自身补盾霸体。',
    '五座三层皇家礼盒塔法阵绽放，十四只丝带礼盒天降盛宴轰炸，自疗厚盾。',
    '四座机械卡钳咬合阵持续夹杀，八枚交错冷钢薄刃与副刃流穿插补刀，附短盾。',
    '五座向日葵花柱法阵盛开原野，十二团巨幅颜料倾盆泼墨覆盖对手区域。',
    '滑板极速狂飙前冲（带无敌护盾），六连街头火焰涂鸦阵压路加十枚滑板喷漆轰炸。',
    '五座巨型音响塔舞台法阵持续音浪轰击，十四枚金音符雨飘落全场，自疗厚盾。',
    '七道白羊圣火图腾柱在对手区域燃起（各两段），巨型圣羊冲顶火潮穿透四次。',
    '两座超宽大地圣坛神牛柱（各三段）加上八颗金纹陨石天降，自疗厚盾震地。',
    '六座金青交错双星法阵铺开，一金一青两颗巨型星核从左右对向对冲穿透三次。',
    '五道带白浪顶的层叠海啸浪墙推进，三座满月潮汐漩涡柱在对手周围卷起。',
    '三座烈焰日神王座法阵（各三段）困敌，超巨型太阳星核砸落绽放漫天日珥。',
    '六座雅典娜圣书圣典光柱升起，十六道白圣羽斜雨覆盖空域，自疗无敌加身。',
    '三座圣剑天平插地巨阵裁决，上中下三层双向圣剑气从两侧对向交错封场。',
    '三条巨型盘旋蝎尾毒钩柱法阵（各三段），高空抛落剧毒之心大范围溅射毒潮。',
    '十四支高空斜坠火焰流星箭砸遍对手区域，再接三座星落余烬法阵持续灼烧。',
    '四座深海巨礁三叉戟山柱封场，三柄巨型海皇三叉戟从苍穹斜贯而下（高伤重劈）。',
    '六座螺旋银河光柱法阵交织成河，三颗螺旋星系核缓推穿透四次横扫战场。',
    '五座泡沫海法阵上双鱼盘旋跃海，十颗巨型梦幻光泡正弦漂浮包围爆破，自疗厚盾。',
]


def js_str(s: str) -> str:
    return "'" + s.replace("\\", "\\\\").replace("'", "\\'") + "'"


def js_arr(items) -> str:
    lines = []
    for i in range(0, len(items), 4):
        lines.append('    ' + ', '.join(js_str(x) for x in items[i:i + 4]) + ',')
    return '[\n' + '\n'.join(lines) + '\n  ]'


data_block = f"""  // ================= 第四分支技(L+U) / 半气超杀(W+I) / 极意奥义(S+I) 数据（共 84 新招） =================
  // 四技独立冷却 2.3~2.8s 不耗气；W+I 半气超杀耗 50 气（觉醒 40 气）余气保留可继续替身；S+I 极意满 100 气清空并带长起手无敌。
  const SKILL_FOURTH = {js_arr(FOURTH)};
  const SKILL_ULT2 = {js_arr(ULT2)};
  const SKILL_ULT2_DESC = {js_arr(ULT2_DESC)};
  const SKILL_ULT3 = {js_arr(ULT3)};
  const SKILL_ULT3_DESC = {js_arr(ULT3_DESC)};
  SKILL_FOURTH.forEach((txt, i) => {{
    if (!SKILLS[i]) return;
    SKILLS[i].fourth = txt;
    SKILLS[i].ult2 = SKILL_ULT2[i];
    SKILLS[i].ult2Desc = SKILL_ULT2_DESC[i];
    SKILLS[i].ult3 = SKILL_ULT3[i];
    SKILLS[i].ult3Desc = SKILL_ULT3_DESC[i];
  }});
"""
anchor_typefx_end = "    { main: '#d56a9e', hi: '#b5f4ec', glow: '#f2a7cb', trail: '#9c4373' }, // 双鱼 珊瑚粉+薄荷青\n  );\n"
app = rep(app, anchor_typefx_end, anchor_typefx_end + '\n' + data_block, 'SKILL_FOURTH/ULT2/ULT3 数据表')

# 2) P 常量表 BRANCH_CD3 = 52
app = rep(app,
          "    HIT_ACTIVE: 44, LINGBI_FLASH: 45,\n  };",
          "    HIT_ACTIVE: 44, LINGBI_FLASH: 45, BRANCH_CD3: 52,\n  };",
          'P.BRANCH_CD3')

# 3) 选人 skillDesc 追加（严格保留原有全部前缀）
old_sd = "setText($('skillDesc' + i), sk.desc + ' ' + sk.branch + ' ' + (sk.third || '') + ' 普攻' + jNames.length + '段：' + jNames.join('›') + '。');"
new_sd = ("setText($('skillDesc' + i), sk.desc + ' ' + sk.branch + ' ' + (sk.third || '') + ' 普攻' + jNames.length + '段：' + jNames.join('›') + '。 ' + "
          "(sk.fourth || '') + ' W/↑+I（P2 ↑+5）半气超杀「' + (sk.ult2 || '') + '」（50气/觉醒40气）：' + (sk.ult2Desc || '') + "
          "' S/↓+I（P2 ↓+5）满气极意「' + (sk.ult3 || '') + '」（100气）：' + (sk.ult3Desc || ''));")
app = rep(app, old_sd, new_sd, '选人 skillDesc 追加四技/超杀/极意说明')

# 4) HOME_TIP_DESKTOP / TOUCH 追加（保留原有全文）
home_anchor_d = "选人页 Q 切换 P1 援助、7 切换对手援助；援助抬手 0.24s 可被打断，不耗能量。';"
home_add_d = home_anchor_d[:-1] + " 新增 84 个专属招式：L+U（P2 按住 3 再按 4）释放四技（独立冷却、不耗能量，按住冲刺跑图直接按 U 或普攻后纽带取消也能放，四技冷却后自动退回主 U）；W+I（P2 ↑+5）半气超杀耗 50 气（觉醒 40 气）且余气保留可替身，S+I（P2 ↓+5）满 100 气释放极意奥义带厚金边切入与长起手无敌；极意与超杀地面法阵有预警圈，高跳超过法阵高度或跑出圈即可规避！';"
app = rep(app, home_anchor_d, home_add_d, 'HOME_TIP_DESKTOP 追加新招说明')

home_anchor_t = "也能选人筛选 12 星座角色。';"
home_add_t = home_anchor_t[:-1] + " 进阶组合技：按住「冲」点「技」＝四技（独立冷却、不耗气）；按住 ▲ 点「奥」＝半气超杀（50气，觉醒40气，余气可替身）；按住 ▼ 点「奥」＝满气极意奥义（100气全清、起手长无敌）。';"
app = rep(app, home_anchor_t, home_add_t, 'HOME_TIP_TOUCH 追加新招说明')

# 5) syncTouchTip
app = rep(app,
          "? '▲/▼+冲 幽步 · 平时灵爆/受击替身 · P2需键盘'\n      : '▲+攻上挑 ▼+攻扫堂 ▲/▼+冲幽步 冲+攻冲斩 · 灵爆震退/受击替身';",
          "? '▲/▼+冲 幽步 · 冲+技四技 ▲+奥超杀 ▼+奥极意 · P2需键盘'\n      : '▲+攻上挑 ▼+攻扫堂 ▲/▼+冲幽步 冲+攻冲斩 · 冲+技四技 ▲+奥超杀 ▼+奥极意 · 灵爆/替身';",
          'syncTouchTip 追加组合技提示')

# 6) 动态键位提示条 guideWrap0 / guideWrap1
app = rep(app,
          "      '<span class=\"kg-group\"><kbd>S+U</kbd>三技</span>' +\n",
          "      '<span class=\"kg-group\"><kbd>S+U</kbd>三技</span>' +\n      '<span class=\"kg-group\"><kbd>L+U</kbd>四技</span>' +\n",
          'guideWrap0 L+U 四技')
app = rep(app,
          "      '<span class=\"kg-group\"><kbd>I</kbd>必杀</span>' +\n",
          "      '<span class=\"kg-group\"><kbd>I</kbd>必杀</span>' +\n      '<span class=\"kg-group\"><kbd>W+I</kbd>超杀</span>' +\n      '<span class=\"kg-group\"><kbd>S+I</kbd>极意</span>' +\n",
          'guideWrap0 W+I / S+I')
app = rep(app,
          "        '<span class=\"kg-group\"><kbd>↓+4</kbd>三技</span>' +\n",
          "        '<span class=\"kg-group\"><kbd>↓+4</kbd>三技</span>' +\n        '<span class=\"kg-group\"><kbd>3+4</kbd>四技</span>' +\n",
          'guideWrap1 3+4 四技')
app = rep(app,
          "        '<span class=\"kg-group\"><kbd>5</kbd>必杀</span>' +\n",
          "        '<span class=\"kg-group\"><kbd>5</kbd>必杀</span>' +\n        '<span class=\"kg-group\"><kbd>↑+5</kbd>超杀</span>' +\n        '<span class=\"kg-group\"><kbd>↓+5</kbd>极意</span>' +\n",
          'guideWrap1 ↑+5 / ↓+5')

# shell.html 静态 guideWrap（保持与 app.js 动态一致）
shell = rep(shell, '        <span class="kg-group"><kbd>S+U</kbd>三技</span>\n',
            '        <span class="kg-group"><kbd>S+U</kbd>三技</span>\n        <span class="kg-group"><kbd>L+U</kbd>四技</span>\n', 'shell P1 L+U')
shell = rep(shell, '        <span class="kg-group"><kbd>I</kbd>必杀</span>\n',
            '        <span class="kg-group"><kbd>I</kbd>必杀</span>\n        <span class="kg-group"><kbd>W+I</kbd>超杀</span>\n        <span class="kg-group"><kbd>S+I</kbd>极意</span>\n', 'shell P1 W+I S+I')
shell = rep(shell, '        <span class="kg-group"><kbd>↓+4</kbd>三技</span>\n',
            '        <span class="kg-group"><kbd>↓+4</kbd>三技</span>\n        <span class="kg-group"><kbd>3+4</kbd>四技</span>\n', 'shell P2 3+4')
shell = rep(shell, '        <span class="kg-group"><kbd>5</kbd>必杀</span>\n',
            '        <span class="kg-group"><kbd>5</kbd>必杀</span>\n        <span class="kg-group"><kbd>↑+5</kbd>超杀</span>\n        <span class="kg-group"><kbd>↓+5</kbd>极意</span>\n', 'shell P2 ↑+5 ↓+5')

# 7) spawnCastFx：奥义分档（0 经典 / 1 超必杀 / 2 极意）+ 四技飘字
old_ult_fx = """      const ultName = SKILLS[type] ? SKILLS[type].ult : '奥义';
      const awake = pv(i, P.AWAKENED) > 0.5;
      state.cutin = { life: 0.96, max: 0.96, type, owner: i, name: ultName, awakened: awake };"""
new_ult_fx = """      const skRef = SKILLS[type];
      const uv = Math.round(pv(i, P.SKILL_VARIANT));
      const ultName = uv === 1 ? (skRef && skRef.ult2 ? skRef.ult2 : '超必杀') : uv === 2 ? (skRef && skRef.ult3 ? skRef.ult3 : '极意奥义') : (skRef ? skRef.ult : '奥义');
      const awake = pv(i, P.AWAKENED) > 0.5;
      const cutLife = uv === 2 ? 1.10 : uv === 1 ? 0.68 : 0.96;
      state.cutin = { life: cutLife, max: cutLife, type, owner: i, name: ultName, awakened: awake, superKind: uv };"""
app = rep(app, old_ult_fx, new_ult_fx, 'spawnCastFx 奥义分档 cutin')

old_sv_branch = """      } else if (sv === 2 && SKILLS[type] && SKILLS[type].third) {
        const raw = String(SKILLS[type].third);
        const m = raw.match(/「([^」]+)」/);
        skName = m ? m[1] : raw.split('：')[0].trim();
      }"""
new_sv_branch = """      } else if (sv === 2 && SKILLS[type] && SKILLS[type].third) {
        const raw = String(SKILLS[type].third);
        const m = raw.match(/「([^」]+)」/);
        skName = m ? m[1] : raw.split('：')[0].trim();
      } else if (sv === 3 && SKILLS[type] && SKILLS[type].fourth) {
        const raw = String(SKILLS[type].fourth);
        const m = raw.match(/「([^」]+)」/);
        skName = m ? m[1] : raw.split('：')[0].trim();
      }"""
app = rep(app, old_sv_branch, new_sv_branch, 'spawnCastFx 四技招式名提取')
app = rep(app,
          "      if (isBranch) spawnRing(c.x, c.y, fx.hi, 78, 0.3, 24, 2);",
          "      if (sv === 3) spawnRing(c.x, c.y, COLORS.brassHi, 88, 0.32, 28, 2);\n      else if (isBranch) spawnRing(c.x, c.y, fx.hi, 78, 0.3, 24, 2);",
          'spawnCastFx 四技专属出手光环')

old_small_fl = """      const src = v === 2 ? (SKILLS[type].third || '') : v === 1 ? (SKILLS[type].branch || '') : '';
      const m = src.match(/「([^」]+)」/);
      const label = m ? m[1] : SKILLS[type].name;
      spawnFloater(s.x, s.top - 4, label, v === 2 ? COLORS.brassHi : COLORS.cream, 9, 0.76);"""
new_small_fl = """      if (v !== 3) {
        const src = v === 2 ? (SKILLS[type].third || '') : v === 1 ? (SKILLS[type].branch || '') : '';
        const m = src.match(/「([^」]+)」/);
        const label = m ? m[1] : SKILLS[type].name;
        spawnFloater(s.x, s.top - 4, label, v === 2 ? COLORS.brassHi : COLORS.cream, 9, 0.76);
      }"""
app = rep(app, old_small_fl, new_small_fl, 'spawnCastFx 避免四技同名飘字叠加')

# 8) cut-in 绘制：极意厚金边 + 超必杀/极意标签
app = rep(app, "      const awk = !!cut.awakened;\n      const y0 = awk ? 132 : 146, bh = awk ? 108 : 92;",
          "      const awk = !!cut.awakened || cut.superKind === 2;\n      const y0 = awk ? 132 : 146, bh = awk ? 108 : 92;",
          'cut-in 极意启用厚横幅')
app = rep(app,
          "          drawBannerText(g, awk ? '觉醒奥义' : '奥义', codeX, y0 + 62, 16, awk ? COLORS.cream : COLORS.brassHi, align);",
          "          const cutTag = cut.superKind === 1 ? '超必杀' : cut.superKind === 2 ? (cut.awakened ? '觉醒极意' : '极意奥义') : (cut.awakened ? '觉醒奥义' : '奥义');\n          drawBannerText(g, cutTag, codeX, y0 + 62, 16, awk ? COLORS.cream : COLORS.brassHi, align);",
          'cut-in 标签超必杀/极意奥义')
app = rep(app,
          "          drawBannerText(g, cut.name, nameX, awk ? y0 + 52 : y0 + 46, 38, COLORS.cream, align);",
          "          const longName = String(cut.name || '').length > 10;\n          drawBannerText(g, cut.name, nameX, awk ? y0 + 52 : y0 + 46, longName ? 31 : 38, cut.superKind === 2 ? COLORS.brassHi : COLORS.cream, align);",
          'cut-in 长招式名自适应字号与极意金字')

# 9) getFighterPose 四技专用冲刺出手帧
app = rep(app,
          "      } else if (variant === 2) {\n        pick(!fired ? 'CAST_W' : (p > 0.86 ? 'A1_R' : 'CAST_DOWN'));\n      } else {",
          "      } else if (variant === 2) {\n        pick(!fired ? 'CAST_W' : (p > 0.86 ? 'A1_R' : 'CAST_DOWN'));\n      } else if (variant === 3) {\n        pick(!fired ? 'DASH0' : (p > 0.82 ? 'A1_R' : 'DASH1'));\n      } else {",
          'getFighterPose 四技冲刺姿态帧')

# 10) drawCastAura variant 3：三道前指箭头刻线 + 铜菱（与二技/三技明确区分）
old_v2_end = """      for (let k = 0; k < 4; k++) {
        const a = k * Math.PI / 2 + now / 150;
        pixelDiamondMark(g, Math.round(cx + Math.cos(a) * (spread + 10)), Math.round(cy + Math.sin(a) * (spread * 0.72 + 8)), 3, k % 2 ? fx.main : fx.hi, COLORS.outline);
      }
    }"""
new_v2_end = """      for (let k = 0; k < 4; k++) {
        const a = k * Math.PI / 2 + now / 150;
        pixelDiamondMark(g, Math.round(cx + Math.cos(a) * (spread + 10)), Math.round(cy + Math.sin(a) * (spread * 0.72 + 8)), 3, k % 2 ? fx.main : fx.hi, COLORS.outline);
      }
    }
    if (!isUlt && variant === 3) {
      // 第四技能专属施法记号：身前三道前指箭头刻线 + 头顶一枚铜色菱形脉冲（四技突进语义鲜明）。
      const col = fi === 2 || fi === 3 ? COLORS.brassHi : fx.hi;
      for (let q = 0; q < 3; q++) {
        const ax = cx + facing * Math.round(28 + q * 13 + charge * 10 + (fi >= 2 ? 8 : 0));
        const ay = cy + (q - 1) * 14;
        rect(ax - facing * 4, ay - 6, 3, 5, col);
        rect(ax - facing * 2, ay - 2, 6, 4, col);
        rect(ax - facing * 4, ay + 2, 3, 5, col);
      }
      pixelDiamondMark(g, cx, Math.round(top - 6 - Math.round(charge * 8)), 6, COLORS.brassHi, COLORS.outline);
    }"""
app = rep(app, old_v2_end, new_v2_end, 'drawCastAura variant 3 箭头光环')

# 11) HUD：skillStatus 四技分支 + 触屏副文案
app = rep(app,
          "  function pUpHeld(i) { return i === 0 ? state.keys.has('KeyW') : state.keys.has('ArrowUp'); }",
          "  function pDashHeld(i) { return i === 0 ? state.keys.has('KeyL') : (state.keys.has('Digit3') || state.keys.has('Numpad3')); }\n  function pUpHeld(i) { return i === 0 ? state.keys.has('KeyW') : state.keys.has('ArrowUp'); }",
          'pDashHeld 辅助函数')

old_sk_hud = """        if (pUpHeld(i)) {
          sk.classList.toggle('cd', bcd1 > 0.04);"""
new_sk_hud = """        const bcd3 = pv(i, P.BRANCH_CD3);
        if (pDashHeld(i) && !pUpHeld(i) && !pDownHeld(i)) {
          sk.classList.toggle('cd', bcd3 > 0.04);
          setText(sk, bcd3 > 0.04 ? `四技 冷却 ${bcd3.toFixed(1)}s` : '四技 就绪');
        } else if (pUpHeld(i)) {
          sk.classList.toggle('cd', bcd1 > 0.04);"""
app = rep(app, old_sk_hud, new_sk_hud, 'HUD skillStatus 四技冷却分支')

old_touch_sub = """          const downHeld = state.keys.has('KeyS'), upHeld = state.keys.has('KeyW');
          const tCd = downHeld ? bcd2 : upHeld ? bcd1 : cd;
          const cooling = tCd > 0.04;
          skillBtn.classList.toggle('is-cooling', cooling);
          setText($('touchSkillSub'), cooling ? tCd.toFixed(1) + 's' : downHeld ? '三技' : upHeld ? '二技' : '就绪');
        }
        const ultBtn = $('tbtnUlt');
        if (ultBtn) {
          ultBtn.classList.toggle('is-ready', ready);
          setText($('touchUltSub'), ready ? '就绪' : Math.floor(energy) + '%');
        }"""
new_touch_sub = """          const downHeld = state.keys.has('KeyS'), upHeld = state.keys.has('KeyW'), dashHeld = state.keys.has('KeyL');
          const b4 = dashHeld && !downHeld && !upHeld;
          const tCd = b4 ? pv(0, P.BRANCH_CD3) : downHeld ? bcd2 : upHeld ? bcd1 : cd;
          const cooling = tCd > 0.04;
          skillBtn.classList.toggle('is-cooling', cooling);
          setText($('touchSkillSub'), cooling ? tCd.toFixed(1) + 's' : b4 ? '四技' : downHeld ? '三技' : upHeld ? '二技' : '就绪');
        }
        const ultBtn = $('tbtnUlt');
        if (ultBtn) {
          const downHeld = state.keys.has('KeyS'), upHeld = state.keys.has('KeyW');
          const u2 = upHeld && !downHeld, u3 = downHeld && !upHeld;
          ultBtn.classList.toggle('is-ready', ready);
          ultBtn.classList.toggle('is-ready', ready || (u2 && energy >= 49.999));
          setText($('touchUltSub'), u3 ? (ready ? '极意' : Math.floor(energy) + '%') : u2 ? (energy >= 49.999 ? '超杀' : Math.floor(energy) + '%') : (ready ? '就绪' : Math.floor(energy) + '%'));
        }"""
app = rep(app, old_touch_sub, new_touch_sub, '触屏技/奥副文案组合提示')

# 12) drawProjectiles 分流钩子
app = rep(app,
          "      if (pStyle >= 400 && pStyle < 500) {",
          "      if (pStyle >= 500 && pStyle < 640) {\n        drawExtraSkillObject(g, k, x, y, r, behavior, pStyle, now);\n        continue;\n      }\n      if (pStyle >= 400 && pStyle < 500) {",
          'drawProjectiles style 500..639 分流')

# 13) QA 接口暴露辅助检查
app = rep(app,
          "        wasm, state, SINS, CHARS, SKILLS, TYPE_FX, SIN_SRC, GROUPS,",
          "        wasm, state, SINS, CHARS, SKILLS, TYPE_FX, SIN_SRC, GROUPS,\n        drawExtraSkillObject,",
          'QA 接口暴露 drawExtraSkillObject')

APP.write_text(app, encoding="utf-8")
SHELL.write_text(shell, encoding="utf-8")
print('Frontend base patch written.')
