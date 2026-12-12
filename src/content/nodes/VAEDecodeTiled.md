---
name_zh: VAE解码（分块）
category: Latent
first_level: L4
sources:
  - { badge: 源码, url: "https://github.com/comfyanonymous/ComfyUI/blob/master/nodes.py", note: "tile_size / overlap 范围；2026-12-05 按本机 ComfyUI 0.47.3 核过四个参数都标为 advanced" }
verified: 2026-12-12
inputs:
  - { name: samples, type: LATENT, desc: "接 K采样器 的 LATENT" }
  - { name: vae, type: VAE, desc: "接 加载VAE" }
params:
  - { name: tile_size, default: "512", range: "64 ~ 4096，步长 32", desc: "每块大小（界面上叫 分块尺寸，在「显示高级输入」里）" }
  - { name: overlap, default: "64", range: "0 ~ 4096，步长 32", desc: "相邻块重叠，减少接缝（界面上叫 重叠，在「显示高级输入」里）" }
  - { name: temporal_size, default: "64", range: "8 ~ 4096，步长 4", desc: "时间尺寸：一次解码几帧，只对视频 VAE 起作用，图像不动（在「显示高级输入」里）" }
  - { name: temporal_overlap, default: "8", range: "4 ~ 4096，步长 4", desc: "时间重叠：相邻两批帧的重叠，只对视频 VAE 起作用（在「显示高级输入」里）" }
outputs:
  - { name: IMAGE, type: IMAGE, desc: "解码后的像素图；与整图解码有细微差别" }
---

把 Latent 切成小块解码再拼起来，省显存。16 GB 显存整图解码 2048² 不会爆，日常保持 VAE解码；03-05 用它是因为课文展示的 2048² 就是它出的，用它出来的图才和课文那张逐字节一样（整图 VAE解码 看着一样、像素有细微差别）。四个参数藏在「显示高级输入」里。
