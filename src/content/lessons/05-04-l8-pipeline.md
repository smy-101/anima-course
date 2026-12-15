---
title: L8 · 搭一条成品流水线
stage: 5
order: 4
summary: "学完你能把重绘收成蓝图，从节点库拖出自己的蓝图，搭出一条从一句提示词到 2048² 成品的流水线，并知道结业后往哪走。"
levels: [L8]
days: [14]
promptTrack: false
prerequisites:
  - 05-03-l8-compare-loop
nodes:
  - GrowMask
  - VAEEncodeForInpaint
  - ResolutionSelector
  - UltralyticsDetectorProvider
  - FaceDetailer
  - UpscaleModelLoader
  - ImageUpscaleWithModel
  - ResizeImageMaskNode
  - VAEEncode
  - KSampler
  - LatentUpscale
  - LoraLoaderModelOnly
  - VAEDecodeTiled
  - ImageSharpen
  - ImageCropV2
  - SaveImage
  - MarkdownNote
tags: []
deliverable: "成品流程 v1：从节点库拖出 Anima T2T 与本课发布的 Anima Inpaint 两个蓝图，串起修脸、两段放大、重绘槽位、锐化裁切与双保存，存成带基线便签的 Pipeline v1 工作流，出一张 2048² 成品。"
acceptance:
  - L6 的重绘子图改造成了蓝图 Anima Inpaint，对外只留 image、mask、提示词、种子、模型名、开关与 strength
  - 完整流水线能从一个空画布搭起来：拖两个蓝图、接修脸、两段放大、重绘槽位、锐化裁切、保存
  - 用成品流程 v1 从一句提示词出了一张 2048² 的成品，放大前修过脸
  - 便签里写着流程各段的基线参数；文件名带变量
  - 做过一次“常见误区”自测，盖住右列，错题记进了实验记录本
  - 社区节点只装了用得到的，并能说出每个包是哪一课用到的
figures:
  - id: l8p-open-l6
    src: ../../assets/figures/l8p-open-l6.webp
    caption: 画布上是 04-02 存下时的样子，标签页叫 L6
  - id: l8p-l6-panel-closed
    src: ../../assets/figures/l8p-l6-panel-closed.webp
    caption: 面板收起来，画布从左边图标栏旁边开始，画板、加载图像、Anima T2T、保存图像 都露出来
  - id: l8p-l6-saved-as
    src: ../../assets/figures/l8p-l6-saved-as.webp
    caption: 多出一个叫 L6_inpaint_sub 的标签页，L6 的标签页还在
  - id: l8p-l6-cleaned
    src: ../../assets/figures/l8p-l6-cleaned.webp
    caption: 八个节点全删掉，画布上只剩 加载图像、Anima T2T、保存图像 三个
  - id: l8p-enter-subgraph
    src: ../../assets/figures/l8p-enter-subgraph.webp
    caption: 顶栏多出一条面包屑，写着 L6_inpaint_sub / Anima T2T
  - id: l8p-subgraph-shifted
    src: ../../assets/figures/l8p-subgraph-shifted.webp
    caption: 子图里的节点整体往右挪，输入括号和每行的名字都看得清
  - id: l8p-delete-empty-latent
    src: ../../assets/figures/l8p-delete-empty-latent.webp
    caption: "点 空Latent图像 的标题栏，按 `Delete`：空Latent图像 没了"
  - id: l8p-remove-latent-slot
    src: ../../assets/figures/l8p-remove-latent-slot.webp
    caption: 括号里少了一行，K采样器 的 Latent图像 圆点空了
  - id: l8p-remove-width-slot
    src: ../../assets/figures/l8p-remove-width-slot.webp
    caption: "在 宽度 那一行上点右键，点 `Remove Slot`：宽度 那一行没了"
  - id: l8p-remove-height-slot
    src: ../../assets/figures/l8p-remove-height-slot.webp
    caption: "在 高度 那一行上点右键，点 `Remove Slot`：高度 那一行也没了"
  - id: l8p-search-growmask
    src: ../../assets/figures/l8p-search-growmask.webp
    caption: "在 加载VAE 下方双击，输入 `GrowMask`，回车：搜索框里第一条 扩展遮罩"
  - id: l8p-growmask-placed
    src: ../../assets/figures/l8p-growmask-placed.webp
    caption: 一个 扩展遮罩，左边 遮罩 圆点，右边 遮罩 圆点，一栏 扩展，默认 0
  - id: l8p-growmask-expand
    src: ../../assets/figures/l8p-growmask-expand.webp
    caption: "点 扩展 的数字框，`Ctrl+A`，输入 `8`，回车：扩展 一栏显示 8"
  - id: l8p-vaeencode-inpaint-placed
    src: ../../assets/figures/l8p-vaeencode-inpaint-placed.webp
    caption: 一个 VAE编码（局部重绘），左边 像素、vae、遮罩 三个圆点，一栏 扩展遮罩 默认 6，右边 Latent 圆点
  - id: l8p-link-mask-grow
    src: ../../assets/figures/l8p-link-mask-grow.webp
    caption: 把输入括号的 mask 连到 扩展遮罩 的 遮罩：绿线连上了
  - id: l8p-link-grow-lllite
    src: ../../assets/figures/l8p-link-grow-lllite.webp
    caption: 原来从括号直接过来的那条线被顶掉，换成经过 扩展遮罩 的
  - id: l8p-link-grow-encode
    src: ../../assets/figures/l8p-link-grow-encode.webp
    caption: 把 扩展遮罩 的 遮罩 连到 VAE编码（局部重绘）的 遮罩：绿线连上了
  - id: l8p-link-image-encode
    src: ../../assets/figures/l8p-link-image-encode.webp
    caption: 把输入括号的 image 连到 VAE编码（局部重绘）的 像素：蓝线连上了
  - id: l8p-link-vae-encode
    src: ../../assets/figures/l8p-link-vae-encode.webp
    caption: 把 加载VAE 的 VAE 连到 VAE编码（局部重绘）的 vae：红线连上了
  - id: l8p-link-encode-ksampler
    src: ../../assets/figures/l8p-link-encode-ksampler.webp
    caption: 把 VAE编码（局部重绘）的 Latent 连到 K采样器 的 Latent图像：粉色的线连上了
  - id: l8p-delete-vaedecode
    src: ../../assets/figures/l8p-delete-vaedecode.webp
    caption: "点 VAE解码 的标题栏，按 `Delete`：VAE解码 没了"
  - id: l8p-vaedecode-tiled-placed
    src: ../../assets/figures/l8p-vaedecode-tiled-placed.webp
    caption: 一个 VAE解码（分块），左边 Latent、vae，右边 图像，底下「显示高级输入」
  - id: l8p-link-ksampler-tiled
    src: ../../assets/figures/l8p-link-ksampler-tiled.webp
    caption: 把 K采样器 的 Latent 连到 VAE解码（分块）的 Latent：粉色的线连上了
  - id: l8p-link-vae-tiled
    src: ../../assets/figures/l8p-link-vae-tiled.webp
    caption: 把 加载VAE 的 VAE 连到 VAE解码（分块）的 vae：红线连上了
  - id: l8p-link-tiled-output
    src: ../../assets/figures/l8p-link-tiled-output.webp
    caption: 把 VAE解码（分块）的 图像 连到右边括号的 图像：蓝线连上了
  - id: l8p-back-to-top
    src: ../../assets/figures/l8p-back-to-top.webp
    caption: 回到外面，方块上少了 width、height、latent_image 三栏，左边只剩 image、mask 两个圆点，其余控件都在
  - id: l8p-rename-inpaint
    src: ../../assets/figures/l8p-rename-inpaint.webp
    caption: "双击 Anima T2T 的标题，输入 `Anima Inpaint`，回车：标题变成 Anima Inpaint"
  - id: l8p-inpaint-text
    src: ../../assets/figures/l8p-inpaint-text.webp
    caption: "text 框里只剩这一句，没有 `a red paper umbrella` 那一段了"
  - id: l8p-inpaint-seed
    src: ../../assets/figures/l8p-inpaint-seed.webp
    caption: "点 seed 数字框，`Ctrl+A`，输入 `7`，回车：seed 一栏显示 7"
  - id: l8p-inpaint-turbo-off
    src: ../../assets/figures/l8p-inpaint-turbo-off.webp
    caption: 点一下 value 的开关，关掉 Turbo：开关变成关着
  - id: l8p-inpaint-strength
    src: ../../assets/figures/l8p-inpaint-strength.webp
    caption: "点 strength 数字框，`Ctrl+A`，输入 `1`，回车：strength 一栏显示 1.00"
  - id: l8p-publish-dialog
    src: ../../assets/figures/l8p-publish-dialog.webp
    caption: 弹出「保存子工作流到节点库」对话框，「子图名称」一栏预填着 Anima Inpaint
  - id: l8p-publish-toast
    src: ../../assets/figures/l8p-publish-toast.webp
    caption: 对话框关掉，右上角出现绿色对勾的提示「已保存到节点库」
  - id: l8p-loadimage-l0
    src: ../../assets/figures/l8p-loadimage-l0.webp
    caption: 下拉框里换成 L0_00001_.png，节点上的预览换成第一张图
  - id: l8p-mask-editor-open
    src: ../../assets/figures/l8p-mask-editor-open.webp
    caption: 在 加载图像 上点右键，点「用遮罩编辑器打开」：弹出全屏的遮罩编辑器，中间是 L0 那张图
  - id: l8p-mask-painted
    src: ../../assets/figures/l8p-mask-painted.webp
    caption: "点 厚度 的数字框，输入 `100`，在脸上涂一圈：涂到的地方盖着一层暗色"
  - id: l8p-mask-saved
    src: ../../assets/figures/l8p-mask-saved.webp
    caption: 点「保存」：遮罩编辑器关了
  - id: l8p-link-mask-inpaint
    src: ../../assets/figures/l8p-link-mask-inpaint.webp
    caption: 把 加载图像 的 遮罩 连到 Anima Inpaint 的 mask：绿线连上了
  - id: l8p-prefix-check
    src: ../../assets/figures/l8p-prefix-check.webp
    caption: 框里显示 Anima/L6_inpaint_check
  - id: l8p-inpaint-saved
    src: ../../assets/figures/l8p-inpaint-saved.webp
    caption: 标签页上的小圆点没了，标题是 L6_inpaint_sub
  - id: l8p-inpaint-running
    src: ../../assets/figures/l8p-inpaint-running.webp
    caption: × 变红，「1 个活动任务」，Anima Inpaint 带上进度条
  - id: l8p-inpaint-check-result
    src: ../../assets/figures/l8p-inpaint-check-result.webp
    caption: 保存图像 里出了一张笑脸，眼睛还是琥珀色，脸以外的樱花和衣服和原来一模一样
  - id: l8p-canvas-inpaint
    src: ../../assets/figures/l8p-canvas-inpaint.webp
    caption: 整幅画布：L6_inpaint_sub 验证完的样子，加载图像、Anima Inpaint、保存图像 三个节点
  - id: l8p-new-tab
    src: ../../assets/figures/l8p-new-tab.webp
    caption: 点顶栏的「+」：多出一张空白的标签页，画布上什么都没有
  - id: l8p-tab-pipeline
    src: ../../assets/figures/l8p-tab-pipeline.webp
    caption: "按 `Ctrl+S`，输入 `Pipeline v1`，点「确认」：标签页的名字变成 Pipeline v1"
  - id: l8p-search-t2t
    src: ../../assets/figures/l8p-search-t2t.webp
    caption: 搜索框里第一条写着 Anima T2T，下面 Subgraph Blueprints / User，右边一个 Blueprint 角标
  - id: l8p-t2t-placed
    src: ../../assets/figures/l8p-t2t-placed.webp
    caption: 方块落下来，标题 Anima T2T，右边一个 图像 圆点，控件从 width 到开关，和 03-03 存下时一样
  - id: l8p-rename-t2t
    src: ../../assets/figures/l8p-rename-t2t.webp
    caption: "双击 Anima T2T 的标题，输入 `t2t`，回车：标题变成 t2t"
  - id: l8p-resolution-placed
    src: ../../assets/figures/l8p-resolution-placed.webp
    caption: 一个 分辨率选择器，宽高比 1:1 (Square)、百万像素 1.00，底下「显示高级输入」
  - id: l8p-resolution-multiple
    src: ../../assets/figures/l8p-resolution-multiple.webp
    caption: "点「显示高级输入」，点 倍数 的数字框，`Ctrl+A`，输入 `16`，回车：一栏 倍数，显示 16"
  - id: l8p-link-resolution
    src: ../../assets/figures/l8p-link-resolution.webp
    caption: width、height 两栏的数字框变成输入圆点，两条线从 分辨率选择器 过来
  - id: l8p-save-draft-placed
    src: ../../assets/figures/l8p-save-draft-placed.webp
    caption: 一个 保存图像，左边「图片」圆点空着，文件名前缀 还是默认值
  - id: l8p-link-t2t-save
    src: ../../assets/figures/l8p-link-t2t-save.webp
    caption: 把 t2t 的 图像 连到 保存图像 的 图片：蓝线连上了
  - id: l8p-prefix-draft
    src: ../../assets/figures/l8p-prefix-draft.webp
    caption: "点 保存图像 的 文件名前缀，`Ctrl+A`，输入 `Anima/v1_draft`，回车：框里显示 Anima/v1_draft"
  - id: l8p-turbo-on
    src: ../../assets/figures/l8p-turbo-on.webp
    caption: 点一下 t2t 的 value 开关，打开 Turbo：开关变成开着
  - id: l8p-draft-running
    src: ../../assets/figures/l8p-draft-running.webp
    caption: 点「运行」：× 变红，「1 个活动任务」
  - id: l8p-draft-result
    src: ../../assets/figures/l8p-draft-result.webp
    caption: 保存图像 里出了一张草图，1024 × 1024，眼睛颜色和构图都对
  - id: l8p-turbo-off
    src: ../../assets/figures/l8p-turbo-off.webp
    caption: 再点一下 t2t 的 value 开关，关掉 Turbo：开关变回关着
  - id: l8p-enter-t2t
    src: ../../assets/figures/l8p-enter-t2t.webp
    caption: 顶栏多出面包屑 Pipeline v1 / t2t，画布上是子图里面那 17 个节点，右边输出括号里只有 图像 一行
  - id: l8p-t2t-shifted
    src: ../../assets/figures/l8p-t2t-shifted.webp
    caption: 子图里的节点整体往左挪，输出括号露在右侧面板左边
  - id: l8p-link-model-output
    src: ../../assets/figures/l8p-link-model-output.webp
    caption: 括号里多一行 output，紫色的线从 切换 过来
  - id: l8p-link-clip-output
    src: ../../assets/figures/l8p-link-clip-output.webp
    caption: 括号里多一行 CLIP，黄色的线从 加载CLIP 过来
  - id: l8p-link-positive-output
    src: ../../assets/figures/l8p-link-positive-output.webp
    caption: 括号里多一行 CONDITIONING，橙色的线从 Positive 过来
  - id: l8p-link-negative-output
    src: ../../assets/figures/l8p-link-negative-output.webp
    caption: 括号里又多一行 CONDITIONING_1
  - id: l8p-link-vae-output
    src: ../../assets/figures/l8p-link-vae-output.webp
    caption: 把 加载VAE 的 VAE 拖到灰点上：括号里多一行 VAE
  - id: l8p-bracket-zoomed
    src: ../../assets/figures/l8p-bracket-zoomed.webp
    caption: 在括号上滚轮向上滚，放大：括号变大，六行的字看得清
  - id: l8p-rename-model
    src: ../../assets/figures/l8p-rename-model.webp
    caption: "双击括号右边 output 那几个字，输入 `model`，回车：那一行的字变成 model"
  - id: l8p-rename-positive
    src: ../../assets/figures/l8p-rename-positive.webp
    caption: "双击 CONDITIONING 那几个字，输入 `positive`，回车：那一行的字变成 positive"
  - id: l8p-rename-negative
    src: ../../assets/figures/l8p-rename-negative.webp
    caption: "双击 CONDITIONING_1 那几个字，输入 `negative`，回车：那一行的字变成 negative"
  - id: l8p-t2t-exposed
    src: ../../assets/figures/l8p-t2t-exposed.webp
    caption: 回到外面，t2t 右边从上到下六个圆点 图像、model、CLIP、positive、negative、VAE，方块比原来高了一截
  - id: l8p-detector-placed
    src: ../../assets/figures/l8p-detector-placed.webp
    caption: "一个 UltralyticsDetectorProvider，界面名就是英文，控件 model_name 默认就是 `bbox/face_yolov8m.pt`，右边 BBOX_DETECTOR、SEGM_DETECTOR 两个圆点"
  - id: l8p-facedetailer-placed
    src: ../../assets/figures/l8p-facedetailer-placed.webp
    caption: 一个大节点，标题 面部细节修复，输入 图像 / 模型 / clip / vae / 正面条件 / 负面条件 / bbox 检测器，输出 增强图像、裁剪增强图像 等；控件从 引导尺寸 512 到 循环次数 全露着
  - id: l8p-link-t2t-face
    src: ../../assets/figures/l8p-link-t2t-face.webp
    caption: 把 t2t 的 图像 连到 面部细节修复 的 图像：蓝线连上了
  - id: l8p-link-model-face
    src: ../../assets/figures/l8p-link-model-face.webp
    caption: 把 t2t 的 model 连到 面部细节修复 的 模型：紫色的线连上了
  - id: l8p-link-clip-face
    src: ../../assets/figures/l8p-link-clip-face.webp
    caption: 把 t2t 的 CLIP 连到 面部细节修复 的 clip：黄色的线连上了
  - id: l8p-link-vae-face
    src: ../../assets/figures/l8p-link-vae-face.webp
    caption: 把 t2t 的 VAE 连到 面部细节修复 的 vae：红色的线连上了
  - id: l8p-link-positive-face
    src: ../../assets/figures/l8p-link-positive-face.webp
    caption: 把 t2t 的 positive 连到 面部细节修复 的 正面条件：橙色的线连上了
  - id: l8p-link-negative-face
    src: ../../assets/figures/l8p-link-negative-face.webp
    caption: 把 t2t 的 negative 连到 面部细节修复 的 负面条件：橙色的线连上了
  - id: l8p-link-detector-face
    src: ../../assets/figures/l8p-link-detector-face.webp
    caption: 把 UltralyticsDetectorProvider 的 BBOX_DETECTOR 连到 面部细节修复 的 bbox 检测器：棕色的线连上了
  - id: l8p-facedetailer-params
    src: ../../assets/figures/l8p-facedetailer-params.webp
    caption: 种子行右边是带斜杠的交叉箭头，种子 42、步数 30、CFG 4.0、降噪 0.35；采样器名称 euler、调度器 simple 是默认的，不动
  - id: l8p-upscale-loader-placed
    src: ../../assets/figures/l8p-upscale-loader-placed.webp
    caption: "一个 加载放大模型，右边 放大模型 圆点，模型名称 默认是 `4x_IllustrationJaNai_V1_ESRGAN_135k.pth`，不动"
  - id: l8p-upscale-model-placed
    src: ../../assets/figures/l8p-upscale-model-placed.webp
    caption: 一个 使用模型放大图像，左边 放大模型、图像 两个圆点，右边 图像
  - id: l8p-link-upscale-model
    src: ../../assets/figures/l8p-link-upscale-model.webp
    caption: 把 加载放大模型 的 放大模型 连到 使用模型放大图像 的 放大模型：线连上了
  - id: l8p-link-face-upscale
    src: ../../assets/figures/l8p-link-face-upscale.webp
    caption: 把 面部细节修复 的 增强图像 连到 使用模型放大图像 的 图像：蓝线连上了
  - id: l8p-resize-placed
    src: ../../assets/figures/l8p-resize-placed.webp
    caption: 一个 调整图像/掩码大小，左边 输入 圆点，右边 已调整大小 圆点；调整类型 默认 scale dimensions，下面 宽度 512、高度 512、裁剪 center，缩放方法 area
  - id: l8p-resize-type
    src: ../../assets/figures/l8p-resize-type.webp
    caption: 宽度、高度、裁剪 三栏换成一行 megapixels，默认 1
  - id: l8p-resize-megapixels
    src: ../../assets/figures/l8p-resize-megapixels.webp
    caption: "点 megapixels 的数字框，`Ctrl+A`，输入 `2.25`，回车：megapixels 一栏显示 2.25"
  - id: l8p-resize-method
    src: ../../assets/figures/l8p-resize-method.webp
    caption: "点 缩放方法 下拉，选 `lanczos`：缩放方法 一栏显示 lanczos"
  - id: l8p-link-upscale-resize
    src: ../../assets/figures/l8p-link-upscale-resize.webp
    caption: 把 使用模型放大图像 的 图像 连到 调整图像/掩码大小 的 输入：蓝线连上了
  - id: l8p-vaeencode-placed
    src: ../../assets/figures/l8p-vaeencode-placed.webp
    caption: 一个 VAE编码，左边 像素、vae，右边 Latent
  - id: l8p-link-resize-encode
    src: ../../assets/figures/l8p-link-resize-encode.webp
    caption: 把 调整图像/掩码大小 的 已调整大小 连到 VAE编码 的 像素：蓝线连上了
  - id: l8p-link-vae-encode2
    src: ../../assets/figures/l8p-link-vae-encode2.webp
    caption: 把 t2t 的 VAE 连到 VAE编码 的 vae：红色的线从 t2t 一直连过来
  - id: l8p-ks2-placed
    src: ../../assets/figures/l8p-ks2-placed.webp
    caption: 一个 K采样器，左边 模型、正面条件、负面条件、Latent图像 四个圆点，控件从 种子 到 降噪，种子行右边是骰子图标
  - id: l8p-ks2-seed-fixed
    src: ../../assets/figures/l8p-ks2-seed-fixed.webp
    caption: 点这个 K采样器 种子 行中间的骰子图标，选「固定值」：图标变成带斜杠的交叉箭头
  - id: l8p-link-model-ks2
    src: ../../assets/figures/l8p-link-model-ks2.webp
    caption: 把 t2t 的 model 连到这个 K采样器 的 模型：紫色的线连上了
  - id: l8p-link-positive-ks2
    src: ../../assets/figures/l8p-link-positive-ks2.webp
    caption: 把 t2t 的 positive 连到这个 K采样器 的 正面条件：橙色的线连上了
  - id: l8p-link-negative-ks2
    src: ../../assets/figures/l8p-link-negative-ks2.webp
    caption: 把 t2t 的 negative 连到这个 K采样器 的 负面条件：橙色的线连上了
  - id: l8p-link-encode-ks2
    src: ../../assets/figures/l8p-link-encode-ks2.webp
    caption: 把 VAE编码 的 Latent 连到这个 K采样器 的 Latent图像：粉色的线连上了
  - id: l8p-ks2-params
    src: ../../assets/figures/l8p-ks2-params.webp
    caption: 种子 42、步数 30、cfg 4.0、降噪 0.40
  - id: l8p-latentupscale-placed
    src: ../../assets/figures/l8p-latentupscale-placed.webp
    caption: 一个 缩放Latent，左边 Latent，中间四栏 缩放算法 nearest-exact、宽度 512、高度 512、裁剪 disabled，右边 Latent
  - id: l8p-link-ks2-latent
    src: ../../assets/figures/l8p-link-ks2-latent.webp
    caption: 把 K采样器 的 Latent 连到 缩放Latent 的 Latent：粉色的线连上了
  - id: l8p-latentupscale-params
    src: ../../assets/figures/l8p-latentupscale-params.webp
    caption: 四栏 bislerp、2048、2048、disabled
  - id: l8p-hires-lora-placed
    src: ../../assets/figures/l8p-hires-lora-placed.webp
    caption: 一个 LoRA加载器（仅模型），左边 模型，右边 MODEL，两栏 LoRA名称、模型强度
  - id: l8p-link-model-lora
    src: ../../assets/figures/l8p-link-model-lora.webp
    caption: 把 t2t 的 model 连到 LoRA加载器（仅模型）的 模型：紫色的线连上了
  - id: l8p-hires-lora-name
    src: ../../assets/figures/l8p-hires-lora-name.webp
    caption: LoRA名称 一栏换成 anima-highres-aesthetic-boost.safetensors，模型强度 1.00
  - id: l8p-ks3-placed
    src: ../../assets/figures/l8p-ks3-placed.webp
    caption: "在 LoRA加载器（仅模型）右边双击，输入 `KSampler`，回车，放到它右边点一下：又一个 K采样器，种子行右边是骰子图标"
  - id: l8p-ks3-seed-fixed
    src: ../../assets/figures/l8p-ks3-seed-fixed.webp
    caption: 点这个 K采样器 种子 行中间的骰子图标，选「固定值」：图标变成带斜杠的交叉箭头
  - id: l8p-link-lora-ks3
    src: ../../assets/figures/l8p-link-lora-ks3.webp
    caption: 把 LoRA加载器（仅模型）的 MODEL 连到这个 K采样器 的 模型：紫色的线连上了
  - id: l8p-link-positive-ks3
    src: ../../assets/figures/l8p-link-positive-ks3.webp
    caption: 把 t2t 的 positive 连到这个 K采样器 的 正面条件：橙色的线连上了
  - id: l8p-link-negative-ks3
    src: ../../assets/figures/l8p-link-negative-ks3.webp
    caption: 把 t2t 的 negative 连到这个 K采样器 的 负面条件：橙色的线连上了
  - id: l8p-link-latent-ks3
    src: ../../assets/figures/l8p-link-latent-ks3.webp
    caption: 把 缩放Latent 的 Latent 连到这个 K采样器 的 Latent图像：粉色的线连上了
  - id: l8p-ks3-params
    src: ../../assets/figures/l8p-ks3-params.webp
    caption: 种子 42、步数 25、cfg 4.0、降噪 0.30
  - id: l8p-decode-tiled-placed
    src: ../../assets/figures/l8p-decode-tiled-placed.webp
    caption: 一个 VAE解码（分块），左边 Latent、vae，右边 图像
  - id: l8p-link-ks3-decode
    src: ../../assets/figures/l8p-link-ks3-decode.webp
    caption: 把 K采样器 的 Latent 连到 VAE解码（分块）的 Latent：粉色的线连上了
  - id: l8p-link-vae-decode
    src: ../../assets/figures/l8p-link-vae-decode.webp
    caption: 把 t2t 的 VAE 连到 VAE解码（分块）的 vae：红色的线连上了
  - id: l8p-inpaint-placed
    src: ../../assets/figures/l8p-inpaint-placed.webp
    caption: 搜索框里第一条 Anima Inpaint，Blueprint 角标
  - id: l8p-link-decode-inpaint
    src: ../../assets/figures/l8p-link-decode-inpaint.webp
    caption: 把 VAE解码（分块）的 图像 连到 Anima Inpaint 的 image：蓝线连上了
  - id: l8p-inpaint-bypassed
    src: ../../assets/figures/l8p-inpaint-bypassed.webp
    caption: 方块变暗，标题旁多了 Bypassed 角标
  - id: l8p-sharpen-placed
    src: ../../assets/figures/l8p-sharpen-placed.webp
    caption: 一个 锐化图像/蒙版，左边 图像，右边 已锐化，底下「显示高级输入」
  - id: l8p-link-inpaint-sharpen
    src: ../../assets/figures/l8p-link-inpaint-sharpen.webp
    caption: 把 Anima Inpaint 的 图像 连到 锐化图像/蒙版 的 图像：蓝线连上了
  - id: l8p-sharpen-alpha
    src: ../../assets/figures/l8p-sharpen-alpha.webp
    caption: 多出三栏 锐化半径 1、Sigma 1.00、alpha 0.40
  - id: l8p-link-sharpen-save
    src: ../../assets/figures/l8p-link-sharpen-save.webp
    caption: 原来从 t2t 直接过来的那条线没了，换成从 锐化图像/蒙版 来的
  - id: l8p-prefix-final
    src: ../../assets/figures/l8p-prefix-final.webp
    caption: "框里显示 Anima/v1_s%t2t.seed%/final"
  - id: l8p-crop-placed
    src: ../../assets/figures/l8p-crop-placed.webp
    caption: 一个 图像裁剪，面板上一行「未连接输入图像」、比例 自定义、X 0、Y 0、宽度 512、高度 512
  - id: l8p-link-sharpen-crop
    src: ../../assets/figures/l8p-link-sharpen-crop.webp
    caption: 把 锐化图像/蒙版 的 已锐化 连到 图像裁剪 的 图像：蓝线连上了
  - id: l8p-crop-params
    src: ../../assets/figures/l8p-crop-params.webp
    caption: 面板上 比例 自定义、X 0、Y 448、宽度 2048、高度 1152
  - id: l8p-save-crop-placed
    src: ../../assets/figures/l8p-save-crop-placed.webp
    caption: "在 图像裁剪 右边双击，输入 `SaveImage`，回车，放到它右边点一下：又一个 保存图像，左边「图片」圆点空着"
  - id: l8p-link-crop-save
    src: ../../assets/figures/l8p-link-crop-save.webp
    caption: 把 图像裁剪 的 图像 连到这个 保存图像 的 图片：蓝线连上了
  - id: l8p-prefix-crop
    src: ../../assets/figures/l8p-prefix-crop.webp
    caption: "框里显示 Anima/v1_s%t2t.seed%/crop169"
  - id: l8p-pipeline-saved
    src: ../../assets/figures/l8p-pipeline-saved.webp
    caption: "按 `Ctrl+S`：标签页上的小圆点没了"
  - id: l8-pipeline-canvas
    src: ../../assets/figures/l8-pipeline-canvas.webp
    caption: 成品流程 v1 全图：从蓝图 t2t、修脸、两段放大、重绘槽位、锐化裁切到两个保存图像
    group: 流水线
  - id: l8p-running
    src: ../../assets/figures/l8p-running.webp
    caption: × 变红，「1 个活动任务」，进度面板显示 当前节点 在 K采样器 上走
  - id: l8-pipeline-final
    src: ../../assets/figures/l8-pipeline-final.webp
    caption: 照课文做出来的成品流程 v1，实际出的图：2048 × 2048，放大前修脸、两段放大、锐化，Anima Inpaint 绕过
    group: 流水线
  - id: l8p-note-added
    src: ../../assets/figures/l8p-note-added.webp
    caption: 便签落下来，标题 Markdown Note，很小，里面空着
  - id: l8p-note-editing
    src: ../../assets/figures/l8p-note-editing.webp
    caption: 双击便签的正文：便签变成一个空白的编辑框，光标在里面
  - id: l8p-note-pasted
    src: ../../assets/figures/l8p-note-pasted.webp
    caption: "编辑框里排满带 # 和竖线的原文，便签自己长高了"
  - id: l8p-note-rendered
    src: ../../assets/figures/l8p-note-rendered.webp
    caption: 在空白处点一下：便签里排好了标题和一张表，字还折着
  - id: l8p-note-widened
    src: ../../assets/figures/l8p-note-widened.webp
    caption: 按住便签右下角往右下拖，拖到表格不折行：便签变宽变高，表格两列各自一行
  - id: l8p-saved-with-note
    src: ../../assets/figures/l8p-saved-with-note.webp
    caption: "按 `Ctrl+S`：标签页上的小圆点没了"
  - id: l8p-save-selected
    src: ../../assets/figures/l8p-save-selected.webp
    caption: 方块带上白边，上方浮出工具栏，从左到右 删除、节点信息、颜色、收成子图、遮罩编辑器、绕过、一个蓝色的播放三角、更多
  - id: l8p-partial-hover
    src: ../../assets/figures/l8p-partial-hover.webp
    caption: 悬停提示「执行到选定的输出节点（用橙色边框高亮显示）」
  - id: l8p-partial-running
    src: ../../assets/figures/l8p-partial-running.webp
    caption: 点一下蓝色播放三角：× 变红，「1 个活动任务」
  - id: l8p-deselected
    src: ../../assets/figures/l8p-deselected.webp
    caption: 在空白处点一下：保存图像 的白边和工具栏都没了
  - id: l8p-misconceptions
    src: ../../assets/figures/l8p-misconceptions.webp
    caption: 一张 32 行的表，左列是流传的说法，右列是实际情况
  - id: l8p-self-test
    src: ../../assets/figures/l8p-self-test.webp
    caption: 答对的不用管，拿不准或答错的在左列旁边做个记号
  - id: l8p-lab-log
    src: ../../assets/figures/l8p-lab-log.webp
    caption: 回到实验记录本，用「生成扫描」记下成品流水线一行：表里多了一行，一个实验 ID
  - id: l8p-baseline
    src: ../../assets/figures/l8p-baseline.webp
    caption: 实验记录本最下面的「今日基线」表多了一行，检查结果是“38 行实验、9 条基线，记录合格。”
transfers: false
sources:
  - badge: 官方
    url: https://docs.comfy.org/zh/interface/features/subgraph
    note: 子图与蓝图的创建、发布
  - badge: 官方
    url: https://github.com/Comfy-Org/workflow_templates/blob/main/templates/image_anima_lllite_image_inpainting.json
    note: "官方 “Control to Image (Anima LLLite)” 子图对外暴露 image / mask / text / 模型名 / strength / 开关"
  - badge: 官方
    url: https://huggingface.co/circlestone-labs/Anima
    note: "模型卡：LoRA 在 Base 上训；不训练 LLM adapter；rank 32 学习率 2e-5 起"
  - badge: 源码
    url: https://github.com/comfyanonymous/ComfyUI/blob/master/comfy_extras/nodes_post_processing.py
    note: "ResizeImageMaskNode 与 ImageScaleToTotalPixels 都按 megapixels × 1024² 算总像素；2.25 MP 才是 1536²"
  - badge: 源码
    url: https://github.com/Comfy-Org/ComfyUI_frontend/blob/main/src/lib/litegraph/src/subgraph/ExecutableNodeDTO.ts
    note: "子图节点按 Ctrl+B 绕过时，resolveOutput 按输出类型找同类型的输入口透传（IMAGE 直通）"
  - badge: 社区
    note: 社区节点清单来自各包 README 与 HF 讨论区
verified: 2026-12-12
---

上一课把重绘也练过了。这一课是 14 天的最后一天，不学新节点，把 L1 的文生图、L6 的重绘和放大、后处理串成一条流水线，从一句提示词到一张 2048² 成品。它就是你接下来几个月的出图流程 v1，以后每次改进，都是在这条流水线的某一段上做一次单变量实验。

## 把重绘收成蓝图

04-02 存下的 L6 停在加物件路线：画板、扩展遮罩、VAE编码（局部重绘） 都摆在顶层，重绘用的补丁和 K采样器 已经在 Anima T2T 实例里。先把它另存一份，进子图把重绘要用的零件收进去，发布成第二个蓝图。

#### 第 1 步 点侧栏的「工作流」，点 L6

点侧栏的「工作流」，在列表里点 L6。

你会看到：画布上是 04-02 存下时的样子，标签页叫 L6。左边「工作流」面板开着。

不对的话：找不到 L6。04-02 的成品没有存。回 04-02 课尾把 L6 存一下再来。

![l8p-open-l6](figure:l8p-open-l6)

#### 第 2 步 点「工作流」面板右上角的 ×，把面板收起来

点左侧「工作流」面板右上角的 ×。

你会看到：面板收起来，画布从左边图标栏旁边开始，画板、加载图像、Anima T2T、保存图像 都露出来。

![l8p-l6-panel-closed](figure:l8p-l6-panel-closed)

#### 第 3 步 在 L6 的标签页上点右键，点「另存为」，输入 `L6_inpaint_sub`

把鼠标放到顶栏 L6 那张标签页上，点右键，点「另存为」。输入框里预填着 L6 且已经全选，输入 `L6_inpaint_sub`，点「确认」。

你会看到：多出一个叫 L6_inpaint_sub 的标签页，L6 的标签页还在。

不对的话：按了 `Ctrl+S`，什么都没弹。存过的工作流上 `Ctrl+S` 是直接存回 L6。回到标签页上点右键，用「另存为」再来一次。

![l8p-l6-saved-as](figure:l8p-l6-saved-as)

L6 留着是 04-02 的成品，这一课的前半段都做在 L6_inpaint_sub 上。

#### 第 4 步 点一下 画板 的标题栏，按住 `Ctrl` 依次点另外七个节点的标题栏，按 `Delete`

点一下 画板 的标题栏。按住 `Ctrl`，依次点 扩展遮罩、预览遮罩、VAE编码（局部重绘）、加载VAE、空Latent图像、获取图像尺寸、图像对比 的标题栏，八个节点都带上白边后，按 `Delete`。

你会看到：八个节点全删掉，画布上只剩 加载图像、Anima T2T、保存图像 三个。加载图像 的 图像 自己接回了 Anima T2T 的 image。

不对的话：删完了多一个或者少一个节点。按 `Ctrl+Z` 撤销，重新点，只点那八个。

![l8p-l6-cleaned](figure:l8p-l6-cleaned)

删掉一个接着线的节点时，ComfyUI 会把它两头的线接起来。一口气删掉八个，剩下的连线就是这三个节点之间本来该有的那几条。

#### 第 5 步 点 Anima T2T 底部的「进入子图」

点 Anima T2T 最底下那栏的「进入子图」。

你会看到：顶栏多出一条面包屑，写着 L6_inpaint_sub / Anima T2T。画布上是子图里面：最左边一列是 UNet加载器、加载CLIP、加载VAE，中间是 Positive、Negative，右边是 应用 Anima LLLite、K采样器 和 VAE解码；左边靠着一个左括号，是输入括号。

![l8p-enter-subgraph](figure:l8p-enter-subgraph)

左边那个括号里的每一行，对应外面方块上的一个输入口，一会儿要删的三个旧口就在它上面。

#### 第 6 步 按住左键往右拖一下画布，让左边的输入括号整个露出来

在画布下方的空白处按住左键，往右拖。拖到左边的输入括号整个从左边图标栏后面露出来，再松手。

你会看到：子图里的节点整体往右挪，输入括号和每行的名字都看得清。

不对的话：拖出了一个框，节点带上白边。按着 `Ctrl`，那是框选。在空白处点一下取消，松开 `Ctrl` 再拖。

![l8p-subgraph-shifted](figure:l8p-subgraph-shifted)

#### 第 7 步 点 空Latent图像 的标题栏，按 `Delete`

点 空Latent图像 的标题栏，按 `Delete`。

你会看到：空Latent图像 没了。左边括号上的 宽度、高度 两个口空着，不再有线连出去。

![l8p-delete-empty-latent](figure:l8p-delete-empty-latent)

重绘的起点不是空画布，是原图的 Latent，所以这个节点用不上了。

#### 第 8 步 在左边括号的 latent_image 那一行上点右键，点 `Remove Slot`

把鼠标放到左边括号上 latent_image 那一行，点右键。菜单里点 `Remove Slot`。

你会看到：括号里少了一行，K采样器 的 Latent图像 圆点空了。

不对的话：菜单是英文的，看不懂。这个括号上的菜单没有中文，`Remove Slot` 是红色那一条，最后一项。

![l8p-remove-latent-slot](figure:l8p-remove-latent-slot)

#### 第 9 步 在 宽度 那一行上点右键，点 `Remove Slot`

在左边括号的 宽度 那一行上点右键，点 `Remove Slot`。

你会看到：宽度 那一行没了。

![l8p-remove-width-slot](figure:l8p-remove-width-slot)

#### 第 10 步 在 高度 那一行上点右键，点 `Remove Slot`

在左边括号的 高度 那一行上点右键，点 `Remove Slot`。

你会看到：高度 那一行也没了。括号里从上到下是 image、mask、text、text_1、seed、unet_name、clip_name、vae_name、lora_name、value、strength。

![l8p-remove-height-slot](figure:l8p-remove-height-slot)

蓝图是子图的对外样子：外面方块上的口，就是这个括号里的一行一行。重绘只要 image 和 mask 进图，尺寸跟着图走，所以三个旧口删掉，外面方块就干净了。

#### 第 11 步 在 加载VAE 下方双击，输入 `GrowMask`，回车

在 加载VAE 下方的空白处双击，输入 `GrowMask`，回车。

你会看到：搜索框里第一条 扩展遮罩。回车后节点跟着鼠标走。

![l8p-search-growmask](figure:l8p-search-growmask)

#### 第 12 步 把 扩展遮罩 放到输入括号右边，点一下

把 扩展遮罩 放到输入括号右边、加载VAE 的下面，和括号隔开一个节点宽，点一下。

你会看到：一个 扩展遮罩，左边 遮罩 圆点，右边 遮罩 圆点，一栏 扩展，默认 0。

不对的话：放不下，括号和 加载VAE 之间没有空。先放右边空地，第 15 步连完线再挪。

![l8p-growmask-placed](figure:l8p-growmask-placed)

#### 第 13 步 点 扩展 的数字框，`Ctrl+A`，输入 `8`，回车

点 扩展遮罩 的 扩展 数字框，`Ctrl+A`，输入 `8`，回车。

你会看到：扩展 一栏显示 8。

![l8p-growmask-expand](figure:l8p-growmask-expand)

#### 第 14 步 在 扩展遮罩 右边双击，输入 `VAEEncodeForInpaint`，回车，放到 扩展遮罩 右边点一下

在 扩展遮罩 右边的空白处双击，输入 `VAEEncodeForInpaint`，回车。把节点放到 扩展遮罩 右边，点一下。

你会看到：一个 VAE编码（局部重绘），左边 像素、vae、遮罩 三个圆点，一栏 扩展遮罩 默认 6，右边 Latent 圆点。

![l8p-vaeencode-inpaint-placed](figure:l8p-vaeencode-inpaint-placed)

04-02 用过它：把原图的像素和遮罩编成 Latent，遮罩里的部分换成噪声，其余照抄。

#### 第 15 步 把输入括号的 mask 连到 扩展遮罩 的 遮罩

从左边括号的 mask 圆点按住左键，拖到 扩展遮罩 左边的「遮罩」圆点上松手。

你会看到：绿线连上了。

![l8p-link-mask-grow](figure:l8p-link-mask-grow)

#### 第 16 步 把 扩展遮罩 的 遮罩 连到 应用 Anima LLLite 的 掩码

从 扩展遮罩 右边的「遮罩」圆点按住左键，拖到 应用 Anima LLLite 的「掩码」圆点上松手。

你会看到：原来从括号直接过来的那条线被顶掉，换成经过 扩展遮罩 的。

![l8p-link-grow-lllite](figure:l8p-link-grow-lllite)

#### 第 17 步 把 扩展遮罩 的 遮罩 连到 VAE编码（局部重绘）的 遮罩

从 扩展遮罩 右边的「遮罩」圆点按住左键，再拖一条，连到 VAE编码（局部重绘） 的「遮罩」圆点上松手。

你会看到：绿线连上了。扩展遮罩 的 遮罩 现在同时接着两个节点。

![l8p-link-grow-encode](figure:l8p-link-grow-encode)

#### 第 18 步 把输入括号的 image 连到 VAE编码（局部重绘）的 像素

从左边括号的 image 圆点按住左键，拖到 VAE编码（局部重绘） 的「像素」圆点上松手。

你会看到：蓝线连上了。

![l8p-link-image-encode](figure:l8p-link-image-encode)

#### 第 19 步 把 加载VAE 的 VAE 连到 VAE编码（局部重绘）的 vae

从 加载VAE 右边的「VAE」圆点按住左键，拖到 VAE编码（局部重绘） 的「vae」圆点上松手。

你会看到：红线连上了。加载VAE 的 VAE 现在接着 VAE解码 和 VAE编码（局部重绘） 两个。

![l8p-link-vae-encode](figure:l8p-link-vae-encode)

子图里面本来就有 加载VAE，不用再到外面另放一个。同一个 VAE 给编码和解码用，出来的颜色才对得上。

#### 第 20 步 把 VAE编码（局部重绘）的 Latent 连到 K采样器 的 Latent图像

从 VAE编码（局部重绘） 右边的「Latent」圆点按住左键，拖到 K采样器 的「Latent图像」圆点上松手。

你会看到：粉色的线连上了。K采样器 的 Latent图像 从这里起。

![l8p-link-encode-ksampler](figure:l8p-link-encode-ksampler)

#### 第 21 步 点 VAE解码 的标题栏，按 `Delete`

点 VAE解码 的标题栏，按 `Delete`。

你会看到：VAE解码 没了。K采样器 右边的 Latent 圆点空着，右边输出括号里的 图像 也空了。

![l8p-delete-vaedecode](figure:l8p-delete-vaedecode)

换成能分块解码的节点，2048² 的图解码时才不会显存不够。

#### 第 22 步 在 K采样器 右边双击，输入 `VAEDecodeTiled`，回车，放到 K采样器 右边点一下

在 K采样器 右边的空白处双击，输入 `VAEDecodeTiled`，回车。把节点放到 K采样器 右边，点一下。

你会看到：一个 VAE解码（分块），左边 Latent、vae，右边 图像，底下「显示高级输入」。

![l8p-vaedecode-tiled-placed](figure:l8p-vaedecode-tiled-placed)

03-05 用过它。默认的 512 / 64 就行，不用点开高级输入。

#### 第 23 步 把 K采样器 的 Latent 连到 VAE解码（分块）的 Latent

从 K采样器 右边的「Latent」圆点按住左键，拖到 VAE解码（分块） 的「Latent」圆点上松手。

你会看到：粉色的线连上了。

![l8p-link-ksampler-tiled](figure:l8p-link-ksampler-tiled)

#### 第 24 步 把 加载VAE 的 VAE 连到 VAE解码（分块）的 vae

从 加载VAE 右边的「VAE」圆点按住左键，再拖一条，连到 VAE解码（分块） 的「vae」圆点上松手。

你会看到：红线连上了。加载VAE 的 VAE 现在接着两个节点。

![l8p-link-vae-tiled](figure:l8p-link-vae-tiled)

#### 第 25 步 把 VAE解码（分块）的 图像 连到右边括号的 图像

从 VAE解码（分块） 右边的「图像」圆点按住左键，拖到右边括号的「图像」上松手。

你会看到：蓝线连上了。子图里面现在是一条完整的重绘链：括号的 image、mask 进来，经 扩展遮罩、VAE编码（局部重绘）、应用 Anima LLLite、K采样器、VAE解码（分块），回到括号的 图像。

![l8p-link-tiled-output](figure:l8p-link-tiled-output)

#### 第 26 步 点面包屑上的 L6_inpaint_sub 回到外面

点顶栏面包屑上的 L6_inpaint_sub。

你会看到：回到外面，方块上少了 width、height、latent_image 三栏，左边只剩 image、mask 两个圆点，其余控件都在。

![l8p-back-to-top](figure:l8p-back-to-top)

#### 第 27 步 双击 Anima T2T 的标题，输入 `Anima Inpaint`，回车

双击 Anima T2T 的标题。输入框里原来的名字已经全选，输入 `Anima Inpaint`，回车。

你会看到：标题变成 Anima Inpaint。

![l8p-rename-inpaint](figure:l8p-rename-inpaint)

#### 第 28 步 点 text 框，`Ctrl+A`，粘贴 `smile, open mouth, blush, amber eyes`

点 Anima Inpaint 的 text 框，`Ctrl+A`，粘贴下面这句，点一下空白处。

```text
smile, open mouth, blush, amber eyes
```

你会看到：text 框里只剩这一句，没有 `a red paper umbrella` 那一段了。

![l8p-inpaint-text](figure:l8p-inpaint-text)

#### 第 29 步 点 seed 数字框，`Ctrl+A`，输入 `7`，回车

点 Anima Inpaint 的 seed 数字框，`Ctrl+A`，输入 `7`，回车。

你会看到：seed 一栏显示 7。

![l8p-inpaint-seed](figure:l8p-inpaint-seed)

#### 第 30 步 点一下 value 的开关，关掉 Turbo

点 Anima Inpaint 的 value 那一栏的开关。04-02 留下的是开着的状态，点一下关掉。

你会看到：开关变成关着。

![l8p-inpaint-turbo-off](figure:l8p-inpaint-turbo-off)

#### 第 31 步 点 strength 数字框，`Ctrl+A`，输入 `1`，回车

点 Anima Inpaint 的 strength 数字框，`Ctrl+A`，输入 `1`，回车。

你会看到：strength 一栏显示 1.00。

![l8p-inpaint-strength](figure:l8p-inpaint-strength)

#### 第 32 步 点一下 Anima Inpaint 的标题栏，点工具栏里的「发布子图」

点一下 Anima Inpaint 的标题栏。上方浮出工具栏，点里面的「发布子图」。

你会看到：弹出「保存子工作流到节点库」对话框，「子图名称」一栏预填着 Anima Inpaint。

不对的话：问「覆盖现有子工作流？」。以前发过同名的。点「覆盖」。

![l8p-publish-dialog](figure:l8p-publish-dialog)

#### 第 33 步 点「确认」

点「确认」。

你会看到：对话框关掉，右上角出现绿色对勾的提示「已保存到节点库」。

![l8p-publish-toast](figure:l8p-publish-toast)

#### 第 34 步 在 加载图像 的 图像 下拉里选 `L0_00001_.png`

点 加载图像 的 图像 下拉框。弹出的面板里有 全部、已导入、已生成、上传 四个页签，在 全部 里点 `L0_00001_.png`。

你会看到：下拉框里换成 L0_00001_.png，节点上的预览换成第一张图。

不对的话：面板里没有 L0_00001_.png。它在输出目录，不在输入目录。打开输出目录的 Anima 文件夹，把 `L0_00001_.png` 复制到输入目录，再点开下拉选它。

![l8p-loadimage-l0](figure:l8p-loadimage-l0)

#### 第 35 步 在 加载图像 上点右键，点「用遮罩编辑器打开」

在 加载图像 上点右键。菜单里点「用遮罩编辑器打开」。

你会看到：弹出全屏的遮罩编辑器，中间是 L0 那张图。

![l8p-mask-editor-open](figure:l8p-mask-editor-open)

#### 第 36 步 点 厚度 的数字框，输入 `100`，在脸上涂一圈

点右边 厚度 的数字框，输入 `100`，回车。鼠标放到图上，按住左键在脸上来回涂，把眼睛、嘴、脸颊都盖住，比脸大一圈。

你会看到：涂到的地方盖着一层暗色。

![l8p-mask-painted](figure:l8p-mask-painted)

04-02 第 16 步涂过一样的遮罩。这次涂得粗一点也没关系，蓝图里会先扩展再重绘。

#### 第 37 步 点「保存」

点右上角的「保存」。

你会看到：遮罩编辑器关了。加载图像 的 图像 一栏换成 clipspace 开头的文件名，右边 遮罩 圆点就是刚才涂的这张。

![l8p-mask-saved](figure:l8p-mask-saved)

#### 第 38 步 把 加载图像 的 遮罩 连到 Anima Inpaint 的 mask

从 加载图像 右边的「遮罩」圆点按住左键，拖到 Anima Inpaint 的「mask」圆点上松手。

你会看到：绿线连上了。

![l8p-link-mask-inpaint](figure:l8p-link-mask-inpaint)

#### 第 39 步 点 保存图像 的 文件名前缀，`Ctrl+A`，输入 `Anima/L6_inpaint_check`，回车

点 保存图像 的 文件名前缀 文本框，`Ctrl+A`，输入 `Anima/L6_inpaint_check`，回车。

你会看到：框里显示 Anima/L6_inpaint_check。

![l8p-prefix-check](figure:l8p-prefix-check)

#### 第 40 步 按 `Ctrl+S`

按 `Ctrl+S`。

你会看到：标签页上的小圆点没了，标题是 L6_inpaint_sub。

![l8p-inpaint-saved](figure:l8p-inpaint-saved)

#### 第 41 步 点「运行」

点顶栏的「运行」。

你会看到：× 变红，「1 个活动任务」，Anima Inpaint 带上进度条。

![l8p-inpaint-running](figure:l8p-inpaint-running)

#### 第 42 步 等 × 变回灰色

等「运行」旁边的 × 变回灰色，约半分钟。

你会看到：保存图像 里出了一张笑脸，眼睛还是琥珀色，脸以外的樱花和衣服和原来一模一样。输出目录多了一张 `L6_inpaint_check_00001_.png`。

不对的话：出来的图整张都变了。value 开关还开着。回第 30 步关掉再运行。

![l8p-inpaint-check-result](figure:l8p-inpaint-check-result)

**蓝图验证过才能进流水线**。这张图说明 Anima Inpaint 两个口接对、提示词和种子都对，后面接进流水线时就不用再怀疑它。

现在画布上是这样：

![l8p-canvas-inpaint](figure:l8p-canvas-inpaint)

## 搭成品流程 v1

Anima T2T 和 Anima Inpaint 两个蓝图都在节点库了。现在从一张空白画布起，把从提示词到 2048² 成品的整条链搭出来。节点从左到右排，每一段占一块地。

#### 第 43 步 点顶栏的「+」

点顶栏的「+」。

你会看到：多出一张空白的标签页，画布上什么都没有。

![l8p-new-tab](figure:l8p-new-tab)

#### 第 44 步 按 `Ctrl+S`，输入 `Pipeline v1`，点「确认」

按 `Ctrl+S`，输入 `Pipeline v1`，点「确认」。

你会看到：标签页的名字变成 Pipeline v1。

![l8p-tab-pipeline](figure:l8p-tab-pipeline)

#### 第 45 步 在画布中间双击，输入 `Anima T2T`，回车

在画布中间双击，输入 `Anima T2T`，回车。

你会看到：搜索框里第一条写着 Anima T2T，下面 Subgraph Blueprints / User，右边一个 Blueprint 角标。回车后一个方块跟着鼠标走。

不对的话：搜不到。发布那一步没成功，回 03-03 第 30 步；或者名字打错了，搜索不分大小写，但空格要对。

![l8p-search-t2t](figure:l8p-search-t2t)

#### 第 46 步 把方块放到画布左边，点一下

把方块放到画布左边，点一下。

你会看到：方块落下来，标题 Anima T2T，右边一个 图像 圆点，控件从 width 到开关，和 03-03 存下时一样。

![l8p-t2t-placed](figure:l8p-t2t-placed)

方块上的 text 是模板 A 全文，text_1 是官方负向全文，都是 03-03 发布蓝图时带着的，这一课不用改。要核对自己的蓝图是不是这两句，对照下面：

```text
masterpiece, best quality, score_7, newest, highres, safe, 1girl, solo, long black hair, amber eyes, white sailor dress, hair ribbon, standing, looking at viewer, gentle smile, upper body, outdoors, cherry blossoms, wind, sunlight, depth of field
```

```text
worst quality, low quality, score_1, score_2, score_3, blurry, jpeg artifacts, sepia
```

#### 第 47 步 双击 Anima T2T 的标题，输入 `t2t`，回车

双击 Anima T2T 的标题，输入 `t2t`，回车。

你会看到：标题变成 t2t。

![l8p-rename-t2t](figure:l8p-rename-t2t)

一会儿文件名里要写 `%t2t.seed%`，标题短，变量就好写。05-03 试过按类名写 `%KSampler.seed%`，这条流水线里 K采样器 不止一个，子图里面还藏着一个，写类名会认错。

#### 第 48 步 在 t2t 左边双击，输入 `ResolutionSelector`，回车，放到 t2t 左边点一下

在 t2t 左边的空白处双击，输入 `ResolutionSelector`，回车。把节点放到 t2t 左边，点一下。

你会看到：一个 分辨率选择器，宽高比 1:1 (Square)、百万像素 1.00，底下「显示高级输入」。

![l8p-resolution-placed](figure:l8p-resolution-placed)

#### 第 49 步 点「显示高级输入」，点 倍数 的数字框，`Ctrl+A`，输入 `16`，回车

点 分辨率选择器 底部的「显示高级输入」。点多出来的 倍数 数字框，`Ctrl+A`，输入 `16`，回车。

你会看到：一栏 倍数，显示 16。尺寸那行还是 1024 × 1024。

![l8p-resolution-multiple](figure:l8p-resolution-multiple)

#### 第 50 步 把 分辨率选择器 的 宽度、高度 连到 t2t 的 width、height

从「宽度」圆点拖到 t2t 的 width 那一栏上松手；再从「高度」圆点拖到 height 上松手。

你会看到：width、height 两栏的数字框变成输入圆点，两条线从 分辨率选择器 过来。

![l8p-link-resolution](figure:l8p-link-resolution)

#### 第 51 步 在 t2t 右边双击，输入 `SaveImage`，回车，放到 t2t 右边点一下

在 t2t 右边的空白处双击，输入 `SaveImage`，回车。把节点放到 t2t 右边，点一下。

你会看到：一个 保存图像，左边「图片」圆点空着，文件名前缀 还是默认值。

![l8p-save-draft-placed](figure:l8p-save-draft-placed)

#### 第 52 步 把 t2t 的 图像 连到 保存图像 的 图片

从 t2t 右边的「图像」圆点按住左键，拖到 保存图像 的「图片」圆点上松手。

你会看到：蓝线连上了。

![l8p-link-t2t-save](figure:l8p-link-t2t-save)

#### 第 53 步 点 保存图像 的 文件名前缀，`Ctrl+A`，输入 `Anima/v1_draft`，回车

点 保存图像 的 文件名前缀 文本框，`Ctrl+A`，输入 `Anima/v1_draft`，回车。

你会看到：框里显示 Anima/v1_draft。

![l8p-prefix-draft](figure:l8p-prefix-draft)

#### 第 54 步 点一下 t2t 的 value 开关，打开 Turbo

点一下 t2t 的 value 开关。放下来时是关着的，点一下打开。

你会看到：开关变成开着。

![l8p-turbo-on](figure:l8p-turbo-on)

#### 第 55 步 点「运行」

点顶栏的「运行」。

你会看到：× 变红，「1 个活动任务」。

![l8p-draft-running](figure:l8p-draft-running)

#### 第 56 步 等 × 变回灰色

等「运行」旁边的 × 变回灰色，约 6 秒。

你会看到：保存图像 里出了一张草图，1024 × 1024，眼睛颜色和构图都对。输出目录多了一张 `v1_draft_00001_.png`。

![l8p-draft-result](figure:l8p-draft-result)

Turbo 8 步出图快，先用它看构图。构图不对就改 t2t 的 text 或 seed，再点一次运行，几秒钟一张。

#### 第 57 步 再点一下 t2t 的 value 开关，关掉 Turbo

再点一下 t2t 的 value 开关。

你会看到：开关变回关着。

![l8p-turbo-off](figure:l8p-turbo-off)

#### 第 58 步 点 t2t 底部的「进入子图」

点 t2t 最底下那栏的「进入子图」。

你会看到：顶栏多出面包屑 Pipeline v1 / t2t，画布上是子图里面那 17 个节点，右边输出括号里只有 图像 一行。

![l8p-enter-t2t](figure:l8p-enter-t2t)

后面的修脸和两段放大都要用 t2t 里面的模型、条件和 VAE。进子图把它们露成输出口，外面才有地方接。

#### 第 59 步 按住左键往左拖一下画布，让右边的输出括号整个露出来

在画布下方的空白处按住左键，往左拖。拖到右边的输出括号整个从右侧面板后面露出来，括号右边还要空出大约一个节点宽，再松手。

你会看到：子图里的节点整体往左挪，输出括号露在右侧面板左边。

![l8p-t2t-shifted](figure:l8p-t2t-shifted)

#### 第 60 步 把 切换 的 输出 拖到括号最下面的灰点上

从管模型那个 切换 右边的「输出」圆点按住左键，拖到括号最下面的灰点上松手。

你会看到：括号里多一行 output，紫色的线从 切换 过来。

![l8p-link-model-output](figure:l8p-link-model-output)

#### 第 61 步 把 加载CLIP 的 CLIP 拖到灰点上

从 加载CLIP 右边的「CLIP」圆点按住左键，拖到灰点上松手。

你会看到：括号里多一行 CLIP，黄色的线从 加载CLIP 过来。

![l8p-link-clip-output](figure:l8p-link-clip-output)

#### 第 62 步 把 Positive 的 条件 拖到灰点上

从 Positive 右边的「条件」圆点按住左键，拖到灰点上松手。

你会看到：括号里多一行 CONDITIONING，橙色的线从 Positive 过来。

![l8p-link-positive-output](figure:l8p-link-positive-output)

#### 第 63 步 把 Negative 的 条件 拖到灰点上

从 Negative 右边的「条件」圆点按住左键，拖到灰点上松手。

你会看到：括号里又多一行 CONDITIONING_1。

![l8p-link-negative-output](figure:l8p-link-negative-output)

#### 第 64 步 把 加载VAE 的 VAE 拖到灰点上

从 加载VAE 右边的「VAE」圆点按住左键，拖到灰点上松手。

你会看到：括号里多一行 VAE。六行从上到下是 图像、output、CLIP、CONDITIONING、CONDITIONING_1、VAE。

![l8p-link-vae-output](figure:l8p-link-vae-output)

#### 第 65 步 在括号上滚轮向上滚，放大

把鼠标放到括号上，滚轮向上滚，滚到括号里的字看得清。

你会看到：括号变大，六行的字看得清。

![l8p-bracket-zoomed](figure:l8p-bracket-zoomed)

#### 第 66 步 双击括号右边 output 那几个字，输入 `model`，回车

双击括号右边 output 那几个字。输入 `model`，回车。

你会看到：那一行的字变成 model。

![l8p-rename-model](figure:l8p-rename-model)

#### 第 67 步 双击 CONDITIONING 那几个字，输入 `positive`，回车

双击括号右边 CONDITIONING 那几个字。输入 `positive`，回车。

你会看到：那一行的字变成 positive。

![l8p-rename-positive](figure:l8p-rename-positive)

#### 第 68 步 双击 CONDITIONING_1 那几个字，输入 `negative`，回车

双击括号右边 CONDITIONING_1 那几个字。输入 `negative`，回车。

你会看到：那一行的字变成 negative。

![l8p-rename-negative](figure:l8p-rename-negative)

#### 第 69 步 点面包屑上的 Pipeline v1 回到外面

点顶栏面包屑上的 Pipeline v1。

你会看到：回到外面，t2t 右边从上到下六个圆点 图像、model、CLIP、positive、negative、VAE，方块比原来高了一截。

![l8p-t2t-exposed](figure:l8p-t2t-exposed)

**从子图露出来的口，后面每一段都从这里接**。改一句提示词或者换一个模型，修脸、两段放大全跟着变，不用每段各放一套加载器。

#### 第 70 步 在 t2t 右上方双击，输入 `UltralyticsDetectorProvider`，回车，放到 t2t 右上方点一下

在 t2t 右上方的空白处双击，输入 `UltralyticsDetectorProvider`，回车。把节点放到 t2t 的右上方，点一下。

你会看到：一个 UltralyticsDetectorProvider，界面名就是英文，控件 model_name 默认就是 `bbox/face_yolov8m.pt`，右边 BBOX_DETECTOR、SEGM_DETECTOR 两个圆点。

![l8p-detector-placed](figure:l8p-detector-placed)

#### 第 71 步 在 UltralyticsDetectorProvider 旁边双击，输入 `FaceDetailer`，回车，放到它右边点一下

在 UltralyticsDetectorProvider 旁边双击，输入 `FaceDetailer`，回车。把节点放到 UltralyticsDetectorProvider 的右边，点一下。

你会看到：一个大节点，标题 面部细节修复，输入 图像 / 模型 / clip / vae / 正面条件 / 负面条件 / bbox 检测器，输出 增强图像、裁剪增强图像 等；控件从 引导尺寸 512 到 循环次数 全露着。

![l8p-facedetailer-placed](figure:l8p-facedetailer-placed)

04-03 用过它：自动找脸、裁出来放大重绘、再贴回。它是个大节点，放的时候右边留够地方。

#### 第 72 步 把 t2t 的 图像 连到 面部细节修复 的 图像

从 t2t 右边的「图像」圆点按住左键，拖到 面部细节修复 的「图像」圆点上松手。

你会看到：蓝线连上了。t2t 的 图像 现在同时接着 保存图像 和 面部细节修复。

![l8p-link-t2t-face](figure:l8p-link-t2t-face)

#### 第 73 步 把 t2t 的 model 连到 面部细节修复 的 模型

从 t2t 右边的「model」圆点按住左键，拖到 面部细节修复 的「模型」圆点上松手。

你会看到：紫色的线连上了。

![l8p-link-model-face](figure:l8p-link-model-face)

#### 第 74 步 把 t2t 的 CLIP 连到 面部细节修复 的 clip

从 t2t 右边的「CLIP」圆点按住左键，拖到 面部细节修复 的「clip」圆点上松手。

你会看到：黄色的线连上了。

![l8p-link-clip-face](figure:l8p-link-clip-face)

#### 第 75 步 把 t2t 的 VAE 连到 面部细节修复 的 vae

从 t2t 右边的「VAE」圆点按住左键，拖到 面部细节修复 的「vae」圆点上松手。

你会看到：红色的线连上了。

![l8p-link-vae-face](figure:l8p-link-vae-face)

#### 第 76 步 把 t2t 的 positive 连到 面部细节修复 的 正面条件

从 t2t 右边的「positive」圆点按住左键，拖到 面部细节修复 的「正面条件」圆点上松手。

你会看到：橙色的线连上了。

![l8p-link-positive-face](figure:l8p-link-positive-face)

#### 第 77 步 把 t2t 的 negative 连到 面部细节修复 的 负面条件

从 t2t 右边的「negative」圆点按住左键，拖到 面部细节修复 的「负面条件」圆点上松手。

你会看到：橙色的线连上了。

![l8p-link-negative-face](figure:l8p-link-negative-face)

修脸直接用 t2t 的整图提示词。模板 A 里本来就写着 `amber eyes`，眼色不会丢；要是你的提示词里没写眼睛的特征，就另放两个 CLIP文本编码 写一句修脸专用的。

#### 第 78 步 把 UltralyticsDetectorProvider 的 BBOX_DETECTOR 连到 面部细节修复 的 bbox 检测器

从 UltralyticsDetectorProvider 右边的「BBOX_DETECTOR」圆点按住左键，拖到 面部细节修复 的「bbox 检测器」圆点上松手。

你会看到：棕色的线连上了。面部细节修复 必接的七个口都接着线了。

![l8p-link-detector-face](figure:l8p-link-detector-face)

#### 第 79 步 点 面部细节修复 的 种子 行中间的控制按钮，选「固定值」；种子 填 `42`，步数 填 `30`，cfg 填 `4`，降噪 填 `0.35`

点 面部细节修复 的 种子 行中间的控制按钮，在弹层里点「固定值」，点一下空白处收起。种子 数字框 `Ctrl+A` 输入 `42` 回车；步数 填 `30`，cfg 填 `4`，降噪 填 `0.35`。

你会看到：种子行右边是带斜杠的交叉箭头，种子 42、步数 30、CFG 4.0、降噪 0.35；采样器名称 euler、调度器 simple 是默认的，不动。

![l8p-facedetailer-params](figure:l8p-facedetailer-params)

04-03 用的同一组值。降噪 0.35 到 0.45 之间，再大脸会变。

#### 第 80 步 在 面部细节修复 右边双击，输入 `UpscaleModelLoader`，回车，放到 面部细节修复 右边靠上点一下

在 面部细节修复 右边的空白处双击，输入 `UpscaleModelLoader`，回车。把节点放到 面部细节修复 右边靠上的位置，点一下。

你会看到：一个 加载放大模型，右边 放大模型 圆点，模型名称 默认是 `4x_IllustrationJaNai_V1_ESRGAN_135k.pth`，不动。

![l8p-upscale-loader-placed](figure:l8p-upscale-loader-placed)

#### 第 81 步 在 加载放大模型 下面双击，输入 `ImageUpscaleWithModel`，回车，放到它下面点一下

在 加载放大模型 下面双击，输入 `ImageUpscaleWithModel`，回车。把节点放到 加载放大模型 下面，点一下。

你会看到：一个 使用模型放大图像，左边 放大模型、图像 两个圆点，右边 图像。

![l8p-upscale-model-placed](figure:l8p-upscale-model-placed)

#### 第 82 步 把 加载放大模型 的 放大模型 连到 使用模型放大图像 的 放大模型

从 加载放大模型 右边的「放大模型」圆点按住左键，拖到 使用模型放大图像 的「放大模型」圆点上松手。

你会看到：线连上了。

![l8p-link-upscale-model](figure:l8p-link-upscale-model)

#### 第 83 步 把 面部细节修复 的 增强图像 连到 使用模型放大图像 的 图像

从 面部细节修复 右边的「增强图像」圆点按住左键，拖到 使用模型放大图像 的「图像」圆点上松手。

你会看到：蓝线连上了。

![l8p-link-face-upscale](figure:l8p-link-face-upscale)

增强图像 是修完脸贴回去的整张图。这就是 03-04 的路线 C：放大模型先放到 4 倍，再缩到目标尺寸重绘一遍。

#### 第 84 步 在 使用模型放大图像 下面双击，输入 `ResizeImageMaskNode`，回车，放到它下面点一下

在 使用模型放大图像 下面双击，输入 `ResizeImageMaskNode`，回车。把节点放到 使用模型放大图像 下面，点一下。

你会看到：一个 调整图像/掩码大小，左边 输入 圆点，右边 已调整大小 圆点；调整类型 默认 scale dimensions，下面 宽度 512、高度 512、裁剪 center，缩放方法 area。

![l8p-resize-placed](figure:l8p-resize-placed)

#### 第 85 步 点 调整类型 下拉，选 `scale total pixels`

点 调整图像/掩码大小 的 调整类型 下拉框，点 `scale total pixels`。

你会看到：宽度、高度、裁剪 三栏换成一行 megapixels，默认 1。

![l8p-resize-type](figure:l8p-resize-type)

#### 第 86 步 点 megapixels 的数字框，`Ctrl+A`，输入 `2.25`，回车

点 megapixels 的数字框，`Ctrl+A`，输入 `2.25`，回车。

你会看到：megapixels 一栏显示 2.25。

![l8p-resize-megapixels](figure:l8p-resize-megapixels)

megapixels 以 1024 × 1024 为 1 算：1536 × 1536 是 2.25。别按百万像素填 2.36，那样出来的是 1573 × 1573，不是 16 的倍数。

#### 第 87 步 点 缩放方法 下拉，选 `lanczos`

点 缩放方法 的下拉框，点 `lanczos`。

你会看到：缩放方法 一栏显示 lanczos。

![l8p-resize-method](figure:l8p-resize-method)

#### 第 88 步 把 使用模型放大图像 的 图像 连到 调整图像/掩码大小 的 输入

从 使用模型放大图像 右边的「图像」圆点按住左键，拖到 调整图像/掩码大小 的「输入」圆点上松手。

你会看到：蓝线连上了。

![l8p-link-upscale-resize](figure:l8p-link-upscale-resize)

#### 第 89 步 在 调整图像/掩码大小 下面双击，输入 `VAEEncode`，回车，放到它下面点一下

在 调整图像/掩码大小 下面双击，输入 `VAEEncode`，回车。把节点放到 调整图像/掩码大小 下面，点一下。

你会看到：一个 VAE编码，左边 像素、vae，右边 Latent。

![l8p-vaeencode-placed](figure:l8p-vaeencode-placed)

#### 第 90 步 把 调整图像/掩码大小 的 已调整大小 连到 VAE编码 的 像素

从 调整图像/掩码大小 右边的「已调整大小」圆点按住左键，拖到 VAE编码 的「像素」圆点上松手。

你会看到：蓝线连上了。

![l8p-link-resize-encode](figure:l8p-link-resize-encode)

#### 第 91 步 把 t2t 的 VAE 连到 VAE编码 的 vae

从 t2t 右边的「VAE」圆点按住左键，拖到 VAE编码 的「vae」圆点上松手。

你会看到：红色的线从 t2t 一直连过来。

![l8p-link-vae-encode2](figure:l8p-link-vae-encode2)

#### 第 92 步 在 VAE编码 右边双击，输入 `KSampler`，回车，放到 VAE编码 右边点一下

在 VAE编码 右边的空白处双击，输入 `KSampler`，回车。把节点放到 VAE编码 右边，点一下。

你会看到：一个 K采样器，左边 模型、正面条件、负面条件、Latent图像 四个圆点，控件从 种子 到 降噪，种子行右边是骰子图标。

不对的话：种子行右边是带斜杠的交叉箭头。这台机器记住了上次的设置。不用改，第 98 步照填 42。

![l8p-ks2-placed](figure:l8p-ks2-placed)

画布上现在有两个 K采样器，这个接着 VAE编码，是第一段放大的采样器。

#### 第 93 步 点这个 K采样器 种子 行中间的骰子图标，选「固定值」

点 K采样器 种子行中间的骰子图标，在弹层里点「固定值」，点一下空白处收起。

你会看到：图标变成带斜杠的交叉箭头。

![l8p-ks2-seed-fixed](figure:l8p-ks2-seed-fixed)

#### 第 94 步 把 t2t 的 model 连到这个 K采样器 的 模型

从 t2t 右边的「model」圆点按住左键，拖到 K采样器 的「模型」圆点上松手。

你会看到：紫色的线连上了。

![l8p-link-model-ks2](figure:l8p-link-model-ks2)

#### 第 95 步 把 t2t 的 positive 连到这个 K采样器 的 正面条件

从 t2t 右边的「positive」圆点按住左键，拖到 K采样器 的「正面条件」圆点上松手。

你会看到：橙色的线连上了。

![l8p-link-positive-ks2](figure:l8p-link-positive-ks2)

#### 第 96 步 把 t2t 的 negative 连到这个 K采样器 的 负面条件

从 t2t 右边的「negative」圆点按住左键，拖到 K采样器 的「负面条件」圆点上松手。

你会看到：橙色的线连上了。

![l8p-link-negative-ks2](figure:l8p-link-negative-ks2)

#### 第 97 步 把 VAE编码 的 Latent 连到这个 K采样器 的 Latent图像

从 VAE编码 右边的「Latent」圆点按住左键，拖到 K采样器 的「Latent图像」圆点上松手。

你会看到：粉色的线连上了。

![l8p-link-encode-ks2](figure:l8p-link-encode-ks2)

#### 第 98 步 把这个 K采样器 的 种子 填 `42`，步数 填 `30`，cfg 填 `4`，降噪 填 `0.4`

点 K采样器 的 种子 数字框，`Ctrl+A` 输入 `42` 回车；步数 `30`，cfg `4`，降噪 `0.4`。

你会看到：种子 42、步数 30、cfg 4.0、降噪 0.40。

![l8p-ks2-params](figure:l8p-ks2-params)

第一段放大在 1536² 上重绘一遍补细节。降噪 0.4 是 03-04 定的起点，0.35 到 0.45 之间都行。

#### 第 99 步 在这个 K采样器 右边双击，输入 `LatentUpscale`，回车，放到 K采样器 右边点一下

在这个 K采样器 右边的空白处双击，输入 `LatentUpscale`，回车。搜索框里第一条 缩放Latent，第二条 缩放Latent（比例）。回车，把节点放到 K采样器 右边，点一下。

你会看到：一个 缩放Latent，左边 Latent，中间四栏 缩放算法 nearest-exact、宽度 512、高度 512、裁剪 disabled，右边 Latent。

不对的话：加出来的是 缩放Latent（比例）。回车前鼠标挪进了搜索框，悬停到了第二行上。按 `Delete` 删掉，重新搜，输完字直接回车，鼠标别动。

![l8p-latentupscale-placed](figure:l8p-latentupscale-placed)

#### 第 100 步 把 K采样器 的 Latent 连到 缩放Latent 的 Latent

从 K采样器 右边的「Latent」圆点按住左键，拖到 缩放Latent 的「Latent」圆点上松手。

你会看到：粉色的线连上了。

![l8p-link-ks2-latent](figure:l8p-link-ks2-latent)

#### 第 101 步 点 缩放算法 下拉，选 `bislerp`；宽度 填 `2048`，高度 填 `2048`

点 缩放Latent 的 缩放算法 下拉框，点 `bislerp`。宽度 数字框 `Ctrl+A` 输入 `2048` 回车；高度 填 `2048`。

你会看到：四栏 bislerp、2048、2048、disabled。

![l8p-latentupscale-params](figure:l8p-latentupscale-params)

#### 第 102 步 在 缩放Latent 下面双击，输入 `LoraLoaderModelOnly`，回车，放到它下面点一下

在 缩放Latent 下面双击，输入 `LoraLoaderModelOnly`，回车。把节点放到 缩放Latent 下面，点一下。

你会看到：一个 LoRA加载器（仅模型），左边 模型，右边 MODEL，两栏 LoRA名称、模型强度。

![l8p-hires-lora-placed](figure:l8p-hires-lora-placed)

#### 第 103 步 把 t2t 的 model 连到 LoRA加载器（仅模型）的 模型

从 t2t 右边的「model」圆点按住左键，拖到 LoRA加载器（仅模型） 的「模型」圆点上松手。

你会看到：紫色的线连上了。t2t 的 model 现在接着 面部细节修复、K采样器 和这里。

![l8p-link-model-lora](figure:l8p-link-model-lora)

#### 第 104 步 点 LoRA名称 下拉，选 `anima-highres-aesthetic-boost.safetensors`

点 LoRA名称 的下拉框，点 `anima-highres-aesthetic-boost.safetensors`。

你会看到：LoRA名称 一栏换成 anima-highres-aesthetic-boost.safetensors，模型强度 1.00。

![l8p-hires-lora-name](figure:l8p-hires-lora-name)

highres LoRA 只挂在第二段上，和 03-05 一样。第一段 1536² 不挂，两段都挂线条会发硬。

#### 第 105 步 在 LoRA加载器（仅模型）右边双击，输入 `KSampler`，回车，放到它右边点一下

在 LoRA加载器（仅模型） 右边的空白处双击，输入 `KSampler`，回车。把节点放到 LoRA加载器（仅模型） 右边，点一下。

你会看到：又一个 K采样器，种子行右边是骰子图标。

![l8p-ks3-placed](figure:l8p-ks3-placed)

#### 第 106 步 点这个 K采样器 种子 行中间的骰子图标，选「固定值」

点这个 K采样器 种子行中间的骰子图标，在弹层里点「固定值」，点一下空白处收起。

你会看到：图标变成带斜杠的交叉箭头。

![l8p-ks3-seed-fixed](figure:l8p-ks3-seed-fixed)

#### 第 107 步 把 LoRA加载器（仅模型）的 MODEL 连到这个 K采样器 的 模型

从 LoRA加载器（仅模型） 右边的「MODEL」圆点按住左键，拖到 K采样器 的「模型」圆点上松手。

你会看到：紫色的线连上了。

![l8p-link-lora-ks3](figure:l8p-link-lora-ks3)

#### 第 108 步 把 t2t 的 positive 连到这个 K采样器 的 正面条件

从 t2t 右边的「positive」圆点按住左键，拖到 K采样器 的「正面条件」圆点上松手。

你会看到：橙色的线连上了。

![l8p-link-positive-ks3](figure:l8p-link-positive-ks3)

#### 第 109 步 把 t2t 的 negative 连到这个 K采样器 的 负面条件

从 t2t 右边的「negative」圆点按住左键，拖到 K采样器 的「负面条件」圆点上松手。

你会看到：橙色的线连上了。

![l8p-link-negative-ks3](figure:l8p-link-negative-ks3)

#### 第 110 步 把 缩放Latent 的 Latent 连到这个 K采样器 的 Latent图像

从 缩放Latent 右边的「Latent」圆点按住左键，拖到 K采样器 的「Latent图像」圆点上松手。

你会看到：粉色的线连上了。

![l8p-link-latent-ks3](figure:l8p-link-latent-ks3)

#### 第 111 步 把这个 K采样器 的 种子 填 `42`，步数 填 `25`，cfg 填 `4`，降噪 填 `0.3`

点 K采样器 的 种子 数字框，`Ctrl+A` 输入 `42` 回车；步数 `25`，cfg `4`，降噪 `0.3`。

你会看到：种子 42、步数 25、cfg 4.0、降噪 0.30。

![l8p-ks3-params](figure:l8p-ks3-params)

第二段在 2048² 上精修。步数 25、降噪 0.3，只补细节不改构图。

#### 第 112 步 在这个 K采样器 右边双击，输入 `VAEDecodeTiled`，回车，放到它右边点一下

在这个 K采样器 右边的空白处双击，输入 `VAEDecodeTiled`，回车。把节点放到 K采样器 右边，点一下。

你会看到：一个 VAE解码（分块），左边 Latent、vae，右边 图像。

![l8p-decode-tiled-placed](figure:l8p-decode-tiled-placed)

#### 第 113 步 把 K采样器 的 Latent 连到 VAE解码（分块）的 Latent

从 K采样器 右边的「Latent」圆点按住左键，拖到 VAE解码（分块） 的「Latent」圆点上松手。

你会看到：粉色的线连上了。

![l8p-link-ks3-decode](figure:l8p-link-ks3-decode)

#### 第 114 步 把 t2t 的 VAE 连到 VAE解码（分块）的 vae

从 t2t 右边的「VAE」圆点按住左键，拖到 VAE解码（分块） 的「vae」圆点上松手。

你会看到：红色的线连上了。

![l8p-link-vae-decode](figure:l8p-link-vae-decode)

#### 第 115 步 在 VAE解码（分块） 右边双击，输入 `Anima Inpaint`，回车，放到它右边点一下

在 VAE解码（分块） 右边的空白处双击，输入 `Anima Inpaint`，回车。把方块放到 VAE解码（分块） 右边，点一下。

你会看到：搜索框里第一条 Anima Inpaint，Blueprint 角标。方块落下来，左边 image、mask 两个圆点，右边 图像。

不对的话：搜不到。前半段的发布没成功。回第 32 步。

![l8p-inpaint-placed](figure:l8p-inpaint-placed)

这就是前半段发布的蓝图。把它接在流水线里当重绘槽位，哪张图有局部要改，就给它的 mask 接一张遮罩。

#### 第 116 步 把 VAE解码（分块）的 图像 连到 Anima Inpaint 的 image

从 VAE解码（分块） 右边的「图像」圆点按住左键，拖到 Anima Inpaint 的「image」圆点上松手。

你会看到：蓝线连上了。

![l8p-link-decode-inpaint](figure:l8p-link-decode-inpaint)

#### 第 117 步 点一下 Anima Inpaint 的标题栏，按 `Ctrl+B`

点一下 Anima Inpaint 的标题栏，按 `Ctrl+B`。

你会看到：方块变暗，标题旁多了 Bypassed 角标。

![l8p-inpaint-bypassed](figure:l8p-inpaint-bypassed)

平时没有要改的局部，mask 口空着，绕过就行。子图被绕过时，ComfyUI 按输出口的类型找同类型的输入口直接透传：图像 从 image 进来，原样从 图像 出去，里面的 20 个节点一个都不跑。有局部要改时再按一次 `Ctrl+B` 恢复，接上 mask。

#### 第 118 步 在 Anima Inpaint 右边双击，输入 `ImageSharpen`，回车，放到它右边点一下

在 Anima Inpaint 右边的空白处双击，输入 `ImageSharpen`，回车。把节点放到 Anima Inpaint 右边，点一下。

你会看到：一个 锐化图像/蒙版，左边 图像，右边 已锐化，底下「显示高级输入」。

![l8p-sharpen-placed](figure:l8p-sharpen-placed)

03-05 用过它。旧版本（0.48.2 以前）它叫 锐化图像、只吃图像，输出口叫 图像；现在它也能吃遮罩，名字和输出口跟着改了。

#### 第 119 步 把 Anima Inpaint 的 图像 连到 锐化图像/蒙版 的 图像

从 Anima Inpaint 右边的「图像」圆点按住左键，拖到 锐化图像/蒙版 的「图像」圆点上松手。

你会看到：蓝线连上了。

![l8p-link-inpaint-sharpen](figure:l8p-link-inpaint-sharpen)

#### 第 120 步 点 锐化图像/蒙版 底部的「显示高级输入」，点 alpha 数字框，`Ctrl+A`，输入 `0.4`，回车

点 锐化图像/蒙版 底部的「显示高级输入」。点多出来的 alpha 数字框，`Ctrl+A`，输入 `0.4`，回车。

你会看到：多出三栏 锐化半径 1、Sigma 1.00、alpha 0.40。按钮变成「隐藏高级输入」。

![l8p-sharpen-alpha](figure:l8p-sharpen-alpha)

#### 第 121 步 把第一个 保存图像 拖到 锐化图像/蒙版 的右上方，把 锐化图像/蒙版 的 已锐化 连到 保存图像 的 图片

按住 保存图像 的标题栏，把它拖到 锐化图像/蒙版 的右上方。从 锐化图像/蒙版 右边的「已锐化」圆点按住左键，拖到 保存图像 接着线的「图片」圆点上松手。

你会看到：原来从 t2t 直接过来的那条线没了，换成从 锐化图像/蒙版 来的。

![l8p-link-sharpen-save](figure:l8p-link-sharpen-save)

一个输入只能接一条线，拖到接着线的输入圆点上松手就替换旧线。

#### 第 122 步 点 保存图像 的 文件名前缀，`Ctrl+A`，输入 `Anima/v1_s%t2t.seed%/final`，回车

点 保存图像 的 文件名前缀 文本框，`Ctrl+A`，输入 `Anima/v1_s%t2t.seed%/final`，回车。

你会看到：框里显示 Anima/v1_s%t2t.seed%/final。

![l8p-prefix-final](figure:l8p-prefix-final)

`%t2t.seed%` 是 05-03 的文件名变量，提交时换成 t2t 的种子。斜杠前是目录，种子 42 就进 `Anima/v1_s42` 文件夹，换种子自动分文件夹。

#### 第 123 步 在 锐化图像/蒙版 下面双击，输入 `ImageCropV2`，回车，放到它下面点一下

在 锐化图像/蒙版 下面双击，输入 `ImageCropV2`，回车。把节点放到 锐化图像/蒙版 下面，点一下。

你会看到：一个 图像裁剪，面板上一行「未连接输入图像」、比例 自定义、X 0、Y 0、宽度 512、高度 512。

![l8p-crop-placed](figure:l8p-crop-placed)

#### 第 124 步 把 锐化图像/蒙版 的 已锐化 连到 图像裁剪 的 图像

从 锐化图像/蒙版 右边的「已锐化」圆点按住左键，再拖一条，连到 图像裁剪 的「图像」圆点上松手。

你会看到：蓝线连上了。锐化图像/蒙版 的 已锐化 现在同时接着 保存图像 和 图像裁剪。

![l8p-link-sharpen-crop](figure:l8p-link-sharpen-crop)

#### 第 125 步 填 图像裁剪 的四个数：X `0`、Y `448`、宽度 `2048`、高度 `1152`

点 图像裁剪 的 X 数字框，`Ctrl+A`，输入 `0`，回车。Y 填 `448`，宽度 填 `2048`，高度 填 `1152`。比例 保持 自定义。

你会看到：面板上 比例 自定义、X 0、Y 448、宽度 2048、高度 1152。

不对的话：宽度、高度 怎么填都只有十几。碰了 比例 下拉。把 比例 选回 自定义，再填四个数。

![l8p-crop-params](figure:l8p-crop-params)

16:9 的裁切，上下各去 448，脸还在正中。03-05 裁过一样的尺寸。

#### 第 126 步 在 图像裁剪 右边双击，输入 `SaveImage`，回车，放到它右边点一下

在 图像裁剪 右边的空白处双击，输入 `SaveImage`，回车。把节点放到 图像裁剪 右边，点一下。

你会看到：又一个 保存图像，左边「图片」圆点空着。

![l8p-save-crop-placed](figure:l8p-save-crop-placed)

#### 第 127 步 把 图像裁剪 的 图像 连到这个 保存图像 的 图片

从 图像裁剪 右边的「图像」圆点按住左键，拖到 保存图像 的「图片」圆点上松手。

你会看到：蓝线连上了。

![l8p-link-crop-save](figure:l8p-link-crop-save)

#### 第 128 步 点这个 保存图像 的 文件名前缀，`Ctrl+A`，输入 `Anima/v1_s%t2t.seed%/crop169`，回车

点这个 保存图像 的 文件名前缀 文本框，`Ctrl+A`，输入 `Anima/v1_s%t2t.seed%/crop169`，回车。

你会看到：框里显示 Anima/v1_s%t2t.seed%/crop169。

![l8p-prefix-crop](figure:l8p-prefix-crop)

主线存 2048² 的方图，旁路存 16:9 的横图，两张进同一个文件夹。

#### 第 129 步 按 `Ctrl+S`

按 `Ctrl+S`。

你会看到：标签页上的小圆点没了。

![l8p-pipeline-saved](figure:l8p-pipeline-saved)

现在画布上是这样：

![l8-pipeline-canvas](figure:l8-pipeline-canvas)

#### 第 130 步 点「运行」

点顶栏的「运行」。

你会看到：× 变红，「1 个活动任务」，进度面板显示 当前节点 在 K采样器 上走。

![l8p-running](figure:l8p-running)

#### 第 131 步 等 × 变回灰色

等「运行」旁边的 × 变回灰色，约 4 分半。全程别动画布。

你会看到：两个 保存图像 里各出一张图。上面那个是 2048 × 2048 的方图，眼睛琥珀色、线条通透，和下面这张一样；下面那个是 2048 × 1152 的横图。输出目录多了一个 `v1_s42` 文件夹，里面是 `final_00001_.png` 和 `crop169_00001_.png`。

不对的话：中途报错说 Anima Inpaint 缺少 mask。忘了绕过。回第 117 步。

![l8-pipeline-final](figure:l8-pipeline-final)

**段与段之间只传图像和 Latent**，所以任何一段都能单独绕过、单独重做。要是只想出方图，按 `Ctrl+B` 绕过 图像裁剪 和横图那个 保存图像，少存一张。

## 加便签与单段调试

流水线搭好了。各段的参数散在十几个节点上，记在一张便签里，过两个月回来看才知道为什么是这些值。再试一次只跑一段的办法，以后调参用得上。

#### 第 132 步 在画布左上角双击，输入 `MarkdownNote`，回车，放到 分辨率选择器 的左上方点一下

在画布左上角的空白处双击，输入 `MarkdownNote`，回车。把节点放到 分辨率选择器 的左上方，点一下。

你会看到：便签落下来，标题 Markdown Note，很小，里面空着。

![l8p-note-added](figure:l8p-note-added)

#### 第 133 步 双击便签的正文

双击便签标题下面的正文。

你会看到：便签变成一个空白的编辑框，光标在里面。

不对的话：弹出了改名框。双击落在标题上了。按 `Esc`，再双击标题下面的正文。

![l8p-note-editing](figure:l8p-note-editing)

#### 第 134 步 粘贴下面这段

复制下面这段，在编辑框里 `Ctrl+V`。

```markdown
# Pipeline v1 各段基线（起点值，按你自己的改）

| 段 | 起点参数 |
|---|---|
| 试稿 / 成品 | Turbo 8 步 / cfg 1 试稿找构图；关 Turbo，Base 30 步 / cfg 4 出成品 |
| 修脸 | FaceDetailer 降噪 0.35，face_yolov8m.pt，共用 t2t 的整图提示词 |
| 第一段 1536² | 4x_IllustrationJaNai → 2.25 MP（lanczos）→ 30 步 / 降噪 0.4 |
| 第二段 2048² | 缩放Latent bislerp → highres LoRA 1.0 → 25 步 / 降噪 0.3 → 分块解码 |
| 重绘槽位 | Anima Inpaint 平时 Ctrl+B 绕过；有局部要改再接 mask |
| 后处理 | 锐化 alpha 0.4；旁路裁 16:9（X 0 / Y 448 / 2048 × 1152） |

换 Aesthetic 出成品：改 t2t 的 unet_name，后面每段自动跟着换。
```

你会看到：编辑框里排满带 # 和竖线的原文，便签自己长高了。

![l8p-note-pasted](figure:l8p-note-pasted)

#### 第 135 步 在空白处点一下

在空白处点一下。

你会看到：便签里排好了标题和一张表，字还折着。

不对的话：便签里的字还是带 # 和竖线的原样。编辑框还开着。再在空白处点一下。

![l8p-note-rendered](figure:l8p-note-rendered)

#### 第 136 步 按住便签右下角往右下拖，拖到表格不折行

把鼠标放到便签最右下角的角上，变成斜向箭头后按住左键，往右下拖，拖到表格每格一行，松手。

你会看到：便签变宽变高，表格两列各自一行。

不对的话：便签整体挪了位。抓到的是边，不是角。按 `Ctrl+Z` 撤销，鼠标放到最角上再拖。

![l8p-note-widened](figure:l8p-note-widened)

#### 第 137 步 按 `Ctrl+S`

按 `Ctrl+S`。

你会看到：标签页上的小圆点没了。

![l8p-saved-with-note](figure:l8p-saved-with-note)

#### 第 138 步 点一下存方图的那个 保存图像 的标题栏

点一下存方图的那个 保存图像 的标题栏，就是接着 锐化图像/蒙版 的那个。

你会看到：方块带上白边，上方浮出工具栏，从左到右 删除、节点信息、颜色、收成子图、遮罩编辑器、绕过、一个蓝色的播放三角、更多。

![l8p-save-selected](figure:l8p-save-selected)

#### 第 139 步 把鼠标放到蓝色播放三角上，看悬停提示

把鼠标放到工具栏里蓝色的播放三角上，停一下。

你会看到：悬停提示「执行到选定的输出节点（用橙色边框高亮显示）」。

![l8p-partial-hover](figure:l8p-partial-hover)

这是部分执行：只跑到选中的这个输出节点为止，和它无关的分支不跑。选中 保存图像 点它，就只出方图，横图那条旁路不动。右键菜单里叫「运行支流节点」，是同一个功能。

#### 第 140 步 点一下蓝色播放三角

点一下蓝色播放三角。

你会看到：× 变红，「1 个活动任务」。等 × 变回灰色，方图重新存了一张。

![l8p-partial-running](figure:l8p-partial-running)

调某一段时就用这两招：选中那段的输出节点点蓝色三角只跑这一段，或者按 `Ctrl+B` 绕过暂时不用的段。调完记得把绕过的恢复回来。

#### 第 141 步 在空白处点一下

在空白处点一下。

你会看到：保存图像 的白边和工具栏都没了。

![l8p-deselected](figure:l8p-deselected)

## 常见误区自测与记下来

流水线有了，基线也写下了。最后做一次自测，看看 14 天下来哪些说法还拿不准。

#### 第 142 步 在浏览器里打开站内的[常见误区](/resources/misconceptions/)

在浏览器里打开站内的[常见误区](/resources/misconceptions/)。

你会看到：一张 32 行的表，左列是流传的说法，右列是实际情况。

![l8p-misconceptions](figure:l8p-misconceptions)

#### 第 143 步 用一本书或一张纸盖住右列，从第一行往下逐条自答

用一本书或一张纸盖住右列，从第一行往下逐条自答，答完一条挪开看右列。

你会看到：答对的不用管，拿不准或答错的在左列旁边做个记号。

![l8p-self-test](figure:l8p-self-test)

错题就是下一段时间要补的地方。

#### 第 144 步 回到实验记录本，用「生成扫描」记下成品流水线一行

打开实验记录本，在「生成扫描」里变量选 其它变量，取值填一行 `成品流程 v1 2048² 完整出图`，点「生成扫描」。这一行的 目的 写 `成品流水线`，分辨率 填 `1024 → 2048`，采样器 / 调度器 填 `euler / simple`，denoise 填 `0.3`，文件名或目录 填 `Anima/v1_s42/final`，结论 照你看的图写。

你会看到：表里多了一行，一个实验 ID。

![l8p-lab-log](figure:l8p-lab-log)

#### 第 145 步 点「+ 今日基线」，照预填核对，复盘 一栏写成品流程 v1 的配方和自测错题

往下滚到最下面，点「+ 今日基线」。它从最后一行预填：模型 / LoRA `base-v1.0`，采样器 / 调度器 `euler / simple`，cfg `4`，steps `30`，denoise 预填的是刚才那行的 `0.3`。把 denoise 改回 `1`。复盘 一栏写成品流程 v1 各段的参数，和自测里记下的错题。

你会看到：「今日基线」表多了一行，检查结果是“38 行实验、9 条基线，记录合格。”做过 00-01 到 05-03 的学习者就是这个数。

不对的话：数字对不上。中间哪一课的记录没记全。少一两行不影响，记录本只查同一实验 ID 是不是只改了一个变量。

![l8p-baseline](figure:l8p-baseline)

记录本右下角有 导出 JSON，换电脑前导出一份。

## 总结

你在 L6 上另存出 L6_inpaint_sub，删掉顶层的加物件路线。进子图把 空Latent图像 换成 扩展遮罩 和 VAE编码（局部重绘），把 VAE解码 换成 VAE解码（分块），删掉三个用不上的输入口。回外面改名 Anima Inpaint 发布成蓝图，用 L0 涂脸验证过一遍。然后从空白画布搭出 Pipeline v1。拖出 Anima T2T 改名 t2t，用 Turbo 6 秒试稿，进子图露出 model、CLIP、positive、negative、VAE 五个口。接 面部细节修复 在放大前修脸，走路线 C 放大到 1536² 再采样。缩放Latent 到 2048² 挂 highres LoRA 精修，串进 Anima Inpaint 当重绘槽位并绕过。锐化后主线存 2048² 方图，旁路裁 16:9 存横图，文件名用 `%t2t.seed%` 分文件夹。最后写了基线便签，试了部分执行，做了常见误区自测，在实验记录本写下结业基线。

这一课碰到的名字：

| 名字 | 它是什么，起什么作用 | 在哪 |
|---|---|---|
| 蓝图改造 | 进已有子图的里面增删节点、删输入口，回外面改名再发布，旧子图就变成一张新蓝图 | 子图底部「进入子图」；输入括号上点右键 `Remove Slot` |
| 绕过透传 | 子图被 `Ctrl+B` 绕过时，ComfyUI 按输出口类型找同类型的输入口把数据直接送过去，里面的节点不跑 | 选中子图按 `Ctrl+B` |
| 子图露口 | 把子图里面节点的输出拖到输出括号上，外面方块右边就多一个口，后面的节点都从这一个口接 | 子图里的输出括号 |
| 段间只传图像和 Latent | 流水线每段的输出只有图像或 Latent 两种，任何一段都能单独绕过或重做 | 整条流水线 |
| megapixels | 调整图像/掩码大小 按总像素缩放时的目标，以 1024 × 1024 为 1；1536² 填 2.25 | 调整图像/掩码大小 的 megapixels |
| 部分执行 | 只跑到选中的输出节点为止，和它无关的分支不跑 | 选中节点后工具栏的蓝色播放三角 |
| 文件名变量 | 保存图像 前缀里的 `%节点名.参数%`，按标题找节点；同类节点多时改独一无二的短标题 | 保存图像 的 文件名前缀 |

这一课加的节点。界面上显示的是中文名，搜索框里输的是英文类名。这一课没有新节点，十七个都是前几课加过的：

| 节点（搜索用的类名） | 值 |
|---|---|
| [扩展遮罩](/nodes/GrowMask/)（`GrowMask`） | 扩展 8 |
| [VAE编码（局部重绘）](/nodes/VAEEncodeForInpaint/)（`VAEEncodeForInpaint`） | 扩展遮罩 6 |
| [分辨率选择器](/nodes/ResolutionSelector/)（`ResolutionSelector`） | 1:1 (Square)、百万像素 1.00、倍数 16 |
| [UltralyticsDetectorProvider](/nodes/UltralyticsDetectorProvider/)（`UltralyticsDetectorProvider`） | `bbox/face_yolov8m.pt` |
| [FaceDetailer](/nodes/FaceDetailer/)（`FaceDetailer`） | 种子 42 固定值、30 / 4、降噪 0.35，共用 t2t 的整图条件 |
| [加载放大模型](/nodes/UpscaleModelLoader/)（`UpscaleModelLoader`） | `4x_IllustrationJaNai_V1_ESRGAN_135k.pth` |
| [使用模型放大图像](/nodes/ImageUpscaleWithModel/)（`ImageUpscaleWithModel`） | 放大 4 倍 |
| [调整图像/掩码大小](/nodes/ResizeImageMaskNode/)（`ResizeImageMaskNode`） | 调整类型 `scale total pixels`、megapixels 2.25、缩放方法 `lanczos` |
| [VAE编码](/nodes/VAEEncode/)（`VAEEncode`） | 像素 ← 调整图像/掩码大小，vae ← t2t 的 VAE |
| [K采样器](/nodes/KSampler/)（`KSampler`），两个 | 第一段 42 / 30 / 4 / 0.4；第二段 42 / 25 / 4 / 0.3 |
| [缩放Latent](/nodes/LatentUpscale/)（`LatentUpscale`） | bislerp、2048 × 2048、裁剪 disabled |
| [LoRA加载器（仅模型）](/nodes/LoraLoaderModelOnly/)（`LoraLoaderModelOnly`） | `anima-highres-aesthetic-boost.safetensors`，模型强度 1.00 |
| [VAE解码（分块）](/nodes/VAEDecodeTiled/)（`VAEDecodeTiled`），两个 | 默认 512 / 64；一个在 Anima Inpaint 里面，一个在第二段后面 |
| [锐化图像/蒙版](/nodes/ImageSharpen/)（`ImageSharpen`） | 锐化半径 1、Sigma 1.00、alpha 0.4（高级输入） |
| [图像裁剪](/nodes/ImageCropV2/)（`ImageCropV2`） | 自定义、X 0、Y 448、宽度 2048、高度 1152 |
| [保存图像](/nodes/SaveImage/)（`SaveImage`），两个 | `Anima/v1_s%t2t.seed%/final`、`Anima/v1_s%t2t.seed%/crop169` |
| [Markdown Note](/nodes/MarkdownNote/)（`MarkdownNote`） | 各段基线 |

还有三个节点这一课没进步骤，只在别处用过：`LatentUpscaleBy`（缩放Latent（比例），路线 B 按倍率放大用它）、`UltimateSDUpscale`（Ultimate SD Upscale，03-05 的分块放大）、`StringFormat`（格式化文本，05-03 拼文件名用）。

### 零件收蓝图，整链存工作流

Anima T2T 和 Anima Inpaint 各是一个蓝图：零件级的复用，改一句提示词贯通全链，换一张工作流也能拖出来用。Pipeline v1 没有再收成第三层子图，它存成一张工作流，带着便签。再包一层的话，里面已经有五个露出来的口和两个子图，控件要在第二层再提升一次，改哪一段都得进两层子图。零件收蓝图，整链存工作流：要复用的是零件，要打开看的是整链。

### 路线 C 和路线 B 怎么选

这条流水线走的是 03-04 的路线 C：放大模型放大，图生图重绘。多一次编解码，但放大后再重绘，线条最稳。想要更快，就从 t2t 的 Latent 直接接 缩放Latent（比例），省一次编解码，那是路线 B。代价是修脸得挪到最后，放大后再修，接缝和风格差会一并放大。要线条稳，用路线 C；赶时间看构图，用路线 B。

### 社区节点按需

| 包 | 给什么 | 哪一课用到 |
|---|---|---|
| Impact Subpack | UltralyticsDetectorProvider，把检测模型变成检测器 | 04-03、这一课 |
| Impact Pack | FaceDetailer、DetailerForEach、BboxDetectorSEGS，自动找脸找手修细节 | 04-03、这一课 |
| comfyui_ultimatesdupscale | Ultimate SD Upscale，分块放大 | 03-05 |
| comfyui_controlnet_aux | DWPose、线稿、HED 预处理，给 LLLite 的控制路线用 | 选修 |
| rgthree-comfy | 给 K采样器 加配置预设 | 选修 |
| RES4LYF | `beta57` 调度器，模型作者推荐用于绘画质感 | 没进课，按需 |
| ComfyUI-ppm | NegPip，让 CFG 1 下也能用负向 | 没进课，按需 |

修手没有 HandDetailer 这个节点，用 BboxDetectorSEGS 加 DetailerForEach 拼，04-03 拼过。只装可信作者、用得到的；装多了启动变慢，报 import failed 时逐个停用排查。

## 结业之后

14 天下来，你手里应该有这些：

- 第一张图、Anima T2T 蓝图、参数基线表、五档 denoise 对照、LoRA 四宫格、三路线 1536²。
- 一张 2048²、LLLite 两张对比、换表情 / 加物件 / 扩图三张、修脸修手。
- 基本引导器对照、shift 对照、3 × 4 网格、成品流程 v1。

还有一本写满“为什么”的实验记录本，可以导出 JSON。

往下走有三条路。

| 方向 | 做什么 | 从哪开始 |
|---|---|---|
| 把流水线跑成批量 | 用 HTTP API 脚本跑扫描、无界面常驻、自己写节点 | 选修 [A · 用脚本批量出图](/lessons/05-05-elective-api/)、[B · 写一个自定义节点](/lessons/05-06-elective-custom-node/) |
| 训自己的 LoRA | 在 Base 上训，不要训练 LLM adapter，`llm_adapter_lr=0`。rank 32 的 LoRA 学习率从 `2e-5` 起 | 模型卡 |
| 复核 | 站内每页带核实日期；ComfyUI 版本、模板、节点参数都会变，季度回来对照一次 | 各页的“核实于”徽章 |

**方法比参数重要**。这 14 天反复用的只有四条：固定种子、一次只改一个变量、Turbo 试稿 Base 出成品、固定分辨率。换一个模型，节点名和参数范围会变，这四条不会。

课程到这里结束。排错时回到[排错速查](/troubleshooting/)，写提示词时回到[标签字典](/tags/)与[提示词模板](/resources/prompt-templates/)。

## 页尾速查

### 这一课的固定值

下表是起点值，出过图、看过结果再改。

| 参数 | 取值 | 说明 |
|---|---|---|
| Anima Inpaint 蓝图 | 从 L6 另存 L6_inpaint_sub，进子图改造后发布 | 内层 20 节点，对外 11 个输入、1 个输出；验证用 L0 涂脸，约半分钟 |
| Anima Inpaint 起点值 | 提示词 `smile, open mouth, blush, amber eyes`，seed 7，value 关，strength 1.00 | 内层 扩展遮罩 8、VAE编码（局部重绘） 6、VAE解码（分块） 512 / 64 |
| t2t | 1:1 (Square)、百万像素 1.00、倍数 16；Base、模板 A、官方负向、seed 42 | Turbo 开关试稿约 6 秒；露 model、CLIP、positive、negative、VAE 五个口 |
| 面部细节修复 | `bbox/face_yolov8m.pt`；种子 42 固定值、30 / 4、降噪 0.35 | 共用 t2t 的整图条件；引导尺寸 512 默认 |
| 第一段 1536² | `4x_IllustrationJaNai_V1_ESRGAN_135k.pth` → 调整图像/掩码大小 `scale total pixels` / 2.25 / `lanczos` → VAE编码 → K采样器 42 / 30 / 4 / 0.4 | megapixels 以 1024² 为 1，填 2.36 出 1573² |
| 第二段 2048² | 缩放Latent bislerp / 2048 × 2048 / disabled → `anima-highres-aesthetic-boost.safetensors` 1.00 → K采样器 42 / 25 / 4 / 0.3 → VAE解码（分块） 512 / 64 | highres LoRA 只挂这一段 |
| 重绘槽位 | Anima Inpaint 接在 VAE解码（分块） 后面，`Ctrl+B` 绕过 | 有局部要改再接 mask、取消绕过 |
| 后处理 | 锐化图像/蒙版 alpha 0.4；图像裁剪 自定义 0 / 448 / 2048 × 1152 | 主线 2048² 方图，旁路 16:9 横图 |
| 文件名 | `Anima/v1_s%t2t.seed%/final`、`Anima/v1_s%t2t.seed%/crop169` | 进 `Anima/v1_s42` 文件夹；全程约 4 分半 |
| 今日基线 | `base-v1.0`、euler / simple、4、30、1 | 复盘写各段参数和自测错题 |

三版本完整基线见[三版本参数基线](/resources/param-baseline/)。

### 常见问题

| 现象 | 原因 / 处理 | 回到 |
|---|---|---|
| 节点和课文里的图画得不一样 | 你看到的是传统画布节点。回[准备课第 2 步起](/lessons/00-01-setup/#第-2-步-点左下角的设置)把 Nodes 2.0 打开（设置里的 Modern Node Design 开关），再刷新页面 | 准备课第 2 步 |
| 删完顶层节点，Anima T2T 的 mask 和 latent_image 上还有线 | 少删了一个节点，或者多留了别的。画布上只该有 加载图像、Anima T2T、保存图像 三个 | 第 4 步 |
| 输入括号上点右键没有 `Remove Slot` | 点在了括号的弧线或空白处。点在那一行的字上 | 第 8–10 步 |
| 回到外面，方块上还有 width、height、latent_image | 三个口没删干净，回子图里再删一次 | 第 8–10 步 |
| 发布时问「覆盖现有子工作流？」 | 以前发过同名蓝图。点「覆盖」 | 第 32 步 |
| 加载图像 的下拉里找不到 L0_00001_.png | 它在输出目录。把它复制到输入目录再选 | 第 34 步 |
| 验证 Anima Inpaint，出来的图整张都变了 | value 开关还开着，Turbo 和 30 步 cfg 4 冲突。点一下关掉 | 第 30 步 |
| 脸以外的地方也变了 | 遮罩没保存，或者没接 Anima Inpaint 的 mask。重新打开遮罩编辑器涂，点「保存」，再连线 | 第 37–38 步 |
| 搜 `Anima T2T` 或 `Anima Inpaint` 搜不到 | 蓝图没发布成功。Anima T2T 回 03-03 第 30 步，Anima Inpaint 回第 32 步 | 第 45 / 115 步 |
| t2t 右边只有 图像 一个圆点，接不了模型 | 没进子图露口。回第 58 步起，把五个口拖到输出括号上 | 第 60–64 步 |
| 面部细节修复 的 模型、clip 没地方接 | 同上，先露口 | 第 60–64 步 |
| 点运行报错说 缺少 bbox_detector 或 clip | 面部细节修复 必接的七个口漏了。回去检查那七条线 | 第 72–78 步 |
| 出来的图是 1573 × 1573 | megapixels 填成了 2.36。改成 2.25 | 第 86 步 |
| 搜 `LatentUpscale` 加出来的是 缩放Latent（比例） | 回车前鼠标挪进了搜索框，选到了第二行。删掉重搜，输完直接回车 | 第 99 步 |
| highres LoRA 挂在了第一段 | LoRA加载器（仅模型） 接到了接着 VAE编码 的那个 K采样器 上。它只接第二段的模型 | 第 103–107 步 |
| 点运行报错说 Anima Inpaint 缺少 mask | 忘了绕过。点 Anima Inpaint 标题栏按 `Ctrl+B` | 第 117 步 |
| 没绕过 Anima Inpaint，整张 2048² 重绘了三分钟 | 同上。平时绕过，有局部要改再打开 | 第 117 步 |
| 搜不到 锐化图像 | 这个版本里它叫 锐化图像/蒙版，输 `ImageSharpen` 搜 | 第 118 步 |
| 锐化图像/蒙版 上找不到 alpha | 在「显示高级输入」里 | 第 120 步 |
| 文件名变量没生效，目录名里带着 `%` | 写成了中文控件名，或者标题拼错。参数名写英文真名，标题和 t2t 一模一样 | 第 122 步 |
| 成品不是 2048²，是横图 | 图像裁剪 接到了主线的 保存图像 前面。裁剪只接旁路那个 保存图像 | 第 124 / 127 步 |
| 便签里的字带着 # 和竖线 | 还在编辑状态。在空白处点一下 | 第 135 步 |
| 蓝色播放三角点不了 | 没选中节点，或者选中的不是输出节点。先点 保存图像 的标题栏 | 第 138 步 |
| 「检查结果」报同时改了几个变量 | 成品流程那一行和别的扫描放在同一次里。一次扫描只改一个变量 | 第 144 步 |
| 「+ 今日基线」点完没看到 | 往下滚，「今日基线」表在实验表下面 | 第 145 步 |
| 成品流程 v1 出图不满意 | 回到单段做单变量实验，用部分执行只跑那一段，改完更新便签 | 第 138–140 步 |
