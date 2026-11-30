---
title: L1 · 给管线加上开关和画幅选择
stage: 1
order: 2
summary: "学完你能给 L0 加上 Base / Turbo 开关和画幅选择器，并把它和官方模板的子图逐节点对上。"
levels: [L1]
days: [2]
promptTrack: false
prerequisites:
  - 01-01-l0-minimal
nodes:
  - ResolutionSelector
  - PrimitiveBoolean
  - LoraLoaderModelOnly
  - PrimitiveInt
  - PrimitiveFloat
  - ComfySwitchNode
tags: []
deliverable: "带 Base / Turbo 开关和画幅选择器的 L1 工作流（19 个节点），保存前缀 Anima/L1，能与官方子图逐节点对照。"
acceptance:
  - 打开官方模板进子图，在 17 个节点里认出上一课的 8 个；保存图像 和 分辨率选择器 在子图外面
  - 在 L0 上另存为 L1，L0 没被改动；保存前缀是 Anima/L1
  - 空Latent图像 的 宽度、高度 变成了输入口，由 分辨率选择器 驱动（1:1，1024 × 1024）
  - 三个 切换 的「切换」都接到同一个 布尔值；开 Turbo 时 8 步 / cfg 1，关 Turbo 时 30 步 / cfg 4
  - 开 Turbo 用种子 42 出了试稿，关 Turbo 用种子 42 出了成品，两张都和课文里的一致
  - 存过 L1：从侧栏「工作流」打开它，是 19 个节点、文件名前缀 Anima/L1
  - 搭完回子图对着表逐节点、逐数值、逐连线对照过，只有种子和两个节点名不同
  - 比较了 Turbo LoRA 强度 1.0 / 0.8 / 0.7，换了 2:3 出过一张，都记进了实验记录本
figures:
  - id: l1-wiring
    src: ../../assets/figures/l1-wiring.webp
    caption: "官方子图展开后的 19 个节点，与 L0 相比改了三处：① 画布尺寸改由 分辨率选择器 驱动；② 模型线经过 切换，一路直连、一路挂 Turbo LoRA；③ 步数与 cfg 各经过一个 切换。三个 切换 由同一个 布尔值 选"
  - id: l1-turbo-vs-full
    src: ../../assets/figures/l1-turbo-vs-full.webp
    caption: "同 seed、同提示词：Turbo（8 步 / CFG 1）与 Full（30 步 / CFG 4）并排"
    group: 开关
  - id: l1-lora-strength
    src: ../../assets/figures/l1-lora-strength.webp
    caption: "Turbo LoRA 强度 1.0 / 0.8 / 0.7 对照（种子 42，8 步 / cfg 1）"
    group: LoRA 强度
  - id: l1-ratio-2-3
    src: ../../assets/figures/l1-ratio-2-3.webp
    caption: "宽高比 2:3、百万像素 1.00、倍数 16：832 × 1248 的竖图（种子 42，模板 A，Turbo 8 步 / cfg 1，LoRA 1.0）"
    group: 画幅
  - id: l1-template-loaded
    src: ../../assets/figures/l1-template-loaded.webp
    caption: "整幅画布：模板在一张新标签页里打开。中间一个子图方块（编号 1），左下一个 分辨率选择器（编号 2），右边一个 保存图像（编号 3），左上一张便签（编号 4）"
  - id: l1-subgraph-inside
    src: ../../assets/figures/l1-subgraph-inside.webp
    caption: "子图内部整幅：顶栏多出面包屑「image_anima_base_v1 / Text to Image (Anima Base v1.0)」（编号 1），17 个节点分五个组：Load Models、Prompt、Settings (Full)、Settings (Turbo LoRA)、Image Size。两端伸出画外的线接的是子图的输入、输出节点，先不用管"
  - id: l1-subgraph-l0-nodes
    src: ../../assets/figures/l1-subgraph-l0-nodes.webp
    caption: "子图内部整幅：上一课搭的 8 个节点各标了编号。① UNet加载器 ② 加载CLIP ③ 加载VAE ④ ⑤ 两个 CLIP Text Encode ⑥ 空Latent图像 ⑦ K采样器 ⑧ VAE解码"
  - id: l1-back-outer
    src: ../../assets/figures/l1-back-outer.webp
    caption: "点面包屑的「image_anima_base_v1」之后：回到外层，还是子图、分辨率选择器、保存图像 和便签，面包屑没了"
  - id: l1-close-dialog
    src: ../../assets/figures/l1-close-dialog.webp
    caption: "对话框近景：点模板标签页的 × 之后弹出的「保存更改？」，左下是「仍然关闭」按钮（编号 1）"
  - id: l1-tab-closed
    src: ../../assets/figures/l1-tab-closed.webp
    caption: "顶栏近景：模板那张标签页已关掉，剩下的标签页里有一张叫 L0（框出）"
  - id: l1-open-l0
    src: ../../assets/figures/l1-open-l0.webp
    caption: "侧栏「工作流」面板近景：列表里的 L0 被框出（编号 1）；点开后画布是上一课的 9 个节点，面板留着不收。列表里还会有你自己存过的别的工作流"
  - id: l1-save-as-menu
    src: ../../assets/figures/l1-save-as-menu.webp
    caption: "在 L0 的标签页（框出）上点右键弹出的菜单，「另存为」（编号 1）在「保存」下面"
  - id: l1-save-dialog-l0
    src: ../../assets/figures/l1-save-dialog-l0.webp
    caption: "对话框近景：「保存工作流」对话框，输入文件名（编号 1）里预填着 L0 且全选，「确认」按钮（编号 2）"
  - id: l1-tab-l1
    src: ../../assets/figures/l1-tab-l1.webp
    caption: "顶栏和侧栏「工作流」面板：多出一个叫 L1 的标签页（框出），L0 的标签页还在；面板列表里 L0（蓝框）和 L1（绿框）都在"
  - id: l1-filename-prefix
    src: ../../assets/figures/l1-filename-prefix.webp
    caption: "保存图像 近景：文件名前缀 已改成 Anima/L1"
  - id: l1-select-sampler
    src: ../../assets/figures/l1-select-sampler.webp
    caption: "按住 Ctrl 依次点过三个节点的标题栏之后：K采样器（编号 1）、VAE解码（编号 2）、保存图像（编号 3）都带上白边，外面围着一个虚线框"
  - id: l1-canvas-room
    src: ../../assets/figures/l1-canvas-room.webp
    caption: "整幅画布：三个节点往右挪了，Positive、Negative 和 K采样器 之间空出两个节点宽的地方"
  - id: l1-resolution-added
    src: ../../assets/figures/l1-resolution-added.webp
    caption: "分辨率选择器 节点近景：宽高比 1:1 (Square)（编号 1）、百万像素 1.00（编号 2）、尺寸 1024 × 1024 1.00 MP（编号 3），右边「宽度」「高度」两个圆点（编号 4、5）；右边是 空Latent图像"
  - id: l1-resolution-multiple
    src: ../../assets/figures/l1-resolution-multiple.webp
    caption: "分辨率选择器 近景：点了「显示高级输入」之后多出一栏「倍数」（编号 1），已改成 16；尺寸那行还是 1024 × 1024 1.00 MP；底部按钮变成「隐藏高级输入」"
  - id: l1-width-dragging
    src: ../../assets/figures/l1-width-dragging.webp
    caption: "拖动中：从 分辨率选择器 的「宽度」圆点（编号 1）拖出来的线头悬在 空Latent图像 的「宽度」数字框上（编号 2），那一行左边亮起一个黄色圆点"
  - id: l1-width-input
    src: ../../assets/figures/l1-width-input.webp
    caption: "松手后：空Latent图像 的「宽度」数字框变成了输入圆点（编号 1），一条线从 分辨率选择器 连过来"
  - id: l1-height-input
    src: ../../assets/figures/l1-height-input.webp
    caption: "松手后：空Latent图像 的「宽度」「高度」都变成了输入圆点，两条线从 分辨率选择器 过来"
  - id: l1-canvas-resolution
    src: ../../assets/figures/l1-canvas-resolution.webp
    caption: "整幅画布：空Latent图像 左边多了 分辨率选择器，两条线连进 空Latent图像，其余和 L0 一样"
  - id: l1-lora-added
    src: ../../assets/figures/l1-lora-added.webp
    caption: "LoRA加载器 节点近景：LoRA名称 anima-turbo-lora-v0.2.safetensors（编号 1）、模型强度 1.00（编号 2），左边「模型」输入圆点（编号 3），右边「模型」输出圆点（编号 4）"
  - id: l1-switch-added
    src: ../../assets/figures/l1-switch-added.webp
    caption: "切换 节点近景：左边两个圆点从上到下是「为假时」（编号 1）「为真时」（编号 2），中间一个关着的「切换」开关（编号 3），右边「输出」圆点（编号 4）"
  - id: l1-link-model-false
    src: ../../assets/figures/l1-link-model-false.webp
    caption: "UNet加载器 右侧的「模型」圆点（编号 1）连到 切换 的「为假时」圆点（编号 2）"
  - id: l1-link-model-lora
    src: ../../assets/figures/l1-link-model-lora.webp
    caption: "UNet加载器 右侧的「模型」圆点（编号 1）再连一条到 LoRA加载器 左边的「模型」圆点（编号 2）：一个输出接了两条线"
  - id: l1-link-lora-true
    src: ../../assets/figures/l1-link-lora-true.webp
    caption: "LoRA加载器 右侧的「模型」圆点（编号 1）连到 切换 的「为真时」圆点（编号 2）"
  - id: l1-link-switch-model
    src: ../../assets/figures/l1-link-switch-model.webp
    caption: "切换 右侧的「输出」圆点（编号 1）连到 K采样器 的「模型」圆点（编号 2）；原来 UNet加载器 直连的那条线已经不在"
  - id: l1-canvas-model-switch
    src: ../../assets/figures/l1-canvas-model-switch.webp
    caption: "整幅画布：LoRA加载器 在 K采样器 左边那一列的最上面，它和 UNet加载器 都连进 切换，切换 连到 K采样器 的「模型」"
  - id: l1-int-30
    src: ../../assets/figures/l1-int-30.webp
    caption: "整数 节点近景：数值 一栏的数字框填着 30（编号 1），右边一个输出圆点（编号 2）；数字右边的铅笔按钮（编号 3）是「固定值」，和种子框旁边那个一样"
  - id: l1-int-8
    src: ../../assets/figures/l1-int-8.webp
    caption: "两个 整数 上下排着：上面 30，下面 8"
  - id: l1-float-4
    src: ../../assets/figures/l1-float-4.webp
    caption: "浮点数 节点近景：值 一栏的数字框填着 4.0（编号 1），右边一个输出圆点（编号 2）"
  - id: l1-float-1
    src: ../../assets/figures/l1-float-1.webp
    caption: "两个 浮点数 上下排着：上面 4.0，下面 1.0"
  - id: l1-switch-int-added
    src: ../../assets/figures/l1-switch-int-added.webp
    caption: "第二个 切换 放在两个 整数 右边、K采样器 左边"
  - id: l1-switch-float-added
    src: ../../assets/figures/l1-switch-float-added.webp
    caption: "第三个 切换 放在两个 浮点数 右边、K采样器 左边"
  - id: l1-link-30-false
    src: ../../assets/figures/l1-link-30-false.webp
    caption: "数值 30 的 整数 右侧圆点（编号 1）连到旁边 切换 的「为假时」圆点（编号 2）"
  - id: l1-link-8-true
    src: ../../assets/figures/l1-link-8-true.webp
    caption: "数值 8 的 整数 右侧圆点（编号 1）连到同一个 切换 的「为真时」圆点（编号 2）"
  - id: l1-link-switch-steps
    src: ../../assets/figures/l1-link-switch-steps.webp
    caption: "切换 右侧的「输出」圆点（编号 1）连到 K采样器 的「步数」：松手后 步数 变成了输入圆点（编号 2），一条线连过来"
  - id: l1-link-4-false
    src: ../../assets/figures/l1-link-4-false.webp
    caption: "数值 4.0 的 浮点数 右侧圆点（编号 1）连到旁边 切换 的「为假时」圆点（编号 2）"
  - id: l1-link-1-true
    src: ../../assets/figures/l1-link-1-true.webp
    caption: "数值 1.0 的 浮点数 右侧圆点（编号 1）连到同一个 切换 的「为真时」圆点（编号 2）"
  - id: l1-link-switch-cfg
    src: ../../assets/figures/l1-link-switch-cfg.webp
    caption: "切换 右侧的「输出」圆点（编号 1）连到 K采样器 的 cfg：松手后 cfg 变成了输入圆点（编号 2），一条线连过来"
  - id: l1-canvas-steps-cfg
    src: ../../assets/figures/l1-canvas-steps-cfg.webp
    caption: "整幅画布：K采样器 左边两列数字节点，四个数字各连一个 切换，两个 切换 连进 K采样器 的 步数 和 cfg；K采样器 上还留着种子、采样器名称、调度器、降噪"
  - id: l1-bool-added
    src: ../../assets/figures/l1-bool-added.webp
    caption: "布尔值 节点近景：一栏「值」，一个关着的开关（编号 1），右边一个输出圆点（编号 2）；右上方是管 cfg 的那个 切换"
  - id: l1-link-bool-1
    src: ../../assets/figures/l1-link-bool-1.webp
    caption: "布尔值 右侧的圆点（编号 1）连到管模型的那个 切换：它的「切换」开关变成了输入圆点（编号 2），一条线连过来。管步数的 切换 还没连，那一栏仍是开关"
  - id: l1-link-bool-2
    src: ../../assets/figures/l1-link-bool-2.webp
    caption: "布尔值 右侧的圆点（编号 1）再连一条到管步数的 切换 的「切换」圆点（编号 2）"
  - id: l1-link-bool-3
    src: ../../assets/figures/l1-link-bool-3.webp
    caption: "布尔值 右侧的圆点（编号 1）再连一条到管 cfg 的 切换 的「切换」圆点（编号 2）；三条线都从 布尔值 出来"
  - id: l1-canvas-all
    src: ../../assets/figures/l1-canvas-all.webp
    caption: "整幅画布：L1 搭完的样子，19 个节点。三处改动和官方子图一样：分辨率选择器 驱动尺寸，模型线经过 切换，步数与 cfg 经过 切换，三个 切换 由 布尔值 一起拨"
  - id: l1-turbo-on
    src: ../../assets/figures/l1-turbo-on.webp
    caption: "布尔值 节点近景：开关已打开（编号 1），滑块挪到右边，轨道变蓝"
  - id: l1-prompts-check
    src: ../../assets/figures/l1-prompts-check.webp
    caption: "整幅画布：Positive 里是模板 A，Negative 里是官方负向，K采样器 的种子 42、按钮是「固定值」的样子；布尔值（编号 1）开着"
  - id: l1-running-turbo
    src: ../../assets/figures/l1-running-turbo.webp
    caption: "运行中的画布：Run 栏显示 1 个活动任务，K采样器 节点上有一条进度条"
  - id: l1-turbo-result
    src: ../../assets/figures/l1-turbo-result.webp
    caption: "照课文做出来的 Turbo 试稿，这一张就是实际出的图：种子 42、模板 A、1024 × 1024、Turbo LoRA 1.0、8 步、cfg 1。樱花树下的黑长直少女，画面比 30 步那张糙一点"
  - id: l1-turbo-off
    src: ../../assets/figures/l1-turbo-off.webp
    caption: "布尔值 节点近景：开关已关上（编号 1）"
  - id: l1-running-full
    src: ../../assets/figures/l1-running-full.webp
    caption: "运行中的画布：关 Turbo 后点「运行」，K采样器 节点上有进度条，这次要走 30 步"
  - id: l1-full-result
    src: ../../assets/figures/l1-full-result.webp
    caption: "照课文做出来的 Full 成品，实际出的图：种子 42、模板 A、1024 × 1024、30 步、cfg 4、euler / simple。和 L0 那张是同一张图"
  - id: l1-subgraph-again
    src: ../../assets/figures/l1-subgraph-again.webp
    caption: "搭完再进子图：还是 17 个节点、五个组，这次每个都认得了"
  - id: l1-subgraph-settings
    src: ../../assets/figures/l1-subgraph-settings.webp
    caption: "子图内部近景：Settings (Full)、Settings (Turbo LoRA) 两组和三个 切换、布尔值。① Int (Steps) 30 ② Float (CFG) 4.0 ③ Int (Steps) 8 ④ Float (CFG) 1.0 ⑤ LoRA 1.00 ⑥ 三个 切换 ⑦ 布尔值（关）"
  - id: l1-turbo-on-practice
    src: ../../assets/figures/l1-turbo-on-practice.webp
    caption: "布尔值 节点近景：练习前把开关重新打开（编号 1）"
  - id: l1-ratio-2-3-result
    src: ../../assets/figures/l1-ratio-2-3-result.webp
    caption: "宽高比改成 2:3 (Portrait Photo)、点「运行」之后：分辨率选择器 的尺寸那行显示 832 × 1248 0.99 MP（框出），保存图像 里是一张竖图"
  - id: l1-lora-08
    src: ../../assets/figures/l1-lora-08.webp
    caption: "模型强度 改成 0.80 之后出的图，实际出的图，和页尾「LoRA 强度」组中间那张一样"
  - id: l1-lora-07
    src: ../../assets/figures/l1-lora-07.webp
    caption: "模型强度 改成 0.70 之后出的图，实际出的图，和页尾「LoRA 强度」组右边那张一样"
  - id: l1-lab-log
    src: ../../assets/figures/l1-lab-log.webp
    caption: "实验记录本页面：「生成扫描」里变量选「模型 / LoRA（强度）」、取值填 1.0, 0.8, 0.7，生成了三行"
  - id: l1-lab-log-rows
    src: ../../assets/figures/l1-lab-log-rows.webp
    caption: "实验记录本页面：加上 2:3 那一行，四行的目的和结论都填了，最后一行是今日基线，检查结果里没有红色"
transfers: true
sources:
  - badge: 官方
    url: https://github.com/Comfy-Org/workflow_templates/blob/main/templates/image_anima_base_v1.json
    note: 模板子图内部 17 节点的节点与数值
  - badge: 作者
    url: https://huggingface.co/circlestone-labs/Anima/discussions
    note: Turbo LoRA 降到 0.7 仍保持蒸馏；er_sde 配 Turbo LoRA 可能太吵
  - badge: 源码
    url: https://github.com/comfyanonymous/ComfyUI/blob/master/comfy_extras/nodes_toolkit.py
    note: ComfySwitchNode 惰性求值；ResolutionSelector 尺寸公式
verified: 2026-11-24
---

## 官方子图的样子

先看一眼官方模板把 L0 做成了什么样，再回来自己搭。

#### 第 1 步 点侧栏的「模板」，搜 Anima，选那一张

点侧栏的「模板」，在搜索框输 `Anima`，点「Anima Base v1：文生图」那一张。

你会看到：模板在一张新标签页里打开。画布上只有一个大方块、一个 分辨率选择器、一个 保存图像 和一张便签。

![l1-template-loaded](figure:l1-template-loaded)

那个大方块叫子图，是把一组节点打包成一个节点。点它最底下的「进入子图」能进去看里面。

#### 第 2 步 点子图底部的「进入子图」

把鼠标放到子图方块上，点它最底下一栏的「进入子图」。

你会看到：进了子图内部，顶栏多出一条面包屑。画布上 17 个节点，分成五个组。

不对的话：双击了子图，弹出了改名框或者选中了里面的字。按 Esc。这一版界面双击进不去子图，要点「进入子图」。

不对的话：右边的 K采样器、VAE解码 被右侧面板挡着，字也小。在空白处按住左键往左拖动画布，滚轮向上滚放大。

![l1-subgraph-inside](figure:l1-subgraph-inside)

面包屑是顶栏上多出来的那条，写着「image_anima_base_v1 / Text to Image (Anima Base v1.0)」。前一段是这张标签页的名字。它记着你在第几层，点前面那段就能退回外层。

#### 第 3 步 找出上一课搭的 8 个节点

在五个组里找出上一课搭的节点。Load Models 组里是三个加载器，Prompt 组里是两个 CLIP文本编码。Image Size 组里是 空Latent图像，右边是 K采样器 和 VAE解码。

你会看到：节点和取值和你上一课搭的一样，只有 Positive 里的提示词不同。它是模板自带的示例提示词，你的是模板 A。Positive 和 Negative 在这里叫 CLIP Text Encode，括号里写着 Positive Prompt、Negative Prompt。保存图像 不在里面，它在外面。

不对的话：找不到第五个组。它的标题「Image Size(1MP))」被 Prompt 组压住了一半，就是 空Latent图像 外面那个框。

![l1-subgraph-l0-nodes](figure:l1-subgraph-l0-nodes)

另外九个节点就是这一课要加的：两个 整数、两个 浮点数、一个 LoRA加载器。还有三个 切换、一个 布尔值。加上外面的 分辨率选择器，一共十个。先不用弄懂，搭完再回来对。

#### 第 4 步 点面包屑里的「image_anima_base_v1」退出来

点顶栏面包屑里的「image_anima_base_v1」。

你会看到：回到外层，还是那个子图、分辨率选择器、保存图像 和便签。面包屑没了。

![l1-back-outer](figure:l1-back-outer)

#### 第 5 步 点这张标签页右边的 ×

点这张标签页右边的 ×。

你会看到：弹出「保存更改？」对话框，问你要不要保存。这张没改过什么，但进过子图、动过视图都算改过，所以它一定会问。

![l1-close-dialog](figure:l1-close-dialog)

#### 第 6 步 点「仍然关闭」

点对话框里的「仍然关闭」。

你会看到：标签页没了。剩下的标签页里有一张叫 L0，是上一课存的；没有的话，下一步从侧栏打开它。

![l1-tab-closed](figure:l1-tab-closed)

## 另存为 L1

L1 是在 L0 上加节点。先把 L0 另存一份，L0 本身不动。

#### 第 7 步 点侧栏的「工作流」，点 L0

点侧栏的「工作流」，在列表里点 L0。

你会看到：画布上是上一课搭的 9 个节点、9 条线，标签页叫 L0。面板留着不收，不用管它。

不对的话：L0 的标签页本来就开着，直接点那个标签页。

不对的话：只看得到左边的几个节点。打开时用的是上次存的视图。滚轮向下滚把画布缩小，再在空白处按住左键拖动画布，把 9 个节点都露出来。

![l1-open-l0](figure:l1-open-l0)

#### 第 8 步 在 L0 的标签页上点右键

把鼠标放到顶栏 L0 那张标签页上，点右键。

你会看到：弹出一个菜单，从「重命名」到「关闭其他标签」，中间有「另存为」。

不对的话：按了 `Ctrl+S`，什么都没弹。存过的工作流上 `Ctrl+S` 是直接存回 L0，不弹对话框。这一步还没改东西，存回去也没关系。

![l1-save-as-menu](figure:l1-save-as-menu)

#### 第 9 步 点「另存为」

点菜单里的「另存为」。

你会看到：弹出「保存工作流」对话框，输入框里预填着 L0，而且已经全选了。

![l1-save-dialog-l0](figure:l1-save-dialog-l0)

#### 第 10 步 输入 `L1`，点「确认」

输入 `L1`，点「确认」。

你会看到：多出一个叫 L1 的标签页，L0 的标签页还在。侧栏「工作流」里 L0 和 L1 都在。

![l1-tab-l1](figure:l1-tab-l1)

#### 第 11 步 把文件名前缀改成 `Anima/L1`

点 保存图像 的「文件名前缀」文本框，`Ctrl+A` 全选，输入 `Anima/L1`，回车。

你会看到：框里显示 Anima/L1。这一课出的图存进输出目录的 Anima 文件夹，文件名以 L1 开头。

![l1-filename-prefix](figure:l1-filename-prefix)

## 画幅选择器

上一课的 1024 × 1024 是手填在 空Latent图像 里的。官方模板用 分辨率选择器 算出宽高再喂给它，换比例只改一处。中间要加两列节点，先腾地方。

#### 第 12 步 按住 Ctrl，依次点三个节点的标题栏

点一下 K采样器 的标题栏，按住 `Ctrl`，再点 VAE解码 和 保存图像 的标题栏。

你会看到：三个节点都带上白边，外面围着一个虚线框，表示一起选中了。

不对的话：在空白处按住左键拖，画布动了，什么都没选中。空白处拖动是挪画布，要多选得按住 `Ctrl` 点。

![l1-select-sampler](figure:l1-select-sampler)

#### 第 13 步 按住 K采样器 的标题栏往右拖

按住 K采样器 的标题栏往右拖，拖到它和 Negative 之间空出两个节点宽的地方，松手。在空白处点一下。

你会看到：三个节点一起往右挪了，Positive、Negative 和 K采样器 之间空出一大块。白边没了。

![l1-canvas-room](figure:l1-canvas-room)

#### 第 14 步 加一个 分辨率选择器

在 空Latent图像 左边的空白处双击，输入 `ResolutionSelector`，回车。把节点放到 空Latent图像 左边，点一下。

你会看到：分辨率选择器 节点，三栏。宽高比 1:1 (Square)，百万像素 1.00，尺寸 1024 × 1024 1.00 MP。右边两个圆点，上面「宽度」，下面「高度」。

不对的话：空Latent图像 左边没有空白处。点左侧「工作流」面板右上角的 × 把它收起来。滚轮向下滚缩小画布，再在空白处按住左键往右拖，腾出左边的地方。

![l1-resolution-added](figure:l1-resolution-added)

分辨率选择器 按比例和总像素算出宽高。比例 1:1、百万像素 1.00，算出来就是 1024 × 1024。和上一课手填的一样。百万像素调大，图就大，也更吃显存；比例换成 2:3 就成了竖图。

#### 第 15 步 点「显示高级输入」，把「倍数」改成 16

点 分辨率选择器 底部的「显示高级输入」。点多出来的「倍数」数字框，`Ctrl+A`，输入 `16`，回车。

你会看到：多出一栏「倍数」，显示 16。尺寸那行还是 1024 × 1024 1.00 MP。

![l1-resolution-multiple](figure:l1-resolution-multiple)

倍数 是算出来的宽高要凑成的倍数。官方模板用的是 16。刚加上的节点默认是 8，1:1 时算出来一样，换成 2:3 就和课文不一样了，所以先改成 16。

#### 第 16 步 把「宽度」拖到 空Latent图像 的「宽度」数字框上

从 分辨率选择器 右边的「宽度」圆点按住左键，拖到 空Latent图像 的「宽度」数字框上。那一行左边亮起一个黄色圆点，再松手。

你会看到：松手后 空Latent图像 的「宽度」数字框变成了一个输入圆点。一条线从 分辨率选择器 连过来，框里不再能填数字。

不对的话：松手在空白处，弹出了搜索框。按 Esc 取消，重拖一次，线头要落在数字框上。

![l1-width-dragging](figure:l1-width-dragging)

![l1-width-input](figure:l1-width-input)

**把控件拖成输入口，是这一级的通用技巧。** 数字不再由这个节点自己填，改由上游节点给。下一课的批量实验全靠它。

#### 第 17 步 把「高度」拖到 空Latent图像 的「高度」数字框上

同样再拖一条：从「高度」圆点拖到 空Latent图像 的「高度」数字框上松手。

你会看到：「高度」也变成了输入圆点，两条线从 分辨率选择器 过来。

![l1-height-input](figure:l1-height-input)

现在画布上是这样：

![l1-canvas-resolution](figure:l1-canvas-resolution)

## 模型开关

Turbo 是挂在主模型上的一个 LoRA 文件。挂上它 8 步就能出图，拿来试提示词；出成品时摘掉，回到 30 步。切换 节点管挂不挂，不用每次手动接线。

#### 第 18 步 加一个 LoRA加载器（仅模型），选 Turbo LoRA

在 Positive 右边、K采样器 左边空出来的地方双击，输入 `LoraLoaderModelOnly`，回车。把节点放到那一列的最上面，点一下。把「LoRA名称」选成 `anima-turbo-lora-v0.2.safetensors`。

你会看到：LoRA加载器 节点，左右各一个薰衣草色的「模型」圆点。LoRA名称 一栏显示 anima-turbo-lora-v0.2.safetensors，模型强度 1.00。

不对的话：下拉里没有这个文件。回准备课把 LoRA 放进 `models\loras\`，放好后按 `R`。

![l1-lora-added](figure:l1-lora-added)

LoRA 是挂在主模型上的一个小文件，改画风、改速度。Turbo LoRA 让模型 8 步就出图。模型强度 是挂多重，1.00 是全挂，后面的练习会试 0.8 和 0.7。

#### 第 19 步 加一个 切换

在 LoRA加载器 右边、K采样器 左边的空白处双击，输入 `ComfySwitchNode`，回车。把节点放到两者中间，点一下。

你会看到：切换 节点。左边两个圆点从上到下是「为假时」「为真时」，中间一个关着的「切换」开关，右边一个「输出」圆点。

![l1-switch-added](figure:l1-switch-added)

切换 是个岔路口。两路从「为真时」「为假时」进来。「切换」那一栏说了算，选中的那路从「输出」出去。**它只算被选中的那一路。** 关着 Turbo 时，LoRA 那一路不会被计算，也不进显存。

#### 第 20 步 把 UNet加载器 连到 切换 的「为假时」

从 UNet加载器 右边的「模型」圆点按住左键，拖到 切换 的「为假时」上松手。

你会看到：一条薰衣草色的线连上了。这是不挂 LoRA 的那一路。

![l1-link-model-false](figure:l1-link-model-false)

#### 第 21 步 把 UNet加载器 连到 LoRA加载器

从 UNet加载器 右边的「模型」圆点再拖一条出来。落到 LoRA加载器 左边的「模型」圆点上松手。

你会看到：第二条薰衣草色的线。一个输出圆点可以接好几条线。

![l1-link-model-lora](figure:l1-link-model-lora)

#### 第 22 步 把 LoRA加载器 连到 切换 的「为真时」

从 LoRA加载器 右边的「模型」圆点拖到 切换 的「为真时」圆点上松手。

你会看到：线连上了。这是挂 LoRA 的那一路。

![l1-link-lora-true](figure:l1-link-lora-true)

#### 第 23 步 把 切换 连到 K采样器 的「模型」

从 切换 右边的「输出」圆点拖到 K采样器 左边的「模型」圆点上松手。

你会看到：原来 UNet加载器 直连 K采样器 的那条线没了。换成从 切换 出来的一条，模型线现在经过开关。一个输入只能接一条线，新的会把旧的顶掉，不用手动删。

![l1-link-switch-model](figure:l1-link-switch-model)

现在画布上是这样：

![l1-canvas-model-switch](figure:l1-canvas-model-switch)

## 步数与 CFG 开关

步数和 cfg 也要跟着开关走：关 Turbo 时 30 步、cfg 4，开 Turbo 时 8 步、cfg 1。两套数字各做成节点，各经一个 切换 送给 K采样器。

#### 第 24 步 加一个 整数，数值填 30

在 LoRA加载器 下面的空白处双击，输入 `PrimitiveInt`，回车，把节点放到 LoRA加载器 正下方点一下。点「数值」的数字框，`Ctrl+A`，输入 `30`，回车。

你会看到：整数 节点，数值 一栏显示 30，右边一个圆点。数字右边的铅笔按钮写着「固定值」，不用动。

![l1-int-30](figure:l1-int-30)

整数 节点就是把一个数字做成节点，好接到别处。K采样器 的 步数 这一课不再手填，改成从外面喂进去。

#### 第 25 步 加一个 整数，数值填 8

同样再加一个：双击它下面的空白处，输入 `PrimitiveInt`，回车，放到第一个 整数 正下方点一下。数值 填 `8`。

你会看到：第二个 整数 节点，数值 一栏显示 8。

![l1-int-8](figure:l1-int-8)

#### 第 26 步 加一个 浮点数，数值填 4

在两个 整数 下面的空白处双击，输入 `PrimitiveFloat`，回车，放好点一下。值 填 `4`。

你会看到：浮点数 节点，值 一栏显示 4.0，右边一个圆点。

![l1-float-4](figure:l1-float-4)

浮点数 和 整数 一样，只是数字带小数。cfg 是浮点数。

#### 第 27 步 加一个 浮点数，数值填 1

同样再加一个：双击它下面的空白处，输入 `PrimitiveFloat`，回车，放到正下方点一下。值 填 `1`。

你会看到：第二个 浮点数 节点，值 一栏显示 1.0。

![l1-float-1](figure:l1-float-1)

#### 第 28 步 在两个 整数 右边加一个 切换

在两个 整数 和 K采样器 之间的空白处双击，输入 `ComfySwitchNode`，回车，放到中间点一下。

你会看到：第二个 切换 节点，和第一个长得一样。

![l1-switch-int-added](figure:l1-switch-int-added)

#### 第 29 步 在两个 浮点数 右边再加一个 切换

同样在两个 浮点数 和 K采样器 之间再加一个 `ComfySwitchNode`。

你会看到：第三个 切换 节点。

![l1-switch-float-added](figure:l1-switch-float-added)

#### 第 30 步 把 30 连到 切换 的「为假时」

从数值 30 那个 整数 右边的圆点拖到它旁边 切换 的「为假时」圆点上松手。

你会看到：一条线连上了。关 Turbo 时走这条路。

![l1-link-30-false](figure:l1-link-30-false)

#### 第 31 步 把 8 连到 切换 的「为真时」

从数值 8 那个 整数 右边的圆点拖到同一个 切换 的「为真时」圆点上松手。

你会看到：第二条线连上了。开 Turbo 时走这条路。

![l1-link-8-true](figure:l1-link-8-true)

#### 第 32 步 把 切换 连到 K采样器 的「步数」

从 切换 右边的「输出」圆点拖到 K采样器 的「步数」数字框上。那一行左边亮起黄色圆点再松手。

你会看到：「步数」数字框变成输入圆点，一条线连过来。K采样器 上原来的 30 不再显示。

![l1-link-switch-steps](figure:l1-link-switch-steps)

#### 第 33 步 把 4 连到 切换 的「为假时」

从数值 4.0 那个 浮点数 右边的圆点拖到它旁边 切换 的「为假时」圆点上松手。

你会看到：线连上了。

![l1-link-4-false](figure:l1-link-4-false)

#### 第 34 步 把 1 连到 切换 的「为真时」

从数值 1.0 那个 浮点数 右边的圆点拖到同一个 切换 的「为真时」圆点上松手。

你会看到：第二条线连上了。

![l1-link-1-true](figure:l1-link-1-true)

#### 第 35 步 把 切换 连到 K采样器 的 cfg

从 切换 右边的「输出」圆点拖到 K采样器 的 cfg 数字框上。那一行左边亮起黄色圆点再松手。

你会看到：cfg 数字框变成输入圆点，一条线连过来。

![l1-link-switch-cfg](figure:l1-link-switch-cfg)

现在画布上是这样。K采样器 上还留着的参数是种子、采样器名称、调度器和 降噪：

![l1-canvas-steps-cfg](figure:l1-canvas-steps-cfg)

## 总开关

三个 切换 各管一路，得有一个地方一起拨。布尔值 节点就是那个总开关。

#### 第 36 步 加一个 布尔值

在两个 浮点数 下面的空白处双击，输入 `PrimitiveBoolean`，回车，放到那一列的最下面点一下。

你会看到：布尔值 节点，一栏「值」，一个关着的开关，右边一个圆点。

![l1-bool-added](figure:l1-bool-added)

布尔值 就是只有开、关两种值的节点。它右边的圆点接给三个 切换 的「切换」那一栏，三个 切换 就一起动。

#### 第 37 步 把 布尔值 连到第一个 切换 的「切换」

从 布尔值 右边的圆点按住左键，拖到管模型的那个 切换 的「切换」开关上。开关左边亮起黄色圆点再松手。

你会看到：开关变成了一个「切换」输入圆点，一条线连过来。和第 16 步一样，是把控件拖成输入口。

![l1-link-bool-1](figure:l1-link-bool-1)

#### 第 38 步 把 布尔值 连到第二个 切换 的「切换」

从 布尔值 右边的圆点再拖一条，到管步数的那个 切换 的「切换」开关上松手。

你会看到：它的开关也变成了输入圆点，第二条线连上来。

![l1-link-bool-2](figure:l1-link-bool-2)

#### 第 39 步 把 布尔值 连到第三个 切换 的「切换」

再拖一条，到管 cfg 的那个 切换 的「切换」开关上松手。

你会看到：第三条线连上了。

![l1-link-bool-3](figure:l1-link-bool-3)

**三个切换的「切换」都要接到同一个布尔值，少接一个它就不跟着动。** 搭完了，整张是这样：

![l1-canvas-all](figure:l1-canvas-all)

按 `Ctrl+S` 存一下。存下来的 L1 就是这 19 个节点，后面的课都从它出发。

## Turbo 试稿

先开 Turbo，8 步出一张，看提示词对不对。

#### 第 40 步 点 布尔值 上的开关

点 布尔值 节点上的开关。

你会看到：开关变成开着的样子，滑块挪到右边，轨道变蓝。三个 切换 自己没有变化。

![l1-turbo-on](figure:l1-turbo-on)

#### 第 41 步 看一眼 Positive、Negative 和种子

看一眼 Positive 和 Negative 里还是上一课填的模板 A 和官方负向。再看 K采样器：种子是 42，种子框右边的按钮是「固定值」的样子。

你会看到：三样都没变。这一课不改它们。

不对的话：种子框右边的按钮是「随机值」的样子。点它选「固定值」，种子填 `42`。

![l1-prompts-check](figure:l1-prompts-check)

#### 第 42 步 点「运行」

点画布上方 Run 栏里的「运行」。

你会看到：Run 栏显示 1 个活动任务，K采样器 节点上出现一条进度条。8 步很快就走完。

![l1-running-turbo](figure:l1-running-turbo)

#### 第 43 步 等进度条走完

等进度条走完。

你会看到：保存图像 节点里出现一张图，和下面这张一样。

不对的话：保存图像 只露出半截，被右侧面板挡着。在空白处按住左键往左拖动画布，让它整个露出来。

![l1-turbo-result](figure:l1-turbo-result)

**Turbo 下负向提示词无效。** 这时 cfg 是 1，Negative 里写什么都不起作用。想要什么直接写进 Positive。Turbo 出得快，画面比 30 步的糙一点，拿来试提示词、找构图够用。

## Full 成品

构图定了就关 Turbo，用同一个种子出成品。

#### 第 44 步 再点一下 布尔值 上的开关

再点一下 布尔值 节点上的开关。

你会看到：开关回到关着的样子。

![l1-turbo-off](figure:l1-turbo-off)

#### 第 45 步 点「运行」

点「运行」。

你会看到：进度条出现，这次要走 30 步。

![l1-running-full](figure:l1-running-full)

#### 第 46 步 等进度条走完

等进度条走完。

你会看到：保存图像 里新出一张。同一构图，细节比 Turbo 那张干净，和下面这张一样。

![l1-full-result](figure:l1-full-result)

两张并排就是页尾「开关」组那张对照。文件在输出目录的 `Anima` 文件夹里，以 `L1_` 开头，序号往后排。

## 逐节点对照

搭完了，再进一次官方子图，这次每个节点你都认得了。

#### 第 47 步 像开头那样开模板、进子图

点侧栏的「模板」，搜 `Anima`，点「Anima Base v1：文生图」，点子图底部的「进入子图」。

你会看到：和开头一样的 17 个节点、五个组。

![l1-subgraph-again](figure:l1-subgraph-again)

#### 第 48 步 对着总结里的表核一遍

对着下面「总结」里的对照表，逐节点、逐数值、逐连线核一遍。

你会看到：17 个节点和你搭的一样。只有两处不同：它的 K采样器 种子是随机值，Positive、Negative 的名字是英文。两处都不用改。

![l1-subgraph-settings](figure:l1-subgraph-settings)

看完点面包屑退出来，关掉这张标签页。

## 练习

下面每次只改一个地方，改完和页尾的对照图比一比。

#### 第 49 步 把 布尔值 上的开关重新打开

点 布尔值 节点上的开关，把它打开。

你会看到：开关变成开着的样子。

![l1-turbo-on-practice](figure:l1-turbo-on-practice)

#### 第 50 步 把宽高比改成 2:3，再运行

点 分辨率选择器 的「宽高比」下拉框，选「2:3 (Portrait Photo)」。点「运行」。

你会看到：尺寸那行变成 832 × 1248 0.99 MP。保存图像 里出一张竖图，和页尾「画幅」组那张一样。

![l1-ratio-2-3-result](figure:l1-ratio-2-3-result)

#### 第 51 步 宽高比改回 1:1，模型强度 改成 0.8，再运行

把「宽高比」选回「1:1 (Square)」。点 LoRA加载器 的「模型强度」数字框，`Ctrl+A`，输入 `0.8`，回车。点「运行」。

你会看到：一张 8 步的图，细节和颜色跟 1.0 那张略有不同。和页尾「LoRA 强度」组中间那张一样。

不对的话：列表里没有「1:1 (Square)」。列表停在选中的那一项上，往上滚一格才看到。也可以在下拉顶上的搜索框里输 `1:1`。

![l1-lora-08](figure:l1-lora-08)

#### 第 52 步 只把 模型强度 改成 0.7，再运行

把「模型强度」改成 `0.7`，点「运行」。

你会看到：第三张，和页尾「LoRA 强度」组右边那张一样。

![l1-lora-07](figure:l1-lora-07)

作者说强度低到 0.7 仍能保持 Turbo 的速度，画面更多样。三张里挑一张你觉得顺眼的，记下它的强度。

#### 第 53 步 用「生成扫描」记下三行强度记录

打开[实验记录本](/tools/lab-log/)。在「生成扫描」里变量选「模型 / LoRA（强度）」，取值填 `1.0, 0.8, 0.7`，点「生成扫描」。

你会看到：表里多了三行，只有 模型 / LoRA（强度）一列不同。

![l1-lab-log](figure:l1-lab-log)

#### 第 54 步 补上 2:3 那一行，写今日基线

点「+ 新实验」再加一行：分辨率 填 `832×1248`，模型 / LoRA（强度）写 `Turbo 1.0`。四行的 目的 与 结论（好 / 坏 / 为什么）两列手写，文件名或目录列写 `Anima/L1`。最后点「+ 今日基线」。

你会看到：四行记录加一条今日基线，检查结果里没有红色。

不对的话：点完没看到新行。它加在表的最下面，往下滚一页。右边的 结论、文件名或目录 两列，要把表往左拖才看得到。

![l1-lab-log-rows](figure:l1-lab-log-rows)

## 总结

你在 L0 上加了 10 个节点，改了三处。画布尺寸改由 分辨率选择器 算，喂给 空Latent图像 的输入口。模型线经过一个 切换，一路直连、一路挂 Turbo LoRA。步数和 cfg 各经过一个 切换。三个 切换 由同一个 布尔值 拨。拨到一边 8 步出试稿，拨回另一边 30 步出成品。官方模板的子图就是这样连的。

![l1-wiring](figure:l1-wiring)

这一课碰到的名字：

| 名字 | 它是什么，起什么作用 | 在哪 |
|---|---|---|
| 子图 | 把一组节点打包成一个节点；点它底部的「进入子图」进去看，点面包屑退出来 | 官方模板的画布中间 |
| 面包屑 | 顶栏上记着你在第几层的那条；点前面那段退回外层 | 顶栏左侧，进了子图才有 |
| 输入口 | 控件变成的端口，数值改由上游节点给；把控件拖成输入口是这一级的通用技巧 | 空Latent图像 的 宽度、高度；K采样器 的 步数、cfg |
| 「工作流」面板 | 侧栏里列出存过的工作流，点一个打开 | 侧栏 |

| 名字 | 它是什么，起什么作用 | 在哪 |
|---|---|---|
| 宽高比 | 画面的长宽比；1:1 是方图，2:3 是竖图 | 分辨率选择器 第 1 栏 |
| 百万像素 | 画面总像素；调大图就大，也更吃显存 | 分辨率选择器 第 2 栏 |
| 模型强度 | LoRA 挂多重；1.00 全挂，低了画面更多样 | LoRA加载器 第 2 栏 |

这一课加的 10 个节点。界面上显示的是中文名，搜索框里输的是英文类名：

| 节点（搜索用的类名） | 一句话 |
|---|---|
| [分辨率选择器](/nodes/ResolutionSelector/)（`ResolutionSelector`） | 按比例和总像素算出宽高 |
| [LoRA加载器（仅模型）](/nodes/LoraLoaderModelOnly/)（`LoraLoaderModelOnly`） | 在主模型上挂一个 LoRA |
| [切换](/nodes/ComfySwitchNode/)（`ComfySwitchNode`），三个 | 岔路口，只算选中的那一路 |
| [整数](/nodes/PrimitiveInt/)（`PrimitiveInt`），两个 | 把一个整数做成节点：30 和 8 |
| [浮点数](/nodes/PrimitiveFloat/)（`PrimitiveFloat`），两个 | 把一个小数做成节点：4 和 1 |
| [布尔值](/nodes/PrimitiveBoolean/)（`PrimitiveBoolean`） | 总开关，只有开、关两种值 |

对照表。左边是官方子图里的叫法，中间是你搭的，右边是两边的值。子图里 17 个，外面 2 个：

| 官方子图里叫 | 你搭的 | 值 | 不一样的地方 |
|---|---|---|---|
| UNet加载器 | 同 | anima-base-v1.0.safetensors | |
| 加载CLIP | 同 | qwen_3_06b_base.safetensors，stable_diffusion | |
| 加载VAE | 同 | qwen_image_vae.safetensors | |
| CLIP Text Encode (Positive Prompt) | Positive | 模板 A | 它是模板自带的示例提示词 |
| CLIP Text Encode (Negative Prompt) | Negative | 官方负向 | 同一句 |
| 空Latent图像（Image Size 组） | 同 | 1024 × 1024，批量 1 | 宽高都是输入口，两边一样 |
| K采样器 | 同 | euler，simple，降噪 1.00 | 它的种子是随机值 755918130909406，你的是固定值 42；步数、cfg 都是输入口 |
| VAE解码 | 同 | | |
| Int (Steps)，两个 | 整数，两个 | 30 和 8 | 只有名字不同 |
| Float (CFG)，两个 | 浮点数，两个 | 4.0 和 1.0 | 只有名字不同 |
| LoRA加载器（仅模型） | 同 | anima-turbo-lora-v0.2.safetensors，1.00 | |
| 切换，三个 | 同 | | 管模型、管步数、管 cfg 各一个，两边的接法一样 |
| 布尔值 | 同 | 关 | |
| 分辨率选择器（子图外面） | 同 | 1:1 (Square)，1.00，16 | |
| 保存图像（子图外面） | 同 | 文件名前缀：它是 Anima，你是 Anima/L1 | |

## 页尾速查

### 参数与取值

下表的数值都是起点值，出过图、看过结果再改。

| 参数 | 取值 | 说明 |
|---|---|---|
| 宽高比 / 百万像素 | 1:1 (Square) / 1.00 | 1024 × 1024 起步。各比例的实际尺寸见下表 |
| 种子 | 42，选「固定值」 | 开关两边用同一个种子，两张才好并排比 |
| 正向 / 负向 | 模板 A / 官方负向 | 都是 L0 里填好的，这一课不改 |
| 模型强度 | 1.00 | 起步值。0.8、0.7 见练习 |
| 采样器名称 / 调度器 | `euler` / `simple` | 开关两边共用，不经过 切换 |

分辨率选择器 的尺寸，按源码公式算，宽高都是 16 的倍数。模板默认是 1.0 MP 这一列：

| 比例 | 0.5 MP | 1.0 MP（模板默认） | 1.5 MP |
|---|---|---|---|
| 1:1 | 720×720 | 1024×1024 | 1248×1248 |
| 2:3 / 3:2 | 592×880 / 880×592 | 832×1248 / 1248×832 | 1024×1536 / 1536×1024 |
| 3:4 / 4:3 | 624×832 / 832×624 | 880×1184 / 1184×880 | 1088×1456 / 1456×1088 |
| 9:16 / 16:9 | 544×960 / 960×544 | 768×1360 / 1360×768 | 944×1680 / 1680×944 |
| 21:9 | 1104×480 | 1568×672 | 1920×816 |

开关两边的取值，也是起点值：

| 开关 | Full（布尔值 关） | Turbo（布尔值 开） |
|---|---|---|
| 模型 | Base | Base + Turbo LoRA 1.00。也可以把 UNet加载器 换成 `anima-turbo-v1.1` 整模型，再把 LoRA 那一路的强度设成 0 |
| 步数 / cfg | 30 / 4 | 8 / 1 |
| 负向提示词 | 有效 | 无效 |
| 适用 | 出成品 | 试提示词、找构图 |

### 常见问题

| 现象 | 原因 / 处理 | 回到 |
|---|---|---|
| 节点和课文里的图画得不一样 | 你看到的是传统画布节点。回[准备课第 2 步起](/lessons/00-01-setup/#第-2-步-点左下角的设置)把 Nodes 2.0 打开（设置里的 Modern Node Design 开关），再刷新页面 | 准备课第 2 步 |
| 双击子图，弹出了改名框或者选中了字 | 这版界面双击进不去子图。按 Esc，点子图最底下的「进入子图」 | 第 2 步 |
| 关模板标签页时问要不要保存 | 进过子图、动过视图都算改过，所以会问。点「仍然关闭」 | 第 5 步 |
| 按 `Ctrl+S` 没弹对话框，也没有 L1 | 存过的工作流上 `Ctrl+S` 是直接存回原文件。另存为要在标签页上点右键 | 第 8 步 |
| 侧栏「工作流」里没有 L0 | 上一课没存。回 L0 那课第 2 步，按 `Ctrl+S` 存成 L0 再来 | 第 7 步 |
| 在空白处按住左键拖，想框选节点，画布却动了 | 空白处拖动是挪画布。多选要按住 `Ctrl` 逐个点标题栏 | 第 12 步 |
| 把线拖到数字框上，松手后弹出了搜索框 | 线头落在了空白处。按 Esc 取消，重拖，线头要落在数字框上，那一行左边亮起黄色圆点再松手 | 第 16 步 |
| 数字框还能填，没变成输入口 | 线没落到数字框上。看上一条 | 第 16 步 |
| 切换 上找不到「切换」圆点 | 刚加上的 切换 那一栏是开关。把 布尔值 的线拖到开关上，它才变成输入圆点 | 第 37 步 |
| 切换开关没反应 | 三个 切换 的「切换」都要接到同一个 布尔值，少一个它就不跟着动 | 第 37 步 |
| 宽高比换成 2:3，尺寸是 840 × 1256，不是 832 × 1248 | 分辨率选择器 的「倍数」还是默认的 8。点「显示高级输入」，把「倍数」改成 16 | 第 15 步 |
| 开 Turbo 后“AI 味”很重 | 作者建议：降 LoRA 强度、去掉质量标签、正向加 `anime coloring` | 练习 |
| 开 Turbo 后线条发噪发糊 | 别用 `er_sde`，换 `euler`（作者说明） | 第 42 步 |
| 负向提示词在 Turbo 下没效果 | 正常。cfg 1 下负向无效，把想要的东西写进正向 | 第 43 步 |
| 想用 1.5 MP 又怕崩图 | 先试 1.25 MP；或挂 `anima-highres-aesthetic-boost` LoRA（阶段 3 讲） | 页尾速查 |
| 新节点没地方放 | 窗口不够宽。先收起左侧的「工作流」面板，滚轮向下滚把画布缩小，在空白处按住左键拖动画布，再拖标题栏挪节点 | 第 14 步 |
| 拖动画布，视图一下子跳到别处 | 按到右下角的小地图上了，小地图点哪儿视图就挪到哪儿。在别处的空白处按住左键拖 | 第 7 步 |
| 从圆点拖线，线拖不出来 | 刚加的节点还选着，它上方浮着的工具栏挡住了圆点。在空白处点一下再拖 | 第 33 步 |
| 下一课打开 L1，只有 9 个节点 | 上一课搭完没有按 `Ctrl+S`，存下来的还是刚另存时的那份。回到那一课的 L1 标签页按 `Ctrl+S` | 第 39 步 |
| 出的图和课文里的不一样 | 先核对 布尔值 的开关联同课文那一步，再核对种子是不是 42、提示词是不是上一课那两句 | 第 41 步 |
| 改了数字，出的图和对照图不一样 | 数字接在了原来后面。点数字框后按 `Ctrl+A` 再输 | 第 51 步 |
