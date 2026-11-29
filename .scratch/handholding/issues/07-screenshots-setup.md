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

**Status:** ready-for-agent（06 已于 2026-11-29 结票；上面「留给 07 核的界面事实」在 06 的 Comments 里）

- [ ] `npm run check:site` 的待补图清单里没有 `00-01`；近景点开能读清界面上的字
- [ ] 设置页那张能看见开关是开着的；拍的过程中没点任何会写设置的开关，`comfy.settings.json` 与开跑前一致
- [ ] 模板搜索那张能看见混进来的 Wan Animate 和要选的那一条
- [ ] 从前端出的第一张图与 `setup-first` 逐字节相同；产物文件名记在 Comments
- [ ] 课文里的界面文字与截图逐项核对过，出入已改并记录在 Comments
- [ ] 跑完后：服务端 `comfy.settings.json`、`workflows/`、`subgraphs/` 与开跑前一致；自己起的 Chrome 已关、临时目录已删；队列是空的
- [ ] `git status --short` 只有本票该改的文件（`screenshots.mjs`、`prepare-site.mjs` 的 MAP、`00-01` 的 frontmatter、`src/assets/figures/`）
- [ ] 四项收尾检查全过

## Comments
