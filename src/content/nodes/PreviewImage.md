---
name_zh: 预览图像
category: 图像
first_level: L2
sources:
  - { badge: 源码, url: https://github.com/comfyanonymous/ComfyUI/blob/master/nodes.py, note: 输出节点 }
verified: 2026-12-06
inputs:
  - { name: images, type: IMAGE, desc: "要预览的图（界面名 图像）" }
params: []
outputs:
  - { name: images, type: IMAGE, desc: "和输入相同的图原样出去（0.47.3 的 /object_info 有这一个输出，界面上右边有一个 images 圆点）" }
---

输出节点：只在节点里显示，不写入输出目录（临时文件 `ComfyUI_temp_*` 放在 `output/` 根下，服务端一会儿自己删）。调试用——比如先看控制图长什么样、遮罩涂得对不对；[L5](/lessons/04-01-l5-lllite/) 用它看线稿和深度图。0.47.3 起右边有一个 images 输出圆点，图原样出去，可以接着往下接。搜 `PreviewImage` 第一条是它，第二条 预览遮罩，第三条起是 Impact Pack 的 图像发送器。
