/**
 * 正文引用步骤图（ADR 0002）：把 Sätteri 渲染出来的正文 HTML 按「图引用占位元素」切成段。
 *
 * 链路：Markdown 里单独成段的一行 `![<id>](figure:<id>)`
 *   → scripts/satteri-figure-ref.mjs 把它换成空占位元素 `<figure data-figure-ref="<id>"></figure>`
 *   → 这里把正文切成 [{ html }, { figure }, …]（纯函数：输入 HTML 字符串 + figures 登记表）
 *   → ProseBody.astro 按段渲染：文字用 set:html，图块交给 FigureBlock 组件（与页尾画廊同一个组件）。
 * 图块本身不由这里拼 HTML：它要 <Image> 生成多尺寸，只能在 Astro 模板里渲染。
 *
 * 图源码里哪些 id 被引用了（页尾画廊据此跳过）在 prose-lint.ts 的 figureRefsIn()，口径与插件一致：单独成段才算。
 * 形制同 prose-lint：只用可擦除的 TS 语法，tests/ 用 node --test 直接加载（astro 的类型导入会被擦掉）。
 */
import type { ImageMetadata } from 'astro';

/** frontmatter `figures` 登记表的一行（content.config.ts 的 lessons.figures 校验后）：src 带着宽高，<Image> 要用 */
export interface RegisteredFigure {
  id: string;
  caption: string;
  group?: string;
  src?: ImageMetadata;
}

export type BodySegment = { html: string } | { figure: RegisteredFigure };

/** 占位元素：id 里没有引号；属性顺序与取值由插件决定 */
const PLACEHOLDER = /<figure\s+data-figure-ref="([^"]+)"[^>]*>\s*<\/figure>/g;

/**
 * 把正文 HTML 按占位元素切段：占位前后的 HTML 原样保留（空段不产生），占位换成登记表里对应的图。
 * 引用了登记表里没有的 id 就抛错（构建期失败）：信息里写明课的 id、图的 id 和已登记的 id。
 * @param lessonId 课的 id，只用于报错信息
 */
export function splitFigureRefs(html: string, figures: readonly RegisteredFigure[], lessonId = ''): BodySegment[] {
  const byId = new Map(figures.map((f) => [f.id, f] as const));
  const out: BodySegment[] = [];
  let last = 0;
  for (const m of html.matchAll(PLACEHOLDER)) {
    const id = m[1];
    const figure = byId.get(id);
    if (!figure) {
      const have = [...byId.keys()].join('、') || '无';
      throw new Error(`${lessonId ? `课程 ${lessonId} ` : ''}正文引用了没有登记的图「${id}」：在本课 frontmatter 的 figures 里登记它（已登记：${have}）`);
    }
    if (m.index > last) out.push({ html: html.slice(last, m.index) });
    out.push({ figure });
    last = m.index + m[0].length;
  }
  if (last < html.length) out.push({ html: html.slice(last) });
  return out;
}
