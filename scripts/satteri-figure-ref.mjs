/**
 * Sätteri（Astro 7 默认 Markdown 处理器）的 hast 插件：
 * 把正文里引用本课 frontmatter `figures` 的图 `![<id>](figure:<id>)` 换成一个空占位元素
 * `<figure data-figure-ref="<id>"></figure>`，页面模板拿到正文 HTML 后再按它切段、渲染图块
 * （src/lib/figure-refs.ts、src/components/ProseBody.astro → FigureBlock.astro，ADR 0002）。
 *
 * 为什么要插件，而不是让模板直接找 <img>：`figure:` 不是 http(s)，Sätteri 不会把它当图片去解析，
 * 但会原样输出 `<p><img src="figure:x" alt="x"></p>`；<figure> 不能嵌在 <p> 里，这一层只有 hast 看得见结构。
 * 只换「单独成段」的：整段只有这一个图、而且这个段落直接在正文层级（不在引用块、列表、表格里）。
 * 这时连 <p> 一起换掉。夹在文字中间的引用原样留着（页面上是一张裂图，看得出写错了），
 * 由文风检查 H7 报「要单独成段」；页尾画廊跳过哪些图（prose-lint.ts 的 figureRefsIn）也按同一个口径。
 * id 取自 URL（alt 只给 H7 核对），title 忽略。
 *
 * Sätteri 的节点是只读视图：改动一律走 ctx 的方法（这里是 replaceNode），visit 本身不用返回节点。
 * 用法：markdown.processor = satteri({ hastPlugins: [satteriBaseLinks(), satteriTableWrap(), satteriFigureRef()] })
 */
const FIGURE_URL = /^figure:(\S+)$/;

export function satteriFigureRef() {
  return {
    name: 'satteri-figure-ref',
    element: {
      filter: ['img'],
      visit(node, ctx) {
        const src = node.properties?.src;
        const id = typeof src === 'string' ? FIGURE_URL.exec(src)?.[1] : undefined;
        if (!id) return;
        const parent = ctx.parent(node);
        const grandparent = parent && ctx.parent(parent);
        const standalone =
          parent?.type === 'element' &&
          parent.tagName === 'p' &&
          parent.children.length === 1 &&
          (grandparent === undefined || grandparent.type === 'root');
        if (!standalone) return;
        ctx.replaceNode(parent, { type: 'element', tagName: 'figure', properties: { dataFigureRef: id }, children: [] });
      },
    },
  };
}
