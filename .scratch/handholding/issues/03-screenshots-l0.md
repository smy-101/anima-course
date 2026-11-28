# 03: 截图——01-01 的步骤图

**What to build:** 按 02 登记的待补图清单，给 `01-01` 拍全部步骤图：扩 `scripts/figures/screenshots.mjs`，用 CDP 原生输入触发搜索框、下拉、保存对话框、种子菜单等弹层，近景裁剪加编号标注，每段末一张整幅画布；跑 `prepare-site.mjs` 转 WebP 并把 `src` 写回 frontmatter，直到 `npm run check:site` 的待补图清单里没有 `01-01`。

先读：`figures-out/probe/report.md`（探测结论、关键代码、坑、并进 `screenshots.mjs` 的建议；目录不入库，在这台机器上）、`figures-out/probe/probe.mjs`（可以直接搬的 `Page.click / doubleClick / mouse / key / insertText`、`P.place`、`P.searchBox`、`P.overlays`、`cropAround`、`union`、精简版 `annotate`）、`scripts/figures/screenshots.mjs`（现有 9 张的写法与守则）、`scripts/figures/prepare-site.mjs`（MAP 里界面截图给 `edge: 3200`）、comfyui 技能 §8 与 §6 第 12–15 条、`.scratch/handholding/spec.md` 的「步骤图的样式」、02 产出的 `01-01`（图 id 与 caption 就是拍摄清单）。

前提：探测（2026-11-28，前端 1.59.6）证明 10 类弹层都能用 CDP 原生输入触发并截图，跑完后服务端设置、`workflows/`、`subgraphs/` 与开跑前一致，队列为空。所以本票全部由代理完成，不需要作者手拍。

决定：

- 渲染模式（Q22 已定）：按现状用 Nodes 2.0 拍（`Comfy.VueNodes.Enabled: true`，是服务端设置，无头 Chrome 会继承），和现有 9 张界面截图一致。
- 静态画面（节点、数值、连线）照旧用 `app.loadGraphData` 摆；只有弹层用输入触发。触发走 CDP 原生输入（学习者会做的那个动作：双击、敲键盘、按下圆点拖），不在页面里派发 DOM 事件。
- 每张图开头照 `fresh()` 重新导航并注入辅助函数，上一张留下的标签页、弹层、标注不串。每张图一条命令并带 timeout（`timeout 120 node scripts/figures/screenshots.mjs --only <id>`）；给 `Page.send` 加超时重试——探测里全量连跑在第 9 项挂过一次，原因没定位，单独跑都正常。
- 裁剪框是触发元素与弹层的并集，外扩 100–160 px，最小 900×600；居中的对话框（保存、模板）整屏；段末整幅画布沿用 `fit`。标注点落在触发元素上（`+` 按钮、下拉框、`value-control`、标题栏、端口圆点），不落在弹层里；标注层的 `z-index` 要高于弹层，`pointer-events: none`。
- 截前把鼠标挪到画布中间（新标签页会弹在鼠标下面，带出悬停提示）。种子菜单要先选「随机值」再选回「固定值」才截得出变化（点已选中的那项只会收起）。按下端口圆点后等 100 ms 以上再开始拖。
- 「打开、截、Escape」统一收尾：`Escape` 后用 `P.overlays()` 确认弹层为空；保存对话框那张再比对 `/api/userdata?dir=workflows` 没多出文件。继续不点侧栏开关、小地图、属性面板开关；「模板」按钮已验证不写设置，可以用。
- 需要真出图的两张（运行后 保存图像 里的图、`output/Anima/L0/` 的目录）：照 `l8-filenames` 的办法走前端提交一次，种子 42、模板 A、官方模板负向，出图应与 `l0-prompt-tags` 是同一张；出图前确认队列为空，产物只落在 `output/Anima/L0/` 下，不动用户已有的 output。
- 输出仍到 `figures-out/screens/<图 id>.png` 与 `manifest.json`；在 `prepare-site.mjs` 的 MAP 里逐个登记（`dir: 'screens'`，`edge: 3200`），运行后 `src` 自动写进 `01-01` 的 frontmatter。界面截图不进 Releases 的原图 zip，确认 `embed_all.py` 跳过 `screens/`。
- 拍完对照 02 的 caption 核一遍界面文字（控件名、菜单项、端口名），有出入以界面为准改课文（控件名照界面原文是文风的约定），并把出入记在本票 Comments。

**Blocked by:** 02

**Status:** done（提交 327095b；待作者冷跑，票 04）

- [x] `npm run check:site` 的待补图清单里没有 `01-01`；近景点开能读清节点上的字
- [x] 每张近景有一个编号标注落在触发元素上；6 张整幅画布与现有 `l0-pipeline` 风格一致
- [x] 课文里的界面文字与截图逐项核对过，出入已改并记录在 Comments
- [x] 跑完后：服务端 `comfy.settings.json`、`workflows/`、`subgraphs/` 与开跑前一致；自己起的 Chrome 已关、临时目录已删；队列是空的
- [x] `git status --short` 只有本票该改的文件（`screenshots.mjs`、`prepare-site.mjs` 的 MAP、`01-01` 的 frontmatter、`src/assets/figures/`）
- [x] 四项收尾检查全过

## Comments

**2026-11-28 实现完毕（提交 327095b）。**

验收怎么验的：

- `npm run check:site`：待补图清单里没有 `01-01`（全站剩 12 张，都是别的课的）；50 个 id 全部有 `src`，构建产物里正文图块 53 个、页尾对照图 5 张，没有占位块。
- 近景都是 DPR 2 的 1800×1200 起（900×600 CSS），点开原尺寸能读清控件上的字。控件行框出控件、编号贴在行左边；端口圆点的编号贴在节点外侧，用这种类型在画布上的实际颜色；都不盖住界面上的字。弹层那几张的编号落在触发元素上（`+`、下拉框、种子按钮、搜索框的输入框），只有「选固定值」那张标在面板里的目标行上，因为那一步点的是它。
- 6 张整幅画布：`l0-canvas-loaders / encoded / sampler / prompts / final` 新拍，和 `l0-pipeline` 同一布局（`L0_POS`）、scale 1、2100 宽视口，从左侧栏右缘截到画布右缘，Run 栏完整。
- 每张图跑完脚本自己比对服务端（`manifest.json` 的 `serverBefore / serverAfter`）：`comfy.settings.json`、`workflows/`、`subgraphs/` 与开跑前一致；全部拍完再和开跑前存的基线比一次，一致。队列空；自己起的无头 Chrome 都退了，`%TEMP%\anima-course-shots` 已删。
- 四项收尾检查全过：build、`check:site` 退出码 0（505 个文件没有文风违规）、`astro check` 0 errors、`npm test` 60 pass。

**最重要的一条：课文里的提示词原来是多行的，换行会改图。** 02 把模板 A 写成两行、模板 B 写成三行（照笔记的排版）。实测把带换行的文本贴进 Positive，出图与 `l0-prompt-tags` 完全不同（八成像素不一样），两份 PNG 里嵌的 `prompt` 只差那一个换行：分词器把 `\n` 当成一个词。已把第 33、43 步的代码块改成各一行（词不变）。改完后从前端跑出的五张与页尾对照图逐字节相同（`L0_00001_` 对 `l0-prompt-tags`、`L0_00002/3/4_` 对 `l0-seed-a/b/c`、`L0_00005_` 对 `l0-prompt-prose`，3145728 个通道字节 0 处不同）。课文的「照做出的图和课文里那张一致」现在成立；以后所有要粘贴的提示词都得写成一行。

怎么拍的（重拍的人看这里，细节在 `screenshots.mjs` 文件头和各处注释）：

- `screenshots.mjs` 新增：`Page` 的 CDP 原生输入（`click / doubleClick / drag / key / insertText / parkMouse`）、带超时的 `send`、`fresh()`（每张重新打开页面、等 load 事件、注入、收拾成「一张空白标签页」、藏浮层）、`stage / closeUp / canvasView` 取景、`cropAround / union / rowPin / dotPin` 裁剪与标注、`l0Stage` 按步骤取节点子集（值随步骤变）、服务端状态快照比对、`--eval <js>` 调试。
- 50 个 id 分四类。静态摆位 33 张（`app.loadGraphData`；K采样器 刚加上时是节点默认值 20 / 8.0 / euler / normal、种子是「随机值」，第 23 步改成 42，第 26 步起才是课里的值；CLIP文本编码 在改名前标题是类名）。弹层 11 张（CDP 输入触发：点 `+`、Ctrl+S、双击空白、输名字、回车后节点贴着鼠标、点下拉、从圆点拖线松手、双击标题、点种子按钮、选固定值；每张打开 → 截 → Escape，用 `P.overlays()` 确认为空）。真出图 5 次、8 张：`l0-running`（进度到 45% 时截）连同 `l0-png-restored`（走 `app.handleFile`，和拖放同一条路径）和 `l0-output-folder`；`l0-seed-11 / 88 / 23`、`l0-prompt-b`（连同 `l0-canvas-final`）各跑一次，保存图像 里显示新出的图。拼页 2 张（`l0-prompt-breakdown`、`l0-output-folder`）。站点自己的页面 2 张（`l0-lab-log`、`l0-lab-log-rows`）。
- 真出图点 Run 栏的「运行」按钮提交（`app.loadGraphData` 开的临时标签页也能提交），产物是 `output/Anima/L0_00001_` 到 `L0_00005_.png`（顺序：模板 A 42、11、88、23、模板 B 42），留在 ComfyUI 的 output 里，没动别的目录。出图前 `POST /free`（不卸模型）清执行缓存：同一张图刚跑过的话全部节点命中缓存，瞬间完成、没有进度条、保存图像 也不落盘。`l0-output-folder` 只在目录里恰好一张 `L0_00001_.png` 时才拍，所以重拍 `l0-running` 会多出一张文件、它就跳过（旧图保留）；要它重拍就先删 `L0_00002_` 之后的。
- 实验记录本两张：打开 dev / preview 的实验记录本（`SITE_URL_LOCAL`，默认 `127.0.0.1:4322`），照学习者的操作填（变量往上按三次到 seed、取值 `11, 88, 23`、生成扫描、`+ 新实验`、四行手写、`+ 今日基线`），用 CDP 输入。页面容器只有 78rem，记录表靠横向滚动；为了一次看全，截图时把容器放开到表格的实际宽度（3200 宽、DPR 1，caption 里写明了）。
- `l0-tab-renamed` 和 `l0-new-tab-l0` 走真实的保存（Ctrl+S → 输入 L0 → 回车），会写服务端的 `workflows/L0.json`；脚本拍完删掉这个文件（服务端没有删除接口，直接删 `COMFYUI_USER_DIR` 下的文件），并核对 `workflows/` 列表回到开跑前。用户本来就有 `L0.json` 的话这两张不拍，免得覆盖。

与票面 / 02 不同的地方，给冷跑（票 04）知道：

1. **课文有一处事实错误，已改**：前缀 `Anima/L0` 出的图是 `output/Anima/L0_00001_.png`，不是 02 写的「存进输出目录的 Anima/L0 文件夹」（斜杠前面是子文件夹、后面是文件名开头，和 comfyui 技能 §6 第 16 条一致）。第 32、37 步正文、`l0-output-folder` 的 caption 已改；票面说的「产物只落在 `output/Anima/L0/` 下」实际是 `output/Anima/` 下的 `L0_*.png`。
2. `l0-output-folder` 不是文件管理器截图，是按实际目录内容生成的文件列表（只列 L0 开头的文件）：真截资源管理器要在作者桌面上开窗口、抢焦点，没做。
3. 多了一个 id：`l0-new-tab-l0`（第 38 步用）。02 让第 1 步和第 38 步共用 `l0-new-tab`，但第 38 步的「原来的 L0 标签页还在」在那张图里看不到 L0；现在第 38 步的图是 L0 存好后再点「+」的样子。frontmatter、MAP 已登记。
4. 02 担心「点已选中的那项看不出变化」不存在：新加的 K采样器 `control_after_generate` 默认是 randomize（前端 `addValueControlWidget` 的默认值），所以第 23–24 步的图里按钮是随机值图标，第 25 步选「固定值」后变成固定值图标。`l0-seed-fixed-done` 照学习者的路径先点「随机值」再点回「固定值」。这个气泡不一定认 Escape，收尾时点面板外。
5. `l0-save-dialog` 照票面整屏截（3200×2000），对话框只占中间一小块，缩略图上要看清得点开。想换成近景，把那一行 `shot(page, null, …)` 改成 `cropAround(r.dlg, { pad: 160 })` 即可。
6. 第 8 步的「你会看到：下拉收起，框里显示 anima-base-v1.0.safetensors」说的是选完之后的样子，图 `l0-unet-dropdown` 截的是选的时候（列表展开、那一项框出），因为这一步要指出的是点哪一项。冷跑时觉得别扭的话，可以再登记一张「选完之后」的近景。
7. 页面重新打开时前端会恢复上次开着的工作流（用户那张会在后台预载，偶尔还会成为当前标签页），所以 `fresh()` 里等顶栏标签页稳定后收拾成「一张空白标签页」，否则双击会落在用户的工作流上、`l0-new-tab` 的「多出一个」也数不对。前端把开着的标签页记在浏览器本地，同一进程里连拍会越积越多，也是这一步收拾掉的。
8. `l0-running`：Nodes 2.0 里 K采样器 执行中的样子是节点蓝框加节点顶部一条蓝色细进度条，刚开跑只有几个像素宽，所以等到 45% 才截。

界面文字核对（caption、课文 与截图逐项）：

- 一致的：「显示高级输入」「UNet名称」「CLIP名称」「类型」「vae名称」「宽度 / 高度 / 批量大小」「种子 / 步数 / cfg / 采样器名称 / 调度器 / 降噪」「文件名前缀」「自动更新该值」「固定值 / 递增值 / 递减值 / 随机值」「添加节点...」「最相关」「保存工作流 / 输入文件名： / 确认」「创建空白工作流」；K采样器 端口「模型 / 正面条件 / 负面条件 / Latent图像 / Latent」，VAE解码「Latent / vae / 图像」，保存图像「图片 / images」。
- 改了的：拖线松手后搜索框顶上的筛选标签是「输入: • CLIP」，课文原写「输入」，第 11 步正文和 caption 改成「输入: CLIP」；实验记录本的列名是「文件名或目录」「结论（好 / 坏 / 为什么）」，第 45 步照界面改；`l0-save-dialog` 加了 ①②，`l0-title-edit` / `l0-negative-added` / `l0-seed-fixed-done` / `l0-new-tab-l0` 各框出了一处，caption 跟着写；`l0-canvas-prompts` 的 caption 原写「其它和上一张整幅画布一样」，改成指名「解码与保存」段末那张（中间隔着好几张近景）。

code-review 两轴（Standards / Spec）改了的：`l0-seed-fixed-done` 入镜了悬停提示和节点四角手柄（点完没挪鼠标），截图前现在会在空白画布点一下、等提示消失；控件行的编号原来贴在节点外，离左侧栏太近，改成框住控件 + 编号贴行左；`l0-canvas-prompts` 的保存图像 还写着 ComfyUI（第 32 步已改），已改；`/free` 清缓存、真实保存、产物路径在文件头写明；输出目录、用户目录、站点地址改成环境变量可配，输出目录出图前先检查；`die()` / Ctrl+C 会清掉自己起的 Chrome 和临时目录；删了没引用的代码、合并了重复的取值和裁剪公式；`prepare-site.mjs` 的注释改准。

改动的文件比验收清单列的多三个，都在本票范围内：`01-01` 的正文（第 11、32、37、45 步和第 33、43 步的代码块，以界面为准）；README 和 `docs/学习网站方案.md` §7 里关于 `screenshots.mjs` 的说明与截图数量（9 张 → 58 张，补上步骤图的拍法）。

顺手改了 02 留下的两处排版笔误（不在本票范围，留给冷跑会分散注意）：「总结」里「界面上的词」那张表多了一对表头（`名字 | 它是什么 | 在哪` + 分隔行），已删；K采样器 参数表的「降噪」重复了一行，已删。

顺手看到、没动（票 05 铺到时统一）：00-01 第 227 行说文件名列用前缀 `Anima/E001`——按上面第 1 条的规则，那个前缀出的是 `output/Anima/E001_00001_.png`，要分目录得写 `Anima/E001/img`（技能 §6 第 16 条）；实验记录本页面「怎么用」里的「文件名按 Anima/E003/00001 编好」同理。别的课里要粘贴的提示词如果也排成了多行，同样会出不一样的图。
