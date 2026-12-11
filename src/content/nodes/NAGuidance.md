---
name_zh: 归一化注意力引导
category: 模型补丁
first_level: L7
experimental: true
sources:
  - { badge: 源码, url: "https://github.com/comfyanonymous/ComfyUI/blob/master/comfy_extras/nodes_nag.py", note: "nag_scale 5 / nag_alpha 0.5 / nag_tau 1.5；挂的是 attn1_output_patch，并关掉 cfg 1 只算一路的优化" }
  - { badge: 源码, url: "https://github.com/comfyanonymous/ComfyUI/blob/master/comfy/ldm/cosmos/predict2.py", note: "Anima 的图像 DiT 用这里的 MiniTrainDIT，Attention 只接 attn1_patch / attn2_patch，没有 attn1_output_patch" }
  - { badge: 源码, url: "https://github.com/comfyanonymous/ComfyUI/blob/master/comfy/samplers.py", note: "cfg 等于 1 时负向那一路不算；挂了 NAG 后两路都算" }
verified: 2026-12-11
inputs:
  - { name: model, type: MODEL, desc: "接模型线" }
params:
  - { name: nag_scale, default: "5.0", range: "0 ~ 50", desc: "引导强度；越大越远离负向" }
  - { name: nag_alpha, default: "0.5", range: "0 ~ 1", desc: "归一化注意力的混合系数；1 完全替换，0 无效" }
  - { name: nag_tau, default: "1.5", range: "1 ~ 10", desc: "阈值" }
outputs:
  - { name: MODEL, type: MODEL, desc: "打过补丁的模型" }
---

Normalized Attention Guidance：让负向“真正生效”又不烧图。它挂的是注意力层算完之后的一个补丁口（`attn1_output_patch`），在 Anima 上不起作用：Anima 的图像 DiT（cosmos predict2 的 `MiniTrainDIT`）没留这个口，挂上以后 scale 5 / 10 / 50 出的图和不挂逐像素相同，cfg 4 下耗时也不变（2026-12-11 在 ComfyUI 0.48.0 上实测）。它唯一做的事是关掉“cfg 1 时只算一路”的优化：cfg 1 下挂它，图基本不变、耗时翻倍（Base 30 步 15 秒变 28 秒）。界面上它是实验性节点，放下时带 BETA 角标，左边的输入口显示英文 model。核心已内置，不必再装社区节点 Anima-NAG；同一思路，在 Anima 上一样不起作用。
