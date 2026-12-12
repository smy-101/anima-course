---
name_zh: 结束循环
category: 工具
first_level: L8
sources:
  - { badge: 源码, url: "https://github.com/comfyanonymous/ComfyUI/blob/master/comfy_extras/nodes_loop.py", note: "output_value / next_iteration_value / accumulate" }
  - { badge: 源码, url: "https://github.com/comfyanonymous/ComfyUI/blob/master/comfy_execution/validation.py", note: "loop_escape：循环体内的输出节点必须经 EndLoop 传出" }
verified: 2026-12-12
inputs:
  - { name: output_value, type: "任意（可选）", required: false, desc: "这一轮要带出循环的结果，如贴好字的图" }
  - { name: next_iteration_value, type: "任意（可选）", required: false, desc: "传回 开始循环 作为下一轮的 current_iteration_value，如放大并重画过的 LATENT" }
  - { name: terminations, type: "任意（可增长，可选）", required: false, desc: "每轮都必须执行一次的输出节点（如预览），值不返回" }
params:
  - { name: accumulate, default: "false", range: "布尔", desc: "true = 返回每一轮的 output_value（一批）；false = 只返回最后一轮" }
outputs:
  - { name: outputs, type: "任意（列表）", desc: "最终结果；接 保存图像、图像表格、VAE解码" }
---

循环的出口。`output_value` 和 `next_iteration_value` 是两个独立的模板，类型可以不同：渐进放大里 `next_iteration_value` 传 LATENT 给下一轮，`output_value` 传解码贴字后的 IMAGE 出来；也可以两个都接循环体内 K采样器 的 LATENT，在循环外解码。

三条规则（2026-12-12 在 0.48.2 上实测）：循环体内不能直接接 保存图像 这类输出节点绕开它，点运行会报 `loop_escape: Loop body is not closed`，要每轮出图就经 `accumulate` 开着的 `outputs` 传到循环外；`accumulate` 关着只出最后 1 张，开着出全部各轮（各轮尺寸不同也能直接进 保存图像 和 图像表格）；开着的 `outputs` 是列表，可以同时接好几个下游。界面名 结束循环，参数与端口在 1.61.16 上全是英文。
