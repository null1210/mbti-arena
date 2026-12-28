// 局域网联机回归：两个独立 Chrome 进程，模拟两台电脑。
// A. 一键房间流程：房主点「创建房间」→ 加入者点「搜索房间」在列表里看到该房间 → 点「加入」自动经
//    MQTT 公共大厅交换 WebRTC 信令并打通 DataChannel → 验证选人同步、开局、快照、输入互通、帧率、断开。
// B. 备用回归：展开「手动信令连接（备用）」，复制粘贴建房码/回码仍能连通。
// 用法：先启动静态服务（python -m http.server 24873），再 node tests/net-e2e.mjs
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const SHOTS = path.join(ROOT, 'tests', 'screenshots');
const URL = process.env.GAME_URL || 'http://127.0.0.1:24873/index.html';
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
let passed = 0;
let failed = 0;
const failures = [];
function check(name, cond, detail = '') {
  if (cond) { passed++; console.log(`PASS  ${name}${detail ? '  · ' + detail : ''}`); }
  else { failed++; failures.push(name + (detail ? ` (${detail})` : '')); console.log(`FAIL  ${name}${detail ? '  · ' + detail : ''}`); }
}
function info(label, value) {
  console.log(`INFO  ${label}: ${typeof value === 'string' ? value : JSON.stringify(value)}`);
}

function findChrome() {
  const candidates = [
    process.env.CHROME_PATH,
    path.join(os.homedir(), 'AppData', 'Local', 'ms-playwright', 'chromium-1255', 'chrome-win64', 'chrome.exe'),
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
    'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
  ].filter(Boolean);
  const direct = candidates.find((p) => fs.existsSync(p));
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

function connectWs(url) {
  return new Promise((resolve, reject) => {
    const ws = new WebSocket(url);
    ws.addEventListener('open', () => resolve(ws), { once: true });
    ws.addEventListener('error', () => reject(new Error('WebSocket 连接失败')), { once: true });
  });
}

async function launch(port, chromePath) {
  const userDir = fs.mkdtempSync(path.join(os.tmpdir(), 'mbti-net-cdp-'));
  const chrome = spawn(chromePath, [
    '--headless=new',
    `--remote-debugging-port=${port}`,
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
  let wsUrl = null;
  for (let i = 0; i < 100 && !wsUrl; i++) {
    try {
      const list = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
      const page = list.find((t) => t.type === 'page');
      if (page && page.webSocketDebuggerUrl) wsUrl = page.webSocketDebuggerUrl;
    } catch { /* 稍后重试 */ }
    if (!wsUrl) await sleep(150);
  }
  if (!wsUrl) throw new Error('Chrome DevTools 端点未就绪: ' + port);
  const cdp = new CDP(await connectWs(wsUrl));
  const errs = [];
  cdp.on((msg) => {
    const m = msg.method, p = msg.params || {};
    if (m === 'Runtime.exceptionThrown') {
      const d = p.exceptionDetails || {};
      errs.push('EXC ' + ((d.exception && d.exception.description) || d.text || 'exception'));
    } else if (m === 'Runtime.consoleAPICalled' && p.type === 'error') {
      errs.push('CONSOLE ' + (p.args || []).map((a) => a.value ?? a.description ?? '').join(' '));
    }
  });
  await cdp.send('Page.enable');
  await cdp.send('Runtime.enable');
  await cdp.send('Network.enable');
  await cdp.send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
  return { chrome, cdp, errs };
}

function makePage(cdp) {
  const evalJs = async (expression) => {
    const r = await cdp.send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
    if (r.exceptionDetails) {
      throw new Error('evaluate 失败: ' + ((r.exceptionDetails.exception && r.exceptionDetails.exception.description) || r.exceptionDetails.text) + ' | ' + expression.slice(0, 140));
    }
    return r.result.value;
  };
  const waitFor = async (expr, timeout = 12000, label = expr) => {
    const t0 = Date.now();
    while (Date.now() - t0 < timeout) {
      if (await evalJs(`!!(${expr})`)) return true;
      await sleep(70);
    }
    throw new Error('等待超时: ' + label);
  };
  const click = async (sel) => {
    const ok = await evalJs(`(() => { const el = document.querySelector(${JSON.stringify(sel)}); if (!el) return false; el.click(); return true; })()`);
    if (!ok) throw new Error('找不到元素: ' + sel);
    await sleep(120);
  };
  const shot = async (name) => {
    try {
      fs.mkdirSync(SHOTS, { recursive: true });
      const { data } = await cdp.send('Page.captureScreenshot', { format: 'png' });
      fs.writeFileSync(path.join(SHOTS, name), Buffer.from(data, 'base64'));
      console.log('INFO  screenshot: ' + name);
    } catch (err) { console.log('WARN  screenshot failed: ' + name + ' ' + (err && err.message)); }
  };
  const KEY = {
    KeyD: { key: 'd', vk: 68 }, KeyA: { key: 'a', vk: 65 }, KeyJ: { key: 'j', vk: 74 },
    KeyU: { key: 'u', vk: 85 }, KeyL: { key: 'l', vk: 76 }, Escape: { key: 'Escape', vk: 27 },
  };
  const keyDown = async (code) => {
    const k = KEY[code];
    await cdp.send('Input.dispatchKeyEvent', { type: 'keyDown', code, key: k.key, windowsVirtualKeyCode: k.vk, nativeVirtualKeyCode: k.vk });
  };
  const keyUp = async (code) => {
    const k = KEY[code];
    await cdp.send('Input.dispatchKeyEvent', { type: 'keyUp', code, key: k.key, windowsVirtualKeyCode: k.vk, nativeVirtualKeyCode: k.vk });
  };
  return { evalJs, waitFor, click, shot, keyDown, keyUp };
}

async function main() {
  const chromePath = findChrome();
  const qaUrl = URL + (URL.includes('?') ? '&' : '?') + 'qa=1';
  info('browser', chromePath);
  info('url', qaUrl);
  const H = await launch(24941, chromePath);
  const G = await launch(24942, chromePath);
  const h = makePage(H.cdp);
  const g = makePage(G.cdp);
  try {
    await H.cdp.send('Page.navigate', { url: qaUrl });
    await G.cdp.send('Page.navigate', { url: qaUrl });
    await h.waitFor(`document.readyState === 'complete' && document.body.classList.contains('is-ready') && !!window.__ARENA_QA__`, 30000, 'host boot');
    await g.waitFor(`document.readyState === 'complete' && document.body.classList.contains('is-ready') && !!window.__ARENA_QA__`, 30000, 'guest boot');

    // 1. 入口按钮与新联机面板（默认只露出创建/搜索两个主按钮，手动信令折叠在 details 里）
    await h.click('#btnNetStart');
    await h.waitFor(`window.__ARENA_QA__.state.screen === 'select' && !document.getElementById('netPanel').hidden`, 5000, 'host net panel');
    await g.click('#btnNetStart');
    await g.waitFor(`window.__ARENA_QA__.state.screen === 'select' && !document.getElementById('netPanel').hidden`, 5000, 'guest net panel');
    const panelShape = await h.evalJs(`(() => {
      const vis = (sel) => { const el = document.querySelector(sel); if (!el) return false; const r = el.getBoundingClientRect(); return r.width > 0 && r.height > 0; };
      return {
        mode: document.querySelector('.seg-btn[data-mode="net"]').getAttribute('aria-pressed'),
        lobby: vis('.net-lobby'), create: vis('#btnRoomCreate'), search: vis('#btnRoomSearch'),
        roomCardHidden: document.getElementById('netRoomCard').hidden,
        roomsHidden: document.getElementById('netRooms').hidden,
        manualOpen: document.getElementById('netManual').open,
        manualInside: !!document.querySelector('#netManual #btnHostCreate') && !!document.querySelector('#netManual #btnGuestJoin') && !!document.querySelector('#netManual #btnHostAccept'),
        disconnectInsideCard: !!document.querySelector('#netRoomCard #btnNetDisconnect'),
        dupIds: (() => { const ids = {}; document.querySelectorAll('[id]').forEach((e) => { ids[e.id] = (ids[e.id] || 0) + 1; }); return Object.keys(ids).filter((k) => ids[k] > 1); })(),
      };
    })()`);
    check('首页「局域网联机」入口进入联机面板，主按钮区只露出「创建房间 / 搜索房间」',
      panelShape.mode === 'true' && panelShape.lobby && panelShape.create && panelShape.search && panelShape.roomCardHidden && panelShape.roomsHidden,
      JSON.stringify(panelShape));
    check('手动信令折叠进「手动信令连接（备用）」details，断开按钮在房间卡片里，页面无重复 id',
      panelShape.manualOpen === false && panelShape.manualInside && panelShape.disconnectInsideCard && panelShape.dupIds.length === 0,
      JSON.stringify({ manualOpen: panelShape.manualOpen, manualInside: panelShape.manualInside, disconnectInsideCard: panelShape.disconnectInsideCard, dupIds: panelShape.dupIds }));

    // 2. 房主一键创建房间：显示 4 位房间号 + 等加入状态
    await h.evalJs(`document.getElementById('netPanel').scrollIntoView({ block: 'start' });`);
    await sleep(200);
    await h.click('#btnRoomCreate');
    await h.waitFor(`window.__ARENA_QA__.state.net.role === 'host' && /^[A-Z2-9]{4}$/.test(window.__ARENA_QA__.state.net.roomCode || '')`, 12000, 'host room created');
    await sleep(1800); // 等首条大厅公告 + 心跳发出
    const room = await h.evalJs(`({ code: window.__ARENA_QA__.state.net.roomCode, badge: document.getElementById('netBadge').textContent, tone: document.getElementById('netBadge').dataset.tone, shown: document.getElementById('netRoomCode').textContent, card: !document.getElementById('netRoomCard').hidden, hint: document.getElementById('netRoomHint').textContent, status: document.getElementById('netStatus').textContent, online: window.__ARENA_QA__.state.net.lobbyOnline, hostId: window.__ARENA_QA__.NET.hostId })`);
    info('host room', room);
    check('房主点「创建房间」即生成 4 位房间号并弹出房间卡片，大厅公告在线',
      room.card && room.shown === room.code && room.tone === 'wait' && room.online === true && !!room.hostId,
      JSON.stringify({ badge: room.badge, tone: room.tone, shown: room.shown, online: room.online }));
    await h.shot('net-01-host-room.png');

    // 3. 加入者点「搜索房间」：房间列表出现房主房间，显示 4 位房号 / 双方阵容 / 擂台名 / 更新时间 / 加入按钮
    await g.evalJs(`document.getElementById('netPanel').scrollIntoView({ block: 'start' });`);
    await g.click('#btnRoomSearch');
    await g.waitFor(`document.querySelectorAll('#netRoomList .net-room-item').length > 0`, 10000, 'guest sees room');
    await sleep(600);
    const listInfo = await g.evalJs(`(() => {
      const items = [...document.querySelectorAll('#netRoomList .net-room-item')];
      const mine = items.find((li) => li.dataset.code === ${JSON.stringify(room.code)});
      return {
        roomsVisible: !document.getElementById('netRooms').hidden,
        count: items.length,
        hasMine: !!mine,
        codeText: mine ? mine.querySelector('.nri-code').textContent : '',
        infoText: mine ? mine.querySelector('.nri-info').textContent : '',
        joinText: mine && mine.querySelector('[data-join]') ? mine.querySelector('[data-join]').textContent : '',
        joinCode: mine && mine.querySelector('[data-join]') ? mine.querySelector('[data-join]').getAttribute('data-join') : '',
        stateText: document.getElementById('netRoomsState').textContent,
      };
    })()`);
    info('room list', listInfo);
    check('加入者点「搜索房间」即可在列表中看到房主刚创建的房间（房号一致、带加入按钮、自动刷新提示）',
      listInfo.roomsVisible && listInfo.hasMine && listInfo.codeText === room.code && listInfo.joinCode === room.code && listInfo.joinText === '加入' && /VS/.test(listInfo.infoText) && /更新/.test(listInfo.infoText),
      JSON.stringify(listInfo));
    await g.shot('net-02-guest-room-list.png');

    // 3b. 手机宽度下联机面板与房间列表不横向溢出（390x844 视口）
    await G.cdp.send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });
    await sleep(250);
    const mob = await g.evalJs(`(() => {
      const panel = document.getElementById('netPanel').getBoundingClientRect();
      const item = document.querySelector('#netRoomList .net-room-item');
      const joinBtn = item ? item.querySelector('[data-join]').getBoundingClientRect() : null;
      const btnR = document.getElementById('btnRoomSearch').getBoundingClientRect();
      return {
        vw: window.innerWidth, sw: document.scrollingElement.scrollWidth,
        panelW: Math.round(panel.width), panelL: Math.round(panel.left), panelR: Math.round(panel.right),
        joinInView: joinBtn ? (joinBtn.right <= window.innerWidth + 1 && joinBtn.width >= 36) : false,
        btnInView: btnR.right <= window.innerWidth + 1 && btnR.left >= -1,
        btnMinH: Math.round(document.getElementById('btnRoomCreate').getBoundingClientRect().height),
      };
    })()`);
    info('mobile net panel', mob);
    check('手机宽度（390px）联机面板与房间列表不横向溢出，「加入」按钮在屏内且可点',
      mob.sw <= mob.vw + 1 && mob.panelR <= mob.vw + 1 && mob.panelL >= -1 && mob.joinInView && mob.btnInView && mob.btnMinH >= 36,
      JSON.stringify(mob));
    await g.shot('net-04-mobile-room-list.png');
    await G.cdp.send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
    await sleep(250);
    // 恢复桌面视口后等一次自动刷新，确认房间仍在列表里
    await g.waitFor(`!!document.querySelector('#netRoomList [data-join="${room.code}"]')`, 4000, 'guest still sees room after resize');

    // 4. 加入者点房间右侧「加入」→ 大厅自动转发信令 → 双方 DataChannel 连通（房主 = P1，加入者 = P2）
    await g.click(`#netRoomList [data-join="${room.code}"]`);
    await h.waitFor(`window.__ARENA_QA__.state.net.connected === true`, 18000, 'host connected');
    await g.waitFor(`window.__ARENA_QA__.state.net.connected === true`, 18000, 'guest connected');
    const conn = await h.evalJs(`({ role: window.__ARENA_QA__.state.net.role, connected: window.__ARENA_QA__.state.net.connected, badge: document.getElementById('netBadge').textContent, status: document.getElementById('netStatus').textContent, hint: document.getElementById('netRoomHint').textContent, mqClosed: window.__ARENA_QA__.NET.mq === null })`);
    const gconn = await g.evalJs(`({ role: window.__ARENA_QA__.state.net.role, connected: window.__ARENA_QA__.state.net.connected, badge: document.getElementById('netBadge').textContent, status: document.getElementById('netStatus').textContent, listsHidden: document.getElementById('netRooms').hidden, mqClosed: window.__ARENA_QA__.NET.mq === null })`);
    info('host connected', conn);
    info('guest connected', gconn);
    check('点「加入」后大厅自动交换信令，双方 DataChannel 连通并关闭大厅连接（对战后点对点直连）',
      conn.role === 'host' && gconn.role === 'guest' && conn.badge === '已连接' && gconn.badge === '已连接' && conn.mqClosed && gconn.mqClosed && gconn.listsHidden,
      JSON.stringify({ hBadge: conn.badge, gBadge: gconn.badge, hMqClosed: conn.mqClosed, gMqClosed: gconn.mqClosed }));
    const sides = { h: await h.evalJs(`window.__ARENA_QA__.state.net.localSide`), g: await g.evalJs(`window.__ARENA_QA__.state.net.localSide`) };
    check('房主=红框 P1、加入者=蓝框 P2', sides.h === 0 && sides.g === 1, JSON.stringify(sides));
    await h.shot('net-03-connected.png');

    // 5. 选人同步：加入者收到房主 hello 的默认阵容/舞台
    await sleep(400);
    const picks = { h: await h.evalJs(`window.__ARENA_QA__.state.picks.join(',')`), g: await g.evalJs(`window.__ARENA_QA__.state.picks.join(',')`) };
    check('选人阶段双方阵容同步', picks.h === picks.g, JSON.stringify(picks));

    // 6. 房主开局，加入者自动进入战斗
    await h.click('#btnFight');
    await h.waitFor(`window.__ARENA_QA__.state.screen === 'battle'`, 6000, 'host battle');
    await g.waitFor(`window.__ARENA_QA__.state.screen === 'battle' && window.__ARENA_QA__.state.matchMode === 'net'`, 8000, 'guest battle');
    await h.waitFor(`window.__ARENA_QA__.wasm.get_phase() === 1`, 12000, 'host playing');
    await g.waitFor(`window.__ARENA_QA__.state.net.snap.phase === 1 && window.__ARENA_QA__.state.net.snap.f[1] && window.__ARENA_QA__.state.net.snap.f[1].length === 54`, 8000, 'guest snap playing');
    check('房主开局后加入者自动入战并收到完整快照', true);

    // 7. 快照位置一致（静止时应几乎为零误差）
    await sleep(400);
    const hs0 = await h.evalJs(`(() => { const w = window.__ARENA_QA__.wasm; return { hx: [w.get_player(0, 0), w.get_player(1, 0)], hp: [w.get_player(0, 5), w.get_player(1, 5)] }; })()`);
    const gs0 = await g.evalJs(`(() => { const s = window.__ARENA_QA__.state.net.snap; return { gx: [s.f[0][0], s.f[1][0]], ghp: [s.f[0][5], s.f[1][5]] }; })()`);
    const sync0 = { ...hs0, ...gs0 };
    check('待机快照位置/血量与房主模拟一致', Math.abs(sync0.hx[0] - sync0.gx[0]) < 8 && Math.abs(sync0.hx[1] - sync0.gx[1]) < 8 && Math.abs(sync0.hp[0] - sync0.ghp[0]) < 1 && Math.abs(sync0.hp[1] - sync0.ghp[1]) < 1, JSON.stringify(sync0));

    // 8. 加入者按 D → 房主侧 P2 移动（输入回传）
    const hP2Before = await h.evalJs(`window.__ARENA_QA__.wasm.get_player(1, 0)`);
    await g.keyDown('KeyD');
    await sleep(550);
    const remoteSeen = await h.evalJs(`window.__ARENA_QA__.state.net.remote ? window.__ARENA_QA__.state.net.remote[0] : null`);
    await g.keyUp('KeyD');
    await sleep(300);
    const hP2After = await h.evalJs(`window.__ARENA_QA__.wasm.get_player(1, 0)`);
    check('加入者按键回传，房主侧 P2 实际移动', remoteSeen === 1 && Math.abs(hP2After - hP2Before) > 20, JSON.stringify({ before: hP2Before, after: hP2After, remoteSeen }));

    // 9. 房主按 D → P1 移动，加入者快照跟随
    const hP1Before = await h.evalJs(`window.__ARENA_QA__.wasm.get_player(0, 0)`);
    await h.keyDown('KeyD');
    await sleep(550);
    await h.keyUp('KeyD');
    await sleep(350);
    const followH = await h.evalJs(`window.__ARENA_QA__.wasm.get_player(0, 0)`);
    const followG = await g.evalJs(`(() => { const s = window.__ARENA_QA__.state.net.snap; return { gx: s.f[0][0], delta: s.f[0][0] - ${hP1Before} }; })()`);
    const follow = { hx: followH, ...followG };
    check('房主移动后加入者 P1 快照跟随', Math.abs(follow.hx - follow.gx) < 40 && Math.abs(follow.delta) > 20, JSON.stringify(follow));

    // 10. 双方帧率（各跑 1 秒 requestAnimationFrame 计数）
    const fpsExpr = `new Promise((res) => { let n = 0; const t0 = performance.now(); const f = () => { n++; if (performance.now() - t0 < 1000) requestAnimationFrame(f); else res(n); }; requestAnimationFrame(f); })`;
    const [hf, gf] = await Promise.all([h.evalJs(fpsExpr), g.evalJs(fpsExpr)]);
    check('联机中双方帧率流畅（>=40fps）', hf >= 40 && gf >= 40, JSON.stringify({ hostFps: hf, guestFps: gf }));

    // 11. 断开（战斗中点「断开连接」）：房主退出后加入者回选人页并收到对手已退出提示
    await h.evalJs(`document.getElementById('btnNetDisconnect') && document.getElementById('btnNetDisconnect').click()`);
    await sleep(700);
    const disc = { h: await h.evalJs(`window.__ARENA_QA__.state.net.connected`), g: await g.evalJs(`window.__ARENA_QA__.state.net.connected`) };
    check('断开后双方回到未连接状态', disc.h === false && disc.g === false, JSON.stringify(disc));

    // 12. 备用回归：手动信令折叠区仍可用
    await h.evalJs(`(() => { const d = document.getElementById('netManual'); d.open = true; d.scrollIntoView({ block: 'center' }); })()`);
    await g.evalJs(`(() => { const d = document.getElementById('netManual'); d.open = true; d.scrollIntoView({ block: 'center' }); })()`);
    await sleep(200);
    await h.click('#btnHostCreate');
    await h.waitFor(`document.getElementById('netOfferOut').value.length > 100`, 12000, 'host manual offer code');
    const offer = await h.evalJs(`document.getElementById('netOfferOut').value`);
    await g.evalJs(`(() => { const el = document.getElementById('netOfferIn'); el.value = ${JSON.stringify(offer)}; el.dispatchEvent(new Event('input', { bubbles: true })); })()`);
    await g.click('#btnGuestJoin');
    await g.waitFor(`document.getElementById('netAnswerOut').value.length > 100`, 12000, 'guest manual answer code');
    const answer = await g.evalJs(`document.getElementById('netAnswerOut').value`);
    await h.evalJs(`(() => { const el = document.getElementById('netAnswerIn'); el.value = ${JSON.stringify(answer)}; el.dispatchEvent(new Event('input', { bubbles: true })); })()`);
    await h.click('#btnHostAccept');
    await h.waitFor(`window.__ARENA_QA__.state.net.connected === true`, 15000, 'manual host connected');
    await g.waitFor(`window.__ARENA_QA__.state.net.connected === true`, 15000, 'manual guest connected');
    check('「手动信令连接（备用）」复制粘贴建房码/回码仍能手动连通', true, JSON.stringify({ offerLen: offer.length, answerLen: answer.length, side: await h.evalJs(`window.__ARENA_QA__.state.net.localSide`) }));
    await h.click('#btnNetDisconnect');
    await sleep(500);

    const allErrs = [...H.errs, ...G.errs].filter((e) => !/favicon/.test(e));
    check('联机全流程零 JS 异常 / console.error', allErrs.length === 0, JSON.stringify(allErrs.slice(0, 4)));
  } finally {
    try { H.chrome.kill(); } catch { /* ignore */ }
    try { G.chrome.kill(); } catch { /* ignore */ }
  }
  console.log(`\nSUMMARY  passed=${passed} failed=${failed}`);
  if (failed) { console.log('FAILURES: ' + failures.join(' | ')); process.exit(1); }
}
main().catch((e) => { console.error('NET-E2E ERROR:', e && e.stack ? e.stack : e); process.exit(1); });