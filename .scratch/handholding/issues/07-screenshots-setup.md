# 07: 截图——00-01 的步骤图

**What to build:** 按 06 登记的待补图清单，给 `00-01` 拍全部步骤图：扩 `scripts/figures/screenshots.mjs`（辅助函数从票 03 的实现里取），用 CDP 原生输入触发模板浏览对话框、搜索、种子菜单这些弹层，近景裁剪加编号标注；设置页只截不点开关；跑 `prepare-site.mjs` 转 WebP 并把 `src` 写回 frontmatter，直到 `npm run check:site` 的待补图清单里没有 `00-01`。

先读：票 03 的 Comments（怎么拍的、坑）、`scripts/figures/screenshots.mjs` 文件头与 `l0-*` 的写法（`fresh()`、`stage / closeUp / canvasView`、`cropAround`、`rowPin / dotPin`、CDP 输入那几个方法）、`scripts/figures/prepare-site.mjs` 的 MAP、comfyui 技能 §8 与 §6 第 12–15、19–21 条、票 06 的 caption。

前提：03 已经证明弹层能用 CDP 原生输入触发并截图，跑完服务端设置不变。本机模型齐全，「缺模型」的画面复现不出来：`setup-missing` 沿用现有那张，不重拍。设置页里 Nodes 2.0 的开关是服务端设置（`Comfy.VueNodes.Enabled`），作者机器上已经开着：只截它开着的页面，不点开关（§6 第 12 条）。

决定：

- 渲染模式按 Nodes 2.0（Q22），和 01-01 的 49 张一致。
- 要拍的画面：设置页里 Modern Node Design 开关那一段（近景，编号标在开关上；它位于设置的哪一页、叫什么，以界面为准）；侧栏「模板」按钮；整屏的模板浏览对话框；在搜索框输 `Anima` 之后的结果（混进来的 Wan Animate 那条要能看见）与选中的「Anima Base v1: 文生图」；加载后的画布（`setup-template` 沿用或按步骤重拍都行）；「问题」页（沿用 `setup-missing`）；子图里填提示词的近景（模板示例全文贴进去后）；种子框右侧按钮选「固定值」的近景（照 `l0-seed-fixed`：先切「随机值」再选回，点已选中的那项只会收起）；分辨率选择器 1:1；点「运行」后的进度；保存图像 里的图与侧栏「资产」→「已生成」；`output\` 目录（照 `l0-output-folder` 的办法）；拖 PNG 回空白画布后的新标签页（照 `l0-png-restored`，用 `Input.dispatchDragEvent`）。目录树那张是画的图，06 登记时 caption 写明的，不走截图。
- 「按 `R` 前后」的真实画面：不在作者机器上动模型文件。要拍就用一个引用了不存在文件名的加载节点（或把工作流 JSON 里的文件名改掉再 `app.loadGraphData`）造出橙色节点与「问题」页，拍完关掉标签页，不写任何设置；拍不出就只沿用 `setup-missing`，课文里「按 `R`」那句交给 08 的冷跑验证。
- 真出图：从前端加载官方模板、填模板示例提示词与种子 755918130909406、1:1，点 Run 栏「运行」提交（出图前 `POST /free` 清缓存），产物应与 `setup-first` 逐字节相同（像素比对，办法同 04）；产物落在 `output\<模板前缀>_0000N_.png`，把文件名记在 Comments 给 06 写进课文；跑完删掉这个产物，或留着并记在 Comments。
- 每张图一条命令并带 timeout（`timeout 120 node scripts/figures/screenshots.mjs --only <id>`）；每张开头照 `fresh()` 重新打开页面；弹层「打开、截、Escape」收尾，用 `P.overlays()` 确认为空；截前把鼠标挪到画布中间。
- 全部拍完比对服务端 `comfy.settings.json`、`workflows/`、`subgraphs/` 与开跑前一致，队列为空，自己起的无头 Chrome 已关、临时目录已删。
- 输出仍到 `figures-out/screens/<图 id>.png` 与 `manifest.json`；在 `prepare-site.mjs` 的 MAP 里逐个登记（`dir: 'screens'`，`edge: 3200`），运行后 `src` 自动写进 `00-01` 的 frontmatter。界面截图不进 Releases 的原图 zip，确认 `embed_all.py` 跳过 `screens/`。
- 拍完对照 06 的 caption 核一遍界面文字（模板名、设置项名、菜单项、「问题」页上的两句），有出入以界面为准改课文（控件名照界面原文是文风的约定），并把出入记在本票 Comments。

**Blocked by:** 06

**Status:** done（提交 6e597d5、4d7b1fe；2026-11-29 实现完毕，待冷跑，票 08。课文里有三处和作者原先的说法不同，见 Comments「与票面 / 06 不同的地方」第 2、3、5 条）

- [x] `npm run check:site` 的待补图清单里没有 `00-01`；近景点开能读清界面上的字
- [x] 设置页那张能看见开关是开着的；拍的过程中没点任何会写设置的开关，`comfy.settings.json` 与开跑前一致
- [x] 模板搜索那张能看见混进来的 Wan Animate 和要选的那一条
- [x] 从前端出的第一张图与 `setup-first` 逐字节相同；产物文件名记在 Comments
- [x] 课文里的界面文字与截图逐项核对过，出入已改并记录在 Comments
- [x] 跑完后：服务端 `comfy.settings.json`、`workflows/`、`subgraphs/` 与开跑前一致；自己起的 Chrome 已关、临时目录已删；队列是空的
- [x] `git status --short` 只有本票该改的文件（`screenshots.mjs`、`prepare-site.mjs` 的 MAP、`00-01` 的 frontmatter、`src/assets/figures/`；另加课文正文、README、方案 §7.1，见 Comments 第 10 条）
- [x] 四项收尾检查全过

## Comments

**2026-11-29 实现完毕（提交 6e597d5、4d7b1fe）。**

验收怎么验的：

- `npm run check:site`：待补图清单里没有 `00-01`（全站剩 12 张，都是别的课的）；21 个 id 全部有 `src`，构建产物里 20 个正文图块加页尾的 `setup-first`，没有占位块。
- 设置页三张：只打开、搜、截、Escape。Nodes 2.0 的开关在作者机器上是开着的（服务端设置），「关着的样子」是页面里加的一条样式画出来的（`styleNodes2SwitchOff`：轨道换成页面上另一个关着的开关的颜色、滑块挪回左边），没点开关；跑完 `comfy.settings.json` 的 sha256 与开跑前相同。
- 模板搜索那张：结果第一列是「Wan Animate 2：动作迁移」，第二列是「Anima Base v1：文生图」（框出，编号 ②）。
- 真出图：`setup-running` 走模板浏览对话框加载（和学习者一样）、小面板里选「固定值」、点 Run 栏「运行」；产物 `output/Anima_00009_.png`（这台机器上 `Anima_00001_` 到 `_00008_` 是作者自己的图），1.30 MB；脚本里解 PNG 逐字节比 `figures-out/setup-first/setup-first_00002_.png`，4,194,304 个通道字节 0 处不同（`sharp` 另比一次也是 0）；拍完删掉产物。
- 跑完后：`comfy.settings.json`、`workflows/`（只剩 `测试1.json`）、`subgraphs/`（`Anima T2T.json`）与开跑前一致，队列空；自己起的无头 Chrome 已退，`%TEMP%\anima-course-shots`、`anima-course-shots-drag` 已删；16 张连拍 2 分 42 秒一遍过。
- 四项收尾检查全过：build、`check:site` 退出码 0、`astro check` 0 errors、`npm test` 60 pass。

怎么拍的（重拍的人看这里，细节在 `screenshots.mjs` 文件头和各处注释）：

- 16 张分三类。ComfyUI 界面 13 张：设置页 3、刷新后整屏、模板浏览 2、子图近景 4（提示词、种子菜单、固定值、分辨率选择器）、运行中、拖 PNG 回画布；另加模板加载后的整幅画布 3 张（`setup-template`、`setup-missing` 重拍，`setup-models-found` 新拍）。模型卡文件列表 1 张拼页（无头 Chrome 开 huggingface.co，三个子文件夹各截一张，要下的那行框出）。画出来的 2 张（目录树、输出目录列表）。
- 「第一次加载缺模型」能真实复现，不用旧图：CDP 的 `Fetch` 域拦下 `/api/object_info`，把四个文件从加载器的下拉列表里拿掉，前端就标出缺模型，文件名还是真的（`hideModels` / `restoreModels` 两个钩子）。顶部「发现 4 个问题」的提示条只活四五秒，这两张走快路（`P.load(…, quick)`，不等任务队列浮层挂载）。
- 坑：点「查看详情」会把标签页标成已修改，之后的导航被 beforeunload 挡死（和 04 记的 §6 第 21 条同一种卡法，导航到站外页面也一样）。`fresh()`、`compose()`、`ensureApp()` 和截模型卡之前都先 `closeWorkflowTabs()`；页面真卡住了用 `Target.closeTarget` 关掉、换一个标签页（`reattachPage`）。记进 comfyui 技能 §6 第 22 条。
- 拖 PNG：把产物复制到 `%TEMP%\anima-course-shots-drag\Anima_00001_.png`（学习者第一次出的图就叫这个，这台机器序号早已往后排），`Input.dispatchDragEvent` 拖进画布，新标签页叫 `Anima_00001_`（不带 .png），拍完删副本。

与票面 / 06 不同的地方：

1. `setup-missing` 没有沿用旧图，`setup-template` 也重拍成第一次加载的样子。票面的「前提」说复现不出来，但「决定」里允许造橙色节点；实测拦 `/object_info` 比改文件名干净（文件名是真的）。旧的两张（Desktop 里另一张工作流只缺一个模型的「问题」页、模型已放好的画布）换掉了，第 8 步的「你会看到」现在和图一致。
2. **「问题」页在 ComfyUI 0.46.4 里每行有「复制链接」「下载」「在画布上定位节点」，底部有「全部下载 (5.38 GB)」**，和 05 / 06 说的「没有下载按钮」（11-28 在 Desktop 0.46.2 里看到的）不同。第 9 步、名词表、「这张图是怎么来的」前那段按现在的界面改了：有「下载」，这一课不用它。「下载」点下去会发生什么没试（会在作者机器上下模型），要不要在课文里说一句由作者定。
3. 缺的是四个文件不是三个：三个模型加子图里 Turbo 开关用的 `anima-turbo-lora-v0.2.safetensors`（06 的常见问题已预见到）。第 8、9 步的「你会看到」和 caption 改成四个，常见问题那一条改成「多出 anima-turbo-lora-v0.2.safetensors 这一条是什么」。
4. 模板卡的名字是中文「Anima Base v1：文生图」（全角冒号），06 写的英文名放进「不对的话」（`/templates/index.json` 的英文 title 确实是 “Anima Base v1: Text to Image”）。设置项是「现代节点设计（Nodes 2.0）」，不是 Modern Node Design。
5. **输出目录**：模板 保存图像 的前缀是 `Anima`（没有斜杠），产物直接落在 `output\Anima_00001_.png`，不在 `Anima` 子文件夹里。06 的第 19 步和常见问题写成了 `output\Anima\`，已改；文件名列表和拖回画布两张按这个拍。
6. 模型卡上三个文件在 `split_files/` 的三个子文件夹里，页面显示 4.18 GB / 1.19 GB / 254 MB（十进制）；06 写的 3.89 GB / 1.11 GB / 242 MB 是「问题」页的二进制单位。第 10 步改成进 `split_files` 再进子文件夹，大小按模型卡页面写，总数约 5.6 GB。
7. 速查表：队列模式在界面上是「运行」右边的「运行选项」下拉，三项是「运行 / 运行 (更改时) / 运行 (实时)」（06 暂写 On Change / Instant），已改；「导出」是标签页右键菜单里的一项，原文「导出」，已改。
8. 分辨率选择器 的第三行是「1024 × 1024 1.00 MP」，中间还有一行「百万像素 1.00」，第 16 步照界面改。拖回画布的标签页名不带 .png，第 20 步和 caption 已改。
9. 票面「要拍的画面」里的「保存图像 里的图与侧栏「资产」→「已生成」」没有单独登记 id（06 把第 18 步的图登记成 `setup-expected`，和页尾 `setup-first` 同一张），没拍；08 冷跑时看一眼，要图再登记。
10. 改动的文件比验收清单多课文正文（以界面为准）、README 和 `docs/学习网站方案.md` §7.1（截图数量与拍法说明），都在本票范围内。

留给 08（冷跑）核的：

- Desktop 里「问题」页的样子是否和浏览器一致（「下载」按钮在不在）；点「下载」会发生什么。
- 第 1 步收浮层那段配不配图；桌面版拖 PNG 的行为（机器上新开以文件名命名的标签页 `Anima_00001_`）。
- 06 留下的 Turbo LoRA：没下 LoRA 时「问题」页列四条、照做能出图（本机 LoRA 在，没复现）。
- 无头 Chrome 截的画布左下角有一行渲染统计（T / F / N / V / FS），01-01 的图里也有；是这台机器上无头 Chrome 的样子，学习者的界面没有。

code-review（Standards / Spec 两轴各一轮）后的修改：删掉 FIGURES 里旧的 `setup-template`、`setup-missing` 条目（新条目覆盖了同名键，旧的是死代码）；「第一次加载」从改文件名改成拦 `/object_info`（Spec 轴指出 `-missing` 后缀不是学习者看到的名字）；脚本里加逐字节比像素（Spec 轴指出「办法同 04」没做）；抽出 `openSidebarDialog`、`selectSeedMode`、`waitProgress` / `assertOneActiveTask`、`P.widget`（`l0-running` 也改用），去掉没人传的参数，`canvasClipOf` 改名 `wholeCanvasClip`、`keepToast` 统一成 `keepToasts`；`resetUi` 撤掉加的样式；第 9 步动作行里的“xx 缺失”改成界面原文。

修订后四项收尾检查重跑全过（build、`check:site`、`astro check`、`npm test` 60 个）。
