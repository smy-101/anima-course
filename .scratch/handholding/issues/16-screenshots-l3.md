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

**Status:** ready-for-agent（2026-12-02；15 已于同日作者通读通过结票，课文 1ee09ec 不动。票面里跟着 15 变了的事实见 Comments 第一条；15 结票时没有新的出入）

- [ ] `npm run check:site` 的待补图清单里没有 `03-01`；近景点开能读清界面上的字
- [ ] 走真实路径的几张拍的过程中没点任何会写设置的开关，`comfy.settings.json` 与开跑前一致
- [ ] 顶掉那几张能看见旧线没了；拔线那张是 Esc 之后数字框回来的样子；下拉选 Aesthetic 那张是选完之后的样子
- [ ] 五张真出图的比对结果记在 Comments；参照的来历、产物文件名记在 Comments
- [ ] 现有 8 张与 `L3-img2img.json` 的去向按票面做了，列表法的 L3 导了一张
- [ ] 四项检查全过；课文按界面事实改的地方记在 Comments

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
