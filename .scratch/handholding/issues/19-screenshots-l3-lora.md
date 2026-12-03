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

**Status:** ready-for-agent（2026-12-03 起草；作者同日定了三个问题，都按草稿——角色 LoRA 是 HF 上的 `Maya-A1_v1`、加进 `download_models.py` 用脚本拉，`l3-lora-grid` 是正文图，`l3l-turbo-grid` 要拍；18 已于同日作者通读通过结票，票面里跟着 18 变了的事实记在 Comments 第一条）

- [ ] `npm run check:site` 的待补图清单里没有 `03-02`（`l3-lora-grid` 有 `src`）；近景点开能读清界面上的字
- [ ] 走真实路径的几张拍的过程中没点任何会写设置的开关，`comfy.settings.json` 与开跑前一致
- [ ] `Ctrl+B` 那几张能看出节点忽略着，拍完 `mode` 都回到 0；顶掉 / 拔线那张是松手后 / Esc 之后的样子；下拉选文件那张是选完之后的样子
- [ ] 七张真出图的比对结果记在 Comments；参照的来历、产物文件名记在 Comments
- [ ] 现有 2 张与 `public/workflows/` 的去向按票面做了，四宫格那张导了一张
- [ ] 四项检查全过；课文按界面事实改的地方记在 Comments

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
