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

**Status:** done（2026-12-01 实现完毕，待冷跑，票 14。123 张全拍、`check:site` 的待补图清单里没有 02-01；课文改成 117 步——真出图核出三处「两个列表叠在一个节点上按项配对」的排法问题各加一步拔线、两处「把列表连回文字」各加一步，karras 调度器在这个模型上发白；第 20 / 98 步「保存图像 先往右拖开」折在原步里没拆成单独的步，请作者看。见 Comments）

- [x] `npm run check:site` 的待补图清单里没有 `02-01`；近景点开能读清界面上的字
- [x] 走真实路径的几张拍的过程中没点任何会写设置的开关，`comfy.settings.json` 与开跑前一致
- [x] 拔线两张能看见拖动中与松手后；接多条线那张能看见输入口多出来；复制分支的办法记在 Comments
- [x] 列表法的几张真出图与标签分支那张（对 `l2-labeled`）的比对结果记在 Comments；参照的来历、产物文件名记在 Comments
- [x] 现有 5 张与 `L2-sweeps.json` 的去向按作者定的做了
- [x] 四项检查全过；课文按界面事实改的地方记在 Comments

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

**2026-12-01 实现完毕（代理做；待冷跑，票 14）。**

验收怎么验的：

- `npm run check:site`：待补图清单里没有 `02-01`（全站剩 12 张，都是别的课的）；本课 128 个 id 全部有 `src`（116 张界面截图 + 7 张结果图 + 原有 5 张），构建产物里没有占位块。近景都是 DPR 2 的 1800×1200 起；六张整幅画布是 2900×1250 的视口、scale 0.7（L2 连拖开的 保存图像 有 3900 宽，`l1-*` 是 2800×1100、0.9）；整幅每张 4282–5688 像素宽。
- 走真实路径的 16 张：侧栏「工作流」点 L1、右键「另存为」L2 / L2_label 三张（`installL1` / `installL1L2` 把学习者的 `L1.json`（和练习前的 `L2.json`）放进服务端 `workflows/`，`removeL1` 删掉 L1 / L2 / L2_label 三个文件并核对列表）；拔线五张（`l2-unplug-cfg` 拖动中 + 松手后两张拼，`l2-unplug-cfg-list` / `-label-6` / `-sampler` / `-steps-list` 四张 Esc 之后）；往 创建列表 接前两条线两张（真拖，核对口数变成 2 / 3）；把列表拖到控件上三张（`l2-link-list-text` / `-sampler` / `-scheduler`，核对这些控件行的下拉框 / 文本框没了、多出输入圆点）；Ctrl 点选一张、`Ctrl+C` / `Ctrl+Shift+V` 粘分支两张。全程没点任何会写设置的开关。
- 服务端状态和开跑前比：`comfy.settings.json` sha256 `c4a5b5cc…` 一致；`workflows/` 只剩 `测试1.json`；`subgraphs/` 还是 `Anima T2T.json`；队列空；`output/Anima` 的文件清单（26 个）和 `output/` 顶层与开跑前一致，产物都已删；自己起的无头 Chrome 都退了，`%TEMP%` 下没有 `anima-course-shots`。基线和比对记录在 `figures-out/coldrun/l2xx/baseline/`（不入库）。
- 真出图七张走 Run 栏「运行」（`l2RunShot`：摆好 `l2Stage(step)` / `l2LabelStage(step)`，进度条到 40% 截一张，跑完读产物），产物都是 `output/Anima/L2_00001_.png` / `L2_label_00001_.png`（每张拍完就删，所以下一个还是 00001；学习者连着出是 `L2_00001_` 到 `L2_00006_`：一维、二维、带字二维、采样器、steps、调度器，分支是 `L2_label_00001_`）。修课文时 steps 重出了三次、采样器两次、调度器两次，同一张图每次逐字节一样。
- 四项收尾检查全过：build 退出码 0、`check:site` 退出码 0（死链 0，文风 505 个文件无违规）、`astro check` 0 errors 0 warnings、`npm test` 60 pass。

真出图的比对结果（`figures-out/coldrun/l2xx/tools/compare.mjs`，不入库；遮掉每格左上角 320×90 的字再比通道字节）：

1. `l2-cfg-grid` 对 `l2-cfg-sweep`（分支法、字号 5.5）：1544×1028，格子外 0 字节不同。
2. `l2-samplers-list` 对 `l2-samplers`：格子外 0 字节不同。**第一次出的不一样**（六张每张 cfg 不同）——cfg 列表还接着 K采样器，见下面「与票面 / 12 不同的地方」第 1 条；加了第 52 步重出才一样。
3. `l2-steps-result` 对 `l2-steps-sweep`：格子外 0 字节不同（最后一格都空着）。前两次出的不一样（带采样器名、六张），原因同第 1 条。
4. `l2-label-result` 对 `l2-labeled`：1544×512，格子外 0 字节不同，字那块 5407 字节不同——只差字号：把 `l2-labeled.api.json` 三个 TextOverlay 的 font_size 改成 5.0 重出（`compare.mjs relabel`），和 `l2-label-result` 逐字节相同。课文的三个「和页尾那张一样」改成「画面一样，字略小」。
5. `l2-cfg-seeds-grid` / `l2-cfg-seeds-list` 对 `l2-cfg-seeds`：页尾那张是每行一张 384 格的网格再上下拼，没法逐字节比；前五行逐格缩到 384 后平均差 0.7–1.0（缩放核），构图一致。
6. `l2-schedulers-list`：没有参照（新登记）；**karras 那格发白、过曝**，见第 5 条。

参照的来历：七张都是前端出的，`.api.json` / `.workflow.json` 是从 PNG 的 tEXt / iTXt 块里抽出来的（前端嵌的 prompt 和 workflow）。`prepare-site.mjs` 的 MAP 里这七条 `dir: '<id>'`，原图下次打 figures-v2 时进 zip（`embed_all.py` 跳过 `screens/`，这七个目录会被收进去；`--check` 这次没跑，要 venv 和服务端）。

现有 5 张与 `L2-sweeps.json` 的去向：四张 caption 12 已加注；`l2-labeled` 的 caption 补了「分支法出的：三个 K采样器 各接一个标签，字体大小 5.5」。`public/workflows/L2-list-sweeps.json` 是前端序列化的第 96 步那张 L2（48 个节点、48 条线，PNG 里嵌的 workflow，视图改成能看全）；`resources/workflows.md` 加了一行，`L2-sweeps.json` 那行改成「分支法、带标签、页尾那张」，「九条」改「十条」。

留给 14 当对照的：`figures-out/coldrun/l2xx/baseline/L2-13.json`（sha256 `597f91d1…`，就是 public 那份）、`L2_label-13.json`（sha256 `36ce6846…`，第 117 步之后那张）。

与票面 / 12 不同的地方（都是界面事实或真出图核出来的，以界面为准改了课文；细节在 comfyui 技能 §6 第 27 条）：

1. **步数 117（12 是 113）：新加四步（第 52 / 85 / 90 / 93 步），都是真出图核出来、不按这样做结果就错的；另把 12 的第 87 步挪到扫 steps 之前（第 84 步）。** 两个列表接进同一个节点是按项配对、按长的出图、短的那个从头再轮一遍，不报错：
   - **第 52 步 把 创建列表 从 K采样器 的 cfg 上拔掉**（新图 `l2-unplug-cfg-list`）。12 的课文扫完 cfg 之后 cfg 列表一直接着，扫采样器时六张每张 cfg 不同（3 / 3.5 / 4 / 4.5 / 5 / 6），和页尾 `l2-samplers` 对不上；拔掉之后 cfg 回到 L1 带来的 4，六张和页尾那张除字以外逐字节相同。
   - **第 84 步 把 创建列表 到 采样器名称 的线拔掉**（12 的第 87 步，挪到扫 steps 之前）：不拔的话采样器列表和 steps 列表按项配对，第一次出的是六张带采样器名的「steps」图。
   - **第 85 步 把 标签列表 连回 绘制文字覆盖 的「文字」**（新图 `l2-link-label-text-back`）：12 的第 66 步把采样器列表拖到「文字」上顶掉了标签列表那条，标签 字符串 从此不进 绘制文字覆盖，第 83 步把它们改成 steps 不会让图上写字。
   - **第 90 步 把 创建列表 从 K采样器 的「步数」上拔掉**（新图 `l2-unplug-steps-list`）：不拔的话扫调度器六张 steps 各不相同（simple 那张 10 步、karras 那张 30 步……）。
   - **第 93 步 把 采样器列表 连回 绘制文字覆盖 的「文字」**（新图 `l2-link-sampler-text-back`）：第 85 步接回标签列表之后，扫调度器时字要是调度器名。
   - 步号对照：1–51 同 12；53–83 = 12 的 52–82；84 = 12 的 87；86–89 = 12 的 83–86；91–92 = 12 的 88–89；94–117 = 12 的 90–113。12 / 14 票面里的「第 83–84 步」「第 66 步」「第 99–100 步」是现在的 86–87、67、102–103。
2. **第 17 步：接满 input5 之后下面又多出一个空口 input6**，不是「不再多出口」（12 没核这条）：创建列表 刚加上两个口，接满才多一个、最多 10 个、拔掉不收回。第 17 步的「你会看到」和 caption 改了。
3. **第 20 / 98 步：保存图像 先往右拖开。** L1 里 VAE解码 和 保存图像 只隔 60 像素，图像表格（270 宽）放不进「两者之间」。课文在两步里各加了一句「按住 保存图像 的标题栏往右拖三个节点宽，和上一课拖 K采样器 一样」（第二次起一句话写小动作），没拆成单独的步；**请作者看要不要拆**（拆的话后面的步号再顺延）。截图里 保存图像 挪了 1100。
4. **方位词改了三处**：绘制文字覆盖「在 VAE解码 和 图像表格 之间」（原图像表格 左上方）；六个标签 字符串「在 VAE解码 下面」（原 Positive 和 Negative 下面——那下面放不下一列再加一个 创建列表，第三个 切换 那一列挡着）；第四个 创建列表「在五个 整数 右下方、六个 字符串 那列的下面」（原右边，右边是 字符串 那列）。各节的位置见 `l2-stage.mjs` 文件头。常见问题「两个列表不一样长，运行报错」改成实际的样子，另加「cfg 的 创建列表 没拔」一条。
5. **karras 调度器在这个模型上发白、过曝**（euler、cfg 4、30 步；simple / sgm_uniform / beta / ddim_uniform / normal 几乎一样）。第 95 步读图那句、页尾速查的调度器行、常见问题各改 / 加了一条。
6. **字号**：绘制文字覆盖 默认 字体大小 5.0，页尾分支法那几张的标签是 5.5。第 89 / 115 步和三张 caption 写成「画面一样，字略小」。
7. 界面文字逐项核过，和课文一致的有：创建列表 的 input0 / input1 / 列表；图像表格 的 图像 / 列数 / 单元格宽度 / 单元格高度 / 间距 / BETA / 显示高级输入；绘制文字覆盖 的 文字 / 字体大小 5.0 / 颜色 #ffffff / 位置 top / 对齐 left / 描边 开着；字符串 的 值（单行文本框）；整数 的 数值 + 固定值 铅笔；批量图像 的 image0 / image1 / 图像；拔线弹「搜索节点」；采样器名称 拔掉后下拉框回来显示 euler；浮点数 显示 3.0 / 3.5。改了的：caption 里「VAEDecode」→ VAE解码；`l2-label-paste` 的 caption 加了「三个还选着（白边），上面浮着一条节点工具栏」「第二个 VAE解码 的 vae 也接着」。
8. **复制分支**用 `Ctrl+C` / `Ctrl+Shift+V`（12 定的；核过六条外部线和 VAE解码 的 vae 都保留，`Ctrl+V` 不保留）。粘出来的位置：选区左上角那个 K采样器 的左上角落在鼠标的图坐标上；第二、三支落在第一支下面 330 / 660 处，截图和 `l2LabelStage` 一致。粘出来的还选着，选区上方浮出节点工具栏，`l2-label-paste` 里它盖住了第一支 绘制文字覆盖 的「对齐」行——界面自己的样子，没处理。
9. **拔线**：第 18 步拍成两张拼（左拖动中线头跟着鼠标、右松手后搜索框），第 52 / 84 / 86 / 90 步四张是 Esc 之后的近景；cfg / 步数 / 采样器名称 的数字框、下拉框回来显示的是 L1 带来的值 4 / 30 / euler。
10. **产物文件名**：`Anima/L2` → `output/Anima/L2_00001_.png` 起；分支 `Anima/L2_label_00001_.png`。和 12 核的一致。
11. 整幅画布六张 `l2-canvas-*` 用 2900×1250、scale 0.7；近景改用 `focus` 按节点自动定锚（`l1-*` 是手写锚点），连线用 `linkShotL2`（按两个节点的跨度定缩放）。
12. 实验记录本五张是逐张累积的（`labL2`），今日基线那张检查结果「错误 0 提醒 0 提示 0」，前四张各有一条蓝色提示「还没写今日基线」——课文第 115 步说「检查结果里没有蓝色提醒」，只对最后一张成立，没改。

怎么拍的（重拍的人看这里；细节在 `screenshots.mjs` 文件头、02-01 那段的注释和 `l2-stage.mjs` 文件头）：

- 各步的工作流状态在 `scripts/figures/l2-stage.mjs`：`L1_LEARNER` 是学习者那份 L1 的精简副本（节点 id 10–43），02-01 新加的节点 id 从 44 起、连线 id 从 25 起；`l2Stage(step)` / `l2LabelStage(step)` 给第 step 步做完之后的样子，和课文用同一套步号（课文改步号就改那里）。`screenshots.mjs` 里 116 张分四类：静态摆位 88 张（`focus` / `linkShotL2` / `l2Canvas` / `columnShot` / `listLinkShot`），走真实路径 16 张，真出图 7 张（进度条 + 结果），实验记录本 5 张。
- 新加的调试口：`node scripts/figures/screenshots.mjs --run probe.mjs`（Node 侧模块，ctx 里有 page 和常用辅助函数，能用 CDP 原生输入），探测用的脚本没留在仓库里。

留给 14（冷跑）核的：

- 第 20 / 98 步「往右拖三个节点宽」，学习者拖出来的空位够不够放 绘制文字覆盖（400 宽）+ 图像表格（270 宽）；不够的话第 34 步有「不对的话」。
- 第 52 / 84 / 90 步三处拔线学习者会不会漏；漏了第一次出的图就是六张 cfg 或 steps 不同的——第 69 / 89 / 95 步的「不对的话」现在没写这个样子的退路，要不要加由 14 定。
- 第 85 / 93 步两处「连回文字」是拖到已经接着线的圆点上（第 24 步讲过顶掉），学习者会不会犹豫。
- 真屏幕上 karras 那张的发白好不好看出来；第 95 步那句读图。
- `L2-13.json` 和学习者存下的 L2 比：节点 id 会不一样（前端给新节点分配的 id 跟学习者加节点的顺序走），按 type + 输入名比；`L2_label-13.json` 同理。

评审：没有起子代理做两轴评审（本票没要求）；自己按 Standards / Spec 过了一遍 diff。`npx astro check` 会把 `figures-out/coldrun/l2xx/tools/` 里的三个 .mjs 一起查，只出 hint。改动的文件比验收清单多 `scripts/figures/l2-stage.mjs`（新）、`public/workflows/L2-list-sweeps.json`（新）、`src/content/resources/workflows.md`、README、方案 §7.1、comfyui 技能 §6 第 27 条，都在本票范围内。
