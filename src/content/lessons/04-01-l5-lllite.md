---
title: L5 · 用 LLLite 控制结构
stage: 4
order: 1
summary: "学完你能在 T2T 上另存一份、把 LLLite 补丁接进模型线，用线稿和深度图当控制图各出一张，扫过 strength 选定自己的起点值。"
levels: [L5]
days: [10]
promptTrack: false
prerequisites:
  - 03-05-l4-large
nodes:
  - ModelPatchLoader
  - AnimaLLLiteApply
  - LoadImage
  - Canny
  - ImageInvert
  - PreviewImage
  - GetImageSize
  - ImageCompare
  - CreateList
  - PrimitiveFloat
tags:
  - lineart
deliverable: "一张 Canny 控制图和它的成图（和课文里那张一样）；一张深度图和它的成图；strength 0.8 / 1.0 / 1.2 三张对照。"
acceptance:
  - 在 T2T 上另存出 L5，子图里 切换 和 K采样器 之间接上了 加载模型补丁 和 应用 Anima LLLite，实例上多出 image 口和 strength 栏
  - 用 Canny 0.17 / 0.45 取反出过一张白底黑线的控制图，画布跟着控制图走，成图和课文里那张一样，说得出 Anima 的结构控制为什么接在 MODEL 线上
  - 用 Depth Anything 3 蓝图出过一张近白远黑的深度图，换 depth-1 出过一张成图，说得出 Canny 和深度哪种更贴、哪种更自由
  - 用 创建列表 扫过 strength 0.8 / 1.0 / 1.2，选定了自己的起点值，连同两种控制的结论记进实验记录本
figures:
  - id: l5-canvas-opened
    src: ../../assets/figures/l5-canvas-opened.webp
    caption: "整幅画布：从侧栏「工作流」打开的 T2T，还是 03-03 存下时的样子（82%）。三个节点都在中间：分辨率选择器 在左、Anima T2T 在中、保存图像 在右；左边「工作流」面板开着，压着画布左边那一块（T2T 那一行框出）"
  - id: l5-panel-closed
    src: ../../assets/figures/l5-panel-closed.webp
    caption: "整幅画布：「工作流」面板已收起，画布从左边图标栏旁边开始，三个节点整个露出来；Anima T2T 右边只有一个 图像 圆点，底下一栏「进入子图」"
  - id: l5-tab-l5
    src: ../../assets/figures/l5-tab-l5.webp
    caption: "顶栏：多出一个叫 L5 的标签页（框出），T2T 的标签页还在；L5 上是同样三个节点"
  - id: l5-zoomed-out
    src: ../../assets/figures/l5-zoomed-out.webp
    caption: "整幅画布：滚轮向下滚四下之后，右下角的百分比从 82% 变成 56% 左右，三个节点缩小、往中间靠，四周空出放新节点的地方"
  - id: l5-subgraph-inside
    src: ../../assets/figures/l5-subgraph-inside.webp
    caption: "进了子图：顶栏多出一条面包屑 L5 / Anima T2T，画布上是子图里面的 17 个节点（56%）。左边一列是 UNet加载器、加载CLIP、加载VAE，中间是 Positive、Negative，右边一列 切换，K采样器 在 切换 的右边（标题框出），再往右是 VAE解码，输出括号在右侧面板后面；最左边还有输入括号，width、height 那十条线从那里进来"
  - id: l5-ksampler-dragged
    src: ../../assets/figures/l5-ksampler-dragged.webp
    caption: "子图里面：按住 K采样器 的标题栏往下拖之后，它的标题栏和中间那个 切换 的下沿差不多平；它上边空出一块竖着放得下两个节点的地，原来接它的线跟着拉长"
  - id: l5-search-apply
    src: ../../assets/figures/l5-search-apply.webp
    caption: "加节点搜索框：输入 AnimaLLLiteApply 之后只有一条，应用 Anima LLLite（框出），下面 模型 / 补丁"
  - id: l5-apply-placed
    src: ../../assets/figures/l5-apply-placed.webp
    caption: "放到 切换 右边、K采样器 原来那块空地上的 应用 Anima LLLite：左边四个圆点 模型、模型补丁、图像、掩码，中间三栏 强度 1.00、起始百分比 0.000、结束百分比 1.000，右边一个 模型 圆点，角上一个 BETA 角标"
  - id: l5-search-patch
    src: ../../assets/figures/l5-search-patch.webp
    caption: "加节点搜索框：输入 ModelPatchLoader 之后只有一条，加载模型补丁（框出），下面 模型 / 加载器"
  - id: l5-patch-placed
    src: ../../assets/figures/l5-patch-placed.webp
    caption: "放到 切换 下面、应用 Anima LLLite 左边的 加载模型补丁：一栏 名称 anima-lllite-any-test-like-v2.safetensors，右边一个 模型补丁 圆点，角上 BETA 角标"
  - id: l5-link-patch-apply
    src: ../../assets/figures/l5-link-patch-apply.webp
    caption: "加载模型补丁 右边的「模型补丁」圆点（编号 1）连到 应用 Anima LLLite 左边的「模型补丁」圆点（编号 2）"
  - id: l5-link-switch-apply
    src: ../../assets/figures/l5-link-switch-apply.webp
    caption: "切换 右边的「输出」圆点（编号 1）再拖一条，连到 应用 Anima LLLite 左边的「模型」圆点（编号 2）；切换 到 K采样器 的那条线还在"
  - id: l5-link-apply-ksampler
    src: ../../assets/figures/l5-link-apply-ksampler.webp
    caption: "把 应用 Anima LLLite 右边的「模型」圆点拖到 K采样器 左边接着线的「模型」圆点上松手（编号 1 → 2）：K采样器 的 模型 线换成从 应用 Anima LLLite 来的，切换 直连的那条没了"
  - id: l5-apply-params
    src: ../../assets/figures/l5-apply-params.webp
    caption: "应用 Anima LLLite 近景：三栏 强度 1.00、起始百分比 0.000、结束百分比 1.000（框出），都不动"
  - id: l5-expose-image
    src: ../../assets/figures/l5-expose-image.webp
    caption: "子图里面的输入括号近景：应用 Anima LLLite 的「图像」圆点拖到括号最下面的灰点上松手之后，括号里多出一行 image（在 value 下面），一条蓝线连到 应用 Anima LLLite 的 图像；灰点下移到 image 下面"
  - id: l5-subgraph-patched
    src: ../../assets/figures/l5-subgraph-patched.webp
    caption: "整幅子图：补丁接完的样子。模型线从 切换 的 输出 进 应用 Anima LLLite（切换 右边），再进 K采样器（往下拖过）；加载模型补丁 在 切换 下面、应用 Anima LLLite 的左边，模型补丁 那条线过去；输入括号最下面多一行 image，连到 应用 Anima LLLite 的 图像"
  - id: l5-back-outside
    src: ../../assets/figures/l5-back-outside.webp
    caption: "点面包屑上的 L5 之后：回到外面，面包屑没了，画布上还是 分辨率选择器、Anima T2T、保存图像 三个节点；Anima T2T 左上角多一个 image 圆点，在 width 上面"
  - id: l5-promote-panel
    src: ../../assets/figures/l5-promote-panel.webp
    caption: "选 中 Anima T2T 之后点工具栏的「编辑子图组件」：右侧面板换成两栏。上面一栏「节点上显示」列着 width、height、text、text_1、seed 和四个模型名、value，最后一行 K采样器 $$canvas-image-preview；下面一栏「隐藏/嵌套参数」列着其余控件，每行上面是节点名、下面是控件名，最右边一个闭着的眼睛图标"
  - id: l5-promote-panel-scrolled
    src: ../../assets/figures/l5-promote-panel-scrolled.webp
    caption: "右侧面板滚到「隐藏/嵌套参数」栏的最下面：整数 value、浮点数 value 各两行，然后是 应用 Anima LLLite strength（框出）、应用 Anima LLLite start_percent、应用 Anima LLLite end_percent、加载模型补丁 name"
  - id: l5-strength-promoted
    src: ../../assets/figures/l5-strength-promoted.webp
    caption: "点了「应用 Anima LLLite strength」右边的眼睛图标之后：这一行从下面一栏里消失，跳到了上面一栏（图里面板还停在下栏，那一行在图里看不见）；画布上 Anima T2T 最下面、value 开关下面多一栏 strength 1.00 的数字框，左边带一个输入圆点"
  - id: l5-instance-ports
    src: ../../assets/figures/l5-instance-ports.webp
    caption: "在空白处点一下之后：面板换回工作流总览。Anima T2T 左上角是 image 圆点，最下面是 strength 1.00 那一栏——子图里面露出来的两个口"
  - id: l5-search-loadimage
    src: ../../assets/figures/l5-search-loadimage.webp
    caption: "加节点搜索框：输入 LoadImage 之后第一条 加载图像（框出），第二条 加载图像（来自输出）"
  - id: l5-loadimage-placed
    src: ../../assets/figures/l5-loadimage-placed.webp
    caption: "放到 分辨率选择器 左上方的 加载图像：「图像」一栏显示 L0_00001_.png，下面是这张图的预览（樱花树下的黑长直少女），底下写着 1024 x 1024；右边 图像、遮罩 两个圆点"
  - id: l5-search-canny
    src: ../../assets/figures/l5-search-canny.webp
    caption: "加节点搜索框：输入 Canny 之后第一条 Canny边缘检测（框出），下面 图像 / 滤镜；后面两条是别的模型的 Canny 蓝图"
  - id: l5-canny-placed
    src: ../../assets/figures/l5-canny-placed.webp
    caption: "放到 加载图像 右边的 Canny边缘检测：左边一个 图像 圆点，中间两栏 低阈值 0.40、高阈值 0.80，右边一个 图像 圆点"
  - id: l5-link-loadimage-canny
    src: ../../assets/figures/l5-link-loadimage-canny.webp
    caption: "加载图像 右边的「图像」圆点（编号 1）连到 Canny边缘检测 左边的「图像」圆点（编号 2）"
  - id: l5-canny-thresholds
    src: ../../assets/figures/l5-canny-thresholds.webp
    caption: "Canny边缘检测 近景：低阈值 已改成 0.17、高阈值 已改成 0.45（两栏框出）"
  - id: l5-search-invert
    src: ../../assets/figures/l5-search-invert.webp
    caption: "加节点搜索框：输入 ImageInvert 之后只有一条，反转图像（框出），下面 基础 图像 / 颜色"
  - id: l5-invert-placed
    src: ../../assets/figures/l5-invert-placed.webp
    caption: "放到 Canny边缘检测 右边的 反转图像：一个小节点，左边 图像 圆点、右边 图像 圆点"
  - id: l5-link-canny-invert
    src: ../../assets/figures/l5-link-canny-invert.webp
    caption: "Canny边缘检测 右边的「图像」圆点（编号 1）连到 反转图像 左边的「图像」圆点（编号 2）"
  - id: l5-search-preview
    src: ../../assets/figures/l5-search-preview.webp
    caption: "加节点搜索框：输入 PreviewImage 之后第一条 预览图像（框出），第二条 预览遮罩，第三条起是 Impact Pack 的 图像发送器"
  - id: l5-preview-placed
    src: ../../assets/figures/l5-preview-placed.webp
    caption: "放到 反转图像 右边的 预览图像：左边一个 图像 圆点，右边一个 images 圆点，里面还空着"
  - id: l5-link-invert-preview
    src: ../../assets/figures/l5-link-invert-preview.webp
    caption: "反转图像 右边的「图像」圆点（编号 1）再拖一条，连到 预览图像 左边的「图像」圆点（编号 2）；线连上了，预览图像 里还没有图"
  - id: l5-search-getsize
    src: ../../assets/figures/l5-search-getsize.webp
    caption: "加节点搜索框：输入 GetImageSize 之后只有一条，获取图像尺寸（框出）"
  - id: l5-getsize-placed
    src: ../../assets/figures/l5-getsize-placed.webp
    caption: "放到 反转图像 下面的 获取图像尺寸：左边一个 图像 圆点，右边三个圆点 宽度、高度、批处理大小"
  - id: l5-link-invert-getsize
    src: ../../assets/figures/l5-link-invert-getsize.webp
    caption: "反转图像 右边的「图像」圆点再拖一条，连到 获取图像尺寸 左边的「图像」圆点"
  - id: l5-link-width
    src: ../../assets/figures/l5-link-width.webp
    caption: "把 获取图像尺寸 右边的「宽度」圆点（编号 1）拖到 Anima T2T 左边接着线的 width 圆点上松手（编号 2）：width 的线换成从 获取图像尺寸 来的，分辨率选择器 右边的 宽度 圆点空了"
  - id: l5-link-height
    src: ../../assets/figures/l5-link-height.webp
    caption: "把「高度」圆点也拖到 Anima T2T 的 height 圆点上松手（编号 1 → 2）；分辨率选择器 右边的 宽度、高度 两个圆点都空着，变成灰点"
  - id: l5-link-invert-image
    src: ../../assets/figures/l5-link-invert-image.webp
    caption: "反转图像 右边的「图像」圆点（编号 1）再拖一条，连到 Anima T2T 左上角的 image 圆点（编号 2）；它的 图像 圆点上原来去 预览图像、获取图像尺寸 的两条线还在"
  - id: l5-prompt-unchanged
    src: ../../assets/figures/l5-prompt-unchanged.webp
    caption: "Anima T2T 近景：text 框里还是模板 A 那句（masterpiece, best quality, score_7 …），text_1 还是负向模板；这一课不改"
  - id: l5-prefix-canny
    src: ../../assets/figures/l5-prefix-canny.webp
    caption: "保存图像 近景：文件名前缀 已改成 Anima/L5_canny（框出）"
  - id: l5-canvas-canny
    src: ../../assets/figures/l5-canvas-canny.webp
    caption: "整幅画布：Canny 路线接完的样子。上面一排从左到右 加载图像、Canny边缘检测、反转图像、预览图像，获取图像尺寸 在 反转图像 下面；Anima T2T 的 image 连着 反转图像，width / height 连着 获取图像尺寸；分辨率选择器 的两条线被顶掉了，圆点空着；保存图像 的前缀是 Anima/L5_canny"
  - id: l5-running-canny
    src: ../../assets/figures/l5-running-canny.webp
    caption: "运行中：「运行」旁边的 × 是红色（取消），「1 个活动任务」；Anima T2T 带绿框、顶上一条蓝色细进度条"
  - id: l5-canny-control
    src: ../../assets/figures/l5-canny-control.webp
    caption: "照课文做出来的控制图：Canny 0.17 / 0.45 再反转，白底黑线，1024 × 1024。脸的轮廓、发丝、裙褶都是线，背景的花是一团团的"
  - id: l5-search-compare
    src: ../../assets/figures/l5-search-compare.webp
    caption: "加节点搜索框：输入 ImageCompare 之后第一条 图像对比（框出）「通过滑块并排比较两张图像」"
  - id: l5-compare-placed
    src: ../../assets/figures/l5-compare-placed.webp
    caption: "放到 保存图像 右边的 图像对比：400 × 350 的大节点，左边 image_a、image_b 两个圆点，右边没有输出口，里面写着「没有可以对比的图像」"
  - id: l5-link-invert-compare
    src: ../../assets/figures/l5-link-invert-compare.webp
    caption: "反转图像 右边的「图像」圆点（编号 1）再拖一条，连到 图像对比 左边的 image_a 圆点（编号 2）"
  - id: l5-link-t2t-compare
    src: ../../assets/figures/l5-link-t2t-compare.webp
    caption: "Anima T2T 右边的「图像」圆点（编号 1）再拖一条，连到 图像对比 左边的 image_b 圆点（编号 2）；保存图像 那条不受影响"
  - id: l5-running-compare
    src: ../../assets/figures/l5-running-compare.webp
    caption: "再点一次「运行」：全部走缓存，几秒就完，× 多半来不及变红；图像对比 里出两张叠着的图"
  - id: l5-compare-canny
    src: ../../assets/figures/l5-compare-canny.webp
    caption: "图像对比 近景：两张图叠着，中间一条细竖线带圆把手；鼠标放在图上，竖线跟到鼠标下。左边是线稿，右边是成图"
  - id: l5-canny-result
    src: ../../assets/figures/l5-canny-result.webp
    caption: "同一提示词、any-test-like-v2 1.0 的成图，和控制图并排。学习者在 图像对比 里左右挪着看的是同一组东西，这张是拼好的样子"
  - id: l5-search-blueprint-tab
    src: ../../assets/figures/l5-search-blueprint-tab.webp
    caption: "加节点搜索框：顶上的页签换成「蓝图」（框出），下面列着分组 Subgraph Blueprints、User、Image Tools、Preprocessors 等"
  - id: l5-search-da3
    src: ../../assets/figures/l5-search-da3.webp
    caption: "「蓝图」页签里输入 Depth Anything 之后的两条：Image Depth Estimation (Depth Anything 3)（框出，后面标着 Blueprint、Subgraph Blueprints / Preprocessors / Depth）和 Video Depth Estimation (Depth Anything 3)"
  - id: l5-blueprint-added
    src: ../../assets/figures/l5-blueprint-added.webp
    caption: "放到 加载图像 下面的蓝图实例：标题 Image Depth Estimation (Depth Anything 3)，左边一个 image 圆点，右边一个 IMAGE 圆点，中间六栏 resolution 504、resize_method upper_bound_resize、output_type depth、output_normalization v2_style、apply_sky_clip 关、model_name depth_anything_3_mono_large.safetensors，底部「进入子图」"
  - id: l5-link-loadimage-da3
    src: ../../assets/figures/l5-link-loadimage-da3.webp
    caption: "加载图像 右边的「图像」圆点（编号 1）再拖一条，连到蓝图左边的 image 圆点（编号 2）"
  - id: l5-search-preview-2
    src: ../../assets/figures/l5-search-preview-2.webp
    caption: "蓝图下面那块空白处双击出来的加节点搜索框：输入 PreviewImage 之后第一条 预览图像（框出），和第一个 预览图像 是同一个节点"
  - id: l5-preview-2-placed
    src: ../../assets/figures/l5-preview-2-placed.webp
    caption: "放到蓝图下面的第二个 预览图像：左边 图像 圆点，右边 images 圆点，里面空着"
  - id: l5-link-da3-preview
    src: ../../assets/figures/l5-link-da3-preview.webp
    caption: "蓝图右边的 IMAGE 圆点（编号 1）连到 预览图像 左边的「图像」圆点（编号 2）"
  - id: l5-link-da3-image
    src: ../../assets/figures/l5-link-da3-image.webp
    caption: "把蓝图右边的 IMAGE 圆点（编号 1）拖到 Anima T2T 左上角接着线的 image 圆点上松手（编号 2）：image 的线换成从蓝图来的，反转图像 那条没了"
  - id: l5-inside-again
    src: ../../assets/figures/l5-inside-again.webp
    caption: "第二次进子图：面包屑 L5 / Anima T2T 又出来了，应用 Anima LLLite 和 加载模型补丁 还在 切换 旁边"
  - id: l5-patch-depth
    src: ../../assets/figures/l5-patch-depth.webp
    caption: "加载模型补丁 近景：名称 的下拉展开，鼠标停在 anima-lllite-depth-1.safetensors 上（框出）；列表里三项 anima-lllite-any-test-like-v2.safetensors、anima-lllite-depth-1.safetensors、anima-lllite-inpainting-v2.safetensors"
  - id: l5-back-outside-depth
    src: ../../assets/figures/l5-back-outside-depth.webp
    caption: "点面包屑上的 L5 回到外面：Anima T2T 左上角的 image 圆点接着从蓝图来的线"
  - id: l5-link-da3-compare
    src: ../../assets/figures/l5-link-da3-compare.webp
    caption: "把蓝图右边的 IMAGE 圆点（编号 1）再拖一条，拖到 图像对比 左边接着线的 image_a 圆点上松手（编号 2）：image_a 换成蓝图，反转图像 那条没了"
  - id: l5-prefix-depth
    src: ../../assets/figures/l5-prefix-depth.webp
    caption: "保存图像 近景：文件名前缀 已改成 Anima/L5_depth（框出）"
  - id: l5-canvas-depth
    src: ../../assets/figures/l5-canvas-depth.webp
    caption: "整幅画布：深度路线接完的样子。蓝图实例和它的 预览图像 在 加载图像 下面一列；Anima T2T 的 image 换成蓝图的 IMAGE；Canny 那一排还在上面（预览图像 里是线稿）；图像对比 的 image_a 也换成了蓝图；保存图像 的前缀是 Anima/L5_depth"
  - id: l5-running-depth
    src: ../../assets/figures/l5-running-depth.webp
    caption: "运行中：「1 个活动任务」，进度条在 Anima T2T 上；深度估计那一步不到一秒，看不出进度"
  - id: l5-depth-control
    src: ../../assets/figures/l5-depth-control.webp
    caption: "照课文做出来的深度图：Depth Anything 3 出的 1024 × 1024 灰度图，白 = 近、黑 = 远。人最白，花是灰的，天最黑；没有一条线，只有大块"
  - id: l5-depth-result
    src: ../../assets/figures/l5-depth-result.webp
    caption: "depth-1 的成图：构图和 Canny 那张相同，人还在正中、花枝在两边；头发和花没有线稿那种硬边，天空是蓝的、发带是红的（提示词没写这两样，深度图也不管颜色）"
  - id: l5-link-invert-image-back
    src: ../../assets/figures/l5-link-invert-image-back.webp
    caption: "把 反转图像 右边的「图像」圆点（编号 1）拖回 Anima T2T 的 image 圆点上松手（编号 2）：image 的线换回 反转图像，蓝图那条没了"
  - id: l5-inside-third
    src: ../../assets/figures/l5-inside-third.webp
    caption: "第三次进子图：还是那 19 个节点，面包屑 L5 / Anima T2T"
  - id: l5-patch-back
    src: ../../assets/figures/l5-patch-back.webp
    caption: "加载模型补丁 近景：名称 换回 anima-lllite-any-test-like-v2.safetensors（框出）"
  - id: l5-back-outside-scan
    src: ../../assets/figures/l5-back-outside-scan.webp
    caption: "点面包屑上的 L5 回到外面，准备扫描"
  - id: l5-lab-log-strength
    src: ../../assets/figures/l5-lab-log-strength.webp
    caption: "实验记录本：「生成扫描」变量 其它变量、取值 0.8 / 1.0 / 1.2 生成的三行（一个实验 ID），只有 其它变量 一列不同；目的 写 LLLite 强度，分辨率 1024，seed 42，cfg 4，denoise 1，文件名或目录 Anima/L5_strength，结论 一列还空着"
  - id: l5-float-08
    src: ../../assets/figures/l5-float-08.webp
    caption: "放到 分辨率选择器 下面的 浮点数：值 一栏显示 0.8（框出），右边一个圆点"
  - id: l5-float-10
    src: ../../assets/figures/l5-float-10.webp
    caption: "正下方第二个 浮点数：值 一栏显示 1.0"
  - id: l5-float-12
    src: ../../assets/figures/l5-float-12.webp
    caption: "再往下第三个 浮点数：值 一栏显示 1.2；三个 上下排成一列"
  - id: l5-list-added
    src: ../../assets/figures/l5-list-added.webp
    caption: "放到中间那个 浮点数 右边的 创建列表：左边两个空圆点 input0、input1，右边一个圆点写着「列表」"
  - id: l5-link-08-list
    src: ../../assets/figures/l5-link-08-list.webp
    caption: "0.8 那个 浮点数 右边的圆点（编号 1）拖到 创建列表 的 input0 圆点上松手（编号 2）"
  - id: l5-link-10-list
    src: ../../assets/figures/l5-link-10-list.webp
    caption: "1.0 的圆点（编号 1）拖到 input1 上松手（编号 2）；下面多出第三个口 input2"
  - id: l5-link-12-list
    src: ../../assets/figures/l5-link-12-list.webp
    caption: "1.2 的圆点（编号 1）拖到 input2 上松手（编号 2）；下面多出一个空口 input3，不用管"
  - id: l5-link-list-strength
    src: ../../assets/figures/l5-link-list-strength.webp
    caption: "创建列表 右边的「列表」圆点（编号 1）拖到 Anima T2T 最下面 strength 那一行左边的圆点上松手（编号 2）：strength 的数字框没了，一条线从 创建列表 过来"
  - id: l5-prefix-strength
    src: ../../assets/figures/l5-prefix-strength.webp
    caption: "保存图像 近景：文件名前缀 已改成 Anima/L5_strength（框出）"
  - id: l5-canvas-scan
    src: ../../assets/figures/l5-canvas-scan.webp
    caption: "整幅画布：扫描接完的样子。三个 浮点数 竖排在 分辨率选择器 下面，创建列表 在它们右边，列表 连到 Anima T2T 最下面的 strength；Anima T2T 的 image 又接回 反转图像；保存图像 的前缀是 Anima/L5_strength"
  - id: l5-running-scan
    src: ../../assets/figures/l5-running-scan.webp
    caption: "运行中：「1 个活动任务」，进度条在 Anima T2T 上，一次出三张"
  - id: l5-strength
    src: ../../assets/figures/l5-strength.webp
    caption: "strength 0.8 / 1.0 / 1.2 三格拼的对照（同一个 Canny 控制图，照课文扫描出的三张各缩到 512）。学习者在 保存图像 里翻的是三张单图，这张是拼好的样子"
  - id: l5-lab-log-conclusion
    src: ../../assets/figures/l5-lab-log-conclusion.webp
    caption: "实验记录本：strength 三行的 结论 一列写上了 松 / 贴 / 线稿感，检查结果里「没写结论」的提醒没了"
  - id: l5-unplug-list
    src: ../../assets/figures/l5-unplug-list.webp
    caption: "按住 Anima T2T 最下面 strength 那一行左边的圆点拖到空白处松手：弹出搜索框，按 Esc 关掉；strength 那一行的数字框回来了，显示 1.00，创建列表 过来的线没了"
  - id: l5-prefix-back
    src: ../../assets/figures/l5-prefix-back.webp
    caption: "保存图像 近景：文件名前缀 改回 Anima/L5_canny（框出）"
  - id: l5-lab-log-rows
    src: ../../assets/figures/l5-lab-log-rows.webp
    caption: "实验记录本：第二次「生成扫描」加的三行（下一个实验 ID），其它变量 一列三行各不同，目的 都是 结构控制，分辨率 1024，文件名或目录 Anima/L5_canny ~ L5_strength，结论 一列手写"
  - id: l5-baseline
    src: ../../assets/figures/l5-baseline.webp
    caption: "实验记录本最下面的「今日基线」表：新的一行 模型 / LoRA base-v1.0、euler / simple、cfg 4、steps 30、denoise 1，复盘 一栏写着 LLLite 那一句；检查结果没有蓝色提醒"
transfers: true
sources:
  - badge: 官方
    url: https://github.com/Comfy-Org/workflow_templates/blob/main/templates/image_anima_lllite_any_control_to_image.json
    note: "官方 Any Control 模板：Canny 0.17 / 0.45 → 反转 → any-test-like-v2"
  - badge: 官方
    url: https://github.com/Comfy-Org/workflow_templates/blob/main/templates/image_anima_lllite_depth_control_to_image.json
    note: "官方 Depth 模板：Depth Anything 3 蓝图 → depth-1；GetImageSize 对齐画布"
  - badge: 源码
    url: https://github.com/comfyanonymous/ComfyUI/blob/master/comfy_extras/nodes_model_patch.py
    note: "AnimaLLLiteApply：strength / start / end 范围；mask 二值化"
  - badge: 源码
    url: https://github.com/comfyanonymous/ComfyUI/blob/master/comfy/ldm/anima/lllite.py
    note: "控制图按 latent×8 中心裁剪 + bicubic 缩放"
  - badge: 官方
    url: https://huggingface.co/kohya-ss/Anima-LLLite
    note: "kohya 模型卡：各权重训练代际、控制图约定、shift；控制太强就降 strength 或缩小区间"
verified: 2026-12-06
---

构图不满意时，换 seed 是碰运气；给模型一张控制图（线稿、深度图、涂鸦）才是确定性的办法。Anima 不走 SD 系的“应用ControlNet”去改条件，而是走模型补丁：两个节点串在模型线上，改的是 MODEL，不是条件。这一课在 T2T 上另存一份，把补丁接进模型线，用线稿和深度图各出一张，再扫一遍 strength。三个 LLLite 权重文件本机已经放在 `models\model_patches\` 里，「问题」页没有报缺就不用管。

## 另存一份来做结构控制

结构控制是在 T2T 出的底图上接着做的。先另存一份，T2T 留着不动。

#### 第 1 步 点侧栏的「工作流」，点 T2T

点侧栏的「工作流」，在列表里点 T2T。

你会看到：画布上是三个节点：分辨率选择器、Anima T2T、保存图像，标签页叫 T2T。左边「工作流」面板开着，画布从面板右边开始。

不对的话：画布里只有一两个节点。窗口比课文的小。在空白处滚轮向下滚两下，缩小画布（03-04 第 19 步）。

![l5-canvas-opened](figure:l5-canvas-opened)

#### 第 2 步 点「工作流」面板右上角的 ×，把面板收起来

点左侧「工作流」面板右上角的 ×。

你会看到：面板收起来，画布从左边图标栏旁边开始，三个节点整个露出来。

![l5-panel-closed](figure:l5-panel-closed)

一会儿要在 分辨率选择器 的左上方放节点，面板开着那一块就被压着。

#### 第 3 步 在 T2T 的标签页上点右键，点「另存为」，输入 `L5`

把鼠标放到顶栏 T2T 那张标签页上，点右键，点「另存为」。输入框里预填着 T2T 且已经全选，输入 `L5`，点「确认」。

你会看到：多出一个叫 L5 的标签页，T2T 的标签页还在。

不对的话：按了 `Ctrl+S`，什么都没弹。存过的工作流上 `Ctrl+S` 是直接存回 T2T。回到标签页上点右键，用「另存为」再来一次。

![l5-tab-l5](figure:l5-tab-l5)

和 03-04 从 T2T 另存 L4、03-05 从 L4 另存 L4_2048 是同一个做法：T2T 留着是 03-03 的成品，这一课的东西全做在 L5 上。

#### 第 4 步 在空白处滚轮向下滚四下，缩小画布

在空白处滚轮向下滚四下。

你会看到：右下角的百分比从 82% 变成 56% 左右，三个节点缩小、往中间靠，四周空出放新节点的地方。

![l5-zoomed-out](figure:l5-zoomed-out)

这一课要加十来个节点，56% 下整张画布放得下，右下角的小地图上面也留得出地方。

再像 03-01 那样把 `output\Anima\L0_00001_.png` 复制进 `input\`：在文件管理器里打开输出目录的 `Anima` 文件夹，把 L0 那一课出的第一张 `L0_00001_.png` 复制一份，粘贴到旁边的 `input` 文件夹里。01-01 出的 L0 不在了的话，从 `output\Anima\` 里挑一张自己出的 1024 × 1024 也行，控制图跟着变、后面的图和课文对不上而已。

## 把补丁接进模型线

Anima 的结构控制是挂在模型上的两件东西：一个权重文件，一个把它贴到模型上的节点。模型线在 Anima T2T 子图里面，进去接。

#### 第 5 步 点 Anima T2T 底部的「进入子图」

点 Anima T2T 最底下那栏的「进入子图」。

你会看到：顶栏多出一条面包屑，写着 L5 / Anima T2T。画布上是子图里面：17 个节点缩到一半多一点，分成几组。左边一列是 UNet加载器、加载CLIP、加载VAE；中间是 Positive、Negative；右边一列 切换，K采样器 在管模型的那个 切换 的右边，再往右是 VAE解码。最左边还有一个左括号，是输入括号，width、height 那十条线从那里进来。

不对的话：双击了方块，弹出了改名框。按 `Esc`。双击进不去子图，要点「进入子图」。

![l5-subgraph-inside](figure:l5-subgraph-inside)

03-04 进来过一次，那次是把里面的口露到外面。这次要往模型线上加节点。

#### 第 6 步 按住 K采样器 的标题栏往下拖

按住 K采样器 的标题栏，往下拖。拖到它的标题栏和中间那个 切换 的下沿差不多平，松手。

你会看到：K采样器 往下挪了一大截，它上边空出一块竖着放得下两个节点的地；原来接它的几条线跟着拉长。

不对的话：拖完了 K采样器 没动，别的节点动了。抓到的不是它的标题栏。按 `Ctrl+Z` 退回，看准 K采样器 标题栏正中再拖。

![l5-ksampler-dragged](figure:l5-ksampler-dragged)

切换 和 K采样器 之间只有一条缝，放不下一个节点。把 K采样器 往下挪，应用 Anima LLLite 放到它原来的位置，模型线还是从 切换 到应用再到 K采样器，顺着看。

#### 第 7 步 在 切换 右边的空白处双击，输入 `AnimaLLLiteApply`，回车

在 切换 右边、K采样器 原来那块空地上双击，输入 `AnimaLLLiteApply`，回车。

你会看到：搜索框里只有一条，应用 Anima LLLite。回车后节点跟着鼠标走。

![l5-search-apply](figure:l5-search-apply)

#### 第 8 步 把 应用 Anima LLLite 放到 切换 的右边，点一下

把 应用 Anima LLLite 放到 切换 的右边、K采样器 的上面，点一下。

你会看到：左边四个圆点 模型、模型补丁、图像、掩码，中间三栏 强度 1.00、起始百分比 0.000、结束百分比 1.000，右边一个 模型 圆点，角上一个 BETA 角标。

![l5-apply-placed](figure:l5-apply-placed)

这是应用：把一张控制图“贴”到模型上，采样时模型每一步都看着它，成图就照着它的结构长。控制图是线稿、深度图、涂鸦这一类只有结构没有颜色的图。现在它还空着，下面先把补丁接上，控制图第三段再接。

#### 第 9 步 在 切换 下面、应用 Anima LLLite 左边的空白处双击，输入 `ModelPatchLoader`，回车

在 切换 下面、应用 Anima LLLite 左边那块空地上双击，输入 `ModelPatchLoader`，回车。

你会看到：搜索框里只有一条，加载模型补丁。回车后节点跟着鼠标走。

![l5-search-patch](figure:l5-search-patch)

#### 第 10 步 把 加载模型补丁 放到 切换 下面、应用 Anima LLLite 的左边，点一下

把 加载模型补丁 放到 切换 的正下方、应用 Anima LLLite 的左边，点一下。

你会看到：一栏 名称，显示 anima-lllite-any-test-like-v2.safetensors；右边一个 模型补丁 圆点，角上 BETA 角标。

![l5-patch-placed](figure:l5-patch-placed)

这是模型补丁。LLLite 是挂在模型上的一块小网络，权重是一个十几 MB 的文件，加载模型补丁 读它。它不改提示词、不改条件，只改模型，所以接在 MODEL 线上，和 LoRA 一个位置；SD 系的“应用ControlNet”是把控制图编进条件线，不是一回事。名称 先用默认的 any-test-like-v2，它吃的控制图是线稿和灰度图，最通用。

#### 第 11 步 把 加载模型补丁 的 模型补丁 连到 应用 Anima LLLite 的 模型补丁

从 加载模型补丁 右边的「模型补丁」圆点按住左键，拖到 应用 Anima LLLite 左边的「模型补丁」圆点上松手。

你会看到：线连上了。

![l5-link-patch-apply](figure:l5-link-patch-apply)

#### 第 12 步 把 切换 的 输出 连到 应用 Anima LLLite 的 模型

从 切换 右边的「输出」圆点按住左键，再拖一条出来，拖到 应用 Anima LLLite 左边的「模型」圆点上松手。

你会看到：线连上了。切换 原来到 K采样器 的那条线还在，一个输出可以拖出好几条。

![l5-link-switch-apply](figure:l5-link-switch-apply)

#### 第 13 步 把 应用 Anima LLLite 的 模型 拖到 K采样器 的 模型 圆点上松手

从 应用 Anima LLLite 右边的「模型」圆点按住左键，拖到 K采样器 左边接着线的「模型」圆点上松手。

你会看到：K采样器 的 模型 线换成从 应用 Anima LLLite 来的，切换 直连的那条没了。

不对的话：两条线都在。松手落在了空白处，弹出了搜索框。按 `Esc` 关掉，重拖，线头落在 K采样器 的「模型」圆点上再松手。

![l5-link-apply-ksampler](figure:l5-link-apply-ksampler)

这叫顶掉：一个输入只能接一条线，拖到已接线的输入圆点上松手就替换旧线（03-01 第 18 步学过）。现在模型从 切换 出来先过 应用 Anima LLLite，再进 K采样器。

#### 第 14 步 看一眼 应用 Anima LLLite 的三个数

看一眼 应用 Anima LLLite 中间的三栏。

你会看到：强度 1.00、起始百分比 0.000、结束百分比 1.000，三栏都不动。

![l5-apply-params](figure:l5-apply-params)

强度（strength）是控制多强，0 等于不应用。调大到 1.2 ~ 1.5 更听话，调小到 0.6 ~ 0.8 更自由；这一课第五段扫一遍。起始百分比、结束百分比是控制从采样的百分之几开始、到百分之几结束。结构控制从头到尾都要，不动。

#### 第 15 步 把 应用 Anima LLLite 的 图像 圆点拖到左边输入括号最下面的灰点上

从 应用 Anima LLLite 左边的「图像」圆点按住左键，拖到画布最左边输入括号最下面的灰色小圆点上松手。

你会看到：括号里多出一行 image，在 value 下面；一条蓝线从括号连到 应用 Anima LLLite 的 图像；灰点下移到 image 下面。

不对的话：松手在空白处，弹出了搜索框。没对准灰点。按一下 `Esc` 关掉搜索框，从 图像 圆点重拖，线头落在灰点上再松手。`Esc` 只按一下，按多了会退出子图。

![l5-expose-image](figure:l5-expose-image)

这叫露输入口：子图里的节点从外面看不见，把它的一条输入线拖到输入括号上，外面方块左边就多一个口。03-04 把输出圆点拖到右边的输出括号上露过输出口，输入口是同一回事，方向反过来。口的名字取输入的名字，这里叫 image。

现在画布上是这样：

![l5-subgraph-patched](figure:l5-subgraph-patched)

#### 第 16 步 点面包屑上的 L5，回到外面

点顶栏面包屑上的 L5。

你会看到：面包屑没了，画布上还是 分辨率选择器、Anima T2T、保存图像 三个节点。Anima T2T 左上角多一个 image 圆点，在 width 上面。

![l5-back-outside](figure:l5-back-outside)

子图里没有叫“返回”的按钮，退出就是点面包屑上前面那段。

#### 第 17 步 点一下 Anima T2T 的标题栏，点工具栏里的「编辑子图组件」

点一下 Anima T2T 的标题栏，再点浮出来的工具栏里的「编辑子图组件」。

你会看到：右侧面板换成两栏。上面一栏「节点上显示」，列着已经露在外面的 width、height、text、text_1、seed、四个模型名和 value。下面一栏「隐藏/嵌套参数」，列着里面其余的控件。每行上面是节点名、下面是控件名，最右边一个闭着的眼睛图标。

![l5-promote-panel](figure:l5-promote-panel)

上面一栏最后一行 K采样器 $$canvas-image-preview 是 K采样器 的预览位，界面自己的名字，不用管。

03-03 用这个面板露过模型名、LoRA 名和开关。强度是 应用 Anima LLLite 的一栏数字，露出来以后在外面就能接列表、也能直接改。

#### 第 18 步 在右侧面板上滚轮向下滚，滚到「隐藏/嵌套参数」栏的最下面

把鼠标放到右侧面板上，滚轮向下滚，滚到下面那一栏的最后一行。

你会看到：列表往上走，最下面几行是 整数 value、浮点数 value（各两行），然后是 应用 Anima LLLite strength、应用 Anima LLLite start_percent、应用 Anima LLLite end_percent、加载模型补丁 name。

不对的话：画布缩放了，面板没动。鼠标要放在面板上再滚。

![l5-promote-panel-scrolled](figure:l5-promote-panel-scrolled)

#### 第 19 步 点「应用 Anima LLLite strength」右边的眼睛图标

找到「应用 Anima LLLite strength」那一行，点它最右边的眼睛图标。

你会看到：下面那一栏里这一行没了，它跳到了上面一栏，面板往上滚一点才看得见。画布上 Anima T2T 最下面、value 开关的下面多一栏 strength 1.00 的数字框，左边带一个输入圆点。

![l5-strength-promoted](figure:l5-strength-promoted)

露错了藏不回去，点眼睛之前看清行（03-03 记过）。

#### 第 20 步 在空白处点一下

在画布空白处点一下。

你会看到：右侧面板换回工作流总览，工具栏和白边没了。Anima T2T 上多了两样：左上角的 image 圆点，最下面的 strength 栏。

![l5-instance-ports](figure:l5-instance-ports)

子图里的东西从外面只看得见口。这两个就是刚才在里面露出来的：image 接控制图，strength 第五段接列表。蓝图 Anima T2T 本身没变，T2T 那张工作流也没变。

## Canny 路线 线稿当控制图

补丁接好了，现在给它一张控制图。最省事的是线稿：把 L0 那张图用 Canny 找出边缘、反转成白底黑线。外面的节点都摆在 T2T 三个节点的四周。

#### 第 21 步 在 分辨率选择器 左上方的空白处双击，输入 `LoadImage`，回车

在 分辨率选择器 左上方的空白处双击，输入 `LoadImage`，回车。

你会看到：搜索框里第一条 加载图像，第二条 加载图像（来自输出）。回车后节点跟着鼠标走。

![l5-search-loadimage](figure:l5-search-loadimage)

#### 第 22 步 把 加载图像 放到 分辨率选择器 的左上方，点一下

把 加载图像 放到 分辨率选择器 的左上方、Anima T2T 的左上，点一下。

你会看到：「图像」一栏显示 L0_00001_.png，下面是这张图的预览，底下写着 1024 x 1024；右边 图像、遮罩 两个圆点。

不对的话：「图像」一栏是别的图，或者下拉里没有 L0_00001_.png。点「图像」那一栏的下拉框，点「已导入」，点 `L0_00001_.png` 那张。下拉里没有：没复制进 `input\`，回到上面复制那一段；复制了还没有，在画布空白处点一下、按 `R`，再点开。

![l5-loadimage-placed](figure:l5-loadimage-placed)

加载图像 从输入目录读一张图，03-01 用它做过图生图。它的 图像 圆点是像素图，这一课当控制图的原料；遮罩 圆点重绘那一课才用到。

#### 第 23 步 在 加载图像 右边的空白处双击，输入 `Canny`，回车

在 加载图像 右边的空白处双击，输入 `Canny`，回车。

你会看到：搜索框里第一条 Canny边缘检测，后面两条是别的模型的 Canny 蓝图。回车后节点跟着鼠标走。

![l5-search-canny](figure:l5-search-canny)

#### 第 24 步 把 Canny边缘检测 放到 加载图像 的右边，点一下

把 Canny边缘检测 放到 加载图像 的右边，点一下。

你会看到：左边一个 图像 圆点，中间两栏 低阈值 0.40、高阈值 0.80，右边一个 图像 圆点。

![l5-canny-placed](figure:l5-canny-placed)

Canny 是找边缘的算法，两个阈值决定哪些明暗变化算线。调大线少，调小线多、连噪点也算线。官方模板给的 0.17 / 0.45 对动漫平涂正合适，这一课照它填。

#### 第 25 步 把 加载图像 的 图像 连到 Canny边缘检测 的 图像

从 加载图像 右边的「图像」圆点按住左键，拖到 Canny边缘检测 左边的「图像」圆点上松手。

你会看到：线连上了。

![l5-link-loadimage-canny](figure:l5-link-loadimage-canny)

#### 第 26 步 把 低阈值 改成 0.17、高阈值 改成 0.45

点 Canny边缘检测 的 低阈值 数字框，`Ctrl+A`，输入 `0.17`，回车。高阈值 同样改成 `0.45`。

你会看到：两栏显示 0.17、0.45。

![l5-canny-thresholds](figure:l5-canny-thresholds)

#### 第 27 步 在 Canny边缘检测 右边的空白处双击，输入 `ImageInvert`，回车

在 Canny边缘检测 右边的空白处双击，输入 `ImageInvert`，回车。

你会看到：搜索框里只有一条，反转图像。回车后节点跟着鼠标走。

![l5-search-invert](figure:l5-search-invert)

#### 第 28 步 把 反转图像 放到 Canny边缘检测 的右边，点一下

把 反转图像 放到 Canny边缘检测 的右边，点一下。

你会看到：一个小节点，左边 图像 圆点，右边 图像 圆点。

![l5-invert-placed](figure:l5-invert-placed)

反转是把黑和白掉个个儿。Canny 出来是黑底白线，any-test-like 这个权重学的是白底黑线，所以要反转一次。

#### 第 29 步 把 Canny边缘检测 的 图像 连到 反转图像 的 图像

从 Canny边缘检测 右边的「图像」圆点按住左键，拖到 反转图像 左边的「图像」圆点上松手。

你会看到：线连上了。

![l5-link-canny-invert](figure:l5-link-canny-invert)

#### 第 30 步 在 反转图像 右边的空白处双击，输入 `PreviewImage`，回车

在 反转图像 右边的空白处双击，输入 `PreviewImage`，回车。

你会看到：搜索框里第一条 预览图像，第二条 预览遮罩，第三条起是 Impact Pack 的 图像发送器。回车后节点跟着鼠标走。

![l5-search-preview](figure:l5-search-preview)

#### 第 31 步 把 预览图像 放到 反转图像 的右边，点一下

把 预览图像 放到 反转图像 的右边、保存图像 的左上，点一下。

你会看到：左边一个 图像 圆点，右边一个 images 圆点，里面还空着。

![l5-preview-placed](figure:l5-preview-placed)

预览图像 只看不存：图显示在节点里，不写进输出目录（临时文件放在 `output\` 根下，服务端自己删）。它右边也有一个输出口，图从那儿原样出去，这一课不接。

#### 第 32 步 把 反转图像 的 图像 连到 预览图像 的 图像

从 反转图像 右边的「图像」圆点按住左键，再拖一条出来，拖到 预览图像 左边的「图像」圆点上松手。

你会看到：线连上了。预览图像 里还没有图，运行以后才出。

![l5-link-invert-preview](figure:l5-link-invert-preview)

#### 第 33 步 在 反转图像 下面的空白处双击，输入 `GetImageSize`，回车

在 反转图像 下面的空白处双击，输入 `GetImageSize`，回车。

你会看到：搜索框里只有一条，获取图像尺寸。回车后节点跟着鼠标走。

![l5-search-getsize](figure:l5-search-getsize)

#### 第 34 步 把 获取图像尺寸 放到 反转图像 的下面，点一下

把 获取图像尺寸 放到 反转图像 的正下方、Anima T2T 的左上，点一下。

你会看到：左边一个 图像 圆点，右边三个圆点 宽度、高度、批处理大小。

![l5-getsize-placed](figure:l5-getsize-placed)

这是画布对齐。应用 Anima LLLite 会把控制图按画布的比例从中间裁一块，再缩放到画布大小；画布和控制图一样大就裁不到。**画布的宽高跟着控制图走，边就不会被裁掉**。获取图像尺寸 读出控制图的宽高，接到 Anima T2T 的 width / height 上。

#### 第 35 步 把 反转图像 的 图像 连到 获取图像尺寸 的 图像

从 反转图像 右边的「图像」圆点再拖一条出来，拖到 获取图像尺寸 左边的「图像」圆点上松手。

你会看到：线连上了。反转图像 的 图像 现在接着三处：预览图像、获取图像尺寸，还有下面要接的 Anima T2T。

![l5-link-invert-getsize](figure:l5-link-invert-getsize)

#### 第 36 步 把 获取图像尺寸 的 宽度 拖到 Anima T2T 的 width 圆点上松手

从 获取图像尺寸 右边的「宽度」圆点按住左键，拖到 Anima T2T 左边接着线的 width 圆点上松手。

你会看到：width 的线换成从 获取图像尺寸 来的，分辨率选择器 右边的 宽度 圆点空了。

![l5-link-width](figure:l5-link-width)

#### 第 37 步 把 高度 也拖到 Anima T2T 的 height 圆点上松手

从 获取图像尺寸 右边的「高度」圆点按住左键，拖到 Anima T2T 左边的 height 圆点上松手。

你会看到：height 的线也换了。分辨率选择器 右边的 宽度、高度 两个圆点都空着，变成灰点。

不对的话：以为 分辨率选择器 弄坏了。正常的，这一课画布跟着控制图走，它留着不接。

![l5-link-height](figure:l5-link-height)

#### 第 38 步 把 反转图像 的 图像 连到 Anima T2T 的 image

从 反转图像 右边的「图像」圆点再拖一条出来，拖到 Anima T2T 左上角的 image 圆点上松手。

你会看到：线连上了。控制图从这儿进子图，接到 应用 Anima LLLite 的 图像 上。

![l5-link-invert-image](figure:l5-link-invert-image)

#### 第 39 步 看一眼 Anima T2T 上的 text

看一眼 Anima T2T 上面的 text 框。

你会看到：text 里还是模板 A 那句（masterpiece, best quality, score_7 开头），text_1 还是负向模板。

![l5-prompt-unchanged](figure:l5-prompt-unchanged)

这一课不写新提示词。控制图只管结构，画的是谁、什么颜色靠提示词，模板 A 写的就是这张图。

#### 第 40 步 把 保存图像 的前缀改成 `Anima/L5_canny`

点 保存图像 的「文件名前缀」文本框，`Ctrl+A` 全选，输入 `Anima/L5_canny`，回车。

你会看到：框里显示 Anima/L5_canny。

![l5-prefix-canny](figure:l5-prefix-canny)

现在画布上是这样：

![l5-canvas-canny](figure:l5-canvas-canny)

#### 第 41 步 点「运行」

点顶栏的「运行」。

你会看到：「运行」旁边的 × 变成红色（取消），「0 个活动任务」变成「1 个活动任务」。Anima T2T 方块带上绿框，顶上一条蓝色细进度条。

![l5-running-canny](figure:l5-running-canny)

#### 第 42 步 等 × 变回灰色

等「运行」旁边的 × 变回灰色。30 步一张，半分钟左右；第一次要加载 LLLite 权重，不多几秒。

你会看到：保存图像 里出一张 1024 × 1024 的图，和 L0 同一个构图、人还在原来的位置。预览图像 里出一张白底黑线的线稿，和下面这张一样。

不对的话：以为卡住了。看「运行」旁边的 × 是不是红的、队列浮层里「全部: N%」是不是还在走，在走就没卡。

![l5-canny-control](figure:l5-canny-control)

控制图读图：脸的轮廓、发丝、裙褶都是线，背景的花是一团团的。成图照着这些线长，颜色和细节是提示词和种子定的，所以和 L0 像同一张、又不是同一张。

#### 第 43 步 在 保存图像 右边的空白处双击，输入 `ImageCompare`，回车

在 保存图像 右边的空白处双击，输入 `ImageCompare`，回车。

你会看到：搜索框里第一条 图像对比。回车后节点跟着鼠标走。

![l5-search-compare](figure:l5-search-compare)

#### 第 44 步 把 图像对比 放到 保存图像 的右边，点一下

把 图像对比 放到 保存图像 的右边、右侧面板的左边，点一下。

你会看到：一个 400 × 350 的大节点，左边 image_a、image_b 两个圆点，右边没有输出口，里面写着「没有可以对比的图像」。

![l5-compare-placed](figure:l5-compare-placed)

图像对比 只有界面、没有输出：两张图叠在一起，一条竖线当分界，左右看。它和保存图像不一样，不出文件。只有同一次运行里的两路图才接得上（03-05 记过）。

#### 第 45 步 把 反转图像 的 图像 连到 图像对比 的 image_a

从 反转图像 右边的「图像」圆点再拖一条出来，拖到 图像对比 左边的 image_a 圆点上松手。

你会看到：线连上了。

![l5-link-invert-compare](figure:l5-link-invert-compare)

#### 第 46 步 把 Anima T2T 的 图像 连到 图像对比 的 image_b

从 Anima T2T 右边的「图像」圆点按住左键，再拖一条出来，拖到 图像对比 左边的 image_b 圆点上松手。

你会看到：线连上了，保存图像 那条不受影响。节点里还写着「没有可以对比的图像」。

![l5-link-t2t-compare](figure:l5-link-t2t-compare)

#### 第 47 步 点「运行」

点顶栏的「运行」。

你会看到：几秒就完，× 多半来不及变红。上一张还在缓存里，这次只让 图像对比 取两张图，节点里两张图叠着、中间一条竖线。

![l5-running-compare](figure:l5-running-compare)

接上线不会自己出图，要再运行一次。

#### 第 48 步 把鼠标放到 图像对比 的图上左右挪

把鼠标放到 图像对比 的图上，左右挪一挪。

你会看到：节点里两张图叠着，中间一条细竖线带圆把手，竖线跟着鼠标走。左边线稿，右边成图。

不对的话：一拖节点跟着走了。滑块不用拖，鼠标放上去它就跟着走；按住拖是挪节点。按 `Ctrl+Z` 退回。

![l5-compare-canny](figure:l5-compare-canny)

读图：竖线挪到脸和头发上，看成图的轮廓有没有落在控制图的线上。下面这张 `l5-canny-result` 是同一组东西拼好的样子。

![l5-canny-result](figure:l5-canny-result)

## 深度路线 深度图当控制图

线稿管的是线条。深度图管的是另一件事：谁在前谁在后、各占多大。ComfyUI 自带一个估深度的模型 Depth Anything 3，官方把它打包成了蓝图，从画布上双击弹出的搜索框的「蓝图」页签里加。

#### 第 49 步 在画布空白处双击，点搜索框上的「蓝图」页签

在 加载图像 下面那块空白处双击，点搜索框顶上的「蓝图」页签。

你会看到：页签换成「蓝图」，下面列着分组 Subgraph Blueprints、User、Image Tools、Preprocessors 等。

![l5-search-blueprint-tab](figure:l5-search-blueprint-tab)

默认的页签列的是节点，蓝图在「蓝图」页签里。侧栏的「节点库」只列节点，没有蓝图。

#### 第 50 步 输入 `Depth Anything`，点「Image Depth Estimation (Depth Anything 3)」

在搜索框里输入 `Depth Anything`。点列表里的「Image Depth Estimation (Depth Anything 3)」。

你会看到：两条带 Blueprint 角标的：Image Depth Estimation (Depth Anything 3) 和 Video Depth Estimation (Depth Anything 3)。点了 Image 那条，一个 400 × 360 的大方块跟着鼠标走。

不对的话：写着「无结果」。搜的是 `Depth Anything 3`，这个页签里带了 3 搜不到，去掉 3 再搜。

不对的话：搜出来好几条带 depth 的，MoGe、Lotus Depth、Marigold V2。那是别的深度估计模型，选名字里有 Depth Anything 3 的那条。

![l5-search-da3](figure:l5-search-da3)

#### 第 51 步 把它放到 加载图像 的下面，点一下

把方块放到 加载图像 的下面、分辨率选择器 的左边，点一下。

你会看到：方块落下来，标题 Image Depth Estimation (Depth Anything 3)。左边一个 image 圆点，右边一个 IMAGE 圆点，中间六栏 resolution 504、resize_method upper_bound_resize、output_type depth、output_normalization v2_style、apply_sky_clip 关着、model_name depth_anything_3_mono_large.safetensors，底下一栏「进入子图」。

不对的话：放下去压着 分辨率选择器。往左挪一点，它的左缘贴着画布左边也行。

![l5-blueprint-added](figure:l5-blueprint-added)

这是蓝图：Comfy 官方打包好的子图，里面是三个节点，加载 Depth Anything 3 模型、跑一遍、画成灰度图。和 03-03 发布的 Anima T2T 是同一种东西，底部的「进入子图」能进去看。六栏控件都露在外面，这一课都不动。

#### 第 52 步 把 加载图像 的 图像 连到蓝图的 image

从 加载图像 右边的「图像」圆点再拖一条出来，拖到蓝图左边的 image 圆点上松手。

你会看到：线连上了。

![l5-link-loadimage-da3](figure:l5-link-loadimage-da3)

Depth Anything 3 是一个专门估“每个像素离镜头多远”的模型。它出一张灰度图，白 = 近、黑 = 远。它跑起来不到一秒。

#### 第 53 步 在蓝图下面的空白处双击，输入 `PreviewImage`，回车

在蓝图下面的空白处双击，输入 `PreviewImage`，回车。

你会看到：搜索框里第一条 预览图像。回车后节点跟着鼠标走。

![l5-search-preview-2](figure:l5-search-preview-2)

#### 第 54 步 把 预览图像 放到蓝图的下面，点一下

把 预览图像 放到蓝图的正下方，点一下。

你会看到：第二个 预览图像，左边 图像 圆点，右边 images 圆点，里面空着。

![l5-preview-2-placed](figure:l5-preview-2-placed)

#### 第 55 步 把蓝图的 IMAGE 连到 预览图像 的 图像

从蓝图右边的 IMAGE 圆点按住左键，拖到 预览图像 左边的「图像」圆点上松手。

你会看到：线连上了。

![l5-link-da3-preview](figure:l5-link-da3-preview)

#### 第 56 步 把蓝图的 IMAGE 拖到 Anima T2T 的 image 圆点上松手

先在空白处点一下，取消选中蓝图（选着它时上方的工具栏会盖住旁边的圆点）。再从蓝图右边的 IMAGE 圆点按住左键，再拖一条出来，拖到 Anima T2T 左上角接着线的 image 圆点上松手。

你会看到：image 的线换成从蓝图来的，反转图像 那条没了。

不对的话：线连到了蓝图自己的 image 口上。蓝图的 image 在蓝图左边，Anima T2T 的 image 在它左上角，两个都叫 image。按 `Ctrl+Z` 撤销，重拖到 Anima T2T 上。

![l5-link-da3-image](figure:l5-link-da3-image)

#### 第 57 步 点 Anima T2T 底部的「进入子图」

点 Anima T2T 最底下那栏的「进入子图」。

你会看到：面包屑 L5 / Anima T2T 又出来了，应用 Anima LLLite 和 加载模型补丁 还在 切换 旁边。

![l5-inside-again](figure:l5-inside-again)

线稿和深度吃的不是同一个权重，进去换。

#### 第 58 步 点 加载模型补丁 的 名称 下拉，选 `anima-lllite-depth-1.safetensors`

点 加载模型补丁 的 名称 下拉框，选 `anima-lllite-depth-1.safetensors`。

你会看到：名称 一栏显示 anima-lllite-depth-1.safetensors。

不对的话：下拉里没有这个文件。它没放进 `models\model_patches\`。放好按 `R` 再点开。

![l5-patch-depth](figure:l5-patch-depth)

depth-1 是按深度图训的那一代 LLLite 权重。LLLite 的权重按吃的控制图分：any-test-like-v2 吃线稿和灰度图，depth-1 吃近白远黑的深度图，inpainting-v2 重绘用。v2 代是在 Base v1.0 上训的，最稳；depth-1 是 Preview3 时代的，在 v1.0 上质量略降但仍可用。

#### 第 59 步 点面包屑上的 L5，回到外面

点顶栏面包屑上的 L5。

你会看到：回到外面，Anima T2T 左上角的 image 圆点接着从蓝图来的线。

![l5-back-outside-depth](figure:l5-back-outside-depth)

#### 第 60 步 把 图像对比 的 image_a 换成蓝图的 IMAGE

从蓝图右边的 IMAGE 圆点再拖一条出来，拖到 图像对比 左边接着线的 image_a 圆点上松手。

你会看到：image_a 的线换成从蓝图来的，反转图像 那条没了。

![l5-link-da3-compare](figure:l5-link-da3-compare)

#### 第 61 步 把 保存图像 的前缀改成 `Anima/L5_depth`

点 保存图像 的「文件名前缀」文本框，`Ctrl+A`，输入 `Anima/L5_depth`，回车。

你会看到：框里显示 Anima/L5_depth。

![l5-prefix-depth](figure:l5-prefix-depth)

现在画布上是这样：

![l5-canvas-depth](figure:l5-canvas-depth)

#### 第 62 步 点「运行」

点顶栏的「运行」。

你会看到：× 变成红色，「1 个活动任务」。进度条在 Anima T2T 上。

![l5-running-depth](figure:l5-running-depth)

#### 第 63 步 等 × 变回灰色

等「运行」旁边的 × 变回灰色。深度估计不到一秒，采样还是半分钟左右。

你会看到：第二个 预览图像 里出一张白近黑远的深度图，保存图像 里出一张成图，图像对比 的左边换成了深度图。

![l5-depth-control](figure:l5-depth-control)

深度图读图：人最白，花是灰的，天最黑。没有一条线，只有大块，深度管的是谁在前谁在后、各占多大，不管线条。

![l5-depth-result](figure:l5-depth-result)

成图读图：构图和 Canny 那张相同，人还在正中、花枝在两边；头发和花没有线稿那种硬边，体块是对的。差别在颜色：天空是蓝的、发带是红的，提示词没写这两样，深度图也不管颜色。把鼠标放到 图像对比 上挪一挪：Canny 更贴线条，深度更贴体块；想自由一点用深度，想照着线一点用 Canny。

## 扫一遍 strength

强度只有一个旋钮没定。和 02-01 起一样用列表法：把 0.8、1.0、1.2 各做成一个 浮点数，用 创建列表 合成一个列表，接进 Anima T2T 露出来的 strength，运行一次出三张。先把控制图和补丁换回线稿这一组。

#### 第 64 步 把 反转图像 的 图像 拖回 Anima T2T 的 image

从 反转图像 右边的「图像」圆点按住左键，再拖一条出来，拖到 Anima T2T 左上角接着线的 image 圆点上松手。

你会看到：image 的线换回 反转图像，蓝图那条没了。

![l5-link-invert-image-back](figure:l5-link-invert-image-back)

#### 第 65 步 点 Anima T2T 底部的「进入子图」

点 Anima T2T 最底下那栏的「进入子图」。

你会看到：面包屑 L5 / Anima T2T，还是那 19 个节点。

![l5-inside-third](figure:l5-inside-third)

#### 第 66 步 把 加载模型补丁 的 名称 换回 `anima-lllite-any-test-like-v2.safetensors`

点 加载模型补丁 的 名称 下拉框，选 `anima-lllite-any-test-like-v2.safetensors`。

你会看到：名称 一栏显示 anima-lllite-any-test-like-v2.safetensors。

不对的话：忘了换回。扫描会扫成深度那组的 strength，三张和课文的对不上。回这一步换回再运行。

![l5-patch-back](figure:l5-patch-back)

#### 第 67 步 点面包屑上的 L5，回到外面

点顶栏面包屑上的 L5。

你会看到：回到外面，Anima T2T 的 image 接着 反转图像。

![l5-back-outside-scan](figure:l5-back-outside-scan)

#### 第 68 步 回到实验记录本，用「生成扫描」记下三行 strength

回到实验记录本，在「生成扫描」里变量选 其它变量，取值一行一个，填下面三行，点「生成扫描」：

```
0.8
1.0
1.2
```

新行带着上一行的 目的 和 分辨率，文件名或目录 是记录本自动编的，都要改。三行的 目的 写 `LLLite 强度`，分辨率 填 `1024`，文件名或目录 写 `Anima/L5_strength`。steps 30、cfg 4、denoise 1、seed 42、模型 / LoRA 带过来的就是对的，不用动。结论 一列等看过图再手写。

你会看到：表里多了三行，一个实验 ID，只有 其它变量 一列不同。

![l5-lab-log-strength](figure:l5-lab-log-strength)

#### 第 69 步 加一个 浮点数，值填 0.8

在 分辨率选择器 下面的空白处双击，输入 `PrimitiveFloat`，回车，放到 分辨率选择器 的正下方点一下。点「值」的数字框，`Ctrl+A`，输入 `0.8`，回车。

你会看到：浮点数 节点，值 一栏显示 0.8，右边一个圆点。

![l5-float-08](figure:l5-float-08)

#### 第 70 步 再加一个 浮点数，值填 1.0

双击它下面的空白处，输入 `PrimitiveFloat`，回车，放到正下方点一下。值 填 `1.0`。

你会看到：第二个 浮点数，值 一栏显示 1.0。

![l5-float-10](figure:l5-float-10)

#### 第 71 步 再加一个，值填 1.2

同样再加一个，放到正下方。值 填 `1.2`。

你会看到：三个 浮点数 上下排成一列，0.8、1.0、1.2。

![l5-float-12](figure:l5-float-12)

#### 第 72 步 加一个 创建列表

在三个 浮点数 右边的空白处双击，输入 `CreateList`，回车，放到中间那个 浮点数 右边点一下。

你会看到：创建列表 节点，左边两个空的圆点 input0、input1，右边一个圆点写着「列表」。

![l5-list-added](figure:l5-list-added)

创建列表 把几个数合成一个列表（03-04 扫降噪用过）。放好后在空白处点一下，取消选中。节点选着时它上方浮着一条工具栏，会挡住旁边节点的圆点。

#### 第 73 步 把 0.8 连到 创建列表

从 0.8 那个 浮点数 右边的圆点按住左键，拖到 创建列表 的 input0 圆点上松手。

你会看到：线连上了。创建列表 还是两个口。

![l5-link-08-list](figure:l5-link-08-list)

#### 第 74 步 把 1.0 连到 创建列表

从 1.0 右边的圆点拖到 input1 上松手。

你会看到：线连上了。下面多出第三个口 input2。接满一个多一个，从上往下顺着接，顺序不会乱。

![l5-link-10-list](figure:l5-link-10-list)

#### 第 75 步 把 1.2 连到 创建列表

从 1.2 右边的圆点拖到 input2 上松手。

你会看到：线连上了，下面多出一个空口 input3。空着的口不用管。

![l5-link-12-list](figure:l5-link-12-list)

#### 第 76 步 把 创建列表 连到 Anima T2T 的 strength

从 创建列表 右边的「列表」圆点按住左键，拖到 Anima T2T 最下面 strength 那一行左边的圆点上松手。

你会看到：strength 的数字框没了，一条线从 创建列表 连过来。

不对的话：接到了 width 或别的圆点上。strength 在 Anima T2T 的最下面，进入子图 那一栏的上面。按 `Ctrl+Z` 撤销，重接。

![l5-link-list-strength](figure:l5-link-list-strength)

列表接进一个数值口，运行一次按列表出几张，每张用列表里的一个数。强度 1.0 那张就是前面出过的那张，三张里只有它和 0.8、1.2 的差别要看。

#### 第 77 步 把 保存图像 的前缀改成 `Anima/L5_strength`

点 保存图像 的「文件名前缀」文本框，`Ctrl+A`，输入 `Anima/L5_strength`，回车。

你会看到：框里显示 Anima/L5_strength。这次运行它一次出三张，文件名都以 L5_strength 开头。

![l5-prefix-strength](figure:l5-prefix-strength)

现在画布上是这样：

![l5-canvas-scan](figure:l5-canvas-scan)

#### 第 78 步 点「运行」

点顶栏的「运行」。

你会看到：× 变成红色，「1 个活动任务」。Anima T2T 带绿框和蓝色进度条，这次它要跑三遍，队列浮层里「全部」那一条走得比往常慢。

![l5-running-scan](figure:l5-running-scan)

#### 第 79 步 等 × 变回灰色

等「运行」旁边的 × 变回灰色。三张一批，每张 30 步，一分半左右。

你会看到：保存图像 里出三张缩略图，三张翻着看。

不对的话：以为卡住了。看「运行」旁边的 × 是不是红的、队列浮层里「全部: N%」是不是还在走，在走就没卡。

![l5-strength](figure:l5-strength)

三张乍看一样：同种子、同控制图，构图和人的位置都不会变。差别在发丝和缎带的边上，要凑近看：0.8 的线略松，有的线没跟到底；1.0 刚好；1.2 的边更硬，带一点线稿的硬边，再大就成了描图。

#### 第 80 步 回到实验记录本，把三行的 结论 写上，起点值选 1.0

回到实验记录本，在三行的 结论 一列把看出来的写上。课文写的是 `松`、`贴`、`线稿感`。起点值选 `1.0`，记在 结论 里或者便签上都行，下一课从它出发。

你会看到：三行的 结论 都有字了，检查结果里「没写结论」的提醒没了。

![l5-lab-log-conclusion](figure:l5-lab-log-conclusion)

#### 第 81 步 把 创建列表 从 strength 上拔掉

按住 Anima T2T 最下面 strength 那一行左边的输入圆点，拖到空白处松手。弹出「搜索节点」搜索框，按 `Esc` 关掉它。

你会看到：搜索框没了，从 创建列表 来的线也没了，strength 那一行的数字框回来了，显示 1.00。

不对的话：没按 Esc 就点了搜索框里的东西，画布上多出一个节点连到了 strength 上。按 `Ctrl+Z` 撤销。

![l5-unplug-list](figure:l5-unplug-list)

口空着就用节点里的数，这里是 1.00，不报缺输入。三个 浮点数 和 创建列表 留着不删，要用再接。

#### 第 82 步 把 保存图像 的前缀改回 `Anima/L5_canny`

点 保存图像 的「文件名前缀」文本框，`Ctrl+A`，输入 `Anima/L5_canny`，回车。

你会看到：框里显示 Anima/L5_canny。

![l5-prefix-back](figure:l5-prefix-back)

## 记下来

#### 第 83 步 用「生成扫描」记下三行

回到实验记录本，再点一次「生成扫描」，变量 其它变量，取值填下面三行：

```
Canny 0.17 / 0.45 取反 · any 1.0
DA3 v2_style · depth-1 1.0
strength 0.8 / 1.0 / 1.2
```

新行带着上一行的 目的，文件名或目录 是记录本自动编的，都要改。三行的 目的 写 `结构控制`，分辨率 填 `1024`，文件名或目录 写 `Anima/L5_canny ~ L5_strength`。结论 一列手写。

你会看到：又多了三行，实验 ID 是下一个，只有 其它变量 一列不同。

![l5-lab-log-rows](figure:l5-lab-log-rows)

#### 第 84 步 点「+ 今日基线」

回到实验记录本，往下滚到最下面，点「+ 今日基线」。它从最后一行预填，照着改：模型 / LoRA 填 `base-v1.0`（按你自己定的写），采样器 / 调度器 填 `euler / simple`，cfg 填 `4`，steps 填 `30`，denoise 填 `1`。复盘 一栏写 `LLLite any-test-like-v2 1.0，控制图 Canny 0.17 / 0.45 取反；深度 depth-1 1.0（Depth Anything 3 v2_style）`。

你会看到：「今日基线」表多了一行，检查结果里没有蓝色提醒。

不对的话：点完没看到。往下滚，「今日基线」表在实验表下面。

![l5-baseline](figure:l5-baseline)

按 `Ctrl+S` 把 L5 存一下。结构控制的手法到这里齐了：下一课重绘，补丁换成 inpainting，控制图里多一张遮罩。

## 总结

你在 T2T 上另存出 L5，进子图在 切换 和 K采样器 之间接了 加载模型补丁 和 应用 Anima LLLite，把 image 和 strength 露成了子图的口。Canny 路线上，Canny边缘检测 0.17 / 0.45 加反转出了一张白底黑线的控制图，画布跟着控制图走，成图和课文里那张一样。深度路线上从「蓝图」页签加了 Image Depth Estimation (Depth Anything 3)，换了 depth-1，出了一张更贴体块的图。最后用 创建列表 扫了 strength 0.8 / 1.0 / 1.2，选定了起点，连同两种控制的结论记进了实验记录本。

这一课碰到的名字：

| 名字 | 它是什么，起什么作用 | 在哪 |
|---|---|---|
| 控制图 / 应用 | 控制图是告诉模型“结构长什么样”的一张图，线稿、深度图、涂鸦都行；应用 Anima LLLite 把它贴到模型上，采样时模型每一步都看着它，成图照着它的结构长 | 子图里，切换 和 K采样器 之间 |
| 模型补丁 | LLLite 的权重文件，十几 MB，加载模型补丁 读它。它不改提示词、不改条件，只改模型，所以接在 MODEL 线上；SD 系的 应用ControlNet 接在条件线上，不是一回事 | 子图里 切换 下面，名称 选文件 |
| 露输入口 | 子图里节点的输入圆点拖到输入括号最下面的灰点上，外面方块左边就多一个口；和 03-04 露输出口同一回事，方向反过来 | 子图里面最左边的括号 |
| 编辑子图组件 | 选中方块后工具栏里的按钮，右侧面板里点控件右边的眼睛图标，把控件露到方块上 | Anima T2T 的工具栏 |
| 强度（strength） | 控制多强，0 等于不应用；调大到 1.2 ~ 1.5 更听话，调小到 0.6 ~ 0.8 更自由 | 应用 Anima LLLite 的 强度；露在 Anima T2T 最下面一栏 |
| 起始百分比 / 结束百分比 | 控制从采样的百分之几开始、到百分之几结束；结构控制从头到尾都要，0 到 1 不动 | 应用 Anima LLLite 的中间两栏 |
| Canny边缘检测 / 阈值 | 找边缘的算法；低阈值、高阈值 决定哪些明暗变化算线，调大线少、调小线多连噪点也算线 | 加载图像 右边 |
| 反转 | 把黑底白线翻成白底黑线，any-test-like 这个权重学的是白底黑线 | Canny边缘检测 右边 |
| 预览图像 | 只看不存，图显示在节点里；右边也有一个输出口，图原样出去 | 反转图像 右边、蓝图下面 |
| 画布对齐 / 中心裁剪 | 应用 Anima LLLite 把控制图按画布的比例从中间裁一块再缩放到画布大小；画布和控制图一样大就裁不到，所以画布的宽高跟着控制图走 | 获取图像尺寸 的 宽度 / 高度，接 Anima T2T 的 width / height |
| 图像对比 / 滑块 | 两张图叠在一起、一条竖线当分界；鼠标放在图上左右挪，竖线跟着走，按住拖会把节点拖走；只有同一次运行里的两路图才接得上 | 保存图像 右边 |
| 蓝图 | Comfy 官方打包好的子图，在画布上双击弹出的搜索框的「蓝图」页签里（侧栏的「节点库」只列节点）；Image Depth Estimation (Depth Anything 3) 里面是加载模型、跑一遍、画成灰度图三个节点，控件露在外面 | 加载图像 下面 |
| 深度图 / Depth Anything 3 | 专门估“每个像素离镜头多远”的模型，出一张灰度图，白 = 近、黑 = 远；人最白、花是灰的、天最黑，跑起来不到一秒 | 蓝图的 IMAGE |
| depth-1 / 训练代际 | LLLite 的权重按吃的控制图分，any-test-like-v2 吃线稿和灰度图，depth-1 吃深度图；v2 代是在 Base v1.0 上训的，最稳 | 加载模型补丁 的 名称 |
| 创建列表 | 把几个数合成一个列表，接进一个数值口，运行一次按列表出几张 | 三个 浮点数 右边 |
| 顶掉 | 一个输入只能接一条线，拖到已接线的输入圆点上松手就替换旧线，不用先拔；这一课用它把 应用 Anima LLLite 插进模型线、把 获取图像尺寸 的宽高换掉 分辨率选择器 的 | K采样器 的 模型 圆点、Anima T2T 的 width / height / image 圆点 |

这一课加的节点。界面上显示的是中文名，搜索框里输的是英文类名：

| 节点（搜索用的类名） | 值 |
|---|---|
| [加载模型补丁](/nodes/ModelPatchLoader/)（`ModelPatchLoader`） | 名称 `anima-lllite-any-test-like-v2.safetensors`（深度那一段换成 `anima-lllite-depth-1.safetensors`，扫描前换回） |
| [应用 Anima LLLite](/nodes/AnimaLLLiteApply/)（`AnimaLLLiteApply`） | 强度 1.00、起始百分比 0.000、结束百分比 1.000 |
| [加载图像](/nodes/LoadImage/)（`LoadImage`） | 图像 `L0_00001_.png` |
| [Canny边缘检测](/nodes/Canny/)（`Canny`） | 低阈值 0.17、高阈值 0.45 |
| [反转图像](/nodes/ImageInvert/)（`ImageInvert`） | 不动 |
| [预览图像](/nodes/PreviewImage/)（`PreviewImage`），两个 | 不动 |
| [获取图像尺寸](/nodes/GetImageSize/)（`GetImageSize`） | 不动；宽度 / 高度 接 Anima T2T 的 width / height |
| [图像对比](/nodes/ImageCompare/)（`ImageCompare`） | 不动 |
| [浮点数](/nodes/PrimitiveFloat/)（`PrimitiveFloat`），三个 | 值 0.8、1.0、1.2 |
| [创建列表](/nodes/CreateList/)（`CreateList`） | 不动 |
| 蓝图 Image Depth Estimation (Depth Anything 3)，里面的 [LoadDA3Model](/nodes/LoadDA3Model/) / [DA3Inference](/nodes/DA3Inference/) / [DA3Render](/nodes/DA3Render/) 不单独加 | resolution 504、resize_method upper_bound_resize、output_type depth、output_normalization v2_style、apply_sky_clip 关、model_name `depth_anything_3_mono_large.safetensors`，都是默认 |

模型线读图。回头看第 15 步那张 `l5-subgraph-patched`：UNet加载器 的 MODEL 进 LoRA加载器（仅模型），出来和直通的一起进 切换。切换 的 输出 进 应用 Anima LLLite，应用 Anima LLLite 的 模型 进 K采样器。加载模型补丁 的 模型补丁 从旁边进 应用 Anima LLLite。K采样器 拿到的是带着控制图的模型，Positive、Negative 两条条件线没动。SD 系的 应用ControlNet 把控制图编进条件，Anima 的 LLLite 改的是模型的前向，所以它长在模型线上，和 LoRA 一样可以串起来。补丁挂在 LoRA加载器 之前还是之后，出的图逐像素相同，所以插在 切换 和 K采样器 之间，和官方模板插在 UNet加载器 后面是等价的。

画布为什么要跟着控制图走：应用 Anima LLLite 会把控制图按画布的比例从中间裁一块，再缩放到画布大小（latent 的 8 倍）。画布和控制图一样大，就裁不到；画布的比例和控制图不一样，控制图的边就被裁掉了。所以第 36 / 37 步用 获取图像尺寸 把画布的宽高定成控制图的宽高，1024 × 1024 的控制图出 1024 × 1024 的图。

### 六种权重怎么选

| 文件 | 训练代际 | 控制图长什么样 | 备注 |
|---|---|---|---|
| `anima-lllite-any-test-like-v2` | Base v1.0 | 线稿 / 涂鸦（HED、PiDiNet）/ 灰度图的混合 | 官方模板喂的是 Canny 取反（白底黑线）；最通用，这一课用它 |
| `anima-lllite-inpainting-v2` | Base v1.0 | RGB 原图 + 1 通道 mask（白 = 重绘区） | 下一课重绘用 |
| `anima-lllite-depth-1` | Preview3 时代 | 深度图：白 = 近，黑 = 远（Depth Anything V2 / V3 风格） | 在 v1.0 上“质量略降但仍可用”，这一课的深度路线 |
| `anima-lllite-lineart-1` | Preview3 时代 | 白底黑线的线稿 | 同上 |
| `anima-lllite-scribble-1` | Preview3 时代 | 黑底白线的涂鸦 | 同上 |
| `anima-lllite-pose-1` | Preview3 时代 | DWPose 标准输出（彩色骨架 + 脸 / 手关键点） | 效果明显弱于其它几种，当“软先验”用 |

**两个 v2 代权重是在 Base v1.0 上训的，效果最稳**。四种 Preview3 代的在 v1.0 上本来就弱一些。

### strength 起始 结束

下表是起点值，出过图、看过结果再改：

| 参数 | 起点值 | 调法 |
|---|---|---|
| 强度（strength） | 1.00 | 不听话就升到 1.2 ~ 1.5；太死板、纹理像控制图就降到 0.6 ~ 0.8（kohya：控制太强就降 strength 或缩小区间）；0 等于不应用 |
| 起始百分比（start_percent） | 0.000 | 结构控制一般从 0 开始 |
| 结束百分比（end_percent） | 1.000 | 想让模型自由收尾就降到 0.8 ~ 0.9（通用 ControlNet 经验，Anima 需实测） |
| 掩码（mask） | 不接 | 3 通道权重接了也会被忽略（源码：非 4 通道权重强制不用 mask）；inpainting 权重必接，在 0.5 处二值化，软边无效（下一课） |

多个 LLLite 可以串联，例如姿势加深度：前一个 应用 Anima LLLite 的 模型 接后一个的 模型，各自有独立的强度与生效区间。串联时强度是相加的，别都拉满。

## 页尾速查

### 这一课的固定值

下表是起点值，出过图、看过结果再改。

| 参数 | 取值 | 说明 |
|---|---|---|
| 起点 | 03-03 存下的 T2T，另存为 `L5` | T2T 不动；K采样器 种子 42 固定值、步数 30、cfg 4、euler / simple、降噪 1 |
| 应用 Anima LLLite（子图里） | 强度 1.00、起始百分比 0.000、结束百分比 1.000 | 都是默认；image 和 strength 露成子图的口 |
| 加载模型补丁 | 名称 `anima-lllite-any-test-like-v2.safetensors`，深度那一段换成 `anima-lllite-depth-1.safetensors`，扫描前换回 | 下拉第一项是 any-test-like-v2 |
| 加载图像 | 图像 `L0_00001_.png` | 输入目录第一层只有它时自动选上；放完要按 `R` |
| Canny边缘检测 | 低阈值 0.17、高阈值 0.45 | 默认 0.40 / 0.80 |
| 反转图像、预览图像、获取图像尺寸 | 不动 | 获取图像尺寸 的 宽度 / 高度 接 Anima T2T 的 width / height，1024 × 1024 |
| 蓝图 Image Depth Estimation (Depth Anything 3) | resolution 504、resize_method upper_bound_resize、output_type depth、output_normalization v2_style、apply_sky_clip 关、model_name `depth_anything_3_mono_large.safetensors` | 都是默认，不进蓝图 |
| 提示词 | Positive 模板 A、Negative 负向模板 | 不动 |
| 保存图像 前缀 | `Anima/L5_canny`、`Anima/L5_depth`、`Anima/L5_strength`，最后改回 `Anima/L5_canny` | 都落在输出目录的 `Anima` 文件夹下；预览图像 的临时文件 `ComfyUI_temp_*` 在 `output\` 根下，服务端自己删 |
| 扫描 | 创建列表 接 0.8 / 1.0 / 1.2 三个 浮点数 | 起点值 1.0 |
| 今日基线 | `base-v1.0`、euler / simple、4、30、1 | LLLite 那一句写在复盘里 |
| 不加的 | 官方模板里「缩到 1 MP」的 调整图像/掩码大小 | 1024² 底图上是空操作；底图比 1 MP 大得多才缩 |

三版本完整基线见[三版本参数基线](/resources/param-baseline/)。

### 预处理器

| 想要的控制 | 预处理器 | 配的权重 | 在哪 |
|---|---|---|---|
| 边缘 / 线稿（最省事） | Canny边缘检测 0.17 / 0.45 接 反转图像 | any-test-like-v2 | 核心；这一课 |
| 深度 | 蓝图 Image Depth Estimation (Depth Anything 3)，近白远黑 | depth-1 | 核心；这一课 |
| 深度（备选） | Depth Anything V2 / Lotus / MoGe 蓝图 | depth-1 | 画布搜索框的「蓝图」页签；没试过 |
| 姿势 | DWPose（社区 `comfyui_controlnet_aux`）；核心的 SDPose 蓝图输出格式和训练用的 DWPose 不同 | pose-1 | 社区 |
| 线稿 / 涂鸦 | `comfyui_controlnet_aux` 的 Lineart / HED / PiDiNet，或 kohya 训练时用的 AniLines、MangaLineExtraction | lineart-1 / scribble-1 | 社区 |
| 手涂 | Painter 节点白底黑线直接画 | any-test-like-v2 | 核心；下一课 |

官方 Any Control 模板的便签写着，其它预处理器可以替换 Canny边缘检测 那一段。

### 调参顺序

先用 预览图像 确认控制图本身是对的（线稿白底黑线、深度图近白远黑）。再扫强度 0.8 / 1.0 / 1.2，然后试 结束百分比 1.0 / 0.85，最后才动 起始百分比。控制图不对，调强度是白费。

### 常见问题

| 现象 | 原因 / 处理 | 回到 |
|---|---|---|
| 节点和课文里的图画得不一样 | 你看到的是传统画布节点。回[准备课第 2 步起](/lessons/00-01-setup/#第-2-步-点左下角的设置)把 Nodes 2.0 打开（设置里的 Modern Node Design 开关），再刷新页面 | 准备课第 2 步 |
| 打开 T2T 画布里只有一两个节点 | 窗口比课文的小。在空白处滚轮向下滚两下缩小画布 | 第 1 步 |
| 按 `Ctrl+S` 想另存，什么都没弹 | 存过的工作流上 `Ctrl+S` 是直接存回 T2T。在标签页上点右键，点「另存为」 | 第 3 步 |
| 「另存为」弹出了「覆盖现有文件？」 | 之前存过同名的 L5。点「覆盖」，或者换个名字 | 第 3 步 |
| 分辨率选择器 被「工作流」面板压着 | 面板开着。点它右上角的 × 收掉 | 第 2 步 |
| 应用 Anima LLLite 放不进 切换 和 K采样器 之间 | 两个节点之间只有一条缝。先把 K采样器 按住标题栏往下拖，再把 应用 Anima LLLite 放到它原来的位置 | 第 6 步 |
| 加出来的是别的节点 | 搜类名回车前鼠标挪进了搜索框，悬停到了别的行。按 `Delete` 删掉，重新搜，输完直接回车，鼠标别动 | 第 7 步 |
| 新节点没地方放，或者放下去落在小地图、底部控制条、右侧面板后面，拖不成线 | 窗口不够宽。落在小地图、底部控制条后面的往右上放；伸到右侧面板后面的往左放一点。不行就在空白处按住左键拖动画布，或者滚轮向下滚缩小画布 | 第 21 步 |
| 保存图像 被拖宽了一截 | 抓到了节点四个角上的改大小把手。按 `Ctrl+Z` 退回，拖节点抓标题栏正中 | 第 44 步 |
| 加载图像 的下拉里没有 `L0_00001_.png` | 没复制进 `input\`，或者放完没按 `R`。在画布空白处点一下、按 `R`，再点开下拉 | 第 22 步 |
| 控制图是黑底白线，成图像负片 | 忘了反转，Canny边缘检测 直接接到了 image 上。中间接上 反转图像 | 第 29 步 |
| 控制图线太少 / 太多 | 两个阈值没改，还是 0.40 / 0.80。改成 0.17 / 0.45；线少再调小，线多再调大 | 第 26 步 |
| 预览图像 里没有图 | 还没运行。线接对了，第 42 步运行以后才出 | 第 42 步 |
| 出的图比例不对，或者边被裁了 | width / height 没接到 获取图像尺寸 上，画布比例和控制图不一致。回第 36 / 37 步把两条线接上 | 第 36 步 |
| 分辨率选择器 右边的 宽度、高度 圆点变灰了 | 正常：这一课画布跟着控制图走，它留着不接 | 第 37 步 |
| 点「运行」右上角弹「缺少必需输入」，什么都不跑 | 保存图像 的 图片 圆点空着。把线接上再运行 | 第 41 步 |
| 运行后 保存图像 变高了，压住下面的节点 | 出图后它带着预览图。按住标题栏挪开，或者把下面的节点挪开 | 第 42 步 |
| 输出目录根下多了 `ComfyUI_temp_*` 的图 | 预览图像 的临时文件，服务端一会儿自己删 | 第 42 步 |
| 图像对比 里写着「没有可以对比的图像」 | 接上线以后要再点一次「运行」它才取图 | 第 47 步 |
| 一拖 图像对比 的滑块，节点跟着走了 | 滑块不用拖，把鼠标放到图上左右挪它就跟着走。按 `Ctrl+Z` 退回 | 第 48 步 |
| 侧栏「节点库」里找不到蓝图 | 节点库只列节点。蓝图在画布上双击弹出的搜索框的「蓝图」页签里 | 第 49 步 |
| 「蓝图」页签里搜 `Depth Anything 3` 没结果 | 这个页签带了 3 搜不到。只搜 `Depth Anything` | 第 50 步 |
| 搜出来好几条带 depth 的 | MoGe、Lotus Depth、Marigold V2 是别的深度估计模型。选 Image Depth Estimation (Depth Anything 3) | 第 50 步 |
| 蓝图放下去压着 分辨率选择器 | 它有 400 宽。往左挪一点 | 第 51 步 |
| 线连到了蓝图自己的 image 口上 | 蓝图的 image 在蓝图左边，Anima T2T 的 image 在它左上角，两个都叫 image。按 `Ctrl+Z` 撤销，重拖到 Anima T2T 上 | 第 56 步 |
| 加载模型补丁 的 名称 下拉里没有 `anima-lllite-depth-1` | 文件没放进 `models\model_patches\`。放好按 `R` 再点开 | 第 58 步 |
| 加载模型补丁 变成橙色、带“问题”角标 | 同上，权重文件没放进去或者放错了目录（必须 `models\model_patches\`） | 第 10 步 |
| 换了补丁忘换回，扫描出的三张和课文对不上 | 扫描成了深度那组。进子图把 名称 换回 any-test-like-v2 再运行 | 第 66 步 |
| 「生成扫描」的新行 目的 是上一行的、分辨率 是 `1024 → 2048`、文件名或目录 是自动编的 | 新行带着上一行的 目的 和 分辨率，文件名或目录 自动。照第 68 步逐列改 | 第 68 步 |
| 列表接到 strength 以后一次出三张，等了一分半以为卡住 | 正常：三张各 30 步。队列浮层「全部: N%」在走就没卡 | 第 79 步 |
| 拔 创建列表 时弹出的搜索框没关，点到了里面的节点 | 按 `Ctrl+Z` 撤销；重拔，松手后先按 `Esc` | 第 81 步 |
| strength 口空着会不会报缺输入 | 不会。口空着用 应用 Anima LLLite 里的数，这里是 1.00 | 第 81 步 |
| 记录本报「同时改了 steps、denoise、其它变量」 | 几行放进了同一次扫描又各行参数不同。一个实验 ID 只改一个变量：参数不同的另起一次「生成扫描」 | 第 83 步 |
| 「+ 今日基线」点完没看到 | 往下滚，「今日基线」表在实验表下面，不是表尾一行 | 第 84 步 |
