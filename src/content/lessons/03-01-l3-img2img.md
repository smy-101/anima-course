---
title: L3 · 用图生图把草稿修成成品
stage: 3
order: 1
summary: "学完你能接上图生图，用 denoise 控制保留多少原图，并把 Turbo 起稿、Aesthetic 定稿接成一条管线。"
levels: [L3]
days: [5]
promptTrack: true
prerequisites:
  - 01-02-l1-controllable
  - 02-01-l2-sweeps
nodes:
  - LoadImage
  - ImageScaleToTotalPixels
  - VAEEncode
  - UNETLoader
  - KSampler
  - CLIPTextEncode
  - CreateList
  - PrimitiveFloat
  - ImageGrid
tags:
  - score-9
  - masterpiece
  - best-quality
  - artist-name
  - anime-coloring
  - detailed-background
  - scenery
deliverable: "同一张输入图的 denoise 五档对照网格；两张“Turbo 起稿、Aesthetic 定稿”的成品，种子迁移一张、潜空间精修一张，保存前缀 Anima/L3。"
acceptance:
  - 在 L1 上另存为 L3，保存前缀是 Anima/L3；L1 没被改动
  - 把 L0 那一课出的 L0_00001_.png 放进了输入目录，用 加载图像、缩放图像（像素） 和 VAE编码 接成图生图，K采样器 的 Latent图像 换成了 VAE编码 那条线
  - 同一张输入图在 denoise 0.2 / 0.3 / 0.5 / 0.7 / 1.0 五档各出一张，拼成一张对照图，能说出每档“保留了什么、改了什么”
  - 细扫 0.3 / 0.4 / 0.5 / 0.6 / 0.7，找出了五官还没变的最高一档
  - 能解释为什么 30 步 + denoise 0.3 仍然跑满 30 步
  - 用 Turbo 固定 seed 出了试稿，拨一下开关换 Aesthetic，同 seed 出了一张成品
  - 用“潜空间精修”方式出了一张成品，denoise 在 0.35 ~ 0.5 之间，五官没有变
  - 两张成品都按“成品模板”改过提示词（没有 score_*、背景写了具体内容）
  - 实验记录本记下了五档、细扫两次扫描和试稿、成品、精修的参数，并写下今天的“今日基线”：Aesthetic 成品参数一行，复盘一栏写了 Turbo 试稿的参数
figures:
  - id: l3-denoise-020
    src: ../../assets/figures/l3-denoise-020.webp
    caption: "同一输入图，denoise 0.2：只补细节，五官不变"
    group: denoise
  - id: l3-denoise-035
    src: ../../assets/figures/l3-denoise-035.webp
    caption: "denoise 0.35：Anima“只补细节不改五官”的上限（这张是 API 直出的；列表法里 浮点数 只认一位小数，课文五档网格的第二格是 0.3）"
    group: denoise
  - id: l3-denoise-050
    src: ../../assets/figures/l3-denoise-050.webp
    caption: "denoise 0.5：结构不变、细节重画"
    group: denoise
  - id: l3-denoise-070
    src: ../../assets/figures/l3-denoise-070.webp
    caption: "denoise 0.7：同种子时构图和五官不变，细节重画得最多"
    group: denoise
  - id: l3-denoise-100
    src: ../../assets/figures/l3-denoise-100.webp
    caption: "denoise 1.0：等于文生图；同种子、同提示词、同尺寸时出的就是原图"
    group: denoise
  - id: l3-turbo-draft
    src: ../../assets/figures/l3-turbo-draft.webp
    caption: "Turbo 8 步 / CFG 1 的试稿（seed 固定）"
    group: 两段
  - id: l3-aesthetic-final
    src: ../../assets/figures/l3-aesthetic-final.webp
    caption: "同一 seed 换 Aesthetic 30 步 / CFG 4 的成品（方式 1 种子迁移）"
    group: 两段
  - id: l3-latent-refine
    src: ../../assets/figures/l3-latent-refine.webp
    caption: "Turbo 潜空间经 Aesthetic 以 denoise 0.4 精修（方式 2 潜空间精修）：构图与试稿一致"
    group: 两段
  - id: l3-open-l1
    src: ../../assets/figures/l3-open-l1.webp
    caption: "侧栏「工作流」面板近景：列表里的 L1 被框出（编号 1）；点开后画布是 L1 搭完的 19 个节点，面板留着不收"
  - id: l3-tab-l3
    src: ../../assets/figures/l3-tab-l3.webp
    caption: "顶栏和侧栏「工作流」面板：多出一个叫 L3 的标签页（框出），L1 的标签页还在；面板列表里 L1 和 L3 都在"
  - id: l3-bool-off
    src: ../../assets/figures/l3-bool-off.webp
    caption: "布尔值 节点近景：开关是关着的（编号 1）。关着就是 Full 模式"
  - id: l3-filename-prefix
    src: ../../assets/figures/l3-filename-prefix.webp
    caption: "保存图像 近景：文件名前缀 已改成 Anima/L3（编号 1）"
  - id: l3-input-folder
    src: ../../assets/figures/l3-input-folder.webp
    caption: "输入目录的文件列表（按实际放的文件生成，不是文件管理器截图）：ComfyUI-Shared 下并排的三个文件夹 input、output、models，input 里只有一个 L0_00001_.png"
  - id: l3-load-image-added
    src: ../../assets/figures/l3-load-image-added.webp
    caption: "加载图像 节点近景，刚加在 空Latent图像 正下方：右边两个输出圆点「图像」「遮罩」，一栏「图像」下拉框，下面是预览图（输入目录里只有这一个文件时，刚加上就自动选上了它）"
  - id: l3-image-picker
    src: ../../assets/figures/l3-image-picker.webp
    caption: "点开「图像」下拉框之后的选图面板：上面三个页签 全部 / 已导入 / 已生成，右上角「上传」按钮，搜索框，下面一格一格的缩略图、每格下面写着文件名和尺寸"
  - id: l3-load-image-picked
    src: ../../assets/figures/l3-load-image-picked.webp
    caption: "加载图像 近景：「图像」一栏显示 L0_00001_.png（编号 1），下面的预览是 L0 那张樱花树下的少女，预览底下写着 1024 × 1024（编号 2）"
  - id: l3-scale-added
    src: ../../assets/figures/l3-scale-added.webp
    caption: "缩放图像（像素） 节点近景，刚加在 加载图像 右边：左边一个「图像」输入圆点，右边一个「图像」输出圆点，中间两栏 缩放算法 nearest-exact、像素数量 1.00，底部一个「显示高级输入」按钮"
  - id: l3-scale-advanced
    src: ../../assets/figures/l3-scale-advanced.webp
    caption: "缩放图像（像素） 近景：点了「显示高级输入」之后多出一栏 分辨率步数 1（框出，带一圈蓝色），按钮变成「隐藏高级输入」"
  - id: l3-scale-params
    src: ../../assets/figures/l3-scale-params.webp
    caption: "缩放图像（像素） 近景：缩放算法 lanczos（编号 1）、像素数量 1.00（编号 2）、分辨率步数 16（编号 3）"
  - id: l3-vae-encode-added
    src: ../../assets/figures/l3-vae-encode-added.webp
    caption: "VAE编码 节点近景，刚加在 缩放图像（像素） 右边：左边两个输入圆点「像素」「vae」，右边一个「Latent」输出圆点"
  - id: l3-link-image-scale
    src: ../../assets/figures/l3-link-image-scale.webp
    caption: "加载图像 右侧的「图像」圆点（编号 1）连到 缩放图像（像素） 左边的「图像」圆点（编号 2）"
  - id: l3-link-scale-encode
    src: ../../assets/figures/l3-link-scale-encode.webp
    caption: "缩放图像（像素） 右侧的「图像」圆点（编号 1）连到 VAE编码 左边的「像素」圆点（编号 2）"
  - id: l3-link-vae-encode
    src: ../../assets/figures/l3-link-vae-encode.webp
    caption: "加载VAE 右侧的「VAE」圆点（编号 1）连到 VAE编码 左边的「vae」圆点（编号 2）；加载VAE 的输出同时接着 VAE解码 和 VAE编码"
  - id: l3-link-encode-ksampler
    src: ../../assets/figures/l3-link-encode-ksampler.webp
    caption: "VAE编码 右侧的「Latent」圆点（编号 1）连到 K采样器 左边的「Latent图像」输入圆点（编号 2）；原来从 空Latent图像 来的那条线没了，空Latent图像 还留在画布上"
  - id: l3-canvas-img2img
    src: ../../assets/figures/l3-canvas-img2img.webp
    caption: "整幅画布：空Latent图像 下面多了一串 加载图像 → 缩放图像（像素） → VAE编码，VAE编码 的 Latent 接着 K采样器 的 Latent图像；空Latent图像 和 分辨率选择器 还在，只是不再连到 K采样器；其余和 L1 一样"
  - id: l3-float-02
    src: ../../assets/figures/l3-float-02.webp
    caption: "浮点数 节点近景：值 一栏的数字框填着 0.2（编号 1），放在 布尔值 正下方；右边一个输出圆点（编号 2）"
  - id: l3-float-03
    src: ../../assets/figures/l3-float-03.webp
    caption: "两个 浮点数 上下排着：上面 0.2，下面 0.3"
  - id: l3-float-05
    src: ../../assets/figures/l3-float-05.webp
    caption: "三个 浮点数 上下排着：0.2、0.3、0.5"
  - id: l3-float-07
    src: ../../assets/figures/l3-float-07.webp
    caption: "四个 浮点数 上下排着：0.2、0.3、0.5、0.7"
  - id: l3-float-10
    src: ../../assets/figures/l3-float-10.webp
    caption: "五个 浮点数 上下排着：0.2、0.3、0.5、0.7、1.0"
  - id: l3-list-added
    src: ../../assets/figures/l3-list-added.webp
    caption: "创建列表 节点近景：左边两个空着的输入圆点，旁边写着 input0、input1（编号 1、2）；右边一个「列表」输出圆点（编号 3）"
  - id: l3-link-02-list
    src: ../../assets/figures/l3-link-02-list.webp
    caption: "数值 0.2 的 浮点数 右侧圆点（编号 1）连到 创建列表 的 input0 圆点（编号 2）；创建列表 还是两个口"
  - id: l3-link-03-list
    src: ../../assets/figures/l3-link-03-list.webp
    caption: "数值 0.3 的 浮点数 右侧圆点（编号 1）连到 input1 圆点（编号 2）；下面多出第三个口 input2（编号 3）"
  - id: l3-link-05-list
    src: ../../assets/figures/l3-link-05-list.webp
    caption: "数值 0.5 的 浮点数 连到 input2；下面多出 input3"
  - id: l3-link-07-list
    src: ../../assets/figures/l3-link-07-list.webp
    caption: "数值 0.7 的 浮点数 连到 input3；下面多出 input4"
  - id: l3-link-10-list
    src: ../../assets/figures/l3-link-10-list.webp
    caption: "数值 1.0 的 浮点数 连到 input4；下面又多出一个空口 input5（编号 3），不用管它"
  - id: l3-link-list-denoise
    src: ../../assets/figures/l3-link-list-denoise.webp
    caption: "创建列表 右侧的「列表」圆点（编号 1）连到 K采样器 左边 降噪 的输入圆点（编号 2）；降噪 的数字框变成了圆点"
  - id: l3-grid-added
    src: ../../assets/figures/l3-grid-added.webp
    caption: "保存图像 往右拖开之后，加在 VAE解码 和 保存图像 之间的 图像表格：左边一个「图像」输入圆点（编号 1），一栏「列数」4（编号 2），底部的「显示高级输入」按钮（编号 3），右下角 BETA 角标"
  - id: l3-grid-params
    src: ../../assets/figures/l3-grid-params.webp
    caption: "图像表格 近景：列数 3（编号 1）、单元格宽度 512（编号 2）、单元格高度 512（编号 3），间距还是 4"
  - id: l3-link-decode-grid
    src: ../../assets/figures/l3-link-decode-grid.webp
    caption: "VAE解码 右侧的「图像」圆点（编号 1）连到 图像表格 左边的「图像」圆点（编号 2）；VAE解码 的输出同时接着 保存图像 和 图像表格"
  - id: l3-link-grid-save
    src: ../../assets/figures/l3-link-grid-save.webp
    caption: "图像表格 右侧的「图像」圆点（编号 1）连到 保存图像 左边的「图片」圆点（编号 2）；原来 VAE解码 直连的那条线没了"
  - id: l3-canvas-sweep
    src: ../../assets/figures/l3-canvas-sweep.webp
    caption: "整幅画布：布尔值 下面一列五个 浮点数 连进 创建列表，创建列表 连着 K采样器 的 降噪；保存图像 已往右拖开，图像表格 插在 VAE解码 和 保存图像 中间；图生图那一串在 空Latent图像 下面；其余和 L1 一样"
  - id: l3-running-sweep
    src: ../../assets/figures/l3-running-sweep.webp
    caption: "运行中的画布：Run 栏显示 1 个活动任务，K采样器 节点上有进度条"
  - id: l3-denoise-grid
    src: ../../assets/figures/l3-denoise-grid.webp
    caption: "照课文做出来的 denoise 五档网格，保存图像 里的那张拼图：三列两行六格，右下角一格是黑的，没有字。从左上到右下依次是 0.2、0.3、0.5、0.7、1.0；五格乍看一样，差别只在发丝、花瓣这些细节，1.0 那格就是原图"
  - id: l3-lab-log-sweep
    src: ../../assets/figures/l3-lab-log-sweep.webp
    caption: "实验记录本页面：「生成扫描」里变量选 denoise、取值填 0.2, 0.3, 0.5, 0.7, 1.0，生成了五行，文件名或目录列写着 Anima/L3"
  - id: l3-seed-11
    src: ../../assets/figures/l3-seed-11.webp
    caption: "K采样器 近景：种子 一栏显示 11（编号 1），种子框右边是铅笔图标（编号 2）"
  - id: l3-fine-30
    src: ../../assets/figures/l3-fine-30.webp
    caption: "五个 浮点数 近景：第一个从 0.2 改成了 0.3（编号 1）；第二个本来就是 0.3，下面三个还是 0.5、0.7、1.0"
  - id: l3-fine-40
    src: ../../assets/figures/l3-fine-40.webp
    caption: "五个 浮点数 近景：第二个从 0.3 改成了 0.4（编号 1）；从上到下 0.3、0.4、0.5、0.7、1.0"
  - id: l3-fine-60
    src: ../../assets/figures/l3-fine-60.webp
    caption: "五个 浮点数 近景：第四个从 0.7 改成了 0.6（编号 1）；从上到下 0.3、0.4、0.5、0.6、1.0"
  - id: l3-fine-70
    src: ../../assets/figures/l3-fine-70.webp
    caption: "五个 浮点数 近景：第五个从 1.0 改成了 0.7（编号 1）；从上到下 0.3、0.4、0.5、0.6、0.7"
  - id: l3-running-fine
    src: ../../assets/figures/l3-running-fine.webp
    caption: "运行中的画布：K采样器 节点上有进度条，这次要跑五个细扫的值"
  - id: l3-denoise-fine-grid
    src: ../../assets/figures/l3-denoise-fine-grid.webp
    caption: "照课文做出来的 denoise 细扫网格（种子 11），保存图像 里的那张拼图：三列两行六格，右下角一格是黑的，没有字。从左上到右下依次是 0.3、0.4、0.5、0.6、0.7；0.3、0.4 两格还是原来的脸，微张着嘴笑；0.5 那格嘴闭上了；0.6、0.7 两格脸转了一点"
  - id: l3-lab-log-fine
    src: ../../assets/figures/l3-lab-log-fine.webp
    caption: "实验记录本页面：五档那几行的最后一行上点了「由此扫描」，页面提示这一批取自模板行（顶部一行字），取值填 0.3, 0.4, 0.5, 0.6, 0.7，又生成了五行，实验 ID 是下一个 E002"
  - id: l3-back-t2t-latent
    src: ../../assets/figures/l3-back-t2t-latent.webp
    caption: "K采样器 近景：空Latent图像 右侧的「Latent」圆点（编号 1）拖到 K采样器 左边的「Latent图像」圆点（编号 2）上松手之后，那条线换成了从 空Latent图像 来的；VAE编码 那条没了，VAE编码 还留在画布上"
  - id: l3-back-t2t-save
    src: ../../assets/figures/l3-back-t2t-save.webp
    caption: "保存图像 近景：VAE解码 右侧的「图像」圆点（编号 1）连到 保存图像 左边的「图片」圆点（编号 2）；原来从 图像表格 来的那条线没了，图像表格 还接着 VAE解码 的输出"
  - id: l3-seed-42
    src: ../../assets/figures/l3-seed-42.webp
    caption: "K采样器 近景：种子 一栏显示 42（编号 1），种子框右边是铅笔图标（编号 2）"
  - id: l3-unplug-list
    src: ../../assets/figures/l3-unplug-list.webp
    caption: "K采样器 近景两幅：左，按住 降噪 的输入圆点（编号 1）拖到空白处，弹出「搜索节点」搜索框（编号 2）；右，按 Esc 之后搜索框没了，降噪 的数字框回来了，显示 1.00（编号 3）"
  - id: l3-unet-aesthetic
    src: ../../assets/figures/l3-unet-aesthetic.webp
    caption: "第二个 UNet加载器 节点近景，放在管模型的那个 切换 正下方：UNet名称 一栏显示 anima-aesthetic-v1.1.safetensors（编号 1），右边一个「模型」输出圆点（编号 2）"
  - id: l3-link-aesthetic-switch
    src: ../../assets/figures/l3-link-aesthetic-switch.webp
    caption: "第二个 UNet加载器 右侧的「模型」圆点（编号 1）连到管模型的 切换 左边「为假时」的圆点（编号 2）；原来 Base 的 UNet加载器 直连「为假时」的那条线没了，「为真时」上接着 LoRA加载器 的那条还在"
  - id: l3-bool-on
    src: ../../assets/figures/l3-bool-on.webp
    caption: "布尔值 节点近景：开关开着（编号 1），滑块在右边，轨道变蓝"
  - id: l3-settings-check
    src: ../../assets/figures/l3-settings-check.webp
    caption: "分辨率选择器、K采样器、Positive、Negative 四个节点的近景拼在一起：分辨率选择器 宽高比 1:1 (Square)、百万像素 1.00（编号 1）；K采样器 种子 42、种子框右边的铅笔图标（编号 2）、采样器名称 euler、调度器 simple、降噪 1.00（编号 3）；Positive 里是模板 A（编号 4）；Negative 里是官方负向（编号 5）"
  - id: l3-running-turbo
    src: ../../assets/figures/l3-running-turbo.webp
    caption: "运行中的画布：Run 栏显示 1 个活动任务，K采样器 节点上有进度条，8 步很快就走完"
  - id: l3-turbo-result
    src: ../../assets/figures/l3-turbo-result.webp
    caption: "照课文做出来的 Turbo 试稿，保存图像 里的那张：和页尾「两段」组左边那张一样"
  - id: l3-lab-log-turbo
    src: ../../assets/figures/l3-lab-log-turbo.webp
    caption: "实验记录本页面：「+ 新实验」加了一行，模型 / LoRA 写 base-v1.0 + turbo-lora 1.0、提示词 模板 A、steps 8、cfg 1、denoise 1、文件名或目录 Anima/L3"
  - id: l3-bool-off-aesthetic
    src: ../../assets/figures/l3-bool-off-aesthetic.webp
    caption: "布尔值 节点近景：开关关着（编号 1）。关着时 K采样器 拿到的是 Aesthetic"
  - id: l3-positive-e
    src: ../../assets/figures/l3-positive-e.webp
    caption: "Positive 节点近景：「文本」框里是成品模板 E 的全文，开头 masterpiece, best quality, safe，结尾 depth of field, scenery"
  - id: l3-negative-e
    src: ../../assets/figures/l3-negative-e.webp
    caption: "Negative 节点近景：「文本」框里是 worst quality, low quality, blurry, jpeg artifacts, chromatic aberration"
  - id: l3-running-aesthetic
    src: ../../assets/figures/l3-running-aesthetic.webp
    caption: "运行中的画布：K采样器 节点上有进度条，这次要走 30 步"
  - id: l3-aesthetic-result
    src: ../../assets/figures/l3-aesthetic-result.webp
    caption: "照课文做出来的 Aesthetic 成品，保存图像 里的那张：和页尾「两段」组中间那张一样"
  - id: l3-lab-log-aesthetic
    src: ../../assets/figures/l3-lab-log-aesthetic.webp
    caption: "实验记录本页面：又加了「+ 新实验」一行，模型 / LoRA 写 aesthetic-v1.1、提示词 模板 E、steps 30、cfg 4、denoise 1、文件名或目录 Anima/L3"
  - id: l3-canvas-seed-migrate
    src: ../../assets/figures/l3-canvas-seed-migrate.webp
    caption: "整幅画布：K采样器 的 Latent图像 又接着 空Latent图像，保存图像 的图片 直接从 VAE解码 来；管模型的 切换 的「为假时」接着第二个 UNet加载器（Aesthetic），「为真时」接着 LoRA加载器；加载图像、缩放图像（像素）、VAE编码、五个 浮点数、创建列表、图像表格 都还在画布上，没有连到 K采样器 和 保存图像"
  - id: l3-bool-on-refine
    src: ../../assets/figures/l3-bool-on-refine.webp
    caption: "布尔值 节点近景：开关开着（编号 1）"
  - id: l3-positive-a
    src: ../../assets/figures/l3-positive-a.webp
    caption: "Positive 节点近景：「文本」框里又是模板 A 的全文，开头 masterpiece, best quality, score_7"
  - id: l3-negative-a
    src: ../../assets/figures/l3-negative-a.webp
    caption: "Negative 节点近景：「文本」框里是官方负向 worst quality, low quality, score_1, score_2, score_3, blurry, jpeg artifacts, sepia"
  - id: l3-ksampler2-added
    src: ../../assets/figures/l3-ksampler2-added.webp
    caption: "第二个 K采样器 节点近景，刚加在 K采样器 正下方：种子 0、步数 20、cfg 8.0、采样器名称 euler、调度器 simple、降噪 1.00，还没有连线"
  - id: l3-link-ks1-ks2
    src: ../../assets/figures/l3-link-ks1-ks2.webp
    caption: "上面 K采样器 右侧的「Latent」圆点（编号 1）连到下面 K采样器 左边的「Latent图像」圆点（编号 2）"
  - id: l3-link-aesthetic-ks2
    src: ../../assets/figures/l3-link-aesthetic-ks2.webp
    caption: "第二个 UNet加载器 右侧的「模型」圆点（编号 1）连到下面 K采样器 左边的「模型」圆点（编号 2）；它同时接着 切换 的「为假时」"
  - id: l3-ksampler2-params
    src: ../../assets/figures/l3-ksampler2-params.webp
    caption: "下面 K采样器 近景：种子 42、种子框右边的铅笔图标（编号 1）、步数 30（编号 2）、cfg 4.0（编号 3）、采样器名称 euler、调度器 simple（编号 4）、降噪 0.4（编号 5）"
  - id: l3-clip-positive-e
    src: ../../assets/figures/l3-clip-positive-e.webp
    caption: "Positive E 节点近景，放在下面 K采样器 的下方：标题已改成 Positive E（编号 1），「文本」框还空着，没有连线"
  - id: l3-positive-e-text
    src: ../../assets/figures/l3-positive-e-text.webp
    caption: "Positive E 节点近景：「文本」框里是成品模板 E 的全文，开头 masterpiece, best quality, safe，结尾 depth of field, scenery"
  - id: l3-clip-negative-e
    src: ../../assets/figures/l3-clip-negative-e.webp
    caption: "Negative E 节点近景，放在 Positive E 正下方：标题已改成 Negative E（编号 1），「文本」框还空着，没有连线"
  - id: l3-negative-e-text
    src: ../../assets/figures/l3-negative-e-text.webp
    caption: "Negative E 节点近景：「文本」框里是 worst quality, low quality, blurry, jpeg artifacts, chromatic aberration"
  - id: l3-link-clip-positive-e
    src: ../../assets/figures/l3-link-clip-positive-e.webp
    caption: "加载CLIP 右侧的「CLIP」圆点（编号 1）连到 Positive E 左边的 clip 圆点（编号 2）；加载CLIP 的输出现在接着三个 CLIP文本编码"
  - id: l3-link-clip-negative-e
    src: ../../assets/figures/l3-link-clip-negative-e.webp
    caption: "加载CLIP 右侧的「CLIP」圆点（编号 1）连到 Negative E 左边的 clip 圆点（编号 2）"
  - id: l3-link-positive-e-ks2
    src: ../../assets/figures/l3-link-positive-e-ks2.webp
    caption: "Positive E 右侧的「条件」圆点（编号 1）连到下面 K采样器 左边的「正面条件」圆点（编号 2）"
  - id: l3-link-negative-e-ks2
    src: ../../assets/figures/l3-link-negative-e-ks2.webp
    caption: "Negative E 右侧的「条件」圆点（编号 1）连到下面 K采样器 左边的「负面条件」圆点（编号 2）"
  - id: l3-link-ks2-decode
    src: ../../assets/figures/l3-link-ks2-decode.webp
    caption: "下面 K采样器 右侧的「Latent」圆点（编号 1）连到 VAE解码 左边的「Latent」圆点（编号 2）；原来从上面 K采样器 来的那条线没了"
  - id: l3-canvas-refine
    src: ../../assets/figures/l3-canvas-refine.webp
    caption: "整幅画布：两个 K采样器 上下排着，上面的 Latent 接下面的 Latent图像，下面的 模型 接第二个 UNet加载器，正面条件、负面条件 接 Positive E、Negative E；VAE解码 的 Latent 接着下面那个；其余和种子迁移完一样"
  - id: l3-running-refine
    src: ../../assets/figures/l3-running-refine.webp
    caption: "运行中的画布：Run 栏显示 1 个活动任务，下面 K采样器 上有进度条（上面那个的 8 步已经走完）；先 8 步再 30 步"
  - id: l3-latent-refine-result
    src: ../../assets/figures/l3-latent-refine-result.webp
    caption: "照课文做出来的精修成品，保存图像 里的那张：和页尾「两段」组右边那张一样，构图和试稿一致"
  - id: l3-lab-log-refine
    src: ../../assets/figures/l3-lab-log-refine.webp
    caption: "实验记录本页面：「+ 新实验」加了一行，模型 / LoRA 写 aesthetic-v1.1（从 Turbo 潜空间起）、提示词 模板 E、steps 30、cfg 4、denoise 0.4、文件名或目录 Anima/L3"
  - id: l3-baseline
    src: ../../assets/figures/l3-baseline.webp
    caption: "实验记录本页面：点「+ 今日基线」之后，实验表下面多出一张「今日基线」表，一行：模型 / LoRA aesthetic-v1.1、采样器 / 调度器 euler / simple、cfg 4、steps 30、denoise 1，复盘一栏写着试稿 8 / 1、成品 30 / 4"
transfers: true
sources:
  - badge: 官方
    url: https://huggingface.co/circlestone-labs/Anima
    note: "模型卡：从 Turbo 起步迭代提示词；Aesthetic 出成品；LoRA 在 Base 上训"
  - badge: 源码
    url: https://github.com/comfyanonymous/ComfyUI/blob/master/comfy/samplers.py
    note: "KSampler.set_steps：denoise 不减步数"
  - badge: 官方
    url: https://docs.comfy.org/zh/tutorials/basic/image-to-image
    note: 官方图生图教程：输入图尺寸即输出尺寸、先缩到舒适区分辨率
  - badge: 社区
    url: https://note.com/nobinlog/n/n3620e68d1590
    note: "nobin：Anima 二次采样 denoise 0 ~ 0.4 只补细节，超过 0.4 五官会变（非模型作者）"
  - badge: 社区
    url: https://civitai.com/articles/37140
    note: "DXMPie《Anima Made Easy》：Hires denoise 0.45 ~ 0.65 的 WebUI 经验（非模型作者）"
verified: 2026-11-24
---

这一课在 L1 上接图生图。前两个阶段都从一团噪声开始画，这一课从一张出好的图开始：把它接进管线，用 降噪 决定保留多少原图，再把 Turbo 起稿、Aesthetic 定稿接成一条管线。L1 另存一份叫 L3，L1 本身不动。

## 从 L1 到 L3

#### 第 1 步 点侧栏的「工作流」，点 L1

点侧栏的「工作流」，在列表里点 L1。

你会看到：画布上是 L1 搭完的 19 个节点，标签页叫 L1。

不对的话：侧栏「工作流」里没有 L1。回 L1 那一课，在 L1 标签页上按 `Ctrl+S` 存下来再来。只看得到一部分节点：左边的被「工作流」面板压着，保存图像 在右侧面板后面。滚轮向下滚缩小，在空白处按住左键拖动画布。

![l3-open-l1](figure:l3-open-l1)

#### 第 2 步 在 L1 的标签页上点右键，点「另存为」，输入 `L3`

把鼠标放到顶栏 L1 那张标签页上，点右键，点「另存为」。输入框里预填着 L1 且已经全选，输入 `L3`，点「确认」。

你会看到：多出一个叫 L3 的标签页，L1 的标签页还在。

![l3-tab-l3](figure:l3-tab-l3)

#### 第 3 步 看一眼 布尔值 上的开关

看一眼 布尔值 节点上的开关。

你会看到：开关是关着的。关着就是 Full 模式：30 步、cfg 4、不挂 Turbo LoRA。扫 denoise 用它。

不对的话：开关开着。点一下关上。

![l3-bool-off](figure:l3-bool-off)

#### 第 4 步 把文件名前缀改成 `Anima/L3`

点 保存图像 的「文件名前缀」文本框，`Ctrl+A` 全选，输入 `Anima/L3`，回车。

你会看到：框里显示 Anima/L3。这一课出的图以 L3 开头，不和以前的混在一起。

![l3-filename-prefix](figure:l3-filename-prefix)

## 接上图生图

先要把那张图放进输入目录。输入目录和输出目录并排，都在 `ComfyUI-Shared` 下：输出目录存出来的图，输入目录放要喂给工作流的图，模型目录 `models` 也在旁边。

在文件管理器里打开输出目录里的 `Anima` 文件夹，把 L0 那一课出的第一张 `L0_00001_.png` 复制一份，回到上一级，粘贴到旁边的 `input` 文件夹里。就是种子 42、模板 A 出的那张，樱花树下的黑长直少女。这一课的对照图都是拿它当输入图出的。

![l3-input-folder](figure:l3-input-folder)

#### 第 5 步 回到画布按 `R`，加一个 加载图像

回到 ComfyUI，在画布的空白处点一下，按 `R`，让它重新认一遍输入目录里的文件。在 空Latent图像 下面的空白处双击，输入 `LoadImage`，回车，放到 空Latent图像 正下方点一下。

你会看到：加载图像 节点，一栏「图像」的下拉框，下面是预览图。

不对的话：搜不到。搜索框里输类名 `LoadImage`。按 `R` 没反应，看光标是不是停在哪个文本框里，在空白处点一下再按。

![l3-load-image-added](figure:l3-load-image-added)

加载图像 从输入目录读一张图，是图生图的起点。它右边有两个圆点：「图像」是像素图，这一课用；「遮罩」是涂蒙版用的，重绘那一课才用到。

#### 第 6 步 点 加载图像 的「图像」下拉框

点 加载图像 节点上「图像」那一栏的下拉框。

你会看到：弹出一个选图面板，上面三个页签「全部」「已导入」「已生成」，右上角一个「上传」按钮，下面一格一格的缩略图，每格下面写着文件名和尺寸。

不对的话：点到了下拉框右边的文件夹图标，弹出的是系统的文件选择框。按 `Esc` 关掉它，这课不用上传，点左边的下拉框。

![l3-image-picker](figure:l3-image-picker)

#### 第 7 步 点「已导入」，点 `L0_00001_.png` 那张

点面板上的「已导入」。在搜索框里输 `L0_00001`，点那张图。

你会看到：面板关了，「图像」一栏显示 L0_00001_.png，节点下半部是这张图的预览，底下写着 1024 × 1024。

不对的话：「已导入」里没有那张图。下拉只认输入目录第一层的文件，放进子文件夹不行；放对了还没有，就在画布空白处点一下、按 `R`，再点开。下拉框里本来就显示着 L0_00001_.png：输入目录里只有这一个文件时会自动选上，不用选，接着往下做。

![l3-load-image-picked](figure:l3-load-image-picked)

#### 第 8 步 加一个 缩放图像（像素）

在 加载图像 右边的空白处双击，输入 `ImageScaleToTotalPixels`，回车，放到 加载图像 右边点一下。

你会看到：缩放图像（像素） 节点，左边一个「图像」圆点，右边一个「图像」圆点，中间两栏：缩放算法 nearest-exact、像素数量 1.00。底部一个「显示高级输入」按钮。

![l3-scale-added](figure:l3-scale-added)

#### 第 9 步 点「显示高级输入」

点 缩放图像（像素） 底部的「显示高级输入」。

你会看到：多出一栏 分辨率步数 1，带一圈蓝色。按钮变成「隐藏高级输入」。

![l3-scale-advanced](figure:l3-scale-advanced)

#### 第 10 步 把缩放算法选成 lanczos，分辨率步数改成 16

点「缩放算法」下拉框，选 `lanczos`。点「分辨率步数」数字框，`Ctrl+A`，输入 `16`，回车。像素数量 保持 1.00。

你会看到：缩放算法 lanczos、像素数量 1.00、分辨率步数 16。

![l3-scale-params](figure:l3-scale-params)

缩放图像（像素） 按总像素缩图，不管原来多大。像素数量 1.00 就是约 1024 × 1024。分辨率步数 16 让缩完的宽高都是 16 的倍数，模型认这个。这张图本来就是 1024 × 1024，缩放前后一样，看不出来；换成一张大图，这一步就不能省。

#### 第 11 步 加一个 VAE编码

在 缩放图像（像素） 右边的空白处双击，输入 `VAEEncode`，回车，放到 缩放图像（像素） 右边点一下。

你会看到：VAE编码 节点，左边两个圆点「像素」「vae」，右边一个「Latent」圆点。

![l3-vae-encode-added](figure:l3-vae-encode-added)

VAE编码 把像素图转成潜空间，和 VAE解码 正好相反：解码是从潜空间还原成图，编码是反过来。K采样器 只在潜空间上干活，所以图要先编码。

#### 第 12 步 把 加载图像 连到 缩放图像（像素）

从 加载图像 右边的「图像」圆点拖到 缩放图像（像素） 左边的「图像」圆点上松手。

你会看到：线连上了。

![l3-link-image-scale](figure:l3-link-image-scale)

#### 第 13 步 把 缩放图像（像素） 连到 VAE编码

从 缩放图像（像素） 右边的「图像」圆点拖到 VAE编码 左边的「像素」圆点上松手。

你会看到：线连上了。

![l3-link-scale-encode](figure:l3-link-scale-encode)

#### 第 14 步 把 加载VAE 连到 VAE编码

从 加载VAE 右边的「VAE」圆点再拖一条出来，拖到 VAE编码 左边的「vae」圆点上松手。

你会看到：线连上了。加载VAE 的输出现在接着 VAE解码 和 VAE编码 两处，一个输出可以接好几条线。

![l3-link-vae-encode](figure:l3-link-vae-encode)

#### 第 15 步 把 VAE编码 连到 K采样器 的 Latent图像

从 VAE编码 右边的「Latent」圆点拖到 K采样器 左边「Latent图像」的输入圆点上松手。

你会看到：K采样器 的 Latent图像 换成了从 VAE编码 来的线，原来 空Latent图像 那条被顶掉了。一个输入只能接一条线，新的会顶掉旧的。

![l3-link-encode-ksampler](figure:l3-link-encode-ksampler)

这就是图生图：K采样器 不再从一团噪声开始，从这张图的潜空间开始画。**输入图的尺寸就是输出尺寸**，潜空间是从这张图编码出来的，画布自然跟着它走，所以大图要先缩到约 1 MP。空Latent图像 和 分辨率选择器 留在画布上不删：它们现在不起作用，后面回到文生图还要用。

现在画布上是这样：

![l3-canvas-img2img](figure:l3-canvas-img2img)

#### 第 16 步 看一眼 分辨率选择器、K采样器 和 Positive、Negative

看一眼 分辨率选择器 的 宽高比 是 1:1 (Square)，K采样器 的 采样器名称 是 euler、调度器 是 simple、种子是 42 且种子框右边是铅笔图标，Positive 里是模板 A，Negative 里是官方负向。

你会看到：几样都是 L1 里填好的，没变。降噪 的数字框是 1.00。

不对的话：种子框右边的按钮是「随机值」的样子。点它选「固定值」，种子填 `42`。

![l3-settings-check](figure:l3-settings-check)

这几样这一课都不改：扫 denoise 时它们固定，五档之间才只有 降噪 一个变量。分辨率选择器 在图生图里不起作用，后面回到文生图还要用它。

## denoise 五档

接上了图生图，K采样器 上只有 降噪 一个旋钮没定。把 0.2、0.3、0.5、0.7、1.0 五个值各做成一个 浮点数，用 创建列表 合成一个列表，接进 降噪。运行一次，五个值各出一张，图像表格 把它们拼成一张。浮点数 只认一位小数：输 0.35 回车会变成 0.4，所以值都取一位小数。

#### 第 17 步 加一个 浮点数，值填 0.2

在 布尔值 下面的空白处双击，输入 `PrimitiveFloat`，回车，放到 布尔值 正下方点一下。点「值」的数字框，`Ctrl+A`，输入 `0.2`，回车。

你会看到：浮点数 节点，值 一栏显示 0.2，右边一个圆点。

不对的话：布尔值 下面没有空白处。滚轮向下滚缩小画布，在空白处按住左键往上拖动画布，腾出下面的地方。

![l3-float-02](figure:l3-float-02)

#### 第 18 步 再加一个 浮点数，值填 0.3

双击它下面的空白处，输入 `PrimitiveFloat`，回车，放到正下方点一下。值 填 `0.3`。

你会看到：第二个 浮点数，值 一栏显示 0.3。

不对的话：填 0.35 回车后变成了 0.4。浮点数 只认一位小数，值取 0.3。

![l3-float-03](figure:l3-float-03)

#### 第 19 步 再加一个，值填 0.5

同样再加一个 `PrimitiveFloat`，放到正下方。值 填 `0.5`。

你会看到：第三个 浮点数，值 一栏显示 0.5。

![l3-float-05](figure:l3-float-05)

#### 第 20 步 再加一个，值填 0.7

同样再加一个，放到正下方。值 填 `0.7`。

你会看到：第四个 浮点数，值 一栏显示 0.7。

![l3-float-07](figure:l3-float-07)

#### 第 21 步 再加一个，值填 1.0

同样再加一个，放到正下方。值 填 `1.0`。

你会看到：第五个 浮点数，值 一栏显示 1.0。

![l3-float-10](figure:l3-float-10)

#### 第 22 步 加一个 创建列表

在五个 浮点数 右边的空白处双击，输入 `CreateList`，回车，放到五个 浮点数 中间的那个右边点一下。

你会看到：创建列表 节点，左边两个空的圆点，旁边写着 input0、input1，右边一个圆点写着「列表」。

![l3-list-added](figure:l3-list-added)

创建列表 把接进来的几个值合成一个列表。下游的节点收到列表，会对每一项各跑一次，跑完再合起来。它最多接 10 个。放好后在空白处点一下，取消选中。节点选着时它上方浮着一条工具栏，会挡住旁边节点的圆点。

#### 第 23 步 把 0.2 连到 创建列表

从数值 0.2 那个 浮点数 右边的圆点拖到 创建列表 的 input0 圆点上松手。

你会看到：线连上了。创建列表 还是两个口。

![l3-link-02-list](figure:l3-link-02-list)

#### 第 24 步 把 0.3 连到 创建列表

从 0.3 右边的圆点拖到 input1 上松手。

你会看到：线连上了。下面多出第三个口 input2。接满一个多一个，从上往下顺着接，顺序不会乱。

![l3-link-03-list](figure:l3-link-03-list)

#### 第 25 步 把 0.5 连到 创建列表

从 0.5 右边的圆点拖到 input2 上松手。

你会看到：线连上了，下面多出 input3。

不对的话：拖不动，线头出不来。刚加的 创建列表 还选着，它上方的工具栏挡住了圆点。在空白处点一下再拖。

![l3-link-05-list](figure:l3-link-05-list)

#### 第 26 步 把 0.7 连到 创建列表

从 0.7 右边的圆点拖到 input3 上松手。

你会看到：线连上了，下面多出 input4。

![l3-link-07-list](figure:l3-link-07-list)

#### 第 27 步 把 1.0 连到 创建列表

从 1.0 右边的圆点拖到 input4 上松手。

你会看到：线连上了，下面又多出一个空口 input5。五个都接进去了，空着的口不用管。

![l3-link-10-list](figure:l3-link-10-list)

#### 第 28 步 把 创建列表 连到 K采样器 的 降噪

从 创建列表 右边的「列表」圆点拖到 K采样器 的 降噪 数字框上。数字框那一行左边亮起黄色圆点时松手。

你会看到：降噪 的数字框变成了输入圆点，一条线从 创建列表 连过来。

不对的话：松手后弹出了搜索框。线头落在了空白处。按 `Esc` 关掉，重拖，落在数字框上。

![l3-link-list-denoise](figure:l3-link-list-denoise)

#### 第 29 步 把 保存图像 往右拖开，加一个 图像表格

按住 保存图像 的标题栏往右拖三个节点宽。在 VAE解码 和 保存图像 之间的空白处双击，输入 `ImageGrid`，回车，放到两者中间点一下。

你会看到：图像表格 节点，左边一个「图像」圆点，一栏「列数」4，底部一个「显示高级输入」按钮，角上有个 BETA 角标。

不对的话：搜不到。它是实验性节点，搜索框里输类名 `ImageGrid`。

![l3-grid-added](figure:l3-grid-added)

#### 第 30 步 把 图像表格 的列数改成 3，单元格改成 512

点 图像表格 底部的「显示高级输入」。把 列数 改成 `3`，单元格宽度 和 单元格高度 改成 `512`。数字框点一下，`Ctrl+A`，输入，回车。

你会看到：列数 3，单元格宽度 512，单元格高度 512，间距 4。

![l3-grid-params](figure:l3-grid-params)

#### 第 31 步 把 VAE解码 连到 图像表格

从 VAE解码 右边的「图像」圆点拖到 图像表格 左边的「图像」圆点上松手。

你会看到：线连上了。VAE解码 的输出现在同时接着 保存图像 和 图像表格。

![l3-link-decode-grid](figure:l3-link-decode-grid)

#### 第 32 步 把 图像表格 连到 保存图像

从 图像表格 右边的「图像」圆点拖到 保存图像 左边的「图片」圆点上松手。

你会看到：保存图像 的输入换成了从 图像表格 来的线，原来 VAE解码 直连的那条被顶掉了。

![l3-link-grid-save](figure:l3-link-grid-save)

现在画布上是这样：

![l3-canvas-sweep](figure:l3-canvas-sweep)

#### 第 33 步 点「运行」

点画布上方 Run 栏里的「运行」。

你会看到：Run 栏显示 1 个活动任务，K采样器 节点上有进度条。这次要跑五个值，每个 30 步。

![l3-running-sweep](figure:l3-running-sweep)

#### 第 34 步 等进度条走完

等进度条走完。

你会看到：保存图像 里出现一张拼图，三列两行六格，右下角一格是黑的，没有字，和下面这张一样。

不对的话：保存图像 里只有一张图，没拼成网格。看 图像表格 是不是接在 VAE解码 和 保存图像 中间，回第 31、32 步。看不到 保存图像：它被右侧面板挡着，在空白处按住左键往左拖动画布。

![l3-denoise-grid](figure:l3-denoise-grid)

六格没有字，靠数：格子的顺序就是列表的顺序。从左上到右下依次是 0.2、0.3、0.5、0.7、1.0。

五格乍看一模一样，脸、构图、背景都没动。这是种子相同的缘故：种子 42、模板 A、1024 × 1024，文生图出的就是原图，图生图每一步都被这张图拉着往回走。细看差别在细节：0.2 那格几乎没动，denoise 越高，发丝、花瓣、线条重画得越多，0.7 那格变得最多。1.0 那格和原图逐像素一样：降噪 1.00 时原来的潜空间一点不剩，等于文生图。

降噪 决定保留多少原图。1.00 是从纯噪声开始，等于文生图；越低越像原图，K采样器 只补不改。种子相同时看不太出来，换一个种子才见分晓，下一节细扫就这么做。常用区间当起点值用：

| 降噪 | 效果 | Anima 上的观察 |
|---|---|---|
| 1.0 | 等于文生图，只借尺寸 | 同种子、同提示词、同尺寸时出的就是原图，这张图上逐像素一样 |
| 0.7 ~ 0.9 | 换风格、换内容，保留大致构图 | 同种子时脸和构图不变，发丝、花瓣这类细节重画得最多 |
| 0.4 ~ 0.6 | 细化：结构不变、细节重画 | 精修常用区间。换种子后 0.4 五官还没变，0.5 起嘴和眼睛开始动，0.6 起脸转一点，见下一节 |
| 0.2 ~ 0.35 | 微调 | 社区经验：Anima 在这个区间“只补细节不改五官”，换种子也是（nobin） |

#### 第 35 步 用「生成扫描」记下五行 denoise 记录

打开[实验记录本](/tools/lab-log/)。在「生成扫描」里变量选 denoise，取值填 `0.2, 0.3, 0.5, 0.7, 1.0`，点「生成扫描」。五行的 目的 与 结论（好 / 坏 / 为什么）两列手写，文件名或目录列写 `Anima/L3`。

你会看到：表里多了五行，只有 denoise 一列不同，实验 ID 是记录本给的下一个。

![l3-lab-log-sweep](figure:l3-lab-log-sweep)

按 `Ctrl+S` 存一下。

## 细扫 denoise

五档那张网格被种子拉着走，看不出五官什么时候变。细扫换一个种子再来：种子改成 11，五个 浮点数 改成 0.3、0.4、0.5、0.6、0.7（第三个本来就是 0.5，改其余四个），再跑一次。

#### 第 36 步 把种子改成 11

点 K采样器 的种子框，`Ctrl+A`，输入 `11`，回车。

你会看到：种子 一栏显示 11，种子框右边还是铅笔图标。

不对的话：种子框右边的按钮是「随机值」的样子。点它选「固定值」。种子是随机的，每次运行都不一样，细扫就没法比。

![l3-seed-11](figure:l3-seed-11)

#### 第 37 步 把第一个 浮点数 改成 0.3

点数值 0.2 那个 浮点数 的数字框，`Ctrl+A`，输入 `0.3`，回车。

你会看到：第一个 浮点数 的值 变成 0.3，下面四个还是 0.3、0.5、0.7、1.0。

![l3-fine-30](figure:l3-fine-30)

#### 第 38 步 把第二个 浮点数 改成 0.4

点第二个 浮点数（现在是 0.3）的数字框，`Ctrl+A`，输入 `0.4`，回车。

你会看到：前两个 浮点数 是 0.3、0.4，下面三个还是 0.5、0.7、1.0。

![l3-fine-40](figure:l3-fine-40)

#### 第 39 步 把第四个 浮点数 改成 0.6

点第四个 浮点数（现在是 0.7）的数字框，`Ctrl+A`，输入 `0.6`，回车。

你会看到：前四个 浮点数 是 0.3、0.4、0.5、0.6，最后一个还是 1.0。

![l3-fine-60](figure:l3-fine-60)

#### 第 40 步 把第五个 浮点数 改成 0.7

点第五个 浮点数（现在是 1.0）的数字框，`Ctrl+A`，输入 `0.7`，回车。

你会看到：五个 浮点数 从上到下是 0.3、0.4、0.5、0.6、0.7。

![l3-fine-70](figure:l3-fine-70)

#### 第 41 步 点「运行」

点「运行」。

你会看到：进度条出现，这次要跑五个细扫的值。

![l3-running-fine](figure:l3-running-fine)

#### 第 42 步 等进度条走完

等进度条走完。

你会看到：保存图像 里新出一张拼图，还是三列两行六格、右下角一格黑的，和下面这张一样。

不对的话：五格乍看一模一样，看不出哪档五官开始变。第 36 步的种子没改成 11，回第 36 步改了再运行。

![l3-denoise-fine-grid](figure:l3-denoise-fine-grid)

从左上到右下依次是 0.3、0.4、0.5、0.6、0.7。换了种子，差别就看得见了。看脸：0.3 和 0.4 两格还是原来的脸，微张着嘴笑。0.5 那格嘴闭上了，眼睛窄了一点。0.6、0.7 两格脸转了一点，发带的位置也挪了。这张图上、种子 11 时，五官还没变的最高一档是 0.4，后面精修那一段就用它。

**denoise 不会减少步数。** K采样器 内部先按 步数 除以 降噪 算出一份更长的时间表，再从尾部取 步数 那么多步。30 步加 denoise 0.3 仍然跑满 30 步，只是全部落在低噪声区。不必为了“补偿”去加 步数。会真正减步数的是拆开采样器那一课的起止步。

#### 第 43 步 用「由此扫描」再生成五行

回到实验记录本，点五档那几行最后一行右边的「由此扫描」。变量 还是 denoise，取值填 `0.3, 0.4, 0.5, 0.6, 0.7`，点「生成扫描」。五行的 结论 一列手写，文件名或目录列写 `Anima/L3`。

你会看到：又多了五行，实验 ID 是下一个，只有 denoise 一列不同。

![l3-lab-log-fine](figure:l3-lab-log-fine)

按 `Ctrl+S` 存一下。

## 种子迁移

试稿和成品分两段出。先用 Turbo 的 8 步快速试提示词、找构图。种子定了，同一个种子换 Aesthetic 出 30 步的成品。这一段先把管线改回文生图、种子改回 42，再把 Aesthetic 接到开关上。

#### 第 44 步 把 空Latent图像 连回 K采样器 的 Latent图像

从 空Latent图像 右边的「Latent」圆点拖到 K采样器 左边的「Latent图像」圆点上松手。

你会看到：那条线换成了从 空Latent图像 来的，VAE编码 那条被顶掉了。VAE编码 还留在画布上。

![l3-back-t2t-latent](figure:l3-back-t2t-latent)

#### 第 45 步 把 VAE解码 连回 保存图像

从 VAE解码 右边的「图像」圆点拖到 保存图像 左边的「图片」圆点上松手。

你会看到：保存图像 的输入换成了从 VAE解码 来的，图像表格 那条被顶掉了。图像表格 还接着 VAE解码 的输出，但不再通到 保存图像，不会被算。

不对的话：没顶掉。出的成品会是一张宽图，画面缩在左边一格、右边两格是黑的，那是 图像表格 把每张图缩到 512 再排的结果。回这一步重拖。

![l3-back-t2t-save](figure:l3-back-t2t-save)

#### 第 46 步 把种子改回 42

点 K采样器 的种子框，`Ctrl+A`，输入 `42`，回车。

你会看到：种子 一栏显示 42，种子框右边还是铅笔图标。

![l3-seed-42](figure:l3-seed-42)

#### 第 47 步 把 降噪 上的 创建列表 拔掉

按住 K采样器 左边 降噪 的输入圆点，拖到空白处松手。弹出「搜索节点」搜索框，按 `Esc` 关掉它。

你会看到：搜索框没了，从 创建列表 来的线也没了，降噪 的数字框回来了，显示 1.00。

不对的话：没按 Esc 就点了搜索框里的东西，画布上多出一个节点连到了 降噪 上。按 `Ctrl+Z` 撤销。

![l3-unplug-list](figure:l3-unplug-list)

加载图像、缩放图像（像素）、VAE编码、五个 浮点数、创建列表、图像表格 都留在画布上，不删。

#### 第 48 步 加一个 UNet加载器，UNet名称 选 Aesthetic

在管模型的那个 切换 下面的空白处双击，输入 `UNETLoader`，回车，放到 切换 正下方点一下。把「UNet名称」选成 `anima-aesthetic-v1.1.safetensors`。

你会看到：UNet加载器 节点，UNet名称 一栏显示 anima-aesthetic-v1.1.safetensors，右边一个「模型」圆点。

不对的话：下拉里没有这个文件。回准备课的模型文件清单，把它放进 `models\diffusion_models\`，放好后按 `R`。

![l3-unet-aesthetic](figure:l3-unet-aesthetic)

Aesthetic 是 Anima 的成品模型，一个整模型文件，和 Base 同架构、同文本编码器。所以 加载CLIP、加载VAE 都不用换，同一个种子换上它，构图往往相近。真实的工作节奏就是三步：Turbo 8 步试提示词和构图，定了种子换 Aesthetic 30 步出成品，最后把细节修到位。

#### 第 49 步 把它的 模型 连到 切换 的「为假时」

从新加的 UNet加载器 右边的「模型」圆点拖到管模型的 切换 左边「为假时」的圆点上松手。

你会看到：「为假时」上的线换成了从新加的 UNet加载器 来的，原来 Base 直连的那条被顶掉了。「为真时」上接着 LoRA加载器 的那条还在。布尔值 现在在 Turbo 和 Aesthetic 之间切换：开是 Turbo，关是 Aesthetic。

不对的话：「为真时」上 LoRA 那条没了。线落到了「为真时」上。按 `Ctrl+Z` 撤销，重拖到「为假时」。

![l3-link-aesthetic-switch](figure:l3-link-aesthetic-switch)

#### 第 50 步 点 布尔值 上的开关

点 布尔值 节点上的开关。

你会看到：开关变成开着的样子，滑块挪到右边，轨道变蓝。

![l3-bool-on](figure:l3-bool-on)

#### 第 51 步 点「运行」

点「运行」。

你会看到：Run 栏显示 1 个活动任务，K采样器 节点上有进度条。8 步很快就走完。

![l3-running-turbo](figure:l3-running-turbo)

#### 第 52 步 等进度条走完

等进度条走完。

你会看到：保存图像 节点里出现一张图，和下面这张一样。

不对的话：保存图像 只露出半截，被右侧面板挡着。在空白处按住左键往左拖动画布，让它整个露出来。

![l3-turbo-result](figure:l3-turbo-result)

这张是试稿。Turbo 下负向提示词无效，这时 cfg 是 1，Negative 里写什么都不起作用，想要什么直接写进 Positive。Turbo 出得快，画面比 30 步的糙一点，还带着它自己的一股画风，课文里叫 Turbo 味。

种子迁移就是同一颗种子换模型重出：试稿用 Turbo 找构图，成品用 Aesthetic 同种子重画。**同 seed 的构图往往相近，但不保证相同。** 两个模型再像，也不是同一个模型，五官会换。

#### 第 53 步 记下试稿这一行

回到实验记录本，点「+ 新实验」。目的 写 `Turbo 试稿找构图`（新行会带着上一行的目的，要改），模型 / LoRA（强度）写 `base-v1.0 + turbo-lora 1.0`，提示词（摘要）写 `模板 A`，steps `8`，cfg `1`，denoise `1`，文件名或目录写 `Anima/L3`，结论 一行写为什么。

你会看到：表里多了一行，实验 ID 是下一个。

![l3-lab-log-turbo](figure:l3-lab-log-turbo)

#### 第 54 步 再点一下 布尔值 上的开关

再点一下 布尔值 节点上的开关。

你会看到：开关回到关着的样子。这时 K采样器 拿到的是 Aesthetic，30 步、cfg 4。

![l3-bool-off-aesthetic](figure:l3-bool-off-aesthetic)

#### 第 55 步 把 Positive 换成成品模板 E

点 Positive 里的「文本」框，`Ctrl+A`，粘贴下面这段：

```
masterpiece, best quality, safe, detailed background, 1girl, solo, long black hair, amber eyes, white sailor dress, hair ribbon, standing, looking at viewer, gentle smile, upper body, outdoors, cherry blossoms, wind, sunlight, depth of field, scenery
```

你会看到：文本框里是成品模板 E 的全文，开头 masterpiece, best quality, safe，结尾 depth of field, scenery。

![l3-positive-e](figure:l3-positive-e)

#### 第 56 步 把 Negative 换成负向 E

点 Negative 里的「文本」框，`Ctrl+A`，粘贴下面这段：

```
worst quality, low quality, blurry, jpeg artifacts, chromatic aberration
```

你会看到：文本框里是负向 E 的全部词。

![l3-negative-e](figure:l3-negative-e)

试稿和成品的提示词不一样，差别只有几处。Aesthetic 训练时去掉了全部质量标签，`score_*` 正负向都不要，留着会把画面推成那种一眼就像 AI 画的观感，课文里叫 AI 味。背景要写具体，加 `detailed background` 和 `scenery`，成品阶段背景一片白是最常见的翻车点。完整的差别表在总结里。

#### 第 57 步 点「运行」

点「运行」。

你会看到：进度条出现，这次要走 30 步。

![l3-running-aesthetic](figure:l3-running-aesthetic)

#### 第 58 步 等进度条走完

等进度条走完。

你会看到：保存图像 里新出一张，和下面这张一样。背景有了，画面比试稿干净，AI 味淡了。构图和试稿相近，五官不一样。

![l3-aesthetic-result](figure:l3-aesthetic-result)

#### 第 59 步 记下成品这一行

回到实验记录本，再点「+ 新实验」。目的 写 `同种子换 Aesthetic 出成品`，模型 / LoRA（强度）写 `aesthetic-v1.1`，提示词（摘要）写 `模板 E`，steps `30`，cfg `4`，denoise `1`，文件名或目录写 `Anima/L3`，结论 一行写它比试稿好在哪。

你会看到：表里又多了一行，实验 ID 是下一个。

![l3-lab-log-aesthetic](figure:l3-lab-log-aesthetic)

现在画布上是这样：

![l3-canvas-seed-migrate](figure:l3-canvas-seed-migrate)

按 `Ctrl+S` 存一下。

## 潜空间精修

种子迁移留不住试稿的构图。想让成品就是试稿那张的构图，把试稿的潜空间直接交给 Aesthetic，低 降噪 再采一遍。在种子迁移的画布上做。

#### 第 60 步 点 布尔值 上的开关

点 布尔值 节点上的开关。

你会看到：开关变成开着的样子。上面那段用 Turbo 8 步出潜空间。

![l3-bool-on-refine](figure:l3-bool-on-refine)

#### 第 61 步 把 Positive 改回模板 A

点 Positive 里的「文本」框，`Ctrl+A`，粘贴下面这段：

```
masterpiece, best quality, score_7, newest, highres, safe, 1girl, solo, long black hair, amber eyes, white sailor dress, hair ribbon, standing, looking at viewer, gentle smile, upper body, outdoors, cherry blossoms, wind, sunlight, depth of field
```

你会看到：文本框里又是模板 A 的全文，开头 masterpiece, best quality, score_7。

不对的话：Positive 里还是成品模板 E，开头是 masterpiece, best quality, safe。忘了改回，精修出来的就不是试稿那张的构图。现在粘回模板 A 再往下做。

![l3-positive-a](figure:l3-positive-a)

#### 第 62 步 把 Negative 改回官方负向

点 Negative 里的「文本」框，`Ctrl+A`，粘贴下面这段：

```
worst quality, low quality, score_1, score_2, score_3, blurry, jpeg artifacts, sepia
```

你会看到：文本框里是官方负向的全部词。

![l3-negative-a](figure:l3-negative-a)

#### 第 63 步 加一个 K采样器

在 K采样器 下面的空白处双击，输入 `KSampler`，回车，放到 K采样器 正下方点一下。

你会看到：第二个 K采样器，和上面那个长得一样，种子 0、步数 20、cfg 8.0、降噪 1.00，还没有连线。

![l3-ksampler2-added](figure:l3-ksampler2-added)

两个 K采样器 同名，不改名。课文按位置说：上面那个出 Turbo 试稿的潜空间，下面那个用 Aesthetic 精修。

#### 第 64 步 把上面 K采样器 的 Latent 连到下面 K采样器 的 Latent图像

从上面 K采样器 右边的「Latent」圆点拖到下面 K采样器 左边的「Latent图像」圆点上松手。

你会看到：线连上了。上面那个出的潜空间交给下面那个当起点。

![l3-link-ks1-ks2](figure:l3-link-ks1-ks2)

#### 第 65 步 把 Aesthetic 的 模型 连到下面 K采样器

从第二个 UNet加载器 右边的「模型」圆点再拖一条出来，拖到下面 K采样器 左边的「模型」圆点上松手。

你会看到：线连上了。第二个 UNet加载器 的输出现在接着 切换 的「为假时」和下面 K采样器 两处。

![l3-link-aesthetic-ks2](figure:l3-link-aesthetic-ks2)

#### 第 66 步 填下面 K采样器 的参数

点下面 K采样器 种子框右边的按钮，在小面板里点「固定值」，按 `Esc` 关掉面板。然后照着图填：种子 `42`、步数 `30`、cfg `4`、采样器名称 `euler`、调度器 `simple`、降噪 `0.4`。数字框点一下直接输，回车确认；下拉框点开选。

你会看到：六栏从上到下是 42、30、4.0、euler、simple、0.4，种子框右边的按钮是铅笔图标。

不对的话：种子框右边的按钮是「随机值」的样子。点它，选「固定值」，再按 `Esc`。

![l3-ksampler2-params](figure:l3-ksampler2-params)

下面 K采样器 的 步数 和 cfg 是自己填的数，不经过 切换。降噪 0.4 是细扫找出来的上限：再高五官会变，再低 Turbo 味去不掉。

#### 第 67 步 加一个 CLIP文本编码，改名 `Positive E`

在下面 K采样器 的下方空白处双击，输入 `CLIPTextEncode`，回车，放好点一下。双击它的标题，输入 `Positive E`，回车。

你会看到：节点改名成 Positive E，「文本」框还空着，没有连线。

![l3-clip-positive-e](figure:l3-clip-positive-e)

上面那段要用试稿的提示词，下面这段要用成品的。所以成品那两句另做两个 CLIP文本编码，不给下面 K采样器 共用 Positive 和 Negative。

#### 第 68 步 把成品模板 E 粘进 Positive E

点 Positive E 里的「文本」框，粘贴下面这段：

```
masterpiece, best quality, safe, detailed background, 1girl, solo, long black hair, amber eyes, white sailor dress, hair ribbon, standing, looking at viewer, gentle smile, upper body, outdoors, cherry blossoms, wind, sunlight, depth of field, scenery
```

你会看到：文本框里是成品模板 E 的全文，开头 masterpiece, best quality, safe。

![l3-positive-e-text](figure:l3-positive-e-text)

#### 第 69 步 再加一个 CLIP文本编码，改名 `Negative E`

在 Positive E 下方双击空白处，输入 `CLIPTextEncode`，回车，放到 Positive E 正下方点一下。双击它的标题，输入 `Negative E`，回车。

你会看到：节点改名成 Negative E，「文本」框还空着，没有连线。

![l3-clip-negative-e](figure:l3-clip-negative-e)

#### 第 70 步 把负向 E 粘进 Negative E

点 Negative E 里的「文本」框，粘贴下面这段：

```
worst quality, low quality, blurry, jpeg artifacts, chromatic aberration
```

你会看到：文本框里是负向 E 的全部词。

![l3-negative-e-text](figure:l3-negative-e-text)

#### 第 71 步 把 加载CLIP 连到 Positive E

从 加载CLIP 右边的「CLIP」圆点拖到 Positive E 左边的 clip 圆点上松手。

你会看到：线连上了。加载CLIP 的输出现在接着三个 CLIP文本编码：Positive、Negative、Positive E。

![l3-link-clip-positive-e](figure:l3-link-clip-positive-e)

#### 第 72 步 把 加载CLIP 连到 Negative E

从 加载CLIP 右边的「CLIP」圆点再拖一条，拖到 Negative E 左边的 clip 圆点上松手。

你会看到：线连上了。加载CLIP 的输出现在接着四个 CLIP文本编码。

![l3-link-clip-negative-e](figure:l3-link-clip-negative-e)

#### 第 73 步 把 Positive E 连到下面 K采样器 的 正面条件

从 Positive E 右侧的「条件」圆点拖到下面 K采样器 左边的「正面条件」圆点上松手。

你会看到：线连上了。

![l3-link-positive-e-ks2](figure:l3-link-positive-e-ks2)

#### 第 74 步 把 Negative E 连到下面 K采样器 的 负面条件

从 Negative E 右侧的「条件」圆点拖到下面 K采样器 左边的「负面条件」圆点上松手。

你会看到：线连上了。

![l3-link-negative-e-ks2](figure:l3-link-negative-e-ks2)

#### 第 75 步 把下面 K采样器 的 Latent 连到 VAE解码

从下面 K采样器 右边的「Latent」圆点拖到 VAE解码 左边的「Latent」圆点上松手。

你会看到：VAE解码 的 Latent 换成了从下面 K采样器 来的线，上面 K采样器 那条被顶掉了。上面出的潜空间不再直接解码，交给下面接着采。

![l3-link-ks2-decode](figure:l3-link-ks2-decode)

现在画布上是这样：

![l3-canvas-refine](figure:l3-canvas-refine)

#### 第 76 步 点「运行」

点「运行」。

你会看到：两个 K采样器 上依次有进度条，先 8 步，再 30 步。

![l3-running-refine](figure:l3-running-refine)

#### 第 77 步 等进度条走完

等进度条走完。

你会看到：保存图像 里新出一张，和下面这张一样。构图和试稿一致，闭着嘴笑的那张脸没变，细节是成品的干净。

![l3-latent-refine-result](figure:l3-latent-refine-result)

这就是潜空间精修。降噪 越低，成品越像试稿，连 Turbo 味也一起留下来了。Turbo 的画风很强，想彻底摆脱就用种子迁移重新生成。

#### 第 78 步 记下精修这一行

回到实验记录本，再点「+ 新实验」。目的 写 `Turbo 潜空间交给 Aesthetic 精修`，模型 / LoRA（强度）写 `aesthetic-v1.1（从 Turbo 潜空间起）`，提示词（摘要）写 `模板 E`，steps `30`，cfg `4`，denoise `0.4`，文件名或目录写 `Anima/L3`，结论 一行写五官变了没有。

你会看到：表里又多了一行，实验 ID 是下一个。

![l3-lab-log-refine](figure:l3-lab-log-refine)

按 `Ctrl+S` 存一下。存下来的 L3 留着，下一课在它上面串 LoRA。

## 写今日基线

今天认定的最佳组合写进今日基线。它是实验表下面单独的一张表，一天一行。明天的实验从它出发。

#### 第 79 步 点「+ 今日基线」

回到实验记录本，往下滚到最下面，点「+ 今日基线」。它从最后一行预填。照着改：模型 / LoRA 填 `aesthetic-v1.1`，采样器 / 调度器 填 `euler / simple`，cfg 填 `4`，steps 填 `30`，denoise 填 `1`。复盘 一栏写今天最佳是哪张、为什么，再加一句试稿 8 / 1、成品 30 / 4。

你会看到：实验表下面多出一张「今日基线」表，一行。照上面的值改完，检查结果里没有蓝色提醒。

不对的话：点完没看到。往下滚，「今日基线」表在实验表下面。

![l3-baseline](figure:l3-baseline)

## 总结

你在 L1 上接了图生图：加载图像 读输入目录里的图，缩放图像（像素） 缩到约 1 MP，VAE编码 转成潜空间，顶掉 空Latent图像 那条线。五个 浮点数 合成列表接进 降噪，一次出了五档对照，再用细扫把五官开始变的档位卡在 0.4。然后改回文生图做两段出图：种子迁移是同种子换 Aesthetic 重出，构图相近但五官会换；潜空间精修是把 Turbo 试稿的潜空间交给 Aesthetic 以 降噪 0.4 再采一遍，构图留得住。

这一课碰到的名字：

| 名字 | 它是什么，起什么作用 | 在哪 |
|---|---|---|
| 输入目录 | 放要喂给工作流的图的文件夹，和输出目录并排；加载图像 只认它第一层的文件，放完要按 `R` | `ComfyUI-Shared\input\` |
| 加载图像 | 从输入目录读一张图，图生图的起点；「遮罩」那个口重绘才用 | 空Latent图像 下面 |
| 缩放图像（像素） | 按总像素缩图，像素数量 1.00 约 1024 × 1024，分辨率步数 16 让宽高是 16 的倍数 | 加载图像 和 VAE编码 之间 |
| VAE编码 | 像素转潜空间，和 VAE解码 相反；K采样器 只在潜空间上干活 | 缩放图像（像素） 右边，Latent 接 K采样器 |
| 图生图 | K采样器 从一张图的潜空间开始画，不从噪声开始；输入图的尺寸就是输出尺寸 | VAE编码 到 K采样器 那条线 |
| 降噪 denoise | 保留多少原图：1.00 等于文生图，越低越像原图；种子相同时差别只在细节，换了种子 0.3、0.4 五官不变，0.5 起嘴和眼睛开始变。不会减少步数 | K采样器 第 6 栏 |
| Aesthetic | Anima 的成品模型，整模型文件，和 Base 同架构、同文本编码器；接在 切换 的「为假时」上，布尔值 关时用它 | 第二个 UNet加载器 |
| 种子迁移 | 同 seed 换模型重出：Turbo 试稿定种子，Aesthetic 同种子出成品；构图相近但不保证相同 | 布尔值 的开关两边 |
| 潜空间精修 | 把 Turbo 那张的潜空间当起点，用 Aesthetic 低 降噪 再采一遍，构图留得住 | 下面那个 K采样器 |

这一课加的节点。界面上显示的是中文名，搜索框里输的是英文类名：

| 节点（搜索用的类名） | 值 |
|---|---|
| [加载图像](/nodes/LoadImage/)（`LoadImage`） | 图像 `L0_00001_.png`，从输入目录选 |
| 缩放图像（像素）（`ImageScaleToTotalPixels`） | 缩放算法 lanczos、像素数量 1.00、分辨率步数 16 |
| [VAE编码](/nodes/VAEEncode/)（`VAEEncode`） | 像素 接 缩放图像（像素），vae 接 加载VAE |
| [UNet加载器](/nodes/UNETLoader/)（`UNETLoader`），第二个 | UNet名称 `anima-aesthetic-v1.1.safetensors`，数据类型 default |
| [K采样器](/nodes/KSampler/)（`KSampler`），第二个 | 种子 42 固定值、步数 30、cfg 4、euler / simple、降噪 0.4 |
| [CLIP文本编码](/nodes/CLIPTextEncode/)（`CLIPTextEncode`），两个 | 改名 Positive E、Negative E：成品模板 E、负向 E |
| [浮点数](/nodes/PrimitiveFloat/)（`PrimitiveFloat`），五个 | 0.2 / 0.3 / 0.5 / 0.7 / 1.0，细扫时改成 0.3 / 0.4 / 0.5 / 0.6 / 0.7；只认一位小数 |
| [创建列表](/nodes/CreateList/)（`CreateList`） | 五个 浮点数 各接一个口，「列表」接 K采样器 的 降噪 |
| [图像表格](/nodes/ImageGrid/)（`ImageGrid`） | 列数 3、单元格宽度、单元格高度 512、间距 4 |

读图的几句话：

- 五官变没变要换个种子才看得出：0.3、0.4 只补细节，0.5 起嘴和眼睛变，0.6 起脸转一点。种子相同时图生图被原图拉着走，1.00 出的就是原图。
- 精修的成品带 Turbo 味是正常的，降噪 越低越像试稿。想摆脱就提高 降噪 或改用种子迁移。
- 同 seed 不保证同构图，种子迁移出的成品五官会换。
- denoise 不减步数，30 步就是 30 步，不用补偿。

试稿和成品的提示词差别：

| 项目 | Turbo 试稿 | Aesthetic 成品 | 为什么 |
|---|---|---|---|
| `score_*` | 可用可不用 | 正负向都不要 | Aesthetic 训练时去掉了全部质量标签，score 会把画面推成“AI 味” |
| `masterpiece, best quality` | 可留 | 可留可不留；想固定某画师风格就去掉 | 有质量标签时画师画风会“漂移”（社区）；质量标签还会让扁平风过于锐利 |
| `@画师` | 写 | 写 | 最强的风格杠杆；画师风格没出来先检查 `@` |
| 背景 | 写具体 | 写得更具体，加 `detailed background` / `scenery` | 成品阶段背景一片白是最常见的翻车点 |
| 负向 | 无效（CFG 1） | 官方负向去掉 `score_*` 项 | 负向不要堆，Anima 对负向敏感 |
| `anime coloring` | AI 味重时加 | 按需 | 作者建议的 Turbo 去 AI 味手段 |

## 页尾速查

### 参数与取值

下表是起点值，出过图、看过结果再改。

| 参数 | 取值 | 说明 |
|---|---|---|
| 输入图 | `L0_00001_.png`，1024 × 1024 | 放进输入目录第一层，按 `R`；换成别的图，对照图就不同 |
| 缩放图像（像素） | 像素数量 1.00、分辨率步数 16、lanczos | 1.00 MP 约 1024 × 1024，保持比例；1024² 的图缩放前后一样 |
| 降噪 扫描 | 0.2 / 0.3 / 0.5 / 0.7 / 1.0，种子 42 | 五个 浮点数 接 创建列表，再接 降噪；图像表格 出网格。页尾对照图是同一组参数用 API 直出的，第二张是 0.35 |
| 降噪 细扫 | 0.3 / 0.4 / 0.5 / 0.6 / 0.7，种子换成 11 | 五官还没变的最高一档是精修用的值，这张图上是 0.4；种子不换看不出五官什么时候变。浮点数 只认一位小数，要 0.05 这种步长就直接改 K采样器 的 降噪 框（它认两位） |
| 步数 | Turbo 8 / Aesthetic 30 | denoise 不减步数，30 就写 30 |
| cfg | Turbo 1 / Aesthetic 4 | Aesthetic 负向有效，但去掉 `score_*` 项 |
| 精修的 降噪 | 0.35 ~ 0.5 | 想摆脱 Turbo 味取高，想保留构图取低 |
| 负向（Aesthetic） | `worst quality, low quality, blurry, jpeg artifacts, chromatic aberration` | 不要 `score_1~3`，Aesthetic 训练时去掉了质量标签 |
| 保存图像 前缀 | `Anima/L3` | 五次运行靠序号区分：粗扫网格、细扫网格、试稿、成品、精修成品 |

三版本完整基线见[三版本参数基线](/resources/param-baseline/)。

### 调参顺序

降噪 是调参阶梯里的 T3，结构参数，做法是先粗后细。先按五档粗扫 0.2 / 0.3 / 0.5 / 0.7 / 1.0，找到想要的档位，再在附近按 0.1 的步长细扫（浮点数 只认一位小数；要更细就直接改 K采样器 的 降噪 框，一次跑一个值）。

两段要分别验收。潜空间精修先确认 Turbo 那张的构图可用，再调第二段的 降噪。整体看风格是否还带“Turbo 味”。原则不变，低阶没调好不要碰高阶。cfg 和 steps 没定，就去调 降噪 和后面的 shift，结果没法归因。

### 常见问题

| 现象 | 原因 / 处理 | 回到 |
|---|---|---|
| 节点和课文里的图画得不一样 | 你看到的是传统画布节点。回[准备课第 2 步起](/lessons/00-01-setup/#第-2-步-点左下角的设置)把 Nodes 2.0 打开（设置里的 Modern Node Design 开关），再刷新页面 | 准备课第 2 步 |
| 加载图像 的下拉里没有那张图 | 文件没放进输入目录的第一层（放进子文件夹不行），或者放完没按 `R`。放好后在画布空白处点一下、按 `R`，再点开下拉 | 第 7 步 |
| 点「图像」下拉框弹出的是系统的文件选择框 | 点到了下拉框右边的文件夹图标，或者面板上的「上传」。按 `Esc` 关掉，课文用的是文件管理器复制，点左边的下拉框 | 第 6 步 |
| 新节点没地方放 | 窗口不够宽。先收起左侧的「工作流」面板，滚轮向下滚把画布缩小，在空白处按住左键拖动画布，再拖标题栏挪节点 | 第 8 步 |
| 从圆点拖线，线拖不出来 | 刚加的节点还选着，它上方浮着的工具栏挡住了旁边节点的圆点。在空白处点一下再拖 | 第 25 步 |
| 降噪 的数字框拖成了输入圆点，但弹出了搜索框 | 线头落在了空白处。按 `Esc` 关掉搜索框，重拖，落在数字框上，那一行左边亮起黄色圆点再松手 | 第 28 步 |
| 保存图像 里只有一张图，没拼成网格 | 图像表格 没接在 VAE解码 和 保存图像 中间。回第 31、32 步接上 | 第 32 步 |
| 网格里右下角一格是黑的 | 正常。五个值只占五格，列数 3 排两行，第六格空着 | 第 34 步 |
| 图生图后构图面目全非 | 降噪 过高，或输入图太大没缩到约 1 MP。降 降噪，看 缩放图像（像素） 的 像素数量 是不是 1.00 | 第 10 步 |
| 五档网格里五格看起来一模一样，1.0 那格就是原图 | 正常。种子和原图一样时图生图被原图拉着走，差别只在发丝、花瓣这些细节。想看 降噪 的差别要换种子，细扫那一段就是这么做的 | 第 34 步 |
| 细扫那张网格五格也看起来一模一样 | 第 36 步的种子没改成 11，还是 42，图生图仍被原图拉着走。回第 36 步把种子改成 11，再运行 | 第 42 步 |
| 想保留原图颜色但总在变 | 降噪 0.35 以下；或等重绘那一课的控制图办法 | 第 34 步 |
| 浮点数 里填 0.35，回车后变成了 0.4 | 浮点数 的步长是 0.1，只认一位小数。扫描的值取一位小数；要试 0.35 这种值，直接改 K采样器 的 降噪 数字框（它认两位小数），一次跑一个值 | 第 18 步 |
| 改了数字，出的图和对照图不一样 | 数字接在了原来后面。点数字框后按 `Ctrl+A` 再输 | 第 37 步 |
| 出的成品是一张宽图，画面缩在左边一格、右边两格是黑的 | 图像表格 还通着 保存图像，它把每张图缩到 512 再排。把 VAE解码 的 图像 直接拖到 保存图像 的 图片 上顶掉它 | 第 45 步 |
| 拔线时弹出搜索框，关掉后多出了一个节点 | 没按 Esc 就点了搜索框里的项。按 `Ctrl+Z` 撤销，再拔一次，松手后先按 Esc | 第 47 步 |
| UNet名称 的下拉里没有 Aesthetic | 回准备课的模型文件清单，把 `anima-aesthetic-v1.1.safetensors` 放进 `models\diffusion_models\`，按 `R` | 第 48 步 |
| 接完 Aesthetic，开 Turbo 出的图不像 Turbo | 线接到了 切换 的「为真时」上，顶掉了 LoRA 那条。按 `Ctrl+Z` 撤销，重拖到「为假时」 | 第 49 步 |
| 换了 Aesthetic 后构图全变 | 同 seed 不保证同构图。接受差异，或走潜空间精修 | 第 58 步 |
| 精修出来的构图不是试稿那张 | 做 Positive 和 Negative 那两步时忘了改回模板 A 和官方负向，上面那段用的是成品提示词。改回再运行 | 第 61 步 |
| 下面 K采样器 出的图和课文不一样 | 核对它的六栏：种子 42、固定值、步数 30、cfg 4、euler、simple、降噪 0.4。新加的 K采样器 默认 步数 20、cfg 8，调度器 各版本默认不同 | 第 66 步 |
| 精修的成品一股 Turbo 味 | 正常，降噪 越低越像试稿。提高 降噪 到 0.5，或改用种子迁移 | 第 77 步 |
| 成品 AI 味很重 | 正负向删掉 `score_*`；去掉质量标签；负向加 `anime coloring, anime screenshot`（想要插画风时） | 第 55 步 |
| 出的图和课文里的不一样 | 先核对 布尔值 的开关联同课文那一步，再核对输入图是不是 `L0_00001_.png`、种子是不是 42（细扫那一段是 11）、提示词是不是课文那几句 | 第 16 步 |
| 「+ 今日基线」点完没看到 | 往下滚，「今日基线」表在实验表下面，不是表尾一行 | 第 79 步 |
