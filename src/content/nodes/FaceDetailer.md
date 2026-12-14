---
name_zh: 面部细节修复 (FaceDetailer)
category: 社区节点
first_level: L6
sources:
  - { badge: 社区, url: "https://github.com/ltdrdata/ComfyUI-Impact-Pack", note: "Impact Pack 9.4；界面名 面部细节修复，必填含 bbox_detector" }
  - { badge: 社区, url: "https://github.com/ltdrdata/ComfyUI-Impact-Subpack", note: "检测器节点在 Impact Subpack（只有 UltralyticsDetectorProvider 一个类）" }
verified: 2026-12-12
inputs:
  - { name: image, type: IMAGE, desc: "要修的整图" }
  - { name: model, type: MODEL, desc: "与 K采样器 相同（实例不露模型口时单独加 UNet加载器）" }
  - { name: clip, type: CLIP, desc: "与 K采样器 相同（单独加 加载CLIP）" }
  - { name: vae, type: VAE, desc: "与 K采样器 相同" }
  - { name: positive, type: CONDITIONING, desc: "写这张脸该有的样子，带上要保留的特征（如 amber eyes）" }
  - { name: negative, type: CONDITIONING, desc: "同 K采样器" }
  - { name: bbox_detector, type: BBOX_DETECTOR, desc: "接 UltralyticsDetectorProvider 的 BBOX_DETECTOR" }
params:
  - { name: guide_size, default: "512", range: "64 ~ 16384", desc: "检测框放大到多大再重绘" }
  - { name: seed, default: "0", range: "—", desc: "行上控制按钮默认 随机值，要固定就选 固定值" }
  - { name: steps, default: "20", range: "—", desc: "重绘步数" }
  - { name: cfg, default: "8", range: "—", desc: "与 K采样器 相同" }
  - { name: denoise, default: "0.5", range: "0 ~ 1", desc: "重绘强度。0.35 起步：再高容易换脸" }
  - { name: feather, default: "5", range: "像素", desc: "贴回时的羽化" }
  - { name: bbox_threshold, default: "0.5", range: "0 ~ 1", desc: "检测阈值，漏检就降" }
  - { name: noise_mask_feather, default: "20", range: "0 ~ 100", desc: "前端可选参数默认 20（触发 differential diffusion）；写 API 脚本省略它会走 Python 形参默认 0，结果和前端略有差别" }
outputs:
  - { name: image, type: IMAGE, desc: "贴回后的整图" }
  - { name: cropped_refined, type: IMAGE, desc: "单独的重绘小脸，接 预览图像 看效果" }
---

自动找脸：检测器框出脸，裁出来放大到 引导尺寸，重绘完贴回——内部就是裁剪法的自动化。检测模型（`face_yolov8m.pt`）由 [UltralyticsDetectorProvider](/nodes/UltralyticsDetectorProvider/) 加载（模型 / clip 要单独喂 加载器，实例不往外露）。提示词要带这张脸要保留的特征：`amber eyes` 不写，重画的眼睛就不一定是原来的颜色。在放大之前做；修完再走 L4。界面名和控件是中文（正面条件 / 负面条件 / bbox 检测器 / 引导尺寸 / 降噪 / 羽化）。
