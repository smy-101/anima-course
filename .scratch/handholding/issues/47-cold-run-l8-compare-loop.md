# 47: 冷跑——05-03 并修订到零（机器冷跑结票，作者冷跑并入统一冷跑）

**What to build:** 机器从打开 Comfy Desktop 起、只看着站点把 `05-03` 的步骤做一遍（`L8_grid` 从空白画布起、`L8_loop` 从 03-04 课尾存下的 `L4` 起，不重做前几课），凡是停下来找东西、翻别页、猜按钮、做的和「你会看到」不一样的地方都记下来；代理按记录修订文字、图，再冷跑，直到一次完整冷跑零记录，并且照做出来的产物与课文里的参照是同一个结果。这一课网格与循环两段全链定死，**产物判据、参数解析、两份终态结构比对都能存成脚本**（import 一律裸说明符，不写死 `node_modules` 路径——44 评审教训）。按 2026-12-01 定的口径（05 Comments「2026-12-01 · 11 结票」），本票以机器冷跑结票，Status 标「待统一冷跑」；只有作者 Desktop 上才看得到的事写进「留给统一冷跑的」，由终票带过去。

先读：`GLOSSARY.md`（冷跑）、`.scratch/handholding/spec.md`、票 44 全文含 Comments（机器冷跑方法、r3 零记录验收口径、`coverage44` 每步都有 ok 行、`evj` 引号 / DOM 可见输入框数 / 同类节点按出现序取号 / `localized_name` 查找 / 裸说明符 import 等 1.61.16 坑）、票 45 全文含 Comments（定稿段序、固定值与「留给 46 / 47 的」——**45 的三个问题定了且文字稿定稿后以它为准**）、票 46 Comments「实现完毕」（`l8a-stage.mjs` / 驱动坑 / 对照 `L8_grid-46.json` 与 `L8_loop-46.json`）、`figures-out/coldrun/l8xx/draft45/server-facts.md` 与 `draft45/probe45/`（23 张探针产物与 `probe45-sha256.txt`）、`figures-out/coldrun/l7gxx/` 的 `driver44.mjs` / `cr44.mjs` / `steps44.sh` / `judges44.mjs` / `resolve44.mjs` / `compare44.mjs` / `coverage44.mjs` / `restore44.sh`（照抄改 47 版）、comfyui 技能 §6 第 66 / 70 / 71 条、05 Comments「2026-12-01 · 11 结票」。

要做：

- **前提（A）**：机器冷跑状态照 41 / 44——全新配置目录，服务端设置写成学习者态（照 44 的 `settings-learner.json`）；**`workflows/` 里放起点 `L4.json` = 26 存下的 `figures-out/coldrun/l4xx/baseline/L4-built-r7.json`**（sha256 `8e9ec5f4…`，开跑前核；19 节点 / 27 线；若队列段用 `T2T`，另放 23 的 `T2T-built-r3b.json` sha256 `d35d4b59…`）。这一课从空 Latent 起步、不往 `input\` 放东西、不发布蓝图：作者的 `subgraphs/Anima T2T.json`（`68c229a0…`）不动，开跑前 / 收尾核 sha256；`L4.json`（及 `T2T.json`）收场删前核 sha256 没变；`comfy.settings.json` 开跑前 / 收场核。
- **驱动（B）**：`driver47.mjs` 照 `driver44.mjs` 抄（换新端口对与临时目录 `anima-course-coldrun47` / `-47lab`；实验记录本另起独立浏览器驱动防顶栏标签条消失）。这一课新增动作：`PrimitiveNode` 搜索放、拖线到 `K采样器.sampler_name` 变身 COMBO 并再连另两支（先核 45 / 46 摸清的做法）；`StartLoop` 切 DynamicCombo 到 `For` 并填 `1 / 4 / 1`；`StringFormat` 自动增长端口 `a` 与多行 `f_string` 输入；双击节点标题栏改名 `ks` / `up`（核 `n.title` 变更）；`SaveImage` 填 `%date:yyyy-MM-dd%_d%ks.denoise%_s%up.scale_by%/img` 并真跑核实 `history` 里的 `subfolder` 已替换且不含 `%`；Run 栏左侧「批次数量」改 `2`（核连续入队 2 趟）与切下拉「运行 (更改时)」（核改参数后**未点运行**即自动入队并完成），然后切回「运行」（核再改参数不再自动入队）。**坑照 44**：`evj` 引号、DOM 可见输入框数、同类节点按出现序/新建 ID 取号（`L8_grid` 有 3 个 `KSampler` / 3 个 `VAEDecode` / 3 个 `TextOverlay` / 2 个 `ImageStitch` / 2 个 `UNETLoader`；`L8_loop` 有 3 个 `KSampler` / 4+ 个 `SaveImage`！）、输出口按 `label ?? localized_name ?? name` 查、小地图避开、视口外先 `bring_into_view`、拖线落空先 Esc 关残留搜索框。`resolve47.mjs` 从 history 解参数：核 `L8_grid` 三支的 model / seed 42 / steps（30 / 30 / 8）/ cfg（4 / 4 / 1）/ `er_sde` / `simple` / `batch_size 4` / `832 × 1248` / 三段文字标签；核 `L8_loop` 展开后的 3 轮 `LatentUpscaleBy` 1.25 / `KSampler` denoise 0.35 / `StringFormat` 文本 `Round 1 / 2 / 3` / 无多余路线 A / C / T2T 产物；核文件名变量两组运行的 `subfolder` 匹配 `Anima/L8_hires_<当天日期>_d0.35_s1.25` 与 `…_d0.4_s1.5`；核队列演示批次 2 的两趟 seed 不同、更改时自动入队 1 趟。
- **第 1 轮交互式（C）**（照 41 / 44：像学习者一样只看课文，每步「你会看到」拆成多项断言并按步骤号记），后面几轮脚本重放到一次到底；**每条记录的步骤号与全课所有步都要有验收轮的 ok 断言**（`coverage47.mjs` 核全覆盖）。
- **修订（D）**：文字、图引用由代理改；要重拍的图按票 46 办法；每轮改完重跑四项收尾。
- **通过标准（E）**：一次完整冷跑零记录，且产物判据全过（脚本存盘 `judges47.mjs`，全裸说明符 import）：
  1. `L8_grid`：`Anima/L8_grid_00001_.png`（2048 × 4108）对 `draft45/probe45/g1/full/grid_raw_00001_.png` 解 RGBA **0 差**；
  2. `L8_loop`：`Anima/L8_loop_r_00001_`～`_00003_`（1280 / 1600 / 2000）与 `Anima/L8_loop_00001_`（1544 × 512）对 `draft45/probe45/g2v/loop_labeled/`（或按 45 定稿对 `g2/loop_latent/` 及 `figures-out/l8-loop/round1~3`）解 RGBA **各 0 差**；
  3. 文件名变量：两组运行的实际目录名与文件名符合预期且不含 `%`，两张图存在且像素不同（`d0.35_s1.25` 1280² vs `d0.4_s1.5` 1536²）；
  4. 队列演示：批次数量 2 产 2 张且互相不同；「运行 (更改时)」改参自动出 1 张；切回「运行」后改参不再自动出图。
  耗时只记不判（起草探针：网格 224 s、循环 301 s）。另核五件：起点文件没被改（`L4.json` / `T2T.json` sha256 不变）；存下的 `L8_grid.json` 与 `L8_loop.json` 分别对 46 的 `L8_grid-46.json` / `L8_loop-46.json` 归一后 **0 处不同**（含三个 `mode: 4`、节点标题 `ks` / `up`、前缀终态）；history 解参数全对（`resolve47`）；实验记录本行数、基线条数与「记录合格」照课文；队列模式已切回「运行」。
- **这一段最可能卡的地方（F，45 定稿为准）**：`PrimitiveNode` 连 3 个 `K采样器` 时的拖法与变身时机；Turbo 支误接共享 30 步 / cfg 4；`图像表格` 忘改 `2048 × 1024` 被压扁；`图像拼接` 方向或列数搞反；`StartLoop` 选 `For` 时 `max_iteration` 填 3 少跑一轮；`iteration_index` 直接接 `绘制文字覆盖` 连不上；循环体直连 `保存图像` 报 `loop_escape`；`accumulate` 忘开只出 1 张；双击标题改名没回车落空；文件名变量写成中文名或漏写最后一段文件名开头；「批次数量」点箭头变 ×2 跳数；「运行 (更改时)」忘切回导致后续误触发。
- **这台机器复现不了的事**：Run 栏「运行 (更改时)」在作者真屏上改参数的触发节奏与误触手感；长任务（网格 3.7 分钟、循环 5 分钟）在作者机器上的实际耗时与进度面板表现；双击节点标题栏改名、拖 `PrimitiveNode` 在真屏幕上的手感；文件管理器里看多级日期/参数目录。写进「留给统一冷跑的」。
- **结票口径（照 35 / 38 / 41 / 44）**：机器冷跑达到通过标准就结票，Status 写「done（…；待统一冷跑）」；结票前写「留给统一冷跑的」。
- **收场前**把本课存下的两份工作流存到 `figures-out/coldrun/l8xx/baseline/L8_grid-built-rN.json` 与 `L8_loop-built-rN.json`（不入库，记 sha256），和 46 的对照比过并记结果（供 05-04 起草参考；按 05-04 旧课文，05-04 起点预计是 `L6` 与 `T2T`，起草 05-04 时再定）。

**Blocked by:** 46

**Status:** ready-for-agent（46 已于 2026-12-12 实现完毕结票：fix(figures) 5919e33，130 张 `l8a-*` 全拍 + `l8-loop` 重出替换、全站待补图 136 → 5、05-03 清零；课文微调三处★；对照 `L8_grid-46.json` 5fedb3c7… / `L8_loop-46.json` 8a931b79… 与 1.61.16 新驱动坑见 Comments「2026-12-12 · 46 实现完毕，47 可以开工」；机器冷跑结票、标「待统一冷跑」）

- [ ] 冷跑记录在 Comments 里，按步骤号列出，一次冷跑一个日期小节
- [ ] 每条记录都已修订，或写明为什么不改；`coverage47` 核全课每步都有验收轮 ok 行
- [ ] 最后一次完整冷跑零记录；四类判据（网格 0 差、循环 3 轮 + 拼图 0 差、文件名变量两组子目录、队列模式与批次数量）全过且判据脚本存盘（裸说明符 import）
- [ ] 45 / 46 留下的事都有结论，记在 Comments（`resolve47` 清单、`compare47` 两份终态归一、「最可能卡的地方」逐条核对）
- [ ] 跑完后：`comfy.settings.json` 与开跑前一致、起点文件没变且已删、`L8_grid.json` / `L8_loop.json` 已删、作者蓝图 `68c229a0…` 未动、队列空且模式已回「运行」、本课产物（含带日期子目录）删净、`Anima/T2T_*` 等队列演示产物对照开跑前清单只删本次新增、作者旧产物未动、Chrome 与临时目录已清
- [ ] 四项收尾检查全过（build / check:site / astro check / npm test）
- [ ] 「留给统一冷跑的」小节写了；Status 标「待统一冷跑」
- [ ] 收场前存下的 `L8_grid-built-rN.json` 与 `L8_loop-built-rN.json` 在 `figures-out/coldrun/l8xx/baseline/`（不入库，记 sha256），和 46 对照比过 0 处不同

## Comments

**2026-12-12 起草（代理写）。** 等 45 定稿与 46 截图实现完毕后，按 45「留给 46 / 47 的」和 46「实现完毕」核对本票的起点、段序、判据与驱动坑。

**2026-12-12 · 作者定了 45 的三件（都按草稿，记在这里）。** 对本票的影响：起点按草稿——`L8_grid` 空白起、`L8_loop` 从 `L4-built-r7.json` 另存并绕过三个多余保存图像（`mode: 4`）、队列演示开 `T2T-built-r3b.json` 拨 Turbo 6 秒一趟不保存关掉；循环判据对 `draft45/probe45/g2v/loop_labeled/`（带 `Round 1 / 2 / 3` 的 1280 / 1600 / 2000 三张单图 + 1544 × 512 拼图）0 差；网格对 `g1/full/grid_raw_00001_.png` 0 差；文件名变量核两组真实子目录无残留 `%`；队列演示核批次数量 2 与「运行 (更改时)」自动入队并切回「运行」。45 定稿与 46 实现完毕后再核对本票的段序、固定值与「最可能卡的地方」。

**2026-12-12 · 45 结票（定稿 dc768a7 + 9b6494c，127 步）。** 本票不动，等 46。先记下票面里跟着 45 定稿过期的说法，开工前以 45 Comments「留给 46 / 47 的」和 46 Comments「2026-12-12 · 45 结票，46 可以开工」为准：`PrimitiveNode` 只手动连第一支 `K采样器.sampler_name`、后两支靠 `Ctrl+C` / `Ctrl+Shift+V` 自动带线贴出（第 34 / 37 步），Turbo 支拔掉步数 / cfg 线改 8 / 1；打开 `L4` 收起面板后多一步往下拖画布（第 61 步，另存 `L8_loop` 是第 62 步）；`StartLoop` 切 `For` 后 `max_iteration 4 / step 1` 已默认、只改 `start_iteration_index` 为 `1`（第 71 步）；`StringFormat` 放下时左边已有空口 `a`、接 `iteration_index` 后长出 `b`（第 77–78 步）；切「运行 (更改时)」前必须先在第 119 步把 `seed` 改回「固定值」防无限循环，下拉选完后第 121 步先点一次蓝色按钮跑完一趟才进入监听态、第 122 步改 `seed 11` 回车自动入队、第 123 步切回「运行」改 `seed 23` 验证不抢跑、第 124 步关闭 `T2T` 不保存；实验记录本分两次「生成扫描」+ 第 8 条今日基线 → 检查结果「37 行实验、8 条基线，记录合格。」。46 实现完毕后照 43 → 44 的先例写「跟着 46 变了的事实」（`l8a-stage.mjs` / 驱动坑 / 对照 `L8_grid-46.json` 与 `L8_loop-46.json`），那时再把段序、固定值与「最可能卡的地方」（照课文常见问题表 27 条）整份核一遍。

**2026-12-12 · 46 实现完毕，47 可以开工（代理写）。跟着 46 变了的事实：**

- **课文版本**：dc768a7 + 9b6494c + 5919e33（127 步，131 个 `src` 全补齐，待补图 05-03 清零）。46 按 1.61.16 实拍微调三处（★请作者看）：第 26 / 27 步 `Primitive` 下拉行名改为 `value`（过滤框「生成后控制」）、第 95 步 `Anima/L8_loop_r` 三张小图改为「排成两行」、第 124 步关闭弹窗按钮改为「点「仍然关闭」」。
- **对照文件**（`figures-out/coldrun/l8xx/baseline/`，不入库；`shoot46/scripts/compare46.mjs` 已核四份对 `walk45` 归一均 0 处不同）：
  - `L8_grid-46.json` / `L8_grid-46-real.json`（sha256 `5fedb3c7fe8b428215baab105cfea33d57d8f03608dc0629fcf6170de49fccce`，25 节点 / 40 线，last 25/42）
  - `L8_loop-46.json` / `L8_loop-46-real.json`（sha256 `8a931b79f5a093dc5a583044558b0d22a2170c8eec3beabf1d4c21118156a195`，25 节点 / 35 线，last 73/83）
- **46 实测耗时参考（只记不判）**：`L8_grid` 226.1 s、`L8_loop` 3 轮 303.7 s、文件名变量两组 72.2 / 72.6 s、队列批次 2 共 9.2 s（两张差 74.4%）、更改时监听启动 6.2 s + 改 `seed 11` 0.0 s 自动入队 3.4 s。
- **46 新踩出的 1.61.16 / 0.48.2 驱动坑（comfyui 技能 §6 第 73 条）**：① `PrimitiveNode` 变身后下拉控件 `[data-widget-name]` 是 `value`（不是 `sampler_name`）；② `StartLoop` / `EndLoop` 展开节点在 WebSocket `progress` 里的 `detail.node` 是 `67.0.0.0_54` 形式（带 `_<nodeId>` 后缀），等进度或解 `history` 时按结尾匹配；③ 队列模式下拉菜单项是 `<div role="menuitemradio">`（不是 `menuitem`），且 JS 正则 `/^运行\b/` 不匹配中文（须写 `/^运行$/`）；④ 关未保存 `T2T` 弹窗按钮是「仍然关闭」；⑤ `SaveImage` 3 张图排两行；⑥ `TextOverlay` 与 `StringFormat` 宽 400 px，摆位留意不压 `Anima/L4_B`（#56，第 83 步前还在 `[3012, 1451]`）；⑦ `compare47` 比对 `StartLoop` 输出时不要比动态 MatchType 类型（`outputs[4].type` 重载后可能回 `*`，连线类型才是 `LATENT`）；⑧ 判据 / 工具脚本 import 一律裸说明符。
