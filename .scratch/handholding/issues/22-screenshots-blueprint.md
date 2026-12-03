# 22: 截图——03-03 的步骤图

**What to build:** 按 21 登记的待补图清单，给 `03-03` 拍全部步骤图：扩 `scripts/figures/screenshots.mjs`（辅助函数从票 03 / 07 / 10 / 13 / 16 / 19 的实现里取；各步的工作流状态另写 `scripts/figures/t2t-stage.mjs`，照 `l3-stage.mjs` 的办法内嵌 11 存下的那份 L1），用 CDP 原生输入触发侧栏「工作流」点 L1、标签页右键「另存为」、收起面板、「适应视图」、`Ctrl+A`、按住 `Shift` 点标题栏、点选区工具栏的「将选区转换为子图」/「编辑子图组件」/「发布子图」、双击标题改名、在右面板点 eye-off 图标和滚动、搜索框加 Markdown Note 并放下、双击便签正文粘全文、拖便签的角、顶栏「+」和 `Ctrl+S` 命名、搜索框加蓝图 / 分辨率选择器 / 保存图像、拖三条线、填前缀这些动作，近景裁剪加编号标注；两张结果图走前端真出图当参照登记；跑 `prepare-site.mjs` 转 WebP 并把 `src` 写回 frontmatter，直到 `npm run check:site` 的待补图清单里没有 `03-03`。

先读：票 19、16、10 的 Comments（怎么拍的、坑；19 的 `installL3Lora` / `removeL3Lora`、`addViaSearch` / `addValueNodeShot` / `dragListLinkL3L` / `dragLinkShotL3L` / `replaceLinkShot` / `pasteShot` / `selectThree` + `pressCtrlB` / `typeWidget` / `l3lCanvas` / `l3lRunShot`；10 的 Ctrl 点选 `modifiers`、右键 `buttons` 位；16 的 `installL1L3` / `removeL3`）、`screenshots.mjs` 文件头与 `l1-*` 的写法、`prepare-site.mjs` 的 MAP、comfyui 技能 §8 与 §6 第 36 条（这一课核出的界面事实和坑：选区工具栏的三种样子、「编辑子图组件」面板、Markdown Note、发布、节点库、新加节点跟着鼠标）、`figures-out/coldrun/l3bxx/cdp23.mjs`（带修饰键的拖动 / Shift 点选的旁路 CDP，`screenshots.mjs` 的 `Page` 要加 `shift` 位）、`figures-out/coldrun/l3lxx/scripts/prepare20.sh`（往服务端放文件、存基线的办法）、票 21 的 caption、「留给 22 核的界面事实」、`figures-out/coldrun/l3bxx/baseline/L1_subgraph-p21.json`（起草时照草稿走一遍存下的，22 拍完的和它比）。

前提：**起点是学习者 01-02 存下的 L1**：`figures-out/coldrun/l111/baseline/L1-built-r5.json`（sha256 `c85cf158…`；19 个节点、布尔值 关、前缀 `Anima/L1`），由脚本放进服务端 `workflows/L1.json`（照 16 的 `installL1L3`），拍完删；不重走 01-02 的 54 步。**这台机器的 `subgraphs\` 里有作者自己的 `Anima T2T.json`**（11-28 的，20815 字节，sha256 `68c229a0…`；`review-library` 那张就是它）：学习者发布之前库里没有同名蓝图，所以开拍前把它挪到 `figures-out/coldrun/l3bxx/baseline/`，拍发布那几张时库里是干净的，拍完放回并核 sha256——不挪的话「发布子图」会弹「覆盖现有子工作流？」，和学习者看到的不一样（要拍「覆盖」那一张就另说，21 没让它拍）。Nodes 2.0 开着，只截不点（§6 第 12 条）。21 留给 22 核的界面事实在这里定，以界面为准改课文并记在本票 Comments「与票面 / 21 不同的地方」。

决定：

- 渲染模式按 Nodes 2.0（Q22）；视口与缩放口径沿用前几课的步骤图（近景 1800 × 1200 起、DPR 2；整幅画布用 `wholeCanvasClip`）。L1 另存、收成子图、发布、新工作流四段各一张整幅（`t2t-canvas-converted` / `t2t-canvas-promoted` / `t2t-canvas-note` / `t2t-canvas-new`）；便签摆在子图左边、不压线，`t2t-stage.mjs` 文件头记下各节点的位置，课文里的方位词照它改。
- 走真实路径的几张（学习者第一次做的操作）：侧栏「工作流」点 L1、右键「另存为」输 `L1_subgraph` 两张（复用 10 / 16 的拍法；拍完 `L1_subgraph.json` 删）；收起「工作流」面板（点面板右上角的 ×，`sidebar-close-button`）、「适应视图」（右下角，aria「适应视图 (.))」）各一张；`Ctrl+A`（`Input.dispatchKeyEvent` 带 Ctrl，核右侧面板「选中了 19 个节点」和 19 个白边）、按住 `Shift` 点 分辨率选择器 的标题（`modifiers: 8`，核「选中了 18 个节点」）、再点 保存图像（「选中了 17 个节点」）——`screenshots.mjs` 的 `Page.click` 要加 `shift` 位（§6 第 36 条：Ctrl 点不取消选中）；点选区工具栏的「将选区转换为子图」（`[data-testid=selection-toolbox] [data-testid=convert-to-subgraph-button]`，核 `app.graph._nodes` 剩 3 个、新节点 `subgraph.name === "New Subgraph"`、三条线自动改接）；双击标题改名 `Anima T2T`（核 `title` 和 `subgraph.name`）；点标题选中 → 工具栏「编辑子图组件」（核右面板出现 `subgraph-editor-shown-section` / `-hidden-section`）→ 右面板上滚轮 → 点五个 eye-off（`subgraph-widget-toggle`，核子图节点 `inputs` 多出 unet_name / clip_name / vae_name / lora_name / value）→ 点空白处（核面板收起）；搜索框加 Markdown Note（双击空白、输 `MarkdownNote`、回车，核 `type === "MarkdownNote"`）、挪到位置点一下放下（核 pos 不再跟鼠标变）、双击正文（核 textarea `aria-label="编辑 text 内容"` 显示）、`Input.insertText` 粘 21 定稿的便签全文（读回核对）、点空白处（核 `.comfy-markdown-content` 里有 `<table>` 和 `<h1>`）、拖便签最右下角的角加宽（要抓到角上，§6 第 36 条；核 `size[0]` 变大、pos 没变）；点标题 → 工具栏「发布子图」（aria「发布子图」）→ 对话框「保存子工作流到节点库」（名字预填 `Anima T2T`，照截）→ 点「确认」（核 `subgraphs/Anima T2T.json` 出现、toast「已保存到节点库」）；`Ctrl+S`（核 `L1_subgraph.json` 在服务端、`document.title` 没有 `*`）；顶栏「+」（aria「创建空白工作流」）→ `Ctrl+S` 输名 `T2T` 确认（核 `workflows/T2T.json`）；搜索框输 `Anima T2T` 回车（核加的节点 `subgraph` 存在、定义 id 和发布的不一样、控件值是发布时的）、放下、搜 `ResolutionSelector` / `SaveImage` 各放下；三条线真拖（圆点到圆点，`dragLinkShot`；核 `graph.links` 数 3）；前缀 `Ctrl+A` 输 `Anima/T2T` 回车（`typeWidget`，读回）。
- 不走真实路径的（摆位）：选区工具栏三种样子的近景（多选 17 个 / 只选中子图 / 只选中便签；静态摆选中状态后截工具栏）、「编辑子图组件」面板两栏滚前 / 滚后的近景（静态摆提升状态后截右面板）、收成子图后 New Subgraph 节点的近景、点完五下之后子图节点的近景（四个下拉 + 开关，名字是英文）、Markdown Note 刚加 / 编辑框开着 / 渲染后的近景、搜索框里「Anima T2T Blueprint Subgraph Blueprints / User」那一条、蓝图节点上的值、运行中（画布上看不到进度条——进度事件在子图里面，画布上只有顶栏「运行」按钮在转；拍 `waitProgress` 时核一下节点上有没有进度条，照实改 caption）两张。
- 真出图当参照（从 21 定稿、22 拍完那张 `T2T` 图点 Run 栏「运行」提交，出图前 `POST /free` 清缓存）：成品 `t2t-result`（开关 关，1024²）、Turbo 试稿 `t2t-turbo`（蓝图上的开关打开，`value` 控件真点一下，8 / 1，1024²）。比对：`t2t-result` 和 `output/Anima/L0_00001_.png`（01-01 那张，`figures.py` 的 `l0-prompt-tags`）解通道字节逐字节相同（起草时核过两遍）；`t2t-turbo` 和 01-02 的 `l1-turbo-result`（有 src）或 `l1-turbo-vs-full` 左格缩到 512 比平均差（办法同 16 的 `compare-grids.mjs`）。产物前缀 `Anima/T2T`，落在 `output/Anima/T2T_00001_.png` / `T2T_00002_.png`；每张真出图单张存 `figures-out/t2t-<id>/`（PNG 加前端导出的 JSON），`prepare-site.mjs` 的 MAP 里登记，`src` 写回 03-03 frontmatter。
- 现有 2 张：`review-subgraph`、`review-library` 进正文（21 说了去哪），caption 按 21 改（加注是作者自己那张、控件名不同）；不重拍（`review-library` 的树和这版一样，起草时核过：子图蓝图 › 我的蓝图 › User）。
- 每张图一条命令并带 timeout（`timeout 120 node scripts/figures/screenshots.mjs --only <id>`）；每张开头照 `fresh()` 重新打开页面；弹层「打开、截、Escape」收尾，用 `P.overlays()` 确认为空；截前把鼠标挪到画布中间；导航前 `closeWorkflowTabs()`（另存过、改过的标签页算已修改，beforeunload 会挡导航；蓝图编辑页 `Ctrl+S` 后再关也会问）。搜索框加的节点跟着鼠标走：回车后读 `pos` 把鼠标挪过差值再点一下放下，再做下一个动作（§6 第 30 / 36 条）；双击便签正文要在便签没被别的东西盖着的地方；右面板上的滚轮落在 x≈1440、y 在面板中段；发布对话框的名字框预填着 `Anima T2T`，别多打字。
- 拍发布那几张之前：`subgraphs/Anima T2T.json`（作者的）挪到 `baseline/Anima-T2T-p22.json`，拍完放回并核 sha256 `68c229a0…`；自己发布出来的 `Anima T2T.json` 拍完删（核过结构再删：`definitions.subgraphs[0].name === "Anima T2T"`、10 个输入、17 个节点）。节点库面板那几张（我的蓝图 › User › Anima T2T）要在放回作者那张之前或之后拍，caption 说清库里是哪一张。
- 全部拍完比对服务端 `comfy.settings.json`、`workflows/`、`subgraphs/`、`input/`、`output/` 与开跑前一致（`L1.json`、`L1_subgraph.json`、`T2T.json` 已删，`subgraphs/` 只剩作者的 `Anima T2T.json` 且 sha256 没变，`output/Anima` 没有 `T2T_*`），队列为空，产物已删（记下删了几张），自己起的无头 Chrome 已关、临时目录已删。
- 输出仍到 `figures-out/screens/<图 id>.png` 与 `manifest.json`；在 `prepare-site.mjs` 的 MAP 里逐个登记（`dir: 'screens'`，`edge` 照前几课的步骤图）。界面截图不进 Releases 的原图 zip，确认 `embed_all.py` 跳过 `screens/`。
- 拍完对照 21 的 caption 核一遍界面文字（选区工具栏的提示、「编辑子图组件」两栏的行名、Markdown Note、对话框、toast、节点库、蓝图节点上的英文控件名），有出入以界面为准改课文（控件名照界面原文是文风的约定），并把出入记在本票 Comments。这一课页尾对照图是空的：核一下构建出来的页面「对照图」区块是不渲染还是空壳，空壳就改模板或课文（记在 Comments，★请作者看）。
- 收尾前把 21 定稿、22 拍完的两份前端 JSON 存到 `figures-out/coldrun/l3bxx/baseline/`（不入库，记 sha256），给 23 当对照：`L1_subgraph-22.json`（发布之后 `Ctrl+S` 那版，`app.graph.serialize()`；和起草时的 `L1_subgraph-p21.json` 归一后比，不一样的地方记下来）和 `T2T-22.json`（三条线接完、前缀填完、开关 关 那版）。

**Blocked by:** 21

**Status:** done（提交 1830374；2026-12-03 实现完毕，待冷跑（票 23）。52 张全拍：50 张界面图 + 2 张真出图，`check:site` 待补图清单里没有 03-03；成品和 `output/Anima/L0_00001_.png`、Turbo 试稿和 01-02 的 `t10-refs/turbo.png` 逐字节相同；服务端收尾和基线一致（作者蓝图放回 68c229a0…）。课文按界面改了四处（★请作者看，见 Comments「与票面 / 21 不同的地方」）。23 转 ready-for-agent）

- [x] `npm run check:site` 的待补图清单里没有 `03-03`；近景点开能读清界面上的字（全站剩 11 张，都是别的课的）
- [x] 走真实路径的几张拍的过程中没点任何会写设置的开关，`comfy.settings.json` 与开跑前一致（c4a5b5cc…，整批跑完 `serverUnchanged: true`）
- [x] Shift 点选那张是松手后的样子（右侧面板「选中了 17 个节点」，核过 selectedItems 17 个、34 / 33 不在里面）；「编辑子图组件」面板五下点完的近景能看出 10 行都在「节点上显示」栏（t2t-promote-value：inputs 10 样、值对）；便签编辑框那张是粘完全文、还没点别处的样子（textarea 还开着、右面板实时预览）
- [x] 两张真出图的比对结果记在 Comments；参照的来历、产物文件名记在 Comments
- [x] 作者的 `Anima T2T.json` 放回原处（sha256 `68c229a0…`，每张 after 钩子核）；自己发布的那份已删（副本存成 baseline/Anima-T2T-22.json）；现有 2 张的去向按票面做了（review-library 发布那一段、review-subgraph 总结，caption 没动）
- [x] 四项检查全过；课文按界面事实改的地方记在 Comments

## Comments

**2026-12-03 · 21 文字稿提交（312d1e0）时跟着变了的事实（代理写；21 同日结票，没有出入）。**

- **步数与图**：课文 50 步（票面估 55）、52 张待补图（估 58）；待补图清单以 21 登记的为准（`npm run check:site`）。段序照票面：另存一份来收拾 5 步 → 收成子图 5 步 → 定下露在外面的控件 11 步 → 加一张基线便签 7 步 → 发布到节点库 3 步 → 从蓝图起一张新工作流 15 步 → 练习 4 步。
- **多了第 5 步「往左拖画布」**：「适应视图」不扣侧栏面板，关了左面板、1600 × 1000 的窗口里 19 个只露 18 个，保存图像（x 1261–1396）被右面板（左缘 1291）盖住、标题栏只露 16 px；空白处往左拖 150 px 才全露。第 4 步（适应视图之后，保存图像 露一半）和第 5 步（拖过之后全露）各一张整幅。
- **选区工具栏会被右侧面板盖住**：`Ctrl+A` 后工具栏在选区上方（x 637–963，八个按钮全露）；Shift 点掉两个之后选区缩小、工具栏跟着挪到选区右上角，没拖画布时右半截被右侧面板盖住，第 9 步的「不对的话」按它写。多选时八个按钮（aria-label）：删除选定的项目 / 颜色 / 排列 / 框选节点 / 将选区转换为子图 / 忽略取消忽略选中节点 / 执行到选定的输出节点 / 更多选项；只选一个子图时：删除选定的项目 / 节点信息 / 颜色 / 解开所选子图 / 编辑子图组件 / 发布子图 / 忽略取消忽略选中节点 / 更多选项。悬停提示就是「将选区转换为子图」「发布子图」。
- **「编辑子图组件」面板**：右面板标题是子图名（旁边有铅笔图标，课文不用）。两栏头部各有按钮：「节点上显示」右上「全部隐藏」，「隐藏/嵌套参数」右上「全部显示」。每行两行字（上节点名灰、下控件名白）；**显示栏每行右边 🔗（禁用）+ ⋮，隐藏栏每行只有一个眼睛在最右、没有 ⋮**。隐藏栏 17 行的顺序：UNet加载器 unet_name / weight_dtype、加载CLIP clip_name / type / device、加载VAE vae_name、空Latent图像 batch_size、K采样器 sampler_name / scheduler / denoise、LoRA加载器（仅模型） lora_name / strength_model、整数 value ×2、浮点数 value ×2、布尔值 value。每行 58 px；1000 高的窗口滚之前只露前 6 行（到 vae_name）；提升三个之后显示栏长三行、隐藏栏整体下移，lora_name 要滚约 600 px，布尔值 value 再滚约 500 px。点眼睛后那一行立刻跳到显示栏（插在 `$$canvas-image-preview` 前面），子图节点多一栏（高 214 → 238 → … → 334），顺序 = 提升顺序。
- **改名**：双击标题文字 → 行内输入框 `node-title-input`，全选；回车后 `title` 和 `subgraph.name` 一起变。
- **Markdown Note**：搜 `MarkdownNote` 第一条叫 Markdown Note（分类 舒适 / utilities）；刚加 140 × 60、棕色；双击正文 → textarea（aria-label 编辑 text 内容）；粘 560 字 26 行后节点长到 671 px 高、宽度不变；**右侧面板的 text 一栏实时渲染 Markdown**（第 25 步粘完那一张要能看到右面板排好的表）；点空白后画布上也渲染（标题、表格、列表），高 641；右下角 20 × 20 的隐形把手（cursor se-resize），拖宽到 525 后表格三列不折行、高度不变。第 28 步多一张 `t2t-note-baseline`（改过「我现在的默认组合」那一行，值用 03-02 第 94 步那组）。
- **发布**：对话框「保存子工作流到节点库 / 子图名称： / 确认」，名字预填子图名且全选；确认后**右上角** toast（绿色对勾）「已保存到节点库 / 您可以在节点库的“子工作流蓝图”下找到您的子工作流蓝图」；文件 `subgraphs/<名>.json`。
- **节点库面板**：从上到下「全部节点」按钮、搜索节点…、已收藏 / 暂无收藏、子图蓝图 › 我的蓝图 › User › 各蓝图、Comfy 蓝图、COMFY 节点 分类；悬停一行出 删除（红）/ 编辑 / 书签 三个图标和节点预览弹层。`review-library` 是作者那张（旧版界面，没有「全部节点」按钮和搜索框），树一样，照票面不重拍，caption 说清是作者那张。
- **新工作流**：「+」新标签页叫 Unsaved Workflow (2)；`Ctrl+S` 弹「保存工作流 / 输入文件名： / 确认」预填且全选；搜索框输名字后「最相关」下一条，格式「<名> — Subgraph Blueprints / User | User generated subgraph blueprint」，右边 Blueprint 角标，悬停出预览（列 10 个输入和类型）；回车加节点、跟着鼠标、点一下放下；副本的 width / height 没接线时是数字框 1024，text / text_1 / seed 42 / 四个下拉 / value 开关都是发布时的值。
- **零碎**：侧栏「工作流」面板右上角的 × 是 aria-label「关闭侧边栏」；「适应视图 (.)」在右下角；空白处 `Ctrl` + 拖是框选、不带 `Ctrl` 是挪画布。
- **21 没核、22 拍时核的**：第 45 / 48 步「运行中」画布上看不到进度条、只有顶栏按钮在转和「1 个活动任务」（起草时跑过两次、产物逐字节相同）；第 41 步「宽度」拖到 width 那一栏上变输入圆点。
- 起点：11 存下的 `L1-built-r5.json`（sha256 `c85cf158…`）；学习者的 `L1_subgraph` 拍完和 `baseline/L1_subgraph-p21.json`（sha256 `103e273f…`）归一后比。

**2026-12-03 · 21 结票（作者通读通过，没有要改的）。** 课文 312d1e0 一字不动，上面这条清单照用，没有新的出入。21 里★请作者看的四处都按课文现状拍：第 5 步往左拖画布、便签全文三处、第 28 步、`title` 不加前缀。`review-library` 照票面不重拍。22 转 ready-for-agent，23 等 22。

**2026-12-03 起草。** 等 21 的三个问题定了再开工：问题 1 决定起点文件（草稿是 11 存下的 `L1-built-r5.json`；选 L3_lora 的话不重走前几课，但 `t2t-stage.mjs` 要内嵌 20 留下的那份并先删 30 多个节点）、问题 2 决定子图里有没有第二个 UNet加载器（备选多 4 张）、问题 3 决定 `t2t-turbo` 拍不拍、`T2T` 这张工作流存不存、控件要不要改名（改名多 5 张近景）。起草时代理已经用无头 Chrome 把草稿的步骤走了一遍（`figures-out/coldrun/l3bxx/`，不入库），两张结果图和参照逐字节相同，学习者的 `L1_subgraph` 存成 `baseline/L1_subgraph-p21.json`（sha256 `103e273f…`）——22 拍完的和它比。界面事实与坑在 comfyui 技能 §6 第 36 条。

**2026-12-03 · 实现完毕（待冷跑，票 23）。** 提交 1830374。52 张全拍：50 张界面图 + 2 张真出图（`t2t-result` / `t2t-turbo`），`check:site` 待补图清单里没有 03-03（全站剩 11 张，都是别的课的）；四项检查全过（build 0、check:site 0、astro check 0 errors 0 warnings、npm test 60 pass）。

怎么拍的：

- 各步的工作流状态在新文件 `scripts/figures/t2t-stage.mjs`：`t2tStage(step)`（第 10–31 步，L1_subgraph）/ `t2tWorkflow(step)`（第 32–50 步，T2T）。子图定义抄自票 21 走真实路径存下的 `L1_subgraph-p21.json`（去掉便签的内嵌副本 P21），「刚收成」的样子由它去掉后五个提升得到（定义 inputs 第 5–9 项、从输入节点来的内层线 31–35、内层节点对应控件的 link、外层节点 inputs / widgets_values 的后五项），再按前端的办法一个个推回去——去掉再推回去和 P21 逐字相同，只差输入的 uuid；真实路径收成之后 `app.graph.serialize()` 和 `t2tStage(10)` 比，只差一个显式的 `title` 字段和一个输出槽的 uuid。
- 走真实路径的 20 张（第 1–9 / 11–13 / 22–27 / 29–35 / 36–37 / 39–44 / 47 / 50 步）都从上一张的 stage 起做一个动作；每张开头 `fresh()`。静态的 6 张是整幅（第 10 / 21 / 28 / 44 步）和便签改默认组合（第 28 步）、搜索框之外的两张面板（第 14 / 18 步）。
- 整幅四张用 2100 宽的视口、scale 0.6（L1_subgraph 的三个节点跨 2834 图坐标宽）；第 10 步先真滚轮再摆（滚到 0.56 时 分辨率选择器 出了可见区，摆到放得下的 0.6）；便签那几张用 0.65、子图左上角在 (300, 150)，便签落点 (1300, 580) 投影到 (497, 380)，在右面板左边；T2T 那几张用 0.9、图坐标 (200, 100) 摆到 (150, 150)。
- 两张真出图走 Run 栏「运行」（`t2tRunShot`）：成品 `output/Anima/T2T_00001_.png`（30 s）和 `output/Anima/L0_00001_.png`（01-01 那张，`figures.py` 的 `l0-prompt-tags`）解 IDAT 逐字节相同；Turbo 试稿 `T2T_00001_.png`（6 s，第二次跑计数从头）和 `figures-out/t10-refs/turbo.png`（01-02 的 `ensureTurboFullRefs` 从 `l1-turbo-vs-full` 的 api 两路各接一个 保存图像 现出的）逐字节相同。prompt 里核：K采样器 `46:31` 的 steps ← 切换 `46:41` → 30 / 8、cfg ← `46:42` → 4 / 1，布尔值 `46:43` false / true，Turbo LoRA加载器 `46:35` 在 prompt 里。产物拍完删（共 2 张）。
- 服务端：`installT2T` / `removeT2T` 管学习者的 `L1.json` 和另存 / Ctrl+S 写出来的 `L1_subgraph.json` / `T2T.json`；发布那三张（对话框不发布、toast 发布）把作者的 `subgraphs/Anima T2T.json`（20815 字节，68c229a0…）挪到 `baseline/Anima-T2T-p22.json`，toast 那张发布出来的存成 `baseline/Anima-T2T-22.json`（17356 字节：`nodes` 1 个、定义 10 个输入 / 17 个节点，和 p21 的定义一样），第 34 / 35 步的 before 钩子把它装进节点库、after 卸掉、放回作者的。每张 after 核 sha256；整批跑完 `serverUnchanged: true`，队列空，Chrome 和临时目录已清。
- 给 23 的对照（不入库，`app.graph.serialize()` 存的）：`baseline/L1_subgraph-22.json`（c5a69425…；和 `L1_subgraph-p21.json` 归一后比，只差便签的位置 [1300, 580] vs [732, 215] 和便签文字（21 改的三处），其余相同）、`baseline/T2T-22.json`（f58d7a45…；三个节点 46 / 47 / 48、连线 1 / 2 / 3、副本的定义 Anima T2T 10 个输入 / 17 个节点、分辨率选择器 1:1 / 1 / 16、保存图像 前缀 Anima/T2T、开关 关）。
- 现有 2 张的去向照票面：`review-library` 在发布那一段之后、`review-subgraph` 在总结里，caption 没动（`review-library` 旧版界面，没有「全部节点」按钮和搜索框，树一样）。
- 页尾画廊：这一课为空时「对照图」区块整块不渲染（构建出来的页面没有 `<section class="figures">`，目录里也没有这项），不是空壳，模板不用改。

与票面 / 21 不同的地方（★请作者看）：

1. ★ **运行中的样子（第 45–46 / 48–49 步）**：运行时「运行」按钮不变、不转，旁边多出一个红色的 ×（取消）；Anima T2T 方块带上蓝框、顶上一条细细的蓝色进度条（画在画布上；进度事件的节点是 `46:31`，K采样器 在子图里面）。21 写的「按钮在转」「画布上没有进度条」是没真跑时写的（21 留给 22 核的）。改了：第 45 步「你会看到」、第 46 / 49 步标题「等顶栏的按钮停转」→「等红 × 消失」和正文、第 48 步「你会看到」、`t2t-running` / `t2t-running-turbo` 两条 caption、常见问题「画布上看不到进度条」那行。
2. ★ **第 4 步「只露出一半」→「只露出左边一条」**：适应视图之后 保存图像 在 x 1261–1396、右面板左缘 1291，只露出 30 px（21 量的是标题栏 16 px）。caption 同改。
3. ★ **第 21 步「右侧面板和工具栏都收起」→「右侧面板里的两栏收起，换成工作流总览；工具栏和白边也没了」**：取消选后面板本身不关，换回工作流总览。
4. **第 1 步 caption**：分辨率选择器 是整个被「工作流」面板压着的（x 150–275 都在 56–368 的面板后面），露一半的是 UNet加载器 / 加载CLIP / 加载VAE 那一列；caption 改成这样，正文「分辨率选择器 在最左边」没动。
5. **第 18 / 20 步的滚动**：面板滚到底（scrollTop 645）时「布尔值 value」已经整个露出来，第 20 步的「再滚一下」在 1600 × 1000 的窗口里是空操作；`t2t-panel-scrolled` 拍的是滚到底的样子（caption 列的行都在）。课文没改（学习者的窗口高度不一定）。
6. **第 28 步**：03-02 第 94 步的今日基线和便签的起点值是同一组，机器上改完文字不变；`t2t-note-baseline` 框的是那一行。
7. **第 32 步**：新标签页叫 Unsaved Workflow (2) 的前提是学习者已经有一张空白的 Unsaved Workflow——机器上 `fresh()` 之后自带的那张叫 (2)，先关掉再点「+」叫 Unsaved Workflow，再开着 L1、L1_subgraph 时点「+」才是 (2)，照学习者的序列做。
8. **副本的节点 id**：节点 id 的计数器跨工作流接着数，学习者照课文做副本是 46、分辨率选择器 47、保存图像 48（`t2tWorkflow` 照这个）；真实路径那张（`t2t-instance-placed`）机器上是 62（同一会话里前面载过别的图），只记不核。
9. **便签的位置**：子图右边、保存图像 左边、连线下方的 [1300, 580]（课文第 22 / 23 步「Anima T2T 右边、保存图像 左边的空白处」「放到 Anima T2T 和 保存图像 之间」）；p21 存的是子图左上 [732, 215]。
10. **拖角之后的宽度**：从 140 拖到 540（课文说「拖到表格不折行」），表格三列不折行；便签的高度在粘全文后 DOM 自己长到 447 px，模型里的 size 拖角之后才同步。
11. **`t2t-converted` 的裁剪**只到方块右边（保存图像 那条线出画）：面板开着放不下整幅，整幅的留给第 10 步那张。
12. **坑（记在 comfyui 技能 §6 第 38 条）**：搜索框输完字、回车之前不能动鼠标（挪进对话框就悬停到某一行，第 39 步加成了 SaveImageTextDataSetToFolder）；右面板被页面内样式藏起来时行文字没换行、找不到能滚的容器；live 节点上 `widgets_values` 是 undefined；pi 的 `read` 现在只有三个槽位是新图。

留给 23（冷跑）核的：

- 起点：11 存下的 `L1-built-r5.json`（c85cf158…）放进 `workflows/L1.json`；作者的 `Anima T2T.json` 挪开、收尾放回（68c229a0…）。
- 存下的 `L1_subgraph.json` 和 `baseline/L1_subgraph-22.json` 比（节点 id 字符串化、位置之外 0 处不同；便签在 [1300, 580]）、`T2T.json` 和 `baseline/T2T-22.json` 比（46 / 47 / 48、连线 1 / 2 / 3、定义是蓝图的副本）；`subgraphs/Anima T2T.json` 的结构和 `baseline/Anima-T2T-22.json` 一样（1 个节点、10 个输入、17 个内层节点）。
- 两张产物 `Anima/T2T_00001_` / `_00002_` 和 `figures-out/t2t-result` / `t2t-turbo` 逐字节比；history 里 K采样器 的 id 是 `46:31`，steps / cfg 顺着 切换 解出 30 / 4 和 8 / 1。
- 运行中：红 × 出现、「1 个活动任务」、Anima T2T 蓝框 + 顶上细进度条；完成后红 × 消失，保存图像 里出图。
- 学习者会不会卡在：第 18 / 20 步的滚动（滚到底之后「再滚一下」没反应）、第 21 步面板换回总览（课文原写「收起」）、第 32 步标签页的编号、第 36 / 39 步搜索框回车前动了鼠标、第 41 步拖到 width 那一栏上、第 27 步拖角抓到的是边。

23 转 ready-for-agent。
