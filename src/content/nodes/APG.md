---
name_zh: 自适应投影引导
category: 模型补丁
first_level: L7
sources:
  - { badge: 源码, url: "https://github.com/comfyanonymous/ComfyUI/blob/master/comfy_extras/nodes_apg.py", note: "eta / norm_threshold / momentum 的默认与范围，三个都是高级输入；pre_cfg_function 在 cfg 1 下直接返回" }
verified: 2026-12-11
inputs:
  - { name: model, type: MODEL, desc: "接模型线" }
params:
  - { name: eta, default: "1.0", range: "-10 ~ 10", desc: "平行引导向量的缩放；1 = 默认 CFG 行为。界面行名 eta，折在「显示高级输入」里" }
  - { name: norm_threshold, default: "5.0", range: "0 ~ 50", desc: "引导向量归一化阈值；0 = 关闭。界面行名 向量归一化" }
  - { name: momentum, default: "0.0", range: "-5 ~ 1", desc: "引导的滑动平均；0 = 关闭。界面行名 动量" }
outputs:
  - { name: MODEL, type: MODEL, desc: "打过补丁的模型" }
---

投影式引导，降低高 CFG 下的过饱和。节点放下来只有模型进、模型出两个口，三个参数折在「显示高级输入」里，默认值就够。Anima 上实测（2026-12-11，ComfyUI 0.48.0）：cfg 12 不挂时脸上一块块橙红高光、领结深得发黑，挂上后颜色回到 cfg 4 那样自然，耗时不变（各 27 秒）；cfg 1 下它是空操作，挂不挂图逐像素相同。Anima 上没有专项数据，逐个 `Ctrl+B` 对照。
