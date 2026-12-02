# 16: 截图——03-01 的步骤图

**What to build:** 按 15 登记的待补图清单，给 `03-01` 拍全部步骤图：扩 `scripts/figures/screenshots.mjs`（辅助函数从票 03 / 07 / 10 / 13 的实现里取；各步的工作流状态另写 `scripts/figures/l3-stage.mjs`，照 `l2-stage.mjs` 的办法内嵌学习者那份 L1），用 CDP 原生输入触发侧栏「工作流」、标签页右键「另存为」、把 降噪 拖成输入口、拔线、三处顶掉、拨 布尔值、UNet名称 下拉选 Aesthetic、改提示词、第二个 K采样器 的 种子 选「固定值」这些动作，近景裁剪加编号标注；输入目录文件列表图照 `setup-output-folder` 的办法生成；五张结果图走前端真出图当参照登记；跑 `prepare-site.mjs` 转 WebP 并把 `src` 写回 frontmatter，直到 `npm run check:site` 的待补图清单里没有 `03-01`。

先读：票 13、10、03、07 的 Comments（怎么拍的、坑；13 的 `installL1` / `installL1L2` / `removeL1`、`focus` / `linkShotL2` / `l2Canvas` / `columnShot` / `listLinkShot`、`l2RunShot`、`labL2`；10 的右键 `buttons` 位、Ctrl 点选的 `modifiers`、另存为的拍法）、`screenshots.mjs` 文件头与 `l2-*` 的写法（`fresh()`、`stage / closeUp / canvasView`、`wholeCanvasClip`、`cropAround`、`rowPin / dotPin / inputPin`、`linkShot`、`clickPlus / openSearch / saveAsL0`、`waitProgress / assertOneActiveTask`、`closeWorkflowTabs`、`P.*`）、`l2-stage.mjs` 文件头（`L1_LEARNER` 的节点 id 与摆位）、`prepare-site.mjs` 的 MAP、`setup-output-folder` 那张怎么生成的（00-01 的待补图清单里它的来历，票 07 Comments）、comfyui 技能 §8 与 §6 第 22–28 条、票 15 的 caption、「留给 16 核的界面事实」、`figures-out/coldrun/l111/scripts/prepare11.sh`（往服务端 `workflows/` 放文件的办法）。

前提：本机模型齐全（`anima-aesthetic-v1.1.safetensors` 在 `models/diffusion_models/`，15 起草时核过）；Nodes 2.0 开着，只截不点（§6 第 12 条）。**起点是 11 存下的 L1**：`figures-out/coldrun/l111/baseline/L1-built-r5.json`（sha256 `c85cf158…`；19 个节点、布尔值关、1:1、30 / 4、LoRA 1.0），由脚本放进服务端 `workflows/L1.json`（照 13 的 `installL1`），拍完删；不重走 01-02 的 54 步。**输入图**：学习者是把 `output\Anima\L0_00001_.png` 复制到 `input\`，脚本照做（`cp` 到服务端 `input/L0_00001_.png`，开跑前核两张 sha256 一致），拍完删。15 留给 16 核的界面事实在这里定，以界面为准改课文并记在本票 Comments「与票面 / 15 不同的地方」。

决定：

- 渲染模式按 Nodes 2.0（Q22）；视口与缩放口径沿用前几课的步骤图，整幅画布用 `wholeCanvasClip`（2900 宽的视口、scale 0.7 那套）。L1 的 19 个节点摆满一屏，这一课新加的节点以不挡线为准：第二个 UNet加载器、第二个 K采样器、两个 CLIP文本编码、五个 浮点数 一列、创建列表、加载图像、VAE编码（、缩放图像（像素））各放哪，`l3-stage.mjs` 文件头记下来，课文里的方位词照它改。
- 走真实路径的几张（学习者第一次做的操作）：侧栏「工作流」点 L1、标签页右键「另存为」输 L3（复用 13 的拍法）；把 创建列表 的「列表」拖到 K采样器 的 降噪 数字框上变输入口（13 的 `listLinkShot` 那类，核数字框没了、多出输入圆点）；拔线（降噪 上的 创建列表，`Input.dispatchMouseEvent` 从输入圆点按下、拖到空白处松手、Esc，拍 Esc 之后数字框回来显示 1.00）；六处顶掉（VAE编码 的 Latent → Latent图像、空Latent图像 的 Latent → Latent图像、图像表格 → 保存图像、VAE解码 → 保存图像、Aesthetic 加载器 → 切换 的「为假时」、第二个 K采样器 → VAE解码 的 Latent：都是拖到接着线的输入圆点上松手，拍松手后旧线没了；前四张可以只拍代表性的三张，以 15 登记的 id 为准）；拨 布尔值（复用 `l1-turbo-on` / `-off` 的拍法）；UNet名称 下拉选 `anima-aesthetic-v1.1.safetensors`（「打开、截、Escape」收尾）；Positive / Negative 的文本框 `Ctrl+A` 后粘成品模板 E（`Input.insertText`，拍粘完后的近景）；第二个 K采样器 的种子填 42、种子框旁边的按钮选「固定值」（01-01 的拍法）。「复制文件到 input」那一步没有界面可截，不拍文件管理器。
- 不走真实路径的（摆位）：加载图像（「图像」下拉显示 `L0_00001_.png`、预览图）、VAE编码、（缩放图像（像素）的控件近景，15 问题 2 定了才拍）、五个 浮点数 各一张、创建列表、第二个 UNet加载器、第二个 K采样器 的参数近景（步数 30、cfg 4、降噪 0.4、种子 42 固定值）、两个 CLIP文本编码 放下后的近景，值标在控件行上；每条连线一张（`linkShot`，标出起点圆点与落点）；布尔值 开 / 关两张（种子迁移那一段）；每段末一张整幅「现在应该长这样」（`l3-canvas-img2img`、`l3-canvas-sweep`、`l3-canvas-seed-migrate`、`l3-canvas-refine`）；运行中的进度条（`waitProgress`）五张；保存图像 里的两张网格、三张单图。
- 输入目录文件列表图（照 `setup-output-folder` 的办法生成，不是文件管理器截图）：`input\` 里一张 `L0_00001_.png`，旁边注明它来自 `output\Anima\`。
- 真出图当参照（从 15 定稿的前端 L3 图点 Run 栏「运行」提交，出图前 `POST /free` 清缓存；`l3Stage(step)` 摆好各步的状态）：粗扫网格 `l3-denoise-grid`（五格、列数 3、单元格 512，三列两行）、细扫网格 `l3-denoise-fine-grid`、Turbo 试稿 `l3-turbo-result`、Aesthetic 成品 `l3-aesthetic-result`、精修成品 `l3-latent-refine-result`。三张单图和页尾 `figures.py` 走 API 出的 `l3-turbo-draft` / `l3-aesthetic-final` / `l3-latent-refine` 逐字节比（`sharp` 解通道字节，办法同 10 / 13；01-02 的 Turbo / Full、02-01 的网格都相同，推断能；不一致就找原因——种子、提示词全文、数据类型、切换 的路径——记下来，15 定课文怎么写）；两张网格没有参照（图像表格 缩过），本票出的就是参照，格子逐个缩到 512 后和页尾五张比构图（办法同 13 的二维那张）。产物前缀 `Anima/L3`，落在 `output/Anima/L3_0000N_.png`；每张真出图单张存 `figures-out/l3-<id>/`（PNG 加前端导出的 JSON），`prepare-site.mjs` 的 MAP 里登记成对照图（原图下次打 figures-v2 时进 zip），`src` 写回 03-01 frontmatter。
- 现有 8 张（`l3-denoise-020` … `-100`、`l3-turbo-draft`、`l3-aesthetic-final`、`l3-latent-refine`）留页尾作对照，caption 不动或按 15 加注来历。`public/workflows/L3-img2img.json` 留作分支法下载件，`resources/workflows.md` 那行改成分支法的说法（那行现在写的是「denoise 0.2、0.35、0.5、0.7、1.0 各一张」，22 个节点）；另从 16 拍完的前端导一张列表法的 L3 进 `public/workflows/`，那张表加一行。
- 每张图一条命令并带 timeout（`timeout 120 node scripts/figures/screenshots.mjs --only <id>`）；每张开头照 `fresh()` 重新打开页面；弹层「打开、截、Escape」收尾，用 `P.overlays()` 确认为空；截前把鼠标挪到画布中间；导航前 `closeWorkflowTabs()`（另存过、改过的标签页算已修改，beforeunload 会挡导航）。
- 全部拍完比对服务端 `comfy.settings.json`、`workflows/`、`subgraphs/`、`input/` 与开跑前一致（`L1.json`、`L3.json`、`input/L0_00001_.png` 已删，`subgraphs/` 没有多出东西），队列为空，产物已删（记下删了几张），自己起的无头 Chrome 已关、临时目录已删。
- 输出仍到 `figures-out/screens/<图 id>.png` 与 `manifest.json`；在 `prepare-site.mjs` 的 MAP 里逐个登记（`dir: 'screens'`，`edge` 照前几课的步骤图）。界面截图不进 Releases 的原图 zip，确认 `embed_all.py` 跳过 `screens/`。
- 拍完对照 15 的 caption 核一遍界面文字（加载图像 的下拉与预览、VAE编码 的控件名、缩放图像（像素）的控件名（拍了的话）、第二个 K采样器 的参数、切换 的「为假时」、图像表格 的控件名），有出入以界面为准改课文（控件名照界面原文是文风的约定），并把出入记在本票 Comments。
- 收尾前把 15 定稿、16 拍完那张 L3 的前端 JSON 存一份到 `figures-out/coldrun/l3xx/baseline/L3-16.json`（不入库，记 sha256），给 17 当对照：17 存下的 L3 和它比，不一样的地方记下来。

**Blocked by:** 15

**Status:** done（2026-12-02 实现完毕，待冷跑，票 17。84 张全拍、`check:site` 的待补图清单里没有 03-01；三张单图和页尾 `figures.py` 那三张逐字节相同。开工核出 浮点数 只认一位小数（输 0.35 回车变 0.4），五档的 0.35 改成 0.3、细扫改成 0.3 / 0.4 / 0.5 / 0.6 / 0.7，课文按界面改，四个图 id 跟着改名；其余界面文字和 15 的 caption 一致。见 Comments）

- [x] `npm run check:site` 的待补图清单里没有 `03-01`；近景点开能读清界面上的字
- [x] 走真实路径的几张拍的过程中没点任何会写设置的开关，`comfy.settings.json` 与开跑前一致
- [x] 顶掉那几张能看见旧线没了；拔线那张是 Esc 之后数字框回来的样子；下拉选 Aesthetic 那张是选完之后的样子
- [x] 五张真出图的比对结果记在 Comments；参照的来历、产物文件名记在 Comments
- [x] 现有 8 张与 `L3-img2img.json` 的去向按票面做了，列表法的 L3 导了一张
- [x] 四项检查全过；课文按界面事实改的地方记在 Comments

## Comments

（怎么拍的、与票面 / 15 不同的地方、留给 17 核的，写在这里。票面里跟着 15 变了的事实，15 结票时代理记在第一条，照 13 的办法。）

**2026-12-02 · 15 文字稿提交（1ee09ec）时跟着变了的事实（代理写；15 结票时如有出入再补）。**

- **加载图像 的选图**：这版前端（1.59.15，Nodes 2.0）的「图像」下拉点开是选图面板（页签 全部 / 已导入 / 已生成、「上传」按钮、搜索框、缩略图网格），没有叫「选择文件上传」的文字按钮（上传是下拉框旁的文件夹图标，弹系统对话框）。要拍：第 6 步面板刚打开（停在「全部」）、第 7 步在「已导入」里点中那张（面板开着时截，搜索框里输 `L0_00001` 的样子也拍）。输入目录只有这一个文件时刚加上就自动选上、预览已经在，第 5 步按这个拍。
- **细扫换种子 11**（15 核出种子相同时图生图被原图拉着走、五档脸都不变）：多两张，第 36 步种子框 11、第 46 步改回 42；细扫网格 `l3-denoise-fine-grid` 的参照用种子 11 出（0.3 / 0.35 还是原来的脸、0.4 嘴张大了些、0.5 脸转了一点）。粗扫网格 `l3-denoise-grid` 仍是种子 42，五格乍看一样、1.0 那格就是原图（逐像素）。页尾 `l3-denoise-070` / `-100` 两张的 caption 15 已按图改，16 不用动。
- **图像表格 不绕开**时成品是 1544 × 512 的宽图（第 45 步「不对的话」），不是 512²。
- **缩放图像（像素）**要拍三张：刚加（缩放算法 nearest-exact、像素数量 1.00、「显示高级输入」）、点了「显示高级输入」（分辨率步数 1，带蓝圈）、填完（lanczos / 1.00 / 16）。
- **第二个 K采样器** 的近景（第 66 步）多两项：采样器名称 euler、调度器 simple。
- **两个 CLIP文本编码 改名** `Positive E` / `Negative E`：第 67–70 步四张（改名后文本框空着、粘完各一张）。
- 第 16 步 `l3-settings-check` 是 分辨率选择器、K采样器、Positive、Negative 四个节点的近景拼图。
- 待补图 84 张，清单以 15 登记的为准（`npm run check:site`）。

**2026-12-02 · 15 结票（作者通读通过，没有要改的）。** 课文 1ee09ec 一字不动，上面这条清单（跟着 15 变了的事实）照用，没有新的出入。15 里★请作者看的四处都按课文现状拍：细扫网格用种子 11（第 36 步 11、第 46 步 42）；第 6–7 步选图面板两张照写（第 7 步不提「已生成」页签，作者没有另定）；`Positive E` / `Negative E` 改名四张；常见问题 23 行不拍图。起点仍是 11 存下的 `L1-built-r5.json`，输入图由脚本从 `output/Anima/` 复制到 `input/`。16 转 ready-for-agent，17 等 16。

**2026-12-02 实现完毕（代理做；待冷跑，票 17）。**

验收怎么验的：

- `npm run check:site`：待补图清单里没有 `03-01`（全站剩 12 张，都是别的课的）；本课 92 个 id 全部有 `src`（79 张界面截图 + 5 张结果图 + 原有 8 张），构建产物里没有占位块。近景都是 DPR 2 的 1800×1200 起；四张整幅画布是 2900×1250 的视口、scale 0.68（L3 连拖开的 保存图像 有 4000 宽、1480 高，0.7 放不下）；选图面板那两张用了 1600×1250 的视口（面板约 640 高，开在下拉框下面，1000 高放不下节点加面板）。
- 走真实路径的 30 张：侧栏「工作流」点 L1、右键「另存为」L3 两张（`installL1L3` / `removeL3` 把学习者的 `L1.json` 放进服务端 `workflows/`，拍完连 `L3.json` 一起删、核对列表）；搜索框加 加载图像 和第二个 K采样器 两张（回车后节点贴着鼠标走，读它的 pos 再把鼠标挪过差值放下，核对落在 摆位 上、刚加上的 K采样器 是默认值 种子 0「随机值」/ 20 / 8 / euler / simple / 1.00）；选图面板两张（点下拉框 → 面板，点「已导入」→ 搜 `L0_00001` → 点缩略图，核对面板关了、控件的值变成那张图）；「显示高级输入」一张（真点，核对多出 分辨率步数 1、带蓝圈、按钮变「隐藏高级输入」）；把 创建列表 拖到 降噪 数字框上一张（真拖，核对数字框没了、多出输入圆点）；拔线一张两拼（真拖到空白处松手弹搜索框 → Esc，核对搜索框没了、线没了、数字框回来显示 1.00）；六处顶掉（VAE编码 → K采样器 的 Latent图像、图像表格 → 保存图像、空Latent图像 → Latent图像、VAE解码 → 保存图像、第二个 UNet加载器 → 切换 的「为假时」、下面 K采样器 → VAE解码 的 Latent：都是真拖到接着线的输入圆点上松手，核对连线数不变、那条输入的来源换成新的、弹层为空）；拨 布尔值 三张（真点，核对 `data-state`）；UNet名称 下拉真打开、真点选 `anima-aesthetic-v1.1.safetensors`（核对值）；种子框改 11 / 42 两张（真输，核对值和「固定值」模式没变）；下面 K采样器 的种子菜单真点「固定值」、Esc 收起，种子 42 / 步数 30 / cfg 4 / 降噪 0.4 真输（euler / simple 核对默认就对）；Positive / Negative 四次 `Ctrl+A` 粘全文、Positive E / Negative E 两次粘全文（都读回核对）。全程没点任何会写设置的开关。
- 服务端状态和开跑前比：`comfy.settings.json` sha256 `c4a5b5cc…` 一致；`workflows/` 只剩 `测试1.json`（`L1.json`、`L3.json` 已删）；`subgraphs/` 还是 `Anima T2T.json`；队列空；`input/` 回到开跑前（`L0_00001_.png` 已删，开跑前核过和 `output/Anima/L0_00001_.png` 的 sha256 一致，都是 `4e9a11f6…`）；`output/Anima` 的 28 项和 `output/` 顶层与开跑前一致，五张真出图的产物 `output/Anima/L3_00001_.png`（每张拍完就删，所以都是 00001；学习者连着出是 `L3_00001_` 到 `L3_00005_`）都已删；自己起的无头 Chrome 都退了，`%TEMP%` 下没有 `anima-course-shots`。基线和比对记录在 `figures-out/coldrun/l3xx/`（不入库）。
- 四项收尾检查全过：build 退出码 0、`check:site` 退出码 0（死链 0，文风 505 个文件无违规）、`astro check` 0 errors 0 warnings、`npm test` 60 pass。

真出图的比对结果（三张单图用 `samePixels` 解通道字节逐字节比；两张网格用 `figures-out/coldrun/l3xx/tools/compare-grids.mjs`，每格缩到 512 和页尾那张比平均差，办法同 13 的二维那张）：

1. `l3-turbo-result` 对 `l3-turbo-draft`（`l3b-two-stage/l3b-turbo-draft_00002_.png`）：1024×1024，逐字节相同（走 切换 的「为真时」= Base + Turbo LoRA 1.0，8 / 1）。
2. `l3-aesthetic-result` 对 `l3-aesthetic-final`：逐字节相同（布尔值 关 → 「为假时」= 第二个 UNet加载器 Aesthetic，30 / 4，成品模板 E）。
3. `l3-latent-refine-result` 对 `l3-latent-refine`：逐字节相同（两个 K采样器 串接，第二个 42 / 30 / 4 / euler / simple / 0.4，Positive E / Negative E）。
4. `l3-denoise-grid`（种子 42，0.2 / 0.3 / 0.5 / 0.7 / 1.0）1544×1028，第六格全黑：0.2 / 0.5 / 0.7 / 1.0 四格对页尾 `l3-denoise` 的 d020 / d050 / d070 / d100 缩到 512 后平均差 0.19–0.21（重采样的噪声，15 探测时是 0.2）；0.3 那格页尾没有参照（页尾第二张是 0.35，见下面第 1 条）；1.0 那格对原图（`l0-prompt-tags` 缩到 512）平均差 0.185，就是原图。
5. `l3-denoise-fine-grid`（种子 11，0.3 / 0.4 / 0.5 / 0.6 / 0.7）1544×1028：没有参照（页尾五张是种子 42），本票出的就是参照。读图：0.3、0.4 两格还是原来的脸、微张着嘴笑；0.5 那格嘴闭上了、眼睛窄了一点；0.6、0.7 两格脸转了一点。五官还没变的最高一档是 0.4，和 15 的答案一致。

参照的来历：五张都是前端出的，`.api.json` / `.workflow.json` 是从 PNG 的 tEXt / iTXt 块里抽出来的（前端嵌的 prompt 和 workflow）。`prepare-site.mjs` 的 MAP 里这五条 `dir: '<id>'`，原图下次打 figures-v2 时进 zip（`embed_all.py` 跳过 `screens/`，这五个目录会被收进去；`--check` 这次没跑，要 venv 和服务端）。

现有 8 张与 `L3-img2img.json` 的去向：8 张留页尾，`l3-denoise-035` 的 caption 加注了来历（「这张是 API 直出的；列表法里 浮点数 只认一位小数，课文五档网格的第二格是 0.3」），其余 caption 不动；`L3-img2img.json` 留作分支法下载件，15 已把 `resources/workflows.md` 那行改成分支法的说法；新导 `public/workflows/L3-list-img2img.json`（精修成品那张 PNG 里嵌的 workflow，第 75 步之后的状态，33 个节点、38 条线，视图改成 scale 0.4 能看全），`resources/workflows.md` 加了一行（「十条」改「十一条」，加载图像 那句改成「L3 的两条、L5、L6」）。

与票面 / 15 不同的地方（都是界面事实或真出图核出来的，以界面为准改了课文；细节在 comfyui 技能 §6 第 30 条）：

1. **最要紧的一条：浮点数 只认一位小数，五档的 0.35 改成 0.3，细扫改成 0.3 / 0.4 / 0.5 / 0.6 / 0.7。** `PrimitiveFloat` 的「值」服务端给 `step: 0.1`，前端算出 `round: 0.1, precision: 1`：输 0.35 回车变成 0.4（输 0.350 变成 0.3），输 0.45 变成 0.5，不按回车点别处 value 留着 0.35 但框里显示 0.4。15 的五档 0.2 / 0.35 / 0.5 / 0.7 / 1.0 和细扫 0.3 / 0.35 / 0.4 / 0.45 / 0.5 学习者照着做得不到那几个值（15 是走 API 核的，API 不受这个限制）。课文改：第 18 步 值填 0.3（加「不对的话：填 0.35 回车后变成了 0.4」）、第 24 步 0.3 连到 创建列表、denoise 五档那段开头加一句「浮点数 只认一位小数」、第 34 步读图的顺序、第 35 步记录本的取值、细扫那段开头（第三个本来就是 0.5，改其余四个）、第 37–40 步改成 第一个 0.2 → 0.3、第二个 0.3 → 0.4、第四个 0.7 → 0.6、第五个 1.0 → 0.7（第 38 步改的是第二个不是第三个）、第 42 步读图（0.5 嘴闭上、0.6 / 0.7 脸转一点；「想一点表情都不动取 0.35」那句删了）、「denoise 不减步数」那句的 0.35 改成 0.3、第 43 步记录本的取值、效果表「0.4 ~ 0.6」那行、名词表 降噪 那行、节点表 浮点数 那行、读图几句、速查表两行、调参顺序、常见问题加一行（共 24 行）；验收清单两条跟着改（细扫的五个值、「30 步 + denoise 0.3」）。四个图 id 跟着改名：`l3-float-035` → `l3-float-03`、`l3-link-035-list` → `l3-link-03-list`、`l3-fine-45` → `l3-fine-60`、`l3-fine-50` → `l3-fine-70`，caption 都按新值写。页尾 `l3-denoise-035` 没动（API 出的对照，caption 加注）。**请作者看**：这条改了 15 定的固定值。
2. **摆位（课文里的方位词不用改）**：加载图像 在 空Latent图像 正下方（x 0，y 660），缩放图像（像素） 在它右边（x 300），VAE编码 再右边（x 600，右缘 825，没碰到 布尔值 那列的 843——15 担心的「VAE编码 往右摆会挤到浮点数那列」在这套位置上不发生，因为 Nodes 2.0 下 加载图像 只有 270 宽）；五个 浮点数 在 布尔值 正下方（y 975 起每 98 一个），创建列表 在它们右边（x 1230，y 1130）；第二个 UNet加载器 在管模型的 切换 正下方（y 130；切换 节点在 Nodes 2.0 里实高约 100，y 110 会压到它的 BETA 角标），它的 模型 输出在右边、连回「为假时」的线往回绕一圈，界面自己的样子；第二个 K采样器 在 K采样器 正下方（y 390）；Positive E（y 720）、Negative E（y 980）在下面 K采样器 下方，它们的 条件 输出也在右边、连回下面 K采样器 的线往回绕。各节位置记在 `l3-stage.mjs` 文件头。
3. **第 6–7 步的选图面板**和 15 写的一致：页签 全部 / 已导入 / 已生成（普通按钮，选中的带底色）、「上传」、搜索框（占位「搜索 ...」）、缩略图一格一格下面写文件名和尺寸；「全部」页签里 input 的那张排第一带勾，后面是 output 里的产物（文件名带 `[output]`）；搜 `L0_00001` 后顶部多一行「最佳结果：L0_00001_.png」；点缩略图面板就关。第 5 步「输入目录里只有这一个文件时刚加上就自动选上了它」核对属实（搜索框加进来的节点也是）。
4. 第 9 步「分辨率步数 1，带一圈蓝色」：蓝圈是高级输入自带的；点了「显示高级输入」后焦点落在那个数字框上，多一圈亮蓝的焦点圈，截图前把焦点拿开了。
5. 第 47 步拔线：Esc 之后 降噪 的数字框回来显示 1.00（和票面一致）。搜索框（896×750）弹在视口正中、和松手点无关，截图时把 K采样器 摆到视口左边才没被盖住；左幅是松手后搜索框开着的样子（票面写「拖到空白处」），右幅是 Esc 之后。
6. 第 48 步 UNet名称 下拉：新加的 UNet加载器 默认就是列表第一项 `anima-aesthetic-v1.1.safetensors`，打开下拉它带着勾；真点选了一遍核对。课文「把 UNet名称 选成 …」照写，不用改。
7. 第 63 步刚加的 K采样器：种子 0「随机值」、步数 20、cfg 8.0、euler、调度器 simple、降噪 1.00（15 核的一致），caption 加了「调度器 simple」。
8. 第 76 步运行中：两个 K采样器 是依次跑的，一帧只能截到一个在跑；截的是下面 K采样器 在跑（进度事件带 `node`，按它等），caption 改成「下面 K采样器 上有进度条（上面那个的 8 步已经走完）；先 8 步再 30 步」。
9. 第 43 步记录本「由此扫描」：点下去按钮按下（`aria-pressed`）、页面提示「以 E001 这行为模板」，但点「生成扫描」之后按钮就弹回去了，页面顶部一行字变成「已生成 5 行（E002）：只改「denoise」，其它取自模板行」。caption 改成「页面提示这一批取自模板行（顶部一行字）…实验 ID 是下一个 E002」。
10. 产物文件名：`Anima/L3` → `output/Anima/L3_00001_.png` 起，和 15 核的一致。
11. 整幅画布四张用 2900×1250、scale 0.68；`l3-link-encode-ksampler` / `l3-back-t2t-*` / `l3-link-aesthetic-switch` / `l3-link-ks2-decode` 这些顶掉的近景按两个节点（加要看的第三个）的跨度自动缩放，比 1600 宽时缩到 0.6–0.7。
12. `l3-settings-check` 是四个节点各一张近景拼成两行两列（sharp 拼的），编号 ①–⑤ 和 caption 一致。

怎么拍的（重拍的人看这里；细节在 `screenshots.mjs` 文件头、03-01 那段的注释和 `l3-stage.mjs` 文件头）：

- 各步的工作流状态在 `scripts/figures/l3-stage.mjs`：`l3Stage(step)` 给第 step 步做完之后的样子，和课文用同一套步号（课文改步号就改那里）。新节点 id 从 44 起（加载图像 44、缩放图像（像素） 45、VAE编码 46、浮点数 47–51、创建列表 52、图像表格 53、第二个 UNet加载器 54、第二个 K采样器 55、Positive E 56、Negative E 57），连线 id 从 25 起。`screenshots.mjs` 里 79 张界面图分四类：静态摆位 49 张（`focus` / `linkShotL2` / `l3Canvas` / `columnShotL3` / `listLinkShotL3`），走真实路径 24 张（`addViaSearch` / `openImagePicker` + `pickImage` / `clickAdvanced` / `dragToWidget` / `unplugDrag` + `escapeSearch` / `replaceLinkShot` / `toggleBoolL3` / `selectCombo` / `seedShot` / `typeWidget` / `pasteShot`），真出图 5 张（`l3RunShot`：进度条 + 结果），生成的列表 1 张（`inputFolderHtml`），实验记录本 6 张（`labL3`，逐张累积）。
- 开跑前手动把 `output/Anima/L0_00001_.png` 复制到 `input/`（`l3-input-folder` 按它列文件并核 sha256），拍完删。
- 没有起子代理做两轴评审（本票没要求）；自己按 Standards / Spec 过了一遍 diff。改动的文件比验收清单多 `scripts/figures/l3-stage.mjs`（新）、`public/workflows/L3-list-img2img.json`（新）、`src/content/resources/workflows.md`、README、方案 §7.1、comfyui 技能 §6 第 30 条，都在本票范围内。

留给 17 当对照的：`figures-out/coldrun/l3xx/baseline/L3-16.json`（sha256 `dc206994…`，精修成品那张 PNG 里嵌的 workflow，33 个节点、38 条线；`public/workflows/L3-list-img2img.json` 是它改了视图的版本，sha256 `9f560360…`）。

留给 17（冷跑）核的：

- 第 18 步学习者输 0.3 没问题；但要是有人照 15 的旧说法输 0.35，回车后变 0.4，第 34 步的网格第二格就和课文不一样（常见问题加的那条就是给这个的）。
- 第 29 步「往右拖三个节点宽」够不够放 图像表格（270 宽），和 02-01 同一个空位。
- 第 7 步不按 `R` 时「已导入」里看不到那张（核「不对的话」）；第 45 步不顶掉 图像表格 那条时成品是 1544 × 512 的宽图。
- 第 47 步拔线：搜索框弹在视口正中，学习者 1600 宽的窗口里它会不会盖住 K采样器（盖住了也不影响按 Esc）。
- 第 66 步 下面 K采样器 的 调度器 不选 simple 时出的图和参照不同（这版默认就是 simple，别的版本才复现，记下就行）。
- 第 36 步忘了改种子 11 就跑细扫：五格脸都不变，答案找不出来。
- `L3-16.json` 和学习者存下的 L3 比：节点 id 会不一样（前端给新节点分配的 id 跟学习者加节点的顺序走），按 type + 输入名比。
