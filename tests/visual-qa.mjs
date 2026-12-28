// 视觉巡检脚本：截取 16 型施法蓄力/出手帧与若干近战帧，输出到 tests/qa/。
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = path.join(ROOT, 'tests', 'qa');
fs.mkdirSync(OUT, { recursive: true });
const URL = process.env.GAME_URL || 'http://127.0.0.1:24873/index.html';
const PORT = 24941;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function findChrome() {
  const cands = [
    process.env.CHROME_PATH,
    path.join(os.homedir(), 'AppData', 'Local', 'ms-playwright', 'chromium-1255', 'chrome-win64', 'chrome.exe'),
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
  ].filter(Boolean);
  for (const p of cands) if (fs.existsSync(p)) return p;
  throw new Error('no chrome');
}

class CDP {
  constructor(ws) {
    this.ws = ws; this.id = 0; this.pending = new Map();
    ws.addEventListener('message', (ev) => {
      let m; try { m = JSON.parse(typeof ev.data === 'string' ? ev.data : String(ev.data)); } catch { return; }
      if (m.id && this.pending.has(m.id)) {
        const p = this.pending.get(m.id); this.pending.delete(m.id);
        if (m.error) p.reject(new Error(m.error.message)); else p.resolve(m.result);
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
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'mbti-vqa-'));
  const chrome = spawn(findChrome(), ['--headless=new', `--remote-debugging-port=${PORT}`, `--user-data-dir=${dir}`,
    '--no-first-run', '--disable-gpu', '--hide-scrollbars', '--window-size=1440,900', 'about:blank'], { stdio: 'ignore' });
  let ws;
  try {
    let wsUrl;
    for (let i = 0; i < 80; i++) {
      try {
        const list = await (await fetch(`http://127.0.0.1:${PORT}/json/list`)).json();
        const page = list.find((t) => t.type === 'page');
        if (page) { wsUrl = page.webSocketDebuggerUrl; break; }
      } catch {}
      await sleep(150);
    }
    ws = new WebSocket(wsUrl);
    await new Promise((res, rej) => { ws.addEventListener('open', res, { once: true }); ws.addEventListener('error', rej, { once: true }); });
    const cdp = new CDP(ws);
    const errors = [];
    await cdp.send('Runtime.enable');
    await cdp.send('Page.enable');
    cdp.ws.addEventListener('message', (ev) => {
      let m; try { m = JSON.parse(ev.data); } catch { return; }
      if (m.method === 'Runtime.exceptionThrown') errors.push(m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text);
    });
    await cdp.send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
    const ev = async (e) => {
      const r = await cdp.send('Runtime.evaluate', { expression: e, returnByValue: true, awaitPromise: true });
      if (r.exceptionDetails) throw new Error((r.exceptionDetails.exception?.description || r.exceptionDetails.text) + ' | ' + e.slice(0, 80));
      return r.result.value;
    };
    const waitFor = async (e, timeout = 12000) => {
      const t0 = Date.now();
      while (Date.now() - t0 < timeout) { if (await ev(`!!(${e})`)) return; await sleep(60); }
      throw new Error('timeout: ' + e);
    };
    const KEY = {
      KeyD: { key: 'd', vk: 68 }, KeyA: { key: 'a', vk: 65 }, KeyW: { key: 'w', vk: 87 }, KeyS: { key: 's', vk: 83 },
      KeyJ: { key: 'j', vk: 74 }, KeyK: { key: 'k', vk: 75 }, KeyU: { key: 'u', vk: 85 },
      Digit4: { key: '4', vk: 52 }, Digit5: { key: '5', vk: 53 }, Enter: { key: 'Enter', vk: 13 },
    };
    const kd = async (code) => { const k = KEY[code]; await cdp.send('Input.dispatchKeyEvent', { type: 'keyDown', code, key: k.key, windowsVirtualKeyCode: k.vk, nativeVirtualKeyCode: k.vk }); await sleep(25); };
    const ku = async (code) => { const k = KEY[code]; await cdp.send('Input.dispatchKeyEvent', { type: 'keyUp', code, key: k.key, windowsVirtualKeyCode: k.vk, nativeVirtualKeyCode: k.vk }); await sleep(25); };
    const tap = async (code, hold = 35) => { await kd(code); await sleep(hold); await ku(code); };
    const hold = async (code, ms) => { await kd(code); await sleep(ms); await ku(code); };
    const click = async (sel) => {
      const pt = await ev(`(() => { const el = document.querySelector(${JSON.stringify(sel)}); if (!el) return null; el.scrollIntoView({block:'center'}); const r = el.getBoundingClientRect(); return { x: r.left + r.width/2, y: r.top + r.height/2 }; })()`);
      if (!pt) throw new Error('no el ' + sel);
      await cdp.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: pt.x, y: pt.y });
      await cdp.send('Input.dispatchMouseEvent', { type: 'mousePressed', x: pt.x, y: pt.y, button: 'left', clickCount: 1 });
      await cdp.send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: pt.x, y: pt.y, button: 'left', clickCount: 1 });
      await sleep(120);
    };
    let clip = null;
    const shot = async (name) => {
      if (!clip) clip = await ev(`(() => { const r = document.getElementById('arenaCanvas').getBoundingClientRect(); return { x: Math.round(r.left), y: Math.round(r.top), w: Math.round(r.width), h: Math.round(r.height) }; })()`);
      const { data } = await cdp.send('Page.captureScreenshot', { format: 'png', fromSurface: true, clip: { x: clip.x, y: clip.y, width: clip.w, height: clip.h, scale: 1 } });
      fs.writeFileSync(path.join(OUT, name), Buffer.from(data, 'base64'));
    };
    const gotoHome = async () => {
      await waitFor(`document.getElementById('app').dataset.screen === 'home'`, 3000).catch(async () => {
        if (await ev(`document.getElementById('app').dataset.screen === 'battle'`)) { await click('#btnQuit'); }
        await waitFor(`document.getElementById('app').dataset.screen === 'select'`, 3000).catch(() => {});
        if (await ev(`document.getElementById('app').dataset.screen === 'select'`)) await click('#btnBackHome');
      });
      await waitFor(`document.getElementById('app').dataset.screen === 'home'`);
    };
    const startBattle = async (a, b) => {
      await gotoHome();
      await click('#btnQuickStart');
      await waitFor(`document.getElementById('app').dataset.screen === 'select'`);
      await click('#dossier0'); await click(`.roster-card[data-type="${a}"]`);
      await click('#dossier1'); await click(`.roster-card[data-type="${b}"]`);
      await click('#btnFight');
      await waitFor(`document.getElementById('app').dataset.screen === 'battle' && document.getElementById('callout').textContent.trim() === '开打！'`);
      await waitFor(`!document.getElementById('callout').classList.contains('show')`, 4000);
      await ev(`new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)))`);
      await sleep(60);
      clip = null;
    };

    await cdp.send('Page.navigate', { url: URL });
    await waitFor(`document.body.classList.contains('is-ready') && document.getElementById('app').dataset.screen === 'home' && document.getElementById('btnQuickStart')`);
    await sleep(200);

    // 16 型施法：两两成对，连续截取起手/聚能/出手/余势/回收各帧。
    const pairs = [[0, 7], [1, 2], [3, 4], [5, 6], [8, 9], [10, 11], [12, 13], [14, 15]];
    const castBurst = async (type, key) => {
      const tag = String(type).padStart(2, '0');
      const k = KEY[key];
      const down = { type: 'keyDown', code: key, key: k.key, windowsVirtualKeyCode: k.vk, nativeVirtualKeyCode: k.vk };
      const up = { type: 'keyUp', code: key, key: k.key, windowsVirtualKeyCode: k.vk, nativeVirtualKeyCode: k.vk };
      // 直接发 keyDown 省去 tap 自带的 80ms 延迟，从起手帧开始连拍。
      await cdp.send('Input.dispatchKeyEvent', down);
      await sleep(6);
      await shot(`cast-${tag}-f0.png`);
      await shot(`cast-${tag}-f1.png`);
      await cdp.send('Input.dispatchKeyEvent', up);
      await shot(`cast-${tag}-f2.png`);
      await shot(`cast-${tag}-f3.png`);
      await shot(`cast-${tag}-f4.png`);
      await shot(`cast-${tag}-f5.png`);
      await sleep(30);
      await shot(`cast-${tag}-f6.png`);
      await sleep(120);
    };
    // 朝向 + 打击感巡检：向左走/向左施法验证人物转身，连拍首次命中检查冲击星与屏幕冲击框。
    if (process.env.QA_MODE === 'impact') {
      await startBattle(0, 7);
      clip = null;
      await shot('impact-00-start.png');
      // 按住 A 向左走：两个角色都应朝左，P1 不能倒着滑行。
      await kd('KeyA'); await sleep(320);
      await shot('impact-01-move-left.png');
      await ku('KeyA'); await sleep(60);
      // 站立朝右时按住 A + U：起手瞬间必须转身向左施法。
      await kd('KeyA'); await sleep(30);
      const ku2 = KEY.KeyU;
      await cdp.send('Input.dispatchKeyEvent', { type: 'keyDown', code: 'KeyU', key: ku2.key, windowsVirtualKeyCode: ku2.vk, nativeVirtualKeyCode: ku2.vk });
      await shot('impact-02-cast-left-a.png');
      await shot('impact-03-cast-left-b.png');
      await cdp.send('Input.dispatchKeyEvent', { type: 'keyUp', code: 'KeyU', key: ku2.key, windowsVirtualKeyCode: ku2.vk, nativeVirtualKeyCode: ku2.vk });
      await ku('KeyA');
      await sleep(500);
      // 靠近后连拍命中瞬间。
      await startBattle(0, 7);
      clip = null;
      await hold('KeyD', 1040);
      await sleep(60);
      await kd('KeyJ');
      await ku('KeyJ');
      for (let k = 0; k < 10; k++) await shot(`impact-hit-${String(k).padStart(2, '0')}.png`);
      // 重击（W+J 上挑）：抓全屏冲击框 + 大冲击星 + 受击白闪。
      await startBattle(0, 7);
      clip = null;
      await hold('KeyD', 1040);
      await sleep(80);
      await kd('KeyW'); await sleep(30);
      await kd('KeyJ'); await ku('KeyJ'); await ku('KeyW');
      for (let k = 0; k < 8; k++) await shot(`impact-heavy-${String(k).padStart(2, '0')}.png`);
      console.log('Impact QA shots done, errors=' + JSON.stringify(errors));
      return;
    }

    if (process.env.QA_MODE !== 'melee') for (const [a, b] of pairs) {
      await startBattle(a, b);
      await castBurst(a, 'KeyU');
      await sleep(380);
      await castBurst(b, 'Digit4');
      await sleep(220);
    }

    // 近战动作：INTJ vs ENFP，逐段连击 + 上挑 + 扫堂 + 空中段位。
    await startBattle(0, 7);
    clip = null;
    await shot('melee-00-idle.png');
    await hold('KeyD', 1040);
    await sleep(50);
    const burst = async (name, n = 4) => {
      for (let k = 0; k < n; k++) { await shot(`${name}-${k}.png`); await sleep(20); }
    };
    await tap('KeyJ', 30); await sleep(30);
    await burst('seq-stage0', 4);
    await sleep(750);
    // W+J 上挑
    await kd('KeyW'); await sleep(40); await tap('KeyJ', 30); await ku('KeyW');
    await sleep(30); await burst('seq-stage4', 4);
    await sleep(750);
    // S+J 扫堂
    await kd('KeyS'); await sleep(40); await tap('KeyJ', 30); await ku('KeyS');
    await sleep(30); await burst('seq-stage5', 4);
    await sleep(750);
    // 跳跃空中 J：空中斜下斩 + 交叉斩
    await tap('KeyK', 30); await sleep(210);
    await tap('KeyJ', 30); await sleep(25);
    await burst('seq-stage6', 4);
    await sleep(60);
    await tap('KeyJ', 30); await sleep(25);
    await burst('seq-stage7', 4);
    await sleep(300);

    console.log('QA shots done, errors=' + JSON.stringify(errors));
  } finally {
    try { ws && ws.close(); } catch {}
    try { chrome.kill(); } catch {}
  }
}
main().catch((e) => { console.error(e); process.exit(1); });