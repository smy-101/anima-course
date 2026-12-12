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

**Status:** pending（等 45 作者通读通过结票再开工；45 文字稿 dc768a7 已提交——127 步、131 个待补图 id = 130 个 `l8a-*` + `l8-loop` 待重出替换，两份走查终态与判据见 45 Comments「留给 46 / 47 的」）

- [ ] 45 登记的待补图全拍，`npm run check:site` 的待补图清单里没有 05-03
- [ ] 走真实路径的几张是动作之后的（新建 `L8_grid`、`PrimitiveNode` 搜放与连 3 支、`ImageStitch` / `ImageGrid`、另存 `L8_loop` 与三次 `Ctrl+B`、`StartLoop` / `EndLoop` / `StringFormat`、改标题与 `%变量%` 真跑、Run 栏「批次数量」与「运行 (更改时)」、记录本、`Ctrl+S`）
- [ ] 真出图结果、对照来历、产物文件名与耗时记在 Comments（网格 0 差、循环 3 轮 + 拼图 0 差、文件名变量两组真实子目录无残留 `%`、队列演示验证）
- [ ] `l8-grid`、`l8-loop`、`l8-filenames` 按作者定的第二、三件处置，记在 Comments
- [ ] 服务端收尾与基线一致（起点文件删前 sha256 没变、`L8_grid.json` / `L8_loop.json` 已删、作者蓝图 `68c229a0…` 没动、本课产物与带日期子目录删净、`Anima/T2T_*` 等队列演示产物对照开拍前清单只删本次新增、作者旧产物未动）
- [ ] 四项检查全过；课文按界面事实改的地方记在 Comments（★请作者看）
- [ ] 节点卡、方案 §7.1、README、`screenshots.mjs` 头注释跟着改；两份终态对照存盘并记 sha256 给 47

## Comments

**2026-12-12 起草（代理写）。** 等 45 三个问题由作者拍板并完成文字稿通读结票后，按 45 定稿与「留给 46 / 47 的」核对本票（节点清单、步数、前缀、参照图处置、`L4-built-r7.json` 是否需要 `toLiveOrder`）。

**2026-12-12 · 作者定了 45 的三件（都按草稿，记在这里）。** 对本票的影响：两份工作流——`L8_grid` 新建空白（不挂 3 个 shift 3.0）、`L8_loop` 从 `L4-built-r7.json` 另存并绕过三个多余保存图像，队列演示开 `T2T` Turbo 6 秒一趟；循环用 `StartLoop(For, 1..4)` + 循环体内 `VAE解码（分块）` + `格式化文本("Round {a}")` + `绘制文字覆盖`（`accumulate=true`），真出图对 `draft45/probe45/g2v/loop_labeled/` 0 差；`l8-grid` 只比不换，**`l8-loop` 由本票用学习者出的图重出替换并改 caption 为 `1280²、1600²、2000²`**，`l8-filenames` 挪进正文（按本课真实目录名重出或保留说明）；`StringConcatenate` 不进步骤、只核节点卡译名。45 文字稿定稿后，再按 45 Comments「留给 46 / 47 的」固化条目与判据。
