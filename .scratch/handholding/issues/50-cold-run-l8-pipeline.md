# 50: 冷跑——05-04 并修订到零（机器冷跑结票，作者冷跑并入统一冷跑）

**What to build:** 机器从打开 Comfy Desktop 起、只看着站点把 `05-04` 的步骤做一遍（`L6_inpaint_sub` 从 04-02 课尾存下的 `L6` 起，`Pipeline v1` 从空白画布拖 03-03 发布的 `Anima T2T` 蓝图与本课发布的 `Anima Inpaint` 蓝图起，不重做前几课），凡是停下来找东西、翻别页、猜按钮、做的和「你会看到」不一样的地方都记下来；代理按记录修订文字、图，再冷跑，直到一次完整冷跑零记录，并且照做出来的产物与课文里的参照是同一个结果。这一课的产物判据、参数解析、终态结构比对都能存成脚本（import 一律裸说明符，不写死 `node_modules` 路径）。按 2026-12-01 定的口径（05 Comments「2026-12-01 · 11 结票」），本票以机器冷跑结票，Status 标「待统一冷跑」；只有作者 Desktop 上才看得到的事写进「留给统一冷跑的」，由终票带过去。本票结票后，阶段 5 全结、全站全部 16 篇操作课机器冷跑收官，下一步即可开 05 终票（统一冷跑）。

先读：`GLOSSARY.md`（冷跑）、`.scratch/handholding/spec.md`、票 47 全文含 Comments（机器冷跑方法、r2 零记录验收口径、`coverage47` 每步都有 ok 行、`Primitive` 现建态 vs `loadGraphData` 教训、单双击间隔 > 500 ms、记录本 `behavior: 'instant'` 滚动、裸说明符 import 等 1.61.16 坑）、票 48 全文含 Comments（定稿段序、固定值与「留给 49 / 50 的」——**48 的三个问题定了且文字稿定稿后以它为准**）、票 49 Comments「实现完毕」（`l8p-stage.mjs` / 驱动坑 / 对照 `L6_inpaint_sub-49.json`、`Anima-Inpaint-49.json` 与 `Pipeline-v1-49.json`）、`figures-out/coldrun/l8px/draft48/server-facts.md` 与 `draft48/probe48/`（14 张探针产物与 `probe48-sha256.txt`）、`figures-out/coldrun/l8xx/` 的 `driver47.mjs` / `cr47.mjs` / `scripts/steps47*.mjs` / `judges47.mjs` / `resolve47.mjs` / `compare47.mjs` / `coverage47.mjs` / `scripts/restore47.sh`（照抄改 50 版）、23 / 35 / 38 冷跑驱动的蓝图备份与遮罩编辑器做法、comfyui 技能 §6 第 72 / 73 / 74 / 75 条、05 Comments「2026-12-01 · 11 结票」。

要做：

- **前提（A）**：机器冷跑状态照 44 / 47——全新配置目录，服务端设置写成学习者态（照 47 的 `settings-learner47.json`）；**`workflows/` 里放起点 `L6.json` = 35 存下的 `figures-out/coldrun/l6xx/baseline/L6-built-r3.json`**（sha256 `8dd87b6401bd0653…`，开跑前核；11 顶层节点 / 15 线）；**`subgraphs/` 先备份作者原版 `Anima T2T.json`（sha256 `68c229a0…`），替换为学习者 03-03 发布的 `Anima-T2T-learner-r3b.json`（sha256 `c281cb6bf46c29cf…`）**；**`input/` 拷入 01-01 底图 `output/Anima/L0_00001_.png`（sha256 `4e9a11f6…`）** 供 `Anima Inpaint` 蓝图验证。收场删 `L6.json` 前核 sha256 未变，删本课新建的工作流与 `subgraphs/Anima Inpaint.json`，恢复作者原版 `subgraphs/Anima T2T.json` 并核 sha256 `68c229a0…`，`comfy.settings.json` 写回并核 sha256 `1cb2b3ba…`，output / input 对照开跑前清单只删本次新增。
- **驱动（B）**：`driver50.mjs` 照 `driver47.mjs` 抄（换新端口对与临时目录 `anima-course-coldrun50` / `-50lab`；常见误区自测与实验记录本另起独立浏览器驱动防 ComfyUI 顶栏标签条消失）。这一课新增或综合动作：打开 `L6` 另存 `L6_inpaint_sub`、Ctrl 框选删节点、进 `#46` 子图删 `EmptyLatentImage` 与右键删子图输入口（`width / height / latent_image`）、子图内加 `GrowMask` / `VAEEncodeForInpaint` / `VAEDecodeTiled` 并接线、改名 `Anima Inpaint` 与发布蓝图、遮罩编辑器涂脸（照 35 / 38）并真跑验证；新建空白 `Pipeline v1`、从节点库搜放 `Anima T2T`、双击改短标题 `t2t`、拨开 Turbo 6 秒试稿再关回、进 `t2t` 露 5 个输出口、接 `FaceDetailer` / 路线 C 1536²（`ResizeImageMaskNode` 动态下拉 `scale total pixels` 填 `2.25`）/ 第二段 2048²（`highres LoRA`）/ 搜放 `Anima Inpaint` 并 `Ctrl+B` 绕过 / `ImageSharpen`「显示高级输入」填 `0.4` / 主线 `SaveImage` 填 `%t2t.seed%` 前缀 / 旁路 `ImageCropV2` 16:9 / `MarkdownNote` 粘便签拖宽 / `Ctrl+S`；打开站内 `/resources/misconceptions/` 核 32 条表完整呈现，再进 `/tools/lab-log/` 记第 38 行与第 9 条结业基线。**坑照 44 / 47**：单双击间隔 > 500 ms、记录本 `scrollIntoView({ behavior: 'instant' })`、`evj` 引号、DOM 可见输入框数、同类节点按新建 ID 取号（顶层有 2 个 `KSampler`、2 个 `SaveImage`、2 个子图实例！）、输出口按 `label ?? localized_name ?? name` 查、小地图避开、视口外先 `bring_into_view`、`SubgraphNode` 种子行 `control_after_generate` 在内层 `KSampler`。`resolve50.mjs` 从 history 解参数：核 `Anima Inpaint` 验证趟内层 `GrowMask 8` / `VAEEncodeForInpaint 6` / `inpainting-v2 1.0` / `KSampler` 7 / 30 / 4 / 1.0；核 `Pipeline v1` Turbo 试稿趟 8 步 / cfg 1；核 `Pipeline v1` 2048² 趟：`t2t` 30 步 / cfg 4 / 42、`FaceDetailer` `face_yolov8m.pt` / denoise `0.35`、`ResizeImageMaskNode` `scale total pixels` / `2.25` / `lanczos`、`KSampler②` 30 / 4 / `0.4`、`LatentUpscale` `2048 × 2048` / `bislerp`、`highres LoRA` `1.0`、`KSampler③` 25 / 4 / `0.3`、`VAEDecodeTiled`、`Anima Inpaint` 被绕过未出现在提交 prompt 中、`ImageSharpen` alpha `0.4`、`ImageCropV2` `0/448/2048/1152`、两张产物实际 `subfolder` 为 `Anima/v1_s42` 无 `%` 残留。
- **第 1 轮交互式（C）**（照 44 / 47：像学习者一样只看课文，每步「你会看到」拆成多项断言并按步骤号记），后面几轮脚本重放到一次到底；**每条记录的步骤号与全课所有步都要有验收轮的 ok 断言**（`coverage50.mjs` 核全覆盖）。
- **修订（D）**：文字、图引用由代理改；要重拍的图按票 49 办法；每轮改完重跑四项收尾。
- **通过标准（E）**：一次完整冷跑零记录，且产物判据全过（脚本存盘 `judges50.mjs`，全裸说明符 import）：
  1. `Anima Inpaint` 1024² 验证：遮罩内明显改表情（`in_mean ≥ 20`）、遮罩外原样保留（`out_mean < 2.5`、`out_gt16_pct < 2%`），目视核对笑脸自然、琥珀眼不变；
  2. `Pipeline v1` Turbo 试稿：1024 × 1024 出图成功，history 确认 8 步 / cfg 1；
  3. `Pipeline v1` 2048² 成品：`Anima/v1_s42/final_00001_.png`（2048 × 2048）对 `draft48/probe48/g_v1_stage2/out/v1_2048_00001_.png`（以 48 定稿探针为准）解 RGBA **0 差**；旁路 `Anima/v1_s42/crop169_00001_.png`（2048 × 1152）对 `v1_crop169_00001_.png` 解 RGBA **0 差**；目录名精确为 `Anima/v1_s42` 无 `%` 残留。
  耗时只记不判（起草探针：重绘验证 31 s、Turbo 试稿 6 s、2048² 全链 266 s）。另核五件：起点 `L6.json` 未被改（sha256 不变）；存下的 `L6_inpaint_sub.json`、`subgraphs/Anima Inpaint.json` 与 `Pipeline v1.json` 分别对 49 的对照归一后 **0 处不同**（含 `Anima Inpaint` 在 `Pipeline v1` 上的 `mode: 4`、便签全文、前缀终态）；history 解参数全对（`resolve50`）；实验记录本「38 行实验、9 条基线，记录合格。」照课文；蓝图 `Anima T2T.json` 收场还原为作者原版 `68c229a0…`。
- **这一段最可能卡的地方（F，48 定稿为准）**：打开 `L6` 时路线 A 节点多、框选漏删或误删 `#46`；进 `#46` 删 `EmptyLatentImage` 后漏删左侧 `width / height / latent_image` 三个子图输入口；内层 `VAEEncodeForInpaint` 忘接 `GrowMask` 或内层 `VAELoader`；回顶层忘把 `Anima Inpaint` 改名或忘把 `value`（Turbo）关回 / `strength` 改回 `1.0`；发布蓝图时重名弹覆盖框；新建 `Pipeline v1` 拖出 `Anima T2T` 后漏露 5 个输出口；`FaceDetailer` 漏接 `clip` 或 `bbox_detector` 静默不出图；`调整图像/掩码大小` 填 `2.36` 出 `1573 × 1573`；`highres LoRA` 错挂第一段或漏挂第二段；`Anima Inpaint` 串进流水线后忘按 `Ctrl+B` 绕过导致缺 `mask` 报错；`锐化图像` 找不到 `alpha`（在「显示高级输入」里）；`图像裁剪` 接错位置裁掉了主线 2048²；便签编辑框没点空白处退出来或没拖宽折行。
- **这台机器复现不了的事**：在真屏幕上进子图整理大工作流和连 6 条跨段长线的视线与拖动手感；266 秒长链路出图期间在作者 Desktop 上的进度条、显存与风扇节奏；常见误区 32 条在真浏览器里自己盖住右列逐条答的自测体验。写进「留给统一冷跑的」。
- **结票口径（照 38 / 41 / 44 / 47）**：机器冷跑达到通过标准就结票，Status 写「done（…；待统一冷跑）」；结票前写「留给统一冷跑的」。
- **收场前**把本课存下的三份终态存到 `figures-out/coldrun/l8px/baseline/L6_inpaint_sub-built-rN.json`、`Anima-Inpaint-built-rN.json` 与 `Pipeline-v1-built-rN.json`（不入库，记 sha256），和 49 的对照比过并记结果。本票结票后，阶段 5 全结，可开 05 终票（统一冷跑）。

**Blocked by:** 49

**Status:** pending（等 49 完成截图）

- [ ] 冷跑记录在 Comments 里，按步骤号列出，一次冷跑一个日期小节
- [ ] 每条记录都已修订，或写明为什么不改；`coverage50` 核全课每步都有验收轮 ok 行
- [ ] 最后一次完整冷跑零记录；三类产物判据（`Anima Inpaint` 1024² 验证、Turbo 试稿、2048² 成品 + 16:9 裁切 0 差与无 `%` 残留）全过且判据脚本存盘（裸说明符 import）
- [ ] `L6.json` 没被改；三份终态 JSON（`L6_inpaint_sub`、`Anima Inpaint` 蓝图、`Pipeline v1`）对 49 的对照归一 0 处不同，并已存 `figures-out/coldrun/l8px/baseline/` 记 sha256；history 解参数全对（`resolve50`）；实验记录本「38 行实验、9 条基线，记录合格。」
- [ ] 服务端与基线一致（起点与临时工作流、`subgraphs/Anima Inpaint.json` 已删，作者原版 `subgraphs/Anima T2T.json` 恢复并核 sha256 `68c229a0…`，本课新增 output 与 input 产物对照开跑前清单删净，作者旧产物未动）
- [ ] 四项检查全过；「留给统一冷跑的」写在 Comments 里，Status 标「待统一冷跑」

## Comments

**2026-12-12 起草（代理写）。** 等 48 定稿与 49 完成后，按 48 Comments「留给 49 / 50 的」与 49 Comments「实现完毕」核对本票的前提、驱动项、判据与对照清单。

**2026-12-12 · 作者定了 48 的三件（都按草稿，记在这里）。** 对本票的影响：冷跑两份工作流（`L6_inpaint_sub` 进 `#46` 改造单层 `Anima Inpaint` 发布 + `Pipeline v1` Base 出 2048² + 旁路 16:9 裁切，不收嵌套子图 `Anima Pipeline v1`），产物判据直接对 `draft48/probe48/g_v1_stage2/out/v1_2048_00001_.png` 与 `v1_crop169_00001_.png` 0 差，外加 `Anima Inpaint` 1024² 验证与 Turbo 试稿；收尾验 `/resources/misconceptions/` 32 题与实验记录本「38 行实验、9 条基线，记录合格。」；收场核 `L6.json` 未变并还原作者原版 `subgraphs/Anima T2T.json`（`68c229a0…`）。48 定稿、49 拍完后再按 48「留给 49 / 50 的」与 49「实现完毕」固化细项。
