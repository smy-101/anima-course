# 03: 截图——01-01 的步骤图

**What to build:** 按 02 登记的待补图清单，给 `01-01` 拍全部步骤图：扩 `scripts/figures/screenshots.mjs`，用 CDP 原生输入触发搜索框、下拉、保存对话框、种子菜单等弹层，近景裁剪加编号标注，每段末一张整幅画布；跑 `prepare-site.mjs` 转 WebP 并把 `src` 写回 frontmatter，直到 `npm run check:site` 的待补图清单里没有 `01-01`。

先读：`figures-out/probe/report.md`（探测结论、关键代码、坑、并进 `screenshots.mjs` 的建议；目录不入库，在这台机器上）、`figures-out/probe/probe.mjs`（可以直接搬的 `Page.click / doubleClick / mouse / key / insertText`、`P.place`、`P.searchBox`、`P.overlays`、`cropAround`、`union`、精简版 `annotate`）、`scripts/figures/screenshots.mjs`（现有 9 张的写法与守则）、`scripts/figures/prepare-site.mjs`（MAP 里界面截图给 `edge: 3200`）、comfyui 技能 §8 与 §6 第 12–15 条、`.scratch/handholding/spec.md` 的「步骤图的样式」、02 产出的 `01-01`（图 id 与 caption 就是拍摄清单）。

前提：探测（2026-11-28，前端 1.59.6）证明 10 类弹层都能用 CDP 原生输入触发并截图，跑完后服务端设置、`workflows/`、`subgraphs/` 与开跑前一致，队列为空。所以本票全部由代理完成，不需要作者手拍。

决定：

- 渲染模式（Q22 已定）：按现状用 Nodes 2.0 拍（`Comfy.VueNodes.Enabled: true`，是服务端设置，无头 Chrome 会继承），和现有 9 张界面截图一致。
- 静态画面（节点、数值、连线）照旧用 `app.loadGraphData` 摆；只有弹层用输入触发。触发走 CDP 原生输入（学习者会做的那个动作：双击、敲键盘、按下圆点拖），不在页面里派发 DOM 事件。
- 每张图开头照 `fresh()` 重新导航并注入辅助函数，上一张留下的标签页、弹层、标注不串。每张图一条命令并带 timeout（`timeout 120 node scripts/figures/screenshots.mjs --only <id>`）；给 `Page.send` 加超时重试——探测里全量连跑在第 9 项挂过一次，原因没定位，单独跑都正常。
- 裁剪框是触发元素与弹层的并集，外扩 100–160 px，最小 900×600；居中的对话框（保存、模板）整屏；段末整幅画布沿用 `fit`。标注点落在触发元素上（`+` 按钮、下拉框、`value-control`、标题栏、端口圆点），不落在弹层里；标注层的 `z-index` 要高于弹层，`pointer-events: none`。
- 截前把鼠标挪到画布中间（新标签页会弹在鼠标下面，带出悬停提示）。种子菜单要先选「随机值」再选回「固定值」才截得出变化（点已选中的那项只会收起）。按下端口圆点后等 100 ms 以上再开始拖。
- 「打开、截、Escape」统一收尾：`Escape` 后用 `P.overlays()` 确认弹层为空；保存对话框那张再比对 `/api/userdata?dir=workflows` 没多出文件。继续不点侧栏开关、小地图、属性面板开关；「模板」按钮已验证不写设置，可以用。
- 需要真出图的两张（运行后 保存图像 里的图、`output/Anima/L0/` 的目录）：照 `l8-filenames` 的办法走前端提交一次，种子 42、模板 A、官方模板负向，出图应与 `l0-prompt-tags` 是同一张；出图前确认队列为空，产物只落在 `output/Anima/L0/` 下，不动用户已有的 output。
- 输出仍到 `figures-out/screens/<图 id>.png` 与 `manifest.json`；在 `prepare-site.mjs` 的 MAP 里逐个登记（`dir: 'screens'`，`edge: 3200`），运行后 `src` 自动写进 `01-01` 的 frontmatter。界面截图不进 Releases 的原图 zip，确认 `embed_all.py` 跳过 `screens/`。
- 拍完对照 02 的 caption 核一遍界面文字（控件名、菜单项、端口名），有出入以界面为准改课文（控件名照界面原文是文风的约定），并把出入记在本票 Comments。

**Blocked by:** 02

**Status:** ready-for-agent

- [ ] `npm run check:site` 的待补图清单里没有 `01-01`；近景点开能读清节点上的字
- [ ] 每张近景有一个编号标注落在触发元素上；6 张整幅画布与现有 `l0-pipeline` 风格一致
- [ ] 课文里的界面文字与截图逐项核对过，出入已改并记录在 Comments
- [ ] 跑完后：服务端 `comfy.settings.json`、`workflows/`、`subgraphs/` 与开跑前一致；自己起的 Chrome 已关、临时目录已删；队列是空的
- [ ] `git status --short` 只有本票该改的文件（`screenshots.mjs`、`prepare-site.mjs` 的 MAP、`01-01` 的 frontmatter、`src/assets/figures/`）
- [ ] 四项收尾检查全过
