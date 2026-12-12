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

**Status:** done（2026-12-12 机器冷跑结票，待统一冷跑；修订 fix(content) 310ba0a + docs(handholding) 本条；轮次：w1 交互式走完 127 步抓出 1 条真课文↔界面差异（第 26 / 27 步：现建 KSampler + PrimitiveNode 拖线长出的下拉行名是 `sampler_name` 截断显示 `samp…`，只有重开存档 / `loadGraphData` 才变成 `value`；修订课文第 26 / 27 步、节点卡 `PrimitiveNode.md` 并重拍 `l8a-primitive-combo` / `l8a-primitive-ersde` 提交 310ba0a）+ 4 处驱动/脚本坑修在脚本里；r2 验收轮 s1–s127 一次到底 157 ok / 0 FAIL / 18 note（全新配置目录首开弹层 ×3、放节点前拖画布 ×11、文件管理器查目录 ×3、记录本预补前课 ×1）；coverage47 127/127（含记录步骤 26 / 27）；E 阶段 judges47 四类判据全过、resolve47 八趟全对、compare47 两份终态 `L8_grid-built-r2.json`（9860331f…）与 `L8_loop-built-r2.json`（a1f9faf3…）对 46 与 45 归一均 0 处不同；记录本「37 行实验、8 条基线，记录合格。」；restore47 RESTORED OK、state47-end 对 state47-start 八项 IDENTICAL；四项检查全过；统一冷跑的由终票带）

- [x] 冷跑记录在 Comments 里，按步骤号列出，一次冷跑一个日期小节（w1 记 1 条真课文记录：第 26 / 27 步 Primitive 现建态行名 `sampler_name` vs 重开态 `value`）
- [x] 每条记录都已修订，或写明为什么不改；`coverage47` 核全课每步都有验收轮 ok 行（修订 310ba0a；coverage47 核 127/127 步与记录步骤 26 / 27 均有 ok 行、0 FAIL）
- [x] 最后一次完整冷跑零记录；四类判据（网格 0 差、循环 3 轮 + 拼图 0 差、文件名变量两组子目录、队列模式与批次数量）全过且判据脚本存盘（裸说明符 import）（r2 一次到底 157 ok / 0 FAIL / 18 note；judges47.mjs 四类 10 项全 PASS）
- [x] 45 / 46 留下的事都有结论，记在 Comments（`resolve47` 八趟全对、`compare47` 两份终态归一均 0 处不同、「最可能卡的地方」逐条核对）
- [x] 跑完后：`comfy.settings.json` 与开跑前一致、起点文件没变且已删、`L8_grid.json` / `L8_loop.json` 已删、作者蓝图 `68c229a0…` 未动、队列空且模式已回「运行」、本课产物（含带日期子目录）删净、`Anima/T2T_*` 等队列演示产物对照开跑前清单只删本次新增、作者旧产物未动、Chrome 与临时目录已清（restore47 RESTORED OK，state47-end 八项 IDENTICAL）
- [x] 四项收尾检查全过（build 472 页 / check:site 待补图 5、05-03 清零、文风 506 全过 / astro check 0 errors 0 warnings / npm test 71 pass）
- [x] 「留给统一冷跑的」小节写了；Status 标「待统一冷跑」
- [x] 收场前存下的 `L8_grid-built-r2.json` 与 `L8_loop-built-r2.json` 在 `figures-out/coldrun/l8xx/baseline/`（不入库，记 sha256），和 46 对照比过 0 处不同（`L8_grid-built-r2.json` 20,647 B sha256 `9860331f22668dff12111f51dc5c78c613ad3d5d35e2c5441cfd560010ead5ae`、`L8_loop-built-r2.json` 37,786 B sha256 `a1f9faf37da390138ef50e4ad98b4239ac14f5e78031dfec0177011300d57d93`）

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

**2026-12-12 · 冷跑记录与结票（机器冷跑，待统一冷跑；修订提交 fix(content) 310ba0a + docs(handholding) 本条）。** 服务端 ComfyUI **0.48.2**（git `d17e3b67`，`/object_info` 1340 类）/ 前端 **1.61.16**（开工核过：healthcheck 六层全 OK、settings `1cb2b3ba…`、蓝图 `68c229a0…`、workflows `["测试1.json"]`、input 32 项、output/Anima 30 行无 `L8*`、队列空、`probe45-sha256.txt` 23/23 OK；快照 `state47-start`）。起点 `L4-built-r7.json`（`8e9ec5f4…`）与 `T2T-built-r3b.json`（`d35d4b59…`）放进 `workflows/L4.json` 与 `workflows/T2T.json`。工具链在 `figures-out/coldrun/l8xx/`（不入库，全部裸说明符 import：`driver47.mjs` / `cr47.mjs` CDP 9540 / 命令口 9541、lab 驱动 9542 / 9543、临时目录 `anima-course-coldrun47` / `-47lab`；`scripts/{baseline47,state47,prepare47,restore47,round47}.sh`、`scripts/{lib47,steps47,steps47-lab}.mjs`、`judges47.mjs` / `resolve47.mjs` / `compare47.mjs` / `coverage47.mjs`、`rec47.txt`）。

**轮次与冷跑记录**：
- **w1 交互式（s1–s127，分段走完）**：
  - **课文记录（1 条，涉及第 26 / 27 步，已修订 310ba0a）**：
    - **第 26 / 27 步**：从空白画布现建 `K采样器` 与 `Primitive` 并把圆点拖到 `采样器名称` 行时，`Primitive` 实际长出的下拉行标签与 `[data-widget-name]` 是 **`sampler_name`**（210 px 默认宽度里截断显示成 `samp…`），不是 46 改成的那句 `value`。核前端源码（`inputSpecInterpreter-YUcdbWJU.js` 的 `transformInputSpecV1ToV2(e, { name: 'value' })`）：它把 `{ name: 'value', isOptional: false, ...e[1] }` 展开，现建 V2 `KSampler` 的 `e[1]` 带 `name: "sampler_name"` 覆盖了 `'value'`；只有保存工作流再重开（`loadGraphData`）时 `e[1]` 不再带 `name`，标签才会变成 `value`（46 拍图时走 `stage()` 经 `loadGraphData` 载入 `KSampler` 才看到 `value`，并在 w1 尾实测重开 `L8_grid` 复证确实变 `value`——这次复证是现场探针、没有落盘；落盘的旁证是 46 改前的原图经 `loadGraphData` 拍出 `value`（46 Comments「实现完毕」第 1 处★）与前端 `transformInputSpecV1ToV2` 源码分析）。**修订（310ba0a）**：① `05-03-l8-compare-loop.md` 第 26 / 27 步正文、两条 caption 与总结节点表改回 `sampler_name`（注明默认宽度截断显示 `samp…`、重开存档时变为 `value`）；② `src/content/nodes/PrimitiveNode.md` 同步说明两种态；③ `scripts/figures/screenshots.mjs` 新增 `wireLivePrimitiveL8a` 换现建 `KSampler` 后真拖线，重拍 `l8a-primitive-combo.webp` 与 `l8a-primitive-ersde.webp` 并写回（两张图已看图核过，明确显示 `samp…` / `sa…`）。
  - 其余 125 步「你会看到」与 1.61.16 界面完全一致；第 127 步「+ 今日基线」预填 `denoise` 为 `0.35`（取自第 126 步最后一行循环实验），课文已明写「照预填核对：… denoise 填 `1`」，无需改。
  - w1 踩出的 4 处驱动/脚本坑（均修在脚本里，记入 comfyui 技能 §6 第 74 条）：① `click` 后隔 180 ms 紧接 `dblclick` 变三击，第 3 击点中搜索框左侧 `Latent` 分类（s5）；② `Anima T2T` 子图实例的 `control_after_generate` 在内层 `KSampler` 里，不在顶层 `n.widgets`（s114）；③ Reka UI 队列模式下拉菜单打开时 `elementFromPoint === 'CANVAS'` 找不到空白点，须直点 `(200, 300)` 收起（s123）；④ 站点记录本页面 `scroll-behavior: smooth` 下 `scrollIntoView()` 须传 `behavior: 'instant'` 防点偏（s125）。
- **r2 验收轮（s1–s127，21:06:09 → 21:29:47，一次到底零失败）**：**157 ok / 0 FAIL / 18 note**（分类合计 3 + 11 + 3 + 1 = 18：全新配置目录首次打开弹层 ×3（s1：引导框、Agent 面板、新增开源模型支持面板）、放节点前拖画布把落点挪进可见区 ×11（s7 / s8 / s17 / s18 / s28 / s31 / s43 / s49 / s53 / s69 / s74）、文件管理器查看输出目录 ×3（s57 / s96 / s106）、记录本预补前课 ×1（s125））；`coverage47.mjs` 核 **127 / 127 步**全部有 `ok` 行，且两条记录步骤（26、27）均由修订后的严格 `[data-widget-name=sampler_name]` 断言覆盖。

**E 阶段结论（判据脚本均存盘且全裸说明符 import；日志 `run47-{coverage,judges,resolve,compare}.log`）**：
- **judges47 四类 10 项全 PASS**：① `L8_grid_00001_.png`（2048 × 4108）对 `draft45/probe45/g1/full/grid_raw_00001_.png` 解 RGBA **0 / 33,652,736**；② `L8_loop_r_00001_`～`_00003_`（1280² / 1600² / 2000²）与 `L8_loop_00001_`（1544 × 512）对 `draft45/probe45/g2v/loop_labeled/` 解 RGBA 全 **0 差**（0 / 6,553,600、0 / 10,240,000、0 / 16,000,000、0 / 3,162,112）；③ 文件名变量两组 `L8_hires_2026-12-12_d0.35_s1.25/img_00001_.png`（1280²，与 Round 1 解像素 0 差）与 `L8_hires_2026-12-12_d0.4_s1.5/img_00001_.png`（1536²）存在且无 `%` 残留；④ 队列演示：批次 2 两张 1024² 图 RGBA 像素差 **99.8%**（seeds `[42, 460174855097816]`）；「运行 (更改时)」监听启动图（seed `458532944427792`）与未点运行改 `seed 11` 自动出图 RGBA 差 **100.0%**；切回「运行」后改 `seed 23` 等 5 秒队列 0、新 history 0、× 保持灰色（opacity 0.5）。
- **resolve47 八趟 history 全对**（`history-r2-{grid,loop,var1,var2,batch1,batch2,arm,onchange}.json`）：`L8_grid` 三支模型 / 种子 42 / 步数（30 / 30 / 8）/ cfg（4 / 4 / 1）/ `er_sde` / `simple` / `batch_size 4` / `832 × 1248` / 三段文字标签 / `ImageStitch ×2` / `ImageGrid(1, 2048, 1024, 4)` 全对；`L8_loop` `StartLoop(For, 1..4, step 1)` / `LatentUpscaleBy(bislerp, 1.25)` / 路线 B `KSampler(42, 30, 4, euler, simple, denoise 0.35)` / `VAEDecodeTiled(512, 64)` / `StringFormat("Round {a}")` / `TextOverlay(5.5)` / `EndLoop(accumulate=true)` / `ImageGrid(3, 512, 512, 4)` 全对且无多余路线 A / C / T2T 产物；文件名变量两组前缀替换后无 `%` 且命中 14 个上游缓存节点；队列演示四趟均在 Turbo（`value=true`）下且 seed 符合预期。
- **compare47 两份终态对 46 与 45 归一均 0 处不同**：
  - `baseline/L8_grid-built-r2.json`（20,647 字节，sha256 `9860331f22668dff12111f51dc5c78c613ad3d5d35e2c5441cfd560010ead5ae`，25 节点 / 40 线，last 25/44）≡ `L8_grid-46.json` ≡ `L8_grid-walk45.json`（0 处不同）
  - `baseline/L8_loop-built-r2.json`（37,786 字节，sha256 `a1f9faf37da390138ef50e4ad98b4239ac14f5e78031dfec0177011300d57d93`，25 节点 / 35 线，last 73/83）≡ `L8_loop-46.json` ≡ `L8_loop-walk45.json`（0 处不同；bypassed 三个 `SaveImage` `mode: 4`、标题 `ks` / `up`、`ks.denoise=0.35`、`up.scale_by=1.25`、`StartLoop=["For",1,4,1,false]`、`Anima/L8_loop_r` 全核过）
- **耗时只记**（history `execution_start → execution_success`）：`L8_grid` **222.1 s**、`L8_loop` 3 轮 **301.5 s**、文件名变量第 1 / 2 组 **44.5 s / 70.7 s**、队列批次 2 两趟 **4.5 s / 3.8 s**、更改时监听启动 **3.8 s**、改 `seed 11` 自动入队 **3.8 s**（墙钟含驱动轮询见 `run-r2.log`）。
- **记录本**：全新配置目录先照 03-04 到 05-02 补到 35 行实验 + 7 条基线，s125–s127 照课文分两次「生成扫描」+ 第 8 条今日基线，检查结果「**37 行实验、8 条基线，记录合格。**」（错误 0、提醒 0、提示 0）。
- **45 / 46 留下的事与「最可能卡的地方」核对**：`Ctrl+C` / `Ctrl+Shift+V` 带线贴出两支（9 外 + 2 内 = 11 线全跟着来，s34 / s37）✓；Turbo 支拔掉步数 / cfg 改 `8 / 1`（s39–s41）✓；`ImageGrid` 展开高级输入改 `2048 × 1024`（s50–s51）✓；打开 `L4` 收面板后往下拖画布露路线 A 与 T2T（s61）✓；三次 `Ctrl+B` 清场后无多余产物（s63–s65 / s96）✓；`StartLoop` 切 `For` 只改 `start_iteration_index=1`（s70–s71）✓；`StringFormat` 放下已有空口 `a`、接后长 `b`（s77–s78）✓；`EndLoop` 开 `accumulate` 且 3 张小图排成 2 行（s86 / s95）✓；双击改标题 `ks` / `up` 与 `%date:…%_d%ks.denoise%_s%up.scale_by%/img` 无 `%` 残留（s98–s106）✓；切「运行 (更改时)」前先改回 seed「固定值」、选后先点一次蓝按钮启动监听、改 `seed 11` 自动入队、切回「运行」改 `seed 23` 零触发、关 `T2T` 点「仍然关闭」（s119–s124）✓；唯一出入是第 26 / 27 步 `Primitive` 现建态行名 `sampler_name`（已修订 310ba0a）。

**收场与四项检查**：`restore47.sh` → **RESTORED OK**；`state47-end` 对 `state47-start` 八项全 **IDENTICAL**（`settings` `1cb2b3ba…`、蓝图 `68c229a0…`、`workflows` `["测试1.json"]`、`L4.json` `8e9ec5f4…` 与 `T2T.json` `d35d4b59…` 删前 sha 未变、`input` 32 项、`output/Anima` 30 行、队列 0/0、Chrome / 临时目录 / 端口 4322 与 9540–9543 全清）。四项检查全过：`npm run build`（472 页）、`npm run check:site`（待补图 5、05-03 清零、死链 0、文风 506 全过）、`npx astro check`（0 errors, 0 warnings）、`npm test`（71 pass），日志在 `figures-out/coldrun/l8xx/run47-*.log`。comfyui 技能 §6 已追加第 74 条。

**「留给统一冷跑的」**（只有作者 Desktop 上才看得到的事，由终票带）：
1. Run 栏「运行 (更改时)」在作者真屏上改参数触发自动排队的节奏与误触手感，以及切回「运行」的提示是否够醒目。
2. 长任务（`L8_grid` 约 3 分 42 秒、`L8_loop` 约 5 分钟）在作者机器上的实际耗时与 Run 栏进度面板显示表现。
3. 拖 `Primitive` 到 `K采样器.采样器名称` 变身时默认宽度下 `samp…` 截断显示的可读性（以及保存重开后标签变 `value` 的观感）、双击节点标题栏改名 `ks` / `up` 和 `Ctrl+Shift+V` 贴出另两支在真屏上的手感。
4. 在 Windows 文件管理器里查看 `Anima/L8_grid_00001_.png`、`Anima/L8_loop_r_00001_`～`_00003_` 与 `Anima/L8_hires_<日期>_d0.35_s1.25` / `_d0.4_s1.5` 两级子目录（机器以文件系统核对与解 RGBA 代替）。
5. 第 127 步点「+ 今日基线」后预填 `denoise` 是上一行循环留下的 `0.35`（需照课文改回 `1`），作者真做时看这句提示够不够顺眼。

**2026-12-12 · 两轴评审处置（固定点 4689042，评 310ba0a + 6899961；规范轴 d369aabc OK（P2×1）、票面轴 c86cbec4 OK（P2×1），workflow 06c7075b 并行，零 P0 / 零 P1）。**

**两轴均核验通过、未碰**：Status 与 05 顺序表合规、三处数字全对齐；w1 第 26 / 27 步 FAIL 实况确为 `sampler_name`（真课文↔界面差异，310ba0a 修订闭环且未波及 46 另两处★），w1 另 4 个 FAIL（s5 / s114 / s123 / s125）均为脚本坑并与技能 §6 第 74 条一一对应；两张重拍图两轴亲眼核对与修订课文及 `PrimitiveNode.md` 一致；r2 仅一个 `round=r2 steps 1..127` 头（21:06:09 → 21:29:47 ALL PASS），逐行 157 ok / 0 FAIL / 18 note（3 + 11 + 3 + 1 = 18），`coverage47` 127/127（含记录步骤 26 / 27），抽查约 20 步（含 s26 / s27 严格 `[data-widget-name=sampler_name]`）无放水；E 阶段复算全中（两份 baseline 字节数 20,647 / 37,786 与 sha256 `9860331f…` / `a1f9faf3…`、resolve47 八趟耗时与缓存、`probe45-sha256.txt` 23 条）；`state47` 八项 sha256 逐一 IDENTICAL、`restore47.sh` 删前核 sha 且只删本次新增；`l8xx` 全脚本裸说明符 import、`wireLivePrimitiveL8a` 消重；四项检查日志与只读复跑 `npm test` / `check:tracker` / `check-site` 全过。

**采纳全部两条 P2**：
1. **【规范轴 P2】** `~/.agents/skills/comfyui/SKILL.md` §6 第 73 条那条 `PrimitiveNode` `value` 事实已被第 74 条推翻但缺更正指针→按该文件 L405 先例就地加「2026-12-12 更正（票 47）：仅对存档重开 / `loadGraphData` 态成立，现建态是 `sampler_name`（`samp…`），见第 74 条」，第 74 条验证句同步指认落盘旁证。
2. **【票面轴 P2】** 上面 Comments 轮次段第 26 / 27 步写了「在 w1 尾实测重开 `L8_grid` 复证确实变 `value`」，但 `run-w1.log` / `l8xx` 证据目录里没有这次复证的落盘记录→该句已括注说明是未落盘现场探针，并指明两处落盘旁证（46 改前原图 `5919e33` 经 `loadGraphData` 拍出 `value` + 前端 `transformInputSpecV1ToV2` 源码分析）；课文该句不因此失效。

**记一笔（不在本票做）**：「截图脚本走 `loadGraphData` 建图与学习者现建路径不一致」在 40 / 46 / 47 出现多次，留作 `/retro` 候选与 `.scratch/retro/spec.md` 第三批一起交作者定；本票不动 `docs/agents/`。

修订仅改 tracker 与技能文件，课文、重拍图与 r2 所有数字不变；`check:tracker` 0 error 0 warning、`npm test` 71 pass。
