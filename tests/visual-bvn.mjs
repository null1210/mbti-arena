// BVN 手感与多帧角色动作视觉巡检：通过 CDP 驱动无头 Chromium，在确定性 QA 步进下抓取代表性战斗帧。
// 用法：先起本地服务，然后 GAME_URL=http://127.0.0.1:24873/index.html node tests/visual-bvn.mjs
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SHOTS = path.join(ROOT, 'tests', 'screenshots', 'bvn');
fs.mkdirSync(SHOTS, { recursive: true });

const URL = (process.env.GAME_URL || 'http://127.0.0.1:24873/index.html').replace(/index\.html.*$/, 'index.html') + '?qa=1';
const PORT = 24937;
const CHROME_CANDIDATES = [
  process.env.CHROME_PATH,
  path.join(os.homedir(), 'AppData', 'Local', 'ms-playwright', 'chromium-1255', 'chrome-win64', 'chrome.exe'),
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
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
  throw new Error('找不到 Chromium/Chrome');
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

class CDP {
  constructor(ws) {
    this.ws = ws; this.id = 0; this.pending = new Map();
    ws.addEventListener('message', (ev) => {
      let msg; try { msg = JSON.parse(typeof ev.data === 'string' ? ev.data : String(ev.data)); } catch { return; }
      if (msg.id) {
        const p = this.pending.get(msg.id);
        if (p) { this.pending.delete(msg.id); msg.error ? p.reject(new Error(msg.error.message)) : p.resolve(msg.result); }
      }
    });
  }
  send(method, params = {}) {
    return new Promise((resolve, reject) => {
      const id = ++this.id; this.pending.set(id, { resolve, reject });
      this.ws.send(JSON.stringify({ id, method, params }));
    });
  }
}

async function main() {
  const userDir = fs.mkdtempSync(path.join(os.tmpdir(), 'mbti-bvn-vis-'));
  const chrome = spawn(findChrome(), [
    '--headless=new', '--disable-gpu', '--no-sandbox', '--mute-audio',
    `--remote-debugging-port=${PORT}`, '--window-size=1440,980', `--user-data-dir=${userDir}`, 'about:blank',
  ], { stdio: 'ignore' });

  let ws = null;
  try {
    let wsUrl = null;
    for (let i = 0; i < 80 && !wsUrl; i++) {
      try {
        const list = await (await fetch(`http://127.0.0.1:${PORT}/json/list`)).json();
        const page = list.find((t) => t.type === 'page');
        if (page) wsUrl = page.webSocketDebuggerUrl;
      } catch { /* retry */ }
      if (!wsUrl) await sleep(150);
    }
    ws = new WebSocket(wsUrl);
    await new Promise((res, rej) => { ws.addEventListener('open', res, { once: true }); ws.addEventListener('error', rej, { once: true }); });
    const cdp = new CDP(ws);
    await cdp.send('Page.enable');
    await cdp.send('Runtime.enable');
    await cdp.send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 980, deviceScaleFactor: 1, mobile: false });
    await cdp.send('Page.navigate', { url: URL });

    for (let i = 0; i < 80; i++) {
      const r = await cdp.send('Runtime.evaluate', { expression: '!!(window.__ARENA_QA__ && window.__ARENA_QA__.wasm)', returnByValue: true });
      if (r.result && r.result.value) break;
      await sleep(150);
    }

    const evalJs = async (expression) => {
      const r = await cdp.send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
      if (r.exceptionDetails) throw new Error('eval failed: ' + JSON.stringify(r.exceptionDetails.exception && r.exceptionDetails.exception.description || r.exceptionDetails.text));
      return r.result ? r.result.value : undefined;
    };
    const shot = async (name) => {
      await evalJs(`(() => { window.scrollTo(0, 0); window.__ARENA_QA__.render(); return true; })()`);
      await sleep(60);
      const res = await cdp.send('Page.captureScreenshot', { format: 'png' });
      fs.writeFileSync(path.join(SHOTS, name), Buffer.from(res.data, 'base64'));
      console.log('saved', name);
    };
    const simKeys = (codes, secs) => evalJs(`(() => {
      const q = window.__ARENA_QA__, st = q.state;
      const codes = ${JSON.stringify(codes)};
      for (const c of codes) st.keys.add(c);
      q.stepSim(${secs});
      for (const c of codes) st.keys.delete(c);
      return true;
    })()`);
    const stepUntil = (cond, maxSec = 1.2) => evalJs(`(() => {
      const q = window.__ARENA_QA__, w = q.wasm;
      let left = ${maxSec};
      const test = ${cond};
      while (left > 0) {
        q.stepSim(1 / 120);
        left -= 1 / 120;
        if (test(q, w)) break;
      }
      q.render();
      return { action: w.get_player(0, 8), stage: w.get_player(0, 11), t: w.get_player(0, 9), hp0: w.get_player(0, 5), hp1: w.get_player(1, 5) };
    })()`);

    // 开局：INTJ vs ENFP 人格大厅 2P
    await evalJs(`(() => { document.getElementById('btnQuickStart').click(); return true; })()`);
    await sleep(200);
    await evalJs(`(() => { const b = document.getElementById('btnFight'); if (b) b.click(); return true; })()`);
    for (let i = 0; i < 40; i++) {
      const ok = await evalJs(`!!(window.__ARENA_QA__ && document.getElementById('app').dataset.screen === 'battle')`);
      if (ok) break;
      await sleep(100);
    }
    await evalJs(`(() => { const q = window.__ARENA_QA__; q.setFreeze(true); q.setStage(0); q.stepSim(2.6); document.getElementById('callout').classList.remove('show'); return true; })()`);

    // 拉近双方距离到 J1 擦刀位（~115px）
    const align = (gap = 112) => evalJs(`(() => {
      const q = window.__ARENA_QA__, w = q.wasm, st = q.state;
      let n = 0;
      while (Math.abs(w.get_player(1, 0) - w.get_player(0, 0)) > ${gap} && n < 300) {
        st.keys.add(w.get_player(1, 0) > w.get_player(0, 0) ? 'KeyD' : 'KeyA');
        q.stepSim(0.016); n++;
      }
      st.keys.delete('KeyD'); st.keys.delete('KeyA');
      q.stepSim(0.16);
      q.snapCamera();
      return { x0: w.get_player(0, 0), x1: w.get_player(1, 0) };
    })()`);

    // 1) J1 一段横斩接触帧（A0_H 弓步横斩 + 窄刃 + 受击白闪）
    await align(108);
    await simKeys(['KeyJ'], 0.03);
    console.log('J1', await stepUntil('(q, w) => w.get_player(0, 9) >= 0.075 && w.get_player(0, 9) <= 0.12 && w.get_player(0, 44) > 0.5 || w.get_player(0, 9) >= 0.085', 0.3));
    await shot('01-j1-slash-contact.png');

    // 2) 四段连段第 3 段（A2_H 旋斩/大横切）——清当前动作后顺序按 J 三次接三段
    await evalJs(`(() => { const q = window.__ARENA_QA__; q.setStage(0); q.stepSim(2.6); document.getElementById('callout').classList.remove('show'); return true; })()`);
    await align(112);
    await simKeys(['KeyJ'], 0.03); await evalJs(`window.__ARENA_QA__.stepSim(0.16)`);
    await simKeys(['KeyJ'], 0.03); await evalJs(`window.__ARENA_QA__.stepSim(0.18)`);
    await simKeys(['KeyJ'], 0.03);
    console.log('J3', await stepUntil('(q, w) => w.get_player(0, 11) === 2 && w.get_player(0, 9) >= 0.115', 0.5));
    await shot('02-j3-slash-stage3.png');

    // 3) W+J 上挑命中挑空帧（UP_H 举臂上挑 + 纵向细刃）
    await evalJs(`(() => { const q = window.__ARENA_QA__; q.setStage(0); q.stepSim(2.6); document.getElementById('callout').classList.remove('show'); return true; })()`);
    await align(96);
    await simKeys(['KeyW', 'KeyJ'], 0.03);
    console.log('UP', await stepUntil('(q, w) => w.get_player(0, 11) === 4 && w.get_player(0, 9) >= 0.135', 0.4));
    await shot('03-up-slash-launch.png');

    // 4) S+J 扫堂低身帧（SW_H 深蹲贴地扫刃）
    await evalJs(`(() => { const q = window.__ARENA_QA__; q.setStage(0); q.stepSim(2.6); document.getElementById('callout').classList.remove('show'); return true; })()`);
    await align(106);
    await simKeys(['KeyS', 'KeyJ'], 0.03);
    console.log('SWEEP', await stepUntil('(q, w) => w.get_player(0, 11) === 5 && w.get_player(0, 9) >= 0.125', 0.4));
    await shot('04-sweep-low.png');

    // 5) S+L 地面幽步低姿滑步（STEP 残影 + 青蓝滑流）
    await evalJs(`(() => { const q = window.__ARENA_QA__; q.setStage(0); q.stepSim(2.6); document.getElementById('callout').classList.remove('show'); return true; })()`);
    await simKeys(['KeyS', 'KeyL'], 0.05);
    await evalJs(`window.__ARENA_QA__.stepSim(0.05)`);
    await shot('05-youbu-ground-slide.png');

    // 6) 灵压爆发 O：先真实命中攒满 45+ 能量，再按 O 放出金色冲击环
    await evalJs(`(() => { const q = window.__ARENA_QA__, w = q.wasm, st = q.state; q.setStage(0); q.stepSim(2.6); document.getElementById('callout').classList.remove('show');
      for (let k = 0; k < 40 && w.get_player(0, 6) < 52; k++) {
        let n = 0;
        while (Math.abs(w.get_player(1, 0) - w.get_player(0, 0)) > 95 && n < 120) { st.keys.add('KeyD'); q.stepSim(1/60); n++; }
        st.keys.delete('KeyD');
        st.keys.add('KeyJ'); q.stepSim(0.04); st.keys.delete('KeyJ'); q.stepSim(0.26);
        if (w.get_player(1, 5) < 20) break;
      }
      for (let i = 0; i < 80 && (w.get_player(0, 8) !== 0 || w.get_player(0, 7) > 0); i++) q.stepSim(1/60);
      return w.get_player(0, 6);
    })()`);
    await simKeys(['KeyO'], 0.04);
    await evalJs(`window.__ARENA_QA__.stepSim(0.05)`);
    console.log('LINGBI', await evalJs(`({ en: window.__ARENA_QA__.wasm.get_player(0, 6), lb: window.__ARENA_QA__.wasm.get_player(0, 45) })`));
    await shot('06-lingbi-burst.png');

    // 7) 破防：P2 持续按住格挡，P1 连续普攻耗空 P2 耐力触发 GBREAK 姿态与头顶碎盾标
    await evalJs(`(() => {
      const q = window.__ARENA_QA__, w = q.wasm, st = q.state;
      q.setStage(0); q.stepSim(2.6); document.getElementById('callout').classList.remove('show');
      let n = 0;
      while (Math.abs(w.get_player(1, 0) - w.get_player(0, 0)) > 100 && n < 200) { st.keys.add('KeyD'); q.stepSim(1/60); n++; }
      st.keys.delete('KeyD');
      st.keys.add('ArrowDown');
      for (let k = 0; k < 40 && w.get_player(1, 43) < 0.2; k++) {
        st.keys.add('KeyJ'); q.stepSim(0.04); st.keys.delete('KeyJ');
        let m = 0;
        while (m < 40 && w.get_player(1, 43) < 0.2) { q.stepSim(1/60); m++; }
      }
      st.keys.delete('ArrowDown'); st.keys.delete('KeyJ');
      q.stepSim(0.04);
      q.render();
      return { gb: w.get_player(1, 43), st: w.get_player(1, 39), stun: w.get_player(1, 7) };
    })()`).then((r) => console.log('GBREAK', r));
    await shot('07-guard-break-pose.png');

    // 8) 另一组角色（真实 CDP 键盘事件移动红/蓝框）展示不同体型的弓步动作
    await evalJs(`(() => { const q = window.__ARENA_QA__; q.setFreeze(false); q.state.keys.clear(); const b = document.getElementById('btnExitBattle') || Array.from(document.querySelectorAll('button')).find((x) => x.textContent.trim() === '退出'); if (b) b.click(); return true; })()`);
    await sleep(250);
    await evalJs(`(() => { if (document.getElementById('app').dataset.screen !== 'home') { document.getElementById('btnPause').click(); const x = Array.from(document.querySelectorAll('button')).find((b) => b.textContent.includes('退出')); if (x) x.click(); } return true; })()`);
    await sleep(200);
    await evalJs(`(() => { document.getElementById('btnQuickStart').click(); return true; })()`);
    await sleep(250);
    const cdpKey = async (code, key) => {
      await cdp.send('Input.dispatchKeyEvent', { type: 'keyDown', code, key });
      await cdp.send('Input.dispatchKeyEvent', { type: 'keyUp', code, key });
      await sleep(40);
    };
    await cdpKey('KeyD', 'd');
    await cdpKey('KeyD', 'd');
    await cdpKey('ArrowDown', 'ArrowDown');
    await evalJs(`(() => { document.getElementById('btnFight').click(); return true; })()`);
    for (let i = 0; i < 40; i++) {
      const ok = await evalJs(`window.__ARENA_QA__ && document.getElementById('app').dataset.screen === 'battle'`);
      if (ok) break;
      await sleep(100);
    }
    const picks = await evalJs(`(() => { const q = window.__ARENA_QA__; q.setFreeze(true); q.setStage(2); q.stepSim(2.6); document.getElementById('callout').classList.remove('show'); return [q.state.matchPicks[0], q.state.matchPicks[1]]; })()`);
    console.log('second pair types', picks);
    await align(110);
    await simKeys(['KeyJ'], 0.03);
    console.log('pair2 J1', await stepUntil('(q, w) => w.get_player(0, 9) >= 0.08', 0.4));
    await shot('08-second-types-j1.png');

    console.log('VISUAL QA DONE');
  } finally {
    try { if (ws) ws.close(); } catch { /* ignore */ }
    try { chrome.kill(); } catch { /* ignore */ }
  }
}

main().catch((e) => { console.error(e); process.exit(1); });
