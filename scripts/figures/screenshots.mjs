#!/usr/bin/env node
/**
 * 界面截图：用 Windows 上的 Chrome（无头模式）打开本机 ComfyUI 前端，把画面摆成课程需要的样子再截。
 *
 *   node scripts/figures/screenshots.mjs                         # 全部能拍的
 *   node scripts/figures/screenshots.mjs --only setup-ui,l0-pipeline
 *   node scripts/figures/screenshots.mjs --list
 *   DESKTOP_CDP=9222 node scripts/figures/screenshots.mjs --only setup-missing
 *
 * 前提：Comfy Desktop 已开着（127.0.0.1:8188，WSL 镜像网络下直连），Windows 装了 Chrome。
 * 通用的小工具（看一眼界面、执行一段页面脚本、连 Desktop 窗口）在 comfyui skill 里：
 * ~/.agents/skills/comfyui/scripts/ui.mjs；接口与守则见该 skill 的 §8。
 * 零依赖：Node 22+ 自带 WebSocket / fetch，走 Chrome DevTools Protocol。摆位都在页面里用 ComfyUI
 * 前端自己的接口做（app.loadGraphData / app.graph.unpackSubgraph / convertToSubgraph / 发布子图），
 * 所以截出来的就是学习者照课程操作会看到的画面。
 *
 * 环境变量：
 *   CHROME_EXE    Windows 上 Chrome 的路径（默认 C:\Program Files\Google\Chrome）
 *   COMFYUI_URL   默认 http://127.0.0.1:8188
 *   DESKTOP_CDP   设了就不另起 Chrome，改连 Comfy Desktop 的调试端口（Electron 带
 *                 --remote-debugging-port=<端口> 启动）。目前没有图用它：setup-missing 2026-11-29 起改在无头 Chrome 里拍
 *                 （Desktop 和浏览器的界面几乎一样，见 comfyui skill §6 第 19 条）。
 *   COMFYUI_OUTPUT_DIR  ComfyUI 输出目录在 WSL 里的路径（默认 D:\Comfy-Desktop\ComfyUI-Shared\output）。l0-output-folder 按它列文件
 *   COMFYUI_USER_DIR    ComfyUI 的 user/default 在 WSL 里的路径（默认 D:\Comfy-Desktop\ComfyUI-Installs\ComfyUI\ComfyUI\user\default）。l0-tab-renamed 拍完删 workflows/L0.json
 *   SITE_URL_LOCAL      站点 dev / preview 的地址（默认 http://127.0.0.1:4322）。l0-lab-log* 截的是站点自己的页面，要先把它跑起来
 * *
 * Chrome 用独立的临时配置目录（Windows 的 %TEMP% 下），跑完即删：不碰平时用的浏览器，也不改
 * ComfyUI 的服务端状态（comfy.settings.json、workflows/、subgraphs/ 每次跑完都与开跑前比对，不一致就报）。
 * 例外有三处：review-library 把子图发布到节点库，会在用户数据里留下一个 Anima T2T 蓝图（不想要就在
 * Desktop 的节点库里删掉）；l0-tab-renamed 走真实的保存流程，写到 workflows/L0.json，拍完由脚本删掉
 * （服务端没有删除接口，直接删文件；目录用 COMFYUI_USER_DIR 指定）；真出图的几张在出图前 POST /free
 * 清执行缓存（不卸模型）——同一张图刚跑过的话全部节点命中缓存，会瞬间完成、没有进度条。
 * l8-filenames 会真的跑 3 次放大（每次约 1 分钟），产物在 ComfyUI 的 output/Anima/ 下。
 * l0-running / l0-seed-* / l0-prompt-b 要真出图（L0 每张约 30 秒），产物是 output/Anima/L0_00001_.png 起
 * 的五张（输出目录用 COMFYUI_OUTPUT_DIR 指定）：l0-running 连着拍 l0-png-restored、l0-output-folder，
 * l0-prompt-b 连着拍 l0-canvas-final，其余各自一次。
 *
 * 01-01 的步骤图（l0-*）每张开头都 fresh()：重新打开页面、注入辅助函数，上一张留下的标签页、弹层、
 * 标注都不串。弹层（搜索框、下拉、种子菜单、保存对话框）用 CDP 原生输入触发（Page.click / key /
 * insertText，和学习者的动作一样），静态画面（节点、数值、连线）照旧用 app.loadGraphData 摆。
 *
 * 00-01 的步骤图（setup-*，2026-11-29）同样每张 fresh()（只有 setup-refreshed 例外，它要留着标签页和提示条），另外三条规矩：
 *   - 设置页只截不点开关：Nodes 2.0 的开关是服务端设置（作者机器上开着），「关着的样子」用页面里加的一条样式画
 *     （styleNodes2SwitchOff），不点它、不写 comfy.settings.json；
 *   - 「第一次加载缺模型」的两张（setup-template、setup-missing）靠 before 钩子拦下 /object_info（Page.interceptJson），把四个模型文件从
 *     加载器的下拉列表里拿掉，前端就标出缺模型，文件名还是真的；不碰模型文件、不写设置。顶部「发现 N 个问题」的提示条走快路（不等任务队列浮层挂载；
 *     票 08 冷跑实测它不会自己消失，加载 76 秒后还在，点「查看详情」或它的 × 才收）；
 *   - setup-refreshed 拍的是学习者按 F5 之后真实看到的样子：前端自带的工作流加“xx 缺失”提示条，不是空画布（票 08 冷跑发现的，原因见该条注释）；
 *   - setup-running 走模板浏览对话框加载（和学习者一样）、种子按钮选「固定值」、点「运行」真出图（约 30 秒），产物是
 *     output/Anima_0000N_.png（模板前缀 Anima 没有斜杠，直接落在输出目录下），拍完删掉；拖回画布的那张把产物复制到
 *     %TEMP% 改名成学习者第一次出图的 Anima_00001_.png 再用 Input.dispatchDragEvent 拖（新标签页叫 Anima_00001_，不带 .png）。
 *     仓库文件列表（setup-download-files）是无头 Chrome 开 huggingface.co 截的四张拼页（模型卡 split_files 下的三个子文件夹，加 LoRA 仓库
 *     Anima-Official-LoRAs 的根目录：模板子图里的 turbo_lora 在那里，模型卡里没有）；目录树和输出目录列表是画出来的。
 *   - 导航前先 closeWorkflowTabs()：点过「查看详情」、拖过 PNG、挪过视图的标签页算已修改，beforeunload 会挡住 Page.navigate。
 *
 *
 * 01-02 的步骤图（l1-*，2026-11-30）：起点是学习者照 01-01 存的 L0（l0All 的终值）。走真实路径的十来张（installL0 / removeL0 这对钩子）先把 L0.json 放进服务端的
 * workflows/（用户本来就有 L0.json / L1.json 就不拍），再像学习者一样点侧栏「工作流」、在 L0 标签页上点右键「另存为」（CDP 的右键要带 buttons 位）、从模板浏览
 * 进子图（点节点底部的「进入子图」，双击进不去）、点面包屑的第一段退出来、关模板标签页时点「仍然关闭」。静态画面用 l1Stage 摆：L1 = L0 + 10 个节点（id 40–49），
 * K采样器 / VAE解码 / 保存图像 往右挪 640 腾出两列（和官方模板一个排法），按步骤取节点子集、连线和「控件已拖成输入口」的状态；拖成输入口的两张用 CDP 真拖
 * （Page.drag 的 hook 在松手前截图）。五张真出图走 Run 栏「运行」：产物 output/Anima/L1_0000N_.png，Turbo / Full 两张和参照逐字节比（参照由 ensureTurboFullRefs 从
 * l1-turbo-vs-full 的 .api.json 两路各接一个 保存图像 现出，落在 figures-out/t10-refs/），2:3 那张和 figures.py 的 l1-ratio-2-3 比，拍完删产物。
 * 实验记录本两张照 01-01 的办法（labScan 的变量选「模型 / LoRA（强度）」）。
 *
 * 调试：
 *   node scripts/figures/screenshots.mjs --eval probe.js     # 页面就绪后在页面里跑这段 async 函数体，打印返回值
 *   SHOT_DEBUG=1 node scripts/figures/screenshots.mjs --only <id>   # 额外存一份整屏 <id>.full.png 并画出裁剪框
 *
 * 输出：figures-out/screens/<图 id>.png 与同目录 manifest.json（视口、前端版本、时间；每次跑完比对服务端
 * comfy.settings.json、workflows/、subgraphs/ 与开跑前是否一致）。之后由 prepare-site.mjs 转 WebP 并把 src 写进 frontmatter。
 */
import { spawn, spawnSync, execSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync, copyFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { inflateSync } from 'node:zlib';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const OUT = join(ROOT, 'figures-out', 'screens');
const COMFY = process.env.COMFYUI_URL || 'http://127.0.0.1:8188';
const CHROME = process.env.CHROME_EXE || '/mnt/c/Program Files/Google/Chrome/Application/chrome.exe';
const DESKTOP_CDP = process.env.DESKTOP_CDP ? Number(process.env.DESKTOP_CDP) : null;
/** SHOT_DEBUG=1：裁剪的图额外存一份整屏 <id>.full.png 并画出裁剪框；=2 再把藏面板时看到的 DOM 链打到输出。排坐标问题用 */
const DEBUG_LEVEL = Number(process.env.SHOT_DEBUG || 0);
const DEBUG = DEBUG_LEVEL > 0;
/** --dry：只做摆位和序列化、不提交出图（l8-filenames 用来看前端解析后的保存前缀） */
const DRY = process.argv.includes('--dry');
const DPR = 2;

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
/** 出错退出前先把自己起的无头 Chrome 和临时配置目录清掉（Ctrl+C 也一样，见下面的 SIGINT） */
const die = (msg) => { console.error(msg); cleanupSync(); process.exit(1); };

// ---------- Chrome / CDP ----------
const winToWsl = (p) => {
  const m = /^([A-Za-z]):\\?(.*)$/.exec(p.trim());
  return m ? `/mnt/${m[1].toLowerCase()}/${m[2].replace(/\\/g, '/')}` : p;
};
let PROFILE_WSL = null;

async function freePort(start) {
  for (let p = start; p < start + 50; p++) {
    try { await fetch(`http://127.0.0.1:${p}/json/version`, { signal: AbortSignal.timeout(400) }); } catch { return p; }
  }
  die(`找不到空闲端口（${start} 起）`);
}

/** 按命令行参数只杀用这个临时目录的无头 Chrome（上次没退干净的那些；-EncodedCommand 免去引号转义） */
function killStrayChrome() {
  const ps = `Get-CimInstance Win32_Process -Filter "name='chrome.exe'" | Where-Object { \$_.CommandLine -match 'anima-course-shots' } | ForEach-Object { Stop-Process -Id \$_.ProcessId -Force -ErrorAction SilentlyContinue }`;
  spawnSync('powershell.exe', ['-NoProfile', '-EncodedCommand', Buffer.from(ps, 'utf16le').toString('base64')], { stdio: 'ignore', cwd: '/mnt/c' });
}
/** 同步清场：die() 和 Ctrl+C 用。正常路径走 closeBrowser() */
function cleanupSync() {
  try { killStrayChrome(); } catch { /* 没装 PowerShell 也只能这样 */ }
  if (PROFILE_WSL) { try { rmSync(PROFILE_WSL, { recursive: true, force: true }); } catch { /* 已经不在了 */ } }
}
process.on('SIGINT', () => { cleanupSync(); process.exit(130); });
for (const ev of ['uncaughtException', 'unhandledRejection']) process.on(ev, (e) => { console.error(ev, e?.message || e); cleanupSync(); process.exit(1); });

async function launchChrome(port, width, height) {
  if (!existsSync(CHROME)) die(`找不到 Chrome：${CHROME}（用 CHROME_EXE 指定）`);
  const winTemp = execSync('cmd.exe /c echo %TEMP%', { encoding: 'utf8', cwd: '/mnt/c' }).trim();
  const profileWin = `${winTemp}\\anima-course-shots`;
  PROFILE_WSL = winToWsl(profileWin);
  killStrayChrome();
  await sleep(500);
  rmSync(PROFILE_WSL, { recursive: true, force: true });
  const args = [
    '--headless=new', `--remote-debugging-port=${port}`, `--user-data-dir=${profileWin}`,
    `--window-size=${width},${height}`, '--no-first-run', '--no-default-browser-check',
    '--disable-gpu', '--hide-scrollbars', '--force-color-profile=srgb', 'about:blank',
  ];
  const child = spawn(CHROME, args, { detached: true, stdio: 'ignore' });
  child.on('error', (e) => die(`启动 Chrome 失败：${e.message}`));
  child.unref();
  for (let i = 0; i < 40; i++) {
    try { return (await (await fetch(`http://127.0.0.1:${port}/json/version`)).json()).webSocketDebuggerUrl; } catch { await sleep(500); }
  }
  die('Chrome 没在 20 秒内起来');
}

class Page {
  constructor(wsUrl) { this.wsUrl = wsUrl; this.id = 0; this.pending = new Map(); this.listeners = new Set(); }
  async connect() {
    this.ws = new WebSocket(this.wsUrl);
    await new Promise((res, rej) => {
      this.ws.addEventListener('open', res, { once: true });
      this.ws.addEventListener('error', () => rej(new Error('CDP 连接失败')), { once: true });
    });
    this.ws.addEventListener('message', (ev) => {
      const m = JSON.parse(ev.data);
      if (m.id && this.pending.has(m.id)) {
        const { res, rej } = this.pending.get(m.id);
        this.pending.delete(m.id);
        m.error ? rej(new Error(`${m.error.message} ${m.error.data || ''}`)) : res(m.result);
      }
      if (m.method) for (const fn of this.listeners) fn(m.method, m.params);
    });
  }
  /** 等一个 CDP 事件（如 Page.loadEventFired）。要先调再触发，免得错过 */
  waitForEvent(method, timeoutMs = 30000) {
    return new Promise((res, rej) => {
      const fn = (name, params) => { if (name !== method) return; this.listeners.delete(fn); clearTimeout(timer); res(params); };
      const timer = setTimeout(() => { this.listeners.delete(fn); rej(new Error(`等 CDP 事件 ${method} 超时`)); }, timeoutMs);
      this.listeners.add(fn);
    });
  }
  /** 带超时的 CDP 调用。探测时全量连跑挂过一次（Page.navigate 之后紧接 Runtime.evaluate，某条调用没有返回，原因没定位），
   *  超时把它变成一个能 Catch 的错误，不至于让整个进程卡死 */
  send(method, params = {}, timeoutMs = 30000) {
    return new Promise((res, rej) => {
      const i = ++this.id;
      const timer = setTimeout(() => { this.pending.delete(i); rej(new Error(`CDP ${method} ${timeoutMs / 1000} 秒没有返回`)); }, timeoutMs);
      this.pending.set(i, { res: (v) => { clearTimeout(timer); res(v); }, rej: (e) => { clearTimeout(timer); rej(e); } });
      try { this.ws.send(JSON.stringify({ id: i, method, params })); } catch (e) { clearTimeout(timer); this.pending.delete(i); rej(e); }
    });
  }
  /** retries 只给没有副作用的表达式用（等页面就绪、读状态）；超时了重发一次，迟到的回复按 id 对不上会被丢掉 */
  async evaluate(expr, { retries = 0, timeoutMs = 30000 } = {}) {
    for (let attempt = 0; ; attempt++) {
      try {
        const r = await this.send('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true }, timeoutMs);
        if (r.exceptionDetails) throw new Error('页面脚本出错：' + (r.exceptionDetails.exception?.description || r.exceptionDetails.text));
        return r.result.value;
      } catch (e) {
        if (attempt >= retries || !/没有返回/.test(e.message)) throw e;
      }
    }
  }
  /** 调页面里的辅助函数（见 P）：window.__shot.<name>(...args) */
  call(name, ...args) { return this.evaluate(`window.__shot[${JSON.stringify(name)}](${args.map((a) => JSON.stringify(a)).join(',')})`); }
  /** 视口与像素比（默认 DPR；实验记录本那两张在 FIGURES 里给 dpr: 1） */
  /** 导航：Page.navigate 偶尔永远不返回（Chrome 的毛病），所以不等它的回复，靠 load 事件确认导航完成 */
  async navigate(url) {
    this.send('Page.navigate', { url }, 15000).catch((e) => console.log(`  （Page.navigate 没有返回，忽略：${e.message}）`));
  }
  async viewport(width, height, dpr = DPR) {
    await this.send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: dpr, mobile: false });
    await sleep(700);
  }
  /**
   * 截图；clip 是视口内的 CSS 像素矩形，省略则整屏。返回 PNG Buffer。
   * 必须带 captureBeyondViewport: false：否则 Chrome 会把视口临时缩成裁剪尺寸，前端跟着重排，截到的就不是摆好的画面。
   */
  async capture(clip, debugId) {
    if (clip && DEBUG && debugId) {
      const c = JSON.stringify(clip);
      await this.evaluate(`(() => {
        const c = ${c};
        const d = document.createElement('div'); d.id = '__shot_clip';
        d.style.cssText = 'position:fixed;z-index:2147483600;pointer-events:none;box-sizing:border-box;border:3px dashed #ff3366;';
        Object.assign(d.style, { left: c.x + 'px', top: c.y + 'px', width: c.width + 'px', height: c.height + 'px' });
        document.body.appendChild(d);
        const r = app.canvas.canvas.getBoundingClientRect();
        const i = document.createElement('div'); i.id = '__shot_info';
        i.style.cssText = 'position:fixed;z-index:2147483600;left:8px;top:300px;color:#0f0;font:600 18px monospace;background:#000c;padding:8px;';
        i.textContent = 'canvas ' + JSON.stringify([r.left, r.top, r.width, r.height]) + ' ds ' + JSON.stringify([app.canvas.ds.scale, app.canvas.ds.offset]) + ' win ' + innerWidth + 'x' + innerHeight;
        document.body.appendChild(i);
        return true;
      })()`);
      const full = await this.send('Page.captureScreenshot', { format: 'png' });
      writeFileSync(join(OUT, `${debugId}.full.png`), Buffer.from(full.data, 'base64'));
      await this.evaluate(`(() => { document.getElementById('__shot_clip')?.remove(); document.getElementById('__shot_info')?.remove(); return true; })()`);
    }
    const r = await this.send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false, ...(clip ? { clip: { ...clip, scale: 1 } } : {}) });
    return Buffer.from(r.data, 'base64');
  }
  /** 调试：把页面 console.log 里带 __shot 前缀的行转到本进程 stdout */
  pipeConsole() {
    this.ws.addEventListener('message', (ev) => {
      const m = JSON.parse(ev.data);
      if (m.method !== 'Runtime.consoleAPICalled') return;
      const text = (m.params.args || []).map((a) => a.value ?? a.description ?? '').join(' ');
      if (String(text).startsWith('__shot')) console.log('  [page]', String(text).replace('__shot ', ''));
    });
  }
  /** 拦截 URL 匹配 urlPattern 的 JSON 响应（Fetch 域，Response 阶段），用 mutate(json) 改完再放行；改不成就原样放行。返回撤销函数。
   *  00-01 的「第一次加载缺模型」靠它拿掉 /object_info 里四个模型文件的下拉项，不碰模型文件、不写服务端设置 */
  async interceptJson(urlPattern, mutate) {
    const onRequest = (method, params) => {
      if (method !== 'Fetch.requestPaused' || !params.responseStatusCode) return;
      const { requestId } = params;
      (async () => {
        try {
          const { body, base64Encoded } = await this.send('Fetch.getResponseBody', { requestId });
          const json = JSON.parse(base64Encoded ? Buffer.from(body, 'base64').toString('utf8') : body);
          mutate(json);
          await this.send('Fetch.fulfillRequest', { requestId, responseCode: params.responseStatusCode, responseHeaders: [{ name: 'Content-Type', value: 'application/json' }], body: Buffer.from(JSON.stringify(json)).toString('base64') });
        } catch (e) {
          console.log(`  （拦截 ${urlPattern} 失败，原样放行：${e.message}）`);
          await this.send('Fetch.continueRequest', { requestId }).catch(() => { /* 已经放行过了 */ });
        }
      })();
    };
    this.listeners.add(onRequest);
    await this.send('Fetch.enable', { patterns: [{ urlPattern, requestStage: 'Response' }] });
    return async () => { this.listeners.delete(onRequest); await this.send('Fetch.disable').catch(() => { /* 页面已经不在了 */ }); };
  }
  // ---- CDP 原生输入：走浏览器的输入管线，页面收到的是 isTrusted 的事件，和点鼠标 / 敲键盘一样 ----
  mouse(type, x, y, extra = {}) {
    return this.send('Input.dispatchMouseEvent', { type, x: Math.round(x), y: Math.round(y), button: 'none', pointerType: 'mouse', ...extra });
  }
  /** 点击：clickCount=2 且 button='left' 时浏览器会补 dblclick */
  async click(x, y, { button = 'left', clickCount = 1, modifiers = 0, delay = 40 } = {}) {
    await this.mouse('mouseMoved', x, y, { button: 'none', modifiers });
    await this.mouse('mousePressed', x, y, { button, clickCount, modifiers });
    await sleep(delay);
    await this.mouse('mouseReleased', x, y, { button, clickCount, modifiers });
  }
  async doubleClick(x, y, gap = 60) {
    await this.click(x, y, { clickCount: 1 });
    await sleep(gap);
    await this.click(x, y, { clickCount: 2 });
  }
  /** 从 (from.x, from.y) 按住左键拖到 (to.x, to.y) 松手。按下后要等 ≥ 100 ms 再动：立刻移动只算一次点击。
   *  hook：拖到终点、停住之后（松手之前）调一次，用来截「拖动中」的画面、读拖动中的 DOM；release 为假时不松手（调用方自己发 mouseReleased） */
  async drag(from, to, { steps = 14, settle = 140, hold = 120, hook = null, release = true } = {}) {
    await this.mouse('mouseMoved', from.x, from.y);
    await this.mouse('mousePressed', from.x, from.y, { button: 'left', clickCount: 1 });
    await sleep(settle);
    for (let i = 1; i <= steps; i++) {
      await this.mouse('mouseMoved', from.x + ((to.x - from.x) * i) / steps, from.y + ((to.y - from.y) * i) / steps, { button: 'left', buttons: 1 });
      await sleep(25);
    }
    await sleep(hold);
    if (hook) await hook();
    if (release) await this.mouse('mouseReleased', to.x, to.y, { button: 'left', clickCount: 1 });
  }
  /** 右键。按下要带 buttons 位（2）：不带的话页面收不到 contextmenu，标签页的右键菜单弹不出来（2026-11-30 实测） */
  async rightClick(x, y) {
    await this.mouse('mouseMoved', x, y);
    await this.mouse('mousePressed', x, y, { button: 'right', buttons: 2, clickCount: 1 });
    await sleep(40);
    await this.mouse('mouseReleased', x, y, { button: 'right', buttons: 0, clickCount: 1 });
  }
  /** key：'Escape' / 'Enter' / 's'；ctrl / shift / alt 为真时同时带 modifiers 位和按下的事件 */
  async key(key, { ctrl = false, shift = false, alt = false } = {}) {
    const KEYS = { Escape: { code: 'Escape', vk: 27 }, Enter: { code: 'Enter', vk: 13, text: '\r' }, Tab: { code: 'Tab', vk: 9 }, Backspace: { code: 'Backspace', vk: 8 }, Delete: { code: 'Delete', vk: 46 }, ArrowUp: { code: 'ArrowUp', vk: 38 }, ArrowDown: { code: 'ArrowDown', vk: 40 } };
    const k = KEYS[key] || { code: /^[a-z]$/i.test(key) ? `Key${key.toUpperCase()}` : key, vk: key.toUpperCase().charCodeAt(0), text: key };
    const modifiers = (alt ? 1 : 0) | (ctrl ? 2 : 0) | (shift ? 8 : 0);
    const base = { key, code: k.code, windowsVirtualKeyCode: k.vk, nativeVirtualKeyCode: k.vk, modifiers };
    if (ctrl) await this.send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Control', code: 'ControlLeft', windowsVirtualKeyCode: 17, modifiers });
    if (shift) await this.send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Shift', code: 'ShiftLeft', windowsVirtualKeyCode: 16, modifiers });
    await this.send('Input.dispatchKeyEvent', { type: 'keyDown', ...base, ...(k.text && !ctrl ? { text: k.text, unmodifiedText: k.text } : {}) });
    await this.send('Input.dispatchKeyEvent', { type: 'keyUp', ...base });
    if (shift) await this.send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Shift', code: 'ShiftLeft', windowsVirtualKeyCode: 16 });
    if (ctrl) await this.send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Control', code: 'ControlLeft', windowsVirtualKeyCode: 17 });
  }
  /** 往当前焦点的输入框里插字（等价于输入法上屏；Vue 的 v-model 也能收到 input 事件）。全选后插字就是替换 */
  insertText(text) { return this.send('Input.insertText', { text }); }
  /** 把鼠标挪开，免得悬停提示入镜（新标签页会弹在鼠标下面） */
  async parkMouse(x, y) { await this.mouse('mouseMoved', x, y); await sleep(350); }
  /** 把浏览器所在机器上的文件拖放到页面的 (x, y)：Input.dispatchDragEvent，页面收到的是 isTrusted 的 drop，和从资源管理器拖放同一条路径（files 给 Windows 路径） */
  async dropFiles(files, x, y) {
    const data = { items: [], files, dragOperationsMask: 1 };
    await this.mouse('mouseMoved', x - 60, y);
    await this.send('Input.dispatchDragEvent', { type: 'dragEnter', x: x - 60, y, data });
    await this.send('Input.dispatchDragEvent', { type: 'dragOver', x, y, data });
    await sleep(300);
    await this.send('Input.dispatchDragEvent', { type: 'drop', x, y, data });
    await sleep(600);
  }
  close() { this.ws.close(); }
}

async function connectPage(port, url = 'about:blank') {
  const t = await (await fetch(`http://127.0.0.1:${port}/json/new?${url}`, { method: 'PUT' })).json();
  const page = new Page(t.webSocketDebuggerUrl);
  await page.connect();
  await page.send('Page.enable');
  await page.send('Runtime.enable');
  return page;
}

async function closeBrowser(port) {
  try {
    const v = await (await fetch(`http://127.0.0.1:${port}/json/version`)).json();
    const ws = new WebSocket(v.webSocketDebuggerUrl);
    await new Promise((res) => { ws.addEventListener('open', res, { once: true }); ws.addEventListener('error', res, { once: true }); });
    ws.send(JSON.stringify({ id: 1, method: 'Browser.close' }));
    await sleep(1500);
  } catch { /* 已经退了 */ }
  if (PROFILE_WSL) rmSync(PROFILE_WSL, { recursive: true, force: true });
}

// ---------- 页面里的辅助函数（整块注入为 window.__shot；只引用 app / LiteGraph / document） ----------
const P = {
  waitApp() {
    return new Promise((res, rej) => {
      const t0 = Date.now();
      const tick = () => {
        if (typeof app !== 'undefined' && app.graph && app.vueAppReady && document.querySelector('canvas')) return res(true);
        if (Date.now() - t0 > 30000) return rej(new Error('ComfyUI 前端 30 秒没就绪'));
        setTimeout(tick, 250);
      };
      tick();
    });
  },
  /** quick：提示条只活四五秒的那两张用，缩短三段等待（载入 800→300、改名 300→150、关旧标签页 400→200 毫秒） */
  async load(json, name, quick = false) {
    await app.loadGraphData(json, true, true, null, { showMissingNodesDialog: false, showMissingModelsDialog: false });
    await P.wait(quick ? 300 : 800);
    const ws = app.extensionManager.workflow;
    // 先改名再关别的标签页：关标签页会切换活动标签页，改在前面才稳。改完读回来核对，没改上就再试
    if (name) {
      for (let i = 0; i < 3; i++) {
        const act = ws.activeWorkflow;
        try { ws.renameWorkflow(act, name); } catch { /* 改不了标签名不影响截图 */ }
        await P.wait(quick ? 150 : 300);
        if ((ws.activeWorkflow?.path || ws.activeWorkflow?.name || '').includes(name)) break;
      }
    }
    const act = ws.activeWorkflow;
    for (const w of [...ws.workflows]) {
      if (w !== act && String(w.path || w.name || '').startsWith('workflows/')) await ws.closeWorkflow(w, true);
    }
    await P.wait(quick ? 200 : 400);
    return { nodes: app.graph._nodes.length, name: act?.path || act?.name };
  },
  wait: (ms) => new Promise((r) => setTimeout(r, ms)),
  /** 关掉挡画布的东西：任务队列浮层、小地图、提示条（keepToasts 为真时留着提示条，00-01 的「发现 N 个问题」要看它）。返回浮层是否还在。
   *  只改页面里的样式，不点界面上的开关：那些开关会把设置写到服务端（comfy.settings.json），连带改掉 Desktop 里的界面。 */
  async cleanUi(keepToasts) {
    const label = (b) => (b.getAttribute('aria-label') || '') + ' ' + b.title;
    const buttons = () => [...document.querySelectorAll('button')];
    const clear = buttons().find((b) => /清除已执行|clear executed|清理队列|clear queue/i.test(label(b)));
    let queueOpen = !!clear;
    if (clear) {
      // 从“清除已执行”往上找到浮层的根：覆盖层本身 pointer-events:none，浮层是里面唯一可点的岛，
      // 所以走到父级变成 none 为止。保险：绝不藏含画布的元素（之前按定位方式找，一路走到了画布容器）
      let el = clear;
      while (el.parentElement && el.parentElement !== document.body) {
        const parent = el.parentElement;
        if (getComputedStyle(parent).pointerEvents === 'none' || parent.contains(app.canvas.canvas)) break;
        el = parent;
      }
      P.hide(el);
      if (window.__shotDebug >= 2) console.log('__shot queue panel chain ' + JSON.stringify((() => { const out = []; let e = clear; while (e && e !== document.documentElement) { const r = e.getBoundingClientRect(); const cs = getComputedStyle(e); out.push([e.tagName, String(e.className).slice(0, 50), cs.position, Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height)]); e = e.parentElement; } return out; })()));
      queueOpen = !!buttons().find((b) => /清除已执行|clear executed|清理队列|clear queue/i.test(label(b)) && b.getBoundingClientRect().width > 0);
    }
    P.hide(document.querySelector('.litegraph-minimap'));
    if (!keepToasts) document.querySelectorAll('.p-toast').forEach((e) => e.remove());
    await P.wait(400);
    return { queueOpen, found: !!clear };
  },
  /** 临时藏掉一个元素（记下来，resetUi 时恢复） */
  hide(el) {
    if (!el || !el.style) return false;
    if (!window.__shotHidden) window.__shotHidden = [];
    if (!window.__shotHidden.includes(el)) window.__shotHidden.push(el);
    el.style.setProperty('display', 'none', 'important');
    return true;
  },
  resetUi() {
    for (const el of window.__shotHidden || []) el.style.removeProperty('display');
    window.__shotHidden = [];
    document.getElementById('__shot_nodes2_off')?.remove();
    P.clearAnnotate();
    document.getElementById('__shot_clip')?.remove();
    document.getElementById('__shot_info')?.remove();
    return true;
  },
  /** 右侧属性面板：show=false 时在页面里藏掉（不写设置）。返回操作后是否可见 */
  rightPanel(show) {
    // 多选节点时面板的标签叫“节点 / 设置”而不是“参数”，所以用面板头部那个固定的“开关属性面板”按钮做锚点
    const label = (b) => (b.getAttribute('aria-label') || '') + ' ' + b.title;
    const anchor = [...document.querySelectorAll('button')].find((b) => /开关属性面板|toggle properties/i.test(label(b)))
      || [...document.querySelectorAll('[role=tab]')].find((e) => /^(参数|节点|Properties)$/.test(e.innerText.trim()));
    if (!anchor) return false;
    let panel = anchor;
    while (panel && panel.getBoundingClientRect().height < 500) panel = panel.parentElement;
    if (!panel) return false;
    // 外面可能还套着同尺寸的容器（带底色），只藏里层会留一条深色带：一直走到尺寸变了为止
    for (let guard = 0; guard < 4 && panel.parentElement; guard++) {
      const a = panel.getBoundingClientRect(), b = panel.parentElement.getBoundingClientRect();
      if (Math.abs(a.width - b.width) > 2 || Math.abs(a.height - b.height) > 2 || b.width > 700) break;
      panel = panel.parentElement;
    }
    if (show) { (window.__shotHidden || []).filter((e) => e === panel).forEach((e) => e.style.removeProperty('display')); return true; }
    P.hide(panel);
    return false;
    // （调试信息在 Node 侧打印：藏完之后最右边还露着什么）
  },
  deselect() { app.canvas.deselectAllNodes(); app.canvas.selected_group = null; app.canvas.setDirty(true, true); },
  byType(t) { return P.activeGraph()._nodes.filter((n) => n.type === t); },
  node(id) { return P.activeGraph()._nodes.find((n) => n.id == id); },
  /** 节点上某个控件的值；子图节点里面那个节点的控件要传 innerId（子图里 promoted 的种子控件没有「自动更新该值」模式，它在内层 K采样器 上） */
  widget(id, name, innerId) {
    // 节点 id 在这版前端里有的是字符串（官方模板的 90、91），用 == 比
    const host = innerId != null ? P.node(id)?.subgraph?._nodes.find((x) => x.id == innerId) : P.node(id);
    return host?.widgets.find((x) => x.name === name)?.value;
  },
  /** 当前画布显示的图：进了子图就是子图本身 */
  activeGraph() { const ws = app.extensionManager.workflow; return ws.isSubgraphActive ? ws.activeSubgraph : app.graph; },
  /** 图坐标包围盒（不含标题栏那 30）；negative id 是子图的输入 / 输出虚拟节点，不算 */
  bbox(includeGroups, includeVirtual) {
    const g = P.activeGraph();
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    for (const n of g._nodes) {
      if (n.id < 0 && !includeVirtual) continue;
      x0 = Math.min(x0, n.pos[0]); y0 = Math.min(y0, n.pos[1]); x1 = Math.max(x1, n.pos[0] + n.size[0]); y1 = Math.max(y1, n.pos[1] + n.size[1]);
    }
    if (includeGroups) for (const gr of g.groups || []) { const p = gr._pos || gr.pos; x0 = Math.min(x0, p[0]); y0 = Math.min(y0, p[1]); x1 = Math.max(x1, p[0] + gr.size[0]); y1 = Math.max(y1, p[1] + gr.size[1]); }
    // 子图的输入 / 输出插槽节点不在 _nodes 里，挂在子图对象的 inputNode / outputNode 上
    if (includeVirtual) for (const n of [g.inputNode, g.outputNode]) {
      if (!n) continue;
      const p = n._pos || n.pos;
      const sz = n.size || [75, 100];
      x0 = Math.min(x0, p[0]); y0 = Math.min(y0, p[1]); x1 = Math.max(x1, p[0] + sz[0]); y1 = Math.max(y1, p[1] + sz[1]);
    }
    return { x0, y0, x1, y1 };
  },
  /** 把当前图的节点放进视口里的 area（CSS 像素），四周留 pad；返回节点包围盒（含标题栏）在视口里的矩形。
   *  这版的方位换算是 像素 = (图坐标 + ds.offset) × ds.scale（app.canvas.convertOffsetToCanvas 同义），标题栏画在 pos 上方 30。 */
  fit(area, pad, maxScale, includeGroups, includeVirtual) {
    const T = LiteGraph.NODE_TITLE_HEIGHT || 30;
    const b = P.bbox(includeGroups, includeVirtual);
    b.y0 -= T;
    const s = Math.min((area.w - pad * 2) / (b.x1 - b.x0), (area.h - pad * 2) / (b.y1 - b.y0), maxScale);
    const r = app.canvas.canvas.getBoundingClientRect();
    const px = area.x + pad + (area.w - pad * 2 - (b.x1 - b.x0) * s) / 2;
    const py = area.y + pad + (area.h - pad * 2 - (b.y1 - b.y0) * s) / 2;
    app.canvas.ds.scale = s;
    app.canvas.ds.offset = [(px - r.left) / s - b.x0, (py - r.top) / s - b.y0];
    app.canvas.setDirty(true, true);
    return P.rectOf(b);
  },
  /** 图坐标矩形 → 视口矩形 */
  rectOf(b) {
    const r = app.canvas.canvas.getBoundingClientRect();
    const { scale: s, offset: o } = app.canvas.ds;
    return { x: r.left + (b.x0 + o[0]) * s, y: r.top + (b.y0 + o[1]) * s, w: (b.x1 - b.x0) * s, h: (b.y1 - b.y0) * s, scale: s };
  },
  /** 图坐标点 → 视口点 */
  toScreen(gx, gy) {
    const r = app.canvas.canvas.getBoundingClientRect();
    const { scale: s, offset: o } = app.canvas.ds;
    return { x: r.left + (gx + o[0]) * s, y: r.top + (gy + o[1]) * s };
  },
  nodesRect(types, margin = 14) {
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    for (const n of P.activeGraph()._nodes) if (types.includes(n.type)) {
      x0 = Math.min(x0, n.pos[0] - margin); y0 = Math.min(y0, n.pos[1] - margin);
      x1 = Math.max(x1, n.pos[0] + n.size[0] + margin); y1 = Math.max(y1, n.pos[1] + n.size[1] + margin);
    }
    return { x0, y0, x1, y1 };
  },
  /** 每种连线类型的第一条，给出它中点在视口里的位置 */
  linkMidpoints() {
    const out = {};
    const g = P.activeGraph();
    for (const l of g.links.values()) {
      if (out[l.type]) continue;
      const a = g._nodes.find((n) => n.id === l.origin_id), b = g._nodes.find((n) => n.id === l.target_id);
      if (!a || !b) continue;
      const p1 = a.getConnectionPos(true, l.origin_slot), p2 = b.getConnectionPos(false, l.target_slot);
      out[l.type] = P.toScreen((p1[0] + p2[0]) / 2, (p1[1] + p2[1]) / 2);
    }
    return out;
  },
  /** 节点左上角（含标题栏）在视口里的位置 */
  corners(types) {
    const T = LiteGraph.NODE_TITLE_HEIGHT || 30;
    return P.activeGraph()._nodes.filter((n) => types.includes(n.type)).map((n) => ({ type: n.type, id: n.id, ...P.toScreen(n.pos[0], n.pos[1] - T), w: n.size[0] * app.canvas.ds.scale }));
  },
  typeColor(type) {
    const c = app.canvas.link_type_colors || {};
    return c[type] || { MODEL: '#b39ddd', CLIP: '#ffd500', VAE: '#ff6d6d', CONDITIONING: '#ffa931', LATENT: '#ff9cf9', IMAGE: '#64b5f6' }[type] || '#cccccc';
  },
  /** 叠标注：kind = label（文字块，可带副标题和色点）/ box（半透明框）/ pin（带数字的圆点） */
  annotate(items) {
    P.clearAnnotate();
    const root = document.createElement('div');
    root.id = '__shot_annot';
    root.style.cssText = 'position:fixed;inset:0;z-index:2147483000;pointer-events:none;font-family:"Microsoft YaHei","PingFang SC",system-ui,sans-serif;';
    for (const it of items) {
      const el = document.createElement('div');
      const pos = `${it.x != null ? `left:${it.x}px;` : ''}${it.right != null ? `right:${it.right}px;` : ''}top:${it.y ?? 0}px;${it.center ? 'transform:translate(-50%,0);' : ''}`;
      if (it.kind === 'box') {
        el.style.cssText = `position:fixed;${pos}width:${it.w}px;height:${it.h}px;border:3px solid ${it.color};background:${it.color}24;border-radius:14px;box-sizing:border-box;`;
      } else if (it.kind === 'pin') {
        el.style.cssText = `position:fixed;${pos}width:36px;height:36px;border-radius:50%;background:${it.color};color:#141414;font-size:22px;font-weight:800;line-height:36px;text-align:center;border:3px solid #fff;box-shadow:0 3px 10px rgba(0,0,0,.6);box-sizing:border-box;`;
        el.textContent = it.text;
      } else {
        el.style.cssText = `position:fixed;${pos}max-width:${it.maxW || 460}px;font-size:${it.size || 19}px;font-weight:700;line-height:1.35;color:#fff;background:rgba(24,24,28,.96);border:2px solid ${it.color};border-radius:10px;padding:6px 13px;white-space:pre;box-shadow:0 4px 14px rgba(0,0,0,.55);box-sizing:border-box;`;
        const main = document.createElement('div');
        if (it.dot) {
          const d = document.createElement('i');
          d.style.cssText = `display:inline-block;width:14px;height:14px;border-radius:50%;background:${it.dot};border:2px solid #fff;box-sizing:border-box;vertical-align:-1px;margin-right:9px;`;
          main.appendChild(d);
        }
        main.appendChild(document.createTextNode(it.text));
        el.appendChild(main);
        if (it.sub) { const s = document.createElement('div'); s.style.cssText = 'font-size:14px;font-weight:400;line-height:1.4;margin-top:3px;color:#d6d6dd;'; s.textContent = it.sub; el.appendChild(s); }
      }
      root.appendChild(el);
    }
    document.body.appendChild(root);
  },
  clearAnnotate() { document.getElementById('__shot_annot')?.remove(); },
  nextFrame() { return new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))); },

  // ---- 工作流摆位 ----
  /** 官方模板 → 把子图解开成普通节点，删便签，保存节点挪到最右、分辨率选择器挪到左下。得到课里的 L1（19 节点）。 */
  async unpackTemplate(json) {
    await app.loadGraphData(json, true, true, null, { showMissingNodesDialog: false, showMissingModelsDialog: false });
    await P.wait(1200);
    const sg = app.graph._nodes.find((n) => n.isSubgraphNode && n.isSubgraphNode());
    if (!sg) throw new Error('模板里没有子图节点');
    app.graph.unpackSubgraph(sg);
    await P.wait(900);
    const note = app.graph._nodes.find((n) => n.type === 'MarkdownNote');
    if (note) app.graph.remove(note);
    const save = app.graph._nodes.find((n) => n.type === 'SaveImage');
    if (save) { save.pos[0] = 1450; save.pos[1] = 100; save.size[1] = 430; }
    const res = app.graph._nodes.find((n) => n.type === 'ResolutionSelector');
    if (res) { res.pos[0] = -890; res.pos[1] = 965; }
    app.canvas.setDirty(true, true);
    await P.wait(400);
    return app.graph._nodes.length;
  },
  /** 双击进入子图看到的就是这个视图 */
  async enterSubgraph(tidy) {
    const n = app.graph._nodes.find((n) => n.isSubgraphNode && n.isSubgraphNode());
    app.canvas.openSubgraph(n.subgraph);
    await P.wait(1000);
    if (tidy) {
      // 输入 / 输出插槽节点默认离节点很远，截图时挑到节点两侧；只改画面里的位置
      const g = P.activeGraph();
      const real = P.bbox(false, false);
      if (g.inputNode) { g.inputNode.pos[0] = real.x0 - 330; g.inputNode.pos[1] = real.y0 + 60; }
      if (g.outputNode) { g.outputNode.pos[0] = real.x1 + 220; g.outputNode.pos[1] = real.y0 + 60; }
      app.canvas.setDirty(true, true);
      await P.wait(300);
    }
    return app.extensionManager.workflow.activeSubgraph?.name;
  },
  /** 三个切换节点各接到哪：{ id, target, slot, from[] } */
  switches() {
    return P.byType('ComfySwitchNode').map((n) => {
      const g = P.activeGraph();
      const out = (n.outputs[0].links || []).map((id) => g.links.get(id)).find(Boolean);
      const t = out ? g._nodes.find((x) => x.id === out.target_id) : null;
      const ins = n.inputs.map((i) => i.link).filter((v) => v != null).map((id) => g._nodes.find((x) => x.id === g.links.get(id).origin_id)?.type);
      return { id: n.id, target: t?.type, slot: out && t ? t.inputs[out.target_slot]?.name : null, from: [...new Set(ins)] };
    });
  },
  setPos(types, x, y) {
    for (const n of app.graph._nodes) if (types.includes(n.type)) { n.pos[0] = x; n.pos[1] = y; }
    app.canvas.setDirty(true, true);
  },
  setSize(type, w, h) {
    for (const n of app.graph._nodes) if (n.type === type) n.setSize([w, h]);
    app.canvas.setDirty(true, true);
  },

  // ---- 子图 / 发布 ----
  /** 官方模板里那个子图改名为 name（内层就是 L1 的 17 个节点，对外暴露的控件也和课里要求的一致），删掉模板自带的便签。
   *  不用 convertToSubgraph 现场收：它默认只提升 text / seed，再往里提升控件要用的内部接口各版本不一，截个图不值得冒这个险。 */
  async useSubgraph(name) {
    const sgNode = app.graph._nodes.find((n) => n.isSubgraphNode && n.isSubgraphNode());
    if (!sgNode) throw new Error('画布上没有子图节点');
    sgNode.title = name;
    if (sgNode.subgraph) sgNode.subgraph.name = name;
    const note = app.graph._nodes.find((n) => n.type === 'MarkdownNote');
    if (note) app.graph.remove(note);
    app.canvas.setDirty(true, true);
    await P.wait(400);
    return { inputs: sgNode.inputs.map((i) => i.name), widgets: sgNode.widgets.map((w) => w.name), pos: [...sgNode.pos], size: [...sgNode.size] };
  },
  addNote(text, x, y, w, h) {
    const note = LiteGraph.createNode('MarkdownNote');
    note.title = 'Markdown 便签';
    app.graph.add(note);
    note.widgets[0].value = text;
    note.pos[0] = x; note.pos[1] = y;
    note.setSize([w, h]);
    app.canvas.setDirty(true, true);
    return note.id;
  },
  /** 工具箱的“发布子图”→ 对话框 → 确认 */
  async publish(name) {
    const n = app.graph._nodes.find((n) => n.isSubgraphNode && n.isSubgraphNode());
    app.canvas.selectNodes([n]);
    await P.wait(800);
    const b = [...document.querySelectorAll('button')].find((b) => (b.getAttribute('aria-label') || b.title) === '发布子图');
    if (!b) throw new Error('工具箱上没有“发布子图”按钮（前端 < 1.27.7？）');
    b.click();
    await P.wait(900);
    const input = [...document.querySelectorAll('[role=dialog] input, .p-dialog input, .comfy-modal input')].find((i) => i.type === 'text');
    if (!input) throw new Error('没弹出“保存子工作流到节点库”对话框');
    input.value = name;
    input.dispatchEvent(new Event('input', { bubbles: true }));
    await P.wait(300);
    const ok = [...document.querySelectorAll('[role=dialog] button, .p-dialog button, .comfy-modal button')].find((b) => b.innerText.trim() === '确认');
    ok.click();
    await P.wait(1500);
    // 同名蓝图已存在时会再问一次是否覆盖：把剩下的确认类按钮点掉；还关不掉的就报错，免得截到一层遮罩
    for (let i = 0; i < 3; i++) {
      const dialogs = [...document.querySelectorAll('[role=dialog], .p-dialog, .comfy-modal')].filter((d) => d.getBoundingClientRect().width > 0);
      if (!dialogs.length) break;
      const btn = dialogs.flatMap((d) => [...d.querySelectorAll('button')]).find((b) => /^(确认|确定|覆盖|是|OK|Yes|Overwrite|Replace|覆盖保存)$/i.test(b.innerText.trim()));
      if (!btn) throw new Error(`发布后有个对话框没处理：${dialogs.map((d) => d.innerText.trim().slice(0, 120)).join(' / ')}`);
      btn.click();
      await P.wait(1000);
    }
    P.deselect();
    return true;
  },
  /** 打开左侧节点库面板，展开标题匹配的文件夹；返回面板矩形和面板文字。
   *  “我的蓝图”这类文件夹行是“文字 + 折叠箭头”，按文本节点找最稳 */
  async openLibrary(expand, mustContain) {
    const b = [...document.querySelectorAll('button')].find((b) => (b.getAttribute('aria-label') || '') === '节点库（n）');
    const tw = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    let open = false;
    for (let n = tw.nextNode(); n; n = tw.nextNode()) if (n.nodeValue.trim() === '子图蓝图') { open = true; break; }
    if (!open) b?.click();
    await P.wait(1500);
    const owner = (text, scope = document.body) => {
      const tw = document.createTreeWalker(scope, NodeFilter.SHOW_TEXT);
      for (let n = tw.nextNode(); n; n = tw.nextNode()) if (n.nodeValue.trim() === text) return n.parentElement;
      return null;
    };
    let panel = owner('子图蓝图');
    // 面板很高（占满一侧），“子图蓝图”那一小节只有几十像素高，所以要求高度也够
    while (panel && (panel.getBoundingClientRect().width < 300 || panel.getBoundingClientRect().height < 400)) panel = panel.parentElement;
    if (!panel) throw new Error('节点库面板里没找到“子图蓝图”这一节');
    const names = [].concat(expand || []);
    // 要找的名字只认面板里面的（画布上的子图节点也叫 Anima T2T，不能算）
    const hit = () => !!owner(mustContain || '', panel)?.getBoundingClientRect().width;
    for (const [i, name] of [].concat(expand || []).entries()) {
      // 点一次是展开、再点是折叠：下一层已经看得见就别点
      const deeperVisible = names.slice(i + 1).concat(mustContain || []).some((n) => owner(n, panel)?.getBoundingClientRect().width);
      if (deeperVisible) continue;
      let row = owner(name, panel);
      while (row && row.getBoundingClientRect().width < 60) row = row.parentElement;
      row?.click();
      await P.wait(800);
    }
    const r = panel.getBoundingClientRect();
    // 内容比面板短时，按最后一行文字裁
    let bottom = r.top;
    for (const el of panel.querySelectorAll('*')) { const b = el.getBoundingClientRect(); if (b.width > 0 && b.height > 0 && b.height < 60 && el.children.length === 0) bottom = Math.max(bottom, b.bottom); }
    return { x: r.left, y: r.top, w: r.width, h: Math.min(r.height, bottom - r.top + 28), text: panel.innerText.slice(0, 900), hit: hit() };
  },

  // ---- 出图 ----
  setWidgets(title, values) {
    const n = app.graph._nodes.find((n) => n.title === title);
    if (!n) throw new Error(`没有标题为 ${title} 的节点`);
    for (const [k, v] of Object.entries(values)) { const w = n.widgets.find((w) => w.name === k); if (!w) throw new Error(`${title} 上没有控件 ${k}`); w.value = v; }
    return true;
  },
  async queue() {
    // 和点“运行”提交的内容一样：graphToPrompt() 已经把保存前缀里的 %变量% 解析成了实际值。
    // 不走 app.queuePrompt / api.queuePrompt：前者有一串静默返回的前置条件，后者把服务端的报错揉成一句笼统的话。
    const { output, workflow } = await app.graphToPrompt();
    const body = { client_id: app.api.clientId ?? '', prompt: output, extra_data: { extra_pnginfo: { workflow } } };
    const res = await app.api.fetchApi('/prompt', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    const text = await res.text();
    if (!res.ok) throw new Error(`POST /prompt → HTTP ${res.status}：${text.slice(0, 400)}`);
    const r = JSON.parse(text);
    if (!r.prompt_id) throw new Error(`POST /prompt 没返回 prompt_id：${text.slice(0, 300)}`);
    return { prompt_id: r.prompt_id };
  },

  // ---- 读界面元素的位置（Nodes 2.0 的节点是 DOM：[data-node-id]、[data-widget-name]、data-testid）----
  /** DOMRect 经 JSON 序列化会变成空对象，一律拷成普通对象 */
  rect(el) { if (!el) return null; const b = el.getBoundingClientRect(); return { x: b.left, y: b.top, w: b.width, h: b.height, right: b.right, bottom: b.bottom }; },
  /** 选择器或元素 → 矩形（没命中返回 null） */
  domRect(sel) { return P.rect(typeof sel === 'string' ? document.querySelector(sel) : sel); },
  /** 选择器或元素 → 中心点 */
  center(sel) { const r = P.domRect(sel); return r ? { ...r, x: r.x + r.w / 2, y: r.y + r.h / 2 } : null; },
  nodeEl(id) { return document.querySelector(`[data-node-id="${id}"]`); },
  nodeRect(id) { return P.rect(P.nodeEl(id)); },
  titleRect(id) { return P.rect(P.nodeEl(id)?.querySelector('[data-testid="node-title"]')); },
  /** 节点上某个控件的矩形 */
  widgetRect(id, name) { return P.rect(P.nodeEl(id)?.querySelector(`[data-widget-name="${name}"]`)); },
  /** 端口圆点：key 形如 "10-out-0"（节点 id、输出口 / 输入口、第几个） */
  slotRect(id, key) { return P.rect(P.nodeEl(id)?.querySelector(`[data-testid="slot-dot"][data-slot-key="${key}"]`) || document.querySelector(`[data-testid="slot-dot"][data-slot-key="${key}"]`)); },
  /** 端口圆点在画布上的实际颜色（这版前端 app.canvas.link_type_colors 是空的，类型色在圆点自己的 background-color 上） */
  slotColor(key) { const el = document.querySelector(`[data-testid="slot-dot"][data-slot-key="${key}"]`); return el ? getComputedStyle(el).backgroundColor : null; },
  /** 按文字或 aria-label 找按钮 / 菜单项（正则） */
  byText(re, scope = document, sel = 'button, [role=menuitem], [role=option], label, a, span') {
    return [...scope.querySelectorAll(sel)].find((e) => re.test((e.innerText || '').trim()) || re.test(e.getAttribute('aria-label') || '')) || null;
  },
  /** 当前页面上可见的弹层：对话框 / 菜单 / 下拉，每条带 via（哪个选择器命中）、矩形、文字摘要 */
  overlays() {
    const vis = (el) => { const b = el.getBoundingClientRect(); return b.width > 0 && b.height > 0; };
    const sel = ['[role=dialog]', '.p-dialog', '.p-dialog-mask', '.comfy-modal', '.litecontextmenu', '.p-contextmenu', '[role=menu]', '[data-reka-popper-content-wrapper]', '[data-radix-popper-content-wrapper]', '[role=listbox]'];
    const out = [];
    for (const s of sel) for (const el of document.querySelectorAll(s)) {
      if (!vis(el) || out.find((o) => o.el === el)) continue;
      out.push({ el, via: s, tag: el.tagName, testid: el.getAttribute('data-testid') || '', text: (el.innerText || '').trim().replace(/\s+/g, ' ').slice(0, 160), rect: P.rect(el) });
    }
    for (const o of out) delete o.el;
    return out;
  },
  /** 等一个文字 / via / testid 匹配正则（传源码串）的弹层出现；超时返回 null。出现后再等两帧，让动画走完 */
  async waitOverlay(source, timeoutMs = 4000, flags = '') {
    const re = new RegExp(source, flags);
    const t0 = Date.now();
    let hit = null;
    while (Date.now() - t0 < timeoutMs) {
      hit = P.overlays().find((o) => re.test(`${o.via} ${o.testid} ${o.text}`)) || null;
      if (hit) break;
      await P.wait(100);
    }
    if (hit) { await P.nextFrame(); await P.wait(200); }
    return hit;
  },
  /** 新版搜索框（NodeSearchBoxImpl V2）是一个 [role=dialog] */
  searchBox() {
    const ds = [...document.querySelectorAll('[role=dialog]')].filter((d) => d.getBoundingClientRect().height > 100);
    const d = ds.find((d) => /搜索|search/i.test(d.innerText)) || null;
    if (!d) return null;
    const inp = d.querySelector('input');
    const rows = [...d.querySelectorAll('[data-testid=result-item]')].filter((e) => e.getBoundingClientRect().height > 0).map((e) => ({ text: e.innerText.trim().replace(/\s+/g, ' ').slice(0, 60), rect: P.rect(e) }));
    return { rect: P.rect(d), text: d.innerText.trim().replace(/\s+/g, ' ').slice(0, 200), inputValue: inp?.value ?? null, placeholder: inp?.placeholder ?? null, input: P.rect(inp), inputFocused: !!inp && document.activeElement === inp, rows };
  },
  /** 视口摆位：让图坐标 anchorGraph 落在视口点 anchorScreen 上（scale 固定）。像素 = (图坐标 + ds.offset) × ds.scale */
  place(scale, anchorGraph, anchorScreen) {
    const r = app.canvas.canvas.getBoundingClientRect();
    app.canvas.ds.scale = scale;
    app.canvas.ds.offset = [(anchorScreen[0] - r.left) / scale - anchorGraph[0], (anchorScreen[1] - r.top) / scale - anchorGraph[1]];
    app.canvas.setDirty(true, true);
    return true;
  },
  /** 页面刚打开时自带的那个 Unsaved Workflow 标签页是开着的；返回顶栏标签页的名字列表 */
  /** 顶栏上看得见的标签页（前端还会在后台预载用户上次打开的工作流，它不算） */
  tabs() { return [...document.querySelectorAll('[data-testid="workflow-tab"]')].map((e) => (e.innerText || '').trim()); },
  /** 顶栏上名字以 name 开头的标签页（01-02：L0、L1、模板的 image_anima_base_v1） */
  tabRect(name) { return P.rect([...document.querySelectorAll('[data-testid="workflow-tab"]')].find((b) => (b.innerText || '').trim().startsWith(name))); },
  /** 侧栏「工作流」面板列表里的那一行（aria-label 是文件名，不带 .json） */
  workflowRow(name) { return P.rect(document.querySelector(`[data-testid=workflows-sidebar] li[role=treeitem][aria-label="${name}"]`)); },
  /** 收拾成「页面刚打开」的样子：只剩一张空白的 Unsaved Workflow。前端在 vueAppReady 之后才把上次开着的工作流恢复成标签页
   *  （用户上次打开的那张会成为当前标签页，上一张图留下的临时标签页也会回来），所以先等标签页集合稳定；当前标签页上有节点就点「+」
   *  新建一张空白的，再把其余的关掉。返回剩下的标签页数和当前图里的节点数 */
  async ensureBlankTab() {
    const ws = app.extensionManager.workflow;
    const tabs = () => ws.workflows.filter((w) => !String(w.path || w.name || '').startsWith('subgraphs/'));
    // 等顶栏的标签页出现并且连续两次一致（默认那张 Unsaved Workflow 也要等它挂上）
    let last = null;
    for (let i = 0; i < 50; i++) {
      const t = JSON.stringify(P.tabs());
      if (t !== '[]' && t === last) break;
      last = t;
      await P.wait(200);
    }
    if (!P.tabs().length) throw new Error('页面打开 10 秒后顶栏还没有标签页');
    if (app.graph._nodes.length > 0) {
      const plus = [...document.querySelectorAll('button')].find((b) => /空白工作流|blank/i.test((b.getAttribute('aria-label') || '') + b.title));
      if (!plus) throw new Error('顶栏没找到「创建空白工作流」按钮');
      plus.click();
      await P.wait(900);
    }
    for (let round = 0; round < 4; round++) {
      for (const w of [...tabs()]) {
        if (w !== ws.activeWorkflow) await ws.closeWorkflow(w, { warnIfUnsaved: false });
      }
      await P.wait(500);
      if (P.tabs().length === 1) break;
    }
    await P.wait(300);
    return { tabs: P.tabs(), background: tabs().filter((w) => w !== ws.activeWorkflow).map((w) => w.path || w.name), nodes: app.graph._nodes.length };
  },
};

/** 把 P 注入页面：简写方法 toString() 自带名字，拼成 `key: function name(...) {}`；箭头函数原样 */
const fnSource = (f) => f.toString().replace(/^(async\s+)?([A-Za-z_$][\w$]*)\s*\(/, (_, a, n) => `${a || ''}function ${n}(`);
const pageSource = () => `{ ${Object.entries(P).map(([k, f]) => `${k}: ${fnSource(f)}`).join(',\n')} }`;

// ---------- Node 侧小工具 ----------
const readJson = (p) => JSON.parse(readFileSync(join(ROOT, p), 'utf8'));
async function fetchTemplate(name = 'image_anima_base_v1.json') {
  const r = await fetch(`${COMFY}/templates/${name}`);
  if (!r.ok) die(`取不到官方模板 ${name}：HTTP ${r.status}`);
  return r.json();
}
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
/** 视口矩形外扩 margin，夹在 [min, 视口] 内；min 用来避开左侧栏（x: 56）和顶栏 / Run 栏（y: 90） */
function padRect(rect, margin, vw, vh, min = { x: 0, y: 0 }) {
  const x = clamp(rect.x - margin, min.x, vw), y = clamp(rect.y - margin, min.y, vh);
  return { x, y, width: clamp(rect.x + rect.w + margin, 0, vw) - x, height: clamp(rect.y + rect.h + margin, 0, vh) - y };
}

// ---------- 近景：裁剪与标注（01-01 的步骤图） ----------
/** 几个矩形的并集 */
/** rects 结果里若是 { row, ctrl } 这种成对的，摊平 */
const flatten = (r) => Object.values(r).flatMap((v) => (v && v.row ? [v.row, v.ctrl] : [v]));
function union(...rects) {
  const rs = rects.filter(Boolean);
  if (!rs.length) return null;
  const x0 = Math.min(...rs.map((r) => r.x)), y0 = Math.min(...rs.map((r) => r.y));
  const x1 = Math.max(...rs.map((r) => r.x + r.w)), y1 = Math.max(...rs.map((r) => r.y + r.h));
  return { x: x0, y: y0, w: x1 - x0, h: y1 - y0 };
}
/** 以 rect 为中心裁一块至少 minW×minH 的近景，四周外扩 pad，夹在视口内 */
function cropAround(rect, { pad = 120, minW = 900, minH = 600 } = {}, [vw, vh]) {
  if (!rect) return { x: 0, y: 0, width: vw, height: vh };
  const w = Math.max(rect.w + pad * 2, minW), h = Math.max(rect.h + pad * 2, minH);
  const cx = rect.x + rect.w / 2, cy = rect.y + rect.h / 2;
  const x = clamp(cx - w / 2, 0, Math.max(0, vw - w)), y = clamp(cy - h / 2, 0, Math.max(0, vh - h));
  return { x: Math.round(x), y: Math.round(y), width: Math.round(Math.min(w, vw - x)), height: Math.round(Math.min(h, vh - y)) };
}
/** 编号圆点，压在 (x, y) 上 */
const pin = (x, y, text, color = C.blue) => ({ kind: 'pin', x: x - 18, y: y - 18, text, color });
/** 编号圆点贴在矩形旁边：left / right 放在那一侧的外面，不盖住控件上的字；center 压在中心 */
function pinBeside(r, text, color = C.blue, side = 'left') {
  if (!r) throw new Error(`标注 ${text}：没找到要标的元素`);
  const cy = r.y + r.h / 2;
  if (side === 'left') return pin(r.x - 32, cy, text, color);
  if (side === 'right') return pin(r.x + r.w + 32, cy, text, color);
  return pin(r.x + r.w / 2, cy, text, color);
}
/** 中文标注块：主句 + 可选副标题 */
const label = (x, y, text, color = C.blue, sub) => ({ kind: 'label', x, y, text, color, sub });

// ---------- 服务端状态：开跑前 / 跑完后比对（设置、workflows/、subgraphs/） ----------
async function snapshotServer() {
  const get = async (p) => (await fetch(`${COMFY}${p}`)).json();
  const [settings, workflows, subgraphs] = await Promise.all([get('/api/userdata/comfy.settings.json'), get('/api/userdata?dir=workflows&recurse=true&split=false'), get('/api/userdata?dir=subgraphs&recurse=true&split=false')]);
  return { settings, workflows, subgraphs };
}
/** 关掉页面上所有工作流标签页（不问未保存），导航前做：带未保存改动的标签页会让 Page.navigate 被 beforeunload 挡住，之后的求值永远不返回。
 *  点过「查看详情」、拖过 PNG、挪过视图的标签页都算已修改（视图变化也计入 changeTracker）。workflows 里混着子图定义，那些不能关 */
async function closeWorkflowTabs(page) {
  return page.evaluate(`(() => { if (typeof app === 'undefined') return 0; const ws = app.extensionManager.workflow; let n = 0; for (const w of [...ws.workflows]) if (!String(w.path || w.name || '').startsWith('subgraphs/')) { ws.closeWorkflow(w, { warnIfUnsaved: false }); n++; } return n; })()`, { retries: 1, timeoutMs: 8000 }).catch(() => null);
}
/** 页面卡住时换一个标签页：关掉旧 target（浏览器级 Target.closeTarget，带未保存改动的也关得掉），开一个新的，把 page 的连接换过去。
 *  两种卡法都用它：beforeunload 挡住导航（comfyui skill §6 第 21 条），或网络卡死让 load 事件一直不来 */
async function reattachPage(page, url, [vw, vh]) {
  const port = new URL(page.wsUrl).port;
  const list = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
  const old = list.find((t) => t.webSocketDebuggerUrl === page.wsUrl);
  const fresh = await (await fetch(`http://127.0.0.1:${port}/json/new?about:blank`, { method: 'PUT' })).json();
  try { page.ws.close(); } catch { /* 已经断了 */ }
  page.wsUrl = fresh.webSocketDebuggerUrl;
  await page.connect();
  await page.send('Page.enable');
  await page.send('Runtime.enable');
  if (old) {
    const v = await (await fetch(`http://127.0.0.1:${port}/json/version`)).json();
    const ws = new WebSocket(v.webSocketDebuggerUrl);
    await new Promise((res) => { ws.addEventListener('open', res, { once: true }); ws.addEventListener('error', res, { once: true }); });
    ws.send(JSON.stringify({ id: 1, method: 'Target.closeTarget', params: { targetId: old.id } }));
    await sleep(800);
    ws.close();
  }
  await page.viewport(vw, vh);
  const loaded = page.waitForEvent('Page.loadEventFired', 30000).catch(() => null);
  await page.navigate(url);
  if (!(await loaded)) throw new Error('换了一个标签页还是载入不了页面');
}
/** 01-01 的步骤图每张开头都来一遍：重新打开页面、注入辅助函数。先等 load 事件再求值：导航刚开始时求值会落在旧页面上，
 *  或者在执行上下文切换时没有返回（探测里那次卡死多半是这个）。load 事件 30 秒不来就换一个标签页重来 */
async function fresh(page, [vw, vh]) {
  await page.viewport(vw, vh);
  // 上一张留下的工作流标签页先关掉（不问未保存）：带未保存改动的标签页会让 Page.navigate 被 beforeunload 挡住，之后的求值永远不返回。
  //  点过「查看详情」、拖过节点的标签页都算已修改（视图变化也计入 changeTracker）；workflows 里混着子图定义，那些不能关
  await closeWorkflowTabs(page);
  const loaded = page.waitForEvent('Page.loadEventFired', 30000).catch(() => null);
  await page.navigate(`${COMFY}/`);
  if (!(await loaded)) {
    console.log('\n  （页面 30 秒没有载入，换一个标签页重来）');
    await reattachPage(page, `${COMFY}/`, [vw, vh]);
  }
  await page.evaluate(`(${fnSource(P.waitApp)})()`, { retries: 3, timeoutMs: 20000 });
  await page.send('Emulation.setFocusEmulationEnabled', { enabled: true });
  await page.evaluate(`(() => { const P = ${pageSource()}; window.__shot = P; window.__shotDebug = ${DEBUG_LEVEL}; return true; })()`);
  const st = await page.call('ensureBlankTab');
  if (st.tabs.length !== 1 || st.nodes !== 0) throw new Error('页面收拾完不是「一张空白标签页」：' + JSON.stringify(st));
  await hideOverlays(page);
}
/** 藏浮层，直到任务队列浮层真的不见了。它是延迟挂载的（开跑后一两秒才出现），开头那一次不一定扑得到，
 *  而它正好盖在画布中间偏右，不清掉的话双击、拖线松手都落在它上面 */
async function hideOverlays(page, waitMs = 3500, keepToasts = false) {
  const t0 = Date.now();
  let found = false;
  while (Date.now() - t0 < waitMs) {
    const r = await page.call('cleanUi', keepToasts);
    if (r.found) { found = true; if (!r.queueOpen) break; }
    await sleep(250);
  }
  if (!found) console.log('\n  （任务队列浮层没出现，或没找到「清除已执行」按钮）');
}
/** 弹层那几张（不载入工作流）截图前的收拾：藏浮层、收起右侧面板、取消选中 */
async function tidy(page, { panel = false } = {}) {
  await hideOverlays(page);
  await page.call('rightPanel', panel);
  await page.call('deselect');
  await page.call('nextFrame');
}
/** 摆一张静态画面：载入工作流（开新标签页、关掉旧的）、藏浮层、收起右侧面板、取消选中 */
async function stage(page, wf, name, { panel = false } = {}) {
  const loaded = await page.call('load', wf, name);
  await hideOverlays(page);
  await page.call('rightPanel', panel);
  await page.call('deselect');
  // 焦点从控件上拿开：载入带着「显示高级输入」的节点时，前端会把焦点落在「倍数」的数字框上，带出焦点圈和光标
  await page.evaluate(`(() => { const a = document.activeElement; if (a && a !== document.body && a !== document.documentElement && typeof a.blur === 'function') a.blur(); return true; })()`);
  await page.call('nextFrame');
  return loaded;
}

// ---------- 01-01 步骤图的通用取景 ----------
const VP = [1600, 1000], VP_WIDE = [2100, 1000];
/** 图坐标 (0, 10)（L0 布局最上面的节点）落在视口的这里；scale 1，节点上的字和实际大小一致 */
const ANCHOR = [[0, 10], [150, 120]];
const CANVAS_MIN = { x: 56, y: 44 }; // 整幅画布从左侧栏右缘、标签栏下缘开始截
/** 在页面里用 P 的辅助函数读一组矩形：`{ ks: P.nodeRect(31), dot: P.slotRect(10, '10-out-0') }` */
const rects = (page, expr) => page.evaluate(`(() => { const P = window.__shot; return ${expr}; })()`);
/** 近景：摆好画面，按 rectExpr 收集矩形，并集外扩 pad、不小于 minW×minH */
async function closeUp(page, wf, name, rectExpr, { pad = 100, minW = 900, minH = 600, vw = VP, panel = false, scale = 1, anchor = ANCHOR } = {}) {
  await stage(page, wf, name, { panel });
  await page.call('place', scale, ...anchor);
  await page.call('nextFrame');
  const r = await rects(page, rectExpr);
  return { r, clip: cropAround(union(...flatten(r)), { pad, minW, minH }, vw) };
}
/** 整幅画布的裁剪框：从左侧栏右缘 / 标签栏下缘起，到画布右缘；高度至少 900 */
const canvasClip = (all) => {
  const x = CANVAS_MIN.x, y = Math.max(CANVAS_MIN.y, all.y - 120);
  const y1 = Math.min(VP_WIDE[1], Math.max(all.y + all.h + 120, y + 900));
  return { x, y, width: VP_WIDE[0] - x, height: y1 - y };
};
/** 整幅画布：视口 2100×1000，9 节点布局 scale 1 放得下；从左侧栏右缘 / 标签栏下缘起截到画布右缘，高度至少 900，顶上 Run 栏完整入镜 */
async function canvasView(page, wf, name, rectExpr, scale = 1, anchor = ANCHOR) {
  await stage(page, wf, name);
  await page.call('place', scale, ...anchor);
  await page.call('nextFrame');
  const r = await rects(page, rectExpr);
  return { r, clip: canvasClip(union(...flatten(r))) };
}
const shot = (page, clip, id, annotations = []) => page.call('annotate', annotations).then(() => page.call('nextFrame')).then(() => page.capture(clip, id));
/** 截图前的收束：在空白画布上点一下（焦点离开刚才点过的按钮，否则它的悬停 / 焦点提示会回来；节点也取消选中，四角手柄消失），
 *  鼠标停在那里，等弹层（含悬停提示）都没了 */
async function settle(page, x = 700, y = 820) {
  await page.click(x, y);
  await page.call('deselect');
  await page.parkMouse(x, y);
  for (let i = 0; i < 10 && (await page.call('overlays')).length; i++) { await page.parkMouse(x + 30, y); await sleep(200); }
  await page.call('nextFrame');
  return page.call('overlays');
}
/** 标注：编号贴在控件行 / 按钮的左边或右边，不盖住字；小按钮上方 */
/** 控件行的标注：框住行里的控件，编号贴在行的左边（不盖住界面上的字） */
const rowPin = ({ row, ctrl }, text, color = C.blue) => [{ kind: 'box', x: ctrl.x - 2, y: ctrl.y - 2, w: ctrl.w + 4, h: ctrl.h + 4, color }, pinBeside(row, text, color, 'left')];
const dotPin = (r, text, color = C.blue, side = 'right') => pinBeside(r, text, color, side);
/** 上下挨得很近的几个端口圆点（宽度 / 高度、为假时 / 为真时）：编号放在同一侧，上下错开 dy，不互相压 */
const pinNear = (r, dy, text, color, side = 'right') => pin(side === 'right' ? r.x + r.w + 26 : r.x - 26, r.y + r.h / 2 + dy, text, color);
/** 页面里读几个圆点的实际颜色：`P.slotColor('40-out-0')` 这种表达式的简写 */
const slotColors = async (page, keys) => { const out = {}; for (const k of keys) out[k] = await page.call('slotColor', k); return out; };
const abovePin = (r, text, color = C.blue) => pin(r.x + r.w / 2, r.y - 20, text, color);
/** 搜索框这类输入框的编号：贴在输入框左边外侧，不盖住框里的放大镜和占位文字 */
const inputPin = (r, text = '①') => pin(r.x - 24, r.y + r.h / 2, text);

// ---------- 01-01 步骤图：页面里读矩形的表达式 ----------
const valCtrl = (id) => `P.domRect('[data-node-id="${id}"] [data-widget-name="seed"] button[data-testid=value-control]')`;
const N = (id) => `P.nodeRect(${id})`;
/** 控件行：row 是整行，ctrl 是行里的输入框 / 下拉按钮（框它） */
const W = (id, name) => `(() => { const el = P.nodeEl(${id})?.querySelector('[data-widget-name="${name}"]'); return { row: P.rect(el), ctrl: P.rect(el?.querySelector('input, textarea, button[role=combobox]')) }; })()`;
const S = (key) => `P.slotRect(${key.split('-')[0]}, '${key}')`;
/** 9 个节点都在、连线可增减的 L0（解码与保存段起用）。prompts：PROMPTS.positive / negative；ks：K采样器的值；prefix：保存图像的文件名前缀 */
function l0All({ prompts = { 20: [''], 21: [''] }, ks = KS_FINAL, prefix = 'ComfyUI', ...rest } = {}) {
  return l0Stage(L0_UP_TO.all, { ...rest, values: { 10: [UNET_BASE, 'default'], 20: prompts[20], 21: prompts[21], 30: [1024, 1024, 1], 31: ks, 33: [prefix] } });
}
/** 几种数据类型在画布上的实际颜色（和 l0-pipeline 图例同一个来源） */
async function typeColors(page, types) { const out = {}; for (const t of types) out[t] = await page.call('typeColor', t); return out; }
/** 两个端口之间的连线：编号 ① 在输出圆点外、② 在输入圆点外，裁剪框是两个节点的并集 */
/** 两个端口之间的连线：编号 ① 在输出圆点外、② 在输入圆点外，用画布上这种类型的实际颜色；裁剪框是两个节点的并集 */
async function linkShot(page, id, outKey, inKey, type, wf, opts = {}) {
  const { r, clip } = await closeUp(page, wf, 'Unsaved Workflow', `{ a: ${N(outKey.split('-')[0])}, b: ${N(inKey.split('-')[0])}, out: ${S(outKey)}, inn: ${S(inKey)} }`, { pad: 90, ...opts });
  const color = await page.call('slotColor', outKey) || await page.call('typeColor', type);
  // 两个圆点左右挨得很近（节点之间只隔几十像素，01-02 的两列是这样）：编号斜着错开，① 在输出圆点右上、② 在输入圆点左下，都落在两个节点之间的缝里
  const pins = r.inn.x - (r.out.x + r.out.w) < 160
    ? [pin(r.out.x + r.out.w + 20, r.out.y - 18, '①', color), pin(r.inn.x - 20, r.inn.y + r.inn.h + 18, '②', color)]
    : [dotPin(r.out, '①', color), dotPin(r.inn, '②', color, 'left')];
  return shot(page, clip, id, pins);
}
/** 1600 宽的视口放不下右半边时，把摆位锚点挪到右边的节点上（左边的节点出不了镜没关系，裁剪框只围住要看的） */
const ANCHOR_KS = [[880, 10], [300, 120]]; // K采样器 的左上角在 (300, 120)
const ANCHOR_DEC = [[1260, 10], [160, 120]]; // VAE解码 的左上角在 (160, 120)
const ANCHOR_SAVE = [[1540, 10], [300, 120]]; // 保存图像 的左上角在 (300, 120)
/** 把一段 HTML 排成一页再整页截掉（拼对照图、目录树这类） */
async function compose(page, html, width) {
  await closeWorkflowTabs(page);
  await page.send('Page.navigate', { url: 'about:blank' });
  await sleep(300);
  await page.evaluate(`(() => { document.open(); document.write(${JSON.stringify(html)}); document.close(); return true; })()`);
  await sleep(800);
  const h = await page.evaluate(`document.getElementById('root').getBoundingClientRect().height`);
  await page.viewport(width, Math.ceil(h));
  await sleep(600);
  return page.capture();
}
const COMPOSE_CSS = `margin:0;background:#141414;color:#fff;font-family:'Microsoft YaHei','PingFang SC',system-ui,sans-serif;`;
const block = (title, png, cssWidth) => `<section><h2 style="font-size:28px;margin:0 0 14px 4px;font-weight:700;">${title}</h2><img src="data:image/png;base64,${png.toString('base64')}" style="display:block;${cssWidth ? `width:${cssWidth}px;` : 'width:100%;'}height:auto;border-radius:10px;border:1px solid #333;"></section>`;
/** PNG 的像素尺寸（文件头第 16–23 字节）：拼图时想让几张图保持同一缩放就用得上 */
const pngSize = (buf) => ({ width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) });
const C = { blue: '#6ea8fe', green: '#7ee2a8', amber: '#ffc46b', pink: '#ff9cf9' };

/** 拼图（compose）会把页面导航到 about:blank；下一张图开始前确认还在 ComfyUI 里，不在就重新打开并注入 */
async function ensureApp(page) {
  const ok = await page.evaluate(`location.href.startsWith(${JSON.stringify(COMFY + '/')}) && typeof app !== 'undefined' && typeof window.__shot !== 'undefined'`);
  if (ok) return;
  await closeWorkflowTabs(page);
  await page.send('Page.navigate', { url: `${COMFY}/` });
  await page.evaluate(`(${fnSource(P.waitApp)})()`);
  await page.evaluate(`(() => { const P = ${pageSource()}; window.__shot = P; return true; })()`);
}

/** L0 的 9 节点；compact = 为了截图摆成四列（加载器 / 提示词 / 采样 / 解码保存），列间留出放标签的空隙 */
const L0_POS = { 10: [0, 10], 11: [0, 170], 12: [0, 380], 30: [0, 510], 20: [400, 10], 21: [400, 250], 31: [880, 60], 32: [1260, 110], 33: [1540, 60] };
const L0 = (compact) => {
  const wf = readJson('public/workflows/L0-minimal.json');
  if (compact) for (const n of wf.nodes) if (L0_POS[n.id]) n.pos = L0_POS[n.id];
  return wf;
};

/** 课文第 33 / 34 / 43 步里要粘贴的全文（和 01-01 的代码块一字不差，含换行） */
/** 两段都写成一行：换行会被分词器当成一个词，出图就和页尾的对照图不一样了（2026-11-28 实测） */
const L0_PROMPT_A = 'masterpiece, best quality, score_7, newest, highres, safe, 1girl, solo, long black hair, amber eyes, white sailor dress, hair ribbon, standing, looking at viewer, gentle smile, upper body, outdoors, cherry blossoms, wind, sunlight, depth of field';
const L0_PROMPT_B = 'An anime illustration of a young woman with long black hair and amber eyes, standing under a cherry tree in full bloom. She wears a white sailor dress with a red ribbon, and petals drift around her in the wind. Warm afternoon sunlight falls on her face, and the background is soft and out of focus.';
const L0_NEGATIVE = 'worst quality, low quality, score_1, score_2, score_3, blurry, jpeg artifacts, sepia';
/** K采样器 各阶段的值：刚加上时是节点默认值（种子随机）；第 23–25 步只动种子；第 26 步起是课里的值 */
const KS_ADDED = [123456789, 'randomize', 20, 8, 'euler', 'normal', 1];
const KS_SEED42 = [42, 'randomize', 20, 8, 'euler', 'normal', 1];
const KS_FINAL = [42, 'fixed', 30, 4, 'euler', 'simple', 1];
/** UNet加载器 刚加上时下拉框里是列表的第一个（按字母序），第 8 步才选成 anima-base-v1.0 */
const UNET_FIRST = 'anima-aesthetic-v1.1.safetensors';
const UNET_BASE = 'anima-base-v1.0.safetensors';
/** 一张图在某一步的样子：按节点取子集（keep），两端节点都在的连线留下，dropLinks 里的再去掉；各节点的 inputs / outputs 跟着对齐。
 *  values：节点 id → widgets_values；sizes：节点 id → [w, h]；titles：节点 id → 标题 */
function pick(wf, keep, { values = {}, sizes = {}, titles = {}, dropLinks = [] } = {}) {
  const w = structuredClone(wf);
  const keepSet = new Set(keep);
  const drop = new Set(dropLinks);
  w.nodes = w.nodes.filter((n) => keepSet.has(n.id));
  w.links = w.links.filter((l) => keepSet.has(l[1]) && keepSet.has(l[3]) && !drop.has(l[0]));
  const linkIds = new Set(w.links.map((l) => l[0]));
  for (const n of w.nodes) {
    for (const o of n.outputs || []) if (o.links) o.links = o.links.filter((id) => linkIds.has(id));
    for (const i of n.inputs || []) if (i.link != null && !linkIds.has(i.link)) i.link = null;
    if (values[n.id]) { n.widgets_values = values[n.id]; delete n.widgets_values_named; }
    if (sizes[n.id]) n.size = sizes[n.id];
    if (titles[n.id]) n.title = titles[n.id];
  }
  w.last_node_id = Math.max(...w.nodes.map((n) => n.id));
  w.last_link_id = w.links.length ? Math.max(...w.links.map((l) => l[0])) : 0;
  return w;
}
/** 01-01 的 L0 在某一步的样子（L0_POS 布局）：pick 的特例 */
function l0Stage(nodes, opts = {}) {
  return pick(L0(true), nodes, opts);
}
/** 第 N 步时画布上已有的节点（按加进来的顺序） */
const L0_UP_TO = { loaders: [10, 11, 12], positive: [10, 11, 12, 20], negative: [10, 11, 12, 20, 21], latent: [10, 11, 12, 20, 21, 30], ks: [10, 11, 12, 20, 21, 30, 31], dec: [10, 11, 12, 20, 21, 30, 31, 32], all: [10, 11, 12, 20, 21, 30, 31, 32, 33] };
const L0_ALL_LINKS = [1, 2, 3, 4, 5, 6, 7, 8, 9];
/** 只留某几条连线 */
const onlyLinks = (ids) => ({ dropLinks: L0_ALL_LINKS.filter((id) => !ids.includes(id)) });
/** 填好提示词的那两个节点 */
const PROMPTS = { positive: { 20: [L0_PROMPT_A], 21: [''] }, negative: { 20: [L0_PROMPT_A], 21: [L0_NEGATIVE] } };
/** 到 K采样器 为止各节点的值（提示词空着、尺寸 1024）；K采样器 自己的值按阶段另给 */
const L0V = (extra = {}) => ({ 10: [UNET_BASE, 'default'], 20: [''], 21: [''], 30: [1024, 1024, 1], ...extra });

/** 文件名变量那张用的放大工作流：L0 的 9 节点 + 潜空间放大 + 第二个采样器。ks、up 是节点标题，保存前缀用变量引用它们 */
function hiresWorkflow() {
  const l0 = L0(false);
  // 连线是数组格式 [id, 源节点, 源槽, 目标节点, 目标槽, 类型]（官方模板也是这个格式）
  const by = (id) => l0.nodes.find((n) => n.id === id);
  const ks1 = by(31), dec = by(32), save = by(33);
  ks1.pos = [1000, 60]; ks1.title = 'ks1'; dec.pos = [1900, 110]; save.pos = [2300, 60];
  for (const n of [by(10), by(11), by(12), by(20), by(21), by(30)]) n.pos = [n.pos[0], n.pos[1] + 20];
  const up = { id: 80, type: 'LatentUpscaleBy', title: 'up', pos: [1400, 110], size: [300, 130], inputs: [{ name: 'samples', type: 'LATENT', link: 100 }, { name: 'upscale_method', type: 'COMBO', widget: { name: 'upscale_method' }, link: null }, { name: 'scale_by', type: 'FLOAT', widget: { name: 'scale_by' }, link: null }], outputs: [{ name: 'LATENT', type: 'LATENT', links: [101] }], widgets_values: ['bislerp', 1.5] };
  const ks2 = { id: 81, type: 'KSampler', title: 'ks', pos: [1780, 60], size: [320, 270], inputs: [{ name: 'model', type: 'MODEL', link: 102 }, { name: 'positive', type: 'CONDITIONING', link: 103 }, { name: 'negative', type: 'CONDITIONING', link: 104 }, { name: 'latent_image', type: 'LATENT', link: 101 }, ...ks1.inputs.slice(4).map((i) => ({ ...i, link: null }))], outputs: [{ name: 'LATENT', type: 'LATENT', links: [105] }], widgets_values: [42, 'fixed', 30, 4, 'euler', 'simple', 0.4], properties: {} };
  // ks1.LATENT 原来直连 VAEDecode，现在经 up → ks2
  ks1.outputs[0].links = [100];
  dec.inputs[0].link = 105;
  // 前缀的最后一段是文件名开头，要分目录就得让最后一段是目录名（末尾斜杠不算：os.path.basename('a/b/') 还是 b）
  save.widgets_values[0] = 'Anima/L4_hires_d%ks.denoise%_s%up.scale_by%/img';
  const src = (id) => l0.nodes.find((n) => n.id === id);
  const links = [
    [100, 'LATENT', 31, 0, 80, 0],
    [101, 'LATENT', 80, 0, 81, 3],
    [102, 'MODEL', 10, 0, 81, 0],
    [103, 'CONDITIONING', 20, 0, 81, 1],
    [104, 'CONDITIONING', 21, 0, 81, 2],
    [105, 'LATENT', 81, 0, 32, 0],
  ].map(([id, type, o, os, t, ts]) => [id, o, os, t, ts, type]);
  for (const [oid, slot, linkId] of [[10, 0, 102], [20, 0, 103], [21, 0, 104]]) src(oid).outputs[slot].links.push(linkId);
  // 原来 KSampler → VAEDecode 那条线要从 links 里删掉：只从采样器输出口上摘、数组里还留着，前端加载时两条线争同一个输入口
  return { ...l0, last_node_id: 81, last_link_id: 105, nodes: [...l0.nodes, up, ks2], links: [...l0.links.filter((l) => !(l[1] === 31 && l[3] === 32)), ...links] };
}

async function historyIds() {
  const h = await (await fetch(`${COMFY}/history?max_items=50`)).json();
  return new Set(Object.keys(h));
}
/** 等这次提交出现在 /history 里；提交被拒或执行出错就立刻报错，不要干等 */
async function waitHistory(before, timeoutMs) {
  const t0 = Date.now();
  while (Date.now() - t0 < timeoutMs) {
    const h = await (await fetch(`${COMFY}/history?max_items=50`)).json();
    const fresh = Object.entries(h).filter(([id]) => !before.has(id));
    const failed = fresh.find(([, e]) => e.status?.status_str === 'error');
    if (failed) {
      const msg = (failed[1].status.messages || []).filter(([k]) => /error|execution/i.test(k)).map(([, v]) => JSON.stringify(v)).join(' ');
      throw new Error(`ComfyUI 执行出错：${msg.slice(0, 400)}`);
    }
    const done = fresh.find(([, e]) => e.outputs && Object.keys(e.outputs).length);
    if (done) return done[1];
    // 队列空了、历史上也没新增，说明前端压根没提交上去（多半是有对话框拦着）
    const q = await (await fetch(`${COMFY}/queue`)).json();
    if (!fresh.length && !q.queue_running.length && !q.queue_pending.length && Date.now() - t0 > 20000) {
      const dlg = await lastPage?.evaluate(`[...document.querySelectorAll('[role=dialog], .p-dialog, .comfy-modal')].filter((d) => d.getBoundingClientRect().width > 0).map((d) => d.innerText.trim().slice(0, 200)).join(' / ')`);
      throw new Error(`工作流没提交上去${dlg ? `，页面上的对话框：${dlg}` : ''}`);
    }
    await sleep(3000);
  }
  throw new Error('等出图超时');
}
let lastPage = null;

// ---------- 01-02 的 L1：常量（FIGURES 里的 l1-* 条目在求值时就要用，所以放在各张图之前；函数在下面的「01-02 步骤图的辅助函数」） ----------
const TURBO_LORA = 'anima-turbo-lora-v0.2.safetensors';
/** 整幅画布（L1 有 2800 宽）：2800×1100 的视口，scale 0.9，图坐标 (-350, -40) 落在 (100, 80) */
const VP_L1 = [2800, 1100];
const L1_ANCHOR = [[-350, -40], [100, 80]];
/** 近景的摆位（scale 1）：图坐标 → 视口点 */
const A_RS = [[-360, 460], [150, 200]]; // 分辨率选择器 + 空Latent图像
const A_LORA = [[820, 20], [150, 150]]; // LoRA加载器 / 切换 / K采样器 一带
const A_NUM = [[820, 150], [150, 150]]; // 整数 / 浮点数 / 两个 切换 / K采样器
const A_BOOL = [[820, 40], [150, 60]]; // 布尔值 和三个 切换
const SIDE_WORKFLOWS = 'button[aria-label^="工作流"]';
/** Turbo / Full 两张单图参照（figures-out/l1-turbo-vs-full 的 .api.json 两路各接一个 保存图像 跑出来的），缺了就现出 */
const REFS_DIR = join(ROOT, 'figures-out', 't10-refs');

/** 学习者照 01-01 存的 L0：9 节点的终值、L0_POS 布局；视图是存下去时的样子（scale 0.9，图坐标 (0, 0) 在 (420, 150)） */
const learnerL0 = () => ({ ...l0All({ prompts: PROMPTS.negative, prefix: 'Anima/L0' }), extra: { ds: { scale: 0.9, offset: [420 / 0.9, 150 / 0.9] } } });
let workflowsBaseline = null;
const listWorkflows = async () => (await fetch(`${COMFY}/api/userdata?dir=workflows&recurse=true&split=false`)).json();
/** FIGURES 的 before 钩子：把学习者的 L0.json 放进服务端的 workflows/（走真实路径的几张要从侧栏「工作流」打开它）。用户本来就有 L0.json / L1.json 就不拍 */
async function installL0() {
  const before = await listWorkflows();
  if (before.includes('L0.json') || before.includes('L1.json')) throw new Error(`workflows/ 里已经有 L0.json / L1.json（${before.join(', ')}），不覆盖用户的文件`);
  workflowsBaseline = before;
  writeFileSync(join(USER_DIR, 'workflows', 'L0.json'), JSON.stringify(learnerL0()));
}
/** FIGURES 的 after 钩子：删掉放进去的 L0.json 和「另存为」写出来的 L1.json（服务端没有删除接口，直接删文件），核对列表回到开跑前 */
async function removeL0() {
  for (const f of ['L0.json', 'L1.json']) rmSync(join(USER_DIR, 'workflows', f), { force: true });
  const after = await listWorkflows();
  if (workflowsBaseline && JSON.stringify(after) !== JSON.stringify(workflowsBaseline)) console.log(`\n  ⚠ workflows/ 列表没回到开跑前：${JSON.stringify(after)}`);
  workflowsBaseline = null;
}

/** 01-02 加的 10 个节点，照加进来的顺序。切换 的 on_false / on_true / output 没连线时类型是 *，连上后前端改成实际类型（syncLinks） */
const L1_NEW = [
  { key: 'rs', id: 40, type: 'ResolutionSelector', pos: [-330, 490], size: [270, 150], widgets: ['1:1 (Square)', 1, 16], outputs: [['width', 'INT', '宽度'], ['height', 'INT', '高度']] },
  { key: 'lora', id: 41, type: 'LoraLoaderModelOnly', pos: [860, 60], size: [270, 82], widgets: [TURBO_LORA, 1], inputs: [['model', 'MODEL', '模型']], outputs: [['MODEL', 'MODEL', '模型']] },
  { key: 'sw1', id: 42, type: 'ComfySwitchNode', pos: [1190, 60], size: [270, 78], widgets: [false], switch: 'MODEL' },
  { key: 'i30', id: 43, type: 'PrimitiveInt', pos: [860, 190], size: [270, 82], widgets: [30, 'fixed'], outputs: [['INT', 'INT', '整数']] },
  { key: 'i8', id: 44, type: 'PrimitiveInt', pos: [860, 300], size: [270, 82], widgets: [8, 'fixed'], outputs: [['INT', 'INT', '整数']] },
  { key: 'f4', id: 45, type: 'PrimitiveFloat', pos: [860, 430], size: [270, 58], widgets: [4], outputs: [['FLOAT', 'FLOAT', '浮点']] },
  { key: 'f1', id: 46, type: 'PrimitiveFloat', pos: [860, 520], size: [270, 58], widgets: [1], outputs: [['FLOAT', 'FLOAT', '浮点']] },
  { key: 'sw2', id: 47, type: 'ComfySwitchNode', pos: [1190, 190], size: [270, 78], widgets: [false], switch: 'INT' },
  { key: 'sw3', id: 48, type: 'ComfySwitchNode', pos: [1190, 430], size: [270, 78], widgets: [false], switch: 'FLOAT' },
  { key: 'bool', id: 49, type: 'PrimitiveBoolean', pos: [860, 640], size: [270, 58], widgets: [false], toggle: ['value', 'BOOLEAN', '值'], outputs: [['BOOLEAN', 'BOOLEAN', '布尔']] },
];
const L1_ID = Object.fromEntries(L1_NEW.map((s) => [s.key, s.id]));
/** L1 的 14 条新连线，按课文里连出来的顺序：[id, 源, 源槽, 目标, 目标槽, 类型]。15 连上后 L0 的第 3 条（UNet加载器 直连 K采样器）就没了 */
const L1_LINKS = [
  [10, 40, 0, 30, 0, 'INT'], [11, 40, 1, 30, 1, 'INT'],
  [12, 10, 0, 42, 0, 'MODEL'], [13, 10, 0, 41, 0, 'MODEL'], [14, 41, 0, 42, 1, 'MODEL'], [15, 42, 0, 31, 0, 'MODEL'],
  [16, 43, 0, 47, 0, 'INT'], [17, 44, 0, 47, 1, 'INT'], [18, 47, 0, 31, 5, 'INT'],
  [19, 45, 0, 48, 0, 'FLOAT'], [20, 46, 0, 48, 1, 'FLOAT'], [21, 48, 0, 31, 6, 'FLOAT'],
  [22, 49, 0, 42, 2, 'BOOLEAN'], [23, 49, 0, 47, 2, 'BOOLEAN'], [24, 49, 0, 48, 2, 'BOOLEAN'],
];
/** 课文里连到某一步时已有的新连线（id 递增） */
const l1LinksUpto = (id) => L1_LINKS.map((l) => l[0]).filter((x) => x <= id);
/** K采样器 / VAE解码 / 保存图像 往右挪的距离：中间放两列（LoRA、整数、浮点数、布尔值 一列，三个 切换 一列），和官方模板一个排法 */
const L1_SHIFT = { KSampler: 640, VAEDecode: 640, SaveImage: 640 };

// ---------- 各张图 ----------
const FIGURES = {
  /** 00-01 界面地图：左侧栏、顶栏、Run 栏、右侧面板 */
  'setup-ui': { viewport: [1600, 1000], async run(page) {
    await page.call('load', L0(true), 'L0 · 9 节点');
    await page.call('cleanUi');
    await page.call('rightPanel', true);
    // 选中 K采样器，右侧面板才有内容可看（取消选中面板会清空，所以保留选中）
    await page.evaluate(`(() => { const n = app.graph._nodes.find((n) => n.type === 'KSampler'); app.canvas.selectNodes([n]); return n.id; })()`);
    await page.call('fit', { x: 56, y: 130, w: 1600 - 56 - 309, h: 1000 - 130 - 80 }, 80, 0.7, false);
    await sleep(1200);
    // 任务队列浮层是延迟挂载的，开头那次不一定扑得到，截图前再清一遍
    const cleaned = await page.call('cleanUi');
    if (DEBUG) console.log(`  [cleanUi before capture] ${JSON.stringify(cleaned)}`);
    await page.call('rightPanel', true);
    const a = await page.evaluate(`(() => {
      // DOMRect 经 JSON 会变成空对象，先转成普通对象
      const rect = (el) => { const b = el.getBoundingClientRect(); return { x: b.left, y: b.top, w: b.width, h: b.height, right: b.right, bottom: b.bottom }; };
      const up = (el, minH) => { let p = el; while (p && p.getBoundingClientRect().height < minH) p = p.parentElement; return p; };
      const tab = [...document.querySelectorAll('[role=tab]')].find((e) => /^(参数|Properties)$/.test(e.innerText.trim()));
      return {
        left: rect(document.querySelector('nav.side-tool-bar-container')),
        tabs: rect(document.querySelector('.workflow-tabs')),
        run: rect(document.querySelector('.actionbar')),
        right: rect(up(tab, 500)),
      };
    })()`);
    await page.call('annotate', [
      { kind: 'label', x: a.left.right + 14, y: a.left.bottom - 150, text: '① 左侧栏', sub: '主菜单 · 节点库 · 模型库 · 工作流', color: C.blue },
      { kind: 'label', x: a.tabs.right + 96, y: 2, text: '② 顶栏', sub: '工作流标签页；旁边 + 新建', color: C.green },
      { kind: 'label', x: a.run.x, y: a.run.bottom + 14, text: '③ Run 栏', sub: '批量次数 · 运行 · 队列模式', color: C.amber },
      { kind: 'label', right: 1600 - a.right.x + 14, y: 1000 - 34 - 150, text: '④ 右侧面板', sub: '选中节点的参数 / 信息 / 设置', color: C.pink },
    ]);
    await page.call('nextFrame');
    return page.capture(null, 'setup-ui');
  } },

  /** 01-01 L0 连线，标注端口颜色与数据类型 */
  'l0-pipeline': { viewport: [2100, 1000], async run(page) {
    await page.call('load', L0(true), 'L0 · 9 节点');
    await page.call('cleanUi');
    await page.call('rightPanel', false);
    const [vw, vh] = [2100, 1000];
    const area = { x: 70, y: 50, w: vw - 90, h: vh - 110 };
    const r = await page.call('fit', area, 60, 1, false);
    const mids = await page.call('linkMidpoints');
    const chips = [];
    for (const type of ['MODEL', 'CLIP', 'VAE', 'CONDITIONING', 'LATENT', 'IMAGE']) {
      if (mids[type]) chips.push([type, await page.call('typeColor', type)]);
    }
    await page.call('nextFrame');
    const img = await page.capture({ ...padRect(r, 50, vw, vh), width: Math.min(r.x + r.w + 50, area.x + area.w) - Math.max(r.x - 50, 0) }, 'l0-pipeline');
    const legend = `<div style="display:flex;flex-wrap:wrap;gap:14px 34px;align-items:center;">${chips.map(([type, col]) => `<span style="display:inline-flex;align-items:center;gap:12px;font-size:24px;font-weight:700;font-family:Consolas,'Cascadia Mono',monospace;"><i style="width:22px;height:22px;border-radius:50%;background:${col};border:3px solid #fff;box-sizing:border-box;"></i>${type}</span>`).join('')}<span style="font-size:21px;color:#c9c9d2;font-weight:400;margin-left:10px;">端口和连线的颜色表示它传的数据类型，同一种颜色才能相连</span></div>`;
    return compose(page, `<!doctype html><html><body style="${COMPOSE_CSS}"><div id="root" style="display:flex;flex-direction:column;gap:28px;padding:36px;width:${Math.round(r.w + 100)}px;box-sizing:border-box;">${block('L0 基线管线：9 个节点、9 条线', img)}${legend}</div></body></html>`, Math.round(r.w + 100));
  } },

  /** 01-02 L1 连线全图：三处改动 */
  'l1-wiring': { viewport: [2800, 1100], async run(page) {
    await page.call('unpackTemplate', await fetchTemplate());
    await page.evaluate(`(() => { const ws = app.extensionManager.workflow; try { ws.renameWorkflow(ws.activeWorkflow, 'L1 · 19 节点'); } catch {} return true; })()`);
    await page.call('cleanUi');
    await page.call('deselect');
    await page.call('rightPanel', false);
    const [vw, vh] = [2800, 1100];
    const r = await page.call('fit', { x: 70, y: 50, w: vw - 100, h: vh - 50 - 60 }, 110, 1, true);
    const sw = await page.call('switches');
    const modelSwitch = sw.find((s) => s.slot === 'model')?.id;
    const corners = await page.call('corners', ['ResolutionSelector', 'EmptyLatentImage', 'LoraLoaderModelOnly', 'PrimitiveBoolean', 'PrimitiveInt', 'PrimitiveFloat', 'ComfySwitchNode']);
    const pin = (x, y, text, color) => ({ kind: 'pin', x: x - 16, y: y - 16, text, color });
    const pins = [];
    for (const c of corners) {
      if (c.type === 'ResolutionSelector' || c.type === 'EmptyLatentImage') pins.push(pin(c.x, c.y, '①', C.blue));
      else if (c.type === 'LoraLoaderModelOnly' || (c.type === 'ComfySwitchNode' && c.id === modelSwitch)) pins.push(pin(c.x, c.y, '②', C.green));
      else if (c.type === 'PrimitiveBoolean') { pins.push(pin(c.x, c.y, '②', C.green)); pins.push(pin(c.x + 40, c.y, '③', C.amber)); }
      else pins.push(pin(c.x, c.y, '③', C.amber));
    }
    await page.call('annotate', pins);
    await page.call('nextFrame');
    const img = await page.capture(padRect(r, 60, vw, vh), 'l1-wiring');
    const legend = `<section style="display:grid;grid-template-columns:repeat(3,1fr);gap:18px;">
      ${[['①', C.blue, '画布尺寸', '空Latent图像的 width / height 改成输入口，由分辨率选择器驱动'],
        ['②', C.green, '模型开关', 'UNETLoader 一路直连、一路经 Turbo LoRA，进切换节点；由同一个布尔值选'],
        ['③', C.amber, '步数与 CFG 开关', '两套整数（30 / 8）与两套浮点（4 / 1）各进一个切换节点，也由那个布尔值选']]
        .map(([n, col, t, d]) => `<div style="border:2px solid ${col};border-radius:12px;padding:16px 20px;background:#1b1b1f;"><div style="font-size:24px;font-weight:700;margin-bottom:8px;"><span style="display:inline-block;width:34px;height:34px;border-radius:50%;background:${col};color:#141414;text-align:center;line-height:34px;margin-right:10px;font-weight:800;">${n}</span>${t}</div><div style="font-size:20px;line-height:1.5;color:#d6d6dd;">${d}</div></div>`).join('')}
    </section>`;
    return compose(page, `<!doctype html><html><body style="${COMPOSE_CSS}"><div id="root" style="display:flex;flex-direction:column;gap:30px;padding:36px;width:${Math.round(r.w + 120)}px;box-sizing:border-box;">${block('L1 = 官方模板子图展开后的 19 个节点（与 L0 相比改了三处）', img)}${legend}</div></body></html>`, Math.round(r.w + 120));
  } },

  /** 03-03 收成子图后的画布 */
  'review-subgraph': { viewport: [1600, 1100], async run(page) {
    await page.call('load', await fetchTemplate(), 'L1_subgraph');
    await page.call('cleanUi');
    await page.call('rightPanel', false);
    const info = await page.call('useSubgraph', 'Anima T2T');
    console.log(`\n  子图对外暴露：${info.inputs.join(', ')} `);
    await page.call('setSize', 'SaveImage', 330, 430);
    // 便签在左，子图居中，分辨率选择器在子图下方，保存图像在右
    await page.evaluate(`(() => { const g = app.graph; const sg = g._nodes.find((n) => n.isSubgraphNode && n.isSubgraphNode());
      const save = g._nodes.find((n) => n.type === 'SaveImage'); const res = g._nodes.find((n) => n.type === 'ResolutionSelector');
      sg.pos[0] = -420; sg.pos[1] = 100; save.pos[0] = sg.pos[0] + sg.size[0] + 180; save.pos[1] = 140; res.pos[0] = sg.pos[0]; res.pos[1] = sg.pos[1] + sg.size[1] + 70; res.size = res.computeSize();
      app.canvas.setDirty(true, true); return true; })()`);
    // 课里要求便签写三样：当前参数基线表、四条纪律、文件放哪（便签节点会渲染 Markdown，表格能用）
    const note = [
      '## 当前参数基线（起点值）',
      '',
      '| | Full | Turbo |',
      '|---|---|---|',
      '| steps | 30 | 8 |',
      '| cfg | 4 | 1（负向无效） |',
      '| sampler / scheduler | euler / simple | 同左 |',
      '| 分辨率 | 1024²，16 的倍数 | 同左 |',
      '',
      '模型：anima-base-v1.0 · qwen_3_06b_base · qwen_image_vae · anima-turbo-lora-v0.2',
      '',
      '## 四条纪律',
      '',
      '1. 固定种子（K采样器 seed 设 fixed）',
      '2. 一次只改一个变量，改完拼图对比',
      '3. Turbo 试稿，Base 出成品',
      '4. 固定分辨率，调参时画幅不动',
      '',
      '## 文件放哪',
      '',
      '`ComfyUI-Shared/models/` 下：`diffusion_models`、`text_encoders`、`vae`、`loras`',
    ].join('\n');
    await page.call('addNote', note, -1030, 100, 560, 560);
    await page.call('deselect');
    const [vw, vh] = [1600, 1100];
    const r = await page.call('fit', { x: 70, y: 100, w: vw - 100, h: vh - 100 - 60 }, 40, 1, false);
    await page.call('nextFrame');
    return page.capture(padRect(r, 40, vw, vh, { x: 56, y: 90 }), 'review-subgraph');
  } },

  /** 03-03 节点库里自己的蓝图 */
  'review-library': { viewport: [1600, 1000], async run(page) {
    await page.call('load', await fetchTemplate(), 'L1_subgraph');
    await page.call('cleanUi');
    await page.call('useSubgraph', 'Anima T2T');
    await page.call('publish', 'Anima T2T');
    // 发布后的蓝图在“子图蓝图”下自己的文件夹里（我的蓝图 › User）；文件夹的叫法不确定，中英文各试一次，以面板里看得到 Anima T2T 为准
    let panel = await page.call('openLibrary', ['我的蓝图', 'User'], 'Anima T2T');
    if (!panel.hit) {
      console.log(`\n  面板文字：${panel.text.replace(/\n+/g, ' | ').slice(0, 400)} `);
      panel = await page.call('openLibrary', ['My Blueprints', 'User'], 'Anima T2T');
    }
    if (!panel.hit) throw new Error(`节点库面板里没看到 Anima T2T：${panel.text.replace(/\n+/g, ' | ').slice(0, 300)}`);
    await page.call('nextFrame');
    const x = Math.max(0, panel.x - 56);
    return page.capture({ x, y: panel.y, width: Math.min(panel.x + panel.w, 1600) - x, height: panel.h }, 'review-library');
  } },
  /** 05-03 输出目录按参数分目录：走前端跑 3 次放大，保存前缀用变量。历史里已有这三组参数的产物就直接复用，--regen 才重新出图 */
  'l8-filenames': { viewport: [1600, 1000], async run(page) {
    const combos = [[0.4, 1.5], [0.35, 1.5], [0.4, 1.25]];
    const isOurs = (f) => /^Anima[\\/]L4_hires_d([\d.]+)_s([\d.]+)[\\/]/.exec(`${f.subfolder}/${f.filename}`);
    let runs = [];
    if (!process.argv.includes('--regen')) {
      const h = await (await fetch(`${COMFY}/history?max_items=40`)).json();
      const seen = new Map();
      for (const e of Object.values(h)) for (const f of Object.values(e.outputs || {}).flatMap((o) => o.images || [])) {
        const m = isOurs(f);
        if (m) seen.set(`${m[1]}_${m[2]}`, [{ subfolder: f.subfolder, filename: f.filename }]);
      }
      runs = combos.filter(([d, s]) => seen.has(`${d}_${s}`)).map(([d, s]) => ({ d, s, files: seen.get(`${d}_${s}`) }));
      if (runs.length < combos.length) runs = [];
      else console.log('\n  历史里已有三组参数的产物，直接复用（要重新出图加 --regen）');
    }
    if (!runs.length) {
      await page.call('load', hiresWorkflow(), 'L4 · 文件名变量');
      await page.call('cleanUi');
      if (DEBUG) {
        const probe = await page.evaluate(`(async () => { const r = await app.graphToPrompt(); return { nodes: Object.keys(r.output).length, errors: r.errors ?? null, save: Object.values(r.output).find((n) => n.class_type === 'SaveImage')?.inputs?.filename_prefix }; })()`);
        console.log(`\n  [graphToPrompt] ${JSON.stringify(probe)}`);
      }
      if (DRY) throw new Error('--dry：只看上面的序列化结果');
      for (const [d, s] of combos) {
        await page.call('setWidgets', 'ks', { denoise: d });
        await page.call('setWidgets', 'up', { scale_by: s });
        const before = await historyIds();
        process.stdout.write(`\n  跑 denoise ${d} / ×${s} … `);
        const q = await page.call('queue');
        lastPage = page;
        if (DEBUG) console.log(`\n  [queue] ${JSON.stringify(q)}`);
        const entry = await waitHistory(before, 8 * 60 * 1000);
        const files = Object.values(entry.outputs).flatMap((o) => o.images || []);
        runs.push({ d, s, files });
        console.log(files.map((f) => `${f.subfolder}/${f.filename}`).join(', ') || '（没有产物）');
      }
      if (runs.some((r) => r.files.some((f) => /%/.test(`${f.subfolder}/${f.filename}`)))) throw new Error('保存前缀里的 %变量% 没被解析，原样进了文件名——这一版前端不支持，先别出这张图');
    }
    // 按子目录归组
    const tree = new Map();
    for (const r of runs) for (const f of r.files) {
      const k = `${f.subfolder}/${f.filename}`.replace(/\\/g, '/').split('/').slice(0, -1).join('/');
      if (!tree.has(k)) tree.set(k, []);
      tree.get(k).push(f);
    }
    const rows = [...tree.entries()].sort().map(([dir, files]) => `<div style="display:flex;align-items:center;gap:16px;padding:14px 22px;border-bottom:1px solid #2a2a2e;">
        <svg width="32" height="32" viewBox="0 0 24 24" style="flex:none;"><path fill="#ffc46b" d="M10 4l2 2h8a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z"/></svg><span style="font-size:24px;font-weight:700;min-width:640px;font-family:Consolas,'Cascadia Mono',monospace;">${dir}/</span>
        <span style="color:#a9a9b4;font-size:19px;">${files.length} 张</span>
        <span style="color:#8f8f99;font-size:18px;font-family:Consolas,monospace;margin-left:auto;">${files.map((f) => f.filename).join('  ')}</span></div>`).join('');
    const html = `<!doctype html><html><body style="${COMPOSE_CSS}"><div id="root" style="padding:40px;width:1560px;box-sizing:border-box;">
      <div style="font-size:30px;font-weight:700;margin:0 0 8px;">output/Anima/ —— 每个参数组合一个子目录</div>
      <div style="font-size:20px;color:#b5b5c0;margin:0 0 26px;line-height:1.6;">保存图像的前缀写的是 <code style="font-family:Consolas,monospace;color:#ffd479;">Anima/L4_hires_d%ks.denoise%_s%up.scale_by%/img</code>（ks、up 是两个节点的标题）。前缀的最后一段 img 是文件名开头，前面每一段是一个目录，所以同一工作流跑 3 组参数，图就按参数自动分进 3 个子目录，不会混在一起。</div>
      <div style="border:1px solid #333;border-radius:12px;overflow:hidden;background:#1b1b1f;">${rows}</div></div></body></html>`;
    return compose(page, html, 1560);
  } },

  // ================= 01-01 步骤图（手把手课文） =================
  // 每张都 fresh：重新打开页面，上一张的标签页、弹层、标注不串。静态画面用 l0Stage 摆（节点子集 + 布局同 l0-pipeline），
  // 弹层用 CDP 原生输入触发；近景用 closeUp（控件行的矩形并集 → 裁剪），整幅画布用 canvasView（2100 宽视口，scale 1）。
  // 控件行框出控件、编号贴在行的左边；端口圆点的编号贴在节点外侧，用这种类型在画布上的实际颜色。都不盖住界面上的字。

  /** 第 7 步：画布左上角的 UNet加载器（第 8 步之前，下拉框里还是列表的第一个） */
  'l0-unet-placed': { fresh: true, viewport: VP, async run(page) {
    const { r, clip } = await closeUp(page, l0Stage([10], { values: { 10: [UNET_FIRST, 'default'] } }), 'Unsaved Workflow',
      `{ unet: ${N(10)}, unetName: ${W(10, 'unet_name')}, adv: P.domRect('[data-node-id="10"] [data-testid=advanced-inputs-button]'), dot: ${S('10-out-0')} }`);
    const col = await typeColors(page, ['MODEL']);
    return shot(page, clip, 'l0-unet-placed', [...rowPin(r.unetName, '①'), pinBeside(r.adv, '②', C.blue, 'right'), dotPin(r.dot, '③', col.MODEL)]);
  } },

  /** 第 9 步：加载CLIP 的两个下拉框与 CLIP 圆点，上方是已选好的 UNet加载器 */
  'l0-cliploader-values': { fresh: true, viewport: VP, async run(page) {
    const { r, clip } = await closeUp(page, l0Stage(L0_UP_TO.loaders, { values: L0V() }), 'Unsaved Workflow',
      `{ unet: ${N(10)}, clip: ${N(11)}, name: ${W(11, 'clip_name')}, type: ${W(11, 'type')}, dot: ${S('11-out-0')} }`);
    const col = await typeColors(page, ['CLIP']);
    return shot(page, clip, 'l0-cliploader-values', [...rowPin(r.name, '①'), ...rowPin(r.type, '②'), dotPin(r.dot, '③', col.CLIP)]);
  } },

  /** 第 10 步：加载VAE 的下拉框与 VAE 圆点 */
  'l0-vaeloader-value': { fresh: true, viewport: VP, async run(page) {
    const { r, clip } = await closeUp(page, l0Stage(L0_UP_TO.loaders, { values: L0V() }), 'Unsaved Workflow',
      `{ vae: ${N(12)}, name: ${W(12, 'vae_name')}, dot: ${S('12-out-0')} }`);
    const col = await typeColors(page, ['VAE']);
    return shot(page, clip, 'l0-vaeloader-value', [...rowPin(r.name, '①'), dotPin(r.dot, '②', col.VAE)]);
  } },

  /** 三个加载器段末的整幅画布 */
  'l0-canvas-loaders': { fresh: true, viewport: VP_WIDE, async run(page) {
    const { clip } = await canvasView(page, l0Stage(L0_UP_TO.loaders, { values: L0V() }), 'L0', `{ a: ${N(10)}, b: ${N(11)}, c: ${N(12) } }`);
    return shot(page, clip, 'l0-canvas-loaders');
  } },

  /** 第 12 步：刚从 加载CLIP 拖出来的 CLIP文本编码，线已连上、还没改名 */
  'l0-textencode-connected': { fresh: true, viewport: VP, async run(page) {
    const { clip } = await closeUp(page, l0Stage(L0_UP_TO.positive, { values: L0V(), titles: { 20: 'CLIP文本编码' } }), 'L0', `{ clip: ${N(11)}, enc: ${N(20) }, dot: ${S('11-out-0')} }`);
    return shot(page, clip, 'l0-textencode-connected');
  } },

  /** 第 14 步：改名成 Positive */
  'l0-renamed-positive': { fresh: true, viewport: VP, async run(page) {
    const { clip } = await closeUp(page, l0Stage(L0_UP_TO.positive, { values: L0V() }), 'L0', `{ clip: ${N(11)}, enc: ${N(20)} }`);
    return shot(page, clip, 'l0-renamed-positive');
  } },

  /** 第 15 步：Positive 正下方多了一个 Negative，还没连线 */
  'l0-negative-added': { fresh: true, viewport: VP, async run(page) {
    const { r, clip } = await closeUp(page, l0Stage(L0_UP_TO.negative, { ...onlyLinks([1]), values: L0V() }), 'L0', `{ pos: ${N(20)}, neg: ${N(21)}, dot: ${S('21-in-0')} }`);
    return shot(page, clip, 'l0-negative-added', [{ kind: 'box', x: r.dot.x - 70, y: r.neg.y - 36, w: r.neg.w + 80, h: r.neg.h + 44, color: C.amber }]);
  } },

  /** 第 16 步：加载CLIP → Negative 的第二条黄线 */
  'l0-link-clip-negative': { fresh: true, viewport: VP, async run(page) {
    return linkShot(page, 'l0-link-clip-negative', '11-out-0', '21-in-0', 'CLIP', l0Stage(L0_UP_TO.negative, { values: L0V() }));
  } },

  /** 提示词编码段末的整幅画布 */
  'l0-canvas-encoded': { fresh: true, viewport: VP_WIDE, async run(page) {
    const { clip } = await canvasView(page, l0Stage(L0_UP_TO.negative, { values: L0V() }), 'L0', `{ a: ${N(10)}, b: ${N(11)}, c: ${N(12)}, d: ${N(20)}, e: ${N(21)} }`);
    return shot(page, clip, 'l0-canvas-encoded');
  } },

  /** 第 17 步：空Latent图像 的三个值 */
  'l0-emptylatent-values': { fresh: true, viewport: VP, async run(page) {
    const { r, clip } = await closeUp(page, l0Stage(L0_UP_TO.latent, { values: L0V() }), 'L0',
      `{ node: ${N(30)}, w: ${W(30, 'width')}, h: ${W(30, 'height')}, b: ${W(30, 'batch_size')} }`);
    return shot(page, clip, 'l0-emptylatent-values', [...rowPin(r.w, '①'), ...rowPin(r.h, '②'), ...rowPin(r.b, '③')]);
  } },

  /** 第 18 步：刚加上的 K采样器 */
  'l0-ksampler-added': { fresh: true, viewport: VP, async run(page) {
    const { clip } = await closeUp(page, l0Stage(L0_UP_TO.ks, { ...onlyLinks([1, 2]), values: L0V({ 31: KS_ADDED }) }), 'L0', `{ ks: ${N(31)} }`);
    return shot(page, clip, 'l0-ksampler-added');
  } },

  /** 第 19–22 步：四条线各一张 */
  'l0-link-model': { fresh: true, viewport: VP, async run(page) {
    return linkShot(page, 'l0-link-model', '10-out-0', '31-in-0', 'MODEL', l0Stage(L0_UP_TO.ks, { ...onlyLinks([3]), values: L0V({ 31: KS_ADDED }) }));
  } },
  'l0-link-positive': { fresh: true, viewport: VP, async run(page) {
    return linkShot(page, 'l0-link-positive', '20-out-0', '31-in-1', 'CONDITIONING', l0Stage(L0_UP_TO.ks, { ...onlyLinks([1, 4]), values: L0V({ 31: KS_ADDED }) }));
  } },
  'l0-link-negative': { fresh: true, viewport: VP, async run(page) {
    return linkShot(page, 'l0-link-negative', '21-out-0', '31-in-2', 'CONDITIONING', l0Stage(L0_UP_TO.ks, { ...onlyLinks([1, 2, 5]), values: L0V({ 31: KS_ADDED }) }));
  } },
  'l0-link-latent': { fresh: true, viewport: VP, async run(page) {
    return linkShot(page, 'l0-link-latent', '30-out-0', '31-in-3', 'LATENT', l0Stage(L0_UP_TO.ks, { ...onlyLinks([1, 2, 4, 5, 6]), values: L0V({ 31: KS_ADDED }) }));
  } },

  /** 第 23 步：种子已改成 42，按钮还是随机值的样子（第 24 步要点它） */
  'l0-seed-42': { fresh: true, viewport: VP, async run(page) {
    const { r, clip } = await closeUp(page, l0Stage(L0_UP_TO.ks, { values: L0V({ 31: KS_SEED42 }) }), 'L0', `{ ks: ${N(31)}, seed: ${W(31, 'seed')}, btn: ${valCtrl(31)} }`);
    return shot(page, clip, 'l0-seed-42', [...rowPin(r.seed, '①'), abovePin(r.btn, '②')]);
  } },

  /** 第 26 步：六栏都填好，每个控件旁标着编号 */
  'l0-ksampler-values': { fresh: true, viewport: VP, async run(page) {
    const { r, clip } = await closeUp(page, l0Stage(L0_UP_TO.ks, { values: L0V({ 31: KS_FINAL }) }), 'L0',
      `{ ks: ${N(31)}, seed: ${W(31, 'seed')}, steps: ${W(31, 'steps')}, cfg: ${W(31, 'cfg')}, sampler: ${W(31, 'sampler_name')}, sched: ${W(31, 'scheduler')}, denoise: ${W(31, 'denoise')} }`);
    return shot(page, clip, 'l0-ksampler-values', [...rowPin(r.seed, '①'), ...rowPin(r.steps, '②'), ...rowPin(r.cfg, '③'), ...rowPin(r.sampler, '④'), ...rowPin(r.sched, '⑤'), ...rowPin(r.denoise, '⑥')]);
  } },

  /** 采样段末的整幅画布 */
  'l0-canvas-sampler': { fresh: true, viewport: VP_WIDE, async run(page) {
    const { clip } = await canvasView(page, l0Stage(L0_UP_TO.ks, { values: L0V({ 31: KS_FINAL }) }), 'L0', `{ a: ${N(10)}, b: ${N(31)} }`);
    return shot(page, clip, 'l0-canvas-sampler');
  } },

  /** 第 27 步：刚加上的 VAE解码 */
  'l0-vaedecode-added': { fresh: true, viewport: VP, async run(page) {
    const { clip } = await closeUp(page, l0Stage(L0_UP_TO.dec, { ...onlyLinks([1, 2, 3, 4, 5, 6]), values: L0V({ 31: KS_FINAL }) }), 'L0', `{ dec: ${N(32)} }`, { anchor: ANCHOR_DEC });
    return shot(page, clip, 'l0-vaedecode-added');
  } },

  /** 第 28–29、31 步：解码与保存的三条线 */
  'l0-link-ksampler-decode': { fresh: true, viewport: VP, async run(page) {
    return linkShot(page, 'l0-link-ksampler-decode', '31-out-0', '32-in-0', 'LATENT', l0Stage(L0_UP_TO.dec, { ...onlyLinks([1, 2, 3, 4, 5, 6, 7]), values: L0V({ 31: KS_FINAL }) }), { anchor: ANCHOR_KS });
  } },
  'l0-link-vae-decode': { fresh: true, viewport: VP, async run(page) {
    return linkShot(page, 'l0-link-vae-decode', '12-out-0', '32-in-1', 'VAE', l0Stage(L0_UP_TO.dec, { values: L0V({ 31: KS_FINAL }) }), { scale: 0.9, anchor: [[0, 10], [76, 120]] });
  } },
  'l0-link-decode-save': { fresh: true, viewport: VP, async run(page) {
    return linkShot(page, 'l0-link-decode-save', '32-out-0', '33-in-0', 'IMAGE', l0All({}), { anchor: ANCHOR_DEC });
  } },

  /** 第 30 步：刚加上的 保存图像，文件名前缀还是 ComfyUI */
  'l0-saveimage-added': { fresh: true, viewport: VP, async run(page) {
    const { clip } = await closeUp(page, l0All({ ...onlyLinks([1, 2, 3, 4, 5, 6, 7, 8]), prefix: 'ComfyUI' }), 'L0', `{ save: ${N(33)} }`, { anchor: ANCHOR_SAVE });
    return shot(page, clip, 'l0-saveimage-added');
  } },

  /** 第 32 步：文件名前缀改成 Anima/L0 */
  'l0-filename-prefix': { fresh: true, viewport: VP, async run(page) {
    const { clip } = await closeUp(page, l0All({ prefix: 'Anima/L0' }), 'L0', `{ save: ${N(33)} }`, { anchor: ANCHOR_SAVE });
    return shot(page, clip, 'l0-filename-prefix');
  } },

  /** 第 33 / 34 步：填好的 Positive、Negative */
  'l0-positive-filled': { fresh: true, viewport: VP, async run(page) {
    const { clip } = await closeUp(page, l0All({ prompts: PROMPTS.positive }), 'L0', `{ enc: ${N(20)} }`, { pad: 80 });
    return shot(page, clip, 'l0-positive-filled');
  } },
  'l0-negative-filled': { fresh: true, viewport: VP, async run(page) {
    const { clip } = await closeUp(page, l0All({ prompts: PROMPTS.negative }), 'L0', `{ enc: ${N(21)} }`, { pad: 80 });
    return shot(page, clip, 'l0-negative-filled');
  } },

  /** 填完提示词的整幅画布 */
  'l0-canvas-prompts': { fresh: true, viewport: VP_WIDE, async run(page) {
    const { clip } = await canvasView(page, l0All({ prompts: PROMPTS.negative, prefix: 'Anima/L0' }), 'L0', `{ a: ${N(10)}, b: ${N(33)} }`);
    return shot(page, clip, 'l0-canvas-prompts');
  } },

  // ---- 弹层：CDP 原生输入触发，打开 → 截 → Escape，收尾用 P.overlays() 确认弹层为空 ----

  /** 第 1 / 38 步：顶栏「+」与多出来的 Unsaved Workflow 标签页 */
  'l0-new-tab': { fresh: true, viewport: VP, async run(page) {
    await tidy(page);
    const before = await page.call('tabs');
    await clickPlus(page);
    const r = await rects(page, `{ plus: P.center(${JSON.stringify(PLUS)}), tabs: P.domRect('.workflow-tabs') }`);
    const after = await page.call('tabs');
    if (after.length !== before.length + 1) throw new Error(`点「+」后标签页没多一个：${JSON.stringify({ before, after })}`);
    return shot(page, TABC, 'l0-new-tab', [
      pinBeside(r.plus, '①', C.blue, 'right'),
      label(r.plus.x + r.plus.w + 62, 4, '点这里：新建一张空白工作流', C.blue, '多出来的标签页叫 Unsaved Workflow，名字后面可能带 (2)'),
    ]);
  } },

  /** 第 2 步：Ctrl+S 的保存对话框（近景，2026-11-28 冷跑后从整屏改成对话框裁剪：整屏缩略图上看不清输入框和「确认」）。只打开 → 截 → Escape，不点确认，workflows/ 不会多出文件 */
  'l0-save-dialog': { fresh: true, viewport: VP, async run(page) {
    await tidy(page, { panel: true });
    await clickPlus(page);
    await page.key('s', { ctrl: true });
    const dlg = await page.call('waitOverlay', '^\\[role=dialog\\].*保存工作流', 5000);
    if (!dlg) throw new Error('Ctrl+S 后没有看到保存对话框：' + JSON.stringify(await page.call('overlays')));
    await page.parkMouse(800, 900);
    await page.call('wait', 600);
    const r = await rects(page, `(() => { const d = document.querySelector('[role=dialog]'); const i = d?.querySelector('input'); return { dlg: P.rect(d), input: P.rect(i), ok: P.rect(P.byText(/^确认$/, d)), selected: i ? (i.selectionEnd - i.selectionStart) : 0 }; })()`);
    if (!r.input || !r.ok) throw new Error('保存对话框里没找到输入框 / 确认按钮');
    if (r.selected < 1) throw new Error('输入框里的文字没有全选');
    const png = await shot(page, cropAround(r.dlg, { pad: 160 }, VP), 'l0-save-dialog', [pin(r.input.right - 24, r.input.y + r.input.h / 2, '①'), pin(r.ok.right - 24, r.ok.y + r.ok.h / 2, '②')]);
    await page.key('Escape');
    await sleep(700);
    await page.parkMouse(800, 600);
    const left = (await page.call('overlays')).filter((o) => !/创建空白工作流/.test(o.text));
    if (left.length) throw new Error('Escape 后弹层没关干净：' + JSON.stringify(left));
    return png;
  } },

  /** 第 3 步：输入 L0、回车（等于点「确认」）。这是真实的保存，会写服务端的 workflows/L0.json：用户已有同名文件就不拍（不覆盖别人的），
   *  拍完把文件删掉（服务端没有删除接口，直接删文件），再核对 workflows/ 列表回到开跑前 */
  'l0-tab-renamed': { fresh: true, viewport: VP, async run(page) {
    await tidy(page);
    const listWorkflows = async () => (await fetch(`${COMFY}/api/userdata?dir=workflows&recurse=true&split=false`)).json();
    const before = await listWorkflows();
    if (before.includes('L0.json')) throw new Error(`workflows/ 里已经有 L0.json（${before.join(', ')}），不覆盖用户的文件`);
    const file = join(USER_DIR, 'workflows', 'L0.json');
    try {
      await saveAsL0(page);
      await settle(page, 800, 600);
      const r = await rects(page, `{ l0: P.rect([...document.querySelectorAll('[data-testid="workflow-tab"]')].find((b) => /^L0/.test((b.innerText || '').trim()))) }`);
      if (!r.l0) throw new Error('顶栏没找到叫 L0 的标签页');
      return await shot(page, TABC, 'l0-tab-renamed', [{ kind: 'box', x: r.l0.x - 4, y: -1, w: r.l0.w + 8, h: 40, color: C.green }]);
    } finally {
      if (existsSync(file)) rmSync(file);
      const after = await listWorkflows();
      if (JSON.stringify(after) !== JSON.stringify(before)) console.log(`\n  ⚠ workflows/ 列表没回到开跑前：${JSON.stringify(after)}`);
    }
  } },

  /** 第 38 步：L0 存好之后再点「+」，多出一张空白的 Unsaved Workflow，L0 还在。同样走真实保存，拍完删 workflows/L0.json */
  'l0-new-tab-l0': { fresh: true, viewport: VP, async run(page) {
    await tidy(page);
    const listWorkflows = async () => (await fetch(`${COMFY}/api/userdata?dir=workflows&recurse=true&split=false`)).json();
    const before = await listWorkflows();
    if (before.includes('L0.json')) throw new Error(`workflows/ 里已经有 L0.json（${before.join(', ')}），不覆盖用户的文件`);
    const file = join(USER_DIR, 'workflows', 'L0.json');
    try {
      await saveAsL0(page);
      // 存成 L0 后只留这一张标签页（页面自带的那张 Unsaved Workflow 不在课文里），再点「+」
      await page.call('ensureBlankTab');
      await clickPlus(page);
      await settle(page, 800, 600);
      const r = await rects(page, `{ tabs: P.tabs(), plus: P.center(${JSON.stringify(PLUS)}), unsaved: P.rect([...document.querySelectorAll('[data-testid="workflow-tab"]')].find((b) => /^Unsaved Workflow/.test((b.innerText || '').trim()))) }`);
      if (r.tabs.length !== 2 || !r.unsaved) throw new Error(`点「+」后标签页不对：${JSON.stringify(r.tabs)}`);
      return await shot(page, TABC, 'l0-new-tab-l0', [pinBeside(r.plus, '①', C.blue, 'right'), { kind: 'box', x: r.unsaved.x - 4, y: -1, w: r.unsaved.w + 8, h: 40, color: C.green }]);
    } finally {
      if (existsSync(file)) rmSync(file);
      const after = await listWorkflows();
      if (JSON.stringify(after) !== JSON.stringify(before)) console.log(`\n  ⚠ workflows/ 列表没回到开跑前：${JSON.stringify(after)}`);
    }
  } },

  /** 第 4 步：双击后弹出的搜索框（空状态） */
  'l0-search-empty': { fresh: true, viewport: VP, async run(page) {
    await tidy(page);
    const sb = await openSearch(page, { x: 1000, y: 560 });
    // 鼠标停在输入框上：学习者的光标就在那里，也不会带出结果行的悬停高亮
    await page.parkMouse(sb.input.x + 60, sb.input.y + sb.input.h / 2);
    const clip = searchClip(sb.rect);
    const png = await shot(page, clip, 'l0-search-empty', [pin(sb.input.x + 22, sb.input.y - 24, '①')]);
    await page.key('Escape'); await sleep(500);
    if ((await page.call('overlays')).length) throw new Error('Escape 后搜索框没关');
    return png;
  } },

  /** 第 5 步：输入 UNETLoader 后的列表，第一条「UNet加载器」被标出 */
  'l0-search-unetloader': { fresh: true, viewport: VP, async run(page) {
    await tidy(page);
    const sb = await openSearch(page, { x: 1000, y: 560 });
    await page.insertText('UNETLoader');
    await sleep(900);
    const sb2 = await page.call('searchBox');
    await page.parkMouse(sb2.input.x + 200, sb2.input.y + sb2.input.h / 2);
    const first = sb2.rows[0];
    if (!first || !/UNet加载器/.test(first.text)) throw new Error('第一条不是 UNet加载器：' + JSON.stringify(sb2.rows));
    const clip = searchClip(sb2.rect);
    const png = await shot(page, clip, 'l0-search-unetloader', [
      { kind: 'box', x: first.rect.x - 6, y: first.rect.y - 4, w: first.rect.w + 12, h: first.rect.h + 8, color: C.amber },
      pinBeside(first.rect, '①', C.amber, 'right'),
    ]);
    await page.key('Escape'); await sleep(500);
    if ((await page.call('overlays')).length) throw new Error('Escape 后搜索框没关');
    return png;
  } },

  /** 第 6 步：回车之后，节点贴在鼠标下面 */
  'l0-node-follows-cursor': { fresh: true, viewport: VP, async run(page) {
    await tidy(page);
    const at = { x: 760, y: 470 };
    await openSearch(page, at);
    await page.insertText('UNETLoader');
    await sleep(700);
    const count = await page.evaluate(`app.graph._nodes.length`);
    await page.key('Enter');
    await sleep(900);
    const n = await page.evaluate(`(() => { const P = window.__shot; const g = app.graph; const n = g._nodes.reduce((a, b) => (Number(a.id) > Number(b.id) ? a : b)); return { count: g._nodes.length, type: n.type, rect: P.nodeRect(n.id), popups: P.overlays().length }; })()`);
    if (n.count !== count + 1 || n.type !== 'UNETLoader' || n.popups) throw new Error('回车后没加上节点或搜索框没关：' + JSON.stringify(n));
    const clip = cropAround(n.rect, { pad: 170, minW: 900, minH: 600 }, VP);
    return shot(page, clip, 'l0-node-follows-cursor', [pin(at.x, at.y, '①'), label(at.x + 40, at.y + 36, '鼠标在这里，节点贴着它走', C.blue, '移动鼠标把节点带走，到位置后点一下才放下')]);
  } },

  /** 第 8 步：点开 UNet名称 后的下拉列表，anima-base-v1.0 那项被标出 */
  'l0-unet-dropdown': { fresh: true, viewport: VP, async run(page) {
    const { r } = await closeUp(page, l0Stage([10], { values: { 10: [UNET_FIRST, 'default'] } }), 'Unsaved Workflow', `{ node: ${N(10)}, combo: P.domRect('[data-node-id="10"] [data-widget-name="unet_name"] button[role=combobox]') }`);
    await page.click(r.combo.x + r.combo.w / 2, r.combo.y + r.combo.h / 2);
    const pop = await page.call('waitOverlay', 'anima-base-v1\\.0', 4000);
    if (!pop) throw new Error('点下拉框后没有列表：' + JSON.stringify(await page.call('overlays')));
    await page.parkMouse(r.node.x - 60, r.node.y + 200);
    const d = await rects(page, `(() => { const w = document.querySelector('[data-reka-popper-content-wrapper]'); const opt = w ? [...w.querySelectorAll('[role=option]')].find((e) => /anima-base-v1\\.0/.test(e.innerText)) : null; return { popper: P.rect(w), opt: P.rect(opt), optText: opt?.innerText.trim() }; })()`);
    if (!d.opt) throw new Error('下拉里没有 anima-base-v1.0.safetensors');
    const clip = cropAround(union(r.node, d.popper), { pad: 110, minW: 900, minH: 600 }, VP);
    const png = await shot(page, clip, 'l0-unet-dropdown', [
      { kind: 'box', x: d.opt.x + 2, y: d.opt.y + 2, w: d.opt.w - 4, h: d.opt.h - 4, color: C.amber },
      pinBeside(d.opt, '①', C.amber, 'left'),
    ]);
    await page.key('Escape'); await sleep(500);
    if (await page.evaluate(`!!document.querySelector('[data-reka-popper-content-wrapper]')`)) throw new Error('Escape 后下拉没关');
    return png;
  } },

  /** 第 11 步：从 加载CLIP 的 CLIP 圆点拖到空白处松手，弹出带筛选标签的搜索框 */
  'l0-link-search': { fresh: true, viewport: VP_WIDE, async run(page) {
    const { r } = await closeUp(page, l0Stage(L0_UP_TO.loaders, { values: L0V() }), 'Unsaved Workflow', `{ dot: ${S('11-out-0')}, clip: ${N(11)} }`);
    const to = { x: 1500, y: 600 };
    await page.drag({ x: r.dot.x + 4, y: r.dot.y + 4 }, to);
    const sb = await page.call('searchBox');
    if (!sb || !/输入/.test(sb.text)) throw new Error('松手后没有带筛选标签的搜索框：' + JSON.stringify(sb));
    const links = await page.evaluate(`app.graph.links.size`);
    if (links !== 0) throw new Error(`松手后多出了连线（${links} 条）`);
    await page.parkMouse(sb.input.x + 60, sb.input.y + sb.input.h / 2);
    const chip = await rects(page, `(() => { const d = [...document.querySelectorAll('[role=dialog]')].find((x) => /搜索节点/.test(x.innerText)); const el = [...(d?.querySelectorAll('button, span, div') || [])].find((e) => { const b = e.getBoundingClientRect(); return /^输入/.test((e.innerText || '').trim()) && b.height > 10 && b.height < 40 && b.width > 30 && b.width < 200; }); return { chip: P.rect(el), text: el?.innerText.trim() }; })()`);
    // 从 加载CLIP 的左边起到搜索框的右缘：左面看到拖线的起点，右面不带出对话框旁边的节点预览卡
    const x0 = Math.round(r.clip.x - 40);
    const clip = { x: x0, y: Math.round(sb.rect.y - 60), width: Math.round(sb.rect.right + 8 - x0), height: Math.round(sb.rect.h + 120) };
    const png = await shot(page, clip, 'l0-link-search', [
      dotPin(r.dot, '①', (await typeColors(page, ['CLIP'])).CLIP),
      ...(chip.chip ? [{ kind: 'box', x: chip.chip.x - 6, y: chip.chip.y - 4, w: chip.chip.w + 12, h: chip.chip.h + 8, color: C.amber }] : []),
    ]);
    await page.key('Escape'); await sleep(500);
    if ((await page.call('overlays')).length) throw new Error('Escape 后搜索框没关');
    return png;
  } },

  /** 第 13 步：双击标题后变成输入框，字全选着 */
  'l0-title-edit': { fresh: true, viewport: VP, async run(page) {
    const { r } = await closeUp(page, l0Stage(L0_UP_TO.positive, { values: L0V(), titles: { 20: 'CLIP文本编码' } }), 'L0', `{ enc: ${N(20)}, title: P.titleRect(20) }`);
    await page.doubleClick(r.title.x + r.title.w / 2, r.title.y + r.title.h / 2);
    await sleep(600);
    const inp = await rects(page, `(() => { const i = document.querySelector('input[data-testid=node-title-input]'); return { input: P.rect(i), selected: i ? (i.selectionEnd - i.selectionStart) : 0, value: i?.value }; })()`);
    if (!inp.input || inp.selected < 1) throw new Error('双击标题后没有出现全选的输入框：' + JSON.stringify(inp));
    await page.parkMouse(r.enc.x + 200, r.enc.y + 200);
    const clip = cropAround(r.enc, { pad: 120, minW: 900, minH: 600 }, VP);
    const png = await shot(page, clip, 'l0-title-edit', [{ kind: 'box', x: inp.input.x - 4, y: inp.input.y - 4, w: inp.input.w + 8, h: inp.input.h + 8, color: C.amber }]);
    await page.key('Escape'); await sleep(400);
    return png;
  } },


  /** 第 24 步：按钮点开后的「自动更新该值」小面板，「固定值」被标出 */
  'l0-seed-fixed': { fresh: true, viewport: VP, async run(page) {
    await stage(page, l0Stage(L0_UP_TO.ks, { values: L0V({ 31: KS_SEED42 }) }), 'L0');
    await page.call('place', 1, ...ANCHOR);
    await page.call('nextFrame');
    const m = await openSeedMenu(page);
    const fixed = await rects(page, seedRow('/^固定值/'));
    if (!fixed.row) throw new Error('面板里没有「固定值」：' + JSON.stringify(await page.call('overlays')));
    const clip = cropAround(union(m.ks, m.popper), { pad: 100, minW: 900, minH: 600 }, VP);
    const png = await shot(page, clip, 'l0-seed-fixed', [
      { kind: 'box', x: fixed.row.x - 2, y: fixed.row.y - 2, w: fixed.row.w + 4, h: fixed.row.h + 4, color: C.amber },
      pin(m.popper.x + m.popper.w + 26, fixed.row.y + fixed.row.h / 2, '①', C.amber),
    ]);
    await closeSeedMenu(page);
    const left = await page.call('overlays');
    if (left.length) throw new Error('面板没关干净：' + JSON.stringify(left));
    return png;
  } },

  /** 第 25 步：选了「固定值」之后，面板收起、种子仍是 42、按钮图标变成固定值的样子。
   *  原本就是固定值的话点「固定值」看不出变化，所以照学习者的路径走：先点「随机值」再点回「固定值」 */
  'l0-seed-fixed-done': { fresh: true, viewport: VP, async run(page) {
    await stage(page, l0Stage(L0_UP_TO.ks, { values: L0V({ 31: KS_SEED42 }) }), 'L0');
    await page.call('place', 1, ...ANCHOR);
    await page.call('nextFrame');
    for (const name of ['随机值', '固定值']) {
      const m = await openSeedMenu(page);
      const row = await rects(page, seedRow(`/^${name}/`));
      if (!row.row) throw new Error(`面板里没有「${name}」`);
      await page.click(row.row.x + row.row.w / 2, row.row.y + row.row.h / 2);
      await sleep(700);
      await closeSeedMenu(page);
    }
    const after = await rects(page, `({ btn: ${valCtrl(31)}, ks: ${N(31)}, seed: ${W(31, 'seed')}, mode: ${seedMode()}, value: app.graph._nodes.find((n) => n.id == 31).widgets.find((w) => w.name === 'seed').value, popups: P.overlays().length })`);
    if (after.mode !== 'fixed' || after.value !== 42 || after.popups) throw new Error('选「固定值」后的状态不对：' + JSON.stringify(after));
    const left = await settle(page, after.ks.x - 250, after.ks.y + 420);
    if (left.length) throw new Error('鼠标挪开后还有弹层：' + JSON.stringify(left));
    const clip = cropAround(after.ks, { pad: 100, minW: 900, minH: 600 }, VP);
    return shot(page, clip, 'l0-seed-fixed-done', [{ kind: 'box', x: after.btn.x - 3, y: after.btn.y - 3, w: after.btn.w + 6, h: after.btn.h + 6, color: C.green }]);
  } },

  /** 第 35–39 步：点「运行」，进度条出来时截一张；跑完后目录里只有这一张时补目录列表，再把 PNG 拖回画布截一张 */
  'l0-running': { fresh: true, viewport: VP_WIDE, async run(page) {
    await assertQueueEmpty();
    await stage(page, l0All({ prompts: PROMPTS.negative, prefix: 'Anima/L0' }), 'L0');
    await page.call('place', 1, ...ANCHOR);
    await page.call('nextFrame');
    await page.evaluate(`(() => { window.__shotProgress = 0; app.api.addEventListener('progress', ({ detail }) => { window.__shotProgress = (detail.value || 0) / (detail.max || 1); }); return true; })()`);
    const run = await clickRun(page);
    console.log(`\n  提交方式：${run.via === 'button' ? '点「运行」按钮' : 'graphToPrompt + /prompt'}`);
    lastPage = page;
    // 等进度条走到一半左右再截：刚开头时那条蓝条只有几个像素宽
    await waitProgress(page, 0.45);
    await assertOneActiveTask(page);
    const st = await rects(page, `{ run: P.domRect('button[data-testid=queue-button]'), cancel: P.rect(document.querySelector('button[aria-label="取消当前任务"]')), counter: P.domRect('button[data-testid=queue-overlay-toggle]'), ks: P.nodeRect(31) }`);
    const running = await shot(page, cropAround(union(st.run, st.cancel, st.counter, st.ks), { pad: 90, minW: 900, minH: 600 }, VP_WIDE), 'l0-running');
    const entry = await waitHistory(run.before, 8 * 60 * 1000);
    const files = outputFiles(entry);
    console.log(`\n  出图：${files.map((f) => `${f.subfolder}/${f.filename}`).join(', ')}`);
    const extra = {};
    extra['l0-png-restored'] = await restorePng(page, files[0]);
    const listing = readdirSync(L0_DIR, { withFileTypes: true }).filter((d) => d.isFile() && isL0(d.name)).map((d) => ({ name: d.name, ...statSync(join(L0_DIR, d.name)) })).sort((a, b) => a.name.localeCompare(b.name));
    if (listing.length === 1 && listing[0].name === files[0].filename) extra['l0-output-folder'] = await compose(page, dirListingHtml(listing), 1560);
    else console.log(`\n  目录里有 ${listing.length} 个 L0 文件（${listing.map((f) => f.name).join(', ')}），不是「一张 L0_00001_.png」的样子，跳过 l0-output-folder`);
    return { png: running, extra };
  } },

  'l0-seed-11': { fresh: true, viewport: VP_WIDE, async run(page) { return rerunShot(page, 'l0-seed-11', { prompts: PROMPTS.negative, ks: KS_SEED(11), prefix: 'Anima/L0' }); } },
  'l0-seed-88': { fresh: true, viewport: VP_WIDE, async run(page) { return rerunShot(page, 'l0-seed-88', { prompts: PROMPTS.negative, ks: KS_SEED(88), prefix: 'Anima/L0' }); } },
  'l0-seed-23': { fresh: true, viewport: VP_WIDE, async run(page) { return rerunShot(page, 'l0-seed-23', { prompts: PROMPTS.negative, ks: KS_SEED(23), prefix: 'Anima/L0' }); } },
  'l0-prompt-b': { fresh: true, viewport: VP_WIDE, async run(page) { return rerunShot(page, 'l0-prompt-b', { prompts: { 20: [L0_PROMPT_B], 21: [L0_NEGATIVE] }, ks: KS_FINAL, prefix: 'Anima/L0' }, { extraId: 'l0-canvas-final', focus: [20, 33] }); } },

  /** 第 33 步：模板 A 的拆解图（拼页：提示词按组分段框出、标上组名）。课文里的提示词是一行（换行会改图），图上不写「两行 / 第一行 / 第二行」，只是排版分两排 */
  'l0-prompt-breakdown': { fresh: true, viewport: VP, async run(page) {
    return compose(page, promptBreakdownHtml(), 1680);
  } },

  /** 第 44 / 45 步：站点自己的实验记录本页面。要 dev / preview 在跑（SITE_URL_LOCAL，默认 127.0.0.1:4322） */
  'l0-lab-log': { site: true, viewport: [1600, 1200], dpr: 1, async run(page) {
    await openSite(page);
    await labScan(page);
    return captureLab(page, 'l0-lab-log');
  } },
  'l0-lab-log-rows': { site: true, viewport: [1600, 1200], dpr: 1, async run(page) {
    await openSite(page);
    await labScan(page);
    await labFillRows(page);
    return captureLab(page, 'l0-lab-log-rows');
  } },

  // ---- 00-01 的步骤图（setup-*）：设置页、模板浏览、模板加载后的画布、真出图。辅助函数见下面「00-01 步骤图的辅助函数」----

  /** 第 2 步：点侧栏「设置」后弹出的设置页（占满窗口的对话框）。只打开 → 截 → Escape */
  'setup-settings-open': { fresh: true, viewport: VP, async run(page) {
    await tidy(page);
    const s = await openSidebarDialog(page, SIDE_SETTINGS, '^\\[role=dialog\\].*设置');
    const png = await shot(page, s.dlg, 'setup-settings-open', [inputPin(s.input)]);
    await closeSettings(page);
    return png;
  } },

  /** 第 3 步：搜索框里输 Nodes 2.0 之后，只剩「现代节点设计（Nodes 2.0）」一项，开关还是关着的。
   *  作者机器上这个开关已经开着（它是服务端设置 Comfy.VueNodes.Enabled），所以关着的样子只在页面里用样式画，不点它、不写设置 */
  'setup-settings-search': { fresh: true, viewport: VP, async run(page) {
    await tidy(page);
    const s = await openSidebarDialog(page, SIDE_SETTINGS, '^\\[role=dialog\\].*设置');
    await styleNodes2SwitchOff(page);
    await typeInDialogSearch(page, 'Nodes 2.0');
    await page.parkMouse(s.dlg.x + 80, s.dlg.y + s.dlg.height - 80);
    const r = await rects(page, `({ input: P.rect(document.querySelector('[role=dialog] input')), row: P.rect(document.querySelector('[data-setting-id="Comfy.VueNodes.Enabled"]')), sw: P.domRect(${JSON.stringify(NODES2_SWITCH)}), styled: !!document.getElementById('__shot_nodes2_off'), thumb: getComputedStyle(document.querySelector(${JSON.stringify(NODES2_SWITCH)})?.querySelector('span > span')).transform, text: document.querySelector('[role=dialog]').innerText.replace(/\\s+/g, ' ').slice(0, 200) })`);
    if (!r.styled || r.thumb !== 'none' || !/现代节点设计（Nodes 2\.0）/.test(r.text)) throw new Error('设置页搜索后的状态不对（开关在服务端仍是开着的，只是画成关着）：' + JSON.stringify(r));
    // 输了字之后搜索框变宽、顶到对话框左上角（标题那一行让位），编号放它的右边；开关紧挨着对话框右缘，编号放左边
    const clip = { x: s.dlg.x, y: s.dlg.y, width: s.dlg.width, height: Math.max(440, r.row.bottom - s.dlg.y + 90) };
    const png = await shot(page, clip, 'setup-settings-search', [pin(r.input.right + 24, r.input.y + r.input.h / 2, '①'), pinBeside(r.sw, '②', C.amber, 'left')]);
    await closeSettings(page);
    return png;
  } },

  /** 第 4 步：开关已打开（作者机器上的真实状态） */
  'setup-settings-nodes2': { fresh: true, viewport: VP, async run(page) {
    await tidy(page);
    const s = await openSidebarDialog(page, SIDE_SETTINGS, '^\\[role=dialog\\].*设置');
    await typeInDialogSearch(page, 'Nodes 2.0');
    await page.parkMouse(s.dlg.x + 80, s.dlg.y + s.dlg.height - 80);
    const r = await rects(page, `({ styled: !!document.getElementById('__shot_nodes2_off'), row: P.rect(document.querySelector('[data-setting-id="Comfy.VueNodes.Enabled"]')), sw: P.domRect(${JSON.stringify(NODES2_SWITCH)}), state: document.querySelector(${JSON.stringify(NODES2_SWITCH)})?.getAttribute('data-state') })`);
    if (r.state !== 'checked' || r.styled) throw new Error('开关不是开着的（作者机器上应该开着）：' + JSON.stringify(r));
    const clip = { x: s.dlg.x, y: s.dlg.y, width: s.dlg.width, height: Math.max(440, r.row.bottom - s.dlg.y + 90) };
    const png = await shot(page, clip, 'setup-settings-nodes2', [pinBeside(r.sw, '①', C.green, 'left')]);
    await closeSettings(page);
    return png;
  } },

  /** 第 5 步：按 F5 之后的整屏。学习者这时看到的不是空画布（2026-11-29 票 08 冷跑实测）：第一次打开之后前端已把
   *  Comfy.TutorialCompleted 置真，再加载就走“恢复上次的标签页”，新的浏览器配置目录里没有存档，落回前端自带的工作流
   *  （十来个节点），右上角有一条“xx 缺失”的提示条，「运行」带警告图标，这些第 8 步的模板一加载就都不相干了。
   *  所以这张不走 fresh()（它会把标签页都关掉，拍出来是空画布）：自己重新打开页面，留着标签页和提示条；
   *  右侧面板按第一次打开的样子收起（样式藏掉，不写设置），小地图和任务队列浮层照别的图一样藏掉。
   *  自带工作流里各节点填的文件名、提示里缺的文件名是这台机器上次用过的值，学习者那里不一样。
   *  作者机器上模型齐全，自带工作流的加载器会退到已装的模型，什么都不缺、没有提示；学习者没有模型，加载器留着模板里的原名，才缺。
   *  所以和 setup-template / setup-missing 一样用 before 钩子把四个文件从下拉列表里拿掉（2026-11-29 实测：不拦时 30 秒内都没有提示条） */
  'setup-refreshed': { viewport: VP, before: hideModels, after: restoreModels, async run(page) {
    await closeWorkflowTabs(page);
    const loaded = page.waitForEvent('Page.loadEventFired', 30000).catch(() => null);
    await page.navigate(`${COMFY}/`);
    if (!(await loaded)) throw new Error('重新打开页面 30 秒没有载入');
    await page.evaluate(`(${fnSource(P.waitApp)})()`, { retries: 3, timeoutMs: 20000 });
    await page.send('Emulation.setFocusEmulationEnabled', { enabled: true });
    await page.evaluate(`(() => { const P = ${pageSource()}; window.__shot = P; window.__shotDebug = ${DEBUG_LEVEL}; return true; })()`);
    const toastThere = `!![...document.querySelectorAll('[role=status]')].find((e) => /缺失/.test(e.innerText || '') && e.getBoundingClientRect().height > 0)`;
    let st;
    for (let i = 0; i < 40; i++) {
      await sleep(250);
      st = await rects(page, `({ nodes: app.graph._nodes.length, toast: ${toastThere}, run: (document.querySelector('button[data-testid=queue-button]')?.innerText || '').trim() })`);
      if (st.nodes >= 5 && st.toast) break;
    }
    if (st.nodes < 5 || !st.toast) throw new Error('重新打开后不是「自带的工作流 + 缺失提示」：' + JSON.stringify(st));
    await page.call('cleanUi', true);
    await page.call('rightPanel', false);
    await page.parkMouse(300, 950);
    await page.call('nextFrame');
    if (!(await page.evaluate(toastThere))) throw new Error('收拾界面的时候提示条没了');
    return page.capture(null, 'setup-refreshed');
  } },

  /** 第 6 步：点侧栏「模板」后整屏的模板浏览对话框 */
  'setup-template-browser': { fresh: true, viewport: VP, async run(page) {
    await tidy(page);
    const t = await openSidebarDialog(page, SIDE_TEMPLATES, '^\\[role=dialog\\].*所有模板');
    const png = await shot(page, t.dlg, 'setup-template-browser', [inputPin(t.input)]);
    await closeTemplates(page);
    return png;
  } },

  /** 第 7 步：搜索框里输 Anima 之后的结果，「Anima Base v1：文生图」被标出，混在里面的 Wan Animate 入镜 */
  'setup-template-search': { fresh: true, viewport: VP, async run(page) {
    await tidy(page);
    await openSidebarDialog(page, SIDE_TEMPLATES, '^\\[role=dialog\\].*所有模板');
    const r = await searchTemplates(page, 'Anima');
    await page.parkMouse(r.input.x + r.input.w - 40, r.input.y + r.input.h / 2);
    const clip = cropAround(union(r.input, r.wan, r.card), { pad: 50, minW: 900, minH: 600 }, VP);
    const png = await shot(page, clip, 'setup-template-search', [
      inputPin(r.input),
      { kind: 'box', x: r.card.x - 4, y: r.card.y - 4, w: r.card.w + 8, h: r.card.h + 8, color: C.amber },
      pinBeside(r.card, '②', C.amber, 'right'),
    ]);
    await closeTemplates(page);
    return png;
  } },

  /** 第 8 步：第一次加载模板的样子（四个文件都还没下）：子图橙色、带「问题」角标，顶部提示「发现 N 个问题 · 查看详情」。
   *  本机模型齐全：before 钩子拦下 /object_info，把四个文件从加载器的下拉列表里拿掉，前端就按「没下」处理，文件名还是真的。不碰模型文件、不写设置 */
  'setup-template': { fresh: true, viewport: VP, before: hideModels, after: restoreModels, async run(page) {
    await stageTemplate(page, { keepToasts: true });
    const r = await templateRects(page);
    if (!r.toast || !/个问题/.test(r.toastText)) throw new Error('顶部没有「发现 N 个问题」的提示：' + JSON.stringify(r));
    if (!r.badge || r.missing.length !== 4) throw new Error('子图节点上没有「问题」角标，或子图里缺的文件不是四个：' + JSON.stringify(r));
    await page.parkMouse(700, 960);
    return shot(page, wholeCanvasClip(...VP), 'setup-template', [
      pinBeside(r.toast, '①', C.amber, 'left'),
      pinBeside(r.badge, '②', C.amber, 'right'),
    ]);
  } },

  /** 第 9 步：点提示里的「查看详情」之后，右侧面板的「问题」页列出缺的四个文件和各自该放的目录（同样是拦下模型列表复现的第一次加载） */
  'setup-missing': { fresh: true, viewport: VP, before: hideModels, after: restoreModels, async run(page) {
    await stageTemplate(page, { keepToasts: true, panel: true });
    const t0 = await templateRects(page);
    const b = await rects(page, `({ btn: P.center(P.byText(/^查看详情$/, document, 'button')) })`);
    if (!b.btn) throw new Error('顶部提示里没有「查看详情」按钮');
    await page.click(b.btn.x, b.btn.y);
    await sleep(900);
    const r = await rects(page, templateIssuePage);
    if (r.tabState !== 'active' || !t0.missing.every((f) => r.text.includes(f))) throw new Error(`点「查看详情」后「问题」页不对（标签 ${r.tabState}）：缺的 ${JSON.stringify(t0.missing)}；${r.text}`);
    // 0.46.4 起这一页每行有「下载」按钮（11-28 在 Desktop 里看到的没有，见 comfyui skill §6 第 19、22 条）；这一课不用它，只记不拦
    console.log(`\n  「问题」页：下载按钮 ${r.downloadButtons} 个，定位按钮 ${r.locateButtons} 个`);
    await page.parkMouse(700, 960);
    // 点了「查看详情」提示条就收起：还在就标 ①，不在就只标「问题」标签（课文「不对的话」说的就是这条路）
    const t1 = await templateRects(page);
    console.log(`\n  点「查看详情」后提示条${t1.toast ? '还在' : '已收起'}`);
    return shot(page, wholeCanvasClip(...VP), 'setup-missing', [...(t1.toast ? [pinBeside(t1.toast, '①', C.blue, 'left')] : []), pinBeside(r.tab, '②', C.blue, 'left')]);
  } },

  /** 第 10 步：两个官方仓库的文件列表拼页。上面三张是模型卡 split_files 下的三个子文件夹（三个模型文件各在一个里），
   *  第四张是 LoRA 仓库的根目录（模板子图里 turbo_lora 用的 anima-turbo-lora-v0.2 在那里，模型卡里没有它）；要下的那一行框出 */
  'setup-download-files': { viewport: [1400, 900], async run(page) {
    const panels = [];
    for (const loc of HF_FILES) panels.push({ ...loc, png: await shotHfFolder(page, loc) });
    return compose(page, hfFilesHtml(panels), 1320);
  } },

  /** 第 11 步：模型目录的目录树（画出来的示意图，不是截图） */
  'setup-model-dirs': { viewport: [1400, 900], async run(page) {
    return compose(page, modelDirsHtml(), 1320);
  } },

  /** 第 12 步：模型齐全时载入模板（等于按 R 重新扫描之后）：子图不是橙色、没有角标、没有提示 */
  'setup-models-found': { fresh: true, viewport: VP, async run(page) {
    await stageTemplate(page);
    const r = await templateRects(page);
    if (r.toast || r.badge) throw new Error('模型齐全时还有提示 / 角标：' + JSON.stringify(r));
    await page.parkMouse(700, 960);
    return shot(page, wholeCanvasClip(...VP), 'setup-models-found', [{ kind: 'box', x: r.sub.x - 4, y: r.sub.y - 4, w: r.sub.w + 8, h: r.sub.h + 8, color: C.green }]);
  } },

  /** 第 13 步：子图上半部的 positive_prompt（模板自带的示例全文）与 negative_prompt */
  'setup-prompt-example': { fresh: true, viewport: VP, async run(page) {
    await stageTemplate(page, { fit: false });
    await page.call('place', 1, ...SUB_ANCHOR);
    await page.call('nextFrame');
    const r = await rects(page, `({ pos: ${W(SUB, 'text')}, neg: ${W(SUB, 'text_1')}, value: P.widget(${SUB}, 'text') })`);
    if (!r.pos?.row || !r.neg?.row) throw new Error('子图上没找到 positive_prompt / negative_prompt 的文本框');
    if (r.value !== TPL_PROMPT) throw new Error('模板里的示例提示词和课文第 13 步的代码块不一致');
    await page.parkMouse(r.pos.row.x - 80, r.pos.row.y - 80);
    const clip = cropAround(union(r.pos.row, r.neg.row), { pad: 110, minW: 900, minH: 600 }, VP);
    return shot(page, clip, 'setup-prompt-example', [pinBeside(r.pos.row, '①', C.blue, 'left'), pinBeside(r.neg.row, '②', C.blue, 'left')]);
  } },

  /** 第 14 步：点种子框右边的按钮，「自动更新该值」小面板弹出，「固定值」框出（下一步点它） */
  'setup-seed-menu': { fresh: true, viewport: VP, async run(page) {
    await stageTemplate(page, { fit: false });
    await page.call('place', 1, ...SUB_ANCHOR);
    await page.call('nextFrame');
    const m = await openSeedMenu(page, SUB);
    const fixed = await rects(page, seedRow('/^固定值/'));
    const seed = await rects(page, `({ row: ${W(SUB, 'seed')}, value: P.widget(${SUB}, 'seed') })`);
    if (!fixed.row || seed.value !== TPL_SEED) throw new Error('面板里没有「固定值」或种子不是模板自带的：' + JSON.stringify({ fixed, seed }));
    const clip = cropAround(union(seed.row.row, m.popper), { pad: 110, minW: 900, minH: 600 }, VP);
    const png = await shot(page, clip, 'setup-seed-menu', [
      pinBeside(seed.row.row, '①', C.blue, 'left'),
      pinBeside(m.btn, '②', C.blue, 'right'),
      { kind: 'box', x: fixed.row.x - 2, y: fixed.row.y - 2, w: fixed.row.w + 4, h: fixed.row.h + 4, color: C.amber },
      pin(m.popper.x + m.popper.w + 26, fixed.row.y + fixed.row.h / 2, '③', C.amber),
    ]);
    await closeSeedMenu(page);
    const left = await page.call('overlays');
    if (left.length) throw new Error('面板没关干净：' + JSON.stringify(left));
    return png;
  } },

  /** 第 15 步：选了「固定值」之后面板收起，种子仍是模板自带的数，按钮变成铅笔图标。
   *  模板里这个按钮原本是「随机值」，所以不用像 l0-seed-fixed-done 那样先切再切回 */
  'setup-seed-fixed': { fresh: true, viewport: VP, async run(page) {
    await stageTemplate(page, { fit: false });
    await page.call('place', 1, ...SUB_ANCHOR);
    await page.call('nextFrame');
    await selectSeedMode(page, SUB, '固定值');
    const after = await rects(page, `({ btn: ${valCtrl(SUB)}, sub: ${N(SUB)}, seed: ${W(SUB, 'seed')}, mode: ${seedMode(SUB, KS_IN_SUB)}, value: P.widget(${SUB}, 'seed'), popups: P.overlays().length })`);
    if (after.mode !== 'fixed' || after.value !== TPL_SEED || after.popups) throw new Error('选「固定值」后的状态不对：' + JSON.stringify(after));
    const left = await settle(page, after.sub.x - 260, after.sub.y + 420);
    if (left.length) throw new Error('鼠标挪开后还有弹层：' + JSON.stringify(left));
    const clip = cropAround(union(after.seed.row, after.btn), { pad: 170, minW: 900, minH: 600 }, VP);
    return shot(page, clip, 'setup-seed-fixed', [{ kind: 'box', x: after.btn.x - 3, y: after.btn.y - 3, w: after.btn.w + 6, h: after.btn.h + 6, color: C.green }]);
  } },

  /** 第 16 步：分辨率选择器 的「宽高比」是 1:1 (Square)，百万像素 1.00，最下面一行 1024 × 1024 1.00 MP */
  'setup-resolution': { fresh: true, viewport: VP, async run(page) {
    await stageTemplate(page, { fit: false });
    await page.call('place', 1, ...SUB_ANCHOR);
    await page.call('nextFrame');
    const r = await rects(page, `({ node: ${N(RES)}, ar: ${W(RES, 'aspect_ratio')}, pv: ${W(RES, 'preview')}, value: P.widget(${RES}, 'aspect_ratio'), text: (P.nodeEl(${RES})?.innerText || '').replace(/\\s+/g, ' ') })`);
    if (!r.node || !r.ar?.row || !r.pv?.row) throw new Error('分辨率选择器 上没找到「宽高比」行：' + JSON.stringify(r));
    if (r.value !== '1:1 (Square)' || !/1:1 \(Square\)/.test(r.text)) throw new Error('宽高比不是 1:1 (Square)：' + JSON.stringify({ value: r.value, text: r.text }));
    await page.parkMouse(r.node.x - 80, r.node.y - 80);
    const clip = cropAround(r.node, { pad: 150, minW: 900, minH: 600 }, VP);
    return shot(page, clip, 'setup-resolution', [pinBeside(r.ar.row, '①', C.blue, 'left'), pinBeside(r.pv.row, '②', C.blue, 'left')]);
  } },

  /** 第 17–20 步：走模板浏览加载（和学习者一样），种子按钮选成「固定值」，点「运行」，进度条出来时截一张；跑完后把产物拖回画布截一张，
   *  再按产物生成输出目录的文件列表。产物是 output/Anima_0000N_.png（前缀 Anima 没有斜杠，直接落在输出目录下），和课文那张逐字节比过之后删掉 */
  'setup-running': { fresh: true, viewport: VP, async run(page) {
    await assertQueueEmpty();
    await loadTemplateViaBrowser(page);
    await hideOverlays(page);
    await page.call('rightPanel', false);
    await page.call('place', 0.7, [0, 130], [420, 150]);
    await page.call('nextFrame');
    await selectSeedMode(page, SUB, '固定值');
    // 面板收起后鼠标还停在附近会带出悬停提示，先在空白处点一下、挪开，再读状态
    const pre = await rects(page, `({ sub: ${N(SUB)} })`);
    await settle(page, pre.sub.x - 220, pre.sub.y + 560);
    const st = await rects(page, `({ mode: ${seedMode(SUB, KS_IN_SUB)}, seed: P.widget(${SUB}, 'seed'), prompt: P.widget(${SUB}, 'text'), ratio: P.widget(${RES}, 'aspect_ratio'), sub: ${N(SUB)}, run: P.domRect('button[data-testid=queue-button]'), counter: P.domRect('button[data-testid=queue-overlay-toggle]'), popups: P.overlays().length })`);
    if (st.mode !== 'fixed' || st.seed !== TPL_SEED || st.prompt !== TPL_PROMPT || st.ratio !== '1:1 (Square)' || st.popups) throw new Error('出图前的状态不对：' + JSON.stringify({ ...st, prompt: st.prompt?.slice(0, 40) }));
    await settle(page, st.sub.x - 200, st.sub.y + 500);
    await page.evaluate(`(() => { window.__shotProgress = 0; app.api.addEventListener('progress', ({ detail }) => { window.__shotProgress = (detail.value || 0) / (detail.max || 1); }); return true; })()`);
    const run = await clickRun(page);
    console.log(`\n  提交方式：${run.via === 'button' ? '点「运行」按钮' : 'graphToPrompt + /prompt'}`);
    lastPage = page;
    await waitProgress(page, 0.45);
    await assertOneActiveTask(page);
    const running = await shot(page, cropAround(union(st.run, st.counter, st.sub), { pad: 80, minW: 900, minH: 600 }, VP), 'setup-running');
    const entry = await waitHistory(run.before, 8 * 60 * 1000);
    const files = outputFiles(entry);
    const file = files[0];
    console.log(`\n  出图：${files.map((f) => `${f.subfolder}/${f.filename}`).join(', ')}`);
    const local = join(OUTPUT_DIR, ...(file.subfolder ? [file.subfolder.replace(/\\/g, '/')] : []), file.filename);
    const info = statSync(local);
    // 和课文里那张（figures-out/setup-first/，figures.py 用 9 节点 API 图出的）逐字节比像素
    const ref = readdirSync(join(ROOT, 'figures-out', 'setup-first')).filter((n) => /^setup-first_.*\.png$/.test(n)).sort()[0];
    const same = ref ? samePixels(join(ROOT, 'figures-out', 'setup-first', ref), local) : null;
    console.log(`\n  与课文那张（${ref || '没有 setup-first 源文件，没比'}）逐字节${same ? '相同' : '不同'}`);
    const extra = {};
    // 拖回画布用的副本：学习者第一次出的图叫 Anima_00001_.png，这台机器上序号早已往后排，所以复制到临时目录改成那个名字再拖
    const copy = dragCopy(local);
    try {
      extra['setup-png-restored'] = await dragPngBack(page, copy);
    } finally { rmSync(copy.dirWsl, { recursive: true, force: true }); }
    extra['setup-output-folder'] = await compose(page, listingHtml({
      title: '输出目录',
      intro: `保存图像 的文件名前缀是 <code style="font-family:Consolas,monospace;color:#ffd479;">Anima</code>（模板设好的，没有斜杠），所以图直接存进输出目录，文件名是 <code style="font-family:Consolas,monospace;color:#ffd479;">Anima_00001_.png</code>，再出一张序号加一。桌面版的输出目录默认在 <code style="font-family:Consolas,monospace;color:#ffd479;">%LOCALAPPDATA%\\Comfy-Desktop\\ComfyUI-Shared\\output\\</code>。`,
      crumbs: ['输出目录'],
      files: [{ name: 'Anima_00001_.png', size: info.size, mtimeMs: info.mtimeMs }],
    }), 1560);
    rmSync(local);
    console.log(`\n  产物 ${file.filename}（${(info.size / 1048576).toFixed(2)} MB）已删`);
    return { png: running, extra, same };
  } },

  // ================= 01-02 步骤图（手把手课文） =================
  // 起点是学习者照 01-01 存的 L0（l0All 的终值）。开头六张和「另存为」四张走真实路径：先把 L0.json 放进服务端的 workflows/（before 钩子 installL0，
  // 拍完 after 钩子删掉、核对列表），再像学习者一样点侧栏「工作流」、在标签页上点右键「另存为」、从模板浏览进子图、点面包屑退出来、关标签页时「仍然关闭」。
  // 静态画面用 l1Stage 摆；拖成输入口的两张用 CDP 真拖（drag 的 hook 在松手前截图）；整幅画布用 2800 宽的视口、scale 0.9（L1 有 2800 宽）。
  // 五张真出图（Turbo、Full、2:3、强度 0.8 / 0.7）走 Run 栏「运行」，产物 output/Anima/L1_0000N_.png，拍完删；Turbo / Full / 2:3 和参照逐字节比。

  /** 第 1 步：从模板浏览加载后的整幅画布（子图、分辨率选择器、保存图像、便签各框出） */
  'l1-template-loaded': { fresh: true, viewport: VP, before: installL0, after: removeL0, async run(page) {
    await openL0FromSidebar(page);
    await loadTemplateViaBrowser(page);
    await hideOverlays(page);
    await page.call('rightPanel', false);
    const fitRect = await page.call('fit', { x: 76, y: 100, w: VP[0] - 76 - 24, h: VP[1] - 130 }, 40, 1, true);
    await page.call('deselect');
    await page.parkMouse(700, 960);
    await page.call('nextFrame');
    const r = await rects(page, `({ sub: ${N(SUB)}, res: ${N(RES)}, save: P.nodeRect('46'), note: P.nodeRect('48'), tab: P.tabRect('${TPL_TAB}') })`);
    if (!r.sub || !r.res || !r.save || !r.note || !r.tab) throw new Error('模板加载后画布上不是四样东西：' + JSON.stringify(r));
    const box = (b, color) => ({ kind: 'box', x: b.x - 4, y: b.y - 4, w: b.w + 8, h: b.h + 8, color });
    return shot(page, innerClip(fitRect, VP), 'l1-template-loaded', [
      box(r.sub, C.blue), pinBeside(r.sub, '①', C.blue, 'right'),
      box(r.res, C.green), pin(r.res.x - 18, r.res.y - 18, '②', C.green),
      box(r.save, C.amber), pinBeside(r.save, '③', C.amber, 'right'),
      box(r.note, C.pink), pin(r.note.x - 18, r.note.y - 18, '④', C.pink),
      { kind: 'box', x: r.tab.x - 4, y: -1, w: r.tab.w + 8, h: 40, color: C.green },
    ]);
  } },

  /** 第 2 步：点子图底部的「进入子图」之后：子图内部 17 个节点、五个组，顶栏多出面包屑（真实点击） */
  'l1-subgraph-inside': { fresh: true, viewport: VP_L1, before: installL0, after: removeL0, async run(page) {
    await openL0FromSidebar(page);
    await loadTemplateViaBrowser(page);
    await enterSubgraphByButton(page);
    await hideOverlays(page);
    await page.call('rightPanel', false);
    // 按 17 个节点和五个组取景；左右两端负 id 的输入 / 输出节点离得很远（线伸出画面），不算进包围盒
    const r = await page.call('fit', { x: 76, y: 110, w: VP_L1[0] - 100, h: VP_L1[1] - 110 - 80 }, 40, 1, true, false);
    await page.call('deselect');
    await page.parkMouse(700, 1000);
    await page.call('nextFrame');
    const c = await rects(page, `({ crumb: P.rect(document.querySelector('[data-testid=subgraph-breadcrumb]')), root: P.domRect('[data-testid=subgraph-breadcrumb-item-root]'), groups: (app.extensionManager.workflow.activeSubgraph?.groups || []).map(g => g.title), nodes: app.extensionManager.workflow.activeSubgraph?._nodes.length })`);
    if (c.nodes !== 17 || c.groups.length !== 5 || !c.root) throw new Error('子图内部不对：' + JSON.stringify(c));
    console.log(`\n  子图里的五个组：${c.groups.join(' / ')}`);
    return shot(page, innerClip(r), 'l1-subgraph-inside', [pin(c.crumb.x - 18, c.crumb.y + c.crumb.h / 2 - 18, '①', C.blue)]);
  } },

  /** 第 3 步：同一张里，上一课搭的 8 个节点各标编号 */
  'l1-subgraph-l0-nodes': { fresh: true, viewport: VP_L1, before: installL0, after: removeL0, async run(page) {
    await openL0FromSidebar(page);
    await loadTemplateViaBrowser(page);
    await enterSubgraphByButton(page);
    await hideOverlays(page);
    await page.call('rightPanel', false);
    const fitRect = await page.call('fit', { x: 76, y: 110, w: VP_L1[0] - 100, h: VP_L1[1] - 110 - 80 }, 40, 1, true, false);
    await page.call('deselect');
    await page.parkMouse(700, 1000);
    await page.call('nextFrame');
    // 子图里的节点 id（官方模板 JSON）：UNet加载器 78、加载CLIP 71、加载VAE 72、CLIP Text Encode (Positive) 77、(Negative) 75、空Latent图像 74、K采样器 76、VAE解码 73
    const r = await rects(page, `([78, 71, 72, 77, 75, 74, 76, 73].map((id) => P.nodeRect(String(id))))`);
    if (r.some((b) => !b)) throw new Error('子图里没找齐上一课的 8 个节点：' + JSON.stringify(r));
    return shot(page, innerClip(fitRect), 'l1-subgraph-l0-nodes', r.map((b, i) => pin(b.x - 16, b.y - 16, '①②③④⑤⑥⑦⑧'[i], C.green)));
  } },

  /** 第 4 步：点面包屑第一段「image_anima_base_v1」之后回到外层（真实点击） */
  'l1-back-outer': { fresh: true, viewport: VP, before: installL0, after: removeL0, async run(page) {
    await openL0FromSidebar(page);
    await loadTemplateViaBrowser(page);
    await enterSubgraphByButton(page);
    await clickBreadcrumbRoot(page);
    await hideOverlays(page);
    await page.call('rightPanel', false);
    const fitRect = await page.call('fit', { x: 76, y: 100, w: VP[0] - 76 - 24, h: VP[1] - 130 }, 40, 1, true);
    await page.call('deselect');
    await page.parkMouse(700, 960);
    await page.call('nextFrame');
    const st = await rects(page, `({ sub: app.extensionManager.workflow.isSubgraphActive, nodes: app.graph._nodes.length, crumb: !!document.querySelector('[data-testid=subgraph-breadcrumb-item-root]')?.getBoundingClientRect().width })`);
    if (st.sub || st.nodes !== 4 || st.crumb) throw new Error('点面包屑后没回到外层：' + JSON.stringify(st));
    return shot(page, innerClip(fitRect, VP), 'l1-back-outer');
  } },

  /** 第 5 步：点模板标签页的 × 之后弹出的「保存更改？」对话框（载入时自动适配视图就算改过，所以一定会问） */
  'l1-close-dialog': { fresh: true, viewport: VP, before: installL0, after: removeL0, async run(page) {
    await openL0FromSidebar(page);
    await loadTemplateViaBrowser(page);
    const d = await closeTabForDialog(page, TPL_TAB);
    await page.parkMouse(800, 900);
    await page.call('nextFrame');
    return shot(page, cropAround(d.dlg, { pad: 160 }, VP), 'l1-close-dialog', [pinBeside(d.keep, '①', C.blue, 'left')]);
  } },

  /** 第 6 步：点「仍然关闭」之后，模板标签页没了，L0 的标签页还在 */
  'l1-tab-closed': { fresh: true, viewport: VP, before: installL0, after: removeL0, async run(page) {
    await openL0FromSidebar(page);
    await loadTemplateViaBrowser(page);
    const d = await closeTabForDialog(page, TPL_TAB);
    await page.click(d.keep.x + d.keep.w / 2, d.keep.y + d.keep.h / 2);
    await sleep(1200);
    await page.parkMouse(800, 600);
    const r = await rects(page, `({ tabs: P.tabs(), l0: P.tabRect('L0'), tpl: P.tabRect('${TPL_TAB}'), ov: P.overlays().map((o) => o.text.slice(0, 40)) })`);
    if (r.tpl || !r.l0 || r.ov.length) throw new Error('关掉模板标签页后的状态不对：' + JSON.stringify(r));
    console.log(`\n  关掉后的标签页：${r.tabs.join(' | ')}`);
    return shot(page, { x: 0, y: 0, width: 900, height: 260 }, 'l1-tab-closed', [{ kind: 'box', x: r.l0.x - 4, y: -1, w: r.l0.w + 8, h: 40, color: C.green }]);
  } },

  /** 第 7 步：点侧栏「工作流」，再点列表里的 L0（真实点击）：面板留着，L0 那一行框出，画布是上一课的 9 个节点 */
  'l1-open-l0': { fresh: true, viewport: VP_WIDE, before: installL0, after: removeL0, async run(page) {
    // 右侧面板先收起（tidy），再开侧栏「工作流」：面板开着时再收右侧面板会连带把侧栏面板藏掉
    await tidy(page);
    await openWorkflowPanel(page);
    await clickWorkflowRow(page, 'L0');
    await hideOverlays(page);
    await page.parkMouse(1500, 900);
    const r = await rects(page, `(() => { const b = P.bbox(false, false); b.y0 -= 30; return { row: P.workflowRow('L0'), panel: P.domRect('[data-testid=workflows-sidebar]'), all: P.rectOf(b), tabs: P.tabs(), active: app.extensionManager.workflow.activeWorkflow?.path, nodes: app.graph._nodes.length }; })()`);
    if (!/L0\.json$/.test(r.active || '') || r.nodes !== 9 || !r.row || !r.panel?.w) throw new Error('点列表里的 L0 后画布不是上一课的 9 个节点：' + JSON.stringify(r));
    console.log(`\n  标签页：${r.tabs.join(' | ')}`);
    // 从顶栏起到最下面的节点，右边到 保存图像（侧栏面板占满整个高度，只截到画布的下缘）
    return shot(page, { x: 0, y: 0, width: Math.min(VP_WIDE[0], Math.ceil(r.all.x + r.all.w + 60)), height: Math.ceil(r.all.y + r.all.h + 60) }, 'l1-open-l0', [
      { kind: 'box', x: r.row.x + 2, y: r.row.y + 2, w: r.row.w - 4, h: r.row.h - 4, color: C.amber },
      pin(r.row.x + r.row.w + 26, r.row.y + r.row.h / 2 - 18, '①', C.amber),
    ]);
  } },

  /** 第 8 步：在 L0 标签页上点右键弹出的菜单，「另存为」框出（Ctrl+S 在存过的工作流上是直接覆盖保存，不弹对话框） */
  'l1-save-as-menu': { fresh: true, viewport: VP, before: installL0, after: removeL0, async run(page) {
    await openL0FromSidebar(page);
    const m = await openTabMenu(page, 'L0');
    await page.parkMouse(m.tab.x + m.tab.w + 200, 60);
    await page.call('nextFrame');
    return shot(page, { x: 0, y: 0, width: 640, height: Math.ceil(m.menu.y + m.menu.h + 30) }, 'l1-save-as-menu', [
      { kind: 'box', x: m.tab.x - 4, y: -1, w: m.tab.w + 8, h: 40, color: C.blue },
      { kind: 'box', x: m.item.x + 2, y: m.item.y + 2, w: m.item.w - 4, h: m.item.h - 4, color: C.amber },
      pinBeside(m.item, '①', C.amber, 'right'),
    ]);
  } },

  /** 第 9 步：点「另存为」后弹出的「保存工作流」对话框，输入框预填 L0 且全选（只打开 → 截 → Escape） */
  'l1-save-dialog-l0': { fresh: true, viewport: VP, before: installL0, after: removeL0, async run(page) {
    await openL0FromSidebar(page);
    await openTabMenu(page, 'L0');
    await clickMenuItem(page, '^另存为$');
    const dlg = await page.call('waitOverlay', '^\\[role=dialog\\].*保存工作流', 5000);
    if (!dlg) throw new Error('点「另存为」后没有看到保存对话框：' + JSON.stringify(await page.call('overlays')));
    await page.parkMouse(800, 900);
    await page.call('wait', 500);
    const r = await rects(page, `(() => { const d = document.querySelector('[role=dialog]'); const i = d?.querySelector('input'); return { dlg: P.rect(d), input: P.rect(i), ok: P.rect(P.byText(/^确认$/, d)), value: i?.value, selected: i ? (i.selectionEnd - i.selectionStart) : 0 }; })()`);
    if (!r.input || !r.ok || r.value !== 'L0' || r.selected < 2) throw new Error('另存为的对话框不对：' + JSON.stringify(r));
    const png = await shot(page, cropAround(r.dlg, { pad: 160 }, VP), 'l1-save-dialog-l0', [pin(r.input.right - 24, r.input.y + r.input.h / 2, '①'), pin(r.ok.right - 24, r.ok.y + r.ok.h / 2, '②')]);
    await page.key('Escape');
    await sleep(700);
    await page.parkMouse(800, 600);
    const left = (await page.call('overlays')).filter((o) => o.text !== 'L0');
    if (left.length) throw new Error('Escape 后弹层没关干净：' + JSON.stringify(left));
    return png;
  } },

  /** 第 10 步：输入 L1 回车之后多出一个叫 L1 的标签页，L0 的还在；侧栏「工作流」里两个都在（真实的另存为，会写服务端 workflows/L1.json，拍完由 after 钩子删） */
  'l1-tab-l1': { fresh: true, viewport: VP_WIDE, before: installL0, after: removeL0, async run(page) {
    await openL0FromSidebar(page);
    await openTabMenu(page, 'L0');
    await clickMenuItem(page, '^另存为$');
    if (!(await page.call('waitOverlay', '^\\[role=dialog\\].*保存工作流', 5000))) throw new Error('没有保存对话框');
    await page.parkMouse(800, 900);
    await page.insertText('L1');
    await sleep(300);
    const value = await page.evaluate(`document.querySelector('[role=dialog] input')?.value`);
    if (value !== 'L1') throw new Error(`输入框里是「${value}」，不是 L1`);
    await page.key('Enter');
    await sleep(1500);
    await openWorkflowPanel(page);
    await hideOverlays(page);
    await page.parkMouse(1500, 900);
    const r = await rects(page, `({ tabs: P.tabs(), l0: P.tabRect('L0'), l1: P.tabRect('L1'), rowL0: P.workflowRow('L0'), rowL1: P.workflowRow('L1'), panel: P.domRect('[data-testid=workflows-sidebar]'), active: app.extensionManager.workflow.activeWorkflow?.path, nodes: app.graph._nodes.length, ov: P.overlays().map((o) => o.text.slice(0, 40)) })`);
    if (!/L1\.json$/.test(r.active || '') || r.nodes !== 9 || !r.l0 || !r.l1 || !r.rowL0 || !r.rowL1 || !r.panel?.w || r.ov.length) throw new Error('另存为 L1 之后的状态不对：' + JSON.stringify(r));
    const wf = await listWorkflows();
    if (!wf.includes('L1.json')) throw new Error('另存为后服务端 workflows/ 里没有 L1.json：' + JSON.stringify(wf));
    console.log(`\n  标签页：${r.tabs.join(' | ')}；workflows/：${wf.join(', ')}`);
    return shot(page, { x: 0, y: 0, width: 900, height: Math.ceil(r.rowL1.y + r.rowL1.h + 40) }, 'l1-tab-l1', [
      { kind: 'box', x: r.l1.x - 4, y: -1, w: r.l1.w + 8, h: 40, color: C.green },
      { kind: 'box', x: r.rowL0.x + 2, y: r.rowL0.y + 2, w: r.rowL0.w - 4, h: r.rowL0.h - 4, color: C.blue },
      { kind: 'box', x: r.rowL1.x + 2, y: r.rowL1.y + 2, w: r.rowL1.w - 4, h: r.rowL1.h - 4, color: C.green },
    ]);
  } },

  /** 第 11 步：保存图像 的文件名前缀改成 Anima/L1（L0 的布局，还没挪节点） */
  'l1-filename-prefix': { fresh: true, viewport: VP, async run(page) {
    const { r, clip } = await closeUp(page, l0All({ prompts: PROMPTS.negative, prefix: 'Anima/L1' }), 'L1', `{ save: ${N(33)}, prefix: ${W(33, 'filename_prefix')} }`, { anchor: ANCHOR_SAVE });
    return shot(page, clip, 'l1-filename-prefix', [rowPin(r.prefix, '①', C.green)]);
  } },

  /** 第 12 步：按住 Ctrl 依次点 K采样器、VAE解码、保存图像 的标题栏，三个一起选中（真实的点击：空白处左键拖动是挪画布，框选不出来） */
  'l1-select-sampler': { fresh: true, viewport: VP_WIDE, async run(page) {
    await page.call('load', l0All({ prompts: PROMPTS.negative, prefix: 'Anima/L1' }), 'L1');
    await hideOverlays(page);
    await page.call('rightPanel', false);
    await page.call('place', 1, ...ANCHOR);
    await page.call('deselect');
    await page.call('nextFrame');
    const t = await rects(page, `({ ks: P.titleRect(31), dec: P.titleRect(32), save: P.titleRect(33) })`);
    await page.click(t.ks.x + t.ks.w / 2, t.ks.y + t.ks.h / 2);
    await sleep(300);
    for (const [id, r0] of [[32, t.dec], [33, t.save]]) {
      // 选中之后节点会多一圈选中框，位置可能挪一两像素：每次点之前重新读标题的位置
      const r = await rects(page, `P.titleRect(${id})`) || r0;
      await page.mouse('mouseMoved', r.x + r.w / 2, r.y + r.h / 2);
      await page.mouse('mousePressed', r.x + r.w / 2, r.y + r.h / 2, { button: 'left', buttons: 1, clickCount: 1, modifiers: 2 });
      await sleep(40);
      await page.mouse('mouseReleased', r.x + r.w / 2, r.y + r.h / 2, { button: 'left', buttons: 0, clickCount: 1, modifiers: 2 });
      await sleep(300);
    }
    await page.parkMouse(1200, 900);
    await page.call('nextFrame');
    const sel = await page.evaluate(`JSON.stringify(Object.keys(app.canvas.selected_nodes || {}).map(Number).sort((a, b) => a - b))`);
    if (JSON.stringify(JSON.parse(sel)) !== JSON.stringify([31, 32, 33])) throw new Error(`Ctrl 点完选中的是 ${sel}，不是 31 / 32 / 33`);
    const r = await rects(page, `({ ks: ${N(31)}, dec: ${N(32)}, save: ${N(33)} })`);
    return shot(page, canvasClip(union(r.ks, r.dec, r.save)), 'l1-select-sampler', [
      pin(r.ks.x - 16, r.ks.y - 16, '①', C.blue), pin(r.dec.x - 16, r.dec.y - 16, '②', C.blue), pin(r.save.x - 16, r.save.y - 16, '③', C.blue),
    ]);
  } },

  /** 第 13 步：按住 K采样器 的标题栏往右拖之后，中间空出两个节点宽的地方 */
  'l1-canvas-room': { fresh: true, viewport: VP_L1, async run(page) {
    const wf = l1Stage({ upTo: null, moved: true });
    const r = await l1Canvas(page, wf, 'L1', `{ save: ${N(33)}, latent: ${N(30)} }`);
    return shot(page, l1Clip(r), 'l1-canvas-room', [label(r.latent.right + 260, r.latent.y + 40, '空出来的两列，后面放 LoRA、整数、浮点数、布尔值 和三个 切换', C.blue)]);
  } },

  /** 第 14 步：刚加上的 分辨率选择器（三栏，倍数藏着），右边 空Latent图像 */
  'l1-resolution-added': { fresh: true, viewport: VP, async run(page) {
    const wf = l1Stage({ upTo: 'rs', links: [], rsAdvanced: false, rsMultiple: 8 });
    const { r, clip } = await closeUp(page, wf, 'L1', `({ node: ${N(L1_ID.rs)}, ar: ${W(L1_ID.rs, 'aspect_ratio')}, pv: ${W(L1_ID.rs, 'megapixels')}, preview: P.domRect('[data-node-id="${L1_ID.rs}"] [data-widget-name="preview"]'), adv: P.domRect('[data-node-id="${L1_ID.rs}"] [data-testid=advanced-inputs-button]'), wo: ${S(`${L1_ID.rs}-out-0`)}, ho: ${S(`${L1_ID.rs}-out-1`)}, latent: ${N(30)} })`, { anchor: A_RS });
    const text = await page.evaluate(`document.querySelector('[data-node-id="${L1_ID.rs}"]').innerText.replace(/\\s+/g, ' ')`);
    if (!/1024 × 1024 1\.00 MP/.test(text) || /倍数/.test(text)) throw new Error('刚加上的分辨率选择器不对：' + text);
    const col = await slotColors(page, ['40-out-0', '40-out-1']);
    return shot(page, clip, 'l1-resolution-added', [
      ...rowPin(r.ar, '①'), ...rowPin(r.pv, '②'),
      { kind: 'box', x: r.preview.x - 2, y: r.preview.y - 2, w: r.preview.w + 4, h: r.preview.h + 4, color: C.blue }, pinBeside(r.preview, '③', C.blue, 'left'),
      pinNear(r.wo, -14, '④', col['40-out-0']), pinNear(r.ho, 14, '⑤', col['40-out-1']),
    ]);
  } },

  /** 第 15 步：点了「显示高级输入」之后多出一栏「倍数」，改成 16（官方模板的值） */
  'l1-resolution-multiple': { fresh: true, viewport: VP, async run(page) {
    const wf = l1Stage({ upTo: 'rs', links: [] });
    const { r, clip } = await closeUp(page, wf, 'L1', `({ node: ${N(L1_ID.rs)}, mult: ${W(L1_ID.rs, 'multiple')}, preview: P.domRect('[data-node-id="${L1_ID.rs}"] [data-widget-name="preview"]'), adv: P.domRect('[data-node-id="${L1_ID.rs}"] [data-testid=advanced-inputs-button]') })`, { anchor: A_RS });
    const text = await page.evaluate(`document.querySelector('[data-node-id="${L1_ID.rs}"]').innerText.replace(/\\s+/g, ' ')`);
    if (!/倍数/.test(text) || !/隐藏高级输入/.test(text) || !/1024 × 1024 1\.00 MP/.test(text)) throw new Error('显示高级输入之后的样子不对：' + text);
    return shot(page, clip, 'l1-resolution-multiple', [...rowPin(r.mult, '①', C.green), pinBeside(r.adv, '②', C.blue, 'right')]);
  } },

  /** 第 16 步：从「宽度」圆点拖到 空Latent图像 的「宽度」数字框上，停住时那一行左边亮起黄色圆点（真实拖动的中途截图）；松手后另存 l1-width-input */
  'l1-width-dragging': { fresh: true, viewport: VP, async run(page) {
    const wf = l1Stage({ upTo: 'rs', links: [] });
    const { r, clip } = await closeUp(page, wf, 'L1', `({ rs: ${N(L1_ID.rs)}, latent: ${N(30)}, wo: ${S(`${L1_ID.rs}-out-0`)}, w: ${W(30, 'width')} })`, { anchor: A_RS });
    let dragging = null;
    const clipW = { x: Math.min(clip.x, r.rs.x - 40), width: 0, y: clip.y, height: clip.height };
    clipW.width = Math.max(clip.width, r.latent.right + 40 - clipW.x);
    const during = await page.drag({ x: r.wo.x + 3, y: r.wo.y + 3 }, { x: r.w.ctrl.x + r.w.ctrl.w / 2, y: r.w.ctrl.y + r.w.ctrl.h / 2 }, {
      steps: 14, hold: 600,
      hook: async () => {
        const dot = await rects(page, `({ dot: P.slotRect('30', '30-in-0'), links: app.graph.links.size })`);
        if (!dot.dot || dot.dot.w < 4 || dot.links !== 9) throw new Error('拖动中宽度那一行左边没有亮起圆点：' + JSON.stringify(dot));
        dragging = await shot(page, clipW, 'l1-width-dragging', [dotPin(r.wo, '①', await page.call('slotColor', '40-out-0')), { kind: 'box', x: r.w.row.x - 2, y: r.w.row.y - 2, w: r.w.row.w + 4, h: r.w.row.h + 4, color: C.amber }, pinBeside(r.w.row, '②', C.amber, 'right')]);
      },
    });
    const links = await page.evaluate(`app.graph.links.size`);
    if (links !== 10) throw new Error(`松手后连线数是 ${links}，不是 10`);
    const after = await rects(page, `({ row: P.rect(P.nodeEl(30)?.querySelector('[data-widget-name="width"]')), inn: ${S('30-in-0')}, value: P.nodeEl(30)?.querySelector('[data-widget-name="width"] input')?.value ?? null })`);
    if (after.value !== null) throw new Error('松手后宽度还能填数字：' + JSON.stringify(after));
    await page.parkMouse(r.latent.x + 200, r.latent.bottom + 80);
    await page.call('nextFrame');
    const extra = { 'l1-width-input': await shot(page, clipW, 'l1-width-input', [dotPin(after.inn, '①', await page.call('slotColor', '30-in-0'), 'left')]) };
    return { png: dragging, extra };
  } },

  /** 第 17 步：高度也拖成输入口之后，两条线从 分辨率选择器 过来 */
  'l1-height-input': { fresh: true, viewport: VP, async run(page) {
    const wf = l1Stage({ upTo: 'rs', links: [10, 11] });
    const { r, clip } = await closeUp(page, wf, 'L1', `{ latent: ${N(30)}, rs: ${N(L1_ID.rs)} }`, { anchor: A_RS });
    return shot(page, clip, 'l1-height-input');
  } },

  /** 画幅选择器段末的整幅画布 */
  'l1-canvas-resolution': { fresh: true, viewport: VP_L1, async run(page) {
    const r = await l1Canvas(page, l1Stage({ upTo: 'rs', links: [10, 11] }), 'L1', `{ save: ${N(33)} }`);
    return shot(page, l1Clip(r), 'l1-canvas-resolution');
  } },

  /** 第 18 步：刚加上的 LoRA加载器，LoRA名称 已选 Turbo LoRA，模型强度 1.00 */
  'l1-lora-added': { fresh: true, viewport: VP, async run(page) {
    const wf = l1Stage({ upTo: 'lora', links: [10, 11] });
    const { r, clip } = await closeUp(page, wf, 'L1', `({ node: ${N(L1_ID.lora)}, name: ${W(L1_ID.lora, 'lora_name')}, str: ${W(L1_ID.lora, 'strength_model')}, mi: ${S(`${L1_ID.lora}-in-0`)}, mo: ${S(`${L1_ID.lora}-out-0`)} })`, { anchor: A_LORA });
    return shot(page, clip, 'l1-lora-added', [...rowPin(r.name, '①'), ...rowPin(r.str, '②'), dotPin(r.mi, '③', await page.call('slotColor', '41-in-0'), 'left'), dotPin(r.mo, '④', await page.call('slotColor', '41-out-0'))]);
  } },

  /** 第 19 步：刚加上的 切换：左边「为假时」「为真时」两个圆点，中间一个关着的「切换」开关，右边「输出」 */
  'l1-switch-added': { fresh: true, viewport: VP, async run(page) {
    const wf = l1Stage({ upTo: 'sw1', links: [10, 11] });
    const { r, clip } = await closeUp(page, wf, 'L1', `({ node: ${N(L1_ID.sw1)}, sw: P.domRect('[data-node-id="${L1_ID.sw1}"] button[role=switch]'), f: ${S(`${L1_ID.sw1}-in-0`)}, t: ${S(`${L1_ID.sw1}-in-1`)}, o: ${S(`${L1_ID.sw1}-out-0`)} })`, { anchor: [[1140, 10], [560, 200]] });
    if (!r.sw || !r.f || !r.t || !r.o) throw new Error('刚加上的切换不是「两个圆点 + 一个开关」：' + JSON.stringify(r));
    return shot(page, clip, 'l1-switch-added', [pinNear(r.f, -14, '①', C.blue, 'left'), pinNear(r.t, 14, '②', C.blue, 'left'), { kind: 'box', x: r.sw.x - 3, y: r.sw.y - 3, w: r.sw.w + 6, h: r.sw.h + 6, color: C.amber }, pinBeside(r.sw, '③', C.amber, 'right'), dotPin(r.o, '④', C.blue)]);
  } },

  /** 第 20–23 步：模型开关的四条线 */
  'l1-link-model-false': { fresh: true, viewport: VP_WIDE, async run(page) {
    return linkShot(page, 'l1-link-model-false', '10-out-0', `${L1_ID.sw1}-in-0`, 'MODEL', l1Stage({ upTo: 'sw1', links: [10, 11, 12] }), { anchor: [[-40, -20], [120, 150]], vw: VP_WIDE });
  } },
  'l1-link-model-lora': { fresh: true, viewport: VP, async run(page) {
    return linkShot(page, 'l1-link-model-lora', '10-out-0', `${L1_ID.lora}-in-0`, 'MODEL', l1Stage({ upTo: 'sw1', links: [10, 11, 12, 13] }), { anchor: [[-40, -20], [100, 150]] });
  } },
  'l1-link-lora-true': { fresh: true, viewport: VP, async run(page) {
    return linkShot(page, 'l1-link-lora-true', `${L1_ID.lora}-out-0`, `${L1_ID.sw1}-in-1`, 'MODEL', l1Stage({ upTo: 'sw1', links: [10, 11, 12, 13, 14] }), { anchor: A_LORA });
  } },
  /** 第 23 步：切换 的「输出」连到 K采样器 的「模型」，原来 UNet加载器 直连的那条自动被替换 */
  'l1-link-switch-model': { fresh: true, viewport: VP, async run(page) {
    return linkShot(page, 'l1-link-switch-model', `${L1_ID.sw1}-out-0`, '31-in-0', 'MODEL', l1Stage({ upTo: 'sw1', links: [10, 11, 12, 13, 14, 15] }), { anchor: [[1140, 20], [200, 200]] });
  } },

  /** 模型开关段末的整幅画布 */
  'l1-canvas-model-switch': { fresh: true, viewport: VP_L1, async run(page) {
    const r = await l1Canvas(page, l1Stage({ upTo: 'sw1', links: [10, 11, 12, 13, 14, 15] }), 'L1', `{ save: ${N(33)} }`);
    return shot(page, l1Clip(r), 'l1-canvas-model-switch');
  } },

  /** 第 24–27 步：四个数字节点放下、填好值 */
  'l1-int-30': { fresh: true, viewport: VP, async run(page) {
    const { r, clip } = await closeUp(page, l1Stage({ upTo: 'i30' }), 'L1', `({ node: ${N(L1_ID.i30)}, v: ${W(L1_ID.i30, 'value')}, o: ${S(`${L1_ID.i30}-out-0`)}, ctrl: P.domRect('[data-node-id="${L1_ID.i30}"] button[data-testid=value-control]') })`, { anchor: [[820, 150], [300, 300]] });
    return shot(page, clip, 'l1-int-30', [...rowPin(r.v, '①'), abovePin(r.ctrl, '③', C.blue), dotPin(r.o, '②', await page.call('slotColor', '43-out-0'))]);
  } },
  'l1-int-8': { fresh: true, viewport: VP, async run(page) {
    return closeUpShot(page, 'l1-int-8', l1Stage({ upTo: 'i8' }), [L1_ID.i30, L1_ID.i8], { anchor: [[820, 150], [300, 300]] });
  } },
  'l1-float-4': { fresh: true, viewport: VP, async run(page) {
    const { r, clip } = await closeUp(page, l1Stage({ upTo: 'f4' }), 'L1', `({ node: ${N(L1_ID.f4)}, v: ${W(L1_ID.f4, 'value')}, o: ${S(`${L1_ID.f4}-out-0`)}, i8: ${N(L1_ID.i8)} })`, { anchor: [[820, 270], [300, 150]] });
    return shot(page, clip, 'l1-float-4', [...rowPin(r.v, '①'), dotPin(r.o, '②', await page.call('slotColor', '45-out-0'))]);
  } },
  'l1-float-1': { fresh: true, viewport: VP, async run(page) {
    return closeUpShot(page, 'l1-float-1', l1Stage({ upTo: 'f1' }), [L1_ID.f4, L1_ID.f1], { anchor: [[820, 390], [300, 250]] });
  } },
  /** 第 28、29 步：第二个、第三个 切换放下 */
  'l1-switch-int-added': { fresh: true, viewport: VP, async run(page) {
    return closeUpShot(page, 'l1-switch-int-added', l1Stage({ upTo: 'sw2' }), [L1_ID.i30, L1_ID.i8, L1_ID.sw2, 31], { anchor: A_NUM, pad: 60 });
  } },
  'l1-switch-float-added': { fresh: true, viewport: VP, async run(page) {
    return closeUpShot(page, 'l1-switch-float-added', l1Stage({ upTo: 'sw3' }), [L1_ID.i30, L1_ID.i8, L1_ID.f4, L1_ID.f1, L1_ID.sw2, L1_ID.sw3], { anchor: A_NUM, pad: 60 });
  } },

  /** 第 30–35 步：步数与 cfg 的六条线 */
  'l1-link-30-false': { fresh: true, viewport: VP, async run(page) {
    return linkShot(page, 'l1-link-30-false', `${L1_ID.i30}-out-0`, `${L1_ID.sw2}-in-0`, 'INT', l1Stage({ upTo: 'sw3', links: l1LinksUpto(16) }), { anchor: A_NUM });
  } },
  'l1-link-8-true': { fresh: true, viewport: VP, async run(page) {
    return linkShot(page, 'l1-link-8-true', `${L1_ID.i8}-out-0`, `${L1_ID.sw2}-in-1`, 'INT', l1Stage({ upTo: 'sw3', links: l1LinksUpto(17) }), { anchor: A_NUM });
  } },
  'l1-link-switch-steps': { fresh: true, viewport: VP, async run(page) {
    return linkShot(page, 'l1-link-switch-steps', `${L1_ID.sw2}-out-0`, '31-in-5', 'INT', l1Stage({ upTo: 'sw3', links: l1LinksUpto(18) }), { anchor: A_NUM });
  } },
  'l1-link-4-false': { fresh: true, viewport: VP, async run(page) {
    return linkShot(page, 'l1-link-4-false', `${L1_ID.f4}-out-0`, `${L1_ID.sw3}-in-0`, 'FLOAT', l1Stage({ upTo: 'sw3', links: l1LinksUpto(19) }), { anchor: A_NUM });
  } },
  'l1-link-1-true': { fresh: true, viewport: VP, async run(page) {
    return linkShot(page, 'l1-link-1-true', `${L1_ID.f1}-out-0`, `${L1_ID.sw3}-in-1`, 'FLOAT', l1Stage({ upTo: 'sw3', links: l1LinksUpto(20) }), { anchor: A_NUM });
  } },
  'l1-link-switch-cfg': { fresh: true, viewport: VP, async run(page) {
    return linkShot(page, 'l1-link-switch-cfg', `${L1_ID.sw3}-out-0`, '31-in-6', 'FLOAT', l1Stage({ upTo: 'sw3', links: l1LinksUpto(21) }), { anchor: A_NUM });
  } },

  /** 步数与 CFG 段末的整幅画布 */
  'l1-canvas-steps-cfg': { fresh: true, viewport: VP_L1, async run(page) {
    const r = await l1Canvas(page, l1Stage({ upTo: 'sw3' }), 'L1', `{ save: ${N(33)} }`);
    return shot(page, l1Clip(r), 'l1-canvas-steps-cfg');
  } },

  /** 第 36 步：刚加上的 布尔值：一栏「值」、一个关着的开关、右边输出圆点 */
  'l1-bool-added': { fresh: true, viewport: VP, async run(page) {
    const { r, clip } = await closeUp(page, l1Stage({ upTo: 'bool', links: l1LinksUpto(15) }), 'L1', `({ node: ${N(L1_ID.bool)}, sw: P.domRect('[data-node-id="${L1_ID.bool}"] button[role=switch]'), o: ${S(`${L1_ID.bool}-out-0`)}, sw3: ${N(L1_ID.sw3)} })`, { anchor: A_BOOL, pad: 60 });
    return shot(page, clip, 'l1-bool-added', [{ kind: 'box', x: r.sw.x - 3, y: r.sw.y - 3, w: r.sw.w + 6, h: r.sw.h + 6, color: C.blue }, pinBeside(r.sw, '①', C.blue, 'right'), dotPin(r.o, '②', await page.call('slotColor', '49-out-0'))]);
  } },

  /** 第 37–39 步：布尔值 的线拖到三个 切换 的「切换」开关上，开关变成输入圆点（和第 16 步同一个办法） */
  'l1-link-bool-1': { fresh: true, viewport: VP_WIDE, async run(page) {
    const links = l1LinksUpto(22);
    return linkShot(page, 'l1-link-bool-1', `${L1_ID.bool}-out-0`, `${L1_ID.sw1}-in-2`, 'BOOLEAN', l1Stage({ upTo: 'bool', links }), { anchor: [[820, 30], [160, 110]], vw: VP_WIDE });
  } },
  'l1-link-bool-2': { fresh: true, viewport: VP, async run(page) {
    const links = l1LinksUpto(23);
    return linkShot(page, 'l1-link-bool-2', `${L1_ID.bool}-out-0`, `${L1_ID.sw2}-in-2`, 'BOOLEAN', l1Stage({ upTo: 'bool', links }), { anchor: [[820, 160], [160, 110]] });
  } },
  'l1-link-bool-3': { fresh: true, viewport: VP, async run(page) {
    return linkShot(page, 'l1-link-bool-3', `${L1_ID.bool}-out-0`, `${L1_ID.sw3}-in-2`, 'BOOLEAN', l1Stage({ upTo: 'bool' }), { anchor: [[820, 390], [160, 110]] });
  } },

  /** 总开关段末的整幅画布（L1 搭完的样子） */
  'l1-canvas-all': { fresh: true, viewport: VP_L1, async run(page) {
    const r = await l1Canvas(page, l1Stage({ upTo: 'bool' }), 'L1', `{ save: ${N(33)} }`);
    return shot(page, l1Clip(r), 'l1-canvas-all');
  } },

  /** 第 40 步：点一下 布尔值 的开关（真实点击），开关变成开着的样子 */
  'l1-turbo-on': { fresh: true, viewport: VP, async run(page) {
    return toggleBoolShot(page, 'l1-turbo-on', false);
  } },
  /** 第 41 步：出图前看一眼：Positive / Negative 的提示词、K采样器 的种子 42 和「固定值」，布尔值 开着 */
  'l1-prompts-check': { fresh: true, viewport: VP_L1, async run(page) {
    const r = await l1Canvas(page, l1Stage({ upTo: 'bool', bool: true }), 'L1', `{ save: ${N(33)}, ks: ${N(31)}, bool: ${N(L1_ID.bool)} }`);
    const st = await rects(page, `JSON.stringify({ seed: P.widget(31, 'seed'), mode: P.widget(31, 'control_after_generate'), bool: P.widget(${L1_ID.bool}, 'value'), pos: String(P.widget(20, 'text')).slice(0, 20), neg: P.widget(21, 'text') })`);
    const s = JSON.parse(st);
    if (s.seed !== 42 || s.mode !== 'fixed' || s.bool !== true || !s.pos.startsWith('masterpiece') || s.neg !== L0_NEGATIVE) throw new Error('出图前的状态不对：' + st);
    return shot(page, l1Clip(r), 'l1-prompts-check', [dotPin(r.bool, '①', await page.call('slotColor', '49-out-0'))]);
  } },
  /** 第 42–43 步：点「运行」真出图（Turbo：8 步），进度条出来时截一张；跑完把产物存成 l1-turbo-result，和参照逐字节比 */
  'l1-running-turbo': { fresh: true, viewport: VP_L1, async run(page) {
    return l1RunShot(page, 'l1-running-turbo', { bool: true }, { resultId: 'l1-turbo-result', ref: join(REFS_DIR, 'turbo.png') });
  } },
  /** 第 45 步：再点一下开关，关上 */
  'l1-turbo-off': { fresh: true, viewport: VP, async run(page) {
    return toggleBoolShot(page, 'l1-turbo-off', true);
  } },
  /** 第 46–47 步：关 Turbo 点「运行」（30 步），产物存成 l1-full-result */
  'l1-running-full': { fresh: true, viewport: VP_L1, async run(page) {
    return l1RunShot(page, 'l1-running-full', { bool: false }, { resultId: 'l1-full-result', ref: join(REFS_DIR, 'full.png'), minProgress: 0.45 });
  } },

  /** 第 49 步：搭完再开模板进子图，还是 17 个节点、五个组 */
  'l1-subgraph-again': { fresh: true, viewport: VP_L1, before: installL0, after: removeL0, async run(page) {
    await openL0FromSidebar(page);
    await loadTemplateViaBrowser(page);
    await enterSubgraphByButton(page);
    await hideOverlays(page);
    await page.call('rightPanel', false);
    const fitRect = await page.call('fit', { x: 76, y: 110, w: VP_L1[0] - 100, h: VP_L1[1] - 110 - 80 }, 40, 1, true, false);
    await page.call('deselect');
    await page.parkMouse(700, 1000);
    await page.call('nextFrame');
    const n = await page.evaluate(`app.extensionManager.workflow.activeSubgraph?._nodes.length`);
    if (n !== 17) throw new Error(`子图里是 ${n} 个节点`);
    return shot(page, innerClip(fitRect), 'l1-subgraph-again');
  } },
  /** 第 50 步：子图里 Settings (Full)、Settings (Turbo LoRA) 两组和三个 切换、布尔值，每个节点的值都标了出来 */
  'l1-subgraph-settings': { fresh: true, viewport: VP_L1, before: installL0, after: removeL0, async run(page) {
    await openL0FromSidebar(page);
    await loadTemplateViaBrowser(page);
    await enterSubgraphByButton(page);
    await hideOverlays(page);
    await page.call('rightPanel', false);
    // 官方模板里这一带的图坐标：x 1240–1910、y 50–1010；scale 1 放进 1100 高的视口
    await page.call('place', 0.98, [1240, 50], [160, 80]);
    await page.call('deselect');
    await page.parkMouse(2600, 1050);
    await page.call('nextFrame');
    // 子图里这一带的节点 id（官方模板 JSON）：Int (Steps) 79、Float (CFG) 86、Int (Steps) 81、Float (CFG) 88、LoRA 83、切换 84 / 85 / 87、布尔值 89
    const r = await rects(page, `({ i30: P.nodeRect('79'), f4: P.nodeRect('86'), i8: P.nodeRect('81'), f1: P.nodeRect('88'), lora: P.nodeRect('83'), sw1: P.nodeRect('84'), sw2: P.nodeRect('85'), sw3: P.nodeRect('87'), bool: P.nodeRect('89'), vals: [P.widget('79', 'value'), P.widget('86', 'value'), P.widget('81', 'value'), P.widget('88', 'value'), P.widget('83', 'strength_model'), P.widget('83', 'lora_name'), P.widget('89', 'value')] })`);
    if (Object.values(r).slice(0, 9).some((v) => v == null) || JSON.stringify(r.vals) !== JSON.stringify([30, 4, 8, 1, 1, TURBO_LORA, false])) throw new Error('子图里 Settings 两组的值不对：' + JSON.stringify(r.vals));
    const clip = cropAround(union(r.i30, r.f4, r.i8, r.f1, r.lora, r.sw1, r.sw2, r.sw3, r.bool), { pad: 50, minW: 900, minH: 600 }, VP_L1);
    return shot(page, clip, 'l1-subgraph-settings', [
      pin(r.i30.x - 16, r.i30.y - 16, '①', C.green), pin(r.f4.x - 16, r.f4.y - 16, '②', C.green), pin(r.i8.x - 16, r.i8.y - 16, '③', C.green), pin(r.f1.x - 16, r.f1.y - 16, '④', C.green),
      pin(r.lora.x - 16, r.lora.y - 16, '⑤', C.blue), pin(r.sw1.x - 16, r.sw1.y - 16, '⑥', C.amber), pin(r.sw2.x - 16, r.sw2.y - 16, '⑥', C.amber), pin(r.sw3.x - 16, r.sw3.y - 16, '⑥', C.amber),
      pin(r.bool.x - 16, r.bool.y - 16, '⑦', C.pink),
    ]);
  } },

  /** 第 51 步：练习前把 布尔值 的开关重新打开 */
  'l1-turbo-on-practice': { fresh: true, viewport: VP, async run(page) {
    return toggleBoolShot(page, 'l1-turbo-on-practice', false);
  } },
  /** 第 52 步：宽高比选 2:3 (Portrait Photo)、点「运行」：分辨率选择器 显示 832 × 1248，保存图像 里是一张竖图（两张近景左右拼）；
   *  产物和 figures.py 出的 l1-ratio-2-3 逐字节比 */
  'l1-ratio-2-3-result': { fresh: true, viewport: VP_L1, async run(page) {
    return l1RunShot(page, 'l1-ratio-2-3-result', { bool: true, ratio: '2:3 (Portrait Photo)' }, {
      resultId: null, progressId: null, ref: join(ROOT, 'figures-out', 'l1-ratio-2-3', 'l1-ratio-2-3_00001_.png'),
      after: async () => {
        await page.call('place', 0.9, [-400, 40], [160, 90]);
        await page.call('cleanUi'); await page.call('deselect'); await page.call('nextFrame');
        await page.parkMouse(1400, 1000);
        const rs = await rects(page, `({ node: ${N(L1_ID.rs)}, text: document.querySelector('[data-node-id="${L1_ID.rs}"]')?.innerText.replace(/\\s+/g, ' '), preview: P.domRect('[data-node-id="${L1_ID.rs}"] [data-widget-name="preview"]') })`);
        if (!rs.node || !rs.preview || !/832 × 1248/.test(rs.text)) throw new Error('宽高比 2:3 之后分辨率选择器没显示 832 × 1248：' + JSON.stringify(rs));
        console.log(`\n  分辨率选择器：${rs.text}`);
        const left = await shot(page, cropAround(rs.node, { pad: 70, minW: 520, minH: 600 }, VP_L1), 'l1-ratio-2-3-result', [{ kind: 'box', x: rs.preview.x - 2, y: rs.preview.y - 2, w: rs.preview.w + 4, h: rs.preview.h + 4, color: C.green }]);
        const save = await rects(page, `{ node: ${N(33)} }`);
        if (!save.node || save.node.h < 300) throw new Error('保存图像 里没有图：' + JSON.stringify(save));
        const right = await shot(page, cropAround(save.node, { pad: 70, minW: 520, minH: 600 }, VP_L1), 'l1-ratio-2-3-result');
        return stitchH([left, right], 24);
      },
    });
  } },
  /** 第 53、54 步：宽高比选回 1:1、模型强度 0.8 / 0.7 各出一张，产物存成 l1-lora-08 / l1-lora-07（和页尾 l1-lora-strength 的格子比个大概） */
  'l1-lora-08': { fresh: true, viewport: VP_L1, async run(page) {
    return l1RunShot(page, 'l1-lora-08', { bool: true, strength: 0.8 }, { resultId: 'l1-lora-08', composite: 'l1-lora-strength', cell: 1, progressId: null });
  } },
  'l1-lora-07': { fresh: true, viewport: VP_L1, async run(page) {
    return l1RunShot(page, 'l1-lora-07', { bool: true, strength: 0.7 }, { resultId: 'l1-lora-07', composite: 'l1-lora-strength', cell: 2, progressId: null });
  } },

  /** 第 55、56 步：站点上的实验记录本：生成扫描（模型 / LoRA（强度）1.0, 0.8, 0.7），再加 2:3 那一行和今日基线 */
  'l1-lab-log': { site: true, viewport: [1600, 1200], dpr: 1, async run(page) {
    await openSite(page);
    await labScan(page, 'model', '1.0, 0.8, 0.7');
    return captureLab(page, 'l1-lab-log');
  } },
  'l1-lab-log-rows': { site: true, viewport: [1600, 1200], dpr: 1, async run(page) {
    await openSite(page);
    await labScan(page, 'model', '1.0, 0.8, 0.7');
    await labFillRows(page, LAB_ROWS_L1);
    return captureLab(page, 'l1-lab-log-rows');
  } },
};

// ---------- 01-01 步骤图：弹层、出图、取景用到的辅助函数（上面的 l0-* 条目引用） ----------
const PLUS = 'button[aria-label="创建空白工作流"]';/** 页面自带的 Unsaved Workflow 之外再点一个「+」（第 1 步的动作）。点完把鼠标挪开，等它的悬停提示消失 */
async function clickPlus(page) {
  const p = await rects(page, `{ plus: P.center(${JSON.stringify(PLUS)}) }`);
  if (!p.plus) throw new Error('顶栏没找到「创建空白工作流」按钮');
  await page.click(p.plus.x, p.plus.y);
  await sleep(700);
  await page.parkMouse(800, 600);
  await sleep(500);
  return p.plus;
}
const TABC = { x: 0, y: 0, width: 900, height: 300 };
/** 双击画布空白处 → 搜索框；返回搜索框的信息（矩形、输入框、结果行） */
async function openSearch(page, at) {
  // 偶尔第一次双击没反应（多半是页面刚收拾完、还没接住事件）：没弹就再双击一次
  for (let attempt = 0; attempt < 3; attempt++) {
    await hideOverlays(page);
    await page.doubleClick(at.x, at.y);
    const hit = await page.call('waitOverlay', '搜索节点|添加节点', attempt === 2 ? 5000 : 1500);
    if (hit) return page.call('searchBox');
    await sleep(500);
  }
  const dbg = DEBUG ? await page.evaluate(`(() => { const el = document.elementFromPoint(${at.x}, ${at.y}); const chain = []; for (let e = el; e && chain.length < 6; e = e.parentElement) chain.push(e.tagName + '.' + String(e.className).slice(0, 50)); return { chain, hidden: (window.__shotHidden || []).map((e) => e.tagName + '.' + String(e.className).slice(0, 40)), popups: window.__shot.overlays().length }; })()`) : null;
  if (DEBUG) { writeFileSync('/tmp/l0-shots/dbg-search.png', await page.capture(null)); console.log(JSON.stringify(dbg)); }
  throw new Error('双击后没有搜索框：' + JSON.stringify(await page.call('overlays')));
}
/** 搜索框的裁剪：四周 60，右边只留 8——再往右是对话框旁边的节点预览卡，截一半更难看 */
const searchClip = (r) => ({ x: Math.round(r.x - 60), y: Math.round(r.y - 60), width: Math.round(r.w + 68), height: Math.round(r.h + 120) });
/** 第 2–3 步的真实保存：Ctrl+S → 输入框里全选着标签名，插入 L0 替换 → 回车（等于点「确认」）。写的是服务端的 workflows/L0.json，调用方负责删 */
async function saveAsL0(page) {
  await clickPlus(page);
  await page.key('s', { ctrl: true });
  const dlg = await page.call('waitOverlay', '^\\[role=dialog\\].*保存工作流', 5000);
  if (!dlg) throw new Error('Ctrl+S 后没有看到保存对话框：' + JSON.stringify(await page.call('overlays')));
  await page.parkMouse(800, 900);
  await page.insertText('L0');
  await sleep(300);
  const value = await page.evaluate(`document.querySelector('[role=dialog] input')?.value`);
  if (value !== 'L0') throw new Error(`输入框里是「${value}」，不是 L0`);
  await page.key('Enter');
  await sleep(1200);
  // 「+」的悬停提示会残留几百毫秒，不算弹层
  const left = (await page.call('overlays')).filter((o) => !/创建空白工作流/.test(o.text));
  if (left.length) throw new Error('回车后对话框没关：' + JSON.stringify(left));
}
/** 点种子框右边的按钮，等「自动更新该值」面板出现，返回面板和四项里匹配 re 的那一行（nodeId 默认是 L0 的 K采样器；00-01 传子图节点） */
async function openSeedMenu(page, nodeId = 31) {
  const b = await rects(page, `{ btn: ${valCtrl(nodeId)}, ks: ${N(nodeId)} }`);
  await page.click(b.btn.x + b.btn.w / 2, b.btn.y + b.btn.h / 2);
  const pop = await page.call('waitOverlay', '固定值.*递增值|递增值.*固定值', 4000);
  if (!pop) throw new Error('点按钮后没有看到「自动更新该值」面板：' + JSON.stringify(await page.call('overlays')));
  await page.parkMouse(b.ks.x - 80, b.ks.y + 320);
  return { btn: b.btn, ks: b.ks, popper: pop.rect };
}
const seedRow = (source) => `(() => { const w = document.querySelector('[data-reka-popper-content-wrapper]'); const el = [...(w?.querySelectorAll('label') || [])].find((e) => ${source}.test(e.innerText.trim())); return { row: P.rect(el), text: el?.innerText.trim().replace(/\\s+/g, ' ') }; })()`;
/** 种子按钮的模式（fixed / increment / decrement / randomize）。子图节点上没有这个控件，要读它里面 K采样器 的：传 innerId */
const seedMode = (nodeId = 31, innerId = null) => `P.widget(${nodeId}, 'control_after_generate'${innerId != null ? `, ${innerId}` : ''})`;
/** 面板开着时收起它：这个气泡不一定认 Escape，点一下面板外也行。返回还剩的弹层 */
async function closeSeedMenu(page) {
  const open = () => page.evaluate(`!!document.querySelector('[data-reka-popper-content-wrapper]')`);
  if (!(await open())) return [];
  await page.key('Escape'); await sleep(500);
  if (await open()) { await page.mouse('mouseMoved', 300, 820); await sleep(100); await page.click(300, 820); await sleep(500); }
  return page.call('overlays');
}
// ---- 真出图：走前端提交（点「运行」）。前缀 Anima/L0 的产物是 output/Anima/L0_00001_.png（斜杠前是子文件夹，后面是文件名开头） ----
const OUTPUT_DIR = process.env.COMFYUI_OUTPUT_DIR || '/mnt/d/Comfy-Desktop/ComfyUI-Shared/output';
const USER_DIR = process.env.COMFYUI_USER_DIR || '/mnt/d/Comfy-Desktop/ComfyUI-Installs/ComfyUI/ComfyUI/user/default';
const L0_DIR = join(OUTPUT_DIR, 'Anima');
const isL0 = (name) => /^L0_\d+_\.png$/.test(name);
/** 出图前：队列必须是空的；再清掉执行缓存（不卸模型）。同一张图刚跑过的话，全部节点命中缓存会瞬间完成、没有进度条，保存图像也不落盘 */
async function assertQueueEmpty() {
  const q = await (await fetch(`${COMFY}/queue`)).json();
  if (q.queue_running.length || q.queue_pending.length) throw new Error('队列不空，先等它跑完再出图');
  if (!existsSync(OUTPUT_DIR)) throw new Error(`找不到 ComfyUI 的输出目录 ${OUTPUT_DIR}（用 COMFYUI_OUTPUT_DIR 指定）：l0-output-folder 要按它列文件，先于出图检查`);
  await fetch(`${COMFY}/free`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ free_memory: true, unload_models: false }) });
}
/** 点 Run 栏的「运行」，确认进了队列；按钮没提交上去时退回 graphToPrompt + /prompt（提交的内容一样） */
async function clickRun(page) {
  const before = await historyIds();
  const b = await rects(page, `{ run: P.center('button[data-testid=queue-button]') }`);
  if (!b.run) throw new Error('Run 栏没找到「运行」按钮');
  await page.click(b.run.x, b.run.y);
  for (let i = 0; i < 20; i++) {
    await sleep(250);
    const q = await (await fetch(`${COMFY}/queue`)).json();
    if (q.queue_running.length || q.queue_pending.length) return { via: 'button', before };
  }
  console.log('\n  点「运行」5 秒后队列还是空的，改用 graphToPrompt + /prompt 提交（和按钮提交的内容一样）');
  await page.call('queue');
  return { via: 'api', before };
}
const outputFiles = (entry) => Object.values(entry.outputs).flatMap((o) => o.images || []);
/** 第 38–39 步：点「+」新建一张，再把 PNG 拖回画布。拖放走的也是 app.handleFile，这里直接调它；节点位置来自 PNG 里嵌的工作流 */
async function restorePng(page, file) {
  await page.call('cleanUi');
  await clickPlus(page);
  const n = await page.evaluate(`(async () => {
    const r = await app.api.fetchApi(${JSON.stringify(`/view?filename=${encodeURIComponent(file.filename)}&subfolder=${encodeURIComponent(file.subfolder)}&type=output`)});
    const f = new File([await r.blob()], ${JSON.stringify(file.filename)}, { type: 'image/png' });
    await app.handleFile(f);
    return app.graph._nodes.length;
  })()`);
  await sleep(1500);
  await page.call('cleanUi'); await page.call('rightPanel', false); await page.call('deselect');
  await page.call('place', 1, ...ANCHOR); await page.call('nextFrame');
  const r = await rects(page, `{ a: ${N(10)}, b: ${N(33)} }`);
  const links = await page.evaluate(`app.graph.links.size`);
  console.log(`\n  PNG 拖回画布：${n} 个节点、${links} 条线`);
  return shot(page, canvasClip(union(r.a, r.b)), 'l0-png-restored');
}
/** 文件列表拼页的公共部分：标题、一段说明、面包屑、一张表（名称 / 修改日期 / 类型 / 大小）。不是文件管理器的截图，按给定内容生成 */
function listingHtml({ title, intro, crumbs, files }) {
  const fmt = (bytes) => (bytes >= 1048576 ? `${(bytes / 1048576).toFixed(2)} MB` : `${(bytes / 1024).toFixed(0)} KB`);
  const p = (n) => String(n).padStart(2, '0');
  const stamp = (ms) => { const d = new Date(ms); return `${d.getFullYear()}/${p(d.getMonth() + 1)}/${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`; };
  const td = 'padding:12px 18px;border-bottom:1px solid #2a2a2e;';
  const rows = files.map((f) => `<tr>
    <td style="${td}"><svg width="30" height="30" viewBox="0 0 24 24" style="vertical-align:-8px;margin-right:12px;"><rect x="3" y="4" width="18" height="16" rx="2" fill="#6ea8fe"/><path fill="#fff" opacity=".9" d="M8.5 11a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3zM5 18l4.5-5 3 3 2.5-2.5L19 18z"/></svg><span style="font-size:23px;">${f.name}</span></td>
    <td style="${td}color:#a9a9b4;font-size:19px;">${stamp(f.mtimeMs)}</td>
    <td style="${td}color:#a9a9b4;font-size:19px;">${f.kind || 'PNG 图像'}</td>
    <td style="${td}color:#a9a9b4;font-size:19px;text-align:right;">${fmt(f.size)}</td></tr>`).join('');
  const th = 'padding:10px 18px;border-bottom:1px solid #2a2a2e;text-align:left;font-weight:400;color:#8f8f99;font-size:18px;';
  const crumb = (names, last) => `<div style="display:flex;align-items:center;gap:10px;padding:12px 18px;border:1px solid #333;border-bottom:none;border-radius:12px 12px 0 0;background:#1b1b1f;font-size:21px;color:#d6d6dd;">
      <svg width="24" height="24" viewBox="0 0 24 24"><path fill="#ffc46b" d="M10 4l2 2h8a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z"/></svg>
      <span>${names[0]}</span>${names.slice(1).map((n, i) => `<span style="color:#666;">›</span><span style="${i === names.length - 2 ? 'color:#fff;font-weight:700;' : ''}">${n}</span>`).join('')}</div>`;
  return `<!doctype html><html><body style="${COMPOSE_CSS}"><div id="root" style="padding:36px 40px;width:1560px;box-sizing:border-box;">
    <div style="font-size:30px;font-weight:700;margin:0 0 10px;">${title}</div>
    <div style="font-size:20px;color:#b5b5c0;margin:0 0 24px;line-height:1.6;">${intro}</div>
    ${crumbs ? crumb(crumbs, crumbs[crumbs.length - 1]) : ''}
    <table style="width:100%;border-collapse:collapse;border:1px solid #333;${crumbs ? 'border-radius:0 0 12px 12px;' : 'border-radius:12px;'}background:#1b1b1f;"><tr><th style="${th}">名称</th><th style="${th}">修改日期</th><th style="${th}">类型</th><th style="${th}text-align:right;">大小</th></tr>${rows}</table></div></body></html>`;
}
/** 输出目录 Anima 文件夹里以 L0 开头的文件（01-01 第 37 步） */
function dirListingHtml(files) {
  const code = 'font-family:Consolas,monospace;color:#ffd479;';
  return listingHtml({
    title: '输出目录下的 Anima 文件夹',
    intro: `保存图像 的文件名前缀写的是 <code style="${code}">Anima/L0</code>：斜杠前面是子文件夹，后面是文件名开头。所以图存进了输出目录的 Anima 文件夹，文件名是 <code style="${code}">L0_00001_.png</code>，再出一张序号加一。下面只列 L0 开头的文件。`,
    crumbs: ['输出目录', 'Anima'],
    files,
  });
}

// ---- 拼页与站点自己的页面 ----
/** 模板 A 的拆解图：提示词按组分段框出、标上组名；课文里的提示词是一行，这里只是排版分两排（row1 前半句：画得要多好，row2 后半句：画谁、穿什么、在哪） */
function promptBreakdownHtml() {
  const seg = ([name, color, words]) => `<div style="display:flex;flex-direction:column;align-items:flex-start;gap:6px;"><div style="font-size:17px;font-weight:700;color:${color};letter-spacing:.5px;">${name}</div><div style="font-family:Consolas,'Cascadia Mono',monospace;font-size:25px;line-height:1.3;color:#f2f2f5;background:${color}1f;border:2px solid ${color};border-radius:10px;padding:6px 12px;">${words}</div></div>`;
  const row = (groups) => `<div style="display:flex;flex-wrap:wrap;align-items:flex-end;gap:18px 22px;">${groups.map(seg).join('')}</div>`;
  const row1 = [['质量词', '#7ee2a8', 'masterpiece, best quality'], ['安全等级', '#6ea8fe', 'score_7, safe'], ['年代与分辨率', '#c9b3ff', 'newest, highres']];
  const row2 = [['人数', '#ffc46b', '1girl, solo'], ['外貌', '#ff9cf9', 'long black hair, amber eyes'], ['服饰', '#ff8f8f', 'white sailor dress, hair ribbon'], ['动作与构图', '#8fd3ff', 'standing, looking at viewer, gentle smile, upper body'], ['场景', '#b8e986', 'outdoors, cherry blossoms, wind, sunlight, depth of field']];
  return `<!doctype html><html><body style="${COMPOSE_CSS}"><div id="root" style="padding:40px 48px;width:1680px;box-sizing:border-box;">
    <div style="font-size:30px;font-weight:700;margin:0 0 6px;">模板 A 的提示词，按组分段</div>
    <div style="font-size:20px;color:#b5b5c0;margin:0 0 28px;line-height:1.6;">逗号隔开一组词。前半句说画得要多好，后半句说画谁、穿什么、在做什么、在哪。整段是一行，照原样贴进去。</div>
    <div style="display:flex;flex-direction:column;gap:30px;padding:30px 32px;border:1px solid #333;border-radius:14px;background:#1b1b1f;">${row(row1)}${row(row2)}</div>
  </div></body></html>`;
}

const SITE = process.env.SITE_URL_LOCAL || 'http://127.0.0.1:4322';
const LAB_URL = `${SITE}/anima-course/tools/lab-log/`;
/** 打开站点上的实验记录本，注入辅助函数，等 React 挂载好；开发模式的工具条藏掉。记录只存在这个临时配置目录的 localStorage 里 */
async function openSite(page) {
  // 上一张真出图的标签页算已修改，不关掉的话导航到站点会被 beforeunload 挡住（和 compose 一样先关）
  await closeWorkflowTabs(page);
  const loaded = page.waitForEvent('Page.loadEventFired', 30000).catch(() => null);
  await page.navigate(LAB_URL);
  await loaded;
  await page.evaluate(`localStorage.removeItem('anima:lab-log'); true`, { retries: 2, timeoutMs: 15000 });
  const reloaded = page.waitForEvent('Page.loadEventFired', 30000).catch(() => null);
  await page.navigate(LAB_URL);
  await reloaded;
  const t0 = Date.now();
  while (Date.now() - t0 < 30000) {
    if (await page.evaluate(`!!document.querySelector('.lab-scan select') && document.querySelectorAll('.lint-summary').length > 0`, { timeoutMs: 10000 }).catch(() => false)) break;
    await sleep(200);
  }
  await sleep(800);
  await page.evaluate(`(() => { document.querySelector('astro-dev-toolbar')?.remove(); const P = ${pageSource()}; window.__shot = P; return true; })()`);
  await page.send('Emulation.setFocusEmulationEnabled', { enabled: true });
}
/** 「生成扫描」：变量用上下方向键选到 variable（下拉默认在 cfg；选项顺序是 模型 / 提示词 / seed / 分辨率 / steps / cfg / …），取值填 values，点「生成扫描」 */
async function labScan(page, variable = 'seed', values = '11, 88, 23') {
  await page.evaluate(`document.querySelector('.lab-scan select').focus(); true`);
  const value = () => page.evaluate(`document.querySelector('.lab-scan select').value`);
  const at = (v) => VARIABLE_KEYS.indexOf(v);
  let variable0 = await value();
  for (let i = 0; i < 9 && variable0 !== variable; i++) {
    await page.key(at(variable) < at(variable0) ? 'ArrowUp' : 'ArrowDown');
    await sleep(150);
    variable0 = await value();
  }
  if (variable0 !== variable) {
    await page.evaluate(`(() => { const s = document.querySelector('.lab-scan select'); s.value = ${JSON.stringify(variable)}; s.dispatchEvent(new Event('change', { bubbles: true })); return true; })()`);
    await sleep(200);
    variable0 = await value();
  }
  if (variable0 !== variable) throw new Error(`变量没选到 ${variable}：${variable0}`);
  const ta = await rects(page, `{ ta: P.domRect('.lab-scan textarea') }`);
  await page.click(ta.ta.x + 30, ta.ta.y + 20);
  await page.insertText(values);
  await sleep(300);
  const btn = await rects(page, `{ btn: P.center(P.byText(/^生成扫描/, document.querySelector('.lab-scan'), 'button')) }`);
  if (!btn.btn) throw new Error('没找到「生成扫描」按钮');
  await page.click(btn.btn.x, btn.btn.y);
  await sleep(900);
  const rows = await page.evaluate(`document.querySelectorAll('.lab-table tbody tr').length`);
  if (rows !== values.split(',').length) throw new Error(`生成扫描后表里是 ${rows} 行，不是 ${values.split(',').length} 行`);
  await page.parkMouse(1000, 12);
}
/** 实验记录本里变量列的 aria-label（lib/lab-log.ts 的 COLUMNS） */
/** 「生成扫描」变量下拉的选项顺序（lib/lab-log.ts 的 VARIABLE_KEYS：COLUMNS 里 variable 为真的那几列） */
const VARIABLE_KEYS = ['model', 'prompt', 'seed', 'resolution', 'steps', 'cfg', 'sampler', 'denoise', 'other'];
const LAB_VARIABLE_LABEL = { model: '模型 / LoRA（强度）', prompt: '提示词（摘要）', seed: 'seed', resolution: '分辨率', steps: 'steps', cfg: 'cfg', sampler: '采样器 / 调度器', denoise: 'denoise', other: '其它变量' };
/** 把一个输入框的内容替换成 text：聚焦并全选（相当于点进去全选），再用 CDP 输入；写完读回核对，不对就重试 */
async function typeInto(page, sel, text) {
  for (let attempt = 0; attempt < 3; attempt++) {
    const ok = await page.evaluate(`(() => { const el = document.querySelector(${JSON.stringify(sel)}); if (!el) return false; el.scrollIntoView({ block: 'center', inline: 'center' }); el.focus(); el.select?.(); return true; })()`);
    if (!ok) throw new Error(`实验记录本里没找到 ${sel}`);
    await sleep(150);
    await page.insertText(text);
    await sleep(200);
    const value = await page.evaluate(`document.querySelector(${JSON.stringify(sel)})?.value`);
    if (value === text) return;
    console.log(`\n  ${sel} 写进去的是「${value}」，不是「${text}」，重试`);
  }
  throw new Error(`${sel} 写不进「${text}」`);
}
/** 「+ 新实验」加一行，四行的 目的 / 结论 / 文件名 手写（rows 里带别的变量列的也填），再点「+ 今日基线」。
 *  结论要写得下输入框的宽度（页面上那一栏不宽） */
const LAB_ROWS = [
  { purpose: '种子对构图的影响', result: '换了构图：人偏左', file: 'Anima/L0' },
  { purpose: '种子对构图的影响', result: '换了构图：正面近景', file: 'Anima/L0' },
  { purpose: '种子对构图的影响', result: '换了构图：侧面半身', file: 'Anima/L0' },
  { purpose: '模板 A 和模板 B 的差别', result: '更像动画截图，光更暖', file: 'Anima/L0', seed: '42', prompt: '模板 B' },
];
async function labFillRows(page, rows = LAB_ROWS, { baseline = true } = {}) {
  const clickToolbar = async (re) => {
    const b = await rects(page, `{ btn: P.center(P.byText(${re}, document.querySelector('.lint-toolbar'), 'button')) }`);
    if (!b.btn) throw new Error(`工具条上没找到 ${re}`);
    await page.click(b.btn.x, b.btn.y);
    await sleep(500);
  };
  await clickToolbar('/^\\+ 新实验$/');
  for (const [i, row] of rows.entries()) {
    const tr = `.lab-table tbody tr:nth-child(${i + 1})`;
    await typeInto(page, `${tr} input[aria-label="目的"]`, row.purpose);
    await typeInto(page, `${tr} input[aria-label="结论（好 / 坏 / 为什么）"]`, row.result);
    await typeInto(page, `${tr} input[aria-label="文件名或目录"]`, row.file);
    for (const [k, v] of Object.entries(row)) if (LAB_VARIABLE_LABEL[k]) await typeInto(page, `${tr} input[aria-label="${LAB_VARIABLE_LABEL[k]}"]`, v);
  }
  if (baseline) await clickToolbar('/^\\+ 今日基线$/');
  await sleep(500);
  const st = await page.evaluate(`({ rows: document.querySelectorAll('.lab-table tbody tr').length, baselines: document.querySelectorAll('[aria-labelledby="lab-baseline-h"] tbody tr').length, findings: [...document.querySelectorAll('.lint-finding')].map((e) => e.className + ' ' + e.innerText.slice(0, 40)), text: document.querySelector('.lint-summary')?.innerText.replace(/\\s+/g, ' ') })`);
  if (st.rows !== rows.length || st.baselines !== (baseline ? 1 : 0) || st.findings.length) throw new Error(`${rows.length} 行加今日基线后的状态不对：` + JSON.stringify(st));
  console.log(`\n  检查结果：${st.text}`);
}
/** 截实验记录本组件。记录表比页面容器（78rem）宽，页面里靠 .table-wrap 横向滚动；为了一次看全，截图时把容器放开到表格的实际宽度（caption 里要说明） */
async function captureLab(page, id) {
  const tw = await page.evaluate(`(() => {
    const s = document.createElement('style'); s.id = '__shot_wide';
    s.textContent = '.page { max-width: none !important; } .lint .table-wrap { overflow: visible !important; } .lint table { width: max-content !important; }';
    document.head.appendChild(s); window.scrollTo(0, 0);
    return document.querySelector('.lab-table')?.scrollWidth || 0;
  })()`);
  const vw = Math.max(1300, Math.ceil(tw) + 200);
  await page.viewport(vw, 1200, 1);
  await sleep(700);
  const m = await rects(page, `{ y: P.domRect('.lab').y, h: P.domRect('.lab').h }`);
  const vh = Math.min(2800, Math.ceil(m.y + m.h + 40));
  await page.viewport(vw, vh, 1);
  await sleep(600);
  await page.evaluate(`window.scrollTo(0, 0); true`);
  const r = await rects(page, `{ lab: P.domRect('.lab') }`);
  await page.parkMouse(Math.round(vw / 2), 12);
  const x = Math.max(0, r.lab.x - 24), y = Math.max(0, r.lab.y - 24);
  return page.capture({ x, y, width: Math.min(vw - x, r.lab.w + 48), height: Math.min(vh - y, r.lab.h + 48) }, id);
}

/** 练习：只改一个值再运行；截 K采样器 的参数栏和 保存图像 里新出的图（extraId：再加一张整幅画布） */async function rerunShot(page, id, values, { extraId, focus = [31, 33] } = {}) {
  await assertQueueEmpty();
  await stage(page, l0All(values), 'L0');
  await page.call('place', 1, ...ANCHOR);
  await page.call('nextFrame');
  const run = await clickRun(page);
  if (run.via !== 'button') console.log('\n  提交方式：graphToPrompt + /prompt');
  lastPage = page;
  const entry = await waitHistory(run.before, 8 * 60 * 1000);
  const files = outputFiles(entry);
  console.log(`\n  出图：${files.map((f) => `${f.subfolder}/${f.filename}`).join(', ')}`);
  await page.call('cleanUi'); await page.call('deselect'); await page.call('nextFrame');
  const r = await rects(page, `{ first: ${N(10)}, last: ${N(33)}, focus: [${focus.map((id) => N(id)).join(', ')}] }`);
  const png = await shot(page, cropAround(union(...r.focus), { pad: 80, minW: 900, minH: 600 }, VP_WIDE), id);
  const extra = {};
  if (extraId) extra[extraId] = await shot(page, canvasClip(union(r.first, r.last)), extraId);
  return { png, extra };
}
const KS_SEED = (seed) => [seed, 'fixed', 30, 4, 'euler', 'simple', 1];

// ---------- 00-01 步骤图（setup-*）的辅助函数 ----------
/** 官方模板 image_anima_base_v1 里的节点 id：子图、分辨率选择器 */
const SUB = 90, RES = 91;
/** 子图里的 K采样器（种子和「自动更新该值」模式真正所在的地方） */
const KS_IN_SUB = 76;
/** 从模板浏览里加载之后，标签页叫模板的文件名 */
const TPL_TAB = 'image_anima_base_v1';
const TPL_CARD = `[data-testid="template-workflow-${TPL_TAB}"]`;
const WAN_CARD = '[data-testid="template-workflow-video_wan_animate2"]';
const SIDE_SETTINGS = 'button[aria-label^="设置 (Ctrl"]';
const SIDE_TEMPLATES = 'button[aria-label="模板"]';
const NODES2_SWITCH = 'button[id="Comfy.VueNodes.Enabled"]';
/** 模板自带的种子（官方模板 JSON 里 K采样器 的值） */
const TPL_SEED = 755918130909406;
/** 课文第 13 步代码块里的全文：和模板里 positive_prompt 的一字不差，写成一行 */
const TPL_PROMPT = 'Anime monochrome cyberpunk front portrait, male figure, sleek skin with delicate mechanical lines, piercing glowing eyes, partial exposed metallic mecha components and light cables, sharp domineering cool style, textured anime brushwork, faint circuit background, high contrast chiaroscuro lighting, immersive cinematic shadows, ultra fine details, 8K high-def render, futuristic dystopian mood';
/** 学习者第一次加载模板时还没下的四个文件：三个模型 + 子图里 Turbo 开关用的 LoRA。各在哪个加载器的下拉列表里，见 hideModelsFromFrontend */
const MISSING_FILES = [['UNETLoader', 'unet_name', 'anima-base-v1.0.safetensors'], ['CLIPLoader', 'clip_name', 'qwen_3_06b_base.safetensors'], ['VAELoader', 'vae_name', 'qwen_image_vae.safetensors'], ['LoraLoaderModelOnly', 'lora_name', 'anima-turbo-lora-v0.2.safetensors']];
/** 视口里画布的区域：左侧栏 56 宽、标签栏 44 高之外，连同 Run 栏和右上角 */
const wholeCanvasClip = (vw, vh) => ({ x: 56, y: 44, width: vw - 56, height: vh - 44 });
/** 整幅画布的裁剪框（收紧版）：从左侧栏右缘 / 标签栏下缘起，到 P.fit 返回的节点包围盒再留 50（模板的四样东西、子图内部的 17 个节点都用它，底下不留一大块空画布） */
const innerClip = (fit, [vw, vh] = VP_L1) => {
  const x = Math.max(56, Math.floor(fit.x - 40));
  return { x, y: 44, width: Math.min(vw - x, Math.ceil(fit.w + 80)), height: clamp(Math.ceil(fit.y + fit.h + 50) - 44, 300, vh - 44) };
};
/** 子图近景的摆位：scale 1，子图左上角落在 (560, 150)；分辨率选择器 在它左下、保存图像 在右 */
const SUB_ANCHOR = [[0, 130], [560, 150]];
/** 两个官方仓库：模型卡（三个模型文件在 split_files 下的三个子文件夹里）和 LoRA 仓库（Turbo LoRA 在根目录；模型卡里没有 LoRA） */
const HF_BASE = 'https://huggingface.co/circlestone-labs/Anima';
const HF_LORAS = 'https://huggingface.co/circlestone-labs/Anima-Official-LoRAs';
/** 要下的四个文件各在哪：仓库地址、仓库内目录（空串是根目录）、文件名、列表上给它的一句话 */
const HF_FILES = [
  { base: HF_BASE, folder: 'split_files/diffusion_models', file: 'anima-base-v1.0.safetensors', tag: '主模型' },
  { base: HF_BASE, folder: 'split_files/text_encoders', file: 'qwen_3_06b_base.safetensors', tag: '文本编码器' },
  { base: HF_BASE, folder: 'split_files/vae', file: 'qwen_image_vae.safetensors', tag: 'VAE' },
  { base: HF_LORAS, folder: '', file: 'anima-turbo-lora-v0.2.safetensors', tag: 'Turbo LoRA，子图里 turbo_lora 用的' },
];

// ---- 第一次加载（缺模型）的复现：拦下 /object_info，把四个文件从加载器的下拉列表里拿掉 ----
/** 改 /object_info 的响应：四个加载器的下拉列表里去掉那四个文件名。前端按「下拉里没有这个值」判定缺模型，文件名还是真的 */
const hideModelsFromFrontend = (info) => {
  for (const [node, key, file] of MISSING_FILES) {
    const combo = info[node]?.input?.required?.[key];
    if (!Array.isArray(combo?.[0])) throw new Error(`/object_info 里没有 ${node}.${key} 的下拉列表`);
    combo[0] = combo[0].filter((name) => name !== file);
  }
};
/** FIGURES 的 before 钩子：fresh() 重新打开页面之前开始拦截 */
async function hideModels(page) {
  page.__stopIntercept = await page.interceptJson('*/object_info*', hideModelsFromFrontend);
}
/** FIGURES 的 after 钩子：撤掉拦截 */
async function restoreModels(page) {
  await page.__stopIntercept?.();
  page.__stopIntercept = null;
}
/** 摆一张模板加载后的画面（标签页叫 image_anima_base_v1，画布上四样东西放进画布区域）。
 *  keepToasts：留着顶部「发现 N 个问题」的提示条，并走快路（它只活四五秒，P.load 的几段等待加上等任务队列浮层挂载会把它耗掉） */
async function stageTemplate(page, { keepToasts = false, panel = false, fit = true } = {}) {
  const loaded = await page.call('load', await fetchTemplate(), TPL_TAB, keepToasts);
  if (keepToasts) await page.call('cleanUi', true);
  else await hideOverlays(page);
  await page.call('rightPanel', panel);
  if (fit) await page.call('fit', { x: 76, y: 100, w: VP[0] - 76 - 24, h: VP[1] - 130 }, 40, 1, true);
  await page.call('deselect');
  await page.call('nextFrame');
  return loaded;
}
/** 模板加载后页面上的几样东西：子图节点、它上面的「问题」角标、顶部的提示条、子图里四个加载器填的文件名 */
const templateRects = (page) => rects(page, `(() => {
  const n = P.nodeEl(${SUB});
  const badge = n ? [...n.querySelectorAll('span, div')].find((e) => e.children.length === 0 && (e.innerText || '').trim() === '问题') : null;
  // 提示条：从「查看详情」按钮往上找到同时写着「发现 N 个问题」的那一层（它的 class 名随版本变，不靠它）
  const detail = [...document.querySelectorAll('button')].find((e) => (e.innerText || '').trim() === '查看详情');
  let toast = detail; while (toast && !/发现\\s*\\d+\\s*个问题/.test((toast.innerText || '').replace(/\\s+/g, ' ')) && toast !== document.body) toast = toast.parentElement;
  if (toast === document.body || !detail) toast = null;
  return { sub: P.nodeRect(${SUB}), badge: P.rect(badge), toast: P.rect(toast), toastText: (toast?.innerText || '').trim().replace(/\\s+/g, ' ').slice(0, 80), missing: ['unet_name', 'clip_name', 'vae_name', 'lora_name'].map((name) => P.widget(${SUB}, name)), tabs: P.tabs() };
})()`);
/** 右侧面板的「问题」页：标签是否选中、面板文字、「下载」和「在画布上定位节点」按钮各几个 */
const templateIssuePage = `(() => {
  const tab = [...document.querySelectorAll('[role=tab]')].find((e) => e.innerText.trim() === '问题');
  let panel = tab; while (panel && panel.getBoundingClientRect().height < 400) panel = panel.parentElement;
  const labeled = (re) => [...(panel?.querySelectorAll('button[aria-label]') || [])].filter((e) => re.test(e.getAttribute('aria-label'))).length;
  return { tab: P.rect(tab), tabState: tab?.getAttribute('data-state'), panel: P.rect(panel), text: (panel?.innerText || '').trim().replace(/\\s+/g, ' ').slice(0, 900), downloadButtons: labeled(/^下载 /), locateButtons: labeled(/^在画布上定位节点$/) };
})()`;
/** 把辅助函数注入当前页面（导航到模型卡这类站外页面之后 window.__shot 就没了） */
async function inject(page) {
  await page.evaluate(`(() => { const P = ${pageSource()}; window.__shot = P; return true; })()`);
}

// ---- 侧栏按钮弹出的整屏对话框（设置页、模板浏览）----
/** 点侧栏的一个按钮（CDP 点击），等它弹出的对话框出现。返回对话框和搜索框的矩形 */
async function openSidebarDialog(page, buttonSel, dialogRe) {
  const b = await rects(page, `{ btn: P.center(${JSON.stringify(buttonSel)}) }`);
  if (!b.btn) throw new Error(`侧栏没找到按钮 ${buttonSel}`);
  await page.click(b.btn.x, b.btn.y);
  const dlg = await page.call('waitOverlay', dialogRe, 6000);
  if (!dlg) throw new Error(`点 ${buttonSel} 后没有弹出对话框：` + JSON.stringify(await page.call('overlays')));
  await page.parkMouse(b.btn.x + 300, b.btn.y - 200);
  const r = await rects(page, `({ dlg: P.rect([...document.querySelectorAll('[role=dialog]')].find((d) => d.getBoundingClientRect().width > 1000)), input: P.rect(document.querySelector('[role=dialog] input')) })`);
  if (!r.dlg || !r.input) throw new Error('对话框里没找到搜索框');
  return { dlg: { x: r.dlg.x, y: r.dlg.y, width: r.dlg.w, height: r.dlg.h }, input: r.input };
}
/** 在对话框的搜索框里输 text（CDP：点一下输入框再插字），等输入框里的值就是它 */
async function typeInDialogSearch(page, text) {
  const r = await rects(page, `({ input: P.rect(document.querySelector('[role=dialog] input')) })`);
  await page.click(r.input.x + r.input.w / 2, r.input.y + r.input.h / 2);
  await page.insertText(text);
  const t0 = Date.now();
  while (Date.now() - t0 < 5000) {
    const value = await page.evaluate(`document.querySelector('[role=dialog] input')?.value`);
    if (value === text) return value;
    await sleep(200);
  }
  throw new Error(`对话框搜索框里不是「${text}」`);
}

// ---- 设置页 ----
/** 只在页面里把「现代节点设计（Nodes 2.0）」的开关画成关着的样子（作者机器上它是开着的，而这是服务端设置，不能点）：
 *  加一条样式把轨道换成页面上另一个关着的开关的轨道色、滑块挪回左边。改 data-state 会被前端重新渲染时改回来，样式不会；resetUi 会撤掉它。
 *  要在搜索之前调：搜过之后页面上就没有别的关着的开关可参照了 */
async function styleNodes2SwitchOff(page) {
  const found = await page.evaluate(`(() => {
    const off = document.querySelector('button[role=switch][data-state=unchecked] > span');
    const track = off ? getComputedStyle(off).backgroundColor : 'rgb(63, 63, 70)';
    const st = document.createElement('style'); st.id = '__shot_nodes2_off';
    st.textContent = 'button[id="Comfy.VueNodes.Enabled"] > span { background: ' + track + ' !important; } button[id="Comfy.VueNodes.Enabled"] > span > span { transform: none !important; }';
    document.head.appendChild(st);
    return !!off;
  })()`);
  if (!found) console.log('\n  （设置页上没找到别的关着的开关，轨道色用了默认值）');
  await sleep(400);
  await page.call('nextFrame');
}
/** Escape 关掉设置页，确认弹层为空 */
async function closeSettings(page) {
  await page.key('Escape');
  await sleep(600);
  // 鼠标还停在「设置」上会带出它的悬停提示（“设置 (Ctrl + ,)”），挪开再查
  await page.parkMouse(800, 700);
  await sleep(300);
  const left = (await page.call('overlays')).filter((o) => !/^设置 \(Ctrl/.test(o.text));
  if (left.length) throw new Error('Escape 后设置页没关：' + JSON.stringify(left));
}

// ---- 模板浏览 ----
/** 在模板浏览的搜索框里输 text（CDP），等 Anima Base v1 那张卡出现。返回搜索框、那张卡、Wan Animate 那张卡的矩形 */
async function searchTemplates(page, text) {
  await typeInDialogSearch(page, text);
  // 等那张卡出现（弹层文字摘要只有前 160 字，等不到它）
  const t0 = Date.now();
  while (!(await page.evaluate(`!!document.querySelector(${JSON.stringify(TPL_CARD)})`, { timeoutMs: 10000 }).catch(() => false))) {
    if (Date.now() - t0 > 8000) throw new Error(`搜索框里输「${text}」后没有看到 Anima Base v1：` + JSON.stringify((await page.call('overlays')).map((o) => o.text.slice(0, 80))));
    await sleep(300);
  }
  await sleep(600);
  const c = await rects(page, `({ input: P.rect(document.querySelector('[role=dialog] input')), card: P.domRect(${JSON.stringify(TPL_CARD)}), cardText: (document.querySelector(${JSON.stringify(TPL_CARD)})?.innerText || '').trim().replace(/\\s+/g, ' '), wan: P.domRect(${JSON.stringify(WAN_CARD)}), wanText: (document.querySelector(${JSON.stringify(WAN_CARD)})?.innerText || '').trim().replace(/\\s+/g, ' '), cards: [...document.querySelectorAll('[data-testid^="template-workflow-"]')].map((e) => (e.innerText || '').trim().replace(/\\s+/g, ' ').slice(0, 30)) })`);
  if (!c.card || !/Anima Base v1/.test(c.cardText)) throw new Error('结果里没有 Anima Base v1 那张卡：' + JSON.stringify(c.cards));
  if (!c.wan || !/Wan Animate/.test(c.wanText)) throw new Error('结果里没有混进 Wan Animate：' + JSON.stringify(c.cards));
  return c;
}
/** 关掉模板浏览对话框：Escape；还开着就点「关闭对话框」 */
async function closeTemplates(page) {
  await page.key('Escape');
  await sleep(600);
  await page.parkMouse(800, 700);
  await sleep(300);
  // 「模板」按钮的悬停提示会残留几百毫秒，不算弹层
  const left = (await page.call('overlays')).filter((o) => o.text !== '模板');
  if (left.length) throw new Error('模板浏览对话框没关干净：' + JSON.stringify(left));
}
/** 和学习者一样从模板浏览里加载 Anima Base v1：点「模板」→ 搜 Anima → 点那张卡。页面自带的 Unsaved Workflow 标签页留着（学习者那里也在） */
async function loadTemplateViaBrowser(page) {
  await openSidebarDialog(page, SIDE_TEMPLATES, '^\\[role=dialog\\].*所有模板');
  await searchTemplates(page, 'Anima');
  const c = await rects(page, `{ card: P.center(${JSON.stringify(TPL_CARD)}) }`);
  await page.click(c.card.x, c.card.y);
  let tabs = [];
  for (let i = 0; i < 30; i++) {
    await sleep(500);
    tabs = await page.call('tabs');
    if (tabs.includes(TPL_TAB) && (await page.evaluate(`app.graph._nodes.length`)) === 4) break;
  }
  if (!tabs.includes(TPL_TAB)) throw new Error('点那张卡之后没有加载模板：' + JSON.stringify(tabs));
  await sleep(1000);
  const left = (await page.call('overlays')).filter((o) => !/个问题/.test(o.text));
  if (left.length) throw new Error('加载后还有弹层：' + JSON.stringify(left));
  return tabs;
}
/** 在种子按钮的「自动更新该值」面板里点一项（固定值 / 递增值 / 递减值 / 随机值），再把面板收起 */
async function selectSeedMode(page, nodeId, name) {
  await openSeedMenu(page, nodeId);
  const row = await rects(page, seedRow(`/^${name}/`));
  if (!row.row) throw new Error(`面板里没有「${name}」`);
  await page.click(row.row.x + row.row.w / 2, row.row.y + row.row.h / 2);
  await sleep(700);
  await closeSeedMenu(page);
}

// ---- 模型卡页面与目录树（拼页） ----
/** 仓库文件列表的截图：从面包屑那一行起到列表底部，要下的那一行框出、下载图标旁一个小箭头。
 *  loc = { base, folder, file }：folder 是仓库内目录（split_files/diffusion_models），空串是根目录。
 *  页面 20 秒没载入就再导一次（模型卡在境外，偶尔卡） */
async function shotHfFolder(page, { base, folder, file }) {
  const hasRow = () => page.evaluate(`document.readyState === 'complete' && [...document.querySelectorAll('li')].some((li) => (li.innerText || '').trim().startsWith(${JSON.stringify(file)}) && li.getBoundingClientRect().height < 80)`, { timeoutMs: 10000 }).catch(() => false);
  const url = `${base}/tree/main${folder ? '/' + folder : ''}`;
  // 面包屑那一行：子文件夹写的是最末一级目录名，仓库根目录写的是仓库名
  const crumb = folder.split('/').pop() || new URL(base).pathname.split('/').pop();
  const shotId = `setup-download-files-${folder.split('/').pop() || 'root'}`;
  // 上一张（setup-missing）点过「查看详情」的标签页算已修改，不关掉的话导航到站外会被 beforeunload 挡住
  await closeWorkflowTabs(page);
  let ok = false;
  for (let attempt = 0; attempt < 2 && !ok; attempt++) {
    const loaded = page.waitForEvent('Page.loadEventFired', 30000).catch(() => null);
    await page.navigate(url);
    await Promise.race([loaded, sleep(20000)]);
    const t0 = Date.now();
    while (!(ok = await hasRow()) && Date.now() - t0 < 20000) await sleep(400);
    if (!ok) console.log(`\n  （模型卡 ${crumb} 20 秒没载入${attempt ? '' : '，再导一次'}）`);
  }
  if (!ok) throw new Error(`仓库页面没载入 ${crumb}（${url}）`);
  await inject(page);
  await sleep(1500);
  const r = await rects(page, `(() => {
    const row = [...document.querySelectorAll('li')].find((li) => (li.innerText || '').trim().startsWith(${JSON.stringify(file)}) && li.getBoundingClientRect().height < 80);
    const dl = row?.querySelector('a[href*="/resolve/main/"][href$="download=true"], a[download], button[aria-label*=ownload]');
    const head = [...document.querySelectorAll('header')].find((h) => (h.innerText || '').includes(${JSON.stringify(crumb)}));
    const list = row?.parentElement;
    return { row: P.rect(row), dl: P.rect(dl), head: P.rect(head), list: P.rect(list), text: (row?.innerText || '').replace(/\\s+/g, ' ').slice(0, 120), vw: innerWidth };
  })()`);
  if (!r.row || !r.head || !r.list) throw new Error(`仓库 ${crumb} 的列表里没找到 ${file}：` + JSON.stringify(r));
  console.log(`\n  ${crumb}: ${r.text}`);
  const clip = { x: r.head.x, y: r.head.y - 4, width: r.head.w, height: r.list.bottom - r.head.y + 8 };
  return shot(page, clip, shotId, [
    { kind: 'box', x: r.row.x + 2, y: r.row.y + 2, w: r.row.w - 4, h: r.row.h - 4, color: C.amber },
    // 下载图标右边紧挨着提交信息那一栏，放大块标签会盖住字；用一个小箭头圆点
    pinBeside(r.dl, '⬇', C.amber, 'right'),
  ]);
}
/** 四张列表拼成一页（浅色，像网页）：三个模型文件在模型卡的子文件夹里，Turbo LoRA 在另一个仓库的根目录 */
function hfFilesHtml(panels) {
  const img = (png, w) => `<img src="data:image/png;base64,${png.toString('base64')}" style="display:block;width:${w}px;height:auto;border:1px solid #d0d0d8;border-radius:10px;">`;
  const cap = (t) => `<div style="font-size:20px;color:#333;margin:16px 0 8px;font-weight:700;">${t}</div>`;
  const repo = (base) => base.split('/').pop();
  const where = (p) => (p.folder ? `${repo(p.base)} › ${p.folder.replaceAll('/', ' › ')}：下载 ${p.file}（${p.tag}）` : `${repo(p.base)}（根目录）：下载 ${p.file}（${p.tag}）`);
  return `<!doctype html><html><body style="margin:0;background:#fff;color:#111;font-family:'Microsoft YaHei','PingFang SC',system-ui,sans-serif;"><div id="root" style="padding:32px 36px;width:1320px;box-sizing:border-box;">
    <div style="font-size:30px;font-weight:700;margin:0 0 8px;">两个官方仓库的文件列表：要下的四个文件各在哪一行</div>
    <div style="font-size:20px;color:#444;margin:0 0 12px;line-height:1.6;">三个模型文件在模型卡 huggingface.co/circlestone-labs/Anima：点「Files and versions」，进 <code>split_files</code>，再进下面三个文件夹。第四个在另一个官方仓库 circlestone-labs/Anima-Official-LoRAs，打开就是文件列表。每一行右边的下载图标（箭头标出）就是下载，框出的是要下的那一个；diffusion_models 里别的版本（aesthetic、preview、turbo）和 LoRA 仓库里的 v0.1、anima-rl 都不要。</div>
    ${panels.map((p) => `${cap(where(p))}${img(p.png, 1248)}`).join('\n')}
  </div></body></html>`;
}
/** 模型目录的目录树（示意图，不是截图）：ComfyUI-Shared\models 下四个文件夹各放哪个文件 */
function modelDirsHtml() {
  const mono = `font-family:Consolas,'Cascadia Mono',monospace;`;
  const code = `${mono}color:#ffd479;`;
  const folder = (name) => `<span style="color:#ffc46b;">📁</span> <span style="${mono}font-size:26px;color:#f2f2f5;">${name}</span>`;
  const file = (name, tag, color) => `<span style="color:#cfcfd8;">└─</span> <span style="color:#a9a9b4;">📄</span> <span style="${mono}font-size:26px;color:${color};background:${color}1f;border:2px solid ${color};border-radius:8px;padding:2px 10px;white-space:nowrap;">${name}</span> <span style="font-size:22px;color:#d6d6dd;margin-left:22px;">${tag}</span>`;
  const line = (html, pad = 0) => `<div style="display:flex;align-items:center;gap:14px;padding:9px 0 9px ${pad}px;">${html}</div>`;
  return `<!doctype html><html><body style="${COMPOSE_CSS}"><div id="root" style="padding:36px 40px;width:1320px;box-sizing:border-box;">
    <div style="font-size:30px;font-weight:700;margin:0 0 10px;">模型目录：ComfyUI-Shared\\models 下各放哪个文件</div>
    <div style="font-size:20px;color:#b5b5c0;margin:0 0 22px;line-height:1.6;">桌面版默认在 <code style="${code}">%LOCALAPPDATA%\\Comfy-Desktop\\ComfyUI-Shared\\models\\</code>；装的时候改过位置，就在你选的那个目录里的 <code style="${code}">ComfyUI-Shared\\models\\</code>。把下载文件夹里的四个文件各挪进下面的文件夹。这是画出来的示意图，不是截图。</div>
    <div style="display:flex;align-items:center;gap:10px;padding:12px 18px;border:1px solid #333;border-radius:12px 12px 0 0;background:#1b1b1f;font-size:21px;color:#d6d6dd;">
      <svg width="24" height="24" viewBox="0 0 24 24"><path fill="#ffc46b" d="M10 4l2 2h8a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z"/></svg>
      <span>ComfyUI-Shared</span><span style="color:#666;">›</span><span style="color:#fff;font-weight:700;">models</span>
    </div>
    <div style="border:1px solid #333;border-top:none;border-radius:0 0 12px 12px;background:#1b1b1f;padding:10px 24px 16px;">
      ${line(folder('diffusion_models'))}${line(file('anima-base-v1.0.safetensors', '主模型，负责画画', C.blue), 44)}
      ${line(folder('text_encoders'))}${line(file('qwen_3_06b_base.safetensors', '文本编码器，负责读提示词', C.green), 44)}
      ${line(folder('vae'))}${line(file('qwen_image_vae.safetensors', 'VAE，在压缩小图和能看的图之间转换', C.pink), 44)}
      ${line(folder('loras'))}${line(file('anima-turbo-lora-v0.2.safetensors', 'LoRA，子图里 Turbo 开关用的；不开开关，但文件要在', C.amber), 44)}
    </div>
    <div style="font-size:20px;color:#b5b5c0;margin:22px 0 0;line-height:1.6;">三个文件不放 <code style="${code}">checkpoints</code>：Anima 是拆分模型，三个文件各有各的文件夹和加载器。</div>
  </div></body></html>`;
}

// ---- 真出图：等进度、比像素、把产物拖回画布 ----
/** 等这次运行的采样进度走到 min（0–1）以上再返回：刚开跑时节点顶部那条蓝条只有几个像素宽 */
async function waitProgress(page, min) {
  const t0 = Date.now();
  while (Date.now() - t0 < 180000 && (await page.evaluate(`window.__shotProgress`)) < min) await sleep(150);
  return page.evaluate(`window.__shotProgress`);
}
/** Run 栏此刻显示「1 个活动任务」 */
async function assertOneActiveTask(page) {
  const text = await page.evaluate(`document.querySelector('button[data-testid=queue-overlay-toggle]')?.innerText || ''`);
  if (!/1 个活动任务/.test(text)) throw new Error(`Run 栏没显示「1 个活动任务」：「${text.replace(/\s+/g, ' ')}」`);
}
/** 解一张 8 位 RGB / RGBA、非隔行的 PNG，返回像素缓冲（只给 samePixels 比对用，别的格式直接报错） */
function decodePng(buf) {
  let p = 8, w, h, depth, color, interlace;
  const idat = [];
  while (p < buf.length) {
    const len = buf.readUInt32BE(p), type = buf.toString('latin1', p + 4, p + 8), data = buf.subarray(p + 8, p + 8 + len);
    if (type === 'IHDR') { w = data.readUInt32BE(0); h = data.readUInt32BE(4); depth = data[8]; color = data[9]; interlace = data[12]; }
    if (type === 'IDAT') idat.push(data);
    p += 12 + len;
  }
  const bpp = color === 6 ? 4 : color === 2 ? 3 : 0;
  if (!bpp || depth !== 8 || interlace !== 0) throw new Error('只支持 8 位 RGB / RGBA、非隔行的 PNG');
  const raw = inflateSync(Buffer.concat(idat));
  const stride = w * bpp, out = Buffer.alloc(h * stride), zero = Buffer.alloc(stride);
  for (let y = 0; y < h; y++) {
    const f = raw[y * (stride + 1)], line = raw.subarray(y * (stride + 1) + 1, (y + 1) * (stride + 1));
    const prev = y ? out.subarray((y - 1) * stride, y * stride) : zero, cur = out.subarray(y * stride, (y + 1) * stride);
    for (let i = 0; i < stride; i++) {
      const a = i >= bpp ? cur[i - bpp] : 0, b = prev[i], c = i >= bpp ? prev[i - bpp] : 0;
      let v = line[i];
      if (f === 1) v += a; else if (f === 2) v += b; else if (f === 3) v += (a + b) >> 1;
      else if (f === 4) { const pa = Math.abs(b - c), pb = Math.abs(a - c), pc = Math.abs(a + b - 2 * c); v += pa <= pb && pa <= pc ? a : pb <= pc ? b : c; }
      cur[i] = v & 255;
    }
  }
  return { w, h, bpp, data: out };
}
/** 两张 PNG 的像素是否逐字节相同（尺寸、通道数不同直接算不同；办法同票 04，那里用的是 sharp） */
function samePixels(fileA, fileB) {
  try {
    const a = decodePng(readFileSync(fileA)), b = decodePng(readFileSync(fileB));
    return a.w === b.w && a.h === b.h && a.bpp === b.bpp && a.data.equals(b.data);
  } catch (e) {
    console.log(`\n  （像素比对没做成：${e.message}）`);
    return null;
  }
}
/** 把产物复制到 Windows 临时目录、改成学习者第一次出图的文件名 Anima_00001_.png（拖放事件带的是浏览器所在机器上的路径，标签页名跟着文件名走） */
function dragCopy(file) {
  const winTemp = execSync('cmd.exe /c echo %TEMP%', { encoding: 'utf8', cwd: '/mnt/c' }).trim();
  const dirWin = `${winTemp}\\anima-course-shots-drag`;
  const dirWsl = winToWsl(dirWin);
  mkdirSync(dirWsl, { recursive: true });
  const name = 'Anima_00001_.png';
  copyFileSync(file, join(dirWsl, name));
  return { winPath: `${dirWin}\\${name}`, dirWsl, name };
}
/** 把 PNG 拖到画布上（Input.dispatchDragEvent，页面收到的是 isTrusted 的 drop，和从资源管理器拖放同一条路径）：多出以文件名命名的标签页
 *  （名字去掉 .png，Anima_00001_.png 的标签页叫 Anima_00001_），工作流原样还原。截整屏，新标签页框出 */
async function dragPngBack(page, { winPath, name }) {
  await page.call('cleanUi');
  const tabName = name.replace(/\.png$/, '');
  await page.dropFiles([winPath], 800, 520);
  let tabs = [];
  for (let i = 0; i < 24; i++) { tabs = await page.call('tabs'); if (tabs.includes(tabName)) break; await sleep(500); }
  if (!tabs.includes(tabName)) throw new Error(`拖 PNG 后没有出现 ${tabName} 标签页：${JSON.stringify(tabs)}`);
  await sleep(1500);
  const st = await rects(page, `({ nodes: app.graph._nodes.length, seed: P.widget(${SUB}, 'seed'), prompt: String(P.widget(${SUB}, 'text') || '').slice(0, 30) })`);
  if (st.nodes !== 4 || st.seed !== TPL_SEED || !st.prompt.startsWith('Anime monochrome')) throw new Error('拖回画布后的工作流不对：' + JSON.stringify(st));
  await page.call('cleanUi'); await page.call('rightPanel', false); await page.call('deselect');
  await page.call('fit', { x: 76, y: 100, w: VP[0] - 76 - 24, h: VP[1] - 130 }, 40, 1, true);
  await page.parkMouse(700, 960);
  const r = await rects(page, `({ tab: P.rect([...document.querySelectorAll('[data-testid="workflow-tab"]')].find((b) => (b.innerText || '').trim() === ${JSON.stringify(tabName)})) })`);
  if (!r.tab) throw new Error(`顶栏没找到 ${tabName} 标签页`);
  console.log(`\n  PNG 拖回画布：${st.nodes} 个节点，标签页 ${JSON.stringify(tabs)}`);
  return shot(page, null, 'setup-png-restored', [{ kind: 'box', x: r.tab.x - 4, y: -1, w: r.tab.w + 8, h: 40, color: C.green }]);
}

// ---------- 01-02 步骤图的辅助函数（上面的 l1-* 条目引用） ----------
const l1Node = (s) => {
  const input = ([name, type, label, widget]) => ({ localized_name: label, name, type, ...(widget ? { widget: { name: widget } } : {}), link: null });
  const inputs = [];
  if (s.switch) inputs.push(input(['on_false', '*', '为假时']), input(['on_true', '*', '为真时']), input(['switch', 'BOOLEAN', '切换', 'switch']));
  for (const i of s.inputs || []) inputs.push(input(i));
  if (s.toggle) inputs.push(input([...s.toggle, s.toggle[0]]));
  return {
    id: s.id, type: s.type, pos: [...s.pos], size: [...s.size], flags: {}, order: 0, mode: 0, inputs,
    outputs: (s.switch ? [['output', '*', '输出']] : s.outputs || []).map(([name, type, label]) => ({ localized_name: label, name, type, links: [] })),
    properties: { 'Node name for S&R': s.type }, widgets_values: [...s.widgets], ...(s.key === 'rs' ? { showAdvanced: true } : {}),
  };
};
/** 让各节点的 inputs[].link / outputs[].links 和 links 数组对齐；切换 的端口类型跟着连线走 */
function syncLinks(wf) {
  for (const n of wf.nodes) {
    for (const i of n.inputs || []) i.link = null;
    for (const o of n.outputs || []) if (o.links) o.links = [];
  }
  const swType = Object.fromEntries(L1_NEW.filter((s) => s.switch).map((s) => [s.id, s.switch]));
  for (const [id, o, os, t, ts, type] of wf.links) {
    const a = wf.nodes.find((n) => n.id === o), b = wf.nodes.find((n) => n.id === t);
    if (!a || !b) continue;
    (a.outputs[os].links ||= []).push(id);
    b.inputs[ts].link = id;
    if (swType[a.id]) a.outputs[os].type = swType[a.id];
    if (swType[b.id]) b.inputs[ts].type = type;
  }
}
/** 01-02 的 L1 全图：L0 的 9 个 + 10 个新的。moved：K采样器 那三个挪过；rsAdvanced：分辨率选择器 点过「显示高级输入」；
 *  bool：总开关的开合；strength：LoRA 的 模型强度；ratio：宽高比 */
function l1All({ moved = true, rsAdvanced = true, rsMultiple = 16, bool = false, strength = 1, ratio = '1:1 (Square)', prefix = 'Anima/L1' } = {}) {
  const wf = l0All({ prompts: PROMPTS.negative, prefix });
  if (moved) for (const n of wf.nodes) if (n.type in L1_SHIFT) n.pos[0] += L1_SHIFT[n.type];
  for (const s of L1_NEW) wf.nodes.push(l1Node(s));
  const by = (key) => wf.nodes.find((n) => n.id === L1_ID[key]);
  by('rs').widgets_values = [ratio, 1, rsMultiple];
  if (!rsAdvanced) delete by('rs').showAdvanced;
  by('lora').widgets_values = [TURBO_LORA, strength];
  by('bool').widgets_values = [bool];
  wf.links = [...wf.links, ...L1_LINKS.map((l) => [...l])];
  return wf;
}
/** L1 在某一步的样子：upTo 是加到第几个新节点（L1_NEW 的 key，null 表示还没加），links 是已连的新连线（默认全连）；第 3 条旧线在 15 连上时自动去掉 */
function l1Stage({ upTo = 'bool', links = L1_LINKS.map((l) => l[0]), ...opts } = {}) {
  const at = upTo == null ? -1 : L1_NEW.findIndex((s) => s.key === upTo);
  if (at < -1) throw new Error(`l1Stage：不认识 ${upTo}`);
  const keep = [...L0_UP_TO.all, ...L1_NEW.slice(0, at + 1).map((s) => s.id)];
  const drop = [...L1_LINKS.map((l) => l[0]).filter((id) => !links.includes(id)), ...(links.includes(15) ? [3] : [])];
  const wf = pick(l1All(opts), keep, { dropLinks: drop });
  syncLinks(wf);
  return wf;
}
/** 整幅画布：2800 宽的视口，scale 0.9，固定锚点（各张之间节点不跳）。返回 { all: 全部节点在视口里的矩形, ...rectExpr 读到的 } */
async function l1Canvas(page, wf, name, rectExpr, { scale = 0.9, anchor = L1_ANCHOR } = {}) {
  await stage(page, wf, name);
  await page.call('place', scale, ...anchor);
  await page.call('nextFrame');
  const all = await page.evaluate(`(() => { const P = window.__shot; const b = P.bbox(false, false); b.y0 -= 30; return P.rectOf(b); })()`);
  return { all, ...(rectExpr ? await rects(page, rectExpr) : {}) };
}
/** 整幅画布的裁剪框：从左侧栏右缘 / 标签栏下缘起，到最下面的节点再留 70（Run 栏完整入镜；高度至少到 700） */
const l1Clip = (r) => ({ x: CANVAS_MIN.x, y: CANVAS_MIN.y, width: VP_L1[0] - CANVAS_MIN.x, height: Math.min(VP_L1[1] - CANVAS_MIN.y, Math.max(700, r.all.y + r.all.h + 70) - CANVAS_MIN.y) });
/** 几个节点的近景（没有标注的） */
async function closeUpShot(page, id, wf, nodeIds, { anchor, pad = 100 } = {}) {
  const { clip } = await closeUp(page, wf, 'L1', `({ ${nodeIds.map((n, i) => `n${i}: ${N(n)}`).join(', ')} })`, { anchor, pad });
  return shot(page, clip, id);
}
/** 点一下 布尔值 的开关（真实点击）：from 是点之前的状态 */
async function toggleBoolShot(page, id, from) {
  const wf = l1Stage({ upTo: 'bool', bool: from });
  const { r } = await closeUp(page, wf, 'L1', `({ node: ${N(L1_ID.bool)}, sw: P.domRect('[data-node-id="${L1_ID.bool}"] button[role=switch]') })`, { anchor: [[820, 600], [300, 300]] });
  if (!r.sw) throw new Error('布尔值 节点上没有开关');
  await page.click(r.sw.x + r.sw.w / 2, r.sw.y + r.sw.h / 2);
  await sleep(600);
  const after = await rects(page, `({ value: P.widget(${L1_ID.bool}, 'value'), state: document.querySelector('[data-node-id="${L1_ID.bool}"] button[role=switch]')?.getAttribute('data-state'), sw: P.domRect('[data-node-id="${L1_ID.bool}"] button[role=switch]') })`);
  if (after.value !== !from || after.state !== (from ? 'unchecked' : 'checked')) throw new Error('点开关后状态不对：' + JSON.stringify(after));
  const left = await settle(page, r.node.x - 200, r.node.y + 260);
  if (left.length) throw new Error('鼠标挪开后还有弹层：' + JSON.stringify(left));
  const clip = cropAround(r.node, { pad: 120, minW: 900, minH: 600 }, VP);
  return shot(page, clip, id, [{ kind: 'box', x: after.sw.x - 3, y: after.sw.y - 3, w: after.sw.w + 6, h: after.sw.h + 6, color: C.green }, pinBeside(after.sw, '①', C.green, 'right')]);
}
/** Turbo / Full 两张参照：figures-out/l1-turbo-vs-full 的 .api.json 去掉标签和拼图，两路各接一个 保存图像 跑一次。产物前缀 Anima_course/t10-ref，拷回来就删 */
async function ensureTurboFullRefs() {
  if (existsSync(join(REFS_DIR, 'turbo.png')) && existsSync(join(REFS_DIR, 'full.png'))) return;
  mkdirSync(REFS_DIR, { recursive: true });
  await assertQueueEmpty();
  const api = JSON.parse(readFileSync(join(ROOT, 'figures-out', 'l1-turbo-vs-full', 'l1-turbo-vs-full.api.json'), 'utf8'));
  const keep = Object.fromEntries(Object.entries(api).filter(([k]) => !['140', '141', '160', '170', '180'].includes(k)));
  keep['180'] = { class_type: 'SaveImage', inputs: { images: ['101', 0], filename_prefix: 'Anima_course/t10-ref/turbo' } };
  keep['181'] = { class_type: 'SaveImage', inputs: { images: ['103', 0], filename_prefix: 'Anima_course/t10-ref/full' } };
  const before = await historyIds();
  process.stdout.write('\n  出 Turbo / Full 两张参照（约 40 秒）… ');
  const res = await fetch(`${COMFY}/prompt`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ prompt: keep }) });
  const text = await res.text();
  if (!res.ok) throw new Error(`参照 POST /prompt → HTTP ${res.status}：${text.slice(0, 300)}`);
  lastPage = null;
  const entry = await waitHistory(before, 8 * 60 * 1000);
  const files = outputFiles(entry);
  for (const f of files) {
    const name = /^turbo/.test(f.filename) ? 'turbo.png' : 'full.png';
    copyFileSync(join(OUTPUT_DIR, ...f.subfolder.replace(/\\/g, '/').split('/'), f.filename), join(REFS_DIR, name));
  }
  rmSync(join(OUTPUT_DIR, 'Anima_course', 't10-ref'), { recursive: true, force: true });
  console.log(`${files.map((f) => f.filename).join(', ')} → ${REFS_DIR}`);
}
/** 一张 PNG 缩到 512×512 之后和页尾拼图（l1-turbo-vs-full / l1-lora-strength，格子 512）的某一格比平均差：只做粗核，逐字节比要走 ref */
async function compositeDiff(png, compositeId, cell) {
  try {
    const { default: sharp } = await import('sharp');
    const cellBuf = await sharp(join(ROOT, 'figures-out', compositeId, readdirSync(join(ROOT, 'figures-out', compositeId)).find((n) => n.endsWith('.png'))))
      .extract({ left: cell * 516, top: 0, width: 512, height: 512 }).raw().toBuffer({ resolveWithObject: true });
    const mine = await sharp(png).resize(512, 512, { fit: 'fill' }).raw().toBuffer({ resolveWithObject: true });
    if (mine.info.channels !== cellBuf.info.channels) return 'channels';
    let sum = 0, n = 0;
    for (let y = 40; y < 512; y++) for (let x = 0; x < 512; x++) for (let c = 0; c < 3; c++) { const i = (y * 512 + x) * mine.info.channels + c; sum += Math.abs(mine.data[i] - cellBuf.data[i]); n++; }
    return +(sum / n).toFixed(2);
  } catch (e) { return `没比成：${e.message}`; }
}
/** 这一轮真出图的产物（output/Anima/L1_0000N_.png），每张拍完就删；主流程最后列一遍 */
const l1Products = [];
/** 真出图：摆好 L1（values 传给 l1Stage），点 Run 栏「运行」，进度条出来时截一张（progressId 为假时不截），跑完把产物读进来当 resultId（resultId 为假时不存），
 *  和参照逐字节比（ref；Turbo / Full 的参照缺了现出），或和页尾拼图的格子粗核（composite / cell），再调 after（在画布上补截一张，比如 2:3 那张的界面），
 *  最后删掉产物。产物是 output/Anima/L1_0000N_.png */
async function l1RunShot(page, id, values, { resultId = id, ref = null, composite = null, cell = 0, progressId = id, minProgress = 0.4, after = null } = {}) {
  await assertQueueEmpty();
  if (ref && ref.startsWith(REFS_DIR)) await ensureTurboFullRefs();
  await stage(page, l1Stage({ upTo: 'bool', ...values }), 'L1');
  await page.call('place', 0.9, ...L1_ANCHOR);
  await page.call('nextFrame');
  await settle(page, 1400, 1000);
  await page.evaluate(`(() => { window.__shotProgress = 0; app.api.addEventListener('progress', ({ detail }) => { window.__shotProgress = (detail.value || 0) / (detail.max || 1); }); return true; })()`);
  const run = await clickRun(page);
  lastPage = page;
  let png = null;
  if (progressId) {
    await waitProgress(page, minProgress);
    await assertOneActiveTask(page);
    // 一开跑任务队列浮层又会挂出来（01-01 的 l0-running 也是等它出来再藏），截之前再藏一次
    await hideOverlays(page, 1500);
    await page.call('nextFrame');
    const st = await rects(page, `{ run: P.domRect('button[data-testid=queue-button]'), cancel: P.rect(document.querySelector('button[aria-label="取消当前任务"]')), counter: P.domRect('button[data-testid=queue-overlay-toggle]'), ks: ${N(31)} }`);
    png = await shot(page, cropAround(union(st.run, st.cancel, st.counter, st.ks), { pad: 90, minW: 900, minH: 600 }, VP_L1), progressId);
  }
  const entry = await waitHistory(run.before, 8 * 60 * 1000);
  const files = outputFiles(entry);
  const file = files[0];
  console.log(`\n  出图：${files.map((f) => `${f.subfolder}/${f.filename}`).join(', ')}`);
  if (!/^L1_\d+_\.png$/.test(file.filename) || file.subfolder.replace(/\\/g, '/') !== 'Anima') throw new Error(`产物不在 output/Anima/L1_0000N_.png：${file.subfolder}/${file.filename}`);
  const local = join(OUTPUT_DIR, ...file.subfolder.replace(/\\/g, '/').split('/'), file.filename);
  let compare = null;
  if (ref) {
    compare = samePixels(ref, local);
    if (compare !== true) throw new Error(`${id} 的产物和参照 ${ref.replace(ROOT + '/', '')} 不逐字节相同（${compare}）`);
    console.log(`\n  与参照 ${ref.replace(ROOT + '/', '')} 逐字节相同`);
  } else if (composite) {
    compare = await compositeDiff(local, composite, cell);
    console.log(`\n  和页尾 ${composite} 第 ${cell + 1} 格缩到 512 后的平均差：${compare}`);
  }
  if (after) png = await after({ local, file });
  const out = after || !resultId ? null : readFileSync(local);
  rmSync(local);
  l1Products.push(`${file.subfolder}/${file.filename}`);
  return { png, extra: resultId && !after && resultId !== progressId ? { [resultId]: out } : {}, compare };
}
/** 几张 PNG 左右拼成一张（各自按原尺寸，中间留 gap 像素，底色和画布一样） */
async function stitchH(bufs, gap = 24) {
  const { default: sharp } = await import('sharp');
  const metas = await Promise.all(bufs.map((b) => sharp(b).metadata()));
  const h = Math.max(...metas.map((m) => m.height)), w = metas.reduce((a, m) => a + m.width, 0) + gap * (bufs.length - 1);
  let x = 0;
  const composite = bufs.map((b, i) => { const c = { input: b, left: x, top: Math.round((h - metas[i].height) / 2) }; x += metas[i].width + gap; return c; });
  return sharp({ create: { width: w, height: h, channels: 3, background: '#141414' } }).composite(composite).png().toBuffer();
}

// ---- 走真实路径的几张用到的：侧栏「工作流」、标签页右键菜单、进子图、面包屑、关标签页 ----
/** 打开侧栏「工作流」面板（开着就不点） */
async function openWorkflowPanel(page) {
  if (await page.evaluate(`!!document.querySelector('[data-testid=workflows-sidebar] li[role=treeitem]')`)) return;
  const b = await rects(page, `{ btn: P.center(${JSON.stringify(SIDE_WORKFLOWS)}) }`);
  if (!b.btn) throw new Error('侧栏没找到「工作流」按钮');
  await page.click(b.btn.x, b.btn.y);
  const t0 = Date.now();
  while (!(await page.evaluate(`!!document.querySelector('[data-testid=workflows-sidebar] li[role=treeitem]')`, { timeoutMs: 8000 }).catch(() => false))) {
    if (Date.now() - t0 > 8000) throw new Error('侧栏「工作流」面板 8 秒没出现');
    await sleep(200);
  }
  await page.parkMouse(700, 900);
}
/** 点面板列表里的一个工作流，等它成为当前标签页 */
async function clickWorkflowRow(page, name, nodes = 9) {
  const row = await rects(page, `{ row: P.workflowRow(${JSON.stringify(name)}) }`);
  if (!row.row) throw new Error(`侧栏「工作流」列表里没有 ${name}`);
  await page.click(row.row.x + row.row.w / 2, row.row.y + row.row.h / 2);
  const t0 = Date.now();
  let st;
  while (Date.now() - t0 < 15000) {
    st = await page.evaluate(`JSON.stringify({ path: app.extensionManager.workflow.activeWorkflow?.path || '', nodes: app.graph._nodes.length })`).then(JSON.parse);
    if (st.path.endsWith(`/${name}.json`) && st.nodes === nodes) break;
    await sleep(300);
  }
  if (!st?.path.endsWith(`/${name}.json`)) throw new Error(`点列表里的 ${name} 后没打开它：${JSON.stringify(st)}`);
  await sleep(800);
  return st;
}
/** 像学习者一样从侧栏「工作流」打开上一课存的 L0，再收起面板 */
async function openL0FromSidebar(page) {
  await hideOverlays(page);
  await page.call('rightPanel', false);
  await openWorkflowPanel(page);
  await clickWorkflowRow(page, 'L0');
  const x = await rects(page, `{ x: P.center('[data-testid=workflows-sidebar] [data-testid=sidebar-close-button]') }`);
  if (x.x) { await page.click(x.x.x, x.x.y); await sleep(500); }
  await page.parkMouse(800, 700);
}
/** 在标签页上点右键，等菜单出来。返回标签页、菜单、「另存为」那一项的矩形 */
async function openTabMenu(page, name) {
  const tab = await rects(page, `{ tab: P.tabRect(${JSON.stringify(name)}) }`);
  if (!tab.tab) throw new Error(`顶栏没有叫 ${name} 的标签页`);
  await page.rightClick(tab.tab.x + tab.tab.w / 2, tab.tab.y + tab.tab.h / 2);
  const menu = await page.call('waitOverlay', '^\\[role=menu\\].*另存为', 5000);
  if (!menu) throw new Error(`在 ${name} 标签页上点右键后没有菜单：` + JSON.stringify(await page.call('overlays')));
  const item = await rects(page, `(() => { const m = document.querySelector('[role=menu]'); const els = [...m.querySelectorAll('[role=menuitem], button, div, span')].filter((e) => (e.innerText || '').trim() === '另存为' && e.getBoundingClientRect().height > 12 && e.getBoundingClientRect().height < 40); const el = els.sort((a, b) => a.getBoundingClientRect().width - b.getBoundingClientRect().width)[0]; return { item: P.rect(el) }; })()`);
  if (!item.item) throw new Error('菜单里没有「另存为」');
  return { tab: tab.tab, menu: menu.rect, item: item.item };
}
/** 点菜单里文字匹配正则（传源码串）的那一项，等菜单收起 */
async function clickMenuItem(page, source) {
  const item = await rects(page, `(() => { const m = document.querySelector('[role=menu]'); const re = new RegExp(${JSON.stringify(source)}); const els = [...m.querySelectorAll('[role=menuitem], button, div, span')].filter((e) => re.test((e.innerText || '').trim()) && e.getBoundingClientRect().height > 12 && e.getBoundingClientRect().height < 40); const el = els.sort((a, b) => a.getBoundingClientRect().width - b.getBoundingClientRect().width)[0]; return el ? P.rect(el) : null; })()`);
  if (!item) throw new Error(`菜单里没有 /${source}/`);
  await page.click(item.x + item.w / 2, item.y + item.h / 2);
  await sleep(600);
}
/** 点标签页右边的 ×，等「保存更改？」对话框出来（载入时自动适配视图就算改过，所以模板那张标签页一定会问）。返回对话框和「仍然关闭」的矩形 */
async function closeTabForDialog(page, name) {
  const b = await rects(page, `(() => { const t = [...document.querySelectorAll('[data-testid=workflow-tab]')].find((t) => (t.innerText || '').trim().startsWith(${JSON.stringify(name)})); const b = t?.querySelector('[data-testid=close-workflow-button]')?.getBoundingClientRect(); return b ? { x: b.left, y: b.top, w: b.width, h: b.height } : null; })()`);
  if (!b) throw new Error(`顶栏没有 ${name} 标签页的 ×`);
  await page.click(b.x + b.w / 2, b.y + b.h / 2);
  const dlg = await page.call('waitOverlay', '^\\[role=dialog\\].*保存更改', 5000);
  if (!dlg) throw new Error(`关 ${name} 标签页时没有「保存更改？」对话框：` + JSON.stringify(await page.call('overlays')));
  const keep = await rects(page, `(() => { const b = [...document.querySelectorAll('[role=dialog] button')].find((b) => /^仍然关闭$/.test((b.innerText || '').trim())); return b ? P.rect(b) : null; })()`);
  if (!keep) throw new Error('对话框里没有「仍然关闭」');
  return { dlg: dlg.rect, keep };
}
/** 点子图节点最底下一栏的「进入子图」（双击进不去：双击标题是改名，双击里面的文本框是选字） */
async function enterSubgraphByButton(page) {
  const b = await rects(page, `(() => { const b = [...document.querySelectorAll('[data-node-id="${SUB}"] button')].find((b) => /进入子图/.test(b.innerText || '')); return b ? P.center(b) : null; })()`);
  if (!b) throw new Error('子图节点底部没有「进入子图」');
  await page.click(b.x, b.y);
  const t0 = Date.now();
  while (!(await page.evaluate(`app.extensionManager.workflow.isSubgraphActive`))) { if (Date.now() - t0 > 8000) throw new Error('点「进入子图」8 秒后还在外层'); await sleep(200); }
  await sleep(1000);
  await page.parkMouse(2600, 1050);
}
/** 点面包屑的第一段（标签页名 image_anima_base_v1）回到外层 */
async function clickBreadcrumbRoot(page) {
  const b = await rects(page, `{ b: P.center('[data-testid=subgraph-breadcrumb-item-root]') }`);
  if (!b.b) throw new Error('顶栏没有面包屑');
  await page.click(b.b.x, b.b.y);
  const t0 = Date.now();
  while (await page.evaluate(`app.extensionManager.workflow.isSubgraphActive`)) { if (Date.now() - t0 > 8000) throw new Error('点面包屑 8 秒后还在子图里'); await sleep(200); }
  await sleep(800);
  await page.parkMouse(800, 700);
}
/** 01-02 的实验记录本：生成扫描的变量选 模型 / LoRA（强度）、取值 1.0, 0.8, 0.7，再加 2:3 那一行和今日基线 */
const LAB_ROWS_L1 = [
  { purpose: 'Turbo LoRA 强度', result: '1.0：细节最干净', file: 'Anima/L1' },
  { purpose: 'Turbo LoRA 强度', result: '0.8：线条略松，颜色微暖', file: 'Anima/L1' },
  { purpose: 'Turbo LoRA 强度', result: '0.7：画面更花，速度一样', file: 'Anima/L1' },
  { purpose: '2:3 竖图的构图', result: '改成竖构图，人物占满', file: 'Anima/L1', resolution: '832×1248', model: 'Turbo 1.0' },
];

// ---------- 主流程 ----------
const args = process.argv.slice(2);
if (args.includes('--dump-wf')) { console.log(JSON.stringify(hiresWorkflow(), null, 1)); process.exit(0); }
if (args.includes('--list')) {
  for (const id of Object.keys(FIGURES)) console.log(`${id.padEnd(22)} ${FIGURES[id].needsDesktop ? '（要 Desktop 调试端口）' : ''}${FIGURES[id].site ? '（站点页面）' : ''}`);
  process.exit(0);
}
const onlyArg = args.find((a) => a === '--only' || a.startsWith('--only='));
const only = new Set((onlyArg ? (onlyArg === '--only' ? args[args.indexOf(onlyArg) + 1] : onlyArg.slice(7)) : '').split(',').filter(Boolean));
for (const id of only) if (!FIGURES[id]) die(`没有这张图：${id}（--list 看有哪些）`);
const ids = Object.keys(FIGURES).filter((id) => !only.size || only.has(id));
if (!ids.length) die('没有要拍的图');

mkdirSync(OUT, { recursive: true });
// 调试：起无头 Chrome、打开前端、注入辅助函数，然后在页面里跑这段 async 函数体，打印返回值
const evalAt = args.indexOf('--eval');
if (evalAt >= 0) {
  const file = args[evalAt + 1];
  if (!file || !existsSync(file)) die('--eval 要给一个脚本文件');
  const port = await freePort(9333);
  await launchChrome(port, 1600, 1000);
  const page = await connectPage(port);
  try {
    try { await fresh(page, [1600, 1000]); } catch (e) { console.error('（fresh 没收拾干净，--eval 照常继续）' + e.message); }
    if (DEBUG) page.pipeConsole();
    const code = readFileSync(file, 'utf8');
    console.log(JSON.stringify(await page.evaluate(`(async () => { const P = window.__shot; ${code}\n})()`), null, 1));
  } finally {
    page.close();
    await closeBrowser(port);
  }
  process.exit(0);
}

const manifest = { generatedAt: new Date().toISOString(), comfyui: COMFY, dpr: DPR, figures: {} };
const serverBefore = await snapshotServer();

async function shoot(id, page) {
  process.stdout.write(`${id.padEnd(22)} … `);
  const t0 = Date.now();
  try {
    // before：fresh() 重新打开页面之前要做的事（如开始拦截 /object_info）；after：收尾（撤掉拦截）
    if (FIGURES[id].before) await FIGURES[id].before(page);
    if (FIGURES[id].fresh) await fresh(page, FIGURES[id].viewport);
    else { await page.viewport(...FIGURES[id].viewport, FIGURES[id].dpr); await page.call('resetUi'); }
    const out = await FIGURES[id].run(page);
    const files = Buffer.isBuffer(out) ? { [id]: out } : { [id]: out.png, ...out.extra };
    for (const [name, png] of Object.entries(files)) writeFileSync(join(OUT, `${name}.png`), png);
    manifest.figures[id] = { viewport: FIGURES[id].viewport, bytes: files[id].length, seconds: +((Date.now() - t0) / 1000).toFixed(1), ...(Buffer.isBuffer(out) ? {} : { extra: Object.keys(out.extra || {}) }), ...(out?.same == null ? {} : { matchesSetupFirst: out.same }), ...(out?.compare == null ? {} : { compare: out.compare }) };
    console.log(`✅ ${(files[id].length / 1024).toFixed(0)} KB，${((Date.now() - t0) / 1000).toFixed(1)} s${Buffer.isBuffer(out) ? '' : `，另存 ${Object.keys(out.extra || {}).join(', ') || '无'}`}`);
  } catch (e) {
    console.log(`❌ ${e.message}`);
    manifest.figures[id] = { error: e.message };
    process.exitCode = 1;
  } finally {
    if (FIGURES[id].after) await FIGURES[id].after(page).catch((e) => console.log(`  （after 钩子出错：${e.message}）`));
  }
}

const browserIds = ids.filter((id) => !FIGURES[id].needsDesktop);
const desktopIds = ids.filter((id) => FIGURES[id].needsDesktop);

// 1) 无头 Chrome 里的那些
if (browserIds.length) {
  const vp0 = FIGURES[browserIds[0]].viewport;
  const port = await freePort(9333);
  await launchChrome(port, ...vp0);
  const page = await connectPage(port);
  try {
    await page.viewport(...vp0);
    await ensureApp(page);
    if (DEBUG) { page.pipeConsole(); await page.evaluate(`window.__shotDebug = ${DEBUG_LEVEL}`); }
    const frontend = await page.evaluate(`window.__COMFYUI_FRONTEND_VERSION__`);
    console.log(`前端 ${frontend}，Chrome 调试端口 ${port}`);
    manifest.frontend = frontend;
    for (const id of browserIds) {
      try { await ensureApp(page); } catch (e) {
        // 页面没响应多半是被 beforeunload 挡住了（上一张留下了带未保存改动的标签页）：换一个标签页重来
        console.log(`${id.padEnd(22)} … 页面没响应（${e.message}），换一个标签页重来`);
        try { await reattachPage(page, `${COMFY}/`, FIGURES[id].viewport); await ensureApp(page); } catch (e2) { console.log(`${id.padEnd(22)} … ❌ ${e2.message}`); manifest.figures[id] = { error: e2.message }; process.exitCode = 1; continue; }
      }
      await shoot(id, page);
    }
  } finally {
    page.close();
    await closeBrowser(port);
  }
}

// 2) Desktop 里的那些：连已有的调试端口，用 Desktop 当前窗口
for (const id of desktopIds) {
  if (!DESKTOP_CDP) {
    console.log(`${id.padEnd(22)} … 跳过：需要 DESKTOP_CDP=<端口>（Comfy Desktop 带 --remote-debugging-port=<端口> 启动）`);
    manifest.figures[id] = { skipped: 'no DESKTOP_CDP' };
    continue;
  }
  let page;
  try {
    const list = await (await fetch(`http://127.0.0.1:${DESKTOP_CDP}/json/list`)).json();
    const target = list.find((t) => t.type === 'page' && /8188|127\.0\.0\.1|localhost|index\.html/i.test(t.url));
    if (!target) throw new Error(`端口 ${DESKTOP_CDP} 上没有 ComfyUI 页面：${list.map((t) => t.url).join(' | ')}`);
    page = new Page(target.webSocketDebuggerUrl);
    await page.connect();
    await page.send('Page.enable');
    await page.send('Runtime.enable');
    // 每次都重新注入：上一次没跑完留下的可能是坏的
    await page.evaluate(`(() => { const P = ${pageSource()}; window.__shot = P; return true; })()`);
    await page.call('resetUi');
    await shoot(id, page);
  } catch (e) {
    console.log(`${id.padEnd(22)} … ❌ ${e.message}`);
    manifest.figures[id] = { error: e.message };
    process.exitCode = 1;
  } finally {
    // 这是用户自己的窗口：把临时藏掉的面板恢复、撤掉视口仿真，再断开
    try { await page?.call('resetUi'); } catch { /* 页面已经不在了就算了 */ }
    try { await page?.send('Emulation.clearDeviceMetricsOverride'); } catch { /* 同上 */ }
    page?.close();
  }
}
const prev = existsSync(join(OUT, 'manifest.json')) ? JSON.parse(readFileSync(join(OUT, 'manifest.json'), 'utf8')) : { figures: {} };
// 服务端状态与开跑前比对：设置、workflows/、subgraphs/ 都不该被截图改动
const serverAfter = await snapshotServer();
const serverChanged = Object.keys(serverBefore).filter((k) => JSON.stringify(serverBefore[k]) !== JSON.stringify(serverAfter[k]));
if (serverChanged.length) { console.log(`⚠ 服务端状态变了：${serverChanged.join(', ')}`); process.exitCode = 1; }
else console.log('服务端设置、workflows/、subgraphs/ 与开跑前一致');
if (l1Products.length) console.log(`真出图的产物（都已删）：${[...new Set(l1Products)].join(', ')}`);
const queueNow = await (await fetch(`${COMFY}/queue`)).json();
if (queueNow.queue_running.length || queueNow.queue_pending.length) { console.log('⚠ 队列不空'); process.exitCode = 1; }
writeFileSync(join(OUT, 'manifest.json'), JSON.stringify({ ...manifest, serverBefore, serverAfter, serverUnchanged: !serverChanged.length, figures: { ...prev.figures, ...manifest.figures } }, null, 2));
