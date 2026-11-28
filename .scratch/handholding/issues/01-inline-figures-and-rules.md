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

**Status:** ready-for-agent

- [ ] 验证用的引用（临时放进任意一课，验证后撤掉；或直接留给 02 的真实内容验证）：构建产物里是 `.figure` 块，含 `.figure-open` 原尺寸链接和 `figcaption`；缺 `src` 时是占位块，且出现在 `reports/figures-todo.json`
- [ ] 被引用的图不出现在页尾画廊
- [ ] `npm test`：H7 的四种缺失各报一条、齐全不报、无步骤标题的课不报；替换函数有 src / 无 src / 未登记 id 三种用例
- [ ] `docs/文风.md` 有「手把手课文」一节与 H7；README、AGENTS.md 各加了那一句
- [ ] 375 / 768 / 1280 三个宽度、浅 / 深两套主题下看过正文里的图块（点开原尺寸的链接在）
- [ ] 四项收尾检查全过
