---
title: 装好 ComfyUI，出第一张图
stage: 0
order: 1
summary: "学完你能装好 ComfyUI，用官方模板出第一张图，把 Anima 的三个模型文件放对目录，并建起自己的实验记录本。"
levels: []
days: [1]
promptTrack: false
prerequisites: []
nodes:
  - UNETLoader
  - CLIPLoader
  - VAELoader
  - CheckpointLoaderSimple
tags: []
deliverable: "用官方模板出的第一张图，以及建好的实验记录本（E001 空表）。"
acceptance:
  - ComfyUI 已更新到最新版
  - 设置里的 Nodes 2.0 已打开，界面和课文里的截图一个样子
  - 模板库里能搜到“Anima Base v1”，模板已加载到画布上
  - 三个模型文件和 Turbo LoRA 放在正确目录，右侧面板“问题”里没有缺失模型
  - 按课文做出的第一张图，和课文里那张一致
  - 知道出的图存在哪个目录
  - 把生成的 PNG 拖回画布，看到了内嵌的工作流
  - 能说出 ComfyUI 的五个概念：节点、连线、画布、工作流、运行
  - 能按顺序说出一张图生成的六个阶段
  - 实验记录本建好，字段与“实验记录模板”一致
figures:
  - id: setup-ui
    src: ../../assets/figures/setup-ui.webp
    caption: "ComfyUI 的整屏：① 左侧栏（主菜单、节点、模型、工作流、模板），② 顶栏（工作流标签页和旁边的「+」），③ Run 栏（批量次数、「运行」、队列模式），④ 右侧面板（选中节点的参数 / 信息 / 设置）。图里画布上是一张搭好的工作流，只为标出四个区域；你刚打开时画布是空的，④ 右侧面板也是收着的，到第 9 步才展开"
  - id: setup-settings-open
    src: ../../assets/figures/setup-settings-open.webp
    caption: "点左下角「设置」后弹出的设置页，占满整个窗口：左上的搜索框（编号 1），下面一列分类，右边是设置项。图里 Comfy 分类下各个开关是作者机器上的状态，你第一次打开时不一定一样"
  - id: setup-settings-search
    src: ../../assets/figures/setup-settings-search.webp
    caption: "设置页近景：搜索框（编号 1）里输 Nodes 2.0 之后，设置项只剩「现代节点设计（Nodes 2.0）」一项，它右边的开关（编号 2）还是关着的"
  - id: setup-settings-nodes2
    src: ../../assets/figures/setup-settings-nodes2.webp
    caption: "设置页近景：「现代节点设计（Nodes 2.0）」右边的开关（编号 1）已打开"
  - id: setup-refreshed
    src: ../../assets/figures/setup-refreshed.webp
    caption: "按 F5 之后的整屏：画布上是一张自带的工作流，十来个节点，其中一个节点是橙色的，右上角有一条“xx 缺失”的提示，「运行」旁多了个警告图标。节点里的文件名和提示里缺的文件名每台机器不一样，都不用管；第 8 步的模板会另开一张标签页"
  - id: setup-template-browser
    src: ../../assets/figures/setup-template-browser.webp
    caption: "点侧栏「模板」后弹出的浏览对话框，占满整个窗口：右上的搜索框（编号 1），左边一列分类，下面一格一格的模板缩略图，每张写着名字"
  - id: setup-template-search
    src: ../../assets/figures/setup-template-search.webp
    caption: "模板浏览对话框近景：搜索框（编号 1）里输 Anima 之后，列表里剩几张带 Anima 的模板，「Anima Base v1：文生图」那张被标出（编号 2），混在里面的「Wan Animate 2：动作迁移」没标"
  - id: setup-template
    src: ../../assets/figures/setup-template.webp
    caption: "第一次加载模板后的画布（四个文件都还没下时的样子）：左边一张 Markdown Note 便签，中间是橙色的子图「Text to Image (Anima Base v1.0)」，左边连着 分辨率选择器，右边连着 保存图像。子图底部的「问题」角标（编号 2）说明缺模型，缺的四个文件名在子图里标红；右上角的提示“发现 4 个问题”（编号 1），下一步点它的「查看详情」。模型放好之后子图不是橙色，见第 12 步的图"
  - id: setup-missing
    src: ../../assets/figures/setup-missing.webp
    caption: "点提示里的「查看详情」之后：提示条收起，右侧面板切到「问题」页（编号 2），列出缺的四个文件和各自该放的目录与大小：三个模型文件加子图里 Turbo 开关用的 anima-turbo-lora-v0.2.safetensors。每行点文件名是它的模型页面，旁边有「复制链接」、「下载」和「在画布上定位节点」，底部还有「全部下载」；这一课不用「下载」按钮，第 10、11 步自己下、自己放进目录（LoRA 在另一个官方仓库）。左上角的子图还是橙色，缺的文件名标红。是在浏览器里按第一次加载的样子拍的，Desktop 里几乎一样"
  - id: setup-download-files
    src: ../../assets/figures/setup-download-files.webp
    caption: "两个官方仓库的文件列表拼起来：上面三张是模型卡「Files and versions」页里 split_files 下的三个子文件夹，各下框出的那一行；最下面一张是 LoRA 仓库 Anima-Official-LoRAs 的根目录，下 anima-turbo-lora-v0.2.safetensors。每行右边的下载图标（箭头）就是下载。diffusion_models 里还有 aesthetic、preview、turbo 的版本，LoRA 仓库里还有 v0.1，别选错"
  - id: setup-model-dirs
    src: ../../assets/figures/setup-model-dirs.webp
    caption: "模型目录的目录树（画出来的示意图，不是截图）：models/ 下的 diffusion_models/、text_encoders/、vae/、loras/ 四个文件夹，各放进哪个文件"
  - id: setup-models-found
    src: ../../assets/figures/setup-models-found.webp
    caption: "按 R 之后的画布：子图节点（框出）不再是橙色，「问题」角标消失，右上角的提示也没了，和第 8 步那张对照着看"
  - id: setup-prompt-example
    src: ../../assets/figures/setup-prompt-example.webp
    caption: "子图节点上半部近景：positive_prompt 文本框（编号 1）里是模板自带的示例提示词，下面一格是 negative_prompt（编号 2）"
  - id: setup-seed-menu
    src: ../../assets/figures/setup-seed-menu.webp
    caption: "子图节点下半部近景：种子框里的 755918130909406（编号 1），框右边的按钮（编号 2）点开后弹出的「自动更新该值」小面板，四项是 固定值 / 递增值 / 递减值 / 随机值。模板默认选的是「随机值」（右边的 ⓘ），下一步要点的「固定值」框出（编号 3）"
  - id: setup-seed-fixed
    src: ../../assets/figures/setup-seed-fixed.webp
    caption: "子图节点下半部近景：小面板已收起，种子仍是 755918130909406，种子框右边的按钮（框出）图标变成铅笔，是固定值的样子"
  - id: setup-resolution
    src: ../../assets/figures/setup-resolution.webp
    caption: "分辨率选择器 近景：「宽高比」下拉框（编号 1）是 1:1 (Square)，百万像素是 1.00，最下面一行 1024 × 1024 1.00 MP（编号 2）"
  - id: setup-running
    src: ../../assets/figures/setup-running.webp
    caption: "运行中的画布：Run 栏显示 1 个活动任务，子图节点上有一条进度条"
  - id: setup-expected
    src: ../../assets/figures/setup-first.webp
    caption: "照课文做出来的图：模板自带的示例提示词、种子 755918130909406、宽高比 1:1。蓝黑白的赛博朋克男性半身像，发光的青色眼睛，背景是电路"
  - id: setup-output-folder
    src: ../../assets/figures/setup-output-folder.webp
    caption: "输出目录的文件列表（按实际出的那张生成，不是文件管理器截图）：一张 Anima_00001_.png。模板的前缀 Anima 没有斜杠，图直接存在输出目录下，不另建文件夹"
  - id: setup-png-restored
    src: ../../assets/figures/setup-png-restored.webp
    caption: "把 Anima_00001_.png 拖到画布上之后：多出一个叫 Anima_00001_ 的标签页（框出，文件名去掉了 .png），画布上是模板那几样东西，子图里的种子和提示词都在"
  - id: setup-first
    src: ../../assets/figures/setup-first.webp
    caption: "用模板示例提示词出的第一张图"
    group: 第一张图
transfers: false
sources:
  - badge: 官方
    url: https://huggingface.co/circlestone-labs/Anima
    note: 模型卡（版本、许可、硬件）
  - badge: 官方
    url: https://huggingface.co/circlestone-labs/Anima-Official-LoRAs
    note: 官方 LoRA 仓库，模板子图里 turbo_lora 用的 anima-turbo-lora-v0.2.safetensors 在这里
  - badge: 官方
    url: https://github.com/Comfy-Org/workflow_templates/blob/main/templates/image_anima_base_v1.json
    note: 官方 Anima Base v1 模板的示例提示词、种子 755918130909406 与子图结构
  - badge: 官方
    url: https://docs.comfy.org/zh/tutorials/image/anima/anima
    note: ComfyUI 官方 Anima 教程
  - badge: 官方
    url: https://docs.comfy.org/zh/interface/overview
    note: "界面地图、快捷键、队列与工作流保存（原始笔记《ComfyUI 节点与参数详解》§2）"
  - badge: 官方
    url: https://docs.comfy.org/en/installation/desktop
    note: 桌面版安装与模型共享目录
  - badge: 社区
    note: 显存门槛为社区经验值
verified: 2026-11-24
---

Anima 是 CircleStone Labs 与 Comfy Org 联合出品的文生图模型，专注动漫、插画和非写实艺术。它不是 SDXL 那种一个文件搞定的 checkpoint，要下三个文件：主模型、文本编码器和 VAE。这一课不追求出好图，先把环境跑通。

## 安装

| 方式 | 适合 | 特点 |
|---|---|---|
| [桌面版 Comfy Desktop](https://docs.comfy.org/zh/installation/desktop) | 新手；Windows、macOS（Apple Silicon）、Linux | 独立安装器，带启动器。默认跟稳定版通道，想尝鲜可以在管理面板的更新里切到 GitHub 最新版 |
| [便携版 ComfyUI Portable](https://docs.comfy.org/zh/installation/comfyui_portable_windows) | Windows、想用最新功能 | 解压即用，自带嵌入式 Python。分 NVIDIA（CUDA 13）、AMD、Intel 三种包，始终是最新提交 |
| [手动安装](https://docs.comfy.org/zh/installation/manual_install) | 有 Python / Git 基础、WSL、特殊硬件 | 克隆仓库，建虚拟环境，再 `pip install -r requirements.txt` |
| [Comfy Cloud](https://docs.comfy.org/zh/cloud) | 不想装、没显卡 | 浏览器里跑官方模板，按量计费 |

系统要求：Python 3.13（推荐）、Chrome 143+，NVIDIA 20 系以上需要 CUDA 13.0 版 PyTorch。AMD、Intel Arc、Apple Silicon 都支持。

便携版分四步：

1. 从 ComfyUI GitHub Releases 下载对应显卡的 `.7z`，用 7-Zip 解压。
2. 双击 `run_nvidia_gpu.bat`，AMD 是 `run_amd_gpu.bat`。看到 `To see the GUI go to: http://127.0.0.1:8188` 就成功了，浏览器一般会自动打开。
3. 运行期间不要关那个命令行窗口，关了 ComfyUI 就停了。
4. 更新时双击 `update/update_comfyui.bat`。`update_comfyui_and_python_dependencies.bat` 会重装 PyTorch 等依赖，有风险，仅在环境坏掉时用。

> 要加启动参数（显存、端口、Attention 后端、排错开关）时，两种安装方式改的地方不同。便携版编辑 `.bat` 里 `python -s main.py` 之后那一段。桌面版在启动器的 Startup arguments 里填。参数清单，以及先查节点、后用启动参数的顺序，见[启动参数与 Attention 后端](/resources/startup-args/)。

> Anima 需要较新的 ComfyUI。桌面版稳定通道可能滞后，找不到 Anima 模板时切到 GitHub 最新版。手动安装的，`git pull` 之后一定要 `pip install -r requirements.txt`，否则前端、模板、节点文档会滞后。

### 模型目录

模型放在哪取决于安装方式，放错目录往往是因为没先弄清这一点：

| 安装方式 | 模型目录 |
|---|---|
| 便携版 Portable | `ComfyUI_windows_portable\ComfyUI\models\` |
| 桌面版 Comfy Desktop（当前版） | 不在程序目录里，而在独立的共享目录：Windows 默认 `%LOCALAPPDATA%\Comfy-Desktop\ComfyUI-Shared`（旧版为 `%USERPROFILE%\ComfyUI-Shared`），其下再分 `models / input / output` |
| 更早的 Legacy Desktop | 数据目录由其 `config.json` 的 `basePath` 指定，通常在 `文档\ComfyUI` |
| 手动安装 / git clone | `<仓库目录>\ComfyUI\models\` |
| 自定义位置 | 任意目录，用 `extra_model_paths.yaml` 或启动参数 `--models-directory` 指向 |

## 界面与 Nodes 2.0

#### 第 1 步 打开 ComfyUI

桌面版双击桌面上的 Comfy Desktop 图标；便携版双击 `run_nvidia_gpu.bat`，AMD 是 `run_amd_gpu.bat`。等它启动完。第一次打开会自动弹出占满窗口的「模板」对话框，点它右上角的 × 关掉。

你会看到：一个页面打开，中间是一块深色的网格，什么都没有。

![setup-ui](figure:setup-ui)

左边那条竖栏叫侧栏，模板、资产、模型都从这里打开，最下面是「设置」。顶栏上是一排工作流标签页，每个标签是一张独立的工作流，旁边的「+」新建一个。中间那块深色网格叫画布，节点和连线都摆在上面。画布上方浮着的一条叫 Run 栏，「运行」按钮在这里。右边是右侧面板，选中一个节点时显示它的参数，没选中时是整张工作流的总览。缺模型、报错都在它的「问题」页里。它第一次打开时是收着的，第 9 步会自己展开；要自己开，点窗口右上角的「开关属性面板」图标。顶栏右边的「活动任务」显示排队和运行中的任务数。右下角的「小地图」是整张画布的缩略图，挡地方就点它右上角的 ×。课文截图里小地图是收起来的。

#### 第 2 步 点左下角的「设置」

点侧栏最下面的「设置」，就是那个齿轮图标。

你会看到：弹出设置页，占满整个窗口，左上一个搜索框，下面一列分类，右边是设置项。

![setup-settings-open](figure:setup-settings-open)

#### 第 3 步 在设置页的搜索框里输 `Nodes 2.0`

在设置页的搜索框里输 `Nodes 2.0`。

你会看到：设置项只剩「现代节点设计（Nodes 2.0）」一项，右边是一个关着的开关。

![setup-settings-search](figure:setup-settings-search)

#### 第 4 步 打开现代节点设计的开关

点「现代节点设计（Nodes 2.0）」右边的开关。

你会看到：开关变成打开的样子。

![setup-settings-nodes2](figure:setup-settings-nodes2)

Nodes 2.0 是 ComfyUI 新的节点画法，现在还是实验性开关，默认关着。本站的截图都是打开它的样子，后面的课都以它为准；不开的话，你看到的节点和课文里的图对不上。

#### 第 5 步 按 `F5` 刷新页面

按 `F5` 刷新页面。

你会看到：页面重新加载，画布上多出一张自带的工作流，有十来个节点。右上角有一条“xx 缺失”的提示，「运行」旁多了个警告图标。这些都不用管：第 8 步的模板会另开一张标签页。开关已经保存，以后打开 ComfyUI 都是这个样子。

![setup-refreshed](figure:setup-refreshed)

## 第一张图

官方模板把整条管线装好了，照着做一遍。第一次做会缺模型，缺什么下什么。

#### 第 6 步 点侧栏的「模板」

点侧栏的「模板」。

你会看到：弹出占满窗口的模板浏览对话框，右上一个搜索框，下面一格一格的模板，每张写着名字。

![setup-template-browser](figure:setup-template-browser)

模板是官方做好的工作流，整屏浏览，点一张就加载到画布。

#### 第 7 步 搜索 `Anima`

在搜索框里输 `Anima`。

你会看到：列表只剩几张带 Anima 的模板，里面混着 Wan Animate。

不对的话：列表里没有 Anima。ComfyUI 或模板太旧，更新一下；桌面版切到 GitHub 最新版。

![setup-template-search](figure:setup-template-search)

搜索是模糊匹配。Wan Animate 是另一个模型，别选它。

#### 第 8 步 选 Anima Base v1 模板

点「Anima Base v1：文生图」那一张。

你会看到：对话框关闭，模板在一张新标签页里打开，原来那张标签页还在。画布上出现四样东西：一张便签、一个子图、子图左边的 分辨率选择器、右边的 保存图像。子图是橙色的，底部带「问题」角标，右上角弹出提示“发现 4 个问题”。橙色是缺模型，下一步看缺什么。

不对的话：界面语言是英文的，那一张叫「Anima Base v1: Text to Image」。

![setup-template](figure:setup-template)

子图是把一串节点打包成的一个节点，外面只露出要填的几栏。官方模板把整条管线装进了一个子图，画布上才只剩这四样东西。想看里面，点子图底部的「进入子图」，里面有 17 个节点。下一课你不用模板，从空白画布自己搭一遍，搭完再回来和子图对照。

#### 第 9 步 点右上角提示里的「查看详情」

点右上角提示里的「查看详情」。

你会看到：提示条收起，右侧面板切到「问题」页，列出缺的四个文件和各自该放的目录。三个是模型文件，第四个 anima-turbo-lora-v0.2.safetensors 是子图里 Turbo 开关用的 LoRA，模板缺了它就不运行，第 10 步一起下。每行点文件名是它的模型页面，旁边有「复制链接」、「下载」和「在画布上定位节点」，底部还有「全部下载」。这一课不用「下载」按钮，第 10、11 步自己下、自己放进目录，顺便弄清文件该放在哪。

不对的话：提示不见了。点子图底部橙色的「问题」角标，右侧面板会打开并停在这一页。

![setup-missing](figure:setup-missing)

右侧面板跟着选中的东西变：选中节点时是它的参数、信息、设置三页，信息就是官方说明；没选中时是整张工作流的总览。「问题」页两处都有，列出缺的模型、缺的节点包和报错；缺的模型旁有「下载」按钮，是 ComfyUI 自带的下载入口。这一课不用它，自己下一遍才知道文件放在哪。

#### 第 10 步 下载三个模型文件和 Turbo LoRA

打开[官方模型卡](https://huggingface.co/circlestone-labs/Anima)，点「Files and versions」，进 `split_files` 文件夹。三个文件各在一个子文件夹里，点每行右边的下载图标：`diffusion_models` 里的 `anima-base-v1.0.safetensors`（4.18 GB）、`text_encoders` 里的 `qwen_3_06b_base.safetensors`（1.19 GB）、`vae` 里的 `qwen_image_vae.safetensors`（254 MB）。第四个在另一个官方仓库 [Anima-Official-LoRAs](https://huggingface.co/circlestone-labs/Anima-Official-LoRAs)，打开就是文件列表。点 `anima-turbo-lora-v0.2.safetensors`（142 MB）那一行右边的下载图标，别选成旁边的 v0.1。

你会看到：浏览器把四个文件存进下载文件夹，一共约 5.8 GB，最大的那个要等一会儿。

![setup-download-files](figure:setup-download-files)

三个文件各管一件事。anima-base-v1.0 是主模型，负责画画；换一个主模型，画风就变。qwen_3_06b_base 是文本编码器，负责读提示词，把你写的英文变成模型能懂的数字，Anima 真懂句子靠的就是它。qwen_image_vae 是 VAE，负责在压缩小图和能看的图之间来回转换，模型是在压缩小图上画的。分词器不用下，ComfyUI 自带。

#### 第 11 步 把四个文件放进模型目录

把四个文件从下载文件夹挪到模型目录，按下表放：

| 文件 | 放进 |
|---|---|
| `anima-base-v1.0.safetensors` | `models\diffusion_models\` |
| `qwen_3_06b_base.safetensors` | `models\text_encoders\` |
| `qwen_image_vae.safetensors` | `models\vae\` |
| `anima-turbo-lora-v0.2.safetensors` | `models\loras\` |

模型目录桌面版默认在 `%LOCALAPPDATA%\Comfy-Desktop\ComfyUI-Shared\models\`；装的时候改过位置，就在你选的那个目录里的 `ComfyUI-Shared\models\`。

你会看到：四个文件夹里各多了一个文件，像下面这张图。

不对的话：找不到 ComfyUI-Shared。回上面「模型目录」那张表，对照你的安装方式。

![setup-model-dirs](figure:setup-model-dirs)

**三个文件不放 `checkpoints/`。** SD 那种三合一的 checkpoint 由 [Checkpoint加载器（简易）](/nodes/CheckpointLoaderSimple/) 一个节点交出 MODEL、CLIP、VAE；Anima 是拆分模型，三个文件各有各的文件夹和加载器。还有一类小文件叫 LoRA，挂在主模型上改画风或加速，放 `loras/`。子图里有一栏 turbo_lora，用的就是刚下的 anima-turbo-lora-v0.2。这一课不开那个开关，但模板检查到缺它就不运行，所以要先放好。

#### 第 12 步 回到 ComfyUI，按 `R`

回到 ComfyUI 的页面，在画布的空白处点一下，按 `R`。

你会看到：子图节点的橙色退掉，「问题」角标消失，右上角的缺失提示也没了。

不对的话：还是橙色。「问题」页会列出还缺的那一个，对照第 11 步的目录树，看它放错了文件夹没有。

![setup-models-found](figure:setup-models-found)

#### 第 13 步 核对子图里的 positive_prompt

看子图节点上半部的 positive_prompt 文本框。模板已经填好了一段示例，不用改；想重新贴，点进文本框，`Ctrl+A` 全选，粘贴下面这段：

```
Anime monochrome cyberpunk front portrait, male figure, sleek skin with delicate mechanical lines, piercing glowing eyes, partial exposed metallic mecha components and light cables, sharp domineering cool style, textured anime brushwork, faint circuit background, high contrast chiaroscuro lighting, immersive cinematic shadows, ultra fine details, 8K high-def render, futuristic dystopian mood
```

你会看到：文本框里是这段英文，开头是 Anime monochrome cyberpunk。下面一格 negative_prompt 也已经填好，不动它。

不对的话：子图里的字太小看不清。把鼠标放到子图上，滚轮向上滚几格，放大到 100% 左右，右下角显示百分比。

![setup-prompt-example](figure:setup-prompt-example)

positive_prompt 是正向提示词，写你想要什么；negative_prompt 是负向，写不想要什么，模板填的是最差质量和模糊那一串。提示词怎么写在[提示词基础](/lessons/01-03-prompt-basics/)，这一课先用模板自带的这段。

#### 第 14 步 点种子框右边的按钮

点种子框右边的按钮。

你会看到：弹出「自动更新该值」小面板，四项是 固定值 / 递增值 / 递减值 / 随机值。模板默认选的是「随机值」，每次运行都会换种子。

![setup-seed-menu](figure:setup-seed-menu)

#### 第 15 步 选「固定值」

在小面板里点「固定值」，再按 `Esc` 把面板关掉。

你会看到：面板里「固定值」被选中，按钮变成铅笔图标，种子框里还是 755918130909406。

不对的话：种子框里不是这个数。点数字框，`Ctrl+A` 全选，输入 `755918130909406`，回车。

![setup-seed-fixed](figure:setup-seed-fixed)

种子是一个数字，决定从哪团噪声开始画。同一个种子加同样的设置，出同一张图；换了种子，构图就变。模板自带的是 755918130909406，照它做出来的图和课文里那张一样。「固定值」是让每次运行都用这个数，不选它每次都会换。

#### 第 16 步 确认「宽高比」是 1:1

点子图左边 分辨率选择器 的「宽高比」下拉框，确认选的是 `1:1 (Square)`；不是就选它。

你会看到：「宽高比」显示 1:1 (Square)，百万像素是 1.00，最下面一行显示 1024 × 1024 1.00 MP。

![setup-resolution](figure:setup-resolution)

分辨率选择器 定出图的尺寸。宽高比 1:1、百万像素 1.00，就是 1024 × 1024。Anima 在 1 MP 左右画得最好，再大容易出现重复人像、构图乱。

#### 第 17 步 点「运行」

点画布上方 Run 栏里的「运行」。按 `Ctrl+Enter` 也一样。

你会看到：Run 栏显示 1 个活动任务，子图节点上出现一条进度条。

![setup-running](figure:setup-running)

#### 第 18 步 等进度条走完

等进度条走完。

你会看到：保存图像 节点里出现一张图，和下面这张一样。侧栏「资产」的「已生成」里也有它。

不对的话：保存图像 只露出半截，被右侧面板挡着。在空白处按住左键往左拖动画布，让它整个露出来。

不对的话：没出图，右侧面板「问题」页有报错。看报错指向哪个模型，缺的就回第 9 步。

![setup-expected](figure:setup-expected)

侧栏「资产」的「已生成」里收着出过的所有图，按时间排；保存图像 节点里那张只是这次运行的预览。

#### 第 19 步 打开输出文件夹

在文件管理器里打开输出目录。桌面版默认在 `%LOCALAPPDATA%\Comfy-Desktop\ComfyUI-Shared\output\`，旧版在 `%USERPROFILE%\ComfyUI-Shared\output\`；装 Desktop 时改过位置，就在你选的那个目录里的 `ComfyUI-Shared\output\`。

你会看到：一张 `Anima_00001_.png`，直接放在输出目录下；序号从 1 往后排，以前出过 Anima 的图，就从下一个数接着排。

![setup-output-folder](figure:setup-output-folder)

文件名开头的 Anima 来自 保存图像 节点的「文件名前缀」，模板已经设好。前缀里没有斜杠，所以图直接存在输出目录下，不另建文件夹。PNG 里嵌着这张工作流的全部参数，所以它能拖回画布还原。

#### 第 20 步 把 PNG 拖回画布上

把 `Anima_00001_.png` 从文件管理器拖到画布上。

你会看到：多出一个叫 Anima_00001_ 的标签页（文件名去掉了 .png），画布上是模板那几样东西，子图里的种子和提示词都在。

![setup-png-restored](figure:setup-png-restored)

整张节点图叫工作流，可以存成 JSON，也内嵌在输出的 PNG 里，把图拖回画布就能还原。这也是社区分享工作流的办法：给别人一张 PNG，别人就拿到了你的工作流。

## 这张图是怎么来的

ComfyUI 是节点式的生图工具。每个节点做一件事，左边的小圆点是输入，右边的是输出，节点内部是文本框、数字框、下拉框这些控件。从输出连到同类型输入的线叫连线，一个输出可以连多个输入，一个输入只能接一条线。整张节点图就是工作流，画布是摆它的地方。点「运行」或按 `Ctrl+Enter`，任务进队列，按节点依赖的顺序执行。

出一张图分六步。UNet加载器、加载CLIP、加载VAE 这三个加载器先把权重读进显存，交出三样东西：主模型负责去噪，文本编码器负责读提示词，VAE 负责在图像和潜空间之间互转。接着 CLIP文本编码 把提示词编成一串数字，即条件（CONDITIONING），告诉去噪模型往哪个方向画。空Latent图像 给出一张全是随机噪声的潜空间小图，图生图则改用 VAE编码。K采样器 看着当前的噪声图和提示词，预测噪声并减掉一点，这样重复若干步，一团噪声变成了一张潜空间图。最后 VAE解码 把它还原成像素图，保存图像 把图写到输出目录，并把工作流信息嵌进 PNG。

Latent（潜空间）可以理解为图片的高度压缩版。1024×1024 的图在潜空间只有 128×128。模型在潜空间里去噪，比直接在像素上算快得多。这六步你会在下一课亲手连一遍。

## Anima 与版本

Anima 参数量 20 亿，不是 SDXL 系，底层是 NVIDIA Cosmos-Predict2-2B，属于 DiT 架构。文本编码器是 Qwen3-0.6B，真正读得懂句子。VAE 用的是 Qwen-Image VAE。SDXL、Illustrious、NoobAI 的文本编码器基本只认标签；Anima 因为有 Qwen3 编码器，自然语言是真正的控制手段，不只是装饰。照片级写实和长段文字渲染它都不做，写实是有意不做的。

显存门槛是社区经验值：8GB 可跑，相当于 RTX 3060 / 4060 的级别；12GB 以上流畅。

许可是这样分的。模型本身只能非商业使用，但生成出来的图片可以商用。不可以的是把模型挂成收费 API，或放进付费平台。

### 版本选择

三个版本并排看：

| 版本 | 文件 | 特点 | 适用 |
|---|---|---|---|
| Anima Base v1.0 | `anima-base-v1.0.safetensors` | 未经美学精调的底模。灵活性、多样性、画师风格遵循最强；默认画风朴素中性，不加质量或画师标签会显得很平 | 玩画师风格、训 LoRA（官方要求 LoRA 在 Base 上训） |
| Anima Aesthetic v1.0 / v1.0b / v1.1 | `anima-aesthetic-v1.x.safetensors` | 在高质量图上精调过，训练时去掉了所有质量标签；默认画风更好、更稳定 | 出成品图。作者认为 v1.0 比 v1.0b 好；v1.1 是更新版 |
| Anima Turbo v1.0 / v1.1 | `anima-turbo-v1.x.safetensors` | 蒸馏版。CFG 1、8–12 步；稳定性高、默认风格强，多样性下降 | 新手起步、快速试提示词 |

作者本人的建议是从 Anima Turbo 开始。它平均只比 Aesthetic 略差，但出图极快，适合反复迭代提示词。它有时更稳定，效果甚至更好。

官方 ComfyUI 模板的做法是以 Base v1.0 为主模型，用一个开关决定是否挂载 `anima-turbo-lora-v0.2`。挂上后切换为 8 步、CFG 1。所以加速有两条路：直接用 Turbo 整模型，或在 Base 上挂 Turbo LoRA。

**Turbo 既是独立的整模型，也有 LoRA 形式，别把两者混在一起。** 整模型放 `diffusion_models/`，LoRA 放 `loras/`，两个文件都在官方的 Hugging Face 仓库里，LoRA 在 Anima-Official-LoRAs。

## 实验纪律

四条纪律贯穿全部级别，从今天起就要守住。

- 固定种子。种子框右边的按钮选「固定值」，否则分不清是参数的功劳还是运气。
- 一次只改一个变量。改完用图像表格把结果拼在一张图里看。
- 先用 Turbo 调提示词和构图，再用 Base 或 Aesthetic 出成品。Turbo 是 8 步、CFG 1，Base 是 30 步、CFG 4。
- 固定分辨率。噪声张量的形状跟着画布尺寸走，同一种子在 1024² 和 896×1152 下是两张不同的图。固定种子做参数对比时，画幅也不能动。

**这四条不是建议，是这门课后面每一个练习的前提。**

## 实验记录本

PNG 里嵌的工作流能还原当时怎么连的，但还原不了你在对比什么、觉得哪张更好、为什么。所以从今天起，每次实验记一行。

| 日期 | 实验 ID | 目的 | 模型 / LoRA（强度） | 提示词（摘要） | seed | 分辨率 | steps | cfg | 采样器 / 调度器 | denoise | 其它变量 | 结论（好 / 坏 / 为什么） | 文件名或目录 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 11-25 | E001 | 找 cfg 甜点 | base-v1.0 | 樱花少女 A | 12345 | 1024² | 30 | 3.5 | euler / simple | 1 | — | 3.5 偏淡，发色特征丢失 | `Anima/E001/00003` |
| | E001 | | | | | | | 4.0 | | | | 4.0 最佳，线条干净、颜色到位 | `Anima/E001/00004` |

记录规则：

- **一个实验 ID 对应一次扫描，只改一个变量。** 同一 ID 下其它列不变，只填变化的那一列。
- 结论列必须写为什么，不能只写“好”。
- 文件名列用 保存图像 节点的前缀带实验 ID，比如 `Anima/E001`，表和图就能对上。参数列允许写“见 PNG”，因为把图拖回画布可以还原全部参数。目的与结论两列必须手写。
- 每天最后一行写“今日基线”，记下当前认定的最佳组合：模型、采样器、cfg、steps、denoise。第二天的实验从它出发。
- 失败也记。“3.5 发色丢失”是信息，不记就会重复踩。

每天收工前复盘 5 分钟，回答三个问题：

- 今天最佳是哪张，为什么。
- 今天学到的“不要这样做”。
- 明天的实验 ID 和要验证的假设。

建表工具随你，Markdown、表格软件都行，只要字段和上面一致。站内的[实验记录本](/tools/lab-log/)就是按这张表的字段做的，字段说明见[实验记录模板](/resources/experiment-log/)。

## 总结

你装好了 ComfyUI，用官方模板出了第一张图。中间下了三个模型文件和一个 LoRA，放对了目录，把种子固定住。做完回头看了这张图是怎么来的：三个加载器读文件，文本编码把提示词变成条件，空Latent图像 给起点，K采样器 去噪，VAE解码 还原，保存图像 写盘。

这一课只认这几个名字，做完再回来对一遍。

界面上的词：

| 名字 | 它是什么 | 在哪 |
|---|---|---|
| 侧栏 | 左边那条竖栏，模板、资产、模型都从这里打开，最下面是「设置」 | 窗口左侧 |
| 顶栏 | 一排工作流标签页，每个标签是一张独立的工作流；旁边的「+」新建一个 | 窗口顶部 |
| 画布 | 中间那块深色网格，节点和连线都摆在上面 | 整个中间区域 |
| Run 栏 | 浮在画布上方的一条，「运行」、批量次数、队列模式都在上面 | 画布上方 |
| 右侧面板 | 选中节点时是它的参数、信息、设置；没选中时是工作流总览 | 窗口右侧 |
| 「问题」页 | 列出缺的模型、缺的节点包和报错，文件名下面是它该放的目录和大小，旁边有「下载」按钮 | 右侧面板顶部 |
| 模板 | 官方做好的工作流，整屏浏览，点一张就加载到画布 | 侧栏「模板」 |
| 子图 | 把一串节点打包成的一个节点，外面只露出要填的几栏；模板把整条管线装成了一个子图 | 画布中央 |
| 资产 | 出过的图都在这里 | 侧栏「资产」的「已生成」 |
| 种子 | 从哪团噪声开始画；同种子同设置出同一张，换种子换构图 | 子图节点下半部 |
| 分辨率选择器 | 定出图的尺寸和宽高比，1:1 是 1024 × 1024 | 子图左边 |

模型文件的词：

| 名字 | 它是什么 | 在哪 |
|---|---|---|
| 主模型 | 负责画画的模型文件，换一个画风就变；Anima 的是 `anima-base-v1.0.safetensors` | `models\diffusion_models\` |
| 文本编码器 | 读提示词的模型文件，把英文变成模型能懂的数字；Anima 的是 `qwen_3_06b_base.safetensors` | `models\text_encoders\` |
| VAE | 在压缩小图和能看的图之间转换的文件；Anima 的是 `qwen_image_vae.safetensors` | `models\vae\` |
| LoRA | 挂在主模型上的小文件，改画风或加速；子图的 turbo_lora 一栏用它，这一课不开开关，但文件要在 | `models\loras\` |

## 页尾速查

### 界面与快捷键

| 区域 / 操作 | 说明 |
|---|---|
| 侧栏 | 最上面的 ComfyUI 图标是主菜单。下面依次是 资产（已生成的图）、节点、模型、工作流、应用、模板；最下面是 说明、控制台、快捷键、设置 |
| 顶栏 | 工作流标签页，旁边的「+」新建空白工作流 |
| Run 栏 | 画布上方浮着的一条：批量次数、「运行」和它右边的运行选项、取消 |
| 右侧面板 | 选中节点的参数、信息、设置三个标签页。信息就是该节点的内置文档。另有“问题”标签页，列出缺失模型、缺失节点包和报错 |
| 右键画布，或双击空白处 | 添加节点菜单，或搜索并添加节点。输英文类名如 `KSampler` 也能搜到 |
| 从输出圆点拖线到空白处松手 | 弹出节点搜索，选中即自动连好线 |
| 断开连线 | 点住输入圆点拖走；或框选连线后按 `Delete` |
| `Ctrl+Enter` / `Ctrl+Alt+Enter` | 运行 / 中断 |
| `Ctrl+S` / `Ctrl+O` | 保存 / 加载工作流。保存的 JSON 在 `ComfyUI/user/default/workflows/`，桌面版在共享目录的 `user/` 下 |
| `Ctrl+Z` / `Ctrl+Y` | 撤销 / 重做 |
| `Ctrl+C` / `Ctrl+V` | 复制 / 粘贴选中节点，不带外部连线 |
| `Ctrl+C` / `Ctrl+Shift+V` | 复制 / 粘贴并保持与外部输出的连线。[L2](/lessons/02-01-l2-sweeps/) 搭参数扫描时，复制分支就靠它 |
| `Ctrl`+点击 / `Shift`+点击 | 把节点加入 / 移出当前选择 |
| `Ctrl+B` / `Ctrl+M` | 忽略 / 禁用。忽略（Bypass）：节点不执行，数据原样透传，做 A/B 对比时常用。禁用（Mute）：节点不执行，下游会报缺少输入 |
| `Ctrl+G` | 给选中节点加框（Group）。`Alt+C` 折叠 / 展开选中节点 |
| 从模型库拖文件到画布 | 自动生成对应的加载器并选好文件，`diffusion_models` 对应 UNet加载器。从 `loras` 拖出来的是带 CLIP 输入的 加载LoRA，Anima 要换成 [LoRA加载器（仅模型）](/nodes/LoraLoaderModelOnly/)，见 [LoRA 课](/lessons/03-02-l3-lora/) |
| 转接点（Reroute） | 从连线或端口上拖出，把长绕的线折一下。右键可设垂直或水平 |
| `R` | 重新扫描模型文件夹。放好模型后按一下 |
| `.` | 让整张工作流适应屏幕 |
| `Ctrl+Shift+K` | 打开底部的快捷键面板。所有快捷键都可以在设置的快捷键页里改，并存成预设。macOS 把 `Ctrl` 换成 `Cmd`，`Alt` 换成 `Option` |
| Run 栏的批量次数与队列模式 | 批量次数是点一次「运行」排几次。队列模式在「运行」右边的下拉（运行选项）里，三项：「运行」点了才跑，「运行 (更改时)」一有改动就自动跑，「运行 (实时)」上一次一结束立刻再跑。按住 `Shift` 点「运行」可以插队到最前 |
| 工作流标签页右键菜单里的「导出」 | 导出“工作流图像”：一张画布截图 PNG，同样内嵌工作流，适合发给别人 |
| 种子框右侧 | 固定值 / 递增值 / 递减值 / 随机值 四个选项。想复现就选「固定值」 |
| 输出位置 | `ComfyUI/output/`，桌面版在 `ComfyUI-Shared\output\`。文件名 `ComfyUI_00001_.png` 递增，保存图像 节点可以改前缀 |

查参数最快的方式是选中任意节点，点工具箱里的文档图标，或看右侧面板的“信息”标签。那里是该节点的官方说明，不用离开 ComfyUI。

### 常见问题

| 现象 | 原因 / 处理 | 回到 |
|---|---|---|
| 找不到“Anima”模板 | ComfyUI 或模板依赖太旧。更新 ComfyUI 及依赖；桌面版切到 GitHub 最新版 | 第 7 步 |
| 模板列表里混着 Wan Animate | 搜索是模糊匹配。选名字带 Anima Base v1 的那张 | 第 8 步 |
| 加载后子图变橙色、带“问题”角标，右上角提示“发现 4 个问题” | 文件没下，或放错目录。对照第 11 步的目录树，放好后按 `R` | 第 9 步 |
| 「问题」页多出 anima-turbo-lora-v0.2.safetensors 这一条 | 那是子图里 Turbo 开关用的 LoRA。模板少了它不运行，所以也要下，放进 `loras/`，再按 `R` | 第 10 步 |
| 放好文件按了 `R` 还是橙色 | 目录不对，或者文件放进了子文件夹。挪到目录树里那一层；子文件夹里的文件检测不到时，点子图底部的「进入子图」，在加载节点的下拉里手动选 | 第 12 步 |
| 点「运行」后右侧面板「问题」页有报错 | 看报错指向哪个模型或节点，回到对应的那一步 | 第 18 步 |
| 点「运行」没有进度条，右上角闪一下“xx 缺失”“作业排队中” | 模型文件不全，服务端没有接收。看「问题」页缺哪一个，回到第 10、11 步 | 第 17 步 |
| 保存图像 里出了图，找不到文件 | 输出目录默认在 `ComfyUI-Shared\output\`，文件是 `Anima_00001_.png`，直接在输出目录下，不在子文件夹里；装的时候改过位置就在你选的目录里 | 第 19 步 |
| 加载工作流时提示节点缺失 | 用了含第三方节点的工作流。看右侧面板「问题」页缺哪个节点，用 Manager 装 | 界面与快捷键 |
| 启动日志有 `import failed` | 自定义节点依赖缺失，或与新版本不兼容。用 `--disable-all-custom-nodes` 排查，逐个定位，见[启动参数](/resources/startup-args/) | 安装 |
| 显存不足（OOM） | 分辨率或模型太大。降到 768×1024，用 Turbo 8 步，关掉其他占显存的程序 | 第 16 步 |
| 浏览器界面错乱 | Chrome 版本太低，升级到 Chrome 143+ | 安装 |
| 节点和课文里的图画得不一样 | 你看到的是传统画布节点。回第 2 步起，把 Nodes 2.0 打开再刷新页面 | 第 2 步 |

自定义节点只装可信作者、用得到的包，冷门插件有安全风险。这门课用到两个第三方节点包。03-05 的分块放大用 UltimateSDUpscale，04-03 的修脸、修手用 Impact Pack 加 Impact Subpack。到那一课搜不到节点时，课文会告诉你怎么装。RES4LYF（`beta57` 调度器）这类没进课，用不上就别装。
