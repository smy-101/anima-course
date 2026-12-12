---
name_zh: 图像拼接
category: 图像
first_level: L8
sources:
  - { badge: 源码, url: "https://github.com/comfyanonymous/ComfyUI/blob/master/comfy_extras/nodes_images.py", note: "direction / match_image_size；支持批次" }
verified: 2026-12-12
inputs:
  - { name: image1, type: IMAGE, desc: "第一张（或一批；界面名 图像1）" }
  - { name: image2, type: IMAGE, required: false, desc: "接到 image1 的某个方向；不接则原样返回 image1（界面名 图像2）" }
params:
  - { name: direction, default: "right", range: "right / down / left / up", desc: "image2 接在 image1 的哪一侧（界面名 方向）" }
  - { name: match_image_size, default: "true", range: "布尔", desc: "是否把 image2 缩放到与 image1 同尺寸（界面名 匹配图像尺寸）" }
  - { name: spacing_width, default: "0", range: "0 ~ 1024（偶数）", desc: "两张图之间留的空隙（界面名 间距宽度，高级输入）" }
  - { name: spacing_color, default: "white", range: "white / black / red / green / blue", desc: "空隙颜色（界面名 间距颜色，高级输入）" }
outputs:
  - { name: IMAGE, type: IMAGE, desc: "拼好的图（界面名 图像）" }
---

把 image2 接到 image1 的某个方向。支持批次：两路各是 4 张，就按索引逐张拼成 4 张，第 1 张配第 1 张。模型 × 种子网格的“列拼接”靠它，再接 图像表格 铺行。

放下时只有 方向 和 匹配图像尺寸 两栏，间距宽度 / 间距颜色 折在「显示高级输入」里，默认 0 / white 不用动（2026-12-12 在 0.48.2 / 前端 1.61.16 上核过）。
