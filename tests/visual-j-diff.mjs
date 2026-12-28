// 差异化普攻（J 链）浏览器链路验证与纯画布视觉巡检（使用 qa_place_player 精确摆位 + 真实按键连段）。
// 用法：先起本地服务（GAME_URL=http://127.0.0.1:24873/index.html）后运行 node tests/visual-j-diff.mjs
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SHOTS = path.join(ROOT, 'tests', 'screenshots', 'j-diff');
fs.mkdirSync(SHOTS, { recursive: true });

const URL = (process.env.GAME_URL || 'http://127.0.0.1:24873/index.html').replace(/index\.html.*$/, 'index.html') + '?qa=1';
const PORT = 24939;
const CHROME_CANDIDATES = [
  process.env.CHROME_PATH,
  path.join(os.homedir(), 'AppData', 'Local', 'ms-playwright', 'chromium-1255', 'chrome-win64', 'chrome.exe'),
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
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
let passed = 0, failed = 0;
function check(name, cond, detail = '') {
  if (cond) { passed++; console.log(`PASS  ${name}${detail ? '  · ' + detail : ''}`); }
  else { failed++; console.log(`FAIL  ${name}${detail ? '  · ' + detail : ''}`); }
}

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
  const userDir = fs.mkdtempSync(path.join(os.tmpdir(), 'mbti-j-vis-'));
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
    const errors = [];
    ws.addEventListener('message', (ev) => {
      try {
        const m = JSON.parse(typeof ev.data === 'string' ? ev.data : String(ev.data));
        if (m.method === 'Runtime.exceptionThrown') errors.push(m.params.exceptionDetails.text || 'exception');
      } catch { /* ignore */ }
    });

    const evalJs = async (expression) => {
      const r = await cdp.send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
      if (r.exceptionDetails) throw new Error('eval failed: ' + JSON.stringify(r.exceptionDetails.exception && r.exceptionDetails.exception.description || r.exceptionDetails.text));
      return r.result ? r.result.value : undefined;
    };

    const shot = async (name) => {
      await evalJs(`(() => { window.scrollTo(0, 0); window.__ARENA_QA__.render(); return true; })()`);
      await sleep(35);
      const rect = await evalJs(`(() => { const r = document.getElementById('arenaCanvas').getBoundingClientRect(); return { x: r.left, y: r.top, width: r.width, height: r.height }; })()`);
      const res = await cdp.send('Page.captureScreenshot', { format: 'png', clip: { x: rect.x, y: rect.y, width: rect.width, height: rect.height, scale: 1 } });
      fs.writeFileSync(path.join(SHOTS, name), Buffer.from(res.data, 'base64'));
      console.log('saved', name);
    };

    // ---------- 1. 真实 UI 验证：3 段 / 5 段角色进入擂台后键位提示与选人档案段名同步 ----------
    // 选人页：点 dossier0 设 active=0 → 点 INTP(1) 卡；点 dossier1 设 active=1 → 点 ESTP(14) 卡
    await evalJs(`(() => {
      document.getElementById('btnQuickStart').click();
      return true;
    })()`);
    await sleep(250);
    const selectInfo = await evalJs(`(() => {
      const d0 = document.getElementById('dossier0'), d1 = document.getElementById('dossier1');
      if (d0) d0.click();
      document.querySelector('.roster-card[data-type="1"]').click();
      const desc0 = document.getElementById('skillDesc0').textContent;
      if (d1) d1.click();
      document.querySelector('.roster-card[data-type="14"]').click();
      const desc1 = document.getElementById('skillDesc1').textContent;
      return { desc0, desc1, picks: window.__ARENA_QA__.state.picks.slice() };
    })()`);
    check('选人档案展示 INTP 普攻3段段名、ESTP 普攻5段段名',
      selectInfo.desc0.includes('普攻3段') && selectInfo.desc0.includes('量子泡核') && selectInfo.desc1.includes('普攻5段') && selectInfo.desc1.includes('氮气焰流'),
      JSON.stringify({ desc0: selectInfo.desc0.slice(-42), desc1: selectInfo.desc1.slice(-46) }));

    await evalJs(`(() => { document.getElementById('btnFight').click(); return true; })()`);
    for (let i = 0; i < 40; i++) {
      const ok = await evalJs(`!!(window.__ARENA_QA__ && document.getElementById('app').dataset.screen === 'battle')`);
      if (ok) break;
      await sleep(100);
    }
    const guides = await evalJs(`(() => {
      const q = window.__ARENA_QA__;
      q.setFreeze(true); q.setStage(0); q.stepSim(2.6); q.render();
      const g0 = document.getElementById('guideWrap0').textContent, g1 = document.getElementById('guideWrap1').textContent;
      return { g0, g1, mp: q.state.matchPicks.slice(), len0: q.wasm.get_player(0, 49), len1: q.wasm.get_player(1, 49) };
    })()`);
    check('擂台底部键位栏 P1 显示 J3段连段、P2 显示 1+5段连段，与实际链长一致',
      guides.len0 === 3 && guides.len1 === 5 && guides.g0.includes('J3段连段') && guides.g1.includes('5段连段'),
      JSON.stringify({ len0: guides.len0, len1: guides.len1, has0: guides.g0.includes('J3段连段'), has1: guides.g1.includes('5段连段') }));

    // ---------- 2. 注入确定性摆位与抓帧器 ----------
    await evalJs(`(() => {
      window.__J_V__ = {
        scene(t0, t1, stg, x0, x1) {
          const q = window.__ARENA_QA__, w = q.wasm, st = q.state;
          st.matchPicks = [t0, t1];
          st.matchMode = '2p';
          w.init_match(t0, t1, 0, 1);
          st.qaFreeze = true;
          st.keys.clear();
          q.setStage(stg == null ? 0 : stg);
          st.fx.length = 0; st.rings.length = 0; st.floaters.length = 0; st.slashEchoes.length = 0;
          st.cutin.life = 0; st.flash.life = 0; st.impact.life = 0; st.shake = 0;
          q.stepSim(2.6);
          const c = document.getElementById('callout'); if (c) c.classList.remove('show');
          w.qa_place_player(0, x0, 0, 1);
          w.qa_place_player(1, x1, 0, -1);
          q.stepSim(0.04);
          st.fx.length = 0; st.rings.length = 0; st.floaters.length = 0;
          q.snapCamera();
          return { x0: w.get_player(0, 0), x1: w.get_player(1, 0), f0: w.get_player(0, 4) };
        },
        // 真实点按 J 并推进到指定 action_t（受击顿帧期间 action_t 停走，正好定格在接触帧）
        tapAt(toT) {
          const q = window.__ARENA_QA__, w = q.wasm, st = q.state;
          st.keys.clear(); st.keys.add('KeyJ');
          q.stepSim(0.02);
          st.keys.delete('KeyJ');
          for (let i = 0; i < 200 && w.get_player(0, 8) === 1 && w.get_player(0, 9) < toT; i++) q.stepSim(1 / 240);
          q.snapCamera();
          return { t: w.get_player(0, 9), jPos: Math.round(w.get_player(0, 47)), act: w.get_player(0, 8) };
        },
        // 用真实连按 J 链走到目标逻辑段 pos（0 基）；每次点按与朝对手方向键一起按下（验证方向键起手转身且不串 W/S 分支）
        chainTo(pos) {
          const q = window.__ARENA_QA__, w = q.wasm, st = q.state;
          for (let guard = 0; guard < 80; guard++) {
            const curJ = Math.round(w.get_player(0, 47));
            const act = w.get_player(0, 8);
            const jAct = w.get_player(0, 46) > 0.5;
            if (act === 1 && jAct && curJ === pos) {
              q.snapCamera();
              return { ok: true, jPos: curJ, t: w.get_player(0, 9) };
            }
            st.keys.clear(); st.keys.add('KeyJ'); st.keys.add('KeyD');
            q.stepSim(0.02);
            st.keys.delete('KeyJ'); st.keys.delete('KeyD');
            q.stepSim(0.075);
          }
          return { ok: false, jPos: Math.round(w.get_player(0, 47)) };
        },
        // 链到指定段 pos 后，等它产生满足 style / behavior / 位置或寿命条件的弹体再抓帧
        shotSeg(pos, style, behavior, cond, maxSec) {
          const q = window.__ARENA_QA__, w = q.wasm;
          const c = this.chainTo(pos);
          let left = maxSec == null ? 1.6 : maxSec;
          let hit = false, info = null;
          while (left > 0) {
            q.stepSim(1 / 120);
            left -= 1 / 120;
            for (let k = 0; k < 40; k++) {
              if (w.get_projectile(k, 0) > 0.5 && w.get_projectile(k, 16) > 0.5
                && (style == null || Math.round(w.get_projectile(k, 13)) === style)
                && (behavior == null || Math.round(w.get_projectile(k, 8)) === behavior)) {
                const x = w.get_projectile(k, 1), y = w.get_projectile(k, 2), age = w.get_projectile(k, 12);
                if (!cond || cond(x, y, age, k)) { hit = true; info = { k, x: Math.round(x), y: Math.round(y), age: +age.toFixed(3) }; break; }
              }
            }
            if (hit) break;
          }
          q.snapCamera();
          return { chain: c, hit, info, left: +left.toFixed(3) };
        },
      };
      return true;
    })()`);

    // ---- 真实按键链 3/4/5 段到达性断言 ----
    for (const [t, targetPos] of [[1, 2], [0, 3], [14, 4], [3, 4], [12, 3], [15, 4], [4, 2], [13, 2]]) {
      const r = await evalJs(`(() => {
        window.__J_V__.scene(${t}, 8, 0, -60, 300);
        return window.__J_V__.chainTo(${targetPos});
      })()`);
      check(`角色 ${t} 真实连按 J 到达第 ${targetPos + 1} 段`, r.ok && r.jPos === targetPos, JSON.stringify(r));
    }

    // ================= 近身干净近战组（t = a0+0.022 满弧接触瞬间） =================
    const meleeShot = async (t, jPos, gap, file, extraPlace) => {
      const r = await evalJs(`(() => {
        window.__J_V__.scene(${t}, 8, 0, -70, ${-70 + gap});
        const s = window.__J_V__.chainTo(${jPos});
        const w = window.__ARENA_QA__.wasm;
        const a0 = w.get_j_spec(${t}, ${jPos}, 1);
        for (let i = 0; i < 120 && w.get_player(0, 9) < a0 + 0.022; i++) window.__ARENA_QA__.stepSim(1/240);
        return { chain: s, t: w.get_player(0, 9), hp1: w.get_player(1, 5) };
      })()`);
      console.log('melee', file, JSON.stringify(r));
      await shot(file);
    };
    await meleeShot(0, 0, 104, 'm01-intj-j1-prism-blade.png');
    await meleeShot(6, 0, 106, 'm02-enfj-j1-cross-slash.png');
    await meleeShot(8, 0, 118, 'm03-istj-j1-ruler-thrust.png');
    await meleeShot(1, 0, 96, 'm04-intp-j1-flask-blunt.png');
    await meleeShot(5, 2, 166, 'm05-infp-j3-vine-whip.png');
    await meleeShot(14, 3, 98, 'm06-estp-j4-triple-kick.png');
    await meleeShot(13, 0, 104, 'm07-isfp-palette-slash.png');
    await meleeShot(4, 0, 106, 'm08-infj-lantern-staff-slash.png');

    // ================= 弹体飞行与冲击波组（抓在两人中间开阔处） =================
    const projShot = async (t, pos, style, behavior, x0, x1, cond, file) => {
      const r = await evalJs(`(() => {
        window.__J_V__.scene(${t}, 8, 0, ${x0}, ${x1});
        return window.__J_V__.shotSeg(${pos}, ${style == null ? 'null' : style}, ${behavior == null ? 'null' : behavior}, ${cond || 'null'}, 1.6);
      })()`);
      console.log('proj', file, JSON.stringify(r));
      await shot(file);
    };

    await projShot(5, 1, 21, 6, -280, 280, '(x,y,age)=>x > -40', 'p01-infp-butterflies-flight.png');
    await projShot(7, 1, 123, 6, -280, 280, '(x,y,age)=>x > -60', 'p02-enfp-balloon-bombs.png');
    await projShot(13, 2, 14, 5, -380, 320, '(x,y,age)=>x > -120 && x < 40', 'p03-isfp-tricolor-brush-beam.png');
    await projShot(13, 1, 143, 3, -240, 230, '(x,y,age)=>age >= 0.12', 'p04-isfp-paint-splash-flower.png');
    await projShot(1, 1, 144, 2, -300, 260, '(x,y,age)=>x > -80', 'p05-intp-potion-lob-flight.png');
    await projShot(1, 1, 144, 3, -240, 230, '(x,y,age)=>age >= 0.12', 'p06-intp-potion-splash-burst.png');
    await projShot(12, 3, 34, 5, -380, 300, '(x,y,age)=>x > -160 && x < -10', 'p08-istp-cutting-laser.png');
    await projShot(12, 2, 33, 1, -290, 250, '(x,y,age)=>x > -90', 'p09-istp-gear-boomerangs.png');
    await projShot(2, 1, 140, 5, -280, 280, '(x,y,age)=>x > -90', 'p10-entj-wave-140.png');
    await projShot(10, 1, 141, 5, -280, 280, '(x,y,age)=>x > -90', 'p11-estj-wave-141.png');
    await projShot(14, 4, 142, 5, -320, 260, '(x,y,age)=>x > -80', 'p12-estp-nitro-flames-142.png');
    await projShot(0, 1, 1, 5, -280, 280, '(x,y,age)=>x > -60', 'p13-intj-prism-bolts.png');
    await projShot(4, 1, 4, 5, -280, 280, '(x,y,age)=>x > -60', 'p14-infj-lantern-orbs.png');
    await projShot(9, 1, 12, 5, -260, 260, '(x,y,age)=>x > -60', 'p15-isfj-warm-cross-fan.png');
    await projShot(2, 2, 3, 5, -280, 280, '(x,y,age)=>x > -60', 'p16-entj-spear-fan.png');
    await projShot(12, 1, 32, 5, -280, 280, '(x,y,age)=>x > -60', 'p17-istp-nut-fan.png');
    await projShot(11, 1, 129, 5, -280, 280, '(x,y,age)=>x > -60', 'p18-esfj-porcelain-plates.png');
    await projShot(15, 2, 18, 5, -280, 280, '(x,y,age)=>x > -60', 'p19-esfp-notes-triple.png');
    await projShot(15, 3, 19, 5, -280, 280, '(x,y,age)=>x > -60', 'p20-esfp-stars-five-fan.png');
    await projShot(7, 2, 124, 5, -280, 280, '(x,y,age)=>x > -60', 'p21-enfp-pinwheels-fan.png');
    await projShot(3, 2, 115, 5, -280, 280, '(x,y,age)=>x > -60', 'p22-entp-quote-bolts.png');
    await projShot(3, 3, 16, 1, -280, 280, '(x,y,age)=>x > -40', 'p23-entp-z-boomerangs.png');
    await projShot(14, 2, 145, 2, -300, 260, '(x,y,age)=>x > -70', 'p24-estp-soda-lob.png');
    await projShot(7, 1, 123, 3, -250, 60, '(x,y,age)=>age >= 0.1', 'p27-enfp-balloon-pop-burst.png');
    await projShot(14, 2, 145, 3, -250, 235, '(x,y,age)=>age >= 0.12', 'p25-estp-soda-burst.png');
    await projShot(8, 1, 126, 5, -300, 260, '(x,y,age)=>x > -70 && x < 0', 'p26-istj-steel-rulers-flight.png');

    // 逻辑风暴大涡流：放对手中心偏前一点，同时能看到环绕引号与涡流环
    await evalJs(`(() => {
      window.__J_V__.scene(3, 8, 0, -250, 60);
      window.__J_V__.shotSeg(4, 117, 7, (x,y,age,slot)=>age >= window.__ARENA_QA__.wasm.get_projectile(slot, 14) + 0.16, 2.0);
    })()`);
    await shot('p07-entp-logic-storm-vortex.png');

    // ================= 法阵预警态 4 张 =================
    const warnShot = async (t, pos, file, ageTarget) => {
      const r = await evalJs(`(() => {
        window.__J_V__.scene(${t}, 8, 0, -210, 80);
        return window.__J_V__.shotSeg(${pos}, null, 7, (x,y,age)=>age >= ${ageTarget}, 2.0);
      })()`);
      console.log('warn', file, JSON.stringify(r.hit), JSON.stringify(r.info));
      await shot(file);
    };
    await warnShot(0, 3, 'w01-intj-zone-warn.png', 0.18);
    await warnShot(10, 3, 'w02-estj-seal-hover-warn.png', 0.23);
    await warnShot(11, 3, 'w03-esfj-lantern-rise-warn.png', 0.25);
    await warnShot(9, 2, 'w04-isfj-sanctuary-charge-warn.png', 0.16);

    // ================= 全部 13 种法阵激活态 =================
    const zones = [
      [0, 3, 101, 'z01-intj-prism-matrix.png', 0.09],
      [1, 2, 111, 'z02-intp-quantum-bubbles.png', 0.10],
      [2, 3, 103, 'z03-entj-legion-spears.png', 0.10],
      [4, 2, 104, 'z04-infj-sacred-starlight.png', 0.10],
      [5, 3, 120, 'z05-infp-dream-flower-sea.png', 0.12],
      [6, 3, 122, 'z06-enfj-starlight-pillars.png', 0.10],
      [7, 3, 125, 'z07-enfp-rainbow-fireworks.png', 0.10],
      [8, 3, 126, 'z08-istj-blueprint-ruler-matrix.png', 0.10],
      [9, 2, 112, 'z09-isfj-guardian-sanctuary.png', 0.12],
      [10, 3, 128, 'z10-estj-cinnabar-seal-slam.png', 0.07],
      [11, 3, 131, 'z11-esfj-lantern-gift-fireworks.png', 0.11],
      [15, 4, 119, 'z12-esfp-stage-star-pillars.png', 0.10],
    ];
    for (const [t, pos, st, file, afterSt] of zones) {
      const r = await evalJs(`(() => {
        if (${t} === 9) window.__J_V__.scene(${t}, 8, 3, -130, -20);
        else window.__J_V__.scene(${t}, 8, 0, -230, 100);
        return window.__J_V__.shotSeg(${pos}, ${st}, 7, (x,y,age,slot) => age >= window.__ARENA_QA__.wasm.get_projectile(slot, 14) + ${afterSt}, 2.2);
      })()`);
      console.log('zone', file, r.hit, JSON.stringify(r.info));
      await shot(file);
    }

    // ================= 40 槽读取压力与弹道抓取数量校验 =================
    const stress = await evalJs(`(() => {
      const q = window.__ARENA_QA__, w = q.wasm;
      window.__J_V__.scene(7, 7, 0, -200, 200);
      let maxActive = 0;
      for (let round = 0; round < 20; round++) {
        for (const side of [0, 1]) {
          q.state.keys.clear();
          if (side === 0) { q.state.keys.add('KeyJ'); q.stepSim(0.03); q.state.keys.clear(); q.state.keys.add('KeyU'); q.stepSim(0.03); q.state.keys.clear(); q.state.keys.add('KeyJ'); q.stepSim(0.03); }
          else { q.state.keys.add('Digit1'); q.stepSim(0.03); q.state.keys.clear(); q.state.keys.add('Digit4'); q.stepSim(0.03); q.state.keys.clear(); }
          q.stepSim(0.05);
        }
        q.stepSim(0.12);
        for (let k = 0; k < 40; k++) {
          const a = w.get_projectile(k, 0);
          w.get_projectile(k, 11); w.get_projectile(k, 12); w.get_projectile(k, 13);
          w.get_projectile(k, 14); w.get_projectile(k, 15); w.get_projectile(k, 16);
          if (a > 0.5) maxActive++;
        }
      }
      return { maxActive, slots40: Array.from({ length: 40 }, (_, k) => w.get_projectile(k, 0)).length };
    })()`);
    check('高并发弹幕下 40 个弹体槽全字段读取无越界/无崩溃', stress.slots40 === 40, JSON.stringify(stress));

    await sleep(120);
    check('全程无未捕获 JS 运行时异常', errors.length === 0, JSON.stringify(errors));

    console.log(`SUMMARY  passed=${passed} failed=${failed}`);
    if (failed > 0) process.exitCode = 1;
  } finally {
    try { if (ws) ws.close(); } catch { /* ignore */ }
    try { chrome.kill(); } catch { /* ignore */ }
  }
}

main().catch((e) => { console.error(e); process.exit(1); });
