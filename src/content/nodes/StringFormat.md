---
name_zh: 格式化文本
category: 工具
first_level: L8
sources:
  - { badge: 源码, url: "https://github.com/comfyanonymous/ComfyUI/blob/master/comfy_extras/nodes_string.py", note: "Python format 语法；values 自动增长" }
verified: 2026-12-12
inputs:
  - { name: values, type: "任意（自动增长 a, b, c…）", desc: "要代入的值；放下时就有一个空口 a，接满一个多一个" }
params:
  - { name: f_string, default: "{a}", range: "Python 格式字符串", desc: "如 Anima/L4_d{a}_s{b}；05-03 循环里写 Round {a}" }
outputs:
  - { name: STRING, type: STRING, desc: "格式化结果，可接 绘制文字覆盖 的 文字 或 保存图像 的 文件名前缀" }
---

界面名 格式化文本。同 Python 的 `format`：`f_string` 里的 `{a}` 换成接在 a 口上的值。把倍率、denoise 等数值代进文件名模板：`Anima/L4_hires_d{a}_s{b}`，a 接 K采样器.denoise、b 接 缩放Latent（比例）.scale_by。

整数不能直接接到 绘制文字覆盖 的 文字 口上（INT 不是 STRING），要过这个节点变成字符串。05-03 的渐进放大循环用它把 开始循环 的 `iteration_index` 变成 `Round 1` / `Round 2` / `Round 3` 贴在图上。输出也可以直接连 保存图像 的 文件名前缀 来分目录（2026-12-12 在 0.48.2 上实测）。
