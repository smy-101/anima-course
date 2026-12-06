---
name_zh: 获取图像尺寸
category: 图像
first_level: L5
sources:
  - { badge: 源码, url: "https://github.com/comfyanonymous/ComfyUI/blob/master/comfy_extras/nodes_images.py", note: "输出 width / height / batch_size" }
  - { badge: 官方, url: "https://github.com/Comfy-Org/workflow_templates/blob/main/templates/image_anima_lllite_any_control_to_image.json", note: "模板用它把画布对齐控制图" }
verified: 2026-12-06
inputs:
  - { name: image, type: IMAGE, desc: "任何 IMAGE" }
params: []
outputs:
  - { name: width, type: INT, desc: "界面名 宽度。像素宽" }
  - { name: height, type: INT, desc: "界面名 高度。像素高" }
  - { name: batch_size, type: INT, desc: "界面名 批处理大小。批次里的张数" }
---

把图像尺寸变成两个整数，接到别的节点控件上（搜 `GetImageSize` 只有这一条）。LLLite 结构控制里必用：让画布 = 控制图尺寸，控制图就不会被中心裁剪；[L5](/lessons/04-01-l5-lllite/) 把 宽度 / 高度 接到 Anima T2T 实例的 width / height 上（子图里再进 空Latent图像），顶掉 分辨率选择器 那两条。
