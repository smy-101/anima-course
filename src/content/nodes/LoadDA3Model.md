---
name_zh: 加载Depth Anything 3
category: 预处理
first_level: L5
sources:
  - { badge: 官方, url: "https://github.com/Comfy-Org/workflow_templates/blob/main/templates/image_anima_lllite_depth_control_to_image.json", note: '“Image Depth Estimation (Depth Anything 3)” 蓝图内部节点' }
verified: 2026-12-06
inputs: []
params:
  - { name: model_name, default: "depth_anything_3_mono_large.safetensors", range: "geometry_estimation 目录下的文件", desc: "depth_anything_3_mono_large.safetensors（1.24 GB，Comfy-Org/Depth-Anything-3）放 models/geometry_estimation/，本机 11-27 就有" }
  - { name: weight_dtype, default: "default", range: "default / fp16 / bf16 / fp32", desc: "权重精度，保持默认" }
outputs:
  - { name: DA3_MODEL, type: 专用, desc: "接 运行Depth Anything 3" }
---

“Image Depth Estimation (Depth Anything 3)” 官方蓝图里的加载节点，核心节点（0.47.3，不是插件；节点库里它叫 加载Depth Anything 3）。日常直接把整个蓝图加进画布（画布上双击的搜索框 → 「蓝图」页签 → 搜 `Depth Anything`，带 3 搜不到；分组 Subgraph Blueprints / Preprocessors / Depth），不必单独添加；[L5](/lessons/04-01-l5-lllite/) 就这么做，模型加载 + 推理 1024² 约 0.4 s。
