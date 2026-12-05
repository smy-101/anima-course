---
name_zh: Ultimate SD Upscale
category: 社区节点
first_level: L4
sources:
  - { badge: 源码, url: "https://github.com/ssitu/ComfyUI_UltimateSDUpscale", note: "ssitu；Manager 搜 comfyui_ultimatesdupscale。2026-12-05 按本机装的版本（/object_info）核过输入、参数与默认值" }
  - { badge: 社区, note: "参数区间来自节点说明与社区经验，以自己固定种子对照为准" }
verified: 2026-12-05
inputs:
  - { name: image, type: IMAGE, desc: "接 Anima T2T 的 图像（1024² 底图）" }
  - { name: model, type: MODEL, desc: "接 UNet加载器 / LoRA 链末端" }
  - { name: positive, type: CONDITIONING, desc: "整图提示词" }
  - { name: negative, type: CONDITIONING, desc: "整图负向" }
  - { name: vae, type: VAE, desc: "接 加载VAE" }
  - { name: upscale_model, type: UPSCALE_MODEL, desc: "接 加载放大模型（动漫向 4x）" }
params:
  - { name: upscale_by, default: "2", range: "0.05 ~ 4", desc: "目标倍率。1024² → 2048² 用 2；要 4K 填 4" }
  - { name: seed, default: "0", range: "随机值 / 固定值", desc: "每块图生图的种子；对照时设固定值，03-05 起点 42" }
  - { name: steps, default: "20", range: "1 ~ 10000", desc: "每块的步数；03-05 起点 20" }
  - { name: cfg, default: "8.0", range: "0 ~ 100", desc: "每块的 cfg；Anima 比 SD 系低，03-05 起点 4" }
  - { name: sampler_name / scheduler, default: "euler / simple", range: "同 K采样器", desc: "每块的采样器与调度器" }
  - { name: denoise, default: "0.2", range: "0 ~ 1", desc: "每块重绘强度；03-05 起点 0.35，过高会改细节" }
  - { name: mode_type, default: "Linear", range: "Linear / Chess / None", desc: "切块顺序。Chess 棋盘错位让相邻块不同时处理，接缝更隐蔽；03-05 起点 Chess" }
  - { name: tile_width / tile_height, default: "512", range: "64 ~ 8192，步长 8", desc: "每块尺寸，取模型舒适区（Anima 约 1 MP）。03-05 起点 1024：2048² 上是 2 × 2 四块，每块 20 步约 20 s" }
  - { name: mask_blur, default: "8", range: "0 ~ 64", desc: "块边缘羽化" }
  - { name: tile_padding, default: "32", range: "0 ~ 8192，步长 8", desc: "块与块的重叠；接缝明显就加到 64" }
  - { name: seam_fix_mode, default: "None", range: "None / Band Pass / Half Tile / Half Tile + Intersections", desc: "二次接缝修复，接缝压不住再开；seam_fix_denoise 1 / seam_fix_width 64 / seam_fix_mask_blur 8 / seam_fix_padding 16 跟着它用" }
  - { name: force_uniform_tiles, default: "true", range: "布尔", desc: "强制所有块一样大，边角的小块也按设定尺寸处理；关了可能出风格差" }
  - { name: tiled_decode, default: "false", range: "布尔", desc: "块解码时分块，显存不够才开" }
  - { name: batch_size, default: "1", range: "1 ~ 4096", desc: "一次处理几块。调大省时间、更吃显存，结果和一块一块跑的不一样" }
outputs:
  - { name: IMAGE, type: IMAGE, desc: "拼回后的整图" }
---

分块放大（Tiled）的标准节点：把“放大模型 → 切块 → 每块 img2img → 拼回 → 接缝修复”打包成一个节点。要 2K / 4K 时的正路，突破“单段 ≤ 1.5×”的上限。中文界面里它没汉化，节点名和控件名都是英文（image / model / positive / negative / vae / upscale_model，upscale_by … batch_size），二十来栏全部露着，没有「显示高级输入」。
