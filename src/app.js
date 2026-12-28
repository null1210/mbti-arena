(function () {
  'use strict';

  // ---------- 基础数据 ----------
  const GROUPS = [
    {
      name: '分析家', code: 'NT', full: '分析家 · NT',
      color: '#67508f', soft: '#e2d8ef', ink: '#fbf3df',
      skill: '16 型独立技能', short: '谋略与破防', rep: 0,
      blurb: 'INTJ 棱镜封盘、INTP 烧瓶爆炸、ENTJ 令行禁止、ENTP 偷换概念。',
      desc: '',
    },
    {
      name: '外交家', code: 'NF', full: '外交家 · NF',
      color: '#4f7d62', soft: '#d6e6d4', ink: '#fbf3df',
      skill: '16 型独立技能', short: '共鸣与守护', rep: 5,
      blurb: 'INFJ 提灯护盾、INFP 花瓣结界、ENFJ 鼓舞声浪、ENFP 双旋风巡游。',
      desc: '',
    },
    {
      name: '守护者', code: 'SJ', full: '守护者 · SJ',
      color: '#3f6f96', soft: '#d5e3ef', ink: '#fbf3df',
      skill: '16 型独立技能', short: '秩序与铁拳', rep: 8,
      blurb: 'ISTJ 刻度高速钉、ISFJ 药箱急救、ESTJ 纪律铁拳、ESFJ 礼盒扇形弹。',
      desc: '',
    },
    {
      name: '探索家', code: 'SP', full: '探索家 · SP',
      color: '#c0913a', soft: '#f0dfb8', ink: '#2a1c0a',
      skill: '16 型独立技能', short: '即兴与工具', rep: 15,
      blurb: 'ISTP 回旋扳手、ISFP 三色笔触、ESTP 滑板破防、ESFP 音符安可。',
      desc: '',
    },
  ];

  // 十六型各自独立的 U 技能、W/↑+U 第二技能与 I 奥义：名称、定位与性格关联说明。
  const SKILLS = [
    { name: '蓝图棱镜', ult: '终局封盘', short: '破防高弹', branch: '蓝图护盾：W/↑+U 展开厚盾并震开近身对手，附短霸体。', desc: 'U 蓝图棱镜：放出一道细长高棱镜，无视格挡。I 终局封盘：慢速巨型棱镜墙，伤害与击退极高、同样破防。冷静布局，用几何封死对手的退路。' },
    { name: '假设烧瓶', ult: '连锁反应', short: '抛物线爆瓶', branch: '反证陀螺：W/↑+U 掷出可往返三程的陀螺持续压制。', desc: 'U 假设烧瓶：向前抛出一只烧瓶，落地或命中即爆炸溅射。I 连锁反应：连抛三只烧瓶覆盖近中远三段，逼对手在爆炸间做选择。' },
    { name: '令行禁止', ult: '全线总攻', short: '前方破防斩', branch: '沙盘推演：W/↑+U 回复生命并挥出中距破防斩，附短霸体。', desc: 'U 令行禁止：向前挥出长距离破防令旗斩，并短暂蓄起霸体。I 全线总攻：范围更远更重、回复少量生命并强化霸体。' },
    { name: '三连反问', ult: '偷换概念', short: '三连速射/换位', branch: '归谬陷阱：W/↑+U 抛出低平陷阱瓶，落地大范围爆炸。', desc: 'U 三连反问：上中下三线速射小弹，封走位。I 偷换概念：与对手瞬间互换位置并面向彼此，立刻接三发大弹，自己带短无敌。' },
    { name: '提灯引路', ult: '理想乡', short: '护盾提灯弹', branch: '心灯屏障：W/↑+U 回血并展开厚盾与短霸体。', desc: 'U 提灯引路：回复少量生命并展开护盾，同时放出提灯光弹。I 理想乡：大幅回血、展开厚盾与小霸体，震开周身敌人再放巨型光弹。' },
    { name: '花瓣结界', ult: '诗篇绽放', short: '近身花环爆发', branch: '梦蝶之舞：W/↑+U 进入无敌并震开周身、回复少量生命。', desc: 'U 花瓣结界：以自身为中心震开近身对手，并短暂无敌。I 诗篇绽放：大范围破防花环爆发，回复生命与护盾并带无敌帧。' },
    { name: '鼓舞演说', ult: '全场瞩目', short: '回复声浪', branch: '共鸣护场：W/↑+U 回血、护盾、霸体并震开周围。', desc: 'U 鼓舞演说：回复少量生命并放出中等声浪，同时获得小霸体。I 全场瞩目：大量回血、长霸体与无敌帧，放出破防巨型声浪。' },
    { name: '风车旋风', ult: '巡游全场', short: '双向旋风', branch: '变向气球：W/↑+U 掷出两程回旋气球，附小霸体。', desc: 'U 风车旋风：向前甩出旋转风车，命中把对手挑高，小霸体护航。I 巡游全场：前后各甩一道旋风夹击，自身回血并无敌片刻。' },
    { name: '逐条核对', ult: '流程归档', short: '高速破防钉', branch: '红章驳回：W/↑+U 短距高速破防一击，附短霸体。', desc: 'U 逐条核对：射出极快细钉，无视格挡并带短霸体。I 流程归档：上中下三线齐发高速大钉，回血并延长霸体。' },
    { name: '热饮急救', ult: '守护药箱', short: '治疗护盾震退', branch: '绷带缠护：W/↑+U 强回复并补一层小护盾与短无敌。', desc: 'U 热饮急救：回血并展开护盾，震开贴近的对手。I 守护药箱：大量回血、厚盾与长霸体，范围震退更远更痛。' },
    { name: '纪律铁拳', ult: '末位淘汰', short: '近身破防重拳', branch: '圆桌裁决：W/↑+U 霸体横扫破防并重击退。', desc: 'U 纪律铁拳：近身破防重拳，附短霸体。I 末位淘汰：更远更重的一记破防重击，回复生命并延长霸体。' },
    { name: '礼盒惊喜', ult: '全员礼包', short: '五发扇形礼弹', branch: '伴手礼：W/↑+U 回血并打出三线礼盒弹。', desc: 'U 礼盒惊喜：五发扇形礼盒弹，释放时回血。I 全员礼包：回血、护盾与小霸体，接五发大礼盒弹。' },
    { name: '回旋扳手', ult: '全息工坊', short: '往返扳手', branch: '磁力回钩：W/↑+U 掷出更重更快的大号回旋扳手。', desc: 'U 回旋扳手：扔出扳手去程与回程各能命中一次，附短霸体。I 全息工坊：更大扳手往返三次，同时获得护盾与较长霸体。' },
    { name: '调色挥洒', ult: '向日葵画布', short: '三色笔触', branch: '调色盘盾：W/↑+U 回血、加盾并震开近身对手。', desc: 'U 调色挥洒：三发上下错落的彩色笔触。I 向日葵画布：周身绽放震退，回复生命并补上三发大笔触。' },
    { name: '滑板铲击', ult: '极限腾空', short: '低姿破防突进', branch: '跃板扣篮：W/↑+U 腾空下砸，范围破防并震地。', desc: 'U 滑板铲击：贴地无敌突进，破防并挑飞对手。I 极限腾空：突进更远更久，破防重击并追加一道地裂冲击波。' },
    { name: '高音开嗓', ult: '安可返场', short: '高浮空音符弹', branch: '聚光返场：W/↑+U 短无敌、回血并抛出上下双音符。', desc: 'U 高音开嗓：举起麦克风甩出一枚大音符，把对手唱到浮空。I 安可返场：回复生命、获得护盾与无敌帧，泼出五线谱音符扇。' },
  ];

  // 十六型专属战斗配色：main=主色，hi=亮色，glow=残影/内光，trail=拖尾。
  const TYPE_FX = [
    { main: '#7a36d4', hi: '#ffd23f', glow: '#e2c2ff', trail: '#b06bff' }, // INTJ 紫 + 金
    { main: '#7d3fd6', hi: '#5cf2b4', glow: '#d8c2ff', trail: '#b47cff' }, // INTP 紫 + 试剂绿
    { main: '#ffb31a', hi: '#fff07a', glow: '#ff7a3d', trail: '#ff7a3d' }, // ENTJ 金 + 指挥红
    { main: '#9a3fe6', hi: '#fff7e0', glow: '#e0c2ff', trail: '#ff6a4d' }, // ENTP 紫 + 奶白
    { main: '#1fa36b', hi: '#ffd24a', glow: '#fff0b8', trail: '#5fe0a0' }, // INFJ 苔绿 + 灯光
    { main: '#ff6fae', hi: '#ffe0ef', glow: '#c2eeb8', trail: '#ff9ecf' }, // INFP 花瓣粉
    { main: '#12a878', hi: '#ffd23f', glow: '#fff7d6', trail: '#5ee6a8' }, // ENFJ 翠绿 + 金
    { main: '#ffb81c', hi: '#6fe05f', glow: '#fff7d0', trail: '#ffd84a' }, // ENFP 快乐小狗黄绿
    { main: '#2f78c8', hi: '#ffd23f', glow: '#d0e8ff', trail: '#6faef0' }, // ISTJ 藏蓝 + 刻度
    { main: '#22a6c0', hi: '#fff7e2', glow: '#b6f4ec', trail: '#66d8d0' }, // ISFJ 青 + 药箱十字
    { main: '#2a4f9a', hi: '#ff5a3c', glow: '#d6e4ff', trail: '#ff8a6a' }, // ESTJ 深蓝 + 铁红
    { main: '#3f95f0', hi: '#ffcf8a', glow: '#fff7e2', trail: '#ffd23f' }, // ESFJ 蓝 + 礼带
    { main: '#ffa81f', hi: '#c2e4ff', glow: '#ffe9a8', trail: '#ffd23f' }, // ISTP 黄铜 + 冷钢
    { main: '#ff4f38', hi: '#ffd23f', glow: '#64e6b0', trail: '#fff3df' }, // ISFP 三原色
    { main: '#ffbf1f', hi: '#ff4f38', glow: '#fff3d0', trail: '#ffd85a' }, // ESTP 亮黄 + 红
    { main: '#ff6a48', hi: '#ffd23f', glow: '#fff3df', trail: '#ff9a6a' }, // ESFP 铜红 + 金
  ];

  // 十六型施法动作关键帧（7 帧）：[前移 dx, 上抬 dy, 横向缩放 sx, 纵向缩放 sy]（第 5 位为旧数据占位，已禁用镜像翻面）。
  // 帧序：0 起手蓄势 → 1 聚能顶点 → 2 出手定格 → 3 余势延伸 → 4 反冲回收 → 5 落稳缓冲 → 6 归位。
  const CAST_FRAMES = [
    [[-4, 0, 0.97, 0.94, 0], [-7, -1, 0.94, 0.92, 0], [10, -3, 1.06, 0.96, 0], [14, -4, 1.04, 0.98, 0], [8, -1, 0.98, 0.97, 0], [2, 0, 0.99, 1.01, 0], [0, 0, 1, 1, 0]],
    [[-3, 0, 0.96, 0.90, 0], [-5, -2, 0.93, 0.91, 0], [8, -5, 1.05, 0.96, 0], [12, -7, 1.03, 1.00, 0], [6, -2, 0.98, 0.98, 0], [1, 0, 0.99, 1.01, 0], [0, 0, 1, 1, 0]],
    [[-5, 0, 0.97, 0.93, 0], [-9, -1, 0.93, 0.90, 0], [16, -4, 1.10, 0.95, 0], [24, -6, 1.08, 0.97, 0], [14, -2, 1.02, 0.96, 0], [4, 0, 0.99, 1.01, 0], [0, 0, 1, 1, 0]],
    [[-3, 0, 0.96, 0.94, 0], [-6, -2, 0.94, 0.92, 0], [10, -4, 1.04, 0.96, 1], [13, -3, 1.06, 0.98, 0], [7, 0, 0.98, 0.97, 1], [2, 0, 0.99, 1.02, 0], [0, 0, 1, 1, 0]],
    [[-2, 0, 0.97, 0.93, 0], [-3, -2, 0.97, 0.95, 0], [4, -8, 1.04, 1.04, 0], [5, -11, 1.04, 1.06, 0], [2, -4, 1.00, 0.97, 0], [0, 0, 0.99, 1.01, 0], [0, 0, 1, 1, 0]],
    [[0, 0, 0.94, 0.92, 0], [-2, -1, 0.90, 0.90, 0], [2, -7, 1.08, 1.03, 0], [3, -10, 1.10, 1.05, 0], [1, -3, 1.02, 0.95, 0], [0, 0, 0.98, 1.02, 0], [0, 0, 1, 1, 0]],
    [[-3, 0, 0.97, 0.95, 0], [-4, -2, 0.96, 0.95, 0], [8, -5, 1.05, 1.02, 0], [11, -7, 1.06, 1.03, 0], [6, -2, 0.99, 0.98, 1], [1, 0, 0.99, 1.02, 0], [0, 0, 1, 1, 0]],
    [[-3, 0, 0.95, 0.92, 0], [-6, -3, 0.93, 0.93, 0], [8, -8, 1.05, 0.98, 1], [14, -10, 1.06, 1.00, 0], [8, -3, 0.98, 0.97, 0], [2, 0, 0.99, 1.02, 0], [0, 0, 1, 1, 0]],
    [[-3, 0, 0.98, 0.95, 0], [-6, 0, 0.96, 0.94, 0], [10, -2, 1.05, 0.97, 0], [14, -3, 1.04, 0.98, 0], [7, 0, 0.99, 0.98, 0], [2, 0, 1.00, 1.01, 0], [0, 0, 1, 1, 0]],
    [[0, 0, 0.96, 0.91, 0], [-2, 0, 0.95, 0.90, 0], [2, -6, 1.07, 1.02, 0], [3, -9, 1.06, 1.03, 0], [1, -3, 1.00, 0.96, 0], [0, 0, 0.99, 1.01, 0], [0, 0, 1, 1, 0]],
    [[-5, 0, 0.96, 0.92, 0], [-10, 0, 0.92, 0.89, 0], [17, -3, 1.10, 0.95, 0], [26, -5, 1.09, 0.96, 0], [16, -1, 1.02, 0.95, 0], [5, 0, 0.98, 1.01, 0], [0, 0, 1, 1, 0]],
    [[-2, 0, 0.96, 0.93, 0], [-4, -2, 0.95, 0.93, 0], [7, -8, 1.05, 1.00, 0], [10, -10, 1.06, 1.02, 0], [5, -4, 0.98, 0.96, 1], [1, 0, 0.99, 1.02, 0], [0, 0, 1, 1, 0]],
    [[-3, 0, 0.97, 0.94, 0], [-5, -1, 0.95, 0.94, 0], [8, -4, 1.04, 0.97, 1], [11, -5, 1.03, 0.99, 0], [6, -1, 1.00, 0.97, 0], [2, 0, 0.99, 1.01, 0], [0, 0, 1, 1, 0]],
    [[-2, 0, 0.95, 0.93, 0], [-4, -3, 0.93, 0.92, 1], [7, -6, 1.05, 0.98, 0], [9, -4, 1.06, 1.00, 1], [4, -1, 0.98, 0.98, 0], [1, 0, 0.99, 1.02, 0], [0, 0, 1, 1, 0]],
    [[-2, 0, 0.94, 0.86, 0], [-4, 0, 0.92, 0.84, 0], [10, -3, 1.08, 0.92, 0], [15, -4, 1.06, 0.94, 0], [8, -1, 1.00, 0.95, 0], [2, 0, 0.99, 1.01, 0], [0, 0, 1, 1, 0]],
    [[-2, 0, 0.95, 0.92, 0], [-5, -3, 0.94, 0.93, 1], [8, -7, 1.06, 1.00, 0], [11, -9, 1.07, 1.02, 1], [5, -3, 0.98, 0.97, 0], [1, 0, 0.99, 1.02, 0], [0, 0, 1, 1, 0]],
  ];
  // ESTP 滑板突进专用 4 帧：[dx, dy, sx, sy, spin]。
  const DASH_FRAMES = [[-3, 0, 0.94, 0.82, 0], [3, -2, 1.14, 0.88, 0], [2, -1, 1.06, 0.80, 1], [0, 0, 1.02, 0.88, 0]];
  function castFrameIndex(pgr) {
    if (pgr < 0.12) return 0;
    if (pgr < 0.25) return 1;
    if (pgr < 0.36) return 2;
    if (pgr < 0.50) return 3;
    if (pgr < 0.66) return 4;
    if (pgr < 0.82) return 5;
    return 6;
  }


  const SKILL_THIRD = [
    'S/↓+U「折光跃迁」：侧向瞬步换位并留一枚破防棱镜追击，穿身抢台两用。',
    'S/↓+U「高空投弹」：刷新二段跳向上跃起，高抛大试剂轰炸远端与低台。',
    'S/↓+U「号令突斩」：带霸体向前跨步突斩并放出军令冲击弹，抢线利器。',
    'S/↓+U「后撤抛梗」：后跃拉开距离，同时朝前方连抛两颗不同速激将弹。',
    'S/↓+U「引灯升空」：提灯护体升空抢高台，头顶放出一盏回旋灯拦截。',
    'S/↓+U「蝶影穿花」：侧向穿位并在起点留下花爆，向前撒出高低双花弹。',
    'S/↓+U「登台声援」：高高跃起抢台，同时把脚下近身对手向上轰飞。',
    'S/↓+U「惊喜弹射」：向前上方高高弹起，顺手抛出一颗高抛惊喜气球。',
    'S/↓+U「标尺封线」：站定连发三枚不同速细钉，时间差封锁整条直线走廊。',
    'S/↓+U「守护空降」：带盾回血起跳脱离雷区，向下方铺洒两颗护理药箱。',
    'S/↓+U「震地规章」：跨步重锤近身击飞，并推出一道冲击波封锁地面/台面。',
    'S/↓+U「迎宾礼遇」：后撤半步补护盾，扇形撒出五枚错落高度的礼盒。',
    'S/↓+U「磁力弹弓」：把自己高速弹向前方，原处甩出回旋扳手回头夹击。',
    'S/↓+U「速写三叠」：前滑并刷新空冲，扇面甩出三层高度笔触封落点。',
    'S/↓+U「滑板飞跃」：踩滑板高高跃起冲上高台，向前下方砸出快速滑板。',
    'S/↓+U「高音绕梁」：大范围破防对空音浪轰飞头顶对手，并补一道声波弹。',
  ];
  SKILLS.forEach((s, i) => { s.third = SKILL_THIRD[i]; });

  const CHARS = [
    { code: 'INTJ', name: '建筑师', tagline: '把退路也算进图纸里。' },
    { code: 'INTP', name: '逻辑学家', tagline: '先问为什么，再决定出不出手。' },
    { code: 'ENTJ', name: '指挥官', tagline: '擂台中央，就是发号施令的位置。' },
    { code: 'ENTP', name: '辩论家', tagline: '你出招之前，我已经想好三种反驳。' },
    { code: 'INFJ', name: '提倡者', tagline: '看似温和，底线一步不让。' },
    { code: 'INFP', name: '调停者', tagline: '不争第一，但绝不先倒。' },
    { code: 'ENFJ', name: '主人公', tagline: '掌声响起之前，先把节奏握在手里。' },
    { code: 'ENFP', name: '竞选者', tagline: '哪里热闹，哪里就有我的变招。' },
    { code: 'ISTJ', name: '物流师', tagline: '每一步都按清单执行。' },
    { code: 'ISFJ', name: '守卫者', tagline: '想放倒我，先过这道防线。' },
    { code: 'ESTJ', name: '总经理', tagline: '规则之内，实力说话。' },
    { code: 'ESFJ', name: '执政官', tagline: '照顾全场之前，先站稳脚跟。' },
    { code: 'ISTP', name: '鉴赏家', tagline: '工具在手，角度刚好。' },
    { code: 'ISFP', name: '探险家', tagline: '跟着感觉走，顺便打一套连招。' },
    { code: 'ESTP', name: '企业家', tagline: '胜负就在这一下，别犹豫。' },
    { code: 'ESFP', name: '表演者', tagline: '观众还没看清，我已经绕到身后。' },
  ];

  // 素材原图里这些角色原生面向左侧；需要朝右时得水平翻转。
  // 原始 PNG（<img> 立绘）本身是否脸朝左：16 型经 8x 像素实测为 INTJ/INTP/ENTJ/ENTP/INFJ/ISTJ/ESTJ/ESFJ/ISTP 原生朝左；星座与宗罪底图均原生朝右。
  const NATIVE_LEFT = [true, true, true, true, true, false, false, false, true, false, true, true, true, false, false, false];

  // 十二星座与七宗罪底图全部原生朝右（索引 16..27 为星座、28..34 为七宗罪骨骼包）。
  while (NATIVE_LEFT.length < 35) NATIVE_LEFT.push(false);

  // 第 5 组「十二星座」用于局内/选人/结算取色（首页四张 MBTI 分组卡仍只取前 4 项）。
  GROUPS.push({
    name: '十二星座', code: 'ZODIAC', full: '十二星座 · 黄道星宫',
    color: '#6b4a7a', soft: '#e7daf2', ink: '#fbf3df', skill: '星象专属', short: '四象星宫',
    rep: 16, blurb: '白羊到双鱼十二星宫齐聚。', desc: '黄道十二星座各自拥有独立普攻链、主技、双方向分支技与奥义。',
  });
  function groupIndexForType(type) {
    const t = Number(type) || 0;
    if (t >= 16 && t < 28) return 4;
    if (t >= 0 && t < 16) return Math.floor(t / 4);
    return 0;
  }

  CHARS.push(
    { code: 'ARIES', name: '白羊座', tagline: '先撞碎障碍，再谈下一个路口。' },
    { code: 'TAURUS', name: '金牛座', tagline: '站稳这一寸土，谁都不让。' },
    { code: 'GEMINI', name: '双子座', tagline: '你看见的是哪一个我？' },
    { code: 'CANCER', name: '巨蟹座', tagline: '壳里很软，钳子很硬。' },
    { code: 'LEO', name: '狮子座', tagline: '聚光灯照到的地方就是我的王座。' },
    { code: 'VIRGO', name: '处女座', tagline: '连一片叶子的落点都要算准。' },
    { code: 'LIBRA', name: '天秤座', tagline: '砝码落下之前，胜负已经称过。' },
    { code: 'SCORPIO', name: '天蝎座', tagline: '尾巴藏着的针从不落空。' },
    { code: 'SAGITTARIUS', name: '射手座', tagline: '拉开弓弦，远处就是靶心。' },
    { code: 'CAPRICORN', name: '摩羯座', tagline: '山海再大，也一步一步攀上去。' },
    { code: 'AQUARIUS', name: '水瓶座', tagline: '把整条星河倒下来给你看。' },
    { code: 'PISCES', name: '双鱼座', tagline: '两条鱼游向同一个梦里。' },
  );

  SKILLS.push(
    { name: '烈焰冲槌', ult: '日冕大撞击', short: '火槌冲波+熔岩阵', branch: '熔岩怒火：W/↑+U 燃起火盾爆炎震开近身对手，附霸体。', third: 'S/↓+U「羊跃碎地」：抛射火焰陨锤砸地成熔火区，远距逼走位。', desc: 'U 烈焰冲槌：放出穿透两次的烈焰冲槌波并带起手爆炎。I 日冕大撞击：巨型羊角冲顶贯穿波接多座熔岩法阵，短暂无敌。' },
    { name: '蛮牛冲顶', ult: '巨神践踏', short: '金角重波+震地', branch: '铜墙铁壁：W/↑+U 展开厚岩盾并震地，长时间护身。', third: 'S/↓+U「踏地崩岩」：原地重踏震飞近身对手并推出两道岩刺波。', desc: 'U 蛮牛冲顶：放出厚重金角冲击波，击退扎实。I 巨神践踏：大范围震地浮空并连刺三柱金角巨岩，封死地面。' },
    { name: '双生星弹', ult: '双生审判', short: '双星弹+镜像后撤', branch: '镜像戏法：W/↑+U 无敌后撤步脱离贴身，反手射出双星弹。', third: 'S/↓+U「双子戏法盒」：连抛两只星辉礼盒，抛物落地大范围爆开。', desc: 'U 双生星弹：青金两枚星弹交错齐射。I 双生审判：在对手两侧同时展开对称星辉审判阵并射出贯穿星束。' },
    { name: '蟹泡连射', ult: '怒潮吞没', short: '高压水泡+硬甲', branch: '蟹壳硬甲：W/↑+U 缩入硬甲护盾带无敌并弹开近身对手。', third: 'S/↓+U「巨螯夹浪」：前方巨螯重夹浮空对手并推出水泡冲击波。', desc: 'U 蟹泡连射：连射两颗高压水泡弹。I 怒潮吞没：披上护壳并高抛三颗巨型潮汐巨泡轰炸，落点炸起潮汐法阵。' },
    { name: '狮吼烈阳弹', ult: '日冕审判', short: '烈阳火球+威压', branch: '百兽威压：W/↑+U 狮吼震退周身对手并获得长霸体。', third: 'S/↓+U「狮王扑击」：向前腾跃扑击并甩出金色利爪冲击波。', desc: 'U 狮吼烈阳弹：打出带日冕火环的烈阳弹。I 日冕审判：巨型烈阳陨石高抛落地大爆炸并接三道烈焰光柱。' },
    { name: '麦芒飞叶', ult: '星穗丰收', short: '飞叶扇+治愈花田', branch: '丰收祈愿：W/↑+U 回复生命、补盾并撒出治愈花瓣波。', third: 'S/↓+U「荆棘花环」：环形花藤震飞近身对手并高抛三颗花苞轰炸。', desc: 'U 麦芒飞叶：扇射五片金边麦叶飞刃。I 星穗丰收：回复生命并在前方铺开四座麦穗圣域法阵持续生长绞杀。' },
    { name: '天秤圣剑气', ult: '命运衡量', short: '圣剑气+双盘衡击', branch: '公正圣盾：W/↑+U 展开圣盾并放出环形圣刃震波护身。', third: 'S/↓+U「双盘衡击」：一高一低两道交错剑气同时射出封锁跳与走。', desc: 'U 天秤圣剑气：挥出高穿透圣剑气斩。I 命运衡量：在对手脚下降下大天秤预警法阵裁决，并接高低双剑气。' },
    { name: '毒尾针', ult: '万毒穿心', short: '极速毒针+毒雾阵', branch: '蝎影突：W/↑+U 短无敌向前瞬身突刺并接尾钩重击。', third: 'S/↓+U「毒雾禁区」：前方连铺两片持续毒雾法阵长时间封走位。', desc: 'U 毒尾针：射出极速蝎尾毒针，出手干脆。I 万毒穿心：巨型蝎尾毒钩当头重砸并连爆三片蝎毒雾阵。' },
    { name: '贯日一箭', ult: '人马星矢', short: '穿透利箭+风筝', branch: '后跃流星：W/↑+U 向后腾跃拉开距离同时扇射三支流星箭。', third: 'S/↓+U「爆裂火箭」：高抛爆裂巨箭大范围轰炸，再补一支直射快箭。', desc: 'U 贯日一箭：射出穿透两次的贯日星矢。I 人马星矢：五片流星箭雨覆盖前方战场，再接三支平行贯穿星矢。' },
    { name: '海礁三叉浪', ult: '海皇三叉', short: '深海巨浪+岩甲', branch: '山海守护甲：W/↑+U 披上深海岩甲厚盾并获得 1.4s 长霸体。', third: 'S/↓+U「山羊跃涧」：向前上方腾跃并劈下下坠三叉戟重击。', desc: 'U 海礁三叉浪：推出贴地深海三叉巨浪。I 海皇三叉：披甲护身重击近敌，并掀起三座深海三叉巨浪柱。' },
    { name: '星河水瓶流', ult: '银河倒灌', short: '抛潮水球+冻浪', branch: '甘露润泽：W/↑+U 回血并覆水膜护盾，推涌震开周身对手。', third: 'S/↓+U「冰潮涌动」：贴地连推两道冻浪巨浪把对手高高挑起。', desc: 'U 星河水瓶流：抛出三颗抛物线星河水瓶。I 银河倒灌：降下四道天河瀑布法阵并扇射五颗水球星弹。' },
    { name: '双生灵鱼', ult: '沧海双生', short: '游动灵鱼+水遁', branch: '水遁鱼跃：W/↑+U 无敌水遁前突并在身后留下尾流泡环。', third: 'S/↓+U「泡沫梦境」：吐出大型慢速漂浮梦泡，触碰绽放大型泡沫海。', desc: 'U 双生灵鱼：放出一粉一青两条正弦游走的灵鱼。I 沧海双生：两条巨型星河长鱼交错游掠全场并铺下泡沫海法阵。' },
  );

  // 十二星座专属战斗配色（主色、亮部、内光、拖尾），全部硬边平涂、零渐变。
  TYPE_FX.push(
    { main: '#d9482b', hi: '#ffd27a', glow: '#f48a4b', trail: '#a9321c' }, // 白羊 赤焰
    { main: '#b8863b', hi: '#f7dd8a', glow: '#d9b35e', trail: '#7d5c28' }, // 金牛 金铜厚土
    { main: '#2f9aa8', hi: '#f6dc72', glow: '#8de0e4', trail: '#21727c' }, // 双子 青金双星
    { main: '#3c76a8', hi: '#bce8f7', glow: '#7db4dc', trail: '#274f78' }, // 巨蟹 深海蓝壳
    { main: '#e08b1d', hi: '#fff0a6', glow: '#f5bd45', trail: '#a85d12' }, // 狮子 日冕金
    { main: '#6e9e46', hi: '#f3e08a', glow: '#a8cb6e', trail: '#4b7430' }, // 处女 麦穗青金
    { main: '#6d62b5', hi: '#f5f1ff', glow: '#b4a8ea', trail: '#4a4082' }, // 天秤 银紫圣裁
    { main: '#8a2f62', hi: '#c8f25e', glow: '#c05c92', trail: '#57183c' }, // 天蝎 蝎毒梅紫+酸绿
    { main: '#2c8f7c', hi: '#ffd76e', glow: '#7ad0b8', trail: '#1d6155' }, // 射手 松石青+金羽
    { main: '#335f75', hi: '#c2ecdc', glow: '#6ba8a6', trail: '#1f3f50' }, // 摩羯 深海青玉
    { main: '#2b96d6', hi: '#d2f7ff', glow: '#7ad2f5', trail: '#1b6599' }, // 水瓶 天河蓝
    { main: '#d56a9e', hi: '#b5f4ec', glow: '#f2a7cb', trail: '#9c4373' }, // 双鱼 珊瑚粉+薄荷青
  );

  // ================= 第四分支技(L+U) / 半气超杀(W+I) / 极意奥义(S+I) 数据（共 84 新招） =================
  // 四技独立冷却 2.3~2.8s 不耗气；W+I 半气超杀耗 50 气（觉醒 40 气）余气保留可继续替身；S+I 极意满 100 气清空并带长起手无敌。
  const SKILL_FOURTH = [
    'L+U（P2 3+4）「棱镜折射闪」：前突冲撞并扇射三枚菱形晶刺（平/上/下三线封位）。', 'L+U（P2 3+4）「酸碱双瓶」：后跃小跳脱身，低平绿瓶与高抛紫瓶交错抛投并范围爆炸。', 'L+U（P2 3+4）「铁骑冲锋」：本体破防重冲撞飞对手，再甩出一面令旗枪标冲击波。', 'L+U（P2 3+4）「偷梁换柱」：低击退前刺方便接招，身后留下漂浮引号诡雷游弋并范围炸开。',
    'L+U（P2 3+4）「灯影穿尘」：短暂无敌穿身突进，沿途留下两盏正弦漂浮心灯拦截追击。', 'L+U（P2 3+4）「落英突袭」：轻跃前扑并在前方扇面撒出五片旋转花瓣刃散落封路。', 'L+U（P2 3+4）「领袖冲阵」：跃起冲阵以身体挑空起手，向上斜挑三道金色上扬声波弧接空中连段。', 'L+U（P2 3+4）「纸飞机突袭」：跃起冲刺同时放出三架折纸飞机（平直/上仰/下俯三条航线）。',
    'L+U（P2 3+4）「卡尺突检」：本体破防突检冲顶，甩出回旋游标卡尺往返飞斩（最多命中 2 次）。', 'L+U（P2 3+4）「急救飞扑」：带护盾与短暂无敌飞扑，菱形散出四枚急救十字镖护身开路。', 'L+U（P2 3+4）「铁砧冲压」：本体破防冲压重撞，同时贴地滚出两柄铁砧重锤封地面。', 'L+U（P2 3+4）「礼花滑步」：滑步向四周撒出八枚彩带礼花星点，并前推一枚蝴蝶结礼盒弹。',
    'L+U（P2 3+4）「冷钢突切」：带短无敌破防滑步突切，向前平甩与斜上抛出两枚冷钢薄刃。', 'L+U（P2 3+4）「泼墨冲刺」：前冲甩出画笔回旋镖往返夹击，并在身后泼出持续冒彩泡的颜料滩法阵。', 'L+U（P2 3+4）「尾鳍漂移」：带短无敌破防漂移冲撞，甩尾踢出一枚重力下坠的火焰滑板弹。', 'L+U（P2 3+4）「即兴滑步」：后撤滑步拉开距离，同时向正前方送出穿透两段的复古金色麦克光束。',
    'L+U（P2 3+4）「赤角破军」：本体破防猛冲顶，并向前轰出火焰羊角冲顶尖浪（击退凶猛）。', 'L+U（P2 3+4）「岩角掘进」：驱动两块金脉多边形山岩贴地翻滚前碾，配合本体冲撞压制走位。', 'L+U（P2 3+4）「双生残影」：正射金色星镖的同时，一枚镜像青星从对手侧后方折返包抄夹击。', 'L+U（P2 3+4）「横蟹突袭」：双钳剪出交叉双弯月水刃，原地留一枚上浮水泡护背（触碰炸开）。',
    'L+U（P2 3+4）「狮王裂空爪」：突进挥出三道细窄金红狮爪抓痕冲击波，三高度同时压线。', 'L+U（P2 3+4）「圣穗羽矢」：后跃小跳拉开身位，撒出五片扇形白羽金边圣羽覆盖前方空域。', 'L+U（P2 3+4）「正义裁决斩」：本体破防裁决斩并补一层短护盾，刺出穿透两次的十字圣剑破防剑气。', 'L+U（P2 3+4）「冥蝎尾刺」：带短无敌低击退近身压制起手，甩出分节蝎尾毒钩直刺（命中两段）。',
    'L+U（P2 3+4）「踏星连珠」：腾空小跳拉开高度差，向下前方平行连射三支金红强矢。', 'L+U（P2 3+4）「山羊登岩」：高高跃起登岩，向前下方斜劈一支重力加速下扎的深海三叉戟。', 'L+U（P2 3+4）「星瓶倾泻」：后跃小跳拉开距离，向地面倾倒三道层层递进的星河瀑布浪。', 'L+U（P2 3+4）「双鱼跃渊」：短暂无敌穿身突进，放出一青一粉首尾两尾灵鱼反向交错游弋。',
  ];
  const SKILL_ULT2 = [
    '几何裁决阵', '剧烈中和', '军令如山', '灵魂拷问',
    '明灯普照', '蝴蝶风暴', '共鸣圣裁', '缤纷气球潮',
    '逐项销号', '温茶疗盾', '一票否决', '盛大欢迎礼',
    '六角风暴', '向日葵绽放', 'U池腾跃', '高音咏叹调',
    '火星陨角', '黄金开垦', '双面戏法', '月潮回响',
    '王者日轮', '圣洁洗礼', '等价交换', '剧毒蚀骨针雨',
    '破晓黄金弓', '深海漩涡戟', '极星冰晶瓶', '月光泡影',
  ];
  const SKILL_ULT2_DESC = [
    '前方棱镜矩阵拔地而起（预警后多段绞杀），再接两道破防棱镜光束。', '推出高压试剂穿透浪（两段），并在对手脚下生成沸腾试剂池法阵持续腐蚀。', '高抛巨型军令旗砸向对手区域大爆炸，并展开战旗冲击法阵压制走位。', '三枚大引号回旋镖扇面飞旋往返（各两段），配合近中距扩音破防音浪。',
    '环形圣光震开近身对手并补护盾，同时四盏天灯高抛洒落对手周围轰炸。', '六只振翅灵蝶三色交错上下飞舞拦截（自疗小护盾），封锁空中与中路。', '前方展开十字圣光法阵，齐射三枚扇形圣辉十字星，并自疗补盾。', '放飞七只带正浮力的彩色气球向上升腾飘移，触碰或超时范围爆开。',
    '五枚钢印方章依次纵队飞出形成时间差连打，并获短霸体。', '近身震开并推出三道热茶暖浪，治疗自身 12 点并套厚盾（防守反击型）。', '一记巨型像素铁拳直线破防轰出（命中两段）并带近身震退，获短霸体。', '三枚大礼盒高抛落在对手周围、三枚快礼盒平直快射交错夹击，自疗回盾。',
    '三枚大号六角冷钢星刃扇面回旋切割（各两段），附带短霸体。', '推出巨型向日葵花盘飞轮慢速大回旋（最多三段往返），自疗并补护盾。', '自身跃起并获得短无敌，向周身环形甩出八枚滑板轮并补一道破防滑板冲击波。', '三道向外扩张的金色声波圆环向前推进（各两段穿透），并治疗自身。',
    '巨型羊角熔岩陨石砸向对手位置大范围爆炎，同时连射两支破防火焰矛叉。', '五座金脉岩刺从近到远阶梯刺出（全部破防浮空），并获 0.5s 霸体。', '一金一青两枚双生星弹正弦反相缠绕飞行（DNA 星轨），各穿透两段。', '推出银蓝弯月抱珠慢速宽幅光轮（穿透三次），并获得蟹壳厚盾回血。',
    '12 芒燃烧太阳圆盘飞轮慢速大回旋（最多命中三段），并获短霸体。', '圣辉净化自疗厚盾，在对手脚下展开黄金麦穗圣典法阵并扇射七片金边圣羽。', '掷出大天平回旋镖（横梁双盘随飞行摆动，往返命中），自疗回盾。', '扇面 14 枚碧毒蝎针齐射封空，并在自己脚下铺出护位毒雾法阵。',
    '射出贯穿战场的超巨型黄金落日神箭（破防穿透三次，极速飞行），起手短暂无敌。', '放出深海三叉戟正弦穿刺（两段），并在对手脚下唤起深海漩涡法阵，附海潮护盾回血。', '冰晶星瓶慢速漂移穿透三次，外围四颗小冰星正弦伴生环绕扩大打击面。', '七颗梦幻彩泡正弦漂浮飘向对手，触碰或超时绽放泡沫爆炸，附小护盾。',
  ];
  const SKILL_ULT3 = [
    '神谕蓝图·终焉矩阵', '链式反应风暴', '万马千军·决战号令', '终极悖论',
    '万家灯火·彼岸长明', '永恒春日·万花圣域', '理想国降临·万众一心', '彩虹嘉年华·奇想环游',
    '绝对流程·全库封存', '仁心壁垒·生命涌泉', '铁腕统治·终极裁决', '皇家盛宴·万礼归心',
    '精密分解·万刃工坊', '大师真迹·向日葵原野', '街头传奇·终极特技秀', '巨星演唱会·安可永不停歇',
    '白羊圣域·黄道第一击', '金牛神座·大地沉眠', '双子座·双星神谕', '巨蟹宫·满月大潮汐',
    '狮子宫·日神王座降临', '处女宫·雅典娜星穗圣典', '天秤宫·最终审判天平', '天蝎宫·冥府剧毒之心',
    '射手宫·人马座流星雨', '摩羯宫·山海镇狱', '水瓶宫·银河潮汐永劫', '双鱼宫·沧海永恒之梦',
  ];
  const SKILL_ULT3_DESC = [
    '五座棱镜矩阵巨柱交错压阵，五道破防棱镜长城多段横扫封锁整条战线。', '八只巨型试剂瓶倾泻轰炸对手周围，接两座链式反应大釜法阵引爆终段。', '四层铁骑军令洪流破防推进，双决战令旗法阵封退路，自身大幅回盾霸体。', '四座言灵声波塔封锁脚下，左右两侧对向交错贯穿的引号巨矛交叉火力。',
    '巨额治疗护体，前方六座心灯圣坛光柱连降，并放出一盏巨型引路圣灯缓漂净化。', '五座花田圣域巨花绽放（各两段），叠加十四朵高空花瓣斜雨形成立体花狱。', '七道圣光审判柱在对手区域连降，再接巨型绿金圣光洪流贯穿，自疗厚盾拉满。', '前后双向彩虹风车回旋夹击，高空十二只彩条热气球雨轰炸，附自疗护盾。',
    '四座钢印巨玺依次砸阵法阵，上中下三道巨型标尺光闸破防横扫。', '超大额回血与超长厚盾，四座守护十字光塔护场并降下十瓶药剂轰炸对手。', '五座巨锤铁砧天降法阵重砸，四道赤红重拳冲击波破防连轰，自身补盾霸体。', '五座三层皇家礼盒塔法阵绽放，十四只丝带礼盒天降盛宴轰炸，自疗厚盾。',
    '四座锻刃铁砧巨阵拔地裁决，八枚交错冷钢薄刃穿空补刀，附短盾。', '五座向日葵花柱法阵盛开原野，十二团巨幅颜料倾盆泼墨覆盖对手区域。', '滑板极速狂飙前冲（带无敌护盾），六连街头火焰涂鸦阵压路加十枚滑板喷漆轰炸。', '五座巨型音响塔舞台法阵持续音浪轰击，十四枚金音符雨飘落全场，自疗厚盾。',
    '七道白羊圣火图腾柱在对手区域燃起（各两段），巨型圣羊冲顶火潮穿透四次。', '两座超宽大地圣坛神牛柱（各三段）加上八颗金纹陨石天降，自疗厚盾震地。', '六座金青交错双星法阵铺开，一金一青两颗巨型星核从左右对向对冲穿透三次。', '五道带白浪顶的层叠海啸浪墙推进，三座满月潮汐漩涡柱在对手周围卷起。',
    '三座烈焰日神王座法阵（各三段）困敌，超巨型太阳星核砸落绽放漫天日珥。', '六座雅典娜圣书圣典光柱升起，十六道白圣羽斜雨覆盖空域，自疗无敌加身。', '三座圣剑天平插地巨阵裁决，上中下三层双向圣剑气从两侧对向交错封场。', '三条巨型盘旋蝎尾毒钩柱法阵（各三段），高空抛落剧毒之心大范围溅射毒潮。',
    '十四支高空斜坠火焰流星箭砸遍对手区域，再接三座星落余烬法阵持续灼烧。', '四座深海巨礁三叉戟山柱封场，三柄巨型海皇三叉戟从苍穹斜贯而下（高伤重劈）。', '六座螺旋银河光柱法阵交织成河，三颗螺旋星系核缓推穿透四次横扫战场。', '五座泡沫海法阵上双鱼盘旋跃海，十颗巨型梦幻光泡正弦漂浮包围爆破，自疗厚盾。',
  ];
  SKILL_FOURTH.forEach((txt, i) => {
    if (!SKILLS[i]) return;
    SKILLS[i].fourth = txt;
    SKILLS[i].ult2 = SKILL_ULT2[i];
    SKILLS[i].ult2Desc = SKILL_ULT2_DESC[i];
    SKILLS[i].ult3 = SKILL_ULT3[i];
    SKILLS[i].ult3Desc = SKILL_ULT3_DESC[i];
  });

  // 七宗罪召唤援助（BVN 式冷却制召唤援助，灵体不吃伤害、全部可格挡或走位反制）。
  const SINS = [
    { code: 'PRIDE', name: '傲慢', cd: 12, color: '#8a5cf6', hi: '#e4d4ff', short: '天罚巨剑', desc: '在对手头顶锁定圣剑法阵（0.55s 预警），随后降下王权巨剑轰击。高跳或走出圈即可躲开。' },
    { code: 'ENVY', name: '嫉妒', cd: 9.5, color: '#34b88a', hi: '#baf5d9', short: '背刺蛇镖', desc: '瞬移到对手背后悬浮抬手，朝对手方向扇射 5 枚蛇镖。蛇镖可普通格挡、不可精准弹反。' },
    { code: 'WRATH', name: '暴怒', cd: 10.5, color: '#d94b2b', hi: '#ffd09e', short: '狂怒冲阵', desc: '咆哮蓄势 0.3s 后向前狂暴冲撞，撞飞路径敌人（可格挡）并能撞碎场景掩体。' },
    { code: 'SLOTH', name: '懒惰', cd: 12, color: '#6d88d8', hi: '#d7e2ff', short: '怠惰梦雾', desc: '在前方撑起 3.6s 怠惰梦雾：零伤害不推人，圈内敌人持续减速。用来压走位与抢台极稳。' },
    { code: 'GREED', name: '贪婪', cd: 13, color: '#d8a828', hi: '#fff0a8', short: '点金赌局', desc: '向上抛出 6 枚能量金币落在地面/跳台上，双方触碰拾取各得固定 +12 能量（吃不吃得到各凭本事）。' },
    { code: 'GLUTTONY', name: '暴食', cd: 11.5, color: '#8f6a38', hi: '#f2d49e', short: '吞噬漩涡', desc: '张嘴产生 1.15s 引力漩涡缓缓拉近对手，随后扇吐 3 团下坠腐食弹。跳跃拉开高差可挣脱引力。' },
    { code: 'LUST', name: '色欲', cd: 10, color: '#d85a8c', hi: '#ffd0e3', short: '魅惑心矢', desc: '扇形射出 3 支心矢：真实命中后减速 1.5s 并短暂禁止瞬步/幽步（仍可跑跳、格挡与替身）。' },
  ];
  const SIN_SRC = new Array(7).fill('');

  const STAT_DEFS = [
    { key: 0, label: '速度' },
    { key: 1, label: '体重' },
    { key: 2, label: '攻击' },
    { key: 3, label: '技能' },
  ];

  const PHASE = { COUNTDOWN: 0, PLAYING: 1, ROUND_OVER: 2, MATCH_OVER: 3 };
  const ACT = { FREE: 0, ATTACK: 1, SKILL: 2, DASH: 3, SKILL_DASH: 4, UKEMI: 5, YOUBU: 6 };
  const EV = {
    ATK0: 1 << 0, ATK1: 1 << 1, HIT0: 1 << 2, HIT1: 1 << 3,
    SKILL0: 1 << 4, SKILL1: 1 << 5, DASH0: 1 << 6, DASH1: 1 << 7,
    ULT0: 1 << 8, ULT1: 1 << 9, GUARD0: 1 << 10, GUARD1: 1 << 11,
    JUMP0: 1 << 12, JUMP1: 1 << 13, LAND0: 1 << 14, LAND1: 1 << 15,
    READY0: 1 << 16, READY1: 1 << 17, PROJ0: 1 << 18, PROJ1: 1 << 19,
    DODGE: 1 << 20, SHIELD: 1 << 21, GO: 1 << 22, KO: 1 << 23,
    ROUND_END: 1 << 24, MATCH_END: 1 << 25,
    UKEMI0: 1 << 26, UKEMI1: 1 << 27, SUB0: 1 << 28, SUB1: 1 << 29,
    PARRY0: 1 << 30, PARRY1: 1 << 31,
  };
  // 与 src/lib.rs 的 get_player 字段表一一对应。
  const P = {
    X: 0, Y: 1, VX: 2, VY: 3, FACING: 4, HP: 5, ENERGY: 6, HITSTUN: 7,
    ACTION: 8, ACTION_T: 9, ACTION_DUR: 10, ATK_STAGE: 11, HIT_FLASH: 12,
    SKILL_FLASH: 13, SHIELD: 14, ANCHOR: 15, DASH_T: 16, SKILL_CD: 17,
    SKILL_CD_MAX: 18, INVULN: 19, GUARD: 20, JUMPS: 21, DASH_CD: 22,
    COMBO: 23, GUARD_FLASH: 24, ULT_FLASH: 25, SWING_FLASH: 26,
    ACTION_FIRED: 27, SKILL_ULT: 28, AIR_DASH_USED: 29, PARRY_FLASH: 30, GUARD_AGE: 31,
    AWAKENED: 32, AWAKEN_FLASH: 33, BOUNCE_FLASH: 34, SKILL_VARIANT: 35,
    ON_GROUND: 36, SUPPORT_Y: 37, DROP_T: 38,
    STAMINA: 39, BRANCH_CD1: 40, BRANCH_CD2: 41, STEP_FLASH: 42, GBREAK_FLASH: 43,
    HIT_ACTIVE: 44, LINGBI_FLASH: 45, BRANCH_CD3: 52, SKILL_AIR: 53,
  };
  const STAGE_HALF = 1320;
  const BG_TOP = 300;
  // 五个擂台与机关布局（与 src/lib.rs 的 STAGE_* 常量保持一致）。
  const STAGE_DEFS = [
    { name: '人格大厅', tag: '长卷轴 · 高台博弈', hint: '2640 长卷轴大厅配六座穿身跳台，无地面机关，拼立回与抢台。' },
    { name: '铜梁工坊', tag: '传送带 + 弹簧 + 跳台', hint: '中央传送带向右推，四座弹簧板送你上高台；按 S+K 可下穿跳台。' },
    { name: '云上回廊', tag: '掩体 + 弹簧 + 多层跳台', hint: '中距掩体挡弹挡人，外侧弹簧送你上云桥；S+K 下穿跳台偷后。' },
    { name: '雷暴高塔', tag: '落雷 + 掩体 + 跳台', hint: '五处落雷轮换劈地面，高台可避雷但要防对手压落点；两侧掩体可碎。' },
    { name: '余烬剧场', tag: '反向传送带 + 落雷 + 跳台', hint: '中央传送带往左卷，四角落雷逼走位；利用两侧跳台错位进攻。' },
  ];
  const HAZARDS = {
    covers: [[], [], [-630, 630], [-600, 600], []],
    coverHp: [0, 0, 24, 30, 0],
    springs: [[], [-1050, -560, 560, 1050], [-1180, -580, 580, 1180], [], []],
    conveyor: [null, { x: 0, half: 220, dir: 1 }, null, null, { x: 0, half: 240, dir: -1 }],
    lightning: [[], [], [], [-1020, -510, 0, 510, 1020], [-1100, -360, 360, 1100]],
  };
  // 按真实帧时长推进物理（单步上限 1/45s，最多拆 4 步），跑在 120/144/165Hz 屏上不再被锁成 60Hz 一卡一卡。
  const MAX_STEP = 1 / 45;
  const STORE_KEY = 'mbti-arena-pixel-v1';
  // 舞台对齐《死神VS火影》HD 规格：960×540 画布，地面在 450，左右墙各距边缘 60。
  const STAGE_W = 960, STAGE_H = 540, GROUND_Y = 450, STAGE_CX = 480;
  const SPRITE_SIZE = 112, SPRITE_TOP = -103;
  // 键位对齐《死神VS火影》：P1 = WASD + J/K/L/U/I/O，P2 = 方向键 + 1/2/3/4/5/6（主键盘与小键盘均可）。
  // K/2 为跳跃，W/↑ 与 S/↓ 作为组合方向键：W+J 上挑、S+J 扫堂、空中 S+J 下劈。
  const BATTLE_KEYS = new Set([
    'KeyW', 'KeyA', 'KeyS', 'KeyD', 'KeyJ', 'KeyK', 'KeyL', 'KeyU', 'KeyI', 'KeyO',
    'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight',
    'Digit1', 'Digit2', 'Digit3', 'Digit4', 'Digit5', 'Digit6',
    'Numpad1', 'Numpad2', 'Numpad3', 'Numpad4', 'Numpad5', 'Numpad6',
    'KeyE', 'KeyH', 'Digit7', 'Numpad7', 'Digit9', 'Numpad9',
  ]);

  const COLORS = {
    outline: '#120d0a', paper: '#fff3d4', cream: '#fffbeb', parch: '#f2d49a',
    parchSh: '#e4ba74', parchDk: '#c8964a', brass: '#f2a91a', brassHi: '#ffd764',
    brassDeep: '#9a6a1c', red: '#f24a2c', redDark: '#b62718', redHi: '#ff8460',
    copper: '#ab4526', copperLight: '#d96c38', slate: '#3a3268', slateHi: '#7d74c8',
    slateDk: '#191430', steel: '#9aa5b4', p2: '#148ceb', p2Soft: '#b6e2ff',
  };

  // ---------- DOM 与存储 ----------
  const $ = (id) => document.getElementById(id);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const pad2 = (n) => String(n).padStart(2, '0');
  const formatTime = (sec) => {
    const s = Math.max(0, Math.floor(sec));
    return pad2(Math.floor(s / 60)) + ':' + pad2(s % 60);
  };
  const setText = (el, text) => {
    if (el && el.textContent !== String(text)) el.textContent = String(text);
  };

  function defaultStore() {
    return { muted: false, plays: 0, wins: {}, lastPicks: [0, 7], lastMode: '2p', stage: 0, assists: [0, 2], death: { on: false, hp: 200, rounds: 5 } };
  }
  let store = defaultStore();
  function loadStore() {
    try {
      const raw = JSON.parse(localStorage.getItem(STORE_KEY) || 'null');
      const base = defaultStore();
      if (raw && typeof raw === 'object') {
        store = Object.assign(base, raw);
        store.wins = (raw.wins && typeof raw.wins === 'object') ? raw.wins : {};
        store.plays = Number.isFinite(raw.plays) ? raw.plays : 0;
        store.muted = !!raw.muted;
        store.lastMode = raw.lastMode === 'ai' ? 'ai' : '2p';
        store.lastPicks = sanitizePicks(raw.lastPicks);
        store.stage = Number.isInteger(raw.stage) && raw.stage >= 0 && raw.stage < STAGE_DEFS.length ? raw.stage : 0;
      }
    } catch (_) {
      store = defaultStore();
    }
    store.assists = (Array.isArray(store.assists) && Number.isInteger(store.assists[0]) && Number.isInteger(store.assists[1])
      && store.assists[0] >= 0 && store.assists[0] < 7 && store.assists[1] >= 0 && store.assists[1] < 7)
      ? [store.assists[0], store.assists[1]] : [0, 2];
    store.death = normalizeDeathCfg(store.death);
  }
  function saveStore() {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(store)); } catch (_) { /* 本地存储不可用时仅保留本局状态 */ }
  }
  function validType(v) { return Number.isInteger(v) && v >= 0 && v < 28; }
  function sanitizePicks(src) {
    let a = Array.isArray(src) && validType(src[0]) ? src[0] : 0;
    let b = Array.isArray(src) && validType(src[1]) ? src[1] : 7;
    if (a === b) b = (a + 7) % 28;
    return [a, b];
  }

  // ---------- 死斗模式规则：自定义血上限 + 结束轮次（无时限，只以 KO 分胜负） ----------
  const DEATH_HP_STEPS = [25, 50, 75, 100, 125, 150, 175, 200, 225, 250, 275, 300, 325, 350, 375, 400, 425, 450, 475, 500];
  const DEATH_ROUND_STEPS = [1, 3, 5, 7, 9];
  const ROUND_NAMES = { 1: '一局定胜负', 3: '三局两胜', 5: '五局三胜', 7: '七局四胜', 9: '九局五胜' };

  function normalizeDeathCfg(src) {
    const d = src && typeof src === 'object' ? src : {};
    const hpN = Number(d.hp);
    const rdN = Number(d.rounds);
    return {
      on: !!d.on,
      hp: DEATH_HP_STEPS.includes(hpN) ? hpN : 200,
      rounds: DEATH_ROUND_STEPS.includes(rdN) ? rdN : 5,
    };
  }
  // 把选人页配置折算成引擎规则：标准=100 血/60 秒/三局两胜；死斗=自定义血上限/无时限/先胜 (局数+1)/2 局。
  function activeRules(cfg) {
    const d = normalizeDeathCfg(cfg || store.death);
    if (!d.on) return { death: false, maxHp: 100, rounds: 3, winScore: 2, seconds: 60 };
    return { death: true, maxHp: d.hp, rounds: d.rounds, winScore: (d.rounds + 1) >> 1, seconds: 0 };
  }
  function normalizeMatchRules(src) {
    const r = src && typeof src === 'object' ? src : {};
    const death = !!r.death;
    const roundN = Number(r.rounds);
    const hpN = Number(r.maxHp);
    const rounds = death ? (DEATH_ROUND_STEPS.includes(roundN) ? roundN : 5) : 3;
    const maxHp = death ? (DEATH_HP_STEPS.includes(hpN) ? hpN : 200) : 100;
    return { death, maxHp, rounds, winScore: (rounds + 1) >> 1, seconds: death ? 0 : 60 };
  }
  function roundLabel(round, stageIdx, rules) {
    const st = STAGE_DEFS[stageIdx] ? STAGE_DEFS[stageIdx].name : '';
    return rules && rules.death ? `第 ${round} / ${rules.rounds} 回合 · ${st}` : `第 ${round} 回合 · ${st}`;
  }

  let liveTimer = 0;
  function announce(msg) {
    const el = $('live');
    if (!el) return;
    clearTimeout(liveTimer);
    liveTimer = setTimeout(() => { el.textContent = msg; }, 30);
  }

  const reduceMotion = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  // ---------- 触屏 / 手机识别 ----------
  const HOME_TIP_DESKTOP = '键位与《死神VS火影》一致：P1 用 WASD + J/K/L/U/I/O，P2 用方向键 + 1/2/3/4/5/6（数字键支持主键盘与小键盘）。每回合 100 血、60 秒，三局两胜。K/2 跳跃（可二段跳），W/↑ 与 S/↓ 为组合方向键：W+J / ↑+1 无视防御上挑，S+J / ↓+1 无视防御扫堂。地面 J/1 连按打出专属 3~5 段普攻链（近身高伤利刃重锤衔接激光/蝴蝶/试剂/长鞭，终结段远程法阵带预警可走位躲开）；空中 J/1 可两连斩，空中 S+J / ↓+1 为下劈俯冲，空中也能释放 U/I。每位角色均有多帧手绘骨骼烘焙像素动作（非整图旋转立绘）。U/4 主技能冷却统一 0.75 秒，W+U 第二技能与 S+U 第三技能拥有各自独立的冷却槽；I/5 在能量满 100 时释放奥义。必杀能量跨回合保留（新开一局或换擂台才清零），人类玩家攒气速度为电脑 2 倍。普攻命中确认后或空挥后摇中，可按 U/I 纽带取消接技能/奥义，或按 W+L 幽腾 / S+L 幽步 / ↑+3 幽步取消（W+L 幽腾需耗 32 耐力且带短暂无敌，普攻前摇不能幽步）；普攻命中后按 L 纽瞬、按 K 纽跃，奥义后段也能幽步脱身。耐力分管冲刺/幽步/格挡：格挡削耐力，耐力耗尽被破防进入 0.72 秒长硬直且暂时无法举盾；破防或倒地空中可按 L 受身脱身。防御 S/↓ 刚按 0.15 秒内挡下普攻触发「精准弹反」（电脑不会弹反）。O/6 一键两用：受击硬直（含顿帧）中耗 50 气「替身」绕背反打；平时能量 ≥40 且耐力 ≥25 时释放「灵压爆发」震开近身对手（不伤人但抢回节奏）。S/↓ 格挡、L/3 带无敌帧冲刺（耗 22 耐力）。场景为 2640 长卷轴（镜头平滑跟随），六座单向跳台可从下方穿过、S+K 下穿；L+J 冲斩突刺、空中 W+J 深弧上挑。血量低于 30% 或能量满 100 触发「人格觉醒」；掉血/挨打时记得幽步、替身或灵爆，别站着挨打！P 或 Esc 暂停。新增 12 名黄道星座可选角色（共 28 人，选人页可按「全部 / 16 人格 / 十二星座」筛选），以及七宗罪冷却制召唤援助：P1 按 E（或 H）、P2 按 7 或 9 召唤，选人页 Q 切换 P1 援助、7 切换对手援助；援助抬手 0.24s 可被打断，不耗能量。新增 84 个专属招式：L+U（P2 按住 3 再按 4）释放四技（独立冷却、不耗能量，按住冲刺跑图直接按 U 或普攻后纽带取消也能放，四技冷却后自动退回主 U）；W+I（P2 ↑+5）半气超杀耗 50 气（觉醒 40 气）且余气保留可替身，S+I（P2 ↓+5）满 100 气释放极意奥义带厚金边切入与长起手无敌；极意与超杀地面法阵有预警圈，高跳超过法阵高度或跑出圈即可规避！选人页新增「死斗模式」：可自定义血上限（25~500）与结束轮次（一局定胜负至九局五胜），开启后取消 60 秒时限、只以 KO 分胜负。';
  const HOME_TIP_TOUCH = '手机端已启用虚拟按键：左侧方向键（◀▶ 移动、▲ 上方向、▼ 防御/下方向），右侧 6 键为 攻（3~5 段专属普攻链）、跳（二段跳）、冲（冲刺/受身；▲/▼+冲＝幽腾/幽步滑步，耗 32 耐力带无敌）、技（U 主技能冷却 0.75s；按住 ▲/▼ 点技＝二技/三技，各自独立冷却）、奥（满 100 气放奥义；普攻后也可按 技/奥 纽带取消）、灵爆/替身（平时 40 气+25 耐力释放「灵压爆发」震开近身对手；受击硬直含顿帧中自动变「替身」，50 气立即绕背脱身！）。普攻命中或收招后点 技/奥/跳/冲 都能顺滑衔接（纽带、纽跃、纽瞬、幽步），别在原地挨打算了。每位角色均为多帧像素骨骼动作而非旋转立绘，刀光精简、判定与刀锋范围严格一致。必杀能量跨回合保留，人类攒气速度为电脑 2 倍；格挡耗耐力，耐力清空会「破防」长硬直；命中对手也能回耐力。血量低于 30% 或能量满 100 触发「人格觉醒」；角色将身体变色、出招强化。对战页点「全屏」可横屏游玩；选人页可挑 5 个长卷轴跳台擂台（▲/跳上台，▼+跳 下穿跳台；冲+攻 放冲斩，空中 ▲+攻 放空中上挑）。双人同屏模式 P2 需外接键盘（方向键 + 1~6）。方向十字正中央的「援助」键用于召唤七宗罪援助（不耗能量、冷却就绪显示对应宗罪名），选好人选下方可点选七宗罪更换，也能选人筛选 12 星座角色。进阶组合技：按住「冲」点「技」＝四技（独立冷却、不耗气）；按住 ▲ 点「奥」＝半气超杀（50气，觉醒40气，余气可替身）；按住 ▼ 点「奥」＝满气极意奥义（100气全清、起手长无敌）。';

  function isTouchMode() {
    let coarse = false;
    try { coarse = !!(window.matchMedia && window.matchMedia('(pointer: coarse)').matches); } catch (_) { /* 旧浏览器无 matchMedia */ }
    const touchable = ('ontouchstart' in window) || (navigator.maxTouchPoints || 0) > 0;
    if (coarse) return true;
    if (window.innerWidth <= 760) return true;
    // 手机横屏时宽度可能超过 760，但高度很小且具备触屏能力。
    if (touchable && Math.min(window.innerWidth, window.innerHeight) <= 540) return true;
    return false;
  }

  function haptic(pattern) {
    if (!isTouchMode()) return;
    try { if (navigator.vibrate) navigator.vibrate(pattern); } catch (_) { /* 部分浏览器禁用震动 */ }
  }

  // ---------- 音效：Web Audio 合成 ----------
  const audio = (() => {
    let ctx = null;
    let master = null;
    const lastPlayed = {};
    function ensure() {
      if (ctx) {
        if (ctx.state === 'suspended') ctx.resume().catch(() => {});
        return true;
      }
      try {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return false;
        ctx = new AC();
        master = ctx.createGain();
        master.gain.value = store.muted ? 0 : 0.45;
        master.connect(ctx.destination);
        return true;
      } catch (_) { return false; }
    }
    function tone(freq, dur, type, vol, slideTo, delay) {
      const t0 = ctx.currentTime + (delay || 0);
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = type || 'square';
      osc.frequency.setValueAtTime(Math.max(20, freq), t0);
      if (slideTo) osc.frequency.linearRampToValueAtTime(Math.max(20, slideTo), t0 + dur);
      g.gain.setValueAtTime(Math.max(0.0001, vol || 0.12), t0);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      osc.connect(g); g.connect(master);
      osc.start(t0); osc.stop(t0 + dur + 0.02);
    }
    function noise(dur, vol, freq, delay) {
      const t0 = ctx.currentTime + (delay || 0);
      const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
      const buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
      const src = ctx.createBufferSource(); src.buffer = buf;
      const filter = ctx.createBiquadFilter(); filter.type = 'bandpass'; filter.frequency.value = freq || 800; filter.Q.value = 0.8;
      const g = ctx.createGain();
      g.gain.setValueAtTime(Math.max(0.0001, vol || 0.15), t0);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      src.connect(filter); filter.connect(g); g.connect(master);
      src.start(t0);
    }
    function play(name) {
      if (store.muted || !ensure()) return;
      const now = ctx.currentTime;
      if (lastPlayed[name] && now - lastPlayed[name] < 0.028) return;
      lastPlayed[name] = now;
      switch (name) {
        case 'click': tone(520, 0.045, 'square', 0.07, 620); break;
        case 'tick': tone(440, 0.07, 'square', 0.09); break;
        case 'go': tone(784, 0.12, 'square', 0.12, 1046); tone(1046, 0.14, 'square', 0.08, 1046, 0.06); break;
        case 'swing': noise(0.05, 0.09, 1500); tone(240, 0.05, 'square', 0.05, 180); break;
        case 'hit': noise(0.09, 0.28, 1100); noise(0.05, 0.16, 2600); tone(170, 0.11, 'square', 0.24, 66); tone(88, 0.14, 'sine', 0.22, 50); break;
        case 'heavy': noise(0.19, 0.36, 560); noise(0.06, 0.22, 2800); tone(128, 0.2, 'sawtooth', 0.24, 44); tone(68, 0.28, 'sine', 0.3, 34, 0.01); break;
        case 'guard': tone(880, 0.06, 'square', 0.1, 660); noise(0.05, 0.08, 2400); break;
        case 'jump': tone(300, 0.09, 'square', 0.06, 520); break;
        case 'land': noise(0.06, 0.07, 260); break;
        case 'dash': noise(0.11, 0.12, 1700); tone(220, 0.09, 'triangle', 0.08, 520); break;
        case 'youbu': noise(0.13, 0.1, 2600); tone(620, 0.11, 'triangle', 0.08, 1180); tone(980, 0.09, 'sine', 0.06, 1480, 0.03); break;
        case 'guardbreak': noise(0.22, 0.3, 780); tone(340, 0.2, 'sawtooth', 0.2, 95); tone(120, 0.26, 'square', 0.18, 48, 0.03); break;
        case 'lingbi': noise(0.26, 0.22, 620); tone(140, 0.3, 'sawtooth', 0.18, 420); tone(520, 0.24, 'triangle', 0.1, 960, 0.04); break;
        case 'dodge': noise(0.07, 0.07, 2100); tone(700, 0.06, 'triangle', 0.06, 1100); break;
        case 'ukemi': noise(0.06, 0.08, 1800); tone(480, 0.09, 'triangle', 0.09, 780); break;
        case 'sub': noise(0.14, 0.2, 520); tone(260, 0.1, 'square', 0.09, 720); tone(880, 0.12, 'triangle', 0.09, 1320, 0.06); break;
        case 'skill': tone(300, 0.18, 'sawtooth', 0.09, 760); noise(0.09, 0.09, 1500); break;
        case 'branch': tone(392, 0.07, 'square', 0.1, 523); tone(523, 0.15, 'square', 0.11, 784, 0.05); noise(0.11, 0.11, 1900); break;
        case 'projectile': tone(520, 0.1, 'square', 0.07, 900); break;
        case 'shield': tone(660, 0.1, 'square', 0.1, 880); tone(990, 0.16, 'triangle', 0.12, 990, 0.06); break;
        case 'ult': tone(220, 0.3, 'sawtooth', 0.11, 880); noise(0.24, 0.18, 900); tone(880, 0.26, 'square', 0.08, 1320, 0.1); break;
        case 'ready': tone(660, 0.08, 'square', 0.07); tone(880, 0.08, 'square', 0.07, 0, 0.07); tone(1180, 0.15, 'square', 0.08, 0, 0.14); break;
        case 'ko': noise(0.4, 0.32, 220); tone(90, 0.45, 'sawtooth', 0.2, 38); tone(520, 0.24, 'square', 0.08, 130, 0.05); break;
        case 'round': tone(392, 0.1, 'square', 0.09); tone(523, 0.1, 'square', 0.09, 0, 0.1); tone(659, 0.16, 'square', 0.09, 0, 0.2); break;
        case 'win': [523, 659, 784, 1046].forEach((f, i) => tone(f, i === 3 ? 0.3 : 0.12, 'square', 0.1, 0, i * 0.12)); break;
        case 'error': tone(180, 0.12, 'square', 0.09, 130); break;
        default: break;
      }
    }
    function setMuted(muted) {
      if (master) master.gain.value = muted ? 0 : 0.45;
    }
    function unlock() {
      if (!store.muted) ensure();
    }
    return { play, setMuted, unlock };
  })();

  function syncMuteUI() {
    document.body.classList.toggle('is-muted', !!store.muted);
    $$('.js-sound-toggle').forEach((btn) => {
      btn.setAttribute('aria-pressed', store.muted ? 'true' : 'false');
      btn.title = store.muted ? '开启声音' : '关闭声音';
    });
  }

  // ---------- 素材与 WASM ----------
  let wasm = null;
  let realWasm = null;
  const CHAR_SRC = new Array(28).fill('');
  const SPRITES = new Array(28).fill(null);

  function initSprites() {
    CHARS.forEach((c, i) => {
      const hidden = $('asset-' + c.code);
      CHAR_SRC[i] = hidden ? hidden.src : '';
      const img = new Image();
      img.decoding = 'async';
      img.onload = () => {
        if (state.screen === 'home') renderPoster();
      };
      img.src = CHAR_SRC[i];
      SPRITES[i] = img;
    });
    SINS.forEach((s, k) => { const el = $('asset-' + s.code); SIN_SRC[k] = el ? el.src : ''; });
  }
  function spriteReady(i) {
    const img = SPRITES[i];
    return !!(img && img.complete && img.naturalWidth > 0);
  }
  function flipForFacing(type, facingRight) {
    return facingRight ? NATIVE_LEFT[type] : !NATIVE_LEFT[type];
  }
  function setSpriteFacing(imgEl, type, facingRight) {
    if (!imgEl) return;
    imgEl.classList.toggle('flip-x', flipForFacing(type, facingRight));
  }

  async function loadWasm() {
    const bin = atob(window.WASM_BASE64);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    const result = await WebAssembly.instantiate(bytes, {});
    wasm = result.instance.exports;
    realWasm = wasm;
  }

  // ---------- 全局状态 ----------
  const state = {
    screen: 'home',
    booted: false,
    mode: '2p',
    picks: [0, 7],
    active: 0,
    matchMode: '2p',
    matchPicks: [0, 7],
    matchRules: null,
    assists: [0, 2],
    pickFilter: 'all',
    paused: false,
    raf: 0,
    lastFrame: 0,
    acc: 0,
    keys: new Set(),
    fx: [],
    rings: [],
    floaters: [],
    shake: 0,
    impact: { life: 0, max: 0.08, heavy: false, nx: 0.5, ny: 0.5 },
    slashEchoes: [],
    flashPrev: { step: [0, 0], gb: [0, 0], lb: [0, 0] },
    runDustT: [0, 0],
    tickPrev: [null, null],
    cutin: { life: 0, max: 0.86, type: 0, owner: 0, name: '', awakened: false },
    castCallouts: [],
    flash: { life: 0, max: 0.14, color: COLORS.cream, main: COLORS.red },
    result: null,
    matchRecorded: false,
    lastPhase: -1,
    lastCalloutText: '',
    reducedMotion: reduceMotion,
    hpPrev: [100, 100],
    hpLag: [100, 100],
    bgCanvas: null,
    stage: 0,
    camX: 0, camY: 0, qaFreeze: false,
    awakenSeen: [false, false],
    bounceSeen: [0, 0],
    coverHpPrev: [0, 0],
    boltFlashPrev: 0,
    net: {
      role: null, connected: false, localSide: 0, remote: null, netEv: 0,
      roomCode: '', searching: false, searched: false, lobbyOnline: false, roomFull: false, found: {},
      hostRules: null,
      snap: { f: [[], []], phase: 0, hitstop: 0, score: [0, 0], total: 0, rounds: 0, winner: -1, reason: 0, roundWinner: -1, ev: 0 },
    },
  };
  let selectWarn = '';
  let canvas = null;
  let ctx = null;
  let hpBlocks = [[], []];
  let enBlocks = [[], []];
  let stBlocks = [[], []];
  let scorePips = [[], []];
  const activeTouches = new Map(); // pointerId -> 触屏按键对应的键盘 code
  let wakeLock = null;

  function syncTouchTip() {
    const el = $('touchTip');
    if (!el) return;
    el.textContent = state.matchMode === '2p'
      ? '▲/▼+冲 幽步 · 冲+技四技 ▲+奥超杀 ▼+奥极意 · P2需键盘'
      : '▲+攻上挑 ▼+攻扫堂 ▲/▼+冲幽步 冲+攻冲斩 · 冲+技四技 ▲+奥超杀 ▼+奥极意 · 灵爆/替身';
  }

  function syncFullscreenLabel() {
    const btn = $('btnFullscreen');
    if (btn) setText(btn, document.fullscreenElement ? '退出全屏' : '全屏');
  }

  // 根据设备与屏幕方向统一切换：触屏按键、首页入口文案、触屏说明。
  function syncDeviceUI() {
    const touch = isTouchMode();
    document.body.classList.toggle('is-touch-mode', touch);
    const deck = $('touchDeck');
    if (deck) deck.hidden = !(touch && state.screen === 'battle');
    const qs = $('btnQuickStart');
    const ss = $('btnSoloStart');
    if (qs) setText(qs, touch ? '人机对战' : '开始对战');
    if (ss) setText(ss, touch ? '双人同屏' : '人机练习');
    const tip = $('homeTip');
    if (tip) setText(tip, touch ? HOME_TIP_TOUCH : HOME_TIP_DESKTOP);
    syncTouchTip();
    syncFullscreenLabel();
  }

  const tapLatch = new Set(); // 按下沿锁存：掉帧间隙内的快速轻点至少被引擎采样 1 帧，绝不吞键

  function clearTouchControls() {
    tapLatch.clear();
    activeTouches.forEach((code) => state.keys.delete(code));
    activeTouches.clear();
    $$('.tbtn.is-down').forEach((b) => b.classList.remove('is-down'));
  }

  // ---------- 屏幕切换 ----------
  function setScreen(name) {
    state.screen = name;
    $$('.screen').forEach((s) => s.classList.toggle('active', s.id === 'screen-' + name));
    const app = $('app');
    if (app) app.dataset.screen = name;
    if (name !== 'battle' && state.raf) {
      cancelAnimationFrame(state.raf);
      state.raf = 0;
    }
    syncDeviceUI();
    window.scrollTo(0, 0);
    if (name === 'home') {
      renderHome();
      requestAnimationFrame(renderPoster);
    }
  }

  function goHome() {
    state.paused = false;
    state.qaFreeze = false;
    state.keys.clear();
    clearTouchControls();
    releaseWakeLock();
    if (state.matchMode === 'net' || state.mode === 'net') netDisconnect(true);
    netSearchStop();
    const battleEl = $('screen-battle');
    if (battleEl) battleEl.classList.remove('is-paused');
    const pausePanel = $('pausePanel');
    if (pausePanel) pausePanel.hidden = true;
    setScreen('home');
  }

  async function acquireWakeLock() {
    if (!isTouchMode() || !('wakeLock' in navigator) || wakeLock || document.hidden) return;
    try {
      wakeLock = await navigator.wakeLock.request('screen');
      wakeLock.addEventListener('release', () => { wakeLock = null; });
    } catch (_) { wakeLock = null; }
  }

  function releaseWakeLock() {
    try { if (wakeLock) wakeLock.release(); } catch (_) { /* 忽略释放失败 */ }
    wakeLock = null;
  }

  // ---------- 首页 ----------
  function renderHome() {
    const cards = $('groupCards');
    if (cards) {
      cards.innerHTML = GROUPS.slice(0, 4).map((g) => {
        const rep = CHARS[g.rep];
        return `<div class="group-card" style="--g:${g.color};--g-soft:${g.soft};--g-ink:${g.ink}">
          <div class="gc-top">
            <img class="pixel-img" src="${CHAR_SRC[g.rep]}" alt="${rep.name}" width="80" height="80">
            <div><strong>${g.name}</strong><em>${g.code} · ${g.short}</em></div>
          </div>
          <p>${g.blurb}</p>
        </div>`;
      }).join('');
    }
    const strip = $('homeRoster');
    if (strip) {
      if (!SIN_SRC[0]) SINS.forEach((s, k) => { const el = $('asset-' + s.code); SIN_SRC[k] = el ? el.src : ''; });
      const zodiac = [16, 18, 20, 22, 24, 26].filter((i) => CHARS[i]).map((i) => `<span title="${CHARS[i].code} ${CHARS[i].name}"><img src="${CHAR_SRC[i]}" alt="" width="30" height="30"></span>`).join('');
      const sins = SINS.slice(0, 3).map((s, k) => `<span class="sin" title="${s.name}援助"><img src="${SIN_SRC[k]}" alt="" width="30" height="30"></span>`).join('');
      strip.innerHTML = `<div class="roster-strip">
        <div class="rs-avatars" aria-hidden="true">${zodiac}${sins}</div>
        <div class="rs-copy"><b>12 星座 + 7 宗罪援助</b><span>黄道十二宫全员可选；七宗罪当《死神VS火影》式冷却召唤，选人页可随时更换。</span></div>
      </div>`;
    }
    const chip = $('recordChipText');
    if (chip) {
      if (!store.plays) {
        setText(chip, '还没开打 · 首胜会记在这里');
      } else {
        let topCode = '';
        let topWins = 0;
        Object.keys(store.wins || {}).forEach((code) => {
          if (store.wins[code] > topWins) { topWins = store.wins[code]; topCode = code; }
        });
        setText(chip, topCode ? `已打 ${store.plays} 场 · 最高胜场 ${topCode} ${topWins} 胜` : `已打 ${store.plays} 场`);
      }
    }
  }

  // ---------- 像素绘制工具 ----------
  function pixelDisc(g, cx, cy, r, color) {
    if (r <= 0) return;
    g.fillStyle = color;
    const y0 = Math.floor(cy - r);
    const y1 = Math.ceil(cy + r);
    for (let y = y0; y <= y1; y++) {
      const dy = y + 0.5 - cy;
      const inside = r * r - dy * dy;
      if (inside < 0) continue;
      const half = Math.sqrt(inside);
      const x0 = Math.ceil(cx - half - 0.5);
      const x1 = Math.floor(cx + half - 0.5);
      if (x1 >= x0) g.fillRect(x0, y, x1 - x0 + 1, 1);
    }
  }

  function pixelEllipse(g, cx, cy, rx, ry, color) {
    if (rx <= 0 || ry <= 0) return;
    g.fillStyle = color;
    for (let y = -Math.floor(ry); y <= Math.floor(ry); y += 2) {
      const dy = (y + 1) / ry;
      const k = Math.sqrt(Math.max(0, 1 - dy * dy));
      const half = Math.round(rx * k);
      if (half > 0) g.fillRect(Math.round(cx - half), Math.round(cy + y), half * 2, 2);
    }
  }

  function pixelCircleDots(g, cx, cy, r, color, count, thick, dash, gap) {
    if (r <= 0) return;
    g.fillStyle = color;
    const d = dash || 1;
    const gp = gap || 0;
    const total = count * (d + gp);
    for (let i = 0; i < total; i++) {
      if (i % (d + gp) >= d) continue;
      const a = (i / total) * Math.PI * 2;
      const x = Math.round(cx + Math.cos(a) * r);
      const y = Math.round(cy + Math.sin(a) * r);
      g.fillRect(x - Math.floor(thick / 2), y - Math.floor(thick / 2), thick, thick);
    }
  }

  function pixelEllipseDots(g, cx, cy, rx, ry, color, count, thick) {
    if (rx <= 0 || ry <= 0) return;
    g.fillStyle = color;
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2;
      const x = Math.round(cx + Math.cos(a) * rx);
      const y = Math.round(cy + Math.sin(a) * ry);
      g.fillRect(x - Math.floor(thick / 2), y - Math.floor(thick / 2), thick, thick);
    }
  }

  function drawPixelText(g, text, x, y, size, color, align) {
    g.save();
    g.font = `${size}px "Press Start 2P", monospace`;
    g.textAlign = align || 'center';
    g.textBaseline = 'middle';
    const rx = Math.round(x), ry = Math.round(y);
    g.fillStyle = COLORS.outline;
    g.fillText(text, rx - 1, ry);
    g.fillText(text, rx + 1, ry);
    g.fillText(text, rx, ry - 1);
    g.fillText(text, rx, ry + 1);
    g.fillStyle = color;
    g.fillText(text, rx, ry);
    g.restore();
  }

  // 中文字标专用硬边描边字：粗体、实色、无渐变，用于奥义切入横幅。
  function drawBannerText(g, text, x, y, size, color, align, opts) {
    g.save();
    g.font = `900 ${size}px "ZCOOL QingKe HuangYou","Microsoft YaHei","PingFang SC","Noto Sans SC",sans-serif`;
    g.textAlign = align || 'left';
    g.textBaseline = 'middle';
    g.lineJoin = 'round';
    const rx = Math.round(x), ry = Math.round(y);
    const lw = opts && opts.stroke ? opts.stroke : Math.max(5, Math.round(size * 0.22));
    g.lineWidth = lw;
    g.strokeStyle = COLORS.outline;
    g.strokeText(text, rx, ry);
    if (!opts || opts.stroke == null) {
      g.lineWidth = Math.max(2, Math.round(size * 0.08));
      g.strokeStyle = COLORS.outline;
      g.strokeText(text, rx, ry);
    }
    g.fillStyle = color;
    g.fillText(text, rx, ry);
    g.restore();
  }

  // 亮底硬边标签字：黄铜/亮色像素块上的键位与类别签，直接实色填充不加粗描边，避免小字号糊成黑块。
  function drawTileText(g, text, x, y, size, color, align) {
    g.save();
    g.font = `900 ${size}px "ZCOOL QingKe HuangYou","Microsoft YaHei","PingFang SC","Noto Sans SC",sans-serif`;
    g.textAlign = align || 'center';
    g.textBaseline = 'middle';
    g.fillStyle = color;
    g.fillText(text, Math.round(x), Math.round(y));
    g.restore();
  }

  function drawFighterSprite(g, type, cx, top, size, flip, opts) {
    const sx = opts && opts.sx ? opts.sx : 1;
    const sy = opts && opts.sy ? opts.sy : 1;
    const dw = Math.max(8, Math.round(size * sx));
    const dh = Math.max(8, Math.round(size * sy));
    const dtop = Math.round(top + size - dh);
    if (!spriteReady(type)) {
      const gm = GROUPS[groupIndexForType(type)];
      g.fillStyle = COLORS.outline;
      g.fillRect(Math.round(cx - dw * 0.28), Math.round(dtop + dh * 0.2), Math.round(dw * 0.56), Math.round(dh * 0.68));
      g.fillStyle = gm.color;
      g.fillRect(Math.round(cx - dw * 0.24), Math.round(dtop + dh * 0.24), Math.round(dw * 0.48), Math.round(dh * 0.56));
      g.fillStyle = COLORS.cream;
      g.fillRect(Math.round(cx - dw * 0.12), Math.round(dtop + dh * 0.34), Math.round(dw * 0.24), Math.round(dh * 0.16));
      return;
    }
    g.save();
    g.imageSmoothingEnabled = false;
    if (flip) {
      g.translate(Math.round(cx), 0);
      g.scale(-1, 1);
      g.drawImage(SPRITES[type], -Math.round(dw / 2), dtop, dw, dh);
    } else {
      g.drawImage(SPRITES[type], Math.round(cx - dw / 2), dtop, dw, dh);
    }
    g.restore();
  }

  // 角色纯色剪影缓存：用作冲刺/重击残影，保持像素硬边。
  const SIL_CACHE = {};
  function getSilhouette(type, color) {
    const key = type + '|' + color;
    if (SIL_CACHE[key]) return SIL_CACHE[key];
    if (!spriteReady(type)) return null;
    const cv = document.createElement('canvas');
    cv.width = 80;
    cv.height = 80;
    const c = cv.getContext('2d');
    if (!c) return null;
    c.imageSmoothingEnabled = false;
    c.drawImage(SPRITES[type], 0, 0, 80, 80);
    c.globalCompositeOperation = 'source-in';
    c.fillStyle = color;
    c.fillRect(0, 0, 80, 80);
    SIL_CACHE[key] = cv;
    return cv;
  }

  function drawSilhouette(g, type, cx, top, size, flip, color, opts) {
    const sil = getSilhouette(type, color);
    if (!sil) return;
    const sx = opts && opts.sx ? opts.sx : 1;
    const sy = opts && opts.sy ? opts.sy : 1;
    const dw = Math.max(8, Math.round(size * sx));
    const dh = Math.max(8, Math.round(size * sy));
    const dtop = Math.round(top + size - dh);
    g.save();
    g.imageSmoothingEnabled = false;
    if (flip) {
      g.translate(Math.round(cx), 0);
      g.scale(-1, 1);
      g.drawImage(sil, -Math.round(dw / 2), dtop, dw, dh);
    } else {
      g.drawImage(sil, Math.round(cx - dw / 2), dtop, dw, dh);
    }
    g.restore();
  }

  // 两段式摆姿渲染：躯干用连续斜切前倾（整张图不撕裂），腿脚半段独立错位形成弓步/迈步，
  // 再叠加整身旋转(rot)与挤压(sx/sy)，让静态立绘也能演出上步、下蹲、转身、翻滚等动作。
  const RIG_SIL_CACHE = {};
  function getRigSilhouette(type, color) {
    const key = type + '|' + color;
    if (RIG_SIL_CACHE[key]) return RIG_SIL_CACHE[key];
    if (!spriteReady(type)) return null;
    const cv = document.createElement('canvas');
    cv.width = SPRITE_SIZE;
    cv.height = SPRITE_SIZE;
    const c = cv.getContext('2d');
    if (!c) return null;
    c.imageSmoothingEnabled = false;
    c.drawImage(SPRITES[type], 0, 0, SPRITE_SIZE, SPRITE_SIZE);
    c.globalCompositeOperation = 'source-in';
    c.fillStyle = color;
    c.fillRect(0, 0, SPRITE_SIZE, SPRITE_SIZE);
    RIG_SIL_CACHE[key] = cv;
    return cv;
  }

  // ---------- 多帧骨骼烘焙精灵图集（16 角色 × 56 帧，固定底中锚点 (56,102)，NEAREST 硬边像素） ----------
  const FRAME_ATLAS = [];
  const FRAME_POSE = {};
  if (typeof SPRITE_POSE_NAMES !== 'undefined') {
    SPRITE_POSE_NAMES.forEach((nm, idx) => { FRAME_POSE[nm] = idx; });
  }
  const FP = (name) => (FRAME_POSE[name] != null ? FRAME_POSE[name] : 0);

  // 与 src/lib.rs attack_info(stage) 完全一致的判定包络（供刀光外缘、高度与存续窗口精确对齐）。
  const ATK_INFO = [
    { dur: 0.24, start: 0.05, end: 0.13, reach: 150, yOff: 8, yTop: 96 },
    { dur: 0.28, start: 0.07, end: 0.16, reach: 162, yOff: 8, yTop: 100 },
    { dur: 0.34, start: 0.10, end: 0.20, reach: 176, yOff: 8, yTop: 106 },
    { dur: 0.46, start: 0.13, end: 0.27, reach: 202, yOff: 6, yTop: 112 },
    { dur: 0.46, start: 0.12, end: 0.26, reach: 150, yOff: -8, yTop: 178 },
    { dur: 0.40, start: 0.11, end: 0.22, reach: 170, yOff: -4, yTop: 48 },
    { dur: 0.28, start: 0.05, end: 0.15, reach: 154, yOff: -18, yTop: 108 },
    { dur: 0.34, start: 0.07, end: 0.19, reach: 170, yOff: -18, yTop: 114 },
    { dur: 0.42, start: 0.04, end: 0.36, reach: 142, yOff: -96, yTop: 36 },
    { dur: 0.32, start: 0.05, end: 0.22, reach: 186, yOff: 4, yTop: 102 },
    { dur: 0.36, start: 0.06, end: 0.21, reach: 152, yOff: -88, yTop: 152 },
  ];

  function initFrameAtlases() {
    if (typeof SPRITE_FRAME_PACK === 'undefined' || FRAME_ATLAS.length === SPRITE_FRAME_PACK.length) return;
    const cfg = SPRITE_FRAME_CONFIG;
    const CW = cfg.cellW, CH = cfg.cellH, COLS = 8, ROWS = 7;
    const SW = CW * COLS, SH = CH * ROWS;
    for (let type = 0; type < SPRITE_FRAME_PACK.length; type++) {
      const pack = SPRITE_FRAME_PACK[type];
      if (!pack) continue;
      const bin = Uint8Array.from(atob(pack.data), (ch) => ch.charCodeAt(0));
      const palU32 = new Uint32Array(pack.pal.length);
      for (let c = 0; c < pack.pal.length; c++) {
        const rgb = pack.pal[c];
        palU32[c] = (0xff000000 | (rgb[2] << 16) | (rgb[1] << 8) | rgb[0]) >>> 0;
      }
      const img = new ImageData(SW, SH);
      const u32 = new Uint32Array(img.data.buffer);
      const nFrames = pack.offs.length - 1;
      for (let fi = 0; fi < nFrames; fi++) {
        let pos = pack.offs[fi];
        const end = pack.offs[fi + 1];
        const x0 = bin[pos], y0 = bin[pos + 1], w = bin[pos + 2], h = bin[pos + 3];
        pos += 4;
        const col = (fi % COLS) * CW, row = ((fi / COLS) | 0) * CH;
        for (let r = 0; r < h; r++) {
          let cx = 0;
          const dstBase = (row + y0 + r) * SW + col + x0;
          while (cx < w) {
            const token = bin[pos++];
            const kind = token >> 6, len = (token & 63) + 1;
            if (kind === 0) {
              cx += len;
            } else if (kind === 1) {
              for (let k = 0; k < len; k++) {
                const v = palU32[bin[pos++]];
                if (cx + k < w) u32[dstBase + cx + k] = v;
              }
              cx += len;
            } else if (kind === 2) {
              const v = palU32[bin[pos++]];
              const lim = Math.min(len, w - cx);
              for (let k = 0; k < lim; k++) u32[dstBase + cx + k] = v;
              cx += len;
            } else {
              cx += len;
            }
          }
        }
        if (pos !== end) throw new Error(`sprite frame decode length mismatch char=${type} frame=${fi}`);
      }
      const cv = document.createElement('canvas');
      cv.width = SW; cv.height = SH;
      const g = cv.getContext('2d');
      g.imageSmoothingEnabled = false;
      g.putImageData(img, 0, 0);
      FRAME_ATLAS[type] = { canvas: cv, pal: palU32, tintCache: new Map() };
    }
  }

  function getTintedFrameSheet(type, color) {
    const entry = FRAME_ATLAS[type];
    if (!entry) return null;
    let cv = entry.tintCache.get(color);
    if (!cv) {
      cv = document.createElement('canvas');
      cv.width = entry.canvas.width; cv.height = entry.canvas.height;
      const g = cv.getContext('2d');
      g.imageSmoothingEnabled = false;
      g.drawImage(entry.canvas, 0, 0);
      g.globalCompositeOperation = 'source-in';
      g.fillStyle = color;
      g.fillRect(0, 0, cv.width, cv.height);
      g.globalCompositeOperation = 'source-over';
      entry.tintCache.set(color, cv);
    }
    return cv;
  }

  // 手腕在屏幕上的精确像素坐标（由烘焙帧的手腕偏移表换算，与 sprite 绘制矩阵严格互逆）。
  function handScreen(type, px, feetY, facing, fi) {
    const pack = (typeof SPRITE_FRAME_PACK !== 'undefined') ? SPRITE_FRAME_PACK[type] : null;
    const h = pack && pack.hands && pack.hands[fi] ? pack.hands[fi] : [24, 36];
    const S = (typeof SPRITE_FRAME_CONFIG !== 'undefined') ? SPRITE_FRAME_CONFIG.scale : 1.4;
    return { wx: px + facing * h[0] * S, wy: feetY - h[1] * S };
  }

  // 直接贴烘焙好的角色动作帧：所有跨步、下蹲、挥臂、肘部弯曲都在真实像素帧里，不再旋转立绘。
  function drawFighterRig(g, type, px, feetY, facing, pose, opts) {
    opts = opts || {};
    const fi = pose && pose.fi != null ? pose.fi : 0;
    const cfg = (typeof SPRITE_FRAME_CONFIG !== 'undefined') ? SPRITE_FRAME_CONFIG : { cellW: 112, cellH: 112, ax: 56, ay: 102, scale: 1.4 };
    const sheet = FRAME_ATLAS[type]
      ? (opts.color ? getTintedFrameSheet(type, opts.color) : FRAME_ATLAS[type].canvas)
      : null;
    if (!sheet) {
      const gm = GROUPS[groupIndexForType(type)];
      g.fillStyle = opts.color || COLORS.outline;
      g.fillRect(Math.round(px - 20), Math.round(feetY - 78), 40, 78);
      if (!opts.color) { g.fillStyle = gm.color; g.fillRect(Math.round(px - 16), Math.round(feetY - 74), 32, 68); }
      return;
    }
    const col = fi % 8, row = (fi / 8) | 0;
    const S = cfg.scale;
    const dw = Math.round(cfg.cellW * S), dh = Math.round(cfg.cellH * S);
    const drawX = Math.round(-cfg.ax * S);
    const drawY = Math.round(feetY - cfg.ay * S + (pose.dy || 0) * (opts.color ? 0.35 : 0));
    g.save();
    g.imageSmoothingEnabled = false;
    if (opts.alpha != null) g.globalAlpha *= clamp(opts.alpha, 0, 1);
    g.translate(Math.round(px), 0);
    if (facing < 0) g.scale(-1, 1);
    g.drawImage(sheet, col * cfg.cellW, row * cfg.cellH, cfg.cellW, cfg.cellH, drawX, drawY, dw, dh);
    g.restore();
  }

  // 斩击弧光：外描边 + 主刃 + 亮刃口 + 残影 + 刃尖星屑，随动作进度逐段扫出。
  // opts.ghost=true 时用角色拖尾色画余波，让挥空后的刀光多留一拍。

  // ---------- 极简精细刀光：修长细刃、硬边像素、不靠大面积色块和地面杂环撑场面 ----------
  function pixelDiamondMark(g, cx, cy, r, color, outlineColor) {
    cx = Math.round(cx); cy = Math.round(cy); r = Math.max(1, Math.round(r));
    if (outlineColor) {
      for (let dy = -r - 2; dy <= r + 2; dy++) {
        const w = (r + 2 - Math.abs(dy)) * 2 + 1;
        if (w > 0) { g.fillStyle = outlineColor; g.fillRect(cx - ((w - 1) >> 1), cy + dy, w, 1); }
      }
    }
    g.fillStyle = color;
    for (let dy = -r; dy <= r; dy++) {
      const w = (r - Math.abs(dy)) * 2 + 1;
      g.fillRect(cx - ((w - 1) >> 1), cy + dy, w, 1);
    }
  }

  function slashArcRibbon(g, cx, cy, r, a0, a1, maxTh, grow, fx, ghost, coreColor) {
    if (grow <= 0.01) return;
    const end = a0 + (a1 - a0) * grow;
    const steps = Math.max(6, Math.ceil(Math.abs(end - a0) * r / 1.5));
    const passes = ghost ? 1 : 4;
    for (let pass = 0; pass < passes; pass++) {
      for (let k = 0; k <= steps; k++) {
        const t = k / steps; // 0 尾端 → 1 刃尖
        const a = a0 + (end - a0) * t;
        const env = Math.sin(Math.PI * Math.min(1, 0.12 + t * 0.88));
        const th = Math.max(1, Math.round(maxTh * (ghost ? 0.8 : 1) * (0.24 + 0.76 * env)));
        const x = Math.round(cx + Math.cos(a) * r), y = Math.round(cy + Math.sin(a) * r);
        if (pass === 0) {
          const w = ghost ? th : th + 4; // 硬边墨线外框加厚 1px，浅底上轮廓更稳
          g.fillStyle = ghost ? fx.trail : COLORS.outline;
          g.fillRect(x - (w >> 1), y - (w >> 1), w, w);
        } else if (pass === 1) {
          // 高光色亮边：黑描边与主色之间夹一圈 1px 亮框
          const w = th + 2;
          g.fillStyle = fx.hi || COLORS.cream;
          g.fillRect(x - (w >> 1), y - (w >> 1), w, w);
        } else if (pass === 2) {
          g.fillStyle = fx.main;
          g.fillRect(x - (th >> 1), y - (th >> 1), th, th);
        } else if (th >= 4) {
          const cw = 2; // 2px 亮刃芯，不靠大面积色块
          const ix = Math.round(cx + Math.cos(a) * (r + 1)), iy = Math.round(cy + Math.sin(a) * (r + 1));
          g.fillStyle = coreColor || COLORS.cream;
          g.fillRect(ix - (cw >> 1), iy - (cw >> 1), cw, cw);
        }
      }
    }
  }

  function slashLineRibbon(g, x0, y0, x1, y1, maxTh, grow, fx, ghost, coreColor) {
    if (grow <= 0.01) return;
    const ex = x0 + (x1 - x0) * grow, ey = y0 + (y1 - y0) * grow;
    const steps = Math.max(4, Math.ceil(Math.hypot(ex - x0, ey - y0) / 1.5));
    const passes = ghost ? 1 : 4;
    for (let pass = 0; pass < passes; pass++) {
      for (let k = 0; k <= steps; k++) {
        const t = k / steps;
        const th = Math.max(1, Math.round(maxTh * (ghost ? 0.8 : 1) * (0.28 + 0.72 * Math.sin(Math.PI * Math.min(0.95, 0.14 + t * 0.82)))));
        const x = Math.round(x0 + (ex - x0) * t), y = Math.round(y0 + (ey - y0) * t);
        if (pass === 0) {
          const w = ghost ? th : th + 4;
          g.fillStyle = ghost ? fx.trail : COLORS.outline;
          g.fillRect(x - (w >> 1), y - (w >> 1), w, w);
        } else if (pass === 1) {
          const w = th + 2;
          g.fillStyle = fx.hi || COLORS.cream;
          g.fillRect(x - (w >> 1), y - (w >> 1), w, w);
        } else if (pass === 2) {
          g.fillStyle = fx.main;
          g.fillRect(x - (th >> 1), y - (th >> 1), th, th);
        } else if (th >= 4) {
          g.fillStyle = coreColor || COLORS.cream;
          g.fillRect(x - 1, y - 1, 2, 2);
        }
      }
    }
  }

  // 刃尖只点缀一枚 ≤13px 的人格小印记，替代旧版 40~90px 的大图标块。
  function drawTipMark(g, x, y, type, fx) {
    x = Math.round(x); y = Math.round(y);
    const R = (xx, yy, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(x + xx), Math.round(y + yy), w, h); };
    const hi = fx.hi || COLORS.brassHi;
    switch (type) {
      case 0: pixelDiamondMark(g, x, y, 5, fx.main, COLORS.outline); pixelDiamondMark(g, x, y, 2, COLORS.cream, null); break;
      case 1: pixelCircleDots(g, x, y, 5, fx.main, 8, 2, 1, 0); pixelCircleDots(g, x, y, 3, hi, 6, 1, 1, 0); break;
      case 2: R(-6, -3, 3, 6, fx.main); R(-1, -5, 3, 8, fx.main); R(4, -3, 3, 6, fx.main); R(-6, 3, 13, 2, hi); break;
      case 3: R(-4, -6, 6, 3, hi); R(0, -3, 3, 4, fx.main); R(-4, 1, 6, 3, fx.main); R(-2, 4, 3, 3, hi); break;
      case 4: R(-2, -6, 4, 12, fx.main); R(-6, -2, 12, 4, fx.main); R(-1, -1, 2, 2, COLORS.cream); break;
      case 5: pixelDiamondMark(g, x - 3, y - 2, 3, fx.main, COLORS.outline); pixelDiamondMark(g, x + 3, y + 1, 3, hi, COLORS.outline); break;
      case 6: R(-6, -4, 3, 6, fx.main); R(3, -4, 3, 6, fx.main); R(-4, 1, 8, 3, fx.main); R(-1, 4, 2, 2, hi); break;
      case 7: R(-5, -5, 4, 4, fx.main); R(1, -5, 4, 4, hi); R(1, 1, 4, 4, fx.main); R(-5, 1, 4, 4, hi); break;
      case 8: R(-5, -5, 10, 2, fx.main); R(-5, 3, 10, 2, fx.main); R(-5, -3, 2, 6, fx.main); R(3, -3, 2, 6, fx.main); R(-2, -1, 4, 2, hi); break;
      case 9: R(-5, -5, 10, 8, fx.main); R(-3, 3, 6, 3, fx.main); R(-1, -4, 2, 8, COLORS.cream); R(-4, -2, 8, 2, COLORS.cream); break;
      case 10: R(-6, -5, 12, 4, fx.main); R(-2, -1, 4, 7, COLORS.outline); R(-1, -1, 2, 7, hi); break;
      case 11: pixelDisc(g, x - 3, y, 3, fx.main); pixelDisc(g, x + 3, y, 3, hi); R(-1, -1, 2, 2, COLORS.cream); break;
      case 12: pixelDisc(g, x, y, 5, COLORS.outline); pixelDisc(g, x, y, 3, fx.main); R(-1, -1, 2, 2, COLORS.outline); break;
      case 13: R(-5, -4, 4, 3, '#c44a36'); R(-2, -1, 4, 3, fx.main); R(1, 2, 4, 3, hi); break;
      case 14: R(-6, -5, 3, 4, fx.main); R(-3, -1, 3, 2, fx.main); R(0, -5, 3, 4, hi); R(3, -1, 3, 2, hi); R(-3, 2, 3, 2, fx.main); R(0, 2, 3, 2, fx.main); break;
      default: R(-4, 2, 6, 4, fx.main); R(0, -6, 2, 9, fx.main); R(2, -6, 4, 3, hi); break;
    }
  }

  // 二次贝塞尔细刃：二次贝塞尔曲线 + 逐像素方块章，根部细、中段饱满、刀尖收成针芒；外缘不超过 maxX。
  // 四层结构：墨线外框 → 高光色亮边 → 主色刀身 → 奶白刃芯；刃身外侧再撒 3 颗 2~3px 火星丰富层次。
  function slashCurveRibbon(g, p0, pc, p1, maxTh, grow, fx, ghost, coreColor, maxX, maxY) {
    if (grow <= 0.01) return;
    const approxLen = Math.hypot(pc[0] - p0[0], pc[1] - p0[1]) + Math.hypot(p1[0] - pc[0], p1[1] - pc[1]);
    const steps = Math.max(6, Math.ceil((approxLen * 0.62 * clamp(grow, 0, 1)) / 1.5));
    const pts = [];
    for (let k = 0; k <= steps; k++) {
      const t = (k / steps) * clamp(grow, 0, 1), u = 1 - t;
      let x = u * u * p0[0] + 2 * u * t * pc[0] + t * t * p1[0];
      let y = u * u * p0[1] + 2 * u * t * pc[1] + t * t * p1[1];
      if (maxX != null && x > maxX) x = maxX;
      if (maxY != null) { if (y > maxY[1]) y = maxY[1]; if (y < maxY[0]) y = maxY[0]; }
      const env = t <= 0.55 ? (0.38 + 0.62 * (t / 0.55)) : Math.max(0.18, 1 - 0.82 * ((t - 0.55) / 0.45));
      pts.push([Math.round(x), Math.round(y), Math.max(1, Math.round(maxTh * env))]);
    }
    const rimCol = fx.hi || COLORS.cream;
    for (let pass = 0; pass < (ghost ? 2 : 4); pass++) {
      for (let k = 0; k < pts.length; k++) {
        const [x, y, th] = pts[k];
        if (pass === 0) {
          const w = ghost ? th : th + 4;
          g.fillStyle = ghost ? fx.trail : COLORS.outline;
          g.fillRect(x - (w >> 1), y - (w >> 1), w, w);
        } else if (pass === 1) {
          if (ghost) {
            g.fillStyle = fx.trail;
            g.fillRect(x - (th >> 1), y - (th >> 1), th, th);
          } else {
            const w = th + 2;
            g.fillStyle = rimCol;
            g.fillRect(x - (w >> 1), y - (w >> 1), w, w);
          }
        } else if (pass === 2) {
          g.fillStyle = ghost ? fx.trail : fx.main;
          g.fillRect(x - (th >> 1), y - (th >> 1), th, th);
        } else if (th >= 4 && k < pts.length - 2) {
          const cw = th >= 6 ? 2 : 1;
          g.fillStyle = coreColor || COLORS.cream;
          g.fillRect(x - (cw >> 1), y - (cw >> 1), cw, cw);
        }
      }
    }
    // 刃身火星：沿曲线法线外侧抛 3 颗 2~3px 高光像素（不加宽刀身，只丰富元素）。
    if (!ghost && pts.length > 6) {
      for (let q = 1; q <= 3; q++) {
        const idx = Math.min(pts.length - 2, Math.floor(pts.length * (0.32 + q * 0.16)));
        const a = pts[idx - 1], b = pts[idx];
        const dx = b[0] - a[0], dy = b[1] - a[1];
        const len = Math.max(1, Math.hypot(dx, dy));
        const side = q % 2 ? 1 : -1;
        const off = pts[idx][2] + 4 + q;
        let sx2 = Math.round(b[0] - (dy / len) * off * side), sy2 = Math.round(b[1] + (dx / len) * off * side);
        if (maxX != null && sx2 > maxX) sx2 = maxX - 1;
        if (maxY != null) { if (sy2 > maxY[1]) sy2 = maxY[1]; if (sy2 < maxY[0]) sy2 = maxY[0]; }
        const sz = q === 1 ? 3 : 2;
        g.fillStyle = COLORS.outline; g.fillRect(sx2 - 1, sy2 - 1, sz + 2, sz + 2);
        g.fillStyle = q === 2 ? (coreColor || COLORS.cream) : rimCol; g.fillRect(sx2, sy2, sz, sz);
      }
    }
  }

  // 局部原点固定在 (px, feetY)，局部 x = 前方距离、局部 y = -(高出脚底高度)，因此刀锋外沿可精确对齐判定框 reach。
  // 存续严格对齐判定活跃窗 [active_start, active_end]：前摇只留手腕微芒、活跃窗全亮满长、收招 0.075s 内残影散尽。
  function drawSlash(g, px, feetY, facing, stage, flash, gm, type, actionT, opts) {
    opts = opts || {};
    const st = clamp(stage | 0, 0, ATK_INFO.length - 1);
    const info = ATK_INFO[st];
    const fx = TYPE_FX[type] || TYPE_FX[0];
    const bodyCol = opts.awaken ? '#e8a838' : fx.main;
    const fxLocal = Object.assign({}, fx, { main: bodyCol });
    const core = opts.awaken ? '#fff2c2' : COLORS.cream;
    const t = opts.t != null ? opts.t : (actionT || 0);
    const wrist = opts.wrist || { wx: px + facing * 34, wy: feetY - 46 };
    const maxX = info.reach - 4; // 加上 1px 描边外缘也不越过判定框前沿

    g.save();
    if (t < info.start) {
      // 前摇蓄力：只在真实手腕点画一枚细小十字亮芒，不提前画出大弧误导范围。
      const p = clamp(t / Math.max(0.01, info.start), 0, 1);
      g.globalAlpha *= 0.55 + 0.35 * p;
      const hx = Math.round(wrist.wx), hy = Math.round(wrist.wy);
      g.fillStyle = core;
      g.fillRect(hx - 3, hy - 1, 7, 2);
      g.fillRect(hx - 1, hy - 3, 2, 7);
      g.restore();
      return;
    }

    const isGhost = t > info.end;
    const ghostFade = isGhost ? clamp(1 - (t - info.end) / 0.075, 0, 1) : 1;
    if (ghostFade <= 0.01) { g.restore(); return; }
    const activeIn = clamp((t - info.start) / 0.016, 0, 1);
    const grow = isGhost ? 1 : (0.72 + 0.28 * activeIn);
    g.globalAlpha *= (isGhost ? ghostFade * 0.85 : (0.88 + 0.12 * activeIn));

    g.translate(Math.round(px), Math.round(feetY));
    g.scale(facing >= 0 ? 1 : -1, 1);
    // 控制点公式让曲线在 t=0.5 精确穿过 mid 点：pc = 2*mid - 0.5*(p0+p1)
    const qCurve = (p0, mid, p1, th) => {
      const pc = [2 * mid[0] - 0.5 * (p0[0] + p1[0]), 2 * mid[1] - 0.5 * (p0[1] + p1[1])];
      slashCurveRibbon(g, p0, pc, p1, th, grow, fxLocal, isGhost, core, maxX, null);
    };

    if (st === 0) {
      // 横斩：腰胸平切细弧，前缘至 reach 150。
      qCurve([24, -86], [info.reach - 5, -54], [info.reach - 22, -26], 6);
    } else if (st === 1) {
      // 二段斜挑：自下腹向头顶前上方斜挑，前缘至 reach 162。
      qCurve([28, -20], [info.reach - 5, -56], [info.reach - 26, -94], 6);
    } else if (st === 2) {
      // 三段旋斩：一圈利落宽横扫切（仍保持 6px 窄刃），外缘 reach 176。
      qCurve([14, -98], [info.reach - 5, -52], [info.reach - 8, -10], 7);
    } else if (st === 3) {
      // 四段终结重斩：7px 重锋主刃，尾后两根细短速度线，不加宽色块。
      qCurve([18, -110], [info.reach - 5, -62], [info.reach - 14, -14], 8);
      if (!isGhost) {
        g.fillStyle = fx.hi;
        g.fillRect(8, -122, 34, 2);
        g.fillRect(4, -94, 26, 2);
      }
    } else if (st === 4) {
      // W+J 上挑：从脚前拔起至头顶 170px（yTop 178 包络内），外缘不超过 reach 150。
      qCurve([24, 4], [info.reach - 6, -86], [info.reach - 44, -170], 7);
    } else if (st === 5) {
      // S+J 扫堂：贴地踝高细扫（高度 12~30px，落在 yOff=-4..yTop=48 内），外缘至 reach 170。
      qCurve([18, -11], [info.reach - 5, -20], [info.reach - 8, -32], 6);
    } else if (st === 6) {
      // 空中 J1：空中斜劈（高度 96→8px），外缘至 reach 154。
      qCurve([28, -96], [info.reach - 5, -48], [info.reach - 20, -8], 6);
    } else if (st === 7) {
      // 空中 J2 交叉斩：两条错拍细切线依次挥出（均在 reach 170、高度 18~106 内），交点小菱星。
      slashLineRibbon(g, 40, -104, info.reach - 12, -20, 6, grow, fxLocal, isGhost, core);
      const g2 = isGhost ? 1 : clamp((t - info.start - 0.025) / Math.max(0.02, (info.end - info.start) * 0.42), 0, 1);
      slashLineRibbon(g, 34, -16, info.reach - 12, -100, 6, g2, fxLocal, isGhost, core);
      if (!isGhost && g2 > 0.85) pixelDiamondMark(g, Math.round(info.reach * 0.48), -58, 3, core, COLORS.outline);
    } else if (st === 8) {
      // 下劈：斜直窄刃直贯脚下（打到脚底下方 88px，对应 yOff=-96），旁带两条细风线。
      slashLineRibbon(g, 58, -32, info.reach - 26, 88, 7, grow, fxLocal, isGhost, core);
      if (!isGhost) {
        g.fillStyle = fx.trail;
        g.fillRect(44, -62, 2, 26);
        g.fillRect(Math.round(info.reach - 44), 8, 2, 30);
      }
    } else if (st === 9) {
      // 冲斩：水平穿刺直芒（height 52px），刀尖针点恰好落在 reach 186 前沿，尾后三根平行细速度线。
      slashLineRibbon(g, 32, -52, info.reach - 4, -52, 7, grow, fxLocal, isGhost, core);
      if (!isGhost) {
        g.fillStyle = fx.trail;
        g.fillRect(18, -68, Math.round((info.reach - 56) * grow), 2);
        g.fillRect(12, -36, Math.round((info.reach - 64) * grow), 2);
        g.fillRect(4, -22, Math.round((info.reach - 80) * grow), 2);
      }
    } else {
      // 10 空中上挑：自脚踝下方深弧挑起至头顶上方（局部 y +80 → -144），与判定带 [-88, +152] 严格对齐。
      qCurve([14, 80], [info.reach - 3, -18], [info.reach - 20, -144], 7);
    }

    if (!isGhost && st !== 7 && activeIn > 0.2) {
      // 刀锋根部的细十字高光点（贴手腕，不扩大宽度）。
      const lx = Math.round((wrist.wx - px) * facing), ly = Math.round(wrist.wy - feetY);
      g.fillStyle = core;
      g.fillRect(lx - 3, ly, 7, 1);
      g.fillRect(lx, ly - 3, 1, 7);
    }
    g.restore();
  }
  function renderPoster() {
    if (!state.booted) return;
    const poster = $('posterCanvas');
    if (!poster) return;
    const g = poster.getContext('2d');
    if (!g) return;
    const w = poster.width, h = poster.height;
    g.imageSmoothingEnabled = false;
    const GY = 150;

    // 墙面：深青大色面（无满墙点阵，一屏一个视觉焦点：中央展板）
    g.fillStyle = '#2f5d62';
    g.fillRect(0, 0, w, GY);
    g.fillStyle = '#284f54';
    g.fillRect(0, 0, w, 14);
    g.fillStyle = '#bf9a44';
    g.fillRect(0, 12, w, 2);
    // 中央羊皮纸展板：极细双线框（外深描边 + 黄铜条 + 内细线）
    g.fillStyle = COLORS.outline; g.fillRect(56, 30, 208, 74);
    g.fillStyle = '#bf9a44'; g.fillRect(58, 32, 204, 70);
    g.fillStyle = COLORS.outline; g.fillRect(62, 36, 196, 62);
    g.fillStyle = '#f6ead4'; g.fillRect(64, 38, 192, 58);
    g.fillStyle = '#cdb28b'; g.fillRect(64, 38, 192, 1); g.fillRect(64, 95, 192, 1);
    // 四组菱形徽记
    const ex = 160, ey = 67, R = 18;
    for (let yy = -R; yy < R; yy += 2) {
      for (let xx = -R; xx < R; xx += 2) {
        const cx = xx + 1, cy = yy + 1, d = Math.abs(cx) + Math.abs(cy);
        if (d > R) continue;
        let col;
        if (d > R - 3) col = COLORS.outline;
        else if (cx < 0 && cy < 0) col = GROUPS[0].color;
        else if (cx >= 0 && cy < 0) col = GROUPS[1].color;
        else if (cx >= 0 && cy >= 0) col = GROUPS[2].color;
        else col = GROUPS[3].color;
        g.fillStyle = col;
        g.fillRect(ex + xx, ey + yy, 2, 2);
      }
    }
    // 顶部四面旗
    const flagXs = [78, 108, 186, 216];
    for (let k = 0; k < 4; k++) {
      const x = flagXs[k];
      g.fillStyle = COLORS.outline; g.fillRect(x - 2, 0, 28, 18);
      g.fillStyle = GROUPS[k].color; g.fillRect(x, 0, 24, 14);
      g.fillStyle = COLORS.cream; g.fillRect(x + 10, 3, 4, 4);
    }
    // 下半墙：紫铜护墙板 + 黄铜腰线
    g.fillStyle = '#875a4d'; g.fillRect(0, 118, w, GY - 118);
    g.fillStyle = COLORS.outline; g.fillRect(0, 118, w, 2);
    g.fillStyle = '#bf9a44'; g.fillRect(0, 120, w, 2);
    g.fillStyle = '#714a40'; g.fillRect(18, 124, w - 36, 20);
    // 侧柱
    g.fillStyle = COLORS.outline; g.fillRect(0, 0, 9, GY); g.fillRect(w - 9, 0, 9, GY);
    g.fillStyle = '#875a4d'; g.fillRect(2, 0, 5, GY); g.fillRect(w - 7, 0, 5, GY);
    g.fillStyle = '#bf9a44'; g.fillRect(0, 118, 9, 10); g.fillRect(w - 9, 118, 9, 10);
    // 地面
    g.fillStyle = COLORS.outline; g.fillRect(0, GY, w, h - GY);
    g.fillStyle = '#d9bc6a'; g.fillRect(0, GY + 1, w, 2);
    g.fillStyle = '#bf9a44'; g.fillRect(0, GY + 3, w, 4);
    g.fillStyle = COLORS.outline; g.fillRect(0, GY + 7, w, 2);
    g.fillStyle = '#875a4d'; g.fillRect(0, GY + 9, w, 12);
    g.fillStyle = '#714a40';
    for (let x = 26; x < w; x += 46) g.fillRect(x, GY + 9, 2, 12);
    g.fillStyle = '#303030'; g.fillRect(0, GY + 21, w, h - (GY + 21));
    g.fillStyle = '#1c1c1c'; g.fillRect(0, h - 3, w, 3);
    g.fillStyle = COLORS.outline; g.fillRect(158, GY + 2, 4, 6);
    g.fillStyle = '#b23a2f'; g.fillRect(16, GY + 2, 4, 5);
    g.fillStyle = '#b23a2f'; g.fillRect(w - 20, GY + 2, 4, 5);
    // 双方影子
    pixelEllipse(g, 104, GY + 3, 26, 5, '#3a2a24');
    pixelEllipse(g, 216, GY + 3, 26, 5, '#3a2a24');
    // 双方小人：INTJ 在左朝右，ENFP 在右朝左
    const size = 84;
    const top = GY - Math.round(size * 0.923) + 1;
    drawFighterSprite(g, 0, 104, top, size, false);
    drawFighterSprite(g, 7, 216, top, size, true);
    // 中间交锋火星
    const bx = 160, by = 124;
    g.fillStyle = COLORS.outline; g.fillRect(bx - 10, by - 2, 20, 4); g.fillRect(bx - 2, by - 10, 4, 20);
    g.fillStyle = COLORS.brassHi; g.fillRect(bx - 7, by - 1, 14, 2); g.fillRect(bx - 1, by - 7, 2, 14);
    g.fillStyle = COLORS.cream; g.fillRect(bx - 2, by - 2, 4, 4);
  }

  // ---------- 选人页（双光标） ----------
  function openSelect(mode, preset) {
    state.mode = mode === 'ai' ? 'ai' : mode === 'net' ? 'net' : '2p';
    state.picks = sanitizePicks(preset || store.lastPicks || [0, 7]);
    state.active = 0;
    state.stage = clamp(Number.isInteger(store.stage) ? store.stage : 0, 0, STAGE_DEFS.length - 1);
    selectWarn = '';
    setScreen('select');
    renderSelect();
  }

  function renderStagePicker() {
    const btns = $('stageBtns');
    if (!btns) return;
    const cur = clamp(Number.isInteger(state.stage) ? state.stage : 0, 0, STAGE_DEFS.length - 1);
    btns.innerHTML = STAGE_DEFS.map((s, i) => `<button class="stage-btn${i === cur ? ' active' : ''}" type="button" data-stage="${i}" aria-pressed="${i === cur ? 'true' : 'false'}">
        <b>${s.name}</b><small>${s.tag}</small>
      </button>`).join('');
    setText($('stagePickName'), STAGE_DEFS[cur].name);
    setText($('stagePickHint'), STAGE_DEFS[cur].hint);
  }

  // 选人页「死斗模式」规则条：联机加入者只读展示房主设定，其余情况读写本地配置。
  function currentDeathCfg() {
    if (state.mode === 'net' && state.net.role === 'guest' && state.net.connected) {
      const hr = state.net.hostRules;
      return hr ? { on: !!hr.death, hp: hr.maxHp, rounds: hr.rounds } : normalizeDeathCfg(null);
    }
    return normalizeDeathCfg(store.death);
  }

  function renderDeathBar() {
    const bar = $('deathBar');
    if (!bar) return;
    const guestLocked = state.mode === 'net' && state.net.role === 'guest' && state.net.connected;
    const cfg = currentDeathCfg();
    const rules = activeRules(cfg);
    const on = cfg.on;
    bar.classList.toggle('is-on', on);
    bar.classList.toggle('is-off', !on);
    bar.classList.toggle('is-locked', guestLocked);
    const tgl = $('btnDeathToggle');
    if (tgl) {
      tgl.setAttribute('aria-pressed', on ? 'true' : 'false');
      tgl.disabled = guestLocked;
      tgl.title = guestLocked ? '死斗规则由房主设定' : '';
    }
    const sub = guestLocked
      ? (on ? `房主设定 · 死斗：${cfg.hp} 血 / ${ROUND_NAMES[cfg.rounds]} / 无时限` : '房主设定 · 标准规则：100 血 / 60 秒 / 三局两胜')
      : (on ? `开启 · 无时限 · ${ROUND_NAMES[cfg.rounds]}（先胜 ${rules.winScore} 局）` : '关闭 · 标准规则：100 血 / 60 秒 / 三局两胜');
    setText($('deathSub'), sub);
    // 关闭时显示固定的标准规则（100 / 三局两胜），开启后才展示并允许调节自定义值。
    setText($('deathHpVal'), String(on ? cfg.hp : 100));
    setText($('deathRoundsVal'), on ? (ROUND_NAMES[cfg.rounds] || `${cfg.rounds} 局`) : '三局两胜');
    const hpIdx = DEATH_HP_STEPS.indexOf(cfg.hp);
    const rdIdx = DEATH_ROUND_STEPS.indexOf(cfg.rounds);
    const dis = (id, d) => { const b = $(id); if (b) b.disabled = !!d; };
    dis('btnHpMinus', guestLocked || !on || hpIdx <= 0);
    dis('btnHpPlus', guestLocked || !on || hpIdx >= DEATH_HP_STEPS.length - 1);
    dis('btnRoundsMinus', guestLocked || !on || rdIdx <= 0);
    dis('btnRoundsPlus', guestLocked || !on || rdIdx >= DEATH_ROUND_STEPS.length - 1);
  }

  function changeDeathCfg(action) {
    if (state.mode === 'net' && state.net.role === 'guest' && state.net.connected) return;
    const d = normalizeDeathCfg(store.death);
    let changed = true;
    if (action === 'toggle') d.on = !d.on;
    else if (action === 'hp-') { const i = DEATH_HP_STEPS.indexOf(d.hp); d.hp = DEATH_HP_STEPS[Math.max(0, i - 1)]; }
    else if (action === 'hp+') { const i = DEATH_HP_STEPS.indexOf(d.hp); d.hp = DEATH_HP_STEPS[Math.min(DEATH_HP_STEPS.length - 1, i + 1)]; }
    else if (action === 'rounds-') { const i = DEATH_ROUND_STEPS.indexOf(d.rounds); d.rounds = DEATH_ROUND_STEPS[Math.max(0, i - 1)]; }
    else if (action === 'rounds+') { const i = DEATH_ROUND_STEPS.indexOf(d.rounds); d.rounds = DEATH_ROUND_STEPS[Math.min(DEATH_ROUND_STEPS.length - 1, i + 1)]; }
    else changed = false;
    if (!changed) return;
    if (d.on === store.death.on && d.hp === store.death.hp && d.rounds === store.death.rounds) return;
    store.death = d;
    saveStore();
    if (state.mode === 'net' && state.net.connected && state.net.role === 'host') {
      netSend({ t: 'rules', rules: activeRules(d) });
      netHostAnnounce();
    }
    audio.play('tick');
    renderDeathBar();
  }

  const SKILL_AIR = [
    [["双棋封线", "一兵一后两枚棋子错位直飞，封住空中走线。"], ["王车护阵", "棋阵近身震开对手，同时掷出一枚穿透战车取前方。"], ["飞象过河", "左右斜射飞象与后棋两枚穿透棋子，交叉夹击。"], ["骑士冲阵", "掷出一枚大号骑士马棋重击对手，伤害高、击退远。"]],
    [["三连药雨", "高抛三瓶紫色试剂，抛物线接连砸向下方。"], ["烧瓶回旋", "甩出回旋试剂陀螺再补一瓶绿药水，同时自疗并获极短无敌。"], ["沸泡龙卷", "吹出两股沸泡龙卷与一瓶绿药，呈波浪线蜿蜒推进。"], ["试剂轰炸", "锁定对手前后四个落点空降四瓶试剂，两枚爆破两枚绿药。"]],
    [["号令齐发", "一柄穿透战矛配一支号令箭一前一后，压制空路。"], ["军旗震慑", "军旗一挥震开贴身对手，并掷出一面指挥旗直弹。"], ["三军齐进", "一柄金戟居中、两支号令箭护翼，三向穿透扇面齐射。"], ["君临突击", "霸体前冲近身挥斩并附短无敌，再高抛一枚王冠重物压顶。"]],
    [["唇枪舌剑", "一枚引号配一枚金引号，两连快射点倒对手。"], ["诡辩后撤", "自身后撤拉升躲开攻击，甩出一颗命中即炸的问号爆球。"], ["杠精三连", "两枚红引号夹一枚金引号，三向扇面连发压制。"], ["杠精闪现", "带短无敌向前瞬移换位，在原地留下惊叹爆球并补两枚金引号。"]],
    [["提灯渡人", "提一盏穿透灵灯照向前方，同时为自己回复少量生命。"], ["莲灯护梦", "补厚盾与短无敌护体，放出莲灯与灯灵两道曲射灵火。"], ["明灯三引", "一盏金灯带着两团灯灵火，高低错落仰角三连射。"], ["心灯引渡", "带短无敌向前冲身换位，同时洒出心灯与灯灵两道灵火。"]],
    [["四蝶游梦", "两只粉蝶与两只薄荷蝶上下翻飞，交错逼近空中对手。"], ["蓝蝶拥梦", "蝶阵震开近敌、回血补盾并附短无敌，再放飞两只蓝蝶。"], ["金薄荷双飞", "一只金蝶与一只薄荷蝶一高一低交缠游飞，双线夹击。"], ["庄周梦蝶", "振翅跃起前掠并附短无敌，五只紫蝶与薄荷蝶环绕周身飞散。"]],
    [["圣剑贯空", "掷出一柄穿透圣剑直取前方，剑身狭长贯穿整条直线。"], ["圣剑庇护", "圣剑光环震开近敌，自疗补盾附霸体短无敌并劈出一道剑气波。"], ["三圣剑雨", "一柄金圣剑居中、两颗剑星护翼，三件圣器扇面齐射。"], ["烈阳升剑", "借力腾空拉升身位，射出两道烈阳剑光与一颗剑星。"]],
    [["三只小风车", "放出三只旋转小风车蜿蜒前飞，封住前方空域。"], ["彩虹爆破", "放出两枚彩虹风车和两只彩气球，命中触发范围爆裂。"], ["热气球空投", "高抛四只热气球铺满抛物线，接连砸向下方地面。"], ["纸飞机突袭", "向前加速冲刺并连掷两架纸飞机、一只彩气球封位。"]],
    [["双尺量天", "先后掷出深蓝尺与金尺两把直尺，平直封住一线。"], ["钢印封条", "给自己补上一层护盾，同时掷出一枚穿透红印章盖压前方。"], ["后撤卡尺", "轻微后撤拉开身位，同时扇射一把卡尺与两把金尺。"], ["五金抛投", "高抛一枚钢栓压顶，同时平掷一把金尺封中路线。"]],
    [["空投药箱", "高抛一只医疗包砸向下方对手，同时给自己回血补盾。"], ["热可可安抚", "掷出一杯热可可，同时震开近身对手、回血补盾并附短无敌。"], ["缓降补给", "投下一只降落伞补给箱和一卷绷带，低速飘落封住下方。"], ["十字回旋镖", "甩出十字医疗回旋镖折返夹击，再补一发绷带直弹。"]],
    [["铁尺穿空", "掷出一把高速穿透精钢铁尺，直线贯穿前方。"], ["铁规裁定", "铁尺护体震开近身对手，并压出一枚重印铁尺弹。"], ["铁尺三连", "一把红铁尺领两把尺栓扇面齐射，封住上中下三路。"], ["总裁空降", "向前下方俯冲压进，同时砸出一枚穿透铁尺重锤与一枚铁尺弹。"]],
    [["下午茶投喂", "高抛一块草莓蛋糕切片和一枚茶杯蛋糕，抛物线砸向下方。"], ["蛋糕护体", "一枚完整大蛋糕高抛压顶，同时震开近敌、补盾并获短无敌。"], ["四连茶点", "两枚巧克力蛋糕切片配两枚茶杯蛋糕，四路错落连射。"], ["糖霜星雨", "撒出四颗游走的糖霜星，沿波浪弧线飘向对手。"]],
    [["电钻穿甲", "凌空掷出一枚穿透麻花电钻头，直线钻透前方。"], ["磁力钩索", "抛出磁力钩回旋镖折返抓位，再补射一枚铜合金钻头。"], ["双钻突进", "一枚钻矛与一枚铜钻头交错波动突进，钻开空中防线。"], ["电钻突刺", "带短无敌向前突进冲身，同时连射两枚金色合金钻头。"]],
    [["颜料泼洒", "三团颜料泼成一扇面（两团主色加一滴彩点），封住空域。"], ["大笔回旋", "掷出大号画笔笔触回旋镖，去回两段横扫空中。"], ["流彩飘带", "两条颜料飘带与一滴彩墨波浪飞行，轨迹交错封位。"], ["调色盘飞碟", "掷出高速旋转的穿透调色盘，同时补射一滴斜下颜料。"]],
    [["烈焰护体", "近身爆气震开对手，同时甩出一颗烈焰彗星直砸前方。"], ["滑板跳投", "腾空跃起的同时踢出滑板抛击，并投出一颗篮球。"], ["带球冲撞", "带极短无敌向前猛冲，连续向下扣出三颗篮球开路。"], ["烈焰回身踢", "向后拉开身位腾身踢出，一记穿透烈焰飞踢直取追兵。"]],
    [["沙锤飞掷", "掷出一只穿透沙锤直飞前方，压向远处对手。"], ["律动音浪", "放出一道音波环与一枚金音符，波浪轨迹压向对手。"], ["三连高音", "一枚音符与两枚金音符扇面齐发，三线封住空中走位。"], ["聚光谢幕", "后撤拉开距离并射出一颗穿透聚光星，自疗补盾附短无敌。"]],
    [["白羊三连角", "两只火羊角领一颗火星扇面顶出，冲击前方空域。"], ["羊角震波", "羊头怒顶震开贴身对手，并撞出一道烈焰火角波。"], ["岩浆天降", "在对手前后四个落点砸下四颗岩浆陨石，逼迫走位。"], ["白羊陨星冲", "带霸体无敌向下俯冲顶撞，同时高抛一颗火焰流星。"]],
    [["牛角碎石", "掷出一只牛角与一块岩石碎片，双重直弹压制前方。"], ["金牛顶盾", "厚盾霸体护体震开近敌附短无敌，同时推出一只金金牛角。"], ["巨岩投石", "抡起一块巨型岩石高抛砸向下方，重力抛物压制地面。"], ["蛮牛冲岩", "蛮牛般霸体冲撞近身顶人并附短无敌，再射出两根岩刺封位。"]],
    [["双子星芒", "一金一小两枚双子星一前一后连发直射。"], ["双星折返", "在前方空域召出一颗折返青星回旋夹击，同时直射一颗小双星。"], ["双刃四连", "四把双子短刃波浪式连飞，交叉切割空路。"], ["双子换位", "带短无敌向前瞬移换位，甩出双子连星与小星两枚穿透弹。"]],
    [["蟹钳双夹", "两只蟹钳夹着一颗水珠飞射，夹击空中对手。"], ["泡沫护壳", "震开近敌并附护盾与短无敌，同时吐出一枚飞行大水泡。"], ["潮汐暗涌", "推出一道低速潮汐波，接触目标时触发范围爆裂。"], ["蟹壳飞弹", "高抛一块硬蟹壳砸下方，再吐一颗水珠直射中路。"]],
    [["狮日三连", "两轮狮日圆盘夹着一颗日芒，三向扇面齐射。"], ["狮王裂爪", "狮爪气劲震开近身对手，再隔空抓出一道利爪劲风。"], ["日珥火雨", "一颗炽热日珥领着两颗日芒阶梯射出，压向对手。"], ["狮子流星", "高抛一颗巨型狮火流星，抛物线砸向下方地面。"]],
    [["麦叶四舞", "两片麦叶与两粒麦籽上下起伏，四路麦浪飘袭。"], ["丰收光环", "抛出麦穗花环回旋镖，同时震开近敌、回血补盾并附短无敌。"], ["圣羽麦浪", "两根白羽与两粒麦籽交错飞出，四线波浪轨迹覆盖前方。"], ["五束麦雨", "在对手前后五个落点高空投下五束麦穗，覆盖式轰炸。"]],
    [["天平审判", "掷出一架穿透天平直飞前方，压制空中走位。"], ["衡平护剑", "护剑震开近敌、补盾附霸体短无敌，同时掷出回旋天秤剑。"], ["镰羽双飞", "一把银色镰刀与一根天秤羽刃双双回旋，去回交错切割。"], ["裁决重剑", "掷出一柄巨型穿透裁决圣剑，横贯长空直取对手。"]],
    [["毒针双刺", "射出一根细毒针与一滴毒液，高速二连点射。"], ["蝎尾倒钩", "无敌近身反刺对手，同时甩出一根毒蝎倒钩重弹。"], ["三团毒瘴", "喷出三团游动毒雾，呈波浪轨迹逼近笼罩对手。"], ["毒叉突袭", "带短无敌向前疾掠突进，同时掷出一柄穿透剧毒鱼叉。"]],
    [["三星连珠", "两支星箭夹一支星羽箭，三箭连珠疾射而出。"], ["后跃火箭", "向后跃起拉开弓距，反手射出一支火箭与两支星羽箭。"], ["流星箭雨", "朝对手前后四个落点倾泻四支流星星箭，封锁闪避路线。"], ["射日神箭", "拉满弓弦射出一支巨型穿透太阳神箭，贯穿前方空域。"]],
    [["三叉戟浪", "两支三叉戟与一颗浪花弹扇面齐投，压制前方。"], ["海螺号角", "护体震开近敌、补盾附霸体短无敌，同时甩出回旋海螺。"], ["深海沉岩", "高抛一块深海重岩砸向下方，重力抛物压制地面。"], ["摩羯破浪", "破浪前冲近身斩击劈飞对手，同时斩出一道海冠浪刃。"]],
    [["星瓶洒水", "一只星瓶领着两颗水冰星高低错落泼洒而出。"], ["银河倒流", "掷出银河旋涡回旋镖倒卷折返，同时震开近敌补盾并附短无敌。"], ["四星天降", "在对手周围四个落点高空降下四颗水瓶星，封锁退路。"], ["三冰晶星", "三颗冰晶星前后错位高速连射，三线封锁空中走位。"]],
    [["锦鲤逐星", "一条粉锦鲤追着一颗梦星游出去，一鱼一星上下追逐。"], ["梦境泡影", "吹出梦境泡泡回旋镖封退路，同时震开近敌、回血补盾附短无敌。"], ["双鱼四游", "两条蓝锦鲤与两颗梦星四路交错游飞，上下包抄对手。"], ["双鱼同心箭", "射出一支穿透双鱼同心箭，双鱼首尾相衔直贯前方。"]]
  ];

  function renderDossier(i) {
    const type = state.picks[i];
    const meta = CHARS[type];
    const g = GROUPS[groupIndexForType(type)];
    const el = $('dossier' + i);
    if (!el) return;
    el.classList.toggle('active', state.active === i);
    el.style.setProperty('--g', g.color);
    el.style.setProperty('--g-soft', g.soft);
    el.style.setProperty('--g-ink', g.ink);
    const img = $('pickImg' + i);
    img.src = CHAR_SRC[type];
    img.alt = meta.code + ' ' + meta.name;
    setSpriteFacing(img, type, i === 0);
    setText($('pickGroup' + i), g.full);
    setText($('pickCode' + i), meta.code);
    setText($('pickName' + i), meta.name);
    setText($('pickNick' + i), meta.nick || '');
    setText($('pickTagline' + i), meta.tagline);
    const sk = SKILLS[type];
    setText($('skillName' + i), sk.name + ' / ' + sk.ult);
    const jNames = J_CHAIN_NAMES[type] || J_CHAIN_NAMES[0];
    setText($('skillDesc' + i), sk.desc + ' ' + sk.branch + ' ' + (sk.third || '') + ' 普攻' + jNames.length + '段：' + jNames.join('›') + '。 ' + (sk.fourth || '') + ' W/↑+I（P2 ↑+5）半气超杀「' + (sk.ult2 || '') + '」（50气/觉醒40气）：' + (sk.ult2Desc || '') + ' S/↓+I（P2 ↓+5）满气极意「' + (sk.ult3 || '') + '」（100气）：' + (sk.ult3Desc || ''));
    const airRows = SKILL_AIR[type] || SKILL_AIR[0];
    const airLabels = ['空中 U', '空中 W/↑+U', '空中 S/↓+U', '空中 L+U'];
    const airListEl = $('airSkillList' + i);
    if (airListEl) airListEl.innerHTML = airRows.map((row, ai) =>
      `<li><b class="air-key">${airLabels[ai]}</b><strong>「${row[0]}」</strong><span>${row[1]}</span></li>`
    ).join('');
    if (isTouchMode()) {
      const who = i === 0 ? '红框' : (state.mode === 'ai' ? 'CPU 蓝框' : '蓝框');
      setText($('pickHint' + i), state.active === i ? '选角中 · 点下方图鉴' : `点此切到${who}`);
    } else {
      setText($('pickHint' + i), i === 0 ? 'WASD 控红框' : (state.mode === 'ai' ? '方向键 控蓝框 · CPU' : '方向键 控蓝框'));
    }

    const statsEl = $('stats' + i);
    statsEl.innerHTML = STAT_DEFS.map((sd) => {
      const v = wasm.get_stat(type, sd.key);
      const pct = clamp(0.5 + (v - 1) * 3.2, 0.28, 0.95);
      const n = clamp(Math.round(pct * 10), 3, 10);
      let blocks = '';
      for (let b = 0; b < 10; b++) blocks += `<i class="${b < n ? 'on' : ''}"></i>`;
      return `<div class="stat-row"><span class="sl">${sd.label}</span><span class="stat-blocks" aria-hidden="true">${blocks}</span><span class="sv">${Math.round(v * 100)}</span></div>`;
    }).join('');
  }

  function renderSelect() {
    if (!wasm) return;
    const mode = state.mode;
    $$('.seg-btn').forEach((b) => {
      const on = b.dataset.mode === mode;
      b.classList.toggle('active', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    const netPanel = $('netPanel'); if (netPanel) netPanel.hidden = mode !== 'net';
    if (mode !== 'net') {
      netSearchStop();
      const rp = $('netRooms'); if (rp) rp.hidden = true;
      if (state.net.role || state.net.connected || NET.pc) netDisconnect(true);
    }
    if (mode === 'net') state.active = state.net.localSide;
    setText($('selectTitle'), mode === 'ai' ? '挑一个对手，也挑一个自己' : '选择你的小人');
    setText($('pickFlag0'), 'P1');
    setText($('pickRole0'), mode === 'net' ? '房主 · 红框' : '玩家一');
    setText($('pickFlag1'), mode === 'ai' ? 'CPU' : 'P2');
    setText($('pickRole1'), mode === 'ai' ? '电脑对手' : (mode === 'net' ? '对手 · 蓝框' : '玩家二'));
    if (isTouchMode()) {
      setText($('rosterTip'), '点上方红框 / 蓝框切换要改的选手，再点下方图鉴里的角色。');
    } else {
      setText($('rosterTip'), mode === 'ai'
        ? 'P1 用 WASD 移动红框选自己，方向键移动蓝框替电脑选角；也可以点上方卡片后点头像改选。'
        : mode === 'net'
          ? '房主控红框、加入者控蓝框；点图鉴填入自己一侧，选人实时同步给对手。'
          : 'P1 用 WASD 移动红框，P2 用方向键移动蓝框；也可以点上方卡片后点头像改选。');
    }

    renderStagePicker();
    renderDeathBar();
    renderDossier(0);
    renderDossier(1);

    const roster = $('roster');
    let html = '';
    CHARS.forEach((c, i) => {
      const g = GROUPS[groupIndexForType(i)];
      const isP1 = state.picks[0] === i;
      const isP2 = state.picks[1] === i;
      let sel = '';
      let badge = '';
      if (isP1) {
        sel += ' selected-p1 cur-p1';
        badge += '<span class="rc-badge">P1</span>';
      }
      if (isP2) {
        sel += ' selected-p2 cur-p2';
        badge += `<span class="rc-badge p2">${mode === 'ai' ? 'CPU' : 'P2'}</span>`;
      }
      const pressed = (isP1 || isP2) ? 'true' : 'false';
      html += `<button class="roster-card${sel}" type="button" data-type="${i}" style="--g:${g.color};--g-soft:${g.soft};--g-ink:${g.ink}" aria-pressed="${pressed}" aria-label="${c.code} ${c.name}${isP1 ? '，P1 红框选中' : ''}${isP2 ? '，' + (mode === 'ai' ? 'CPU' : 'P2') + ' 蓝框选中' : ''}">
        ${badge}
        <span class="rc-portrait"><img src="${CHAR_SRC[i]}" alt="" width="80" height="80"></span>
        <span class="rc-code">${c.code}</span>
        <span class="rc-name">${c.name}</span>
      </button>`;
    });
    roster.innerHTML = html;
    const pf = state.pickFilter || 'all';
    $$('.pick-filter-btn').forEach((b) => {
      const on = b.dataset.filter === pf;
      b.classList.toggle('active', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    setText($('rosterHeading'), pf === 'mbti' ? '16 型人格图鉴' : (pf === 'zodiac' ? '十二星座图鉴 · 黄道十二宫' : '全角色图鉴 · 28 位'));
    CHARS.forEach((c, i) => {
      const card = roster.children[i];
      if (!card) return;
      const show = pf === 'all' || (pf === 'mbti' ? i < 16 : (i >= 16 && i < 28));
      card.hidden = !show;
    });
    renderAssistPicker();

    const note = $('selectNote');
    if (selectWarn) {
      note.textContent = selectWarn;
      note.classList.add('warn');
    } else {
      note.classList.remove('warn');
      if (isTouchMode()) {
        note.textContent = `点角色卡会填入当前框：红框 P1，蓝框 ${mode === 'ai' ? 'CPU' : 'P2'}；两框不能同型，选好后点「进入擂台」。`;
      } else {
        const msg = mode === 'ai'
          ? '红框 P1：WASD 选你；蓝框 CPU：方向键替电脑选。两框不能落在同一型，按 Enter、J 或 1 进入擂台。'
          : '红框 P1：WASD 选角；蓝框 P2：方向键选角。两框不能落在同一型，按 Enter、J 或 1 进入擂台。';
        note.textContent = msg;
      }
    }
  }

  function chooseAssist(side, sin) {
    const sIdx = side ? 1 : 0;
    const k = ((Number(sin) | 0) % 7 + 7) % 7;
    state.assists[sIdx] = k;
    store.assists = [state.assists[0], state.assists[1]];
    saveStore();
    if (state.mode === 'net' && state.net.connected) netSend({ t: 'assist', side: sIdx, sin: k });
    audio.play('tick');
    renderSelect();
  }

  function renderAssistPicker() {
    if (!SIN_SRC[0]) SINS.forEach((s, k) => { const el = $('asset-' + s.code); SIN_SRC[k] = el ? el.src : ''; });
    for (let i = 0; i < 2; i++) {
      const grid = $('sinGrid' + i);
      if (!grid) continue;
      if (grid.children.length !== 7) {
        grid.innerHTML = SINS.map((sn, k) =>
          `<button class="sin-card" type="button" data-side="${i}" data-sin="${k}" aria-pressed="false" aria-label="选择${sn.name}援助：${sn.short}"><img src="${SIN_SRC[k]}" alt="" width="80" height="80"><span>${sn.name}</span><b>${sn.cd}s</b></button>`
        ).join('');
      }
      const sel = state.assists[i] % 7;
      for (let k = 0; k < 7; k++) {
        const btn = grid.children[k];
        const on = k === sel;
        btn.classList.toggle('on', on);
        btn.setAttribute('aria-pressed', on ? 'true' : 'false');
      }
      const sn = SINS[sel];
      setText($('assistSlotTitle' + i), i === 0 ? 'P1 援助' : (state.mode === 'ai' ? 'CPU 援助' : 'P2 援助'));
      setText($('assistSlotKey' + i), i === 0
        ? '战斗按 E / H 召唤 · 选人按 Q 切换'
        : (state.mode === 'ai' ? '电脑低频召唤（开局 8.5s 后、间隔 ≥14.5s）· 选人按 7 切换' : '战斗按 7 / 9 召唤 · 选人按 7 切换'));
      const sum = $('sinSummary' + i);
      if (sum) sum.innerHTML = `<b>${sn.name} · ${sn.short} · CD ${sn.cd}s</b>｜${sn.desc}`;
    }
  }

  function pickFilterBounds() {
    const pf = state.pickFilter || 'all';
    if (pf === 'zodiac') return { base: 16, count: 12, rows: 3 };
    if (pf === 'mbti') return { base: 0, count: 16, rows: 4 };
    return { base: 0, count: 28, rows: 7 };
  }

  function moveCursor(side, dr, dc, silent) {
    if (state.screen !== 'select' || !wasm) return false;
    if (state.mode === 'net' && state.net.connected) side = state.net.localSide;
    const pb = pickFilterBounds();
    const cur = state.picks[side];
    let lcur = cur - pb.base;
    if (lcur < 0 || lcur >= pb.count) {
      // 切换筛选后旧选中不在池内时，第一次按键直接吸附进当前筛选池。
      const candidates = [];
      for (let k = 0; k < pb.count; k++) candidates.push(pb.base + k);
      const nextSnap = candidates.find((t) => t !== state.picks[1 - side]) ?? pb.base;
      state.picks[side] = nextSnap;
      state.active = side;
      selectWarn = '';
      store.lastPicks = [state.picks[0], state.picks[1]];
      saveStore();
      if (state.mode === 'net' && state.net.connected) netSend({ t: 'pick', side, type: state.picks[side] });
      if (!silent) audio.play('tick');
      renderSelect();
      return true;
    }
    const row = Math.floor(lcur / 4), col = lcur % 4;
    const nr = row + dr, nc = col + dc;
    if (nr < 0 || nr >= pb.rows || nc < 0 || nc > 3) return false;
    const next = pb.base + nr * 4 + nc;
    if (next === state.picks[1 - side] || next === cur) return false;
    state.picks[side] = next;
    state.active = side;
    selectWarn = '';
    store.lastPicks = [state.picks[0], state.picks[1]];
    saveStore();
    if (state.mode === 'net' && state.net.connected) netSend({ t: 'pick', side, type: next });
    if (!silent) audio.play('tick');
    renderSelect();
    return true;
  }

  function chooseType(type) {
    if (!validType(type) || !wasm) return;
    const active = state.mode === 'net' && state.net.connected ? state.net.localSide : state.active;
    const other = 1 - active;
    if (type === state.picks[other]) {
      const owner = other === 0 ? 'P1' : (state.mode === 'ai' ? 'CPU' : 'P2');
      selectWarn = `${CHARS[type].code} ${CHARS[type].name} 已被 ${owner} 的${other === 0 ? '红框' : '蓝框'}占着，换一个吧。`;
      audio.play('error');
      renderSelect();
      return;
    }
    state.picks[active] = type;
    selectWarn = '';
    store.lastPicks = [state.picks[0], state.picks[1]];
    store.lastMode = state.mode;
    saveStore();
    if (state.mode === 'net' && state.net.connected) netSend({ t: 'pick', side: active, type });
    audio.play('click');
    renderSelect();
  }

  function randomPick() {
    const active = state.mode === 'net' && state.net.connected ? state.net.localSide : state.active;
    const other = 1 - active;
    const options = [];
    const pb = pickFilterBounds();
    for (let i = pb.base; i < pb.base + pb.count; i++) if (i !== state.picks[other]) options.push(i);
    const pick = options[Math.floor(Math.random() * options.length)];
    state.picks[active] = pick;
    selectWarn = '';
    store.lastPicks = [state.picks[0], state.picks[1]];
    saveStore();
    if (state.mode === 'net' && state.net.connected) netSend({ t: 'pick', side: active, type: pick });
    audio.play('click');
    renderSelect();
  }

  // ---------- 对战初始化与 HUD ----------
  function buildGuides() {
    const ai = state.matchMode === 'ai';
    const t0 = state.matchPicks && state.matchPicks[0] != null ? state.matchPicks[0] : state.picks[0];
    const t1 = state.matchPicks && state.matchPicks[1] != null ? state.matchPicks[1] : state.picks[1];
    const jc0 = getJChainLenCached(t0), jc1 = getJChainLenCached(t1);
    $('guideWrap0').innerHTML = '<span class="kg-side p1">P1</span>' +
      '<span class="kg-group"><kbd>A/D</kbd>移动</span>' +
      '<span class="kg-group"><kbd>K</kbd>跳</span>' +
      '<span class="kg-group"><kbd>S</kbd>防御</span>' +
      '<span class="kg-group"><kbd>J</kbd>' + jc0 + '段连段</span>' +
      '<span class="kg-group"><kbd>W+J</kbd>上挑</span>' +
      '<span class="kg-group"><kbd>S+J</kbd>扫堂</span>' +
      '<span class="kg-group"><kbd>L</kbd>冲刺/受身</span>' +
      '<span class="kg-group"><kbd>L+J</kbd>冲斩</span>' +
      '<span class="kg-group"><kbd>U</kbd>技能</span>' +
      '<span class="kg-group"><kbd>W+U</kbd>二技</span>' +
      '<span class="kg-group"><kbd>S+U</kbd>三技</span>' +
      '<span class="kg-group"><kbd>L+U</kbd>四技</span>' +
      '<span class="kg-group"><kbd>S+K</kbd>下穿</span>' +
      '<span class="kg-group"><kbd>W+L</kbd>幽腾</span>' +
      '<span class="kg-group"><kbd>S+L</kbd>幽步</span>' +
      '<span class="kg-group"><kbd>I</kbd>必杀</span>' +
      '<span class="kg-group"><kbd>W+I</kbd>超杀</span>' +
      '<span class="kg-group"><kbd>S+I</kbd>极意</span>' +
      '<span class="kg-group"><kbd>O</kbd>替身/灵爆</span>' +
      '<span class="kg-group"><kbd>E</kbd>援助</span>' +
      '<span class="assist-chip" id="assistStatus0">援助 就绪</span>' +
      '<span class="skill-status" id="skillStatus0">技能 就绪</span>';
    $('guideWrap1').innerHTML = ai
      ? '<span class="kg-side p2">CPU</span><span class="kg-group">自动对战 · 援助约 14.5s 一次</span><span class="assist-chip" id="assistStatus1">援助 就绪</span><span class="skill-status" id="skillStatus1">技能 就绪</span>'
      : '<span class="kg-side p2">P2</span>' +
        '<span class="kg-group"><kbd>←/→</kbd>移动</span>' +
        '<span class="kg-group"><kbd>2</kbd>跳</span>' +
        '<span class="kg-group"><kbd>↓</kbd>防御</span>' +
        '<span class="kg-group"><kbd>1</kbd>' + jc1 + '段连段</span>' +
        '<span class="kg-group"><kbd>↑+1</kbd>上挑</span>' +
        '<span class="kg-group"><kbd>↓+1</kbd>扫堂</span>' +
        '<span class="kg-group"><kbd>3</kbd>冲刺/受身</span>' +
        '<span class="kg-group"><kbd>3+1</kbd>冲斩</span>' +
        '<span class="kg-group"><kbd>4</kbd>技能</span>' +
        '<span class="kg-group"><kbd>↑+4</kbd>二技</span>' +
        '<span class="kg-group"><kbd>↓+4</kbd>三技</span>' +
        '<span class="kg-group"><kbd>3+4</kbd>四技</span>' +
        '<span class="kg-group"><kbd>↓+2</kbd>下穿</span>' +
        '<span class="kg-group"><kbd>↑+3</kbd>幽腾</span>' +
        '<span class="kg-group"><kbd>↓+3</kbd>幽步</span>' +
        '<span class="kg-group"><kbd>5</kbd>必杀</span>' +
        '<span class="kg-group"><kbd>↑+5</kbd>超杀</span>' +
        '<span class="kg-group"><kbd>↓+5</kbd>极意</span>' +
        '<span class="kg-group"><kbd>6</kbd>替身/灵爆</span>' +
        '<span class="kg-group"><kbd>7</kbd>援助</span>' +
        '<span class="assist-chip" id="assistStatus1">援助 就绪</span>' +
        '<span class="skill-status" id="skillStatus1">技能 就绪</span>';
  }

  function setupBattleHud() {
    const rules = state.matchRules || activeRules();
    for (let i = 0; i < 2; i++) {
      const type = state.matchPicks[i];
      const meta = CHARS[type];
      const g = GROUPS[groupIndexForType(type)];
      $('hudImg' + i).src = CHAR_SRC[type];
      setSpriteFacing($('hudImg' + i), type, i === 0);
      $('hudImg' + i).alt = meta.code + ' ' + meta.name;
      setText($('hudCode' + i), meta.code);
      setText($('hudName' + i), meta.name);
      setText($('hudRole' + i), i === 0 ? 'P1' : (state.matchMode === 'ai' ? '电脑' : 'P2'));
      const awakenTag = $('awakenTag' + i);
      if (awakenTag) awakenTag.hidden = true;

      const hpMeter = $('hpMeter' + i);
      hpMeter.style.setProperty('--g', g.color);
      hpMeter.innerHTML = '<i class="blk"></i>'.repeat(25);
      hpBlocks[i] = $$('.blk', hpMeter);
      hpMeter.classList.remove('low');
      hpMeter.setAttribute('aria-valuemax', String(rules.maxHp));
      hpMeter.setAttribute('aria-valuenow', String(rules.maxHp));

      const enMeter = $('energyMeter' + i);
      enMeter.innerHTML = '<i class="blk"></i>'.repeat(10);
      enBlocks[i] = $$('.blk', enMeter);
      enMeter.classList.remove('full');
      enMeter.setAttribute('aria-valuenow', '0');
      const stMeter = $('staminaMeter' + i);
      if (stMeter) {
        stMeter.innerHTML = '<i class="blk"></i>'.repeat(20);
        stBlocks[i] = $$('.blk', stMeter);
        stMeter.classList.remove('low');
        stMeter.setAttribute('aria-valuenow', '100');
      }
      setText($('staminaTxt' + i), '耐力100');
      const stTxt = $('staminaTxt' + i);
      if (stTxt) stTxt.classList.remove('low');
      const enLabel = $('energyLabel' + i);
      enLabel.classList.remove('full');
      setText(enLabel, '能量 0');
      setText($('hpNum' + i), String(rules.maxHp));

      const pipsEl = $('pips' + i);
      pipsEl.innerHTML = '<i></i>'.repeat(Math.max(1, rules.winScore));
      scorePips[i] = $$('i', pipsEl);
    }
    buildGuides();
    const skBtn = $('tbtnSkill');
    if (skBtn) skBtn.classList.remove('is-cooling');
    ['tbtnUlt', 'tbtnBurst'].forEach((id) => { const b = $(id); if (b) b.classList.remove('is-ready'); });
    setText($('touchSkillSub'), '就绪');
    setText($('touchUltSub'), '0%');
    setText($('touchBurstSub'), '0%');
    const asBtn = $('tbtnAssist');
    if (asBtn) asBtn.classList.remove('is-cooling', 'is-live');
    setText($('touchAssistSub'), (SINS[state.assists[0] % 7] || SINS[0]).name);
  }

  function startMatch(picks, mode, opts) {
    if (!wasm) return;
    opts = opts || {};
    state.matchPicks = sanitizePicks(picks);
    state.matchMode = mode === 'ai' ? 'ai' : mode === 'net' ? 'net' : '2p';
    const rules = normalizeMatchRules(opts.rules || activeRules());
    state.matchRules = rules;
    if (state.matchMode !== 'net' || state.net.role !== 'guest') {
      if (realWasm) wasm = realWasm;
    }
    state.picks = [state.matchPicks[0], state.matchPicks[1]];
    if (Array.isArray(opts.assists)) state.assists = [opts.assists[0] % 7, opts.assists[1] % 7];
    if (Number.isInteger(opts.stage)) state.stage = clamp(opts.stage, 0, STAGE_DEFS.length - 1);
    store.lastPicks = [state.picks[0], state.picks[1]];
    store.lastMode = state.matchMode;
    saveStore();

    const seed = Number.isInteger(opts.seed) ? opts.seed : (((Date.now() & 0xffffffff) ^ Math.floor(Math.random() * 0xffffffff)) >>> 0) || 1;
    if (typeof wasm.set_rules === 'function') wasm.set_rules(rules.maxHp, rules.winScore, rules.death ? 1 : 0);
    wasm.init_match(state.matchPicks[0], state.matchPicks[1], state.matchMode === 'ai' ? 1 : 0, seed);
    const stage = clamp(Number.isInteger(state.stage) ? state.stage : 0, 0, STAGE_DEFS.length - 1);
    state.stage = stage;
    store.stage = stage;
    if (typeof wasm.set_stage === 'function') wasm.set_stage(stage);
    if (typeof wasm.set_assist === 'function') {
      wasm.set_assist(0, state.assists[0] % 7);
      wasm.set_assist(1, state.assists[1] % 7);
    }
    state.net.snap = { f: [[], []], phase: 0, hitstop: 0, score: [0, 0], total: 0, rounds: 0, winner: -1, reason: 0, roundWinner: -1, ev: 0 };
    state.net.netEv = 0;
    if (state.matchMode === 'net' && state.net.role === 'guest') guestBindWasm();
    state.bgCanvas = null;

    state.paused = false;
    state.qaFreeze = false;
    state.keys.clear();
    clearTouchControls();
    const battleEl = $('screen-battle');
    if (battleEl) battleEl.classList.remove('is-paused');
    state.fx = [];
    state.rings = [];
    state.floaters = [];
    state.castCallouts = [];
    state.slashEchoes = [];
    state.runDustT = [0, 0];
    state.tickPrev = [null, null];
    state.cutin = { life: 0, max: 0.86, type: 0, owner: 0, name: '' };
    state.flash = { life: 0, max: 0.14, color: COLORS.cream, main: COLORS.red };
    state.shake = 0;
    state.impact.life = 0;
    state.lastPhase = -1;
    state.lastCalloutText = '';
    state.matchRecorded = false;
    state.result = null;
    state.hpPrev = [rules.maxHp, rules.maxHp];
    state.hpLag = [rules.maxHp, rules.maxHp];
    state.awakenSeen = [false, false];
    state.bounceSeen = [0, 0];
    state.coverHpPrev = [0, 0];
    state.boltFlashPrev = 0;
    state.acc = 0;
    state.lastFrame = performance.now();

    if (!canvas) canvas = $('arenaCanvas');
    if (canvas) {
      canvas.width = STAGE_W;
      canvas.height = STAGE_H;
      ctx = canvas.getContext('2d');
      if (ctx) ctx.imageSmoothingEnabled = false;
    }
    state.bgCanvas = null;
    buildStageBackground();
    resetCamera();

    setupBattleHud();
    $('pausePanel').hidden = true;
    $('btnPause').textContent = '暂停';
    $('callout').className = 'callout';
    $('roundBanner').classList.remove('show');
    setText($('battleTimer'), rules.death ? '--:--' : '01:00');
    setText($('battleRound'), roundLabel(1, state.stage, rules));
    setText($('fightStatus'), `${STAGE_DEFS[state.stage].name} · ${STAGE_DEFS[state.stage].tag} · ${rules.death ? `死斗 ${rules.maxHp}血 · ${ROUND_NAMES[rules.rounds]}` : '三局两胜'}`);
    setScreen('battle');

    const rival = state.matchMode === 'ai' ? '电脑的' : '';
    announce(`${CHARS[state.matchPicks[0]].name} 对阵 ${rival}${CHARS[state.matchPicks[1]].name}，准备开局`);
    requestAnimationFrame(() => {
      resizeArena();
      startLoop();
      acquireWakeLock();
    });
  }

  // ---------- 战斗循环与输入 ----------
  function feedInputs() {
    if (!wasm) return;
    const rawK = (code) => state.keys.has(code);
    const k = (code) => rawK(code) || tapLatch.has(code);
    const any = (...codes) => (codes.some((c) => k(c)) ? 1 : 0);
    const dx0 = (rawK('KeyD') ? 1 : 0) - (rawK('KeyA') ? 1 : 0);
    wasm.set_input(
      0, dx0,
      k('KeyK') ? 1 : 0,
      k('KeyS') ? 1 : 0,
      k('KeyJ') ? 1 : 0,
      k('KeyU') ? 1 : 0,
      k('KeyL') ? 1 : 0,
      k('KeyI') ? 1 : 0,
      k('KeyO') ? 1 : 0,
      k('KeyW') ? 1 : 0,
    );
    if (state.matchMode === '2p') {
      const dx1 = (rawK('ArrowRight') ? 1 : 0) - (rawK('ArrowLeft') ? 1 : 0);
      wasm.set_input(
        1, dx1,
        any('Digit2', 'Numpad2'),
        k('ArrowDown') ? 1 : 0,
        any('Digit1', 'Numpad1'),
        any('Digit4', 'Numpad4'),
        any('Digit3', 'Numpad3'),
        any('Digit5', 'Numpad5'),
        any('Digit6', 'Numpad6'),
        k('ArrowUp') ? 1 : 0,
      );
    } else if (state.matchMode === 'net') {
      if (state.net.role === 'host') {
        const r = state.net.remote || [0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
        wasm.set_input(1, r[0], r[1], r[2], r[3], r[4], r[5], r[6], r[7], r[8]);
      } else {
        netSend({ t: 'input', inp: netLocalInput() });
        wasm.set_input(1, 0, 0, 0, 0, 0, 0, 0, 0, 0);
      }
    } else {
      wasm.set_input(1, 0, 0, 0, 0, 0, 0, 0, 0, 0);
    }
    if (typeof wasm.set_assist_btn === 'function') {
      wasm.set_assist_btn(0, any('KeyE', 'KeyH'));
      const a1 = state.matchMode === '2p'
        ? any('Digit7', 'Numpad7', 'Digit9', 'Numpad9')
        : (state.matchMode === 'net' && state.net.role === 'host') ? (state.net.remote ? state.net.remote[9] : 0) : 0;
      wasm.set_assist_btn(1, a1);
    }
    tapLatch.clear(); // 本 tick 已消费；下一 tick 若仍未按住则回到释放态，不重复触发上升沿
  }

  function releaseInputs() {
    tapLatch.clear();
    if (!wasm) return;
    wasm.set_input(0, 0, 0, 0, 0, 0, 0, 0, 0, 0);
    wasm.set_input(1, 0, 0, 0, 0, 0, 0, 0, 0, 0);
    if (typeof wasm.set_assist_btn === 'function') {
      wasm.set_assist_btn(0, 0);
      wasm.set_assist_btn(1, 0);
    }
  }

  // ================= 局域网联机（WebRTC 数据通道 + 房间匹配大厅 + 手动信令备用） =================
  // 匹配大厅用公共 MQTT-over-WebSocket 转发：房主点「创建房间」后每 2 秒在大厅公告（retained），
  // 其他玩家点「搜索房间」列出正在开房的房间，点「加入」即经大厅自动交换 WebRTC 信令；
  // 数据通道打通后立刻关闭大厅连接，对战输入与快照全程点对点直连。
  const NET = {
    pc: null, dc: null, iceBuf: [],
    hostId: '', guestId: '', offerFor: 0, offerBusy: false, offerQueue: 0, lastOfferAt: 0,
    mq: null, mqBrokerIdx: 0, mqRetry: 0, hb: null,
    search: null, searchToken: null, searchTimer: 0, searchInterval: 0,
    joinTimer: 0, joinUntil: 0,
  };
  const NET_BROKERS = ['wss://broker.emqx.io:8084/mqtt', 'wss://test.mosquitto.org:8081/mqtt'];
  const NET_TOPIC = 'mbtiarena/v2';
  const NET_CODE_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const NET_TE = new TextEncoder();
  const NET_TD = new TextDecoder();

  function netTopic() { return NET_TOPIC + '/' + Array.prototype.slice.call(arguments).join('/'); }
  function netText(s) { return NET_TE.encode(String(s == null ? '' : s)); }
  function netEsc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }
  function netNewCode() {
    let s = '';
    for (let i = 0; i < 4; i++) s += NET_CODE_CHARS[Math.floor(Math.random() * NET_CODE_CHARS.length)];
    return s;
  }
  function netNewId(prefix) { return prefix + '_' + Math.random().toString(36).slice(2, 10); }
  function netU16(n) { return [(n >> 8) & 0xff, n & 0xff]; }
  function netVarLen(n) { const out = []; do { let b = n % 128; n = Math.floor(n / 128); if (n > 0) b |= 0x80; out.push(b); } while (n > 0); return out; }
  function netMqStr(s) { const b = netText(s); const out = new Array(2 + b.length); out[0] = (b.length >> 8) & 0xff; out[1] = b.length & 0xff; for (let i = 0; i < b.length; i++) out[2 + i] = b[i]; return out; }
  function netMqFrame(first, body) {
    const v = netVarLen(body.length);
    const out = new Uint8Array(1 + v.length + body.length);
    out[0] = first;
    out.set(v, 1);
    out.set(body, 1 + v.length);
    return out;
  }

  // 极简 MQTT 3.1.1 over WebSocket 客户端（QoS0、clean session、支持 retain）：只够大厅公告与信令转发。
  function netMqConnect(url, onMsg, onClose) {
    return new Promise((resolve, reject) => {
      let ws;
      try { ws = new WebSocket(url, 'mqtt'); } catch (err) { reject(err); return; }
      ws.binaryType = 'arraybuffer';
      const client = {
        url, closing: false, ready: false, pid: 1, ping: 0, timer: 0,
        subscribe(filter) {
          if (ws.readyState !== 1) return;
          ws.send(netMqFrame(0x82, netU16(client.pid++).concat(netMqStr(filter), [0])));
        },
        publish(topic, text, retain) {
          if (ws.readyState !== 1) return;
          const t = netText(topic), p = netText(text || '');
          const body = new Uint8Array(2 + t.length + p.length);
          body[0] = (t.length >> 8) & 0xff;
          body[1] = t.length & 0xff;
          body.set(t, 2);
          body.set(p, 2 + t.length);
          ws.send(netMqFrame(0x30 | (retain ? 1 : 0), body));
        },
        close() {
          clearInterval(client.ping); clearTimeout(client.timer);
          try { if (ws.readyState === 1) ws.send(new Uint8Array([0xe0, 0x00])); } catch (_) { /* ignore */ }
          try { ws.close(); } catch (_) { /* ignore */ }
        },
      };
      let settled = false, buf = new Uint8Array(0);
      const settleFail = (err) => {
        if (settled) return;
        settled = true; clearTimeout(client.timer); clearInterval(client.ping);
        try { ws.close(); } catch (_) { /* ignore */ }
        reject(err || new Error('mqtt error'));
      };
      client.timer = setTimeout(() => settleFail(new Error('mqtt timeout')), 7000);
      ws.onopen = () => {
        const cid = 'mbta_' + Math.random().toString(36).slice(2, 10);
        const body = netMqStr('MQTT').concat([4, 0x02, 0x00, 0x3c], netMqStr(cid));
        ws.send(netMqFrame(0x10, body));
        client.ping = setInterval(() => { if (ws.readyState === 1) ws.send(new Uint8Array([0xc0, 0x00])); }, 25000);
      };
      ws.onmessage = (ev) => {
        let chunk;
        try { chunk = ev.data instanceof ArrayBuffer ? new Uint8Array(ev.data) : new Uint8Array(ev.data.buffer || ev.data); } catch (_) { return; }
        const next = new Uint8Array(buf.length + chunk.length);
        next.set(buf); next.set(chunk, buf.length); buf = next;
        while (buf.length >= 2) {
          const first = buf[0], type = first >> 4, flags = first & 0x0f;
          let mult = 1, len = 0, i = 1, done = false;
          for (; i < buf.length && i <= 4; i++) {
            len += (buf[i] & 0x7f) * mult; mult *= 128;
            if ((buf[i] & 0x80) === 0) { done = true; i++; break; }
          }
          if (!done || buf.length < i + len) break;
          const body = buf.subarray(i, i + len);
          buf = buf.slice(i + len);
          if (type === 2) {
            clearTimeout(client.timer);
            if (body[1] === 0) { settled = true; client.ready = true; resolve(client); }
            else settleFail(new Error('connack ' + body[1]));
          } else if (type === 3) {
            const qos = (flags >> 1) & 3;
            const tl = (body[0] << 8) | body[1];
            const topic = NET_TD.decode(body.subarray(2, 2 + tl));
            let off = 2 + tl;
            if (qos > 0) off += 2;
            const payload = NET_TD.decode(body.subarray(off));
            try { onMsg(topic, payload); } catch (_) { /* ignore */ }
          }
        }
      };
      ws.onerror = () => settleFail(new Error('ws error'));
      ws.onclose = () => {
        clearTimeout(client.timer); clearInterval(client.ping);
        if (!settled) { settled = true; reject(new Error('ws closed')); return; }
        client.ready = false;
        if (onClose && !client.closing) { try { onClose(); } catch (_) { /* ignore */ } }
      };
    });
  }

  async function netMqPoolConnect(onMsg, onClose) {
    let lastErr = null;
    for (let n = 0; n < NET_BROKERS.length; n++) {
      const idx = (NET.mqBrokerIdx + n) % NET_BROKERS.length;
      try {
        const c = await netMqConnect(NET_BROKERS[idx], onMsg, onClose);
        NET.mqBrokerIdx = idx;
        return c;
      } catch (err) { lastErr = err; }
    }
    throw lastErr || new Error('no broker');
  }

  function netMqClose() {
    if (NET.mq) { NET.mq.closing = true; try { NET.mq.close(); } catch (_) { /* ignore */ } NET.mq = null; }
  }

  function netEncode(obj) { return btoa(unescape(encodeURIComponent(JSON.stringify(obj)))); }
  function netDecode(str) { return JSON.parse(decodeURIComponent(escape(atob(String(str || '').trim())))); }
  function netStatusMsg(msg) { const el = $('netStatus'); if (el) setText(el, msg); }
  function netBadge(text, tone) {
    const el = $('netBadge');
    if (!el) return;
    setText(el, text);
    el.dataset.tone = tone || '';
  }
  function netRoomCard(show, hint) {
    const card = $('netRoomCard');
    if (card) card.hidden = !show;
    if (hint != null) { const h = $('netRoomHint'); if (h) setText(h, hint); }
    const dc = $('btnNetDisconnect');
    if (dc) setText(dc, state.net.connected ? '断开连接' : '解散房间');
  }

  function netLocalInput() {
    // 本机按键（P1 码位）打包成远程玩家的输入快照：[dx, K, S, J, U, L, I, O, W, assist]
    const rawK = (c) => state.keys.has(c) || tapLatch.has(c);
    const dx = (rawK('KeyD') ? 1 : 0) - (rawK('KeyA') ? 1 : 0);
    return [
      dx,
      rawK('KeyK') ? 1 : 0, rawK('KeyS') ? 1 : 0, rawK('KeyJ') ? 1 : 0,
      rawK('KeyU') ? 1 : 0, rawK('KeyL') ? 1 : 0, rawK('KeyI') ? 1 : 0,
      rawK('KeyO') ? 1 : 0, rawK('KeyW') ? 1 : 0,
      (rawK('KeyE') || rawK('KeyH')) ? 1 : 0,
    ];
  }

  function netSend(obj) {
    if (NET.dc && state.net.connected) { try { NET.dc.send(JSON.stringify(obj)); } catch (_) { /* 通道暂不可写时丢弃 */ } }
  }

  function netBindChannel(dc) {
    NET.dc = dc;
    dc.onopen = () => { state.net.connected = true; netOnOpen(); };
    dc.onmessage = (e) => { let m; try { m = JSON.parse(e.data); } catch (_) { return; } netOnMessage(m); };
    dc.onclose = () => {
      const was = state.net.connected;
      state.net.connected = false; state.net.remote = null;
      if (state.screen === 'select') {
        netBadge('未连接', '');
        netRoomCard(false);
        netStatusMsg(was ? '对手已离开，连接断开；可重新创建或搜索房间。' : '连接已断开，可重新创建或搜索房间。');
      }
    };
    dc.onerror = () => { state.net.connected = false; };
  }

  function netWaitIce(pc) {
    return new Promise((res) => {
      if (pc.iceGatheringState === 'complete') { res(); return; }
      const check = () => { if (pc.iceGatheringState === 'complete') { pc.removeEventListener('icegatheringstatechange', check); res(); } };
      pc.addEventListener('icegatheringstatechange', check);
      setTimeout(res, 1200); // 兜底：超时不等齐候选
    });
  }

  // ---------- 房主：一键创建房间 + 大厅公告 + 自动应答加入者 ----------
  function netHostPublish(obj) {
    if (!NET.mq || !state.net.roomCode) return;
    NET.mq.publish(netTopic('room', state.net.roomCode, 'h'), JSON.stringify(obj));
  }

  function netHostAnnounce() {
    if (!NET.mq || state.net.role !== 'host' || !state.net.roomCode) return;
    const stg = STAGE_DEFS[state.stage] || {};
    const c0 = CHARS[state.picks[0]] || {};
    const c1 = CHARS[state.picks[1]] || {};
    const rules = activeRules();
    NET.mq.publish(netTopic('lobby', state.net.roomCode), JSON.stringify({
      v: 2, code: state.net.roomCode, host: NET.hostId, ts: Date.now(), full: !!state.net.connected,
      stage: state.stage, stageName: stg.name || '',
      p1: c0.code || '', p1Name: c0.name || '', p2: c1.code || '', p2Name: c1.name || '',
      death: rules.death ? 1 : 0, hp: rules.maxHp, rounds: rules.rounds,
    }), true);
  }

  function netHostHeartbeat(on) {
    clearInterval(NET.hb); NET.hb = null;
    if (on) { netHostAnnounce(); NET.hb = setInterval(() => netHostAnnounce(), 2000); }
  }

  async function netHostOfferTo(guestId) {
    if (!guestId || state.net.role !== 'host') return;
    if (state.net.connected) { netHostPublish({ t: 'busy', to: guestId }); return; }
    if (NET.offerBusy) { NET.offerQueue = guestId; return; }
    NET.offerBusy = true;
    NET.offerFor = guestId;
    NET.lastOfferAt = Date.now();
    try {
      if (NET.pc) { try { NET.pc.onicecandidate = null; NET.pc.close(); } catch (_) { /* ignore */ } NET.pc = null; NET.dc = null; }
      NET.iceBuf = [];
      const pc = new RTCPeerConnection({ iceServers: [] });
      NET.pc = pc;
      pc.onicecandidate = (e) => { if (e.candidate) NET.iceBuf.push(e.candidate); };
      const dc = pc.createDataChannel('arena', { ordered: true });
      netBindChannel(dc);
      const offer = await pc.createOffer();
      await pc.setLocalDescription(offer);
      await netWaitIce(pc);
      if (NET.pc !== pc || state.net.role !== 'host' || state.net.connected) return;
      netHostPublish({ t: 'offer', from: NET.hostId, to: guestId, sdp: pc.localDescription, ice: NET.iceBuf });
      netStatusMsg('有玩家请求加入，正在建立点对点连接…');
      netBadge('接通中', 'wait');
      netRoomCard(true, '有玩家正在加入；若几秒后仍未连上，请让对方重新点一次「加入」。');
    } catch (_) {
      netStatusMsg('建立连接时出错，请等对方重新点「加入」。');
    } finally {
      NET.offerBusy = false;
      const q = NET.offerQueue; NET.offerQueue = 0;
      if (q) netHostOfferTo(q);
    }
  }

  async function netHostAcceptAnswer(m) {
    const pc = NET.pc;
    if (!pc || pc.signalingState !== 'have-local-offer') return;
    try {
      await pc.setRemoteDescription(m.sdp);
      (m.ice || []).forEach((c) => { try { pc.addIceCandidate(c); } catch (_) { /* ignore */ } });
      netStatusMsg('对手已应答，正在打通数据通道…');
    } catch (_) {
      netStatusMsg('应答无效，等待对手重新加入…');
    }
  }

  function netHostMqMsg(topic, payload) {
    if (state.net.role !== 'host') return;
    let m; try { m = JSON.parse(payload); } catch (_) { return; }
    if (!m || typeof m !== 'object') return;
    if (m.t === 'join') {
      if (!m.from) return;
      if (state.net.connected) { netHostPublish({ t: 'busy', to: m.from }); return; }
      if (NET.offerFor === m.from && Date.now() - NET.lastOfferAt < 1400) return;
      netHostOfferTo(m.from);
    } else if (m.t === 'answer') {
      if (m.to && m.to !== NET.hostId) return;
      if (NET.offerFor && m.from && m.from !== NET.offerFor) return;
      netHostAcceptAnswer(m);
    } else if (m.t === 'bye') {
      if (m.from && m.from === NET.offerFor && !state.net.connected) {
        NET.offerFor = 0;
        netBadge('等待加入', 'wait');
        netRoomCard(true, '等待玩家加入：对方在联机面板点「搜索房间」就能看到本房间，点一下即可直接进来。房间号也可以口头告诉对方。');
        netStatusMsg(`房间已创建 · 房间号 ${state.net.roomCode} · 等待玩家加入…`);
      }
    }
  }

  function netHostMqLost() {
    if (state.net.role !== 'host' || !state.net.roomCode) return;
    NET.mq = null; clearInterval(NET.hb); NET.hb = null;
    if (state.net.connected) return;
    const code = state.net.roomCode;
    netBadge('大厅掉线', 'bad');
    netRoomCard(true, '匹配大厅掉线，正在重连…（也可展开下方「手动信令连接（备用）」）。');
    clearTimeout(NET.mqRetry);
    NET.mqRetry = setTimeout(() => {
      if (state.net.role !== 'host' || state.net.roomCode !== code || state.net.connected) return;
      netMqPoolConnect(netHostMqMsg, netHostMqLost).then((mq) => {
        if (state.net.role !== 'host' || state.net.roomCode !== code || state.net.connected) { mq.closing = true; mq.close(); return; }
        NET.mq = mq;
        mq.subscribe(netTopic('room', code, 'g'));
        netHostHeartbeat(true);
        netBadge('等待加入', 'wait');
        netRoomCard(true, '等待玩家加入：对方在联机面板点「搜索房间」就能看到本房间，点一下即可直接进来。房间号也可以口头告诉对方。');
        netStatusMsg(`房间已创建 · 房间号 ${code} · 等待玩家加入…`);
      }).catch(() => { if (state.net.role === 'host' && state.net.roomCode === code) netHostMqLost(); });
    }, 1600);
  }

  async function netRoomCreate() {
    if (typeof RTCPeerConnection === 'undefined') { netStatusMsg('当前浏览器不支持 WebRTC，无法联机。'); return; }
    if (typeof WebSocket === 'undefined') { netStatusMsg('当前浏览器不支持匹配大厅，请展开下方「手动信令连接（备用）」。'); return; }
    netSearchStop();
    netDisconnect(true);
    const code = netNewCode();
    state.net.role = 'host';
    state.net.roomCode = code;
    state.net.roomFull = false;
    state.net.lobbyOnline = false;
    NET.hostId = netNewId('h');
    NET.guestId = '';
    NET.offerFor = 0;
    const codeEl = $('netRoomCode'); if (codeEl) setText(codeEl, code);
    netRoomCard(true, '正在连接匹配大厅…');
    netBadge('开房中', 'wait');
    netStatusMsg(`正在创建房间 ${code}…`);
    try {
      const mq = await netMqPoolConnect(netHostMqMsg, netHostMqLost);
      if (state.net.role !== 'host' || state.net.roomCode !== code) { mq.closing = true; mq.close(); return; }
      NET.mq = mq;
      state.net.lobbyOnline = true;
      mq.subscribe(netTopic('room', code, 'g'));
      netHostHeartbeat(true);
      netRoomCard(true, '等待玩家加入：对方在联机面板点「搜索房间」就能看到本房间，点一下即可直接进来。房间号也可以口头告诉对方。');
      netStatusMsg(`房间已创建 · 房间号 ${code} · 等待玩家加入…`);
      netBadge('等待加入', 'wait');
    } catch (_) {
      if (state.net.role !== 'host' || state.net.roomCode !== code) return;
      netBadge('大厅离线', 'bad');
      netRoomCard(true, '匹配大厅暂时连不上：请检查网络后点「解散房间」再重建；或展开下方「手动信令连接（备用）」。');
      netStatusMsg(`房间 ${code} 已生成，但匹配大厅连接失败；可点「解散房间」后重试，或用下方手动信令连接。`);
    }
  }

  // ---------- 加入者：搜索房间列表 + 一键加入 ----------
  function netGuestPublish(obj) {
    if (!NET.mq || !state.net.roomCode) return;
    NET.mq.publish(netTopic('room', state.net.roomCode, 'g'), JSON.stringify(obj));
  }

  function netRoomJoinFail(msg) {
    clearInterval(NET.joinTimer); NET.joinTimer = 0;
    netDisconnect(true);
    netBadge('未连接', 'bad');
    netStatusMsg(msg);
    if (state.net.searched) {
      const panel = $('netRooms'); if (panel) panel.hidden = false;
      netRenderRooms(false);
    }
  }

  async function netGuestAcceptOffer(m) {
    if (NET.offerBusy) return;
    NET.offerBusy = true;
    try {
      if (NET.pc) { try { NET.pc.onicecandidate = null; NET.pc.ondatachannel = null; NET.pc.close(); } catch (_) { /* ignore */ } NET.pc = null; }
      NET.iceBuf = [];
      const pc = new RTCPeerConnection({ iceServers: [] });
      NET.pc = pc;
      pc.onicecandidate = (e) => { if (e.candidate) NET.iceBuf.push(e.candidate); };
      pc.ondatachannel = (e) => netBindChannel(e.channel);
      await pc.setRemoteDescription(m.sdp);
      (m.ice || []).forEach((c) => { try { pc.addIceCandidate(c); } catch (_) { /* ignore */ } });
      const ans = await pc.createAnswer();
      await pc.setLocalDescription(ans);
      await netWaitIce(pc);
      if (NET.pc !== pc || state.net.role !== 'guest') return;
      netGuestPublish({ t: 'answer', from: NET.guestId, to: m.from, sdp: pc.localDescription, ice: NET.iceBuf });
      netStatusMsg('已收到房主应答，正在打通数据通道…');
      netBadge('接通中', 'wait');
    } catch (_) {
      netRoomJoinFail('加入房间失败：请重新搜索后再试，或用下方手动信令连接。');
    } finally { NET.offerBusy = false; }
  }

  function netGuestMqMsg(topic, payload) {
    if (state.net.role !== 'guest' || state.net.connected) return;
    let m; try { m = JSON.parse(payload); } catch (_) { return; }
    if (!m || typeof m !== 'object') return;
    if (m.to && m.to !== NET.guestId) return;
    if (m.t === 'offer') {
      clearInterval(NET.joinTimer); NET.joinTimer = 0;
      netGuestAcceptOffer(m);
    } else if (m.t === 'busy') {
      netRoomJoinFail('房间已满员或正在对战中：请重新搜索其他房间。');
    } else if (m.t === 'close') {
      netRoomJoinFail('房主已解散房间：请重新搜索。');
    }
  }

  function netGuestMqLost() {
    if (state.net.role !== 'guest' || state.net.connected) return;
    netRoomJoinFail('与匹配大厅的连接中断：请重新搜索房间后加入。');
  }

  async function netRoomJoin(code) {
    if (typeof RTCPeerConnection === 'undefined') { netStatusMsg('当前浏览器不支持 WebRTC，无法联机。'); return; }
    const room = String(code || '').toUpperCase();
    if (!/^[A-Z2-9]{4}$/.test(room)) return;
    netSearchStop();
    netDisconnect(true);
    state.net.role = 'guest';
    state.net.roomCode = room;
    NET.guestId = netNewId('g');
    const codeEl = $('netRoomCode'); if (codeEl) setText(codeEl, room);
    const panel = $('netRooms'); if (panel) panel.hidden = true;
    netBadge('加入中', 'wait');
    netStatusMsg(`正在加入房间 ${room}…`);
    try {
      const mq = await netMqPoolConnect(netGuestMqMsg, netGuestMqLost);
      if (state.net.role !== 'guest' || state.net.roomCode !== room) { mq.closing = true; mq.close(); return; }
      NET.mq = mq;
      mq.subscribe(netTopic('room', room, 'h'));
      NET.joinUntil = Date.now() + 14000;
      const poke = () => {
        if (state.net.role !== 'guest' || state.net.roomCode !== room) return;
        if (Date.now() > NET.joinUntil) {
          clearInterval(NET.joinTimer); NET.joinTimer = 0;
          netRoomJoinFail('房主没有响应：可能已开局、已解散，或房间号不对。请重新搜索房间。');
          return;
        }
        if (NET.mq) NET.mq.publish(netTopic('room', room, 'g'), JSON.stringify({ t: 'join', from: NET.guestId }));
      };
      poke();
      clearInterval(NET.joinTimer);
      NET.joinTimer = setInterval(poke, 1500);
      netStatusMsg(`正在加入房间 ${room} · 已向房主发送加入请求…`);
    } catch (_) {
      if (state.net.role !== 'guest' || state.net.roomCode !== room) return;
      netRoomJoinFail('匹配大厅连接失败：请检查网络后重试，或用下方手动信令连接。');
    }
  }

  // ---------- 搜索房间 ----------
  function netSearchStop() {
    clearTimeout(NET.searchTimer); NET.searchTimer = 0;
    clearInterval(NET.searchInterval); NET.searchInterval = 0;
    NET.searchToken = null;
    if (NET.search) { NET.search.closing = true; try { NET.search.close(); } catch (_) { /* ignore */ } NET.search = null; }
    state.net.searching = false;
  }

  function netSearchOnMsg(topic, payload) {
    const parts = String(topic || '').split('/');
    const code = parts[parts.length - 1];
    if (!/^[A-Z2-9]{4}$/.test(code)) return;
    let p = null;
    if (payload) { try { p = JSON.parse(payload); } catch (_) { p = null; } }
    if (!p || p.v !== 2 || p.full || p.t === 'close' || Date.now() - (Number(p.ts) || 0) > 9000) {
      delete state.net.found[code];
    } else {
      state.net.found[code] = Object.assign({}, p, { code, seenAt: Date.now() });
    }
    netRenderRooms(state.net.searching);
  }

  function netSearchLost() {
    state.net.searching = false;
    if (NET.search) { NET.search.closing = true; try { NET.search.close(); } catch (_) { /* ignore */ } NET.search = null; }
    clearInterval(NET.searchInterval); NET.searchInterval = 0;
    netRenderRooms(false);
    netBadge('大厅离线', 'bad');
    netStatusMsg('匹配大厅连接失败：请检查网络后点「重新搜索」；也可以展开下方「手动信令连接（备用）」。');
  }

  function netRenderRooms(searching) {
    const list = $('netRoomList');
    const stateEl = $('netRoomsState');
    const searchingNow = searching == null ? state.net.searching : searching;
    if (!list) return;
    const now = Date.now();
    const rooms = Object.keys(state.net.found || {})
      .map((k) => state.net.found[k])
      .filter((r) => r && !r.full && now - (r.seenAt || 0) < 9000 && now - (Number(r.ts) || 0) < 9000)
      .sort((a, b) => (Number(b.ts) || 0) - (Number(a.ts) || 0));
    if (stateEl) setText(stateEl, searchingNow ? '正在搜索附近房间…' : (rooms.length ? `找到 ${rooms.length} 个房间 · 每 2 秒自动刷新` : '没有找到正在开房的房间'));
    if (!rooms.length) {
      list.innerHTML = `<li class="net-room-empty">${searchingNow ? '搜索中…请稍候（约 2 秒）' : '暂无房间：请房主先点「创建房间」并停在联机面板，再点「重新搜索」。'}</li>`;
      return;
    }
    list.innerHTML = rooms.map((r) => {
      const age = Math.max(0, Math.round((now - (Number(r.ts) || now)) / 1000));
      const deathNote = Number(r.death) ? `死斗 ${Number(r.hp) || 200}血 · ${ROUND_NAMES[Number(r.rounds)] || '五局三胜'} · ` : '';
      return `<li class="net-room-item" data-code="${netEsc(r.code)}">
        <div class="nri-main">
          <strong class="nri-code">${netEsc(r.code)}</strong>
          <div class="nri-info">
            <b>${netEsc(r.p1 || '?')} ${netEsc(r.p1Name || '')}<i>VS</i>${netEsc(r.p2 || '?')} ${netEsc(r.p2Name || '')}</b>
            <span>${netEsc(r.stageName || '擂台')} · ${deathNote}${age <= 2 ? '刚刚更新' : age + ' 秒前更新'}</span>
          </div>
        </div>
        <button class="btn btn-small btn-primary net-join-btn" type="button" data-join="${netEsc(r.code)}">加入</button>
      </li>`;
    }).join('');
  }

  async function netRoomSearch() {
    if (state.net.role === 'host' && state.net.roomCode) { netStatusMsg('你正在开房等待加入；如需搜索别人的房间，请先点「解散房间」。'); return; }
    if (typeof WebSocket === 'undefined') { netStatusMsg('当前浏览器不支持匹配大厅，请展开下方「手动信令连接（备用）」。'); return; }
    if (state.net.role === 'guest' || state.net.connected) netDisconnect(true);
    netSearchStop();
    state.net.searching = true;
    state.net.searched = true;
    state.net.found = {};
    const panel = $('netRooms'); if (panel) panel.hidden = false;
    netRenderRooms(true);
    netBadge('搜索中', 'wait');
    netStatusMsg('正在搜索大厅里的房间…');
    const token = {};
    NET.searchToken = token;
    try {
      const mq = await netMqPoolConnect(
        (topic, payload) => { if (NET.searchToken === token) netSearchOnMsg(topic, payload); },
        () => { if (NET.searchToken === token) netSearchLost(); }
      );
      if (NET.searchToken !== token) { mq.closing = true; mq.close(); return; }
      NET.search = mq;
      mq.subscribe(netTopic('lobby', '+'));
      clearInterval(NET.searchInterval);
      NET.searchInterval = setInterval(() => { if (NET.searchToken === token) netRenderRooms(state.net.searching); }, 500);
      clearTimeout(NET.searchTimer);
      NET.searchTimer = setTimeout(() => {
        if (NET.searchToken !== token) return;
        state.net.searching = false;
        netRenderRooms(false);
        const n = Object.keys(state.net.found || {}).filter((k) => !state.net.found[k].full).length;
        if (n) { netStatusMsg(`找到 ${n} 个房间：点房间右侧「加入」即可直接连上。列表会继续自动刷新。`); netBadge('找到 ' + n + ' 个', 'ok'); }
        else { netStatusMsg('没有搜到房间：请确认房主已点「创建房间」并正在等待加入；再点「重新搜索」可以刷新。'); netBadge('未搜到', 'bad'); }
      }, 2400);
    } catch (_) {
      if (NET.searchToken !== token) return;
      netSearchLost();
    }
  }

  // ---------- 手动信令（备用） ----------
  async function netManualHostCreate() {
    if (typeof RTCPeerConnection === 'undefined') { netStatusMsg('当前浏览器不支持 WebRTC，无法联机。'); return; }
    netSearchStop();
    netDisconnect(true);
    NET.iceBuf = [];
    state.net.role = 'host';
    netBadge('手动 · 房主', 'wait');
    NET.pc = new RTCPeerConnection({ iceServers: [] });
    NET.pc.onicecandidate = (e) => { if (e.candidate) NET.iceBuf.push(e.candidate); };
    const dc = NET.pc.createDataChannel('arena', { ordered: true });
    netBindChannel(dc);
    const offer = await NET.pc.createOffer();
    await NET.pc.setLocalDescription(offer);
    await netWaitIce(NET.pc);
    const payload = { t: 'offer', sdp: NET.pc.localDescription, ice: NET.iceBuf };
    const out = $('netOfferOut'); if (out) out.value = netEncode(payload);
    netStatusMsg('建房码已生成：发给对手；把对手回码粘贴到左侧后点「接受连接」。');
  }

  async function netManualGuestJoin() {
    if (typeof RTCPeerConnection === 'undefined') { netStatusMsg('当前浏览器不支持 WebRTC，无法联机。'); return; }
    let payload;
    try { payload = netDecode($('netOfferIn').value); } catch (_) { netStatusMsg('建房码无法解析，请检查是否复制完整。'); return; }
    netSearchStop();
    netDisconnect(true);
    NET.iceBuf = [];
    state.net.role = 'guest';
    netBadge('手动 · 加入者', 'wait');
    NET.pc = new RTCPeerConnection({ iceServers: [] });
    NET.pc.onicecandidate = (e) => { if (e.candidate) NET.iceBuf.push(e.candidate); };
    NET.pc.ondatachannel = (e) => netBindChannel(e.channel);
    try {
      await NET.pc.setRemoteDescription(payload.sdp);
      (payload.ice || []).forEach((c) => { try { NET.pc.addIceCandidate(c); } catch (_) { /* ignore */ } });
    } catch (_) { netStatusMsg('建房码已失效或不匹配，请让房主重新生成。'); return; }
    const ans = await NET.pc.createAnswer();
    await NET.pc.setLocalDescription(ans);
    await netWaitIce(NET.pc);
    const ap = { t: 'answer', sdp: NET.pc.localDescription, ice: NET.iceBuf };
    const out = $('netAnswerOut'); if (out) out.value = netEncode(ap);
    netStatusMsg('回码已生成：发给房主；等待房主接受…');
  }

  async function netManualHostAccept() {
    if (!NET.pc || state.net.role !== 'host') { netStatusMsg('请先在房主一侧生成建房码。'); return; }
    let payload;
    try { payload = netDecode($('netAnswerIn').value); } catch (_) { netStatusMsg('回码无法解析，请检查是否复制完整。'); return; }
    try {
      await NET.pc.setRemoteDescription(payload.sdp);
      (payload.ice || []).forEach((c) => { try { NET.pc.addIceCandidate(c); } catch (_) { /* ignore */ } });
    } catch (_) { netStatusMsg('回码已失效或不匹配，请让对手重新生成。'); return; }
    netStatusMsg('已接受，等待数据通道开通…');
  }

  function netOnOpen() {
    state.net.localSide = state.net.role === 'host' ? 0 : 1;
    clearTimeout(NET.searchTimer); clearTimeout(NET.mqRetry);
    clearInterval(NET.searchInterval); clearInterval(NET.joinTimer); clearInterval(NET.hb);
    NET.searchTimer = 0; NET.searchInterval = 0; NET.joinTimer = 0; NET.hb = null;
    if (state.net.role === 'host' && NET.mq && state.net.roomCode) {
      // 双方已配对：撤掉大厅公告，别的玩家就不会再搜到这个已被占用的房间
      try { NET.mq.publish(netTopic('lobby', state.net.roomCode), '', true); } catch (_) { /* ignore */ }
    }
    netMqClose();
    state.net.lobbyOnline = false;
    netBadge('已连接', 'ok');
    if (state.net.role === 'host') {
      netRoomCard(true, '已连接 · 你是房主（红框 P1）：选好人和擂台后点「进入擂台」开局。');
      netStatusMsg('已连接 · 你是房主（红框 P1）。');
      netSend({ t: 'hello', role: 'host', picks: [state.picks[0], state.picks[1]], assists: [state.assists[0], state.assists[1]], stage: state.stage, rules: activeRules() });
    } else {
      netRoomCard(true, '已连接 · 你是加入者（蓝框 P2）：等待房主选好人后点「进入擂台」。');
      netStatusMsg('已连接 · 你是加入者（蓝框 P2），等待房主开局。');
      netSend({ t: 'hello', role: 'guest' });
    }
  }

  function netOnMessage(m) {
    switch (m.t) {
      case 'hello':
        if (state.net.role === 'guest') {
          state.picks = sanitizePicks(m.picks);
          state.assists = [m.assists[0] % 7, m.assists[1] % 7];
          state.stage = clamp(Number(m.stage) || 0, 0, STAGE_DEFS.length - 1);
          state.net.hostRules = m.rules ? normalizeMatchRules(m.rules) : null;
          store.stage = state.stage;
          renderSelect();
          renderStagePicker();
        }
        break;
      case 'rules':
        if (state.net.role === 'guest' && m.rules) {
          state.net.hostRules = normalizeMatchRules(m.rules);
          if (state.screen === 'select') renderDeathBar();
        }
        break;
      case 'pick':
        state.picks[m.side] = Number(m.type);
        if (state.picks[0] === state.picks[1]) state.picks[1 - m.side] = (state.picks[1 - m.side] + 7) % 28;
        renderSelect();
        break;
      case 'assist':
        state.assists[m.side] = ((Number(m.sin) % 7) + 7) % 7;
        store.assists = [state.assists[0], state.assists[1]];
        saveStore();
        renderSelect();
        break;
      case 'stage':
        state.stage = clamp(Number(m.id) || 0, 0, STAGE_DEFS.length - 1);
        store.stage = state.stage;
        saveStore();
        renderStagePicker();
        break;
      case 'input':
        state.net.remote = m.inp;
        break;
      case 'snap':
        applySnapshot(m);
        break;
      case 'start':
        if (m.rules) state.net.hostRules = normalizeMatchRules(m.rules);
        startMatch(m.picks, 'net', { seed: m.seed, assists: m.assists, stage: m.stage, rules: m.rules });
        break;
      case 'quit':
        netDisconnect(true);
        if (state.screen === 'select') netStatusMsg('对手已退出，连接已断开；可重新创建或搜索房间。');
        break;
    }
  }

  function applySnapshot(m) {
    const snap = state.net.snap;
    snap.f = m.f || [[], []];
    snap.phase = m.phase || 0;
    snap.hitstop = m.hitstop || 0;
    snap.score = m.score || [0, 0];
    snap.total = m.total || 0;
    snap.rounds = m.rounds || 0;
    snap.winner = m.winner != null ? m.winner : -1;
    snap.reason = m.reason || 0;
    snap.roundWinner = m.roundWinner != null ? m.roundWinner : -1;
    snap.ev = (snap.ev | 0) | (m.ev | 0);
  }

  function netSendSnapshot() {
    if (!realWasm) return;
    const f = [0, 1].map((i) => Array.from({ length: 54 }, (_, k) => realWasm.get_player(i, k)));
    netSend({
      t: 'snap', ev: state.net.netEv, phase: realWasm.get_phase(), hitstop: realWasm.get_hitstop(),
      score: [realWasm.get_score(0), realWasm.get_score(1)], total: realWasm.get_total_time(),
      rounds: realWasm.get_round(), winner: realWasm.get_winner(), reason: realWasm.get_round_reason(),
      roundWinner: realWasm.get_round_winner(), f,
    });
    state.net.netEv = 0;
  }

  // 客机：把 WASM 读接口替换为主机快照，写接口保留空实现，本机不再推进模拟。
  function guestBindWasm() {
    if (!realWasm) return;
    const snap = state.net.snap;
    const g = {};
    Object.keys(realWasm).forEach((k) => { g[k] = (...a) => realWasm[k](...a); });
    g.get_player = (i, f) => (snap.f[i] && snap.f[i][f] != null ? snap.f[i][f] : 0);
    g.get_phase = () => snap.phase;
    g.get_hitstop = () => snap.hitstop;
    g.get_score = (i) => snap.score[i] || 0;
    g.get_total_time = () => snap.total;
    g.get_round = () => snap.rounds;
    g.get_winner = () => snap.winner;
    g.get_round_reason = () => snap.reason;
    g.get_round_winner = () => snap.roundWinner;
    g.consume_events = () => { const e = snap.ev; snap.ev = 0; return e; };
    wasm = g;
  }

  function netDisconnect(silent) {
    if (state.net.role === 'host' && NET.mq && state.net.roomCode) {
      // 撤掉大厅公告并通知正在等待的加入者，避免留下“僵尸房间”
      try { NET.mq.publish(netTopic('lobby', state.net.roomCode), '', true); } catch (_) { /* ignore */ }
      try { NET.mq.publish(netTopic('room', state.net.roomCode, 'h'), JSON.stringify({ t: 'close' })); } catch (_) { /* ignore */ }
    }
    clearInterval(NET.hb); NET.hb = null;
    clearTimeout(NET.mqRetry); NET.mqRetry = 0;
    clearInterval(NET.joinTimer); NET.joinTimer = 0;
    netMqClose();
    netSend({ t: 'quit' });
    if (NET.pc) { try { NET.pc.close(); } catch (_) { } }
    NET.pc = null; NET.dc = null; NET.iceBuf = [];
    NET.offerFor = 0; NET.offerBusy = false; NET.offerQueue = 0; NET.lastOfferAt = 0;
    state.net.connected = false; state.net.role = null; state.net.remote = null;
    state.net.roomCode = ''; state.net.roomFull = false; state.net.lobbyOnline = false;
    state.net.hostRules = null;
    const o1 = $('netOfferOut'); if (o1) o1.value = '';
    const o2 = $('netAnswerOut'); if (o2) o2.value = '';
    netRoomCard(false);
    netBadge('未连接', '');
    if (!silent) netStatusMsg('已断开，可重新创建或搜索房间。');
  }

  function togglePause(force, opts) {
    if (state.screen !== 'battle') return;
    const next = typeof force === 'boolean' ? force : !state.paused;
    if (next === state.paused) return;
    state.paused = next;
    if (next || (opts && opts.clearKeys)) state.keys.clear();
    clearTouchControls();
    releaseInputs();
    const battleEl = $('screen-battle');
    if (battleEl) battleEl.classList.toggle('is-paused', next);
    $('pausePanel').hidden = !next;
    $('btnPause').textContent = next ? '继续' : '暂停';
    if (!next) {
      state.lastFrame = performance.now();
      state.acc = 0;
      audio.unlock();
      acquireWakeLock();
    } else {
      releaseWakeLock();
    }
    announce(next ? '已暂停' : '继续对战');
  }

  function startLoop() {
    cancelAnimationFrame(state.raf);
    state.lastFrame = performance.now();
    state.acc = 0;
    state.raf = requestAnimationFrame(battleFrame);
  }

  let __frameErrAt = 0;
  function reportFrameError(err) {
    const t = performance.now();
    if (t - __frameErrAt > 1000) { __frameErrAt = t; console.error('battleFrame 跳过一帧:', err && err.message ? err.message : err); }
  }
  function battleFrame(now) {
    if (state.screen !== 'battle') return;
    try {
    let dt = (now - state.lastFrame) / 1000;
    state.lastFrame = now;
    if (dt > 0.1) dt = 0.1;
    if (dt < 0) dt = 0;

    if (!state.paused && !state.qaFreeze) {
      const isGuest = state.matchMode === 'net' && state.net.role === 'guest';
      let rem = dt;
      let steps = 0;
      let simDt = 0;
      if (!isGuest) {
        while (rem > 0.0004 && steps < 4) {
          const step = Math.min(rem, MAX_STEP);
          feedInputs();
          // 记录每个 tick 前的位置：替身事件触发时，这里就是“留下木桩”的原始位置。
          state.tickPrev[0] = playerScreen(0);
          state.tickPrev[1] = playerScreen(1);
          wasm.tick(step);
          const ev = wasm.consume_events();
          state.net.netEv = (state.net.netEv | 0) | ev;
          handleEvents(ev);
          checkFlashFx();
          rem -= step;
          simDt += step;
          steps++;
        }
      } else {
        // 客机不推进本机模拟：把本地输入回传给主机，战斗状态由主机快照驱动。
        feedInputs();
        const ev = wasm.consume_events();
        state.net.netEv = ev;
        handleEvents(ev);
        checkFlashFx();
        steps = 1;
        simDt = dt;
      }
      state.acc = 0;
      // 命中顿帧期间把粒子/飘字/冲击星几乎冻住，让冲击定格看得清；震屏和冲击框随后再快速衰减。
      const frozen = typeof wasm.get_hitstop === 'function' && wasm.get_hitstop() > 0.003;
      updateFx((steps > 0 ? simDt : dt) * (frozen ? 0.12 : 1));
      checkStageReactions();
      if (state.matchMode === 'net' && state.net.role === 'host') netSendSnapshot();
      // 奔跑踢尘：贴地移动时每 0.1s 在脚跟后喷一小团硬边尘块，移速越快越明显。
      if (!frozen && steps > 0) {
        for (let i = 0; i < 2; i++) {
          const grounded = pv(i, P.ON_GROUND) > 0.5;
          const moving = grounded && Math.round(pv(i, P.ACTION)) === ACT.FREE && pv(i, P.HITSTUN) <= 0.05 && Math.abs(pv(i, P.VX)) > 90;
          if (!moving) { state.runDustT[i] = 0; continue; }
          state.runDustT[i] -= dt;
          if (state.runDustT[i] <= 0) {
            state.runDustT[i] = 0.095;
            const s = playerScreen(i);
            const facing = pv(i, P.FACING) >= 0 ? 1 : -1;
            const type = state.matchPicks[i] != null ? state.matchPicks[i] : 0;
            const fx = TYPE_FX[type] || TYPE_FX[0];
            const fast = Math.abs(pv(i, P.VX)) > 250;
            state.fx.push({ x: Math.round(s.x - facing * 14), y: Math.round(s.feetY - 4), vx: -facing * (24 + Math.random() * 34), vy: -(22 + Math.random() * 30), life: 0.26, max: 0.26, color: fast && Math.random() < 0.5 ? fx.trail : '#c9b08a', size: 4, gravity: 180 });
            state.fx.push({ x: Math.round(s.x - facing * 22), y: Math.round(s.feetY - 2), vx: -facing * (40 + Math.random() * 40), vy: -12, life: 0.2, max: 0.2, color: COLORS.cream, size: 3, gravity: 120 });
            if (fast) state.fx.push({ x: Math.round(s.x - facing * 34), y: Math.round(s.feetY - 22), vx: -facing * 120, vy: (Math.random() - 0.5) * 20, life: 0.14, max: 0.14, color: fx.main, size: 1, w: 16, h: 3, gravity: 0 });
          }
        }
      }
      if (wasm.get_phase() === PHASE.MATCH_OVER) {
        finishMatch();
        return;
      }
    }
      updateCamera(dt);
      updateHud(dt);
      renderArena();
    } catch (err) {
      reportFrameError(err);
    }
    state.raf = requestAnimationFrame(battleFrame);
  }

  // ---------- 世界与屏幕坐标 ----------
  function pv(i, field) { return wasm.get_player(i, field); }
  function groupOfPlayer(i) { return groupIndexForType(state.matchPicks[i]); }
  function playerScreen(i) {
    return {
      x: STAGE_CX + pv(i, P.X),
      feetY: GROUND_Y - pv(i, P.Y),
      top: GROUND_Y - pv(i, P.Y) - 112,
    };
  }
  function bodyCenter(i) {
    const s = playerScreen(i);
    return { x: s.x, y: s.feetY - 54 };
  }
  function teamColor(i) {
    return i === 0 ? COLORS.red : COLORS.p2;
  }

  // ---------- 粒子、飘字与音效事件 ----------
  function spawnParticles(x, y, colors, count, speedMin, speedMax, life, size, gravity) {
    if (reduceMotion) count = Math.max(2, Math.round(count * 0.35));
    const grav = gravity === undefined ? 520 : gravity;
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = speedMin + Math.random() * (speedMax - speedMin);
      const max = life * (0.65 + Math.random() * 0.5);
      state.fx.push({
        x, y,
        vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 30,
        life: max, max,
        color: colors[i % colors.length],
        size: size + (Math.random() < 0.22 ? 1 : 0),
        gravity: grav,
      });
    }
  }

  function spawnStreaks(x, y, dir, colors, count, speedMin, speedMax, life, size, spread) {
    if (reduceMotion) count = Math.max(2, Math.round(count * 0.4));
    for (let i = 0; i < count; i++) {
      const sp = speedMin + Math.random() * (speedMax - speedMin);
      const max = life * (0.7 + Math.random() * 0.45);
      state.fx.push({
        x: x + (Math.random() * 8 - 4),
        y: y + (Math.random() * 16 - 8),
        vx: dir * sp,
        vy: (Math.random() - 0.5) * (spread || 120),
        life: max, max,
        color: colors[i % colors.length],
        size: size + (Math.random() < 0.25 ? 1 : 0),
        gravity: 40,
      });
    }
  }

  function spawnRing(x, y, color, r1, life, count, thick) {
    if (reduceMotion) r1 = Math.min(r1, 56);
    state.rings.push({ x, y, r0: 10, r1, life: life || 0.42, max: life || 0.42, color, count: count || 24, thick: thick || 2 });
  }

  function spawnFloater(x, y, text, color, size, life) {
    const isCn = arguments.length > 6 ? !!arguments[6] : /[^\x00-\x7f]/.test(String(text));
    state.floaters.push({ x, y, text, color: color || COLORS.cream, size: size || 10, life: life || 0.72, max: life || 0.72, vy: -40, cn: isCn });
  }

  // 命中签名：每型受击瞬间在冲击星旁炸出自己的标志物（只存在 0.1 秒左右，和刀光造型呼应）。
  function spawnTypeHitSig(t, ix, iy, dir, fx, heavy, addBlock, baseLife) {
    const L = baseLife * (heavy ? 1.18 : 1.0);
    const hs = heavy ? 1.22 : 1.0;
    const sc = (f, y, w, h, c, lf) => {
      const ww = Math.max(3, Math.round(w * hs)), hh = Math.max(3, Math.round(h * hs));
      const bx = Math.round(ix + dir * f * hs - ww / 2), by = Math.round(iy + y * hs - hh / 2);
      addBlock(bx - 2, by - 2, ww + 4, hh + 4, COLORS.outline, lf || L);
      addBlock(bx, by, ww, hh, c, lf || L);
    };
    const ring = (cx, cy, r, n, sz, c) => {
      for (let k = 0; k < n; k++) {
        const a = k * Math.PI * 2 / n;
        sc(cx + Math.cos(a) * r, cy + Math.sin(a) * r, sz, sz, c);
      }
    };
    if (t === 0) {
      // INTJ：蓝图四角框 + 菱形准星
      sc(-18, -18, 14, 4, fx.hi); sc(-18, -18, 4, 14, fx.hi);
      sc(18, -18, 14, 4, fx.hi); sc(18, -18, 4, 14, fx.hi);
      sc(-18, 18, 14, 4, fx.hi); sc(-18, 18, 4, 14, fx.hi);
      sc(18, 18, 14, 4, fx.hi); sc(18, 18, 4, 14, fx.hi);
      sc(0, 0, 12, 12, COLORS.cream); sc(0, 0, 6, 6, fx.main);
      sc(0, -26, 18, 5, fx.main);
    } else if (t === 1) {
      // INTP：气泡群
      ring(-14, -16, 11, 8, 4, fx.hi); ring(16, -8, 8, 8, 4, COLORS.cream); ring(-2, 16, 7, 8, 4, fx.main);
      sc(-14, -16, 4, 4, COLORS.cream); sc(16, -8, 3, 3, fx.hi);
    } else if (t === 2) {
      // ENTJ：王冠
      sc(0, -16, 34, 6, fx.hi); sc(-16, -24, 6, 12, fx.hi); sc(0, -28, 6, 14, fx.hi); sc(16, -24, 6, 12, fx.hi);
      sc(0, -16, 6, 6, COLORS.red); sc(0, 16, 22, 4, fx.main);
    } else if (t === 3) {
      // ENTP：双引号气泡
      sc(-16, -14, 10, 10, fx.hi); sc(-11, -4, 5, 7, fx.hi); sc(2, -12, 10, 10, fx.hi); sc(7, -2, 5, 7, fx.hi);
      sc(18, 10, 26, 16, COLORS.cream); sc(18, 10, 8, 4, fx.main); sc(12, 20, 6, 6, COLORS.cream);
    } else if (t === 4) {
      // INFJ：提灯
      sc(0, -22, 4, 8, fx.hi); sc(0, -16, 24, 5, fx.main); sc(0, -4, 18, 20, fx.hi); sc(0, -4, 8, 12, COLORS.cream);
      sc(0, 8, 20, 4, fx.main); sc(0, 14, 5, 8, fx.hi); ring(0, -4, 24, 8, 4, fx.glow);
    } else if (t === 5) {
      // INFP：五瓣花
      ring(0, 0, 15, 5, 10, fx.hi); ring(0, 0, 15, 5, 6, fx.main); sc(0, 0, 10, 10, COLORS.cream);
      sc(-24, -22, 8, 5, fx.main); sc(22, 20, 8, 5, fx.hi);
    } else if (t === 6) {
      // ENFJ：绶带蝴蝶结
      sc(-18, -18, 14, 8, fx.main); sc(18, -18, 14, 8, fx.main); sc(0, -18, 10, 10, fx.hi); sc(0, -8, 6, 16, fx.hi);
      sc(-12, 18, 16, 5, fx.main); sc(12, 18, 16, 5, fx.main); sc(0, 22, 10, 4, COLORS.cream);
    } else if (t === 7) {
      // ENFP：风车与彩纸
      for (let k = 0; k < 5; k++) { const a = k * Math.PI * 2 / 5 + 0.3; sc(Math.cos(a) * 14, Math.sin(a) * 14, 12, 6, k % 2 ? fx.hi : fx.main); }
      sc(0, 0, 9, 9, COLORS.cream);
      sc(-24, 16, 6, 6, COLORS.red); sc(22, -20, 6, 6, COLORS.red); sc(24, 18, 5, 5, fx.hi);
    } else if (t === 8) {
      // ISTJ：打勾清单
      sc(0, -2, 26, 26, fx.hi); sc(0, -2, 18, 18, COLORS.cream);
      sc(-5, 0, 4, 8, fx.main); sc(0, 4, 4, 5, fx.main); sc(5, -4, 4, 12, fx.main);
      sc(0, -22, 34, 4, fx.main); sc(0, 20, 34, 4, fx.main);
    } else if (t === 9) {
      // ISFJ：十字与爱心
      ring(0, 0, 22, 10, 4, fx.main); sc(0, 0, 30, 9, COLORS.cream); sc(0, 0, 9, 30, COLORS.cream); sc(0, 0, 12, 12, fx.hi);
      sc(-24, -22, 10, 8, fx.hi); sc(-16, -22, 10, 8, fx.hi); sc(-20, -14, 10, 6, fx.hi);
    } else if (t === 10) {
      // ESTJ：钢印
      sc(0, 2, 36, 24, fx.main); sc(0, 2, 26, 14, fx.hi); sc(0, 2, 14, 7, COLORS.cream); sc(0, -18, 12, 12, fx.main); sc(0, -25, 22, 6, COLORS.red);
    } else if (t === 11) {
      // ESFJ：礼盒
      sc(0, 4, 32, 26, fx.hi); sc(0, 4, 22, 17, fx.main); sc(0, 4, 5, 28, COLORS.red); sc(0, 4, 32, 5, COLORS.red);
      sc(-11, -18, 12, 9, COLORS.red); sc(11, -18, 12, 9, COLORS.red); sc(0, -18, 7, 7, COLORS.cream);
    } else if (t === 12) {
      // ISTP：六角螺母与火星
      ring(0, 0, 15, 6, 11, fx.hi); ring(0, 0, 15, 6, 5, fx.main); sc(0, 0, 8, 8, COLORS.cream);
      sc(-24, -20, 8, 6, fx.hi); sc(24, 18, 8, 6, fx.main); sc(26, -16, 6, 6, COLORS.cream);
    } else if (t === 13) {
      // ISFP：三色颜料
      sc(-16, -12, 22, 8, COLORS.red); sc(0, 0, 22, 8, fx.hi); sc(16, 12, 22, 8, '#5c8a6a');
      sc(-24, 14, 7, 7, COLORS.red); sc(24, -14, 7, 7, '#5c8a6a'); sc(0, 22, 6, 6, fx.hi);
    } else if (t === 14) {
      // ESTP：滑板与 V 形速度标
      sc(-4, -8, 38, 8, fx.hi); sc(-10, -2, 8, 8, fx.main); sc(14, -2, 8, 8, fx.main);
      for (let k = 0; k < 3; k++) { sc(26 + k * 8, 12, 10, 6, COLORS.red); sc(26 + k * 8, 22, 10, 6, k % 2 ? fx.hi : COLORS.red); }
    } else {
      // ESFP：谱线与音符
      for (let k = 0; k < 3; k++) sc(0, -18 + k * 8, 42, 3, k % 2 ? fx.main : fx.trail);
      sc(-8, 6, 16, 11, COLORS.cream); sc(0, -4, 4, 20, COLORS.cream); sc(8, -14, 12, 5, fx.hi); sc(14, -10, 4, 8, fx.hi);
    }
  }

  function spawnHitFx(i, dmg) {
    const c = bodyCenter(i);
    const atk = 1 - i;
    const atkType = state.matchPicks[atk] != null ? state.matchPicks[atk] : 0;
    const fx = TYPE_FX[atkType] || TYPE_FX[0];
    // 方向优先取受击者被击退的方向，飞行道具/回旋扳手从背面命中时火花也不会反向飞。
    const victimVx = pv(i, P.VX);
    const dir = Math.abs(victimVx) > 28 ? (victimVx >= 0 ? 1 : -1) : (pv(atk, P.FACING) >= 0 ? 1 : -1);
    const heavy = dmg >= 9.5;
    const ix = c.x + dir * 10, iy = c.y;
    let cols = heavy ? [fx.hi, fx.main, COLORS.red, COLORS.cream] : [fx.main, fx.hi, COLORS.cream];
    if (atkType === 13) cols = cols.concat(['#c44a36', '#5c8a6a']);
    if (atkType === 4) cols = cols.concat(['#f0e0a8']);
    spawnParticles(ix, iy, cols, Math.round((heavy ? 22 : 14) + Math.min(10, dmg)), 90, heavy ? 310 : 260, 0.46, heavy ? 4 : 3);
    // 方向性冲击火花 + 横向斩痕
    spawnStreaks(ix, iy, dir, [fx.hi, COLORS.cream, fx.main], heavy ? 14 : 8, 160, heavy ? 420 : 360, 0.26, heavy ? 5 : 3, 140);
    const cutLen = heavy ? 8 : 6;
    state.fx.push({ x: ix + dir * 8, y: iy - 2, vx: dir * 90, vy: 0, life: 0.16, max: 0.16, color: COLORS.cream, size: cutLen, gravity: 0 });
    state.fx.push({ x: ix - dir * 8, y: iy - 2, vx: -dir * 50, vy: 0, life: 0.13, max: 0.13, color: fx.hi, size: cutLen - 1, gravity: 0 });
    state.fx.push({ x: ix, y: iy - 10, vx: 0, vy: -110, life: 0.16, max: 0.16, color: COLORS.cream, size: 4, gravity: 0 });
    state.fx.push({ x: ix, y: iy + 8, vx: 0, vy: 80, life: 0.14, max: 0.14, color: fx.main, size: 4, gravity: 0 });
    spawnRing(ix, iy, heavy ? fx.hi : COLORS.cream, heavy ? 64 : 44, 0.26, 24, 2);
    spawnRing(ix, iy, fx.main, heavy ? 38 : 24, 0.18, 14, heavy ? 3 : 2);
    spawnFloater(ix + dir * 4 + (Math.random() * 8 - 4), iy - 36, String(Math.max(1, Math.round(dmg))), heavy ? fx.hi : COLORS.cream, heavy ? 14 : 11, heavy ? 0.82 : 0.7);
    // 像素十字冲击星：尖细四芒（根部 9px → 中段 6px → 尖端 3px 连续收锋）+ 外圈四道 45° 细斜芒。
    // 星体内部通透不糊脸，让受击白闪剪影与新 HURT 像素帧清晰露出。
    const starLife = heavy ? 0.12 : 0.085;
    const addBlock = (bx, by, w, h, color, life) => state.fx.push({
      x: Math.round(bx), y: Math.round(by), vx: 0, vy: 0,
      life: life || starLife, max: life || starLife, color, size: 1, w, h, gravity: 0,
    });
    const starR = heavy ? 26 : 19;
    const starX = ix - dir * 10;
    state.fx.push({
      x: Math.round(starX), y: Math.round(iy), vx: 0, vy: 0,
      life: starLife, max: starLife, color: heavy ? '#f3d98b' : fx.hi, size: 1,
      star: 4, r: starR, ir: starR * 0.28, rot: 0, core: COLORS.cream, gravity: 0,
    });
    for (let q = 0; q < 4; q++) {
      const a = q * Math.PI * 0.5 + Math.PI * 0.25;
      const rr = starR + 8;
      addBlock(starX + Math.cos(a) * rr - 2, iy + Math.sin(a) * rr - 2, 4, 4, q % 2 ? fx.trail : COLORS.cream, starLife * 0.95);
    }
    if (heavy) {
      // 重击额外外圈 8 向远抛细火花（半径 52~74，绕开身体轮廓，不糊在角色身上）。
      for (let k = 0; k < 8; k++) {
        const a = k * Math.PI / 4 + Math.PI / 8;
        const rr = 54 + (k % 2) * 14;
        const sz = k % 2 ? 3 : 4;
        addBlock(ix + Math.cos(a) * rr - sz / 2, iy + Math.sin(a) * rr - sz / 2, sz, sz, k % 2 ? fx.hi : COLORS.cream, starLife * 0.9);
      }
      spawnRing(ix, iy, COLORS.red, 30, 0.18, 12, 3);
      spawnRing(ix, iy, COLORS.cream, 86, 0.3, 28, 2);
      const vs = playerScreen(i);
      spawnParticles(vs.x, vs.feetY - 4, [COLORS.cream, fx.trail, fx.main], 10, 90, 220, 0.34, 3, 260);
      spawnStreaks(vs.x, vs.feetY - 4, dir, [COLORS.cream, fx.trail, fx.main], 9, 80, 210, 0.3, 3, 40);
    }
    // 普通攻击不再往对手身上盖具象图标贴纸（皇冠/礼盒等会遮住多帧动作与白闪）；
    // 16 型差异交由刀锋配色、各自独立技能机制与多帧骨骼动作呈现，普攻保持干净收锋。
    // 屏幕冲击框：轻击短促、重击更强，覆盖在受击者附近；与顿帧同步停留后快速衰减。
    if (state.impact.life <= 0 || heavy) {
      const ml = heavy ? 0.12 : 0.075;
      state.impact = { life: ml, max: ml, heavy, dir, nx: clamp(c.x / STAGE_W, 0.1, 0.9), ny: clamp(c.y / STAGE_H, 0.15, 0.85) };
    }
  }

  function spawnGuardFx(i) {
    // 破防瞬间走破防专属重音/破防飘字，不再叠普通格挡 BLOCK 文字与青光。
    if (pv(i, P.GBREAK_FLASH) > 0.5) return;
    const s = playerScreen(i);
    const type = state.matchPicks[i] != null ? state.matchPicks[i] : 0;
    const fx = TYPE_FX[type] || TYPE_FX[0];
    const facing = pv(i, P.FACING) >= 0 ? 1 : -1;
    const gx = s.x + facing * 30;
    const gy = s.feetY - 48;
    spawnStreaks(gx, gy, -facing, [fx.hi, COLORS.cream, fx.main], 5, 80, 200, 0.22, 2, 100);
    spawnParticles(gx, gy, [fx.hi, COLORS.cream, COLORS.brassHi], 8, 50, 160, 0.28, 2);
    state.fx.push({ x: gx + facing * 4, y: gy - 2, vx: facing * 70, vy: 0, life: 0.12, max: 0.12, color: COLORS.cream, size: 4, gravity: 0 });
    state.fx.push({ x: gx + facing * 2, y: gy - 12, vx: facing * 30, vy: -70, life: 0.14, max: 0.14, color: fx.hi, size: 3, gravity: 0 });
    spawnRing(gx, gy, COLORS.cream, 26, 0.2, 14, 2);
    spawnRing(gx, gy, fx.main, 18, 0.16, 10, 2);
    spawnFloater(s.x, s.top - 14, 'BLOCK', COLORS.cream, 8, 0.28);
  }

  // 精准弹反：金白爆环 + 四角方框 + 大字飘字 + 一次轻量全屏闪框，和普通格挡的“BLOCK”明确区分。
  function spawnParryFx(i) {
    const s = playerScreen(i);
    const c = bodyCenter(i);
    const type = state.matchPicks[i] != null ? state.matchPicks[i] : 0;
    const fx = TYPE_FX[type] || TYPE_FX[0];
    const facing = pv(i, P.FACING) >= 0 ? 1 : -1;
    spawnRing(c.x, c.y, COLORS.brassHi, 74, 0.36, 28, 3);
    spawnRing(c.x, c.y, COLORS.cream, 50, 0.28, 20, 3);
    spawnRing(c.x, c.y, fx.main, 32, 0.22, 14, 2);
    spawnParticles(c.x, c.y, [COLORS.brassHi, COLORS.cream, fx.hi, fx.main], 22, 90, 320, 0.44, 3);
    spawnStreaks(c.x, c.y, facing, [COLORS.cream, COLORS.brassHi, fx.hi], 8, 140, 360, 0.22, 4, 120);
    spawnStreaks(c.x, c.y, -facing, [COLORS.brassHi, fx.main], 5, 90, 260, 0.2, 3, 110);
    const sl = 0.17;
    for (let k = 0; k < 4; k++) {
      const qx = c.x + (k % 2 ? 1 : -1) * 38 - 8, qy = c.y + (k < 2 ? -1 : 1) * 38 - 8;
      state.fx.push({ x: Math.round(qx - 2), y: Math.round(qy - 2), vx: 0, vy: 0, life: sl, max: sl, color: COLORS.outline, size: 1, w: 20, h: 20, gravity: 0 });
      state.fx.push({ x: Math.round(qx), y: Math.round(qy), vx: 0, vy: 0, life: sl, max: sl, color: COLORS.brassHi, size: 1, w: 16, h: 16, gravity: 0 });
      state.fx.push({ x: Math.round(qx + 4), y: Math.round(qy + 4), vx: 0, vy: 0, life: sl, max: sl, color: COLORS.cream, size: 1, w: 8, h: 8, gravity: 0 });
    }
    spawnFloater(s.x, s.top - 8, '弹反!', COLORS.brassHi, 13, 0.92);
    state.flash = { life: 0.10, max: 0.10, color: COLORS.brassHi, main: fx.main };
    state.impact = { life: 0.13, max: 0.13, heavy: true, dir: -facing, nx: clamp(c.x / STAGE_W, 0.1, 0.9), ny: clamp(c.y / STAGE_H, 0.15, 0.85) };
  }

  // 分支施放起手像素箭头：W+U 朝上、S+U 朝下、L+U 朝前双箭头、空中三向展翼，让每次分支出手一眼可辨。
  function spawnCastChevrons(x, y, facing, sv, isAir, fx) {
    const pushPx = (px, py, w, h, col, vx, vy, life) => {
      state.fx.push({ x: Math.round(px), y: Math.round(py), vx: vx || 0, vy: vy || 0, life, max: life, color: col, size: 1, w, h, gravity: 0 });
    };
    const stamp = (cx, cy, shape, col, col2, vx, vy) => {
      const off = shape === 'up' ? [[-10, 2], [10, 2], [-5, -4], [5, -4], [0, -10]]
        : shape === 'down' ? [[-10, -2], [10, -2], [-5, 4], [5, 4], [0, 10]]
          : shape === 'right' ? [[-10, -10], [-10, 10], [-5, -5], [-5, 5], [0, 0]]
            : [[10, -10], [10, 10], [5, -5], [5, 5], [0, 0]];
      for (const xy of off) {
        pushPx(cx + xy[0] - 2, cy + xy[1] - 2, 10, 10, COLORS.outline, vx, vy, 0.36);
        pushPx(cx + xy[0], cy + xy[1], 6, 6, col, vx, vy, 0.36);
        pushPx(cx + xy[0] + 1, cy + xy[1] + 1, 3, 3, col2, vx, vy, 0.36);
      }
    };
    const fwd = facing > 0 ? 'right' : 'left';
    if (isAir) {
      stamp(x, y - 40, 'up', fx.hi, COLORS.cream, 0, -90);
      stamp(x - facing * 38, y + 6, 'up', fx.main, fx.hi, -facing * 40, -60);
      stamp(x + facing * 38, y + 6, 'up', fx.main, fx.hi, facing * 40, -60);
    } else if (sv === 1) {
      stamp(x + facing * 24, y - 26, 'up', fx.hi, COLORS.cream, facing * 30, -90);
      stamp(x + facing * 46, y - 46, 'up', fx.main, fx.hi, facing * 40, -110);
    } else if (sv === 2) {
      stamp(x + facing * 24, y + 26, 'down', fx.hi, COLORS.cream, facing * 30, 60);
      stamp(x + facing * 46, y + 42, 'down', fx.main, fx.hi, facing * 40, 40);
    } else if (sv === 3) {
      stamp(x + facing * 38, y, fwd, fx.hi, COLORS.cream, facing * 140, 0);
      stamp(x + facing * 66, y, fwd, COLORS.brassHi, fx.hi, facing * 170, 0);
    } else {
      stamp(x + facing * 30, y - 6, fwd, fx.hi, COLORS.cream, facing * 100, 0);
    }
  }

  function spawnCastFx(i, isUlt) {
    const c = bodyCenter(i);
    const s = playerScreen(i);
    const type = state.matchPicks[i] != null ? state.matchPicks[i] : 0;
    const group = groupOfPlayer(i);
    const g = GROUPS[group];
    const fx = TYPE_FX[type] || TYPE_FX[0];
    const facing = pv(i, P.FACING) >= 0 ? 1 : -1;
    const isBranch = !isUlt && pv(i, P.SKILL_VARIANT) > 0.5;
    if (isUlt) {
      const skRef = SKILLS[type];
      const uv = Math.round(pv(i, P.SKILL_VARIANT));
      const ultName = uv === 1 ? (skRef && skRef.ult2 ? skRef.ult2 : '超必杀') : uv === 2 ? (skRef && skRef.ult3 ? skRef.ult3 : '极意奥义') : (skRef ? skRef.ult : '奥义');
      const awake = pv(i, P.AWAKENED) > 0.5;
      const cutLife = uv === 2 ? 1.10 : uv === 1 ? 0.68 : 0.96;
      state.cutin = { life: cutLife, max: cutLife, type, owner: i, name: ultName, awakened: awake, superKind: uv };
      state.flash = { life: 0.16, max: 0.16, color: fx.hi, main: fx.main };
      spawnRing(c.x, c.y, fx.hi, 96, 0.5, 32, 3);
      spawnRing(c.x, c.y, COLORS.red, 64, 0.36, 24, 2);
      spawnRing(c.x, s.feetY - 6, COLORS.cream, 132, 0.5, 32, 3);
      spawnRing(c.x, s.feetY - 6, fx.main, 86, 0.4, 24, 2);
      if (awake) {
        spawnRing(c.x, c.y, COLORS.cream, 156, 0.56, 32, 3);
        spawnRing(c.x, s.feetY - 6, fx.hi, 182, 0.52, 28, 3);
        spawnParticles(c.x, s.feetY - 10, [fx.hi, COLORS.cream, fx.main], 14, 100, 260, 0.56, 4, 260);
      }
      spawnParticles(c.x, s.feetY - 8, [fx.hi, COLORS.red, fx.main, COLORS.cream], 26, 90, 290, 0.58, 3, 240);
      spawnStreaks(c.x, c.y, facing, [COLORS.cream, fx.hi, fx.main], 10, 140, 320, 0.36, 3, 200);
      spawnStreaks(c.x, c.y, -facing, [fx.hi, fx.main, COLORS.cream], 6, 120, 260, 0.32, 3, 200);
      // 奥义起手五道硬边竖向光柱，从脚下直冲台上。
      for (let q = -2; q <= 2; q++) {
        const bh = 118 - Math.abs(q) * 22;
        const bx = Math.round(c.x + q * 30 - 3 + facing * 8);
        state.fx.push({ x: bx, y: Math.round(s.feetY - bh), vx: 0, vy: -70, life: 0.34, max: 0.34, color: q % 2 ? fx.main : fx.hi, size: 2, w: 7, h: bh, gravity: 0 });
        state.fx.push({ x: bx + 1, y: Math.round(s.feetY - bh * 0.8), vx: 0, vy: -50, life: 0.26, max: 0.26, color: COLORS.cream, size: 2, w: 3, h: Math.round(bh * 0.66), gravity: 0 });
      }
      spawnFloater(s.x, s.top - 6, ultName, fx.hi, 9, 0.78);
    } else {
      const sv = Math.round(pv(i, P.SKILL_VARIANT));
      const isAir = pv(i, P.SKILL_AIR) > 0.5;
      // 真实招式名：空中分支读 SKILL_AIR[type][variant]，地面读 SKILLS[type] 对应槽位。
      let skName = SKILLS[type] ? SKILLS[type].name : '人格技能';
      if (isAir && SKILL_AIR[type] && SKILL_AIR[type][sv]) {
        skName = SKILL_AIR[type][sv][0];
      } else if (sv === 1 && SKILLS[type] && SKILLS[type].branch) {
        skName = String(SKILLS[type].branch).split('：')[0].replace(/「|」/g, '').trim();
      } else if (sv === 2 && SKILLS[type] && SKILLS[type].third) {
        const raw = String(SKILLS[type].third);
        const m = raw.match(/「([^」]+)」/);
        skName = m ? m[1] : raw.split('：')[0].trim();
      } else if (sv === 3 && SKILLS[type] && SKILLS[type].fourth) {
        const raw = String(SKILLS[type].fourth);
        const m = raw.match(/「([^」]+)」/);
        skName = m ? m[1] : raw.split('：')[0].trim();
      }
      const keyLabel = isAir
        ? ['空中U', '空中W+U', '空中S+U', '空中L+U'][sv]
        : ['U', 'W+U', 'S+U', 'L+U'][sv];
      const kindTag = isAir
        ? (sv === 0 ? '空中主技' : '空中分支')
        : (sv === 0 ? '主技能' : sv === 1 ? '二技' : sv === 2 ? '三技' : '四技');
      const strong = isBranch || isAir;
      // 施放名牌：屏幕空间像素横幅（键位块 + 招式名 + 类别小签），每次出招都明确弹出。
      state.castCallouts = state.castCallouts.filter((c) => c.owner !== i);
      state.castCallouts.push({
        owner: i, sv, air: isAir, name: skName, key: keyLabel, tag: kindTag,
        main: fx.main, hi: fx.hi,
        life: strong ? 1.08 : 0.72, max: strong ? 1.08 : 0.72,
      });
      // 起手反馈：三层硬边像素环 + 像素箭头 + 短促闪屏 + 轻震，分支比主技更重。
      spawnRing(c.x, c.y, COLORS.cream, strong ? 86 : 62, 0.3, 26, 2);
      spawnRing(c.x, c.y, fx.hi, strong ? 112 : 78, 0.38, 32, 3);
      spawnRing(c.x, s.feetY - 8, fx.main, strong ? 136 : 92, 0.42, 32, 3);
      spawnParticles(c.x, s.feetY - 6, [fx.hi, COLORS.cream, fx.main], strong ? 16 : 8, 70, 210, 0.4, 2, 200);
      spawnStreaks(c.x + facing * 10, c.y, facing, [fx.hi, COLORS.cream, fx.main], strong ? 9 : 5, 150, 330, 0.3, 3, 110);
      spawnCastChevrons(c.x, c.y, facing, sv, isAir, fx);
      if (strong) {
        state.flash = { life: 0.09, max: 0.09, color: fx.hi, main: fx.main };
        state.shake = Math.max(state.shake, isAir ? 3.4 : 4.2);
      } else {
        state.shake = Math.max(state.shake, 2);
      }
    }
    if (type === 2 || type === 10) {
      // ENTJ 令旗斩 / ESTJ 铁拳：身前专属斜斩/重拳弧光。
      const ox = c.x + facing * 26;
      const oy = s.feetY - 58;
      const col = type === 2 ? fx.hi : COLORS.red;
      for (let q = 0; q < 4; q++) {
        const bx = ox + facing * (q * 14);
        const bh = 46 + q * 12;
        ctx.fillStyle = COLORS.outline;
        ctx.fillRect(bx - 3, oy - bh / 2 - 2, 10, bh + 4);
        ctx.fillStyle = q % 2 ? COLORS.cream : col;
        ctx.fillRect(bx, oy - bh / 2, 5, bh);
      }
      spawnRing(ox, oy, col, isUlt ? 58 : 42, 0.26, 16, 3);
      spawnStreaks(ox, oy, facing, [fx.hi, fx.main, COLORS.cream], isUlt ? 9 : 6, 160, 340, 0.26, 3, 160);
    } else if (type === 4 || type === 5 || type === 9 || type === 13) {
      // INFJ / INFP / ISFJ / ISFP：自身环形光环。
      const rr = type === 4 ? (isUlt ? 172 : 86) : type === 5 ? (isUlt ? 190 : 128) : type === 9 ? (isUlt ? 176 : 104) : (isUlt ? 160 : 62);
      spawnRing(c.x, s.feetY - 8, fx.main, rr, 0.42, 36, 3);
      spawnRing(c.x, s.feetY - 8, fx.hi, Math.round(rr * 0.68), 0.34, 26, 2);
      spawnParticles(c.x, s.feetY - 6, [fx.main, fx.hi, COLORS.cream], 12, 70, 190, 0.4, 2, 220);
      if (type === 5 || type === 13) {
        const cols = type === 5 ? [COLORS.cream, '#d9c8dd', fx.main, fx.hi] : ['#c44a36', COLORS.brassHi, '#5c8a6a', COLORS.cream];
        spawnParticles(c.x, c.y, cols, isUlt ? 18 : 10, 60, 170, 0.48, 2, 90);
      }
    } else if (type === 14) {
      spawnParticles(c.x - facing * 16, s.feetY - 4, [fx.main, COLORS.cream, fx.hi], 10, 60, 190, 0.3, 2, 160);
      spawnStreaks(c.x - facing * 12, s.feetY - 24, -facing, [fx.hi, fx.main, COLORS.cream], 8, 140, 300, 0.26, 3, 60);
    } else {
      // 远程/法术型：施法环 + 身前出手冲击粒子（表演/辩论/风车型光环更大）。
      const rr = (type === 6 || type === 7 || type === 15) ? (isUlt ? 84 : 60) : (type === 11 || type === 12) ? (isUlt ? 72 : 52) : (isUlt ? 66 : 44);
      spawnRing(c.x, c.y, fx.main, rr, 0.3, 20, 2);
      spawnRing(c.x, c.y, fx.hi, Math.round(rr * 0.68), 0.24, 16, 2);
      spawnRing(c.x + facing * 16, c.y, COLORS.cream, isUlt ? 48 : 34, 0.24, 16, 2);
      spawnParticles(c.x + facing * 16, c.y, [fx.main, fx.hi, COLORS.cream], 9, 50, 150, 0.38, 2, 120);
    }
    spawnStreaks(c.x + facing * 22, c.y, facing, [fx.hi, fx.main, COLORS.cream], isUlt ? 10 : 5, 90, 230, 0.3, 2, 140);
  }

  // 放射硬边光刺（灵压爆发/破防冲击用，纯平涂矩形，无渐变光晕）。
  function drawBurstRays(g, cx, cy, radius, color, thick, count, len) {
    g.save();
    g.translate(Math.round(cx), Math.round(cy));
    g.fillStyle = color;
    for (let k = 0; k < count; k++) {
      const a = (k / count) * Math.PI * 2;
      g.save();
      g.rotate(a);
      g.fillRect(Math.round(radius - len * 0.5), -Math.round(thick * 0.5), Math.round(len), thick);
      g.restore();
    }
    g.restore();
  }

  // 轮询 WASM 的瞬时表现字段（幽步 step_flash、破防 gbreak_flash、灵爆 lingbi_flash）触发一次性音效/粒子/飘字。
  // 事件位 32 位已满，这三路闪光字段是最干净的增量信号；画面本体绘制则直接由字段剩余时间确定性驱动。
  function checkFlashFx() {
    if (!wasm || typeof wasm.get_player !== 'function') return;
    const fp = state.flashPrev || (state.flashPrev = { step: [0, 0], gb: [0, 0], lb: [0, 0] });
    for (let i = 0; i < 2; i++) {
      const s = playerScreen(i);
      const st = pv(i, P.STEP_FLASH);
      if (st > fp.step[i] + 0.04) {
        audio.play('youbu');
        const fxDir = pv(i, P.FACING) >= 0 ? 1 : -1;
        for (let k = 0; k < 5; k++) {
          state.fx.push({
            x: Math.round(s.x - fxDir * (8 + k * 7)), y: Math.round(s.feetY - 20 - k * 8),
            vx: -fxDir * (90 + k * 30), vy: (k % 2 ? 1 : -1) * 16,
            life: 0.2, max: 0.2, color: k % 2 ? '#7fd9e8' : COLORS.cream, size: 3, gravity: 0,
          });
        }
      }
      fp.step[i] = st;

      const gb = pv(i, P.GBREAK_FLASH);
      if (gb > fp.gb[i] + 0.2) {
        audio.play('guardbreak');
        haptic([20, 26, 30]);
        spawnRing(s.x, s.feetY - 50, '#f05a3c', 72, 0.3, 16, 3);
        spawnParticles(s.x, s.feetY - 52, ['#f05a3c', COLORS.brassHi, COLORS.cream], 16, 90, 260, 0.42, 3);
        for (let fi = state.floaters.length - 1; fi >= 0; fi--) {
          if (state.floaters[fi].text === 'BLOCK' && Math.abs(state.floaters[fi].x - s.x) < 90) state.floaters.splice(fi, 1);
        }
        spawnFloater(s.x, s.feetY - 134, '破防!', '#f05a3c', 13, 0.95);
        state.shake = Math.max(state.shake, 11);
        if (!state.reducedMotion) state.impact = { life: 0.14, max: 0.14, heavy: true, dir: 0, nx: 0.5, ny: 0.45 };
      }
      fp.gb[i] = gb;

      const lb = pv(i, P.LINGBI_FLASH);
      if (lb > fp.lb[i] + 0.1) {
        audio.play('lingbi');
        haptic([16, 24, 20]);
        spawnFloater(s.x, s.feetY - 116, '灵压爆发', '#e8a838', 11, 0.75);
        spawnParticles(s.x, s.feetY - 48, [COLORS.cream, '#e8a838'], 14, 130, 300, 0.3, 3);
        state.shake = Math.max(state.shake, 9);
        if (!state.reducedMotion) state.impact = { life: 0.1, max: 0.1, heavy: false, dir: 0, nx: 0.5, ny: 0.5 };
      }
      fp.lb[i] = lb;
    }
  }

  function handleEvents(mask) {
    if (mask) {
      if (mask & EV.GO) {
        audio.play('go');
        state.fx = [];
        state.rings = [];
        state.floaters = [];
        state.castCallouts.length = 0;
        state.slashEchoes = [];
        state.runDustT = [0, 0];
        state.cutin.life = 0;
        state.flash.life = 0;
        state.shake = 0;
        state.impact = { life: 0, max: 0.08, heavy: false, dir: 0, nx: 0.5, ny: 0.5 };
        state.hpPrev = [pv(0, P.HP), pv(1, P.HP)];
        state.hpLag = [pv(0, P.HP), pv(1, P.HP)];
      }
      if (mask & EV.ATK0) { audio.play('swing'); spawnSwingFx(0); }
      if (mask & EV.ATK1) { audio.play('swing'); spawnSwingFx(1); }
      if (mask & EV.DASH0) { audio.play('dash'); spawnDashDust(0); }
      if (mask & EV.DASH1) { audio.play('dash'); spawnDashDust(1); }
      if (mask & EV.JUMP0) { audio.play('jump'); spawnJumpDust(0); }
      if (mask & EV.JUMP1) { audio.play('jump'); spawnJumpDust(1); }
      if (mask & EV.LAND0) { audio.play('land'); spawnLandDust(0); }
      if (mask & EV.LAND1) { audio.play('land'); spawnLandDust(1); }
      if (mask & EV.HIT0) {
        const dmg = Math.max(0, state.hpPrev[0] - pv(0, P.HP));
        audio.play(dmg >= 9.5 ? 'heavy' : 'hit');
        haptic(dmg >= 9.5 ? 24 : 10);
        spawnHitFx(0, dmg);
        state.shake = Math.max(state.shake, dmg >= 14 ? 11 : dmg >= 9.5 ? 7 : 3);
      }
      if (mask & EV.HIT1) {
        const dmg = Math.max(0, state.hpPrev[1] - pv(1, P.HP));
        audio.play(dmg >= 9.5 ? 'heavy' : 'hit');
        haptic(dmg >= 9.5 ? 24 : 10);
        spawnHitFx(1, dmg);
        state.shake = Math.max(state.shake, dmg >= 14 ? 11 : dmg >= 9.5 ? 7 : 3);
      }
      if (mask & EV.SKILL0) {
        const tp = state.matchPicks[0];
        const br = pv(0, P.SKILL_VARIANT) > 0.5 || pv(0, P.SKILL_AIR) > 0.5;
        audio.play(br ? 'branch' : (tp === 14 ? 'dash' : 'skill'));
        spawnCastFx(0, false);
      }
      if (mask & EV.SKILL1) {
        const tp = state.matchPicks[1];
        const br = pv(1, P.SKILL_VARIANT) > 0.5 || pv(1, P.SKILL_AIR) > 0.5;
        audio.play(br ? 'branch' : (tp === 14 ? 'dash' : 'skill'));
        spawnCastFx(1, false);
      }
      if (mask & EV.ULT0) { audio.play('ult'); haptic([12, 24, 18]); spawnCastFx(0, true); state.shake = Math.max(state.shake, 8); }
      if (mask & EV.ULT1) { audio.play('ult'); spawnCastFx(1, true); state.shake = Math.max(state.shake, 8); }
      if (mask & EV.READY0) spawnReadyFx(0);
      if (mask & EV.READY1) spawnReadyFx(1);
      if (mask & EV.GUARD0 && pv(0, P.GBREAK_FLASH) <= 0.5) { audio.play('guard'); haptic(8); spawnGuardFx(0); state.shake = Math.max(state.shake, 3); }
      if (mask & EV.GUARD1 && pv(1, P.GBREAK_FLASH) <= 0.5) { audio.play('guard'); spawnGuardFx(1); state.shake = Math.max(state.shake, 3); }
      if (mask & EV.PROJ0) spawnProjFx(0);
      if (mask & EV.PROJ1) spawnProjFx(1);
      if (mask & EV.UKEMI0) { haptic(10); spawnUkemiFx(0); }
      if (mask & EV.UKEMI1) spawnUkemiFx(1);
      if (mask & EV.SUB0) { haptic(16); spawnSubFx(0); }
      if (mask & EV.SUB1) spawnSubFx(1);
      if (mask & EV.PARRY0) { haptic(18); spawnParryFx(0); state.shake = Math.max(state.shake, 10); }
      if (mask & EV.PARRY1) { spawnParryFx(1); state.shake = Math.max(state.shake, 10); }
      if (mask & EV.SHIELD) {
        audio.play('shield');
        const shieldTypes = [4, 9, 11, 12, 15];
        let idx = -1;
        for (let i = 0; i < 2; i++) {
          if (shieldTypes.indexOf(state.matchPicks[i]) >= 0 && pv(i, P.SHIELD) <= 0.01 && pv(i, P.SKILL_FLASH) > 0.08) { idx = i; break; }
        }
        if (idx < 0) idx = shieldTypes.indexOf(state.matchPicks[0]) >= 0 ? 0 : 1;
        const c = bodyCenter(idx);
        const g = GROUPS[groupOfPlayer(idx)];
        spawnRing(c.x, c.y, COLORS.cream, 58, 0.34, 24, 2);
        spawnRing(c.x, c.y, COLORS.brassHi, 40, 0.28, 18, 2);
        spawnParticles(c.x, c.y, [COLORS.cream, COLORS.brassHi, g.color], 10, 60, 180, 0.36, 2);
        state.shake = Math.max(state.shake, 3);
      }
      if (mask & EV.DODGE) {
        audio.play('dodge');
        let idx = 0;
        for (let i = 0; i < 2; i++) if (pv(i, P.INVULN) > 0.02) { idx = i; break; }
        const s = playerScreen(idx);
        spawnFloater(s.x, s.top + 6, 'DODGE', COLORS.cream, 8, 0.5);
      }
      if (mask & EV.ROUND_END) {
        const reason = wasm.get_round_reason();
        audio.play(reason === 0 ? 'ko' : 'round');
        haptic(reason === 0 ? [30, 40, 60] : 18);
        state.shake = Math.max(state.shake, reason === 0 ? 16 : 10);
        if (reason === 0 && !state.reducedMotion) {
          state.impact = { life: 0.24, max: 0.24, heavy: true, dir: 0, nx: 0.5, ny: 0.5 };
        }
        const w = wasm.get_round_winner();
        if (w === 0 || w === 1) {
          const l = 1 - w;
          const c = bodyCenter(l);
          const g = GROUPS[groupOfPlayer(w)];
          spawnRing(c.x, c.y, g.color, 150, 0.6, 36, 3);
          spawnRing(c.x, c.y, COLORS.cream, 96, 0.46, 28, 2);
          spawnParticles(c.x, c.y, [g.color, COLORS.brassHi, COLORS.cream, COLORS.red], 24, 90, 300, 0.72, 3);
          spawnFloater(c.x, c.y - 40, reason === 0 ? 'K.O.!' : 'TIME UP', COLORS.brassHi, 10, 0.9);
        }
      }
    }
    for (let i = 0; i < 2; i++) {
      const gain = pv(i, P.HP) - state.hpPrev[i];
      if (gain > 1.2) {
        const s = playerScreen(i);
        spawnFloater(s.x, s.top + 2, '+' + Math.round(gain), '#8fc08a', 10, 0.8);
        spawnParticles(s.x, s.feetY - 34, ['#8fc08a', COLORS.cream, COLORS.brassHi], 7, 40, 110, 0.4, 2, -80);
      }
    }
    state.hpPrev[0] = pv(0, P.HP);
    state.hpPrev[1] = pv(1, P.HP);
  }

  function spawnDashDust(i) {
    const s = playerScreen(i);
    const facing = pv(i, P.FACING) >= 0 ? 1 : -1;
    const g = GROUPS[groupOfPlayer(i)];
    const type = state.matchPicks[i] != null ? state.matchPicks[i] : 0;
    const fx = TYPE_FX[type] || TYPE_FX[0];
    spawnParticles(s.x - facing * 16, s.feetY - 4, [fx.trail, COLORS.cream, g.color], 7, 50, 150, 0.28, 2, 150);
    spawnStreaks(s.x - facing * 22, s.feetY - 30, -facing, [fx.hi, fx.main, COLORS.cream], 4, 90, 220, 0.22, 2, 80);
  }
  function spawnJumpDust(i) {
    if (Math.abs(pv(i, P.Y) - pv(i, P.SUPPORT_Y)) > 20) return;
    const s = playerScreen(i);
    const g = GROUPS[groupOfPlayer(i)];
    spawnParticles(s.x, s.feetY - 2, [g.soft, COLORS.cream], 6, 35, 100, 0.24, 2, 110);
    spawnStreaks(s.x, s.feetY - 3, 1, [g.soft, COLORS.cream], 2, 30, 70, 0.2, 2, 20);
    spawnStreaks(s.x, s.feetY - 3, -1, [g.soft, COLORS.cream], 2, 30, 70, 0.2, 2, 20);
  }
  function spawnLandDust(i) {
    const s = playerScreen(i);
    const g = GROUPS[groupOfPlayer(i)];
    const type = state.matchPicks[i] != null ? state.matchPicks[i] : 0;
    const fx = TYPE_FX[type] || TYPE_FX[0];
    spawnParticles(s.x, s.feetY - 2, [g.soft, COLORS.cream, fx.trail], 8, 45, 130, 0.26, 2, 100);
    spawnStreaks(s.x, s.feetY - 4, 1, [COLORS.cream, fx.trail], 4, 70, 170, 0.24, 2, 18);
    spawnStreaks(s.x, s.feetY - 4, -1, [COLORS.cream, fx.trail], 4, 70, 170, 0.24, 2, 18);
    spawnRing(s.x, s.feetY - 2, fx.trail, 22, 0.18, 12, 2);
  }
  function spawnReadyFx(i) {
    audio.play('ready');
    const c = bodyCenter(i);
    spawnRing(c.x, c.y, COLORS.brassHi, 62, 0.42, 24, 2);
    spawnParticles(c.x, c.y, [COLORS.brassHi, COLORS.cream], 10, 50, 130, 0.44, 2, 60);
    spawnFloater(c.x, c.y - 46, 'MAX', COLORS.brassHi, 9, 0.75);
  }
  function spawnProjFx(i) {
    audio.play('projectile');
    const facing = pv(i, P.FACING) >= 0 ? 1 : -1;
    const s = playerScreen(i);
    const type = state.matchPicks[i] != null ? state.matchPicks[i] : 0;
    const fx = TYPE_FX[type] || TYPE_FX[0];
    // 按弹道类型对齐枪口：INTP 抛物线烧瓶略高，ESTP 贴地滑板低位。
    const ox = s.x + facing * (type === 1 ? 46 : 54);
    const oy = s.feetY - (type === 1 ? 74 : type === 14 ? 26 : 63);
    spawnRing(ox, oy, COLORS.cream, 26, 0.18, 14, 2);
    spawnRing(ox, oy, fx.main, 38, 0.24, 18, 3);
    spawnStreaks(ox, oy, facing, [fx.hi, fx.main, COLORS.cream], 6, 100, 230, 0.22, 2, 130);
    spawnParticles(ox, oy, [fx.main, fx.hi, COLORS.cream], 7, 40, 120, 0.28, 2, 70);
  }

  function spawnUkemiFx(i) {
    audio.play('ukemi');
    const s = playerScreen(i);
    const g = GROUPS[groupOfPlayer(i)];
    const air = pv(i, P.Y) - pv(i, P.SUPPORT_Y) > 14;
    if (air) {
      spawnRing(s.x, s.feetY - 44, COLORS.cream, 20, 0.22, 14, 2);
      spawnRing(s.x, s.feetY - 44, g.color, 30, 0.28, 12, 2);
      spawnParticles(s.x, s.feetY - 40, [COLORS.cream, COLORS.brassHi, g.color], 8, 50, 130, 0.32, 2, 120);
      spawnFloater(s.x, s.top - 2, '受身!', COLORS.cream, 9, 0.62);
    } else {
      // 地面受身翻滚：沿滚动方向扬起一串尘土和速度线，给足“从连段里滚出去”的反馈。
      const dir = pv(i, P.VX) >= 0 ? 1 : -1;
      spawnRing(s.x, s.feetY - 6, COLORS.cream, 34, 0.24, 16, 2);
      spawnRing(s.x, s.feetY - 6, g.color, 24, 0.2, 12, 2);
      spawnParticles(s.x - dir * 10, s.feetY - 6, [g.soft, COLORS.cream, COLORS.brassHi], 12, 60, 200, 0.34, 3, 160);
      spawnStreaks(s.x - dir * 26, s.feetY - 16, -dir, [COLORS.cream, g.soft, COLORS.brassHi], 7, 110, 280, 0.24, 3, 90);
      spawnFloater(s.x, s.top + 2, '翻滚!', COLORS.cream, 10, 0.66);
    }
  }

  function spawnSubFx(i) {
    audio.play('sub');
    const s = playerScreen(i);
    const old = state.tickPrev[i] || s;
    const type = state.matchPicks[i] != null ? state.matchPicks[i] : 0;
    const fx = TYPE_FX[type] || TYPE_FX[0];
    const g = GROUPS[groupOfPlayer(i)];
    const stamp = (bx, by, bw, bh, color, life, ss, vy) => state.fx.push({
      x: Math.round(bx), y: Math.round(by), vx: 0, vy: vy || 0,
      life: life, max: life, color, size: 1, w: Math.round(bw), h: Math.round(bh), gravity: 0, still: ss,
    });
    const out = (bx, by, bw, bh, color, life, vy) => {
      stamp(bx - 2, by - 2, bw + 4, bh + 4, COLORS.outline, life, true, vy);
      stamp(bx, by, bw, bh, color, life, true, vy);
    };
    // 原位置：硬边像素烟团 + 一截替身木桩（致敬忍者替身术），让“留下东西挨打”一眼可见。
    const lx = Math.round(old.x), ly = Math.round(old.feetY);
    spawnParticles(old.x, old.feetY - 34, [COLORS.cream, COLORS.parch, g.soft, COLORS.brassHi], 18, 70, 220, 0.44, 3, 160);
    spawnRing(old.x, old.feetY - 36, COLORS.cream, 58, 0.34, 24, 3);
    spawnRing(old.x, old.feetY - 36, fx.main, 40, 0.26, 18, 2);
    const puffs = [[-26, -18, 16, 12], [-6, -27, 20, 14], [16, -22, 16, 12], [-18, -48, 15, 12], [12, -52, 17, 14], [30, -42, 12, 10], [-32, -36, 11, 10]];
    for (let k = 0; k < puffs.length; k++) out(lx + puffs[k][0], ly + puffs[k][1], puffs[k][2], puffs[k][3], k % 2 ? COLORS.cream : '#e6d2b2', 0.4);
    out(lx - 13, ly - 64, 26, 60, COLORS.outline, 0.44);
    stamp(lx - 10, ly - 61, 20, 54, COLORS.copper, 0.44, true);
    stamp(lx - 10, ly - 61, 5, 54, COLORS.copperLight, 0.44, true);
    stamp(lx - 10, ly - 61, 20, 7, '#c9a36a', 0.44, true);
    stamp(lx - 6, ly - 38, 10, 4, COLORS.brassDeep, 0.44, true);
    stamp(lx - 3, ly - 22, 6, 4, COLORS.brassDeep, 0.44, true);
    stamp(lx + 8, ly - 68, 11, 5, '#5c8a6a', 0.42, true);
    stamp(lx + 15, ly - 65, 8, 4, '#7aa17e', 0.42, true);
    // 瞬移轨迹：从木桩到现身点的断续像素残影。
    for (let k = 1; k <= 8; k++) {
      const t = k / 9;
      const bx = old.x + (s.x - old.x) * t, by = old.feetY - 40 + (s.feetY - old.feetY) * t;
      const off = k % 2 ? 5 : -5;
      out(bx - 4 + off, by - 4 - off, 8, 8, k % 2 ? fx.hi : COLORS.cream, 0.17);
      if (k % 3 === 0) out(bx - 7, by + 2 + off, 5, 5, fx.main, 0.15);
    }
    // 现身位置：爆发星光 + 双层环 + 像素烟雾，强调“挣脱成功、绕到身后”。
    const nx = Math.round(s.x), ny = Math.round(s.feetY - 42);
    spawnRing(s.x, s.feetY - 40, COLORS.cream, 62, 0.34, 26, 3);
    spawnRing(s.x, s.feetY - 40, COLORS.brassHi, 40, 0.26, 18, 2);
    spawnParticles(s.x, s.feetY - 38, [COLORS.cream, g.soft, COLORS.brassHi, fx.hi], 16, 80, 230, 0.42, 3, 140);
    spawnStreaks(s.x, s.feetY - 40, pv(i, P.FACING) >= 0 ? 1 : -1, [fx.hi, COLORS.cream, fx.main], 7, 110, 260, 0.24, 3, 160);
    const sl = 0.16;
    stamp(nx - 46, ny - 4, 92, 8, COLORS.outline, sl, true);
    stamp(nx - 4, ny - 46, 8, 92, COLORS.outline, sl, true);
    stamp(nx - 42, ny - 2, 84, 4, COLORS.cream, sl, true);
    stamp(nx - 2, ny - 42, 4, 84, COLORS.cream, sl, true);
    stamp(nx - 14, ny - 14, 28, 28, COLORS.outline, sl, true);
    stamp(nx - 11, ny - 11, 22, 22, fx.hi, sl, true);
    stamp(nx - 5, ny - 5, 10, 10, COLORS.cream, sl, true);
    spawnFloater(s.x, s.top - 8, '替身!', COLORS.brassHi, 12, 0.86);
    state.shake = Math.max(state.shake, 8);
  }

  // 挥击起手：脚下尘、前方速度线、刃口气环；重招补地裂和碎石，让“出招动作”本身也有戏。

  // 挥空极简反馈：只掉几粒刃口小火星（终结斩多两粒），不刷地面裂纹和大圆环，让画面干净、命中反馈更突出。
  function spawnSwingFx(i) {
    const s = playerScreen(i);
    const type = state.matchPicks[i] != null ? state.matchPicks[i] : 0;
    const fx = TYPE_FX[type] || TYPE_FX[0];
    const facing = pv(i, P.FACING) >= 0 ? 1 : -1;
    const stage = Math.round(pv(i, P.ATK_STAGE));
    if (wasm && typeof wasm.get_j_spec === 'function' && wasm.get_player(i, 46) > 0.5) {
      const jPos = Math.round(wasm.get_player(i, 47));
      const js = getJSpec(type, jPos);
      if (js.reach <= 0) return;
      const tipJx = s.x + facing * Math.min(js.reach * 0.82, 185);
      const tipJy = s.feetY - 54;
      for (let k = 0; k < 2; k++) {
        state.fx.push({
          x: Math.round(tipJx + (Math.random() - 0.5) * 10), y: Math.round(tipJy + (Math.random() - 0.5) * 20),
          vx: facing * (50 + Math.random() * 70), vy: (Math.random() - 0.5) * 80,
          life: 0.11, max: 0.12, color: k % 2 ? COLORS.cream : fx.hi, size: 2, gravity: 0,
        });
      }
      return;
    }
    const finisher = stage === 3 || stage === 9;
    const tipX = s.x + facing * (stage === 4 || stage === 10 ? 40 : 92);
    const tipY = s.feetY - (stage === 4 || stage === 10 ? 118 : stage === 5 ? 12 : 64);
    const n = finisher ? 5 : 3;
    for (let k = 0; k < n; k++) {
      state.fx.push({
        x: Math.round(tipX + (Math.random() - 0.5) * 16),
        y: Math.round(tipY + (Math.random() - 0.5) * 22),
        vx: facing * (60 + Math.random() * 90) + (Math.random() - 0.5) * 40,
        vy: (Math.random() - 0.5) * 90 - 20,
        life: 0.13 + Math.random() * 0.06, max: 0.2,
        color: k % 2 ? COLORS.cream : fx.hi, size: 2, gravity: 0,
      });
    }
  }
  function pushSlashEcho(i) {
    const s = playerScreen(i);
    const type = state.matchPicks[i] != null ? state.matchPicks[i] : 0;
    const facing = pv(i, P.FACING) >= 0 ? 1 : -1;
    const stage = pv(i, P.ATK_STAGE);
    state.slashEchoes.push({
      i, type, stage, facing,
      px: s.x + facing * 15, feetY: s.feetY,
      hi: 0,
      life: 0.085, max: 0.085,
    });
    if (state.slashEchoes.length > 12) state.slashEchoes.shift();
  }

  function updateFx(dt) {
    if (dt <= 0) return;
    for (let i = state.fx.length - 1; i >= 0; i--) {
      const p = state.fx[i];
      p.life -= dt;
      if (p.life <= 0) { state.fx.splice(i, 1); continue; }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += p.gravity * dt;
      const drag = Math.max(0, 1 - 2.6 * dt);
      p.vx *= drag;
    }
    for (let i = state.rings.length - 1; i >= 0; i--) {
      const r = state.rings[i];
      r.life -= dt;
      if (r.life <= 0) state.rings.splice(i, 1);
    }
    for (let i = state.floaters.length - 1; i >= 0; i--) {
      const f = state.floaters[i];
      f.life -= dt;
      if (f.life <= 0) { state.floaters.splice(i, 1); continue; }
      f.y += f.vy * dt;
      f.vy *= Math.max(0, 1 - 2.2 * dt);
    }
    for (let i = state.castCallouts.length - 1; i >= 0; i--) {
      const cc = state.castCallouts[i];
      cc.life -= dt;
      if (cc.life <= 0) state.castCallouts.splice(i, 1);
    }
    state.shake = Math.max(0, state.shake - 34 * dt);
    if (state.impact.life > 0) state.impact.life = Math.max(0, state.impact.life - dt);
    for (let i = state.slashEchoes.length - 1; i >= 0; i--) {
      const e = state.slashEchoes[i];
      e.life -= dt;
      if (e.life <= 0) state.slashEchoes.splice(i, 1);
    }
    if (state.cutin.life > 0) state.cutin.life = Math.max(0, state.cutin.life - dt);
    if (state.flash.life > 0) state.flash.life = Math.max(0, state.flash.life - dt);
  }

  // ---------- 舞台背景与渲染 ----------

  function buildStageBackground() {
    const stageId = clamp(Number.isInteger(state.stage) ? state.stage : 0, 0, STAGE_DEFS.length - 1);
    // 先画一块原生 960×540 舞台布景，再按开间（bay）铺到 2640 宽长卷轴上：中间开间居中，左右各延伸一跨。
    const tmp = document.createElement('canvas');
    tmp.width = STAGE_W;
    tmp.height = STAGE_H;
    const tg = tmp.getContext('2d');
    if (!tg) return;
    tg.imageSmoothingEnabled = false;
    drawStageBase(tg, stageId);

    const BG_W = STAGE_HALF * 2, BG_H = 850;
    const bg = document.createElement('canvas');
    bg.width = BG_W;
    bg.height = BG_H;
    const g = bg.getContext('2d');
    if (!g) return;
    g.imageSmoothingEnabled = false;

    // Create 色盘统一：每舞台两块大色面（顶墙主色 + 地面基座暗色）
    const topFills = ['#2f5d62', '#2c343a', '#7fa6b5', '#1f2433', '#352327'];
    const botFills = ['#303030', '#1e1e1e', '#1c3a40', '#14161d', '#150c0e'];
    g.fillStyle = topFills[stageId]; g.fillRect(0, 0, BG_W, BG_H);
    g.fillStyle = botFills[stageId]; g.fillRect(0, BG_TOP + 540, BG_W, BG_H - (BG_TOP + 540));

    // 三个开间中心位于世界 x = -960 / 0 / +960（bg 左边缘对应世界 x = -1320）。
    for (const dx of [-120, 840, 1800]) {
      g.drawImage(tmp, dx, BG_TOP);
      // 开间顶部向上延展一小段平涂墙带与顶梁，镜头上摇时不露底。
      g.fillStyle = topFills[stageId];
      g.fillRect(dx, 0, STAGE_W, BG_TOP);
    }
    // 顶梁线脚（平涂硬边，Create 纯色条带：深描边 + 舞台强调条 + 1px 内亮边）
    g.fillStyle = COLORS.outline; g.fillRect(0, BG_TOP - 14, BG_W, 14);
    g.fillStyle = ['#bf9a44', '#bf9a44', '#f6ead4', '#575757', '#bf9a44'][stageId];
    g.fillRect(0, BG_TOP - 8, BG_W, 5);
    g.fillStyle = ['#d9bc6a', '#d9bc6a', '#cdb28b', '#8d8f8d', '#d9bc6a'][stageId];
    g.fillRect(0, BG_TOP - 11, BG_W, 2);

    // 在 ±480 开间接缝与 ±1320 世界边界各画一根落地立柱，把拼缝变成大厅建筑柱并标出场地尽头。
    const colPal = [
      { body: '#875a4d', hi: '#aa786a', band: '#bf9a44', cap: '#d9bc6a' },
      { body: '#714a40', hi: '#aa786a', band: '#bf9a44', cap: '#d9bc6a' },
      { body: '#f6ead4', hi: '#fbf3df', band: '#cdb28b', cap: '#2f5d62' },
      { body: '#404040', hi: '#575757', band: '#34496b', cap: '#bf9a44' },
      { body: '#714a40', hi: '#aa786a', band: '#bf9a44', cap: '#d9bc6a' },
    ][stageId];
    const colForWorldX = (wx) => Math.round(STAGE_HALF + wx);
    for (const wx of [-480, 480]) {
      const cx = colForWorldX(wx);
      g.fillStyle = COLORS.outline; g.fillRect(cx - 21, 0, 42, GROUND_Y + BG_TOP);
      g.fillStyle = colPal.body; g.fillRect(cx - 17, 0, 34, GROUND_Y + BG_TOP);
      g.fillStyle = colPal.hi; g.fillRect(cx - 13, 0, 7, GROUND_Y + BG_TOP);
      g.fillStyle = colPal.band; g.fillRect(cx - 21, BG_TOP - 26, 42, 20);
      g.fillStyle = colPal.cap; g.fillRect(cx - 17, BG_TOP - 22, 34, 6);
    }
    state.bgCanvas = bg;
  }
  function drawStageWorkshop(g) {
    const W = STAGE_W, H = STAGE_H, GY = GROUND_Y;
    // —— 铜梁工坊：深板岩暗墙大面 + 奶油天窗 + 紫铜背墙 + 黄铜横梁 ——
    g.fillStyle = '#2c343a'; g.fillRect(0, 0, W, GY);
    g.fillStyle = '#37434a'; g.fillRect(0, 0, W, 122);
    // 顶部天窗：一整条奶油光带 + 黄铜窗棂（等距纯色竖条）
    g.fillStyle = '#100c0a'; g.fillRect(120, 28, 720, 72);
    g.fillStyle = '#fbf3df'; g.fillRect(126, 34, 708, 60);
    g.fillStyle = '#e4cca9'; g.fillRect(126, 84, 708, 10);
    g.fillStyle = '#bf9a44'; for (let x = 126; x < 834; x += 118) g.fillRect(x, 34, 8, 60);
    // 铜梁横梁：深描边 + 黄铜主条 + 亮边 + 暗底
    g.fillStyle = '#100c0a'; g.fillRect(0, 126, W, 22);
    g.fillStyle = '#bf9a44'; g.fillRect(0, 130, W, 12);
    g.fillStyle = '#d9bc6a'; g.fillRect(0, 130, W, 3);
    g.fillStyle = '#6f5220'; g.fillRect(0, 138, W, 4);
    // 紫铜板背墙：大色面 + 竖缝两档色 + 极细双线内框（去掉铆点）
    g.fillStyle = '#100c0a'; g.fillRect(78, 164, 804, 196);
    g.fillStyle = '#875a4d'; g.fillRect(84, 170, 792, 184);
    g.fillStyle = '#aa786a'; g.fillRect(84, 170, 792, 5);
    g.fillStyle = '#714a40'; g.fillRect(84, 348, 792, 6);
    for (let x = 214; x < 876; x += 132) {
      g.fillStyle = '#100c0a'; g.fillRect(x, 170, 4, 184);
      g.fillStyle = '#714a40'; g.fillRect(x + 4, 170, 10, 184);
      g.fillStyle = '#aa786a'; g.fillRect(x + 14, 170, 3, 184);
    }
    g.fillStyle = '#bf9a44';
    g.fillRect(106, 192, 748, 2); g.fillRect(106, 192, 2, 140);
    g.fillRect(852, 192, 2, 140); g.fillRect(106, 330, 748, 2);
    // 两侧铜柱
    g.fillStyle = '#100c0a'; g.fillRect(0, 0, 30, GY); g.fillRect(930, 0, 30, GY);
    g.fillStyle = '#714a40'; g.fillRect(4, 0, 22, GY); g.fillRect(934, 0, 22, GY);
    g.fillStyle = '#aa786a'; g.fillRect(8, 0, 5, GY); g.fillRect(938, 0, 5, GY);
    g.fillStyle = '#bf9a44'; g.fillRect(0, 126, 30, 22); g.fillRect(930, 126, 30, 22);
    g.fillStyle = '#100c0a'; g.fillRect(0, 148, 30, 3); g.fillRect(930, 148, 30, 3);
    // 后印象派补色 dab：深青小色块落在铜板下角与梁端（黄铜↔深青）
    g.fillStyle = '#2f5d62';
    g.fillRect(98, 336, 8, 4); g.fillRect(864, 318, 4, 8); g.fillRect(232, 136, 24, 4);
    // 地面：黄铜台沿 + 紫铜板 + 深板岩底座
    g.fillStyle = '#100c0a'; g.fillRect(0, GY, W, H - GY);
    g.fillStyle = '#d9bc6a'; g.fillRect(0, GY + 3, W, 4);
    g.fillStyle = '#bf9a44'; g.fillRect(0, GY + 7, W, 10);
    g.fillStyle = '#100c0a'; g.fillRect(0, GY + 17, W, 3);
    g.fillStyle = '#875a4d'; g.fillRect(0, GY + 20, W, 46);
    g.fillStyle = '#aa786a'; g.fillRect(0, GY + 20, W, 3);
    g.fillStyle = '#714a40'; for (let x = 40; x < W; x += 96) g.fillRect(x, GY + 23, 4, 43);
    g.fillStyle = '#100c0a'; g.fillRect(0, GY + 66, W, 3);
    g.fillStyle = '#303030'; g.fillRect(0, GY + 69, W, H - GY - 75);
    g.fillStyle = '#404040'; g.fillRect(0, GY + 69, W, 4);
    g.fillStyle = '#1c1c1c'; g.fillRect(0, H - 6, W, 6);
  }

  function drawStageSky(g) {
    const W = STAGE_W, H = STAGE_H, GY = GROUND_Y;
    // —— 云上回廊：天青大色面 + 奶油阶梯云 + 深青拱廊 + 奶油柱列 ——
    g.fillStyle = '#7fa6b5'; g.fillRect(0, 0, W, GY);
    g.fillStyle = '#93b7c2'; g.fillRect(0, 150, W, 104);
    // 阶梯云团：冷灰蓝暗面 + 奶油亮面（两块结构色）
    g.fillStyle = '#c3d3d6';
    g.fillRect(52, 116, 210, 30); g.fillRect(84, 96, 140, 24); g.fillRect(702, 100, 220, 30); g.fillRect(742, 78, 140, 26);
    g.fillStyle = '#fbf3df';
    g.fillRect(56, 112, 196, 22); g.fillRect(88, 94, 104, 18); g.fillRect(706, 96, 204, 22); g.fillRect(746, 76, 112, 20);
    g.fillRect(330, 58, 120, 18); g.fillRect(360, 44, 62, 16);
    // 后印象派补色 dab：云暗面掺赭黄短块（暖冷相击）
    g.fillStyle = '#c99a3e';
    g.fillRect(228, 132, 10, 4); g.fillRect(252, 128, 6, 6); g.fillRect(876, 118, 10, 4);
    // 暖阳：黄铜方日 + 奶油内芯
    g.fillStyle = '#100c0a'; g.fillRect(814, 26, 46, 46);
    g.fillStyle = '#bf9a44'; g.fillRect(818, 30, 38, 38);
    g.fillStyle = '#fbf3df'; g.fillRect(828, 40, 18, 18);
    // 远处拱廊：深青大色面
    g.fillStyle = '#2f5d62'; g.fillRect(0, 254, W, 66);
    g.fillStyle = '#3d7378'; g.fillRect(0, 254, W, 7);
    // 柱列：奶油柱身 + 单侧暗面，落在同一水平面
    for (let x = 96; x < 880; x += 112) {
      g.fillStyle = '#100c0a'; g.fillRect(x - 4, 206, 30, 110);
      g.fillStyle = '#f6ead4'; g.fillRect(x, 210, 22, 104);
      g.fillStyle = '#cdb28b'; g.fillRect(x + 14, 210, 8, 104);
      g.fillStyle = '#bf9a44'; g.fillRect(x - 4, 204, 30, 8);
      g.fillStyle = '#100c0a'; g.fillRect(x - 4, 212, 30, 2);
    }
    // 檐口横梁：深描边 + 奶油主条 + 黄铜细线
    g.fillStyle = '#100c0a'; g.fillRect(60, 188, 840, 20);
    g.fillStyle = '#f6ead4'; g.fillRect(64, 192, 832, 10);
    g.fillStyle = '#bf9a44'; g.fillRect(64, 202, 832, 3);
    // 栏杆
    g.fillStyle = '#fbf3df'; g.fillRect(0, 316, W, 12);
    g.fillStyle = '#100c0a'; g.fillRect(0, 314, W, 2); g.fillRect(0, 328, W, 2);
    g.fillStyle = '#bf9a44'; g.fillRect(0, 324, W, 4);
    g.fillStyle = '#f6ead4'; for (let x = 24; x < W; x += 64) g.fillRect(x, 330, 14, 22);
    // 地面：奶油压顶 + 深青台面 + 暗青基座
    g.fillStyle = '#100c0a'; g.fillRect(0, GY, W, H - GY);
    g.fillStyle = '#fbf3df'; g.fillRect(0, GY + 3, W, 4);
    g.fillStyle = '#2f5d62'; g.fillRect(0, GY + 7, W, 10);
    g.fillStyle = '#100c0a'; g.fillRect(0, GY + 17, W, 3);
    g.fillStyle = '#3d7378'; g.fillRect(0, GY + 20, W, 46);
    g.fillStyle = '#2f5d62'; for (let x = 48; x < W; x += 94) g.fillRect(x, GY + 20, 4, 46);
    g.fillStyle = '#100c0a'; g.fillRect(0, GY + 66, W, 3);
    g.fillStyle = '#1c3a40'; g.fillRect(0, GY + 69, W, H - GY - 75);
    g.fillStyle = '#142b30'; g.fillRect(0, H - 6, W, 6);
  }

  function drawStageStorm(g) {
    const W = STAGE_W, H = STAGE_H, GY = GROUND_Y;
    // —— 雷暴高塔：板岩蓝黑夜空 + 两档风暴云 + 深板岩塔楼 + 暖阳窗与黄铜细线 ——
    g.fillStyle = '#1f2433'; g.fillRect(0, 0, W, GY);
    // 风暴云层：两档蓝灰大块
    g.fillStyle = '#2a3245'; g.fillRect(0, 36, W, 64); g.fillRect(100, 18, 330, 44); g.fillRect(540, 14, 310, 48);
    g.fillStyle = '#3b465c'; g.fillRect(58, 72, 270, 20); g.fillRect(596, 58, 252, 22); g.fillRect(330, 86, 224, 16);
    // 高塔块面：深板岩墙体 + 群青亮棱 + 暖阳亮窗（等距 6 扇）
    g.fillStyle = '#333b4d'; g.fillRect(0, 118, W, 152);
    g.fillStyle = '#414c62'; g.fillRect(0, 118, W, 12);
    for (let x = 62; x < 900; x += 148) {
      g.fillStyle = '#262c3c'; g.fillRect(x, 146, 72, 124);
      g.fillStyle = '#4c5973'; g.fillRect(x + 4, 150, 6, 116);
      g.fillStyle = '#100c0a'; g.fillRect(x + 24, 176, 26, 40);
      g.fillStyle = '#d7b46a'; g.fillRect(x + 27, 179, 20, 34);
      g.fillStyle = '#fbf3df'; g.fillRect(x + 27, 179, 20, 6);
      g.fillStyle = '#262c3c'; g.fillRect(x + 36, 185, 2, 24);
    }
    // 中层塔沿：冷钢压条 + 黄铜细线
    g.fillStyle = '#100c0a'; g.fillRect(0, 270, W, 14);
    g.fillStyle = '#575757'; g.fillRect(0, 274, W, 6);
    g.fillStyle = '#bf9a44'; g.fillRect(0, 280, W, 2);
    g.fillStyle = '#34496b'; g.fillRect(0, 284, W, 68);
    g.fillStyle = '#2c3d5a'; g.fillRect(40, 300, 150, 10); g.fillRect(770, 300, 150, 10);
    // 雨线：冷钢细竖条等距排开，不铺满
    g.fillStyle = '#67758c';
    for (let x = 24; x < W; x += 64) g.fillRect(x, 96 + ((x / 64) % 3) * 20, 2, 30);
    // 后印象派补色 dab：赭黄 3 处落在塔沿与云脚
    g.fillStyle = '#c99a3e';
    g.fillRect(140, 262, 14, 4); g.fillRect(806, 266, 8, 4); g.fillRect(470, 108, 4, 8);
    // 地面：冷钢台沿 + 深板岩台面 + 群青基座
    g.fillStyle = '#100c0a'; g.fillRect(0, GY, W, H - GY);
    g.fillStyle = '#8d8f8d'; g.fillRect(0, GY + 3, W, 4);
    g.fillStyle = '#575757'; g.fillRect(0, GY + 7, W, 10);
    g.fillStyle = '#100c0a'; g.fillRect(0, GY + 17, W, 3);
    g.fillStyle = '#303a4a'; g.fillRect(0, GY + 20, W, 46);
    g.fillStyle = '#3c485c'; for (let x = 32; x < W; x += 80) g.fillRect(x, GY + 26, 34, 6);
    g.fillStyle = '#bf9a44'; g.fillRect(0, GY + 50, W, 3);
    g.fillStyle = '#100c0a'; g.fillRect(0, GY + 66, W, 3);
    g.fillStyle = '#14161d'; g.fillRect(0, GY + 69, W, H - GY - 75);
    g.fillStyle = '#0d0e14'; g.fillRect(0, H - 6, W, 6);
  }

  function drawStageEmber(g) {
    const W = STAGE_W, H = STAGE_H, GY = GROUND_Y;
    // —— 余烬剧场：暗紫铜墙大面 + 黄铜舞台框 + 紫铜幕布 + 砖红帷幔小面积强调 ——
    g.fillStyle = '#352327'; g.fillRect(0, 0, W, GY);
    g.fillStyle = '#3f2a2d'; g.fillRect(0, 56, W, 288);
    // 舞台框：黄铜框条 + 深描边 + 内幕
    g.fillStyle = '#100c0a'; g.fillRect(176, 92, 608, 248);
    g.fillStyle = '#bf9a44'; g.fillRect(182, 98, 596, 236);
    g.fillStyle = '#d9bc6a'; g.fillRect(182, 98, 596, 5); g.fillRect(182, 98, 5, 236);
    g.fillStyle = '#6f5220'; g.fillRect(773, 103, 5, 231); g.fillRect(187, 329, 591, 5);
    g.fillStyle = '#100c0a'; g.fillRect(196, 112, 568, 208);
    g.fillStyle = '#714a40'; g.fillRect(200, 116, 560, 200);
    // 幕布竖折：两档铜色纯色条带
    g.fillStyle = '#875a4d'; for (let x = 200; x < 760; x += 74) g.fillRect(x, 116, 40, 200);
    g.fillStyle = '#603d39'; for (let x = 240; x < 760; x += 74) g.fillRect(x, 116, 18, 200);
    // 拱顶帷幔：砖红强调带（占画面很小）+ 黄铜横饰
    g.fillStyle = '#a24b3f'; g.fillRect(196, 112, 568, 20);
    g.fillStyle = '#7e2b24'; g.fillRect(196, 132, 568, 6);
    g.fillStyle = '#bf9a44'; g.fillRect(296, 118, 360, 4);
    // 两侧幕布：紫铜主色 + 深折 + 上沿压条
    for (const bx of [0, 760]) {
      g.fillStyle = '#100c0a'; g.fillRect(bx, 0, 200, 72);
      g.fillStyle = '#4a2d31'; g.fillRect(bx, 0, 200, 68);
      g.fillStyle = '#bf9a44'; g.fillRect(bx, 68, 200, 4);
      g.fillStyle = '#875a4d'; g.fillRect(bx, 72, 200, GY - 72);
      g.fillStyle = '#714a40'; for (let x = bx + 28; x < bx + 200; x += 52) g.fillRect(x, 72, 14, GY - 72);
      g.fillStyle = '#aa786a'; for (let x = bx + 44; x < bx + 200; x += 52) g.fillRect(x, 72, 4, GY - 72);
    }
    g.fillStyle = '#100c0a'; g.fillRect(0, 0, W, 22);
    g.fillStyle = '#4a2d31'; g.fillRect(0, 22, W, 16);
    g.fillStyle = '#bf9a44'; g.fillRect(0, 36, W, 4);
    // 脚灯：6 盏黄铜灯罩 + 奶油灯泡
    for (let x = 132; x < 840; x += 120) {
      g.fillStyle = '#100c0a'; g.fillRect(x - 4, 362, 32, 28);
      g.fillStyle = '#bf9a44'; g.fillRect(x, 366, 24, 20);
      g.fillStyle = '#fbf3df'; g.fillRect(x + 5, 370, 14, 10);
      g.fillStyle = '#c99a3e'; g.fillRect(x + 8, 382, 8, 3);
    }
    g.fillStyle = '#4a2d31'; g.fillRect(0, 392, W, GY - 392);
    g.fillStyle = '#100c0a'; g.fillRect(0, GY - 6, W, 6);
    // 后印象派补色 dab：灰绿 3 处点在幕脚（红铜↔灰绿）
    g.fillStyle = '#6f8065';
    g.fillRect(192, 350, 10, 4); g.fillRect(760, 344, 4, 8); g.fillRect(112, 406, 10, 4);
    // 地面：黄铜台沿 + 砖红踢脚 + 暗紫铜台面
    g.fillStyle = '#100c0a'; g.fillRect(0, GY, W, H - GY);
    g.fillStyle = '#d9bc6a'; g.fillRect(0, GY + 3, W, 4);
    g.fillStyle = '#a24b3f'; g.fillRect(0, GY + 7, W, 10);
    g.fillStyle = '#100c0a'; g.fillRect(0, GY + 17, W, 3);
    g.fillStyle = '#4a2d31'; g.fillRect(0, GY + 20, W, 46);
    g.fillStyle = '#3a2226'; for (let x = 52; x < W; x += 100) g.fillRect(x, GY + 20, 4, 46);
    g.fillStyle = '#100c0a'; g.fillRect(0, GY + 66, W, 3);
    g.fillStyle = '#1e1214'; g.fillRect(0, GY + 69, W, H - GY - 75);
    g.fillStyle = '#140b0d'; g.fillRect(0, H - 6, W, 6);
  }

  function drawStageBase(g, stageId) {
    if (stageId === 1) return drawStageWorkshop(g);
    if (stageId === 2) return drawStageSky(g);
    if (stageId === 3) return drawStageStorm(g);
    if (stageId === 4) return drawStageEmber(g);
    const W = STAGE_W, H = STAGE_H, GY = GROUND_Y;
    // —— 人格大厅：深青大墙面 + 羊皮纸展板（黄铜框 + 极细双线）+ 紫铜护墙板；一屏一个视觉焦点 ——
    g.fillStyle = '#2f5d62'; g.fillRect(0, 0, W, GY);
    g.fillStyle = '#284f54'; g.fillRect(0, 0, W, 50);
    g.fillStyle = '#bf9a44'; g.fillRect(0, 50, W, 4);
    g.fillStyle = '#100c0a'; g.fillRect(0, 54, W, 2);
    // 后印象派补色 dab：赭黄/赭红短块点在墙面空处（不铺纹样）
    g.fillStyle = '#c99a3e';
    g.fillRect(118, 90, 10, 4); g.fillRect(126, 86, 4, 4);
    g.fillRect(848, 90, 10, 4); g.fillRect(840, 86, 4, 4);
    g.fillStyle = '#7e2b24';
    g.fillRect(128, 356, 12, 4); g.fillRect(878, 356, 10, 4);

    // 两侧四组彩窗竖条：深描边 + 组色 + 羊皮纸高光块
    for (let q = 0; q < 4; q++) {
      g.fillStyle = '#100c0a'; g.fillRect(40 + q * 15, 104, 12, 196);
      g.fillStyle = GROUPS[q].color; g.fillRect(42 + q * 15, 106, 8, 192);
      g.fillStyle = GROUPS[q].soft; g.fillRect(42 + q * 15, 122 + q * 26, 8, 18);
      g.fillStyle = '#100c0a'; g.fillRect(908 - q * 15, 104, 12, 196);
      g.fillStyle = GROUPS[q].color; g.fillRect(910 - q * 15, 106, 8, 192);
      g.fillStyle = GROUPS[q].soft; g.fillRect(910 - q * 15, 122 + (3 - q) * 26, 8, 18);
    }

    // 下半护墙板：紫铜大色面 + 黄铜腰线 + 两档竖缝
    g.fillStyle = '#875a4d'; g.fillRect(0, 352, W, GY - 352);
    g.fillStyle = '#100c0a'; g.fillRect(0, 352, W, 3);
    g.fillStyle = '#bf9a44'; g.fillRect(0, 355, W, 4);
    g.fillStyle = '#aa786a'; g.fillRect(0, 359, W, 2);
    for (let x = 24; x < W; x += 84) {
      g.fillStyle = '#714a40'; g.fillRect(x, 366, 5, 84);
      g.fillStyle = '#aa786a'; g.fillRect(x + 5, 366, 2, 84);
    }

    // 中央展板：黄铜外框（深描边 + 左上亮边 + 右下暗边）+ 羊皮纸内板 + 极细双线框
    g.fillStyle = '#100c0a'; g.fillRect(138, 78, 684, 228);
    g.fillStyle = '#bf9a44'; g.fillRect(142, 82, 676, 220);
    g.fillStyle = '#d9bc6a'; g.fillRect(142, 82, 676, 4); g.fillRect(142, 82, 4, 220);
    g.fillStyle = '#6f5220'; g.fillRect(814, 86, 4, 216); g.fillRect(146, 298, 672, 4);
    g.fillStyle = '#100c0a'; g.fillRect(150, 90, 660, 204);
    g.fillStyle = '#f6ead4'; g.fillRect(153, 93, 654, 198);
    // 极细双线框：黄铜外线 + 暗褐内线（间隔 4px，线宽 1–2px）
    g.fillStyle = '#bf9a44';
    g.fillRect(161, 101, 638, 2); g.fillRect(161, 101, 2, 182); g.fillRect(797, 101, 2, 182); g.fillRect(161, 281, 638, 2);
    g.fillStyle = '#8a6a48';
    g.fillRect(168, 108, 624, 1); g.fillRect(168, 108, 1, 168); g.fillRect(791, 108, 1, 168); g.fillRect(168, 275, 624, 1);

    // 展板四色横带（左右各一组，组色纯色条 + 羊皮纸端头）
    for (let q = 0; q < 4; q++) {
      g.fillStyle = '#100c0a'; g.fillRect(178 + q * 26, 112, 24, 166);
      g.fillStyle = GROUPS[q].color; g.fillRect(180 + q * 26, 114, 20, 162);
      g.fillStyle = GROUPS[q].soft; g.fillRect(180 + q * 26, 114, 20, 14); g.fillRect(180 + q * 26, 262, 20, 14);
      g.fillStyle = '#100c0a'; g.fillRect(778 - q * 26, 112, 24, 166);
      g.fillStyle = GROUPS[q].color; g.fillRect(780 - q * 26, 114, 20, 162);
      g.fillStyle = GROUPS[q].soft; g.fillRect(780 - q * 26, 114, 20, 14); g.fillRect(780 - q * 26, 262, 20, 14);
    }

    // 四组菱形徽记（四象限组色 + 深描边 + 左上 1 处羊皮纸亮块）
    const ex = 480, ey = 192, R = 50;
    for (let yy = -R; yy < R; yy += 6) {
      for (let xx = -R; xx < R; xx += 6) {
        const cx = xx + 3, cy = yy + 3, d = Math.abs(cx) + Math.abs(cy);
        if (d > R) continue;
        let col;
        if (d > R - 7) col = '#100c0a';
        else if (cx < 0 && cy < 0) col = GROUPS[0].color;
        else if (cx >= 0 && cy < 0) col = GROUPS[1].color;
        else if (cx >= 0 && cy >= 0) col = GROUPS[2].color;
        else col = GROUPS[3].color;
        g.fillStyle = col;
        g.fillRect(ex + xx, ey + yy, 6, 6);
      }
    }
    g.fillStyle = '#fbf3df'; g.fillRect(ex - 21, ey - 21, 6, 6);

    // 顶部四面组旗：纯色旗面 + 羊皮纸下摆 + 黄铜旗杆（承载四组标识，不加小方格）
    const flagXs = [225, 324, 549, 648];
    for (let k = 0; k < 4; k++) {
      const x = flagXs[k];
      g.fillStyle = '#100c0a'; g.fillRect(x - 3, 0, 93, 56);
      g.fillStyle = GROUPS[k].color; g.fillRect(x, 0, 87, 44);
      g.fillStyle = GROUPS[k].soft; g.fillRect(x, 36, 87, 8);
      g.fillStyle = '#bf9a44'; g.fillRect(x + 27, 46, 33, 7);
      g.fillStyle = '#100c0a'; g.fillRect(x + 36, 53, 15, 3);
    }

    // 两侧立柱：紫铜柱身 + 黄铜柱头
    g.fillStyle = '#100c0a'; g.fillRect(0, 0, 24, GY); g.fillRect(936, 0, 24, GY);
    g.fillStyle = '#875a4d'; g.fillRect(3, 0, 18, GY - 3); g.fillRect(939, 0, 18, GY - 3);
    g.fillStyle = '#aa786a'; g.fillRect(3, 0, 5, GY - 3); g.fillRect(939, 0, 5, GY - 3);
    g.fillStyle = '#bf9a44'; g.fillRect(0, 355, 24, 20); g.fillRect(936, 355, 24, 20);
    g.fillStyle = '#d9bc6a'; g.fillRect(3, 357, 6, 5); g.fillRect(939, 357, 6, 5);
    g.fillStyle = '#100c0a'; g.fillRect(0, 375, 24, 3); g.fillRect(936, 375, 24, 3);

    // 地面：黄铜台沿 + 紫铜立面 + 深板岩底座
    g.fillStyle = '#100c0a'; g.fillRect(0, GY, W, H - GY);
    g.fillStyle = '#d9bc6a'; g.fillRect(0, GY + 3, W, 4);
    g.fillStyle = '#bf9a44'; g.fillRect(0, GY + 7, W, 11);
    g.fillStyle = '#100c0a'; g.fillRect(0, GY + 18, W, 3);
    g.fillStyle = '#875a4d'; g.fillRect(0, GY + 21, W, 39);
    g.fillStyle = '#aa786a'; g.fillRect(0, GY + 21, W, 3);
    g.fillStyle = '#714a40'; for (let x = 57; x < W; x += 114) g.fillRect(x, GY + 24, 3, 36);
    g.fillStyle = '#100c0a'; g.fillRect(0, GY + 60, W, 3);
    g.fillStyle = '#303030'; g.fillRect(0, GY + 63, W, H - (GY + 63) - 6);
    g.fillStyle = '#404040'; g.fillRect(0, GY + 63, W, 4);
    g.fillStyle = '#1c1c1c'; g.fillRect(0, H - 6, W, 6);

    // 场地边界标记（x = ±420，对应画面 60 / 900）与中线
    g.fillStyle = '#100c0a';
    g.fillRect(54, GY + 3, 12, 16);
    g.fillRect(894, GY + 3, 12, 16);
    g.fillStyle = '#b23a2f';
    g.fillRect(57, GY + 6, 6, 10);
    g.fillRect(897, GY + 6, 6, 10);
    g.fillStyle = '#100c0a';
    g.fillRect(471, GY + 4, 18, 14);
    g.fillStyle = '#fbf3df';
    g.fillRect(475, GY + 7, 10, 8);
  }

  const STAGE_SHADOW = [
    ['#234a4f', '#2f5d62'],
    ['#3a2326', '#4a2d31'],
    ['#1c3a40', '#234a4f'],
    ['#24262b', '#303030'],
    ['#241416', '#352327'],
  ];

  // 舞台动态机关（背景层）：移动传送带、弹簧板、可破坏掩体、落雷预警标记与舞台浮尘。
  function drawStageHazards(g, now) {
    const stage = state.stage;
    const conv = HAZARDS.conveyor[stage];
    if (conv) {
      const cx = STAGE_CX + conv.x;
      const x0 = Math.round(cx - conv.half), bw = Math.round(conv.half * 2);
      g.fillStyle = COLORS.outline; g.fillRect(x0 - 6, GROUND_Y - 10, bw + 12, 16);
      g.fillStyle = stage === 4 ? '#4a2d31' : '#303030';
      g.fillRect(x0 - 3, GROUND_Y - 7, bw + 6, 11);
      g.fillStyle = stage === 4 ? '#e0b060' : '#d9bc6a';
      const scroll = (((now / 1000) * 78 * conv.dir) % 36 + 36) % 36;
      for (let k = -1; k < bw / 36 + 1; k++) {
        const bx = Math.round(x0 + k * 36 + scroll);
        if (bx < x0 + 2 || bx > x0 + bw - 16) continue;
        g.fillRect(bx, GROUND_Y - 5, 10, 3);
        g.fillRect(bx + (conv.dir > 0 ? 6 : 0), GROUND_Y - 3, 4, 3);
        g.fillRect(bx + (conv.dir > 0 ? 2 : 4), GROUND_Y - 1, 4, 3);
      }
      g.fillStyle = COLORS.outline;
      g.fillRect(x0 - 6, GROUND_Y - 12, 8, 18); g.fillRect(x0 + bw - 2, GROUND_Y - 12, 8, 18);
      g.fillStyle = stage === 4 ? '#875a4d' : '#bf9a44';
      g.fillRect(x0 - 4, GROUND_Y - 10, 4, 14); g.fillRect(x0 + bw, GROUND_Y - 10, 4, 14);
    }
    const springs = HAZARDS.springs[stage];
    for (const sx of springs) {
      const px = Math.round(STAGE_CX + sx);
      let bounce = 0;
      for (let i = 0; i < 2; i++) {
        if (Math.abs(pv(i, P.X) - sx) < 58) bounce = Math.max(bounce, pv(i, P.BOUNCE_FLASH));
      }
      const hot = bounce > 0.03;
      const padCol = stage === 2 ? '#fbf3df' : '#bf9a44';
      const padCol2 = stage === 2 ? '#2f5d62' : '#b23a2f';
      g.fillStyle = COLORS.outline; g.fillRect(px - 38, GROUND_Y - 10, 76, 12);
      g.fillStyle = padCol2; g.fillRect(px - 35, GROUND_Y - 8, 70, 4);
      // 弹簧折线块
      g.fillStyle = COLORS.outline; g.fillRect(px - 24, GROUND_Y - 18, 48, 8);
      g.fillStyle = hot ? COLORS.cream : '#8d8f8d';
      for (let k = 0; k < 4; k++) g.fillRect(px - 20 + k * 11, GROUND_Y - (hot ? 20 : 17), 7, 4);
      g.fillStyle = COLORS.outline; g.fillRect(px - 32, GROUND_Y - (hot ? 25 : 22), 64, 8);
      g.fillStyle = padCol; g.fillRect(px - 29, GROUND_Y - (hot ? 23 : 20), 58, 4);
      // 向上箭头标记
      g.fillStyle = COLORS.outline;
      g.fillRect(px - 3, GROUND_Y - 36, 6, 10); g.fillRect(px - 8, GROUND_Y - 32, 16, 4); g.fillRect(px - 11, GROUND_Y - 28, 22, 4);
      g.fillStyle = hot ? padCol : COLORS.cream;
      g.fillRect(px - 1, GROUND_Y - 35, 2, 8); g.fillRect(px - 6, GROUND_Y - 31, 12, 2);
    }
    if (typeof wasm.get_cover === 'function') {
      for (let idx = 0; idx < 2; idx++) {
        if (wasm.get_cover(idx, 0) < 0.5) continue;
        const wx = wasm.get_cover(idx, 1);
        const hp = wasm.get_cover(idx, 2);
        const maxHp = Math.max(1, wasm.get_cover(idx, 3));
        const flash = wasm.get_cover(idx, 4);
        const px = Math.round(STAGE_CX + wx);
        const x0 = px - 28, y0 = GROUND_Y - 96, w = 56, h = 96;
        const pal = stage === 2
          ? { body: '#f6ead4', shade: '#cdb28b', trim: '#2f5d62', hi: '#fbf3df' }
          : { body: '#875a4d', shade: '#714a40', trim: '#bf9a44', hi: '#aa786a' };
        g.fillStyle = COLORS.outline; g.fillRect(x0 - 3, y0 - 3, w + 6, h + 3);
        g.fillStyle = pal.body; g.fillRect(x0, y0, w, h);
        g.fillStyle = pal.hi; g.fillRect(x0 + 4, y0 + 4, w - 8, 6);
        g.fillStyle = pal.trim; g.fillRect(x0, y0 + 14, w, 8);
        g.fillStyle = pal.shade; g.fillRect(x0 + w - 10, y0 + 22, 10, h - 22);
        g.fillStyle = pal.shade; g.fillRect(x0, y0 + h - 10, w, 10);
        g.fillStyle = pal.trim; g.fillRect(x0 + 8, y0 + 30, 6, 6); g.fillRect(x0 + 8, y0 + 52, 6, 6);
        g.fillStyle = COLORS.outline; g.fillRect(x0 + 22, y0 + 34, 8, 4); g.fillRect(x0 + 26, y0 + 38, 8, 4);
        const frac = hp / maxHp;
        if (frac < 0.72) {
          g.fillStyle = COLORS.outline;
          g.fillRect(x0 + 12, y0 + 24, 4, 14); g.fillRect(x0 + 16, y0 + 34, 8, 4); g.fillRect(x0 + 22, y0 + 38, 4, 12);
        }
        if (frac < 0.4) {
          g.fillRect(x0 + 36, y0 + 48, 4, 16); g.fillRect(x0 + 28, y0 + 62, 10, 4); g.fillRect(x0 + 10, y0 + 66, 8, 4);
          g.fillStyle = pal.shade; g.fillRect(x0 + 20, y0 + 52, 8, 8);
        }
        if (flash > 0.02) {
          g.save();
          g.globalAlpha = clamp(flash / 0.18, 0, 1) * 0.75;
          g.fillStyle = COLORS.cream; g.fillRect(x0, y0, w, h);
          g.restore();
        }
      }
    }
    if (typeof wasm.get_lightning === 'function' && wasm.get_lightning(0) > 0.5) {
      const bx = Math.round(STAGE_CX + wasm.get_lightning(1));
      const left = wasm.get_lightning(2);
      const pulse = Math.floor(now / 90) % 2;
      g.save();
      g.globalAlpha = 0.55 + 0.35 * Math.sin(now / 45);
      g.fillStyle = '#d7b46a';
      g.fillRect(bx - 44, GROUND_Y - 5, 88, 6);
      g.fillStyle = COLORS.cream;
      g.fillRect(bx - 30, GROUND_Y - 8, 60, 4);
      if (pulse) { g.fillStyle = '#fbf3df'; g.fillRect(bx - 4, GROUND_Y - 8, 8, 4); }
      // 预警光柱：只覆盖离地 0~150 的地面危险区，高台（y>=220）安全一目了然。
      const dangerK = 1 - clamp(left / 0.68, 0, 1);
      g.globalAlpha = 0.24 + 0.18 * dangerK;
      g.fillStyle = '#d7b46a';
      for (let yy = GROUND_Y - 60; yy > GROUND_Y - 152; yy -= 24) g.fillRect(bx - 5, yy, 10, 14);
      g.globalAlpha = 0.7 + 0.3 * dangerK;
      g.fillStyle = COLORS.cream;
      g.fillRect(bx - 22, GROUND_Y - 150, 44, 3);
      g.fillStyle = '#d7b46a';
      g.fillRect(bx - 14, GROUND_Y - 145, 28, 2);
      g.restore();
    }

  }

  // 落雷本体（前景层）：预警结束瞬间从塔顶劈到地面，0.26 秒内收束。
  function drawStageLightning(g, now) {
    if (typeof wasm.get_lightning !== 'function') return;
    const flash = wasm.get_lightning(3);
    if (flash <= 0.01) return;
    const bx = Math.round(STAGE_CX + wasm.get_lightning(1));
    const k = clamp(flash / 0.26, 0, 1);
    const seed = Math.floor(now / 30);
    g.save();
    g.globalAlpha = 0.55 + 0.45 * k;
    // 主雷柱：阶梯折线，硬边矩形
    let cx = bx, y = 0;
    while (y < GROUND_Y) {
      const h = 46 + ((seed + y) % 3) * 12;
      const wob = (((seed * 7 + y) % 5) - 2) * 5;
      g.fillStyle = COLORS.outline; g.fillRect(cx - 12 + wob, y, 24, h + 3);
      g.fillStyle = '#d7b46a'; g.fillRect(cx - 8 + wob, y, 16, h + 3);
      g.fillStyle = '#fbf3df'; g.fillRect(cx - 2 + wob, y, 6, h + 3);
      cx = bx + (((y / 60) % 2 === 0 ? 1 : -1) * (6 + (seed % 3) * 2));
      y += h;
    }
    // 分叉
    g.fillStyle = '#e8c84a';
    g.fillRect(bx + 10, 120 + (seed % 2) * 30, 26, 6); g.fillRect(bx + 32, 126 + (seed % 2) * 30, 6, 26);
    g.fillRect(bx - 36, 210 - (seed % 2) * 24, 26, 6); g.fillRect(bx - 38, 188 - (seed % 2) * 24, 6, 26);
    // 落点冲击环
    const r = 34 + (1 - k) * 54;
    g.fillStyle = COLORS.outline; g.fillRect(bx - r - 3, GROUND_Y - 10, (r + 3) * 2, 12);
    g.fillStyle = '#d7b46a'; g.fillRect(bx - r, GROUND_Y - 7, r * 2, 6);
    g.fillStyle = '#ead28f'; g.fillRect(bx - r * 0.55, GROUND_Y - 13, r * 1.1, 5);
    g.restore();
  }

  function resizeArena() {
    try {
      if (!canvas) canvas = $('arenaCanvas');
      if (!canvas) return;
      if (canvas.width !== STAGE_W || canvas.height !== STAGE_H) {
        canvas.width = STAGE_W;
        canvas.height = STAGE_H;
      }
      ctx = canvas.getContext('2d');
      if (ctx) ctx.imageSmoothingEnabled = false;
    } catch (_) { /* 全屏/尺寸切换瞬间的短暂异常不中断战斗循环 */ }
  }

  // ---------- 差异化普攻近战段：小、快、干净，高伤，与 reach 精确同步 ----------
  // ===== 新增普攻段型（10 突进 / 11 环爆 / 12 弹射 / 13 抓投 / 14 浮游）与高光泛光的通用绘制 =====
  function hexA(hex, a) {
    const h = String(hex || '#ffffff').replace('#', '');
    const n = parseInt(h.length === 3 ? h.replace(/(.)/g, '$1$1') : h, 16);
    const r = (n >> 16) & 255, gg = (n >> 8) & 255, b = n & 255;
    return 'rgba(' + r + ',' + gg + ',' + b + ',' + Math.max(0, Math.min(1, a)).toFixed(3) + ')';
  }

  function drawBloomGlow(g, x, y, r, col, alpha) {
    if (r <= 2 || alpha <= 0.01) return;
    const a = Math.min(1, alpha * 0.42);
    const rr = Math.round(r);
    const px = Math.round(x), py = Math.round(y);
    g.save();
    g.globalAlpha = a;
    pixelDisc(g, px, py, rr, col);
    g.globalAlpha = Math.min(1, a * 1.45);
    pixelDisc(g, px, py, Math.max(2, Math.round(rr * 0.56)), col);
    g.restore();
  }

  // 星爆环：外层放射芒 + 扩散像素环 + 飞溅四角星（用于极意命中与环爆）
  function drawGrandFlare(g, x, y, r, prog, fx, now, seed) {
    const k = Math.max(0, Math.min(1, prog));
    const R0 = r * (0.55 + k * 0.9);
    const rays = 12;
    drawBloomGlow(g, x, y, R0 * 1.9, fx.glow || fx.hi, 0.55 * (1 - k * 0.45));
    drawBloomGlow(g, x, y, R0 * 0.95, fx.hi, 0.85 * (1 - k * 0.3));
    g.save();
    for (let q = 0; q < rays; q++) {
      const a = (q / rays) * Math.PI * 2 + seed * 0.37 + k * 0.8;
      const long = q % 2 === 0 ? 1 : 0.62;
      const r0 = R0 * 0.72, r1 = R0 * (1.15 + 0.9 * long) * (0.8 + 0.3 * k);
      const x0 = Math.round(x + Math.cos(a) * r0), y0 = Math.round(y + Math.sin(a) * r0);
      const x1 = Math.round(x + Math.cos(a) * r1), y1 = Math.round(y + Math.sin(a) * r1);
      pxLine(g, x0, y0, x1, y1, COLORS.outline, 6);
      pxLine(g, x0, y0, x1, y1, q % 2 === 0 ? fx.hi : fx.main, 3);
      if (q % 3 === 0) pxStar(g, x1, y1, 9, 3, 4, 0, COLORS.cream, COLORS.outline);
    }
    pixelCircleDots(g, Math.round(x), Math.round(y), Math.round(R0), COLORS.outline, 28, 4, 2, seed);
    pixelCircleDots(g, Math.round(x), Math.round(y), Math.round(R0), fx.hi, 24, 3, 1, seed + 1);
    pixelCircleDots(g, Math.round(x), Math.round(y), Math.round(R0 * 0.66), fx.main, 18, 3, 1, seed);
    for (let q = 0; q < 8; q++) {
      const a = q * 0.785 + seed + k * 1.4;
      const rr = R0 * (1.25 + (q % 3) * 0.22);
      const sx = Math.round(x + Math.cos(a) * rr), sy = Math.round(y + Math.sin(a) * rr);
      g.fillStyle = COLORS.outline; g.fillRect(sx - 3, sy - 3, 6, 6);
      g.fillStyle = q % 2 ? fx.hi : COLORS.cream; g.fillRect(sx - 1, sy - 1, 4, 4);
    }
    if (k < 0.4) {
      pxStar(g, Math.round(x), Math.round(y), R0 * 1.35, R0 * 0.42, 4, 0, COLORS.cream, COLORS.outline);
      pxStar(g, Math.round(x), Math.round(y), R0 * 0.8, R0 * 0.25, 4, 0, '#ffffff', null);
    }
    g.restore();
  }

  // 新增普攻段型 10~14 的近战表现（坐标系：已平移到角色脚底并 scale(facing,1)）
  function drawNewKindJvfx(g, kind, maxX, cyB, u, grow, fx, core, now) {
    const cy = cyB || -48;
    if (kind === 10) {
      // 突进冲撞：五道交错速度线 + 前冲冲击锥 + 撞击大星 + 迸射火星
      for (let q = 0; q < 5; q++) {
        const yy = cy - 36 + q * 17 + (q % 2) * 2;
        const x0 = 4 + q * 3 + u * 14;
        const x1 = Math.min(maxX - 2, x0 + 44 + q * 9);
        pxLine(g, x0, yy, x1, yy + (q - 2) * 2.4, COLORS.outline, 6);
        pxLine(g, x0, yy, x1, yy + (q - 2) * 2.4, q % 2 ? fx.main : fx.hi, 3);
        pxLine(g, x0 + 2, yy, x1 - 4, yy + (q - 2) * 2.4, core, 1);
      }
      const tx = maxX - 8;
      pxShape(g, [[maxX * 0.36, cy - 34], [maxX, cy], [maxX * 0.36, cy + 34], [maxX * 0.52, cy]], fx.hi, COLORS.outline);
      pxShape(g, [[maxX * 0.46, cy - 19], [maxX - 6, cy], [maxX * 0.46, cy + 19], [maxX * 0.6, cy]], fx.main, null);
      pxShape(g, [[maxX * 0.56, cy - 8], [maxX - 12, cy], [maxX * 0.56, cy + 8]], core, null);
      pxStar(g, tx, cy, 24 * (0.5 + grow * 0.5), 7, 6, 0, fx.hi, COLORS.outline);
      pxStar(g, tx, cy, 12 * grow, 3, 4, 0, core, null);
      for (let q = 0; q < 7; q++) {
        const a = -1.2 + q * 0.4, rr = 16 + u * 34 + (q % 3) * 8;
        const sx = Math.round(tx + Math.cos(a) * rr), sy = Math.round(cy + Math.sin(a) * rr);
        g.fillStyle = COLORS.outline; g.fillRect(sx - 2, sy - 2, 6, 6);
        g.fillStyle = q % 2 ? fx.hi : fx.main; g.fillRect(sx - 1, sy - 1, 4, 4);
      }
      drawBloomGlow(g, tx, cy, 44, fx.hi, 0.5 * (1 - u * 0.5));
    } else if (kind === 11) {
      // 贴身环爆：以自身为圆心三圈脉冲环 + 八向尖刺 + 环上碎晶
      const cx = 22, cyy = -44;
      drawBloomGlow(g, cx, cyy, Math.max(46, maxX * 0.9), fx.hi, 0.45 * (1 - u * 0.5));
      for (let q = 0; q < 3; q++) {
        const rr = Math.min(maxX * 0.82, (16 + q * 17) * (0.4 + 0.8 * u));
        pixelCircleDots(g, cx, cyy, Math.round(rr), COLORS.outline, 22, 5, 1, q);
        pixelCircleDots(g, cx, cyy, Math.round(rr), q === 1 ? fx.hi : fx.main, 20, 3, 1, q);
        pixelCircleDots(g, cx, cyy, Math.round(rr), core, 14, 1, 1, q);
      }
      for (let q = 0; q < 8; q++) {
        const a = q * 0.785 + u * 0.8;
        const r0 = 14 + u * 12, r1 = Math.min(maxX * 0.86, r0 + 26 + (q % 2) * 14);
        const x0 = Math.round(cx + Math.cos(a) * r0), y0 = Math.round(cyy + Math.sin(a) * r0);
        const x1 = Math.round(cx + Math.cos(a) * r1), y1 = Math.round(cyy + Math.sin(a) * r1);
        pxLine(g, x0, y0, x1, y1, COLORS.outline, 6);
        pxLine(g, x0, y0, x1, y1, q % 2 ? fx.hi : fx.main, 3);
      }
      for (let q = 0; q < 6; q++) {
        const a = q * 1.047 + 0.5, rr = Math.min(maxX * 0.78, 22 + u * 30 + (q % 3) * 6);
        const sx = Math.round(cx + Math.cos(a) * rr), sy = Math.round(cyy + Math.sin(a) * rr);
        pxStar(g, sx, sy, 6, 2.2, 4, q * 0.4, q % 2 ? core : fx.hi, COLORS.outline);
      }
      pxStar(g, cx, cyy, 16 * (0.6 + 0.4 * grow), 5, 4, 0, core, COLORS.outline);
    } else if (kind === 13) {
      // 近身抓取投掷：前探巨手合拢（上下颚夹击）+ 锁扣爪印 + 抡摔弧
      const tx = maxX * 0.92;
      for (const sgn of [-1, 1]) {
        const pts = [[18, cy + sgn * 30], [tx * 0.5, cy + sgn * 30], [tx, cy + sgn * 6]];
        pxLine(g, pts[0][0], pts[0][1], pts[1][0], pts[1][1], COLORS.outline, 10);
        pxLine(g, pts[1][0], pts[1][1], pts[2][0], pts[2][1], COLORS.outline, 10);
        pxLine(g, pts[0][0], pts[0][1], pts[1][0], pts[1][1], sgn < 0 ? fx.hi : fx.main, 6);
        pxLine(g, pts[1][0], pts[1][1], pts[2][0], pts[2][1], sgn < 0 ? fx.hi : fx.main, 6);
        pxLine(g, pts[0][0], pts[0][1] - sgn * 2, pts[1][0], pts[1][1] - sgn * 2, core, 2);
      }
      for (let q = 0; q < 3; q++) {
        pxStar(g, tx + 2, cy - 8 + q * 8, 8, 3, 4, 0, q === 1 ? core : fx.hi, COLORS.outline);
      }
      const sw = Math.max(0, Math.min(1, (u - 0.25) / 0.6));
      if (sw > 0) {
        pxRibbon(g, [[tx * 0.5, cy - 44], [tx, cy - 24], [tx + 4, cy]], 9, fx.main, fx.hi);
        pxRibbon(g, [[tx * 0.5, cy + 44], [tx - 6, cy + 22], [tx - 2, cy]], 8, fx.hi, core);
      }
      pxStar(g, tx, cy, 15 * grow, 5, 4, 0, core, COLORS.outline);
    } else if (kind === 14) {
      // 浮游单元：三枚环绕僚机 + 掌心能量环 + 发射牵引线
      const cx = 26, cyy = -52;
      pixelCircleDots(g, cx, cyy, 22, COLORS.outline, 16, 4, 1, 0);
      pixelCircleDots(g, cx, cyy, 22, fx.main, 14, 2, 1, 1);
      for (let q = 0; q < 3; q++) {
        const a = now / 130 + q * 2.094;
        const ox = Math.round(cx + Math.cos(a) * 34), oy = Math.round(cyy + Math.sin(a) * 24);
        pxLine(g, cx, cyy, ox, oy, fx.hi, 1);
        g.fillStyle = COLORS.outline; g.fillRect(ox - 6, oy - 6, 13, 13);
        g.fillStyle = fx.main; g.fillRect(ox - 4, oy - 4, 9, 9);
        g.fillStyle = core; g.fillRect(ox - 2, oy - 2, 5, 5);
        pxStar(g, ox, oy, 10, 3.2, 4, 0, fx.hi, COLORS.outline);
      }
      const tx = Math.min(maxX - 4, 70 + u * 40);
      pxLine(g, cx, cyy, tx, cyy, COLORS.outline, 5);
      pxLine(g, cx, cyy, tx, cyy, fx.hi, 2);
      pxStar(g, tx, cyy, 10, 3.4, 4, 0, core, COLORS.outline);
      drawBloomGlow(g, cx, cyy, 40, fx.glow || fx.hi, 0.45);
    }
  }

  // 飞行类新行为（8 贯穿光束 / 10 环绕体 / 11 弹跳弹）通用高光绘制
  function drawBehaviorFx(g, k, x, y, r, behavior, vx, age, fx, now) {
    if (behavior === 8) {
      const dir = vx >= 0 ? 1 : -1;
      const L = 230;
      const x0 = x - dir * L, x1 = x + dir * 18;
      drawBloomGlow(g, x, y, 64 + r, fx.hi, 0.55);
      g.fillStyle = COLORS.outline; g.fillRect(Math.min(x0, x1), Math.round(y - r - 3), Math.abs(x1 - x0), Math.round(r * 2 + 6));
      g.fillStyle = fx.main; g.fillRect(Math.min(x0, x1) + 2, Math.round(y - r), Math.abs(x1 - x0) - 4, Math.round(r * 2));
      g.fillStyle = fx.hi; g.fillRect(Math.min(x0, x1) + 2, Math.round(y - r * 0.5), Math.abs(x1 - x0) - 4, Math.round(r));
      g.fillStyle = COLORS.cream; g.fillRect(Math.min(x0, x1) + 2, Math.round(y - r * 0.2), Math.abs(x1 - x0) - 4, Math.max(2, Math.round(r * 0.4)));
      for (let q = 0; q < 4; q++) {
        const sx = x - dir * (26 + q * 34);
        pxStar(g, Math.round(sx), Math.round(y + (q % 2 ? -1 : 1) * (r + 4)), 7, 2.4, 4, now / 120 + q, q % 2 ? fx.hi : COLORS.cream, COLORS.outline);
      }
      return;
    }
    if (behavior === 10) {
      for (let q = 3; q >= 1; q--) {
        const a = age * 10 - q * 0.22;
        const ox = Math.round(x - Math.cos(a) * 6 * q), oy = Math.round(y - Math.sin(a) * 4 * q);
        g.fillStyle = hexA(fx.main, 0.35 - q * 0.08);
        g.fillRect(ox - 4, oy - 4, 9, 9);
      }
      drawBloomGlow(g, x, y, 40, fx.hi, 0.55);
      pixelCircleDots(g, Math.round(x), Math.round(y), Math.round(r + 5), COLORS.outline, 12, 3, 1, 0);
      pixelCircleDots(g, Math.round(x), Math.round(y), Math.round(r + 5), fx.hi, 12, 2, 1, 1);
      pixelDisc(g, Math.round(x), Math.round(y), Math.max(5, Math.round(r * 0.72)), fx.main);
      pixelDisc(g, Math.round(x), Math.round(y), Math.max(2, Math.round(r * 0.34)), COLORS.cream);
      pxStar(g, Math.round(x), Math.round(y), r * 1.5, r * 0.4, 4, age * 4, fx.hi, COLORS.outline);
      return;
    }
    if (behavior === 11) {
      for (let q = 2; q >= 1; q--) {
        g.fillStyle = hexA(fx.main, 0.4 - q * 0.12);
        g.fillRect(Math.round(x - q * 7) - 4, Math.round(y - q * 2) - 4, 9, 9);
      }
      drawBloomGlow(g, x, y, 34 + r, fx.hi, 0.5);
      pixelDisc(g, Math.round(x), Math.round(y), Math.round(r), fx.main);
      pixelDisc(g, Math.round(x), Math.round(y), Math.round(r * 0.62), fx.hi);
      pixelDisc(g, Math.round(x), Math.round(y), Math.round(r * 0.28), COLORS.cream);
      pxStar(g, Math.round(x), Math.round(y), r * 1.6, r * 0.45, 4, age * 9, COLORS.cream, COLORS.outline);
    }
  }

  function drawJNormalAttackVfx(g, i, type, px, feetY, facing, actionT, awakened, wrist, now) {
    const jPos = Math.round(wasm.get_player(i, 47));
    const s = getJSpec(type, jPos);
    const kind = s.kind;
    const t = actionT;
    if (type >= 16 && type < 28) {
      drawZodiacNormalAttackVfx(g, type, px, feetY, facing, actionT, awakened, wrist, now, s, kind);
      return;
    }

    // 纯远程段：不画任何近战刀光，改画手心/指尖的发射与蓄力反馈。
    if (s.reach <= 0) {
      const pose8 = s.pose === 8;
      const hx = pose8 ? px + facing * 4 : wrist.wx;
      const hy = pose8 ? feetY - 106 : wrist.wy;
      drawJCastMuzzle(g, hx, hy, facing, type, jPos, s, t, now);
      return;
    }

    // 近身段只在活跃窗前 0.02s 微芒、活跃窗全亮、收招 0.06s 残影散尽。
    if (t < s.a0 - 0.02 || t > s.a1 + 0.06) return;
    const fade = t <= s.a1 ? 1 : clamp(1 - (t - s.a1) / 0.06, 0, 1);
    const span = Math.max(0.03, s.a1 - s.a0);
    const grow = clamp((t - s.a0 + 0.015) / Math.min(0.042, span * 0.55), 0.15, 1);
    const u = clamp((t - s.a0) / span, 0, 1);
    const fx0 = TYPE_FX[type] || TYPE_FX[0];
    const fx = awakened ? { main: '#e8a838', hi: '#fff2c2', glow: '#fff2c2', trail: '#e4c670' } : fx0;
    const core = awakened ? '#fff2c2' : COLORS.cream;
    const maxX = s.reach - 4; // 严格不越过判定前沿

    g.save();
    g.globalAlpha = fade;
    g.translate(Math.round(px), Math.round(feetY));
    g.scale(facing, 1);

    // 钝器/重拳/盾拍冲击（不画弧线刀光，改画两道前倾锐角冲击折锋 + 接触点小菱星，干净利落不遮人）。
    const drawBluntWedge = (cx, cy, sc, colMain, colHi) => {
      const l = maxX * (0.76 + 0.24 * grow);
      for (let q = 0; q < 2; q++) {
        const cxq = l - 12 - q * 28;
        const hh = (20 - q * 3) * sc;
        const back = cxq - 24;
        pxLine(g, back, cy - hh, cxq, cy, COLORS.outline, 9);
        pxLine(g, cxq, cy, back, cy + hh, COLORS.outline, 9);
        pxLine(g, back, cy - hh, cxq, cy, colHi, 5);
        pxLine(g, cxq, cy, back, cy + hh, q === 0 ? colHi : colMain, 5);
        pxLine(g, back + 3, cy - hh + 2, cxq - 2, cy, q === 0 ? colMain : colHi, 3);
        pxLine(g, cxq - 2, cy, back + 3, cy + hh - 2, colMain, 3);
      }
      pxStar(g, l - 2, cy, 16 * sc, 5.5 * sc, 4, 0, colHi, COLORS.outline);
      pxStar(g, l - 2, cy, 10 * sc, 3.4 * sc, 4, 0, colMain, null);
      pxStar(g, l - 2, cy, 5 * sc, 1.7 * sc, 4, 0, core, null);
      for (let q = 0; q < 5; q++) {
        const oy = (-22 + q * 11) * sc;
        const sx = Math.max(18, Math.min(maxX - 5, l + 3 + (q % 2) * 4));
        g.fillStyle = COLORS.outline;
        g.fillRect(Math.round(sx) - 2, Math.round(cy + oy) - 3, 7, 6);
        g.fillStyle = q % 2 ? colHi : core;
        g.fillRect(Math.round(sx) - 1, Math.round(cy + oy) - 2, 5, 4);
      }
    };

    if (kind === 1) {
      const subCol = type === 1 ? '#7fc4a0' : (type === 8 ? '#8fb4d8' : (type === 9 ? '#6fc8d0' : fx.main));
      const cyB = -Math.round((s.yOff + s.yTop) * 0.5);
      drawBluntWedge(0, cyB, 1, subCol, fx.hi);
    } else if (kind === 2 && type === 14) {
      // ESTP 三连旋踢：3 道扇形腿风弧随 actionT 依次甩出，对应 3 段伤害。
      const tiers = [-28, -52, -76];
      for (let q = 0; q < 3; q++) {
        const tq = clamp((t - s.a0 - q * 0.042) / 0.055, 0, 1);
        if (tq <= 0) continue;
        const p0 = [34 + q * 6, tiers[q] + (q % 2 ? -22 : 22)];
        const pc = [maxX * 0.85, tiers[q] - (q - 1) * 14];
        const p1 = [maxX - q * 4, tiers[q] - 10 + (q % 2) * 14];
        slashCurveRibbon(g, p0, pc, p1, 7, tq, { main: '#e86a2c', hi: '#ffd85a', trail: '#e8a838' }, q > 0 && (t - s.a0) > (q + 1) * 0.055 + 0.07, core, maxX);
        // 鞋跟小火星
        if (tq > 0.4 && tq < 0.95) {
          g.fillStyle = q % 2 ? '#fbf3df' : '#f3d98b';
          g.fillRect(Math.round(maxX - 12), Math.round(tiers[q] - 4 + q * 2), 4, 4);
        }
      }
    } else if (kind === 2 && (type === 5 || type === 11)) {
      // INFP 灵蝶牵丝 / ESFJ 彩带旋舞：S 形波浪丝带精确延伸到 reach（206 / 186），末端为灵蝶或缎带结。
      const whipMain = type === 5 ? '#ff5fa2' : '#ff5a86';
      const whipHi = type === 5 ? '#ffe4b5' : '#ffd23f';
      const lx = (wrist.wx - px) * facing, ly = wrist.wy - feetY;
      const x0 = clamp(lx, 20, 46), y0 = clamp(ly, -70, -34);
      const N = 46;
      const pts = [];
      const endT = grow;
      for (let q = 0; q <= N; q++) {
        const tt = (q / N) * endT;
        const xx = x0 + (maxX - x0) * tt;
        const yy = y0 + (-46 - y0) * tt + Math.sin(tt * Math.PI * 2.4 - u * 5.5) * 16 * (0.25 + 0.75 * tt);
        pts.push([xx, yy]);
      }
      // 连续实线三层丝带（逐段连线无断点）：深描边 → 主色 → 亮芯纹
      for (let q = 0; q < pts.length - 1; q++) {
        pxLine(g, pts[q][0], pts[q][1], pts[q + 1][0], pts[q + 1][1], COLORS.outline, 9);
      }
      for (let q = 0; q < pts.length - 1; q++) {
        pxLine(g, pts[q][0], pts[q][1], pts[q + 1][0], pts[q + 1][1], whipHi, 6);
      }
      for (let q = 0; q < pts.length - 1; q++) {
        pxLine(g, pts[q][0], pts[q][1], pts[q + 1][0], pts[q + 1][1], whipMain, 3);
      }
      for (let q = 0; q < pts.length - 1; q += 2) {
        const q2 = Math.min(pts.length - 1, q + 1);
        pxLine(g, pts[q][0], pts[q][1], pts[q2][0], pts[q2][1], COLORS.cream, 1);
      }
      // 鞭身小叶 / 金丝小缎结
      for (let q = 6; q < pts.length - 6; q += 8) {
        const [lxq, lyq] = pts[q];
        const side = (q % 16 === 6) ? -1 : 1;
        if (type === 5) { pxStar(g, lxq, lyq - 4, 4, 1.5, 4, u * 6 + q, '#f6dc72', COLORS.outline); }
        else { pxShape(g, [[lxq - 2, lyq], [lxq + 3, lyq + side * 8], [lxq + 8, lyq + side * 4]], '#e4c670', COLORS.outline); }
      }
      // 鞭梢主题收尾：花苞 / 缎带菱结（中心内收 10px，外瓣不越过判定前沿）
      const tip = pts[pts.length - 1];
      if (tip) {
        const tx = maxX - 11, ty = tip[1];
        if (type === 5) {
          g.save();
          g.translate(tx - 2, ty);
          drawSideButterflyPx(g, 11, '#eea6c2', '#c87a9e', u * 24, COLORS.cream);
          g.restore();
        } else {
          pxShape(g, [[tx - 10, ty], [tx, ty - 9], [tx + 12, ty], [tx, ty + 9]], '#e4c670', COLORS.outline);
          pixelDisc(g, tx + 1, ty, 3, '#d8664f');
        }
      }
    } else if (kind === 8) {
      // 混合段近战部分：重击冲击楔 + 地面震尘（远程冲击波交给弹体绘制，不重复画宽刀光）。
      drawBluntWedge(0, -Math.round((s.yOff + s.yTop) * 0.5), 1.06, fx.main, fx.hi);
      for (let q = 0; q < 3; q++) {
        const dx = 46 + q * 34 + u * 22;
        g.fillStyle = q % 2 ? COLORS.parchDk : COLORS.cream;
        g.fillRect(Math.round(dx), Math.round(-10 - q * 4), 8, 4);
      }
    } else if (kind >= 10) {
      drawNewKindJvfx(g, kind, maxX, -Math.round((s.yOff + s.yTop) * 0.5), u, grow, fx, core, now);
    } else if (type === 12 && (kind === 1 || kind === 2)) {
      // ISTP 旋钻突刺：前伸高速电钻头直刺，带破风细线与火花星点（替代通用钝器楔）。
      const tip = Math.round(38 + (maxX - 42) * grow);
      const cy = Math.round(-(s.yOff + s.yTop) * 0.5);
      pxLine(g, 22, cy - 8, tip - 10, cy - 10, '#ffa81f', 3);
      pxLine(g, 22, cy + 8, tip - 10, cy + 10, '#ffd23f', 3);
      g.save();
      g.translate(Math.round(tip - (tip - 22) * 0.5), cy);
      drawDrillBitPx(g, Math.max(42, (tip - 22) * 1.05), '#c8d2dc', '#ffffff', '#c8a44e', u * 34);
      g.restore();
      drawSparkleCross(g, tip + 8, cy, 7, COLORS.cream, '#e4c670');
    } else {
      // kind 0：利刃窄弧（宽 5~6px，锋利细刃），按人格做具体差异。
      if (type === 8) {
        // ISTJ 铁尺直刺：笔直钢尺突刺（不画弧），带刻度与尖锐尺头。
        const yy = Math.round(-(s.yOff + s.yTop) * 0.5);
        const tipX = Math.round(24 + (maxX - 24) * grow);
        g.fillStyle = COLORS.outline; g.fillRect(20, yy - 6, tipX - 20 + 4, 13);
        g.fillStyle = '#8ca2ba'; g.fillRect(22, yy - 4, tipX - 22, 9);
        g.fillStyle = COLORS.cream; g.fillRect(22, yy - 4, tipX - 22, 2);
        g.fillStyle = '#e4c670';
        for (let tx = 30; tx < tipX - 14; tx += 11) g.fillRect(tx, yy, 2, (tx % 22 === 8 ? 5 : 3));
        pxShape(g, [[tipX - 12, yy - 6], [Math.min(maxX, tipX + 3), yy], [tipX - 12, yy + 6]], '#e4c670', COLORS.outline);
        if (grow > 0.7) {
          pxLine(g, Math.max(28, tipX - 42), yy - 11, Math.max(34, tipX - 20), yy - 11, '#9ab4c8', 2);
          pxLine(g, Math.max(28, tipX - 34), yy + 12, Math.max(34, tipX - 12), yy + 12, '#9ab4c8', 2);
        }
      } else if (type === 3 && jPos === 1) {
        // ENTP 折扇反挑：向上挑起的窄弧（配 launch 170 浮空）。
        slashCurveRibbon(g, [maxX * 0.36, -18], [maxX * 0.95, -54], [maxX * 0.9, -118], 7, grow, fx, false, core, maxX);
        pxLine(g, maxX * 0.75, -30, maxX * 0.94, -74, core, 2);
      } else if (type === 6) {
        // ENFJ 圣剑十字斩：胸前窄弧 + 斜交短弧组成清晰十字剑气（全部落在判定带内）。
        slashCurveRibbon(g, [maxX * 0.2, -74], [maxX * 0.56, -62], [maxX - 2, -44], 7, grow, fx, false, core, maxX);
        const crossP = clamp((t - s.a0 - 0.012) / 0.04, 0, 1);
        slashCurveRibbon(g, [maxX * 0.46, -32], [maxX * 0.62, -54], [Math.min(maxX, maxX * 0.8), -76], 6, crossP, { main: '#ffd23f', hi: '#fff7d0', trail: '#ffd23f' }, false, core, maxX);
      } else if (type === 13) {
        // ISFP 调色刀：朱砂 + 黄铜双色平行细笔触（胸口高度利落斜扫，带极细颜料碎点）。
        slashCurveRibbon(g, [maxX * 0.2, -70], [maxX * 0.56, -58], [maxX - 2, -44], 6, grow, { main: '#ff4f38', hi: '#ffd23f', trail: '#c84a3a' }, false, '#fbf3df', maxX);
        slashCurveRibbon(g, [maxX * 0.22, -58], [maxX * 0.54, -47], [maxX - 6, -33], 5, grow, { main: '#ffc21f', hi: '#fff3c0', trail: '#e4b84c' }, false, null, maxX);
        if (grow > 0.7) {
          for (let q = 0; q < 3; q++) {
            g.fillStyle = ['#c84a3a', '#e4b84c', '#4f9ea0'][q];
            g.fillRect(Math.round(Math.min(maxX, maxX * (0.72 + q * 0.1))), -66 + q * 12, 3, 3);
          }
        }
      } else if (type === 5) {
        // INFP 蝶翼轻扇：柔粉细窄弧（宽 4.5px 不变）+ 3 只沿弧振翅飞出的小灵蝶（无花瓣）。
        slashCurveRibbon(g, [maxX * 0.22, -66], [maxX * 0.56, -57], [maxX - 2, -42], 6, grow, { main: '#ff6fae', hi: '#ffe0ef', trail: '#ff9ecf' }, false, '#fff7e6', maxX);
        for (let q = 0; q < 3; q++) {
          const pxp = Math.min(maxX - 2, maxX * (0.56 + q * 0.17) + u * 8);
          const pyp = -62 + q * 9 - Math.sin(u * 4 + q) * 3;
          drawPlacedSideButterfly(g, pxp, pyp, 7.5, q === 1 ? '#5aa6d8' : '#eea6c2', q === 1 ? '#3878b0' : '#c87a9e', u * 24 + q, -0.2 + q * 0.2);
        }
      } else if (type === 0) {
        // INTJ 落子斩：利落斜下窄弧（宽 6px 不变）+ 斩尖弹出兵/马两枚小棋子。
        slashCurveRibbon(g, [maxX * 0.2, -74], [maxX * 0.58, -61], [maxX - 2, -41], 7, grow, fx, false, core, maxX);
        if (grow > 0.45) {
          g.save(); g.translate(Math.round(maxX - 6), Math.round(-42 + u * 5)); drawChessIconPx(g, 'pawn', 7.5, true); g.restore();
          g.save(); g.translate(Math.round(maxX * 0.8), Math.round(-62 - u * 5)); drawChessIconPx(g, 'knight', 8, true); g.restore();
        }
      } else {
        // 其余利刃/扇/麦克风（ENTP J1、ESFP J1/J2 等）：胸前斜切窄弧，奇偶段正反交错。
        const p0 = jPos % 2 === 1 ? [maxX * 0.22, -36] : [maxX * 0.22, -75];
        const pc = jPos % 2 === 1 ? [maxX * 0.58, -51] : [maxX * 0.58, -60];
        const p1 = jPos % 2 === 1 ? [maxX - 2, -74] : [maxX - 2, -38];
        slashCurveRibbon(g, p0, pc, p1, 7, grow, fx, false, core, maxX);
      }
    }
    // 16 型主题小元素：沿刀光/冲击楔旁边补 2~4 枚与大众印象对口的小物件（不越过判定前沿 maxX）。
    drawJTypeAccent(g, type, maxX, u, grow, core, fx, jPos, kind);
    g.restore();
  }

  // 16 型普攻主题小元素：在刀光/冲击楔旁绘制 2~4 枚贴合大众 MBTI 印象的小物件（全部落在判定前沿 maxX 以内）。
  function drawJTypeAccent(g, type, maxX, u, grow, core, fx, jPos, kind) {
    if (grow < 0.3) return;
    const R = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), w, h); };
    const O = COLORS.outline;
    const hi = fx.hi || COLORS.cream;
    const k = clamp((grow - 0.3) / 0.7, 0, 1);
    const bx = (f) => Math.max(16, Math.min(maxX - 8, Math.round(maxX * f)));
    const pop = (base, amp) => Math.round(base + (1 - k) * amp);
    const blk = (x, y, w, h, c) => { R(x - 1, y - 1, w + 2, h + 2, O); R(x, y, w, h, c); };
    const bub = (x, y, r) => {
      pixelDisc(g, Math.round(x), Math.round(y), r + 1, O);
      pixelDisc(g, Math.round(x), Math.round(y), r, '#fff7d8');
      pixelDisc(g, Math.round(x), Math.round(y), Math.max(1, r - 2), fx.main);
      R(x - Math.ceil(r / 2), y - Math.ceil(r / 2), 2, 2, COLORS.cream);
    };
    const star4 = (x, y, r, c, c2) => pxStar(g, Math.round(x), Math.round(y), r, r * 0.34, 4, 0, c, O);
    const heart = (x, y, s, col) => {
      R(x - s - 1, y - s - 1, s + 2, s + 2, O); R(x + 1, y - s - 1, s + 2, s + 2, O);
      R(x - s, y - s, s, s, col); R(x + 2, y - s, s, s, col);
      R(x - s - 1, y, s * 2 + 3, s + 1, O); R(x - s, y, s * 2 + 1, s, col);
      R(x - s + 2, y + s, s * 2 - 3, s, O); R(x - s + 3, y + s, s * 2 - 5, s - 1, col);
      R(x - s + 2, y - s + 1, 2, 2, COLORS.cream);
    };
    const stamp = (x, y) => {
      R(x - 1, y - 1, 15, 15, O);
      R(x, y, 13, 13, '#ff5a3c');
      R(x + 1, y + 1, 11, 2, '#ffb08a');
      R(x + 3, y + 8, 3, 3, '#fff3df'); R(x + 6, y + 6, 3, 3, '#fff3df'); R(x + 9, y + 3, 3, 3, '#fff3df');
    };
    const flag = (x, y) => {
      R(x, y, 3, 20, O); R(x + 1, y + 1, 1, 18, hi);
      pxShape(g, [[x + 3, y + 1], [x + 16, y + 5], [x + 3, y + 11]], fx.main, O);
      R(x + 5, y + 4, 4, 2, COLORS.cream);
    };
    const lantern = (x, y) => {
      R(x + 4, y - 8, 3, 7, O); R(x + 5, y - 7, 1, 6, hi);
      R(x - 1, y - 1, 12, 14, O); R(x, y, 10, 12, '#ffcf3a');
      R(x + 1, y + 1, 8, 3, '#fff3c0'); R(x + 3, y + 4, 4, 5, core); R(x + 4, y + 5, 2, 3, '#ff8a2a');
      R(x + 2, y + 12, 6, 2, O);
    };
    const note = (x, y, col, hcol) => {
      R(x - 1, y + 12, 9, 8, O); R(x, y + 13, 7, 6, col);
      R(x + 4, y, 3, 16, O); R(x + 5, y + 1, 1, 14, col);
      R(x + 6, y - 1, 8, 5, O); R(x + 7, y, 6, 3, hcol);
    };
    const flame = (x, y, h, col, col2) => {
      R(x - 1, y - 1, 9, h + 2, O); R(x + 1, y - h - 2, 5, h + 4, O);
      R(x, y, 7, h, col); R(x + 2, y - h - 1, 3, h + 2, col);
      R(x + 1, y + 3, 5, h - 4, col2); R(x + 3, y - 2, 2, h, col2);
      R(x + 2, y + 5, 3, Math.max(2, h - 8), COLORS.cream);
    };
    const paw = (x, y, s, col, dot) => {
      R(x - s - 1, y - 1, s * 2 + 3, s + 3, O); R(x - s, y, s * 2 + 1, s + 1, col);
      R(x - 1, y - 2, s + 3, 3, O); R(x, y - 1, s + 1, 2, col);
      for (let q = -1; q <= 1; q++) {
        const tx = x + (s >> 1) + q * (s + 2);
        R(tx - 2, y - s - 4, 5, 6, O); R(tx - 1, y - s - 3, 3, 4, dot || col);
      }
    };
    const glasses = (x, y) => {
      R(x - 1, y - 1, 26, 10, O); R(x, y, 24, 8, '#ffbf1f');
      R(x + 2, y + 2, 8, 4, '#2f2a3c'); R(x + 14, y + 2, 8, 4, '#2f2a3c');
      R(x + 11, y + 2, 2, 3, O);
      R(x + 3, y + 2, 3, 1, '#8ea0c8'); R(x + 15, y + 2, 3, 1, '#8ea0c8');
    };

    switch (type) {
      case 0: { // INTJ 执棋者：蓝图格线小格 + 金菱点
        const gx = bx(0.46), gy = pop(-100, 8);
        R(gx - 1, gy - 1, 24, 15, O); R(gx, gy, 22, 13, '#2f6fe0');
        for (let q = 0; q < 3; q++) R(gx + 3 + q * 7, gy + 2, 1, 9, '#bfe0ff');
        R(gx + 2, gy + 4, 18, 1, '#bfe0ff'); R(gx + 2, gy + 8, 18, 1, '#bfe0ff');
        pixelDiamondMark(g, bx(0.66), pop(-94, 10), 4, hi, O);
        break;
      }
      case 1: { // INTP 药水姐：三颗试剂泡 + 加号
        bub(bx(0.6), pop(-90, 8), 5); bub(bx(0.84), pop(-92, 10), 4); bub(bx(0.92), pop(-30, 6), 6);
        blk(bx(0.72), pop(-98, 8), 7, 3, '#5cf2b4'); blk(bx(0.72) + 2, pop(-98, 8) - 2, 3, 7, '#5cf2b4');
        star4(bx(0.8), pop(-30, 6), 5, '#5cf2b4', COLORS.cream);
        break;
      }
      case 2: { // ENTJ 大姐头：令旗 + 金星
        flag(bx(0.54), pop(-104, 8)); flag(bx(0.92), pop(-44, 6));
        pxStar(g, bx(0.74), pop(-96, 10), 7, 2.4, 4, 0, hi, O);
        pxStar(g, bx(0.74), pop(-96, 10), 3.2, 1.1, 4, 0, core, null);
        break;
      }
      case 3: { // ENTP 骨折眉毛：问号 + 感叹号 + 挑眉
        const qx = bx(0.86), qy = pop(-98, 8);
        R(qx - 1, qy - 1, 12, 14, O);
        R(qx, qy, 10, 3, hi); R(qx + 7, qy + 2, 3, 4, hi); R(qx + 4, qy + 5, 5, 3, hi); R(qx + 4, qy + 7, 3, 4, hi);
        R(qx + 3, qy + 12, 4, 4, O); R(qx + 4, qy + 13, 2, 2, '#fff7e0');
        const ex = bx(0.64), ey = pop(-38, 8);
        R(ex - 1, ey - 1, 7, 14, O); R(ex, ey, 5, 12, COLORS.cream);
        R(ex + 1, ey + 12, 4, 4, O); R(ex + 2, ey + 13, 2, 2, COLORS.cream);
        pxLine(g, bx(0.46), pop(-88, 6), bx(0.46) + 14, pop(-88, 6) - 6, O, 5);
        pxLine(g, bx(0.46), pop(-88, 6), bx(0.46) + 14, pop(-88, 6) - 6, hi, 3);
        break;
      }
      case 4: { // INFJ 绿老头：提灯 + 摊开的小书
        lantern(bx(0.78), pop(-92, 10));
        const bkx = bx(0.46), bky = pop(-54, 8);
        R(bkx - 1, bky - 1, 20, 12, O); R(bkx, bky, 18, 10, '#fff7e0');
        R(bkx + 1, bky + 1, 7, 8, '#ffe9a8'); R(bkx + 10, bky + 1, 7, 8, '#ffe9a8'); R(bkx + 9, bky, 1, 10, O);
        R(bkx + 2, bky + 3, 5, 1, '#1fa36b'); R(bkx + 11, bky + 3, 5, 1, '#1fa36b');
        R(bkx + 2, bky + 6, 5, 1, '#1fa36b'); R(bkx + 11, bky + 6, 5, 1, '#1fa36b');
        star4(bx(0.62), pop(-104, 8), 5, hi, COLORS.cream);
        break;
      }
      case 5: { // INFP 小蝴蝶：金蝶 + 花瓣点
        drawPlacedSideButterfly(g, bx(0.6), pop(-94, 10), 7, '#ffd23f', '#e09a2a', u * 24, -0.3);
        pixelDiamondMark(g, bx(0.76), pop(-96, 8), 3, '#ff6fae', O);
        pixelDiamondMark(g, bx(0.9), pop(-30, 6), 3, '#fff7e0', O);
        break;
      }
      case 6: { // ENFJ 大剑哥：金星芒 + 光环 + 两片翼羽
        pxStar(g, bx(0.7), pop(-98, 10), 8, 2.8, 4, 0, hi, O);
        pxStar(g, bx(0.7), pop(-98, 10), 3.6, 1.2, 4, 0, core, null);
        pixelCircleDots(g, bx(0.9), pop(-96, 8), 8, hi, 10, 2, 1, 0);
        R(bx(0.46), pop(-92, 8), 12, 3, O); R(bx(0.46) + 1, pop(-92, 8) + 1, 10, 1, hi);
        R(bx(0.5), pop(-84, 8), 10, 3, O); R(bx(0.5) + 1, pop(-84, 8) + 1, 8, 1, hi);
        break;
      }
      case 7: { // ENFP 快乐小狗：爪印 + 小风车/飞盘 + 绿星
        paw(bx(0.86), pop(-58, 8), 5, '#ffb81c', '#fff7d0');
        paw(bx(0.66), pop(-96, 10), 4, '#ffd84a', '#fff7d0');
        g.save(); g.translate(bx(0.5), pop(-42, 8)); drawPinwheelPx(g, 8, u * 9); g.restore();
        star4(bx(0.92), pop(-96, 6), 6, '#6fe05f', COLORS.cream);
        star4(bx(0.76), pop(-30, 6), 4, '#6fe05f', COLORS.cream);
        break;
      }
      case 8: { // ISTJ 蓝老头：红章驳回 + 刻度尺纹
        stamp(bx(0.66), pop(-104, 8));
        const rx2 = bx(0.44), ry2 = pop(-42, 8);
        R(rx2 - 1, ry2 - 1, 26, 9, O); R(rx2, ry2, 24, 7, '#d0e8ff');
        for (let q = 0; q < 4; q++) R(rx2 + 3 + q * 6, ry2 + 2, 1, 4 + (q % 2), '#2f78c8');
        star4(bx(0.92), pop(-44, 6), 5, hi, COLORS.cream);
        break;
      }
      case 9: { // ISFJ 小护士：医疗十字 + 爱心
        const cx2 = bx(0.82), cy2 = pop(-76, 10);
        R(cx2 + 4, cy2 - 2, 7, 15, O); R(cx2 - 2, cy2 + 4, 15, 7, O); R(cx2 - 2, cy2 + 4, 15, 7, O);
        R(cx2 + 5, cy2 - 1, 5, 13, '#fff7e2'); R(cx2 - 1, cy2 + 5, 13, 5, '#fff7e2');
        R(cx2 + 7, cy2 + 1, 1, 9, '#22a6c0'); R(cx2 + 1, cy2 + 7, 9, 1, '#22a6c0');
        heart(bx(0.6), pop(-94, 8), 4, '#ff7a9a');
        star4(bx(0.72), pop(-32, 6), 5, hi, COLORS.cream);
        break;
      }
      case 10: { // ESTJ 尺子哥：朱红印章 + 黄铜令尺
        stamp(bx(0.8), pop(-88, 8));
        const gx2 = bx(0.46), gy2 = pop(-98, 8);
        R(gx2 - 1, gy2 - 1, 26, 9, O); R(gx2, gy2, 24, 7, hi);
        for (let q = 0; q < 5; q++) R(gx2 + 2 + q * 5, gy2 + 1, 1, 5, '#2a4f9a');
        pxStar(g, bx(0.92), pop(-40, 6), 6, 2.2, 4, 0, hi, O);
        break;
      }
      case 11: { // ESFJ 蛋糕哥：礼结 + 爱心糖点
        const px2 = bx(0.82), py2 = pop(-82, 10);
        pxShape(g, [[px2 - 12, py2], [px2 - 1, py2 - 5], [px2 - 1, py2 + 5]], hi, O);
        pxShape(g, [[px2 + 12, py2], [px2 + 1, py2 - 5], [px2 + 1, py2 + 5]], hi, O);
        R(px2 - 3, py2 - 3, 7, 7, O); R(px2 - 2, py2 - 2, 5, 5, '#ff6f9e');
        heart(bx(0.6), pop(-94, 8), 4, '#ff6f9e');
        star4(bx(0.7), pop(-34, 6), 5, '#ffcf8a', COLORS.cream);
        break;
      }
      case 12: { // ISTP 电钻哥：铜色螺母 + 电弧星
        const nx = bx(0.56), ny = pop(-96, 8);
        pixelDisc(g, nx, ny, 7, O); pixelDisc(g, nx, ny, 5, hi); pixelDisc(g, nx, ny, 2, O);
        R(nx - 1, ny - 6, 2, 12, hi); R(nx - 6, ny - 1, 12, 2, hi);
        star4(bx(0.86), pop(-50, 8), 6, '#ffd23f', COLORS.cream);
        star4(bx(0.74), pop(-30, 6), 4, '#ffa81f', COLORS.cream);
        break;
      }
      case 13: { // ISFP 小画家：三色颜料点
        blk(bx(0.62), pop(-94, 8), 6, 5, '#64e6b0');
        blk(bx(0.88), pop(-34, 6), 5, 4, '#ffd23f');
        blk(bx(0.74), pop(-30, 6), 4, 4, '#ff6fae');
        break;
      }
      case 14: { // ESTP 墨镜哥：墨镜 + 两道氮气火舌
        glasses(bx(0.5), pop(-112, 8));
        flame(bx(0.78), pop(-34, 8), 18, '#ff4f38', '#ffbf1f');
        flame(bx(0.9), pop(-58, 6), 12, '#ff4f38', '#ffbf1f');
        break;
      }
      default: { // 15 ESFP 沙锤姐：两枚音符 + 舞台星
        note(bx(0.78), pop(-100, 10), '#ffd23f', '#ff6a48');
        note(bx(0.58), pop(-50, 8), '#ff6a48', '#ffd23f');
        pxStar(g, bx(0.92), pop(-86, 6), 7, 2.4, 4, 0, hi, O);
        pxStar(g, bx(0.92), pop(-86, 6), 3, 1, 4, 0, core, null);
        break;
      }
    }
  }

  // ---------- 远程段手心/举手法阵发射口：前摇收束 → 出手星闪 + 后坐速度线 ----------
  function drawJCastMuzzle(g, hx, hy, facing, type, jPos, s, t, now) {
    const fx = TYPE_FX[type] || TYPE_FX[0];
    const x = Math.round(hx), y = Math.round(hy);
    if (t < s.a0) {
      // 前摇蓄力：4~6 颗主题小元素向手心收束 + 缩小的细点阵环。
      const p = clamp(t / Math.max(0.02, s.a0), 0, 1);
      const ringR = Math.max(6, Math.round(22 * (1 - p * 0.55)));
      pixelCircleDots(g, x, y, ringR + 1, COLORS.outline, 12, 2, 1, 1);
      pixelCircleDots(g, x, y, ringR, fx.hi, 12, 2, 1, 1);
      for (let q = 0; q < 4; q++) {
        const a = q * Math.PI * 0.5 + (s.pose === 8 ? t * 6 : 0.4);
        const rr = 30 * (1 - p * 0.82);
        const bx = Math.round(x + Math.cos(a) * rr), by = Math.round(y + Math.sin(a) * rr);
        g.fillStyle = q % 2 ? fx.main : fx.hi;
        g.fillRect(bx - 2, by - 2, 4, 4);
      }
      pixelDisc(g, x, y, 2 + Math.round(p * 4), COLORS.outline);
      pixelDisc(g, x, y, 1 + Math.round(p * 3), p > 0.65 ? COLORS.cream : fx.main);
      return;
    }
    const end = s.a1 + 0.06;
    if (t > end) return;
    const p = clamp((t - s.a0) / Math.max(0.04, end - s.a0), 0, 1);
    g.save();
    g.globalAlpha = clamp(1 - p * 0.9, 0.1, 1);
    const k = s.kind;
    const R = Math.round((k === 7 ? 24 : 18) * (1 - p * 0.45));
    // 十字发射星闪（实色硬边）
    g.fillStyle = COLORS.outline;
    g.fillRect(x - R - 2, y - 4, R * 2 + 4, 8);
    g.fillRect(x - 4, y - R - 2, 8, R * 2 + 4);
    g.fillStyle = fx.hi;
    g.fillRect(x - R, y - 2, R * 2, 4);
    g.fillRect(x - 2, y - R, 4, R * 2);
    pixelDisc(g, x, y, 5, COLORS.cream);

    if (k === 6) {
      // 激光/宽幅笔束：发射口约束环 + 前喷短焰芯（正片长束由弹体画）。
      pixelCircleDots(g, x, y, 12, fx.hi, 14, 2, 1, 0);
      const len = type === 13 ? 40 : 48;
      const hh = type === 13 ? 18 : 7;
      g.fillStyle = COLORS.outline;
      g.fillRect(facing > 0 ? x : x - len, y - hh, len, hh * 2);
      g.fillStyle = fx.main;
      g.fillRect(facing > 0 ? x + 2 : x - len + 2, y - hh + 3, len - 4, hh * 2 - 6);
      g.fillStyle = COLORS.cream;
      g.fillRect(facing > 0 ? x : x - len + 6, y - 2, len - 6, 4);
    } else if (s.pose === 8) {
      // 召唤型：头顶上方展开的小号令光环，明示「落点由天而降」。
      pixelCircleDots(g, x, y - 10, 22 + Math.round(p * 14), fx.hi, 16, 2, 2, 1);
      for (let q = 0; q < 3; q++) {
        const yy = y - 28 - q * 12 - Math.round(p * 14);
        g.fillStyle = q % 2 ? fx.main : fx.hi;
        g.fillRect(x - 2, yy, 4, 7);
      }
    } else {
      // 弹体出手后坐：身后 3 道反向速度线。
      for (let q = 0; q < 3; q++) {
        const yy = y - 10 + q * 10;
        g.fillStyle = q === 1 ? COLORS.cream : fx.trail;
        g.fillRect(Math.round(facing > 0 ? x - 30 - p * 18 : x + 12 + p * 18), yy, 20, 3);
      }
    }
    g.restore();
  }

  // ---------- 普攻飞行弹体（kind === 2，from_j = true）专属造型 ----------
  function drawJProjectile(g, x, y, r, dir, vx, vy, behavior, style, type, fx, k, now) {
    const age = wasm.get_projectile(k, 12);
    const seed = k * 7 + Math.floor(x);
    if (behavior === 10 || behavior === 11 || behavior === 8) { drawBehaviorFx(g, k, x, y, r, behavior, vx, age, fx, now); return; }

    // 抛物投掷落点地面影子（画在弹体下方）。
    if (behavior === 2) {
      const w = Math.max(8, Math.round(r + 6));
      g.fillStyle = COLORS.outline;
      g.fillRect(Math.round(x - w * 0.7), GROUND_Y - 4, Math.round(w * 1.4), 3);
      g.fillStyle = COLORS.parchDk;
      g.fillRect(Math.round(x - w * 0.5), GROUND_Y - 3, Math.round(w), 2);
    }

    g.save();
    g.translate(Math.round(x), Math.round(y));

    // 有方向的弹体：沿实际飞行速度向量 (vx, -vy) 转向。
    const flyAng = (behavior === 2 || style === 127 || style === 126 || style === 14) ? Math.atan2(-vy, vx) : (dir < 0 ? Math.PI : 0);

    switch (style) {
      case 1: { // INTJ 棱镜矢：菱形切面水晶箭
        g.scale(dir, 1);
        pxShape(g, [[-15, 0], [-4, -7], [14, 0], [-4, 7]], '#6b4a7a', COLORS.outline);
        pxPoly(g, [[-8, 0], [-3, -5], [12, 0]], '#e4c670');
        g.fillStyle = COLORS.cream; g.fillRect(0, -1, 10, 2);
        g.fillStyle = '#9b7ec4'; g.fillRect(-24, -1, 7, 3);
        break;
      }
      case 2: { // INTJ 折光激光：细长紫白穿透束 + 尾迹断线
        g.scale(dir, 1);
        g.fillStyle = COLORS.outline; g.fillRect(-62, -5, 70, 10);
        g.fillStyle = '#7a5a9c'; g.fillRect(-60, -3, 66, 6);
        g.fillStyle = COLORS.cream; g.fillRect(-54, -1, 60, 2);
        pxShape(g, [[4, -7], [13, 0], [4, 7]], '#e4c670', COLORS.outline);
        for (let q = 0; q < 3; q++) { g.fillStyle = q === 1 ? '#e4c670' : '#6b4a7a'; g.fillRect(-74 - q * 12, -1, 8, 2); }
        break;
      }
      case 34: {
        // ISTP 高能电钻光矛：大钻头破风推进带出的蓝白切割光束（钻头本体 + 细束尾流）
        g.save();
        g.scale(dir, 1);
        const bl = Math.max(38, r * 3.4);
        boxPx(g, -bl, -7, bl, 14, COLORS.outline, null);
        rectPx(g, -bl + 2, -5, bl - 4, 10, '#3e8ea8');
        rectPx(g, -bl + 4, -2, bl - 6, 4, COLORS.cream);
        g.translate(6, 0);
        drawDrillBitPx(g, Math.max(34, r * 3.2), '#d2dce6', '#ffffff', '#e4c670', age * 36);
        g.restore();
        drawSparkleCross(g, Math.round(dir * r * 1.9), 0, 10, COLORS.cream, '#8fd8e8');
        break;
      }
      case 14: { // ISFP 流星三色宽幅笔刷束：三条平行色带 + 斜切笔锋 + 干笔飞白尾迹（宽大华丽！）
        g.scale(dir, 1);
        const L = 86;
        const bands = [
          { y0: -15, y1: -5, col: '#c84a3a', hi: '#f2d4bc', tail: L + 12 },
          { y0: -4, y1: 5, col: '#e4b84c', hi: '#fbf3df', tail: L },
          { y0: 6, y1: 16, col: '#4f9ea0', hi: '#c8ece8', tail: L - 14 },
        ];
        for (let bi = 0; bi < bands.length; bi++) {
          const b = bands[bi];
          const t0 = -b.tail, t1 = 14;
          // 斜切笔锋多边形
          pxShape(g, [[t0, b.y0], [t1 - 6, b.y0], [t1 + 6, b.y0 + 4], [t1 - 2, b.y1], [t0 + 10, b.y1]], b.col, COLORS.outline);
          // 色带高光条
          g.fillStyle = b.hi;
          g.fillRect(Math.round(-b.tail * 0.72), Math.round(b.y0 + 2), Math.round(b.tail * 0.62), 2);
          // 干笔飞白尾丝：3 根长短不一的色丝
          for (let q = 0; q < 3; q++) {
            g.fillStyle = q === 1 ? b.hi : b.col;
            g.fillRect(Math.round(-b.tail - 18 - q * 9), Math.round(b.y0 + q * 3), 14 - q * 3, 2);
          }
        }
        // 飞溅的小颜料点
        for (let q = 0; q < 4; q++) {
          g.fillStyle = bands[q % 3].col;
          g.fillRect(Math.round(-34 - q * 16), Math.round(-20 + ((q * 11) % 38)), 3, 3);
        }
        break;
      }
      case 3: { // ENTJ 金矛 + 红令旗
        g.scale(dir, 1);
        const wave = Math.round(Math.sin(now / 60 + k) * 2);
        // 燕尾红令旗
        pxShape(g, [[-4, -8], [-28, -11 + wave], [-22, 0], [-28, 11 + wave], [-4, 8]], '#d8664f', COLORS.outline);
        g.fillStyle = '#f3d98b'; g.fillRect(-14, -2, 6, 4);
        // 金色长矛杆与矛尖
        g.fillStyle = COLORS.outline; g.fillRect(-14, -3, 40, 6);
        g.fillStyle = '#bf9a44'; g.fillRect(-13, -2, 38, 4);
        pxShape(g, [[16, -7], [33, 0], [16, 7], [20, 0]], '#f3d98b', COLORS.outline);
        g.fillStyle = COLORS.cream; g.fillRect(18, -1, 11, 2);
        break;
      }
      case 4: { // INFJ mini 提灯暖光球
        pixelDisc(g, 0, 0, 13, '#e4c670'); // 外层暖金光环（硬边实色）
        pixelDisc(g, 0, 0, 12, COLORS.outline);
        pixelDisc(g, 0, 0, 10, '#e4c670');
        pixelDisc(g, 0, 0, 7, COLORS.cream);
        g.fillStyle = '#7a5a3a'; g.fillRect(-5, -14, 10, 3); // 灯顶盖
        g.fillRect(-4, 11, 8, 3); // 灯底座
        g.fillStyle = '#fff6d8'; g.fillRect(-2, -3, 4, 6); // 灯芯火苗
        g.fillStyle = '#e4c670';
        g.fillRect(-dir * 20 - 2, -4, 4, 4); g.fillRect(-dir * 28 - 2, 3, 3, 3);
        break;
      }
      case 12: { // ISFJ 暖光十字
        drawSparkleCross(g, 0, 0, 13, '#57bcc4', null);
        drawSparkleCross(g, 0, 0, 9, COLORS.cream, '#e4c670');
        g.fillStyle = '#57bcc4';
        g.fillRect(-dir * 22 - 2, -6, 3, 3); g.fillRect(-dir * 26 - 2, 5, 3, 3);
        break;
      }
      case 115: { // ENTP 连珠三问： chunky 双引号弹（微晃 + 标点拖尾）
        g.scale(dir, 1);
        g.save();
        g.rotate(Math.sin(now / 90 + k) * 0.18);
        drawMiniQuoteGlyph(g, 0, 0, 2.1, '#fbf3df');
        g.restore();
        g.fillStyle = '#d8664f'; g.fillRect(12, -4, 4, 4);
        for (let q = 1; q <= 3; q++) { g.fillStyle = q % 2 ? '#7a4f8c' : '#d8664f'; g.fillRect(-18 - q * 10, q % 2 ? -5 : 3, 4, 4); }
        break;
      }
      case 16: { // ENTP 诡辩回旋镖：持续自转的 Z 形双刃回旋镖 + 环形轨迹
        pixelCircleDots(g, 0, 0, r + 7, fx.hi, 12, 2, 1, 1);
        g.rotate(age * (dir >= 0 ? 19 : -19));
        pxShape(g, [[-22, -8], [-4, -14], [4, -6], [20, -12], [24, -2], [8, 4], [14, 12], [-8, 14], [-22, 6]], '#7a4f8c', COLORS.outline);
        pxShape(g, [[-14, -3], [-3, -8], [3, -2], [14, -7], [15, -1], [4, 5], [-6, 7]], '#fbf3df', null);
        g.fillStyle = '#d8664f'; g.fillRect(-3, -3, 6, 6);
        break;
      }
      case 18: { // ESFP 八分音符：随正弦轨迹跳动的彩色音符
        g.scale(dir, 1);
        const cols = ['#e07a9a', '#e4c670', '#6aa8c8'];
        const col = cols[k % 3];
        // 符头
        pxShape(g, [[-10, 3], [-5, -2], [5, -2], [9, 3], [5, 9], [-5, 9]], col, COLORS.outline);
        g.fillStyle = COLORS.cream; g.fillRect(-5, 2, 4, 3);
        // 符干 + 符尾
        g.fillStyle = COLORS.outline; g.fillRect(4, -18, 6, 22);
        g.fillStyle = col; g.fillRect(5, -17, 4, 21);
        pxShape(g, [[8, -18], [20, -12], [18, -2], [14, -9], [8, -11]], col, COLORS.outline);
        // 跳动小音点尾迹
        g.fillStyle = col;
        g.fillRect(-20, 10 + (seed % 3) * 2, 4, 4);
        g.fillRect(-30, 2 - (seed % 3) * 2, 3, 3);
        break;
      }
      case 19: { // ESFP 聚光星芒
        pxStar(g, 0, 0, 16, 5, 4, now / 240, '#e07a9a', COLORS.outline);
        pxStar(g, 0, 0, 10, 3, 4, now / 240, '#e4c670', null);
        g.fillStyle = COLORS.cream; g.fillRect(-2, -2, 4, 4);
        break;
      }
      case 124: { // ENFP 风车飞刃：四色彩纸风车自转
        const cols = ['#d8664f', '#e4c670', '#8fc08a', '#6aa8c8'];
        for (let b = 0; b < 4; b++) {
          g.save();
          g.rotate(age * 22 + b * Math.PI * 0.5);
          pxShape(g, [[0, 0], [16, -14], [23, -3], [5, 4]], cols[b], COLORS.outline);
          pxPoly(g, [[3, -1], [14, -10], [18, -4], [5, 1]], COLORS.cream);
          g.restore();
        }
        pixelCircleDots(g, 0, 0, 22, '#e4c670', 12, 2, 1, 2);
        pixelDisc(g, 0, 0, 5, COLORS.outline);
        pixelDisc(g, 0, 0, 3, '#e4c670');
        break;
      }
      case 21: { // INFP 灵蝶双飞：侧视蝶形（水平细蝶身+上举大前翅+下垂小后翅+前伸触角），宽大于高，扇翅开合灵动
        g.scale(dir * 1.3, 1.3);
        const open = 0.5 + 0.5 * Math.sin(age * 28 + k * 2.1); // 0 收翅 .. 1 展翅
        const hU = 5 + open * 7;   // 上翅外展高度 5..12
        const hD = 3 + open * 4.5; // 下翅外展高度 3..7.5
        const isB = (k % 2 === 1);
        const cMain = isB ? '#f2b28e' : '#eea6c2';
        const cShade = isB ? '#d47e58' : '#c87a9e';
        // 下后翅（小圆瓣在蝶身下后方）
        pxShape(g, [[-1, 1], [-9, hD + 2], [1, hD + 3], [7, hD * 0.5 + 1]], cShade, COLORS.outline);
        // 上前翅（大扇形在后上方舒展，顺次闭合不交叉）
        pxShape(g, [[-5, -1], [-11, -hU * 0.65], [-3, -hU - 3], [9, -hU * 0.75 - 1], [11, -1]], cMain, COLORS.outline);
        // 翅膀内侧浅色纹带与奶白斑纹
        pxPoly(g, [[-4, -2], [-7, -hU * 0.55], [-1, -hU - 0.5], [5, -hU * 0.55]], cShade);
        g.fillStyle = COLORS.cream;
        g.fillRect(0, Math.round(-hU - 1), 4, 2);
        g.fillRect(5, Math.round(-hU * 0.65), 3, 2);
        g.fillStyle = '#f3d98b'; g.fillRect(-5, 2, 3, 2);
        // 水平蝶身（细黑边 + 暖金背纹）+ 圆头 + 前伸双触角
        g.fillStyle = COLORS.outline; g.fillRect(-11, -2, 22, 4);
        g.fillStyle = '#6a4a62'; g.fillRect(-9, -1, 17, 2);
        g.fillStyle = '#e4c670'; g.fillRect(-4, -1, 9, 1);
        pixelDisc(g, 11, 0, 2.5, COLORS.outline);
        pxLine(g, 12, -1, 17, -6, COLORS.outline, 1.8);
        pxLine(g, 12, 0, 18, -3, COLORS.outline, 1.8);
        g.fillStyle = '#f3d98b'; g.fillRect(16, -7, 2, 2); g.fillRect(17, -4, 2, 2);
        break;
      }
      case 22: { // ENFJ 月牙星旗剑气：翠绿月牙波刃 + 燕尾金旗飘带
        g.scale(dir, 1);
        const cs = clamp(r / 14, 1.0, 1.45);
        g.scale(cs, cs);
        const fl = Math.round(Math.sin(now / 65 + k) * 2);
        pxShape(g, [[-8, -10], [-30, -14 + fl], [-24, 0], [-30, 14 - fl], [-8, 10]], '#3f7a5c', COLORS.outline);
        // 月牙波
        pxShape(g, [[4, -22], [22, -12], [28, 0], [22, 12], [4, 22], [12, 0]], '#3f7a5c', COLORS.outline);
        pxShape(g, [[10, -15], [21, -8], [24, 0], [21, 8], [10, 15], [16, 0]], '#e4c670', null);
        g.fillStyle = COLORS.cream; g.fillRect(18, -4, 5, 8);
        pxStar(g, 0, 0, 8, 3, 4, now / 200, '#fbf3df', COLORS.outline);
        break;
      }
      case 32: {
        // ISTP 三钻散射：合金小飞钻头沿飞行速度穿刺（零螺母齿轮）
        const dA = Math.atan2(-vy, Math.max(60, Math.abs(vx)));
        g.save();
        g.scale(dir, 1);
        g.rotate(dA);
        drawDrillBitPx(g, Math.max(28, r * 2.8), '#b8c6d4', '#ffffff', '#c8a44e', age * 32);
        g.restore();
        pxLine(g, -dir * r * 1.4, -4, -dir * r * 2.6, -6, COLORS.cream, 2);
        pxLine(g, -dir * r * 1.2, 4, -dir * r * 2.2, 5, '#e4c670', 2);
        break;
      }
      case 33: {
        // ISTP 双钻回旋：大型金色回旋电钻头（螺旋推进环 + 虚线折返轨）
        drawMotifIcon(g, 'drill_bit_gold', r * 1.22, age, vx, vy, fx, { dir });
        pxEllipseRing(g, 0, 0, Math.round(r * 1.5), Math.round(r * 1.05), COLORS.brassHi, 2);
        for (let q = 1; q <= 3; q++) pxLine(g, -dir * (r + q * 11), -8, -dir * (r + q * 11 + 6), -8, q % 2 ? COLORS.cream : '#e4c670', 2);
        break;
      }
      case 126: { // ISTJ 超远钢直尺：带精确黄铜刻度的长钢尺平飞
        g.scale(dir, 1);
        g.fillStyle = COLORS.outline; g.fillRect(-34, -7, 74, 14);
        g.fillStyle = '#7e93ad'; g.fillRect(-32, -5, 70, 10);
        g.fillStyle = '#d6e2ee'; g.fillRect(-32, -4, 68, 2);
        g.fillStyle = '#e4c670';
        for (let tx = -30; tx <= 32; tx += 6) {
          const th = (Math.round((tx + 30) / 6) % 5 === 0) ? 5 : 3;
          g.fillRect(tx, -3, 2, th);
        }
        g.fillStyle = COLORS.cream; g.fillRect(32, -4, 4, 8);
        for (let q = 0; q < 3; q++) { g.fillStyle = '#9ab4c8'; g.fillRect(-44 - q * 11, -4 + q * 4, 8, 2); }
        break;
      }
      case 129: { // ESFJ 描金瓷盘：旋转微倾的白瓷金边盘
        const sq = 0.48 + Math.abs(Math.sin(age * 16)) * 0.35;
        g.rotate(Math.sin(age * 8) * 0.22);
        pixelEllipse(g, 0, 0, r + 8, (r + 8) * sq + 2, COLORS.outline);
        pixelEllipse(g, 0, 0, r + 6, (r + 6) * sq, '#e4c670');
        pixelEllipse(g, 0, 0, r + 2, (r + 2) * sq, '#fbf3df');
        pixelEllipse(g, 0, 0, r - 3, Math.max(2, (r - 4) * sq), '#f4dbe4');
        for (let q = 0; q < 5; q++) {
          const a = age * 14 + q * Math.PI * 0.4;
          g.fillStyle = '#d8664f';
          g.fillRect(Math.round(Math.cos(a) * (r - 1)) - 1, Math.round(Math.sin(a) * (r - 1) * sq) - 1, 3, 3);
        }
        break;
      }
      case 123: { // ENFP 漂浮气球炸弹：彩色气球 + 结绳 + 顶部呲火花
        const cols = ['#d8664f', '#6aa8c8', '#e4c670'];
        const col = cols[k % 3];
        // 绳子
        for (let q = 0; q < 5; q++) {
          g.fillStyle = COLORS.outline;
          g.fillRect(Math.round(Math.sin(now / 90 + q * 0.8) * 3) - 1, 18 + q * 3, 2, 4);
        }
        // 结
        pxShape(g, [[-4, 16], [4, 16], [0, 22]], col, COLORS.outline);
        // 球身
        pixelEllipse(g, 0, -2, 16, 19, COLORS.outline);
        pixelEllipse(g, 0, -2, 14, 17, col);
        pixelEllipse(g, -5, -9, 4, 6, COLORS.cream);
        // 顶部小呲花
        drawSparkleCross(g, 4, -21, 7 + (Math.floor(now / 70) % 2) * 2, '#e4c670', COLORS.cream);
        break;
      }
      case 127: { // ESTJ 公文卷轴令箭：朱红封印卷轴 + 飘纸带
        g.rotate(flyAng);
        // 飘出的公文纸尾
        for (let q = 1; q <= 3; q++) {
          const fl = Math.round(Math.sin(now / 55 + q) * 3);
          pxShape(g, [[-16 - q * 9, -5 + fl], [-9 - q * 9, -5 + fl], [-9 - q * 9, 5 + fl], [-16 - q * 9, 5 + fl]], '#fbf3df', COLORS.outline);
        }
        // 木轴
        g.fillStyle = COLORS.outline; g.fillRect(-20, -9, 5, 18); g.fillRect(15, -9, 5, 18);
        g.fillStyle = '#7a4b32'; g.fillRect(-19, -8, 3, 16); g.fillRect(16, -8, 3, 16);
        // 宣纸卷身 + 朱红封条与印章
        g.fillStyle = COLORS.outline; g.fillRect(-15, -7, 30, 14);
        g.fillStyle = '#f6ecd4'; g.fillRect(-14, -5, 28, 10);
        g.fillStyle = '#c83228'; g.fillRect(-10, -6, 5, 12);
        g.fillStyle = '#c83228'; g.fillRect(3, -3, 6, 6);
        g.fillStyle = '#fbf3df'; g.fillRect(5, -1, 2, 2);
        break;
      }
      case 140: { // ENTJ 王权金红地浪冲击波：赤红地浪底带 + 三道金锋浪齿 + 王权纹章前沿
        g.scale(dir, 1);
        const sc = clamp(r / 22, 0.95, 1.4);
        g.scale(sc, sc);
        // 浪体底带（低平贴地推进，前端尖牙掀起）
        pxShape(g, [[-44, 14], [-40, -6], [-26, 6], [-14, -20], [0, 4], [14, -28], [30, -4], [40, -2], [44, 14]], '#b83a2e', COLORS.outline);
        pxPoly(g, [[-34, 10], [-24, -2], [-14, 8], [-4, -14], [8, 4], [18, -20], [32, 2], [36, 10]], '#e86a3a');
        pxPoly(g, [[-12, 8], [-3, -10], [5, 6], [14, -16], [24, 6]], '#f3d98b');
        // 王权金冠小徽于波头
        pxShape(g, [[20, -14], [24, -22], [28, -16], [33, -24], [37, -13]], '#e4c670', COLORS.outline);
        for (let q = 0; q < 3; q++) { g.fillStyle = q % 2 ? '#f3d98b' : '#b83a2e'; g.fillRect(-56 - q * 12, -8 + q * 9, 12, 3); }
        break;
      }
      case 141: { // ESTJ 规章深蓝方印波：方正直角双层印框 + 回纹芯 + 方块推进尾
        const sc = clamp(r / 24, 0.95, 1.35);
        g.scale(sc, sc);
        pxShape(g, [[-20, -20], [20, -20], [20, 20], [-20, 20]], '#2d4f7a', COLORS.outline);
        pxPoly(g, [[-15, -15], [15, -15], [15, 15], [-15, 15]], '#5c86b8');
        pxShape(g, [[-10, -10], [10, -10], [10, 10], [-10, 10]], '#fbf3df', '#1e3552');
        pxPoly(g, [[-5, -5], [6, -5], [6, 0], [0, 0], [0, 5], [-5, 5]], '#c83228');
        // 上下金铆钉角
        g.fillStyle = '#e4c670';
        for (const [qx, qy] of [[-17, -17], [13, -17], [-17, 13], [13, 13]]) g.fillRect(qx, qy, 4, 4);
        for (let q = 1; q <= 3; q++) {
          g.fillStyle = q % 2 ? '#2d4f7a' : '#5c86b8';
          g.fillRect(Math.round(-dir * (26 + q * 12)) - 5, -10 + q * 6, 8, 8);
        }
        break;
      }
      case 142: { // ESTP 氮气火焰尾流：三层赤橙奶油尖锐火舌 + 飞溅火星（三道同飞形成扇面火幕）
        g.scale(dir, 1);
        const flick = Math.round(Math.sin(age * 60 + k) * 3);
        pxShape(g, [[-34, -16], [-14, -12], [4, -20 + flick], [26, -4], [32, 0], [24, 6], [2, 18 - flick], [-14, 11], [-34, 15]], '#c83e24', COLORS.outline);
        pxPoly(g, [[-28, -10], [-10, -7], [8, -13 - flick * 0.5], [24, 0], [8, 12 + flick * 0.5], [-10, 7], [-28, 10]], '#f08a2c');
        pxPoly(g, [[-18, -4], [4, -6], [20, 0], [4, 5], [-18, 4]], '#fbf3df');
        for (let q = 0; q < 3; q++) {
          g.fillStyle = q % 2 ? '#e4c670' : '#f08a2c';
          g.fillRect(-44 - q * 11, -12 + q * 11 + flick, 5, 4);
        }
        break;
      }
      case 211: { // 散射·INTP 泡泡
        drawBubblePixel(g, 0, 0, Math.max(5, r - 1), '#b8e4d0');
        break;
      }
      case 220: {
        // INFP 散射灵蝶：五色侧视振翅小蝴蝶（绝不画花瓣）
        const cb = [['#eea6c2', '#c87a9e'], ['#5aa6d8', '#3878b0'], ['#f2c14e', '#c98e24'], ['#a886d8', '#7452a8'], ['#7cc8a8', '#4a9678']][((k % 5) + 5) % 5];
        g.save();
        g.scale(dir, 1);
        g.rotate(Math.sin(age * 9 + k) * 0.16);
        drawSideButterflyPx(g, Math.max(9, r), cb[0], cb[1], age * 28 + k, COLORS.cream);
        g.restore();
        break;
      }
      case 234: // 散射·ENFP 彩星
      case 219: { // 散射·ESFP 星形纸花
        const cols = ['#e4c670', '#d8664f', '#8fc08a', '#6aa8c8', '#e07a9a'];
        pxStar(g, 0, 0, r + 5, (r + 5) * 0.44, 5, age * 7 + k, cols[k % 5], COLORS.outline);
        break;
      }
      case 212: { // 散射·ISFJ 暖光羽
        drawPetalBlade(g, -8, 0, 17, 8, Math.PI + Math.sin(age * 8 + k) * 0.5, '#fbf3df', '#e4c670');
        g.fillStyle = '#57bcc4'; g.fillRect(-9, -2, 4, 4);
        break;
      }
      case 144: { // 抛物·INTP 试剂瓶（沿抛物切线倾斜）
        g.rotate(Math.atan2(-vy, vx) * 0.85);
        // 瓶颈 + 软木塞
        g.fillStyle = COLORS.outline; g.fillRect(-13, -5, 8, 10);
        g.fillStyle = '#c9ede0'; g.fillRect(-12, -4, 6, 8);
        g.fillStyle = COLORS.outline; g.fillRect(-17, -5, 5, 10);
        g.fillStyle = '#9a6a44'; g.fillRect(-16, -4, 3, 8);
        // 圆底瓶身
        pixelDisc(g, 3, 0, 12, COLORS.outline);
        pixelDisc(g, 3, 0, 10, '#d8f4e8');
        // 药液半灌（紫或翠绿）
        const liq = k % 2 === 0 ? '#7ac896' : '#a678c8';
        g.fillStyle = liq;
        g.fillRect(-3, 0, 12, 8); g.fillRect(-1, 8, 8, 2); g.fillRect(12, 0, 2, 6);
        g.fillStyle = COLORS.cream; g.fillRect(-1, -6, 4, 3); g.fillRect(7, 3, 2, 2);
        break;
      }
      case 143: { // 抛物·ISFP 三色颜料团
        g.rotate(age * 6);
        const lobes = [[-5, -3, '#c84a3a'], [5, -2, '#e4b84c'], [0, 5, '#4f9ea0']];
        for (const lb of lobes) pixelDisc(g, lb[0], lb[1], 9, COLORS.outline);
        for (const lb of lobes) pixelDisc(g, lb[0], lb[1], 7, lb[2]);
        g.fillStyle = COLORS.cream; g.fillRect(-4, -6, 3, 3);
        break;
      }
      case 145: { // 抛物·ESTP 汽水罐（橙色闪电能量罐 + 喷沫）
        g.rotate(Math.atan2(-vy, vx) * 0.65 + 0.5);
        pxShape(g, [[-10, -11], [10, -11], [11, -8], [11, 8], [10, 11], [-10, 11], [-11, 8], [-11, -8]], '#d8dee6', COLORS.outline);
        g.fillStyle = '#e86a2c'; g.fillRect(-9, -5, 18, 10);
        pxPoly(g, [[-2, -5], [4, -5], [0, 0], [4, 0], [-3, 5], [-1, 1], [-5, 1]], COLORS.cream);
        g.fillStyle = '#9aa6b2'; g.fillRect(-8, -10, 16, 2);
        // 喷沫泡
        pixelDisc(g, -15, -9, 4, COLORS.cream); pixelDisc(g, -20, -13, 3, COLORS.cream);
        break;
      }
      default: {
        // 兜底：主题色晶石弹（正常不应触发，所有 style 均已显式覆盖）。
        pixelDisc(g, 0, 0, r + 2, COLORS.outline);
        pixelDisc(g, 0, 0, r, fx.main);
        g.fillStyle = COLORS.cream; g.fillRect(-3, -4, 4, 4);
      }
    }
    g.restore();
  }

  // ---------- 普攻抛物/气球爆炸（behavior === 3 且 from_j） ----------
  function drawJBurst(g, x, y, r, prog, style, type, fx) {
    const t = clamp(prog, 0, 1);
    const fade = t < 0.68 ? 1 : clamp(1 - (t - 0.68) / 0.32, 0, 1);
    const bloom = 1 - Math.pow(1 - Math.min(1, t / 0.55), 3); // 快速绽放缓出
    // 花瓣/尖液舌：纯整数顶点 pxShape 硬边绘制（不走 g.rotate 防抗锯齿糊边）
    const petal = (cx, cy, a, len, wid, fill, vein) => {
      const ca = Math.cos(a), sa = Math.sin(a), nx = -sa, ny = ca;
      const P = (u, v) => [cx + ca * u + nx * v, cy + sa * u + ny * v];
      pxShape(g, [P(0, -wid * 0.32), P(len * 0.38, -wid), P(len * 0.8, -wid * 0.62), P(len, 0),
        P(len * 0.8, wid * 0.62), P(len * 0.38, wid), P(0, wid * 0.32)], fill, COLORS.outline);
      if (vein) {
        pxLine(g, cx + ca * 4, cy + sa * 4, cx + ca * len * 0.74, cy + sa * len * 0.74, vein, 2);
      }
    };
    const drop = (bx, by, rad, col) => {
      pixelDisc(g, bx, by, rad + 1.5, COLORS.outline);
      pixelDisc(g, bx, by, Math.max(2, rad - 1), col);
      g.fillStyle = COLORS.cream;
      g.fillRect(Math.round(bx - rad * 0.35), Math.round(by - rad * 0.45), 2, 2);
    };

    g.save();
    g.globalAlpha = fade;
    const bx = Math.round(x), by = Math.round(y);
    const gy = clamp(Math.round(GROUND_Y - y), -24, 12); // 若在空中爆开，地面液洼依然落在真实地面线上

    if (style === 143) {
      // ISFP 颜料泼溅花：地面三色颜料涂抹 + 双层 8 瓣厚涂大花（朱砂/黄铜/青碧/珊瑚）+ 14 颗描边颜料滴 + 花心花盘。
      const cols = ['#d64836', '#e8b83e', '#3f9c9e', '#e86c4a'];
      // 地面颜料水洼与飞溅斑
      if (gy > -40) {
        const pyG = y + gy;
        pixelEllipse(g, x, pyG - 1, 44 + bloom * 52, 5 + bloom * 2, '#8a2f24');
        pixelEllipse(g, x - 4, pyG - 2, 38 + bloom * 48, 4 + bloom * 1.5, '#d64836');
        pixelEllipse(g, x + 14, pyG - 2, 20 + bloom * 24, 3, '#e8b83e');
        pixelEllipse(g, x - 18, pyG - 2, 16 + bloom * 20, 3, '#3f9c9e');
        for (let q = 0; q < 8; q++) {
          const ox = x + (q - 3.5) * 24 - 10, oy = pyG - 3 - (q % 2) * 2;
          g.fillStyle = cols[q % 4]; g.fillRect(Math.round(ox), Math.round(oy), 5, 3);
        }
      }
      // 外圈旋转扩撒的颜料点环
      pixelCircleDots(g, bx, by, 34 + bloom * 66, '#c84a3a', 26, 4, 2, 1);
      // 后层 8 大瓣
      const R1 = 14 + bloom * 60;
      for (let q = 0; q < 8; q++) {
        const a = (q / 8) * Math.PI * 2 + t * 0.35 + 0.2;
        petal(bx, by, a, R1, 10.5 - t * 3.5, cols[q % 4], COLORS.cream);
      }
      // 内层 8 小瓣（交错半角，奶油/金粉双色提亮）
      const R2 = 8 + bloom * 34;
      for (let q = 0; q < 8; q++) {
        const a = (q / 8) * Math.PI * 2 + Math.PI / 8 + t * 0.35 + 0.2;
        petal(bx, by, a, R2, 6.5 - t * 2, q % 2 ? '#fbf3df' : '#f3d98b', null);
      }
      // 14 颗抛物飞溅颜料滴
      for (let q = 0; q < 14; q++) {
        const a = (q / 14) * Math.PI * 2 + 0.12;
        const dd = 20 + bloom * (68 + (q % 3) * 18);
        const ddx = bx + Math.cos(a) * dd, ddy = by + Math.sin(a) * dd + t * t * 42;
        drop(ddx, ddy, 3.5 + (q % 2), cols[(q + 1) % 4]);
      }
      // 花心：深褐花盘 + 金黄花粉粒 + 初生亮星
      const cr = Math.max(4, Math.round(17 - t * 12));
      pixelDisc(g, bx, by, cr + 2, COLORS.outline);
      pixelDisc(g, bx, by, cr, '#6a4030');
      for (let q = 0; q < 5; q++) {
        const a = q * Math.PI * 0.4 + t;
        g.fillStyle = '#f3d98b'; g.fillRect(Math.round(bx + Math.cos(a) * cr * 0.55) - 1, Math.round(by + Math.sin(a) * cr * 0.55) - 1, 3, 3);
      }
      if (t < 0.32) drawSparkleCross(g, bx, by, 30 * (1 - t * 3), '#e4c670', COLORS.cream);
    } else if (style === 144) {
      // INTP 量子药液爆：地面青碧/紫色双层液洼 + 王冠状药液尖浪冠 + 翻滚碎玻璃碴 + 上升大泡泡群 + 青紫冲击双环。
      const mint = '#7ac896', mintDk = '#3d8a72', viol = '#a87cd0';
      if (gy > -40) {
        const pyG = y + gy;
        pixelEllipse(g, x, pyG - 1, 42 + bloom * 48, 5 + bloom * 2, '#24594c');
        pixelEllipse(g, x, pyG - 2, 37 + bloom * 44, 4, mint);
        pixelEllipse(g, x - 10, pyG - 3, 18 + bloom * 20, 2.5, '#d8f0c8');
        pixelEllipse(g, x + 18, pyG - 2, 14 + bloom * 18, 3, viol);
      }
      // 王冠形 10 尖药液浪舌（向上拱起的外扩尖刺环，底部压扁呈冠状透视）
      for (let q = 0; q < 10; q++) {
        const a = (q / 10) * Math.PI * 2 + 0.3;
        const rBase = 10 + bloom * 22;
        const sx0 = bx + Math.cos(a) * rBase * 0.6, sy0 = by + Math.sin(a) * rBase * 0.38;
        const L = (q % 2 ? 44 : 56) * (0.35 + bloom * 0.65);
        petal(sx0, sy0, a * 0.82 - Math.PI * 0.09, L, 8.5 - t * 2.5, q % 3 === 0 ? viol : mint, mintDk);
      }
      // 内芯浅碧光环 + 碎玻璃碴（试剂瓶崩裂的三角玻璃片，逻辑自洽）
      pixelCircleDots(g, bx, by, Math.max(8, Math.round(26 * (1 - t * 0.55))), mintDk, 16, 4, 2, 1);
      pixelDisc(g, bx, by, Math.max(3, Math.round(11 * (1 - t * 0.6))), COLORS.outline);
      pixelDisc(g, bx, by, Math.max(2, Math.round(8 * (1 - t * 0.6))), '#fbf3df');
      if (t < 0.65) {
        for (let q = 0; q < 6; q++) {
          const a = q * 1.05 + 0.4;
          const dd = 18 + bloom * 74, gx = bx + Math.cos(a) * dd, gy2 = by + Math.sin(a) * dd * 0.8 + t * t * 46;
          const sp = (1 - t) * 8;
          pxShape(g, [[gx, gy2 - sp], [gx + sp * 0.9, gy2 + sp * 0.5], [gx - sp * 0.7, gy2 + sp * 0.6]], q % 2 ? '#9ad8be' : '#d9f2e4', COLORS.outline);
        }
      }
      // 上升大泡泡群（薄荷 + 浅紫双色带高光）
      for (let q = 0; q < 12; q++) {
        const a = q * 0.82 + q * 0.1;
        const spread = (q % 3 - 1) * (24 + bloom * 52);
        const up = t * (64 + (q % 4) * 26);
        const bpx = bx + spread + Math.sin(t * 7 + q) * 6, bpy = by - 8 - up + Math.sin(a) * 10;
        drawBubblePixel(g, bpx, bpy, (7 + (q % 3) * 3) * (0.8 + bloom * 0.3), q % 2 ? mint : viol);
      }
      pixelCircleDots(g, bx, by, 24 + bloom * 62, mintDk, 24, 5, 2, 1);
      pixelCircleDots(g, bx, by, 24 + bloom * 62, mint, 24, 3, 2, 1);
      pixelCircleDots(g, bx, by, 14 + bloom * 46, viol, 18, 3, 2, 1);
    } else if (style === 145) {
      // ESTP 汽水泡沫喷泉：地面橙金汽水液洼 + 橙红爆心星芒 + 三层汽水大泡沫环 + 18 颗碳酸泡沫球向上喷泉抛洒。
      const org = '#f08a2c', red = '#d84a28', gold = '#f3d98b';
      if (gy > -40) {
        const pyG = y + gy;
        pixelEllipse(g, x, pyG - 1, 40 + bloom * 50, 5 + bloom * 2, '#9c3818');
        pixelEllipse(g, x, pyG - 2, 35 + bloom * 46, 4, org);
        pixelEllipse(g, x, pyG - 3, 24 + bloom * 30, 2.5, '#fbf3df');
        for (let q = 0; q < 10; q++) {
          const fx2 = x - 60 * bloom - 20 + q * (13 + bloom * 2);
          pixelDisc(g, fx2, pyG - 4 - (q % 2) * 3, 3, q % 2 ? '#fbf3df' : gold);
        }
      }
      // 橙金双重激波圆环
      pixelCircleDots(g, bx, by, 26 + bloom * 68, COLORS.outline, 28, 5, 2, 1);
      pixelCircleDots(g, bx, by, 26 + bloom * 68, org, 28, 3, 2, 1);
      pixelCircleDots(g, bx, by, 14 + bloom * 48, gold, 20, 3, 2, 1);
      // 早期八角爆心星芒
      if (t < 0.55) {
        const kS = 1 - t / 0.55;
        pxStar(g, bx, by, 30 * kS + 14, 9 * kS + 4, 8, t * 2, red, COLORS.outline);
        pxStar(g, bx, by, 20 * kS + 8, 6 * kS + 3, 8, t * 2, gold, null);
      }
      // 18 颗碳酸泡沫球呈喷泉抛物线上升回落（底层厚泡沫球 + 上层细碎气泡）
      for (let q = 0; q < 18; q++) {
        const ang = -Math.PI * (0.14 + 0.72 * ((q % 9) / 8)); // 向上扇形 -25°..-155°
        const spd = 90 + (q % 3) * 28;
        const tt = t * 0.42;
        const vx0 = Math.cos(ang) * spd, vy0 = Math.sin(ang) * spd * 1.35;
        const fx3 = bx + vx0 * tt + Math.sin(q * 2 + t * 9) * 3, fy3 = by + vy0 * tt + 0.5 * 760 * tt * tt;
        if (q % 3 === 0) {
          // 大泡泡环（空心高光汽水泡泡）
          drawBubblePixel(g, fx3, fy3, 10 - t * 3, '#fbf3df');
          pixelDisc(g, fx3, fy3, 3, gold);
        } else {
          drop(fx3, fy3, q % 2 ? 5 : 4, q % 2 ? '#fbf3df' : gold);
        }
      }
      if (t < 0.4) {
        drawSparkleCross(g, bx - 34, by - 32, 12 * (1 - t * 2), gold, COLORS.cream);
        drawSparkleCross(g, bx + 38, by - 26, 10 * (1 - t * 2), org, COLORS.cream);
      }
    } else {
      // 默认 / ENFP 气球爆（style 123）：饱满双层星环 + 彩色纸屑方块与金星四散
      const cols = ['#d8664f', '#e4c670', '#6aa8c8', '#8fc08a', '#e07a9a'];
      pixelCircleDots(g, bx, by, 20 + bloom * 62, COLORS.outline, 26, 5, 2, 1);
      pixelCircleDots(g, bx, by, 20 + bloom * 62, '#d8664f', 26, 3, 2, 1);
      pixelCircleDots(g, bx, by, 12 + bloom * 44, '#e4c670', 20, 3, 2, 1);
      if (t < 0.45) pxStar(g, bx, by, 28 * (1 - t * 2), 10 * (1 - t * 2), 6, t, '#f3d98b', COLORS.outline);
      for (let q = 0; q < 24; q++) {
        const a = (q / 24) * Math.PI * 2 + (kSeed(x) % 5);
        const dd = 14 + bloom * (64 + (q % 4) * 18);
        const ox = Math.round(bx + Math.cos(a) * dd + Math.sin(t * 12 + q) * 4);
        const oy = Math.round(by + Math.sin(a) * dd + t * t * 38);
        g.fillStyle = COLORS.outline; g.fillRect(ox - 4, oy - 4, 8, 8);
        g.fillStyle = cols[q % 5]; g.fillRect(ox - 3, oy - 3, 6, 6);
      }
    }
    g.restore();
  }

  function kSeed(v) { return (Math.round(Math.abs(v)) % 97) / 97; }

  // ---------- 13 种专属法阵（behavior === 7） ----------
  // 坐标约定：x = 法阵世界中心屏幕 x，y = 法阵所在地面线屏幕 y（光柱向上延伸到 y - 170，与 Rust 判定高度 170 一致）。
  // 预警期 age < warn：地面印阵 + 收缩准星，完全不产生伤害视觉误导；
  // 激活期 age >= warn：主特效爆发，底部亮环外径 ≈ r + 16（对应判定半径 r + 18）。
  function drawJStrikeZone(g, k, x, y, r, style, type, fx, now) {
    const warn = Math.max(0.05, wasm.get_projectile(k, 14));
    const age = wasm.get_projectile(k, 12);
    const lifeLeft = Math.max(0, wasm.get_projectile(k, 7));
    const rr = Math.round(r);
    const topY = y - 170;

    // ---------- A. 预警期 ----------
    if (age < warn) {
      const wp = clamp(age / warn, 0, 1);
      g.save();
      // 地面基础预警椭圆：外圈细点环 + 随进度向内收拢的准星环 + 进度填充内环。
      pixelEllipseDots(g, x, y, rr + 14, (rr + 14) * 0.25, COLORS.outline, 28, 3);
      pixelEllipseDots(g, x, y, rr + 14, (rr + 14) * 0.25, fx.main, 28, 2);
      const contractR = rr * (1.45 - 0.45 * wp);
      pixelEllipseDots(g, x, y, contractR, contractR * 0.25, fx.hi, 22, 2);
      // 已充满的内圈扇段（用逐角度点表现进度环）
      const fillN = Math.max(2, Math.round(28 * wp));
      g.fillStyle = fx.hi;
      for (let q = 0; q < fillN; q++) {
        const a = (q / 28) * Math.PI * 2 - Math.PI * 0.5;
        g.fillRect(Math.round(x + Math.cos(a) * rr) - 2, Math.round(y + Math.sin(a) * rr * 0.25) - 1, 4, 3);
      }
      // 四个直角括号向内收拢
      const bk = Math.round(rr + 20 - wp * 10);
      for (const sx of [-1, 1]) {
        const bx = x + sx * bk;
        pxLine(g, bx, y - 16, bx - sx * 10, y - 16, fx.hi, 2);
        pxLine(g, bx, y - 16, bx, y - 6, fx.hi, 2);
      }

      // 各法阵专属预警图样（结构元素，预告即将落下的造型）
      switch (style) {
        case 101: { // INTJ 天元封局（预警）：经纬十字棋路 + 中央悬浮棋子统帅落点
            const q = Math.round((rr + 8) * (1.3 - 0.3 * wp));
            pxLine(g, x - q, y, x + q, y, COLORS.brassHi, 2);
            pxLine(g, x, y - Math.round(q * 0.28), x, y + Math.round(q * 0.28), COLORS.brassHi, 2);
            pxEllipseRing(g, x, y, Math.round(q * 0.8), Math.max(5, Math.round(q * 0.22)), '#9b7ec4', 2);
            g.save();
            g.translate(x, Math.round(y - 64 - wp * 14));
            drawChessIconPx(g, 'king', 14, true);
            g.restore();
            break;
          }
        case 111: { // INTP 量子泡群核：多层反向轨道圆环在半空收束
          for (let ring = 0; ring < 3; ring++) {
            const R = (56 - ring * 12) * (1.2 - 0.25 * wp);
            const tilt = now / (260 + ring * 90) * (ring % 2 ? -1 : 1) + ring * 0.8;
            for (let q = 0; q < 16; q++) {
              const a = (q / 16) * Math.PI * 2;
              const lx = Math.cos(a) * R, ly = Math.sin(a) * R * 0.42;
              const rx = lx * Math.cos(tilt) - ly * Math.sin(tilt), ry = lx * Math.sin(tilt) + ly * Math.cos(tilt);
              g.fillStyle = ring === 1 ? '#9fd0b0' : '#9a7ec4';
              g.fillRect(Math.round(x + rx) - 2, Math.round(y - 86 + ry) - 2, 4, 4);
            }
          }
          drawBubblePixel(g, x, y - 86, 8 + Math.round(wp * 10), '#b8e4d0');
          break;
        }
        case 103: { // ENTJ 军团剑雨：地面金标靶 + 头顶红令箭向下指
          pxPoly(g, [[x - 18, y - 6], [x, y - 14], [x + 18, y - 6], [x, y + 2]], '#bf9a44');
          for (let s = -1; s <= 1; s++) {
            const sy = y - 126 - (1 - wp) * 24 + (s === 0 ? -10 : 0);
            pxShape(g, [[x + s * 30 - 6, sy], [x + s * 30 + 6, sy], [x + s * 30, sy + 14]], '#d8664f', COLORS.outline);
          }
          break;
        }
        case 117: { // ENTP 逻辑风暴：地面螺旋收拢线
          for (let q = 0; q < 24; q++) {
            const tt = q / 24;
            const a = tt * Math.PI * 4 - wp * 6;
            const R = rr * (1 - tt * 0.85) * wp;
            g.fillStyle = q % 2 ? '#7a4f8c' : '#d8664f';
            g.fillRect(Math.round(x + Math.cos(a) * R) - 2, Math.round(y + Math.sin(a) * R * 0.25) - 1, 4, 3);
          }
          drawMiniQuoteGlyph(g, x - 18, y - 74, 1.3, '#fbf3df');
          drawMiniQuoteGlyph(g, x + 20, y - 96, 1.3, '#e4c670');
          break;
        }
        case 104: { // INFJ 圣几何：双圆 + 六芒星几何连线逐笔点亮
          pixelEllipseDots(g, x, y, rr * 0.78, rr * 0.2, '#e4c670', 24, 2);
          const R = rr * 0.72;
          let segIdx = 0, drawn = 0;
          const nLines = Math.max(1, Math.ceil(wp * 6));
          for (let tri = 0; tri < 2; tri++) {
            for (let e = 0; e < 3; e++) {
              if (drawn >= nLines) break;
              const a0 = -Math.PI / 2 + (e * 2 + tri) * Math.PI / 3;
              const a1 = -Math.PI / 2 + (((e + 1) % 3) * 2 + tri) * Math.PI / 3;
              pxLine(g, x + Math.cos(a0) * R, y + Math.sin(a0) * R * 0.25, x + Math.cos(a1) * R, y + Math.sin(a1) * R * 0.25, '#e4c670', 2);
              drawn++; segIdx++;
            }
          }
          break;
        }
        case 120: { // INFP 万蝶归梦（预警）：粉金地面双环 + 灵蝶围成花阵预览
            pixelEllipse(g, x, y, Math.round(rr * 0.72 * wp), Math.max(5, Math.round(rr * 0.2 * wp)), fx.hi);
            pxEllipseRing(g, x, y, Math.round(rr * 0.76 * wp), Math.max(5, Math.round(rr * 0.22 * wp)), COLORS.outline, 3);
            for (let q = 0; q < 6; q++) {
              const a = q * Math.PI / 3 + wp * 0.8;
              drawPlacedSideButterfly(g, x + Math.cos(a) * rr * 0.56 * wp, y + Math.sin(a) * rr * 0.17 * wp - 6, 7.5, q % 2 ? '#eea6c2' : '#5aa6d8', q % 2 ? '#c87a9e' : '#3878b0', now * 0.03 + q, a * 0.3);
            }
            break;
          }
        case 122: { // ENFJ 星徽阵：正三角形内切圆
          pxLine(g, x, y - rr * 0.26, x - rr * 0.8, y + rr * 0.2, '#3f7a5c', 2);
          pxLine(g, x - rr * 0.8, y + rr * 0.2, x + rr * 0.8, y + rr * 0.2, '#3f7a5c', 2);
          pxLine(g, x + rr * 0.8, y + rr * 0.2, x, y - rr * 0.26, '#3f7a5c', 2);
          pxStar(g, x, y - 96, 10 + wp * 6, 4, 4, now / 300, '#e4c670', COLORS.outline);
          break;
        }
        case 125: { // ENFP 烟花：五彩引信火花沿轨迹升空到爆点
          const fY = y - wp * 95;
          pxLine(g, x, y - 4, x, fY, '#7a5a3a', 2);
          drawSparkleCross(g, x, fY, 8 + (Math.floor(now / 50) % 2) * 3, '#e4c670', COLORS.cream);
          const cols = ['#d8664f', '#e4c670', '#8fc08a', '#6aa8c8', '#e07a9a'];
          for (let q = 0; q < 20; q++) {
            const a = (q / 20) * Math.PI * 2;
            g.fillStyle = cols[q % 5];
            g.fillRect(Math.round(x + Math.cos(a) * rr) - 2, Math.round(y + Math.sin(a) * rr * 0.25) - 2, 4, 4);
          }
          break;
        }
        case 126: { // ISTJ 测量框 + 蓝色激光扫描线扫过测量宽度
          g.fillStyle = COLORS.outline;
          g.fillRect(x - rr, y - 8, rr * 2, 2); g.fillRect(x - rr, y + 8, rr * 2, 2);
          g.fillStyle = '#5c86b8';
          g.fillRect(x - rr, y - 7, rr * 2, 1); g.fillRect(x - rr, y + 8, rr * 2, 1);
          for (let tx = -rr; tx <= rr; tx += 8) {
            g.fillStyle = '#5c86b8';
            g.fillRect(Math.round(x + tx), y - 6, 1, (tx % 16 === 0) ? 5 : 3);
          }
          const scanX = Math.round(x - rr + wp * rr * 2);
          g.fillStyle = COLORS.cream; g.fillRect(scanX - 1, y - 14, 3, 28);
          g.fillStyle = '#57bcc4'; g.fillRect(scanX - 4, y - 10, 9, 20);
          break;
        }
        case 112: { // ISFJ 圣域：12 枚守护节点顺时针点亮
          for (let q = 0; q < 12; q++) {
            const a = (q / 12) * Math.PI * 2 - Math.PI / 2;
            const nx = x + Math.cos(a) * rr, ny = y + Math.sin(a) * rr * 0.25;
            const lit = (q / 12) <= wp;
            drawSparkleCross(g, nx, ny, lit ? 8 : 5, lit ? '#57bcc4' : '#3f7a5c', lit ? COLORS.cream : null);
          }
          break;
        }
        case 128: { // ESTJ 朱红双回字方印框 + 头顶朱红大印章悬停蓄力
          drawGroundRectOutline(g, x, y, rr + 10, (rr + 10) * 0.3, '#c83228', 3);
          drawGroundRectOutline(g, x, y, rr * 0.6, rr * 0.18, '#c83228', 2);
          const sealY = y - 158 - (1 - wp) * 80 + Math.sin(now / 32) * 1.5;
          drawBigSeal(g, x, sealY, 0); // bottom = sealY 悬空在预警框正上方
          break;
        }
        case 131: { // ESFJ 华灯：小孔明灯沿预警轨迹从地面缓缓升空
          const ly = y - 14 - wp * 100;
          drawSkyLantern(g, x, ly, wp);
          break;
        }
        case 119: { // ESFP 舞台五角星地面灯位逐段点亮
          const pts = [];
          for (let q = 0; q < 5; q++) {
            const a = -Math.PI / 2 + q * Math.PI * 2 / 5;
            pts.push([x + Math.cos(a) * rr, y + Math.sin(a) * rr * 0.28]);
          }
          const order = [0, 2, 4, 1, 3, 0];
          const nSeg = Math.max(1, Math.ceil(wp * 5));
          for (let s = 0; s < nSeg; s++) {
            const a = pts[order[s]], b = pts[order[s + 1]];
            pxLine(g, a[0], a[1], b[0], b[1], COLORS.outline, 4);
            pxLine(g, a[0], a[1], b[0], b[1], '#e4c670', 2);
          }
          for (let q = 0; q < 5; q++) drawSparkleCross(g, pts[q][0], pts[q][1], 6, '#e07a9a', COLORS.cream);
          break;
        }
        default: break;
      }
      g.restore();
      return;
    }

    // ---------- B. 激活期（光柱/落雷/剑雨/烟花/巨印） ----------
    const st = age - warn;
    const actDur = Math.max(0.08, st + lifeLeft);
    const ap = clamp(st / actDur, 0, 1);
    const growH = clamp(st / 0.065, 0, 1); // 0.065s 拔地而起，干脆利落
    const alpha = ap < 0.62 ? 1 : clamp(1 - (ap - 0.62) / 0.38, 0, 1);
    const fadeW = 1 - ap * 0.32;

    g.save();
    g.globalAlpha = alpha;

    // 地面激活亮环（外径 r+15 对齐判定外沿 r+18）
    pixelEllipseDots(g, x, y, rr + 14, (rr + 14) * 0.25, COLORS.outline, 28, 4);
    pixelEllipseDots(g, x, y, rr + 14, (rr + 14) * 0.25, fx.hi, 28, 2);

    switch (style) {
      case 101: {
        // INTJ 天元封局（绽放）：三座紫铜经纬棋柱拔地冲阵，棋王/战车/骑士坐镇柱顶，金紫经纬纹环绕
        pxEllipseRing(g, x, y, Math.round(rr * 0.9 * fadeW), Math.max(6, Math.round(rr * 0.24 * fadeW)), '#6b4a7a', 3);
        const specs = [[0, 156, 'king', 24], [-0.6, 116, 'rook', 16], [0.6, 116, 'knight', 16]];
        for (let q = 0; q < specs.length; q++) {
          const cx = Math.round(x + specs[q][0] * rr);
          const H = specs[q][1] * growH * fadeW;
          const w = Math.round((q === 0 ? 40 : 28) * fadeW);
          boxPx(g, cx - Math.round(w / 2) - 3, Math.round(y - H - 3), w + 6, Math.round(H) + 4, COLORS.outline, null);
          rectPx(g, cx - Math.round(w / 2), Math.round(y - H), w, Math.round(H), '#5c4478');
          rectPx(g, cx - Math.round(w * 0.28), Math.round(y - H + 4), 4, Math.max(4, Math.round(H) - 8), '#9b7ec4');
          rectPx(g, cx - 1, Math.round(y - H), 3, Math.round(H), COLORS.brassHi);
          boxPx(g, cx - Math.round(w / 2) - 4, Math.round(y - H - 7), w + 8, 7, COLORS.brassHi, COLORS.outline);
          g.save();
          g.translate(cx, Math.round(y - H - 8));
          drawChessIconPx(g, specs[q][2], specs[q][3] * fadeW, q !== 0);
          g.restore();
        }
        break;
      }
      case 111: { // INTP 量子泡群：同心量子爆发环 + 绕球旋涡泡泡（实体弹另由 211 散射飞出）
        const cy = y - 104;
        const R1 = 24 + ap * (rr + 26), R2 = 16 + ap * (rr + 8);
        pixelCircleDots(g, x, cy, R1, COLORS.outline, 28, 5, 2, 1);
        pixelCircleDots(g, x, cy, R1, '#9fd0b0', 28, 3, 2, 1);
        pixelCircleDots(g, x, cy, R2, '#9a7ec4', 22, 4, 2, 1);
        for (let q = 0; q < 12; q++) {
          const a = q * 0.54 + st * 6.5;
          const d0 = 14 + ap * (rr * 0.9);
          const bx = x + Math.cos(a) * d0, by = cy + Math.sin(a) * d0 * 0.78;
          drawBubblePixel(g, bx, by, 7 + (q % 3) * 3, q % 2 ? '#b8e4d0' : '#d9c8dd');
        }
        drawCrystalPillar(g, x, y, 26 * (1 - ap), 120 * growH, '#6d4f7c', '#9fd0b0', COLORS.cream);
        break;
      }
      case 103: { // ENTJ 军团剑雨：三支金矛斜刺入地 + 红令旗猎猎 + 金色冲击浪环
        for (let s = -1; s <= 1; s++) {
          const sx = x + s * 30;
          const hOff = s === 0 ? 16 : 0;
          const topX = sx + 22, topY2 = y - (138 + hOff) * growH;
          pxLine(g, topX, topY2, sx, y - 4, COLORS.outline, 7);
          pxLine(g, topX, topY2, sx, y - 4, '#bf9a44', 4);
          pxLine(g, topX - 2, topY2 + 4, sx - 1, y - 12, '#f3d98b', 2);
          // 枪尾红令旗
          const fl = Math.round(Math.sin(now / 45 + s * 2) * 3);
          pxShape(g, [[topX - 2, topY2 + 4], [topX - 30, topY2 + 2 + fl], [topX - 24, topY2 + 14], [topX - 32, topY2 + 24 - fl], [topX - 4, topY2 + 20]], '#d8664f', COLORS.outline);
          // 插地冲击环
          pixelEllipseDots(g, sx, y, 18 + ap * 42, (18 + ap * 42) * 0.28, '#e4c670', 14, 3);
        }
        break;
      }
      case 117: { // ENTP 逻辑风暴涡流：宽口倒锥螺旋风塔 + 环绕逻辑电弧 + 双层旋转双引号轨道（前后分层遮挡）
        const orbitQuote = (q, n, R, spd, phase) => {
          const a = q * (Math.PI * 2 / n) + st * spd + phase;
          const ox = x + Math.cos(a) * R * fadeW, oy = y - 84 + Math.sin(a) * 54 * fadeW;
          return { a, ox, oy, sin: Math.sin(a) };
        };
        // 地面涡纹双环（螺旋收拢地面阵）
        pixelEllipseDots(g, x, y, (rr + 18) * fadeW, (rr + 18) * 0.24 * fadeW, COLORS.outline, 26, 3);
        pixelEllipseDots(g, x, y, (rr + 14) * fadeW, (rr + 14) * 0.24 * fadeW, '#b894e0', 24, 3);
        pixelEllipseDots(g, x, y, (rr * 0.6) * fadeW, (rr * 0.6) * 0.24 * fadeW, '#fbf3df', 16, 2);
        // 后层（远离镜头）环绕双引号
        for (let q = 0; q < 8; q++) {
          const o = orbitQuote(q, 8, rr + 26, 11, 0);
          if (o.sin < 0) drawMiniQuoteGlyph(g, o.ox, o.oy, 1.55, q % 2 ? '#e4c670' : '#fbf3df');
        }
        // 宽口倒锥螺旋风塔：9 层椭圆环由地面往上逐渐张开，层间斜向连纹形成螺旋扭转带
        for (let layer = 0; layer < 9; layer++) {
          const hh = (10 + layer * 19) * growH;
          const ly = y - hh;
          const rxL = (22 + layer * 6.5) * fadeW * (0.7 + 0.3 * growH);
          const ryL = Math.max(3, rxL * 0.25);
          // 后半圈暗紫带
          for (let q = 0; q < 18; q++) {
            const a0 = Math.PI + (q / 18) * Math.PI + st * (layer % 2 ? -9 : 11);
            const a1 = Math.PI + ((q + 1) / 18) * Math.PI + st * (layer % 2 ? -9 : 11);
            pxLine(g, x + Math.cos(a0) * rxL, ly + Math.sin(a0) * ryL, x + Math.cos(a1) * rxL, ly + Math.sin(a1) * ryL, '#5d3d70', 3);
          }
          // 前半圈亮紫+奶白+珊瑚带（宽亮实线，硬边利落）
          for (let q = 0; q < 20; q++) {
            const a0 = (q / 20) * Math.PI + st * (layer % 2 ? -9 : 11);
            const a1 = ((q + 1) / 20) * Math.PI + st * (layer % 2 ? -9 : 11);
            const segC = (q + layer) % 5 === 0 ? '#fbf3df' : (layer % 3 === 1 ? '#b894e0' : '#8c5fb0');
            pxLine(g, x + Math.cos(a0) * rxL, ly + Math.sin(a0) * ryL, x + Math.cos(a1) * rxL, ly + Math.sin(a1) * ryL, COLORS.outline, 6);
            pxLine(g, x + Math.cos(a0) * rxL, ly + Math.sin(a0) * ryL, x + Math.cos(a1) * rxL, ly + Math.sin(a1) * ryL, segC, 3);
          }
        }
        // 中心风眼细芯（细高亮，不做粗柱子）
        pxLine(g, x, y - 6, x, y - 166 * growH, COLORS.outline, 8);
        pxLine(g, x, y - 6, x, y - 166 * growH, '#d8b8f0', 4);
        // 3 道折线逻辑链电弧缠绕塔身
        for (let arc = 0; arc < 3; arc++) {
          const baseA = st * 15 + arc * (Math.PI * 2 / 3);
          const p0x = x + Math.cos(baseA) * (46 + arc * 10) * fadeW, p0y = y - 24 - arc * 18;
          const p1x = x + Math.cos(baseA + 1.5) * 62 * fadeW, p1y = y - 72 - arc * 12;
          const p2x = x + Math.cos(baseA + 2.8) * 78 * fadeW, p2y = y - 118 - arc * 14;
          const mx1 = (p0x + p1x) * 0.5 + (arc % 2 ? -12 : 12), my1 = (p0y + p1y) * 0.5 + 6;
          const mx2 = (p1x + p2x) * 0.5 + (arc % 2 ? 14 : -14), my2 = (p1y + p2y) * 0.5 - 4;
          pxLine(g, p0x, p0y, mx1, my1, COLORS.outline, 5); pxLine(g, mx1, my1, p1x, p1y, COLORS.outline, 5);
          pxLine(g, p1x, p1y, mx2, my2, COLORS.outline, 5); pxLine(g, mx2, my2, p2x, p2y, COLORS.outline, 5);
          pxLine(g, p0x, p0y, mx1, my1, arc % 2 ? '#f3d98b' : '#fbf3df', 2); pxLine(g, mx1, my1, p1x, p1y, arc % 2 ? '#f3d98b' : '#fbf3df', 2);
          pxLine(g, p1x, p1y, mx2, my2, '#f3d98b', 2); pxLine(g, mx2, my2, p2x, p2y, '#fbf3df', 2);
        }
        // 前层（靠近镜头，遮挡在塔身之前）环绕双引号
        for (let q = 0; q < 8; q++) {
          const o = orbitQuote(q, 8, rr + 26, 11, 0);
          if (o.sin >= 0) drawMiniQuoteGlyph(g, o.ox, o.oy, 1.7, q % 2 ? '#fbf3df' : '#f3d98b');
        }
        break;
      }
      case 104: { // INFJ 圣几何星芒：奶白星柱 + 三圈金绿星点扩散环 + 上升星十字
        drawCrystalPillar(g, x, y, 58 * fadeW, 170 * growH, '#4f6b55', '#e4c670', '#fbf3df');
        for (let ring = 0; ring < 3; ring++) {
          const rr0 = 28 + ap * (70 + ring * 22);
          const yy = y - 28 - ring * 42 - ap * 24;
          pixelCircleDots(g, x, yy, rr0, ring % 2 ? '#e4c670' : '#7a9a70', 22, 3, 2, 1);
        }
        for (let q = 0; q < 10; q++) {
          const a = q * 0.63 + st * 2;
          const sx = x + Math.cos(a) * (rr * 0.78), sy = y - ((q * 19 + st * 150) % 164) - 4;
          drawSparkleCross(g, sx, sy, 7, '#e4c670', COLORS.cream);
        }
        break;
      }
      case 120: {
        // INFP 万蝶归梦（绽放）：地面灵蝶纹章 + 中央正面主蝶圣像 + 螺旋升腾的二十一只五色灵蝶潮
        pixelEllipse(g, x, y, Math.round(rr * 0.8 * fadeW), Math.max(5, Math.round(rr * 0.22 * fadeW)), '#e89ab8');
        pxEllipseRing(g, x, y, Math.round(rr * 0.84 * fadeW), Math.max(6, Math.round(rr * 0.24 * fadeW)), COLORS.outline, 4);
        pxEllipseRing(g, x, y, Math.round(rr * 0.6 * fadeW), Math.max(4, Math.round(rr * 0.17 * fadeW)), COLORS.cream, 2);
        g.save();
        g.translate(x, Math.round(y - 34 - Math.sin(st * 4) * 4));
        drawFrontButterflyPx(g, 24, '#f2a7cb', '#c87a9e', 0.5 + 0.5 * Math.sin(st * 14), COLORS.cream);
        g.restore();
        const colsB = [['#eea6c2', '#c87a9e'], ['#5aa6d8', '#3878b0'], ['#f2c14e', '#c98e24'], ['#a886d8', '#7452a8'], ['#7cc8a8', '#4a9678']];
        for (let q = 0; q < 21; q++) {
          const yy = y - 16 - ((st * 135 + q * 27) % 158);
          const frac = ((y - 16) - yy) / 158;
          const a = q * 0.95 + st * 5.8;
          const R = (rr * 0.5 + Math.sin(frac * Math.PI) * 26) * fadeW;
          const c = colsB[q % 5];
          drawPlacedSideButterfly(g, x + Math.cos(a) * R, yy, 8.5, c[0], c[1], st * 28 + q * 1.3, Math.sin(a + st * 5) * 0.25);
        }
        break;
      }
      case 122: { // ENFJ 群星共鸣柱：翠绿金边立柱 + 竖向刻线 + 顶部扇形星辉 + 上升星徽
        const w = 52 * fadeW, H = 170 * growH;
        g.fillStyle = COLORS.outline; g.fillRect(Math.round(x - w / 2 - 3), Math.round(y - H), Math.round(w + 6), Math.round(H));
        g.fillStyle = '#3f7a5c'; g.fillRect(Math.round(x - w / 2), Math.round(y - H), Math.round(w), Math.round(H));
        g.fillStyle = '#d6ecd8'; g.fillRect(Math.round(x - w * 0.32), Math.round(y - H + 4), Math.round(w * 0.64), Math.round(H - 4));
        g.fillStyle = '#e4c670';
        for (const off of [-w * 0.38, -w * 0.18, w * 0.18, w * 0.38]) g.fillRect(Math.round(x + off), Math.round(y - H + 6), 2, Math.round(H - 8));
        // 顶部扇形星辉光芒
        for (let q = -2; q <= 2; q++) {
          const a = -Math.PI / 2 + q * 0.34;
          pxLine(g, x, y - H, x + Math.cos(a) * 46, y - H + Math.sin(a) * 42, '#e4c670', 4);
          pxLine(g, x, y - H, x + Math.cos(a) * 46, y - H + Math.sin(a) * 42, COLORS.cream, 2);
        }
        for (let q = 0; q < 4; q++) {
          const sy = y - ((st * 170 + q * 42) % 156) - 6;
          pxStar(g, x + (q % 2 ? 14 : -14), sy, 9, 4, 4, st * 4, '#e4c670', COLORS.outline);
        }
        break;
      }
      case 125: { // ENFP 双彩虹烟花：12 瓣五彩放射烟花大圆 + 内层反相星环（散射弹另飞）
        const cy = y - 98;
        const cols = ['#d8664f', '#e4c670', '#8fc08a', '#6aa8c8', '#e07a9a', '#f3d98b'];
        const Rin = 10 + ap * 18, Rout = 30 + ap * (rr + 24);
        for (let q = 0; q < 12; q++) {
          const a = (q / 12) * Math.PI * 2 + st * 0.6;
          const wA = 0.13;
          const pts = [
            [x + Math.cos(a - wA) * Rin, cy + Math.sin(a - wA) * Rin],
            [x + Math.cos(a) * Rout, cy + Math.sin(a) * Rout],
            [x + Math.cos(a + wA) * Rin, cy + Math.sin(a + wA) * Rin],
          ];
          pxShape(g, pts, cols[q % 6], COLORS.outline);
        }
        pixelCircleDots(g, x, cy, Rout * 0.78, COLORS.outline, 20, 5, 2, 1);
        pixelCircleDots(g, x, cy, Rout * 0.78, '#e4c670', 20, 3, 2, 1);
        drawSparkleCross(g, x, cy, 22 * (1 - ap * 0.6), '#f3d98b', COLORS.cream);
        break;
      }
      case 126: { // ISTJ 标尺矩阵：宽矩形冷蓝白标尺光柱 + 等距刻度线 + 直角括号
        const w = rr * 1.55 * fadeW, H = 170 * growH;
        g.fillStyle = COLORS.outline; g.fillRect(Math.round(x - w / 2 - 3), Math.round(y - H), Math.round(w + 6), Math.round(H));
        g.fillStyle = '#5c86b8'; g.fillRect(Math.round(x - w / 2), Math.round(y - H), Math.round(w), Math.round(H));
        g.fillStyle = '#dceaf8'; g.fillRect(Math.round(x - w * 0.3), Math.round(y - H + 4), Math.round(w * 0.6), Math.round(H - 4));
        g.fillStyle = COLORS.cream; g.fillRect(Math.round(x - 3), Math.round(y - H + 4), 6, Math.round(H - 4));
        // 柱侧等距刻度线
        g.fillStyle = COLORS.outline;
        for (let hy = 12; hy < H - 6; hy += 10) {
          const th = (hy % 30 === 12) ? 10 : 5;
          g.fillRect(Math.round(x - w / 2), Math.round(y - hy), th, 2);
          g.fillRect(Math.round(x + w / 2 - th), Math.round(y - hy), th, 2);
        }
        // 顶部与底部粗直角括号
        for (const yy of [y - H + 3, y - 5]) {
          pxLine(g, x - w / 2 - 12, yy, x + w / 2 + 12, yy, '#5c86b8', 4);
        }
        break;
      }
      case 112: { // ISFJ 守护圣域：青白双层大光环 + 12 片羽翼放射展开 + 中心暖金大十字
        const cy = y - 88;
        pixelCircleDots(g, x, cy, rr * (0.78 + ap * 0.2), '#57bcc4', 32, 4, 1, 0);
        pixelCircleDots(g, x, cy, rr * (0.62 + ap * 0.15), COLORS.cream, 28, 3, 2, 1);
        for (let q = 0; q < 12; q++) {
          const a = (q / 12) * Math.PI * 2 + st * 0.5;
          drawPetalBlade(g, x + Math.cos(a) * 44, cy + Math.sin(a) * 44, 38 + ap * 20, 15, a, '#fbf3df', '#e4c670');
        }
        drawSparkleCross(g, x, cy, 34 * fadeW, '#e4c670', COLORS.cream);
        // 外沿上升的青金护符光点
        for (let q = 0; q < 8; q++) {
          const a = (q / 8) * Math.PI * 2 + st;
          drawSparkleCross(g, x + Math.cos(a) * (rr + 4), y - 20 - ((q * 19 + st * 90) % 90), 5, '#57bcc4', COLORS.cream);
        }
        break;
      }
      case 128: { // ESTJ 朱红巨印猛砸落地 + 三层方波框扩散 + 方形土石碎块
        let bottomY = y;
        if (ap > 0.62) bottomY = y - ((ap - 0.62) / 0.38) * 190; // 收尾时巨印重新升起消散
        drawBigSeal(g, x, bottomY, ap < 0.2 ? 2 : 0);
        if (ap < 0.62) {
          for (let q = 0; q < 3; q++) {
            const p2 = clamp(ap / 0.62 - q * 0.14, 0, 1);
            if (p2 <= 0) continue;
            const wS = (rr * 0.9 + p2 * (rr * 2.4)) * fadeW;
            drawGroundRectOutline(g, x, y, wS, wS * 0.26, q % 2 ? '#e4c670' : '#c83228', 3);
          }
        }
        // 方形碎石沿抛物线飞起落下
        for (let q = 0; q < 8; q++) {
          const dir = q % 2 ? 1 : -1;
          const dx = x + dir * (44 + (q >> 1) * 16 + st * 150);
          const dy = y - Math.sin(Math.min(1, st / 0.42) * Math.PI) * (38 + (q % 3) * 18);
          g.fillStyle = COLORS.outline; g.fillRect(Math.round(dx) - 4, Math.round(dy) - 4, 9, 9);
          g.fillStyle = q % 3 === 0 ? '#c83228' : '#9a6a44'; g.fillRect(Math.round(dx) - 3, Math.round(dy) - 3, 6, 6);
        }
        break;
      }
      case 131: { // ESFJ 孔明灯升空烟花：红金双层烟花环 + 金线放射 + 缓降小礼盒彩纸
        const cy = y - 114;
        const R1 = 18 + ap * (rr + 12), R2 = 10 + ap * (rr * 0.85);
        pixelCircleDots(g, x, cy, R1, COLORS.outline, 28, 5, 2, 1);
        pixelCircleDots(g, x, cy, R1, '#d8664f', 28, 3, 2, 1);
        pixelCircleDots(g, x, cy, R2, '#e4c670', 22, 3, 2, 1);
        for (let q = 0; q < 16; q++) {
          const a = (q / 16) * Math.PI * 2;
          pxLine(g, x + Math.cos(a) * (R1 * 0.45), cy + Math.sin(a) * (R1 * 0.45),
            x + Math.cos(a) * R1, cy + Math.sin(a) * R1, '#e4c670', 2);
        }
        // 红蓝金小礼盒缓降（十字丝带清晰可辨）
        const giftCols = ['#d8664f', '#5c86b8', '#e4c670'];
        for (let q = 0; q < 9; q++) {
          const a = q * 0.72 + 0.4;
          const gx = x + Math.cos(a) * (22 + ap * 56) + Math.sin(ap * 9 + q) * 6;
          const gy = cy - 12 + ((q * 13) % 24) + ap * (y - cy + 10);
          g.fillStyle = COLORS.outline; g.fillRect(Math.round(gx) - 5, Math.round(gy) - 5, 11, 11);
          g.fillStyle = giftCols[q % 3]; g.fillRect(Math.round(gx) - 4, Math.round(gy) - 4, 9, 9);
          g.fillStyle = COLORS.cream; g.fillRect(Math.round(gx) - 1, Math.round(gy) - 4, 2, 9);
          g.fillRect(Math.round(gx) - 4, Math.round(gy) - 1, 9, 2);
        }
        break;
      }
      case 119: { // ESFP 舞台星柱：粉金光幕三竖带 + 顶底大五角星灯牌 + 彩色星形纸花洒落
        const w = rr * 1.3 * fadeW, H = 170 * growH;
        g.fillStyle = COLORS.outline; g.fillRect(Math.round(x - w / 2 - 3), Math.round(y - H), Math.round(w + 6), Math.round(H));
        // 三竖条硬边光幕（粉 / 金 / 奶油），无渐变
        g.fillStyle = '#e07a9a'; g.fillRect(Math.round(x - w / 2), Math.round(y - H), Math.round(w * 0.36), Math.round(H));
        g.fillStyle = '#fbf3df'; g.fillRect(Math.round(x - w * 0.14), Math.round(y - H), Math.round(w * 0.28), Math.round(H));
        g.fillStyle = '#e4c670'; g.fillRect(Math.round(x + w * 0.14), Math.round(y - H), Math.round(w * 0.36), Math.round(H));
        // 顶底两颗点亮的五角星灯牌
        pxStar(g, x, y - H - 6, 30, 13, 5, -Math.PI / 2 + st * 1.5, '#e4c670', COLORS.outline);
        pxStar(g, x, y - H - 6, 15, 6, 5, -Math.PI / 2 + st * 1.5, '#fbf3df', null);
        pxStar(g, x, y - 12, 24, 10, 5, -Math.PI / 2 - st, '#e07a9a', COLORS.outline);
        // 洒落的星形纸花
        const sc = ['#e07a9a', '#e4c670', '#6aa8c8', '#fbf3df'];
        for (let q = 0; q < 10; q++) {
          const sx = x + Math.sin(q * 2.3 + st * 3) * (rr * 0.9);
          const sy = y - (((q * 21 + st * 140) % 158)) - 4;
          pxStar(g, sx, sy, 8, 3.5, 5, st * 6 + q, sc[q % 4], COLORS.outline);
        }
        break;
      }
      default: {
        drawCrystalPillar(g, x, y, rr * fadeW, 170 * growH, fx.main, fx.hi, COLORS.cream);
        break;
      }
    }
    g.restore();
  }

  // 地面透视矩形线框（像素直线拼接，用于印章方波框与测量框）。
  function drawGroundRectOutline(g, x, y, hx, hy, color, th) {
    // 平贴地面表层：纵深压扁到 6px 内，底边落在地面金边上沿，绝不伸进下方棕色土层。
    const hh = Math.max(2, Math.min(6, Math.abs(hy)));
    const topY = Math.round(y - hh), botY = Math.round(y + 1);
    const pts = [[x - hx, topY], [x + hx, topY], [x + hx, botY], [x - hx, botY]];
    for (let q = 0; q < 4; q++) {
      const a = pts[q], b = pts[(q + 1) % 4];
      pxLine(g, a[0], a[1], b[0], b[1], color, th || 2);
    }
  }

  // 三面分色棱晶/几何光柱（左暗面 / 中亮面 / 右侧面 + 中央奶白芯缝），高度严格为 H（≤170）。
  function drawCrystalPillar(g, x, y, w, H, colMain, colHi, colCore) {
    const W = Math.max(6, Math.round(w)), h = Math.max(4, Math.round(H));
    if (w < 2) return;
    const x0 = Math.round(x - W / 2), yTop = Math.round(y - h), hh = Math.round(h);
    g.fillStyle = COLORS.outline;
    g.fillRect(x0 - 2, yTop - 2, W + 4, hh + 2);
    // 左侧面（略暗，用 main）
    g.fillStyle = colMain;
    g.fillRect(x0, yTop, Math.round(W * 0.34), hh);
    // 中主面（hi）
    g.fillStyle = colHi;
    g.fillRect(x0 + Math.round(W * 0.34), yTop, Math.round(W * 0.36), hh);
    // 右侧暗棱（main）
    g.fillStyle = colMain;
    g.fillRect(x0 + Math.round(W * 0.7), yTop, Math.round(W * 0.3), hh);
    // 亮芯缝
    g.fillStyle = colCore;
    g.fillRect(Math.round(x - 2), yTop + 2, 4, Math.max(2, hh - 4));
    // 柱顶斜切面收口
    pxPoly(g, [[x0, yTop], [x0 + Math.round(W * 0.5), yTop - Math.max(4, Math.round(W * 0.18))], [x0 + W, yTop]], colCore);
  }

  // ESTJ 朱红大印章（bottomY = 印章底面屏幕 y）：木柄 + 朱红方身 + 金箍 + 印面白文刻字。
  function drawBigSeal(g, x, bottomY, jitter) {
    const ox = jitter ? Math.round(Math.sin(bottomY) * jitter) : 0;
    const cx = Math.round(x + ox), by = Math.round(bottomY);
    const S = 76; // 印身宽
    const x0 = cx - S / 2;
    // 木柄头（上）与柄柱
    pxShape(g, [[cx - 14, by - 118], [cx + 14, by - 118], [cx + 18, by - 104], [cx - 18, by - 104]], '#5d3822', COLORS.outline);
    pxShape(g, [[cx - 10, by - 104], [cx + 10, by - 104], [cx + 12, by - 78], [cx - 12, by - 78]], '#7a4b32', COLORS.outline);
    // 金箍横梁
    g.fillStyle = COLORS.outline; g.fillRect(cx - 34, by - 80, 68, 9);
    g.fillStyle = '#e4c670'; g.fillRect(cx - 32, by - 78, 64, 5);
    // 朱红大印身
    g.fillStyle = COLORS.outline; g.fillRect(Math.round(x0) - 3, by - 72, S + 6, 76);
    g.fillStyle = '#c83228'; g.fillRect(Math.round(x0), by - 70, S, 72);
    g.fillStyle = '#e86a4f'; g.fillRect(Math.round(x0) + 4, by - 66, 12, 64); // 左侧受光亮面
    g.fillStyle = '#8f1f1a'; g.fillRect(Math.round(x0) + S - 12, by - 70, 12, 72); // 右侧深暗面
    // 印面白文回字刻纹（底部印面与正面铭牌）
    g.fillStyle = '#fbf3df';
    g.fillRect(cx - 20, by - 50, 40, 4);
    g.fillRect(cx - 20, by - 22, 40, 4);
    g.fillRect(cx - 20, by - 50, 4, 32);
    g.fillRect(cx + 16, by - 50, 4, 32);
    g.fillRect(cx - 8, by - 38, 16, 4);
    g.fillRect(cx - 8, by - 38, 4, 14);
    g.fillRect(cx - 8, by - 28, 16, 4);
  }

  // ESFJ 升空孔明灯（cy = 灯身中心屏幕 y）：红金暖纸罩 + 灯底暖白火光。
  function drawSkyLantern(g, x, cy, wp) {
    const s = 0.75 + wp * 0.3;
    g.save();
    g.translate(Math.round(x), Math.round(cy));
    g.scale(s, s);
    pxShape(g, [[-14, -16], [14, -16], [18, 14], [-18, 14]], '#d8664f', COLORS.outline);
    pxPoly(g, [[-10, -12], [10, -12], [13, 10], [-13, 10]], '#f0a048');
    g.fillStyle = '#e4c670'; g.fillRect(-14, -15, 28, 3); g.fillRect(-17, 11, 34, 3);
    pixelEllipse(g, 0, 13, 11, 5, COLORS.cream);
    g.fillStyle = '#e86a2c'; g.fillRect(-3, 10, 6, 4);
    g.restore();
  }

  // ================= 十二星座普攻 / 技能 / 奥义与七宗罪援助 视觉模块 =================
  // 统一约束：硬边平涂色块 + 1~2px 深色描边，零渐变、零发光模糊、零无关符号；近战刀光纤细克制，
  // 远程弹体 / 爆裂环 / 法阵 / 奥义饱满华丽且每个元素都紧扣对应星座或宗罪题材。

  function rectPx(g, x, y, w, h, col) {
    g.fillStyle = col;
    g.fillRect(Math.round(x), Math.round(y), Math.max(1, Math.round(w)), Math.max(1, Math.round(h)));
  }

  function boxPx(g, x, y, w, h, col, rim) {
    const rc = rim || COLORS.outline;
    rectPx(g, x - 2, y - 2, w + 4, h + 4, rc);
    rectPx(g, x, y, w, h, col);
  }

  // 精确扫描线圆环（纯像素硬边，不依赖抗锯齿 stroke）
  function pxRing(g, cx, cy, r, col, th) {
    const ro = Math.round(r);
    const t = Math.max(1, Math.round(th || 2));
    const ri = Math.max(0, ro - t);
    if (ro <= 0) return;
    cx = Math.round(cx); cy = Math.round(cy);
    g.fillStyle = col;
    for (let y = -ro; y <= ro; y++) {
      const yo = ro * ro - y * y;
      if (yo < 0) continue;
      const xo = Math.floor(Math.sqrt(yo));
      const yi = ri * ri - y * y;
      const xi = (y === -ro || y === ro) ? 0 : (yi > 0 ? Math.floor(Math.sqrt(yi)) : -1);
      if (xi < 0) {
        g.fillRect(cx - xo, cy + y, xo * 2 + 1, 1);
      } else {
        g.fillRect(cx - xo, cy + y, Math.max(1, xo - xi), 1);
        g.fillRect(cx + xi + 1, cy + y, Math.max(1, xo - xi), 1);
      }
    }
  }

  function pxEllipseRing(g, cx, cy, rx, ry, col, th) {
    const rxo = Math.max(1, Math.round(rx)), ryo = Math.max(1, Math.round(ry));
    const t = Math.max(1, Math.round(th || 2));
    const rxi = Math.max(0, rxo - t), ryi = Math.max(0, ryo - t);
    cx = Math.round(cx); cy = Math.round(cy);
    g.fillStyle = col;
    for (let y = -ryo; y <= ryo; y++) {
      const yo = 1 - (y * y) / (ryo * ryo);
      const xo = Math.floor(rxo * Math.sqrt(Math.max(0, yo)));
      const xi = ryi <= 0 ? -1 : Math.floor(rxi * Math.sqrt(Math.max(0, 1 - (y * y) / (ryi * ryi))));
      if (xi < 0 || Math.abs(y) >= ryi) {
        g.fillRect(cx - xo, cy + y, xo * 2 + 1, 1);
      } else {
        g.fillRect(cx - xo, cy + y, Math.max(1, xo - xi), 1);
        g.fillRect(cx + xi + 1, cy + y, Math.max(1, xo - xi), 1);
      }
    }
  }

  // 折线像素飘带：外描边 + 主色带宽 + 亮芯细线，用于刀光与能量流
  function pxRibbon(g, pts, w, col, coreCol) {
    for (let i = 0; i < pts.length - 1; i++) {
      pxLine(g, pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], COLORS.outline, w + 4);
    }
    for (let i = 0; i < pts.length - 1; i++) {
      pxLine(g, pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], col, w);
    }
    if (coreCol && w >= 5) {
      for (let i = 0; i < pts.length - 1; i++) {
        pxLine(g, pts[i][0], pts[i][1] - 1, pts[i + 1][0], pts[i + 1][1] - 1, coreCol, 2);
      }
    }
  }

  function drawEnergyOrb(g, x, y, r, colMain, colHi, colCore) {
    x = Math.round(x); y = Math.round(y);
    pixelDisc(g, x, y, r + 2, COLORS.outline);
    pixelDisc(g, x, y, r, colMain);
    pixelDisc(g, x - Math.round(r * 0.2), y - Math.round(r * 0.22), Math.max(2, Math.round(r * 0.58)), colHi);
    const cs = Math.max(2, Math.round(r * 0.22));
    rectPx(g, x - Math.round(r * 0.36), y - Math.round(r * 0.38), cs, cs, colCore || COLORS.cream);
  }

  // 像素小爱心（严格点阵，尖角爱心）
  function drawPixelHeart(g, cx, cy, s, col, rim) {
    const u = Math.max(1, Math.round(s));
    cx = Math.round(cx); cy = Math.round(cy);
    const rows = [
      [-2, -1], [1, 2],
      [-3, 3],
      [-3, 3],
      [-2, 2],
      [-1, 1],
      [0, 0],
    ];
    if (rim) {
      for (let r = -1; r <= 7; r++) {
        for (let c = -4; c <= 4; c++) {
          let fillHere = false;
          for (let rr = 0; rr < rows.length; rr++) if (r === rr && c >= rows[rr][0] && c <= rows[rr][1]) fillHere = true;
          if (fillHere) continue;
          for (const [ox, oy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
            const nr = r + oy, nc = c + ox;
            for (let pr = 0; pr < rows.length; pr++) if (nr === pr && nc >= rows[pr][0] && nc <= rows[pr][1]) fillHere = true;
          }
          if (fillHere) rectPx(g, cx + c * u, cy + r * u, u, u, rim);
        }
      }
    }
    for (let r = 0; r < rows.length; r++) {
      for (let c = rows[r][0]; c <= rows[r][1]; c++) rectPx(g, cx + c * u, cy + r * u, u, u, col);
    }
    rectPx(g, cx - 2 * u, cy - 2 * u, u, u, '#ffd9e8');
  }

  // 像素小天平图案（天秤专属：横梁、立柱、左右吊盘）
  function drawScalesMotif(g, cx, cy, w, colBeam, colPan) {
    cx = Math.round(cx); cy = Math.round(cy);
    const hw = Math.round(w * 0.5);
    pxLine(g, cx, cy - Math.round(w * 0.22), cx, cy + Math.round(w * 0.3), COLORS.outline, 6);
    pxLine(g, cx, cy - Math.round(w * 0.22), cx, cy + Math.round(w * 0.3), colBeam, 3);
    pxLine(g, cx - hw, cy - 4, cx + hw, cy - 4, COLORS.outline, 6);
    pxLine(g, cx - hw, cy - 4, cx + hw, cy - 4, colBeam, 3);
    rectPx(g, cx - 3, cy - Math.round(w * 0.3) - 4, 6, 6, colPan);
    for (const side of [-1, 1]) {
      const px0 = cx + side * hw;
      pxLine(g, px0, cy - 2, px0 - 7, cy + Math.round(w * 0.2), colBeam, 2);
      pxLine(g, px0, cy - 2, px0 + 7, cy + Math.round(w * 0.2), colBeam, 2);
      pxShape(g, [[px0 - 12, cy + Math.round(w * 0.2)], [px0 + 12, cy + Math.round(w * 0.2)], [px0 + 7, cy + Math.round(w * 0.2) + 7], [px0 - 7, cy + Math.round(w * 0.2) + 7]], colPan, COLORS.outline);
    }
    pxShape(g, [[cx - 10, cy + Math.round(w * 0.3)], [cx + 10, cy + Math.round(w * 0.3)], [cx + 6, cy + Math.round(w * 0.3) - 4], [cx - 6, cy + Math.round(w * 0.3) - 4]], colBeam, COLORS.outline);
  }

  // 灵鱼像素造型（局部坐标朝 +X，自带尾鳍摆动、鱼眼、背鳍、腹鳍与高光）
  function drawSpiritFish(g, r, bodyCol, bellyCol, finCol, phase, starry) {
    const tailWag = Math.sin(phase) * r * 0.24;
    // 尾鳍双叉
    pxShape(g, [
      [-r * 0.62, -r * 0.12],
      [-r * 1.28, -r * 0.52 + tailWag],
      [-r * 1.08, tailWag],
      [-r * 1.28, r * 0.52 + tailWag],
      [-r * 0.62, r * 0.14],
    ], finCol, COLORS.outline);
    // 背鳍
    pxShape(g, [[-r * 0.38, -r * 0.48], [-r * 0.08, -r * 0.92], [r * 0.26, -r * 0.5]], finCol, COLORS.outline);
    // 鱼身（流线多边形）
    pxShape(g, [
      [r * 1.12, 0],
      [r * 0.72, -r * 0.46],
      [r * 0.05, -r * 0.6],
      [-r * 0.56, -r * 0.34],
      [-r * 0.72, 0],
      [-r * 0.56, r * 0.34],
      [r * 0.05, r * 0.52],
      [r * 0.72, r * 0.4],
    ], bodyCol, COLORS.outline);
    // 腹部浅色带
    pxPoly(g, [[-r * 0.44, r * 0.16], [r * 0.62, r * 0.14], [r * 0.42, r * 0.34], [-r * 0.32, r * 0.3]], bellyCol);
    // 侧鳍
    pxShape(g, [[r * 0.05, r * 0.06], [-r * 0.22, r * 0.36], [-r * 0.34, r * 0.08]], finCol, COLORS.outline);
    // 鱼眼
    rectPx(g, r * 0.6 - 2, -r * 0.18 - 2, 5, 5, COLORS.outline);
    rectPx(g, r * 0.6 - 1, -r * 0.18 - 2, 2, 2, COLORS.cream);
    if (starry) {
      for (let k = 0; k < 4; k++) {
        rectPx(g, -r * 0.32 + k * r * 0.22, -r * 0.26 + (k % 2) * 3, 3, 3, COLORS.cream);
      }
    }
  }

  // 像素箭矢（局部坐标朝 +X）
  function drawArrowPixel(g, len, shaftCol, headCol, fletchCol) {
    const half = len * 0.5;
    boxPx(g, -half, -2, Math.round(len * 0.78), 4, shaftCol);
    // 尾羽
    pxShape(g, [[-half + 2, -2], [-half - 8, -10], [-half + 10, -2]], fletchCol, COLORS.outline);
    pxShape(g, [[-half + 2, 2], [-half - 8, 10], [-half + 10, 2]], fletchCol, COLORS.outline);
    // 箭头
    pxShape(g, [[half + 8, 0], [half - 10, -8], [half - 5, 0], [half - 10, 8]], headCol, COLORS.outline);
    rectPx(g, half - 4, -2, 6, 3, COLORS.cream);
  }

  // 火焰弹局部造型（朝 +X 前进的烈焰拖尾锤/弹）
  function drawFlameBolt(g, r, colMain, colHi, spin) {
    // 后部三条火舌
    const flick = Math.sin(spin) * r * 0.14;
    pxShape(g, [[-r * 0.2, -r * 0.72], [-r * 2.1, -r * 0.55 + flick], [-r * 1.4, -r * 0.15], [-r * 2.4, flick], [-r * 1.4, r * 0.2], [-r * 2.1, r * 0.55 - flick], [-r * 0.2, r * 0.72]], colMain, COLORS.outline);
    pxShape(g, [[0, -r * 0.4], [-r * 1.55, flick], [0, r * 0.4]], colHi, null);
    // 核心弹体
    drawEnergyOrb(g, r * 0.1, 0, r * 0.86, colMain, colHi, COLORS.cream);
  }

  // 世界坐标系下的十二星座微记号（画在刀光尖端或发射口，尺寸 ~10px，绝不喧宾夺主）
  function drawZodiacMiniMotif(g, zIdx, x, y, fx, now) {
    x = Math.round(x); y = Math.round(y);
    switch (zIdx) {
      case 0: // 白羊双角
        pxShape(g, [[x - 5, y + 3], [x - 6, y - 5], [x - 1, y - 2]], fx.hi, COLORS.outline);
        pxShape(g, [[x + 5, y + 3], [x + 6, y - 5], [x + 1, y - 2]], fx.hi, COLORS.outline);
        rectPx(g, x - 2, y - 1, 4, 5, fx.main);
        break;
      case 1: // 金牛金角圈
        pxRing(g, x, y + 1, 5, fx.main, 2);
        pxLine(g, x - 5, y - 1, x - 3, y - 7, COLORS.outline, 4);
        pxLine(g, x - 5, y - 1, x - 3, y - 7, fx.hi, 2);
        pxLine(g, x + 5, y - 1, x + 3, y - 7, COLORS.outline, 4);
        pxLine(g, x + 5, y - 1, x + 3, y - 7, fx.hi, 2);
        break;
      case 2: // 双子双星
        pxStar(g, x - 4, y - 2, 6, 2.5, 4, now / 300, fx.hi, COLORS.outline);
        pxStar(g, x + 4, y + 2, 5, 2, 4, -now / 300, '#6de0e6', COLORS.outline);
        break;
      case 3: // 巨蟹小水泡
        drawBubblePixel(g, x, y, 6, fx.hi);
        break;
      case 4: // 狮子日冕小星
        pxStar(g, x, y, 8, 3.5, 8, now / 250, fx.main, COLORS.outline);
        rectPx(g, x - 2, y - 2, 4, 4, COLORS.cream);
        break;
      case 5: // 处女麦穗叶
        pxLine(g, x - 4, y + 6, x + 4, y - 6, fx.hi, 2);
        pxShape(g, [[x - 2, y + 2], [x - 7, y - 2], [x - 2, y - 1]], fx.main, COLORS.outline);
        pxShape(g, [[x + 1, y - 2], [x + 6, y - 6], [x + 2, y - 4]], fx.main, COLORS.outline);
        break;
      case 6: // 天秤刻度横杆
        pxLine(g, x - 7, y - 3, x + 7, y - 3, fx.hi, 3);
        pxLine(g, x, y - 3, x, y + 5, fx.main, 3);
        rectPx(g, x - 5, y + 3, 3, 3, fx.main);
        rectPx(g, x + 3, y + 3, 3, 3, fx.main);
        break;
      case 7: // 天蝎毒钩刺
        pxShape(g, [[x - 5, y + 5], [x - 4, y - 4], [x + 3, y - 7], [x + 6, y - 2], [x + 1, y - 2]], fx.main, COLORS.outline);
        rectPx(g, x + 3, y - 4, 3, 3, fx.hi);
        break;
      case 8: // 射手星箭头
        pxShape(g, [[x + 7, y], [x - 2, y - 6], [x, y], [x - 2, y + 6]], fx.hi, COLORS.outline);
        pxLine(g, x - 6, y, x + 2, y, fx.main, 3);
        break;
      case 9: // 摩羯小三叉
        pxLine(g, x, y + 6, x, y - 5, fx.hi, 3);
        pxLine(g, x - 5, y - 2, x + 5, y - 2, fx.hi, 2);
        pxLine(g, x - 5, y + 1, x - 5, y - 5, fx.hi, 2);
        pxLine(g, x + 5, y + 1, x + 5, y - 5, fx.hi, 2);
        break;
      case 10: // 水瓶小水滴
        pxShape(g, [[x, y - 7], [x + 5, y + 1], [x + 3, y + 5], [x - 3, y + 5], [x - 5, y + 1]], fx.main, COLORS.outline);
        rectPx(g, x - 2, y, 2, 3, fx.hi);
        break;
      default: // 双鱼双鱼尾
        pxStar(g, x, y, 7, 3, 4, Math.PI / 4 + now / 350, fx.main, COLORS.outline);
        rectPx(g, x - 1, y - 1, 3, 3, fx.hi);
        break;
    }
  }

  // 十二星座 J 普攻：纯近战画纤细精简刀光/爪鞭/重击楔，远程只画手心紧凑发射星环。
  function drawZodiacNormalAttackVfx(g, type, px, feetY, facing, actionT, awakened, wrist, now, s, kind) {
    const zIdx = Math.max(0, Math.min(11, type - 16));
    const t = actionT;
    const fx0 = TYPE_FX[type] || TYPE_FX[16];
    const fx = awakened ? { main: '#e8a838', hi: '#fff2c2', glow: '#fff2c2', trail: '#e4c670' } : fx0;

    if (s.reach <= 0) {
      // 纯远程发射段：紧凑手心星环 + 短促放射细芒 + 一枚星座小印记
      if (t < s.a0 - 0.03 || t > s.a1 + 0.05) return;
      const fade = t <= s.a1 ? 1 : clamp(1 - (t - s.a1) / 0.05, 0, 1);
      const span = Math.max(0.03, s.a1 - s.a0);
      const grow = clamp((t - s.a0 + 0.02) / Math.min(0.05, span * 0.6), 0.25, 1);
      const mx = s.pose === 8 ? px + facing * 10 : wrist.wx;
      const my = s.pose === 8 ? feetY - 104 : wrist.wy;
      g.save();
      g.globalAlpha = fade;
      pxRing(g, mx, my, 8 + Math.round(5 * grow), COLORS.outline, 5);
      pxRing(g, mx, my, 8 + Math.round(5 * grow), fx.main, 2);
      for (let q = 0; q < 6; q++) {
        const a = q * (Math.PI / 3) + t * 8;
        const r0 = 14 + Math.round(grow * 3);
        const r1 = r0 + 6;
        pxLine(g, mx + Math.cos(a) * r0, my + Math.sin(a) * r0, mx + Math.cos(a) * r1, my + Math.sin(a) * r1, q % 2 ? fx.hi : fx.main, 2);
      }
      drawZodiacMiniMotif(g, zIdx, mx, my, fx, now);
      g.restore();
      return;
    }

    if (t < s.a0 - 0.02 || t > s.a1 + 0.06) return;
    const fade = t <= s.a1 ? 1 : clamp(1 - (t - s.a1) / 0.06, 0, 1);
    const span = Math.max(0.03, s.a1 - s.a0);
    const grow = clamp((t - s.a0 + 0.015) / Math.min(0.042, span * 0.55), 0.18, 1);
    const u = clamp((t - s.a0) / span, 0, 1);
    const maxX = Math.round(s.reach - 4); // 严格不越过判定前沿
    const cyB = -Math.round((s.yOff + s.yTop) * 0.5);

    g.save();
    g.globalAlpha = fade;
    g.translate(Math.round(px), Math.round(feetY));
    g.scale(facing, 1);

    if (kind >= 10) {
      const core = awakened ? '#fff2c2' : COLORS.cream;
      drawNewKindJvfx(g, kind, maxX, cyB, u, grow, fx, core, now);
      g.restore();
      return;
    }
    if (kind === 1) {
      // 钝器重锤/重拳/弓弦拍：两道紧凑前倾冲击折锋 + 接触点硬边菱星，零大面积弧
      const l = maxX * (0.8 + 0.2 * grow);
      for (let q = 0; q < 2; q++) {
        const cxq = Math.round(l - q * 22);
        const hh = 18 - q * 3;
        const back = cxq - 20;
        pxLine(g, back, cyB - hh, cxq, cyB, COLORS.outline, 7);
        pxLine(g, cxq, cyB, back, cyB + hh, COLORS.outline, 7);
        pxLine(g, back, cyB - hh, cxq, cyB, q === 0 ? fx.hi : fx.main, 3);
        pxLine(g, cxq, cyB, back, cyB + hh, q === 0 ? fx.hi : fx.main, 3);
      }
      pxStar(g, Math.round(l - 8), cyB, 13 * grow + 4, 5 * grow + 2, 4, 0, fx.hi, COLORS.outline);
    } else if (kind === 2) {
      // 藤鞭/蝎尾/丝带/长袖/拳套连打：min(s.count,3) 道极窄平行细鞭弧（宽 5~6px），逐道推进
      const segs = Math.max(1, Math.min(3, Math.round(s.count || 1)));
      for (let m = 0; m < segs; m++) {
        const su = clamp((u - m * 0.14) / 0.62, 0, 1);
        if (su <= 0) continue;
        const off = (m - (segs - 1) * 0.5) * 12;
        const tip = Math.round(28 + (maxX - 28) * grow * (0.86 + 0.14 * su));
        const pts = [
          [26, cyB + off + 12],
          [Math.round(tip * 0.5), cyB + off - 7],
          [Math.round(tip * 0.8), cyB + off - 9],
          [tip, cyB + off + 2],
        ];
        pxRibbon(g, pts, m === segs - 1 ? 6 : 4, m % 2 === 0 ? fx.main : fx.hi, m === segs - 1 ? COLORS.cream : null);
      }
      drawZodiacMiniMotif(g, zIdx, Math.round(maxX - 4), cyB - 12, fx, now);
    } else if (kind === 8) {
      // 普攻冲击波段：纤细新月波锋贴地推出，高度 ≤30px
      const tip = Math.round(24 + (maxX - 24) * grow);
      const pts = [
        [34, cyB + 18],
        [Math.round(tip * 0.58), cyB - 12],
        [tip, cyB],
        [Math.round(tip * 0.58), cyB + 10],
      ];
      pxRibbon(g, [[30, cyB - 2], [Math.round(tip * 0.45), cyB - 15], [tip, cyB - 2]], 7, fx.main, fx.hi);
      pxRibbon(g, [[30, cyB + 12], [Math.round(tip * 0.55), cyB + 16], [tip - 6, cyB + 4]], 5, fx.hi, null);
      drawZodiacMiniMotif(g, zIdx, tip - 8, cyB - 18, fx, now);
    } else {
      // 利刃细斩：一条纤细弯月刀光（宽 6~8px），外缘不超出 maxX
      const tip = Math.round(26 + (maxX - 26) * grow);
      const swing = Math.sin(u * Math.PI);
      const pts = [
        [30, cyB + 22],
        [Math.round(tip * 0.52), cyB - 18 * swing - 4],
        [tip, cyB - 4],
      ];
      pxRibbon(g, pts, 7, fx.main, fx.hi);
      drawZodiacMiniMotif(g, zIdx, tip - 2, cyB - 14, fx, now);
    }
    g.restore();
  }

  // 十二星座弹体通用绘制（J 与技能共用主题零件，按 behavior/r 决定饱满程度）
  function drawZodiacProjectileBody(g, k, x, y, r, vx, vy, behavior, zIdx, sub, isSkill, fx, now) {
    const age = wasm.get_projectile(k, 12);
    const angle = Math.atan2(-vy, vx || (x > STAGE_CX ? -1 : 1));
    const dir = vx >= 0 ? 1 : -1;
    const spin = age * 10;

    // 抛物弹画地面落点投影椭圆，便于预判
    if (behavior === 2) {
      pixelEllipse(g, x, GROUND_Y + 4, Math.max(8, Math.round(r * 0.85)), 4, '#3a2f3d');
      pxEllipseRing(g, x, GROUND_Y + 4, Math.max(10, Math.round(r * 0.95)), 5, fx.main, 1);
    }

    g.save();
    g.translate(Math.round(x), Math.round(y));

    // 小体积散射弹（r <= 9）：元素小箭/火星/花瓣/小星，利落清晰
    if (r <= 9 && behavior !== 2 && behavior !== 6) {
      if (zIdx === 8) {
        g.rotate(angle);
        drawArrowPixel(g, 26, fx.main, fx.hi, COLORS.cream);
      } else if (zIdx === 5) {
        g.rotate(angle + Math.sin(age * 20) * 0.25);
        pxShape(g, [[12, 0], [-2, -7], [-10, 0], [-2, 7]], fx.main, COLORS.outline);
        pxLine(g, -8, 0, 9, 0, fx.hi, 2);
      } else if (zIdx === 7 || zIdx === 2 || zIdx === 4 || zIdx === 0) {
        g.rotate(angle);
        pxShape(g, [[13, 0], [0, -6], [-11, 0], [0, 6]], zIdx === 7 ? fx.hi : fx.main, COLORS.outline);
        pxLine(g, -12, 0, -22, 0, fx.hi, 2);
      } else {
        g.rotate(angle);
        drawEnergyOrb(g, 0, 0, r, fx.main, fx.hi, COLORS.cream);
        pxLine(g, -r, 0, -r - 12, 0, fx.hi, 3);
      }
      g.restore();
      return;
    }

    // 回旋刃（behavior 4 或 kind 9 的回旋镖，angle 高速自转）
    if (behavior === 1 || (zIdx === 6 && sub === 0 && isSkill)) {
      // 天秤双旋剑气下 special 单独处理在下方，此处处理通用回旋
    }

    // 按星座主题绘制饱满专属弹体
    if (zIdx === 0) {
      // 白羊：烈焰火锤 / 冲槌波
      g.rotate(angle);
      if (isSkill && (sub === 0 || sub === 3)) {
        // 火锤：方头烈焰战锤 + 两侧羊角火冠 + 火焰尾流
        pxShape(g, [[-r * 1.8, -r * 0.55], [-r * 0.5, -r * 0.7], [-r * 0.4, r * 0.7], [-r * 1.8, r * 0.55], [-r * 1.3, 0]], fx.main, COLORS.outline);
        boxPx(g, -Math.round(r * 0.35), -Math.round(r * 0.95), Math.round(r * 1.45), Math.round(r * 1.9), fx.main);
        boxPx(g, -Math.round(r * 0.2), -Math.round(r * 0.72), Math.round(r * 1.1), Math.round(r * 1.44), fx.hi);
        // 战锤双角金尖
        pxShape(g, [[r * 1.1, -r * 0.95], [r * 1.75, -r * 1.2], [r * 1.45, -r * 0.55]], '#f7d978', COLORS.outline);
        pxShape(g, [[r * 1.1, r * 0.95], [r * 1.75, r * 1.2], [r * 1.45, r * 0.55]], '#f7d978', COLORS.outline);
        pxStar(g, Math.round(r * 0.4), 0, r * 0.65, r * 0.28, 4, now / 80, COLORS.cream, fx.main);
      } else if (behavior === 2) {
        // S+U 羊跃碎地：旋转火焰陨石锤
        g.rotate(age * 9);
        pxShape(g, [[0, -r * 1.2], [r * 1.15, -r * 0.35], [r * 0.85, r * 0.95], [-r * 0.85, r * 0.95], [-r * 1.15, -r * 0.35]], '#a43c24', COLORS.outline);
        pxShape(g, [[0, -r * 0.75], [r * 0.65, 0], [0, r * 0.65], [-r * 0.65, 0]], fx.main, COLORS.outline);
        pxShape(g, [[0, -r * 1.9], [r * 0.4, -r * 1.0], [-r * 0.4, -r * 1.0]], fx.hi, COLORS.outline);
      } else {
        drawFlameBolt(g, r, fx.main, fx.hi, age * 24);
      }
    } else if (zIdx === 1) {
      // 金牛：金角厚土波 / 岩刺推进 / 抛物巨岩
      if (behavior === 5 && isSkill && sub === 2) {
        // S+U 推进岩刺波：一排立体岩刺向前推进
        for (let q = 0; q < 3; q++) {
          const lx = -r * 1.2 + q * r * 0.9;
          const hh = r * (1.5 - q * 0.22);
          pxShape(g, [[lx - r * 0.55, r * 0.9], [lx + r * 0.1, r * 0.9 - hh], [lx + r * 0.75, r * 0.9]], '#b98a4a', COLORS.outline);
          pxPoly(g, [[lx + r * 0.1, r * 0.9 - hh], [lx + r * 0.75, r * 0.9], [lx + r * 0.28, r * 0.9]], fx.hi);
        }
      } else if (behavior === 2) {
        // 抛掷巨岩：多棱岩石块翻滚
        g.rotate(age * 5 * dir);
        pxShape(g, [[-r, -r * 0.7], [r * 0.2, -r], [r, -r * 0.2], [r * 0.7, r * 0.85], [-r * 0.6, r * 0.8]], '#8f7c68', COLORS.outline);
        pxPoly(g, [[-r * 0.7, -r * 0.5], [r * 0.15, -r * 0.8], [r * 0.6, -r * 0.2], [-r * 0.2, -r * 0.1]], '#cbb597');
        rectPx(g, -r * 0.25, -r * 0.15, 5, 5, fx.hi);
      } else {
        // 金角冲顶波：一对黄铜巨牛角合抱冲击
        for (const side of [-1, 1]) {
          pxShape(g, [
            [-r * 1.2, side * r * 0.85],
            [r * 0.1, side * r * 1.25],
            [r * 1.25, side * r * 0.28],
            [r * 0.35, side * r * 0.62],
            [-r * 0.7, side * r * 0.48],
          ], '#c8953e', COLORS.outline);
          pxLine(g, -r * 0.9, side * r * 0.7, r * 0.95, side * r * 0.4, fx.hi, 3);
        }
        drawEnergyOrb(g, -r * 0.3, 0, r * 0.56, fx.main, fx.hi, COLORS.cream);
      }
    } else if (zIdx === 2) {
      // 双子：青金双星 / 镜像礼盒 / 审判星束
      if (behavior === 2 && isSkill) {
        // 双子戏法盒：旋转礼盒抛物
        g.rotate(Math.sin(age * 7) * 0.5);
        const cMain = (k % 2 === 0) ? '#38b6c4' : '#f0c44c';
        boxPx(g, -r * 0.8, -r * 0.7, r * 1.6, r * 1.5, cMain);
        rectPx(g, -2, -r * 0.7 - 2, 4, r * 1.5 + 4, '#f7e18b');
        rectPx(g, -r * 0.8 - 2, -2, r * 1.6 + 4, 4, '#f7e18b');
        pxShape(g, [[0, -r * 0.7], [-r * 0.6, -r * 1.3], [-r * 0.05, -r * 0.85]], '#f7e18b', COLORS.outline);
        pxShape(g, [[0, -r * 0.7], [r * 0.6, -r * 1.3], [r * 0.05, -r * 0.85]], '#f7e18b', COLORS.outline);
      } else if (behavior === 5 && r >= 18) {
        // I 双生审判贯穿星束：长条双层星辉光束 + 前端星芒 + 行进星环
        const colA = (k % 2 === 0) ? '#3ec2cf' : '#f0c84e';
        const colB = (k % 2 === 0) ? '#f0c84e' : '#3ec2cf';
        pxLine(g, -r * 4.2, 0, 0, 0, colB, r * 1.5);
        pxLine(g, -r * 4.2, 0, 0, 0, colA, r * 1.05);
        pxLine(g, -r * 3.6, 0, r * 0.8, 0, COLORS.cream, r * 0.4);
        pxStar(g, 0, 0, r * 1.5, r * 0.65, 5, now / 70, colB, COLORS.outline);
        pxStar(g, Math.round(-r * 1.5), 0, r * 0.7, r * 0.3, 5, -now / 60, COLORS.cream, null);
      } else {
        const colA = (k % 2 === 0) ? '#2fb8c8' : '#f2c84b';
        const colB = (k % 2 === 0) ? '#fff0a8' : '#bff6ff';
        pxLine(g, -r * 1.8, 0, 0, 0, colB, Math.max(3, Math.round(r * 0.5)));
        g.rotate(spin);
        pxStar(g, 0, 0, r * 1.15, r * 0.5, 5, 0, colA, COLORS.outline);
        pxStar(g, 0, 0, r * 0.6, r * 0.25, 5, 0, colB, null);
      }
    } else if (zIdx === 3) {
      // 巨蟹：高压水泡 / 巨螯夹浪 / 潮汐巨泡
      if (isSkill && sub === 2) {
        // 巨螯夹浪冲击波：左右双钳弧形咬合波
        for (const side of [-1, 1]) {
          pxShape(g, [
            [-r * 1.1, side * r * 0.3],
            [r * 0.2, side * r * 1.1],
            [r * 1.2, side * r * 0.55],
            [r * 0.45, side * r * 0.28],
            [-r * 0.4, side * r * 0.42],
          ], fx.main, COLORS.outline);
          pxLine(g, -r * 0.6, side * r * 0.5, r * 0.85, side * r * 0.65, fx.hi, 3);
        }
        drawBubblePixel(g, Math.round(-r * 0.2), 0, Math.round(r * 0.42), '#7cc0e8');
      } else {
        // 蟹泡 / 潮汐巨泡：饱满多层海水球泡 + 白色高光 + 卫星小泡
        drawEnergyOrb(g, 0, 0, r, '#2f6fa8', '#69b4e0', '#e8f8ff');
        pxRing(g, 0, 0, r + 4, fx.hi, 2);
        drawBubblePixel(g, Math.round(r * 0.85), Math.round(-r * 0.7), Math.max(3, Math.round(r * 0.28)), '#bce8f7');
        drawBubblePixel(g, Math.round(-r * 0.95), Math.round(r * 0.6), Math.max(2, Math.round(r * 0.22)), '#bce8f7');
        if (isSkill && r >= 20) {
          // 巨型潮汐巨泡内部旋涡纹
          for (let q = 0; q < 4; q++) {
            const a = age * 6 + q * (Math.PI * 0.5);
            rectPx(g, Math.cos(a) * r * 0.45 - 2, Math.sin(a) * r * 0.45 - 2, 4, 4, '#1f4d7a');
          }
        }
      }
    } else if (zIdx === 4) {
      // 狮子：烈阳火球 / 金爪波 / 日冕陨石
      if (isSkill && sub === 2) {
        // 狮王扑击：三道平行金色利爪冲击刃
        for (let q = -1; q <= 1; q++) {
          const oy = q * Math.round(r * 0.55);
          pxRibbon(g, [[-r * 1.5, oy + 10], [-r * 0.2, oy - 6], [r * 1.2, oy - 8]], 5, '#e6981d', '#fff0a6');
        }
      } else if (behavior === 2) {
        // 日冕审判巨型陨石：大日球 + 12 道日冕火舌旋转 + 尾焰
        const rr = r * 0.9;
        g.rotate(age * 4);
        for (let q = 0; q < 10; q++) {
          const a = q * (Math.PI * 2 / 10);
          pxShape(g, [
            [Math.cos(a - 0.16) * rr * 0.9, Math.sin(a - 0.16) * rr * 0.9],
            [Math.cos(a) * rr * 1.55, Math.sin(a) * rr * 1.55],
            [Math.cos(a + 0.16) * rr * 0.9, Math.sin(a + 0.16) * rr * 0.9],
          ], q % 2 ? '#e08b1d' : '#f7c843', COLORS.outline);
        }
        drawEnergyOrb(g, 0, 0, rr, '#e86f1c', '#ffd24a', '#fff7cf');
      } else {
        g.rotate(age * 8);
        pxStar(g, 0, 0, r * 1.55, r * 1.0, 8, 0, fx.main, COLORS.outline);
        drawEnergyOrb(g, 0, 0, r * 0.95, '#e87a1d', fx.hi, '#fffbe0');
      }
    } else if (zIdx === 5) {
      // 处女：麦叶飞刃 / 荆棘花苞
      if (behavior === 2) {
        // 漂浮花种 / 荆棘花苞：绿叶花萼包粉白花瓣
        g.rotate(Math.sin(age * 5) * 0.4);
        pxShape(g, [[-r, 0], [-r * 0.4, -r * 0.9], [r * 0.6, -r * 0.6], [r, 0], [r * 0.6, r * 0.6], [-r * 0.4, r * 0.9]], fx.main, COLORS.outline);
        drawPixelHeart(g, r * 0.15, -r * 0.3, 1, '#f2b8c6', COLORS.outline);
        pxLine(g, r * 0.2, -r * 0.5, r * 0.9, -r * 1.1, '#f7e08c', 2);
      } else {
        g.rotate(angle + Math.sin(age * 18) * 0.22);
        pxShape(g, [[r * 1.6, 0], [0, -r * 0.85], [-r * 1.4, 0], [0, r * 0.85]], fx.main, COLORS.outline);
        pxLine(g, -r * 1.1, 0, r * 1.35, 0, fx.hi, 2);
        pxPoly(g, [[r * 1.4, 0], [0, -r * 0.7], [-r * 0.2, 0]], fx.hi);
      }
    } else if (zIdx === 6) {
      // 天秤：圣剑气 / 双盘衡击 / 裁决剑束
      if (behavior === 5 && r >= 18 && isSkill && sub === 0 && false) {
        // 占位（穿透剑气走下方普通分支）
      }
      if (behavior === 5 && isSkill && sub === 3) {
        pxLine(g, -r * 4.0, 0, 0, 0, '#b4a8ea', r * 1.4);
        pxLine(g, -r * 3.6, 0, 0, 0, '#f5f1ff', r * 0.75);
        pxLine(g, -r * 4.0, -r * 0.6, -r * 3.6, r * 0.6, '#e6c96a', r * 0.2);
        drawScalesMotif(g, 0, -Math.round(r * 0.3), Math.round(r * 1.6), '#f5d878', '#f5f1ff');
      } else {
        // 新月圣剑气：外圈紫银、内芯白亮，剑柄十字金饰
        pxShape(g, [
          [-r * 1.2, -r * 1.25],
          [r * 0.7, -r * 0.95],
          [r * 1.45, 0],
          [r * 0.7, r * 0.95],
          [-r * 1.2, r * 1.25],
          [-r * 0.25, 0],
        ], '#6d62b5', COLORS.outline);
        pxShape(g, [
          [-r * 0.45, -r * 0.9],
          [r * 0.85, -r * 0.65],
          [r * 1.32, 0],
          [r * 0.85, r * 0.65],
          [-r * 0.45, r * 0.9],
          [r * 0.05, 0],
        ], '#f5f1ff', null);
        rectPx(g, -r * 0.65, -r * 0.75, 5, r * 1.5, '#e6c96a');
        rectPx(g, -r * 0.95, -2, r * 0.5, 5, '#e6c96a');
      }
    } else if (zIdx === 7) {
      // 天蝎：极速毒针 / 尾钩刺（酸绿尖端 + 梅紫倒刺尾）
      g.rotate(angle);
      pxLine(g, -r * 3.2, 0, -r * 0.5, 0, '#c8f25e', 2);
      pxLine(g, -r * 2.2, -5, -r * 0.8, -3, '#c05c92', 2);
      pxLine(g, -r * 2.2, 5, -r * 0.8, 3, '#c05c92', 2);
      pxShape(g, [
        [r * 2.2, 0],
        [r * 0.2, -r * 0.32],
        [-r * 1.1, -r * 0.62],
        [-r * 0.7, 0],
        [-r * 1.1, r * 0.62],
        [r * 0.2, r * 0.32],
      ], '#8a2f62', COLORS.outline);
      pxShape(g, [[r * 2.2, 0], [r * 0.5, -r * 0.18], [r * 0.5, r * 0.18]], '#c8f25e', null);
    } else if (zIdx === 8) {
      // 射手：贯日星矢 / 流星箭 / 爆裂火箭
      if (behavior === 2) {
        // 爆裂火箭：粗箭杆 + 炽烈火焰箭头 + 火星烟尾
        pxLine(g, -r * 3.0, 0, -r * 0.5, 0, '#6e8c84', 5);
        pxLine(g, -r * 2.8, 0, -r * 0.5, 0, '#d2f0e4', 2);
        drawArrowPixel(g, r * 2.8, '#2c8f7c', '#e8732b', '#f7d978');
        pxShape(g, [[r * 1.55, 0], [r * 0.4, -r * 0.85], [-r * 0.2, 0], [r * 0.4, r * 0.85]], '#ff9c32', COLORS.outline);
        drawEnergyOrb(g, r * 0.5, 0, r * 0.45, '#ffb83e', '#fff0a8', '#ffffff');
      } else {
        // 贯日星矢 / 平行穿透星矢：松石箭杆、金色箭羽、星辉风环
        const len = isSkill ? r * 3.4 : r * 3.0;
        g.rotate(angle);
        drawArrowPixel(g, len, '#2c8f7c', '#ffd76e', COLORS.cream);
        for (let q = 1; q <= 3; q++) {
          const rx = -q * r * 1.05;
          pxRing(g, Math.round(rx), 0, Math.max(3, Math.round(r * (0.85 - q * 0.16))), q % 2 ? '#7ad0b8' : fx.hi, 2);
        }
        if (isSkill) pxStar(g, Math.round(r * 1.4), 0, r * 0.7, r * 0.3, 4, now / 60, '#fff3b8', COLORS.outline);
      }
    } else if (zIdx === 9) {
      // 摩羯：深海三叉巨浪 / 下坠三叉戟
      if (isSkill && sub === 2) {
        // 下坠三叉戟：三叉戟尖朝行进方向，带深海尾流
        g.rotate(angle - Math.PI / 2);
        const len = r * 3.2;
        pxLine(g, 0, -len * 0.45, 0, len * 0.45, COLORS.outline, 7);
        pxLine(g, 0, -len * 0.45, 0, len * 0.45, '#6ba8a6', 4);
        for (const ox of [-r * 0.65, 0, r * 0.65]) {
          const th = ox === 0 ? r * 1.2 : r * 0.92;
          pxLine(g, ox, -len * 0.35, ox, -len * 0.35 - th, COLORS.outline, 6);
          pxLine(g, ox, -len * 0.35, ox, -len * 0.35 - th, fx.hi, 3);
        }
        pxLine(g, -r * 0.7, -len * 0.35, r * 0.7, -len * 0.35, fx.hi, 4);
        drawEnergyOrb(g, 0, len * 0.5, r * 0.35, fx.main, fx.hi, COLORS.cream);
      } else {
        // 海礁三叉巨浪：翻卷深蓝浪头 + 白沫浪爪 + 浪尖三叉影
        pxShape(g, [
          [-r * 1.6, r * 0.9], [r * 1.1, r * 0.9], [r * 1.4, r * 0.2],
          [r * 0.9, -r * 0.85], [r * 0.1, -r * 1.15], [-r * 0.5, -r * 0.7],
          [-r * 0.2, -r * 0.1], [-r * 1.6, 0],
        ], '#2c5a72', COLORS.outline);
        pxShape(g, [
          [-r * 0.9, r * 0.75], [r * 0.85, r * 0.75], [r * 1.05, r * 0.1],
          [r * 0.55, -r * 0.6], [r * 0.05, -r * 0.8], [-r * 0.2, -r * 0.25],
        ], '#4f92ad', null);
        // 浪头泡沫
        for (let q = 0; q < 4; q++) {
          drawEnergyOrb(g, r * (0.25 + q * 0.26), -r * (0.72 - q * 0.12), r * 0.24, '#dff8f2', '#ffffff', '#ffffff');
        }
      }
    } else if (zIdx === 10) {
      // 水瓶：星河水瓶 / 冰潮冻浪
      if (behavior === 2 && isSkill) {
        // 星河水瓶抛弹：蓝陶双耳水瓶抛物旋转，瓶口洒星水
        g.rotate(Math.sin(age * 6) * 0.5);
        pxShape(g, [
          [0, -r * 1.15], [r * 0.42, -r * 1.15], [r * 0.38, -r * 0.62],
          [r * 0.92, -r * 0.1], [r * 0.78, r * 0.85], [-r * 0.78, r * 0.85],
          [-r * 0.92, -r * 0.1], [-r * 0.38, -r * 0.62], [-r * 0.42, -r * 1.15],
        ], '#3a9ede', COLORS.outline);
        pxLine(g, -r * 0.5, -r * 0.8, -r * 0.95, r * 0.05, '#7fd8ff', 3);
        pxLine(g, r * 0.5, -r * 0.8, r * 0.95, r * 0.05, '#7fd8ff', 3);
        pxStar(g, 0, 0, r * 0.38, r * 0.16, 4, 0, '#e8fbff', null);
        pxLine(g, 0, -r * 1.2, r * 1.4, -r * 1.6, '#8ce6ff', 4);
      } else if (behavior === 0 && r >= 20) {
        // S+U 冰潮涌动冻浪：冰晶狼牙浪头
        pxShape(g, [
          [-r * 1.5, r * 0.9], [r * 1.25, r * 0.9], [r * 1.4, r * 0.1],
          [r * 0.95, -r * 0.95], [r * 0.3, -r * 1.2], [-r * 0.2, -r * 0.7],
          [-r * 1.5, -r * 0.2],
        ], '#2b96d6', COLORS.outline);
        for (let q = 0; q < 3; q++) {
          const bx = -r * 0.1 + q * r * 0.42;
          const bh = r * (0.95 - q * 0.2);
          pxShape(g, [[bx - 6, r * 0.2 - bh * 0.4], [bx + 4, -bh * 1.25], [bx + 10, r * 0.2 - bh * 0.4]], '#d2f7ff', COLORS.outline);
        }
      } else {
        drawEnergyOrb(g, 0, 0, r, fx.main, fx.hi, COLORS.cream);
        pxRing(g, 0, 0, r + 3, fx.hi, 2);
      }
    } else {
      // 双鱼：灵鱼（小 / 大）与梦泡（behavior 6 慢速泡）
      if (behavior === 6 && r >= 24) {
        // 泡沫梦境大梦泡：粉青双色外层 + 内部旋转双星与气泡
        pxRing(g, 0, 0, r + 3, COLORS.outline, 4);
        pxRing(g, 0, 0, r, '#f29ac4', 3);
        pxRing(g, 0, 0, r - 5, '#9ef2e8', 3);
        pixelDisc(g, 0, 0, r - 8, '#fbeaf4');
        pxStar(g, Math.round(Math.cos(age * 4) * r * 0.32), Math.round(Math.sin(age * 4) * r * 0.32), r * 0.32, r * 0.14, 4, age, '#d56a9e', COLORS.outline);
        drawBubblePixel(g, Math.round(-r * 0.36), Math.round(-r * 0.3), Math.max(3, Math.round(r * 0.2)), '#b5f4ec');
        rectPx(g, -r * 0.55, -r * 0.62, 4, 4, '#ffffff');
      } else {
        const colBody = (k % 2 === 0) ? '#d56a9e' : '#3ec6bd';
        const colFin = (k % 2 === 0) ? '#f5b3d2' : '#b5f4ec';
        const big = isSkill && sub === 3;
        g.rotate(angle);
        drawSpiritFish(g, r * (big ? 1.15 : 1.0), colBody, colFin, colFin, age * 16, big);
        // 身后气泡尾流
        for (let q = 1; q <= 3; q++) {
          drawBubblePixel(g, Math.round(-r * (1.5 + q * 0.55)), Math.round(Math.sin(age * 12 + q) * 5), Math.max(2, Math.round(r * (0.22 - q * 0.04))), colFin);
        }
      }
    }

    g.restore();
  }

  // 星座爆裂环（behavior === 3）：按主题发散双层冲击环 + 主题飞散碎片，华丽饱满但零光晕。
  function drawZodiacBurstVfx(g, x, y, r, prog, zIdx, fx, isSkill) {
    const p = clamp(prog, 0, 1);
    const ease = 1 - (1 - p) * (1 - p);
    const rad = r * (0.25 + 0.95 * ease);
    const alpha = p > 0.65 ? clamp(1 - (p - 0.65) / 0.35, 0, 1) : 1;
    x = Math.round(x); y = Math.round(y);
    g.save();
    g.globalAlpha = alpha;

    // 外层深描边冲击环 + 主色内环
    pxRing(g, x, y, rad + 3, COLORS.outline, 5);
    pxRing(g, x, y, rad, fx.main, isSkill ? 5 : 4);
    pxRing(g, x, y, rad * 0.78, fx.hi, 2);

    // 中心十字爆闪（随进度扩散，消退快）
    if (p < 0.55) {
      const cr = r * (0.7 - p * 0.8);
      pxLine(g, x - cr, y, x + cr, y, COLORS.outline, 9);
      pxLine(g, x, y - cr, x, y + cr, COLORS.outline, 9);
      pxLine(g, x - cr, y, x + cr, y, COLORS.cream, 5);
      pxLine(g, x, y - cr, x, y + cr, COLORS.cream, 5);
    }

    // 按星座主题飞行碎片 / 星阵
    const spokes = isSkill ? 12 : 9;
    for (let i = 0; i < spokes; i++) {
      const a = (i / spokes) * Math.PI * 2 + zIdx * 0.37;
      const rr = rad * (0.85 + (i % 3) * 0.12);
      const sx = Math.round(x + Math.cos(a) * rr);
      const sy = Math.round(y + Math.sin(a) * rr);
      const tx = Math.round(x + Math.cos(a) * (rr - 10));
      const ty = Math.round(y + Math.sin(a) * (rr - 10));
      if (zIdx === 2) {
        pxStar(g, sx, sy, 8, 3, 4, a, i % 2 ? '#3ec2cf' : '#f0c84e', COLORS.outline);
      } else if (zIdx === 3 || zIdx === 11) {
        drawBubblePixel(g, sx, sy, 5, i % 2 ? fx.hi : fx.main);
      } else if (zIdx === 4) {
        pxStar(g, sx, sy, 9, 4, 3, a, '#f5bd45', COLORS.outline);
      } else if (zIdx === 5) {
        pxShape(g, [[sx + 5, sy], [sx, sy - 5], [sx - 5, sy], [sx, sy + 5]], i % 2 ? '#a8cb6e' : '#f3e08a', COLORS.outline);
      } else if (zIdx === 6) {
        pxLine(g, tx, ty, sx, sy, '#e6c96a', 4);
        rectPx(g, sx - 3, sy - 3, 6, 6, '#f5f1ff');
      } else if (zIdx === 8) {
        // 散落的小箭矢
        pxLine(g, tx - 4, ty, sx + 4, sy, fx.hi, 3);
      } else if (zIdx === 1) {
        pxPoly(g, [[sx - 4, sy - 3], [sx + 5, sy - 4], [sx + 2, sy + 4]], '#c8953e');
      } else if (zIdx === 7) {
        rectPx(g, sx - 3, sy - 3, 6, 6, i % 2 ? '#c8f25e' : '#8a2f62');
      } else {
        pxLine(g, tx, ty, sx, sy, i % 2 ? fx.hi : fx.main, 3);
      }
    }

    // 法阵爆发特有的中央星盘 / 圣器标记
    if (isSkill && p < 0.72) {
      if (zIdx === 6) drawScalesMotif(g, x, y - Math.round(r * 0.12), Math.round(Math.min(84, r * 0.75) * (1 - p * 0.4)), '#f5d878', '#f5f1ff');
      if (zIdx === 4) pxStar(g, x, y, r * 0.45 * (1 - p * 0.3), r * 0.22 * (1 - p * 0.3), 8, p * 2, '#f5bd45', COLORS.outline);
      if (zIdx === 2) {
        pxStar(g, x - Math.round(r * 0.2), y, r * 0.3, r * 0.13, 5, p * 2, '#3ec2cf', COLORS.outline);
        pxStar(g, x + Math.round(r * 0.2), y, r * 0.3, r * 0.13, 5, -p * 2, '#f0c84e', COLORS.outline);
      }
    }
    g.restore();
  }

  // 星座法阵（behavior === 7）：预警期零伤害收缩刻度环，激活期按星座主题升起柱/圣器（高度 ≤162px）。
  function drawZodiacZoneVfx(g, x, groundY, r, age, turnAge, zIdx, style, fx, now) {
    x = Math.round(x); groundY = Math.round(groundY);
    const rX = Math.max(20, Math.round(r));
    const rY = Math.max(7, Math.round(r * 0.26));
    const warnT = Math.max(0.01, turnAge || 0.3);

    if (age < warnT) {
      const wp = clamp(age / warnT, 0, 1);
      // 精确危险半径外圈 + 向内收缩的预警内圈
      pxEllipseRing(g, x, groundY, rX + 2, rY + 1, COLORS.outline, 5);
      pxEllipseRing(g, x, groundY, rX, rY, fx.main, 2);
      const crX = Math.round(rX * (1.35 - 0.42 * wp));
      const crY = Math.max(5, Math.round(crX * 0.26));
      pxEllipseRing(g, x, groundY, crX, crY, fx.hi, 3);
      pixelEllipse(g, x, groundY, Math.round(rX * 0.6 * (0.4 + 0.6 * wp)), Math.round(rY * 0.6 * (0.4 + 0.6 * wp)), wp > 0.7 ? fx.hi : fx.main);
      // 法阵刻度点（旋转）
      const n = 16;
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2 + age * 1.6;
        const dx = Math.round(x + Math.cos(a) * (rX - 6));
        const dy = Math.round(groundY + Math.sin(a) * (rY - 1));
        rectPx(g, dx - 2, dy - 2, 4, 4, i % 2 ? COLORS.cream : fx.hi);
      }
      // 法阵中心预警符号（天秤摆天平，天蝎毒滴，射手准星，其余星座元素星）
      const my = groundY - Math.round(28 * (1 - wp * 0.6));
      if (zIdx === 6) drawScalesMotif(g, x, my, Math.round(Math.min(70, rX * 0.65)), fx.hi, fx.main);
      else if (zIdx === 8) {
        pxRing(g, x, my, 14, fx.hi, 2);
        pxLine(g, x - 18, my, x + 18, my, fx.main, 2);
        pxLine(g, x, my - 18, x, my + 18, fx.main, 2);
      } else {
        pxStar(g, x, my, 10 + Math.round(wp * 6), 4, 5, age * 3, fx.hi, COLORS.outline);
      }
      return;
    }

    // 激活期：法阵沿地面精确半径扩展，柱高统一 ≤160px，与判定区间匹配
    const actT = age - warnT;
    const topY = groundY - 160;
    const pulse = Math.floor(now / 90) % 2;
    // 地面亮环与底板
    pixelEllipse(g, x, groundY, rX, rY, fx.trail);
    pixelEllipse(g, x, groundY, Math.round(rX * 0.72), Math.round(rY * 0.7), fx.main);
    pxEllipseRing(g, x, groundY, rX, rY, fx.hi, 3);

    if (zIdx === 0) {
      // 白羊熔岩火柱：三条火舌交错上冲 + 火柱金芯 + 飞溅火星
      for (let q = -1; q <= 1; q++) {
        const bx = x + q * Math.round(rX * 0.48);
        const h = 118 + ((q + 1) * 17 + Math.floor(actT * 90)) % 34;
        const w = Math.round(rX * 0.32);
        pxShape(g, [[bx - w, groundY], [bx - w, groundY - h * 0.55], [bx - w * 0.3, groundY - h], [bx + w * 0.2, groundY - h * 0.68], [bx + w, groundY - h * 0.85], [bx + w, groundY]], fx.main, COLORS.outline);
        pxPoly(g, [[bx - Math.round(w * 0.5), groundY], [bx, groundY - Math.round(h * 0.66)], [bx + Math.round(w * 0.5), groundY]], fx.hi);
      }
      for (let q = 0; q < 8; q++) {
        const ex = Math.round(x + Math.sin(q * 3.7 + actT * 5) * rX);
        const ey = groundY - ((Math.floor(actT * 170) + q * 23) % 150) - 10;
        rectPx(g, ex - 2, ey - 2, 4, 4, q % 2 ? '#ffd27a' : '#f48a4b');
      }
    } else if (zIdx === 1) {
      // 金牛金角巨岩柱：4~5 座立体金铜色尖岩破土而出 + 碎石飞溅
      for (let q = 0; q < 5; q++) {
        const off = (q - 2) * (rX * 0.34);
        const bx = Math.round(x + off);
        const h = (q === 2 ? 132 : (q % 2 === 0 ? 96 : 112)) + pulse * 6;
        const w = Math.round(rX * 0.24);
        pxShape(g, [[bx - w, groundY + 4], [bx - Math.round(w * 0.4), groundY - Math.round(h * 0.62)], [bx + 3, groundY - h], [bx + w, groundY + 4]], '#9d7338', COLORS.outline);
        pxPoly(g, [[bx + 3, groundY - h], [bx + w, groundY + 4], [bx + Math.round(w * 0.2), groundY + 4]], fx.hi);
        rectPx(g, bx - 3, groundY - h + 10, 5, 5, COLORS.cream);
      }
      for (let q = 0; q < 6; q++) {
        const ex = Math.round(x + (q - 2.5) * (rX * 0.36));
        const ey = groundY - 20 - ((Math.floor(actT * 140) + q * 19) % 60);
        rectPx(g, ex - 3, ey - 3, 6, 6, '#d9b35e');
      }
    } else if (zIdx === 2) {
      // 双子星辉阵：地面双五芒星阵 + 青金双色交错星柱与双星环绕
      pxEllipseRing(g, x, groundY, Math.round(rX * 0.8), Math.round(rY * 0.8), '#3ec2cf', 3);
      pxEllipseRing(g, x, groundY, Math.round(rX * 0.58), Math.round(rY * 0.58), '#f0c84e', 3);
      for (let q = -1; q <= 1; q += 2) {
        const bx = x + q * Math.round(rX * 0.36);
        const col = q < 0 ? '#3ec2cf' : '#f0c84e';
        const hi = q < 0 ? '#f0c84e' : '#3ec2cf';
        rectPx(g, bx - 14, topY + 8, 28, 152, col);
        rectPx(g, bx - 6, topY + 8, 12, 152, COLORS.cream);
        for (let s = 0; s < 4; s++) {
          const sy = groundY - ((Math.floor(actT * 200) + s * 38 + (q > 0 ? 19 : 0)) % 148);
          pxStar(g, bx, sy, 11, 4.5, 5, actT * 4 * q, hi, COLORS.outline);
        }
      }
      const ang = actT * 6;
      pxStar(g, x + Math.cos(ang) * rX * 0.75, groundY - 40, 10, 4, 4, ang, '#3ec2cf', COLORS.outline);
      pxStar(g, x - Math.cos(ang) * rX * 0.75, groundY - 40, 10, 4, 4, -ang, '#f0c84e', COLORS.outline);
    } else if (zIdx === 3) {
      // 巨蟹潮汐漩涡阵：螺旋上升水龙卷（四层螺旋带收窄）+ 水泡升腾 + 地面浪沫
      for (let s = 0; s < 9; s++) {
        const yy = groundY - 8 - s * 17;
        const halfW = rX * (0.95 - s * 0.075);
        const ph = actT * 8 + s * 0.7;
        const ox = Math.cos(ph) * halfW * 0.45;
        pxLine(g, x - halfW, yy + Math.sin(ph) * 5, x + halfW, yy - Math.sin(ph) * 5, '#2d6fa8', 12);
        pxLine(g, x - halfW + ox * 0.5, yy - 1, x + halfW * 0.4 + ox, yy - 5, '#9ad8f2', 5);
      }
      for (let b = 0; b < 7; b++) {
        const bx = Math.round(x + Math.sin(b * 2.3 + actT * 4) * rX * 0.8);
        const by = groundY - ((Math.floor(actT * 130) + b * 27) % 154);
        drawBubblePixel(g, bx, by, 4 + (b % 3), '#bce8f7');
      }
      pxEllipseRing(g, x, groundY, rX, rY, '#e8f8ff', 3);
    } else if (zIdx === 4) {
      // 狮子王座光柱：金色王道光束 + 顶部日冕星冠 + 放射日芒
      boxPx(g, x - Math.round(rX * 0.42), topY, Math.round(rX * 0.84), groundY - topY, '#e08b1d');
      rectPx(g, x - Math.round(rX * 0.24), topY, Math.round(rX * 0.48), groundY - topY, '#ffd24a');
      rectPx(g, x - Math.max(3, Math.round(rX * 0.1)), topY, Math.max(6, Math.round(rX * 0.2)), groundY - topY, '#fff8d8');
      // 顶部日冕八芒日轮
      pxStar(g, x, topY + 18, Math.round(rX * 0.72) + pulse * 3, Math.round(rX * 0.34), 8, actT * 2, '#f5bd45', COLORS.outline);
      drawEnergyOrb(g, x, topY + 18, Math.max(8, Math.round(rX * 0.2)), '#fff2c2', '#ffffff', '#ffffff');
      for (let q = 0; q < 6; q++) {
        const sx = Math.round(x + (q - 2.5) * (rX * 0.38));
        pxLine(g, sx, groundY - 6, sx + (q - 2.5) * 4, groundY - 60 - (q % 2) * 24, '#fff0a6', 3);
      }
    } else if (zIdx === 5) {
      // 处女麦穗圣域：一片金色麦秆生长摇曳 + 粉色小花绽放 + 金色花粉飘落
      for (let q = 0; q < 7; q++) {
        const sx = Math.round(x + (q - 3) * (rX * 0.28));
        const h = 108 + (q % 3) * 16;
        const sway = Math.round(Math.sin(actT * 5 + q) * 5);
        pxLine(g, sx, groundY, sx + sway, groundY - h, COLORS.outline, 6);
        pxLine(g, sx, groundY, sx + sway, groundY - h, '#7fa348', 3);
        // 麦粒穗
        const tx = sx + sway;
        for (let m = 0; m < 4; m++) {
          const gy = groundY - h + m * 9;
          pxShape(g, [[tx - 9, gy - 5], [tx - 1, gy + 3], [tx - 1, gy - 3]], '#f3d66b', COLORS.outline);
          pxShape(g, [[tx + 9, gy - 5], [tx + 1, gy + 3], [tx + 1, gy - 3]], '#f3d66b', COLORS.outline);
        }
        if (q % 2 === 0) pxStar(g, tx, groundY - h - 8, 9, 4, 5, actT + q, '#f2a7c3', COLORS.outline);
      }
      for (let q = 0; q < 8; q++) {
        const fx0 = Math.round(x - rX + ((q * 37 + Math.floor(actT * 60)) % (rX * 2)));
        const fy0 = groundY - ((q * 29 + Math.floor(actT * 45)) % 150);
        rectPx(g, fx0 - 1, fy0 - 1, 3, 3, '#f7e18b');
      }
    } else if (zIdx === 6) {
      // 天秤大天平审判：高悬金天平两端放圣光柱 + 地面刻度天平环
      const beamY = topY + 26;
      const tilt = Math.round(Math.sin(actT * 3.2) * 10);
      // 左右圣光柱
      for (const side of [-1, 1]) {
        const px0 = x + side * Math.round(rX * 0.62);
        const topBeam = beamY + side * tilt + 34;
        rectPx(g, px0 - 12, topBeam, 24, groundY - topBeam, '#6d62b5');
        rectPx(g, px0 - 5, topBeam, 10, groundY - topBeam, '#f5f1ff');
        pxEllipseRing(g, px0, groundY, 22, 7, '#e6c96a', 2);
      }
      // 天平横梁与立柱、吊索、托盘
      pxLine(g, x, topY + 8, x, groundY, '#4a4082', 6);
      pxLine(g, x, topY + 8, x, groundY, '#f5d878', 3);
      pxLine(g, x - rX * 0.72, beamY - tilt, x + rX * 0.72, beamY + tilt, COLORS.outline, 9);
      pxLine(g, x - rX * 0.72, beamY - tilt, x + rX * 0.72, beamY + tilt, '#f5d878', 5);
      for (const side of [-1, 1]) {
        const px0 = x + side * Math.round(rX * 0.62);
        const py0 = beamY + side * tilt;
        pxLine(g, px0, py0, px0 - 16, py0 + 26, '#e6c96a', 2);
        pxLine(g, px0, py0, px0 + 16, py0 + 26, '#e6c96a', 2);
        pxShape(g, [[px0 - 22, py0 + 26], [px0 + 22, py0 + 26], [px0 + 14, py0 + 34], [px0 - 14, py0 + 34]], '#f5d878', COLORS.outline);
      }
      pxStar(g, x, topY + 4, 13, 6, 4, 0, '#f5f1ff', COLORS.outline);
    } else if (zIdx === 7) {
      // 天蝎剧毒禁区：地面翻涌毒池 + 上方巨型蝎尾毒钩穿刺而下 + 酸绿毒泡
      // 蝎尾弧背与尾钩（预警结束后从高空扎入）
      pxShape(g, [
        [x - Math.round(rX * 0.55), groundY - 20],
        [x - Math.round(rX * 0.5), groundY - 126],
        [x - Math.round(rX * 0.1), topY],
        [x + Math.round(rX * 0.42), topY + 22],
        [x + Math.round(rX * 0.25), topY + 48],
        [x + Math.round(rX * 0.08), groundY - 46],
      ], '#6b214a', COLORS.outline);
      pxShape(g, [
        [x + Math.round(rX * 0.42), topY + 22],
        [x + Math.round(rX * 0.25), topY + 48],
        [x + Math.round(rX * 0.36), topY + 6],
      ], '#c8f25e', COLORS.outline);
      for (let q = 0; q < 8; q++) {
        const bx = Math.round(x + Math.sin(q * 2.1 + actT * 5) * rX * 0.86);
        const by = groundY - ((Math.floor(actT * 110) + q * 31) % 140) - 6;
        drawEnergyOrb(g, bx, by, 4 + (q % 3), '#8a2f62', '#c8f25e', '#efffb8');
      }
      pxEllipseRing(g, x, groundY, Math.round(rX * 0.85), Math.round(rY * 0.85), '#c8f25e', 3);
    } else if (zIdx === 8) {
      // 射手天降箭雨：地面金青准星阵 + 密集流星箭斜向倾泻 + 落点火花
      for (let i = 0; i < 12; i++) {
        const span = rX * 2.1;
        const ox = ((i * 47 + Math.floor(actT * 90)) % span) - span * 0.5;
        const ph = (actT * 5.2 + i * 0.317) % 1;
        const sx = Math.round(x + ox * 0.72 - ph * 36);
        const sy = Math.round(topY - 12 + ph * (groundY - topY + 12));
        g.save();
        g.translate(sx, sy);
        g.rotate(Math.atan2(1, 0.34));
        drawArrowPixel(g, 26, '#2c8f7c', '#ffd76e', '#d2f7ec');
        g.restore();
        if (ph > 0.9) pxStar(g, sx, groundY - 2, 10, 4, 4, 0, '#ffd76e', COLORS.outline);
      }
      pxEllipseRing(g, x, groundY, Math.round(rX * 0.8), Math.round(rY * 0.8), '#ffd76e', 3);
      pxLine(g, x - rX * 0.6, groundY, x + rX * 0.6, groundY, '#ffd76e', 2);
    } else if (zIdx === 9) {
      // 摩羯深海三叉柱：三根金青大三叉戟破浪刺出 + 白浪翻涌
      for (let q = -1; q <= 1; q++) {
        const bx = Math.round(x + q * (rX * 0.5));
        const topH = q === 0 ? 18 : 38;
        const ty = groundY - 110 + topH - 40;
        // 戟杆
        pxLine(g, bx, groundY, bx, ty + 14, COLORS.outline, 9);
        pxLine(g, bx, groundY, bx, ty + 14, '#4f92ad', 5);
        // 三叉横档与三根尖刺
        pxLine(g, bx - 18, ty + 14, bx + 18, ty + 14, COLORS.outline, 7);
        pxLine(g, bx - 18, ty + 14, bx + 18, ty + 14, '#c2ecdc', 4);
        for (const dx of [-16, 0, 16]) {
          const h = dx === 0 ? 34 : 26;
          pxShape(g, [[bx + dx, ty + 14 - h], [bx + dx - 6, ty + 14], [bx + dx + 6, ty + 14]], '#c2ecdc', COLORS.outline);
        }
      }
      // 底部翻卷白沫浪花
      for (let q = 0; q < 6; q++) {
        const wx = Math.round(x + (q - 2.5) * (rX * 0.36));
        drawEnergyOrb(g, wx, groundY - 8 - (q % 2) * 8, 9, '#4f92ad', '#c2ecdc', '#ffffff');
      }
    } else if (zIdx === 10) {
      // 水瓶天河倾泻：4 道星河瀑布自天而降（像素水纹向下流动）+ 底部水花四溅
      const cols = [-0.66, -0.22, 0.22, 0.66];
      for (let q = 0; q < cols.length; q++) {
        const bx = Math.round(x + cols[q] * rX);
        const w = Math.max(18, Math.round(rX * 0.3));
        boxPx(g, bx - Math.round(w * 0.5), topY, w, groundY - topY, q % 2 ? '#2b96d6' : '#3cb0e8');
        for (let s = 0; s < 5; s++) {
          const sy = topY + ((Math.floor(actT * 260) + s * 34 + q * 17) % Math.max(20, groundY - topY));
          rectPx(g, bx - Math.round(w * 0.24), sy, Math.max(4, Math.round(w * 0.48)), 9, '#d2f7ff');
        }
        // 水花底冠
        drawEnergyOrb(g, bx, groundY - 4, 10 + pulse * 2, '#2b96d6', '#9be8ff', '#ffffff');
      }
      for (let q = 0; q < 6; q++) {
        const sx = Math.round(x - rX + ((q * 41 + Math.floor(actT * 180)) % (rX * 2)));
        const sy = topY + ((q * 23 + Math.floor(actT * 200)) % 150);
        pxStar(g, sx, sy, 5, 2, 4, 0, '#e8fcff', null);
      }
    } else {
      // 双鱼双生泡阵：地面双鱼环 + 粉青大泡泡柱 + 双灵鱼跃出水面弧线
      pxEllipseRing(g, x, groundY, Math.round(rX * 0.9), Math.round(rY * 0.9), '#d56a9e', 3);
      for (let q = 0; q < 11; q++) {
        const bx = Math.round(x + Math.sin(q * 2.7 + actT * 3) * rX * 0.78);
        const by = groundY - ((Math.floor(actT * 120) + q * 29) % 156);
        drawBubblePixel(g, bx, by, 5 + (q % 4), q % 2 ? '#f5b3d2' : '#b5f4ec');
      }
      // 左右跃起的灵鱼沿正弦弧线穿梭
      const lp = (actT * 1.8) % 1;
      const fxL = x - rX * 0.6 + lp * rX * 1.2;
      const fyL = groundY - 30 - Math.sin(lp * Math.PI) * 105;
      g.save();
      g.translate(fxL, fyL);
      g.rotate(-Math.cos(lp * Math.PI) * 0.8);
      drawSpiritFish(g, 12, '#d56a9e', '#f5b3d2', '#f5b3d2', actT * 16, true);
      g.restore();
      const lp2 = (lp + 0.5) % 1;
      const fxR = x + rX * 0.6 - lp2 * rX * 1.2;
      const fyR = groundY - 30 - Math.sin(lp2 * Math.PI) * 105;
      g.save();
      g.translate(fxR, fyR);
      g.scale(-1, 1);
      g.rotate(-Math.cos(lp2 * Math.PI) * 0.8);
      drawSpiritFish(g, 12, '#3ec6bd', '#b5f4ec', '#b5f4ec', actT * 16 + 2, true);
      g.restore();
    }
  }

  // J 弹体 / 法阵 / 爆裂入口（style 240..275）
  function drawZodiacJObject(g, k, x, y, r, behavior, style, type, now) {
    const zIdx = Math.max(0, Math.min(11, (type >= 16 && type < 28 ? type - 16 : Math.floor((style - 240) / 3))));
    const fx = TYPE_FX[type] || TYPE_FX[16 + zIdx];
    const age = wasm.get_projectile(k, 12);
    const turnAge = wasm.get_projectile(k, 14);
    const vx = wasm.get_projectile(k, 3);
    const vy = wasm.get_projectile(k, 11);
    const prog = wasm.get_projectile(k, 9);
    if (behavior === 7) {
      drawZodiacZoneVfx(g, x, y, r, age, turnAge, zIdx, style, fx, now);
      return;
    }
    if (behavior === 3) {
      drawZodiacBurstVfx(g, x, y, r, prog, zIdx, fx, false);
      return;
    }
    if (behavior === 8 || behavior === 10 || behavior === 11) { drawBehaviorFx(g, k, x, y, r, behavior, vx, age, fx, now); return; }
    drawZodiacProjectileBody(g, k, x, y, r, vx, vy, behavior, zIdx, (style - 240) % 3, false, fx, now);
  }

  // 星座技能 / 二技 / 三技 / 奥义对象入口（style 400..495）
  function drawZodiacSkillObject(g, k, x, y, r, behavior, style, now) {
    const zIdx = Math.max(0, Math.min(11, Math.floor((style - 400) / 8)));
    const sub = (style - 400) % 8;
    const fx = TYPE_FX[16 + zIdx];
    const age = wasm.get_projectile(k, 12);
    const turnAge = wasm.get_projectile(k, 14);
    const vx = wasm.get_projectile(k, 3);
    const vy = wasm.get_projectile(k, 11);
    const prog = wasm.get_projectile(k, 9);

    if (behavior === 7) {
      drawZodiacZoneVfx(g, x, y, r, age, turnAge, zIdx, style, fx, now);
      return;
    }
    if (behavior === 3) {
      drawZodiacBurstVfx(g, x, y, r, prog, zIdx, fx, true);
      return;
    }

    // 特殊弹道行为覆盖（回旋圣刃、贯通脉冲、波浪冲击）
    if (zIdx === 6 && behavior === 1) {
      // 天秤回旋圣刃（横斩回旋镖，旋转的银色月刃）
      g.save();
      g.translate(Math.round(x), Math.round(y));
      g.rotate(age * 20);
      pxStar(g, 0, 0, r * 1.35, r * 0.5, 4, 0, '#6d62b5', COLORS.outline);
      pxStar(g, 0, 0, r * 0.85, r * 0.3, 4, 0.6, '#f5f1ff', COLORS.outline);
      rectPx(g, -3, -3, 6, 6, '#f5d878');
      g.restore();
      return;
    }

    drawZodiacProjectileBody(g, k, x, y, r, vx, vy, behavior, zIdx, sub, true, fx, now);
  }

  // 傲慢专属预警法阵 + 天降王权巨剑（style 301，behavior 7：与 0.55s 预警 / 0.28s 激活严格同帧同步）
  function drawPrideZoneVfx(g, x, groundY, r, age, turnAge, now) {
    x = Math.round(x); groundY = Math.round(groundY);
    const rX = Math.max(20, Math.round(r));
    const rY = Math.max(7, Math.round(r * 0.26));
    const warnT = Math.max(0.01, turnAge || 0.55);
    const sn = SINS[0];

    if (age < warnT) {
      const wp = clamp(age / warnT, 0, 1);
      // 精确地面危险半径外环（不越界）与内缩符文环
      pxEllipseRing(g, x, groundY, rX + 3, rY + 1, COLORS.outline, 6);
      pxEllipseRing(g, x, groundY, rX, rY, '#8a5cf6', 3);
      pxEllipseRing(g, x, groundY, Math.round(rX * (1.38 - 0.45 * wp)), Math.max(4, Math.round(rY * (1.38 - 0.45 * wp))), '#e4d4ff', 2);
      pixelEllipse(g, x, groundY, Math.round(rX * (0.35 + 0.45 * wp)), Math.max(3, Math.round(rY * (0.35 + 0.45 * wp))), wp > 0.7 ? '#c4a4ff' : '#6b42c8');

      // 王权刻度与锁定线（指向高空落剑点）
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2 + age * 2.2;
        const dx = Math.round(x + Math.cos(a) * (rX - 8));
        const dy = Math.round(groundY + Math.sin(a) * (rY - 1));
        rectPx(g, dx - 2, dy - 2, 4, 4, i % 2 ? '#f7d978' : '#e4d4ff');
      }
      const lockTop = groundY - Math.round(120 + (1 - wp) * 60);
      for (let ly = Math.round(groundY - 12); ly > lockTop; ly -= 12) {
        rectPx(g, x - 1, ly - 6, 3, 6, wp > 0.75 ? '#ffd86b' : '#b99af7');
      }

      // 高悬缓降、蓄势震动的大金紫圣剑（剑尖朝下）
      const shudder = wp > 0.72 ? Math.round(Math.sin(age * 95) * 3) : 0;
      const bob = Math.sin(age * 11) * 4;
      const tipY = groundY - Math.round(138 - wp * 36 + bob * (1 - wp));
      const cx = x + shudder;
      g.save();
      g.translate(cx, Math.round(tipY));
      // 剑身（朝下尖端）
      pxShape(g, [[0, 0], [-12, -20], [-12, -84], [12, -84], [12, -20]], '#f2ecff', COLORS.outline);
      pxPoly(g, [[0, -2], [0, -82], [-5, -78], [-5, -20]], '#c7b2f7');
      rectPx(g, -1, -76, 3, 56, '#f7d978'); // 金色剑脊血槽
      // 王冠十字护手
      pxShape(g, [[-34, -86], [34, -86], [26, -98], [-26, -98]], '#f2c84b', COLORS.outline);
      drawEnergyOrb(g, 0, -92, 7, '#8a5cf6', '#e4d4ff', '#ffffff');
      // 剑柄与紫色宝石尾
      boxPx(g, -5, -118, 10, 22, '#5b3a8e');
      pxShape(g, [[0, -132], [-8, -120], [0, -114], [8, -120]], '#f2c84b', COLORS.outline);
      g.restore();
      return;
    }

    // 激活期（0.28s）：巨剑插地 + 紫金圣光冲柱 + 王冠冲击环（与伤害窗同步）
    const at = age - warnT;
    const dur = 0.28;
    const ap = clamp(at / 0.28, 0, 1);
    const fade = ap > 0.72 ? 1 - (ap - 0.72) / 0.28 : 1;
    g.save();
    g.globalAlpha = fade;
    pxEllipseRing(g, x, groundY, rX, rY, '#f2c84b', 4);
    pxEllipseRing(g, x, groundY, Math.round(rX * 1.15), Math.round(rY * 1.15), COLORS.outline, 4);

    // 圣光柱（最高 160px，和判定高差匹配）
    const colH = 160;
    boxPx(g, x - Math.round(rX * 0.55), groundY - colH, Math.round(rX * 1.1), colH, '#7a4ee0');
    rectPx(g, x - Math.round(rX * 0.34), groundY - colH, Math.round(rX * 0.68), colH, '#c8a8ff');
    rectPx(g, x - Math.max(4, Math.round(rX * 0.15)), groundY - colH, Math.max(8, Math.round(rX * 0.3)), colH, '#fff8d8');

    // 插地王权巨剑本体（剑尖没入地面，露出华贵剑身与金色王冠护手）
    const bury = Math.round(Math.min(18, at * 320));
    const tipY = groundY - bury;
    g.save();
    g.translate(x, tipY);
    pxShape(g, [[0, 0], [-14, -22], [-14, -98], [14, -98], [14, -22]], '#ffffff', COLORS.outline);
    pxPoly(g, [[0, -2], [0, -96], [-6, -90], [-6, -20]], '#b9a2f2');
    rectPx(g, -2, -90, 4, 70, '#f7d978');
    pxShape(g, [[-38, -100], [38, -100], [28, -114], [-28, -114]], '#f2c84b', COLORS.outline);
    drawEnergyOrb(g, 0, -107, 8, '#8a5cf6', '#e4d4ff', '#ffffff');
    boxPx(g, -6, -136, 12, 24, '#4a2a76');
    pxShape(g, [[0, -150], [-10, -136], [0, -130], [10, -136]], '#f2c84b', COLORS.outline);
    g.restore();

    // 紫金雷电折线与王冠碎星向外迸射
    for (let q = 0; q < 8; q++) {
      const a = q * (Math.PI * 2 / 8) + 0.2;
      const r0 = rX * (0.5 + ap * 0.6);
      const r1 = r0 + 28;
      const sx = x + Math.cos(a) * r0, sy = groundY - 18 + Math.sin(a) * r0 * 0.5;
      const mx = x + Math.cos(a) * ((r0 + r1) * 0.5) + (q % 2 ? 8 : -8);
      const my = sy + Math.sin(a) * ((r1 - r0) * 0.3) - 14;
      const ex = x + Math.cos(a) * r1, ey = groundY - 18 + Math.sin(a) * r1 * 0.5;
      pxLine(g, sx, sy, mx, my, COLORS.outline, 5);
      pxLine(g, mx, my, ex, ey, COLORS.outline, 5);
      pxLine(g, sx, sy, mx, my, '#e4d4ff', 2);
      pxLine(g, mx, my, ex, ey, '#f7d978', 2);
      pxStar(g, Math.round(ex), Math.round(ey - 16), 7, 3, 4, ap * 3, '#f7d978', COLORS.outline);
    }
    g.restore();
  }

  // 七宗罪援助专属弹体（311 蛇镖 / 351 腐食弹 / 361 心矢）与傲慢法阵入口
  function drawAssistProjectileObj(g, k, x, y, r, behavior, style, now) {
    const age = wasm.get_projectile(k, 12);
    const turnAge = wasm.get_projectile(k, 14);
    const vx = wasm.get_projectile(k, 3);
    const vy = wasm.get_projectile(k, 11);
    if (style === 301) {
      if (behavior === 7) drawPrideZoneVfx(g, x, y, r, age, turnAge, now);
      else pxRing(g, x, y, r, '#8a5cf6', 4);
      return;
    }
    if (style === 311) {
      // 嫉妒蛇镖：蛇首菱形飞镖 + 分叉红信子 + 翠绿残影
      g.save();
      g.translate(Math.round(x), Math.round(y));
      g.rotate(Math.atan2(-vy, vx || 1));
      pxLine(g, -r * 2.6, 0, -r * 0.8, 0, '#34b88a', 3);
      pxLine(g, -r * 2.0, -5, -r * 0.7, -3, '#baf5d9', 2);
      pxLine(g, -r * 2.0, 5, -r * 0.7, 3, '#baf5d9', 2);
      pxShape(g, [
        [r * 1.3, 0],
        [r * 0.35, -r * 0.85],
        [-r * 0.85, -r * 0.45],
        [-r * 0.4, 0],
        [-r * 0.85, r * 0.45],
        [r * 0.35, r * 0.85],
      ], '#2ba67b', COLORS.outline);
      pxPoly(g, [[r * 0.9, 0], [r * 0.2, -r * 0.4], [-r * 0.3, 0], [r * 0.2, r * 0.4]], '#baf5d9');
      // 蛇信分叉
      pxLine(g, r * 1.3, 0, r * 1.85, 0, '#d9483b', 2);
      pxLine(g, r * 1.8, 0, r * 2.2, -3, '#d9483b', 2);
      pxLine(g, r * 1.8, 0, r * 2.2, 3, '#d9483b', 2);
      rectPx(g, r * 0.5, -r * 0.35, 3, 3, COLORS.outline);
      g.restore();
      return;
    }
    if (style === 351) {
      // 暴食腐食弹：肉褐团块 + 肥肉花斑 + 斜露白骨棒 + 地面投影 + 油滴尾迹
      pixelEllipse(g, x, GROUND_Y + 3, Math.max(6, Math.round(r * 0.7)), 3, '#3d3328');
      g.save();
      g.translate(Math.round(x), Math.round(y));
      // 尾迹油滴
      for (let q = 1; q <= 3; q++) {
        rectPx(g, -vx * 0.012 * q - 2, -vy * 0.012 * q - 2, 4, 4, q % 2 ? '#8f6a38' : '#6b7a36');
      }
      g.rotate(age * 8);
      // 斜插白骨
      pxLine(g, -2, -r * 0.4, -r * 0.7, -r * 1.5, COLORS.outline, 7);
      pxLine(g, -2, -r * 0.4, -r * 0.7, -r * 1.5, '#f2ead8', 4);
      rectPx(g, -r * 0.7 - 4, -r * 1.5 - 4, 6, 5, '#f2ead8');
      // 肉块主体
      pxShape(g, [
        [r * 0.9, -r * 0.35], [r * 0.45, -r * 0.95], [-r * 0.45, -r * 0.9],
        [-r * 0.95, -r * 0.2], [-r * 0.75, r * 0.7], [r * 0.2, r * 0.95], [r * 0.95, r * 0.5],
      ], '#8f5a34', COLORS.outline);
      pixelDisc(g, -r * 0.2, -r * 0.25, r * 0.32, '#f0d2a0');
      rectPx(g, r * 0.25, r * 0.15, 5, 4, '#6b7a36');
      rectPx(g, -r * 0.45, r * 0.3, 4, 4, '#6b7a36');
      g.restore();
      return;
    }
    if (style === 361) {
      // 色欲魅惑心矢：绯红心形箭头 + 双小羽翼 + 漂浮迷你心尾迹
      g.save();
      g.translate(Math.round(x), Math.round(y));
      const ang = Math.atan2(-vy, vx || 1);
      g.rotate(ang);
      // 尾迹迷你心（3 颗）
      for (let q = 1; q <= 3; q++) {
        g.save();
        g.rotate(-ang * (q * 0.3));
        rectPx(g, -r * (1.6 + q * 0.9) - 2, (q % 2 ? -3 : 3) - 2, 4, 4, q === 1 ? '#ff8fb8' : '#d85a8c');
        g.restore();
      }
      boxPx(g, -r * 2.1, -1, r * 1.6, 3, '#f5c6da');
      // 小翅膀
      pxShape(g, [[-r * 1.5, -1], [-r * 1.9, -10], [-r * 1.0, -5]], '#ffd0e3', COLORS.outline);
      pxShape(g, [[-r * 1.5, 1], [-r * 1.9, 10], [-r * 1.0, 5]], '#ffd0e3', COLORS.outline);
      // 前端像素心矢头（朝右的心形旋转 90 度即心尖朝右）
      pxShape(g, [
        [r * 1.55, 0],
        [r * 0.65, -r * 0.75],
        [r * 0.05, -r * 0.55],
        [r * 0.05, r * 0.55],
        [r * 0.65, r * 0.75],
      ], '#e04b7c', COLORS.outline);
      rectPx(g, r * 0.55, -r * 0.35, 3, 3, '#ffd9e8');
      g.restore();
      return;
    }
    pxStar(g, x, y, r, r * 0.45, 4, age * 6, '#d85a8c', COLORS.outline);
  }

  // 懒惰梦雾与暴食漩涡的地面层表现（画在角色脚下之前，让角色站得清楚）
  function drawAssistGroundLayers(g, now) {
    if (!wasm || typeof wasm.get_assist !== 'function') return;
    for (let o = 0; o < 2; o++) {
      if (wasm.get_assist(o, 0) < 0.5) continue;
      const sin = Math.floor(wasm.get_assist(o, 11));
      const st = Math.floor(wasm.get_assist(o, 7));
      const ex = Math.round(STAGE_CX + wasm.get_assist(o, 2));
      const ey = Math.round(GROUND_Y - wasm.get_assist(o, 3));
      const face = wasm.get_assist(o, 4) >= 0 ? 1 : -1;
      if (sin === 3 && st === 1) {
        // 懒惰梦雾地面软控范围：精确半宽 128px 的水平椭圆范围与地面月亮刻度（非伤害圈）
        const w = 128, rx = w, ry = 26;
        const h = Math.max(0, GROUND_Y - ey);
        const baseY = ey + Math.min(h + 40, 96);
        pxEllipseRing(g, ex, baseY, rx, ry, '#4c66b8', 2);
        pxEllipseRing(g, ex, baseY, Math.round(rx * 0.72), Math.round(ry * 0.72), '#b5c8ff', 2);
        pixelEllipse(g, ex, baseY, Math.round(rx * 0.45), Math.max(4, Math.round(ry * 0.4)), '#6d88d8');
      }
      if (sin === 5 && st === 0) {
        // 暴食水平引力区精确边界刻度（左右各 265px）
        const topB = ey - 88, botB = ey + 70;
        for (let lx = ex - 265; lx <= ex + 265; lx += 14) {
          rectPx(g, lx, topB, 7, 3, '#c89c58');
          rectPx(g, lx, botB, 7, 3, '#c89c58');
        }
      }
    }
  }

  // 小型像素名牌（画在灵体头顶：宗罪主色小块 + 名字 + 所属玩家红/蓝方标），硬边无圆角。
  function drawAssistNameTag(g, text, x, y, accent, ownerSide) {
    g.save();
    g.font = 'bold 11px "Microsoft YaHei", sans-serif';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    const w = Math.round(g.measureText(text).width) + 26;
    const bx = Math.round(x - w * 0.5), by = Math.round(y);
    boxPx(g, bx, by - 8, w, 16, '#fbf3df');
    rectPx(g, bx + 3, by - 4, 8, 8, ownerSide === 1 ? '#c43d2b' : (ownerSide === 2 ? '#2e5aa8' : accent));
    rectPx(g, bx + 13, by - 4, 3, 8, accent);
    g.fillStyle = '#2d1f2e';
    g.fillText(text, bx + 20 + (w - 26) * 0.5, by + 1);
    g.restore();
  }

  // 七宗罪灵体本体、专属场效与召唤者抬手星印
  function drawAssists(g, now) {
    if (!wasm || typeof wasm.get_assist !== 'function') return;
    for (let o = 0; o < 2; o++) {
      const ownerSide = (state.matchMode === 'ai' && o === 1) ? 2 : o;
      const castT = wasm.get_assist(o, 10);
      const active = wasm.get_assist(o, 0) > 0.5;
      const selSin = Math.floor(wasm.get_assist(o, 1)) % 7;
      const snSel = SINS[selSin] || SINS[0];

      // 1) 召唤抬手结印星印（0.24s 前摇，在召唤者头顶上方显示旋转星印、进度条与宗罪色）
      if (castT > 0) {
        const sxp = Math.round(playerScreen(o).x);
        const topP = playerScreen(o).top;
        const cy0 = topP - 30;
        const prg = clamp(1 - castT / 0.24, 0, 1);
        g.save();
        // 地面召唤小法阵
        const gy = Math.round(GROUND_Y - pv(o, P.Y) + 4);
        pxEllipseRing(g, sxp, gy, 32 + Math.round(prg * 10), 9, snSel.color, 3);
        // 头顶旋转星印
        pxRing(g, sxp, cy0, 16, COLORS.outline, 6);
        pxRing(g, sxp, cy0, 16, snSel.color, 2);
        pxStar(g, sxp, cy0, 14 * prg + 4, 6, 5, now / 120, snSel.hi, COLORS.outline);
        for (let q = 0; q < 4; q++) {
          const a = q * Math.PI * 0.5 + now / 150;
          rectPx(g, Math.round(sxp + Math.cos(a) * 24) - 2, Math.round(cy0 + Math.sin(a) * 14) - 2, 4, 4, snSel.color);
        }
        // 抬手进度小条
        boxPx(g, sxp - 22, cy0 - 25, 44, 6, '#3a2f3d');
        rectPx(g, sxp - 20, cy0 - 23, Math.round(40 * prg), 2, snSel.color);
        drawAssistNameTag(g, snSel.name + '召唤', sxp, cy0 - 38, snSel.color, ownerSide);
        g.restore();
      }

      if (!active) continue;
      const sin = Math.floor(wasm.get_assist(o, 11));
      const sn = SINS[sin] || snSel;
      const ex = Math.round(STAGE_CX + wasm.get_assist(o, 2));
      const ey = Math.round(GROUND_Y - wasm.get_assist(o, 3));
      const face = wasm.get_assist(o, 4) >= 0 ? 1 : -1;
      const st = Math.floor(wasm.get_assist(o, 7));
      const stT = wasm.get_assist(o, 5);
      const stDur = Math.max(0.01, wasm.get_assist(o, 6));
      const prog = clamp(wasm.get_assist(o, 12), 0, 1);
      const rigType = 28 + sin;

      // 灵体下方悬浮/落地小光环与影子
      if (sin === 2) {
        pixelEllipse(g, ex, ey + 3, 26, 6, '#3a2f3d');
      } else {
        pxEllipseRing(g, ex, ey + 4, 22, 6, sn.color, 2);
        pixelEllipse(g, ex, ey + 4, 14, 3, sn.hi);
      }

      // 选择骨骼姿态与动作节奏
      let poseName = 'IDLE0';
      let dy = 0;
      if (sin === 0) {
        poseName = st === 0 ? 'ULT_W' : 'ULT_FIRE';
        if (st === 1) dy = Math.round(Math.min(6, stT * 40));
      } else if (sin === 1) {
        poseName = st === 0 ? (stT < 0.16 ? 'CAST_W' : 'CAST_FIRE') : 'IDLE0';
        dy = Math.round(Math.sin(now / 140) * 3);
      } else if (sin === 2) {
        if (st === 0) poseName = 'ULT_W';
        else if (st === 1) poseName = 'RUN' + (Math.floor(now / 48) % 4);
        else poseName = 'IDLE1';
      } else if (sin === 3) {
        poseName = 'IDLE1';
        dy = Math.round(Math.sin(now / 320) * 3);
      } else if (sin === 4) {
        poseName = st === 0 && stT > 0.2 ? 'ULT_FIRE' : 'ULT_W';
        dy = Math.round(Math.sin(now / 180) * 2);
      } else if (sin === 5) {
        poseName = st === 0 ? 'CAST_W' : (st < 3 ? 'CAST_FIRE' : 'IDLE0');
      } else {
        poseName = st === 0 ? 'CAST_W' : (st === 1 && stT < 0.25 ? 'CAST_FIRE' : 'IDLE0');
        dy = Math.round(Math.sin(now / 200) * 3);
      }

      // 灵体背侧属性细节（按宗罪不同元素装饰，不做无关堆砌）
      g.save();
      // 嫉妒灵体背后蛇形纹披风与瞬间传送残影
      if (sin === 1 && st === 0 && stT < 0.22) {
        const rr = Math.round(44 * (1 - stT / 0.22) + 8);
        pxRing(g, ex, ey - 38, rr, '#34b88a', 3);
        pxRing(g, ex, ey - 38, Math.round(rr * 0.6), '#baf5d9', 2);
      }
      // 暴怒冲撞：高速向后拉出的橙红速度线与脚后扬尘
      if (sin === 2 && st === 1) {
        for (let q = 0; q < 7; q++) {
          const lx = ex - face * (34 + q * 14 + ((Math.floor(now / 20) + q * 7) % 12));
          const ly = ey - 12 - (q % 5) * 14;
          pxLine(g, lx, ly, lx - face * 28, ly, q % 2 ? '#ff8b4a' : '#ffd09e', q % 3 === 0 ? 4 : 3);
        }
        for (let q = 0; q < 5; q++) {
          const dx = ex - face * (30 + ((Math.floor(now / 28) * 7 + q * 19) % 56));
          drawEnergyOrb(g, dx, ey - 4 - (q % 3) * 5, 6 - (q % 2), '#c98b5a', '#f0cfa0', '#ffffff');
        }
        // 冲刺前锋楔形冲击线（前方不遮本体，提示冲撞危险区）
        pxLine(g, ex + face * 36, ey - 44, ex + face * 54, ey - 32, '#d94b2b', 4);
        pxLine(g, ex + face * 36, ey - 20, ex + face * 54, ey - 32, '#d94b2b', 4);
      } else if (sin === 2 && st === 0) {
        // 暴怒咆哮蓄势：红色咆哮波圈与头顶怒火爆纹
        pxRing(g, ex, ey - 36, Math.round(26 + prog * 32), '#d94b2b', 3);
        pxStar(g, ex, ey - 98, 12, 5, 5, now / 70, '#ff6b35', COLORS.outline);
      }

      // 主灵体骨骼动画绘制（原生 80x80 硬边像素骨架）
      drawFighterRig(g, rigType, ex, ey, face, { fi: FP(poseName), dx: 0, dy: dy }, {});

      // 主灵体前方 / 上方的宗罪专属粒子与装置
      const hx = ex + face * 28, hy = ey - 46;
      if (sin === 0) {
        // 傲慢举剑金紫圣环
        pxRing(g, ex - face * 6, ey - 64, 22 + Math.round(Math.sin(now / 120) * 2), '#e4d4ff', 2);
        if (st === 1) {
          pxLine(g, ex, ey - 74, ex + face * 18, ey - 108, '#f2c84b', 5);
          pxShape(g, [[ex + face * 22, ey - 118], [ex + face * 8, ey - 102], [ex + face * 24, ey - 100]], '#f2ecff', COLORS.outline);
        }
      } else if (sin === 1 && st === 0) {
        // 嫉妒蛇镖发射蓄力绿星
        pxRing(g, hx, hy, Math.round(8 + prog * 12), '#34b88a', 3);
        pxStar(g, hx, hy, 9, 4, 4, now / 60, '#baf5d9', COLORS.outline);
      } else if (sin === 3) {
        // 懒惰：漂浮 Z 字气泡与梦雾软控云块（限高不遮角色头部）
        for (let q = 0; q < 3; q++) {
          const ph = ((now / 1400) + q * 0.33) % 1;
          const zx = ex - face * 10 + q * 14 + Math.sin(ph * 6 + q) * 6;
          const zy = ey - 86 - ph * 44;
          drawMiniZ(g, zx, zy, ph < 0.5 ? 1 : 2, '#7f9be6');
        }
        if (st === 1) {
          // 梦雾云朵（128px 半宽精确对应减速盒宽度，淡色实块低透明度叠加在角色外侧，透明度 0.20）
          const fadeIn = clamp(stT / 0.25, 0, 1);
          const fadeOut = clamp((stDur - stT) / 0.35, 0, 1);
          g.save();
          g.globalAlpha = 0.22 * fadeIn * fadeOut;
          const cloudPts = [
            [-108, -24, 28], [-74, -44, 32], [-32, -56, 30], [12, -52, 34], [56, -44, 30], [96, -26, 28],
            [-96, 4, 32], [-46, 10, 34], [4, 12, 34], [54, 8, 32], [104, 4, 28],
          ];
          for (const [ox, oy, cr] of cloudPts) {
            pixelDisc(g, ex + ox + Math.round(Math.sin(now / 600 + ox) * 4), ey - 34 + oy, cr, qMod(ox) ? '#6d88d8' : '#9bb2f2');
          }
          g.restore();
          // 梦雾外围两道虚线框（精确标出减速区域横向 ±128px）
          const lx0 = ex - 128, lx1 = ex + 128;
          for (let yy = ey - 66; yy < ey + 52; yy += 10) {
            rectPx(g, lx0, yy, 2, 5, '#7f9be6');
            rectPx(g, lx1, yy, 2, 5, '#7f9be6');
          }
        }
      } else if (sin === 4) {
        // 贪婪：环绕身体的点金旋转金币环与抛币金光轨迹
        for (let q = 0; q < 4; q++) {
          const a = now / 260 + q * (Math.PI * 0.5);
          const cx0 = ex + Math.cos(a) * 32;
          const cy0 = ey - 48 + Math.sin(a) * 14;
          rectPx(g, cx0 - 4, cy0 - 5, 8, 10, COLORS.outline);
          rectPx(g, cx0 - 2, cy0 - 3, 4, 6, '#e8b830');
          rectPx(g, cx0 - 1, cy0 - 2, 2, 3, '#fff0a8');
        }
        if (st === 0 && stT > 0.18 && stT < 0.55) {
          for (let q = 0; q < 5; q++) {
            const tx = ex + face * (14 + q * 10);
            const ty = ey - 60 - Math.sin((q / 5) * Math.PI) * 28;
            pxStar(g, tx, ty, 6, 2, 4, now / 80, '#ffe680', '#d8a828');
          }
        }
      } else if (sin === 5) {
        if (st === 0) {
          // 暴食漩涡：向嘴心（ex + face*22, ey - 34）汇聚的多层旋涡弧线与水平吸流
          const mx = ex + face * 22, my = ey - 30;
          for (let ring = 0; ring < 3; ring++) {
            const rr = 48 + ring * 34 - ((stT * 140) % 34);
            pxRing(g, mx, my, Math.max(10, Math.round(rr)), ring % 2 ? '#c89c58' : '#6b4c2a', 3);
          }
          // 水平向内的流线（从 ±240px 两侧往中心拉）
          for (let side = -1; side <= 1; side += 2) {
            for (let ln = 0; ln < 4; ln++) {
              const yl = my - 32 + ln * 20;
              const ph = ((stT * 2.6 + ln * 0.27) % 1);
              const xOuter = mx + side * (230 - ph * 150);
              pxLine(g, xOuter, yl, xOuter - side * 32, yl + (ln % 2 ? 2 : -2), ln % 2 ? '#d9b57a' : '#8f6a38', 3);
            }
          }
          // 巨口外圈与尖牙环
          pxRing(g, mx, my, 26 + Math.round(Math.sin(now / 70) * 2), '#3d2616', 6);
          pxRing(g, mx, my, 26, '#8f6a38', 3);
        } else {
          // 吐息阶段：嘴前橙褐喷吐锥波，后阶段逐渐消散
          const sp = st === 1 ? Math.max(0, 1 - stT / 0.45) : 0.3;
          if (sp > 0.05) {
            pxShape(g, [
              [hx + face * 4, hy - 14 * sp],
              [hx + face * (70 * sp + 20), hy - 26 * sp],
              [hx + face * (86 * sp + 20), hy],
              [hx + face * (70 * sp + 20), hy + 26 * sp],
              [hx + face * 4, hy + 14 * sp],
            ], '#9e743e', COLORS.outline);
            pxLine(g, hx, hy, hx + face * (64 * sp + 14), hy, '#f2d49e', 4);
          }
        }
      } else if (sin === 6) {
        // 色欲：散发粉红爱心粒子，抬手期三颗心矢围绕掌心汇聚
        if (st === 0) {
          for (let q = 0; q < 3; q++) {
            const a = now / 110 + q * (Math.PI * 2 / 3);
            const rr = Math.round(24 - prog * 14);
            drawPixelHeart(g, hx + Math.cos(a) * rr, hy + Math.sin(a) * rr * 0.8, 1, '#e04b7c', COLORS.outline);
          }
        } else {
          for (let q = 0; q < 2; q++) {
            const ph = ((now / 1200) + q * 0.5) % 1;
            drawPixelHeart(g, ex + (q === 0 ? -22 : 24) + Math.sin(ph * 5) * 5, ey - 66 - ph * 36, 1, '#e86b9e', COLORS.outline);
          }
        }
      }

      drawAssistNameTag(g, sn.name, ex, ey - 108, sn.color, ownerSide);
      g.restore();
    }

    // 玩家软控状态头顶小图标：slow_t（减速蓝泡 / 沙漏）与 no_dash_t（禁瞬步爱心锁）
    for (let i = 0; i < 2; i++) {
      const slowT = wasm.get_player(i, 50);
      const noDashT = wasm.get_player(i, 51);
      if (slowT > 0.02 || noDashT > 0.02) {
        const ps = playerScreen(i);
        const pyTop = playerScreen(i).top - 12;
        const px0 = Math.round(ps.x);
        if (slowT > 0.02) {
          drawBubblePixel(g, px0 - (noDashT > 0.02 ? 12 : 0), pyTop, 6, '#8fb0f5');
        }
        if (noDashT > 0.02) {
          drawPixelHeart(g, px0 + (slowT > 0.02 ? 10 : 0), pyTop - 4, 1, '#e04b7c', COLORS.outline);
          // 小斜杠表示禁瞬步
          pxLine(g, px0 + (slowT > 0.02 ? 4 : -6), pyTop - 2, px0 + (slowT > 0.02 ? 16 : 6), pyTop - 11, COLORS.outline, 3);
        }
      }
    }
  }

  function qMod(n) { return (Math.abs(n) % 2) === 0; }

  function drawMiniZ(g, x, y, size, col) {
    const u = Math.max(2, size * 2);
    const pts = [
      [0, 0], [1, 0], [2, 0],
      [2, 1], [1, 2], [0, 3],
      [0, 4], [1, 4], [2, 4],
    ];
    for (const [ox, oy] of pts) {
      rectPx(g, x + ox * u, y + oy * u, u, u, col);
    }
  }

  // 贪婪抛出的能量金币拾取物（双方触碰拾取 +12 能量，直接进 energy 不走人类 2 倍加成）
  function drawPickups(g, now) {
    if (!wasm || typeof wasm.get_pickup !== 'function') return;
    for (let k = 0; k < 12; k++) {
      if (wasm.get_pickup(k, 0) < 0.5) continue;
      const x = Math.round(STAGE_CX + wasm.get_pickup(k, 1));
      const y = Math.round(GROUND_Y - wasm.get_pickup(k, 2));
      const life = wasm.get_pickup(k, 3);
      const age = wasm.get_pickup(k, 4);
      const landed = wasm.get_pickup(k, 5) > 0.5;
      if (life < 1.1 && Math.floor(now / 95) % 2 === 0) continue; // 临期闪烁提示

      // 翻转动画：用宽度压缩表现硬边像素硬币自转
      const spin = Math.cos(age * 8);
      const halfW = Math.max(2, Math.round(Math.abs(spin) * 9));
      // 地面投影与拾取提示环
      if (landed) {
        pxEllipseRing(g, x, GROUND_Y + 4, 18 + (Math.floor(now / 160) % 2) * 3, 5, '#d8a828', 2);
      }
      pixelEllipse(g, x, GROUND_Y + 3, Math.max(5, halfW + 2), 3, '#3a2f3d');

      // 金币本体（外深金描边、黄铜面、亮金高光、中心竖纹徽记）
      boxPx(g, x - halfW, y - 11, halfW * 2, 22, '#e8b830');
      if (halfW >= 5) {
        const innerW = Math.max(2, halfW - 4);
        rectPx(g, x - innerW, y - 8, innerW, 5, '#fff0a8');
        // 五角小方星徽记
        rectPx(g, x - 2, y - 3, 4, 7, '#b07c18');
        rectPx(g, x - 4, y - 1, 8, 3, '#b07c18');
        rectPx(g, x - 1, y - 2, 2, 4, '#ffe680');
      } else {
        rectPx(g, x - 1, y - 7, 2, 14, '#fff0a8');
      }
      if (landed && halfW > 8 && Math.floor(now / 240) % 2 === 0) {
        pxStar(g, x - halfW - 3, y - 12, 6, 2, 4, 0, '#fff6c8', COLORS.outline);
      }
    }
  }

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
    const maxR = Math.min(84, Math.max(14, r));
    const rad = Math.max(6, Math.round(maxR * (0.32 + 0.72 * p)));
    pxRing(g, x, y, rad + 3, COLORS.outline, 5);
    pxRing(g, x, y, rad, tag >= 2 ? fx.hi : fx.main, 3);
    // 6 颗短小外溅火星线（细短线，不围成大菱形法阵，避免糊住地面法阵巨物）
    for (let j = 0; j < 6; j++) {
      const a = (j / 6) * Math.PI * 2 + idx * 0.43;
      const d0 = rad + 4, d1 = rad + Math.round(14 - 8 * p);
      pxLine(g, x + Math.cos(a) * d0, y + Math.sin(a) * d0, x + Math.cos(a) * d1, y + Math.sin(a) * d1, j % 2 ? COLORS.cream : fx.hi, p > 0.72 ? 2 : 3);
    }
    if (p < 0.28) drawSparkleCross(g, x, y, Math.max(5, Math.round(maxR * 0.3 * (1 - p / 0.28))), COLORS.cream, fx.hi);
    if (idx === 5) {
      drawButterflyBurst(g, x, y, Math.max(r, 28), prog, idx);
      return;
    }
    {
      const bp = clamp(prog, 0, 1);
      const mid = pickBurstMotif(idx, tag);
      const mfx = fx || TYPE_FX[idx % 28] || TYPE_FX[0];
      for (let q = 0; q < 10; q++) {
        const a = q * Math.PI / 5 + (tag || 0) * 0.4 + idx * 0.17;
        const dist = Math.max(16, r) * (0.35 + bp * 1.75);
        const bx = Math.round(x + Math.cos(a) * dist);
        const by = Math.round(y + Math.sin(a) * dist * 0.85);
        g.save();
        g.globalAlpha = clamp(1 - bp * 1.05, 0, 1);
        g.translate(bx, by);
        drawMotifIcon(g, mid, Math.max(6, 12.5 * (1 - bp * 0.32)), bp * 3, Math.cos(a) * 100, 0, mfx, { dir: Math.cos(a) >= 0 ? 1 : -1 });
        g.restore();
      }
    }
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
      pxEllipseRing(g, x, groundY, rX, rY, idx === 13 && tag <= 1 ? COLORS.brassHi : fx.main, 3);
      pxEllipseRing(g, x, groundY, Math.round(rX * (1.34 - 0.42 * wp)), Math.max(4, Math.round(rY * (1.34 - 0.42 * wp))), fx.hi, 2);
      pixelEllipse(g, x, groundY, Math.round(rX * (0.28 + 0.42 * wp)), Math.max(3, Math.round(rY * (0.28 + 0.42 * wp))), wp > 0.7 ? fx.hi : fx.trail);
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2 + age * 3.2;
        rectPx(g, x + Math.cos(a) * (rX - 5) - 2, groundY + Math.sin(a) * (rY - 1) - 2, 4, 4, i % 2 ? COLORS.cream : fx.hi);
      }
      for (let ly = groundY - 12; ly > groundY - 108; ly -= 13) rectPx(g, x - 1, ly - 6, 3, 6, wp > 0.6 ? fx.hi : fx.trail);
      const oy = Math.round(groundY - 128 + wp * 70 + Math.sin(age * 20) * 2);
      if (idx !== 13 && tag <= 1) {
        const wid = (GROUND_MOTIFS[idx] && GROUND_MOTIFS[idx][tag === 1 ? 1 : 0]) || AIR_MOTIFS[idx % 28][0];
        g.save(); g.translate(x, oy);
        drawMotifIcon(g, wid, Math.round(10 + wp * 5), age, 0, 0, fx, { dir: 1 });
        g.restore();
      } else {
        pixelDiamondMark(g, x, oy, Math.round(7 + wp * 4), fx.main, COLORS.outline);
        drawSparkleCross(g, x, oy, 6, fx.hi, COLORS.cream);
      }
      return;
    }

    const at = age - warnT;
    // 四技小法阵（如 ISFP 颜料滩）：画地面主题湿颜料池，不立巨型纪念碑。
    if (idx === 13 && tag <= 1) {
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
    if (tag <= 1) {
      drawSmallBranchZone(g, x, groundY, rX, rY, at, idx, tag, fx, now, remLife);
      return;
    }

    g.save();
    const fade = remLife > 0 && remLife < 0.13 ? Math.max(0.25, remLife / 0.13) : 1;
    g.globalAlpha = fade;
    // 地面法阵纹章：深色底纹 + 主题色内环 + 细亮外环 + 8 枚小刻度点，克制不抢巨物轮廓
    pixelEllipse(g, x, groundY, rX + 1, rY + 1, COLORS.outline);
    pixelEllipse(g, x, groundY, rX - 2, Math.max(4, rY - 1), '#3a3142');
    pixelEllipse(g, x, groundY, Math.round(rX * 0.72), Math.max(3, Math.round(rY * 0.72)), '#4a3f58');
    pxEllipseRing(g, x, groundY, rX - 4, Math.max(4, rY - 2), fx.main, 2);
    pxEllipseRing(g, x, groundY, rX - 1, Math.max(4, rY - 1), fx.hi, 2);
    pxEllipseRing(g, x, groundY, Math.round(rX * 0.56), Math.max(3, Math.round(rY * 0.56)), fx.hi, 2);
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * Math.PI * 2 + age * 1.6;
      rectPx(g, x + Math.cos(a) * rX * 0.74 - 2, groundY + Math.sin(a) * rY * 0.74 - 2, 4, 4, k % 2 ? fx.hi : COLORS.cream);
    }

    if (at < 0.12) {
      const sp = 1 + (at / 0.12) * 0.32;
      pxEllipseRing(g, x, groundY, Math.round(rX * sp), Math.round(rY * sp), COLORS.cream, 3);
    }

    // 主题巨物从法阵中拔地而起（前 0.22s 上托升出地面，地面以下裁剪，不压扁变形）
    const riseT = clamp(at / 0.22, 0, 1);
    const easeRise = 1 - (1 - riseT) * (1 - riseT);
    g.save();
    g.beginPath();
    g.rect(x - 240, groundY - 240, 480, 240);
    g.clip();
    drawUltMonument(g, x, groundY + Math.round((1 - easeRise) * 140), idx, tag, fx, age, at, now);
    g.restore();
    g.restore();
  }

  // 28 座极意/超杀主题立体巨物（局部原点位于地面中心，向上伸展至 -150 左右）
  function drawUltMonument(g, x, groundY, idx, tag, fx, age, at, now) {
    g.save();
    g.translate(Math.round(x), Math.round(groundY));
    const sc = tag === 2 ? 0.72 : 1.0;
    g.scale(sc, sc);
    switch (idx) {
      case 0: {
        // INTJ 经纬棋柱：紫铜棋柱 + 顶端棋王 + 左右悬浮马/象 + 经纬光环
        const fl = Math.sin(age * 4) * 4;
        boxPx(g, -40, -18, 80, 18, '#3f2e56', COLORS.outline);
        boxPx(g, -30, -30, 60, 14, '#5c4478', COLORS.outline);
        pxLine(g, -38, -14, 38, -14, COLORS.brassHi, 3);
        boxPx(g, -18, -98, 36, 70, '#4b3766', COLORS.outline);
        rectPx(g, -12, -96, 4, 66, '#8f76b8');
        rectPx(g, -2, -96, 3, 66, '#e4c670');
        rectPx(g, 8, -96, 4, 66, '#6f5694');
        boxPx(g, -26, -102, 52, 8, '#e4c670', COLORS.outline);
        boxPx(g, -24, -34, 48, 6, '#e4c670', COLORS.outline);
        pxEllipseRing(g, 0, -64, 30, 8, COLORS.brassHi, 2);
        g.save(); g.translate(0, -100); drawChessIconPx(g, 'king', 24, false); g.restore();
        g.save(); g.translate(Math.round(-44), Math.round(-70 + fl)); drawChessIconPx(g, 'knight', 13, true); g.restore();
        g.save(); g.translate(Math.round(44), Math.round(-74 - fl)); drawChessIconPx(g, 'bishop', 12, false); g.restore();
        if (tag === 3) {
          pxEllipseRing(g, 0, -134, 44, 11, COLORS.brassHi, 3);
          pxEllipseRing(g, 0, -134, 34, 8, COLORS.cream, 2);
        }
        drawSparkleCross(g, -38, -112 + Math.round(fl), 5, COLORS.cream, '#e4c670');
        drawSparkleCross(g, 40, -122 - Math.round(fl), 5, COLORS.cream, '#e4c670');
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
        // ENTP 诡辩扩音巨号：黄铜紫边大号口斜指前方 + 号身引号徽记 + 右侧三圈弧形声浪（无包裹圆环）
        boxPx(g, -36, -18, 72, 18, '#5d3c6b');
        boxPx(g, -10, -64, 20, 48, '#7a4f8c');
        g.save();
        g.translate(-10, -90);
        g.rotate(-0.18);
        boxPx(g, -42, -14, 16, 28, '#7a4f8c');
        pxShape(g, [[-28, -15], [24, -38], [24, 38], [-28, 15]], '#d9c8dd', COLORS.outline);
        pxPoly(g, [[-24, -11], [20, -30], [20, -10], [-24, 2]], '#fbf3df');
        pxShape(g, [[22, -40], [36, -44], [36, 44], [22, 40]], '#e4c670', COLORS.outline);
        boxPx(g, -22, 12, 12, 24, '#5d3c6b');
        drawMiniQuoteGlyph(g, -4, 2, 1.9, '#7a4f8c');
        g.restore();
        for (let k = 0; k < 3; k++) {
          const R = Math.round(24 + k * 15 + ((age * 26) % 14) * 0.5);
          const pts = [];
          for (let q = -2; q <= 2; q++) {
            const a = q * 0.27;
            pts.push([Math.round(34 + Math.cos(a) * R), Math.round(-94 + Math.sin(a) * R)]);
          }
          pxRibbon(g, pts, 5, k % 2 ? COLORS.brassHi : '#9b6bb0', k === 0 ? COLORS.cream : null);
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
        // INFP 蝶舞梦境圣坛：正面大灵蝶圣像 + 六色小灵蝶环绕 + 鳞粉光尘（绝无花瓣）
        pxEllipseRing(g, 0, -4, 62, 15, COLORS.outline, 6);
        pxEllipseRing(g, 0, -4, 62, 15, '#e88ab0', 3);
        pxEllipseRing(g, 0, -4, 46, 11, COLORS.cream, 2);
        pxShape(g, [[-36, -8], [-26, -30], [26, -30], [36, -8]], '#6f4f68', COLORS.outline);
        pxLine(g, -28, -24, 28, -24, '#e4c670', 4);
        // 圣坛中央正面大灵蝶
        g.save();
        g.translate(0, Math.round(-88 + Math.sin(age * 3) * 3));
        drawFrontButterflyPx(g, 34, '#f2a7cb', '#c87a9e', 0.5 + 0.5 * Math.sin(age * 10), COLORS.cream);
        g.restore();
        // 环绕小灵蝶
        const colsB = [['#5aa6d8', '#3878b0'], ['#f2c14e', '#c98e24'], ['#a886d8', '#7452a8'], ['#7cc8a8', '#4a9678'], ['#eea6c2', '#c87a9e'], ['#f2c14e', '#c98e24']];
        for (let q = 0; q < 6; q++) {
          const a = age * 1.8 + q * Math.PI / 3;
          const bx = Math.cos(a) * 54, by = -76 + Math.sin(a) * 26;
          g.save();
          g.translate(Math.round(bx), Math.round(by));
          drawFrontButterflyPx(g, 10, colsB[q][0], colsB[q][1], 0.5 + 0.5 * Math.sin(age * 14 + q), COLORS.cream);
          g.restore();
        }
        for (let q = 0; q < 5; q++) {
          const t = (age * 0.9 + q * 0.2) % 1;
          pxStar(g, Math.round(Math.sin(q * 2.3 + age) * 44), Math.round(-24 - t * 112), 4, 1.6, 4, age * 4 + q, COLORS.cream, null);
        }
        break;
      }
      case 6: {
        // ENFJ 圣剑天国圣坛：倒插巨型金圣剑 + 两侧光翼羽片 + 祖母绿宝石剑首
        boxPx(g, -44, -16, 88, 16, '#2f5c46', COLORS.outline);
        boxPx(g, -32, -28, 64, 14, '#4f7f5c', COLORS.outline);
        pxLine(g, -40, -12, 40, -12, COLORS.brassHi, 3);
        // 光翼羽片
        for (const s of [-1, 1]) {
          pxShape(g, [[s * 10, -74], [s * 48, -118], [s * 64, -122], [s * 46, -84], [s * 14, -58]], '#f5dc72', COLORS.outline);
          pxShape(g, [[s * 12, -62], [s * 52, -88], [s * 62, -86], [s * 40, -62], [s * 14, -50]], '#fff6d8', COLORS.outline);
          pxShape(g, [[s * 14, -50], [s * 46, -58], [s * 52, -54], [s * 28, -42], [s * 12, -42]], '#5c8a6a', COLORS.outline);
        }
        if (tag === 3) pxRing(g, 0, -92, 58, COLORS.brassHi, 3);
        // 倒插圣剑剑身（尖向下入台，护手在上）
        pxShape(g, [[-16, -114], [16, -114], [12, -48], [0, -24], [-12, -48]], '#fff6d8', COLORS.outline);
        pxPoly(g, [[-12, -112], [-2, -112], [-2, -40], [-8, -46]], '#f0d67a');
        pxLine(g, 0, -112, 0, -28, '#d8a828', 3);
        // 十字护手
        pxShape(g, [[-42, -126], [-18, -122], [18, -122], [42, -126], [38, -114], [14, -110], [-14, -110], [-38, -114]], '#e4c670', COLORS.outline);
        pixelDisc(g, 0, -117, 7, '#d9482b');
        pixelDisc(g, -2, -119, 3, COLORS.cream);
        // 剑柄与祖母绿顶珠
        boxPx(g, -7, -148, 14, 28, '#3f7a5c', COLORS.outline);
        for (let q = 0; q < 3; q++) pxLine(g, -6, -142 + q * 8, 6, -146 + q * 8, COLORS.brassHi, 2);
        pixelDisc(g, 0, -154, 11, COLORS.outline);
        pixelDisc(g, 0, -154, 8, '#4fb88c');
        pixelDisc(g, -3, -157, 3, COLORS.cream);
        drawSparkleCross(g, 0, -154, 16, COLORS.cream, COLORS.brassHi);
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
        // ESTJ 精钢巨尺碑：红头入地的巨型铁尺 + 交叉戒尺 + 裁决环
        pxEllipseRing(g, 0, -4, 64, 15, COLORS.outline, 6);
        pxEllipseRing(g, 0, -4, 64, 15, '#c44a36', 3);
        boxPx(g, -36, -20, 72, 18, '#7c3a36', COLORS.outline);
        pxLine(g, -32, -14, 32, -14, COLORS.brassHi, 3);
        // 左右交叉小界尺
        g.save(); g.translate(-34, -68); g.rotate(0.44); drawRulerPx(g, 62, '#3f6073', '#e4c670', '#c44a36'); g.restore();
        g.save(); g.translate(34, -68); g.rotate(-0.44); drawRulerPx(g, 62, '#3f6073', '#e4c670', '#c44a36'); g.restore();
        // 主巨尺（+90 度旋转使红端入地、刻度朝上）
        g.save();
        g.translate(0, -68);
        g.rotate(Math.PI / 2);
        drawRulerPx(g, 126, '#5f748c', '#e4c670', '#c44a36');
        g.restore();
        pxEllipseRing(g, 0, -48, 28, 7, COLORS.brassHi, 2);
        drawSparkleCross(g, 0, -134, 12, COLORS.cream, COLORS.brassHi);
        if (tag === 3) pxEllipseRing(g, 0, -84, 46, 13, COLORS.cream, 2);
        break;
      }
      case 11: {
        // ESFJ 三层皇家草莓蛋糕塔：瓷盘底座 + 三层裱花蛋糕 + 草莓 + 三根金蜡烛与糖霜星
        pixelEllipse(g, 0, -4, 66, 14, COLORS.outline);
        pixelEllipse(g, 0, -5, 62, 11, COLORS.cream);
        pxEllipseRing(g, 0, -5, 62, 11, COLORS.brassHi, 3);
        // 底层蛋糕
        boxPx(g, -50, -46, 100, 42, '#f3cf7a', COLORS.outline);
        rectPx(g, -46, -34, 92, 4, '#fff7e6');
        pixelEllipse(g, 0, -46, 50, 12, '#fff7e6');
        pxEllipseRing(g, 0, -46, 50, 12, COLORS.outline, 3);
        for (let q = -3; q <= 3; q++) {
          pixelDisc(g, q * 14, -34, 6, COLORS.outline);
          pixelDisc(g, q * 14, -34, 4, '#d9482b');
        }
        // 中层蛋糕
        boxPx(g, -35, -82, 70, 34, '#f7dc92', COLORS.outline);
        rectPx(g, -32, -70, 64, 4, '#fff7e6');
        pixelEllipse(g, 0, -82, 35, 10, '#fff7e6');
        pxEllipseRing(g, 0, -82, 35, 10, COLORS.outline, 3);
        for (let q = -2; q <= 2; q++) pixelDisc(g, q * 13, -74, 4.5, '#d9482b');
        // 顶层草莓奶油小蛋糕
        boxPx(g, -22, -110, 44, 28, '#f2b6cb', COLORS.outline);
        pixelEllipse(g, 0, -110, 22, 7, '#fff7e6');
        pxEllipseRing(g, 0, -110, 22, 7, COLORS.outline, 2);
        pixelDisc(g, 0, -115, 7, '#d9482b');
        // 三根金蜡烛与火苗
        for (const cx of [-12, 12]) {
          boxPx(g, cx - 2, -126, 5, 15, COLORS.cream, COLORS.outline);
          pxStar(g, cx, -130, 6, 2.5, 4, 0, '#ffd76e', COLORS.outline);
        }
        boxPx(g, -3, -136, 6, 24, COLORS.cream, COLORS.outline);
        pxStar(g, 0, Math.round(-141 + Math.sin(age * 18) * 1.5), 9, 3.5, 4, age * 3, '#ffd76e', COLORS.outline);
        // 环绕糖霜星
        for (let q = 0; q < 4; q++) {
          const a = age * 2.4 + q * Math.PI * 0.5;
          g.save();
          g.translate(Math.round(Math.cos(a) * 56), Math.round(-96 + Math.sin(a) * 16));
          drawMotifIcon(g, 'frost_star', 7, age + q, 0, 0, fx, { dir: 1 });
          g.restore();
        }
        break;
      }
      case 12: {
        // ISTP 合金电钻巨阵：黄铜钻夹头底座 + 耸立大麻花钻 + 两侧咬合副钻 + 高速破风环（零螺母齿轮）
        pxEllipseRing(g, 0, -4, 62, 14, COLORS.outline, 6);
        pxEllipseRing(g, 0, -4, 62, 14, '#c8a44e', 3);
        boxPx(g, -42, -22, 84, 20, '#c8a44e', COLORS.outline);
        boxPx(g, -24, -30, 48, 12, '#8d96a3', COLORS.outline);
        rectPx(g, -18, -28, 36, 3, COLORS.cream);
        // 两侧斜向副钻
        g.save(); g.translate(-38, -28); g.rotate(-Math.PI / 2 + 0.48); drawDrillBitPx(g, 66, '#8d96a3', '#eef3f8', '#c8a44e', age * 24); g.restore();
        g.save(); g.translate(38, -28); g.rotate(-Math.PI / 2 - 0.48); drawDrillBitPx(g, 66, '#8d96a3', '#eef3f8', '#c8a44e', age * 24); g.restore();
        // 中央主钻头（竖立朝上）
        g.save();
        g.translate(0, -88);
        g.rotate(-Math.PI / 2);
        drawDrillBitPx(g, 122, '#c8d2dc', '#ffffff', '#e4c670', age * 28);
        g.restore();
        // 高速旋转破风细环
        const sw = Math.sin(age * 16) * 8;
        pxEllipseRing(g, Math.round(sw), -90, 38, 66, fx.hi, 2);
        pxEllipseRing(g, -Math.round(sw), -96, 46, 74, COLORS.brassHi, 2);
        drawSparkleCross(g, -50, -96, 7, COLORS.cream, '#e4c670');
        drawSparkleCross(g, 52, -108, 7, COLORS.cream, '#e4c670');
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
        // ESTP 尾鳍烈焰星芒滑板：双层金红星芒垫底 + 加宽大滑板侧视斜贯正中（板底双轮与尾焰清晰分离）
        pxStar(g, 0, -80, 50, 23, 12, age * 0.8, '#f5c231', COLORS.outline);
        pxStar(g, 0, -80, 30, 13, 8, -age * 1.2, '#c4432b', COLORS.outline);
        for (let k = 0; k < 3; k++) pxLine(g, -88, -78 - k * 11, -52, -90 - k * 11, k % 2 ? '#f5c231' : COLORS.cream, 4);
        g.save();
        g.translate(16, -108);
        g.rotate(-0.28);
        drawSkateboardPx(g, 44, true);
        g.restore();
        drawSparkleCross(g, 74, -142, 10, COLORS.cream, '#f5c231');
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
        // 金牛 黄金圣坛神牛徽：三层黄金阶梯圣坛 + 宽额青铜牛头 + 外挑尖金牛角 + 金鼻环（与白羊卷羊角区分）
        boxPx(g, -58, -16, 116, 16, '#7d5c28');
        boxPx(g, -46, -32, 92, 16, '#b8863b');
        boxPx(g, -34, -46, 68, 14, '#d9b35e');
        for (const s of [-1, 1]) {
          const horn = [[s * 20, -96], [s * 50, -88], [s * 76, -118], [s * 84, -138], [s * 62, -122], [s * 34, -108], [s * 18, -108]];
          pxShape(g, horn, '#f3d27a', COLORS.outline);
          pxPoly(g, [[s * 26, -102], [s * 50, -96], [s * 74, -126], [s * 56, -112]], '#fff0a6');
        }
        pxShape(g, [[-28, -102], [-32, -62], [-20, -50], [-16, -34], [16, -34], [20, -50], [32, -62], [28, -102], [0, -114]], '#8a6430', COLORS.outline);
        pxPoly(g, [[-22, -98], [-20, -64], [0, -56], [20, -64], [22, -98]], '#b8863b');
        rectPx(g, -20, -80, 7, 6, COLORS.outline);
        rectPx(g, 13, -80, 7, 6, COLORS.outline);
        pxShape(g, [[-18, -52], [18, -52], [14, -36], [-14, -36]], '#6e4f28', COLORS.outline);
        pxRing(g, 0, -34, 14, COLORS.outline, 6);
        pxRing(g, 0, -34, 14, '#f7dd8a', 4);
        pixelDiamondMark(g, 0, -112, 6, '#f7dd8a', COLORS.outline);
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
        // 巨蟹 满月潮汐圣座：海浪双层底座托起饱满弯月与怀中明珠 + 两侧整齐上升泡沫（无杂乱交叉带）
        for (let i = 0; i < 6; i++) {
          const s = i % 2 ? 1 : -1;
          const bx = s * (46 + (i % 3) * 10);
          const by = -20 - ((age * 34 + i * 27) % 118);
          drawBubblePixel(g, bx, Math.round(by), 5 + (i % 2) * 3, '#bce8f7');
        }
        g.save();
        g.translate(-22, -96);
        g.scale(1.85, 1.85);
        drawCrescentPx(g, 26, true);
        g.restore();
        // 底座三重海浪托台
        pxShape(g, [[-52, -8], [-34, -22], [-18, -12], [0, -24], [18, -12], [34, -22], [52, -8]], '#3c76a8', COLORS.outline);
        pxRibbon(g, [[-46, -8], [-30, -16], [-14, -10]], 5, '#bce8f7', null);
        pxRibbon(g, [[14, -10], [30, -16], [46, -8]], 5, '#bce8f7', null);
        pxEllipseRing(g, 0, -4, 54, 11, '#bce8f7', 3);
        break;
      }
      case 20: {
        // 狮子 日神王座：背后 12 芒日冕光环 + 高背尖顶金红王座 + 双狮首扶手 + 丝绒坐垫与金阶座脚
        g.save(); g.translate(0, -128); drawSunDiscPx(g, 34, age * 1.2); g.restore();
        boxPx(g, -44, -22, 88, 22, '#a85d12');
        boxPx(g, -38, -30, 76, 10, '#e4c670');
        pxShape(g, [[-34, -30], [-30, -118], [0, -138], [30, -118], [34, -30]], '#a85d12', COLORS.outline);
        pxShape(g, [[-22, -32], [-19, -110], [0, -124], [19, -110], [22, -32]], '#c44a36', COLORS.outline);
        pxLine(g, 0, -118, 0, -38, '#f7dd8a', 3);
        for (const s of [-1, 1]) {
          boxPx(g, s > 0 ? 26 : -44, -56, 18, 44, '#e08b1d');
          boxPx(g, s > 0 ? 24 : -46, -62, 22, 12, '#e4c670');
          drawEnergyOrb(g, s * 35, -62, 8, '#e08b1d', '#f7dd8a', '#fff3c4');
        }
        boxPx(g, -32, -52, 64, 18, '#d9482b');
        pixelDiamondMark(g, 0, -124, 6, '#f7dd8a', COLORS.outline);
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
        // 天秤 圣剑天平：插地十字圣剑为主轴 + 剑格处悬挂两侧天平链与金托盘（托盘完全露出不重叠）
        pxShape(g, [[-15, -110], [15, -110], [13, -22], [0, 6], [-13, -22]], '#f5f1ff', COLORS.outline);
        pxPoly(g, [[-10, -106], [0, -106], [0, 0], [-10, -22]], '#d8d2f5');
        rectPx(g, -2, -108, 4, 108, '#6d62b5');
        boxPx(g, -7, -142, 14, 30, '#6d62b5');
        rectPx(g, -5, -138, 10, 4, '#b4a8ea');
        rectPx(g, -5, -126, 10, 4, '#b4a8ea');
        drawEnergyOrb(g, 0, -150, 10, '#6d62b5', '#b4a8ea', COLORS.cream);
        // 天平横梁与双盘一体微摆，自然垂挂在圣剑两侧
        g.save();
        g.translate(0, -112);
        g.rotate(Math.sin(age * 3.4) * 0.13);
        boxPx(g, -60, -6, 120, 12, '#e4c670');
        for (const s of [-1, 1]) {
          const bx = s * 50;
          pxLine(g, bx, 6, bx - 12, 52, '#e4c670', 2);
          pxLine(g, bx, 6, bx + 12, 52, '#e4c670', 2);
          pxLine(g, bx - 10, 52, bx + 10, 52, COLORS.cream, 2);
          pxShape(g, [[bx - 20, 50], [bx + 20, 50], [bx + 13, 62], [bx - 13, 62]], '#f3d27a', COLORS.outline);
          rectPx(g, bx - 14, 52, 28, 3, COLORS.cream);
        }
        pixelDiamondMark(g, 0, 0, 9, '#e4c670', COLORS.outline);
        g.restore();
        break;
      }
      case 23: {
        // 天蝎 冥蝎毒尾拱门：从地面向右侧大弧线弯起盘旋的七节毒甲蝎尾 + 顶端巨大下弯酸绿毒钩滴毒
        pxShape(g, [[-36, 0], [34, 0], [24, -22], [-24, -22]], '#6b1f4c', COLORS.outline);
        const segs = [[-6, -24, 17], [-10, -48, 17], [-8, -74, 16], [4, -98, 15], [24, -116, 14], [46, -120, 13], [64, -112, 12]];
        for (let i = 0; i < segs.length; i++) {
          const sx = segs[i][0], sy = segs[i][1], sr = segs[i][2];
          pixelDisc(g, sx, sy, sr + 2, COLORS.outline);
          pixelDisc(g, sx, sy, sr, i % 2 ? '#8a2f62' : '#6b1f4c');
          pixelDisc(g, sx - 4, sy - 4, Math.max(3, sr * 0.38), '#c05c92');
        }
        // 粗大下弯蝎钩（钩尖朝下指向对手）
        pxShape(g, [[60, -122], [88, -120], [96, -102], [82, -74], [64, -58], [70, -80], [80, -98], [62, -102]], '#c8f25e', COLORS.outline);
        pxPoly(g, [[72, -114], [86, -112], [82, -94], [72, -80], [78, -98]], '#ecff9c');
        const dripY = Math.round(-52 + ((age * 38) % 34));
        pixelEllipse(g, 65, dripY, 4, 6, '#c8f25e');
        break;
      }
      case 24: {
        // 射手 半人马黄金巨弓：饱满弧形金弓 + 拉满 V 弦 + 一支横贯弓心的大金箭（造型对称利落）
        // 背侧箭囊露出的两支备用金箭羽
        pxLine(g, -44, -24, -68, -128, '#2c8f7c', 7);
        pxShape(g, [[-70, -118], [-84, -138], [-66, -134]], '#d9482b', COLORS.outline);
        pxLine(g, -34, -20, -54, -132, '#2c8f7c', 6);
        // V 形拉满的弓弦
        pxLine(g, -30, -146, -56, -76, COLORS.outline, 5);
        pxLine(g, -30, -146, -56, -76, COLORS.cream, 2);
        pxLine(g, -56, -76, -30, -8, COLORS.outline, 5);
        pxLine(g, -56, -76, -30, -8, COLORS.cream, 2);
        // 弓身弧线（crescent 向右鼓出）
        pxRibbon(g, [[-30, -146], [-6, -124], [8, -100], [12, -77], [8, -54], [-6, -30], [-30, -8]], 13, '#e4c670', '#fff0a6');
        boxPx(g, 4, -96, 14, 38, '#a85d12');
        // 搭在弦上的主箭（羽尾在左，金箭头向右）
        pxShape(g, [[-82, -77], [-62, -95], [-50, -89], [-58, -77], [-50, -65], [-62, -59]], '#d9482b', COLORS.outline);
        boxPx(g, -60, -80, 126, 7, '#d9a84e');
        rectPx(g, -56, -78, 118, 2, '#fff0a6');
        pxShape(g, [[58, -94], [96, -77], [58, -60], [66, -77]], '#f7dd8a', COLORS.outline);
        break;
      }
      case 25: {
        // 摩羯 深海海皇三叉戟礁山：黄金三叉戟直立深插黑青礁岩（杆底埋入岩内不穿地）+ 珊瑚与浪花泡沫
        g.save();
        g.translate(4, -86);
        g.rotate(-Math.PI / 2 + 0.05);
        drawTridentPx(g, 104, '#2f6b78', '#c2ecdc', '#f7dd8a');
        g.restore();
        // 两侧珊瑚枝
        pxShape(g, [[-38, -16], [-50, -52], [-44, -68], [-36, -50], [-26, -64], [-22, -56], [-28, -28]], '#d96b6b', COLORS.outline);
        pxShape(g, [[34, -14], [46, -44], [54, -58], [58, -50], [52, -30], [46, -14]], '#d96b6b', COLORS.outline);
        // 主体黑青礁岩山（完全覆盖戟杆底部 -22）
        pxShape(g, [[-58, 0], [-50, -32], [-34, -62], [-16, -48], [-2, -68], [16, -56], [30, -64], [48, -34], [58, 0]], '#2d5a6e', COLORS.outline);
        pxPoly(g, [[-48, -6], [-40, -30], [-30, -50], [-18, -40], [-24, -12]], '#417d92');
        pxPoly(g, [[6, -8], [12, -44], [26, -52], [20, -14]], '#417d92');
        // 浪尖白沫冠
        pxShape(g, [[-44, -52], [-34, -64], [-24, -56], [-30, -50], [-38, -54]], '#c2ecdc', null);
        pxShape(g, [[-12, -60], [-2, -70], [10, -60], [2, -58], [-4, -62]], '#c2ecdc', null);
        pxShape(g, [[22, -56], [30, -66], [38, -54], [28, -54]], '#c2ecdc', null);
        rectPx(g, -36, -20, 8, 5, '#f7dd8a');
        rectPx(g, 18, -18, 7, 5, '#f7dd8a');
        break;
      }
      case 26: {
        // 水瓶 星瓶倾泻银河：倾斜星瓶向左下倾倒平滑星泉弧线（非折线）落入海浪池，周围环绕金色四角星
        pixelEllipse(g, -18, -8, 52, 12, COLORS.outline);
        pixelEllipse(g, -18, -8, 48, 10, '#2b96d6');
        pxEllipseRing(g, -18, -8, 48, 10, '#d2f7ff', 3);
        // 平滑单调下弯的星泉水流（左下倾斜流入池中）
        const stream = [[-4, -98], [-10, -84], [-15, -68], [-19, -50], [-22, -30], [-22, -14]];
        pxRibbon(g, stream, 14, '#2b96d6', '#d2f7ff');
        pxRibbon(g, [[0, -96], [-5, -80], [-9, -62], [-12, -44]], 5, '#7ad2f5', null);
        // 倾斜星瓶（瓶口旋转朝向左下恰好位于水流起点上方）
        g.save();
        g.translate(30, -126);
        g.rotate(-2.25);
        drawFlaskPx(g, 26, '#2b96d6', '#d2f7ff', '#8adcf7');
        g.restore();
        // 飘洒的金色四芒星与冰晶水珠
        for (let k = 0; k < 5; k++) {
          const a = age * 2.2 + k * 1.26;
          const sx = Math.round(-16 + Math.cos(a) * (38 + k * 4));
          const sy = Math.round(-96 + Math.sin(a) * 42 - k * 6);
          pxStar(g, sx, sy, 11, 4, 4, a, k % 2 ? '#f7dd8a' : '#d2f7ff', COLORS.outline);
        }
        break;
      }
      default: {
        // 双鱼 沧海双鱼圆舞：两条一粉青一绯粉的大灵鱼首尾相追逐，环绕中央明珠泡游成太极圆（大鱼清晰可辨）
        const a0 = age * 2.4;
        // 取消外圈细环，放大双鱼本体让首尾追逐的圆舞轮廓自身成立，不被外环切割
        for (let k = 0; k < 2; k++) {
          const a = a0 + k * Math.PI;
          const vx = -Math.sin(a), vy = Math.cos(a);
          const sgn = vx >= 0 ? 1 : -1;
          const pitch = Math.max(-0.8, Math.min(0.8, Math.atan2(sgn * vy, Math.abs(vx))));
          const fx0 = Math.cos(a) * 40, fy0 = -80 + Math.sin(a) * 42;
          g.save();
          g.translate(Math.round(fx0), Math.round(fy0));
          drawDirFishPx(g, 29, sgn, pitch, k === 0 ? '#4fa8c8' : '#e07aa4', k === 0 ? '#b5f4ec' : '#fbf3df', k === 0 ? '#8de0e4' : '#f5b8d0', age * 18 + k * 3, true);
          g.restore();
        }
        for (let b = 0; b < 4; b++) {
          const ba = age * 1.4 + b * 1.57;
          pixelDisc(g, Math.round(Math.cos(ba) * 76), Math.round(-80 + Math.sin(ba) * 68), 3, '#b5f4ec');
        }
        drawBubblePixel(g, 0, -80, 16, '#b5f4ec');
        drawEnergyOrb(g, 0, -80, 7, '#e4c670', '#fff3c4', COLORS.cream);
        for (let k = 0; k < 6; k++) {
          const a = age * 1.4 + k * Math.PI / 3;
          drawBubblePixel(g, Math.cos(a) * 80, -80 + Math.sin(a) * 74, 4 + (k % 3), '#d2f7ff');
        }
        break;
      }
    }
    g.restore();
  }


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
    const angle = (behavior === 5 || behavior === 2) ? Math.atan2(-vy, vx) : (vx < 0 ? Math.PI : 0);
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
      case 0: {
        // INTJ「双车错」：上线飞象、平线战车、下线突马（正立不翻转，经纬棋轨尾迹）
        const piece = vy > 40 ? 'bishop' : (vy < -40 ? 'knight' : 'rook');
        drawMotifTrail(g, 'chess_' + piece, 0, 0, dir, r, fx, age, k);
        for (let q = 0; q < 2; q++) {
          const oy = (q === 0 ? -1 : 1) * r * 0.62;
          pxLine(g, -dir * r * 1.2, oy, -dir * r * 3.4, oy, q === 0 ? COLORS.brassHi : fx.hi, 2);
        }
        pxEllipseRing(g, -dir * 3, 0, Math.round(r * 1.85), Math.max(5, Math.round(r * 0.95)), COLORS.brassHi, 2);
        drawChessIconPx(g, piece, r * 1.32, piece !== 'bishop');
        pxLine(g, dir * r * 1.1, 0, dir * r * 2.0, 0, COLORS.cream, 3);
        break;
      }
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
      case 4: {
        // INFJ「灯影穿尘」：暖金绿心灯顺飞轻摆，拖暖光尘尾
        drawMotifTrail(g, 'lantern_heart', 0, 0, dir, r, fx, age, k);
        g.save();
        g.rotate(Math.sin(age * 7 + k) * 0.16);
        drawHangingLanternPx(g, Math.max(13, r * 1.12), '#4f6b55', '#ffe7a0', k % 2 === 0);
        g.restore();
        pxStar(g, Math.round(-dir * r * 1.7), Math.round(Math.sin(age * 11) * 4), 5, 2, 4, age * 6, COLORS.cream, COLORS.outline);
        break;
      }
      case 5: {
        // INFP「彩蝶穿花」：五只不同色相振翅灵蝶扇面散落（头朝飞行方向、绝不画花瓣）
        const palB = [['#eea6c2', '#c87a9e'], ['#5aa6d8', '#3878b0'], ['#f2c14e', '#c98e24'], ['#a886d8', '#7452a8'], ['#7cc8a8', '#4a9678']];
        const cc = palB[((k % 5) + 5) % 5];
        drawMotifTrail(g, 'butterfly_pink', 0, 0, dir, r, fx, age, k);
        g.save();
        g.scale(dir, 1);
        g.rotate(clamp(Math.atan2(-vy, Math.max(260, Math.abs(vx))) * 0.55, -0.45, 0.45) + Math.sin(age * 8 + k) * 0.08);
        drawSideButterflyPx(g, r * 1.32, cc[0], cc[1], age * 26 + k * 1.9, COLORS.cream);
        g.restore();
        break;
      }
      case 6: {
        // ENFJ「圣剑冲阵」：三道金色上扬圣剑剑气波弧（金锷星芒尾流）
        drawMotifTrail(g, 'sword_wave', 0, 0, dir, r, fx, age, k);
        drawMotifIcon(g, 'sword_wave', r * 1.18, age, vx, vy * 0.65, fx, { dir });
        break;
      }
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
      case 10: {
        // ESTJ「铁尺冲压」：贴地高速翻滚精钢飞尺 + 地面冲击刻线
        drawMotifTrail(g, 'iron_ruler', 0, 0, dir, r, fx, age, k);
        pxLine(g, -dir * r * 3.8, Math.round(r * 0.95), -dir * r * 1.2, Math.round(r * 0.95), '#c44a36', 4);
        pxLine(g, -dir * r * 3.0, Math.round(r * 0.95) + 5, -dir * r * 1.0, Math.round(r * 0.95) + 5, COLORS.cream, 2);
        g.save();
        g.rotate(age * 19 * dir);
        drawRulerPx(g, r * 3.3, '#5f748c', '#e4c670', '#c44a36');
        g.restore();
        pxRing(g, 0, 0, Math.round(r * 1.15), COLORS.cream, 2);
        break;
      }
      case 11: {
        // ESFJ「糖霜派对」：tag 0 前推大号草莓蛋糕切片；tag 1 八枚糖霜星点与彩针环绕
        if (tag === 0) {
          drawMotifTrail(g, 'cake_slice', 0, 0, dir, r, fx, age, k);
          g.save();
          g.rotate(Math.sin(age * 9 + k) * 0.12);
          drawCakeSlicePx(g, r * 1.2, false);
          g.restore();
        } else {
          const cols = ['#fff7e6', '#f6dc72', '#f2a7cb'];
          for (let q = 0; q < 3; q++) {
            const ox = -dir * (r + 5 + q * 7), oy = (q - 1) * 5;
            pxLine(g, ox, oy, ox - dir * 5, oy + 2, cols[q], 2.5);
          }
          drawMotifIcon(g, 'frost_star', r * 1.15, age, vx, vy, fx, { dir });
        }
        break;
      }
      case 12: {
        // ISTP「磁力双钻」：tag 0 平射精钢主钻头、tag 1 斜上合金铜钻头（锥形麻花钻体，非钢刃非螺母）
        const dBody = tag === 0 ? '#aeb9c6' : '#d88a3c';
        const dHi = tag === 0 ? '#eef5ff' : '#ffe4b0';
        const dBrass = tag === 0 ? '#c8a44e' : '#a85a28';
        drawMotifTrail(g, tag === 0 ? 'drill_bit' : 'drill_copper', 0, 0, dir, r, fx, age, k);
        g.save();
        g.scale(dir, 1);
        g.rotate(clamp(Math.atan2(-vy, Math.max(260, Math.abs(vx))), -0.65, 0.65));
        pxLine(g, -r * 4.6, -r * 0.42, -r * 2.2, -r * 0.42, dHi, 2);
        pxLine(g, -r * 5.2, r * 0.42, -r * 2.3, r * 0.42, dBrass, 3);
        drawDrillBitPx(g, r * 3.6, dBody, dHi, dBrass, age * 32);
        g.restore();
        break;
      }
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
        g.rotate(angle);
        drawCrossSwordPx(g, r * 3.4, '#f5f1ff', '#b4a8ea', '#e4c670', '#6d62b5');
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
  }

  // ---------------- W+I 半气超杀（全部 tag 2，靠 behavior / r / k 槽位精确区分主副） ----------------
  function drawExtraFlyingSuper(g, k, x, y, r, behavior, idx, age, vx, vy, fx) {
    const dir = vx >= 0 ? 1 : -1;
    const sgn = dir >= 0 ? 1 : -1;
    const angle = (behavior === 5 || behavior === 2) ? Math.atan2(-vy, vx) : (vx < 0 ? Math.PI : 0);

    if (behavior === 6) {
      g.save();
      g.translate(Math.round(x), Math.round(y));
      switch (idx) {
        case 5: {
          // INFP 蝴蝶风暴：侧飞灵蝶（蝶头朝飞行方向、水平蝶身、双翼扇动），替换原先用错正视竖躯 drawButterflyPx 的画法
          const palB = [['#eea6c2', '#c87a9e'], ['#5aa6d8', '#3878b0'], ['#f2c14e', '#c98e24']][((k % 3) + 3) % 3];
          drawMotifTrail(g, 'butterfly_pink', 0, 0, dir, r, fx, age, k);
          g.save();
          g.scale(dir, 1);
          g.rotate(clamp(Math.atan2(-vy, Math.max(240, Math.abs(vx))) * 0.45, -0.36, 0.36) + Math.sin(age * 7 + k) * 0.06);
          drawSideButterflyPx(g, r * 1.42, palB[0], palB[1], age * 28 + k * 1.3, COLORS.cream);
          g.restore();
          pxStar(g, -dir * (r * 1.7), Math.round(Math.sin(age * 12 + k) * 6), 3.5, 1.2, 4, age * 3, palB[0], COLORS.outline);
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
      case 0: {
        // INTJ W+I：巨型破防卫士棋携经纬破阵环突进
        drawMotifTrail(g, 'chess_guard', 0, 0, dir, r, fx, age, k);
        pxPoly(g, [[-dir * r * 4.0, 0], [-dir * r * 1.2, -r * 0.88], [-dir * r * 1.2, r * 0.88]], '#5c4478');
        pxLine(g, -dir * r * 3.5, 0, -dir * r * 1.3, 0, COLORS.brassHi, 3);
        pxEllipseRing(g, 0, 0, Math.round(r * 1.8), Math.round(r * 0.95), COLORS.outline, 6);
        pxEllipseRing(g, 0, 0, Math.round(r * 1.8), Math.round(r * 0.95), COLORS.brassHi, 3);
        drawChessIconPx(g, 'guard', r * 1.2, true);
        drawSparkleCross(g, Math.round(dir * r * 1.5), 0, 8, COLORS.cream, COLORS.brassHi);
        break;
      }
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
      case 6: {
        // ENFJ W+I：三柄扇形金色圣剑贯穿（沿各自 vy 角度展开）
        drawMotifTrail(g, 'holy_sword_gold', 0, 0, dir, r, fx, age, k);
        pxRing(g, 0, 0, Math.round(r * 1.65), fx.hi, 2);
        drawMotifIcon(g, 'holy_sword_gold', r * 1.22, age, vx, vy, fx, { dir });
        drawSparkleCross(g, Math.round(Math.cos(angle) * r * 1.8), Math.round(Math.sin(angle) * r * 1.8), 6, COLORS.cream, '#e4c670');
        break;
      }
      case 7:
        // ENFP 缤纷气球潮：七只彩色气球正浮力上飘，永远竖直朝上不翻转！
        drawBalloonPx(g, r, ['#e8564a', '#f5c842', '#3ea8e8', '#7cc86a', '#d56a9e', '#f28c3c', '#9b6bb0'][((k % 7) + 7) % 7], COLORS.cream, false);
        break;
      case 8:
        // ISTJ 逐项销号钢印方章：端正直飞，后方短拖影
        pxPoly(g, [[-sgn * r * 2.6, -r * 0.55], [-sgn * r * 1.2, -r * 0.4], [-sgn * r * 1.2, r * 0.4], [-sgn * r * 2.6, r * 0.55]], '#c3cbd6');
        drawSteelSealPx(g, r * 1.7, '#3f6073', '#8d96a3');
        break;
      case 10: {
        // ESTJ W+I：巨型精钢铁尺冲击波（巨尺正立直推 + 红金尾浪 + 尺壁冲击框）
        pxShape(g, [[-dir * r * 5.0, -r * 0.52], [-dir * r * 1.3, -r * 0.78], [-dir * r * 1.3, r * 0.78], [-dir * r * 5.0, r * 0.52]], '#c44a36', COLORS.outline);
        pxPoly(g, [[-dir * r * 3.8, -r * 0.24], [-dir * r * 1.3, -r * 0.42], [-dir * r * 1.3, r * 0.42], [-dir * r * 3.8, r * 0.24]], '#f3d98b');
        g.save();
        g.scale(dir, 1);
        drawRulerPx(g, r * 4.4, '#5f748c', '#e4c670', '#d9482b');
        g.restore();
        pxEllipseRing(g, Math.round(dir * r * 1.35), 0, Math.round(r * 0.62), Math.round(r * 1.48), COLORS.outline, 6);
        pxEllipseRing(g, Math.round(dir * r * 1.35), 0, Math.round(r * 0.62), Math.round(r * 1.48), COLORS.brassHi, 3);
        drawSparkleCross(g, Math.round(dir * r * 1.5), 0, 11, COLORS.cream, '#f5c231');
        break;
      }
      case 11: {
        // ESFJ W+I：高抛巧克力草莓蛋糕切片与平射原味草莓蛋糕切片（正立轻摆不倒置）
        drawMotifTrail(g, behavior === 2 ? 'cake_slice_choco' : 'cake_slice', 0, 0, dir, r, fx, age, k);
        g.save();
        g.rotate(Math.sin(age * 8 + k) * (behavior === 2 ? 0.26 : 0.09));
        drawCakeSlicePx(g, Math.max(14, r * 1.12), behavior === 2);
        g.restore();
        break;
      }
      case 12: {
        // ISTP W+I：三枚大号合金电钻头回旋钻击（沿往返方向调头、螺旋自转，零螺母齿轮）
        drawMotifTrail(g, 'drill_bit', 0, 0, dir, r, fx, age, k);
        g.save();
        g.scale(dir, 1);
        g.rotate(clamp(Math.atan2(-vy, Math.max(120, Math.abs(vx))), -0.75, 0.75));
        drawDrillBitPx(g, r * 3.8, '#b8c6d4', '#ffffff', '#e4c670', age * 28);
        g.restore();
        pxEllipseRing(g, Math.round(-dir * r * 0.75), 0, Math.round(r * 0.42), Math.round(r * 1.05), COLORS.cream, 2);
        break;
      }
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
      case 19:
        // 巨蟹 月潮回响：银蓝弯月抱珠慢速宽幅穿透（局部 X 乘方向保持月口朝前、永不倒转）
        g.save();
        g.scale(sgn, 1);
        g.rotate(Math.sin(age * 4) * 0.1);
        drawCrescentPx(g, r * 1.05, true);
        g.restore();
        pxLine(g, -sgn * Math.round(r * 1.8), 0, -sgn * Math.round(r * 1.2), 0, '#bce8f7', 3);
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
    const angle = (behavior === 5 || behavior === 2) ? Math.atan2(-vy, vx) : (vx < 0 ? Math.PI : 0);
    const slotHash = ((k * 37 + 11) % 97 + 97) % 97;

    if (behavior === 6) {
      // 双鱼 梦幻灵鱼水晶泡：透明细泡环 + 完整大小游鱼为主体（去掉不透明白泡壳，不再遮挡背景双鱼巨物）
      g.save();
      g.translate(Math.round(x), Math.round(y));
      const rB = Math.round(r * 1.5);
      const tints = ['#e07aa4', '#5ec8c0', '#d8a03a'];
      const tc = tints[slotHash % 3];
      g.save();
      g.scale(sgn, 1);
      drawDirFishPx(g, r * 0.86, 1, Math.sin(age * 9 + k) * 0.18, slotHash % 2 ? '#5ec8c0' : '#d56a9e', '#fbf3df', '#e4c670', age * 16 + k, true);
      g.restore();
      pxRing(g, 0, 0, rB, tc, 2);
      pxRing(g, 0, 0, Math.max(4, rB - 3), COLORS.cream, 2);
      pxLine(g, -Math.round(rB * 0.68), -Math.round(rB * 0.56), -Math.round(rB * 0.42), -Math.round(rB * 0.8), COLORS.cream, 3);
      rectPx(g, -Math.round(rB * 0.8), -Math.round(rB * 0.3), 4, 4, COLORS.cream);
      g.restore();
      return;
    }

    if (behavior === 2 && vy < -10) drawExLobLandingMark(g, x, y, vx, vy, r);

    g.save();
    g.translate(Math.round(x), Math.round(y));

    switch (idx) {
      case 0: {
        // INTJ S+I：兵/车/马/后/王五枚巨型破防棋子多线冲阵（按世界高度区间稳定分配棋子，永不闪变）
        const hWorld = GROUND_Y - y;
        const kind = hWorld < 44 ? 'pawn' : (hWorld < 59 ? 'rook' : (hWorld < 74 ? 'knight' : (hWorld < 90 ? 'queen' : 'king')));
        drawMotifTrail(g, 'chess_' + kind, 0, 0, dir, r, fx, age, k);
        pxPoly(g, [[-dir * r * 5.2, 0], [-dir * r * 1.5, -r * 1.05], [-dir * r * 1.5, r * 1.05]], '#5c4478');
        pxLine(g, -dir * r * 4.8, -r * 0.6, -dir * r * 1.7, -r * 0.4, COLORS.brassHi, 3);
        pxLine(g, -dir * r * 4.8, r * 0.6, -dir * r * 1.7, r * 0.4, '#9d84c2', 3);
        pxRing(g, 0, 0, Math.round(r * 1.42), COLORS.outline, 6);
        pxRing(g, 0, 0, Math.round(r * 1.42), '#e4c670', 2.5);
        drawChessIconPx(g, kind, r * 1.12, kind === 'rook' || kind === 'knight');
        break;
      }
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
      case 5: {
        // INFP S+I：十四只高空灵蝶斜雨（五色轮换，水平扑翅滑翔飘落，绝不翻转成花瓣）
        const palB = [['#eea6c2', '#c87a9e'], ['#5aa6d8', '#3878b0'], ['#f2c14e', '#c98e24'], ['#a886d8', '#7452a8'], ['#7cc8a8', '#4a9678']];
        const cc = palB[slotHash % 5];
        drawMotifTrail(g, 'butterfly_blue', 0, 0, dir, r, fx, age, k);
        g.save();
        g.scale(dir, 1);
        g.rotate(0.34 + Math.sin(age * 7 + k) * 0.18);
        drawSideButterflyPx(g, r * 1.32, cc[0], cc[1], age * 30 + slotHash, COLORS.cream);
        g.restore();
        break;
      }
      case 6: {
        // ENFJ S+I：巨型圣剑劈开金绿洪流贯穿战场
        drawMotifTrail(g, 'sun_sword', 0, 0, dir, r, fx, age, k);
        g.save();
        g.scale(dir, 1);
        pxShape(g, [[-r * 6.2, 0], [-r * 2.4, -r * 1.35], [-r * 0.6, -r * 1.1], [-r * 0.6, r * 1.1], [-r * 2.4, r * 1.35]], '#3f7a5c', COLORS.outline);
        pxShape(g, [[-r * 4.8, 0], [-r * 1.6, -r * 0.82], [-r * 0.6, -r * 0.65], [-r * 0.6, r * 0.65], [-r * 1.6, r * 0.82]], '#f5dc72');
        drawCrossSwordPx(g, r * 5.2, '#fff6d8', '#f5c231', '#e4c670', '#3f7a5c');
        g.restore();
        pxStar(g, Math.round(dir * r * 2.4), 0, Math.round(r * 1.2), Math.round(r * 0.4), 4, age * 6, COLORS.cream, COLORS.outline);
        break;
      }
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
          const tx = Math.round(-r * 4.6 + (i / 13) * r * 9.2);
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
      case 10: {
        // ESTJ S+I：四道巨型铁尺破防冲击波横扫
        drawMotifTrail(g, 'iron_ruler', 0, 0, dir, r, fx, age, k);
        pxPoly(g, [[-dir * r * 5.4, -r * 0.5], [-dir * r * 1.2, -r * 0.9], [-dir * r * 1.2, r * 0.9], [-dir * r * 5.4, r * 0.5]], '#c44a36');
        g.save();
        g.scale(dir, 1);
        drawRulerPx(g, r * 4.6, '#5f748c', '#e4c670', '#d9482b');
        g.restore();
        pxEllipseRing(g, Math.round(dir * r * 1.4), 0, Math.round(r * 0.58), Math.round(r * 1.35), COLORS.brassHi, 3);
        drawSparkleCross(g, Math.round(dir * r * 1.5), 0, 10, COLORS.cream, '#e4c670');
        break;
      }
      case 11: {
        // ESFJ S+I：十四块草莓蛋糕天降盛宴（原味/巧克力交替，正立轻摆绝不倒栽）
        g.save();
        g.rotate(Math.sin(age * 6 + slotHash) * 0.15);
        drawCakeSlicePx(g, r * 1.16, slotHash % 3 === 0);
        g.restore();
        drawMotifTrail(g, 'cake_slice', 0, 0, dir, r, fx, age, k);
        break;
      }
      case 12: {
        // ISTP S+I：八枚交错合金麻花电钻头穿空补刀（tag 3/4 皆画钻头，仅配色区分）
        const isB = tag === 4;
        drawMotifTrail(g, isB ? 'drill_bit_gold' : 'drill_bit', 0, 0, dir, r, fx, age, k);
        g.save();
        g.scale(dir, 1);
        g.rotate(clamp(Math.atan2(-vy, Math.max(120, Math.abs(vx))), -0.85, 0.85));
        drawDrillBitPx(g, r * 3.9, isB ? '#d8b060' : '#b4c0cc', '#ffffff', isB ? '#e4c670' : '#c8a44e', age * 30 + slotHash);
        g.restore();
        break;
      }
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
        // ESTP 滑板喷漆轰炸雨：沿下落速度方向斜冲的滑板，火焰尾朝后上方拖曳（不原地自转让火焰乱甩）
        g.rotate(angle);
        drawSkateboardPx(g, r * 1.2, true);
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
        // 射手 斜坠火焰流星箭（ex_rain）：沿速度方向的金杆锐头长箭 + 红羽 + 向后拖曳的细长分层火尾（去球状花苞感）
        g.rotate(angle);
        const flick24 = Math.round(Math.sin(age * 42 + slotHash) * 4);
        pxShape(g, [[-r * 3.6, flick24], [-r * 2.2, -r * 0.44], [-r * 0.6, -r * 0.5], [-r * 0.6, r * 0.5], [-r * 2.2, r * 0.44]], '#d9482b', null);
        pxShape(g, [[-r * 2.9, -flick24 * 0.6], [-r * 1.8, -r * 0.3], [-r * 0.6, -r * 0.32], [-r * 0.6, r * 0.32], [-r * 1.8, r * 0.3]], '#f59a2e', null);
        pxPoly(g, [[-r * 2.0, 0], [-r * 0.6, -r * 0.14], [-r * 0.6, r * 0.14]], '#ffd76e');
        pxShape(g, [[-r * 2.05, -2], [-r * 1.05, -2], [-r * 1.52, -r * 0.56]], '#d9482b', COLORS.outline);
        pxShape(g, [[-r * 2.05, 2], [-r * 1.05, 2], [-r * 1.52, r * 0.56]], '#d9482b', COLORS.outline);
        pxLine(g, -r * 1.85, 0, r * 1.5, 0, COLORS.outline, Math.max(7, Math.round(r * 0.42)));
        pxLine(g, -r * 1.8, 0, r * 1.45, 0, '#e4c670', Math.max(4, Math.round(r * 0.22)));
        pxShape(g, [[r * 1.02, -r * 0.5], [r * 2.38, 0], [r * 1.02, r * 0.5], [r * 1.28, 0]], '#f3d98b', COLORS.outline);
        pxPoly(g, [[r * 1.2, -r * 0.1], [r * 2.2, 0], [r * 1.2, r * 0.1]], COLORS.cream);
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
  // ==================== 主题像素造型库：分支/空中/地面专属弹体与法阵 ====================
  // 全部硬边平涂 + 深色描边，无渐变光晕、无 shadowBlur、无齿轮螺母、无装饰方格阵列。
  // 每个绘制函数内部 save/restore 严格配对；局部坐标以原点为中心（正立件不倒置，飞行件朝 +X）。

  const AIR_MOTIFS = [
    ['chess_pawn', 'chess_rook', 'chess_bishop', 'chess_knight', 'chess_queen'],          // 0 INTJ 执棋者
    ['flask_purple', 'gyro_top', 'bubble_tornado', 'reagent_bomb', 'flask_green'],          // 1 INTP 药水姐
    ['banner_spear', 'command_flag', 'gold_halberd', 'crown_crest', 'arrow_command'],       // 2 ENTJ 大姐头
    ['quote_mark', 'question_bolt', 'quote_mark_red', 'exclaim_bolt', 'quote_mark_gold'],   // 3 ENTP 骨折眉毛
    ['lantern', 'lotus_lamp', 'lantern_gold', 'lantern_heart', 'lantern_wisp'],             // 4 INFJ 绿老头
    ['butterfly_pink', 'butterfly_blue', 'butterfly_gold', 'butterfly_violet', 'butterfly_mint'], // 5 INFP 小蝴蝶
    ['holy_sword', 'sword_wave', 'holy_sword_gold', 'sun_sword', 'sword_star'],             // 6 ENFJ 大剑哥
    ['pinwheel', 'pinwheel_rainbow', 'balloon_hotair', 'paper_plane', 'balloon_color'],      // 7 ENFP 快乐小狗
    ['ruler_navy', 'stamp_red', 'caliper', 'bolt_steel', 'ruler_gold'],                     // 8 ISTJ 蓝老头
    ['medkit', 'warm_cup', 'parachute_kit', 'med_cross_shield', 'bandage_roll'],             // 9 ISFJ 小护士
    ['iron_ruler', 'ruler_stamp', 'iron_ruler_red', 'ruler_gavel', 'bolt_ruler'],            // 10 ESTJ 尺子哥
    ['cake_slice', 'cake_whole', 'cake_slice_choco', 'frost_star', 'tea_cup_cake'],          // 11 ESFJ 蛋糕哥
    ['drill_bit', 'magnet_hook', 'drill_lance', 'drill_bit_gold', 'drill_copper'],           // 12 ISTP 电钻哥
    ['paint_splat', 'brush_stroke', 'paint_ribbon', 'palette_disc', 'paint_drop'],           // 13 ISFP 小画家
    ['flame_comet', 'skateboard', 'basketball', 'flame_kick', 'basketball'],                 // 14 ESTP 墨镜哥
    ['maraca', 'sound_ring', 'music_note', 'spotlight_star', 'music_note_gold'],             // 15 ESFP 沙锤姐
    ['ram_horns', 'fire_horn_wave', 'lava_meteor', 'flame_meteor', 'fire_spark'],            // 16 白羊
    ['bull_horn', 'bull_horn_gold', 'rock_chunk', 'rock_spire', 'rock_shard'],               // 17 金牛
    ['twin_star_gold', 'twin_star_cyan', 'twin_dagger', 'twin_star_link', 'twin_star_small'],// 18 双子
    ['crab_claw', 'water_bubble', 'tide_wave', 'crab_shell', 'water_drop'],                  // 19 巨蟹
    ['lion_sun', 'lion_claw', 'sun_flare', 'lion_meteor', 'sun_spark'],                      // 20 狮子
    ['wheat_leaf', 'wheat_garland', 'holy_feather', 'wheat_sheaf', 'wheat_grain'],           // 21 处女
    ['balance_scale', 'sword_scale', 'silver_scythe', 'judgement_sword', 'scale_feather'],   // 22 天秤
    ['venom_needle', 'scorpion_stinger', 'venom_mist', 'venom_harpoon', 'venom_drop'],       // 23 天蝎
    ['star_arrow', 'fire_arrow', 'meteor_arrow', 'sun_god_arrow', 'star_fletch'],            // 24 射手
    ['sea_trident', 'sea_horn', 'sea_rock', 'sea_crest', 'sea_wave_drop'],                   // 25 摩羯
    ['star_bottle', 'galaxy_spiral', 'water_star', 'ice_star', 'water_spark'],               // 26 水瓶
    ['koi_fish_pink', 'dream_bubble', 'koi_fish_blue', 'twin_fish_arrow', 'dream_star'],     // 27 双鱼
  ];

  // slotTag：0=U, 1=W+U, 2=S+U, 4=I, 5=W+I, 6=S+I（3 保留给非重映射四技兜底）
  const GROUND_MOTIFS = [
    ['chess_guard', 'chess_rook', 'chess_knight', 'chess_bishop', 'chess_king', 'chess_pawn', 'chess_queen', 'chess_rook'], // 0 INTJ 执棋者
    ['flask_purple', 'gyro_top', 'flask_purple', 'flask_green', 'flask_purple', 'reagent_bomb', 'bubble_tornado', 'flask_green'], // 1 INTP 药水姐
    ['banner_spear', 'banner_spear', 'banner_spear', 'gold_halberd', 'gold_halberd', 'command_flag', 'crown_crest', 'gold_halberd'], // 2 ENTJ 大姐头
    ['question_bolt', 'exclaim_bolt', 'question_bolt', 'quote_mark', 'quote_mark_gold', 'quote_mark_red', 'exclaim_bolt', 'question_bolt'], // 3 ENTP 骨折眉毛
    ['lantern', 'lantern_gold', 'lantern_gold', 'lantern_wisp', 'lantern_heart', 'lantern_wisp', 'lotus_lamp', 'lantern'], // 4 INFJ 绿老头
    ['butterfly_pink', 'butterfly_blue', 'butterfly_violet', 'butterfly_gold', 'butterfly_mint', 'butterfly_blue', 'butterfly_gold', 'butterfly_pink'], // 5 INFP 小蝴蝶
    ['sword_wave', 'holy_sword', 'holy_sword_gold', 'sword_star', 'sun_sword', 'sword_wave', 'holy_sword_gold', 'holy_sword'], // 6 ENFJ 大剑哥
    ['pinwheel', 'balloon_color', 'balloon_hotair', 'paper_plane', 'pinwheel', 'balloon_color', 'paper_plane', 'pinwheel'], // 7 ENFP 快乐小狗（原名锁定）
    ['bolt_steel', 'ruler_navy', 'ruler_navy', 'caliper', 'bolt_steel', 'stamp_red', 'ruler_gold', 'bolt_steel'], // 8 ISTJ 蓝老头
    ['warm_cup', 'med_cross_shield', 'parachute_kit', 'medkit', 'medkit', 'bandage_roll', 'medkit', 'warm_cup'], // 9 ISFJ 小护士
    ['iron_ruler', 'iron_ruler_red', 'iron_ruler', 'bolt_ruler', 'ruler_gavel', 'bolt_ruler', 'ruler_stamp', 'iron_ruler'], // 10 ESTJ 尺子哥
    ['cake_slice', 'cake_whole', 'cake_slice_choco', 'tea_cup_cake', 'cake_whole', 'frost_star', 'cake_slice_choco', 'cake_whole'], // 11 ESFJ 蛋糕哥
    ['drill_bit', 'drill_copper', 'drill_bit_gold', 'drill_lance', 'drill_bit', 'magnet_hook', 'drill_copper', 'drill_bit'], // 12 ISTP 电钻哥
    ['brush_stroke', 'paint_splat', 'paint_splat', 'paint_ribbon', 'brush_stroke', 'paint_ribbon', 'palette_disc', 'paint_drop'], // 13 ISFP 小画家
    ['skateboard', 'flame_comet', 'skateboard', 'basketball', 'skateboard', 'flame_kick', 'flame_comet', 'basketball'], // 14 ESTP 墨镜哥
    ['maraca', 'sound_ring', 'music_note', 'spotlight_star', 'maraca', 'music_note_gold', 'sound_ring', 'maraca'], // 15 ESFP 沙锤姐
  ];

  // 侧视振翅灵蝶：头在 +X，双翅上下展开，扇翅相位由 phase 驱动；永不颠倒（调用方负责把局部 +X 对向速度方向）。
  function drawSideButterflyPx(g, r, cMain, cShade, phase, spotCol) {
    g.save();
    const s = r / 12;
    g.scale(s, s);
    const open = 0.42 + 0.58 * Math.abs(Math.sin(phase));
    const hU = 4 + open * 7;
    const hD = 2.5 + open * 4.5;
    const spot = spotCol || COLORS.cream;
    // 下后翅
    pxShape(g, [[-1, 1], [-8, hD + 2], [0, hD + 3], [6, hD * 0.5 + 1]], cShade, COLORS.outline);
    // 上前翅（大扇形）
    pxShape(g, [[-5, -1], [-10, -hU * 0.68], [-2, -hU - 3], [9, -hU * 0.75 - 1], [11, -1]], cMain, COLORS.outline);
    // 翅内深浅过渡带（平涂色块，非渐变）
    pxPoly(g, [[-4, -2], [-6, -hU * 0.58], [-1, -hU - 0.5], [5, -hU * 0.58]], cShade);
    // 奶白蝶斑
    rectPx(g, 0, Math.round(-hU - 1.5), 4, 2, spot);
    rectPx(g, 5, Math.round(-hU * 0.68), 3, 2, spot);
    rectPx(g, -5, 2, 3, 2, '#f3d98b');
    // 细蝶身 + 圆头 + 前伸双触角
    boxPx(g, -11, -2, 22, 4, '#6a4a62', COLORS.outline);
    rectPx(g, -4, -1, 9, 1, '#e4c670');
    pixelDisc(g, 11, 0, 3.2, COLORS.outline);
    pixelDisc(g, 11, 0, 2.0, '#4d3647');
    pxLine(g, 12, -1, 17, -6, COLORS.outline, 2);
    pxLine(g, 12, 0, 18, -3, COLORS.outline, 2);
    rectPx(g, 16, -7, 2, 2, '#f3d98b');
    rectPx(g, 17, -4, 2, 2, '#f3d98b');
    g.restore();
  }

  // 精钢直尺：带黄铜刻度、倒角高光、尾端红条，朝 +X。
  function drawRulerPx(g, len, bodyCol, tickCol, accentCol) {
    g.save();
    const L = Math.max(24, len);
    const h = Math.max(8, L * 0.22);
    boxPx(g, -L * 0.62, -h * 0.5, L * 1.24, h, bodyCol);
    rectPx(g, -L * 0.6, -h * 0.5 + 1.5, L * 1.2, 2.5, '#dfe9f2');
    rectPx(g, -L * 0.6, h * 0.5 - 3, L * 1.2, 2, '#51667d');
    for (let i = 0; i < 12; i++) {
      const tx = -L * 0.54 + i * (L * 0.09);
      rectPx(g, tx, -h * 0.5 + 2, 2, (i % 4 === 0 ? h * 0.52 : h * 0.3), tickCol);
    }
    rectPx(g, L * 0.5, -h * 0.5 + 1, L * 0.1, h - 2, accentCol || '#d9482b');
    boxPx(g, -L * 0.64, -3, 6, 6, tickCol, COLORS.outline);
    g.restore();
  }

  // 螺旋麻花电钻头：黄铜夹头 + 冷钢锥体 + 螺旋排屑槽与亮棱（无齿轮、无螺母），尖端朝 +X。
  function drawDrillBitPx(g, len, bodyCol, hiCol, brassCol, phase) {
    g.save();
    const L = Math.max(28, len);
    const hw = L * 0.24;
    // 尾部旋转速度线
    for (let q = -1; q <= 1; q++) {
      pxLine(g, -L * 0.92, q * hw * 0.72, -L * 0.68, q * hw * 0.72, q === 0 ? hiCol : brassCol, q === 0 ? 2 : 3);
    }
    // 夹头与钢环
    boxPx(g, -L * 0.64, -hw * 0.78, L * 0.24, hw * 1.56, brassCol || '#c8a44e');
    for (let q = -1; q <= 1; q++) rectPx(g, -L * 0.54 + q * 4, -hw * 0.65, 2, hw * 1.3, COLORS.outline);
    boxPx(g, -L * 0.4, -hw * 0.96, L * 0.12, hw * 1.92, '#8d96a3');
    rectPx(g, -L * 0.39, -hw * 0.8, L * 0.1, 3, '#eef3f8');
    // 麻花锥体
    const tip = L * 0.64;
    pxShape(g, [[-L * 0.28, -hw], [L * 0.22, -hw * 0.56], [tip, 0], [L * 0.22, hw * 0.56], [-L * 0.28, hw]], bodyCol || '#aeb9c6', COLORS.outline);
    // 螺旋排屑暗槽（斜向 3 道，随相位微移制造高速自转错觉）
    const ph = (Math.sin(phase || 0) * 0.08);
    pxPoly(g, [[-L * 0.2, -hw * 0.85], [-L * 0.06, -hw * 0.72], [L * 0.02, hw * 0.38], [-L * 0.12, hw * 0.72]], '#5d6b7a');
    pxPoly(g, [[L * 0.06, -hw * 0.62], [L * 0.2, -hw * 0.5], [L * 0.32, hw * 0.22], [L * 0.18, hw * 0.36]], '#5d6b7a');
    pxPoly(g, [[L * 0.32, -hw * 0.32], [L * 0.43, -hw * 0.2], [L * 0.52, hw * 0.06], [L * 0.41, hw * 0.14]], '#5d6b7a');
    // 亮棱高光脊
    pxLine(g, -L * 0.25, -hw * 0.72 + ph * hw, tip - 4, -1.5, hiCol || '#eef5ff', 3);
    pxLine(g, -L * 0.18, -hw * 0.12, L * 0.3, -hw * 0.08, COLORS.cream, 2);
    pixelDisc(g, tip, 0, 2.5, COLORS.cream);
    g.restore();
  }

  // 草莓奶油蛋糕切片（或可可切片）：正立三角糕体 + 双层奶油夹心 + 顶部草莓。
  function drawCakeSlicePx(g, r, choco) {
    g.save();
    const sponge = choco ? '#8f5a3c' : '#f3cf7a';
    const spongeSh = choco ? '#6d412a' : '#d9ab52';
    const cream = '#fff7e6';
    // 蛋糕主体（左高右低的切面蛋糕块，右侧为整齐切面）
    pxShape(g, [[-r * 0.95, r * 0.85], [r * 1.0, r * 0.85], [r * 1.0, r * 0.08], [-r * 0.95, -r * 0.58]], sponge, COLORS.outline);
    // 底部烤色边与侧面层次
    pxPoly(g, [[-r * 0.86, r * 0.66], [r * 0.92, r * 0.66], [r * 0.92, r * 0.8], [-r * 0.86, r * 0.8]], spongeSh);
    // 奶油夹心两层（沿斜面平行）
    pxLine(g, -r * 0.9, -r * 0.02, r * 0.96, r * 0.43, cream, 4);
    pxLine(g, -r * 0.9, r * 0.32, r * 0.96, r * 0.64, cream, 4);
    // 顶部厚奶油淋面与垂滴
    pxLine(g, -r * 0.95, -r * 0.56, r * 1.0, r * 0.08, cream, 7);
    pxShape(g, [[-r * 0.2, -r * 0.28], [-r * 0.1, -r * 0.02], [0, -r * 0.14]], cream, COLORS.outline);
    // 木盘托盘细线
    boxPx(g, -r * 1.08, r * 0.85, r * 2.22, r * 0.18, '#e4c670', COLORS.outline);
    // 顶端大草莓（红叶蒂 + 红心果体 + 奶白籽点）
    const sx = -r * 0.42, sy = -r * 0.78;
    pxShape(g, [[sx - r * 0.36, sy], [sx + r * 0.36, sy], [sx + r * 0.28, sy + r * 0.4], [sx, sy + r * 0.56], [sx - r * 0.28, sy + r * 0.4]], '#d9482b', COLORS.outline);
    pxShape(g, [[sx, sy + 2], [sx - r * 0.3, sy - r * 0.2], [sx, sy - r * 0.12], [sx + r * 0.3, sy - r * 0.2]], '#5c8a6a', COLORS.outline);
    rectPx(g, sx - r * 0.18, sy + r * 0.12, 3, 3, COLORS.cream);
    rectPx(g, sx + r * 0.1, sy + r * 0.2, 3, 3, COLORS.cream);
    // 散落糖珠
    pixelDisc(g, r * 0.55, -r * 0.16, 3.5, '#e86a8c');
    g.restore();
  }

  // 双层皇家草莓蛋糕：两层糕身 + 奶油裱花圈 + 围边草莓 + 顶冠蜡烛。
  function drawWholeCakePx(g, r, age) {
    g.save();
    // 底层蛋糕
    boxPx(g, -r * 1.12, r * 0.12, r * 2.24, r * 0.92, '#f3cf7a');
    rectPx(g, -r * 1.05, r * 0.44, r * 2.1, 4, '#fff7e6');
    pixelEllipse(g, 0, r * 0.14, r * 1.12, r * 0.28, '#fff7e6');
    pxEllipseRing(g, 0, r * 0.14, Math.round(r * 1.12), Math.max(4, Math.round(r * 0.28)), COLORS.outline, 3);
    // 上层蛋糕
    boxPx(g, -r * 0.74, -r * 0.56, r * 1.48, r * 0.72, '#f7dc92');
    rectPx(g, -r * 0.68, -r * 0.32, r * 1.36, 4, '#fff7e6');
    pixelEllipse(g, 0, -r * 0.56, r * 0.74, r * 0.22, '#fff7e6');
    pxEllipseRing(g, 0, -r * 0.56, Math.round(r * 0.74), Math.max(3, Math.round(r * 0.22)), COLORS.outline, 3);
    // 底层草莓围边 5 颗
    for (let q = -2; q <= 2; q++) {
      const bx = q * r * 0.42, by = r * 0.2;
      pixelDisc(g, bx, by, r * 0.17, COLORS.outline);
      pixelDisc(g, bx, by, r * 0.12, '#d9482b');
      rectPx(g, bx - 2, by - 2, 2, 2, '#5c8a6a');
    }
    // 顶部草莓与金蜡烛
    for (let q = -1; q <= 1; q++) {
      pixelDisc(g, q * r * 0.36, -r * 0.62, r * 0.13, '#d9482b');
    }
    boxPx(g, -3, -r * 1.32, 6, r * 0.6, COLORS.cream);
    rectPx(g, -2, -r * 1.28, 4, r * 0.12, '#d9482b');
    const fl = 1 + 0.18 * Math.sin((age || 0) * 18);
    pxStar(g, 0, -r * 1.45, r * 0.22 * fl, r * 0.1, 4, 0, '#ffd76e', COLORS.outline);
    g.restore();
  }

  // 中国挂式提灯 / 心灯：六角灯身、铜顶铜底、暖灯芯、下垂红流苏。
  function drawHangingLanternPx(g, r, accent, coreCol, heart) {
    g.save();
    // 提环与灯盖
    pxRing(g, 0, -r * 1.24, Math.max(3, Math.round(r * 0.2)), COLORS.outline, 3);
    pxShape(g, [[-r * 0.88, -r * 0.78], [0, -r * 1.14], [r * 0.88, -r * 0.78]], accent, COLORS.outline);
    // 灯身（六角柱轮廓）
    pxShape(g, [[-r * 0.88, -r * 0.78], [r * 0.88, -r * 0.78], [r * 1.02, -r * 0.3], [r * 0.85, r * 0.62], [-r * 0.85, r * 0.62], [-r * 1.02, -r * 0.3]], accent, COLORS.outline);
    // 灯窗暖光内芯（平涂亮块）
    pxPoly(g, [[-r * 0.58, -r * 0.56], [r * 0.58, -r * 0.56], [r * 0.64, 0], [r * 0.5, r * 0.42], [-r * 0.5, r * 0.42], [-r * 0.64, 0]], coreCol);
    // 灯骨竖条
    for (const sx of [-0.5, 0, 0.5]) pxLine(g, r * sx, -r * 0.56, r * sx, r * 0.42, accent, 3);
    if (heart) drawPixelHeart(g, 0, -r * 0.04, r * 0.34, '#d9482b', null);
    // 底盖与流苏
    boxPx(g, -r * 0.62, r * 0.58, r * 1.24, r * 0.2, accent, COLORS.outline);
    pxLine(g, 0, r * 0.78, 0, r * 1.28, '#c44a36', 4);
    pxLine(g, -r * 0.18, r * 1.1, -r * 0.18, r * 1.34, '#d9482b', 2);
    pxLine(g, r * 0.18, r * 1.1, r * 0.18, r * 1.34, '#d9482b', 2);
    drawSparkleCross(g, Math.round(r * 0.95), -Math.round(r * 0.6), 5, coreCol, COLORS.cream);
    g.restore();
  }

  // 战术急救药箱（正立、提手与红十字）。
  function drawMedkitBoxPx(g, r) {
    g.save();
    boxPx(g, -r * 0.45, -r * 1.05, r * 0.9, r * 0.3, '#8d96a3', COLORS.outline);
    boxPx(g, -r, -r * 0.78, r * 2, r * 1.5, COLORS.cream);
    rectPx(g, -r * 0.92, -r * 0.7, r * 1.84, r * 0.22, '#e3eef0');
    rectPx(g, -r, -r * 0.1, r * 2, 3, '#9bb9bd');
    // 红十字
    pxPoly(g, [[-r * 0.2, -r * 0.56], [r * 0.2, -r * 0.56], [r * 0.2, -r * 0.22], [r * 0.54, -r * 0.22], [r * 0.54, r * 0.12], [r * 0.2, r * 0.12], [r * 0.2, r * 0.48], [-r * 0.2, r * 0.48], [-r * 0.2, r * 0.12], [-r * 0.54, r * 0.12], [-r * 0.54, -r * 0.22], [-r * 0.2, -r * 0.22]], '#d9482b');
    boxPx(g, -r * 0.16, -r * 0.9, r * 0.32, r * 0.18, '#e4c670', COLORS.outline);
    g.restore();
  }

  // 降落伞药箱：红白条纹伞盖 + 四根伞绳 + 下方摇摆急救箱。
  function drawParachuteKitPx(g, r, phase) {
    g.save();
    g.rotate(Math.sin(phase || 0) * 0.1);
    const cy = -r * 1.55, w = r * 1.55, h = r * 1.05;
    for (const sx of [-1.25, -0.55, 0.55, 1.25]) {
      pxLine(g, sx * r, cy + h * 0.3, sx * r * 0.42, -r * 0.55, COLORS.outline, 3);
    }
    for (let s = 0; s < 4; s++) {
      const x0 = -w + (s * w * 2) / 4, x1 = x0 + w * 0.5, xm = (x0 + x1) * 0.5;
      const t0 = cy - h * (1 - Math.pow(Math.abs(x0 / w), 1.8) * 0.85);
      const tm = cy - h * (1 - Math.pow(Math.abs(xm / w), 1.8) * 0.85);
      const t1 = cy - h * (1 - Math.pow(Math.abs(x1 / w), 1.8) * 0.85);
      const col = s % 2 === 0 ? '#d9482b' : COLORS.cream;
      pxShape(g, [[x0, cy + h * 0.3], [x0, t0], [xm, tm], [x1, t1], [x1, cy + h * 0.3]], col, COLORS.outline);
    }
    boxPx(g, -w * 0.96, cy + h * 0.24, w * 1.92, r * 0.14, '#e4c670', COLORS.outline);
    drawMedkitBoxPx(g, r * 0.66);
    g.restore();
  }

  // 棋子造型：pawn/rook/knight/bishop/queen/king/guard，带黄铜经纬座圈（棋局坐标感，不刷方格）。
  function drawChessIconPx(g, kind, r, dark) {
    g.save();
    const body = dark ? '#5c4478' : '#f5ecd4';
    const hi = dark ? '#9d84c2' : '#ffffff';
    const shade = dark ? '#3f2e56' : '#cbb98e';
    const trim = dark ? '#e4c670' : '#bf9a44';
    const rim = COLORS.outline;
    // 底部经纬轨圆环（贴飞行方向的细椭圆，像棋盘格坐标环）
    pxEllipseRing(g, 0, Math.round(r * 0.92), Math.round(r * 1.28), Math.max(4, Math.round(r * 0.34)), trim, 2);
    // 阶梯底座
    boxPx(g, -r * 0.66, r * 0.56, r * 1.32, r * 0.34, trim, rim);
    boxPx(g, -r * 0.52, r * 0.34, r * 1.04, r * 0.26, body, rim);
    const stem = (w0, w1, y0, y1) => {
      pxShape(g, [[-w0, y1], [w0, y1], [w1, y0], [-w1, y0]], body, rim);
      pxPoly(g, [[-w1 * 0.85, y0 + 3], [-w1 * 0.3, y0 + 3], [-w0 * 0.35, y1 - 3], [-w0 * 0.85, y1 - 3]], hi);
    };
    if (kind === 'pawn') {
      stem(r * 0.34, r * 0.2, -r * 0.12, r * 0.34);
      boxPx(g, -r * 0.36, -r * 0.2, r * 0.72, r * 0.14, trim, rim);
      pixelDisc(g, 0, -r * 0.52, r * 0.38 + 2, rim);
      pixelDisc(g, 0, -r * 0.52, r * 0.38, body);
      pixelDisc(g, -r * 0.1, -r * 0.62, r * 0.13, hi);
    } else if (kind === 'rook') {
      stem(r * 0.46, r * 0.4, -r * 0.48, r * 0.34);
      boxPx(g, -r * 0.56, -r * 0.96, r * 1.12, r * 0.5, body, rim);
      // 三个城垛齿（棋子轮廓需要，非装饰方格）
      for (const sx of [-0.52, -0.16, 0.2]) boxPx(g, r * sx, -r * 1.1, r * 0.32, r * 0.2, body, rim);
      rectPx(g, -r * 0.46, -r * 0.68, r * 0.92, r * 0.12, trim);
    } else if (kind === 'knight') {
      // 马首侧面剪影：马耳、前额、鼻梁、嘴部、下颌、马颈弧线清晰
      pxShape(g, [
        [-r * 0.48, r * 0.34], [r * 0.5, r * 0.34], [r * 0.52, -r * 0.06], [r * 0.88, -r * 0.28],
        [r * 0.74, -r * 0.68], [r * 0.28, -r * 0.82], [r * 0.1, -r * 1.18], [-r * 0.1, -r * 0.92],
        [-r * 0.5, -r * 0.74], [-r * 0.64, -r * 0.18],
      ], body, rim);
      // 鬃毛黄铜锯齿沿（平涂）
      pxPoly(g, [[-r * 0.1, -r * 0.95], [-r * 0.52, -r * 0.72], [-r * 0.62, -r * 0.2], [-r * 0.42, -r * 0.18], [-r * 0.34, -r * 0.62]], trim);
      rectPx(g, r * 0.36, -r * 0.62, r * 0.14, r * 0.14, rim);
      rectPx(g, r * 0.74, -r * 0.42, r * 0.08, r * 0.08, rim);
    } else if (kind === 'bishop') {
      stem(r * 0.42, r * 0.26, -r * 0.2, r * 0.34);
      pxShape(g, [[0, -r * 1.18], [r * 0.4, -r * 0.68], [r * 0.42, -r * 0.32], [0, -r * 0.18], [-r * 0.42, -r * 0.32], [-r * 0.4, -r * 0.68]], body, rim);
      pxLine(g, -r * 0.14, -r * 0.72, r * 0.16, -r * 0.38, rim, 3);
      pixelDisc(g, 0, -r * 1.22, r * 0.12, trim);
    } else if (kind === 'queen') {
      stem(r * 0.5, r * 0.3, -r * 0.28, r * 0.34);
      pxShape(g, [[-r * 0.6, -r * 0.88], [-r * 0.52, -r * 0.36], [r * 0.52, -r * 0.36], [r * 0.6, -r * 0.88], [r * 0.28, -r * 0.62], [0, -r * 0.96], [-r * 0.28, -r * 0.62]], body, rim);
      for (const sx of [-0.6, -0.3, 0, 0.3, 0.6]) {
        pixelDisc(g, r * sx, -r * (sx === 0 ? 1.06 : (Math.abs(sx) > 0.4 ? 0.96 : 0.76)), r * 0.12, trim);
      }
      boxPx(g, -r * 0.54, -r * 0.4, r * 1.08, r * 0.14, trim, rim);
    } else {
      // king / guard
      stem(r * 0.54, r * 0.34, -r * 0.3, r * 0.34);
      pxShape(g, [[-r * 0.6, -r * 0.42], [-r * 0.72, -r * 0.88], [-r * 0.34, -r * 0.74], [0, -r * 0.94], [r * 0.34, -r * 0.74], [r * 0.72, -r * 0.88], [r * 0.6, -r * 0.42]], body, rim);
      boxPx(g, -r * 0.58, -r * 0.44, r * 1.16, r * 0.14, trim, rim);
      // 王冠十字顶饰（国际象棋王标准标识）
      boxPx(g, -r * 0.09, -r * 1.38, r * 0.18, r * 0.46, trim, rim);
      boxPx(g, -r * 0.24, -r * 1.24, r * 0.48, r * 0.16, trim, rim);
      if (kind === 'guard') {
        // 破防重棋两侧护盾翼
        for (const s of [-1, 1]) {
          pxShape(g, [[s * r * 0.68, -r * 0.42], [s * r * 1.14, -r * 0.66], [s * r * 1.22, r * 0.12], [s * r * 0.84, r * 0.36]], trim, rim);
          pxLine(g, s * r * 0.95, -r * 0.42, s * r * 0.98, r * 0.16, body, 4);
        }
        pxRing(g, 0, -r * 0.5, Math.round(r * 1.1), trim, 2);
      }
    }
    g.restore();
  }

  // 磁铁回旋钩（马蹄磁铁 + 磁感弧线，不画齿轮螺母）。
  function drawMagnetHookPx(g, r, phase) {
    g.save();
    // 马蹄形主体（U 字口朝上）
    pxShape(g, [
      [-r * 0.85, -r * 0.95], [-r * 0.32, -r * 0.95], [-r * 0.32, -r * 0.05], [-r * 0.2, r * 0.34],
      [r * 0.2, r * 0.34], [r * 0.32, -r * 0.05], [r * 0.32, -r * 0.95], [r * 0.85, -r * 0.95],
      [r * 0.88, r * 0.15], [r * 0.52, r * 0.85], [0, r * 0.98], [-r * 0.52, r * 0.85], [-r * 0.88, r * 0.15],
    ], '#d9482b', COLORS.outline);
    pxPoly(g, [[0.06, 0.3], [0.32, -0.05], [0.32, -0.95], [0.85, -0.95], [0.88, 0.15], [0.52, 0.85], [0.06, 0.96]].map((p) => [p[0] * r, p[1] * r]), '#4a7fa8');
    // 两端银白磁极帽
    boxPx(g, -r * 0.88, -r * 1.06, r * 0.58, r * 0.26, '#e6eef5', COLORS.outline);
    boxPx(g, r * 0.3, -r * 1.06, r * 0.58, r * 0.26, '#e6eef5', COLORS.outline);
    // 磁极之间跃动的火花
    const on = Math.sin((phase || 0) * 18) > -0.2;
    if (on) {
      pxLine(g, -r * 0.24, -r * 0.7, r * 0.08, -r * 0.52, '#f6dc72', 3);
      pxLine(g, r * 0.08, -r * 0.52, -r * 0.06, -r * 0.3, '#f6dc72', 3);
      pxLine(g, -r * 0.06, -r * 0.3, r * 0.24, -r * 0.66, COLORS.cream, 3);
    }
    g.restore();
  }

  // 沙锤（沙锤姐专属）：葫芦形腔体 + 菱形饰带 + 木柄 + 摇动彩纸屑。
  function drawMaracaPx(g, r, phase) {
    g.save();
    g.rotate(Math.sin((phase || 0) * 26) * 0.38 - 0.35);
    // 木柄
    boxPx(g, -r * 1.38, -2.5, r * 1.25, 5, '#8a5638');
    // 葫芦腔体（上小下大圆葫芦）
    pixelDisc(g, r * 0.05, -r * 0.32, r * 0.52 + 2, COLORS.outline);
    pixelDisc(g, r * 0.12, r * 0.24, r * 0.68 + 2, COLORS.outline);
    pixelDisc(g, r * 0.05, -r * 0.32, r * 0.52, '#f0c231');
    pixelDisc(g, r * 0.12, r * 0.24, r * 0.68, '#e46a4a');
    // 中部双色菱纹环带
    pxShape(g, [[-r * 0.5, r * 0.02], [0, -r * 0.2], [r * 0.66, r * 0.02], [r * 0.56, r * 0.22], [0, r * 0.04], [-r * 0.46, r * 0.22]], '#4f8a7c', COLORS.outline);
    pixelEllipse(g, -r * 0.14, -r * 0.38, r * 0.15, r * 0.2, COLORS.cream);
    // 摇动时飞出的彩纸屑
    const cols = ['#e4c670', '#5ec8c0', '#d9482b'];
    for (let q = 0; q < 3; q++) {
      const a = -0.8 + q * 0.7 + Math.sin((phase || 0) * 20 + q) * 0.2;
      rectPx(g, r * 0.6 + Math.cos(a) * r * 1.1, -r * 0.4 + Math.sin(a) * r * 1.2, 5, 4, cols[q]);
    }
    g.restore();
  }

  // 像素问号 / 叹号符（ENTP 言灵专属，硬边整数网格）。
  function drawGlyphBoltPx(g, kind, s, fill, rim) {
    g.save();
    if (kind === 'question') {
      const p = [
        [-1, -3], [1, -3], [2, -2], [2, -1], [1, 0], [0, 1], [0, 2],
      ];
      // 描边层
      const drawCell = (col, ox, oy, grow) => {
        g.fillStyle = col;
        for (const [gx, gy] of p) g.fillRect(Math.round(ox + gx * s - grow), Math.round(oy + gy * s - grow), s + grow * 2, s + grow * 2);
        g.fillRect(Math.round(ox + 0 * s - grow), Math.round(oy + 4 * s - grow), s + grow * 2, s + grow * 2);
      };
      drawCell(rim || COLORS.outline, -s, -s, 2);
      drawCell(rim || COLORS.outline, s, -s, 2);
      drawCell(rim || COLORS.outline, -s, s, 2);
      drawCell(rim || COLORS.outline, s, s, 2);
      drawCell(fill, 0, 0, 0);
      // 上方高光
      rectPx(g, -s - 1, -3 * s - 1, s * 2, 3, COLORS.cream);
    } else {
      boxPx(g, -s * 0.5, -s * 3.2, s, s * 4.2, fill, rim || COLORS.outline);
      boxPx(g, -s * 0.5, s * 1.8, s, s * 1.1, fill, rim || COLORS.outline);
      rectPx(g, -s * 0.5 + 1, -s * 3, s * 0.5 - 1, s * 3.2, COLORS.cream);
    }
    g.restore();
  }

  // 星瓶倾倒星河（水瓶专属）：倾斜银瓶 + 流出的星河水滴与星芒。
  function drawStarBottlePx(g, r, dir, age) {
    g.save();
    g.scale(dir >= 0 ? 1 : -1, 1);
    g.save();
    g.rotate(1.12); // 瓶口朝右下前方倾倒
    drawFlaskPx(g, r * 0.8, '#3c9ad0', '#b5f4ec', '#e4f7ff');
    g.restore();
    // 从瓶口流出的星河弧线
    for (let q = 0; q < 5; q++) {
      const t = ((age * 2.4 + q * 0.2) % 1);
      const sx = r * 0.62 + t * r * 2.3, sy = -r * 0.05 + t * t * r * 1.1;
      pxStar(g, sx, sy, Math.max(3, r * 0.24 * (1 - t * 0.5)), 2, 4, age * 6 + q, q % 2 ? '#fbf3df' : '#7ad2f5', null);
    }
    pxLine(g, r * 0.5, -r * 0.12, r * 1.4, r * 0.22, '#7ad2f5', 3);
    g.restore();
  }

  // 蝎尾毒钩：分节蝎尾沿弧线勾起 + 末端弯刺 + 毒液滴。
  function drawScorpionTailPx(g, r, phase) {
    g.save();
    const pts = [];
    for (let q = 0; q < 5; q++) {
      const a = Math.PI * 0.85 - q * 0.42;
      pts.push([Math.cos(a) * r * 0.85 + r * 0.15, Math.sin(a) * r * 0.95 - r * 0.1]);
    }
    for (let q = 0; q < pts.length - 1; q++) {
      pxLine(g, pts[q][0], pts[q][1], pts[q + 1][0], pts[q + 1][1], COLORS.outline, 7);
      pxLine(g, pts[q][0], pts[q][1], pts[q + 1][0], pts[q + 1][1], '#8a3d78', 4);
    }
    pts.forEach(([x, y], q) => {
      boxPx(g, x - r * 0.2, y - r * 0.2, r * 0.4, r * 0.4, q % 2 ? '#9b6bb0' : '#7c4a8f', COLORS.outline);
    });
    // 末端毒钩（向左下勾回）+ 绿毒珠
    const tip = pts[pts.length - 1];
    pxShape(g, [[tip[0] - r * 0.12, tip[1] - r * 0.22], [tip[0] + r * 0.36, tip[1] - r * 0.1], [tip[0] + r * 0.22, tip[1] + r * 0.46], [tip[0] + r * 0.02, tip[1] + r * 0.22]], '#5c2a52', COLORS.outline);
    const drip = Math.sin(phase || 0) * 2;
    pixelDisc(g, tip[0] + r * 0.2, tip[1] + r * 0.56 + drip, 3.5, '#8ce86a');
    g.restore();
  }

  // 主题弹体余迹：按角色/母题类别绘制贴合主题的尾迹（棋子经纬碎光、蝶粉鳞粉、剑气星点、水沫等）。
  function drawMotifTrail(g, id, x, y, dir, r, fx, age, k) {
    g.save();
    if (id.indexOf('butterfly') === 0) {
      // 蝶粉光尘：交错淡粉/金小菱形
      for (let q = 1; q <= 4; q++) {
        const dx = x - dir * (r + q * 10), dy = y + Math.sin(age * 18 - q * 1.4 + k) * 6;
        pxStar(g, dx, dy, 4 - q * 0.5, 1.5, 4, age * 4 + q, q % 2 ? fx.hi : COLORS.cream, null);
      }
    } else if (id.indexOf('chess') === 0) {
      // 经纬刻线短轨
      for (let q = 1; q <= 3; q++) {
        const dx = x - dir * (r + q * 13);
        rectPx(g, dx - 5, y - r * 0.7, 10, 2, fx.hi);
        rectPx(g, dx - 2, y + r * 0.6, 4, 4, COLORS.cream);
      }
    } else if (id.indexOf('holy_sword') === 0 || id.indexOf('sun_sword') === 0 || id === 'sword_wave' || id === 'sword_star') {
      // 金色剑芒细尾
      for (let q = 0; q < 2; q++) {
        const dy = q === 0 ? -r * 0.45 : r * 0.45;
        pxLine(g, x - dir * (r * 0.9), y + dy, x - dir * (r * 2.4), y + dy * 1.15, q === 0 ? fx.hi : fx.main, 3);
      }
      pxStar(g, x - dir * (r * 1.9), y, 5, 2, 4, age * 8, COLORS.cream, null);
    } else if (id.indexOf('flask') === 0 || id === 'bubble_tornado' || id === 'water_bubble' || id === 'dream_bubble' || id === 'water_drop') {
      // 泡泡试剂尾迹
      for (let q = 1; q <= 3; q++) {
        drawBubblePixel(g, x - dir * (r + q * 11), y - q * 4 + Math.sin(age * 12 + q) * 3, 3.5 + (q % 2) * 2, fx.hi);
      }
    } else if (id.indexOf('drill') === 0 || id === 'magnet_hook') {
      // 高速旋转破风弧
      for (let q = 1; q <= 3; q++) {
        pxEllipseRing(g, Math.round(x - dir * (r * 0.6 + q * 11)), Math.round(y), Math.max(3, Math.round(3 + q)), Math.round(r * 0.85), q % 2 ? fx.hi : COLORS.steel, 2);
      }
    } else if (id.indexOf('flame') >= 0 || id.indexOf('meteor') >= 0 || id === 'lava_meteor') {
      // 平涂火焰舌（无渐变光晕）
      pxShape(g, [[x - dir * r * 0.8, y - r * 0.5], [x - dir * (r * 2.3), y - r * 0.35 + Math.sin(age * 30) * 4], [x - dir * (r * 3.0), y], [x - dir * (r * 2.2), y + r * 0.4], [x - dir * r * 0.8, y + r * 0.5]], '#d9482b', COLORS.outline);
      pxPoly(g, [[x - dir * r * 0.8, y - r * 0.25], [x - dir * (r * 1.8), y], [x - dir * r * 0.8, y + r * 0.25]], '#ffd76e');
    } else {
      // 其它母题：两条干净细尾流 + 一颗小星点（避免粗笨大方块）
      pxLine(g, x - dir * (r * 0.8), y - r * 0.28, x - dir * (r * 2.2), y - r * 0.32, fx.trail, 3);
      pxLine(g, x - dir * (r * 0.8), y + r * 0.28, x - dir * (r * 1.8), y + r * 0.34, fx.hi, 2);
    }
    g.restore();
  }

  // 主题母题图标总入口：按 id 绘制 120+ 种清晰母题；opt.orient 控制是否随速度俯仰。
  function drawMotifIcon(g, id, r, age, vx, vy, fx, opt) {
    g.save();
    opt = opt || {};
    const rr = Math.max(5, r || 14);
    const sgn = opt.dir != null ? (opt.dir >= 0 ? 1 : -1) : ((vx || 0) >= 0 ? 1 : -1);
    const pitch = clamp(Math.atan2(-(vy || 0), Math.max(110, Math.abs(vx || 0))), -0.85, 0.85);
    const localPitch = pitch;
    const spin = (age || 0);
    const fxm = fx || TYPE_FX[0];
    const upTilt = Math.sin(spin * 7) * 0.09;

    switch (id) {
      // ---------- INTJ 棋子系列 ----------
      case 'chess_pawn': drawChessIconPx(g, 'pawn', rr, false); break;
      case 'chess_rook': drawChessIconPx(g, 'rook', rr, true); break;
      case 'chess_bishop': drawChessIconPx(g, 'bishop', rr, false); break;
      case 'chess_knight':
        g.scale(sgn, 1); g.rotate(localPitch * 0.4); drawChessIconPx(g, 'knight', rr, true); break;
      case 'chess_queen': drawChessIconPx(g, 'queen', rr, false); break;
      case 'chess_king': drawChessIconPx(g, 'king', rr, false); break;
      case 'chess_guard': drawChessIconPx(g, 'guard', rr * 1.1, true); break;

      // ---------- INTP 药水/陀螺/沸泡 ----------
      case 'flask_purple':
      case 'flask_green':
        g.rotate(Math.sin(spin * 11) * 0.28);
        drawFlaskPx(g, rr, id === 'flask_green' ? '#5aa678' : '#8e5cb0', id === 'flask_green' ? '#d9ffd2' : '#eed4ff', '#e6e2f0');
        break;
      case 'reagent_bomb': {
        // 圆底烧瓶炸弹：圆肚试剂液 + 软木塞 + 引线火星
        pixelDisc(g, 0, rr * 0.1, rr + 2, COLORS.outline);
        pixelDisc(g, 0, rr * 0.1, rr, '#d9e8ee');
        pixelDisc(g, 0, rr * 0.28, rr * 0.82, '#e05a47');
        rectPx(g, -rr * 0.45, -rr * 0.28, rr * 0.9, rr * 0.14, '#ffd0c2');
        boxPx(g, -rr * 0.32, -rr * 1.06, rr * 0.64, rr * 0.3, '#b8864b', COLORS.outline);
        pxLine(g, 0, -rr * 1.06, rr * 0.3, -rr * 1.32, '#3d2b22', 3);
        pxStar(g, rr * 0.34, -rr * 1.34, rr * 0.28, rr * 0.12, 4, spin * 20, '#ffd76e', COLORS.outline);
        pixelDisc(g, -rr * 0.35, rr * 0.02, rr * 0.2, '#ffffff');
        break;
      }
      case 'gyro_top': {
        // 反证陀螺：倒锥尖底 + 圆盘身 + 高速旋环
        g.rotate(Math.sin(spin * 24) * 0.14);
        pxEllipseRing(g, 0, rr * 0.25, Math.round(rr * 1.5), Math.max(3, Math.round(rr * 0.35)), fxm.hi, 2);
        pxShape(g, [[-rr * 0.98, -rr * 0.1], [rr * 0.98, -rr * 0.1], [rr * 0.2, rr * 0.85], [0, rr * 1.2], [-rr * 0.2, rr * 0.85]], '#6d4f7c', COLORS.outline);
        pixelEllipse(g, 0, -rr * 0.14, rr, rr * 0.32, '#9fd0b0');
        pxEllipseRing(g, 0, Math.round(-rr * 0.14), Math.round(rr), Math.max(3, Math.round(rr * 0.32)), COLORS.outline, 3);
        boxPx(g, -rr * 0.18, -rr * 0.92, rr * 0.36, rr * 0.62, '#e4c670', COLORS.outline);
        for (let q = -1; q <= 1; q += 2) pxLine(g, q * rr * 1.1, -rr * 0.1, q * rr * 1.45, -rr * 0.3, COLORS.cream, 2);
        break;
      }
      case 'bubble_tornado': {
        // 沸泡龙卷：旋涡风圈 + 绕圈上升的试剂泡
        pxEllipseRing(g, 0, rr * 0.5, Math.round(rr * 1.15), Math.max(3, Math.round(rr * 0.28)), '#9fd0b0', 3);
        pxEllipseRing(g, 0, 0, Math.round(rr * 0.82), Math.max(3, Math.round(rr * 0.2)), '#b7a6c9', 3);
        pxEllipseRing(g, 0, -rr * 0.48, Math.max(4, Math.round(rr * 0.5)), Math.max(3, Math.round(rr * 0.16)), '#e4c670', 2);
        for (let q = 0; q < 5; q++) {
          const t = (spin * 2.2 + q * 0.2) % 1;
          const a = t * 9 + q * 1.25;
          const bx = Math.cos(a) * rr * (0.55 + 0.45 * t), by = rr * 0.65 - t * rr * 1.75;
          drawBubblePixel(g, bx, by, rr * (0.2 + 0.1 * t), q % 2 ? '#9fd0b0' : '#d9c8dd');
        }
        break;
      }

      // ---------- ENTJ 统帅令旗枪矛 ----------
      case 'banner_spear':
        g.scale(sgn, 1); g.rotate(localPitch);
        drawTridentPx(g, rr * 2.6, '#bf9a44', '#f3d98b', COLORS.cream);
        // 枪缨红穗
        pxShape(g, [[-rr * 0.2, -rr * 0.2], [-rr * 1.5, -rr * 0.75], [-rr * 1.2, 0], [-rr * 1.5, rr * 0.75], [-rr * 0.2, rr * 0.2]], '#c44a36', COLORS.outline);
        break;
      case 'command_flag':
        g.rotate(Math.sin(spin * 8) * 0.14 + (sgn < 0 ? 0.25 : -0.15));
        boxPx(g, -3, -rr * 1.55, 6, rr * 3.1, '#8a6624');
        pxShape(g, [[3, -rr * 1.48], [rr * 1.65, -rr * 1.28], [rr * 1.35, -rr * 0.42], [3, -rr * 0.5]], '#c44a36', COLORS.outline);
        pxPoly(g, [[8, -rr * 1.25], [rr * 1.2, -rr * 1.12], [rr * 1.05, -rr * 0.72], [8, -rr * 0.76]], '#e4c670');
        pxStar(g, 0, -rr * 1.64, rr * 0.28, rr * 0.12, 4, 0, '#f3d98b', COLORS.outline);
        break;
      case 'gold_halberd':
        g.scale(sgn, 1); g.rotate(localPitch);
        boxPx(g, -rr * 1.7, -3, rr * 3.2, 6, '#8a6624');
        pxShape(g, [[rr * 1.5, 0], [rr * 0.8, -rr * 0.42], [rr * 0.65, -rr * 1.05], [rr * 0.2, -rr * 0.85], [rr * 0.35, -rr * 0.3], [-rr * 0.3, -rr * 0.2], [rr * 0.35, rr * 0.28], [rr * 0.8, rr * 0.36]], '#e4c670', COLORS.outline);
        pxLine(g, -rr * 1.5, -1, rr * 1.3, -1, '#fff3c4', 2);
        break;
      case 'crown_crest':
        // 王冠军徽（大姐头王权威压）
        pxShape(g, [[-rr, -rr * 0.35], [-rr * 0.82, -rr * 1.05], [-rr * 0.32, -rr * 0.62], [0, -rr * 1.22], [rr * 0.32, -rr * 0.62], [rr * 0.82, -rr * 1.05], [rr, -rr * 0.35]], '#f5c231', COLORS.outline);
        boxPx(g, -rr * 1.02, -rr * 0.42, rr * 2.04, rr * 0.4, '#e08b1d', COLORS.outline);
        for (const sx of [-0.82, 0, 0.82]) pixelDisc(g, sx * rr, -rr * (sx === 0 ? 1.3 : 1.14), rr * 0.14, '#d9482b');
        rectPx(g, -rr * 0.3, -rr * 0.3, rr * 0.6, rr * 0.14, '#d9482b');
        break;
      case 'arrow_command':
        g.scale(sgn, 1); g.rotate(localPitch);
        drawArrowPixel(g, rr * 2.8, '#e4c670', '#fff0a6', '#c44a36');
        pxShape(g, [[-rr * 1.2, -rr * 0.3], [-rr * 2.2, -rr * 0.7], [-rr * 1.85, 0], [-rr * 2.2, rr * 0.7], [-rr * 1.2, rr * 0.3]], '#c44a36', COLORS.outline);
        break;

      // ---------- ENTP 言灵引号/问号/叹号 ----------
      case 'quote_mark': g.rotate(Math.sin(spin * 9) * 0.12); drawMiniQuoteGlyph(g, 0, 0, rr / 8.5, '#d9c8dd'); break;
      case 'quote_mark_red': g.rotate(Math.sin(spin * 11) * 0.12); drawMiniQuoteGlyph(g, 0, 0, rr / 8.5, '#e86858'); break;
      case 'quote_mark_gold': drawMiniQuoteGlyph(g, 0, 0, rr / 8.2, '#f3df8e'); break;
      case 'question_bolt': drawGlyphBoltPx(g, 'question', rr * 0.34, '#e4c670', COLORS.outline); break;
      case 'exclaim_bolt': drawGlyphBoltPx(g, 'exclaim', rr * 0.42, '#d9482b', COLORS.outline); break;

      // ---------- INFJ 灯系 ----------
      case 'lantern': drawHangingLanternPx(g, rr, '#4f6b55', '#ffe7a0', false); break;
      case 'lantern_gold': drawHangingLanternPx(g, rr, '#c8a03a', '#fff6d2', false); break;
      case 'lantern_heart': drawHangingLanternPx(g, rr, '#5c8a6a', '#ffe7a0', true); break;
      case 'lotus_lamp': {
        // 莲灯：五瓣粉白莲瓣托暖金灯芯
        for (let q = -2; q <= 2; q++) {
          drawPetalBlade(g, q * rr * 0.28, rr * 0.18 - Math.abs(q) * 2, rr * 1.05, rr * 0.44, -Math.PI / 2 + q * 0.46, q % 2 ? '#f4c8d8' : '#fbf3df', '#d98aa8');
        }
        drawEnergyOrb(g, 0, -rr * 0.08, rr * 0.34, '#e4c670', '#fff3c4', COLORS.cream);
        break;
      }
      case 'lantern_wisp':
        pxRing(g, 0, 0, Math.round(rr * 1.25), fxm.hi, 2);
        drawHangingLanternPx(g, rr * 0.72, '#4f6b55', '#ffe7a0', false);
        break;

      // ---------- INFP 灵蝶系列（五色振翅灵蝶，全部真蝴蝶！） ----------
      case 'butterfly_pink':
        g.scale(sgn, 1); g.rotate(localPitch);
        drawSideButterflyPx(g, rr, '#eea6c2', '#c87a9e', spin * 28, COLORS.cream);
        break;
      case 'butterfly_blue':
        g.scale(sgn, 1); g.rotate(localPitch);
        drawSideButterflyPx(g, rr, '#5aa6d8', '#3878b0', spin * 28, COLORS.cream);
        break;
      case 'butterfly_gold':
        g.scale(sgn, 1); g.rotate(localPitch);
        drawSideButterflyPx(g, rr, '#f2c14e', '#c98e24', spin * 28, '#fff8dc');
        break;
      case 'butterfly_violet':
        g.scale(sgn, 1); g.rotate(localPitch);
        drawSideButterflyPx(g, rr, '#a886d8', '#7452a8', spin * 28, '#f4e8ff');
        break;
      case 'butterfly_mint':
        g.scale(sgn, 1); g.rotate(localPitch);
        drawSideButterflyPx(g, rr, '#7cc8a8', '#4a9678', spin * 28, '#fbf3df');
        break;

      // ---------- ENFJ 圣剑系列（大剑哥） ----------
      case 'holy_sword':
        g.scale(sgn, 1); g.rotate(localPitch);
        drawCrossSwordPx(g, rr * 2.8, '#f5eedc', '#d8c8a0', '#e4c670', '#3f7a5c');
        break;
      case 'holy_sword_gold':
        g.scale(sgn, 1); g.rotate(localPitch);
        drawCrossSwordPx(g, rr * 2.9, '#ffe37a', '#d9a728', '#fbf3df', '#c44a36');
        break;
      case 'sun_sword':
        g.scale(sgn, 1); g.rotate(localPitch);
        drawCrossSwordPx(g, rr * 3.2, '#fff3c4', '#f5c231', '#d9482b', '#f5c231');
        break;
      case 'sword_wave': {
        // 金色上扬圣剑气弧：大月牙波刃 + 剑锷金十字 + 亮芯
        g.scale(sgn, 1); g.rotate(localPitch * 0.6 - 0.12);
        pxShape(g, [[-rr * 1.5, -rr * 1.15], [rr * 0.5, -rr * 1.05], [rr * 1.55, -rr * 0.2], [rr * 1.62, 0], [rr * 1.5, rr * 0.42], [rr * 0.5, rr * 1.05], [-rr * 1.5, rr * 1.15], [-rr * 0.4, 0]], '#d8a828', COLORS.outline);
        pxPoly(g, [[-rr * 0.9, -rr * 0.72], [rr * 0.55, -rr * 0.62], [rr * 1.25, -rr * 0.1], [rr * 1.28, 0], [rr * 1.15, rr * 0.22], [rr * 0.55, rr * 0.62], [-rr * 0.9, rr * 0.72], [rr * 0.05, 0]], '#f6dc72');
        pxPoly(g, [[rr * 0.2, -rr * 0.34], [rr * 0.95, -rr * 0.12], [rr * 1.05, 0], [rr * 0.95, rr * 0.12], [rr * 0.2, rr * 0.34], [rr * 0.5, 0]], COLORS.cream);
        pxStar(g, -rr * 0.15, 0, rr * 0.4, rr * 0.14, 4, 0, '#fff8dc', null);
        break;
      }
      case 'sword_star':
        pxStar(g, 0, 0, rr * 1.35, rr * 0.42, 4, 0, '#e4c670', COLORS.outline);
        pxStar(g, 0, 0, rr * 0.85, rr * 0.3, 4, 0, COLORS.cream, null);
        break;

      // ---------- ENFP 风车/气球/纸飞机 ----------
      case 'pinwheel': g.rotate(spin * 11); drawPinwheelPx(g, rr * 1.15, 0); break;
      case 'pinwheel_rainbow':
        g.rotate(spin * 14);
        for (let q = 0; q < 4; q++) {
          g.save(); g.rotate(q * Math.PI / 2);
          pxShape(g, [[0, 0], [rr * 1.25, -rr * 1.1], [rr * 1.3, 0]], ['#e8564a', '#3ea8e8', '#f5c842', '#7cc86a'][q], COLORS.outline);
          g.restore();
        }
        pixelDisc(g, 0, 0, rr * 0.24, COLORS.cream);
        break;
      case 'balloon_color':
        drawBalloonPx(g, rr, ['#e8564a', '#3ea8e8', '#f5c842', '#7cc86a', '#d56a9e'][Math.floor(Math.abs(opt.seed || 0)) % 5], COLORS.cream, false);
        break;
      case 'balloon_hotair':
        g.rotate(Math.sin(spin * 4) * 0.08);
        drawBalloonPx(g, rr, '#f28c3c', '#fff0c2', true);
        rectPx(g, -rr * 0.2, -rr * 0.95, rr * 0.4, rr * 1.1, '#e8564a');
        break;
      case 'paper_plane':
        g.scale(sgn, 1); g.rotate(clamp(localPitch * 0.8, -0.6, 0.6));
        drawPaperPlanePx(g, rr * 1.25, ['#e8564a', '#3ea8e8', '#f5c842'][(Math.floor(spin * 3) % 3)]);
        break;

      // ---------- ISTJ 铁尺/钢钉/红章/卡尺 ----------
      case 'ruler_navy': g.scale(sgn, 1); g.rotate(localPitch); drawRulerPx(g, rr * 2.7, '#3f6073', '#e4c670', '#c44a36'); break;
      case 'ruler_gold': g.scale(sgn, 1); g.rotate(localPitch); drawRulerPx(g, rr * 2.6, '#7a5c24', '#fff0a6', '#3f6073'); break;
      case 'stamp_red': drawSteelSealPx(g, rr * 1.65, '#b84032', '#e4c670'); break;
      case 'caliper': g.scale(sgn, 1); g.rotate(localPitch); drawCaliperPx(g, rr * 2.4); break;
      case 'bolt_steel':
        g.scale(sgn, 1); g.rotate(localPitch);
        pxShape(g, [[rr * 1.9, 0], [-rr * 1.2, -rr * 0.22], [-rr * 1.2, rr * 0.22]], '#c3d3d8', COLORS.outline);
        boxPx(g, -rr * 1.42, -rr * 0.46, rr * 0.4, rr * 0.92, '#e4c670', COLORS.outline);
        pxLine(g, -rr * 1.0, -1, rr * 1.5, -1, COLORS.cream, 2);
        break;

      // ---------- ISFJ 护士/热饮/急救箱 ----------
      case 'medkit': g.rotate(upTilt); drawMedkitBoxPx(g, rr * 0.9); break;
      case 'med_cross_shield':
        pxShape(g, [[-rr, -rr], [rr, -rr], [rr, rr * 0.2], [0, rr * 1.12], [-rr, rr * 0.2]], '#4f7f8c', COLORS.outline);
        pxPoly(g, [[-rr * 0.76, -rr * 0.78], [rr * 0.76, -rr * 0.78], [rr * 0.76, rr * 0.12], [0, rr * 0.86], [-rr * 0.76, rr * 0.12]], '#5aa6a8');
        rectPx(g, -rr * 0.18, -rr * 0.52, rr * 0.36, rr * 1.1, COLORS.cream);
        rectPx(g, -rr * 0.55, -rr * 0.15, rr * 1.1, rr * 0.36, COLORS.cream);
        break;
      case 'warm_cup': {
        // 热饮杯：奶白青边马克杯 + 把手 + 袅袅热气 + 杯碟
        pixelEllipse(g, 0, rr * 0.88, rr * 1.05, rr * 0.2, '#e4c670');
        boxPx(g, -rr * 0.78, -rr * 0.62, rr * 1.45, rr * 1.38, '#4f7f8c');
        rectPx(g, -rr * 0.62, -rr * 0.5, rr * 1.12, rr * 0.16, COLORS.cream);
        drawPixelHeart(g, -rr * 0.06, rr * 0.1, rr * 0.28, '#fbf3df', null);
        pxRing(g, rr * 0.85, rr * 0.05, Math.round(rr * 0.34), COLORS.outline, 6);
        pxRing(g, rr * 0.85, rr * 0.05, Math.round(rr * 0.34), '#4f7f8c', 3);
        for (let q = -1; q <= 1; q += 2) {
          const sx = q * rr * 0.32;
          const lift = (spin * 2.5 + (q > 0 ? 0.4 : 0)) % 1;
          pxLine(g, sx, -rr * 0.85 - lift * rr * 0.3, sx - q * 4, -rr * 1.35 - lift * rr * 0.35, COLORS.cream, 3);
        }
        break;
      }
      case 'parachute_kit': drawParachuteKitPx(g, rr * 0.95, spin * 4); break;
      case 'bandage_roll':
        pixelDisc(g, 0, 0, rr * 0.88 + 2, COLORS.outline);
        pixelDisc(g, 0, 0, rr * 0.88, '#fbf3df');
        pxRing(g, 0, 0, Math.round(rr * 0.56), '#d8cbb2', 3);
        pxRing(g, 0, 0, Math.round(rr * 0.3), COLORS.outline, 3);
        pxRibbon(g, [[rr * 0.4, rr * 0.6], [rr * 1.3, rr * 0.95], [rr * 2.0, rr * 0.7]], 7, '#fbf3df', '#d8cbb2');
        break;

      // ---------- ESTJ 尺子哥精钢直尺系列 ----------
      case 'iron_ruler': g.scale(sgn, 1); g.rotate(localPitch); drawRulerPx(g, rr * 3.0, '#5f748c', '#e4c670', '#c44a36'); break;
      case 'iron_ruler_red': g.scale(sgn, 1); g.rotate(localPitch); drawRulerPx(g, rr * 2.8, '#7c3a36', '#f3d98b', '#e4c670'); break;
      case 'ruler_stamp':
        g.rotate(Math.sin(spin * 8) * 0.15 - 0.25);
        drawRulerPx(g, rr * 2.4, '#5f748c', '#e4c670', '#c44a36');
        g.save(); g.translate(rr * 0.35, -rr * 0.85); drawSteelSealPx(g, rr * 0.85, '#b84032', '#f3d98b'); g.restore();
        break;
      case 'ruler_gavel':
        g.scale(sgn, 1); g.rotate(localPitch);
        drawRulerPx(g, rr * 3.2, '#4b5e78', '#f3d98b', '#d9482b');
        pxLine(g, -rr * 2.1, -rr * 0.7, -rr * 2.1, rr * 0.7, '#c44a36', 5);
        break;
      case 'bolt_ruler': g.scale(sgn, 1); g.rotate(localPitch); drawRulerPx(g, rr * 2.2, '#3f4d63', '#f3d98b', '#d9482b'); break;

      // ---------- ESFJ 蛋糕哥系列 ----------
      case 'cake_slice': g.rotate(upTilt * 0.6); drawCakeSlicePx(g, rr * 0.95, false); break;
      case 'cake_slice_choco': g.rotate(upTilt * 0.6); drawCakeSlicePx(g, rr * 0.95, true); break;
      case 'cake_whole': drawWholeCakePx(g, rr * 0.92, spin); break;
      case 'frost_star':
        pxStar(g, 0, 0, rr * 1.2, rr * 0.56, 5, -Math.PI / 2 + spin * 4, '#fff7e6', COLORS.outline);
        pixelDisc(g, 0, 0, rr * 0.28, '#d9482b');
        break;
      case 'tea_cup_cake': {
        // 纸杯小蛋糕（muffin/cupcake）：纸托褶皱 + 奶油螺旋尖 + 红樱桃
        pxShape(g, [[-rr * 0.72, -rr * 0.1], [rr * 0.72, -rr * 0.1], [rr * 0.52, rr * 0.85], [-rr * 0.52, rr * 0.85]], '#e8b86d', COLORS.outline);
        for (const sx of [-0.36, 0, 0.36]) pxLine(g, sx * rr, -rr * 0.05, sx * rr * 0.75, rr * 0.78, '#b8843a', 2);
        pxShape(g, [[-rr * 0.86, -rr * 0.1], [-rr * 0.64, -rr * 0.6], [-rr * 0.24, -rr * 0.86], [0, -rr * 1.2], [rr * 0.26, -rr * 0.84], [rr * 0.66, -rr * 0.58], [rr * 0.86, -rr * 0.1]], '#fff3dc', COLORS.outline);
        pixelDisc(g, 0, -rr * 1.18, rr * 0.2, '#d9482b');
        break;
      }

      // ---------- ISTP 电钻哥系列（零螺母零齿轮！） ----------
      case 'drill_bit':
        g.scale(sgn, 1); g.rotate(localPitch);
        drawDrillBitPx(g, rr * 3.0, '#aeb9c6', '#eef5ff', '#c8a44e', spin);
        break;
      case 'drill_bit_gold':
        g.scale(sgn, 1); g.rotate(localPitch);
        drawDrillBitPx(g, rr * 3.1, '#d8ae5a', '#fff2c4', '#7c5ca8', spin);
        break;
      case 'drill_copper':
        g.scale(sgn, 1); g.rotate(localPitch);
        drawDrillBitPx(g, rr * 2.8, '#c97a4b', '#ffe0b8', '#8d96a3', spin);
        break;
      case 'drill_lance': {
        // 重装三联破甲钻（三股并排麻花钻同轴推进）
        g.scale(sgn, 1); g.rotate(localPitch);
        drawDrillBitPx(g, rr * 3.4, '#c8d2dc', '#ffffff', '#e4c670', spin * 2);
        g.save(); g.translate(-rr * 0.3, -rr * 0.62); drawDrillBitPx(g, rr * 2.1, '#8d96a3', '#dfe8f0', '#c8a44e', spin * 2); g.restore();
        g.save(); g.translate(-rr * 0.3, rr * 0.62); drawDrillBitPx(g, rr * 2.1, '#8d96a3', '#dfe8f0', '#c8a44e', spin * 2); g.restore();
        break;
      }
      case 'magnet_hook':
        g.rotate(Math.sin(spin * 9) * 0.25);
        drawMagnetHookPx(g, rr * 0.95, spin);
        break;

      // ---------- ISFP 小画家颜料与笔刷 ----------
      case 'paint_splat': {
        g.rotate(spin * 3);
        pxShape(g, [[rr * 1.2, -rr * 0.2], [rr * 0.7, -rr * 1.0], [-rr * 0.3, -rr * 1.12], [-rr * 1.15, -rr * 0.36], [-rr * 0.95, rr * 0.72], [-rr * 0.1, rr * 1.15], [rr * 0.95, rr * 0.65]], '#d9482b', COLORS.outline);
        pixelDisc(g, -rr * 0.34, -rr * 0.25, rr * 0.38, '#f0c231');
        pixelDisc(g, rr * 0.38, rr * 0.22, rr * 0.3, '#4f8a7c');
        rectPx(g, rr * 1.22, -rr * 0.92, 5, 5, '#f0c231');
        rectPx(g, -rr * 1.5, rr * 0.62, 4, 4, '#4f8a7c');
        break;
      }
      case 'brush_stroke':
        g.rotate(spin * 7);
        drawBrushPx(g, rr * 2.7);
        break;
      case 'paint_ribbon': {
        // 三色飘带笔触波（红黄绿三色斜切色带，非颜料滩而是飞扬彩绸）
        g.scale(sgn, 1); g.rotate(localPitch * 0.6);
        pxShape(g, [[-rr * 1.8, -rr * 0.5], [rr * 0.8, -rr * 0.9], [rr * 1.7, -rr * 0.2], [rr * 0.6, -rr * 0.1], [-rr * 1.8, rr * 0.1]], '#d9482b', COLORS.outline);
        pxShape(g, [[-rr * 1.8, rr * 0.05], [rr * 0.6, -rr * 0.1], [rr * 1.7, rr * 0.2], [rr * 0.5, rr * 0.62], [-rr * 1.8, rr * 0.5]], '#f0c231', COLORS.outline);
        break;
      }
      case 'paint_drop':
        pxShape(g, [[0, -rr * 1.2], [rr * 0.75, 0], [rr * 0.7, rr * 0.6], [0, rr * 0.88], [-rr * 0.7, rr * 0.6], [-rr * 0.75, 0]], '#f0c231', COLORS.outline);
        pixelDisc(g, -rr * 0.22, rr * 0.2, rr * 0.2, COLORS.cream);
        break;
      case 'palette_disc':
        pixelEllipse(g, 0, 0, rr * 1.1, rr * 0.85, COLORS.outline);
        pixelEllipse(g, 0, 0, rr * 0.96, rr * 0.72, '#c89552');
        pixelDisc(g, rr * 0.5, -rr * 0.25, rr * 0.24, COLORS.parchDk);
        pixelDisc(g, -rr * 0.42, -rr * 0.28, rr * 0.18, '#d9482b');
        pixelDisc(g, -rr * 0.1, -rr * 0.42, rr * 0.18, '#f0c231');
        pixelDisc(g, -rr * 0.44, rr * 0.2, rr * 0.18, '#4f8a7c');
        break;
      case 'sunflower_big': drawSunflowerPx(g, rr * 1.1, spin * 5, 14); break;

      // ---------- ESTP 墨镜哥滑板/篮球/烈焰 ----------
      case 'skateboard': g.scale(sgn, 1); g.rotate(clamp(localPitch, -0.6, 0.6)); drawSkateboardPx(g, rr * 1.15, true); break;
      case 'basketball': {
        // 篮球（橙皮黑筋线 + 高光）
        pixelDisc(g, 0, 0, rr + 2, COLORS.outline);
        pixelDisc(g, 0, 0, rr, '#e87828');
        pxLine(g, -rr, 0, rr, 0, COLORS.outline, 3);
        pxLine(g, 0, -rr, 0, rr, COLORS.outline, 3);
        g.save(); g.rotate(spin * 8 + 0.4);
        pxRing(g, Math.round(rr * 0.9), 0, Math.round(rr * 0.78), COLORS.outline, 2);
        pxRing(g, -Math.round(rr * 0.9), 0, Math.round(rr * 0.78), COLORS.outline, 2);
        g.restore();
        pixelDisc(g, -rr * 0.34, -rr * 0.36, rr * 0.2, '#ffc27a');
        break;
      }
      case 'flame_comet': case 'flame_kick': {
        // 烈焰流星：火头 + 尾焰
        g.scale(sgn, 1);
        pxShape(g, [[-rr * 2.2, -rr * 0.4], [-rr * 0.6, -rr * 0.95], [rr * 0.85, -rr * 0.55], [rr * 1.15, 0], [rr * 0.85, rr * 0.55], [-rr * 0.6, rr * 0.95], [-rr * 2.2, rr * 0.4], [-rr * 1.5, 0]], '#d9482b', COLORS.outline);
        pixelDisc(g, rr * 0.3, 0, rr * 0.62, '#f5a623');
        pixelDisc(g, rr * 0.38, 0, rr * 0.34, COLORS.cream);
        break;
      }

      // ---------- ESFP 沙锤姐音符/声波/聚光 ----------
      case 'maraca': drawMaracaPx(g, rr, spin); break;
      case 'music_note': drawNotePx(g, rr / 11, false, '#f5c842'); break;
      case 'music_note_gold':
        drawNotePx(g, rr / 10, true, '#e4c670');
        drawSparkleCross(g, -rr, -rr, 4, COLORS.cream, '#e4c670');
        break;
      case 'sound_ring': drawSoundRingPx(g, rr * 1.15, spin * 12); break;
      case 'spotlight_star':
        pxStar(g, 0, 0, rr * 1.55, rr * 0.58, 5, spin * 5, '#f6dc72', COLORS.outline);
        pxStar(g, 0, 0, rr * 0.85, rr * 0.34, 5, spin * 5, '#fff8dc', null);
        break;

      // ---------- 白羊座 火星烈羊 ----------
      case 'ram_horns':
        g.rotate(Math.sin(spin * 8) * 0.12);
        drawRamHornsPx(g, rr * 1.1, '#ffd27a');
        pxStar(g, 0, rr * 0.2, rr * 0.48, rr * 0.2, 4, 0, '#d9482b', COLORS.outline);
        break;
      case 'fire_horn_wave': {
        g.scale(sgn, 1); g.rotate(localPitch * 0.5);
        pxShape(g, [[-rr * 1.6, -rr * 0.7], [-rr * 0.2, -rr * 1.2], [rr * 1.3, -rr * 0.5], [rr * 1.8, 0], [rr * 1.2, rr * 0.55], [-rr * 0.2, rr * 1.1], [-rr * 1.6, rr * 0.7], [-rr * 0.6, 0]], '#c4321c', COLORS.outline);
        pxPoly(g, [[-rr * 0.9, -rr * 0.36], [rr * 0.7, -rr * 0.3], [rr * 1.28, 0], [rr * 0.7, rr * 0.3], [-rr * 0.9, rr * 0.36], [-rr * 0.1, 0]], '#ffd76e');
        break;
      }
      case 'lava_meteor': case 'flame_meteor': {
        g.save();
        g.rotate(spin * 6);
        pxShape(g, [[rr, 0], [rr * 0.4, -rr], [-rr * 0.72, -rr * 0.82], [-rr * 1.08, rr * 0.12], [-rr * 0.4, rr], [rr * 0.58, rr * 0.85]], '#7a3b2c', COLORS.outline);
        pxLine(g, -rr * 0.7, -rr * 0.3, rr * 0.7, rr * 0.35, '#ffd27a', 4);
        pxLine(g, -rr * 0.2, -rr * 0.8, -rr * 0.1, rr * 0.7, '#d9482b', 4);
        g.restore();
        if (id === 'lava_meteor') { g.save(); g.translate(0, -rr * 0.2); drawRamHornsPx(g, rr * 0.75, '#ffd27a'); g.restore(); }
        break;
      }
      case 'fire_spark': pxStar(g, 0, 0, rr * 1.15, rr * 0.42, 4, spin * 8, '#ffd27a', '#d9482b'); break;

      // ---------- 金牛座 金星厚土 ----------
      case 'bull_horn': case 'bull_horn_gold': {
        const hc = id === 'bull_horn_gold' ? '#ffe37a' : '#f3d27a';
        g.scale(sgn, 1); g.rotate(localPitch);
        pxShape(g, [[-rr * 1.5, -rr * 0.95], [-rr * 0.4, -rr * 0.72], [rr * 1.3, -rr * 0.15], [rr * 1.6, 0], [rr * 1.2, rr * 0.22], [-rr * 0.5, rr * 0.05], [-rr * 1.5, -rr * 0.2]], hc, COLORS.outline);
        pxLine(g, -rr * 1.1, -rr * 0.62, rr * 1.25, -rr * 0.04, '#fff8dc', 3);
        break;
      }
      case 'rock_chunk': case 'rock_spire': case 'rock_shard': {
        const s = id === 'rock_spire' ? 1.3 : (id === 'rock_shard' ? 0.8 : 1.05);
        g.rotate(Math.sin(spin * 4) * 0.18 + (id === 'rock_shard' ? spin * 6 : 0));
        pxShape(g, [[rr * 1.05 * s, -rr * 0.2], [rr * 0.4 * s, -rr * s], [-rr * 0.85 * s, -rr * 0.7 * s], [-rr * s, rr * 0.5 * s], [-rr * 0.1, rr * s], [rr * 0.9 * s, rr * 0.55 * s]], '#8d8272', COLORS.outline);
        pxPoly(g, [[-rr * 0.6 * s, -rr * 0.35 * s], [rr * 0.2 * s, -rr * 0.72 * s], [rr * 0.75 * s, -rr * 0.12 * s], [rr * 0.1 * s, rr * 0.12 * s]], '#b8ab92');
        pxLine(g, -rr * 0.5 * s, rr * 0.1 * s, rr * 0.5 * s, -rr * 0.2 * s, '#f3d27a', 4);
        break;
      }

      // ---------- 双子座 双生星轨 ----------
      case 'twin_star_gold': case 'twin_star_cyan': {
        const c1 = id === 'twin_star_gold' ? '#f6dc72' : '#5ec8c0';
        const c2 = id === 'twin_star_gold' ? '#5ec8c0' : '#f6dc72';
        pxRing(g, 0, 0, Math.round(rr * 1.15), COLORS.cream, 2);
        pxStar(g, -rr * 0.45, -rr * 0.25, rr * 0.82, rr * 0.3, 4, spin * 6, c1, COLORS.outline);
        pxStar(g, rr * 0.5, rr * 0.32, rr * 0.72, rr * 0.28, 4, -spin * 6, c2, COLORS.outline);
        break;
      }
      case 'twin_star_small': pxStar(g, 0, 0, rr * 1.2, rr * 0.48, 4, spin * 8, '#5ec8c0', COLORS.outline); break;
      case 'twin_star_link': {
        pxLine(g, -rr * 0.85, -rr * 0.45, rr * 0.85, rr * 0.45, '#e4c670', 4);
        pxStar(g, -rr * 0.8, -rr * 0.42, rr * 0.72, rr * 0.3, 4, spin * 5, '#f6dc72', COLORS.outline);
        pxStar(g, rr * 0.8, rr * 0.42, rr * 0.72, rr * 0.3, 4, -spin * 5, '#5ec8c0', COLORS.outline);
        break;
      }
      case 'twin_dagger':
        g.scale(sgn, 1); g.rotate(localPitch);
        drawPrismLancePx(g, rr * 2.6, '#4fb8c8', '#c8fbff', COLORS.cream);
        break;

      // ---------- 巨蟹座 潮汐蟹壳 ----------
      case 'crab_claw': {
        // 巨蟹大螯：粗壮蟹钳上刃下刃张开咬合 + 尖刺
        g.scale(sgn, 1); g.rotate(localPitch);
        pxShape(g, [[-rr * 1.2, rr * 0.15], [-rr * 0.5, -rr * 0.55], [rr * 0.4, -rr * 0.95], [rr * 1.35, -rr * 0.88], [rr * 0.62, -rr * 0.28], [rr * 0.95, rr * 0.05], [rr * 1.42, rr * 0.32], [rr * 0.55, rr * 0.65], [-rr * 0.55, rr * 0.62]], '#c84838', COLORS.outline);
        pxLine(g, -rr * 0.7, -rr * 0.2, rr * 0.3, -rr * 0.6, '#f48c78', 4);
        pixelDisc(g, -rr * 0.95, rr * 0.12, rr * 0.24, '#e4c670');
        break;
      }
      case 'water_bubble': case 'water_drop': {
        if (id === 'water_drop') {
          pxShape(g, [[0, -rr * 1.25], [rr * 0.85, rr * 0.2], [rr * 0.65, rr * 0.85], [0, rr * 1.05], [-rr * 0.65, rr * 0.85], [-rr * 0.85, rr * 0.2]], '#3ea8e8', COLORS.outline);
          pixelEllipse(g, -rr * 0.28, rr * 0.2, rr * 0.18, rr * 0.34, '#e2f7ff');
        } else {
          drawBubblePixel(g, 0, 0, rr * 1.05, '#7ad2f5');
          drawSparkleCross(g, Math.round(-rr * 0.35), Math.round(-rr * 0.35), 4, COLORS.cream, COLORS.cream);
        }
        break;
      }
      case 'tide_wave': {
        g.scale(sgn, 1); g.rotate(localPitch * 0.4);
        pxShape(g, [[-rr * 1.4, rr * 0.85], [rr * 1.2, rr * 0.85], [rr * 1.55, rr * 0.2], [rr * 1.15, -rr * 0.75], [rr * 0.2, -rr * 1.1], [-rr * 0.2, -rr * 0.45], [rr * 0.4, -rr * 0.35], [-rr * 0.5, -rr * 0.1], [-rr * 1.2, -rr * 0.4]], '#2b96d6', COLORS.outline);
        pxPoly(g, [[-rr * 0.8, rr * 0.6], [rr * 0.95, rr * 0.6], [rr * 1.1, 0], [rr * 0.5, -rr * 0.35], [-rr * 0.3, rr * 0.05]], '#7ad2f5');
        pxPoly(g, [[rr * 1.35, rr * 0.25], [rr * 1.12, -rr * 0.65], [rr * 0.35, -rr * 0.95], [rr * 0.2, -rr * 0.6], [rr * 0.85, -rr * 0.1]], COLORS.cream);
        break;
      }
      case 'crab_shell': {
        // 蟹壳护盾：红蓝圆拱壳 + 壳纹 + 双小眼柄
        pxShape(g, [[-rr * 1.1, rr * 0.5], [-rr * 1.05, -rr * 0.35], [-rr * 0.55, -rr * 0.92], [0, -rr * 1.05], [rr * 0.55, -rr * 0.92], [rr * 1.05, -rr * 0.35], [rr * 1.1, rr * 0.5]], '#b84336', COLORS.outline);
        pxLine(g, -rr * 0.6, -rr * 0.2, 0, -rr * 0.75, '#f4a08c', 4);
        pxLine(g, 0, -rr * 0.75, rr * 0.6, -rr * 0.2, '#f4a08c', 4);
        for (const s of [-1, 1]) {
          pxLine(g, s * rr * 0.32, -rr * 0.95, s * rr * 0.36, -rr * 1.3, COLORS.outline, 3);
          pixelDisc(g, s * rr * 0.36, -rr * 1.3, 3.5, COLORS.cream);
        }
        break;
      }

      // ---------- 狮子座 太阳狮鬃 ----------
      case 'lion_sun': drawSunDiscPx(g, rr * 0.95, spin * 3); break;
      case 'lion_claw': {
        // 三道金红狮爪抓痕（干净锐利、同向排布）
        g.scale(sgn, 1); g.rotate(localPitch - 0.35);
        for (let q = -1; q <= 1; q++) {
          const oy = q * rr * 0.55;
          pxLine(g, -rr * 1.4, oy + rr * 0.45, rr * 1.5, oy - rr * 0.45, COLORS.outline, 7);
          pxLine(g, -rr * 1.4, oy + rr * 0.45, rr * 1.5, oy - rr * 0.45, q === 0 ? '#ffd76e' : '#e86a2c', 3);
        }
        break;
      }
      case 'sun_flare': case 'sun_spark': {
        pxStar(g, 0, 0, rr * (id === 'sun_flare' ? 1.5 : 1.2), rr * 0.62, 8, spin * 4, '#e08b1d', COLORS.outline);
        pixelDisc(g, 0, 0, rr * 0.55, '#ffd24a');
        pixelDisc(g, 0, 0, rr * 0.28, COLORS.cream);
        break;
      }
      case 'lion_meteor': drawSunDiscPx(g, rr * 1.05, spin * 5); break;

      // ---------- 处女座 水星麦穗圣羽 ----------
      case 'wheat_leaf': {
        g.scale(sgn, 1); g.rotate(localPitch);
        drawFeatherPx(g, rr * 2.8, '#f3d76a', '#b8863b');
        for (let q = 0; q < 4; q++) {
          pxLine(g, -rr * 0.8 + q * rr * 0.55, -rr * 0.18, -rr * 1.05 + q * rr * 0.55, -rr * 0.75, '#f3d76a', 2);
        }
        break;
      }
      case 'wheat_garland': {
        // 麦穗环冠：金色麦粒绕成圆环 + 底部红丝带蝴蝶结
        for (let q = 0; q < 12; q++) {
          const a = (q / 12) * Math.PI * 2 + spin * 0.6;
          pxStar(g, Math.cos(a) * rr * 0.98, Math.sin(a) * rr * 0.98, rr * 0.28, rr * 0.12, 4, a, q % 2 ? '#f3d76a' : '#ffe89a', COLORS.outline);
        }
        pxRing(g, 0, 0, Math.round(rr * 0.88), '#c9a24b', 3);
        pxShape(g, [[0, rr * 1.02], [-rr * 0.5, rr * 1.38], [-rr * 0.1, rr * 1.45], [0, rr * 1.2]], '#c44a36', COLORS.outline);
        pxShape(g, [[0, rr * 1.02], [rr * 0.5, rr * 1.38], [rr * 0.1, rr * 1.45], [0, rr * 1.2]], '#c44a36', COLORS.outline);
        break;
      }
      case 'holy_feather': g.scale(sgn, 1); g.rotate(localPitch * 0.7); drawFeatherPx(g, rr * 2.6, '#fbf3df', COLORS.brassHi); break;
      case 'wheat_sheaf': {
        // 成束麦穗（3 支捆扎金穗）
        for (const dx of [-rr * 0.36, 0, rr * 0.36]) {
          g.save(); g.translate(dx * 0.4, rr * 0.6); g.rotate(dx * 0.012);
          boxPx(g, -2, -rr * 1.2, 4, rr * 1.8, '#c9a24b');
          for (let q = 0; q < 4; q++) {
            pxStar(g, -3, -rr * 1.12 + q * rr * 0.28, rr * 0.22, rr * 0.1, 4, -0.4, '#f3d76a', null);
            pxStar(g, 3, -rr * 1.12 + q * rr * 0.28, rr * 0.22, rr * 0.1, 4, 0.4, '#f3d76a', null);
          }
          g.restore();
        }
        boxPx(g, -rr * 0.55, rr * 0.18, rr * 1.1, rr * 0.22, '#c44a36', COLORS.outline);
        break;
      }
      case 'wheat_grain': pxStar(g, 0, 0, rr, rr * 0.45, 4, spin * 6, '#f3d76a', COLORS.outline); break;

      // ---------- 天秤座 金星天平 ----------
      case 'balance_scale':
        g.rotate(Math.sin(spin * 7) * 0.26);
        drawScalesMotif(g, 0, -rr * 0.15, rr * 2.3, '#e4c670', '#f5f1ff');
        break;
      case 'sword_scale':
        g.rotate(Math.sin(spin * 7) * 0.16);
        g.save(); g.rotate(Math.PI / 2); drawCrossSwordPx(g, rr * 3.2, '#e8eef8', '#c3d3d8', '#e4c670', '#7c5ca8'); g.restore();
        drawScalesMotif(g, 0, rr * 0.25, rr * 2.2, '#e4c670', '#f5f1ff');
        break;
      case 'silver_scythe': {
        // 银月审判镰（长柄弯月银刃朝前）
        g.scale(sgn, 1); g.rotate(localPitch);
        boxPx(g, -rr * 1.7, -2.5, rr * 2.8, 5, '#8a6d3b');
        pxShape(g, [[rr * 0.2, -rr * 0.2], [rr * 1.1, -rr * 1.2], [rr * 1.75, -rr * 0.85], [rr * 0.95, -rr * 0.42], [rr * 0.42, rr * 0.08]], '#dfe8f2', COLORS.outline);
        pxLine(g, rr * 0.65, -rr * 0.38, rr * 1.48, -rr * 0.88, COLORS.cream, 3);
        break;
      }
      case 'judgement_sword':
        g.scale(sgn, 1); g.rotate(localPitch);
        drawCrossSwordPx(g, rr * 2.9, '#eef2ff', '#c8d0ec', '#e4c670', '#5a4f8c');
        break;
      case 'scale_feather': g.scale(sgn, 1); g.rotate(localPitch * 0.5); drawFeatherPx(g, rr * 2.2, '#f5f1ff', '#e4c670'); break;

      // ---------- 天蝎座 冥王蝎毒 ----------
      case 'venom_needle':
        g.scale(sgn, 1); g.rotate(localPitch);
        pxShape(g, [[rr * 2.2, 0], [-rr * 1.1, -rr * 0.24], [-rr * 0.8, 0], [-rr * 1.1, rr * 0.24]], '#7cc86a', COLORS.outline);
        pxLine(g, -rr * 0.8, -1, rr * 1.7, -1, '#dcff8a', 2);
        pxLine(g, -rr * 3.4, 0, -rr * 1.0, 0, '#8a2f62', 3);
        break;
      case 'scorpion_stinger': drawScorpionTailPx(g, rr, spin * 8); break;
      case 'venom_mist': {
        g.rotate(spin * 3);
        for (const [dx, dy, cr, col] of [[-0.4, -0.2, 0.62, '#7a3d8c'], [0.42, -0.1, 0.56, '#5c8a4a'], [0.05, 0.38, 0.64, '#8a2f62'], [-0.1, -0.3, 0.38, '#9be86a']]) {
          pixelDisc(g, dx * rr, dy * rr, cr * rr + 2, COLORS.outline);
          pixelDisc(g, dx * rr, dy * rr, cr * rr, col);
        }
        pixelDisc(g, -rr * 0.15, -rr * 0.35, rr * 0.18, '#d8ff9e');
        break;
      }
      case 'venom_harpoon':
        g.scale(sgn, 1); g.rotate(localPitch);
        boxPx(g, -rr * 1.8, -2.5, rr * 3.0, 5, '#4a2f5c');
        pxShape(g, [[rr * 1.85, 0], [rr * 0.9, -rr * 0.52], [rr * 0.98, -rr * 0.14], [rr * 0.52, -rr * 0.34], [rr * 0.62, 0], [rr * 0.52, rr * 0.34], [rr * 0.98, rr * 0.14], [rr * 0.9, rr * 0.52]], '#7cc86a', COLORS.outline);
        break;
      case 'venom_drop':
        pxShape(g, [[0, -rr], [rr * 0.68, rr * 0.15], [rr * 0.5, rr * 0.72], [0, rr * 0.88], [-rr * 0.5, rr * 0.72], [-rr * 0.68, rr * 0.15]], '#7cc86a', COLORS.outline);
        pixelDisc(g, -rr * 0.2, rr * 0.18, rr * 0.2, '#dcff8a');
        break;

      // ---------- 射手座 木星神弓流星箭 ----------
      case 'star_arrow': g.scale(sgn, 1); g.rotate(localPitch); drawArrowPixel(g, rr * 3.0, '#e4c670', '#fff0a6', '#d9482b'); break;
      case 'fire_arrow':
        g.scale(sgn, 1); g.rotate(localPitch);
        pxPoly(g, [[-rr * 4.2, 0], [-rr * 1.6, -rr * 0.4], [-rr * 1.6, rr * 0.4]], '#d9482b');
        drawArrowPixel(g, rr * 3.2, '#f5a623', '#ffd76e', '#d9482b');
        break;
      case 'meteor_arrow':
        g.scale(sgn, 1); g.rotate(localPitch);
        pxPoly(g, [[-rr * 4.6, -rr * 0.3], [-rr * 1.5, -rr * 0.5], [-rr * 1.5, rr * 0.5], [-rr * 4.6, rr * 0.3]], '#e08b1d');
        drawArrowPixel(g, rr * 3.4, '#f5c231', '#fff3c4', '#c44a36');
        break;
      case 'sun_god_arrow':
        g.scale(sgn, 1); g.rotate(localPitch);
        drawArrowPixel(g, rr * 4.2, '#e4c670', '#fff6c8', '#d9482b');
        pxStar(g, rr * 0.6, 0, rr * 0.72, rr * 0.28, 4, 0, '#ffd76e', COLORS.outline);
        break;
      case 'star_fletch': pxStar(g, 0, 0, rr, rr * 0.4, 5, spin * 6, '#f5c231', COLORS.outline); break;

      // ---------- 摩羯座 土星山海 ----------
      case 'sea_trident': g.scale(sgn, 1); g.rotate(localPitch); drawTridentPx(g, rr * 2.9, '#335f75', '#5ec8c0', '#e4c670'); break;
      case 'sea_horn':
        // 海山羊卷角浪刃（深青弯角配金环纹）
        g.scale(sgn, 1); g.rotate(localPitch * 0.5);
        pxShape(g, [[-rr * 1.3, rr * 0.7], [-rr * 0.5, -rr * 0.6], [rr * 0.7, -rr * 0.95], [rr * 1.55, -rr * 0.25], [rr * 0.85, rr * 0.05], [rr * 0.1, -rr * 0.35], [-rr * 0.6, rr * 0.8]], '#3f7f7c', COLORS.outline);
        for (let q = 0; q < 3; q++) pxLine(g, -rr * 0.2 + q * rr * 0.4, -rr * 0.58 + q * rr * 0.1, -rr * 0.05 + q * rr * 0.4, -rr * 0.22 + q * rr * 0.12, '#e4c670', 3);
        break;
      case 'sea_rock': {
        g.rotate(spin * 5);
        pxShape(g, [[rr, -rr * 0.2], [rr * 0.3, -rr], [-rr * 0.85, -rr * 0.65], [-rr * 1.05, rr * 0.45], [rr * 0.1, rr * 0.95], [rr * 0.88, rr * 0.4]], '#3d5c6b', COLORS.outline);
        pxPoly(g, [[-rr * 0.5, -rr * 0.2], [rr * 0.2, -rr * 0.65], [rr * 0.65, rr * 0.05]], '#7ac8c2');
        break;
      }
      case 'sea_crest': {
        // 海皇破浪冠：卷浪顶冠三叉浪峰
        g.scale(sgn, 1); g.rotate(localPitch * 0.4);
        pxShape(g, [[-rr * 1.5, rr * 0.9], [rr * 1.4, rr * 0.9], [rr * 1.8, rr * 0.2], [rr * 1.35, -rr * 0.7], [rr * 0.9, -rr * 1.35], [rr * 0.5, -rr * 0.65], [rr * 0.2, -rr * 1.2], [-rr * 0.2, -rr * 0.45], [-rr * 1.1, -rr * 0.2]], '#2b8fa8', COLORS.outline);
        pxLine(g, -rr * 0.9, rr * 0.4, rr * 1.1, rr * 0.4, '#b5f4ec', 4);
        pxStar(g, rr * 0.95, -rr * 1.1, rr * 0.28, rr * 0.12, 4, 0, COLORS.cream, null);
        break;
      }
      case 'sea_wave_drop':
        pxShape(g, [[0, -rr], [rr * 0.8, 0], [rr * 0.6, rr * 0.75], [0, rr * 0.92], [-rr * 0.6, rr * 0.75], [-rr * 0.8, 0]], '#2b96d6', COLORS.outline);
        pixelDisc(g, -rr * 0.22, rr * 0.1, rr * 0.22, COLORS.cream);
        break;

      // ---------- 水瓶座 天王星银河 ----------
      case 'star_bottle': drawStarBottlePx(g, rr, sgn, spin); break;
      case 'galaxy_spiral': {
        // 银河旋臂：三旋臂星点环绕蓝紫星系核（无渐变，硬边星环）
        pxRing(g, 0, 0, Math.round(rr * 1.1), '#5aa6d8', 2);
        for (let arm = 0; arm < 3; arm++) {
          for (let q = 0; q < 4; q++) {
            const t = q / 4;
            const a = arm * (Math.PI * 2 / 3) + t * 1.8 - spin * 5;
            const rad = rr * (0.32 + t * 0.95);
            pxStar(g, Math.cos(a) * rad, Math.sin(a) * rad, Math.max(2.5, rr * (0.22 - t * 0.09)), 1.5, 4, a, q % 2 ? '#7ad2f5' : '#e4c670', null);
          }
        }
        pixelDisc(g, 0, 0, rr * 0.3, COLORS.cream);
        break;
      }
      case 'water_star':
        drawBubblePixel(g, 0, 0, rr * 0.95, '#7ad2f5');
        pxStar(g, 0, 0, rr * 0.55, rr * 0.22, 4, spin * 4, COLORS.cream, null);
        break;
      case 'ice_star':
        g.rotate(spin * 7);
        pxStar(g, 0, 0, rr * 1.45, rr * 0.68, 6, 0, '#7ad2f5', COLORS.outline);
        pxStar(g, 0, 0, rr * 0.82, rr * 0.38, 6, 0, COLORS.cream, null);
        break;
      case 'water_spark': pxStar(g, 0, 0, rr, rr * 0.42, 4, spin * 8, '#b5f4ec', '#3c76a8'); break;

      // ---------- 双鱼座 海王星灵鱼梦境 ----------
      case 'koi_fish_pink':
        drawDirFishPx(g, rr, sgn, sgn * pitch, '#e06a9e', '#fbf3df', '#f2a7cb', spin * 16, true);
        break;
      case 'koi_fish_blue':
        drawDirFishPx(g, rr, sgn, sgn * pitch, '#5ec8c0', '#fbf3df', '#b5f4ec', spin * 16, true);
        break;
      case 'dream_bubble':
        drawBubblePixel(g, 0, 0, rr * 1.05, ['#f2a7cb', '#b5f4ec', '#d8c8ff'][Math.floor(spin * 4) % 3]);
        pxStar(g, 0, 0, rr * 0.38, rr * 0.15, 4, spin * 3, COLORS.cream, null);
        break;
      case 'twin_fish_arrow':
        drawDirFishPx(g, rr * 0.66, sgn, sgn * pitch, '#5ec8c0', '#fbf3df', '#b5f4ec', spin * 14, false);
        drawDirFishPx(g, rr * 0.62, sgn, sgn * pitch, '#d56a9e', '#fbf3df', '#f2a7cb', spin * 14 + 2, false);
        break;
      case 'dream_star': pxStar(g, 0, 0, rr * 1.2, rr * 0.5, 5, spin * 3, '#f2a7cb', COLORS.outline); break;

      default:
        // 兜底：干净四芒星（绝不画通用圆球糊过去）
        pxStar(g, 0, 0, rr * 1.2, rr * 0.45, 4, spin * 4, fxm.hi || COLORS.brassHi, COLORS.outline);
        break;
    }
    g.restore();
  }

  // 主题爆裂：外扩双层硬边环 + 8 枚母题小图标放射 + 8 道细芒 + 中心闪星（华丽且元素贴题）。
  function drawThemedMotifBurst(g, x, y, r, prog, motifId, fx, seed) {
    g.save();
    const p = clamp(prog || 0, 0, 1);
    const baseR = Math.max(24, r || 48);
    const rad = Math.max(8, Math.round(baseR * (0.28 + 0.86 * (1 - (1 - p) * (1 - p)))));
    const thick = p > 0.75 ? 2 : 4;
    // 外圈黑边 + 主色环 + 内亮细环
    pxRing(g, x, y, rad + 2, COLORS.outline, thick + 3);
    pxRing(g, x, y, rad, fx.main, thick);
    if (p < 0.72) pxRing(g, x, y, Math.max(5, Math.round(rad * 0.74)), fx.hi, 2);

    // 8 道短促放射刻线（前 60% 生命内可见）
    if (p < 0.78) {
      for (let j = 0; j < 8; j++) {
        const a = (j / 8) * Math.PI * 2 + (seed || 0) * 0.37;
        const d0 = rad + 5, d1 = rad + Math.round(15 * (1 - p * 0.6));
        pxLine(g, x + Math.cos(a) * d0, y + Math.sin(a) * d0, x + Math.cos(a) * d1, y + Math.sin(a) * d1, j % 2 ? fx.hi : COLORS.cream, 3);
      }
    }
    // 8 枚主题母题碎片向外飞散（随 p 推进外扩、缩小）
    const nIcon = p < 0.7 ? 8 : 5;
    const dist = baseR * (0.25 + 0.95 * p);
    const iconR = Math.max(4.5, (baseR * 0.17) * (1 - p * 0.45));
    for (let j = 0; j < nIcon; j++) {
      const a = (j / nIcon) * Math.PI * 2 + (seed || 0) * 0.53 + 0.25;
      const ix = x + Math.cos(a) * dist;
      const iy = y + Math.sin(a) * dist * 0.86 - p * 8;
      const ivx = Math.cos(a) * 400, ivy = Math.sin(a) * 320;
      drawMotifIcon(g, motifId, iconR, p * 1.8 + j * 0.13, ivx, ivy, fx, { dir: Math.cos(a) >= 0 ? 1 : -1, seed: j });
    }
    if (p < 0.26) {
      const cR = Math.max(6, Math.round(baseR * 0.36 * (1 - p / 0.26)));
      drawSparkleCross(g, x, y, cR, COLORS.cream, fx.hi);
    }
    g.restore();
  }

  // 空中新号段（style 800..1023）专属绘制：弹体本体 + 母题尾迹 + 抛物落点影 + 爆炸继承主题爆裂 + 法阵兜底。
  function drawThemedAirProjectile(g, k, x, y, r, behavior, style, vx, vy, fx, now, age, prog, turnAge) {
    const rel = Math.max(0, style - 800);
    const typ = Math.max(0, Math.min(27, Math.floor(rel / 8)));
    const sub = rel % 8;
    const row = AIR_MOTIFS[typ] || AIR_MOTIFS[0];
    const motifId = row[sub] || row[0];
    // 弹道专属特效色：用角色主色搭配母题强调色，保持视觉统一
    const tfx = fx || TYPE_FX[typ] || TYPE_FX[0];

    if (behavior === 3) {
      drawThemedMotifBurst(g, x, y, r, prog, motifId, tfx, k + sub);
      return;
    }
    if (behavior === 7) {
      // 兜底法阵（如外部调用塞入 800 号段）：预警收拢环 + 激活后立起母题光柱与悬浮母题
      drawAirZoneFallback(g, x, y, r, age, turnAge, motifId, tfx, now);
      return;
    }

    // 抛物弹地面影子（仅接近地面时画，避免高空出现贴地黑影）
    if (behavior === 2 && y > GROUND_Y - 150) {
      const shw = Math.max(6, Math.round(r * (1.1 - (GROUND_Y - y) * 0.004)));
      g.fillStyle = COLORS.outline;
      g.fillRect(Math.round(x - shw), GROUND_Y - 4, shw * 2, 3);
    }

    // 尾迹按母题家族绘制
    drawMotifTrail(g, motifId, x, y, vx >= 0 ? 1 : -1, r, tfx, age || 0, k);

    // 弹体本体
    const sizeBoost = behavior === 1 ? 1.12 : (behavior === 4 ? 1.25 : 1.0);
    g.save();
    g.translate(Math.round(x), Math.round(y));
    if (behavior === 1) {
      // 回旋镖折返：旋转类母题原地自旋，飞镖/剑/钻头沿往返切线转向且不上下颠倒
      const orientedIds = ['banner_spear', 'gold_halberd', 'arrow_command', 'holy_sword', 'holy_sword_gold', 'sun_sword', 'ruler_navy', 'ruler_gold', 'iron_ruler', 'iron_ruler_red', 'drill_bit', 'drill_bit_gold', 'drill_lance', 'drill_copper', 'star_arrow', 'fire_arrow', 'meteor_arrow', 'sun_god_arrow', 'sea_trident', 'venom_needle', 'bolt_steel', 'caliper'];
      if (orientedIds.indexOf(motifId) >= 0) {
        const pA = clamp(Math.atan2(-(vy || 0), Math.max(120, Math.abs(vx || 0))), -0.9, 0.9);
        const dA = vx >= 0 ? 1 : -1;
        g.scale(dA, 1);
        g.rotate(pA);
        drawMotifIcon(g, motifId, r * sizeBoost, age, 1, 0, tfx, { dir: 1 });
      } else {
        drawMotifIcon(g, motifId, r * sizeBoost, (age || 0) * 1.5 + k, vx, vy, tfx, { dir: vx >= 0 ? 1 : -1, seed: k });
      }
    } else {
      const effVy = behavior === 6 ? Math.cos((age || 0) * 10 + (k || 0)) * 280 : vy;
      drawMotifIcon(g, motifId, r * sizeBoost, age || 0, vx || 0, effVy, tfx, { dir: vx >= 0 ? 1 : -1, seed: k });
    }
    g.restore();

    // 穿透/破防高速弹外缘一线细亮轨（克制不膨胀）
    if (behavior === 4 || (behavior === 5 && turnAge >= 0)) {
      const sgn = vx >= 0 ? 1 : -1;
      pxLine(g, x - sgn * (r + 4), y, x - sgn * (r + 18), y, COLORS.cream, 2);
    }
  }

  // 空中/地面法阵兜底（behavior 7）：预警地面收拢椭圆环 + 激活后主题光柱与悬浮母题图标。
  function drawAirZoneFallback(g, x, groundY, r, age, warnT, motifId, fx, now) {
    g.save();
    const wT = Math.max(0.05, warnT || 0.35);
    const rX = Math.max(18, Math.round(r));
    const rY = Math.max(6, Math.round(rX * 0.25));
    if (age < wT) {
      const wp = clamp(age / wT, 0, 1);
      pxEllipseRing(g, x, groundY, rX + 2, rY + 1, COLORS.outline, 5);
      pxEllipseRing(g, x, groundY, rX, rY, fx.main, 3);
      pxEllipseRing(g, x, groundY, Math.max(6, Math.round(rX * (1.3 - 0.35 * wp))), Math.max(3, Math.round(rY * (1.3 - 0.35 * wp))), fx.hi, 2);
      g.save();
      g.translate(Math.round(x), Math.round(groundY - rX * 0.5 - Math.sin(age * 8) * 3));
      drawMotifIcon(g, motifId, Math.max(8, rX * 0.28), age, 0, 0, fx, { dir: 1 });
      g.restore();
      g.restore();
      return;
    }
    const at = age - wT;
    const fade = clamp(1 - at / 1.2, 0.25, 1);
    const rTop = groundY - Math.round(145 * fade);
    boxPx(g, x - Math.round(rX * 0.42), rTop, Math.round(rX * 0.84), Math.max(8, groundY - rTop), fx.main);
    rectPx(g, x - Math.round(rX * 0.22), rTop + 2, Math.max(4, Math.round(rX * 0.2)), Math.max(6, groundY - rTop - 4), fx.hi);
    pxEllipseRing(g, x, groundY, rX, rY, fx.hi, 3);
    g.save();
    g.translate(Math.round(x), Math.round(rTop - 6 + Math.sin(age * 8) * 3));
    drawMotifIcon(g, motifId, Math.max(10, rX * 0.34), age, 120, 0, fx, { dir: 1 });
    g.restore();
    g.restore();
  }

  // 地面经典 16 人重映射弹体（style 1024..1279）：slotTag 对应 U / W+U / S+U / I / W+I / S+I，各有独立母题。
  function drawGroundSkillShot(g, k, x, y, r, behavior, style, vx, vy, fx, now, age, prog, turnAge) {
    const rel = Math.max(0, style - 1024);
    const typ = Math.max(0, Math.min(15, Math.floor(rel / 8)));
    const slotTag = rel % 8;
    const row = GROUND_MOTIFS[typ] || GROUND_MOTIFS[0];
    const motifId = row[slotTag] || row[0];
    const tfx = fx || TYPE_FX[typ] || TYPE_FX[0];

    if (behavior === 3) {
      // 抛物爆炸继承样式：直接画该母题的主题爆裂
      drawThemedMotifBurst(g, x, y, r, prog, motifId, tfx, k + slotTag);
      return;
    }
    if (behavior === 7) {
      drawAirZoneFallback(g, x, y, r, age, turnAge, motifId, tfx, now);
      return;
    }

    if (behavior === 2 && y > GROUND_Y - 150) {
      const shw = Math.max(6, Math.round(r * 0.85));
      g.fillStyle = COLORS.outline;
      g.fillRect(Math.round(x - shw), GROUND_Y - 4, shw * 2, 3);
    }
    drawMotifTrail(g, motifId, x, y, vx >= 0 ? 1 : -1, r, tfx, age || 0, k);

    g.save();
    g.translate(Math.round(x), Math.round(y));
    const boost = slotTag >= 4 ? 1.22 : (slotTag === 1 ? 1.08 : 1.0);
    if (behavior === 1) {
      // 回旋电钻沿往返方向直指，螺旋自转；蛋糕/烧瓶/药箱等正立道具轻摆不倒置。
      if (motifId.indexOf('drill') >= 0) {
        drawMotifIcon(g, motifId, r * boost * 1.14, age, vx, 0, tfx, { dir: vx >= 0 ? 1 : -1, seed: k });
      } else if (motifId.indexOf('flask') >= 0 || motifId.indexOf('cake') >= 0 || motifId.indexOf('medkit') >= 0 || motifId.indexOf('parachute') >= 0 || motifId.indexOf('balloon') >= 0) {
        g.rotate(Math.sin((age || 0) * 12) * 0.28);
        drawMotifIcon(g, motifId, r * boost, age, vx, 0, tfx, { dir: vx >= 0 ? 1 : -1, seed: k });
      } else {
        drawMotifIcon(g, motifId, r * boost, age, vx, vy, tfx, { dir: vx >= 0 ? 1 : -1, seed: k });
      }
    } else if (behavior === 2 && (motifId.indexOf('flask') >= 0 || motifId === 'reagent_bomb' || motifId === 'rock_chunk')) {
      g.rotate(Math.sin((age || 0) * 10) * 0.45);
      drawMotifIcon(g, motifId, r * boost, age, vx, 0, tfx, { dir: vx >= 0 ? 1 : -1, seed: k });
    } else {
      drawMotifIcon(g, motifId, r * boost, age || 0, vx || 0, vy || 0, tfx, { dir: vx >= 0 ? 1 : -1, seed: k });
    }
    g.restore();
  }

  // 角色主题爆发圈（style 1300..1423 对应 behavior 3 重映射爆裂）：按 typ+variant 选取代表母题。
  function drawGroundSignatureBurst(g, x, y, r, prog, typ, variant, fx, seed) {
    const row = GROUND_MOTIFS[Math.max(0, Math.min(15, typ))] || GROUND_MOTIFS[0];
    const slot = variant === 0 ? 0 : variant === 1 ? 1 : variant === 2 ? 2 : 4;
    if (typ === 5) {
      drawButterflyBurst(g, x, y, r, prog, seed || 0);
      return;
    }
    drawThemedMotifBurst(g, x, y, r, prog, row[slot] || row[0], fx, (seed || 0) + variant);
  }

  // 灵蝶专属爆裂：双层粉金环 + 10 只五色振翅灵蝶外飞 + 鳞粉星尘（无花瓣）。
  function drawButterflyBurst(g, x, y, r, prog, seed) {
    g.save();
    const p = clamp(prog || 0, 0, 1);
    const baseR = Math.max(26, Math.min(96, r || 48));
    const ease = 1 - (1 - p) * (1 - p);
    const rad = Math.max(8, Math.round(baseR * (0.3 + 0.85 * ease)));
    pxRing(g, Math.round(x), Math.round(y), rad + 3, COLORS.outline, p > 0.7 ? 5 : 7);
    pxRing(g, Math.round(x), Math.round(y), rad, '#e88ab0', 3);
    if (p < 0.6) pxRing(g, Math.round(x), Math.round(y), Math.max(5, Math.round(rad * 0.7)), '#fff3dc', 2);
    const bCols = [['#eea6c2', '#c87a9e'], ['#5aa6d8', '#3878b0'], ['#f2c14e', '#c98e24'], ['#a886d8', '#7452a8'], ['#7cc8a8', '#4a9678']];
    const n = p < 0.75 ? 10 : 6;
    for (let j = 0; j < n; j++) {
      const a = (j / n) * Math.PI * 2 + (seed || 0) * 0.37;
      const dist = baseR * (0.2 + 1.05 * ease);
      const bx = x + Math.cos(a) * dist, by = y + Math.sin(a) * dist * 0.86 - ease * 14;
      const cc = bCols[j % 5];
      g.save();
      g.translate(Math.round(bx), Math.round(by));
      g.rotate(a);
      drawSideButterflyPx(g, Math.max(6, 10 * (1 - p * 0.35)), cc[0], cc[1], p * 24 + j * 1.7, COLORS.cream);
      g.restore();
    }
    if (p < 0.28) drawSparkleCross(g, Math.round(x), Math.round(y), Math.round(baseR * 0.32 * (1 - p / 0.28)), COLORS.cream, '#f6dc72');
    g.restore();
  }

  // INTJ 地面经典破防棋子（behavior 4 等未重映射弹体）：画成执棋者专属破防棋子而不是水晶棱镜。
  // INTJ 地面经典破防棋子（behavior 4 未重映射弹体）：按半径分为马棋突袭 / 卫士重棋 / 巨型棋王。

  // 非 ISFP 地面四技小法阵（W+U / S+U / L+U 落点法阵）：地面主题双椭圆纹章 + 悬浮主母题 + 四枚环绕小母题。
  function drawSmallBranchZone(g, x, groundY, rX, rY, age, idx, tag, fx, now, remLife) {
    const fade = remLife > 0 && remLife < 0.13 ? Math.max(0.2, remLife / 0.13) : 1;
    const rsh = 1 - clamp(age / 2.2, 0, 0.18);
    const mRow = GROUND_MOTIFS[idx] || GROUND_MOTIFS[idx % 16];
    const mainId = mRow[tag === 1 ? 1 : (tag >= 3 ? 2 : 0)] || mRow[0];
    g.save();
    g.globalAlpha = fade;
    pixelEllipse(g, x, groundY, Math.round(rX * rsh) + 2, Math.max(5, Math.round(rY * rsh)) + 2, COLORS.outline);
    pixelEllipse(g, x, groundY, Math.round(rX * rsh), Math.max(4, Math.round(rY * rsh)), fx.main);
    pxEllipseRing(g, x, groundY, Math.round(rX * 0.78 * rsh), Math.max(3, Math.round(rY * 0.72 * rsh)), COLORS.brassHi, 2);
    pxEllipseRing(g, x, groundY, Math.round(rX * 1.04 * rsh), Math.max(5, Math.round(rY * 1.04 * rsh)), COLORS.cream, 2);
    // 四枚环绕小母题沿地面椭圆缓缓公转
    for (let q = 0; q < 4; q++) {
      const a = now / 360 + q * Math.PI * 0.5;
      const ox = Math.round(x + Math.cos(a) * rX * 0.74 * rsh);
      const oy = Math.round(groundY + Math.sin(a) * rY * 0.62 * rsh - 8);
      g.save();
      g.translate(ox, oy);
      drawMotifIcon(g, mainId, 7.5, age + q, 0, 0, fx, { dir: 1, seed: q });
      g.restore();
    }
    // 中央悬浮大母题（带上下呼吸浮动与细金底座投影）
    const fy = Math.round(groundY - 34 + Math.sin(age * 5) * 4);
    drawSparkleCross(g, Math.round(x - rX * 0.42), Math.round(fy - 14), 6, COLORS.cream, fx.hi);
    drawSparkleCross(g, Math.round(x + rX * 0.46), Math.round(fy + 10), 5, COLORS.cream, fx.hi);
    g.save();
    g.translate(x, fy);
    drawMotifIcon(g, mainId, Math.max(15, Math.round(rX * 0.28)), age, 0, 0, fx, { dir: 1, seed: 7 });
    g.restore();
    g.restore();
  }

  function drawIntjChessShot(g, x, y, r, behavior, style, vx, vy, age) {
    const piece = r < 18 ? 'knight' : (r < 30 ? 'guard' : 'king');
    const motif = r < 18 ? 'chess_knight' : (r < 30 ? 'chess_guard' : 'chess_king');
    const fx = TYPE_FX[0];
    drawMotifTrail(g, motif, x, y, vx >= 0 ? 1 : -1, r, fx, age || 0, 3);
    g.save();
    g.translate(Math.round(x), Math.round(y));
    pxRing(g, 0, 0, Math.round(r + 9), COLORS.outline, 5);
    pxRing(g, 0, 0, Math.round(r + 9), '#e4c670', 2);
    if (behavior === 4) pxEllipseRing(g, 0, 0, Math.round(r + 15), Math.max(6, Math.round(r * 0.7)), '#9d84c2', 2);
    drawChessIconPx(g, piece, Math.max(13, r * 1.02), piece !== 'king');
    drawSparkleCross(g, 0, -Math.round(r * 1.35), 6, COLORS.cream, '#e4c670');
    g.restore();
  }

  // 正面展翅灵蝶（用于圣坛图腾、万蝶归心与蝶群光环，左右对称、上下振翅）。
  function drawFrontButterflyPx(g, r, cMain, cShade, open01, spotCol) {
    g.save();
    const fl = 0.42 + 0.58 * clamp(open01, 0, 1);
    boxPx(g, -r * 0.09, -r * 0.62, r * 0.18, r * 1.32, '#4a3548', COLORS.outline);
    pixelDisc(g, 0, -r * 0.7, r * 0.16, '#4a3548');
    pxLine(g, -r * 0.06, -r * 0.8, -r * 0.38, -r * 1.25, '#4a3548', 2);
    pxLine(g, r * 0.06, -r * 0.8, r * 0.38, -r * 1.25, '#4a3548', 2);
    g.save();
    g.scale(fl, 1);
    for (const s of [-1, 1]) {
      pxShape(g, [[0, -r * 0.35], [s * r * 0.7, -r * 1.25], [s * r * 1.5, -r * 1.2], [s * r * 1.55, -r * 0.25], [s * r * 0.8, r * 0.15], [0, r * 0.1]], cMain, COLORS.outline);
      pxPoly(g, [[s * r * 0.22, -r * 0.38], [s * r * 0.78, -r * 1.02], [s * r * 1.25, -r * 0.88], [s * r * 1.22, -r * 0.3]], cShade);
      pxShape(g, [[0, r * 0.1], [s * r * 0.92, r * 0.18], [s * r * 1.05, r * 0.92], [s * r * 0.4, r * 1.08], [0, r * 0.68]], cShade, COLORS.outline);
      pixelDisc(g, s * r * 1.12, -r * 0.62, Math.max(2, r * 0.17), spotCol || COLORS.cream);
      rectPx(g, s * r * 0.62 - 2, r * 0.5, 4, 3, COLORS.cream);
    }
    g.restore();
    g.restore();
  }

  // 绘制一只定点旋转的小灵蝶的通用包装（局部 translate + rotate 后调用侧视蝴蝶）。
  function drawPlacedSideButterfly(g, x, y, r, cMain, cShade, phase, angle, spot) {
    g.save();
    g.translate(Math.round(x), Math.round(y));
    if (angle) g.rotate(angle);
    drawSideButterflyPx(g, r, cMain, cShade, phase, spot || COLORS.cream);
    g.restore();
  }

  // 未重映射经典技能弹专属母题（ENFJ 巨型圣剑光波、ISTJ 钢尺破防钉等）。
  function drawClassicSkillThemed(g, x, y, r, vx, type, fx, age) {
    const dir = vx >= 0 ? 1 : -1;
    if (type === 6) {
      drawMotifTrail(g, 'sun_sword', x, y, dir, r, fx, age || 0, 2);
      g.save();
      g.translate(Math.round(x), Math.round(y));
      pxRing(g, 0, 0, Math.round(r * 1.38), COLORS.outline, 5);
      pxRing(g, 0, 0, Math.round(r * 1.38), '#f6dc72', 2);
      drawMotifIcon(g, 'sun_sword', r * 1.05, age || 0, vx, 0, fx, { dir });
      drawSparkleCross(g, 0, 0, Math.round(r * 0.85), COLORS.cream, '#e4c670');
      g.restore();
      return;
    }
    drawMotifTrail(g, 'bolt_steel', x, y, dir, r, fx, age || 0, 1);
    g.save();
    g.translate(Math.round(x), Math.round(y));
    drawMotifIcon(g, 'bolt_steel', Math.max(10, r * 0.95), age || 0, vx, 0, fx, { dir });
    pxLine(g, -dir * (r + 8), -4, -dir * (r + 22), -4, '#e4c670', 2);
    pxLine(g, -dir * (r + 8), 4, -dir * (r + 22), 4, '#3f6073', 2);
    g.restore();
  }

  function pickBurstMotif(idx, tag) {
    if (idx === 5) return AIR_MOTIFS[5][Math.abs(tag) % 5];
    if (idx < 16) {
      const row = GROUND_MOTIFS[idx];
      if (!row) return 'star_arrow';
      if (tag <= 1) return row[tag] || row[0];
      if (tag === 2) return row[2] || row[0];
      return row[4] || row[0];
    }
    const row = AIR_MOTIFS[idx];
    return row ? (row[tag % 4] || row[0]) : 'star_arrow';
  }

  // 施法纹章与余波（纯状态驱动、不占弹体池）：前摇母题蓄力 + 出手冲击 + 护阵纹章 + 近战主题特写 + 奥义大纹章。
  function drawThemedSkillCast(g, type, variant, isAir, isUlt, px, feetY, facing, actionT, fired, handPt, fx, now) {
    const typ = Math.max(0, Math.min(27, type | 0));
    const v = Math.max(0, Math.min(3, variant | 0));
    const motifId = AIR_MOTIFS[typ] ? (AIR_MOTIFS[typ][v] || AIR_MOTIFS[typ][0]) : AIR_MOTIFS[0][0];
    const gRow = GROUND_MOTIFS[Math.min(15, typ)] || GROUND_MOTIFS[0];
    const gSlot = v === 0 ? 0 : v === 1 ? 1 : v === 2 ? 2 : 4;
    const castMotif = isAir ? motifId : (typ < 16 ? (gRow[gSlot] || gRow[0]) : motifId);
    const hx = Math.round(handPt.wx), hy = Math.round(handPt.wy - 4);
    const fireT = typ === 2 || typ === 10 ? 0.10 : (typ === 9 ? 0.05 : 0.08);
    const sinceFire = actionT - fireT;
    const bCols = [['#eea6c2', '#c87a9e'], ['#5aa6d8', '#3878b0'], ['#f2c14e', '#c98e24'], ['#a886d8', '#7452a8'], ['#7cc8a8', '#4a9678']];

    if (!fired) {
      const charge = clamp(actionT / Math.max(0.04, fireT), 0, 1);
      g.save();
      if (isAir) {
        const cx = hx + facing * 14, cy = hy - 4;
        const rx = Math.round(20 + charge * 12), ry = Math.round(28 + charge * 14);
        pxEllipseRing(g, cx, cy, rx, ry, COLORS.outline, 6);
        pxEllipseRing(g, cx, cy, rx, ry, fx.main, 3);
        pxEllipseRing(g, cx, cy, Math.max(6, rx - 9), Math.max(8, ry - 10), COLORS.cream, 2);
        for (let q = 0; q < 4; q++) {
          const a = now * 0.008 + q * Math.PI * 0.5;
          g.save();
          g.translate(Math.round(cx + Math.cos(a) * (rx + 6)), Math.round(cy + Math.sin(a) * (ry + 5)));
          drawMotifIcon(g, AIR_MOTIFS[typ][q % 5], 6.5, now / 1000, facing * 100, 0, fx, { dir: facing });
          g.restore();
        }
        g.save();
        g.translate(cx, cy);
        drawMotifIcon(g, castMotif, 11 + charge * 3, now / 1000, facing * 200, 0, fx, { dir: facing });
        g.restore();
      } else {
        pxRing(g, hx + facing * 6, hy - 4, Math.round(16 + charge * 12), COLORS.outline, 6);
        pxRing(g, hx + facing * 6, hy - 4, Math.round(16 + charge * 12), fx.hi, 2);
        g.save();
        g.translate(hx + facing * 8, hy - 10 - Math.sin(now * 0.015) * 3);
        drawMotifIcon(g, castMotif, isUlt ? 15 : 11, now / 1000, facing * 200, 0, fx, { dir: facing });
        g.restore();
      }
      g.restore();
      return;
    }

    const dur = isUlt ? 0.42 : (isAir ? 0.26 : 0.30);
    if (sinceFire < 0 || sinceFire >= dur) return;
    const p = clamp(sinceFire / dur, 0, 1);
    const ease = 1 - (1 - p) * (1 - p);
    g.save();
    g.globalAlpha = clamp(1 - p * 0.85, 0, 1);

    const cyBody = feetY - 54;
    if (!isAir && typ === 5) {
      // INFP 小蝴蝶：灵蝶潮爆发（五色振翅灵蝶大圆环，奥义 16 只大环 + 中心正面圣蝶）
      const nB = isUlt ? 16 : (v === 1 ? 10 : 12);
      const rMaxB = isUlt ? 195 : (v === 1 ? 118 : 128);
      const radB = 32 + rMaxB * ease;
      pxRing(g, Math.round(px), Math.round(cyBody), Math.round(radB), COLORS.outline, isUlt ? 8 : 6);
      pxRing(g, Math.round(px), Math.round(cyBody), Math.round(radB), '#e88ab0', isUlt ? 4 : 3);
      if (p < 0.6) pxRing(g, Math.round(px), Math.round(cyBody), Math.round(radB * 0.82), '#fff3dc', 2);
      for (let j = 0; j < nB; j++) {
        const a = (j / nB) * Math.PI * 2 + (isUlt ? p * 1.6 : p * 0.8);
        const bx = px + Math.cos(a) * radB, by = cyBody + Math.sin(a) * radB * 0.92 - ease * 16;
        const cc = bCols[j % 5];
        drawPlacedSideButterfly(g, bx, by, isUlt ? 11 : 9, cc[0], cc[1], now * 0.04 + j * 1.7, a + Math.PI * 0.5);
      }
      if (isUlt && p < 0.8) {
        g.save();
        g.translate(Math.round(px), Math.round(cyBody));
        drawFrontButterflyPx(g, 22 * (1 - p * 0.3), '#eea6c2', '#b56a94', 0.5 + 0.5 * Math.sin(now * 0.02), COLORS.cream);
        g.restore();
      }
    } else if (!isAir && typ === 2 && v !== 3) {
      // ENTJ 大姐头：王权令旗重斩（窄锋利斩线 + 令旗枪矛前冲，不画宽糊面）
      const cx = px + facing * 108, cy = feetY - 66;
      if (p < 0.8) {
        pxLine(g, cx - facing * 34, cy - 82, cx + facing * 24, cy - 6, COLORS.outline, 11);
        pxLine(g, cx + facing * 24, cy - 6, cx - facing * 6, cy + 80, COLORS.outline, 11);
        pxLine(g, cx - facing * 34, cy - 82, cx + facing * 24, cy - 6, '#c44a36', 6);
        pxLine(g, cx + facing * 24, cy - 6, cx - facing * 6, cy + 80, '#e4c670', 6);
        pxLine(g, cx - facing * 34, cy - 82, cx + facing * 24, cy - 6, COLORS.cream, 2);
      }
      for (let q = 0; q < 3; q++) {
        const bx = px + facing * (70 + ease * (150 + q * 20));
        const by = feetY - (48 + q * 24) + q * 12;
        g.save();
        g.translate(Math.round(bx), Math.round(by));
        drawMotifIcon(g, q === 1 ? 'banner_spear' : 'command_flag', 13 * (1 - p * 0.3), p, facing * 500, 0, fx, { dir: facing });
        g.restore();
      }
      const gx = Math.round(px + facing * (110 + ease * 80));
      pxLine(g, gx - 32, feetY - 2, gx + 32, feetY - 2, COLORS.brassHi, 3);
    } else if (!isAir && typ === 10 && v !== 3) {
      // ESTJ 尺子哥：精钢巨尺抡砸特写（大直尺自肩后抡至身前 + 尺面冲击波）
      const reachR = isUlt ? 205 : (v === 1 ? 185 : 155);
      const radR = 24 + reachR * ease;
      pxRing(g, Math.round(px + facing * 26), Math.round(cyBody), Math.round(radR * 0.78), COLORS.outline, 6);
      pxRing(g, Math.round(px + facing * 26), Math.round(cyBody), Math.round(radR * 0.78), '#e4c670', 3);
      if (p < 0.62) {
        const swingA = -1.35 + ease * 2.05;
        g.save();
        g.translate(px + facing * 10, feetY - 78);
        g.scale(facing, 1);
        g.rotate(swingA);
        drawRulerPx(g, isUlt ? 156 : 124, '#5f748c', '#e4c670', '#c44a36');
        g.restore();
      }
      const tipX = Math.round(px + facing * (radR + 16));
      pxLine(g, tipX - facing * 28, feetY - 4, tipX + facing * 8, feetY - 4, '#5f748c', 4);
      for (let q = 0; q < 4; q++) {
        drawSparkleCross(g, tipX - facing * q * 18, feetY - 26 - q * 18, Math.max(4, Math.round(10 - q * 2)), COLORS.cream, '#e4c670');
      }
    } else if (!isAir && typ === 9) {
      // ISFJ 小护士：热茶暖雾与急救十字守护阵
      const radH = 28 + (isUlt ? 190 : 112) * ease;
      pxEllipseRing(g, Math.round(px), Math.round(feetY - 4), Math.round(radH), Math.max(6, Math.round(radH * 0.24)), '#4f7f8c', 4);
      pxEllipseRing(g, Math.round(px), Math.round(feetY - 4), Math.round(radH * 0.8), Math.max(5, Math.round(radH * 0.18)), COLORS.cream, 3);
      for (let j = 0; j < 6; j++) {
        const a = (j / 6) * Math.PI * 2 + p;
        g.save();
        g.translate(Math.round(px + Math.cos(a) * radH * 0.75), Math.round(cyBody + Math.sin(a) * 36 - ease * 28));
        drawMotifIcon(g, j % 2 === 0 ? 'med_cross_shield' : 'warm_cup', 10, p + j, 0, 0, fx, { dir: 1 });
        g.restore();
      }
    } else if (isAir) {
      // 空中四分支专属：竖向双层冲击环 + 5 枚主题母题向四周飞散（INFP 为五色灵蝶环）
      const cx = hx + facing * 18, cy = hy - 4;
      const rad = Math.round(24 + (76 - 24) * ease);
      pxEllipseRing(g, cx, cy, rad, Math.max(8, Math.round(rad * 0.86)), COLORS.outline, 6);
      pxEllipseRing(g, cx, cy, rad, Math.max(8, Math.round(rad * 0.86)), p < 0.45 ? COLORS.cream : fx.hi, 3);
      pxEllipseRing(g, cx - facing * 10, cy, Math.max(6, Math.round(rad * 0.68)), Math.max(5, Math.round(rad * 0.58)), fx.main, 2);
      for (let j = 0; j < 5; j++) {
        const a = (j / 5) * Math.PI * 2 + facing * 0.5;
        const dx = cx + Math.cos(a) * (rad * 0.9), dy = cy + Math.sin(a) * (rad * 0.8);
        g.save();
        g.translate(Math.round(dx), Math.round(dy));
        drawMotifIcon(g, typ === 5 ? AIR_MOTIFS[5][j % 5] : castMotif, Math.max(6, 12 * (1 - p * 0.35)), sinceFire + j, Math.cos(a) * 300, -Math.sin(a) * 300, fx, { dir: facing });
        g.restore();
      }
      drawSparkleCross(g, hx + facing * 24, hy - 4, Math.max(5, Math.round(22 * (1 - p))), COLORS.cream, fx.hi);
    } else {
      // 其它地面分支：主题冲击环 + 母题群喷 + W+U/四技脚下护阵纹章 + 裸 I 大招八母题放射
      const cx = v === 3 ? Math.round(px) : hx + facing * 20;
      const cy = v === 3 ? Math.round(feetY - 44) : cyBody;
      const rMax = isUlt ? 118 : (v === 1 ? 92 : (v === 3 ? 86 : 72));
      const rad = Math.round(22 + (rMax - 22) * ease);
      pxRing(g, cx, cy, rad, COLORS.outline, p < 0.6 ? 7 : 5);
      pxRing(g, cx, cy, Math.max(4, rad - 2), p < 0.4 ? COLORS.cream : fx.hi, 3);
      const nSpr = isUlt ? 8 : (v === 3 ? 6 : 4);
      for (let j = 0; j < nSpr; j++) {
        const ang = (j / nSpr - 0.5) * Math.PI * (isUlt ? 2 : 1.15);
        const dx = cx + Math.cos(ang) * rad * facing * (isUlt ? 1 : 0.95);
        const dy = cy + Math.sin(ang) * rad * (isUlt ? 1 : 0.82) - (v === 3 ? p * 18 : 0);
        g.save();
        g.translate(Math.round(dx), Math.round(dy));
        drawMotifIcon(g, typ === 5 ? AIR_MOTIFS[5][j % 5] : castMotif, Math.max(5, (isUlt ? 13 : 10) * (1 - p * 0.35)), sinceFire + j * 0.2, Math.cos(ang) * facing * 400, Math.sin(ang) * 200, fx, { dir: facing, seed: j });
        g.restore();
      }
      if (v === 1 || v === 3) {
        pxEllipseRing(g, Math.round(px), Math.round(feetY - 2), Math.round(rad * 1.15), Math.max(6, Math.round(rad * 0.24)), fx.hi, 3);
        pxEllipseRing(g, Math.round(px), Math.round(feetY - 2), Math.round(rad * 0.78), Math.max(4, Math.round(rad * 0.16)), fx.main, 2);
        for (let q = 0; q < 5; q++) {
          const a = (q / 5) * Math.PI * 2 + sinceFire * 4;
          const bx = px + Math.cos(a) * rad * 0.95, by = feetY - 10 + Math.sin(a) * rad * 0.2;
          g.save();
          g.translate(Math.round(bx), Math.round(by));
          drawMotifIcon(g, typ === 5 ? AIR_MOTIFS[5][q % 5] : castMotif, 8, sinceFire + q, 0, 0, fx, { dir: 1 });
          g.restore();
        }
      }
      if (isUlt) {
        pxStar(g, cx, cy, Math.max(12, 44 * (1 - p)), Math.max(4, 16 * (1 - p)), 4, p * 1.5, COLORS.brassHi, null);
      }
    }
    g.restore();
  }

  // 分支普攻（非 J 链的方向键普攻）专属小符号叠加：只点缀不扩刀光宽度。
  function drawBranchSlashAccent(g, type, atkStage, px, feetY, facing, actionT, fx, now) {
    const t = actionT || 0;
    if (t < 0.02 || t > 0.24) return;
    g.save();
    g.translate(Math.round(px), Math.round(feetY));
    g.globalAlpha = clamp(1 - (t - 0.02) / 0.24, 0, 1);
    const p = clamp((t - 0.02) / 0.22, 0, 1);
    const st = Math.abs(atkStage | 0);
    const typ = Math.max(0, Math.min(27, type | 0));
    let motifId = (typ < 16 && GROUND_MOTIFS[typ]) ? GROUND_MOTIFS[typ][0] : (AIR_MOTIFS[typ] ? AIR_MOTIFS[typ][0] : 'chess_pawn');
    if (typ === 5) motifId = AIR_MOTIFS[5][st % 5];
    if (typ === 0) motifId = 'chess_pawn';
    if (typ === 12) motifId = st % 2 ? 'drill_bit' : 'drill_copper';
    for (let q = 0; q < 2; q++) {
      const u = clamp(p * 1.35 - q * 0.22, 0, 1);
      if (u <= 0.02) continue;
      const dx = (34 + u * 46) * facing;
      const dy = -50 + (q === 0 ? -14 : 14) * (st % 2 === 0 ? 1 : -1) + Math.sin(u * 5) * 3;
      g.save();
      g.translate(dx, dy);
      drawMotifIcon(g, motifId, 7, t + q * 0.2, facing * 300, 0, fx, { dir: facing, seed: q });
      g.restore();
    }
    g.restore();
  }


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

    if (behavior === 8 || behavior === 10 || behavior === 11) {
      drawBehaviorFx(g, k, x, y, r, behavior, vx, age, fx, now);
      return;
    }
    drawBloomGlow(g, x, y, Math.max(30, r * 2.4), fx.glow || fx.hi, 0.40 + 0.12 * Math.sin(now / 90 + k));
    if (behavior === 7) {
      drawExtraZoneVfx(g, x, y, r, age, turnAge, idx, tag, fx, now, life);
      return;
    }
    if (behavior === 3) {
      drawGrandFlare(g, x, y, Math.max(22, r * 1.15), prog, fx, now, k);
      drawExtraBurstVfx(g, x, y, r, prog, idx, tag, fx);
      return;
    }

    if (tag <= 1) drawExtraFlyingBranch3(g, k, x, y, r, behavior, tag, idx, age, turnAge, vx, vy, fx);
    else if (tag === 2) drawExtraFlyingSuper(g, k, x, y, r, behavior, idx, age, vx, vy, fx);
    else drawExtraFlyingApex(g, k, x, y, r, behavior, tag, idx, age, vx, vy, fx);
  }

  function drawProjectiles(g, now) {
    for (let k = 0; k < 40; k++) {
      if (wasm.get_projectile(k, 0) < 0.5) continue;
      const wx = wasm.get_projectile(k, 1);
      const wy = wasm.get_projectile(k, 2);
      const vx = wasm.get_projectile(k, 3);
      const r = wasm.get_projectile(k, 4);
      const owner = Math.floor(wasm.get_projectile(k, 5));
      const kind = wasm.get_projectile(k, 6);
      const behavior = Math.round(wasm.get_projectile(k, 8));
      const prog = wasm.get_projectile(k, 9);
      const x = Math.round(STAGE_CX + wx);
      const y = Math.round(GROUND_Y - wy);
      const dir = vx >= 0 ? 1 : -1;
      const type = state.matchPicks[owner] != null ? state.matchPicks[owner] : 0;
      const group = groupIndexForType(type);
      const og = GROUPS[group];
      const fx = TYPE_FX[type] || TYPE_FX[0];
      const pStyle = Math.round(wasm.get_projectile(k, 13));
      const avy = wasm.get_projectile(k, 11);
      const aage = wasm.get_projectile(k, 12);
      const pTurn = wasm.get_projectile(k, 14);
      if (pStyle >= 800 && pStyle < 1024) {
        drawThemedAirProjectile(g, k, x, y, r, behavior, pStyle, vx, avy, fx, now, aage, prog, pTurn);
        continue;
      }
      if (pStyle >= 1024 && pStyle < 1280) {
        drawGroundSkillShot(g, k, x, y, r, behavior, pStyle, vx, avy, fx, now, aage, prog, pTurn);
        continue;
      }
      if (pStyle >= 1300 && pStyle < 1424) {
        drawGroundSignatureBurst(g, x, y, r, prog, Math.floor((pStyle - 1300) / 4), (pStyle - 1300) % 4, fx, k);
        continue;
      }
      if (pStyle >= 500 && pStyle < 640) {
        drawExtraSkillObject(g, k, x, y, r, behavior, pStyle, now);
        continue;
      }
      if (pStyle >= 400 && pStyle < 500) {
        drawZodiacSkillObject(g, k, x, y, r, behavior, pStyle, now);
        continue;
      }
      if (pStyle >= 300 && pStyle < 400) {
        drawAssistProjectileObj(g, k, x, y, r, behavior, pStyle, now);
        continue;
      }
      if (pStyle >= 240 && pStyle < 280) {
        drawZodiacJObject(g, k, x, y, r, behavior, pStyle, type, now);
        continue;
      }
      // 普攻差异化弹体：kind === 2（含飞行弹、抛物、爆炸环 behavior 3、预警法阵 behavior 7 与散射子弹）全部走专属绘制。
      if (kind === 2) {
        const jStyle = Math.round(wasm.get_projectile(k, 13));
        if (type === 0) {
          if (behavior === 7) {
            drawJStrikeZone(g, k, x, y, r, jStyle, type, fx, now);
          } else if (behavior === 3) {
            drawThemedMotifBurst(g, x, y, r, prog, 'chess_knight', fx, k);
          } else {
            pxLine(g, Math.round(x - dir * r * 3), Math.round(y - 6), Math.round(x - dir * r * 1.1), Math.round(y - 6), COLORS.brassHi, 3);
            pxLine(g, Math.round(x - dir * r * 2.4), Math.round(y + 6), Math.round(x - dir * r * 1.1), Math.round(y + 6), '#9b7ec4', 2);
            g.save();
            g.translate(x, y);
            drawChessIconPx(g, k % 2 === 0 ? 'pawn' : 'knight', Math.max(10, r), k % 2 === 0);
            g.restore();
          }
          continue;
        }
        if (behavior === 7) {
          drawJStrikeZone(g, k, x, y, r, jStyle, type, fx, now);
        } else if (behavior === 3) {
          drawJBurst(g, x, y, r, prog, jStyle, type, fx);
        } else {
          drawJProjectile(g, x, y, r, dir, vx, wasm.get_projectile(k, 11), behavior, jStyle, type, fx, k, now);
        }
        continue;
      }
      if (kind === 0 && pStyle < 300 && (type === 0 || type === 6 || type === 8)) {
        if (behavior === 3) {
          drawThemedMotifBurst(g, x, y, r, prog, type === 0 ? 'chess_king' : (type === 6 ? 'holy_sword_gold' : 'bolt_steel'), fx, k);
        } else if (type === 0) {
          drawIntjChessShot(g, x, y, r, behavior, pStyle, vx, avy, aage);
        } else {
          drawClassicSkillThemed(g, x, y, r, vx, type, fx, aage);
        }
        continue;
      }
      const main = kind > 0.5 ? fx.hi : fx.main;
      const accent = kind > 0.5 ? COLORS.red : fx.hi;
      const beat = Math.floor(now / 60) % 2;

      // 爆炸/爆裂视觉：原地扩张的像素光环与碎片，不参与碰撞。
      if (behavior === 3) {
        const rad = Math.max(6, Math.round(r * (0.2 + 0.88 * prog)));
        const cnt = Math.min(40, Math.max(14, Math.round(rad / 4)));
        pixelCircleDots(g, x, y, rad + 2, COLORS.outline, cnt, 2, 2, 1);
        pixelCircleDots(g, x, y, rad, fx.main, cnt, 3, 1, 0);
        pixelCircleDots(g, x, y, Math.max(3, Math.round(rad * 0.74)), fx.hi, Math.max(10, Math.round(cnt * 0.65)), 2, 1, 1);
        if (prog < 0.32) pixelDisc(g, x, y, Math.max(3, Math.round(rad * 0.2)), COLORS.cream);
        for (let q = 0; q < 4; q++) {
          const a = q * (Math.PI / 2) + 0.4;
          const rr = rad + 5;
          g.fillStyle = q % 2 ? fx.hi : fx.main;
          g.fillRect(Math.round(x + Math.cos(a) * rr) - 2, Math.round(y + Math.sin(a) * rr) - 2, 4, 4);
        }
        continue;
      }

      // 抛物线烧瓶在地面的落点影子。
      if (behavior === 2) {
        const shw = Math.max(8, Math.round(r * 0.9 - wy * 0.03));
        g.fillStyle = COLORS.outline;
        g.fillRect(x - shw, GROUND_Y - 5, shw * 2, 4);
        g.fillStyle = COLORS.parchDk;
        g.fillRect(x - shw + 2, GROUND_Y - 4, shw * 2 - 4, 2);
      }

      // 尾迹：回旋镖用断点虚线，烧瓶用短火花，其余为实色像素条 + 跳动尾焰。
      if (behavior === 1) {
        for (let q = 1; q <= 4; q++) {
          g.fillStyle = q % 2 ? COLORS.outline : fx.trail;
          g.fillRect(x - dir * (r + q * 11), y - 3, 8, 6);
        }
        g.fillStyle = fx.hi;
        g.fillRect(x - dir * (r + 52 + beat * 6), y - 2, 7, 4);
      } else if (behavior === 2) {
        for (let q = 1; q <= 3; q++) {
          g.fillStyle = q % 2 ? fx.hi : COLORS.cream;
          g.fillRect(x - dir * (r * 0.5 + q * 9), y + 4 + q * 5, 4, 4);
        }
        g.fillStyle = fx.main;
        g.fillRect(x - dir * (r * 0.5 + 12 + beat * 5), y + 2, 5, 5);
      } else {
        const tailLen = kind > 0.5 ? 64 : 42;
        g.fillStyle = COLORS.outline;
        g.fillRect(x - dir * (r + tailLen) - 6, y - 9, tailLen + 12, 18);
        g.fillStyle = fx.trail;
        g.fillRect(x - dir * (r + tailLen), y - 6, tailLen, 12);
        g.fillStyle = main;
        g.fillRect(x - dir * (r + tailLen * 0.55), y - 3, tailLen * 0.55, 6);
        g.fillStyle = accent;
        g.fillRect(x - dir * (r + 8), y - 4, 7, 3);
        // 动态尾焰：两拍交替伸出的小方块
        g.fillStyle = beat ? fx.hi : COLORS.cream;
        g.fillRect(x - dir * (r + tailLen + 8 + beat * 5), y - 2, 8, 4);
        g.fillStyle = fx.main;
        g.fillRect(x - dir * (r + tailLen * 0.4), y + 7, 10, 4);
        g.fillRect(x - dir * (r + tailLen * 0.72), y - 10, 6, 4);
      }

      const diamond = (cx, cy, rad, col) => {
        g.fillStyle = col;
        const rr = Math.max(2, Math.round(rad));
        for (let yy = -rr; yy <= rr; yy += 2) {
          const half = Math.round((1 - Math.abs(yy) / (rr + 1)) * rr);
          g.fillRect(Math.round(cx - half), Math.round(cy + yy), Math.max(2, half * 2), 2);
        }
      };

      // 十六型角色各自的弹道造型。
      if (type === 0 || (type === 1 && behavior !== 2)) {
        // INTJ 蓝图棱镜：高瘦、带刻度的高墙菱形；INTP 兜底也用棱镜形。
        const tall = type === 0 ? 1.75 : 1.25;
        diamond(x, y + 3, r + 3, COLORS.outline);
        diamond(x, y - 3, r + 3, COLORS.outline);
        g.fillStyle = COLORS.outline;
        g.fillRect(x - Math.round(r * (kind > 0.5 ? 0.85 : 0.6)), y - Math.round(r * tall * 0.7), Math.round(r * (kind > 0.5 ? 1.7 : 1.2)), Math.round(r * tall * 1.4));
        diamond(x, y, r * tall, main);
        diamond(x, y - Math.round(r * 0.15), r * tall * 0.56, kind > 0.5 ? COLORS.cream : og.soft);
        g.fillStyle = COLORS.brassHi;
        for (let q = -2; q <= 2; q++) {
          if (Math.abs(q) < Math.round(r * tall * 0.6 / 8)) g.fillRect(x - 3, y + q * 8, 6, 2);
        }
        g.fillStyle = COLORS.outline;
        g.fillRect(x - 2, y - 2, 4, 4);
      } else if (type === 1) {
        // INTP 烧瓶：圆肚、细颈、冒泡试剂。
        g.fillStyle = COLORS.outline;
        g.fillRect(x - 6, y - r - 9, 12, 10);
        pixelDisc(g, x, y, r + 3, COLORS.outline);
        g.fillStyle = COLORS.paper;
        g.fillRect(x - 4, y - r - 7, 8, 9);
        pixelDisc(g, x, y, r, COLORS.cream);
        pixelDisc(g, x, y + 3, r * 0.72, kind > 0.5 ? COLORS.red : '#5c8a6a');
        pixelDisc(g, x - 3, y - 2, r * 0.26, COLORS.cream);
        g.fillStyle = COLORS.outline;
        g.fillRect(x + 2, y + 1, 4, 4);
        g.fillStyle = COLORS.brassHi;
        g.fillRect(x - 4, y + r - 5, 5, 4);
      } else if (type === 2 || type === 10) {
        // ENTJ 令旗斩 / ESTJ 铁拳冲击波：尖头楔形，奥义加宽。
        const w = Math.round(r * 1.25);
        g.fillStyle = COLORS.outline;
        g.fillRect(x - w - 4, y - 12, w * 2 + 8, 24);
        g.fillStyle = main;
        g.fillRect(x - w, y - 8, w * 1.5, 16);
        g.fillStyle = accent;
        g.fillRect(x + dir * 4, y - 5, Math.round(w * 0.8), 10);
        g.fillStyle = COLORS.outline;
        g.fillRect(x + dir * (w + 2) - 4, y - 2, 8, 4);
        for (let q = 0; q < 3; q++) {
          g.fillStyle = q % 2 ? COLORS.brassHi : COLORS.red;
          g.fillRect(x - dir * (w - 2) + q * 6 * dir - 2, y - 12, 4, 24);
        }
      } else if (type === 3) {
        // ENTP 反问引号弹：小方块带短尾，三连小、奥义大。
        const s = Math.round(r * 0.95);
        g.fillStyle = COLORS.outline;
        g.fillRect(x - s - 3, y - s - 3, s * 2 + 6, s * 2 + 6);
        g.fillRect(x + dir * s - 5, y + s, 8, 6);
        g.fillStyle = main;
        g.fillRect(x - s, y - s, s * 2, s * 2);
        g.fillStyle = kind > 0.5 ? COLORS.cream : og.soft;
        g.fillRect(x - s + 3, y - s + 3, s * 2 - 6, 4);
        g.fillStyle = COLORS.outline;
        g.fillRect(x - 5, y - 3, 4, 4);
        g.fillRect(x + 2, y - 3, 4, 4);
        g.fillStyle = COLORS.brassHi;
        g.fillRect(x - 4, y + 3, 3, 3);
      } else if (type === 4) {
        // INFJ 提灯：烛火圆球 + 灯笼提手。
        pixelDisc(g, x, y, r + 3, COLORS.outline);
        pixelDisc(g, x, y, r, main);
        pixelDisc(g, x, y + 2, r * 0.62, COLORS.cream);
        pixelDisc(g, x, y + 3, r * 0.32, COLORS.brassHi);
        g.fillStyle = COLORS.outline;
        g.fillRect(x - 3, y - r - 8, 6, 8);
        g.fillRect(x - r + 2, y - 1, r * 2 - 4, 3);
        g.fillRect(x - 1, y - 2, 3, r * 2 - 4);
        g.fillStyle = COLORS.brassHi;
        g.fillRect(x - 2, y - r - 11, 5, 4);
        g.fillRect(x - r + 5, y - r - 2, 3, 4);
        g.fillRect(x + r - 8, y - r - 2, 3, 4);
      } else if (type === 5) {
        // INFP 灵蝶兜底：振翅侧视彩蝶（无花瓣）。
        g.save();
        g.translate(x, y);
        g.scale(dir, 1);
        drawSideButterflyPx(g, Math.max(10, r), '#eea6c2', '#c87a9e', now * 0.03, COLORS.cream);
        g.restore();
      } else if (type === 6) {
        // ENFJ 星旗声浪：菱形星芒 + 飘带。
        diamond(x, y, r + 4, COLORS.outline);
        diamond(x, y, r, main);
        diamond(x, y, r * 0.55, accent);
        g.fillStyle = COLORS.brassHi;
        g.fillRect(x - dir * (r + 10), y - 4, 12, 4);
        g.fillRect(x - 2, y - r - 8, 4, 8);
        g.fillRect(x - 2, y + r, 4, 8);
        g.fillRect(x - r - 8, y - 2, 8, 4);
        g.fillRect(x + r, y - 2, 8, 4);
        g.fillStyle = COLORS.cream;
        g.fillRect(x - 3, y - 3, 6, 6);
      } else if (type === 7) {
        // ENFP 风车旋风：四叶旋转风车。
        const spin = Math.floor(now / 70) % 4;
        const bl = Math.round(r * 1.05);
        for (let q = 0; q < 4; q++) {
          const a = (q + spin) * Math.PI / 2;
          const bx = x + Math.round(Math.cos(a) * bl * 0.62);
          const by = y + Math.round(Math.sin(a) * bl * 0.62);
          g.fillStyle = COLORS.outline;
          g.fillRect(bx - 7, by - 7, 14, 14);
          g.fillStyle = q % 2 ? COLORS.cream : main;
          g.fillRect(bx - 5, by - 5, 10, 10);
          g.fillStyle = COLORS.brassHi;
          g.fillRect(bx - 2, by - 2, 4, 4);
        }
        pixelDisc(g, x, y, r * 0.34 + 3, COLORS.outline);
        pixelDisc(g, x, y, r * 0.34, kind > 0.5 ? COLORS.brassHi : COLORS.cream);
      } else if (type === 8) {
        // ISTJ 逐条核对：细长刻度钉。
        const len = Math.round(r * 1.8);
        g.fillStyle = COLORS.outline;
        g.fillRect(x - len - 4, y - 7, len * 2 + 8, 14);
        g.fillRect(x + dir * (len - 2) - 2, y - 12, 8, 24);
        g.fillStyle = main;
        g.fillRect(x - len, y - 4, len * 2, 8);
        g.fillStyle = COLORS.cream;
        g.fillRect(x - len + 3, y - 2, len * 1.6, 4);
        g.fillStyle = COLORS.brassHi;
        for (let q = 0; q < 5; q++) {
          g.fillRect(x - len + 4 + q * Math.round((len * 1.6 - 4) / 4), y - 7, 3, 14);
        }
      } else if (type === 9) {
        // ISFJ 兜底：守护绿十字光团。
        pixelDisc(g, x, y, r + 3, COLORS.outline);
        pixelDisc(g, x, y, r, main);
        g.fillStyle = COLORS.cream;
        g.fillRect(x - 4, y - r + 5, 8, r * 2 - 10);
        g.fillRect(x - r + 6, y - 4, r * 2 - 12, 8);
      } else if (type === 11) {
        // ESFJ 礼盒：方盒 + 十字缎带 + 蝴蝶结。
        const s = Math.round(r * 0.95);
        g.fillStyle = COLORS.outline;
        g.fillRect(x - s - 3, y - s - 3, s * 2 + 6, s * 2 + 6);
        g.fillStyle = kind > 0.5 ? COLORS.cream : main;
        g.fillRect(x - s, y - s, s * 2, s * 2);
        g.fillStyle = kind > 0.5 ? COLORS.red : COLORS.brassHi;
        g.fillRect(x - 3, y - s, 6, s * 2);
        g.fillRect(x - s, y - 3, s * 2, 6);
        g.fillStyle = COLORS.outline;
        g.fillRect(x - s - 5, y - s - 8, 10, 7);
        g.fillRect(x + s - 5, y - s - 8, 10, 7);
        g.fillStyle = COLORS.brassHi;
        g.fillRect(x - s - 3, y - s - 6, 6, 4);
        g.fillRect(x + s - 3, y - s - 6, 6, 4);
        g.fillStyle = COLORS.cream;
        g.fillRect(x - s + 3, y - s + 3, 4, 4);
      } else if (type === 12) {
        // ISTP 回旋扳手：C 形扳手头 + 长柄，旋转感强。
        const spin = Math.floor(now / 55) % 4;
        const len = Math.round(r * 1.25);
        g.fillStyle = COLORS.outline;
        g.fillRect(x - len - 4, y - 7, len * 2 + 8, 14);
        g.fillRect(x + dir * (len - 2) - 11, y - 13, 20, 26);
        g.fillStyle = kind > 0.5 ? COLORS.brassHi : COLORS.steel;
        g.fillRect(x - len, y - 4, len * 2, 8);
        g.fillRect(x + dir * (len - 2) - 8, y - 10, 14, 20);
        g.fillStyle = COLORS.outline;
        g.fillRect(x + dir * (len - 2) - 3, y - 5, 6, 10);
        g.fillStyle = COLORS.cream;
        g.fillRect(x - dir * 2, y - 2, 10, 4);
        g.fillStyle = COLORS.brassHi;
        const sx = (spin % 2 ? 1 : -1);
        g.fillRect(x + dir * 14 * sx - 3, y - 8 + (spin >= 2 ? 3 : -3), 5, 5);
      } else if (type === 13) {
        // ISFP 调色笔触：三道彩色条纹 + 笔刷尖。
        const len = Math.round(r * 1.5);
        g.fillStyle = COLORS.outline;
        g.fillRect(x - len - 5, y - 10, len * 2 + 10, 20);
        g.fillStyle = COLORS.red;
        g.fillRect(x - len + 2, y - 7, len * 1.7, 4);
        g.fillStyle = COLORS.brassHi;
        g.fillRect(x - len + 2, y - 1, len * 1.95, 4);
        g.fillStyle = '#5c8a6a';
        g.fillRect(x - len + 2, y + 5, len * 1.7, 3);
        g.fillStyle = COLORS.outline;
        g.fillRect(x + dir * len - 6, y - 5, 8, 10);
        g.fillStyle = COLORS.cream;
        g.fillRect(x + dir * len - 1, y - 2, 5, 4);
      } else if (type === 14) {
        // ESTP 地裂冲击波：贴地锯齿楔。
        g.fillStyle = COLORS.outline;
        g.fillRect(x - r - 5, y - 6, r * 2 + 10, Math.round(r * 0.95) + 10);
        g.fillStyle = main;
        g.fillRect(x - r - 2, y - 4, r * 2 + 4, Math.round(r * 0.95) + 4);
        g.fillStyle = accent;
        g.fillRect(x - r, y + 2, r * 2, 4);
        for (let q = 0; q < 3; q++) {
          const sx0 = x - Math.round(r * 0.75) + q * Math.round(r * 0.65);
          const sh = Math.round(r * (q % 2 ? 0.55 : 0.9));
          g.fillStyle = COLORS.outline;
          g.fillRect(sx0 - 2, y - sh - 4, 8, sh + 2);
          g.fillStyle = q % 2 ? og.soft : COLORS.cream;
          g.fillRect(sx0, y - sh - 2, 4, sh);
        }
      } else if (type === 15) {
        // ESFP 高音音符：符头 + 符干 + 符尾。
        const nh = Math.round(r * 0.72);
        const stemH = Math.round(r * 2.2);
        pixelDisc(g, x - 3, y + 5, nh + 3, COLORS.outline);
        pixelDisc(g, x - 3, y + 5, nh, main);
        g.fillStyle = COLORS.outline;
        g.fillRect(x + Math.round(nh * 0.55), y - stemH, 7, stemH + 4);
        g.fillRect(x + Math.round(nh * 0.55) + 3, y - stemH - 5, Math.round(r * 0.9), 8);
        g.fillStyle = accent;
        g.fillRect(x + Math.round(nh * 0.55) + 1, y - stemH + 2, 4, stemH - 2);
        g.fillStyle = COLORS.cream;
        g.fillRect(x - 4, y + 2, 5, 4);
        g.fillStyle = COLORS.brassHi;
        g.fillRect(x + 4 + Math.round(r * 0.2), y - 3, 5, 5);
      } else {
        pixelDisc(g, x, y, r + 3, COLORS.outline);
        pixelDisc(g, x, y, r, main);
        pixelDisc(g, x - 2, y - 2, r * 0.52, kind > 0.5 ? COLORS.cream : og.soft);
      }

      // 弹道通用灵动化：绕弹旋转的像素星屑 + 头部刃尖星 + 拖尾碎点，让飞行道具不再只是平移图标。
      const pstep = Math.floor(now / 70);
      for (let q = 0; q < 3; q++) {
        const a = pstep * 0.45 + q * (Math.PI * 2 / 3);
        const qx = Math.round(x + Math.cos(a) * (r + 9)) - 1;
        const qy = Math.round(y + Math.sin(a) * (r + 7)) - 1;
        g.fillStyle = COLORS.outline;
        g.fillRect(qx - 2, qy - 2, 7, 7);
        g.fillStyle = q === 0 ? COLORS.cream : (q === 1 ? fx.hi : fx.main);
        g.fillRect(qx, qy, 3, 3);
      }
      if (behavior !== 1 && behavior !== 2) {
        const fxp = x + dir * Math.round(r + 9 + beat * 3);
        g.fillStyle = COLORS.outline;
        g.fillRect(fxp - 7, y - 2, 14, 5); g.fillRect(fxp - 2, y - 7, 5, 14);
        g.fillStyle = COLORS.cream;
        g.fillRect(fxp - 5, y - 1, 10, 3); g.fillRect(fxp - 1, y - 5, 3, 10);
        g.fillStyle = fx.hi;
        g.fillRect(fxp - 2, y - 2, 5, 5);
      }
      for (let q = 0; q < 3; q++) {
        const px0 = x - dir * (r + 14 + q * (kind > 0.5 ? 16 : 11) + ((pstep + q) % 2) * 4);
        const py0 = y + ((q % 2 ? -1 : 1) * (4 + q * 2));
        g.fillStyle = q === 0 ? fx.hi : (q === 1 ? fx.main : COLORS.cream);
        g.fillRect(Math.round(px0), Math.round(py0), q === 0 ? 5 : 3, q === 0 ? 4 : 3);
      }
      if (kind > 0.5) {
        const step = Math.floor(now / 80);
        pixelCircleDots(g, x, y, r + 2, COLORS.brassHi, 10, 3, 1, 1);
        pixelCircleDots(g, x, y, r + 14, COLORS.cream, 14, 2, 1, 2);
        for (let q = 0; q < 4; q++) {
          const a = step * 0.5 + q * (Math.PI / 2);
          g.fillStyle = q % 2 ? COLORS.red : COLORS.brassHi;
          g.fillRect(Math.round(x + Math.cos(a) * (r + 1)) - 2, Math.round(y + Math.sin(a) * (r + 1)) - 2, 5, 5);
        }
      }
    }
  }

  // ---------- 差异化普通攻击（J 链）表现层数据与像素几何工具 ----------
  const J_CHAIN_NAMES = [
    ['落子斩', '双卒齐发', '浮游棋子'],                       // 0 INTJ (3)
    ['烧瓶重砸', '三瓶试剂', '巨瓶抛砸'],                     // 1 INTP (3)
    ['统帅横斩', '王权震地', '令旗光矛', '军团剑雨'],         // 2 ENTJ (4)
    ['折扇点穴', '反挑浮空', '连珠三问', '诡辩回旋', '逻辑风暴'], // 3 ENTP (5)
    ['灯杖暖弧', '双灯暖光', '心灯暖域'],                     // 4 INFJ (3)
    ['花瓣轻抚', '灵蝶双飞', '花藤长鞭', '蝶群绕身'],         // 5 INFP (4)
    ['圣剑十字', '信念盾冲', '星旗梯队', '圣旗冲锋'],         // 6 ENFJ (4)
    ['元气彩拳', '漂浮气球', '风车飞刃', '弹跳彩球'],         // 7 ENFP (4)
    ['铁尺直刺', '超远钢尺', '规章铁锤', '钢尺贯穿'],         // 8 ISTJ (4)
    ['盾缘拍击', '暖十字三连', '守护圣域'],                   // 9 ISFJ (3)
    ['铁腕重拳', '印章方波', '令箭三发', '铁腕摔投'],         // 10 ESTJ (4)
    ['银盘挥拍', '描金瓷盘', '彩带旋舞', '礼盒浮游炮'],       // 11 ESFJ (4)
    ['扳手重砸', '螺母三散', '齿轮双飞', '切割激光'],         // 12 ISTP (4)
    ['调色刀弧', '三色泼彩', '流星笔刷'],                     // 13 ISFP (3)
    ['刺拳', '摆拳', '弹跳汽水', '三连旋踢', '滑板撞飞'],     // 14 ESTP (5)
    ['麦克风挥', '动感回旋', '跳动音符', '星芒五散', '安可声浪'], // 15 ESFP (5)
  ];

  const _jChainLenCache = {};
  J_CHAIN_NAMES.push(
    ['公羊顶锤', '炎波冲槌', '三星火扇', '羊角冲顶'],
    ['厚土铁拳', '双拳连撞', '金角冲顶', '震地重踏'],
    ['左刃', '右刃浮空', '双飞星刃', '五向星芒', '双星浮游'],
    ['巨螯钳击', '高压水柱', '巨螯合围'],
    ['重爪拍击', '三连狮爪', '耀斑火球', '狮吼震环'],
    ['麦穗藤鞭', '五叶飞扇', '漂浮花种', '金穗长鞭'],
    ['圣剑横斩', '银波剑气', '衡刃双旋', '审判天光'],
    ['毒钩快刺', '蝎尾连蛰', '四针毒扇', '剧毒泡瓶', '蝎针浮游'],
    ['弓弦击', '贯日双箭', '七星散射', '破空流星箭', '蓄力贯日箭'],
    ['三叉重戟', '踏浪冲波', '三叉飞镖', '巨鲸浪砸'],
    ['星河长袖', '洪流穿透炮', '四星水珠', '弹跳水泡'],
    ['丝带连舞', '三尾灵鱼', '双鱼绕游'],
  );
  // ==================== 大众称谓外号与贴合真实弹体机制的技能文案校准 ====================
  (function applyNicknameAndCopyOverrides() {
    const NICKS = {
      0: '执棋者', 1: '药水姐', 2: '大姐头', 3: '骨折眉毛', 4: '绿老头', 5: '小蝴蝶', 6: '大剑哥', 7: '快乐小狗',
      8: '蓝老头', 9: '小护士', 10: '尺子哥', 11: '蛋糕哥', 12: '电钻哥', 13: '小画家', 14: '墨镜哥', 15: '沙锤姐',
      16: '火象·火星守护', 17: '土象·金星守护', 18: '风象·水星守护', 19: '水象·月亮守护',
      20: '火象·太阳守护', 21: '土象·水星守护', 22: '风象·金星守护', 23: '水象·冥王星守护',
      24: '火象·木星守护', 25: '土象·土星守护', 26: '风象·天王星守护', 27: '水象·海王星守护',
    };
    for (const k in NICKS) if (CHARS[k]) CHARS[k].nick = NICKS[k];

    function setSkill(idx, patch) {
      if (SKILLS[idx]) Object.assign(SKILLS[idx], patch);
      if (patch.third) {
        if (SKILL_THIRD[idx]) SKILL_THIRD[idx] = patch.third;
        if (SKILLS[idx]) SKILLS[idx].third = patch.third;
      }
    }
    function setChainNames(idx, names) {
      if (J_CHAIN_NAMES[idx] && J_CHAIN_NAMES[idx].length === names.length) J_CHAIN_NAMES[idx] = names.slice();
    }

    setSkill(0, {
      name: '天元落子', ult: '将军封盘',
      branch: '棋阵护王：W/↑+U 展开经纬棋阵厚盾并震开近身对手，附短霸体。',
      desc: 'U 天元落子：落下一枚破防卫士棋，无视格挡。I 将军封盘：巨型国王棋撞墙封线，伤害与击退极高、同样破防。执棋者以棋局算尽对手退路。',
      third: 'S/↓+U「弃子争先」：侧向瞬步换位并在起点留下一枚追击马棋高速冲阵，穿身抢台两用。',
      fourth: "L+U（P2 3+4）「双车错」：前冲撞击对手，并扇形射出车、象、马三枚穿透棋子（上/中/下三线封位）。",
      ult2: '斜线将军',
      ult2Desc: '三枚棱镜主教晶锥斜向穿插，封住斜上、平直、斜下三条线。',
      ult3: '神谕棋盘·几何终局',
      ult3Desc: '四道主教斜线光束矩阵平推，三枚黑曜棋子回旋，最后执棋者本体斜线将军突进。',
    });
    setChainNames(0, ['落子斩', '双卒齐发', '浮游棋子']);

    setSkill(5, {
      name: '灵蝶护梦', ult: '千蝶幻梦', short: '近身蝶阵爆发',
      branch: "蓝蝶之梦：W/↑+U 灵蝶护体震开近身对手，回复少量生命并获短暂无敌。",
      desc: "U 灵蝶护梦：灵蝶环绕自身震开近身对手，并获短暂无敌护体。I 千蝶幻梦：以自身为中心掀起破防蝶潮爆发，回复生命并获得护盾与无敌帧。",
      third: "S/↓+U「蝶影穿花」：侧向瞬步穿位留下蝶舞残影，向身前一低一高放出两只灵蝶夹击。",
      fourth: 'L+U（P2 3+4）「彩蝶穿花」：轻跃前扑并向前方扇撒五只振翅彩蝶散落封路。',
      ult2Desc: '三只灵蝶正弦飞舞，同时四只灵蝶环绕自身护场。',
      ult3: '庄周梦蝶·万蝶归心',
      ult3Desc: '八只巨型灵蝶成群游飞，五片护体花瓣环绕，并在地面绽开一座花田梦境域。',
    });
    setChainNames(5, ['花瓣轻抚', '灵蝶双飞', '花藤长鞭', '蝶群绕身']);

    setSkill(6, {
      name: '圣剑挥斩', ult: '圣剑凯旋', short: '圣剑剑气斩',
      branch: '圣剑护阵：W/↑+U 回血、护盾、霸体并震开周围对手。',
      desc: "U 圣剑挥斩：斩出金色剑气波，自疗并获小霸体。I 圣剑凯旋：回复生命并获得长霸体与短暂无敌，斩出破防巨型圣剑波。",
      third: 'S/↓+U「圣剑登台」：高高跃起抢台挥剑，同时把脚下近身对手向上挑飞。',
      fourth: 'L+U（P2 3+4）「圣剑冲阵」：圣剑冲阵挑空对手，斩出三道金色上扬剑气弧接空中连段。',
      ult2: '星旗三军',
      ult2Desc: '三道圣光光束贯穿，近身共鸣环爆，本体圣旗冲撞，并召四面星旗环绕护体。',
      ult3: '理想国·星旗圣裁',
      ult3Desc: '三道圣光光束开路，圣旗冲撞与近身环爆连段，四面星旗环绕并获回血厚盾。',
    });

    setSkill(10, {
      name: '铁尺裁决', ult: '一尺出局', short: '近身铁尺破防',
      branch: '铁尺镇场：W/↑+U 霸体挥尺横扫破防并重击退。',
      desc: 'U 铁尺裁决：近身挥动精钢直尺破防重拍，附短霸体。I 一尺出局：更远更重的一记铁尺破防重击，回复生命并延长霸体。尺子哥出手，寸寸分明。',
      third: 'S/↓+U「铁尺封线」：跨步挥尺重拍击飞，并推出一道铁尺冲击波封锁地面与台面。',
      fourth: "L+U（P2 3+4）「铁尺冲压」：精钢直尺破防冲压重撞，同时贴地翻出两把飞尺封锁地面。",
      ult2Desc: '三把水平钢尺光束自下而上同步平推。',
      ult3: '总清算·铁尺如山',
      ult3Desc: '巨型钢尺光束三连、回旋钢尺三把、钢印法阵与近身校尺环爆全面清算。',
    });

    setSkill(11, {
      name: '蛋糕投喂', ult: '甜蜜盛宴', short: '草莓蛋糕齐射',
      branch: "茶歇补给：W/↑+U 回复少量生命并打出三枚大号草莓蛋糕。",
      desc: 'U 蛋糕投喂：射出五块错落高度的草莓蛋糕切片，释放时回血。I 甜蜜盛宴：回血、护盾与小霸体，接五块大号草莓蛋糕压场。蛋糕哥的下午茶谁也拒绝不了。',
      third: "S/↓+U「迎宾茶点」：后撤半步补护盾，撒出五块巧克力草莓蛋糕切片。",
      fourth: "L+U（P2 3+4）「糖霜派对」：滑步前冲撞击对手并推出一枚大号草莓蛋糕切片，同时撒出八颗糖霜星点环绕绽放。",
      ult2: '银盘飞旋',
      ult2Desc: '两只银盘回旋镖上下切回，一只高抛大蛋糕定点砸落。',
      ult3: '皇家盛宴·圆桌审判',
      ult3Desc: '三只银盘大蛋糕定点空投、四只彩带银盘回旋、烛台环绕与盛宴圆桌法阵。',
    });

    setSkill(12, {
      name: '电钻突袭', ult: '穿甲狂钻', short: '往返电钻',
      branch: '磁力回旋：W/↑+U 掷出更重更快的回旋电钻头（去回双段），附短霸体。',
      desc: 'U 电钻突袭：射出一枚高速电钻头，去程与回程各能命中一次，附短霸体。I 穿甲狂钻：大号重电钻往返穿刺，同时获得护盾与较长霸体。电钻哥的工具从不失手。',
      third: "S/↓+U「磁力弹弓」：自身高速前弹，在原地抛出回旋电钻头飞出后折返夹击。",
      fourth: "L+U（P2 3+4）「磁力双钻」：破防滑步冲撞对手并获短无敌，平射一枚主钻头同时斜上甩出一枚合金钻。",
      ult2: '钻头贯穿',
      ult2Desc: '高速钻头贯穿光束打头，两把回旋扳手封住上下两路。',
      ult3: '万刃工坊·磁力极域',
      ult3Desc: '三道锯刃光束、四把回旋扳手、巨锤砸落与两枚护体齿轮轮番上阵。',
    });
    setChainNames(12, ['扳手重砸', '螺母三散', '齿轮双飞', '切割激光']);

    setSkill(15, {
      name: '沙锤高音', short: '沙锤高浮空音符',
      desc: 'U 沙锤高音：沙锤姐摇响金铃沙锤甩出一枚大音符，把对手唱到浮空。I 安可返场：回复生命、获得护盾与护体增益，泼出五线谱音符扇。',
    });

    // ENFP「快乐小狗」：主技改为飞盘/叼球/爪印意象，贴合大众印象。
    setSkill(7, {
      name: '飞盘旋风', short: '飞盘挑空',
      branch: '接飞盘：W/↑+U 掷出两程回旋飞盘气球，附小霸体。',
      desc: 'U 飞盘旋风：向前甩出旋转飞盘，命中把对手挑高，小霸体护航。I 巡游全场：前后各甩一道飞盘旋风夹击，自身回血并无敌片刻。快乐小狗一撒欢，全场都在追飞盘。',
      third: 'S/↓+U「飞扑叼球」：向前上方高高弹起，顺手抛出一颗高抛惊喜气球。',
    });
    setChainNames(7, ['元气彩拳', '漂浮气球', '风车飞刃', '弹跳彩球']);
    // 其余 20 名角色的 W+I 超杀 / S+I 极意奥义文案校准（与引擎实际招式一一对应）
    const ULT2_MORE = {
      1: ['三瓶连爆', '三只大烧瓶分别砸向近、中、远落点，各自起爆。', '链式反应·三巨釜', '三只巨釜沿地面炸开链式反应域，六只沸腾试剂瓶游走、三只小釜环绕，再起爆链式反应阵。'],
      2: ['铁骑冲锋', '两道铁骑令旗先行穿透，本体霸体突进冲撞收尾。', '万马千军·决战号令', '四层铁骑枪林梯队推进，霸王突进与决战王旗法阵接续压场。'],
      3: ['三连反问', '三枚大引号回旋镖上下错落飞旋，去回两段。', '悖论回廊·终极反问', '前后双向光束对穿，大引号回旋镖、悖论快星与四枚环绕逻辑星齐发。'],
      4: ['暖光反照', '近身净化环爆，两盏提灯慢速暖光球紧随其后。', '万家灯火·彼岸长明', '近身心灯环爆，六盏长明提灯游飞、三盏护体灯环绕，再亮起一座心灯圣坛。'],
      8: ['三道钢尺光闸', '三把水平钢尺光束自下而上同步平推。', '总清算·铁尺如山', '巨型钢尺光束三连、回旋钢尺三把、钢印法阵与近身校尺环爆全面清算。'],
      9: ['反震守护环', '近身反震环爆，两枚暖光守护弹向前飞去。', '生命涌泉·守护圣域', '近身圣泉环爆、五滴甘泉游飞、圣泉涌流域与四盏护体暖灯，并大幅回血补盾。'],
      13: ['三原色涂鸦', '红黄蓝三团大颜料扇形泼出。', '大师真迹·三色长卷', '三道宽幅颜料光束长卷、四条游动彩带、三团定点泼彩与近身灵感环爆。'],
      14: ['滑板突进', '两罐汽水炸开，本体踩板高速铲撞。', '街头传奇·极限三连', '霸体冲撞、三罐汽水炸弹、回身再撞、滑板火花环绕与气浪环爆。'],
      15: ['高音三叠浪', '三道金色声波环由慢到快接踵推进。', '巨星安可·四连声浪', '四圈延迟扩张的舞台音浪环爆连响，四枚音符游动追击。'],
      16: ['熔岩冲角', '三股星火开路，霸体炎角冲撞顶飞对手。', '黄道冲角·白羊陨落', '四股炎角星火开路、霸王冲角突进、三枚回旋火角镖与四粒余烬环绕。'],
      17: ['厚土重踏', '近身震地环爆，两枚飞石补刀。', '神座震地·黄金牛角', '两圈延迟大地重踏环爆、四块金砖牛角定点砸落、黄金神座震域与护体金币。'],
      18: ['双星十字', '两颗反相缠绕的双子星领飞，两枚星芒散射补位。', '双星对冲·光暗同辉', '前后双向四道光束对撞、四枚双生星回旋与四枚环绕双星。'],
      19: ['巨螯钳击', '巨螯霸体夹冲，慢速高压潮泡随后压上。', '巨螯满潮·月潮回响', '巨螯冲撞、三道高压潮柱、四只环绕贝壳与延迟满潮环爆。'],
      20: ['狮吼王威', '近身狮吼环爆，三爪扇形炎刃齐挥。', '日冕降临·万兽臣服', '两圈延迟日冕环爆、三道太阳光束、四枚日轮回旋与三顶护体火冠。'],
      21: ['金穗圣镰', '两把金穗镰回旋切割，两枚麦芒飞针直取中门。', '圣羽风暴·丰饶圣域', '八片金边圣羽正弦游飞、三把金穗镰回旋、丰饶圣域与护体金叶。'],
      22: ['双盘对冲', '上下两柄圣剑光束平推，天平盘回旋封线。', '最终审判·等价交换', '前后双向四柄圣剑光束、两圈延迟审判环爆、两枚天平盘回旋。'],
      23: ['蝎尾三连蛰', '三根毒针开路，霸体蝎尾突刺追杀。', '冥府毒钩·剧毒之心', '毒钩突刺、三道毒光线束、四只环绕蝎尾毒钩与定点毒心爆裂。'],
      24: ['破晓连珠箭', '三支超高速箭矢光束阶梯平射。', '人马流星·九连星矢', '九道流光箭矢阶梯平射、三枚弓弦光刃回旋与两把护体金弓。'],
      25: ['海皇戟光', '三叉戟光束平推，本体踏浪冲撞。', '山海镇狱·神座压境', '两道山海光柱、三枚玄铁山印定点砸落、踏浪冲撞与护体海珠。'],
      26: ['银河双旋', '两颗反相螺旋水球领军，两滴高速水珠点射。', '银河瀑布·星海倾泻', '七道阶梯星河水流贯穿推进、两圈延迟银河环爆与四颗护体行星。'],
      27: ['灵鱼梦泡', '两条反相游鱼领舞，两颗慢飘幻泡随行。', '沧海之梦·万泡归潮', '两圈延迟沧海环爆、六尾梦幻灵鱼游飞、四颗定点幻泡与四枚护体梦泡。'],
    };
    for (const k in ULT2_MORE) {
      const v = ULT2_MORE[k];
      setSkill(Number(k), { ult2: v[0], ult2Desc: v[1], ult3: v[2], ult3Desc: v[3] });
    }
  })();


  function getJChainLenCached(type) {
    const t = Math.max(0, Math.min(27, type | 0));
    if (_jChainLenCache[t] != null) return _jChainLenCache[t];
    const len = (wasm && typeof wasm.get_j_chain_len === 'function') ? wasm.get_j_chain_len(t) : 4;
    _jChainLenCache[t] = len || 4;
    return _jChainLenCache[t];
  }

  // JSpec 是静态常量表，按 (type, pos) 缓存成普通对象，避免每帧几十次 WASM 调用。
  const _jSpecCache = {};
  function getJSpec(type, pos) {
    const t = Math.max(0, Math.min(27, type | 0));
    const p = Math.max(0, Math.min(getJChainLenCached(t) - 1, pos | 0));
    const key = t * 8 + p;
    if (_jSpecCache[key]) return _jSpecCache[key];
    const F = (f) => wasm.get_j_spec(t, p, f);
    const o = {
      dur: F(0), a0: F(1), a1: F(2), reach: F(3), dmg: F(4), kb: F(5), launch: F(6),
      stun: F(7), yOff: F(8), yTop: F(9), kind: F(10), count: F(11), speed: F(12),
      pdmg: F(13), radius: F(14), life: F(15), muzzleH: F(16), style: F(17),
      pose: F(18), warn: F(19), hitsZone: F(20),
    };
    _jSpecCache[key] = o;
    return o;
  }

  // pose 编号 → 真实烘焙动作帧组 [前摇 W, 挥出 S, 接触/出手 H, 收招 R]
  const J_POSE_SETS = {
    0: ['A0_W', 'A0_S', 'A0_H', 'A0_R'],
    1: ['A1_W', 'A1_S', 'A1_H', 'A1_R'],
    2: ['A2_W', 'A2_S', 'A2_H', 'A2_R'],
    3: ['A3_W', 'A3_S', 'A3_H', 'A3_R'],
    4: ['UP_W', 'UP_W', 'UP_H', 'A1_R'],
    5: ['CAST_W', 'CAST_W', 'CAST_FIRE', 'CAST_FIRE'],
    6: ['CAST_W', 'CAST_FIRE', 'CAST_UP', 'A1_R'],
    7: ['A0_W', 'A0_S', 'A3_H', 'A0_R'],
    8: ['CAST_W', 'CAST_UP', 'CAST_UP', 'A1_R'],
  };

  // 硬边像素直线（逐点方块章，无抗锯齿发虚）。
  function pxLine(g, x0, y0, x1, y1, color, th) {
    const dx = x1 - x0, dy = y1 - y0;
    const steps = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy)) / 1.5));
    const sz = th || 2, h = sz >> 1;
    g.fillStyle = color;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      g.fillRect(Math.round(x0 + dx * t) - h, Math.round(y0 + dy * t) - h, sz, sz);
    }
  }

  function pxPoly(g, pts, color) {
    if (!pts || pts.length < 3) return;
    g.fillStyle = color;
    g.beginPath();
    g.moveTo(Math.round(pts[0][0]), Math.round(pts[0][1]));
    for (let i = 1; i < pts.length; i++) g.lineTo(Math.round(pts[i][0]), Math.round(pts[i][1]));
    g.closePath();
    g.fill();
  }

  // 八邻域外扩画深色硬描边，再填主体色：多边形也有和其他像素块一致的 1~2px 深色硬边。
  function pxShape(g, pts, fill, rim) {
    const rimCol = rim || COLORS.outline;
    const offs = [[-1, 0], [1, 0], [0, -1], [0, 1], [-1, -1], [1, -1], [-1, 1], [1, 1]];
    for (let k = 0; k < offs.length; k++) {
      const ox = offs[k][0], oy = offs[k][1];
      pxPoly(g, pts.map((p) => [p[0] + ox, p[1] + oy]), rimCol);
    }
    pxPoly(g, pts, fill);
  }

  function starPts(cx, cy, rOut, rIn, n, rot) {
    const pts = [];
    for (let i = 0; i < n * 2; i++) {
      const r = i % 2 === 0 ? rOut : rIn;
      const a = (rot || -Math.PI / 2) + (i * Math.PI) / n;
      pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
    }
    return pts;
  }

  function pxStar(g, cx, cy, rOut, rIn, n, rot, fill, rim) {
    pxShape(g, starPts(cx, cy, rOut, rIn, n, rot), fill, rim);
  }

  function drawSparkleCross(g, cx, cy, arm, color, coreColor) {
    const x = Math.round(cx), y = Math.round(cy);
    const a = Math.round(arm), w = Math.max(2, Math.round(arm * 0.34));
    pxShape(g, [[x - a, y - w / 2], [x - w / 2, y - w / 2], [x - w / 2, y - a], [x + w / 2, y - a],
      [x + w / 2, y - w / 2], [x + a, y - w / 2], [x + a, y + w / 2], [x + w / 2, y + w / 2],
      [x + w / 2, y + a], [x - w / 2, y + a], [x - w / 2, y + w / 2], [x - a, y + w / 2]], color, COLORS.outline);
    if (coreColor) {
      g.fillStyle = coreColor;
      g.fillRect(x - 1, y - Math.round(a * 0.65), 2, Math.round(a * 1.3));
      g.fillRect(x - Math.round(a * 0.65), y - 1, Math.round(a * 1.3), 2);
    }
  }

  function drawBubblePixel(g, cx, cy, r, tint) {
    const x = Math.round(cx), y = Math.round(cy);
    pixelDisc(g, x, y, r + 2, COLORS.outline);
    pixelDisc(g, x, y, r, tint || '#b8e4d0');
    pixelDisc(g, x + 1, y + 1, Math.max(2, r - 3), '#eefaf2');
    g.fillStyle = COLORS.cream;
    g.fillRect(x - Math.round(r * 0.55), y - Math.round(r * 0.6), 3, 3);
    g.fillStyle = '#9a7ec4';
    g.fillRect(x + Math.round(r * 0.3), y + Math.round(r * 0.3), 2, 2);
  }

  // 像素引号符：两个方形字首 + 向下撇的弯尾，旋转在调用侧控制。
  function drawMiniQuoteGlyph(g, x, y, scale, fill) {
    const s = scale || 1;
    g.save();
    g.translate(Math.round(x), Math.round(y));
    g.scale(s, s);
    for (const ox of [-5, 3]) {
      pxShape(g, [[ox - 3, -5], [ox + 3, -5], [ox + 3, 1], [ox + 1, 4], [ox - 2, 4], [ox - 1, 1], [ox - 3, 1]], fill || COLORS.cream, COLORS.outline);
    }
    g.restore();
  }

  // 一片花瓣/羽毛形（局部坐标沿 +x 伸展），带硬边与中脉。
  function drawPetalBlade(g, x, y, len, wid, angle, fill, vein) {
    g.save();
    g.translate(Math.round(x), Math.round(y));
    g.rotate(angle);
    const L = Math.max(4, len), W = Math.max(2, wid);
    pxShape(g, [[0, 0], [L * 0.35, -W * 0.55], [L * 0.78, -W * 0.45], [L, 0], [L * 0.78, W * 0.45], [L * 0.35, W * 0.55]], fill, COLORS.outline);
    if (vein) {
      g.fillStyle = vein;
      g.fillRect(2, -1, Math.max(2, Math.round(L * 0.68)), 2);
    }
    g.restore();
  }

  // 逐帧姿态：位移+挤压+分段前倾/弓步+整身旋转。关键帧用 8 元组 [时间, dx, dy, sx, sy, shear, rot, stride]。
  // 普攻 11 个 stage 各自对应的 4 帧真实像素动作 [蓄力 W, 挥出 S, 接触定格 H, 收招 R]。
  const ATK_FRAME_SETS = [
    ['A0_W', 'A0_S', 'A0_H', 'A0_R'],
    ['A1_W', 'A1_S', 'A1_H', 'A1_R'],
    ['A2_W', 'A2_S', 'A2_H', 'A2_R'],
    ['A3_W', 'A3_S', 'A3_H', 'A3_R'],
    ['UP_W', 'UP_W', 'UP_H', 'A1_R'],
    ['SW_W', 'SW_W', 'SW_H', 'A1_R'],
    ['AIR0_W', 'AIR0_W', 'AIR0_H', 'FALL'],
    ['AIR1_W', 'AIR1_W', 'AIR1_H', 'FALL'],
    ['DIVE_W', 'DIVE_W', 'DIVE_H', 'LAND'],
    ['A0_W', 'A0_S', 'A0_H', 'A0_R'],
    ['UP_W', 'A1_S', 'UP_H', 'FALL'],
  ];

  // 从烘焙好的 56 帧姿态库里挑选真实动作帧：不旋转立绘、不用镜像伪造旋身，脚底始终贴地。
  function getFighterPose(i, now) {
    const action = Math.round(pv(i, P.ACTION));
    const t = pv(i, P.ACTION_T);
    const dur = Math.max(0.01, pv(i, P.ACTION_DUR));
    const stage = clamp(Math.round(pv(i, P.ATK_STAGE)), 0, 10);
    const vx = pv(i, P.VX);
    const vy = pv(i, P.VY);
    const hitstun = pv(i, P.HITSTUN);
    const guard = pv(i, P.GUARD) > 0.5;
    const grounded = pv(i, P.ON_GROUND) > 0.5;
    const ult = pv(i, P.SKILL_ULT) > 0.5;
    const fired = pv(i, P.ACTION_FIRED) > 0.5;
    const variant = Math.round(pv(i, P.SKILL_VARIANT));
    const gbFlash = pv(i, P.GBREAK_FLASH);
    const parryFlash = pv(i, P.PARRY_FLASH);
    const p = clamp(t / dur, 0, 1);
    const pose = { fi: FP('IDLE0'), dx: 0, dy: 0, sx: 1, sy: 1, rot: 0, shear: 0, stride: 0 };
    const pick = (name) => { pose.fi = FP(name); };

    if (wasm && typeof wasm.get_phase === 'function' && wasm.get_phase() === PHASE.ROUND_OVER && wasm.get_round_winner() === i) {
      pick('WIN');
      return pose;
    }
    if (gbFlash > 0.12) { pick('GBREAK'); return pose; }
    if (hitstun > 0.05) {
      // 受击两帧疼痛硬直切换（随剩余硬直倒数切换），浮空也保持后仰头、不翻滚立绘。
      pick(Math.floor(hitstun * 14) % 2 === 0 ? 'HURT0' : 'HURT1');
      return pose;
    }
    if (parryFlash > 0.05) { pick('PARRY'); return pose; }
    if (action === ACT.UKEMI) { pick(p < 0.5 ? 'UKEMI0' : 'UKEMI1'); return pose; }
    if (action === ACT.YOUBU) { pick('STEP'); return pose; }
    if (action === ACT.DASH) { pick(p < 0.42 ? 'DASH0' : 'DASH1'); return pose; }
    if (action === ACT.SKILL_DASH) { pick(p < 0.25 ? 'DASH0' : 'DASH1'); return pose; }
    if (action === ACT.ATTACK) {
      if (wasm && typeof wasm.get_j_spec === 'function' && wasm.get_player(i, 46) > 0.5) {
        const jType = state.matchPicks[i] != null ? state.matchPicks[i] : 0;
        const jPos = Math.round(wasm.get_player(i, 47));
        const js = getJSpec(jType, jPos);
        const jNames = J_POSE_SETS[js.pose] || J_POSE_SETS[0];
        let jIdx = 0;
        if (t < js.a0) jIdx = 0;
        else if (t < js.a0 + 0.03) jIdx = 1;
        else if (t <= js.a1 + 0.04) jIdx = 2;
        else jIdx = 3;
        pose.fi = FP(jNames[jIdx]);
        return pose;
      }
      const info = ATK_INFO[stage] || ATK_INFO[0];
      const names = ATK_FRAME_SETS[stage];
      let idx = 0;
      if (t < info.start) idx = 0;                        // 前摇蓄力帧
      else if (t < info.start + 0.032) idx = 1;           // 挥出过渡帧
      else if (t <= info.end + 0.04) idx = 2;             // 接触帧覆盖整个活跃窗（顿帧时定格在刀口）
      else idx = 3;                                       // 收招帧
      pose.fi = FP(names[idx]);
      return pose;
    }
    if (action === ACT.SKILL) {
      if (ult) {
        if (!fired) pick('ULT_W');
        else if (p < 0.8) pick('ULT_FIRE');
        else pick('ULT_REC');
      } else if (variant === 1) {
        pick(!fired ? 'CAST_W' : (p > 0.86 ? 'A1_R' : 'CAST_UP'));
      } else if (variant === 2) {
        pick(!fired ? 'CAST_W' : (p > 0.86 ? 'A1_R' : 'CAST_DOWN'));
      } else if (variant === 3) {
        pick(!fired ? 'DASH0' : (p > 0.82 ? 'A1_R' : 'DASH1'));
      } else {
        pick(!fired ? 'CAST_W' : (p > 0.86 ? 'A1_R' : 'CAST_FIRE'));
      }
      return pose;
    }
    if (guard) { pick('GUARD'); return pose; }
    if (!grounded) {
      pick(vy > 120 ? 'JUMP_UP' : vy >= -95 ? 'JUMP_APEX' : 'FALL');
      return pose;
    }
    if (Math.abs(vx) > 45) {
      // 6 帧跑步循环由水平位移驱动：脚速跟地速、后退时倒放步态，不溜冰。
      const dirSign = vx * (pv(i, P.FACING) >= 0 ? 1 : -1) >= 0 ? 1 : -1;
      const runPhase = Math.floor((dirSign * pv(i, P.X)) / 14);
      pose.fi = FP('RUN' + (((runPhase % 6) + 6) % 6));
      return pose;
    }
    pick(Math.floor(now / 380 + i * 2) % 2 === 0 ? 'IDLE0' : 'IDLE1');
    return pose;
  }

  // 十六型施法法阵/前摇符号（画在人物身后）与释放闪光。
  function drawCastAura(g, type, px, feetY, top, facing, action, actionT, actionDur, actionFired, isUlt, now, pose, variant) {
    const fx = TYPE_FX[type] || TYPE_FX[0];
    const cx = Math.round(px);
    const cy = Math.round(feetY - 46);
    const pgr = clamp(actionT / Math.max(0.01, actionDur), 0, 1);
    const fi = castFrameIndex(pgr);
    const charge = actionFired ? 1 : clamp(pgr / 0.42, 0, 1);
    const step = Math.floor(now / 80);
    const pdy = pose ? pose.dy : 0;
    const handX = Math.round(handScreen(type, px, feetY, facing, pose && pose.fi != null ? pose.fi : 0).wx);
    const handY = Math.round(handScreen(type, px, feetY, facing, pose && pose.fi != null ? pose.fi : 0).wy);
    const rect = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), w, h); };
    const orect = (x, y, w, h, c) => {
      rect(Math.round(x) - 2, Math.round(y) - 2, w + 4, h + 4, COLORS.outline);
      rect(x, y, w, h, c);
    };
    const orb = (x, y, r, c, hi) => {
      pixelDisc(g, Math.round(x), Math.round(y), r + 3, COLORS.outline);
      pixelDisc(g, Math.round(x), Math.round(y), r, c);
      pixelDisc(g, Math.round(x - Math.max(1, r * 0.3)), Math.round(y - Math.max(1, r * 0.3)), Math.max(1, Math.round(r * 0.36)), hi);
    };

    if (action === ACT.SKILL_DASH) {
      // ESTP 滑板铲击：贴地速度线随 4 帧突进滑动，板尾溅起尘块
      const back = px - facing * 20;
      const slide = Math.round((pgr * 64) % 18);
      for (let k = 0; k < 4; k++) {
        rect(back - facing * (30 + k * 18 + slide), feetY - 22 + k * 7, 26, 4, k % 2 ? fx.hi : fx.main);
        rect(back - facing * (42 + k * 20 + slide), feetY - 4, 18, 3, fx.trail);
      }
      rect(cx + facing * 26, feetY - 10, 18, 5, COLORS.outline);
      rect(cx + facing * 28, feetY - 9, 14, 3, fx.hi);
      for (let k = 0; k < 3; k++) rect(back - facing * (10 + k * 9 + (slide >> 1)), feetY - 12 - k * 5, 6, 6, k === 1 ? COLORS.cream : fx.hi);
      rect(back - facing * 28, feetY - 8, 7, 5, fx.trail);
      return;
    }
    if (action !== ACT.SKILL) return;

    // 收势两帧：5 散去环与余烬，6 归位只留脚下残阵与两点残光
    if (fi >= 5) {
      if (fi === 5) {
        pixelEllipseDots(g, cx, feetY - 2, 28, 7, fx.trail, 12, 2);
        pixelCircleDots(g, cx, cy, 56, fx.trail, 12, 2, 1, 3);
        for (let k = 0; k < 2; k++) {
          const ex = cx + (k ? 9 : -8) + facing * 6;
          const ey = top + 30 + k * 18;
          rect(ex - 2, ey - 2, 4, 4, k ? fx.hi : fx.glow);
          rect(ex - 1, ey - 5, 2, 3, fx.main);
        }
      } else {
        pixelEllipseDots(g, cx, feetY - 2, 22, 5, fx.trail, 8, 1);
        rect(cx + facing * 18 - 1, cy - 12, 3, 3, fx.glow);
        rect(cx - facing * 14 - 1, cy + 6, 2, 2, fx.trail);
      }
      return;
    }
    if (variant === 2) {
      // 第三技能专属施法记号：四角直角括号脉冲 + 四枚环绕菱点（硬边像素，与主技/二技区分）。
      const spread = Math.round(44 + charge * 22 + (fi === 2 ? 12 : fi === 3 ? 18 : 0));
      const L = 12;
      const col = fi === 2 || fi === 3 ? COLORS.brassHi : fx.hi;
      for (const [sxn, syn] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
        const bx = cx + sxn * spread, by = cy + syn * Math.round(spread * 0.78);
        rect(sxn < 0 ? bx : bx - L, syn < 0 ? by : by - 3, L, 3, col);
        rect(sxn < 0 ? bx : bx - 3, syn < 0 ? by : by - L, 3, L, col);
      }
      for (let k = 0; k < 4; k++) {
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
    }
    // 施法帧驱动：起手收束 → 聚能胀满 → 出手外扩 → 余势最盛 → 回收渐隐 → 归位。
    const auraGrow = fi === 0 ? 0.82 : fi === 1 ? 0.92 : fi === 2 ? 1.04 : fi === 3 ? 1.1 : 0.98;
    // 起手两帧：六枚像素光点向手心收束
    if (fi <= 1) {
      for (let k = 0; k < 6; k++) {
        const a = k * Math.PI / 3 + (fi ? 0.35 : 0);
        const rr = fi === 0 ? 58 : 38;
        const mx = cx + Math.round(Math.cos(a) * rr);
        const my = cy + Math.round(Math.sin(a) * rr * 0.72);
        const tx = fi === 0 ? cx + Math.round(Math.cos(a) * (rr - 14)) : handX;
        const ty = fi === 0 ? cy + Math.round(Math.sin(a) * (rr - 14) * 0.72) : handY;
        rect(mx - 2, my - 2, 4, 4, k % 2 ? fx.hi : fx.glow);
        rect((mx + tx) / 2 - 2, (my + ty) / 2 - 2, 5, 3, fx.main);
        rect(tx - 1, ty - 1, 3, 3, COLORS.cream);
      }
      pixelCircleDots(g, handX, handY, fi === 0 ? 18 : 25, fx.hi, 10 + fi * 4, 2, 1, 1);
    }
    // 通用：脚下法阵 + 环身力场（范围型随蓄力外扩，提示波及半径；随施法帧胀缩）
    const aoe = type === 4 || type === 5 || type === 9 || type === 13;
    const ellBase = 34 + Math.round((charge * 12 + (aoe ? charge * 14 : 0)) * auraGrow);
    pixelEllipseDots(g, cx, feetY - 2, ellBase + 2, 10, COLORS.outline, 24, 3);
    pixelEllipseDots(g, cx, feetY - 2, ellBase, 9, fx.hi, 22, 3);
    pixelEllipseDots(g, cx, feetY - 2, Math.round((24 + charge * 8) * auraGrow), 6, fx.main, 16, 2);
    const bodyR = Math.round((44 + charge * 5 + (isUlt ? 8 : 0) + (aoe ? charge * 24 : 0)) * auraGrow) + (fi === 2 ? 6 : fi === 3 ? 3 : 0);
    // 环身法阵：墨线外圈 + 高亮主环 + 本型主色内环，三层硬边，浅色底上也有足够对比。
    pixelCircleDots(g, cx, cy, bodyR + 3, COLORS.outline, 22 + (aoe ? 6 : 0), 3, 1, 1);
    pixelCircleDots(g, cx, cy, bodyR, fx.hi, 22 + (aoe ? 6 : 0), 3, 1, 1);
    pixelCircleDots(g, cx, cy, Math.max(12, bodyR - 5), fx.main, 16 + (aoe ? 6 : 0), 2, 1, 2);
    if (isUlt) { pixelCircleDots(g, cx, cy, 58, fx.hi, 20, 2, 1, 2); pixelCircleDots(g, cx, cy, 52, COLORS.cream, 14, 2, 1, 3); }
    if (fi === 2) pixelCircleDots(g, cx, cy, bodyR + 12, fx.hi, 18, 3, 1, 2);
    else if (fi === 3) pixelCircleDots(g, cx, cy, bodyR + 18, fx.main, 16, 2, 1, 3);
    // 四角聚能菱点：起手/出手段最亮，让施法法阵不只剩一圈虚线。
    if (fi >= 1 && fi <= 4) {
      const dSp = Math.round(bodyR * 0.86);
      for (let q = 0; q < 4; q++) {
        const a = q * Math.PI / 2 + Math.PI / 4;
        pixelDiamondMark(g, Math.round(cx + Math.cos(a) * dSp), Math.round(cy + Math.sin(a) * dSp * 0.86), fi === 2 || fi === 3 ? 5 : 3, q % 2 ? fx.hi : COLORS.cream, COLORS.outline);
      }
    }

    if (type === 0) {
      // INTJ：蓝图格线 + 双菱形棱镜
      for (let k = 0; k < 3; k++) {
        const off = Math.round(Math.sin(now / 260 + k) * 6);
        rect(handX - 26, handY - 10 + k * 10, 52, 1, fx.glow);
        rect(handX - 14 + k * 14, handY - 26 + off, 1, 52, fx.glow);
      }
      for (let k = 0; k < 12; k++) {
        if (k / 12 > charge) continue;
        const a = k * Math.PI / 6 + now / 420;
        const rr = 20 + Math.round(charge * 6);
        const dx = Math.round(Math.cos(a) * rr), dy = Math.round(Math.sin(a) * rr * 0.72);
        rect(handX + dx - 3, handY + dy - 3, 6, 6, COLORS.outline);
        rect(handX + dx - 1, handY + dy - 1, 3, 3, k % 2 ? fx.hi : fx.glow);
      }
      orect(handX - 7, handY - 7, 14, 14, fx.main);
      rect(handX - 3, handY - 3, 6, 6, fx.hi);
    } else if (type === 1) {
      // INTP：锥形烧瓶 + 上升试剂泡
      for (let k = 0; k < 4; k++) {
        const rise = (now * 0.05 + k * 17) % 60;
        const bx = handX - 16 + k * 11 + Math.round(Math.sin(now / 200 + k) * 3);
        const by = handY + 16 - rise;
        orect(bx - 3, by - 3, 6, 6, k % 2 ? fx.hi : fx.glow);
      }
      orect(handX - 4, handY - 4, 8, 12, fx.hi);
      for (let k = 0; k < 4; k++) orect(handX - 5 - k * 2, handY + 8 + k * 4, 10 + k * 4, 4, k === 3 ? fx.hi : fx.main);
      rect(handX - 2, handY, 4, 6, COLORS.cream);
    } else if (type === 2) {
      // ENTJ：背后令旗 + 金色号令射线
      const poleX = cx - facing * 38;
      orect(poleX, top + 18, 4, 76, COLORS.brass);
      const dir = -facing;
      const bx = dir > 0 ? poleX + 2 : poleX - 24;
      orect(bx, top + 22, 24, 16, fx.main);
      rect(bx + 3, top + 26, 18, 3, fx.hi);
      rect(bx + 3, top + 32, 12, 3, COLORS.cream);
      rect(poleX + (dir > 0 ? 22 : -2), top + 18, 4, 4, COLORS.brassHi);
      for (let k = 0; k < 3; k++) {
        if (k / 3 > charge) continue;
        const sx0 = handX + facing * (10 + k * 12);
        rect(sx0, handY - 18 + k * 14, 14, 3, k % 2 ? fx.hi : COLORS.cream);
      }
      rect(handX - 4, handY - 18, 4, 36, fx.hi);
    } else if (type === 3) {
      // ENTP：三个对话气泡绕头
      for (let k = 0; k < 3; k++) {
        const a = now / 520 + k * 2.1;
        const bx = Math.round(cx + Math.cos(a) * 42);
        const by = Math.round(cy - 12 + Math.sin(a) * 18);
        if (k / 3 > charge && !actionFired) continue;
        orect(bx - 9, by - 7, 18, 12, k === 1 ? fx.hi : fx.main);
        rect(bx - 5, by - 3, 3, 3, COLORS.outline);
        rect(bx, by - 3, 3, 3, COLORS.outline);
        rect(bx + 5, by - 3, 3, 3, COLORS.outline);
        rect(bx - 4, by + 6, 5, 3, fx.main);
      }
      orect(handX - 5, handY - 8, 10, 14, fx.hi);
    } else if (type === 4) {
      // INFJ：提灯 + 暖色光晕
      pixelCircleDots(g, cx, cy - 4, 50, fx.hi, 16, 2, 1, 2);
      const lx = handX, ly = handY - 10 + Math.round(Math.sin(now / 180) * 3);
      for (let k = 0; k < 4; k++) {
        const a = now / 300 + k * Math.PI / 2;
        rect(lx + Math.cos(a) * 20 - 2, ly + Math.sin(a) * 20 - 2, 4, 4, k % 2 ? fx.hi : COLORS.cream);
      }
      orect(lx - 2, ly - 18, 4, 6, COLORS.brass);
      orect(lx - 7, ly - 12, 14, 4, COLORS.brass);
      orect(lx - 7, ly - 8, 14, 16, fx.hi);
      rect(lx - 3, ly - 4, 6, 8, COLORS.cream);
      orect(lx - 7, ly + 8, 14, 4, COLORS.brass);
    } else if (type === 5) {
      // INFP：六只五色小灵蝶绕身守护
      const colsB = [['#eea6c2', '#c87a9e'], ['#5aa6d8', '#3878b0'], ['#f2c14e', '#c98e24'], ['#a886d8', '#7452a8'], ['#7cc8a8', '#4a9678'], ['#eea6c2', '#c87a9e']];
      for (let k = 0; k < 6; k++) {
        if (k / 6 > charge && !actionFired) continue;
        const a = now / 460 + k * Math.PI / 3;
        const bx = Math.round(cx + Math.cos(a) * (48 + charge * 4));
        const by = Math.round(cy + Math.sin(a) * 26);
        drawPlacedSideButterfly(g, bx, by, 8, colsB[k][0], colsB[k][1], now * 0.03 + k, Math.sin(a) * 0.18);
      }
      orb(handX, handY, 6 + Math.round(charge * 3), fx.main, fx.hi);
    } else if (type === 6) {
      // ENFJ：绶带弧 + 四角星芒
      for (let k = 0; k < 6; k++) {
        if (k / 6 > charge && !actionFired) continue;
        const bx = cx - 42 + k * 17;
        const by = top + 26 + Math.round(Math.sin(now / 220 + k * 0.9) * 5);
        orect(bx, by, 10, 5, k % 2 ? fx.hi : fx.main);
      }
      for (let k = 0; k < 4; k++) {
        const a = now / 420 + k * Math.PI / 2;
        const bx = Math.round(cx + Math.cos(a) * 44), by = Math.round(cy + Math.sin(a) * 24);
        rect(bx - 5, by - 1, 10, 3, k % 2 ? fx.hi : COLORS.cream);
        rect(bx - 1, by - 5, 3, 10, k % 2 ? fx.hi : COLORS.cream);
      }
    } else if (type === 7) {
      // ENFP：四叶风车
      for (let k = 0; k < 4; k++) {
        if (k / 4 > charge && !actionFired) continue;
        const a = now / 170 + k * Math.PI / 2;
        rect(handX + Math.cos(a) * 13 - 4, handY + Math.sin(a) * 13 - 4, 9, 7, k % 2 ? fx.hi : fx.main);
        rect(handX + Math.cos(a) * 7 - 2, handY + Math.sin(a) * 7 - 2, 5, 5, COLORS.outline);
      }
      orb(handX, handY, 5, fx.main, COLORS.cream);
      for (let k = 0; k < 8; k++) {
        const a = now / 320 + k * Math.PI / 4;
        rect(cx + Math.cos(a) * 46 - 2, cy + Math.sin(a) * 26 - 2, 4, 4, fx.hi);
      }
    } else if (type === 8) {
      // ISTJ：三行核对清单
      for (let k = 0; k < 3; k++) {
        if (k / 3 > charge && !actionFired) continue;
        const side = Math.round(Math.sin(now / 260 + k * 1.3) * 8);
        const bx = cx + facing * (42 + k * 4) + side - 14;
        const by = top + 28 + k * 18;
        orect(bx, by, 30, 11, k === 1 ? fx.main : fx.glow);
        rect(bx + 3, by + 3, 5, 5, COLORS.outline);
        rect(bx + 11, by + 4, 14, 3, COLORS.outline);
        rect(bx + 3, by + 3, 3, 3, fx.hi);
      }
      rect(handX - 2, handY - 14, 4, 28, fx.hi);
    } else if (type === 9) {
      // ISFJ：药箱十字 + 小型加号
      for (let k = 0; k < 4; k++) {
        const a = now / 480 + k * Math.PI / 2;
        const bx = Math.round(cx + Math.cos(a) * 42), by = Math.round(cy + Math.sin(a) * 24);
        rect(bx - 4, by - 1, 8, 3, fx.hi);
        rect(bx - 1, by - 4, 3, 8, fx.hi);
      }
      const s = Math.round(Math.sin(now / 180) * 2);
      orect(handX - 5, handY - 15 + s, 10, 30, fx.hi);
      orect(handX - 15, handY - 5 + s, 30, 10, fx.hi);
      rect(handX - 2, handY - 10 + s, 4, 20, fx.main);
      rect(handX - 10, handY - 2 + s, 20, 4, fx.main);
    } else if (type === 10) {
      // ESTJ：双铁拳与爆发线
      for (let k = 0; k < 3; k++) {
        rect(handX + facing * (22 + k * 8), handY - 16 + k * 12, 18, 4, k === 1 ? fx.hi : fx.main);
        rect(cx - facing * (42 + k * 6), top + 40 + k * 14, 16, 4, fx.trail);
      }
      orect(handX - 8, handY - 10, 22, 18, fx.main);
      orect(handX + 2, handY - 20, 22, 18, fx.main);
      for (let k = 0; k < 3; k++) rect(handX + 5 + k * 6, handY - 18, 4, 5, fx.hi);
      rect(handX - 4, handY - 6, 12, 4, fx.hi);
    } else if (type === 11) {
      // ESFJ：漂浮礼盒 + 彩纸
      for (let k = 0; k < 6; k++) {
        if (k / 6 > charge && !actionFired) continue;
        const a = now / 430 + k * Math.PI / 3;
        rect(cx + Math.cos(a) * 46 - 3, cy + Math.sin(a) * 30 - 3, 6, 6, k % 2 ? fx.hi : fx.glow);
      }
      const gx0 = handX - 11, gy0 = handY - 10 + Math.round(Math.sin(now / 200) * 2);
      orect(gx0, gy0, 22, 20, fx.main);
      rect(gx0 + 9, gy0, 4, 20, fx.hi);
      rect(gx0, gy0 + 8, 22, 4, fx.hi);
      orect(gx0 + 4, gy0 - 7, 6, 7, fx.hi);
      orect(gx0 + 12, gy0 - 7, 6, 7, fx.glow);
    } else if (type === 12) {
      // ISTP：环绕扳手 + 冷钢火花
      const a = now / 360;
      const bx = Math.round(cx + Math.cos(a) * 46), by = Math.round(cy + Math.sin(a) * 26);
      const dir = Math.cos(a) >= 0 ? 1 : -1;
      orect(bx - 12, by - 3, 24, 6, fx.hi);
      orect(bx - 12 - dir * 5, by - 8, 10, 16, fx.hi);
      rect(bx - 12 - dir * 7, by - 3, 6, 6, COLORS.outline);
      for (let k = 0; k < 3; k++) {
        const b = now / 240 + k * 2.1;
        rect(handX + Math.cos(b) * 16 - 2, handY + Math.sin(b) * 16 - 2, 4, 4, k === 0 ? COLORS.cream : fx.hi);
      }
      orb(handX, handY, 5, fx.main, fx.hi);
    } else if (type === 13) {
      // ISFP：三色笔触绕身
      const cols = ['#c44a36', '#e4c670', '#5c8a6a'];
      for (let k = 0; k < 6; k++) {
        if (k / 6 > charge && !actionFired) continue;
        const a = now / 400 + k * Math.PI / 3;
        const bx = Math.round(cx + Math.cos(a) * 48), by = Math.round(cy + Math.sin(a) * 28);
        const c = cols[k % 3];
        rect(bx - 8, by - 3, 14, 6, COLORS.outline);
        rect(bx - 6, by - 2, 12, 4, c);
        rect(bx + 4, by - 1, 4, 2, COLORS.cream);
      }
      for (let k = 0; k < 3; k++) rect(handX - 6 + k * 6, handY - 4 - k * 4 + Math.round(Math.sin(now / 150 + k) * 3), 5, 9, cols[k]);
    } else if (type === 14) {
      // ESTP：脚下滑板与冲势线
      for (let k = 0; k < 3; k++) rect(cx - facing * (42 + k * 14), top + 40 + k * 14, 22, 4, k % 2 ? fx.hi : fx.main);
      orect(cx - 24, feetY - 9, 48, 6, fx.main);
      rect(cx - 18, feetY - 3, 8, 4, fx.hi);
      rect(cx + 10, feetY - 3, 8, 4, fx.hi);
      for (let k = 0; k < 3; k++) rect(cx - facing * (16 + k * 8), feetY - 22 - k * 8, 5, 5, k === 1 ? COLORS.cream : fx.hi);
    } else {
      // ESFP：音符与舞台灯
      for (let k = 0; k < 3; k++) {
        if (k / 3 > charge && !actionFired) continue;
        const a = now / 380 + k * 2.1;
        const bx = Math.round(cx + Math.cos(a) * 44), by = Math.round(cy - 4 + Math.sin(a) * 24);
        orect(bx - 6, by - 2, 8, 7, k === 1 ? fx.hi : fx.main);
        rect(bx + 1, by - 14, 3, 14, COLORS.outline);
        rect(bx + 2, by - 13, 2, 12, k === 1 ? fx.hi : fx.main);
        rect(bx + 4, by - 13, 6, 3, fx.hi);
      }
      for (let k = 0; k < 8; k++) {
        const a = k * Math.PI / 4 + now / 500;
        rect(cx + Math.cos(a) * 50 - 2, cy + Math.sin(a) * 30 - 2, 4, 4, k % 2 ? fx.hi : COLORS.cream);
      }
      orb(handX, handY, 5, fx.main, fx.hi);
    }

    // 出手帧（2–3）：手前双层冲击环 + 放射碎光 + 前向速度线；回收帧（4）：渐隐环与上升余烬。
    if (fi === 2 || fi === 3) {
      const burstR = fi === 2 ? 30 : 44;
      pixelCircleDots(g, handX, handY, burstR, fx.hi, 16, 2, 1, 1);
      if (fi === 2) pixelCircleDots(g, handX, handY, 18, COLORS.cream, 12, 2, 1, 2);
      for (let k = 0; k < 4; k++) {
        const a = -0.65 + k * 0.43;
        const x0 = handX + facing * Math.cos(a) * (burstR + 4);
        const y0 = handY + Math.sin(a) * (burstR + 4);
        rect(x0 - 2, y0 - 2, 5, 5, k % 2 ? fx.hi : COLORS.cream);
        const x1 = handX + facing * Math.cos(a) * (burstR + 14 + fi * 4);
        const y1 = handY + Math.sin(a) * (burstR + 14 + fi * 4);
        rect((x0 + x1) / 2 - 2, (y0 + y1) / 2 - 2, 5, 4, fx.main);
      }
      for (let k = 0; k < 3; k++) {
        rect(handX + facing * (34 + k * 8 + fi * 6), handY - 14 + k * 13, 20 + fi * 4, 3, k === 1 ? fx.hi : fx.trail);
      }
      // 出手星芒：八向像素射线 + 十字星核，奥义再加双层外环，弹道/技能起手一眼能辨。
      const sr = fi === 2 ? 1 : 1.22;
      for (let k = 0; k < 8; k++) {
        const a = k * Math.PI / 4;
        const r1 = (k % 2 ? 42 : 56) * sr;
        const steps = k % 2 ? 4 : 5;
        for (let q = 0; q < steps; q++) {
          const rr = 16 + (r1 - 16) * (q / (steps - 1));
          const sz = Math.max(3, 8 - q * 1.4);
          rect(handX + facing * Math.cos(a) * rr - sz / 2, handY + Math.sin(a) * rr - sz / 2, Math.round(sz), Math.round(sz), q === 0 ? COLORS.cream : (k % 2 ? fx.hi : fx.main));
        }
      }
      rect(handX - 14, handY - 5, 28, 10, COLORS.outline);
      rect(handX - 5, handY - 14, 10, 28, COLORS.outline);
      rect(handX - 12, handY - 3, 24, 6, COLORS.cream);
      rect(handX - 3, handY - 12, 6, 24, COLORS.cream);
      rect(handX - 3, handY - 3, 6, 6, fx.hi);
      if (isUlt) {
        pixelCircleDots(g, handX, handY, burstR + 22, COLORS.cream, 22, 3, 1, 2);
        pixelCircleDots(g, handX, handY, burstR + 34, fx.main, 18, 2, 1, 3);
      }
    } else if (fi === 4) {
      pixelCircleDots(g, cx, cy, 56, fx.trail, 12, 2, 1, 3);
      for (let k = 0; k < 4; k++) {
        const ex = cx + (k - 1.5) * 17 + facing * 8;
        const ey = top + 26 + k * 13;
        rect(ex - 2, ey - 2, 4, 4, k % 2 ? fx.hi : fx.glow);
        rect(ex - 1, ey - 5, 2, 3, fx.main);
      }
    }
  }

  // ---------- 攻击/施法特效叠加层：在双方角色绘制完后执行，保证刀光与元素不被受击白闪剪影遮住 ----------
  function drawAttackOverlay(g, i, now) {
    const action = Math.round(pv(i, P.ACTION));
    if (action !== ACT.SKILL && action !== ACT.ATTACK) return;
    const type = state.matchPicks[i];
    const gm2 = GROUPS[groupOfPlayer(i)];
    const fx2 = TYPE_FX[type] || TYPE_FX[0];
    const s2 = playerScreen(i);
    const facing2 = pv(i, P.FACING) >= 0 ? 1 : -1;
    const actionT2 = pv(i, P.ACTION_T);
    const actionDur2 = pv(i, P.ACTION_DUR);
    const actionFired2 = pv(i, P.ACTION_FIRED) > 0.5;
    const awakened2 = pv(i, P.AWAKENED) > 0.5;
    const atkStage2 = Math.round(pv(i, P.ATK_STAGE));
    const swingFlash2 = pv(i, P.SWING_FLASH);
    const hitFlash2 = pv(i, P.HIT_FLASH);
    const pose2 = getFighterPose(i, now);
    const jitter2 = (hitFlash2 > 0.05 && !state.reducedMotion) ? ((Math.floor(now / 24) % 2) ? 3 : -3) : 0;
    const px2 = Math.round(s2.x) + jitter2 + pose2.dx;
    const feetY2 = Math.round(s2.feetY);
    const handPt2 = handScreen(type, px2, feetY2, facing2, pose2.fi || 0);
    if (action === ACT.SKILL) {
      drawThemedSkillCast(g, type, Math.round(pv(i, P.SKILL_VARIANT)), pv(i, P.SKILL_AIR) > 0.5, pv(i, P.SKILL_ULT) > 0.5, px2, feetY2, facing2, actionT2, actionFired2, handPt2, fx2, now);
    } else if (wasm && typeof wasm.get_j_spec === 'function' && wasm.get_player(i, 46) > 0.5) {
      // 地面新 J 链走 16 型差异化近身/施法绘制（纯远程段绝不画刀光）
      drawJNormalAttackVfx(g, i, type, px2, feetY2, facing2, actionT2, awakened2, handPt2, now);
    } else {
      // 方向技/空中/冲斩沿用精简刀光
      drawSlash(g, px2, feetY2, facing2, atkStage2, swingFlash2, gm2, type, actionT2, { awaken: awakened2, wrist: handPt2 });
    }
  }

  function drawPlayer(g, i, now) {
    const type = state.matchPicks[i];
    const group = groupOfPlayer(i);
    const gm = GROUPS[group];
    const fx = TYPE_FX[type] || TYPE_FX[0];
    const s = playerScreen(i);
    const y = pv(i, P.Y);
    const vxNow = pv(i, P.VX);
    const facing = pv(i, P.FACING) >= 0 ? 1 : -1;
    const action = Math.round(pv(i, P.ACTION));
    const actionT = pv(i, P.ACTION_T);
    const actionDur = pv(i, P.ACTION_DUR);
    const atkStage = Math.round(pv(i, P.ATK_STAGE));
    const hitFlash = pv(i, P.HIT_FLASH);
    const guard = pv(i, P.GUARD) > 0.5;
    const guardFlash = pv(i, P.GUARD_FLASH);
    const parryFlash = pv(i, P.PARRY_FLASH);
    const guardAge = pv(i, P.GUARD_AGE);
    const shield = pv(i, P.SHIELD);
    const anchor = pv(i, P.ANCHOR);
    const invuln = pv(i, P.INVULN);
    const hitstun = pv(i, P.HITSTUN);
    const actionFired = pv(i, P.ACTION_FIRED) > 0.5;
    const skillUlt = pv(i, P.SKILL_ULT) > 0.5;
    const swingFlash = pv(i, P.SWING_FLASH);
    const ultFlash = pv(i, P.ULT_FLASH);
    const awakened = pv(i, P.AWAKENED) > 0.5;
    const awakenFlash = pv(i, P.AWAKEN_FLASH);
    const energy = pv(i, P.ENERGY);
    const energyReady = energy >= 99.999;
    const grounded = pv(i, P.ON_GROUND) > 0.5;

    const flipBase = flipForFacing(type, facing > 0);
    const pose = getFighterPose(i, now);
    const bob = 0;
    const jitter = (hitFlash > 0.05 && !state.reducedMotion) ? ((Math.floor(now / 24) % 2) ? 3 : -3) : 0;
    const jitterY = (hitFlash > 0.05 && !state.reducedMotion) ? ((Math.floor(now / 36) % 2) ? 1 : 0) : 0;
    const sx = Math.round(s.x) + jitter;
    const feetY = Math.round(s.feetY);
    const top = Math.round(feetY + SPRITE_TOP) + bob;
    const px = sx + pose.dx;
    const ptop = top + pose.dy + jitterY;
    const pgr = clamp(actionT / Math.max(0.01, actionDur), 0, 1);
    // 残影统一用分段骨骼绘制：姿势、前倾、旋转都与本体一致，不再是一张没动作的静态剪影。
    const ghostRig = (offsetX, color, extra, extraY) => drawFighterRig(
      g, type, px - facing * offsetX, feetY + (extraY || 0), facing,
      Object.assign({}, pose, extra || {}), { color, alpha: extra && extra.alpha != null ? extra.alpha : 0.5 },
    );
    const bodyPose = Object.assign({}, pose, { dy: jitterY });
    const handPt = handScreen(type, px, feetY, facing, pose.fi || 0);

    // 锚定光环（身后）
    if (anchor > 0) {
      const ax = Math.round(s.x);
      pixelEllipseDots(g, ax, feetY - 2, 44, 10, COLORS.brass, 22, 2);
      pixelEllipseDots(g, ax, feetY - 2, 36, 7, gm.color, 16, 1);
      g.fillStyle = COLORS.outline;
      g.fillRect(ax - 40, top + 46, 8, 50); g.fillRect(ax + 32, top + 46, 10, 50);
      g.fillStyle = COLORS.brass;
      g.fillRect(ax - 38, top + 48, 4, 44); g.fillRect(ax + 34, top + 48, 4, 44);
    }

    // 人格觉醒：硬边光色光环 + 四角光框 + 上升像素块，不靠柔光/渐变。
    if (awakened) {
      const pulse = Math.floor(now / 190) % 2;
      const cx = Math.round(px), cy = feetY - 48;
      const sxg = Math.round(s.x);
      // 脚下硬边光环（黑描边 + 本型高光 + 主色三层）
      pixelEllipseDots(g, sxg, feetY - 2, 52 + pulse * 4, 12, COLORS.outline, 28, 4, 1, 0);
      pixelEllipseDots(g, sxg, feetY - 2, 47 + pulse * 4, 10, fx.hi, 24, 3, 1, 0);
      pixelEllipseDots(g, sxg, feetY - 2, 39 + pulse * 3, 7, fx.main, 18, 2, 1, 1);
      // 角色外圈四角光框（像素 L 形角标，随呼吸外扩）
      const hw = 34 + pulse * 3, hh = 46 + pulse * 3, arm = 14, th = 4;
      for (const [dxs, dys] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
        const bx = cx + dxs * hw, by = cy + dys * hh;
        g.fillStyle = COLORS.outline;
        g.fillRect(dxs < 0 ? bx - arm : bx, dys < 0 ? by - 2 : by - 2, arm, th + 4);
        g.fillRect(dxs < 0 ? bx - 2 : bx - 2, dys < 0 ? by - arm : by, th + 4, arm);
        g.fillStyle = dxs === dys ? fx.hi : COLORS.cream;
        g.fillRect(dxs < 0 ? bx - arm + 1 : bx + 1, dys < 0 ? by : by, arm - 2, th);
        g.fillRect(dxs < 0 ? bx : bx, dys < 0 ? by - arm + 1 : by + 1, th, arm - 2);
      }
      for (let k = 0; k < 6; k++) {
        const rise = ((now * 0.05 + k * 27) % 96);
        const bx = Math.round(cx + Math.sin(k * 2.1 + now * 0.004) * 36);
        const by = Math.round(cy + 34 - rise);
        g.fillStyle = COLORS.outline; g.fillRect(bx - 3, by - 3, 8, 8);
        g.fillStyle = k % 2 ? fx.hi : fx.main; g.fillRect(bx - 1, by - 1, 4, 4);
      }
      if (awakenFlash > 0.02) {
        pixelCircleDots(g, cx, cy, 56 + Math.round((1 - awakenFlash) * 34), COLORS.outline, 26, 4, 1, 1);
        pixelCircleDots(g, cx, cy, 52 + Math.round((1 - awakenFlash) * 34), fx.hi, 22, 2, 1, 1);
      }
    }

    // 闪避 / 技能突进：角色剪影残影 + 速度线
    if (action === ACT.DASH || action === ACT.SKILL_DASH) {
      const ultDash = action === ACT.SKILL_DASH && skillUlt;
      const ghostCol = ultDash ? fx.hi : fx.glow;
      const spinBack = action === ACT.SKILL_DASH ? 0.22 : 0.18;
      ghostRig(44, fx.main, { dy: pose.dy - 2, rot: pose.rot - spinBack, shear: pose.shear * 0.6 }, 2);
      ghostRig(24, ghostCol, { dy: pose.dy, rot: pose.rot - spinBack * 0.5, shear: pose.shear * 0.8 });
      if (ultDash) ghostRig(64, fx.main, { dy: pose.dy - 3, rot: pose.rot - spinBack * 1.4, shear: pose.shear * 0.5 }, 3);
      for (let k = 0; k < 4; k++) {
        g.fillStyle = k === 0 ? COLORS.cream : (k % 2 ? fx.hi : fx.main);
        g.fillRect(px - facing * (50 + k * 22) - (facing < 0 ? 24 : 0), ptop + 26 + k * 15, 28, 4);
      }
    }

    // 近战残影：把上一拍的身体姿态按旋转/前倾差拖出来，回旋斩能看到一整串转身残像。
    if (action === ACT.ATTACK) {
      if (atkStage === 2 || atkStage === 7) {
        ghostRig(30, fx.main, { rot: pose.rot - 0.55, shear: pose.shear * 0.5, dx: 0, dy: pose.dy - 2 }, 2);
        ghostRig(15, fx.glow, { rot: pose.rot - 0.26, shear: pose.shear * 0.75, dx: 0 });
      } else if (atkStage === 3) {
        ghostRig(42, fx.main, { shear: pose.shear * 0.45, dx: 0, dy: pose.dy - 2 }, 2);
        ghostRig(24, fx.glow, { shear: pose.shear * 0.72, dx: 0, dy: pose.dy - 1 }, 1);
      } else if (atkStage === 4) {
        ghostRig(20, fx.main, { dy: pose.dy + 12, rot: pose.rot - 0.12, dx: 0 }, 12);
        ghostRig(10, fx.glow, { dy: pose.dy + 6, rot: pose.rot - 0.06, dx: 0 }, 6);
      } else if (atkStage === 8) {
        ghostRig(18, fx.main, { dy: pose.dy + 10, rot: pose.rot - 0.14, dx: 0 }, 10);
        ghostRig(8, fx.glow, { dy: pose.dy + 5, rot: pose.rot - 0.07, dx: 0 }, 5);
      } else if (atkStage === 9) {
        ghostRig(54, fx.main, { shear: pose.shear * 0.5, rot: pose.rot * 0.5, dx: 0, dy: pose.dy }, 2);
        ghostRig(32, fx.glow, { shear: pose.shear * 0.7, rot: pose.rot * 0.7, dx: 0, dy: pose.dy }, 1);
        ghostRig(16, fx.hi, { shear: pose.shear * 0.85, dx: 0, dy: pose.dy }, 0);
      } else if (atkStage === 10) {
        ghostRig(8, fx.main, { rot: pose.rot + 0.52, shear: pose.shear * 0.5, dx: 0, dy: pose.dy + 6 }, -6);
        ghostRig(4, fx.glow, { rot: pose.rot + 0.26, shear: pose.shear * 0.7, dx: 0, dy: pose.dy + 3 }, -3);
      } else if (swingFlash > 0.02) {
        ghostRig(12 + Math.round(pgr * 16), fx.glow, { shear: pose.shear * 0.62, rot: pose.rot * 0.7, dx: 0 });
      }
      // 冲斩突进瞬间拖出五条极细水平速度线，强化穿刺速度感而不加宽角色本体。
      if (atkStage === 9 && pgr < 0.7) {
        const sl = Math.round((1 - pgr / 0.7) * 96);
        for (let k = 0; k < 5; k++) {
          g.fillStyle = k % 2 ? fx.hi : fx.main;
          g.fillRect(px - facing * (30 + sl) - (facing < 0 ? sl : 0), feetY - 22 - k * 15, sl, 2);
        }
      }
    }
    // 高速奔跑拖影：移速越快身后越明显，但不改朝向。
    if (action === ACT.FREE && hitstun <= 0.05 && grounded && Math.abs(vxNow) > 210 && !state.reducedMotion) {
      ghostRig(10, fx.main, { stride: -pose.stride * 0.6 }, 1);
      if (Math.abs(vxNow) > 330) ghostRig(21, fx.trail, { stride: -pose.stride * 0.4 }, 2);
    }

    // 施法残影：起手帧背后留一道聚能影，出手帧甩出两道同向剪影，回收帧拖一道余影（绝不反向镜像）
    const castFi = action === ACT.SKILL ? castFrameIndex(pgr) : -1;
    if (castFi === 2 || castFi === 3) {
      ghostRig(castFi === 2 ? 34 : 24, fx.main, { shear: pose.shear * 0.75, rot: pose.rot - 0.06, dx: 0 }, 2);
      ghostRig(castFi === 2 ? 17 : 12, fx.glow, { shear: pose.shear * 0.5, rot: pose.rot - 0.03, dx: 0 });
    } else if (castFi === 4) {
      ghostRig(14, fx.trail, { shear: -8, rot: -0.06, dx: 0 }, 1);
    } else if (castFi === 1) {
      ghostRig(10, fx.main, { shear: -14, rot: -0.1, dx: 0 }, 1);
    }

    // 护盾圈
    if (shield > 0) {
      const cx = Math.round(px), cy = feetY - 46;
      const rad = shield > 2.5 ? 48 : 44;
      pixelCircleDots(g, cx, cy, rad + 3, COLORS.outline, 30, 4, 1, 0);
      pixelCircleDots(g, cx, cy, rad, COLORS.cream, 30, 2, 1, 0);
      pixelCircleDots(g, cx, cy, rad - 4, gm.color, 24, 2, 1, 1);
      if (shield > 2.5) {
        pixelCircleDots(g, cx, cy, rad + 6, COLORS.brassHi, 22, 2, 1, 1);
        pixelCircleDots(g, cx, cy, rad + 10, fx.hi, 14, 2, 1, 2);
      }
      g.fillStyle = COLORS.brassHi;
      const step = Math.floor(now / 120) % 4;
      g.fillRect(cx - 40 + step * 24, cy - rad - 6, 6, 6);
      g.fillRect(cx + 34 - step * 24, cy + rad, 6, 6);
    }

    // 受身回旋特效（颜色跟随角色）
    if (action === ACT.UKEMI) {
      const cx = Math.round(px), cy = feetY - 44;
      const spin = Math.floor(now / 60) % 2;
      ghostRig(18, fx.glow, { rot: pose.rot - (vxNow * facing >= 0 ? 0.9 : -0.9), shear: 0, dx: 0 }, 4);
      pixelCircleDots(g, cx, cy, 36, COLORS.outline, 20, 4, 1, spin);
      pixelCircleDots(g, cx, cy, 33, COLORS.cream, 20, 2, 1, spin);
      pixelCircleDots(g, cx, cy, 24, fx.main, 12, 2, 1, 1 - spin);
      for (let k = 0; k < 3; k++) {
        const ax = cx - 16 + k * 16;
        g.fillStyle = COLORS.outline;
        g.fillRect(ax - 2, ptop + 14 + k * 4, 6, 6);
        g.fillStyle = fx.hi;
        g.fillRect(ax, ptop + 16 + k * 4, 2, 2);
      }
    }

    // 十六型施法法阵（身后，随七帧动作胀缩与收束/爆发）
    drawCastAura(g, type, px, feetY, ptop, facing, action, actionT, actionDur, actionFired, skillUlt, now, pose, Math.round(pv(i, P.SKILL_VARIANT)));

    // 觉醒形态：本体后方先叠一圈黑描边 + 本型高光色硬边剪影轮廓。
    if (awakened) {
      const sil = { color: COLORS.outline, alpha: 1 };
      drawFighterRig(g, type, px - 3, feetY, facing, bodyPose, sil);
      drawFighterRig(g, type, px + 3, feetY, facing, bodyPose, sil);
      drawFighterRig(g, type, px, feetY - 3, facing, bodyPose, sil);
      drawFighterRig(g, type, px, feetY + 3, facing, bodyPose, sil);
      const silHi = { color: fx.hi, alpha: 1 };
      drawFighterRig(g, type, px - 2, feetY, facing, bodyPose, silHi);
      drawFighterRig(g, type, px + 2, feetY, facing, bodyPose, silHi);
      drawFighterRig(g, type, px, feetY - 2, facing, bodyPose, silHi);
      drawFighterRig(g, type, px, feetY + 2, facing, bodyPose, silHi);
    }
    // 小人本体：分段骨骼绘制，上步/下蹲/转身/翻滚全部真实发生在角色身上。
    drawFighterRig(g, type, px, feetY, facing, bodyPose, {});
    // 觉醒换色：用专属高亮色剪影叠一层，角色整体泛出本型光色。
    if (awakened) {
      g.save();
      g.globalAlpha = 0.36 + (Math.floor(now / 190) % 2) * 0.08;
      drawFighterRig(g, type, px, feetY, facing, bodyPose, { color: fx.hi });
      g.restore();
    }
    // 受击白闪：命中瞬间用奶油白剪影压在原图上 4~5 帧，像街机/死神VS火影的受击高光帧。
    if (hitFlash > 0.10 && !state.reducedMotion) {
      // 保轮廓提亮白闪：先铺一层外圈奶油白硬边轮廓光，再以低透明度提亮本体，保留深描边与主色块，不再整只刷白。
      for (const [ox, oy] of [[-3, 0], [3, 0], [0, -3], [0, 3], [-2, -2], [2, -2], [-2, 2], [2, 2]]) {
        drawFighterRig(g, type, px + ox, feetY + oy, facing, bodyPose, { color: COLORS.cream });
      }
      g.save();
      g.globalAlpha = 0.38;
      drawFighterRig(g, type, px, feetY, facing, bodyPose, { color: COLORS.cream });
      g.restore();
    }

    // 技能前摇余波与普攻刀光改在 drawAttackOverlay（双方角色之后）统一绘制：
    // 刀光、施法法阵与刃尖元素压在受击白闪剪影之上，不再被目标身体截断而显得发淡。
    // 幽步：青白低身残影 + 两条锋利滑流风刃（STEP_FLASH 0.30s 起跳衰减，纯状态驱动可逐帧定格截图）。
    const stepFl = pv(i, P.STEP_FLASH);
    if (action === ACT.YOUBU || stepFl > 0.02) {
      const k = clamp(stepFl / 0.30, 0, 1);
      drawFighterRig(g, type, px - facing * 32, feetY, facing, Object.assign({}, bodyPose, { fi: FP('STEP'), dy: 0 }), { color: '#7fd9e8', alpha: 0.45 * k + 0.18 });
      drawFighterRig(g, type, px - facing * 17, feetY, facing, Object.assign({}, bodyPose, { fi: FP('STEP'), dy: 0 }), { color: COLORS.cream, alpha: 0.40 * k + 0.14 });
      const fxCyan = { main: '#57bcc4', trail: '#7fd9e8', hi: COLORS.cream };
      slashLineRibbon(g, px - facing * 36, feetY - 36, px + facing * 38, feetY - 32, 3, 1, fxCyan, false, COLORS.cream);
      slashLineRibbon(g, px - facing * 24, feetY - 22, px + facing * 28, feetY - 20, 2, 1, fxCyan, false, COLORS.cream);
    }
    // 灵压爆发：金色 + 奶白 + 赤铜三层放射硬边光刺冲击环（LINGBI_FLASH 0.48s 衰减，确定性展开）。
    const lbFl = pv(i, P.LINGBI_FLASH);
    if (lbFl > 0.01) {
      const k = clamp(1 - lbFl / 0.48, 0, 1);
      g.save();
      g.globalAlpha = clamp(1 - k * 0.78, 0, 1);
      pixelCircleDots(g, Math.round(px), Math.round(feetY - 48), 34 + k * 136, COLORS.outline, 28, 5, 1, 0);
      pixelCircleDots(g, Math.round(px), Math.round(feetY - 48), 34 + k * 136, k < 0.45 ? COLORS.cream : '#e8a838', 28, 3, 1, 0);
      drawBurstRays(g, px, feetY - 48, 40 + k * 138, k < 0.4 ? COLORS.cream : '#e8a838', k < 0.45 ? 6 : 4, 16, 28 - k * 8);
      drawBurstRays(g, px, feetY - 48, 24 + k * 88, '#d9684a', 3, 12, 18 - k * 5);
      g.restore();
    }
    // 破防警示：头顶跳动的碎裂红盾图标（不只靠血条/耐力条颜色区分，角色头顶直接可见）。
    const gbFl = pv(i, P.GBREAK_FLASH);
    if (gbFl > 0.12 && hitstun > 0.15) {
      const bx = Math.round(px), by = Math.round(feetY - 110 - Math.sin(now * 0.03) * 3);
      g.fillStyle = COLORS.outline;
      g.fillRect(bx - 10, by - 10, 20, 17);
      g.fillStyle = '#f05a3c';
      g.fillRect(bx - 7, by - 7, 14, 11);
      g.fillStyle = COLORS.cream;
      g.fillRect(bx - 1, by - 7, 2, 5);
      g.fillRect(bx + 1, by - 3, 2, 3);
      g.fillRect(bx - 3, by + 1, 2, 4);
    }

    // 格挡条（身前）：刚举盾 0.15 秒内是精准弹反窗口，整条泛黄铜高亮并带脉冲箭头提示。
    if (guard) {
      const perfect = guardAge <= 0.15;
      const gx = Math.round(px) + facing * 38;
      const gy = Math.round(feetY - 80 + pose.dy);
      g.fillStyle = COLORS.outline;
      g.fillRect(gx - 6, gy - 2, 13, 50);
      g.fillStyle = perfect ? COLORS.brassHi : COLORS.cream;
      g.fillRect(gx - 3, gy + 2, 6, 42);
      g.fillStyle = perfect ? COLORS.cream : teamColor(i);
      g.fillRect(gx - 3, gy + 10, 6, 4);
      g.fillRect(gx - 3, gy + 24, 6, 4);
      if (perfect) {
        const pulse = Math.floor(now / 55) % 2;
        g.fillStyle = COLORS.outline;
        g.fillRect(gx + facing * (10 + pulse * 3) - 5, gy + 6, 12, 12);
        g.fillRect(gx + facing * (10 + pulse * 3) - 5, gy + 30, 12, 12);
        g.fillStyle = COLORS.brassHi;
        g.fillRect(gx + facing * (10 + pulse * 3) - 3, gy + 8, 8, 8);
        g.fillRect(gx + facing * (10 + pulse * 3) - 3, gy + 32, 8, 8);
        g.fillStyle = COLORS.cream;
        g.fillRect(gx + facing * (10 + pulse * 3), gy + 10, 4, 4);
      }
      if (guardFlash > 0.02) {
        g.fillStyle = COLORS.brassHi;
        g.fillRect(gx + facing * 8 - 3, gy + 14, 6, 2);
        g.fillRect(gx + facing * 12 - 2, gy + 10, 4, 6);
        g.fillRect(gx + facing * 6 - 2, gy + 30, 4, 4);
      }
    }
    // 弹反成功：金白色菱环 + 四角冲拳波，和普通格挡一眼区分。
    if (parryFlash > 0.02) {
      const k = clamp(parryFlash / 0.34, 0, 1);
      const pcx = Math.round(px + facing * 18), pcy = Math.round(feetY - 48);
      const rr = Math.round(22 + (1 - k) * 42);
      for (let q = 0; q < 4; q++) {
        const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
        const dxs = dirs[q][0], dys = dirs[q][1];
        const bl = Math.max(4, Math.round(14 * k));
        g.fillStyle = COLORS.outline;
        g.fillRect(pcx + dxs * rr - (dxs < 0 ? bl : 0) - 2, pcy + dys * rr - (dys < 0 ? bl : 0) - 2, (dxs !== 0 ? bl : 6) + 4, (dys !== 0 ? bl : 6) + 4);
        g.fillStyle = q % 2 ? COLORS.cream : COLORS.brassHi;
        g.fillRect(pcx + dxs * rr - (dxs < 0 ? bl : 0), pcy + dys * rr - (dys < 0 ? bl : 0), dxs !== 0 ? bl : 4, dys !== 0 ? bl : 4);
      }
      const dr = Math.round(18 + k * 26);
      for (let q = -2; q <= 2; q++) {
        const s = 8 - Math.abs(q) * 2;
        g.fillStyle = COLORS.outline;
        g.fillRect(pcx + q * 9 - s / 2 - 2, pcy - k * 16 + q * 5 - s / 2 - 2, s + 4, s + 4);
        g.fillRect(pcx - q * 9 - s / 2 - 2, pcy + k * 16 - q * 5 - s / 2 - 2, s + 4, s + 4);
      }
      g.fillStyle = COLORS.brassHi;
      g.fillRect(pcx - dr, pcy - 2, dr * 2, 4);
      g.fillRect(pcx - 2, pcy - dr, 4, dr * 2);
      g.fillStyle = COLORS.cream;
      g.fillRect(pcx - 10, pcy - 10, 20, 20);
      g.fillStyle = COLORS.brass;
      g.fillRect(pcx - 5, pcy - 5, 10, 10);
    }

    // 受击闪烁框
    if (hitFlash > 0.06) {
      const lx = Math.round(px) - 24, rx = Math.round(px) + 24, ty = Math.round(ptop) + 12, by2 = ty + 58;
      g.fillStyle = COLORS.cream;
      g.fillRect(lx - 1, ty, 8, 2); g.fillRect(lx - 1, ty, 2, 8);
      g.fillRect(rx - 6, ty, 8, 2); g.fillRect(rx, ty, 2, 8);
      g.fillRect(lx - 1, by2, 8, 2); g.fillRect(lx - 1, by2 - 7, 2, 8);
      g.fillRect(rx - 6, by2, 8, 2); g.fillRect(rx, by2 - 7, 2, 8);
      g.fillStyle = COLORS.red;
      g.fillRect(Math.round(px) - 4, ty - 5, 8, 3);
    }

    // 无敌帧星屑（受身后摇 / 替身）
    if (invuln > 0.05 && action !== ACT.DASH && action !== ACT.SKILL_DASH && action !== ACT.UKEMI) {
      const step = Math.floor(now / 70);
      for (let k = 0; k < 4; k++) {
        const a = (k / 4) * Math.PI * 2 + step * 0.4;
        const qx = Math.round(px + Math.cos(a) * 30);
        const qy = Math.round(feetY - 44 + Math.sin(a) * 30);
        g.fillStyle = k % 2 ? COLORS.cream : fx.hi;
        g.fillRect(qx - 1, qy - 1, 3, 3);
      }
    }

    // 硬直星
    if (hitstun > 0.05) {
      const step = Math.floor(now / 110);
      for (let n = 0; n < 3; n++) {
        const qx = px + (n === 0 ? -26 : n === 1 ? 24 : 0);
        const qy = ptop + 10 + ((step + n) % 2) * 3;
        g.fillStyle = COLORS.outline; g.fillRect(qx - 3, qy - 3, 6, 6);
        g.fillStyle = COLORS.brassHi; g.fillRect(qx - 1, qy - 1, 4, 4);
      }
    }

    // 奥义就绪：环绕黄铜粒 + 头顶小冠
    if (energyReady) {
      const step = Math.floor(now / 110);
      for (let k = 0; k < 4; k++) {
        const a = (k / 4) * Math.PI * 2 + step * 0.22;
        const bx = Math.round(px + Math.cos(a) * 34) - 2;
        const by = Math.round(feetY - 48 + Math.sin(a) * 16) - 2;
        g.fillStyle = COLORS.outline; g.fillRect(bx - 1, by - 1, 6, 6);
        g.fillStyle = COLORS.brassHi; g.fillRect(bx, by, 4, 4);
      }
      g.fillStyle = COLORS.outline;
      g.fillRect(px - 10, ptop - 8, 20, 6);
      g.fillStyle = COLORS.brassHi;
      g.fillRect(px - 8, ptop - 6, 4, 4);
      g.fillRect(px - 2, ptop - 7, 4, 5);
      g.fillRect(px + 4, ptop - 6, 4, 4);
    }

    // 奥义施放光芒：星块 + 角色色环
    if (ultFlash > 0.05) {
      const step = Math.floor(now / 70);
      pixelCircleDots(g, Math.round(px), feetY - 48, 60, fx.hi, 24, 2, 1, 2);
      pixelCircleDots(g, Math.round(px), feetY - 48, 68, fx.main, 16, 2, 1, 3);
      for (let k = 0; k < 8; k++) {
        const a = (k / 8) * Math.PI * 2 + step * 0.2;
        const rx = Math.round(px + Math.cos(a) * 50) - 3;
        const ry = Math.round(feetY - 48 + Math.sin(a) * 44) - 3;
        g.fillStyle = COLORS.outline; g.fillRect(rx - 2, ry - 2, 10, 10);
        g.fillStyle = k % 2 ? fx.hi : fx.main; g.fillRect(rx, ry, 6, 6);
      }
    }

    // 技能就绪小标记
    if (pv(i, P.SKILL_CD) <= 0.01 && !energyReady) {
      g.fillStyle = COLORS.outline;
      g.fillRect(px - 4, ptop - 3, 8, 4);
      g.fillStyle = fx.hi;
      g.fillRect(px - 2, ptop - 2, 4, 2);
    }

    // 队伍标记（头顶小箭头）
    const my = ptop - 20;
    g.fillStyle = COLORS.outline;
    g.fillRect(px - 6, my - 2, 12, 8);
    g.fillRect(px - 4, my + 6, 8, 2);
    g.fillRect(px - 2, my + 8, 4, 2);
    g.fillStyle = teamColor(i);
    g.fillRect(px - 4, my, 8, 4);
    g.fillRect(px - 2, my + 4, 4, 2);
    g.fillRect(px - 2, my + 6, 4, 2);
    if (energyReady) {
      g.fillStyle = COLORS.brassHi;
      g.fillRect(px - 1, my + 1, 2, 2);
    }

    // 连击提示
    const combo = Math.round(pv(i, P.COMBO));
    if (combo >= 2 && wasm.get_phase() === PHASE.PLAYING) {
      drawPixelText(g, `${combo} HIT`, Math.round(px), ptop - 34, 10, COLORS.brassHi, 'center');
    }
  }


  // ---------- 长卷轴镜头（2640 宽世界、平滑跟随双人、高台向上轻摇） ----------
  function cameraTarget() {
    const x0 = pv(0, P.X), x1 = pv(1, P.X);
    const look = clamp((pv(0, P.VX) + pv(1, P.VX)) * 0.04, -28, 28);
    // 贴墙时允许镜头比世界中心半宽多推 76px，让站在 ±1320 墙边的角色与立柱外缘留出约 36px 呼吸距离。
    const maxCamX = STAGE_HALF - STAGE_W / 2 + 76;
    const margin = 350; // 双人可同框时，各自距画面中心不超过 350px（屏内 [130, 830]）
    const minX = Math.min(x0, x1), maxX = Math.max(x0, x1);
    const lo = Math.max(-maxCamX, maxX - margin);
    const hi = Math.min(maxCamX, minX + margin);
    let tx;
    if (lo <= hi) {
      tx = clamp((x0 + x1) * 0.5 + look, lo, hi);
    } else {
      // 间距过大无法同框：优先保证主控 P1 完整可见（并略朝对手方向偏移 36px），对手由屏外箭头指引，
      // 绝不再把中点架在两人正中间导致两个角色双双消失。
      tx = clamp(x0 + clamp((x1 - x0) * 0.12, -36, 36), x0 - 120, x0 + 120);
      tx = clamp(tx, -maxCamX, maxCamX);
    }
    // 纵向微抬上限锁在 48px：地面线 GROUND_Y=450 最多下移到 498，地面角色与地板始终留在 540 画幅内。
    const maxY = Math.max(pv(0, P.Y), pv(1, P.Y));
    const ty = clamp((maxY - 205) * 0.7, 0, 48);
    return { x: tx, y: ty };
  }
  function resetCamera() {
    if (!wasm) return;
    const t = cameraTarget();
    state.camX = t.x; state.camY = t.y;
  }
  function updateCamera(dt) {
    if (!wasm || state.screen !== 'battle') return;
    const t = cameraTarget();
    const k = dt > 0 ? 1 - Math.exp(-10 * Math.min(dt, 0.05)) : 0;
    state.camX += (t.x - state.camX) * k;
    state.camY += (t.y - state.camY) * k;
  }

  // 六座单向跳台：直接从 WASM 读取当前舞台台面坐标，台面高亮提示可站立/可 S+K 下穿。
  function drawPlatforms(g) {
    if (typeof wasm.get_platform !== 'function') return;
    const pal = [
      { slab: '#875a4d', top: '#f6ead4', under: '#4a2d31', hot: '#d9bc6a' },
      { slab: '#714a40', top: '#d9bc6a', under: '#3a2326', hot: '#ead28f' },
      { slab: '#2f5d62', top: '#fbf3df', under: '#1c3a40', hot: '#bf9a44' },
      { slab: '#34496b', top: '#8d8f8d', under: '#1c2434', hot: '#d7b46a' },
      { slab: '#714a40', top: '#bf9a44', under: '#3a2226', hot: '#d9bc6a' },
    ][state.stage] || { slab: '#875a4d', top: '#f6ead4', under: '#4a2d31', hot: COLORS.brassHi };
    const viewL = state.camX - 40, viewR = state.camX + STAGE_W + 40;
    for (let idx = 0; idx < 8; idx++) {
      if (wasm.get_platform(idx, 0) < 0.5) break;
      const cx = wasm.get_platform(idx, 1), py = wasm.get_platform(idx, 2), half = wasm.get_platform(idx, 3);
      const x0 = Math.round(STAGE_CX + cx - half), sy = Math.round(GROUND_Y - py);
      const w = Math.round(half * 2), h = 16;
      if (x0 + w < viewL || x0 > viewR) continue;
      let standing = false;
      for (let i = 0; i < 2; i++) {
        if (Math.abs(pv(i, P.Y) - py) < 2.5 && Math.abs(pv(i, P.X) - cx) <= half + 8 && pv(i, P.VY) <= 20) standing = true;
      }
      // 深色外框 + 板身 + 顶面亮色踏边 + 底部阴影 + 两端短托脚 + 一道中缝
      g.fillStyle = COLORS.outline; g.fillRect(x0 - 3, sy - 3, w + 6, h + 6);
      g.fillStyle = pal.slab; g.fillRect(x0, sy, w, h);
      g.fillStyle = standing ? pal.hot : pal.top; g.fillRect(x0, sy, w, standing ? 5 : 4);
      g.fillStyle = pal.under; g.fillRect(x0, sy + h - 4, w, 4);
      g.fillRect(Math.round(x0 + w / 2) - 1, sy + 4, 2, h - 8);
      g.fillStyle = COLORS.outline;
      g.fillRect(x0 + 12, sy + h + 3, 10, 7); g.fillRect(x0 + w - 22, sy + h + 3, 10, 7);
      g.fillStyle = pal.under;
      g.fillRect(x0 + 14, sy + h + 3, 6, 5); g.fillRect(x0 + w - 20, sy + h + 3, 6, 5);
    }
  }

  // 长舞台左右尽头立柱（世界坐标 ±1320 处，和物理边界一致）。
  function drawArenaWalls(g) {
    const body = ['#875a4d', '#714a40', '#f6ead4', '#404040', '#714a40'][state.stage] || '#875a4d';
    const hi = ['#aa786a', '#aa786a', '#fbf3df', '#575757', '#aa786a'][state.stage] || '#aa786a';
    const band = ['#bf9a44', '#bf9a44', '#bf9a44', '#bf9a44', '#bf9a44'][state.stage] || COLORS.brass;
    const masonry = ['#25474b', '#20262a', '#1f454a', '#14161d', '#1e1214'][state.stage] || '#25474b';
    const topY = GROUND_Y - 560;
    for (const side of [-1, 1]) {
      // 左墙立在 wx=-1320 外侧（localX = STAGE_CX - 1320），右墙立在 wx=+1320 外侧。
      const edgeX = Math.round(STAGE_CX + side * STAGE_HALF);
      // 边界外侧 360px 实色外墙砌体：镜头贴墙推到极限时画布外圈始终是实色厚墙，不露透明底。
      const outerX = side < 0 ? edgeX - 360 : edgeX + 36;
      g.fillStyle = masonry; g.fillRect(outerX, topY - 120, 324, GROUND_Y - topY + 220);
      const x0 = side < 0 ? edgeX - 40 : edgeX;
      g.fillStyle = COLORS.outline; g.fillRect(x0 - 3, topY - 3, 46, GROUND_Y - topY + 6);
      g.fillStyle = body; g.fillRect(x0, topY, 40, GROUND_Y - topY);
      g.fillStyle = hi; g.fillRect(side < 0 ? x0 + 26 : x0 + 6, topY, 8, GROUND_Y - topY);
      for (const by of [GROUND_Y - 26, GROUND_Y - 140, GROUND_Y - 270, GROUND_Y - 400]) {
        g.fillStyle = COLORS.outline; g.fillRect(x0 - 4, by - 2, 48, 18);
        g.fillStyle = band; g.fillRect(x0 - 2, by, 44, 13);
      }
    }
  }

  // 屏幕空间：对手滚出画面时，在左右边缘画小巧的队伍色指示箭头与距离数字。
  function drawOffscreenIndicators(g) {
    for (let i = 0; i < 2; i++) {
      const wx = pv(i, P.X), wy = pv(i, P.Y);
      const sx = STAGE_CX + wx - state.camX;
      const sy = clamp(GROUND_Y - wy + state.camY - 52, 76, GROUND_Y - 24);
      if (sx >= 22 && sx <= STAGE_W - 22) continue;
      const dir = sx < STAGE_W / 2 ? -1 : 1;
      const ax = dir < 0 ? 18 : STAGE_W - 18;
      const tc = teamColor(i);
      // 硬边像素三角箭头（逐列矩形拼成，不旋转、无斜切面板）
      // 像素三角箭头：逐列变高构成指向左/右的实心三角形（外描边 + 队伍色填充）
      for (let c = 0; c < 11; c++) {
        const u = dir < 0 ? c : 10 - c; // u=0 尖端正朝移动方向
        const hh = 2 + u * 2;
        const xx = dir < 0 ? ax - 5 + c : ax - 5 + c;
        g.fillStyle = COLORS.outline;
        g.fillRect(xx - 1, Math.round(sy - hh / 2) - 2, 3, hh + 4);
        g.fillStyle = c < 3 ? COLORS.cream : tc;
        g.fillRect(xx, Math.round(sy - hh / 2) - 1, 1, hh + 2);
      }
      const offPx = dir < 0 ? Math.max(0, 0 - sx) : Math.max(0, sx - STAGE_W);
      const dist = String(Math.max(1, Math.round(offPx / 10)));
      drawPixelText(g, dist, ax, sy + 22, 9, COLORS.cream, 'center');
    }
  }

  function renderArena() {
    if (!canvas) canvas = $('arenaCanvas');
    if (!canvas) return;
    if (!ctx) ctx = canvas.getContext('2d');
    if (!ctx) return;
    if (!state.bgCanvas) buildStageBackground();
    const g = ctx;
    const now = performance.now();
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.imageSmoothingEnabled = false;
    g.clearRect(0, 0, STAGE_W, STAGE_H);

    let ox = 0, oy = 0;
    if (state.shake > 0.2 && !state.reducedMotion) {
      const amp = Math.min(10, state.shake);
      ox = Math.round((Math.random() - 0.5) * 2 * amp);
      oy = Math.round((Math.random() - 0.5) * 1.5 * amp);
    }
    g.save();
    // 世界层统一相机变换：局部坐标保持 (STAGE_CX + wx, GROUND_Y - wy) 不变，粒子/飘字/弹道/刀光天然对齐。
    g.translate(ox - Math.round(state.camX), oy + Math.round(state.camY));

    if (state.bgCanvas) g.drawImage(state.bgCanvas, STAGE_CX - STAGE_HALF, -BG_TOP);
    drawStageHazards(g, now);
    drawPlatforms(g);
    drawArenaWalls(g);

    // 角色脚下阴影投在实际支撑面（地面或所在跳台台面）上，离地越高阴影越小。
    const shCols = STAGE_SHADOW[state.stage] || STAGE_SHADOW[0];
    for (let i = 0; i < 2; i++) {
      const s = playerScreen(i);
      const sySup = pv(i, P.SUPPORT_Y);
      const hAbove = Math.max(0, pv(i, P.Y) - sySup);
      const k = clamp(1 - hAbove / 360, 0.32, 1);
      const rx = Math.round(29 * k), ry = Math.max(2, Math.round(6 * k));
      const syBase = Math.round(GROUND_Y - sySup);
      pixelEllipse(g, Math.round(s.x), syBase + 3, rx, ry, shCols[0]);
      pixelEllipse(g, Math.round(s.x), syBase + 3, Math.max(2, Math.round(rx * 0.55)), Math.max(1, Math.round(ry * 0.5)), shCols[1]);
    }

    // 刀光不再额外画离身残弧（残弧留在起招旧位置会像灰色污渍）；动作速度感由角色自身残影承担。

    // 援助的地面层表现（梦雾地面边界、引力场地面刻度），不遮角色本体
    drawAssistGroundLayers(g, now);

    // 人物按离地高度排序（跳得高的后画）
    const order = [0, 1].sort((a, b) => pv(a, P.Y) - pv(b, P.Y));
    for (const i of order) drawPlayer(g, i, now);
    // 攻击/施法特效统一在双方角色之后叠加：刀光与命中元素盖在受击白闪剪影上方，不再被截断发淡。
    for (const i of order) drawAttackOverlay(g, i, now);

    // 飞行道具
    drawProjectiles(g, now);
    // 七宗罪灵体实体、傲慢巨剑联动补饰、召唤抬手星印与能量金币拾取物
    drawAssists(g, now);
    drawPickups(g, now);
    drawStageLightning(g, now);

    // 冲击波 / 光环圈
    for (const r of state.rings) {
      const t = 1 - r.life / r.max;
      const rad = r.r0 + (r.r1 - r.r0) * (1 - (1 - t) * (1 - t));
      pixelCircleDots(g, Math.round(r.x), Math.round(r.y), rad, r.color, Math.min(64, r.count + Math.floor(t * 8)), r.thick, 1, 0);
    }

    // 像素粒子（支持普通方块与冲击星宽/高矩形块）
    for (const p of state.fx) {
      if (p.star) {
        const k = p.max > 0 ? clamp(p.life / p.max, 0, 1) : 1;
        const f = 0.46 + 0.54 * k;
        const rOut = Math.max(3, p.r * f), rIn = Math.max(1.5, p.ir * f);
        pxStar(g, Math.round(p.x), Math.round(p.y), rOut, rIn, p.star, p.rot || 0, p.color, COLORS.outline);
        if (p.core) pxStar(g, Math.round(p.x), Math.round(p.y), rOut * 0.52, rIn * 0.62, p.star, p.rot || 0, p.core, null);
        continue;
      }
      g.fillStyle = p.color;
      g.fillRect(Math.round(p.x), Math.round(p.y), p.w || p.size, p.h || p.size);
    }

    // 飘字（大号伤害数字弹出瞬间放大一档）
    for (const f of state.floaters) {
      const frac = f.max > 0 ? f.life / f.max : 0;
      if (f.cn) {
        g.save();
        g.font = `700 ${f.size}px "ZCOOL QingKe HuangYou","Microsoft YaHei","PingFang SC",sans-serif`;
        g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
        g.lineWidth = 3; g.strokeStyle = COLORS.outline;
        const fxr = Math.round(f.x), fyr = Math.round(f.y);
        g.strokeText(f.text, fxr, fyr);
        g.fillStyle = f.color || COLORS.brassHi || '#f2c14e';
        g.fillText(f.text, fxr, fyr);
        g.restore();
      } else {
        const pop = f.size >= 10 && frac > 0.8 ? 2 : 0;
        drawPixelText(g, f.text, f.x, f.y, f.size + pop, f.color, 'center');
      }
    }

    g.restore();

    // 舞台浮尘/余烬（屏幕空间带一点视差，镜头卷动时自然流动）
    {
      const stage = state.stage;
      const ambCols = stage === 0 ? ['#e4cca9', '#bf9a44'] : stage === 1 ? ['#e4cca9', '#aa786a'] : stage === 2 ? ['#fbf3df', '#d9bc6a'] : stage === 3 ? ['#d7b46a', '#8d8f8d'] : ['#d9bc6a', '#aa786a'];
      for (let k = 0; k < 6; k++) {
        const dirK = k % 2 ? 1 : -1;
        const span = STAGE_W + 80;
        const raw = k * 173 + now * 0.012 * dirK * (1 + (k % 3)) - state.camX * 0.35;
        const ax = ((raw % span) + span) % span - 40;
        const ay = 70 + ((k * 71 + now * 0.015 * dirK + 300) % 260);
        g.fillStyle = ambCols[k % ambCols.length];
        g.fillRect(Math.round(ax), Math.round(ay), k % 3 === 0 ? 3 : 2, k % 3 === 0 ? 3 : 2);
      }
      drawOffscreenIndicators(g);
    }

    // 屏幕空间奥义闪屏：四边硬边色条 + 短促实色白场（纯色矩形，无渐变）。
    if (state.flash.life > 0 && !state.reducedMotion) {
      const k = clamp(state.flash.life / state.flash.max, 0, 1);
      if (k > 0.5) {
        g.save();
        g.globalAlpha = (k - 0.5) * 0.55;
        g.fillStyle = state.flash.color;
        g.fillRect(0, 0, STAGE_W, STAGE_H);
        g.restore();
      }
      const th = 4 + Math.round(k * 8);
      g.fillStyle = COLORS.outline;
      g.fillRect(0, 0, STAGE_W, th + 4); g.fillRect(0, STAGE_H - th - 4, STAGE_W, th + 4);
      g.fillRect(0, 0, th + 4, STAGE_H); g.fillRect(STAGE_W - th - 4, 0, th + 4, STAGE_H);
      g.fillStyle = state.flash.color;
      g.fillRect(0, 0, STAGE_W, th); g.fillRect(0, STAGE_H - th, STAGE_W, th);
      g.fillRect(0, 0, th, STAGE_H); g.fillRect(STAGE_W - th, 0, th, STAGE_H);
      g.fillStyle = COLORS.cream;
      g.fillRect(0, th, STAGE_W, 2); g.fillRect(0, STAGE_H - th - 2, STAGE_W, 2);
      g.fillRect(th, 0, 2, STAGE_H); g.fillRect(STAGE_W - th - 2, 0, 2, STAGE_H);
    }

    // 奥义切入横幅：水平像素带，从施放方一侧滑入、停留、收回（不用斜切分栏）。
    const cut = state.cutin;
    if (cut.life > 0 && !state.reducedMotion) {
      const t = 1 - cut.life / cut.max;
      const fx = TYPE_FX[cut.type] || TYPE_FX[0];
      const owner = cut.owner === 0 ? 0 : 1;
      const fromLeft = owner === 0;
      let prog = 1;
      if (t < 0.15) prog = t / 0.15;
      else if (t > 0.8) prog = Math.max(0, 1 - (t - 0.8) / 0.2);
      const eased = 1 - Math.pow(1 - clamp(prog, 0, 1), 3);
      const bw = Math.round((STAGE_W + 24) * eased);
      const x0 = fromLeft ? -12 : STAGE_W + 12 - bw;
      const awk = !!cut.awakened || cut.superKind === 2;
      const y0 = awk ? 132 : 146, bh = awk ? 108 : 92;
      const slide = Math.floor(t * 1400);
      for (let k = 0; k < (awk ? 10 : 6); k++) {
        const lx = ((slide + k * 173) % (STAGE_W + 160)) - 80;
        const ly = y0 - 18 + (k % 2) * (bh + 28);
        g.fillStyle = k % 2 ? fx.hi : fx.main;
        g.fillRect(fromLeft ? lx : STAGE_W - lx - 90, ly, 90, 4);
      }
      if (bw > 4) {
        g.fillStyle = COLORS.outline;
        g.fillRect(x0 - 4, y0 - 4, bw + 8, bh + 8);
        g.fillStyle = fx.main;
        g.fillRect(x0, y0, bw, bh);
        g.fillStyle = fx.hi;
        g.fillRect(x0, y0, bw, 7);
        g.fillRect(x0, y0 + bh - 7, bw, 7);
        if (awk) {
          // 觉醒 cut-in：上下各加一条奶油白细带和外侧黄铜线，整条横幅更厚更有仪式感。
          g.fillStyle = COLORS.outline;
          g.fillRect(x0 - 2, y0 - 12, bw + 4, 6);
          g.fillRect(x0 - 2, y0 + bh + 6, bw + 4, 6);
          g.fillStyle = COLORS.cream;
          g.fillRect(x0, y0 - 10, bw, 3);
          g.fillRect(x0, y0 + bh + 7, bw, 3);
          g.fillStyle = fx.hi;
          g.fillRect(x0, y0 + 11, bw, 3);
          g.fillRect(x0, y0 + bh - 14, bw, 3);
        }
        g.fillStyle = COLORS.cream;
        g.fillRect(x0, y0 + 7, bw, 3);
        g.fillRect(x0, y0 + bh - 10, bw, 3);
        g.fillStyle = fx.glow;
        g.fillRect(x0, y0 + 13, bw, 2);
        g.fillStyle = fx.trail;
        g.fillRect(x0, y0 + bh - 16, bw, 2);
        // 队伍色竖条
        const tc = teamColor(owner);
        g.fillStyle = COLORS.outline;
        g.fillRect(fromLeft ? x0 + 8 : x0 + bw - 26, y0 + 14, 18, bh - 28);
        g.fillStyle = tc;
        g.fillRect(fromLeft ? x0 + 11 : x0 + bw - 23, y0 + 17, 12, bh - 34);
        // 内框角钉
        g.fillStyle = COLORS.brassHi;
        for (const rx of [x0 + 4, x0 + bw - 10]) {
          g.fillRect(rx, y0 + 4, 6, 3);
          g.fillRect(rx, y0 + bh - 7, 6, 3);
        }
        if (awk) {
          // 觉醒横幅两侧的阶梯光块，沿横幅前缘排开（硬边方块，不发光晕）。
          for (let k = 0; k < 4; k++) {
            const sy = y0 + 12 + k * 24;
            g.fillStyle = k % 2 ? COLORS.cream : fx.hi;
            g.fillRect(fromLeft ? x0 + 30 + (k % 2) * 14 : x0 + bw - 38 - (k % 2) * 14, sy, 8, 8);
            g.fillStyle = fx.main;
            g.fillRect(fromLeft ? x0 + 58 + (k % 2) * 10 : x0 + bw - 66 - (k % 2) * 10, sy + 5, 5, 5);
          }
        }
        if (eased > 0.62) {
          const ch = CHARS[cut.type] || CHARS[0];
          const align = fromLeft ? 'left' : 'right';
          const codeX = fromLeft ? x0 + 34 : x0 + bw - 34;
          const nameX = fromLeft ? x0 + 184 : x0 + bw - 184;
          drawPixelText(g, ch.code, codeX, y0 + 34, 16, COLORS.cream, align);
          const cutTag = cut.superKind === 1 ? '超必杀' : cut.superKind === 2 ? (cut.awakened ? '觉醒极意' : '极意奥义') : (cut.awakened ? '觉醒奥义' : '奥义');
          drawBannerText(g, cutTag, codeX, y0 + 62, 16, awk ? COLORS.cream : COLORS.brassHi, align);
          g.fillStyle = COLORS.outline;
          g.fillRect(fromLeft ? x0 + 136 : x0 + bw - 140, y0 + 18, 4, bh - 36);
          g.fillStyle = COLORS.cream;
          g.fillRect(fromLeft ? x0 + 138 : x0 + bw - 138, y0 + 24, 2, bh - 48);
          const longName = String(cut.name || '').length > 10;
          drawBannerText(g, cut.name, nameX, awk ? y0 + 52 : y0 + 46, longName ? 31 : 38, cut.superKind === 2 ? COLORS.brassHi : COLORS.cream, align);
        }
        // 横幅前缘星芒
        const ex = fromLeft ? x0 + bw - 6 : x0 + 6, ey = y0 + bh / 2;
        const step = Math.floor(t * 40) % 2;
        g.fillStyle = COLORS.outline;
        g.fillRect(ex - 14, ey - 4, 28, 8); g.fillRect(ex - 4, ey - 14, 8, 28);
        g.fillStyle = COLORS.cream;
        g.fillRect(ex - 12, ey - 2, 24, 4); g.fillRect(ex - 2, ey - 12, 4, 24);
        g.fillStyle = fx.hi;
        g.fillRect(ex - 3, ey - 3, 6 + step * 2, 6);
      }
    }

    // 技能/分支施放名牌：贴着施放者上方的屏幕空间像素横幅（键位块 + 招式名 + 类别签），起手即有强反馈。
    if (state.castCallouts.length) {
      for (const cc of state.castCallouts) {
        if (cc.life <= 0) continue;
        const t = 1 - cc.life / cc.max;
        const intro = clamp(t / 0.14, 0, 1);
        const outro = clamp(cc.life / 0.22, 0, 1);
        const eased = 1 - Math.pow(1 - intro, 3);
        const pop = Math.round((1 - outro) * 8);
        const ws = playerScreen(cc.owner);
        const sxScr = ws.x - state.camX;
        const topScr = ws.top + state.camY;
        const name = String(cc.name || '');
        const tag = String(cc.tag || '');
        const key = String(cc.key || '');
        const keyCharW = Array.from(key).reduce((a, ch) => a + (ch.charCodeAt(0) > 127 ? 14 : 8), 0);
        const keyW = keyCharW + 16;
        const nameW = Math.max(44, Array.from(name).length * 21 + 16);
        const wFull = 6 + keyW + 6 + nameW + 6;
        const h = 34;
        const bw = Math.max(24, Math.round(wFull * eased));
        const cx = clamp(Math.round(sxScr), 122, STAGE_W - 122);
        const by = clamp(Math.round(topScr - 70) - pop, 38, STAGE_H - 190);
        const bx = cx - Math.round(bw / 2);
        const gcol = GROUPS[groupOfPlayer(cc.owner)];
        // 顶部类别小签
        const tagW = Math.max(48, Array.from(tag).length * 12 + 16);
        if (intro > 0.45) {
          const tw = Math.round(tagW * clamp((intro - 0.45) / 0.55, 0, 1));
          g.fillStyle = COLORS.outline;
          g.fillRect(cx - Math.round(tw / 2) - 3, by - 22, tw + 6, 20);
          g.fillStyle = cc.hi;
          g.fillRect(cx - Math.round(tw / 2), by - 19, tw, 14);
          if (tw > tagW * 0.7) drawTileText(g, tag, cx, by - 12, 12, COLORS.outline, 'center');
        }
        // 外框：2px 阶梯像素切角（十字两层深描边 + 实色底）
        g.fillStyle = COLORS.outline;
        g.fillRect(bx - 4, by - 2, bw + 8, h + 8);
        g.fillRect(bx - 2, by - 4, bw + 4, h + 12);
        g.fillStyle = gcol.color;
        g.fillRect(bx, by, bw, h);
        g.fillStyle = cc.main;
        g.fillRect(bx, by + h - 8, bw, 8);
        g.fillStyle = cc.hi;
        g.fillRect(bx, by, bw, 3);
        g.fillStyle = COLORS.cream;
        g.fillRect(bx, by + 3, bw, 2);
        g.fillStyle = COLORS.outline;
        g.fillRect(bx, by + h - 10, bw, 2);
        if (bw > keyW + 30) {
          // 左端键位块
          const kx = bx + 6, ky = by + 6, kh = h - 16;
          g.fillStyle = COLORS.outline;
          g.fillRect(kx - 2, ky - 2, keyW + 4, kh + 4);
          g.fillStyle = cc.hi;
          g.fillRect(kx, ky, keyW, kh);
          g.fillStyle = COLORS.cream;
          g.fillRect(kx, ky + kh - 3, keyW, 3);
          const keyHasCjk = /[^\x00-\x7f]/.test(key);
          drawTileText(g, key, Math.round(kx + keyW / 2), Math.round(ky + (kh - 3) / 2), keyHasCjk ? 13 : 14, COLORS.outline, 'center');
          // 招式名深色内嵌板：任何队伍色上都高对比
          const nx = kx + keyW + 6, nw = bw - (nx - bx) - 6;
          if (nw > 30) {
            g.fillStyle = COLORS.outline;
            g.fillRect(nx - 2, by + 5, nw + 4, h - 15);
            g.fillStyle = COLORS.slateDk;
            g.fillRect(nx, by + 7, nw, h - 19);
            g.fillStyle = cc.main;
            g.fillRect(nx, by + 7, nw, 2);
            drawBannerText(g, name, Math.round(nx + nw / 2), Math.round(by + 7 + (h - 19) / 2) + 1, 19, COLORS.cream, 'center', { stroke: 3 });
          }
          // 右端 2 帧闪烁像素星点
          const blink = (Math.floor(t * 24) % 2) === 0;
          g.fillStyle = COLORS.outline;
          g.fillRect(bx + bw - 10, by - 7, 10, 10);
          g.fillStyle = blink ? COLORS.cream : cc.hi;
          g.fillRect(bx + bw - 8, by - 5, 6, 6);
        }
      }
    }

    // 屏幕空间冲击框：不随震屏抖动，命中瞬间在画布边缘弹出硬边像素框。
    const imp = state.impact;
    if (imp.life > 0 && !state.reducedMotion) {
      const k = clamp(imp.life / Math.max(0.01, imp.max), 0, 1);
      const heavy = imp.heavy;
      const flash = k > 0.55;
      const L = heavy ? 30 : 18, T = heavy ? 5 : 3, m = 8;
      g.save();
      g.imageSmoothingEnabled = false;
      // 四角 L 形像素角标
      const corners = [[m, m, 1, 1], [STAGE_W - m, m, -1, 1], [m, STAGE_H - m, 1, -1], [STAGE_W - m, STAGE_H - m, -1, -1]];
      for (const [cx, cy, dxs, dys] of corners) {
        g.fillStyle = COLORS.outline;
        g.fillRect(dxs > 0 ? cx - 2 : cx - L - 2, dys > 0 ? cy - 2 : cy - T - 2, L + 4, T + 4);
        g.fillRect(dxs > 0 ? cx - 2 : cx - T - 2, dys > 0 ? cy - 2 : cy - L - 2, T + 4, L + 4);
        g.fillStyle = COLORS.cream;
        g.fillRect(dxs > 0 ? cx : cx - L, dys > 0 ? cy : cy - T, L, T);
        g.fillRect(dxs > 0 ? cx : cx - T, dys > 0 ? cy : cy - L, T, L);
      }
      if (flash) {
        if (heavy) {
          // 重击：整圈奶油白粗边 + 内侧红脉冲线。
          g.fillStyle = COLORS.outline;
          g.fillRect(0, 0, STAGE_W, 10); g.fillRect(0, STAGE_H - 10, STAGE_W, 10);
          g.fillRect(0, 0, 10, STAGE_H); g.fillRect(STAGE_W - 10, 0, 10, STAGE_H);
          g.fillStyle = COLORS.cream;
          g.fillRect(0, 0, STAGE_W, 6); g.fillRect(0, STAGE_H - 6, STAGE_W, 6);
          g.fillRect(0, 0, 6, STAGE_H); g.fillRect(STAGE_W - 6, 0, 6, STAGE_H);
          g.fillStyle = COLORS.red;
          g.fillRect(10, 10, STAGE_W - 20, 3); g.fillRect(10, STAGE_H - 13, STAGE_W - 20, 3);
          g.fillRect(10, 10, 3, STAGE_H - 20); g.fillRect(STAGE_W - 13, 10, 3, STAGE_H - 20);
        } else {
          // 轻击：上下居中的短冲击刻线。
          g.fillStyle = COLORS.outline;
          g.fillRect(STAGE_W / 2 - 92, 4, 184, 9);
          g.fillRect(STAGE_W / 2 - 92, STAGE_H - 13, 184, 9);
          g.fillStyle = COLORS.cream;
          g.fillRect(STAGE_W / 2 - 90, 6, 180, 5);
          g.fillRect(STAGE_W / 2 - 90, STAGE_H - 11, 180, 5);
        }
      }
      g.restore();
    }
  }

  // ---------- HUD 更新 ----------
  // 从 WASM 状态轮询一次性变化：人格觉醒、弹簧起跳、掩体受击/击碎、落雷劈落，并补上画面与音效反馈。
  function checkStageReactions() {
    if (!wasm) return;
    for (let i = 0; i < 2; i++) {
      const aw = pv(i, P.AWAKENED) > 0.5;
      if (aw && !state.awakenSeen[i]) {
        const c = bodyCenter(i);
        const s = playerScreen(i);
        const type = state.matchPicks[i] != null ? state.matchPicks[i] : 0;
        const fx = TYPE_FX[type] || TYPE_FX[0];
        spawnRing(c.x, c.y, COLORS.outline, 64, 0.44, 26, 5);
        spawnRing(c.x, c.y, fx.hi, 58, 0.46, 28, 3);
        spawnRing(c.x, s.feetY - 6, COLORS.cream, 116, 0.5, 30, 3);
        spawnRing(c.x, s.feetY - 6, fx.main, 84, 0.42, 22, 2);
        spawnParticles(c.x, s.feetY - 8, [fx.hi, COLORS.cream, fx.main, fx.trail], 22, 80, 280, 0.62, 4, 230);
        for (let q = -2; q <= 2; q++) {
          const bh = 112 - Math.abs(q) * 24;
          state.fx.push({ x: Math.round(c.x + q * 26 - 3), y: Math.round(s.feetY - bh), vx: 0, vy: -46, life: 0.42, max: 0.42, color: q % 2 ? fx.main : fx.hi, size: 2, w: 6, h: bh, gravity: 0 });
        }
        spawnFloater(s.x, s.top - 8, '人格觉醒!', fx.hi, 11, 0.86);
        state.flash = { life: 0.14, max: 0.14, color: fx.hi, main: fx.main };
        state.shake = Math.max(state.shake, 7);
        audio.play('ult');
        haptic([10, 20, 16]);
      }
      state.awakenSeen[i] = aw;

      const bf = pv(i, P.BOUNCE_FLASH);
      if (bf > 0.20 && state.bounceSeen[i] <= 0.20) {
        const s = playerScreen(i);
        const type = state.matchPicks[i] != null ? state.matchPicks[i] : 0;
        const fx = TYPE_FX[type] || TYPE_FX[0];
        spawnRing(s.x, s.feetY - 4, COLORS.cream, 34, 0.22, 18, 2);
        spawnRing(s.x, s.feetY - 4, fx.hi, 46, 0.24, 18, 2);
        spawnParticles(s.x, s.feetY - 4, [COLORS.cream, fx.hi, '#8d8f8d'], 10, 70, 190, 0.32, 3, 240);
        audio.play('jump');
      }
      state.bounceSeen[i] = bf;
    }
    if (typeof wasm.get_cover === 'function') {
      for (let idx = 0; idx < 2; idx++) {
        const active = wasm.get_cover(idx, 0) > 0.5;
        const hp = active ? wasm.get_cover(idx, 2) : 0;
        const wx = wasm.get_cover(idx, 1);
        const px = Math.round(STAGE_CX + wx);
        const prev = state.coverHpPrev[idx];
        if (active && prev > 0.01 && hp < prev - 0.01) {
          spawnParticles(px, GROUND_Y - 52, [COLORS.cream, '#e4c670', '#b09268'], 8, 60, 180, 0.3, 3, 240);
          audio.play('hit');
          state.shake = Math.max(state.shake, 2.2);
        }
        if (!active && prev > 0.01) {
          spawnRing(px, GROUND_Y - 48, COLORS.cream, 40, 0.34, 24, 3);
          spawnRing(px, GROUND_Y - 48, COLORS.red, 28, 0.28, 18, 2);
          spawnParticles(px, GROUND_Y - 46, [COLORS.cream, '#e4c670', '#585654', COLORS.red], 20, 90, 260, 0.46, 4, 300);
          audio.play('heavy');
          state.shake = Math.max(state.shake, 5);
        }
        state.coverHpPrev[idx] = active ? hp : 0;
      }
    }
    if (typeof wasm.get_lightning === 'function') {
      const fl = wasm.get_lightning(3);
      if (fl > 0.22 && state.boltFlashPrev <= 0.22) {
        const px = Math.round(STAGE_CX + wasm.get_lightning(1));
        spawnRing(px, GROUND_Y - 4, '#e8c84a', 48, 0.36, 26, 4);
        spawnRing(px, GROUND_Y - 4, COLORS.cream, 76, 0.32, 24, 2);
        spawnParticles(px, GROUND_Y - 12, ['#e8c84a', COLORS.cream, '#8b95cc'], 18, 100, 280, 0.4, 3, 260);
        state.flash = { life: 0.08, max: 0.08, color: '#fbf3df', main: '#e8c84a' };
        state.shake = Math.max(state.shake, 6.5);
        audio.play('heavy');
        haptic(18);
      }
      state.boltFlashPrev = fl;
    }
  }

  function pDashHeld(i) { return i === 0 ? state.keys.has('KeyL') : (state.keys.has('Digit3') || state.keys.has('Numpad3')); }
  function pUpHeld(i) { return i === 0 ? state.keys.has('KeyW') : state.keys.has('ArrowUp'); }
  function pDownHeld(i) { return i === 0 ? state.keys.has('KeyS') : state.keys.has('ArrowDown'); }

  function updateHud(dt) {
    if (!wasm) return;
    const phase = wasm.get_phase();
    const round = wasm.get_round();
    const remaining = wasm.get_round_remaining();
    const elapsed = wasm.get_round_time();
    const countdown = wasm.get_countdown();
    const rules = state.matchRules || activeRules();
    const maxHp = rules.maxHp;

    setText($('battleRound'), roundLabel(round, state.stage, rules));
    setText($('battleTimer'), rules.death ? '--:--' : formatTime(Math.max(0, Math.ceil(remaining))));
    const statusEl = $('fightStatus');
    const roundName = ROUND_NAMES[rules.rounds] || `${rules.rounds} 局`;
    let statusText = rules.death ? `死斗 ${rules.maxHp}血 · 无时限 · ${roundName}` : '60 秒对决 · 三局两胜';
    let urgent = false;
    if (phase === PHASE.COUNTDOWN) {
      statusText = '准备开打';
    } else if (phase === PHASE.PLAYING) {
      if (rules.death) {
        statusText = `死斗 ${rules.maxHp}血 · 无时限 · 先胜 ${rules.winScore} 局`;
      } else if (remaining <= 10) { statusText = '最后 10 秒！'; urgent = true; }
      else if (remaining <= 20) statusText = '进入读秒阶段';
    } else if (phase === PHASE.ROUND_OVER) {
      statusText = wasm.get_round_reason() === 0 ? 'K.O. 击倒' : '时间到 · 血量判定';
    } else if (phase === PHASE.MATCH_OVER) {
      statusText = rules.death ? '死斗结束' : '对决结束';
    }
    statusEl.classList.toggle('urgent', urgent);
    setText(statusEl, statusText);

    for (let i = 0; i < 2; i++) {
      const hp = Math.max(0, pv(i, P.HP));
      const energy = clamp(pv(i, P.ENERGY), 0, 100);
      if (state.hpLag[i] < hp) state.hpLag[i] = hp;
      else state.hpLag[i] = Math.max(hp, state.hpLag[i] - (dt || 0) * 38 * (maxHp / 100));

      const blocks = hpBlocks[i] || [];
      const perBlock = maxHp / Math.max(1, blocks.length);
      const onCount = hp <= 0.001 ? 0 : Math.min(blocks.length, Math.ceil(hp / perBlock));
      const lagCount = state.hpLag[i] <= 0.001 ? 0 : Math.min(blocks.length, Math.ceil(state.hpLag[i] / perBlock));
      for (let b = 0; b < blocks.length; b++) {
        blocks[b].classList.toggle('on', b < onCount);
        blocks[b].classList.toggle('lag', b >= onCount && b < lagCount);
      }
      const awakenTag = $('awakenTag' + i);
      if (awakenTag) awakenTag.hidden = pv(i, P.AWAKENED) <= 0.5;
      const hpMeter = $('hpMeter' + i);
      hpMeter.classList.toggle('low', hp <= maxHp * 0.25);
      hpMeter.setAttribute('aria-valuemax', String(maxHp));
      hpMeter.setAttribute('aria-valuenow', String(Math.round(hp)));
      setText($('hpNum' + i), String(Math.max(0, Math.round(hp))));

      const ready = energy >= 99.999;
      const subReady = energy >= 49.999;
      const eBlocks = enBlocks[i] || [];
      const eOn = ready ? eBlocks.length : Math.floor(energy / 10);
      for (let b = 0; b < eBlocks.length; b++) eBlocks[b].classList.toggle('on', b < eOn);
      const eMeter = $('energyMeter' + i);
      eMeter.classList.toggle('full', ready);
      eMeter.setAttribute('aria-valuenow', String(Math.round(energy)));
      const eLabel = $('energyLabel' + i);
      eLabel.classList.toggle('full', ready);
      setText(eLabel, ready
        ? (i === 0 ? (isTouchMode() ? '奥义/替身 就绪' : '奥义/替身 · I/O') : (state.matchMode === 'ai' ? '奥义/替身' : '奥义/替身 · 5/6'))
        : (subReady ? `替身可用 · 能量 ${Math.floor(energy)}` : `能量 ${Math.floor(energy)}`));

      // 青蓝耐力条：20 格硬边像素块；低耐力变红 + 文字提示，破防直接显示「破防」。
      const stamina = clamp(pv(i, P.STAMINA), 0, 100);
      const gbNow = pv(i, P.GBREAK_FLASH) > 0.12;
      const sBlocks = stBlocks[i] || [];
      const sOn = Math.ceil(stamina / 5);
      for (let b = 0; b < sBlocks.length; b++) sBlocks[b].classList.toggle('on', b < sOn);
      const sMeter = $('staminaMeter' + i);
      if (sMeter) {
        sMeter.classList.toggle('low', stamina < 25 || gbNow);
        sMeter.setAttribute('aria-valuenow', String(Math.round(stamina)));
      }
      const sTxt = $('staminaTxt' + i);
      if (sTxt) {
        sTxt.classList.toggle('low', stamina < 32 || gbNow);
        setText(sTxt, gbNow ? '破防' : `耐力${Math.round(stamina)}`);
      }

      const cd = pv(i, P.SKILL_CD);
      const bcd1 = pv(i, P.BRANCH_CD1), bcd2 = pv(i, P.BRANCH_CD2);
      const sk = $('skillStatus' + i);
      if (sk) {
        sk.classList.remove('ult-ready');
        sk.classList.toggle('casting', state.castCallouts.some((c) => c.owner === i));
        const bcd3 = pv(i, P.BRANCH_CD3);
        if (pDashHeld(i) && !pUpHeld(i) && !pDownHeld(i)) {
          sk.classList.toggle('cd', bcd3 > 0.04);
          setText(sk, bcd3 > 0.04 ? `四技 冷却 ${bcd3.toFixed(1)}s` : '四技 就绪');
        } else if (pUpHeld(i)) {
          sk.classList.toggle('cd', bcd1 > 0.04);
          setText(sk, bcd1 > 0.04 ? `二技 冷却 ${bcd1.toFixed(1)}s` : '二技 就绪');
        } else if (pDownHeld(i)) {
          sk.classList.toggle('cd', bcd2 > 0.04);
          setText(sk, bcd2 > 0.04 ? `三技 冷却 ${bcd2.toFixed(1)}s` : '三技 就绪');
        } else if (ready) {
          sk.classList.add('ult-ready');
          sk.classList.remove('cd');
          setText(sk, '奥义 就绪');
        } else if (cd > 0.04) {
          sk.classList.add('cd');
          setText(sk, `技能 冷却 ${cd.toFixed(1)}s`);
        } else {
          sk.classList.remove('cd');
          setText(sk, '技能 就绪');
        }
      }
      // 七宗罪援助冷却/召唤中/在场状态同步（底部徽标 + 手机方向十字中央援助键）。
      if (typeof wasm.get_assist === 'function') {
        const aSel = Math.floor(wasm.get_assist(i, 1)) % 7;
        const aSn = SINS[aSel] || SINS[0];
        const aCd = wasm.get_assist(i, 8);
        const aCast = wasm.get_assist(i, 10);
        const aLive = wasm.get_assist(i, 0) > 0.5;
        const chip = $('assistStatus' + i);
        if (chip) {
          chip.classList.toggle('cd', aCd > 0.05 && !aLive && aCast <= 0);
          chip.classList.toggle('live', aCast > 0 || aLive);
          setText(chip, aCast > 0 ? aSn.name + ' 结印' : (aLive ? aSn.name + ' 在场' : (aCd > 0.05 ? aSn.name + ' ' + aCd.toFixed(1) + 's' : aSn.name + ' 就绪')));
        }
        if (i === 0) {
          const asBtn = $('tbtnAssist');
          if (asBtn) {
            asBtn.classList.toggle('is-cooling', aCd > 0.05 && !aLive && aCast <= 0);
            asBtn.classList.toggle('is-live', aCast > 0 || aLive);
          }
          setText($('touchAssistSub'), aCast > 0 ? '结印' : (aLive ? '在场' : (aCd > 0.05 ? aCd.toFixed(1) + 's' : aSn.name)));
        }
      }
      // 触屏按键同步：技能冷却读秒、分支独立冷却、替身/灵爆双态按钮。
      if (i === 0) {
        const skillBtn = $('tbtnSkill');
        if (skillBtn) {
          const downHeld = state.keys.has('KeyS'), upHeld = state.keys.has('KeyW'), dashHeld = state.keys.has('KeyL');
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
        }
        const burstBtn = $('tbtnBurst');
        if (burstBtn) {
          const inStun = pv(0, P.HITSTUN) > 0.02;
          const lbReady = energy >= 40 && stamina >= 25;
          burstBtn.classList.toggle('is-ready', inStun ? subReady : lbReady);
          setText($('touchBurstLabel'), inStun ? '替身' : '灵爆');
          setText($('touchBurstSub'), inStun
            ? (subReady ? '50气' : Math.floor(energy) + '%')
            : (lbReady ? '40气' : Math.floor(energy) + '%'));
        }
      }
      const score = wasm.get_score(i);
      const pips = scorePips[i] || [];
      for (let b = 0; b < pips.length; b++) pips[b].classList.toggle('on', b < score);
    }

    const callout = $('callout');
    const banner = $('roundBanner');
    let calloutText = '';
    let isGo = false;
    let isKo = false;

    if (phase === PHASE.COUNTDOWN) {
      calloutText = String(Math.max(1, Math.ceil(countdown)));
    } else if (phase === PHASE.PLAYING && elapsed < 0.65) {
      calloutText = '开打！';
      isGo = true;
    } else if (phase === PHASE.ROUND_OVER) {
      const et = wasm.get_round_end_timer();
      if (et > 1.55) {
        calloutText = wasm.get_round_reason() === 0 ? 'K.O.!' : 'TIME UP';
        isGo = true;
        isKo = true;
      }
    }

    if (calloutText) {
      banner.classList.remove('show');
      if (state.lastCalloutText !== calloutText) {
        callout.className = 'callout show' + (isGo ? ' go' : '') + (isKo ? ' ko' : '');
        setText(callout, calloutText);
        if (!isGo) audio.play('tick');
        state.lastCalloutText = calloutText;
        callout.style.animation = 'none';
        void callout.offsetWidth;
        callout.style.animation = '';
      }
    } else if (state.lastCalloutText !== '') {
      state.lastCalloutText = '';
      callout.className = 'callout';
    }

    if (phase === PHASE.ROUND_OVER && !calloutText) {
      const rw = wasm.get_round_winner();
      const reason = wasm.get_round_reason();
      const s0 = wasm.get_score(0), s1 = wasm.get_score(1);
      const reasonText = reason === 0 ? 'K.O. 击倒' : '时间到 · 血量领先';
      let title;
      if (state.matchMode === 'ai') {
        title = rw === 0 ? '你赢下本回合' : '电脑赢下本回合';
      } else {
        title = rw === 0 ? 'P1 赢下本回合' : 'P2 赢下本回合';
      }
      const clinched = s0 >= rules.winScore || s1 >= rules.winScore;
      setText($('roundBannerTitle'), title);
      setText($('roundBannerSub'), `${reasonText} · 比分 ${s0} : ${s1}${rules.death ? `（先胜 ${rules.winScore} 局）` : ''} · ${clinched ? '对决结束，正在结算' : '下一回合即将开始'}`);
      const widx = rw === 0 ? 0 : 1;
      banner.style.borderTopColor = GROUPS[groupOfPlayer(widx)].color;
      banner.classList.add('show');
    } else {
      banner.classList.remove('show');
    }
  }

  // ---------- 结算 ----------
  function finishMatch() {
    cancelAnimationFrame(state.raf);
    state.raf = 0;
    state.keys.clear();
    clearTouchControls();
    releaseWakeLock();
    const winner = wasm.get_winner();
    const s0 = wasm.get_score(0), s1 = wasm.get_score(1);
    const total = wasm.get_total_time();
    const rounds = wasm.get_round();
    const picks = [state.matchPicks[0], state.matchPicks[1]];
    const wcode = CHARS[picks[winner]].code;

    if (!state.matchRecorded) {
      store.plays = (store.plays || 0) + 1;
      store.wins = store.wins || {};
      store.wins[wcode] = (store.wins[wcode] || 0) + 1;
      store.lastPicks = [picks[0], picks[1]];
      store.lastMode = state.matchMode;
      saveStore();
      state.matchRecorded = true;
    }

    state.result = {
      winner, scores: [s0, s1], total, rounds, picks,
      mode: state.matchMode, winsForWinner: store.wins[wcode] || 1,
      rules: state.matchRules || activeRules(),
    };
    state.paused = false;
    $('pausePanel').hidden = true;
    setScreen('result');
    renderResult();
    audio.play('win');
    announce(`${CHARS[picks[winner]].code} ${CHARS[picks[winner]].name} 胜出，比分 ${s0} 比 ${s1}`);
  }

  function renderResult() {
    const r = state.result;
    if (!r) return;
    const w = r.winner;
    const wMeta = CHARS[r.picks[w]];
    const sideLabel = (i) => i === 0 ? 'P1' : (r.mode === 'ai' ? '电脑' : 'P2');

    $('resultTitle').innerHTML = `<span>${wMeta.code}</span> 胜出`;
    const ruleNote = r.rules && r.rules.death
      ? ` · 死斗 ${r.rules.maxHp} 血 · ${ROUND_NAMES[r.rules.rounds] || r.rules.rounds + ' 局'}`
      : '';
    setText($('resultSub'), `${wMeta.name} · ${sideLabel(w)} 拿下本场${ruleNote}`);
    setText($('resultScore0'), r.scores[0]);
    setText($('resultScore1'), r.scores[1]);
    setText($('resultTime'), formatTime(r.total));
    setText($('resultRounds'), `${r.rounds} 回合`);
    setText($('resultWins'), `${r.winsForWinner} 胜`);

    for (let i = 0; i < 2; i++) {
      const type = r.picks[i];
      const meta = CHARS[type];
      const g = GROUPS[groupIndexForType(type)];
      const slot = $('resultSlot' + i);
      const isWinner = i === w;
      slot.classList.toggle('is-winner', isWinner);
      slot.classList.toggle('is-loser', !isWinner);
      slot.style.setProperty('--g', g.color);
      slot.style.setProperty('--g-soft', g.soft);
      setText($('resultFlag' + i), sideLabel(i));
      setText($('resultBadge' + i), isWinner ? 'WINNER' : '惜败');
      const img = $('resultImg' + i);
      img.src = CHAR_SRC[type];
      img.alt = meta.code + ' ' + meta.name;
      setSpriteFacing(img, type, i === 0);
      setText($('resultCode' + i), meta.code);
      setText($('resultName' + i), meta.name);
    }

    const layer = $('resultConfetti');
    layer.innerHTML = '';
    if (!reduceMotion) {
      const wg = GROUPS[groupIndexForType(r.picks[w])];
      const cols = [wg.color, COLORS.brass, COLORS.brassHi, COLORS.red, COLORS.cream, COLORS.slate];
      for (let i = 0; i < 18; i++) {
        const s = document.createElement('i');
        s.className = 'confetti';
        s.style.left = `${4 + Math.random() * 92}%`;
        s.style.background = cols[i % cols.length];
        const sz = 5 + Math.floor(Math.random() * 3);
        s.style.width = `${sz}px`; s.style.height = `${sz}px`;
        s.style.animation = `confettiFall ${(1.7 + Math.random() * 1.1).toFixed(2)}s steps(14) ${(Math.random() * 0.6).toFixed(2)}s forwards`;
        layer.appendChild(s);
      }
    }
  }

  function fullscreenSupported() {
    const de = document.documentElement;
    return !!(de && (de.requestFullscreen || de.webkitRequestFullscreen));
  }

  function syncFullscreenLabel() {
    const btn = $('btnFullscreen');
    if (!btn) return;
    btn.hidden = !(isTouchMode() && fullscreenSupported());
    setText(btn, document.fullscreenElement ? '退出全屏' : '全屏');
  }

  async function toggleFullscreen() {
    const de = document.documentElement;
    const inFs = !!(document.fullscreenElement || document.webkitFullscreenElement);
    try {
      if (inFs) {
        const exit = document.exitFullscreen || document.webkitExitFullscreen;
        if (exit) { try { await exit.call(document); } catch (_) { exit.call(document); } }
      } else {
        const req = de.requestFullscreen || de.webkitRequestFullscreen;
        if (req) {
          // 先按最简签名调用，部分 WebView 收到额外参数会直接拒绝；失败再带 navigationUI 重试。
          try { await req.call(de); }
          catch (_) { try { await req.call(de, { navigationUI: 'hide' }); } catch (__) { /* 忽略不支持的调用签名 */ } }
        }
        // 横屏锁定与唤醒锁在部分 WebView 上会挂起 Promise 或拒绝，统一 fire-and-forget，不阻塞主流程。
        try {
          if (screen.orientation && screen.orientation.lock) {
            const p = screen.orientation.lock('landscape');
            if (p && typeof p.catch === 'function') p.catch(() => {});
          }
        } catch (_) { /* 横屏锁定仅部分浏览器支持 */ }
        acquireWakeLock();
      }
    } catch (_) { /* 不支持全屏或被拒绝时保持当前布局 */ }
    // 进出全屏后重置帧计时，避免长间隔被当成一帧大跳。
    state.lastFrame = performance.now();
    state.acc = 0;
    syncFullscreenLabel();
    setTimeout(() => {
      syncDeviceUI();
      if (state.screen === 'battle') resizeArena();
    }, 100);
  }

  // 触屏按键：pointerId -> 键盘 code 复用同一套状态，天然支持多指同时按住（方向 + 攻击）。
  function bindTouchControls() {
    $$('.tbtn[data-touch]').forEach((btn) => {
      const code = btn.dataset.touch;
      const release = (e) => {
        const id = e && typeof e.pointerId === 'number' ? e.pointerId : null;
        if (id !== null && activeTouches.has(id)) activeTouches.delete(id);
        else {
          Array.from(activeTouches.entries()).forEach(([pid, c]) => { if (c === code) activeTouches.delete(pid); });
        }
        let still = false;
        activeTouches.forEach((c) => { if (c === code) still = true; });
        if (!still) {
          state.keys.delete(code);
          btn.classList.remove('is-down');
        }
      };
      btn.addEventListener('pointerdown', (e) => {
        if (state.screen !== 'battle' || state.paused) return;
        e.preventDefault();
        audio.unlock();
        if (btn.setPointerCapture) { try { btn.setPointerCapture(e.pointerId); } catch (_) { /* 忽略捕获失败 */ } }
        activeTouches.set(e.pointerId, code);
        tapLatch.add(code);
        state.keys.add(code);
        btn.classList.add('is-down');
      });
      btn.addEventListener('pointerup', release);
      btn.addEventListener('pointercancel', release);
      btn.addEventListener('lostpointercapture', release);
      btn.addEventListener('contextmenu', (e) => e.preventDefault());
    });
    const deck = $('touchDeck');
    if (deck) {
      deck.addEventListener('contextmenu', (e) => e.preventDefault());
      deck.addEventListener('dragstart', (e) => e.preventDefault());
    }
  }

  // ---------- 事件绑定与启动 ----------
  function bindEvents() {
    $$('.js-home-link').forEach((b) => b.addEventListener('click', () => { audio.play('click'); goHome(); }));
    $$('.js-sound-toggle').forEach((b) => b.addEventListener('click', () => {
      store.muted = !store.muted;
      saveStore();
      audio.setMuted(store.muted);
      syncMuteUI();
      if (!store.muted) audio.play('click');
    }));
    window.addEventListener('pointerdown', () => audio.unlock(), { passive: true });
    window.addEventListener('keydown', () => audio.unlock(), { passive: true });

    $('btnQuickStart').addEventListener('click', () => { audio.play('click'); openSelect(isTouchMode() ? 'ai' : '2p'); });
    $('btnSoloStart').addEventListener('click', () => { audio.play('click'); openSelect(isTouchMode() ? '2p' : 'ai'); });
    $('btnNetStart').addEventListener('click', () => { audio.play('click'); openSelect('net'); });
    bindTouchControls();

    $$('.seg-btn').forEach((b) => b.addEventListener('click', () => {
      state.mode = b.dataset.mode === 'ai' ? 'ai' : b.dataset.mode === 'net' ? 'net' : '2p';
      selectWarn = '';
      store.lastMode = state.mode;
      saveStore();
      audio.play('click');
      renderSelect();
    }));

    for (let i = 0; i < 2; i++) {
      const el = $('dossier' + i);
      el.addEventListener('click', () => {
        if (state.mode === 'net' && state.net.connected && i !== state.net.localSide) return;
        state.active = i;
        selectWarn = '';
        audio.play('click');
        renderSelect();
      });
      el.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); el.click(); }
      });
    }

    $('roster').addEventListener('click', (e) => {
      const card = e.target.closest ? e.target.closest('.roster-card') : null;
      if (!card) return;
      chooseType(Number(card.dataset.type));
    });
    $('btnRandomPick').addEventListener('click', () => { randomPick(); });
    $$('.pick-filter-btn').forEach((b) => b.addEventListener('click', () => {
      const f = b.dataset.filter;
      state.pickFilter = f === 'mbti' || f === 'zodiac' ? f : 'all';
      selectWarn = '';
      audio.play('click');
      renderSelect();
    }));
    const assistPicker = $('assistPicker');
    if (assistPicker) assistPicker.addEventListener('click', (e) => {
      const card = e.target.closest ? e.target.closest('.sin-card') : null;
      if (!card) return;
      const side = Number(card.dataset.side);
      if (state.mode === 'net' && state.net.connected && side !== state.net.localSide) return;
      chooseAssist(side, Number(card.dataset.sin));
    });
    const stageBtns = $('stageBtns');
    if (stageBtns) {
      stageBtns.addEventListener('click', (e) => {
        const btn = e.target.closest ? e.target.closest('.stage-btn') : null;
        if (!btn) return;
        const id = clamp(Number(btn.dataset.stage) || 0, 0, STAGE_DEFS.length - 1);
        state.stage = id;
        store.stage = id;
        saveStore();
        if (state.mode === 'net' && state.net.connected) netSend({ t: 'stage', id });
        audio.play('click');
        renderStagePicker();
      });
    }
    $('btnBackHome').addEventListener('click', () => { audio.play('click'); goHome(); });
    const deathBar = $('deathBar');
    if (deathBar) deathBar.addEventListener('click', (e) => {
      const btn = e.target.closest ? e.target.closest('button') : null;
      if (!btn || btn.disabled) return;
      const map = { btnDeathToggle: 'toggle', btnHpMinus: 'hp-', btnHpPlus: 'hp+', btnRoundsMinus: 'rounds-', btnRoundsPlus: 'rounds+' };
      const act = map[btn.id];
      if (act) changeDeathCfg(act);
    });
    $('btnFight').addEventListener('click', () => {
      audio.play('click');
      if (state.mode === 'net') {
        if (!state.net.connected) { netStatusMsg('还没联机：先点「创建房间」或「搜索房间」。'); return; }
        if (state.net.role === 'guest') { netStatusMsg('等待房主开局…'); return; }
        const seed = (((Date.now() & 0xffffffff) ^ Math.floor(Math.random() * 0xffffffff)) >>> 0) || 1;
        const rules = activeRules();
        netSend({ t: 'start', picks: [state.picks[0], state.picks[1]], assists: [state.assists[0], state.assists[1]], stage: state.stage, seed, rules });
        startMatch(state.picks, 'net', { seed, rules });
        return;
      }
      startMatch(state.picks, state.mode, { rules: activeRules() });
    });
    const btnNetDisconnect = $('btnNetDisconnect');
    if (btnNetDisconnect) btnNetDisconnect.addEventListener('click', () => { audio.play('click'); netDisconnect(false); });
    const btnRoomCreate = $('btnRoomCreate');
    if (btnRoomCreate) btnRoomCreate.addEventListener('click', () => { audio.play('click'); netRoomCreate(); });
    const btnRoomSearch = $('btnRoomSearch');
    if (btnRoomSearch) btnRoomSearch.addEventListener('click', () => { audio.play('click'); netRoomSearch(); });
    const btnRoomsRefresh = $('btnRoomsRefresh');
    if (btnRoomsRefresh) btnRoomsRefresh.addEventListener('click', () => { audio.play('click'); netRoomSearch(); });
    const btnRoomsClose = $('btnRoomsClose');
    if (btnRoomsClose) btnRoomsClose.addEventListener('click', () => {
      audio.play('click');
      netSearchStop();
      const rp = $('netRooms'); if (rp) rp.hidden = true;
      if (!state.net.connected && !state.net.role) { netBadge('未连接', ''); netStatusMsg('已关闭房间列表，可重新「创建房间」或「搜索房间」。'); }
    });
    const netRoomList = $('netRoomList');
    if (netRoomList) netRoomList.addEventListener('click', (e) => {
      const btn = e.target.closest ? e.target.closest('[data-join]') : null;
      if (!btn) return;
      audio.play('click');
      netRoomJoin(btn.dataset.join);
    });
    $('btnHostCreate').addEventListener('click', () => { audio.play('click'); netManualHostCreate(); });
    $('btnGuestJoin').addEventListener('click', () => { audio.play('click'); netManualGuestJoin(); });
    $('btnHostAccept').addEventListener('click', () => { audio.play('click'); netManualHostAccept(); });

    $('btnPause').addEventListener('click', () => { audio.play('click'); togglePause(); });
    $('btnResume').addEventListener('click', () => { audio.play('click'); togglePause(false); });
    $('btnPauseQuit').addEventListener('click', () => { audio.play('click'); goHome(); });
    $('btnQuit').addEventListener('click', () => { audio.play('click'); goHome(); });
    $('btnFullscreen').addEventListener('click', () => { audio.play('click'); toggleFullscreen(); });
    document.addEventListener('fullscreenchange', () => {
      syncFullscreenLabel();
      syncDeviceUI();
      setTimeout(() => { if (state.screen === 'battle') resizeArena(); }, 60);
    });

    $('btnRematch').addEventListener('click', () => {
      if (!state.result) return;
      audio.play('click');
      if (state.result.mode === 'net') {
        if (!state.net.connected || state.net.role !== 'host') return;
        const seed = (((Date.now() & 0xffffffff) ^ Math.floor(Math.random() * 0xffffffff)) >>> 0) || 1;
        const rules = normalizeMatchRules(state.matchRules || state.result.rules || activeRules());
        netSend({ t: 'start', picks: state.result.picks, assists: [state.assists[0], state.assists[1]], stage: state.stage, seed, rules });
        startMatch(state.result.picks, 'net', { seed, rules });
        return;
      }
      startMatch(state.result.picks, state.result.mode, { rules: state.matchRules || activeRules() });
    });
    $('btnReselect').addEventListener('click', () => {
      audio.play('click');
      openSelect(state.result ? state.result.mode : state.matchMode, state.result ? state.result.picks : state.matchPicks);
    });
    $('btnResultHome').addEventListener('click', () => { audio.play('click'); goHome(); });

    window.addEventListener('keydown', (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (state.screen === 'select') {
        if (!wasm) return;
        if (e.code === 'KeyQ') {
          e.preventDefault();
          const netSide = state.mode === 'net' && state.net.connected ? state.net.localSide : 0;
          if (!e.repeat) chooseAssist(netSide, state.assists[netSide] + (e.shiftKey ? -1 : 1));
          return;
        }
        if (e.code === 'Digit7' || e.code === 'Numpad7' || e.code === 'Digit9' || e.code === 'Numpad9') {
          e.preventDefault();
          const netSide = state.mode === 'net' && state.net.connected ? state.net.localSide : 1;
          if (!e.repeat) chooseAssist(netSide, state.assists[netSide] + 1);
          return;
        }
        const moves = {
          KeyW: [0, -1, 0], KeyS: [0, 1, 0], KeyA: [0, 0, -1], KeyD: [0, 0, 1],
          ArrowUp: [1, -1, 0], ArrowDown: [1, 1, 0], ArrowLeft: [1, 0, -1], ArrowRight: [1, 0, 1],
        };
        const mv = moves[e.code];
        if (mv) {
          e.preventDefault();
          moveCursor(mv[0], mv[1], mv[2], e.repeat);
          return;
        }
        if (e.code === 'Enter' || e.code === 'NumpadEnter' || e.code === 'KeyJ' || e.code === 'Digit1' || e.code === 'Numpad1') {
          const ae = document.activeElement;
          const tag = ae && ae.tagName;
          const onDossier = ae && ae.classList && ae.classList.contains('dossier');
          if (tag === 'BUTTON' || onDossier) return;
          e.preventDefault();
          audio.play('click');
          if (state.mode === 'net') {
            if (!state.net.connected) { netStatusMsg('还没联机：先点「创建房间」或「搜索房间」。'); return; }
            if (state.net.role === 'guest') { netStatusMsg('等待房主开局…'); return; }
            const seed = (((Date.now() & 0xffffffff) ^ Math.floor(Math.random() * 0xffffffff)) >>> 0) || 1;
            const rules = activeRules();
            netSend({ t: 'start', picks: [state.picks[0], state.picks[1]], assists: [state.assists[0], state.assists[1]], stage: state.stage, seed, rules });
            startMatch(state.picks, 'net', { seed, rules });
            return;
          }
          startMatch(state.picks, state.mode, { rules: activeRules() });
        }
        return;
      }
      if (state.screen !== 'battle') return;
      if (e.code === 'Escape' || e.code === 'KeyP') {
        e.preventDefault();
        if (!e.repeat) togglePause();
        return;
      }
      if (BATTLE_KEYS.has(e.code)) {
        e.preventDefault();
        if (!state.paused) {
          if (!state.keys.has(e.code) && !e.repeat) tapLatch.add(e.code);
          state.keys.add(e.code);
        }
      }
    });
    window.addEventListener('keyup', (e) => {
      state.keys.delete(e.code);
    });
    window.addEventListener('blur', () => {
      state.keys.clear();
      clearTouchControls();
      if (state.screen === 'battle' && !state.paused) releaseInputs();
    });
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        releaseWakeLock();
        // 进入全屏期间页面可能短暂不可见，此时不按退后台误暂停，避免画面看起来“卡死”。
        if (state.screen === 'battle' && !state.paused && !document.fullscreenElement) togglePause(true, { clearKeys: true });
      } else if (state.screen === 'battle' && !state.paused) {
        acquireWakeLock();
      }
    });
    const onViewportChange = () => {
      syncDeviceUI();
      if (state.screen === 'battle') resizeArena();
      if (state.screen === 'home') renderPoster();
    };
    window.addEventListener('resize', onViewportChange);
    window.addEventListener('orientationchange', () => setTimeout(onViewportChange, 120));
    if (screen.orientation && screen.orientation.addEventListener) {
      screen.orientation.addEventListener('change', () => setTimeout(onViewportChange, 120));
    }
    if ('ResizeObserver' in window) {
      const ro = new ResizeObserver(() => {
        if (state.screen === 'battle' && !state.paused) resizeArena();
      });
      ro.observe($('stageWrap'));
    }
  }

  async function init() {
    loadStore();
    state.picks = sanitizePicks(store.lastPicks);
    state.assists = [store.assists[0], store.assists[1]];
    state.stage = clamp(Number.isInteger(store.stage) ? store.stage : 0, 0, STAGE_DEFS.length - 1);
    initSprites();
    initFrameAtlases();
    syncMuteUI();
    bindEvents();
    syncDeviceUI();
    try {
      await loadWasm();
    } catch (err) {
      const bootText = $('bootText');
      if (bootText) bootText.textContent = '加载失败，请刷新重试';
      console.error('WASM 初始化失败', err);
      return;
    }
    state.booted = true;
    // 自动化测试可通过 ?qa=1 读取只读状态；普通访问不暴露。
    if (/[?&]qa=1(?:&|$)/.test(window.location.search)) {
      window.__ARENA_QA__ = {
        wasm, state, NET, SINS, CHARS, SKILLS, TYPE_FX, SIN_SRC, GROUPS,
        drawExtraSkillObject,
        drawMotifIcon,
        drawThemedAirProjectile,
        drawGroundSkillShot,
        drawGroundSignatureBurst,
        drawThemedSkillCast,
        drawThemedMotifBurst,
        drawFrontButterflyPx,
        drawPlacedSideButterfly,
        drawChessIconPx,
        drawCakeSlicePx,
        drawDrillBitPx,
        drawRulerPx,
        drawButterflyBurst,
        AIR_MOTIFS,
        GROUND_MOTIFS,
        drawExtraFlyingBranch3,
        drawExtraFlyingSuper,
        drawExtraFlyingApex,
        drawUltMonument,
        drawExtraBurstVfx,
        drawExtraZoneVfx,
        drawJProjectile,
        drawJStrikeZone,
        drawJNormalAttackVfx,
        J_CHAIN_NAMES,
        SKILL_THIRD,
        SKILL_AIR,
        NATIVE_LEFT,
        flipForFacing,
        setSpriteFacing,
        GROUND_Y,
        STAGE_CX,
        getJSpec, getJChainLenCached,
        startMatch(picks, mode) { startMatch(picks, mode || state.matchMode || 'ai'); },
        setAssist(side, sin) { state.assists[side ? 1 : 0] = ((Number(sin) | 0) % 7 + 7) % 7; if (wasm && typeof wasm.set_assist === 'function') wasm.set_assist(side ? 1 : 0, state.assists[side ? 1 : 0]); },
        getCam() { return { x: state.camX, y: state.camY }; },
        setFreeze(v) { state.qaFreeze = !!v; if (!v) releaseInputs(); },
        snapCamera() { resetCamera(); renderArena(); },
        render() { updateHud(1 / 60); renderArena(); },
        setStage(s) {
          state.stage = (((s | 0) % 5) + 5) % 5;
          state.bgCanvas = null;
          buildStageBackground();
          wasm.set_stage(state.stage);
          state.fx.length = 0; state.rings.length = 0; state.floaters.length = 0; state.slashEchoes.length = 0;
          state.shake = 0;
          resetCamera();
          renderArena();
        },
        stepSim(seconds) {
          const dt = 1 / 120;
          const n = Math.max(1, Math.round(seconds / dt));
          for (let s = 0; s < n; s++) {
            feedInputs();
            state.tickPrev[0] = playerScreen(0);
            state.tickPrev[1] = playerScreen(1);
            wasm.tick(dt);
            handleEvents(wasm.consume_events());
            updateFx(dt * 0.5);
            checkStageReactions();
            updateCamera(dt);
          }
          checkFlashFx();
          updateHud(seconds);
          renderArena();
        },
      };
    }
    buildStageBackground();
    renderHome();
    renderPoster();
    syncDeviceUI();
    document.body.classList.add('is-ready');
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
