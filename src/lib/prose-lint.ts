/**
 * 站点文风检查（纯函数）：`docs/文风.md` 的七条硬规则 H1–H7。
 * 软规则（S 开头）要通读整篇才能判断，不在这里 lint。
 * 形制同 prompt-lint：只用可擦除的 TS 语法（无 enum / namespace），tests/ 用 node --test 直接加载。
 */
import type { Severity } from './prompt-lint.ts';

/** 内容集合。成人附录（nsfw）规范暂不覆盖，传进来会报错而不是悄悄放过 */
export type Collection = 'lessons' | 'troubleshooting' | 'resources' | 'nodes' | 'tags';
export type RuleId = 'H1' | 'H2' | 'H3' | 'H4' | 'H5' | 'H6' | 'H7';

/** 每个集合查哪些规则：字典卡（nodes / tags）只查加粗与引号 */
export const RULE_SETS: Record<Collection, readonly RuleId[]> = {
  lessons: ['H1', 'H2', 'H3', 'H4', 'H5', 'H6', 'H7'],
  troubleshooting: ['H2', 'H3', 'H4', 'H6'],
  resources: ['H2', 'H3', 'H4', 'H6'],
  nodes: ['H2', 'H6'],
  tags: ['H2', 'H6'],
};

export const RULE_TITLE: Record<RuleId, string> = {
  H1: '无三连目录',
  H2: '加粗密度',
  H3: '标题长度',
  H4: '导语长度',
  H5: '固定区块重名',
  H6: '直引号',
  H7: '步骤完整',
};

/** 硬规则的数值（docs/文风.md），在试点课 01-03 上校准后定下 */
export const LIMITS = { boldPerKilo: 4, titleChars: 20, summaryChars: 70 };

/** H5：页面上已有的固定区块，课程正文的小节不得与之重名（docs/文风.md H5 列的四个：验收清单、对照图、本课涉及、翻页器；「验收」是反例里的写法） */
const FIXED_SECTIONS = ['验收', '验收清单', '对照图', '本课涉及', '翻页器'];
/** H3：标题开头的路径前缀，如「L4 · 」，不计入长度 */
const PATH_PREFIX = /^[A-Z]\d+\s*·\s*/;
const CJK_CHAR = /[\u4e00-\u9fff]/g;
/** Markdown 的二级标题（`##`）；缩进不超过 3 格，后面不再跟 #（### 不是二级）。别与规则 H2（加粗密度）混 */
const LEVEL2_HEADING = /^ {0,3}##(?!#)[ \t]*(.*)$/;
/** 任意级别的 ATX 标题（`#` 到 `######`）：H7 里步骤的范围到下一个标题为止 */
const ANY_HEADING = /^ {0,3}#{1,6}(?!#)/;
/** H7：手把手课文的步骤标题，四级「第 N 步 <动词开头的一句话>」 */
const STEP_HEADING = /^ {0,3}####(?!#)[ \t]*第[ \t]*(\d+)[ \t]*步(.*)$/;
/** 正文引用本课登记的图：`![<id>](figure:<id>)`，可带 Markdown 的 title。第 1 组 alt，第 2 组 id。用在遮罩过的正文上，行内代码里的不算 */
export const FIGURE_REF = /!\[([^\]]*)\]\(figure:([^\s)]+)(?:\s+"[^"]*")?\)/g;
/** H7：段落以「你会看到」开头（可以带加粗）。段落起点 = 正文开头，或空行之后；上一行还有字的软换行不算 */
const SEE_PARAGRAPH = /(?:^|\n[ \t]*\n)(?:[ \t]*\n)*[ \t]*(?:\*\*)?你会看到/;
/** 围栏代码块的开闭行（``` 或 ~~~，可带语言名） */
const FENCE = /^ {0,3}(`{3,}|~{3,})(.*)$/;

export interface LintInput {
  collection: Collection;
  /** YAML 解析后的 frontmatter 对象；没有 frontmatter 就是 null */
  frontmatter: unknown;
  /** 去掉 frontmatter 的 markdown 正文；行号相对这段文本 */
  body: string;
}

export interface Finding {
  rule: RuleId;
  severity: Severity;
  /** frontmatter 字段路径（`title`、`acceptance[2]`、`sources[0].note`）；正文上的违规没有 */
  field?: string;
  /** 正文行号（相对 body，从 1 起）；frontmatter 上的违规没有 */
  line?: number;
  /** 正文列号（按码点，从 1 起）；只有逐处报的 H6 有 */
  column?: number;
  /** 说明：哪里、多少、上限多少 */
  message: string;
  /** 数字（报告里排序、汇总用）：H2 是 bold / chars / perKilo，H3、H4 是 length，H7 编号是 step / expected；上限见 LIMITS */
  numbers?: Record<string, number>;
  /** 命中的原文：标题、导语、含直引号的值，或直引号前后的片段 */
  excerpt?: string;
}

/** 把围栏代码块整块、行内代码跨度整个换成等长的空格（换行保留）：代码里的内容不参与任何规则，行号与列号不变 */
function maskCode(body: string): string {
  let fence: { char: string; length: number } | null = null;
  const lines = body.split('\n').map((line) => {
    const m = FENCE.exec(line);
    if (fence) {
      // 闭围栏：同一种字符、不短于开围栏、后面不带语言名
      if (m && m[1][0] === fence.char && m[1].length >= fence.length && m[2].trim() === '') fence = null;
      return '';
    }
    if (m) fence = { char: m[1][0], length: m[1].length };
    return m ? '' : line;
  });
  return lines
    .join('\n')
    .replace(/(`+)(?:(?!\1)[\s\S])*\1/g, (span) => span.replace(/[^\n]/g, ' '));
}

/** 成对的 `**…**`，一对算一处：空行隔开的块内从左到右配对，内容非空（`****` 分隔线不算） */
function countBold(text: string): number {
  let n = 0;
  for (const block of text.split(/\n[ \t]*\n/)) {
    for (let i = 0; (i = block.indexOf('**', i)) !== -1; ) {
      const close = block.indexOf('**', i + 3);
      if (close === -1) break;
      n++;
      i = close + 2;
    }
  }
  return n;
}

function countCjk(text: string): number {
  return (text.match(CJK_CHAR) ?? []).length;
}

/** 正文小节：行号与去掉收尾 # 的标题文本 */
function level2Headings(masked: string): Array<{ line: number; text: string }> {
  const out: Array<{ line: number; text: string }> = [];
  masked.split('\n').forEach((line, i) => {
    const m = LEVEL2_HEADING.exec(line);
    if (m) out.push({ line: i + 1, text: m[1].replace(/[ \t]+#+[ \t]*$/, '').trim() });
  });
  return out;
}

/** H7 的一个步骤：标题行号、编号、到下一个标题为止的正文（遮罩过的）。start 是正文起点在整段里的偏移 */
interface Step {
  line: number;
  n: number;
  body: string;
  start: number;
}

/**
 * H7：步骤及其正文范围。范围从标题的下一行起，到下一个任意级别的标题为止（正文末尾也算结束）。
 * 传进来的是遮罩过的正文，代码块里的「#### 第 N 步」已经被抹掉。
 */
function steps(masked: string): Step[] {
  const out: Step[] = [];
  let open: Step | null = null;
  let offset = 0;
  const close = (end: number) => {
    if (!open) return;
    open.body = masked.slice(open.start, end);
    open = null;
  };
  masked.split('\n').forEach((line, i) => {
    const start = offset;
    offset += line.length + 1;
    const m = STEP_HEADING.exec(line);
    if (m) {
      // 紧挨着的上一个步骤到这里为止
      close(start);
      open = { line: i + 1, n: Number(m[1]), body: '', start: offset };
      out.push(open);
      return;
    }
    // 下一个任意级别的标题：当前步骤到这里为止
    if (open && ANY_HEADING.test(line)) close(start);
  });
  close(masked.length);
  return out;
}

/** frontmatter 里所有字符串值及其字段路径（递归；数组和对象都下钻） */
function* stringValues(value: unknown, path = ''): Generator<{ path: string; value: string }> {
  if (typeof value === 'string') {
    yield { path, value };
  } else if (Array.isArray(value)) {
    for (let i = 0; i < value.length; i++) yield* stringValues(value[i], `${path}[${i}]`);
  } else if (value && typeof value === 'object') {
    for (const [key, v] of Object.entries(value)) yield* stringValues(v, path ? `${path}.${key}` : key);
  }
}

function codePoints(s: string): number {
  return [...s].length;
}

function clip(s: string, max: number): string {
  const cps = [...s];
  return cps.length > max ? `${cps.slice(0, max).join('')}…` : s;
}

/** 「处每千字」保留一位小数：5 → 5，22.63 → 22.6 */
function perKilo(bold: number, chars: number): number {
  return Math.round((bold * 1000 / chars) * 10) / 10;
}

export function lintProse(input: LintInput): Finding[] {
  const rules = RULE_SETS[input.collection];
  if (!rules) {
    throw new Error(`prose-lint 没有集合 ${String(input.collection)} 的规则集（只有 ${Object.keys(RULE_SETS).join(' / ')}）`);
  }
  const findings: Finding[] = [];
  const frontmatter = (input.frontmatter ?? {}) as Record<string, unknown>;
  const masked = maskCode(input.body);
  const headings = rules.includes('H1') || rules.includes('H5') ? level2Headings(masked) : [];

  // H1 无三连目录：「## 目标」或带冒号副题的「## 目标：…」
  if (rules.includes('H1')) {
    for (const { line, text } of headings) {
      if (!/^目标(?:\s*[：:].*)?$/.test(text)) continue;
      findings.push({
        rule: 'H1', severity: 'error', line,
        message: `正文有「## 目标」小节，和标题、导语把讲什么说了三遍：删掉这一节，要留的内容并入第一个小节`,
        excerpt: `## ${text}`,
      });
    }
  }

  // H2 加粗 ≤ 4 处 / 千字（字数按汉字数；没有汉字就谈不上每千字）
  if (rules.includes('H2')) {
    const bold = countBold(masked);
    const chars = countCjk(masked);
    if (chars > 0 && bold * 1000 > LIMITS.boldPerKilo * chars) {
      const density = perKilo(bold, chars);
      findings.push({
        rule: 'H2', severity: 'error', numbers: { bold, chars, perKilo: density },
        message: `加粗 ${bold} 处 / ${chars} 字 ≈ ${density} 处每千字（上限 ${LIMITS.boldPerKilo}）：只给界面上的控件 / 节点名和每节那一句不能漏的话加粗`,
      });
    }
  }

  // H3 标题 ≤ 20 字：去掉路径前缀后按码点计
  if (rules.includes('H3') && typeof frontmatter.title === 'string') {
    const length = codePoints(frontmatter.title.replace(PATH_PREFIX, ''));
    if (length > LIMITS.titleChars) {
      findings.push({
        rule: 'H3', severity: 'error', field: 'title', numbers: { length },
        message: `标题 ${length} 字（上限 ${LIMITS.titleChars}）：去掉「L4 · 」类路径前缀后计；动词开头，说这一课做什么`,
        excerpt: frontmatter.title,
      });
    }
  }

  // H4 导语 ≤ 70 字
  if (rules.includes('H4') && typeof frontmatter.summary === 'string') {
    const length = codePoints(frontmatter.summary);
    if (length > LIMITS.summaryChars) {
      findings.push({
        rule: 'H4', severity: 'error', field: 'summary', numbers: { length },
        message: `导语 ${length} 字（上限 ${LIMITS.summaryChars}）：一句话，主语「你」，说学完你能做什么`,
        excerpt: frontmatter.summary,
      });
    }
  }

  // H5 正文小节不与固定区块重名
  if (rules.includes('H5')) {
    for (const { line, text } of headings) {
      if (!FIXED_SECTIONS.includes(text)) continue;
      findings.push({
        rule: 'H5', severity: 'error', line,
        message: `正文小节「${text}」与页面的固定区块重名：删掉这一节，独有的提示并入验收清单或对应小节`,
        excerpt: `## ${text}`,
      });
    }
  }

  // H6 引号：frontmatter 所有字符串值（递归）里不得有 ASCII 直引号
  if (rules.includes('H6')) {
    for (const { path, value } of stringValues(frontmatter)) {
      const n = value.split('"').length - 1;
      if (!n) continue;
      findings.push({
        rule: 'H6', severity: 'error', field: path,
        message: `frontmatter 的 ${path} 里有 ${n} 个 ASCII 直引号：换成 “ ”`,
        excerpt: clip(value, 80),
      });
    }

    // H6 引号：代码跨度之外的正文，逐处报行列
    const lines = input.body.split('\n');
    let line = 0;
    let lineStart = 0;
    for (let i = 0; i < masked.length; i++) {
      if (masked[i] === '\n') {
        line++;
        lineStart = i + 1;
        continue;
      }
      if (masked[i] !== '"') continue;
      // 非围栏行的遮罩与原行等长，所以遮罩里的列就是原文里的列
      const at = codePoints(masked.slice(lineStart, i));
      const cps = [...(lines[line] ?? '')];
      const from = Math.max(0, at - 12);
      const to = Math.min(cps.length, at + 13);
      findings.push({
        rule: 'H6', severity: 'error', line: line + 1, column: at + 1,
        message: 'ASCII 直引号：换成 “ ”',
        excerpt: `${from > 0 ? '…' : ''}${cps.slice(from, to).join('')}${to < cps.length ? '…' : ''}`,
      });
    }
  }

  // H7 步骤完整（手把手课文，ADR 0002）：每个「第 N 步」到下一个标题为止，要有以「你会看到」开头的一段和一个已登记的图引用；编号从 1 起连续。
  // 没有步骤标题的课不查。
  if (rules.includes('H7')) {
    const figureIds = new Set(
      (Array.isArray(frontmatter.figures) ? frontmatter.figures : []).flatMap((f) =>
        f && typeof f === 'object' && typeof f.id === 'string' ? [f.id] : [],
      ),
    );
    const sourceLines = input.body.split('\n');
    steps(masked).forEach((s, index) => {
      const expected = index + 1;
      // 标题原文从正文取：遮罩会把标题里的行内代码抹掉
      const title = sourceLines[s.line - 1].trim();
      const atHeading = (message: string, numbers?: Record<string, number>): Finding => ({
        rule: 'H7', severity: 'error', line: s.line, numbers, message, excerpt: title,
      });
      if (!SEE_PARAGRAPH.test(s.body)) {
        findings.push(atHeading(`第 ${s.n} 步下面没有以「你会看到」开头的一段：写一句做完这一步后屏幕上会出现什么`));
      }
      // 逐行看图引用：整行只有它才算这一步的步骤图（与 satteri-figure-ref.mjs 只换单独成段的口径一致）
      let hasFigure = false;
      s.body.split('\n').forEach((line, i) => {
        const lineNo = s.line + 1 + i;
        for (const m of line.matchAll(FIGURE_REF)) {
          const [, alt, id] = m;
          if (alt !== id) {
            findings.push({
              rule: 'H7', severity: 'error', line: lineNo,
              message: `图引用的 alt「${alt}」与 id「${id}」不同：写成 \`![${id}](figure:${id})\``,
              excerpt: m[0],
            });
          }
          if (!figureIds.has(id)) {
            findings.push({
              rule: 'H7', severity: 'error', line: lineNo,
              message: `第 ${s.n} 步引用的图「${id}」没有在本课 frontmatter 的 figures 里登记`,
              excerpt: m[0],
            });
          }
          if (line.trim() === m[0]) {
            hasFigure = true;
          } else {
            findings.push({
              rule: 'H7', severity: 'error', line: lineNo,
              message: `图引用要单独成段的一行：把 \`![${id}](figure:${id})\` 前后的文字挪到别的段落`,
              excerpt: line.trim(),
            });
          }
        }
      });
      if (!hasFigure) {
        findings.push(
          atHeading(`第 ${s.n} 步没有步骤图：单独成段写一行 \`![<id>](figure:<id>)\`，id 是本课 frontmatter 的 figures 里登记的`),
        );
      }
      if (s.n !== expected) {
        findings.push(
          atHeading(`步骤编号要从 1 起连续递增：这里是第 ${s.n} 步，应为第 ${expected} 步`, { step: s.n, expected }),
        );
      }
    });
  }

  return findings;
}

/**
 * 正文（Markdown 源）里引用的图 id，按出现顺序去重：只认单独成段的一行（和插件换占位元素的口径一致），
 * 代码块与行内代码里的写法不算。页尾画廊据此跳过被正文引用的图（ADR 0002）。
 */
export function figureRefsIn(body: string): string[] {
  const out: string[] = [];
  for (const line of maskCode(body).split('\n')) {
    for (const m of line.matchAll(FIGURE_REF)) {
      if (line.trim() !== m[0]) continue;
      if (!out.includes(m[2])) out.push(m[2]);
    }
  }
  return out;
}
