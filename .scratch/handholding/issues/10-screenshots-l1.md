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

**Status:** done（实现完毕，待冷跑，票 11。课文按界面事实改了八处，最要紧的是另存为在标签页右键菜单里、Ctrl+S 不弹对话框；见 Comments「与票面 / 09 不同的地方」）

- [x] `npm run check:site` 的待补图清单里没有 `01-02`；近景点开能读清界面上的字
- [x] 走真实路径的几张（打开 L0、另存 L1、进子图、退出来、开关）拍的过程中没点任何会写设置的开关，`comfy.settings.json` 与开跑前一致
- [x] 拖成输入口的两张能看见拖动中线头悬在控件上、松手后控件变成输入口；拖到已接线的输入那张的结果记在 Comments
- [x] 从前端出的三张（Turbo、Full、练习的 2:3）与参照逐字节相同；参照的来历、产物文件名记在 Comments；`l1-ratio-2-3` 由 `figures.py` 出并经 `prepare-site.mjs` 写回 frontmatter
- [x] 子图内部整幅能看见面包屑、17 个节点和五个分组，上一课的 8 个节点有编号；外层整幅能看见子图、分辨率选择器、保存图像
- [x] 课文里的界面文字与截图逐项核对过，出入已改并记录在 Comments
- [x] 跑完后：服务端 `comfy.settings.json`、`workflows/`（`L0.json`、`L1.json` 已删）、`subgraphs/` 与开跑前一致；自己起的 Chrome 已关、临时目录已删；队列是空的
- [x] `git status --short` 只有本票该改的文件（`screenshots.mjs`、`prepare-site.mjs` 的 MAP、`01-02` 的 frontmatter 与正文、`src/assets/figures/`；另加 README 与方案 §7.1 的截图说明，见 Comments）
- [x] 四项收尾检查全过

## Comments

**2026-11-30 实现完毕（代理做，待冷跑，票 11）。**

验收怎么验的：

- `npm run check:site`：待补图清单里没有 `01-02`（全站剩 12 张，都是别的课的）；本课 63 个 id 全部有 `src`（59 张新拍 + 原有的 `l1-wiring`、`l1-turbo-vs-full`、`l1-lora-strength` + `figures.py` 新出的 `l1-ratio-2-3`），构建产物里正文图块 60 个、页尾 3 张，没有占位块。近景都是 DPR 2 的 1800×1200 起，五张整幅画布是 2800 宽的视口（5488 像素宽）。
- 走真实路径的十一张（模板加载、进子图、面包屑、关标签页、侧栏「工作流」、右键「另存为」）每张自己比对服务端（`installL0` / `removeL0` 这对钩子把学习者的 `L0.json` 放进 `workflows/`、拍完删掉并核对列表）；全部拍完再和开跑前存的基线比：`comfy.settings.json` 的 sha256 一致，`workflows/` 只剩 `测试1.json`，`subgraphs/` 还是 `Anima T2T.json`，队列空。自己起的无头 Chrome（截图的、探测的驱动）都已退，`%TEMP%` 下 `anima-course-shots` / `anima-course-coldrun` 已删。
- 真出图五次，走 Run 栏「运行」：产物都是 `output/Anima/L1_00001_.png`（每张拍完就删，ComfyUI 按目录里已有的文件数编号，所以下一个还是 00001；学习者连着出是 `L1_00001_` 到 `L1_00005_`）。三张逐字节：Turbo、Full 两张和 `figures-out/t10-refs/turbo.png`、`full.png` 相同（4,194,304 个通道字节 0 处不同）；练习的 2:3 和 `figures-out/l1-ratio-2-3/l1-ratio-2-3_00001_.png` 相同（832 × 1248）。强度 0.8 / 0.7 两张没要求逐字节，和页尾 `l1-lora-strength` 的第 2 / 3 格缩到 512 后平均差 0.19（格子是缩过的）。
- 四项收尾检查全过：build 退出码 0（页面 471）、`check:site` 退出码 0（死链 0，文风违规 0 / 505）、`astro check` 0 errors 0 warnings、`npm test` 60 pass。

**参照的来历**：`l1-turbo-vs-full` 是 ImageGrid 拼的，`figures-out/l1-turbo-vs-full/` 里只有拼好的那张和 `.api.json`。参照是把 `.api.json` 去掉 140 / 141（两张标签）、160（ImageBatch）、170（ImageGrid）、180（SaveImage）五个节点，两路各接一个 保存图像（前缀 `Anima_course/t10-ref/`）跑一次（36 秒），产物拷到 `figures-out/t10-refs/`，服务端那份删掉。两张再按原管线（TextOverlay → ImageBatch → ImageGrid）重拼一次和原图比：尺寸相同，只有标签文字边缘 915 个字节差 ±1~2（原图是 float 直接叠字，重拼是先量化成 8 位再叠字的舍入），画面一样。脚本里 `ensureTurboFullRefs` 会在参照缺失时现出，所以重拍 `l1-running-*` 不用手准备。`l1-ratio-2-3` 是 `figures.py` 的 `fig_l1` 新加的一条：走 `ResolutionSelector`（2:3 (Portrait Photo)、1.0、16）→ 空Latent图像 → Turbo LoRA 1.0 → 8 步 / cfg 1，服务端算出的就是 832 × 1248（6 秒）；原图在 `output/Anima_course/l1-ratio-2-3_00001_.png` 和 `figures-out/l1-ratio-2-3/`，下次打 `figures-v2` 时带上（`embed_all.py` 的转换试过，11 个节点）。

**拖到已接线的输入**：从 LoRA加载器 的输出拖到 K采样器 已经接着 UNet加载器 的「模型」上松手，旧线自动没了、换成新的（探测记在 `figures-out/t10/probe/`，不入库）。第 23 步的「不对的话：旧线还在」删了，改成一句「新的会把旧的顶掉」。

与票面 / 09 不同的地方（都是界面事实，以界面为准改了课文；细节在 comfyui 技能 §6 第 24 条）：

1. **第 7 步：已存过的 L0 上按 `Ctrl+S` 不弹对话框，直接覆盖保存。**「另存为」在标签页的右键菜单里（重命名 / 复制 / 添加到书签 / 保存 / 另存为 / 导出 / …）。第 7–10 步改成：点侧栏「工作流」点 L0 → 在 L0 标签页上点右键（新图 `l1-save-as-menu`）→ 点「另存为」→ 对话框预填 L0 全选（`l1-save-dialog-l0`）→ 输 L1 确认，**多出一个叫 L1 的新标签页，L0 的还在**（不是「标签页改名」）。`Ctrl+Shift+S` 没反应。常见问题加了一条。
2. **双击进不了子图**：双击标题是改名框，双击里面的文本框是选字。进去要点子图节点最底下一栏「进入子图」。第 1、2、47 步改了，常见问题「双击子图弹出了编辑框」改了。
3. 面包屑是「image_anima_base_v1 / Text to Image (Anima Base v1.0)」，第一段是标签页名（模板文件名），不是「Anima Base v1」。第 2、4 步和三张 caption 改了。
4. 关模板标签页一定问「保存更改？」（载入时自动适配视图就算改过），拆出一步「点仍然关闭」（新图 `l1-close-dialog`），第 5 步的「不对的话」改成「你会看到」。
5. **切换 刚加上时没有「切换」圆点**：左边两个圆点「为假时」「为真时」，中间一个「切换」开关。第 19 步的「三个圆点」改了；第 37–39 步改成「拖到那个 切换 的开关上，开关左边亮起黄色圆点再松手」，你会看到「开关变成了输入圆点」。
6. 拖成输入口：拖动中数字框本身不变，**它那一行的左边亮起一个黄色圆点**；课文「数字框亮了再松手」全改成「那一行左边亮起黄色圆点再松手」（第 16、32、35 步和常见问题）。开关同理。
7. **分辨率选择器 刚加上时「倍数」藏着，默认 8**（官方模板是 16）：1:1 时都是 1024 × 1024，2:3 时倍数 8 是 840 × 1256 1.01 MP，16 才是 832 × 1248。加了一步「点显示高级输入，把倍数改成 16」（新图 `l1-resolution-multiple`，在第 14 步之后），否则练习的 832 × 1248 不成立。2:3 那一项的原文是「2:3 (Portrait Photo)」；尺寸那行显示的是 832 × 1248 **0.99** MP，不是 1.00。常见问题加了「840 × 1256」那条。
8. **布局**：L0 的紧凑布局里 Negative 和 K采样器 只隔 80px，放不下两列，而模型线、步数、cfg 都得从左边正向进 K采样器。加了两步：按住 Ctrl 依次点三个节点的标题栏（空白处左键拖是挪画布，框选不出来；新图 `l1-select-sampler`）、按住 K采样器 的标题栏往右拖出两个节点宽的空位（新图 `l1-canvas-room`）。各步的摆放位置按新布局改：LoRA加载器 在 Positive 右边、K采样器 左边那一列的最上面，整数、浮点数、布尔值 依次往下，三个 切换 在它们和 K采样器 之间（和官方模板一个排法：加载 | 提示词 | 设置 | 切换 | 采样）。所以 `l1-open-l0` 里 L0 还是 01-01 的样子，`l1-canvas-room` 起 K采样器 / VAE解码 / 保存图像 在更右边。常见问题「新节点没地方放」指回第 14 步。
9. 浮点数 的控件名是「值」不是「数值」（整数 是「数值」）；第 26、27 步和 caption 改了。整数 数字右边的铅笔按钮是「固定值」，第 24 步加了一句不用动。
10. 步数 54（09 是 49）：另存为拆成右键、点另存为两步，加「仍然关闭」「Ctrl 多选」「拖出空位」「倍数 16」四步。课文里其它没动的照 09。
11. `l1-turbo-result`、`l1-full-result`、`l1-lora-08`、`l1-lora-07` 是**实际出的图**（1024 × 1024 的 PNG），不是界面截图，学习者拿自己和这几张比；`l1-ratio-2-3-result` 是两张近景左右拼的（分辨率选择器 的尺寸行 + 保存图像 里的竖图）。caption 都写明了。
12. `l1-subgraph-compare` 删了：`FIGURES` 条目、`prepare-site.mjs` 的 MAP、`src/assets/figures/l1-subgraph-compare.webp`；它那上半幅由 `l1-subgraph-inside` / `l1-subgraph-l0-nodes` 顶上。README 里「9 张界面截图」改成 8。
13. 整幅画布用 2800×1100 的视口、scale 0.9（L1 有 2800 宽）；子图内部按 17 个节点 + 五个组取景，两端负 id 的输入 / 输出节点留在画外（线伸出画面，caption 里说了一句）。
14. 侧栏「工作流」面板里会入镜作者自己的 `测试1.json`，没法避免（`l1-open-l0`、`l1-tab-l1`）；`l1-open-l0` 的 caption 提了一句「列表里还会有你自己存过的别的工作流」。
15. 「显示高级输入」里露出来的控件在节点上带一圈蓝边，是界面自己的样式（类名写死的 `ring ring-primary`，不是焦点），图里看得见，不用管。
16. 01-01 的 `l0-link-*` 没重拍；`linkShot` 改成两个圆点挨得近时编号斜着错开、颜色读圆点的实际颜色，对它们只是更好读。

怎么拍的（重拍的人看这里，细节在 `screenshots.mjs` 文件头和各处注释）：

- 59 张分四类。走真实路径 11 张：`installL0` 把学习者的 L0（`l0All` 的终值 + 存下去时的视图 `extra.ds`）写进服务端 `workflows/L0.json`（用户本来就有 `L0.json` / `L1.json` 就不拍），再点侧栏「工作流」→ L0；模板那六张先用这条打开 L0 再走模板浏览；右键菜单用 `Page.rightClick`（`mousePressed` 带 `buttons: 2`，不带弹不出来）；进子图点节点底部的「进入子图」；退出来点面包屑根节点；关标签页点 × 再点「仍然关闭」。`removeL0` 删 `L0.json`、`L1.json` 并核对列表。
- 静态摆位 36 张：`l1Stage({ upTo, links, ... })` 从 L1 全图（`l1All`：L0 + 10 个节点，id 40–49）取节点子集和连线，`syncLinks` 让各节点的 `inputs[].link` / `outputs[].links` 和 `links` 对齐、切换 的端口类型跟着连线走；`pick` 是从 `l0Stage` 抽出来的通用子集函数（`l0Stage` 现在是它的一行特例，`l0-ksampler-values` 重拍核过）。整幅 `l1Canvas` 固定 scale 0.9 和锚点，各张之间节点不跳；近景沿用 `closeUp` / `linkShot`。
- 真拖两张：`Page.drag` 加了 `hook`（拖到终点停住、松手前调）和 `hold`；`l1-width-dragging` 在 hook 里核对 `30-in-0` 圆点已亮、截一张，松手后另存 `l1-width-input`。`l1-turbo-on` / `l1-turbo-off` / `l1-turbo-on-practice` 是真实点开关再截。
- 真出图五张：`l1RunShot`（出图前 `assertQueueEmpty` 清缓存，点「运行」，进度条到 40% 截一张，跑完读产物、比参照、删）；`l1-ratio-2-3-result` 用它的 `after` 钩子换机位截两张近景再用 `sharp` 左右拼。
- 实验记录本两张：`labScan` 加了参数（变量、取值），用上下方向键选到「模型 / LoRA（强度）」；`labFillRows` 加了参数，`LAB_ROWS_L1` 第四行多填 分辨率 `832×1248`、模型 `Turbo 1.0`；检查结果「错误 0 提醒 0 提示 0」。`openSite` 前先 `closeWorkflowTabs`（上一张真出图的标签页算已修改，不然导航被 beforeunload 挡住——全量连拍时栽过一次）。

留给 11（冷跑）核的：

- 第 12 步 Ctrl 点选、第 13 步拖出空位：学习者按课文能不能一次选中外拖到位；「拖到它和 Negative 之间空出两个节点宽」够不够具体。
- 第 8 步右键「另存为」：学习者会不会顺手按 `Ctrl+S`（常见问题已写）；另存后「多出一个叫 L1 的标签页」和他们的预期对不对。
- 第 2 步「进入子图」那一栏 learner 找不找得到（它在子图方块最底下）。
- 第 16 步「那一行左边亮起黄色圆点」在真屏幕上好不好看见。
- 第 15 步「倍数」改 16 之后 2:3 出的图是不是 832 × 1248（本机核过，等作者机器）。
- 三张真出图（Turbo、Full、2:3）在作者机器上与本课的 `l1-turbo-result`、`l1-full-result`、页尾 `l1-ratio-2-3` 一致；`L0.json` 另存后没变（`removeL0` 只删自己放的，作者自己存的 L0 由冷跑核）。
- 实验记录本第 54 步：`+ 新实验` 那一行的 分辨率、模型 两列输入框在页面上的位置好不好找。

评审：没有起子代理做两轴评审（本票没要求），自己按 Standards / Spec 两轴过了一遍 diff：删了没用到的常量（`L1_MODEL_LINKS`），`l1Products` 的声明挪到 `l1RunShot` 前并在主流程末尾列一遍；`pick` 抽出来后重拍 `l0-ksampler-values` 核过；`npx astro check` 会把 `figures-out/` 里自己的临时 `.mjs` 一起查（tsconfig 的 include 是 `**/*`），探测脚本已删，`figures-out/coldrun/setup08/baseline/bundle/`（08 留下的 ComfyUI 前端打包文件）只出 hint，没动。改动的文件比验收清单多 `figures.py`（`fig_l1` 加 `l1-ratio-2-3`，票面要求的）、课文正文（以界面为准）、README 和方案 §7.1（截图数量与拍法说明），都在本票范围内；`src/assets/figures/` 里删了 `l1-subgraph-compare.webp`、新增 60 张。

