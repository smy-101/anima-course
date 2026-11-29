---
title: L0 · 从空白画布搭出 9 个节点
stage: 1
order: 1
summary: "学完你能从空白画布连出文生图的最短管线，并指着每条线说出它传的是什么类型的数据。"
levels: [L0]
days: [1]
promptTrack: false
prerequisites:
  - 00-01-setup
nodes:
  - UNETLoader
  - CLIPLoader
  - VAELoader
  - CLIPTextEncode
  - EmptyLatentImage
  - KSampler
  - VAEDecode
  - SaveImage
tags:
  - masterpiece
  - best-quality
  - score-9
  - safe
  - worst-quality
  - low-quality
  - blurry
  - jpeg-artifacts
  - sepia
deliverable: "第一张自己从零搭出来的 Anima 图，保存前缀 Anima/L0。"
acceptance:
  - 按课文的固定值照做，出的图和课文里那张一致
  - 9 个节点、9 条线全部连对，运行出图
  - 能指着每条线说出数据类型与颜色（MODEL 薰衣草 / CLIP 黄 / VAE 玫瑰 / CONDITIONING 橙 / LATENT 粉 / IMAGE 蓝）
  - 种子已选「固定值」并设为 42；同一条提示词换了 3 个种子各出一张
  - 种子不变、只换提示词，用模板 B 出了一张，并和模板 A 那张比过差别
  - 把输出的 PNG 拖回空白画布，还原出了工作流
  - 换种子、换提示词出的两组图都记进了实验记录本，并写下今天的“今日基线”
figures:
  - id: l0-pipeline
    src: ../../assets/figures/l0-pipeline.webp
    caption: "搭完应该长这样：9 个节点、9 条线，端口颜色与数据类型标在图下（图里提示词已填好）"
  - id: l0-expected
    src: ../../assets/figures/l0-prompt-tags.webp
    caption: "照课文做出来的图：种子 42、模板 A、1024 × 1024、30 步、cfg 4、euler / simple。樱花树下的黑长直少女，白色水手服、红丝带，上半身"
  - id: l0-new-tab
    src: ../../assets/figures/l0-new-tab.webp
    caption: "顶栏近景：工作流标签页右边的「+」标了编号 1；点完后多出的 Unsaved Workflow 标签页"
  - id: l0-save-dialog
    src: ../../assets/figures/l0-save-dialog.webp
    caption: "对话框近景：按 Ctrl+S 后弹出的「保存工作流」对话框，输入文件名的输入框（编号 1）里预填着标签页的名字且已全选，下方是「确认」按钮（编号 2）"
  - id: l0-tab-renamed
    src: ../../assets/figures/l0-tab-renamed.webp
    caption: "顶栏近景：对话框消失，标签页改名成 L0"
  - id: l0-new-tab-l0
    src: ../../assets/figures/l0-new-tab-l0.webp
    caption: "顶栏近景：L0 存好之后再点「+」（编号 1），多出一个空白的 Unsaved Workflow 标签页（框出），左边的 L0 还在"
  - id: l0-search-empty
    src: ../../assets/figures/l0-search-empty.webp
    caption: "双击后弹出的搜索框：居中的对话框，输入框（占位文字“添加节点...”）标了编号 1，下面是「最相关」节点列表"
  - id: l0-search-unetloader
    src: ../../assets/figures/l0-search-unetloader.webp
    caption: "搜索框里输入 UNETLoader 之后：列表只剩几条，第一条「UNet加载器」被标出"
  - id: l0-node-follows-cursor
    src: ../../assets/figures/l0-node-follows-cursor.webp
    caption: "回车之后：UNet加载器 节点贴在鼠标下面，标题栏在鼠标下方；鼠标处标了编号 1"
  - id: l0-unet-placed
    src: ../../assets/figures/l0-unet-placed.webp
    caption: "画布左上角的 UNet加载器 节点：UNet名称 下拉框（编号 1）、底部的「显示高级输入」（编号 2）、右侧薰衣草色的「模型」输出圆点（编号 3）"
  - id: l0-unet-dropdown
    src: ../../assets/figures/l0-unet-dropdown.webp
    caption: "UNet加载器 近景：点开 UNet名称 后的下拉列表，anima-base-v1.0.safetensors 这一项被标出"
  - id: l0-cliploader-values
    src: ../../assets/figures/l0-cliploader-values.webp
    caption: "加载CLIP 节点近景：CLIP名称 标着 qwen_3_06b_base.safetensors（编号 1），类型 标着 stable_diffusion（编号 2），右侧黄色 CLIP 圆点（编号 3）；上方是 UNet加载器"
  - id: l0-vaeloader-value
    src: ../../assets/figures/l0-vaeloader-value.webp
    caption: "加载VAE 节点近景：vae名称 标着 qwen_image_vae.safetensors（编号 1），右侧玫瑰色 VAE 圆点（编号 2）"
  - id: l0-canvas-loaders
    src: ../../assets/figures/l0-canvas-loaders.webp
    caption: "整幅画布：左上角一列三个加载器（UNet加载器、加载CLIP、加载VAE），各自选好了文件，还没连线"
  - id: l0-link-search
    src: ../../assets/figures/l0-link-search.webp
    caption: "从 加载CLIP 的 CLIP 圆点（编号 1）拖到空白处松手后：弹出搜索框，顶部多了带黄点的筛选标签「输入: CLIP」，列表里只剩能接 CLIP 的节点"
  - id: l0-textencode-connected
    src: ../../assets/figures/l0-textencode-connected.webp
    caption: "CLIP文本编码 节点放在 加载CLIP 右边：一条黄线从 加载CLIP 连到它左边的 clip 圆点"
  - id: l0-title-edit
    src: ../../assets/figures/l0-title-edit.webp
    caption: "双击标题之后：CLIP文本编码 的标题变成一个输入框（框出），里面的字全选着"
  - id: l0-renamed-positive
    src: ../../assets/figures/l0-renamed-positive.webp
    caption: "改名后的节点：标题显示 Positive，黄线还在"
  - id: l0-negative-added
    src: ../../assets/figures/l0-negative-added.webp
    caption: "Positive 正下方多了一个 CLIP文本编码（框出），标题已改成 Negative，还没连线"
  - id: l0-link-clip-negative
    src: ../../assets/figures/l0-link-clip-negative.webp
    caption: "从 加载CLIP 的黄色圆点（编号 1）拖到 Negative 左边的 clip 圆点（编号 2）松手：第二条黄线连上"
  - id: l0-canvas-encoded
    src: ../../assets/figures/l0-canvas-encoded.webp
    caption: "整幅画布：三个加载器，加 Positive、Negative 两个节点，两条黄线从 加载CLIP 出来"
  - id: l0-emptylatent-values
    src: ../../assets/figures/l0-emptylatent-values.webp
    caption: "空Latent图像 节点近景：宽度 和 高度 都标着 1024（编号 1、2），批量大小 标着 1（编号 3），右侧粉色 Latent 圆点"
  - id: l0-ksampler-added
    src: ../../assets/figures/l0-ksampler-added.webp
    caption: "K采样器 节点近景：左边四个输入圆点从上到下标着 模型（薰衣草）、正面条件（橙）、负面条件（橙）、Latent图像（粉），右边 Latent 输出（粉），下面六栏参数"
  - id: l0-link-model
    src: ../../assets/figures/l0-link-model.webp
    caption: "UNet加载器 右侧的薰衣草色圆点（编号 1）连到 K采样器 的「模型」圆点（编号 2）：一条薰衣草色的线"
  - id: l0-link-positive
    src: ../../assets/figures/l0-link-positive.webp
    caption: "Positive 右侧的橙色圆点（编号 1）连到 K采样器 的「正面条件」圆点（编号 2）"
  - id: l0-link-negative
    src: ../../assets/figures/l0-link-negative.webp
    caption: "Negative 右侧的橙色圆点（编号 1）连到 K采样器 的「负面条件」圆点（编号 2）"
  - id: l0-link-latent
    src: ../../assets/figures/l0-link-latent.webp
    caption: "空Latent图像 右侧的粉色圆点（编号 1）连到 K采样器 的「Latent图像」圆点（编号 2）；左边四个圆点都有线了"
  - id: l0-seed-42
    src: ../../assets/figures/l0-seed-42.webp
    caption: "K采样器 近景：种子 一栏的数字框标着 42（编号 1），框右边的按钮（编号 2）是下一步要点的"
  - id: l0-seed-fixed
    src: ../../assets/figures/l0-seed-fixed.webp
    caption: "种子框右边的按钮点开后的「自动更新该值」小面板：固定值 / 递增值 / 递减值 / 随机值 四项，「固定值」被标出"
  - id: l0-seed-fixed-done
    src: ../../assets/figures/l0-seed-fixed-done.webp
    caption: "K采样器 近景：小面板已收起，种子一栏仍是 42，种子框右边的按钮（框出）图标是固定值的样子"
  - id: l0-ksampler-values
    src: ../../assets/figures/l0-ksampler-values.webp
    caption: "K采样器 近景：每个控件旁标着取值，种子 42、步数 30、cfg 4.0、采样器名称 euler、调度器 simple、降噪 1.00"
  - id: l0-canvas-sampler
    src: ../../assets/figures/l0-canvas-sampler.webp
    caption: "整幅画布：K采样器 左边连了四条线（薰衣草、橙、橙、粉），参数已填"
  - id: l0-vaedecode-added
    src: ../../assets/figures/l0-vaedecode-added.webp
    caption: "VAE解码 节点近景：左边 Latent（粉）和 vae（玫瑰色）两个输入圆点，右边蓝色的「图像」圆点"
  - id: l0-link-ksampler-decode
    src: ../../assets/figures/l0-link-ksampler-decode.webp
    caption: "K采样器 右侧的粉色圆点（编号 1）连到 VAE解码 的「Latent」圆点（编号 2）"
  - id: l0-link-vae-decode
    src: ../../assets/figures/l0-link-vae-decode.webp
    caption: "加载VAE 右侧的玫瑰色圆点（编号 1）连到 VAE解码 的「vae」圆点（编号 2）：玫瑰色的线横跨画布"
  - id: l0-saveimage-added
    src: ../../assets/figures/l0-saveimage-added.webp
    caption: "保存图像 节点近景：左边蓝色的「图片」输入圆点，文件名前缀 一栏写着 ComfyUI"
  - id: l0-link-decode-save
    src: ../../assets/figures/l0-link-decode-save.webp
    caption: "VAE解码 右侧的蓝色圆点（编号 1）连到 保存图像 的「图片」圆点（编号 2）"
  - id: l0-filename-prefix
    src: ../../assets/figures/l0-filename-prefix.webp
    caption: "保存图像 近景：文件名前缀 已改成 Anima/L0"
  - id: l0-positive-filled
    src: ../../assets/figures/l0-positive-filled.webp
    caption: "Positive 节点近景：文本框里是模板 A 的全文"
  - id: l0-prompt-breakdown
    src: ../../assets/figures/l0-prompt-breakdown.webp
    caption: "模板 A 拆解图：一行提示词按组分段框出并标注，先是质量词（masterpiece、best quality）、安全等级（score_7、safe）、年代与分辨率（newest、highres），再是人数（1girl、solo）、外貌（long black hair、amber eyes）、服饰（white sailor dress、hair ribbon）、动作与构图（standing、looking at viewer、gentle smile、upper body）、场景（outdoors、cherry blossoms、wind、sunlight、depth of field）"
  - id: l0-negative-filled
    src: ../../assets/figures/l0-negative-filled.webp
    caption: "Negative 节点近景：文本框里是负向的全文"
  - id: l0-canvas-prompts
    src: ../../assets/figures/l0-canvas-prompts.webp
    caption: "整幅画布：Positive、Negative 里填好了提示词，文件名前缀已是 Anima/L0，其余和「解码与保存」段末那张一样"
  - id: l0-running
    src: ../../assets/figures/l0-running.webp
    caption: "运行中的画布：Run 栏显示 1 个活动任务，K采样器 节点上有一条进度条"
  - id: l0-output-folder
    src: ../../assets/figures/l0-output-folder.webp
    caption: "输出目录下 Anima 文件夹里的文件列表（按实际目录生成，只列 L0 开头的文件）：一张 L0_00001_.png"
  - id: l0-png-restored
    src: ../../assets/figures/l0-png-restored.webp
    caption: "把 L0_00001_.png 拖回画布之后：9 个节点、9 条线原样出现"
  - id: l0-seed-11
    src: ../../assets/figures/l0-seed-11.webp
    caption: "种子改成 11 之后：K采样器 的种子栏和 保存图像 里新出的图"
  - id: l0-seed-88
    src: ../../assets/figures/l0-seed-88.webp
    caption: "种子 88：K采样器 的种子栏和 保存图像 里新出的图"
  - id: l0-seed-23
    src: ../../assets/figures/l0-seed-23.webp
    caption: "种子 23：K采样器 的种子栏和 保存图像 里新出的图"
  - id: l0-prompt-b
    src: ../../assets/figures/l0-prompt-b.webp
    caption: "种子 42、Positive 换成模板 B：文本框里的三行英文，和 保存图像 里新出的图"
  - id: l0-lab-log
    src: ../../assets/figures/l0-lab-log.webp
    caption: "实验记录本页面：「生成扫描」里变量选 seed、取值填 11, 88, 23，生成了三行（为了一次看全，按表格实际宽度截；页面里表格要横向滚动）"
  - id: l0-lab-log-rows
    src: ../../assets/figures/l0-lab-log-rows.webp
    caption: "实验记录本页面：四行记录都填了目的和结论，最后一行是今日基线，检查结果里没有红色（为了一次看全，按表格实际宽度截；页面里表格要横向滚动）"
  - id: l0-canvas-final
    src: ../../assets/figures/l0-canvas-final.webp
    caption: "整幅画布：练习做完的样子，种子 42，Positive 里是模板 B，保存图像 里是最后出的图"
  - id: l0-seed-a
    src: ../../assets/figures/l0-seed-a.webp
    caption: "种子 11：同一提示词，换了构图"
    group: 种子
  - id: l0-seed-b
    src: ../../assets/figures/l0-seed-b.webp
    caption: "种子 88：同一提示词"
    group: 种子
  - id: l0-seed-c
    src: ../../assets/figures/l0-seed-c.webp
    caption: "种子 23：同一提示词，体会“种子决定构图”"
    group: 种子
  - id: l0-prompt-tags
    src: ../../assets/figures/l0-prompt-tags.webp
    caption: "模板 A（纯标签），种子 42"
    group: 提示词
  - id: l0-prompt-prose
    src: ../../assets/figures/l0-prompt-prose.webp
    caption: "模板 B（自然语言），种子 42"
    group: 提示词
transfers: true
sources:
  - badge: 官方
    url: https://github.com/Comfy-Org/workflow_templates/blob/main/templates/image_anima_base_v1.json
    note: 官方 Anima Base v1 模板的节点与默认值（30 步 / CFG 4 / euler / simple）
  - badge: 官方
    url: https://huggingface.co/circlestone-labs/Anima
    note: 模型卡（分辨率 16 的倍数、er_sde 推荐）
  - badge: 源码
    url: https://github.com/comfyanonymous/ComfyUI/blob/master/nodes.py
    note: CLIPLoader 的 type 下拉里没有 anima，官方模板用 stable_diffusion
  - badge: 源码
    url: https://github.com/comfyanonymous/ComfyUI/blob/master/comfy/supported_models.py
    note: Anima 为 flow-matching，bf16 为主；fp16 显存估算系数 ×1.4
verified: 2026-11-24
---

## 空白工作流

从一张空白的开始，不碰官方模板。

#### 第 1 步 点顶栏的「+」

点工作流标签页右边的「+」。

你会看到：多了一个叫 Unsaved Workflow 的新标签页，名字后面可能带 (2)、(3)，没关系。画布是空的。

不对的话：右下角的「小地图」挡住了要放节点的位置，点它右上角的 ×。

![l0-new-tab](figure:l0-new-tab)

顶栏上的每个标签是一张独立的工作流，叫工作流标签页，这一课搭的所有东西都摆在当前这张里。中间那块深色网格叫画布，节点和连线都放在它上面。顶栏右边的「活动任务」显示排队和运行中的任务数。右下角的「小地图」是整张画布的缩略图，挡地方就点它右上角的 ×，课文截图里它是收起来的。

#### 第 2 步 按 `Ctrl+S`

按 `Ctrl+S`，给这张工作流起名字。

你会看到：弹出「保存工作流」对话框。输入框里预填着这张标签页的名字（Unsaved Workflow，可能带 (2)），而且已经全选了。

![l0-save-dialog](figure:l0-save-dialog)

#### 第 3 步 输入 `L0`，点「确认」

输入 `L0`，点「确认」。

你会看到：对话框消失，标签页的名字变成 L0。以后每搭一段就按一次 `Ctrl+S`。

![l0-tab-renamed](figure:l0-tab-renamed)

## 三个加载器

Anima 是拆分模型，画画的、读提示词的、还原图片的是三个文件，各用一个加载器读进来。

#### 第 4 步 双击画布中间的空白处

在画布中间的空白处双击。

你会看到：屏幕中间弹出一个搜索框，输入框里光标在闪，下面是一长串节点的列表。

![l0-search-empty](figure:l0-search-empty)

#### 第 5 步 输入 `UNETLoader`

输入 `UNETLoader`。

你会看到：列表只剩几条，第一条是「UNet加载器」。

不对的话：一条都没有，看输入法是不是在中文状态。

![l0-search-unetloader](figure:l0-search-unetloader)

#### 第 6 步 按回车

按回车，加的是第一条。

你会看到：搜索框消失，一个 UNet加载器 节点贴在鼠标下面，鼠标动它也跟着动。

![l0-node-follows-cursor](figure:l0-node-follows-cursor)

这个带标题的小方块叫节点。每个节点只做一件事：把左边收进来的东西加工一下，从右边交出去。UNet加载器 只负责读一个模型文件。一张能出图的工作流，就是 9 个这样的节点用线连起来。

#### 第 7 步 把节点移到画布左上角，点一下

移动鼠标，把节点带到画布左上角，点一下。

你会看到：节点停在那里，鼠标再动它也不动了。

![l0-unet-placed](figure:l0-unet-placed)

节点右边那个薰衣草色的小圆点叫端口。端口在节点两侧，左边的进、右边的出，颜色代表传的是什么类型。只有同色的端口才能连，接不上的线就是真的不兼容，不用硬试。

#### 第 8 步 点「UNet名称」下拉框，选 `anima-base-v1.0.safetensors`

点节点上的「UNet名称」下拉框，选 `anima-base-v1.0.safetensors`。

你会看到：下拉收起，框里显示 anima-base-v1.0.safetensors。画布缩得小时框里只显示前半截，全名看右侧面板的「参数」。

不对的话：列表里没有这个文件，回[准备课](/lessons/00-01-setup/)把三个模型文件放好，放好后按 `R` 刷新。

![l0-unet-dropdown](figure:l0-unet-dropdown)

这个薰衣草色的端口叫「模型」，传的是 MODEL，也就是负责画画的模型。后面的 K采样器 拿它来画；换成别的模型文件，画风就跟着变。节点底下的「显示高级输入」里还有一栏权重类型，保持默认不动。

#### 第 9 步 加一个 加载CLIP，选好文件和类型

在 UNet加载器 下方双击空白处，输入 `CLIPLoader`，回车，把节点放到 UNet加载器 正下方点一下。然后把「CLIP名称」选成 `qwen_3_06b_base.safetensors`，「类型」选成 `stable_diffusion`。

你会看到：一个 加载CLIP 节点，两个下拉框分别是 qwen_3_06b_base.safetensors 和 stable_diffusion，右边有一个黄色的圆点。

![l0-cliploader-values](figure:l0-cliploader-values)

加载CLIP 右边黄色的端口传的是 CLIP，也就是读提示词的模型。你写的英文先交给它，变成模型能懂的数字。没有它，模型不知道要画什么。

#### 第 10 步 加一个 加载VAE，选好文件

同样再加一个：双击空白处，输入 `VAELoader`，回车，放到 加载CLIP 正下方点一下。然后把「vae名称」选成 `qwen_image_vae.safetensors`。

你会看到：一个 加载VAE 节点，右边有一个玫瑰色的圆点。

![l0-vaeloader-value](figure:l0-vaeloader-value)

加载VAE 右边玫瑰色的端口传的是 VAE，负责在压缩小图和能看的图之间来回转换。模型是在压缩小图上画的，最后一步靠它还原成图片。不接它，出来的就是一张黑图。

**三个文件各归各的加载器，选错了后面会报错或出乱图。** 现在画布上是这样：

![l0-canvas-loaders](figure:l0-canvas-loaders)

## 提示词编码

提示词要先变成模型能读的东西，这一步交给 CLIP文本编码。正向一个，负向一个。

**从输出圆点拖到空白处松手，是加下游节点最快的办法。**

#### 第 11 步 按住 加载CLIP 右边的黄色圆点，拖到空白处松手

把鼠标移到 加载CLIP 右边的黄色圆点上，按住左键往右拖，在空白处松手。

你会看到：弹出一个搜索框，顶上多了一个带黄点的筛选标签「输入: CLIP」，列表里只剩能接 CLIP 的节点。

![l0-link-search](figure:l0-link-search)

从一个端口拉到另一个端口的线叫连线，把数据从左边送到右边，一条线只传一种类型的东西。整张工作流的数据就这样一站一站往下走：加载、编码、采样、解码、保存。这一课只有同色的端口才能连。

#### 第 12 步 输入 `CLIPTextEncode`，回车，把节点放到右边点一下

输入 `CLIPTextEncode`，回车，把节点放到 加载CLIP 的右边点一下。

你会看到：一个半透明的 CLIP文本编码 节点出现在圆点旁边，压着 加载CLIP。一条黄线已经连到它左边的 clip 圆点。它跟着鼠标走，但不在鼠标正下方，带到右边点一下才放下。

不对的话：放下后线是白色的，是节点还选中着；在空白处点一下就变回黄色。

![l0-textencode-connected](figure:l0-textencode-connected)

CLIP文本编码 把一段提示词变成模型能读的东西。它右边橙色的端口叫「条件」，传的是 CONDITIONING：一串数字，告诉 K采样器 往哪个方向画。后面会加两个这样的节点：一个写想要的，一个写不想要的，都要接到采样器上。

#### 第 13 步 双击节点的标题

双击节点的标题「CLIP文本编码」。

你会看到：标题变成一个输入框，里面的字全选着。

![l0-title-edit](figure:l0-title-edit)

#### 第 14 步 输入 `Positive`，回车

输入 `Positive`，回车。

你会看到：节点改名成 Positive。

![l0-renamed-positive](figure:l0-renamed-positive)

#### 第 15 步 再加一个 CLIP文本编码，改名 `Negative`

在 Positive 下方双击空白处，输入 `CLIPTextEncode`，回车，放到 Positive 正下方点一下。再双击它的标题，输入 `Negative`，回车。

你会看到：第二个节点改名成 Negative，还没连线。

![l0-negative-added](figure:l0-negative-added)

#### 第 16 步 连 加载CLIP 到 Negative 的线

从 加载CLIP 右边的黄色圆点按住左键，拖到 Negative 左边的黄色圆点上松手。

你会看到：第二条黄线连上了。一个输出可以连到几个输入。

不对的话：松手后弹出的是搜索框，不是连线。那是没对准圆点，线拖到了空白处。按 Esc 关掉搜索框，对准圆点重拖。

![l0-link-clip-negative](figure:l0-link-clip-negative)

![l0-canvas-encoded](figure:l0-canvas-encoded)

## 起始画布

#### 第 17 步 加一个 空Latent图像，把尺寸改成 1024

在 加载VAE 下方双击空白处，输入 `EmptyLatentImage`，回车，放到 加载VAE 正下方点一下。点「宽度」的数字框，直接输入 `1024`，回车；「高度」同样。

你会看到：空Latent图像 节点的 宽度、高度 两栏都是 1024，批量大小 是 1，右边一个粉色圆点。

不对的话：数字接在了原来后面。先 `Ctrl+A` 全选，再输入。

![l0-emptylatent-values](figure:l0-emptylatent-values)

空Latent图像 右边粉色的端口传的是 LATENT，叫压缩小图。模型不在像素上画，而是在这张小图上画，画完再由 VAE 还原成图片；1024×1024 的图在 Latent 里只有 128×128，所以画得快。空Latent图像 给的是一张全空的小图当起点，宽度、高度 就是最后出图的尺寸。Anima 在 1 MP 左右画得最好，再大容易出现重复人像、构图乱。批量大小 是一次出几张，每张的噪声不同；练习时保持 1，省显存也好对比。

## 采样

K采样器 是整条管线的心脏，六个参数都在它身上。先把四条线连上，再填参数。

#### 第 18 步 加一个 K采样器

在 Positive 右边双击空白处，输入 `KSampler`，回车，放到 Positive、Negative 的右边点一下。

你会看到：K采样器 节点，左边四个输入圆点，右边一个粉色圆点，下面六栏参数。

![l0-ksampler-added](figure:l0-ksampler-added)

K采样器 是真正画画的地方：看着两个条件，在压缩小图上一步步去掉噪声，一团噪声最后变成一张画。下面六个参数管的都是这个过程。

#### 第 19 步 连「模型」这条线

从 UNet加载器 右边的薰衣草色圆点按住左键，拖到 K采样器 左边的「模型」圆点上松手。

你会看到：一条薰衣草色的线连上了。

![l0-link-model](figure:l0-link-model)

#### 第 20 步 连「正面条件」这条线

从 Positive 右边的橙色圆点按住左键，拖到 K采样器 的「正面条件」圆点上松手。

你会看到：一条橙线连上了。

![l0-link-positive](figure:l0-link-positive)

#### 第 21 步 连「负面条件」这条线

从 Negative 右边的橙色圆点按住左键，拖到 K采样器 的「负面条件」圆点上松手。

你会看到：第二条橙线连上了。

![l0-link-negative](figure:l0-link-negative)

#### 第 22 步 连「Latent图像」这条线

从 空Latent图像 右边的粉色圆点按住左键，拖到 K采样器 的「Latent图像」圆点上松手。

你会看到：一条粉线连上了。K采样器 左边四个圆点都有线了。

![l0-link-latent](figure:l0-link-latent)

**种子固定的图才能复现，以后每一次对比都靠它。**

#### 第 23 步 把种子改成 `42`

点「种子」的数字框，输入 `42`，回车。

你会看到：种子 一栏显示 42。

![l0-seed-42](figure:l0-seed-42)

种子是一个数字，决定从哪团噪声开始画。同一个种子加同样的设置，出同一张图。换了种子，构图就变，提示词和尺寸都没动也一样。所以做对比时固定它，找构图时再换。

#### 第 24 步 点种子框右边的按钮

点种子框右边的按钮。

你会看到：弹出一个写着「自动更新该值」的小面板，四项是 固定值 / 递增值 / 递减值 / 随机值。

![l0-seed-fixed](figure:l0-seed-fixed)

#### 第 25 步 选「固定值」

在小面板里点「固定值」，再按 `Esc` 把面板关掉。

你会看到：面板里「固定值」被选中，种子框右边的按钮变成铅笔图标，种子停在 42。面板不会自己收起。以后每次运行种子都不变。

![l0-seed-fixed-done](figure:l0-seed-fixed-done)

#### 第 26 步 填 K采样器 剩下的五栏

照着图填：步数 `30`、cfg `4`、采样器名称 `euler`、调度器 `simple`、降噪 `1.00`。数字框点一下直接输，回车确认；下拉框点开选。

你会看到：六栏从上到下是 42、30、4.0、euler、simple、1.00。

![l0-ksampler-values](figure:l0-ksampler-values)

这五栏各管什么，调大调小画面怎么变：

| 参数 | 它管什么 | 调大 / 调小 |
|---|---|---|
| 步数 | 一共画多少遍 | 小了快，但画面糙、像没画完；大了慢，细节更干净。30 够用，40 出成品 |
| cfg | 提示词的话听几分 | 小了更自由，可能不听话；大了更听话，但颜色过饱和、线条发硬。3 到 5 之间合适 |
| 采样器名称 | 每一步用什么方法去噪 | 换一个，画风和细节就不一样。先用 euler，下一阶段用对照图选 |
| 调度器 | 每一步去掉多少噪声的节奏：先去多还是后去多 | 和采样器搭配着影响画面，先固定 simple |
| 降噪 | 重画多少 | 1 是从头全画；图生图时调到 0.4 到 0.6，只改原图的一部分。文生图保持 1 |

![l0-canvas-sampler](figure:l0-canvas-sampler)

## 解码与保存

K采样器 出来的还是压缩小图，要还原成能看的图再存盘。

#### 第 27 步 加一个 VAE解码

在 K采样器 右边双击空白处，输入 `VAEDecode`，回车，放到 K采样器 的右边点一下。

你会看到：VAE解码 节点，左边 Latent（粉）和 vae（玫瑰色）两个圆点，右边一个蓝色的「图像」圆点。

不对的话：右边放不下了，再往右是右侧面板。先用滚轮向下滚把画布缩到 60% 左右（右下角显示百分比），再放；已经放下的，拖标题栏把它挪到 K采样器 右边。

![l0-vaedecode-added](figure:l0-vaedecode-added)

VAE解码 右边蓝色的端口叫「图像」，传的是 IMAGE，也就是能看的像素图。保存图像 把它写成 PNG，并把这张工作流嵌进去。

#### 第 28 步 连 K采样器 到 VAE解码 的线

从 K采样器 右边的粉色圆点按住左键，拖到 VAE解码 的「Latent」圆点上松手。

你会看到：一条粉线连上了。

![l0-link-ksampler-decode](figure:l0-link-ksampler-decode)

#### 第 29 步 连 加载VAE 到 VAE解码 的线

从 加载VAE 右边的玫瑰色圆点按住左键，拖到 VAE解码 的「vae」圆点上松手。

你会看到：一条玫瑰色的线从左边横跨画布连上了。

不对的话：拖不过去这么远。先用滚轮把画布缩小，连完再放大。

![l0-link-vae-decode](figure:l0-link-vae-decode)

#### 第 30 步 加一个 保存图像

在 VAE解码 右边双击空白处，输入 `SaveImage`，回车，放到 VAE解码 的右边点一下。

你会看到：保存图像 节点，左边一个蓝色的「图片」圆点，一栏「文件名前缀」写着 ComfyUI。

不对的话：右边又放不下了。再往下滚一两格缩小画布；已经放下的节点，拖标题栏把它挪到 VAE解码 右边。

![l0-saveimage-added](figure:l0-saveimage-added)

#### 第 31 步 连 VAE解码 到 保存图像 的线

从 VAE解码 右边的蓝色圆点按住左键，拖到 保存图像 的「图片」圆点上松手。

你会看到：一条蓝线连上了。现在一共 9 个节点、9 条线。

![l0-link-decode-save](figure:l0-link-decode-save)

#### 第 32 步 把文件名前缀改成 `Anima/L0`

点「文件名前缀」的文本框，`Ctrl+A` 全选，输入 `Anima/L0`，回车。

你会看到：框里显示 Anima/L0。斜杠前面是子文件夹，后面是文件名开头。图会存进输出目录的 Anima 文件夹，文件名以 L0 开头。

![l0-filename-prefix](figure:l0-filename-prefix)

按 `Ctrl+S` 存一下。

![l0-pipeline](figure:l0-pipeline)

**记住这条管线，后面每一级都是在它上面加节点。**

## 正向与负向

要填的全文都在这里，照抄就行。

#### 第 33 步 把模板 A 粘进 Positive

点 Positive 里的「文本」框，粘贴下面这段：

```
masterpiece, best quality, score_7, newest, highres, safe, 1girl, solo, long black hair, amber eyes, white sailor dress, hair ribbon, standing, looking at viewer, gentle smile, upper body, outdoors, cherry blossoms, wind, sunlight, depth of field
```

你会看到：文本框里填进了模板 A 的全部词。

![l0-positive-filled](figure:l0-positive-filled)

这段提示词长这样：

![l0-prompt-breakdown](figure:l0-prompt-breakdown)

每个词管什么、正向怎么写，规则在[提示词基础](/lessons/01-03-prompt-basics/)。

#### 第 34 步 把负向粘进 Negative

点 Negative 里的「文本」框，粘贴下面这段：

```
worst quality, low quality, score_1, score_2, score_3, blurry, jpeg artifacts, sepia
```

你会看到：文本框里填进了负向的全部词。

![l0-negative-filled](figure:l0-negative-filled)

负向写的是不想要的东西：质量最低的几档、模糊、压缩痕迹、整体泛黄。这是官方模板默认的一串，照抄就行。Anima 对负向敏感，不要往上堆词，堆多了反而抹掉细节。

![l0-canvas-prompts](figure:l0-canvas-prompts)

按 `Ctrl+S` 存一下。

## 运行

#### 第 35 步 点「运行」

点画布上方 Run 栏里的「运行」，它让整张工作流从头到尾跑一遍。按 `Ctrl+Enter` 也一样。

你会看到：Run 栏显示 1 个活动任务，K采样器 节点上出现一条进度条。

![l0-running](figure:l0-running)

#### 第 36 步 等进度条走完

等进度条走完。

你会看到：保存图像 节点里出现一张图，和下面这张一样。

不对的话：保存图像 只露出半截，被右侧面板挡着。在空白处按住左键往左拖动画布，让它整个露出来。

不对的话：出图全黑，是 vae 那条线没接，回第 29 步。报错的内容看右侧面板的「问题」页。

![l0-expected](figure:l0-expected)

#### 第 37 步 打开输出文件夹

在文件管理器里打开输出目录下的 `Anima` 文件夹。输出目录是 `ComfyUI/output/`；桌面版默认在 `%LOCALAPPDATA%\Comfy-Desktop\ComfyUI-Shared\output\`，旧版在 `%USERPROFILE%\ComfyUI-Shared\output\`。装 Desktop 时改过位置，就在你选的那个目录里的 `ComfyUI-Shared\output\`。

你会看到：一张 `L0_00001_.png`，序号从 1 往后排；以前出过 L0 的图，就从下一个数接着排。

![l0-output-folder](figure:l0-output-folder)

#### 第 38 步 点「+」再新建一张空白工作流

点顶栏的「+」。

你会看到：多了一个空白的 Unsaved Workflow 标签页，原来的 L0 标签页还在。

![l0-new-tab-l0](figure:l0-new-tab-l0)

#### 第 39 步 把 PNG 拖回画布

切到新标签页，把刚出的那张 PNG（`L0_00001_.png`）拖到画布上。

你会看到：工作流在一个新标签页里打开，标签名就是文件名。画布上是和刚才一样的 9 个节点、9 条线，参数都在。刚新建的空白标签页用不上，可以关掉，后面的练习就在新标签页上做。PNG 里存着工作流，这就是以后分享工作流的办法。

![l0-png-restored](figure:l0-png-restored)

## 练习

下面每次只改一个地方，改完和页尾的对照图比一比。

**一次只改一个变量。**

#### 第 40 步 只把种子改成 `11`，再运行

把 K采样器 的种子改成 `11`，点「运行」。

你会看到：换了构图的一张图，和页尾「种子」组第一张一样。

![l0-seed-11](figure:l0-seed-11)

#### 第 41 步 只把种子改成 `88`，再运行

把种子改成 `88`，点「运行」。

你会看到：又换了一个构图，和页尾「种子」组第二张一样。

![l0-seed-88](figure:l0-seed-88)

#### 第 42 步 只把种子改成 `23`，再运行

把种子改成 `23`，点「运行」。

你会看到：第三个构图，和页尾「种子」组第三张一样。

![l0-seed-23](figure:l0-seed-23)

三张的提示词、尺寸、步数都没动，只有构图在变。种子决定从哪团噪声开始画。

#### 第 43 步 把种子改回 `42`，只换提示词再运行

把种子改回 `42`。删掉 Positive 里的文字，粘贴下面这段，点「运行」：

```
An anime illustration of a young woman with long black hair and amber eyes, standing under a cherry tree in full bloom. She wears a white sailor dress with a red ribbon, and petals drift around her in the wind. Warm afternoon sunlight falls on her face, and the background is soft and out of focus.
```

你会看到：还是樱花树下的水手服少女，光线变暖，画法更像动画截图。和页尾「提示词」组第二张一样。

![l0-prompt-b](figure:l0-prompt-b)

#### 第 44 步 用「生成扫描」记下三行种子记录

打开[实验记录本](/tools/lab-log/)。在「生成扫描」里变量选 seed，取值填 `11, 88, 23`（逗号或换行分隔），点「生成扫描」。

你会看到：表里多了三行，只有 seed 一列不同。

![l0-lab-log](figure:l0-lab-log)

#### 第 45 步 补上模板 B 那一行，写今日基线

点「+ 新实验」再加一行：seed 填 `42`，提示词（摘要）列写“模板 B”。四行的 目的 与 结论（好 / 坏 / 为什么）两列手写，文件名或目录列写 `Anima/L0`。最后点「+ 今日基线」。

你会看到：四行记录加一条今日基线，检查结果里没有红色。

![l0-lab-log-rows](figure:l0-lab-log-rows)

![l0-canvas-final](figure:l0-canvas-final)

## 总结

你从一张空白工作流搭出了文生图的最短管线：9 个节点、9 条线。顺序是 加载 三个文件，把提示词编码成条件，放一张空的压缩小图，K采样器 在上面画，解码成图，保存。后面每一级都是在它上面加节点。

**这一课只认这几个名字，做完再回来对一遍。**

界面上的词：

| 名字 | 它是什么，起什么作用 | 在哪 |
|---|---|---|
| 画布 | 中间那块深色网格，节点和连线都摆在上面 | 整个中间区域 |
| 节点 | 一个带标题的小方块，只做一件事：左边收、加工、右边交 | 画布上 |
| 端口 | 节点两侧的小圆点，左进右出，颜色代表类型；同色才能连 | 每个节点两侧 |
| 连线 | 把数据从左边送到右边，一条线只传一种类型 | 端口与端口之间 |
| 运行 | 让整张工作流从头到尾跑一遍，出一张图 | 画布上方 Run 栏里的「运行」按钮 |
| 工作流标签页 | 顶栏上的一个个标签，每个是一张独立的工作流；旁边的「+」新建一个 | 顶栏左上 |

| 名字 | 它是什么，起什么作用 | 在哪 |
|---|---|---|
| 模型 MODEL（薰衣草色） | 负责画画的模型，换文件就换画风 | UNet加载器 右侧 |
| CLIP（黄色） | 读提示词的模型，把英文变成模型能懂的数字 | 加载CLIP 右侧 |
| VAE（玫瑰色） | 在压缩小图和能看的图之间转换；不接出黑图 | 加载VAE 右侧 |
| 条件 CONDITIONING（橙色） | 提示词变成的数字，告诉采样器往哪画；正向要的、负向不要的 | CLIP文本编码 右侧 |
| Latent LATENT（粉色） | 压缩小图，模型在上面画，画完由 VAE 还原 | 空Latent图像、K采样器 右侧 |
| 图像 IMAGE（蓝色） | 能看的像素图 | VAE解码 右侧 |

| 名字 | 它是什么，起什么作用 | 在哪 |
|---|---|---|
| 种子 | 从哪团噪声开始画；同种子同设置出同一张，换种子换构图 | K采样器 第 1 栏 |
| 步数 | 画多少遍；少了快而糙，多了慢而干净 | K采样器 第 2 栏 |
| cfg | 提示词的话听几分；低了自由，高了听话但发硬 | K采样器 第 3 栏 |
| 采样器名称 | 每一步怎么去噪；换一个画风就变 | K采样器 第 4 栏 |
| 调度器 | 每一步去掉多少噪声；和采样器搭配影响画面 | K采样器 第 5 栏 |
| 降噪 | 重画多少；1 是全画，图生图时调低 | K采样器 第 6 栏 |

这一课加的 9 个节点。界面上显示的是中文名，搜索框里输的是英文类名：

| 节点（搜索用的类名） | 一句话 |
|---|---|
| [UNet加载器](/nodes/UNETLoader/)（`UNETLoader`） | 读入会画画的模型文件 |
| [加载CLIP](/nodes/CLIPLoader/)（`CLIPLoader`） | 读入读提示词的模型文件 |
| [加载VAE](/nodes/VAELoader/)（`VAELoader`） | 读入还原图片的部件 |
| [CLIP文本编码](/nodes/CLIPTextEncode/)（`CLIPTextEncode`），两个 | 把一段提示词变成条件；正向、负向各一个 |
| [空Latent图像](/nodes/EmptyLatentImage/)（`EmptyLatentImage`） | 给一张空白的压缩小图当起点 |
| [K采样器](/nodes/KSampler/)（`KSampler`） | 在小图上一步步把画面画出来 |
| [VAE解码](/nodes/VAEDecode/)（`VAEDecode`） | 把压缩小图还原成能看的图 |
| [保存图像](/nodes/SaveImage/)（`SaveImage`） | 把图存成 PNG |

## 页尾速查

### 参数与取值

下表的数值都是起点值，用固定种子出过图、看过结果再改。

| 参数 | 取值 | 说明 |
|---|---|---|
| 画布尺寸 | 1024×1024 起步 | 宽高都必须是 8 的倍数，这是节点限制。Anima 建议 16 的倍数：官方模板的 `ResolutionSelector.multiple=16`，kohya 的训练桶步长也是 16 |
| 批量大小 | 1 | 同一批次里每张的噪声不同。调参时保持 1，省显存，结果也可控 |
| 步数 | 30 | 30 够用，40 出成品 |
| cfg | 4 | 甜点在 3 到 5 之间。画面过饱和、线条发硬，就是偏高了 |
| 采样器名称 / 调度器 | `euler` / `simple`（模板默认）或 `er_sde`（作者默认） | 采样器会明显影响画风，下一阶段用对照图选 |
| 种子 | 42，选「固定值」 | 对照时不动它，找构图时再换 |
| 正向 | 模板 A 或 B | 两种都试一次 |
| 负向 | 见第 34 步 | 模板默认 |

三个版本完整的参数基线见[三版本参数基线](/resources/param-baseline/)。

### 常见问题

| 现象 | 原因 / 处理 | 回到 |
|---|---|---|
| 三个加载器变成橙色、带“问题”角标 | 文件没下或放错目录，对照[准备课](/lessons/00-01-setup/)的目录表。放好后按 `R` | 第 8 步 |
| 下拉里没有要选的文件 | 按 `R` 刷新。子文件夹里的文件可能检测不到，手动在节点里选 | 第 8 步 |
| 搜索框里搜不到类名 | 输入法在中文状态，切到英文再输 | 第 5 步 |
| 回车后节点一直跟着鼠标 | 它要你点一下才放下。把节点带到要放的位置，点一下空白处 | 第 7 步 |
| 节点或圆点被面板盖住，拖圆点没反应 | 小地图挡的，点它右上角的 ×。「任务队列」面板挡的（用过一段时间的 ComfyUI 才有，刚做完准备课的人没有）：点面板右上角的「⋯」，取消勾选「停靠的作业历史」，它变成左侧一条「任务历史」栏，点那栏右上角的 × 关掉 | 第 1 步 |
| 新节点没地方放 | 窗口不够宽。滚轮向下滚把画布缩到 60% 左右，再拖标题栏挪节点 | 第 27 步 |
| 两个端口连不上 | 颜色不同就是类型不同。照第 19 步的图检查连的是不是那个圆点 | 第 19 步 |
| 每次运行出的图都不一样 | 种子没固定。点种子框右边的按钮，选「固定值」 | 第 25 步 |
| 出图全黑 | VAE解码 的 vae 没接 | 第 29 步 |
| 出的图和课文里的不一样 | 先核对种子是不是 42 并选了「固定值」，再核对提示词是不是全文照抄 | 第 23 步 |
| 改了数字，出的图和对照图不一样 | 数字接在了原来后面。点数字框后按 `Ctrl+A` 再输 | 第 40 步 |
| 显存不足 | 降到 768×1024 一类约 0.8 MP 的尺寸。权重类型保持默认，Anima 以 bf16 为主，fp16 的显存估算系数反而更高 | 第 17 步 |
| 出图重复人像 / 构图乱 | 分辨率保持在约 1 MP | 第 17 步 |
| 节点和课文里的图画得不一样 | 你看到的是传统画布节点。回[准备课第 2 步起](/lessons/00-01-setup/#第-2-步-点左下角的设置)把 Nodes 2.0 打开（设置里的 Modern Node Design 开关），再刷新页面 | 准备课第 2 步 |
| 点「运行」后右侧面板「问题」页有报错 | 看报错指向哪个节点，回到加那个节点的那一步重做 | 第 35 步 |
