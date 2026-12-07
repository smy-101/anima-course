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

**Status:** pending（等 36；2026-12-07 起草，跟着 36 一起，36 的三个问题定了才有定稿）
- [ ] 36 登记的待补图全拍，`npm run check:site` 的待补图清单里没有 04-03（全站 6 → 5 张）
- [ ] 走真实路径的几张是动作之后的（另存 `L6o`、清残留、放蓝图实例、外补画板 参数与三条顶掉、图像裁剪 的框、调整图像/掩码大小 两次、进子图改降噪、遮罩编辑器涂手 + 保存、裁剪遮罩、合成图像（遮罩）、加载检测模型 下拉、FaceDetailer 连线）
- [ ] 真出图的结果记在 Comments；对照的来历、产物文件名记在 Comments（扩图原图区域统计、贴回遮罩外统计、Detailer 前后看图；三张替换一张登记）
- [ ] 服务端收尾和基线一致（起点文件删前 sha256 没变、`L6o.json` 已删、横图 / hands 图 / clipspace 旁车已删、作者蓝图 68c229a0… 没动、产物已删、作者的 `L4_hires_*` 没动）
- [ ] 四项检查全过；课文按界面事实改的地方记在 Comments（★请作者看）
- [ ] 节点卡、方案 §7.1、README 跟着改

## Comments

**2026-12-07 起草（代理写，跟着 36 一起；36 的三个问题定了才有这一票的定稿）。** 起草时核过、给这一票用的事实在 36 Comments「起草时核过的事」：扩图页尾配方逐像素复现（0 / 5,419,008 字节差，53 s）、1344² 学习者路径 58 s 无硬边（原图区域均值 1.59、> 16 的 1.09%）、草稿选的 1024² 这组只有 b5 含出横图共 45 s（原图区域均值 1.47、> 16 的 0.96%）、Turbo 11 s 是 1344² 那组（1024² 上没单测）、蓝图直出与页尾原图逐像素相同（0 / 3,096,576，28 s）；裁剪法逐像素复现（0 / 864,000，28 s）、调整图像/掩码大小 的「总像素」模式 330×300 → 1074×976（VAEEncode 收成 1072×976）、缩回精确、接法（image 接放大后的裁剪图）Base 版补测 31.3 s 跑通、指头分离干净（Base 与 Turbo 结果几乎一样——整图均值差 0.05；路线 B 补测更糊；`probe36/hand-crops-compare-v3.png`）；Impact Subpack 未装——FaceDetailer 本体跑不了、替代链（MaskToSEGS → DetailerForEachDebug）已实测（脸 27 s / 手 26 s / Turbo 6 s），Detailer 段能不能拍取决于 Q1；例句不带 `amber eyes` 会改眼色（`draft36/face-compare.png`）；实例 image 必填（不接 400）。界面上的事（外补画板 / 调整图像/掩码大小 / 图像裁剪 / FaceDetailer 这些控件的真样子）36 开工前核，以 36 Comments 为准，这一票开工前再读一遍。给 38 的对照 `L6o-37.json` 收尾前存进 `figures-out/coldrun/l6oxx/baseline/`。

留给 38（冷跑）核的：

- 对照 `L6o-37.json`（`app.graph.serialize()`，Detailer 段接完、前缀终态那版，不入库记 sha256）；clipspace / painter / 复制图的文件名按「文件在 `input\` 里」核、不比名字，text 末尾 `\n` 归一时 trim。
- 真出图对照：扩图对 `probe36/b5`（原图区域统计均值 ~1.5、> 16 约 1%）、裁剪法对 `probe36/c2bp`（贴回遮罩外均值 < 1）、Detailer 前后看图 + 眼色没变——横图 / hands 图 / 遮罩是这条链现出的，不逐字节比。
- 驱动坑照 34 / 35：修饰键要 rawKeyDown 真按下、右键菜单要在菜单上滚轮向下滚、记录本下拉 JS 给焦点、`settleBlank` 落点避开画布；蓝图页签拖放的事件序列开工前核（37 拍真实路径时记下来带给 38）。
- 37 开工时核出的界面事实（外补画板 / 调整图像/掩码大小 / FaceDetailer 系的控件名）以 37 Comments 为准，38 开工前再读一遍；收场项（起点文件、`L6o.json`、旁车、产物、作者的 `L4_hires_*`）照票面「固定值与对照」那段。
