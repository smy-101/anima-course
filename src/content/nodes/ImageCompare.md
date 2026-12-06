---
name_zh: 图像对比
category: 图像
first_level: L2
sources:
  - { badge: 源码, url: "https://github.com/comfyanonymous/ComfyUI/blob/master/comfy_extras/nodes_image_compare.py", note: "输出节点；image_a / image_b 可选，compare_view 是只给界面的控件" }
verified: 2026-12-06
inputs:
  - { name: image_a, type: IMAGE, required: false, desc: "左半边显示的图" }
  - { name: image_b, type: IMAGE, required: false, desc: "右半边显示的图" }
params: []
outputs: []
---

输出节点，只有界面、没有输出：两张图叠在一起，一条竖线当分界，左右看。节点 400 × 350；没接输入时写着“没有可以对比的图像”，接上线以后要再点一次「运行」才出图（都走缓存，几秒）。滑块不用拖：鼠标放到图上左右挪，竖线跟着走；按住拖会把节点拖走。接进来的是一批图时左上角有 1 / N 的箭头能翻。只有同一次运行里的两路图才接得上。[L5](/lessons/04-01-l5-lllite/) 用它看控制图和成图。
