---
title: L6 · 重画一块，其余不动
stage: 4
order: 2
summary: "学完你能在 L5 上另存出 L6，用遮罩编辑器给一张成图换表情、用 Painter 加一把原图里没有的伞，说得出两条重绘路线差在哪。"
levels: [L6]
days: [11]
promptTrack: true
prerequisites:
  - 04-01-l5-lllite
nodes:
  - GrowMask
  - MaskPreview
  - VAEEncodeForInpaint
  - Painter
  - VAELoader
  - EmptyLatentImage
  - GetImageSize
tags:
  - closed-eyes
deliverable: "路线 B 换表情一张（前后并排）；路线 A 加物件一张（前后并排）。"
acceptance:
  - 在 L5 上另存出 L6，子图里补丁换成 inpainting-v2，实例上多出 mask 和 latent_image 两个口
  - 在遮罩编辑器里涂过遮罩，用 预览遮罩 确认了范围；遮罩比目标区域大一圈
  - 路线 B 换了表情：重绘区没有接缝，眼睛颜色没变，没涂的地方看不出变化（像素有 1–2 级的差，VAE 来回一次）
  - 路线 A 加了一个原图里没有的物件：说得出提示词为什么要写整张图、strength 为什么要调到 0.65
  - 说得出路线 A 整图重新生成、路线 B 在原图的 latent 上重绘，滑块挪到没涂的地方看得出差别
  - 两张各记进了实验记录本
figures:
  - id: l6-canvas-opened
    src: ../../assets/figures/l6-canvas-opened.webp
    caption: "整幅画布：从侧栏「工作流」打开的 L5，还是 04-01 存下时的样子（56%）。上面一排 加载图像、Canny边缘检测、反转图像、预览图像，获取图像尺寸 在 反转图像 下面；中间 Anima T2T、保存图像；左下 蓝图 和它下面的 预览图像、三个 浮点数、分辨率选择器、创建列表；右边 图像对比。左边「工作流」面板开着"
  - id: l6-panel-closed
    src: ../../assets/figures/l6-panel-closed.webp
    caption: "整幅画布：「工作流」面板已收起，画布从左边图标栏旁边开始，所有节点整个露出来"
  - id: l6-tab-l6
    src: ../../assets/figures/l6-tab-l6.webp
    caption: "顶栏：多出一个叫 L6 的标签页（框出），L5 的标签页还在；L6 上是同样 15 个节点"
  - id: l6-box-select
    src: ../../assets/figures/l6-box-select.webp
    caption: "整幅画布：按住 Ctrl 从 Canny边缘检测 左上方的空白处拖到 获取图像尺寸 的右下角之后，Canny边缘检测、反转图像、预览图像、获取图像尺寸 四个带白边，外面一圈虚线框，虚线框上方浮出选区工具栏；右侧面板标题「选中了 4 个节点」；加载图像、Anima T2T 没被圈到"
  - id: l6-row-deleted
    src: ../../assets/figures/l6-row-deleted.webp
    caption: "Anima T2T 近景：上面一排删掉之后，它左边的 width、height 两个圆点空着、显示 1024（灰点）；image 圆点还接着一条线，换成从 加载图像 直接来的（蓝线从左上角的 加载图像 过来）"
  - id: l6-box-select-bottom
    src: ../../assets/figures/l6-box-select-bottom.webp
    caption: "整幅画布：按住 Ctrl 从蓝图左上方、加载图像 下面那一条空白处拖到最下面那个 浮点数 的右下角之后，蓝图、它下面的 预览图像、三个 浮点数、分辨率选择器 六个带白边，外面一圈虚线框；右侧面板「选中了 6 个节点」；加载图像、创建列表、Anima T2T 没被圈到"
  - id: l6-pile-deleted
    src: ../../assets/figures/l6-pile-deleted.webp
    caption: "整幅画布：左下一堆删掉之后。蓝图、预览图像、三个 浮点数、分辨率选择器 没了，图像对比 的 image_a 直接接到了 加载图像 上（蓝线从左上角绕过去）；创建列表 还在"
  - id: l6-canvas-cleaned
    src: ../../assets/figures/l6-canvas-cleaned.webp
    caption: "整幅画布：三次删完的样子。画布上只剩 加载图像、Anima T2T、保存图像、图像对比 四个节点；加载图像 的 图像 连着 Anima T2T 的 image 和 图像对比 的 image_a，Anima T2T 的 图像 连着 保存图像 和 图像对比 的 image_b；Anima T2T 的 width / height 空着"
  - id: l6-subgraph-inside
    src: ../../assets/figures/l6-subgraph-inside.webp
    caption: "进了子图：顶栏多出一条面包屑 L6 / Anima T2T，画布上是子图里面的 19 个节点。左边一列 UNet加载器、加载CLIP、加载VAE，中间 Positive、Negative，右边一列 切换，应用 Anima LLLite 和 加载模型补丁 在 切换 旁边，K采样器 在它们下面，VAE解码 再往右；最左边是输入括号，width、height 那十二条线从那里进来"
  - id: l6-patch-inpainting
    src: ../../assets/figures/l6-patch-inpainting.webp
    caption: "加载模型补丁 近景：名称 一栏已改成 anima-lllite-inpainting-v2.safetensors（框出）；下拉里三项 anima-lllite-any-test-like-v2.safetensors、anima-lllite-depth-1.safetensors、anima-lllite-inpainting-v2.safetensors"
  - id: l6-expose-mask
    src: ../../assets/figures/l6-expose-mask.webp
    caption: "子图里的输入括号近景：应用 Anima LLLite 的「掩码」圆点拖到括号最下面的灰点上松手之后，括号里多出一行 mask（在 strength 下面），一条线连到 应用 Anima LLLite 的 掩码；灰点下移到 mask 下面"
  - id: l6-latent-unplugged
    src: ../../assets/figures/l6-latent-unplugged.webp
    caption: "按住 Ctrl 和 Alt 点过 K采样器 的「Latent图像」圆点之后：从 空Latent图像 过来的那条线没了，Latent图像 圆点空着；空Latent图像 留在原处，右边的 Latent 圆点也空着"
  - id: l6-expose-latent
    src: ../../assets/figures/l6-expose-latent.webp
    caption: "子图里的输入括号近景：K采样器 的「Latent图像」圆点拖到括号最下面的灰点上松手之后，括号里又多出一行 latent_image（在 mask 下面），一条线连到 K采样器 的 Latent图像；灰点再下移一行"
  - id: l6-canvas-ports
    src: ../../assets/figures/l6-canvas-ports.webp
    caption: "整幅画布：点面包屑上的 L6 回到外面。Anima T2T 左上角多了 mask 和 latent_image 两个口，和 04-01 露的 image 一起排在 width 上面（image 接着 加载图像，mask 和 latent_image 还空着），下面照旧 width、height、text、……、value 开关、strength"
  - id: l6-maskeditor-open
    src: ../../assets/figures/l6-maskeditor-open.webp
    caption: "遮罩编辑器：全屏弹层，中间是加载图像 那张图（左下角写着 100% 1024x1024）；顶上 撤回 / 重做 / 反转 / 清除；右上 保存 / 取消；左边一竖排五个工具图标，最上面带白底的 画笔 就是默认选中的，下面是 彩色画笔 / 橡皮 / 油漆桶 / 按颜色选择；右边「笔刷设置」：笔刷形状、色彩选取、厚度 10、不透明度 0.7、硬度 1、间距 10"
  - id: l6-maskeditor-brush
    src: ../../assets/figures/l6-maskeditor-brush.webp
    caption: "笔刷设置 近景：「厚度」的数字框已改成 100（框出），下面的滑块跟着走到右边"
  - id: l6-maskeditor-painted
    src: ../../assets/figures/l6-maskeditor-painted.webp
    caption: "遮罩编辑器：在脸上来回涂过之后，涂到的地方盖着一层暗色（眼睛、嘴、脸颊都盖住了，比脸大一圈）；鼠标下面是一个圆圈（画笔的大小）"
  - id: l6-maskeditor-saved
    src: ../../assets/figures/l6-maskeditor-saved.webp
    caption: "点「保存」之后回到画布：遮罩编辑器关了；加载图像 的 图像 一栏换成了 clipspace 开头的文件名，一栏太窄只露出 clipspace-pa… 几个字母（框出），预览里脸那一块是黑的；右边 遮罩 圆点就是刚才涂的这张"
  - id: l6-search-growmask
    src: ../../assets/figures/l6-search-growmask.webp
    caption: "加节点搜索框：输入 GrowMask 之后第一条 扩展遮罩（框出），第二条 裁剪遮罩"
  - id: l6-growmask-placed
    src: ../../assets/figures/l6-growmask-placed.webp
    caption: "放到 加载图像 下面的 扩展遮罩：左边一个 掩码 圆点，中间一栏 扩展 0，下面一行「显示高级输入」，右边一个 掩码 圆点"
  - id: l6-link-growmask
    src: ../../assets/figures/l6-link-growmask.webp
    caption: "加载图像 右边的「遮罩」圆点（编号 1）连到 扩展遮罩 左边的「掩码」圆点（编号 2）"
  - id: l6-growmask-8
    src: ../../assets/figures/l6-growmask-8.webp
    caption: "扩展遮罩 近景：「扩展」已改成 8（框出）"
  - id: l6-search-maskpreview
    src: ../../assets/figures/l6-search-maskpreview.webp
    caption: "加节点搜索框：输入 MaskPreview 之后第一条 预览遮罩（框出）；后面是 Impact Pack 的 SEGS 预览、SAM3 跟踪预览"
  - id: l6-maskpreview-placed
    src: ../../assets/figures/l6-maskpreview-placed.webp
    caption: "放到 扩展遮罩 右边的 预览遮罩：一个小节点，左边 遮罩 圆点，右边 mask 圆点，中间空着"
  - id: l6-link-maskpreview
    src: ../../assets/figures/l6-link-maskpreview.webp
    caption: "扩展遮罩 右边的「掩码」圆点（编号 1）连到 预览遮罩 左边的「遮罩」圆点（编号 2）"
  - id: l6-search-vaeencode
    src: ../../assets/figures/l6-search-vaeencode.webp
    caption: "加节点搜索框：输入 VAEEncodeForInpaint 之后只有一条，VAE编码（局部重绘）（框出）"
  - id: l6-vaeencode-placed
    src: ../../assets/figures/l6-vaeencode-placed.webp
    caption: "放到 扩展遮罩 下面的 VAE编码（局部重绘）：左边 像素、vae、遮罩 三个圆点，中间一栏 扩展遮罩 6，右边 Latent 圆点"
  - id: l6-link-pixels
    src: ../../assets/figures/l6-link-pixels.webp
    caption: "加载图像 右边的「图像」圆点（编号 1）再拖一条，连到 VAE编码（局部重绘） 左边的「像素」圆点（编号 2）；它的 图像 上原来去 Anima T2T、图像对比 的两条线还在"
  - id: l6-search-vaeloader
    src: ../../assets/figures/l6-search-vaeloader.webp
    caption: "加节点搜索框：输入 VAELoader 之后第一条 加载VAE（框出），后面是 LTXV音频VAE加载器 等"
  - id: l6-vaeloader-placed
    src: ../../assets/figures/l6-vaeloader-placed.webp
    caption: "放到 VAE编码（局部重绘） 下面的 加载VAE：一栏 vae名称，已经是 qwen_image_vae.safetensors（目录里只有这一个 VAE），右边 VAE 圆点"
  - id: l6-link-vae
    src: ../../assets/figures/l6-link-vae.webp
    caption: "加载VAE 右边的「VAE」圆点（编号 1）连到 VAE编码（局部重绘） 左边的「vae」圆点（编号 2）"
  - id: l6-link-mask-vae
    src: ../../assets/figures/l6-link-mask-vae.webp
    caption: "扩展遮罩 右边的「掩码」圆点（编号 1）再拖一条，连到 VAE编码（局部重绘） 左边的「遮罩」圆点（编号 2）；它的 掩码 上去 预览遮罩 的那条还在"
  - id: l6-grow-6
    src: ../../assets/figures/l6-grow-6.webp
    caption: "VAE编码（局部重绘） 近景：「扩展遮罩」一栏是 6（默认，框出），不动"
  - id: l6-link-latent-b
    src: ../../assets/figures/l6-link-latent-b.webp
    caption: "VAE编码（局部重绘） 右边的「Latent」圆点（编号 1）连到 Anima T2T 顶上的 latent_image 圆点（编号 2）"
  - id: l6-link-mask-t2t
    src: ../../assets/figures/l6-link-mask-t2t.webp
    caption: "扩展遮罩 右边的「掩码」圆点（编号 1）再拖一条，连到 Anima T2T 顶上的 mask 圆点（编号 2）；它的 掩码 上现在三条线"
  - id: l6-image-already
    src: ../../assets/figures/l6-image-already.webp
    caption: "Anima T2T 近景：顶上三个口 image、mask、latent_image 都接着线（image 那条从 加载图像 直接来，是第 5 步删那一排时 ComfyUI 接上的），width / height 空着"
  - id: l6-prompt-b
    src: ../../assets/figures/l6-prompt-b.webp
    caption: "Anima T2T 近景：text 框里换成 1girl, long black hair, amber eyes, smile, open mouth, blush, looking at viewer；text_1 还是负向模板"
  - id: l6-prefix-face
    src: ../../assets/figures/l6-prefix-face.webp
    caption: "保存图像 近景：文件名前缀 已改成 Anima/L6_face（框出）"
  - id: l6-canvas-route-b
    src: ../../assets/figures/l6-canvas-route-b.webp
    caption: "整幅画布：路线 B 接完的样子。加载图像 在左上，遮罩 连到它下面的 扩展遮罩（扩展 8），扩展遮罩 的 掩码 分三路去 预览遮罩、VAE编码（局部重绘） 的 遮罩 和 Anima T2T 的 mask；加载图像 的 图像 分三路去 Anima T2T 的 image、图像对比 的 image_a 和 VAE编码（局部重绘） 的 像素；加载VAE 在最下面；VAE编码（局部重绘） 的 Latent 连着 Anima T2T 的 latent_image；保存图像 的前缀是 Anima/L6_face"
  - id: l6-running-b
    src: ../../assets/figures/l6-running-b.webp
    caption: "运行中：「运行」旁边的 × 是红色（取消），「1 个活动任务」；Anima T2T 带绿框、顶上一条蓝色细进度条"
  - id: l6-mask-preview
    src: ../../assets/figures/l6-mask-preview.webp
    caption: "预览遮罩 近景：运行之后里面出一张黑底白脸的图，白 = 要重画；白色那一块比涂的时候又大了 8 像素（扩展遮罩 往外扩的）"
  - id: l6-b-before
    src: ../../assets/figures/l6-b-before.webp
    caption: "路线 B 换表情：原图与涂好的遮罩（扩展遮罩 8，白 = 重绘区）。学习者在 预览遮罩 里看到的是右边那格，这张是拼好的样子"
    group: 换表情
  - id: l6-b-after
    src: ../../assets/figures/l6-b-after.webp
    caption: "路线 B 换表情：重绘后，嘴张开笑了，眼睛还是琥珀色，头发、衣服、背景没变；没涂的地方看不出变化"
    group: 换表情
  - id: l6-compare-b
    src: ../../assets/figures/l6-compare-b.webp
    caption: "图像对比 近景：两张图叠着，中间一条细竖线跟着鼠标走。左边是 加载图像 现在载入的那张（脸那一块是黑的，涂过的记号），右边是成图；竖线挪到头发、衣服、背景上，两边一样"
  - id: l6-search-painter
    src: ../../assets/figures/l6-search-painter.webp
    caption: "加节点搜索框：输入 Painter 之后第一条就叫 Painter（框出，后面标着 舒适 图像）"
  - id: l6-painter-added
    src: ../../assets/figures/l6-painter-added.webp
    caption: "放到 加载图像 左边的 Painter：一个 450 宽的大节点，上面一块 512 × 512 的黑色画布，下面 工具 画笔 / 橡皮擦、光标大小 20（滑块）、取色器 #ffffff、硬度 100%、宽度 512、高度 512、背景 #000000、清除；左边一个 图像 输入圆点，右边 图像、遮罩 两个输出圆点"
  - id: l6-link-painter-image
    src: ../../assets/figures/l6-link-painter-image.webp
    caption: "加载图像 右边的「图像」圆点（编号 1）再拖一条，连到 Painter 左边的「图像」圆点（编号 2）；Painter 的画布还是黑的，运行以后才看得到底图"
  - id: l6-painter-cursor
    src: ../../assets/figures/l6-painter-cursor.webp
    caption: "Painter 近景：「光标大小」的滑块已拖到右边，数字从 20 变成 100 左右（框出）"
  - id: l6-painter-painted
    src: ../../assets/figures/l6-painter-painted.webp
    caption: "Painter 近景：用画笔在画布左上角来回涂过之后，那一块涂满了白色笔迹（樱花后面那块），鼠标下面是一个圆圈（画笔的大小）"
  - id: l6-a-before
    src: ../../assets/figures/l6-a-before.webp
    caption: "路线 A 加物件：原图与 Painter 的 图像（底图加笔迹）。左上角白色的一块是涂的重绘区，在樱花后面；脸那一块也是白的，因为底图是遮罩编辑器存出来的那张（涂过的地方透明，这里显示成白），路线 A 整张图重新生成，不碍事"
    group: 加物件
  - id: l6-painter-stored
    src: ../../assets/figures/l6-painter-stored.webp
    caption: "在空白处点一下之后：画布上的笔迹还在，看不出别的变化（节点涂完本来就没选着；笔迹要到点「运行」时才存成 input 文件夹里 painter 开头的文件）"
  - id: l6-painter-image-t2t
    src: ../../assets/figures/l6-painter-image-t2t.webp
    caption: "把 Painter 右边的「图像」圆点（编号 1）拖到 Anima T2T 顶上接着线的 image 圆点上松手（编号 2）：image 的线换成从 Painter 来的，加载图像 那条没了"
  - id: l6-painter-mask-t2t
    src: ../../assets/figures/l6-painter-mask-t2t.webp
    caption: "把 Painter 右边的「遮罩」圆点（编号 1）拖到 Anima T2T 顶上接着线的 mask 圆点上松手（编号 2）：mask 的线换成从 Painter 来的，扩展遮罩 那条没了"
  - id: l6-painter-mask-preview
    src: ../../assets/figures/l6-painter-mask-preview.webp
    caption: "把 Painter 右边的「遮罩」圆点（编号 1）再拖一条，拖到 预览遮罩 左边接着线的「遮罩」圆点上松手（编号 2）：预览遮罩 的线换成从 Painter 来的"
  - id: l6-search-emptylatent
    src: ../../assets/figures/l6-search-emptylatent.webp
    caption: "加节点搜索框：输入 EmptyLatentImage 之后第一条 空Latent图像（框出）"
  - id: l6-emptylatent-placed
    src: ../../assets/figures/l6-emptylatent-placed.webp
    caption: "放到 预览遮罩 下面的 空Latent图像：三栏 宽度 1024、高度 1024、批量大小 1，右边 Latent 圆点"
  - id: l6-search-getsize
    src: ../../assets/figures/l6-search-getsize.webp
    caption: "加节点搜索框：输入 GetImageSize 之后只有一条，获取图像尺寸（框出）"
  - id: l6-getsize-placed
    src: ../../assets/figures/l6-getsize-placed.webp
    caption: "放到 空Latent图像 下面的 获取图像尺寸：左边 图像 圆点，右边 宽度、高度、批处理大小 三个圆点"
  - id: l6-link-getsize
    src: ../../assets/figures/l6-link-getsize.webp
    caption: "加载图像 右边的「图像」圆点（编号 1）再拖一条，连到 获取图像尺寸 左边的「图像」圆点（编号 2）"
  - id: l6-width-input
    src: ../../assets/figures/l6-width-input.webp
    caption: "把 获取图像尺寸 右边的「宽度」圆点（编号 1）拖到 空Latent图像 的「宽度」数字框上松手（编号 2）：数字框变成了一个输入圆点，一条线从 获取图像尺寸 连过来，那一行只剩「宽度」两个字"
  - id: l6-height-input
    src: ../../assets/figures/l6-height-input.webp
    caption: "把「高度」圆点也拖到「高度」数字框上松手（编号 1 → 2）：高度 那一行也只剩两个字和一个输入圆点"
  - id: l6-link-latent-a
    src: ../../assets/figures/l6-link-latent-a.webp
    caption: "把 空Latent图像 右边的「Latent」圆点（编号 1）拖到 Anima T2T 顶上接着线的 latent_image 圆点上松手（编号 2）：latent_image 的线换成从 空Latent图像 来的，VAE编码（局部重绘） 那条没了"
  - id: l6-switch-turbo
    src: ../../assets/figures/l6-switch-turbo.webp
    caption: "Anima T2T 近景：value 那一栏的开关点成了开（框出，lora_name 下面、strength 上面）；text 框还在原处"
  - id: l6-prompt-a
    src: ../../assets/figures/l6-prompt-a.webp
    caption: "Anima T2T 近景：text 框里换成模板 A 全文再加一句 a red paper umbrella"
  - id: l6-strength-065
    src: ../../assets/figures/l6-strength-065.webp
    caption: "Anima T2T 近景：最下面 strength 一栏已改成 0.65（框出）"
  - id: l6-prefix-umbrella
    src: ../../assets/figures/l6-prefix-umbrella.webp
    caption: "保存图像 近景：文件名前缀 已改成 Anima/L6_umbrella（框出）"
  - id: l6-canvas-route-a
    src: ../../assets/figures/l6-canvas-route-a.webp
    caption: "整幅画布：路线 A 接完的样子。Painter 在最左边，底图从 加载图像 来，图像 接 Anima T2T 的 image，遮罩 分两路去 Anima T2T 的 mask 和 预览遮罩；预览遮罩 下面 空Latent图像 和 获取图像尺寸 一上一下，获取图像尺寸 的 宽度 / 高度 接 空Latent图像 的两个圆点，空Latent图像 的 Latent 接 Anima T2T 的 latent_image；扩展遮罩、VAE编码（局部重绘）、加载VAE 还在，但没接到 Anima T2T 上；Anima T2T 的开关开着、strength 0.65；保存图像 的前缀是 Anima/L6_umbrella"
  - id: l6-running-a
    src: ../../assets/figures/l6-running-a.webp
    caption: "运行中：「1 个活动任务」，进度条在 Anima T2T 上；Turbo 只有 8 步，几秒就完"
  - id: l6-mask-umbrella
    src: ../../assets/figures/l6-mask-umbrella.webp
    caption: "预览遮罩 近景：运行之后里面换成左上角一块白（Painter 涂的那块），其它地方是黑的"
  - id: l6-a-after
    src: ../../assets/figures/l6-a-after.webp
    caption: "路线 A 加物件：成图，左上角的樱花后面多了一把红纸伞；整张图都是重新生成的，没涂的地方细节和原图略有不同"
    group: 加物件
  - id: l6-compare-a
    src: ../../assets/figures/l6-compare-a.webp
    caption: "图像对比 近景：竖线挪到没涂的地方（头发、衣服、背景），左边原图、右边成图的细节和颜色也看得出不同"
  - id: l6-lab-log
    src: ../../assets/figures/l6-lab-log.webp
    caption: "实验记录本：「生成扫描」其它变量 两行（一个实验 ID），目的 写 重绘，分辨率 1024，文件名或目录 Anima/L6_face ~ L6_umbrella，结论 一列手写（嘴张开、眼睛没变、没涂的看不出变化 / 出伞、整图重画）"
  - id: l6-baseline
    src: ../../assets/figures/l6-baseline.webp
    caption: "实验记录本最下面的「今日基线」表：新的一行 模型 / LoRA base-v1.0、euler / simple、cfg 4、steps 30、denoise 1，复盘 一栏写着 LLLite inpainting-v2 那一句；检查结果没有蓝色提醒"
transfers: true
sources:
  - badge: 官方
    url: https://github.com/Comfy-Org/workflow_templates/blob/main/templates/image_anima_lllite_image_inpainting.json
    note: "官方 Inpainting 模板：LoadImage → Painter.image；Painter.IMAGE / MASK → 子图 image / mask；Turbo 默认开；示例提示词只有 girl with red eyes"
  - badge: 官方
    url: https://huggingface.co/kohya-ss/Anima-LLLite
    note: "kohya：建议 img2img 时配合 mask 使用，否则颜色会略有偏移"
  - badge: 源码
    url: https://github.com/comfyanonymous/ComfyUI/blob/master/comfy/ldm/anima/lllite.py
    note: "inpainting 权重为 4 通道：mask 最近邻缩放并在 0.5 处二值化；遮罩内原图涂黑"
  - badge: 源码
    url: https://github.com/comfyanonymous/ComfyUI/blob/master/nodes.py
    note: "VAEEncodeForInpaint.grow_mask_by 默认 6"
  - badge: 官方
    url: https://docs.comfy.org/zh/interface/maskeditor
    note: 遮罩编辑器：画笔 / 橡皮 / 油漆桶 / 按颜色选择 / 反转
verified: 2026-12-07
---

脸崩、手崩、想换个表情、想加一把伞，都只需要重画一小块，其余不动。Anima 有两条重绘路线。路线 A 是官方 Inpainting 模板的做法，从纯噪声重新生成整张图，没涂的地方靠控制图照抄；路线 B 在原图的 latent 上重绘，没涂的地方原样保留。这一课在 L5 上另存一份，两条路线各做一次：用遮罩编辑器给 L0 那张图换一个表情，用 Painter 在樱花后面加一把红纸伞。

## 另存一份来重绘

重绘也是在 04-01 的 L5 上接着做的。先另存一份，把 04-01 留下的控制图那一套清掉。

#### 第 1 步 点侧栏的「工作流」，点 L5

点侧栏的「工作流」，在列表里点 L5。

你会看到：画布上是 04-01 存下时的样子（56%）。上面一排 加载图像、Canny边缘检测、反转图像、预览图像，获取图像尺寸 在 反转图像 下面；中间 Anima T2T、保存图像；左下是蓝图和它下面的 预览图像、三个 浮点数、分辨率选择器、创建列表；右边 图像对比。标签页叫 L5，左边「工作流」面板开着。

不对的话：列表里没有 L5。04-01 课尾没按 `Ctrl+S`，回 04-01 第 84 步存了再来。

![l6-canvas-opened](figure:l6-canvas-opened)

#### 第 2 步 点「工作流」面板右上角的 ×，把面板收起来

点左侧「工作流」面板右上角的 ×。

你会看到：面板收起来，画布从左边图标栏旁边开始，所有节点整个露出来。

![l6-panel-closed](figure:l6-panel-closed)

一会儿要框选上面一排，面板开着会把 加载图像 压住。

#### 第 3 步 在 L5 的标签页上点右键，点「另存为」，输入 `L6`

把鼠标放到顶栏 L5 那张标签页上，点右键，点「另存为」。输入框里预填着 L5 且已经全选，输入 `L6`，点「确认」。

你会看到：多出一个叫 L6 的标签页，L5 的标签页还在。

不对的话：按了 `Ctrl+S`，什么都没弹。存过的工作流上 `Ctrl+S` 是直接存回 L5。回到标签页上点右键，用「另存为」再来一次。

![l6-tab-l6](figure:l6-tab-l6)

和 04-01 从 T2T 另存 L5 是同一个做法：L5 留着是 04-01 的成品，这一课的东西全做在 L6 上。

#### 第 4 步 按住 `Ctrl`，从 Canny边缘检测 左上方的空白处拖到 获取图像尺寸 的右下角

按住 `Ctrl`，在 Canny边缘检测 左上方的空白处按住左键，拖到 获取图像尺寸 的右下方、预览图像 正下方那块空白的右下角，松手。

你会看到：Canny边缘检测、反转图像、预览图像、获取图像尺寸 四个节点带白边，外面一圈虚线框，虚线框上方浮出一条工具栏；右侧面板标题写着「选中了 4 个节点」。

不对的话：画布动了，一个节点都没选中。没按 `Ctrl`，空白处拖动是挪画布。按 `Ctrl+Z` 退回，按住 `Ctrl` 重拖。

不对的话：加载图像 或 Anima T2T 也带了白边。框到它们了。按 `Ctrl+Z` 退回，起点往右挪一点、终点往上挪一点，框只在 加载图像 右边、Anima T2T 上面。

![l6-box-select](figure:l6-box-select)

这叫框选：按住 `Ctrl` 在空白处拖出一个框，框碰到的节点都算选中（01-02 记过不带 `Ctrl` 拖是挪画布）。框的底边要拖到 获取图像尺寸 的下面才圈得到它，又不能碰到下面 Anima T2T 的标题栏。

#### 第 5 步 按 `Delete`

按 `Delete`。

你会看到：那一排四个节点没了。Anima T2T 的 width、height 两个圆点空了，变成灰点、旁边显示 1024。它的 image 圆点还接着一条线，只是换成从 加载图像 直接来的。

![l6-row-deleted](figure:l6-row-deleted)

ComfyUI 删节点时会把被删节点两头的线接起来（03-04 第 95 步删 图像表格 时见过）：原来 加载图像 经 Canny边缘检测、反转图像 才到 image，现在缩成 加载图像 直连 image。width / height 的上游一起删了，线就真的没了，这一课用不到它们。

#### 第 6 步 按住 `Ctrl`，从蓝图的左上方拖到最下面那个 浮点数 的右下角

按住 `Ctrl`，在蓝图的左上方、加载图像 的下面那一条空白处按住左键，拖到最下面那个 浮点数 的右下角，松手。

你会看到：蓝图、它下面的 预览图像、三个 浮点数、分辨率选择器 六个节点带白边，右侧面板写着「选中了 6 个节点」。

不对的话：加载图像 也带了白边。起点太高。加载图像 的下沿和蓝图的标题栏之间只有窄窄一条空白，起点按在这一条里。

不对的话：创建列表 也带了白边。终点往左挪一点，别碰到它。

![l6-box-select-bottom](figure:l6-box-select-bottom)

#### 第 7 步 按 `Delete`

按 `Delete`。

你会看到：左下那一堆没了。图像对比 的 image_a 不再从蓝图来，也直接接到了 加载图像 上。

![l6-pile-deleted](figure:l6-pile-deleted)

#### 第 8 步 点一下 创建列表 的标题栏，按 `Delete`

点一下 创建列表 的标题栏，按 `Delete`。

你会看到：画布上只剩 加载图像、Anima T2T、保存图像、图像对比 四个节点。加载图像 的 图像 连着 Anima T2T 的 image 和 图像对比 的 image_a；Anima T2T 的 图像 连着 保存图像 和 图像对比 的 image_b；Anima T2T 的 width / height 空着。

![l6-canvas-cleaned](figure:l6-canvas-cleaned)

获取图像尺寸 这一课还要用，到路线 A 那一段再加回来。

## 换补丁、露两个口

重绘用的 LLLite 权重和上一课的不一样，子图里的两个口也要多露两个。进子图去改。

#### 第 9 步 点 Anima T2T 底部的「进入子图」

点 Anima T2T 最底下那栏的「进入子图」。

你会看到：顶栏多出一条面包屑，写着 L6 / Anima T2T。画布上是子图里面的 19 个节点，应用 Anima LLLite 和 加载模型补丁 还在 切换 旁边。

![l6-subgraph-inside](figure:l6-subgraph-inside)

#### 第 10 步 点 加载模型补丁 的 名称 下拉，选 `anima-lllite-inpainting-v2.safetensors`

点 加载模型补丁 的 名称 下拉框，选 `anima-lllite-inpainting-v2.safetensors`。

你会看到：名称 一栏显示 anima-lllite-inpainting-v2.safetensors。

不对的话：下拉里没有这个文件。它没放进 `models\model_patches\`。放好按 `R` 再点开。

![l6-patch-inpainting](figure:l6-patch-inpainting)

inpainting-v2 是 LLLite 的第三种权重，吃的不是线稿和深度图，是“原图加一张遮罩”：遮罩里涂白的地方模型重新画，没涂的地方照抄原图。它把涂白的地方先涂黑再给模型看，所以你涂的是什么颜色不重要，模型只看“哪里涂了”。

#### 第 11 步 把 应用 Anima LLLite 的 掩码 圆点拖到左边输入括号最下面的灰点上

从 应用 Anima LLLite 左边的「掩码」圆点按住左键，拖到画布最左边输入括号最下面的灰色小圆点上松手。

你会看到：括号里多出一行 mask，在 strength 下面；一条线从括号连到 应用 Anima LLLite 的 掩码；灰点下移到 mask 下面。

不对的话：松手在空白处，弹出了搜索框。没对准灰点。按一下 `Esc` 关掉搜索框，从 掩码 圆点重拖。`Esc` 只按一下，按多了会退出子图。

![l6-expose-mask](figure:l6-expose-mask)

04-01 露 image 口是同一个动作。露出来的口叫 mask，重绘的两条路线都要从外面把遮罩接到它上。

#### 第 12 步 按住 `Ctrl` 和 `Alt`，点一下 K采样器 的 Latent图像 圆点

按住 `Ctrl` 和 `Alt`，点一下 K采样器 左边的「Latent图像」输入圆点。

你会看到：从 空Latent图像 过来的那条线没了，Latent图像 圆点空着。空Latent图像 留在原处，右边的 Latent 圆点也空着。

![l6-latent-unplugged](figure:l6-latent-unplugged)

**接着线的输入圆点直接拖拖不动，要先断开**。Latent图像 这个口原来接着 空Latent图像，把它拖到括号上不会有反应；Ctrl 加 Alt 点一下是断开一条线的快捷办法。空Latent图像 留在里面不接，不碍事。

#### 第 13 步 把 K采样器 的 Latent图像 圆点拖到输入括号最下面的灰点上

从 K采样器 左边的「Latent图像」圆点按住左键，拖到输入括号最下面的灰色小圆点上松手。

你会看到：括号里又多出一行 latent_image，在 mask 下面；一条线从括号连到 K采样器 的 Latent图像；灰点再下移一行。

![l6-expose-latent](figure:l6-expose-latent)

口的名字取输入的名字，叫 latent_image，不叫 latent。

#### 第 14 步 点面包屑上的 L6，回到外面

点顶栏面包屑上的 L6。

你会看到：面包屑没了，画布上还是四个节点。Anima T2T 左上角多了 mask 和 latent_image 两个口，和 image 一起排在 width 上面；image 接着 加载图像，mask 和 latent_image 还空着。

![l6-canvas-ports](figure:l6-canvas-ports)

子图里的 K采样器 现在从外面拿 latent、应用 Anima LLLite 从外面拿遮罩。重绘的两条路线，都是在外面往这三个口上接东西。

## 路线 B 换表情

先做路线 B：在原图的 latent 上重绘，没涂的地方原样保留。遮罩在 加载图像 上涂，中间过 扩展遮罩、预览遮罩，再由 VAE编码（局部重绘） 编成 latent。新节点都摆在 加载图像 下面。

#### 第 15 步 在 加载图像 上点右键，点「用遮罩编辑器打开」

在 加载图像 上点右键。菜单很长，往下找到「用遮罩编辑器打开」，点它。

你会看到：弹出全屏的遮罩编辑器。中间是加载图像 那张图；顶上 撤回 / 重做 / 反转 / 清除，右上 保存 / 取消；左边一竖排五个工具图标，最上面带白底的 画笔 就是默认选中的，下面是 彩色画笔、橡皮、油漆桶、按颜色选择；右边「笔刷设置」。

不对的话：菜单里找不到这一项。它排在菜单最下面，窗口不够高时看不见。鼠标放到菜单上，滚轮向下滚一下再点。

![l6-maskeditor-open](figure:l6-maskeditor-open)

遮罩编辑器是在原图上精涂一张黑白遮罩的工具：白 = 要重画，黑 = 照抄。涂完的遮罩从 加载图像 的 遮罩 圆点出去。

#### 第 16 步 把 厚度 改成 100

点「笔刷设置」里 厚度 的数字框，`Ctrl+A`，输入 `100`，回车。

你会看到：厚度 一栏显示 100，下面的滑块跟着走到右边。

![l6-maskeditor-brush](figure:l6-maskeditor-brush)

厚度 是画笔的大小，默认 10 只有几像素宽，涂一张脸要涂半天。调到 100，画出来是一道一寸宽的刷子。

#### 第 17 步 在脸上按住左键来回涂，比脸大一圈

把鼠标放到脸上，按住左键来回涂，眼睛、嘴、脸颊都涂到，涂的范围比脸大一圈。

你会看到：涂过的地方盖了一层半透明的暗色；鼠标下面是一个圆圈，就是画笔的大小。

不对的话：涂到脸外面去了。点顶上的 撤回，或者换左边的 橡皮 擦掉。

![l6-maskeditor-painted](figure:l6-maskeditor-painted)

涂大一圈是因为后面 扩展遮罩 还要往外扩几像素，LLLite 又把遮罩在 0.5 处二值化，边上软的那一圈等于没有。范围留足，重绘区和周围才接得上。

#### 第 18 步 点「保存」

点右上的「保存」。

你会看到：编辑器关了，回到画布。加载图像 的 图像 一栏换成了 clipspace 开头的文件名（一栏太窄，只露出 clipspace-pa… 几个字母），预览里脸那一块是黑的；右边 遮罩 圆点还是那个圆点。

![l6-maskeditor-saved](figure:l6-maskeditor-saved)

遮罩编辑器把涂过的结果另存成 input 文件夹里的一张图（clipspace 开头的那几个文件），涂过的地方透明，加载图像 改成载入它。它的 遮罩 圆点现在就是涂的这张；图像 圆点的像素和原来一模一样。原图 L0_00001_.png 没动。

#### 第 19 步 在 加载图像 下面双击，输入 `GrowMask`，回车

在 加载图像 下面的空白处双击，输入 `GrowMask`，回车。

你会看到：搜索框里第一条 扩展遮罩，第二条 裁剪遮罩。回车后节点跟着鼠标走。

![l6-search-growmask](figure:l6-search-growmask)

#### 第 20 步 把 扩展遮罩 放到 加载图像 的下面，点一下

把 扩展遮罩 放到 加载图像 的正下方、Anima T2T 的左边，点一下。

你会看到：左边一个 掩码 圆点，中间一栏 扩展 0，下面一行「显示高级输入」，右边一个 掩码 圆点。

![l6-growmask-placed](figure:l6-growmask-placed)

扩展遮罩 把遮罩往外扩几像素，让重绘区和周围的接缝藏起来。应用 Anima LLLite 接的要是扩过之后的遮罩：LLLite 在 0.5 处二值化，软边等于没有，所以先扩一圈再给它。

#### 第 21 步 把 加载图像 的 遮罩 连到 扩展遮罩 的 掩码

从 加载图像 右边的「遮罩」圆点按住左键，拖到 扩展遮罩 左边的「掩码」圆点上松手。

你会看到：线连上了。

![l6-link-growmask](figure:l6-link-growmask)

#### 第 22 步 把 扩展遮罩 的 扩展 改成 8

点 扩展遮罩 的 扩展 数字框，`Ctrl+A`，输入 `8`，回车。

你会看到：框里显示 8。

![l6-growmask-8](figure:l6-growmask-8)

#### 第 23 步 在 扩展遮罩 右边双击，输入 `MaskPreview`，回车

在 扩展遮罩 右边的空白处双击，输入 `MaskPreview`，回车。

你会看到：搜索框里第一条 预览遮罩。回车后节点跟着鼠标走。

![l6-search-maskpreview](figure:l6-search-maskpreview)

#### 第 24 步 把 预览遮罩 放到 扩展遮罩 的右边，点一下

把 预览遮罩 放到 扩展遮罩 的右边、Anima T2T 的左上，点一下。

你会看到：一个小节点，左边 遮罩 圆点，右边 mask 圆点，中间空着。

![l6-maskpreview-placed](figure:l6-maskpreview-placed)

预览遮罩 只看不存：运行以后遮罩显示在节点里，白 = 要重画。它右边也有一个输出口，这一课不接。

#### 第 25 步 把 扩展遮罩 的 掩码 连到 预览遮罩 的 遮罩

从 扩展遮罩 右边的「掩码」圆点按住左键，拖到 预览遮罩 左边的「遮罩」圆点上松手。

你会看到：线连上了。预览遮罩 里还没有图，运行以后才出。

![l6-link-maskpreview](figure:l6-link-maskpreview)

#### 第 26 步 在 扩展遮罩 下面双击，输入 `VAEEncodeForInpaint`，回车

在 扩展遮罩 下面的空白处双击，输入 `VAEEncodeForInpaint`，回车。

你会看到：搜索框里只有一条，VAE编码（局部重绘）。回车后节点跟着鼠标走。

![l6-search-vaeencode](figure:l6-search-vaeencode)

#### 第 27 步 把 VAE编码（局部重绘）放到 扩展遮罩 的下面，点一下

把 VAE编码（局部重绘）放到 扩展遮罩 的正下方，点一下。

你会看到：左边 像素、vae、遮罩 三个圆点，中间一栏 扩展遮罩 6，右边 Latent 圆点。

![l6-vaeencode-placed](figure:l6-vaeencode-placed)

VAE编码（局部重绘）和 03-01 的 VAE编码 一样把图变成 latent，多带一张“哪里要重画”的噪波遮罩：采样时只在这一块加噪，没涂的地方原样留着。它那一栏也叫 扩展遮罩，是往外再扩几个像素，默认 6，这一课不动。

#### 第 28 步 把 加载图像 的 图像 连到 像素

从 加载图像 右边的「图像」圆点按住左键，再拖一条出来，拖到 VAE编码（局部重绘） 左边的「像素」圆点上松手。

你会看到：线连上了。加载图像 的 图像 现在接着三处：Anima T2T、图像对比、VAE编码（局部重绘）。

![l6-link-pixels](figure:l6-link-pixels)

#### 第 29 步 在 VAE编码（局部重绘） 下面双击，输入 `VAELoader`，回车

在 VAE编码（局部重绘） 下面的空白处双击，输入 `VAELoader`，回车。

你会看到：搜索框里第一条 加载VAE。回车后节点跟着鼠标走。

![l6-search-vaeloader](figure:l6-search-vaeloader)

#### 第 30 步 把 加载VAE 放到 VAE编码（局部重绘） 的下面，点一下

把 加载VAE 放到 VAE编码（局部重绘） 的正下方，点一下。

你会看到：一栏 vae名称，已经是 qwen_image_vae.safetensors；右边 VAE 圆点。

![l6-vaeloader-placed](figure:l6-vaeloader-placed)

加载VAE 01-01 用过。vae名称 这里不用选：目录里只有 qwen_image_vae.safetensors 这一个 VAE，放下来就是它。

#### 第 31 步 把 加载VAE 的 VAE 连到 vae

从 加载VAE 右边的「VAE」圆点按住左键，拖到 VAE编码（局部重绘） 左边的「vae」圆点上松手。

你会看到：线连上了。

![l6-link-vae](figure:l6-link-vae)

#### 第 32 步 把 扩展遮罩 的 掩码 连到 VAE编码（局部重绘） 的 遮罩

从 扩展遮罩 右边的「掩码」圆点按住左键，再拖一条出来，拖到 VAE编码（局部重绘） 左边的「遮罩」圆点上松手。

你会看到：线连上了。扩展遮罩 的 掩码 上现在两条线。

![l6-link-mask-vae](figure:l6-link-mask-vae)

接的要是 扩展遮罩 扩过的遮罩，不是 加载图像 的 遮罩：噪波遮罩比控制图的遮罩小一圈的话，接缝会有残影。

#### 第 33 步 看一眼 VAE编码（局部重绘） 的 扩展遮罩 是 6

看一眼 VAE编码（局部重绘） 中间那一栏。

你会看到：扩展遮罩 6，默认值，不动。

![l6-grow-6](figure:l6-grow-6)

#### 第 34 步 把 VAE编码（局部重绘） 的 Latent 连到 Anima T2T 的 latent_image

从 VAE编码（局部重绘） 右边的「Latent」圆点按住左键，拖到 Anima T2T 顶上的 latent_image 圆点上松手。

你会看到：线连上了。

![l6-link-latent-b](figure:l6-link-latent-b)

路线 B 的起点是原图的 latent，所以 latent_image 口接 VAE编码（局部重绘），不接子图里那个 空Latent图像。

#### 第 35 步 把 扩展遮罩 的 掩码 连到 Anima T2T 的 mask

从 扩展遮罩 右边的「掩码」圆点按住左键，再拖一条出来，拖到 Anima T2T 顶上的 mask 圆点上松手。

你会看到：线连上了。扩展遮罩 的 掩码 上现在三条线。

![l6-link-mask-t2t](figure:l6-link-mask-t2t)

#### 第 36 步 看一眼 Anima T2T 的 image 口

看一眼 Anima T2T 顶上的三个口。

你会看到：image、mask、latent_image 都接着线，image 那条从 加载图像 直接来；width / height 空着。

![l6-image-already](figure:l6-image-already)

image 口不用再接：第 5 步删那一排时 ComfyUI 已经把 加载图像 接到它上面了，路线 B 正好要原图当控制图。

#### 第 37 步 点 Anima T2T 的 text，`Ctrl+A`，输入带眼睛颜色的表情提示词

点 Anima T2T 的 text 框，`Ctrl+A`，输入 `1girl, long black hair, amber eyes, smile, open mouth, blush, looking at viewer`，回车。

你会看到：text 框里换成了这句，text_1 还是负向模板。

![l6-prompt-b](figure:l6-prompt-b)

**路线 B 的提示词写遮罩里要出现的，加上遮罩里要保留的特征**。要出现的是新表情：smile、open mouth、blush。要保留的是眼睛颜色：amber eyes 不写，重画出来的眼睛就从琥珀变成蓝色。01-03 讲过写了它就会画出来，没写的会被重画。

#### 第 38 步 把 保存图像 的前缀改成 `Anima/L6_face`

点 保存图像 的「文件名前缀」文本框，`Ctrl+A` 全选，输入 `Anima/L6_face`，回车。

你会看到：框里显示 Anima/L6_face。

![l6-prefix-face](figure:l6-prefix-face)

现在画布上是这样：

![l6-canvas-route-b](figure:l6-canvas-route-b)

#### 第 39 步 点「运行」

点顶栏的「运行」。

你会看到：「运行」旁边的 × 变成红色（取消），「0 个活动任务」变成「1 个活动任务」。Anima T2T 带绿框，顶上一条蓝色细进度条。

不对的话：右上角弹「缺少必需输入」，什么都不跑。哪一条线没接上，提示里写着节点名。回到那一步把线接上再运行。

![l6-running-b](figure:l6-running-b)

#### 第 40 步 等 × 变回灰色

等「运行」旁边的 × 变回灰色。30 步一张，半分钟左右。

你会看到：预览遮罩 里出一张黑底白脸的图，白的那一块比涂的时候又大了一圈。保存图像 里出一张图：嘴张开笑了，眼睛还是琥珀色，头发、衣服、背景没变。

不对的话：以为卡住了。看 × 是不是红的、队列浮层里「全部: N%」是不是还在走，在走就没卡。

![l6-mask-preview](figure:l6-mask-preview)

![l6-b-before](figure:l6-b-before)

![l6-b-after](figure:l6-b-after)

预览遮罩 读图：白 = 要重画，是 扩展遮罩 往外扩了 8 像素之后的范围。下面那张是原图和遮罩拼好的样子。

成图读图：路线 B 在原图的 latent 上重绘，噪波遮罩外的地方采样时根本没动。kohya 的说明是 img2img 配合 mask 用颜色才不偏，这条路线色偏最小，日常首选它。代价是构图自由度低一点。

#### 第 41 步 把鼠标放到 图像对比 的图上左右挪

把鼠标放到 图像对比 的图上，左右挪一挪。

你会看到：节点里两张图叠着，中间一条细竖线跟着鼠标走。左边是 加载图像 现在载入的那张，脸那一块是黑的（涂过的记号）；右边是成图。竖线挪到头发、衣服、背景上，两边一样。

不对的话：一拖节点跟着走了。滑块不用拖，鼠标放上去它就跟着走。按 `Ctrl+Z` 退回。

![l6-compare-b](figure:l6-compare-b)

**没涂的地方看不出变化，不是像素没变**。VAE 来回编解码一次，没涂的地方每个像素都有一两级的变化，眼睛看不出来、滑块也拖不出来。路线 A 就不是这样了。

## 路线 A 加物件

再做路线 A：官方 Inpainting 模板的做法，从一块纯噪声重新生成整张图，没涂的地方靠控制图照抄。遮罩在 Painter 里粗涂一块，起点换成 空Latent图像。

#### 第 42 步 在 加载图像 左边那块空白处双击，输入 `Painter`，回车

在 加载图像 左边的空白处双击，输入 `Painter`，回车。

你会看到：搜索框里第一条就叫 Painter。回车后一个大节点跟着鼠标走。

![l6-search-painter](figure:l6-search-painter)

#### 第 43 步 把 Painter 放到 加载图像 的左边，点一下

把 Painter 放到 加载图像 的左边，点一下。

你会看到：一个 450 宽的大节点。上面一块黑色画布；下面 工具 画笔 / 橡皮擦，光标大小 20（滑块），取色器、硬度、宽度、高度、背景，最下面 清除；左边一个 图像 输入圆点，右边 图像、遮罩 两个输出圆点。

![l6-painter-added](figure:l6-painter-added)

Painter 是独立节点（界面上就是这个英文名，搜索时输 `Painter`），在节点里涂，输出“涂过的图”和“遮罩”两路，官方 Inpainting 模板用它。它和遮罩编辑器的区别是粗涂一块顺手，没有油漆桶那些精涂的工具。放下来就这么大，加载图像 右边那块放不下，所以放左边。

#### 第 44 步 把 加载图像 的 图像 连到 Painter 的 图像

从 加载图像 右边的「图像」圆点按住左键，再拖一条出来，拖到 Painter 左边的「图像」圆点上松手。

你会看到：线连上了。Painter 的画布还是黑的，运行以后才看得到底图。

![l6-link-painter-image](figure:l6-link-painter-image)

这一条不能省：Painter 输出的“涂过的图”是底图加笔迹，没接底图它就是一张黑图，模型拿到的控制图就全错了。宽度、高度 两栏有底图时不起作用，跟着底图走。

#### 第 45 步 把 光标大小 的滑块往右拖到 100 左右

按住 Painter 里 光标大小 的滑块圆点，往右拖到滑轨中间，松手。

你会看到：光标大小 的数字从 20 变成 100 左右。

![l6-painter-cursor](figure:l6-painter-cursor)

光标大小 是画笔的粗细，默认 20 在画布上只有几像素，涂一块要涂半天。

#### 第 46 步 用画笔在画布左上角来回涂一块

画布上看不到原图，按位置涂：把鼠标放到画布左上角，按住左键来回涂，涂满左上角大约四分之一的那块，就是樱花后面那块。

你会看到：涂过的地方是白色笔迹，鼠标下面是一个圆圈（画笔的大小）。

不对的话：涂到别处去了。点节点最下面的 清除，重涂。

![l6-painter-painted](figure:l6-painter-painted)

![l6-a-before](figure:l6-a-before)

笔迹的颜色不重要：模型看的是“哪里涂了”，笔迹的透明度当遮罩用。下面那张是原图和 Painter 的 图像 拼好的样子：左上角白色的一块是涂的重绘区；脸那一块也是白的，因为底图是遮罩编辑器存出来的那张（涂过的地方透明，这里显示成白），路线 A 整张图重新生成，不碍事。

#### 第 47 步 在空白处点一下

在画布空白处点一下。

你会看到：看不出什么变化，画布上的笔迹还在。

![l6-painter-stored](figure:l6-painter-stored)

这一下只是让画布收回焦点，不做也行。笔迹不是这时候存的：点「运行」时前端才把画布存进 input 文件夹（painter 开头的一个文件），随提示词一起交给服务端，不用点保存。

#### 第 48 步 把 Painter 的 图像 拖到 Anima T2T 的 image 口上松手

从 Painter 右边的「图像」圆点按住左键，拖到 Anima T2T 顶上接着线的 image 圆点上松手。

你会看到：image 的线换成从 Painter 来的，加载图像 那条没了。

![l6-painter-image-t2t](figure:l6-painter-image-t2t)

#### 第 49 步 把 Painter 的 遮罩 拖到 Anima T2T 的 mask 口上松手

从 Painter 右边的「遮罩」圆点按住左键，拖到 Anima T2T 顶上接着线的 mask 圆点上松手。

你会看到：mask 的线换成从 Painter 来的，扩展遮罩 那条没了。

![l6-painter-mask-t2t](figure:l6-painter-mask-t2t)

#### 第 50 步 把 Painter 的 遮罩 拖到 预览遮罩 的 遮罩 上松手

从 Painter 右边的「遮罩」圆点按住左键，再拖一条出来，拖到 预览遮罩 左边接着线的「遮罩」圆点上松手。

你会看到：预览遮罩 的线也换成从 Painter 来的。

![l6-painter-mask-preview](figure:l6-painter-mask-preview)

#### 第 51 步 在 预览遮罩 下面双击，输入 `EmptyLatentImage`，回车

在 预览遮罩 下面的空白处双击，输入 `EmptyLatentImage`，回车。

你会看到：搜索框里第一条 空Latent图像。回车后节点跟着鼠标走。

![l6-search-emptylatent](figure:l6-search-emptylatent)

#### 第 52 步 把 空Latent图像 放到 预览遮罩 的下面，点一下

把 空Latent图像 放到 预览遮罩 的正下方，点一下。

你会看到：三栏 宽度 1024、高度 1024、批量大小 1，右边 Latent 圆点。

![l6-emptylatent-placed](figure:l6-emptylatent-placed)

空Latent图像 01-01 用过，一块纯噪声。路线 A 从它开始，**整张图都是重新生成的**，没涂的地方靠控制图照抄，不像路线 B 那样原样保留。

#### 第 53 步 在 空Latent图像 下面双击，输入 `GetImageSize`，回车

在 空Latent图像 下面的空白处双击，输入 `GetImageSize`，回车。

你会看到：搜索框里只有一条，获取图像尺寸。回车后节点跟着鼠标走。

![l6-search-getsize](figure:l6-search-getsize)

#### 第 54 步 把 获取图像尺寸 放到 空Latent图像 的下面，点一下

把 获取图像尺寸 放到 空Latent图像 的正下方，点一下。

你会看到：左边 图像 圆点，右边 宽度、高度、批处理大小 三个圆点。

![l6-getsize-placed](figure:l6-getsize-placed)

官方模板把 空Latent图像 留在默认的 1024 × 1024，便签上提醒图大了先缩。更稳的做法是用 获取图像尺寸 把画布对齐到原图：控制图和画布一样大，边就不会被裁掉（04-01 讲过）。

#### 第 55 步 把 加载图像 的 图像 连到 获取图像尺寸 的 图像

从 加载图像 右边的「图像」圆点按住左键，再拖一条出来，拖到 获取图像尺寸 左边的「图像」圆点上松手。

你会看到：线连上了。

![l6-link-getsize](figure:l6-link-getsize)

#### 第 56 步 把 获取图像尺寸 的 宽度 拖到 空Latent图像 的 宽度 框上松手

从 获取图像尺寸 右边的「宽度」圆点按住左键，拖到 空Latent图像 的「宽度」数字框上，那一行左边亮起一个黄色圆点，再松手。

你会看到：宽度 的数字框变成了一个输入圆点，一条线从 获取图像尺寸 连过来，那一行只剩「宽度」两个字。

不对的话：松手在空白处，弹出了搜索框。按 `Esc` 取消，重拖一次，线头要落在数字框上。

![l6-width-input](figure:l6-width-input)

把控件拖成输入口是 01-02 学过的：数字不再由这个节点自己填，改由上游节点给。

#### 第 57 步 把 高度 也拖到 高度 框上松手

从 获取图像尺寸 右边的「高度」圆点按住左键，拖到 空Latent图像 的「高度」数字框上松手。

你会看到：高度 那一行也只剩两个字和一个输入圆点。

![l6-height-input](figure:l6-height-input)

#### 第 58 步 把 空Latent图像 的 Latent 连到 Anima T2T 的 latent_image

从 空Latent图像 右边的「Latent」圆点按住左键，拖到 Anima T2T 顶上接着线的 latent_image 圆点上松手。

你会看到：latent_image 的线换成从 空Latent图像 来的，VAE编码（局部重绘） 那条没了。

![l6-link-latent-a](figure:l6-link-latent-a)

#### 第 59 步 点一下 Anima T2T 上的 value 开关

点一下 Anima T2T 上 value 那一栏的开关（lora_name 下面、strength 上面）。

你会看到：开关变成开着。text 框还在原处。

![l6-switch-turbo](figure:l6-switch-turbo)

这是 03-03 露出来的 Turbo 开关：开着就是 Turbo LoRA、8 步、cfg 1。官方 Inpainting 模板默认就开着，路线 A 用它出图快，也听话；想要成品再换回 Base 30 步。

#### 第 60 步 点 Anima T2T 的 text，`Ctrl+A`，输入模板 A 全文再加一句红伞

点 Anima T2T 的 text 框，`Ctrl+A`，输入下面这句，回车。

```
masterpiece, best quality, score_7, newest, highres, safe, 1girl, solo, long black hair, amber eyes, white sailor dress, hair ribbon, standing, looking at viewer, gentle smile, upper body, outdoors, cherry blossoms, wind, sunlight, depth of field, a red paper umbrella
```

你会看到：text 框里换成模板 A 全文，最后多了 a red paper umbrella。

![l6-prompt-a](figure:l6-prompt-a)

**路线 A 的提示词写整张图再加物件，和路线 B 正好相反**。整张图都重新生成，提示词不写整张图，没写的部分只能靠控制图照抄，写到的物件也进不了洞里；只写 a red paper umbrella 出不来伞。Turbo 下负向无效，想要什么全写进正向。

#### 第 61 步 把 strength 改成 0.65

点 Anima T2T 最下面 strength 的数字框，`Ctrl+A`，输入 `0.65`，回车。

你会看到：框里显示 0.65。

![l6-strength-065](figure:l6-strength-065)

强度在重绘里的作用和在结构控制里不一样。应用 Anima LLLite 没有文字输入，只看图：inpainting-v2 把遮罩里的控制图涂黑，模型学的是“把洞补得和周围一致”。强度 1.0 时这件事压过提示词，洞里补出来的是和周围一样的樱花；调到 0.65，提示词才在洞里有话语权，外面照抄得松一点。实测 0.6、0.65、0.7 都出伞，0.5 和 0.8 不出，1.0 也不出。

#### 第 62 步 把 保存图像 的前缀改成 `Anima/L6_umbrella`

点 保存图像 的「文件名前缀」文本框，`Ctrl+A`，输入 `Anima/L6_umbrella`，回车。

你会看到：框里显示 Anima/L6_umbrella。

![l6-prefix-umbrella](figure:l6-prefix-umbrella)

现在画布上是这样：

![l6-canvas-route-a](figure:l6-canvas-route-a)

#### 第 63 步 点「运行」

点顶栏的「运行」。

你会看到：× 变成红色，「1 个活动任务」。进度条在 Anima T2T 上，走得比刚才快。

![l6-running-a](figure:l6-running-a)

#### 第 64 步 等 × 变回灰色

等「运行」旁边的 × 变回灰色。Turbo 只有 8 步，几秒就完。

你会看到：保存图像 里出一张图，左上角的樱花后面多了一把红纸伞。Painter 节点里多了一张预览：底图上盖着白色笔迹（脸那一块也是白的，和第 46 步那张一样）。预览遮罩 里换成左上角一块白。

![l6-mask-umbrella](figure:l6-mask-umbrella)

![l6-a-after](figure:l6-a-after)

成图读图：伞的颜色、纹路是提示词定的，位置是涂的那块。整张图都是重新生成的，脸和头发的细节和原图略有不同，颜色也略有变化，inpainting 权重是 4 通道的，没涂的地方只是被控制图约束着照抄。

#### 第 65 步 把鼠标放到 图像对比 上左右挪

把鼠标放到 图像对比 的图上，左右挪一挪。

你会看到：竖线挪到没涂的地方（头发、衣服、背景），左边原图、右边成图的细节和颜色也看得出不同。

![l6-compare-a](figure:l6-compare-a)

路线 A 整图重新生成、没涂的地方被控制图约束，路线 B 没涂的地方原样。这就是两条路线的差别。

## 记下来

#### 第 66 步 回到实验记录本，用「生成扫描」记下两行

回到实验记录本，在「生成扫描」里变量选 其它变量，取值一行一个，填下面两行，点「生成扫描」：

```
路线 B 换表情 · grow 8 / 6 · Base 30 / 4
路线 A 加物件 · Turbo 8 / 1 · strength 0.65
```

新行带着上一行的 目的，文件名或目录 是记录本自动编的，都要改。两行的 目的 写 `重绘`，分辨率 填 `1024`，文件名或目录 写 `Anima/L6_face ~ L6_umbrella`。结论 一列等看过图再手写。

你会看到：表里多了两行，一个实验 ID，只有 其它变量 一列不同。

![l6-lab-log](figure:l6-lab-log)

#### 第 67 步 点「+ 今日基线」

回到实验记录本，往下滚到最下面，点「+ 今日基线」。它从最后一行预填，照着改：模型 / LoRA 填 `base-v1.0`（按你自己定的写），采样器 / 调度器 填 `euler / simple`，cfg 填 `4`，steps 填 `30`，denoise 填 `1`。复盘 一栏写 `LLLite inpainting-v2；路线 B GrowMask 8 / grow 6，denoise 1；路线 A Turbo，strength 0.65`。

你会看到：「今日基线」表多了一行，检查结果里没有蓝色提醒。

不对的话：点完没看到。往下滚，「今日基线」表在实验表下面。

![l6-baseline](figure:l6-baseline)

按 `Ctrl+S` 把 L6 存一下。重绘的手法到这里齐了：下一课用裁剪法修脸和手，把这一课的遮罩涂在脸上、放大了重画。

## 总结

你在 L5 上另存出 L6，用框选清掉了上一课的控制图，进子图把补丁换成 inpainting-v2、把 mask 和 latent_image 露成了子图的口。路线 B 在遮罩编辑器里涂脸，经 扩展遮罩、预览遮罩、VAE编码（局部重绘） 把原图的 latent 和遮罩接到 Anima T2T 上，换了一个表情，没涂的地方看不出变化。路线 A 在 Painter 里粗涂一块，换 空Latent图像 起步、打开 Turbo、strength 调到 0.65，在樱花后面加了一把原图里没有的红伞，整张图重新生成。两条路线各记了一行，写了今日基线。

这一课碰到的名字：

| 名字 | 它是什么，起什么作用 | 在哪 |
|---|---|---|
| 重绘 / inpainting-v2 | 只重画画面里的一块、其余照抄；inpainting-v2 是 LLLite 的第三种权重，吃“原图加一张遮罩”，把涂白的地方先涂黑再给模型看，涂的颜色不重要 | 子图里 加载模型补丁 的 名称 |
| 遮罩 | 一张黑白图，白 = 要重画、黑 = 照抄；LLLite 在 0.5 处二值化，软边等于没有 | 加载图像 的 遮罩 圆点、扩展遮罩、Painter 的 遮罩 |
| 遮罩编辑器 | 在原图上精涂遮罩的工具，画笔 / 橡皮 / 油漆桶 / 按颜色选择；保存后 加载图像 改成载入一张涂过的图（clipspace 开头），遮罩 从它的透明通道来 | 加载图像 上点右键「用遮罩编辑器打开」 |
| 框选 | 按住 `Ctrl` 在空白处拖出一个框，框碰到的节点都算选中，一起删或一起拖 | 画布空白处 |
| 扩展遮罩 | 把遮罩往外扩几像素，接缝有残影就加大；应用 Anima LLLite 要接扩过的 | 加载图像 下面 |
| 预览遮罩 | 只看不存，运行后遮罩显示在节点里，白 = 要重画 | 扩展遮罩 右边 |
| VAE编码（局部重绘） / 噪波遮罩 | 把原图变成 latent 并带一张“哪里要重画”的噪波遮罩，采样时只在这块加噪；它那一栏 扩展遮罩 默认 6 | 扩展遮罩 下面 |
| latent_image 口 | 子图里 K采样器 的 Latent图像，露到外面；路线 B 接 VAE编码（局部重绘），路线 A 接 空Latent图像 | Anima T2T 顶上 |
| Painter | 独立节点（界面名就是英文），在节点里粗涂，输出“底图加笔迹”的图和遮罩；底图要从 图像 口接进来；笔迹在点「运行」时存进 input 文件夹 | 加载图像 左边 |
| 空 Latent / 整图重新生成 | 一块纯噪声当起点，整张图都是重新生成的，没涂的地方靠控制图照抄 | 空Latent图像，路线 A 的 latent_image |
| Turbo 开关 | value 那一栏的开关，开着是 Turbo LoRA、8 步、cfg 1，负向无效 | Anima T2T 上 value 那一栏 |
| 强度在重绘里 | 1.0 时“把洞补得和周围一致”压过提示词；调到 0.65 提示词才在洞里有话语权 | Anima T2T 最下面一栏 strength |

这一课加的节点。界面上显示的是中文名，搜索框里输的是英文类名（Painter 的界面名就是英文）：

| 节点（搜索用的类名） | 值 |
|---|---|
| [扩展遮罩](/nodes/GrowMask/)（`GrowMask`） | 扩展 8（默认 0） |
| [预览遮罩](/nodes/MaskPreview/)（`MaskPreview`） | 不动 |
| [VAE编码（局部重绘）](/nodes/VAEEncodeForInpaint/)（`VAEEncodeForInpaint`） | 扩展遮罩 6（默认） |
| [加载VAE](/nodes/VAELoader/)（`VAELoader`） | vae名称 `qwen_image_vae.safetensors`（目录里只有它） |
| [Painter](/nodes/Painter/)（`Painter`） | 光标大小 100 左右；宽度 / 高度 不动（底图接着时不起作用） |
| [空Latent图像](/nodes/EmptyLatentImage/)（`EmptyLatentImage`） | 宽度 / 高度 接 获取图像尺寸，批量大小 1 |
| [获取图像尺寸](/nodes/GetImageSize/)（`GetImageSize`） | 不动 |

### 路线 A 和路线 B 差在哪

路线 A 是官方 Inpainting 模板：Painter 涂一块，空Latent图像 起步，整张图都是重新生成的，没涂的地方靠控制图“照抄”，所以颜色和细节会略有变化。路线 B 是 kohya 推荐的做法：VAE编码（局部重绘） 把原图变成 latent，噪波遮罩外面根本不采样，没涂的地方原样保留，色偏最小；代价是构图自由度低一点，加不了原图里没有的东西，只适合改。回头看第 38 步那张 `l6-canvas-route-b` 和第 62 步后面那张 `l6-canvas-route-a`：两条路线接到 Anima T2T 上的三个口一样，差别只在 latent_image 接的是原图的 latent 还是一块空噪声。

| | 路线 A 加物件 | 路线 B 换表情 |
|---|---|---|
| latent_image 接 | 空Latent图像 | VAE编码（局部重绘） |
| 没涂的地方 | 整图重新生成，被控制图约束着照抄 | 原样保留（像素有一两级的差，看不出） |
| 提示词 | 整张图加物件 | 遮罩里要出现的加要保留的 |
| strength | 0.65 | 1.00（不动） |
| 开关 | 开（Turbo） | 关（Base 30 步） |
| 适合 | 加原图里没有的东西 | 改表情、修手、修脸 |

### 重绘的提示词怎么写

重绘的提示词和写整图不一样，两条路线正好相反。下面是四个常见场景的写法。

| 场景 | 写什么 | 不要写 |
|---|---|---|
| 换表情（路线 B） | `smile, open mouth, blush` 加上遮罩里要保留的特征 `amber eyes` | 遮罩外面的描述、背景；眼睛颜色不写就会被重画 |
| 加物件（路线 A） | 模板 A 全文加 `, a red paper umbrella` | 只写 `a red paper umbrella`（出不来）；“a girl holding an umbrella”会多画一个人 |
| 修手 | `detailed hands, own hands together` | `bad hands` 放负向不如正向写清楚 |
| 修脸 | `detailed face, looking at viewer` | 看不见的东西（面罩后面的眼睛） |

写得越具体越好，不写“看不见的东西”。这条规则来自提示词基础一课，在重绘里同样成立：写了它就会画出来，没写的会被重画。

### 强度在重绘里

应用 Anima LLLite 没有文字输入，只看图。inpainting-v2 把遮罩里的控制图涂黑再拼上遮罩通道，洞里的特征只来自“黑块加遮罩”，模型学的是把洞补得和周围一致。强度 1.0 时这件事压过提示词，洞里补出来的是和周围一样的东西；调到 0.65，提示词才在洞里有话语权，外面照抄得松一点。路线 B 没有这个问题：噪波遮罩外面不采样，strength 1.0 不动。

## 页尾速查

### 这一课的固定值

下表是起点值，出过图、看过结果再改。

| 参数 | 取值 | 说明 |
|---|---|---|
| 起点 | 04-01 存下的 L5，另存为 `L6` | L5 不动；K采样器 种子 42 固定值 |
| 加载模型补丁 | 名称 `anima-lllite-inpainting-v2.safetensors` | 下拉第三项 |
| 露口 | 应用 Anima LLLite 的 掩码 拖成 mask 口；K采样器 的 Latent图像 拖成实例的 latent_image 口 | 都拖到输入括号最下面的灰点上；接着线的先 Ctrl 加 Alt 点断开 |
| 底图 | 01-01 出的 `L0_00001_.png`，04-01 复制进 `input\` 的那张 | 不在了从 `output\Anima\` 复制一份（03-01「接上图生图」那一节） |
| 遮罩编辑器 | 厚度 100；脸涂大一圈；保存 | 保存后 加载图像 换成 clipspace-painted-masked- 开头的文件，`input\` 多出 4 个 clipspace 开头的文件 |
| 扩展遮罩 | 扩展 8 | 默认 0；接缝有残影加到 16 |
| 预览遮罩 | 不动 | 运行后看范围 |
| VAE编码（局部重绘） | 扩展遮罩 6（默认） | 接缝有残影加到 12 |
| 加载VAE | vae名称 `qwen_image_vae.safetensors` | 默认就是它 |
| 路线 B 提示词 | Positive `1girl, long black hair, amber eyes, smile, open mouth, blush, looking at viewer`，Negative 负向模板不动 | 带上遮罩里要保留的特征 |
| 路线 B 的 strength / 开关 | 1.00 / 关 | 不动，Base 30 步 |
| 路线 A 的 Painter | 光标大小 100 左右，樱花后面涂一块；底图接 加载图像 | 笔迹存成 `input\painter-…png` |
| 路线 A 的 latent_image | 空Latent图像，宽度 / 高度 接 获取图像尺寸 | 1024 × 1024 |
| 路线 A 提示词 | 模板 A 全文加 `, a red paper umbrella` | 不要只写物件 |
| 路线 A 的 strength / 开关 | 0.65 / 开（Turbo 8 步、cfg 1） | 0.6、0.65、0.7 都出；0.5、0.8、1.0 不出 |
| 保存图像 前缀 | `Anima/L6_face`、`Anima/L6_umbrella` | 落在输出目录的 `Anima` 文件夹下 |
| 今日基线 | `base-v1.0`、euler / simple、4、30、1 | LLLite inpainting-v2 那一句写在复盘里 |
| 不加的 | 羽化遮罩、设置Latent噪波遮罩、调整图像/掩码大小 | 只对路线 C 有意义；1024² 底图上缩放是空操作 |

三版本完整基线见[三版本参数基线](/resources/param-baseline/)。

### 路线 C 通用重绘

没有 LLLite 权重、或者想快速试一试时用：加载图像 的 图像 接 VAE编码（局部重绘） 的 像素、遮罩 接 掩码，LATENT 接 Anima T2T 的 latent_image 口（里面是 K采样器 的 Latent图像），不挂模型补丁；或者 加载图像 的 图像 接 VAE编码，再用 设置Latent噪波遮罩 把遮罩贴到 latent 上，denoise 0.85 ~ 1。效果弱于 A 和 B。羽化遮罩 只在这条路线上有意义：噪波遮罩可以是软边，LLLite 的遮罩在 0.5 处二值化，羽化等于没有。

### 调参顺序

先用 预览遮罩 确认遮罩范围对（白 = 要重画、大一圈）。再跑路线 B，它保色、最常用。要在原图里加东西才用路线 A。边缘有残影就把 扩展遮罩 从 8 加到 16、VAE编码（局部重绘） 的 扩展遮罩 从 6 加到 12。路线 A 没出东西，先看提示词是不是写了整张图、strength 是不是还在 1.00，再换种子。

### 常见问题

| 现象 | 原因 / 处理 | 回到 |
|---|---|---|
| 节点和课文里的图画得不一样 | 你看到的是传统画布节点。回[准备课第 2 步起](/lessons/00-01-setup/#第-2-步-点左下角的设置)把 Nodes 2.0 打开（设置里的 Modern Node Design 开关），再刷新页面 | 准备课第 2 步 |
| 列表里没有 L5 | 04-01 课尾没按 `Ctrl+S`。回 04-01 第 84 步存了再来 | 第 1 步 |
| 框选拖完画布动了，节点没带白边 | 没按 `Ctrl`，空白处拖动是挪画布。按住 `Ctrl` 重拖 | 第 4 步 |
| 框选删多了（加载图像 / Anima T2T / 创建列表 一起没了） | 框碰到它们了。按 `Ctrl+Z` 退回，重框：起点、终点离它们远一点 | 第 4 步 |
| 删完那一排，Anima T2T 的 image 口还接着线 | 正常：ComfyUI 删节点时把两头的线接起来，现在是 加载图像 直连 image，路线 B 正好要用 | 第 5 步 |
| 删完画布上还有 分辨率选择器 或 创建列表 | 框选没圈到。点它的标题栏，按 `Delete` | 第 8 步 |
| 加载模型补丁 的 名称 下拉里没有 `anima-lllite-inpainting-v2` | 文件没放进 `models\model_patches\`。放好按 `R` 再点开 | 第 10 步 |
| 拖 K采样器 的 Latent图像 圆点，一点反应都没有 | 这个口接着线，直接拖拖不动。按住 `Ctrl` 和 `Alt` 点一下它把线断开，再拖 | 第 12 步 |
| Anima T2T 上找不到 latent_image 口 | 还没露出来，或者上一行那条线没断开、没拖到括号的灰点上。进子图：Ctrl 加 Alt 点断开，再把 Latent图像 圆点拖到输入括号最下面的灰点上 | 第 12–13 步 |
| 子图露完口回不到外面 | 没有叫“返回”的按钮。点顶栏面包屑上的 L6 | 第 14 步 |
| 加载图像 的右键菜单里找不到「用遮罩编辑器打开」 | 菜单太长，这一项在最下面。鼠标放到菜单上滚轮向下滚一下 | 第 15 步 |
| 遮罩编辑器里涂不动 | 鼠标要放在图上按住左键拖；画笔默认就是当前工具，不用选 | 第 17 步 |
| 遮罩编辑器涂完没点「保存」就关了 | 遮罩没存，加载图像 的 遮罩 是全零：预览遮罩 全黑、出图和原图一样。重新打开涂一遍，点「保存」 | 第 18 步 |
| 保存遮罩后 加载图像 的 图像 一栏变成 clipspace 开头的名字（只露出 clipspace-pa…），脸是黑的 | 正常：遮罩编辑器把涂过的图另存进 `input\`，涂过的地方透明，预览里显示成黑的；原图没动 | 第 18 步 |
| 预览遮罩 里没有图 | 还没运行。线接对了，第 40 步运行以后才出 | 第 40 步 |
| 点「运行」右上角弹「缺少必需输入」 | 哪一条线没接上，提示里写着节点名（常见是 扩展遮罩 的 掩码）。回到那一步接上再运行 | 第 39 步 |
| 预览遮罩 全黑 | 遮罩编辑器没保存，或者 加载图像 的 遮罩 没连到 扩展遮罩 | 第 18 步 |
| 重绘区与周围有接缝、有原图残影 | 遮罩太小：扩展遮罩 从 8 加到 16；VAE编码（局部重绘） 的 扩展遮罩 从 6 加到 12 | 第 22 步 |
| VAE编码（局部重绘） 的 遮罩 接成了 加载图像 的 遮罩 | 噪波遮罩比控制图的遮罩小一圈，有残影。改接 扩展遮罩 的 掩码 | 第 32 步 |
| 出来的眼睛颜色变了 | Positive 只写了表情。带上遮罩里要保留的特征（`amber eyes`） | 第 37 步 |
| 重绘区和周围风格不一致 | 提示词写了和整图冲突的内容；或者 Turbo 的默认风格太强。改提示词；想要成品换回 Base（开关 关）或 Aesthetic | 第 60 步 |
| 图像对比 左边脸是黑的 | 左边是 加载图像 现在载入的那张（涂过的地方透明）。看没涂的地方就行 | 第 41 步 |
| 图像对比 里写着「没有可以对比的图像」 | image_a / image_b 没接。这一课它们是删节点时接上和 04-01 留下的；接上以后要点一次「运行」才取图 | 第 41 步 |
| 一拖 图像对比 的滑块，节点跟着走了 | 滑块不用拖，把鼠标放到图上左右挪它就跟着走。按 `Ctrl+Z` 退回 | 第 41 步 |
| Painter 放下来压到 Anima T2T | 它有 450 宽、800 高，放 加载图像 左边那块空白 | 第 43 步 |
| Painter 的画布是黑的，看不到原图 | 运行以前就是这样；底图从 图像 口接进来，运行后节点里多一张预览 | 第 44 步 |
| Painter 涂完笔迹很细 | 光标大小 默认 20。滑块往右拖到 100 左右再涂 | 第 45 步 |
| Painter 涂完去找圆点，圆点被工具栏挡住 | 在空白处点一下，取消选中 | 第 47 步 |
| 空Latent图像 的 宽度 / 高度 框拖不进去 | 线头要落在数字框上，那一行左边亮起黄色圆点再松手；不行就在空白处点一下取消选中再拖 | 第 56 步 |
| 路线 A 出来没伞（成图和原图差不多） | 提示词只写了物件，或者 strength 还是 1.00。提示词写成模板 A 全文加 `, a red paper umbrella`，strength 改 0.65 | 第 60 步 |
| 路线 A 跑了半分钟 | 开关 没打开，还是 Base 30 步。点一下 Anima T2T 上 value 那一栏的开关 | 第 59 步 |
| 没涂的地方颜色也变了 | 用的是路线 A，整图重新生成。想要原样保留用路线 B | 第 64 步 |
| 输入图 2000×3000 直接重绘全崩 | 先缩到约 1 MP（调整图像/掩码大小），修完再放大回去（L4） | 第 1 步 |
| 「生成扫描」的新行 目的 是上一行的、文件名或目录 是自动编的 | 新行带着上一行的 目的，文件名或目录 自动。照第 66 步逐列改 | 第 66 步 |
| 「+ 今日基线」点完没看到 | 往下滚，「今日基线」表在实验表下面，不是表尾一行 | 第 67 步 |
