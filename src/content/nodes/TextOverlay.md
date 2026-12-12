---
name_zh: 绘制文字覆盖
category: 图像
first_level: L2
sources:
  - { badge: 源码, url: "https://github.com/comfyanonymous/ComfyUI/blob/master/comfy_extras/nodes_text_overlay.py", note: "参数" }
verified: 2026-12-12
inputs:
  - { name: images, type: IMAGE, desc: "要写字的图（支持批次）" }
  - { name: text, type: STRING, desc: "文字" }
params:
  - { name: font_size, default: "5", range: "图高的百分比", desc: "字号（界面名 字体大小）" }
  - { name: color, default: "#ffffff", range: "颜色", desc: "字色" }
  - { name: position, default: "top", range: "top / bottom", desc: "位置" }
  - { name: align, default: "left", range: "left / center / right", desc: "对齐" }
  - { name: outline, default: "true", range: "布尔", desc: "描边（浅底深字时开）" }
outputs:
  - { name: images, type: IMAGE, desc: "带字的原尺寸图" }
---

界面名 绘制文字覆盖。在图上写字，给对照图标参数值。列表法里每个分支拿到的文字相同，所以要标注时复制 K采样器 分支，每支各接一个文字叠加。

两点实测（2026-12-12，0.48.2 / 前端 1.61.16）：它不认汉字，标签要写英文（03-02 结票时留的账）；`text` 口只吃 STRING，整数（如 开始循环 的 `iteration_index`）要先过 格式化文本 才能接上。字体大小 填 5.5 精确生效，不会被步长截断。
