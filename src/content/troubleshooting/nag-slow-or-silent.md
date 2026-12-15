---
symptom: "挂 NAG 后速度掉一半 / 没效果"
area: 参数
first: "没效果是正常的：NAG 在 Anima 上不起作用，要用负向换 NegPip（社区节点包 ComfyUI-ppm）"
then: "速度掉一半只在 cfg 1 下发生：它关掉了“cfg 1 只算一路”的优化。图不变，删掉就恢复"
dont: "同时叠 APG / TCFG 等多个补丁"
sources:
  - { badge: 源码, url: "https://github.com/comfyanonymous/ComfyUI/blob/master/comfy_extras/nodes_custom_sampler.py", note: "NAG 关闭 CFG 1 优化，改成正负两路都算" }
  - { badge: 源码, url: "https://github.com/comfyanonymous/ComfyUI/blob/master/comfy/ldm/cosmos/predict2.py", note: "Anima 的图像 DiT 用这里的 MiniTrainDIT，Attention 没接 attn1_output_patch" }
verified: 2026-12-15
---
NAG 需要批里同时有正负两路。在 Anima 上它挂的补丁口不存在，挂与不挂出图逐像素相同；[05-02](/lessons/05-02-l7-shift-guidance/)用同种子的对照图核过。
