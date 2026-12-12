---
title: L8 · 让工作流替你做对比和重复
stage: 5
order: 3
summary: "学完你能用共享控件拼出模型 × 种子的对比网格，用循环做渐进放大，让文件名带上参数，并试过 Run 栏的队列模式。"
levels: [L8]
days: [13]
promptTrack: false
prerequisites:
  - 05-02-l7-shift-guidance
nodes:
  - ImageStitch
  - StartLoop
  - EndLoop
  - StringFormat
  - PrimitiveNode
  - UNETLoader
  - CLIPLoader
  - VAELoader
  - LoraLoaderModelOnly
  - CLIPTextEncode
  - EmptyLatentImage
  - KSampler
  - VAEDecode
  - VAEDecodeTiled
  - TextOverlay
  - ImageGrid
  - PrimitiveInt
  - PrimitiveFloat
  - SaveImage
tags: []
deliverable: 一张“3 模型 × 4 种子”网格；一次 3 轮渐进放大（每轮 1.25× + denoise 0.35）的结果，1280²、1600²、2000² 三张单图加一张三格拼图。
acceptance:
  - 从空白画布搭出了一张列 = 模型、行 = 种子的 3 × 4 网格，三个 K采样器 共用种子、步数、cfg、采样器和 Latent，能说出为什么用 batch_size 4 当“种子”、不同架构的模型怎么放进同一张网格
  - 用 开始循环 / 结束循环 跑了一次 3 轮渐进放大（每轮 1.25× + denoise 0.35），三张图上贴着 Round 1 / 2 / 3，并能说出更简单的等价做法
  - 给 K采样器 和 缩放Latent（比例） 改了短标题，保存图像 的前缀用了日期和节点参数变量，两组参数的图按参数自动分进两个子目录
  - 试过 Run 栏的「批次数量」配种子「随机值」，以及「运行 (更改时)」改一个参数自动重跑，用完切回了「运行」
  - 网格和循环两条记录分两次「生成扫描」记进了实验记录本，加上了第 8 条今日基线
figures:
  - id: l8-grid
    src: ../../assets/figures/l8-grid.webp
    caption: "3 模型（列）× 4 种子（行）网格，Base / Aesthetic / Turbo，同 seed、同提示词（网页里缩到 1600 宽，你出的原图是 2048 × 4108）"
    group: 网格
  - id: l8-loop
    src: ../../assets/figures/l8-loop.webp
    caption: "渐进放大循环三格拼图 L8_loop_00001_：每轮 1.25× + denoise 0.35，从左到右 Round 1（1280²）、Round 2（1600²）、Round 3（2000²）；第 3 轮未挂 highres LoRA，睫毛和发丝周围起细碎雾感"
    group: 循环
  - id: l8-filenames
    src: ../../assets/figures/l8-filenames.webp
    caption: "输出目录 Anima/ 下的参数子目录（这张是 11-28 用 L4_hires 前缀出的示意，目录名和你照课文做出来的 L8_hires_日期_d0.35_s1.25 是同一个道理）"
  - id: l8a-new-tab
    src: ../../assets/figures/l8a-new-tab.webp
    caption: "点顶栏「+」之后：多出一个 Unsaved Workflow (2) 标签页，画布是空的"
  - id: l8a-save-grid
    src: ../../assets/figures/l8a-save-grid.webp
    caption: "按 Ctrl+S 弹出的「保存工作流」对话框里输入 L8_grid，点「确认」后标签页名变成 L8_grid"
  - id: l8a-unet1
    src: ../../assets/figures/l8a-unet1.webp
    caption: "画布左上角新加的 UNet加载器，UNet名称选 anima-base-v1.0.safetensors，右边薰衣草色圆点"
  - id: l8a-unet2
    src: ../../assets/figures/l8a-unet2.webp
    caption: "它下面第二个 UNet加载器，UNet名称选 anima-aesthetic-v1.1.safetensors"
  - id: l8a-clip
    src: ../../assets/figures/l8a-clip.webp
    caption: "加载CLIP：CLIP名称 qwen_3_06b_base.safetensors、类型 stable_diffusion，右边黄色圆点"
  - id: l8a-vae
    src: ../../assets/figures/l8a-vae.webp
    caption: "加载VAE：vae名称 qwen_image_vae.safetensors，右边玫瑰色圆点"
  - id: l8a-latent
    src: ../../assets/figures/l8a-latent.webp
    caption: "空Latent图像：宽度 832、高度 1248、批量大小 4，右边 Latent 圆点"
  - id: l8a-lora
    src: ../../assets/figures/l8a-lora.webp
    caption: "第一个 UNet加载器 右边的 LoRA加载器（仅模型）：LoRA名称 anima-turbo-lora-v0.2.safetensors，模型强度 1.00"
  - id: l8a-base-to-lora
    src: ../../assets/figures/l8a-base-to-lora.webp
    caption: "第一个 UNet加载器（Base）右边的圆点连到 LoRA加载器（仅模型） 左边的 模型"
  - id: l8a-pos-added
    src: ../../assets/figures/l8a-pos-added.webp
    caption: "LoRA加载器（仅模型） 下面新加的 CLIP文本编码，双击标题栏改名 Positive，粘贴模板 A 全文"
  - id: l8a-clip-to-pos
    src: ../../assets/figures/l8a-clip-to-pos.webp
    caption: "加载CLIP 右边的黄色圆点连到 Positive 左边的 clip"
  - id: l8a-neg-added
    src: ../../assets/figures/l8a-neg-added.webp
    caption: "Positive 下面第二个 CLIP文本编码，改名 Negative，粘贴官方负向模板"
  - id: l8a-clip-to-neg
    src: ../../assets/figures/l8a-clip-to-neg.webp
    caption: "加载CLIP 右边的黄色圆点再拖一条连到 Negative 左边的 clip"
  - id: l8a-seed42
    src: ../../assets/figures/l8a-seed42.webp
    caption: "Negative 下方新加的 整数：数值 42，右边「整数」圆点，行内控制图标默认固定值"
  - id: l8a-steps30
    src: ../../assets/figures/l8a-steps30.webp
    caption: "它下面第二个 整数：数值 30"
  - id: l8a-cfg4
    src: ../../assets/figures/l8a-cfg4.webp
    caption: "两个 整数 下面的 浮点数：值 4.0，右边「浮点」圆点"
  - id: l8a-primitive-placed
    src: ../../assets/figures/l8a-primitive-placed.webp
    caption: "搜索框里输入 PrimitiveNode，第一条叫「Primitive」；放下的节点标题 Primitive，右边只有一个 connect to widget input 圆点，中间没有控件"
  - id: l8a-ks1-placed
    src: ../../assets/figures/l8a-ks1-placed.webp
    caption: "右侧新加的第一个 K采样器（Base 支）：左边 模型、正面条件、负面条件、Latent图像 四个圆点，控件从 种子 到 降噪"
  - id: l8a-ks1-model
    src: ../../assets/figures/l8a-ks1-model.webp
    caption: "第一个 UNet加载器（Base）右边的圆点连到第一个 K采样器 的 模型"
  - id: l8a-ks1-pos
    src: ../../assets/figures/l8a-ks1-pos.webp
    caption: "Positive 右边的 条件 连到第一个 K采样器 的 正面条件"
  - id: l8a-ks1-neg
    src: ../../assets/figures/l8a-ks1-neg.webp
    caption: "Negative 右边的 条件 连到第一个 K采样器 的 负面条件"
  - id: l8a-ks1-latent
    src: ../../assets/figures/l8a-ks1-latent.webp
    caption: "空Latent图像 右边的 Latent 连到第一个 K采样器 的 Latent图像"
  - id: l8a-ks1-seed
    src: ../../assets/figures/l8a-ks1-seed.webp
    caption: "数值 42 的 整数 连到第一个 K采样器 的 种子 行：种子 数字框变成输入圆点"
  - id: l8a-ks1-steps
    src: ../../assets/figures/l8a-ks1-steps.webp
    caption: "数值 30 的 整数 连到第一个 K采样器 的 步数 行：步数 数字框变成输入圆点"
  - id: l8a-ks1-cfg
    src: ../../assets/figures/l8a-ks1-cfg.webp
    caption: "值 4.0 的 浮点数 连到第一个 K采样器 的 cfg 行：cfg 数字框变成输入圆点"
  - id: l8a-primitive-combo
    src: ../../assets/figures/l8a-primitive-combo.webp
    caption: "Primitive 的 connect to widget input 圆点拖到第一个 K采样器 的 采样器名称 行上松手：下拉框变成输入圆点，Primitive 长出 sampler_name 下拉（默认宽度截断成 samp…，值 euler）与行内控制图标，输出圆点改成 COMBO"
  - id: l8a-primitive-ersde
    src: ../../assets/figures/l8a-primitive-ersde.webp
    caption: "点 Primitive 的 sampler_name 下拉框，列表顶上搜索框输 er_sde 并点选，框里显示 er_sde"
  - id: l8a-dec1-placed
    src: ../../assets/figures/l8a-dec1-placed.webp
    caption: "第一个 K采样器 右边新加的 VAE解码①，左边 Latent、vae，右边 图像"
  - id: l8a-dec1-latent
    src: ../../assets/figures/l8a-dec1-latent.webp
    caption: "第一个 K采样器 右边的 Latent 连到 VAE解码① 的 Latent"
  - id: l8a-dec1-vae
    src: ../../assets/figures/l8a-dec1-vae.webp
    caption: "加载VAE 右边的玫瑰色圆点连到 VAE解码① 的 vae"
  - id: l8a-ov1-placed
    src: ../../assets/figures/l8a-ov1-placed.webp
    caption: "VAE解码① 右边新加的 绘制文字覆盖①：文字 填 Base、字体大小 改成 5.5；颜色 #ffffff、位置 top、对齐 left、描边 开保持默认"
  - id: l8a-ov1-wired
    src: ../../assets/figures/l8a-ov1-wired.webp
    caption: "VAE解码① 右边的 图像 连到 绘制文字覆盖① 左边的 图像；Base 一整支接完"
  - id: l8a-branch1-selected
    src: ../../assets/figures/l8a-branch1-selected.webp
    caption: "按住 Ctrl 依次点 Base 支三个节点（K采样器①、VAE解码①、绘制文字覆盖①）的标题栏，三个节点都带白边"
  - id: l8a-branch2-pasted
    src: ../../assets/figures/l8a-branch2-pasted.webp
    caption: "按 Ctrl+C、Ctrl+Shift+V 贴出第二支（Aesthetic）到 Base 支下面：Positive / Negative / 空Latent图像 / 种子 / 步数 / cfg / Primitive / VAE 九条外部连线跟着贴了出来"
  - id: l8a-branch2-model
    src: ../../assets/figures/l8a-branch2-model.webp
    caption: "第二个 UNet加载器（Aesthetic）右边的圆点拖到第二支 K采样器 接着线的 模型 圆点上松手，顶掉原来从 Base 来的那条"
  - id: l8a-branch2-text
    src: ../../assets/figures/l8a-branch2-text.webp
    caption: "第二支 绘制文字覆盖 的 文字 改成 Aesthetic"
  - id: l8a-branch3-pasted
    src: ../../assets/figures/l8a-branch3-pasted.webp
    caption: "鼠标挪到第二支下面再按一次 Ctrl+Shift+V，贴出第三支（Turbo LoRA），九条外部连线同样跟着过来"
  - id: l8a-branch3-model
    src: ../../assets/figures/l8a-branch3-model.webp
    caption: "LoRA加载器（仅模型） 右边的圆点拖到第三支 K采样器 接着线的 模型 上松手，顶掉原线"
  - id: l8a-branch3-unplug-steps
    src: ../../assets/figures/l8a-branch3-unplug-steps.webp
    caption: "按住第三支 K采样器 的 步数 输入圆点拖到空白处松手、按 Esc：步数 数字框回来"
  - id: l8a-branch3-unplug-cfg
    src: ../../assets/figures/l8a-branch3-unplug-cfg.webp
    caption: "同样拔掉第三支 K采样器 的 cfg 线：cfg 数字框回来"
  - id: l8a-branch3-params
    src: ../../assets/figures/l8a-branch3-params.webp
    caption: "第三支 K采样器 近景（要动的两处框出）：步数 8、cfg 1.0；种子 和 采样器名称 还接着共享线"
  - id: l8a-branch3-text
    src: ../../assets/figures/l8a-branch3-text.webp
    caption: "第三支 绘制文字覆盖 的 文字 改成 Turbo LoRA"
  - id: l8a-stitch1-placed
    src: ../../assets/figures/l8a-stitch1-placed.webp
    caption: "三支 绘制文字覆盖 右边新加的 图像拼接①：左边 图像1、图像2，右边 图像；方向 right、匹配图像尺寸 开，底部「显示高级输入」"
  - id: l8a-stitch1-in1
    src: ../../assets/figures/l8a-stitch1-in1.webp
    caption: "Base 支 绘制文字覆盖 的 图像 连到 图像拼接① 的 图像1"
  - id: l8a-stitch1-in2
    src: ../../assets/figures/l8a-stitch1-in2.webp
    caption: "Aesthetic 支 绘制文字覆盖 的 图像 连到 图像拼接① 的 图像2"
  - id: l8a-stitch2-placed
    src: ../../assets/figures/l8a-stitch2-placed.webp
    caption: "图像拼接① 右下方新加的 图像拼接②，方向 right、匹配图像尺寸 开"
  - id: l8a-stitch2-in1
    src: ../../assets/figures/l8a-stitch2-in1.webp
    caption: "图像拼接① 的 图像 连到 图像拼接② 的 图像1"
  - id: l8a-stitch2-in2
    src: ../../assets/figures/l8a-stitch2-in2.webp
    caption: "Turbo LoRA 支 绘制文字覆盖 的 图像 连到 图像拼接② 的 图像2"
  - id: l8a-grid-placed
    src: ../../assets/figures/l8a-grid-placed.webp
    caption: "图像拼接② 右边新加的 图像表格，列数 改成 1，带 BETA 角标，底部「显示高级输入」"
  - id: l8a-grid-advanced
    src: ../../assets/figures/l8a-grid-advanced.webp
    caption: "点「显示高级输入」后多出三栏：单元格宽度 256、单元格高度 256、间距 4；按钮变成「隐藏高级输入」"
  - id: l8a-grid-values
    src: ../../assets/figures/l8a-grid-values.webp
    caption: "单元格宽度 改成 2048、单元格高度 改成 1024，间距 4 不动"
  - id: l8a-grid-wired
    src: ../../assets/figures/l8a-grid-wired.webp
    caption: "图像拼接② 的 图像 连到 图像表格 左边的 图像"
  - id: l8a-save-placed
    src: ../../assets/figures/l8a-save-placed.webp
    caption: "图像表格 右边新加的 保存图像，文件名前缀 改成 Anima/L8_grid"
  - id: l8a-save-wired
    src: ../../assets/figures/l8a-save-wired.webp
    caption: "图像表格 的 图像 连到 保存图像 的 图片"
  - id: l8a-canvas-grid
    src: ../../assets/figures/l8a-canvas-grid.webp
    caption: "整幅画布：L8_grid 搭完的样子，25 个节点。左一列两个 UNet、CLIP、VAE、空Latent图像，第二列 Turbo LoRA、Positive、Negative 和四个共享控件，中间三支 K采样器 → VAE解码 → 绘制文字覆盖 上下排开，右边两次 图像拼接 → 图像表格 → 保存图像"
  - id: l8a-running-grid
    src: ../../assets/figures/l8a-running-grid.webp
    caption: "点「运行」之后：× 变红，「1 个活动任务」，三个 K采样器 轮流带蓝框，Run 栏下面进度写着「当前节点： K采样器」"
  - id: l8a-grid-result
    src: ../../assets/figures/l8a-grid-result.webp
    caption: "出图后：保存图像 里一张竖长的 3 列 × 4 行网格图"
  - id: l8a-grid-outdir
    src: ../../assets/figures/l8a-grid-outdir.webp
    caption: "输出目录 Anima 文件夹里的 L8_grid_00001_.png，2048 × 4108"
  - id: l8a-grid-saved
    src: ../../assets/figures/l8a-grid-saved.webp
    caption: "Ctrl+S 之后：标签页 L8_grid 后面没有星号"
  - id: l8a-l4-opened
    src: ../../assets/figures/l8a-l4-opened.webp
    caption: "打开的 L4：62%，左边「工作流」面板开着；路线 A 那排在顶栏之上，Anima T2T 的标题被顶栏压着"
  - id: l8a-panel-closed
    src: ../../assets/figures/l8a-panel-closed.webp
    caption: "面板收起来，画布从左边图标栏旁边开始"
  - id: l8a-pan-down
    src: ../../assets/figures/l8a-pan-down.webp
    caption: "在空白处按住左键往下拖画布（箭头标出拖的方向）：路线 A 那排（含 Anima/L4_A）和 Anima T2T 标题栏从顶栏下面露出来"
  - id: l8a-tab-l8loop
    src: ../../assets/figures/l8a-tab-l8loop.webp
    caption: "标签页右键菜单点「另存为」，「保存工作流」对话框里输入 L8_loop（预填的 L4 已全选）"
  - id: l8a-bypass-t2t
    src: ../../assets/figures/l8a-bypass-t2t.webp
    caption: "点 Anima/T2T 保存图像 的标题栏按 Ctrl+B：它暗了一半，标题右边多出 Bypassed 角标"
  - id: l8a-bypass-a
    src: ../../assets/figures/l8a-bypass-a.webp
    caption: "Anima/L4_A 保存图像 也暗了，带 Bypassed 角标"
  - id: l8a-bypass-c
    src: ../../assets/figures/l8a-bypass-c.webp
    caption: "Anima/L4_C 保存图像 也暗了；三个绕过的保存图像各带 Bypassed 角标，只剩 Anima/L4_B 还亮着"
  - id: l8a-canvas-loop-cleared
    src: ../../assets/figures/l8a-canvas-loop-cleared.webp
    caption: "三个都绕过之后的整幅画布：T2T、L4_A、L4_C 三个 保存图像 都暗着，只留路线 B 跑"
  - id: l8a-decode-deleted
    src: ../../assets/figures/l8a-decode-deleted.webp
    caption: "删掉路线 B 底部的 VAE解码 之后：Anima/L4_B 保存图像 左边的 图片 圆点空着"
  - id: l8a-scale-125
    src: ../../assets/figures/l8a-scale-125.webp
    caption: "路线 B 缩放Latent（比例） 的 缩放比例 改成 1.25，缩放方法 仍是 bislerp"
  - id: l8a-denoise-035
    src: ../../assets/figures/l8a-denoise-035.webp
    caption: "路线 B K采样器 的 降噪 改成 0.35；种子 42 固定值、步数 30、cfg 4 不动"
  - id: l8a-startloop-placed
    src: ../../assets/figures/l8a-startloop-placed.webp
    caption: "缩放Latent（比例） 左边新加的 开始循环：参数和端口全英文；默认 mode simple、num_iterations 4，底部「显示高级输入」"
  - id: l8a-startloop-for
    src: ../../assets/figures/l8a-startloop-for.webp
    caption: "mode 下拉切成 For 之后：num_iterations 消失，展开三栏 start_iteration_index 0、max_iteration 4、step 1"
  - id: l8a-startloop-start1
    src: ../../assets/figures/l8a-startloop-start1.webp
    caption: "start_iteration_index 改成 1，max_iteration 4、step 1 保持默认"
  - id: l8a-latent-to-startloop
    src: ../../assets/figures/l8a-latent-to-startloop.webp
    caption: "Anima T2T 右边的 latent 圆点连到 开始循环 左边的 initial_iteration_value"
  - id: l8a-startloop-to-up
    src: ../../assets/figures/l8a-startloop-to-up.webp
    caption: "开始循环 右边的 current_iteration_value 拖到 缩放Latent（比例） 接着线的 Latent 上松手，顶掉原线"
  - id: l8a-decodetiled-placed
    src: ../../assets/figures/l8a-decodetiled-placed.webp
    caption: "路线 B K采样器 右边新加的 VAE解码（分块）：左边 Latent、vae，右边 图像，参数折在「显示高级输入」里默认 512 / 64"
  - id: l8a-decodetiled-latent
    src: ../../assets/figures/l8a-decodetiled-latent.webp
    caption: "路线 B K采样器 的 Latent 连到 VAE解码（分块） 的 Latent"
  - id: l8a-decodetiled-vae
    src: ../../assets/figures/l8a-decodetiled-vae.webp
    caption: "Anima T2T 右边的 VAE 连到 VAE解码（分块） 的 vae"
  - id: l8a-format-placed
    src: ../../assets/figures/l8a-format-placed.webp
    caption: "VAE解码（分块） 下方新加的 格式化文本：左边已有空口 a，右边 字符串；下方文字框 f_string 预填 {a}"
  - id: l8a-format-a
    src: ../../assets/figures/l8a-format-a.webp
    caption: "开始循环 右边的 iteration_index 连到 格式化文本 左边的 a；a 下面自动多出空口 b"
  - id: l8a-format-fstring
    src: ../../assets/figures/l8a-format-fstring.webp
    caption: "f_string 改成 Round {a}"
  - id: l8a-overlay-placed
    src: ../../assets/figures/l8a-overlay-placed.webp
    caption: "VAE解码（分块） 右边新加的 绘制文字覆盖（与 格式化文本 留开空当），字体大小 改成 5.5"
  - id: l8a-overlay-img
    src: ../../assets/figures/l8a-overlay-img.webp
    caption: "VAE解码（分块） 的 图像 连到 绘制文字覆盖 的 图像"
  - id: l8a-overlay-text
    src: ../../assets/figures/l8a-overlay-text.webp
    caption: "格式化文本 的 字符串 拖到 绘制文字覆盖 的 文字 框上松手：文字 框变成输入圆点"
  - id: l8a-endloop-placed
    src: ../../assets/figures/l8a-endloop-placed.webp
    caption: "先将 Anima/L4_B 保存图像 往右拖开，在 绘制文字覆盖 右边加 结束循环：左口 output_value、next_iteration_value，中间 accumulate 开关关着，下方 termination0；右口 outputs"
  - id: l8a-endloop-output
    src: ../../assets/figures/l8a-endloop-output.webp
    caption: "绘制文字覆盖 的 图像 连到 结束循环 的 output_value"
  - id: l8a-endloop-next
    src: ../../assets/figures/l8a-endloop-next.webp
    caption: "路线 B K采样器 的 Latent 再拖一条连到 结束循环 的 next_iteration_value"
  - id: l8a-endloop-accumulate
    src: ../../assets/figures/l8a-endloop-accumulate.webp
    caption: "打开 结束循环 的 accumulate 开关"
  - id: l8a-endloop-to-saver
    src: ../../assets/figures/l8a-endloop-to-saver.webp
    caption: "结束循环 的 outputs 连到 Anima/L4_B 保存图像 空着的 图片 圆点"
  - id: l8a-save-r-prefix
    src: ../../assets/figures/l8a-save-r-prefix.webp
    caption: "该 保存图像 的 文件名前缀 改成 Anima/L8_loop_r"
  - id: l8a-loop-grid-placed
    src: ../../assets/figures/l8a-loop-grid-placed.webp
    caption: "保存图像 下方新加的 图像表格，列数 改成 3，带 BETA 角标"
  - id: l8a-loop-grid-values
    src: ../../assets/figures/l8a-loop-grid-values.webp
    caption: "点「显示高级输入」，单元格宽度 和 单元格高度 改成 512，间距 4 不动"
  - id: l8a-loop-grid-wired
    src: ../../assets/figures/l8a-loop-grid-wired.webp
    caption: "结束循环 的 outputs 再拖一条连到 图像表格 的 图像"
  - id: l8a-loop-savegrid-placed
    src: ../../assets/figures/l8a-loop-savegrid-placed.webp
    caption: "图像表格 右边新加的 保存图像，文件名前缀 改成 Anima/L8_loop"
  - id: l8a-loop-savegrid-wired
    src: ../../assets/figures/l8a-loop-savegrid-wired.webp
    caption: "图像表格 的 图像 连到新 保存图像 的 图片"
  - id: l8a-canvas-loop
    src: ../../assets/figures/l8a-canvas-loop.webp
    caption: "整幅画布：L8_loop 搭完的样子，25 个节点。三个多余 保存图像 暗着；路线 B 改成 开始循环 → 缩放Latent（比例）→ K采样器 → VAE解码（分块）+ 格式化文本 → 绘制文字覆盖 → 结束循环 → 保存图像（Anima/L8_loop_r）与 图像表格 → 保存图像（Anima/L8_loop）"
  - id: l8a-running-loop
    src: ../../assets/figures/l8a-running-loop.webp
    caption: "点「运行」之后：× 变红，「1 个活动任务」，路线 B 的 K采样器 带蓝框"
  - id: l8a-loop-result
    src: ../../assets/figures/l8a-loop-result.webp
    caption: "出图后：Anima/L8_loop_r 里三张小图（Round 1 / 2 / 3），Anima/L8_loop 里一张三格拼图"
  - id: l8a-loop-outdir
    src: ../../assets/figures/l8a-loop-outdir.webp
    caption: "输出目录 Anima 文件夹里的 L8_loop_r_00001_ 到 _00003_（1280² / 1600² / 2000²）和 L8_loop_00001_（1544 × 512）"
  - id: l8a-maxiter-2
    src: ../../assets/figures/l8a-maxiter-2.webp
    caption: "开始循环 的 max_iteration 临时改成 2，只跑第 1 轮"
  - id: l8a-rename-ks
    src: ../../assets/figures/l8a-rename-ks.webp
    caption: "双击路线 B K采样器 的标题栏，输入 ks 回车：标题变成 ks"
  - id: l8a-rename-up
    src: ../../assets/figures/l8a-rename-up.webp
    caption: "双击路线 B 缩放Latent（比例） 的标题栏，输入 up 回车：标题变成 up"
  - id: l8a-prefix-vars
    src: ../../assets/figures/l8a-prefix-vars.webp
    caption: "Anima/L8_loop_r 保存图像 的 文件名前缀 改成 Anima/L8_hires_%date:yyyy-MM-dd%_d%ks.denoise%_s%up.scale_by%/img"
  - id: l8a-running-vars1
    src: ../../assets/figures/l8a-running-vars1.webp
    caption: "第 1 组运行中：× 变红，「1 个活动任务」，ks 带蓝框"
  - id: l8a-vars1-done
    src: ../../assets/figures/l8a-vars1-done.webp
    caption: "第 1 组跑完：保存图像 里一张 1280 × 1280 的图"
  - id: l8a-vars-denoise-04
    src: ../../assets/figures/l8a-vars-denoise-04.webp
    caption: "ks 的 降噪 改成 0.40"
  - id: l8a-vars-scale-15
    src: ../../assets/figures/l8a-vars-scale-15.webp
    caption: "up 的 缩放比例 改成 1.50"
  - id: l8a-vars2-done
    src: ../../assets/figures/l8a-vars2-done.webp
    caption: "第 2 组跑完：保存图像 里换成一张 1536 × 1536 的图"
  - id: l8a-vars-outdir
    src: ../../assets/figures/l8a-vars-outdir.webp
    caption: "输出目录 Anima 文件夹里自动建出两个子目录：L8_hires_<日期>_d0.35_s1.25 与 L8_hires_<日期>_d0.4_s1.5，各含一张 img_00001_.png"
  - id: l8a-maxiter-4
    src: ../../assets/figures/l8a-maxiter-4.webp
    caption: "开始循环 的 max_iteration 改回 4"
  - id: l8a-ks-restore
    src: ../../assets/figures/l8a-ks-restore.webp
    caption: "ks 的 降噪 改回 0.35"
  - id: l8a-up-restore
    src: ../../assets/figures/l8a-up-restore.webp
    caption: "up 的 缩放比例 改回 1.25"
  - id: l8a-prefix-restore
    src: ../../assets/figures/l8a-prefix-restore.webp
    caption: "保存图像 的 文件名前缀 改回 Anima/L8_loop_r"
  - id: l8a-canvas-vars
    src: ../../assets/figures/l8a-canvas-vars.webp
    caption: "整幅画布：L8_loop 复原并 Ctrl+S 存盘后的终态（标签页无星号，短标题 ks / up 留着，前缀 Anima/L8_loop_r，max_iteration 4）"
  - id: l8a-t2t-opened
    src: ../../assets/figures/l8a-t2t-opened.webp
    caption: "打开的 T2T（82%，收起面板后）：三个节点 分辨率选择器、Anima T2T、保存图像"
  - id: l8a-turbo-on
    src: ../../assets/figures/l8a-turbo-on.webp
    caption: "Anima T2T 最下面一行的 value 开关打开（切到 Turbo）"
  - id: l8a-seed-random
    src: ../../assets/figures/l8a-seed-random.webp
    caption: "点 seed 行中间的「固定值」图标（带斜杠的交叉箭头）弹出「自动更新该值 之后 正在运行工作流：」面板，选「随机值」；图标变成两条交叉箭头"
  - id: l8a-batch-count
    src: ../../assets/figures/l8a-batch-count.webp
    caption: "Run 栏左侧「批次数量」数字框，输入 2 回车"
  - id: l8a-batch-run
    src: ../../assets/figures/l8a-batch-run.webp
    caption: "点「运行」之后：× 变红，「2 个活动任务」，连续跑两趟"
  - id: l8a-batch-result
    src: ../../assets/figures/l8a-batch-result.webp
    caption: "两趟跑完：输出目录多出两张构图不同的 T2T 图（第 1 张 seed 42，第 2 张随机种子）"
  - id: l8a-batch-count-1
    src: ../../assets/figures/l8a-batch-count-1.webp
    caption: "Run 栏「批次数量」改回 1"
  - id: l8a-seed-fixed
    src: ../../assets/figures/l8a-seed-fixed.webp
    caption: "点 seed 行中间的交叉箭头图标，在弹层里改回「固定值」"
  - id: l8a-queue-mode-menu
    src: ../../assets/figures/l8a-queue-mode-menu.webp
    caption: "点「运行」右侧下拉箭头弹出的菜单：运行、运行 (更改时)、运行 (实时) 三项，点「运行 (更改时)」后打勾、按钮字样同步变化"
  - id: l8a-onchange-arm
    src: ../../assets/figures/l8a-onchange-arm.webp
    caption: "点一次蓝色的「运行 (更改时)」按钮：跑出一张并进入监听态，跑完后队列回到 0 个活动任务"
  - id: l8a-onchange-seed11
    src: ../../assets/figures/l8a-onchange-seed11.webp
    caption: "把 seed 改成 11 回车、不点运行：× 自动变红排队，几秒后出新图并停下"
  - id: l8a-queue-mode-back
    src: ../../assets/figures/l8a-queue-mode-back.webp
    caption: "点下拉箭头切回「运行」，再把 seed 改成 23 回车，× 保持灰色不再自动排队"
  - id: l8a-t2t-closed
    src: ../../assets/figures/l8a-t2t-closed.webp
    caption: "点 T2T 标签页上的 × 关闭它，弹框里点「仍然关闭」，T2T 原样保留"
  - id: l8a-lab-log
    src: ../../assets/figures/l8a-lab-log.webp
    caption: "实验记录本：「生成扫描」里变量选 其它变量，填 3 模型 × 4 种子对比网格 生成一行，填好 目的 / 分辨率 / 采样器 / 文件名或目录 / 结论"
  - id: l8a-lab-log-loop
    src: ../../assets/figures/l8a-lab-log-loop.webp
    caption: "第二次「生成扫描」：填 3 轮渐进放大循环 1280 / 1600 / 2000 生成第二行（另一个实验 ID），填好各格"
  - id: l8a-baseline
    src: ../../assets/figures/l8a-baseline.webp
    caption: "实验记录本：「+ 今日基线」加上第 8 条基线，检查结果是“37 行实验、8 条基线，记录合格。”"
transfers: true
sources:
  - badge: 官方
    url: https://github.com/circlestone-labs/Anima
    note: "anima_comparison.json：PrimitiveNode(COMBO) 驱动 sampler_name、batch_size 4 当种子、ImageStitch 拼列；2026-12-12 在 0.48.2 上核过不挂 ModelSamplingAuraFlow(3.0) 结果相同"
  - badge: 源码
    url: https://github.com/comfyanonymous/ComfyUI/blob/master/comfy_extras/nodes_loop.py
    note: "StartLoop / EndLoop：simple / For / List 模式；For 不含 max_iteration；iteration_index；accumulate；output_value 与 next_iteration_value 可不同类型"
  - badge: 源码
    url: https://github.com/comfyanonymous/ComfyUI/blob/master/comfy_execution/validation.py
    note: "循环闭合校验：循环体内直连输出节点报 loop_escape: Loop body is not closed"
  - badge: 源码
    url: https://github.com/comfyanonymous/ComfyUI/blob/master/comfy_extras/nodes_images.py
    note: "ImageStitch 支持批次，按索引逐张拼；ImageGrid 硬缩到格子尺寸不保宽高比"
  - badge: 源码
    url: https://github.com/comfyanonymous/ComfyUI/blob/master/nodes.py
    note: "SaveImage.filename_prefix 前缀的最后一段是文件名开头，前面的每一段是目录；服务端只解析 %year% 等时间与 %width% / %height% 变量"
  - badge: 源码
    url: https://github.com/Comfy-Org/ComfyUI_frontend
    note: "前端 1.61.16 applyTextReplacements（打包于 utils-D35SCNar.js）：%date:…% 与 %节点名.参数% 由前端在提交前替换，先按英文类名匹配、找不到再按节点标题，且只查顶层画布（2026-12-12 源码实测）"
  - badge: 官方
    url: https://docs.comfy.org/zh/interface/overview
    note: "Run 栏：批次数量、队列模式「运行 (更改时)」"
verified: 2026-12-12
---

上一课的每个补丁都是你亲手挂、亲手绕过、亲手并排看。这一课把对比和重复交给工作流自己做：三个模型四个种子一次出完拼成网格，三轮渐进放大收进一个循环，输出文件名自己带上参数，Run 栏帮你排队和盯参数。

## 对比网格

从一张空白画布搭三个模型分支：Base、Aesthetic 和挂 Turbo LoRA 的 Base。先用共享控件把第一支（Base）搭完整，再连同输入线一起复制出另外两支，最后拼成一张 3 列 × 4 行的网格。

#### 第 1 步 点顶栏的「+」

点工作流标签页右边的「+」。

你会看到：多出一个叫 Unsaved Workflow 的新标签页，名字后面可能带 (2)、(3)，没关系。画布是空的。

![l8a-new-tab](figure:l8a-new-tab)

#### 第 2 步 按 `Ctrl+S`，输入 `L8_grid`，点「确认」

按 `Ctrl+S`。输入框里预填的名字已经全选，输入 `L8_grid`，点「确认」。

你会看到：对话框消失，标签页的名字变成 L8_grid。

![l8a-save-grid](figure:l8a-save-grid)

对比网格是独立的一张工作流，不从前课另存：三个模型要各走各的加载器，画布上平铺着看得清。

#### 第 3 步 在画布左上角加第一个 UNet加载器，选 `anima-base-v1.0.safetensors`

在画布左上角的空白处双击，输入 `UNETLoader`，回车，放好点一下。点「UNet名称」下拉框，选 `anima-base-v1.0.safetensors`。

你会看到：一个 UNet加载器，框里显示 anima-base-v1.0.safetensors，右边薰衣草色圆点。

![l8a-unet1](figure:l8a-unet1)

#### 第 4 步 在它下面加第二个 UNet加载器，选 `anima-aesthetic-v1.1.safetensors`

在第一个 UNet加载器 下方双击，输入 `UNETLoader`，回车，放到它正下方点一下。「UNet名称」选 `anima-aesthetic-v1.1.safetensors`。

你会看到：第二个 UNet加载器，框里显示 anima-aesthetic-v1.1.safetensors。

![l8a-unet2](figure:l8a-unet2)

#### 第 5 步 加 加载CLIP，选 `qwen_3_06b_base.safetensors` 和 `stable_diffusion`

在第二个 UNet加载器 下方双击，输入 `CLIPLoader`，回车，放好点一下。「CLIP名称」选 `qwen_3_06b_base.safetensors`，「类型」选 `stable_diffusion`。

你会看到：一个 加载CLIP，右边黄色圆点。

![l8a-clip](figure:l8a-clip)

#### 第 6 步 加 加载VAE，选 `qwen_image_vae.safetensors`

在 加载CLIP 下方双击，输入 `VAELoader`，回车，放好点一下。「vae名称」选 `qwen_image_vae.safetensors`。

你会看到：一个 加载VAE，右边玫瑰色圆点。

![l8a-vae](figure:l8a-vae)

三个模型都是 Anima，共用同一个文本编码器和 VAE。以后要是把别的架构（如 SDXL、Lumina）放进同一张网格，那一支要自带自己的 加载CLIP 和 加载VAE。

#### 第 7 步 加 空Latent图像，宽度 `832`、高度 `1248`、批量大小 `4`

在 加载VAE 下方双击，输入 `EmptyLatentImage`，回车，放好点一下。宽度 填 `832`，高度 填 `1248`，批量大小 填 `4`。

你会看到：空Latent图像 三栏分别是 832、1248、4，右边 Latent 圆点。

![l8a-latent](figure:l8a-latent)

**批量当种子**：K采样器 的种子只有一个，但 空Latent图像 批量大小 填 4，同一种子下一次就造出 4 张不同的噪声图，等于一次出 4 个“种子”。三支 K采样器 吃同一张 Latent，四个种子在三列上是对齐的。832 × 1248 是 2:3 竖图，一趟 12 张，比 1024² 省时间。

#### 第 8 步 在第一列右边加 LoRA加载器（仅模型），选 `anima-turbo-lora-v0.2.safetensors`

在第一个 UNet加载器 右边的空白处双击，输入 `LoraLoaderModelOnly`，回车，放好点一下。「LoRA名称」选 `anima-turbo-lora-v0.2.safetensors`，模型强度 保持 1.00。

你会看到：一个 LoRA加载器（仅模型），左边「模型」圆点，右边薰衣草色圆点。

![l8a-lora](figure:l8a-lora)

#### 第 9 步 把第一个 UNet加载器 的 模型 连到 LoRA加载器（仅模型） 的 模型

从第一个 UNet加载器（Base）右边的圆点按住左键，拖到 LoRA加载器（仅模型） 左边的「模型」圆点上松手。

你会看到：线连上了。Turbo 是挂在 Base 上的 LoRA，第三支的模型从它右边出。

![l8a-base-to-lora](figure:l8a-base-to-lora)

#### 第 10 步 在 LoRA加载器（仅模型） 下面加 CLIP文本编码，改名 `Positive`，粘贴模板 A

在 LoRA加载器（仅模型） 下方双击，输入 `CLIPTextEncode`，回车，放好点一下。双击它的标题栏，输入 `Positive`，回车。点「文本」框，粘贴下面这段：

```
masterpiece, best quality, score_7, newest, highres, safe, 1girl, solo, long black hair, amber eyes, white sailor dress, hair ribbon, standing, looking at viewer, gentle smile, upper body, outdoors, cherry blossoms, wind, sunlight, depth of field
```

你会看到：节点标题变成 Positive，文本框里是模板 A 的全部词。

![l8a-pos-added](figure:l8a-pos-added)

#### 第 11 步 把 加载CLIP 的 CLIP 连到 Positive 的 clip

从 加载CLIP 右边的黄色圆点按住左键，拖到 Positive 左边的 clip 圆点上松手。

你会看到：黄线连上了。

![l8a-clip-to-pos](figure:l8a-clip-to-pos)

#### 第 12 步 在 Positive 下面再加一个 CLIP文本编码，改名 `Negative`，粘贴负向模板

在 Positive 下方双击，输入 `CLIPTextEncode`，回车，放好点一下。双击标题栏改名 `Negative`，回车。点「文本」框，粘贴下面这段：

```
worst quality, low quality, score_1, score_2, score_3, blurry, jpeg artifacts, sepia
```

你会看到：节点标题变成 Negative，文本框里是官方负向模板。

![l8a-neg-added](figure:l8a-neg-added)

#### 第 13 步 把 加载CLIP 的 CLIP 连到 Negative 的 clip

从 加载CLIP 右边的黄色圆点再拖一条，连到 Negative 左边的 clip 圆点上松手。

你会看到：加载CLIP 的黄线分两路，一路去 Positive、一路去 Negative。

![l8a-clip-to-neg](figure:l8a-clip-to-neg)

#### 第 14 步 在 Negative 下面加第一个 整数，数值填 `42`

在 Negative 下方双击，输入 `PrimitiveInt`，回车，放好点一下。数值 填 `42`。

你会看到：一个 整数，数值 42，右边「整数」圆点。数值行里的生成后控制图标默认就是固定值，不用改。

![l8a-seed42](figure:l8a-seed42)

#### 第 15 步 在它下面加第二个 整数，数值填 `30`

在第一个 整数 下方双击，输入 `PrimitiveInt`，回车，放好点一下。数值 填 `30`。

你会看到：第二个 整数，数值 30。

![l8a-steps30](figure:l8a-steps30)

#### 第 16 步 再加一个 浮点数，值填 `4`

在两个 整数 下方双击，输入 `PrimitiveFloat`，回车，放好点一下。值 填 `4`。

你会看到：一个 浮点数，值 4.0，右边「浮点」圆点。

![l8a-cfg4](figure:l8a-cfg4)

#### 第 17 步 在 浮点数 下面双击，输入 `PrimitiveNode`，回车，放好点一下

在 浮点数 下方双击，输入 `PrimitiveNode`，回车，放好点一下。

你会看到：搜索框里第一条叫「Primitive」。放下的节点标题 Primitive，右边只有一个圆点，旁边写着 connect to widget input，中间没有任何控件。

不对的话：搜中文搜不到。它在搜索框里叫英文「Primitive」（分类 utilities / primitive），输类名 `PrimitiveNode`。

![l8a-primitive-placed](figure:l8a-primitive-placed)

通用 Primitive（Primitive）是前端专有的变形节点：自己不带控件，拖到哪个下拉框上就变成那个下拉框。核心的 字符串 节点不能直接连采样器下拉（会被类型校验拒绝），单值共享下拉控件靠它。

#### 第 18 步 在第二列右边加第一个 K采样器（Base 支）

在第二列右边的空白处双击，输入 `KSampler`，回车，放到靠上的位置点一下。

你会看到：第一个 K采样器 落下，左边 模型、正面条件、负面条件、Latent图像 四个圆点，控件从 种子 到 降噪。

![l8a-ks1-placed](figure:l8a-ks1-placed)

#### 第 19 步 把第一个 UNet加载器 的 模型 连到第一个 K采样器 的 模型

从第一个 UNet加载器（Base）右边的圆点拖一条到第一个 K采样器 左边的「模型」圆点上松手。

你会看到：线连上了。不用挂 采样算法（AuraFlow） shift 3.0，Anima 自带 3.0，挂不挂出图逐像素相同。

![l8a-ks1-model](figure:l8a-ks1-model)

#### 第 20 步 把 Positive 连到第一个 K采样器 的 正面条件

从 Positive 右边的「条件」圆点拖到第一个 K采样器 左边的「正面条件」上松手。

你会看到：橙线连上了。

![l8a-ks1-pos](figure:l8a-ks1-pos)

#### 第 21 步 把 Negative 连到第一个 K采样器 的 负面条件

从 Negative 右边的「条件」圆点拖到第一个 K采样器 左边的「负面条件」上松手。

你会看到：橙线连上了。

![l8a-ks1-neg](figure:l8a-ks1-neg)

#### 第 22 步 把 空Latent图像 连到第一个 K采样器 的 Latent图像

从 空Latent图像 右边的「Latent」圆点拖到第一个 K采样器 左边的「Latent图像」上松手。

你会看到：粉线连上了。

![l8a-ks1-latent](figure:l8a-ks1-latent)

#### 第 23 步 把数值 42 的 整数 拖到第一个 K采样器 的 种子 行上

从数值 42 的 整数 右边圆点按住左键，拖到第一个 K采样器 的「种子」那一行上松手。

你会看到：种子 数字框没了，变成一个接着线的输入圆点。

![l8a-ks1-seed](figure:l8a-ks1-seed)

#### 第 24 步 把数值 30 的 整数 拖到第一个 K采样器 的 步数 行上

从数值 30 的 整数 右边圆点拖到第一个 K采样器 的「步数」行上松手。

你会看到：步数 数字框变成输入圆点。

![l8a-ks1-steps](figure:l8a-ks1-steps)

#### 第 25 步 把 浮点数 拖到第一个 K采样器 的 cfg 行上

从 浮点数 右边圆点拖到第一个 K采样器 的 cfg 行上松手。

你会看到：cfg 数字框变成输入圆点。

![l8a-ks1-cfg](figure:l8a-ks1-cfg)

#### 第 26 步 把 Primitive 的圆点拖到第一个 K采样器 的 采样器名称 行上

从 Primitive 右边的 connect to widget input 圆点按住左键，拖到第一个 K采样器 的「采样器名称」行上松手。

你会看到：K采样器 的「采样器名称」下拉没了、变成输入圆点；Primitive 变身，输出圆点改成 COMBO，中间长出 `sampler_name` 下拉（默认宽度里截断显示成 `samp…`，默认 euler）和行内「固定值」图标，下面多出一栏「生成后控制」过滤框（留空不动）。保存后重新打开工作流时，这一栏标签会变成 `value`，功能一样。

![l8a-primitive-combo](figure:l8a-primitive-combo)

#### 第 27 步 点 Primitive 的 `sampler_name` 下拉框，选 `er_sde`

点 Primitive 的 `sampler_name` 下拉框。在列表顶上的搜索框里输入 `er_sde`，点选 `er_sde`。

你会看到：下拉收起，框里显示 er_sde。K采样器 的 调度器（simple）和 降噪（1.00）本来就是默认值，不用改。

![l8a-primitive-ersde](figure:l8a-primitive-ersde)

#### 第 28 步 在第一个 K采样器 右边加 VAE解码①

在第一个 K采样器 右边双击，输入 `VAEDecode`，回车，放好点一下。

你会看到：一个 VAE解码，左边 Latent、vae，右边 图像。

![l8a-dec1-placed](figure:l8a-dec1-placed)

#### 第 29 步 把第一个 K采样器 的 Latent 连到 VAE解码① 的 Latent

从第一个 K采样器 右边的「Latent」圆点拖到 VAE解码① 左边的「Latent」上松手。

你会看到：粉线连上了。

![l8a-dec1-latent](figure:l8a-dec1-latent)

#### 第 30 步 把 加载VAE 的 VAE 连到 VAE解码① 的 vae

从 加载VAE 右边的玫瑰色圆点拖到 VAE解码① 左边的 vae 上松手。

你会看到：玫瑰色线连上了。

![l8a-dec1-vae](figure:l8a-dec1-vae)

#### 第 31 步 在 VAE解码① 右边加 绘制文字覆盖①，文字填 `Base`，字体大小填 `5.5`

在 VAE解码① 右边双击，输入 `TextOverlay`，回车，放好点一下。文字 框里填 `Base`，字体大小 改成 `5.5`。颜色 `#ffffff`、位置 `top`、对齐 `left`、描边 开都是默认值，不动。

你会看到：绘制文字覆盖，文字 Base，字体大小 5.5。绘制文字覆盖 不认汉字，标签写英文。

![l8a-ov1-placed](figure:l8a-ov1-placed)

#### 第 32 步 把 VAE解码① 的 图像 连到 绘制文字覆盖① 的 图像

从 VAE解码① 右边的「图像」拖到 绘制文字覆盖① 左边的「图像」上松手。

你会看到：蓝线连上了。Base 这一整支全部接好。

![l8a-ov1-wired](figure:l8a-ov1-wired)

#### 第 33 步 按住 `Ctrl` 依次点 Base 支三个节点的标题栏

点一下第一个 K采样器 的标题栏，按住 `Ctrl`，再依次点 VAE解码① 和 绘制文字覆盖① 的标题栏。

你会看到：三个节点都带着白边，表示一起选中了。

![l8a-branch1-selected](figure:l8a-branch1-selected)

#### 第 34 步 按 `Ctrl+C`，把鼠标挪到 Base 支下面，按 `Ctrl+Shift+V`

按 `Ctrl+C`，把鼠标挪到 Base 支下面的空白处，按 `Ctrl+Shift+V`。

你会看到：贴出第二支 K采样器、VAE解码、绘制文字覆盖，三个互相连着，而且 Positive、Negative、空Latent图像、种子、步数、cfg、Primitive、加载VAE、UNet① 九条外部输入线全都跟着接好了。

不对的话：贴出来的节点没带外面的线。按成了 `Ctrl+V`。按 `Ctrl+Z` 撤销，改按 `Ctrl+Shift+V`。

![l8a-branch2-pasted](figure:l8a-branch2-pasted)

**三个分支共用种子、步数、cfg、采样器和 Latent，只换模型**，这样网格里的差别才全归到模型上。用 `Ctrl+Shift+V` 贴出来，这几条共享线一次就齐了。

#### 第 35 步 把第二个 UNet加载器（Aesthetic）拖到第二支 K采样器 的 模型 上松手

从第二个 UNet加载器 右边的圆点按住左键，拖到第二支 K采样器 接着线的「模型」圆点上松手。

你会看到：原来从 Base 来的那条被顶掉，第二支换成 Aesthetic 模型。

![l8a-branch2-model](figure:l8a-branch2-model)

#### 第 36 步 把第二支 绘制文字覆盖 的 文字 改成 `Aesthetic`

点第二支 绘制文字覆盖 的「文字」框，`Ctrl+A`，输入 `Aesthetic`。

你会看到：框里显示 Aesthetic。

![l8a-branch2-text](figure:l8a-branch2-text)

#### 第 37 步 把鼠标挪到第二支下面，再按一次 `Ctrl+Shift+V`

把鼠标挪到第二支下面的空白处，再按一次 `Ctrl+Shift+V`。

你会看到：第三支 K采样器、VAE解码、绘制文字覆盖 出现在第二支下面，同样带着全部外部连线。

不对的话：第三支和第二支叠在一起了。按住第三支 K采样器 的标题栏往下拖开。

![l8a-branch3-pasted](figure:l8a-branch3-pasted)

#### 第 38 步 把 LoRA加载器（仅模型） 拖到第三支 K采样器 的 模型 上松手

从 LoRA加载器（仅模型） 右边的圆点按住左键，拖到第三支 K采样器 接着线的「模型」圆点上松手。

你会看到：第三支换成挂了 Turbo LoRA 的模型。

![l8a-branch3-model](figure:l8a-branch3-model)

#### 第 39 步 拔掉第三支 K采样器 步数 上的线

按住第三支 K采样器「步数」输入圆点，拖到空白处松手，按 `Esc`。

你会看到：线拔掉了，步数 数字框回来。

![l8a-branch3-unplug-steps](figure:l8a-branch3-unplug-steps)

#### 第 40 步 拔掉第三支 K采样器 cfg 上的线

按住第三支 K采样器 cfg 输入圆点，拖到空白处松手，按 `Esc`。

你会看到：cfg 数字框回来。种子和采样器名称还接着共享线。

![l8a-branch3-unplug-cfg](figure:l8a-branch3-unplug-cfg)

#### 第 41 步 把第三支 K采样器 的 步数 改成 `8`，cfg 改成 `1`

点第三支 K采样器 的 步数 数字框，`Ctrl+A`，输入 `8`，回车；cfg 同样填 `1`，回车。

你会看到：步数 8、cfg 1.0。Turbo LoRA 8 步、cfg 1 就出图；让它吃共享的 30 步、cfg 4 会慢四倍还会烧。

![l8a-branch3-params](figure:l8a-branch3-params)

#### 第 42 步 把第三支 绘制文字覆盖 的 文字 改成 `Turbo LoRA`

点第三支 绘制文字覆盖 的「文字」框，`Ctrl+A`，输入 `Turbo LoRA`。

你会看到：框里显示 Turbo LoRA。三条模型分支全部搭好。

![l8a-branch3-text](figure:l8a-branch3-text)

#### 第 43 步 在三支右边双击，输入 `ImageStitch`，回车，放好点一下

在 Base 支和 Aesthetic 支右边中间的空白处双击，输入 `ImageStitch`，回车，放好点一下。

你会看到：一个 图像拼接，左边 图像1、图像2 两个圆点，右边 图像；控件 方向 right、匹配图像尺寸 开着，底部「显示高级输入」（间距宽度 0 / 间距颜色 white 折在里面，不动）。

![l8a-stitch1-placed](figure:l8a-stitch1-placed)

图像拼接（ImageStitch）把 图像2 贴到 图像1 的指定方向。它支持批次：两路各 4 张，按索引逐张横拼成 4 张宽图。

#### 第 44 步 把 Base 支的 绘制文字覆盖 连到 图像拼接① 的 图像1

从 Base 支 绘制文字覆盖 右边的「图像」拖到 图像拼接① 左边的「图像1」上松手。

你会看到：蓝线连上了。

![l8a-stitch1-in1](figure:l8a-stitch1-in1)

#### 第 45 步 把 Aesthetic 支的 绘制文字覆盖 连到 图像拼接① 的 图像2

从 Aesthetic 支 绘制文字覆盖 右边的「图像」拖到 图像拼接① 左边的「图像2」上松手。

你会看到：蓝线连上了。

![l8a-stitch1-in2](figure:l8a-stitch1-in2)

#### 第 46 步 在 图像拼接① 右下方再加一个 图像拼接②

在 图像拼接① 右下方的空白处双击，输入 `ImageStitch`，回车，放好点一下。

你会看到：第二个 图像拼接，方向 同样默认 right、匹配图像尺寸 开。

![l8a-stitch2-placed](figure:l8a-stitch2-placed)

#### 第 47 步 把 图像拼接① 的 图像 连到 图像拼接② 的 图像1

从 图像拼接① 右边的「图像」拖到 图像拼接② 左边的「图像1」上松手。

你会看到：蓝线连上了。

![l8a-stitch2-in1](figure:l8a-stitch2-in1)

#### 第 48 步 把 Turbo LoRA 支的 绘制文字覆盖 连到 图像拼接② 的 图像2

从 Turbo LoRA 支 绘制文字覆盖 右边的「图像」拖到 图像拼接② 左边的「图像2」上松手。

你会看到：蓝线连上了。两路各 4 张，拼出来是 4 张 2496 × 1248 的宽条（三张 832 宽并排）。

![l8a-stitch2-in2](figure:l8a-stitch2-in2)

#### 第 49 步 在 图像拼接② 右边加 图像表格，列数改成 `1`

在 图像拼接② 右边双击，输入 `ImageGrid`，回车，放好点一下。列数 填 `1`。

你会看到：图像表格，带 BETA 角标，列数 1，底部「显示高级输入」。

![l8a-grid-placed](figure:l8a-grid-placed)

#### 第 50 步 点 图像表格 底部的「显示高级输入」

点 图像表格 底部的「显示高级输入」。

你会看到：节点长高，多出三栏：单元格宽度 256、单元格高度 256、间距 4；按钮变成「隐藏高级输入」。

![l8a-grid-advanced](figure:l8a-grid-advanced)

#### 第 51 步 把 单元格宽度 改成 `2048`，单元格高度 改成 `1024`

点 单元格宽度 的数字框，`Ctrl+A`，输入 `2048`，回车；单元格高度 同样填 `1024`，回车。间距 4 不动。

你会看到：单元格宽度 2048、单元格高度 1024。

![l8a-grid-values](figure:l8a-grid-values)

**按比例设格尺寸**：图像表格 会把每张图硬缩进格子、不保宽高比。一行三张横拼后是 2496 × 1248（2:1），格子也要 2:1（2048 × 1024）；默认 256 × 256 会把宽条压扁成正方形。

#### 第 52 步 把 图像拼接② 的 图像 连到 图像表格 的 图像

从 图像拼接② 右边的「图像」拖到 图像表格 左边的「图像」上松手。

你会看到：蓝线连上了。

![l8a-grid-wired](figure:l8a-grid-wired)

#### 第 53 步 在 图像表格 右边加 保存图像，前缀改成 `Anima/L8_grid`

在 图像表格 右边双击，输入 `SaveImage`，回车，放好点一下。点「文件名前缀」，`Ctrl+A`，输入 `Anima/L8_grid`，回车。

你会看到：保存图像 框里显示 Anima/L8_grid。

![l8a-save-placed](figure:l8a-save-placed)

#### 第 54 步 把 图像表格 的 图像 连到 保存图像 的 图片

从 图像表格 右边的「图像」拖到 保存图像 左边的「图片」上松手。

你会看到：蓝线连上了。整张画布一共 25 个节点，按 `Ctrl+S` 存一下。

![l8a-save-wired](figure:l8a-save-wired)

![l8a-canvas-grid](figure:l8a-canvas-grid)

#### 第 55 步 点「运行」

点顶栏的「运行」。

你会看到：× 变成红色，「1 个活动任务」。三个 K采样器 轮流带蓝框。这一趟跑 12 张图，约 3 分 45 秒。

![l8a-running-grid](figure:l8a-running-grid)

#### 第 56 步 等 × 变回灰色

等「运行」旁边的 × 变回灰色。

你会看到：保存图像 里出现一张竖长的 3 列 × 4 行网格图。

![l8a-grid-result](figure:l8a-grid-result)

#### 第 57 步 在输出目录打开 `Anima/L8_grid_00001_.png`

在文件管理器里打开输出目录的 `Anima` 文件夹，打开 `L8_grid_00001_.png`。

你会看到：一张 2048 × 4108 的竖长图。列从左到右是 Base、Aesthetic、Turbo LoRA，顶上印着名字；行是 4 个种子，同一行三张构图对齐。下面这张 `l8-grid` 就是同一张图（网页版缩到 1600 × 3212 方便显示，内容逐像素一致）。

![l8a-grid-outdir](figure:l8a-grid-outdir)

![l8-grid](figure:l8-grid)

读图：Base 和 Aesthetic 构图几乎一样，Aesthetic 色调偏暖、层次多一点；Turbo LoRA 8 步出图，草稿感重、发丝和衣褶略粗。同一行构图对得上，就是共用 Latent 的效果。

#### 第 58 步 按 `Ctrl+S` 存一下 `L8_grid`

按 `Ctrl+S`。

你会看到：顶栏 L8_grid 标签页上的星号没了。

![l8a-grid-saved](figure:l8a-grid-saved)

## 渐进放大循环

03-04 的路线 B 是一段放大：缩放 Latent、二次采样。想连放大三轮，手搭要复制三对节点。用 开始循环 和 结束循环 把它包起来，自己转三轮、每轮 1.25×。

#### 第 59 步 点侧栏的「工作流」，点 L4

点侧栏的「工作流」，在列表里点 L4。

你会看到：画布上是 03-04 课尾存下的 L4（19 个节点），缩放 62%，左边「工作流」面板开着。

![l8a-l4-opened](figure:l8a-l4-opened)

#### 第 60 步 点「工作流」面板右上角的 ×，把面板收起来

点左侧「工作流」面板右上角的 ×。

你会看到：面板收起来，画布从左边图标栏旁边开始。

![l8a-panel-closed](figure:l8a-panel-closed)

#### 第 61 步 在画布空白处按住左键，往下拖一下画布

在画布空白处按住左键，往下拖一下画布，让最上面一排节点整个露出来。

你会看到：路线 A 那排（含 `Anima/L4_A` 的 保存图像）从顶栏之上露出来，Anima T2T 和 `Anima/T2T` 的标题栏也露出来了。

不对的话：右边的 `Anima/L4_B` 被右侧面板压住。再往左拖一点，或滚轮向下滚一下缩小画布。

![l8a-pan-down](figure:l8a-pan-down)

#### 第 62 步 在 L4 的标签页上点右键，点「另存为」，输入 `L8_loop`

在顶栏 L4 标签页上点右键，点「另存为」。输入框里预填的 L4 已全选，输入 `L8_loop`，点「确认」。

你会看到：多出一个叫 L8_loop 的标签页，L4 原样留着。

![l8a-tab-l8loop](figure:l8a-tab-l8loop)

#### 第 63 步 点 `Anima/T2T` 保存图像 的标题栏，按 `Ctrl+B`

点 Anima T2T 右边写着 `Anima/T2T` 的 保存图像 标题栏，按 `Ctrl+B`。

你会看到：它暗了一半，标题右边多出 Bypassed 角标。

![l8a-bypass-t2t](figure:l8a-bypass-t2t)

#### 第 64 步 点 `Anima/L4_A` 保存图像 的标题栏，按 `Ctrl+B`

点写着 `Anima/L4_A` 的 保存图像 标题栏，按 `Ctrl+B`。

你会看到：它也暗了，带 Bypassed 角标。

![l8a-bypass-a](figure:l8a-bypass-a)

#### 第 65 步 点 `Anima/L4_C` 保存图像 的标题栏，按 `Ctrl+B`

点写着 `Anima/L4_C` 的 保存图像 标题栏，按 `Ctrl+B`。

你会看到：三个多余的保存图像都暗着、带 Bypassed 角标，画布上只剩路线 B 的 `Anima/L4_B` 还亮着。

![l8a-bypass-c](figure:l8a-bypass-c)

![l8a-canvas-loop-cleared](figure:l8a-canvas-loop-cleared)

绕过（03-02 里的「忽略」）让这三个出口不执行，上游没人要的链也就不跑，每点一次运行只跑路线 B。

#### 第 66 步 点路线 B 底部的 VAE解码 标题栏，按 Delete

在空白处点一下取消选中。点路线 B 底部那个 VAE解码 的标题栏，按 Delete。

你会看到：VAE解码 没了，`Anima/L4_B` 保存图像 左边的「图片」圆点空着（Latent 和图片类型不同，不会自动接上）。

![l8a-decode-deleted](figure:l8a-decode-deleted)

#### 第 67 步 把路线 B 缩放Latent（比例） 的 缩放比例 改成 `1.25`

点路线 B 缩放Latent（比例） 的 缩放比例 数字框，`Ctrl+A`，输入 `1.25`，回车。缩放方法 保持 `bislerp`。

你会看到：缩放比例 显示 1.25。

![l8a-scale-125](figure:l8a-scale-125)

#### 第 68 步 把路线 B K采样器 的 降噪 改成 `0.35`

点路线 B K采样器 的 降噪 数字框，`Ctrl+A`，输入 `0.35`，回车。种子 42 固定值、步数 30、cfg 4、euler / simple 都不动。

你会看到：降噪 显示 0.35。三轮每轮 1.25×，尺寸会依次走到 1280²、1600²、2000²。

![l8a-denoise-035](figure:l8a-denoise-035)

#### 第 69 步 在 缩放Latent（比例） 左边双击，输入 `StartLoop`，回车，放好点一下

在 缩放Latent（比例） 左边、Anima T2T 下方的空白处双击，输入 `StartLoop`，回车，放好点一下。

你会看到：开始循环，参数和端口都是英文：左边 parent_iteration、initial_iteration_value，右边 iteration_index、is_first、is_last、list_item、current_iteration_value；控件 mode（simple）和 num_iterations（4），底部「显示高级输入」。

![l8a-startloop-placed](figure:l8a-startloop-placed)

#### 第 70 步 点 开始循环 的 mode 下拉，选 `For`

点 开始循环 的 mode 下拉框，选 `For`。

你会看到：num_iterations 消失，展开三栏：start_iteration_index 0、max_iteration 4、step 1。

![l8a-startloop-for](figure:l8a-startloop-for)

开始循环 是循环的入口：current_iteration_value 送出这一轮要加工的值，iteration_index 报出当前轮次。For 模式从 start 数到 max、不含上界 max；simple 模式从 0 起数，贴在图上会是 Round 0 / 1 / 2，所以用 For。

#### 第 71 步 把 start_iteration_index 改成 `1`

点 start_iteration_index 的数字框，`Ctrl+A`，输入 `1`，回车。max_iteration 4 和 step 1 已经是默认值，不动。

你会看到：start_iteration_index 显示 1。从 1 到 4 不含 4，正好跑 1、2、3 三轮。

![l8a-startloop-start1](figure:l8a-startloop-start1)

#### 第 72 步 把 Anima T2T 的 `latent` 连到 开始循环 的 initial_iteration_value

从 Anima T2T 右边的 `latent` 圆点按住左键，拖到 开始循环 左边的 initial_iteration_value 上松手。

你会看到：粉线连上了。这是第一轮的起点：1024² 的 Latent。

![l8a-latent-to-startloop](figure:l8a-latent-to-startloop)

#### 第 73 步 把 开始循环 的 current_iteration_value 拖到 缩放Latent（比例） 的 Latent 上松手

从 开始循环 右边的 current_iteration_value 圆点拖到 缩放Latent（比例） 左边接着线的「Latent」圆点上松手。

你会看到：原来从 Anima T2T 直连的那条被顶掉，换成从 开始循环 来。

![l8a-startloop-to-up](figure:l8a-startloop-to-up)

#### 第 74 步 在路线 B K采样器 右边加 VAE解码（分块）

在路线 B K采样器 右边的空白处双击，输入 `VAEDecodeTiled`，回车，放好点一下。

你会看到：VAE解码（分块），左边 Latent、vae，右边 图像；四个分块参数折在「显示高级输入」里，默认 512 / 64 不动。第三轮要解 2000²，分块解码省显存。

![l8a-decodetiled-placed](figure:l8a-decodetiled-placed)

#### 第 75 步 把路线 B K采样器 的 Latent 连到 VAE解码（分块） 的 Latent

从路线 B K采样器 右边的「Latent」拖到 VAE解码（分块） 左边的「Latent」上松手。

你会看到：粉线连上了。

![l8a-decodetiled-latent](figure:l8a-decodetiled-latent)

#### 第 76 步 把 Anima T2T 的 `VAE` 连到 VAE解码（分块） 的 vae

从 Anima T2T 右边的 `VAE` 圆点再拖一条，连到 VAE解码（分块） 左边的 vae 上松手。

你会看到：玫瑰色线连上了。

![l8a-decodetiled-vae](figure:l8a-decodetiled-vae)

#### 第 77 步 在 VAE解码（分块） 下面双击，输入 `StringFormat`，回车，放好点一下

在 VAE解码（分块） 下方的空白处双击，输入 `StringFormat`，回车，放好点一下。

你会看到：格式化文本，左边已有空口 a，右边「字符串」，下方多行框 f_string 预填 `{a}`。

![l8a-format-placed](figure:l8a-format-placed)

格式化文本（StringFormat）像 Python 的 `format`，把 `{a}` 换成接在 a 口上的值。a、b、c 是自动增长的端口。因为 iteration_index 是整数（INT），不能直接连 绘制文字覆盖 的 文字（STRING），要过它转成文字。

#### 第 78 步 把 开始循环 的 iteration_index 连到 格式化文本 的 a

从 开始循环 右边的 iteration_index 圆点拖到 格式化文本 左边的 a 上松手。

你会看到：线连上了，a 下面自动多出一个空口 b（空着不用管）。

![l8a-format-a](figure:l8a-format-a)

#### 第 79 步 把 f_string 改成 `Round {a}`

点 f_string 的文字框，`Ctrl+A`，输入 `Round {a}`。

你会看到：框里显示 Round {a}，三轮会分别输出 Round 1、Round 2、Round 3。

![l8a-format-fstring](figure:l8a-format-fstring)

#### 第 80 步 在 VAE解码（分块） 右边加 绘制文字覆盖，字体大小改成 `5.5`

在 VAE解码（分块） 右边留开一块空白（格式化文本 宽 400 像素，别压住它）双击，输入 `TextOverlay`，回车，放好点一下。字体大小 改成 `5.5`。

你会看到：绘制文字覆盖，文字 框空着，字体大小 5.5。

![l8a-overlay-placed](figure:l8a-overlay-placed)

#### 第 81 步 把 VAE解码（分块） 的 图像 连到 绘制文字覆盖 的 图像

从 VAE解码（分块） 右边的「图像」拖到 绘制文字覆盖 左边的「图像」上松手。

你会看到：蓝线连上了。

![l8a-overlay-img](figure:l8a-overlay-img)

#### 第 82 步 把 格式化文本 的 字符串 拖到 绘制文字覆盖 的 文字 框上松手

从 格式化文本 右边的「字符串」圆点拖到 绘制文字覆盖 的「文字」框上松手。

你会看到：文字 框没了，变成一个接着线的输入圆点。

![l8a-overlay-text](figure:l8a-overlay-text)

#### 第 83 步 把 `Anima/L4_B` 保存图像 往右拖开，在 绘制文字覆盖 右边加 结束循环

按住 `Anima/L4_B` 保存图像 的标题栏往右拖开留出空位。在 绘制文字覆盖 右边的空白处双击，输入 `EndLoop`，回车，放好点一下。

你会看到：结束循环，左口 output_value、next_iteration_value，中间 accumulate 开关（关着），下方 termination0；右口 outputs 是方形列表口。

![l8a-endloop-placed](figure:l8a-endloop-placed)

循环体内不能直接接 保存图像 这样的输出节点，否则点运行会报错 `loop_escape`（循环没闭合）。每轮要出的图经 结束循环 带到循环外面再存。

#### 第 84 步 把 绘制文字覆盖 的 图像 连到 结束循环 的 output_value

从 绘制文字覆盖 右边的「图像」拖到 结束循环 左边的 output_value 上松手。

你会看到：蓝线连上了。output_value 带出每轮贴好字的图。

![l8a-endloop-output](figure:l8a-endloop-output)

#### 第 85 步 把路线 B K采样器 的 Latent 连到 结束循环 的 next_iteration_value

从路线 B K采样器 右边的「Latent」再拖一条，连到 结束循环 左边的 next_iteration_value 上松手。

你会看到：粉线连上了。output_value 和 next_iteration_value 类型可以不同：前者出贴好字的图，后者把这一轮的 Latent 送回下一轮继续 1.25× 放大。

![l8a-endloop-next](figure:l8a-endloop-next)

#### 第 86 步 打开 结束循环 的 accumulate 开关

点 结束循环 的 accumulate 开关。

你会看到：开关打开。开着，outputs 返回全部三轮的列表；关着只返回最后一轮。

![l8a-endloop-accumulate](figure:l8a-endloop-accumulate)

#### 第 87 步 把 结束循环 的 outputs 连到 `Anima/L4_B` 保存图像 的 图片

从 结束循环 右边的 outputs 圆点拖到 `Anima/L4_B` 保存图像 左边空着的「图片」圆点上松手。

你会看到：线连上了。

![l8a-endloop-to-saver](figure:l8a-endloop-to-saver)

#### 第 88 步 把该 保存图像 的前缀改成 `Anima/L8_loop_r`

点 保存图像 的「文件名前缀」，`Ctrl+A`，输入 `Anima/L8_loop_r`，回车。

你会看到：框里显示 Anima/L8_loop_r。

![l8a-save-r-prefix](figure:l8a-save-r-prefix)

#### 第 89 步 在 保存图像 下面加 图像表格，列数改成 `3`

在 `Anima/L8_loop_r` 保存图像 下方双击，输入 `ImageGrid`，回车，放好点一下。列数 填 `3`。

你会看到：图像表格，列数 3，带 BETA 角标。

![l8a-loop-grid-placed](figure:l8a-loop-grid-placed)

#### 第 90 步 点「显示高级输入」，把 单元格宽度 和 单元格高度 改成 `512`

点 图像表格 底部的「显示高级输入」。单元格宽度 填 `512`，单元格高度 填 `512`，间距 4 不动。

你会看到：三栏分别是 512、512、4。

![l8a-loop-grid-values](figure:l8a-loop-grid-values)

#### 第 91 步 把 结束循环 的 outputs 再拖一条连到 图像表格 的 图像

从 结束循环 右边的 outputs 再拖一条，连到 图像表格 左边的「图像」上松手。

你会看到：outputs 接着两条线，一条去 保存图像，一条去 图像表格。

![l8a-loop-grid-wired](figure:l8a-loop-grid-wired)

#### 第 92 步 在 图像表格 右边加 保存图像，前缀改成 `Anima/L8_loop`

在 图像表格 右边双击，输入 `SaveImage`，回车，放好点一下。点「文件名前缀」，`Ctrl+A`，输入 `Anima/L8_loop`，回车。

你会看到：第二个 保存图像 框里显示 Anima/L8_loop。

![l8a-loop-savegrid-placed](figure:l8a-loop-savegrid-placed)

#### 第 93 步 把 图像表格 的 图像 连到新 保存图像 的 图片

从 图像表格 右边的「图像」拖到新 保存图像 左边的「图片」上松手。

你会看到：蓝线连上了。整张画布 25 个节点，按 `Ctrl+S` 存一下。

![l8a-loop-savegrid-wired](figure:l8a-loop-savegrid-wired)

![l8a-canvas-loop](figure:l8a-canvas-loop)

#### 第 94 步 点「运行」

点顶栏的「运行」。

你会看到：× 变成红色，「1 个活动任务」，路线 B 的 K采样器 带蓝框。三轮依次跑完约 5 分钟。

![l8a-running-loop](figure:l8a-running-loop)

#### 第 95 步 等 × 变回灰色

等「运行」旁边的 × 变回灰色。

你会看到：`Anima/L8_loop_r` 里三张小图排成两行，`Anima/L8_loop` 里一张三格拼图。

![l8a-loop-result](figure:l8a-loop-result)

#### 第 96 步 在输出目录打开三张单图和三格拼图

在输出目录的 `Anima` 文件夹里打开 `L8_loop_r_00001_`、`_00002_`、`_00003_` 和 `L8_loop_00001_`。

你会看到：三张单图左上角印着 Round 1、Round 2、Round 3，尺寸依次是 1280 × 1280、1600 × 1600、2000 × 2000；拼图 1544 × 512，左到右三格。前两轮细节一层层递增；第三轮 2000² 没挂 highres LoRA 又连跑三轮 denoise 0.35，睫毛和发丝周围起了细碎雾感。

![l8a-loop-outdir](figure:l8a-loop-outdir)

![l8-loop](figure:l8-loop)

`1024 × 1.25³ = 2000`，三轮是 2000²，不是 2048²。**轮数固定就手搭串联，轮数常变才用循环**。

## 文件名变量

调参时同一张工作流要跑好几组参数。让 保存图像 的文件名自己带上日期和参数，每组自动建一个子目录，图不会混。就在 L8_loop 上做。

#### 第 97 步 把 开始循环 的 max_iteration 临时改成 `2`

点 开始循环 的 max_iteration 数字框，`Ctrl+A`，输入 `2`，回车。

你会看到：max_iteration 显示 2，只跑 Round 1 这一轮。上游 1024² 命中缓存，每趟约 45 到 75 秒。

![l8a-maxiter-2](figure:l8a-maxiter-2)

#### 第 98 步 双击路线 B K采样器 的标题栏，输入 `ks`，回车

双击路线 B 那个 K采样器（接着 缩放Latent（比例） 的那个）的标题栏，输入 `ks`，回车。

你会看到：标题变成 ks。

![l8a-rename-ks](figure:l8a-rename-ks)

#### 第 99 步 双击 缩放Latent（比例） 的标题栏，输入 `up`，回车

双击 缩放Latent（比例） 的标题栏，输入 `up`，回车。

你会看到：标题变成 up。

![l8a-rename-up](figure:l8a-rename-up)

画布顶层现在有两个 K采样器（路线 B 和路线 C 各一个），不改短标题就没法指明要取哪一个的降噪值；缩放Latent（比例） 也改成短名 `up`，前缀写起来短。

#### 第 100 步 把 `Anima/L8_loop_r` 保存图像 的前缀改成带变量的写法

点 `Anima/L8_loop_r` 那个 保存图像 的「文件名前缀」，`Ctrl+A`，粘贴下面这段，回车：

```
Anima/L8_hires_%date:yyyy-MM-dd%_d%ks.denoise%_s%up.scale_by%/img
```

你会看到：框里显示这段带变量的前缀。

![l8a-prefix-vars](figure:l8a-prefix-vars)

**文件名变量**：`%date:yyyy-MM-dd%` 在提交时换成当天日期，`%ks.denoise%` 和 `%up.scale_by%` 换成对应节点的参数值。参数名必须写英文真名（`denoise`、`scale_by`），不是中文「降噪」。斜杠前面每一段是目录，最后一段 `img` 是文件名开头；只在末尾加斜杠不算，最后一段不能省。

#### 第 101 步 点「运行」

点顶栏的「运行」。

你会看到：× 变红，「1 个活动任务」，ks 带蓝框。约 45 秒。

![l8a-running-vars1](figure:l8a-running-vars1)

#### 第 102 步 等 × 变回灰色

等「运行」旁边的 × 变回灰色。

你会看到：保存图像 里一张 1280 × 1280 的新图（下方的 `Anima/L8_loop` 也会顺手多存一张，不用管）。

![l8a-vars1-done](figure:l8a-vars1-done)

#### 第 103 步 把 ks 的 降噪 改成 `0.4`

点 ks 的 降噪 数字框，`Ctrl+A`，输入 `0.4`，回车。

你会看到：降噪 显示 0.40。

![l8a-vars-denoise-04](figure:l8a-vars-denoise-04)

#### 第 104 步 把 up 的 缩放比例 改成 `1.5`

点 up 的 缩放比例 数字框，`Ctrl+A`，输入 `1.5`，回车。

你会看到：缩放比例 显示 1.50。

![l8a-vars-scale-15](figure:l8a-vars-scale-15)

#### 第 105 步 再点一次「运行」，等 × 变回灰色

点顶栏的「运行」，等 × 变回灰色（约 73 秒）。

你会看到：保存图像 里的图换成一张 1536 × 1536 的新图。

![l8a-vars2-done](figure:l8a-vars2-done)

#### 第 106 步 打开输出目录的 `Anima` 文件夹

在文件管理器里打开输出目录的 `Anima` 文件夹。

你会看到：自动建出两个子目录：`L8_hires_<当天日期>_d0.35_s1.25` 和 `L8_hires_<当天日期>_d0.4_s1.5`，各里面一张 `img_00001_.png`，目录名里没有残留的 `%`。下面这张 `l8-filenames` 是按参数自动分目录的示意。

![l8a-vars-outdir](figure:l8a-vars-outdir)

![l8-filenames](figure:l8-filenames)

#### 第 107 步 把 max_iteration 改回 `4`

点 开始循环 的 max_iteration，`Ctrl+A`，输入 `4`，回车。

你会看到：max_iteration 显示 4。

![l8a-maxiter-4](figure:l8a-maxiter-4)

#### 第 108 步 把 ks 的 降噪 改回 `0.35`

点 ks 的 降噪，`Ctrl+A`，输入 `0.35`，回车。

你会看到：降噪 显示 0.35。

![l8a-ks-restore](figure:l8a-ks-restore)

#### 第 109 步 把 up 的 缩放比例 改回 `1.25`

点 up 的 缩放比例，`Ctrl+A`，输入 `1.25`，回车。

你会看到：缩放比例 显示 1.25。

![l8a-up-restore](figure:l8a-up-restore)

#### 第 110 步 把 保存图像 的前缀改回 `Anima/L8_loop_r`

点 保存图像 的「文件名前缀」，`Ctrl+A`，输入 `Anima/L8_loop_r`，回车。

你会看到：框里显示 Anima/L8_loop_r。

![l8a-prefix-restore](figure:l8a-prefix-restore)

#### 第 111 步 按 `Ctrl+S` 存好 `L8_loop`

按 `Ctrl+S`。

你会看到：标签页 L8_loop 后面没有星号。短标题 ks 和 up 留着不碍事。

![l8a-canvas-vars](figure:l8a-canvas-vars)

## 队列模式与批次数量

批量抽卡想一次排几趟，调参想改一个数就自动重跑，这两件事都在 Run 栏里。打开 03-03 的 T2T 拨开 Turbo 试，每张 5 到 8 秒，不碰 `L8_loop`。

#### 第 112 步 点侧栏的「工作流」，点 T2T，收起面板

点侧栏的「工作流」，点 T2T，再点面板右上角的 × 收起。

你会看到：画布上是三个节点：分辨率选择器、Anima T2T、保存图像。

![l8a-t2t-opened](figure:l8a-t2t-opened)

#### 第 113 步 打开 Anima T2T 底部的 value 开关

点 Anima T2T 最下面一行的 value 开关。

你会看到：开关打开，切到 Turbo 模式。

![l8a-turbo-on](figure:l8a-turbo-on)

#### 第 114 步 点 seed 行中间的「固定值」图标，选「随机值」

点 Anima T2T 的 seed 行中间那个带斜杠的交叉箭头图标（悬停提示「固定值」）。在弹出的「自动更新该值 之后 正在运行工作流：」面板里点「随机值」，再点一下空白处收起弹层。

你会看到：图标变成两条没有斜杠的交叉箭头，悬停提示「随机值」。

![l8a-seed-random](figure:l8a-seed-random)

#### 第 115 步 在 Run 栏左侧「批次数量」框里输入 `2`

点「运行」左边那个数字框，`Ctrl+A`，输入 `2`，回车。

你会看到：框里显示 2。

![l8a-batch-count](figure:l8a-batch-count)

**批次数量**：填几就一次连续排几趟，每趟各自执行生成后控制（配「随机值」就是每趟换一个种子）。右侧上下小箭头点一下翻倍或减半（按 1、2、4、8 跳），直接输数字最快。

#### 第 116 步 点「运行」

点顶栏的「运行」。

你会看到：× 变红，「2 个活动任务」，两趟接连跑。

![l8a-batch-run](figure:l8a-batch-run)

#### 第 117 步 等 × 变回灰色

等「运行」旁边的 × 变回灰色（约 9 秒）。

你会看到：输出目录多出两张构图不同的 T2T 图（第一张用种子 42，第二张换了新随机种子）。

![l8a-batch-result](figure:l8a-batch-result)

#### 第 118 步 把「批次数量」改回 `1`

点「批次数量」数字框，`Ctrl+A`，输入 `1`，回车。

你会看到：框里显示 1。

![l8a-batch-count-1](figure:l8a-batch-count-1)

#### 第 119 步 把 seed 改回「固定值」

点 seed 行中间的交叉箭头图标，在弹层里点「固定值」，点空白处收起。

你会看到：图标变回带斜杠的交叉箭头（悬停提示「固定值」）。

![l8a-seed-fixed](figure:l8a-seed-fixed)

**切「运行 (更改时)」前必须先把种子改回固定值，调完立刻切回「运行」**。种子要是还开着「随机值」，每跑完一趟种子就被随机改一次，「运行 (更改时)」检测到改动就再排一趟，会无限循环停不下来。

#### 第 120 步 点「运行」右边的下拉箭头，选「运行 (更改时)」

点「运行」右边的小箭头，在菜单里点「运行 (更改时)」，再点一下空白处收起菜单。

你会看到：菜单里有「运行」「运行 (更改时)」「运行 (实时)」三项，选后「运行 (更改时)」打勾，蓝色按钮的字变成「运行 (更改时)」。

![l8a-queue-mode-menu](figure:l8a-queue-mode-menu)

#### 第 121 步 点一次蓝色的「运行 (更改时)」按钮

点顶栏蓝色的「运行 (更改时)」按钮，等它跑完。

你会看到：× 变红跑出一张，跑完变回灰色（0 个活动任务）。只在下拉里选好还不会自动触发，先点一次按钮它才进入监听态。

![l8a-onchange-arm](figure:l8a-onchange-arm)

#### 第 122 步 把 seed 改成 `11` 回车，不要点运行

点 Anima T2T 的 seed 数字框，`Ctrl+A`，输入 `11`，回车。手别碰运行按钮。

你会看到：没点运行，× 自己变红自动排队，约 8 秒后出了一张种子 11 的新图，跑完停下。

![l8a-onchange-seed11](figure:l8a-onchange-seed11)

#### 第 123 步 点下拉箭头切回「运行」，改 `seed` 成 `23` 验证不再抢跑

点「运行 (更改时)」右边的小箭头，点「运行」，点空白处收起。把 seed 改成 `23`，回车，等 5 秒。

你会看到：按钮字样变回「运行」，改完 23 之后 × 保持灰色，什么都没排队。

![l8a-queue-mode-back](figure:l8a-queue-mode-back)

#### 第 124 步 点 T2T 标签页上的 × 关闭它，点「仍然关闭」

点顶栏 T2T 标签页右边的 ×，弹框里点「仍然关闭」。

你会看到：T2T 标签页关掉，原文件没动。

![l8a-t2t-closed](figure:l8a-t2t-closed)

## 记下来

#### 第 125 步 打开实验记录本，用「生成扫描」记下对比网格一行

打开实验记录本，在「生成扫描」里变量选 其它变量，取值填一行 `3 模型 × 4 种子对比网格`，点「生成扫描」。把这一行的 目的 写 `对比网格`，分辨率 填 `832 × 1248`，采样器 / 调度器 填 `er_sde / simple`，文件名或目录 填 `Anima/L8_grid`，结论 照看过的图写（Base 稳，Aesthetic 偏暖，Turbo 8 步草稿快）。

你会看到：表里多了一行，一个实验 ID。

![l8a-lab-log](figure:l8a-lab-log)

#### 第 126 步 再用「生成扫描」记下渐进放大循环一行

回到「生成扫描」，取值只填一行 `3 轮渐进放大循环 1280 / 1600 / 2000`，点「生成扫描」。这一行的 目的 写 `渐进放大循环`，分辨率 填 `1024 → 2000`，采样器 / 调度器 填 `euler / simple`，denoise 填 `0.35`，文件名或目录 填 `Anima/L8_loop_r`，结论 写 `前两轮细节递增，2000² 未挂 highres LoRA 发雾`。

你会看到：表里又多了一行，另一个实验 ID。

不对的话：两行合在同一次「生成扫描」里，检查结果报“同时改了 分辨率、采样器 / 调度器、denoise、其它变量”。网格和循环有多个参数列不同，分成两次生成就没了。

![l8a-lab-log-loop](figure:l8a-lab-log-loop)

#### 第 127 步 点「+ 今日基线」

往下滚到最下面，点「+ 今日基线」。照预填核对：模型 / LoRA 填 `base-v1.0`，采样器 / 调度器 填 `euler / simple`，cfg 填 `4`，steps 填 `30`，denoise 填 `1`。复盘 一栏写 `对比网格 → 渐进放大循环 → 文件名变量 → 队列模式`。

你会看到：「今日基线」表多了一行，检查结果是“37 行实验、8 条基线，记录合格。”做过 00-01 到 05-02 的学习者就是这个数。

不对的话：点完没看到。往下滚，「今日基线」表在实验表下面。

![l8a-baseline](figure:l8a-baseline)

到这里，对比网格、渐进放大循环、带参数的文件名和队列模式都过了一遍手。下一课把重绘也收成蓝图，从空画布拼出一条“文生图、放大、重绘”的成品流水线。

## 总结

你从空白画布搭了 `L8_grid`（3 模型 × 4 种子对比网格）：三支 K采样器 共用种子、步数、cfg、采样器和 Latent，用 通用 Primitive 驱动下拉框，用批量大小 4 当 4 个种子，两次 图像拼接 拼列、图像表格 铺行。然后在 L4 上另存出 `L8_loop`，绕过三个多余保存图像，把路线 B 改造成 3 轮渐进放大循环（1280²、1600²、2000²），每轮贴上 Round 1 / 2 / 3；给节点改短标题 `ks` / `up`，用文件名变量自动按参数分目录。最后在 T2T 上试了 Run 栏的 批次数量 与「运行 (更改时)」。

这一课碰到的名字：

| 名字 | 它是什么，起什么作用 | 在哪 |
|---|---|---|
| 批量当种子 | 空Latent图像 批量大小 填 N，一个种子一次出 N 张不同的噪声图；多支共用同一张 Latent 时，N 个种子在各列上对齐 | 空Latent图像 的 批量大小 |
| 通用 Primitive | 前端专有变形节点，自己没控件，接到下拉框上就变成那个下拉框，可以同时驱动多个节点 | 搜索 `PrimitiveNode` |
| 图像拼接 | 把一批图按索引逐张接到另一批的某一侧；模型 × 种子网格的“拼列” | 搜索 `ImageStitch` |
| 按比例设格尺寸 | 图像表格 把每张图硬缩进格子、不保宽高比，宽图必须配同比例格子 | 图像表格 的 单元格宽度 / 单元格高度（高级输入） |
| 开始循环 / 结束循环 | 把一段节点包成循环；开始循环 给出当前值和轮次，结束循环 收下一轮的值和要带出的结果 | 搜索 `StartLoop` / `EndLoop` |
| For 模式 | 开始循环 的 mode 选 For，从 start_iteration_index 数到 max_iteration、不含上界；simple 模式从 0 起 | 开始循环 的 mode |
| 格式化文本 | 同 Python 的 format，`{a}` 换成接在 a 口上的值；整数要先过它转成文字才能贴图 | 搜索 `StringFormat` |
| 文件名变量 | 保存图像 前缀里的 `%date:…%` 和 `%节点名.参数%`，提交时由前端替换；斜杠前是目录，最后一段是文件名开头 | 保存图像 的 文件名前缀 |
| 批次数量 | Run 栏左侧的数字框，填几就一次连续排几趟 | Run 栏 |
| 运行 (更改时) | 队列模式：先点一次运行启动监听，之后画布一有改动就自动再跑一趟 | Run 栏「运行」右边的下拉箭头 |

这一课加的节点。界面上显示的是中文名，搜索框里输的是英文类名（`缩放Latent（比例）` 来自 L4 原有节点，本课只改参数和标题，不另列）。前五个是第一次加；后面十四个 01-01 到 03-05 加过，这一课又加了一遍：

| 节点（搜索用的类名） | 值 |
|---|---|
| [图像拼接](/nodes/ImageStitch/)（`ImageStitch`），两个 | 方向 right、匹配图像尺寸 开；间距宽度 0 / 间距颜色 white 在「显示高级输入」里不动 |
| [开始循环](/nodes/StartLoop/)（`StartLoop`） | mode `For`、start_iteration_index `1`、max_iteration `4`、step `1`；initial_iteration_value ← Anima T2T 的 `latent` |
| [结束循环](/nodes/EndLoop/)（`EndLoop`） | accumulate 开；output_value ← 绘制文字覆盖，next_iteration_value ← K采样器 |
| [格式化文本](/nodes/StringFormat/)（`StringFormat`） | f_string `Round {a}`；a ← 开始循环 的 iteration_index |
| [通用 Primitive](/nodes/PrimitiveNode/)（`PrimitiveNode`） | 接 K采样器 的 采样器名称 后长出 `sampler_name` 下拉（重开存档时显示 `value`），选 `er_sde` |
| [UNet加载器](/nodes/UNETLoader/)（`UNETLoader`），两个 | `anima-base-v1.0.safetensors` / `anima-aesthetic-v1.1.safetensors` |
| [加载CLIP](/nodes/CLIPLoader/)（`CLIPLoader`） | `qwen_3_06b_base.safetensors` / `stable_diffusion` |
| [加载VAE](/nodes/VAELoader/)（`VAELoader`） | `qwen_image_vae.safetensors` |
| [LoRA加载器（仅模型）](/nodes/LoraLoaderModelOnly/)（`LoraLoaderModelOnly`） | `anima-turbo-lora-v0.2.safetensors`，模型强度 1.00 |
| [CLIP文本编码](/nodes/CLIPTextEncode/)（`CLIPTextEncode`），两个 | Positive 模板 A、Negative 官方负向 |
| [空Latent图像](/nodes/EmptyLatentImage/)（`EmptyLatentImage`） | 832 × 1248、批量大小 4 |
| [K采样器](/nodes/KSampler/)（`KSampler`），三个 | 种子 42 / 步数 30 / cfg 4 / er_sde / simple / 降噪 1 共享；Turbo 支 步数 8、cfg 1 单独填 |
| [VAE解码](/nodes/VAEDecode/)（`VAEDecode`），三个 | samples ← 各支 K采样器，vae ← 加载VAE |
| [VAE解码（分块）](/nodes/VAEDecodeTiled/)（`VAEDecodeTiled`） | 默认 512 / 64；在循环体里每轮把 Latent 解成图 |
| [绘制文字覆盖](/nodes/TextOverlay/)（`TextOverlay`），四个 | 字体大小 5.5、位置 top、对齐 left、描边 开；网格三支写模型名，循环里文字接 格式化文本 |
| [图像表格](/nodes/ImageGrid/)（`ImageGrid`），两个 | 网格：列数 1、2048 × 1024、间距 4；循环：列数 3、512 × 512、间距 4 |
| [整数](/nodes/PrimitiveInt/)（`PrimitiveInt`），两个 | 数值 42（种子）、30（步数） |
| [浮点数](/nodes/PrimitiveFloat/)（`PrimitiveFloat`） | 值 4（cfg） |
| [保存图像](/nodes/SaveImage/)（`SaveImage`），三个 | `Anima/L8_grid`、`Anima/L8_loop_r`、`Anima/L8_loop` |

[连接](/nodes/StringConcatenate/)（`StringConcatenate`，界面名 连接）也是拼字符串的节点：字符串A、字符串B 和 分隔符。它可以把提示词前缀与正文拼起来，或者把多段文字拼成文件名前缀。这一课用 `%…%` 变量就够了，没进步骤。

### 对比网格为什么这样搭

三个分支共用种子、步数、cfg、采样器和 Latent，只换模型，网格里的差别才全归到模型上。作者的 `anima_comparison.json` 还给三支各挂了 采样算法（AuraFlow） shift 3.0，那是为了和其它 flow 模型对齐；Anima 自带 3.0，挂不挂出图逐像素相同，这一课省掉了。

不同架构的模型也能放进同一张网格，前提是那一支自带自己的 加载CLIP 和 加载VAE：SDXL 有 SDXL 的文本编码器和 VAE，不能吃 Anima 的。Turbo 支的步数和 cfg 必须单独给：它蒸馏过，8 步、cfg 1 就出图，吃 30 步、cfg 4 会慢四倍还会过饱和。

### 循环的展开机理与等价做法

开始循环 和 结束循环 之间的节点是循环体。点运行时，ComfyUI 把循环体复制 N 份串起来：第一轮吃 `initial_iteration_value`，加工完从 `next_iteration_value` 交出 Latent，第二轮当成 `current_iteration_value` 再加工，直到 `iteration_index` 数到 `max_iteration` 前一个。三轮出的三张图，和手搭三对 缩放Latent（比例） + K采样器 逐像素相同。

两三轮的话，手搭串联一眼看得懂；循环省的是反复复制粘贴，轮数常变时只改 `max_iteration` 一个数。循环体里不能直接接 保存图像 这类输出节点，服务端校验会报 `loop_escape`；要每轮出图，把结果接到 结束循环 的 `output_value` 并打开 `accumulate`，在循环外存。

### 文件名变量的真实匹配顺序

前端在提交前把前缀里的 `%…%` 换掉：`%date:yyyy-MM-dd%` 换成当天日期；`%节点名.参数%` **先按英文类名匹配，找不到才按节点标题匹配，且只查顶层画布**（子图里的节点查不到，命中多个取第一个）。所以画布上只有一个 K采样器 时写 `%KSampler.denoise%` 也能生效，有多个同类节点时就得改独一无二的短标题。参数名必须写英文真名（`denoise`、`scale_by`），不写中文控件名。

服务端自己也认几个变量：`%year%`、`%month%`、`%day%` 这些时间和 `%width%`、`%height%`。要更复杂的拼法，用 格式化文本 或 连接 拼好再连到 保存图像 的 文件名前缀 上。

### 按时期选自动化

| 时期 | 做法 |
|---|---|
| 调参期 | 队列模式「运行 (更改时)」，配合 保存图像 文件名带参数变量，调完切回「运行」 |
| 批量期 | Run 栏「批次数量」配种子「随机值」，或 空Latent图像 批量大小 填 N 一次采样 |
| 迭代期 | 开始循环 / 结束循环 做渐进放大或重绘循环；轮数固定在两三轮就直接手搭串联 |
| 复用期 | 把成熟流程收成子图、发布到节点库当蓝图（下一课） |

## 页尾速查

### 这一课的固定值

下表是起点值，出过图、看过结果再改。

| 参数 | 取值 | 说明 |
|---|---|---|
| 对比网格 | 新建空白工作流，另存 `L8_grid` | 25 个节点；一趟约 3 分 45 秒，出 `Anima/L8_grid_00001_.png`（2048 × 4108） |
| 三个模型 | UNet加载器 `anima-base-v1.0` / `anima-aesthetic-v1.1`；LoRA加载器（仅模型） `anima-turbo-lora-v0.2` 强度 1.0 接在 Base 后 | CLIP `qwen_3_06b_base` / `stable_diffusion`，VAE `qwen_image_vae` |
| 空Latent图像 | 832 × 1248、批量大小 4 | 批量当种子 |
| 共享控件 | 整数 42（种子）、整数 30（步数）、浮点数 4（cfg）、Primitive `er_sde`（采样器名称） | 调度器 simple、降噪 1 默认；Turbo 支 步数 8、cfg 1 单独填 |
| 绘制文字覆盖（网格） | 文字 `Base` / `Aesthetic` / `Turbo LoRA`，字体大小 5.5 | 位置 top、对齐 left、描边 开默认 |
| 图像拼接 | 两个，方向 right、匹配图像尺寸 开 | 按索引逐张横拼成 4 张 2496 × 1248 |
| 图像表格（网格） | 列数 1、单元格宽度 2048、单元格高度 1024、间距 4 | 格子 2:1 才不压扁 |
| 渐进放大循环 | 03-04 课尾的 L4 另存 `L8_loop`，`Ctrl+B` 绕过 `Anima/T2T`、`Anima/L4_A`、`Anima/L4_C` 三个 保存图像 | 一趟约 5 分钟，出 1280² / 1600² / 2000² 三张单图加 1544 × 512 拼图 |
| 开始循环 | mode `For`、start_iteration_index `1`、max_iteration `4`、step `1` | 从 1 数到 4 不含 4，跑 1 / 2 / 3 三轮 |
| 路线 B 参数 | 缩放Latent（比例） bislerp / `1.25`；K采样器 种子 42 固定值 / 30 / 4 / euler / simple / 降噪 `0.35` | 三轮 1024 → 1280 → 1600 → 2000 |
| 循环体输出 | VAE解码（分块） 默认 512 / 64 → 绘制文字覆盖（5.5）；格式化文本 `Round {a}` 接 文字 | 结束循环 accumulate 开 |
| 循环前缀 | `Anima/L8_loop_r`（三张单图）/ `Anima/L8_loop`（拼图，列数 3、512 × 512、间距 4） | 课尾复原成 `Anima/L8_loop_r` |
| 文件名变量 | 节点标题 `ks` / `up`；前缀 `Anima/L8_hires_%date:yyyy-MM-dd%_d%ks.denoise%_s%up.scale_by%/img` | 两组 `d0.35_s1.25` / `d0.4_s1.5`，max_iteration 临时改 `2` 只跑一轮，45 / 73 秒 |
| 队列演示 | T2T 拨开 Turbo；批次数量 `2` 配种子「随机值」；改回「固定值」后「运行 (更改时)」先点一次再改 seed `11`，用完切回「运行」 | 每张 5 到 8 秒；T2T 不保存关掉 |
| 今日基线 | `base-v1.0`、euler / simple、4、30、1 | 复盘写四段 |

三版本完整基线见[三版本参数基线](/resources/param-baseline/)。

### 常见问题

| 现象 | 原因 / 处理 | 回到 |
|---|---|---|
| 节点和课文里的图画得不一样 | 你看到的是传统画布节点。回[准备课第 2 步起](/lessons/00-01-setup/#第-2-步-点左下角的设置)把 Nodes 2.0 打开（设置里的 Modern Node Design 开关），再刷新页面 | 准备课第 2 步 |
| 搜 `PrimitiveNode` 搜不到中文 | 它在搜索框里叫「Primitive」，分类是 utilities / primitive。输英文类名 `PrimitiveNode`，第一条就是 | 第 17 步 |
| 整数 或 字符串 连不到 采样器名称 上 | 它们驱动不了下拉框（核心 字符串 节点会被类型校验拒绝）。采样器名称要用 通用 Primitive | 第 26 步 |
| Primitive 连完第一支后没有圆点了 | 它的圆点变成了 COMBO，还在右边；用 `Ctrl+Shift+V` 贴第二、三支时会自动带着线，手动连也直接拖同一个 COMBO 圆点 | 第 26 / 34 步 |
| 点运行报错说缺少 clip | Positive 或 Negative 忘了接 加载CLIP。把 加载CLIP 的黄色圆点连到两个节点的 clip | 第 11 / 13 步 |
| 网格的行列反了 | 图像拼接 方向要是 right（拼列），图像表格 列数 要是 1（一列四行）。检查 方向 和 列数 | 第 43 / 49 步 |
| 网格每行被压成一个方块 | 图像表格 的 单元格宽度 / 单元格高度 还是默认 256 × 256，宽条被硬缩进正方形。点「显示高级输入」改成 2048 × 1024 | 第 50–51 步 |
| 某一列的图明显不同、慢了四倍 | Turbo 支还接着共享的 30 步 / cfg 4。拔掉它 步数 和 cfg 上的线，填 8 和 1 | 第 39–41 步 |
| 网格里三列同一行的构图对不上 | 三支 K采样器 没吃同一张 Latent，或者种子没共用。检查 空Latent图像 和 种子 的线是不是三支都接着 | 第 22–23 / 34 步 |
| 打开 L4 后点不到要绕过的 保存图像 | 路线 A 那排在顶栏之上，T2T 的标题被压着。在空白处按住左键往下拖画布 | 第 61 步 |
| 每趟都多出 L4_A、L4_C 的图 | 没清场就运行：三个 保存图像 没绕过。各点标题栏按 `Ctrl+B`，看到 Bypassed 角标 | 第 63–65 步 |
| 点「运行」报错，说循环没闭合（`loop_escape`） | 保存图像 接在了循环体里面。把它挪到 结束循环 的 outputs 后面 | 第 83 / 87 步 |
| 循环跑完只有一张图 | 结束循环 的 accumulate 关着。点开，outputs 才带出三轮的全部 | 第 86 步 |
| 图上贴的是 Round 0 / 1 / 2 | 开始循环 的 mode 是 simple，轮次从 0 起。切到 For，start_iteration_index 填 1 | 第 70–71 步 |
| 循环只跑了两轮 | For 模式不含 max_iteration。要三轮就 start 1、max 4 | 第 71 步 |
| iteration_index 连不到 绘制文字覆盖 的 文字 上 | 整数不能直接接文字口。中间放 格式化文本，f_string 写 `Round {a}` | 第 77–79 步 |
| 循环第二轮是纯噪声 | next_iteration_value 没接回 K采样器 的 Latent，或者接成了解码后的图。它要接 Latent；K采样器 的 降噪 要小于 1 | 第 85 / 68 步 |
| 第三轮 2000² 解码时报显存不够 | 循环体里用的是整图 VAE解码。换成 VAE解码（分块） | 第 74 步 |
| 文件名变量没生效，目录名里带着 `%` | 只有界面里点运行才由前端替换；检查是不是写成了中文控件名「降噪」而不是 `denoise`，或者节点在子图里面 | 第 100 步 |
| 两组参数的图进了同一个目录 | 节点标题没改，或者画布上有两个同类节点没改短标题。前端先按英文类名匹配、找到第一个就算，改唯一短标题 `ks` / `up` | 第 98–99 步 |
| 前缀写成了 `…/` 结尾，文件名只剩序号 | 最后一段是文件名开头，只在末尾加斜杠不算。末尾补一段 `img` | 第 100 步 |
| 「运行 (更改时)」一开就停不下来 | 种子还在「随机值」，每跑完一趟种子就变，它就不停重跑。先把种子改回「固定值」 | 第 119 步 |
| 选了「运行 (更改时)」后改参数没反应 | 它要先点一次蓝色「运行 (更改时)」按钮跑完一趟，才开始盯改动 | 第 121 步 |
| 改一个数就自己跑一趟，来不及 | 「运行 (更改时)」用完没切回「运行」。点按钮右边的箭头切回去 | 第 123 步 |
| 批次数量 点一下小箭头从 1 变成 2、4、8 | 小箭头是翻倍 / 减半，不是加一。直接点进框输数字 | 第 115 步 |
| 「检查结果」报“同时改了 分辨率、采样器 / 调度器、denoise、其它变量” | 网格和循环两行放在了同一次扫描里。一次扫描只改一个变量，分两次生成 | 第 126 步 |
| 「+ 今日基线」点完没看到 | 往下滚，「今日基线」表在实验表下面 | 第 127 步 |
