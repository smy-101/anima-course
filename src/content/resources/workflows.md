---
title: 工作流文件
kind: 模板
order: 3
sources:
  - badge: 社区
    note: "文件由本站脚本从出图用的工作流转成前端格式，自动布局，能加载、能跑；见 scripts/figures/to_workflow.py 的说明"
  - badge: 官方
    url: https://docs.comfy.org/zh
    note: 加载工作流的操作见 ComfyUI 官方文档
verified: 2026-11-28
---

每个级别出示例图的那条工作流，都转成了 ComfyUI 的工作流 JSON，可以下载后加载。**它们是出某一张对照图用的，不是课程要你从空白画布搭的那条完整管线**。连线、取值和对应课文一致，种子也是固定的。适合你搭完后对照，或者在它的基础上改。

## 怎么用

把 JSON 文件拖进 ComfyUI 画布，或者按 `Ctrl+O` 加载。节点位置是脚本按连线自动排成的几列，能加载、能跑，布局不追求好看。

下载前先对一下模型。十二条都用到官方的 `anima-base-v1.0`、`qwen_3_06b_base` 和 `qwen_image_vae`。有几条另外挂了 LoRA 或 LLLite 权重，见表里的“额外要有的文件”一列。缺的文件到[模型文件清单](/resources/model-files/)对照目录。

L3 的三条、L5、L6 带加载图像节点，要先在节点里选一张图。课程出图时用的是 L0 那条工作流出的图（`Anima/L0_00001_.png`，复制进输入目录）。换成你出的任何一张都能跑，画面和对照图不同是正常的。L6 还要一张遮罩图。课程用的那张是手涂的，不在下载里。在 `LoadImageMask` 节点里换成你自己涂的，涂法见下表 L6 那一课的路线 B 一节。

## 文件清单

下表一行一个文件，“出的是哪张图”一列写它在课程里对应的对照图。

| 文件 | 对应的课 | 出的是哪张图 | 额外要有的文件 | 节点数 |
| ------------ | ------------ | ------------ | ------------ | ------------ |
| [L0-minimal.json](/workflows/L0-minimal.json) | [L0 · 从空白画布搭出 9 个节点](/lessons/01-01-l0-minimal/) | 模板 A（纯标签）出的那一张 | 无 | 9 |
| [L1-turbo-switch.json](/workflows/L1-turbo-switch.json) | [L1 · 给管线加上开关和画幅选择](/lessons/01-02-l1-controllable/) | Turbo（8 步 / CFG 1）与 Full（30 步 / CFG 4）并排 | `anima-turbo-lora-v0.2` | 18 |
| [L2-sweeps.json](/workflows/L2-sweeps.json) | [L2 · 批量出对照图，把参数扫一遍](/lessons/02-01-l2-sweeps/) | CFG 3、3.5、4、4.5、5、6 的单行扫描，带标签（分支法：六个 K采样器 各接一个标签，是页尾「一维扫描」组里那张；课文正文用的是列表法） | 无 | 31 |
| [L2-list-sweeps.json](/workflows/L2-list-sweeps.json) | [L2 · 批量出对照图，把参数扫一遍](/lessons/02-01-l2-sweeps/) | 课文正文搭完的那张 L2（列表法，2026-12-15 按第 96 步的终态重导，和照课文一步步搭出来的一样）：cfg、标签、采样器 / 调度器 三个 创建列表 各接一处，steps 的列表按第 90 步拔掉、步数 是数字框 30，图像表格 出带字的拼图 | `anima-turbo-lora-v0.2`（L1 带着的开关那一支） | 48 |
| [L3-img2img.json](/workflows/L3-img2img.json) | [L3 · 用图生图把草稿修成成品](/lessons/03-01-l3-img2img/) | denoise 0.2、0.35、0.5、0.7、1.0 各一张（分支法：五个 K采样器 各一个 denoise，是页尾「denoise」组那五张；课文正文用的是列表法） | 一张底图 | 22 |
| [L3-list-img2img.json](/workflows/L3-list-img2img.json) | [L3 · 用图生图把草稿修成成品](/lessons/03-01-l3-img2img/) | 课文正文搭完的那张 L3（列表法）：五个 浮点数 接 创建列表 接 降噪，Aesthetic 接在 切换 的「为假时」上，第二个 K采样器 用 Positive E / Negative E 精修后交给 VAE解码；点「运行」出的是精修成品；从 L1 起照课文一步步搭就是这样 | `anima-turbo-lora-v0.2`（L1 带着的开关那一支）、`anima-aesthetic-v1.1`、输入目录里的一张 `L0_00001_.png` | 33 |
| [L3-lora-grid.json](/workflows/L3-lora-grid.json) | [L3 · 给管线挂上 LoRA](/lessons/03-02-l3-lora/) | 练习那张四宫格（两个列表按位置配对，带英文标签）：风格、角色两个 LoRA加载器 串在 切换 之后，各自的 模型强度 接一个 创建列表，绘制文字覆盖 写标签、图像表格 排两行两列；点「运行」出的是都不挂 / 只挂风格 / 只挂角色 / 都挂 四格；从 L3 起照课文一步步搭就是这样 | `anima-turbo-lora-v0.2`（L1 带着的开关那一支）、`anima-aesthetic-v1.1`、`anima-greg-rutkowski-style`、`Maya-A1_v1`、输入目录里的一张 `L0_00001_.png` | 55 |
| [L4-upscale.json](/workflows/L4-upscale.json) | [L4 · 放大三路线](/lessons/03-04-l4-upscale/) | 分支法的一条（三个 KSampler 串在一起，不是课文三条路线的做法；课文的 L4 从 03-03 存下的 T2T 起照步骤搭，没有单独的下载文件）：1024² 起稿，放大到 1536² 后二次采样，denoise 0.3、0.4、0.5 各一张；0.4 那张再放大到 2048² | 无 | 21 |
| [L5-lllite.json](/workflows/L5-lllite.json) | [L5 · 用 LLLite 控制结构](/lessons/04-01-l5-lllite/) | Canny 控制图、strength 1.0 的成图，以及 strength 0.8、1.0、1.2 的对照 | `anima-lllite-any-test-like-v2`，一张底图 | 32 |
| [L6-inpaint.json](/workflows/L6-inpaint.json) | [L6 · 重画一块，其余不动](/lessons/04-02-l6-inpaint/) | 路线 B 换表情的后一张 | `anima-lllite-inpainting-v2`，一张底图和它的遮罩 | 14 |
| [L7-custom-sampler.json](/workflows/L7-custom-sampler.json) | [L7 · 拆开采样器](/lessons/05-01-l7-custom-sampler/) | 基本引导器那一侧（cfg 1、30 步） | 无 | 13 |
| [L8-compare-grid.json](/workflows/L8-compare-grid.json) | [L8 · 让工作流替你做对比和重复](/lessons/05-03-l8-compare-loop/) | Base、Aesthetic、Turbo LoRA 三种模型各四个种子 | `anima-aesthetic-v1.1`、`anima-turbo-lora-v0.2` | 25 |

## 示例图原图

对照图的 PNG 原图都放在 GitHub Releases，打成一个 zip，约 100 MB：[下载示例图原图](https://github.com/smy-101/anima-course/releases/latest/download/anima-course-figures-originals.zip)。文件名就是图 id，如 `l0-seed-a.png`。界面截图不在包里，站内点开就是原尺寸。

每张 PNG 里都嵌着出它的那条工作流，把图拖回画布同样能还原，做法见[L0 · 从空白画布搭出 9 个节点](/lessons/01-01-l0-minimal/)。
