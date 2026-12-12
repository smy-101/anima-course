---
name_zh: 开始循环
category: 工具
first_level: L8
sources:
  - { badge: 源码, url: "https://github.com/comfyanonymous/ComfyUI/blob/master/comfy_extras/nodes_loop.py", note: "simple / For / List 三种模式；输出 iteration_index 等" }
verified: 2026-12-12
inputs:
  - { name: initial_iteration_value, type: "任意（可选）", required: false, desc: "第一轮的 current_iteration_value，如 Anima T2T 的 LATENT" }
  - { name: parent_iteration, type: "INT（可选）", required: false, desc: "嵌套循环时接外层的 iteration_index" }
params:
  - { name: mode, default: "simple", range: "simple / For / List", desc: "simple 按 num_iterations 重复；For 从 start_iteration_index 数到 max_iteration（不含）；List 对列表逐项" }
  - { name: "mode.num_iterations", default: "4", range: "整数", desc: "simple 模式的循环次数" }
  - { name: "mode.start_iteration_index", default: "0", range: "整数", desc: "For 模式的起点" }
  - { name: "mode.max_iteration", default: "4", range: "整数（不含）", desc: "For 模式的终点，不含" }
  - { name: "mode.step", default: "1", range: "整数", desc: "For 模式的步长" }
  - { name: cache_iterations, default: "false", range: "布尔", desc: "高级输入" }
outputs:
  - { name: iteration_index, type: INT, desc: "当前是第几轮（simple 从 0 起；For 从 start_iteration_index 起）" }
  - { name: is_first / is_last, type: BOOLEAN, desc: "是否首轮 / 末轮" }
  - { name: list_item, type: "任意", desc: "List 模式下当前项" }
  - { name: current_iteration_value, type: "任意", desc: "首轮 = initial_iteration_value，之后 = 结束循环 传回的 next_iteration_value" }
---

让一段节点循环 N 次：点运行时循环体被复制 N 份串起来。渐进放大（每轮 1.25× + denoise 0.35）是典型用法；两三轮的话直接手搭串联的 K采样器 更易读，轮数常变才用循环。

界面名 开始循环，参数与端口在 1.61.16 上全是英文。`mode` 是动态下拉：选 `simple` 时下面一栏 `num_iterations`；切到 `For` 后变成 `start_iteration_index` / `max_iteration` / `step` 三栏。For 不含上界：start 1、max 4、step 1 跑的是 1、2、3 三轮。要贴轮次时用 For 让编号从 1 起（simple 从 0 起，图上会是 Round 0）。`iteration_index` 是 INT，不能直接接 绘制文字覆盖 的 文字 口，要过 格式化文本。（2026-12-12 在 0.48.2 上实测。）
