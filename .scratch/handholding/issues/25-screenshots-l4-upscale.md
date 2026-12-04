# 25: 截图——03-04 的步骤图

**What to build:** 按 24 登记的待补图清单，给 `03-04` 拍全部步骤图：扩 `scripts/figures/screenshots.mjs`（辅助函数从票 03 / 07 / 10 / 13 / 16 / 19 / 22 的实现里取；各步的工作流状态另写 `scripts/figures/l4-stage.mjs`，照 `t2t-stage.mjs` 的办法内嵌 23 存下的那份 T2T），用 CDP 原生输入触发侧栏「工作流」点 T2T、标签页右键「另存为」、点「进入子图」、收起「工作流」面板、拖画布、把内层节点的输出圆点拖到输出括号的灰点上、双击括号右边的名字改名、点面包屑回去、搜索框加 加载放大模型 / 使用模型放大图像 / 缩放图像（像素）/ 缩放Latent（比例）/ K采样器 / VAE解码 / VAE编码 / 保存图像 / 浮点数 / 创建列表 / 图像表格 并放下、拖线、点下拉选 lanczos / bislerp、填数字、点「显示高级输入」、改前缀这些动作，近景裁剪加编号标注；结果图走前端真出图当参照登记（`l4-denoise-grid` 新出；像素数量 选 2.25 时页尾 `l4-route-a` / `l4-route-c` 用 `figures.py` 重出并替换）；跑 `prepare-site.mjs` 转 WebP 并把 `src` 写回 frontmatter，直到 `npm run check:site` 的待补图清单里没有 `03-04`。

先读：票 22、19、16 的 Comments（怎么拍的、坑；22 的 `t2t-stage.mjs` / `t2tStage` / `t2tWorkflow` / `t2tRunShot`、`installT2T` / `removeT2T`；19 的 `addViaSearch` / `dragLinkShotL3L` / `typeWidget` / `l3lCanvas` / `l3lRunShot`；16 的 `installL1L3` / `removeL3`）、`screenshots.mjs` 文件头与 `l1-*` / `t2t-*` 的写法、`prepare-site.mjs` 的 MAP、comfyui 技能 §8 与 §6 第 40 条（这一课核出的界面事实和坑：输出括号是 canvas 上画的、灰点的坐标从 `outputNode.emptySlot._pos` 换算、改名双击括号右边的名字、面板拖宽把手压在 加载VAE 的圆点上、节点四角的隐形拖角、双击落在标题栏上改名）、`figures-out/coldrun/l4xx/`（起草时的 `driver24.mjs` / `cr24.mjs` / `tools/run-routes.mjs`、`probe/p01–p22` 截图、`probe/L4-probe-endstate.json`——探测摆完的样子，以 24 定稿的步骤为准）、`figures-out/coldrun/l3bxx/baseline/T2T-built-r3b.json`（起点，sha256 `d35d4b59…`）、票 24 的 caption、「留给 25 核的界面事实」、`scripts/figures/figures.py` 的 `fig_l4b`（像素数量 定了 2.25，改 `megapixels` 重出 `l4b-route-a` / `l4b-route-c` 的办法）。

前提：**起点是学习者 03-03 课尾存下的 T2T**：`figures-out/coldrun/l3bxx/baseline/T2T-built-r3b.json`（sha256 `d35d4b59…`；副本 46、分辨率选择器 47、保存图像 48、前缀 `Anima/T2T`、开关 关），由脚本放进服务端 `workflows/T2T.json`（照 22 的 `installT2T`），拍完删；不重走 03-03 的 50 步。学习者的 `L4` 是第 2 步另存出来的，拍完删。这一课不发布蓝图，作者的 `subgraphs/Anima T2T.json`（68c229a0…）不用挪，但开拍前 / 收尾核 sha256。放大模型 `models/upscale_models/4x_IllustrationJaNai_V1_ESRGAN_135k.pth` 本机已有（`download_models.py` 清单里）。Nodes 2.0 开着，只截不点（§6 第 12 条）。24 留给 25 核的界面事实在这里定，以界面为准改课文并记在本票 Comments「与票面 / 24 不同的地方」。

决定：

- 渲染模式按 Nodes 2.0（Q22）；视口与缩放口径沿用前几课的步骤图（近景 1800 × 1200 起、DPR 2；整幅画布用 `wholeCanvasClip`）。整幅五张 `l4-canvas-outputs`（回到外面、方块上六个口）/ `l4-canvas-route-a` / `l4-canvas-route-b` / `l4-canvas-route-c` / `l4-canvas-sweep`；三条路线的节点都在 Anima T2T 右边和下面，1600 宽放不下时整幅用宽视口（22 用 2100 宽 scale 0.6），`l4-stage.mjs` 文件头记下各节点的位置，课文里的方位词照它改。
- 走真实路径的几张（学习者第一次做的操作）：打开 T2T、右键「另存为」输 `L4`（复用 10 / 16 / 22 的拍法；拍完 `L4.json` 删）、看开关；「进入子图」（点方块底部那栏，核 `workflow.isSubgraphActive`）、收起「工作流」面板（`sidebar-close-button`）、空白处左键拖画布（核 `ds.offset` 变了）、**把 K采样器 的 Latent 圆点拖到输出括号的灰点上**（起点 `[data-testid=slot-dot][data-slot-key="31-out-0"]`，终点从 `activeSubgraph.outputNode.emptySlot._pos` 换算；核 `activeSubgraph.outputs` 多一项 `LATENT`、`links` 多一条到 −20）、再拖 切换 / Positive / Negative 的输出（`CONDITIONING` / `CONDITIONING_1`）、往右拖画布、拖 加载VAE 的 VAE（`VAE`）；滚轮放大括号；**双击括号右边的名字**（canvas 上画的，坐标从 `outputNode.slots[i]._pos` 换算到名字那一行；核出现「Slot name」输入框、`value` 是原名）→ `Ctrl+A` 输名字回车（核 `label` 变、`name` 不变），四次；点面包屑根（`subgraph-breadcrumb-item-root`，核回到外层、方块 `outputs` 六个、`size[1]` 434）。外面加节点照 22 的 `addViaSearch`（回车前不动鼠标，放下时挪差值再点）；连线 `dragLinkShot`（圆点到圆点）；下拉 `lanczos` / `bislerp`（点控件、在列表里点选项，或搜索框输文字）；数字框 `typeWidget`（像素数量 2.25、分辨率步数 16、种子 42、步数 30、cfg 4、降噪 0.4、浮点数 0.3 / 0.4 / 0.5、列数 3、单元格 512）；「显示高级输入」按钮点一下（核 `resolution_steps` 控件出现）；「固定值」（种子框右边的按钮 → 菜单第一项，01-01 的拍法）；拖成输入口（创建列表 → K采样器 的 降噪 那一行，16 的 `dragListLinkL3L`）；拔线（03-01 的拍法）。
- 不走真实路径的（摆位）：子图里面 56% 的整幅（括号在右面板后面）、收左面板后、拖过画布后（三张给第 2 段的三步）；括号拖上去前 / 后的近景（灰点的位置、新行的名字大写）；改名输入框「Slot name」；外面方块上六个口的近景；加载放大模型 的下拉（只有一项）；使用模型放大图像 的两条线；缩放图像（像素） 点开高级输入前后的近景；缩放Latent（比例） 的两个控件；K采样器② 填好的参数；三个 保存图像 的前缀；运行中两张（Anima T2T 蓝框 + 顶上细进度条、路线 B 的 K采样器 上进度条、Run 栏「1 个活动任务」——这次要跑一分多钟到四分钟，`waitProgress` 时核节点上有没有进度条，照实改 caption）。
- 真出图当参照（从 24 定稿、25 拍完那张 `L4` 图点 Run 栏「运行」提交，出图前 `POST /free` 清缓存）：路线 A `l4-route-a`（像素数量 按 24 定稿）、路线 B `l4-route-b`、路线 C `l4-route-c`（这三张已有 src：A / C 两张按作者定的 2.25 用 `figures.py` 重出、替换页尾 WebP 和正文里那两张的 src，B 不动；25 用前端真出图重出的 PNG 只用来比）；扫描拼图 `l4-denoise-grid`（列表 0.3 / 0.4 / 0.5 接 路线 B 的 K采样器 降噪，图像表格 3 列 512，1544 × 512，新登记进正文）。比对：A 对 `output/Anima_course/l4b-route-a_00001_.png`（1568²；选 2.25 时对 `figures.py` 重出的那张）、B 对 `l4-hires/d040_00002_.png`（**不是 `_00001_`**）、C 对 `l4b-route-c_00001_.png`，解像素逐字节比（起草时核过三张都 0 处不同）；扫描的三张单图对 `l4-hires/d030 / d040 / d050_00002_.png` 逐字节比（起草时核过也 0 处不同）。产物前缀 `Anima/L4_A` / `Anima/L4_B` / `Anima/L4_C` / `Anima/L4_denoise`，每次运行另多一张 `Anima/T2T_0000N_`；每张真出图单张存 `figures-out/l4-<id>/`（PNG 加前端导出的 JSON），`prepare-site.mjs` 的 MAP 里登记，`src` 写回 03-04 frontmatter。
- 现有 6 张：`l4-route-a` / `l4-route-b` / `l4-route-c` 进正文（24 说了去哪），caption 按 24 改；`l4-denoise-030` / `-040` / `-050` 留页尾，caption 不动。
- 每张图一条命令并带 timeout（`timeout 180 node scripts/figures/screenshots.mjs --only <id>`；真出图那张 `timeout 900`）；每张开头照 `fresh()` 重新打开页面；弹层「打开、截、Escape」收尾，用 `P.overlays()` 确认为空；截前把鼠标挪到画布中间；导航前 `closeWorkflowTabs()`（另存过、改过的标签页算已修改）。**双击空白处加节点前先在空白处单击一下、`elementFromPoint` 要是主画布**（节点四角有 20 × 20 的隐形拖角；放下一个节点后紧接着的双击不开搜索框，§6 第 40 条）；每加一个节点核 `app.graph._nodes` 最后一个的 `type`；跑之前核 分辨率选择器 的 `aspect_ratio` 是 `1:1 (Square)`。**进子图后 加载VAE 的输出圆点在 x 373、「工作流」面板右缘 372，面板的拖宽把手就在那 1 px 上**：先点面板右上角的 ×（`sidebar-close-button`）再拖，拖完核 `.comfy-vue-side-bar-container` 的宽度还是 316；拖宽了把把手（`.relative.z-10.flex.w-px.shrink-0`）拖回去。右面板开着时输出括号在它后面，第 2 段的拖画布要真拖（核括号的屏幕坐标 < 1291）。
- 输出仍到 `figures-out/screens/<图 id>.png` 与 `manifest.json`；在 `prepare-site.mjs` 的 MAP 里逐个登记（`dir: 'screens'`，`edge` 照前几课的步骤图）。界面截图不进 Releases 的原图 zip，确认 `embed_all.py` 跳过 `screens/`。
- 拍完对照 24 的 caption 核一遍界面文字（括号里的名字 LATENT / output / CONDITIONING / CONDITIONING_1 / VAE、「Slot name」、进入子图、模型名称、缩放算法、像素数量、分辨率步数、缩放比例、运行、另存为），有出入以界面为准改课文（控件名照界面原文是文风的约定），并把出入记在本票 Comments。
- 服务端收尾：比对 `comfy.settings.json`、`workflows/`（`T2T.json` sha256 没变、`L4.json` 已删）、`subgraphs/`（作者的 `Anima T2T.json` sha256 `68c229a0…` 没变）、`input/`、`output/` 与开跑前一致（`output/Anima/` 下没有 `L4_*` 和多出来的 `T2T_*`；**作者自己的 `output/Anima/L4_hires_*` 三个文件夹不动**），队列为空，产物已删（记下删了几张），自己起的无头 Chrome 已关、临时目录已删。`figures-out/coldrun/l4xx/scripts/probe-prepare.sh` / `probe-restore.sh` 是起草时写的基线 / 收尾脚本，可以照用（改成放 `T2T.json`、删 `L4.json`）。
- 收尾前把 24 定稿、25 拍完的那份前端 JSON 存到 `figures-out/coldrun/l4xx/baseline/`（不入库，记 sha256），给 26 当对照：`L4-25.json`（三条路线接完、扫描收尾完、降噪 0.4、前缀 `Anima/L4_B` 那版，`app.graph.serialize()`；子图定义 6 个输出、新节点 11 个）。

**Blocked by:** 24

**Status:** done（待冷跑，票 26；2026-12-04 实现完毕：101 张全拍、四次真出图与参照逐字节相同、四项检查全过，见 Comments「2026-12-04 · 实现完毕」）

- [x] `npm run check:site` 的待补图清单里没有 `03-04`；近景点开能读清界面上的字
- [x] 走真实路径的几张拍的过程中没点任何会写设置的开关，`comfy.settings.json` 与开跑前一致（整批跑完 `serverUnchanged: true`）
- [x] 「进入子图」加输出口那几张是松手后的样子（`activeSubgraph.outputs` 六项、连线到 −20）；改名四张是回车后的（`label` 变、`name` 不变）；回到外面那张方块六个口（`outputs.length === 6`）
- [x] 真出图的比对结果记在 Comments；参照的来历、产物文件名记在 Comments（A / B / C 三张 + 扫描三张 + 拼图）
- [x] 服务端收尾和基线一致（`T2T.json` 没变且已删、`L4.json` 已删、作者蓝图 68c229a0… 没动、产物已删、作者的 `L4_hires_*` 没动）
- [x] 四项检查全过；课文按界面事实改的地方记在 Comments

## Comments

**2026-12-04 · 24 文字稿提交（363ddf0）时跟着变了的事实（代理写；24 同日结票，没有出入）。**

- **步数与图**：课文 97 步（票面估 95）、101 张待补图（估 100）；待补图清单以 24 登记的为准（`npm run check:site`）。段序照票面：另存一份来放大 3 步 → 给蓝图副本再露几个口 15 步 → 路线 A 20 步 → 路线 B 20 步 → 路线 C 12 步 → 三条路线记下来 2 步 → 扫二次采样的降噪 24 步 → 写今日基线 1 步。整幅比票面的五张多：第 4 步进子图的整幅（56%、括号在右面板后面、三个加载器被左面板压着）、第 6 步拖过之后的整幅（括号 1211–1282、加载VAE 的 VAE 圆点在 x 153）、第 19 步缩小后的整幅；另有 `l4-three-results`（三张 1536²）和生成的 `l4-output-folder`（输出目录文件列表，照 03-01 的办法生成）。
- **第 2 段的拖画布只要一次**：收掉「工作流」面板后往左拖 220 px，括号露出来、加载VAE 的 VAE 圆点在图标栏右边（能拖的窗口 211–312 px，再多 VAE 圆点就进图标栏）；票面的第二次「往右拖画布露出 加载VAE」没有，第 11 步加了「不对的话」。面板拖宽把手在 加载VAE 圆点（x 373）旁边 1 px 上，先点 × 收面板再拖，核 `.comfy-vue-side-bar-container` 宽度 316。
- **灰点很小，容差约 ±5 px**：56% 下括号里的圆点 4 px 宽、行距 11 px；偏 6 px 下就落空弹搜索框，按一下 `Esc` 关搜索框、还在子图里（多按才退出）。改名的小框标题是英文 **Slot name**，浮在右侧面板之上不被裁（OK 按钮可能出窗口，回车就行）；滚轮一格 ×1.1，六格到 99%；只改 `label`。
- **扫描用两个 保存图像**（★作者已通过）：VAE解码（B）后面原来的 保存图像 留着、前缀 `Anima/L4_denoise`，出三张单图；VAE解码 下面另接 图像表格 → 第四个 保存图像（前缀 `Anima/L4_denoise_grid`）出拼图 1544 × 512；扫完删掉 图像表格 和它的 保存图像（第 95 / 96 步两张）。一个 保存图像 接在 图像表格 后面只出拼图、不出三张单图（实测 history 里只有它）；图像表格 不能「留着不接」（它接着 保存图像，输入空着下次运行报缺输入）。拔掉列表后 降噪 的数字框显示 0.40（第 92 步那张）。收尾后的 L4 上留着三个 浮点数 和 创建列表；新节点数以定稿那版的 `app.graph.serialize()` 为准（24 探测终态 `L4-probe24-endstate.json` 的 18 个节点 / 26 条线是按草稿一个 保存图像 的做法摆的，不等于定稿的终态）。
- **三条路线看原尺寸去输出目录**（★作者已通过）：点 保存图像 的预览图弹的是任务队列列表不是大图，课文改成去输出目录用图片查看器打开（00-01 第 19 步那个办法），配生成的 `l4-output-folder`。
- **摆位**（课文方位词照它写，`l4-stage.mjs` 文件头记下）：路线 A 的节点在 Anima T2T **上方**一排（82% 时 Anima T2T 高 434、下面到控制条只有 80 px，放不下；票面写的是「右边和下面」），第 19 步先滚轮向下两下缩小画布；路线 B 在 Anima T2T 右边、保存图像 下面一排；路线 C 在 缩放图像（像素） 下面（落在 A 和 B 之间）；三个 浮点数 和 创建列表 在路线 B 的 K采样器 下面；图像表格 和它的 保存图像 在 VAE解码（B）下面。两个外面的 K采样器 不改名，课文按路线叫。保存图像 出图后带着预览长高约 320 图坐标，行距留够，或者整幅在没出图时拍。连线两端留 ≥ 40 px（不到 20 px 按住拖不成线）；节点别落在小地图 / 控制条上。
- **运行中与耗时**（RTX 5060 Ti）：A 36.5 s（底图重出：Anima T2T 蓝框 + 顶上细进度条）、B 76.6 s、C 76.7 s、扫描 231 s（后三次底图走缓存，蓝框和进度条在外面的 K采样器 上；队列浮层「全部: N% 当前节点: K采样器 M%」，扫描时「全部」比节点自己的进度条慢）。× 闲置灰、跑时红、出图后变回灰。运行中要拍四张（A / B / C / 扫描各一张）。
- **产物**：`Anima/L4_A_00001_` / `L4_B_00001_` / `L4_C_00001_` 都是 1536²，B 和 `figures-out/l4-hires/d040_00002_.png` 逐字节相同；`Anima/T2T_00001_` **只在第一次运行（底图没走缓存）时写**，之后 history 里列它但不写新文件——收尾按文件名删时核一下，票面「每次运行另多一张」不对。
- **默认值与搜索**：缩放图像（像素）nearest-exact / 1 / 分辨率步数 1（高级输入）；缩放Latent（比例）nearest-exact / 1.5；K采样器 随机值 / 20 / 8 / euler / simple / 1，「固定值」在种子框右边按钮弹出的「自动更新该值」小面板里；图像表格 4 / 256 / 256 / 4；加载放大模型 自动选中 `4x_IllustrationJaNai_V1_ESRGAN_135k.pth`；`UpscaleModelLoader` 第一条 加载放大模型（第二条 加载Latent放大模型）、`ImageGrid` 第一条 图像表格、第三条是内置蓝图 Split Image Grid to Tiles。
- **记录本与基线**：三条路线那三行 denoise 一列空着（A 没有二次采样、B / C 都是 0.4，写在结论里），文件名或目录 写 `Anima/L4_A ~ L4_C`（「生成扫描」只能给三行同一个值）；今日基线 模型 / LoRA 填 `base-v1.0`、denoise 1、复盘 写放大那一句。
- **25 定的事**：`public/workflows/L4-upscale.json` 是 `figures.py` 的分支法（三个 KSampler + 两段到 2048²），要不要另导一张课文做法的 L4、`resources/workflows.md` 那行怎么注，25 定。
- 起点：23 的 `T2T-built-r3b.json`（sha256 `d35d4b59…`）放进服务端 `workflows/T2T.json`；作者的 `subgraphs/Anima T2T.json`（68c229a0…）这一课不发布、不用挪，开拍前 / 收尾核 sha256；学习者的 `L4` 拍完删，定稿那版存 `baseline/L4-25.json` 给 26。

**2026-12-04 · 24 结票（作者通读通过，没有要改的）。** 课文 363ddf0 一字不动，上面这条清单照用，没有新的出入。24 里★请作者看的四处都按课文现状拍：扫描用两个 保存图像、三条路线去输出目录看原尺寸、第 19 步缩小画布、Latent 不进名词表。25 转 ready-for-agent，26 等 25。

**2026-12-04 起草。** 24 的三个问题作者已定（都按草稿，见 24 Comments「作者定了三件」）：起点文件是 23 的 `T2T-built-r3b.json`，第 2 段进子图露五个口要拍；像素数量 填 2.25、页尾 A / C 用 `figures.py` 重出；`l4-denoise-grid` 拍、`l4-routes-grid` 不拍。起草时代理已经用无头 Chrome 把草稿的步骤走了一遍（`figures-out/coldrun/l4xx/`，不入库）：加输出口、改名、三条路线、列表扫描都走通，A / B / C 和扫描三张与参照逐字节相同，`probe/L4-probe-endstate.json` 是探测摆完的样子。界面事实与坑在 comfyui 技能 §6 第 40 条。

**2026-12-04 · 实现完毕（待冷跑，票 26）。** 101 张全拍（97 张界面图 + 4 张真出图的运行中），`check:site` 待补图清单里没有 03-04（全站剩 11 张，都是别的课的）；四项检查全过（build 0、check:site 0、astro check 0 errors 0 warnings、npm test 60 pass）。

怎么拍的：

- 各步的工作流状态在新文件 `scripts/figures/l4-stage.mjs`：`l4Stage(step)`（第 1–97 步；内嵌 23 存下的 T2T 去掉视图的副本 T2T_BASE，sha256 d35d4b59… 核过）。第 7–11 步的五个输出口按前端的办法加（定义 `outputs` 末尾加一项、内层多一条到 −20 的线、内层源节点的输出多接一条、外层副本的 `outputs` 多一项、高 20；连线 id 的计数器内外层共用：内层 39–43，外层从 44 起），第 14–17 步只改 `label`。真实路径（第 1–18 步）走完之后 `app.graph.serialize()` 和 `l4Stage(18)` 归一后只差前端重算的布局值（输入括号的 bounding、各输入的 pos）和槽位的 uuid。
- 走真实路径的：第 1–18 步整段（侧栏「工作流」点 T2T、右键「另存为」L4、点「进入子图」、点 × 收「工作流」面板、往左拖画布 300 px、五个内层圆点依次拖到括号灰点上（核 `activeSubgraph.outputs` 多一项、`linkIds`、内层线到 −20）、括号上滚轮六格、双击名字四次（Slot name 小框：`div.graphdialog`，核 `label` 变 `name` 不变）、面包屑回外面（核副本 `outputs` 六项、`size[1]` 434））、第 19 步滚轮缩小、八个搜索框（回车前不动鼠标）、十一次搜索框加节点（回车后挪差值再点，核 `_nodes` 最后一个的 type 和位置）、三十来处拖线（圆点到圆点、拖到 降噪 那一栏上变输入口、输出再拖第二条）、两个下拉真点选（鼠标停在选项上）、数字框 / 文本框 Ctrl+A 输入回车、「显示高级输入」两次、种子菜单选「固定值」两次、拔线（Esc 之后数字框 0.40）、Delete 删节点两次。每张开头 `fresh()`；走真实路径打开 T2T 的 21 张由 `installL4` / `removeL4` 管学习者的 `T2T.json` 和另存写出来的 `L4.json`，拍完连 `L4.json` 一起删。
- 摆位记在 `l4-stage.mjs` 文件头（课文方位词照它）：路线 A 在 Anima T2T 上方一排（y 600），路线 C 在 缩放图像（像素） 下面（y 1000，落在 A 和 B 之间），路线 B 在 Anima T2T 右边、保存图像 下面（y 1420），三个 浮点数 在路线 B 的 K采样器 正下方（y 1742 / 1822 / 1902）、创建列表 在中间那个右边，图像表格 在 VAE解码（B）下面、它的 保存图像 在右边；同一排相邻节点留 60，行距够 保存图像 出图后长高的 320。新节点 id 49–66（16 个、11 种），`last_node_id` 66 / `last_link_id` 70。
- 整幅七张：`l4-canvas-outputs` 按 T2T 存下时的视图（82%），`l4-zoomed-out` 真滚轮两下到 68%，`l4-canvas-route-a` 0.85、`-b` / `-c` 0.77、`l4-canvas-sweep` 0.62（2100 宽的视口，裁到最右 / 最下面的节点再留 60）。
- 四次真出图走 Run 栏「运行」，**一条命令按 A → B → C → 扫描的顺序拍**（`--only l4-running-a,l4-running-b,l4-running-c,l4-running-sweep`，和票面「每张一条命令」不同，原因见下面第 6 条）：路线 A 出图前 `POST /free`（底图重出，Anima T2T 蓝框 + 顶上细进度条），B / C / 扫描不清缓存（底图走缓存，进度条在外面的 K采样器 上）。耗时（RTX 5060 Ti）：A 47 s、B 89 s、C 93 s、扫描 235–247 s。比对（解像素逐字节）：`Anima/L4_A_00001_`（1536²）= `figures.py` 像素数量 2.25 重出的 `figures-out/l4b/l4b-route-a_00001_.png`；`Anima/L4_B_00001_` = `figures-out/l4-hires/d040_00002_.png`；`Anima/L4_C_00001_` = `l4b-route-c_00001_.png`；`Anima/L4_denoise_00001 / 00002 / 00003_` = `l4-hires/d030 / d040 / d050_00002_.png`；拼图 `Anima/L4_denoise_grid_00001_` 1544 × 512。prompt 里核：缩放图像（像素） lanczos / 2.25 / 16、使用模型放大图像 的 图像 ← `46:32`；K采样器 B / C 种子 42、30 / 4 / 0.4、euler / simple，Latent ← 53 / 57，模型 ← `46:36`、正面 ← `46:20`、负面 ← `46:21`、vae ← `46:12`；扫描那次 降噪 ← 创建列表 [0.3, 0.4, 0.5]、图像表格 3 / 512 / 512、两个前缀。
- 参照的去向：页尾 `l4-route-a` / `l4-route-c` 换成 `figures.py` 重出的 2.25 版（`fig_l4b` 的 `megapixels` 改 2.25，1536²；sha256 c39fb075… / e43d8ed7…，`l4b.api.json` 跟着更新；同批重出的 `l4b-two-stage_00002_` 和 `_00001_` 像素相同、已删），`l4-route-b` 不动，三张 denoise 不动；`l4-denoise-grid` 是前端真出的拼图，存 `figures-out/l4-denoise-grid/`（PNG 加嵌的 api / workflow JSON），`prepare-site.mjs` 的 MAP 登记 101 张 screens（edge 3200）加这一张。前端出的 A / B / C / 扫描 7 张 PNG 加 JSON 另存 `figures-out/l4-front/<tag>/`（不入库、不进 MAP，只给票 26 对照）。`l4-three-results` 是路线 C 那次跑完截三个 保存图像 拼的（都带 1536 × 1536 的预览），`l4-output-folder` 按真出的三张大小生成，实验记录本三张逐张累积（其它变量 三行 → denoise 三行 → 今日基线）。
- 服务端：开跑前存的 p25 基线和 p24 逐项相同；整批跑完 `serverUnchanged: true`；收尾核过 settings c4a5b5cc…、workflows 只剩 `测试1.json`（`T2T.json` 放进去的 sha256 d35d4b59… 没变、已删，`L4.json` 已删）、作者蓝图 68c229a0… 没动、`input/` 和 `output/Anima`（含作者的 `L4_hires_*` 三个文件夹）和基线一致、`output/` 下没有 `L4_*` / `T2T_*`、队列空、自己起的无头 Chrome 已关、临时目录已删。`output/Anima_course/` 多了 `figures.py` 重出的 `l4b-route-a / c_00002_`（站内原图，照往届留着）。
- 给 26 的对照（不入库）：`figures-out/coldrun/l4xx/baseline/L4-25.json`（`app.graph.serialize()`，sha256 2faebfda…，30882 字节：19 个节点 / 27 条线，`last_node_id` 66 / `last_link_id` 70；子图定义 10 个输入、6 个输出（label latent / model / positive / negative）、17 个内层节点、36 条内层线；两个 K采样器 42 固定值 / 30 / 4 / 0.4；前缀 `Anima/L4_A` / `L4_B` / `L4_C`；三个 浮点数 0.3 / 0.4 / 0.5 和 创建列表 留着，没有 图像表格）。

与票面 / 24 不同的地方（★ = 改了课文 / caption）：

1. ★ **扫描那张的任务队列是展开的列表**：作者机器的 `Comfy.Queue.History.Expanded` 为真，运行中浮层是「1个正在运行 / 清理队列 / 全部 已完成 / `全部: 68%` / `K采样器 ：36%` / 文件列表」，不是 24 探测（学习者设置）看到的紧凑条「全部: 69% 当前节点: K采样器 17%」（学习者默认是紧凑条）。`l4-running-sweep` 的 caption 按图改成「任务队列面板里「全部: 68%」，K采样器 自己这一遍 36%（三张一批，「全部」那一条走得慢）」，课文第 89 步那句不动（两种浮层都有「全部」一条）。两个百分比随缓存状态变（全冷时 全部 5% / K采样器 50%）。
2. **第 6 步拖 300 px**（24 拖 220、量的窗口 211–312）：括号圆点 x 1144，括号右边放得下编号，加载VAE 的 VAE 圆点 x 71（还在图标栏右边），99% 下改名小框 x 1184–1600、OK（1527–1590）不出窗口——24 写的「OK 可能出窗口，回车就行」在 280 以上不出现，课文第 13 步那句「右边一个 OK」成立。
3. **副本右边五个显示名在 82% 时被节点宽度截断**（`laten` / `mode` / `positiv` / `negativ`，Vue 节点溢出隐藏，任何缩放都一样），`l4-node-outputs` 照实拍，caption「六个圆点 图像、latent、model、positive、negative、VAE」不改（圆点和行序都对）。
4. **第 12 步滚轮六格到 99%**：六行的字看得清，`CONDITIONING_1` 贴着右侧面板边缘；脚本只在名字被面板挡住超过 10 px 时才照课文「不对的话」再往左拖一下（这次没触发）。
5. **运行中的进度条都是画布上画的**（DOM 里 `[class*=progress]` / `[role=progressbar]` 查不到）：A 在 Anima T2T 顶上（底图重出），B / C / 扫描在外面 K采样器 顶上（底图走缓存），和 24 记的一致；Anima T2T 走缓存时没有蓝框。
6. **四张真出图一条命令**：缓存命中的输出节点（底图的 `Anima/T2T_`、前面的 `L4_A` 等）也列在 history 里但不写新文件；上一张拍完把产物删了，下一张（底图走缓存）节点上就是「图像加载失败 / 图像不存在」，`l4-three-results` 也截不到三张预览。所以同一进程里按顺序拍、产物整批跑完再删。单独重拍某一张要带 `L4_FREE=1`（清缓存，否则全部命中、没有进度条）。`Anima/T2T_00001_` 只在路线 A 那次（底图重出）写，和 24 记的一致。
7. **`l4-links-ksampler-c` 只标两个编号**（① 来源 positive、② 去处 正面条件）：Anima T2T 右边三个圆点只隔 16 px，三个编号叠在一起看不清。
8. **耗时**比 24 短一点（A 47 / B 89 / C 93 / 扫描 235–247 s，24 是 36.5 / 76.6 / 76.7 / 231）；课文里「一分钟左右」「一分半」「两分钟」「四五分钟」不动。
9. 搜索框顺序、各节点默认值（缩放图像（像素）nearest-exact / 1 / 步数 1、缩放Latent（比例）nearest-exact / 1.5、K采样器 0 随机值 / 20 / 8 / euler / simple / 1、图像表格 4 / 256 / 256 / 4、加载放大模型 自动选中那个文件）、拔掉列表后 0.40、`Slot name` 小框、Esc 关搜索框不退出子图，都和 24 / 40 条一致，课文没改。
10. `l4-denoise-grid` 由前端真出（1544 × 512），三张单图和页尾三张逐字节相同；A / C 页尾按作者定的 2.25 用 `figures.py` 重出，前端真出的 A / C 和它逐字节相同。

留给 26（冷跑）核的：

- 起点 `T2T-built-r3b.json`（d35d4b59…）放进 `workflows/T2T.json`，作者的蓝图 68c229a0… 不动；收尾前的 `L4.json` 和 `L4-25.json`（2faebfda…）归一后比（只差前端重算的布局值、槽位 uuid、视图）。
- 产物：`Anima/L4_A_00001_` 对 `figures-out/l4-front/l4-route-a/L4_A_00001_.png`（= `figures-out/l4b/l4b-route-a_00001_.png`，1536²）、`L4_B_00001_` 对 `l4-front/l4-route-b/L4_B_00001_.png`（= `l4-hires/d040_00002_.png`）、`L4_C_00001_` 对 `l4-front/l4-route-c/`、`L4_denoise_00001–3_` 对 `l4-front/l4-denoise/`（= `d030 / d040 / d050_00002_`）、`L4_denoise_grid_00001_` 对 `figures-out/l4-denoise-grid/l4-denoise-grid_00001_.png`；`l4-front/` 里每张的 `.api.json` 是那次运行嵌的 prompt，可顺手核连线。
- 学习者会不会卡在：第 6 步的拖量（24 量的 211–312）、灰点容差 ±5 px、Esc 多按退出子图、改名双击到括号上、两个 K采样器 接混、保存图像 长高压住下面的节点（66 在 56 长高之后会被压到，课文常见问题有这条）、扫描等四五分钟、第二个 保存图像 接错。

26 转 ready-for-agent。

**2026-12-04 · 两轴评审（Standards / Spec 两个子代理并行，对 b033e56）与处置。**

- Standards：无硬违规。判断项里改了的——`l4Crop` 里一行死代码、`l4-stage.mjs` 没用到的 `SUBGRAPH_NAME` / `PREFIX_T2T` / `KS_ADDED` 和一句永远删不到东西的 filter、「280 px」的注释漂移、`prepare-site.mjs` / `figures.py` 的注释（2.25 是节点的 像素数量，不是 2.25 MP）；`l4-output-folder` 改成读真出图那三张的真实修改时间和大小，缺了就报（不编兜底数字）；README「迁移状态」补 03-03 / 03-04 两行，方案 §7.1 的界面截图数（560 余张）和待补图（11 张：9 张等插件、2 张未复现）更新。没改的——`dragLinkAt` 和 `dragLinkShotL3L` 的拖后核对重复（这门课的辅助函数一直按课各写一份，不去动 03-02 的）；`ROUTE_A` 等手抄的 id（文件头写了）；`l4StepOfAdvanced` 按 nodeId 反查步骤。
- Spec：**「25 定的事」定了**——不另导一张课文做法的 L4 进 `public/workflows/`（课文的做法从 T2T 起照步骤搭，存下来就是学习者的 `L4.json`，26 存 `L4-built-rN.json` 当对照），`resources/workflows.md` 那行注明「分支法的一条，不是课文三条路线的做法」。票面的两项核对补上了：跑之前核 分辨率选择器 的宽高比是 1:1 (Square)（`l4RunShot`），拖完核左侧没有剩下的侧栏容器（面板收掉后 `.comfy-vue-side-bar-container` 不该在，拖宽了会剩一条）。`renameSlotL4` 补核小框标题 Slot name。`l4-switch-off` 的 caption 把 `unet_name` 改成界面原文 UNet名称；`l4-running-sweep` 的 caption 去掉写死的百分比（随缓存状态变）。「加载放大模型 的下拉（只有一项）」没有单独的图（24 登记的 101 张里没有这一张），`l4-upscale-loader-placed` 里核了 模型名称 自动选中 `4x_IllustrationJaNai_V1_ESRGAN_135k.pth`，没有点开下拉。
