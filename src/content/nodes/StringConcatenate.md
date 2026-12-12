---
name_zh: 连接
category: 工具
first_level: L8
sources:
  - { badge: 源码, url: "https://github.com/comfyanonymous/ComfyUI/blob/master/comfy_extras/nodes_string.py", note: "参数" }
verified: 2026-12-12
inputs:
  - { name: string_a, type: STRING, desc: "前半（界面名 字符串A）" }
  - { name: string_b, type: STRING, desc: "后半（界面名 字符串B）" }
params:
  - { name: delimiter, default: "", range: "字符串", desc: "中间夹的分隔符（界面名 分隔符）" }
outputs:
  - { name: STRING, type: STRING, desc: "拼好的字符串，接 CLIP文本编码 的 text 或 保存图像 的 文件名前缀" }
---

界面名 连接。把两段字符串拼起来，中间可以夹一个分隔符。用处是把提示词前缀与正文拼起来：`字符串（多行）` 存前缀 → 连接 → 接 CLIP文本编码 的 text，改一处全图生效；或者拼文件名的各段，接 保存图像 的 文件名前缀（2026-12-12 在 0.48.2 上实测能分目录）。

只想让文件名带上参数时，05-03 用的 `%节点名.参数%` 变量就够，用不到它；要拼好几段、或者要拼的不是节点参数时才拿它。
