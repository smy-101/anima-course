---
name_zh: 调整图像/掩码大小
category: 图像
first_level: L3
sources:
  - { badge: 源码, url: "https://github.com/comfyanonymous/ComfyUI/blob/master/comfy_extras/nodes_post_processing.py", note: "ResizeImageMaskNode：resize_type 九种模式，下拉选项是英文" }
  - { badge: 官方, url: "https://github.com/Comfy-Org/workflow_templates/blob/main/templates/image_anima_lllite_depth_control_to_image.json", note: "模板用 scale total pixels / 1 MP / lanczos" }
verified: 2026-12-12
inputs:
  - { name: input, type: "IMAGE / MASK", desc: "图像或遮罩都行" }
params:
  - { name: resize_type, default: "scale dimensions", range: "scale dimensions / scale by multiplier / scale longer dimension / scale shorter dimension / scale width / scale height / scale total pixels / match size / scale to multiple（下拉显示英文）", desc: "放大用 scale total pixels（选完多出 megapixels 一行），缩回用 scale dimensions" }
  - { name: megapixels, default: "1.0", range: "0.01 ~ 16", desc: "按总像素模式的目标（界面标签就是英文 megapixels）；以 1024×1024 为 1 计，1536×1536 填 2.25（别填 2.36，会出 1573×1573 非 16 倍数）" }
  - { name: multiplier, default: "1.0", range: "0.01 ~ 8", desc: "按倍率模式的倍率" }
  - { name: crop, default: "center", range: "disabled / center", desc: "比例不一致时：disabled 拉伸，center 裁剪" }
  - { name: scale_method, default: "area", range: "nearest-exact / bilinear / area / bicubic / lanczos", desc: "官方建议：缩小用 area，放大用 lanczos；330×300 放大到 1 MP 实测 1074×976（接 VAE编码 后宽收成 8 的倍数 1072×976）" }
outputs:
  - { name: resized, type: "同输入", desc: "缩放后的图像或遮罩（0.48.2 界面名 已调整大小）" }
---

新版的统一缩放节点，一个顶过去好几个（缩放图像 / 缩放图像（比例）/ 缩放图像（像素）/ 匹配尺寸）。

三类用法：① 图生图前把输入缩到模型舒适区（约 1 MP）；② 放大路线 C 里把放大模型的结果缩到目标总像素；③ “匹配另一张图”解决尺寸不匹配报错。
