import { test } from 'node:test';
import assert from 'node:assert/strict';
import { satteri } from '@astrojs/markdown-satteri';
import { satteriFigureRef } from '../scripts/satteri-figure-ref.mjs';
import { splitFigureRefs } from '../src/lib/figure-refs.ts';
import { figureRefsIn } from '../src/lib/prose-lint.ts';

const FIGURES = [
  { id: 'l0-pipeline', src: { src: '/a.webp', width: 3200, height: 1460 }, caption: 'L0 连线总览' },
  { id: 'l0-step-add-node', caption: '双击空白处弹出的搜索框' },
];

/** 用和 astro.config.mjs 同一套处理器渲染一段 Markdown，看插件把图引用换成了什么（去掉末尾的换行） */
async function render(md) {
  const processor = satteri({ hastPlugins: [satteriFigureRef()] });
  const renderer = await processor.createRenderer({ syntaxHighlight: 'shiki', shikiConfig: { theme: 'github-dark' }, gfm: true, smartypants: true });
  return (await renderer.render(md, { frontmatter: {} })).code.trimEnd();
}

test('Sätteri 插件：单独成段的 ![id](figure:id) 换成占位元素，外面不再包 <p>', async () => {
  const html = await render('先双击空白处。\n\n![l0-pipeline](figure:l0-pipeline)\n\n再输入类名。\n');
  assert.equal(html, '<p>先双击空白处。</p>\n<figure data-figure-ref="l0-pipeline"></figure>\n<p>再输入类名。</p>');
});

test('Sätteri 插件：带 title 的、行首行尾带空格的单独成段引用也算，id 取 URL 里的', async () => {
  assert.equal(await render('![a](figure:a "说明")'), '<figure data-figure-ref="a"></figure>');
  assert.equal(await render('  ![a](figure:a)  '), '<figure data-figure-ref="a"></figure>');
});

test('Sätteri 插件：只换单独成段的引用。夹在文字中间、同一段几个、在引用块 / 列表 / 表格里的都原样留着（H7 会报），裂在页面上看得出写错了', async () => {
  assert.equal(await render('看这里 ![a](figure:a) 然后继续。'), '<p>看这里 <img src="figure:a" alt="a"> 然后继续。</p>');
  assert.equal(await render('![a](figure:a)![b](figure:b)'), '<p><img src="figure:a" alt="a"><img src="figure:b" alt="b"></p>');
  assert.equal(await render('> ![a](figure:a)'), '<blockquote>\n<p><img src="figure:a" alt="a"></p>\n</blockquote>');
  assert.equal(await render('- ![a](figure:a)'), '<ul>\n<li><img src="figure:a" alt="a"></li>\n</ul>');
  assert.equal(
    await render('| a |\n|---|\n| ![a](figure:a) |'),
    '<table>\n<thead>\n<tr>\n<th>a</th>\n</tr>\n</thead>\n<tbody>\n<tr>\n<td><img src="figure:a" alt="a"></td>\n</tr>\n</tbody>\n</table>',
  );
});

test('Sätteri 插件：普通图片（远程、站内绝对路径、相对路径）不换成占位元素', async () => {
  const md = '![远程](https://example.com/a.png)\n\n![站内](/anima-course/x.png)\n\n![相对](./x.png)\n';
  const html = await render(md);
  assert.equal(html.split('\n')[0], '<p><img src="https://example.com/a.png" alt="远程"></p>');
  assert.equal(html.split('\n')[1], '<p><img src="/anima-course/x.png" alt="站内"></p>');
  // 相对路径是 Astro 自己要处理的本地图片：image-marker 插件会先打上 __ASTRO_IMAGE_ 标记，本插件不碰它
  assert.match(html.split('\n')[2], /^<p><img __ASTRO_IMAGE_/);
  assert.doesNotMatch(html, /data-figure-ref/);
});

test('splitFigureRefs：正文里没有占位元素时原样一段返回', () => {
  assert.deepEqual(splitFigureRefs('<p>正文</p>', FIGURES, '01-01'), [{ html: '<p>正文</p>' }]);
  assert.deepEqual(splitFigureRefs('', FIGURES, '01-01'), []);
});

test('splitFigureRefs：占位元素换成对应的图块（有 src、无 src 都换），前后的 HTML 原样保留', () => {
  const html = '<p>第一步。</p>\n<figure data-figure-ref="l0-pipeline"></figure>\n<p>第二步。</p>\n<figure data-figure-ref="l0-step-add-node"></figure>\n';
  const segments = splitFigureRefs(html, FIGURES, '01-01');
  assert.deepEqual(segments, [
    { html: '<p>第一步。</p>\n' },
    { figure: FIGURES[0] },
    { html: '\n<p>第二步。</p>\n' },
    { figure: FIGURES[1] },
    { html: '\n' },
  ]);
  assert.equal(segments[1].figure.src, FIGURES[0].src, '有 src 的图带着 src 交给图块组件');
  assert.equal(segments[3].figure.src, undefined, '没有 src 的图也照样换，由图块组件渲染占位块');
});

test('splitFigureRefs：引用了没登记的 id 就报错，信息里有课的 id 和图的 id', () => {
  assert.throws(
    () => splitFigureRefs('<figure data-figure-ref="nope"></figure>', FIGURES, '01-01'),
    (err) => err instanceof Error && /课程 01-01 /.test(err.message) && /「nope」/.test(err.message) && /l0-pipeline/.test(err.message),
  );
  // 没给课的 id 也不崩，只是信息里没有它
  assert.throws(() => splitFigureRefs('<figure data-figure-ref="nope"></figure>', FIGURES), /正文引用了没有登记的图/);
});

test('figureRefsIn：按出现顺序给出正文里引用的图 id（去重），只认单独成段的一行；代码块、行内代码、夹在文字中间的都不算', () => {
  const body = [
    '#### 第 1 步 双击空白处',
    '',
    '你会看到：搜索框。',
    '',
    '![l0-pipeline](figure:l0-pipeline)',
    '',
    '#### 第 2 步 输入类名',
    '',
    '![l0-step-add-node](figure:l0-step-add-node "带 title 也算")',
    '',
    '夹在文字中间的不算：![l0-step-add-node](figure:l0-step-add-node)',
    '',
    '```md',
    '![in-code](figure:in-code)',
    '```',
    '',
    '行内代码 `![inline](figure:inline)` 也不算。',
    '',
    '![l0-pipeline](figure:l0-pipeline)',
  ].join('\n');
  assert.deepEqual(figureRefsIn(body), ['l0-pipeline', 'l0-step-add-node']);
  assert.deepEqual(figureRefsIn('没有图的一课。\n'), []);
});
