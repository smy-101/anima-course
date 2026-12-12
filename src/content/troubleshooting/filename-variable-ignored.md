---
symptom: "保存前缀里的 %变量% 没生效"
area: 工作流
first: "核对是不是写了中文控件名或节点在子图里；画布有多个同类节点时要改短标题"
then: "给目标节点改一个唯一的短标题（如 ks），参数名写英文真名，如 %ks.denoise%"
dont: "用中文标题带空格，或在纯 API 提交里依赖前端变量"
sources:
  - { badge: 源码, url: "https://github.com/comfyanonymous/ComfyUI/blob/master/nodes.py", note: "SaveImage.filename_prefix 的变量语法；最后一段是文件名开头，分目录要在它前面再写一段（2026-11-28 在 ComfyUI 0.46.4 上实测）" }
  - { badge: 源码, url: "https://github.com/Comfy-Org/ComfyUI_frontend", note: "前端 1.61.16 applyTextReplacements 先按英文类名匹配、找不到再按节点标题，且只查顶层画布（2026-12-12 实测）" }
verified: 2026-12-12
---
前端在提交前替换 `%节点名.参数%`，先按英文类名匹配、找不到才按节点标题，命中多个取第一个，且只查顶层画布。画布上有多个同类节点时要改唯一短标题（如 `ks`）；参数名要写英文真名（`denoise`、`scale_by`）。更复杂的拼法用 格式化文本。

要按参数分目录，在变量后面再写一段，如 `Anima/L4_hires_d%KSampler.denoise%_s%LatentUpscaleBy.scale_by%/img`。前缀的最后一段是文件名开头，前面每一段才是一个目录。只在末尾加斜杠不算，最后一段不能省。见 [L8](/lessons/05-03-l8-compare-loop/)。
