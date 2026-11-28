# 01: 正文引用步骤图 + 手把手写法契约 + lint

**What to build:** 三件事，都在机制侧，给 02 的文字稿铺路。

1. 课程正文能用 `![<id>](figure:<id>)` 引用本课 frontmatter `figures` 里登记的图，渲染成与页尾画廊相同的图块；缺 `src` 时是「待补图」占位并进 `npm run check:site` 的清单；被正文引用的图不再出现在页尾画廊。
2. `docs/文风.md` 加一节「手把手课文」。
3. `prose-lint` 加硬规则 H7「步骤完整」。

先读：`GLOSSARY.md`（手把手 / 步骤 / 步骤图 / 对照图）、`docs/adr/0002-操作课改手把手.md`、`.scratch/handholding/spec.md`（Implementation Decisions 的「步骤的写法」「图的机制」「文档与检查」）、`docs/文风.md`、`src/pages/lessons/[id].astro`、`src/components/FigureGallery.astro`、`src/content.config.ts`（`lessons.figures`）、`scripts/satteri-table-wrap.mjs`（Sätteri hast 插件先例）、`astro.config.mjs`、`scripts/check-site.mjs`（收待补图的那条正则，约第 87 行）、`src/lib/prose-lint.ts` 与 `tests/prose-lint.test.mjs`、`scripts/prose-lint.mjs`、README 的「写内容」「界面与样式」。

决定：

- 引用语法：单独成段的一行 `![<id>](figure:<id>)`，alt 与 id 相同。
- 图块复用现有的类名与结构（`.figure` / `.figure-open` / `figcaption` / `.figure-placeholder`；README 说类名是模板与组件共用的契约）：把「一张图 → 图块」抽成画廊和正文共用的小组件或函数。正文图的 `sizes` 按文章列宽给（窄屏 100vw），`widths` 给到 960——步骤图文字密集，别沿用画廊缩略图的 18rem。
- 替换放在哪由你定，两条路都行：(a) hast 插件把引用换成一个空占位元素（如 `<figure data-figure-ref="id">`），页面模板拿到正文 HTML 后再展开；(b) 不写插件，直接在模板里按 Sätteri 实际输出的 `<img>` 结构替换。动手前先确认 Sätteri 对 `figure:` 这种伪协议 URL 怎么处理（会不会被当成相对路径去解析图片、让构建失败）。拿到正文 HTML 的办法：Astro 的 Container API（`astro/containers`）能把 `<Content>` 渲染成字符串，本仓库是 Astro 7，先确认导出名。无论哪条路，替换逻辑写成纯函数（输入 HTML 字符串 + figures，输出 HTML 字符串），`tests/` 里有用例。
- 待补图：正文里的占位块带 `data-figure-todo="<caption>"`，并且仍能被 `scripts/check-site.mjs` 收进 `reports/figures-todo.json`（那条正则要求 `<figure>` 上有 `data-figure-group`；正文图没有组，属性给空串或改正则，二选一，清单里组名显示「—」）。
- 引用了 `figures` 里没有的 id：构建期报错，信息里写明课的 id 和图的 id。
- 页尾画廊：跳过被正文引用的 id。画廊那段说明删掉「界面截图是本站在同一套环境里截的」和「界面截图尤其要看大图」（界面截图以后在正文里），保留「点任一张图可以在新标签页看原尺寸」。
- 「手把手课文」一节写进 `docs/文风.md`：适用范围（有「第 N 步」标题的课）、三条标准、粒度三规则、四行写法、图引用语法、「不对的话」的用法、加粗不给控件名、控件名照界面中文原文、先做后讲（步骤在前，原理放到做过之后，速查放页尾）。H7 进「硬规则」列表，依据写 ADR 0002，给本站正反例（可以虚构一段示意，标明是示意）。
- H7「步骤完整」（规则集 lessons）：对每个四级标题「第 N 步」，到下一个任意级别的标题为止，必须有 (1) 一段以「你会看到」开头；(2) 一个 `](figure:<id>)`；(3) 该 id 在 frontmatter 的 `figures` 里；另外 (4) 步骤编号从 1 起连续递增。没有步骤标题的课不查。
- README「写内容」加一句引用语法；AGENTS.md「按任务分支」的「写课程」条目补一句：操作课按 `docs/文风.md`「手把手课文」写，正文图用 `![id](figure:id)` 引用。

**Status:** done（提交 dd523d9；作者通读待定）

- [x] 验证用的引用（临时放进任意一课，验证后撤掉；或直接留给 02 的真实内容验证）：构建产物里是 `.figure` 块，含 `.figure-open` 原尺寸链接和 `figcaption`；缺 `src` 时是占位块，且出现在 `reports/figures-todo.json`
- [x] 被引用的图不出现在页尾画廊
- [x] `npm test`：H7 的四种缺失各报一条、齐全不报、无步骤标题的课不报；替换函数有 src / 无 src / 未登记 id 三种用例
- [x] `docs/文风.md` 有「手把手课文」一节与 H7；README、AGENTS.md 各加了那一句
- [x] 375 / 768 / 1280 三个宽度、浅 / 深两套主题下看过正文里的图块（点开原尺寸的链接在）
- [x] 四项收尾检查全过

## Comments

**2026-11-28 实现完毕（提交 dd523d9）。**

验收怎么验的：

- 临时在 `01-01` 放了两处引用（一个有 `src`、一个待补），构建产物里 `.prose` 下是 `figure.figure.figure-body`，含 `.figure-open` 原尺寸链接、`srcset`（480 / 768 / 960）与 `figcaption`；待补那个是带 `data-figure-todo` 的占位块，进了 `reports/figures-todo.json`，组名「—」（清单从 12 张变 13 张，撤掉后回到 12 张、组名不变）。`l0-pipeline` 从页尾画廊消失，「管线」组随之消失。验证完已撤掉，`01-01` 的内容没动。
- 引用没登记的 id：构建失败，报错写明「课程 01-01-l0-minimal 正文引用了没有登记的图「nope」」并列出已登记的 id。
- 没有引用的页面：与 HEAD 的产物逐页比对，471 页只有 CSS 包的哈希（加了样式）和画廊说明那一句不同。
- 375 / 768 / 1280 × 浅 / 深：用 CDP 仿真视口截图看过正文里的图块（缩略图、说明、占位块）和页尾画廊。
- `npm test` 60 个用例全过（H7 的四种缺失各报一条、齐全不报、无步骤标题的课不报；替换函数有 src / 无 src / 未登记 id）。四项收尾检查全过。
- code-review（Standards / Spec 两轴）：无 P0 / P1；P2 都已处理。

与票面不同的地方，给 02 起的票知道：

- 替换函数输出的是段（`{ html } | { figure }`），不是 HTML 字符串。图块要 `<Image>` 生成多尺寸，只能在 Astro 模板里渲染；输出段才能让正文和画廊共用同一个组件（`FigureBlock.astro`）。票写「两条路都行」「小组件或函数」。
- 取正文 HTML 没用 Container API（本仓库 Astro 7 里导出名是 `experimental_AstroContainer`），用的是公开的 `Astro.slots.render()`：`ProseBody.astro` 包住 `<Content />`。
- 插件只换「单独成段」的引用（整段只有它、且段落直接在正文层级）。夹在文字中间、在引用块 / 列表 / 表格里的原样留着，页面上是一张裂图。原因：`<figure>` 不能嵌在 `<p>` 里。所以 H7 多了一条「图引用要单独成段的一行」、还多查了 alt 与 id 不同（票只列四条）；页尾画廊跳过哪些图也按这个口径（含 `![a](figure:a "title")` 这种带 title 的写法，不过 title 的直引号会被 H6 报，实际别用）。`check:site` 多一项「残留的图引用」兜底：没展开的占位元素、没换成图块的 `figure:` 图片。
- 画廊说明里的「界面截图尤其要看大图」按票删了，但 `00-01` 页尾现在仍是界面截图（`setup-ui`、`setup-template` 还没被正文引用）。05 铺到 `00-01` 之前，这句话对读者仍然成立；要不要等搬图时再删，作者定。
- 画廊的「目前还有 N 张待补」改成「本课还有 N 张待补」：现在正文里的占位块也计数。

顺手发现、没动的内容问题：`src/assets/figures/l0-prompt-tags.webp` 与 `l7-shift-3.webp` 是同一个文件（md5 相同），构建时 Vite 按内容去重，`01-01` 画廊里「同一 seed，模板 A（纯标签）」显示的文件名是 `l7-shift-3`。两张图必有一张是错的，要重出，不在这张票的范围内。

可以晚点做的：GLOSSARY 里加「图引用」一词（正文里单独成段的一行 `![<id>](figure:<id>)`）。
