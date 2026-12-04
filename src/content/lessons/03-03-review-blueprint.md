---
title: 把管线收成子图，发布蓝图 v1
stage: 3
order: 3
summary: "学完你能把 L1 收成一个带基线便签的子图 Anima T2T，发布到节点库，再从蓝图起一张新工作流。"
levels: [L1, L2, L3]
days: [7]
promptTrack: false
prerequisites:
  - 03-02-l3-lora
nodes:
  - MarkdownNote
  - ResolutionSelector
  - SaveImage
tags: []
deliverable: "发布到节点库的自制子图 Anima T2T（带基线便签），即“蓝图 v1”；从它出的一张成品和一张试稿。"
acceptance:
  - 在 L1 上另存出 L1_subgraph，L1 没被改动
  - L1 的 17 个节点收成了子图 Anima T2T，对外露出正负提示词、宽高、种子、Turbo 开关、三个模型名和 Turbo LoRA 名
  - 子图旁边有一张 Markdown 便签，写着参数基线、四条纪律和文件放哪
  - 子图已发布到节点库（子图蓝图 › 我的蓝图 › User）
  - 新建空白工作流 T2T，从蓝图出了一张和 01-01 一样的图；拨开关出了一张 Turbo 试稿
  - 对着实验记录本说得出自己当前的默认组合
figures:
  - id: t2t-open-l1
    src: ../../assets/figures/t2t-open-l1.webp
    caption: "整幅画布：从侧栏「工作流」打开的 L1，19 个节点，标签页叫 L1；最左边的 分辨率选择器 被「工作流」面板压着，UNet加载器、加载CLIP、加载VAE 那一列只露出右半截"
  - id: t2t-tab-l1subgraph
    src: ../../assets/figures/t2t-tab-l1subgraph.webp
    caption: "顶栏和侧栏「工作流」面板：多出一个叫 L1_subgraph 的标签页（框出），L1 的标签页还在；面板列表里 L1（蓝框）和 L1_subgraph（绿框）都在"
  - id: t2t-sidebar-closed
    src: ../../assets/figures/t2t-sidebar-closed.webp
    caption: "整幅画布：左侧「工作流」面板已收起，画布从窗口左缘开始，UNet加载器、加载CLIP、加载VAE 那一列整个露出来"
  - id: t2t-fit-view
    src: ../../assets/figures/t2t-fit-view.webp
    caption: "整幅画布：点「适应视图」之后，19 个节点缩到画布的上下范围里（右下角缩放 42%）；保存图像（框出）还在右侧面板后面，只露出左边一条"
  - id: t2t-canvas-shifted
    src: ../../assets/figures/t2t-canvas-shifted.webp
    caption: "整幅画布：画布往左拖过之后，保存图像（框出）露在右侧面板左边；19 个节点都在可见区里"
  - id: t2t-select-all
    src: ../../assets/figures/t2t-select-all.webp
    caption: "按 Ctrl+A 之后：19 个节点都带白边，外面围着一个虚线框；右侧面板标题「选中了 19 个节点」；虚线框上方浮出选区工具栏（框出），从左到右 删除 / 颜色 / 排列 / 框选节点 / 将选区转换为子图 / 忽略 / 执行到选定输出 / 更多"
  - id: t2t-shift-resolution
    src: ../../assets/figures/t2t-shift-resolution.webp
    caption: "按住 Shift 点 分辨率选择器 的标题栏之后：它的白边没了，虚线框缩到其余节点外面；右侧面板「选中了 18 个节点」"
  - id: t2t-shift-save
    src: ../../assets/figures/t2t-shift-save.webp
    caption: "再按住 Shift 点 保存图像 的标题栏之后：保存图像 也没有白边，虚线框里是 17 个节点；右侧面板「选中了 17 个节点」"
  - id: t2t-converted
    src: ../../assets/figures/t2t-converted.webp
    caption: "点「将选区转换为子图」之后：17 个节点收成一个方块，标题 New Subgraph（框出）；左边 width、height 两个输入圆点接着 分辨率选择器 的两条线，右边 图像 输出圆点接着 保存图像；方块上有 text、text_1 两个文本框和 seed 一栏"
  - id: t2t-canvas-converted
    src: ../../assets/figures/t2t-canvas-converted.webp
    caption: "整幅画布：滚轮放大后，画布上只剩 分辨率选择器、New Subgraph 方块 和 保存图像 三个节点"
  - id: t2t-rename-input
    src: ../../assets/figures/t2t-rename-input.webp
    caption: "双击标题之后：标题变成一个行内输入框（框出），里面的 New Subgraph 已全选"
  - id: t2t-renamed
    src: ../../assets/figures/t2t-renamed.webp
    caption: "子图节点近景：标题已是 Anima T2T"
  - id: t2t-subgraph-toolbox
    src: ../../assets/figures/t2t-subgraph-toolbox.webp
    caption: "点一下标题栏选中子图之后：节点带白边，上方浮出工具栏（框出），从左到右 删除 / 节点信息 / 颜色 / 解开所选子图 / 编辑子图组件 / 发布子图 / 忽略 / 更多"
  - id: t2t-promote-panel
    src: ../../assets/figures/t2t-promote-panel.webp
    caption: "点「编辑子图组件」之后：右侧面板两栏。上面「节点上显示」：空Latent图像 width / height、Positive text、Negative text_1、K采样器 seed、K采样器 $$canvas-image-preview；下面「隐藏/嵌套参数」：UNet加载器 unet_name / weight_dtype、加载CLIP clip_name / type / device、加载VAE vae_name……每行右边一个闭着的眼睛图标（框出第一行的）"
  - id: t2t-promote-unet
    src: ../../assets/figures/t2t-promote-unet.webp
    caption: "点了 unet_name 那行的眼睛之后：这一行跳到上面那栏 seed 的下面；画布上子图节点的 seed 下面多出一栏 unet_name 的下拉"
  - id: t2t-promote-clip
    src: ../../assets/figures/t2t-promote-clip.webp
    caption: "再点 clip_name 那行的眼睛：「加载CLIP clip_name」也跳到上面那栏；子图节点上多出 clip_name"
  - id: t2t-promote-vae
    src: ../../assets/figures/t2t-promote-vae.webp
    caption: "再点 vae_name 那行的眼睛：子图节点上 seed 下面三栏下拉 unet_name / clip_name / vae_name"
  - id: t2t-panel-scrolled
    src: ../../assets/figures/t2t-panel-scrolled.webp
    caption: "右侧面板往下滚之后：「隐藏/嵌套参数」露出下面的行：空Latent图像 batch_size、K采样器 sampler_name / scheduler / denoise、LoRA加载器（仅模型） lora_name / strength_model、整数 value ×2、浮点数 value ×2、布尔值 value"
  - id: t2t-promote-lora
    src: ../../assets/figures/t2t-promote-lora.webp
    caption: "点了 lora_name 那行的眼睛：子图节点上 vae_name 下面多出 lora_name"
  - id: t2t-promote-value
    src: ../../assets/figures/t2t-promote-value.webp
    caption: "再滚一下、点了 布尔值 value 那行的眼睛：子图节点上多出一个开关；10 样都在了：width、height、text、text_1、seed、unet_name、clip_name、vae_name、lora_name、value"
  - id: t2t-canvas-promoted
    src: ../../assets/figures/t2t-canvas-promoted.webp
    caption: "整幅画布：在空白处点过之后，白边和工具栏都没了；Anima T2T 方块上 10 样控件，左边 分辨率选择器、右边 保存图像"
  - id: t2t-search-note
    src: ../../assets/figures/t2t-search-note.webp
    caption: "加节点搜索框：输入 MarkdownNote 之后第一条叫 Markdown Note（框出），下面写着 Node that add notes to your project. Reformats text as markdown."
  - id: t2t-note-added
    src: ../../assets/figures/t2t-note-added.webp
    caption: "刚放下的 Markdown Note：棕色的小方块（框出），标题 Markdown Note，里面空着"
  - id: t2t-note-editing
    src: ../../assets/figures/t2t-note-editing.webp
    caption: "双击正文之后：便签变成一个空白的编辑框，光标在里面（框出）"
  - id: t2t-note-pasted
    src: ../../assets/figures/t2t-note-pasted.webp
    caption: "粘完之后：编辑框里排满带 # 和竖线的原文，便签自己长高了；右侧面板 text 一栏里已经排好了标题和表格"
  - id: t2t-note-rendered
    src: ../../assets/figures/t2t-note-rendered.webp
    caption: "在空白处点过之后：便签里排好了标题、一张 Full 成品 / Turbo 试稿 两栏的表、「我现在的默认组合」、四条纪律、文件放哪；便签还很窄，表格的字折着"
  - id: t2t-note-widened
    src: ../../assets/figures/t2t-note-widened.webp
    caption: "拖右下角加宽之后：便签变宽，表格三列不再折行（右下角的斜向箭头框出）"
  - id: t2t-canvas-note
    src: ../../assets/figures/t2t-canvas-note.webp
    caption: "整幅画布：便签在 Anima T2T 右边，分辨率选择器、Anima T2T、便签、保存图像 都在；这就是 L1_subgraph 存下时的样子"
  - id: t2t-note-baseline
    src: ../../assets/figures/t2t-note-baseline.webp
    caption: "便签近景：「我现在的默认组合」下面那一行已改成实验记录本最后一行今日基线的值（框出）"
  - id: t2t-subgraph-selected
    src: ../../assets/figures/t2t-subgraph-selected.webp
    caption: "点一下标题栏选中 Anima T2T 之后：节点带白边，上方浮出工具栏（框出），里面有「发布子图」"
  - id: t2t-publish-dialog
    src: ../../assets/figures/t2t-publish-dialog.webp
    caption: "对话框近景：「保存子工作流到节点库」，「子图名称」一栏预填着 Anima T2T（框出），右下「确认」"
  - id: t2t-publish-toast
    src: ../../assets/figures/t2t-publish-toast.webp
    caption: "点「确认」之后：右上角绿色对勾的提示「已保存到节点库」（框出），下面一行写着在节点库的“子工作流蓝图”下能找到"
  - id: review-library
    src: ../../assets/figures/review-library.webp
    caption: "侧栏「节点」面板：子图蓝图 › 我的蓝图 › User 下的 Anima T2T（作者自己 Desktop 上的样子，位置一样）"
  - id: t2t-new-tab
    src: ../../assets/figures/t2t-new-tab.webp
    caption: "顶栏近景：点「+」之后多出一张叫 Unsaved Workflow (2) 的空白标签页（框出），画布是空的"
  - id: t2t-tab-t2t
    src: ../../assets/figures/t2t-tab-t2t.webp
    caption: "顶栏近景：这张标签页已改名 T2T（框出）"
  - id: t2t-search-blueprint
    src: ../../assets/figures/t2t-search-blueprint.webp
    caption: "加节点搜索框：输入 Anima T2T 之后只有一条（框出），写着 Anima T2T，下面 Subgraph Blueprints / User，右边一个 Blueprint 角标；鼠标悬停时右边弹出节点预览，列着 width、height、text、text_1、seed、unet_name、clip_name、vae_name、lora_name、value"
  - id: t2t-instance-placed
    src: ../../assets/figures/t2t-instance-placed.webp
    caption: "放下的蓝图副本近景：标题 Anima T2T，width、height 两栏数字 1024，text、text_1 是发布时的两句，seed 42 固定值，unet_name / clip_name / vae_name / lora_name 四个下拉，value 开关关着，底部「进入子图」"
  - id: t2t-search-resolution
    src: ../../assets/figures/t2t-search-resolution.webp
    caption: "加节点搜索框：输入 ResolutionSelector，第一条 分辨率选择器"
  - id: t2t-resolution-placed
    src: ../../assets/figures/t2t-resolution-placed.webp
    caption: "分辨率选择器 落在 Anima T2T 左边：宽高比 1:1 (Square)、百万像素 1.00、尺寸 1024 × 1024，右边「宽度」「高度」两个圆点"
  - id: t2t-resolution-multiple
    src: ../../assets/figures/t2t-resolution-multiple.webp
    caption: "分辨率选择器 近景：点了「显示高级输入」之后多出一栏「倍数」（编号 1），已改成 16；尺寸那行还是 1024 × 1024"
  - id: t2t-search-save
    src: ../../assets/figures/t2t-search-save.webp
    caption: "加节点搜索框：输入 SaveImage，第一条 保存图像"
  - id: t2t-save-placed
    src: ../../assets/figures/t2t-save-placed.webp
    caption: "保存图像 落在 Anima T2T 右边：左边「图片」输入圆点空着，文件名前缀 一栏还是默认值"
  - id: t2t-link-width
    src: ../../assets/figures/t2t-link-width.webp
    caption: "分辨率选择器 右侧的「宽度」圆点（编号 1）连到 Anima T2T 的 width 那一栏（编号 2）：接上后 width 那栏的数字框变成了输入圆点"
  - id: t2t-link-height
    src: ../../assets/figures/t2t-link-height.webp
    caption: "「高度」也连上：width、height 两个输入圆点各一条线从 分辨率选择器 过来"
  - id: t2t-link-image
    src: ../../assets/figures/t2t-link-image.webp
    caption: "Anima T2T 右侧的「图像」圆点（编号 1）连到 保存图像 的「图片」圆点（编号 2）"
  - id: t2t-filename-prefix
    src: ../../assets/figures/t2t-filename-prefix.webp
    caption: "保存图像 近景：文件名前缀 已改成 Anima/T2T"
  - id: t2t-canvas-new
    src: ../../assets/figures/t2t-canvas-new.webp
    caption: "整幅画布：T2T 搭完的样子，三个节点、三条线：分辨率选择器 → Anima T2T → 保存图像"
  - id: t2t-running
    src: ../../assets/figures/t2t-running.webp
    caption: "运行中：「运行」旁边的 × 变成红色（取消），「1 个活动任务」（框出）；Anima T2T 方块带上蓝框，顶上有一条细细的进度条——K采样器 在子图里面，画布上只有这一条"
  - id: t2t-result
    src: ../../assets/figures/t2t-result.webp
    caption: "照课文做出来的成品，实际出的图：种子 42、模板 A、1024 × 1024、30 步、cfg 4、euler / simple。和 01-01 那张、01-02 的 Full 那张是同一张图"
  - id: t2t-switch-on
    src: ../../assets/figures/t2t-switch-on.webp
    caption: "Anima T2T 近景：value 开关已打开（编号 1），滑块挪到右边，轨道变蓝"
  - id: t2t-running-turbo
    src: ../../assets/figures/t2t-running-turbo.webp
    caption: "运行中：「运行」旁边的 × 是红色，「1 个活动任务」，Anima T2T 上的开关开着（框出）；方块顶上的进度条和刚才一样"
  - id: t2t-turbo
    src: ../../assets/figures/t2t-turbo.webp
    caption: "照课文做出来的 Turbo 试稿，实际出的图：种子 42、模板 A、1024 × 1024、Turbo LoRA 1.0、8 步、cfg 1。和 01-02 页尾「开关」组左边那张是同一张图"
  - id: t2t-switch-off
    src: ../../assets/figures/t2t-switch-off.webp
    caption: "Anima T2T 近景：开关已关回去（编号 1）"
  - id: review-subgraph
    src: ../../assets/figures/review-subgraph.webp
    caption: "作者自己做完的样子：Anima T2T 子图和左侧的基线便签。作者把控件名改成了 positive_prompt / negative_prompt / turbo_mode / turbo_lora，便签的表也略有不同；你的叫 text / text_1 / value / lora_name，是一样的东西"
transfers: false
sources:
  - badge: 官方
    url: https://docs.comfy.org/zh/interface/features/subgraph
    note: 子图：创建、编辑、发布到节点库
  - badge: 官方
    url: https://github.com/Comfy-Org/workflow_templates/blob/main/templates/image_anima_base_v1.json
    note: "官方 “Text to Image (Anima Base v1.0)” 子图对外暴露的输入"
verified: 2026-12-03
---

六天下来，L1 的工作流你复制了好几份：L2 在上面扫参数，L3 在上面接图生图和 LoRA。每次都从 19 个节点开始改，既乱又容易漏线。这一课在 L1 上另存一份，把其中 17 个节点收成一个子图，只露出一组要填的控件，旁边贴一张写着参数基线的便签。发布到节点库，再从一个节点起一张新工作流，出的图和 01-01 一模一样。L1 本身不动。

## 另存一份来收拾

L1 是这六天的底图。先另存一份来收拾，L1 留着不动。

#### 第 1 步 点侧栏的「工作流」，点 L1

点侧栏的「工作流」，在列表里点 L1。

你会看到：画布是 01-02 搭完的 L1，19 个节点，标签页叫 L1。分辨率选择器 在最左边，保存图像 在最右边。

不对的话：侧栏「工作流」里没有 L1。回 01-02，在那张叫 L1 的标签页上按 `Ctrl+S` 存下来再来。

不对的话：只看得到左边的几个节点。打开时用的是上次存的视图。滚轮向下滚缩小画布，再在空白处按住左键拖动画布。

![t2t-open-l1](figure:t2t-open-l1)

#### 第 2 步 在 L1 的标签页上点右键，点「另存为」，输入 `L1_subgraph`

把鼠标放到顶栏 L1 那张标签页上，点右键，点「另存为」。输入框里预填着 L1 且已经全选，输入 `L1_subgraph`，点「确认」。

你会看到：多出一个叫 L1_subgraph 的标签页，L1 的标签页还在。

![t2t-tab-l1subgraph](figure:t2t-tab-l1subgraph)

#### 第 3 步 点「工作流」面板右上角的 ×，把面板收起来

点左侧「工作流」面板右上角的 ×。

你会看到：面板收起来，画布从窗口左缘开始。刚才被面板压着的 分辨率选择器、UNet加载器 那一列整个露出来。

![t2t-sidebar-closed](figure:t2t-sidebar-closed)

下一步要全选。面板后面压着四个节点，收起来才看得全。

#### 第 4 步 点右下角的「适应视图」

点画布右下角的「适应视图」按钮（鼠标放上去有提示）。

你会看到：画布缩放到 19 个节点刚好落在画布的上下范围里。

不对的话：节点很小，字看不清。没关系，全选不用点它们，收成子图以后再放大。

![t2t-fit-view](figure:t2t-fit-view)

「适应视图」只管画布，不管右边的面板。保存图像 还在面板后面，只露出左边一条。

#### 第 5 步 在空白处按住左键往左拖一下画布

在画布下方的空白处按住左键，往左拖小半个节点宽，拖到 保存图像 的标题栏从右侧面板后面露出来就松手。

你会看到：19 个节点整体往左挪，保存图像 的标题栏露在右侧面板左边了。

别拖多：再往左，分辨率选择器 要被左边的图标栏盖住，第 7 步就点不到它的标题栏了。

不对的话：拖出了一个框，节点带上白边。按着 `Ctrl`，那是框选。在空白处点一下取消，松开 `Ctrl` 再拖。

不对的话：一个节点跟着鼠标走。起点落在了节点上。换一块没有节点的格子再拖。

![t2t-canvas-shifted](figure:t2t-canvas-shifted)

## 收成子图

子图是把一串节点打包成一个节点。官方模板的 19 个节点里，17 个就在一个子图里。现在把你的 L1 也收成那样。

#### 第 6 步 在空白处点一下，按 `Ctrl+A`

在空白处点一下，按 `Ctrl+A`。

你会看到：19 个节点都带上白边，外面围着一个虚线框。右侧面板的标题变成「选中了 19 个节点」。虚线框上方浮出一条工具栏，叫选区工具栏。

不对的话：全选的是某个文本框里的字。按 `Ctrl+A` 时光标在框里。在空白处点一下再按。

![t2t-select-all](figure:t2t-select-all)

全选把画布上的节点一起选中，之后能按住 `Shift` 点其中几个，把它们从选区里拿掉。选区工具栏浮在选区上方，按钮随选中的东西变。

#### 第 7 步 按住 `Shift` 点 分辨率选择器 的标题栏

按住 `Shift`，点 分辨率选择器 的标题栏。

你会看到：分辨率选择器 的白边没了，虚线框缩到其余节点外面。右侧面板写「选中了 18 个节点」。

不对的话：其他节点的白边都没了，只剩 分辨率选择器 一个。`Shift` 没按住，变成了只选它。回第 6 步重新全选。

不对的话：分辨率选择器 缩成了一条。点到了标题栏左边的收起箭头。点箭头展开，再按住 `Shift` 点标题的字。

不对的话：分辨率选择器 的标题栏被左边的图标栏盖着，点不到。第 5 步拖多了，在空白处按住左键往右拖回一点。

![t2t-shift-resolution](figure:t2t-shift-resolution)

按住 `Shift` 点一个选中的节点，是把它从选区里拿掉。

#### 第 8 步 按住 `Shift` 点 保存图像 的标题栏

按住 `Shift`，点 保存图像 的标题栏。

你会看到：右侧面板写「选中了 17 个节点」。虚线框里是要收进去的 17 个，分辨率选择器 和 保存图像 留在外面，和官方模板一样。

不对的话：保存图像 藏在右侧面板后面。回第 5 步拖画布。

![t2t-shift-save](figure:t2t-shift-save)

#### 第 9 步 点选区工具栏里的「将选区转换为子图」

点虚线框上方工具栏里的「将选区转换为子图」（鼠标放上去有提示）。

你会看到：17 个节点收成一个方块，标题是英文 New Subgraph。左边多出 width、height 两个输入圆点，分辨率选择器 的两条线自动接到它们上。右边一个 图像 输出圆点，接到 保存图像。方块上还有 text、text_1 两个文本框和 seed 一栏，值就是 Positive、Negative 和种子 42。

不对的话：工具栏右半截被右侧面板挡着，看不到这个按钮。在空白处按住左键往左拖一下画布，工具栏跟着选区挪过来。

![t2t-converted](figure:t2t-converted)

**收进去的 17 个节点一根线都没动，出的图也不会变。** 点方块底部的「进入子图」能进去看，01-02 看官方子图就是这么进的。

#### 第 10 步 在方块上滚轮向上滚，放大

把鼠标放到方块上，滚轮向上滚，滚到能看清方块上每一栏。

你会看到：方块变大，画布上只剩 分辨率选择器、方块 和 保存图像 三个节点。

![t2t-canvas-converted](figure:t2t-canvas-converted)

## 定下露在外面的控件

刚收成时只露出了两个提示词、种子和跨边界的宽高。每次要碰的还有四个模型名和 Turbo 开关，把它们也露出来。

#### 第 11 步 双击方块的标题 New Subgraph

双击方块标题上 New Subgraph 那几个字。

你会看到：标题变成一个输入框，里面的 New Subgraph 已经全选。

不对的话：方块缩成了一条。双击落在了标题左边的收起箭头上。点箭头展开，再双击标题的字。

![t2t-rename-input](figure:t2t-rename-input)

#### 第 12 步 输入 `Anima T2T`，回车

输入 `Anima T2T`，回车。

你会看到：标题变成 Anima T2T。

![t2t-renamed](figure:t2t-renamed)

这个名字一会儿就是蓝图的名字。

#### 第 13 步 点一下 Anima T2T 的标题栏，选中它

点一下 Anima T2T 的标题栏。

你会看到：方块带上白边，上方浮出工具栏。和全选时不一样，这次多了「编辑子图组件」和「发布子图」两个按钮。

![t2t-subgraph-toolbox](figure:t2t-subgraph-toolbox)

#### 第 14 步 点「编辑子图组件」

点工具栏里的「编辑子图组件」。

你会看到：右侧面板换成两栏。上面一栏「节点上显示」，列着已经露在外面的 width、height、text、text_1、seed，最后一行 `$$canvas-image-preview` 是子图自己的预览，不用管。下面一栏「隐藏/嵌套参数」，列着里面其余的控件，每行上面是节点名、下面是控件名，最右边一个闭着的眼睛图标。

不对的话：面板没换，还是工作流总览或者别的节点的参数。点「编辑子图组件」之前选中的不是子图。在空白处点一下，回第 13 步。

![t2t-promote-panel](figure:t2t-promote-panel)

把里面的控件露到子图节点上，叫提升。收成子图时自动提升了两个提示词和种子。提升后的控件在子图节点上就能改，不用进去。

#### 第 15 步 点「UNet加载器 unet_name」右边的眼睛图标

在下面一栏找到「UNet加载器 unet_name」，点它最右边的眼睛图标。

你会看到：这一行跳到上面一栏。画布上子图节点的 seed 下面多出一栏 unet_name，是个下拉，选着 anima-base-v1.0。

![t2t-promote-unet](figure:t2t-promote-unet)

#### 第 16 步 点「加载CLIP clip_name」右边的眼睛图标

同样点「加载CLIP clip_name」右边的眼睛图标。

你会看到：这一行也跳上去，子图节点上多出 clip_name。

![t2t-promote-clip](figure:t2t-promote-clip)

#### 第 17 步 点「加载VAE vae_name」右边的眼睛图标

同样点「加载VAE vae_name」右边的眼睛图标。

你会看到：子图节点上 seed 下面有了三栏下拉：unet_name、clip_name、vae_name。

![t2t-promote-vae](figure:t2t-promote-vae)

#### 第 18 步 在右侧面板上滚轮向下滚

把鼠标放到右侧面板上，滚轮向下滚。

你会看到：面板里的列表往上走，下面的行露出来。要找的「LoRA加载器（仅模型） lora_name」和「布尔值 value」在列表的最后。

不对的话：画布缩放了，面板没动。鼠标要放在面板上再滚。

![t2t-panel-scrolled](figure:t2t-panel-scrolled)

#### 第 19 步 点「LoRA加载器（仅模型） lora_name」右边的眼睛图标

找到「LoRA加载器（仅模型） lora_name」，点右边的眼睛图标。看不到就再往下滚。

你会看到：子图节点上 vae_name 下面多出 lora_name。

![t2t-promote-lora](figure:t2t-promote-lora)

#### 第 20 步 再滚一下，点「布尔值 value」右边的眼睛图标

再往下滚，找到最后一行「布尔值 value」，点右边的眼睛图标。

你会看到：子图节点上多出一个开关，关着。

不对的话：列表里有两个「整数 value」、两个「浮点数 value」。要的是 布尔值 那一行，看每行上面的节点名。

![t2t-promote-value](figure:t2t-promote-value)

#### 第 21 步 在空白处点一下

在画布空白处点一下。

你会看到：右侧面板里的两栏收起，换成工作流总览；工具栏和白边也没了。Anima T2T 方块上从上到下是 width、height 两个输入圆点，text、text_1、seed，四个模型名的下拉，一个开关。

不对的话：还想再露几个，面板找不到了。再点一下 Anima T2T 的标题栏，工具栏就回来。

![t2t-canvas-promoted](figure:t2t-canvas-promoted)

只露这十样的理由：提示词、种子、画幅、开关和四个模型名是每次都要碰的；步数和 cfg 走 切换，采样器、调度器、降噪不常动，留在里面。其余控件想露，走同一条路。**露错了藏不回去，点眼睛之前看清行。** 这一版只能点「节点上显示」右边的「全部隐藏」再逐个点回来。

## 加一张基线便签

子图收好了，参数基线写在它旁边。便签是 Markdown Note，运行时不执行，只给人看。

#### 第 22 步 在 Anima T2T 右边的空白处双击，输入 `MarkdownNote`，回车

在 Anima T2T 右边、保存图像 左边的空白处双击，输入 `MarkdownNote`，回车。

你会看到：搜索框里第一条叫 Markdown Note。回车后一个棕色的小方块跟着鼠标走。

不对的话：出来的是 Note。那是纯文本便签，不排表格。按 `Delete` 删掉，重新搜 `MarkdownNote`。

不对的话：右边没有空白处。滚轮向下滚缩小画布，再在空白处按住左键拖动画布。

![t2t-search-note](figure:t2t-search-note)

#### 第 23 步 把便签放到 Anima T2T 右边，点一下

把便签挪到 Anima T2T 和 保存图像 之间，点一下。

你会看到：便签落下来，标题 Markdown Note，很小，里面空着。

不对的话：便签压在子图上。按住它的标题栏拖开。

![t2t-note-added](figure:t2t-note-added)

#### 第 24 步 双击便签的正文

双击便签标题下面的正文。

你会看到：便签变成一个空白的编辑框，光标在里面。

不对的话：弹出了改名框。双击落在标题上了。按 `Esc`，再双击标题下面的正文。

不对的话：便签跟着鼠标还没放下。先点一下放下。

![t2t-note-editing](figure:t2t-note-editing)

#### 第 25 步 粘贴下面这段

复制下面这段，在编辑框里 `Ctrl+V`。

```markdown
# 当前参数基线（起点值，按你自己定的改）

| | Full 成品 | Turbo 试稿 |
|---|---|---|
| steps | 30 | 8 |
| cfg | 4 | 1 |
| 采样器 / 调度器 | euler / simple | 同左 |
| 分辨率 | 1024 × 1024 | 同左 |
| 模型 | anima-base-v1.0 | anima-base-v1.0 + Turbo LoRA 1.0 |

开关关着是左栏，开着是右栏。要 Aesthetic 出成品，把 UNet名称 换成 anima-aesthetic-v1.1。

## 我现在的默认组合

aesthetic-v1.1 + greg 0.8 + maya 1.0，euler / simple，cfg 4，steps 30，denoise 1

## 四条纪律

1. 固定种子：选「固定值」，42
2. 一次只改一个变量，改完拼图对比
3. 先 Turbo 试稿，再出成品
4. 固定分辨率，对比时画幅不动

## 文件放哪

模型目录下：`diffusion_models\` 放 anima-base、anima-aesthetic，`text_encoders\` 放 qwen，`vae\` 放 qwen_image_vae，`loras\` 放各个 LoRA
```

你会看到：编辑框里排满带 # 和竖线的原文，便签自己长高了。右侧面板 text 一栏里已经排好了标题和表格，那是实时预览。

![t2t-note-pasted](figure:t2t-note-pasted)

#### 第 26 步 在空白处点一下

在空白处点一下。

你会看到：便签里排好了标题、一张 Full 成品 / Turbo 试稿 两栏的表、「我现在的默认组合」、四条纪律、文件放哪。便签还很窄，表格的字都折着。

不对的话：便签里的字还是带 # 和竖线的原样。编辑框还开着。再在空白处点一下。

![t2t-note-rendered](figure:t2t-note-rendered)

#### 第 27 步 按住便签右下角往右拖

把鼠标放到便签最右下角的角上，变成斜向箭头后按住左键，往右拖到表格不折行，松手。

你会看到：便签变宽，表格三列各自一行。

不对的话：便签整体挪了位。抓到的是边，不是角。按 `Ctrl+Z` 撤销，鼠标放到最角上再拖。

![t2t-note-widened](figure:t2t-note-widened)

现在画布上是这样：

![t2t-canvas-note](figure:t2t-canvas-note)

#### 第 28 步 对着实验记录本改「我现在的默认组合」那一行

打开实验记录本，看最后一行「今日基线」。双击便签正文，把「我现在的默认组合」下面那一行改成你自己的：模型和 LoRA、采样器和调度器、cfg、steps、denoise。改完在空白处点一下。

你会看到：那一行换成你的值。表里的 steps、cfg 是这套子图自己的，不用改。

不对的话：实验记录本里没有今日基线。回 03-02 第 94 步补上那一行。

![t2t-note-baseline](figure:t2t-note-baseline)

## 发布到节点库

L1_subgraph 里的子图只在这张工作流里。发布到节点库，以后每张新工作流都能从它起。

#### 第 29 步 点一下 Anima T2T 的标题栏

点一下 Anima T2T 的标题栏。

你会看到：方块带上白边，上方浮出带「发布子图」的那个工具栏。

![t2t-subgraph-selected](figure:t2t-subgraph-selected)

#### 第 30 步 点工具栏里的「发布子图」

点工具栏里的「发布子图」。

你会看到：弹出「保存子工作流到节点库」对话框，「子图名称」一栏预填着 Anima T2T。

不对的话：问「覆盖现有子工作流？」。以前发过同名的。点「覆盖」。

![t2t-publish-dialog](figure:t2t-publish-dialog)

#### 第 31 步 点「确认」

点「确认」。

你会看到：对话框关掉，右上角出现绿色对勾的提示「已保存到节点库」。

![t2t-publish-toast](figure:t2t-publish-toast)

发布出去的那份叫蓝图，存在服务端的 subgraphs 文件夹里，以后每次打开 ComfyUI 都在。想核对发布成功，点侧栏的「节点」，展开 子图蓝图 › 我的蓝图 › User，Anima T2T 就在那一行。单击那一行也能往画布上加一个，点在哪就落在哪。

![review-library](figure:review-library)

**L1_subgraph 里这个子图和蓝图是两回事。** 改 L1_subgraph 里的，蓝图不变；要改蓝图，在节点库里点它那一行悬停出来的「编辑」。

按 `Ctrl+S` 把 L1_subgraph 存一下。

## 从蓝图起一张新工作流

阶段 4 和 5 的每个工作流都从这一张起。画布上只有三个节点：分辨率选择器、蓝图副本、保存图像。

#### 第 32 步 点顶栏的「+」

点顶栏的「+」。

你会看到：多出一张空白的标签页，画布上什么都没有。

![t2t-new-tab](figure:t2t-new-tab)

#### 第 33 步 按 `Ctrl+S`，输入 `T2T`，点「确认」

按 `Ctrl+S`，输入 `T2T`，点「确认」。

你会看到：标签页的名字变成 T2T。

![t2t-tab-t2t](figure:t2t-tab-t2t)

#### 第 34 步 在空白处双击，输入 `Anima T2T`，回车

在画布中间双击，输入 `Anima T2T`，回车。

你会看到：搜索框里只有一条，写着 Anima T2T，下面 Subgraph Blueprints / User，右边一个 Blueprint 角标。回车后一个方块跟着鼠标走。

不对的话：搜不到。发布那一步没成功，回第 30 步；或者名字打错了，搜索不分大小写，但空格要对。

![t2t-search-blueprint](figure:t2t-search-blueprint)

#### 第 35 步 把方块放到画布中间，点一下

把方块放到画布中间，点一下。

你会看到：方块落下来，标题 Anima T2T，长得和 L1_subgraph 里那个一样。width、height 两栏是数字 1024；text、text_1 是发布时的两句；seed 42；四个模型名的下拉；一个开关，关着。

![t2t-instance-placed](figure:t2t-instance-placed)

从蓝图加到画布上的这一个叫副本。**副本和蓝图互相独立：改副本，蓝图不变；要改蓝图，去节点库里改。**

#### 第 36 步 在方块左边的空白处双击，输入 `ResolutionSelector`，回车

在方块左边的空白处双击，输入 `ResolutionSelector`，回车。

你会看到：一个 分辨率选择器 跟着鼠标走。

不对的话：双击之后弹出了改名框。第 35 步的方块没放下，还跟着鼠标，双击落在它身上了。按 `Esc`，`Ctrl+Z` 撤销改名，把方块放到位置点一下放下，再双击。

![t2t-search-resolution](figure:t2t-search-resolution)

#### 第 37 步 把它放到 Anima T2T 左边，点一下

把 分辨率选择器 放到 Anima T2T 左边，点一下。

你会看到：宽高比 1:1 (Square)、百万像素 1.00、尺寸 1024 × 1024，和 L1 里的一样。

![t2t-resolution-placed](figure:t2t-resolution-placed)

#### 第 38 步 点「显示高级输入」，把「倍数」改成 16

点 分辨率选择器 底部的「显示高级输入」。点多出来的「倍数」数字框，`Ctrl+A`，输入 `16`，回车。

你会看到：多出一栏「倍数」，显示 16。尺寸那行还是 1024 × 1024。

![t2t-resolution-multiple](figure:t2t-resolution-multiple)

刚加上的节点倍数默认是 8。1:1 时算出来一样，以后换成别的比例就和 L1 不一样了，所以改成 16。

#### 第 39 步 在 Anima T2T 右边的空白处双击，输入 `SaveImage`，回车

在 Anima T2T 右边的空白处双击，输入 `SaveImage`，回车。

你会看到：一个 保存图像 跟着鼠标走。

不对的话：加出来的是别的节点，比如 保存图像（网络接口）。回车前鼠标挪进了搜索框，悬停到了别的那一行上，回车加的是那一行。按 `Delete` 删掉，重新搜，输完字直接回车，鼠标别动。

![t2t-search-save](figure:t2t-search-save)

#### 第 40 步 把它放到 Anima T2T 右边，点一下

把 保存图像 放到 Anima T2T 右边，点一下。

你会看到：保存图像 落下来，左边「图片」输入圆点空着，文件名前缀 一栏还是默认值。

![t2t-save-placed](figure:t2t-save-placed)

#### 第 41 步 把 分辨率选择器 的「宽度」连到 Anima T2T 的 width

从 分辨率选择器 右边的「宽度」圆点按住左键，拖到 Anima T2T 的 width 那一栏上松手。

你会看到：一条线接上，width 那栏的数字框变成了输入圆点，框里的 1024 没了。

不对的话：松手在空白处，弹出了搜索框。按 `Esc` 取消，重拖一次，线头要落在 width 那一栏上。

![t2t-link-width](figure:t2t-link-width)

#### 第 42 步 把「高度」连到 height

同样再拖一条：从「高度」圆点拖到 Anima T2T 的 height 上松手。

你会看到：height 也变成了输入圆点，两条线从 分辨率选择器 过来。

![t2t-link-height](figure:t2t-link-height)

#### 第 43 步 把 Anima T2T 的「图像」连到 保存图像 的「图片」

从 Anima T2T 右边的「图像」圆点按住左键，拖到 保存图像 左边的「图片」圆点上松手。

你会看到：一条蓝色的线把两个节点连上。

![t2t-link-image](figure:t2t-link-image)

#### 第 44 步 把文件名前缀改成 `Anima/T2T`

点 保存图像 的「文件名前缀」文本框，`Ctrl+A` 全选，输入 `Anima/T2T`，回车。

你会看到：框里显示 Anima/T2T。这一课出的图以 T2T 开头。

![t2t-filename-prefix](figure:t2t-filename-prefix)

现在画布上是这样：

![t2t-canvas-new](figure:t2t-canvas-new)

#### 第 45 步 点「运行」

点顶栏的「运行」。

你会看到：「运行」旁边的 × 变成红色（取消），「0 个活动任务」变成「1 个活动任务」。Anima T2T 方块带上蓝框，顶上有一条细细的进度条。K采样器 在子图里面，画布上只有这一条。

![t2t-running](figure:t2t-running)

#### 第 46 步 等 × 变回灰色

等「运行」旁边的 × 变回灰色、进度条走完，这次要走 30 步。

你会看到：保存图像 里出一张图，樱花树下的黑长直少女，和 01-01 那张一模一样。

不对的话：出的图和 01-01 不一样。先核 Anima T2T 上的开关是关着的、text 里是模板 A、seed 是 42，再核 分辨率选择器 是 1:1、1024 × 1024。

![t2t-result](figure:t2t-result)

同种子、同提示词、同参数，17 个节点在子图里面和在画布上出的是同一张图。收成子图只是把线收起来，不改变计算。

按 `Ctrl+S` 把 T2T 存一下。

## 练习：拨一下 Turbo 开关

Turbo 开关露在子图节点上，不用进去就能切。拨一下，出一张试稿。

#### 第 47 步 点 Anima T2T 上的开关，打开

点一下 Anima T2T 最下面那栏的开关。

你会看到：开关滑到右边，轨道变蓝。

![t2t-switch-on](figure:t2t-switch-on)

#### 第 48 步 点「运行」

点顶栏的「运行」。

你会看到：× 又变红，「1 个活动任务」。这次只走 8 步，比刚才快得多。

![t2t-running-turbo](figure:t2t-running-turbo)

#### 第 49 步 等 × 变回灰色

等「运行」旁边的 × 变回灰色。

你会看到：保存图像 里出第二张，还是那个少女，画面糙一点。这次只走了 8 步，和 01-02 页尾那张对照的左边一张是同一张图。

![t2t-turbo](figure:t2t-turbo)

#### 第 50 步 再点一下开关，关上

再点一下 Anima T2T 上的开关。

你会看到：开关关回去，滑块回到左边。

不对的话：忘了关。下次从 T2T 起的工作流出的都是试稿。回到这一步关上。

![t2t-switch-off](figure:t2t-switch-off)

按 `Ctrl+S` 存一下 T2T。

## 总结

你在 L1 上另存出 L1_subgraph，全选后按住 `Shift` 拿掉 分辨率选择器 和 保存图像，把 17 个节点收成子图，改名 Anima T2T。用「编辑子图组件」把三个模型名、Turbo LoRA 名和 Turbo 开关也露到子图节点上，旁边贴了一张 Markdown 便签，写着参数基线、默认组合、四条纪律和文件放哪。发布到节点库之后，新建 T2T，从蓝图加一个副本，接上 分辨率选择器 和 保存图像，出了一张和 01-01 一样的成品；拨一下开关，出了一张 Turbo 试稿。

这一课碰到的名字：

| 名字 | 它是什么，起什么作用 | 在哪 |
|---|---|---|
| 子图 | 把一串节点打包成一个节点，外面只露出提升过的控件和跨边界的连线；里面的节点一根线都不变，出的图也不变 | 选中节点后选区工具栏的「将选区转换为子图」；点子图底部的「进入子图」进去 |
| 全选 | `Ctrl+A`，把画布上的节点一起选中；按住 `Shift` 点其中一个，是把它从选区里拿掉 | 画布空白处 |
| 选区工具栏 | 选中节点后浮在选区上方的工具栏，按钮随选中的东西变：多选时有「将选区转换为子图」，只选中一个子图时有「编辑子图组件」和「发布子图」 | 选区上方 |
| 提升 | 把子图里面节点的控件露到子图节点上，外面就能改；收成子图时自动提升了两个提示词和种子 | 选中子图后工具栏的「编辑子图组件」，右侧面板里点眼睛图标 |
| 发布 | 把子图存一份到节点库，成为蓝图；以后每张工作流都能从它起 | 选中子图后工具栏的「发布子图」 |
| 蓝图 | 发布出去的那份子图，存在服务端的 subgraphs 文件夹里，每次打开 ComfyUI 都在；要改它在节点库里点「编辑」 | 侧栏「节点」› 子图蓝图 › 我的蓝图 › User |
| 副本 | 从蓝图加到画布上的子图节点，带着发布时的值；和蓝图、和别的副本互相独立 | 加节点搜索框里输名字，或节点库里单击那一行 |
| 便签 | Markdown Note，写给自己看的，运行时不执行；写 Markdown 会排成标题和表格 | 画布上，双击正文编辑 |

这一课加的节点。界面上显示的是中文名，搜索框里输的是英文类名：

| 节点（搜索用的类名） | 值 |
|---|---|
| [Markdown Note](/nodes/MarkdownNote/)（`MarkdownNote`） | 正文是课文给的便签全文，拖右下角加宽 |
| [分辨率选择器](/nodes/ResolutionSelector/)（`ResolutionSelector`） | 1:1 (Square)、1.00、倍数 16 |
| [保存图像](/nodes/SaveImage/)（`SaveImage`） | 文件名前缀 `Anima/T2T` |

作者自己做完的样子，子图和便签，和这一课做出来的一样，只是控件名改过了：

![review-subgraph](figure:review-subgraph)

几句话：

- 蓝图和副本是两回事。副本改了，蓝图不变；要统一更新，去节点库里点「编辑」改蓝图，再重新加。
- 官方 Anima 模板就是这么做的：画布上只有子图、分辨率选择器、保存图像 和便签，露的也是这几样。
- 露在外面的控件名是自动起的（text、text_1、value）。想改成 positive_prompt、turbo 这种，选中子图，在右侧面板「节点上显示」里那一行右边的 ⋮ 里点「重命名」，只改显示的名字。
- 六天的今日基线汇总就写在便签里，对着实验记录本最后一条改。三个复盘问题也写进便签：这周哪张最好、为什么；学到的不要这样做有几条；下周要验证什么。

## 页尾速查

### 子图操作

| 操作 | 怎么做 |
|---|---|
| 收成子图 | 选中要收的节点（`Ctrl+A` 全选，按住 `Shift` 点掉不要的），点选区工具栏的「将选区转换为子图」；标题默认 New Subgraph |
| 改名 | 双击子图的标题，输入，回车；双击进不去子图 |
| 进去看 | 点子图底部的「进入子图」；点顶栏面包屑的前一段或按 `Esc` 退出来 |
| 提升控件 | 选中子图，点工具栏的「编辑子图组件」，在「隐藏/嵌套参数」里点那一行右边的眼睛；面板比窗口长要往下滚 |
| 藏回去 | 这版没有单个藏回去；点「节点上显示」右边的「全部隐藏」再逐个点回来 |
| 改控件的显示名 | 选中子图，右侧面板「节点上显示」里那一行右边的 ⋮ › 「重命名」，只改显示 |
| 发布 | 选中子图，点工具栏的「发布子图」，对话框里核名字，点「确认」；同名会问覆盖 |
| 从蓝图加节点 | 加节点搜索框里输蓝图名，回车；或侧栏「节点」› 子图蓝图 › 我的蓝图 › User 里单击那一行，点在哪落在哪 |
| 改蓝图 | 节点库里那一行悬停出「编辑」，开成一张标签页，在里面改，`Ctrl+S` 直接保存 |
| 解开 | 选中子图，点工具栏的「解开所选子图」，变回普通节点 |

### 子图露在外面的 10 样

下表是起点值，出过图、看过结果再改。

| 控件 | 起点值 | 说明 |
|---|---|---|
| width / height | 由 分辨率选择器 给，1024 × 1024 | 跨边界的连线，收成子图时自动露出；没接线时是数字框 |
| text | 模板 A | Positive 的文本；全文在 01-01 的「第一周可直接复制的模板」 |
| text_1 | `worst quality, low quality, score_1, score_2, score_3, blurry, jpeg artifacts, sepia` | Negative 的文本，官方负向；全文在 01-01 |
| seed | 42，固定值 | K采样器 的种子 |
| unet_name | `anima-base-v1.0.safetensors` | 要 Aesthetic 出成品在这里换 |
| clip_name | `qwen_3_06b_base.safetensors` | 文本编码器 |
| vae_name | `qwen_image_vae.safetensors` | 解码用的 VAE |
| lora_name | `anima-turbo-lora-v0.2.safetensors` | Turbo LoRA，开关开着时才挂 |
| value | 关 | Turbo 开关：关 = Base 30 步 / cfg 4，开 = Base + Turbo LoRA 8 步 / cfg 1 |

### 常见问题

| 现象 | 原因 / 处理 | 回到 |
|---|---|---|
| 节点和课文里的图画得不一样 | 你看到的是传统画布节点。回[准备课第 2 步起](/lessons/00-01-setup/#第-2-步-点左下角的设置)把 Nodes 2.0 打开（设置里的 Modern Node Design 开关），再刷新页面 | 准备课第 2 步 |
| 按 `Ctrl+A` 没全选 | 光标在某个文本框里，全选的是框里的字。在空白处点一下再按 | 第 6 步 |
| 按住 `Shift` 点了一下，其他节点的白边都没了 | `Shift` 没按住，变成了只选这一个。回第 6 步重新全选 | 第 6 步 |
| 收成子图后 分辨率选择器 或 保存图像 不见了 | 全选时没把它们拿掉，收进去了。按 `Ctrl+Z` 撤销收子图，重新全选，按住 `Shift` 点掉这两个再做 | 第 7 步 |
| 选区工具栏里找不到「将选区转换为子图」 | 工具栏右半截被右侧面板挡着。在空白处按住左键往左拖一下画布，工具栏跟着选区挪 | 第 9 步 |
| 子图标题是英文 New Subgraph | 还没改名。双击标题改成 Anima T2T；没改名就发布了的话，蓝图会叫 New Subgraph，回发布那一步在对话框里改名字 | 第 12 步 |
| 点不出「编辑子图组件」 | 选中的不是子图，或者已经取消选中。在空白处点一下，再点子图的标题栏 | 第 13 步 |
| 「隐藏/嵌套参数」里找不到那一行 | 面板比窗口长。鼠标放到右侧面板上滚轮往下滚 | 第 18 步 |
| 子图节点上看不到某个控件 | 没提升。选中子图，点「编辑子图组件」，在「隐藏/嵌套参数」里点那一行右边的眼睛 | 第 15 步 |
| 想把提升过的控件藏回去 | 这版只能点「节点上显示」右边的「全部隐藏」再逐个点回来，所以点眼睛之前看清行 | 第 14 步 |
| 双击子图弹出了改名框，进不去子图 | 双击是改名。进去要点子图底部的「进入子图」 | 第 11 步 |
| 双击便签弹出了改名框 | 双击落在标题上了。按 `Esc`，双击标题下面的正文 | 第 24 步 |
| 便签里的字还是带 # 和竖线的原样 | 编辑框还开着。在空白处点一下 | 第 26 步 |
| 便签的改动没留住 | 编辑框还开着没点别处，或者改完没 `Ctrl+S`。在空白处点一下，再 `Ctrl+S` | 第 28 步 |
| 拖便签右下角，便签整体挪了位 | 抓到的是边不是角。按 `Ctrl+Z`，鼠标放到最角上、变成斜向箭头再拖。右下角藏在右侧面板或右下角的小地图后面时，先在空白处按住左键拖一下画布再拖角 | 第 27 步 |
| 「发布子图」问「覆盖现有子工作流？」 | 以前发过同名的。点「覆盖」就是用现在的替换旧的 | 第 30 步 |
| 新工作流里搜不到 Anima T2T | 没发布成功，回第 30 步；或者名字打错，搜索不分大小写但空格要对。在加节点搜索框的「最相关」下找，带 Blueprint 角标 | 第 34 步 |
| 刚加的节点没放下就双击别处，弹出了改名框 | 双击落在跟着鼠标的节点上。按 `Esc`，把节点放到位置点一下放下，再双击下一个 | 第 36 步 |
| 加出来的不是要的那个节点，比如 保存图像（网络接口） | 输完字、回车之前鼠标挪进了搜索框，悬停到别的那一行上了，回车加的是那一行。按 `Delete` 删掉，重新搜，输完直接回车 | 第 39 步 |
| 副本上改了参数，别的副本和蓝图没跟着变 | 正常，副本相互独立。要统一更新去节点库里改蓝图，再重新加 | 第 35 步 |
| 拖出来的子图缺模型 | 模型名的下拉在这台机器上选着不存在的文件。值是发布时的，一般不会；真遇到就在子图节点上重选 | 第 35 步 |
| 开关在外面拨了没反应 | 子图里三个 切换 没接到同一个 布尔值。点「进入子图」进去检查，接法是 01-02 第 37–39 步 | 第 47 步 |
| 运行报错说缺模型 | Anima T2T 上四个模型名的下拉里选着这台机器上没有的文件。在节点上逐个重选 | 第 45 步 |
| 出的图和 01-01 那张不一样 | 开关开着、种子不是 42、text 在子图节点上被改过。逐个核 | 第 46 步 |
| 出的是 Turbo 试稿，不是成品 | 开关开着。回练习最后一步关上再运行 | 第 50 步 |
| 从 T2T 起的新工作流，出的都是试稿 | 上次用完开关没关。回 T2T 关上开关，`Ctrl+S` | 第 50 步 |
| 画布上看不到 K采样器 的进度条 | 它在子图里面，画布上只有 Anima T2T 方块顶上那一条细的。看「运行」旁边的 × 是不是红的、「活动任务」的数字 | 第 45 步 |
| 找不到「添加子图到库」 | 这版叫「发布子图」，在选中子图后的工具栏里 | 第 30 步 |
