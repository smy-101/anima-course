---
name_zh: 运行Depth Anything 3
category: 预处理
first_level: L5
sources:
  - { badge: 官方, url: "https://github.com/Comfy-Org/workflow_templates/blob/main/templates/image_anima_lllite_depth_control_to_image.json", note: "模板：分辨率 504、upper_bound_resize、mono" }
verified: 2026-12-06
inputs:
  - { name: model, type: DA3_MODEL, desc: "接 加载Depth Anything 3" }
  - { name: image, type: IMAGE, desc: "原图（先缩到约 1 MP）" }
params:
  - { name: resolution, default: "504", range: "140 ~ 2520，步长 14", desc: "推理分辨率，起点值 504" }
  - { name: resize_method, default: "upper_bound_resize", range: "upper_bound_resize / lower_bound_resize", desc: "模板用 upper_bound_resize" }
  - { name: mode, default: "mono", range: "mono / multiview", desc: "模板用 mono（单目深度）" }
outputs:
  - { name: DA3_OUTPUT, type: 专用, desc: "接 渲染Depth Anything 3" }
---

Depth Anything 3 蓝图的推理节点（核心节点，不是插件）。官方模板里输入先经 调整图像/掩码大小 缩到 1 MP 再进来；1024² 的底图上缩不缩像素相同，[L5](/lessons/04-01-l5-lllite/) 不加那一步。
