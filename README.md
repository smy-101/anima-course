# Anima × ComfyUI 学习课程

以 Anima × ComfyUI 为载体、教"AI 生图的一般方法"的循序渐进课程站：14 天、六个阶段、一条双轨路径（工作流 + 提示词），外加一层可搜索的参考（节点字典、标签字典、排错速查、资源）和一个可选择加入的成人附录。

每个参数都标为**起点值**，练习的目的是让学习者用固定种子做出自己的对照图。每页带来源徽章与核实日期。

- 建设方案（内容模型、课程主线、迁移流程、路线图）：[`docs/学习网站方案.md`](docs/学习网站方案.md)
- 原始笔记（一手资料，不参与构建）：[`source/`](source/)

## 本地开发

```bash
npm install
npm run dev          # Windows 浏览器打开 http://127.0.0.1:4321/anima-course/（项目在 WSL 也能访问；别用 localhost，见下）
npm run build        # 构建到 dist/，随后 pagefind 自动建索引（postbuild）
npm run check:site   # 待补图清单 + 死链 + 站点地图 + 未渲染的加粗 + 残留的图引用 + 分享标签 + 文风检查（文风违规在 reports/prose-lint.json；除待补图外任一项有问题都退出码 1）
npm run check        # astro check：TS / .astro 类型检查
npm test             # 提示词检查器与文风检查的规则测试（node --test）
npm run preview      # 预览 dist/，地址同上
```

环境变量：

| 变量 | 默认 | 作用 |
|---|---|---|
| `BASE_PATH` | `/anima-course` | GitHub Pages 项目站点的子路径（= 仓库名） |
| `SITE_URL` | `https://USERNAME.github.io` | 站点根地址 |
| `NSFW` | `true` | `false` 时 `/nsfw/*` 整个不生成，导航与页脚也不出现 |
| `DEV_HOST` | `127.0.0.1` | dev / preview 的监听地址。设为 `0.0.0.0` 可让局域网访问 |

本地链接带 base：`http://127.0.0.1:4321/anima-course/`。别用 `localhost`：本机 Node 把它解析成 `::1`，而 dev / preview 只监听 IPv4 回环，WSL 镜像网络不转发 `::1`，Windows 浏览器会打不开。

## 目录

```
source/                 原始 7 份笔记（一手资料）
src/content/            内容（六个 Content Collections，schema 见 src/content.config.ts）
  lessons/              课程：18 篇，阶段 0–5 已全部迁移（14 天路径）+ 2 篇开发者选修
  nodes/                节点卡（84 张，L0–L8 + 社区节点 + "Anima 为什么不用它"的 SD 系节点），文件名 = 英文类名
  tags/                 标签卡（340 张：四段式全部 SFW 标签 + 常用负向项），文件名 = slug
  troubleshooting/      排错条目：现象 → 先调 → 再调 → 不要
  resources/            参数基线、启动参数、模型清单、模板、工作流文件、误区、链接、换模型时什么不变
  nsfw/                 成人附录（构建开关 NSFW）：规则、词表、负向、模板、合规
src/pages/              路由：/ 阶段地图、/lessons/[id]、/nodes、/tags、/troubleshooting、/resources、/tools、/nsfw、/search
src/components/         FigureGallery（页尾对照图）、FigureBlock（一张图 → 图块，画廊与正文共用）、ProseBody（课程正文，展开正文里的图引用）、Toc（本页目录）、SourceBadge、Icon（内联 SVG）、Acceptance、AgeGate、PromptLint（提示词检查器）、LabLog（实验记录本）
src/lib/               prompt-lint.ts（提示词检查器规则）、lab-log.ts（实验记录本规则）、prose-lint.ts（文风硬规则）、figure-refs.ts（正文按图引用切段）：纯函数，tests/ 有测试；client-filter.ts（列表页即时筛选）、env.ts（模板里用的 url()）
src/lib/client-filter.ts 列表页的即时筛选（标签 / 节点 / 排错共用：计数、无结果提示）
scripts/                check-site.mjs（构建后检查）、prose-lint.mjs（文风检查）、satteri-base-links.mjs（正文链接加 base）、satteri-table-wrap.mjs（正文表格包滚动容器）、satteri-figure-ref.mjs（正文里的图引用换成占位元素）、og-cover.mjs（分享卡片图）、figures/（补图：出图、界面截图、转 WebP、转工作流 JSON、把工作流嵌进 PNG）
.github/workflows/      deploy.yml → GitHub Pages
```

## 写内容

每篇内容都是带 frontmatter 的 Markdown；frontmatter 字段由 `src/content.config.ts` 的 schema 校验，构建时缺字段会直接报错。

- 改内容前先读 `docs/文风.md`：它的硬规则由 `npm run check:site` 里的文风检查（prose-lint）强制，违规退出码 1；软规则靠通读。

- **课程**：`stage` / `order` 决定顺序；`acceptance` 是可勾选的验收清单；`figures[]` 省略 `src` 即渲染"待补图"占位并进入 `npm run check:site` 的清单。正文里要放图，单独成段写一行 `![<id>](figure:<id>)` 引用本课 `figures` 里登记的图：渲染成和页尾画廊一样的图块（点开看原尺寸；缺 `src` 是占位块，同样进清单），被引用的图不再进页尾画廊，引用没登记的 id 构建报错。操作课的每个步骤都必须配图，写法见 `docs/文风.md`「手把手课文」（硬规则 H7）。补图用 `scripts/figures/`：先在开着 ComfyUI 的机器上 `python figures.py <组>` 出 PNG 到 `figures-out/`（不入库），再 `node scripts/figures/prepare-site.mjs` 转成 `src/assets/figures/<id>.webp` 并自动写入 `src: ../../assets/figures/<id>.webp`。
- **界面截图**：`node scripts/figures/screenshots.mjs`（可加 `--only <id,…>`）。它用 Windows 上的 Chrome 无头模式打开本机 ComfyUI 前端，在页面里用前端自己的接口把画面摆好再截，输出到 `figures-out/screens/`；这类图按原始 2 倍分辨率存（`prepare-site.mjs` 的 MAP 里单独给了 `edge`），正文或画廊里点开可以看原尺寸。01-01 的步骤图（`l0-*`，49 张）也是它拍的：每张开头重新打开页面，静态画面用 `app.loadGraphData` 按步骤取节点子集摆好，弹层（搜索框、下拉、种子菜单、保存对话框、改名、拖线松手）用 CDP 原生输入触发，截完 Escape 并确认弹层为空；近景裁剪加编号标注。每次跑完拿服务端的 `comfy.settings.json`、`workflows/`、`subgraphs/` 和开跑前比对，不一致就报。真出图的几张（`l0-running`、`l0-seed-*`、`l0-prompt-b`）产物落在 ComfyUI 的 `output/Anima/` 下。00-01 的步骤图（`setup-*`，18 张，含重拍的 `setup-template`、`setup-missing`）也是它拍的：设置页只截不点开关（Nodes 2.0 的开关是服务端设置，「关着的样子」用页面里加的一条样式画出来，不写设置）；「第一次加载缺模型」的样子靠 CDP 的 `Fetch` 域拦下 `/object_info`、把四个文件从加载器的下拉列表里拿掉，前端就按「没下」处理，文件名还是真的（不碰模型文件）；`setup-running` 走模板浏览对话框加载、点「运行」真出图，产物 `output/Anima_0000N_.png` 拍完删掉，拖 PNG 回画布用 `Input.dispatchDragEvent`；仓库的文件列表是无头 Chrome 截的四张拼页（模型卡的三个子文件夹，加 LoRA 仓库 Anima-Official-LoRAs 的根目录），目录树和输出目录列表是画出来的。`setup-refreshed` 拍的是第一次打开的人按 F5 之后真实看到的样子（前端自带的工作流加“缺失”提示条，不是空画布），同样靠拦 `/object_info`。 01-02 的步骤图（`l1-*`，59 张）也是它拍的（2026-11-30）：开头和「另存为」那十来张走真实路径，先把学习者的 `L0.json` 放进服务端的 `workflows/`（拍完删、核对列表），再点侧栏「工作流」、在标签页上点右键「另存为」（CDP 的右键要带 `buttons` 位）、点子图底部的「进入子图」、点面包屑退出来、关标签页时点「仍然关闭」；静态画面用 `l1Stage` 摆（L1 = L0 + 10 个节点，K采样器 / VAE解码 / 保存图像 往右挪 640 腾出两列，按步骤取节点子集和「控件已拖成输入口」的状态），拖成输入口的两张用 CDP 真拖、松手前截图；五张真出图（Turbo、Full、2:3、强度 0.8 / 0.7）产物是 `output/Anima/L1_0000N_.png`，拍完删，Turbo / Full 和参照逐字节比（参照由 `ensureTurboFullRefs` 把 `l1-turbo-vs-full` 的 `.api.json` 两路各接一个 保存图像 现出），2:3 和 `figures.py` 的 `l1-ratio-2-3` 比。 02-01 的步骤图（`l2-*`，116 张界面图加七张真出图）也是它拍的（2026-12-01）：起点是学习者照 01-02 存的 L1（票 11 第 5 轮存下的那份，内嵌在 `scripts/figures/l2-stage.mjs` 的 `L1_LEARNER`），各步的工作流状态由 `l2-stage.mjs` 的 `l2Stage(step)` / `l2LabelStage(step)` 给（课文改了步号就改那里，截图和冷跑共用一套）；走真实路径的有侧栏「工作流」点 L1、标签页右键「另存为」L2 / L2_label、拔线四张（拖动中 + 松手后）、往 创建列表 接前两条线、把列表拖到控件上、Ctrl 点选、`Ctrl+C` / `Ctrl+Shift+V` 粘分支；七张真出图（cfg 一维、cfg × 种子、带字二维、采样器、steps、调度器、三分支）走 Run 栏「运行」，产物是 `output/Anima/L2_0000N_.png`、`L2_label_0000N_.png`，拍完删，每张在 `figures-out/<图 id>/` 留一份（PNG 里嵌着学习者那份工作流的 prompt 与 workflow，`.api.json` / `.workflow.json` 是从 PNG 里抽出来的）。实验记录本五张是逐张累积的（`labL2`，后面的图里有前面的行）。 03-01 的步骤图（`l3-*`，79 张界面图加五张结果图）也是它拍的（2026-12-02）：起点同 02-01（学习者那份 L1），各步的工作流状态由 `l3-stage.mjs` 的 `l3Stage(step)` 给；走真实路径的有侧栏「工作流」点 L1、标签页右键「另存为」L3、搜索框加 加载图像 和第二个 K采样器、加载图像 的选图面板（点「已导入」、搜文件名、点缩略图）、「显示高级输入」、把 创建列表 拖到 降噪 上、拔线（Esc 之后数字框回来）、六处顶掉（拖到接着线的输入圆点上松手，核连线数不变、来源换了）、拨 布尔值、UNet名称 下拉选 Aesthetic、种子框改 11 / 42、种子菜单选「固定值」、文本框 `Ctrl+A` 粘提示词；输入图 `L0_00001_.png` 由脚本从 `output/Anima/` 复制到 `input/`（拍完删）；五张结果图走 Run 栏「运行」（产物 `output/Anima/L3_0000N_.png` 拍完删），三张单图和页尾 `figures.py` 那三张逐字节相同，两张网格没有参照、和页尾那五张逐格缩到 512 比平均差在 0.2 以内（重采样的噪声）。 03-02 的步骤图（`l3l-*`，92 张界面图加七张结果图）也是它拍的（2026-12-03）：起点是学习者照 03-01 存的 L3（票 17 第 2 轮存下的那份，内嵌在 `scripts/figures/l3l-stage.mjs` 的 `L3_LEARNER`），各步的工作流状态由 `l3lStage(step)` 给；走真实路径的有侧栏「工作流」点 L3、标签页右键「另存为」L3_lora、搜索框加节点（两个 LoRA加载器、每列第一个 浮点数 / 字符串、绘制文字覆盖）、LoRA名称 下拉真点选、按住 Ctrl 点两个 + `Ctrl+B` 真按键（核 `mode` 4 / 0 和 Bypassed 角标）、五处顶掉、把列表拖到 模型强度 / 文字 上、拔线（两幅拼）、拖 图像表格 / 保存图像 的标题栏往右挪；七张结果图走 Run 栏「运行」（`Ctrl+B` 那四张用 `mode: 4` 摆忽略状态后提交，prompt 里 K采样器 的 模型 来源按 expect 核），产物 `output/Anima/L3_lora_0000N_.png` 拍完删，四张单图和 API 直出的参照逐字节相同（参照由 `figures-out/coldrun/l3lxx/scripts/refs19.py` 出，不入库），三格和页尾 `l3-lora-strength` 逐格相同，四宫格四格和四张单图缩 512 后平均差 0.2 以内。输入图 `L0_00001_.png` 同 03-01 由脚本复制到 `input/`（拍完删）。
- **正文链接**写站内绝对路径（`/nodes/KSampler/`），构建时自动加 base。
- **节点**卡片文件名保留类名大小写；**标签**卡片文件名用小写连字符 slug。
- `verified` 写 `YYYY-MM-DD`；`sources` 的 `badge` 只能是 官方 / 源码 / 作者 / 平台 / 社区 / Danbooru。
- 改过 Markdown 处理配置（`astro.config.mjs` 里的 `markdown`）后要清掉内容层缓存：`rm -rf .astro node_modules/.astro`，否则已渲染的正文不会重新处理。

## 界面与样式

- 设计令牌（配色、字号、间距、圆角、动效）全在 `src/styles/global.css` 顶部的 `:root`；页面与组件只用令牌，不写裸色值。深色令牌因选择器不同写了两遍（跟随系统的媒体查询 + 手动切换的 `[data-theme="dark"]`），改一处要同步另一处。
- 方向是内容优先的极简：中性灰 + 单一主色，层级靠字号 / 间距 / 对比；品红只用于"提示词练习"这一种语义标记。
- 对比度：正文 ≥ 4.5:1，大字与控件描边、焦点环 ≥ 3:1。状态色因此分成"文字用深色、填充用亮色"两套（`--ok` / `--ok-fill` 等）。最小字号 12px，移动端正文保持 16px。
- 中文正文用系统自带的 CJK 字体，不加载 Web 字体；图标用 `Icon.astro` 的内联 SVG，不用 emoji。
- 类名是模板和 React 组件共用的契约，改名要一起改。新页面先用 `global.css` 里已有的组件（`.page-head`、`.cards`、`.pill`、`.note`、`.table-wrap`、`.filter-bar` 等），别另起一套。
- 图块只有一个来源：`FigureBlock.astro`，页尾画廊（`FigureGallery`）和正文里的图引用（`ProseBody`）共用，类名（`.figure` / `.figure-open` / `figcaption` / `.figure-placeholder`）和结构都从它来。画廊里是缩略图，外面包了一层链接（`.figure-open`）到原尺寸文件：生成的图看不出差别，界面截图全靠点开才读得出字，所以新加的图不要绕过这层链接。正文里的图块按文章列宽给 `sizes`（步骤图文字密集，不用画廊缩略图的 18rem）。
- 搜索索引只收 `<main>` 里的内容（`Base.astro` 的 `data-pagefind-body`），页头导航和页脚不进索引。放在 `<main>` 里的导航文字（面包屑、目录、翻页器、无结果时的提示）要带 `data-pagefind-ignore`，否则每个页都会因为这些词被搜到。没有可查内容的页面（搜索页、404）给 `Base` 传 `noSearch`。
- 分享卡片：每页输出 canonical 与 Open Graph / X 标签（`Base.astro`；成人附录、搜索页、404 不输出），`npm run check:site` 核对 canonical 指向页面自己、缩略图文件存在且尺寸与声明一致。缩略图是 `public/og-cover.png`（1200 × 630），由 `node scripts/og-cover.mjs` 生成；首页 hero 的文案或令牌改了就重跑。它渲染文字要用系统字体，脚本默认取 Windows 的微软雅黑与 Consolas，字体在别处时设 `OG_FONT_DIR`。

## 部署

推到 `main` 自动走 `.github/workflows/deploy.yml`（`withastro/action` → `actions/deploy-pages`）。构建之后依次跑 `npm run check:site`、`npm run check`、`npm test`，也就是收尾的四项；任一项失败就不部署。仓库 Settings → Pages → Source 选 **GitHub Actions**。`BASE_PATH` / `SITE_URL` 由 workflow 从仓库名自动推出；要下线成人附录，把 workflow 里的 `NSFW` 改为 `'false'`。

示例图原图（内嵌工作流的 PNG）放 GitHub Releases，站内只提交优化副本。原图留在 `figures-out/`（git-ignored），`python scripts/figures/embed_all.py` 会给每张嵌上工作流并打成 `figures-out/anima-course-figures-originals.zip`（文件名即图 id），把这个 zip 传到 Releases 即可。每次补图后重打 zip，传成一个新的正式 Release（标签顺着 `figures-v2`、`figures-v3` 往下，不要设成 pre-release）。站内入口写的是 `releases/latest/download/anima-course-figures-originals.zip`，始终指向最新一个正式 Release 里的同名文件，换 Release 不用改站内。重新生成的办法见 `scripts/figures/figures.py` 顶部注释与 `docs/学习网站方案.md` §7。

## 迁移状态

| 内容 | 状态 |
|---|---|
| 课程阶段 0–5（18 篇） | 已迁移 |
| 节点卡 L0–L8 + 社区节点（UltimateSDUpscale、FaceDetailer 等） | 已迁移 |
| 标签字典 | 四段式的 SFW 标签已全部建卡（340 张）；成人词表不进标签字典，放在成人附录（范围见下一行） |
| 排错速查 | 51 条 |
| 启动参数与 Attention 后端（《节点详解》§5.5） | 已迁移（`resources/startup-args.md`） |
| 概念可迁移：换模型时什么不变、什么要换（《节点详解》§4.1–4.9） | 已迁移（`resources/transfer.md`） |
| 成人附录 | 规则、合规、词表（到 `nsfw` 级：表情 / 身体 / 衣物 / 展示与暗示）、负向、sensitive～nsfw 级模板（纯文字）；性行为 / 体液 / 群交 / 癖好 / 极端标签不进站 |
| 开发者选修（《补充B》：HTTP API / 无界面 / 自定义节点） | 已迁移为阶段 5 末尾的两篇选修课（`elective: true`，不计入 14 天进度） |
| 示例图（76 处占位，清单见 `npm run check:site`） | 65 张已补：56 张对照图（55 张由 `scripts/figures/figures.py` 出 + `l8-pipeline-final` 2048² 成品由 05-04 前端真出补上）+ 9 张原界面截图（含 05-04 补上的 `l8-pipeline-canvas` 全图；原子图内部对照那张 2026-11-30 拆进了 01-02 的步骤图）。剩 3 张：01-03 1、02-02 2（两版权重上都没复现课程说法），已在课里注明；全部 16 篇操作课待补图清零。NAG 那张原先的对照组设错了（正负向都写了 cherry blossoms），2026-11-28 改成正向写 `spring` 后重出：挂不挂 NAG 樱花都在，课文按实测写 |
| 操作课的步骤图（01-01 起手把手课文，49 张） | 49 张已补（`screenshots.mjs`，2026-11-28）：每一步一张近景，编号标在控件行或端口圆点旁；每段末一张整幅画布；弹层用 CDP 原生输入触发；运行后的图、种子 11 / 88 / 23、模板 B 五张真出图（产物在 ComfyUI 的 `output/Anima/` 下）；实验记录本两张截的是站点自己的页面 |
| 02-01 的步骤图（119 张待补 + 新登记 4 张） | 123 张已补（`screenshots.mjs` + `l2-stage.mjs`，2026-12-01）：L1 另存 L2 / L2_label、六个 浮点数 与 创建列表、拔线、图像表格、绘制文字覆盖、字符串 与采样器列表、整数 与 steps 列表、复制分支的三支、六张整幅画布（2900 宽的视口）、实验记录本五张；七张结果图是前端真出的：cfg 一维、采样器、steps 三张和页尾分支法的对照图除字以外逐字节相同，三分支那张只差字号（页尾 5.5、课文 5.0，把页尾那张的 `.api.json` 改成 5.0 重出就逐字节相同）。课文按实测改了四处会让学习者做错的排法（扫采样器前要拔掉 cfg 列表、扫 steps 前要拔掉采样器列表并把标签列表接回「文字」、扫调度器前要拔掉 steps 列表并把采样器列表接回「文字」，各加一步）和几处方位词，karras 调度器在这个模型上发白，见 `.scratch/handholding/issues/13-screenshots-l2.md` |
| 03-01 的步骤图（84 张待补） | 84 张已补（`screenshots.mjs` + `l3-stage.mjs`，2026-12-02）：L1 另存 L3、加载图像 的选图面板、图生图那一串（加载图像 → 缩放图像（像素） → VAE编码）、五个 浮点数 与 创建列表 接 降噪、图像表格、细扫、第二个 UNet加载器 接 切换 的「为假时」、第二个 K采样器 与 Positive E / Negative E、四张整幅画布（2900 宽的视口、scale 0.68）、输入目录文件列表（生成的）、实验记录本六张；五张结果图是前端真出的，三张单图和页尾 `figures.py` 那三张逐字节相同。开工核出 浮点数 只认一位小数（输 0.35 回车变成 0.4），五档的 0.35 改成 0.3、细扫改成 0.3 / 0.4 / 0.5 / 0.6 / 0.7，课文按界面改，见 `.scratch/handholding/issues/16-screenshots-l3.md` |
| 01-02 的步骤图（55 张待补 + 新登记 5 张） | 59 张已补（`screenshots.mjs`，2026-11-30）：官方模板与子图内部、侧栏「工作流」、标签页右键「另存为」、L1 各步的近景与整幅画布（五张整幅是 2800 宽的视口）、实验记录本两张；Turbo、Full、2:3、强度 0.8 / 0.7 五张就是实际出的图，前三张和参照逐字节相同（Turbo / Full 的参照见上，2:3 的是 `figures.py` 新加的 `l1-ratio-2-3`，走 分辨率选择器 算出 832 × 1248）。课文按实测改了八处界面事实（另存为在标签页右键菜单、双击进不了子图、切换 刚加上是开关、拖到数字框上左边亮黄点、旧线自动被替换、分辨率选择器 的「倍数」默认 8 要改 16 等），见 `.scratch/handholding/issues/10-screenshots-l1.md` |
| 03-02 的步骤图（97 张待补 + 原有 `l3-lora-grid` + 新登记 1 张） | 99 张已补（`screenshots.mjs` + `l3l-stage.mjs`，2026-12-03）：L3 另存 L3_lora、改回一张图的管线（布尔值 关、上面 K采样器 连回 VAE解码、前缀、两句提示词）、两个 LoRA加载器 串在 切换 之后（搜索框加节点、LoRA名称 下拉真点选、三条线）、按住 Ctrl 点两个 + `Ctrl+B` 真按键的忽略 / 恢复近景（节点暗一半、Bypassed 角标）、扫强度三个 浮点数 与 创建列表、列表拖到 模型强度 上变输入口、拔线两幅拼、绘制文字覆盖 与四个 字符串 标签、两个列表按位置配对、三张整幅画布（3100 宽的视口、scale 0.65）、`models\loras\` 文件列表（生成的）、实验记录本五张；七张结果图走 Run 栏「运行」（Ctrl+B 四张用 `mode: 4` 摆忽略状态后提交），四张单图和 API 直出的参照逐字节相同，三格和页尾 `l3-lora-strength` 逐格相同（除标签），四宫格四格和四张单图缩 512 后平均差 0.2 以内；真出图核出课文漏了一步（Positive 扫强度后没换回来，四宫格的角色格出不来 Maya 的脸），加了第 86 步，见 `.scratch/handholding/issues/19-screenshots-l3-lora.md` |
| 03-03 的步骤图（50 张待补 + 新登记 2 张） | 52 张已补（`screenshots.mjs` + `t2t-stage.mjs`，2026-12-03）：L1 另存 L1_subgraph、收成子图、「编辑子图组件」面板五次提升、Markdown 便签、发布蓝图、从蓝图起 T2T（分辨率选择器 / 保存图像 / 开关）；两张真出图和参照逐字节相同 |
| 03-04 的步骤图（101 张待补 + 新登记 1 张） | 102 张已补（`screenshots.mjs` + `l4-stage.mjs`，2026-12-04）：T2T 另存 L4、进子图给蓝图副本露五个口（往括号灰点上拖、滚轮放大、双击名字改显示名、面包屑回外面）、三条放大路线各步的近景与整幅、列表扫降噪（创建列表 接 降噪、图像表格 拼图、拔线、删节点）、四次真出图的运行中（A / B / C / 扫描和参照逐字节相同，拼图 `l4-denoise-grid` 新登记）、实验记录本三张；页尾 A / C 两张按像素数量 2.25 用 `figures.py` 重出 |
| 03-05 的步骤图（78 张待补，含 3 张新结果图；`l4-sharpen` 另重出替换） | 78 张已补（`screenshots.mjs` + `l4l-stage.mjs`，2026-12-05）：L4 另存 L4_2048、收「工作流」面板、第二段（缩放Latent / LoRA加载器（仅模型）/ K采样器 / VAE解码（分块）/ 保存图像 各步的搜索框、放置、连线、下拉、数字框、前缀的近景和整幅）、不挂 LoRA（`Ctrl+B` 真按键两张、前缀）、锐化与裁切（顶掉、显示高级输入、图像裁剪 面板的四个数、整幅）、分块放大（拖画布、Ultimate SD Upscale 的六条线和英文参数、整幅）、运行中六张、保存图像 跑完的预览、实验记录本两张；结果图 l4-lora-2048（不挂 / 挂 highres LoRA 两格并排）、l4-sharpen（换成 2048² 脸部裁剪版）、l4-crop-result、l4-tiled 由前端真出登记，第二段的 2048² 和页尾 l4-two-stage 的原图逐字节相同、只比不换；待补图清单剩 10 张（8 张等插件、2 张未复现），03-05 没有待补图；2026-12-15 终票 51 开工时按 0.49.0 / 前端 1.61.21 重拍 15 张（第 40–72 步里 锐化图像 入镜的与 VAE解码（分块） 的高级输入：0.48.2 起它叫 锐化图像/蒙版、输出口 已锐化；搜索框多了一行「让 Agent 查找并安装它」，节点标题多了折叠箭头） |
| 04-01 的步骤图（87 张待补，含 2 张深度对照；`l5-strength` 另重出替换） | 87 张已补（另 `l5-strength` 重出替换；`screenshots.mjs` + `l5-stage.mjs`，2026-12-06）：T2T 另存 L5、收「工作流」面板、滚轮缩小到 56%、进子图把 加载模型补丁 / 应用 Anima LLLite 接在 切换 和 K采样器 之间（按住 K采样器 往下拖、三条线含顶掉）、露 image 口（输入圆点拖到括号灰点）、面包屑回外面、「编辑子图组件」点眼睛露 strength、Canny 路线（加载图像 → Canny边缘检测 0.17 / 0.45 → 反转图像 → 预览图像、获取图像尺寸 顶掉 width / height、图像对比 的滑块）、深度路线（搜索框「蓝图」页签加 Depth Anything 3 实例、换 depth-1、顶掉 image / image_a）、strength 扫描（三个 浮点数 → 创建列表 → 露出来的 strength 口、拔线）、实验记录本四张；四次真出图走 Run 栏「运行」：Canny 成图和页尾 `l5-canny-result` 的原图、控制图和 `l5-canny-control` 的原图都逐字节相同（只比不换），深度两张登记成 `l5-depth-control` / `l5-depth-result`（和起草时 API 直出的逐字节相同），`l5-strength` 换成学习者扫描出的三张各缩 512 拼的；待补图清单剩 8 张（6 张等插件、2 张未复现），04-01 没有待补图 |
| 04-02 的步骤图（71 张待补，含 2 张原有结果图；`l6-b-before` / `l6-b-after` 另重出替换） | 73 张已补（69 张 `l6-*` + 4 张结果图；`screenshots.mjs` + `l6-stage.mjs`，2026-12-07）：L5 另存 L6、收「工作流」面板、按住 Ctrl 框选两次 + Delete 三次清场（删节点时 ComfyUI 把两头的线接回来）、进子图换 inpainting-v2、露 mask 口和 latent_image 口（接着线的输入圆点先 Ctrl + Alt 点断开再拖到括号灰点）、面包屑回外面、遮罩编辑器四张（右键菜单滚到最下面「用遮罩编辑器打开」、厚度 100、CDP 画笔涂脸、保存后 加载图像 换成 clipspace 文件）、路线 B（扩展遮罩 8 / 预览遮罩 / VAE编码（局部重绘）/ 加载VAE、三条线、提示词、前缀、运行中、预览遮罩 的白脸、图像对比 的滑块）、路线 A（Painter 放左边、底图线、光标大小 滑块、CDP 画笔涂左上角、三条顶掉、空Latent图像 / 获取图像尺寸、宽度 / 高度 变输入口、Latent 顶掉、开关、提示词、strength 0.65、前缀、运行中、预览遮罩 的白块、图像对比）、实验记录本两张；两次真出图走 Run 栏「运行」（路线 B 32 s、路线 A Turbo 7.5 s），四张结果图登记 / 替换：`l6-b-after` / `l6-a-after` 是成图，`l6-b-before` / `l6-a-before` 是原图和遮罩左右拼的（遮罩手涂，对 11-27 椭圆那版不逐字节相同，只看图）；课文按界面改五处（遮罩编辑器左边一竖排是五个工具图标不是缩略图、涂完缩略图不变、保存后 图像 一栏只露出 clipspace-pa…、第 47 步点空白不存笔迹——笔迹在点「运行」时才存、`l6-a-before` 右半脸是白的——底图是遮罩编辑器存出来的那张，涂过的地方透明）；待补图清单剩 6 张（4 张等插件、2 张未复现），04-02 没有待补图 |
| 04-03 的步骤图（128 个占位实例待补 = 115 个唯一 id，含 3 张有 src 的参照图与 1 张 l6-detailer 真出替换 / 登记） | 128 个占位全部补上（109 张 `l6o-*` / `l6-crop-*` + 7 张结果 / 对照图；`screenshots.mjs` + `l6o-stage.mjs`，2026-12-08）：L6 另存 L6o、收面板、Ctrl 框选三次清场（线被接回来）、蓝图页签拖放 Anima T2T 实例、宽高种子 / 提示词四次 / 前缀六次真输入、外补画板 / 图像裁剪 / 调整图像/掩码大小 ×2 / VAE编码 / 裁剪遮罩 / 合成图像（遮罩）的搜索与连线（含顶掉）、进子图改降噪 / 面包屑回外面、遮罩编辑器涂手保存、UltralyticsDetectorProvider / 面部细节修复 / UNet加载器 / 加载CLIP / CLIP文本编码 ×3 / 预览图像 / BBOX 检测器 (SEGS) / Detailer (SEGS) 的放置与接线、三张整幅、运行中四张、预览遮罩、Turbo 对照的输出目录页、实验记录本两张；九次真出图走 Run 栏「运行」（横图 16.7 s、扩图 Base 31.4 s 原图区域均值 2.22、hands 59.1 s、裁剪 Base 31.6 s 贴回遮罩外均值 0.000、Turbo 6.2 s 均值差 0.208、修脸 0.35 / 0.45 眼色保住、修手 87.3 s 对原图 1.7% 有差，全过机器判据），四张结果图替换 / 登记（l6-outpaint-before 横图与补边遮罩左右拼、l6-outpaint-after 成图、l6-crop-hand 三联、l6-detailer 修脸前后局部放大）+ 修脸 / 修手两张对照；课文按界面改两处（第 54 步画布节点数 26 → 12、第 109 步记录本取值去逗号——记录本按半角逗号拆值）；待补图清单剩 5 张（1 张等插件、2 张未复现、2 张旧清单），04-03 没有待补图 |
| 05-04 的步骤图与两张原有待补图（147 张待补 = 145 张 `l8p-*` + `l8-pipeline-canvas` 整幅 + `l8-pipeline-final` 2048² 成品） | 147 张全部补上（2 张整幅、4 张运行中、4 张站点页与记录本、136 张近景 + `l8-pipeline-final` 2048² 成品真出登记；`screenshots.mjs` + `l8p-shots.mjs` + `l8p-stage.mjs`，2026-12-12，在 ComfyUI 0.48.2 / 前端 1.61.16 上拍）：`L6` 另存 `L6_inpaint_sub`、Ctrl 多选删 8 节点、进 `#46` 子图删空Latent 与右键 `Remove Slot` 删 `latent_image / width / height` 三口、内层加 `扩展遮罩` / `VAE编码（局部重绘）` / `VAE解码（分块）` 并连线、回外面改名 `Anima Inpaint` 并发布蓝图、选 `L0` 与遮罩编辑器涂脸验证；新建空白存 `Pipeline v1`、拖 `Anima T2T` 改短名 `t2t`、Turbo 试稿、进子图露 5 输出口并改显示名、接 `UltralyticsDetectorProvider` + `面部细节修复`（0.35）+ 路线 C 1536²（`2.25 MP` / `lanczos` / `KSampler②` 0.4）+ 第二段 2048²（`highres LoRA` 1.0 / `KSampler③` 0.3 / `VAE解码（分块）`）+ 拖 `Anima Inpaint` 并 `Ctrl+B` 绕过 + `锐化图像/蒙版`（0.4）+ 主线 `%t2t.seed%/final` 与旁路 `图像裁剪` 16:9 双保存、`Markdown Note` 基线便签、选中主线 `保存图像` 点工具栏蓝色播放三角部分执行跑完、常见误区页两张（右列遮罩样式）与实验记录本（38 行 / 9 基线）；四趟真出图全过判据（`Anima Inpaint` 验证 30.5 s `inMean 39.48 / outMean 1.202`、Turbo 试稿 7.9 s、`Pipeline v1` 2048² 成品 264.2 s 产出的方图与 16:9 裁切对 `walk48/products/` 均 0 差且 `#106` 绕过未执行、部分执行 264.7 s 落盘 `final_00002_.png` 0 差且旁路 `#108/#109` 未执行）；课文按 1.61.16 界面微调两处（第 6 步输入括号行卡片在左侧、第 79 步 `FaceDetailer` 固定值图标是带斜杠交叉箭头且 `CFG` 大写）；待补图清单剩 3 张（01-03 1、02-02 2），05-04 与全站 16 篇操作课清零 |
| 05-03 的步骤图（131 张待补 = 130 张 `l8a-*` + `l8-loop` 重出替换；`l8-grid` 只比不换、`l8-filenames` 保留原图） | 131 张全部补上（4 张整幅、4 张运行中、3 张记录本、119 张近景与输出目录页 + `l8-loop` 三格拼图重出替换；`screenshots.mjs` + `l8a-stage.mjs`，2026-12-12，在 ComfyUI 0.48.2 / 前端 1.61.16 上拍）：新建空白存 `L8_grid`、加载器 / 编码器 / 空Latent 832 × 1248 batch 4 / 共享控件、`PrimitiveNode` 变形与搜选 `er_sde`、`Ctrl+C` + `Ctrl+Shift+V` 带线贴出另两支、拔线、`ImageStitch` ×2、`ImageGrid`（1 列 / 2048 × 1024）、`L4` 另存 `L8_loop` 与三次 `Ctrl+B` 清场、`StartLoop`（`For` / 1 / 4 / 1）与 `EndLoop`（`accumulate` 开）、`VAE解码（分块）`、`StringFormat`（`a` → `b`、`Round {a}`）、双击改短标题 `ks` / `up`、`%date:yyyy-MM-dd%_d%ks.denoise%_s%up.scale_by%/img` 自动分目录、T2T 试「批次数量 2 + 随机值」与「运行 (更改时)」自动入队再切回「运行」、实验记录本两次「生成扫描」加第 8 条基线、两次 `Ctrl+S`；七次真出图全过判据（`L8_grid` 226 s 对探针 0 差、`L8_loop` 304 s 四张对探针各 0 差、`l8-loop` 替换为学习者实出的 1280² / 1600² / 2000² 三格拼图、文件名变量两组落盘无 `%` 残留、批次 2 出两张像素差 74.4%、更改时改 seed 11 自动入队 3.4 s 且队列归 0、切回运行改 seed 23 零触发）；课文按 1.61.16 界面微调三处（`Primitive` 下拉行名 `value`、第 95 步小图排成两行、第 124 步按钮「仍然关闭」）；待补图清单剩 5 张（01-03 1、02-02 2、05-04 2），05-03 没有待补图 |
| 05-02 的步骤图（87 张待补，`l7g-*`；四张有 src 的参照图只比不换） | 87 张全部补上（3 张整幅、5 张运行中、4 张记录本、4 张结果图、71 张近景；`screenshots.mjs` + `l7g-stage.mjs`，2026-12-11，在 ComfyUI 0.48.0 / 前端 1.61.16 上拍）：L7 另存 L7b、两次 `Ctrl+B` 清场、四个补丁的搜索 / 放置与手动两条串线（删补丁线自己接回）、三个 浮点数 + 创建列表、移位 拖成输入口、保存图像② 挪位与 图像表格 顶接、七个前缀、cfg 12 / 6 / 4、空Latent图像 1536 / 1024、「显示高级输入」、Ctrl 多选删除、text 展开大框改提示词、实验记录本两次「生成扫描」、`Ctrl+S`；九次真出图走 Run 栏「运行」（1024² 列表三张 + 拼图对探针 0 差、第一张对作者的 L0 0 差、1536² 三张对探针 0 差、APG / CFG 覆盖 挂与不挂各对探针 0 差、NAG 三张对探针并互相 0 差；耗时 79 / 213 / 28 / 27 / 27 / 27 / 28 / 27 / 27 秒），四张结果图登记（`l7g-shift-1536` 交付物、`l7g-apg-pair` / `l7g-cfg6-pair` 左不挂右挂、`l7g-nag-triplet` 三格逐像素相同）；`l7-nag` 从站里删掉（课文不引用，webp 在 git 历史里）；课文与 1.61.16 界面一致、没有要改的地方；待补图清单剩 5 张（01-03 1、02-02 2、05-04 2），05-02 没有待补图 |
| 05-01 的步骤图（133 个占位实例 / 106 个唯一 id 待补，`l7a-*`；三张有 src 的参照图只比不换） | 133 个占位全部补上（106 张 `l7a-*`：5 张整幅、5 张运行中、2 张记录本、94 张近景；`screenshots.mjs` + `l7a-stage.mjs`，2026-12-10，在 ComfyUI 0.48.0 / 前端 1.61.16 上拍）：T2T 另存 L7、进子图五次拖灰点露口（turbo / base / positive / negative / VAE）、Slot name 改名、面包屑回外面、K采样器 与十个新节点的搜索 / 放置 / 接线（含 保存图像① 顶掉实例 IMAGE、三条顶掉、两个 VAE解码 改接）、「显示高级输入」与四个折叠控件的下拉真点选、复制贴出（带线 / 保持展开）、切点 9 / 21、整幅四张、运行中五张、实验记录本两张、`Ctrl+S`；六次真出图走 Run 栏「运行」（拆开两张互比并对参照两半 0 差、两段对页尾参照 0 差、切点 9 / 21 对探针 0 差、单段 Base 对 L0 0 差、分离Sigma 对两段 0 差），三张有 src 的参照图只比不换；课文按 1.61.16 界面改八处（进子图 45%、括号紧挨面板、Slot name 框无 OK、贴出的种子保持「固定值」等，★清单在票 40 Comments）；待补图清单剩 5 张（01-03 1、02-02 2、05-04 2），05-01 没有待补图 |
| 操作课改手把手（先做后讲） | `01-01`（样板）、`00-01`、`01-02`、`02-01`、`03-01`、`03-02`、`03-03` 已完成（前两课作者冷跑结票；`01-02`、`02-01`、`03-01`、`03-02`、`03-03` 机器冷跑结票，作者冷跑并入全部铺完后的统一冷跑）；其余 9 篇操作课按阶段分批改（`01-03`、`02-02`、两篇选修是非操作课，不改结构） |
| 00-01 的步骤图（16 张待补 + 重拍 2 张） | 18 张已补（`screenshots.mjs`，2026-11-29）：设置页、模板浏览、第一次加载的橙色子图与「问题」页、模型放好后的画布、子图近景（提示词、种子菜单、分辨率选择器）、运行中的进度条、拖 PNG 回画布的新标签页；从模板浏览加载后点「运行」出的图与课文那张逐字节相同。仓库文件列表（模型卡的三个子文件夹和 LoRA 仓库根目录，四张拼页）、模型目录树和输出目录列表（画出来的）不算截图 |
| L0–L8 工作流 JSON、四个工具（实验记录本 / 提示词检查器 / 排错向导 / 误区自测） | 提示词检查器已做（`/tools/prompt-lint/`，18 条规则）；L0 / L1 / L2 / L3 / L4 / L5 / L6 / L7 / L8 的工作流 JSON 由 `scripts/figures/to_workflow.py --all` 生成到 `public/workflows/`（自动布局，拖进画布即可加载），下载入口在 `/resources/workflows/`；实验记录本已做（`/tools/lab-log/`，7 条规则）；排错向导、误区自测待做 |
| 示例图原图（内嵌工作流的 PNG）→ GitHub Releases | Release `figures-v1` 已上传，54 张；NAG 重出后本地 zip 已重打成 55 张，还没传，传成 `figures-v2`。站内入口在 `/resources/workflows/` 和每课的对照图说明里，链接走 `releases/latest/download/…`，以后补图传成新的正式 Release 即可 |

## 技术栈

Astro 7 + MDX + React（islands）+ Pagefind（静态搜索，自动中文分词）+ `@astrojs/sitemap`（成人附录、搜索页、404 不进站点地图，由 `check:site` 把关）。纯静态，无后端；进度与实验记录存浏览器 localStorage，可导出 / 导入 JSON。
