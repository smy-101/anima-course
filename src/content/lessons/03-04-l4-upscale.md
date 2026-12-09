---
title: L4 · 放大三路线
stage: 3
order: 4
summary: "学完你能把 1024² 的底图用三条路线放大到 1536²，说得出它们的差别，并定下二次采样的 denoise 起点。"
levels: [L4]
days: [8]
promptTrack: false
prerequisites:
  - 03-01-l3-img2img
  - 03-03-review-blueprint
nodes:
  - UpscaleModelLoader
  - ImageUpscaleWithModel
  - ImageScaleToTotalPixels
  - LatentUpscaleBy
  - KSampler
  - VAEEncode
  - VAEDecode
  - SaveImage
  - PrimitiveFloat
  - CreateList
  - ImageGrid
tags: []
deliverable: "同一张 1024² 底图，A / B / C 三条路线各一张 1536²；二次采样 denoise 0.3 / 0.4 / 0.5 的三张单图和一张拼图。"
acceptance:
  - 在 T2T 上另存出 L4，蓝图副本上多了 latent / model / positive / negative / VAE 五个口，T2T 没被改动
  - 三条路线各出了一张 1536²，记进了实验记录本，说得出细节、风格保持、耗时上的差别
  - 在路线 B 上扫过二次采样 denoise 0.3 / 0.4 / 0.5，选定了自己的起点
  - 知道 Anima 单段放大的倍率上限，以及超过上限该怎么办
  - 知道放大模型选动漫向的原因
figures:
  - id: l4-open-t2t
    src: ../../assets/figures/l4-open-t2t.webp
    caption: "整幅画布：从侧栏「工作流」打开的 T2T，三个节点，标签页叫 T2T；Anima T2T 方块右边只有一个 图像 圆点，接着 保存图像"
  - id: l4-tab-l4
    src: ../../assets/figures/l4-tab-l4.webp
    caption: "顶栏和侧栏「工作流」面板：多出一个叫 L4 的标签页（框出），T2T 的标签页还在；面板列表里 T2T 和 L4 都在"
  - id: l4-switch-off
    src: ../../assets/figures/l4-switch-off.webp
    caption: "Anima T2T 近景：最下面一栏的开关是关着的（框出），UNet名称 是 anima-base-v1.0"
  - id: l4-subgraph-inside
    src: ../../assets/figures/l4-subgraph-inside.webp
    caption: "整幅画布：点「进入子图」之后的子图里面。顶栏多出面包屑 L4 / Anima T2T；17 个节点缩到 56%；最左边三个加载器被「工作流」面板压着只露一截，最右边 VAE解码 后面的输出括号藏在右侧面板后面"
  - id: l4-sidebar-closed-inside
    src: ../../assets/figures/l4-sidebar-closed-inside.webp
    caption: "整幅画布：「工作流」面板已收起，画布从窗口左缘开始，UNet加载器、加载CLIP、加载VAE 那一列露出右边一截"
  - id: l4-canvas-shifted-inside
    src: ../../assets/figures/l4-canvas-shifted-inside.webp
    caption: "整幅画布：画布往左拖过之后，最右边的输出括号整个露在右侧面板左边、右边还空出一截（框出）；最左边 加载VAE 右边的 VAE 圆点还在左边图标栏的右边"
  - id: l4-output-bracket
    src: ../../assets/figures/l4-output-bracket.webp
    caption: "输出括号近景：括号里只有一行，左边一个蓝色圆点接着从 VAE解码 来的线，右边写着 图像；这一行下面一个灰色的小圆点，是空位（编号 1）；K采样器 右边的 Latent 圆点（编号 2）"
  - id: l4-link-latent-output
    src: ../../assets/figures/l4-link-latent-output.webp
    caption: "把 K采样器 的 Latent 拖到灰点上松手之后：括号里多一行 LATENT，一条粉色的线从 K采样器 过来；灰点下移到最下面"
  - id: l4-link-model-output
    src: ../../assets/figures/l4-link-model-output.webp
    caption: "把 切换 的 输出 拖到灰点上之后：括号里又多一行 output，紫色的线从 切换 过来"
  - id: l4-link-positive-output
    src: ../../assets/figures/l4-link-positive-output.webp
    caption: "把 Positive 的 条件 拖到灰点上之后：括号里又多一行 CONDITIONING，橙色的线从 Positive 过来"
  - id: l4-link-negative-output
    src: ../../assets/figures/l4-link-negative-output.webp
    caption: "把 Negative 的 条件 拖到灰点上之后：括号里又多一行 CONDITIONING_1，橙色的线从 Negative 过来"
  - id: l4-link-vae-output
    src: ../../assets/figures/l4-link-vae-output.webp
    caption: "把 加载VAE 的 VAE 拖到灰点上之后：括号里又多一行 VAE，红色的线从最左边的 加载VAE 过来；六行从上到下 图像、LATENT、output、CONDITIONING、CONDITIONING_1、VAE"
  - id: l4-bracket-zoomed
    src: ../../assets/figures/l4-bracket-zoomed.webp
    caption: "在括号上滚轮放大之后：括号占画面右边一条，六行的字看得清；灰点在最下面"
  - id: l4-rename-input
    src: ../../assets/figures/l4-rename-input.webp
    caption: "双击 LATENT 那几个字之后：括号右边弹出一个小框，标题 Slot name，输入框里的 LATENT 已全选（框出），右边一个 OK"
  - id: l4-rename-latent
    src: ../../assets/figures/l4-rename-latent.webp
    caption: "回车之后：那一行的字变成 latent，小框没了"
  - id: l4-rename-model
    src: ../../assets/figures/l4-rename-model.webp
    caption: "同样改名之后：output 那一行变成 model"
  - id: l4-rename-positive
    src: ../../assets/figures/l4-rename-positive.webp
    caption: "CONDITIONING 那一行变成 positive"
  - id: l4-rename-negative
    src: ../../assets/figures/l4-rename-negative.webp
    caption: "CONDITIONING_1 那一行变成 negative；六行从上到下 图像、latent、model、positive、negative、VAE"
  - id: l4-node-outputs
    src: ../../assets/figures/l4-node-outputs.webp
    caption: "回到外面之后 Anima T2T 的近景：右边从上到下六个圆点 图像、latent、model、positive、negative、VAE（框出后五个），方块比原来高了一截，底部的「进入子图」跟着下移"
  - id: l4-canvas-outputs
    src: ../../assets/figures/l4-canvas-outputs.webp
    caption: "整幅画布：露完口的样子，还是 分辨率选择器、Anima T2T、保存图像 三个节点，Anima T2T 右边多了五个圆点"
  - id: l4-zoomed-out
    src: ../../assets/figures/l4-zoomed-out.webp
    caption: "整幅画布：滚轮向下滚两下之后，三个节点缩小，Anima T2T 上方和右边空出地方"
  - id: l4-search-upscale-loader
    src: ../../assets/figures/l4-search-upscale-loader.webp
    caption: "加节点搜索框：输入 UpscaleModelLoader 之后第一条叫 加载放大模型（框出），下面 模型 / 加载器；再往下是 加载Latent放大模型、加载风格模型"
  - id: l4-upscale-loader-placed
    src: ../../assets/figures/l4-upscale-loader-placed.webp
    caption: "放到 Anima T2T 上方的 加载放大模型：一栏 模型名称，已经是 4x_IllustrationJaNai_V1_ESRGAN_135k.pth；右边一个 放大模型 圆点"
  - id: l4-search-upscale-image
    src: ../../assets/figures/l4-search-upscale-image.webp
    caption: "加节点搜索框：输入 ImageUpscaleWithModel 之后只有一条，使用模型放大图像（框出），下面 图像 / 放大"
  - id: l4-upscale-image-placed
    src: ../../assets/figures/l4-upscale-image-placed.webp
    caption: "放到 加载放大模型 右边的 使用模型放大图像：左边 放大模型、图像 两个圆点，右边一个 图像 圆点，节点上还没有图"
  - id: l4-link-upscale-model
    src: ../../assets/figures/l4-link-upscale-model.webp
    caption: "加载放大模型 右边的「放大模型」圆点（编号 1）连到 使用模型放大图像 左边的「放大模型」圆点（编号 2）"
  - id: l4-link-image-upscale
    src: ../../assets/figures/l4-link-image-upscale.webp
    caption: "Anima T2T 右边的「图像」圆点（编号 1）连到 使用模型放大图像 左边的「图像」圆点（编号 2）：一条蓝色的线从 Anima T2T 往上走"
  - id: l4-search-scale-pixels
    src: ../../assets/figures/l4-search-scale-pixels.webp
    caption: "加节点搜索框：输入 ImageScaleToTotalPixels 之后只有一条，缩放图像（像素）（框出），下面 图像 / 放大"
  - id: l4-scale-placed
    src: ../../assets/figures/l4-scale-placed.webp
    caption: "放到 使用模型放大图像 右边的 缩放图像（像素）：中间两栏 缩放算法 nearest-exact、像素数量 1.00，底部一个「显示高级输入」按钮"
  - id: l4-link-upscale-scale
    src: ../../assets/figures/l4-link-upscale-scale.webp
    caption: "使用模型放大图像 右边的「图像」圆点连到 缩放图像（像素） 左边的「图像」圆点"
  - id: l4-scale-method
    src: ../../assets/figures/l4-scale-method.webp
    caption: "缩放图像（像素） 近景：点开 缩放算法 的下拉，五项 nearest-exact、bilinear、area、bicubic、lanczos，鼠标停在 lanczos 上（框出）"
  - id: l4-scale-megapixels
    src: ../../assets/figures/l4-scale-megapixels.webp
    caption: "缩放图像（像素） 近景：像素数量 已改成 2.25（框出），缩放算法 lanczos"
  - id: l4-scale-advanced
    src: ../../assets/figures/l4-scale-advanced.webp
    caption: "点了「显示高级输入」之后：多出一栏 分辨率步数 1，带一圈蓝色；按钮变成「隐藏高级输入」"
  - id: l4-scale-steps
    src: ../../assets/figures/l4-scale-steps.webp
    caption: "缩放图像（像素） 近景：分辨率步数 已改成 16；三栏 lanczos、2.25、16"
  - id: l4-search-save-a
    src: ../../assets/figures/l4-search-save-a.webp
    caption: "加节点搜索框：输入 SaveImage 之后第一条 保存图像（框出），下面 保存图像（高级）、保存图像（网络接口）等"
  - id: l4-save-a-placed
    src: ../../assets/figures/l4-save-a-placed.webp
    caption: "放到 缩放图像（像素） 右边的 保存图像：左边「图片」输入圆点空着，文件名前缀 一栏还是默认值"
  - id: l4-link-scale-save
    src: ../../assets/figures/l4-link-scale-save.webp
    caption: "缩放图像（像素） 右边的「图像」圆点连到 保存图像 左边的「图片」圆点"
  - id: l4-prefix-a
    src: ../../assets/figures/l4-prefix-a.webp
    caption: "保存图像 近景：文件名前缀 已改成 Anima/L4_A（框出）"
  - id: l4-canvas-route-a
    src: ../../assets/figures/l4-canvas-route-a.webp
    caption: "整幅画布：路线 A 搭完的样子。Anima T2T 上方一排 加载放大模型、使用模型放大图像、缩放图像（像素）、保存图像，Anima T2T 的 图像 往上接到 使用模型放大图像"
  - id: l4-running-a
    src: ../../assets/figures/l4-running-a.webp
    caption: "运行中：「运行」旁边的 × 是红色（取消），「1 个活动任务」；Anima T2T 方块带上蓝框，顶上一条细细的进度条：K采样器 在子图里面，底图重出时只有这一条"
  - id: l4-route-a
    src: ../../assets/figures/l4-route-a.webp
    caption: "照课文做出来的路线 A，实际出的图：1536 × 1536。和 01-01 那张同一个构图，线条变实，没有新细节"
  - id: l4-search-latent-upscale
    src: ../../assets/figures/l4-search-latent-upscale.webp
    caption: "加节点搜索框：输入 LatentUpscaleBy 之后第一条 缩放Latent（比例）（框出），下面 模型 / Latent；再往下是 缩放Latent"
  - id: l4-latent-upscale-placed
    src: ../../assets/figures/l4-latent-upscale-placed.webp
    caption: "放到 Anima T2T 右边、保存图像 下面的 缩放Latent（比例）：左边一个 Latent 圆点，中间两栏 缩放算法 nearest-exact、缩放比例 1.50，右边一个 Latent 圆点"
  - id: l4-link-latent-upscale
    src: ../../assets/figures/l4-link-latent-upscale.webp
    caption: "Anima T2T 右边第二个圆点 latent（编号 1）连到 缩放Latent（比例） 左边的 Latent 圆点（编号 2）"
  - id: l4-latent-upscale-method
    src: ../../assets/figures/l4-latent-upscale-method.webp
    caption: "缩放Latent（比例） 近景：缩放算法 的下拉里五项 nearest-exact、bilinear、area、bicubic、bislerp，鼠标停在 bislerp 上（框出）；缩放比例 1.50 不动"
  - id: l4-search-ksampler-b
    src: ../../assets/figures/l4-search-ksampler-b.webp
    caption: "加节点搜索框：输入 KSampler 之后第一条 K采样器（框出），下面 模型 / 采样"
  - id: l4-ksampler-b-placed
    src: ../../assets/figures/l4-ksampler-b-placed.webp
    caption: "放到 缩放Latent（比例） 右边的 K采样器：和子图里面那个长得一样，种子 0、步数 20、cfg 8.0、降噪 1.00，还没有连线"
  - id: l4-link-upscale-ksampler-b
    src: ../../assets/figures/l4-link-upscale-ksampler-b.webp
    caption: "缩放Latent（比例） 右边的 Latent 圆点（编号 1）连到 K采样器 左边的「Latent图像」圆点（编号 2）"
  - id: l4-link-model-b
    src: ../../assets/figures/l4-link-model-b.webp
    caption: "Anima T2T 右边第三个圆点 model（编号 1）连到 K采样器 左边的「模型」圆点（编号 2）"
  - id: l4-link-positive-b
    src: ../../assets/figures/l4-link-positive-b.webp
    caption: "Anima T2T 右边第四个圆点 positive（编号 1）连到 K采样器 左边的「正面条件」圆点（编号 2）"
  - id: l4-link-negative-b
    src: ../../assets/figures/l4-link-negative-b.webp
    caption: "Anima T2T 右边第五个圆点 negative（编号 1）连到 K采样器 左边的「负面条件」圆点（编号 2）"
  - id: l4-ksampler-b-params
    src: ../../assets/figures/l4-ksampler-b-params.webp
    caption: "路线 B 的 K采样器 近景：种子框右边的按钮已经是铅笔图标，六栏从上到下 42、30、4.0、euler、simple、0.4"
  - id: l4-search-decode-b
    src: ../../assets/figures/l4-search-decode-b.webp
    caption: "加节点搜索框：输入 VAEDecode 之后第一条 VAE解码（框出），下面 模型 / Latent"
  - id: l4-decode-b-placed
    src: ../../assets/figures/l4-decode-b-placed.webp
    caption: "放到 K采样器 右边的 VAE解码：左边 Latent、vae 两个圆点，右边一个 图像 圆点"
  - id: l4-link-ksampler-decode-b
    src: ../../assets/figures/l4-link-ksampler-decode-b.webp
    caption: "K采样器 右边的 Latent 圆点连到 VAE解码 左边的 Latent 圆点"
  - id: l4-link-vae-decode-b
    src: ../../assets/figures/l4-link-vae-decode-b.webp
    caption: "Anima T2T 右边最下面的圆点 VAE（编号 1）连到 VAE解码 左边的 vae 圆点（编号 2）"
  - id: l4-save-b-placed
    src: ../../assets/figures/l4-save-b-placed.webp
    caption: "放到 VAE解码 右边的 保存图像：左边「图片」圆点空着，文件名前缀 还是默认值"
  - id: l4-link-decode-save-b
    src: ../../assets/figures/l4-link-decode-save-b.webp
    caption: "VAE解码 右边的「图像」圆点连到 保存图像 左边的「图片」圆点"
  - id: l4-prefix-b
    src: ../../assets/figures/l4-prefix-b.webp
    caption: "保存图像 近景：文件名前缀 已改成 Anima/L4_B（框出）"
  - id: l4-canvas-route-b
    src: ../../assets/figures/l4-canvas-route-b.webp
    caption: "整幅画布：路线 B 搭完的样子。Anima T2T 右边、保存图像 下面一排 缩放Latent（比例）、K采样器、VAE解码、保存图像，四条线从 Anima T2T 右边的圆点过来"
  - id: l4-running-b
    src: ../../assets/figures/l4-running-b.webp
    caption: "运行中：「运行」旁边的 × 是红色，「1 个活动任务」；路线 B 的 K采样器 带上蓝框，顶上一条进度条（框出）；Anima T2T 上没有进度条，底图走的是缓存"
  - id: l4-route-b
    src: ../../assets/figures/l4-route-b.webp
    caption: "照课文做出来的路线 B，实际出的图：1536 × 1536，二次采样 denoise 0.4。构图不变，头发丝、樱花、衣褶都是重新画出来的"
  - id: l4-search-encode
    src: ../../assets/figures/l4-search-encode.webp
    caption: "加节点搜索框：输入 VAEEncode 之后第一条 VAE编码（框出），下面 模型 / Latent"
  - id: l4-encode-placed
    src: ../../assets/figures/l4-encode-placed.webp
    caption: "放到 缩放图像（像素） 下面的 VAE编码：左边 像素、vae 两个圆点，右边一个 Latent 圆点"
  - id: l4-link-scale-encode
    src: ../../assets/figures/l4-link-scale-encode.webp
    caption: "缩放图像（像素） 右边的「图像」圆点连到 VAE编码 左边的「像素」圆点"
  - id: l4-link-vae-encode
    src: ../../assets/figures/l4-link-vae-encode.webp
    caption: "Anima T2T 右边最下面的圆点 VAE 连到 VAE编码 左边的 vae 圆点；Anima T2T 的 VAE 现在接着子图外面的两个节点"
  - id: l4-ksampler-c-placed
    src: ../../assets/figures/l4-ksampler-c-placed.webp
    caption: "放到 VAE编码 右边的 K采样器：第三个 K采样器（子图里面一个、路线 B 一个、这里一个），默认值和刚才一样"
  - id: l4-link-encode-ksampler-c
    src: ../../assets/figures/l4-link-encode-ksampler-c.webp
    caption: "VAE编码 右边的 Latent 圆点（编号 1）连到 K采样器 左边的「Latent图像」圆点（编号 2）"
  - id: l4-links-ksampler-c
    src: ../../assets/figures/l4-links-ksampler-c.webp
    caption: "Anima T2T 右边的 model、positive、negative 三个圆点各拖一条线到 K采样器 左边的 模型、正面条件、负面条件：三条线并排过来"
  - id: l4-ksampler-c-params
    src: ../../assets/figures/l4-ksampler-c-params.webp
    caption: "路线 C 的 K采样器 近景：六栏 42、30、4.0、euler、simple、0.4，种子框右边是铅笔图标"
  - id: l4-decode-c-placed
    src: ../../assets/figures/l4-decode-c-placed.webp
    caption: "放到 K采样器 右边的 VAE解码，两条线已接上：K采样器 的 Latent 到它的 Latent，Anima T2T 的 VAE 到它的 vae"
  - id: l4-save-c-placed
    src: ../../assets/figures/l4-save-c-placed.webp
    caption: "放到 VAE解码 右边的 保存图像，图片 已接上 VAE解码 的 图像，文件名前缀 已改成 Anima/L4_C（框出）"
  - id: l4-canvas-route-c
    src: ../../assets/figures/l4-canvas-route-c.webp
    caption: "整幅画布：路线 C 搭完的样子。缩放图像（像素） 下面一排 VAE编码、K采样器、VAE解码、保存图像，在路线 A 和路线 B 之间"
  - id: l4-running-c
    src: ../../assets/figures/l4-running-c.webp
    caption: "运行中：「运行」旁边的 × 是红色，「1 个活动任务」；路线 C 的 K采样器 带上蓝框和进度条（框出）"
  - id: l4-route-c
    src: ../../assets/figures/l4-route-c.webp
    caption: "照课文做出来的路线 C，实际出的图：1536 × 1536，放大模型放大后图生图 denoise 0.4。和路线 B 同一个构图，边缘更干净"
  - id: l4-three-results
    src: ../../assets/figures/l4-three-results.webp
    caption: "三个 保存图像 并排：前缀 Anima/L4_A、Anima/L4_B、Anima/L4_C 的各一张预览，底下都写着 1536 × 1536；节点上的预览只有几百像素，看细节要去输出目录打开原文件"
  - id: l4-output-folder
    src: ../../assets/figures/l4-output-folder.webp
    caption: "输出目录 Anima 文件夹的文件列表（按实际出的那几张生成，不是文件管理器截图）：L4_A_00001_.png、L4_B_00001_.png、L4_C_00001_.png，各 1536 × 1536，按修改时间排"
  - id: l4-lab-log-routes
    src: ../../assets/figures/l4-lab-log-routes.webp
    caption: "实验记录本：「生成扫描」之后表里多了三行，只有 其它变量 一列不同：路线 A 只放大、路线 B Latent 放大 + 二次采样、路线 C 放大模型 + 图生图；目的 一列都是 放大三路线"
  - id: l4-float-03
    src: ../../assets/figures/l4-float-03.webp
    caption: "路线 B 的 K采样器 正下方的 浮点数：值 一栏显示 0.3"
  - id: l4-float-04
    src: ../../assets/figures/l4-float-04.webp
    caption: "第二个 浮点数，正下方，值 一栏显示 0.4"
  - id: l4-float-05
    src: ../../assets/figures/l4-float-05.webp
    caption: "第三个 浮点数，值 一栏显示 0.5；三个 浮点数 上下排成一列"
  - id: l4-list-added
    src: ../../assets/figures/l4-list-added.webp
    caption: "三个 浮点数 中间那个右边的 创建列表：左边两个空的圆点 input0、input1，右边一个圆点写着「列表」"
  - id: l4-link-03-list
    src: ../../assets/figures/l4-link-03-list.webp
    caption: "0.3 右边的圆点连到 创建列表 的 input0"
  - id: l4-link-04-list
    src: ../../assets/figures/l4-link-04-list.webp
    caption: "0.4 右边的圆点连到 input1；下面多出 input2"
  - id: l4-link-05-list
    src: ../../assets/figures/l4-link-05-list.webp
    caption: "0.5 右边的圆点连到 input2；下面多出一个空口 input3"
  - id: l4-link-list-denoise
    src: ../../assets/figures/l4-link-list-denoise.webp
    caption: "创建列表 右边的「列表」圆点连到 K采样器（接着 缩放Latent（比例） 的那个）的 降噪 那一栏：数字框变成了输入圆点，一条线从 创建列表 过来"
  - id: l4-prefix-denoise
    src: ../../assets/figures/l4-prefix-denoise.webp
    caption: "路线 B 的 保存图像 近景：文件名前缀 已改成 Anima/L4_denoise（框出）"
  - id: l4-grid-added
    src: ../../assets/figures/l4-grid-added.webp
    caption: "放到 VAE解码（路线 B 那个）下面的 图像表格：左边一个「图像」圆点，一栏「列数」4，底部一个「显示高级输入」按钮，角上有个 BETA 角标"
  - id: l4-grid-advanced
    src: ../../assets/figures/l4-grid-advanced.webp
    caption: "点了「显示高级输入」之后：多出三栏 单元格宽度 256、单元格高度 256、间距 4"
  - id: l4-grid-params
    src: ../../assets/figures/l4-grid-params.webp
    caption: "图像表格 近景：列数 3、单元格宽度 512、单元格高度 512、间距 4"
  - id: l4-link-decode-grid
    src: ../../assets/figures/l4-link-decode-grid.webp
    caption: "VAE解码 右边的「图像」圆点连到 图像表格 左边的「图像」圆点；VAE解码 的输出现在同时接着 保存图像 和 图像表格"
  - id: l4-save-grid-placed
    src: ../../assets/figures/l4-save-grid-placed.webp
    caption: "放到 图像表格 右边的 保存图像：左边「图片」圆点空着，文件名前缀 还是默认值"
  - id: l4-link-grid-save
    src: ../../assets/figures/l4-link-grid-save.webp
    caption: "图像表格 右边的「图像」圆点连到 保存图像 左边的「图片」圆点"
  - id: l4-prefix-grid
    src: ../../assets/figures/l4-prefix-grid.webp
    caption: "保存图像 近景：文件名前缀 已改成 Anima/L4_denoise_grid（框出）"
  - id: l4-canvas-sweep
    src: ../../assets/figures/l4-canvas-sweep.webp
    caption: "整幅画布：扫描搭完的样子。K采样器（路线 B）下面一列三个 浮点数 和 创建列表，一条线从 创建列表 的「列表」回到 K采样器 的 降噪；VAE解码 下面 图像表格 和它的 保存图像"
  - id: l4-running-sweep
    src: ../../assets/figures/l4-running-sweep.webp
    caption: "运行中：「运行」旁边的 × 是红色，「1 个活动任务」；任务队列面板里「全部」一条和「K采样器」自己这一遍各有一个百分比（三张一批，「全部」那一条走得慢）；路线 B 的 K采样器 带上蓝框和进度条"
  - id: l4-denoise-grid
    src: ../../assets/figures/l4-denoise-grid.webp
    caption: "照课文做出来的拼图，实际出的图：一行三格，1544 × 512，从左到右 denoise 0.3、0.4、0.5。三格乍看一样，差别在头发丝、眼睛和嘴的形状"
  - id: l4-lab-log-denoise
    src: ../../assets/figures/l4-lab-log-denoise.webp
    caption: "实验记录本：「生成扫描」之后又多了三行，只有 denoise 一列不同：0.3、0.4、0.5；目的 一列是 二次采样 denoise 三档"
  - id: l4-unplug-denoise
    src: ../../assets/figures/l4-unplug-denoise.webp
    caption: "把 降噪 上的线拔掉、按 Esc 关掉搜索框之后：K采样器 的 降噪 那一栏变回数字框，显示 0.40"
  - id: l4-denoise-restored
    src: ../../assets/figures/l4-denoise-restored.webp
    caption: "K采样器 近景：降噪 一栏是你定的起点，课文是 0.40"
  - id: l4-prefix-b-again
    src: ../../assets/figures/l4-prefix-b-again.webp
    caption: "保存图像 近景：文件名前缀 改回了 Anima/L4_B（框出）"
  - id: l4-delete-grid
    src: ../../assets/figures/l4-delete-grid.webp
    caption: "删掉 图像表格 之后：VAE解码 的 图像 直接接到了它右边那个 保存图像 的 图片 圆点上（线没断，编号 1）；VAE解码 下面只剩这一个 保存图像"
  - id: l4-delete-save-grid
    src: ../../assets/figures/l4-delete-save-grid.webp
    caption: "再删掉那个 保存图像 之后：VAE解码 下面空了；三个 浮点数 和 创建列表 还在 K采样器 下面"
  - id: l4-baseline
    src: ../../assets/figures/l4-baseline.webp
    caption: "实验记录本：实验表下面的「今日基线」表多出一行，模型 base-v1.0、euler / simple、cfg 4、steps 30、denoise 1，复盘 一栏写着放大那一句"
  - id: l4-denoise-030
    src: ../../assets/figures/l4-denoise-030.webp
    caption: "二次采样 denoise 0.3：几乎不改，只锐化线条"
    group: 二次采样 denoise
  - id: l4-denoise-040
    src: ../../assets/figures/l4-denoise-040.webp
    caption: "denoise 0.4：补细节、不改构图（Anima 起点值）"
    group: 二次采样 denoise
  - id: l4-denoise-050
    src: ../../assets/figures/l4-denoise-050.webp
    caption: "denoise 0.5：明显重绘，五官可能变"
    group: 二次采样 denoise
transfers: true
sources:
  - badge: 官方
    url: https://docs.comfy.org/zh/tutorials/basic/upscale
    note: "官方放大教程：两段式（Latent 放大 + 二次采样）"
  - badge: 官方
    url: https://docs.comfy.org/zh/tutorials/utility/image-upscale
    note: 官方放大总览；Z-Image-Turbo 2K 模板的 denoise 区间参考
  - badge: 社区
    url: https://huggingface.co/circlestone-labs/Anima/discussions/163
    note: "HF 讨论区 #163：非分块放大不超过 1.5×"
  - badge: 社区
    url: https://huggingface.co/circlestone-labs/Anima/discussions/204
    note: "HF 讨论区 #204：1024² 1.5× / 1536² 1.3×；动漫放大模型"
  - badge: 作者
    url: https://civitai.com/models/2540444
    note: "Highres / Aesthetic Boost：1536 甚至 2048 不散架"
  - badge: 社区
    url: https://note.com/hkmclab/n/ne39ca8184d79
    note: "HKMC_AILab：Hires.Fix + Refiner 的推荐做法（非模型作者）"
verified: 2026-12-04
---

阶段 2 的结论是约 1 MP 最佳：直接出 1536² 以上，重复人像、构图崩坏都会冒出来。想要大图，办法是先在约 1 MP 定构图，再放大补细节。这一课把 T2T 出的底图用三条路线放大成三张 1536²，并排看差别：路线 A 最快，B 最常用，C 最稳，再在路线 B 上扫一遍二次采样的降噪。T2T 另存一份叫 L4，T2T 本身不动。

## 另存一份来放大

放大是在 T2T 出的底图上接着做。先另存一份，T2T 留着不动。

#### 第 1 步 点侧栏的「工作流」，点 T2T

点侧栏的「工作流」，在列表里点 T2T。

你会看到：画布上是三个节点：分辨率选择器、Anima T2T、保存图像，标签页叫 T2T。Anima T2T 右边只有一个 图像 圆点。

不对的话：侧栏「工作流」里没有 T2T。回 03-03，在那张叫 T2T 的标签页上按 `Ctrl+S` 存下来再来。

![l4-open-t2t](figure:l4-open-t2t)

#### 第 2 步 在 T2T 的标签页上点右键，点「另存为」，输入 `L4`

把鼠标放到顶栏 T2T 那张标签页上，点右键，点「另存为」。输入框里预填着 T2T 且已经全选，输入 `L4`，点「确认」。

你会看到：多出一个叫 L4 的标签页，T2T 的标签页还在。

不对的话：按了 `Ctrl+S`，什么都没弹。存过的工作流上 `Ctrl+S` 是直接存回 T2T。回到标签页上点右键。

![l4-tab-l4](figure:l4-tab-l4)

#### 第 3 步 看一眼 Anima T2T 上的开关

看一眼 Anima T2T 最下面一栏的开关。

你会看到：开关是关着的。关着就是 Base、30 步、cfg 4，不挂 Turbo LoRA，底图和 03-03 一样。

不对的话：开关开着。点一下关上。

![l4-switch-off](figure:l4-switch-off)

## 给蓝图副本再露几个口

Anima T2T 右边只有 图像 一个口。放大要用的东西都在子图里面：K采样器 吐出来的 Latent、模型、正负条件、VAE。进子图，把这几个口露出来。改的是 L4 里这一份副本，节点库里的蓝图不变。

#### 第 4 步 点 Anima T2T 底部的「进入子图」

点 Anima T2T 最底下那栏的「进入子图」。

你会看到：顶栏多出一条面包屑，写着 L4 / Anima T2T。画布上是子图里面：17 个节点缩到一半多一点，分成几组。最左边一列是 UNet加载器、加载CLIP、加载VAE，被左边的「工作流」面板压着，只露出右边一截；中间是 Positive、Negative、几个 切换 和 K采样器；K采样器 右边是 VAE解码。再往右的输出括号藏在右侧面板后面，还看不到。

不对的话：双击了方块，弹出了改名框。按 `Esc`。双击进不去子图，要点「进入子图」。

![l4-subgraph-inside](figure:l4-subgraph-inside)

最右边那个节点是输出括号，画成一个右括号，括号里一行一个圆点，是子图的输出口：里面的线拖到它上面，外面方块右边就多一个口。最左边还有一个左括号，是输入括号，width、height 两条线从那里进来。01-02 看官方子图时见过它们。

#### 第 5 步 点「工作流」面板右上角的 ×，把面板收起来

点左侧「工作流」面板右上角的 ×。

你会看到：面板收起来，画布从窗口左缘开始，三个加载器露出右边一截。

![l4-sidebar-closed-inside](figure:l4-sidebar-closed-inside)

面板的右边缘压在 加载VAE 的 VAE 圆点上，先收掉它，一会儿才拖得到那个圆点。

#### 第 6 步 在空白处按住左键往左拖一下画布

在画布下方的空白处按住左键，往左拖。拖到最右边的输出括号整个从右侧面板后面露出来。括号右边离面板还要空着大约一个节点宽，再松手。等一下放大括号时，名字要占这么宽。

你会看到：17 个节点整体往左挪，输出括号露在右侧面板左边，括号右边空出一截。最左边 加载VAE 右边的 VAE 圆点还在左边图标栏的右边。

别拖多：再往左，加载VAE 就被图标栏盖住了，第 11 步拖不到它。

不对的话：拖出了一个框，节点带上白边。按着 `Ctrl`，那是框选。在空白处点一下取消，松开 `Ctrl` 再拖。

不对的话：一个节点跟着鼠标走。起点落在了节点上。换一块没有节点的格子再拖。

![l4-canvas-shifted-inside](figure:l4-canvas-shifted-inside)

最右边的括号近看是这样。里面只有一行，一个圆点接着从 VAE解码 来的线，右边写着 图像；这一行下面有一个灰色的小圆点，是空位：

![l4-output-bracket](figure:l4-output-bracket)

#### 第 7 步 把 K采样器 的 Latent 拖到括号最下面的灰点上

从 K采样器 右边的「Latent」圆点按住左键，拖到括号最下面的灰点上松手。

你会看到：括号里多一行，左边一个圆点、右边写着 LATENT，一条粉色的线从 K采样器 过来。灰点下移到了最下面。

不对的话：松手在空白处，弹出了搜索框。没对准灰点。按一下 `Esc` 关掉搜索框，从 Latent 圆点重拖，线头落在灰点上再松手。`Esc` 只按一下，按多了会退出子图。

不对的话：画布上只剩三个节点，面包屑没了。`Esc` 按多了，退出了子图。点 Anima T2T 底部的「进入子图」再进去，面包屑又是 L4 / Anima T2T。

![l4-link-latent-output](figure:l4-link-latent-output)

Latent 是 K采样器 吐出来的那块没解码的图，00-01 说的 Latent 那一段，VAE解码 之前的东西。路线 B 要直接放大它，所以先把它露出来；为什么放大它比放大像素图省事，到路线 B 再说。

#### 第 8 步 把 切换 的 输出 拖到灰点上

从管模型那个 切换 右边的「输出」圆点按住左键，拖到括号最下面的灰点上松手。

你会看到：括号里又多一行 output，紫色的线从 切换 过来。

![l4-link-model-output](figure:l4-link-model-output)

#### 第 9 步 把 Positive 的 条件 拖到灰点上

从 Positive 右边的「条件」圆点按住左键，拖到灰点上松手。

你会看到：括号里又多一行 CONDITIONING，橙色的线从 Positive 过来。

![l4-link-positive-output](figure:l4-link-positive-output)

#### 第 10 步 把 Negative 的 条件 拖到灰点上

从 Negative 右边的「条件」圆点按住左键，拖到灰点上松手。

你会看到：括号里又多一行 CONDITIONING_1。两条都叫 CONDITIONING，分不清哪条是正面，下面改名。

![l4-link-negative-output](figure:l4-link-negative-output)

#### 第 11 步 把 加载VAE 的 VAE 拖到灰点上

从最左边 加载VAE 右边的「VAE」圆点按住左键，拖到灰点上松手。

你会看到：括号里又多一行 VAE，红色的线从最左边过来。六行从上到下是 图像、LATENT、output、CONDITIONING、CONDITIONING_1、VAE。

不对的话：看不到 加载VAE，它被左边的图标栏盖住了。第 6 步拖多了。在空白处按住左键往右拖回一点，别让括号回到面板后面。

![l4-link-vae-output](figure:l4-link-vae-output)

#### 第 12 步 在括号上滚轮向上滚，放大

把鼠标放到括号上，滚轮向上滚，滚到括号里的字看得清。

你会看到：括号变大，六行的字看得清；别的节点被推到两边。

不对的话：括号跑到面板后面或者字被面板挡住一截。滚轮时鼠标没放在括号上，或者第 6 步拖少了。在空白处按住左键往左拖一下画布，把括号拖出来，再把鼠标放到括号上滚。

![l4-bracket-zoomed](figure:l4-bracket-zoomed)

#### 第 13 步 双击括号右边 LATENT 那几个字

双击括号右边 LATENT 那几个字。

你会看到：括号右边弹出一个小框，标题 Slot name，输入框里的 LATENT 已经全选，右边一个 OK。

不对的话：没弹框。双击落在括号的弧线或圆点上了。双击右边的那几个字。

不对的话：弹出了加节点的搜索框。双击落在空白处了。按 `Esc` 关掉，看准字再双击。

![l4-rename-input](figure:l4-rename-input)

#### 第 14 步 输入 `latent`，回车

输入 `latent`，回车。

你会看到：那一行的字变成 latent，小框没了。

![l4-rename-latent](figure:l4-rename-latent)

改的只是括号旁边显示的名字，叫显示名；括号里那一行的真名还是 LATENT，线怎么接都不变。

#### 第 15 步 双击 output 那一行，输入 `model`，回车

双击括号右边 output 那几个字，输入 `model`，回车。

你会看到：那一行的字变成 model。

![l4-rename-model](figure:l4-rename-model)

#### 第 16 步 双击 CONDITIONING 那一行，输入 `positive`，回车

双击括号右边 CONDITIONING 那几个字，输入 `positive`，回车。

你会看到：那一行的字变成 positive。

![l4-rename-positive](figure:l4-rename-positive)

#### 第 17 步 双击 CONDITIONING_1 那一行，输入 `negative`，回车

双击括号右边 CONDITIONING_1 那几个字，输入 `negative`，回车。

你会看到：那一行的字变成 negative。六行从上到下是 图像、latent、model、positive、negative、VAE。

![l4-rename-negative](figure:l4-rename-negative)

#### 第 18 步 点面包屑上的 L4

点顶栏面包屑上的 L4。

你会看到：回到外面，面包屑没了，画布上还是 分辨率选择器、Anima T2T、保存图像 三个节点。Anima T2T 右边从上到下多了五个圆点：latent、model、positive、negative、VAE，方块长高了一截。

不对的话：方块没变。还在子图里面。看顶栏的面包屑，点前面那段 L4。

![l4-node-outputs](figure:l4-node-outputs)

现在画布上是这样：

![l4-canvas-outputs](figure:l4-canvas-outputs)

改的是 L4 里这一份副本。节点库里的蓝图 Anima T2T 没变，T2T 那张工作流也没变；以后要用这几个口的工作流，照这个办法在自己那份副本上加。想让蓝图也带上这几个口，到节点库里点它那一行悬停出来的「编辑」，在里面照样拖。

## 路线 A 只放大不重画

路线 A 不重画：用放大模型把像素图放大 4 倍，再缩回 1536²。节点摆在 Anima T2T 上方。

#### 第 19 步 在空白处滚轮向下滚，缩小画布

把鼠标放到画布空白处，滚轮向下滚两下。

你会看到：三个节点变小，Anima T2T 上方和右边空出地方。

不对的话：画布没缩。鼠标放在了节点或右侧面板上。放到空白处再滚。

![l4-zoomed-out](figure:l4-zoomed-out)

#### 第 20 步 在 Anima T2T 上方的空白处双击，输入 `UpscaleModelLoader`，回车

在 Anima T2T 上方的空白处双击，输入 `UpscaleModelLoader`，回车。

你会看到：搜索框里第一条叫 加载放大模型。回车后一个节点跟着鼠标走。

不对的话：加出来的是别的节点，比如 加载Latent放大模型。回车前鼠标挪进了搜索框，悬停到了别的那一行上。按 `Delete` 删掉，重新搜，输完字直接回车，鼠标别动。

![l4-search-upscale-loader](figure:l4-search-upscale-loader)

#### 第 21 步 把它放到 Anima T2T 正上方，点一下

把 加载放大模型 放到 Anima T2T 正上方，点一下。

你会看到：加载放大模型 节点，一栏 模型名称，已经是 `4x_IllustrationJaNai_V1_ESRGAN_135k.pth`；右边一个 放大模型 圆点。

不对的话：模型名称 是别的文件。这台机器装了不止一个放大模型，点开下拉选 `4x_IllustrationJaNai_V1_ESRGAN_135k.pth`。

不对的话：下拉里没有这个文件。回[模型文件清单](/resources/model-files/)，把它放进 `models\upscale_models\`，放好后按 `R`。

![l4-upscale-loader-placed](figure:l4-upscale-loader-placed)

放大模型是专门做放大的小模型，几十 MB，只认像素图，不重画：它知道线条要干净，把边缘描实。动漫向的模型在 Anima 的平涂线条上最干净，写实向的会把线条锐化过头。

#### 第 22 步 在 加载放大模型 右边的空白处双击，输入 `ImageUpscaleWithModel`，回车

在 加载放大模型 右边的空白处双击，输入 `ImageUpscaleWithModel`，回车。

你会看到：搜索框里只有一条，使用模型放大图像。回车后节点跟着鼠标走。

![l4-search-upscale-image](figure:l4-search-upscale-image)

#### 第 23 步 把它放到 加载放大模型 右边，点一下

把 使用模型放大图像 放到 加载放大模型 右边，点一下。

你会看到：左边 放大模型、图像 两个圆点，右边一个 图像 圆点。节点上还没有图，运行后才有。

![l4-upscale-image-placed](figure:l4-upscale-image-placed)

#### 第 24 步 把 加载放大模型 的 放大模型 连到 使用模型放大图像 的 放大模型

从 加载放大模型 右边的「放大模型」圆点按住左键，拖到 使用模型放大图像 左边的「放大模型」圆点上松手。

你会看到：线连上了。

![l4-link-upscale-model](figure:l4-link-upscale-model)

#### 第 25 步 把 Anima T2T 的 图像 连到 使用模型放大图像 的 图像

从 Anima T2T 右边的「图像」圆点按住左键，拖到 使用模型放大图像 左边的「图像」圆点上松手。

你会看到：一条蓝色的线从 Anima T2T 往上走，接到 使用模型放大图像 上。

![l4-link-image-upscale](figure:l4-link-image-upscale)

这一步做的是 4 倍：1024 × 1024 变成 4096 × 4096，一千六百万像素。所以后面还要缩回来。

#### 第 26 步 在 使用模型放大图像 右边的空白处双击，输入 `ImageScaleToTotalPixels`，回车

在使用模型放大图像 右边的空白处双击，输入 `ImageScaleToTotalPixels`，回车。

你会看到：搜索框里只有一条，缩放图像（像素）。03-01 用过它。

![l4-search-scale-pixels](figure:l4-search-scale-pixels)

#### 第 27 步 把它放到 使用模型放大图像 右边，点一下

把 缩放图像（像素） 放到 使用模型放大图像 右边，点一下。

你会看到：中间两栏 缩放算法 nearest-exact、像素数量 1.00，底部一个「显示高级输入」按钮。

![l4-scale-placed](figure:l4-scale-placed)

缩放图像（像素） 按总像素缩图，这里用它把 4096² 缩回目标尺寸。

#### 第 28 步 把 使用模型放大图像 的 图像 连到 缩放图像（像素） 的 图像

从 使用模型放大图像 右边的「图像」圆点拖到 缩放图像（像素） 左边的「图像」圆点上松手。

你会看到：线连上了。

![l4-link-upscale-scale](figure:l4-link-upscale-scale)

#### 第 29 步 点 缩放算法，选 `lanczos`

点 缩放图像（像素） 的 缩放算法 下拉框，选 `lanczos`。

你会看到：缩放算法 一栏显示 lanczos。

![l4-scale-method](figure:l4-scale-method)

#### 第 30 步 点 像素数量，`Ctrl+A`，输入 `2.25`，回车

点 缩放图像（像素） 的 像素数量 数字框，`Ctrl+A`，输入 `2.25`，回车。

你会看到：像素数量 一栏显示 2.25。

![l4-scale-megapixels](figure:l4-scale-megapixels)

像素数量 以 1024 × 1024 为 1 算：1536 × 1536 是 2.36 MP，按 1024² 算是 2.25。填 2.36 出来的是 1568 × 1568。

#### 第 31 步 点「显示高级输入」

点 缩放图像（像素） 底部的「显示高级输入」。

你会看到：多出一栏 分辨率步数 1，带一圈蓝色。按钮变成「隐藏高级输入」。

![l4-scale-advanced](figure:l4-scale-advanced)

#### 第 32 步 点 分辨率步数，`Ctrl+A`，输入 `16`，回车

点 分辨率步数 的数字框，`Ctrl+A`，输入 `16`，回车。

你会看到：三栏 lanczos、2.25、16。

![l4-scale-steps](figure:l4-scale-steps)

分辨率步数 16 让缩完的宽高都是 16 的倍数，模型认这个。

#### 第 33 步 在 缩放图像（像素） 右边的空白处双击，输入 `SaveImage`，回车

在 缩放图像（像素） 右边的空白处双击，输入 `SaveImage`，回车。

你会看到：搜索框里第一条 保存图像。回车后节点跟着鼠标走。

不对的话：加出来的是别的节点，比如 保存图像（网络接口）。回车前鼠标挪进了搜索框。按 `Delete` 删掉，重新搜，输完字直接回车，鼠标别动。

![l4-search-save-a](figure:l4-search-save-a)

#### 第 34 步 把它放到 缩放图像（像素） 右边，点一下

把 保存图像 放到 缩放图像（像素） 右边，点一下。

你会看到：保存图像 落下来，左边「图片」输入圆点空着，文件名前缀 一栏还是默认值。

![l4-save-a-placed](figure:l4-save-a-placed)

#### 第 35 步 把 缩放图像（像素） 的 图像 连到 保存图像 的 图片

从 缩放图像（像素） 右边的「图像」圆点拖到 保存图像 左边的「图片」圆点上松手。

你会看到：一条蓝色的线连上。

![l4-link-scale-save](figure:l4-link-scale-save)

#### 第 36 步 把文件名前缀改成 `Anima/L4_A`

点 保存图像 的「文件名前缀」文本框，`Ctrl+A` 全选，输入 `Anima/L4_A`，回车。

你会看到：框里显示 Anima/L4_A。这一课有三条路线，各用各的前缀：A、B、C。

![l4-prefix-a](figure:l4-prefix-a)

现在画布上是这样：

![l4-canvas-route-a](figure:l4-canvas-route-a)

#### 第 37 步 点「运行」

点顶栏的「运行」。

你会看到：「运行」旁边的 × 变成红色（取消），「0 个活动任务」变成「1 个活动任务」。Anima T2T 方块带上蓝框，顶上有一条细细的进度条：K采样器 在子图里面，底图重出时只有这一条。

![l4-running-a](figure:l4-running-a)

#### 第 38 步 等 × 变回灰色

等「运行」旁边的 × 变回灰色、进度条走完。这次底图的 30 步加放大，一分钟左右。

你会看到：保存图像 里出一张 1536 × 1536 的图，和下面这张一样。

不对的话：出的是 1568 × 1568。像素数量 填成了 2.36。回第 30 步改成 2.25 再运行。

![l4-route-a](figure:l4-route-a)

和 01-01 那张同一个构图，线条变实、边缘干净；凑近看没有多出一根发丝、一朵樱花。这就是只放大不重画。

## 路线 B 潜空间放大后二次采样

路线 B 不碰像素：把 K采样器 吐出来的 Latent 直接放大 1.5 倍，再让一个 K采样器 在它上面跑一遍，降噪 不取 1，只补细节不改构图。节点摆在 Anima T2T 右边、保存图像 下面。

#### 第 39 步 在 Anima T2T 右边、保存图像 下面的空白处双击，输入 `LatentUpscaleBy`，回车

在 Anima T2T 右边、保存图像 下面的空白处双击，输入 `LatentUpscaleBy`，回车。

你会看到：搜索框里第一条 缩放Latent（比例）。回车后节点跟着鼠标走。

![l4-search-latent-upscale](figure:l4-search-latent-upscale)

#### 第 40 步 把它放到 Anima T2T 右边、保存图像 下面，点一下

把 缩放Latent（比例） 放到 Anima T2T 右边、保存图像 下面，点一下。

你会看到：左边一个 Latent 圆点，中间两栏 缩放算法 nearest-exact、缩放比例 1.50，右边一个 Latent 圆点。

![l4-latent-upscale-placed](figure:l4-latent-upscale-placed)

这是潜空间放大：Latent 是一块压缩过的图，直接在它上面插值，不用先解码成像素再编回去。省了一次编解码，所以路线 B 最常用。

#### 第 41 步 把 Anima T2T 的 latent 连到 缩放Latent（比例） 的 Latent

从 Anima T2T 右边第二个圆点 latent 按住左键，拖到 缩放Latent（比例） 左边的「Latent」圆点上松手。

你会看到：线连上了。

![l4-link-latent-upscale](figure:l4-link-latent-upscale)

#### 第 42 步 点 缩放算法，选 `bislerp`

点 缩放Latent（比例） 的 缩放算法 下拉框，选 `bislerp`。

你会看到：缩放算法 一栏显示 bislerp。缩放比例 保持 1.50，1024 放大 1.5 倍正好是 1536。

![l4-latent-upscale-method](figure:l4-latent-upscale-method)

bislerp 是潜空间专用的插值算法。潜空间里没有像素，插值出来的结果偏软，所以路线 B 的线条略糊。

#### 第 43 步 在 缩放Latent（比例） 右边的空白处双击，输入 `KSampler`，回车

在 缩放Latent（比例） 右边的空白处双击，输入 `KSampler`，回车。

你会看到：搜索框里第一条 K采样器。回车后节点跟着鼠标走。

![l4-search-ksampler-b](figure:l4-search-ksampler-b)

#### 第 44 步 把它放到 缩放Latent（比例） 右边，点一下

把 K采样器 放到 缩放Latent（比例） 右边，点一下。

你会看到：K采样器，和子图里面那个长得一样，种子 0、步数 20、cfg 8.0、降噪 1.00，还没有连线。

![l4-ksampler-b-placed](figure:l4-ksampler-b-placed)

这是子图外面的第一个 K采样器，课文叫它路线 B 的 K采样器。在放大后的 Latent 上再跑一遍采样器，叫二次采样：降噪 不取 1，只在原来的基础上补细节。它和子图里面的 K采样器 共用 模型、正面条件、负面条件，这三样从刚露出来的 model、positive、negative 口拿。

#### 第 45 步 把 缩放Latent（比例） 的 Latent 连到 K采样器 的 Latent图像

从 缩放Latent（比例） 右边的「Latent」圆点拖到 K采样器 左边的「Latent图像」圆点上松手。

你会看到：线连上了。

![l4-link-upscale-ksampler-b](figure:l4-link-upscale-ksampler-b)

#### 第 46 步 把 Anima T2T 的 model 连到 K采样器 的 模型

从 Anima T2T 右边的 model 圆点按住左键，拖到 K采样器 左边的「模型」圆点上松手。

你会看到：线连上了。

![l4-link-model-b](figure:l4-link-model-b)

#### 第 47 步 把 positive 连到 正面条件

从 Anima T2T 右边的 positive 圆点拖到 K采样器 左边的「正面条件」圆点上松手。

你会看到：线连上了。

![l4-link-positive-b](figure:l4-link-positive-b)

#### 第 48 步 把 negative 连到 负面条件

从 Anima T2T 右边的 negative 圆点拖到 K采样器 左边的「负面条件」圆点上松手。

你会看到：线连上了。K采样器 左边四个圆点都接着线。

![l4-link-negative-b](figure:l4-link-negative-b)

#### 第 49 步 填 K采样器 的参数

点 K采样器 种子框右边的按钮，在小面板里点「固定值」，按 `Esc` 关掉面板。然后照着图填：种子 `42`、步数 `30`、cfg `4`、降噪 `0.4`。采样器名称 euler、调度器 simple 不动。数字框点一下直接输，回车确认。

你会看到：六栏从上到下是 42、30、4.0、euler、simple、0.4，种子框右边的按钮是铅笔图标。

不对的话：种子框右边的按钮是「随机值」的样子。点它，选「固定值」，再按 `Esc`。

不对的话：步数是 20、cfg 是 8.0。刚加的 K采样器 默认就是这样，这两栏要自己填。

![l4-ksampler-b-params](figure:l4-ksampler-b-params)

降噪 是二次采样唯一的旋钮。调大重画得多：0.5 起五官可能变，0.6 以上构图开始漂。调小只锐化线条：0.3 以下几乎没动。0.4 是起点值，这一课最后一节扫它。

#### 第 50 步 在 K采样器 右边的空白处双击，输入 `VAEDecode`，回车

在 K采样器 右边的空白处双击，输入 `VAEDecode`，回车。

你会看到：搜索框里第一条 VAE解码。回车后节点跟着鼠标走。

![l4-search-decode-b](figure:l4-search-decode-b)

#### 第 51 步 把它放到 K采样器 右边，点一下

把 VAE解码 放到 K采样器 右边，点一下。

你会看到：左边 Latent、vae 两个圆点，右边一个 图像 圆点。

![l4-decode-b-placed](figure:l4-decode-b-placed)

#### 第 52 步 把 K采样器 的 Latent 连到 VAE解码 的 Latent

从 K采样器 右边的「Latent」圆点拖到 VAE解码 左边的「Latent」圆点上松手。

你会看到：线连上了。

![l4-link-ksampler-decode-b](figure:l4-link-ksampler-decode-b)

#### 第 53 步 把 Anima T2T 的 VAE 连到 VAE解码 的 vae

从 Anima T2T 右边最下面的 VAE 圆点按住左键，拖到 VAE解码 左边的「vae」圆点上松手。

你会看到：线连上了。

不对的话：找不到 VAE。它是 Anima T2T 右边最下面那个圆点，在 negative 下面。

![l4-link-vae-decode-b](figure:l4-link-vae-decode-b)

#### 第 54 步 在 VAE解码 右边的空白处双击，输入 `SaveImage`，回车，放到 VAE解码 右边

在 VAE解码 右边的空白处双击，输入 `SaveImage`，回车，把 保存图像 放到 VAE解码 右边点一下。

你会看到：保存图像 落下来，左边「图片」圆点空着，文件名前缀 还是默认值。

![l4-save-b-placed](figure:l4-save-b-placed)

#### 第 55 步 把 VAE解码 的 图像 连到 保存图像 的 图片

从 VAE解码 右边的「图像」圆点拖到 保存图像 左边的「图片」圆点上松手。

你会看到：线连上了。

![l4-link-decode-save-b](figure:l4-link-decode-save-b)

#### 第 56 步 把文件名前缀改成 `Anima/L4_B`

点这个 保存图像 的「文件名前缀」文本框，`Ctrl+A` 全选，输入 `Anima/L4_B`，回车。

你会看到：框里显示 Anima/L4_B。

![l4-prefix-b](figure:l4-prefix-b)

现在画布上是这样：

![l4-canvas-route-b](figure:l4-canvas-route-b)

#### 第 57 步 点「运行」

点顶栏的「运行」。

你会看到：× 变成红色，「1 个活动任务」。路线 B 的 K采样器 带上蓝框，顶上一条进度条。Anima T2T 上没有进度条：底图没变，走的是缓存。

![l4-running-b](figure:l4-running-b)

中间重启过 ComfyUI 的话缓存没了，Anima T2T 上也会走一遍进度条，多等半分钟。

#### 第 58 步 等 × 变回灰色

等「运行」旁边的 × 变回灰色。这次只跑放大后的 30 步，1536² 约一分半。

你会看到：保存图像 里出一张 1536 × 1536 的图，和下面这张一样。

![l4-route-b](figure:l4-route-b)

构图不变，头发丝、樱花、衣褶都是重新画出来的，线条比路线 A 软一点。细节是生图模型画的，不是插值出来的，这就是路线 B 最常用的理由。

按 `Ctrl+S` 把 L4 存一下。

## 路线 C 像素放大后图生图

路线 C 先像路线 A 那样用放大模型放大、缩回 1536²，再把这张像素图编回潜空间，让 K采样器 以 降噪 0.4 重画一遍。像素图编回潜空间就是 03-01 的图生图入口，这里把它接在放大后面。社区叫这种做法 Hires.Fix。

#### 第 59 步 在 缩放图像（像素） 下面的空白处双击，输入 `VAEEncode`，回车

在 缩放图像（像素） 下面的空白处双击，输入 `VAEEncode`，回车。

你会看到：搜索框里第一条 VAE编码。03-01 用过它。

![l4-search-encode](figure:l4-search-encode)

#### 第 60 步 把它放到 缩放图像（像素） 下面，点一下

把 VAE编码 放到 缩放图像（像素） 下面，点一下。

你会看到：左边 像素、vae 两个圆点，右边一个 Latent 圆点。

![l4-encode-placed](figure:l4-encode-placed)

#### 第 61 步 把 缩放图像（像素） 的 图像 连到 VAE编码 的 像素

从 缩放图像（像素） 右边的「图像」圆点再拖一条出来，拖到 VAE编码 左边的「像素」圆点上松手。

你会看到：线连上了。缩放图像（像素） 的输出现在接着 保存图像 和 VAE编码 两处。

![l4-link-scale-encode](figure:l4-link-scale-encode)

#### 第 62 步 把 Anima T2T 的 VAE 连到 VAE编码 的 vae

从 Anima T2T 右边的 VAE 圆点再拖一条出来，拖到 VAE编码 左边的「vae」圆点上松手。

你会看到：线连上了。Anima T2T 的 VAE 现在接着子图外面的两个节点。

![l4-link-vae-encode](figure:l4-link-vae-encode)

#### 第 63 步 在 VAE编码 右边的空白处双击，输入 `KSampler`，回车，放到 VAE编码 右边

在 VAE编码 右边的空白处双击，输入 `KSampler`，回车，把 K采样器 放到 VAE编码 右边点一下。

你会看到：又一个 K采样器，默认值和刚才一样：种子 0、步数 20、cfg 8.0、降噪 1.00。

不对的话：双击之后弹出了改名框。上一个节点没放下，还跟着鼠标。按 `Esc`，把它放到位置点一下放下，再双击。

![l4-ksampler-c-placed](figure:l4-ksampler-c-placed)

画布上现在有两个 K采样器：路线 B 的接着 缩放Latent（比例），这个接着 VAE编码。

#### 第 64 步 把 VAE编码 的 Latent 连到 K采样器 的 Latent图像

从 VAE编码 右边的「Latent」圆点拖到 K采样器 左边的「Latent图像」圆点上松手。

你会看到：线连上了。

![l4-link-encode-ksampler-c](figure:l4-link-encode-ksampler-c)

#### 第 65 步 把 Anima T2T 的 model、positive、negative 连到 K采样器 的 模型、正面条件、负面条件

从 Anima T2T 右边的 model 圆点再拖一条到 K采样器 的「模型」上，positive 到「正面条件」，negative 到「负面条件」，各松手一次。

你会看到：三条线并排过来，K采样器 左边四个圆点都接着线。

![l4-links-ksampler-c](figure:l4-links-ksampler-c)

#### 第 66 步 填 K采样器 的参数

和路线 B 那个一样：点种子框右边的按钮，点「固定值」，按 `Esc`。种子 `42`、步数 `30`、cfg `4`、降噪 `0.4`。采样器名称 euler、调度器 simple 不动。

你会看到：六栏从上到下是 42、30、4.0、euler、simple、0.4，种子框右边是铅笔图标。

![l4-ksampler-c-params](figure:l4-ksampler-c-params)

#### 第 67 步 加一个 VAE解码，接到 K采样器 后面

在 K采样器 右边的空白处双击，输入 `VAEDecode`，回车，把 VAE解码 放到 K采样器 右边点一下。从 K采样器 右边的「Latent」圆点拖到它的「Latent」圆点上，再从 Anima T2T 右边的 VAE 圆点拖一条到它的「vae」圆点上。

你会看到：这个 VAE解码 的 Latent 接着 K采样器，vae 接着 Anima T2T。

![l4-decode-c-placed](figure:l4-decode-c-placed)

#### 第 68 步 加一个 保存图像，前缀改成 `Anima/L4_C`

在 VAE解码 右边的空白处双击，输入 `SaveImage`，回车，把 保存图像 放到 VAE解码 右边点一下。从 VAE解码 右边的「图像」圆点拖到它的「图片」圆点上。点「文件名前缀」，`Ctrl+A`，输入 `Anima/L4_C`，回车。

你会看到：保存图像 接在 VAE解码 后面，框里显示 Anima/L4_C。

![l4-save-c-placed](figure:l4-save-c-placed)

现在画布上是这样：

![l4-canvas-route-c](figure:l4-canvas-route-c)

#### 第 69 步 点「运行」

点顶栏的「运行」。

你会看到：× 变成红色，「1 个活动任务」。路线 C 的 K采样器 带上蓝框和进度条。底图和放大走的都是缓存，Anima T2T 和 缩放图像（像素） 上没有进度条。

![l4-running-c](figure:l4-running-c)

#### 第 70 步 等 × 变回灰色

等「运行」旁边的 × 变回灰色。这次多一次编码，约两分钟。

你会看到：保存图像 里出一张 1536 × 1536 的图，和下面这张一样。

![l4-route-c](figure:l4-route-c)

和路线 B 同一个构图，边缘比 B 干净：放大模型先把线条处理过，二次采样顺着画，不用从糊的插值里猜线条。这就是 Hires.Fix。

## 三条路线记下来

三张都在各自的 保存图像 里，预览只有几百像素。先在输出目录里打开看，再记进实验记录本。

#### 第 71 步 在输出目录里打开三张图，轮流看细节、风格、颜色

在文件管理器里打开输出目录的 `Anima` 文件夹（00-01 第 19 步那个办法），用系统的图片查看器轮流打开 `L4_A_00001_.png`、`L4_B_00001_.png`、`L4_C_00001_.png`，放大到实际像素，看细节、风格、颜色。

你会看到：三张都是 1536 × 1536，放大到 100% 时发丝、樱花边缘、衣褶的线条各自不同。

不对的话：三张看起来一模一样。图片查看器把整张缩到窗口里了。放大到 100%（实际像素）再比。

![l4-three-results](figure:l4-three-results)

![l4-output-folder](figure:l4-output-folder)

保存图像 节点上的预览只有几百像素，拼成格子更看不清，所以这一课的三张不拼图。点节点上的预览图弹出的是任务队列，不是大图。

#### 第 72 步 用「生成扫描」记下三行

打开[实验记录本](/tools/lab-log/)。在「生成扫描」里变量选 其它变量，取值一行一个，填下面三行，点「生成扫描」：

```
路线 A 只放大
路线 B Latent 放大 + 二次采样
路线 C 放大模型 + 图生图
```

模型 / LoRA 填 `base-v1.0`，seed 填 `42`，分辨率 填 `1024 → 1536`，steps 填 `30`，cfg 填 `4`，denoise 一列空着不填（路线 A 没有二次采样，B 和 C 都是 0.4，写在结论里）。三行的 目的 写 `放大三路线`，结论 一列手写，细节、风格保持、耗时各一句，文件名或目录 列写 `Anima/L4_A ~ L4_C`。

你会看到：表里多了三行，实验 ID 是记录本给的下一个，只有 其它变量 一列不同。

![l4-lab-log-routes](figure:l4-lab-log-routes)

三条路线的读图：A 最快，一分钟左右；风格保持最好，出的就是原图放大，没有新细节。B 一两分钟，细节由生图模型画出来，线条略软，最常用。C 也一两分钟，最稳，边缘最干净，多一次编解码。

## 扫二次采样的降噪

路线 B 只有一个旋钮没定：降噪。和 02-01 起一样用列表法，把 0.3、0.4、0.5 三个值各做成一个 浮点数，用 创建列表 合成一个列表，接进 K采样器 的 降噪，运行一次出三张。三张单图留在一个 保存图像 里看原尺寸，图像表格 另拼一张对照。

#### 第 73 步 加一个 浮点数，值填 0.3

在路线 B 的 K采样器 下面的空白处双击，输入 `PrimitiveFloat`，回车，放到 K采样器 正下方点一下。点「值」的数字框，`Ctrl+A`，输入 `0.3`，回车。

你会看到：浮点数 节点，值 一栏显示 0.3，右边一个圆点。

不对的话：K采样器 下面没有空白处。滚轮向下滚缩小画布，在空白处按住左键往上拖动画布，腾出下面的地方。

![l4-float-03](figure:l4-float-03)

#### 第 74 步 再加一个 浮点数，值填 0.4

双击它下面的空白处，输入 `PrimitiveFloat`，回车，放到正下方点一下。值 填 `0.4`。

你会看到：第二个 浮点数，值 一栏显示 0.4。

![l4-float-04](figure:l4-float-04)

#### 第 75 步 再加一个，值填 0.5

同样再加一个，放到正下方。值 填 `0.5`。

你会看到：三个 浮点数 上下排成一列，0.3、0.4、0.5。

![l4-float-05](figure:l4-float-05)

#### 第 76 步 加一个 创建列表

在三个 浮点数 右边的空白处双击，输入 `CreateList`，回车，放到中间那个 浮点数 右边点一下。

你会看到：创建列表 节点，左边两个空的圆点 input0、input1，右边一个圆点写着「列表」。

![l4-list-added](figure:l4-list-added)

放好后在空白处点一下，取消选中。节点选着时它上方浮着一条工具栏，会挡住旁边节点的圆点。

#### 第 77 步 把 0.3 连到 创建列表

从 0.3 那个 浮点数 右边的圆点拖到 创建列表 的 input0 圆点上松手。

你会看到：线连上了。创建列表 还是两个口。

![l4-link-03-list](figure:l4-link-03-list)

#### 第 78 步 把 0.4 连到 创建列表

从 0.4 右边的圆点拖到 input1 上松手。

你会看到：线连上了。下面多出第三个口 input2。接满一个多一个，从上往下顺着接，顺序不会乱。

![l4-link-04-list](figure:l4-link-04-list)

#### 第 79 步 把 0.5 连到 创建列表

从 0.5 右边的圆点拖到 input2 上松手。

你会看到：线连上了，下面多出一个空口 input3。空着的口不用管。

![l4-link-05-list](figure:l4-link-05-list)

#### 第 80 步 把 创建列表 连到 K采样器 的 降噪

从 创建列表 右边的「列表」圆点拖到路线 B 的 K采样器 的 降噪 数字框上。数字框那一行左边亮起黄色圆点时松手。

你会看到：降噪 的数字框变成了输入圆点，一条线从 创建列表 连过来。

不对的话：接到了路线 C 的 K采样器 上。两个长得一样。路线 B 的那个是接着 缩放Latent（比例） 的。按 `Ctrl+Z` 撤销，重接到它上面。

不对的话：松手后弹出了搜索框。线头落在了空白处。按 `Esc` 关掉，重拖，落在数字框上。

![l4-link-list-denoise](figure:l4-link-list-denoise)

#### 第 81 步 把路线 B 的 保存图像 的前缀改成 `Anima/L4_denoise`

点前缀是 Anima/L4_B 的那个 保存图像 的「文件名前缀」文本框，`Ctrl+A`，输入 `Anima/L4_denoise`，回车。

你会看到：框里显示 Anima/L4_denoise。这次运行它一次出三张，文件名都以 L4_denoise 开头。

![l4-prefix-denoise](figure:l4-prefix-denoise)

#### 第 82 步 在 VAE解码 下面的空白处双击，输入 `ImageGrid`，回车，放到 VAE解码 下面

在路线 B 的 VAE解码 下面的空白处双击，输入 `ImageGrid`，回车，把 图像表格 放到 VAE解码 下面点一下。

你会看到：图像表格 节点，左边一个「图像」圆点，一栏「列数」4，底部一个「显示高级输入」按钮，角上有个 BETA 角标。

不对的话：加出来的是一张子图。搜索框里第三条是 Split Image Grid to Tiles，回车前鼠标挪进了搜索框。按 `Delete` 删掉，重新搜，输完字直接回车。

![l4-grid-added](figure:l4-grid-added)

#### 第 83 步 点「显示高级输入」

点 图像表格 底部的「显示高级输入」。

你会看到：多出三栏：单元格宽度 256、单元格高度 256、间距 4。

![l4-grid-advanced](figure:l4-grid-advanced)

#### 第 84 步 把列数改成 3，单元格宽度 和 单元格高度 改成 512

点「列数」数字框，`Ctrl+A`，输入 `3`，回车。同样把 单元格宽度 和 单元格高度 改成 `512`。

你会看到：列数 3，单元格宽度 512，单元格高度 512，间距 4。

![l4-grid-params](figure:l4-grid-params)

#### 第 85 步 把 VAE解码 连到 图像表格

从路线 B 的 VAE解码 右边的「图像」圆点再拖一条出来，拖到 图像表格 左边的「图像」圆点上松手。

你会看到：线连上了。VAE解码 的输出现在同时接着 保存图像 和 图像表格。

![l4-link-decode-grid](figure:l4-link-decode-grid)

#### 第 86 步 在 图像表格 右边的空白处双击，输入 `SaveImage`，回车，放到 图像表格 右边

在 图像表格 右边的空白处双击，输入 `SaveImage`，回车，把 保存图像 放到 图像表格 右边点一下。

你会看到：第四个 保存图像，左边「图片」圆点空着。

![l4-save-grid-placed](figure:l4-save-grid-placed)

放好后在空白处点一下，取消选中。选着它时上方的工具栏会压在下面那个 保存图像 的前缀框上，第 94 步要点那个框。

#### 第 87 步 把 图像表格 连到 保存图像

从 图像表格 右边的「图像」圆点拖到 保存图像 左边的「图片」圆点上松手。

你会看到：线连上了。

![l4-link-grid-save](figure:l4-link-grid-save)

#### 第 88 步 把这个 保存图像 的前缀改成 `Anima/L4_denoise_grid`

点这个 保存图像 的「文件名前缀」文本框，`Ctrl+A`，输入 `Anima/L4_denoise_grid`，回车。

你会看到：框里显示 Anima/L4_denoise_grid。

![l4-prefix-grid](figure:l4-prefix-grid)

现在画布上是这样：

![l4-canvas-sweep](figure:l4-canvas-sweep)

#### 第 89 步 点「运行」

点顶栏的「运行」。

你会看到：× 变成红色，「1 个活动任务」。路线 B 的 K采样器 带上蓝框和进度条。这次它要跑三遍，队列浮层里「全部」那一条比 K采样器 自己的进度条走得慢。

![l4-running-sweep](figure:l4-running-sweep)

#### 第 90 步 等 × 变回灰色

等「运行」旁边的 × 变回灰色。三张一批，每张 30 步，四五分钟。

你会看到：两个 保存图像 里各出新图。前缀 Anima/L4_denoise 的那个里三张单图，前缀 Anima/L4_denoise_grid 的那个里一张一行三格的拼图，和下面这张一样。

不对的话：以为卡住了。看「运行」旁边的 × 是不是红的、「活动任务」是不是 1 个，是就还在跑。

不对的话：Anima/L4_denoise 那个 保存图像 里只出了一张拼图，不是三张单图。第 87 步的线接到了它身上，把 图像表格 插进了 VAE解码 和它之间。按 `Ctrl+Z` 撤销，重接到新加的那个 保存图像 上。

![l4-denoise-grid](figure:l4-denoise-grid)

格子的顺序就是列表的顺序，从左到右是 0.3、0.4、0.5。三格乍看一样，同一张脸、同一个姿势；差别要看原尺寸：在输出目录里打开 Anima/L4_denoise 的三张单图轮流看。0.3 最接近只放大的那张，只是线条锐了一点；0.4 头发丝、樱花多了一些，脸没变；0.5 眼睛和嘴的形状变了一点，发丝重画得最多。页尾对照图是同一组参数的三张单图。

#### 第 91 步 用「生成扫描」记下三行

回到实验记录本，在「生成扫描」里变量选 denoise，取值填 `0.3, 0.4, 0.5`，点「生成扫描」。新行带着上一行的 目的 和 其它变量，都要改。三行的 目的 写 `二次采样 denoise 三档`，其它变量 一列清空。结论 一列手写，文件名或目录列写 `Anima/L4_denoise`。

你会看到：又多了三行，实验 ID 是下一个，只有 denoise 一列不同。

![l4-lab-log-denoise](figure:l4-lab-log-denoise)

#### 第 92 步 把 降噪 上的 创建列表 拔掉

按住路线 B 的 K采样器 左边 降噪 的输入圆点，拖到空白处松手。弹出「搜索节点」搜索框，按 `Esc` 关掉它。

你会看到：搜索框没了，从 创建列表 来的线也没了，降噪 的数字框回来了，显示 0.40。

不对的话：没按 Esc 就点了搜索框里的东西，画布上多出一个节点连到了 降噪 上。按 `Ctrl+Z` 撤销。

![l4-unplug-denoise](figure:l4-unplug-denoise)

#### 第 93 步 看一眼 降噪，填成你定的起点

点 降噪 的数字框，`Ctrl+A`，输入你在三档里选定的值，回车。课文给起点值 `0.4`。

你会看到：降噪 显示你定的值，课文是 0.40。

![l4-denoise-restored](figure:l4-denoise-restored)

#### 第 94 步 把 保存图像 的前缀改回 `Anima/L4_B`

点前缀是 Anima/L4_denoise 的那个 保存图像 的「文件名前缀」，`Ctrl+A`，输入 `Anima/L4_B`，回车。

你会看到：框里显示 Anima/L4_B。

不对的话：点了一下前缀框，弹出了颜色面板，或者那个 保存图像 不见了、变成了一个叫 New Subgraph 的方块。第 86 步放的 保存图像 还选着，它的工具栏正压在这个框上，点到了工具栏的按钮。按 `Ctrl+Z` 撤销；撤销不了的，删掉那个方块，回第 86 步再加一个 保存图像 接上、填前缀。在空白处点一下取消选中，再点前缀框。

![l4-prefix-b-again](figure:l4-prefix-b-again)

#### 第 95 步 点一下 图像表格 的标题栏，按 `Delete`

点一下 图像表格 的标题栏选中它，按 `Delete`。

你会看到：图像表格 没了，VAE解码 的 图像 直接接到了它右边那个 保存图像 上，线没断。

![l4-delete-grid](figure:l4-delete-grid)

图像表格 不留着：它接着 保存图像，下次运行会被算进去；不接输入的话运行会报缺输入。删掉最省事，要用再加。删掉它时 ComfyUI 会把它两头的线接起来，所以 VAE解码 直接连到了那个 保存图像 上，下一步连它一起删。

#### 第 96 步 点一下那个 保存图像 的标题栏，按 `Delete`

点一下刚才 图像表格 右边那个 保存图像 的标题栏，按 `Delete`。

你会看到：保存图像 没了，VAE解码 下面空了。三个 浮点数 和 创建列表 还在 K采样器 下面，留着不删。

不对的话：点不到它的标题栏，或者点出来的是任务队列。上面那个 保存图像 出图后带着三张预览长高了，压住了它的标题栏。按住上面那个的标题栏往右拖开，再点这个的标题栏。

![l4-delete-save-grid](figure:l4-delete-save-grid)

按 `Ctrl+S` 存一下。

## 写今日基线

今天认定的最佳组合写进今日基线。它是实验表下面单独的一张表，一天一行。记录本没有放大这一列，放大用的路线、倍率、降噪和放大模型写进复盘。

#### 第 97 步 点「+ 今日基线」

回到实验记录本，往下滚到最下面，点「+ 今日基线」。它从最后一行预填。照着改：模型 / LoRA 填 `base-v1.0`（开关 关那一路，按你自己定的写），采样器 / 调度器 填 `euler / simple`，cfg 填 `4`，steps 填 `30`，denoise 填 `1`。复盘 一栏写 `放大：路线 B，1.5×，二次采样 denoise 0.4，放大模型 4x_IllustrationJaNai`（路线和 denoise 按你定的写）。

你会看到：实验表下面多出一张「今日基线」表，一行。照上面的值改完，检查结果里没有蓝色提醒。

不对的话：点完没看到。往下滚，「今日基线」表在实验表下面。

![l4-baseline](figure:l4-baseline)

按 `Ctrl+S` 把 L4 存一下。下一课的两段放大从这张 L4 起。

## 总结

你在 T2T 上另存出 L4，进子图把 K采样器 的 Latent、切换 的输出、Positive 和 Negative 的条件、加载VAE 的 VAE 拖到输出括号上，给蓝图副本露了 latent、model、positive、negative、VAE 五个口，蓝图和 T2T 都没变。然后在 L4 上接了三条放大路线：A 用放大模型放大 4 倍再缩回 1536²；B 在潜空间放大 1.5 倍后二次采样 denoise 0.4；C 像素放大后编回潜空间再图生图。三张各记了一行。最后在路线 B 上用列表扫了二次采样的 denoise 0.3、0.4、0.5，选定了起点，写了今日基线。

这一课碰到的名字：

| 名字 | 它是什么，起什么作用 | 在哪 |
|---|---|---|
| 输出括号 / 输入括号 | 子图里面画在画布上的两个括号：里面节点的线拖到输出括号上，外面方块右边就多一个口；外面的线从输入括号进来 | 子图里面最右边、最左边；点子图底部的「进入子图」进去 |
| 输出口 | 输出括号里的一行，一个圆点一个名字；名字取来源的名字（LATENT、output、CONDITIONING），顺序 = 拖上去的顺序 | Anima T2T 右边的圆点 |
| 显示名 | 输出口旁边显示的名字，双击能改；只改显示，真名和接线不变 | 输出括号右边 |
| 放大模型 | 专门做放大的小模型，只认像素图、不重画，动漫向的线条最干净；文件放在 `models\upscale_models\` | 加载放大模型 |
| 潜空间放大 | 直接在 Latent 上插值放大，省一次编解码；bislerp 是它的插值算法，结果偏软 | 缩放Latent（比例） |
| 二次采样 | 在放大后的 Latent 上再跑一遍 K采样器，降噪 不取 1，只补细节不改构图；调大重画得多，调小只锐化线条 | 路线 B、路线 C 各一个 K采样器 |
| Hires.Fix | 社区对路线 C 的叫法：放大模型放大后图生图 | 缩放图像（像素） 后面那一串 |
| 像素数量 | 缩放图像（像素） 的目标总像素，以 1024 × 1024 为 1；1536² 填 2.25，2.36 出来是 1568² | 缩放图像（像素） 第二栏 |

这一课加的节点。界面上显示的是中文名，搜索框里输的是英文类名：

| 节点（搜索用的类名） | 值 |
|---|---|
| [加载放大模型](/nodes/UpscaleModelLoader/)（`UpscaleModelLoader`） | 模型名称 `4x_IllustrationJaNai_V1_ESRGAN_135k.pth` |
| [使用模型放大图像](/nodes/ImageUpscaleWithModel/)（`ImageUpscaleWithModel`） | 放大 4 倍，内部自动分块 |
| 缩放图像（像素）（`ImageScaleToTotalPixels`） | 缩放算法 lanczos、像素数量 2.25、分辨率步数 16 |
| [缩放Latent（比例）](/nodes/LatentUpscaleBy/)（`LatentUpscaleBy`） | 缩放算法 bislerp、缩放比例 1.5 |
| [K采样器](/nodes/KSampler/)（`KSampler`），路线 B、路线 C 各一个 | 种子 42 固定值、步数 30、cfg 4、euler / simple、降噪 0.4 |
| [VAE编码](/nodes/VAEEncode/)（`VAEEncode`） | 像素 接 缩放图像（像素），vae 接 Anima T2T |
| [VAE解码](/nodes/VAEDecode/)（`VAEDecode`），两个 | Latent 接各自的 K采样器，vae 接 Anima T2T |
| [保存图像](/nodes/SaveImage/)（`SaveImage`），三个（扫描时的第四个用完删了） | 文件名前缀 `Anima/L4_A`、`Anima/L4_B`、`Anima/L4_C` |
| [浮点数](/nodes/PrimitiveFloat/)（`PrimitiveFloat`），三个 | 0.3 / 0.4 / 0.5，只认一位小数 |
| [创建列表](/nodes/CreateList/)（`CreateList`） | 三个 浮点数 各接一个口，「列表」接路线 B 的 K采样器 的 降噪，扫完拔掉 |
| [图像表格](/nodes/ImageGrid/)（`ImageGrid`） | 列数 3、单元格宽度、单元格高度 512、间距 4；扫完删掉 |

三条路线的读图：

| 路线 | 做法 | 细节 | 风格保持 | 耗时 |
|---|---|---|---|---|
| A | 放大模型一次到底 | 边缘更干净，但没有生图模型画出的新细节 | 最好 | 最快，一分钟左右 |
| B | 潜空间插值后二次采样 | 细节由生图模型重画；bislerp 偏软，线条略糊 | 好 | 中，一两分钟 |
| C | 像素放大后再图生图 | 放大模型先把边缘处理干净，二次采样顺着画 | 最稳 | 慢，多一次编解码 |

几句话：

- 路线 B 的 K采样器 的 model 线上可以挂 `anima-highres-aesthetic-boost`，那是 03-05 两段放大第二段的做法，这一课不挂。
- 4 倍放大模型会把 1024² 直接变成 4096²，所以 A 和 C 后面都要用 缩放图像（像素） 缩回目标尺寸。
- 走完路线 C 还想在原分辨率再修一遍的话，降噪 0.2 ~ 0.3 再跑一次，最后修脸和手（阶段 4）。

### Anima 的倍率上限

**从约 1 MP 起，单段放大不超过 1.5×，更大就分两段。**

| 起点 | 单段放大倍率 | 说明 |
|---|---|---|
| 1024² 左右（约 1 MP） | ≤ 1.5×（1536²，2.36 MP） | 超过容易“烧图” |
| 1536² 或 1024 ~ 1536 之间 | 约 1.3× | 再高出现伪影 |
| 想要 2048² 以上 | 分两段：先 1.5×，第二段直接指定目标尺寸 | 社区实测“单段 hires 上限约 1.5×” |
| 挂 `anima-highres-aesthetic-boost` | 直接出 1536²（甚至 2048²） | 作者说明；效果看提示词 |

常用尺寸都按 16 取整。1024×1024 放大 1.25 倍是 1280×1280（1.64 MP），1.5 倍是 1536×1536（2.36 MP），2 倍是 2048×2048（4.19 MP）。896×1152 放大 1.5 倍是 1344×1728（2.32 MP）。

### 放大模型

写实向的 4x-ESRGAN 会把平涂线条锐化过头，动漫插画优先选专门的模型。社区反馈 `4x_IllustrationJaNai_V1_ESRGAN_135k` 在 Anima 上干净，其它写实放大器在浅色区域出噪点。放大前不要试图用放大修手崩、多指，先用阶段 4 的重绘修掉再放大。

### 二次采样的 denoise

二次采样只补细节、不改构图。Anima 从 denoise 0.35 ~ 0.4 起步，下表是各档的效果：

| denoise | 效果 |
|---|---|
| 0.15 ~ 0.25 | 几乎不改，只锐化线条（官方 Z-Image-Turbo 放大模板的“贴近原图”区间） |
| 0.35 ~ 0.45 | 补细节、不改构图，Anima 起步值；这一课扫的 0.4 在这一档 |
| 0.5 ~ 0.6 | 明显重绘，五官 / 表情可能变；这一课扫的 0.5 眼睛和嘴变了一点 |
| > 0.6 | 构图漂移；Anima 不建议 |

二次采样的 cfg 保持 4、steps 20 ~ 30。Turbo（CFG 1）做二次采样也可以，但默认风格会更强。

### 调参顺序

先固定倍率 1.5，扫 denoise 0.3 / 0.4 / 0.5。满意后比较 B 与 C，需要更大图再做两段（下一课）。倍率与 denoise 可以做二维网格：一维是 创建列表 接 缩放Latent（比例） 的 缩放比例，另一维是 创建列表 接 K采样器 的 降噪。图像表格 的列数等于 denoise 的个数。

每一段单独验收再串联。第一段看“构图可用”，第二段看“没有过饱和、波点、构图漂移”。

## 页尾速查

### 蓝图副本露出来的口

| 显示名 | 括号里的名字 | 类型 | 从哪来 |
|---|---|---|---|
| 图像 | IMAGE | IMAGE | 子图里的 VAE解码，收子图时自动露出 |
| latent | LATENT | LATENT | K采样器 的 Latent |
| model | output | MODEL | 切换 的 输出 |
| positive | CONDITIONING | CONDITIONING | Positive 的 条件 |
| negative | CONDITIONING_1 | CONDITIONING | Negative 的 条件 |
| VAE | VAE | VAE | 加载VAE |

改的是 L4 里的副本；蓝图和 T2T 不变。要在别的从 T2T 起的工作流里也露这几个口，同样进子图拖一遍，或在节点库里「编辑」蓝图。

### 这一课的固定值

下表是起点值，出过图、看过结果再改。

| 参数 | 取值 | 说明 |
|---|---|---|
| 放大模型 | `4x_IllustrationJaNai_V1_ESRGAN_135k.pth` | 本机唯一的放大模型，自动选中；动漫向 |
| 缩放图像（像素） | 缩放算法 lanczos、像素数量 2.25、分辨率步数 16 | 1536²；像素数量 以 1024² 为 1，填 2.36 出来是 1568² |
| 缩放Latent（比例） | 缩放算法 bislerp、缩放比例 1.5 | 1024 → 1536；倍率上限 1.5× |
| 二次采样 K采样器（B、C 各一个） | 种子 42 固定值、步数 30、cfg 4、euler / simple、降噪 0.4 | 新加的 K采样器 默认 20 / 8 / 随机值，要自己填 |
| 保存图像 前缀 | `Anima/L4_A`、`Anima/L4_B`、`Anima/L4_C`；扫描时 `Anima/L4_denoise` 三张单图、`Anima/L4_denoise_grid` 拼图 | 都落在输出目录的 `Anima` 文件夹下 |
| 降噪 扫描 | 0.3 / 0.4 / 0.5 | 三个 浮点数 接 创建列表，再接路线 B 的 K采样器 的 降噪；图像表格 3 列 512 拼图。页尾对照图是同一组参数的单张 |
| 今日基线 | `base-v1.0`、euler / simple、4、30、1 | 放大的路线、倍率、denoise、放大模型写在复盘里 |

三版本完整基线见[三版本参数基线](/resources/param-baseline/)。

### 常见问题

| 现象 | 原因 / 处理 | 回到 |
|---|---|---|
| 节点和课文里的图画得不一样 | 你看到的是传统画布节点。回[准备课第 2 步起](/lessons/00-01-setup/#第-2-步-点左下角的设置)把 Nodes 2.0 打开（设置里的 Modern Node Design 开关），再刷新页面 | 准备课第 2 步 |
| 按 `Ctrl+S` 想另存，什么都没弹 | 存过的工作流上 `Ctrl+S` 是直接存回 T2T。在标签页上点右键，点「另存为」 | 第 2 步 |
| 双击 Anima T2T 弹出了改名框，进不去子图 | 双击是改名。进去要点子图底部的「进入子图」 | 第 4 步 |
| 进子图后看不到输出括号 | 它在右侧面板后面。先点「工作流」面板右上角的 × 收掉左面板，再在空白处按住左键往左拖画布，拖到括号整个露出来、右边还空出大约一个节点宽 | 第 6 步 |
| 拖画布时左边的「工作流」面板变宽了 | 抓到了面板右边缘的拖宽把手，它正压在 加载VAE 的圆点附近。先把面板右边缘拖回去，点面板右上角的 × 收掉，再在画布空白处拖 | 第 5 步 |
| 往左拖完画布，加载VAE 不见了 | 拖多了，它被左边的图标栏盖住。在空白处按住左键往右拖回一点，别让括号回到右侧面板后面 | 第 11 步 |
| 在括号上滚轮放大后，括号里的名字被右侧面板挡住一截 | 第 6 步拖少了，放大后名字长出去了。在空白处按住左键往左拖一下画布，把括号拖出来 | 第 12 步 |
| 拖到灰点上松手，弹出了搜索框 | 没对准灰点。按一下 `Esc` 关掉搜索框，从圆点重拖，线头落在灰点上再松手。灰点很小，刚进子图的那个缩放下只有几个像素，慢一点拖 | 第 7 步 |
| 搜索框关掉之后画布上只剩三个节点，面包屑没了 | `Esc` 按多了，退出了子图。点 Anima T2T 底部的「进入子图」再进去，加过的口还在 | 第 7 步 |
| 双击括号上的名字没弹框 | 双击落在括号的弧线或圆点上了。双击括号右边的那几个字；字看不清先在括号上滚轮放大 | 第 13 步 |
| 双击名字时弹出了加节点的搜索框 | 双击落在空白处。按 `Esc` 关掉，看准字再双击。别在里面加节点，加的节点会进到子图里面 | 第 13 步 |
| 在子图里面加了节点 | 面包屑第二段是 Anima T2T 时加的节点都进了子图。按 `Ctrl+Z` 撤销，或删掉它，点面包屑上的 L4 回到外面再加 | 第 18 步 |
| 外面的 Anima T2T 方块没多变圆点 | 还在子图里面。看顶栏的面包屑，点前面那段 L4 | 第 18 步 |
| 节点库里的蓝图 Anima T2T 没跟着多出这几个口 | 正常，改的是 L4 里的副本。要改蓝图，在节点库里点它那一行的「编辑」 | 第 18 步 |
| 新节点没地方放 | 窗口不够宽。滚轮向下滚把画布缩小，在空白处按住左键拖动画布，再拖标题栏挪节点；右下角的小地图和底部的控制条上不能拖，找一块空白的画布 | 第 19 步 |
| 加出来的是别的节点，比如 加载Latent放大模型、保存图像（网络接口）、Split Image Grid to Tiles | 输完字、回车之前鼠标挪进了搜索框，悬停到别的那一行上了。按 `Delete` 删掉，重新搜，输完直接回车，鼠标别动 | 第 20 步 |
| 加载放大模型 的 模型名称 下拉里没有那个文件 | 回[模型文件清单](/resources/model-files/)，把 `4x_IllustrationJaNai_V1_ESRGAN_135k.pth` 放进 `models\upscale_models\`，放好在画布空白处点一下、按 `R` | 第 21 步 |
| 拖线拖不出来 | 两个节点贴得太近，或者刚加的节点还选着、它上方的工具栏挡住了圆点。把节点拖开一点，在空白处点一下再拖 | 第 28 步 |
| 松手在空白处，弹出了搜索框 | 线头落在了空白处。按 `Esc` 关掉，重拖，落在圆点上 | 第 24 步 |
| 出的 A 是 1568 × 1568 | 像素数量 填成了 2.36。改成 2.25 再运行 | 第 30 步 |
| 路线 B 的 K采样器 上的线接到了路线 C 的 K采样器 上 | 两个长得一样。路线 B 的那个接着 缩放Latent（比例）。按 `Ctrl+Z` 撤销，重接 | 第 46 步 |
| 接 VAE 时拿不到线 | VAE 是 Anima T2T 右边最下面那个圆点，别拿成最上面的 图像 | 第 53 步 |
| 路线 B、C 出的图和课文不一样 | 核两个 K采样器 的六栏：种子 42、固定值、步数 30、cfg 4、euler、simple、降噪 0.4。新加的 K采样器 默认 步数 20、cfg 8、种子随机 | 第 49 步 |
| 点「运行」后 Anima T2T 上没有进度条 | 底图没变，走的是缓存，进度条只在 K采样器 上。重启过 ComfyUI 的话它会重走一遍，多等半分钟 | 第 57 步 |
| 运行完输出目录里又多了一张 `Anima/T2T_` | 正常，T2T 那个 保存图像 还接着 Anima T2T，底图重出时它也存一张；底图走缓存时不存 | 第 37 步 |
| 运行后 保存图像 变高了，压住了下面的节点 | 出图后它带着预览图。按住标题栏挪开，或者把下面的节点挪开 | 第 38 步 |
| 点 保存图像 上的预览图，弹出的是任务队列，不是大图 | 这版界面预览图点开就是任务队列的列表。看原尺寸去输出目录用图片查看器打开文件 | 第 71 步 |
| 新加的节点落在右下角的小地图上，拖不动 | 小地图和底部的控制条上按住拖是挪画布。在空白处按住左键拖动画布，把节点拖到小地图外面再操作 | 第 76 步 |
| 扫描只出一张拼图，没有三张单图 | 第 87 步的线接到了 Anima/L4_denoise 那个 保存图像 上，把 图像表格 插进了 VAE解码 和它之间。`Ctrl+Z` 撤销，把 图像表格 的线接到新加的那个 保存图像 上 | 第 87 步 |
| 扫描等了很久没动 | 三张一批约四五分钟，比单张慢得多。看「运行」旁边的 × 是不是红的、「活动任务」是不是 1 个 | 第 90 步 |
| 拔线时弹出搜索框，关掉后多出了一个节点 | 没按 Esc 就点了搜索框里的项。按 `Ctrl+Z` 撤销，再拔一次，松手后先按 Esc | 第 92 步 |
| 拔掉列表后 降噪 显示的不是 0.40 | 接列表前填的不是 0.4。点数字框改成你定的值 | 第 93 步 |
| 图像表格 留着不接，下次运行报错 | 它的 图像 圆点空着就缺输入。要么删掉，要么接上 VAE解码 | 第 95 步 |
| 「+ 今日基线」点完没看到 | 往下滚，「今日基线」表在实验表下面，不是表尾一行 | 第 97 步 |
