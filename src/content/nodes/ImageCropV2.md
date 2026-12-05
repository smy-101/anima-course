---
name_zh: 图像裁剪
category: 图像
first_level: L4
sources:
  - { badge: 源码, url: "https://github.com/comfyanonymous/ComfyUI/blob/master/comfy_extras/nodes_images.py", note: "crop_region 框选控件，越界自动收缩；2026-12-05 按本机 ComfyUI 0.47.3 核过面板上的控件" }
verified: 2026-12-05
inputs:
  - { name: image, type: IMAGE, desc: "原图" }
params:
  - { name: crop_region, default: "—", range: "x, y, width, height", desc: "面板上是 比例 下拉（1:1 / 3:4 / 4:3 / 16:9 / 9:16 / 自定义）加 X / Y / 宽度 / 高度 四个数；中间节点没有预览图时画不出拖框，只能填数，没有图时别碰 比例（会把区域算成 16 × 16）" }
outputs:
  - { name: IMAGE, type: IMAGE, desc: "裁出的小图" }
---

裁剪法重绘的第一步：把小区域（手、脸）裁出来，四周留余量，再用 调整图像/掩码大小 放大到约 1 MP 去重绘——细节远好于在整图上涂一小块。也是放大后做最终构图裁切的工具。
