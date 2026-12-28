// 死斗模式端到端验证：选人页规则条（开关 / 血上限 / 结束轮次）、持久化、HUD 适配（血条/血数/回合牌/计时/比分点）、
// 无时限只以 KO 分胜负、先胜 N 局结束对决、结算文案、再战沿用规则、窄屏布局。
// 用法：node tests/deathmatch-e2e.mjs（需先在 24873 起本地静态服务）
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SHOTS = path.join(ROOT, 'tests', 'screenshots');
fs.mkdirSync(SHOTS, { recursive: true });

const URL = process.env.GAME_URL || 'http://127.0.0.1:24873/index.html?qa=1';
const PORT = 24951;
const CHROME_CANDIDATES = [
  process.env.CHROME_PATH,
  path.join(os.homedir(), 'AppData', 'Local', 'ms-playwright', 'chromium-1255', 'chrome-win64', 'chrome.exe'),
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
  'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
].filter(Boolean);

function findChrome() {
  const direct = CHROME_CANDIDATES.find((p) => fs.existsSync(p));
  if (direct) return direct;
  throw new Error('找不到 Chromium/Chrome/Edge，可设置 CHROME_PATH');
}

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
let passed = 0;
let failed = 0;
const failures = [];
function check(name, cond, detail = '') {
  if (cond) {
    passed++;
    console.log(`PASS  ${name}${detail ? '  · ' + detail : ''}`);
  } else {
    failed++;
    failures.push(name + (detail ? ` (${detail})` : ''));
    console.log(`FAIL  ${name}${detail ? '  · ' + detail : ''}`);
  }
}
function info(label, value) {
  console.log(`INFO  ${label}: ${typeof value === 'string' ? value : JSON.stringify(value)}`);
}

class CDP {
  constructor(ws) {
    this.ws = ws;
    this.id = 0;
    this.pending = new Map();
    this.handlers = [];
    ws.addEventListener('message', (ev) => {
      let msg;
      try { msg = JSON.parse(typeof ev.data === 'string' ? ev.data : String(ev.data)); } catch { return; }
      if (msg.id) {
        const p = this.pending.get(msg.id);
        if (p) {
          this.pending.delete(msg.id);
          if (msg.error) p.reject(new Error(`${p.method}: ${msg.error.message}`));
          else p.resolve(msg.result);
        }
      } else {
        for (const h of this.handlers) h(msg);
      }
    });
    ws.addEventListener('close', () => {
      for (const p of this.pending.values()) p.reject(new Error('WebSocket closed'));
      this.pending.clear();
    });
  }
  send(method, params = {}) {
    return new Promise((resolve, reject) => {
      const id = ++this.id;
      this.pending.set(id, { resolve, reject, method });
      this.ws.send(JSON.stringify({ id, method, params }));
    });
  }
  on(fn) { this.handlers.push(fn); }
}

async function waitForEndpoint() {
  for (let i = 0; i < 80; i++) {
    try {
      const res = await fetch(`http://127.0.0.1:${PORT}/json/list`);
      const list = await res.json();
      const page = list.find((t) => t.type === 'page');
      if (page && page.webSocketDebuggerUrl) return page.webSocketDebuggerUrl;
    } catch { /* retry */ }
    await sleep(150);
  }
  throw new Error('Chrome DevTools endpoint 未就绪');
}

function connectWs(url) {
  return new Promise((resolve, reject) => {
    const ws = new WebSocket(url);
    ws.addEventListener('open', () => resolve(ws), { once: true });
    ws.addEventListener('error', (e) => reject(new Error('WebSocket 连接失败: ' + (e.message || 'error'))), { once: true });
  });
}

async function main() {
  const userDir = fs.mkdtempSync(path.join(os.tmpdir(), 'mbti-arena-dm-cdp-'));
  const chromePath = findChrome();
  info('browser', chromePath);
  info('url', URL);
  const chrome = spawn(chromePath, [
    '--headless=new',
    `--remote-debugging-port=${PORT}`,
    `--user-data-dir=${userDir}`,
    '--no-first-run',
    '--no-default-browser-check',
    '--disable-gpu',
    '--disable-extensions',
    '--disable-background-timer-throttling',
    '--disable-renderer-backgrounding',
    '--disable-backgrounding-occluded-windows',
    '--hide-scrollbars',
    '--window-size=1440,900',
    'about:blank',
  ], { stdio: 'ignore' });

  const pageErrors = [];
  const runtimeErrors = [];
  let cdp;

  try {
    cdp = new CDP(await connectWs(await waitForEndpoint()));
    cdp.on((msg) => {
      const m = msg.method;
      const p = msg.params || {};
      if (m === 'Runtime.exceptionThrown') {
        const d = p.exceptionDetails || {};
        pageErrors.push((d.exception && d.exception.description) || d.text || 'exception');
      } else if (m === 'Runtime.consoleAPICalled' && p.type === 'error') {
        runtimeErrors.push((p.args || []).map((a) => a.value ?? a.description ?? '').join(' '));
      }
    });
    await cdp.send('Page.enable');
    await cdp.send('Runtime.enable');
    await cdp.send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });

    const evalJs = async (expression) => {
      const r = await cdp.send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
      if (r.exceptionDetails) {
        throw new Error('evaluate 失败: ' + ((r.exceptionDetails.exception && r.exceptionDetails.exception.description) || r.exceptionDetails.text) + ' | ' + expression.slice(0, 160));
      }
      return r.result.value;
    };
    const waitFor = async (expr, timeout = 15000, label = expr) => {
      const start = Date.now();
      while (Date.now() - start < timeout) {
        if (await evalJs(`!!(${expr})`)) return true;
        await sleep(80);
      }
      throw new Error(`等待超时: ${label}`);
    };
    const shot = async (name, fullPage = false) => {
      const params = { format: 'png', fromSurface: true };
      if (fullPage) {
        const m = await cdp.send('Page.getLayoutMetrics');
        const size = m.cssContentSize || m.contentSize;
        params.clip = { x: 0, y: 0, width: Math.ceil(size.width), height: Math.ceil(size.height), scale: 1 };
        params.captureBeyondViewport = true;
      }
      const { data } = await cdp.send('Page.captureScreenshot', params);
      fs.writeFileSync(path.join(SHOTS, name), Buffer.from(data, 'base64'));
      info('screenshot', name);
    };
    const clickSel = async (sel) => {
      const pt = await evalJs(`(() => {
        const el = document.querySelector(${JSON.stringify(sel)});
        if (!el) return null;
        el.scrollIntoView({ block: 'center', inline: 'center' });
        const r = el.getBoundingClientRect();
        return { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width, h: r.height };
      })()`);
      if (!pt || pt.w <= 0 || pt.h <= 0) throw new Error('无法点击: ' + sel + ' ' + JSON.stringify(pt));
      await cdp.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: pt.x, y: pt.y });
      await sleep(30);
      await cdp.send('Input.dispatchMouseEvent', { type: 'mousePressed', x: pt.x, y: pt.y, button: 'left', clickCount: 1 });
      await cdp.send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: pt.x, y: pt.y, button: 'left', clickCount: 1 });
      await sleep(160);
    };

    const snapDeath = () => evalJs(`(() => {
      const $ = (id) => document.getElementById(id);
      const t = (id) => ($(id) ? $(id).textContent.trim() : null);
      const dis = (id) => ($(id) ? $(id).disabled : null);
      return {
        exists: !!$('deathBar'),
        bar: $('deathBar') ? $('deathBar').className : '',
        pressed: $('btnDeathToggle') ? $('btnDeathToggle').getAttribute('aria-pressed') : null,
        sub: t('deathSub'), hp: t('deathHpVal'), rounds: t('deathRoundsVal'),
        hpMinusDis: dis('btnHpMinus'), hpPlusDis: dis('btnHpPlus'),
        rdMinusDis: dis('btnRoundsMinus'), rdPlusDis: dis('btnRoundsPlus'),
        overflow: document.documentElement.scrollWidth - window.innerWidth,
      };
    })()`);
    const snapBattle = () => evalJs(`(() => {
      const $ = (id) => document.getElementById(id);
      const t = (id) => ($(id) ? $(id).textContent.trim() : null);
      const blkOn = (id) => ($(id) ? $(id).querySelectorAll('.blk.on').length : 0);
      const pipOn = (id) => ($(id) ? $(id).querySelectorAll('i.on').length : 0);
      const pipTotal = (id) => ($(id) ? $(id).querySelectorAll('i').length : 0);
      return {
        screen: $('app').dataset.screen,
        round: t('battleRound'), timer: t('battleTimer'), status: t('fightStatus'),
        callout: t('callout'), calloutClass: $('callout').className,
        hp: [t('hpNum0'), t('hpNum1')],
        hpAria: [$('hpMeter0').getAttribute('aria-valuenow'), $('hpMeter1').getAttribute('aria-valuenow')],
        hpMax: [$('hpMeter0').getAttribute('aria-valuemax'), $('hpMeter1').getAttribute('aria-valuemax')],
        hpOn: [blkOn('hpMeter0'), blkOn('hpMeter1')],
        score: [pipOn('pips0'), pipOn('pips1')],
        pipsTotal: [pipTotal('pips0'), pipTotal('pips1')],
        hpLow: [$('hpMeter0').classList.contains('low'), $('hpMeter1').classList.contains('low')],
      };
    })()`);
    const snapResult = () => evalJs(`(() => {
      const $ = (id) => document.getElementById(id);
      const t = (id) => ($(id) ? $(id).textContent.trim() : null);
      if (!$('screen-result').classList.contains('active')) return { active: false };
      return {
        active: true, title: t('resultTitle'), sub: t('resultSub'),
        score0: t('resultScore0'), score1: t('resultScore1'), rounds: t('resultRounds'),
        slots: [$('resultSlot0').className, $('resultSlot1').className],
      };
    })()`);
    const getStore = () => evalJs(`(() => { try { return JSON.parse(localStorage.getItem('mbti-arena-pixel-v1') || 'null'); } catch (e) { return { error: String(e) }; } })()`);

    await cdp.send('Page.navigate', { url: URL });
    await waitFor(`window.__ARENA_QA__ && document.getElementById('app') && document.getElementById('app').dataset.screen === 'home'`, 20000, 'home ready');

    // ---------- 1. 选人页死斗规则条：默认关闭（标准规则） ----------
    await clickSel('#btnQuickStart');
    await waitFor(`document.getElementById('app').dataset.screen === 'select'`, 5000, 'select screen');
    await sleep(180);
    const s0 = await snapDeath();
    info('death bar default', s0);
    check('选人页出现「死斗模式」规则条，默认关闭并展示标准规则 100 血 / 三局两胜',
      s0.exists && s0.bar.includes('is-off') && s0.pressed === 'false' && s0.hp === '100' && s0.rounds === '三局两胜' && s0.sub.includes('关闭') && s0.sub.includes('100') && s0.sub.includes('60 秒') && s0.sub.includes('三局两胜'),
      JSON.stringify(s0));
    check('关闭时血上限/结束轮次步进按钮禁用', s0.hpMinusDis === true && s0.hpPlusDis === true && s0.rdMinusDis === true && s0.rdPlusDis === true, JSON.stringify({ hpM: s0.hpMinusDis, hpP: s0.hpPlusDis, rdM: s0.rdMinusDis, rdP: s0.rdPlusDis }));
    check('选人页无横向溢出（桌面 1440）', s0.overflow <= 1, `overflow=${s0.overflow}`);
    await shot('dm-01-select-off.png', true);

    // ---------- 2. 开启死斗：默认 200 血 / 五局三胜，可步进调节并持久化 ----------
    await clickSel('#btnDeathToggle');
    const s1 = await snapDeath();
    info('death bar on', s1);
    check('点击开启死斗：高亮 is-on、aria-pressed=true，默认 200 血 / 五局三胜（先胜 3 局）无时限',
      s1.bar.includes('is-on') && s1.pressed === 'true' && s1.hp === '200' && s1.rounds === '五局三胜' && s1.sub.includes('无时限') && s1.sub.includes('先胜 3 局'),
      JSON.stringify({ bar: s1.bar, hp: s1.hp, rounds: s1.rounds, sub: s1.sub }));
    check('开启后步进按钮可用', s1.hpMinusDis === false && s1.hpPlusDis === false && s1.rdMinusDis === false && s1.rdPlusDis === false, JSON.stringify({ hpM: s1.hpMinusDis, hpP: s1.hpPlusDis, rdM: s1.rdMinusDis, rdP: s1.rdPlusDis }));
    let st = await getStore();
    check('死斗配置写入本地存储', st && st.death && st.death.on === true && st.death.hp === 200 && st.death.rounds === 5, JSON.stringify(st && st.death));
    await shot('dm-02-select-on.png', true);

    await clickSel('#btnHpPlus');
    await clickSel('#btnRoundsPlus');
    const s2 = await snapDeath();
    check('步进调节：血上限 + 到 225，结束轮次 + 到 七局四胜（先胜 4 局）',
      s2.hp === '225' && s2.rounds === '七局四胜' && s2.sub.includes('先胜 4 局'), JSON.stringify({ hp: s2.hp, rounds: s2.rounds, sub: s2.sub }));
    // 下调到 25 血 / 一局定胜负用于下面的实战验证
    for (let i = 0; i < 8; i++) await clickSel('#btnHpMinus'); // 225 -> 25
    for (let i = 0; i < 3; i++) await clickSel('#btnRoundsMinus'); // 7 -> 1
    const s3 = await snapDeath();
    info('death bar tuned', s3);
    check('步进调节到最小档：25 血 / 一局定胜负（先胜 1 局），到边界后按钮禁用',
      s3.hp === '25' && s3.rounds === '一局定胜负' && s3.sub.includes('先胜 1 局') && s3.hpMinusDis === true && s3.rdMinusDis === true && s3.hpPlusDis === false,
      JSON.stringify({ hp: s3.hp, rounds: s3.rounds, hpM: s3.hpMinusDis, rdM: s3.rdMinusDis }));
    st = await getStore();
    check('调整后的配置持久化（25 血 / 1 局）', st && st.death && st.death.on === true && st.death.hp === 25 && st.death.rounds === 1, JSON.stringify(st && st.death));

    // ---------- 3. 开局：HUD 适配自定义血上限 / 无时限 / 单局结束 ----------
    await clickSel('#btnFight');
    await waitFor(`document.getElementById('app').dataset.screen === 'battle' && document.getElementById('arenaCanvas').width === 960`, 8000, 'battle screen');
    await sleep(200);
    const b0 = await snapBattle();
    info('death battle initial', b0);
    check('死斗开局 HUD：满血 25、25 格血条全亮、aria-valuemax=25、计时 --:--',
      b0.hp[0] === '25' && b0.hp[1] === '25' && b0.hpOn[0] === 25 && b0.hpOn[1] === 25 && b0.hpMax[0] === '25' && b0.hpMax[1] === '25' && b0.timer === '--:--',
      JSON.stringify({ hp: b0.hp, hpOn: b0.hpOn, hpMax: b0.hpMax, timer: b0.timer }));
    check('回合牌显示 第 1 / 1 回合，比分点按先胜 1 局生成（各 1 个）',
      b0.round.includes('第 1 / 1 回合') && b0.pipsTotal[0] === 1 && b0.pipsTotal[1] === 1 && b0.score[0] === 0 && b0.score[1] === 0,
      JSON.stringify({ round: b0.round, status: b0.status, pipsTotal: b0.pipsTotal }));
    const eng0 = await evalJs(`(() => { const q = window.__ARENA_QA__, w = q.wasm; return { hp0: w.get_player(0, 5), hp1: w.get_player(1, 5), remain: w.get_round_remaining(), rules: q.state.matchRules }; })()`);
    check('WASM 引擎按规则重置血量 25/25，死斗剩余时间 0（无时限），matchRules 已记录',
      eng0.hp0 === 25 && eng0.hp1 === 25 && eng0.remain === 0 && eng0.rules && eng0.rules.death === true && eng0.rules.maxHp === 25 && eng0.rules.winScore === 1,
      JSON.stringify(eng0));
    await shot('dm-03-battle-countdown.png', false);

    // ---------- 4. 进入对战后：无读秒倒计时；KO 才得分；先胜 1 局直接结束 ----------
    await evalJs(`window.__ARENA_QA__.setFreeze(true); window.__ARENA_QA__.stepSim(2.72);`);
    const bPlay = await snapBattle();
    info('death battle playing', bPlay);
    check('死斗开局后无 60 秒读秒：计时保持 --:--，状态栏为 死斗 25血 · 无时限 · 先胜 1 局',
      bPlay.timer === '--:--' && bPlay.status.includes('无时限') && bPlay.status.includes('先胜 1 局') && !bPlay.calloutClass.includes('show'),
      `${bPlay.timer} | ${bPlay.status}`);

    const ko = await evalJs(`(() => {
      const q = window.__ARENA_QA__, k = q.state.keys, w = q.wasm;
      let guard = 0;
      k.add('KeyD'); q.stepSim(1.02); k.delete('KeyD');
      while (w.get_phase() < 2 && guard++ < 500) {
        const dx = w.get_player(1, 0) - w.get_player(0, 0);
        if (Math.abs(dx) > 82) {
          k.add(dx > 0 ? 'KeyD' : 'KeyA'); q.stepSim(0.07); k.delete('KeyD'); k.delete('KeyA');
        } else {
          k.add('KeyJ'); q.stepSim(0.06); k.delete('KeyJ'); q.stepSim(0.13);
        }
      }
      k.delete('KeyD'); k.delete('KeyA'); k.delete('KeyJ');
      return { phase: w.get_phase(), guard, hp0: w.get_player(0, 5), hp1: w.get_player(1, 5), score: [w.get_score(0), w.get_score(1)], reason: w.get_round_reason() };
    })()`);
    info('ko result', ko);
    check('P1 把 P2 打到 0 血触发 KO：回合结束原因=K.O.，P1 得 1 分（死斗只以 KO 决胜）',
      ko.phase === 2 && ko.reason === 0 && ko.hp1 <= 0 && ko.hp0 === 25 && ko.score[0] === 1 && ko.score[1] === 0,
      JSON.stringify(ko));
    const afterKo = await snapBattle();
    check('KO 后 HUD：P2 血条清空、血数 0、P1 比分点点亮 1 个',
      afterKo.hp[1] === '0' && afterKo.hpOn[1] === 0 && afterKo.score[0] === 1 && afterKo.hpLow[1] === true,
      JSON.stringify({ hp: afterKo.hp, hpOn: afterKo.hpOn, score: afterKo.score, low: afterKo.hpLow }));
    await shot('dm-04-battle-ko.png', false);

    await evalJs(`window.__ARENA_QA__.stepSim(2.3);`);
    const engEnd = await evalJs(`(() => { const q = window.__ARENA_QA__, w = q.wasm; return { phase: w.get_phase(), score: [w.get_score(0), w.get_score(1)], winner: w.get_winner() }; })()`);
    check('一局定胜负：KO 后回合倒计时走完直接进入对决结束（MATCH_OVER），胜者 P1',
      engEnd.phase === 3 && engEnd.score[0] === 1 && engEnd.winner === 0, JSON.stringify(engEnd));
    await evalJs(`window.__ARENA_QA__.setFreeze(false);`);
    await waitFor(`document.getElementById('app').dataset.screen === 'result'`, 6000, 'result screen');
    await sleep(220);
    const res = await snapResult();
    info('death result', res);
    check('结算页：INTJ 胜出、比分 1:0、仅 1 回合，副标题标注「死斗 25 血 · 一局定胜负」',
      res.active && res.title.includes('INTJ') && res.score0 === '1' && res.score1 === '0' && res.rounds.includes('1 回合') && res.sub.includes('死斗 25 血') && res.sub.includes('一局定胜负') && res.slots[0].includes('is-winner'),
      `${res.title} | ${res.sub} | ${res.score0}:${res.score1} | ${res.rounds}`);
    await shot('dm-05-result.png', true);

    // ---------- 5. 再战沿用死斗规则 ----------
    await clickSel('#btnRematch');
    await waitFor(`document.getElementById('app').dataset.screen === 'battle'`, 6000, 'rematch battle');
    await sleep(200);
    const bRem = await snapBattle();
    check('原班再战沿用死斗规则：25 血、--:--、第 1 / 1 回合、各 1 个比分点',
      bRem.hp[0] === '25' && bRem.hp[1] === '25' && bRem.timer === '--:--' && bRem.round.includes('第 1 / 1 回合') && bRem.pipsTotal[0] === 1 && bRem.pipsTotal[1] === 1,
      JSON.stringify({ hp: bRem.hp, timer: bRem.timer, round: bRem.round }));

    // 退出本局回首页
    await clickSel('#btnPause');
    await waitFor(`document.getElementById('pausePanel').hidden === false`, 2000, 'pause panel');
    await clickSel('#btnPauseQuit');
    await waitFor(`document.getElementById('app').dataset.screen === 'home'`, 3000, 'back home');

    // ---------- 6. 关闭死斗恢复标准规则 & 手机宽度布局 ----------
    await clickSel('#btnQuickStart');
    await waitFor(`document.getElementById('app').dataset.screen === 'select'`, 5000, 'select again');
    await sleep(150);
    await clickSel('#btnDeathToggle');
    const sOff = await snapDeath();
    check('再次点击关闭死斗：回到标准展示（100 / 三局两胜）且步进禁用，本地存储同步 on=false',
      sOff.bar.includes('is-off') && sOff.pressed === 'false' && sOff.hp === '100' && sOff.rounds === '三局两胜' && sOff.sub.includes('关闭') && sOff.hpMinusDis === true && sOff.rdMinusDis === true,
      JSON.stringify(sOff));
    st = await getStore();
    check('关闭状态持久化，自定义值保留（25 / 1 局）', st.death.on === false && st.death.hp === 25 && st.death.rounds === 1, JSON.stringify(st.death));

    // 手机 390 宽：开启死斗规则条不溢出、不遮挡关键按钮
    await cdp.send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });
    await sleep(350);
    await clickSel('#btnDeathToggle');
    const sm = await evalJs(`(() => {
      const $ = (id) => document.getElementById(id);
      const bar = $('deathBar').getBoundingClientRect();
      const fight = $('btnFight').getBoundingClientRect();
      const steps = Array.from(document.querySelectorAll('.df-step')).map((b) => b.getBoundingClientRect().height);
      return {
        overflow: document.documentElement.scrollWidth - window.innerWidth,
        barW: Math.round(bar.width), barH: Math.round(bar.height), vw: window.innerWidth,
        stepMin: Math.round(Math.min(...steps)),
        fightInView: fight.bottom <= window.innerHeight && fight.top >= 0,
        hp: $('deathHpVal').textContent.trim(), rounds: $('deathRoundsVal').textContent.trim(),
        pressed: $('btnDeathToggle').getAttribute('aria-pressed'),
      };
    })()`);
    info('death bar mobile', sm);
    check('手机 390 宽：死斗规则条开启后无横向溢出、步进按钮 ≥32px、开打按钮仍在视口内',
      sm.overflow <= 1 && sm.barW <= sm.vw && sm.stepMin >= 32 && sm.fightInView && sm.pressed === 'true' && sm.hp === '25' && sm.rounds === '一局定胜负',
      JSON.stringify(sm));
    await shot('dm-06-select-mobile.png', true);

    await cdp.send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });

    check('全程无页面异常 / 控制台错误', pageErrors.length === 0 && runtimeErrors.length === 0, JSON.stringify({ pageErrors, runtimeErrors }));
  } finally {
    try { chrome.kill(); } catch { /* ignore */ }
  }

  console.log(`\nSUMMARY  passed=${passed} failed=${failed}`);
  if (failures.length) {
    console.log('FAILURES:');
    failures.forEach((f) => console.log('  - ' + f));
  }
  process.exit(failed ? 1 : 0);
}

main().catch((err) => {
  console.error('FATAL', err);
  process.exit(1);
});
