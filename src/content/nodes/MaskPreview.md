---
name_zh: 预览遮罩
category: 遮罩
first_level: L6
sources:
  - { badge: 源码, url: "https://github.com/comfyanonymous/ComfyUI/blob/master/comfy_extras/nodes_mask.py", note: "输出节点，不落盘" }
verified: 2026-12-07
inputs:
  - { name: mask, type: MASK, desc: "界面上叫 遮罩；任意遮罩" }
params: []
outputs:
  - { name: mask, type: MASK, desc: "原样透传（界面名 mask），便于串在链路中间观察" }
---

搜索 `MaskPreview` 第一条（后面是 Impact Pack 的 SEGS 预览、SAM3 跟踪预览），140 × 26 的小节点：左边 遮罩 圆点，右边 mask 圆点。输出节点：运行以后直接显示遮罩长什么样（白 = 生效），节点跟着长高；预览的临时文件 `ComfyUI_temp_*` 在 `output\` 根下、跑完服务端就删。重绘前先看一眼——遮罩范围错了，后面调什么都没用。
