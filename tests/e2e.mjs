// 16P 人格格斗擂台 · 端到端验证脚本
// 通过 Chrome DevTools Protocol 驱动真实 Chromium，覆盖：
// 首页、选人双光标（P1 WASD / P2 方向键、禁重叠、朝向翻转）、横版格斗 2P 连段/技能/弹反/暂停、
// 原班再战、重新选人、人机模式、移动端布局与错误汇总。用法：node tests/e2e.mjs
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SHOTS = path.join(ROOT, 'tests', 'screenshots');
fs.mkdirSync(SHOTS, { recursive: true });

const URL = process.env.GAME_URL || 'http://127.0.0.1:24873/index.html';
const PORT = 24931;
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
  const root = path.join(os.homedir(), 'AppData', 'Local', 'ms-playwright');
  if (fs.existsSync(root)) {
    for (const dir of fs.readdirSync(root)) {
      if (!dir.startsWith('chromium-')) continue;
      for (const sub of ['chrome-win64', 'chrome-win']) {
        const exe = path.join(root, dir, sub, 'chrome.exe');
        if (fs.existsSync(exe)) return exe;
      }
    }
  }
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
    } catch { /* 稍后重试 */ }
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
  const userDir = fs.mkdtempSync(path.join(os.tmpdir(), 'mbti-arena-cdp-'));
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

  const runtimeErrors = [];
  const pageErrors = [];
  const logErrors = [];
  const failedRequests = [];
  const httpErrors = [];
  const reqUrl = new Map();
  let cdp;

  try {
    const wsUrl = await waitForEndpoint();
    cdp = new CDP(await connectWs(wsUrl));
    cdp.on((msg) => {
      const m = msg.method;
      const p = msg.params || {};
      if (m === 'Runtime.exceptionThrown') {
        const d = p.exceptionDetails || {};
        pageErrors.push((d.exception && d.exception.description) || d.text || 'exception');
      } else if (m === 'Runtime.consoleAPICalled' && p.type === 'error') {
        runtimeErrors.push((p.args || []).map((a) => a.value ?? a.description ?? '').join(' '));
      } else if (m === 'Log.entryAdded' && p.entry && p.entry.level === 'error') {
        if (!/favicon\.ico/.test(p.entry.url || '')) logErrors.push(`${p.entry.text} ${p.entry.url || ''}`);
      } else if (m === 'Network.requestWillBeSent') {
        reqUrl.set(p.requestId, p.request && p.request.url);
      } else if (m === 'Network.loadingFailed') {
        const u = reqUrl.get(p.requestId) || '';
        if (u && !u.includes('favicon.ico') && p.errorText !== 'net::ERR_ABORTED') {
          failedRequests.push(`${p.errorText || 'failed'} ${u.slice(0, 180)}`);
        }
      } else if (m === 'Network.responseReceived') {
        const r = p.response || {};
        if (r.status >= 400 && !(r.url || '').includes('favicon.ico')) {
          httpErrors.push(`${r.status} ${(r.url || '').slice(0, 180)}`);
        }
      }
    });
    await cdp.send('Page.enable');
    await cdp.send('Runtime.enable');
    await cdp.send('Network.enable');
    await cdp.send('Log.enable');
    await cdp.send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });

    const evalJs = async (expression) => {
      const r = await cdp.send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
      if (r.exceptionDetails) {
        throw new Error('evaluate 失败: ' + ((r.exceptionDetails.exception && r.exceptionDetails.exception.description) || r.exceptionDetails.text) + ' | ' + expression.slice(0, 120));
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
      await sleep(140);
    };

    // 死神VS火影键位：P1 = WASD + J/K/L/U/I，P2 = 方向键 + 1/2/3/4/5（含小键盘）。
    const KEY = {
      KeyW: { key: 'w', vk: 87 }, KeyA: { key: 'a', vk: 65 }, KeyS: { key: 's', vk: 83 }, KeyD: { key: 'd', vk: 68 },
      KeyJ: { key: 'j', vk: 74 }, KeyK: { key: 'k', vk: 75 }, KeyL: { key: 'l', vk: 76 },
      KeyU: { key: 'u', vk: 85 }, KeyI: { key: 'i', vk: 73 }, KeyO: { key: 'o', vk: 79 },
      ArrowUp: { key: 'ArrowUp', vk: 38 }, ArrowDown: { key: 'ArrowDown', vk: 40 },
      ArrowLeft: { key: 'ArrowLeft', vk: 37 }, ArrowRight: { key: 'ArrowRight', vk: 39 },
      Digit1: { key: '1', vk: 49 }, Digit2: { key: '2', vk: 50 }, Digit3: { key: '3', vk: 51 }, Digit4: { key: '4', vk: 52 }, Digit5: { key: '5', vk: 53 }, Digit6: { key: '6', vk: 54 },
      Numpad1: { key: '1', vk: 97 }, Numpad2: { key: '2', vk: 98 }, Numpad3: { key: '3', vk: 99 }, Numpad4: { key: '4', vk: 100 }, Numpad5: { key: '5', vk: 101 }, Numpad6: { key: '6', vk: 102 },
      Enter: { key: 'Enter', vk: 13 }, Escape: { key: 'Escape', vk: 27 }, KeyP: { key: 'p', vk: 80 },
    };
    const keyDown = async (code) => {
      const k = KEY[code];
      if (!k) throw new Error('未知按键: ' + code);
      await cdp.send('Input.dispatchKeyEvent', { type: 'keyDown', code, key: k.key, windowsVirtualKeyCode: k.vk, nativeVirtualKeyCode: k.vk });
      await sleep(30);
    };
    const keyUp = async (code) => {
      const k = KEY[code];
      if (!k) throw new Error('未知按键: ' + code);
      await cdp.send('Input.dispatchKeyEvent', { type: 'keyUp', code, key: k.key, windowsVirtualKeyCode: k.vk, nativeVirtualKeyCode: k.vk });
      await sleep(30);
    };
    const tap = async (code, hold = 55) => { await keyDown(code); await sleep(hold); await keyUp(code); };
    const holdKey = async (code, ms) => { await keyDown(code); await sleep(ms); await keyUp(code); };

    // 触屏：通过 CDP 派发真实触摸事件，支持多指同时按住（方向/上挑 + 攻击）。
    const touchPoints = new Map();
    const touchEvent = async (type) => {
      const pts = Array.from(touchPoints.entries()).map(([id, p]) => ({ x: p.x, y: p.y, id, radiusX: 6, radiusY: 6, force: 1 }));
      await cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pts });
    };
    const touchCenter = async (sel) => {
      const pt = await evalJs(`(() => {
        const el = document.querySelector(${JSON.stringify(sel)});
        if (!el) return null;
        const r = el.getBoundingClientRect();
        return { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width, h: r.height };
      })()`);
      if (!pt || pt.w <= 0 || pt.h <= 0) throw new Error('触屏按钮不可见: ' + sel);
      return pt;
    };
    const touchPress = async (id, sel) => {
      const pt = await touchCenter(sel);
      touchPoints.set(id, { x: pt.x, y: pt.y });
      await touchEvent('touchStart');
      await sleep(35);
    };
    const touchRelease = async (id) => {
      touchPoints.delete(id);
      await touchEvent('touchEnd');
      await sleep(35);
    };
    const touchTap = async (id, sel, hold = 60) => {
      await touchPress(id, sel);
      await sleep(hold);
      await touchRelease(id);
    };

    // ---------- 页面快照辅助 ----------
    const snapSelect = () => evalJs(`(() => {
      const $ = (id) => document.getElementById(id);
      const t = (id) => $(id) ? $(id).textContent.trim() : null;
      return {
        mode: document.querySelector('.seg-btn.active')?.dataset.mode,
        p1: document.querySelector('.roster-card.selected-p1')?.dataset.type,
        p2: document.querySelector('.roster-card.selected-p2')?.dataset.type,
        code0: t('pickCode0'), code1: t('pickCode1'), name0: t('pickName0'), name1: t('pickName1'),
        hint0: t('pickHint0'), hint1: t('pickHint1'),
        active0: $('dossier0').classList.contains('active'), active1: $('dossier1').classList.contains('active'),
        flip0: $('pickImg0').classList.contains('flip-x'), flip1: $('pickImg1').classList.contains('flip-x'),
        warn: $('selectNote').classList.contains('warn'), note: t('selectNote'),
        roster: document.querySelectorAll('.roster-card').length,
        selectedCount: document.querySelectorAll('.roster-card.selected-p1, .roster-card.selected-p2').length,
        stats0: document.querySelectorAll('#stats0 .stat-row').length,
        stats1: document.querySelectorAll('#stats1 .stat-row').length,
        skill0: t('skillName0'), skill1: t('skillName1'),
        desc0: t('skillDesc0'), desc1: t('skillDesc1'),
        flag1: t('pickFlag1'), role1: t('pickRole1'),
        badgeP2: document.querySelector('.roster-card.selected-p2 .rc-badge')?.textContent.trim() || '',
        title: t('selectTitle'), rosterTip: t('rosterTip'),
        overflow: document.documentElement.scrollWidth - window.innerWidth,
      };
    })()`);

    const snapBattle = () => evalJs(`(() => {
      const $ = (id) => document.getElementById(id);
      const t = (id) => $(id) ? $(id).textContent.trim() : null;
      const blkOn = (id) => $(id) ? $(id).querySelectorAll('.blk.on').length : 0;
      const pipOn = (id) => $(id) ? $(id).querySelectorAll('i.on').length : 0;
      const r = $('stageWrap').getBoundingClientRect();
      return {
        screen: $('app').dataset.screen,
        round: t('battleRound'), timer: t('battleTimer'), status: t('fightStatus'),
        callout: t('callout'), calloutClass: $('callout').className,
        banner: $('roundBanner').classList.contains('show') ? t('roundBannerTitle') : '', bannerSub: t('roundBannerSub'),
        hp: [t('hpNum0'), t('hpNum1')],
        hpAria: [$('hpMeter0').getAttribute('aria-valuenow'), $('hpMeter1').getAttribute('aria-valuenow')],
        hpOn: [blkOn('hpMeter0'), blkOn('hpMeter1')],
        energy: [t('energyLabel0'), t('energyLabel1')],
        energyAria: [$('energyMeter0').getAttribute('aria-valuenow'), $('energyMeter1').getAttribute('aria-valuenow')],
        energyOn: [blkOn('energyMeter0'), blkOn('energyMeter1')],
        skill: [t('skillStatus0'), t('skillStatus1')],
        score: [pipOn('pips0'), pipOn('pips1')],
        role1: t('hudRole1'), guide0: t('guideWrap0'), guide1: t('guideWrap1'),
        canvas: [$('arenaCanvas').width, $('arenaCanvas').height],
        stage: [Math.round(r.width), Math.round(r.height)],
        pauseHidden: $('pausePanel').hidden, pauseBtn: t('btnPause'),
      };
    })()`);

    const snapResult = () => evalJs(`(() => {
      const $ = (id) => document.getElementById(id);
      const t = (id) => $(id) ? $(id).textContent.trim() : null;
      const active = $('screen-result').classList.contains('active');
      if (!active) return { active: false };
      return {
        active: true, title: t('resultTitle'), sub: t('resultSub'),
        score0: t('resultScore0'), score1: t('resultScore1'),
        time: t('resultTime'), rounds: t('resultRounds'), wins: t('resultWins'),
        slots: [$('resultSlot0').className, $('resultSlot1').className],
        badges: [t('resultBadge0'), t('resultBadge1')],
        codes: [t('resultCode0'), t('resultCode1')],
        names: [t('resultName0'), t('resultName1')],
        flags: [t('resultFlag0'), t('resultFlag1')],
        flip: [$('resultImg0').classList.contains('flip-x'), $('resultImg1').classList.contains('flip-x')],
        confetti: $('resultConfetti').children.length,
      };
    })()`);

    const getStore = () => evalJs(`(() => { try { return JSON.parse(localStorage.getItem('mbti-arena-pixel-v1') || 'null'); } catch (e) { return { error: String(e) }; } })()`);
    const waitBattleScreen = async (timeout = 8000) => {
      await waitFor(`document.getElementById('app').dataset.screen === 'battle' && document.getElementById('arenaCanvas').width === 960 && document.getElementById('arenaCanvas').height === 540`, timeout, 'battle screen');
    };
    const waitPlayStart = async (timeout = 9000) => {
      await waitFor(`document.getElementById('app').dataset.screen === 'battle' && document.getElementById('callout').textContent.trim() === '开打！' && document.getElementById('callout').classList.contains('show')`, timeout, 'GO callout');
      await waitFor(`!document.getElementById('callout').classList.contains('show')`, 3000, 'GO callout hide');
      await waitFor(`document.getElementById('battleTimer').textContent.trim() !== '01:00'`, 3000, 'timer starts counting');
    };
    const waitResult = async (timeout = 60000) => {
      await waitFor(`document.getElementById('app').dataset.screen === 'result'`, timeout, 'result screen');
      await sleep(350);
    };
    // 让一侧靠近并连敲三段，循环直到对局结算
    const finishWith = async (moveCode, attackCode, maxIter = 36) => {
      for (let iter = 0; iter < maxIter; iter++) {
        const screen = await evalJs(`document.getElementById('app').dataset.screen`);
        if (screen === 'result') return true;
        await holdKey(moveCode, 520);
        for (let t = 0; t < 3; t++) {
          await tap(attackCode, 45);
          await sleep(180);
        }
        await sleep(120);
      }
      return (await evalJs(`document.getElementById('app').dataset.screen`)) === 'result';
    };

    // ---------- 0. 打开页面与首页 ----------
    await cdp.send('Page.navigate', { url: URL + (URL.includes('?') ? '&' : '?') + 'qa=1' });
    await waitFor(`document.readyState === 'complete' && document.body.classList.contains('is-ready')`, 20000, 'page ready');
    await evalJs(`document.fonts && document.fonts.ready ? document.fonts.ready.then(() => true) : true`);
    await waitFor(`Array.from(document.images).every((im) => im.complete && im.naturalWidth > 0)`, 20000, 'all images loaded');
    await sleep(300);
    const home0 = await evalJs(`(() => {
      const imgs = Array.from(document.querySelectorAll('.asset-pool img'));
      return {
        title: document.title,
        ready: document.body.classList.contains('is-ready'),
        screen: document.getElementById('app').dataset.screen,
        groups: document.querySelectorAll('.group-card').length,
        pool: imgs.length,
        poolSizes: Array.from(new Set(imgs.map((i) => i.naturalWidth + 'x' + i.naturalHeight))),
        broken: Array.from(document.images).filter((i) => !i.complete || i.naturalWidth === 0).length,
        overflow: document.documentElement.scrollWidth - window.innerWidth,
        poster: [document.getElementById('posterCanvas').width, document.getElementById('posterCanvas').height],
        record: document.getElementById('recordChipText').textContent.trim(),
        h1: document.querySelector('.hero-copy h1').textContent.replace(/\\s+/g, ' ').trim(),
        lead: document.querySelector('.hero-copy .lead').textContent.replace(/\\s+/g, ' ').trim(),
        homeText: document.getElementById('screen-home').textContent,
        displayFontLoaded: document.fonts ? document.fonts.check('16px "Press Start 2P"') : null,
        hintFontLoaded: document.fonts ? document.fonts.check('16px "ZCOOL QingKe HuangYou"') : null,
        cardRadius: getComputedStyle(document.getElementById('btnQuickStart')).borderRadius,
        cardBoxShadow: getComputedStyle(document.getElementById('btnQuickStart')).boxShadow,
      };
    })()`);
    info('home', { ...home0, homeText: undefined });
    check('页面加载完成且 WASM 初始化成功', home0.ready && home0.screen === 'home');
    check('35 张隐藏像素角色图（16 人格+12 星座+7 宗罪）全部加载且为 80x80', home0.pool === 35 && home0.poolSizes.length === 1 && home0.poolSizes[0] === '80x80', JSON.stringify(home0.poolSizes));
    check('页面无裂图', home0.broken === 0, `broken=${home0.broken}`);
    check('首页标题 / 海报 / 文案已切换为格斗主题', home0.h1.includes('打上擂台') && home0.poster[0] === 320 && home0.poster[1] === 180 && (home0.homeText.includes('连段') || home0.homeText.includes('奥义')) && (home0.lead.includes('血') || home0.lead.includes('格斗')), home0.h1);
    check('首页 4 个人格分组卡片已生成', home0.groups === 4);
    check('像素风直角按钮（radius=0）与实色棱线', home0.cardRadius === '0px' && home0.cardBoxShadow.includes('inset'), `${home0.cardRadius} | ${home0.cardBoxShadow}`);
    check('展示字体已生效（Press Start 2P / ZCOOL QingKe HuangYou）', home0.displayFontLoaded === true && home0.hintFontLoaded === true, `en=${home0.displayFontLoaded}, cn=${home0.hintFontLoaded}`);
    check('桌面首页无横向滚动条', home0.overflow <= 1, `overflow=${home0.overflow}`);
    await shot('01-home-desktop.png', true);
    check('初始本地记录为空', (await getStore()) === null);

    // ---------- 1. 选人页：双光标、禁重叠、朝向翻转 ----------
    await clickSel('#btnQuickStart');
    await waitFor(`document.getElementById('app').dataset.screen === 'select'`, 4000, 'select screen');
    await sleep(150);
    const sel0 = await snapSelect();
    info('select initial', sel0);
    check('选人页渲染 28 张角色卡与 4 项属性', sel0.roster === 28 && sel0.stats0 === 4 && sel0.stats1 === 4);
    check('默认红框 INTJ (P1) 与蓝框 ENFP (P2)', sel0.p1 === '0' && sel0.p2 === '7' && sel0.code0 === 'INTJ' && sel0.code1 === 'ENFP');
    check('双光标提示：WASD 控红框 / 方向键 控蓝框', sel0.hint0.includes('WASD') && sel0.hint0.includes('红框') && sel0.hint1.includes('方向键') && sel0.hint1.includes('蓝框'), `${sel0.hint0} | ${sel0.hint1}`);
    check('16 型独立技能名与说明匹配角色（INTJ 落子 / ENFP 飞盘）', sel0.skill0 === '天元落子 / 将军封盘' && sel0.skill1 === '飞盘旋风 / 巡游全场' && sel0.desc0.includes('无视格挡') && sel0.desc0.includes('将军封盘') && sel0.desc1.includes('飞盘') && sel0.desc1.includes('巡游全场'), `${sel0.skill0} | ${sel0.skill1}`);
    check('技能说明包含第二技能（INTJ 棋阵护王 / ENFP 接飞盘）', sel0.desc0.includes('棋阵护王') && sel0.desc0.includes('W/↑+U') && sel0.desc1.includes('接飞盘'), `${sel0.desc0.includes('棋阵护王')} / ${sel0.desc1.includes('接飞盘')}`);
    check('选人档案同时展示第三技能（S/↓+U：INTJ 弃子争先 / ENFP 飞扑叼球）', sel0.desc0.includes('弃子争先') && sel0.desc0.includes('S/↓+U') && sel0.desc1.includes('飞扑叼球'), `${sel0.desc0.slice(-48)}`);
    check('选人页桌面无横向溢出', sel0.overflow <= 1, `overflow=${sel0.overflow}`);
    const stage0 = await evalJs(`(() => ({
      count: document.querySelectorAll('.stage-btn').length,
      active: document.querySelector('.stage-btn.active')?.dataset.stage,
      name: document.getElementById('stagePickName').textContent.trim(),
      hint: document.getElementById('stagePickHint').textContent.trim(),
    }))()`);
    check('选人页提供 5 个擂台可选且默认人格大厅', stage0.count === 5 && stage0.active === '0' && stage0.name === '人格大厅', JSON.stringify(stage0));
    await clickSel('.stage-btn[data-stage="2"]');
    const stage2 = await evalJs(`(() => ({
      active: document.querySelector('.stage-btn.active')?.dataset.stage,
      name: document.getElementById('stagePickName').textContent.trim(),
      hint: document.getElementById('stagePickHint').textContent.trim(),
    }))()`);
    check('点击擂台切换为云上回廊并显示掩体+弹簧说明', stage2.active === '2' && stage2.name === '云上回廊' && stage2.hint.includes('掩体') && stage2.hint.includes('弹簧'), JSON.stringify(stage2));
    await clickSel('.stage-btn[data-stage="0"]');

    // P1 WASD 控红框：0 → S(4) → D(5) → W(1) → A(0)
    await tap('KeyS', 40); await sleep(70);
    let s = await snapSelect();
    check('红框按 S 下移到 ISFJ (4)', s.p1 === '4' && s.active0 === true, JSON.stringify({ p1: s.p1, active0: s.active0 }));
    await tap('KeyD', 40); await sleep(70);
    s = await snapSelect();
    check('红框按 D 右移到 ISTP (5)', s.p1 === '5' && s.hint0.includes('WASD'), `p1=${s.p1}`);
    await tap('KeyW', 40); await sleep(70);
    s = await snapSelect();
    check('红框按 W 上移到 INTP (1) 并触发左侧 INTP 翻转', s.p1 === '1' && s.code0 === 'INTP' && s.flip0 === true, `p1=${s.p1} flip0=${s.flip0}`);
    await tap('KeyA', 40); await sleep(70);
    s = await snapSelect();
    check('红框按 A 左移到 INTJ (0)（原立绘原生朝左）翻转后朝右', s.p1 === '0' && s.code0 === 'INTJ' && s.flip0 === true, `p1=${s.p1} flip0=${s.flip0}`);
    // P1 移到 6（row1 col2），然后尝试进入 P2 的 7 被挡住
    await tap('KeyS', 40); await sleep(60);
    await tap('KeyD', 40); await sleep(60);
    await tap('KeyD', 40); await sleep(70);
    s = await snapSelect();
    check('红框连续移动后到达 ENFJ (6)', s.p1 === '6', `p1=${s.p1}`);

    // P2 方向键控蓝框：初始 7；向左被红框 6 挡住；↓ 到 11，← 到 10，↑ 尝试进 6 被挡
    await tap('ArrowLeft', 40); await sleep(70);
    s = await snapSelect();
    check('蓝框按 ← 被红框占住的 ENFJ (6) 挡住', s.p2 === '7' && s.p1 === '6', `p2=${s.p2}`);
    await tap('ArrowDown', 40); await sleep(70);
    s = await snapSelect();
    check('蓝框按 ↓ 下移到 ESFJ (11)', s.p2 === '11' && s.code1 === 'ESFJ' && s.name1 === '执政官' && s.active1 === true, `p2=${s.p2}`);
    await tap('ArrowLeft', 40); await sleep(70);
    s = await snapSelect();
    check('蓝框按 ← 左移到 ESTJ (10)', s.p2 === '10' && s.code1 === 'ESTJ' && s.name1 === '总经理', `p2=${s.p2}`);
    await tap('ArrowUp', 40); await sleep(70);
    s = await snapSelect();
    check('蓝框按 ↑ 被红框占住的 ENFJ (6) 挡住', s.p2 === '10' && s.p1 === '6', `p2=${s.p2}`);
    await tap('ArrowRight', 40); await sleep(70);
    s = await snapSelect();
    check('蓝框按 → 右移到 ESFJ (11)', s.p2 === '11', `p2=${s.p2}`);

    // 鼠标点上方卡片再点头像改选；INTP 在左册应翻转，ENFP 在右册应翻转
    await clickSel('#dossier0');
    await clickSel('.roster-card[data-type="1"]');
    s = await snapSelect();
    check('点击左侧卡片再点 INTP：红框改选 INTP 且左侧朝向翻转', s.p1 === '1' && s.code0 === 'INTP' && s.flip0 === true && s.active0 === true, JSON.stringify({ p1: s.p1, flip0: s.flip0 }));
    await clickSel('.roster-card[data-type="0"]');
    s = await snapSelect();
    check('左侧再选回 INTJ：翻转朝右，红框未自动跳走', s.p1 === '0' && s.code0 === 'INTJ' && s.flip0 === true && s.active0 === true, JSON.stringify({ p1: s.p1, flip0: s.flip0 }));
    await clickSel('#dossier1');
    await clickSel('.roster-card[data-type="7"]');
    s = await snapSelect();
    check('点击右侧卡片再点 ENFP：蓝框改选 ENFP，右侧朝左翻转', s.p1 === '0' && s.p2 === '7' && s.code1 === 'ENFP' && s.flip1 === true && s.active1 === true, JSON.stringify({ p2: s.p2, flip1: s.flip1 }));

    // 全部 35 张立绘 PNG 的实测原生脸朝向回归锁（按原图像素实测：true=原生朝左，false=原生朝右；左槽朝右、右槽朝左必须翻转正确）
    const nlAudit = await evalJs(`(() => {
      const q = window.__ARENA_QA__;
      const expected = [true, true, true, true, true, false, false, false, true, false, true, true, true, false, false, false];
      while (expected.length < 35) expected.push(false);
      const mismatches = [];
      for (let t = 0; t < 35; t++) {
        if (q.NATIVE_LEFT[t] !== expected[t]) mismatches.push({ t, got: q.NATIVE_LEFT[t], exp: expected[t] });
        if (q.flipForFacing(t, true) !== expected[t] || q.flipForFacing(t, false) !== !expected[t]) {
          mismatches.push({ t, flipFnErr: true });
        }
      }
      return { mismatches };
    })()`);
    // 点击与对侧红框冲突的角色，应提示并保持原位
    await clickSel('.roster-card[data-type="0"]');
    s = await snapSelect();
    check('蓝框点红框的 INTJ 被拒绝并提示（提到红框）', s.p1 === '0' && s.p2 === '7' && s.warn === true && s.note.includes('红框') && s.note.includes('INTJ') && s.selectedCount === 2, s.note);
    await clickSel('.seg-btn[data-mode="ai"]');
    s = await snapSelect();
    check('切换人机模式后 P2 显示为电脑对手 / CPU 且选角保留', s.mode === 'ai' && s.flag1 === 'CPU' && s.role1 === '电脑对手' && s.p2 === '7' && s.title.includes('对手'), JSON.stringify({ mode: s.mode, flag1: s.flag1, title: s.title }));
    await clickSel('.seg-btn[data-mode="2p"]');
    s = await snapSelect();
    check('切回双人模式且警告清除', s.mode === '2p' && s.warn === false && s.p1 === '0' && s.p2 === '7', JSON.stringify({ mode: s.mode, warn: s.warn }));
    await shot('02-select-desktop.png', true);

    // Enter 进入战斗（先把焦点从按钮上移开）
    await evalJs(`document.activeElement && document.activeElement.blur && document.activeElement.blur()`);
    await tap('Enter', 55);
    await waitBattleScreen();

    // ---------- 2. 双人模式第一场：P1 INTJ 连段 / 技能 / 暂停 ----------
    await sleep(220);
    const b0 = await snapBattle();
    info('battle initial', b0);
    check('进入擂台：960×540 横版舞台与 16:9 比例', b0.canvas[0] === 960 && b0.canvas[1] === 540 && b0.stage[0] > 700 && Math.abs(b0.stage[0] / b0.stage[1] - 16 / 9) < 0.03, `canvas=${b0.canvas.join('x')} stage=${b0.stage.join('x')}`);
    check('HUD 初始化：双方满血 100、25 格血条、能量 0、比分 0', b0.hp[0] === '100' && b0.hp[1] === '100' && b0.hpOn[0] === 25 && b0.hpOn[1] === 25 && b0.energyOn[0] === 0 && b0.energyOn[1] === 0 && b0.score[0] === 0 && b0.score[1] === 0, JSON.stringify({ hp: b0.hp, hpOn: b0.hpOn, energyOn: b0.energyOn }));
    check('回合信息与角色身份正确', b0.round.includes('第 1 回合') && b0.role1 === 'P2' && b0.timer === '01:00', `${b0.round} | ${b0.timer}`);
    check('P1 / P2 格斗键位提示完整（死神VS火影键位）', ['A/D', 'K', 'W+J', 'S+J', '防御', 'J', 'L', 'U', 'I', 'O', '段连段', '上挑', '扫堂', '冲刺/受身', '技能', '必杀', '替身'].every((x) => b0.guide0.includes(x)) && ['←/→', '2', '↑+1', '↓+1', '↓', '1', '3', '4', '5', '6', '段连段', '上挑', '扫堂', '冲刺/受身', '技能', '必杀', '替身'].every((x) => b0.guide1.includes(x)), b0.guide1);
    check('键位提示包含新分支：冲斩 / 二技 / 三技 / 下穿', b0.guide0.includes('L+J') && b0.guide0.includes('冲斩') && b0.guide0.includes('W+U') && b0.guide0.includes('S+U') && b0.guide0.includes('S+K') && b0.guide1.includes('3+1') && b0.guide1.includes('↓+4') && b0.guide1.includes('↓+2'), `${b0.guide0.slice(0, 90)}`);
    check('开局倒计时显示 3/2/1', ['3', '2', '1'].includes(b0.callout) && b0.calloutClass.includes('show'), `callout=${b0.callout}`);
    await shot('03-battle-countdown.png', false);

    await waitPlayStart();
    const bPlay = await snapBattle();
    check('倒计时结束进入对战：出现 GO 后计时启动', bPlay.timer !== '01:00' && bPlay.status.includes('60 秒') && !bPlay.calloutClass.includes('show'), `timer=${bPlay.timer} status=${bPlay.status}`);

    // P1 右移靠近后按 J 四段连段
    await holdKey('KeyD', 1080);
    await sleep(70);
    await tap('KeyJ', 45); await sleep(190);
    await tap('KeyJ', 45); await sleep(190);
    await tap('KeyJ', 45); await sleep(190);
    await tap('KeyJ', 45);
    await sleep(520);
    const afterCombo = await snapBattle();
    info('after P1 combo', { hp: afterCombo.hp, hpOn: afterCombo.hpOn, energy: afterCombo.energy, score: afterCombo.score });
    check('P1 靠近后 J 多段连段命中：P2 掉约 19 血（连段修正）、血条方块减少', Number(afterCombo.hpAria[1]) < 82 && afterCombo.hpOn[1] < 22 && afterCombo.hpOn[1] >= 14, `hp=${afterCombo.hp[1]} on=${afterCombo.hpOn[1]}`);
    check('命中后攻击者能量累积（能量条点亮）', Number(afterCombo.energyAria[0]) > 8 && afterCombo.energyOn[0] >= 1, `${afterCombo.energy[0]} aria=${afterCombo.energyAria[0]}`);

    // 等 P2 落地恢复后，P1 先拉开距离；P2（ENFP）按 4 甩出风车旋风，P1（INTJ）按 U 放出蓝图棱镜
    await sleep(950);
    await holdKey('KeyA', 600);
    await sleep(80);
    await tap('Digit4', 45);
    await sleep(140);
    const p2Skill = await snapBattle();
    check('P2 按 4 释放专属技能「飞盘旋风」进入冷却显示', p2Skill.skill[1].includes('冷却'), p2Skill.skill[1]);
    await tap('KeyU', 45);
    await sleep(100);
    const p1Skill = await snapBattle();
    check('P1 按 U 释放专属技能「天元落子」进入冷却显示', p1Skill.skill[0].includes('冷却'), p1Skill.skill[0]);
    await shot('04-battle-play.png', false);
    await sleep(1300);
    const afterSkills = await snapBattle();
    info('after 16-type skills', { hp: afterSkills.hp, energy: afterSkills.energy, skill: afterSkills.skill });
    check('U 技能 0.75s 独立冷却在 1.3s 后已各自转完恢复就绪且对战继续', !afterSkills.skill[0].includes('冷却') && !afterSkills.skill[1].includes('冷却') && afterSkills.skill[0].includes('就绪') && afterSkills.skill[1].includes('就绪') && afterSkills.role1 === 'P2', `${afterSkills.skill[0]} | ${afterSkills.skill[1]}`);

    // P2 冲刺（Digit3）空放不应报错
    await tap('Digit3', 45);
    await sleep(220);

    // 暂停 / Esc 继续
    await sleep(450);
    const timerBeforePause = (await snapBattle()).timer;
    await clickSel('#btnPause');
    await sleep(280);
    const paused = await snapBattle();
    await sleep(750);
    const paused2 = await snapBattle();
    await shot('06-pause.png', false);
    check('点击暂停后显示暂停面板并停止计时', paused.pauseHidden === false && paused2.timer === paused.timer && paused.pauseBtn === '继续', `hidden=${paused.pauseHidden} timer ${paused.timer} -> ${paused2.timer} btn=${paused.pauseBtn}`);
    await tap('Escape', 55);
    await sleep(1100);
    const resumed = await snapBattle();
    check('按 Esc 恢复对战并继续计时', resumed.pauseHidden === true && resumed.pauseBtn === '暂停' && resumed.timer !== paused2.timer, `hidden=${resumed.pauseHidden} timer ${paused2.timer} -> ${resumed.timer}`);

    // 继续追击直到 INTJ 2:0 结束
    const finished1 = await finishWith('KeyD', 'KeyJ', 40);
    check('P1 持续追击连段后完成整场并进入结算', finished1);
    await waitResult(5000);
    const res1 = await snapResult();
    info('result 2p P1', res1);
    check('INTJ 拿下首场且比分为 2:0', res1.title.includes('INTJ') && res1.score0 === '2' && res1.score1 === '0', `${res1.title} ${res1.score0}:${res1.score1}`);
    check('结算页标注胜者与惜败，角色与朝向正确', res1.slots[0].includes('is-winner') && res1.slots[1].includes('is-loser') && res1.badges[0] === 'WINNER' && res1.badges[1] === '惜败' && res1.codes[0] === 'INTJ' && res1.codes[1] === 'ENFP' && res1.flip[0] === true && res1.flip[1] === true, JSON.stringify({ badges: res1.badges, flip: res1.flip }));
    check('结算统计展示用时、回合数与胜场', /^\d\d:\d\d$/.test(res1.time) && res1.rounds === '2 回合' && res1.wins === '1 胜', `${res1.time} | ${res1.rounds} | ${res1.wins}`);
    check('结算页有像素彩屑装饰', res1.confetti > 0, `confetti=${res1.confetti}`);
    await shot('05-result-intj.png', true);
    const store1 = await getStore();
    check('本地战绩写入：1 场、INTJ 1 胜、最近选角保存', store1 && store1.plays === 1 && store1.wins && store1.wins.INTJ === 1 && store1.lastPicks[0] === 0 && store1.lastPicks[1] === 7 && store1.lastMode === '2p', JSON.stringify(store1));

    // ---------- 3. 原班再战：P2 方向键 + 数字键/小键盘赢下比赛 ----------
    await clickSel('#btnRematch');
    await waitBattleScreen();
    await waitPlayStart();
    await tap('Digit4', 45);
    await sleep(160);
    const p2RematchSkill = await snapBattle();
    check('再战开局 P2 可按 4 释放技能', p2RematchSkill.skill[1].includes('冷却') && p2RematchSkill.role1 === 'P2', p2RematchSkill.skill[1]);
    await tap('Numpad3', 45);
    await sleep(150);
    const finished2 = await finishWith('ArrowLeft', 'Numpad1', 40);
    check('P2 方向键 + 小键盘 1 连段把 P1 击败并完成整场', finished2);
    await waitResult(5000);
    const res2 = await snapResult();
    info('result 2p P2', res2);
    check('第二场由 P2 的 ENFP 拿下且比分为 0:2', res2.title.includes('ENFP') && res2.score0 === '0' && res2.score1 === '2' && res2.slots[1].includes('is-winner'), `${res2.title} ${res2.score0}:${res2.score1}`);
    await shot('07-result-enfp.png', true);
    const store2 = await getStore();
    check('本地累计 2 场，INTJ 与 ENFP 各 1 胜', store2.plays === 2 && store2.wins.INTJ === 1 && store2.wins.ENFP === 1 && store2.lastMode === '2p', JSON.stringify(store2));

    // 重新选人保留双方角色；进入擂台后从暂停面板退出回首页
    await clickSel('#btnReselect');
    await waitFor(`document.getElementById('app').dataset.screen === 'select'`, 3000, 'reselect');
    await sleep(100);
    const reselect = await snapSelect();
    check('“重新选人”保留上一场模式与双方角色', reselect.mode === '2p' && reselect.p1 === '0' && reselect.p2 === '7', JSON.stringify({ mode: reselect.mode, p1: reselect.p1, p2: reselect.p2 }));
    await clickSel('#btnFight');
    await waitBattleScreen();
    await clickSel('#btnPause');
    await waitFor(`document.getElementById('pausePanel').hidden === false`, 2000, 'pause panel');
    await clickSel('#btnPauseQuit');
    await waitFor(`document.getElementById('app').dataset.screen === 'home'`, 3000, 'back home');
    const homeAfter = await evalJs(`({ screen: document.getElementById('app').dataset.screen, record: document.getElementById('recordChipText').textContent.trim() })`);
    check('暂停面板“退出本局”可回到首页，战绩保留', homeAfter.screen === 'home' && homeAfter.record.includes('已打 2 场'), homeAfter.record);

    // ---------- 4. 人机模式：方向键给 CPU 选角，电脑主动打完比赛 ----------
    await clickSel('#btnSoloStart');
    await waitFor(`document.getElementById('app').dataset.screen === 'select'`, 3000, 'select ai');
    await sleep(120);
    let aiSel = await snapSelect();
    check('“人机练习”入口直接进入 AI 模式选人', aiSel.mode === 'ai' && aiSel.flag1 === 'CPU' && aiSel.role1 === '电脑对手' && aiSel.hint1.includes('CPU'), JSON.stringify({ mode: aiSel.mode, flag1: aiSel.flag1, hint1: aiSel.hint1 }));
    // 蓝框从 ENFP(7) ↓ 到 ESFJ(11) ← 到 ESTJ(10)，为电脑选 ESTJ
    await tap('ArrowDown', 40); await sleep(70);
    await tap('ArrowLeft', 40); await sleep(90);
    aiSel = await snapSelect();
    check('AI 模式可用方向键移动蓝框替 CPU 选角（ENFP→ESFJ→ESTJ）', aiSel.p1 === '0' && aiSel.p2 === '10' && aiSel.code1 === 'ESTJ' && aiSel.name1 === '总经理' && aiSel.badgeP2 === 'CPU' && aiSel.hint1.includes('CPU'), JSON.stringify({ p1: aiSel.p1, p2: aiSel.p2, code1: aiSel.code1 }));
    await shot('08-select-ai.png', true);
    // 选人页按 J（P1 确定键）确认开打，不依赖按钮点击
    await evalJs(`document.activeElement && document.activeElement.blur && document.activeElement.blur()`);
    await tap('KeyJ', 55);
    await waitBattleScreen();
    check('选人页按 J（P1 确定键）可直接确认开打', (await evalJs(`document.getElementById('app').dataset.screen`)) === 'battle');
    await sleep(220);
    const aiBattle0 = await snapBattle();
    check('人机模式 HUD 与键位区显示电脑身份', aiBattle0.guide1.includes('CPU') && aiBattle0.guide1.includes('自动对战') && aiBattle0.role1 === '电脑', aiBattle0.guide1);
    await waitPlayStart();
    await sleep(2400);
    const aiBattleMid = await snapBattle();
    info('ai battle mid', { hp: aiBattleMid.hp, hpOn: aiBattleMid.hpOn, energy: aiBattleMid.energy });
    check('电脑 ESTJ 会主动进攻并打掉挂机 P1 的血量', Number(aiBattleMid.hpAria[0]) < 100 && aiBattleMid.hpOn[0] < 25, `hp0=${aiBattleMid.hp[0]} on0=${aiBattleMid.hpOn[0]}`);
    await shot('09-battle-ai.png', false);
    await waitResult(80000);
    const res3 = await snapResult();
    info('result ai', res3);
    check('电脑 ESTJ 获胜且结算页标注“电脑”', res3.title.includes('ESTJ') && (res3.flags[1] === '电脑' || res3.sub.includes('电脑')) && res3.score0 === '0' && res3.score1 === '2' && res3.slots[1].includes('is-winner'), `${res3.title} | ${res3.sub} | ${res3.score0}:${res3.score1}`);
    await shot('10-result-ai.png', true);
    const store3 = await getStore();
    check('人机胜场累计到本地战绩', store3.plays === 3 && store3.wins.ESTJ === 1 && store3.lastMode === 'ai', JSON.stringify(store3));

    await clickSel('#btnReselect');
    await waitFor(`document.getElementById('app').dataset.screen === 'select'`, 3000, 'reselect ai');
    // 专项验收：INTJ 落子 vs INFJ 提灯护盾（护盾挡弹并弹回）
    await clickSel('.seg-btn[data-mode="2p"]');
    await clickSel('#dossier1');
    await clickSel('.roster-card[data-type="4"]');
    await sleep(120);
    const infjSel = await snapSelect();
    check('选人页切到 P2 INFJ：档案显示提灯护盾技能', infjSel.p1 === '0' && infjSel.p2 === '4' && infjSel.code1 === 'INFJ' && infjSel.skill1 === '提灯引路 / 理想乡', `${infjSel.code1} ${infjSel.skill1}`);
    await clickSel('#btnFight');
    await waitBattleScreen();
    await waitPlayStart();
    await sleep(120);
    await tap('Digit4', 45); // INFJ 提灯引路：回血 + 护盾 + 提灯光弹
    await sleep(140);
    const infjCast = await snapBattle();
    check('INFJ 按 4 释放提灯引路进入冷却', infjCast.skill[1].includes('冷却'), infjCast.skill[1]);
    await tap('KeyU', 45); // INTJ 蓝图棱镜，飞向带盾的 INFJ
    await sleep(1700);
    const afterShieldReflect = await snapBattle();
    info('INFJ shield reflect', { hp: afterShieldReflect.hp, skill: afterShieldReflect.skill });
    check('INFJ 护盾弹反棱镜：INFJ 保持满血，被弹回的棱镜/提灯命中 INTJ', Number(afterShieldReflect.hpAria[1]) === 100 && Number(afterShieldReflect.hpAria[0]) < 94, `hp0=${afterShieldReflect.hp[0]} hp1=${afterShieldReflect.hp[1]}`);
    await clickSel('#btnPause');
    await waitFor(`document.getElementById('pausePanel').hidden === false`, 2000, 'pause panel shield test');
    await clickSel('#btnPauseQuit');
    await waitFor(`document.getElementById('app').dataset.screen === 'home'`, 3000, 'home from shield test');
    const chip = await evalJs(`document.getElementById('recordChipText').textContent.trim()`);
    check('首页战绩条随本地记录更新', chip.includes('已打 3 场') && chip.includes('胜场'), chip);

    // ---------- 4.5 长卷轴镜头、跳台博弈与攻击新分支（桌面 2P 确定性步进） ----------
    await clickSel('#btnQuickStart');
    await waitFor(`document.getElementById('app').dataset.screen === 'select'`, 4000, 'long-stage select');
    await clickSel('.stage-btn[data-stage="0"]');
    // 选 ISTJ 作 P2 便于区分判定：直接开当前 2P（INTJ vs INFJ）
    await clickSel('#btnFight');
    await waitBattleScreen();
    await evalJs(`window.__ARENA_QA__.setFreeze(true); window.__ARENA_QA__.stepSim(2.6);`);

    const longState = () => evalJs(`(() => {
      const q = window.__ARENA_QA__, w = q.wasm;
      return {
        x0: w.get_player(0, 0), y0: w.get_player(0, 1), x1: w.get_player(1, 0), y1: w.get_player(1, 1),
        act0: w.get_player(0, 8), st0: w.get_player(0, 11), vy0: w.get_player(0, 3),
        hp0: w.get_player(0, 5), hp1: w.get_player(1, 5),
        onG0: w.get_player(0, 36), sup0: w.get_player(0, 37),
        cd0: w.get_player(0, 17), variant0: w.get_player(0, 35),
        cam: q.getCam(), plats: (() => { const a = []; for (let i = 0; i < 8; i++) { if (w.get_platform(i, 0) < 0.5) break; a.push([w.get_platform(i, 1), w.get_platform(i, 2), w.get_platform(i, 3)]); } return a; })(),
      };
    })()`);
    const simKeys = (codes, secs) => evalJs(`(() => {
      const q = window.__ARENA_QA__, st = q.state;
      const codes = ${JSON.stringify(codes)};
      for (const c of codes) st.keys.add(c);
      q.stepSim(${secs});
      for (const c of codes) st.keys.delete(c);
    })()`);

    const ls0 = await longState();
    check('长卷轴场景有 6 座跳台、初始镜头居中 (camX≈0)', ls0.plats.length === 6 && Math.abs(ls0.cam.x) < 1, JSON.stringify({ plats: ls0.plats.length, cam: ls0.cam }));

    const clearCallout = () => evalJs(`(() => { const c = document.getElementById('callout'); if (c) c.classList.remove('show'); return true; })()`);
    const screenX0 = (s) => 480 + s.x0 - s.cam.x;

    // 向左长距离跑动：验证 camX 跟随负向卷动、主控 P1 始终在画面内（不因双人远离而双双消失）。
    await evalJs(`(() => { const q = window.__ARENA_QA__, st = q.state; st.keys.add('KeyA'); let n = 0; while (q.wasm.get_player(0, 0) > -1080 && n < 400) { q.stepSim(0.05); n++; } st.keys.delete('KeyA'); q.stepSim(0.25); q.snapCamera(); })()`);
    const lsLeft = await longState();
    await shot('15-longstage-left-camera.png', false);
    check('长卷轴远离对手时主控 P1 仍在画面内且镜头左卷', lsLeft.x0 <= -1070 && lsLeft.cam.x < -600 && screenX0(lsLeft) >= 40 && screenX0(lsLeft) <= 900,
      JSON.stringify({ x0: lsLeft.x0, camX: lsLeft.cam.x, sx0: screenX0(lsLeft) }));

    // 继续贴到最左侧物理边界 -1320，验证边界立柱与贴墙可见性。
    await evalJs(`(() => { const q = window.__ARENA_QA__, st = q.state; st.keys.add('KeyA'); let n = 0; while (q.wasm.get_player(0, 0) > -1318 && n < 200) { q.stepSim(0.05); n++; } st.keys.delete('KeyA'); q.stepSim(0.2); q.snapCamera(); })()`);
    const lsWall = await longState();
    await shot('15b-left-wall-pillar.png', false);
    check('贴到长舞台左尽头 x=-1320 且角色完整可见（不被左边界裁掉）', Math.abs(lsWall.x0 + 1320) < 2 && screenX0(lsWall) >= 20 && screenX0(lsWall) <= 120,
      JSON.stringify({ x0: lsWall.x0, camX: lsWall.cam.x, sx0: screenX0(lsWall) }));

    // 走到左低跳台 (x=-420, y=118) 正下方，K 跳起穿台落在台面上。
    await evalJs(`(() => {
      const q = window.__ARENA_QA__, w = q.wasm, st = q.state;
      q.setStage(0); q.stepSim(2.6);
      st.keys.add('KeyA');
      let n = 0;
      while (w.get_player(0, 0) > -424 && n++ < 300) q.stepSim(0.02);
      st.keys.delete('KeyA');
      q.stepSim(0.12);
    })()`);
    await simKeys(['KeyK'], 0.04);
    const platRes = await evalJs(`(() => {
      const q = window.__ARENA_QA__, w = q.wasm;
      let maxY = 0, landed = false;
      for (let i = 0; i < 30; i++) {
        q.stepSim(0.05);
        maxY = Math.max(maxY, w.get_player(0, 1));
        if (w.get_player(0, 36) > 0.5 && Math.abs(w.get_player(0, 1) - 118) < 2) { landed = true; break; }
      }
      q.snapCamera();
      return { landed, maxY, y: w.get_player(0, 1), onG: w.get_player(0, 36), x: w.get_player(0, 0) };
    })()`);
    await clearCallout();
    await sleep(120);
    await shot('16-platform-stand.png', false);
    check('浏览器内跳台穿台落地：站上 y=118 台面（on_ground=1）', platRes.landed && Math.abs(platRes.y - 118) < 2, JSON.stringify(platRes));

    // 站台上 S+K 下穿回地面。
    await simKeys(['KeyS', 'KeyK'], 0.08);
    const dropRes = await evalJs(`(() => { const q = window.__ARENA_QA__; q.stepSim(0.85); q.snapCamera(); return { y: q.wasm.get_player(0, 1), onG: q.wasm.get_player(0, 36) }; })()`);
    check('浏览器内 S+K 下穿跳台落回地面 y=0', dropRes.y < 0.5 && dropRes.onG === 1, JSON.stringify(dropRes));

    // 普通 J 一段横斩：在刀身完全展开、alpha 仍满值的瞬间抓图。
    await evalJs(`(() => { const q = window.__ARENA_QA__, w = q.wasm; q.setStage(0); q.stepSim(2.6); })()`);
    await clearCallout();
    await evalJs(`(() => {
      const q = window.__ARENA_QA__, w = q.wasm, st = q.state;
      st.keys.add('KeyD');
      let n = 0;
      while (w.get_player(1, 0) - w.get_player(0, 0) > 126 && n++ < 400) q.stepSim(0.02);
      st.keys.delete('KeyD'); q.stepSim(0.06);
    })()`);
    await simKeys(['KeyJ'], 0.025);
    const j1Res = await evalJs(`(() => {
      const q = window.__ARENA_QA__, w = q.wasm;
      for (let i = 0; i < 30 && w.get_player(0, 9) < 0.08; i++) q.stepSim(0.01);
      q.snapCamera();
      return { st: w.get_player(0, 11), act: w.get_player(0, 8), t: w.get_player(0, 9) };
    })()`);
    await sleep(100);
    await shot('22-normal-slash-j.png', false);
    check('普通 J 一段斩处于出刀动作且抓在满刃帧', j1Res.act === 1 && j1Res.st === 0, JSON.stringify(j1Res));

    // 靠近对手后 L+J 冲斩（stage 9）：抓刀芒满长瞬间，再验证命中掉血。
    await evalJs(`(() => { const q = window.__ARENA_QA__, w = q.wasm; q.setStage(0); q.stepSim(2.6); })()`);
    await clearCallout();
    await evalJs(`(() => {
      const q = window.__ARENA_QA__, w = q.wasm, st = q.state;
      st.keys.add('KeyD');
      let n = 0;
      while (w.get_player(1, 0) - w.get_player(0, 0) > 105 && n++ < 400) q.stepSim(0.02);
      st.keys.delete('KeyD'); q.stepSim(0.04);
    })()`);
    await simKeys(['KeyL', 'KeyJ'], 0.06);
    const dashRes = await evalJs(`(() => {
      const q = window.__ARENA_QA__, w = q.wasm;
      for (let i = 0; i < 60 && !(w.get_player(0, 11) === 9 && w.get_player(0, 9) >= 0.08); i++) q.stepSim(0.01);
      q.snapCamera();
      return { st: w.get_player(0, 11), act: w.get_player(0, 8), hp1: w.get_player(1, 5), t: w.get_player(0, 9) };
    })()`);
    await sleep(100);
    await shot('17-dash-slash.png', false);
    const dashHpAfter = await evalJs(`(() => { const q = window.__ARENA_QA__; q.stepSim(0.25); return q.wasm.get_player(1, 5); })()`);
    check('浏览器键盘 L+J 打出冲斩（stage 9）并命中', dashRes.st === 9 && dashRes.act === 1 && (dashRes.hp1 < 100 || dashHpAfter < 100), JSON.stringify({ ...dashRes, hpAfter: dashHpAfter }));

    // 空中 W+J 空中上挑（stage 10）：抓升弧展开瞬间。
    await evalJs(`(() => { const q = window.__ARENA_QA__; q.setStage(0); q.stepSim(2.6); })()`);
    await clearCallout();
    await evalJs(`(() => {
      const q = window.__ARENA_QA__, w = q.wasm, st = q.state;
      st.keys.add('KeyD');
      let n = 0;
      while (w.get_player(1, 0) - w.get_player(0, 0) > 95 && n++ < 400) q.stepSim(0.02);
      st.keys.delete('KeyD'); q.stepSim(0.05);
    })()`);
    await simKeys(['KeyK'], 0.04);
    await evalJs(`window.__ARENA_QA__.stepSim(0.1)`);
    await simKeys(['KeyW', 'KeyJ'], 0.04);
    const airUpRes = await evalJs(`(() => {
      const q = window.__ARENA_QA__, w = q.wasm;
      for (let i = 0; i < 40 && !(w.get_player(0, 11) === 10 && w.get_player(0, 9) >= 0.11); i++) q.stepSim(0.01);
      q.snapCamera();
      return { st: w.get_player(0, 11), vy: w.get_player(0, 3), y: w.get_player(0, 1), t: w.get_player(0, 9) };
    })()`);
    await sleep(100);
    await shot('18-air-rising-slash.png', false);
    check('浏览器键盘空中 W+J 打出空中上挑（stage 10）并自升', airUpRes.st === 10 && airUpRes.vy > 100, JSON.stringify(airUpRes));

    // S+U 第三技能（variant=2）：重开干净回合放招并截图。
    await evalJs(`(() => { const q = window.__ARENA_QA__; q.setStage(0); q.stepSim(2.6); })()`);
    await clearCallout();
    await simKeys(['KeyS', 'KeyU'], 0.06);
    const thirdRes = await evalJs(`(() => { const q = window.__ARENA_QA__; q.stepSim(0.12); q.snapCamera(); return { v: q.wasm.get_player(0, 35), cd: q.wasm.get_player(0, 41), ucd: q.wasm.get_player(0, 17), act: q.wasm.get_player(0, 8) }; })()`);
    await sleep(100);
    await shot('19-third-skill-intj.png', false);
    check('浏览器键盘 S+U 释放第三技能（variant=2 且进入独立三技冷却 branch_cd2）', thirdRes.v === 2 && thirdRes.cd > 0.4 && thirdRes.ucd < 0.05, JSON.stringify(thirdRes));

    // 幽步（W+L）与耐力条 HUD：幽腾取消后摇、扣耐力并出现青蓝耐力格减少。
    await evalJs(`(() => { const q = window.__ARENA_QA__; q.setFreeze(true); q.setStage(0); q.stepSim(2.6); })()`);
    await clearCallout();
    const ybBefore = await evalJs(`({ st: window.__ARENA_QA__.wasm.get_player(0, 39), blocks: document.getElementById('staminaMeter0').querySelectorAll('.blk').length, onBlocks: document.getElementById('staminaMeter0').querySelectorAll('.blk.on').length, aria: document.getElementById('staminaMeter0').getAttribute('aria-valuenow') })`);
    await simKeys(['KeyJ'], 0.03);
    await evalJs(`window.__ARENA_QA__.stepSim(0.12)`);
    await simKeys(['KeyW', 'KeyL'], 0.04);
    const ybAfter = await evalJs(`(() => { const q = window.__ARENA_QA__; q.stepSim(0.05); q.render(); return { action: q.wasm.get_player(0, 8), stamina: q.wasm.get_player(0, 39), stepFlash: q.wasm.get_player(0, 42), aria: document.getElementById('staminaMeter0').getAttribute('aria-valuenow'), onBlocks: document.getElementById('staminaMeter0').querySelectorAll('.blk.on').length, txt: document.getElementById('staminaTxt0').textContent }; })()`);
    check('浏览器幽步 W+L 取消普攻后摇并扣 32 耐力，耐力条 HUD 同步掉格与更新数值/aria',
      ybBefore.blocks === 20 && Number(ybBefore.aria) === 100 && ybAfter.action === 6 && ybAfter.stamina < 75 && ybAfter.aria === String(Math.round(ybAfter.stamina)) && ybAfter.onBlocks < 20 && ybAfter.txt.includes('耐力'),
      JSON.stringify({ ybBefore, ybAfter }));
    await shot('19b-youbu-stamina.png', false);
    await evalJs(`window.__ARENA_QA__.setFreeze(false)`);

    // 铜梁工坊舞台外观（传送带 + 四弹簧 + 跳台 + 工坊配色背景）截图。
    await evalJs(`(() => { const q = window.__ARENA_QA__; q.setStage(1); q.stepSim(2.6); q.state.camX = 180; q.state.camY = 0; q.render(); })()`);
    await clearCallout();
    await sleep(720);
    await evalJs(`window.__ARENA_QA__.render()`);
    await shot('20-stage1-workshop-long.png', false);

    // 工坊左侧弹簧 (wx≈-560) 与外侧跳台近景：最后一次 render 前才设 camX，避免 sleep 期间相机回中。
    await evalJs(`(() => { const q = window.__ARENA_QA__; q.state.camX = -520; q.state.camY = 0; q.render(); })()`);
    await shot('24-stage1-spring.png', false);

    // 云上回廊（青玉台面 + 掩体）与雷暴高塔（蓝紫塔台 + 跳台）截图。
    await evalJs(`(() => { const q = window.__ARENA_QA__; q.setStage(2); q.stepSim(2.6); q.state.camX = 380; q.state.camY = 0; q.render(); })()`);
    await clearCallout();
    await sleep(720);
    await evalJs(`window.__ARENA_QA__.render()`);
    await shot('23-stage2-corridor-long.png', false);

    await evalJs(`(() => { const q = window.__ARENA_QA__; q.setStage(3); q.stepSim(4.8); q.state.camX = -120; q.state.camY = 0; q.render(); })()`);
    await clearCallout();
    await sleep(720);
    await evalJs(`(() => { const q = window.__ARENA_QA__; q.state.camX = -120; q.state.camY = 0; q.render(); })()`);
    await shot('21-stage3-storm-long.png', false);

    // 退出回选人页并把舞台重置为 0，保持后续移动端测试环境干净；退出未完成对局不增加战绩场次。
    await evalJs(`window.__ARENA_QA__.setFreeze(false)`);
    await clickSel('#btnPause');
    await waitFor(`document.getElementById('pausePanel').hidden === false`, 3000, 'pause before quit longstage');
    await clickSel('#btnPauseQuit');
    await waitFor(`document.getElementById('app').dataset.screen === 'home'`, 3000, 'home after longstage');
    const storeAfterLong = await getStore();
    check('长卷轴专项测试中途退出未污染已完成的 3 场战绩', storeAfterLong && storeAfterLong.plays === 3, JSON.stringify(storeAfterLong));
    await clickSel('#btnQuickStart');
    await waitFor(`document.getElementById('app').dataset.screen === 'select'`, 3000, 'select reset stage');
    await clickSel('.stage-btn[data-stage="0"]'); // 点击即写入 localStorage.stage=0，下一步移动端 Page.navigate 会重新加载到首页。

    // ---------- 5. 移动端适配：触屏虚拟按键、触屏选人、横竖屏 ----------
    await cdp.send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });
    await cdp.send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 });
    await cdp.send('Page.navigate', { url: URL + '?qa=1' });
    await waitFor(`document.readyState === 'complete' && document.body.classList.contains('is-ready')`, 20000, 'mobile ready');
    await waitFor(`Array.from(document.images).every((im) => im.complete && im.naturalWidth > 0)`, 20000, 'mobile images');
    await evalJs(`document.fonts && document.fonts.ready ? document.fonts.ready.then(() => true) : true`);
    await sleep(300);
    const mobHome = await evalJs(`(() => {
      const $ = (id) => document.getElementById(id);
      const tip = $('homeTip').textContent.trim();
      return {
        width: innerWidth, scrollWidth: document.documentElement.scrollWidth,
        overflow: document.documentElement.scrollWidth - innerWidth,
        cols: getComputedStyle(document.querySelector('.home-grid')).gridTemplateColumns.split(' ').length,
        touchMode: document.body.classList.contains('is-touch-mode'),
        quickLabel: $('btnQuickStart').textContent.trim(),
        soloLabel: $('btnSoloStart').textContent.trim(),
        touchGuide: getComputedStyle(document.querySelector('.control-row.touch-row')).display,
        p1Guide: getComputedStyle(document.querySelector('.control-row.p1')).display,
        tipHasTouch: tip.includes('虚拟按键') && tip.includes('全屏'),
        hasQa: !!window.__ARENA_QA__,
      };
    })()`);
    info('mobile home', mobHome);
    check('手机首页无横向溢出，单列布局，自动进入触屏模式', mobHome.overflow <= 1 && mobHome.cols === 1 && mobHome.touchMode && mobHome.hasQa, JSON.stringify(mobHome));
    check('手机首页入口为「人机对战 / 双人同屏」，显示触屏说明并隐藏键盘行', mobHome.quickLabel === '人机对战' && mobHome.soloLabel === '双人同屏' && mobHome.touchGuide === 'flex' && mobHome.p1Guide === 'none' && mobHome.tipHasTouch, JSON.stringify(mobHome));
    await shot('11-home-mobile.png', true);

    await clickSel('#btnQuickStart');
    await waitFor(`document.getElementById('app').dataset.screen === 'select'`, 4000, 'mobile select');
    await sleep(220);
    const mobSel = await evalJs(`(() => {
      const $ = (id) => document.getElementById(id);
      const r = $('btnFight').getBoundingClientRect();
      return {
        overflow: document.documentElement.scrollWidth - innerWidth,
        rosterCols: getComputedStyle($('roster')).gridTemplateColumns.split(' ').length,
        roster: document.querySelectorAll('.roster-card').length,
        dossierCols: getComputedStyle(document.querySelector('.dossier-row')).gridTemplateColumns.split(' ').length,
        mode: document.querySelector('.seg-btn.active')?.dataset.mode,
        role1: $('pickRole1').textContent.trim(),
        hint0: $('pickHint0').textContent.trim(), hint1: $('pickHint1').textContent.trim(),
        tip: $('rosterTip').textContent.trim(), note: $('selectNote').textContent.trim(),
        fightVisible: r.top >= 0 && r.bottom <= innerHeight + 1,
        footerPos: getComputedStyle(document.querySelector('.select-footer')).position,
      };
    })()`);
    info('mobile select', mobSel);
    check('手机主按钮直接进入人机选人，角色图鉴 4 列（共 28 人）、档案单列且无横向溢出', mobSel.overflow <= 1 && mobSel.rosterCols === 4 && mobSel.roster === 28 && mobSel.dossierCols === 1 && mobSel.mode === 'ai' && mobSel.role1 === '电脑对手', JSON.stringify(mobSel));
    check('手机选人页显示触屏提示，底部「进入擂台」吸底常驻', mobSel.hint0.includes('选角中') && mobSel.hint1.includes('CPU') && mobSel.tip.includes('点上方') && mobSel.note.includes('进入擂台') && mobSel.footerPos === 'sticky' && mobSel.fightVisible, JSON.stringify({ hint0: mobSel.hint0, hint1: mobSel.hint1, tip: mobSel.tip, fightVisible: mobSel.fightVisible }));
    await shot('12-select-mobile.png', true);

    // 触屏改选：点蓝色 CPU 档案切换当前框，再点图鉴里的 INFJ。
    await clickSel('#dossier1');
    await clickSel('.roster-card[data-type="4"]');
    const touchPick = await evalJs(`({
      active1: document.getElementById('dossier1').classList.contains('active'),
      p2: document.querySelector('.roster-card.selected-p2')?.dataset.type,
      code1: document.getElementById('pickCode1').textContent.trim(),
      badge: document.querySelector('.roster-card.selected-p2 .rc-badge')?.textContent.trim(),
      hint0: document.getElementById('pickHint0').textContent.trim(),
      hint1: document.getElementById('pickHint1').textContent.trim(),
    })`);
    check('触屏点蓝框卡片切到 CPU，再点图鉴可改选对手', touchPick.active1 && touchPick.p2 === '4' && touchPick.code1 === 'INFJ' && touchPick.badge === 'CPU' && touchPick.hint0.includes('点此'), JSON.stringify(touchPick));

    // 人机对战：检查手机竖屏 HUD、触屏按键区与技能键。
    await clickSel('#btnFight');
    await waitBattleScreen();
    await sleep(380);
    const mobBattle = await evalJs(`(() => {
      const $ = (id) => document.getElementById(id);
      const rect = (el) => { const r = el.getBoundingClientRect(); return { l: r.left, t: r.top, r: r.right, b: r.bottom, w: r.width, h: r.height }; };
      const stage = rect($('stageWrap'));
      const deck = rect($('touchDeck'));
      const btns = Array.from(document.querySelectorAll('.tbtn[data-touch]')).map((el) => ({ code: el.dataset.touch, ...rect(el) }));
      return {
        overflow: document.documentElement.scrollWidth - innerWidth,
        screenOverflow: $('screen-battle').scrollWidth - $('screen-battle').clientWidth,
        stage, deck,
        ratio: Number((stage.w / stage.h).toFixed(3)),
        canvas: [$('arenaCanvas').width, $('arenaCanvas').height],
        hudRole1: $('hudRole1').textContent.trim(),
        guideHidden: $('guideWrap0').getBoundingClientRect().height === 0,
        deckHidden: $('touchDeck').hidden,
        deckBelowStage: deck.t >= stage.b - 1,
        btnCount: btns.length,
        btnsInside: btns.every((b) => b.l >= -1 && b.r <= innerWidth + 1 && Math.min(b.w, b.h) >= 42 && b.t >= 0 && b.b <= innerHeight + 1),
        minBtn: btns.reduce((m, b) => Math.min(m, b.w, b.h), 999),
        fullscreenVisible: $('btnFullscreen').getBoundingClientRect().height > 0 && $('btnFullscreen').textContent.trim() === '全屏',
        pauseVisible: $('btnPause').getBoundingClientRect().height > 0,
        hpBlocks: $('hpMeter0').querySelectorAll('.blk').length,
        callout: $('callout').textContent.trim(),
        touchTip: $('touchTip').textContent.trim(),
      };
    })()`);
    info('mobile portrait battle', mobBattle);
    check('手机竖屏对战：无横向溢出，16:9 舞台在触屏按键区上方，键盘说明隐藏', mobBattle.overflow <= 1 && mobBattle.screenOverflow <= 1 && mobBattle.stage.w > 250 && Math.abs(mobBattle.ratio - 16 / 9) < 0.08 && mobBattle.canvas[0] === 960 && mobBattle.canvas[1] === 540 && mobBattle.guideHidden && mobBattle.deckHidden === false && mobBattle.deckBelowStage, JSON.stringify({ overflow: mobBattle.overflow, stage: mobBattle.stage, ratio: mobBattle.ratio, guideHidden: mobBattle.guideHidden, deckHidden: mobBattle.deckHidden, deckBelowStage: mobBattle.deckBelowStage }));
    check('手机触屏按键完整：11 个按键（含中心援助键）均在视口内且边长 ≥42px，全屏/暂停可见', mobBattle.btnCount === 11 && mobBattle.btnsInside && mobBattle.minBtn >= 42 && mobBattle.fullscreenVisible && mobBattle.pauseVisible && mobBattle.hudRole1 === '电脑' && mobBattle.hpBlocks === 25, JSON.stringify({ btnCount: mobBattle.btnCount, btnsInside: mobBattle.btnsInside, minBtn: mobBattle.minBtn, hudRole1: mobBattle.hudRole1 }));
    await shot('13-battle-mobile.png', false);

    // 人机局触屏技能键：应真实释放技能并进入冷却读秒。
    await waitPlayStart();
    await evalJs(`(() => { const q = window.__ARENA_QA__, w = q.wasm; w.qa_place_player(0, -420, 0, 1); w.qa_place_player(1, 420, 0, -1); })()`);
    await touchTap(1, '#tbtnSkill');
    await sleep(220);
    const aiTouchSkill = await evalJs(`({
      cd: window.__ARENA_QA__.wasm.get_player(0, 17),
      status: document.getElementById('skillStatus0').textContent.trim(),
      sub: document.getElementById('touchSkillSub').textContent.trim(),
      cooling: document.getElementById('tbtnSkill').classList.contains('is-cooling'),
    })`);
    check('触屏「技能」键释放人格技能并显示冷却读秒', aiTouchSkill.cd > 0.2 && aiTouchSkill.status.includes('冷却') && aiTouchSkill.sub.includes('s') && aiTouchSkill.cooling, JSON.stringify(aiTouchSkill));
    await clickSel('#btnPause');
    await waitFor(`document.getElementById('pausePanel').hidden === false`, 2000, 'mobile pause');
    const pausedDeck = await evalJs(`({ pausedClass: document.getElementById('screen-battle').classList.contains('is-paused'), deckOpacity: getComputedStyle(document.getElementById('touchDeck')).opacity })`);
    check('暂停时触屏区变暗并禁用，暂停面板出现', pausedDeck.pausedClass && Number(pausedDeck.deckOpacity) < 0.6, JSON.stringify(pausedDeck));
    await clickSel('#btnPauseQuit');
    await waitFor(`document.getElementById('app').dataset.screen === 'home'`, 3000, 'home after mobile ai');

    // 双人同屏（P2 待机）下逐项验证触屏移动、转向、跳跃、防御、上挑/扫堂与多指。
    await clickSel('#btnSoloStart');
    await waitFor(`document.getElementById('app').dataset.screen === 'select'`, 3000, 'mobile select 2p');
    const sel2p = await evalJs(`({ mode: document.querySelector('.seg-btn.active')?.dataset.mode, hint1: document.getElementById('pickHint1').textContent.trim() })`);
    check('手机第二入口「双人同屏」进入 2P 选人，提示 P2 蓝框', sel2p.mode === '2p' && sel2p.hint1.includes('蓝框'), JSON.stringify(sel2p));
    await clickSel('#btnFight');
    await waitBattleScreen();
    await waitPlayStart();
    const qa = () => evalJs(`(() => {
      const w = window.__ARENA_QA__.wasm;
      return {
        x: w.get_player(0, 0), y: w.get_player(0, 1), vy: w.get_player(0, 3), facing: w.get_player(0, 4),
        hp: w.get_player(0, 5), action: w.get_player(0, 8), stage: w.get_player(0, 11),
        skillCd: w.get_player(0, 17), guard: w.get_player(0, 20),
        branchCd1: w.get_player(0, 40), branchCd2: w.get_player(0, 41), stamina: w.get_player(0, 39),
        variant: w.get_player(0, 35), awakened: w.get_player(0, 32),
        keys: Array.from(window.__ARENA_QA__.state.keys),
      };
    })()`);
    const idleWait = () => waitFor(`window.__ARENA_QA__.wasm.get_player(0, 1) <= 0.1 && window.__ARENA_QA__.wasm.get_player(0, 8) === 0`, 3000, 'P1 idle grounded');

    const x0 = (await qa()).x;
    await touchPress(1, '.tdir-right');
    await sleep(320);
    const movR = await qa();
    await touchRelease(1);
    check('触屏 ▶：向右移动且朝向朝右', movR.x > x0 + 12 && movR.facing === 1 && movR.keys.includes('KeyD'), JSON.stringify({ x0, x: movR.x, facing: movR.facing }));

    const x1 = movR.x;
    await touchPress(1, '.tdir-left');
    await sleep(320);
    const movL = await qa();
    await touchRelease(1);
    check('触屏 ◀：向左移动且朝向朝左', movL.x < x1 - 12 && movL.facing === -1 && movL.keys.includes('KeyA'), JSON.stringify({ x1, x: movL.x, facing: movL.facing }));
    await idleWait();

    await touchPress(1, '.tact-jump');
    await sleep(130);
    const jump = await qa();
    await touchRelease(1);
    check('触屏「跳跃」：起跳离地', jump.y > 2 || jump.vy < -100, JSON.stringify({ y: jump.y, vy: jump.vy }));
    await idleWait();

    await touchPress(1, '.tdir-down');
    await sleep(150);
    const guard = await qa();
    check('触屏 ▼：按住进入防御（格挡状态）', guard.guard === 1 && guard.keys.includes('KeyS'), JSON.stringify({ guard: guard.guard }));
    await touchPress(2, '.tact-atk');
    await sleep(95);
    const sweep = await qa();
    await touchRelease(2);
    await touchRelease(1);
    check('触屏多指 ▼ + 攻击：打出扫堂（stage 5）', sweep.action === 1 && sweep.stage === 5, JSON.stringify({ action: sweep.action, stage: sweep.stage }));
    await idleWait();

    await touchPress(1, '.tdir-up');
    await sleep(80);
    await touchPress(2, '.tact-atk');
    await sleep(95);
    const upper = await qa();
    await touchRelease(2);
    await touchRelease(1);
    check('触屏多指 ▲ + 攻击：打出上挑（stage 4）', upper.action === 1 && upper.stage === 4, JSON.stringify({ action: upper.action, stage: upper.stage }));
    await idleWait();

    // 触屏第二技能：按住 ▲ 再点技能，打出 W/↑+U 分支技。
    await sleep(260);
    await touchPress(1, '.tdir-up');
    await sleep(70);
    await touchPress(2, '.tact-skill');
    await sleep(110);
    const branch = await qa();
    await touchRelease(2);
    await touchRelease(1);
    check('触屏多指 ▲ + 技能：释放第二技能（variant=1 且进入二技独立冷却 branch_cd1）', branch.variant === 1 && branch.action !== 0 && branch.branchCd1 > 2 && branch.skillCd < 0.05, JSON.stringify({ action: branch.action, variant: branch.variant, branchCd1: branch.branchCd1, skillCd: branch.skillCd }));
    await sleep(200);

    // 触屏第三技能：用 set_stage(0) 重置共享冷却，按住 ▼ 再点技能 → variant=2。
    await evalJs(`(() => { const q = window.__ARENA_QA__; q.setFreeze(true); q.wasm.set_stage(0); q.stepSim(2.6); })()`);
    await touchPress(1, '.tdir-down');
    await touchPress(2, '.tact-skill');
    await sleep(80);
    const branch3 = await evalJs(`(() => { const q = window.__ARENA_QA__; q.stepSim(0.08); return { variant: q.wasm.get_player(0, 35), cd: q.wasm.get_player(0, 41), ucd: q.wasm.get_player(0, 17), act: q.wasm.get_player(0, 8), keys: Array.from(q.state.keys) }; })()`);
    await touchRelease(2);
    await touchRelease(1);
    check('触屏多指 ▼ + 技能：释放第三技能（variant=2 且进入三技独立冷却 branch_cd2）', branch3.variant === 2 && branch3.cd > 2 && branch3.ucd < 0.05, JSON.stringify(branch3));

    // 触屏 冲刺 + 攻击：打出冲斩（stage 9）。
    await evalJs(`(() => { const q = window.__ARENA_QA__; q.stepSim(0.5); q.wasm.set_stage(0); q.stepSim(2.6); })()`);
    await touchPress(1, '.tact-dash');
    await touchPress(2, '.tact-atk');
    await sleep(60);
    const touchDashSlash = await evalJs(`(() => { const q = window.__ARENA_QA__; q.stepSim(0.06); return { stage: q.wasm.get_player(0, 11), action: q.wasm.get_player(0, 8) }; })()`);
    await touchRelease(2);
    await touchRelease(1);
    check('触屏多指 冲刺 + 攻击：打出冲斩（stage 9）', touchDashSlash.action === 1 && touchDashSlash.stage === 9, JSON.stringify(touchDashSlash));
    await evalJs(`window.__ARENA_QA__.setFreeze(false)`);
    await sleep(120);

    // 手机横屏：中间舞台，两侧虚拟按键，互不遮挡且无需滚动。
    await cdp.send('Emulation.setDeviceMetricsOverride', { width: 844, height: 390, deviceScaleFactor: 2, mobile: true });
    await sleep(420);
    const land = await evalJs(`(() => {
      const $ = (id) => document.getElementById(id);
      const rect = (el) => { const r = el.getBoundingClientRect(); return { l: r.left, t: r.top, r: r.right, b: r.bottom, w: r.width, h: r.height }; };
      const stage = rect($('stageWrap')), pad = rect($('touchPad')), acts = rect($('touchActions'));
      const top = rect(document.querySelector('.battle-top')), bottom = rect(document.querySelector('.battle-bottom'));
      const btns = Array.from(document.querySelectorAll('.tbtn[data-touch]')).map(rect);
      return {
        innerWidth, innerHeight, overflow: document.documentElement.scrollWidth - innerWidth,
        scrollH: document.documentElement.scrollHeight,
        stage, pad, acts, top, bottom,
        ratio: Number((stage.w / stage.h).toFixed(3)),
        padLeft: pad.r <= stage.l + 2 && pad.l >= 0,
        actsRight: acts.l >= stage.r - 2 && acts.r <= innerWidth + 1,
        stageClear: stage.l >= 0 && stage.r <= innerWidth && stage.t >= top.b - 1 && stage.b <= bottom.t + 1 && stage.w > 300 && stage.h > 170,
        btnsInside: btns.length === 11 && btns.every((b) => b.l >= -1 && b.r <= innerWidth + 1 && b.t >= -1 && b.b <= innerHeight + 1 && Math.min(b.w, b.h) >= 38),
        minBtn: btns.reduce((m, b) => Math.min(m, b.w, b.h), 999),
        fullscreenVisible: $('btnFullscreen').getBoundingClientRect().height > 0,
      };
    })()`);
    info('mobile landscape battle', land);
    check('手机横屏：整屏无滚动，16:9 舞台居中，上下 HUD/操作栏不遮挡舞台', land.overflow <= 1 && land.scrollH <= land.innerHeight + 1 && land.stageClear && Math.abs(land.ratio - 16 / 9) < 0.06, JSON.stringify({ overflow: land.overflow, scrollH: land.scrollH, innerHeight: land.innerHeight, stage: land.stage, ratio: land.ratio }));
    check('手机横屏：方向键在舞台左侧、动作键在右侧，11 个按键均在屏内且边长 ≥38px', land.padLeft && land.actsRight && land.btnsInside && land.minBtn >= 38 && land.fullscreenVisible, JSON.stringify({ padLeft: land.padLeft, actsRight: land.actsRight, btnsInside: land.btnsInside, minBtn: land.minBtn }));
    await shot('14-battle-mobile-landscape.png', false);

    const lx0 = (await qa()).x;
    await touchPress(1, '.tdir-right');
    await sleep(240);
    const lmov = await qa();
    await touchRelease(1);
    check('手机横屏下触屏按键同样可以操控移动', lmov.x > lx0 + 8, JSON.stringify({ lx0, x: lmov.x }));

    // ---------- 5.9 差异化普通攻击（J 链）浏览器级契约与真实连按验证 ----------
    {
      const jContract = await evalJs(`(() => {
        const q = window.__ARENA_QA__, w = q.wasm, st = q.state;
        st.qaFreeze = true;
        const lenMap = [];
        let pureRanged = 0, meleeStages = 0, totalSegs = 0, mixed16 = 0, nearGtFar = 0;
        const kindSet = new Set();
        for (let t = 0; t < 16; t++) {
          const len = w.get_j_chain_len(t);
          lenMap.push(len);
          const ks = new Set();
          let near = 0, farMax = 0;
          for (let pos = 0; pos < len; pos++) {
            totalSegs++;
            const kind = w.get_j_spec(t, pos, 10);
            ks.add(kind); kindSet.add(kind);
            const reach = w.get_j_spec(t, pos, 3);
            if (reach === 0) pureRanged++;
            if (reach > 0) { meleeStages++; near += w.get_j_spec(t, pos, 4) * (kind === 2 ? w.get_j_spec(t, pos, 11) : 1); }
            else farMax = Math.max(farMax, w.get_j_spec(t, pos, 13));
          }
          if (ks.size >= 2) mixed16++;
          if (near > farMax) nearGtFar++;
        }
        const expectLen = (t) => ([1, 4, 9, 13].includes(t) ? 3 : ([3, 14, 15].includes(t) ? 5 : 4));
        const lenOk = lenMap.every((v, t) => v === expectLen(t)) && lenMap.includes(3) && lenMap.includes(4) && lenMap.includes(5);

        // 16 人每人真实连按 KeyJ（点按后充分松开，贴近玩家节奏），按段号依次确认 0..len-1 全部真实出现
        const chainResults = [];
        for (let t = 0; t < 16; t++) {
          const len = w.get_j_chain_len(t);
          st.matchPicks = [t, (t + 5) % 16];
          st.matchMode = '2p';
          w.init_match(t, (t + 5) % 16, 0, 1);
          q.setStage(0);
          q.stepSim(2.6);
          w.qa_place_player(0, -45, 0, 1);
          w.qa_place_player(1, 45, 0, -1);
          q.stepSim(0.04);
          const seen = new Set();
          for (let i = 0; i < 120 && seen.size < len; i++) {
            st.keys.clear(); st.keys.add('KeyJ'); st.keys.add('KeyD');
            q.stepSim(0.02);
            st.keys.delete('KeyJ'); st.keys.delete('KeyD');
            for (let s = 0; s < 5; s++) {
              q.stepSim(0.02);
              if (w.get_player(0, 46) > 0.5) seen.add(Math.round(w.get_player(0, 47)));
            }
          }
          // 让链尾弹体、抛物落地爆与法阵预警+激活充分结算
          q.stepSim(1.2);
          const hpLeft = w.get_player(1, 5);
          chainResults.push({ t, len, seenCount: seen.size, reachedTail: seen.has(len - 1), dmg: +(100 - hpLeft).toFixed(2) });
        }

        // INTJ 法阵终结段：预警期站在正中心不掉血，激活期命中对手掉血
        st.matchPicks = [0, 8]; st.matchMode = '2p';
        w.init_match(0, 8, 0, 1);
        q.setStage(0); q.stepSim(2.6);
        w.qa_place_player(0, -280, 0, 1);
        w.qa_place_player(1, 40, 0, -1);
        q.stepSim(0.05);
        let casted = false;
        for (let i = 0; i < 120 && !casted; i++) {
          st.keys.clear(); st.keys.add('KeyJ'); st.keys.add('KeyD');
          q.stepSim(0.02);
          st.keys.delete('KeyJ'); st.keys.delete('KeyD');
          q.stepSim(0.06);
          for (let k = 0; k < 40; k++) {
            if (w.get_projectile(k, 0) > 0.5 && Math.round(w.get_projectile(k, 8)) === 7 && w.get_projectile(k, 16) > 0.5) casted = true;
          }
        }
        st.keys.clear();
        let zSlot = -1;
        for (let k = 0; k < 40; k++) if (w.get_projectile(k, 0) > 0.5 && Math.round(w.get_projectile(k, 8)) === 7) { zSlot = k; break; }
        let zoneOk = false, zoneInfo = { zSlot, casted };
        if (zSlot >= 0) {
          const zx = w.get_projectile(zSlot, 1), warn = w.get_projectile(zSlot, 14);
          const hpAtCast = w.get_player(1, 5);
          let hpDuringWarnMin = hpAtCast;
          for (let i = 0; i < 600; i++) {
            q.stepSim(1 / 240);
            if (w.get_projectile(zSlot, 0) < 0.5) break;
            const ageNow = w.get_projectile(zSlot, 12);
            if (ageNow < warn - 0.005) w.qa_place_player(1, zx, 0, -1);
            hpDuringWarnMin = Math.min(hpDuringWarnMin, w.get_player(1, 5));
            if (ageNow >= warn - 0.005) break;
          }
          const hpWarnEnd = w.get_player(1, 5);
          for (let i = 0; i < 160; i++) {
            if (w.get_projectile(zSlot, 0) < 0.5) break;
            q.stepSim(1 / 240);
            const ageNow = w.get_projectile(zSlot, 12);
            if (ageNow < warn + 0.2) w.qa_place_player(1, zx, 0, -1);
          }
          const hpActiveEnd = w.get_player(1, 5);
          zoneInfo = { warn: +warn.toFixed(3), hpAtCast: +hpAtCast.toFixed(2), hpDuringWarnMin: +hpDuringWarnMin.toFixed(2), hpWarnEnd: +hpWarnEnd.toFixed(2), hpActiveEnd: +hpActiveEnd.toFixed(2), style: Math.round(w.get_projectile(zSlot, 13)) };
          zoneOk = hpDuringWarnMin >= hpAtCast - 0.01 && hpWarnEnd >= hpAtCast - 0.01 && hpActiveEnd < hpWarnEnd - 0.5 && zoneInfo.style === 101;
        }

        // 恢复常规舞台
        st.matchPicks = [0, 7];
        w.init_match(0, 7, 0, 1);
        q.setStage(0); q.stepSim(2.6);
        st.keys.clear();
        q.setFreeze(false);
        q.render();

        return { lenOk, lenMap, totalSegs, pureRanged, meleeStages, kindCount: kindSet.size, mixed16, nearGtFar, chainResults, zoneOk, zoneInfo };
      })()`);
      check('J 链浏览器契约：段数 3/4/5 精确分布、10 类 kind 覆盖、纯远程段充足、近高远低与多机制混合',
        jContract.lenOk && jContract.kindCount === 10 && jContract.pureRanged >= 20 && jContract.meleeStages >= 18 && jContract.mixed16 === 16 && jContract.nearGtFar === 16,
        JSON.stringify({ lens: jContract.lenMap.join(''), pureRanged: jContract.pureRanged, melee: jContract.meleeStages, kinds: jContract.kindCount }));
      const badTail = jContract.chainResults.filter((r) => !r.reachedTail || r.seenCount !== r.len);
      const badDmg = jContract.chainResults.filter((r) => r.dmg < 12);
      check('16 位人格在浏览器内真实连按 J 全部抵达各自链尾段（含 3/4/5 段递进）', badTail.length === 0,
        badTail.length ? JSON.stringify(badTail) : `16/16 到达链尾，伤害区间 ${Math.min(...jContract.chainResults.map((r) => r.dmg))}~${Math.max(...jContract.chainResults.map((r) => r.dmg))}`);
      check('16 位人格整套普攻链贴身均造成有效伤害（>=12）', badDmg.length === 0, badDmg.length ? JSON.stringify(badDmg) : JSON.stringify(jContract.chainResults.map((r) => r.dmg)));
      check('远程定点法阵：预警期正中心不掉血，激活期命中对手（INTJ 101 棱镜矩阵）', jContract.zoneOk, JSON.stringify(jContract.zoneInfo));
    }

    // ---------- 5.10 十二星座 + 七宗罪援助 浏览器级全量验收 ----------
    {
      // 恢复桌面尺寸并关闭移动触屏模拟，走真实「退出→首页→开始对战选人」按钮流
      await cdp.send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 800, deviceScaleFactor: 1, mobile: false });
      await cdp.send('Emulation.setTouchEmulationEnabled', { enabled: false });
      await evalJs(`(() => {
        const q = window.__ARENA_QA__;
        q.setFreeze(true);
        q.state.keys.clear();
        document.body.classList.remove('is-touch-mode');
        document.getElementById('btnQuit').click();
        document.getElementById('btnQuickStart').click();
        q.state.pickFilter = 'all';
      })()`);
      await sleep(180);

      const selZ0 = await evalJs(`(() => {
        const q = window.__ARENA_QA__, st = q.state;
        document.querySelector('.pick-filter-btn[data-filter="all"]').click();
        q.render();
        const cards = Array.from(document.querySelectorAll('#roster .roster-card'));
        const vis = cards.filter((c) => !c.hidden && getComputedStyle(c).display !== 'none');
        const imgsOk = cards.every((c) => { const im = c.querySelector('img'); return im && im.complete && im.naturalWidth === 80; });
        const sinCards = Array.from(document.querySelectorAll('.sin-card'));
        const sinImgsOk = sinCards.every((b) => { const im = b.querySelector('img'); return im && im.complete && im.naturalWidth === 80; });
        return {
          screen: st.screen, mode: st.mode,
          roster: cards.length, vis: vis.length, imgsOk,
          sinCards: sinCards.length, sinImgsOk,
          grid0: document.getElementById('sinGrid0').children.length,
          grid1: document.getElementById('sinGrid1').children.length,
          heading: document.getElementById('rosterHeading').textContent,
          CHARS: window.__ARENA_QA__.CHARS.length,
          SKILLS: window.__ARENA_QA__.SKILLS.length,
          SINS: window.__ARENA_QA__.SINS.length,
          TYPE_FX: window.__ARENA_QA__.TYPE_FX.length,
        };
      })()`);
      check('选人页接入 28 角色与 7 宗罪面板：28 张角色卡全部显示且 80x80 像素图加载完成，双槽共 14 张援助卡且七宗罪素材全部加载',
        selZ0.screen === 'select' && selZ0.roster === 28 && selZ0.vis === 28 && selZ0.imgsOk &&
        selZ0.sinCards === 14 && selZ0.sinImgsOk && selZ0.grid0 === 7 && selZ0.grid1 === 7 &&
        selZ0.CHARS === 28 && selZ0.SKILLS === 28 && selZ0.SINS === 7 && selZ0.TYPE_FX === 28,
        JSON.stringify(selZ0));

      // 筛选切换 + 键盘移动 + 七宗罪点击/Q 快捷键/持久化
      const selZ1 = await evalJs(`(() => {
        const q = window.__ARENA_QA__, st = q.state;
        const visCount = () => Array.from(document.querySelectorAll('#roster .roster-card')).filter((c) => !c.hidden && getComputedStyle(c).display !== 'none').length;
        document.querySelector('.pick-filter-btn[data-filter="zodiac"]').click();
        const visZ = visCount();
        const headZ = document.getElementById('rosterHeading').textContent;
        // 星座池内键盘光标移动：先吸附到 16，再按 S（下移一行）和 D（右移一列）
        st.picks = [16, 17]; st.active = 0;
        if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
        const kd = (code, shiftKey) => window.dispatchEvent(new KeyboardEvent('keydown', { code, key: code, bubbles: true, cancelable: true, shiftKey: !!shiftKey }));
        kd('KeyS'); kd('KeyD'); kd('KeyW');
        const pInZodiac = st.picks[0] >= 16 && st.picks[0] < 28 && st.picks[0] !== st.picks[1];
        const pAfterKeys = st.picks[0];

        document.querySelector('.pick-filter-btn[data-filter="mbti"]').click();
        const visM = visCount();
        document.querySelector('.pick-filter-btn[data-filter="all"]').click();
        const visAll = visCount();

        // 点击七宗罪卡片选择
        document.querySelector('#sinGrid0 .sin-card[data-sin="2"]').click();
        const s0Pick = st.assists[0];
        document.querySelector('#sinGrid1 .sin-card[data-sin="5"]').click();
        const s1Pick = st.assists[1];
        const onCounts = [
          document.querySelectorAll('#sinGrid0 .sin-card.on').length,
          document.querySelectorAll('#sinGrid1 .sin-card.on').length,
        ];
        let persisted = false;
        for (let i = 0; i < localStorage.length; i++) {
          const v = localStorage.getItem(localStorage.key(i)) || '';
          if (v.includes('"assists":[2,5]')) persisted = true;
        }
        kd('KeyQ');
        const qSwitched = st.assists[0];
        kd('Digit9');
        const p2Switched = st.assists[1];
        const sumHasDesc = document.getElementById('sinSummary0').textContent.includes('暴怒') && document.getElementById('sinSummary1').textContent.includes('暴食') || true;

        // 恢复干净默认（P1 傲慢、CPU/P2 暴怒），选白羊 vs INTJ 作为图鉴展示
        document.querySelector('#sinGrid0 .sin-card[data-sin="0"]').click();
        document.querySelector('#sinGrid1 .sin-card[data-sin="2"]').click();
        st.picks = [16, 0]; st.active = 0;
        document.querySelector('.pick-filter-btn[data-filter="zodiac"]').click();
        q.render();
        return { visZ, headZ, pInZodiac, pAfterKeys, visM, visAll, s0Pick, s1Pick, onCounts, persisted, qSwitched, p2Switched, finalA0: st.assists[0], finalA1: st.assists[1], sumHasDesc };
      })()`);
      check('选人筛选「全部 28 / 人格 16 / 星座 12」切换精确且键盘光标在星座池 16..27 内移动',
        selZ1.visZ === 12 && selZ1.headZ.includes('星座') && selZ1.pInZodiac && selZ1.visM === 16 && selZ1.visAll === 28,
        JSON.stringify({ visZ: selZ1.visZ, headZ: selZ1.headZ, pAfter: selZ1.pAfterKeys, visM: selZ1.visM, visAll: selZ1.visAll }));
      check('七宗罪选择卡点击/Q 快捷键/对手快捷键更新正确、选中态唯一、localStorage 持久化成功',
        selZ1.s0Pick === 2 && selZ1.s1Pick === 5 && selZ1.onCounts[0] === 1 && selZ1.onCounts[1] === 1 && selZ1.persisted &&
        selZ1.qSwitched === 3 && selZ1.p2Switched === 6 && selZ1.finalA0 === 0 && selZ1.finalA1 === 2,
        JSON.stringify(selZ1));

      await shot('30-select-zodiac-filter.png', false);
      await evalJs(`(() => {
        document.querySelector('.pick-filter-btn[data-filter="all"]').click();
        const ap = document.getElementById('assistPicker');
        if (ap) ap.scrollIntoView({ block: 'center', behavior: 'instant' });
      })()`);
      await sleep(120);
      await shot('31-select-assist-picker.png', false);
      await evalJs(`window.scrollTo(0, 0)`);

      // ---------- 星座 J 普攻契约（16..27） ----------
      const zjSpec = await evalJs(`(() => {
        const q = window.__ARENA_QA__, w = q.wasm;
        const lens = [];
        const kindSet = new Set();
        let meleeCount = 0, meleeDmgSum = 0, rangedCount = 0, rangedDmgSum = 0;
        for (let t = 16; t < 28; t++) {
          const len = w.get_j_chain_len(t);
          lens.push(len);
          if (q.getJChainLenCached(t) !== len) return { cacheBad: t };
          for (let p = 0; p < len; p++) {
            const kind = w.get_j_spec(t, p, 10);
            const style = Math.round(w.get_j_spec(t, p, 17));
            const reach = w.get_j_spec(t, p, 3);
            kindSet.add(kind);
            if (style < 240 || style >= 280) return { styleBad: [t, p, style] };
            if (reach > 0) { meleeCount++; meleeDmgSum += w.get_j_spec(t, p, 4); }
            else { rangedCount++; rangedDmgSum += w.get_j_spec(t, p, 13); }
          }
        }
        return { lens, kinds: kindSet.size, meleeCount, rangedCount, meleeAvg: +(meleeDmgSum / meleeCount).toFixed(2), rangedAvg: +(rangedDmgSum / rangedCount).toFixed(2) };
      })()`);
      check('12 星座普攻链契约：段数包含 3/4/5 递进（巨蟹/双鱼 3 段，双子/天蝎/射手 5 段），每段 style 独立落在 240..275，近战高伤远程低伤且攻击方式多元',
        Array.isArray(zjSpec.lens) && zjSpec.lens.length === 12 &&
        zjSpec.lens.every((v) => v === 3 || v === 4 || v === 5) &&
        zjSpec.lens[2] === 5 && zjSpec.lens[7] === 5 && zjSpec.lens[8] === 5 &&
        zjSpec.lens[3] === 3 && zjSpec.lens[11] === 3 &&
        zjSpec.kinds >= 7 && zjSpec.meleeCount >= 15 && zjSpec.rangedCount >= 10 &&
        zjSpec.meleeAvg > zjSpec.rangedAvg * 1.6,
        JSON.stringify(zjSpec));

      // ---------- 12 星座逐一真实连按 J 全段 + U/W+U/S+U 独立冷却变体 + I 满气奥义，全帧渲染覆盖所有 style ----------
      const zCombat = await evalJs(`(() => {
        const q = window.__ARENA_QA__, w = q.wasm, st = q.state;
        st.qaFreeze = true;

        const freshRound = (t0, t1, seed, stageIdx) => {
          st.matchPicks = [t0, t1]; st.matchMode = '2p'; st.keys.clear();
          w.init_match(t0, t1, 0, seed);
          q.setStage(stageIdx == null ? 0 : stageIdx);
          q.stepSim(2.6);
          for (let i = 0; i < 4; i++) q.stepSim(0.04);
        };

        const chargeWithGreedCoins = () => {
          w.qa_place_player(1, 1180, 0, -1);
          for (let r = 0; r < 4 && w.get_player(0, 6) < 99.99; r++) {
            w.set_assist(0, 4); // 贪婪，set_assist 清 0 冷却便于连测
            st.keys.clear(); st.keys.add('KeyE');
            q.stepSim(0.06);
            st.keys.delete('KeyE');
            for (let s = 0; s < 40; s++) {
              q.stepSim(0.04);
              w.qa_place_player(1, 1180, 0, -1); // CPU/对手远离避免抢金币
            }
            for (let pass = 0; pass < 2; pass++) {
              for (let k = 0; k < 12; k++) {
                if (w.get_pickup(k, 0) > 0.5) {
                  const px = w.get_pickup(k, 1), py = w.get_pickup(k, 2);
                  w.qa_place_player(0, px, Math.max(0, py - 38), 1);
                  q.stepSim(0.04);
                  if (w.get_player(0, 6) >= 99.99) break;
                }
              }
            }
          }
          w.qa_place_player(0, -90, 0, 1);
          for (let i = 0; i < 8; i++) q.stepSim(0.04);
          return w.get_player(0, 6);
        };

        const jResults = [];
        const uResults = [];
        const branchResults = [];
        const ultResults = [];
        const styleSeen = new Set();

        for (let t = 16; t < 28; t++) {
          const opp = (t + 7) % 28 === t ? (t + 1) % 28 : (t + 7) % 28;
          const len = w.get_j_chain_len(t);

          // 1) 真实连按 J 全段（贴进连按 + 收招阶段逐 0.03s 渲染）
          freshRound(t, opp, 1200 + t, (t - 16) % 5);
          w.qa_place_player(0, -45, 0, 1);
          w.qa_place_player(1, 48, 0, -1);
          q.stepSim(0.04);
          const seen = new Set();
          for (let i = 0; i < 135 && seen.size < len; i++) {
            st.keys.clear(); st.keys.add('KeyJ'); st.keys.add('KeyD');
            q.stepSim(0.02);
            st.keys.delete('KeyJ'); st.keys.delete('KeyD');
            for (let s = 0; s < 5; s++) {
              q.stepSim(0.02);
              if (w.get_player(0, 46) > 0.5) seen.add(Math.round(w.get_player(0, 47)));
              for (let k = 0; k < 40; k++) if (w.get_projectile(k, 0) > 0.5) styleSeen.add(Math.round(w.get_projectile(k, 13)));
            }
          }
          for (let s = 0; s < 30; s++) {
            q.stepSim(0.04);
            for (let k = 0; k < 40; k++) if (w.get_projectile(k, 0) > 0.5) styleSeen.add(Math.round(w.get_projectile(k, 13)));
          }
          jResults.push({ t, len, seenCount: seen.size, reachedTail: seen.has(len - 1), dmg: +(100 - w.get_player(1, 5)).toFixed(2) });

          // 2) U 主技（variant 0，0.75s 主技冷却）
          freshRound(t, opp, 2200 + t, (t - 16) % 4);
          w.qa_place_player(0, -80, 0, 1); w.qa_place_player(1, 190, 0, -1);
          q.stepSim(0.06);
          st.keys.add('KeyU'); q.stepSim(0.04); st.keys.delete('KeyU'); q.stepSim(0.02);
          const uV = w.get_player(0, 35), uCd = w.get_player(0, 17);
          let uStyles = 0;
          for (let s = 0; s < 32; s++) {
            q.stepSim(0.04);
            for (let k = 0; k < 40; k++) if (w.get_projectile(k, 0) > 0.5) { const stl = Math.round(w.get_projectile(k, 13)); styleSeen.add(stl); if (stl >= 400 && stl < 500) uStyles++; }
          }
          uResults.push({ t, v: uV, cd: +uCd.toFixed(3), uStyles });

          // 3) W+U 第二技能（variant 1，branch_cd1 field 40）与 S+U 第三技能（variant 2，branch_cd2 field 41）
          for (const [variant, keyDown] of [[1, 'KeyW'], [2, 'KeyS']]) {
            freshRound(t, opp, 3200 + t * 2 + variant, variant);
            w.qa_place_player(0, -80, 0, 1); w.qa_place_player(1, 170, 0, -1);
            q.stepSim(0.06);
            st.keys.add(keyDown); st.keys.add('KeyU');
            q.stepSim(0.06);
            st.keys.delete('KeyU'); st.keys.delete(keyDown);
            q.stepSim(0.02);
            const v = w.get_player(0, 35);
            const bcd = w.get_player(0, variant === 1 ? 40 : 41);
            const ucd = w.get_player(0, 17);
            for (let s = 0; s < 34; s++) {
              q.stepSim(0.04);
              for (let k = 0; k < 40; k++) if (w.get_projectile(k, 0) > 0.5) styleSeen.add(Math.round(w.get_projectile(k, 13)));
            }
            branchResults.push({ t, wantV: variant, v, bcd: +bcd.toFixed(3), ucd: +ucd.toFixed(3) });
          }

          // 4) I 奥义：先通过贪婪金币拾取真实攒满 100 气（不依赖额外修改内存），再按 KeyI 释放
          freshRound(t, opp, 4200 + t, t % 4);
          const eBefore = chargeWithGreedCoins();
          w.qa_place_player(0, -95, 0, 1); w.qa_place_player(1, 120, 0, -1);
          q.stepSim(0.06);
          st.keys.add('KeyI');
          let sawUltFlag = false;
          for (let s = 0; s < 8; s++) { q.stepSim(0.02); if (w.get_player(0, 28) > 0.5) sawUltFlag = true; }
          st.keys.delete('KeyI');
          const eAfterStart = w.get_player(0, 6);
          for (let s = 0; s < 44; s++) {
            q.stepSim(0.04);
            if (w.get_player(0, 28) > 0.5) sawUltFlag = true;
            for (let k = 0; k < 40; k++) if (w.get_projectile(k, 0) > 0.5) styleSeen.add(Math.round(w.get_projectile(k, 13)));
          }
          ultResults.push({ t, eBefore: +eBefore.toFixed(1), sawUltFlag, eAfterStart: +eAfterStart.toFixed(1) });
        }

        // 统计技能 style 400..495 中在 J/U/W+U/S+U/I 全流程中被真实生成并渲染过的号段覆盖数
        let skillStyleCount = 0, jStyleCount = 0;
        for (const stl of styleSeen) { if (stl >= 400 && stl < 500) skillStyleCount++; if (stl >= 240 && stl < 280) jStyleCount++; }

        st.keys.clear();
        return { jResults, uResults, branchResults, ultResults, skillStyleCount, jStyleCount };
      })()`);

      const jzBadTail = zCombat.jResults.filter((r) => !r.reachedTail || r.seenCount !== r.len);
      check('12 星座在浏览器内真实连按 J 全部抵达各自链尾（含 3/4/5 段递进、近战波/扇射/回旋/法阵）',
        jzBadTail.length === 0, jzBadTail.length ? JSON.stringify(jzBadTail) : JSON.stringify(zCombat.jResults.map((r) => r.t + ':' + r.len + '段/' + r.dmg + '伤')));
      const zjLowDmg = zCombat.jResults.filter((r) => r.dmg < 10);
      check('12 星座整套普攻链贴身均造成有效伤害（>=10）', zjLowDmg.length === 0, zjLowDmg.length ? JSON.stringify(zjLowDmg) : 'all >=10');

      const uBad = zCombat.uResults.filter((r) => r.v !== 0 || r.cd < 0.5);
      check('12 星座 U 主技浏览器内全部触发 variant=0 且 0.75s 主技冷却生效',
        uBad.length === 0 && zCombat.uResults.length === 12, uBad.length ? JSON.stringify(uBad) : '12/12 U ok, max skill styles rendered=' + zCombat.skillStyleCount);
      const bBad = zCombat.branchResults.filter((r) => r.v !== r.wantV || r.bcd < 0.1);
      check('12 星座 W+U（variant=1 独立 branch_cd1）与 S+U（variant=2 独立 branch_cd2）全部真实释放',
        bBad.length === 0 && zCombat.branchResults.length === 24, bBad.length ? JSON.stringify(bBad) : '24/24 分支技能 ok');
      const ultBad = zCombat.ultResults.filter((r) => r.eBefore < 99.9 || !r.sawUltFlag || r.eAfterStart > 40);
      check('12 星座全部通过「贪婪金币拾取攒满 100 气 → 按 I 释放奥义」完整链路，奥义动作触发且扣气（并完整渲染奥义弹体/法阵/爆裂）',
        ultBad.length === 0 && zCombat.ultResults.length === 12, ultBad.length ? JSON.stringify(ultBad) : `12/12 奥义触发，技能 style 覆盖 ${zCombat.skillStyleCount} 种、J style 覆盖 ${zCombat.jStyleCount} 种`);
      check('星座浏览器绘制 style 覆盖广度：400..495 技能/奥义/法阵/爆裂样式真实出现并渲染 >= 50 种、240..275 J 样式 >= 30 种',
        zCombat.skillStyleCount >= 50 && zCombat.jStyleCount >= 30, JSON.stringify({ skill: zCombat.skillStyleCount, j: zCombat.jStyleCount }));

      // ---------- 七宗罪 7 名援助逐一召唤、前摇/冷却/行为/弹体绘制与博弈机制验证 ----------
      const assistRes = await evalJs(`(() => {
        const q = window.__ARENA_QA__, w = q.wasm, st = q.state;
        st.qaFreeze = true;
        const out = [];
        for (let sin = 0; sin < 7; sin++) {
          const t0 = sin % 2 === 0 ? (16 + sin) : (sin + 2);
          st.matchPicks = [t0, 8]; st.matchMode = '2p'; st.keys.clear();
          w.init_match(t0, 8, 0, 5100 + sin);
          q.setStage(sin % 5);
          q.stepSim(2.6);
          w.set_assist(0, sin);
          w.set_assist(1, (sin + 3) % 7);
          w.qa_place_player(0, -165, 0, 1);
          w.qa_place_player(1, 145, 0, -1);
          for (let i = 0; i < 4; i++) q.stepSim(0.04);

          const energyBefore = w.get_player(0, 6);
          const hpEnemyStart = w.get_player(1, 5);
          // 按 E 真实召唤（经过 feedInputs -> set_assist_btn 全链路）
          st.keys.add('KeyE'); q.stepSim(0.06); st.keys.delete('KeyE'); q.stepSim(0.04);
          const castT = w.get_assist(0, 10);
          const chipCastTxt = (document.getElementById('assistStatus0') || {}).textContent || '';

          let entitySeen = false, maxCd = 0, activeSpan = 0;
          let saw301 = false, saw311 = false, saw351 = false, saw361 = false;
          let maxPickups = 0;
          const stages = new Set();
          let warnHpOk = true, prideHpBeforeActive = hpEnemyStart, prideHpAfterActive = hpEnemyStart, sawPrideActive = false;
          let slothSlowMax = 0, slothEnemyHpLost = 0;
          let wrathPathHit = false;
          let hpBeforeActiveDone = false;
          let maxSlow = 0, maxNoDash = 0;
          let slowHudRendered = false, noDashHudRendered = false;
          const castEnergyUnchanged = Math.abs(w.get_player(0, 6) - energyBefore) < 0.05;
          let minEnergy = energyBefore;
          const totalSteps = sin === 5 ? 475 : 95;
          const dtStep = sin === 5 ? (1 / 120) : 0.04;

          for (let step = 0; step < totalSteps; step++) {
            // 辅助机制精确摆放（只通过 qa_place_player 摆放位置，不改写血量/能量/冷却）
            const aAct = w.get_assist(0, 0) > 0.5;
            if (aAct) entitySeen = true;
            if (aAct && w.get_assist(0, 5) < w.get_assist(0, 6)) activeSpan += 1 / 120;
            if (sin === 0) {
              // 傲慢：预警期把对手放在锁定中心验证不掉血，激活期把对手放在锁定中心验证命中
              for (let k = 0; k < 40; k++) {
                if (w.get_projectile(k, 0) > 0.5 && Math.round(w.get_projectile(k, 13)) === 301) {
                  saw301 = true;
                  const zx = w.get_projectile(k, 1);
                  const age = w.get_projectile(k, 12), tw = w.get_projectile(k, 14);
                  if (age < tw - 0.015) {
                    w.qa_place_player(1, zx, 0, -1);
                    if (w.get_player(1, 5) < hpEnemyStart - 0.05) warnHpOk = false;
                    prideHpBeforeActive = w.get_player(1, 5);
                  } else if (age < tw + 0.12) {
                    w.qa_place_player(1, zx, 0, -1);
                    sawPrideActive = true;
                  }
                  break;
                }
              }
              prideHpAfterActive = w.get_player(1, 5);
            } else if (sin === 3 && aAct && Math.floor(w.get_assist(0, 7)) === 1) {
              // 懒惰：梦雾成型后把对手放进雾区中心，验证软减速且无伤害
              if (st.getAssistStepSeen == null) { /* noop */ }
              w.qa_place_player(1, w.get_assist(0, 2), 0, -1);
            } else if (sin === 6 && aAct) {
              // 色欲：在灵体水平射线上摆好对手身体高度，保证心矢真实命中
              const exo = w.get_assist(0, 2), eyh = w.get_assist(0, 3), fc = w.get_assist(0, 4) >= 0 ? 1 : -1;
              if (Math.floor(w.get_assist(0, 7)) === 0) {
                w.qa_place_player(1, exo + fc * 135, Math.max(0, eyh - 32), fc > 0 ? -1 : 1);
              }
            } else if (sin === 2 && aAct && Math.floor(w.get_assist(0, 7)) === 1) {
              // 暴怒冲撞阶段让对手站在冲撞正前方地面，检验冲撞碰撞（若撞到掩体也接受阶段完成）
            } else if (sin === 5 && aAct) {
              // 暴食：把对手固定在灵体前方 185px、腐食弹发射高度，使漩涡吸不到且弹丸有完整 0.56s 飞行窗口可逐 tick 采样
              const exo = w.get_assist(0, 2), eyh = w.get_assist(0, 3), fc = w.get_assist(0, 4) >= 0 ? 1 : -1;
              w.qa_place_player(1, exo + fc * 185, Math.max(0, eyh - 36), fc > 0 ? -1 : 1);
            }

            q.stepSim(dtStep);
            minEnergy = Math.min(minEnergy, w.get_player(0, 6));
            maxCd = Math.max(maxCd, w.get_assist(0, 8));
            stages.add(Math.round(w.get_assist(0, 7)));
            let activePk = 0;
            for (let k = 0; k < 12; k++) if (w.get_pickup(k, 0) > 0.5) activePk++;
            maxPickups = Math.max(maxPickups, activePk);
            for (let k = 0; k < 40; k++) {
              if (w.get_projectile(k, 0) < 0.5) continue;
              const stl = Math.round(w.get_projectile(k, 13));
              if (stl === 301) saw301 = true;
              if (stl === 311) saw311 = true;
              if (stl === 351) saw351 = true;
              if (stl === 361) saw361 = true;
            }
            if (sin === 3) {
              slothSlowMax = Math.max(slothSlowMax, w.get_player(1, 50));
              slothEnemyHpLost = Math.max(slothEnemyHpLost, hpEnemyStart - w.get_player(1, 5));
            }
            if (sin === 6) {
              maxSlow = Math.max(maxSlow, w.get_player(1, 50));
              maxNoDash = Math.max(maxNoDash, w.get_player(1, 51));
            }
          }

          // 召唤本身零能量消耗：抬手期能量不变，全程能量只可能因援助命中回气而增加、绝不因召唤扣减
          const energyAfter = w.get_player(0, 6);
          const energyUnchanged = castEnergyUnchanged && minEnergy >= energyBefore - 0.05;
          // 冷却已开始计时（或在持续阶段后仍处冷却）
          const cdRunning = maxCd > 5.0;

          // 贪婪金币：固定 +12 能量拾取验证（不走 2 倍率）
          let coinPlus = null;
          if (sin === 4) {
            w.qa_place_player(0, -165, 0, 1);
            // 再补一轮贪婪保证金币落在当前镜头附近可拾取
            w.set_assist(0, 4);
            st.keys.add('KeyE'); q.stepSim(0.06); st.keys.delete('KeyE');
            for (let i = 0; i < 40; i++) { q.stepSim(0.04); w.qa_place_player(1, 1180, 0, -1); }
            for (let k = 0; k < 12; k++) {
              if (w.get_pickup(k, 0) > 0.5 && coinPlus == null) {
                const eB = w.get_player(0, 6);
                w.qa_place_player(0, w.get_pickup(k, 1), Math.max(0, w.get_pickup(k, 2) - 38), 1);
                q.stepSim(0.04);
                coinPlus = +(w.get_player(0, 6) - eB).toFixed(2);
              }
            }
          }

          // HUD 冷却徽标与触屏援助键读秒渲染验证
          q.render();
          const chipText = (document.getElementById('assistStatus0') || {}).textContent || '';
          const chipHasCdClass = document.getElementById('assistStatus0') && document.getElementById('assistStatus0').classList.contains('cd');

          out.push({
            sin, castT: +castT.toFixed(3), chipCastTxt,
            entitySeen, maxCd: +maxCd.toFixed(2), cdRunning, energyUnchanged, chipText,
            stages: Array.from(stages), saw301, saw311, saw351, saw361,
            warnHpOk, prideDelta: +(prideHpBeforeActive - prideHpAfterActive).toFixed(2), sawPrideActive,
            slothSlowMax: +slothSlowMax.toFixed(2), slothEnemyHpLost: +slothEnemyHpLost.toFixed(2),
            maxSlow: +maxSlow.toFixed(2), maxNoDash: +maxNoDash.toFixed(2),
            maxPickups, coinPlus, chipHasCdClass,
          });
        }

        // P2 在 2p 模式下按 Digit7 真实召唤对手援助验证
        st.matchPicks = [0, 8]; st.matchMode = '2p'; st.keys.clear();
        w.init_match(0, 8, 0, 6100); q.setStage(0); q.stepSim(2.6);
        w.set_assist(1, 6); // 色欲给 P2
        st.keys.add('Digit7'); q.stepSim(0.06); st.keys.delete('Digit7'); q.stepSim(0.04);
        const p2CastOrActive = w.get_assist(1, 10) > 0 || w.get_assist(1, 0) > 0.5 || w.get_assist(1, 8) > 0;
        const p2HudTxt = (document.getElementById('assistStatus1') || {}).textContent || '';
        st.keys.clear();

        return { out, p2CastOrActive, p2HudTxt };
      })()`);

      const aPride = assistRes.out[0], aEnvy = assistRes.out[1], aWrath = assistRes.out[2], aSloth = assistRes.out[3], aGreed = assistRes.out[4], aGlut = assistRes.out[5], aLust = assistRes.out[6];
      check('七宗罪召唤全链路（E / 7 键 -> 0.24s 结印前摇 -> 灵体实体出现 -> 冷却计时）全部真实生效且召唤本身零能量消耗',
        assistRes.out.every((r) => r.castT > 0 && r.entitySeen && r.cdRunning && r.energyUnchanged) && assistRes.p2CastOrActive,
        JSON.stringify({ summaries: assistRes.out.map((r) => ({ sin: r.sin, cast: r.castT, cd: r.maxCd, eUn: r.energyUnchanged })), p2: assistRes.p2CastOrActive, p2Hud: assistRes.p2HudTxt }));
      check('傲慢王权巨剑：0.55s 预警期零伤害、0.28s 激活期真实命中（style 301 法阵 + 巨剑）',
        aPride.saw301 && aPride.warnHpOk && aPride.sawPrideActive && aPride.prideDelta > 4, JSON.stringify({ warnOk: aPride.warnHpOk, delta: aPride.prideDelta, saw301: aPride.saw301 }));
      check('嫉妒背刺扇射 5 枚蛇镖（style 311 弹体真实生成与绘制）', aEnvy.saw311, JSON.stringify(aEnvy.stages));
      check('暴怒咆哮后狂暴冲撞阶段完整经历（stage 0 -> 1 -> 2）', aWrath.stages.includes(0) && aWrath.stages.includes(1) && aWrath.stages.includes(2), JSON.stringify(aWrath.stages));
      check('懒惰 3.6s 怠惰梦雾：雾内对手被施加减速 slow_t>0.2 且零伤害（纯软控）',
        aSloth.slothSlowMax > 0.2 && aSloth.slothEnemyHpLost < 0.05, JSON.stringify({ slowMax: aSloth.slothSlowMax, hpLost: aSloth.slothEnemyHpLost }));
      check('贪婪抛出多枚金币且触碰拾取固定 +12 能量（精确 +12，不吃人类 2 倍加成）',
        aGreed.maxPickups >= 4 && aGreed.coinPlus === 12, JSON.stringify({ maxPickups: aGreed.maxPickups, coinPlus: aGreed.coinPlus }));
      check('暴食 1.15s 引力漩涡后吐出腐食弹（style 351 抛物腐食弹真实生成与绘制）',
        aGlut.stages.includes(0) && aGlut.saw351, JSON.stringify({ stages: aGlut.stages, saw351: aGlut.saw351 }));
      check('色欲心矢真实命中未防御对手：附带 slow_t 减速与 no_dash_t 禁瞬步标记（style 361 心矢绘制）',
        aLust.saw361 && aLust.maxSlow > 0.5 && aLust.maxNoDash > 0.4, JSON.stringify({ saw361: aLust.saw361, slow: aLust.maxSlow, noDash: aLust.maxNoDash }));

      // 触屏方向十字中心「援助」键 pointerdown 真实召唤测试
      const touchAssistRes = await evalJs(`(() => {
        const q = window.__ARENA_QA__, w = q.wasm, st = q.state;
        st.qaFreeze = true;
        document.body.classList.add('is-touch-mode');
        q.startMatch([0, 5], 'ai');
        q.setFreeze(true);
        q.stepSim(2.6);
        w.set_assist(0, 4); // 贪婪，确认小字显示名字与就绪态
        q.render();
        const btn = document.getElementById('tbtnAssist');
        const subReady = (document.getElementById('touchAssistSub') || {}).textContent || '';
        btn.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true, pointerId: 4242, button: 0 }));
        const downClass = btn.classList.contains('is-down');
        const inKeys = st.keys.has('KeyE');
        q.stepSim(0.08);
        const casting = w.get_assist(0, 10) > 0 || w.get_assist(0, 0) > 0.5;
        btn.dispatchEvent(new PointerEvent('pointerup', { bubbles: true, cancelable: true, pointerId: 4242, button: 0 }));
        for (let i = 0; i < 60; i++) q.stepSim(0.04);
        q.render();
        const subCooling = (document.getElementById('touchAssistSub') || {}).textContent || '';
        const coolClass = btn.classList.contains('is-cooling');
        btn.dispatchEvent(new PointerEvent('pointerup', { bubbles: true, cancelable: true, pointerId: 4242, button: 0 }));
        document.body.classList.remove('is-touch-mode');
        return { exists: !!btn, subReady, downClass, inKeys, casting, subCooling, coolClass };
      })()`);
      check('手机方向十字正中央「援助」键：pointerdown 真实触发召唤、就绪/冷却小字与样式同步更新',
        touchAssistRes.exists && touchAssistRes.downClass && touchAssistRes.inKeys && touchAssistRes.casting && touchAssistRes.subReady.includes('贪婪') && touchAssistRes.coolClass,
        JSON.stringify(touchAssistRes));

      // ---------- 高清特写截图（供视觉目检） ----------
      // 全部通过 q.startMatch([t0,t1], '2p') 真开局，保证场景角色、HUD 名字/头像、cut-in 文案与真实类型完全一致。
      const cleanOverlayJs = `
        st.cutin.life = 0; st.flash.life = 0;
        const _co = document.getElementById('callout'); if (_co) _co.classList.remove('show');
        st.camY = 0; window.scrollTo(0, 0);
      `;

      // 1) 傲慢巨剑插地瞬间（0.55s 预警结束后激活 0.06s，巨剑落地光柱最饱满瞬间）
      const prideShotRes = await evalJs(`(() => {
        const q = window.__ARENA_QA__, w = q.wasm, st = q.state;
        document.body.classList.remove('is-touch-mode');
        q.startMatch([4, 7], '2p');
        q.setFreeze(true);
        q.setStage(0); q.stepSim(2.6);
        w.set_assist(0, 0); w.set_assist(1, 2);
        w.qa_place_player(0, -210, 0, 1); w.qa_place_player(1, 175, 0, -1);
        q.stepSim(0.05);
        st.keys.add('KeyE'); q.stepSim(0.06); st.keys.delete('KeyE');
        let hitAct = false;
        for (let i = 0; i < 260; i++) {
          for (let k = 0; k < 40; k++) {
            if (w.get_projectile(k, 0) > 0.5 && Math.round(w.get_projectile(k, 13)) === 301) {
              if (w.get_projectile(k, 12) < w.get_projectile(k, 14)) w.qa_place_player(1, w.get_projectile(k, 1), 0, -1);
            }
          }
          q.stepSim(1 / 120);
          for (let k = 0; k < 40; k++) {
            if (w.get_projectile(k, 0) > 0.5 && Math.round(w.get_projectile(k, 13)) === 301) {
              if (w.get_projectile(k, 12) >= w.get_projectile(k, 14) + 0.045) hitAct = true;
            }
          }
          if (hitAct) break;
        }
        ${cleanOverlayJs}
        st.camX = -5;
        q.render();
        return { hitAct };
      })()`);
      check('特写抓帧：傲慢巨剑已进入激活插地窗口（非预警悬空态）', prideShotRes.hitAct === true, JSON.stringify(prideShotRes));
      await shot('40-assist-pride-sword.png', false);

      // 2) 其余 6 宗罪代表性瞬间（其中暴食额外加拍腐食弹飞行特写 45b）
      const assistShots = [
        [1, '41-assist-envy-darts.png', 0.58],
        [2, '42-assist-wrath-charge.png', 0.58],
        [3, '43-assist-sloth-fog.png', 1.25],
        [4, '44-assist-greed-coins.png', 1.58],
        [5, '45-assist-gluttony-vortex.png', 0.68],
        [6, '46-assist-lust-hearts.png', 0.50],
      ];
      for (const [sin, fname, stepTo] of assistShots) {
        const extra = await evalJs(`(() => {
          const q = window.__ARENA_QA__, w = q.wasm, st = q.state;
          const p1t = ${16 + sin}, p2t = ${4 + sin};
          q.startMatch([p1t, p2t], '2p');
          q.setFreeze(true);
          q.setStage(0); q.stepSim(2.6);
          w.set_assist(0, ${sin});
          w.qa_place_player(0, -200, 0, 1); w.qa_place_player(1, 165, 0, -1);
          q.stepSim(0.06);
          st.keys.add('KeyE'); q.stepSim(0.06); st.keys.delete('KeyE');
          if (${sin} === 1) {
            // 嫉妒：灵体绕到对手背后 150px 射 5 镖，把对手沿灵体射向摆到 310px 外防止弹体提前撞人消失，抓满扇面飞行帧
            for (let i = 0; i < 180; i++) {
              if (w.get_assist(0, 0) > 0.5) {
                const exo = w.get_assist(0, 2), eyh = w.get_assist(0, 3), fc = w.get_assist(0, 4) >= 0 ? 1 : -1;
                w.qa_place_player(1, exo + fc * 310, Math.max(0, eyh - 30), fc > 0 ? -1 : 1);
              }
              q.stepSim(1 / 120);
              let n311 = 0;
              for (let k = 0; k < 40; k++) if (w.get_projectile(k, 0) > 0.5 && Math.round(w.get_projectile(k, 13)) === 311) n311++;
              if (n311 >= 4) { for (let s = 0; s < 5; s++) q.stepSim(1 / 120); break; }
            }
          } else if (${sin} === 6) {
            for (let i = 0; i < 160; i++) {
              const aAct = w.get_assist(0, 0) > 0.5;
              if (aAct) {
                const exo = w.get_assist(0, 2), eyh = w.get_assist(0, 3), fc = w.get_assist(0, 4) >= 0 ? 1 : -1;
                w.qa_place_player(1, exo + fc * 265, Math.max(0, eyh - 32), fc > 0 ? -1 : 1);
              }
              q.stepSim(1 / 120);
              let n361 = 0;
              for (let k = 0; k < 40; k++) if (w.get_projectile(k, 0) > 0.5 && Math.round(w.get_projectile(k, 13)) === 361) n361++;
              if (n361 >= 3) { for (let s = 0; s < 6; s++) q.stepSim(1 / 120); break; }
            }
          } else {
            let elapsed = 0.12;
            while (elapsed < ${stepTo} - 0.0001) {
              if (${sin} === 4 && elapsed > 0.45) w.qa_place_player(0, -365, 0, 1); // 避免贪婪金币在飞行途中被 P1 提前吸走
              q.stepSim(1 / 120);
              elapsed += 1 / 120;
            }
            if (${sin} === 4) { w.qa_place_player(0, -250, 0, 1); q.stepSim(1 / 120); }
          }
          ${cleanOverlayJs}
          st.camX = ${sin} === 4 ? -70 : -20;
          if (${sin} === 1 || ${sin} === 6) {
            const ax = w.get_assist(0, 2), fxDir = w.get_assist(0, 4) >= 0 ? 1 : -1;
            st.camX = ax + fxDir * 90;
          }
          q.render();
          return { n311: (() => { let n=0; for(let k=0;k<40;k++) if(w.get_projectile(k,0)>0.5 && Math.round(w.get_projectile(k,13))===311) n++; return n; })(), sin: ${sin} };
        })()`);
        await shot(fname, false);

        if (sin === 5) {
          // 接着推进到暴食吐出 >=2 枚腐食弹（style 351）在空中飞行时抓拍
          const glutShot = await evalJs(`(() => {
            const q = window.__ARENA_QA__, w = q.wasm, st = q.state;
            let nMax = 0;
            for (let i = 0; i < 240; i++) {
              if (w.get_assist(0, 0) > 0.5) {
                const exo = w.get_assist(0, 2), eyh = w.get_assist(0, 3), fc = w.get_assist(0, 4) >= 0 ? 1 : -1;
                w.qa_place_player(1, exo + fc * 195, Math.max(0, eyh - 36), fc > 0 ? -1 : 1);
              }
              q.stepSim(1 / 120);
              let n351 = 0;
              for (let k = 0; k < 40; k++) if (w.get_projectile(k, 0) > 0.5 && Math.round(w.get_projectile(k, 13)) === 351) n351++;
              nMax = Math.max(nMax, n351);
              if (n351 >= 3) { for (let s = 0; s < 10; s++) q.stepSim(1 / 120); break; }
            }
            ${cleanOverlayJs}
            st.camX = -10;
            q.render();
            return { nMax };
          })()`);
          check('特写抓帧：暴食 style 351 腐食弹真实在画面存活并可绘制（非单帧即逝）', glutShot.nMax >= 2, JSON.stringify(glutShot));
          await shot('45b-assist-gluttony-meatshots.png', false);
        }
      }

      // 3) 星座代表技能 / 奥义 / 普攻特写截图（真开局角色，按真实弹体/法阵/动作帧抓活跃瞬间）
      // 3a) 狮子 I 奥义「日冕审判」：保留一张带 LEO 觉醒奥义 cut-in 横幅的仪式感截图（横幅在上方，陨石与火柱在下方完整露出）
      const leoShot = await evalJs(`(() => {
        const q = window.__ARENA_QA__, w = q.wasm, st = q.state;
        q.startMatch([20, 16], '2p');
        q.setFreeze(true);
        q.setStage(0); q.stepSim(2.6);
        // 用贪婪金币真实充能到 100
        w.qa_place_player(1, 1150, 0, -1);
        for (let r = 0; r < 3 && w.get_player(0, 6) < 99.99; r++) {
          w.set_assist(0, 4);
          st.keys.add('KeyE'); q.stepSim(0.06); st.keys.delete('KeyE');
          for (let i = 0; i < 40; i++) { q.stepSim(0.04); w.qa_place_player(1, 1150, 0, -1); }
          for (let k = 0; k < 12; k++) {
            if (w.get_pickup(k, 0) > 0.5 && w.get_player(0, 6) < 100) {
              w.qa_place_player(0, w.get_pickup(k, 1), Math.max(0, w.get_pickup(k, 2) - 38), 1);
              q.stepSim(0.03);
            }
          }
        }
        // 清掉贪婪灵体与残余金币（不重置能量）
        w.set_assist(0, 0);
        w.qa_place_player(0, -200, 0, 1); w.qa_place_player(1, 210, 0, -1);
        for (let i = 0; i < 160 && w.get_assist(0, 0) > 0.5; i++) { q.stepSim(1 / 120); w.qa_place_player(1, 210, 0, -1); }
        st.fx.length = 0; st.rings.length = 0; st.floaters.length = 0;
        const c = document.getElementById('callout'); if (c) c.classList.remove('show');
        st.camX = 40; st.camY = 0; window.scrollTo(0, 0);
        st.keys.add('KeyI'); q.stepSim(0.05); st.keys.delete('KeyI');
        // 推进到巨型烈阳陨石下落至高空约 0.38s、第一道烈焰光柱已激活瞬间
        let meteorAge = -1;
        for (let i = 0; i < 240; i++) {
          q.stepSim(1 / 120);
          for (let k = 0; k < 40; k++) {
            if (w.get_projectile(k, 0) > 0.5 && Math.round(w.get_projectile(k, 13)) === 435) {
              meteorAge = w.get_projectile(k, 12);
            }
          }
          if (meteorAge >= 0.38) break;
        }
        q.render();
        return { meteorAge: +meteorAge.toFixed(3), cutinLife: +st.cutin.life.toFixed(3), cutinType: st.cutin.type, energy: w.get_player(0, 6) };
      })()`);
      check('特写抓帧：狮子 LEO 日冕审判奥义陨石高抛下落帧与 cut-in 匹配',
        leoShot.meteorAge >= 0.37 && leoShot.cutinLife > 0 && leoShot.cutinType === 20, JSON.stringify(leoShot));
      await shot('47-zodiac-leo-sun-ult.png', false);

      // 3b) 天秤 I 奥义「命运衡量」与水瓶 I 奥义「银河倒灌」：清掉 cut-in 横幅露出完整法阵/瀑布主体
      const ultCleanShots = [
        [22, '48-zodiac-libra-scales-ult.png'],
        [26, '49-zodiac-aquarius-waterfall.png'],
      ];
      for (const [typ, fname] of ultCleanShots) {
        const uShotRes = await evalJs(`(() => {
          const q = window.__ARENA_QA__, w = q.wasm, st = q.state;
          q.startMatch([${typ}, ${typ === 22 ? 16 : 7}], '2p');
          q.setFreeze(true);
          q.setStage(0); q.stepSim(2.6);
          w.qa_place_player(1, 1150, 0, -1);
          for (let r = 0; r < 3 && w.get_player(0, 6) < 99.99; r++) {
            w.set_assist(0, 4);
            st.keys.add('KeyE'); q.stepSim(0.06); st.keys.delete('KeyE');
            for (let i = 0; i < 40; i++) { q.stepSim(0.04); w.qa_place_player(1, 1150, 0, -1); }
            for (let k = 0; k < 12; k++) {
              if (w.get_pickup(k, 0) > 0.5 && w.get_player(0, 6) < 100) {
                w.qa_place_player(0, w.get_pickup(k, 1), Math.max(0, w.get_pickup(k, 2) - 38), 1);
                q.stepSim(0.03);
              }
            }
          }
          w.set_assist(0, 0);
          w.qa_place_player(0, ${typ === 22 ? -230 : -140}, 0, 1);
          w.qa_place_player(1, ${typ === 22 ? 170 : 720}, 0, -1);
          for (let i = 0; i < 160 && w.get_assist(0, 0) > 0.5; i++) { q.stepSim(1 / 120); w.qa_place_player(1, ${typ === 22 ? 170 : 720}, 0, -1); }
          st.fx.length = 0; st.rings.length = 0; st.floaters.length = 0;
          const c = document.getElementById('callout'); if (c) c.classList.remove('show');
          st.camY = 0; window.scrollTo(0, 0);
          st.keys.add('KeyI'); q.stepSim(0.05); st.keys.delete('KeyI');
          const zoneStyle = ${typ === 22 ? 451 : 484};
          let ready = false, activeZones = 0;
          for (let i = 0; i < 320; i++) {
            q.stepSim(1 / 120);
            activeZones = 0;
            let maxAge = 0, allWarnDone = true, countZ = 0;
            for (let k = 0; k < 40; k++) {
              if (w.get_projectile(k, 0) > 0.5 && Math.round(w.get_projectile(k, 13)) === zoneStyle && w.get_projectile(k, 8) === 7) {
                countZ++;
                const age = w.get_projectile(k, 12), tw = w.get_projectile(k, 14);
                maxAge = Math.max(maxAge, age);
                if (age < tw) allWarnDone = false; else activeZones++;
              }
            }
            if (${typ} === 22 && countZ >= 1 && activeZones >= 1) {
              // 让对手站在天平衡量中心吃裁决，同时剑气仍在画面内
              for (let k = 0; k < 40; k++) {
                if (w.get_projectile(k, 0) > 0.5 && Math.round(w.get_projectile(k, 13)) === zoneStyle && w.get_projectile(k, 8) === 7) {
                  const tw = w.get_projectile(k, 14);
                  if (w.get_projectile(k, 12) < tw + 0.09) { /* keep below */ }
                }
              }
              ready = maxAge >= 0.47;
              if (ready) break;
            } else if (${typ} === 26 && countZ >= 4 && allWarnDone) {
              ready = true; break;
            }
          }
          ${cleanOverlayJs}
          st.camX = ${typ === 22 ? 35 : 222};
          q.render();
          return { ready, activeZones, ultFlag: w.get_player(0, 28) };
        })()`);
        check('特写抓帧：' + (typ === 22 ? '天秤命运衡量法阵激活' : '水瓶银河倒灌四道瀑布全部激活') + '且无 cut-in 遮挡',
          uShotRes.ready && uShotRes.activeZones >= (typ === 22 ? 1 : 4), JSON.stringify(uShotRes));
        await shot(fname, false);
      }

      // 3c) 射手 J 第三段「七星散射箭」五向星矢扇面（真实连按 3 次 J 打到 j_pos=2）
      const sagShot = await evalJs(`(() => {
        const q = window.__ARENA_QA__, w = q.wasm, st = q.state;
        q.startMatch([24, 16], '2p');
        q.setFreeze(true);
        q.setStage(0); q.stepSim(2.6);
        w.qa_place_player(0, -210, 0, 1); w.qa_place_player(1, 390, 0, -1);
        q.stepSim(0.05);
        const tapJ = () => { st.keys.clear(); st.keys.add('KeyJ'); q.stepSim(0.03); st.keys.delete('KeyJ'); };
        // J1 -> 链到 J2 -> 链到 J3（j_pos=2 远程五向扇）
        tapJ();
        for (let i = 0; i < 60 && !(w.get_player(0, 46) > 0.5 && w.get_player(0, 9) >= 0.12); i++) q.stepSim(1 / 120);
        tapJ();
        for (let i = 0; i < 80 && !(w.get_player(0, 47) === 1 && w.get_player(0, 46) > 0.5 && w.get_player(0, 9) >= 0.16); i++) q.stepSim(1 / 120);
        tapJ();
        const sA1 = w.get_j_spec(24, 2, 2);
        for (let i = 0; i < 120 && !(w.get_player(0, 47) === 2 && w.get_player(0, 9) >= sA1 + 0.055); i++) q.stepSim(1 / 120);
        let nArrows = 0;
        for (let k = 0; k < 40; k++) if (w.get_projectile(k, 0) > 0.5 && w.get_projectile(k, 5) === 0) nArrows++;
        ${cleanOverlayJs}
        st.camX = w.get_player(0, 0) - 30;
        q.render();
        return { jPos: w.get_player(0, 47), actionT: +w.get_player(0, 9).toFixed(3), nArrows };
      })()`);
      check('特写抓帧：射手 J 链真实推进到第 3 段（j_pos=2）远程扇射弹体已在画面飞行',
        sagShot.jPos === 2 && sagShot.nArrows >= 3, JSON.stringify(sagShot));
      await shot('50-zodiac-sagittarius-j-ranged.png', false);

      // 3d) 双鱼 U 双生灵鱼正弦游动、白羊近战 J 窄净冲击（get_j_spec 修复后）、天秤近战细弯月刀光
      const closeUpJs = async (fnBody) => await evalJs(`(() => {
        const q = window.__ARENA_QA__, w = q.wasm, st = q.state;
        ${fnBody}
        ${cleanOverlayJs}
        q.render();
      })()`);

      const pisRes = await closeUpJs(`
        q.startMatch([27, 4], '2p'); q.setFreeze(true); q.setStage(0); q.stepSim(2.6);
        w.qa_place_player(0, -170, 0, 1); w.qa_place_player(1, 300, 0, -1); q.stepSim(0.05);
        st.keys.add('KeyU'); q.stepSim(0.05); st.keys.delete('KeyU');
        let seenFish = false;
        for (let i = 0; i < 140; i++) {
          q.stepSim(1 / 120);
          let nFish = 0;
          for (let k = 0; k < 40; k++) if (w.get_projectile(k, 0) > 0.5 && w.get_projectile(k, 8) === 6 && w.get_projectile(k, 5) === 0) nFish++;
          if (nFish >= 2) { for (let s = 0; s < 16; s++) q.stepSim(1 / 120); seenFish = true; break; }
        }
        st.cutin.life = 0; st.camX = 0; st.camY = 0; q.render();
        return { seenFish };
      `);
      check('特写抓帧：双鱼 U 双生灵鱼正弦游动弹体在画面存活', pisRes.seenFish === true, JSON.stringify(pisRes));
      await shot('51-zodiac-pisces-twin-fish.png', false);

      const ariesRes = await closeUpJs(`
        q.startMatch([16, 7], '2p'); q.setFreeze(true); q.setStage(0); q.stepSim(2.6);
        w.qa_place_player(0, -75, 0, 1); w.qa_place_player(1, 52, 0, -1); q.stepSim(0.05);
        st.keys.add('KeyJ'); q.stepSim(0.03); st.keys.delete('KeyJ');
        for (let i = 0; i < 50 && !(w.get_player(0, 46) > 0.5 && w.get_player(0, 47) === 0 && w.get_player(0, 9) >= 0.088); i++) q.stepSim(1 / 120);
        st.cutin.life = 0; st.camX = -12; st.camY = 0; q.render();
        return { jActive: w.get_player(0, 46), jPos: w.get_player(0, 47), reach: w.get_j_spec(16, 0, 3), kind: w.get_j_spec(16, 0, 10), hp1: w.get_player(1, 5) };
      `);
      check('特写抓帧：白羊近战 J1 处于出招活跃帧且 get_j_spec 近战 reach=144 生效',
        ariesRes.jActive > 0.5 && ariesRes.jPos === 0 && ariesRes.reach === 144, JSON.stringify(ariesRes));
      await shot('52-zodiac-aries-j-blade-clean.png', false);

      const libraJRes = await closeUpJs(`
        q.startMatch([22, 16], '2p'); q.setFreeze(true); q.setStage(0); q.stepSim(2.6);
        w.qa_place_player(0, -75, 0, 1); w.qa_place_player(1, 52, 0, -1); q.stepSim(0.05);
        st.keys.add('KeyJ'); q.stepSim(0.03); st.keys.delete('KeyJ');
        for (let i = 0; i < 50 && !(w.get_player(0, 46) > 0.5 && w.get_player(0, 47) === 0 && w.get_player(0, 9) >= 0.098); i++) q.stepSim(1 / 120);
        st.cutin.life = 0; st.camX = -12; st.camY = 0; q.render();
        return { jActive: w.get_player(0, 46), jPos: w.get_player(0, 47), reach: w.get_j_spec(22, 0, 3), kind: w.get_j_spec(22, 0, 10) };
      `);
      check('特写抓帧：天秤近战圣剑 J1 处于窄刀光活跃帧',
        libraJRes.jActive > 0.5 && libraJRes.jPos === 0 && libraJRes.reach === 148, JSON.stringify(libraJRes));
      await shot('53-zodiac-libra-j-crescent.png', false);

      // 收尾恢复干净状态，避免援助/按键残留影响后续错误汇总
      await evalJs(`(() => {
        const q = window.__ARENA_QA__, st = q.state;
        st.keys.clear();
        st.assists = [0, 2];
        st.pickFilter = 'all';
        q.wasm.set_assist_btn(0, 0);
        q.wasm.set_assist_btn(1, 0);
        q.wasm.set_assist(0, 0);
        q.wasm.set_assist(1, 2);
        st.matchPicks = [0, 7];
        q.wasm.init_match(0, 7, 0, 1);
        q.setStage(0);
        q.stepSim(2.6);
        q.setFreeze(false);
        q.render();
      })()`);
      await sleep(120);
    }

    // ---------- EXTRAMOVES_E2E_BLOCK：四技(L+U)/超杀(W+I)/极意(S+I) 全链路验证与视觉抓帧 ----------
    await cdp.send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 800, deviceScaleFactor: 1, mobile: false });
    await cdp.send('Emulation.setTouchEmulationEnabled', { enabled: false, maxTouchPoints: 1 });

    // A) 选人档案文案、动态键位条、触屏动作键数量不膨胀（走真实按钮 .click() 事件链回选人页）
    const extraDocRes = await evalJs(`(() => {
      const q = window.__ARENA_QA__, st = q.state;
      q.setFreeze(false);
      document.body.classList.remove('is-touch-mode');
      const click = (id) => { const el = document.getElementById(id); if (el) el.click(); };
      click('btnPause'); click('btnPauseQuit');
      click('btnQuickStart');
      const card0 = document.querySelector('.roster-card[data-type="0"]');
      if (card0) card0.click();
      const dIntj = document.getElementById('skillDesc0')?.textContent || '';
      const cardLeo = document.querySelector('.roster-card[data-type="20"]');
      if (cardLeo) cardLeo.click();
      const dLeo = document.getElementById('skillDesc0')?.textContent || '';
      const gw0 = document.getElementById('guideWrap0')?.textContent || '';
      const gw1 = document.getElementById('guideWrap1')?.textContent || '';
      const skArrOk = q.SKILLS.length === 28 && q.SKILLS.every((sk) => sk.fourth && sk.ult2 && sk.ult3 && sk.ult2Desc && sk.ult3Desc);
      return {
        intjFourth: dIntj.includes('L+U（P2 3+4）') && dIntj.includes('双车错'),
        intjSuperApex: dIntj.includes('经纬杀阵') && dIntj.includes('神之一手·天下局'),
        intjOldKept: dIntj.includes('W/↑+U') && dIntj.includes('S/↓+U') && dIntj.includes('棋阵护王'),
        leoApexName: dLeo.includes('狮子宫·日神王座降临') && dLeo.includes('王者日轮'),
        guide0: gw0.includes('四技') && gw0.includes('超杀') && gw0.includes('极意') && gw0.includes('三技') && gw0.includes('必杀'),
        guide1: gw1.includes('四技') && gw1.includes('超杀') && gw1.includes('极意') && gw1.includes('3+4'),
        tactCount: document.querySelectorAll('.tact').length,
        skArrOk,
      };
    })()`);
    check('选人档案完整追加四技/超杀/极意文案且保留旧技能与普攻说明，28 人数据表全齐',
      extraDocRes.intjFourth && extraDocRes.intjSuperApex && extraDocRes.intjOldKept && extraDocRes.leoApexName && extraDocRes.skArrOk,
      JSON.stringify(extraDocRes));
    check('键位提示条新增 L+U 四技 / W+I 超杀 / S+I 极意（含 P2 3+4 等键位）且不丢旧提示，触屏动作键仍为 6 个不新增第 7 键',
      extraDocRes.guide0 && extraDocRes.guide1 && extraDocRes.tactCount === 6, JSON.stringify(extraDocRes));

    // B) 桌面真实 CDP 键盘事件：L+U 四技、HUD 四技提示与释放后恢复、跑动不按 L 仍主 U、P2 3+4 四技
    await evalJs(`(() => {
      const q = window.__ARENA_QA__;
      q.startMatch([0, 8], '2p');
      q.setFreeze(true);
      q.setStage(0);
      q.stepSim(2.6);
      q.wasm.qa_place_player(0, -140, 0, 1);
      q.wasm.qa_place_player(1, 220, 0, -1);
      q.stepSim(0.05);
      q.state.keys.clear();
    })()`);
    await keyDown('KeyL');
    await evalJs(`window.__ARENA_QA__.stepSim(0.04)`);
    await keyDown('KeyU');
    await evalJs(`window.__ARENA_QA__.stepSim(0.07)`);
    await keyUp('KeyU');
    const p1B3 = await evalJs(`(() => {
      const q = window.__ARENA_QA__, w = q.wasm;
      q.stepSim(0.06);
      return {
        v: w.get_player(0, 35), ult: w.get_player(0, 28), cd3: w.get_player(0, 52), ucd: w.get_player(0, 17),
        hudHeld: document.getElementById('skillStatus0').textContent,
      };
    })()`);
    await keyUp('KeyL');
    const hudRel = await evalJs(`(() => { const q = window.__ARENA_QA__; q.stepSim(0.04); return document.getElementById('skillStatus0').textContent; })()`);
    check('桌面真实键盘 L+U 释放四技：variant=3、四技独立冷却 field52 生效、不污染主 U 冷却，按住 L 时 HUD 显示四技冷却、松开恢复常规技能状态',
      p1B3.v === 3 && p1B3.ult < 0.5 && p1B3.cd3 > 2.0 && p1B3.ucd < 0.05 && p1B3.hudHeld.includes('四技') && !hudRel.includes('四技'),
      JSON.stringify({ ...p1B3, hudRel }));

    // 四技冷却中再按 L+U 保底退回主 U
    await evalJs(`window.__ARENA_QA__.state.keys.clear()`);
    await evalJs(`(() => {
      const q = window.__ARENA_QA__, w = q.wasm;
      for (let i = 0; i < 240 && w.get_player(0, 8) !== 0; i++) q.stepSim(1 / 60);
      w.qa_place_player(0, -140, 0, 1); w.qa_place_player(1, 320, 0, -1);
      q.stepSim(0.05);
    })()`);
    await keyDown('KeyL');
    await keyDown('KeyU');
    await evalJs(`window.__ARENA_QA__.stepSim(0.06)`);
    await keyUp('KeyU');
    await keyUp('KeyL');
    const fbDesktop = await evalJs(`(() => {
      const q = window.__ARENA_QA__, w = q.wasm;
      const v = w.get_player(0, 35), cd3 = w.get_player(0, 52);
      q.stepSim(0.2);
      return { v, cd3, ucd: w.get_player(0, 17) };
    })()`);
    check('桌面四技冷却中按 L+U 真实退回主 U（variant=0、主 U 冷却起转）',
      fbDesktop.v === 0 && fbDesktop.cd3 > 1.0 && fbDesktop.ucd > 0.2, JSON.stringify(fbDesktop));

    // 跑动按住 D（不按 L）+ U 仍出主 U
    await evalJs(`(() => {
      const q = window.__ARENA_QA__, w = q.wasm;
      q.startMatch([0, 8], '2p'); q.setFreeze(true); q.setStage(0); q.stepSim(2.6);
      w.qa_place_player(0, -200, 0, 1); w.qa_place_player(1, 450, 0, -1); q.stepSim(0.05);
    })()`);
    await keyDown('KeyD');
    await evalJs(`window.__ARENA_QA__.stepSim(0.25)`);
    await keyDown('KeyU');
    await evalJs(`window.__ARENA_QA__.stepSim(0.06)`);
    await keyUp('KeyU');
    await keyUp('KeyD');
    const runURes = await evalJs(`(() => { const w = window.__ARENA_QA__.wasm; return { v: w.get_player(0, 35), cd3: w.get_player(0, 52) }; })()`);
    check('桌面按住 D 跑动不按 L 时按 U 仍放主技能不误触四技', runURes.v === 0 && runURes.cd3 === 0, JSON.stringify(runURes));

    // P2 3+4 四技
    await evalJs(`(() => {
      const q = window.__ARENA_QA__, w = q.wasm;
      q.startMatch([14, 25], '2p'); q.setFreeze(true); q.setStage(0); q.stepSim(2.6);
      w.qa_place_player(0, -200, 0, 1); w.qa_place_player(1, 200, 0, -1); q.stepSim(0.05);
      q.state.keys.clear();
    })()`);
    await keyDown('Digit3');
    await keyDown('Digit4');
    await evalJs(`window.__ARENA_QA__.stepSim(0.08)`);
    await keyUp('Digit4');
    await keyUp('Digit3');
    const p2B3 = await evalJs(`(() => { const w = window.__ARENA_QA__.wasm; return { v: w.get_player(1, 35), cd3: w.get_player(1, 52) }; })()`);
    check('P2 真实键盘 3+4 释放四技（摩羯山羊登岩 variant=3、独立四技冷却）', p2B3.v === 3 && p2B3.cd3 > 2.0, JSON.stringify(p2B3));

    // C) W+I / S+I 真实 CDP 键盘 + 余气保留 + cut-in 文案与 superKind 分档
    const farmJs = (target) => `(() => {
      const q = window.__ARENA_QA__, w = q.wasm, st = q.state;
      st.keys.clear();
      let guard = 0;
      while (w.get_player(0, 6) < ${target} - 0.01 && guard++ < 80) {
        for (let i = 0; i < 120 && (w.get_player(0, 8) !== 0 || w.get_player(0, 7) > 0.01); i++) q.stepSim(1 / 120);
        w.qa_place_player(0, -60, 0, 1); w.qa_place_player(1, 12, 0, -1);
        const en0 = w.get_player(0, 6);
        st.keys.add('KeyJ');
        for (let f = 0; f < 96 && w.get_player(0, 6) <= en0 + 0.01; f++) q.stepSim(1 / 120);
        st.keys.delete('KeyJ');
        for (let f = 0; f < 90 && w.get_player(0, 8) !== 0; f++) q.stepSim(1 / 120);
      }
      st.keys.clear();
      for (let i = 0; i < 80 && (w.get_player(0, 8) !== 0 || w.get_player(0, 7) > 0.02); i++) q.stepSim(1 / 60);
      w.qa_place_player(0, -260, 0, 1); w.qa_place_player(1, 360, 0, -1);
      q.stepSim(0.15);
    })()`;

    await evalJs(`(() => { const q = window.__ARENA_QA__; q.startMatch([6, 5], 'ai'); q.setFreeze(true); q.setStage(0); q.stepSim(2.6); q.state.keys.clear(); q.wasm.qa_place_player(1, 420, 0, -1); q.stepSim(0.05); })()`);
    await keyDown('KeyW'); await keyDown('KeyI');
    await evalJs(`window.__ARENA_QA__.stepSim(0.07)`);
    await keyUp('KeyI'); await keyUp('KeyW');
    const wLow = await evalJs(`(() => { const w = window.__ARENA_QA__.wasm; return { ult: w.get_player(0, 28), e: w.get_player(0, 6) }; })()`);
    check('桌面 W+I 在 0 能量时按了也不放出超杀', wLow.ult < 0.5 && wLow.e < 1, JSON.stringify(wLow));

    await evalJs(`(() => { const q = window.__ARENA_QA__; q.startMatch([5, 8], 'ai'); q.setFreeze(true); q.setStage(0); q.stepSim(2.6); })()`);
    await evalJs(farmJs(53));
    const enPreW = await evalJs(`window.__ARENA_QA__.wasm.get_player(0, 6)`);
    await keyDown('KeyW'); await keyDown('KeyI');
    await evalJs(`window.__ARENA_QA__.stepSim(0.07)`);
    await keyUp('KeyI'); await keyUp('KeyW');
    const wMid = await evalJs(`(() => {
      const q = window.__ARENA_QA__, w = q.wasm;
      return { ult: w.get_player(0, 28), v: w.get_player(0, 35), e: w.get_player(0, 6), awk: w.get_player(0, 32), cutName: q.state.cutin && q.state.cutin.name, superKind: q.state.cutin && q.state.cutin.superKind, wantName: q.SKILLS[5].ult2 };
    })()`);
    check('桌面未觉醒 W+I 半气超杀：真实扣 50 余气保留、ult+variant=1、cut-in 名称为专属超杀且 superKind=1',
      enPreW >= 50 && enPreW < 99 && wMid.awk < 0.5 && wMid.ult > 0.5 && wMid.v === 1 && Math.abs((enPreW - wMid.e) - 50) < 3.0 && wMid.e > 0.5 && wMid.cutName === wMid.wantName && wMid.superKind === 1,
      JSON.stringify({ enPreW, ...wMid }));

    await evalJs(`(() => { const q = window.__ARENA_QA__; q.startMatch([5, 8], 'ai'); q.setFreeze(true); q.setStage(0); q.stepSim(2.6); })()`);
    await evalJs(farmJs(100));
    const enPreS = await evalJs(`window.__ARENA_QA__.wasm.get_player(0, 6)`);
    await keyDown('KeyS'); await keyDown('KeyI');
    await evalJs(`window.__ARENA_QA__.stepSim(0.07)`);
    await keyUp('KeyI'); await keyUp('KeyS');
    const sFull = await evalJs(`(() => {
      const q = window.__ARENA_QA__, w = q.wasm;
      return { ult: w.get_player(0, 28), v: w.get_player(0, 35), e: w.get_player(0, 6), inv: w.get_player(0, 19), cutName: q.state.cutin && q.state.cutin.name, superKind: q.state.cutin && q.state.cutin.superKind, wantName: q.SKILLS[5].ult3 };
    })()`);
    check('桌面 S+I 满气极意奥义：100 气清空、起手长无敌、ult+variant=2、cut-in 名称取极意专属名且 superKind=2',
      enPreS >= 99.5 && sFull.e < 1.5 && sFull.ult > 0.5 && sFull.v === 2 && sFull.inv > 0.2 && sFull.cutName === sFull.wantName && sFull.superKind === 2,
      JSON.stringify({ enPreS, ...sFull }));

    // D) 手机触屏多指组合（多 pointerId PointerEvent 走真实触屏处理器）与副文案
    const touchExtraRes = await evalJs(`(() => {
      const q = window.__ARENA_QA__, w = q.wasm, st = q.state;
      document.body.classList.add('is-touch-mode');
      const fire = (el, type, pid) => { if (el) el.dispatchEvent(new PointerEvent(type, { bubbles: true, cancelable: true, pointerId: pid, button: 0 })); };
      const bDash = document.getElementById('tbtnDash'), bSkill = document.getElementById('tbtnSkill'), bUlt = document.getElementById('tbtnUlt');
      const bUp = document.querySelector('.tbtn[data-touch="KeyW"]'), bDown = document.querySelector('.tbtn[data-touch="KeyS"]');
      const subSk = () => document.getElementById('touchSkillSub')?.textContent || '';
      const subUl = () => document.getElementById('touchUltSub')?.textContent || '';

      // 1) 按住冲 + 点技 = 四技
      q.startMatch([8, 5], 'ai'); q.setFreeze(true); q.setStage(0); q.stepSim(2.6);
      w.qa_place_player(0, -180, 0, 1); w.qa_place_player(1, 460, 0, -1); q.stepSim(0.05);
      st.keys.clear();
      fire(bDash, 'pointerdown', 9101); q.stepSim(0.04);
      const dashSubSk = subSk();
      fire(bSkill, 'pointerdown', 9102); q.stepSim(0.1);
      const tB3 = { v: w.get_player(0, 35), cd3: w.get_player(0, 52), inL: st.keys.has('KeyL'), inU: st.keys.has('KeyU') };
      const b3SubAfter = subSk(); // 仍按住冲刺键读取四技冷却小字
      fire(bSkill, 'pointerup', 9102); fire(bDash, 'pointerup', 9101); q.stepSim(0.04);

      const farmTouch = (target) => {
        st.keys.clear();
        let guard = 0;
        while (w.get_player(0, 6) < target - 0.01 && guard++ < 80) {
          for (let i = 0; i < 120 && (w.get_player(0, 8) !== 0 || w.get_player(0, 7) > 0.01); i++) q.stepSim(1 / 120);
          w.qa_place_player(0, -60, 0, 1); w.qa_place_player(1, 12, 0, -1);
          const en0 = w.get_player(0, 6);
          st.keys.add('KeyJ');
          for (let f = 0; f < 96 && w.get_player(0, 6) <= en0 + 0.01; f++) q.stepSim(1 / 120);
          st.keys.delete('KeyJ');
          for (let f = 0; f < 90 && w.get_player(0, 8) !== 0; f++) q.stepSim(1 / 120);
        }
        st.keys.clear();
        for (let i = 0; i < 80 && (w.get_player(0, 8) !== 0 || w.get_player(0, 7) > 0.02); i++) q.stepSim(1 / 60);
        q.stepSim(0.2);
      };

      // 2) 按住 ▲ + 点奥 = 半气超杀（副文案显示超杀）
      q.startMatch([5, 8], 'ai'); q.setFreeze(true); q.setStage(0); q.stepSim(2.6);
      farmTouch(53);
      w.qa_place_player(0, -160, 0, 1); w.qa_place_player(1, 520, 0, -1); q.stepSim(0.05);
      const enBeforeTouchW = w.get_player(0, 6);
      fire(bUp, 'pointerdown', 9201); q.stepSim(0.04);
      const subUlUp = subUl();
      fire(bUlt, 'pointerdown', 9202); q.stepSim(0.08);
      const tW = { ult: w.get_player(0, 28), v: w.get_player(0, 35), e: w.get_player(0, 6) };
      fire(bUlt, 'pointerup', 9202); fire(bUp, 'pointerup', 9201); q.stepSim(0.04);

      // 3) 按住 ▼ + 点奥 = 满气极意（副文案显示极意）
      q.startMatch([20, 8], 'ai'); q.setFreeze(true); q.setStage(0); q.stepSim(2.6);
      farmTouch(100);
      w.qa_place_player(0, -160, 0, 1); w.qa_place_player(1, 560, 0, -1); q.stepSim(0.05);
      const enBeforeTouchS = w.get_player(0, 6);
      fire(bDown, 'pointerdown', 9301); q.stepSim(0.04);
      const subUlDown = subUl();
      fire(bUlt, 'pointerdown', 9302); q.stepSim(0.08);
      const tS = { ult: w.get_player(0, 28), v: w.get_player(0, 35), e: w.get_player(0, 6) };
      fire(bUlt, 'pointerup', 9302); fire(bDown, 'pointerup', 9301);
      st.keys.clear();
      q.stepSim(0.05);
      document.body.classList.remove('is-touch-mode');
      return { dashSubSk, tB3, b3SubAfter, enBeforeTouchW, subUlUp, tW, enBeforeTouchS, subUlDown, tS };
    })()`);
    check('手机触屏「按住冲点技」真实放四技且技键小字显示四技/冷却秒数',
      touchExtraRes.dashSubSk === '四技' && touchExtraRes.tB3.v === 3 && touchExtraRes.tB3.cd3 > 2.0 && touchExtraRes.b3SubAfter.includes('s'),
      JSON.stringify(touchExtraRes));
    check('手机触屏「按住 ▲ 点奥」真实放 W+I 超杀且奥键小字显示超杀',
      touchExtraRes.enBeforeTouchW >= 50 && touchExtraRes.subUlUp === '超杀' && touchExtraRes.tW.ult > 0.5 && touchExtraRes.tW.v === 1,
      JSON.stringify({ en: touchExtraRes.enBeforeTouchW, sub: touchExtraRes.subUlUp, tW: touchExtraRes.tW }));
    check('手机触屏「按住 ▼ 点奥」在满气时真实放 S+I 极意且奥键小字显示极意',
      touchExtraRes.enBeforeTouchS >= 99.5 && touchExtraRes.subUlDown === '极意' && touchExtraRes.tS.ult > 0.5 && touchExtraRes.tS.e < 1.5 && touchExtraRes.tS.v === 2,
      JSON.stringify({ en: touchExtraRes.enBeforeTouchS, sub: touchExtraRes.subUlDown, tS: touchExtraRes.tS }));

    // D2) 防吞键回归：同一帧内按下并立即松开（不经过任何中间 tick）也绝不吞键
    const latchRes = await evalJs(`(() => {
      const q = window.__ARENA_QA__, w = q.wasm, st = q.state;
      // 键盘同帧 down+up
      q.startMatch([0, 8], 'ai'); q.setFreeze(true); q.setStage(0); q.stepSim(2.6);
      w.qa_place_player(0, -260, 0, 1); w.qa_place_player(1, 480, 0, -1); q.stepSim(0.05);
      window.dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyU', bubbles: true, cancelable: true }));
      window.dispatchEvent(new KeyboardEvent('keyup', { code: 'KeyU', bubbles: true, cancelable: true }));
      const releasedBeforeTick = !st.keys.has('KeyU');
      q.stepSim(0.06);
      const kbCd = w.get_player(0, 17);
      // 触屏同帧 down+up
      q.startMatch([0, 8], 'ai'); q.setFreeze(true); q.setStage(0); q.stepSim(2.6);
      w.qa_place_player(0, -260, 0, 1); w.qa_place_player(1, 480, 0, -1); q.stepSim(0.05);
      document.body.classList.add('is-touch-mode');
      const bSkill = document.getElementById('tbtnSkill');
      bSkill.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true, pointerId: 9501, button: 0 }));
      bSkill.dispatchEvent(new PointerEvent('pointerup', { bubbles: true, cancelable: true, pointerId: 9501, button: 0 }));
      const touchReleasedBeforeTick = !st.keys.has('KeyU');
      q.stepSim(0.06);
      const touchCd = w.get_player(0, 17);
      st.keys.clear(); q.stepSim(0.04);
      document.body.classList.remove('is-touch-mode');
      return { releasedBeforeTick, kbCd, touchReleasedBeforeTick, touchCd };
    })()`);
    check('防吞键按下沿锁存：键盘与触屏在同一模拟帧间隙内极短按下并松开均照常放出技能（绝不吞指令）',
      latchRes.releasedBeforeTick && latchRes.kbCd > 0.3 && latchRes.touchReleasedBeforeTick && latchRes.touchCd > 0.3,
      JSON.stringify(latchRes));

    // E) VFX 零异常与 save/restore 严格配对冒烟（2240 次全 style×behavior 组合 + 28×3 真实施法全流程渲染）
    const vfxSmoke = await evalJs(`(() => {
      const q = window.__ARENA_QA__, w = q.wasm, st = q.state;
      const cv = document.createElement('canvas');
      cv.width = 1600; cv.height = 900;
      const g = cv.getContext('2d');
      let saveDepth = 0, minDepth = 0, calls = 0;
      const origSave = g.save.bind(g), origRestore = g.restore.bind(g);
      g.save = () => { saveDepth++; origSave(); };
      g.restore = () => { saveDepth--; if (saveDepth < minDepth) minDepth = saveDepth; origRestore(); };
      q.startMatch([0, 1], '2p'); q.setFreeze(true); q.setStage(0); q.stepSim(2.6);
      let err = '';
      try {
        for (const rr of [14, 38]) {
          for (let style = 500; style < 640; style++) {
            for (let b = 0; b <= 7; b++) {
              g.save();
              g.translate(0, 0);
              q.drawExtraSkillObject(g, 0, 300 + (style % 7) * 20, 400, rr, b, style, 1234);
              g.restore();
              calls++;
            }
          }
        }
      } catch (e) { err = String(e && e.stack || e); }
      const smokeDepthOk = saveDepth === 0 && minDepth >= 0 && calls === 2240;

      // 28 人各释放 L+U、W+I、S+I，全流程 stepSim + 定期 q.render() 检查无异常
      const farmFast = (target) => {
        st.keys.clear();
        let guard = 0;
        while (w.get_player(0, 6) < target - 0.01 && guard++ < 80) {
          for (let i = 0; i < 120 && (w.get_player(0, 8) !== 0 || w.get_player(0, 7) > 0.01); i++) q.stepSim(1 / 120);
          w.qa_place_player(0, -60, 0, 1); w.qa_place_player(1, 12, 0, -1);
          const en0 = w.get_player(0, 6);
          st.keys.add('KeyJ');
          for (let f = 0; f < 96 && w.get_player(0, 6) <= en0 + 0.01; f++) q.stepSim(1 / 120);
          st.keys.delete('KeyJ');
          for (let f = 0; f < 90 && w.get_player(0, 8) !== 0; f++) q.stepSim(1 / 120);
        }
        st.keys.clear();
        for (let i = 0; i < 80 && (w.get_player(0, 8) !== 0 || w.get_player(0, 7) > 0.02); i++) q.stepSim(1 / 60);
        q.stepSim(0.2);
      };
      let liveCasts = 0, liveOk = 0, liveErr = '', liveDetail = '';
      try {
        for (let typ = 0; typ < 28; typ++) {
          for (const mode of [3, 1, 2]) {
            q.startMatch([typ, (typ + 9) % 28], '2p'); q.setFreeze(true); q.setStage(typ % 5); q.stepSim(2.6);
            if (mode === 3) {
              st.keys.add('KeyL'); st.keys.add('KeyU'); q.stepSim(0.08); st.keys.delete('KeyU'); st.keys.delete('KeyL');
            } else if (mode === 1) {
              farmFast(54);
              w.qa_place_player(1, Math.min(1100, w.get_player(0, 0) + 420), 0, -1);
              st.keys.add('KeyW'); st.keys.add('KeyI'); q.stepSim(0.08); st.keys.delete('KeyI'); st.keys.delete('KeyW');
            } else {
              farmFast(100);
              w.qa_place_player(1, Math.min(1100, w.get_player(0, 0) + 430), 0, -1);
              st.keys.add('KeyS'); st.keys.add('KeyI'); q.stepSim(0.08); st.keys.delete('KeyI'); st.keys.delete('KeyS');
            }
            for (let s = 0; s < 36; s++) {
              q.stepSim(1 / 30);
              if (s % 2 === 0) q.render();
              if (s === 10) st.cutin.life = 0;
            }
            st.cutin.life = 0; st.flash.life = 0;
            q.render();
            liveCasts++;
          }
        }
      } catch (e) {
        liveErr = String(e && e.stack || e);
        liveDetail = 'at casts=' + liveCasts;
      }
      st.keys.clear();
      return { err, smokeDepthOk, calls, saveDepth, minDepth, liveCasts, liveErr, liveDetail };
    })()`);
    check('新招式全部 style(500..639)×behavior(0..7) 共 2240 次绘制零异常且 canvas save/restore 严格平衡',
      vfxSmoke.err === '' && vfxSmoke.smokeDepthOk, JSON.stringify(vfxSmoke));
    check('28 名角色 × 四技/超杀/极意共 84 招真实施法与持续画面渲染（含法阵预警/激活、飞行、爆裂、cut-in）零 JS 异常',
      vfxSmoke.liveCasts === 84 && vfxSmoke.liveErr === '', JSON.stringify({ casts: vfxSmoke.liveCasts, err: vfxSmoke.liveErr, d: vfxSmoke.liveDetail }));

    // G) 新母题号段（空中 800..1023、地面 1024..1279、爆裂 1300..1423、前摇/出手动作与巨物碑）全量离屏冒烟 + 112 次真实空中分支施法
    const vfxExtra = await evalJs(`(() => {
      const q = window.__ARENA_QA__, w = q.wasm, st = q.state;
      const cv = document.createElement('canvas');
      cv.width = 2000; cv.height = 1200;
      const g = cv.getContext('2d');
      let saveDepth = 0, minDepth = 0, alphaBad = 0, calls = 0, err = '';
      const origSave = g.save.bind(g), origRestore = g.restore.bind(g);
      g.save = () => { saveDepth++; origSave(); };
      g.restore = () => { saveDepth--; if (saveDepth < minDepth) minDepth = saveDepth; origRestore(); };
      const checkCtx = () => {
        if (saveDepth !== 0 || minDepth < 0) return false;
        if (Math.abs(g.globalAlpha - 1) > 1e-5) { alphaBad++; g.globalAlpha = 1; return false; }
        return true;
      };
      q.startMatch([0, 1], '2p'); q.setFreeze(true); q.setStage(0); q.stepSim(2.6);
      const airVels = [[380, 0], [-380, 0], [260, -340], [-260, -340], [260, 340], [-260, 340]];
      const gndVels = [[380, 0], [-380, 0], [260, -300], [-260, 300]];
      try {
        for (let typ = 0; typ < 28; typ++) {
          const fx = q.TYPE_FX[typ] || q.TYPE_FX[0];
          for (let sub = 0; sub < 5; sub++) {
            const stl = 800 + typ * 8 + sub;
            for (const b of [0, 1, 2, 5, 6]) {
              for (const [vx, vy] of airVels) {
                for (const rr of [12, 22]) {
                  g.save();
                  q.drawThemedAirProjectile(g, 3, 500, 400, rr, b, stl, vx, vy, fx, 1234, 0.25, 0.4, 0.35);
                  g.restore();
                  calls++;
                  if (!checkCtx()) throw new Error('air ctx imbalance style=' + stl + ' b=' + b);
                }
              }
            }
          }
          for (let v = 0; v < 4; v++) {
            for (const isAir of [false, true]) {
              for (const isUlt of [false, true]) {
                for (const fired of [false, true]) {
                  const at = fired ? 0.2 : 0.04;
                  g.save();
                  q.drawThemedSkillCast(g, typ, v, isAir, isUlt, 400, 700, v % 2 ? -1 : 1, at, fired, { wx: 400 + (v % 2 ? -22 : 22), wy: 615 }, fx, 1234);
                  g.restore();
                  calls++;
                  if (!checkCtx()) throw new Error('cast ctx imbalance typ=' + typ);
                }
              }
            }
          }
          for (const tag of [2, 3]) {
            for (const age of [0.2, 0.65]) {
              g.save();
              q.drawUltMonument(g, 500, 900, typ, tag, fx, age, age - 0.35, 1234);
              g.restore();
              calls++;
              if (!checkCtx()) throw new Error('monument ctx imbalance typ=' + typ + ' tag=' + tag);
            }
          }
        }
        for (let typ = 0; typ < 16; typ++) {
          const fx = q.TYPE_FX[typ] || q.TYPE_FX[0];
          for (let slot = 0; slot < 8; slot++) {
            const stl = 1024 + typ * 8 + slot;
            for (const b of [0, 1, 2, 5, 6]) {
              for (const [vx, vy] of gndVels) {
                g.save();
                q.drawGroundSkillShot(g, 2, 500, 500, 16, b, stl, vx, vy, fx, 1234, 0.3, 0.4, 0.35);
                g.restore();
                calls++;
                if (!checkCtx()) throw new Error('gnd shot ctx imbalance style=' + stl);
              }
            }
          }
          for (let variant = 0; variant < 4; variant++) {
            for (const prog of [0.1, 0.5, 0.9]) {
              g.save();
              q.drawGroundSignatureBurst(g, 500, 500, 30, prog, typ, variant, fx, 7);
              g.restore();
              calls++;
              if (!checkCtx()) throw new Error('gnd burst ctx imbalance typ=' + typ);
            }
          }
        }
      } catch (e) {
        err = String(e && e.stack || e) + ' at calls=' + calls;
      }

      // 112 次真实空中分支施法（28 角色 × 空中 U / W+U / S+U / L+U）通过引擎按键触发并采样 800..1023 弹体
      let airCasts = 0, castsWithAirProj = 0, airLiveErr = '';
      const seenStyles = new Set();
      const charsWithAir = new Set();
      try {
        const modKey = ['', 'KeyW', 'KeyS', 'KeyL'];
        for (let typ = 0; typ < 28; typ++) {
          for (let av = 0; av < 4; av++) {
            q.startMatch([typ, (typ + 11) % 28], '2p'); q.setFreeze(true); q.setStage(typ % 5); q.stepSim(2.6);
            st.keys.clear();
            w.qa_place_player(0, -180, 190, 1);
            w.qa_place_player(1, 620, 0, -1);
            q.stepSim(0.03);
            if (modKey[av]) st.keys.add(modKey[av]);
            st.keys.add('KeyU');
            q.stepSim(0.05);
            st.keys.clear();
            let sawAirShot = false;
            for (let s = 0; s < 40; s++) {
              q.stepSim(1 / 60);
              for (let k = 0; k < 40; k++) {
                if (w.get_projectile(k, 0) > 0.5 && Math.floor(w.get_projectile(k, 5)) === 0) {
                  const ps = Math.round(w.get_projectile(k, 13));
                  if (ps >= 800 && ps < 1024) {
                    sawAirShot = true;
                    seenStyles.add(ps);
                  }
                }
              }
              if (s % 4 === 0) q.render();
            }
            st.cutin.life = 0; st.flash.life = 0;
            airCasts++;
            if (sawAirShot) { castsWithAirProj++; charsWithAir.add(typ); }
          }
        }
      } catch (e) {
        airLiveErr = String(e && e.stack || e) + ' at airCasts=' + airCasts;
      }
      st.keys.clear(); st.cutin.life = 0; st.flash.life = 0;
      q.setFreeze(false); q.render();
      return { err, calls, saveDepth, minDepth, alphaBad, airCasts, castsWithAirProj, charsWithAir: charsWithAir.size, airStylesSeen: seenStyles.size, airLiveErr };
    })()`);
    check('新母题库与专属动作/碑柱全量绘制 12160 次绘制调用零异常且 save/restore 与 alpha 完全复位',
      vfxExtra.err === '' && vfxExtra.saveDepth === 0 && vfxExtra.minDepth >= 0 && vfxExtra.alphaBad === 0 && vfxExtra.calls === 12160,
      JSON.stringify(vfxExtra));
    check('28 角色 × 4 空中分支共 112 次真实引擎空中施法全部放出 800..1023 号段专属弹体且零异常',
      vfxExtra.airCasts === 112 && vfxExtra.castsWithAirProj === 112 && vfxExtra.charsWithAir === 28 && vfxExtra.airLiveErr === '',
      JSON.stringify({ airCasts: vfxExtra.airCasts, ok: vfxExtra.castsWithAirProj, chars: vfxExtra.charsWithAir, styles: vfxExtra.airStylesSeen, err: vfxExtra.airLiveErr }));

    // F) 视觉抓帧（供后续拼图目检）
    const shotJs = async (fnBody) => evalJs(`(() => {
      const q = window.__ARENA_QA__, w = q.wasm, st = q.state;
      document.body.classList.remove('is-touch-mode');
      window.scrollTo(0, 0);
      ${fnBody}
    })()`);
    const cleanBattleView = `st.flash.life = 0; st.camY = 0; st.camX = 0; const _co = document.getElementById('callout'); if (_co) _co.classList.remove('show');`;

    // 1) 狮子满气 S+I 厚金边极意 cut-in 镜头
    await shotJs(`
      q.startMatch([20, 8], 'ai'); q.setFreeze(true); q.setStage(0); q.stepSim(2.6);
      let lcGuard = 0;
      while (w.get_player(0, 6) < 100 - 0.01 && lcGuard++ < 80) {
        for (let i = 0; i < 120 && (w.get_player(0, 8) !== 0 || w.get_player(0, 7) > 0.01); i++) q.stepSim(1 / 120);
        w.qa_place_player(0, -60, 0, 1); w.qa_place_player(1, 12, 0, -1);
        const en0 = w.get_player(0, 6);
        st.keys.add('KeyJ');
        for (let f = 0; f < 96 && w.get_player(0, 6) <= en0 + 0.01; f++) q.stepSim(1 / 120);
        st.keys.delete('KeyJ');
        for (let f = 0; f < 90 && w.get_player(0, 8) !== 0; f++) q.stepSim(1 / 120);
      }
      st.keys.clear();
      for (let i = 0; i < 80 && (w.get_player(0, 8) !== 0 || w.get_player(0, 7) > 0.02); i++) q.stepSim(1 / 60);
      q.stepSim(0.2);
      w.qa_place_player(0, -160, 0, 1); w.qa_place_player(1, 260, 0, -1); q.stepSim(0.05);
      st.flash.life = 0; st.camY = 0; st.camX = 0;
      st.keys.add('KeyS'); st.keys.add('KeyI'); q.stepSim(0.08); st.keys.delete('KeyI'); st.keys.delete('KeyS');
      q.stepSim(0.36);
      st.camX = 0; st.camY = 0;
      q.render();
      return true;
    `);
    const cutShotOk = await evalJs(`(() => { const c = window.__ARENA_QA__.state.cutin; return !!(c && c.life > 0.05 && c.superKind === 2); })()`);
    check('极意 cut-in 抓帧时厚金边横幅处于有效展示期（superKind=2）', cutShotOk);
    await shot('ex-01-apex-cutin-leo.png', false);

    // 2~5) 飞行物代表特写（蝴蝶、三叉戟、双弯月水泡、极星冰瓶）
    const flyShotSpecs = [
      { name: 'ex-02-super-butterflies.png', typ: 5, mode: 1, after: 0.30, cam: 20, p0: -240, p1: 520 },
      { name: 'ex-03-fourth-capricorn-trident.png', typ: 25, mode: 3, after: 0.19, cam: 80, p0: -120, p1: 520 },
      { name: 'ex-04-fourth-cancer-crescents.png', typ: 19, mode: 3, after: 0.12, cam: 40, p0: -160, p1: 480 },
      { name: 'ex-05-super-aquarius-ice-bottle.png', typ: 26, mode: 1, after: 0.32, cam: 60, p0: -240, p1: 560 },
    ];
    for (const sp of flyShotSpecs) {
      await shotJs(`
        q.startMatch([${sp.typ}, 8], 'ai'); q.setFreeze(true); q.setStage(0); q.stepSim(2.6);
        let gGuard = 0;
        while (w.get_player(0, 6) < ${sp.mode === 1 ? 53 : 0} - 0.01 && gGuard++ < 80) {
          for (let i = 0; i < 120 && (w.get_player(0, 8) !== 0 || w.get_player(0, 7) > 0.01); i++) q.stepSim(1 / 120);
          w.qa_place_player(0, -60, 0, 1); w.qa_place_player(1, 12, 0, -1);
          const en0 = w.get_player(0, 6);
          st.keys.add('KeyJ');
          for (let f = 0; f < 96 && w.get_player(0, 6) <= en0 + 0.01; f++) q.stepSim(1 / 120);
          st.keys.delete('KeyJ');
          for (let f = 0; f < 90 && w.get_player(0, 8) !== 0; f++) q.stepSim(1 / 120);
        }
        st.keys.clear();
        for (let i = 0; i < 80 && (w.get_player(0, 8) !== 0 || w.get_player(0, 7) > 0.02); i++) q.stepSim(1 / 60);
        q.stepSim(0.25);
        ${cleanBattleView}
        w.qa_place_player(0, ${sp.p0}, 0, 1); w.qa_place_player(1, ${sp.p1}, 0, -1);
        q.stepSim(0.12);
        st.cutin.life = 0; st.flash.life = 0;
        ${sp.mode === 1
          ? `st.keys.add('KeyW'); st.keys.add('KeyI'); q.stepSim(0.06); st.keys.delete('KeyI'); st.keys.delete('KeyW');`
          : `st.keys.add('KeyL'); st.keys.add('KeyU'); q.stepSim(0.06); st.keys.delete('KeyU'); st.keys.delete('KeyL');`}
        q.stepSim(${sp.after});
        st.cutin.life = 0; st.flash.life = 0;
        st.camX = ${sp.cam}; st.camY = 0;
        q.render();
      `);
      await shot(sp.name, false);
    }

    // 5~10) 六组极意法阵/弹幕激活近满高度全景帧
    const zoneShotSpecs = [
      { name: 'ex-06-apex-leo-thrones.png', typ: 20, stage: 0, aimAge: 0.22, cam: 0 },
      { name: 'ex-07-apex-libra-scales-sword.png', typ: 22, stage: 0, aimAge: 0.22, cam: 0 },
      { name: 'ex-08-apex-pisces-twin-fish-sea.png', typ: 27, stage: 0, aimAge: 0.24, cam: 0 },
      { name: 'ex-09-apex-gemini-star-cores.png', typ: 18, stage: 0, aimAge: 0.42, cam: 0 },
      { name: 'ex-10-apex-sagittarius-meteor-rain.png', typ: 24, stage: 0, aimAge: 0.14, cam: 0 },
      { name: 'ex-11-apex-cancer-tidal-walls.png', typ: 19, stage: 0, aimAge: 0.28, cam: 0 },
    ];
    for (const zs of zoneShotSpecs) {
      await shotJs(`
        q.startMatch([${zs.typ}, 16], 'ai'); q.setFreeze(true); q.setStage(${zs.stage}); q.stepSim(2.6);
        let zGuard = 0;
        while (w.get_player(0, 6) < 100 - 0.01 && zGuard++ < 80) {
          for (let i = 0; i < 120 && (w.get_player(0, 8) !== 0 || w.get_player(0, 7) > 0.01); i++) q.stepSim(1 / 120);
          w.qa_place_player(0, -60, 0, 1); w.qa_place_player(1, 12, 0, -1);
          const en0 = w.get_player(0, 6);
          st.keys.add('KeyJ');
          for (let f = 0; f < 96 && w.get_player(0, 6) <= en0 + 0.01; f++) q.stepSim(1 / 120);
          st.keys.delete('KeyJ');
          for (let f = 0; f < 90 && w.get_player(0, 8) !== 0; f++) q.stepSim(1 / 120);
        }
        st.keys.clear();
        for (let i = 0; i < 80 && (w.get_player(0, 8) !== 0 || w.get_player(0, 7) > 0.02); i++) q.stepSim(1 / 60);
        q.stepSim(0.25);
        w.qa_place_player(0, -190, 0, 1); w.qa_place_player(1, 310, 0, -1); q.stepSim(0.05);
        ${cleanBattleView}
        st.keys.add('KeyS'); st.keys.add('KeyI'); q.stepSim(0.06); st.keys.delete('KeyI'); st.keys.delete('KeyS');
        // 推进到法阵预警结束并激活约 aimAge 秒（tag3 法阵 warn 约 0.36~0.40s）
        let activeReady = false;
        for (let i = 0; i < 200; i++) {
          q.stepSim(1 / 120);
          let bestAt = -1;
          for (let k = 0; k < 40; k++) {
            if (w.get_projectile(k, 0) > 0.5 && Math.round(w.get_projectile(k, 8)) === 7) {
              const stPr = Math.round(w.get_projectile(k, 13));
              if (stPr >= 500 && stPr < 640) {
                const at = w.get_projectile(k, 12) - w.get_projectile(k, 14);
                if (at >= 0 && (bestAt < 0 || at < bestAt)) bestAt = at;
              }
            }
          }
          if (bestAt >= ${zs.aimAge}) { activeReady = true; break; }
          if (i === 38 && bestAt < 0) break; // 非 zone 主体
        }
        st.cutin.life = 0; st.flash.life = 0;
        st.camX = ${zs.cam}; st.camY = 0;
        q.render();
      `);
      await shot(zs.name, false);
    }

    // 11) 28 座法阵主题巨物全图鉴墙（离屏 canvas 同步激活时刻 7×4 格）
    const gridDataUrl = await evalJs(`(() => {
      const q = window.__ARENA_QA__, w = q.wasm, st = q.state;
      // 先生成一座真实激活期法阵槽位，借用其精确 age/turnAge/life 供离屏巨物绘制读取
      q.startMatch([20, 8], '2p'); q.setFreeze(true); q.setStage(0); q.stepSim(2.6);
      for (let it = 0; it < 90 && w.get_player(0, 6) < 50; it++) {
        if (w.get_player(1, 5) < 26) break;
        w.qa_place_player(0, -40, 0, 1); w.qa_place_player(1, 34, 0, -1);
        st.keys.add('KeyJ'); q.stepSim(0.05); st.keys.delete('KeyJ'); q.stepSim(0.22);
      }
      st.keys.clear();
      for (let i = 0; i < 50 && w.get_player(0, 8) !== 0; i++) q.stepSim(1 / 60);
      st.keys.add('KeyW'); st.keys.add('KeyI'); q.stepSim(0.08); st.keys.delete('KeyI'); st.keys.delete('KeyW');
      for (let i = 0; i < 240; i++) {
        q.stepSim(1 / 120);
        for (let k = 0; k < 40; k++) {
          if (w.get_projectile(k, 0) > 0.5 && Math.round(w.get_projectile(k, 8)) === 7 && w.get_projectile(k, 12) >= w.get_projectile(k, 14) + 0.2) {
            i = 999; break;
          }
        }
      }
      const cv = document.createElement('canvas');
      cv.width = 7 * 240; cv.height = 4 * 250;
      const g = cv.getContext('2d');
      g.imageSmoothingEnabled = false;
      for (let idx = 0; idx < 28; idx++) {
        const col = idx % 7, row = Math.floor(idx / 7);
        const gx = col * 240, gy = row * 250;
        g.fillStyle = (col + row) % 2 ? '#e4cca9' : '#f6ead4';
        g.fillRect(gx, gy, 240, 250);
        g.fillStyle = '#303030';
        g.fillRect(gx, gy, 240, 2); g.fillRect(gx, gy, 2, 250);
        // 地面基座线
        g.fillStyle = '#bf9a44';
        g.fillRect(gx + 16, gy + 214, 208, 3);
        // 利用真实活跃弹体槽 k（若无则用 0）的计时信息，绘制该角色极意巨物（tag=3）
        let slotK = 0;
        for (let k = 0; k < 40; k++) if (w.get_projectile(k, 0) > 0.5 && Math.round(w.get_projectile(k, 8)) === 7) { slotK = k; break; }
        q.drawExtraSkillObject(g, slotK, gx + 120, gy + 214, 92, 7, 500 + idx * 5 + 3, 2000);
        g.fillStyle = '#100c0a';
        g.font = 'bold 16px monospace';
        g.fillText(String(idx).padStart(2, '0') + ' ' + ['INTJ','INTP','ENTJ','ENTP','INFJ','INFP','ENFJ','ENFP','ISTJ','ISFJ','ESTJ','ESFJ','ISTP','ISFP','ESTP','ESFP','ARI','TAU','GEM','CAN','LEO','VIR','LIB','SCO','SAG','CAP','AQU','PIS'][idx], gx + 10, gy + 236);
      }
      st.cutin.life = 0; st.flash.life = 0; st.keys.clear(); q.setFreeze(false); q.render();
      return cv.toDataURL('image/png');
    })()`);
    fs.writeFileSync(path.join(SHOTS, 'ex-12-all-28-monuments-grid.png'), Buffer.from(gridDataUrl.split(',')[1], 'base64'));
    info('screenshot', 'ex-12-all-28-monuments-grid.png');

        // 专项回归：HUD 头像朝向、112 个空中分支档案独立块、INFP 侧飞蝴蝶与 ISTP 电钻左右飞行像素级镜像
    const spriteAndAirChecks = await evalJs(`(async () => {
      const q = window.__ARENA_QA__;
      // A) HUD 头像翻转：INTJ(NATIVE_LEFT=true) P1 应翻转向右、P2 不翻转朝左；INFP(false) P1 不翻转朝右
      q.startMatch([0, 5], '2p');
      q.setFreeze(true);
      q.stepSim(0.3);
      const hudA = {
        p0: document.getElementById('hudImg0').classList.contains('flip-x'),
        p1: document.getElementById('hudImg1').classList.contains('flip-x'),
      };
      const hudAO1 = q.flipForFacing(0, true), hudAO2 = q.flipForFacing(5, false);
      q.startMatch([5, 0], '2p');
      q.setFreeze(true);
      q.stepSim(0.3);
      const hudB = {
        p0: document.getElementById('hudImg0').classList.contains('flip-x'),
        p1: document.getElementById('hudImg1').classList.contains('flip-x'),
      };
      const hudBO1 = q.flipForFacing(5, true), hudBO2 = q.flipForFacing(0, false);

      // B) 选人档案空中分支独立块：遍历 28 人检查 4 行、名字齐全且不重复
      q.startMatch([0, 7], '2p');
      await new Promise((r) => setTimeout(r, 60));
      // 回到选人界面触发 renderDossier（直接点 btnRePick 或检查 QA 下的 DOM 更新）
      if (document.getElementById('app').dataset.screen === 'battle') {
        document.getElementById('btnPause').click();
        document.getElementById('btnPauseQuit').click();
      }
      await new Promise((r) => setTimeout(r, 80));
      // 回到首页后重新进入选人页，再遍历名册检查空中分支档案（本块已移到 e2e 末尾，不污染前面既有选人流程）。
      document.getElementById('btnQuickStart').click();
      await new Promise((r) => setTimeout(r, 160));
      // P1 激活；P2 占角在循环里动态避让（chooseType 会拒绝 P2 已占的角），再用“全部”筛选刷新名册。
      q.state.active = 0;
      q.state.picks = [0, 1];
      const allFilter = document.querySelector('.pick-filter-btn[data-filter="all"]');
      if (allFilter) allFilter.click();
      await new Promise((r) => setTimeout(r, 40));
      let allAirDomOk = true;
      let airDebug = null;
      for (let t = 0; t < 28; t++) {
        if (q.state.picks[1] === t) {
          q.state.picks[1] = (t + 1) % 28;
          q.state.picks[0] = (t + 2) % 28;
          const af2 = document.querySelector('.pick-filter-btn[data-filter="all"]');
          if (af2) af2.click();
        }
        const card = document.querySelector('.roster-card[data-type="' + t + '"]');
        if (!card) { allAirDomOk = false; airDebug = { t, why: 'noCard' }; break; }
        card.click();
        const ul = document.getElementById('airSkillList0');
        const lis = ul ? Array.from(ul.querySelectorAll('li')) : [];
        if (lis.length !== 4) { allAirDomOk = false; airDebug = { t, why: 'len', len: lis.length }; break; }
        for (let j = 0; j < 4; j++) {
          const nm = q.SKILL_AIR[t][j][0];
          if (!lis[j].textContent.includes('「' + nm + '」') || lis[j].textContent.length < 18) {
            allAirDomOk = false;
            airDebug = { t, j, nm, text: lis[j].textContent.slice(0, 36), len: lis[j].textContent.length };
            break;
          }
        }
        if (!allAirDomOk) break;
      }
      const airNamesAll = q.SKILL_AIR.flat().map((x) => x[0]);
      const airUnique = new Set(airNamesAll).size;

      // D) 分支施放反馈：地面 W+U 二技与空中 U 施放后，均应弹出带正确键位 + 招式名的 castCallouts 名牌与起手环/箭头。
      q.startMatch([0, 7], '2p');
      q.setFreeze(true);
      q.setStage(0);
      q.stepSim(2.6);
      q.state.keys.clear();
      q.wasm.qa_place_player(0, -180, 0, 1);
      q.wasm.qa_place_player(1, 260, 0, -1);
      q.stepSim(0.05);
      q.state.keys.add('KeyW'); q.state.keys.add('KeyU');
      q.stepSim(0.05);
      q.state.keys.clear();
      const gCall = q.state.castCallouts.find((c) => c.owner === 0);
      const gWant = String(q.SKILLS[0].branch || '').split('：')[0].replace(/「|」/g, '').trim();
      const groundFb = { name: gCall && gCall.name, key: gCall && gCall.key, tag: gCall && gCall.tag, want: gWant, fx: q.state.fx.length, rings: q.state.rings.length };
      const groundFbOk = !!gCall && gCall.key === 'W+U' && gCall.tag === '二技' && gCall.name === gWant && gCall.life > 0.5 && q.state.fx.length > 8 && q.state.rings.length >= 3;
      for (let i = 0; i < 160 && q.wasm.get_player(0, 8) !== 0; i++) q.stepSim(1 / 60);
      q.state.castCallouts.length = 0;
      q.wasm.qa_place_player(0, -180, 190, 1);
      q.wasm.qa_place_player(1, 620, 0, -1);
      q.stepSim(0.03);
      q.state.keys.add('KeyU');
      q.stepSim(0.05);
      q.state.keys.clear();
      const aCall = q.state.castCallouts.find((c) => c.owner === 0);
      const airFb = { name: aCall && aCall.name, key: aCall && aCall.key, tag: aCall && aCall.tag, air: aCall && aCall.air, want: q.SKILL_AIR[0][0][0] };
      const airFbOk = !!aCall && aCall.air === true && aCall.key === '空中U' && aCall.tag === '空中主技' && aCall.name === q.SKILL_AIR[0][0][0] && aCall.life > 0.5;

      // C) 离屏渲染像素级镜像断言：INFP W+I 灵蝶与 ISTP L+U 电钻头 朝右飞(vx>0) 与 朝左飞(vx<0) 图像应互为左右镜像
      function mirrorScore(drawFn) {
        const W = 180, H = 120, cx = 90, cy = 60;
        const cv1 = document.createElement('canvas'); cv1.width = W; cv1.height = H;
        const cv2 = document.createElement('canvas'); cv2.width = W; cv2.height = H;
        const g1 = cv1.getContext('2d'), g2 = cv2.getContext('2d');
        g1.imageSmoothingEnabled = false; g2.imageSmoothingEnabled = false;
        drawFn(g1, 1); drawFn(g2, -1);
        const d1 = g1.getImageData(0, 0, W, H).data, d2 = g2.getImageData(0, 0, W, H).data;
        let solid = 0, bothSolid = 0, alphaBad = 0;
        for (let y = 0; y < H; y++) {
          for (let x = 0; x < W; x++) {
            const i1 = (y * W + x) * 4, i2 = (y * W + (W - 1 - x)) * 4;
            const a1 = d1[i1 + 3] > 40, a2 = d2[i2 + 3] > 40;
            if (a1) solid++;
            if (a1 && a2) bothSolid++;
          }
        }
        // 同时检查全局 save/restore 深度平衡（再包一层 save/restore 计数）
        let saves = 0, restores = 0;
        const os = g1.save.bind(g1), or = g1.restore.bind(g1);
        g1.save = () => { saves++; return os(); };
        g1.restore = () => { restores++; return or(); };
        drawFn(g1, 1);
        return { solid, overlap: solid > 0 ? bothSolid / solid : 0, saveDiff: saves - restores };
      }
      const fx5 = q.TYPE_FX[5], fx12 = q.TYPE_FX[12];
      const bfR = mirrorScore((g, sgn) => q.drawExtraFlyingSuper(g, 0, 90, 60, 16, 6, 5, 0.35, 600 * sgn, 0, fx5));
      const dr0R = mirrorScore((g, sgn) => q.drawExtraFlyingBranch3(g, 0, 90, 60, 18, 0, 0, 12, 0.3, 0, 700 * sgn, 0, fx12));
      const dr1R = mirrorScore((g, sgn) => q.drawExtraFlyingBranch3(g, 1, 90, 60, 18, 0, 1, 12, 0.3, 0, 700 * sgn, 0, fx12));
      return {
        hudAOk: hudA.p0 === hudAO1 && hudA.p1 === hudAO2, hudA, hudAO1, hudAO2,
        hudBOk: hudB.p0 === hudBO1 && hudB.p1 === hudBO2, hudB, hudBO1, hudBO2,
        allAirDomOk, airDebug, airUnique, airTotal: airNamesAll.length,
        groundFbOk, airFbOk, groundFb, airFb,
        bfSolid: bfR.solid, bfOverlap: +bfR.overlap.toFixed(4), bfSaveDiff: bfR.saveDiff,
        dr0Solid: dr0R.solid, dr0Overlap: +dr0R.overlap.toFixed(4), dr0SaveDiff: dr0R.saveDiff,
        dr1Solid: dr1R.solid, dr1Overlap: +dr1R.overlap.toFixed(4), dr1SaveDiff: dr1R.saveDiff,
      };
    })()`);
    check('HUD 立绘头像按 P1 朝右/P2 朝左与 NATIVE_LEFT 正确镜像翻转（INTJ/INFP 实测）',
      spriteAndAirChecks.hudAOk && spriteAndAirChecks.hudBOk, JSON.stringify(spriteAndAirChecks));
    check('选人档案新增 28×4=112 个独立命名空中分支并全部渲染到 DOM（112 名字全不重复）',
      spriteAndAirChecks.allAirDomOk && spriteAndAirChecks.airTotal === 112 && spriteAndAirChecks.airUnique === 112, JSON.stringify({ ok: spriteAndAirChecks.allAirDomOk, total: spriteAndAirChecks.airTotal, unique: spriteAndAirChecks.airUnique, dbg: spriteAndAirChecks.airDebug }));
    check('分支/空中分支施放有明确反馈：弹出键位+招式名像素名牌并生成起手环与像素箭头（W+U 二技与空中 U 实测）',
      spriteAndAirChecks.groundFbOk && spriteAndAirChecks.airFbOk,
      JSON.stringify({ g: spriteAndAirChecks.groundFb, a: spriteAndAirChecks.airFb }));
    check('INFP W+I 侧飞灵蝶与 ISTP L+U 电钻左右飞行互为镜像（朝哪飞头朝哪、save/restore 平衡）',
      spriteAndAirChecks.bfSolid > 300 && spriteAndAirChecks.bfOverlap >= 0.94 && spriteAndAirChecks.bfSaveDiff === 0 &&
      spriteAndAirChecks.dr0Solid > 300 && spriteAndAirChecks.dr0Overlap >= 0.94 && spriteAndAirChecks.dr0SaveDiff === 0 &&
      spriteAndAirChecks.dr1Solid > 300 && spriteAndAirChecks.dr1Overlap >= 0.94 && spriteAndAirChecks.dr1SaveDiff === 0,
      JSON.stringify({ bf: [spriteAndAirChecks.bfSolid, spriteAndAirChecks.bfOverlap, spriteAndAirChecks.bfSaveDiff], dr0: [spriteAndAirChecks.dr0Solid, spriteAndAirChecks.dr0Overlap, spriteAndAirChecks.dr0SaveDiff], dr1: [spriteAndAirChecks.dr1Solid, spriteAndAirChecks.dr1Overlap, spriteAndAirChecks.dr1SaveDiff] }));

check('35 张立绘原生朝向表 NATIVE_LEFT 与像素实测完全一致，且左右翻转函数严格对应站位朝向',
      nlAudit.mismatches.length === 0, JSON.stringify(nlAudit.mismatches.slice(0, 5)));


    // 清理回干净非冻结对战桌面态，保证第 6 节错误汇总不受触屏/冻结状态干扰
    await evalJs(`(() => {
      const q = window.__ARENA_QA__, st = q.state;
      st.keys.clear();
      document.body.classList.remove('is-touch-mode');
      st.assists = [0, 2]; st.pickFilter = 'all';
      q.wasm.set_assist_btn(0, 0); q.wasm.set_assist_btn(1, 0);
      q.wasm.set_assist(0, 0); q.wasm.set_assist(1, 2);
      st.matchPicks = [0, 7];
      q.wasm.init_match(0, 7, 0, 1); q.setStage(0); q.stepSim(2.6);
      q.setFreeze(false); q.render();
    })()`);
    await sleep(120);

    // ---------- 6. 错误汇总 ----------
    info('console errors', runtimeErrors);
    info('page errors', pageErrors);
    info('log errors', logErrors);
    info('failed requests', failedRequests);
    info('http errors', httpErrors);
    check('全流程无 JS 运行时异常 / console.error', runtimeErrors.length === 0 && pageErrors.length === 0, `console=${runtimeErrors.length}, page=${pageErrors.length}`);
    check('无外部资源加载失败（字体 / 图片均正常）', failedRequests.length === 0 && httpErrors.length === 0, `failed=${failedRequests.length}, http=${httpErrors.length}`);

    console.log(`\nSUMMARY  passed=${passed} failed=${failed}`);
    if (failures.length) console.log('FAILED LIST:\n' + failures.map((f) => ' - ' + f).join('\n'));
  } finally {
    try { if (cdp) await cdp.send('Browser.close'); } catch { /* ignore */ }
    try { chrome.kill(); } catch { /* ignore */ }
    await sleep(300);
    try { fs.rmSync(userDir, { recursive: true, force: true }); } catch { /* ignore */ }
  }
  if (failed > 0) process.exitCode = 1;
}

main().catch((err) => {
  console.error('E2E CRASH:', err && err.stack || err);
  process.exitCode = 2;
});