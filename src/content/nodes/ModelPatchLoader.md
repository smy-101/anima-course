---
name_zh: 加载模型补丁
category: 加载器
first_level: L5
experimental: true
sources:
  - { badge: 源码, url: "https://github.com/comfyanonymous/ComfyUI/blob/master/comfy_extras/nodes_model_patch.py", note: "实验性；读取 model_patches 目录" }
  - { badge: 官方, url: "https://github.com/Comfy-Org/workflow_templates/blob/main/templates/image_anima_lllite_depth_control_to_image.json", note: "模板加载 anima-lllite-depth-1" }
verified: 2026-12-06
inputs: []
params:
  - { name: name, type: "COMBO", default: "anima-lllite-any-test-like-v2.safetensors（下拉第一项）", range: "model_patches 目录下的文件", desc: "界面名 名称。Anima LLLite 权重：any-test-like-v2 / depth-1 / lineart-1 / pose-1 / scribble-1 / inpainting-v2；节点带 BETA 角标，搜 `ModelPatchLoader` 只有这一条" }
outputs:
  - { name: MODEL_PATCH, type: MODEL_PATCH, desc: "界面名 模型补丁，接 应用 Anima LLLite 的 模型补丁" }
---

读取 模型补丁（Anima 的 LLLite 结构控制权重）。文件必须放 `ComfyUI/models/model_patches/`。放错目录时节点变成橙色、带“问题”角标，放好后按 `R`。

[L5](/lessons/04-01-l5-lllite/) 把它放在 Anima T2T 子图里 切换 的下面，先选 any-test-like-v2 配线稿，深度那一段换成 depth-1。权重清单与各自吃的控制图见那一课的总结。
