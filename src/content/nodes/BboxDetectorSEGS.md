---
name_zh: BBOX 检测器 (SEGS)
category: 社区节点
first_level: L6
sources:
  - { badge: 社区, url: "https://github.com/ltdrdata/ComfyUI-Impact-Pack", note: "Impact Pack 9.4；界面名就是 BBOX 检测器 (SEGS)" }
verified: 2026-12-08
inputs:
  - { name: bbox_detector, type: BBOX_DETECTOR, desc: "接 UltralyticsDetectorProvider 的 BBOX_DETECTOR" }
  - { name: image, type: IMAGE, desc: "要检测的图（必接；漏接时服务端静默跳过，保存图像 不出图）" }
params:
  - { name: threshold, default: "0.5", range: "0 ~ 1", desc: "检测置信度阈值，漏检就降" }
  - { name: dilation, default: "10", range: "像素", desc: "检测框往外扩多少" }
  - { name: crop_factor, default: "3", range: "1 ~ 10", desc: "裁剪块相对检测框放大的倍数（余量）" }
  - { name: drop_size, default: "10", range: "像素", desc: "小于这个尺寸的检测丢弃" }
  - { name: labels, default: "all", range: "文本", desc: "只保留指定标签的检测。保持 all：改成别的词会把检出全过滤掉，SEGS 为空" }
outputs:
  - { name: SEGS, type: SEGS, desc: "带位置和遮罩的裁剪块列表，接 DetailerForEach 的 segs" }
---

把检测器框出来的东西变成 SEGS（带位置和遮罩的裁剪块），给 [DetailerForEach](/nodes/DetailerForEach/) 逐块重绘。检测器用 [UltralyticsDetectorProvider](/nodes/UltralyticsDetectorProvider/) 加载（手用 `hand_yolov8s.pt`）。`HandDetailer` 这个类在 Impact Pack 9.4 里不存在，修手用「检测器 + 本节点 + DetailerForEach」三个节点拼出 FaceDetailer 的同一条链。
