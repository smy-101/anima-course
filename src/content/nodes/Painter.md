---
name_zh: Painter
category: 图像
first_level: L6
sources:
  - { badge: 源码, url: "https://github.com/comfyanonymous/ComfyUI/blob/master/comfy_extras/nodes_painter.py", note: "有 image 时底图 = image、尺寸跟底图；笔迹 PNG 缩放后按 alpha 合成；MASK = 笔迹的 alpha" }
  - { badge: 官方, url: "https://github.com/Comfy-Org/workflow_templates/blob/main/templates/image_anima_lllite_image_inpainting.json", note: "Inpainting 模板：LoadImage → Painter.image；Painter.IMAGE / MASK → 子图 image / mask" }
verified: 2026-12-07
inputs:
  - { name: image, type: IMAGE, required: false, desc: "底图：叠在它上面画，不接就是 宽度 × 高度 的纯色画布（悬停提示「可选的底图用于绘制」）" }
params:
  - { name: mask, default: "—", range: "涂的结果", desc: "界面上看不见；点「运行」时前端自动把画布存成 input\\painter-<节点号>-<时间戳>.png（512² RGBA）随提示词提交，不用点保存；在别处点一下、Ctrl+S 都不存（2026-12-07 核）" }
  - { name: width, default: "512", range: "64 ~ 4096", desc: "纯色画布的宽；接了 image 时不起作用，跟着底图走" }
  - { name: height, default: "512", range: "64 ~ 4096", desc: "同上" }
  - { name: bg_color, default: "#000000", range: "颜色", desc: "纯色画布的底色" }
outputs:
  - { name: IMAGE, type: IMAGE, desc: "底图 + 笔迹按透明度合成（运行后节点里多一张这张的预览）；没接 image 时是纯色画布" }
  - { name: MASK, type: MASK, desc: "笔迹的透明度，涂过的地方 = 1；没涂时全零" }
---

画板。界面名就是英文 Painter（搜索框第一条、标题栏都是 Painter，分类 舒适 / 图像）。放下来 450 宽、画出来约 800 高：上面一块 512 × 512 的黑色画布，下面 工具 画笔 / 橡皮擦、光标大小（滑块，默认 20，范围约 1 ~ 200）、取色器、硬度、宽度、高度、背景、清除；左边 图像 输入圆点，右边 图像 / 遮罩 两个输出圆点。画笔默认就是当前工具，在画布上按住左键拖就画；光标大小 20 太细，拖到 100 左右再涂一块。

笔迹的颜色不重要，模型只看“哪里涂了”：IMAGE = 底图 + 笔迹按透明度合成，MASK = 笔迹的透明度。当 Anima 重绘的控制图用时底图必须接（官方模板 LoadImage → Painter.image），不接底图 IMAGE 是一张黑图。笔迹在点「运行」时才存进 input 文件夹（painter 开头的文件；前端只在生成提示词时上传画布，在别处点一下不存——2026-12-07 核）。接了底图那条线之后画布还是黑的，运行以后才看得到底图。[L6](/lessons/04-02-l6-inpaint/) 路线 A 用它在左上角粗涂一块加物件；精涂脸用 加载图像 的遮罩编辑器。
