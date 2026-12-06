---
name_zh: 渲染Depth Anything 3
category: 预处理
first_level: L5
sources:
  - { badge: 官方, url: "https://github.com/Comfy-Org/workflow_templates/blob/main/templates/image_anima_lllite_depth_control_to_image.json", note: "模板：depth / v2_style / 不裁天空" }
verified: 2026-12-06
inputs:
  - { name: output, type: DA3_OUTPUT, desc: "接 运行Depth Anything 3" }
params:
  - { name: output, default: "depth", range: "depth / depth_colored / sky_mask / confidence", desc: "模板输出 depth（深度图）；蓝图实例上显示为 output_type" }
  - { name: normalization, default: "v2_style", range: "v2_style / min_max / raw", desc: "归一化方式；v2_style = 白近黑远的 Depth Anything 风格，和 kohya 的 depth-1 权重对得上；蓝图实例上显示为 output_normalization" }
  - { name: apply_sky_clip, default: "false", range: "布尔", desc: "是否裁掉天空区域；模板不裁" }
outputs:
  - { name: IMAGE, type: IMAGE, desc: "深度图：白 = 近，黑 = 远。接 预览图像 看一眼，再进 应用 Anima LLLite" }
---

Depth Anything 3 蓝图的最后一步，输出可直接喂给 `anima-lllite-depth-1` 的深度图。先用 预览图像 确认“近白远黑”再往下走（[L5](/lessons/04-01-l5-lllite/) 第 63 步那张：人最白、花是灰的、天最黑）。
