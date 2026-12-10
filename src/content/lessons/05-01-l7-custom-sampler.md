---
title: L7 · 拆开采样器
stage: 5
order: 1
summary: "学完你能把 K采样器 拆成零件再装回去，并给采样的前后两段挂不同模型。"
levels: [L7]
days: [12]
promptTrack: false
prerequisites:
  - 04-03-l6-outpaint
nodes:
  - KSamplerSelect
  - BasicScheduler
  - RandomNoise
  - BasicGuider
  - SamplerCustomAdvanced
  - KSamplerAdvanced
  - CFGOverride
  - SplitSigmas
  - CFGGuider
  - DisableNoise
  - ImageCompare
tags: []
deliverable: 一张“基本引导器 vs K采样器 cfg 1”的对照（逐像素相同，含耗时）；一张两段采样的图；一张分离Sigma 的图，能解释两段各自的参数与开关。
acceptance:
  - 给蓝图露了 turbo / base / positive / negative / VAE 五个口，能说出每个口接的是内层哪个节点
  - 用基本引导器 + 零件出了一张和 K采样器 cfg 1 逐像素一样的图，耗时也一样，能说出为什么不省时间
  - 用两个 K采样器（高级）做了两段采样，第一段返回剩余噪波 = enable、第二段添加噪波 = disable，能解释两段各自的参数与开关
  - 能说出开始步数 / 结束步数按“全表索引”截取与降噪不减步数的区别
  - 两段挂了不同模型（前段 Turbo + CFG 覆盖、后段 Base），和单段 Base 对照过，能说出构图和风格是前段定的
  - 用分离Sigma + 两个 自定义采样器（高级） 做出了和两段逐像素相同的图，能说出后段为什么必须用 CFG引导器
figures:
  - id: l7-basic-guider
    src: ../../assets/figures/l7-basic-guider.webp
    caption: "同 seed、cfg 1、30 步：K采样器（左）和基本引导器 + 自定义采样器（右），画面一致，标注耗时"
    group: 基本引导器
  - id: l7-two-stage
    src: ../../assets/figures/l7-two-stage.webp
    caption: "两段采样：0–15 步 Turbo LoRA + cfg 1，15–30 步 Base + cfg 4"
    group: 两段采样
  - id: l7-vs-oneshot
    src: ../../assets/figures/l7-vs-oneshot.webp
    caption: "两段采样 vs 单段 Base 30 步（同 seed）"
    group: 两段采样
  - id: l7a-canvas-opened
    src: ../../assets/figures/l7a-canvas-opened.webp
    caption: "打开的 T2T：82%，左「工作流」面板开着，画布从面板右边开始；分辨率选择器、Anima T2T、保存图像 三个节点整个露着（框出）"
  - id: l7a-panel-closed
    src: ../../assets/figures/l7a-panel-closed.webp
    caption: "「工作流」面板收起后：画布从左边图标栏旁边开始，三个节点整个露出来"
  - id: l7a-tab-l7
    src: ../../assets/figures/l7a-tab-l7.webp
    caption: "顶栏多出一个叫 L7 的标签页（框出），T2T 的标签页还在：另存会新开一张标签页，T2T 不动"
  - id: l7a-subgraph-inside
    src: ../../assets/figures/l7a-subgraph-inside.webp
    caption: "子图里面：顶栏面包屑写着 L7 / Anima T2T，17 个节点缩到 45%；最右边的输出括号整个露着，紧挨右侧面板（框出面板左缘和括号的位置）"
  - id: l7a-bracket-shifted
    src: ../../assets/figures/l7a-bracket-shifted.webp
    caption: "画布往左拖之后：输出括号整个露在右侧面板左边，括号右边空出一个节点宽（框出）；最左边 加载VAE 的 VAE 圆点还在图标栏右边"
  - id: l7a-drop-lora
    src: ../../assets/figures/l7a-drop-lora.webp
    caption: "LoRA加载器（仅模型） 右边的「模型」圆点（编号 1）拖到括号最下面的灰点上（编号 2）松手：括号里多一行 MODEL，一条紫色的线从 LoRA加载器 过来"
  - id: l7a-drop-unet
    src: ../../assets/figures/l7a-drop-unet.webp
    caption: "UNet加载器 右边的「模型」圆点（编号 1）拖到灰点上松手：括号里又多一行 MODEL_1；两条都叫 MODEL，分不清哪个是 Turbo，下面改名"
  - id: l7a-drop-positive
    src: ../../assets/figures/l7a-drop-positive.webp
    caption: "Positive 右边的「条件」圆点（编号 1）拖到灰点上松手：括号里又多一行 CONDITIONING"
  - id: l7a-drop-negative
    src: ../../assets/figures/l7a-drop-negative.webp
    caption: "Negative 右边的「条件」圆点（编号 1）拖到灰点上松手：又多一行 CONDITIONING_1；两条都叫 CONDITIONING，下面改名"
  - id: l7a-drop-vae
    src: ../../assets/figures/l7a-drop-vae.webp
    caption: "最左边 加载VAE 右边的「VAE」圆点（编号 1）拖到灰点上松手：又多一行 VAE；六行从上到下是 图像、MODEL、MODEL_1、CONDITIONING、CONDITIONING_1、VAE"
  - id: l7a-bracket-zoomed
    src: ../../assets/figures/l7a-bracket-zoomed.webp
    caption: "括号放大后：六行的字看得清，每行左边一个圆点，最下面还有一个灰色的小圆点（空位）"
  - id: l7a-rename-dialog
    src: ../../assets/figures/l7a-rename-dialog.webp
    caption: "双击 MODEL 那几个字弹出的 Slot name 小框：输入框里的 MODEL 已全选（框出）；小框贴着右侧面板，OK 被面板挡住，直接输名字回车"
  - id: l7a-rename-turbo
    src: ../../assets/figures/l7a-rename-turbo.webp
    caption: "第一行 MODEL 改成 turbo 之后（框出）"
  - id: l7a-rename-base
    src: ../../assets/figures/l7a-rename-base.webp
    caption: "第二行 MODEL_1 改成 base 之后（框出）"
  - id: l7a-rename-positive
    src: ../../assets/figures/l7a-rename-positive.webp
    caption: "第四行 CONDITIONING 改成 positive 之后（框出）"
  - id: l7a-rename-negative
    src: ../../assets/figures/l7a-rename-negative.webp
    caption: "第五行 CONDITIONING_1 改成 negative 之后：六行从上到下是 图像、turbo、base、positive、negative、VAE"
  - id: l7a-node-outputs
    src: ../../assets/figures/l7a-node-outputs.webp
    caption: "点面包屑上的 L7 回到外面：Anima T2T 右边从上到下多了五个圆点 turbo、base、positive、negative、VAE（框出），方块长高了一截"
  - id: l7a-canvas-ports
    src: ../../assets/figures/l7a-canvas-ports.webp
    caption: "整幅画布：露口之后的样子。三个节点：分辨率选择器、Anima T2T（右边六个口）、保存图像"
  - id: l7a-search-ksampler
    src: ../../assets/figures/l7a-search-ksampler.webp
    caption: "加节点搜索框：输入 KSampler 之后第一条 K采样器（框出），后面是 K采样器（高级）、K采样器选择"
  - id: l7a-ksampler-placed
    src: ../../assets/figures/l7a-ksampler-placed.webp
    caption: "放下的 K采样器：左边 模型、正面条件、负面条件、Latent图像 四个输入圆点，右边 Latent 一个输出圆点（框出）；控件从 种子 到 降噪"
  - id: l7a-ksampler-wires
    src: ../../assets/figures/l7a-ksampler-wires.webp
    caption: "K采样器 接好的三条线：实例的 base → 模型（编号 1）、positive → 正面条件（编号 2）、negative → 负面条件（编号 3）"
  - id: l7a-ksampler-controls
    src: ../../assets/figures/l7a-ksampler-controls.webp
    caption: "K采样器 近景（要动的三处框出）：种子 42（点种子行右边的控制按钮选「固定值」）、步数 30、cfg 1；采样器名称 euler、调度器 simple、降噪 1 都是默认，不动"
  - id: l7a-search-latent
    src: ../../assets/figures/l7a-search-latent.webp
    caption: "加节点搜索框：输入 EmptyLatentImage 之后第一条 空Latent图像（框出）"
  - id: l7a-latent-wire
    src: ../../assets/figures/l7a-latent-wire.webp
    caption: "空Latent图像 右边的「Latent」圆点（编号 1）连到 K采样器 左边的「Latent图像」圆点上（编号 2）"
  - id: l7a-search-vaedecode
    src: ../../assets/figures/l7a-search-vaedecode.webp
    caption: "加节点搜索框：输入 VAEDecode 之后第一条 VAE解码（框出），后面是 VAE解码（分块）"
  - id: l7a-decode1-wires
    src: ../../assets/figures/l7a-decode1-wires.webp
    caption: "VAE解码 接好的两条：K采样器 的「Latent」（编号 1）连到它的「Latent」（编号 2），实例的「VAE」（编号 3）连到它的「vae」（编号 4）"
  - id: l7a-save1-rewired
    src: ../../assets/figures/l7a-save1-rewired.webp
    caption: "把 VAE解码 的「图像」圆点（编号 1）拖到 保存图像 接着线的「图片」圆点上松手（编号 2）：保存图像 的线换成从 VAE解码 来，实例那条没了"
  - id: l7a-prefix-ksampler
    src: ../../assets/figures/l7a-prefix-ksampler.webp
    caption: "保存图像 近景：文件名前缀 已改成 Anima/L7_ksampler（框出）"
  - id: l7a-search-select
    src: ../../assets/figures/l7a-search-select.webp
    caption: "加节点搜索框：输入 KSamplerSelect 之后第一条 K采样器选择（框出）"
  - id: l7a-select-placed
    src: ../../assets/figures/l7a-select-placed.webp
    caption: "放下的 K采样器选择：控件 采样器名称 默认就是 euler，右边一个 采样器 输出圆点（框出），不用动"
  - id: l7a-search-scheduler
    src: ../../assets/figures/l7a-search-scheduler.webp
    caption: "加节点搜索框：输入 BasicScheduler 之后第一条 基本调度器（框出）"
  - id: l7a-scheduler-wire
    src: ../../assets/figures/l7a-scheduler-wire.webp
    caption: "实例的「base」圆点（编号 1）连到 基本调度器 左边的「模型」圆点上（编号 2）"
  - id: l7a-scheduler-steps
    src: ../../assets/figures/l7a-scheduler-steps.webp
    caption: "基本调度器 近景：步数 已改成 30（框出）；调度器 simple、降噪 1 是默认，不动"
  - id: l7a-search-noise
    src: ../../assets/figures/l7a-search-noise.webp
    caption: "加节点搜索框：输入 RandomNoise 之后第一条 随机噪波（框出）"
  - id: l7a-noise-fixed
    src: ../../assets/figures/l7a-noise-fixed.webp
    caption: "随机噪波 近景：噪波随机种 42（点种子行右边的控制按钮选「固定值」，框出）"
  - id: l7a-search-guider
    src: ../../assets/figures/l7a-search-guider.webp
    caption: "加节点搜索框：输入 BasicGuider 之后第一条 基本引导器（框出）"
  - id: l7a-guider-wires
    src: ../../assets/figures/l7a-guider-wires.webp
    caption: "基本引导器 接好的两条线：实例的 base → 模型（编号 1）、positive → 条件（编号 2）"
  - id: l7a-search-sca
    src: ../../assets/figures/l7a-search-sca.webp
    caption: "加节点搜索框：输入 SamplerCustomAdvanced 之后第一条 自定义采样器（高级）（框出）"
  - id: l7a-sca-wires
    src: ../../assets/figures/l7a-sca-wires.webp
    caption: "自定义采样器（高级） 接好的五条线：随机噪波 → 噪波（编号 1）、基本引导器 → 引导器（编号 2）、K采样器选择 → 采样器（编号 3）、基本调度器 → 西格玛（编号 4）、空Latent图像 → Latent图像（编号 5）"
  - id: l7a-search-decode2
    src: ../../assets/figures/l7a-search-decode2.webp
    caption: "加节点搜索框：输入 VAEDecode 之后还是 VAE解码 一条（框出），这一课放第二个"
  - id: l7a-decode2-wires
    src: ../../assets/figures/l7a-decode2-wires.webp
    caption: "第二个 VAE解码 接好的两条：自定义采样器（高级） 的「Latent」（编号 1）连到它的「Latent」（编号 2），实例的「VAE」（编号 3）连到「vae」（编号 4）"
  - id: l7a-search-save2
    src: ../../assets/figures/l7a-search-save2.webp
    caption: "加节点搜索框：输入 SaveImage 之后第一条 保存图像（框出）"
  - id: l7a-save2-wire
    src: ../../assets/figures/l7a-save2-wire.webp
    caption: "第二个 VAE解码 右边的「图像」圆点（编号 1）连到新 保存图像 左边的「图片」圆点上（编号 2）"
  - id: l7a-prefix-guider
    src: ../../assets/figures/l7a-prefix-guider.webp
    caption: "新 保存图像 近景：文件名前缀 已改成 Anima/L7_guider（框出）"
  - id: l7a-canvas-parts
    src: ../../assets/figures/l7a-canvas-parts.webp
    caption: "整幅画布：拆开段接完的样子。实例给五路：base 分给 K采样器、基本调度器、基本引导器，positive 分给 K采样器、基本引导器，negative 给 K采样器，VAE 分给两个 VAE解码；零件链从 随机噪波、基本引导器、K采样器选择、基本调度器、空Latent图像 汇进 自定义采样器（高级）"
  - id: l7a-running-1
    src: ../../assets/figures/l7a-running-1.webp
    caption: "运行中：「运行」旁边的 × 变红，「1 个活动任务」；K采样器 带蓝框、顶上一条细进度条（两个采样器先后带框：先 自定义采样器（高级），后 K采样器）"
  - id: l7a-ksampler-result
    src: ../../assets/figures/l7a-ksampler-result.webp
    caption: "两个 保存图像 里各出一张 1024×1024 的图（框出前缀），两张一模一样：发灰、对比低。cfg 1 就是这个样子：只喂正向、不推离负向"
  - id: l7a-search-compare
    src: ../../assets/figures/l7a-search-compare.webp
    caption: "加节点搜索框：输入 ImageCompare 之后第一条 图像对比（框出）"
  - id: l7a-compare-placed
    src: ../../assets/figures/l7a-compare-placed.webp
    caption: "放下的 图像对比：一个 400 × 350 的大节点，左边 image_a、image_b 两个圆点，右边没有输出口，里面写着「没有可以对比的图像」"
  - id: l7a-compare-wires
    src: ../../assets/figures/l7a-compare-wires.webp
    caption: "图像对比 接好的两条：第一个 保存图像 的「图片」（编号 1）连到 image_a（编号 2），第二个 保存图像 的「图片」（编号 3）连到 image_b（编号 4）；一接上线，保存图像 里已有的图就显示在它里面"
  - id: l7a-running-2
    src: ../../assets/figures/l7a-running-2.webp
    caption: "再点一次「运行」之后：不到一秒就完（上一张还在缓存里），图像对比 里还是接上线时就显示的那张图"
  - id: l7a-compare-hover
    src: ../../assets/figures/l7a-compare-hover.webp
    caption: "鼠标放在 图像对比 的图上：两张叠着，中间一条细竖线跟着鼠标走，左边线左是 K采样器 的图，线右是基本引导器的图，画面不变"
  - id: l7a-search-ksadv
    src: ../../assets/figures/l7a-search-ksadv.webp
    caption: "加节点搜索框：输入 KSamplerAdvanced 之后第一条 K采样器（高级）（框出）"
  - id: l7a-ksadv-placed
    src: ../../assets/figures/l7a-ksadv-placed.webp
    caption: "放下的 K采样器（高级）：控件到 调度器 为止，底部一行「显示高级输入」（框出），添加噪波、开始步数、结束步数、返回剩余噪波 折在里面"
  - id: l7a-ksadv-advanced
    src: ../../assets/figures/l7a-ksadv-advanced.webp
    caption: "点开「显示高级输入」之后：恰好多出 添加噪波 enable / 开始步数 0 / 结束步数 10000 / 返回剩余噪波 disable 四行（框出），按钮变成「隐藏高级输入」"
  - id: l7a-search-cfo
    src: ../../assets/figures/l7a-search-cfo.webp
    caption: "加节点搜索框：输入 CFGOverride 之后第一条 CFG 覆盖（框出）"
  - id: l7a-cfo-wires
    src: ../../assets/figures/l7a-cfo-wires.webp
    caption: "CFG 覆盖 串进模型线：实例的「turbo」（编号 1）连到它的「模型」（编号 2），它右边的「模型」（编号 3）连到 K采样器（高级） 的「模型」（编号 4）"
  - id: l7a-cfo-values
    src: ../../assets/figures/l7a-cfo-values.webp
    caption: "CFG 覆盖 近景：cfg 1 / 起始百分比 0 是默认，结束百分比 改成 0.5（框出）"
  - id: l7a-ksadv-controls
    src: ../../assets/figures/l7a-ksadv-controls.webp
    caption: "K采样器（高级） 近景（要动的四处框出）：随机种 42（控制按钮选「固定值」）、步数 30、cfg 1、结束步数 15（默认是 10000）；添加噪波 enable / 开始步数 0 / euler / simple 都是默认"
  - id: l7a-ksadv-conds
    src: ../../assets/figures/l7a-ksadv-conds.webp
    caption: "K采样器（高级） 的条件两条：实例的 positive → 正面条件（编号 1）、negative → 负面条件（编号 2）"
  - id: l7a-ksadv-latent
    src: ../../assets/figures/l7a-ksadv-latent.webp
    caption: "空Latent图像 右边的「Latent」圆点再拖一条（编号 1），连到 K采样器（高级） 的「Latent图像」上（编号 2）"
  - id: l7a-ksadv-steps
    src: ../../assets/figures/l7a-ksadv-steps.webp
    caption: "开始步数 0 / 结束步数 15 近景（框出 结束步数）：0–15 步是第一段"
  - id: l7a-ksadv-return
    src: ../../assets/figures/l7a-ksadv-return.webp
    caption: "返回剩余噪波 的下拉：选成 enable（框出）；第一段到第 15 步停下，把还带着噪声的 Latent 原样交给第二段"
  - id: l7a-canvas-two
    src: ../../assets/figures/l7a-canvas-two.webp
    caption: "整幅画布：两段接完的样子。CFG 覆盖 串在 turbo 和 K采样器（高级）① 的模型线之间；① 的 Latent 给 ②；VAE解码② 改吃 ②"
  - id: l7a-paste
    src: ../../assets/figures/l7a-paste.webp
    caption: "Ctrl+Shift+V 贴出来的第二个 K采样器（高级）（框出）：四条输入线跟着贴了出来，「显示高级输入」也保持展开"
  - id: l7a-paste2-placed
    src: ../../assets/figures/l7a-paste2-placed.webp
    caption: "贴出来的第二个挪到 ① 的下面放下"
  - id: l7a-paste2-model
    src: ../../assets/figures/l7a-paste2-model.webp
    caption: "把实例的「base」圆点（编号 1）拖到第二个 K采样器（高级） 接着线的「模型」圆点上松手（编号 2）：模型 的线换成从 base 来，CFG 覆盖 那条没了"
  - id: l7a-paste2-noise
    src: ../../assets/figures/l7a-paste2-noise.webp
    caption: "第二个 K采样器（高级） 近景（框出两处）：添加噪波 选成 disable；随机种 已是「固定值」42（这一版贴出来保持原样，看一眼确认）"
  - id: l7a-paste2-latent
    src: ../../assets/figures/l7a-paste2-latent.webp
    caption: "把 K采样器（高级）① 右边的「Latent」圆点（编号 1）拖到 ② 接着线的「Latent图像」圆点上松手（编号 2）：Latent图像 的线换成从 ① 来，空Latent图像 那条没了"
  - id: l7a-paste2-values
    src: ../../assets/figures/l7a-paste2-values.webp
    caption: "第二个 K采样器（高级） 近景（要动的三处框出）：cfg 4、开始步数 15、结束步数 30；返回剩余噪波 选成 disable；步数 30 不动"
  - id: l7a-two-to-decode
    src: ../../assets/figures/l7a-two-to-decode.webp
    caption: "把 K采样器（高级）② 右边的「Latent」圆点（编号 1）拖到 VAE解码② 接着线的「Latent」圆点上松手（编号 2）：Latent 的线换成从 ② 来"
  - id: l7a-prefix-two
    src: ../../assets/figures/l7a-prefix-two.webp
    caption: "保存图像② 近景：文件名前缀 已改成 Anima/L7_two（框出）"
  - id: l7a-running-3
    src: ../../assets/figures/l7a-running-3.webp
    caption: "运行中：× 红色。两段那一趟 22 秒上下"
  - id: l7a-two-result
    src: ../../assets/figures/l7a-two-result.webp
    caption: "保存图像② 里出了一张藏青领结、脸更圆、背景柔和、细节不少的图（框出）"
  - id: l7a-base-controls
    src: ../../assets/figures/l7a-base-controls.webp
    caption: "单段 Base 对照（要动的两处框出）：K采样器 的 cfg 改回 4，第一个 保存图像 的前缀改成 Anima/L7_base"
  - id: l7a-running-4
    src: ../../assets/figures/l7a-running-4.webp
    caption: "运行中：× 红色。单段 Base 30 步 cfg 4，28 秒上下"
  - id: l7a-base-result
    src: ../../assets/figures/l7a-base-result.webp
    caption: "保存图像① 里出了一张红领结、眼睛更大的图（框出），和 01-01 的 L0 是同一张"
  - id: l7a-compare-two
    src: ../../assets/figures/l7a-compare-two.webp
    caption: "图像对比 里现在是 L7_base | L7_two：左边红领结、右边藏青领结，构图和风格都是右边的（前段）定的"
  - id: l7a-cut-9
    src: ../../assets/figures/l7a-cut-9.webp
    caption: "切点练习（框出两处）：K采样器（高级）① 的 结束步数 改成 9，② 的 开始步数 改成 9"
  - id: l7a-cut-9-result
    src: ../../assets/figures/l7a-cut-9-result.webp
    caption: "切点 9 的产物（框出）：领结已经是 Turbo 的藏青，构图和切点 15 那张不同"
  - id: l7a-cut-21
    src: ../../assets/figures/l7a-cut-21.webp
    caption: "再改成 21 / 21（框出两处）"
  - id: l7a-cut-21-result
    src: ../../assets/figures/l7a-cut-21-result.webp
    caption: "切点 21 的产物（框出）：cfg 4 的那一段更长，细节更多、也更慢"
  - id: l7a-search-split
    src: ../../assets/figures/l7a-search-split.webp
    caption: "加节点搜索框：输入 SplitSigmas 之后第一条 分离Sigma（框出）"
  - id: l7a-split-placed
    src: ../../assets/figures/l7a-split-placed.webp
    caption: "放下的 分离Sigma：左边「Sigmas」一个输入圆点，右边就有「高Sigmas」「低Sigmas」两个输出圆点（框出），控件 步数 默认 0"
  - id: l7a-split-wire
    src: ../../assets/figures/l7a-split-wire.webp
    caption: "基本调度器 右边的「Sigmas」圆点（编号 1）连到 分离Sigma 左边的「Sigmas」圆点上（编号 2），30 步那张表复用"
  - id: l7a-split-step
    src: ../../assets/figures/l7a-split-step.webp
    caption: "分离Sigma 近景：步数 已改成 15（框出），表从第 15 步切成两段"
  - id: l7a-search-guider2
    src: ../../assets/figures/l7a-search-guider2.webp
    caption: "加节点搜索框：输入 BasicGuider 还是 基本引导器 一条（框出），这一课放第二个"
  - id: l7a-guider2-wires
    src: ../../assets/figures/l7a-guider2-wires.webp
    caption: "第二个 基本引导器 接好的两条线：实例的 turbo → 模型（编号 1）、positive → 条件（编号 2）"
  - id: l7a-search-sca2
    src: ../../assets/figures/l7a-search-sca2.webp
    caption: "加节点搜索框：输入 SamplerCustomAdvanced 还是 自定义采样器（高级） 一条（框出），这一课放第二个"
  - id: l7a-sca1-wires
    src: ../../assets/figures/l7a-sca1-wires.webp
    caption: "第二个 自定义采样器（高级） 接好的五条线：随机噪波 → 噪波（编号 1）、基本引导器② → 引导器（编号 2）、K采样器选择 → 采样器（编号 3）、分离Sigma 的「高Sigmas」→ 西格玛（编号 4）、空Latent图像 → Latent图像（编号 5）"
  - id: l7a-search-disable
    src: ../../assets/figures/l7a-search-disable.webp
    caption: "加节点搜索框：输入 DisableNoise 之后第一条 禁用噪波（框出）"
  - id: l7a-disable-placed
    src: ../../assets/figures/l7a-disable-placed.webp
    caption: "放下的 禁用噪波：一个小节点，没有输入圆点，右边一个「噪波」输出圆点（框出）"
  - id: l7a-search-cfgguider
    src: ../../assets/figures/l7a-search-cfgguider.webp
    caption: "加节点搜索框：输入 CFGGuider 之后第一条 CFG引导器（框出）"
  - id: l7a-cfgguider-placed
    src: ../../assets/figures/l7a-cfgguider-placed.webp
    caption: "放下的 CFG引导器：左边 模型、正面条件、负面条件 三个输入圆点，控件 CFG 默认 8，右边一个 引导器 输出圆点（框出）"
  - id: l7a-cfgguider-wires
    src: ../../assets/figures/l7a-cfgguider-wires.webp
    caption: "CFG引导器 接好的三条线：实例的 base → 模型（编号 1）、positive → 正面条件（编号 2）、negative → 负面条件（编号 3）"
  - id: l7a-cfgguider-cfg
    src: ../../assets/figures/l7a-cfgguider-cfg.webp
    caption: "CFG引导器 近景：CFG 已改成 4（框出）"
  - id: l7a-search-sca3
    src: ../../assets/figures/l7a-search-sca3.webp
    caption: "加节点搜索框：输入 SamplerCustomAdvanced 还是 自定义采样器（高级） 一条（框出），这一课放第三个"
  - id: l7a-sca2-wires
    src: ../../assets/figures/l7a-sca2-wires.webp
    caption: "第三个 自定义采样器（高级） 接好的五条线：禁用噪波 → 噪波（编号 1）、CFG引导器 → 引导器（编号 2）、K采样器选择 → 采样器（编号 3）、分离Sigma 的「低Sigmas」→ 西格玛（编号 4）、第二个 自定义采样器（高级） 的「Latent」→ Latent图像（编号 5）"
  - id: l7a-split-to-decode
    src: ../../assets/figures/l7a-split-to-decode.webp
    caption: "把第三个 自定义采样器（高级） 右边的「Latent」圆点（编号 1）拖到 VAE解码② 接着线的「Latent」圆点上松手（编号 2）：Latent 的线换成从它来，K采样器（高级）② 那条没了"
  - id: l7a-prefix-split
    src: ../../assets/figures/l7a-prefix-split.webp
    caption: "保存图像② 近景：文件名前缀 已改成 Anima/L7_split（框出）"
  - id: l7a-running-split
    src: ../../assets/figures/l7a-running-split.webp
    caption: "运行中：× 红色。分离Sigma 这一趟 22 秒上下"
  - id: l7a-split-result
    src: ../../assets/figures/l7a-split-result.webp
    caption: "保存图像② 里出的 Anima/L7_split 和上一趟的 Anima/L7_two 长得一模一样（框出两张的前缀）：两种写法算的是同一条路"
  - id: l7a-canvas-split
    src: ../../assets/figures/l7a-canvas-split.webp
    caption: "整幅画布：分离Sigma 段接完的样子。分离Sigma 把 30 步那张表切成 高Sigmas / 低Sigmas 两段，各喂一个 自定义采样器（高级）；Latent 从 空Latent图像 进 ①、从 ① 的 Latent 进 ②"
  - id: l7a-lab-log
    src: ../../assets/figures/l7a-lab-log.webp
    caption: "实验记录本：「生成扫描」其它变量六行（一个实验 ID），目的 写 拆开 / 拆开对照 / 两段 / 切点 9 / 切点 21 / 分离Sigma，分辨率 1024，文件名或目录 Anima/L7_ksampler ~ L7_split，结论 一列手写"
  - id: l7a-baseline
    src: ../../assets/figures/l7a-baseline.webp
    caption: "实验记录本最下面的「今日基线」表：新的一行 模型 / LoRA base-v1.0、euler / simple、cfg 4、steps 30、denoise 1，复盘 一栏写着这一课的五段链"
  - id: l7a-saved
    src: ../../assets/figures/l7a-saved.webp
    caption: "按 Ctrl+S 存了之后：顶栏 L7 标签页上没有星号（框出）"
transfers: true
sources:
  - badge: 源码
    url: https://github.com/comfyanonymous/ComfyUI/blob/master/comfy_extras/nodes_custom_sampler.py
    note: "引导器、调度器、SamplerCustomAdvanced、SplitSigmas；cfg 等于 1 时 ComfyUI 本来就不算负向那一路（comfy/samplers.py 第 610 行）"
  - badge: 源码
    url: https://github.com/comfyanonymous/ComfyUI/blob/master/nodes.py
    note: "KSamplerAdvanced：添加噪波 / 开始步数 / 结束步数 / 返回剩余噪波"
  - badge: 源码
    url: https://github.com/comfyanonymous/ComfyUI/blob/master/comfy/samplers.py
    note: "KSampler.set_steps：降噪不减步数；sample 的起止步是切表、会减步数"
  - badge: 作者
    url: https://huggingface.co/circlestone-labs/Anima
    note: 模型卡：er_sde 推荐
verified: 2026-12-09
---

上一课的修脸和修手都是别人的节点替你干。这一课拆你自己的采样器：K采样器 那个方块里其实打包了五件事，选采样方法、定时间表、造噪声、定引导方式、执行采样。把五件事拆成节点再接回去，你就有了两样本事：换掉其中一件（不用负向时换基本引导器），在正中间切一刀（前半段用 Turbo 定构图、后半段用 Base 补细节）。全程用 L2 的对照方法验证，一次只改一处。

## 给蓝图露五个口

模型和条件都在 Anima T2T 子图的肚子里，外面看不见。先把要用的五路从子图里露出来，另存一张 L7，T2T 不动。

#### 第 1 步 点侧栏的「工作流」，点 T2T

点侧栏的「工作流」，在列表里点 T2T。

你会看到：画布上是三个节点：分辨率选择器、Anima T2T、保存图像，标签页叫 T2T。左边「工作流」面板开着，画布从面板右边开始；三个节点都露着，没有被面板压住。

不对的话：画布里只有一两个节点。窗口比课文的小。在空白处滚轮向下滚两下，缩小画布（03-04 第 19 步）。

![l7a-canvas-opened](figure:l7a-canvas-opened)

#### 第 2 步 点「工作流」面板右上角的 ×，把面板收起来

点左侧「工作流」面板右上角的 ×。

你会看到：面板收起来，画布从左边图标栏旁边开始，三个节点整个露出来。

![l7a-panel-closed](figure:l7a-panel-closed)

一会儿要进子图往左拖画布，面板开着会被它压着。

#### 第 3 步 在 T2T 的标签页上点右键，点「另存为」，输入 `L7`

把鼠标放到顶栏 T2T 那张标签页上，点右键，点「另存为」。输入框里预填着 T2T 且已经全选，直接输入 `L7`，点「确认」。

你会看到：多出一个叫 L7 的标签页，T2T 的标签页还在：另存是新开一张，T2T 原样留着。

不对的话：输入框里的字变成了 T2TL7 这样的两截。点了一下输入框，把全选打掉了，字接在后面。点进框，按 `Ctrl+A`，重新输入 `L7`。

![l7a-tab-l7](figure:l7a-tab-l7)

和 04-01 从 T2T 另存 L5、04-03 另存 L6o 是同一个做法：T2T 留着是 03-03 的成品，这一课的东西全做在 L7 上。

#### 第 4 步 点 Anima T2T 底部的「进入子图」

点 Anima T2T 最底下那栏的「进入子图」。

你会看到：顶栏多出一条面包屑，写着 L7 / Anima T2T。画布上是子图里面：17 个节点缩到一半不到（45%），分成几组。最左边一列是 UNet加载器、加载CLIP、加载VAE、空Latent图像；中间是 Positive、Negative、LoRA加载器（仅模型），后面跟着 整数、浮点数、布尔值 和 几个 切换；再往右是 K采样器，它右边是 VAE解码。最右边的输出括号紧挨着右侧面板，整个露着。

不对的话：双击了方块，弹出了改名框。按 `Esc`。双击进不去子图，要点「进入子图」。

![l7a-subgraph-inside](figure:l7a-subgraph-inside)

03-04 进来过一次，那次给 L4 露了五个口。T2T 自己的定义里没有这些口（实例只有 IMAGE 一个输出口），这一课再露一次。

#### 第 5 步 在画布下方的空白处按住左键，往左拖一下画布

在画布下方的空白处按住左键，往左拖一下。括号本来就在面板左边，拖到它和面板之间空出大约一个节点宽，再松手。

你会看到：17 个节点整体往左挪，输出括号露在右侧面板左边；最左边 加载VAE 的 VAE 圆点还在左边图标栏的右边。

别拖多：再往左，加载VAE 就被图标栏盖住了，第 10 步拖不到它。

不对的话：拖出了一个框，节点带上白边。按着 `Ctrl` 了，那是框选。在空白处点一下取消，松开 `Ctrl` 再拖。

![l7a-bracket-shifted](figure:l7a-bracket-shifted)

最右边的括号里只有一行 图像，是 VAE解码 的图出去的口；这一行下面有一个灰色的小圆点，是空位。把里面的线拖到灰点上，外面方块右边就多一个口。

#### 第 6 步 把 LoRA加载器（仅模型） 的 模型 拖到括号最下面的灰点上

从 LoRA加载器（仅模型） 右边的「模型」圆点按住左键，拖到括号最下面的灰点上松手。

你会看到：括号里多一行 MODEL，一条紫色的线从 LoRA加载器 过来。灰点下移到了最下面。

不对的话：松手在空白处，弹出了搜索框。没对准灰点。按一下 `Esc` 关掉搜索框（只按一下，按多了会退出子图），从圆点重拖，线头落在灰点上再松手。

![l7a-drop-lora](figure:l7a-drop-lora)

这是挂了 Turbo LoRA 之后的那路模型：蓝图里的 切换 开着时，K采样器 用的就是它。露出去，起名叫 turbo。

#### 第 7 步 把 UNet加载器 的 模型 拖到灰点上

从 UNet加载器 右边的「模型」圆点按住左键，拖到灰点上松手。

你会看到：括号里又多一行 MODEL_1，两条都叫 MODEL，分不清哪条挂了 Turbo，下面改名。

![l7a-drop-unet](figure:l7a-drop-unet)

这是不挂 LoRA 的 Base 模型，起名叫 base。

#### 第 8 步 把 Positive 的 条件 拖到灰点上

从 Positive 右边的「条件」圆点按住左键，拖到灰点上松手。

你会看到：括号里又多一行 CONDITIONING，一条橙色的线从 Positive 过来。

![l7a-drop-positive](figure:l7a-drop-positive)

#### 第 9 步 把 Negative 的 条件 拖到灰点上

从 Negative 右边的「条件」圆点按住左键，拖到灰点上松手。

你会看到：又多一行 CONDITIONING_1，两条都叫 CONDITIONING，下面改名。

![l7a-drop-negative](figure:l7a-drop-negative)

#### 第 10 步 把 加载VAE 的 VAE 拖到灰点上

从最左边 加载VAE 右边的「VAE」圆点按住左键，拖到灰点上松手。

你会看到：又多一行 VAE，一条红色的线从最左边过来。六行从上到下是 图像、MODEL、MODEL_1、CONDITIONING、CONDITIONING_1、VAE。

不对的话：看不到 加载VAE，它被左边的图标栏盖住了。第 5 步拖多了。在空白处按住左键往右拖回一点，别让括号回到面板后面。

![l7a-drop-vae](figure:l7a-drop-vae)

#### 第 11 步 在括号上滚轮向上滚，放大

把鼠标放到括号上，滚轮向上滚，滚到括号里的字看得清。

你会看到：括号变大，六行的字看得清；别的节点被推到两边。

![l7a-bracket-zoomed](figure:l7a-bracket-zoomed)

#### 第 12 步 双击括号右边 MODEL 那几个字

双击括号右边第一行 MODEL 那几个字。

你会看到：括号右边弹出一个小框，标题 Slot name，输入框里的 MODEL 已经全选。小框右边贴着右侧面板，OK 被面板挡住看不见；直接输名字按回车。

不对的话：没弹框。双击落在括号的弧线或圆点上了。双击右边的那几个字。

不对的话：弹出了加节点的搜索框。双击落在空白处了。按 `Esc` 关掉，看准字再双击。

![l7a-rename-dialog](figure:l7a-rename-dialog)

#### 第 13 步 输入 `turbo`，回车

输入 `turbo`，回车。

你会看到：那一行的字变成 turbo，小框没了。

![l7a-rename-turbo](figure:l7a-rename-turbo)

改的只是括号旁边显示的名字，叫显示名；括号里那一行的真名还是 MODEL，线怎么接都不变。

#### 第 14 步 双击 MODEL_1 那一行，输入 `base`，回车

双击 MODEL_1 那几个字，输入 `base`，回车。

你会看到：那一行的字变成 base。

![l7a-rename-base](figure:l7a-rename-base)

#### 第 15 步 双击 CONDITIONING 那一行，输入 `positive`，回车

双击 CONDITIONING 那几个字，输入 `positive`，回车。

你会看到：那一行的字变成 positive。

![l7a-rename-positive](figure:l7a-rename-positive)

#### 第 16 步 双击 CONDITIONING_1 那一行，输入 `negative`，回车

双击 CONDITIONING_1 那几个字，输入 `negative`，回车。

你会看到：那一行的字变成 negative。六行从上到下是 图像、turbo、base、positive、negative、VAE。

![l7a-rename-negative](figure:l7a-rename-negative)

#### 第 17 步 点面包屑上的 L7

点顶栏面包屑上的 L7。

你会看到：回到外面，面包屑没了，画布上还是 分辨率选择器、Anima T2T、保存图像 三个节点。Anima T2T 右边从上到下多了五个圆点 turbo、base、positive、negative、VAE，方块长高了一截。

不对的话：方块没变。还在子图里面。看顶栏的面包屑，点前面那段 L7。

![l7a-node-outputs](figure:l7a-node-outputs)

改的是 L7 里这一份副本。节点库里的蓝图 Anima T2T 没变，T2T 那张工作流也没变。

![l7a-canvas-ports](figure:l7a-canvas-ports)

## 拆开采样器

先把“没拆开”的那一半摆出来：一个 K采样器，用 base 出一张 cfg 1 的图。再把五件事拆成零件，接出第二支链。两张图该一模一样，这就是“拆开等于没拆”。

#### 第 18 步 在 Anima T2T 左下方的空白处双击，输入 `KSampler`，回车

在 Anima T2T 左下方的空白处双击，输入 `KSampler`，回车。

你会看到：搜索框里第一条 K采样器。回车后节点跟着鼠标走。

![l7a-search-ksampler](figure:l7a-search-ksampler)

K采样器 是 01-01 的老朋友：模型、正面条件、负面条件、Latent图像 四路进，Latent 一路出。这一课它当对照的那一半。

#### 第 19 步 把 K采样器 放到 Anima T2T 的下方，点一下

把 K采样器 放到 Anima T2T 正下方那块空白，点一下。

你会看到：左边 模型、正面条件、负面条件、Latent图像 四个输入圆点，右边 Latent 一个输出圆点；控件从 种子 到 降噪。

![l7a-ksampler-placed](figure:l7a-ksampler-placed)

#### 第 20 步 把 `base` 连到 K采样器 的 模型

从 Anima T2T 右边的「base」圆点按住左键，拖到 K采样器 左边的「模型」圆点上松手。

你会看到：线连上了。

![l7a-ksampler-wires](figure:l7a-ksampler-wires)

#### 第 21 步 把 `positive` 连到 正面条件

从 Anima T2T 右边的「positive」圆点再拖一条，连到 K采样器 的「正面条件」圆点上松手。

你会看到：线连上了。

![l7a-ksampler-wires](figure:l7a-ksampler-wires)

#### 第 22 步 把 `negative` 连到 负面条件

从 Anima T2T 右边的「negative」圆点再拖一条，连到 K采样器 的「负面条件」圆点上松手。

你会看到：线连上了。

![l7a-ksampler-wires](figure:l7a-ksampler-wires)

#### 第 23 步 点 K采样器 的 种子 行右边的控制按钮，选「固定值」，填 42

点 K采样器 种子 行右边的控制按钮，在弹层里点「固定值」；点 种子 的数字框，`Ctrl+A`，输入 `42`，回车。

你会看到：控制按钮上的字变成 固定值，种子 一栏显示 42。

不对的话：弹层没出来。按钮小，点偏了。把鼠标对准按钮正中再点一次。

![l7a-ksampler-controls](figure:l7a-ksampler-controls)

#### 第 24 步 把 步数 改成 30、cfg 改成 1

点 步数 的数字框，`Ctrl+A`，输入 `30`，回车；点 cfg 的数字框，`Ctrl+A`，输入 `1`，回车。

你会看到：步数 30、cfg 1。采样器名称 euler、调度器 simple、降噪 1 都是默认，不动。

![l7a-ksampler-controls](figure:l7a-ksampler-controls)

#### 第 25 步 在 K采样器 左边双击，输入 `EmptyLatentImage`，回车，放到 K采样器 的左边

在 K采样器 左边的空白处双击，输入 `EmptyLatentImage`，回车，放到 K采样器 的左边，点一下。

你会看到：放下的 空Latent图像：宽度 1024、高度 1024、批量大小 1，都是默认，不用动；右边一个 Latent 输出圆点。

![l7a-search-latent](figure:l7a-search-latent)

#### 第 26 步 把 空Latent图像 的 Latent 连到 K采样器 的 Latent图像

从 空Latent图像 右边的「Latent」圆点按住左键，拖到 K采样器 左边的「Latent图像」圆点上松手。

你会看到：线连上了。

![l7a-latent-wire](figure:l7a-latent-wire)

#### 第 27 步 在 K采样器 右边双击，输入 `VAEDecode`，回车，放到 K采样器 的右边

在 K采样器 右边的空白处双击，输入 `VAEDecode`，回车，放到 K采样器 的右边，点一下。

你会看到：放下的 VAE解码：左边 Latent、vae 两个输入圆点，右边 图像 一个输出圆点。它没有控件。

![l7a-search-vaedecode](figure:l7a-search-vaedecode)

#### 第 28 步 把 K采样器 的 Latent 连到 VAE解码 的 Latent

从 K采样器 右边的「Latent」圆点按住左键，拖到 VAE解码 左边的「Latent」圆点上松手。

你会看到：线连上了。

![l7a-decode1-wires](figure:l7a-decode1-wires)

#### 第 29 步 把实例的 VAE 连到 VAE解码 的 vae

从 Anima T2T 右边的「VAE」圆点再拖一条，连到 VAE解码 的「vae」圆点上松手。

你会看到：线连上了。

![l7a-decode1-wires](figure:l7a-decode1-wires)

#### 第 30 步 把 VAE解码 的 图像 拖到 保存图像 接着线的 图片 上松手

把 VAE解码 右边的「图像」圆点按住左键，拖到 保存图像 接着线的「图片」圆点上松手。

你会看到：保存图像 的线换成从 VAE解码 来，Anima T2T 那条没了。实例的 IMAGE 口空着，子图里的 K采样器 这次不再跟着跑，耗时只算外面这条链。

![l7a-save1-rewired](figure:l7a-save1-rewired)

保存图像 是 T2T 原来那个，改接改前缀，接着当“K采样器 那一路”的出口。

#### 第 31 步 把 保存图像 的 前缀改成 `Anima/L7_ksampler`

点 保存图像 的「文件名前缀」文本框，`Ctrl+A`，输入 `Anima/L7_ksampler`，回车。

你会看到：框里显示 Anima/L7_ksampler。

![l7a-prefix-ksampler](figure:l7a-prefix-ksampler)

#### 第 32 步 在画布左边的空白处双击，输入 `KSamplerSelect`，回车，放到 基本调度器 要去的位置

在画布左半边的空白处双击，输入 `KSamplerSelect`，回车，放到 空Latent图像 的左下方，点一下。

你会看到：放下的 K采样器选择：控件 采样器名称 默认就是 euler，右边一个 采样器 输出圆点，不用动。

![l7a-search-select](figure:l7a-search-select)

![l7a-select-placed](figure:l7a-select-placed)

K采样器 里“采样方法”那一个下拉，单独拿出来就是这个节点。

#### 第 33 步 双击放 基本调度器

在 K采样器选择 下面的空白处双击，输入 `BasicScheduler`，回车，放到 K采样器选择 的下面，点一下。

你会看到：放下的 基本调度器：左边 模型 一个输入圆点，右边 Sigmas 一个输出圆点；控件 调度器 simple、步数 20、降噪 1。

![l7a-search-scheduler](figure:l7a-search-scheduler)

基本调度器 算时间表：每一步该去掉多少噪声，就是它排的。30 步去噪，它给出 31 个刻度。

#### 第 34 步 把 `base` 连到 基本调度器 的 模型

从 Anima T2T 右边的「base」圆点再拖一条，连到 基本调度器 左边的「模型」圆点上松手。

你会看到：线连上了。时间表跟着模型走，换了模型表就不一样。

![l7a-scheduler-wire](figure:l7a-scheduler-wire)

#### 第 35 步 把 基本调度器 的 步数 改成 30

点 步数 的数字框，`Ctrl+A`，输入 `30`，回车。

你会看到：步数 30。调度器 simple、降噪 1 是默认，不动。

![l7a-scheduler-steps](figure:l7a-scheduler-steps)

#### 第 36 步 双击放 随机噪波

在 基本调度器 下面的空白处双击，输入 `RandomNoise`，回车，放到 基本调度器 的下面，点一下。

你会看到：放下的 随机噪波：控件只有一个 噪波随机种（默认随机值），右边一个 噪波 输出圆点。

![l7a-search-noise](figure:l7a-search-noise)

起始噪声是它造的，种子在这里。拆开之后种子就从 K采样器 挪到了这个节点上。

#### 第 37 步 点 随机噪波 种子行右边的控制按钮，选「固定值」，填 42

点 随机噪波 的 噪波随机种 行右边的控制按钮，在弹层里点「固定值」；点数字框，`Ctrl+A`，输入 `42`，回车。

你会看到：控制按钮上的字变成 固定值，噪波随机种 一栏显示 42。

![l7a-noise-fixed](figure:l7a-noise-fixed)

#### 第 38 步 双击放 基本引导器

在 随机噪波 下面的空白处双击，输入 `BasicGuider`，回车，放到 随机噪波 的下面，点一下。

你会看到：放下的 基本引导器：左边 模型、条件 两个输入圆点，右边 引导器 一个输出圆点。它没有控件。

![l7a-search-guider](figure:l7a-search-guider)

引导器告诉采样器每一步“照哪路条件去噪”。基本引导器只吃一路条件，等效 cfg 1，正好这一课就是 cfg 1。要用负向的时候换 CFG引导器，第五段见。

#### 第 39 步 把 `base` 连到 基本引导器 的 模型

从 Anima T2T 右边的「base」圆点再拖一条，连到 基本引导器 左边的「模型」圆点上松手。

你会看到：线连上了。

![l7a-guider-wires](figure:l7a-guider-wires)

#### 第 40 步 把 `positive` 连到 基本引导器 的 条件

从 Anima T2T 右边的「positive」圆点再拖一条，连到 基本引导器 的「条件」圆点上松手。

你会看到：线连上了。负向这路用不上：cfg 1 本来就不看负向。

![l7a-guider-wires](figure:l7a-guider-wires)

#### 第 41 步 双击放 自定义采样器（高级）

在 基本引导器 下面的空白处双击，输入 `SamplerCustomAdvanced`，回车，放到 基本引导器 的下面，点一下。

你会看到：放下的 自定义采样器（高级）：左边 噪波、引导器、采样器、西格玛、Latent图像 五个输入圆点，右边 Latent、降噪Latent 两个输出圆点。

![l7a-search-sca](figure:l7a-search-sca)

拆开之后的执行器。五个输入全必填，少一个运行时会报“缺少必需输入”。

#### 第 42 步 把 随机噪波 的 噪波 连到 自定义采样器（高级） 的 噪波

从 随机噪波 右边的「噪波」圆点按住左键，拖到 自定义采样器（高级） 的「噪波」圆点上松手。

你会看到：线连上了。

![l7a-sca-wires](figure:l7a-sca-wires)

#### 第 43 步 把 基本引导器 的 引导器 连到 引导器

从 基本引导器 右边的「引导器」圆点再拖一条，连到 自定义采样器（高级） 的「引导器」圆点上松手。

你会看到：线连上了。

![l7a-sca-wires](figure:l7a-sca-wires)

#### 第 44 步 把 K采样器选择 的 采样器 连到 采样器

从 K采样器选择 右边的「采样器」圆点再拖一条，连到 自定义采样器（高级） 的「采样器」圆点上松手。

你会看到：线连上了。

![l7a-sca-wires](figure:l7a-sca-wires)

#### 第 45 步 把 基本调度器 的 Sigmas 连到 西格玛

从 基本调度器 右边的「Sigmas」圆点再拖一条，连到 自定义采样器（高级） 的「西格玛」圆点上松手。

你会看到：线连上了。

![l7a-sca-wires](figure:l7a-sca-wires)

#### 第 46 步 把 空Latent图像 的 Latent 连到 Latent图像

从 空Latent图像 右边的「Latent」圆点再拖一条，连到 自定义采样器（高级） 的「Latent图像」圆点上松手。

你会看到：线连上了。五条线接满，一条不多一条不少。

![l7a-sca-wires](figure:l7a-sca-wires)

#### 第 47 步 在 VAE解码 的下方双击，输入 `VAEDecode`，回车，放到 VAE解码 的正下方

在 VAE解码 下方的空白处双击，输入 `VAEDecode`，回车，放到 VAE解码 的正下方，点一下。

你会看到：第二个 VAE解码 落下，左边 Latent、vae，右边 图像。

![l7a-search-decode2](figure:l7a-search-decode2)

#### 第 48 步 把 自定义采样器（高级） 的 Latent 连到它的 Latent

从 自定义采样器（高级） 右边的「Latent」圆点按住左键，拖到第二个 VAE解码 左边的「Latent」圆点上松手。

你会看到：线连上了。

![l7a-decode2-wires](figure:l7a-decode2-wires)

#### 第 49 步 把实例的 VAE 连到它的 vae

从 Anima T2T 右边的「VAE」圆点再拖一条，连到第二个 VAE解码 的「vae」圆点上松手。

你会看到：线连上了。

![l7a-decode2-wires](figure:l7a-decode2-wires)

#### 第 50 步 在第二个 VAE解码 的右边双击，输入 `SaveImage`，回车，放到它的右边

在第二个 VAE解码 右边的空白处双击，输入 `SaveImage`，回车，放到它的右边，点一下。

你会看到：第二个 保存图像 落下，图片 一个输入圆点，文件名前缀 默认 ComfyUI。

![l7a-search-save2](figure:l7a-search-save2)

#### 第 51 步 把第二个 VAE解码 的 图像 连到它的 图片

从第二个 VAE解码 右边的「图像」圆点按住左键，拖到第二个 保存图像 的「图片」圆点上松手。

你会看到：线连上了。

![l7a-save2-wire](figure:l7a-save2-wire)

#### 第 52 步 把第二个 保存图像 的 前缀改成 `Anima/L7_guider`

点第二个 保存图像 的「文件名前缀」文本框，`Ctrl+A`，输入 `Anima/L7_guider`，回车。

你会看到：框里显示 Anima/L7_guider。

![l7a-prefix-guider](figure:l7a-prefix-guider)

现在画布上是这样：

![l7a-canvas-parts](figure:l7a-canvas-parts)

#### 第 53 步 点「运行」

点顶栏的「运行」。

你会看到：「运行」旁边的 × 变成红色，「1 个活动任务」。两个采样器先后带上蓝框、顶上一条细进度条：先 自定义采样器（高级），后 K采样器。

![l7a-running-1](figure:l7a-running-1)

#### 第 54 步 等 × 变回灰色

等「运行」旁边的 × 变回灰色。首跑要把模型读进显存，之后每趟 15 秒上下。

你会看到：两个 保存图像 里各出一张 1024×1024 的图，两张一模一样：发灰、对比低。左 Anima/L7_ksampler、右 Anima/L7_guider。

![l7a-ksampler-result](figure:l7a-ksampler-result)

**拆开等于没拆**：同种子、同步长、同调度器、同采样器，K采样器 算的就是这个。

而且**拆开不省时间**：两趟各 15 秒上下：K采样器 在 cfg 1 时本来就只算正向那一路，负向那一路压根没跑。发灰是 cfg 1 的样子，只喂正向、不推离负向；Base 平时用 cfg 4，第三段把 cfg 改回来对照。下面这张 `l7-basic-guider` 就是这两张并排的样子，左边是 K采样器，右边是拆开的那支：

![l7-basic-guider](figure:l7-basic-guider)

#### 第 55 步 在 保存图像 的右下方双击，输入 `ImageCompare`，回车，放到 保存图像 的右边

在第一个 保存图像 右下方的空白处双击，输入 `ImageCompare`，回车，放到 保存图像 的右边，点一下。

你会看到：放下的 图像对比：一个 400 × 350 的大节点，左边 image_a、image_b 两个圆点，右边没有输出口，里面写着「没有可以对比的图像」。

![l7a-search-compare](figure:l7a-search-compare)

![l7a-compare-placed](figure:l7a-compare-placed)

图像对比 只有界面、没有输出：两张图叠在一起，一条竖线当分界，左右看。它不出文件。

#### 第 56 步 把第一个 保存图像 的 图片 连到 image_a

从第一个 保存图像 右边的「图片」圆点再拖一条，拖到 图像对比 左边的 image_a 圆点上松手。

你会看到：线连上了。保存图像 里那张图立刻显示在 图像对比 里，「没有可以对比的图像」那行字没了。上游有图，它直接拿来显示。

![l7a-compare-wires](figure:l7a-compare-wires)

#### 第 57 步 把第二个 保存图像 的 图片 连到 image_b

从第二个 保存图像 右边的「图片」圆点再拖一条，拖到 图像对比 左边的 image_b 圆点上松手。

你会看到：线连上了。图的最左边多了一个圆形的手柄：两张图接齐了。

![l7a-compare-wires](figure:l7a-compare-wires)

#### 第 58 步 再点一次「运行」，等 × 变回灰色

点「运行」。上一张还在缓存里，这一趟不到一秒就完，× 多半来不及变红；它只是让 图像对比 在服务端正式跑一遍。

你会看到：图像对比 里的图没变（接上线时它就把图显示出来了，这一趟只是让它在服务端正式跑一遍）。

![l7a-running-2](figure:l7a-running-2)

#### 第 59 步 把鼠标放到 图像对比 的图上左右挪

把鼠标放到 图像对比 的图上，左右挪一挪。

你会看到：竖线跟着鼠标走。挪来挪去画面不变，两张就是同一张图。

不对的话：一拖节点跟着走了。滑块不用拖，鼠标放上去它就跟着走；按住拖是挪节点。按 `Ctrl+Z` 退回。

![l7a-compare-hover](figure:l7a-compare-hover)


## 两段采样

不拆开也能切两段：K采样器（高级） 多四个开关，管“从第几步到第几步”。前半段挂 Turbo（cfg 1），后半段换 Base（cfg 4）。**前段定构图，后段补细节**。

#### 第 60 步 在 K采样器 的下方双击，输入 `KSamplerAdvanced`，回车，放到 K采样器 的正下方

在 K采样器 下方的空白处双击，输入 `KSamplerAdvanced`，回车，放到 K采样器 的正下方，点一下。

你会看到：放下的 K采样器（高级）：左边 模型、正面条件、负面条件、Latent图像，控件到 调度器 为止，底部一行「显示高级输入」。

![l7a-search-ksadv](figure:l7a-search-ksadv)

![l7a-ksadv-placed](figure:l7a-ksadv-placed)

不拆开也能切两段的 K采样器，多四个开关，都折在「显示高级输入」里。

#### 第 61 步 点「显示高级输入」

点 K采样器（高级） 底部那行「显示高级输入」。

你会看到：节点长高了一点，空白处恰好多出四行：添加噪波 enable / 开始步数 0 / 结束步数 10000 / 返回剩余噪波 disable。按钮变成「隐藏高级输入」。

![l7a-ksadv-advanced](figure:l7a-ksadv-advanced)

结束步数默认 10000，别被吓到，等会儿改成 15。

#### 第 62 步 在 K采样器（高级） 的左边双击，输入 `CFGOverride`，回车，放到它的左边

在 K采样器（高级） 左边的空白处双击，输入 `CFGOverride`，回车，放到它的左边，点一下。

你会看到：放下的 CFG 覆盖：左边 模型 一个输入圆点，右边 模型 一个输出圆点；控件 cfg 1、起始百分比 0、结束百分比 1。

![l7a-search-cfo](figure:l7a-search-cfo)

在采样的一段里把 cfg 强制成一个数。这一段自己就是 cfg 1，挂上它图不会变，挂上是为了照页尾配方把“前段 Turbo、cfg 1”写全。

#### 第 63 步 把 `turbo` 连到 CFG 覆盖 的 模型

从 Anima T2T 右边的「turbo」圆点按住左键，拖到 CFG 覆盖 左边的「模型」圆点上松手。

你会看到：线连上了。

![l7a-cfo-wires](figure:l7a-cfo-wires)

#### 第 64 步 把 CFG 覆盖 的 模型 连到 K采样器（高级） 的 模型

从 CFG 覆盖 右边的「模型」圆点按住左键，拖到 K采样器（高级） 左边的「模型」圆点上松手。

你会看到：线连上了。模型线现在是 turbo → CFG 覆盖 → K采样器（高级）。

![l7a-cfo-wires](figure:l7a-cfo-wires)

#### 第 65 步 把 CFG 覆盖 的 结束百分比 改成 0.5

点 结束百分比 的数字框，`Ctrl+A`，输入 `0.5`，回车。

你会看到：cfg 1、起始百分比 0 不动，结束百分比 0.5，只覆盖前一半的路程。

![l7a-cfo-values](figure:l7a-cfo-values)

#### 第 66 步 把 K采样器（高级） 的 随机种 改成 42「固定值」、步数 30、cfg 1

点 K采样器（高级） 随机种 行右边的控制按钮，选「固定值」，数字框里 `Ctrl+A` 输入 `42`，回车；步数 改成 `30`；cfg 改成 `1`。

你会看到：随机种 42（固定值）、步数 30、cfg 1。添加噪波 enable、开始步数 0、euler、simple 都是默认。

![l7a-ksadv-controls](figure:l7a-ksadv-controls)

#### 第 67 步 把 `positive` 连到 正面条件

从 Anima T2T 右边的「positive」圆点拖一条到 K采样器（高级） 的「正面条件」上松手。

你会看到：线连上了。

![l7a-ksadv-conds](figure:l7a-ksadv-conds)

#### 第 68 步 把 `negative` 连到 负面条件

从 Anima T2T 右边的「negative」圆点拖一条到 K采样器（高级） 的「负面条件」上松手。

你会看到：线连上了。

![l7a-ksadv-conds](figure:l7a-ksadv-conds)

#### 第 69 步 把 空Latent图像 的 Latent 连到 Latent图像

从 空Latent图像 右边的「Latent」圆点再拖一条，连到 K采样器（高级） 的「Latent图像」圆点上松手。

你会看到：线连上了。空Latent图像 现在分三路：K采样器、自定义采样器（高级）、K采样器（高级）。

![l7a-ksadv-latent](figure:l7a-ksadv-latent)

#### 第 70 步 把 结束步数 改成 15

点 结束步数 的数字框，`Ctrl+A`，输入 `15`，回车。

你会看到：开始步数 0、结束步数 15，这一段只跑一张 30 步表的前 15 格。

![l7a-ksadv-steps](figure:l7a-ksadv-steps)

#### 第 71 步 把 返回剩余噪波 选成 enable

点 返回剩余噪波 的下拉，选 `enable`。

你会看到：返回剩余噪波 enable。第一段到第 15 步停下，把还带着噪声的 Latent 原样交出来。

![l7a-ksadv-return](figure:l7a-ksadv-return)

#### 第 72 步 点一下这个 K采样器（高级），按 `Ctrl+C`，再按 `Ctrl+Shift+V`，把贴出来的挪到它下面放下

点一下 K采样器（高级） 的标题栏选中它，按 `Ctrl+C`，再按 `Ctrl+Shift+V`，把贴出来的节点按住标题栏拖到 ① 的下面，点一下。

你会看到：多出一个一模一样的 K采样器（高级）：四条输入线跟着贴了出来（模型 ← CFG 覆盖、正/负条件 ← 口、Latent图像 ← 空Latent图像），「显示高级输入」也保持展开。

不对的话：贴出来的节点和 ① 叠在一起。按住它的标题栏拖开一点。

![l7a-paste](figure:l7a-paste)

![l7a-paste2-placed](figure:l7a-paste2-placed)

#### 第 73 步 把 `base` 连到第二个的 模型

从 Anima T2T 右边的「base」圆点按住左键，拖到第二个 K采样器（高级） 接着线的「模型」圆点上松手。

你会看到：模型 的线换成从 base 来，CFG 覆盖 那条没了。第一段用 Turbo，第二段换 Base 补细节。

![l7a-paste2-model](figure:l7a-paste2-model)

#### 第 74 步 把第二个的 添加噪波 选成 disable，随机种选「固定值」、填 42

点第二个 K采样器（高级） 的 添加噪波 下拉，选 `disable`；点 随机种 行右边的控制按钮，选「固定值」，数字框里 `Ctrl+A` 输入 `42`，回车。

你会看到：添加噪波 disable，随机种 42（固定值）。

不对的话：随机种的控制按钮显示「随机值」。这一版贴出来保持「固定值」42，不用改；要是显示「随机值」，点控制按钮选回「固定值」，不然每次运行自己换数、缓存每轮都失效。

![l7a-paste2-noise](figure:l7a-paste2-noise)

第二段从第一段留下的 Latent 接着算，不能再加一次噪声，所以种子其实用不上；但固定下来，重跑才秒回。

#### 第 75 步 看一眼第二个的 正面条件 和 负面条件

看一眼第二个 K采样器（高级） 的 正面条件、负面条件。

你会看到：两条线贴出来时就接着（都从实例的口来），不用动。

![l7a-ksadv-conds](figure:l7a-ksadv-conds)

#### 第 76 步 把 ① 的 Latent 连到第二个的 Latent图像

从 K采样器（高级）① 右边的「Latent」圆点按住左键，拖到第二个接着线的「Latent图像」圆点上松手。

你会看到：Latent图像 的线换成从 ① 来，空Latent图像 那条没了。

![l7a-paste2-latent](figure:l7a-paste2-latent)

#### 第 77 步 把第二个的 cfg 改成 4、开始步数 15、结束步数 30

点第二个的 cfg 数字框，`Ctrl+A`，输入 `4`，回车；开始步数 改成 `15`；结束步数 改成 `30`。

你会看到：cfg 4、开始步数 15、结束步数 30。步数 30 不动。

![l7a-paste2-values](figure:l7a-paste2-values)

**开始步数 / 结束步数是全表索引**：30 步的表从第 15 格切到第 30 格，第二段真的只跑 15 步。

#### 第 78 步 把第二个的 返回剩余噪波 选成 disable

点第二个的 返回剩余噪波 下拉，选 `disable`。

你会看到：返回剩余噪波 disable。第二段要把噪声去干净。

![l7a-paste2-values](figure:l7a-paste2-values)

#### 第 79 步 把第二个的 Latent 拖到 VAE解码② 的 Latent 上松手

从第二个 K采样器（高级） 右边的「Latent」圆点按住左键，拖到 VAE解码② 接着线的「Latent」圆点上松手。

你会看到：Latent 的线换成从 ② 来。VAE解码② 现在解码的是两段跑完的成品。

![l7a-two-to-decode](figure:l7a-two-to-decode)

#### 第 80 步 把 保存图像② 的 前缀改成 `Anima/L7_two`

点第二个 保存图像 的「文件名前缀」文本框，`Ctrl+A`，输入 `Anima/L7_two`，回车。

你会看到：框里显示 Anima/L7_two。

![l7a-prefix-two](figure:l7a-prefix-two)

现在画布上是这样：

![l7a-canvas-two](figure:l7a-canvas-two)

#### 第 81 步 点「运行」，等 × 变回灰色

点顶栏的「运行」，等 × 变回灰色。两段那一趟 22 秒上下：前段 15 步快，后段 15 步 cfg 4 慢。

你会看到：保存图像② 里出了一张藏青领结、脸更圆、背景柔和、细节不少的图。

![l7a-running-3](figure:l7a-running-3)

![l7a-two-result](figure:l7a-two-result)

构图和风格是前段（Turbo）定的，细节是后段（Base）补的。下面这张 `l7-two-stage` 就是它的样子：

![l7-two-stage](figure:l7-two-stage)

#### 第 82 步 把 K采样器 的 cfg 改回 4，第一个 保存图像 的 前缀改成 `Anima/L7_base`

点 K采样器 的 cfg 数字框，`Ctrl+A`，输入 `4`，回车；点第一个 保存图像 的「文件名前缀」，`Ctrl+A`，输入 `Anima/L7_base`，回车。

你会看到：cfg 4、前缀 Anima/L7_base。拆开链现在当“单段 Base”的对照。

![l7a-base-controls](figure:l7a-base-controls)

#### 第 83 步 点「运行」，等 × 变回灰色

点「运行」，等 × 变回灰色。单段 Base 30 步 cfg 4，28 秒上下。

你会看到：保存图像① 里出了一张红领结、眼睛更大的图，和 01-01 的 L0 是同一张。两段的和它是两张不同的图。

![l7a-running-4](figure:l7a-running-4)

![l7a-base-result](figure:l7a-base-result)

下面这张 `l7-vs-oneshot` 拼的就是这两张：左边两段采样，右边单段 Base：

![l7-vs-oneshot](figure:l7-vs-oneshot)

#### 第 84 步 看一眼 图像对比，把鼠标放上去左右挪

看一眼 图像对比 里现在叠的是哪两张，把鼠标放上去左右挪一挪。

你会看到：它接的还是这两个 保存图像，不用换线：现在左边是 Anima/L7_base（红领结），右边是 Anima/L7_two（藏青领结）。上一趟 保存图像① 出了新图，图像对比 跟着换成了新图。

![l7a-compare-two](figure:l7a-compare-two)

#### 第 85 步 把两个 K采样器（高级） 的 结束步数 / 开始步数 改成 9

把 ① 的 结束步数 改成 `9`，② 的 开始步数 改成 `9`，点「运行」，等 × 变回灰色。

你会看到：切点挪到第 9 步，25 秒上下。领结已经是 Turbo 的藏青，构图在切点 9 就定下来了。

![l7a-cut-9](figure:l7a-cut-9)

![l7a-cut-9-result](figure:l7a-cut-9-result)

#### 第 86 步 再改成 21 / 21，点「运行」

把 ① 的 结束步数 改成 `21`，② 的 开始步数 改成 `21`，点「运行」，等 × 变回灰色。

你会看到：切点挪到第 21 步，20 秒上下。cfg 4 的那一段更长，细节更多。三张切点的图构图各不相同，切点越靠前，Turbo 的话事权越大。练完把两处改回 15 / 15。

![l7a-cut-21](figure:l7a-cut-21)

![l7a-cut-21-result](figure:l7a-cut-21-result)


## 用分离Sigma 再写一遍

两段的四个开关不好记。把时间表切开、各喂一个执行器的写法，出来的图和两段逐像素一样，这是拆开真正的用武之地。

#### 第 87 步 在 基本调度器 的下面双击，输入 `SplitSigmas`，回车，放到 基本调度器 的下面

在 基本调度器 下方的空白处双击，输入 `SplitSigmas`，回车，放到 基本调度器 的下面，点一下。

你会看到：放下的 分离Sigma：左边 Sigmas 一个输入圆点，右边就有 高Sigmas、低Sigmas 两个输出圆点；控件 步数 默认 0。

![l7a-search-split](figure:l7a-search-split)

![l7a-split-placed](figure:l7a-split-placed)

把一张时间表从第几步切成两段：高噪声的前段、低噪声的后段。

#### 第 88 步 把 基本调度器 的 Sigmas 连到 分离Sigma 的 Sigmas

从 基本调度器 右边的「Sigmas」圆点再拖一条，连到 分离Sigma 左边的「Sigmas」圆点上松手。

你会看到：线连上了。30 步那张表复用，不用重造。

![l7a-split-wire](figure:l7a-split-wire)

#### 第 89 步 把 分离Sigma 的 步数 改成 15

点 分离Sigma 的 步数 数字框，`Ctrl+A`，输入 `15`，回车。

你会看到：步数 15，表从第 15 步切开，高Sigmas 是前 15 格，低Sigmas 是后 15 格。

![l7a-split-step](figure:l7a-split-step)

#### 第 90 步 双击放 基本引导器（第二个）

在 分离Sigma 下方的空白处双击，输入 `BasicGuider`，回车，放到 分离Sigma 的下面，点一下。

你会看到：第二个 基本引导器 落下。

![l7a-search-guider2](figure:l7a-search-guider2)

前段只要一路正向条件，用基本引导器就够。

#### 第 91 步 把 `turbo` 连到它的 模型

从 Anima T2T 右边的「turbo」圆点拖一条到第二个 基本引导器 的「模型」上松手。

你会看到：线连上了。

![l7a-guider2-wires](figure:l7a-guider2-wires)

#### 第 92 步 把 `positive` 连到 条件

从 Anima T2T 右边的「positive」圆点再拖一条，连到第二个 基本引导器 的「条件」圆点上松手。

你会看到：线连上了。

![l7a-guider2-wires](figure:l7a-guider2-wires)

#### 第 93 步 双击放 自定义采样器（高级）（第二个）

在第二个 基本引导器 旁边的空白处双击，输入 `SamplerCustomAdvanced`，回车，放到它的右边，点一下。

你会看到：第二个 自定义采样器（高级） 落下，五个输入全空着。

![l7a-search-sca2](figure:l7a-search-sca2)

#### 第 94 步 把 随机噪波 的 噪波 连到它的 噪波

从 随机噪波 右边的「噪波」圆点再拖一条，连到它的「噪波」圆点上松手。

你会看到：线连上了。随机噪波 42 就是前段的起始噪声。

![l7a-sca1-wires](figure:l7a-sca1-wires)

#### 第 95 步 把 基本引导器② 的 引导器 连到它的 引导器

从第二个 基本引导器 右边的「引导器」圆点再拖一条，连到它的「引导器」圆点上松手。

你会看到：线连上了。

![l7a-sca1-wires](figure:l7a-sca1-wires)

#### 第 96 步 把 K采样器选择 的 采样器 连到它的 采样器

从 K采样器选择 右边的「采样器」圆点再拖一条，连到它的「采样器」圆点上松手。

你会看到：线连上了。euler 两个执行器共用。

![l7a-sca1-wires](figure:l7a-sca1-wires)

#### 第 97 步 把 分离Sigma 的 高Sigmas 连到它的 西格玛

从 分离Sigma 右边的「高Sigmas」圆点按住左键，拖到它的「西格玛」圆点上松手。

你会看到：线连上了。前段用高噪声那半张表。

![l7a-sca1-wires](figure:l7a-sca1-wires)

#### 第 98 步 把 空Latent图像 的 Latent 连到它的 Latent图像

从 空Latent图像 右边的「Latent」圆点再拖一条，连到它的「Latent图像」圆点上松手。

你会看到：线连上了。前段从纯噪声起步。五条接满。

![l7a-sca1-wires](figure:l7a-sca1-wires)

#### 第 99 步 双击放 禁用噪波

在第二个 自定义采样器（高级） 下方的空白处双击，输入 `DisableNoise`，回车，放到它的下面，点一下。

你会看到：放下的 禁用噪波：一个小节点，没有输入圆点，右边一个 噪波 输出圆点。

![l7a-search-disable](figure:l7a-search-disable)

![l7a-disable-placed](figure:l7a-disable-placed)

它不产生噪声：第二段从第一段留下的 Latent 原样开始，相当于 K采样器（高级） 的 添加噪波 disable。

#### 第 100 步 双击放 CFG引导器

在 禁用噪波 旁边的空白处双击，输入 `CFGGuider`，回车，放到 禁用噪波 的旁边，点一下。

你会看到：放下的 CFG引导器：左边 模型、正面条件、负面条件 三个输入圆点，控件 CFG 默认 8，右边 引导器 一个输出圆点。

![l7a-search-cfgguider](figure:l7a-search-cfgguider)

![l7a-cfgguider-placed](figure:l7a-cfgguider-placed)

后段 cfg 4 要负向那一路，这里必须用 CFG引导器，不能用基本引导器。

#### 第 101 步 把 `base` 连到 CFG引导器 的 模型

从 Anima T2T 右边的「base」圆点拖一条到 CFG引导器 的「模型」上松手。

你会看到：线连上了。

![l7a-cfgguider-wires](figure:l7a-cfgguider-wires)

#### 第 102 步 把 `positive` 连到 正面条件

从 Anima T2T 右边的「positive」圆点再拖一条，连到 CFG引导器 的「正面条件」圆点上松手。

你会看到：线连上了。

![l7a-cfgguider-wires](figure:l7a-cfgguider-wires)

#### 第 103 步 把 `negative` 连到 负面条件

从 Anima T2T 右边的「negative」圆点再拖一条，连到 CFG引导器 的「负面条件」圆点上松手。

你会看到：线连上了。

![l7a-cfgguider-wires](figure:l7a-cfgguider-wires)

#### 第 104 步 把 CFG引导器 的 CFG 改成 4

点 CFG 的数字框，`Ctrl+A`，输入 `4`，回车。

你会看到：CFG 4。

![l7a-cfgguider-cfg](figure:l7a-cfgguider-cfg)

#### 第 105 步 双击放 自定义采样器（高级）（第三个）

在 CFG引导器 旁边的空白处双击，输入 `SamplerCustomAdvanced`，回车，放到 CFG引导器 的旁边，点一下。

你会看到：第三个 自定义采样器（高级） 落下。

![l7a-search-sca3](figure:l7a-search-sca3)

#### 第 106 步 把 禁用噪波 的 噪波 连到它的 噪波

从 禁用噪波 右边的「噪波」圆点按住左键，拖到它的「噪波」圆点上松手。

你会看到：线连上了。

![l7a-sca2-wires](figure:l7a-sca2-wires)

#### 第 107 步 把 CFG引导器 的 引导器 连到它的 引导器

从 CFG引导器 右边的「引导器」圆点再拖一条，连到它的「引导器」圆点上松手。

你会看到：线连上了。

![l7a-sca2-wires](figure:l7a-sca2-wires)

#### 第 108 步 把 K采样器选择 的 采样器 连到它的 采样器

从 K采样器选择 右边的「采样器」圆点再拖一条，连到它的「采样器」圆点上松手。

你会看到：线连上了。euler 三个执行器共用。

![l7a-sca2-wires](figure:l7a-sca2-wires)

#### 第 109 步 把 分离Sigma 的 低Sigmas 连到它的 西格玛

从 分离Sigma 右边的「低Sigmas」圆点按住左键，拖到它的「西格玛」圆点上松手。

你会看到：线连上了。后段用低噪声那半张表。

![l7a-sca2-wires](figure:l7a-sca2-wires)

#### 第 110 步 把第二个 自定义采样器（高级） 的 Latent 连到它的 Latent图像

从第二个 自定义采样器（高级） 右边的「Latent」圆点按住左键，拖到它的「Latent图像」圆点上松手。

你会看到：线连上了。第二段从第一段跑完的半成品接着算。五条接满。

![l7a-sca2-wires](figure:l7a-sca2-wires)

#### 第 111 步 把第三个 自定义采样器（高级） 的 Latent 拖到 VAE解码② 的 Latent 上松手

从第三个 自定义采样器（高级） 右边的「Latent」圆点按住左键，拖到 VAE解码② 接着线的「Latent」圆点上松手。

你会看到：Latent 的线换成从它来，K采样器（高级）② 那条没了。两个执行器都在画布上，现在干活的是分离Sigma 这一支。

![l7a-split-to-decode](figure:l7a-split-to-decode)

#### 第 112 步 把 保存图像② 的 前缀改成 `Anima/L7_split`

点第二个 保存图像 的「文件名前缀」文本框，`Ctrl+A`，输入 `Anima/L7_split`，回车。

你会看到：框里显示 Anima/L7_split。

![l7a-prefix-split](figure:l7a-prefix-split)

#### 第 113 步 点「运行」，等 × 变回灰色

点顶栏的「运行」，等 × 变回灰色。这一趟 22 秒上下，和两段那一趟一样。

你会看到：保存图像② 里出的 Anima/L7_split 和上一趟的 Anima/L7_two 长得一模一样。两种写法算的是同一条路：随机噪波 42 就是第一段的种子，高Sigmas / 低Sigmas 就是切在 15 的那张表。

![l7a-running-split](figure:l7a-running-split)

![l7a-split-result](figure:l7a-split-result)

现在画布上是这样：

![l7a-canvas-split](figure:l7a-canvas-split)

## 记下来

#### 第 114 步 回到实验记录本，用「生成扫描」记下这一课的六行

打开实验记录本，在「生成扫描」里变量选 其它变量，取值一行一个，填下面六行，点「生成扫描」：

```
拆开 · Base 30 / cfg 1 · 基本引导器 · 15 s
拆开对照 · K采样器 30 / cfg 1 · 15 s
两段 · 切点 15 / 30 · ① Turbo cfg 1 ② Base cfg 4 · 22 s
两段 · 切点 9 / 9 · 25 s
两段 · 切点 21 / 21 · 20 s
分离Sigma · 切点 15 · 22 s
```

你会看到：表里多了六行，一个实验 ID；其它变量 一列各不相同，文件名或目录 一列自动编了号（Anima/E00x/00001 往后），下一步改。

![l7a-lab-log](figure:l7a-lab-log)

#### 第 115 步 把六行的 目的、分辨率、文件名或目录 逐格改好

六行的 目的 分别写 `拆开` / `拆开对照` / `两段` / `切点 9` / `切点 21` / `分离Sigma`，分辨率 都填 `1024`，文件名或目录 都写 `Anima/L7_ksampler ~ L7_split`。结论 一列照看过的图写：拆开 发灰、对比低，和 K采样器 cfg 1 那张一模一样；拆开对照 同一张图的另一半；两段 藏青领结、脸更圆，和单段 Base 是两张不同的图；切点 9 领结已经是 Turbo 的藏青；切点 21 cfg 4 的那段更长更慢；分离Sigma 和两段那张一模一样。

你会看到：六行的 目的 / 分辨率 / 文件名或目录 / 结论 都填好了。取值里别写半角逗号，记录本按逗号拆值。

![l7a-lab-log](figure:l7a-lab-log)

#### 第 116 步 点「+ 今日基线」

往下滚到「+ 今日基线」，点它。它从最后一行预填，照着改：模型 / LoRA 填 `base-v1.0`（按你自己定的写），采样器 / 调度器 填 `euler / simple`，cfg 填 `4`，steps 填 `30`，denoise 填 `1`。复盘 一栏写 `露口 turbo / base / positive / negative / VAE → 拆开 → 两段 → 分离Sigma`。

你会看到：「今日基线」表多了一行，检查结果是“30 行实验、6 条基线，记录合格。”——它数的是记录本里全部的行（从 00-01 到现在）。

不对的话：点完没看到。往下滚，「今日基线」表在实验表下面。

![l7a-baseline](figure:l7a-baseline)

#### 第 117 步 按 `Ctrl+S` 把 L7 存一下

按 `Ctrl+S`。

你会看到：顶栏 L7 标签页上的星号没了，工作流存回了 L7。

![l7a-saved](figure:l7a-saved)

到这里，采样器在你手里是透明的：K采样器 是五件套的打包，两段采样是全表索引上切一刀，分离Sigma 是把刀换成节点。下一课调时间表、叠引导补丁，补丁就串在 `base` 口到采样器之间的模型线上。

## 总结

你在 T2T 上另存出 L7，进子图给蓝图露了 turbo / base / positive / negative / VAE 五个口；用 K采样器 出了一张 cfg 1 的图，把五件套拆成零件接出第二支链，两张图逐像素一样、耗时也一样；然后用 K采样器（高级）×2 做了两段采样，前段 Turbo + CFG 覆盖、后段 Base，和单段 Base 对照过，练了切点 9 和 21；最后用 分离Sigma + 两个 自定义采样器（高级） 把两段又写了一遍，图和两段逐像素相同。

这一课碰到的名字：

| 名字 | 它是什么，起什么作用 | 在哪 |
|---|---|---|
| 露口 | 把子图里某个节点的输出拖到输出括号的灰点上，外面方块就多一个口；双击括号里的字改显示名 | 子图里最右边的括号 |
| turbo / base 两个模型口 | turbo 永远挂着 Turbo LoRA（蓝图里 开关 的 on_true 就是它），base 永远是素模型 | Anima T2T 右边 |
| 时间表 / 调度器 | 每一步去掉多少噪声的刻度表；30 步去噪有 31 个刻度，跟着模型走 | 基本调度器 |
| 起始噪声与种子 | 纯噪声 Latent 是采样的起点，种子决定它是哪一张噪声；拆开后种子在 随机噪波 上 | 随机噪波 |
| 引导器 | 告诉执行器每一步照哪路条件去噪；一路条件等效 cfg 1 | 基本引导器 |
| 执行器的五个必填口 | 噪波、引导器、采样器、西格玛、Latent图像，少一个报“缺少必需输入” | 自定义采样器（高级） |
| 全表索引 | 开始步数 / 结束步数按 30 步那张表数格子，切多短就跑多短，步数会减 | K采样器（高级） |
| 降噪不减步数 | K采样器 的 降噪 是先把表截短再跑，步数不减，和起止步不是一回事 | K采样器 |
| 前段定构图，后段补细节 | 构图和风格在切点之前就定了：切点 9 领结已经是 Turbo 的藏青 | 两段采样 |
| 强制 cfg | CFG 覆盖 在一段采样里把 cfg 换成一个数；cfg 1 的段上挂不挂图都一样 | CFG 覆盖 |
| 高 / 低噪声两段表 | 分离Sigma 把一张表切两半，各喂一个执行器；出来的图和两段采样逐像素一样 | 分离Sigma |
| 禁用噪波 | 不产生噪声的“空噪声”，让第二段从接手的 Latent 原样开始 | 禁用噪波 |
| 什么时候必须用 CFG引导器 | cfg 不是 1、要用负向，或模型线上挂了 NAGuidance 时，基本引导器只吃得下一路条件 | CFG引导器 |
| 图像对比 | 两张图叠一起左右看，不出文件；上游有图时接上线就显示 | 图像对比 |

这一课加的节点。界面上显示的是中文名，搜索框里输的是英文类名：

| 节点（搜索用的类名） | 值 |
|---|---|
| [K采样器选择](/nodes/KSamplerSelect/)（`KSamplerSelect`） | 采样器名称 euler（默认） |
| [基本调度器](/nodes/BasicScheduler/)（`BasicScheduler`） | 调度器 simple、步数 30、降噪 1 |
| [随机噪波](/nodes/RandomNoise/)（`RandomNoise`） | 噪波随机种 42「固定值」 |
| [基本引导器](/nodes/BasicGuider/)（`BasicGuider`） | 不动 |
| [自定义采样器（高级）](/nodes/SamplerCustomAdvanced/)（`SamplerCustomAdvanced`） | 三个（拆开、分离Sigma 前段、后段） |
| [K采样器（高级）](/nodes/KSamplerAdvanced/)（`KSamplerAdvanced`） | ① enable / 42 固定值 / 30 / 1 / 0 / 15 / enable；② disable / 42 固定值 / 30 / 4 / 15 / 30 / disable |
| [CFG 覆盖](/nodes/CFGOverride/)（`CFGOverride`） | cfg 1、起始百分比 0、结束百分比 0.5 |
| [分离Sigma](/nodes/SplitSigmas/)（`SplitSigmas`） | 步数 15 |
| [CFG引导器](/nodes/CFGGuider/)（`CFGGuider`） | CFG 4 |
| [禁用噪波](/nodes/DisableNoise/)（`DisableNoise`） | 不动 |
| [图像对比](/nodes/ImageCompare/)（`ImageCompare`） | image_a / image_b 两个 保存图像 |

[SamplerER_SDE](/nodes/SamplerER_SDE/) 和 [分离Sigma降噪](/nodes/SplitSigmasDenoise/) 这两个采样器层面的亲戚，这一课用不上：er_sde 是 45 选 1 里的一种采样方法，在 K采样器选择 的下拉里；分离Sigma降噪 是“按降噪比例切表”的另一个节点，想按比例而不是按步数切的时候才用它。模型卡推荐 er_sde 试，等你把这一课的链跑熟了再换着对比。

### 为什么拆开不省时间

K采样器 在 cfg 等于 1 的时候本来就只算正向那一路，负向那一路压根不进显卡（ComfyUI 源码 `samplers.py` 里有一行专门的判断）。基本引导器 少的是“负向那一路条件”这个输入口，不是计算量，所以拆开前后都是 15 秒。它真正的用处是拆开之后只喂一路条件、少接一条线，以及让你看清每一步到底发生了什么。

### 起止步、降噪与“两段各 30 步”

开始步数 / 结束步数是按全表索引截取的，会减步数：30 步的表切 15–30，第二段真的只跑 15 步。K采样器 的 降噪 不同，它先把表截短再跑，步数不减。想让两段各跑满 30 步，把两个 K采样器（高级） 的 步数 都设 60、切点 30，跑出来的又是另一张图，不是 15 / 30 那张的加长版（表不同，画就不同）。

## 页尾速查

### 这一课的固定值

下表是起点值，出过图、看过结果再改。

| 参数 | 取值 | 说明 |
|---|---|---|
| 起点 | 03-03 存下的 T2T，另存为 `L7` | T2T 不动；实例的控件一个不碰（种子 42、text 模板 A、value 开关关都是现成的） |
| 露口 | `turbo` ← LoRA加载器（仅模型）、`base` ← UNet加载器、`positive` ← Positive、`negative` ← Negative、`VAE` ← 加载VAE | 添加顺序 = 口的顺序，图像 在最上 |
| 拆开对照 | K采样器 base / positive / negative，种子 42 固定值、30 / 1、euler / simple、降噪 1 | 空Latent图像 1024 × 1024 批量 1（默认就是） |
| 拆开的零件 | K采样器选择 euler；基本调度器 simple / 30 / 1.0、模型 ← base；随机噪波 42 固定值；基本引导器 base + positive；自定义采样器（高级） 五口接满 | 前缀 `Anima/L7_ksampler` / `Anima/L7_guider` |
| 两段 | CFG 覆盖 turbo，1 / 0 / 0.5；① enable / 42 / 30 / 1 / 0–15 / enable；② base、disable / 42 / 30 / 4 / 15–30 / disable | 贴出来的 ② 保持「固定值」42；要是显示「随机值」，选回「固定值」 |
| 单段 Base 对照 | K采样器 的 cfg 改回 4，前缀 `Anima/L7_base` | 和 01-01 的 L0 是同一张 |
| 切点练习 | 结束步数 / 开始步数 9 / 9、21 / 21，练完改回 15 | 9 约 25 s、21 约 20 s |
| 分离Sigma | 分离Sigma 步数 15；基本引导器② turbo + positive；SCA① 高Sigmas + 随机噪波 + 基本引导器②；禁用噪波 → SCA②；CFG引导器 base / positive / negative，cfg 4；SCA② 低Sigmas + ① 的 Latent | 前缀 `Anima/L7_split`，和 `L7_two` 逐像素相同 |
| 今日基线 | `base-v1.0`、euler / simple、4、30、1 | 复盘写五段链 |
| 不加的 | ER-SDE 采样器、分离Sigma降噪、绘制文本叠加 / 图像表格 | 见总结的亲戚段 |

三版本完整基线见[三版本参数基线](/resources/param-baseline/)。

### 调参顺序

先把拆开那一段跑明白（两张逐像素相同、耗时相同），确认你在看的是采样器本身。然后动切点：15 起步，想更“Turbo”往 9 挪，想更“Base”往 21 挪，一次只挪一个数并记进记录本。cfg / steps / denoise 这三个基础值没定下来之前，不碰 分离Sigma 的 步数 之外的任何新参数；er_sde 和 分离Sigma降噪 留到链跑熟了再换着对比。

### 常见问题

| 现象 | 原因 / 处理 | 回到 |
|---|---|---|
| 节点和课文里的图画得不一样 | 你看到的是传统画布节点。回[准备课第 2 步起](/lessons/00-01-setup/#第-2-步-点左下角的设置)把 Nodes 2.0 打开（设置里的 Modern Node Design 开关），再刷新页面 | 准备课第 2 步 |
| 列表里没有 T2T | 03-03 课尾没按 `Ctrl+S`。回 03-03 第 33 步存了再来 | 第 1 步 |
| 另存之后文件名变成两截（如 T2TL7） | 点了输入框把预填的全选打掉了，字接在了后面。点进框按 `Ctrl+A` 重选，重新输入 `L7` | 第 3 步 |
| 进子图后看不到输出括号 | 它在右侧面板后面。收掉右侧面板（右上角「开关属性面板」），或在空白处按住左键往左拖画布 | 第 5 步 |
| 拖到灰点松手，弹出了搜索框 | 没对准灰点，落在了空白处。按一下 `Esc` 关掉搜索框（只按一下，按多了会退出子图） | 第 6 步 |
| 加载VAE 被左边的图标栏盖住了 | 第 5 步往左拖多了。在空白处按住左键往右拖回一点 | 第 10 步 |
| 双击括号里的字弹出的是搜索框 | 双击落在空白处了。按 `Esc` 关掉，看准那几个字再双击 | 第 12 步 |
| 回不到外面 | 没有叫「返回」的按钮。点顶栏面包屑上的 L7 | 第 17 步 |
| 两条线都叫 MODEL 分不清哪个是 Turbo | 按添加顺序：先拖的是 turbo。第 12–13 步的显示名就是干这个用的 | 第 14 步 |
| 点「运行」跳出「错误 缺少必需输入」横幅 | 横幅上写着缺哪个节道的哪个输入。把那条线接上再运行；横幅会自己更新 | 第 41 步 |
| 自定义采样器（高级） 报“缺少必需输入” | 五个输入全必填：噪波 / 引导器 / 采样器 / 西格玛 / Latent图像 | 第 41 步 |
| 拆开那张不发灰，和 K采样器 的一张发一张不发 | K采样器 的 cfg 没改成 1（默认 8）。改回 1 再运行 | 第 24 步 |
| 以为拆开会更快，耗了一小时计时 | 不省时间：cfg 1 时 K采样器 本来就只算一路。看“为什么拆开不省时间”那段 | 第 54 步 |
| 图像对比 里写着「没有可以对比的图像」 | 两个 保存图像 还没出过图（上游没图它就不显示）：先把前面接好、运行一次，有了图接上线就显示 | 第 56 步 |
| K采样器（高级） 里找不到那四个开关 | 折在「显示高级输入」里。点底部那行，按钮会变成「隐藏高级输入」 | 第 61 步 |
| CFG 覆盖 接在了 base 后面 | 它要串在 turbo 和 ① 的模型线之间。接成 base，前段就成了 Base。拔掉重接 | 第 63 步 |
| 贴出来的 K采样器（高级） 没有线 | 复制时没选中节点。点一下 ① 的标题栏再 `Ctrl+C`、`Ctrl+Shift+V` | 第 72 步 |
| 贴出来的节点种子控制不是「固定值」 | 现在这一版贴出来保持「固定值」42，不用改；要是显示「随机值」，点控制按钮选回「固定值」，不然缓存每轮失效 | 第 74 步 |
| 第二段出图是纯噪声 | ② 的 添加噪波 忘了 disable，或 ① 的 返回剩余噪波 没 enable | 第 74 / 71 步 |
| 两段的步数填成了 15 / 15 | 开始 / 结束是全表索引：15 步的表切 15，第二段没剩几步。两张步数都留在 30，切点管分段 | 第 77 步 |
| 两段出的图和单段 Base 一样 | 保存图像② 接的还是 K采样器 那一路。第 79 步把 VAE解码② 的 Latent 改接 ② | 第 79 步 |
| 分离Sigma 的 步数 填成 30 | 高Sigmas 是全表、低Sigmas 是空表，出来一张坏图，不报错。步数 填切点（15），不是总步数 | 第 89 步 |
| 分离Sigma 那支出的图和两段不一样 | 两个 自定义采样器（高级） 的 西格玛 接反了（高Sigmas 给了后段）。对调重跑 | 第 97 / 109 步 |
| 分离Sigma 那支 ② 的 Latent图像 接成了 空Latent图像 | 第二段要从 ① 的 Latent 接手，接成纯噪声两张图就对不上 | 第 110 步 |
| 后段想用负向，换了基本引导器图不对 | cfg 不是 1 必须用 CFG引导器：基本引导器只吃得下一路条件 | 第 100 步 |
| 找不到 KSamplerSelect 等节点 | 搜索框里输英文类名。这版 ComfyUI（0.47.4 起）里 SamplerER_SDE、SplitSigmasDenoise、NAGuidance 都是自带节点，搜不到多半是拼写；真缺节点去左下角「管理扩展功能」的「缺失节点」页签看 | 第 32 步 |
