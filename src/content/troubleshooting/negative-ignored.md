---
symptom: "负向不生效"
area: 参数
first: "确认不是 Turbo / CFG 1"
then: "确认之后仍不生效，用 NegPip（`(worst quality:-1)` 语法，社区节点包 ComfyUI-ppm）；NAG（[NAGuidance](/nodes/NAGuidance/)）在 Anima 上不起作用，见[L7 · 调 shift，叠引导补丁](/lessons/05-02-l7-shift-guidance/)"
dont: "堆更多负向"
sources:
  - { badge: 源码, url: https://github.com/comfyanonymous/ComfyUI/blob/master/comfy/samplers.py, note: "KSampler.set_steps" }
  - { badge: 社区, url: https://huggingface.co/circlestone-labs/Anima/discussions/165, note: "HF 讨论区 #165" }
  - { badge: 源码, url: https://github.com/comfyanonymous/ComfyUI/blob/master/comfy/ldm/cosmos/predict2.py, note: "Anima 的图像 DiT 用这里的 MiniTrainDIT，Attention 没接 attn1_output_patch，所以 NAG 不起作用" }
verified: 2026-11-24
---
CFG = 1 时结果等于有条件预测本身，负向完全不起作用。

Anima 上也别指望 NAG。它挂的补丁口 Anima 的 DiT 没有，挂上以后图不变，[05-02](/lessons/05-02-l7-shift-guidance/)用同种子的对照图核过。
