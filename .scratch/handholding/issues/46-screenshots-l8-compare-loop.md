# 46: 截图——05-03 的步骤图

**What to build:** 按 45 登记的待补图清单，给 `05-03` 拍全部步骤图：扩 `scripts/figures/screenshots.mjs`（辅助函数从票 43 / 40 / 37 / … / 03 的实现里取；各步的工作流状态另写 `scripts/figures/l8a-stage.mjs`，照 43 的 `l7g-stage.mjs` 分管新建空白的 `L8_grid` 与内嵌 `L4-built-r7.json` 的 `L8_loop`），用 CDP 原生输入触发：新建空白画布与 `Ctrl+S` 存 `L8_grid`、加载器 / 编码器 / 空Latent 832 × 1248 `batch_size 4`、共享控件（`整数` / `浮点数` / 前端 `PrimitiveNode` 连三个 `K采样器.sampler_name`）、三支模型分支与 `绘制文字覆盖`、两次 `图像拼接` 与 `图像表格`（列数 1、`2048 × 1024`）、打开 `L4` 另存 `L8_loop` 并 `Ctrl+B` 绕过三个多余保存图像、`开始循环`（`For` / 1 / 4 / 1）与 `结束循环`（`accumulate` 开）连线、`VAE解码（分块）` 与 `格式化文本`（`Round {a}`）、双击节点标题改名 `ks` / `up`、`保存图像` 填 `%date:yyyy-MM-dd%_d%ks.denoise%_s%up.scale_by%/img`、Run 栏改「批次数量」与切「运行 (更改时)」再切回「运行」、实验记录本与 `Ctrl+S` 这些动作，近景裁剪加编号标注；运行中截图沿用 43 两轴评审定稿后的新口径（画幅带顶栏 Run 栏与进度面板、不画节点绿框）；真出图只比不换或按作者定的第二、三件替换 `l8-loop` / 更新 `l8-filenames`。拍完 `npm run check:site` 的待补图清单里没有 05-03（全站 5 + 45 登记的数 → 5）。

先读：票 45 全文含 Comments（尤其「起草时核过的事」「请作者定的三件事」「留给 46 / 47 的」——45 的三个问题定了且文字稿定稿后，一切以 45 定稿为准）、43 Comments「实现完毕」与「两轴评审处置」（`l7g-stage.mjs` 机制、存档 `size` 不可信要以 56% DOM 实量摆位并加不重叠断言、`l7gRunShot` 画幅带顶栏 Run 栏新口径、载入后节点 id 是字符串用 `String(n.id)`、`liveInKey` 在 stage 之后调、`clickAdvancedReal` 兜底、节点卡与注释跟上）、40 Comments（`loadGraphData` 后输入顺序重排的坑——注意 `L4-built-r7.json` 是 1.59.15 时代存的，**`l8a-stage.mjs` 载入它进 `loadGraphData` 很可能需要 `toLiveOrder`**，开工先核！）、13 / 14 Comments（`绘制文字覆盖`、`图像表格`、多分支复制拍法）、`figures-out/coldrun/l8xx/draft45/server-facts.md` 与 `draft45/probe45/`（23 张产物与 `probe45-sha256.txt`）、comfyui 技能 §6 第 65 / 69 / 71 条、`scripts/figures/prepare-site.mjs` MAP 行 35 / 525 / 548、`scripts/figures/screenshots.mjs` 行 1604–1661（旧 `l8-filenames` 拍法）。

前提：**两个起点文件**（以 45 定稿为准）：`L8_grid` 从空白画布起；`L8_loop` 起点是学习者 03-04 课尾存下的 `L4`——`figures-out/coldrun/l4xx/baseline/L4-built-r7.json`（sha256 `8e9ec5f4…`，开拍前核，19 节点 / 27 线，1.59.15 存的，走侧栏打开自动重映射、`loadGraphData` 需核 `toLiveOrder`）；若队列段用 `T2T`，另放 `figures-out/coldrun/l3bxx/baseline/T2T-built-r3b.json`（sha256 `d35d4b59…`）。由脚本放进服务端 `workflows/`（照 43 的 `installL7g` 写 `installL8a`），拍完删。这一课从空 Latent 起步，不往 `input\` 放东西、不发布蓝图，作者的 `subgraphs/Anima T2T.json`（`68c229a0…`）不动，开拍前 / 收尾核 sha256。

决定（45 定稿后照它调整）：

- **stage（A）**：`l8a-stage.mjs` 分两套状态机——`l8aGridStage(step)`（从空画布起，节点体照 A-0 在 1.61.16 真放下后 serialize；尤其 `PrimitiveNode` 的序列化结构与 `widgets_values` 必须真放下序列化取得）和 `l8aLoopStage(step)`（内嵌 `L4-built-r7.json` 去视图副本，若 `loadGraphData` 需 `toLiveOrder` 照 40 处理；绕过三个保存图像记 `mode: 4`；`StartLoop` 的 DynamicCombo 与 `StringFormat` 自动增长端口 `a` 以 A-0 真放后 serialize 为准）。每步预拨 `last_node_id / last_link_id` 到 `nextId - 1`。节点摆位按界面实测 DOM 矩形不重叠（43 评审 P1 教训，加断言）。
- **走真实路径的几张（B，学习者第一次或关键动作）**：顶栏「+」新建与 `Ctrl+S` 存 `L8_grid`；共享控件 `PrimitiveNode` 搜索放、连到第一个 `K采样器.sampler_name` 变身下拉框、选 `er_sde` 并连到其余两个 `K采样器`；`图像拼接` 搜放与接线；`图像表格` 列数 `1` +「显示高级输入」+ `2048 × 1024`；打开 `L4`、另存 `L8_loop`、三次 `Ctrl+B` 绕过多余保存图像；`开始循环` 搜放与 `mode` 切 `For`（`1 / 4 / 1`）；`结束循环` 搜放、接 `output_value` / `next_iteration_value`、开 `accumulate`；`格式化文本` 接 `iteration_index` 长出端口 `a`、填 `Round {a}`；双击节点标题栏行内改名 `ks` / `up`；`保存图像` 填 `%date:yyyy-MM-dd%_d%ks.denoise%_s%up.scale_by%/img` 并真跑验证前端解析目录；Run 栏调「批次数量」2、点开队列模式菜单选「运行 (更改时)」、切回「运行」；运行中截图（网格、循环两趟，画幅带顶栏 Run 栏与进度面板、不画节点绿框，沿用 43 修订后新口径）；记录本与 `Ctrl+S`。
- **不走真实路径的（C，摆位与拼图）**：四张整幅（`l8a-canvas-grid`、`l8a-canvas-loop-cleared`、`l8a-canvas-loop`、`l8a-canvas-vars`）；参数近景；输出目录结构图 `l8-filenames`（若按本课实际目录名重出，沿用 `screenshots.mjs` 行 1647 的 HTML 合成模板但用真实产物目录）；`l8-loop` 若作者定由本票替换，用学习者循环真出的图拼并核各半对单图。
- **真出图（D，Run 栏「运行」，出图前 `POST /free`；长任务带 `timeout 900`）**：
  1. `L8_grid`（3 模型 × 4 种子，约 224 s）：产物 `Anima/L8_grid_00001_.png`（2048 × 4108）对 `draft45/probe45/g1/full/grid_raw_00001_.png` 解 RGBA **0 差**（并核缩至 1600 × 3212 与页尾 `l8-grid` 同内容）；
  2. `L8_loop`（3 轮渐进放大循环，约 301 s）：产物 `Anima/L8_loop_r_00001_`～`_00003_`（1280 / 1600 / 2000）与拼图 `Anima/L8_loop_00001_`（1544 × 512）对 `draft45/probe45/g2v/loop_labeled/`（若作者定不贴字则对 `g2/loop_latent/` 及 `figures-out/l8-loop/round1~3`）解 RGBA **各 0 差**；
  3. 文件名变量两组（1 轮模式，每趟约 40–60 秒，以实测为准）：核真实产物路径落进 `output/Anima/L8_hires_<当天日期>_d0.35_s1.25/img_00001_.png` 与 `…_d0.4_s1.5/img_00001_.png`，路径里不含未替换的 `%`；
  4. 队列演示（Turbo 1024²，约 6 s / 张）：核「批次数量 2 + 随机值」出 2 张不同图、「运行 (更改时)」改参自动入队 1 张。
  对照产物开拍前核 `probe45-sha256.txt`。耗时记进 Comments。
- **方案 §7.1 与 README（E）**：待补图数跟上（全站 5 + 45 登记数 → 5，05-03 清零）；README 迁移状态加 05-03 一行、界面截图数跟上；`screenshots.mjs` 头注释补 05-03 一段。
- **课文与节点卡复核 ★（F）**：拍完对照 45 的 caption 核一遍 1.61.16 界面文字，有出入以界面为准改课文并记入 Comments（★请作者看）；复核全部涉及节点卡（`ImageStitch`、`StartLoop`、`EndLoop`、`StringFormat`、`StringConcatenate`、`PrimitiveNode`、`TextOverlay`、`ImageGrid`、`LatentUpscaleBy`、`PrimitiveInt`、`PrimitiveFloat`、`VAEDecodeTiled`）并更新 `verified`。

固定值与对照：起点 `L4-built-r7.json` sha256 `8e9ec5f4…`（及 `T2T-built-r3b.json` `d35d4b59…`）；对照产物 `figures-out/coldrun/l8xx/draft45/probe45/`、`figures-out/l8b-grid/l8b-grid_00002_.png`、`figures-out/l8-loop/round1~3`。服务端收尾：`comfy.settings.json` 整份写回并核 sha；`workflows/` 起点删前核 sha、`L8_grid.json` / `L8_loop.json` 已删；作者蓝图 `68c229a0…` 未动；`output/Anima/L8_*`（含日期子目录）按文件名删净；`Anima/T2T_*` 等队列演示产物删前对照开拍前 output 清单，只删本次新增（作者旧产物一律不动）；`input\` 未动；队列空；无头 Chrome 与临时目录已清。收尾前把两份终态 JSON 存到 `figures-out/coldrun/l8xx/baseline/`（不入库，记 sha256）给 47 当对照：`L8_grid-46.json`、`L8_loop-46.json`（及真 `Ctrl+S` 存盘副本），与 45 走查终态归一比过 0 处不同。四项检查全过再提交。

**Blocked by:** 45

**Status:** done（2026-12-12 实现完毕：fix(figures) 5919e33 + docs(handholding) ac42627 + 同日两轴评审后的修订 fix(figures) 08f6594 + docs(handholding) 本条；130 张 `l8a-*` 步骤图全拍 + `l8-loop` 用学习者循环实出的 1544 × 512 三格拼图重出替换写回 `src`，待补图 136 → 5、05-03 清零；七次真出图判据全过；课文按 1.61.16 界面实拍改三处★请作者看；节点卡复核 12 张更新 6 张；两份对照 `L8_grid-46*.json` / `L8_loop-46*.json` 已存并对 45 走查终态归一 0 处不同；四项检查全过；`restore46.sh` RESTORED OK；47 转 ready-for-agent）

- [x] 45 登记的待补图全拍，`npm run check:site` 的待补图清单里没有 05-03
- [x] 走真实路径的几张是动作之后的（新建 `L8_grid`、`PrimitiveNode` 搜放与连 3 支、`ImageStitch` / `ImageGrid`、另存 `L8_loop` 与三次 `Ctrl+B`、`StartLoop` / `EndLoop` / `StringFormat`、改标题与 `%变量%` 真跑、Run 栏「批次数量」与「运行 (更改时)」、记录本、`Ctrl+S`）
- [x] 真出图结果、对照来历、产物文件名与耗时记在 Comments（网格 0 差、循环 3 轮 + 拼图 0 差、文件名变量两组真实子目录无残留 `%`、队列演示验证）
- [x] `l8-grid`、`l8-loop`、`l8-filenames` 按作者定的第二、三件处置，记在 Comments
- [x] 服务端收尾与基线一致（起点文件删前 sha256 没变、`L8_grid.json` / `L8_loop.json` 已删、作者蓝图 `68c229a0…` 没动、本课产物与带日期子目录删净、`Anima/T2T_*` 等队列演示产物对照开拍前清单只删本次新增、作者旧产物未动）
- [x] 四项检查全过；课文按界面事实改的地方记在 Comments（★请作者看）
- [x] 节点卡、方案 §7.1、README、`screenshots.mjs` 头注释跟着改；两份终态对照存盘并记 sha256 给 47

## Comments

**2026-12-12 起草（代理写）。** 等 45 三个问题由作者拍板并完成文字稿通读结票后，按 45 定稿与「留给 46 / 47 的」核对本票（节点清单、步数、前缀、参照图处置、`L4-built-r7.json` 是否需要 `toLiveOrder`）。

**2026-12-12 · 作者定了 45 的三件（都按草稿，记在这里）。** 对本票的影响：两份工作流——`L8_grid` 新建空白（不挂 3 个 shift 3.0）、`L8_loop` 从 `L4-built-r7.json` 另存并绕过三个多余保存图像，队列演示开 `T2T` Turbo 6 秒一趟；循环用 `StartLoop(For, 1..4)` + 循环体内 `VAE解码（分块）` + `格式化文本("Round {a}")` + `绘制文字覆盖`（`accumulate=true`），真出图对 `draft45/probe45/g2v/loop_labeled/` 0 差；`l8-grid` 只比不换，**`l8-loop` 由本票用学习者出的图重出替换并改 caption 为 `1280²、1600²、2000²`**，`l8-filenames` 挪进正文（按本课真实目录名重出或保留说明）；`StringConcatenate` 不进步骤、只核节点卡译名。45 文字稿定稿后，再按 45 Comments「留给 46 / 47 的」固化条目与判据。

**2026-12-12 · 45 结票，46 可以开工（父会话写）。跟着 45 变了的事实（票面里的对应说法过期，以这里和 45 Comments「留给 46 / 47 的」「2026-12-12 · 开工前核的事实」「文字稿」「两轴评审处置」为准）：**

- **数字**：课文定稿 127 步（对比网格 58 / 渐进放大循环 38 / 文件名变量 15 / 队列模式与批次数量 13 / 记下来 3），131 个待补图 id / 131 个占位实例（每个 id 正文引用一次）= 130 个 `l8a-*` 步骤图 + `l8-loop`（已留 id 去 `src` 进待补图，由本票用学习者循环出的 `Anima/L8_loop_00001_.png` 替换并写回 `src`）；其中整幅四张 `l8a-canvas-grid` / `l8a-canvas-loop-cleared` / `l8a-canvas-loop` / `l8a-canvas-vars`、运行中四张 `l8a-running-grid` / `l8a-running-loop` / `l8a-running-vars1` / `l8a-batch-run`（沿用 43 修订后口径：画幅带顶栏 Run 栏与进度面板、不画节点绿框）、记录本三张 `l8a-lab-log` / `l8a-lab-log-loop` / `l8a-baseline`。全站待补图按占位实例计 **136**，拍完 → 5（05-03 清零）。有 src 的两张：`l8-grid`（第 57 步）只比不换、`l8-filenames`（第 106 步）已挪进正文（caption 已写明是 11-28 示意，可保留原图或按 `L8_hires_` 重出）。
- **两份走查终态**（对照，不入库）：
  - `figures-out/coldrun/l8xx/walk45/baseline/L8_grid-walk45.json`（31,528 字节，sha256 `c719b76c28d464fa443c367ae25a8696c3e5d5f60488d28229eb0a39b318ad92`；`Ctrl+S` 副本 `L8_grid-walk45-w1.json` sha256 `484b1834ed612396…`）：25 节点 / 40 线，`last_node_id 25 / last_link_id 40`，提交时 `PrimitiveNode` 被前端内联为 24 节点 API prompt。
  - `figures-out/coldrun/l8xx/walk45/baseline/L8_loop-walk45.json`（61,551 字节，sha256 `19b4025d066b4e7b33b17ebda1f94c0aaa4ae8badac2f0ad4a8a3b78e574d34f`；`Ctrl+S` 副本 `L8_loop-walk45-w1.json` sha256 `8fc77a4efebc6287…`）：顶层 25 节点 / 35 线，`last_node_id 73 / last_link_id 83`，子图 `Anima T2T` 17 内层节点 / 36 内层线（不动子图）。起点 `L4-built-r7.json` 为 19 节点 / 27 线、`last_node_id 66 / last_link_id 71`，新节点 id 从 67 起；终态 #48（`Anima/T2T`）/ #52（`Anima/L4_A`）/ #60（`Anima/L4_C`）`mode: 4`、#55 已删、#54 标题 `ks`（denoise 0.35）、#53 标题 `up`（scale_by 1.25）、`StartLoop` `For / 1 / 4 / 1`、`VAEDecodeTiled`、`StringFormat` `Round {a}`、`TextOverlay` 5.5、`EndLoop` `accumulate: true`、#56 前缀 `Anima/L8_loop_r`、新 `ImageGrid(3, 512, 512, 4)` → 新 `SaveImage` `Anima/L8_loop`。
- **跟着 45 定稿变了的做法与界面事实（对应票面过期处）**：
  - `PrimitiveNode` 搜 `PrimitiveNode` 第一条叫 `Primitive`（无 BETA 角标），拖圆点到第一个 `K采样器` 的「采样器名称」行上变身下拉选 `er_sde`（第 17 / 26–27 步）；**第 33–34、37 步用 `Ctrl+C` + `Ctrl+Shift+V` 带线贴出 Aesthetic 与 Turbo 两支**，连 `Primitive` 在内的九条外部输入线全部自动跟着接过去，不必手动把 `Primitive` 再连另两个 `K采样器`；Turbo 支第 39–40 步拔掉步数 / cfg 线后改 `8 / 1`。
  - 打开 `L4`（62%）收起「工作流」面板后路线 A 整排在顶栏之上（y = −68），**清场前多一步往下拖画布**（第 61 步）；删路线 B 底部 `VAE解码`（#55）后 `Anima/L4_B` 输入自动断开（LATENT ≠ IMAGE）。
  - `StartLoop` 切 `For` 后 `max_iteration 4 / step 1` 已是默认，**只需把 `start_iteration_index` 改成 `1`**（第 71 步）；`StringFormat` 宽 400 px，放下时左边**已有空口 `a`**，接上 `iteration_index` 后才长出 `b`（第 77–78 步）；`Anima T2T` 输出口界面标签为小写 `latent`、`VAE`。
  - 文件名变量段（第 97–111 步）：临时把 `max_iteration` 改 `2`，双击标题栏改名 `ks` / `up`、改前缀跑 0.35/1.25 与 0.4/1.5 两组，旁路 `Anima/L8_loop` 会顺手各存一张 1 格拼图（无妨，收场一并清理）；演练完复原 `max_iteration: 4` / `ks.denoise: 0.35` / `up.scale_by: 1.25` / 前缀 `Anima/L8_loop_r` 并 `Ctrl+S` 存盘。
  - 队列演示段（第 112–124 步）：打开 `T2T`（82%）开 `value`（Turbo），批次数量框右侧上下箭头按 1、2、4、8 跳、直接输 `2` 回车；**切「运行 (更改时)」前必须先在第 119 步把 `seed` 改回「固定值」防无限循环**；第 120 步下拉选「运行 (更改时)」后菜单打勾不自动收起、**第 121 步先点一次蓝色「运行 (更改时)」按钮跑完一趟才进入监听态**，第 122 步改 `seed 11` 回车自动入队，第 123 步切回「运行」改 `seed 23` 验证不抢跑，第 124 步关闭 `T2T` 不保存。
  - 记录本（第 125–127 步）：对比网格与循环多列不同，合一次报 E036，**分两次「生成扫描」** + 第 8 条今日基线 → 检查结果「37 行实验、8 条基线，记录合格。」。
- **七次真出图判据与实测耗时**（对照在 `figures-out/coldrun/l8xx/draft45/probe45/`，开拍前核 `probe45-sha256.txt`）：① `L8_grid`（225.4 s）：`Anima/L8_grid_00001_.png`（2048 × 4108）对 `g1/full/grid_raw_00001_.png` 0 差（`l8-grid` 只比不换）；② `L8_loop` 3 轮（303.9 s）：`Anima/L8_loop_r_00001_`～`_00003_`（1280 / 1600 / 2000）与 `Anima/L8_loop_00001_`（1544 × 512）对 `g2v/loop_labeled/` 各 0 差，用 `Anima/L8_loop_00001_.png` 替换 `l8-loop`（更新 `prepare-site.mjs` MAP 后写回 `src`）；③ 文件名变量两组（45.3 s / 72.8 s）：落盘 `output/Anima/L8_hires_<当天日期>_d0.35_s1.25/img_00001_.png`（1280²）与 `…_d0.4_s1.5/img_00001_.png`（1536²），目录与文件名无 `%` 残留；④ 队列演示（批次 2 共 9.1 s + 监听启动 ~5 s + 更改时 seed 11 共 7.7 s）：批次 2 出 2 张不同图（像素差 > 70%）、更改时改 seed 11 自动入队 1 张且队列归 0、切回运行改 seed 23 零触发。
- **驱动坑与开工顺序**：先按 comfyui 技能核连通与基线（服务端 ComfyUI **0.48.2** / 前端 **1.61.16**）；baseline / prepare / restore 脚本可抄 `figures-out/coldrun/l8xx/walk45/scripts/`；放 `L4-built-r7.json`（`8e9ec5f4…`）与 `T2T-built-r3b.json`（`d35d4b59…`）进服务端 `workflows/`，拍完删前核 sha256；核 `L4-built-r7.json` 进 `loadGraphData` 是否需 `toLiveOrder`；`StringFormat` 和 `TextOverlay` 宽 400 px，摆位留足间距（≥ 460）并加界面 DOM 不重叠断言；`PrimitiveNode` 下拉弹层在 `[data-reka-popper-content-wrapper]`、顶部有搜索框输 `er_sde`；`Ctrl+Shift+V` 第二次粘贴落在鼠标位置、先挪鼠标；Run 栏批次框 `input[aria-label="批次数量"]`、下拉触发器 `[data-testid=queue-mode-menu-trigger]`；记录本 dev server 带 base `/anima-course/`；拍完 `check:site` 待补图清单无 05-03（全站 136 → 5）；收尾存 `L8_grid-46.json` / `L8_loop-46.json`（及 `Ctrl+S` 副本）到 `figures-out/coldrun/l8xx/baseline/` 对 `walk45` 归一 0 处不同；收场删净 `L8_*` / `L8_hires_*` 子目录、`Anima/T2T_*` 对照开拍前清单只删本次新增、settings 写回 `1cb2b3ba…`、蓝图 `68c229a0…` 未动。

**2026-12-12 · 实现完毕（代理写；提交 fix(figures) 5919e33 + docs(handholding) 本条，开工固定点 ecffe56）。** 130 张 `l8a-*` 步骤图全部落盘 `figures-out/screens/`（4 整幅 + 4 运行中 + 3 记录本 + 119 近景与输出目录页；126 条目 + 4 张 extra），另 `saveResult('l8-loop-46', ...)` 存学习者循环真出的 `Anima/L8_loop_00001_.png`（1544 × 512，嵌 prompt / workflow）到 `figures-out/l8-loop-46/` 替换旧 `l8-loop`；`prepare-site.mjs` 转 131 张 WebP 并写回 `05-03-l8-compare-loop.md` 131 个 `src`，`check:site` 待补图 **136 → 5**（01-03 1、02-02 2、05-04 2）、05-03 清零、死链 0、文风 506 全过；manifest 前端 **1.61.16**、服务端 ComfyUI **0.48.2**。四项检查全过：build（472 页）、check:site（待补图 5 / 其余 0）、astro check（0 错 0 警，新增代码 0 hint）、npm test（71 pass）。

**怎么拍的**：
- 新写 `scripts/figures/l8a-stage.mjs` 三段状态机：`l8aGridStage(1–58)`（从空画布起，25 节点 / 40 线，节点体全部在 1.61.16 真放下后 serialize 取得，见 `shoot46/bodies-a0.json`）、`l8aLoopStage(59–111)`（内嵌 `L4-built-r7.json` 去视图副本，**核出 1.59.15 存的 L4 进 1.61.16 `loadGraphData` 须同时重排顶层 #54 / #58 KSampler、#64 CreateList 占位口与内层子图 20/21/31/36/41/42**，由 `toLiveOrderL4` 处理；终态 25 节点 / 35 线）、`l8aT2tStage(112–124)`（内嵌 `T2T-built-r3b.json` + `toLiveOrderT2t`）。自检 `node scripts/figures/l8a-stage.mjs` 两份终态对 `walk45` 归一 0 处不同。
- 摆位按 A-0 界面实测 DOM 矩形（`shoot46/measure-a0.json`，含 30 px 标题带）算并新增 **`assertNoOverlapL8a`** 接进每步，实测抓住第 80–82 步 `TextOverlay`（400 宽）与未挪动的 `Anima/L4_B`（#56）重叠后已把 `L_POS.ov` 改到 `[2760, 1160]`、`L_POS.endLoop` `[3300, 1320]`、`L_POS.saveRMoved` `[3760, 1320]`、`L_POS.grid` `[3760, 1780]`、`L_POS.saveGrid` `[4180, 1780]`，全 124 步任意新旧节点 DOM 矩形 0 重叠（仅豁免 L4 起点本来就叠着的遗留 #61–#63 `PrimitiveFloat`）。
- 扩 `scripts/figures/screenshots.mjs`（头注释补 05-03 一段；126 条目 + 4 张 extra = 130 张 `l8a-*`；`installL8a` / `removeL8a` 放原件、删前核 sha256；`l8aRunShot` 沿用 43 修订后的新口径：整宽带顶栏 Run 栏与进度面板、不画节点绿框，支持循环展开节点 ID `67.0.0.0_54` 匹配；`captureLab` 高度上限 2800 → 3400 让 37 行 + 8 条基线完整入镜）。全部关键动作均走 CDP 真实路径（`+`、`Ctrl+S` 存 `L8_grid`、搜放、下拉点选、`PrimitiveNode` 搜放与拖到 `采样器名称` 变身 + 顶部搜索框选 `er_sde`、`Ctrl` 多选 + `Ctrl+C` / `Ctrl+Shift+V` 带线贴出两支、顶掉、拔线 + `Esc`、`ImageStitch`、`ImageGrid`「显示高级输入」、侧栏开 `L4` / 收面板 / 往下拖画布 / 右键「另存为」`L8_loop` / 三次 `Ctrl+B`、`Delete`、`StartLoop` 切 `For`、`StringFormat` `a` → `b`、`TextOverlay` 文字拖成输入口、挪 `SaveImage` + 放 `EndLoop` + 拨 `accumulate`、双击标题改名 `ks` / `up`、变量前缀真跑、打开 `T2T` / 拨 `value` / 种子控制弹层 / `批次数量` 2 ↔ 1 / 队列模式下拉「运行 (更改时)」监听启动与自动入队再切回「运行」/ 关 `T2T` 点「仍然关闭」、实验记录本两次「生成扫描」+ 第 8 条基线、两次 `Ctrl+S` 存对照）。

**七次真出图结果（Run 栏「运行」，开拍前核 `draft45/probe45-sha256.txt` 23/23 OK；产物均由脚本收场删净）**：

| 趟 | 耗时 | 产物（`output/` 下） | 判据与核对结果 |
|---|---|---|---|
| 1 `L8_grid`（3 模型 × 4 种子） | 226.1 s | `Anima/L8_grid_00001_.png`（2048 × 4108） | 对 `probe45/g1/full/grid_raw_00001_.png` 解 RGBA **0 / 25,239,552（0.0000%）**；history 核三支均为 `er_sde / simple / denoise 1`，Turbo 支 8 步 cfg 1 |
| 2 `L8_loop`（3 轮渐进放大） | 303.7 s | `Anima/L8_loop_r_00001_`～`_00003_`（1280² / 1600² / 2000²）、`Anima/L8_loop_00001_`（1544 × 512） | 四张对 `probe45/g2v/loop_labeled/` 解 RGBA **全 0 差**（0 / 4,915,200、0 / 7,680,000、0 / 12,000,000、0 / 2,371,584）；用 `L8_loop_00001_.png` 替换 `l8-loop` |
| 3 文件名变量第 1 组（0.35 / 1.25） | 72.2 s | `Anima/L8_hires_2026-12-12_d0.35_s1.25/img_00001_.png`（1280²）+ 旁路 `L8_loop_00001_` | 目录与文件名无 `%` 残留，尺寸 1280 × 1280（2.24 MB） |
| 4 文件名变量第 2 组（0.4 / 1.5） | 72.6 s | `Anima/L8_hires_2026-12-12_d0.4_s1.5/img_00001_.png`（1536²）+ 旁路 `L8_loop_00002_` | 目录与文件名无 `%` 残留，尺寸 1536 × 1536（3.16 MB）；`l8a-vars-outdir` 按真实两目录生成 |
| 5 队列演示：批次数量 2 + 随机值 | 9.2 s | `Anima/T2T_00001_.png`、`Anima/T2T_00002_.png` | Run 栏实测「2 个活动任务」；两趟 seeds `[42, 868956645130230]`，两张图 RGBA 像素差 **74.4%**；并排存入 `l8a-batch-result` |
| 6 队列演示：「运行 (更改时)」监听启动 | 6.2 s | `Anima/T2T_00001_.png` | 蓝按钮「运行 (更改时)」点一次跑完，队列回到 0（「0 个活动任务」） |
| 7 队列演示：改 `seed 11` 自动入队 + 切回「运行」改 `23` | 3.4 s（0.0 s 入队） | `Anima/T2T_00003_.png`（先 arm `_00002_`） | 未点运行即 0.0 s 自动入队、3.4 s 出 seed 11 新图且队列回 0；切回「运行」后改 `seed 23` 等 5 s 队列 0、新 history 0、× 保持灰色（opacity 0.5） |

**参照图处置**：`l8-grid` 只比不换（`L8_grid_00001_` 与探针 0 差，探针缩至 1600 宽与 `l8b-grid` 0 差）；**`l8-loop` 已替换为学习者循环实出的 `L8_loop_00001_.png`**（存 `figures-out/l8-loop-46/l8-loop-46_00001_.png` 保留 11-28 旧档，`prepare-site.mjs` MAP 换指 `l8-loop-46`，`src` 已写回课文，印字正确显示 `Round 1 / Round 2 / Round 3` = `1280² / 1600² / 2000²`）；`l8-filenames` 保留原图（第 106 步 caption 已写明是 11-28 示意，紧挨着本课真实 `L8_hires_` 两目录的 `l8a-vars-outdir`）。

**课文按 1.61.16 界面实拍微调三处（★请作者看）**：
1. **第 26 / 27 步、两条 caption（`l8a-primitive-combo` / `l8a-primitive-ersde`）与总结节点表**：`Primitive` 拖到 `K采样器` 的「采样器名称」上变身后，1.61.16 界面上实际显示的下拉行标签是 **`value`**（不是 `sampler_name`；`sampler_name` 只在序列化后的 JSON 里），下方过滤框占位文字是「生成后控制」→ 已按实拍改为 `value` 下拉与「生成后控制」过滤框。
2. **第 95 步**：`Anima/L8_loop_r` 里三张方形缩略图在 1.61.16 界面上是**排成两行**（上 2 下 1，见 `l8a-loop-result.png`，与 05-02 `l7g-shift-result` 同款）→「排成一排」改为「排成两行」。
3. **第 124 步与 `l8a-t2t-closed` caption**：关闭未保存 `T2T` 标签页弹出的「保存更改?」对话框里，不保存按钮文字是 **「仍然关闭」**（与 01-02 第 6 步同款）→「选不保存」改为「点「仍然关闭」」。

**节点卡、方案 §7.1、README、`screenshots.mjs` 头注释**：
- 复核全部 12 张节点卡，更新 6 张：`PrimitiveNode.md`（`sampler_name` 下拉 → `value` 下拉）、`ImageGrid.md`（补硬缩不保宽高比说明、`verified: 2026-12-12`）、`LatentUpscaleBy.md`（`upscale_method` 默认 `—` → `nearest-exact`、`verified: 2026-12-12`）、`PrimitiveInt.md`（补界面名「数值」与默认固定值、`verified: 2026-12-12`）、`PrimitiveFloat.md` 与 `VAEDecodeTiled.md`（`verified: 2026-12-12`）；其余 6 张（`ImageStitch` / `StartLoop` / `EndLoop` / `StringFormat` / `StringConcatenate` / `TextOverlay`）45 已更新且核对无出入。
- 方案 §7.1：界面截图 `1117 → 1247`、仍占位 `136 → 5`（05-03 清零）；README 迁移状态新增 05-03 一行；`screenshots.mjs` 头注释补 05-03 一段。

**给 47 的对照与驱动坑（同步写进 47 Comments 与 comfyui 技能 §6 第 73 条）**：
- 对照存在 `figures-out/coldrun/l8xx/baseline/`（不入库）：
  - `L8_grid-46.json` 与 `L8_grid-46-real.json`（均为 20,009 字节，sha256 `5fedb3c7fe8b428215baab105cfea33d57d8f03608dc0629fcf6170de49fccce`，25 节点 / 40 线，last 25/42）
  - `L8_loop-46.json` 与 `L8_loop-46-real.json`（均为 37,546 字节，sha256 `8a931b79f5a093dc5a583044558b0d22a2170c8eec3beabf1d4c21118156a195`，25 节点 / 35 线，last 73/83）
  - `shoot46/scripts/compare46.mjs` 实测四份文件分别对 `walk45/baseline/L8_grid-walk45.json` 与 `L8_loop-walk45.json` 归一后均 **0 处不同**。
- 新摸清的 1.61.16 / 0.48.2 驱动坑：① `Primitive` 变身后下拉控件 `[data-widget-name]` 是 `value`（不是 `sampler_name`）；② `StartLoop` / `EndLoop` 展开节点在 WebSocket `progress` 里的 `detail.node` 是 `<startLoopId>.0.0.<round>_<nodeId>`（如 `67.0.0.0_54`），匹配须兼容 `_<id>` 后缀；③ Run 栏队列模式菜单项是 `<div role="menuitemradio">`（不是 `menuitem`），且 JS 正则 `/^运行\b/` 不匹配中文（须 `/^运行$/`）；④ `SaveImage` 3 张小图排两行；⑤ 平移空白画布在 1.61.16 不标脏（需动节点或改控件）；⑥ 关未保存标签页对话框按钮是「仍然关闭」；⑦ `L4-built-r7.json` 经 `loadGraphData` 须同时重排顶层 #54/#58/#64 与内层子图（侧栏打开由前端自动重映射）。
- 服务端收尾：`bash figures-out/coldrun/l8xx/shoot46/scripts/restore46.sh` → **RESTORED OK**（workflows `["测试1.json"]`、settings `1cb2b3ba…` 整份写回并核 sha、作者蓝图 `68c229a0…` 未动、input 32 项 / output/Anima 30 行 / output 顶层与基线一致、队列空、dev 4322 / Chrome / 临时目录清）。

**2026-12-12 · 两轴评审处置（固定点 ecffe56，评 5919e33 + ac42627；规范轴 b6c45f80 OK with notes（P2×2）、票面轴 945e6811 OK（仅 2 条不需处理备注）；零 P0 / 零 P1）。** 修订 fix(figures) 08f6594 + docs(handholding) 本条。两轴均核验通过、未碰：130 张 `l8a-*.webp` 与课文引用双向 0 差、`l8-loop.webp` 1544 × 512 实拍核对无误、七次真出图日志与 Comments 一致、两份终态对照 sha256 与 `compare46.mjs` 0 差、`restore46.log` RESTORED OK、五处数字与 12 张节点卡 / 三处★改法对齐、四项检查与 `check:tracker` 全过。**采纳两条 P2**：① `screenshots.mjs:9746` 分解注释改自洽（59 + 40 + 15 + 13 + 3 = 130，其中整幅 4 / 运行中 4；126 条目 + 4 张 extra）；② `l8a-stage.mjs` 抽出 `reorderSubgraph(wf)` 消除 `toLiveOrderL4` / `toLiveOrderT2t` 内层重排循环重复。**记一笔**：`G` / `L` / `G_POS` 短名导入时已别名 `GRID` / `LOOP`，不改；`b8.log` / `b8c9b.log` 保留中途排查记录与 `L8_grid` `last_link_id` 42 均如实记载，无需改动。修订后 `l8a-stage.mjs` 自检 0 差、四项检查与 `check:tracker` 全过。
