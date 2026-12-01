---
title: L2 · 批量出对照图，把参数扫一遍
stage: 2
order: 1
summary: "学完你能让工作流一次运行出一整组带标签的对照图，用它扫完 cfg、steps、采样器和调度器，定下自己的参数基线。"
levels: [L2]
days: [3, 4]
promptTrack: false
prerequisites:
  - 01-02-l1-controllable
nodes:
  - CreateList
  - PrimitiveFloat
  - PrimitiveString
  - PrimitiveInt
  - ImageGrid
  - TextOverlay
  - BatchImagesNode
tags: []
deliverable: "一张带标签的“cfg × 种子”网格图、一张采样器对照图、一张调度器对照图，以及写进实验记录本的“今日基线”。"
acceptance:
  - 用列表法一次跑出了 6 个 cfg 值的对照网格，顺序 = 列表顺序
  - 用 批量大小 做出了“行 = cfg、列 = 种子”的二维网格，并用 字符串 列表给每一行标上了参数值
  - 用 字符串 列表扫过 6 个采样器，选出了自己的默认采样器；调度器也扫了一遍
  - 扫过 steps（10 / 20 / 30 / 40 / 50）并说出边际收益在哪
  - 用复制分支做过带标签的三分支对照（变体不超过 6 个、或者列表法标不出来的时候用它）
  - 实验记录本里写下了“今日基线”：模型 / 采样器 / 调度器 / cfg / steps
  - 能指着自己出的网格图，说出这张图上最好的 cfg 与采样器
figures:
  - id: l2-cfg-seeds
    src: ../../assets/figures/l2-cfg-seeds.webp
    caption: "CFG 3 / 3.5 / 4 / 4.5 / 5（行）× 4 个种子（列）的网格图。分支法出的：每行一个 K采样器，带标签"
    group: 网格
  - id: l2-cfg-sweep
    src: ../../assets/figures/l2-cfg-sweep.webp
    caption: "CFG 3 / 3.5 / 4 / 4.5 / 5 / 6 单行扫描，seed 固定。分支法出的：六个 K采样器，带标签"
    group: 一维扫描
  - id: l2-steps-sweep
    src: ../../assets/figures/l2-steps-sweep.webp
    caption: "steps 10 / 20 / 30 / 40 / 50。分支法出的：五个 K采样器，带标签"
    group: 一维扫描
  - id: l2-samplers
    src: ../../assets/figures/l2-samplers.webp
    caption: "euler / er_sde / euler_ancestral / dpmpp_2m_sde_gpu / res_multistep / uni_pc 对照。分支法出的，带标签"
    group: 采样器
  - id: l2-labeled
    src: ../../assets/figures/l2-labeled.webp
    caption: "带 TextOverlay 标签的三分支对照（cfg 3 / 3.5 / 4，列数 3、单元格 512）。分支法出的：三个 K采样器 各接一个标签，字体大小 5.5"
    group: 带标签对照
  - id: l2-open-l1
    src: ../../assets/figures/l2-open-l1.webp
    caption: "侧栏「工作流」面板近景：列表里的 L1 被框出（编号 1）；点开后画布是上一课搭完的 19 个节点，面板留着不收"
  - id: l2-tab-l2
    src: ../../assets/figures/l2-tab-l2.webp
    caption: "顶栏和侧栏「工作流」面板：多出一个叫 L2 的标签页（框出），L1 的标签页还在；面板列表里 L1 和 L2 都在"
  - id: l2-bool-off
    src: ../../assets/figures/l2-bool-off.webp
    caption: "布尔值 节点近景：开关是关着的（编号 1）。关着就是 Full 模式"
  - id: l2-filename-prefix
    src: ../../assets/figures/l2-filename-prefix.webp
    caption: "保存图像 近景：文件名前缀 已改成 Anima/L2"
  - id: l2-float-3
    src: ../../assets/figures/l2-float-3.webp
    caption: "浮点数 节点近景：值 一栏的数字框填着 3.0（编号 1），放在 布尔值 正下方；右边一个输出圆点（编号 2）"
  - id: l2-float-35
    src: ../../assets/figures/l2-float-35.webp
    caption: "两个 浮点数 上下排着：上面 3.0，下面 3.5"
  - id: l2-float-4
    src: ../../assets/figures/l2-float-4.webp
    caption: "三个 浮点数 上下排着：3.0、3.5、4.0"
  - id: l2-float-45
    src: ../../assets/figures/l2-float-45.webp
    caption: "四个 浮点数 上下排着：3.0、3.5、4.0、4.5"
  - id: l2-float-5
    src: ../../assets/figures/l2-float-5.webp
    caption: "五个 浮点数 上下排着：3.0、3.5、4.0、4.5、5.0"
  - id: l2-float-6
    src: ../../assets/figures/l2-float-6.webp
    caption: "六个 浮点数 上下排着：3.0、3.5、4.0、4.5、5.0、6.0"
  - id: l2-list-added
    src: ../../assets/figures/l2-list-added.webp
    caption: "创建列表 节点近景：左边两个空着的输入圆点，旁边写着 input0、input1（编号 1、2）；右边一个「列表」输出圆点（编号 3）"
  - id: l2-link-3-list
    src: ../../assets/figures/l2-link-3-list.webp
    caption: "数值 3.0 的 浮点数 右侧圆点（编号 1）连到 创建列表 的 input0 圆点（编号 2）；创建列表 还是两个口"
  - id: l2-link-35-list
    src: ../../assets/figures/l2-link-35-list.webp
    caption: "数值 3.5 的 浮点数 右侧圆点（编号 1）连到 input1 圆点（编号 2）；下面多出第三个口 input2（编号 3）"
  - id: l2-link-4-list
    src: ../../assets/figures/l2-link-4-list.webp
    caption: "数值 4.0 的 浮点数 连到 input2；下面多出 input3"
  - id: l2-link-45-list
    src: ../../assets/figures/l2-link-45-list.webp
    caption: "数值 4.5 的 浮点数 连到 input3；下面多出 input4"
  - id: l2-link-5-list
    src: ../../assets/figures/l2-link-5-list.webp
    caption: "数值 5.0 的 浮点数 连到 input4；下面多出 input5"
  - id: l2-link-6-list
    src: ../../assets/figures/l2-link-6-list.webp
    caption: "数值 6.0 的 浮点数 连到 input5；下面又多出一个空口 input6（编号 3），不用管它。接满一个就多一个，最多到 input9"
  - id: l2-canvas-list
    src: ../../assets/figures/l2-canvas-list.webp
    caption: "整幅画布：L1 的 19 个节点下面多了一列六个 浮点数和一个 创建列表，六个 浮点数 都连进了 创建列表，其余和 L1 一样"
  - id: l2-unplug-cfg
    src: ../../assets/figures/l2-unplug-cfg.webp
    caption: "K采样器 近景两幅：左，按住 cfg 的输入圆点（编号 1）拖到空白处，线头跟着鼠标；右，松手后弹出的「搜索节点」搜索框（编号 2）。按 Esc 关掉它，从 切换 来的那条线就没了"
  - id: l2-link-list-cfg
    src: ../../assets/figures/l2-link-list-cfg.webp
    caption: "创建列表 右侧的「列表」圆点（编号 1）连到 K采样器 的 cfg 输入圆点（编号 2）；切换 那一支还在画布上，但不再连到 K采样器"
  - id: l2-grid-added
    src: ../../assets/figures/l2-grid-added.webp
    caption: "保存图像 往右拖开之后，加在 VAE解码 和 保存图像 之间的 图像表格：左边一个「图像」输入圆点（编号 1），一栏「列数」4（编号 2），底部的「显示高级输入」按钮（编号 3），右下角 BETA 角标"
  - id: l2-grid-advanced
    src: ../../assets/figures/l2-grid-advanced.webp
    caption: "图像表格 近景：点了「显示高级输入」之后多出三栏：单元格宽度 256、单元格高度 256、间距 4（编号 1、2、3）"
  - id: l2-grid-params
    src: ../../assets/figures/l2-grid-params.webp
    caption: "图像表格 近景：列数 3（编号 1）、单元格宽度 512（编号 2）、单元格高度 512（编号 3），间距还是 4"
  - id: l2-link-decode-grid
    src: ../../assets/figures/l2-link-decode-grid.webp
    caption: "VAE解码 右侧的「图像」圆点（编号 1）连到 图像表格 左边的「图像」圆点（编号 2）；VAE解码 的输出同时接着 保存图像 和 图像表格"
  - id: l2-link-grid-save
    src: ../../assets/figures/l2-link-grid-save.webp
    caption: "图像表格 右侧的「图像」圆点（编号 1）连到 保存图像 左边的「图片」圆点（编号 2）；原来 VAE解码 直连的那条线没了"
  - id: l2-canvas-1d
    src: ../../assets/figures/l2-canvas-1d.webp
    caption: "整幅画布：保存图像 已往右拖开，创建列表 连着 K采样器 的 cfg，图像表格 插在 VAE解码 和 保存图像 中间，其余和 L1 一样"
  - id: l2-running-1d
    src: ../../assets/figures/l2-running-1d.webp
    caption: "运行中的画布：Run 栏显示 1 个活动任务，K采样器 节点上有进度条"
  - id: l2-cfg-grid
    src: ../../assets/figures/l2-cfg-grid.webp
    caption: "照课文做出来的 cfg 一维扫描，保存图像 里的那张拼图：两行三列六格，没有字。从左上到右下依次是 cfg 3、3.5、4、4.5、5、6"
  - id: l2-lab-log-cfg
    src: ../../assets/figures/l2-lab-log-cfg.webp
    caption: "实验记录本页面：「生成扫描」里变量选 cfg、取值填 3, 3.5, 4, 4.5, 5, 6，生成了六行，文件名或目录列写着 Anima/L2"
  - id: l2-batch-4
    src: ../../assets/figures/l2-batch-4.webp
    caption: "空Latent图像 近景：「批量大小」数字框填着 4（编号 1）；宽高两栏还是输入圆点"
  - id: l2-grid-cols-4
    src: ../../assets/figures/l2-grid-cols-4.webp
    caption: "图像表格 近景：列数 改成 4（编号 1），单元格宽度、单元格高度 还是 512"
  - id: l2-running-2d
    src: ../../assets/figures/l2-running-2d.webp
    caption: "运行中的画布：K采样器 节点上有进度条，这次要跑 24 张"
  - id: l2-cfg-seeds-grid
    src: ../../assets/figures/l2-cfg-seeds-grid.webp
    caption: "照课文做出来的 cfg × 种子网格，保存图像 里的那张拼图：六行四列，没有字。从上到下依次是 cfg 3、3.5、4、4.5、5、6，每一行四列是四个种子"
  - id: l2-lab-log-2d
    src: ../../assets/figures/l2-lab-log-2d.webp
    caption: "实验记录本页面：多了一行 cfg × 种子 的记录，目的和结论两列填了字"
  - id: l2-overlay-added
    src: ../../assets/figures/l2-overlay-added.webp
    caption: "绘制文字覆盖 节点近景：左边一个「图像」输入圆点（编号 1），一栏「文字」（编号 2），下面 字体大小 5.0、颜色、位置 top、对齐 left、描边 开着，右边一个「图像」输出圆点（编号 3）"
  - id: l2-link-decode-overlay
    src: ../../assets/figures/l2-link-decode-overlay.webp
    caption: "VAE解码 右侧的「图像」圆点（编号 1）连到 绘制文字覆盖 左边的「图像」圆点（编号 2）"
  - id: l2-link-overlay-grid
    src: ../../assets/figures/l2-link-overlay-grid.webp
    caption: "绘制文字覆盖 右侧的「图像」圆点（编号 1）连到 图像表格 左边的「图像」圆点（编号 2）；原来 VAE解码 直连 图像表格 的那条线没了"
  - id: l2-str-3
    src: ../../assets/figures/l2-str-3.webp
    caption: "字符串 节点近景：值 一栏的文本框填着 cfg 3（编号 1），放在 VAE解码 下面；右边一个输出圆点（编号 2）"
  - id: l2-str-35
    src: ../../assets/figures/l2-str-35.webp
    caption: "两个 字符串 上下排着：上面 cfg 3，下面 cfg 3.5"
  - id: l2-str-4
    src: ../../assets/figures/l2-str-4.webp
    caption: "三个 字符串 上下排着：cfg 3、cfg 3.5、cfg 4"
  - id: l2-str-45
    src: ../../assets/figures/l2-str-45.webp
    caption: "四个 字符串 上下排着：cfg 3、cfg 3.5、cfg 4、cfg 4.5"
  - id: l2-str-5
    src: ../../assets/figures/l2-str-5.webp
    caption: "五个 字符串 上下排着：cfg 3 到 cfg 5"
  - id: l2-str-6
    src: ../../assets/figures/l2-str-6.webp
    caption: "六个 字符串 上下排着：cfg 3、cfg 3.5、cfg 4、cfg 4.5、cfg 5、cfg 6"
  - id: l2-list-label-added
    src: ../../assets/figures/l2-list-label-added.webp
    caption: "第二个 创建列表，放在六个 字符串 的右下方；和第一个长得一样，两个空口 input0、input1"
  - id: l2-link-label-3
    src: ../../assets/figures/l2-link-label-3.webp
    caption: "cfg 3 的 字符串 右侧圆点（编号 1）连到第二个 创建列表 的 input0（编号 2）"
  - id: l2-link-label-35
    src: ../../assets/figures/l2-link-label-35.webp
    caption: "cfg 3.5 的 字符串 连到 input1；下面多出 input2"
  - id: l2-link-label-4
    src: ../../assets/figures/l2-link-label-4.webp
    caption: "cfg 4 的 字符串 连到 input2"
  - id: l2-link-label-45
    src: ../../assets/figures/l2-link-label-45.webp
    caption: "cfg 4.5 的 字符串 连到 input3"
  - id: l2-link-label-5
    src: ../../assets/figures/l2-link-label-5.webp
    caption: "cfg 5 的 字符串 连到 input4"
  - id: l2-link-label-6
    src: ../../assets/figures/l2-link-label-6.webp
    caption: "cfg 6 的 字符串 连到 input5；六个都接上了"
  - id: l2-link-list-text
    src: ../../assets/figures/l2-link-list-text.webp
    caption: "第二个 创建列表 右侧的「列表」圆点（编号 1）拖到 绘制文字覆盖 的「文字」框上松手：「文字」变成了输入圆点（编号 2），一条线连过来"
  - id: l2-canvas-label
    src: ../../assets/figures/l2-canvas-label.webp
    caption: "整幅画布：绘制文字覆盖 插在 VAE解码 和 图像表格 中间，左边一列六个 字符串 连进第二个 创建列表，再连到 绘制文字覆盖 的「文字」"
  - id: l2-running-label
    src: ../../assets/figures/l2-running-label.webp
    caption: "运行中的画布：K采样器 和 绘制文字覆盖 上都有进度条"
  - id: l2-cfg-seeds-list
    src: ../../assets/figures/l2-cfg-seeds-list.webp
    caption: "照课文做出来的带标签网格，保存图像 里的那张拼图：六行四列，每一行左上角写着自己的 cfg（cfg 3 到 cfg 6）"
  - id: l2-unplug-cfg-list
    src: ../../assets/figures/l2-unplug-cfg-list.webp
    caption: "K采样器 近景：把 cfg 上从 创建列表 来的线拔掉、按 Esc 之后，数字框回来了，显示 4（编号 1）"
  - id: l2-sampler-1
    src: ../../assets/figures/l2-sampler-1.webp
    caption: "字符串 节点近景：值 一栏填着 euler（编号 1），放在 加载VAE 和 空Latent图像 下面；右边一个输出圆点（编号 2）"
  - id: l2-sampler-2
    src: ../../assets/figures/l2-sampler-2.webp
    caption: "两个 字符串 上下排着：euler、er_sde"
  - id: l2-sampler-3
    src: ../../assets/figures/l2-sampler-3.webp
    caption: "三个 字符串：euler、er_sde、euler_ancestral"
  - id: l2-sampler-4
    src: ../../assets/figures/l2-sampler-4.webp
    caption: "四个 字符串：euler、er_sde、euler_ancestral、dpmpp_2m_sde_gpu"
  - id: l2-sampler-5
    src: ../../assets/figures/l2-sampler-5.webp
    caption: "五个 字符串：前四个加 res_multistep"
  - id: l2-sampler-6
    src: ../../assets/figures/l2-sampler-6.webp
    caption: "六个 字符串：euler、er_sde、euler_ancestral、dpmpp_2m_sde_gpu、res_multistep、uni_pc"
  - id: l2-list-sampler-added
    src: ../../assets/figures/l2-list-sampler-added.webp
    caption: "第三个 创建列表，放在六个采样器 字符串 的右边"
  - id: l2-link-sampler-1
    src: ../../assets/figures/l2-link-sampler-1.webp
    caption: "euler 的 字符串 连到第三个 创建列表 的 input0"
  - id: l2-link-sampler-2
    src: ../../assets/figures/l2-link-sampler-2.webp
    caption: "er_sde 的 字符串 连到 input1；下面多出 input2"
  - id: l2-link-sampler-3
    src: ../../assets/figures/l2-link-sampler-3.webp
    caption: "euler_ancestral 的 字符串 连到 input2"
  - id: l2-link-sampler-4
    src: ../../assets/figures/l2-link-sampler-4.webp
    caption: "dpmpp_2m_sde_gpu 的 字符串 连到 input3"
  - id: l2-link-sampler-5
    src: ../../assets/figures/l2-link-sampler-5.webp
    caption: "res_multistep 的 字符串 连到 input4"
  - id: l2-link-sampler-6
    src: ../../assets/figures/l2-link-sampler-6.webp
    caption: "uni_pc 的 字符串 连到 input5；六个都接上了"
  - id: l2-link-list-sampler
    src: ../../assets/figures/l2-link-list-sampler.webp
    caption: "第三个 创建列表 右侧的「列表」圆点（编号 1）拖到 K采样器 的「采样器名称」下拉框上松手：下拉框变成了输入圆点（编号 2），一条线连过来"
  - id: l2-link-list-text-2
    src: ../../assets/figures/l2-link-list-text-2.webp
    caption: "同一个「列表」圆点（编号 1）再拖一条到 绘制文字覆盖 的「文字」圆点（编号 2）：原来从第二个 创建列表 来的线被顶掉"
  - id: l2-batch-1-cols-3
    src: ../../assets/figures/l2-batch-1-cols-3.webp
    caption: "空Latent图像 的 批量大小 回到 1（编号 1），图像表格 的 列数 回到 3（编号 2）"
  - id: l2-canvas-samplers
    src: ../../assets/figures/l2-canvas-samplers.webp
    caption: "整幅画布：左下多了一列六个采样器 字符串 和第三个 创建列表，连到 K采样器 的 采样器名称 和 绘制文字覆盖 的「文字」"
  - id: l2-running-samplers
    src: ../../assets/figures/l2-running-samplers.webp
    caption: "运行中的画布：K采样器 上有进度条，这次六个采样器各出一张"
  - id: l2-samplers-list
    src: ../../assets/figures/l2-samplers-list.webp
    caption: "照课文做出来的采样器对照，保存图像 里的那张拼图：两行三列六格，每格左上角写着自己的采样器名"
  - id: l2-lab-log-samplers
    src: ../../assets/figures/l2-lab-log-samplers.webp
    caption: "实验记录本页面：「生成扫描」里变量选 采样器 / 调度器、取值填六个采样器名，生成了六行"
  - id: l2-int-10
    src: ../../assets/figures/l2-int-10.webp
    caption: "整数 节点近景：数值 一栏填着 10（编号 1），放在 K采样器 下面；数字右边的铅笔按钮是「固定值」的样子（编号 2）"
  - id: l2-int-20
    src: ../../assets/figures/l2-int-20.webp
    caption: "两个 整数 上下排着：10、20"
  - id: l2-int-30
    src: ../../assets/figures/l2-int-30.webp
    caption: "三个 整数：10、20、30"
  - id: l2-int-40
    src: ../../assets/figures/l2-int-40.webp
    caption: "四个 整数：10、20、30、40"
  - id: l2-int-50
    src: ../../assets/figures/l2-int-50.webp
    caption: "五个 整数：10、20、30、40、50"
  - id: l2-list-steps-added
    src: ../../assets/figures/l2-list-steps-added.webp
    caption: "第四个 创建列表，放在五个 整数 的右下方、六个 字符串 那列的下面，两个空口 input0、input1"
  - id: l2-link-steps-1
    src: ../../assets/figures/l2-link-steps-1.webp
    caption: "数值 10 的 整数 连到第四个 创建列表 的 input0"
  - id: l2-link-steps-2
    src: ../../assets/figures/l2-link-steps-2.webp
    caption: "数值 20 的 整数 连到 input1"
  - id: l2-link-steps-3
    src: ../../assets/figures/l2-link-steps-3.webp
    caption: "数值 30 的 整数 连到 input2"
  - id: l2-link-steps-4
    src: ../../assets/figures/l2-link-steps-4.webp
    caption: "数值 40 的 整数 连到 input3"
  - id: l2-link-steps-5
    src: ../../assets/figures/l2-link-steps-5.webp
    caption: "数值 50 的 整数 连到 input4；五个都接上了，下面还有一个空口 input5"
  - id: l2-link-list-steps
    src: ../../assets/figures/l2-link-list-steps.webp
    caption: "第四个 创建列表 右侧的「列表」圆点（编号 1）连到 K采样器 的 步数 输入圆点（编号 2）；原来从 切换 来的那条线被顶掉"
  - id: l2-link-label-text-back
    src: ../../assets/figures/l2-link-label-text-back.webp
    caption: "第二个 创建列表 右侧的「列表」圆点（编号 1）拖到 绘制文字覆盖 的「文字」圆点上松手：「文字」上的线换成了从标签列表来的，采样器列表那条被顶掉"
  - id: l2-labels-steps
    src: ../../assets/figures/l2-labels-steps.webp
    caption: "六个标签 字符串 近景：值 一栏从上到下改成了 steps 10、steps 20、steps 30、steps 40、steps 50，第六个还是 cfg 6"
  - id: l2-unplug-label-6
    src: ../../assets/figures/l2-unplug-label-6.webp
    caption: "第二个 创建列表 近景：按住 input5 的圆点（编号 1）拖到空白处松手，按 Esc 之后，第六个 字符串 的线没了，只剩五条"
  - id: l2-canvas-steps
    src: ../../assets/figures/l2-canvas-steps.webp
    caption: "整幅画布：K采样器 下面多了一列五个 整数 和第四个 创建列表，连到 K采样器 的 步数；VAE解码 下面那列标签 字符串 改成了 steps 10 到 steps 50，第六个不再连着，绘制文字覆盖 的「文字」换回了从标签列表来"
  - id: l2-running-steps
    src: ../../assets/figures/l2-running-steps.webp
    caption: "运行中的画布：K采样器 上有进度条，这次五个步数各出一张"
  - id: l2-steps-result
    src: ../../assets/figures/l2-steps-result.webp
    caption: "照课文做出来的 steps 扫描，保存图像 里的那张拼图：两行三列，最后一格空着，每格左上角写着自己的 steps；画面和页尾「一维扫描」组里 steps 那张一样，字略小（页尾那张出图时字体大小是 5.5）"
  - id: l2-unplug-sampler
    src: ../../assets/figures/l2-unplug-sampler.webp
    caption: "K采样器 近景：采样器名称 的输入圆点上的线拔掉之后，下拉框自己回来了，显示 euler"
  - id: l2-str-schedulers
    src: ../../assets/figures/l2-str-schedulers.webp
    caption: "六个 字符串 近景：值 一栏从上到下是 simple、sgm_uniform、karras、beta、ddim_uniform、normal"
  - id: l2-unplug-steps-list
    src: ../../assets/figures/l2-unplug-steps-list.webp
    caption: "K采样器 近景：把 步数 上从 创建列表 来的线拔掉、按 Esc 之后，数字框回来了，显示 30（编号 1）"
  - id: l2-link-list-scheduler
    src: ../../assets/figures/l2-link-list-scheduler.webp
    caption: "第三个 创建列表 右侧的「列表」圆点（编号 1）拖到 K采样器 的「调度器」下拉框上松手：下拉框变成了输入圆点（编号 2），一条线连过来"
  - id: l2-link-sampler-text-back
    src: ../../assets/figures/l2-link-sampler-text-back.webp
    caption: "第三个 创建列表 右侧的「列表」圆点（编号 1）拖到 绘制文字覆盖 的「文字」圆点上松手：「文字」上的线换成了从采样器列表来的，标签列表那条被顶掉"
  - id: l2-running-schedulers
    src: ../../assets/figures/l2-running-schedulers.webp
    caption: "运行中的画布：K采样器 上有进度条"
  - id: l2-schedulers-list
    src: ../../assets/figures/l2-schedulers-list.webp
    caption: "照课文做出来的调度器对照，保存图像 里的那张拼图：两行三列六格，每格左上角写着自己的调度器名；karras 那张发白、过曝"
  - id: l2-lab-log-practice
    src: ../../assets/figures/l2-lab-log-practice.webp
    caption: "实验记录本页面：steps 五行、调度器 六行都记上了，检查结果里没有红色"
  - id: l2-tab-label
    src: ../../assets/figures/l2-tab-label.webp
    caption: "顶栏和侧栏「工作流」面板：点开 L1 之后在它的标签页上另存为，多出一个叫 L2_label 的标签页（框出）"
  - id: l2-filename-label
    src: ../../assets/figures/l2-filename-label.webp
    caption: "保存图像 近景：文件名前缀 已改成 Anima/L2_label"
  - id: l2-label-overlay
    src: ../../assets/figures/l2-label-overlay.webp
    caption: "绘制文字覆盖 近景：放在 VAE解码 右边，「文字」里填着 cfg 3（编号 1）"
  - id: l2-label-link-decode
    src: ../../assets/figures/l2-label-link-decode.webp
    caption: "VAE解码 右侧的「图像」圆点（编号 1）连到 绘制文字覆盖 左边的「图像」圆点（编号 2）"
  - id: l2-label-link-save
    src: ../../assets/figures/l2-label-link-save.webp
    caption: "绘制文字覆盖 右侧的「图像」圆点（编号 1）连到 保存图像 左边的「图片」圆点（编号 2）；原来 VAE解码 直连的那条线没了"
  - id: l2-label-select
    src: ../../assets/figures/l2-label-select.webp
    caption: "按住 Ctrl 依次点过三个节点的标题栏之后：K采样器（编号 1）、VAE解码（编号 2）、绘制文字覆盖（编号 3）都带着白边"
  - id: l2-label-paste
    src: ../../assets/figures/l2-label-paste.webp
    caption: "Ctrl+C、Ctrl+Shift+V 之后：多出第二个 K采样器、VAE解码、绘制文字覆盖，三个连着（白边表示还选着，上面浮着一条节点工具栏）。第二个 K采样器 的 模型、正面条件、负面条件、Latent图像、步数、cfg 六条线从外面接着，第二个 VAE解码 的 vae 也接着"
  - id: l2-label-cfg-2
    src: ../../assets/figures/l2-label-cfg-2.webp
    caption: "第二个 K采样器 近景：cfg 上的线拔掉后数字框回来了，填着 3.5（编号 1）；右边第二个 绘制文字覆盖 的「文字」改成了 cfg 3.5（编号 2）"
  - id: l2-label-paste-2
    src: ../../assets/figures/l2-label-paste-2.webp
    caption: "再按一次 Ctrl+Shift+V 之后：第三支 K采样器、VAE解码、绘制文字覆盖 出现在第二支下面，同样连着外面；选区换成第三支"
  - id: l2-label-cfg-3
    src: ../../assets/figures/l2-label-cfg-3.webp
    caption: "第三个 K采样器 近景：cfg 填着 4（编号 1）；第三个 绘制文字覆盖 的「文字」改成了 cfg 4（编号 2）"
  - id: l2-label-cfg-1
    src: ../../assets/figures/l2-label-cfg-1.webp
    caption: "第一个 K采样器 近景：cfg 上从 切换 来的线拔掉之后数字框回来了，填着 3（编号 1）"
  - id: l2-label-batch-added
    src: ../../assets/figures/l2-label-batch-added.webp
    caption: "批量图像 节点近景：左边两个输入圆点 image0、image1（编号 1、2），右边一个「图像」输出圆点（编号 3）"
  - id: l2-label-link-batch-1
    src: ../../assets/figures/l2-label-link-batch-1.webp
    caption: "第一个 绘制文字覆盖 右侧的「图像」圆点（编号 1）连到 批量图像 的 image0（编号 2）"
  - id: l2-label-link-batch-2
    src: ../../assets/figures/l2-label-link-batch-2.webp
    caption: "第二个 绘制文字覆盖 连到 image1；下面多出 image2"
  - id: l2-label-link-batch-3
    src: ../../assets/figures/l2-label-link-batch-3.webp
    caption: "第三个 绘制文字覆盖 连到 image2"
  - id: l2-label-grid
    src: ../../assets/figures/l2-label-grid.webp
    caption: "图像表格 近景：加在 批量图像 右边，列数 3（编号 1）、单元格宽度 512（编号 2）、单元格高度 512（编号 3）"
  - id: l2-label-link-grid
    src: ../../assets/figures/l2-label-link-grid.webp
    caption: "批量图像 右侧的「图像」圆点（编号 1）连到 图像表格 左边的「图像」圆点（编号 2）"
  - id: l2-label-link-grid-save
    src: ../../assets/figures/l2-label-link-grid-save.webp
    caption: "图像表格 右侧的「图像」圆点（编号 1）连到 保存图像 左边的「图片」圆点（编号 2）；原来从第一个 绘制文字覆盖 直连的那条线没了"
  - id: l2-canvas-branch
    src: ../../assets/figures/l2-canvas-branch.webp
    caption: "整幅画布 L2_label：三支 K采样器 → VAE解码 → 绘制文字覆盖 上下排着，三支的 绘制文字覆盖 都连进 批量图像，再经 图像表格 到 保存图像；cfg 各是 3、3.5、4，文字各是 cfg 3、cfg 3.5、cfg 4"
  - id: l2-label-running
    src: ../../assets/figures/l2-label-running.webp
    caption: "运行中的画布：三个 K采样器 上都有进度条"
  - id: l2-label-result
    src: ../../assets/figures/l2-label-result.webp
    caption: "照课文做出来的三分支对照，保存图像 里的那张拼图：一行三列，写着 cfg 3、cfg 3.5、cfg 4；画面和页尾「带标签对照」那张一样，字略小（页尾那张出图时字体大小是 5.5）"
  - id: l2-baseline
    src: ../../assets/figures/l2-baseline.webp
    caption: "实验记录本页面：点「+ 今日基线」之后多出的一条，模型、采样器、cfg、steps 都填了"
transfers: true
sources:
  - badge: 官方
    url: https://github.com/circlestone-labs/Anima
    note: anima_comparison.json 用 PrimitiveNode(COMBO) 驱动 sampler_name
  - badge: 源码
    url: https://github.com/comfyanonymous/ComfyUI/blob/master/comfy_extras/nodes_dataset.py
    note: ImageGrid 为实验性节点，分类 image/batch，可直接接 batch 张量
  - badge: 社区
    url: https://huggingface.co/circlestone-labs/Anima/discussions/165
    note: CFG++ 采样器需 CFG < 2；res_multistep + beta 有波点报告
verified: 2026-11-24
---

这一课在 L1 上加节点。先把 L1 另存一份叫 L2，L1 本身不动，后面的课还要从它出发。参数对比用 Full 模式做：Turbo 下 cfg 固定是 1，负向提示词也不起作用，扫 cfg 看不出差别。

## 从 L1 到 L2

#### 第 1 步 点侧栏的「工作流」，点 L1

点侧栏的「工作流」，在列表里点 L1。

你会看到：画布上是上一课搭完的 19 个节点，标签页叫 L1。

不对的话：侧栏「工作流」里没有 L1。回上一课，在 L1 标签页上按 `Ctrl+S` 存下来再来。只看得到一部分节点：左边的被「工作流」面板压着，保存图像 在右侧面板后面。滚轮向下滚缩小，在空白处按住左键拖动画布，和上一课第 7 步一样。

![l2-open-l1](figure:l2-open-l1)

#### 第 2 步 在 L1 的标签页上点右键，点「另存为」，输入 `L2`

把鼠标放到顶栏 L1 那张标签页上，点右键，点「另存为」。输入框里预填着 L1 且已经全选，输入 `L2`，点「确认」。

你会看到：多出一个叫 L2 的标签页，L1 的标签页还在。和上一课另存 L1 一样。

![l2-tab-l2](figure:l2-tab-l2)

#### 第 3 步 看一眼 布尔值 上的开关

看一眼 布尔值 节点上的开关。

你会看到：开关是关着的。关着就是 Full 模式：30 步、cfg 4、不挂 Turbo LoRA。这一课全程用它。

不对的话：开关开着。点一下关上。

![l2-bool-off](figure:l2-bool-off)

#### 第 4 步 把文件名前缀改成 `Anima/L2`

点 保存图像 的「文件名前缀」文本框，`Ctrl+A` 全选，输入 `Anima/L2`，回车。

你会看到：框里显示 Anima/L2。这一课出的图以 L2 开头，不和上一课的混在一起。

![l2-filename-prefix](figure:l2-filename-prefix)

## cfg 一维扫描

先扫 cfg。把 3、3.5、4、4.5、5、6 六个值各做成一个 浮点数，用 创建列表 合成一个列表，接进 K采样器 的 cfg。运行一次，六个值各出一张，图像表格 把它们拼成一张。

#### 第 5 步 加一个 浮点数，值填 3

在 布尔值 下面的空白处双击，输入 `PrimitiveFloat`，回车，放到 布尔值 正下方点一下。点「值」的数字框，`Ctrl+A`，输入 `3`，回车。

你会看到：浮点数 节点，值 一栏显示 3.0，右边一个圆点。

不对的话：布尔值 下面没有空白处。滚轮向下滚缩小画布，在空白处按住左键往上拖动画布，腾出下面的地方。

![l2-float-3](figure:l2-float-3)

#### 第 6 步 再加一个 浮点数，值填 3.5

双击它下面的空白处，输入 `PrimitiveFloat`，回车，放到正下方点一下。值 填 `3.5`。

你会看到：第二个 浮点数，值 一栏显示 3.5。

![l2-float-35](figure:l2-float-35)

#### 第 7 步 再加一个，值填 4

同样再加一个 `PrimitiveFloat`，放到正下方。值 填 `4`。

你会看到：第三个 浮点数，值 一栏显示 4.0。

![l2-float-4](figure:l2-float-4)

#### 第 8 步 再加一个，值填 4.5

同样再加一个，放到正下方。值 填 `4.5`。

你会看到：第四个 浮点数，值 一栏显示 4.5。

![l2-float-45](figure:l2-float-45)

#### 第 9 步 再加一个，值填 5

同样再加一个，放到正下方。值 填 `5`。

你会看到：第五个 浮点数，值 一栏显示 5.0。

![l2-float-5](figure:l2-float-5)

#### 第 10 步 再加一个，值填 6

同样再加一个，放到正下方。值 填 `6`。

你会看到：第六个 浮点数，值 一栏显示 6.0。

![l2-float-6](figure:l2-float-6)

#### 第 11 步 加一个 创建列表

在六个 浮点数 右边的空白处双击，输入 `CreateList`，回车，放到六个 浮点数 中间的那个右边点一下。

你会看到：创建列表 节点，左边两个空的圆点，旁边写着 input0、input1，右边一个圆点写着「列表」。

![l2-list-added](figure:l2-list-added)

创建列表 把接进来的几个值合成一个列表。下游的节点收到列表，会对每一项各跑一次，跑完再合起来。这是这一级的通用技巧，扫什么参数都用它。要扫的值做成节点接进来，列表接到那个参数的输入口。它最多接 10 个。

放好后在空白处点一下，取消选中。节点选着时它上方浮着一条工具栏，会挡住旁边节点的圆点。

#### 第 12 步 把 3 连到 创建列表

从数值 3.0 那个 浮点数 右边的圆点拖到 创建列表 的 input0 圆点上松手。

你会看到：线连上了。创建列表 还是两个口。

![l2-link-3-list](figure:l2-link-3-list)

#### 第 13 步 把 3.5 连到 创建列表

从 3.5 右边的圆点拖到 input1 上松手。

你会看到：线连上了。下面多出第三个口 input2。接满一个多一个，接的时候从上往下顺着接，顺序不会乱。

![l2-link-35-list](figure:l2-link-35-list)

#### 第 14 步 把 4 连到 创建列表

从 4.0 右边的圆点拖到 input2 上松手。

你会看到：线连上了，下面多出 input3。

不对的话：拖不动，线头出不来。刚加的 创建列表 还选着，它上方的工具栏挡住了圆点。在空白处点一下再拖。

![l2-link-4-list](figure:l2-link-4-list)

#### 第 15 步 把 4.5 连到 创建列表

从 4.5 右边的圆点拖到 input3 上松手。

你会看到：线连上了，下面多出 input4。

![l2-link-45-list](figure:l2-link-45-list)

#### 第 16 步 把 5 连到 创建列表

从 5.0 右边的圆点拖到 input4 上松手。

你会看到：线连上了，下面多出 input5。

![l2-link-5-list](figure:l2-link-5-list)

#### 第 17 步 把 6 连到 创建列表

从 6.0 右边的圆点拖到 input5 上松手。

你会看到：线连上了，下面又多出一个空口 input6。六个都接进去了，空着的口不用管。

![l2-link-6-list](figure:l2-link-6-list)

现在画布上是这样：

![l2-canvas-list](figure:l2-canvas-list)

#### 第 18 步 把 K采样器 cfg 上的线拔掉

按住 K采样器 左边 cfg 的输入圆点，拖到空白处松手。弹出「搜索节点」搜索框，按 Esc 关掉它。

你会看到：搜索框没了，从 切换 过来的那条线也没了，cfg 的数字框回来了，显示 4。

不对的话：没按 Esc 就点了搜索框里的东西，画布上多出一个节点连到了 cfg 上。按 `Ctrl+Z` 撤销。

![l2-unplug-cfg](figure:l2-unplug-cfg)

#### 第 19 步 把 创建列表 连到 K采样器 的 cfg

从 创建列表 右边的「列表」圆点拖到 K采样器 左边 cfg 的输入圆点上松手。

你会看到：一条线从 创建列表 连到 cfg。切换 和它那边的两个 浮点数 还留在画布上，只是不再连到 K采样器。

![l2-link-list-cfg](figure:l2-link-list-cfg)

#### 第 20 步 把 保存图像 往右拖开，加一个 图像表格

按住 保存图像 的标题栏往右拖三个节点宽，和上一课拖 K采样器 一样。在 VAE解码 和 保存图像 之间的空白处双击，输入 `ImageGrid`，回车，放到两者中间点一下。

你会看到：图像表格 节点，左边一个「图像」圆点，一栏「列数」4，底部一个「显示高级输入」按钮，角上有个 BETA 角标。

不对的话：搜不到。它是实验性节点，搜索框里输类名 `ImageGrid`。旧版本可能没有。

![l2-grid-added](figure:l2-grid-added)

图像表格 把一批图排成网格，是所有对照的最后一站。列数 是一行几格。单元格宽度、单元格高度 是每格多大，间距 是格子之间的缝。

#### 第 21 步 点「显示高级输入」

点 图像表格 底部的「显示高级输入」。

你会看到：多出三栏：单元格宽度 256、单元格高度 256、间距 4。

![l2-grid-advanced](figure:l2-grid-advanced)

#### 第 22 步 把列数改成 3，单元格宽度 和 单元格高度 改成 512

点「列数」数字框，`Ctrl+A`，输入 `3`，回车。同样把 单元格宽度 和 单元格高度 改成 `512`。

你会看到：列数 3，单元格宽度 512，单元格高度 512，间距还是 4。

![l2-grid-params](figure:l2-grid-params)

#### 第 23 步 把 VAE解码 连到 图像表格

从 VAE解码 右边的「图像」圆点拖到 图像表格 左边的「图像」圆点上松手。

你会看到：线连上了。VAE解码 的输出现在同时接着 保存图像 和 图像表格，一个输出可以接好几条线。

![l2-link-decode-grid](figure:l2-link-decode-grid)

#### 第 24 步 把 图像表格 连到 保存图像

从 图像表格 右边的「图像」圆点拖到 保存图像 左边的「图片」圆点上松手。

你会看到：保存图像 的输入换成了从 图像表格 来的线，原来 VAE解码 直连的那条被顶掉了。一个输入只能接一条线，新的会顶掉旧的。

![l2-link-grid-save](figure:l2-link-grid-save)

现在画布上是这样：

![l2-canvas-1d](figure:l2-canvas-1d)

#### 第 25 步 点「运行」

点画布上方 Run 栏里的「运行」。

你会看到：Run 栏显示 1 个活动任务，K采样器 节点上有进度条。这次要跑六个值，每个 30 步，比上一课慢得多。

![l2-running-1d](figure:l2-running-1d)

#### 第 26 步 等进度条走完

等进度条走完。

你会看到：保存图像 里出现一张拼图，两行三列共六格，没有字，和下面这张一样。

不对的话：保存图像 里只有一张图，没拼成网格。看 图像表格 是不是接在 VAE解码 和 保存图像 中间，回第 23、24 步。看不到 保存图像：它被右侧面板挡着，在空白处按住左键往左拖动画布。

![l2-cfg-grid](figure:l2-cfg-grid)

六格没有字，靠数：**格子的顺序就是列表的顺序。** 从左到右、从上到下，依次是 3、3.5、4、4.5、5、6。从左上到右下 cfg 越来越高，颜色越来越浓，线条越来越硬。左边 3 那张偏淡，右边 5、6 两张发硬。

cfg 过高叫烧了：颜色过饱和，线条发硬，往下降。反过来，发色、瞳色这些特征变淡，是 cfg 偏低，小幅往上升。

#### 第 27 步 用「生成扫描」记下六行 cfg 记录

打开[实验记录本](/tools/lab-log/)。在「生成扫描」里变量选 cfg，取值填 `3, 3.5, 4, 4.5, 5, 6`，点「生成扫描」。六行的 目的 与 结论（好 / 坏 / 为什么）两列手写，文件名或目录列写 `Anima/L2`。

你会看到：表里多了六行，只有 cfg 一列不同，实验 ID 是记录本给的下一个。

![l2-lab-log-cfg](figure:l2-lab-log-cfg)

按 `Ctrl+S` 存一下。

## cfg × 种子二维网格

一维扫描一次只动一个维度。cfg 选出来的值，换几个种子还稳不稳？把 批量大小 当第二个维度，再跑一次。

#### 第 28 步 把 空Latent图像 的「批量大小」改成 4

点 空Latent图像 的「批量大小」数字框，`Ctrl+A`，输入 `4`，回车。

你会看到：批量大小 显示 4。

![l2-batch-4](figure:l2-batch-4)

批量大小 是一次出几张。同一个种子下，一批里每张的噪声都不一样，相当于几个种子。调大更吃显存，4 是起点值。

#### 第 29 步 把 图像表格 的列数改成 4

点 图像表格 的「列数」数字框，`Ctrl+A`，输入 `4`，回车。

你会看到：列数 显示 4。

![l2-grid-cols-4](figure:l2-grid-cols-4)

#### 第 30 步 点「运行」

点「运行」。

你会看到：进度条出现。这次每个 cfg 值各出 4 张，一共 24 张，要等几分钟。

![l2-running-2d](figure:l2-running-2d)

#### 第 31 步 等进度条走完

等进度条走完。

你会看到：保存图像 里一张六行四列的网格，没有字，和下面这张一样。每一行是一个 cfg，从上到下 3、3.5、4、4.5、5、6。每一列是一个种子。

不对的话：报错说显存不够。把 批量大小 改成 `2`，列数 也改成 `2`，再运行。

![l2-cfg-seeds-grid](figure:l2-cfg-seeds-grid)

**在这张图上，找对多数种子都好的那一行。** 横着看一行，是同一个 cfg 在四个种子下的样子；四个里多数都顺眼，这个 cfg 就稳。竖着看一列，是同一个种子从 cfg 3 到 6 的变化。

#### 第 32 步 记一行 cfg × 种子 的实验记录

点实验记录本的「+ 新实验」加一行：目的 填 `cfg × 种子`，seed 填 `42（批量 4）`，cfg 填你挑中的那个值。结论 一列写为什么。

你会看到：多了一行记录。

![l2-lab-log-2d](figure:l2-lab-log-2d)

按 `Ctrl+S` 存一下。

## 给网格标上参数值

上一张网格没有字，六行里哪行是哪个 cfg 得靠数。绘制文字覆盖 能在图上写字。它的「文字」也能变成输入口，接一个字符串列表进去，列表有几项它就写几次，和 cfg 列表按项配对。

#### 第 33 步 加一个 绘制文字覆盖

在 VAE解码 和 图像表格 之间的空白处双击，输入 `TextOverlay`，回车，放到两者中间点一下。

你会看到：绘制文字覆盖 节点，左边一个「图像」圆点，右边一个「图像」圆点。中间一栏「文字」，下面 字体大小 5.0、颜色、位置 top、对齐 left、描边 开着。

不对的话：中间放不下。把 图像表格 和 保存图像 再往右拖开一点。

![l2-overlay-added](figure:l2-overlay-added)

绘制文字覆盖 在图上写字，用来给对照图标参数值。字体大小 是字有多大，按图高的百分比算。位置 是写在上边还是下边，对齐 是靠左、居中还是靠右。描边 开着时字外面有一圈黑边，浅色底上也看得清。

#### 第 34 步 把 VAE解码 连到 绘制文字覆盖

从 VAE解码 右边的「图像」圆点拖到 绘制文字覆盖 左边的「图像」圆点上松手。

你会看到：线连上了。VAE解码 的输出现在接着两处：图像表格 和 绘制文字覆盖。

![l2-link-decode-overlay](figure:l2-link-decode-overlay)

#### 第 35 步 把 绘制文字覆盖 连到 图像表格

从 绘制文字覆盖 右边的「图像」圆点拖到 图像表格 左边的「图像」圆点上松手。

你会看到：图像表格 的输入换成了从 绘制文字覆盖 来的线，原来 VAE解码 直连的那条被顶掉。图先经过 绘制文字覆盖 写字，再进 图像表格。

![l2-link-overlay-grid](figure:l2-link-overlay-grid)

#### 第 36 步 加一个 字符串，值填 `cfg 3`

在 VAE解码 下面的大片空白处双击，输入 `PrimitiveString`，回车，放好点一下。点「值」的文本框，输入 `cfg 3`，回车。

你会看到：字符串 节点，值 一栏显示 cfg 3，右边一个圆点。

![l2-str-3](figure:l2-str-3)

字符串 节点就是把一段文字做成节点。它的输出能接进 创建列表，也能接进文字类的输入口。

#### 第 37 步 再加一个 字符串，值填 `cfg 3.5`

双击它下面的空白处，输入 `PrimitiveString`，回车，放到正下方点一下。值 填 `cfg 3.5`。

你会看到：第二个 字符串，值 一栏显示 cfg 3.5。

![l2-str-35](figure:l2-str-35)

#### 第 38 步 再加一个，值填 `cfg 4`

同样再加一个，放到正下方。值 填 `cfg 4`。

你会看到：第三个 字符串，值 一栏显示 cfg 4。

![l2-str-4](figure:l2-str-4)

#### 第 39 步 再加一个，值填 `cfg 4.5`

同样再加一个，放到正下方。值 填 `cfg 4.5`。

你会看到：第四个 字符串，值 一栏显示 cfg 4.5。

![l2-str-45](figure:l2-str-45)

#### 第 40 步 再加一个，值填 `cfg 5`

同样再加一个，放到正下方。值 填 `cfg 5`。

你会看到：第五个 字符串，值 一栏显示 cfg 5。

![l2-str-5](figure:l2-str-5)

#### 第 41 步 再加一个，值填 `cfg 6`

同样再加一个，放到正下方。值 填 `cfg 6`。

你会看到：第六个 字符串，值 一栏显示 cfg 6。

![l2-str-6](figure:l2-str-6)

#### 第 42 步 再加一个 创建列表

在六个 字符串 右边的空白处双击，输入 `CreateList`，回车，放好点一下。

你会看到：第二个 创建列表，和第一个长得一样，两个空口 input0、input1。

![l2-list-label-added](figure:l2-list-label-added)

#### 第 43 步 把 cfg 3 连到 创建列表

从 cfg 3 那个 字符串 右边的圆点拖到 创建列表 的 input0 上松手。

你会看到：线连上了。

![l2-link-label-3](figure:l2-link-label-3)

#### 第 44 步 把 cfg 3.5 连到 创建列表

从 cfg 3.5 右边的圆点拖到 input1 上松手。

你会看到：线连上了，下面多出 input2。

![l2-link-label-35](figure:l2-link-label-35)

#### 第 45 步 把 cfg 4 连到 创建列表

从 cfg 4 右边的圆点拖到 input2 上松手。

你会看到：线连上了。

![l2-link-label-4](figure:l2-link-label-4)

#### 第 46 步 把 cfg 4.5 连到 创建列表

从 cfg 4.5 右边的圆点拖到 input3 上松手。

你会看到：线连上了。

![l2-link-label-45](figure:l2-link-label-45)

#### 第 47 步 把 cfg 5 连到 创建列表

从 cfg 5 右边的圆点拖到 input4 上松手。

你会看到：线连上了。

![l2-link-label-5](figure:l2-link-label-5)

#### 第 48 步 把 cfg 6 连到 创建列表

从 cfg 6 右边的圆点拖到 input5 上松手。

你会看到：线连上了。六个都接进去了。

![l2-link-label-6](figure:l2-link-label-6)

#### 第 49 步 把 创建列表 连到 绘制文字覆盖 的「文字」

从 创建列表 右边的「列表」圆点拖到 绘制文字覆盖 的「文字」框上。那一行左边亮起黄色圆点再松手。

你会看到：「文字」框变成了输入圆点，一条线连过来。

不对的话：松手在空白处，弹出了搜索框。按 Esc 取消，重拖一次，线头要落在「文字」框上。

![l2-link-list-text](figure:l2-link-list-text)

**两个列表一样长，就按项配对。** cfg 列表第 1 项是 3，文字列表第 1 项是 cfg 3，所以第 1 行写 cfg 3；往下每一行都这样对上。

现在画布上是这样：

![l2-canvas-label](figure:l2-canvas-label)

#### 第 50 步 点「运行」

点「运行」。

你会看到：进度条出现。K采样器 和 绘制文字覆盖 上都有，和上一次一样要等几分钟。

![l2-running-label](figure:l2-running-label)

#### 第 51 步 等进度条走完

等进度条走完。

你会看到：保存图像 里还是六行四列，但每一行左上角写着自己的 cfg，和下面这张一样。

不对的话：每一行写的字都一样。看 文字列表是不是六个都接进了 创建列表，回第 43 到 48 步。

![l2-cfg-seeds-list](figure:l2-cfg-seeds-list)

带字的网格可以直接放进实验记录本当配图，哪行是哪个 cfg 一眼就看得出。按 `Ctrl+S` 存一下。

## 扫采样器

采样器名称 是个下拉框，列表法照样能扫。把六个采样器名各写进一个 字符串，合成列表，接到 采样器名称 上。采样器名本身就是文字。同一个列表再接一条到 绘制文字覆盖 的「文字」，每一行写的字就是它自己的采样器名。

#### 第 52 步 把 创建列表 从 K采样器 的 cfg 上拔掉

按住 K采样器 左边 cfg 的输入圆点，拖到空白处松手，按 Esc 关掉搜索框。

你会看到：从 创建列表 来的那条线没了，cfg 的数字框回来了，显示 4。后面扫采样器、steps、调度器时 cfg 固定用 4：创建列表 不拔掉的话，它会和别的列表按项配对，一张图一个 cfg。

![l2-unplug-cfg-list](figure:l2-unplug-cfg-list)

#### 第 53 步 加一个 字符串，值填 `euler`

在 加载VAE 和 空Latent图像 下面的大片空白处双击，输入 `PrimitiveString`，回车，放好点一下。值 填 `euler`。

你会看到：字符串 节点，值 一栏显示 euler。

![l2-sampler-1](figure:l2-sampler-1)

#### 第 54 步 再加一个，值填 `er_sde`

双击它下面的空白处，输入 `PrimitiveString`，回车，放到正下方点一下。值 填 `er_sde`。

你会看到：第二个 字符串，值 一栏显示 er_sde。

![l2-sampler-2](figure:l2-sampler-2)

#### 第 55 步 再加一个，值填 `euler_ancestral`

同样再加一个，放到正下方。值 填 `euler_ancestral`。

你会看到：第三个 字符串，值 一栏显示 euler_ancestral。

![l2-sampler-3](figure:l2-sampler-3)

#### 第 56 步 再加一个，值填 `dpmpp_2m_sde_gpu`

同样再加一个，放到正下方。值 填 `dpmpp_2m_sde_gpu`。

你会看到：第四个 字符串，值 一栏显示 dpmpp_2m_sde_gpu。

![l2-sampler-4](figure:l2-sampler-4)

#### 第 57 步 再加一个，值填 `res_multistep`

同样再加一个，放到正下方。值 填 `res_multistep`。

你会看到：第五个 字符串，值 一栏显示 res_multistep。

![l2-sampler-5](figure:l2-sampler-5)

#### 第 58 步 再加一个，值填 `uni_pc`

同样再加一个，放到正下方。值 填 `uni_pc`。

你会看到：第六个 字符串，值 一栏显示 uni_pc。

![l2-sampler-6](figure:l2-sampler-6)

#### 第 59 步 再加一个 创建列表

在六个采样器 字符串 右边的空白处双击，输入 `CreateList`，回车，放好点一下。

你会看到：第三个 创建列表，两个空口 input0、input1。

![l2-list-sampler-added](figure:l2-list-sampler-added)

#### 第 60 步 把 euler 连到 创建列表

从 euler 右边的圆点拖到 创建列表 的 input0 上松手。

你会看到：线连上了。

![l2-link-sampler-1](figure:l2-link-sampler-1)

#### 第 61 步 把 er_sde 连到 创建列表

从 er_sde 右边的圆点拖到 input1 上松手。

你会看到：线连上了，下面多出 input2。

![l2-link-sampler-2](figure:l2-link-sampler-2)

#### 第 62 步 把 euler_ancestral 连到 创建列表

从 euler_ancestral 右边的圆点拖到 input2 上松手。

你会看到：线连上了。

![l2-link-sampler-3](figure:l2-link-sampler-3)

#### 第 63 步 把 dpmpp_2m_sde_gpu 连到 创建列表

从 dpmpp_2m_sde_gpu 右边的圆点拖到 input3 上松手。

你会看到：线连上了。

![l2-link-sampler-4](figure:l2-link-sampler-4)

#### 第 64 步 把 res_multistep 连到 创建列表

从 res_multistep 右边的圆点拖到 input4 上松手。

你会看到：线连上了。

![l2-link-sampler-5](figure:l2-link-sampler-5)

#### 第 65 步 把 uni_pc 连到 创建列表

从 uni_pc 右边的圆点拖到 input5 上松手。

你会看到：线连上了。六个都接进去了。

![l2-link-sampler-6](figure:l2-link-sampler-6)

#### 第 66 步 把 创建列表 连到 K采样器 的「采样器名称」

从 创建列表 右边的「列表」圆点拖到 K采样器 的「采样器名称」下拉框上。那一行左边亮起黄色圆点再松手。

你会看到：「采样器名称」下拉框变成了输入圆点，一条线连过来。和上一课把控件拖成输入口一样。

不对的话：名字打错了不会有提示，要到运行时才报错。六个名字照第 53 到 58 步原文填，`euler_ancestral` 里的下划线、`dpmpp_2m_sde_gpu` 里的数字都不能少。

![l2-link-list-sampler](figure:l2-link-list-sampler)

#### 第 67 步 把 创建列表 再连一条到 绘制文字覆盖 的「文字」

从同一个「列表」圆点再拖一条，到 绘制文字覆盖 的「文字」圆点上松手。

你会看到：「文字」上的线换成了从这个 创建列表 来的，原来从标签列表来的那条被顶掉。一个输出接了两条线。

![l2-link-list-text-2](figure:l2-link-list-text-2)

#### 第 68 步 把 批量大小 改回 1，列数 改回 3

把 空Latent图像 的「批量大小」改成 `1`，图像表格 的「列数」改成 `3`。

你会看到：批量大小 1，列数 3。

![l2-batch-1-cols-3](figure:l2-batch-1-cols-3)

现在画布上是这样：

![l2-canvas-samplers](figure:l2-canvas-samplers)

#### 第 69 步 点「运行」

点「运行」。

你会看到：进度条出现。这次六个采样器各出一张，比二维网格快。

![l2-running-samplers](figure:l2-running-samplers)

#### 第 70 步 等进度条走完

等进度条走完。

你会看到：保存图像 里一张两行三列的拼图，每格左上角写着自己的采样器名，和下面这张一样。

不对的话：点了「运行」没出图，右侧面板的「问题」页有红色报错，写着 sampler_name。是 字符串 里的采样器名拼错了，照第 53 到 58 步重打。六张每张的 cfg 都不一样：第 52 步的 cfg 列表没拔，回第 52 步拔掉再运行。

![l2-samplers-list](figure:l2-samplers-list)

euler、res_multistep、uni_pc 三张构图几乎一样，只是线条和颜色略有差别。er_sde 和 euler_ancestral 的头发更乱、动势更大，dpmpp_2m_sde_gpu 介于两者之间。挑一个你顺眼的当默认采样器，记下它的名字。

#### 第 71 步 用「生成扫描」记下六行采样器记录

在实验记录本的「生成扫描」里变量选 采样器 / 调度器，取值填 `euler / simple`、`er_sde / simple`、`euler_ancestral / simple`、`dpmpp_2m_sde_gpu / simple`、`res_multistep / simple`、`uni_pc / simple`，每行一个，点「生成扫描」。目的 与 结论 两列手写。

你会看到：表里多了六行，只有 采样器 / 调度器 一列不同。

![l2-lab-log-samplers](figure:l2-lab-log-samplers)

按 `Ctrl+S` 存一下。

## 练习

下面每次只改一个地方，改完和页尾的对照图比一比。

#### 第 72 步 加一个 整数，数值填 10

在 K采样器 下面的空白处双击，输入 `PrimitiveInt`，回车，放好点一下。数值 填 `10`。

你会看到：整数 节点，数值 一栏显示 10，数字右边是「固定值」的铅笔按钮。

![l2-int-10](figure:l2-int-10)

#### 第 73 步 再加一个 整数，数值填 20

双击它下面的空白处，输入 `PrimitiveInt`，回车，放到正下方点一下。数值 填 `20`。

你会看到：第二个 整数，数值 一栏显示 20。

![l2-int-20](figure:l2-int-20)

#### 第 74 步 再加一个，数值填 30

同样再加一个，放到正下方。数值 填 `30`。

你会看到：第三个 整数，数值 一栏显示 30。

![l2-int-30](figure:l2-int-30)

#### 第 75 步 再加一个，数值填 40

同样再加一个，放到正下方。数值 填 `40`。

你会看到：第四个 整数，数值 一栏显示 40。

![l2-int-40](figure:l2-int-40)

#### 第 76 步 再加一个，数值填 50

同样再加一个，放到正下方。数值 填 `50`。

你会看到：第五个 整数，数值 一栏显示 50。

![l2-int-50](figure:l2-int-50)

#### 第 77 步 再加一个 创建列表

在五个 整数 右下方、六个 字符串 那列的下面的空白处双击，输入 `CreateList`，回车，放好点一下。

你会看到：第四个 创建列表，两个空口 input0、input1。

![l2-list-steps-added](figure:l2-list-steps-added)

#### 第 78 步 把 10 连到 创建列表

从数值 10 的 整数 右边的圆点拖到 创建列表 的 input0 上松手。

你会看到：线连上了。

![l2-link-steps-1](figure:l2-link-steps-1)

#### 第 79 步 把 20 连到 创建列表

从 20 右边的圆点拖到 input1 上松手。

你会看到：线连上了，下面多出 input2。

![l2-link-steps-2](figure:l2-link-steps-2)

#### 第 80 步 把 30 连到 创建列表

从 30 右边的圆点拖到 input2 上松手。

你会看到：线连上了。

![l2-link-steps-3](figure:l2-link-steps-3)

#### 第 81 步 把 40 连到 创建列表

从 40 右边的圆点拖到 input3 上松手。

你会看到：线连上了。

![l2-link-steps-4](figure:l2-link-steps-4)

#### 第 82 步 把 50 连到 创建列表

从 50 右边的圆点拖到 input4 上松手。

你会看到：线连上了。五个都接进去了，下面还剩一个空口 input5。

![l2-link-steps-5](figure:l2-link-steps-5)

#### 第 83 步 把 创建列表 连到 K采样器 的「步数」

从 创建列表 右边的「列表」圆点拖到 K采样器 左边 步数 的输入圆点上松手。

你会看到：步数 上的线换成了从这个 创建列表 来的，原来从 切换 来的那条被顶掉。

![l2-link-list-steps](figure:l2-link-list-steps)

#### 第 84 步 把 创建列表 到 采样器名称 的线拔掉

按住 K采样器 左边 采样器名称 的输入圆点，拖到空白处松手，按 Esc。

你会看到：线没了，「采样器名称」的下拉框自己回来了，显示 euler。扫 steps 时采样器固定用它：采样器列表不拔掉的话，它和 steps 列表会按项配对，一次跑出六张。

![l2-unplug-sampler](figure:l2-unplug-sampler)

#### 第 85 步 把 标签列表 连回 绘制文字覆盖 的「文字」

从第二个 创建列表 右边的「列表」圆点拖到 绘制文字覆盖 的「文字」圆点上松手。

你会看到：「文字」上的线换成了从标签列表来的，采样器列表那条被顶掉。一个输入只能接一条线。

![l2-link-label-text-back](figure:l2-link-label-text-back)

#### 第 86 步 把六个标签字符串改成 steps

把 VAE解码 下面那六个标签 字符串 的值，从上到下改成 `steps 10`、`steps 20`、`steps 30`、`steps 40`、`steps 50`。第六个先不动。

你会看到：六个 字符串 里前五个写着 steps 10 到 steps 50，第六个还是 cfg 6。

![l2-labels-steps](figure:l2-labels-steps)

#### 第 87 步 把第六个 字符串 从 创建列表 上拔掉

按住第二个 创建列表 上 input5 的圆点，拖到空白处松手，按 Esc 关掉搜索框。

你会看到：第六条线没了，创建列表 里只剩五句话。两个列表都是五项，才配得齐。

![l2-unplug-label-6](figure:l2-unplug-label-6)

现在画布上是这样：

![l2-canvas-steps](figure:l2-canvas-steps)

#### 第 88 步 点「运行」

点「运行」。

你会看到：进度条出现。10 步的那张很快，50 步的那张最慢。

![l2-running-steps](figure:l2-running-steps)

#### 第 89 步 等进度条走完

等进度条走完。

你会看到：保存图像 里一张两行三列的拼图，最后一格空着，每格写着自己的 steps。画面和页尾「一维扫描」组里 steps 那张一样，字略小一点。

不对的话：出了六张，每格写的是采样器名。第 84 步的采样器列表没拔，回第 84 步拔掉再运行。

![l2-steps-result](figure:l2-steps-result)

10 步那张明显没画完，20 步还能看出细节没长好，30 步之后三张已经很难分出差别。30 步之后再加，收益就很小了。

#### 第 90 步 把 创建列表 从 K采样器 的「步数」上拔掉

按住 K采样器 左边 步数 的输入圆点，拖到空白处松手，按 Esc 关掉搜索框。

你会看到：从 创建列表 来的那条线没了，步数 的数字框回来了，显示 30。扫调度器时 steps 固定用 30，道理和第 52 步一样。

![l2-unplug-steps-list](figure:l2-unplug-steps-list)

#### 第 91 步 把六个采样器字符串改成调度器名

把那六个 字符串 的值，从上到下改成 `simple`、`sgm_uniform`、`karras`、`beta`、`ddim_uniform`、`normal`。

你会看到：六个 字符串 里是六个调度器名。

![l2-str-schedulers](figure:l2-str-schedulers)

#### 第 92 步 把 创建列表 连到 K采样器 的「调度器」

从 创建列表 右边的「列表」圆点拖到 K采样器 的「调度器」下拉框上。那一行左边亮起黄色圆点再松手。

你会看到：「调度器」下拉框变成了输入圆点，一条线连过来。

![l2-link-list-scheduler](figure:l2-link-list-scheduler)

#### 第 93 步 把 采样器列表 连回 绘制文字覆盖 的「文字」

从第三个 创建列表 右边的「列表」圆点拖到 绘制文字覆盖 的「文字」圆点上松手。

你会看到：「文字」上的线换成了从采样器列表来的，标签列表那条被顶掉。调度器名本身就是文字，正好当标签。

![l2-link-sampler-text-back](figure:l2-link-sampler-text-back)

#### 第 94 步 点「运行」

点「运行」。

你会看到：进度条出现，六个调度器各出一张。

![l2-running-schedulers](figure:l2-running-schedulers)

#### 第 95 步 等进度条走完

等进度条走完。

你会看到：保存图像 里一张两行三列的拼图，每格写着自己的调度器名，和下面这张一样。

不对的话：出了六张，每张的 steps 都不一样。第 90 步的 steps 列表没拔，回第 90 步拔掉再运行。

![l2-schedulers-list](figure:l2-schedulers-list)

simple、sgm_uniform、beta、ddim_uniform、normal 五张的构图几乎一样，差别在线条和细节上，比采样器小得多。karras 那张发白、过曝，这个模型上不要用它。调度器的影响本来就小，定采样器之后再挑它，默认留 simple。

#### 第 96 步 记下 steps 和调度器的记录

在实验记录本的「生成扫描」里变量选 steps，取值填 `10, 20, 30, 40, 50`，点「生成扫描」。再点「+ 新实验」加六行调度器的记录，采样器 / 调度器 一列各写一个。结论 一列手写。

你会看到：steps 五行、调度器六行都记上了，检查结果里没有红色。

![l2-lab-log-practice](figure:l2-lab-log-practice)

按 `Ctrl+S` 存一下。

**低阶没调好，不要碰高阶。** 刚才每张网格都是只动一个参数、别的全固定才看得出来。cfg 和 steps 没定，就去调 shift 和分段采样，结果没法归因。

cfg 和 steps 的网格都能靠列表法一次出，变体再多也是。变体不超过 6 个、每一支要改的却不止一个参数时，还有更直接的办法：复制分支。下面做一遍。

#### 第 97 步 点侧栏的「工作流」，点 L1，在它的标签页上另存为 `L2_label`

点侧栏的「工作流」，点 L1。在 L1 的标签页上点右键，点「另存为」，输入 `L2_label`，点「确认」。

你会看到：多出一个叫 L2_label 的标签页，画布是 L1 的 19 个节点，没有刚才那些列表。

![l2-tab-label](figure:l2-tab-label)

#### 第 98 步 把文件名前缀改成 `Anima/L2_label`

点 保存图像 的「文件名前缀」文本框，`Ctrl+A`，输入 `Anima/L2_label`，回车。

你会看到：框里显示 Anima/L2_label。

![l2-filename-label](figure:l2-filename-label)

#### 第 99 步 把 保存图像 往右拖开，加一个 绘制文字覆盖，文字填 `cfg 3`

和第 20 步一样，先把 保存图像 往右拖开三个节点宽。在 VAE解码 右边空出来的地方双击，输入 `TextOverlay`，回车，放好点一下。在「文字」框里输入 `cfg 3`。

你会看到：绘制文字覆盖 节点，「文字」里写着 cfg 3。

![l2-label-overlay](figure:l2-label-overlay)

#### 第 100 步 把 VAE解码 连到 绘制文字覆盖

从 VAE解码 右边的「图像」圆点拖到 绘制文字覆盖 左边的「图像」圆点上松手。

你会看到：线连上了。

![l2-label-link-decode](figure:l2-label-link-decode)

#### 第 101 步 把 绘制文字覆盖 连到 保存图像

从 绘制文字覆盖 右边的「图像」圆点拖到 保存图像 左边的「图片」圆点上松手。

你会看到：保存图像 的输入换成了从 绘制文字覆盖 来的线，原来 VAE解码 直连的那条被顶掉。

![l2-label-link-save](figure:l2-label-link-save)

#### 第 102 步 按住 Ctrl，依次点三个节点的标题栏

点一下 K采样器 的标题栏，按住 `Ctrl`，再点 VAE解码 和 绘制文字覆盖 的标题栏。

你会看到：三个节点都带着白边，表示一起选中了。

![l2-label-select](figure:l2-label-select)

#### 第 103 步 按 `Ctrl+C`，再按 `Ctrl+Shift+V`

按 `Ctrl+C`，再按 `Ctrl+Shift+V`。

你会看到：多出第二个 K采样器、VAE解码 和 绘制文字覆盖，三个连着，落在鼠标所在的位置。第二个 K采样器 的 模型、正面条件、负面条件、Latent图像、步数、cfg 六条线也从外面接着。

不对的话：新 K采样器 没接着模型线。用的是 `Ctrl+V`，它不带外面的连线。按 `Ctrl+Z` 撤销，改按 `Ctrl+Shift+V`。

![l2-label-paste](figure:l2-label-paste)

#### 第 104 步 把鼠标挪到第二支下面，再按一次 `Ctrl+Shift+V`

先把鼠标挪到第二支下面的空白处。粘出来的三个节点还选着，再按一次 `Ctrl+Shift+V`。

你会看到：第三支 K采样器、VAE解码、绘制文字覆盖 出现在鼠标那里、第二支下面，同样连着外面。

不对的话：第三支和第二支叠在一起了。三个还选着，按住第三支 K采样器 的标题栏往下拖，三个一起动。

不对的话：没反应，选区没了。在空白处点一下，按住 `Ctrl` 依次点第二支的三个节点的标题栏，再按。

![l2-label-paste-2](figure:l2-label-paste-2)

**`Ctrl+Shift+V` 粘出来的节点保留连到外部输出的线，复制一支分支就靠它。** 三支共用同一个模型、提示词和 Latent，只有 cfg 不同。这就是一次只改一个变量最直观的样子。

#### 第 105 步 把第二个 K采样器 的 cfg 改成 3.5，文字改成 cfg 3.5

按住第二个 K采样器 cfg 的输入圆点，拖到空白处松手，按 Esc。cfg 数字框回来后 `Ctrl+A`，输入 `3.5`，回车。再把第二个 绘制文字覆盖 的「文字」改成 `cfg 3.5`。

你会看到：第二个 K采样器 的 cfg 显示 3.5，文字是 cfg 3.5。

![l2-label-cfg-2](figure:l2-label-cfg-2)

#### 第 106 步 把第三个 K采样器 的 cfg 改成 4，文字改成 cfg 4

同样把第三个 K采样器 cfg 上的线拔掉，填 `4`。第三个 绘制文字覆盖 的「文字」改成 `cfg 4`。

你会看到：第三个 K采样器 的 cfg 显示 4，文字是 cfg 4。

![l2-label-cfg-3](figure:l2-label-cfg-3)

#### 第 107 步 把第一个 K采样器 的 cfg 改成 3

同样把第一个 K采样器 cfg 上的线拔掉，填 `3`。

你会看到：第一个 K采样器 的 cfg 显示 3。

![l2-label-cfg-1](figure:l2-label-cfg-1)

#### 第 108 步 加一个 批量图像

在三个 绘制文字覆盖 右边的空白处双击，输入 `BatchImagesNode`，回车，放好点一下。

你会看到：批量图像 节点，左边两个圆点 image0、image1，右边一个「图像」圆点。

![l2-label-batch-added](figure:l2-label-batch-added)

批量图像 把几张图并成一批。图像表格 只有一个「图像」口，三支要先并成一批才能拼成一张。

#### 第 109 步 把第一个 绘制文字覆盖 连到 批量图像

从第一个 绘制文字覆盖 右边的「图像」圆点拖到 批量图像 的 image0 上松手。

你会看到：线连上了。

![l2-label-link-batch-1](figure:l2-label-link-batch-1)

#### 第 110 步 把第二个 绘制文字覆盖 连到 批量图像

从第二个 绘制文字覆盖 右边的「图像」圆点拖到 image1 上松手。

你会看到：线连上了，下面多出 image2。

![l2-label-link-batch-2](figure:l2-label-link-batch-2)

#### 第 111 步 把第三个 绘制文字覆盖 连到 批量图像

从第三个 绘制文字覆盖 右边的「图像」圆点拖到 image2 上松手。

你会看到：线连上了。三支都并进了 批量图像。

![l2-label-link-batch-3](figure:l2-label-link-batch-3)

#### 第 112 步 加一个 图像表格，列数 3，单元格 512

在 批量图像 和 保存图像 之间双击，输入 `ImageGrid`，回车，放到两者中间点一下。点「显示高级输入」，把 列数 改成 `3`，单元格宽度 和 单元格高度 改成 `512`。

你会看到：图像表格，列数 3，单元格宽度 512，单元格高度 512。

![l2-label-grid](figure:l2-label-grid)

#### 第 113 步 把 批量图像 连到 图像表格

从 批量图像 右边的「图像」圆点拖到 图像表格 左边的「图像」圆点上松手。

你会看到：线连上了。

![l2-label-link-grid](figure:l2-label-link-grid)

#### 第 114 步 把 图像表格 连到 保存图像

从 图像表格 右边的「图像」圆点拖到 保存图像 左边的「图片」圆点上松手。

你会看到：保存图像 的输入换成了从 图像表格 来的线。原来从第一个 绘制文字覆盖 直连的那条被顶掉。

![l2-label-link-grid-save](figure:l2-label-link-grid-save)

现在画布上是这样：

![l2-canvas-branch](figure:l2-canvas-branch)

#### 第 115 步 点「运行」

点「运行」。

你会看到：三个 K采样器 上都有进度条。

![l2-label-running](figure:l2-label-running)

#### 第 116 步 等进度条走完

等进度条走完。

你会看到：保存图像 里一行三列的拼图，写着 cfg 3、cfg 3.5、cfg 4。画面和页尾「带标签对照」那张一样，字略小一点。

![l2-label-result](figure:l2-label-result)

三支里每一支都能改成别的参数，不只 cfg：换 LoRA 强度、换提示词都行，只要还是一次只改一个变量。按 `Ctrl+S` 存一下。

## 写今日基线

今天的实验记录最后一行写今日基线，记下当前认定的最佳组合。明天的实验从它出发。

#### 第 117 步 点「+ 今日基线」

回到实验记录本，往下滚到最下面，点「+ 今日基线」。它从最后一行预填：模型 填 `base-v1.0`，采样器 填你挑的那个加 `/ simple`，cfg 填你挑的值，steps 填 `30`，denoise 是 `1`。复盘 一栏写今天最佳是哪张、为什么。

你会看到：实验表下面多出一张「今日基线」表，一行，从最后一行预填（steps 50、euler / normal、denoise 空）。照上面的值改完，检查结果里没有蓝色提醒。

不对的话：点完没看到。往下滚，「今日基线」表在实验表下面。

![l2-baseline](figure:l2-baseline)

## 总结

你在 L1 上加了一个 创建列表、六个 浮点数 和一个 图像表格，一次运行就出了六个 cfg 的对照。再把 批量大小 调成 4，cfg 当行、种子当列，出了二维网格。绘制文字覆盖 插在 图像表格 前面，「文字」接一个同长度的 字符串 列表，每行就标上了自己的参数值。同样的办法扫了采样器、steps 和调度器：要扫的值做成节点，合成列表，接到那个参数的输入口。最后用复制分支做了三分支对照，这是变体少、每支改动又不止一个参数时的办法。

这一课碰到的名字：

| 名字 | 它是什么，起什么作用 | 在哪 |
|---|---|---|
| 列表 | 创建列表 把几个值合成的一串；下游节点对每一项各跑一次，跑完再合起来。扫参数的通用办法 | 创建列表 右边的圆点 |
| 按项配对 | 两个一样长的列表接进同一趟运行时，第 1 项对第 1 项、第 2 项对第 2 项。标签列表就是这样对上参数列表的 | cfg 列表 接 K采样器、标签列表 接 绘制文字覆盖 的地方 |
| 图像表格 | 把一批图排成网格，所有对照的最后一站。列数、单元格宽度、单元格高度 管排版 | VAE解码（或 绘制文字覆盖）和 保存图像 之间 |
| 批量大小 | 一次出几张；同一种子下每张噪声不同，相当于几个种子。调大更吃显存 | 空Latent图像 第 3 栏 |
| 绘制文字覆盖 | 在图上写字，给对照图标参数值。文字 接列表就按项配对地写 | 图像表格 前面 |
| 字符串 | 把一段文字做成节点；能进 创建列表，扫采样器、调度器这类下拉框也靠它 | 每个列表的来源 |
| 烧了 | cfg 过高的样子：颜色过饱和、线条发硬，往下降。特征变淡则是 cfg 偏低，小幅往上升 | 对照图上 cfg 5 以上的格子 |
| 复制分支 | 选中一支连着的节点，`Ctrl+C`、`Ctrl+Shift+V` 粘出同样连着的一支，外面的线也保留。变体不超过 6 个、每支改动不止一个参数时用 | 练习里的三分支对照 |
| 批量图像 | 把几张图并成一批；图像表格 只有一个「图像」口，几支分支要先并再拼 | 三个 绘制文字覆盖 和 图像表格 之间 |

这一课加的节点。界面上显示的是中文名，搜索框里输的是英文类名：

| 节点（搜索用的类名） | 值 |
|---|---|
| [创建列表](/nodes/CreateList/)（`CreateList`），四个 | 要扫的值各接一个口，最多 10 个；cfg、标签、采样器、steps 各一个 |
| [浮点数](/nodes/PrimitiveFloat/)（`PrimitiveFloat`），六个 | cfg 3、3.5、4、4.5、5、6 |
| 字符串（`PrimitiveString`） | 标签文字 cfg 3 到 cfg 6；采样器名；调度器名；steps 10 到 50 |
| [整数](/nodes/PrimitiveInt/)（`PrimitiveInt`），五个 | steps 10、20、30、40、50 |
| [图像表格](/nodes/ImageGrid/)（`ImageGrid`） | 列数 3（二维时 4），单元格宽度、单元格高度 512，间距 4 |
| [绘制文字覆盖](/nodes/TextOverlay/)（`TextOverlay`） | 文字 接列表；字体大小 5.0、位置 top、对齐 left、描边 开着 |
| 批量图像（`BatchImagesNode`） | 三支并成一批，练习里用 |

读图的几句话：

- 烧了没烧看颜色和线条：过饱和、线条发硬是 cfg 高了；发色、瞳色变淡是 cfg 低了。
- 加步数、换调度器这类改动，看边际收益：后两张和前一张分不出差别，就够了。
- 构图不行，换种子，别调参数。种子没定下来之前，网格上的差别没法归因。

## 页尾速查

### 扫描起点值

下表是起点值，出过图、看过结果再改。

| 扫描对象 | 起点值 | 看什么 |
|---|---|---|
| cfg | 3 / 3.5 / 4 / 4.5 / 5 / 6 | 过饱和、线条发硬就是烧了，往下降；特征缺失就小幅往上升 |
| steps | 10 / 20 / 30 / 40 / 50 | 30 步之后还有没有边际收益；Turbo 看 6 / 8 / 10 / 12 |
| sampler | `euler` / `er_sde` / `euler_ancestral` / `dpmpp_2m_sde_gpu` / `res_multistep` / `uni_pc` | 线条、平涂程度、细节，风格差异明显 |
| scheduler | `simple` / `sgm_uniform` / `karras` / `beta` / `ddim_uniform` / `normal` | 影响小于采样器；`karras` 在 Anima Base v1 上出图发白（本站实测），不要用；`res_multistep` + `beta` 有人报告出现波点伪影 |
| batch_size | 2 ~ 4 | 越大越吃显存 |

### 调参顺序

顺序比取值重要。调参阶梯里，这一课用到前两级：T1 是单变量，T2 是双变量。

先做 T1，固定其它一切，按下面的次序一个一个扫。表里的扫描值同样是起点值。

| 顺序 | 参数 | 扫描值 | 判断标准 |
|---|---|---|---|
| 1 | seed | 随机 4 ~ 8 个 | 构图是否可用。构图不行就换 seed，别调参数 |
| 2 | 分辨率 / 比例 | 0.5 / 1.0 / 1.5 MP；1:1、3:4、2:3 | 是否出现重复人像、崩坏。约 1 MP 最佳，尺寸取 16 的倍数 |
| 3 | cfg | 3 / 3.5 / 4 / 4.5 / 5 / 6 | 甜点在 3 ~ 5；`euler_ancestral` 可略高；Turbo 固定 1 |
| 4 | steps | 20 / 30 / 40 / 50 | 再加步数画面基本不变，就够 |
| 5 | sampler | 见上表 | 采样器改变画风 |
| 6 | scheduler | 见上表 | 影响细微 |

T1 的每一项都定下来以后，再做 T2，两个维度一起扫。两个列表接进同一个节点是按项配对，不会叠成二维。二维靠列表当外维、批量大小 当内维，或者复制分支：

| 网格 | 外维（列表） | 内维 | 读法 |
|---|---|---|---|
| cfg × 种子 | cfg 列表 | `batch_size 4` | 找对多数种子都好的 cfg |
| steps × 种子 | steps 列表 | `batch_size 4` | 同一种子下步数够不够 |
| 采样器 × 调度器 | 采样器列表，调度器固定 `simple` | 定了采样器再换调度器列表各跑一次 | 两个列表叠不成二维，要同时变就复制分支 |

### 常见问题

| 现象 | 原因 / 处理 | 回到 |
|---|---|---|
| 节点和课文里的图画得不一样 | 你看到的是传统画布节点。回[准备课第 2 步起](/lessons/00-01-setup/#第-2-步-点左下角的设置)把 Nodes 2.0 打开（设置里的 Modern Node Design 开关），再刷新页面 | 准备课第 2 步 |
| 列表接上去后只跑了一张 | 线接在了某个 浮点数 的输出上，不是 创建列表 的「列表」。看 K采样器 的 cfg 上那条线是从哪个节点出来的 | 第 19 步 |
| 网格里的顺序和列表不一样 | 接进 创建列表 时不是从上往下顺着接的。格子顺序跟的是 input0、input1 的顺序，不是节点在画布上的高低。拔掉重接 | 第 12 步 |
| 创建列表 接到第 10 个就不多口了 | 它最多 10 个。再多就分两次跑，或者用复制分支 | 第 11 步 |
| 找不到 图像表格 | 实验性节点，搜 “grid” 或类名 `ImageGrid`；旧版本可能没有 | 第 20 步 |
| 看不到 单元格宽度 和 单元格高度 | 它们是高级输入，藏在节点底部的「显示高级输入」里 | 第 21 步 |
| 网格太小看不清 | 单元格宽度、单元格高度 调到 512，或减少列数 | 第 22 步 |
| 拔线时弹出搜索框，关掉后多出了一个节点 | 没按 Esc 就点了搜索框里的项。按 `Ctrl+Z` 撤销，再拔一次，松手后先按 Esc | 第 18 步 |
| 从圆点拖线，线拖不出来 | 刚加的节点还选着，它上方浮着的工具栏挡住了旁边节点的圆点。在空白处点一下取消选中再拖 | 第 14 步 |
| 每一行写的字都一样 | 文字列表没接满，或者有一个 字符串 没接进 创建列表。数一数 创建列表 上的线 | 第 43 步 |
| 两个列表不一样长 | 参数列表和标签列表要一样长才配得齐。不一样长时按长的那个出图，短的那个从头再轮一遍，多出来的格子配错了。多出来的那句拔掉，或者少的那边补一个 | 第 49 步 |
| 扫采样器、steps 时每张的 cfg 也跟着变，一次出了六张 steps 图 | cfg 的 创建列表 还接在 K采样器 的 cfg 上，和别的列表按项配对了。扫别的参数前先把它拔掉，cfg 固定 4 | 第 52 步 |
| 点了「运行」没出图，「问题」页写着 sampler_name 或 scheduler | 字符串 里的名字拼错了。下拉框里的项才能用，照课文原文重打，下划线和数字都不能少 | 第 53 步 |
| 调度器扫出来 karras 那张发白、过曝 | 这个模型上 karras 就是这样，不是做错了。调度器留着 simple，或从 sgm_uniform / beta / ddim_uniform / normal 里挑 | 第 92 步 |
| 想换一条线，拔了再接 | 不用拔。新线直接拖到那个输入圆点上松手，旧的会被顶掉 | 第 24 步 |
| 带 `_cfg_pp` 后缀的采样器出图“炸” | CFG++ 采样器要在 CFG < 2 下用（推荐 1.5），4.5 必烧。这一轮不要选它们 | 第 53 步 |
| 批量 4 报错显存不够 | 把 批量大小 改成 2，列数 也改成 2，再运行 | 第 28 步 |
| 复制出来的分支没接着模型线 | 用了 `Ctrl+V`。它不带外面的连线，要按 `Ctrl+Shift+V` | 第 103 步 |
| 复制出来的 K采样器 cfg 还是 4，跟着开关走 | 复制会保留从 切换 来的线。拔掉它，在数字框里填这一支自己的值 | 第 104 步 |
| 跑一次很慢 | 二维网格一次出 24 张，每张 30 步，几分钟是正常的。先扫一维再扫二维 | 第 30 步 |
| 出的图和课文里的不一样 | 先核对 布尔值 是关着的，再核对种子是不是 42、提示词是不是前两课那两句 | 第 3 步 |
| 改了数字，出的图和对照图不一样 | 数字接在了原来后面。点数字框后按 `Ctrl+A` 再输 | 第 28 步 |
