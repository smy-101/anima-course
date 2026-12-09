---
title: L6 · 扩画布，自动修脸和手
stage: 4
order: 3
summary: "学完你能把横图扩成方图，把崩掉的手裁出来放大重绘再贴回，再用 FaceDetailer 和 Detailer 自动修脸和手。"
levels: [L6]
days: [11]
promptTrack: true
prerequisites:
  - 04-02-l6-inpaint
nodes:
  - ImagePadForOutpaint
  - ImageCropV2
  - CropMask
  - ImageCompositeMasked
  - ResizeImageMaskNode
  - UltralyticsDetectorProvider
  - FaceDetailer
  - BboxDetectorSEGS
  - DetailerForEach
  - PreviewImage
  - VAEEncode
  - UNETLoader
  - CLIPLoader
  - CLIPTextEncode
tags: []
deliverable: "一张横图扩成的方图；一张裁剪法修好的手；一张 FaceDetailer 修脸前后对比；一张 Detailer 修好的手。"
acceptance:
  - 从节点库的蓝图出一张 1024×576 的横图，用 外补画板 上下各 224 扩成 1024×1024 的方图，新区域与原图风格一致、没有硬边
  - 扩图的提示词描述整张画面，补边后的总尺寸约 1 MP
  - 用裁剪法重绘过手并贴回：裁剪框、缩回尺寸、贴回坐标是同一组数（起点 (380, 330, 330, 300)），遮罩只贴手
  - FaceDetailer 用 face_yolov8m.pt 修过脸，做过降噪 0.35 / 0.45 的对照没有修过头，例句带这张脸要保留的特征；再用 BboxDetectorSEGS 加 DetailerForEach 修过手
  - 能说出为什么要在放大之前修
figures:
  - id: l6o-canvas-opened
    src: ../../assets/figures/l6o-canvas-opened.webp
    caption: "整幅画布：从侧栏「工作流」打开的 L6，还是 04-02 存下时的样子（56%）。左边 Painter，中间 加载图像、Anima T2T、保存图像、图像对比，下面 扩展遮罩、预览遮罩、VAE编码（局部重绘）、加载VAE、空Latent图像、获取图像尺寸。加载图像 的预览是灰的「图像加载失败」（框出）。它存的图上一课收场时删了，正常"
  - id: l6o-panel-closed
    src: ../../assets/figures/l6o-panel-closed.webp
    caption: "「工作流」面板已收起：画布从左边图标栏旁边开始，11 个节点整个露出来"
  - id: l6o-tab-l6o
    src: ../../assets/figures/l6o-tab-l6o.webp
    caption: "顶栏：多出一个叫 L6o 的标签页（框出），L6 的标签页还在：另存会新开一张标签页，L6 不动"
  - id: l6o-box-painter
    src: ../../assets/figures/l6o-box-painter.webp
    caption: "按住 Ctrl 从 Painter 左上方拖到它的右下角之后：Painter 带白边，外面一圈虚线框，虚线框上方浮出选区工具栏（框出）；右侧面板的标题换成了 Painter"
  - id: l6o-painter-deleted
    src: ../../assets/figures/l6o-painter-deleted.webp
    caption: "Painter 删掉之后：Anima T2T 的 image 口换成从 加载图像 直接来的（框出，ComfyUI 把两头的线接回来了）；mask 和 预览遮罩 的线消失：Painter 没有遮罩输入口，接不回来，这一课本来也不用它们"
  - id: l6o-growmask-deleted
    src: ../../assets/figures/l6o-growmask-deleted.webp
    caption: "扩展遮罩 删掉之后：加载图像 的 遮罩 直接接到 VAE编码（局部重绘） 的 遮罩 上（框出，两头都是遮罩、接得回来）"
  - id: l6o-canvas-cleaned
    src: ../../assets/figures/l6o-canvas-cleaned.webp
    caption: "整幅画布：三处删完的样子。只剩 加载图像、Anima T2T、保存图像、图像对比、预览遮罩、VAE编码（局部重绘）、加载VAE 七个节点；实例的 mask 和 latent_image 口空着，image 接着 加载图像"
  - id: l6o-blueprint-drop
    src: ../../assets/figures/l6o-blueprint-drop.webp
    caption: "侧栏「节点」→ 子图蓝图 → 我的蓝图 → User 里的 Anima T2T（框出）拖到画布右上空白处松手之后：多出一个新的 Anima T2T 实例，比左边那个大、控件全露着，行名是英文（positive_prompt、negative_prompt、width、height、seed、turbo_mode、turbo_lora）"
  - id: l6o-blueprint-576
    src: ../../assets/figures/l6o-blueprint-576.webp
    caption: "新实例近景：height 已改成 576（框出），width 保持 1024"
  - id: l6o-blueprint-seed
    src: ../../assets/figures/l6o-blueprint-seed.webp
    caption: "新实例近景：seed 已改成 42（框出）。这一行只有数字框，没有「固定值」下拉。种子走输入口时内层的随机控制不起作用，填了就固定"
  - id: l6o-blueprint-prompt
    src: ../../assets/figures/l6o-blueprint-prompt.webp
    caption: "新实例近景：positive_prompt 框里换成模板 A 全文（框出开头）；negative_prompt 还是负向模板，不动"
  - id: l6o-wide-to-save
    src: ../../assets/figures/l6o-wide-to-save.webp
    caption: "把新实例右边的 IMAGE 圆点（编号 1）拖到 保存图像 接着线的 图片 圆点上松手（编号 2）：保存图像 的线换成从新实例来，左边实例那条没了"
  - id: l6o-prefix-wide
    src: ../../assets/figures/l6o-prefix-wide.webp
    caption: "保存图像 近景：文件名前缀 已改成 Anima/L6o_wide（框出）"
  - id: l6o-canvas-wide
    src: ../../assets/figures/l6o-canvas-wide.webp
    caption: "整幅画布：出横图前接好的样子。右上新的 Anima T2T 接 保存图像；左边原来的实例暂时空着 image 以外的口；加载图像 的预览还是「图像加载失败」，不影响出横图"
  - id: l6o-running-wide
    src: ../../assets/figures/l6o-running-wide.webp
    caption: "运行中：「运行」旁边的 × 变红，「1 个活动任务」；新实例带蓝框、顶上一条细进度条"
  - id: l6o-wide-result
    src: ../../assets/figures/l6o-wide-result.webp
    caption: "保存图像 近景：出了一张 1024×576 的横图：黑发少女半身、两侧樱花。同提示词同种子但尺寸不同，构图不一样，正常"
  - id: l6o-load-wide
    src: ../../assets/figures/l6o-load-wide.webp
    caption: "加载图像 近景：图像 一栏换成 L6o_wide_00001_.png（框出），预览显示这张横图，「图像加载失败」没有了"
  - id: l6o-search-pad
    src: ../../assets/figures/l6o-search-pad.webp
    caption: "加节点搜索框：输入 ImagePadForOutpaint 之后第一条 外补画板（框出，后面标着 舒适 图像 / 变换）"
  - id: l6o-pad-placed
    src: ../../assets/figures/l6o-pad-placed.webp
    caption: "放到 加载图像 右边空白的 外补画板：左边 图像 一个输入圆点，四行 左 0 / 上 0 / 右 0 / 下 0，下面一行「显示高级输入」（羽化 40 折在里面）；右边 图像、遮罩 两个输出圆点（框出），遮罩是第二个"
  - id: l6o-link-pad-image
    src: ../../assets/figures/l6o-link-pad-image.webp
    caption: "加载图像 右边的「图像」圆点（编号 1）连到 外补画板 左边的「图像」圆点（编号 2）"
  - id: l6o-pad-224
    src: ../../assets/figures/l6o-pad-224.webp
    caption: "外补画板 近景：上 和 下 都改成 224（框出），左 和 右 保持 0：576 + 224 + 224 = 1024"
  - id: l6o-pad-image-t2t
    src: ../../assets/figures/l6o-pad-image-t2t.webp
    caption: "把 外补画板 的「图像」圆点（编号 1）拖到实例顶上接着线的 image 圆点上松手（编号 2）：image 的线换成从 外补画板 来"
  - id: l6o-pad-mask-t2t
    src: ../../assets/figures/l6o-pad-mask-t2t.webp
    caption: "把 外补画板 的「遮罩」圆点（编号 1）拖到实例顶上空着的 mask 圆点上松手（编号 2）：线连上了"
  - id: l6o-pad-mask-preview
    src: ../../assets/figures/l6o-pad-mask-preview.webp
    caption: "把 外补画板 的「遮罩」圆点（编号 1）再拖一条，连到 预览遮罩 的「遮罩」圆点上（编号 2）。运行以后 预览遮罩 里才是黑底白带的图"
  - id: l6o-encode-pixels
    src: ../../assets/figures/l6o-encode-pixels.webp
    caption: "把 外补画板 的「图像」圆点（编号 1）拖到 VAE编码（局部重绘） 接着线的「像素」圆点上松手（编号 2）：像素 的线换成从 外补画板 来，加载图像 那条没了"
  - id: l6o-encode-mask
    src: ../../assets/figures/l6o-encode-mask.webp
    caption: "把 外补画板 的「遮罩」圆点（编号 1）拖到 VAE编码（局部重绘） 接着线的「遮罩」圆点上松手（编号 2）：遮罩 的线换成从 外补画板 来；它那一栏 扩展遮罩 6 是默认，不动"
  - id: l6o-encode-latent
    src: ../../assets/figures/l6o-encode-latent.webp
    caption: "VAE编码（局部重绘） 右边的「Latent」圆点（编号 1）连到实例顶上空着的 latent_image 圆点上（编号 2）。实例顶上三个口 image、mask、latent_image 现在全接着线"
  - id: l6o-outpaint-prompt
    src: ../../assets/figures/l6o-outpaint-prompt.webp
    caption: "左边实例近景：text 框里换成模板 A 全文再加一句 cherry tree branches above, fallen petals on the ground below, detailed background, scenery（框出结尾）。扩图的提示词描述整张画面"
  - id: l6o-strength-100
    src: ../../assets/figures/l6o-strength-100.webp
    caption: "左边实例近景：strength 已改回 1.00（框出）。04-02 留下的是 0.65"
  - id: l6o-switch-off
    src: ../../assets/figures/l6o-switch-off.webp
    caption: "左边实例近景：value 那一栏的开关点成了关（框出）。04-02 课尾是开着的；关是 Base 30 步 / cfg 4"
  - id: l6o-save-to-t2t
    src: ../../assets/figures/l6o-save-to-t2t.webp
    caption: "把左边实例的「IMAGE」圆点（编号 1）拖到 保存图像 接着线的 图片 圆点上松手（编号 2）：保存图像 的线换成从左边实例来，蓝图实例那条没了。扩完图要存的是这一张"
  - id: l6o-prefix-outpaint
    src: ../../assets/figures/l6o-prefix-outpaint.webp
    caption: "保存图像 近景：文件名前缀 已改成 Anima/L6o_outpaint（框出）"
  - id: l6o-canvas-outpaint
    src: ../../assets/figures/l6o-canvas-outpaint.webp
    caption: "整幅画布：扩图接完的样子。加载图像 的 图像 分两路（外补画板、图像对比），遮罩那条没了；外补画板 的 图像 分两路（实例的 image、VAE编码（局部重绘） 的 像素），遮罩 分三路（实例的 mask、预览遮罩、VAE编码（局部重绘） 的 遮罩）；保存图像 接左边实例；右上蓝图实例空接着"
  - id: l6o-running-outpaint
    src: ../../assets/figures/l6o-running-outpaint.webp
    caption: "运行中：× 红色，「1 个活动任务」。扩图这一趟要从头采样，四十来秒"
  - id: l6o-pad-mask
    src: ../../assets/figures/l6o-pad-mask.webp
    caption: "预览遮罩 近景：运行之后里面是黑底、上下两条白带：白 = 外补画板 补出来的新区域"
  - id: l6-crop-hands-prompt
    src: ../../assets/figures/l6-crop-hands-prompt.webp
    caption: "蓝图实例近景：positive_prompt 框里换成 hands 配方整句（模板 A 把 standing 换成 cowboy shot、加上 own hands together，框出这两处）"
  - id: l6-crop-hands-seed
    src: ../../assets/figures/l6-crop-hands-seed.webp
    caption: "蓝图实例近景：seed 已改成 88（框出）、height 改回 1024（框出）"
  - id: l6-crop-save-to-blueprint
    src: ../../assets/figures/l6-crop-save-to-blueprint.webp
    caption: "把蓝图实例的「IMAGE」圆点（编号 1）拖到 保存图像 接着线的 图片 圆点上松手（编号 2）：保存图像 的线换成从蓝图实例来，这次要出的是 hands 底图"
  - id: l6-crop-prefix-hands
    src: ../../assets/figures/l6-crop-prefix-hands.webp
    caption: "保存图像 近景：文件名前缀 已改成 Anima/L6o_hands（框出）"
  - id: l6-crop-running-hands
    src: ../../assets/figures/l6-crop-running-hands.webp
    caption: "运行中：× 红色。hands 底图 1024×1024 30 步，二十五秒上下"
  - id: l6-crop-hands-result
    src: ../../assets/figures/l6-crop-hands-result.webp
    caption: "保存图像 近景：出了一张双手合十举在胸前的图：指头有点糊在一起，就是要修的手。你的图手的位置不会和这张一模一样，下一步的裁剪框照你自己的手填"
  - id: l6-crop-load-hands
    src: ../../assets/figures/l6-crop-load-hands.webp
    caption: "加载图像 近景：图像 一栏换成 L6o_hands_00001_.png（框出），预览显示这张 hands 底图"
  - id: l6-crop-maskeditor-open
    src: ../../assets/figures/l6-crop-maskeditor-open.webp
    caption: "遮罩编辑器：全屏弹层，中间是 hands 底图；右上 保存 / 取消；左边一竖排工具，画笔 默认选中；右边「笔刷设置」。菜单是从 加载图像 的右键菜单最下面进的（要滚一下才看得见）"
  - id: l6-crop-maskeditor-thickness
    src: ../../assets/figures/l6-crop-maskeditor-thickness.webp
    caption: "笔刷设置 近景：「厚度」的数字框已改成 100（框出），下面的滑块跟着走到右边"
  - id: l6-crop-maskeditor-painted
    src: ../../assets/figures/l6-crop-maskeditor-painted.webp
    caption: "遮罩编辑器：在两只手上来回涂过之后，涂到的地方盖着一层暗色，比手大一圈（连一点手腕和衣领）；鼠标下面是一个圆圈（画笔的大小）"
  - id: l6-crop-maskeditor-saved
    src: ../../assets/figures/l6-crop-maskeditor-saved.webp
    caption: "点「保存」之后回到画布：加载图像 的 图像 一栏换成 clipspace 开头的文件名（框出，一栏太窄只露出 clipspace-pa…），预览里涂过的手那块是黑的"
  - id: l6-crop-search-crop
    src: ../../assets/figures/l6-crop-search-crop.webp
    caption: "加节点搜索框：输入 ImageCropV2 之后第一条 图像裁剪（框出），第二条 按遮罩裁剪图像"
  - id: l6-crop-placed
    src: ../../assets/figures/l6-crop-placed.webp
    caption: "放到 加载图像 下面的 图像裁剪：面板中间写着「未连接输入图像」，下面 比例 下拉（自定义）加 X / Y / 宽度 / 高度 四个数字框"
  - id: l6-crop-box-380330
    src: ../../assets/figures/l6-crop-box-380330.webp
    caption: "图像裁剪 近景：X 380 / Y 330 / 宽度 330 / 高度 300（框出）。这组数按手在画面中间偏上给的，你的手不在那儿就改四个数"
  - id: l6-crop-link-crop
    src: ../../assets/figures/l6-crop-link-crop.webp
    caption: "加载图像 右边的「图像」圆点（编号 1）连到 图像裁剪 左边的「图像」圆点（编号 2）。裁出来的小图要运行以后才出现在节点里"
  - id: l6-crop-search-resize
    src: ../../assets/figures/l6-crop-search-resize.webp
    caption: "加节点搜索框：输入 ResizeImageMaskNode 之后只有一条 调整图像/掩码大小（框出）"
  - id: l6-crop-resize-total
    src: ../../assets/figures/l6-crop-resize-total.webp
    caption: "调整图像/掩码大小 近景：调整类型 选了 scale total pixels（框出），下面一行 megapixels 1.00，缩放方法 选了 lanczos（框出）。下拉里的选项是英文的"
  - id: l6-crop-link-resize
    src: ../../assets/figures/l6-crop-link-resize.webp
    caption: "图像裁剪 右边的「图像」圆点（编号 1）连到 调整图像/掩码大小 左边的「输入」圆点上（编号 2）。这一路把 330×300 放大到约 1074×976"
  - id: l6-crop-resize-to-t2t
    src: ../../assets/figures/l6-crop-resize-to-t2t.webp
    caption: "把 调整图像/掩码大小 的「已调整大小」圆点（编号 1）拖到实例顶上接着线的 image 圆点上松手（编号 2）：image 的线换成从 放大后的裁剪图 来，外补画板 那条没了"
  - id: l6-crop-search-vaeencode
    src: ../../assets/figures/l6-crop-search-vaeencode.webp
    caption: "加节点搜索框：输入 VAEEncode 之后第一条 VAE编码（框出），后面才是 VAE编码（局部重绘）、VAE编码（分块），要选第一条"
  - id: l6-crop-encode2-wires
    src: ../../assets/figures/l6-crop-encode2-wires.webp
    caption: "VAE编码 接好的样子：左边实例的「已调整大小」圆点（编号 1）连到它的「像素」（编号 2），加载VAE 的「VAE」（编号 3）连到「vae」（编号 4）"
  - id: l6-crop-encode2-latent
    src: ../../assets/figures/l6-crop-encode2-latent.webp
    caption: "把 VAE编码 右边的「Latent」圆点（编号 1）拖到实例顶上接着线的 latent_image 圆点上松手（编号 2）：latent 的线换成从 VAE编码 来，VAE编码（局部重绘） 那条没了"
  - id: l6-crop-subgraph-inside
    src: ../../assets/figures/l6-crop-subgraph-inside.webp
    caption: "进了左边实例的子图：顶栏面包屑写着 L6o / Anima T2T，里面还是那 19 个节点，K采样器 在右下"
  - id: l6-crop-denoise-085
    src: ../../assets/figures/l6-crop-denoise-085.webp
    caption: "子图里 K采样器 近景：降噪 已改成 0.85（框出）。只重画八成半，留一成半钉住姿势"
  - id: l6-crop-back-outside
    src: ../../assets/figures/l6-crop-back-outside.webp
    caption: "点面包屑上的 L6o 回到外面：面包屑没了，画布回到那 12 个节点"
  - id: l6-crop-hand-prompt
    src: ../../assets/figures/l6-crop-hand-prompt.webp
    caption: "左边实例近景：text 框里换成 masterpiece, best quality, safe, 1girl, own hands together, detailed hands, fingers, white sailor dress（框出 own hands together 和 detailed hands）。写遮罩里该有的样子"
  - id: l6-crop-hand-negative
    src: ../../assets/figures/l6-crop-hand-negative.webp
    caption: "左边实例近景：text_1 框的末尾补上了 bad hands, missing fingers（框出）"
  - id: l6-crop-prefix-hand
    src: ../../assets/figures/l6-crop-prefix-hand.webp
    caption: "保存图像 近景：文件名前缀 已改成 Anima/L6o_hand（框出）"
  - id: l6-crop-search-cropmask
    src: ../../assets/figures/l6-crop-search-cropmask.webp
    caption: "加节点搜索框：输入 CropMask 之后第一条 裁剪遮罩（框出）"
  - id: l6-crop-cropmask-placed
    src: ../../assets/figures/l6-crop-cropmask-placed.webp
    caption: "放到 图像裁剪 下面的 裁剪遮罩：x 380 / y 330 / 宽度 330 / 高度 300（框出），和 图像裁剪 同一组数"
  - id: l6-crop-link-cropmask
    src: ../../assets/figures/l6-crop-link-cropmask.webp
    caption: "加载图像 右边的「遮罩」圆点（编号 1）连到 裁剪遮罩 左边的「遮罩」圆点（编号 2），遮罩编辑器涂的那张"
  - id: l6-crop-search-resize2
    src: ../../assets/figures/l6-crop-search-resize2.webp
    caption: "加节点搜索框：输入 ResizeImageMaskNode 之后还是只有 调整图像/掩码大小 一条（框出），这一课放第二个"
  - id: l6-crop-resize2-dims
    src: ../../assets/figures/l6-crop-resize2-dims.webp
    caption: "第二个 调整图像/掩码大小 近景：调整类型 是 scale dimensions（默认），宽度 330 / 高度 300（框出），裁剪 选了 disabled（框出；默认是 center，要改），缩放方法 lanczos"
  - id: l6-crop-link-resize2
    src: ../../assets/figures/l6-crop-link-resize2.webp
    caption: "左边实例的「IMAGE」圆点（编号 1）连到 缩回 的「输入」圆点上（编号 2）。实例输出的是重绘过的那一小块（1072×976），把它缩回 330×300"
  - id: l6-crop-search-composite
    src: ../../assets/figures/l6-crop-search-composite.webp
    caption: "加节点搜索框：输入 ImageCompositeMasked 之后第一条 合成图像（遮罩）（框出）"
  - id: l6-crop-composite-wires
    src: ../../assets/figures/l6-crop-composite-wires.webp
    caption: "合成图像（遮罩） 接好的两条：加载图像 的「图像」（编号 1）连到「目标图像」（编号 2），缩回 的「已调整大小」（编号 3）连到「来源图像」（编号 4）"
  - id: l6-crop-composite-xy
    src: ../../assets/figures/l6-crop-composite-xy.webp
    caption: "合成图像（遮罩） 近景：x 380 / y 330（框出，和裁剪时同坐标）；缩放来源图像 保持关不动"
  - id: l6-crop-link-composite-mask
    src: ../../assets/figures/l6-crop-link-composite-mask.webp
    caption: "裁剪遮罩 右边的「遮罩」圆点（编号 1）连到 合成图像（遮罩） 的「遮罩」圆点上（编号 2），贴回只发生在遮罩的白处"
  - id: l6-crop-save-to-composite
    src: ../../assets/figures/l6-crop-save-to-composite.webp
    caption: "把 合成图像（遮罩） 的「IMAGE」圆点（编号 1）拖到 保存图像 接着线的 图片 圆点上松手（编号 2）：保存图像 的线换成从 贴回来，这次要存的是修好手的整图"
  - id: l6o-canvas-crop
    src: ../../assets/figures/l6o-canvas-crop.webp
    caption: "整幅画布：裁剪法接完的样子。图像裁剪 → 调整图像/掩码大小 → 实例（image 和 latent_image 两路），实例的 IMAGE → 缩回 → 合成图像（遮罩） 的 来源图像，加载图像 的 图像 和 遮罩 供给 目标图像 和 裁剪遮罩，保存图像 接 合成图像（遮罩）"
  - id: l6-crop-running-crop
    src: ../../assets/figures/l6-crop-running-crop.webp
    caption: "运行中：× 红色。裁剪法这一趟放大到约 1 MP 重绘，三十秒上下"
  - id: l6-crop-switch-turbo2
    src: ../../assets/figures/l6-crop-switch-turbo2.webp
    caption: "左边实例近景：value 那一栏的开关点成了开（框出），Turbo 8 步当对照"
  - id: l6-crop-turbo-compare
    src: ../../assets/figures/l6-crop-turbo-compare.webp
    caption: "输出目录里两张 L6o_hand 并排：开关关（Base 30 步）和开（Turbo 8 步）的两张几乎一样：带补丁链时步数差得很少，Turbo 快六倍上下"
  - id: l6-crop-switch-back
    src: ../../assets/figures/l6-crop-switch-back.webp
    caption: "左边实例近景：开关点回关（框出），主线用 Base"
  - id: l6o-search-detector
    src: ../../assets/figures/l6o-search-detector.webp
    caption: "加节点搜索框：输入 UltralyticsDetectorProvider 之后第一条 UltralyticsDetectorProvider（框出，标着 comfyui-impact-subpack）"
  - id: l6o-detector-placed
    src: ../../assets/figures/l6o-detector-placed.webp
    caption: "放下的 UltralyticsDetectorProvider：界面名就是英文，控件 model_name 默认就是 bbox/face_yolov8m.pt（框出），右边 BBOX_DETECTOR、SEGM_DETECTOR 两个输出圆点，节点底部一行 comfyui-impact-subpack 小字"
  - id: l6o-search-facedetailer
    src: ../../assets/figures/l6o-search-facedetailer.webp
    caption: "加节点搜索框：输入 FaceDetailer 之后第一条 面部细节修复（框出，标着 comfyui-impact-pack），界面里叫这个中文名"
  - id: l6o-facedetailer-placed
    src: ../../assets/figures/l6o-facedetailer-placed.webp
    caption: "放下的 面部细节修复（FaceDetailer）：一个大节点，输入 图像 / 模型 / clip / vae / 正面条件 / 负面条件 / bbox 检测器（框出必接的七个），输出 增强图像、裁剪增强图像 等；控件从 引导尺寸 512 到 循环次数 全露着"
  - id: l6o-unet-placed
    src: ../../assets/figures/l6o-unet-placed.webp
    caption: "放下的 UNet加载器：模型名称 还停在 anima-aesthetic-v1.1.safetensors（框出），要改选 anima-base-v1.0.safetensors"
  - id: l6o-clipl-placed
    src: ../../assets/figures/l6o-clipl-placed.webp
    caption: "放下的 加载CLIP：clip_name 已经是 qwen_3_06b_base.safetensors，类型 stable_diffusion，不用动"
  - id: l6o-face-pos
    src: ../../assets/figures/l6o-face-pos.webp
    caption: "第一个 CLIP文本编码 近景：text 框里是 detailed face, amber eyes, looking at viewer（框出 amber eyes）。带上这张脸要保留的特征，眼色才不变"
  - id: l6o-face-neg
    src: ../../assets/figures/l6o-face-neg.webp
    caption: "第二个 CLIP文本编码 近景：text 框里是负向模板（框出开头）"
  - id: l6o-fd-controls
    src: ../../assets/figures/l6o-fd-controls.webp
    caption: "面部细节修复 近景（要动的四处框出）：种子 42（点种子行右边的控制按钮选「固定值」）、步数 30、CFG 4、降噪 0.35；引导尺寸 512、羽化 5、bbox 检测阈值 0.5 都是默认，不动"
  - id: l6o-fd-wires
    src: ../../assets/figures/l6o-fd-wires.webp
    caption: "面部细节修复 接完线的样子：图像 ← 加载图像、模型 ← UNet加载器、clip ← 加载CLIP、vae ← 加载VAE（编号 1–4 标出）；两个 CLIP文本编码 自己的 clip 口也接在 加载CLIP 上"
  - id: l6o-fd-wires-cond
    src: ../../assets/figures/l6o-fd-wires-cond.webp
    caption: "面部细节修复 的 正面条件 ← 第一个 CLIP文本编码（编号 1）、负面条件 ← 第二个（编号 2）、bbox 检测器 ← UltralyticsDetectorProvider 的 BBOX_DETECTOR（编号 3）；从 加载CLIP 到两个 CLIP文本编码 的 clip 口的两条（编号 4–5）"
  - id: l6o-search-preview
    src: ../../assets/figures/l6o-search-preview.webp
    caption: "加节点搜索框：输入 PreviewImage 之后第一条 预览图像（框出）"
  - id: l6o-preview-wired
    src: ../../assets/figures/l6o-preview-wired.webp
    caption: "把 面部细节修复 的「裁剪增强图像」圆点（编号 1）连到 预览图像 的「图像」圆点上（编号 2），运行以后这里显示抠出来的那张小脸"
  - id: l6o-fd-to-save
    src: ../../assets/figures/l6o-fd-to-save.webp
    caption: "把 面部细节修复 的「增强图像」圆点（编号 1）拖到 保存图像 接着线的 图片 圆点上松手（编号 2）：保存图像 的线换成从 修脸来"
  - id: l6o-prefix-face
    src: ../../assets/figures/l6o-prefix-face.webp
    caption: "保存图像 近景：文件名前缀 已改成 Anima/L6o_face（框出）"
  - id: l6o-running-face
    src: ../../assets/figures/l6o-running-face.webp
    caption: "运行中：× 红色。修脸这一趟检测加抠图重绘，半分钟上下"
  - id: l6o-face-035
    src: ../../assets/figures/l6o-face-035.webp
    caption: "脸部近景（左 修之前，右 降噪 0.35）：眼睛还是琥珀色，睫毛和轮廓更清楚：例句里的 amber eyes 把眼色钉住了"
  - id: l6o-face-045
    src: ../../assets/figures/l6o-face-045.webp
    caption: "脸部近景（左 0.35，右 0.45）：眼色都还在，0.45 的嘴型和表情略有变化：重画得多，就越容易不像本人"
  - id: l6o-detector2-placed
    src: ../../assets/figures/l6o-detector2-placed.webp
    caption: "第二个 UltralyticsDetectorProvider：model_name 选了 bbox/hand_yolov8s.pt（框出）"
  - id: l6o-search-bboxsegs
    src: ../../assets/figures/l6o-search-bboxsegs.webp
    caption: "加节点搜索框：输入 BboxDetectorSEGS 之后第一条 BBOX 检测器 (SEGS)（框出，标着 comfyui-impact-pack）"
  - id: l6o-bboxsegs-placed
    src: ../../assets/figures/l6o-bboxsegs-placed.webp
    caption: "放下的 BBOX 检测器 (SEGS)：输入 bbox 检测器、图像，输出 SEGS；控件 阈值 0.5 / 扩张 10 / 裁剪系数 3 / 最小检测尺寸 10 / 标签 all（框出 标签：保持 all 不动，改了别的词一只手都检不出来）"
  - id: l6o-search-deforeach
    src: ../../assets/figures/l6o-search-deforeach.webp
    caption: "加节点搜索框：输入 DetailerForEach 之后第一条 Detailer (SEGS)（框出），下面是 Detailer 调试 系列"
  - id: l6o-deforeach-placed
    src: ../../assets/figures/l6o-deforeach-placed.webp
    caption: "放下的 Detailer (SEGS)：输入 图像 / segs / 模型 / clip / vae / 正面条件 / 负面条件，输出只有 图像 一个圆点（框出）。没有抠图输出，要看单张得用 Detailer 调试 (SEGS)"
  - id: l6o-deforeach-controls
    src: ../../assets/figures/l6o-deforeach-controls.webp
    caption: "Detailer (SEGS) 近景（要动的四处框出）：种子 42（控制按钮选「固定值」）、步数 30、CFG 4、降噪 0.4；引导尺寸 512 默认不动"
  - id: l6o-handfix-wires
    src: ../../assets/figures/l6o-handfix-wires.webp
    caption: "修手链接完线的样子：UltralyticsDetectorProvider② 的 BBOX_DETECTOR → BBOX 检测器 (SEGS) 的 bbox 检测器（编号 1），加载图像 的 图像 → 它的 图像（编号 2），它的 SEGS → Detailer (SEGS) 的 segs（编号 3），加载图像 的 图像 → Detailer (SEGS) 的 图像（编号 4）；模型 / clip / vae 同前三个加载器（编号 5–7）"
  - id: l6o-hand-pos
    src: ../../assets/figures/l6o-hand-pos.webp
    caption: "第三个 CLIP文本编码 近景：text 框里是 detailed hands, own hands together（框出）；它自己的 clip 口接 加载CLIP，输出接 Detailer (SEGS) 的 正面条件"
  - id: l6o-handfix-to-save
    src: ../../assets/figures/l6o-handfix-to-save.webp
    caption: "把 Detailer (SEGS) 的「IMAGE」圆点（编号 1）拖到 保存图像 接着线的 图片 圆点上松手（编号 2）：保存图像 的线换成从 修手来"
  - id: l6o-prefix-handfix
    src: ../../assets/figures/l6o-prefix-handfix.webp
    caption: "保存图像 近景：文件名前缀 已改成 Anima/L6o_handfix（框出）"
  - id: l6o-running-handfix
    src: ../../assets/figures/l6o-running-handfix.webp
    caption: "运行中：× 红色。检测出两只手、各抠出来重绘，半分钟上下"
  - id: l6o-handfix-result
    src: ../../assets/figures/l6o-handfix-result.webp
    caption: "手部近景（左 修之前，右 Detailer (SEGS) 之后）：指缝更清楚、轮廓更实，手还是那双手，贴回没有缝"
  - id: l6o-lab-log
    src: ../../assets/figures/l6o-lab-log.webp
    caption: "实验记录本：「生成扫描」其它变量五行（一个实验 ID），目的 写 扩画布 / 裁剪修手 / Detailer，分辨率 1024，文件名或目录 Anima/L6o_wide ~ L6o_handfix，结论 一列手写"
  - id: l6o-baseline
    src: ../../assets/figures/l6o-baseline.webp
    caption: "实验记录本最下面的「今日基线」表：新的一行 模型 / LoRA base-v1.0、euler / simple、cfg 4、steps 30、denoise 1，复盘 一栏写着这一课的三条链"
  - id: l6-outpaint-before
    src: ../../assets/figures/l6-outpaint-before.webp
    caption: "扩图前：横图与 外补画板 补出的边（MASK 白 = 新区域）。你在 预览遮罩 里看到的是右边那格的样子"
    group: 扩图
  - id: l6-outpaint-after
    src: ../../assets/figures/l6-outpaint-after.webp
    caption: "扩图后：方图，上下补出樱花枝和落花小径，新区域与原图风格一致"
    group: 扩图
  - id: l6-crop-hand
    src: ../../assets/figures/l6-crop-hand.webp
    caption: "裁剪法修手三联：裁出的小块 | 放大到约 1 MP 重绘 | 贴回整图。重绘只发生在遮罩的白处，贴回坐标用裁剪时的 x / y"
    group: 裁剪法
  - id: l6-detailer
    src: ../../assets/figures/l6-detailer.webp
    caption: "FaceDetailer 修脸前后（局部放大）：降噪 0.35 起步，例句带 amber eyes 眼色不变"
    group: Detailer
transfers: true
sources:
  - badge: 官方
    url: https://docs.comfy.org/zh/tutorials/basic/outpaint
    note: 官方扩图教程：外补画板 → 局部重绘
  - badge: 社区
    url: https://github.com/ltdrdata/ComfyUI-Impact-Pack
    note: "Impact Pack：FaceDetailer、DetailerForEach、BboxDetectorSEGS；HandDetailer 类不存在，修手用 Provider + BboxDetectorSEGS + DetailerForEach 拼"
  - badge: 社区
    url: https://github.com/ltdrdata/ComfyUI-Impact-Subpack
    note: "Impact Subpack：只提供 UltralyticsDetectorProvider 一个节点；检测模型只认安装目录的 models\\ultralytics\\ 文件夹"
  - badge: 官方
    url: https://docs.comfy.org/zh/tutorials/basic/inpaint
    note: 官方局部重绘教程：提示词描述遮罩区域内想出现的东西；遮罩大一圈
verified: 2026-12-08
---

上一课重绘的是图里已有的一块。这一课处理三种更具体的需要：画面不够大，扩图；区域太小涂不准，裁出来放大重绘；位置可预测的脸和手，交给节点自动找、自动修。扩图沿用上一课的重绘路线，只把遮罩换成 外补画板 给的；裁剪法把一块裁出来放大重绘再贴回；Detailer 做的其实就是裁剪法的自动化。

## 出一张横图

扩图要有横图。学习者手里没有现成的，从节点库的蓝图再放一个 Anima T2T 实例现出一张，另存工作流从 L6 开始。

#### 第 1 步 点侧栏的「工作流」，点 L6

点侧栏的「工作流」，在列表里点 L6。

你会看到：画布上是 04-02 存下时的样子（56%）：左边 Painter，中间 加载图像、Anima T2T、保存图像、图像对比，下面 扩展遮罩、预览遮罩、VAE编码（局部重绘）、加载VAE、空Latent图像、获取图像尺寸。加载图像 的预览是灰的，写着「图像加载失败」。

不对的话：加载图像 显示「图像加载失败」。正常：上一课收场删了它存的图。这一课重新出图，到第 15 步选上新图就没了；现在点「运行」也跑不动，先往下做。

![l6o-canvas-opened](figure:l6o-canvas-opened)

#### 第 2 步 点「工作流」面板右上角的 ×，把面板收起来

点左侧「工作流」面板右上角的 ×。

你会看到：面板收起来，画布从左边图标栏旁边开始，所有节点整个露出来。

不对的话：面板已经关着，跳过这一步。

![l6o-panel-closed](figure:l6o-panel-closed)

一会儿要框选 Painter，面板开着会把它压住。

#### 第 3 步 在 L6 的标签页上点右键，点「另存为」，输入 `L6o`

把鼠标放到顶栏 L6 那张标签页上，点右键，点菜单里的「另存为」。输入框里预填着 L6 且已经全选，直接输入 `L6o`，点「确认」。

你会看到：多出一个叫 L6o 的标签页，L6 的标签页还在：另存是新开一张，L6 原样留着。

不对的话：输入框里的字变成了 L6L6o 这样的两截。点了一下输入框，把全选打掉了，字接在后面。全选重输：点进框，按 `Ctrl+A`，重新输入 `L6o`。

![l6o-tab-l6o](figure:l6o-tab-l6o)

#### 第 4 步 按住 `Ctrl`，从 Painter 左上方的空白处拖到它的右下角

按住 `Ctrl`，在 Painter 左上方的空白处按住左键，拖到 Painter 的右下角外面松手。

你会看到：Painter 带白边，外面一圈虚线框，虚线框上方浮出一条工具栏；右侧面板的标题换成了 Painter。

不对的话：画布动了，节点没带白边。没按 `Ctrl`，空白处拖动是挪画布（01-02 记过）。按 `Ctrl+Z` 退回，按住 `Ctrl` 重拖。

![l6o-box-painter](figure:l6o-box-painter)

#### 第 5 步 按 `Delete`

按 `Delete`。

你会看到：Painter 没了。Anima T2T 的 image 口换成从 加载图像 直接来（ComfyUI 把两头的线接回来了，03-04 和 04-02 都见过）；它 mask 口和 预览遮罩 的线直接消失：Painter 没有遮罩输入口，接不回来，这一课也不用它们。

![l6o-painter-deleted](figure:l6o-painter-deleted)

#### 第 6 步 按住 `Ctrl` 框选 扩展遮罩，按 `Delete`

按住 `Ctrl`，在 扩展遮罩 左上方的空白处按住左键，拖到它的右下角外面松手，按 `Delete`。

你会看到：扩展遮罩 没了。加载图像 的 遮罩 直接接到 VAE编码（局部重绘） 的 遮罩 上，两头都是遮罩，接得回来。

![l6o-growmask-deleted](figure:l6o-growmask-deleted)

#### 第 7 步 按住 `Ctrl` 框选 空Latent图像 和 获取图像尺寸，按 `Delete`

按住 `Ctrl`，从这两个节点的左上方拖到右下角（框别碰到左边的 加载VAE 和右边的 Anima T2T），按 `Delete`。

你会看到：两个节点没了，实例的 latent_image 口空了（这条线的上游删了）。画布上剩 加载图像、Anima T2T、保存图像、图像对比、预览遮罩、VAE编码（局部重绘）、加载VAE 七个节点。VAE编码（局部重绘） 和 加载VAE 别删，扩图要用。

![l6o-canvas-cleaned](figure:l6o-canvas-cleaned)

#### 第 8 步 点侧栏「节点」，在 子图蓝图 里把 Anima T2T 拖到画布右上空白处放下

点侧栏的「节点」，在树里展开 子图蓝图 → 我的蓝图 → User，按住 Anima T2T 那一行，拖到画布右上方的空白处松手。

你会看到：一个新的 Anima T2T 实例落在松手的位置。它比左边那个大、控件全露着，行名是英文：positive_prompt、negative_prompt、width、height、seed、turbo_mode、turbo_lora。

不对的话：侧栏盖住了画布左半。再点一下「节点」把侧栏收掉。

不对的话：实例落在了右侧面板后面。第 2 步收的是左边的面板；右侧面板开着的话，点右上角「开关属性面板」收掉，或者按住画布空白处往左拖两下把它露出来。

![l6o-blueprint-drop](figure:l6o-blueprint-drop)

从节点库的蓝图再放一个实例，是 03-03「从蓝图起」的做法：蓝图是发布到节点库的整条文生图链（17 个内层节点、没有补丁），放出来的实例自带全部控件。左边那个实例是 L6 里带来的，这一课真正修图用的都是它；新放的这个只管出图。

#### 第 9 步 把新实例的 height 改成 576

点新实例 height 的数字框，`Ctrl+A`，输入 `576`，回车。width 保持 1024 不动。

你会看到：height 一栏显示 576。1024×576 就是横图，出图快，补边后正好约 1 MP。

![l6o-blueprint-576](figure:l6o-blueprint-576)

#### 第 10 步 把新实例的 seed 改成 42

点新实例 seed 的数字框，`Ctrl+A`，输入 `42`，回车。

你会看到：seed 一栏显示 42。这一行只有数字框，没有「固定值」下拉。种子走输入口时内层的随机控制不起作用，填了就固定。

![l6o-blueprint-seed](figure:l6o-blueprint-seed)

#### 第 11 步 点新实例的 positive_prompt，`Ctrl+A`，输入模板 A 全文

点新实例的 positive_prompt 框，`Ctrl+A`，输入下面这句，回车。

```
masterpiece, best quality, score_7, newest, highres, safe, 1girl, solo, long black hair, amber eyes, white sailor dress, hair ribbon, standing, looking at viewer, gentle smile, upper body, outdoors, cherry blossoms, wind, sunlight, depth of field
```

你会看到：positive_prompt 框里换成模板 A 全文。negative_prompt 还是负向模板，不动。turbo_mode 的开关保持关。

![l6o-blueprint-prompt](figure:l6o-blueprint-prompt)

#### 第 12 步 把新实例的 IMAGE 连到 保存图像 的 图片

从新实例右边的「IMAGE」圆点按住左键，拖到 保存图像 接着线的「图片」圆点上松手。

你会看到：保存图像 的线换成从新实例来，左边实例那条没了。

![l6o-wide-to-save](figure:l6o-wide-to-save)

#### 第 13 步 把 保存图像 的 前缀改成 `Anima/L6o_wide`

点 保存图像 的「文件名前缀」文本框，`Ctrl+A`，输入 `Anima/L6o_wide`，回车。

你会看到：框里显示 Anima/L6o_wide。

![l6o-prefix-wide](figure:l6o-prefix-wide)

现在画布上是这样：

![l6o-canvas-wide](figure:l6o-canvas-wide)

#### 第 14 步 点「运行」

点顶栏的「运行」。

你会看到：「运行」旁边的 × 变成红色（取消），「1 个活动任务」。新实例带蓝框，顶上一条细细的进度条。

![l6o-running-wide](figure:l6o-running-wide)

#### 第 15 步 等 × 变回灰色

等「运行」旁边的 × 变回灰色。1024×576 30 步，十几秒。

你会看到：保存图像 里出一张 1024×576 的横图：黑发少女半身，两侧樱花。同提示词同种子但尺寸不同，构图不一样，正常。

![l6o-wide-result](figure:l6o-wide-result)

#### 第 16 步 点 加载图像 的 图像 一栏，选 `L6o_wide_00001_.png`

点 加载图像 的 图像 一栏，在弹出的选图面板里点 `L6o_wide_00001_.png`。

你会看到：面板关了，加载图像 的预览换成这张横图，「图像加载失败」没有了。

不对的话：面板里没有这张图。它在输出目录里，要先复制进 input 文件夹：打开文件管理器，从输出目录的 Anima 文件夹把 `L6o_wide_00001_.png` 复制到 input 文件夹（03-01「接上图生图」那一节的做法），关掉面板重新打开再选。列表太长就点「已导入」页签。

![l6o-load-wide](figure:l6o-load-wide)

## 扩图

扩图沿用上一课的重绘路线：原图和遮罩从 外补画板 来，latent 还是 VAE编码（局部重绘） 编的。外补画板 给出「补了边的图」和「新区域的遮罩」，其余和 04-02 路线 B 一样。

#### 第 17 步 在 加载图像 右下方双击，输入 `ImagePadForOutpaint`，回车

在 加载图像 右下方的空白处双击，输入 `ImagePadForOutpaint`，回车。

你会看到：搜索框里第一条 外补画板。回车后节点跟着鼠标走。

![l6o-search-pad](figure:l6o-search-pad)

外补画板 给图四周补边：输出补边后的图，和新区域的遮罩（白 = 新补的区域）。放到哪里都行，但别放在 加载图像 的正下方：一会儿会压住 VAE编码（局部重绘） 的圆点，线接不上。

#### 第 18 步 把 外补画板 放到 加载图像 右边、预览遮罩 上方，点一下

把 外补画板 放到 加载图像 右边、预览遮罩 上方那块空白，点一下。

你会看到：左边 图像 一个输入圆点；四行 左 0 / 上 0 / 右 0 / 下 0；下面一行「显示高级输入」。右边两个输出圆点：图像 和 遮罩，遮罩是第二个。

![l6o-pad-placed](figure:l6o-pad-placed)

四行的数字是各边补多少，`feathering` 控制新旧区域的过渡宽度，默认 40，折在「显示高级输入」里，这一课不动。下面这张对照：横图和补边后的图（遮罩白 = 新区域）拼在一起的样子。

![l6-outpaint-before](figure:l6-outpaint-before)

#### 第 19 步 把 加载图像 的 图像 连到 外补画板 的 图像

从 加载图像 右边的「图像」圆点按住左键，拖到 外补画板 左边的「图像」圆点上松手。

你会看到：线连上了。

![l6o-link-pad-image](figure:l6o-link-pad-image)

#### 第 20 步 把 上 和 下 改成 224

点 外补画板 的 上 数字框，`Ctrl+A`，输入 `224`，回车；下 同样输入 `224`。左 和 右 保持 0。

你会看到：上 224 / 下 224 / 左 0 / 右 0。576 + 224 + 224 = 1024，补完正好方图。

![l6o-pad-224](figure:l6o-pad-224)

#### 第 21 步 把 外补画板 的 IMAGE 拖到实例的 image 口上松手

从 外补画板 右边的「图像」圆点按住左键，拖到左边实例顶上接着线的 image 圆点上松手。

你会看到：image 的线换成从 外补画板 来，加载图像 那条没了。

![l6o-pad-image-t2t](figure:l6o-pad-image-t2t)

#### 第 22 步 把 外补画板 的 遮罩 拖到实例的 mask 口上松手

从 外补画板 右边第二个「遮罩」圆点按住左键，拖到实例顶上空着的 mask 圆点上松手。

你会看到：线连上了。

不对的话：拖的是上面那个圆点。第二个才是遮罩；接成图像，重绘就没有新区域的遮罩了。

![l6o-pad-mask-t2t](figure:l6o-pad-mask-t2t)

#### 第 23 步 把 外补画板 的 遮罩 再拖一条，连到 预览遮罩 的 遮罩

从 外补画板 的「遮罩」圆点再拖一条出来，连到 预览遮罩 的「遮罩」圆点上。

你会看到：线连上了。预览遮罩 里还没有图，运行以后才出。

![l6o-pad-mask-preview](figure:l6o-pad-mask-preview)

#### 第 24 步 把 VAE编码（局部重绘） 的 像素 改接 外补画板 的 IMAGE

把 外补画板 的「图像」圆点拖到 VAE编码（局部重绘） 接着线的「像素」圆点上松手。

你会看到：像素 的线换成从 外补画板 来，加载图像 那条没了。

![l6o-encode-pixels](figure:l6o-encode-pixels)

#### 第 25 步 把 VAE编码（局部重绘） 的 遮罩 改接 外补画板 的 遮罩

把 外补画板 的「遮罩」圆点拖到 VAE编码（局部重绘） 接着线的「遮罩」圆点上松手。

你会看到：遮罩 的线换成从 外补画板 来，加载图像 那条没了。它那一栏的 扩展遮罩 6 是默认，不动。

![l6o-encode-mask](figure:l6o-encode-mask)

#### 第 26 步 把 VAE编码（局部重绘） 的 Latent 连到实例的 latent_image

从 VAE编码（局部重绘） 右边的「Latent」圆点按住左键，拖到实例顶上空着的 latent_image 圆点上松手。

你会看到：线连上了。实例顶上三个口 image、mask、latent_image 现在全接着线。

![l6o-encode-latent](figure:l6o-encode-latent)

#### 第 27 步 点左边实例的 text，`Ctrl+A`，输入模板 A 全文加场景句

点左边实例的 text 框，`Ctrl+A`，输入下面这句，回车。

```
masterpiece, best quality, score_7, newest, highres, safe, 1girl, solo, long black hair, amber eyes, white sailor dress, hair ribbon, standing, looking at viewer, gentle smile, upper body, outdoors, cherry blossoms, wind, sunlight, depth of field, cherry tree branches above, fallen petals on the ground below, detailed background, scenery
```

你会看到：text 框里换成模板 A 全文，末尾多了樱花枝和落花的一句。

![l6o-outpaint-prompt](figure:l6o-outpaint-prompt)

**扩图要描述整张画面，不只是新区域**。模型是对照着“整张图应该长什么样”来补边的：新区域从一块灰底起稿，靠整图提示词和控制图长出内容，只写“上方是樱花枝”不够。

#### 第 28 步 把 strength 改回 1.00

点左边实例最下面 strength 的数字框，`Ctrl+A`，输入 `1.00`，回车。

你会看到：框里显示 1.00。扩图的补边靠模型自己长，强度拉满；上一课重绘留的 0.65 是给物件让路的。

![l6o-strength-100](figure:l6o-strength-100)

#### 第 29 步 把 开关 关上

点左边实例 value 那一栏的开关。

你会看到：开关变成关。04-02 课尾是开着的（Turbo 8 步）；关是 Base 30 步 / cfg 4，出成品用。

![l6o-switch-off](figure:l6o-switch-off)

#### 第 30 步 把 保存图像 的 图片 改接左边实例的 IMAGE

从左边实例右边的「IMAGE」圆点按住左键，拖到 保存图像 接着线的「图片」圆点上松手。

你会看到：保存图像 的线换成从左边实例来，蓝图实例那条没了。扩完图要存的是这一张。

![l6o-save-to-t2t](figure:l6o-save-to-t2t)

#### 第 31 步 把 保存图像 的 前缀改成 `Anima/L6o_outpaint`

点 保存图像 的「文件名前缀」文本框，`Ctrl+A`，输入 `Anima/L6o_outpaint`，回车。

你会看到：框里显示 Anima/L6o_outpaint。

![l6o-prefix-outpaint](figure:l6o-prefix-outpaint)

现在画布上是这样：

![l6o-canvas-outpaint](figure:l6o-canvas-outpaint)

#### 第 32 步 点「运行」，等 × 变回灰色

点顶栏的「运行」，等「运行」旁边的 × 变回灰色。扩图这一趟要从头采样，四十来秒。

你会看到：保存图像 里出一张 1024×1024 的方图：上面补出樱花枝，下面补出落花小径，风格和原图一致，没有硬边。预览遮罩 里是黑底、上下两条白带。

不对的话：保存图像 里出的还是那张横图。第 30 步的线没改过来，保存图像 还接着蓝图实例。

![l6o-running-outpaint](figure:l6o-running-outpaint)

![l6o-pad-mask](figure:l6o-pad-mask)

![l6-outpaint-after](figure:l6-outpaint-after)

预览遮罩 读图：白 = 补出来的新区域，上下各 224 像素。成图读图：新区域从 0.5 灰起稿，靠整图提示词和控制图长出内容；没涂的地方只过了 VAE 一个来回，看不出变化。补边后 1024×1024 约 1.05 MP。

## 裁剪法修手

先把底图换成一张手有毛病的：还是用蓝图实例现出，改提示词、换种子。然后在 遮罩编辑器 里把手涂出来，裁成小块放大重绘，再贴回。

#### 第 33 步 点蓝图实例的 positive_prompt，`Ctrl+A`，输入 hands 配方的整句

点蓝图实例的 positive_prompt 框，`Ctrl+A`，输入下面这句，回车。

```
masterpiece, best quality, score_7, newest, highres, safe, 1girl, solo, long black hair, amber eyes, white sailor dress, hair ribbon, own hands together, cowboy shot, looking at viewer, gentle smile, upper body, outdoors, cherry blossoms, wind, sunlight, depth of field
```

你会看到：positive_prompt 框里换成这句：模板 A 把 standing 换成 cowboy shot、加上 own hands together，人物变小、双手进画面。

![l6-crop-hands-prompt](figure:l6-crop-hands-prompt)

#### 第 34 步 把 seed 改成 88、height 改回 1024

点蓝图实例 seed 的数字框，`Ctrl+A`，输入 `88`，回车；height 同样输入 `1024`。

你会看到：seed 88、height 1024。又回到方图。

![l6-crop-hands-seed](figure:l6-crop-hands-seed)

#### 第 35 步 把 保存图像 的 图片 改接蓝图实例的 IMAGE

从蓝图实例右边的「IMAGE」圆点按住左键，拖到 保存图像 接着线的「图片」圆点上松手。

你会看到：保存图像 的线换成从蓝图实例来，这次要出的是 hands 底图。

![l6-crop-save-to-blueprint](figure:l6-crop-save-to-blueprint)

#### 第 36 步 把 前缀改成 `Anima/L6o_hands`

点 保存图像 的「文件名前缀」文本框，`Ctrl+A`，输入 `Anima/L6o_hands`，回车。

你会看到：框里显示 Anima/L6o_hands。

![l6-crop-prefix-hands](figure:l6-crop-prefix-hands)

#### 第 37 步 点「运行」，等 × 变回灰色

点顶栏的「运行」，等 × 变回灰色。1024×1024 30 步，二十五秒上下。

你会看到：保存图像 里出一张新图：双手合十举在胸前，指头有点糊在一起，就是要修的手。

不对的话：出来的还是上一张横图。第 35 步的线没改过来。

![l6-crop-running-hands](figure:l6-crop-running-hands)

![l6-crop-hands-result](figure:l6-crop-hands-result)

你的图里手的位置不会和这张一模一样。记住手在画面中的大概位置，后面裁剪框的四个数照你自己的手填。

#### 第 38 步 点 加载图像 的 图像 一栏，选 `L6o_hands_00001_.png`

点 加载图像 的 图像 一栏，在选图面板里点 `L6o_hands_00001_.png`。

你会看到：加载图像 的预览换成这张 hands 底图。

不对的话：面板里没有。先到输出目录把它复制进 input 文件夹（第 16 步的做法），关掉面板重开再选。

![l6-crop-load-hands](figure:l6-crop-load-hands)

#### 第 39 步 在 加载图像 上点右键，点「用遮罩编辑器打开」

在 加载图像 上点右键，把菜单往下滚，点「用遮罩编辑器打开」。

你会看到：全屏的遮罩编辑器，中间是 hands 底图；画笔 默认选中，右上 保存 / 取消。

不对的话：菜单里找不到这一项。它排在最下面，窗口不够高时看不见。鼠标放到菜单上，滚轮向下滚一下再点。

![l6-crop-maskeditor-open](figure:l6-crop-maskeditor-open)

#### 第 40 步 把 厚度 改成 100

点「笔刷设置」里 厚度 的数字框，`Ctrl+A`，输入 `100`，回车。

你会看到：厚度 一栏显示 100，下面的滑块走到右边。

![l6-crop-maskeditor-thickness](figure:l6-crop-maskeditor-thickness)

#### 第 41 步 在手上按住左键来回涂，比手大一圈

把鼠标放到手上，按住左键来回涂，两只手都涂到，范围比手大一圈。

你会看到：涂过的地方盖着一层暗色；鼠标下面是一个圆圈（画笔的大小）。

不对的话：涂到脸上去了。点顶上的 撤回，或者换 橡皮 擦掉。

![l6-crop-maskeditor-painted](figure:l6-crop-maskeditor-painted)

#### 第 42 步 点「保存」

点右上的「保存」。

你会看到：编辑器关了，回到画布。加载图像 的 图像 一栏换成 clipspace 开头的文件名（一栏窄，只露出 clipspace-pa…），预览里涂过的手那块是黑的。input 文件夹里多出四个 clipspace 开头的文件，收尾不用管它们。

![l6-crop-maskeditor-saved](figure:l6-crop-maskeditor-saved)

#### 第 43 步 在 加载图像 右边双击，输入 `ImageCropV2`，回车，放到 加载图像 下面

在空白处双击，输入 `ImageCropV2`，回车，把 图像裁剪 放到 加载图像 的正下方，点一下。

你会看到：面板中间写着「未连接输入图像」，下面是 比例 下拉（自定义）加 X / Y / 宽度 / 高度 四个数字框。

![l6-crop-search-crop](figure:l6-crop-search-crop)

![l6-crop-placed](figure:l6-crop-placed)

图像裁剪 把一块区域裁出来单独处理，裁剪法从这里开始：小块放大到整个画布的分辨率去重绘，细节才上得去。四周留一圈余量，模型才有上下文。

#### 第 44 步 把 X 填 380、Y 填 330、宽度 填 330、高度 填 300

在 图像裁剪 的四个数字框里分别填 `380` / `330` / `330` / `300`。

你会看到：四个框显示 380 / 330 / 330 / 300。这组数按手在画面中间偏上给的，四周留了余量。

不对的话：还没接图就去碰 比例 下拉，区域会被算成 16 × 16（03-05 记过）。碰了就把 比例 选回 自定义，重新填四个数。

不对的话：你的手不在画面中间。把四个数改成框住你的手加余量的那块，记住这组数：裁剪遮罩 和贴回的 x / y 都用同一组。

![l6-crop-box-380330](figure:l6-crop-box-380330)

#### 第 45 步 把 加载图像 的 图像 连到 图像裁剪 的 图像

从 加载图像 右边的「图像」圆点再拖一条，连到 图像裁剪 左边的「图像」圆点上。

你会看到：线连上了。裁出来的小图要运行以后才出现在节点里。

![l6-crop-link-crop](figure:l6-crop-link-crop)

#### 第 46 步 在 图像裁剪 下面双击，输入 `ResizeImageMaskNode`，放到它下面

在空白处双击，输入 `ResizeImageMaskNode`，回车，把 调整图像/掩码大小 放到 图像裁剪 的正下方。调整类型 选 `scale total pixels`，缩放方法 选 lanczos（megapixels 保持 1.00）。

你会看到：调整类型 一行是 scale total pixels，下面一行 megapixels 1.00，缩放方法 lanczos。

不对的话：调整类型的下拉里全是英文。找 scale total pixels，按总像素缩放的那一个；选完节点里才多出 megapixels 那一行。

![l6-crop-search-resize](figure:l6-crop-search-resize)

![l6-crop-resize-total](figure:l6-crop-resize-total)

调整图像/掩码大小 一个口通吃图像和遮罩。04-01 和 04-02 的速查里见过它（“1024² 上是空操作”），那两课都没真用上；03-04 用的 缩放图像（像素）是另一个节点。这次底图是 330×300 的小块，放大到约 1 MP 是实打实的：330×300 会放大成 1074×976。

#### 第 47 步 把 图像裁剪 的 图像 连到 调整图像/掩码大小 的 输入

从 图像裁剪 右边的「图像」圆点按住左键，拖到 调整图像/掩码大小 左边的「输入」圆点上松手。

你会看到：线连上了。

![l6-crop-link-resize](figure:l6-crop-link-resize)

#### 第 48 步 把 调整图像/掩码大小 的 已调整大小 连到左边实例的 image 口

从 调整图像/掩码大小 右边的「已调整大小」圆点按住左键，拖到左边实例顶上接着线的 image 圆点上松手。

你会看到：image 的线换成从 放大后的裁剪图 来，外补画板 那条没了。

![l6-crop-resize-to-t2t](figure:l6-crop-resize-to-t2t)

#### 第 49 步 在 调整图像/掩码大小 下面双击，输入 `VAEEncode`，放到它下面

在空白处双击，输入 `VAEEncode`，回车，把 VAE编码 放到 调整图像/掩码大小 的正下方。

你会看到：搜索框第一条是 VAE编码（后面才是 VAE编码（局部重绘））。节点左边 像素、vae 两个圆点，右边 Latent。

![l6-crop-search-vaeencode](figure:l6-crop-search-vaeencode)

VAE编码 和 03-01 的 VAE编码 是同一个节点，把图变成 latent。带“哪里要重画”遮罩的那种叫 VAE编码（局部重绘），是另一个节点：裁剪法整块重绘，不用遮罩。

#### 第 50 步 把 VAE编码 的两个口接好

把 调整图像/掩码大小 的「已调整大小」连到 VAE编码 的「像素」；把 加载VAE 的「VAE」连到 VAE编码 的「vae」。

你会看到：两条线都连上了。

![l6-crop-encode2-wires](figure:l6-crop-encode2-wires)

#### 第 51 步 把 VAE编码 的 Latent 连到实例的 latent_image

从 VAE编码 右边的「Latent」圆点按住左键，拖到实例顶上接着线的 latent_image 圆点上松手。

你会看到：latent 的线换成从 VAE编码 来，VAE编码（局部重绘） 那条没了。实例的 mask 口还接着 外补画板 的遮罩，不用动它。

![l6-crop-encode2-latent](figure:l6-crop-encode2-latent)

#### 第 52 步 点左边实例底部的「进入子图」

点左边实例最底下那栏的「进入子图」。

你会看到：顶栏多出一条面包屑，写着 L6o / Anima T2T。里面还是那 19 个节点，K采样器 在右下。

![l6-crop-subgraph-inside](figure:l6-crop-subgraph-inside)

#### 第 53 步 把 K采样器 的 降噪 改成 0.85

点 K采样器 的 降噪 数字框，`Ctrl+A`，输入 `0.85`，回车。

你会看到：降噪 一栏显示 0.85。

![l6-crop-denoise-085](figure:l6-crop-denoise-085)

降噪 0.85 是重绘的松紧旋钮：1.00 从头重画（手会换个姿势），0.85 重画八成半、留一成半钉住原来的姿势。裁剪法要的是“修好这只手”，不是“换一只手”。

#### 第 54 步 点面包屑上的 L6o，回到外面

点顶栏面包屑上的 L6o。

你会看到：面包屑没了，画布回到外面的 12 个节点。

![l6-crop-back-outside](figure:l6-crop-back-outside)

#### 第 55 步 点左边实例的 text，`Ctrl+A`，输入修手的提示词

点左边实例的 text 框，`Ctrl+A`，输入下面这句，回车。

```
masterpiece, best quality, safe, 1girl, own hands together, detailed hands, fingers, white sailor dress
```

你会看到：text 框里换成这句。

![l6-crop-hand-prompt](figure:l6-crop-hand-prompt)

重绘的提示词写遮罩里该有的样子：这里就是一双交握的手，own hands together 和 detailed hands 都是给手的。

#### 第 56 步 点实例的 text_1，把句子末尾补上 `, bad hands, missing fingers`

点实例的 text_1 框，点一下句子最末尾（或按 `End`），输入 `, bad hands, missing fingers`。

你会看到：负向的末尾多了两个词。

![l6-crop-hand-negative](figure:l6-crop-hand-negative)

#### 第 57 步 把 前缀改成 `Anima/L6o_hand`

点 保存图像 的「文件名前缀」文本框，`Ctrl+A`，输入 `Anima/L6o_hand`，回车。

你会看到：框里显示 Anima/L6o_hand。

![l6-crop-prefix-hand](figure:l6-crop-prefix-hand)

#### 第 58 步 在 图像裁剪 下面双击，输入 `CropMask`，放到 调整图像/掩码大小 旁边

在空白处双击，输入 `CropMask`，回车，把 裁剪遮罩 放到 图像裁剪 的下面。x 填 `380`、y 填 `330`、宽度 填 `330`、高度 填 `300`。

你会看到：四个框和 图像裁剪 里的同一组数。

![l6-crop-search-cropmask](figure:l6-crop-search-cropmask)

![l6-crop-cropmask-placed](figure:l6-crop-cropmask-placed)

裁剪遮罩 用裁剪时的同一组坐标，把整张图的遮罩裁成小块：整图遮罩上你涂的那双手，裁完正好落在这块小图里。

#### 第 59 步 把 加载图像 的 遮罩 连到 裁剪遮罩 的 遮罩

从 加载图像 右边的「遮罩」圆点按住左键，拖到 裁剪遮罩 左边的「遮罩」圆点上松手。

你会看到：线连上了。

![l6-crop-link-cropmask](figure:l6-crop-link-cropmask)

#### 第 60 步 再放一个 调整图像/掩码大小，缩回用

在空白处再放一个 `ResizeImageMaskNode`（这一课第二个）。调整类型 保持 `scale dimensions`，宽度 填 `330`、高度 填 `300`，裁剪 选 `disabled`，缩放方法 选 lanczos。

你会看到：调整类型 scale dimensions、宽度 330 / 高度 300、裁剪 disabled、缩放方法 lanczos。

不对的话：裁剪 默认是 center。不改成 disabled，缩回来的图会被裁掉一圈，贴回就错位。

![l6-crop-search-resize2](figure:l6-crop-search-resize2)

![l6-crop-resize2-dims](figure:l6-crop-resize2-dims)

#### 第 61 步 把左边实例的 IMAGE 连到 缩回 的 输入

从左边实例右边的「IMAGE」圆点按住左键，拖到这个 调整图像/掩码大小 左边的「输入」圆点上松手。

你会看到：线连上了。实例输出的是重绘过的那一小块（1072×976），把它缩回 330×300。

![l6-crop-link-resize2](figure:l6-crop-link-resize2)

#### 第 62 步 双击放 合成图像（遮罩），接上目标图像和来源图像

在空白处双击，输入 `ImageCompositeMasked`，回车，把 合成图像（遮罩） 放到 缩回 的旁边。把 加载图像 的「图像」连到它的「目标图像」，把 缩回 的「已调整大小」连到「来源图像」。

你会看到：两条线都连上了。

![l6-crop-search-composite](figure:l6-crop-search-composite)

![l6-crop-composite-wires](figure:l6-crop-composite-wires)

合成图像（遮罩） 把重绘好的小块贴回原图：destination（目标图像）是底图，source（来源图像）是贴上去的那块。**把这一块裁出来，放大到整张画布去重绘，再缩回贴回，细节远好于在整图上涂一小块**。

#### 第 63 步 把 合成图像（遮罩） 的 x 填 380、y 填 330

点 合成图像（遮罩） 的 x 数字框，输入 `380`；y 输入 `330`。缩放来源图像 保持关，不动。

你会看到：x 380 / y 330，和裁剪时的坐标一样，贴回才不错位。

![l6-crop-composite-xy](figure:l6-crop-composite-xy)

#### 第 64 步 把 裁剪遮罩 的 遮罩 连到 合成图像（遮罩） 的 遮罩

从 裁剪遮罩 右边的「遮罩」圆点按住左键，拖到 合成图像（遮罩） 的「遮罩」圆点上松手。

你会看到：线连上了。贴回只发生在遮罩的白处（你的手），周围一圈余量不盖。

![l6-crop-link-composite-mask](figure:l6-crop-link-composite-mask)

#### 第 65 步 把 保存图像 的 图片 改接 合成图像（遮罩） 的 IMAGE

从 合成图像（遮罩） 右边的「IMAGE」圆点按住左键，拖到 保存图像 接着线的「图片」圆点上松手。

你会看到：保存图像 的线换成从 贴回来，这次要存的是修好手的整图。

![l6-crop-save-to-composite](figure:l6-crop-save-to-composite)

现在画布上是这样：

![l6o-canvas-crop](figure:l6o-canvas-crop)

#### 第 66 步 点「运行」，等 × 变回灰色

点顶栏的「运行」，等 × 变回灰色。这一趟放大到约 1 MP 重绘，三十秒上下。

你会看到：保存图像 里出一张 1024×1024 的图：手指分开了，指缝清楚，贴回的地方看不出边。

![l6-crop-running-crop](figure:l6-crop-running-crop)

![l6-crop-hand](figure:l6-crop-hand)

成图读图：重绘只发生在裁剪遮罩的白处。三件事必须对齐，贴回才不错位：裁剪遮罩 的 x / y / 宽 / 高、贴回的 x / y、缩回的宽 / 高，全是同一组数。

#### 第 67 步 点左边实例的 开关，打开 Turbo

点左边实例 value 那一栏的开关。

你会看到：开关变成开。Turbo 8 步，出图快。

![l6-crop-switch-turbo2](figure:l6-crop-switch-turbo2)

#### 第 68 步 再点「运行」，把两张图比一比

再点「运行」，等 × 变回灰。输出目录的 Anima 文件夹里现在有两张 L6o_hand 开头的图，打开比一比。

你会看到：第二张和第一张几乎一样：带补丁链的时候 Base 30 步和 Turbo 8 步差得很少，Turbo 快六倍上下。想要哪个速度自己定，主线讲的是 Base。

![l6-crop-turbo-compare](figure:l6-crop-turbo-compare)

#### 第 69 步 把 开关 关回

点左边实例 value 那一栏的开关，关回。

你会看到：开关变成关。

![l6-crop-switch-back](figure:l6-crop-switch-back)

## Detailer 修脸和手

脸和手的位置好预测：脸总在头上、手合十在胸前，交给检测器自动找。Impact Pack 的 FaceDetailer 把“找脸、裁出来放大重绘、贴回”串成一个节点；修手用 检测器 加 BBOX 检测器 (SEGS) 加 Detailer (SEGS) 三个节点拼出同一条链。

#### 第 70 步 双击放 UltralyticsDetectorProvider，放到画布右下空白处

在空白处双击，输入 `UltralyticsDetectorProvider`，回车，放到画布右下的空白处，点一下。

你会看到：一个节点，控件 model_name 默认就是 bbox/face_yolov8m.pt，右边 BBOX_DETECTOR、SEGM_DETECTOR 两个输出圆点，节点底部一行 comfyui-impact-subpack 小字。

![l6o-search-detector](figure:l6o-search-detector)

![l6o-detector-placed](figure:l6o-detector-placed)

UltralyticsDetectorProvider 把检测模型文件变成检测器。下拉里的三项都在安装目录的 models\ultralytics\ 文件夹里：bbox 下两个（脸、手），segm 下一个（人）。Desktop 共享模型目录里的同名文件它看不见。

#### 第 71 步 双击放 FaceDetailer，放到 UltralyticsDetectorProvider 的旁边

在空白处双击，输入 `FaceDetailer`，回车，放到 UltralyticsDetectorProvider 的旁边，点一下。

你会看到：一个大节点，标题是 面部细节修复，控件从 引导尺寸 到 循环次数 全露着；输入 图像 / 模型 / clip / vae / 正面条件 / 负面条件 / bbox 检测器，输出 增强图像、裁剪增强图像 等。

![l6o-search-facedetailer](figure:l6o-search-facedetailer)

![l6o-facedetailer-placed](figure:l6o-facedetailer-placed)

FaceDetailer 自动找脸：检测器框出脸，裁出来放大到 引导尺寸（默认 512），重绘完贴回，它内部就是裁剪法的自动化。脸和手的问题要放在放大之前解决：修的时候接缝小，放大后不显；先放大再修，接缝和风格差会一并放大。

#### 第 72 步 双击放 UNet加载器，模型选 anima-base-v1.0.safetensors

在空白处双击，输入 `UNETLoader`，回车，放到 FaceDetailer 的左边。模型名称 选 `anima-base-v1.0.safetensors`。

你会看到：模型名称 显示 anima-base-v1.0.safetensors。

不对的话：放下来默认是 anima-aesthetic-v1.1.safetensors。 aesthetics 是另一种画风，重绘会对不上原图，改选 base。

![l6o-unet-placed](figure:l6o-unet-placed)

#### 第 73 步 双击放 加载CLIP，放到 UNet加载器 下面

在空白处双击，输入 `CLIPLoader`，回车，放到 UNet加载器 的正下方，点一下。

你会看到：clip_name 已经是 qwen_3_06b_base.safetensors，类型 stable_diffusion，不用动。

![l6o-clipl-placed](figure:l6o-clipl-placed)

实例不往外露模型和 CLIP，FaceDetailer 的 模型 和 clip 口要单独喂，所以加这两个加载器；vae 接已有的 加载VAE。

#### 第 74 步 双击放 CLIP文本编码，text 输入修脸的例句

在空白处双击，输入 `CLIPTextEncode`，回车，放到 FaceDetailer 的左上。点它的 text 框，输入 `detailed face, amber eyes, looking at viewer`。

你会看到：text 框里是这句。

![l6o-face-pos](figure:l6o-face-pos)

**Detailer 的提示词要带这张脸要保留的特征**。amber eyes 不写，重画的眼睛就不一定是琥珀色：修脸修成别人比不修还糟。

#### 第 75 步 再放一个 CLIP文本编码，text 输入负向模板

再放一个 `CLIPTextEncode`，放到第一个旁边。点它的 text 框，输入 `worst quality, low quality, score_1, score_2, score_3, blurry, jpeg artifacts, sepia`。

你会看到：text 框里是负向模板。

![l6o-face-neg](figure:l6o-face-neg)

#### 第 76 步 把 FaceDetailer 的控件改成这一课的值

种子 数字框输入 `42`，点种子行右边的控制按钮，选「固定值」；步数 输入 `30`；CFG 输入 `4`；降噪 输入 `0.35`。

你会看到：种子 42（控制按钮显示 固定值）、步数 30、CFG 4、降噪 0.35。引导尺寸 512、羽化 5、bbox 检测阈值 0.5 都是默认，不动。

![l6o-fd-controls](figure:l6o-fd-controls)

#### 第 77 步 把 加载图像 的 图像 连到 FaceDetailer 的 图像

从 加载图像 右边的「图像」圆点按住左键，再拖一条，连到 FaceDetailer 的「图像」圆点上松手。

你会看到：线连上了。

![l6o-fd-wires](figure:l6o-fd-wires)

#### 第 78 步 把 UNet加载器 的 模型 连到 FaceDetailer 的 模型

从 UNet加载器 右边的「模型」圆点按住左键，拖到 FaceDetailer 的「模型」圆点上松手。

你会看到：线连上了。

![l6o-fd-wires](figure:l6o-fd-wires)

#### 第 79 步 把 加载CLIP 的 CLIP 连到 FaceDetailer 的 clip

从 加载CLIP 右边的「CLIP」圆点按住左键，拖到 FaceDetailer 的「clip」圆点上松手。

你会看到：线连上了。

![l6o-fd-wires](figure:l6o-fd-wires)

#### 第 80 步 把 加载VAE 的 VAE 连到 FaceDetailer 的 vae

从 加载VAE 右边的「VAE」圆点按住左键，拖到 FaceDetailer 的「vae」圆点上松手。

你会看到：线连上了。

![l6o-fd-wires](figure:l6o-fd-wires)

#### 第 81 步 把第一个 CLIP文本编码 的 条件 连到 FaceDetailer 的 正面条件

从第一个 CLIP文本编码 右边的「条件」圆点按住左键，拖到 FaceDetailer 的「正面条件」圆点上松手。

你会看到：线连上了。

![l6o-fd-wires-cond](figure:l6o-fd-wires-cond)

#### 第 82 步 把第二个 CLIP文本编码 的 条件 连到 FaceDetailer 的 负面条件

从第二个 CLIP文本编码 右边的「条件」圆点按住左键，拖到 FaceDetailer 的「负面条件」圆点上松手。

你会看到：线连上了。

![l6o-fd-wires-cond](figure:l6o-fd-wires-cond)

#### 第 83 步 把 UltralyticsDetectorProvider 的 BBOX_DETECTOR 连到 FaceDetailer 的 bbox 检测器

从 UltralyticsDetectorProvider 右边的「BBOX_DETECTOR」圆点按住左键，拖到 FaceDetailer 的「bbox 检测器」圆点上松手。

你会看到：线连上了。

![l6o-fd-wires-cond](figure:l6o-fd-wires-cond)

#### 第 84 步 把 加载CLIP 的 CLIP 连到第一个 CLIP文本编码 的 clip

从 加载CLIP 右边的「CLIP」圆点再拖一条，连到第一个 CLIP文本编码 的「clip」圆点上松手。

你会看到：线连上了。

![l6o-fd-wires-cond](figure:l6o-fd-wires-cond)

#### 第 85 步 把 加载CLIP 的 CLIP 再拖一条，连到第二个 CLIP文本编码 的 clip

从 加载CLIP 右边的「CLIP」圆点再拖一条，连到第二个 CLIP文本编码 的「clip」圆点上松手。

你会看到：线连上了。

不对的话：点了「运行」什么都没存、也没有报错弹层。这两个 clip 口漏接了：服务端悄悄不执行，接上再运行。

![l6o-fd-wires-cond](figure:l6o-fd-wires-cond)

#### 第 86 步 双击放 预览图像，把 裁剪增强图像 连过去

在空白处双击，输入 `PreviewImage`，回车，放到 FaceDetailer 的右边。把 FaceDetailer 的「裁剪增强图像」连到 预览图像 的「图像」。

你会看到：线连上了。运行以后 预览图像 里显示抠出来的那张小脸。

![l6o-search-preview](figure:l6o-search-preview)

![l6o-preview-wired](figure:l6o-preview-wired)

#### 第 87 步 把 FaceDetailer 的 增强图像 连到 保存图像 的 图片

从 FaceDetailer 的「增强图像」圆点按住左键，拖到 保存图像 接着线的「图片」圆点上松手。

你会看到：保存图像 的线换成从 修脸来。

![l6o-fd-to-save](figure:l6o-fd-to-save)

#### 第 88 步 把 前缀改成 `Anima/L6o_face`

点 保存图像 的「文件名前缀」文本框，`Ctrl+A`，输入 `Anima/L6o_face`，回车。

你会看到：框里显示 Anima/L6o_face。

![l6o-prefix-face](figure:l6o-prefix-face)

#### 第 89 步 点「运行」，等 × 变回灰色

点顶栏的「运行」，等 × 变回灰色。修脸这一趟检测加抠图重绘，半分钟上下。

你会看到：预览图像 里出一张小脸（986 × 978），就是抠出来重画的那张；保存图像 里出修过的整图。脸部近景对比：眼色还是琥珀，睫毛和轮廓更清楚。

![l6o-running-face](figure:l6o-running-face)

![l6o-face-035](figure:l6o-face-035)

![l6-detailer](figure:l6-detailer)

#### 第 90 步 把 降噪 改成 0.45，再点「运行」

点 FaceDetailer 的 降噪 数字框，`Ctrl+A`，输入 `0.45`，回车，再点一次「运行」。

你会看到：又出一张。两张脸部近景并排比一比：眼色都还在，0.45 的嘴型和表情略有变化：重画得多，就越容易不像本人。修脸从 0.35 起步，不够再升。

![l6o-face-045](figure:l6o-face-045)

#### 第 91 步 再放一个 UltralyticsDetectorProvider，选 hand_yolov8s.pt

在空白处再放一个 `UltralyticsDetectorProvider`（这一课第二个），放到 修手链要摆的位置。model_name 选 `bbox/hand_yolov8s.pt`。

你会看到：model_name 显示 bbox/hand_yolov8s.pt。

![l6o-detector2-placed](figure:l6o-detector2-placed)

#### 第 92 步 双击放 BBOX 检测器 (SEGS)，放到它下面

在空白处双击，输入 `BboxDetectorSEGS`，回车，放到第二个 UltralyticsDetectorProvider 的下面，点一下。

你会看到：输入 bbox 检测器、图像，输出 SEGS；控件 阈值 0.5 / 扩张 10 / 裁剪系数 3 / 最小检测尺寸 10 / 标签 all。

![l6o-search-bboxsegs](figure:l6o-search-bboxsegs)

![l6o-bboxsegs-placed](figure:l6o-bboxsegs-placed)

BboxDetectorSEGS 把检测器框出来的东西变成 SEGS（带位置和遮罩的裁剪块）。标签 保持 all 不动：改成了别的词，检出的手会被当成不匹配全过滤掉，后面一节白跑。

#### 第 93 步 双击放 Detailer (SEGS)，放到 BBOX 检测器 (SEGS) 下面

在空白处双击，输入 `DetailerForEach`，回车，放到 BBOX 检测器 (SEGS) 的下面，点一下。

你会看到：标题 Detailer (SEGS)，输入 图像 / segs / 模型 / clip / vae / 正面条件 / 负面条件，输出只有 图像 一个圆点。

![l6o-search-deforeach](figure:l6o-search-deforeach)

![l6o-deforeach-placed](figure:l6o-deforeach-placed)

Detailer (SEGS) 把 SEGS 里的每一块逐个“裁出来、放大、重绘、贴回”。`HandDetailer` 这个类在 Impact Pack 里不存在，修手用这三个节点拼：检测器找手，BBOX 检测器 (SEGS) 转成 SEGS，Detailer (SEGS) 逐个重绘。

#### 第 94 步 把 Detailer (SEGS) 的控件改成这一课的值

种子 数字框输入 `42`，控制按钮选「固定值」；步数 输入 `30`；CFG 输入 `4`；降噪 输入 `0.4`。

你会看到：种子 42（固定值）、步数 30、CFG 4、降噪 0.4。引导尺寸 512 默认，不动。

![l6o-deforeach-controls](figure:l6o-deforeach-controls)

#### 第 95 步 把第二个 UltralyticsDetectorProvider 的 BBOX_DETECTOR 连到 BBOX 检测器 (SEGS) 的 bbox 检测器

从第二个 UltralyticsDetectorProvider 右边的「BBOX_DETECTOR」圆点按住左键，拖到 BBOX 检测器 (SEGS) 的「bbox 检测器」圆点上松手。

你会看到：线连上了。

![l6o-handfix-wires](figure:l6o-handfix-wires)

#### 第 96 步 把 加载图像 的 图像 连到 BBOX 检测器 (SEGS) 的 图像

从 加载图像 右边的「图像」圆点再拖一条，连到 BBOX 检测器 (SEGS) 的「图像」圆点上松手。

你会看到：线连上了。

![l6o-handfix-wires](figure:l6o-handfix-wires)

#### 第 97 步 把 BBOX 检测器 (SEGS) 的 SEGS 连到 Detailer (SEGS) 的 segs

从 BBOX 检测器 (SEGS) 右边的「SEGS」圆点按住左键，拖到 Detailer (SEGS) 的「segs」圆点上松手。

你会看到：线连上了。

![l6o-handfix-wires](figure:l6o-handfix-wires)

#### 第 98 步 把 加载图像 的 图像 再拖一条，连到 Detailer (SEGS) 的 图像

从 加载图像 右边的「图像」圆点再拖一条，连到 Detailer (SEGS) 的「图像」圆点上松手。

你会看到：线连上了。

![l6o-handfix-wires](figure:l6o-handfix-wires)

#### 第 99 步 把 UNet加载器 的 模型 连到 Detailer (SEGS) 的 模型

从 UNet加载器 右边的「模型」圆点按住左键，拖到 Detailer (SEGS) 的「模型」圆点上松手。

你会看到：线连上了。

![l6o-handfix-wires](figure:l6o-handfix-wires)

#### 第 100 步 把 加载CLIP 的 CLIP 连到 Detailer (SEGS) 的 clip

从 加载CLIP 右边的「CLIP」圆点再拖一条，连到 Detailer (SEGS) 的「clip」圆点上松手。

你会看到：线连上了。

![l6o-handfix-wires](figure:l6o-handfix-wires)

#### 第 101 步 把 加载VAE 的 VAE 连到 Detailer (SEGS) 的 vae

从 加载VAE 右边的「VAE」圆点再拖一条，连到 Detailer (SEGS) 的「vae」圆点上松手。

你会看到：线连上了。

![l6o-handfix-wires](figure:l6o-handfix-wires)

#### 第 102 步 再放一个 CLIP文本编码，text 输入修手的提示词

在空白处双击，输入 `CLIPTextEncode`，回车，放到 Detailer (SEGS) 的旁边。点它的 text 框，输入 `detailed hands, own hands together`。

你会看到：text 框里是这句。

![l6o-hand-pos](figure:l6o-hand-pos)

#### 第 103 步 把 加载CLIP 的 CLIP 连到它的 clip

从 加载CLIP 右边的「CLIP」圆点再拖一条，连到这个 CLIP文本编码 的「clip」圆点上松手。

你会看到：线连上了。

![l6o-hand-pos](figure:l6o-hand-pos)

#### 第 104 步 把它的 条件 连到 Detailer (SEGS) 的 正面条件

从这个 CLIP文本编码 右边的「条件」圆点按住左键，拖到 Detailer (SEGS) 的「正面条件」圆点上松手。

你会看到：线连上了。

![l6o-hand-pos](figure:l6o-hand-pos)

#### 第 105 步 把负面那个 CLIP文本编码 的 条件 连到 Detailer (SEGS) 的 负面条件

从负面那个 CLIP文本编码 右边的「条件」圆点按住左键，拖到 Detailer (SEGS) 的「负面条件」圆点上松手。

你会看到：线连上了。

![l6o-hand-pos](figure:l6o-hand-pos)

#### 第 106 步 把 Detailer (SEGS) 的 IMAGE 连到 保存图像 的 图片

从 Detailer (SEGS) 的「IMAGE」圆点按住左键，拖到 保存图像 接着线的「图片」圆点上松手。

你会看到：保存图像 的线换成从 修手来。

![l6o-handfix-to-save](figure:l6o-handfix-to-save)

#### 第 107 步 把 前缀改成 `Anima/L6o_handfix`

点 保存图像 的「文件名前缀」文本框，`Ctrl+A`，输入 `Anima/L6o_handfix`，回车。

你会看到：框里显示 Anima/L6o_handfix。

![l6o-prefix-handfix](figure:l6o-prefix-handfix)

#### 第 108 步 点「运行」，等 × 变回灰色

点顶栏的「运行」，等 × 变回灰色。检测出两只手，各抠出来重绘贴回，半分钟上下。

你会看到：保存图像 里出修过的整图。手部近景对比：指缝更清楚、轮廓更实，手还是那双手，贴回没有缝。

不对的话：保存图像 里出的图和原图一模一样。BBOX 检测器 (SEGS) 的 标签 不是 all：检测出的手全被过滤掉了，改回 all 再运行。

![l6o-running-handfix](figure:l6o-running-handfix)

![l6o-handfix-result](figure:l6o-handfix-result)

## 记下来

#### 第 109 步 回到实验记录本，用「生成扫描」记下这一课的五行

回到实验记录本，在「生成扫描」里变量选 其它变量，取值一行一个，填下面五行，点「生成扫描」：

```
扩图 · 上 224 / 下 224 / 羽化 40 · Base 30 / 4
扩图对照 · Turbo 8 / 1
裁剪法修手 · (380 · 330 · 330 · 300) → 总像素 1.0 → 0.85 · Base 30 / 4
裁剪法对照 · Turbo 8 / 1
Detailer · 脸 0.35 / 0.45 · 手 0.4
```

新行带着上一行的 目的，文件名或目录 是记录本自动编的，都要改。五行改成一个实验 ID，目的 分别写 `扩画布` / `扩画布对照` / `裁剪修手` / `裁剪修手对照` / `Detailer`，分辨率 都填 `1024`，文件名或目录 写 `Anima/L6o_wide ~ L6o_handfix`。结论 一列照看过的图写：扩图 上下补出花枝小径、没涂的看不出变化；扩图对照 这次没跑；裁剪 手指分开了、贴回看不出边；裁剪对照 和 Base 几乎一样；Detailer 眼色没变、指缝更清楚。

你会看到：表里多了五行，一个实验 ID，只有 其它变量 一列不同。

![l6o-lab-log](figure:l6o-lab-log)

#### 第 110 步 点「+ 今日基线」

往下滚到最下面，点「+ 今日基线」。它从最后一行预填，照着改：模型 / LoRA 填 `base-v1.0`（按你自己定的写），采样器 / 调度器 填 `euler / simple`，cfg 填 `4`，steps 填 `30`，denoise 填 `1`。复盘 一栏写 `扩图 外补画板 224 / 羽化 40 → 局部重绘 扩展遮罩 6；裁剪 (380,330,330,300) → 总像素 1.0 → 0.85；FaceDetailer 0.35 / 0.45，修手 0.4`。

你会看到：「今日基线」表多了一行，检查结果里没有蓝色提醒。

不对的话：点完没看到。往下滚，「今日基线」表在实验表下面。

![l6o-baseline](figure:l6o-baseline)

按 `Ctrl+S` 把 L6o 存一下。到这里，出图、修图、扩图、自动修脸和手都在手里了：下一课把 K采样器 拆开，看看采样器、调度器和步数都在做什么。

## 总结

你在 L6 上另存出 L6o，从节点库的蓝图放了一个新实例出横图；用 外补画板 给横图上下各补 224 像素，经实例的重绘路线扩成方图；把一张手有毛病的图裁出小块放大重绘，按原坐标贴回；最后用 FaceDetailer 自动修脸、用检测器加 Detailer (SEGS) 自动修手，做了降噪 0.35 / 0.45 的对照。三条链都记进了实验记录本，写了今日基线。

这一课碰到的名字：

| 名字 | 它是什么，起什么作用 | 在哪 |
|---|---|---|
| 蓝图实例 | 从节点库子图蓝图放出来的 Anima T2T，自带全套控件（行名是英文）；这一课用它出横图和 hands 底图 | 侧栏「节点」、子图蓝图、我的蓝图 |
| 外补画板 | 给图四周补边，输出补边后的图和新区域的遮罩；上下各补多少照“目标边长 − 原边长”除以二算 | 加载图像 右边 |
| 新区域 / feathering | 补出来的部分，白 = 新区域；`feathering`（羽化，默认 40）控制新旧区域的过渡宽度 | 外补画板 的 遮罩 口 |
| 扩图 | 补边后的图走重绘路线：提示词写整张画面，新区域从灰底起稿靠整图提示词长出来 | 加载图像、外补画板、实例 |
| 裁剪法 | 把一块裁出来放大重绘再贴回；小区域放大到整个画布的分辨率，细节才上得去 | 图像裁剪、调整图像/掩码大小、实例 |
| 余量 | 裁剪框比目标区域大出的一圈，给模型上下文；贴回时用遮罩只贴目标区域 | 图像裁剪 的四个数 |
| 总像素 / 1 MP | 调整图像/掩码大小 的 scale total pixels 模式，把图缩放到目标总像素；330×300 到 约 1074×976 ≈ 1.05 MP | 调整图像/掩码大小 的 调整类型 |
| VAE编码 | 把图变成 latent；带“哪里要重画”遮罩的那种叫 VAE编码（局部重绘），是另一个节点 | VAE编码 |
| 降噪在重绘里 | 0.85 = 重画八成半、留一成半钉住姿势；1.00 从头重画 | 子图里 K采样器 的 降噪 |
| 裁剪遮罩 | 用裁剪的同一组坐标把整图遮罩裁成小块，贴回时只贴遮罩的白处 | 裁剪遮罩 |
| 合成图像（遮罩） | destination（目标图像）+ source（来源图像），按遮罩把小块贴回大图；x / y 用裁剪时的坐标 | 合成图像（遮罩） |
| 检测器 / bbox_detector | 检测模型在图里框出脸或手；UltralyticsDetectorProvider 把模型文件变成检测器，bbox_detector 口喂给 Detailer | UltralyticsDetectorProvider |
| FaceDetailer | 自动找脸、裁出放大重绘、贴回；引导尺寸 是抠出来的图放大到多大（默认 512） | FaceDetailer |
| 裁剪增强图像 / cropped_refined | FaceDetailer 抠出来的那张小脸，接 预览图像 看效果；Detailer (SEGS) 没有这一路 | FaceDetailer 的 裁剪增强图像 口 |
| Detailer (SEGS) | 按 SEGS 逐块重绘贴回；修手 = 检测器 + BBOX 检测器 (SEGS) + 它，三个节点拼出来 | DetailerForEach |

这一课加的节点。界面上显示的是中文名，搜索框里输的是英文类名（UltralyticsDetectorProvider 的界面名就是英文）：

| 节点（搜索用的类名） | 值 |
|---|---|
| [外补画板](/nodes/ImagePadForOutpaint/)（`ImagePadForOutpaint`） | 上 224 / 下 224 / 左 0 / 右 0，羽化 40（默认） |
| [图像裁剪](/nodes/ImageCropV2/)（`ImageCropV2`） | 380 / 330 / 330 / 300 |
| [调整图像/掩码大小](/nodes/ResizeImageMaskNode/)（`ResizeImageMaskNode`） | 放大 scale total pixels 1.0 lanczos；缩回 scale dimensions 330×300，裁剪 disabled，lanczos |
| [VAE编码](/nodes/VAEEncode/)（`VAEEncode`） | 不动 |
| [裁剪遮罩](/nodes/CropMask/)（`CropMask`） | 380 / 330 / 330 / 300（同裁剪框） |
| [合成图像（遮罩）](/nodes/ImageCompositeMasked/)（`ImageCompositeMasked`） | x 380 / y 330，缩放来源图像 关 |
| [UltralyticsDetectorProvider](/nodes/UltralyticsDetectorProvider/)（`UltralyticsDetectorProvider`） | face_yolov8m.pt（脸）、hand_yolov8s.pt（手） |
| [FaceDetailer](/nodes/FaceDetailer/)（`FaceDetailer`） | 种子 42 固定值、30 / 4、降噪 0.35，引导尺寸 512 |
| [BboxDetectorSEGS](/nodes/BboxDetectorSEGS/)（`BboxDetectorSEGS`） | 阈值 0.5、扩张 10、标签 all（默认） |
| [DetailerForEach](/nodes/DetailerForEach/)（`DetailerForEach`） | 种子 42 固定值、30 / 4、降噪 0.4，引导尺寸 512 |
| [预览图像](/nodes/PreviewImage/)（`PreviewImage`） | 接 裁剪增强图像 看单张脸 |
| [UNet加载器](/nodes/UNETLoader/)（`UNETLoader`），新加的 | 模型名称 anima-base-v1.0.safetensors |
| [加载CLIP](/nodes/CLIPLoader/)（`CLIPLoader`），新加的 | clip_name qwen_3_06b_base.safetensors、类型 stable_diffusion（默认） |
| [CLIP文本编码](/nodes/CLIPTextEncode/)（`CLIPTextEncode`），三个 | 修脸例句 detailed face, amber eyes, looking at viewer；负面 负向模板；修手 detailed hands, own hands together |

### 扩图的提示词怎么写

扩图和重绘正好相反：扩图写整张画面，重绘写遮罩里要出现的。模型补边时对照的是“整张图应该长什么样”，新区域从一块灰底起稿，整图提示词不写，新区域就没有可对照的内容。下面是四个场景的写法。

| 场景 | 写什么 | 不要写 |
|---|---|---|
| 扩图 | 模板 A 全文加新区域的描述（`, cherry tree branches above, fallen petals on the ground below, detailed background, scenery`） | 只写新区域；和整图冲突的内容 |
| 修手（裁剪法） | `own hands together, detailed hands, fingers` 加角色的衣着 | 与手冲突的姿势词 |
| 修脸（FaceDetailer） | `detailed face` 加要保留的特征（`amber eyes, looking at viewer`） | 眼色这类特征不写就会被重画 |
| 修手（Detailer） | `detailed hands, own hands together` | `bad hands` 放负向 |

补边后的总尺寸控制在约 1 MP：1024×576 上下各补 224，补完 1024×1024 ≈ 1.05 MP。硬边就加大 `feathering`；风格不一致就分两次扩，每次一边。

### 为什么要在放大之前修

03-05 放大到 1536² 和 2048² 的时候说过：脸和手的问题要在放大之前解决。修脸和手的时候，图还是 1 MP，接缝只有一两个像素；放大之后接缝、风格差、糊掉的手指会被一起放大到几倍。顺序永远是：先修，再放大（L4），最后才谈精修。

## 页尾速查

### 这一课的固定值

下表是起点值，出过图、看过结果再改。

| 参数 | 取值 | 说明 |
|---|---|---|
| 起点 | 04-02 存下的 L6，另存为 `L6o` | L6 不动；打开时 加载图像 显示加载失败，正常 |
| 清场 | 删 Painter、扩展遮罩、空Latent图像、获取图像尺寸 | 留 加载图像 / 实例 / 保存图像 / 图像对比 / 预览遮罩 / VAE编码（局部重绘） / 加载VAE |
| 横图 | 蓝图实例 width 1024 / height 576、模板 A 全文、seed 42、turbo_mode 关、前缀 `Anima/L6o_wide` | `output/Anima/L6o_wide_00001_.png`，复制进 `input\` 才能进 加载图像 |
| 外补画板 | 上 224 / 下 224 / 左 0 / 右 0，羽化 40（默认） | 576 + 224 + 224 = 1024 |
| 扩图的线 | 实例 image ← 外补画板 图像、mask ← 外补画板 遮罩、latent_image ← VAE编码（局部重绘）（像素 / 遮罩也改接 外补画板） | 实例的 扩展遮罩 6 是默认 |
| 扩图采样 | strength 1.00、开关 关（Base 30 / 4）、seed 42 | 扩图这一趟约 40 秒 |
| 扩图提示词 | Positive 模板 A + `, cherry tree branches above, fallen petals on the ground below, detailed background, scenery`，Negative 负向模板 | 描述整张画面 |
| hands 底图 | 蓝图实例 seed 88、width / height 1024、前缀 `Anima/L6o_hands`，提示词模板 A 换 cowboy shot、加 own hands together | 手的位置每张不一样 |
| 遮罩编辑器 | 厚度 100，手涂大一圈，保存 | 保存后 加载图像 换成 clipspace 开头的文件，`input\` 多 4 个 clipspace 文件 |
| 裁剪法 | 图像裁剪 380 / 330 / 330 / 300；放大 scale total pixels 1.0 lanczos；子图降噪 0.85；缩回 scale dimensions 330×300 裁剪 disabled lanczos；合成图像（遮罩） x 380 / y 330 | 五处同一组数：裁剪、裁剪遮罩、贴回的 x / y、缩回的宽 / 高 |
| 裁剪法提示词 | Positive `masterpiece, best quality, safe, 1girl, own hands together, detailed hands, fingers, white sailor dress`，Negative 负向模板 + `, bad hands, missing fingers` | 写遮罩里该有的样子 |
| 裁剪法采样 | seed 42、开关 关（30 / 4）、strength 1.00，前缀 `Anima/L6o_hand` | 约 30 秒；Turbo 对照约 5 秒、结果几乎一样 |
| FaceDetailer | 检测 `face_yolov8m.pt`；种子 42 固定值、30 / 4、降噪 0.35 到 0.45 对照；引导尺寸 512、羽化 5、阈值 0.5 默认 | 正面 `detailed face, amber eyes, looking at viewer`；约半分钟 |
| 修手链 | 检测 `hand_yolov8s.pt`、BboxDetectorSEGS（阈值 0.5、标签 all）、DetailerForEach；种子 42 固定值、30 / 4、降噪 0.4、引导尺寸 512 | 正面 `detailed hands, own hands together`；约半分钟 |
| 保存图像 前缀 | `Anima/L6o_wide` / `L6o_outpaint` / `L6o_hands` / `L6o_hand` / `L6o_face` / `L6o_handfix` | 都落在输出目录的 `Anima` 文件夹下 |
| 今日基线 | `base-v1.0`、euler / simple、4、30、1 | 三条链写在复盘里 |
| 不加的 | 羽化遮罩（FeatherMask）、按总像素放大图像（ImageScaleToTotalPixels，课文统一用 调整图像/掩码大小）、图像缩放（ImageScale，缩回用 调整图像/掩码大小）、SetLatentNoiseMask、HandDetailer | HandDetailer 这个类在 Impact Pack 里不存在 |

三版本完整基线见[三版本参数基线](/resources/param-baseline/)。

### 调参顺序

扩图先看 预览遮罩 确认白带的位置对（白 = 新区域），提示词写整图；有硬边就加 `feathering`，风格不一致就分两次扩。裁剪法先核对五处同一组数（裁剪框、裁剪遮罩、贴回 x / y、缩回宽 / 高），重绘不像就调降噪：0.85 保姿势、1.00 换姿势。Detailer 从降噪 0.35 起步看 裁剪增强图像，不够再升 0.45；漏检就把 bbox 检测阈值 往下调。

### 常见问题

| 现象 | 原因 / 处理 | 回到 |
|---|---|---|
| 节点和课文里的图画得不一样 | 你看到的是传统画布节点。回[准备课第 2 步起](/lessons/00-01-setup/#第-2-步-点左下角的设置)把 Nodes 2.0 打开（设置里的 Modern Node Design 开关），再刷新页面 | 准备课第 2 步 |
| 打开 L6 时 加载图像 显示「图像加载失败」 | 正常：上一课收场删了它存的图。这一课重新出图，第 16 步选上新图就消失；在那之前点「运行」也跑不动 | 第 1 步 |
| 列表里没有 L6 | 04-02 课尾没按 `Ctrl+S`。回 04-02 第 67 步存了再来 | 第 1 步 |
| 另存之后文件名变成两截（如 L6L6o） | 点了输入框把预填的全选打掉了，字接在了后面。点进框按 `Ctrl+A` 重选，重新输入 `L6o` | 第 3 步 |
| 框选拖完画布动了，节点没带白边 | 没按 `Ctrl`，空白处拖动是挪画布。按住 `Ctrl` 重拖 | 第 4 步 |
| 框选删多了（加载图像 / 实例 一起没了） | 框碰到它们了。按 `Ctrl+Z` 退回，重框：起点、终点离它们远一点 | 第 4 步 |
| 蓝图里找不到 Anima T2T | 展开顺序是 子图蓝图、我的蓝图、User。再往下是 Comfy 蓝图，官方示例在那里 | 第 8 步 |
| 放下的实例在右侧面板后面 | 收掉右侧面板（右上角「开关属性面板」），或按住画布空白处往左拖 | 第 8 步 |
| 新实例上找不到 width / height | 行名是英文：positive_prompt、negative_prompt、width、height、seed、turbo_mode、turbo_lora。左边那个旧实例的行名才和上一课一样 | 第 9 步 |
| 「运行」点了没反应，右上角弹「图像加载失败」 | 加载图像 还指着不存在的那张。先做完第 16 步选上新图 | 第 16 步 |
| 选图面板里没有刚出的图 | 图还在输出目录，没复制进 input 文件夹。复制过去（03-01「接上图生图」那一节），关掉面板重新打开再选 | 第 16 步 |
| 外补画板 的 遮罩 接成了图像 | 遮罩是第二个输出圆点。接成图像，重绘就没有新区域的遮罩。拔掉重接 | 第 22 步 |
| VAE编码（局部重绘） 的 像素 / 遮罩 接成了 加载图像 | 新区域要从补边后的图来。改接 外补画板 的两路 | 第 24–25 步 |
| 扩图出来的还是横图 | 保存图像 还接着蓝图实例。第 30 步把线改接左边实例 | 第 30 步 |
| 扩图的新区域和原图风格不一致 | 提示词只写了新区域，或没写整图。补全模板 A 整句；硬边就加大 `feathering`；还不行分两次扩，每次一边 | 第 27 步 |
| 裁剪法贴回位置错位 | 裁剪框、贴回的 x / y、缩回的宽 / 高 不是同一组数。五处对齐再运行 | 第 62–66 步 |
| 裁剪法贴回后有方形边 | 没用遮罩贴：裁剪遮罩 要接 合成图像（遮罩） 的 遮罩，且坐标和 图像裁剪 一致 | 第 64 步 |
| 图像裁剪 的区域变成了 16 × 16 | 没接图时碰了 比例 下拉（03-05 记过）。把 比例 选回 自定义，重新填四个数 | 第 44 步 |
| 调整图像/掩码大小 里没有 megapixels 那一行 | 调整类型 还停在 scale dimensions。选成 scale total pixels 才会出现 | 第 46 步 |
| 缩回来的图被裁掉了一圈 | 第二个 调整图像/掩码大小 的 裁剪 还是 center。选成 disabled | 第 60 步 |
| 遮罩编辑器的菜单里找不到「用遮罩编辑器打开」 | 它排在右键菜单最下面。鼠标放到菜单上，滚轮向下滚一下再点 | 第 39 步 |
| 预览遮罩 全黑 | 遮罩编辑器涂完没点「保存」，或 加载图像 的 遮罩 没接出去。重新涂一遍并保存 | 第 42 步 |
| 修脸出来是别人 | 降噪太高（0.45 以上容易换脸），或提示词写了与角色冲突的内容。回 0.35，例句带上要保留的特征 | 第 90 步 |
| 修脸之后眼色变了 | 例句没带 `amber eyes`。Detailer 的提示词要带这张脸要保留的特征 | 第 74 步 |
| 点「运行」不报错，但 保存图像 不出图 | Detailer 这条链有输入漏接（常见：两个 CLIP文本编码 的 clip 口、BboxDetectorSEGS 的 图像 口）。服务端会静默跳过，接上再运行 | 第 85 / 96 步 |
| Detailer (SEGS) 出的图和原图一模一样 | BBOX 检测器 (SEGS) 的 标签 不是 all，检出的手全被过滤了。改回 all 再运行 | 第 92 步 |
| 找不到 UltralyticsDetectorProvider | Impact Subpack 没装。在 Desktop 的 Manager 里搜 Impact Subpack 安装并重启；检测模型要放在安装目录的 `models\ultralytics\` 文件夹里（共享模型目录里的看不见） | 第 70 步 |
| 搜不到 FaceDetailer | Impact Pack 没装。在 Desktop 的 Manager 里搜 Impact Pack 安装并重启 | 第 71 步 |
| 修完再放大，接缝被放大 | 正常。先修后放就是为了这个：修的时候接缝小，放大后不显；反过来则会强调 | 第 109 步 |
| 进了子图改完降噪，回不到外面 | 没有叫「返回」的按钮。点顶栏面包屑上的 L6o | 第 54 步 |
| 手贴到了别的位置 | 合成图像（遮罩） 的 x 和 y 填反了。x 是横向位置、y 是纵向位置，都用裁剪时的坐标 | 第 63 步 |
| 「生成扫描」的新行 目的 是上一行的、文件名或目录 是自动编的 | 新行带着上一行的 目的，文件名或目录 自动。照第 93 步逐列改 | 第 93 步 |
| 「+ 今日基线」点完没看到 | 往下滚，「今日基线」表在实验表下面，不是表尾一行 | 第 94 步 |
