# 13: 截图——02-01 的步骤图

**What to build:** 按 12 登记的待补图清单，给 `02-01` 拍全部步骤图：扩 `scripts/figures/screenshots.mjs`（辅助函数从票 03 / 07 / 10 的实现里取），用 CDP 原生输入触发侧栏「工作流」、标签页右键「另存为」、拔线、往 创建列表 接多条线、复制分支、改批量大小、COMBO 下拉这些动作，近景裁剪加编号标注；列表法几张的真出图当参照登记；跑 `prepare-site.mjs` 转 WebP 并把 `src` 写回 frontmatter，直到 `npm run check:site` 的待补图清单里没有 `02-01`。

先读：票 10、03、07 的 Comments（怎么拍的、坑；10 的 `installL0`、`learnerL0()`、右键的 `buttons` 位、Ctrl 点选的 `modifiers`、另存为的拍法）、`screenshots.mjs` 文件头与 `l1-*` 的写法（`fresh()`、`stage / closeUp / canvasView`、`wholeCanvasClip`、`cropAround`、`rowPin / dotPin / inputPin`、`linkShot`、`clickPlus / openSearch / saveAsL0`、`waitProgress / assertOneActiveTask`、`closeWorkflowTabs`、`P.*`）、`prepare-site.mjs` 的 MAP、comfyui 技能 §8 与 §6 第 12–22 条、票 12 的 caption、「开工前核的事实」与「留给 13 核的界面事实」、`figures-out/coldrun/l111/scripts/prepare11.sh`（往服务端 `workflows/` 放文件的办法）。

前提：本机模型齐全；Nodes 2.0 开着，只截不点（§6 第 12 条）。**起点是 11 存下的 L1**：`figures-out/coldrun/l111/baseline/L1-built-r5.json`（sha256 `c85cf158…`；第 5 轮第 39 步存的，19 个节点、布尔值关、1:1、30 / 4、LoRA 1.0——正是 02-01 要的 Full 模式起点），由脚本放进服务端 `workflows/L1.json`（照 10 的 `installL0`），拍完删；不重走 01-02 的 54 步。12 留给 13 核的界面事实在这里定，以界面为准改课文并记在本票 Comments「与票面 / 12 不同的地方」。

决定：

- 渲染模式按 Nodes 2.0（Q22）；视口与缩放口径沿用前三课的步骤图，整幅画布用 `wholeCanvasClip`。L1 的 19 个节点已经摆满一屏，02-01 新加的节点放 K采样器 右下另起一列，整幅机位以能看清为准，必要时 `canvasView` 拉远一级。
- 走真实路径的几张（学习者第一次做的操作）：侧栏「工作流」点 L1、标签页右键「另存为」输 L2 / `L2_label`（复用 10 的拍法）；拔线（`Input.dispatchMouseEvent` 从输入圆点按下、拖到空白处松手，拖动中与松手后各一张）；往 创建列表 接第二条线（接满后输入口多出来的那一下，按 12 核出来的事实：是多出一个口还是点「+」）；复制分支（选中三个节点后 Ctrl 拖，或 Ctrl+C / V——哪个行用哪个，记下来，课文只写一种）；「批量大小」数字框改 4；通用 Primitive 的值类型下拉选 COMBO、「采样器名称」的选项（「打开、截、Escape」收尾）；关标签页时的「仍然关闭」对话框（复用 10 的 `l1-close-dialog`）。拖 PNG 那套本课用不上。
- 不走真实路径的（摆位）：六个 浮点数、创建列表、图像表格、绘制文本叠加、通用 Primitive 放下后的近景，值标在控件行上；每条连线一张（`linkShot`，标出起点圆点与落点）；图像表格 的控件近景（列数 / 单元格宽度 / 单元格高度 / 间距 以界面为准）；绘制文本叠加 的控件近景；布尔值 关着的那张（第 1 段核对 Full 模式）；每段末一张整幅「现在应该长这样」（从 L1 到 L2 后、一维后、二维后、标签分支后、采样器后）；运行中的进度条（`waitProgress`）；保存图像 里的每张网格。
- 真出图当参照（从 12 定稿的前端 L2 图点 Run 栏「运行」提交，出图前 `POST /free` 清缓存）：列表法 cfg 一维（6 格、列数 3、单元格 512，按 12 定）、cfg × 种子（批量 4，6 行 × 4 列）、采样器 6 个（COMBO 列表；要是两个列表叠成二维就是 36 格，按事实）、steps（练习那张）、标签分支三张（对现有 `l2-labeled`：解 PNG 比通道字节，办法同 07 / 10；不一致就找原因——字体、单元格、列数、图像批次——记下来，12 定课文怎么写）。产物前缀 `Anima/L2`，落在 `output/Anima/L2_0000N_.png`；每张真出图单张存 `figures-out/l2-<id>/`（PNG 加前端导出的 JSON），`prepare-site.mjs` 的 MAP 里登记成对照图（原图进 Releases 的 zip，下次打 `figures-v2` 时带上），`src` 写回 02-01 frontmatter。按项配对那条要是核出来能，列表法的几张就带标签；不能就不带，caption 写明。
- 现有 5 张（`l2-cfg-sweep`、`l2-steps-sweep`、`l2-samplers`、`l2-cfg-seeds`、`l2-labeled`）与 `public/workflows/L2-sweeps.json` 的去向按作者对问题 2 的定：留页尾作参考就在 caption 加「分支法、带标签」，并从 13 拍完的前端导一张列表法的 L2 进 `public/workflows/`；要重出的用前端真出图替换，`figures.py` 的 `fig_l2` 不再跑这一组。
- 每张图一条命令并带 timeout（`timeout 120 node scripts/figures/screenshots.mjs --only <id>`）；每张开头照 `fresh()` 重新打开页面；弹层「打开、截、Escape」收尾，用 `P.overlays()` 确认为空；截前把鼠标挪到画布中间；导航前 `closeWorkflowTabs()`（另存过、改过的标签页算已修改，beforeunload 会挡导航）。
- 全部拍完比对服务端 `comfy.settings.json`、`workflows/`、`subgraphs/` 与开跑前一致（`L1.json`、`L2.json`、`L2_label.json` 已删，`subgraphs/` 没有多出东西），队列为空，产物已删（记下删了几张），自己起的无头 Chrome 已关、临时目录已删。
- 输出仍到 `figures-out/screens/<图 id>.png` 与 `manifest.json`；在 `prepare-site.mjs` 的 MAP 里逐个登记（`dir: 'screens'`，`edge` 照前三课的步骤图）。界面截图不进 Releases 的原图 zip，确认 `embed_all.py` 跳过 `screens/`。
- 拍完对照 12 的 caption 核一遍界面文字（创建列表 的输入口、图像表格 的控件名、通用 Primitive 的下拉、批量大小、绘制文本叠加 的控件名），有出入以界面为准改课文（控件名照界面原文是文风的约定），并把出入记在本票 Comments。
- 收尾前把 12 定稿、13 拍完那张 L2 的前端 JSON 存一份到 `figures-out/coldrun/l2xx/baseline/L2-13.json`（不入库，记 sha256），给 14 当对照：14 存下的 L2 和它比，不一样的地方记下来。

**Blocked by:** 12

**Status:** ready-for-agent（12 已于 2026-12-01 结票。拍图的依据是 12 定稿的课文和 12 Comments：标 ✅ 的七条界面事实开工时已核过、照做，没标的四组（字符串 的「值」与四组节点的摆位、实验记录本 5 张、七张结果图、导出列表法的 L2）在这里定；票面里跟着 12 变了的八处见 Comments 第一条）

- [ ] `npm run check:site` 的待补图清单里没有 `02-01`；近景点开能读清界面上的字
- [ ] 走真实路径的几张拍的过程中没点任何会写设置的开关，`comfy.settings.json` 与开跑前一致
- [ ] 拔线两张能看见拖动中与松手后；接多条线那张能看见输入口多出来；复制分支的办法记在 Comments
- [ ] 列表法的几张真出图与标签分支那张（对 `l2-labeled`）的比对结果记在 Comments；参照的来历、产物文件名记在 Comments
- [ ] 现有 5 张与 `L2-sweeps.json` 的去向按作者定的做了
- [ ] 四项检查全过；课文按界面事实改的地方记在 Comments

## Comments

（怎么拍的、与票面 / 12 不同的地方、留给 14 核的，写在这里。）

**2026-12-01 票面里过期的事实（12 结票时代理记；以 12 定稿的课文和 12 Comments 为准）。**

12 做完后课文和起草 13 时不一样了，票面这八处照下面改：

1. **采样器用 字符串（`PrimitiveString`）列表，不是 通用 Primitive 的 COMBO 下拉。** 通用 Primitive 只在前端里有、驱动不了 创建列表（12 Comments「开工前核的事实」第 2 条）。票面里「COMBO 下拉」「通用 Primitive 的值类型下拉选 COMBO」「通用 Primitive 放下后的近景」都不拍。要拍的是：第 36–41、52–57、88 步 字符串 的「值」（12 记的是单行文本框、回车确认，没核，在这里定）；第 65 / 89 步从 创建列表 的「列表」拖到 采样器名称 / 调度器 的下拉框上、下拉框变成输入口（那一行左边亮黄点）；第 87 步拔掉之后下拉框自己回来、显示 euler。
2. **节点名照界面原文是 绘制文字覆盖**，不是 绘制文本叠加：正文第 33–35 步（VAE解码 → 绘制文字覆盖 → 图像表格），练习第 95–97、105–107 步。
3. **复制分支的办法已核**（12 Comments 标 ✅）：选中 K采样器 → VAE解码 → 绘制文字覆盖 三个节点，`Ctrl+C`、`Ctrl+Shift+V`，粘出来的三个连着、并保留连到外部输出的线；`Ctrl+V` 不保留。课文第 98–100 步只写这一种，不走 Ctrl 拖。
4. **接多条线与拔线已核**：创建列表 刚加上是 input0、input1 两个口，接满到只剩一个空口时下面多一个，最多 10 个（第 11、13 步）；拔线（第 18、84、87 步）是按住输入圆点拖到空白处松手、弹「搜索节点」搜索框，Esc 关掉线才没。票面要的「拖动中与松手后各一张」照拍，第 18 步那张拍不拍关掉搜索框之后的样子在这里定。
5. **两个列表叠不成二维**（按项配对），没有 36 格；调度器单独扫一遍（第 87–91 步）。结果图七张，清单在 12 Comments「留给 13（截图）核的界面事实」倒数第二条：`l2-cfg-grid`、`l2-cfg-seeds-grid`、`l2-cfg-seeds-list`、`l2-samplers-list`、`l2-steps-result`、`l2-schedulers-list`、`l2-label-result`；票面「真出图当参照」那条里的「COMBO 列表」「36 格」作废。
6. **分支法在练习里、从 L1 起**（第 93 步：点侧栏的 L1，在它的标签页上另存为 `L2_label`；第 104 步加 批量图像）。所以起点 `L1-built-r5.json` 放进服务端之后，除了另存 L2，还要照第 93 步另存一张 `L2_label` 拍分支那几张；产物是 `Anima/L2_label_00001_.png`。票面收场那条列的 `L2_label.json` 照删。
7. **整幅图以课文登记的六张 `l2-canvas-*` 为准**（`l2-canvas-list`、`l2-canvas-1d`、`l2-canvas-label`、`l2-canvas-samplers`、`l2-canvas-steps`、`l2-canvas-branch`），票面「每段末一张整幅」那句照这六张拍。`check:site` 现在列出 02-01 的 119 张待补图（全站 131 张），就是本票要清掉的那一页。
8. **现有 5 张的去向已定、12 已做**，13 不用再定：`l2-cfg-seeds`、`l2-cfg-sweep`、`l2-steps-sweep`、`l2-samplers` 四张的 caption 注明了「分支法出的、带标签」，`l2-labeled` 本身就是分支法的图、caption 没加注（要不要补，13 顺手定）。留给 13 的是从拍完的前端导一张列表法的 L2 进 `public/workflows/`，并把 `resources/workflows.md` 里 `L2-sweeps.json` 那一行的说明改成分支法的说法（那行现在写的是「CFG 3、3.5、4、4.5、5、6 的单行扫描」，31 个节点）。
