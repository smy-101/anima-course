---
name_zh: 基本引导器
category: 采样
first_level: L7
sources:
  - { badge: 源码, url: "https://github.com/comfyanonymous/ComfyUI/blob/master/comfy_extras/nodes_custom_sampler.py", note: "只有一路 conditioning，等效 CFG 1" }
verified: 2026-12-10
inputs:
  - { name: model, type: MODEL, desc: "接模型线" }
  - { name: conditioning, type: CONDITIONING, desc: "只接正向；负向不起作用" }
params: []
outputs:
  - { name: GUIDER, type: GUIDER, desc: "接 自定义采样器（高级） 的 guider" }
---

只喂正向那一路条件，等效 cfg 1。拆开不省时间——K采样器 在 cfg 1 时本来就只算一路（samplers.py 的 cfg 1 优化）。要负向、或模型线上挂了 NAGuidance 时用 CFG引导器。
