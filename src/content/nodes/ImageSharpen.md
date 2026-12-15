---
name_zh: 锐化图像/蒙版
category: 图像
first_level: L4
sources:
  - { badge: 源码, url: "https://github.com/comfyanonymous/ComfyUI/blob/master/comfy_extras/nodes_post_processing.py", note: 参数；2026-12-05 按本机 ComfyUI 0.47.3 核过三个参数都标为 advanced；2026-12-12 按本机 0.48.2 核过界面名与输出口改了；2026-12-15 按本机 0.49.0 / 前端 1.61.21 重拍 03-05 时再核，同前 }
verified: 2026-12-15
inputs:
  - { name: image, type: "IMAGE / MASK", desc: "放大后的图；遮罩也能接" }
params:
  - { name: sharpen_radius, default: "1", range: "1 ~ 31", desc: "半径。起点 1 ~ 2" }
  - { name: sigma, default: "1.0", range: "0.1 ~ 10", desc: "模糊半径；03-05 起点 1，不动" }
  - { name: alpha, default: "1.0", range: "0 ~ 5", desc: "强度。平涂画风极易过头，起点 0.3 ~ 0.5" }
outputs:
  - { name: sharpened, type: "同输入", desc: "锐化后的图像或遮罩，界面名 已锐化" }
---

放大后的最后一步可选：轻度锐化让线条更实。动漫平涂画风对锐化非常敏感，`alpha` 从 0.3 起，宁少勿多。节点刚加时只露 图像 和「显示高级输入」，三个参数都藏在里面。

0.47.3 时它叫 锐化图像，只吃图像，输出口叫 图像。0.48.2 起改叫 锐化图像/蒙版，图像和遮罩都能接，输出口改叫 已锐化。搜索用的类名 `ImageSharpen` 没变。03-05 的课文和截图 2026-12-15 起按 0.49.0 / 前端 1.61.21 的名字重写、重拍。
