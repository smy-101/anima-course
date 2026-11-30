# 10: 截图——01-02 的步骤图

**What to build:** 按 09 登记的待补图清单，给 `01-02` 拍全部步骤图：扩 `scripts/figures/screenshots.mjs`（辅助函数从票 03 / 07 的实现里取），用 CDP 原生输入触发侧栏「工作流」、保存对话框、双击进子图、点面包屑、点 布尔值 的开关这些动作，近景裁剪加编号标注；跑 `prepare-site.mjs` 转 WebP 并把 `src` 写回 frontmatter，直到 `npm run check:site` 的待补图清单里没有 `01-02`。

先读：票 03、07 的 Comments（怎么拍的、坑）、`screenshots.mjs` 文件头与 `l0-*`、`setup-*` 的写法（`fresh()`、`stage / closeUp / canvasView`、`wholeCanvasClip`、`cropAround`、`rowPin / dotPin / inputPin`、`linkShot`、`clickPlus / openSearch / saveAsL0 / openSeedMenu`、`waitProgress / assertOneActiveTask`、`closeWorkflowTabs`、`P.*` 页面辅助），现有 `l1-wiring`、`l1-subgraph-compare` 两个条目（`unpackSubgraph` / `openSubgraph` 的用法、整幅 2800 × 1100 的机位），`prepare-site.mjs` 的 MAP，comfyui 技能 §8 与 §6 第 12–22 条，票 09 的 caption 与「留给 10 核的界面事实」。

前提：本机模型齐全（Turbo LoRA 在，`00-01` 已经下了）；Nodes 2.0 开着，只截不点（§6 第 12 条）。起点是 L0：用 `app.loadGraphData` 载入 01-01 搭完的那张（`l0Stage(L0_ALL)` 或 `public/workflows/L0.json` 转成前端格式：模板 A / 官方负向、种子 42 固定、1024 × 1024、30 / 4、euler / simple、降噪 1、前缀 `Anima/L0`），不重走 01-01 的 45 步。09 留给 10 核的界面事实在这里定，以界面为准改课文并记在本票 Comments。

决定：

- 渲染模式按 Nodes 2.0（Q22）；视口与缩放口径沿用 01-01 / 00-01 的步骤图，整幅画布用 `wholeCanvasClip`。
- 走真实路径的几张（学习者第一次做的操作，`app.loadGraphData` 摆不出来）：侧栏「工作流」面板里点 L0（`workflows/L0.json` 由脚本放进去，照 `l0-tab-renamed` 的办法用 `COMFYUI_USER_DIR`，拍完删）；`Ctrl+S` 的保存对话框里名字改成 L1（`L1.json` 拍完也删）；双击子图节点进去（`Input.dispatchMouseEvent` 的双击，和 `openSubgraph` 等价就以真实点击为准）；点面包屑的「Anima Base v1」退出来；点 布尔值 的开关（开、关各一张）。拖 PNG 那套本课用不上。
- 把连线拖到控件上变输入口：用 `Input.dispatchMouseEvent` 分步按下、移动、停住、松手，拖动中截一张（线头悬在「宽度」控件上）、松手后截一张（控件变成输入口）；高度那步只拍松手后的。拖到已经接着线的输入（K采样器 模型）同样分步，看旧线是被替换还是并存，拍下来、记在 Comments 给 09。
- 要拍的画面（按 09 的大纲，id 由 09 登记）：侧栏「工作流」面板里点 L0；保存对话框改名 L1；保存图像 前缀 `Anima/L1`；模板浏览搜 Anima（复用 07 的拍法）；子图节点上双击的位置（近景）；子图内部整幅（面包屑、17 个节点、五个分组，`l1-subgraph-compare` 上半幅重拍成单张，编号标出上一课的 8 个）；面包屑近景；退出来后的外层整幅（子图、分辨率选择器、保存图像 三个东西，下半幅重拍成单张）；加 分辨率选择器 的搜索框；分辨率选择器 近景（1:1、1.00、尺寸那行 1024 × 1024）；拖成输入口两步各一张；每个新节点放下后的近景（整数 30 / 8、浮点数 4 / 1、LoRA加载器 选文件与强度、布尔值、切换），值标在控件行上；每条连线一张（`linkShot`，标出起点圆点与落点）；切换 的三个端口近景（「切换 / 为真时 / 为假时」以界面为准）；布尔值 开着时三个切换的样子（有没有视觉提示，记下来）；整幅「现在应该长这样」每段末一张（画幅后、模型开关后、步数 CFG 后、总开关后——最后一张就是现有 `l1-wiring` 的机位，重拍成带 ①②③ 的正文图，或沿用现有那张由 09 定）；运行中的进度条（`waitProgress`）；保存图像 里的 Turbo 图与 Full 图；回子图对照那张（子图内部整幅）。
- 真出图：从 09 定稿的前端 L1 图点 Run 栏「运行」提交三次（出图前 `POST /free` 清缓存）：布尔值 开（Turbo）、关（Full），以及练习那张——分辨率选择器 换到 2:3、强度回 1.0、开 Turbo。产物三张，前缀 `Anima/L1`，落在 `output/Anima/L1/L1_0000N_.png`；和参照逐字节比（`sharp` 或解 PNG 比通道字节，办法同 07）。**参照的来历**：`l1-turbo-vs-full` 是 ImageGrid 拼的，`figures-out/l1-turbo-vs-full/` 里只有拼好的那张和 `.api.json`，没有单张原图。把 `.api.json` 改成两路各接一个 保存图像 跑一次（Turbo 约 10 秒、Full 约 30 秒）当参照，或别的办法，记在 Comments；拼好的那张也和前端两张再拼一次核一下。练习的 2:3 那张（09 登记的 `l1-ratio-2-3`）是对照图，走对照图的路：扩 `figures.py` 的 `fig_l1` 加一条（种子 42、`TPL_A`、`NEG_TEMPLATE`、Turbo LoRA 1.0、8 步 / cfg 1，空Latent图像 832 × 1248），`python figures.py l1` 出到 `figures-out/l1-ratio-2-3/`，`prepare-site.mjs` 的 MAP 登记后 `src` 写进 `01-02` 的 frontmatter；前端出的那张和它逐字节比。拍完删三张产物和参照。
- 每张图一条命令并带 timeout（`timeout 120 node scripts/figures/screenshots.mjs --only <id>`）；每张开头照 `fresh()` 重新打开页面；弹层「打开、截、Escape」收尾，用 `P.overlays()` 确认为空；截前把鼠标挪到画布中间；导航前 `closeWorkflowTabs()`（进过子图、点过保存对话框的标签页算已修改，beforeunload 会挡导航）。
- 进出子图的两张整幅：进去用真实双击，整幅用 `canvasView`；退出来点面包屑，外层整幅再截。`unpackSubgraph` 只在要单独摆 17 个节点的位置时用，学习者看到的是分组和子图原始布局，以模板加载后的样子为准、不摆位。
- 全部拍完比对服务端 `comfy.settings.json`、`workflows/`、`subgraphs/` 与开跑前一致（`L0.json`、`L1.json` 已删，`subgraphs/` 没有多出东西），队列为空，自己起的无头 Chrome 已关、临时目录已删。
- 输出仍到 `figures-out/screens/<图 id>.png` 与 `manifest.json`；在 `prepare-site.mjs` 的 MAP 里逐个登记（`dir: 'screens'`，`edge` 照 01-01 的步骤图），运行后 `src` 自动写进 `01-02` 的 frontmatter。界面截图不进 Releases 的原图 zip，确认 `embed_all.py` 跳过 `screens/`；两张真出图（`l1-turbo-result`、`l1-full-result`）按 09 登记的 id 走同一套 MAP；`l1-ratio-2-3` 走对照图的 MAP，原图进 Releases 的 zip（下次打 `figures-v2` 时带上）。
- 拍完对照 09 的 caption 核一遍界面文字（侧栏「工作流」的原文、保存对话框、面包屑、切换 的端口名、整数 / 浮点数 上的按钮、布尔值 开关两态），有出入以界面为准改课文（控件名照界面原文是文风的约定），并把出入记在本票 Comments。

**Blocked by:** 09

**Status:** ready-for-agent（09 已于 2026-11-30 结票。09 的 Comments 里：「与票面的出入」定了几张现有图的去向，「留给 10 核的界面事实」逐条核，第 7 步 `Ctrl+S` 弹不弹对话框那条最要紧、先核）

- [ ] `npm run check:site` 的待补图清单里没有 `01-02`；近景点开能读清界面上的字
- [ ] 走真实路径的几张（打开 L0、另存 L1、进子图、退出来、开关）拍的过程中没点任何会写设置的开关，`comfy.settings.json` 与开跑前一致
- [ ] 拖成输入口的两张能看见拖动中线头悬在控件上、松手后控件变成输入口；拖到已接线的输入那张的结果记在 Comments
- [ ] 从前端出的三张（Turbo、Full、练习的 2:3）与参照逐字节相同；参照的来历、产物文件名记在 Comments；`l1-ratio-2-3` 由 `figures.py` 出并经 `prepare-site.mjs` 写回 frontmatter
- [ ] 子图内部整幅能看见面包屑、17 个节点和五个分组，上一课的 8 个节点有编号；外层整幅能看见子图、分辨率选择器、保存图像
- [ ] 课文里的界面文字与截图逐项核对过，出入已改并记录在 Comments
- [ ] 跑完后：服务端 `comfy.settings.json`、`workflows/`（`L0.json`、`L1.json` 已删）、`subgraphs/` 与开跑前一致；自己起的 Chrome 已关、临时目录已删；队列是空的
- [ ] `git status --short` 只有本票该改的文件（`screenshots.mjs`、`prepare-site.mjs` 的 MAP、`01-02` 的 frontmatter 与正文、`src/assets/figures/`；另加 README 与方案 §7.1 的截图说明，见 Comments）
- [ ] 四项收尾检查全过

## Comments

（实现完毕后在这里记：验收怎么验的、怎么拍的、与票面 / 09 不同的地方、留给 11 核的事、code-review 改动。）
