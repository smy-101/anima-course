# 19: 截图——03-02 的步骤图

**What to build:** 按 18 登记的待补图清单，给 `03-02` 拍全部步骤图：扩 `scripts/figures/screenshots.mjs`（辅助函数从票 03 / 07 / 10 / 13 / 16 的实现里取；各步的工作流状态另写 `scripts/figures/l3l-stage.mjs`，照 `l3-stage.mjs` 的办法内嵌 17 存下的那份 L3），用 CDP 原生输入触发侧栏「工作流」、标签页右键「另存为」、拨 布尔值、顶掉、加节点、下拉选文件、拖成输入口、拔线、`Ctrl` 点选、`Ctrl+B`、粘提示词这些动作，近景裁剪加编号标注；`models\loras\` 文件列表图照 `l3-input-folder` 的办法生成；七张结果图走前端真出图当参照登记（四张 `Ctrl+B` 单图用 `mode: 4` 摆忽略状态后从 Run 栏「运行」出）；跑 `prepare-site.mjs` 转 WebP 并把 `src` 写回 frontmatter，直到 `npm run check:site` 的待补图清单里没有 `03-02`。

先读：票 16、13、10 的 Comments（怎么拍的、坑；16 的 `installL1L3` / `removeL3`、`addViaSearch` / `openImagePicker` / `pickImage` / `clickAdvanced` / `dragToWidget` / `unplugDrag` + `escapeSearch` / `replaceLinkShot` / `toggleBoolL3` / `selectCombo` / `seedShot` / `typeWidget` / `pasteShot` / `l3RunShot` / `labL3`；13 的 `listLinkShot` / `l2RunShot`、标签那段 字符串 → 创建列表 → 绘制文字覆盖 的拍法；10 的 Ctrl 点选 `modifiers`、右键 `buttons` 位）、`screenshots.mjs` 文件头与 `l3-*` 的写法、`l3-stage.mjs` 文件头（节点 id 44–57、连线 id 25–46 的摆位）、`prepare-site.mjs` 的 MAP、`l3-input-folder` 那张怎么生成的（16 Comments）、comfyui 技能 §8 与 §6 第 30 条、票 18 的 caption、「留给 19 核的界面事实」、`figures-out/coldrun/l3xx/scripts/prepare17.sh`（往服务端 `workflows/` 放文件的办法）。

前提：本机 `models/loras/` 有 `anima-greg-rutkowski-style.safetensors`（18 起草时核过，sha256 开跑前记下）；**角色 LoRA 按问题 1 的定夺**——(a) HF 上的就加进 `scripts/figures/download_models.py` 的清单、用脚本拉到 `models/loras/`，(b) Civitai 上的由作者放进 `models/loras/`、把文件名告诉代理；开跑前核文件在、大小和 sha256 记下，18 的课文按这个文件名写。Nodes 2.0 开着，只截不点（§6 第 12 条）。**起点是 17 存下的 L3**：`figures-out/coldrun/l3xx/baseline/L3-built-r2.json`（sha256 `8c5cc679…`；33 个节点、布尔值 开、两段采样接着、前缀 `Anima/L3`），由脚本放进服务端 `workflows/L3.json`（照 16 的 `installL1L3`），拍完删；不重走 03-01 的 79 步。18 留给 19 核的界面事实在这里定，以界面为准改课文并记在本票 Comments「与票面 / 18 不同的地方」。

决定：

- 渲染模式按 Nodes 2.0（Q22）；视口与缩放口径沿用前几课的步骤图，整幅画布用 `wholeCanvasClip`（2900 宽、scale 0.68 那套）。L3 连拖开的 保存图像 有 4000 宽，两个 LoRA加载器 以不挡线为准：切换 和 K采样器 之间只空 380 放不下，候选是 K采样器 上方、VAE解码 和 图像表格 之间的空白；三个 浮点数（扫强度）放 03-01 那一列浮点数下面或 布尔值 下面，练习的八个 浮点数 分两列，绘制文字覆盖 放 VAE解码 右边，各放哪 `l3l-stage.mjs` 文件头记下来，课文里的方位词照它改。新节点 id 从 58 起、连线 id 从 47 起，和课文用同一套步号（`l3lStage(step)`）。
- 走真实路径的几张（学习者第一次做的操作）：侧栏「工作流」点 L3、标签页右键「另存为」输 `L3_lora`（复用 16 的拍法）；拨 布尔值（复用 `toggleBoolL3`）；顶掉一张（上面 K采样器 的 Latent → VAE解码 的 Latent，`replaceLinkShot`，拍松手后 下面 K采样器 那条没了）；搜索框加 LoRA加载器（仅模型）两次（`addViaSearch`）；LoRA名称 下拉真打开、真点选 `anima-greg-rutkowski-style.safetensors` 和角色 LoRA 文件（`selectCombo`，「打开、截、Escape」收尾；第二次的下拉里多一个文件的样子也拍）；模型强度 填 0.8（`typeWidget`）；三条线各一张（`linkShot`；第二条是「一个输出接两条线」，第三条是顶掉，`replaceLinkShot`）；**按住 `Ctrl` 点两个 LoRA加载器**（`Input.dispatchMouseEvent` 带 `modifiers: 2`，核对两个都选中）和 **`Ctrl+B`**（`Input.dispatchKeyEvent` Ctrl+B，核对节点的 `mode` 变 4、样子变暗或带标记；再按一次恢复，核对 `mode` 回 0）——忽略着的样子、只忽略一个的样子、取消之后的样子各一张；把 创建列表 拖到 风格 LoRA 的 模型强度 数字框上变输入口（`dragToWidget`，核数字框没了、多出输入圆点），第二次（角色 的 模型强度）同；拔线两张（`unplugDrag` + `escapeSearch`，拍 Esc 之后数字框回来显示 0.8 / 1.0）；Positive / Negative 四次 `Ctrl+A` 粘全文（`pasteShot`，读回核对）；保存图像 前缀填 `Anima/L3_lora`（`typeWidget`）。
- 不走真实路径的（摆位）：两个 LoRA加载器 刚加 / 选完文件 / 填完强度的近景，值标在控件行上；三个 浮点数 各一张、创建列表、绘制文字覆盖 刚加（字体大小 5.0）、四个 字符串 各一张、图像表格 列数 2 那张；布尔值 开 / 关两张（Turbo 那一遍，复用 `l3-bool-on` / `l3-bool-off-aesthetic` 的拍法）；每段末一张整幅「现在应该长这样」（`l3l-canvas-chain`、`l3l-canvas-sweep`、`l3l-canvas-grid`）；运行中的进度条（`waitProgress`）七张；保存图像 里的七张结果。
- `models\loras\` 文件列表图 `l3l-loras-folder`（照 `l3-input-folder` 的办法生成，不是文件管理器截图）：列 `anima-greg-rutkowski-style`、`anima-highres-aesthetic-boost`、`anima-turbo-lora-v0.2` 和角色 LoRA 四个文件，新放的两个标出来，旁边注明风格那个和 Turbo LoRA 来自同一个仓库。
- 真出图当参照（从 18 定稿的前端 `L3_lora` 图点 Run 栏「运行」提交，出图前 `POST /free` 清缓存；`l3lStage(step)` 摆好各步的状态）：都不挂 `l3l-result-none`（两个 LoRA加载器 `mode: 4`）、只挂风格 `l3l-result-style`、只挂角色 `l3l-result-char`、都挂 `l3l-result-both`（四张 1024²；`Ctrl+B` 走的是前端的 `mode`，脚本直接把它写成 4 再点「运行」，和学习者按 `Ctrl+B` 等价——核对的办法：history 里 K采样器 拿到的模型是没挂那个 LoRA 的，产物和 API 图不挂那张逐字节相同）、强度网格 `l3l-strength-grid`（三格、列数 3、单元格 512，角色 忽略）、Turbo 网格 `l3l-turbo-grid`（布尔值 开，8 / 1）、四宫格 `l3-lora-grid`（两个列表按位置配对 + 四个标签，列数 2）。比对：四张单图和页尾没有参照（页尾只有 `l3-lora-strength`），用 `figures-out/coldrun/l3probe/probe18.py` 那套 API 图重出不带忽略的参照（Aesthetic → LoRA → K采样器 30 / 4、种子 42、`@greg rutkowski. ` + 模板 B、负向 E），四张逐字节比（`sharp` 解通道字节；API 路径 18 起草时核过强度 0 等于不挂、配对四张和单跑相同）；强度网格三格和页尾 `l3-lora-strength` 逐格缩到 512 比平均差（页尾那张带标签，比的时候避开标签那块；办法同 16 的 `compare-grids.mjs`）；四宫格四格缩到 512 和四张单图比；Turbo 网格没有参照，本票出的就是参照。产物前缀 `Anima/L3_lora`，落在 `output/Anima/L3_lora_0000N_.png`；每张真出图单张存 `figures-out/l3l-<id>/`（PNG 加前端导出的 JSON），`prepare-site.mjs` 的 MAP 里登记成对照图，`src` 写回 03-02 frontmatter；`l3-lora-grid` 的 `src` 就是这次写的（它原是待补图）。
- 现有 2 张：`l3-lora-strength` 留页尾作对照，caption 加注「API 直出，带标签；正文那张是学习者自己出的三格」；`l3-lora-grid` 进正文（18 引用它），caption 按 18 改。另从拍完的四宫格那张前端导一份 `L3_lora` 进 `public/workflows/L3-lora-grid.json`（两个列表 + 标签的终态，视图改成能看全），`resources/workflows.md` 加一行（「十一条」改「十二条」，L3 那句改成「L3 的三条、L5、L6」）。
- 每张图一条命令并带 timeout（`timeout 120 node scripts/figures/screenshots.mjs --only <id>`）；每张开头照 `fresh()` 重新打开页面；弹层「打开、截、Escape」收尾，用 `P.overlays()` 确认为空；截前把鼠标挪到画布中间；导航前 `closeWorkflowTabs()`（另存过、改过的标签页算已修改，beforeunload 会挡导航）。`Ctrl+B` 拍完核对 `mode` 回 0 再往下，别把忽略状态带进后面的图。
- 全部拍完比对服务端 `comfy.settings.json`、`workflows/`、`subgraphs/`、`input/`、`models/loras/` 与开跑前一致（`L3.json`、`L3_lora.json` 已删，`subgraphs/` 没有多出东西，`models/loras/` 只多了问题 1 定的那个文件），队列为空，产物已删（记下删了几张），自己起的无头 Chrome 已关、临时目录已删。
- 输出仍到 `figures-out/screens/<图 id>.png` 与 `manifest.json`；在 `prepare-site.mjs` 的 MAP 里逐个登记（`dir: 'screens'`，`edge` 照前几课的步骤图）。界面截图不进 Releases 的原图 zip，确认 `embed_all.py` 跳过 `screens/`。
- 拍完对照 18 的 caption 核一遍界面文字（LoRA加载器 的 LoRA名称 / 模型强度、忽略着的样子、绘制文字覆盖 的控件名、字符串、图像表格 的 列数），有出入以界面为准改课文（控件名照界面原文是文风的约定），并把出入记在本票 Comments。
- 收尾前把 18 定稿、19 拍完那张 `L3_lora`（练习之后、写今日基线之前那版）的前端 JSON 存一份到 `figures-out/coldrun/l3lxx/baseline/L3_lora-19.json`（不入库，记 sha256），给 20 当对照：20 存下的 `L3_lora` 和它比，不一样的地方记下来。

**Blocked by:** 18

**Status:** done（2026-12-03 实现完毕，待冷跑，票 20。99 张全拍（92 张界面截图 + 七张结果图）、`check:site` 的待补图清单里没有 03-02；四张 Ctrl+B 单图和 API 直出的参照逐字节相同，三格强度网格和页尾 `l3-lora-strength` 逐格相同，四宫格四格和四张单图缩 512 后平均差 0.2 以内。真出图核出课文漏了一步（第 30 步把 Positive 换成扫强度那句后没换回来，四宫格的角色格出不来 Maya 的脸），加了第 86 步、原 86–93 顺延成 87–94；第 72 步加了拖开 图像表格 / 保存图像 那一句；方位词、三张 caption 按界面改，★两处请作者看，见 Comments）

- [x] `npm run check:site` 的待补图清单里没有 `03-02`（`l3-lora-grid` 有 `src`）；近景点开能读清界面上的字
- [x] 走真实路径的几张拍的过程中没点任何会写设置的开关，`comfy.settings.json` 与开跑前一致
- [x] `Ctrl+B` 那几张能看出节点忽略着，拍完 `mode` 都回到 0；顶掉 / 拔线那张是松手后 / Esc 之后的样子；下拉选文件那张是选完之后的样子
- [x] 七张真出图的比对结果记在 Comments；参照的来历、产物文件名记在 Comments
- [x] 现有 2 张与 `public/workflows/` 的去向按票面做了，四宫格那张导了一张
- [x] 四项检查全过；课文按界面事实改的地方记在 Comments

## Comments

（怎么拍的、与票面 / 18 不同的地方、留给 20 核的，写在这里。票面里跟着 18 变了的事实，18 结票时代理记在第一条，照 13 / 16 的办法。）

**2026-12-03 起草。** 等 18 的三个问题定了再开工：问题 1 决定角色 LoRA 的文件怎么到本机（HF 的加进 `download_models.py` 用脚本拉；Civitai 的作者放进 `models/loras/`），问题 2 决定 `l3-lora-grid` 是正文图（草稿 (a)，拍成学习者的四宫格）还是页尾对照（备选 (b)，同样拍、只是 caption 和 frontmatter 位置不同），问题 3 决定 `l3l-turbo-grid` 拍不拍。

**2026-12-03 · 18 文字稿提交（e3fea4a）时跟着变了的事实（代理写；18 同日结票，没有出入）。**

- **`Ctrl+B` 的规则**：选中的节点里有一个没忽略就全部忽略、全都忽略着才全部恢复，节点的 `mode` 4 是忽略。课文里多选（按住 `Ctrl` 点两个）只用一次：第 15 步点两个、第 16 步 `Ctrl+B`（两个都忽略）；之后第 19 步点上面那个（风格）恢复、第 22 步点上面那个忽略、第 23 步点下面那个（角色）恢复、第 26 步点上面那个恢复，都是单点。票面「两个一起翻转」那一步没有了。忽略着的样子：节点暗了一半、标题右边多出一个英文角标 Bypassed（语言包没翻），近景要能看出这两样。
- **第 15 步多选的样子**：两个节点白边，右侧面板「选中了 2 个节点」。
- **四个标签是英文**：`none` / `style 0.8` / `char 1.0` / `style 0.8 + char 1.0`（绘制文字覆盖 的字体没有汉字，写中文出来是方框）；四宫格是 1028 × 1028（列数 2 × 512 + 间距 4），不是 1032。`l3-lora-grid` 的 caption 和 deliverable 仍写中文四种。
- **角色 LoRA 已在本机**：`Maya-A1_v1.safetensors` 已进 `download_models.py` 清单、下到 `models/loras/`（91,875,328 字节，HF 显示 87.6 MB），LoRA名称 下拉里它排第一（大写在前）；票面前提里「开跑前核文件在、大小和 sha256 记下」照做。新加的 LoRA加载器 带着上次用过的控件值，「刚加上」那张的 caption 别写默认是哪个。
- **摆位**（18 第 8 条事实）：切换 和 K采样器 之间只空 111 像素（票面写 380），放不下两个 LoRA加载器；课文把两个 LoRA加载器 写在 VAE解码 右边上下排，扫强度的三个 浮点数 在它们下面、创建列表 在 浮点数 右边；练习里风格那列 浮点数 接在扫强度那列下面、角色那列在 图像表格 下面、绘制文字覆盖 在 LoRA加载器 右边 图像表格 左边、字符串 在角色那列下面。`l3l-stage.mjs` 按这个摆，放不下就改方位词、记在本票 Comments。
- **多出一步**：第 91 步「把 VAE解码 连回 保存图像」（练习收尾，让存下的 L3_lora 下次运行出单张而不是 图像表格 的宽图，03-01 第 45 步的做法），拍法照 03-01 的 `l3-back-t2t-save`。
- **拔线两张是两幅拼**：`l3l-unplug-strength` / `l3l-g-unplug`（拖动中弹搜索框 / Esc 后数字框回来显示 0.80）。
- **记录本**：模型 / LoRA（强度） 一列按逗号拆取值，值一行一个、不写逗号（`aesthetic-v1.1 + greg 0.8 + maya 1.0` 这种写法）；`l3l-lab-log-turbo` 是「由此扫描」出的三行、steps 8 / cfg 1。
- **Positive 两句**：`Ctrl+B` 四张和四宫格用 `@greg rutkowski. maya schoppenboer, black hair, dark green eyes, hair over one eye, bags under eyes, messy hair, black eyeliner. ` + 模板 B 全文（触发词和模板之间句号加空格）；扫强度和 Turbo 那一遍用 `@greg rutkowski. ` + 模板 B 全文。
- **读图按真出图**：都不挂那张人名不起作用、描写标签照常生效（头发盖住一只眼）；只挂角色 1.0 整张图的画法换成平涂粗线的动画风；都挂 = Maya 的脸 + 风格的光和背景；Turbo 8 / 1 带得住风格，画面更亮更平、头发带紫灰。四张单图、三格、四宫格的参照照票面出。
- 第 8 步的「不对的话」写的是种子固定值：L3 里五个 浮点数 → 创建列表 没有连出去，降噪 本来就是数字框。
- 待补图 97 张，清单以 18 登记的为准（`npm run check:site`）。

**2026-12-03 · 18 结票（作者通读通过，没有要改的）。** 课文 e3fea4a 一字不动，上面这条清单（跟着 18 变了的事实）照用，没有新的出入。18 里★请作者看的四处都按课文现状拍：`Ctrl+B` 多选一次、之后四次单点；四个标签英文；记录本取值一行一个；第 91 步 VAE解码 连回 保存图像 留着。起点仍是 17 存下的 `L3-built-r2.json`（sha256 `8c5cc679…`）。19 转 ready-for-agent，20 等 19。
**2026-12-03 实现完毕（代理做；待冷跑，票 20）。**

验收怎么验的：

- `npm run check:site`：待补图清单里没有 `03-02`（全站剩 11 张，都是别的课的）；本课 99 个 id 全部有 `src`（92 张界面截图 + 七张结果图 + 原有的 `l3-lora-strength`），构建产物里没有占位块。近景都是 DPR 2 的 1800×1200 起；三张整幅画布是 3100×1250 的视口、scale 0.65（L3_lora 把 图像表格 / 保存图像 往右拖开后有 4555 宽，03-01 那套 2900 / 0.68 放不下）；拔线三张用 2900×1250 的视口（节点摆到 x≈550，搜索框弹在正中盖不到它，裁剪框也不把左侧栏截进来）。
- 走真实路径的 46 张：侧栏「工作流」点 L3、右键「另存为」L3_lora 两张（`installL3Lora` / `removeL3Lora` 把 17 存下的 `L3-built-r2.json` 放进服务端 `workflows/L3.json`，拍完连 `L3_lora.json` 一起删、核对列表）；拨 布尔值 三张（真点，核 `data-state`）；顶掉五处（上面 K采样器 → VAE解码、LoRA → K采样器 的 模型、图像表格 → 保存图像、绘制文字覆盖 → 图像表格、VAE解码 → 保存图像：真拖到接着线的输入圆点上松手，核连线数不变、来源换了）；搜索框加节点七张（两个 LoRA加载器、每列第一个 浮点数 / 字符串、绘制文字覆盖：回车后读 pos 把鼠标挪过差值放下，核对落在摆位上），LoRA名称 下拉真打开真点选 greg / Maya（核值；多拍了一张下拉打开的样子 `l3l-lora-dropdown`，不在课文里）；数字框 `Ctrl+A` 输入回车五张（模型强度 0.8 两次、浮点数 0.6 / 0、字符串 none、列数 2、前缀）、文本框 `Ctrl+A` 粘提示词四张（都读回核对）；按住 Ctrl 点两个 + `Ctrl+B` 真按键七张（第 15 / 16 / 19 / 22 / 23 / 26 / 39 / 51 步：核 `mode` 4 / 0、opacity 0.5、Bypassed 角标在不在、选中 2 个节点）；把列表拖到 模型强度 / 文字 上变输入口四张（核数字框 / 文本框没了、多出输入圆点）；往 创建列表 接线八张真拖（每组前两条，核口数 2 → 3 → 4）、其余静态；拔线三张（真拖到空白处松手弹搜索框 → Esc，核搜索框没了、线没了、数字框回来显示 0.80 / 1.00）；切换 → LoRA、LoRA → LoRA、VAE解码 → 绘制文字覆盖 三条真拖（核切换 的输出接着 2 条）；拖 图像表格 / 保存图像 的标题栏往右各 220（核 pos）。全程没点任何会写设置的开关。
- 服务端状态和开跑前比：`comfy.settings.json` sha256 `c4a5b5cc…` 一致；`workflows/` 只剩 `测试1.json`（`L3.json`、`L3_lora.json` 已删）；`subgraphs/` 还是 `Anima T2T.json`；队列空；`input/` 回到开跑前（`L0_00001_.png` 开跑前从 `output/Anima/` 复制过去、sha256 `4e9a11f6…` 一致，拍完删）；`output/Anima` 的 23 项和 `output/` 顶层与开跑前一致；`models/loras/` 四个文件的 sha256 和大小与开跑前一致（Maya-A1_v1 91,875,328 字节 `5e6c93c6…`、greg 138,662,176 字节 `3251ae0b…`）；自己起的无头 Chrome 都退了，`%TEMP%` 下没有 `anima-course-shots`。基线、参照、比对记录在 `figures-out/coldrun/l3lxx/`（不入库）。
- 四项收尾检查全过：build 退出码 0、`check:site` 退出码 0（死链 0，文风 505 个文件无违规）、`astro check` 0 errors 0 warnings、`npm test` 60 pass。

真出图的比对结果（四张单图用 `samePixels` 解通道字节逐字节比；两张网格用 `figures-out/coldrun/l3lxx/tools/compare19.mjs`，每格 512，避开每格顶上 70 像素的标签）：

1. `l3l-result-none`（两个都 `mode: 4`）对 API 参照 `none.png`：1024×1024，逐字节相同；prompt 里 K采样器 的 模型 来自 切换（36），58 / 59 不在 prompt 里。
2. `l3l-result-style`（59 忽略）对 `style08.png`：逐字节相同；模型 ← 58，59 不在 prompt 里。
3. `l3l-result-char`（58 忽略）对 `char10.png`：逐字节相同；模型 ← 59，58 不在 prompt 里。
4. `l3l-result-both` 对 `both.png`：逐字节相同；模型 ← 59，59 ← 58。
5. `l3l-strength-grid`（角色 忽略，Positive 是第 30 步那句）1544×512：三格和页尾 `l3-lora-strength` 同一格逐字节相同（避开标签后平均差 0；整格 0.78–0.88 是页尾那张多出的标签）；对 API 直出的 0.6 / 0.8 / 1.0 三张单图缩 512 后平均差 0.20–0.22（图像表格 缩 512 的重采样噪声）。prompt 里 58 的 模型强度 ← 63、59 不在、布尔值 假。
6. `l3l-turbo-grid`（布尔值 开，8 / 1）1544×512：没有参照，本票出的就是参照；prompt 里布尔值 真、模型 ← 58、强度 ← 63。读图：更亮更平、头发带紫灰，镜头一样越拉越远。
7. `l3-lora-grid`（两个列表按位置配对 + 四个英文标签，列数 2）1028×1028：四格对四张 Ctrl+B 单图缩 512 后平均差 0.16–0.23（重采样的噪声），对 API 参照同；prompt 里 模型 ← 59 ← 58、58 的 模型强度 ← 68、59 的 ← 73、绘制文字覆盖 的 文字 ← 79、图像表格 ← 绘制文字覆盖、保存图像 ← 图像表格、布尔值 假。**第一次出的不一样**（四格对单图平均差 23–54）：第 30 步把 Positive 换成扫强度那句之后课文一直没换回来，角色格没有触发词出不来 Maya 的脸、都不挂那格也不是第 18 步那张，课文加了第 86 步（见下面「与票面 / 18 不同的地方」第 1 条）后重出。

参照的来历：七张都是前端出的，`.api.json` / `.workflow.json` 是从 PNG 的 tEXt / iTXt 块里抽出来的（前端嵌的 prompt 和 workflow）。API 参照 `none` / `style08` / `char10` / `both`（第 6 步那句 Positive）和 `s06` / `s08` / `s10`（第 30 步那句）由 `figures-out/coldrun/l3lxx/scripts/refs19.py` 走 API 直出（Aesthetic → LoRA 链 → KSampler 42 / 30 / 4 / euler / simple / 1.0，1024²，负向 E，各 27 s），存在 `figures-out/coldrun/l3lxx/refs/`，不入库。`prepare-site.mjs` 的 MAP 里七条结果图 `dir: '<id>'`，原图下次打 figures-v2 时进 zip（`embed_all.py` 跳过 `screens/`，这七个目录会被收进去；`--check` 这次没跑，要 venv 和服务端）。

现有 2 张与 `public/workflows/` 的去向：`l3-lora-strength` 留页尾，caption 加注「API 直出，带标签；正文那张是学习者自己出的三格，逐格对得上」；`l3-lora-grid` 进正文第 88 步（原第 87 步），`src` 是这次四宫格那张。新导 `public/workflows/L3-lora-grid.json`（四宫格那张 PNG 里嵌的 workflow，第 86 步的状态：两个列表 + 标签的终态，55 个节点、59 条线，视图改成 scale 0.28 能看全），`resources/workflows.md` 加了一行（「十一条」改「十二条」，加载图像 那句改成「L3 的三条、L5、L6」）。

与票面 / 18 不同的地方（都是界面事实或真出图核出来的，以界面为准改了课文；细节在 comfyui 技能 §6 第 34 条）：

1. ★ **最要紧的一条：课文多了一步「第 86 步 把 Positive 换回带两个触发词的那句」，原第 86–93 步顺延成第 87–94 步（94 步）。** 真出图核出来的：第 30 步换成扫强度那句后课文一直没换回来，练习出四宫格时角色格没有触发词、都不挂那格也不是第 18 步那张，和课文「四格和 `Ctrl+B` 那四张逐张一样」对不上。新步骤给全文代码块、一张近景 `l3l-positive-back`（新登记）、「不对的话」；第 88 步的「不对的话」和常见问题各加一条（角色那两格的脸不是 Maya 的 → 回第 86 步）；常见问题里「回到」列的第 91 / 93 步改成第 92 / 94 步。**请作者看**：这条改了 18 定稿的步号和图数。
2. ★ **第 72 步加了拖开那一句**：「LoRA加载器 和 图像表格 之间只剩 300 像素左右，放不下 400 宽的 绘制文字覆盖：先按住 图像表格 的标题栏往右拖小半个节点宽，保存图像 也往右拖开同样远」，原「不对的话：中间放不下」删了（照 02-01 第 20 步的先例，一句话写小动作，没拆成单独的步）。截图里两个节点各拖了 220（`GRID_SHIFT`），绘制文字覆盖 在 LoRA加载器 右边、图像表格 左边（x 2530，y 110）。**请作者看**要不要拆成一步。
3. **方位词**：两个 LoRA加载器 在 VAE解码 **右下方**（第 9 步「放到 VAE解码 右下方点一下」、`l3l-lora-style-added` / `l3l-lora-char-added` / `l3l-canvas-chain` 三个 caption），不是正右方：连线画在节点下面，LoRA加载器 和 VAE解码 同一排时第 73 步 VAE解码 → 绘制文字覆盖 那条线整段藏在它们后面。其余方位词照 18 写的（扫强度三个 浮点数 在下面那个 LoRA加载器 正下方、创建列表 在 浮点数 右边；风格那列接在扫强度那列下面；角色那列在 图像表格 正下方、字符串 在它下面；绘制文字覆盖 在 LoRA加载器 右边、图像表格 左边），各节位置记在 `l3l-stage.mjs` 文件头。
4. 三张「运行中」的 caption（`l3l-running-sweep` / `-turbo-grid` / `-grid`）：「LoRA加载器 节点上有进度条」改成「K采样器 节点上有进度条」——LoRA加载器 执行时不报进度，进度条只在 K采样器 上。
5. `l3l-g-link-strength` 的 caption：第 61 步拖到的是 模型强度 的**数字框**（第 49 步拔掉之后数字框回来了），不是输入圆点；改成「拖到上面 LoRA加载器 的 模型强度 数字框上松手（编号 2）；数字框又变成了输入圆点，一条线从这个 创建列表 连过来」。
6. 第 15 步多选那张（`l3l-select-two`）截之前没取消选中（要右侧面板的「选中了 2 个节点」），Ctrl+B 之后那七张都先点空白处取消选中再截（节点暗一半、带 Bypassed 角标的样子更清楚；学习者按完 `Ctrl+B` 节点还选着，白边和角标同时有）。
7. 多拍了一张 `l3l-lora-dropdown`（第二个 LoRA加载器 的 LoRA名称 下拉打开的样子，四个文件、Maya 排第一），不在课文和 MAP 里，只是留档。新加的 LoRA加载器 默认的 LoRA名称 是上一次选过的值，而且跨浏览器配置目录记得（存在服务端哪里没定位），课文没写默认是哪个，不用改。
8. `l3-input-folder` 那张（03-01）表格上方有一排逗号的顶（生成的 HTML 里表格的行是数组直接插进去的），代码改了，03-01 的图没重拍。
9. 产物文件名：`Anima/L3_lora` → `output/Anima/L3_lora_00001_.png` 起，和 18 核的一致；每张拍完就删，所以都是 00001（学习者连着出是 `L3_lora_00001_` 到 `L3_lora_00007_`）；四宫格出了两次（第一次是漏了第 86 步的那版，手动删），一共删了 8 张产物。

怎么拍的（重拍的人看这里；细节在 `screenshots.mjs` 文件头、03-02 那段的注释和 `l3l-stage.mjs` 文件头）：

- 各步的工作流状态在 `scripts/figures/l3l-stage.mjs`：`l3lStage(step)` 给第 step 步做完之后的样子，和课文用同一套步号（第 86 步是新加的，课文改步号就改那里）。新节点 id 从 58 起（LoRA加载器 58 / 59、浮点数 60–62 / 64–67 / 69–72、创建列表 63 / 68 / 73 / 79、绘制文字覆盖 74、字符串 75–78），连线 id 从 47 起（拔掉的不复用）。`screenshots.mjs` 里 92 张界面图分四类：静态摆位 39 张（`focus` / `linkShotL2` / `listLinkShotL3L` / `l3lCanvas` / `columnShotL3L` / `listAddedShot` / `pairShot` 式的拼图），走真实路径 46 张（`addLoraViaSearch` / `addValueNodeShot` / `dragListLinkL3L` / `dragLinkShotL3L` / `replaceLinkShot` / `dragToWidgetShot` / `unplugShot` / `toggleBoolL3` / `pasteShot` / `selectThree` + `pressCtrlB`（`loraBypassShot`）/ `typeWidget`），真出图 7 张（`l3lRunShot`：进度条 + 结果），生成的列表 1 张（`lorasFolderHtml`），实验记录本 5 张（`labL3L`，逐张累积；取值一行一个，「由此扫描」在第 7 行上点）。
- 开跑前手动把 `output/Anima/L0_00001_.png` 复制到 `input/`（L3 里 加载图像 要显示它，否则节点上是一块「图像加载失败」），拍完删。
- 拔线的松手点要按图坐标挑空白处（落在节点身上不弹搜索框）；多选后找右侧面板的文字用 `P.textRect`（`byText` 会命中整个应用容器）。
- 没有起子代理做两轴评审（本票没要求）；自己按 Standards / Spec 过了一遍 diff。改动的文件比验收清单多 `scripts/figures/l3l-stage.mjs`（新）、`public/workflows/L3-lora-grid.json`（新）、`src/content/resources/workflows.md`、README、方案 §7.1、comfyui 技能 §6 第 34 条和 §8.2 一行，都在本票范围内。

留给 20 当对照的：`figures-out/coldrun/l3lxx/baseline/L3_lora-19.json`（sha256 `70747d82…`，第 93 步 `Ctrl+S` 那版：`l3lStage(93)` 载入前端后用 `app.graph.serialize()` 存的，55 个节点、57 条线，节点 id 是数字（没走另存为），前缀 `Anima/L3_lora`，两个 LoRA加载器 都亮着、模型强度 是数字框 0.80 / 1.00，保存图像 接 VAE解码，图像表格 ← 绘制文字覆盖 还接着）；`public/workflows/L3-lora-grid.json` 是第 86 步那版改了视图的（sha256 见仓库）。

留给 20（冷跑）核的：

- 第 72 步「按住 图像表格 的标题栏往右拖小半个节点宽，保存图像 也往右拖开同样远」：学习者 1600 宽的窗口里 图像表格 在 x 2773、保存图像 在 x 3691，都在视口外（L3 存下时是 46% 缩放，右边的在右侧面板后面），要先缩放 / 拖画布才够得着；第 9 步 LoRA加载器 放的 VAE解码 右下方同理（课文的「不对的话：没有空白处」写了收面板、缩小）。
- 第 15 步按住 Ctrl 点两个：学习者第一次做多选，会不会点在节点里面的控件上（课文写了「不对的话」）。
- `Ctrl+B` 七次：history 里 K采样器 拿到的模型（都不挂 = Aesthetic 原样、只挂风格 = Aesthetic + greg 0.8、只挂角色 = Aesthetic + Maya 1.0、都挂 = 两个都挂）和七张产物与参照逐字节相同（四张单图、三格、Turbo 三格、四宫格；本票只核了 prompt 里的连线来源，history 留给 20）。
- 第 86 步学习者会不会漏（漏了四宫格的角色格出不来 Maya 的脸，第 88 步「不对的话」和常见问题都指回第 86 步）。
- 第 47 步记录本「由此扫描」在第 7 行（强度三行的最后一行）上点，新三行的 steps / cfg 要手改成 8 / 1。
- `L3_lora-19.json` 和学习者存下的 L3_lora 比：节点 id 会不一样（另存后是字符串；前端给新节点分配的 id 跟学习者加节点的顺序走），按 type + 输入名比。
