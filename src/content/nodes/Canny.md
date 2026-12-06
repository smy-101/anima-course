---
name_zh: Canny边缘检测
category: 预处理
first_level: L5
sources:
  - { badge: 源码, url: "https://github.com/comfyanonymous/ComfyUI/blob/master/comfy_extras/nodes_canny.py", note: "low/high threshold 范围" }
  - { badge: 官方, url: "https://github.com/Comfy-Org/workflow_templates/blob/main/templates/image_anima_lllite_any_control_to_image.json", note: "模板用 0.17 / 0.45，再取反" }
verified: 2026-12-06
inputs:
  - { name: image, type: IMAGE, desc: "原图" }
params:
  - { name: low_threshold, type: "FLOAT", default: "0.4（框里 0.40）", range: "0.01 ~ 0.99，步长 0.01", desc: "界面名 低阈值。官方 Anima 模板用 0.17（多留细节）" }
  - { name: high_threshold, type: "FLOAT", default: "0.8（框里 0.80）", range: "0.01 ~ 0.99，步长 0.01", desc: "界面名 高阈值。官方 Anima 模板用 0.45" }
outputs:
  - { name: IMAGE, type: IMAGE, desc: "边缘图：黑底白线" }
---

核心自带的边缘预处理器，界面名 Canny边缘检测（搜 `Canny` 第一条，后面两条是别的模型的 Canny 蓝图），分类 图像 / 滤镜。Anima 官方 “Any Control” 模板的用法：`Canny(0.17, 0.45) → 反转图像`，得到白底黑线，再配 `anima-lllite-any-test-like-v2`；[L5](/lessons/04-01-l5-lllite/) 照它做。两个阈值调大线少、调小线多（连噪点也算线）。

其它预处理器：深度用核心的 Image Depth Estimation (Depth Anything 3) 蓝图（在画布上双击弹出的搜索框的「蓝图」页签里，Subgraph Blueprints / Preprocessors；侧栏的节点库只列节点）；姿势、线稿、涂鸦在社区包 `comfyui_controlnet_aux`。
