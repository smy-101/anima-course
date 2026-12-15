---
title: L4 · 把图做到 2048²
stage: 3
order: 5
summary: "学完你能在 03-04 的 L4 上另存一份、接第二段把图放大到 2048²，做过锐化、裁切和分块放大，说得出它们各自管什么。"
levels: [L4]
days: [9]
promptTrack: false
prerequisites:
  - 03-04-l4-upscale
nodes:
  - LatentUpscale
  - LoraLoaderModelOnly
  - KSampler
  - VAEDecodeTiled
  - SaveImage
  - ImageSharpen
  - ImageCropV2
  - UltimateSDUpscale
tags: []
deliverable: "一张 2048²（两段放大，和课文里那张一样）、一张不挂 highres LoRA 的 2048²、一张锐化 alpha 0.4 的 2048²、一张 2048 × 1152 的裁切、一张分块放大的 2048²。"
acceptance:
  - 在 L4 上另存出 L4_2048，路线 B 后面接的第二段出了一张 2048²，和课文里那张一样
  - 同 seed 出过一张不挂 highres LoRA 的 2048²，说得出差在哪
  - 做过轻度锐化（alpha 0.4）并与未锐化并排看过
  - 用 图像裁剪 裁出过一张 2048 × 1152
  - 用 Ultimate SD Upscale 出过一张 2048²，接缝不明显；知道 tile_padding 和 denoise 各管什么
  - 知道脸 / 手问题要在放大之前解决，并能说出原因
figures:
  - id: l4-canvas-opened
    src: ../../assets/figures/l4-canvas-opened.webp
    caption: "整幅画布：从侧栏「工作流」打开的 L4，还是 03-04 存下时的样子。「工作流」面板开着，Anima T2T 整个在它后面，只看得见从面板右边出来的几条线；路线 A 那排在窗口顶上只露半截；路线 B 的 K采样器 在中间，右边那个 Anima/L4_B 的 保存图像 一半在右侧面板后面"
  - id: l4-tab-l4-2048
    src: ../../assets/figures/l4-tab-l4-2048.webp
    caption: "顶栏和侧栏「工作流」面板：多出一个叫 L4_2048 的标签页（框出），L4 的标签页还在；面板列表里 L4 和 L4_2048 都在"
  - id: l4-ksampler-b-checked
    src: ../../assets/figures/l4-ksampler-b-checked.webp
    caption: "路线 B 的 K采样器 近景：种子框右边是铅笔图标，六栏从上到下 42、30、4.0、euler、simple、0.40"
  - id: l4-canvas-panel-closed
    src: ../../assets/figures/l4-canvas-panel-closed.webp
    caption: "整幅画布：「工作流」面板已收起，画布从左边图标栏旁边开始，Anima T2T 整个露出来，右边六个圆点 图像、latent、model、positive、negative、VAE 看得清"
  - id: l4-search-latent-size
    src: ../../assets/figures/l4-search-latent-size.webp
    caption: "加节点搜索框：输入 LatentUpscale 之后第一条叫 缩放Latent（框出），下面 模型 / Latent；第二条才是 03-04 用过的 缩放Latent（比例）"
  - id: l4-latent-size-placed
    src: ../../assets/figures/l4-latent-size-placed.webp
    caption: "放到路线 B 的 K采样器 右边的 缩放Latent：左边一个 Latent 圆点，中间四栏 缩放算法 nearest-exact、宽度 512、高度 512、裁剪 disabled，右边一个 Latent 圆点"
  - id: l4-link-ksampler-latent-size
    src: ../../assets/figures/l4-link-ksampler-latent-size.webp
    caption: "路线 B 的 K采样器 右边的「Latent」圆点（编号 1）连到 缩放Latent 左边的「Latent」圆点（编号 2）"
  - id: l4-latent-size-method
    src: ../../assets/figures/l4-latent-size-method.webp
    caption: "缩放Latent 近景：缩放算法 的下拉里五项 nearest-exact、bilinear、area、bicubic、bislerp，鼠标停在 bislerp 上（框出）"
  - id: l4-latent-size-width
    src: ../../assets/figures/l4-latent-size-width.webp
    caption: "缩放Latent 近景：宽度 已改成 2048（框出），缩放算法 bislerp，高度 还是 512"
  - id: l4-latent-size-height
    src: ../../assets/figures/l4-latent-size-height.webp
    caption: "缩放Latent 近景：高度 已改成 2048（框出）；四栏 bislerp、2048、2048、disabled"
  - id: l4-search-lora
    src: ../../assets/figures/l4-search-lora.webp
    caption: "加节点搜索框：输入 LoraLoaderModelOnly 之后只有一条，LoRA加载器（仅模型）（框出），下面 模型 / 加载器"
  - id: l4-lora-placed
    src: ../../assets/figures/l4-lora-placed.webp
    caption: "放到 缩放Latent 下面的 LoRA加载器（仅模型）：左右各一个薰衣草色的「模型」圆点，中间两栏 LoRA名称 Maya-A1_v1.safetensors、模型强度 1.00"
  - id: l4-lora-name
    src: ../../assets/figures/l4-lora-name.webp
    caption: "LoRA加载器 近景：LoRA名称 的下拉展开，鼠标停在 anima-highres-aesthetic-boost.safetensors 上（框出）；列表里四项 Maya-A1_v1.safetensors、anima-greg-rutkowski-style.safetensors、anima-highres-aesthetic-boost.safetensors、anima-turbo-lora-v0.2.safetensors"
  - id: l4-link-model-lora
    src: ../../assets/figures/l4-link-model-lora.webp
    caption: "Anima T2T 右边第三个圆点 model（编号 1）连到 LoRA加载器 左边的「模型」圆点（编号 2）"
  - id: l4-search-ksampler-3
    src: ../../assets/figures/l4-search-ksampler-3.webp
    caption: "加节点搜索框：输入 KSampler 之后第一条 K采样器（框出），下面 模型 / 采样"
  - id: l4-ksampler-3-placed
    src: ../../assets/figures/l4-ksampler-3-placed.webp
    caption: "放到 缩放Latent 右边的 K采样器：和路线 B 那个长得一样，种子 0、步数 20、cfg 8.0、降噪 1.00，还没有连线"
  - id: l4-link-latent-size-ksampler
    src: ../../assets/figures/l4-link-latent-size-ksampler.webp
    caption: "缩放Latent 右边的「Latent」圆点（编号 1）连到 K采样器 左边的「Latent图像」圆点（编号 2）"
  - id: l4-link-lora-ksampler
    src: ../../assets/figures/l4-link-lora-ksampler.webp
    caption: "LoRA加载器 右边的「模型」圆点（编号 1）连到 K采样器 左边的「模型」圆点（编号 2）"
  - id: l4-link-positive-3
    src: ../../assets/figures/l4-link-positive-3.webp
    caption: "Anima T2T 右边第四个圆点 positive（编号 1）连到 K采样器 左边的「正面条件」圆点（编号 2）"
  - id: l4-link-negative-3
    src: ../../assets/figures/l4-link-negative-3.webp
    caption: "Anima T2T 右边第五个圆点 negative（编号 1）连到 K采样器 左边的「负面条件」圆点（编号 2）；K采样器 左边四个圆点都接着线"
  - id: l4-ksampler-3-params
    src: ../../assets/figures/l4-ksampler-3-params.webp
    caption: "第二段的 K采样器 近景：种子框右边的按钮是铅笔图标，六栏从上到下 42、25、4.0、euler、simple、0.30"
  - id: l4-search-decode-tiled
    src: ../../assets/figures/l4-search-decode-tiled.webp
    caption: "加节点搜索框：输入 VAEDecodeTiled 之后第一条 VAE解码（分块）（框出），下面 模型 / Latent；第二条是 VAE编码（分块）"
  - id: l4-decode-tiled-placed
    src: ../../assets/figures/l4-decode-tiled-placed.webp
    caption: "放到 Anima/L4_B 的 保存图像 下面的 VAE解码（分块）：左边 Latent、vae 两个圆点，右边一个 图像 圆点，底部一个「显示高级输入」按钮"
  - id: l4-decode-tiled-advanced
    src: ../../assets/figures/l4-decode-tiled-advanced.webp
    caption: "VAE解码（分块） 点了「显示高级输入」之后的样子：多出四栏 分块尺寸 512、重叠 64、时间尺寸 64、时间重叠 8，按钮变成「隐藏高级输入」。这一课不点它，四个数用默认"
  - id: l4-link-ksampler-decode-tiled
    src: ../../assets/figures/l4-link-ksampler-decode-tiled.webp
    caption: "第二段的 K采样器 右边的「Latent」圆点连到 VAE解码（分块） 左边的「Latent」圆点"
  - id: l4-link-vae-decode-tiled
    src: ../../assets/figures/l4-link-vae-decode-tiled.webp
    caption: "Anima T2T 右边最下面的圆点 VAE（编号 1）连到 VAE解码（分块） 左边的「vae」圆点（编号 2）"
  - id: l4-search-save-2048
    src: ../../assets/figures/l4-search-save-2048.webp
    caption: "加节点搜索框：输入 SaveImage 之后第一条 保存图像（框出），下面 保存图像（高级）、保存图像（网络接口）等"
  - id: l4-save-2048-placed
    src: ../../assets/figures/l4-save-2048-placed.webp
    caption: "放到 VAE解码（分块） 下面的 保存图像：左边「图片」输入圆点空着，文件名前缀 一栏还是默认值"
  - id: l4-link-decode-tiled-save
    src: ../../assets/figures/l4-link-decode-tiled-save.webp
    caption: "VAE解码（分块） 右边的「图像」圆点连到 保存图像 左边的「图片」圆点"
  - id: l4-prefix-2048
    src: ../../assets/figures/l4-prefix-2048.webp
    caption: "保存图像 近景：文件名前缀 已改成 Anima/L4_2048（框出）"
  - id: l4-canvas-two-stage
    src: ../../assets/figures/l4-canvas-two-stage.webp
    caption: "整幅画布：第二段接完的样子。缩放Latent、LoRA加载器（仅模型） 在路线 B 的 K采样器 右边和下面，K采样器、VAE解码（分块）、保存图像 往右排成一排，Anima T2T 的 model、positive、negative、VAE 四条线拉过来"
  - id: l4-running-first
    src: ../../assets/figures/l4-running-first.webp
    caption: "运行中：「运行」旁边的 × 是红色（取消），「1 个活动任务」；第一次运行 Anima T2T 带蓝框、顶上一条细进度条，接着进度条轮流出现在三个 K采样器 上，队列浮层「全部: N%」一直在走"
  - id: l4-two-stage
    src: ../../assets/figures/l4-two-stage.webp
    caption: "照课文做出来的第二段，实际出的图：2048 × 2048。和路线 B 同一个构图，头发丝、樱花瓣、衣褶的细节多了一层，脸没变"
  - id: l4-lora-bypassed
    src: ../../assets/figures/l4-lora-bypassed.webp
    caption: "LoRA加载器 近景：按 Ctrl+B 之后节点暗了一半，标题右边多出英文角标 Bypassed（框出）"
  - id: l4-prefix-nolora
    src: ../../assets/figures/l4-prefix-nolora.webp
    caption: "保存图像 近景：文件名前缀 已改成 Anima/L4_nolora（框出）"
  - id: l4-running-nolora
    src: ../../assets/figures/l4-running-nolora.webp
    caption: "运行中：「1 个活动任务」，进度条只在第二段那个 K采样器 顶上，Anima T2T 和路线 B、C 的 K采样器 上都没有"
  - id: l4-lora-2048
    src: ../../assets/figures/l4-lora-2048.webp
    caption: "同一个种子 2048² 两格并排：左不挂 highres LoRA（Anima/L4_nolora），右挂 anima-highres-aesthetic-boost 1.0（Anima/L4_2048）。构图一模一样，右边头发高光和花瓣的纹理密一点"
  - id: l4-lora-restored
    src: ../../assets/figures/l4-lora-restored.webp
    caption: "LoRA加载器 近景：再按一次 Ctrl+B 之后角标没了，节点不透明了；LoRA名称 还是 anima-highres-aesthetic-boost.safetensors"
  - id: l4-prefix-2048-again
    src: ../../assets/figures/l4-prefix-2048-again.webp
    caption: "保存图像 近景：文件名前缀 改回 Anima/L4_2048（框出）"
  - id: l4-running-lora-back
    src: ../../assets/figures/l4-running-lora-back.webp
    caption: "运行中：进度条又只在第二段那个 K采样器 顶上，和上一次一样两分钟左右"
  - id: l4-2048-again
    src: ../../assets/figures/l4-2048-again.webp
    caption: "保存图像 近景：跑完以后预览换回挂 LoRA 的那张，和第 31 步看到的一样；输出目录里多了一张 L4_2048_00002_.png"
  - id: l4-search-sharpen
    src: ../../assets/figures/l4-search-sharpen.webp
    caption: "加节点搜索框：输入 ImageSharpen 之后节点的结果只有一条，锐化图像/蒙版（框出），下面 图像 / 滤镜；再往下的「让 Agent 查找并安装它」是另一类入口，这一课不用"
  - id: l4-sharpen-placed
    src: ../../assets/figures/l4-sharpen-placed.webp
    caption: "放到第二段的 K采样器 下面的 锐化图像/蒙版：左边「图像」输入圆点、右边「已锐化」输出圆点，底部一个「显示高级输入」按钮，三个参数藏着"
  - id: l4-link-decode-sharpen
    src: ../../assets/figures/l4-link-decode-sharpen.webp
    caption: "VAE解码（分块） 右边的「图像」圆点（编号 1）连到 锐化图像/蒙版 左边的「图像」圆点（编号 2）"
  - id: l4-link-sharpen-save
    src: ../../assets/figures/l4-link-sharpen-save.webp
    caption: "把 锐化图像/蒙版 右边的「已锐化」圆点拖到 保存图像 左边接着线的「图片」圆点上松手（编号 1 → 2）：原来从 VAE解码（分块） 直接过来的那条线没了，换成经过 锐化图像/蒙版 的"
  - id: l4-sharpen-advanced
    src: ../../assets/figures/l4-sharpen-advanced.webp
    caption: "锐化图像/蒙版 点了「显示高级输入」之后：多出三栏 锐化半径 1、Sigma 1.00、alpha 1.00，按钮变成「隐藏高级输入」"
  - id: l4-sharpen-alpha
    src: ../../assets/figures/l4-sharpen-alpha.webp
    caption: "锐化图像/蒙版 近景：alpha 已改成 0.40（框出），锐化半径 1、Sigma 1.00 不动"
  - id: l4-prefix-sharpen
    src: ../../assets/figures/l4-prefix-sharpen.webp
    caption: "保存图像 近景：文件名前缀 已改成 Anima/L4_sharpen（框出）"
  - id: l4-running-sharpen
    src: ../../assets/figures/l4-running-sharpen.webp
    caption: "运行中：× 红了一下，「1 个活动任务」；没有 K采样器 带进度条，一两秒就变回灰色"
  - id: l4-sharpen
    src: ../../assets/figures/l4-sharpen.webp
    caption: "放大后收尾：左未锐化、右 锐化图像/蒙版 alpha 0.4，脸部局部并排。线条变实、发丝根根分明，边缘没有一圈亮边"
  - id: l4-search-crop
    src: ../../assets/figures/l4-search-crop.webp
    caption: "加节点搜索框：输入 ImageCropV2 之后第一条 图像裁剪（框出），下面 基础 图像 / 变换；第二条是 按遮罩裁剪图像"
  - id: l4-crop-placed
    src: ../../assets/figures/l4-crop-placed.webp
    caption: "放到 缩放Latent（比例） 下面的 图像裁剪：比别的节点大一圈，面板上一行「未连接输入图像」、比例 自定义、X 0、Y 0、宽度 512、高度 512，每个数带加减号"
  - id: l4-link-sharpen-crop
    src: ../../assets/figures/l4-link-sharpen-crop.webp
    caption: "锐化图像/蒙版 右边的「已锐化」圆点（编号 1）连到 图像裁剪 左边的「图像」圆点（编号 2）；连上了面板还是写着「未连接输入图像」，正常"
  - id: l4-crop-params
    src: ../../assets/figures/l4-crop-params.webp
    caption: "图像裁剪 面板近景：比例 自定义不动，X 0、Y 448、宽度 2048、高度 1152（框出）"
  - id: l4-search-save-crop
    src: ../../assets/figures/l4-search-save-crop.webp
    caption: "加节点搜索框：输入 SaveImage 之后第一条 保存图像（框出）"
  - id: l4-save-crop-placed
    src: ../../assets/figures/l4-save-crop-placed.webp
    caption: "放到 图像裁剪 下面的 保存图像：左边「图片」输入圆点空着，文件名前缀 还是默认值"
  - id: l4-link-crop-save
    src: ../../assets/figures/l4-link-crop-save.webp
    caption: "图像裁剪 右边的「图像」圆点连到 保存图像 左边的「图片」圆点"
  - id: l4-prefix-crop
    src: ../../assets/figures/l4-prefix-crop.webp
    caption: "保存图像 近景：文件名前缀 已改成 Anima/L4_crop（框出）"
  - id: l4-canvas-post
    src: ../../assets/figures/l4-canvas-post.webp
    caption: "整幅画布：锐化、裁切接完的样子。锐化图像/蒙版 插在 VAE解码（分块） 和 保存图像 之间，图像裁剪 和它的 保存图像 在 缩放Latent（比例） 下面一列"
  - id: l4-running-crop
    src: ../../assets/figures/l4-running-crop.webp
    caption: "运行中：× 红了一下，「1 个活动任务」，没有进度条"
  - id: l4-crop-result
    src: ../../assets/figures/l4-crop-result.webp
    caption: "照课文裁出来的图：2048 × 1152，脸还在正中，上下各裁掉四分之一"
  - id: l4-canvas-dragged-down
    src: ../../assets/figures/l4-canvas-dragged-down.webp
    caption: "整幅画布：画布往下拖过之后，路线 A 那排从窗口顶上露出来，加载放大模型 在最左边；下面的节点跟着往下挪"
  - id: l4-search-usdu
    src: ../../assets/figures/l4-search-usdu.webp
    caption: "加节点搜索框：输入 UltimateSDUpscale 之后第一条 Ultimate SD Upscale（框出，后面标着 comfyui_ultimatesdupscale 图像 / 放大）；第二条 Ultimate SD Upscale (No Upscale)、第三条 Ultimate SD Upscale (Custom Sample)"
  - id: l4-usdu-placed
    src: ../../assets/figures/l4-usdu-placed.webp
    caption: "放到 Anima T2T 下面的 Ultimate SD Upscale：一个高节点，左边六个输入圆点 image、model、positive、negative、vae、upscale_model，右边一个 图像 圆点，下面二十来栏英文控件，从 upscale_by 2.00 到 batch_size 1"
  - id: l4-link-image-usdu
    src: ../../assets/figures/l4-link-image-usdu.webp
    caption: "Anima T2T 右边第一个圆点「图像」（编号 1）再拖一条出来，连到 Ultimate SD Upscale 左边的「image」圆点（编号 2）；图像 圆点上原来那条线还在"
  - id: l4-link-model-usdu
    src: ../../assets/figures/l4-link-model-usdu.webp
    caption: "Anima T2T 右边第三个圆点 model（编号 1）再拖一条，连到 Ultimate SD Upscale 左边的「model」圆点（编号 2）"
  - id: l4-link-positive-usdu
    src: ../../assets/figures/l4-link-positive-usdu.webp
    caption: "Anima T2T 右边第四个圆点 positive（编号 1）连到 Ultimate SD Upscale 左边的「positive」圆点（编号 2）"
  - id: l4-link-negative-usdu
    src: ../../assets/figures/l4-link-negative-usdu.webp
    caption: "Anima T2T 右边第五个圆点 negative（编号 1）连到 Ultimate SD Upscale 左边的「negative」圆点（编号 2）"
  - id: l4-link-vae-usdu
    src: ../../assets/figures/l4-link-vae-usdu.webp
    caption: "Anima T2T 右边最下面的圆点 VAE（编号 1）连到 Ultimate SD Upscale 左边的「vae」圆点（编号 2）"
  - id: l4-link-upscale-model-usdu
    src: ../../assets/figures/l4-link-upscale-model-usdu.webp
    caption: "加载放大模型 右边的「放大模型」圆点（编号 1）再拖一条，连到 Ultimate SD Upscale 左边的「upscale_model」圆点（编号 2）"
  - id: l4-usdu-params
    src: ../../assets/figures/l4-usdu-params.webp
    caption: "Ultimate SD Upscale 近景：seed 框右边的按钮是铅笔图标，upscale_by 2.00、seed 42、steps 20、cfg 4.0、sampler_name euler、scheduler simple、denoise 0.35、mode_type Chess、tile_width 1024、tile_height 1024（改过的六栏框出）；下面 mask_blur 8、tile_padding 32、seam_fix_mode None 等不动"
  - id: l4-search-save-tiled
    src: ../../assets/figures/l4-search-save-tiled.webp
    caption: "加节点搜索框：输入 SaveImage 之后第一条 保存图像（框出）"
  - id: l4-save-tiled-placed
    src: ../../assets/figures/l4-save-tiled-placed.webp
    caption: "放到 Ultimate SD Upscale 下面的 保存图像：左边「图片」输入圆点空着，文件名前缀 还是默认值"
  - id: l4-link-usdu-save
    src: ../../assets/figures/l4-link-usdu-save.webp
    caption: "Ultimate SD Upscale 右边的「图像」圆点连到 保存图像 左边的「图片」圆点"
  - id: l4-prefix-tiled
    src: ../../assets/figures/l4-prefix-tiled.webp
    caption: "保存图像 近景：文件名前缀 已改成 Anima/L4_tiled（框出）"
  - id: l4-canvas-tiled
    src: ../../assets/figures/l4-canvas-tiled.webp
    caption: "整幅画布：分块放大接完的样子。Ultimate SD Upscale 在 Anima T2T 下面，Anima T2T 的 图像、model、positive、negative、VAE 和 加载放大模型 的 放大模型 六条线接过来，保存图像 在它下面"
  - id: l4-running-tiled
    src: ../../assets/figures/l4-running-tiled.webp
    caption: "运行中：「1 个活动任务」，进度条在 Ultimate SD Upscale 顶上，一块走一轮"
  - id: l4-tiled
    src: ../../assets/figures/l4-tiled.webp
    caption: "分块放大出的 2048 × 2048：Ultimate SD Upscale 2×、tile 1024 × 1024、tile_padding 32、denoise 0.35、Chess。和两段放大那张同一个构图，块与块的交界处看不出线"
  - id: l4-lab-log-2048
    src: ../../assets/figures/l4-lab-log-2048.webp
    caption: "实验记录本：「生成扫描」变量 其它变量 生成的四行，和第二次「生成扫描」加的分块放大那一行（它 steps 20、denoise 0.35，和四行不同，记录本给了下一个实验 ID E004）。五行 目的 都是 放大到 2048²，分辨率 1024 → 2048，seed 42，cfg 4，denoise 0.3（分块放大那行 0.35），文件名或目录 Anima/L4_2048 ~ L4_tiled，其它变量 一列五行各不同，结论 一列五行手写"
  - id: l4-baseline-2048
    src: ../../assets/figures/l4-baseline-2048.webp
    caption: "实验记录本最下面的「今日基线」表：新的一行 模型 / LoRA base-v1.0、euler / simple、cfg 4、steps 30、denoise 1，复盘 一栏写着 2048² 那一句；检查结果没有蓝色提醒"
  - id: l4-highres-lora
    src: ../../assets/figures/l4-highres-lora.webp
    caption: "直接出 1536² 的同 seed 对照：左不挂、右挂 anima-highres-aesthetic-boost。不是这一课的做法，这一课的对比在 2048² 的第二段上做（正文里那张）"
    group: highres LoRA
transfers: true
sources:
  - badge: 社区
    url: https://huggingface.co/circlestone-labs/Anima/discussions/165
    note: "HF 讨论区 #165：单段 hires 上限约 1.5×，更大分两段"
  - badge: 作者
    url: https://civitai.com/models/2540444
    note: "Highres / Aesthetic Boost：1536 甚至 2048 不散架"
  - badge: 社区
    url: https://github.com/ssitu/ComfyUI_UltimateSDUpscale
    note: "UltimateSDUpscale：参数区间来自节点说明"
  - badge: 官方
    url: https://blog.comfy.org/p/upscaling-in-comfyui
    note: Comfy 官方博客《AI 放大完全手册》
  - badge: 社区
    url: https://note.com/hkmclab/n/ne39ca8184d79
    note: "HKMC_AILab：Hires.Fix + Refiner（非模型作者）"
  - badge: 源码
    url: https://github.com/comfyanonymous/ComfyUI/blob/master/comfy_extras/nodes_post_processing.py
    note: "ImageSharpen：2026-12-15 按本机 ComfyUI 0.49.0 / 前端 1.61.21 重拍第 40–72 步的图时核的：界面名 锐化图像/蒙版、输出口 已锐化、锐化半径 / Sigma / alpha 仍是高级输入；VAEDecodeTiled 的高级输入仍是 分块尺寸 512 / 重叠 64 / 时间尺寸 64 / 时间重叠 8"
verified: 2026-12-15
---

上一课的三条路线都受“单段不超过 1.5 倍”的限制：从 1024² 起，一步最多到 1536²，再大就烧图。想要 2048²，有两条正路。两段放大是把路线 B 再做一遍：先 1.5 倍到 1536²，再直接指定 2048² 采样一次。分块放大是把图切成 1024 的块，每块单独重绘，再拼回去。这一课在 03-04 存下的 L4 上另存一份来放大，放大后顺手做锐化和裁切。

## 另存一份来放大到 2048²

放大是在 03-04 的 L4 上接着做。L4 是那一课的成品，留着不动，先另存一份。

#### 第 1 步 点侧栏的「工作流」，点 L4

点侧栏的「工作流」，在列表里点 L4。

你会看到：画布上是 03-04 存下时的样子，标签页叫 L4。左边「工作流」面板开着，Anima T2T 整个在它后面，只看得见从面板右边出来的几条线；路线 A 那排在窗口顶上只露半截；路线 B 的 K采样器 在中间，右边那个 Anima/L4_B 的 保存图像 一半在右侧面板后面。

不对的话：找不到路线 B 的 K采样器。窗口比课文的小。在空白处滚轮向下滚两下，缩小画布（03-04 第 19 步）。

![l4-canvas-opened](figure:l4-canvas-opened)

#### 第 2 步 在 L4 的标签页上点右键，点「另存为」，输入 `L4_2048`

把鼠标放到顶栏 L4 那张标签页上，点右键，点「另存为」。输入框里预填着 L4 且已经全选，输入 `L4_2048`，点「确认」。

你会看到：多出一个叫 L4_2048 的标签页，L4 的标签页还在。

不对的话：按了 `Ctrl+S`，什么都没弹。存过的工作流上 `Ctrl+S` 是直接存回 L4。回到标签页上点右键，用「另存为」再来一次。

![l4-tab-l4-2048](figure:l4-tab-l4-2048)

和 03-02 从 L3 另存 L3_lora 是同一个做法：L4 留着是 03-04 的成品，这一课的东西全做在 L4_2048 上。

#### 第 3 步 看一眼路线 B 的 K采样器

看一眼路线 B 的 K采样器，就是接着 缩放Latent（比例） 的那个。

你会看到：种子框右边是铅笔图标，六栏从上到下 42、30、4.0、euler、simple、0.40。

不对的话：降噪 是 0.30 或 0.50。03-04 扫完没填回。点 降噪 的数字框，`Ctrl+A`，输入 `0.4`，回车（03-04 第 93 步）。

![l4-ksampler-b-checked](figure:l4-ksampler-b-checked)

#### 第 4 步 点「工作流」面板右上角的 ×，把面板收起来

点左侧「工作流」面板右上角的 ×。

你会看到：面板收起来，画布从左边图标栏旁边开始，Anima T2T 整个露出来，右边六个圆点 图像、latent、model、positive、negative、VAE 看得清。

![l4-canvas-panel-closed](figure:l4-canvas-panel-closed)

一会儿要从 Anima T2T 右边接四条线，它被面板压着就接不到。

## 第二段 指定尺寸再采样

第一段就是路线 B：K采样器 吐出来的 Latent 已经是 1536² 的。第二段把它直接放大到 2048²，再让一个 K采样器 在它上面跑一遍补细节。节点摆在路线 B 的 K采样器 右边那块空地。

#### 第 5 步 在路线 B 的 K采样器 右边的空白处双击，输入 `LatentUpscale`，回车

在路线 B 的 K采样器 右边的空白处双击，输入 `LatentUpscale`，回车。

你会看到：搜索框里第一条 缩放Latent，第二条才是 03-04 用过的 缩放Latent（比例）。回车后节点跟着鼠标走。

不对的话：加出来的是 缩放Latent（比例）。回车前鼠标挪进了搜索框，悬停到了第二行上。按 `Delete` 删掉，重新搜，输完字直接回车，鼠标别动。

![l4-search-latent-size](figure:l4-search-latent-size)

#### 第 6 步 把 缩放Latent 放到 K采样器 右边，点一下

把 缩放Latent 放到路线 B 的 K采样器 右边，点一下。

你会看到：左边一个 Latent 圆点，中间四栏 缩放算法 nearest-exact、宽度 512、高度 512、裁剪 disabled，右边一个 Latent 圆点。

不对的话：没地方放，或者放下去节点落在了右下角的小地图上。往右上放，或者先在空白处按住左键拖一下画布，把空地拖出来再放。

![l4-latent-size-placed](figure:l4-latent-size-placed)

这是指定尺寸的 缩放Latent，和 03-04 那个按比例放大的 缩放Latent（比例） 是两个节点。那个填倍率，这个直接填目标的宽度和高度。2048 ÷ 1536 ≈ 1.33，算倍率不如直接给尺寸。宽高要是 16 的倍数，2048 是。

#### 第 7 步 把 K采样器 的 Latent 连到 缩放Latent 的 Latent

从路线 B 的 K采样器 右边的「Latent」圆点按住左键，拖到 缩放Latent 左边的「Latent」圆点上松手。

你会看到：线连上了。节点上没有预览，Latent 要解码成像素才看得见。

![l4-link-ksampler-latent-size](figure:l4-link-ksampler-latent-size)

#### 第 8 步 点 缩放算法，选 `bislerp`

点 缩放Latent 的 缩放算法 下拉框，选 `bislerp`。

你会看到：缩放算法 一栏显示 bislerp。

![l4-latent-size-method](figure:l4-latent-size-method)

#### 第 9 步 点 宽度，`Ctrl+A`，输入 `2048`，回车

点 缩放Latent 的 宽度 数字框，`Ctrl+A`，输入 `2048`，回车。

你会看到：宽度 一栏显示 2048。

![l4-latent-size-width](figure:l4-latent-size-width)

#### 第 10 步 点 高度，`Ctrl+A`，输入 `2048`，回车

点 缩放Latent 的 高度 数字框，`Ctrl+A`，输入 `2048`，回车。

你会看到：四栏 bislerp、2048、2048、disabled。裁剪 一栏 disabled 不动。

![l4-latent-size-height](figure:l4-latent-size-height)

#### 第 11 步 在 缩放Latent 下面的空白处双击，输入 `LoraLoaderModelOnly`，回车

在 缩放Latent 下面的空白处双击，输入 `LoraLoaderModelOnly`，回车。

你会看到：搜索框里只有一条，LoRA加载器（仅模型）。回车后节点跟着鼠标走。

![l4-search-lora](figure:l4-search-lora)

#### 第 12 步 把 LoRA加载器 放到 缩放Latent 下面，点一下

把 LoRA加载器（仅模型） 放到 缩放Latent 下面，点一下。

你会看到：左右各一个薰衣草色的「模型」圆点，中间两栏 LoRA名称 Maya-A1_v1.safetensors、模型强度 1.00。03-02 用过它。

![l4-lora-placed](figure:l4-lora-placed)

#### 第 13 步 点 LoRA名称，选 `anima-highres-aesthetic-boost.safetensors`

点 LoRA加载器 的 LoRA名称 下拉框，选 `anima-highres-aesthetic-boost.safetensors`。模型强度 保持 1.00。

你会看到：LoRA名称 一栏显示 anima-highres-aesthetic-boost.safetensors。

不对的话：下拉里没有这个文件。它没放进 `models\loras\`，或者放完没按 `R`。在画布空白处点一下、按 `R`，再点开下拉。

![l4-lora-name](figure:l4-lora-name)

这是 highres LoRA，作者说明里它让 1536 甚至 2048（4 MP）不散架，强度 1.00 不动。美学提升较弱，看提示词。它挂在第二段的模型线上，第一段（路线 B）不挂。

#### 第 14 步 把 Anima T2T 的 model 连到 LoRA加载器 的 模型

从 Anima T2T 右边第三个圆点 model 按住左键，拖到 LoRA加载器 左边的「模型」圆点上松手。

你会看到：线连上了。model 圆点上原来去路线 B、C 的两条线还在。

![l4-link-model-lora](figure:l4-link-model-lora)

#### 第 15 步 在 缩放Latent 右边的空白处双击，输入 `KSampler`，回车

在 缩放Latent 右边的空白处双击，输入 `KSampler`，回车。

你会看到：搜索框里第一条 K采样器。回车后节点跟着鼠标走。

![l4-search-ksampler-3](figure:l4-search-ksampler-3)

#### 第 16 步 把 K采样器 放到 缩放Latent 右边，点一下

把 K采样器 放到 缩放Latent 右边，点一下。

你会看到：K采样器，和路线 B 那个长得一样，种子 0、步数 20、cfg 8.0、降噪 1.00，还没有连线。

![l4-ksampler-3-placed](figure:l4-ksampler-3-placed)

这是第二段的采样：在 2048² 的 Latent 上再跑一遍采样器补细节。降噪 取 0.3，比第一段（路线 B）的 0.4 还低。总像素已经超出模型的舒适区，调大构图会漂，调小只锐化线条、不出新细节。它和第一段共用 模型、正面条件、负面条件，模型 从 LoRA加载器 拿，另两样从 Anima T2T 的口拿。

#### 第 17 步 把 缩放Latent 的 Latent 连到 K采样器 的 Latent图像

从 缩放Latent 右边的「Latent」圆点拖到 K采样器 左边的「Latent图像」圆点上松手。

你会看到：线连上了。

![l4-link-latent-size-ksampler](figure:l4-link-latent-size-ksampler)

#### 第 18 步 把 LoRA加载器 的 模型 连到 K采样器 的 模型

从 LoRA加载器 右边的「模型」圆点拖到 K采样器 左边的「模型」圆点上松手。

你会看到：线连上了。

![l4-link-lora-ksampler](figure:l4-link-lora-ksampler)

#### 第 19 步 把 Anima T2T 的 positive 连到 正面条件

从 Anima T2T 右边的 positive 圆点拖到 K采样器 左边的「正面条件」圆点上松手。

你会看到：线连上了。

![l4-link-positive-3](figure:l4-link-positive-3)

#### 第 20 步 把 negative 连到 负面条件

从 Anima T2T 右边的 negative 圆点拖到 K采样器 左边的「负面条件」圆点上松手。

你会看到：线连上了。K采样器 左边四个圆点都接着线。

![l4-link-negative-3](figure:l4-link-negative-3)

#### 第 21 步 填 K采样器 的参数

点 K采样器 种子框右边的按钮，在小面板里点「固定值」，按 `Esc` 关掉面板。然后照着图填：种子 `42`、步数 `25`、cfg `4`、降噪 `0.3`。采样器名称 euler、调度器 simple 不动。数字框点一下直接输，回车确认。

你会看到：六栏从上到下是 42、25、4.0、euler、simple、0.30，种子框右边的按钮是铅笔图标。

不对的话：种子框右边的按钮是「随机值」的样子。点它，选「固定值」，再按 `Esc`。

不对的话：步数是 20、cfg 是 8.0。刚加的 K采样器 默认就是这样，这两栏要自己填。

![l4-ksampler-3-params](figure:l4-ksampler-3-params)

#### 第 22 步 在 Anima/L4_B 的 保存图像 下面的空白处双击，输入 `VAEDecodeTiled`，回车

在 Anima/L4_B 的 保存图像 下面的空白处双击，输入 `VAEDecodeTiled`，回车。

你会看到：搜索框里第一条 VAE解码（分块），第二条是 VAE编码（分块）。回车后节点跟着鼠标走。

不对的话：加出来的是 VAE解码。搜的是 `VAEDecode`，或者回车前鼠标动进了搜索框。按 `Delete` 删掉，重新搜 `VAEDecodeTiled`。

![l4-search-decode-tiled](figure:l4-search-decode-tiled)

#### 第 23 步 把 VAE解码（分块） 放到 Anima/L4_B 的 保存图像 下面，点一下

把 VAE解码（分块） 放到 Anima/L4_B 的 保存图像 下面，点一下。

你会看到：左边 Latent、vae 两个圆点，右边一个 图像 圆点，底部一个「显示高级输入」按钮。

不对的话：节点放下去右边的 图像 圆点伸到了右侧面板后面。Anima/L4_B 的 保存图像 自己就一半在面板后面，照着它放会跟着进去。在空白处按住左键往左拖一下画布再放，或者往左放一点。右边的圆点要露在面板左边。

![l4-decode-tiled-placed](figure:l4-decode-tiled-placed)

这是分块解码：把 Latent 切成 512 的小块分别解码再拼起来，省显存。第 31 步那张 2048² 就是它出的，用它出来的图才和那张一样。换成整图的 VAE解码，看着一样、像素有细微差别。四个参数藏在「显示高级输入」里，这一课不动。

![l4-decode-tiled-advanced](figure:l4-decode-tiled-advanced)

#### 第 24 步 把 K采样器 的 Latent 连到 VAE解码（分块） 的 Latent

从 K采样器 右边的「Latent」圆点拖到 VAE解码（分块） 左边的「Latent」圆点上松手。

你会看到：线连上了。

![l4-link-ksampler-decode-tiled](figure:l4-link-ksampler-decode-tiled)

#### 第 25 步 把 Anima T2T 的 VAE 连到 VAE解码（分块） 的 vae

从 Anima T2T 右边最下面的 VAE 圆点按住左键，拖到 VAE解码（分块） 左边的「vae」圆点上松手。

你会看到：线连上了。

不对的话：找不到 VAE。它是 Anima T2T 右边最下面那个圆点，在 negative 下面。

![l4-link-vae-decode-tiled](figure:l4-link-vae-decode-tiled)

#### 第 26 步 在 VAE解码（分块） 下面的空白处双击，输入 `SaveImage`，回车

在 VAE解码（分块） 下面的空白处双击，输入 `SaveImage`，回车。

你会看到：搜索框里第一条 保存图像。回车后节点跟着鼠标走。

不对的话：加出来的是别的节点，比如 保存图像（网络接口）。回车前鼠标挪进了搜索框。按 `Delete` 删掉，重新搜，输完字直接回车，鼠标别动。

![l4-search-save-2048](figure:l4-search-save-2048)

#### 第 27 步 把 保存图像 放到 VAE解码（分块） 下面，点一下，再在空白处点一下

把 保存图像 放到 VAE解码（分块） 下面，点一下，再在空白处点一下，取消选中。

你会看到：保存图像 落下来，左边「图片」输入圆点空着，文件名前缀 一栏还是默认值。

不对的话：保存图像 比别的宽了一截。拖的时候抓到了节点四个角上的改大小把手。按 `Ctrl+Z` 退回，重拖时抓标题栏正中。

![l4-save-2048-placed](figure:l4-save-2048-placed)

#### 第 28 步 把 VAE解码（分块） 的 图像 连到 保存图像 的 图片

从 VAE解码（分块） 右边的「图像」圆点拖到 保存图像 左边的「图片」圆点上松手。

你会看到：线连上了。

![l4-link-decode-tiled-save](figure:l4-link-decode-tiled-save)

#### 第 29 步 把文件名前缀改成 `Anima/L4_2048`

点这个 保存图像 的「文件名前缀」文本框，`Ctrl+A` 全选，输入 `Anima/L4_2048`，回车。

你会看到：框里显示 Anima/L4_2048。

![l4-prefix-2048](figure:l4-prefix-2048)

现在画布上是这样：

![l4-canvas-two-stage](figure:l4-canvas-two-stage)

#### 第 30 步 点「运行」

点顶栏的「运行」。

你会看到：「运行」旁边的 × 变成红色（取消），「0 个活动任务」变成「1 个活动任务」。Anima T2T 方块带上蓝框，顶上一条细细的进度条。

![l4-running-first](figure:l4-running-first)

#### 第 31 步 等 × 变回灰色

等「运行」旁边的 × 变回灰色。第一次要五分钟左右：刚打开的 L4 什么都没缓存，底图和三条路线都跟着重跑一遍。进度条先在 Anima T2T 上，再在三个 K采样器 上轮流走。

你会看到：保存图像 里出一张 2048 × 2048 的图，和下面这张一样。

不对的话：以为卡住了。看「运行」旁边的 × 是不是红的、队列浮层里「全部: N%」是不是还在走，在走就没卡。

![l4-two-stage](figure:l4-two-stage)

和路线 B 同一个构图，头发丝、樱花瓣、衣褶的细节多了一层，脸没变。第二段只重跑的时候两分钟出头；25 步不是 30，课文这张就是 25 步出的，细节够、省半分钟。

按 `Ctrl+S` 把 L4_2048 存一下。

## 不挂 highres LoRA 比一比

highres LoRA 到底做了什么，同一张图不挂它再出一次就看出来了。03-02 的办法：`Ctrl+B` 把 LoRA加载器 忽略掉。

#### 第 32 步 点一下 LoRA加载器 的标题栏，按 `Ctrl+B`

点一下 LoRA加载器 的标题栏，按 `Ctrl+B`。

你会看到：节点暗了一半，标题右边多出英文角标 Bypassed。

不对的话：按了没反应。节点要先选着，光标也不能在哪个文本框里。点一下它的标题栏再按。角标写的是 Muted：按成了 `Ctrl+M`，再按一次取消，重按 `Ctrl+B`。

![l4-lora-bypassed](figure:l4-lora-bypassed)

忽略的意思是节点不执行，进来的模型原样出去，第二段拿到的就是不挂 LoRA 的模型（03-02 讲过）。再按一次恢复。

#### 第 33 步 把 保存图像 的前缀改成 `Anima/L4_nolora`

点 保存图像 的「文件名前缀」文本框，`Ctrl+A` 全选，输入 `Anima/L4_nolora`，回车。

你会看到：框里显示 Anima/L4_nolora。

![l4-prefix-nolora](figure:l4-prefix-nolora)

#### 第 34 步 点「运行」

点顶栏的「运行」。

你会看到：× 变成红色，「1 个活动任务」。进度条只在第二段那个 K采样器 顶上，Anima T2T 和路线 B、C 的 K采样器 上都没有。

![l4-running-nolora](figure:l4-running-nolora)

#### 第 35 步 等 × 变回灰色

等「运行」旁边的 × 变回灰色。这次只重跑第二段，两分钟出头。

你会看到：输出目录的 `Anima` 文件夹里多了一张 `L4_nolora_00001_.png`，和刚才那张 `L4_2048_00001_.png` 并排看，像下面这张。

不对的话：只看到缩略图。图片查看器把整张缩到窗口里了。放大到 100%（实际像素）再比。

![l4-lora-2048](figure:l4-lora-2048)

构图一模一样，差别在质感：挂了 LoRA 的那张头发高光和花瓣的纹理密一点，这就是作者说的“不散架”。差别小，凑近看。同种子比过这一次，再决定留不留。

#### 第 36 步 再点一下 LoRA加载器 的标题栏，按 `Ctrl+B`

再点一下 LoRA加载器 的标题栏，按 `Ctrl+B`。

你会看到：角标没了，节点不透明了。

![l4-lora-restored](figure:l4-lora-restored)

#### 第 37 步 把前缀改回 `Anima/L4_2048`

点 保存图像 的「文件名前缀」文本框，`Ctrl+A`，输入 `Anima/L4_2048`，回车。

你会看到：框里显示 Anima/L4_2048。

![l4-prefix-2048-again](figure:l4-prefix-2048-again)

#### 第 38 步 点「运行」

点顶栏的「运行」。

你会看到：× 变成红色，进度条又只在第二段那个 K采样器 顶上。

![l4-running-lora-back](figure:l4-running-lora-back)

LoRA 恢复了，第二段的输入和上一张不一样，它要带着 LoRA 重跑一遍，两分钟左右。

#### 第 39 步 等 × 变回灰色

等「运行」旁边的 × 变回灰色。

你会看到：保存图像 里的预览换回挂 LoRA 的那张，和第 31 步一样；输出目录里多了一张 `L4_2048_00002_.png`。

不对的话：出来的还是不挂 LoRA 那张的样子。LoRA加载器 还带着 Bypassed 角标，回第 36 步。

![l4-2048-again](figure:l4-2048-again)

## 放大后的锐化与裁切

2048² 的图出来了，交付前还有两步收尾：轻度锐化让线条变实，按成品比例裁切。

#### 第 40 步 在第二段的 K采样器 下面的空白处双击，输入 `ImageSharpen`，回车

在第二段的 K采样器 下面、保存图像 左边的空白处双击，输入 `ImageSharpen`，回车。

你会看到：节点的结果只有一条，锐化图像/蒙版。回车后节点跟着鼠标走。

![l4-search-sharpen](figure:l4-search-sharpen)

#### 第 41 步 把 锐化图像/蒙版 放到 K采样器 下面，点一下

把 锐化图像/蒙版 放到第二段的 K采样器 下面，点一下。

你会看到：左边「图像」输入圆点、右边「图像」输出圆点，底部一个「显示高级输入」按钮，三个参数藏着。

![l4-sharpen-placed](figure:l4-sharpen-placed)

锐化是把线条边缘的对比拉高一点。平涂画风极易过头，alpha 0.3 ~ 0.5 起步，调大线条越来越硬、到 1.0 边缘发毛，调小回到没锐化。

#### 第 42 步 把 VAE解码（分块） 的 图像 连到 锐化图像/蒙版 的 图像

从 VAE解码（分块） 右边的「图像」圆点拖到 锐化图像/蒙版 左边的「图像」圆点上松手。

你会看到：线连上了。

![l4-link-decode-sharpen](figure:l4-link-decode-sharpen)

#### 第 43 步 把 锐化图像/蒙版 的 图像 拖到 保存图像 的 图片 圆点上松手

从 锐化图像/蒙版 右边的「已锐化」圆点按住左键，拖到 保存图像 左边接着线的「图片」圆点上松手。

你会看到：原来从 VAE解码（分块） 直接过来的那条线没了，换成经过 锐化图像/蒙版 的。

不对的话：两条线都在，锐化图像/蒙版 的线没接上。松手落在了空白处，弹出了搜索框。按 `Esc` 关掉，重拖，线头落在「图片」圆点上再松手。

![l4-link-sharpen-save](figure:l4-link-sharpen-save)

这叫顶掉：一个输入只能接一条线，拖到已接线的输入圆点上松手就替换旧线，不用先拔（03-01 第 18 步学过）。

#### 第 44 步 点 锐化图像/蒙版 上的「显示高级输入」

点 锐化图像/蒙版 底部的「显示高级输入」。

你会看到：多出三栏 锐化半径 1、Sigma 1.00、alpha 1.00。按钮变成「隐藏高级输入」。

![l4-sharpen-advanced](figure:l4-sharpen-advanced)

#### 第 45 步 把 alpha 改成 0.4

点 锐化图像/蒙版 的 alpha 数字框，`Ctrl+A`，输入 `0.4`，回车。锐化半径 和 Sigma 不动。

你会看到：alpha 一栏显示 0.40。

![l4-sharpen-alpha](figure:l4-sharpen-alpha)

#### 第 46 步 把前缀改成 `Anima/L4_sharpen`

点 保存图像 的「文件名前缀」文本框，`Ctrl+A`，输入 `Anima/L4_sharpen`，回车。

你会看到：框里显示 Anima/L4_sharpen。

![l4-prefix-sharpen](figure:l4-prefix-sharpen)

#### 第 47 步 点「运行」

点顶栏的「运行」。

你会看到：× 红了一下，「1 个活动任务」。没有 K采样器 带进度条。

![l4-running-sharpen](figure:l4-running-sharpen)

#### 第 48 步 等 × 变回灰色

等「运行」旁边的 × 变回灰色。这次只重跑解码以后的部分，几秒钟。

你会看到：输出目录里多了一张 `L4_sharpen_00001_.png`，和未锐化那张的局部并排看，像下面这张。

不对的话：等了很久。第二段还在跑：上一张不是挂 LoRA 的，或者改过 K采样器 上的东西。等它跑完，两分钟左右。

![l4-sharpen](figure:l4-sharpen)

线条变实、发丝根根分明。凑近看边缘有没有一圈亮边，有就是过头了，alpha 降到 0.3 再出一张。

保存图像 只出 PNG，无损但大。交付或分享用的 JPEG、WebP 在 ComfyUI 外面批量转最省事。

**脸和手的问题要在放大之前解决**（阶段 4 的路线 E）。放大以后再修，接缝和风格差会一并放大。

#### 第 49 步 在 缩放Latent（比例） 下面的空白处双击，输入 `ImageCropV2`，回车

在 缩放Latent（比例） 下面的空白处双击，输入 `ImageCropV2`，回车。

你会看到：搜索框里第一条 图像裁剪，第二条是 按遮罩裁剪图像。回车后节点跟着鼠标走。

![l4-search-crop](figure:l4-search-crop)

#### 第 50 步 把 图像裁剪 放到 缩放Latent（比例） 下面，点一下

把 图像裁剪 放到 缩放Latent（比例） 下面，点一下。

你会看到：一个比别的节点大一圈的 图像裁剪。面板上一行「未连接输入图像」、比例 自定义、X 0、Y 0、宽度 512、高度 512，每个数带加减号。

![l4-crop-placed](figure:l4-crop-placed)

这是裁切：放大后的图按成品比例裁，这里裁成 16:9，直接填 X、Y、宽度、高度 四个数。「未连接输入图像」是正常的，中间节点没有预览图，这版界面画不出拖框。「比例」下拉别碰：没有图的时候选 16:9 会把区域算成 16 × 16。

#### 第 51 步 把 锐化图像/蒙版 的 图像 连到 图像裁剪 的 图像

从 锐化图像/蒙版 右边的「已锐化」圆点拖到 图像裁剪 左边的「图像」圆点上松手。

你会看到：线连上了。面板还是写着「未连接输入图像」，正常。

![l4-link-sharpen-crop](figure:l4-link-sharpen-crop)

#### 第 52 步 填 图像裁剪 的四个数

点 图像裁剪 面板里 X 的数字框，`Ctrl+A`，输入 `0`，回车。Y 填 `448`，宽度 填 `2048`，高度 填 `1152`。比例 保持 自定义。

你会看到：面板上 比例 自定义、X 0、Y 448、宽度 2048、高度 1152。

不对的话：宽度、高度 怎么填都只有十几。碰了 比例 下拉。把 比例 选回 自定义，再填四个数。

![l4-crop-params](figure:l4-crop-params)

X、Y 是裁切框左上角的位置，宽度、高度 是框的大小。2048 − 1152 = 896，一半 448，上下各留 448 就是居中。

#### 第 53 步 在 图像裁剪 下面的空白处双击，输入 `SaveImage`，回车

在 图像裁剪 下面的空白处双击，输入 `SaveImage`，回车。

你会看到：搜索框里第一条 保存图像。回车后节点跟着鼠标走。

![l4-search-save-crop](figure:l4-search-save-crop)

#### 第 54 步 把 保存图像 放到 图像裁剪 下面，点一下，再在空白处点一下

把 保存图像 放到 图像裁剪 下面，点一下，再在空白处点一下，取消选中。

你会看到：保存图像 落下来，左边「图片」输入圆点空着，文件名前缀 还是默认值。

![l4-save-crop-placed](figure:l4-save-crop-placed)

#### 第 55 步 把 图像裁剪 的 图像 连到 保存图像 的 图片

从 图像裁剪 右边的「图像」圆点拖到 保存图像 左边的「图片」圆点上松手。

你会看到：线连上了。

![l4-link-crop-save](figure:l4-link-crop-save)

#### 第 56 步 把前缀改成 `Anima/L4_crop`

点这个 保存图像 的「文件名前缀」文本框，`Ctrl+A`，输入 `Anima/L4_crop`，回车。

你会看到：框里显示 Anima/L4_crop。

![l4-prefix-crop](figure:l4-prefix-crop)

现在画布上是这样：

![l4-canvas-post](figure:l4-canvas-post)

#### 第 57 步 点「运行」

点顶栏的「运行」。

你会看到：× 红了一下，「1 个活动任务」，没有进度条。

![l4-running-crop](figure:l4-running-crop)

#### 第 58 步 等 × 变回灰色

等「运行」旁边的 × 变回灰色。几秒钟。

你会看到：输出目录里多了一张 `L4_crop_00001_.png`，2048 × 1152，像下面这张。

![l4-crop-result](figure:l4-crop-result)

脸还在正中，上下裁掉了四分之一。

## 分块放大

两段放大是一条 Latent 一路放到 2048²。分块放大换了个做法：先用放大模型把图放到目标尺寸，再切成 1024 的块，每块单独跑一遍图生图，拼回去。每块都在模型的舒适分辨率里重绘，整图就不烧，4K 也行。代价是块与块的接缝，靠块与块的重叠（tile_padding）和棋盘错位（Chess）藏起来。

#### 第 59 步 在空白处按住左键往下拖一下画布

在画布下方的空白处按住左键，往下拖。拖到路线 A 那排从窗口顶上露出来，加载放大模型 看得见。

你会看到：所有节点整体往下挪，加载放大模型 在左上角。

不对的话：拖出了一个框，节点带上白边。按着 `Ctrl`，那是框选。在空白处点一下取消，松开 `Ctrl` 再拖。

![l4-canvas-dragged-down](figure:l4-canvas-dragged-down)

一会儿要从 加载放大模型 右边接一条线，它原来在窗口顶上。

#### 第 60 步 在 Anima T2T 下方的空白处双击，输入 `UltimateSDUpscale`，回车

在 Anima T2T 下方的空白处双击，输入 `UltimateSDUpscale`，回车。

你会看到：搜索框里第一条 Ultimate SD Upscale。回车后节点跟着鼠标走。

不对的话：搜不到。这个节点是插件，没装。在左侧「管理器」的「自定义节点管理器」里搜 `comfyui_ultimatesdupscale`，装好点「重启」再来。

![l4-search-usdu](figure:l4-search-usdu)

#### 第 61 步 把 Ultimate SD Upscale 放到 Anima T2T 下面，点一下

把 Ultimate SD Upscale 放到 Anima T2T 下面，点一下。

你会看到：一个高节点，左边六个输入圆点 image、model、positive、negative、vae、upscale_model，右边一个 图像 圆点，下面二十来栏英文控件，从 upscale_by 2.00 到 batch_size 1。

![l4-usdu-placed](figure:l4-usdu-placed)

这个节点没汉化，名字和控件都是英文，课文照界面写。它把放大、切块、每块图生图、拼回打包在一起。tile_padding 是块与块的重叠宽度，接缝明显就加。mode_type 选 Chess 是棋盘错位，相邻的块不同时处理，接缝更隐蔽。

#### 第 62 步 把 Anima T2T 的 图像 连到 Ultimate SD Upscale 的 image

从 Anima T2T 右边的「图像」圆点再拖一条出来，拖到 Ultimate SD Upscale 左边的「image」圆点上松手。

你会看到：线连上了。图像 圆点上原来去 使用模型放大图像 的那条线还在。

![l4-link-image-usdu](figure:l4-link-image-usdu)

#### 第 63 步 把 Anima T2T 的 model 连到 Ultimate SD Upscale 的 model

从 Anima T2T 右边的 model 圆点再拖一条，拖到 Ultimate SD Upscale 左边的「model」圆点上松手。

你会看到：线连上了。

![l4-link-model-usdu](figure:l4-link-model-usdu)

#### 第 64 步 把 Anima T2T 的 positive 连到 Ultimate SD Upscale 的 positive

从 Anima T2T 右边的 positive 圆点再拖一条，拖到 Ultimate SD Upscale 左边的「positive」圆点上松手。

你会看到：线连上了。

![l4-link-positive-usdu](figure:l4-link-positive-usdu)

#### 第 65 步 把 negative 连到 Ultimate SD Upscale 的 negative

从 Anima T2T 右边的 negative 圆点再拖一条，拖到 Ultimate SD Upscale 左边的「negative」圆点上松手。

你会看到：线连上了。

![l4-link-negative-usdu](figure:l4-link-negative-usdu)

#### 第 66 步 把 Anima T2T 的 VAE 连到 Ultimate SD Upscale 的 vae

从 Anima T2T 右边最下面的 VAE 圆点再拖一条，拖到 Ultimate SD Upscale 左边的「vae」圆点上松手。

你会看到：线连上了。

![l4-link-vae-usdu](figure:l4-link-vae-usdu)

#### 第 67 步 把 加载放大模型 的 放大模型 连到 Ultimate SD Upscale 的 upscale_model

从 加载放大模型 右边的「放大模型」圆点再拖一条，拖到 Ultimate SD Upscale 左边的「upscale_model」圆点上松手。

你会看到：线连上了。放大模型 圆点上原来去 使用模型放大图像 的那条线还在。

![l4-link-upscale-model-usdu](figure:l4-link-upscale-model-usdu)

#### 第 68 步 填 Ultimate SD Upscale 的参数

点 seed 框右边的按钮，在小面板里点「固定值」，按 `Esc` 关掉面板。然后照着图填：seed `42`、cfg `4`、denoise `0.35`。点 mode_type，选 `Chess`。tile_width 填 `1024`，tile_height 填 `1024`。upscale_by 2、steps 20、sampler_name euler、scheduler simple 不动，下面 mask_blur 8、tile_padding 32、seam_fix_mode None 往后都不动。

你会看到：从上到下 upscale_by 2.00、seed 42、steps 20、cfg 4.0、euler、simple、denoise 0.35、mode_type Chess、tile_width 1024、tile_height 1024，seed 框右边的按钮是铅笔图标。

不对的话：种子框右边的按钮是「随机值」的样子。点它，选「固定值」，再按 `Esc`。

![l4-usdu-params](figure:l4-usdu-params)

denoise 是每块的重绘强度，0.3 ~ 0.5 起步，过高会改细节。tile_width、tile_height 是每块的尺寸，取模型的舒适区，Anima 约 1 MP，所以填 1024。tiled_decode 和 batch_size 不动：16 GB 显存够用，batch_size 调大省时间但每块的结果会和一块一块跑的不一样。

#### 第 69 步 往上拖一下画布，在 Ultimate SD Upscale 下面的空白处双击，输入 `SaveImage`，回车

第 59 步把画布往下拖过以后，Ultimate SD Upscale 下面那块空地落到了底部控制条后面。先在空白处按住左键往上拖一下画布，把它拖出来，再在 Ultimate SD Upscale 下面的空白处双击，输入 `SaveImage`，回车。

你会看到：搜索框里第一条 保存图像。回车后节点跟着鼠标走。

不对的话：往下放节点的鼠标出不了窗口下面的边。画布拖得还不够，再往上拖一点。

![l4-search-save-tiled](figure:l4-search-save-tiled)

#### 第 70 步 把 保存图像 放到 Ultimate SD Upscale 下面，点一下，再在空白处点一下

把 保存图像 放到 Ultimate SD Upscale 下面，点一下，再在空白处点一下，取消选中。

你会看到：保存图像 落下来，左边「图片」输入圆点空着，文件名前缀 还是默认值。

不对的话：放下去落在右下角的小地图或者底部控制条后面，点不到。在空白处按住左键再往上拖一点画布，把它拖出来。

![l4-save-tiled-placed](figure:l4-save-tiled-placed)

#### 第 71 步 把 Ultimate SD Upscale 的 图像 连到 保存图像 的 图片

从 Ultimate SD Upscale 右边的「图像」圆点拖到 保存图像 左边的「图片」圆点上松手。

你会看到：线连上了。

![l4-link-usdu-save](figure:l4-link-usdu-save)

#### 第 72 步 把前缀改成 `Anima/L4_tiled`

点这个 保存图像 的「文件名前缀」文本框，`Ctrl+A`，输入 `Anima/L4_tiled`，回车。

你会看到：框里显示 Anima/L4_tiled。

![l4-prefix-tiled](figure:l4-prefix-tiled)

现在画布上是这样：

![l4-canvas-tiled](figure:l4-canvas-tiled)

#### 第 73 步 点「运行」

点顶栏的「运行」。

你会看到：× 变成红色，「1 个活动任务」。进度条在 Ultimate SD Upscale 顶上，一块走一轮。

![l4-running-tiled](figure:l4-running-tiled)

#### 第 74 步 等 × 变回灰色

等「运行」旁边的 × 变回灰色。2048² 切成 1024 的块是 2 × 2 共四块，每块 20 步，一分半左右。

你会看到：输出目录里多了一张 `L4_tiled_00001_.png`，2048 × 2048，像下面这张。

不对的话：以为卡住了。进度条一块一轮，二十来秒才换一格，队列浮层「全部: N%」在走就没卡。

![l4-tiled](figure:l4-tiled)

和两段放大那张比，块与块的交界处（离左边和上边 1024 像素的那两条线）有没有一道浅浅的线。有就把 tile_padding 加到 64 再出一张，再不行把 seam_fix_mode 选成 Half Tile。

两段放大和分块放大怎么选：要 4K、要整图风格统一，用分块；要细节和速度，用两段。分块放大每块独立采样，块与块之间质感会略有差别，两段放大是一张 Latent 一路画下来，最连贯。

## 记下来

#### 第 75 步 用「生成扫描」记下五行

回到实验记录本，在「生成扫描」里变量选 其它变量，取值一行一个，填下面四行，点「生成扫描」：

```
两段放大 2048² highres LoRA
两段放大 不挂 LoRA
锐化 alpha 0.4
裁切 16:9
```

新行带着上一行的 目的，还有 denoise 1、steps 30，都要改。四行的 目的 写 `放大到 2048²`，分辨率 填 `1024 → 2048`，seed 填 `42`，steps 填 `25`，cfg 填 `4`，denoise 填 `0.3`，文件名或目录 写 `Anima/L4_2048 ~ L4_tiled`。

分块放大那一张 steps 是 20、denoise 是 0.35，和上面四行不一样。记录本的规矩是一个实验 ID 只改一个变量：塞进同一次扫描，检查结果会报「同时改了 steps、denoise、其它变量」。再点一次「生成扫描」，取值只填 `分块放大 2× tile 1024 denoise 0.35`，记录本给它下一个实验 ID。那一行照上面的填，steps 写 `20`、denoise 写 `0.35`。五行 结论 一列手写。

你会看到：表里多了五行，前四行一个实验 ID、分块放大那一行是下一个，只有 其它变量 一列不同。

![l4-lab-log-2048](figure:l4-lab-log-2048)

## 写今日基线

#### 第 76 步 点「+ 今日基线」

回到实验记录本，往下滚到最下面，点「+ 今日基线」。它从最后一行预填，照着改：模型 / LoRA 填 `base-v1.0`（按你自己定的写），采样器 / 调度器 填 `euler / simple`，cfg 填 `4`，steps 填 `30`，denoise 填 `1`。复盘 一栏写 `2048²：路线 B 两段，第二段 缩放Latent 2048 / 25 步 / denoise 0.3 / highres LoRA 1.0 / VAE解码（分块）；锐化 alpha 0.4`。

你会看到：「今日基线」表多了一行，检查结果里没有蓝色提醒。

不对的话：点完没看到。往下滚，「今日基线」表在实验表下面。

![l4-baseline-2048](figure:l4-baseline-2048)

按 `Ctrl+S` 把 L4_2048 存一下。阶段 3 到这里结束：你手里有了完整的出图流程，Turbo 试稿、Aesthetic 成品、LoRA、放大到 2048²。

## 总结

你在 L4 上另存出 L4_2048，在路线 B 的 K采样器 后面接了第二段。缩放Latent 把 Latent 直接放大到 2048²，LoRA加载器（仅模型）在模型线上挂 highres LoRA。第三个 K采样器 以 25 步、降噪 0.3 补细节，VAE解码（分块） 解码。出了一张和课文里那张一样的 2048²。用 `Ctrl+B` 忽略 LoRA加载器 出了不挂的那张，同种子比过。然后在 VAE解码（分块） 和 保存图像 之间插了 锐化图像/蒙版（alpha 0.4），用 图像裁剪 裁了一张 16:9。最后在 Anima T2T 下面接了 Ultimate SD Upscale，4 块各 20 步，出了分块放大的 2048²，看不出接缝。

这一课碰到的名字：

| 名字 | 它是什么，起什么作用 | 在哪 |
|---|---|---|
| 指定尺寸的 缩放Latent | 潜空间里直接放大到给定的宽高，不填倍率；宽高要是 16 的倍数；第二段用 2048 × 2048 | 路线 B 的 K采样器 右边 |
| highres LoRA | `anima-highres-aesthetic-boost`，挂在第二段的模型线上，让 2048（4 MP）不散架，强度 1.00；美学提升弱，看提示词 | LoRA加载器（仅模型） 的 LoRA名称 |
| 第二段采样 | 在 2048² 的 Latent 上再跑一遍 K采样器，降噪 0.3；调大构图漂，调小只锐化 | 第二段的 K采样器 |
| 分块解码 | VAE解码（分块）：Latent 切成 512 的块分别解码再拼，省显存；像素和整图解码有细微差别 | 第二段的 K采样器 后面 |
| 忽略 | `Ctrl+B`：节点不执行、数据原样透传；LoRA加载器 忽略就是模型直通 | 节点暗了一半、带 Bypassed 角标 |
| 锐化 | 锐化图像/蒙版 把线条边缘的对比拉高；alpha 是强度，0.3 ~ 0.5 起步，平涂画风极易过头 | VAE解码（分块） 和 保存图像 之间 |
| 顶掉 | 一个输入只能接一条线，拖到已接线的输入圆点上松手就替换旧线 | 保存图像 的 图片 圆点 |
| 裁切 | 图像裁剪 按左上角 X、Y 和 宽度、高度 裁一块；中间节点没有预览图，只能填数 | 缩放Latent（比例） 下面，它的 保存图像 在它下面 |
| 分块放大 | 先用放大模型放到目标尺寸，再切块、每块图生图、拼回；每块都在舒适分辨率里，整图不烧，要 4K 走这条 | Ultimate SD Upscale |
| 接缝 / tile_padding | 块与块交界处可能出现的浅线；tile_padding 是块与块的重叠宽度，接缝明显就加；seam_fix_mode 是专门的接缝修复 | Ultimate SD Upscale 中段 |
| Chess | mode_type 的一个选项：棋盘错位，相邻块不同时处理，接缝更隐蔽 | Ultimate SD Upscale 的 mode_type |

这一课加的节点。界面上显示的是中文名，搜索框里输的是英文类名（Ultimate SD Upscale 没汉化，界面名就是英文）：

| 节点（搜索用的类名） | 值 |
|---|---|
| [缩放Latent](/nodes/LatentUpscale/)（`LatentUpscale`） | 缩放算法 bislerp、宽度 2048、高度 2048、裁剪 disabled |
| [LoRA加载器（仅模型）](/nodes/LoraLoaderModelOnly/)（`LoraLoaderModelOnly`） | LoRA名称 `anima-highres-aesthetic-boost.safetensors`、模型强度 1.00 |
| [K采样器](/nodes/KSampler/)（`KSampler`），第二段的那个 | 种子 42 固定值、步数 25、cfg 4、euler / simple、降噪 0.3 |
| [VAE解码（分块）](/nodes/VAEDecodeTiled/)（`VAEDecodeTiled`） | 四个参数在「显示高级输入」里，默认 分块尺寸 512、重叠 64 |
| [保存图像](/nodes/SaveImage/)（`SaveImage`），新加三个 | 文件名前缀 `Anima/L4_2048`（改成 `Anima/L4_nolora` 又改回，最后是 `Anima/L4_sharpen`）、`Anima/L4_crop`、`Anima/L4_tiled` |
| [锐化图像/蒙版](/nodes/ImageSharpen/)（`ImageSharpen`） | 锐化半径 1、Sigma 1.00、alpha 0.4（三个参数在「显示高级输入」里） |
| [图像裁剪](/nodes/ImageCropV2/)（`ImageCropV2`） | 比例 自定义、X 0、Y 448、宽度 2048、高度 1152 |
| [Ultimate SD Upscale](/nodes/UltimateSDUpscale/)（`UltimateSDUpscale`） | upscale_by 2、seed 42 固定值、steps 20、cfg 4、euler / simple、denoise 0.35、Chess、tile 1024 × 1024、tile_padding 32，其余默认 |

两段放大的读图。第一段 1.5× 看构图不变、细节增加、没有过饱和；第二段指定目标尺寸看总像素超出舒适区以后有没有波点、构图漂移，所以降噪降到 0.3。串联以后看两段的风格是不是一致。**每一段单独验收，再串联**：串联后出问题，逐级 `Ctrl+B` 定位是哪一段。

### highres LoRA

`anima-highres-aesthetic-boost` 挂在第二段的模型线上，不挂第一段。作者说明里它让 1536 甚至 2048（4 MP）不散架，强度 1.0；美学提升较弱、看提示词。第 35 步那两张的差别就是它的全部贡献：同种子比过一次，再决定留不留。它也能让空Latent图像 直接出 1536²，页尾那张说明图就是这种做法的对照。

### 分块放大的参数

下表是起点值，出过图、看过接缝再改：

| 参数 | 起点值 | 说明 |
|---|---|---|
| `upscale_by` | 2 | 目标倍率，1024² 到 2048² 用 2；要 4K 填 4 |
| `tile_width` / `tile_height` | 1024 | 每块尺寸，取模型舒适区（Anima 约 1 MP）；2048² 上是 2 × 2 四块 |
| `tile_padding` | 32 ~ 64 | 块与块的重叠，接缝明显就加 |
| `denoise` | 0.3 ~ 0.5 | 每块重绘强度；过高会改细节 |
| `mode_type` | Chess | Linear 按行切；Chess 棋盘错位让相邻块不同时处理，接缝更隐蔽 |
| `steps` / `cfg` / `sampler_name` / `scheduler` | 20 ~ 30 / 4 / `euler` / `simple` | 每块采样参数，同二次采样 |
| `seam_fix_mode` | None | 接缝修复：None / Band Pass / Half Tile / Half Tile + Intersections，接缝压不住再开 |
| `mask_blur` / `tiled_decode` / `batch_size` | 8 / 假 / 1 | 先不动；`batch_size` 调大省时间，结果和一块一块跑的不一样 |

用核心节点也能手工搭（图像裁剪、逐块 VAE编码、K采样器低 denoise、VAE解码、合成图像（遮罩）），但接缝处理繁琐，不如用现成节点。

### 调参顺序

多阶段流程是调参阶梯里的 T5。每个场景都先看每段的验收，再看串联后的整体：

| 场景 | 每段验收 | 串联后的整体检查 |
|---|---|---|
| 两段放大 | 第一段 1.5×；第二段直接给目标尺寸 | 总像素是否超出舒适区（第二段 denoise 降到 0.3） |
| 分块放大 | 单块看是否烧；整图看接缝 | 接缝是否被锐化“强调” |
| 重绘后放大（阶段 4） | 重绘区域无接缝 | 放大后接缝是否被放大模型强调 |

## 页尾速查

### 这一课的固定值

下表是起点值，出过图、看过结果再改。

| 参数 | 取值 | 说明 |
|---|---|---|
| 起点 | 03-04 存下的 L4，另存为 `L4_2048` | L4 不动；路线 B 的 K采样器 种子 42、降噪 0.4 |
| 缩放Latent | 缩放算法 bislerp、宽度 2048、高度 2048、裁剪 disabled | 新加的默认 512 × 512、nearest-exact |
| LoRA加载器（仅模型） | LoRA名称 `anima-highres-aesthetic-boost.safetensors`、模型强度 1.00 | 默认 Maya-A1_v1 |
| 第二段的 K采样器 | 种子 42 固定值、步数 25、cfg 4、euler / simple、降噪 0.3 | 默认 随机值 / 20 / 8 / 1 |
| VAE解码（分块） | 默认（分块尺寸 512、重叠 64，在高级输入里） | 不动，动了和课文那张不一样 |
| 保存图像 前缀 | `Anima/L4_2048`、不挂那次 `Anima/L4_nolora`、`Anima/L4_sharpen`、`Anima/L4_crop`、`Anima/L4_tiled` | 都落在输出目录的 `Anima` 文件夹下；第一次运行另多一张 `Anima/T2T_` 和 `L4_A` / `L4_B` / `L4_C` |
| 锐化图像/蒙版 | 锐化半径 1、Sigma 1.00、alpha 0.4 | 三个参数在「显示高级输入」里 |
| 图像裁剪 | 比例 自定义、X 0、Y 448、宽度 2048、高度 1152 | 2048 × 1152，16:9 |
| Ultimate SD Upscale | upscale_by 2、seed 42 固定值、steps 20、cfg 4、euler / simple、denoise 0.35、Chess、tile 1024 × 1024、tile_padding 32 | 默认 tile 512、denoise 0.2、Linear、cfg 8；其余不动 |
| 今日基线 | `base-v1.0`、euler / simple、4、30、1 | 2048² 的做法写在复盘里 |

三版本完整基线见[三版本参数基线](/resources/param-baseline/)。

### 常见问题

| 现象 | 原因 / 处理 | 回到 |
|---|---|---|
| 节点和课文里的图画得不一样 | 你看到的是传统画布节点。回[准备课第 2 步起](/lessons/00-01-setup/#第-2-步-点左下角的设置)把 Nodes 2.0 打开（设置里的 Modern Node Design 开关），再刷新页面 | 准备课第 2 步 |
| 按 `Ctrl+S` 想另存，什么都没弹 | 存过的工作流上 `Ctrl+S` 是直接存回 L4。在标签页上点右键，点「另存为」 | 第 2 步 |
| 「另存为」弹出了「覆盖现有文件？」 | 之前存过同名的 L4_2048。点「覆盖」，或者换个名字 | 第 2 步 |
| 打开 L4 找不到路线 B 的 K采样器 | 窗口比课文的小，或者它被「工作流」面板压着。在空白处滚轮向下滚两下缩小画布，或者先做第 4 步把面板收掉 | 第 1 步 |
| Anima T2T 被「工作流」面板压着，右边的圆点接不到线 | 面板开着。点它右上角的 × 收掉 | 第 4 步 |
| 加出来的是 缩放Latent（比例） | 搜 `LatentUpscale` 时回车前鼠标挪进了搜索框，悬停到了第二行。按 `Delete` 删掉，重新搜，输完直接回车 | 第 5 步 |
| 新节点没地方放，或者放下去落在右侧面板、右下角的小地图、底部控制条后面，拖不成线 | 窗口不够宽。落在小地图、底部控制条后面的往右上放；伸到右侧面板后面的往左放一点。不行就在空白处按住左键拖动画布，或者滚轮向下滚缩小画布，再拖标题栏挪节点 | 第 6 步 |
| 保存图像 被拖宽了一截 | 抓到了节点四个角上的改大小把手。按 `Ctrl+Z` 退回，拖节点抓标题栏正中 | 第 27 步 |
| LoRA名称 下拉里没有 `anima-highres-aesthetic-boost` | 文件没放进 `models\loras\`，或者放完没按 `R`。在画布空白处点一下、按 `R`，再点开下拉 | 第 13 步 |
| 第一次运行等了五分钟，以为卡住了 | 正常：刚打开的 L4 缓存是空的，底图和三条路线都重跑。看队列浮层「全部: N%」在走就没卡 | 第 31 步 |
| 出的 2048² 和课文那张不是同一张 | 用了整图的 VAE解码，或者点开 VAE解码（分块） 的「显示高级输入」改过 分块尺寸。换回 VAE解码（分块）、四个数用默认再运行 | 第 22 步 |
| 点「运行」右上角弹「缺少必需输入」，什么都不跑 | 有个 保存图像 的 图片 圆点空着。把线接上再运行 | 第 28 步 |
| 按 `Ctrl+B` 没反应 | 节点要先选着，光标也不能在文本框里。点一下它的标题栏再按 | 第 32 步 |
| 不挂 LoRA 那张和挂的一模一样 | `Ctrl+B` 没按到，LoRA加载器 没带 Bypassed 角标。回第 32 步忽略它再运行 | 第 32 步 |
| 角标写的是 Muted | 按成了 `Ctrl+M`。再按一次取消，重按 `Ctrl+B` | 第 32 步 |
| 改了前缀忘改回，后面的图都存成了 `L4_nolora_` | 把前缀改回 `Anima/L4_2048` | 第 37 步 |
| 锐化那张和没锐化的一样 | 锐化图像/蒙版 的线没接到 保存图像 的 图片 上。回第 43 步重拖，落在「图片」圆点上 | 第 43 步 |
| 锐化后线条发毛、边缘一圈亮边 | alpha 过高。降到 0.3 再出一张 | 第 45 步 |
| 找不到 alpha | 三个参数藏着。点 锐化图像/蒙版 的「显示高级输入」 | 第 44 步 |
| 锐化那次等了两分钟，不是几秒 | 第二段在重跑：上一张是不挂 LoRA 出的，或者改过 K采样器。等它跑完就行 | 第 47 步 |
| 图像裁剪 的 宽度、高度 怎么填都只有十几 | 碰了 比例 下拉，没有图的时候它把区域算成 16 × 16。把 比例 选回 自定义，再填四个数 | 第 52 步 |
| 图像裁剪 面板一直写着「未连接输入图像」 | 正常：中间节点没有预览图，画不出拖框，只能填数。线接着就行 | 第 51 步 |
| 搜不到 UltimateSDUpscale | 这个节点是插件，没装。在左侧「管理器」的「自定义节点管理器」里搜 `comfyui_ultimatesdupscale`，装好点「重启」 | 第 60 步 |
| Ultimate SD Upscale 的名字和控件都是英文 | 这个节点没汉化，照课文写的填 | 第 61 步 |
| 分块放大等了一分半，以为卡住了 | 正常：四块各 20 步，进度条一块走一轮，二十来秒换一格 | 第 74 步 |
| 分块放大有接缝 | `tile_padding` 加到 64；再不行 `seam_fix_mode` 选 Half Tile；`mode_type` 保持 Chess | 第 68 步 |
| 运行后 保存图像 变高了，压住下面的节点 | 出图后它带着预览图。按住标题栏挪开，或者把下面的节点挪开 | 第 31 步 |
| 运行完输出目录里又多了一张 `Anima/T2T_` 和 `L4_A` / `L4_B` / `L4_C` | 正常：03-04 那四个 保存图像 还接着，底图重出时它们也各存一张；底图走缓存时不存 | 第 31 步 |
| 「生成扫描」的新行 目的 是「二次采样 denoise 三档」、denoise 是 1、steps 是 30 | 新行带着上一行的 目的 和今日基线的参数。照第 75 步逐列改 | 第 75 步 |
| 「+ 今日基线」点完没看到 | 往下滚，「今日基线」表在实验表下面，不是表尾一行 | 第 76 步 |
| 记录本报「同时改了 steps、denoise、其它变量」 | 分块放大那一行和四行放进了同一次扫描。一个实验 ID 只改一个变量：它另起一次「生成扫描」 | 第 75 步 |
