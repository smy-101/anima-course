---
name_zh: 外补画板
category: 图像
first_level: L6
sources:
  - { badge: 源码, url: "https://github.com/comfyanonymous/ComfyUI/blob/master/nodes.py", note: "输出补边后的 IMAGE 与新区域的 MASK；新区域为 0.5 灰，feathering 只羽化 MASK" }
verified: 2026-12-08
inputs:
  - { name: image, type: IMAGE, desc: "原图" }
params:
  - { name: "left / top / right / bottom", default: "0", range: "像素", desc: "各方向补多少像素。补边后的总尺寸控制在约 1 MP" }
  - { name: feathering, default: "40", range: "0 ~ 16384", desc: "新旧区域的过渡宽度；有硬边时加大。折在「显示高级输入」里" }
outputs:
  - { name: IMAGE, type: IMAGE, desc: "补边后的图（新区域为 0.5 灰），作重绘的 image" }
  - { name: MASK, type: MASK, desc: "白 = 新补的区域，作重绘的 mask（第二个输出圆点）" }
---

扩图（Outpaint）的第一步。补边后的图和新区域的遮罩分别接重绘的 image 与 mask（扩图画布的接法见课程 [扩画布，自动修脸和手](/lessons/04-03-l6-outpaint/)）。提示词要描述整张画面，不只是新区域——新区域从灰底起稿，靠整图提示词长出内容。
