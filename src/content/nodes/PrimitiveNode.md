---
name_zh: 通用 Primitive
category: 工具与逻辑
first_level: L2
sources:
  - { badge: 官方, url: "https://github.com/circlestone-labs/Anima", note: "anima_comparison.json 用 COMBO 驱动 sampler_name" }
verified: 2026-12-12
inputs: []
params:
  - { name: type, default: "—", range: "INT / FLOAT / STRING / BOOLEAN / COMBO", desc: "值类型" }
  - { name: value, default: "—", range: "依类型", desc: "COMBO 时可选下拉项，如 er_sde" }
outputs:
  - { name: value, type: "同类型", desc: "接到下拉控件（如 sampler_name）" }
---

搜索框里显示为「Primitive」（分类 utilities / primitive）。放下时右边只有一个 `connect to widget input` 圆点，自己没有控件；拖到一个节点的下拉框上，它就变成那个下拉框。用来驱动 `sampler_name`、`scheduler` 这类下拉控件，官方 `anima_comparison.json` 就这么做。

2026-12-12 在 0.48.2 / 前端 1.61.16 上实测：现建节点接到 K采样器 的 采样器名称 上后，Primitive 长出 `sampler_name` 下拉（默认宽度截断显示成 `samp…`，可搜选项；保存工作流再重新打开时，这一栏标签会变为 `value`）和 生成后控制，输出圆点变成 COMBO；这同一个圆点可以再拖到第二个、第三个 K采样器 的 采样器名称 行上，三个一起驱动。它不能驱动 创建列表（02-01 核过，采样器扫描用的是 字符串 列表），核心的 字符串 节点也不能直接连 `sampler_name`（后端类型校验拒绝）。提交时它被前端内联进目标节点，后端不认这个节点。
