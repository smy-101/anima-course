# 38: 冷跑——04-03 并修订到零（机器冷跑结票，作者冷跑并入统一冷跑）

**What to build:** 机器从打开 Comfy Desktop 起、只看着站点把 `04-03` 的步骤做一遍（起点是学习者 04-02 课尾存下的 L6；不重做前几课），凡是停下来找东西、翻别页、猜按钮、做的和「你会看到」不一样的地方都记下来；代理按记录修订文字、图，再冷跑，直到一次完整冷跑零记录，并且照做出来的产物和课文里的参照是同一个结果（横图 / hands 图是这条链现出的，**不逐字节比**：扩图——原图区域像素统计 + 无硬边看图核；裁剪法——贴回遮罩外统计 + 贴回坐标从 history 解；Detailer——修脸前后对比 + 眼色没变，看图核）。按 2026-12-01 定的口径（05 Comments「2026-12-01 · 11 结票」），本票以机器冷跑结票，Status 标「待统一冷跑」；作者不逐课冷跑，只有作者 Desktop 上才看得到的事写进「留给统一冷跑的」，由终票带过去。这一课的冷跑顺带定 36 / 37 留下的事。

先读：`GLOSSARY.md`（冷跑）、`.scratch/handholding/spec.md`、票 35 全文含 Comments（机器冷跑的办法、记录格式、「留给统一冷跑的」九条、驱动坑：修饰键要 rawKeyDown 真按下、右键菜单要在菜单上滚轮向下滚、记录本的「生成扫描」原生 `<select>` 不要用 CDP 点（`lpick` 改 JS 给焦点）、`Ctrl+S` 存的 JSON 里 text 末尾带 `\n`（`compare35.mjs` 归一时 trim））、`figures-out/coldrun/l6xx/` 的 `driver35.mjs` / `cr35.mjs` / `compare35.mjs` / `resolve35.mjs` / `umbrella35.mjs`（照抄改 38 版）、`figures-out/coldrun/l6oxx/draft36/repo-facts.md` §3、comfyui 技能 §6 第 56 / 57 条、票 36 / 37 的「留给 38 核的」、05 Comments「2026-12-01 · 11 结票」（口径与串成链）。

要做：

- **前提（A）**：机器冷跑的状态照 11 / 14 / 17 / 20 / 23 / 26 / 29 / 32 / 35——全新配置目录，服务端设置写成「做过 00-01 到 04-02 的学习者」的样子（照 35 的 `settings-learner.json`）；**`workflows/` 里放的起点是 35 存下的 `figures-out/coldrun/l6xx/baseline/L6-built-r3.json`**（sha256 `8dd87b64…`，开跑前核；顶层 11 个节点 / 15 条线、实例 14 个输入），放进服务端当 L6，04-03 第 1 步打开它、第 2 步另存 `L6o`（另存名以 36 定稿为准）。它依赖的 clipspace / painter 文件不在，打开时 加载图像 预览显示加载失败——重涂 / 重选那套照 34 / 35（涂出来的文件名不同，核对按「文件在 `input\` 里」不按名字）。这一课不发布蓝图，作者的 `subgraphs/Anima T2T.json`（68c229a0…）不用挪，开跑前 / 收尾核 sha256。横图 / hands 图由蓝图实例在本课里真出（不预放；机器冷跑里「复制进 `input\`」那两步由脚本做，作者 Desktop 上是文件管理器——留给统一冷跑）；`comfy.settings.json` 开跑前存基线、跑完整份写回并核 sha256。跑完删起点文件（核 sha256 没变）、`L6o.json`、`input\` 里复制的横图 / hands 图 / clipspace 旁车文件和产物（`output/Anima/L6o_*` 与 `L6o_tmp_*`，按文件名删；**作者自己的 `output/Anima/L4_hires_*` 三个文件夹不动**）。0.47.3 全新配置目录前两次访问自动打开右上角的 Comfy Agent 面板，开跑时照做过前几课的学习者把它关了（26 的 `close_agent_panel`）。
- **驱动（B）**：`driver38.mjs` 照 `driver35.mjs` 抄（CDP 9494 / 命令口 9495 换端口、临时目录换 `anima-course-coldrun38`）；还缺的动作——蓝图页签拖放实例（23 的 `l3bxx/driver23.mjs` 从节点库加实例可参考；**开工前核**拖放的事件序列）、外补画板 五个数字框（`typeWidget`）、模式下拉真点选（`lpick`：调整图像/掩码大小 的 scale total pixels / scale dimensions、加载检测模型 的 face_yolov8m.pt / hand_yolov8s.pt——Q1）、进子图改降噪 0.85（35 的子图操作函数）、顶掉三条（核连线数不变、来源换了）、遮罩编辑器画笔（`stroke`）、合成图像（遮罩） 五条线、FaceDetailer 的连线（口多，CDP 拖线按 35 的「重拖一次」办法）。坑照 35：数字框点不进焦点时 `Ctrl+A` 落在画布上变成全选节点——填框前缩放 ≥ 60%、`elementFromPoint` 核那一点是控件本身；拖节点要抓标题栏正中；放节点别放到图坐标 y ≥ 1900 的一排；刚加的节点选着时它上方的工具栏会盖住下面节点的输入圆点（放完在空白处点一下）；在子图里操作时坐标按子图画布换算。`resolve38.mjs` 照 `resolve35.mjs` 从 history 顺着连线解，三次真出图都解：扩图那次——外补画板 top 224 / bottom 224 / feathering 40、实例 image / mask ← 外补画板、latent ← VAE编码（局部重绘）（grow_mask_by 6、pixels / mask ← 外补画板、vae ← 加载VAE）、strength 1.00（04-02 留 0.65，扩图那一步改回）、steps / cfg ← 开关（Base 30 / 4）、Positive 两句（模板 A + 场景句 / 负向模板）、前缀 `Anima/L6o_outpaint`；裁剪那次——图像裁剪 (380, 330, 330, 300)、调整图像/掩码大小 的 total pixels 1.0 与缩回 330×300、VAE编码 的 vae、KSampler denoise 0.85（子图内）、strength 1.00（带补丁链 0.65 / 0.5 补测无差别）、合成图像 x 380 / y 330 / resize_source false、mask ← 裁剪遮罩、前缀 `Anima/L6o_hand`；Detailer 那两次——guide_size 512、denoise 0.35 / 0.45 / 0.4、bbox 模型名、feather 5、前缀（Q1 定了才有这段）。
- **第 1 轮交互式（C）**（照 26 / 29 / 32 / 35：像学习者一样只看课文，每步「你会看到」都核，记录按步骤号），后面几轮脚本重放到一次到底。记录格式照 35 Comments。
- **修订（D）**：文字、图引用由代理改；要重拍的图按票 37 的办法；每轮改完重跑四项收尾。
- **通过标准（E）**：一次完整冷跑零记录（每步「你会看到」都核，照 35 的办法记核对项数），且照做出来的产物和参照是同一个结果——横图 `Anima/L6o_wide_00001_.png` 1024×576、构图完整（看图核）；扩图 `Anima/L6o_outpaint_00001_.png`：上下补出花枝 / 小径、无硬边（看图核），原图区域（中心 1024×576）对横图统计均值 ~1.5 / 255、> 16 约 1%（b5 的 1024² 口径）（判据存盘脚本，照 `maskdiff33.mjs` / `umbrella35.mjs` 的做法，开跑时定准数）；裁剪法 `Anima/L6o_hand_00001_.png`：手修好（看图核）、贴回遮罩外均值 < 1、x / y 从 history 解出 (380, 330)；Detailer：`Anima/L6o_face_00001_.png` 修过且眼色没变（看图核 + 前后对比）、0.35 / 0.45 两张都出、修手 0.4 一张（Q1 定了才有）。另核五件：起点文件没被改（sha256 与开跑前一致）；存下的 `L6o.json` 结构和 37 的 `L6o-37.json` 归一后 0 处不同（clipspace / painter / 复制图的文件名按文件存在核，不比名字；text 末尾 `\n` trim）；三次真出图的 history 都解得出上面的参数；记录本几行 + 一条基线记录合格；`output/Anima/` 产物文件名正常。核了记下来。
- **这一段最可能卡的地方（F，36 定稿为准）**：打开 L6 时 加载图像 预览加载失败；清 04-02 残留时把 VAE编码（局部重绘） / 加载VAE 也删了（扩图段要用）；蓝图实例放下后在面板后面；横图忘复制进 `input\`（加载图像 下拉里没有）；外补画板 的 MASK 接成 IMAGE；实例 image 空着就点「运行」（报缺输入——image 必填，b3 的 400）；补边后尺寸与「约 1 MP」对不上（Q2 定论为准）；图像裁剪 没接图就碰 比例（区域算成 16 × 16，03-05 的坑）；调整图像/掩码大小 的模式没选「总像素」；进子图改降噪忘回外面；遮罩编辑器涂完没点「保存」；裁剪遮罩 的坐标和 图像裁剪 不一致（贴回错位）；合成图像（遮罩） 的 x / y 填反；Detailer 的 bbox_detector 没接（报缺输入）；例句只写 `detailed face`（眼色变红）；Subpack 没装时 Detailer 段整段做不了（Q1）。核了记下来。
- **这台机器复现不了的事**：文件管理器里复制横图 / hands 图那两步长什么样；作者 Desktop 上 `input\` / `output\Anima\` 里有没有同名文件（这台机器的 `input\` 顶层现在连 `L0_00001_.png` 都没有，只有 `3d\` + `anima-course\`）；遮罩编辑器 / 图像裁剪 拖框在真屏幕上的手感；Detailer 在作者机器上的耗时；Subpack 在作者 Manager 里装的样子（Q1 按草稿时）。写进「留给统一冷跑的」。
- **结票口径（照 35）**：机器冷跑达到通过标准就结票，Status 写「done（…；待统一冷跑）」；结票前把只有作者 Desktop 上才看得到的事写进下面「留给统一冷跑的」小节。机器冷跑不算「够不够手把手」的最终判定，那个在统一冷跑。
- **收场前**把这一课存下的 `L6o`（写完今日基线、`Ctrl+S` 那版）存到 `figures-out/coldrun/l6oxx/baseline/L6o-built-rN.json`（不入库，记 sha256），和 37 的对照比过、不一样的地方记下来，留给 05-01（L7）起草时定要不要从它起。

**Blocked by:** 37

**Status:** ready-for-agent（2026-12-08 37 结票转来；37 拍完全部 115 张图、四项检查全过，Comments「跟着 37 变了的事实」有新对照与驱动坑）
- [ ] 冷跑记录在 Comments 里，按步骤号列出，一次冷跑一个日期小节
- [ ] 每条记录都已修订，或写明为什么不改
- [ ] 最后一次完整冷跑零记录；产物看图核 + 像素统计 + history 解参数都有结论（扩图原图区域统计、裁剪法贴回遮罩外统计与坐标、Detailer 前后对比 + 眼色）
- [ ] 36 / 37 留下的几件事有了结论，记在 Comments
- [ ] 跑完后：`comfy.settings.json` 与开跑前一致、起点文件没变且已删、`L6o.json` / 横图 / hands 图 / clipspace 旁车已删、作者蓝图 sha256 68c229a0… 没动、队列空、产物已删（作者的 `L4_hires_*` 没动）；自己起的 Chrome 已关、临时目录已删
- [ ] 四项收尾检查全过
- [ ] 「留给统一冷跑的」小节写了；Status 标「待统一冷跑」
- [ ] 收场前存下的 `L6o` 在 `figures-out/coldrun/l6oxx/baseline/`（不入库，记 sha256），和 37 的对照比过

## Comments

**2026-12-07 起草（代理写，跟着 36 / 37 一起；36 的三个问题定了才有这一票的定稿）。** 起草时核过、给这一票用的事实在 36 Comments「起草时核过的事」：扩图 1344² 学习者路径 58 s、原图区域均值 1.59 / 255；草稿选的 1024² 这组只有 b5 含出横图共 45 s、原图区域均值 1.47 / 255、> 16 的 0.96%——「没涂的地方原样」的统计口径已经跑过一遍，38 的机器判据照 b5 的 1024² 口径定准数、开跑时存盘成脚本（照 `umbrella35.mjs` 因判据没存盘被评审抓过的教训）；裁剪法复现 0 / 864,000 字节差（28 s）、贴回遮罩外均值 < 1 的口径来自 c1、坐标 (380, 330) 从 `l6-crop-hand.api.json` 可解——草稿接法的 Base 版补测 c2-base-p 31.3 s（Base 与 Turbo 结果几乎一样、strength 0.65 / 0.5 无差别，server-facts §5 补测）；实例 image 必填（不接 400）——冷跑里实例 image 空着点「运行」会报缺输入，「不对的话」要写；Detailer 段能不能跑取决于 Q1（Subpack），没装时这段的断言按 Q1 的定论删。37 拍完留下的对照 `L6o-37.json` 在 `figures-out/coldrun/l6oxx/baseline/`（收尾存，`app.graph.serialize()`）。驱动坑照 35 Comments：修饰键要 rawKeyDown 真按下、右键菜单要在菜单上滚轮向下滚、记录本下拉不要 CDP 点、text 末尾 `\n` trim、`compare35.mjs` 的归一口径照抄。

**2026-12-08 · 跟着 37 变了的事实（37 结票时写；开跑前先读 37 Comments「2026-12-08 · 实现完毕」全文）。**

- **对照换了**：`baseline/L6o-37.json`（65864 字节，sha256 **8e308c8bd8366c5646a1017a2fc5d1954d4d4e5192200ccd7f675106816a05a9**，26 节点 / 40 线 / 2 defs）——与 36 的 probe 归一后结构全同；控件以 37 为准的三处：51 的 clipspace 时间戳（1796712538054 一组，不比名字）、123 seed 42 fixed（36 走查是 43 手滑）、103 seed 88（36 终态是内层 randomize 写回的随机数——37 三次真出 history 核过 seed=88 生效，冷跑照 88）。`sidecar-37.json` = clipspace-painted-masked-1796712538054.png [input]。
- **节点号口径**：103–124 里跳过 109（36 走查的号）；l6oStage 每步把 last_node_id / last_link_id 预拨到 nextId−1——冷跑如果自己摆图，注意 loadGraphData 不重置计数器。
- **驱动坑（37 新增，开跑前读 facts.md「37 拍图批次记录」）**：节点库面板懒挂载（面板关着时文字在 DOM 里但宽 0，开面板判定用容器宽 > 300，等「我的蓝图」挂出来再展开）；FaceDetailer / DetailerForEach 的 widgets_values 里 control_after_generate 占一格且没有输入口（按输入数下标写会错位一格，服务器报 scheduler=0.45 即此）；ImageCropV2 的四个数是 text 输入、crop_region 是一个控件带五值 [obj, x, y, w, h]；实验记录本「其它变量」按半角逗号拆值（课文已改用间隔点）；遮罩编辑器右键菜单项会被菜单容器自身裁掉（滚动条件对菜单盒子）；text_1 末尾补字在无头里不稳（整句重贴）；真出图嵌 PNG 的 workflow 带 NaN（api 用 history 的 entry.prompt[2]）；app.graph.definitions 活图上取不到（拖放蓝图后别核 defs 数量）。
- **真出图对照换成 37 的数**：横图 16.7 s；扩图 Base 31.4 s、原图区域均值 2.22 / >16 的 1.41%（判据口径不变：mean<4、gt16<2.5）；hands 59.1 s（含 /free 模型加载；热机约 26 s）；裁剪 Base 31.6 s、贴回遮罩外均值 0.000；Turbo 6.2 s、对 Base 均值差 0.208（判据 <0.3）；修脸 0.35 / 0.45 约 27 s 眼色保住；修手 87.3 s（含模型加载；热机约 28 s）、对原图 1.7% 有差（判据 0.3–6%）。
- **旁车口径**：37 拍图期间的旁车（横图 ×2、hands ×2、clipspace ×4、output/Anima 的 L6o_* ×40 与 L6o_tmp_pad / L6o_tmp_block）由 37 的 restore37 删；冷跑自己再产生的一轮照票面删。名字少 o 的 `L6_hands_00005_.png` 是 37 复制进 input 时的笔误，已随 restore 删——冷跑复制时别再写错。

**父会话补（2026-12-08，37 两轴评审后）。** 两个口径数：全站待补图 **5** 张（01-03 1、02-02 2、05-04 2），04-03 清零；04-03 共 **110 步**。37 的修订 dcea0d6 重拍了 9 个条目（三张对比图换源重拼、五张 FaceDetailer 控件错位的步骤图、handfix-wires 编号、重涂一次），`L6o-37.json`（8e308c8b…）没重存、对照照旧；`sidecar-37.json` 现在指向重涂后的 `clipspace-painted-masked-1796729505527.png [input]`（文件已随 restore 删——冷跑自己重涂、按「文件在 input\ 里」核，不比名字）。课文第 54 步正文 / caption 都是 12 个节点了；`l6o-canvas-outpaint` 的 caption 是第 31 步状态的接线。冷跑核「图里的数」时以 `l6o-fd-controls` / `l6o-preview-wired`（重拍后 42 / 30 / 4 / 0.35）为准。
