# 49: 截图——05-04 的步骤图与两张待补图

**What to build:** 按 48 登记的待补图清单，给 `05-04` 拍全部步骤图（`l8p-*`）并补上站内原有的两张待补图 **`l8-pipeline-canvas`**（成品流程 v1 全图）与 **`l8-pipeline-final`**（用成品流程 v1 真出的 2048² 成品）：扩 `scripts/figures/screenshots.mjs`（辅助函数从票 46 / 43 / 40 / 37 / 22 / 03 的实现里取；各步工作流状态另写 `scripts/figures/l8p-stage.mjs`，照 46 的 `l8a-stage.mjs` 分管从 `L6-built-r3.json` 改造 `L6_inpaint_sub` / `Anima Inpaint` 与从节点库蓝图新建的 `Pipeline v1`），用 CDP 原生输入触发：打开 `L6` 另存 `L6_inpaint_sub`、删多余节点、进 `#46` 子图删 `EmptyLatentImage` 与多余输入口、加 `扩展遮罩` / `VAE编码（局部重绘）` / `VAE解码（分块）`、改名 `Anima Inpaint` 并发布到节点库、用 `L0` + 遮罩真跑验证蓝图；新建空白 `Pipeline v1`、从节点库拖出 `Anima T2T`、改短标题 `t2t`、Turbo 试稿、进子图露 5 个输出口、接 `面部细节修复` + 路线 C 1536²（`2.25 MP`）+ 第二段 2048²（`highres LoRA`）+ 拖出 `Anima Inpaint` 并 `Ctrl+B` 绕过 + `锐化图像` + 主线 `保存图像`（带 `%t2t.seed%` 变量）+ 旁路 `图像裁剪` 16:9 + `Markdown Note` 便签 + `Ctrl+S`、常见误区页与实验记录本（38 行 / 9 基线）这些动作，近景裁剪加编号标注；运行中截图沿用 43 / 46 新口径（画幅带顶栏 Run 栏与进度面板、不画节点绿框）；真出图补上 `l8-pipeline-final` 写回 `src` 并把 `l8-pipeline-canvas` 整幅写回 `src`。拍完 `npm run check:site` 的待补图清单里没有 05-04（全站 **5 + 48 新登记数 → 3**，只剩 `01-03` 1 与 `02-02` 2 三张非操作课待补图）。

先读：票 48 全文含 Comments（尤其「起草时核过的事」「请作者定的三件事」「留给 49 / 50 的」——48 的三个问题定了且文字稿定稿后，一切以 48 定稿为准）、46 Comments「实现完毕」与「两轴评审处置」（`l8a-stage.mjs` 状态机与 `reorderSubgraph` / `toLiveOrder` 重排 1.59.15 旧存档的坑、`assertNoOverlapL8a` DOM 实测 0 重叠断言、`l8aRunShot` 画幅带顶栏 Run 栏新口径、47 发现的 `loadGraphData` vs 现建态差异提醒）、22 Comments（备份与恢复作者蓝图 `subgraphs/Anima T2T.json` 的做法、发布蓝图与从节点库拖出实例的拍法）、34 / 37 Comments（遮罩编辑器与 `面部细节修复` 摆位与控件实量防错位）、`figures-out/coldrun/l8px/draft48/server-facts.md` 与 `draft48/probe48/`（14 张探针产物与 `probe48-sha256.txt`）、comfyui 技能 §6 第 72 / 73 / 74 / 75 条、`scripts/figures/prepare-site.mjs` MAP。

前提：**两个起点文件 + 蓝图备份守则**（以 48 定稿为准）：① `L6_inpaint_sub` 起点是学习者 04-02 课尾存下的 `L6`——`figures-out/coldrun/l6xx/baseline/L6-built-r3.json`（sha256 `8dd87b6401bd0653…`，1.59.15 存的，11 节点 / 15 线，**`l8p-stage.mjs` 经 `loadGraphData` 载入需照 46 核 `toLiveOrder` 重排**）；② `Pipeline v1` 起点是从节点库拖出的学习者蓝图 `Anima T2T`——`figures-out/coldrun/l3bxx/baseline/Anima-T2T-learner-r3b.json`（sha256 `c281cb6bf46c29cf…`），以及验证 `Anima Inpaint` 用的底图 `output/Anima/L0_00001_.png`（sha256 `4e9a11f6…`，拷进 `input/`）。**蓝图备份守则（照 22）**：开拍前先备份服务端作者自己的 `subgraphs/Anima T2T.json`（sha256 `68c229a0…`），放入学习者版 `Anima-T2T-learner-r3b.json`；收场时删掉本课发布的 `subgraphs/Anima Inpaint.json`（及若选备选的 `Anima Pipeline v1.json`），把作者原版 `Anima T2T.json` 写回并核 sha256 `68c229a0…`。

决定（48 定稿后照它调整）：

- **stage（A）**：`l8p-stage.mjs` 分两套状态机——`l8pInpaintStage(step)`（内嵌 `L6-built-r3.json` 去视图副本，核 `toLiveOrder` 适配 1.61.16；子图内删 `EmptyLatentImage`、加 `GrowMask` / `VAEEncodeForInpaint` / `VAEDecodeTiled`、删三个输入口、改名 `Anima Inpaint`）和 `l8pPipeStage(step)`（从空白画布放 `Anima T2T` 蓝图实例起，节点体照 A-0 在 1.61.16 真放下后 serialize；`Anima Inpaint` 实例用本课真发布的定义、`mode: 4` 绕过；`MarkdownNote` / `ImageSharpen` / `ImageCropV2` / `FaceDetailer` 按 A-0 实量摆位并加全画布 DOM 不重叠断言 `assertNoOverlapL8p`）。**47 评审教训**：凡涉及现建节点与 `loadGraphData` 态可能外观不同的控件（如子图口、动态下拉），走真实路径或现建态拍，不靠旧存档假定标签。
- **走真实路径的几张（B，学习者关键动作）**：打开 `L6` 另存 `L6_inpaint_sub`；框选删多余节点；进 `#46` 子图删 `EmptyLatentImage` 与右键删 `width / height / latent_image` 三个子图输入口；加 `扩展遮罩` / `VAE编码（局部重绘）` / `VAE解码（分块）` 并接线；改标题 `Anima Inpaint`、调回路线 B 参数、工具栏「发布子图」与节点库确认；遮罩编辑器涂脸并真跑验证 `Anima Inpaint`；新建空白 `Pipeline v1`、从节点库搜放 `Anima T2T`、双击改短标题 `t2t`、拨开 Turbo 6 秒试稿再关回；进 `t2t` 露 5 个输出口；搜放并接线 `面部细节修复`、路线 C 放大（`调整图像/掩码大小` 切 `scale total pixels` 填 `2.25`）、第二段 2048²（`highres LoRA`）、从节点库搜放 `Anima Inpaint` 并按 `Ctrl+B` 绕过、`锐化图像`「显示高级输入」填 `0.4`、`保存图像` 填 `%t2t.seed%` 前缀、`图像裁剪` 16:9、`Markdown Note` 粘便签拖宽、`Ctrl+S`；运行中截图（画幅带顶栏 Run 栏与进度面板、不画节点绿框）；常见误区页截图与实验记录本（第 38 行 + 第 9 基线）。
- **不走真实路径的（C，整幅与结果登记）**：整幅画布（`l8p-canvas-inpaint`、**`l8-pipeline-canvas`** 等，后者即 `Pipeline v1` 完整全图，保证缩放清晰可读、节点不重叠）；参数近景；输出目录结构页；**`l8-pipeline-final`** 由真出图 `saveResult('l8-pipeline-final', ...)` 存进 `figures-out/l8-pipeline-final/`（保留嵌入的 prompt / workflow）再转 WebP 写回课文 `src`。
- **真出图（D，Run 栏「运行」，出图前 `POST /free`；长任务带 `timeout 900`）**：
  1. `Anima Inpaint` 验证（1024²，约 31 s）：用 `L0` + 脸部遮罩跑一张，核遮罩内改表情（`in_mean` 明显变化）、遮罩外保原图（`out_mean < 2.5`）、琥珀眼未偏色；
  2. `Pipeline v1` Turbo 试稿（1024²，约 6 s）：确认 `t2t` 开 Turbo 快速出构图；
  3. `Pipeline v1` 完整 2048²（约 4 分 26 秒 / 266 s，以实测为准）：产物 `Anima/v1_s42/final_00001_.png`（2048 × 2048）对 `draft48/probe48/g_v1_stage2/out/v1_2048_00001_.png`（若作者定换 Aesthetic 则对 48 开工探针）解 RGBA **0 差**，旁路 `crop169_00001_.png`（2048 × 1152）对 `v1_crop169_00001_.png` 解 RGBA **0 差**；路径中 `v1_s42` 无 `%` 残留；history 核 `Anima Inpaint` 节点被绕过未执行。用 `final_00001_.png` 补上 **`l8-pipeline-final`**。
  对照产物开拍前核 `probe48-sha256.txt`。耗时记进 Comments。
- **方案 §7.1 与 README（E）**：待补图数跟上（全站 5 + 48 新登记数 → **3**，05-04 清零，全站全部 16 篇操作课待补图清零！）；README 迁移状态加 05-04 一行、界面截图数与待补图数跟上；`screenshots.mjs` 头注释补 05-04 一段。
- **课文与节点卡复核 ★（F）**：拍完对照 48 的 caption 核一遍 1.61.16 界面文字，有出入以界面为准改课文并记入 Comments（★请作者看）；复核涉及的节点卡并更新 `verified`。

固定值与对照：起点 `L6-built-r3.json` sha256 `8dd87b64…`、学习者蓝图 `Anima-T2T-learner-r3b.json` sha256 `c281cb6b…`；对照产物 `figures-out/coldrun/l8px/draft48/probe48/`。服务端收尾：`comfy.settings.json` 整份写回并核 sha（`1cb2b3ba…`）；`workflows/` 起点 `L6.json` 删前核 sha、`L6_inpaint_sub.json` / `Pipeline v1.json` 已删；`subgraphs/Anima Inpaint.json` 已删、作者原版 `subgraphs/Anima T2T.json` 恢复并核 sha（`68c229a0…`）；`output/Anima/v1_*`、`L6_inpaint_*` 及任何临时产物对照开拍前 output 清单只删本次新增（作者旧产物一律不动）；`input\` 对照开拍前清单删净本次拷入的 `L0_00001_.png` 与 clipspace 遮罩图；队列空；无头 Chrome 与临时目录已清。收尾前把三份终态 JSON 存到 `figures-out/coldrun/l8px/baseline/`（不入库，记 sha256）给 50 当对照：`L6_inpaint_sub-49.json`、`Anima-Inpaint-49.json`、`Pipeline-v1-49.json`（及真 `Ctrl+S` 存盘副本），与 48 走查终态归一比过 0 处不同。四项检查全过再提交。

**Blocked by:** 48

**Status:** pending（等 48 定稿与作者通读结票）

- [ ] 48 登记的待补图（`l8p-*` 与原有的 `l8-pipeline-canvas` / `l8-pipeline-final`）全拍，`npm run check:site` 的待补图清单里没有 05-04（全站剩 3 张非操作课）
- [ ] 走真实路径的几张是动作之后的（`L6` 另存与进子图改造、删输入口、发布 `Anima Inpaint`、遮罩验证、拖 `Anima T2T` 露 5 口、Turbo 试稿、接修脸/放大/2048²/`Anima Inpaint` `Ctrl+B` 绕过/锐化/裁切/变量前缀/便签、误区页与记录本、`Ctrl+S`）
- [ ] 真出图结果、对照来历、产物文件名与耗时记在 Comments（`Anima Inpaint` 1024² 验证、Turbo 试稿、2048² 成品 + 16:9 裁切 0 差、变量目录无 `%` 残留）
- [ ] `l8-pipeline-canvas` 与 `l8-pipeline-final` 写回 `src` 并记在 Comments
- [ ] 服务端收尾与基线一致（起点 `L6.json` 删前 sha256 没变、工作流与临时蓝图已删、作者原版 `subgraphs/Anima T2T.json` 恢复并核 sha256 `68c229a0…`、本课新增 output 与 input 产物对照开拍前清单删净、作者旧产物未动）
- [ ] 四项检查全过；课文按界面事实改的地方记在 Comments（★请作者看）
- [ ] 节点卡、方案 §7.1、README、`screenshots.mjs` 头注释跟着改；三份终态对照存盘并记 sha256 给 50

## Comments

**2026-12-12 起草（代理写）。** 等 48 三个问题由作者拍板并完成文字稿通读结票后，按 48 定稿与「留给 49 / 50 的」核对本票（步数、节点清单、是否换 Aesthetic、是否收嵌套子图 `Anima Pipeline v1`、`L6-built-r3.json` 经 `loadGraphData` 是否需 `toLiveOrder`）。

**2026-12-12 · 作者定了 48 的三件（都按草稿，记在这里）。** 对本票的影响：单层扁平改造 `L6` 的 `#46` 发布 `Anima Inpaint`（不解开重框选、不嵌套）；`Pipeline v1` 用 `Base` 出 2048²（`FaceDetailer 0.35` 共用整图条件、`ResizeImageMaskNode 2.25 MP`、仅第二段挂 `highres LoRA 1.0`、`Anima Inpaint` 串入后 `Ctrl+B` 绕过、`ImageSharpen 0.4` 主线存 2048² + 旁路 16:9 裁切），真出图直接对 `draft48/probe48/g_v1_stage2/out/v1_2048_00001_.png` 与 `v1_crop169_00001_.png` 0 差，补上 `l8-pipeline-canvas` 与 `l8-pipeline-final` 写回 `src`（全站待补图 → 3，16 篇操作课清零）；课尾不收嵌套子图 `Anima Pipeline v1`，拍 `Pipeline v1` 便签 / 单段调试 + 常见误区页 + 实验记录本（38 行 / 9 基线）。48 文字稿定稿后，再按 48 Comments「留给 49 / 50 的」固化条目与判据。
