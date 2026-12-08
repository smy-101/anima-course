---
name_zh: Detailer (SEGS)
category: 社区节点
first_level: L6
sources:
  - { badge: 社区, url: "https://github.com/ltdrdata/ComfyUI-Impact-Pack", note: "Impact Pack 9.4；界面名就是 Detailer (SEGS)，必填 segs" }
verified: 2026-12-08
inputs:
  - { name: image, type: IMAGE, desc: "整图" }
  - { name: segs, type: SEGS, desc: "接 BboxDetectorSEGS 的输出" }
  - { name: model, type: MODEL, desc: "与 K采样器 相同（实例不露模型口时单独加 UNet加载器）" }
  - { name: clip, type: CLIP, desc: "与 K采样器 相同（单独加 加载CLIP）" }
  - { name: vae, type: VAE, desc: "与 K采样器 相同" }
  - { name: positive, type: CONDITIONING, desc: "只写这些块该有的样子" }
  - { name: negative, type: CONDITIONING, desc: "同 K采样器" }
params:
  - { name: guide_size, default: "512", range: "64 ~ 16384", desc: "裁剪块放大到多大再重绘" }
  - { name: seed, default: "0", range: "—", desc: "重绘种子；行上控制按钮默认 随机值，要固定就选 固定值" }
  - { name: steps, default: "20", range: "—", desc: "重绘步数" }
  - { name: cfg, default: "8", range: "—", desc: "与 K采样器 相同" }
  - { name: denoise, default: "0.5", range: "0 ~ 1", desc: "重绘强度。修手 0.4 上下：再高容易不像原来的手" }
  - { name: feather, default: "5", range: "像素", desc: "贴回时的羽化" }
outputs:
  - { name: IMAGE, type: IMAGE, desc: "贴回后的整图。没有 cropped_refined 输出，要看单张用 Detailer 调试 (SEGS)" }
---

把 SEGS 里的每一块逐个“裁出来、放大到 引导尺寸、重绘、贴回”。`HandDetailer` 这个类在 Impact Pack 9.4 里不存在，修手用 [UltralyticsDetectorProvider](/nodes/UltralyticsDetectorProvider/)（`hand_yolov8s.pt`）→ [BboxDetectorSEGS](/nodes/BboxDetectorSEGS/) → 本节点拼出 FaceDetailer 的同一条链，提示词只写这些块该有的样子（如 `detailed hands, own hands together`）。在放大之前做。
