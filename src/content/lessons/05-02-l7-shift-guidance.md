---
title: L7 · 调 shift，叠引导补丁
stage: 5
order: 2
summary: "学完你能靠同种子的对照图决定补丁留不留：调 shift，对照 APG 和 CFG 覆盖，核出 NAG 在 Anima 上不起作用。"
levels: [L7]
days: [12]
promptTrack: false
prerequisites:
  - 05-01-l7-custom-sampler
nodes:
  - ModelSamplingAuraFlow
  - APG
  - NAGuidance
  - PrimitiveFloat
  - CreateList
  - ImageGrid
  - CFGOverride
tags:
  - twins
deliverable: 一张 shift 3 / 5 / 7 的 1536² 对照图；APG、CFG 覆盖各一张“挂 vs 不挂”的对照；能说出 NAG 在 Anima 上为什么不起作用。
acceptance:
  - 知道 Anima 的 shift 默认是 3.0，挂 采样算法（AuraFlow） 填 3 等于没改，能用列表法一次出 3 / 5 / 7 的同种子对照
  - 在 1536² 上看出过 shift 调高后的差别，能说出“更多步数留在高噪声段，构图更稳”
  - 用过 Ctrl+B 做“挂 / 不挂”的对照，试过 APG 和 CFG 覆盖，能说出补丁做了什么、值不值得留
  - 亲手核出 NAG 在 Anima 上不起作用（对照图逐像素相同），能说出它挂的是注意力层输出口、Anima 没留
  - 能说出“一次只叠一个”为什么必要，每个留下 / 删掉的补丁的理由都写进了实验记录本
figures:
  - id: l7-shift-3
    src: ../../assets/figures/l7-shift-3.webp
    caption: "shift 3.0（Anima 默认），1024²"
    group: shift
  - id: l7-shift-5
    src: ../../assets/figures/l7-shift-5.webp
    caption: "shift 5.0，1024²"
    group: shift
  - id: l7-shift-7
    src: ../../assets/figures/l7-shift-7.webp
    caption: "shift 7.0，更多步数留在高噪声段，1024²"
    group: shift
  - id: l7-apg
    src: ../../assets/figures/l7-apg.webp
    caption: "cfg 12：左格不挂 APG，脸上一块块橙红高光、领结深得发黑；右格挂 APG（eta 1 / 向量归一化 5 / 动量 0），颜色回到 cfg 4 那样"
    group: 引导补丁
  - id: l7g-canvas-opened
    src: ../../assets/figures/l7g-canvas-opened.webp
    caption: "打开的 L7：56%，左「工作流」面板开着；Anima T2T 下面是 K采样器 那一条（base 连着 模型，cfg 4、30 步、种子 42 固定值），左下三串和右边的 保存图像②、图像对比 都在；图像对比 的标题栏藏在顶栏后面"
  - id: l7g-panel-closed
    src: ../../assets/figures/l7g-panel-closed.webp
    caption: "面板收起来，画布从左边图标栏旁边开始"
  - id: l7g-pan-down
    src: ../../assets/figures/l7g-pan-down.webp
    caption: "在空白处按住左键往下拖画布（箭头标出拖的方向）：右上角 图像对比 的标题栏从顶栏下面露出来"
  - id: l7g-tab-l7b
    src: ../../assets/figures/l7g-tab-l7b.webp
    caption: "标签页右键菜单点「另存为」，「保存工作流」对话框里输入 L7b（输入框预填的 L7 已全选）"
  - id: l7g-bypass-save2
    src: ../../assets/figures/l7g-bypass-save2.webp
    caption: "点 保存图像② 的标题栏按 Ctrl+B：它暗了一半，标题右边多出 Bypassed 角标"
  - id: l7g-bypass-compare
    src: ../../assets/figures/l7g-bypass-compare.webp
    caption: "图像对比 也暗了，带 Bypassed 角标；两个绕过的节点一上一下排在右边"
  - id: l7g-canvas-cleared
    src: ../../assets/figures/l7g-canvas-cleared.webp
    caption: "两个都绕过之后的整幅画布：保存图像②、图像对比 都暗着、带 Bypassed 角标，其余节点原样，Anima T2T 下面 K采样器 那一条是这一课要用的"
  - id: l7g-search-shift
    src: ../../assets/figures/l7g-search-shift.webp
    caption: "在 分辨率选择器 和 空Latent图像 之间的空当里双击，搜索框里输 ModelSamplingAuraFlow，第一条是「采样算法（AuraFlow）」"
  - id: l7g-shift-placed
    src: ../../assets/figures/l7g-shift-placed.webp
    caption: "采样算法（AuraFlow） 落在空当里、K采样器 左边：左边「模型」、右边「模型」，中间 移位 1.73，底下一行「显示高级输入」"
  - id: l7g-base-to-shift
    src: ../../assets/figures/l7g-base-to-shift.webp
    caption: "从 Anima T2T 右边的 base 圆点拖到 采样算法（AuraFlow） 左边的「模型」圆点，线连上"
  - id: l7g-shift-to-ksampler
    src: ../../assets/figures/l7g-shift-to-ksampler.webp
    caption: "从 采样算法（AuraFlow） 右边的「模型」拖到 K采样器 接着线的「模型」上松手：旧线被顶掉，模型线是 base 连 采样算法（AuraFlow） 再连 K采样器"
  - id: l7g-float3
    src: ../../assets/figures/l7g-float3.webp
    caption: "画布左上角新加的 浮点数，值 一栏填 3，显示 3.0"
  - id: l7g-float5
    src: ../../assets/figures/l7g-float5.webp
    caption: "它下面的第二个 浮点数，值 显示 5.0"
  - id: l7g-float7
    src: ../../assets/figures/l7g-float7.webp
    caption: "第三个 浮点数，值 显示 7.0；三个上下排开，中间留缝"
  - id: l7g-list-placed
    src: ../../assets/figures/l7g-list-placed.webp
    caption: "三个 浮点数 下面的 创建列表：左边两个空圆点 input0、input1，右边「列表」"
  - id: l7g-list-3
    src: ../../assets/figures/l7g-list-3.webp
    caption: "值 3.0 的 浮点数 连到 input0；创建列表 还是两个口"
  - id: l7g-list-5
    src: ../../assets/figures/l7g-list-5.webp
    caption: "值 5.0 连到 input1；下面多出第三个口 input2"
  - id: l7g-list-7
    src: ../../assets/figures/l7g-list-7.webp
    caption: "值 7.0 连到 input2；下面又多出一个空口 input3，空着不用管"
  - id: l7g-shift-as-input
    src: ../../assets/figures/l7g-shift-as-input.webp
    caption: "创建列表 的「列表」连到 采样算法（AuraFlow） 的 移位 上：数字框没了，变成一个接着线的输入圆点，旁边写着 移位"
  - id: l7g-save2-moved
    src: ../../assets/figures/l7g-save2-moved.webp
    caption: "保存图像② 往右下拖开，和左边的 VAE解码② 之间空出一个节点宽（箭头标出拖的方向）"
  - id: l7g-grid-placed
    src: ../../assets/figures/l7g-grid-placed.webp
    caption: "两个 VAE解码 下面的 图像表格：左边「图像」圆点，一栏 列数 4，底部「显示高级输入」，角上 BETA 角标"
  - id: l7g-grid-advanced
    src: ../../assets/figures/l7g-grid-advanced.webp
    caption: "点「显示高级输入」后多出三栏：单元格宽度 256、单元格高度 256、间距 4；按钮变成「隐藏高级输入」"
  - id: l7g-grid-values
    src: ../../assets/figures/l7g-grid-values.webp
    caption: "列数 3、单元格宽度 512、单元格高度 512，间距 还是 4"
  - id: l7g-decode1-to-grid
    src: ../../assets/figures/l7g-decode1-to-grid.webp
    caption: "VAE解码① 右边的「图像」再拖一条到 图像表格 左边的「图像」；同一个输出接着两条线"
  - id: l7g-grid-to-save2
    src: ../../assets/figures/l7g-grid-to-save2.webp
    caption: "图像表格 右边的「图像」拖到 保存图像② 接着线的「图片」上松手：原来从 VAE解码② 来的那条被顶掉"
  - id: l7g-canvas-shift
    src: ../../assets/figures/l7g-canvas-shift.webp
    caption: "保存图像② 亮回来之后的整幅画布：左上三个 浮点数 和 创建列表，中间 采样算法（AuraFlow） 串在 base 和 K采样器 之间，右下 图像表格 接在 VAE解码① 和 保存图像② 之间"
  - id: l7g-prefix-shift-s
    src: ../../assets/figures/l7g-prefix-shift-s.webp
    caption: "保存图像① 的 文件名前缀 改成 Anima/L7b_shift_s"
  - id: l7g-prefix-shift
    src: ../../assets/figures/l7g-prefix-shift.webp
    caption: "保存图像② 的 文件名前缀 改成 Anima/L7b_shift"
  - id: l7g-running-shift
    src: ../../assets/figures/l7g-running-shift.webp
    caption: "点「运行」之后：× 变红，「1 个活动任务」，K采样器 带蓝框，Run 栏下面的进度写着「当前节点： K采样器」"
  - id: l7g-shift-result
    src: ../../assets/figures/l7g-shift-result.webp
    caption: "出图后：保存图像① 里三张小图排成两行，保存图像② 里一张三格拼图"
  - id: l7g-shift-outdir
    src: ../../assets/figures/l7g-shift-outdir.webp
    caption: "输出目录 Anima 文件夹里的 L7b_shift_s_00001_ 到 _00003_ 三张单图和 L7b_shift_00001_ 拼图"
  - id: l7g-latent-1536
    src: ../../assets/figures/l7g-latent-1536.webp
    caption: "空Latent图像 的 宽度、高度 都改成 1536"
  - id: l7g-prefix-shift1536-s
    src: ../../assets/figures/l7g-prefix-shift1536-s.webp
    caption: "保存图像① 的前缀改成 Anima/L7b_shift1536_s"
  - id: l7g-prefix-shift1536
    src: ../../assets/figures/l7g-prefix-shift1536.webp
    caption: "保存图像② 的前缀改成 Anima/L7b_shift1536"
  - id: l7g-running-shift1536
    src: ../../assets/figures/l7g-running-shift1536.webp
    caption: "1536² 那一趟运行中：K采样器 带蓝框，顶上一条细进度条"
  - id: l7g-shift1536-result
    src: ../../assets/figures/l7g-shift1536-result.webp
    caption: "出图后：保存图像① 里三张新的小图，保存图像② 里新的三格拼图"
  - id: l7g-shift-1536
    src: ../../assets/figures/l7g-shift-1536.webp
    caption: "学习者出的 1536² 拼图 L7b_shift1536_00001_：从左到右 shift 3、5、7；第一格脸画歪、整张发灰，后两格脸干净、背景多出小路和绿篱"
  - id: l7g-latent-1024
    src: ../../assets/figures/l7g-latent-1024.webp
    caption: "空Latent图像 的 宽度、高度 改回 1024"
  - id: l7g-save2-bypassed
    src: ../../assets/figures/l7g-save2-bypassed.webp
    caption: "保存图像② 又暗下去，带 Bypassed 角标"
  - id: l7g-shift-deleted
    src: ../../assets/figures/l7g-shift-deleted.webp
    caption: "删掉 采样算法（AuraFlow） 之后：base 自己接回 K采样器 的 模型"
  - id: l7g-floats-deleted
    src: ../../assets/figures/l7g-floats-deleted.webp
    caption: "按住 Ctrl 点选三个 浮点数 和 创建列表（都带白边）再按 Delete：四个节点一起没了，图像表格 留着"
  - id: l7g-cfg12
    src: ../../assets/figures/l7g-cfg12.webp
    caption: "K采样器 的 cfg 改成 12，显示 12.0"
  - id: l7g-apg-placed
    src: ../../assets/figures/l7g-apg-placed.webp
    caption: "空当里的 自适应投影引导：左边「模型」、右边「模型」，没有数字框，底下一行「显示高级输入」"
  - id: l7g-base-to-apg
    src: ../../assets/figures/l7g-base-to-apg.webp
    caption: "base 圆点拖到 自适应投影引导 左边的「模型」，线连上"
  - id: l7g-apg-to-ksampler
    src: ../../assets/figures/l7g-apg-to-ksampler.webp
    caption: "自适应投影引导 右边的「模型」拖到 K采样器 接着线的「模型」上，旧线被顶掉"
  - id: l7g-apg-advanced
    src: ../../assets/figures/l7g-apg-advanced.webp
    caption: "点「显示高级输入」后：eta 1.00、向量归一化 5.0、动量 0.00，按钮变成「隐藏高级输入」"
  - id: l7g-prefix-apg
    src: ../../assets/figures/l7g-prefix-apg.webp
    caption: "保存图像① 的前缀改成 Anima/L7b_apg"
  - id: l7g-running-apg
    src: ../../assets/figures/l7g-running-apg.webp
    caption: "点「运行」之后：K采样器 带蓝框，「1 个活动任务」；自适应投影引导 不报进度"
  - id: l7g-apg-on
    src: ../../assets/figures/l7g-apg-on.webp
    caption: "挂 APG 出的那张：颜色自然，和 cfg 4 那张一样"
  - id: l7g-apg-bypassed
    src: ../../assets/figures/l7g-apg-bypassed.webp
    caption: "自适应投影引导 暗了一半，带 Bypassed 角标"
  - id: l7g-apg-off
    src: ../../assets/figures/l7g-apg-off.webp
    caption: "绕过后再出的那张：脸上一块块橙红高光，衣服发蓝，领结深得发黑"
  - id: l7g-apg-pair
    src: ../../assets/figures/l7g-apg-pair.webp
    caption: "学习者出的两张并排，和 l7-apg 左右同序：左 L7b_apg_00002_（不挂），右 _00001_（挂 APG）"
  - id: l7g-apg-deleted
    src: ../../assets/figures/l7g-apg-deleted.webp
    caption: "删掉 自适应投影引导 之后：base 自己接回 K采样器 的 模型"
  - id: l7g-cfg6
    src: ../../assets/figures/l7g-cfg6.webp
    caption: "K采样器 的 cfg 改成 6，显示 6.0"
  - id: l7g-cfo-placed
    src: ../../assets/figures/l7g-cfo-placed.webp
    caption: "空当里的 CFG 覆盖：左边「模型」、右边「模型」，cfg 1.0、起始百分比 0.000、结束百分比 1.000"
  - id: l7g-base-to-cfo
    src: ../../assets/figures/l7g-base-to-cfo.webp
    caption: "base 圆点拖到 CFG 覆盖 左边的「模型」，线连上"
  - id: l7g-cfo-to-ksampler
    src: ../../assets/figures/l7g-cfo-to-ksampler.webp
    caption: "CFG 覆盖 右边的「模型」拖到 K采样器 接着线的「模型」上，旧线被顶掉"
  - id: l7g-cfo-end
    src: ../../assets/figures/l7g-cfo-end.webp
    caption: "结束百分比 改成 0.100；cfg 1.0、起始百分比 0.000 不动"
  - id: l7g-prefix-cfg6
    src: ../../assets/figures/l7g-prefix-cfg6.webp
    caption: "保存图像① 的前缀改成 Anima/L7b_cfg6"
  - id: l7g-running-cfg6
    src: ../../assets/figures/l7g-running-cfg6.webp
    caption: "点「运行」之后：K采样器 带蓝框，「1 个活动任务」"
  - id: l7g-cfg6-on
    src: ../../assets/figures/l7g-cfg6-on.webp
    caption: "挂 CFG 覆盖 出的那张：领结红，背景露出天空和草地"
  - id: l7g-cfo-bypassed
    src: ../../assets/figures/l7g-cfo-bypassed.webp
    caption: "CFG 覆盖 暗了一半，带 Bypassed 角标"
  - id: l7g-cfg6-off
    src: ../../assets/figures/l7g-cfg6-off.webp
    caption: "绕过后再出的那张：颜色很艳，领结深蓝"
  - id: l7g-cfg6-pair
    src: ../../assets/figures/l7g-cfg6-pair.webp
    caption: "学习者出的两张并排：左 L7b_cfg6_00002_（不挂），右 _00001_（挂）"
  - id: l7g-cfo-deleted
    src: ../../assets/figures/l7g-cfo-deleted.webp
    caption: "删掉 CFG 覆盖 之后：base 自己接回 K采样器 的 模型"
  - id: l7g-cfg4
    src: ../../assets/figures/l7g-cfg4.webp
    caption: "K采样器 的 cfg 改回 4，显示 4.0"
  - id: l7g-text-expand
    src: ../../assets/figures/l7g-text-expand.webp
    caption: "Anima T2T 的 text 框标题行右边的「展开」图标（两箭头）；点开后弹出标题「text · Anima T2T」的大编辑框"
  - id: l7g-text-edited
    src: ../../assets/figures/l7g-text-edited.webp
    caption: "大编辑框里 Ctrl+A 后粘贴的新全文，末尾是 outdoors, spring, wind, sunlight, depth of field"
  - id: l7g-text1-expand
    src: ../../assets/figures/l7g-text1-expand.webp
    caption: "text 的大编辑框用 × 关掉后，再点 text_1 框右边的「展开」：弹出「text_1 · Anima T2T」的大编辑框"
  - id: l7g-text1-edited
    src: ../../assets/figures/l7g-text1-edited.webp
    caption: "光标在末尾，补上 , cherry blossoms"
  - id: l7g-text-closed
    src: ../../assets/figures/l7g-text-closed.webp
    caption: "大框关掉后实例上的 text 框末尾是 spring, wind, sunlight, depth of field，text_1 框末尾是 sepia, cherry blossoms"
  - id: l7g-prefix-nag
    src: ../../assets/figures/l7g-prefix-nag.webp
    caption: "保存图像① 的前缀改成 Anima/L7b_nag"
  - id: l7g-running-nag
    src: ../../assets/figures/l7g-running-nag.webp
    caption: "点「运行」之后：K采样器 带蓝框，「1 个活动任务」"
  - id: l7g-nag-no-blossom
    src: ../../assets/figures/l7g-nag-no-blossom.webp
    caption: "不挂 NAG 出的那张：蓝天、绿篱，没有樱花"
  - id: l7g-nag-placed
    src: ../../assets/figures/l7g-nag-placed.webp
    caption: "空当里的 归一化注意力引导：标题旁 BETA 角标，左边圆点旁写着 model，右边「模型」，三栏 nag_scale 5.0、nag_alpha 0.50、nag_tau 1.50"
  - id: l7g-base-to-nag
    src: ../../assets/figures/l7g-base-to-nag.webp
    caption: "base 圆点拖到 归一化注意力引导 左边的 model，线连上"
  - id: l7g-nag-to-ksampler
    src: ../../assets/figures/l7g-nag-to-ksampler.webp
    caption: "归一化注意力引导 右边的「模型」拖到 K采样器 接着线的「模型」上，旧线被顶掉"
  - id: l7g-nag-scale5
    src: ../../assets/figures/l7g-nag-scale5.webp
    caption: "挂着 归一化注意力引导（nag_scale 5.0）出的一张：和不挂那张一模一样"
  - id: l7g-nag-scale10
    src: ../../assets/figures/l7g-nag-scale10.webp
    caption: "nag_scale 改成 10，显示 10.0"
  - id: l7g-nag-scale10-result
    src: ../../assets/figures/l7g-nag-scale10-result.webp
    caption: "scale 10 出的一张：还是同一张图"
  - id: l7g-nag-triplet
    src: ../../assets/figures/l7g-nag-triplet.webp
    caption: "学习者出的三张并排：L7b_nag_00001_（不挂）、_00002_（scale 5）、_00003_（scale 10），三格逐像素相同"
  - id: l7g-nag-deleted
    src: ../../assets/figures/l7g-nag-deleted.webp
    caption: "删掉 归一化注意力引导 之后：base 自己接回 K采样器 的 模型"
  - id: l7g-lab-log
    src: ../../assets/figures/l7g-lab-log.webp
    caption: "实验记录本「生成扫描」：变量 其它变量，取值四行；表里多出四行，一个实验 ID"
  - id: l7g-lab-log-filled
    src: ../../assets/figures/l7g-lab-log-filled.webp
    caption: "四行的 目的、分辨率、文件名或目录、结论 改好"
  - id: l7g-lab-log-1536
    src: ../../assets/figures/l7g-lab-log-1536.webp
    caption: "第二次「生成扫描」的一行：分辨率 1536，另一个实验 ID"
  - id: l7g-baseline
    src: ../../assets/figures/l7g-baseline.webp
    caption: "「+ 今日基线」多出的一行：base-v1.0、euler / simple、4、30、1，复盘写五段；检查结果是 35 行实验、7 条基线，记录合格"
  - id: l7g-saved
    src: ../../assets/figures/l7g-saved.webp
    caption: "按 Ctrl+S 之后顶栏 L7b 标签页上的星号没了"
transfers: true
sources:
  - badge: 源码
    url: https://github.com/comfyanonymous/ComfyUI/blob/master/comfy/supported_models.py
    note: "Anima：ModelType.FLOW、ModelSamplingDiscreteFlow、shift = 3.0"
  - badge: 源码
    url: https://github.com/comfyanonymous/ComfyUI/blob/master/comfy_extras/nodes_model_advanced.py
    note: "ModelSamplingAuraFlow.shift 默认 1.73，倍率 1.0；ModelSamplingSD3 倍率写死 1000"
  - badge: 源码
    url: https://github.com/comfyanonymous/ComfyUI/blob/master/comfy_extras/nodes_nag.py
    note: "NAGuidance：nag_scale 5 / nag_alpha 0.5 / nag_tau 1.5；挂的是 attn1_output_patch"
  - badge: 源码
    url: https://github.com/comfyanonymous/ComfyUI/blob/master/comfy_extras/nodes_apg.py
    note: "APG：eta 1 / norm_threshold 5 / momentum 0，三个都是高级输入；cfg 1 下直接返回"
  - badge: 源码
    url: https://github.com/comfyanonymous/ComfyUI/blob/master/comfy/ldm/cosmos/predict2.py
    note: "Anima 的图像 DiT 用这里的 MiniTrainDIT，Attention 只接 attn1_patch / attn2_patch，没有 attn1_output_patch"
  - badge: 源码
    url: https://github.com/comfyanonymous/ComfyUI/blob/master/comfy/samplers.py
    note: "cfg 等于 1 时负向那一路不算（disable_cfg1_optimization 关掉才两路都算）"
  - badge: 官方
    url: https://huggingface.co/kohya-ss/Anima-LLLite
    note: "kohya 模型卡：v2 权重训练时 shift 3.0；Preview3 代 depth / lineart / scribble 为 1.0，any v1 为 4.0"
  - badge: 社区
    url: https://huggingface.co/circlestone-labs/Anima/discussions/165
    note: "HF 讨论区 #165：CFG++ 采样器需 CFG < 2"
verified: 2026-12-11
---

上一课把采样器拆成了零件，看到 K采样器 的方块里打包着五件事。这一课调其中一件的数：时间表上的 shift。再往模型线上串几种引导补丁，APG、CFG 覆盖、NAG，每个都靠你自己的固定种子对照图决定留不留。L7 里有三条链接着输出，先把用不着的绕过去，再在 L7b 上做。

## 清场、另存

#### 第 1 步 点侧栏的「工作流」，点 L7

点侧栏的「工作流」，在列表里点 L7。

你会看到：画布是上一课课尾的样子，56%。中间是 Anima T2T，它下面 K采样器 那一条是这一课要用的；左下三串、右边的 保存图像② 和 图像对比 都在。左边「工作流」面板开着。

不对的话：列表里没有 L7。上一课课尾没按 `Ctrl+S`。回 05-01 第 117 步存了再来。

![l7g-canvas-opened](figure:l7g-canvas-opened)

看一眼：Anima T2T 右边的 `base` 圆点连着 K采样器 左边的 模型，cfg 4、30 步、种子 42 固定值。上一课课尾那张 `Anima/L7_base` 就是它出的，这一课的补丁就串在这条线上。左下那三串（拆开的零件、两段、分离Sigma）和右边的 保存图像②、图像对比 这一课用不着，可它们还接着输出。原样点「运行」，每趟都会把 `L7_split` 那张也出一遍，要多等二十秒。先把它们绕过去。

#### 第 2 步 点「工作流」面板右上角的 ×，把面板收起来

点左侧「工作流」面板右上角的 ×。

你会看到：面板收起来，画布从左边图标栏旁边开始。

![l7g-panel-closed](figure:l7g-panel-closed)

#### 第 3 步 在画布空白处按住左键，往下拖一下画布

在画布空白处按住左键，往下拖两三指宽，让右上角 图像对比 的标题栏从顶栏下面露出来，再松手。

你会看到：整张画布往下挪，Anima T2T 的标题整个露出来，右上角 图像对比 的标题栏不再被顶栏压着。

不对的话：拖出了一个框，节点带上白边。按着 `Ctrl` 了，那是框选。在空白处点一下取消，松开 `Ctrl` 再拖。

![l7g-pan-down](figure:l7g-pan-down)

#### 第 4 步 在 L7 的标签页上点右键，点「另存为」，输入 `L7b`

把鼠标放到顶栏 L7 那张标签页上，点右键，点「另存为」。输入框里预填着 L7 且已经全选，直接输入 `L7b`，点「确认」。

你会看到：多出一个叫 L7b 的标签页，L7 的标签页还在：另存是新开一张，L7 原样留着。

不对的话：输入框里的字变成了 L7L7b 这样的两截。点了一下输入框，把全选打掉了，字接在后面。点进框，按 `Ctrl+A`，重新输入 `L7b`。

![l7g-tab-l7b](figure:l7g-tab-l7b)

和上一课从 T2T 另存 L7 是同一个做法。这一课的东西全做在 L7b 上。

#### 第 5 步 点 保存图像② 的标题栏，按 `Ctrl+B`

点 保存图像② 的标题栏，按 `Ctrl+B`。

你会看到：保存图像② 暗了一半，标题右边多出一个 Bypassed 角标。

不对的话：按了没反应。光标还在哪个文本框里，点一下节点的标题栏再按。角标写的是 Muted：按成了 `Ctrl+M`，再按一次取消，重按 `Ctrl+B`。

![l7g-bypass-save2](figure:l7g-bypass-save2)

这就是 03-02 里的「忽略」：被绕过的节点这一趟不执行，进来的数据原样出去。保存图像② 不执行，它上游那串分离Sigma 就没有输出节点要图，服务端干脆不跑那一串。

#### 第 6 步 点 图像对比 的标题栏，按 `Ctrl+B`

在空白处点一下取消选中。点 图像对比 的标题栏，按 `Ctrl+B`。

你会看到：图像对比 也暗了一半，带 Bypassed 角标。

![l7g-bypass-compare](figure:l7g-bypass-compare)

图像对比 接着 保存图像② 的输出，两个都要绕。只绕 保存图像②，图像对比 还要上游的图，那串照样跑；只绕 图像对比，保存图像② 照样存盘。两个都绕过，每趟才只剩 K采样器 这一条，半分钟上下。

两个都绕过之后，整张画布是这样：

![l7g-canvas-cleared](figure:l7g-canvas-cleared)

## 调 shift

采样是 30 步，从纯噪声一步步去到成图。每一步处在多大的噪声上，由时间表定。shift 是时间表上的一个数，L7 里没有露出它，要串一个补丁节点把它露出来，再用 L2 的列表法一次出 3、5、7 三张对照。

#### 第 7 步 在 分辨率选择器 和 空Latent图像 之间的空当里双击，输入 `ModelSamplingAuraFlow`，回车

在 分辨率选择器 和 空Latent图像 之间、K采样器 左边那条空当里靠上的地方双击，输入 `ModelSamplingAuraFlow`，回车。

你会看到：搜索框里第一条是「采样算法（AuraFlow）」。回车后一个 采样算法（AuraFlow） 节点出现在双击的地方：左边一个「模型」圆点，右边一个「模型」圆点，中间一栏 移位 1.73，底下一行「显示高级输入」。

不对的话：第一条不是它，是「采样算法（Flux）」之类。看输入的类名有没有拼错。搜索框里还有一条「采样算法（SD3）」，别选它：它在 Anima 上出的是纯噪点。

![l7g-search-shift](figure:l7g-search-shift)

#### 第 8 步 按住 采样算法（AuraFlow） 的标题栏，把它拖到空当的正中

按住 采样算法（AuraFlow） 的标题栏，把它拖到 分辨率选择器 和 空Latent图像 之间的空当正中，右边离 K采样器 留一点缝，松手。

你会看到：节点落在空当里，不压着别的节点，右边离 K采样器 还有一个手指宽。

不对的话：拖不动。刚加的节点选着时，它上方浮着一条工具栏，挡住了标题栏旁边的圆点。没关系，按住标题栏中间拖就行；放好后在空白处点一下，取消选中。

![l7g-shift-placed](figure:l7g-shift-placed)

采样算法（AuraFlow） 是一个补丁：模型进、模型出，串在给出模型的那一头和用模型的采样器之间。K采样器 拿到的是打过补丁的模型。移位 就是 shift。1.73 是 AuraFlow 模型的默认值，Anima 自带的是 3.0，所以待会儿要自己填。

#### 第 9 步 把 `base` 连到 采样算法（AuraFlow） 的 模型

从 Anima T2T 右边的 `base` 圆点按住左键，拖到 采样算法（AuraFlow） 左边的「模型」圆点上松手。

你会看到：线连上了。`base` 那个圆点现在接着两条往 K采样器 方向去的线，一条到 采样算法（AuraFlow），一条还直接连着 K采样器。

![l7g-base-to-shift](figure:l7g-base-to-shift)

#### 第 10 步 把 采样算法（AuraFlow） 的 模型 连到 K采样器 的 模型

从 采样算法（AuraFlow） 右边的「模型」圆点按住左键，拖到 K采样器 左边接着线的「模型」圆点上松手。

你会看到：K采样器 的 模型 换成从 采样算法（AuraFlow） 来，`base` 直连的那条被顶掉。模型线现在是 `base` 连 采样算法（AuraFlow），它再连 K采样器。

不对的话：线连不上。接反了。补丁的进口在左边、出口在右边，看圆点在哪一侧再拖。

![l7g-shift-to-ksampler](figure:l7g-shift-to-ksampler)

把补丁串进一条已有的线，做法就是这两步：上游连到补丁的进口，补丁的出口顶到原来那条线的落点上。这一课后面几个补丁都这么做。

#### 第 11 步 在画布左上角的空白处双击，输入 `PrimitiveFloat`，回车，放好点一下，值 填 `3`

在画布左上角、分辨率选择器 上面的空白处双击，输入 `PrimitiveFloat`，回车，放好点一下。点 值 的数字框，`Ctrl+A`，输入 `3`，回车。

你会看到：浮点数 节点，值 一栏显示 3.0。

![l7g-float3](figure:l7g-float3)

#### 第 12 步 在它下面再加一个 浮点数，值 填 `5`

在第一个 浮点数 下面双击，输入 `PrimitiveFloat`，回车，放好点一下。值 填 `5`。

你会看到：第二个 浮点数，值 显示 5.0。两个节点上下排开，中间留一点缝，别叠在一起。

![l7g-float5](figure:l7g-float5)

#### 第 13 步 再加一个 浮点数，值 填 `7`

同样在第二个 浮点数 下面再加一个，值 填 `7`。

你会看到：第三个 浮点数，值 显示 7.0。三个从上到下是 3、5、7。

![l7g-float7](figure:l7g-float7)

#### 第 14 步 在三个 浮点数 下面双击，输入 `CreateList`，回车，放好点一下

在三个 浮点数 下面的空白处双击，输入 `CreateList`，回车，放好点一下。

你会看到：创建列表 节点，左边两个空的圆点，旁边写着 input0、input1，右边一个圆点写着「列表」。

![l7g-list-placed](figure:l7g-list-placed)

创建列表 02-01 用过：接进来的几个值合成一个列表，下游的节点对每一项各跑一次。补丁节点也吃列表，所以能一次扫三个 shift。

#### 第 15 步 把 3 连到 创建列表

从值 3.0 那个 浮点数 右边的圆点按住左键，拖到 创建列表 的 input0 圆点上松手。

你会看到：线连上了。创建列表 还是两个口。

不对的话：拖不动，线头出不来。刚加的 创建列表 还选着，它上方的工具栏挡住了圆点。在空白处点一下再拖。

![l7g-list-3](figure:l7g-list-3)

#### 第 16 步 把 5 连到 创建列表

从值 5.0 右边的圆点拖到 input1 上松手。

你会看到：线连上了。下面多出第三个口 input2。接满一个多一个，从上往下顺着接，顺序不会乱。

![l7g-list-5](figure:l7g-list-5)

#### 第 17 步 把 7 连到 创建列表

从值 7.0 右边的圆点拖到 input2 上松手。

你会看到：线连上了，下面又多出一个空口 input3。三个都接进去了，空着的口不用管。

![l7g-list-7](figure:l7g-list-7)

#### 第 18 步 把 创建列表 的「列表」拖到 采样算法（AuraFlow） 的 移位 数字框上

从 创建列表 右边的「列表」圆点按住左键，拖到 采样算法（AuraFlow） 的 移位 数字框上。那一行左边亮起一个黄色圆点，再松手。

你会看到：松手后 移位 的数字框变成了输入圆点，一条线从 创建列表 连过来，框里不再能填数字。

不对的话：松手在空白处，弹出了搜索框。按 Esc 取消，重拖一次，线头要落在数字框上，不是落在节点别处。

![l7g-shift-as-input](figure:l7g-shift-as-input)

时间表定每一步处在多大的噪声上，shift 把这张表整体往高噪声那头挪。调高后更多步数留在高噪声段，那一段定的是构图；调低后到得快，画面更平。它是这一级的通用技巧：要扫的值做成节点接进 创建列表，列表拖到那个参数的数字框上，数字框就变成了输入口。现在列表里是 3、5、7，待会儿点一次「运行」，三张各跑一遍。

#### 第 19 步 按住 保存图像② 的标题栏，往右下拖开

按住 保存图像② 的标题栏，往右下拖：上边和左边的 VAE解码② 错开，左边空出一个节点宽，右边别拖进右侧面板。

你会看到：保存图像② 挪到右下，它左上角空出一块。

![l7g-save2-moved](figure:l7g-save2-moved)

#### 第 20 步 在两个 VAE解码 下面、保存图像② 左边的空白处双击，输入 `ImageGrid`，回车，放好点一下

在两个 VAE解码 下面、保存图像② 左边的空白处双击，输入 `ImageGrid`，回车，放好点一下。

你会看到：图像表格 节点，左边一个「图像」圆点，一栏 列数 4，底部一个「显示高级输入」按钮，角上有个 BETA 角标。

![l7g-grid-placed](figure:l7g-grid-placed)

图像表格 02-01 也用过：把一批图排成网格，三张对照图拼成一张，好存好翻。

#### 第 21 步 点 图像表格 底部的「显示高级输入」

点 图像表格 底部的「显示高级输入」。

你会看到：多出三栏：单元格宽度 256、单元格高度 256、间距 4。按钮变成「隐藏高级输入」。

![l7g-grid-advanced](figure:l7g-grid-advanced)

#### 第 22 步 把列数改成 3，单元格宽度 和 单元格高度 改成 512

点 列数 的数字框，`Ctrl+A`，输入 `3`，回车。同样把 单元格宽度 和 单元格高度 改成 `512`。

你会看到：列数 3，单元格宽度 512，单元格高度 512，间距 还是 4。

![l7g-grid-values](figure:l7g-grid-values)

#### 第 23 步 把 VAE解码① 的 图像 连到 图像表格 的 图像

从 VAE解码① 右边的「图像」圆点按住左键，拖到 图像表格 左边的「图像」圆点上松手。

你会看到：线连上了。VAE解码① 的输出同时接着 保存图像① 和 图像表格，一个输出可以接好几条线。

![l7g-decode1-to-grid](figure:l7g-decode1-to-grid)

#### 第 24 步 把 图像表格 的 图像 连到 保存图像② 的 图片

从 图像表格 右边的「图像」圆点按住左键，拖到 保存图像② 左边接着线的「图片」圆点上松手。

你会看到：保存图像② 的输入换成了从 图像表格 来，原来从 VAE解码② 来的那条被顶掉。一个输入只能接一条线，新的顶掉旧的。

![l7g-grid-to-save2](figure:l7g-grid-to-save2)

#### 第 25 步 点 保存图像② 的标题栏，按 `Ctrl+B`

在空白处点一下取消选中。点 保存图像② 的标题栏，按 `Ctrl+B`。

你会看到：保存图像② 亮回来，Bypassed 角标没了。现在整张画布是这样：

![l7g-canvas-shift](figure:l7g-canvas-shift)

#### 第 26 步 把 保存图像① 的前缀改成 `Anima/L7b_shift_s`

点 保存图像① 的「文件名前缀」文本框，`Ctrl+A`，输入 `Anima/L7b_shift_s`，回车。

你会看到：框里显示 Anima/L7b_shift_s。三张单图从这个前缀出。

![l7g-prefix-shift-s](figure:l7g-prefix-shift-s)

#### 第 27 步 把 保存图像② 的前缀改成 `Anima/L7b_shift`

点 保存图像② 的「文件名前缀」文本框，`Ctrl+A`，输入 `Anima/L7b_shift`，回车。

你会看到：框里显示 Anima/L7b_shift。拼图从这个前缀出。

![l7g-prefix-shift](figure:l7g-prefix-shift)

#### 第 28 步 点「运行」

点顶栏的「运行」。

你会看到：「运行」旁边的 × 变成红色，「1 个活动任务」。K采样器 带上蓝框、顶上一条细进度条，Run 栏下面多出一块进度，写着「当前节点： K采样器」。这一趟要把列表里的三个值各跑一遍，一分多钟。

![l7g-running-shift](figure:l7g-running-shift)

#### 第 29 步 等 × 变回灰色

等「运行」旁边的 × 变回灰色。

你会看到：保存图像① 里三张小图排成两行，保存图像② 里一张三格的拼图，没有字。

不对的话：保存图像② 里没有拼图，还是上一课那张。它还暗着：第 25 步的 `Ctrl+B` 没按到，回去点它的标题栏再按。

![l7g-shift-result](figure:l7g-shift-result)

#### 第 30 步 在输出目录里打开三张单图和拼图

在文件管理器里打开输出目录的 `Anima` 文件夹（00-01 第 19 步那个办法）。`L7b_shift_s_00001_.png`、`_00002_`、`_00003_` 是三张单图，按 3、5、7 的顺序；`L7b_shift_00001_.png` 是拼图，1544 × 512。放大到实际像素，把三张单图轮流看。

你会看到：三张的构图、脸几乎一样，差别只在细节和色调：缎带的褶、头发的走向略有不同。第一张和上一课课尾那张 `L7_base_00001_` 一模一样。

**填 3 等于没改**：Anima 自带的 shift 就是 3.0。下面三张是 3、5、7，你出的三张和它们逐像素相同。

![l7-shift-3](figure:l7-shift-3)

![l7-shift-5](figure:l7-shift-5)

![l7-shift-7](figure:l7-shift-7)

不对的话：第一张和上一课课尾那张对不上。三个 浮点数 里第一个填的不是 3，或者接进 创建列表 的顺序乱了：输出按列表顺序编号，拼图从左到右也是。

![l7g-shift-outdir](figure:l7g-shift-outdir)

1024² 上看不出多少。换一张大一点的图再试一次，shift 的差别要到高分辨率才看得出来。

#### 第 31 步 把 空Latent图像 的 宽度、高度 改成 1536

点 空Latent图像 的 宽度 数字框，`Ctrl+A`，输入 `1536`，回车。高度 也改成 `1536`。

你会看到：宽度 1536，高度 1536。

![l7g-latent-1536](figure:l7g-latent-1536)

#### 第 32 步 把 保存图像① 的前缀改成 `Anima/L7b_shift1536_s`

点 保存图像① 的「文件名前缀」，`Ctrl+A`，输入 `Anima/L7b_shift1536_s`，回车。

你会看到：框里显示 Anima/L7b_shift1536_s。

![l7g-prefix-shift1536-s](figure:l7g-prefix-shift1536-s)

#### 第 33 步 把 保存图像② 的前缀改成 `Anima/L7b_shift1536`

点 保存图像② 的「文件名前缀」，`Ctrl+A`，输入 `Anima/L7b_shift1536`，回车。

你会看到：框里显示 Anima/L7b_shift1536。

![l7g-prefix-shift1536](figure:l7g-prefix-shift1536)

#### 第 34 步 点「运行」

点顶栏的「运行」。

你会看到：× 变成红色，K采样器 带上蓝框。这一趟三张都是 1536²，要等三分半钟上下。

![l7g-running-shift1536](figure:l7g-running-shift1536)

#### 第 35 步 等 × 变回灰色

等「运行」旁边的 × 变回灰色。

你会看到：保存图像① 里的三张小图换成新的三张，保存图像② 里的拼图也换了。

![l7g-shift1536-result](figure:l7g-shift1536-result)

#### 第 36 步 在输出目录里打开 1536² 的拼图

在输出目录的 `Anima` 文件夹里打开 `L7b_shift1536_00001_.png`。三张单图 `L7b_shift1536_s_00001_` 到 `_00003_` 是 1536 × 1536，也打开对着看。

你会看到：拼图第一格（shift 3）的脸画歪了：两只眼睛一高一低、一大一小，嘴角也歪，整张发灰。第二、三格（shift 5、7）脸干净端正，背景多出小路和绿篱。下面这张就是这一课的交付物。

![l7g-shift-1536](figure:l7g-shift-1536)

**高噪声段定构图**：shift 调高后更多步数留在高噪声段，构图在那一段定下来，步数多了就定得更稳。1024² 上这张脸本来就不难画，三张差不多；1536² 上画面大了，多留几步的好处就看得出了。

#### 第 37 步 把 空Latent图像 的 宽度、高度 改回 1024

点 空Latent图像 的 宽度 数字框，`Ctrl+A`，输入 `1024`，回车。高度 也改回 `1024`。

你会看到：宽度 1024，高度 1024。后面的对照都在 1024² 上做，快。

![l7g-latent-1024](figure:l7g-latent-1024)

#### 第 38 步 点 保存图像② 的标题栏，按 `Ctrl+B`

在空白处点一下取消选中。点 保存图像② 的标题栏，按 `Ctrl+B`。

你会看到：保存图像② 又暗下去，带上 Bypassed 角标。拼图那一路不跑了，后面每趟只出一张。

![l7g-save2-bypassed](figure:l7g-save2-bypassed)

#### 第 39 步 点 采样算法（AuraFlow） 的标题栏，按 Delete

点 采样算法（AuraFlow） 的标题栏，按 Delete。

你会看到：节点没了。删节点时两头的线会自己接起来：`base` 又直接连着 K采样器 的 模型。

不对的话：线没接回来，K采样器 的 模型 空着。从 `base` 拖到 K采样器 的 模型 上，手动接回。

![l7g-shift-deleted](figure:l7g-shift-deleted)

#### 第 40 步 按住 `Ctrl` 依次点三个 浮点数 和 创建列表 的标题栏，按 Delete

点一下最上面那个 浮点数 的标题栏，按住 `Ctrl`，再点另外两个 浮点数 和 创建列表 的标题栏。按 Delete。

你会看到：四个节点都带上白边，一起没了。图像表格 留着，不用管：保存图像② 绕过了，它不跑。

不对的话：只选中了一个。几个节点叠在一起，后点的那个的标题栏被上面的节点压住了。先按住标题栏把它们拖开，再点。

![l7g-floats-deleted](figure:l7g-floats-deleted)

## APG

模型线上现在一个补丁都没有，`base` 直连 K采样器。下面试第一个引导补丁。先把 cfg 拉高，高到会烧，才看得出补丁有没有用。

#### 第 41 步 把 K采样器 的 cfg 改成 12

点 K采样器 的 cfg 数字框，`Ctrl+A`，输入 `12`，回车。

你会看到：cfg 显示 12.0。

![l7g-cfg12](figure:l7g-cfg12)

#### 第 42 步 在空当里双击，输入 `APG`，回车，放好点一下

在 分辨率选择器 和 空Latent图像 之间的空当里双击，输入 `APG`，回车，放好点一下。

你会看到：搜索框里只有一条「自适应投影引导」。节点出现在双击的地方：左边一个「模型」圆点，右边一个「模型」圆点，中间没有数字框，底下一行「显示高级输入」。

![l7g-apg-placed](figure:l7g-apg-placed)

#### 第 43 步 把 `base` 连到 自适应投影引导 的 模型

从 Anima T2T 右边的 `base` 圆点按住左键，拖到 自适应投影引导 左边的「模型」圆点上松手。

你会看到：线连上了。

![l7g-base-to-apg](figure:l7g-base-to-apg)

#### 第 44 步 把 自适应投影引导 的 模型 连到 K采样器 的 模型

从 自适应投影引导 右边的「模型」圆点按住左键，拖到 K采样器 左边接着线的「模型」圆点上松手。

你会看到：`base` 直连的那条被顶掉。模型线现在是 `base` 连 自适应投影引导，它再连 K采样器。

![l7g-apg-to-ksampler](figure:l7g-apg-to-ksampler)

#### 第 45 步 点 自适应投影引导 底部的「显示高级输入」

点 自适应投影引导 底部的「显示高级输入」。

你会看到：节点长高，多出三栏：eta 1.00、向量归一化 5.0、动量 0.00，都是默认值，不用改。按钮变成「隐藏高级输入」。

不对的话：点开后节点的底下沿和 空Latent图像 的标题带叠了一条，标题字被盖住。没关系，参数就在上面三栏里，填完默认值不用改。

![l7g-apg-advanced](figure:l7g-apg-advanced)

自适应投影引导（APG）压高 cfg 的过饱和。cfg 高的时候，模型把画面往“不是负向”的方向推得太猛，颜色就烧。APG 把这个推动的向量投影一下，去掉让它烧的那部分，只留有用的引导。三个参数折在「显示高级输入」里，默认值就够；cfg 是 1 的时候它是空操作，模型本来就只算正向那一路。

#### 第 46 步 把 保存图像① 的前缀改成 `Anima/L7b_apg`

点 保存图像① 的「文件名前缀」，`Ctrl+A`，输入 `Anima/L7b_apg`，回车。

你会看到：框里显示 Anima/L7b_apg。

![l7g-prefix-apg](figure:l7g-prefix-apg)

#### 第 47 步 点「运行」

点顶栏的「运行」。

你会看到：× 变成红色，「1 个活动任务」，K采样器 带上蓝框。自适应投影引导 不报进度，进度条只在 K采样器 上。半分钟上下。

![l7g-running-apg](figure:l7g-running-apg)

#### 第 48 步 等 × 变回灰色

等「运行」旁边的 × 变回灰色。

你会看到：保存图像① 里一张新图，颜色自然，和 cfg 4 那张一样。

![l7g-apg-on](figure:l7g-apg-on)

cfg 12 本该烧得厉害，这张没烧：APG 在起作用。

#### 第 49 步 点 自适应投影引导 的标题栏，按 `Ctrl+B`

在空白处点一下取消选中。点 自适应投影引导 的标题栏，按 `Ctrl+B`。

你会看到：自适应投影引导 暗了一半，标题右边多出 Bypassed 角标。

![l7g-apg-bypassed](figure:l7g-apg-bypassed)

绕过的节点不执行，模型线等于直通，K采样器 这趟拿到的是没打补丁的 `base`。除了这个补丁，别的一个没动：种子、提示词、cfg 都和上一张一样。两张图之间只差“挂不挂 APG”这一件事。

#### 第 50 步 再点一次「运行」，等 × 变回灰色

点顶栏的「运行」，等 × 变回灰色。

你会看到：保存图像① 里的图换成另一张，这回脸上一块块橙红的高光，衣服发蓝，领结深得发黑。

![l7g-apg-off](figure:l7g-apg-off)

#### 第 51 步 在输出目录里把两张并排看

在输出目录的 `Anima` 文件夹里把 `L7b_apg_00001_.png`（挂）和 `L7b_apg_00002_.png`（不挂）并排看。

你会看到：不挂的那张烧了，挂 APG 的那张颜色回到 cfg 4 那样自然。下面这张 `l7-apg` 就是这两张并排的样子，左格不挂、右格挂，你出的和它逐像素相同。

![l7g-apg-pair](figure:l7g-apg-pair)

![l7-apg](figure:l7-apg)

**一次只叠一个**：这就是以后试任何补丁的通用办法。挂上跑一张，`Ctrl+B` 跑一张，并排看。两次之间只差这一个补丁，图为什么变才说得清；叠了三四个再变，就没法归因。两张耗时一样，APG 不多算。

#### 第 52 步 点 自适应投影引导 的标题栏，按 Delete

点 自适应投影引导 的标题栏，按 Delete。

你会看到：节点没了，`base` 自己接回 K采样器 的 模型。

![l7g-apg-deleted](figure:l7g-apg-deleted)

APG 能解决“高 cfg 烧图”这一个问题。平时 cfg 4 不烧，用不着它；哪天想拉高 cfg，再把它串回来。

## CFG 覆盖

第二个补丁 05-01 见过：CFG 覆盖，在采样的一段里把 cfg 强制成一个数。那一次是照页尾配方写的，挂不挂图一样。这次在一个 cfg 不是 1 的采样上用，看它到底改了什么。

#### 第 53 步 把 K采样器 的 cfg 改成 6

点 K采样器 的 cfg 数字框，`Ctrl+A`，输入 `6`，回车。

你会看到：cfg 显示 6.0。

![l7g-cfg6](figure:l7g-cfg6)

#### 第 54 步 在空当里双击，输入 `CFGOverride`，回车，放好点一下

在 分辨率选择器 和 空Latent图像 之间的空当里双击，输入 `CFGOverride`，回车，放好点一下。

你会看到：搜索框里第一条是「CFG 覆盖」。节点出现在双击的地方：左边一个「模型」圆点，右边一个「模型」圆点；三栏 cfg 1.0、起始百分比 0.000、结束百分比 1.000。

![l7g-cfo-placed](figure:l7g-cfo-placed)

#### 第 55 步 把 `base` 连到 CFG 覆盖 的 模型

从 Anima T2T 右边的 `base` 圆点按住左键，拖到 CFG 覆盖 左边的「模型」圆点上松手。

你会看到：线连上了。

![l7g-base-to-cfo](figure:l7g-base-to-cfo)

#### 第 56 步 把 CFG 覆盖 的 模型 连到 K采样器 的 模型

从 CFG 覆盖 右边的「模型」圆点按住左键，拖到 K采样器 左边接着线的「模型」圆点上松手。

你会看到：`base` 直连的那条被顶掉。模型线现在是 `base` 连 CFG 覆盖，它再连 K采样器。

![l7g-cfo-to-ksampler](figure:l7g-cfo-to-ksampler)

#### 第 57 步 把 CFG 覆盖 的 结束百分比 改成 0.1

点 结束百分比 的数字框，`Ctrl+A`，输入 `0.1`，回车。

你会看到：结束百分比 0.100，cfg 1.0、起始百分比 0.000 不动。

![l7g-cfo-end](figure:l7g-cfo-end)

强制 cfg：起始百分比 到 结束百分比 是采样的哪一段，这一段里 cfg 换成上面填的数。0 到 0.1 是前 10%：30 步里的头三步按 cfg 1 算，后面 27 步还是 6。

#### 第 58 步 把 保存图像① 的前缀改成 `Anima/L7b_cfg6`

点 保存图像① 的「文件名前缀」，`Ctrl+A`，输入 `Anima/L7b_cfg6`，回车。

你会看到：框里显示 Anima/L7b_cfg6。

![l7g-prefix-cfg6](figure:l7g-prefix-cfg6)

#### 第 59 步 点「运行」

点顶栏的「运行」。

你会看到：× 变成红色，「1 个活动任务」，K采样器 带上蓝框。

![l7g-running-cfg6](figure:l7g-running-cfg6)

#### 第 60 步 等 × 变回灰色

等「运行」旁边的 × 变回灰色。

你会看到：保存图像① 里一张新图：领结是红的，背景露出天空和草地，颜色比 cfg 4 那张柔一些。

![l7g-cfg6-on](figure:l7g-cfg6-on)

#### 第 61 步 点 CFG 覆盖 的标题栏，按 `Ctrl+B`

在空白处点一下取消选中。点 CFG 覆盖 的标题栏，按 `Ctrl+B`。

你会看到：CFG 覆盖 暗了一半，带 Bypassed 角标。

![l7g-cfo-bypassed](figure:l7g-cfo-bypassed)

#### 第 62 步 再点一次「运行」，等 × 变回灰色

点顶栏的「运行」，等 × 变回灰色。

你会看到：保存图像① 里的图换成另一张：颜色很艳，领结是深蓝的，背景还是成片的樱花。

![l7g-cfg6-off](figure:l7g-cfg6-off)

#### 第 63 步 在输出目录里把两张并排看

在输出目录的 `Anima` 文件夹里把 `L7b_cfg6_00001_.png`（挂）和 `L7b_cfg6_00002_.png`（不挂）并排看。

你会看到：不挂的那张颜色很艳；挂上的那张构图变了。下面这张是两张并排，左不挂、右挂。

![l7g-cfg6-pair](figure:l7g-cfg6-pair)

**前几步定的是构图**：头三步强制 cfg 1，等于那三步不看负向、只照正向走。构图是在高噪声的头几步定下来的，所以变的先是构图，领结的颜色、背景的内容都换了，颜色也柔下来。旧课文说它“减轻早期过饱和”，只是其中一半。

#### 第 64 步 点 CFG 覆盖 的标题栏，按 Delete

点 CFG 覆盖 的标题栏，按 Delete。

你会看到：节点没了，`base` 自己接回 K采样器 的 模型。

![l7g-cfo-deleted](figure:l7g-cfo-deleted)

## NAG

第三个补丁：归一化注意力引导（NAG）。它想让负向提示词“真正生效”。要看出它管不管用，先得有一张负向该起作用的图：正向里不写樱花，负向里写上，看樱花还来不来。

#### 第 65 步 把 K采样器 的 cfg 改回 4

点 K采样器 的 cfg 数字框，`Ctrl+A`，输入 `4`，回车。

你会看到：cfg 显示 4.0。

![l7g-cfg4](figure:l7g-cfg4)

#### 第 66 步 点实例 text 框右上角的「展开」图标

点 Anima T2T 上 text 框标题行最右边的「展开」图标（两个斜箭头）。

你会看到：弹出一个大编辑框，标题是「text · Anima T2T」，里面是这段提示词的全文，右上角一个放大、一个 ×。

不对的话：找不到「展开」。它就在 text 这两个字的右边，「复制到剪贴板」图标的旁边。

![l7g-text-expand](figure:l7g-text-expand)

实例上的 text 框只有几行高，246 个字符在里面要来回滚。要改长提示词，点「展开」在大框里改，改完点 × 关掉，节点上的文字就跟着变了。

#### 第 67 步 在大编辑框里点一下，按 `Ctrl+A`，粘贴替换后的全文

在大编辑框里点一下，按 `Ctrl+A`，删掉，粘贴下面这段：

```
masterpiece, best quality, score_7, newest, highres, safe, 1girl, solo, long black hair, amber eyes, white sailor dress, hair ribbon, standing, looking at viewer, gentle smile, upper body, outdoors, spring, wind, sunlight, depth of field
```

你会看到：框里换成新的一段，`cherry blossoms` 的位置换成了 `spring`。

![l7g-text-edited](figure:l7g-text-edited)

要挡的东西别在正向里提，让模型自己联想出来，负向才有的挡。`spring` 还在，樱花没被点名，模型不一定会画它；下一张要是画了，就是它自己想到的。

#### 第 68 步 点大编辑框右上角的 ×，再点 text_1 框右上角的「展开」图标

点大编辑框右上角的 ×。再点 text_1 框标题行右边的「展开」图标。

你会看到：第一个大框关了。又弹出一个大编辑框，标题是「text_1 · Anima T2T」，里面是负向提示词。

![l7g-text1-expand](figure:l7g-text1-expand)

#### 第 69 步 在大编辑框里点一下，按 `Ctrl+End`，输入 `, cherry blossoms`

在大编辑框里点一下，按 `Ctrl+End`，光标落到最后一行的末尾。输入 `, cherry blossoms`。

你会看到：最后一行变成 `worst quality, low quality, score_1, score_2, score_3, blurry, jpeg artifacts, sepia, cherry blossoms`。

不对的话：字接在了中间。`Ctrl+End` 没按到，光标停在点下去的地方。按 `Ctrl+Z` 撤销，重新点一下再按。

![l7g-text1-edited](figure:l7g-text1-edited)

#### 第 70 步 点大编辑框右上角的 ×

点大编辑框右上角的 ×。

你会看到：大框关了。实例上的 text 框滚到了末尾，末尾是 `spring, wind, sunlight, depth of field`；text_1 框的末尾是 `sepia, cherry blossoms`。

![l7g-text-closed](figure:l7g-text-closed)

#### 第 71 步 把 保存图像① 的前缀改成 `Anima/L7b_nag`

点 保存图像① 的「文件名前缀」，`Ctrl+A`，输入 `Anima/L7b_nag`，回车。

你会看到：框里显示 Anima/L7b_nag。

![l7g-prefix-nag](figure:l7g-prefix-nag)

#### 第 72 步 点「运行」

点顶栏的「运行」。

你会看到：× 变成红色，「1 个活动任务」，K采样器 带上蓝框。

![l7g-running-nag](figure:l7g-running-nag)

#### 第 73 步 等 × 变回灰色

等「运行」旁边的 × 变回灰色。

你会看到：保存图像① 里一张新图：蓝天、绿篱，没有樱花。负向里写了它、正向里没写，它就不来了。这一张是不挂 NAG 的对照。

![l7g-nag-no-blossom](figure:l7g-nag-no-blossom)

#### 第 74 步 在空当里双击，输入 `NAGuidance`，回车，放好点一下

在 分辨率选择器 和 空Latent图像 之间的空当里双击，输入 `NAGuidance`，回车，放好点一下。

你会看到：搜索框里第一条是「归一化注意力引导」。节点出现在双击的地方：标题旁边一个 BETA 角标，左边一个圆点，旁边写着 model，右边一个「模型」圆点；三栏 nag_scale 5.0、nag_alpha 0.50、nag_tau 1.50。

不对的话：搜不到。它是实验性节点，搜索框里输类名 `NAGuidance`，别输中文。

![l7g-nag-placed](figure:l7g-nag-placed)

#### 第 75 步 把 `base` 连到 归一化注意力引导 的 model

从 Anima T2T 右边的 `base` 圆点按住左键，拖到 归一化注意力引导 左边的 model 圆点上松手。

你会看到：线连上了。

![l7g-base-to-nag](figure:l7g-base-to-nag)

#### 第 76 步 把 归一化注意力引导 的 模型 连到 K采样器 的 模型

从 归一化注意力引导 右边的「模型」圆点按住左键，拖到 K采样器 左边接着线的「模型」圆点上松手。

你会看到：`base` 直连的那条被顶掉。模型线现在是 `base` 连 归一化注意力引导，它再连 K采样器。

![l7g-nag-to-ksampler](figure:l7g-nag-to-ksampler)

#### 第 77 步 点「运行」，等 × 变回灰色

点顶栏的「运行」，等 × 变回灰色。

你会看到：保存图像① 里的图换成新的一张。

![l7g-nag-scale5](figure:l7g-nag-scale5)

#### 第 78 步 把 nag_scale 改成 10

点 归一化注意力引导 的 nag_scale 数字框，`Ctrl+A`，输入 `10`，回车。

你会看到：nag_scale 显示 10.0。

![l7g-nag-scale10](figure:l7g-nag-scale10)

#### 第 79 步 再点一次「运行」，等 × 变回灰色

点顶栏的「运行」，等 × 变回灰色。

你会看到：保存图像① 里的图又换了一张。

![l7g-nag-scale10-result](figure:l7g-nag-scale10-result)

#### 第 80 步 在输出目录里把三张并排看

在输出目录的 `Anima` 文件夹里把 `L7b_nag_00001_.png`（不挂）、`_00002_`（scale 5）、`_00003_`（scale 10）并排看。

你会看到：三张一模一样。不是你看走眼，三张逐像素相同。

![l7g-nag-triplet](figure:l7g-nag-triplet)

**NAG 在 Anima 上不起作用**。它挂在注意力层算完之后的一个补丁口上，Anima 的图像 DiT 没留这个口，所以它一次都没被调用：图不变，耗时也不变。清单上的补丁不一定对每个模型都管用，这正是要靠自己出对照图的原因。原理在总结里。

#### 第 81 步 点 归一化注意力引导 的标题栏，按 Delete

点 归一化注意力引导 的标题栏，按 Delete。

你会看到：节点没了，`base` 自己接回 K采样器 的 模型。模型线上一个补丁都没有了，和 05-01 课尾一个样。

![l7g-nag-deleted](figure:l7g-nag-deleted)

## 记下来

#### 第 82 步 回到实验记录本，用「生成扫描」记下 1024² 的四行

打开实验记录本，在「生成扫描」里变量选 其它变量，取值一行一个，填下面四行，点「生成扫描」：

```
shift · 3 / 5 / 7 · 1024²
APG · cfg 12 · 挂 / 不挂
CFG 覆盖 · cfg 6 · 挂 / 不挂
NAG · cfg 4 · 不挂 / scale 5 / scale 10
```

你会看到：表里多了四行，一个实验 ID。其它变量 一列各不相同，文件名或目录 一列自动编了号，下一步改。

![l7g-lab-log](figure:l7g-lab-log)

#### 第 83 步 把四行的 目的、分辨率、文件名或目录、结论 逐格改好

四行的 目的 分别写 `调 shift` / `APG` / `CFG 覆盖` / `NAG`，分辨率 都填 `1024`，文件名或目录 都写 `Anima/L7b_shift ~ L7b_nag`。结论 一列照看过的图写：1024² 上三张差别很小；cfg 12 不挂烧了，挂 APG 回到自然色，耗时不变；前 10% 强制 cfg 1，构图变了；三张一模一样，NAG 在 Anima 上不起作用。

你会看到：四行的 目的 / 分辨率 / 文件名或目录 / 结论 都填好了。取值里别写半角逗号，记录本按逗号拆值。

![l7g-lab-log-filled](figure:l7g-lab-log-filled)

#### 第 84 步 再用「生成扫描」记下 1536² 的一行，把这行的四格改好

回到「生成扫描」，取值只填一行 `shift · 3 / 5 / 7 · 1536²`，点「生成扫描」。多出的一行：目的 写 `调 shift`，分辨率 填 `1536`，文件名或目录 同上，结论 写 `1536² 上 shift 3 脸画歪，5 / 7 干净`。

你会看到：表里又多了一行，另一个实验 ID。

不对的话：检查结果里有一条错误，写着“同时改了 分辨率、其它变量”。1536² 那一行和 1024² 的几行放在了同一次扫描里。记录本按一次扫描只改一个变量挑错，分成两次生成就没了。

![l7g-lab-log-1536](figure:l7g-lab-log-1536)

#### 第 85 步 点「+ 今日基线」

往下滚到最下面，点「+ 今日基线」。它从最后一行预填，照着改：模型 / LoRA 填 `base-v1.0`（按你自己定的写），采样器 / 调度器 填 `euler / simple`，cfg 填 `4`，steps 填 `30`，denoise 填 `1`。复盘 一栏写 `清场 → shift → APG → CFG 覆盖 → NAG`。

你会看到：「今日基线」表多了一行，检查结果是“35 行实验、7 条基线，记录合格。”它数的是记录本里全部的行，做过 00-01 到 05-01 的学习者就是这个数。

不对的话：点完没看到。往下滚，「今日基线」表在实验表下面。

![l7g-baseline](figure:l7g-baseline)

#### 第 86 步 按 `Ctrl+S` 把 L7b 存一下

按 `Ctrl+S`。

你会看到：顶栏 L7b 标签页上的星号没了，工作流存回了 L7b。

![l7g-saved](figure:l7g-saved)

到这里，时间表和引导补丁都过了一遍手：shift 用列表法扫，补丁用“挂一张、绕过一张、并排看”试，留下的每个都说得出解决了什么。下一课 L8 把这些对比交给工作流自己去做。

## 总结

你在 L7 上另存出 L7b，绕过 保存图像② 和 图像对比 清了场；用列表法一次出了 shift 3 / 5 / 7 的对照，1024² 上几乎一样，1536² 上才看出 shift 调高后构图更稳；再用“挂上跑一张、`Ctrl+B` 跑一张、并排看”试了三个引导补丁：APG 把 cfg 12 的烧压回自然色，CFG 覆盖 改的是构图，NAG 在 Anima 上完全不起作用。四个都记进了实验记录本，课尾一个补丁都没留。

这一课碰到的名字：

| 名字 | 它是什么，起什么作用 | 在哪 |
|---|---|---|
| 补丁 | 模型进、模型出的节点，串在给出模型的口和用模型的采样器之间；K采样器 拿到的是打过补丁的模型 | `base` 到 K采样器 的 模型 之间 |
| 移位（shift） | 时间表的偏移：调高后更多步数留在高噪声段，构图更稳；Anima 自带 3.0，节点默认 1.73 | 采样算法（AuraFlow） |
| 列表法扫参数 | 要扫的值做成节点接进 创建列表，列表接到参数的数字框上；一次运行逐项各跑一遍 | 创建列表、参数的输入口 |
| 挂 / 不挂 对照 | 补丁挂上跑一张，`Ctrl+B` 绕过再跑一张，并排看；两次之间只差这一个补丁 | 补丁节点、输出目录 |
| 烧了 | cfg 太高：颜色过饱和，脸上一块块橙红高光，领结深得发黑 | K采样器 的 cfg |
| 自适应投影引导（APG） | 把引导向量投影，去掉让它烧的那部分；只在高 cfg 下起作用，不多花时间 | 自适应投影引导（三个参数在「显示高级输入」里） |
| 强制 cfg | 在采样的一段里把 cfg 换成另一个数；前几步强制 cfg 1，变的先是构图 | CFG 覆盖 的 cfg、起始百分比、结束百分比 |
| 负向挡得住的条件 | 要挡的东西别在正向里提，让模型自己联想出来，负向才有的挡 | 实例的 text、text_1 |
| 注意力层输出的补丁口 | NAG 挂的位置；Anima 的图像 DiT 没留这个口，所以它不起作用 | 归一化注意力引导 |
| 展开 | 多行文字框标题行右边的图标，弹出大编辑框，长提示词在这里改 | 实例的 text、text_1 框右上角 |

这一课加的节点。界面上显示的是中文名，搜索框里输的是英文类名（归一化注意力引导 左边的输入口显示的是英文 model）。前三个是第一次加；后四个 02-01、05-01 加过，这一课又加了一遍：

| 节点（搜索用的类名） | 值 |
|---|---|
| [采样算法（AuraFlow）](/nodes/ModelSamplingAuraFlow/)（`ModelSamplingAuraFlow`） | 移位 改接 创建列表（浮点数 3 / 5 / 7）；不扫时填 3 |
| [自适应投影引导](/nodes/APG/)（`APG`） | eta 1、向量归一化 5、动量 0（默认，在「显示高级输入」里） |
| [归一化注意力引导](/nodes/NAGuidance/)（`NAGuidance`） | nag_scale 5.0（再试 10）、nag_alpha 0.50、nag_tau 1.50；在 Anima 上不起作用 |
| [浮点数](/nodes/PrimitiveFloat/)（`PrimitiveFloat`），三个 | 值 3、5、7 |
| [创建列表](/nodes/CreateList/)（`CreateList`） | 三个 浮点数 接 input0、input1、input2；「列表」接 采样算法（AuraFlow） 的 移位 |
| [图像表格](/nodes/ImageGrid/)（`ImageGrid`） | 列数 3、单元格宽度 512、单元格高度 512、间距 4；接在 VAE解码① 和 保存图像② 之间 |
| [CFG 覆盖](/nodes/CFGOverride/) | cfg 1、起始百分比 0、结束百分比 0.1；串在 `base` 和 K采样器 之间 |

补丁清单上还有几个这一课没加的。[采样算法（SD3）](/nodes/ModelSamplingSD3/) 和 采样算法（AuraFlow） 是同一个补丁，差别在倍率：它写死 1000，Anima 是 1.0，挂在 Anima 上出纯噪点。[CFG 归一化](/nodes/CFGNorm/)、[TCFG](/nodes/TCFG/)、[扰动注意力引导](/nodes/PerturbedAttentionGuidance/)、[自注意力引导](/nodes/SelfAttentionGuidance/) 是另外几种引导增强，和 NAG 一样没有 Anima 的专项数据，想试就用第 49 到 51 步的办法各出一张对照。[手写Sigmas](/nodes/ManualSigmas/)、[Karras调度器](/nodes/KarrasScheduler/) 是自己写时间表的节点，shift 熟了再碰。

### 补丁串在哪

补丁节点都是模型进、模型出，串在给出模型的那一头（L7 里的 `base` 口）和用模型的那一头（K采样器 的 模型）之间。K采样器 拿到的是打过补丁的模型，别的一个没动。一条模型线上可以串好几个，这一课一次只串一个：每多串一个，图为什么变就说不清了。把补丁串进一条已有的线是两步，上游连到补丁的进口，补丁的出口顶到原来那条线的落点上；删掉补丁，两头的线自己接回来。

### shift 挪的是时间表

采样是 30 步，从纯噪声一步步去到成图。时间表定每一步处在多大的噪声上，这张表跟着模型走。shift 把它整体往高噪声那头挪：调高后更多步数留在高噪声段，那一段定构图；剩下的步数少了，补细节那一段就短一些。Anima 自带 3.0，所以节点填 3 等于没改，忘了改（节点默认 1.73）会出另一张正常的图，不是噪点。1024² 上三张差别很小，1536² 上才看得出：画面越大，构图越难在头几步定住，多留几步在高噪声段就有用。步数固定时把 shift 调得太高，细节段太短，图会发糊；那就把步数加 5 到 10 再看。

### APG 和 CFG 覆盖各改了什么

每一步里，模型对正向和负向各算一次，再把两个结果的差按 cfg 放大：正向的结果，加上 cfg 倍的“正向减负向”。cfg 越大，推离负向越猛，颜色就烧。APG 把这个差向量投影一下，去掉和画面方向垂直的那部分，只留有用的引导，所以高 cfg 不烧；它多算的只是几次向量运算，几乎不占时间。CFG 覆盖 不改算法，只在采样的一段里把 cfg 换成另一个数：前 10% 强制 cfg 1，那三步等于不看负向。前几步定构图，所以变的先是构图。cfg 等于 1 时两个都是空操作：模型本来就只算正向那一路，没有差向量可投影，也没有负向可挡。

### NAG 为什么在 Anima 上不起作用

NAG 的做法是在注意力层算完之后，把负向那一路的注意力输出归一化再混进去，让负向“真正生效”又不烧图。它挂的是模型的一个补丁口，源码里叫 `attn1_output_patch`。Anima 的图像 DiT 是另一套结构（cosmos predict2 的 MiniTrainDIT），注意力层只留了另外两个补丁口，没有这一个。所以 NAG 挂在 Anima 上一次都没被调用：图不变，cfg 4 下耗时也不变。它唯一做的事是关掉“cfg 1 时只算一路”的优化，所以 cfg 1 下挂它，图基本不变、耗时翻倍。社区节点 Anima-NAG 是同一思路，核心已有同名实现，但在 Anima 上和核心这个一样不起作用。

## 页尾速查

### 这一课的固定值

下表是起点值，出过图、看过结果再改。

| 参数 | 取值 | 说明 |
|---|---|---|
| 起点 | 05-01 课尾存下的 L7，另存为 `L7b` | L7 不动；先往下拖画布，让 图像对比 的标题栏露出来 |
| 清场 | 保存图像②、图像对比 各 `Ctrl+B` | 其余节点留着不删；没绕过时每趟约 47 秒、多一张 `L7_split`，绕过后约 27 秒 |
| 补丁的位置 | 分辨率选择器 和 空Latent图像 之间、K采样器 左边的空当 | 一条模型线上一次只串一个：`base` 连补丁，补丁连 K采样器 |
| shift 扫描 | 三个 浮点数 值 3 / 5 / 7 接 创建列表 的 input0、input1、input2，「列表」拖到 采样算法（AuraFlow） 的 移位 上 | 移位 默认 1.73，Anima 自带 3.0；前缀 `Anima/L7b_shift_s`（三张单图）/ `Anima/L7b_shift`（拼图） |
| 拼图 | 图像表格 列数 3、单元格宽度 512、单元格高度 512、间距 4；接在 VAE解码① 和 保存图像② 之间 | 拼图 1544 × 512；三张单图 1024² 一趟约 80 秒 |
| shift 1536² | 空Latent图像 宽度、高度 1536；前缀 `Anima/L7b_shift1536_s` / `Anima/L7b_shift1536` | 一趟约 215 秒；这张拼图是交付物 |
| APG | cfg 12；eta 1 / 向量归一化 5 / 动量 0（默认）；前缀 `Anima/L7b_apg` | `_00001_` 挂、`_00002_` 不挂，各约 27 秒 |
| CFG 覆盖 | cfg 6；cfg 1 / 起始百分比 0 / 结束百分比 0.1；前缀 `Anima/L7b_cfg6` | `_00001_` 挂、`_00002_` 不挂 |
| NAG | cfg 4；实例 text 里 `cherry blossoms` 换成 `spring`，text_1 末尾加 `, cherry blossoms`；nag_scale 5（alpha 0.5、tau 1.5），再试 10；前缀 `Anima/L7b_nag` | `_00001_` 不挂、`_00002_` scale 5、`_00003_` scale 10，三张逐像素相同 |
| 今日基线 | `base-v1.0`、euler / simple、4、30、1 | 复盘写五段 |
| 不加的 | 采样算法（SD3）（挂错出噪点）、CFG 归一化、TCFG、扰动注意力引导、自注意力引导、手写Sigmas、Karras调度器 | 研究用，见总结 |

三版本完整基线见[三版本参数基线](/resources/param-baseline/)。

### 调参顺序

先把 cfg、steps、denoise 这三个基础值定下来，再碰 shift：从 3 起步，5、7 各出一张对照，在 1536² 以上的分辨率上看差别。引导补丁一个一个试：挂上跑一张，`Ctrl+B` 跑一张，并排看。能说出“解决了我哪个具体问题”才留下，说不出就删。APG 只在高 cfg 下有用，CFG 覆盖 先试前 10%，NAG 在 Anima 上不用试。CFG++ 采样器要配 cfg 2 以下（推荐 1.5），4.5 必烧。

### 常见问题

| 现象 | 原因 / 处理 | 回到 |
|---|---|---|
| 节点和课文里的图画得不一样 | 你看到的是传统画布节点。回[准备课第 2 步起](/lessons/00-01-setup/#第-2-步-点左下角的设置)把 Nodes 2.0 打开（设置里的 Modern Node Design 开关），再刷新页面 | 准备课第 2 步 |
| 列表里没有 L7 | 05-01 课尾没按 `Ctrl+S`。回 05-01 第 117 步存了再来 | 第 1 步 |
| 另存之后文件名变成两截（如 L7L7b） | 点了输入框把预填的全选打掉了，字接在了后面。点进框按 `Ctrl+A` 重选，重新输入 `L7b` | 第 4 步 |
| 点不到 图像对比 的标题栏 | 它在顶栏后面。在空白处按住左键往下拖画布，让标题栏露出来 | 第 3 步 |
| 按了 `Ctrl+B` 没反应 | 光标还在哪个文本框里。点一下节点的标题栏再按；角标写 Muted 是按成了 `Ctrl+M`，再按一次取消 | 第 5 步 |
| 每趟都多等二十秒，输出目录多一张 `L7_split` | 没清场就运行：保存图像② 或 图像对比 没绕过。两个都 `Ctrl+B`；多出来的 `L7_split` 删不删都行 | 第 5–6 步 |
| 补丁节点放下时压住了别的节点 | 双击的位置太靠下。按住标题栏把它拖到 分辨率选择器 和 空Latent图像 之间的空当正中 | 第 8 步 |
| 线连不上补丁 | 接反了：补丁的进口在左边、出口在右边。`base` 连左边的圆点，右边的圆点连 K采样器 | 第 9–10 步 |
| 第一张图是绿色纯噪点 | 挂成了 采样算法（SD3）。搜索框里两个都叫“采样算法”，认英文类名 `ModelSamplingAuraFlow` | 第 7 步 |
| 出的图和 3 / 5 / 7 哪张都对不上 | 移位 没接列表、还停在默认的 1.73。那是另一张正常的图，不是噪点；把 创建列表 的「列表」拖到 移位 上 | 第 18 步 |
| 移位 拖不成输入口 | 要拖到数字框上，不是拖到节点上。松手在空白处会弹搜索框，按 Esc 重拖 | 第 18 步 |
| 三张单图的顺序乱了 | 创建列表 要从上往下顺着接：3 到 input0、5 到 input1、7 到 input2。输出按列表顺序编号，拼图从左到右也是 | 第 15–17 步 |
| 图像表格 里找不到 单元格宽度 | 折在「显示高级输入」里。点底部那行，按钮变成「隐藏高级输入」 | 第 21 步 |
| 自适应投影引导 放下来只有模型口 | 它的三个参数折在「显示高级输入」里，点开才看得到 | 第 45 步 |
| 搜不到 归一化注意力引导 | 它是实验性节点，搜索框里输类名 `NAGuidance`；放下来带 BETA 角标，左边的口显示英文 model | 第 74 步 |
| 实例的 text 框太小，改不了 | 点它标题行右边的「展开」，在大编辑框里改，改完点 × | 第 66 步 |
| 挂了 NAG 的图和不挂一模一样 | 没做错：NAG 在 Anima 上不起作用。三张逐像素相同就是这一课要你看的结果 | 第 80 步 |
| 挂了 NAG 之后慢了一倍 | 只在 cfg 1 下发生：它关掉了“cfg 1 只算一路”的优化。图不变，删掉它就恢复 | 第 80 步 |
| 输出目录里两张分不清哪张挂了 | 按编号：先出的 `_00001_` 是挂的那张，`_00002_` 是绕过后出的 | 第 51 步 |
| 这一段的图和上一段对不上 | 每段开头的 cfg 不同：APG 用 12，CFG 覆盖 用 6，NAG 用 4。回到那段第一步改 | 第 41 / 53 / 65 步 |
| 「检查结果」报“同时改了 分辨率、其它变量” | 1536² 那一行和 1024² 的几行放在了同一次扫描里。一次扫描只改一个变量，分两次生成 | 第 84 步 |
| 「+ 今日基线」点完没看到 | 往下滚，「今日基线」表在实验表下面 | 第 85 步 |
