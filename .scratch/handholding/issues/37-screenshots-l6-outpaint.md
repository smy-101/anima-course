# 37: 截图——04-03 的步骤图

**What to build:** 按 36 登记的待补图清单，给 `04-03` 拍全部步骤图：扩 `scripts/figures/screenshots.mjs`（辅助函数从票 34 / 31 / 28 / 25 / 22 / 19 / 16 / 13 / 10 / 03 的实现里取；各步的工作流状态另写 `scripts/figures/l6o-stage.mjs`，照 34 的 `l6-stage.mjs` 内嵌 35 存下的那份 L6），用 CDP 原生输入触发打开 L6、标签页右键「另存为」`L6o`、按住 `Ctrl` 框选删 04-02 残留（Painter / 扩展遮罩 / 空Latent图像 / 获取图像尺寸）、从节点库的「蓝图」页签拖放 Anima T2T 实例、改宽度 1024 / 高度 576、种子 42、`Ctrl+A` 改 text、改前缀、外补画板 搜放与五个参数框、外补画板 的 IMAGE / MASK 顶掉实例的 image / mask、VAE编码（局部重绘） 改接 pad 的两路、图像裁剪 的 crop_region 填 (380, 330, 330, 300)、调整图像/掩码大小 两次（放大选「总像素」1.0；缩回按尺寸 330×300）、进子图改降噪 0.85（面包屑回外面）、加载图像 右键「用遮罩编辑器打开」涂手 + 保存（CDP 画笔一串原生输入）、裁剪遮罩 四个数、VAE解码、合成图像（遮罩） 连线、保存图像 改接、加载检测模型 下拉真点选 `face_yolov8m.pt` / `hand_yolov8s.pt`（Q1 定了装 Subpack 才有这一段）、FaceDetailer / SEGSDetectorForEach / DetailerForEach 放下与连线这些动作，近景裁剪加编号标注；结果图真出替换 / 登记：`l6-outpaint-before` / `l6-outpaint-after` / `l6-crop-hand` 三张旧 id 保留、MAP 的 `dir` / `pattern` 换新目录、用学习者路径真出的图替换（横图、扩图 Base 与 Turbo、裁剪法 30 / 4 与 Turbo）；`l6-detailer` 真出登记（MAP 加一条；Detailer 0.35 / 0.45 / 修手，Q1 定了才有）。拍完 `npm run check:site` 的待补图清单里没有 04-03（全站 6 → 5 张）。

先读：票 36 全文含 Comments（尤其「起草时核过的事」「请作者定的三件事」——36 的三个问题定了才有这一票的定稿，课文以 36 定稿为准）、34 Comments「2026-12-07 · 实现完毕」（`l6-stage.mjs` / `l6Stage` / `installL6` / `removeL6` / `sidecar-34.json` 的机制；Ctrl + Alt 断线的修饰键要 rawKeyDown 真按下、右键菜单在菜单上滚轮向下滚、Painter 两个输出圆点相距 11 px 拖线要慢、`settleBlank` 落点别落在 Painter 画布、结果图四张怎么拼怎么替换、MAP 怎么换 `dir`）、`figures-out/coldrun/l6oxx/draft36/repo-facts.md` §3（基线画布的节点 id / 15 条连线 / 实例 14 个输入——摆位和断言照它写）、comfyui 技能 §6 第 51 / 55 / 57 条（04-01 / 04-02 记下的界面事实和坑）、`scripts/figures/prepare-site.mjs` 的 MAP 行 435–437、票 33 Comments「起草时核过的事」（遮罩编辑器 / Painter 的界面口径）。

前提：**起点是学习者 04-02 课尾存下的 L6**：`figures-out/coldrun/l6xx/baseline/L6-built-r3.json`（sha256 `8dd87b64…`，27097 字节，开拍前核；顶层 11 个节点 / 15 条线，实例 14 个输入，image / mask / latent_image 三个口都已露、接着线），由脚本放进服务端 `workflows/`（照 34 的 `installL6` 写 `installL6o`；放进 `workflows/L6.json`，另存名 `L6o` 以 36 定稿为准），拍完删。它依赖的 clipspace / painter 文件已删，打开时 加载图像 预览显示加载失败——照 34 的办法先重涂 / 重选（涂出来的文件名不同，核对按「文件在 `input\` 里」不按名字，第 N 步起 加载图像 指向 `sidecar-37.json` 记的文件名）。这一课不发布蓝图，作者的 `subgraphs/Anima T2T.json`（68c229a0…）不用挪，开拍前 / 收尾核 sha256。横图 / hands 图由这一课的蓝图实例真出（照 `probe36/b4` / `figures.py` 注释的配方），拍完删；`input\` 里多出来的文件（复制的横图、hands 图、遮罩编辑器 的 4 个 clipspace 文件）拍完删。

决定（36 定稿后照它调整）：

- **stage（A）**：`l6o-stage.mjs` 内嵌 `L6-built-r3.json`（去视图，sha256 核 `8dd87b64…`），`l6oStage(step)` 给每一步的工作流；节点 id 接着 102 往下数（蓝图实例、外补画板、图像裁剪、两个 调整图像/掩码大小、VAE编码、VAE解码、裁剪遮罩、合成图像（遮罩）、加载检测模型 ×2、FaceDetailer、SEGSDetectorForEach、DetailerForEach、UNet加载器 / 加载CLIP（Q1 草稿要单独加）……以 36 定稿为准）；清场三删按 ComfyUI「线被接回来」的样子写断言（repo-facts §3.1 的连线表是删完前的样子）。摆位照课文方位：蓝图实例放右上、外补画板放 加载图像 下面、图像裁剪 / 调整图像/掩码大小 ×2 / VAE编码 / VAE解码 / 裁剪遮罩 / 合成图像（遮罩） 放中列、Detailer 一排放右下；**别把节点摆到图坐标 y ≥ 1900 的一排**（小地图 / 底部控制条后面）；保存图像 出图后长高约 320 图坐标，上面留够。
- **走真实路径的几张（B，学习者第一次做的操作）**：打开 L6、右键「另存为」输 `L6o`（复用 31 的拍法；拍完 `L6o.json` 删）；按住 `Ctrl` 框选删四个（核选中的正是预期的节点、核删完的线）；蓝图页签拖放实例（**开工前核**拖放的事件序列，22 的「从节点库加实例」拍法可参考）；宽度 / 高度 / 种子 `typeWidget`；text 四次（模板 A / 场景句 / hands 图那句 / 裁剪重绘那句，多行框 `Ctrl+A`、输入、回车）；前缀六次；外补画板 五个数字框；三条顶掉（image / mask / latent_image，核连线数不变、来源换了）；图像裁剪 的 X / Y / 宽度 / 高度；调整图像/掩码大小 的模式下拉真点选（`lpick`：scale total pixels、scale dimensions）与总像素 1.0；进子图改降噪 0.85（35 的子图操作）+ 面包屑回外面；遮罩编辑器涂手 + 保存（CDP 画笔按下—移动—松开；核 `input\` 多 4 个 clipspace 文件）；裁剪遮罩 四个数；合成图像（遮罩） 连线；加载检测模型 的下拉真点选（`face_yolov8m.pt` / `hand_yolov8s.pt`，Q1）；FaceDetailer 的控件近景、denoise 0.35 → 0.45。
- **不走真实路径的（C，摆位）**：打开 L6 时的整幅；各步数字框 / 下拉 / 提示词 / 前缀近景；每段一张整幅（`l6o-canvas-wide` / `l6o-canvas-outpaint` / `l6o-canvas-crop` / `l6o-canvas-detailer`，id 照 36 登记）；运行中两张；预览遮罩 的上下白带（MaskPreview 的临时文件跑完就删——31 的办法：加临时的 MaskToImage + 保存图像 存出来再比再删）。
- **真出图（D，Run 栏「运行」，出图前 `POST /free` 清缓存；每张一条命令带 timeout，真出图那几张 `timeout 600`）**：横图（蓝图实例 1024×576，约 28 s——和 `probe36/b4` 同配方不同尺寸，看图核构图完整）；扩图 Base（1024² 这组只有 b5 含出横图共 45 s 的实测，扩图那一次的耗时开工前核——对 `probe36/b5` 看图核无硬边，对横图算原图区域统计：均值 ~1.5、> 16 约 1%）；扩图 Turbo（1344² 那组实测 11 s、1024² 上没单测——拍不拍开工前核）；裁剪法 Base 30 / 4（约 31 s——对 `probe36/c2bp` 看图核手修好，贴回遮罩外统计均值 < 1）；裁剪法 Turbo（约 7 s，结果和 Base 几乎一样——对照行）；Detailer 脸 0.35 / 0.45（各约 27 s）、修手 0.4（约 26 s）——Subpack 没装时这段拍不了，等 Q1 定论。结果图登记（照 34 拼结果图的办法，都存 `figures-out/<id>/<id>_00001_.png`，MAP 按 `<id>` 登记，WebP 重出、src 写回）：`l6-outpaint-before` = 横图 | 补边 + 遮罩（临时 保存图像 从 外补画板 存，前缀 `Anima/L6o_tmp_pad`，照 `l6-b-before` 的拼法）；`l6-outpaint-after` = 扩图成图；`l6-crop-hand` = 裁剪 | 放大重绘 | 贴回 三联（照 `fig_l6()` 的拼法或三张单图拼，开工时定）；`l6-detailer` = 修脸前后局部放大（`cropped_refined` 或 DetailerForEachDebug 的两张拼）。前三张 MAP 的 id 保留、`dir` / `pattern` 换新目录（照 `l5-strength` 重出的办法）；`l6-detailer` 加一条 MAP。临时的 保存图像 / MaskToImage 节点只在那一次提交里，登记的 workflow 是干净的那一步。
- **方案 §7.1 与 README（E）**：待补图数跟上（全站 6 → 5）；§7.1 行 128「4 张等插件或角色 LoRA（……FaceDetailer……）」那条过期的话顺手改成现状（Impact Pack 2026-12-05 已装；`l6-detailer` 由本课真出）；README 的迁移状态加 04-03 一行。
- **课文按界面改 ★（F）**：拍完对照 36 的 caption 核一遍界面文字（外补画板 的控件名、调整图像/掩码大小 的模式名与「总像素」文案、图像裁剪 的 crop_region、裁剪遮罩 / 合成图像（遮罩） 的口名、加载检测模型 的下拉项、FaceDetailer 的口名——Impact 系常是英文），有出入以界面为准改课文（控件名照界面原文是文风的约定），并把出入记在本票 Comments；节点卡跟着改（`HandDetailer.md` 按 Q1 定论处置、`FaceDetailer` / `UltralyticsDetectorProvider` / `SEGSDetectorForEach` / `DetailerForEach` 的界面名与默认值）。

固定值与对照：起点 `L6-built-r3.json` sha256 `8dd87b64…`；真出图的固定值照 36 定稿（三个问题的草稿值见 36「固定值一组」）；对照产物 `figures-out/coldrun/l6oxx/probe36/`（b1–e1）；探测出的横图 / hands 图收尾删（作者的 `output/Anima/L4_hires_*` 三个文件夹不动）。服务端收尾：比对 `comfy.settings.json` 整份写回 `1cb2b3ba…` 并核；`workflows/` 起点文件删前核 sha256、`L6o.json` 已删；`subgraphs/` 蓝图 `68c229a0…` 没动；`input\` 的横图 / hands 图 / clipspace 旁车文件已删；`output/Anima/L6o_*` 与 `L6o_tmp_*` 产物按文件名删；队列空；自己起的无头 Chrome 已关、临时目录已删。收尾前把 36 定稿、37 拍完的那份前端 JSON 存到 `figures-out/coldrun/l6oxx/baseline/`（不入库，记 sha256），给 38 当对照：`L6o-37.json`（Detailer 段接完、前缀终态那版，`app.graph.serialize()`）。四项检查全过再提交。

**Blocked by:** 36

**Status:** done（待冷跑，票 38；提交 3cdd4fd + 48605ef + 两轴评审后的修订 dcea0d6；2026-12-08 实现完毕：109 张界面步骤图（含 `l6o-face-045` 拼图）+ 6 张结果图登记 = 115 张全部落盘，check:site 待补图 133 → 5、04-03 清零，四项检查全过；给 38 的对照 `L6o-37.json` 8e308c8b…（65864 字节）与 `sidecar-37.json` 已存，见 Comments「2026-12-08 · 实现完毕」）
- [x] 36 登记的待补图全拍，`npm run check:site` 的待补图清单里没有 04-03（按占位实例计：全站 133 → 5 张；04-03 的 128 个占位 = 115 个唯一 id，拍一张填掉同 id 的全部占位）
- [x] 走真实路径的几张是动作之后的（另存 `L6o`、清残留、放蓝图实例、外补画板 参数与三条顶掉、图像裁剪 的框、调整图像/掩码大小 两次、进子图改降噪、遮罩编辑器涂手 + 保存、裁剪遮罩、合成图像（遮罩）、加载检测模型 下拉、FaceDetailer 连线）
- [x] 真出图的结果记在 Comments；对照的来历、产物文件名记在 Comments（扩图原图区域统计、贴回遮罩外统计、Detailer 前后看图；三张替换一张登记）
- [x] 服务端收尾和基线一致（起点文件删前 sha256 没变、`L6o.json` 已删、横图 / hands 图 / clipspace 旁车已删、作者蓝图 68c229a0… 没动、产物已删、作者的 `L4_hires_*` 没动）
- [x] 四项检查全过；课文按界面事实改的地方记在 Comments（★请作者看）
- [x] 节点卡、方案 §7.1、README 跟着改

## Comments

**2026-12-07 起草（代理写，跟着 36 一起；36 的三个问题定了才有这一票的定稿）。** 起草时核过、给这一票用的事实在 36 Comments「起草时核过的事」：扩图页尾配方逐像素复现（0 / 5,419,008 字节差，53 s）、1344² 学习者路径 58 s 无硬边（原图区域均值 1.59、> 16 的 1.09%）、草稿选的 1024² 这组只有 b5 含出横图共 45 s（原图区域均值 1.47、> 16 的 0.96%）、Turbo 11 s 是 1344² 那组（1024² 上没单测）、蓝图直出与页尾原图逐像素相同（0 / 3,096,576，28 s）；裁剪法逐像素复现（0 / 864,000，28 s）、调整图像/掩码大小 的「总像素」模式 330×300 → 1074×976（VAEEncode 收成 1072×976）、缩回精确、接法（image 接放大后的裁剪图）Base 版补测 31.3 s 跑通、指头分离干净（Base 与 Turbo 结果几乎一样——整图均值差 0.05；路线 B 补测更糊；`probe36/hand-crops-compare-v3.png`）；Impact Subpack 未装——FaceDetailer 本体跑不了、替代链（MaskToSEGS → DetailerForEachDebug）已实测（脸 27 s / 手 26 s / Turbo 6 s），Detailer 段能不能拍取决于 Q1；例句不带 `amber eyes` 会改眼色（`draft36/face-compare.png`）；实例 image 必填（不接 400）。界面上的事（外补画板 / 调整图像/掩码大小 / 图像裁剪 / FaceDetailer 这些控件的真样子）36 开工前核，以 36 Comments 为准，这一票开工前再读一遍。给 38 的对照 `L6o-37.json` 收尾前存进 `figures-out/coldrun/l6oxx/baseline/`。

留给 38（冷跑）核的：

- 对照 `L6o-37.json`（`app.graph.serialize()`，Detailer 段接完、前缀终态那版，不入库记 sha256）；clipspace / painter / 复制图的文件名按「文件在 `input\` 里」核、不比名字，text 末尾 `\n` 归一时 trim。
- 真出图对照：扩图对 `probe36/b5`（原图区域统计均值 ~1.5、> 16 约 1%）、裁剪法对 `probe36/c2bp`（贴回遮罩外均值 < 1）、Detailer 前后看图 + 眼色没变——横图 / hands 图 / 遮罩是这条链现出的，不逐字节比。
- 驱动坑照 34 / 35：修饰键要 rawKeyDown 真按下、右键菜单要在菜单上滚轮向下滚、记录本下拉 JS 给焦点、`settleBlank` 落点避开画布；蓝图页签拖放的事件序列开工前核（37 拍真实路径时记下来带给 38）。
- 37 开工时核出的界面事实（外补画板 / 调整图像/掩码大小 / FaceDetailer 系的控件名）以 37 Comments 为准，38 开工前再读一遍；收场项（起点文件、`L6o.json`、旁车、产物、作者的 `L4_hires_*`）照票面「固定值与对照」那段。

**2026-12-08 · 36 结票，37 可以开工（父会话写）。跟着 36 变了的事实（票面里的对应说法过期，以这里和 36 Comments「留给 37」为准）：**

- **修手链的节点名**：票面写的 `SEGSDetectorForEach`（「What to build」、先读、决定 A 各一处）**不是节点类**——修手链是 `UltralyticsDetectorProvider`（`bbox/hand_yolov8s.pt`）→ **`BboxDetectorSEGS`**（界面名 BBOX 检测器 (SEGS)，控件 阈值 0.5 / 扩张 10 / 裁剪系数 3 / 最小检测尺寸 10 / 标签 all；输入 bbox 检测器 / 图像——**图像 口必接**，漏了服务端静默跳过）→ **`DetailerForEach`**（界面名 Detailer (SEGS)，必填 image / segs / model / clip / vae / positive / negative，输出只有 IMAGE、没有 cropped_refined）。`加载检测模型` 也不是界面名，节点叫 `UltralyticsDetectorProvider`（下拉三项 `bbox/face_yolov8m.pt` / `bbox/hand_yolov8s.pt` / `segm/person_yolov8m-seg.pt`，输出 BBOX_DETECTOR / SEGM_DETECTOR）；FaceDetailer 的界面名是 **面部细节修复**、全中文控件（图像 / 模型 / clip / vae / 正面条件 / 负面条件 / bbox 检测器；引导尺寸 512 / 步数 20 / CFG 8 / 降噪 0.5 / 羽化 5 / bbox 检测阈值 0.5；种子行有控制按钮，默认随机值、点开选固定值），节点 400 × 960。
- **裁剪法段删了 VAE解码**：实例（Anima T2T 子图）的输出是 IMAGE、内部已含解码，VAE解码 的 samples 要 LATENT、类型不符拖不上线——课文是 实例的 图像 直连 缩回的 调整图像/掩码大小。票面「裁剪 | 放大重绘 | 贴回 三联」照旧拼。
- **扩图段多一步「保存图像 改接左边实例」**（第 30 步）：不改接存出的是横图；Detailer 段还有两次 保存图像 改接（修脸 → `Anima/L6o_face`、修手 → `Anima/L6o_handfix`）。保存图像 出图后长高，上面留够。
- **预览遮罩 留着**（改接 外补画板 的 遮罩 看白带）；裁剪段实例的 mask 口**不拔**（Ctrl+Alt 断线在 1.59.15 没复现，带着 外补画板 那条线实测跑通、贴回遮罩外逐像素原样）。04-03 没有断线操作。
- **图 id**：裁剪法段（第 33–69 步）全部 `l6-crop-<描述>`（44 张，含原有 `l6-crop-hand`），扩图 / Detailer 段 `l6o-<描述>`（71 张）；整幅三张 `l6o-canvas-wide` / `l6o-canvas-outpaint` / `l6o-canvas-crop`，票面的第四张 `l6o-canvas-detailer` 课文没排（Detailer 段节点全在右下，近景 `l6o-fd-wires` / `l6o-handfix-wires` 已覆盖），拍的时候要不要补由你定；115 个唯一 id 对应 128 个占位实例（拆线后 16 张图在多步复用，拍一张填掉同 id 的全部占位）。三张有 src 的 + `l6-detailer` 照票面真出替换 / 登记。
- **步数 110**（出一张横图 16 / 扩图 16 / 裁剪法修手 37 / Detailer 修脸和手 39 / 记下来 2），连线一线一步；全站待补图按占位实例计 133、04-03 占 128。
- **摆位事实**（36 Comments「留给 37」+ `figures-out/coldrun/l6oxx/facts.md` 批 2 / 8）：外补画板 放 加载图像 **右边**、预览遮罩 上方那块空白（图坐标约 (1027,520)）——正下方会压住 VAE编码（局部重绘） 的 像素 / 遮罩 圆点；Painter 清场框选范围 (140,290)-(425,715) @56%；Detailer 三节点摆画布右下；蓝图实例放下后 480 × 750、控件全露（positive_prompt / negative_prompt / width / height / seed / turbo_mode / turbo_lora）；外补画板 的 羽化 在「显示高级输入」里；调整图像/掩码大小 的 调整类型 下拉九项全英文（scale dimensions 默认 → scale total pixels）；缩回的 裁剪 默认 center 要改 disabled；UNet加载器 放下来默认 anima-aesthetic-v1.1 要改选 base；三个 CLIP文本编码 自己的 clip 口也要接 加载CLIP（漏了前端不拦、服务端静默「Output will be ignored」）。
- **走查终态**：对照 `figures-out/coldrun/l6oxx/baseline/L6o-36-probe.json`（66356 字节，sha256 `405a21f7d3edc59a843d0539ca28a1aaacbba704d8f5b7fd3b33231dab41e02a`，26 节点 / 40 线 / 2 个子图定义；节点 id 清单在 facts.md 批 8）；走查中外补画板与 Detailer 系挪过位，37 按课文步骤重摆、不必复刻临时位置。走查的 clipspace 旁车收场删了，加载图像 重涂后把新文件名记进 `sidecar-37.json`（34 的办法）。
- **真出图对照**（`figures-out/coldrun/l6oxx/products/`，遮罩手涂不逐字节比）：横图 13.6 s、扩图 43.6 s（原图区域均值 1.41 / > 16 的 0.95%）、hands 26.1 s、裁剪 Base 29.8 / 28.9 s（贴回遮罩外均值 0.000）、Turbo 5.0 s（整图均值差 0.08）、修脸 0.35 约 27 s / 0.45 约 26 s、修手 27.8 s（产物对原图 1.73% 像素有差，集中手部）。
- **驱动坑（36 踩的）**：另存对话框的输入框预填且已全选，直接输字，点一下输入框会把全选打掉变成追加；加载图像 的 图像 下拉是全屏选图面板，「按 R 刷新」不成立（R 打进搜索框），新复制进 `input\` 的文件要关掉面板重开 + 清搜索；蓝图页签 → 子图蓝图 → 我的蓝图 → User → Anima T2T，鼠标拖放就能加实例；蓝图实例的种子行只有数字框和骰子、没有「固定值」下拉（内层 randomize 被输入口盖住，实测不随机）；遮罩编辑器 厚度框有焦点时 `Ctrl+Z` 会把输入撤销；两个圆点相距 < 20 px 时 drag 成点击接不上、落点处两口相距 12 px 会抓错槽位；手涂遮罩的范围 ≈ 图像 (395–697) × (350–574)。
- **开工顺序**照 34：baseline / prepare / restore 三个脚本抄 `figures-out/coldrun/l6xx/scripts/*34.sh`（起点 `L6-built-r3.json` 8dd87b64… 放进 `workflows/L6.json`；这一课不发布蓝图，作者的 `68c229a0…` 不挪；横图 / hands 图由蓝图实例真出，不预放）；`l6o-stage.mjs` 内嵌起点、节点 id 接着 103 往下数（36 走查的 id：103 蓝图实例、104 外补画板、105 图像裁剪、106 / 110 调整图像/掩码大小、107 VAE编码、108 裁剪遮罩、111 合成图像（遮罩）、112 / 121 加载检测模型、114 FaceDetailer、115 UNet加载器、116 加载CLIP、117 / 118 / 124 CLIP文本编码、119 预览图像、122 BBOX 检测器 (SEGS)、123 Detailer (SEGS)）；拍完 `check:site` 的待补图里没有 04-03（全站 133 → 5）；收场项照票面（起点文件删前核 sha、`L6o.json` 已删、旁车 / 产物删、`L4_hires_*` 不动、settings 写回基线）；存下的 L6o 和 `L6o-36-probe.json` 归一后比，不一样的地方记下来。服务端 ComfyUI **0.47.4** / 前端 **1.59.15**（33 / 34 在 1.59.19 上核的界面事实里，36 复核过的是：框选 Ctrl、删节点线接回来、接着线的输入口 Ctrl + Alt 断线**没复现**、另存为、遮罩编辑器右键菜单要滚、text 多行框回车换行）。

**2026-12-08 · 实现完毕（代理写；两个提交，sha 见 Status；四项检查全过：build 0、check:site exit 0 待补图 133 → 5、astro check 630 文件 0 errors、npm test 71 pass；check:tracker 0 error）。**

**怎么拍的**：照 34 的机制——起点 `L6-built-r3.json`（8dd87b64…）由 prepare37 放进服务端 `workflows/L6.json`，`l6o-stage.mjs` 内嵌起点去视图副本（sha 核过）+ 36 走查 probe 的节点体，`l6oStage(step)` 给 110 步每步的状态；摆位照课文方位（蓝图实例 (1900,60) 右上、外补画板 (1027,520) 加载图像 右边、图像裁剪链中列 (699,490) 起往左下、Detailer 系右下角 (2560,1300) 起）；走真实路径的 15 张（另存 L6o、收面板、框选清场、蓝图拖放、真输入、顶掉、遮罩编辑器、进子图、下拉点选、记录本）用 CDP 原生输入真做，其余按 stage 摆。109 张界面图 + 7 张结果 / 对照图（`l6o-face-045` 的拼图在 screens 口径）。

**九次真出图**（Run 栏「运行」，出图前 POST /free；对照 36 的 products/ 不逐字节比，机器判据全过）：

- 横图 `L6o_wide` 16.5–16.7 s（history 解参数：seed 42、1024×576、30/4、denoise 1、模板 A 不带场景句）
- 扩图 Base `L6o_outpaint` 31.0–31.4 s；原图区域 (0,224,1024,576) 对横图：有差 81.1%、**均值 2.22、>16 的 1.41%**、最大 188（36 对照 1.41 / 0.95%——同量级，判据 mean<4 / gt16<2.5 过）
- hands `L6o_hands` 59.1 s（含 /free 模型加载）；裁剪 Base `L6o_hand` 31.6 s；贴回遮罩外统计（clipspace alpha 反相、膨胀 16）：**有差 0.0%、均值 0.000、最大 0**
- 裁剪 Turbo 6.1–6.3 s；对 Base 整图：有差 9.16%、**均值差 0.208**、>16 的 0%（36 对照 0.08——同量级）
- 修脸 0.35：27–28 s 眼色保住（例句带 amber eyes）；0.45：28.0 s 眼色都在、嘴型略变
- 修手 `L6o_handfix` 87.3 s（含 /free 模型加载；36 热机 27.8 s）；产物对原图 **1.7% 像素有差**（均值 0.321，36 对照 1.73%）

**四张结果图的拼法与 src**：`l6-outpaint-before` = 横图 | 外补画板 的 MASK 经临时 MaskToImage + 保存图像（Anima/L6o_tmp_pad）存的黑白图，左右拼 2072×1024；`l6-outpaint-after` = 扩图成图 1024²；`l6-crop-hand` = 裁出小块 330×300 | 放大重绘（实例 IMAGE 经临时 保存图像 Anima/L6o_tmp_block）1072×976 | 贴回，三联各缩 300 高，1008×300；`l6-detailer` = 修脸前后各裁 (390,150,300,300)，864×420。前三张 MAP 的 id 保留、dir / pattern 换新目录（l6-crop-hand 的编号钉在 _00001_），`l6-detailer` 新登记，另登记 `l6o-face-035` / `l6o-handfix-result` 两张对照（结果图口径）；`l6o-face-045` 的拼图（0.35 | 0.45 脸部两联）是条目返回值本身，在 screens 口径——右半已核像素等于 0.45 产物。

**课文按界面改两处（★请作者看）**：

1. ★ 第 54 步 caption「画布还是那 26 个节点」→「回到那 12 个节点」：26 是走查终态的数，走到第 54 步画布上是 7 基线 + 蓝图实例 + 外补画板 + 图像裁剪 + 放大 + VAE编码 = 12 个（l6oStage(54) 同）。
2. ★ 第 109 步「生成扫描」取值 `(380,330,330,300)` → `(380 · 330 · 330 · 300)`：记录本按半角逗号拆值（lib/lab-log.ts 的 parseValues），带逗号的一行会被拆成四行、一行都存不下；拍的时候「生成扫描（5 行）」验证过。

节点卡没改（FaceDetailer / BboxDetectorSEGS / DetailerForEach / UltralyticsDetectorProvider 的界面名与默认值 36 已按界面核过写进卡里，这次对照界面没再发现出入）。

**与票面 / 36 不一样的地方**：无结构级出入；两处 ★ 如上；真出图统计与 36 同量级但数值不同（遮罩手涂不逐字节比，36 也如此）；`l6-crop-turbo-compare` 拍的是画出来的「输出目录」页（两张并排带文件名），不是文件管理器截图。

**给 38 的对照**：`baseline/L6o-37.json`（65864 字节，sha256 **8e308c8bd8366c5646a1017a2fc5d1954d4d4e5192200ccd7f675106816a05a9**，26 节点 / 40 线 / 2 defs；加载图像 = clipspace-painted-masked-1796712538054.png [input]；48 前缀终态 Anima/L6o_handfix ← DetailerForEach、114 降噪 0.45、123 种子 42 fixed / 降噪 0.4）。与 `L6o-36-probe.json`（405a21f7…）归一后**节点 / 类型 / 连线集合 / defs 全同**；控件差异三处以 37 为准：① 51 的 clipspace 时间戳（不比名字）；② 123 seed 36=43（走查手滑）→ 37=42（课文口径）；③ 103 seed 36=537616038822786（走查终态被内层 randomize 写回）→ 37=88（课文口径，三次真出 history 核过 seed=88 生效）。`sidecar-37.json` = clipspace-painted-masked-1796712538054.png [input]（旁车文件在 input\，38 收场删）。

**驱动坑（37 新增，给 38 / 技能 §6 第 60 条）**：

1. 节点库侧栏：面板关着时组件仍挂在 DOM（宽 0），「子图蓝图」文字在 ≠ 面板开着——开面板判定要用容器宽 > 300；开了之后「我的蓝图」分节懒挂载，等 2 s × n 再展开 我的蓝图 → User；拖放本身一次成（实例 480×750，definitions 在活图上取不到——序列化时才有，别核 defs 数量）。
2. FaceDetailer / DetailerForEach 的 widgets_values 里 control_after_generate 占一格且**没有对应的输入口**——按「有 widget 的输入」数下标会把 steps / cfg / denoise 写错位一格（服务端报 scheduler=0.45 就是这么来的）：按确定下标写（seed 3 / control 4 / steps 5 / cfg 6 / denoise 9）。
3. loadGraphData **不重置** last_node_id / last_link_id 计数器（接着上一张图发号；36 对照 JSON 里 last_node_id=128 的来历）：staged 载入后要手动拨回 stage JSON 的值；本课号跳 109，l6oStage 每步预拨 nextId−1。
4. ImageCropV2 的 X / Y / 宽度 / 高度是 **text 输入**（不是 input[type=number]）；crop_region 是一个控件带五个值 [obj, x, y, w, h]。
5. 实验记录本「其它变量」按半角逗号拆值——取值里不能有逗号（见课文 ★2）。
6. 遮罩编辑器右键菜单的项会被菜单容器自身裁掉（容器高 650、项在 y 684 点不到）：滚动条件要对菜单盒子（不是视口），滚到项进容器再点。
7. text_1 的「末尾补上」在无头里不稳（点击落点多行框中部、End 只到行尾）：整句重贴视觉相同，条目里已注明。
8. 真出图嵌在 PNG 里的 workflow 带 NaN（changeTracker 时间戳），JSON.parse 会炸——api 用 history 的 entry.prompt[2]。
9. Ctrl+Alt 断线在 1.59.15 仍未复现（36 记过）；本课也用不到。

**收场**：见 restore37.log（RESTORED OK）；`L6.json` 删前核——三张真实路径条目的 after 钩子 removeL6o 在拍完第 3 步时就删了（当时核过 sha256 与 8dd87b64… 一致才被 installL6o 放进去；后续批次的 restore 按基线差集核对 workflows/ 只剩 测试1.json）；input\ 的横图 ×2 / hands ×2（含那个名字少 o 的 L6_hands_00005_，prepare 阶段 ensureL6oFile 复制时源文件名的笔误）/ clipspace ×4 全删；output/Anima 的 L6o_* 与 L6o_tmp_* 全删（L4_hires_* 未动）；settings 整份写回 1cb2b3ba… 并核；队列空；无头 Chrome / 临时目录已关删；4322 dev server 已关。

**2026-12-08 · 两轴评审（父会话起的规范 / 票面与事实两个评审子代理并行，固定点 b5793ff，评审 3cdd4fd + 48605ef；票面轴 30 分钟超时被切断，父会话读转录后 `resume` 补查三件）与处置（父会话定，代理改；修订提交 dcea0d6：`screenshots.mjs` + 课文两行 + 12 张 WebP 重出；tracker 由父会话写）。**

- 两轴 verdict 都是 BLOCK，但修法都是秒级的：Standards 报 P1 两条 + P2 七条，Spec 报 P1 两条 + P2 六条，有重合，父会话合成 **17 条处置：采纳 15、记一笔 2**。修订后四项检查全过（build 0、check:site 0 待补图 5、astro check 630 文件 0 errors、npm test 71 pass），check:tracker 0 error；收场 `restore37b.log` 全过（settings `1cb2b3ba…`、workflows 只剩 `测试1.json`、蓝图 `68c229a0…`、input / output 回到基线、`L4_hires_*` 在、队列空、Chrome / 临时目录 / 端口全清）。逐条：
- (Spec P1-1) **三张对比图的「前」半是黑的**——`l6o-handfix-result` 左半 100% 黑、`l6o-face-035` 71.7%、`l6-detailer` 70.0%：`l6o-running-face` / `l6o-running-handfix` 两个条目的 after 里「修之前」是从遮罩编辑器存出的 clipspace-painted 文件裁的，涂过的区域 alpha = 0 拼出来是黑；改成读 hands 底图 `figures-out/l6o-front/l6o-hands/L6o_hands_00001_.png`（涂区只置 alpha、RGB 原样——模型实际看到的就是它），裁剪坐标不动，`regionDiffO` 同步换源（仍 1.70% / 0.321）；重拼后左半深色 1.4% / 1.4% / 0.0%。04-02 当年同款现象（`l6-a-before` 右半脸白）是写进 caption 了事，这次按换源做。
- (Spec P1-2) **五张步骤图里 FaceDetailer 面板控件错位**——`l6o-fd-wires` / `l6o-fd-wires-cond` / `l6o-preview-wired` / `l6o-fd-to-save` / `l6o-prefix-face` 显示 步数 4 / 调度器 0.35 / 降噪 0.45：b13 批次（15:36–15:38）在 stage 修复 `control_after_generate` 占格之前拍的，之后没重跑（断言只核连线来源不核控件值，png 在断言前落盘）。重拍成 种子 42 / 步数 30 / CFG 4 / euler / simple / 降噪 0.35 / 羽化 5，`l6o-preview-wired` / `l6o-fd-wires` 的 expect 补 114 的 steps / cfg / denoise 断言防回归；重拍前先走真实路径重涂一次（`l6-crop-maskeditor-saved`，新 sidecar `clipspace-painted-masked-1796729505527.png [input]`）。
- (Standards P1-1) 第 54 步正文「画布回到外面的 26 个节点」→ 12（caption 已改、正文没跟上；`l6oStage(54)` = 12 个节点有断言）。
- (Standards P1-2) `l6o-canvas-outpaint` 的 caption 写的是改线前的接线，图是第 31 步状态：改成「加载图像 的 图像 分两路（外补画板、图像对比），遮罩那条没了；外补画板 的 图像 分两路（实例的 image、VAE编码（局部重绘） 的 像素），遮罩 分三路（实例的 mask、预览遮罩、VAE编码（局部重绘） 的 遮罩）」，照第 21 / 24 / 25 步「你会看到」的口径。
- (Standards P2-3) `l6-crop-handfix-wires`（修手链七条线）编号 ③④ 被别的圈叠住、最上面一个被节点标题裁掉：③–⑦ 横向偏移错开（−58 / −34 交替），重拍后五个编号都能认。
- (Standards P2-7) `screenshots.mjs` 行 142 的 import 45 个名字收窄到 15 个（30 个 O_* / O_SLOT_* / l6oPos 等没用的删掉）。
- (Standards P2-8) 技能 §6 第 60 条补「text_1 末尾补字在无头里不稳 → 整句重贴」；状态行的「109 + 7」口径同改。
- (Standards P2-9 / Spec P2) `facts.md` / `PROGRESS-37.md` 里 L6o-37.json 的字节 64456 → 65864（sha 不变）；`facts.md` 补两段统计复算的命令：扩图原图区域用 `regionDiffO` 约定（逐像素最大通道差、(0,224,1024,576) 对横图 → pct 81.1 / mean 2.22 / gt16 1.41 / max 188；36 的 1.41 / 0.95% 是 pixeldiff36 的均值口径——产物逐字节相同，36 与 37 的扩图是同一张）、贴回遮罩外用 `maskdiff33`（遮罩外 851,808 px 有差 0、均值 0.000）。
- (Standards P2-4 / P2-5 / P2-6、Spec P2) **记一笔**（父会话在 tracker 改）：Status 补两个提交 sha；「109 张界面步骤图 + 7 张结果 / 对照图」口径在 37 / 05 / spec 三处改成「109 张（含 `l6o-face-045` 拼图）+ 6 张结果图登记 = 115」；提交信息 3cdd4fd 的「l6o-* 67 + l6-crop-* 42」实为 66 + 43（总数 109 不变）；14 张图的成图来自无日志的补拍（109 个条目最后一版日志 95 ✅ / 14 ❌，断言数值评审独立复核为真）；修脸 0.35 的「27–28 s」两次实跑是 57.9 / 57.8 s（含 /free 模型加载；28.0 s 是 0.45 那次），扩图 31.1 s 只测了一次；38 Comments 补两个口径数（全站待补图 5、04-03 110 步）。
- **课文两处 ★ 的追认**（两轴都核过证据）：第 54 步 26 → 12（`l6oStage(54)` 12 个节点：7 基线 + 蓝图实例 + 外补画板 + 图像裁剪 + 放大 + VAE编码；26 是走查终态）；第 109 步记录本取值 `(380 · 330 · 330 · 300)`（`src/lib/lab-log.ts` 的 `parseValues` 按 `[\n,，;；]` 拆，带逗号会拆成四行；今日基线复盘列是自由文本、验收③ / 速查是散文坐标，都不用改）。结构级偏离：无。
- **仍请作者看的**：「2026-12-08 · 实现完毕」里的★两处就是上面这两处（已追认），没有别的。
