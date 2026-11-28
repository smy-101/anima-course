import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parse } from 'yaml';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, join } from 'node:path';
import { lintProse, RULE_SETS } from '../src/lib/prose-lint.ts';

const lint = (collection, frontmatter, body) => lintProse({ collection, frontmatter, body });
const lesson = (frontmatter, body) => lint('lessons', frontmatter, body);
/** lintProse 返回 findings 列表本身 */
const byRule = (findings, rule) => findings.filter((f) => f.rule === rule);
const rulesOf = (findings) => [...new Set(findings.map((f) => f.rule))].sort();

test('H1：课程正文有「## 目标」小节就报，带冒号副题也算，并给出行号', () => {
  const body = '## 机制\n\n先讲原理。\n\n## 目标\n\n学会写提示词。\n\n## 目标: 学会排错\n\n再讲排错。\n';
  const h1 = byRule(lesson({}, body), 'H1');
  assert.deepEqual(h1.map((f) => f.line), [5, 9]);
  assert.equal(h1[0].severity, 'error');
  assert.match(h1[0].message, /## 目标/);
});

test('H1 豁免：三级标题、「学习目标」、代码块里的示例、非课程集合都不报', () => {
  const body = '### 目标\n\n## 学习目标\n\n```md\n## 目标\n```\n';
  assert.equal(byRule(lesson({}, body), 'H1').length, 0);
  assert.equal(byRule(lint('resources', {}, '## 目标\n\n学会写提示词。\n'), 'H1').length, 0);
});

test('H2：加粗超过 4 处 / 千字就报，说明里给出处数与字数', () => {
  const body = '字'.repeat(1000) + '\n\n**a** **b** **c** **d** **e**\n';
  const h2 = byRule(lesson({}, body), 'H2');
  assert.equal(h2.length, 1);
  assert.equal(h2[0].severity, 'error');
  assert.match(h2[0].message, /加粗 5 处 \/ 1000 字/);
  assert.match(h2[0].message, /5 处每千字/);
  assert.match(h2[0].message, /上限 4/);
  assert.deepEqual(h2[0].numbers, { bold: 5, chars: 1000, perKilo: 5 });
  // 恰好 4 处 / 千字不报
  assert.equal(byRule(lesson({}, '字'.repeat(1000) + '\n\n**a** **b** **c** **d**'), 'H2').length, 0);
  // 《文风》里的反例：01-03 全课 70 处 / 3093 字 ≈ 22.6 / 千字
  const doc = byRule(lesson({}, '字'.repeat(3093) + '\n\n' + '**a** '.repeat(70)), 'H2')[0];
  assert.match(doc.message, /加粗 70 处 \/ 3093 字 ≈ 22\.6 处每千字/);
  assert.equal(doc.numbers.perKilo, 22.6);
});

test('H2 豁免：代码块与行内代码里的加粗不计', () => {
  const body = [
    '```md',
    '**代码块一** **代码块二** **代码块三** **代码块四** **代码块五** **代码块六**',
    '```',
    '',
    '点 **运行**，行内代码 `**不算加粗**` 也不计。再加 **问题** 一处。',
    '',
    '字'.repeat(1000),
  ].join('\n');
  assert.equal(byRule(lesson({}, body), 'H2').length, 0);
});

test('H2 字数：代码块里的汉字不计入千字的分母', () => {
  // 代码块外 3 处加粗 / 603 字 ≈ 5 / 千字，超标；若把代码块里的 400 个汉字算进去就只有 3 / 千字
  const body = '```txt\n' + '码'.repeat(400) + '\n```\n\n**甲** **乙** **丙**\n\n' + '字'.repeat(600);
  const h2 = byRule(lesson({}, body), 'H2');
  assert.equal(h2.length, 1);
  assert.match(h2[0].message, /加粗 3 处 \/ 603 字/);
});

test('H3：标题去掉路径前缀后超过 20 字就报；恰好 20 字不报，前缀本身不计入', () => {
  const h3 = byRule(lesson({ title: 'L1 · ' + '甲'.repeat(21) }, ''), 'H3');
  assert.equal(h3.length, 1);
  assert.equal(h3[0].field, 'title');
  assert.match(h3[0].message, /21 字（上限 20）/);
  assert.deepEqual(h3[0].numbers, { length: 21 });
  assert.equal(h3[0].excerpt, 'L1 · ' + '甲'.repeat(21));
  assert.equal(byRule(lesson({ title: 'L1 · ' + '甲'.repeat(20) }, ''), 'H3').length, 0);
  assert.equal(byRule(lesson({ title: '甲'.repeat(21) }, ''), 'H3').length, 1);
  assert.equal(byRule(lesson({ title: '放大三路线' }, ''), 'H3').length, 0);
  // 《文风》里的反例：01-03 的标题 29 字
  assert.match(byRule(lesson({ title: '提示词基础：Anima 怎么读你的话、三种写法、七条硬规则' }, ''), 'H3')[0].message, /29 字/);
});

test('H4：导语超过 70 字就报；恰好 70 字、没有 summary 字段都不报', () => {
  const h4 = byRule(lesson({ summary: '字'.repeat(71) }, ''), 'H4');
  assert.equal(h4.length, 1);
  assert.equal(h4[0].field, 'summary');
  assert.match(h4[0].message, /71 字（上限 70）/);
  assert.equal(byRule(lesson({ summary: '字'.repeat(70) }, ''), 'H4').length, 0);
  assert.equal(byRule(lesson({}, ''), 'H4').length, 0);
  // 《文风》里的反例：01-03 的导语 83 字
  const doc = lesson({ summary: '先懂机制（双分词器、逗号后空格、0.6B 的"大脑"），再学三种写法与七条硬规则、四段式结构、按版本调整、陷阱标签；最后用 Tagger 把"看着像"变成"叫什么"。' }, '');
  assert.match(byRule(doc, 'H4')[0].message, /83 字/);
});

test('H5：课程正文小节与固定区块重名就报，给出行号与小节名；带后缀的不算重名', () => {
  const body = '## 验收\n\n都记进实验记录本。\n\n## 本课涉及\n\n## 翻页器\n\n## 验收清单怎么用\n';
  const h5 = byRule(lesson({}, body), 'H5');
  assert.deepEqual(h5.map((f) => f.line), [1, 5, 7]);
  assert.match(h5[0].message, /「验收」/);
  assert.equal(h5[0].severity, 'error');
});

test('H5 豁免：非课程集合不查固定区块重名', () => {
  assert.equal(byRule(lint('troubleshooting', {}, '## 验收\n\n## 对照图\n'), 'H5').length, 0);
  assert.equal(byRule(lint('resources', {}, '## 验收\n'), 'H5').length, 0);
});

test('H6：正文与 frontmatter 字符串值（含嵌套的数组、对象）里的 ASCII 直引号就报，正文给出行列', () => {
  const body = '这是"大脑"。\n\n换行后的 "看着像"。\n';
  const frontmatter = {
    title: '写 Anima 提示词',
    deliverable: '同一画面（建议"雨天电车站台的少女"）各一张',
    acceptance: ['能说出"权重只有一半生效"的原因'],
    figures: [{ caption: '同一画面："纯标签" / 自然语言' }],
    tags: ['wet', 'lace'],
  };
  const h6 = byRule(lesson(frontmatter, body), 'H6');
  assert.deepEqual(h6.filter((f) => f.field).map((f) => f.field), ['deliverable', 'acceptance[0]', 'figures[0].caption']);
  assert.match(h6[0].message, /deliverable/);
  assert.match(h6[0].message, /2 个/);
  assert.deepEqual(h6.filter((f) => f.line).map((f) => [f.line, f.column]), [[1, 3], [1, 6], [3, 6], [3, 10]]);
  // 命中片段取直引号前后各约 12 个字，到了行首 / 行尾就截断处不加省略号
  assert.equal(h6.find((f) => f.line === 3 && f.column === 10).excerpt, '换行后的 "看着像"。');
  const long = byRule(lesson({}, '字'.repeat(20) + '"x"' + '字'.repeat(20)), 'H6')[0];
  assert.equal(long.excerpt, '…' + '字'.repeat(12) + '"x"' + '字'.repeat(10) + '…');
  assert.ok(h6.every((f) => f.severity === 'error'));
});

test('H6 豁免：代码跨度与代码块里的直引号、frontmatter 外层 YAML 引号都不报', () => {
  const body = '提示词里写 `"best quality"`，JSON 示例：\n\n```json\n{"1": {"class_type": "KSampler"}}\n```\n';
  assert.equal(byRule(lesson({}, body), 'H6').length, 0);
  // 解析后的值里没有直引号：外层引号是 YAML 语法，不算；值里面的才算
  const frontmatter = parse(['title: "装好 ComfyUI，出第一张图"', 'summary: 0.6B 的"大脑"', 'sources:', '  - { badge: 官方, note: "模型卡：书写规则" }'].join('\n'));
  assert.deepEqual(byRule(lesson(frontmatter, ''), 'H6').map((f) => f.field), ['summary']);
  // YAML 转义的 \" 解析后就是直引号，要报
  const escaped = parse('note: "模型卡里写 \\"规则\\""');
  assert.equal(byRule(lesson(escaped, ''), 'H6').length, 1);
});

// ---- H7 步骤完整（手把手课文，ADR 0002）----

const SEE = '你会看到：弹出一个搜索框。';
const REF = '![a](figure:a)';
const FIGS = { figures: [{ id: 'a', caption: '搜索框' }] };
/** 一个步骤：四级标题 + 几段正文 */
const step = (n, paras, action = '双击空白处') => [`#### 第 ${n} 步 ${action}`, '', ...paras].join('\n') + '\n';

test('H7：步骤缺「你会看到」的一段就报，给出行号与步骤标题', () => {
  const h7 = byRule(lesson(FIGS, step(1, [REF])), 'H7');
  assert.equal(h7.length, 1);
  assert.equal(h7[0].severity, 'error');
  assert.equal(h7[0].line, 1);
  assert.match(h7[0].message, /你会看到/);
  assert.equal(h7[0].excerpt, '#### 第 1 步 双击空白处');
});

test('H7：步骤缺图引用就报；alt 与 id 不同、引用没登记的 id 也报；带 title 的引用算数', () => {
  assert.match(byRule(lesson(FIGS, step(1, [SEE])), 'H7')[0].message, /figure:/);
  // alt 与 id 不同：id 取 URL 里的，alt 要写成一样
  const alt = byRule(lesson(FIGS, step(1, [SEE, '', '![搜索框](figure:a)'])), 'H7');
  assert.equal(alt.length, 1);
  assert.match(alt[0].message, /alt「搜索框」与 id「a」不同/);
  // 没登记的 id：行号落在引用那一行
  const unregistered = byRule(lesson(FIGS, step(1, [SEE, '', '![zzz](figure:zzz)'])), 'H7');
  assert.equal(unregistered.length, 1);
  assert.equal(unregistered[0].line, 5);
  assert.match(unregistered[0].message, /「zzz」/);
  assert.match(unregistered[0].message, /figures/);
  // 带 title 的引用也算步骤图（title 里的直引号归 H6 管，这里只看 H7）
  assert.deepEqual(byRule(lesson(FIGS, step(1, [SEE, '', '![a](figure:a "说明")'])), 'H7'), []);
});

test('H7：图引用要单独成段的一行：夹在文字中间的报一条并指到那一行，这一步同时也算没有步骤图', () => {
  const h7 = byRule(lesson(FIGS, step(1, [SEE, '', '看这里 ![a](figure:a)，然后继续。'])), 'H7');
  assert.deepEqual(h7.map((f) => [f.line, f.message.match(/单独成段|没有步骤图/)[0]]), [[5, '单独成段'], [1, '没有步骤图']]);
  assert.equal(h7[0].excerpt, '看这里 ![a](figure:a)，然后继续。');
});

test('H7：步骤编号要从 1 起连续递增，跳号、不从 1 开始都报', () => {
  const jumped = byRule(lesson(FIGS, step(1, [SEE, '', REF]) + '\n' + step(3, [SEE, '', REF], '回车')), 'H7');
  assert.equal(jumped.length, 1);
  assert.equal(jumped[0].line, 7);
  assert.match(jumped[0].message, /这里是第 3 步，应为第 2 步/);
  assert.deepEqual(jumped[0].numbers, { step: 3, expected: 2 });
  assert.match(byRule(lesson(FIGS, step(2, [SEE, '', REF])), 'H7')[0].message, /这里是第 2 步，应为第 1 步/);
  // 跳号之后的每一步都跟着错：1、2、4、5 在 4 和 5 各报一条
  const tail = byRule(lesson(FIGS, step(1, [SEE, '', REF]) + '\n' + step(2, [SEE, '', REF]) + '\n' + step(4, [SEE, '', REF]) + '\n' + step(5, [SEE, '', REF])), 'H7');
  assert.deepEqual(tail.map((f) => [f.numbers.step, f.numbers.expected]), [[4, 3], [5, 4]]);
});

test('H7：四样齐全不报（步骤之间夹着正文、列表、表格都行）', () => {
  const body = [
    step(1, ['双击画布空白处。', '', SEE, '', REF]),
    '## 加载模型', '',
    '| 节点 | 值 |', '|---|---|', '| K采样器 | 种子 42 |', '',
    step(2, ['- 双击节点标题', '- 输入 Positive', '', '你会看到：标题变了。', '', '![a](figure:a)']),
    step(3, [SEE, '', '![a](figure:a)', '', '不对的话：搜不到类名，看输入法是不是在中文状态。']),
  ].join('\n');
  assert.deepEqual(lesson(FIGS, body), []);
});

test('H7：违规的 excerpt 是步骤标题的原文（标题里的行内代码不被遮罩抹掉）', () => {
  const h7 = byRule(lesson(FIGS, step(1, [], '输入 `KSampler`')), 'H7');
  assert.deepEqual(h7.map((f) => f.message.match(/你会看到|figure:/)[0]), ['你会看到', 'figure:']);
  assert.ok(h7.every((f) => f.excerpt === '#### 第 1 步 输入 `KSampler`'));
});

test('H7：没有步骤标题的课不报；步骤只到下一个任意级别的标题为止', () => {
  const prose = '## 机制\n\n你会看到：这三个字本身不触发检查。\n\n![a](figure:a)\n\n#### 不是步骤的四级标题\n\n![zzz](figure:zzz)\n';
  assert.deepEqual(lesson(FIGS, prose), []);
  // 「你会看到」和图引用都在下一个小节里：不算这一步的
  const next = byRule(lesson(FIGS, step(1, ['双击空白处。']) + '\n### 搜索框\n\n' + SEE + '\n\n' + REF), 'H7');
  assert.deepEqual(next.map((f) => f.message.match(/你会看到|figure:/)[0]), ['你会看到', 'figure:']);
  // 其他集合不查 H7
  assert.equal(lint('resources', {}, step(2, ['没有你会看到，也没有图。']))
    .some((f) => f.rule === 'H7'), false);
});

test('H7 豁免：代码块里的步骤标题不算；「你会看到」要在段落开头，行内代码里的引用不算', () => {
  const inCode = byRule(lesson(FIGS, '```md\n#### 第 2 步 在代码块里\n```\n'), 'H7');
  assert.deepEqual(inCode, []);
  const mid = byRule(lesson(FIGS, step(1, ['做完以后你会看到：搜索框。', '', '`![a](figure:a)`'])), 'H7');
  assert.deepEqual(mid.map((f) => f.message.match(/你会看到|figure:/)[0]), ['你会看到', 'figure:']);
});

test('集合规则集：troubleshooting / resources 查 H2 H3 H4 H6，字段不存在就跳过；nodes / tags 只查 H2 H6', () => {
  const frontmatter = { title: '甲'.repeat(30), summary: '字'.repeat(80), meaning: '闭眼。没有"open eyes"反义标签' };
  const body = '## 目标\n\n## 验收\n\n' + '字'.repeat(200) + '\n\n**甲** **乙**\n';
  assert.deepEqual(rulesOf(lint('lessons', frontmatter, body)), ['H1', 'H2', 'H3', 'H4', 'H5', 'H6']);
  assert.deepEqual(rulesOf(lint('troubleshooting', frontmatter, body)), ['H2', 'H3', 'H4', 'H6']);
  assert.deepEqual(rulesOf(lint('resources', frontmatter, body)), ['H2', 'H3', 'H4', 'H6']);
  assert.deepEqual(rulesOf(lint('nodes', frontmatter, body)), ['H2', 'H6']);
  assert.deepEqual(rulesOf(lint('tags', frontmatter, body)), ['H2', 'H6']);
  // 排错卡没有 title / summary：H3 / H4 跳过
  assert.deepEqual(lint('troubleshooting', { symptom: '画面过饱和', first: 'steps 加 5' }, 'T4 参数只在调好后碰。'), []);
  // 字典卡的加粗按短正文算密度：1 处 / 9 字也超标；没有汉字的空正文不报也不崩
  assert.deepEqual(lint('nodes', { name_zh: '加载VAE' }, '读取 `ComfyUI/models/vae/`。**VAE** 必须和模型配套。').map((f) => f.rule), ['H2']);
  assert.deepEqual(lint('tags', { tag: 'wet' }, ''), []);
  // 规范外的集合（如 nsfw）不在规则集里：报错，而不是悄悄放过
  assert.throws(() => lint('nsfw', {}, '## 目标'), /nsfw/);
});

test('全量硬失败（集成）：没有违规退出码 0；五个集合里任何一个有一处违规就退出码 1，报告只列有违规的文件', () => {
  // 夹具是临时内容目录，不放仓库里的真实内容：真实内容全站 0 违规，拿它测不到拦截（对真实内容的拦截在收尾时手工验证）。
  // 每次跑都新建一个内容目录，每个集合建一个子目录（脚本会逐个集合读目录）
  const dir = mkdtempSync(join(tmpdir(), 'prose-lint-'));
  let n = 0;
  /** files：{ 集合: [[文件名, 内容], …] }；返回退出码、终端输出与报告 */
  const run = (files) => {
    const content = join(dir, `content-${++n}`);
    for (const collection of Object.keys(RULE_SETS)) {
      mkdirSync(join(content, collection), { recursive: true });
    }
    for (const [collection, entries] of Object.entries(files)) {
      for (const [name, src] of entries) writeFileSync(join(content, collection, name), src);
    }
    const report = join(dir, `report-${n}.json`);
    const r = spawnSync(process.execPath, ['scripts/prose-lint.mjs', '--content', content, '--report', report], { encoding: 'utf8' });
    return { status: r.status, stdout: r.stdout, stderr: r.stderr, report: JSON.parse(readFileSync(report, 'utf8')) };
  };

  const cleanLesson = ['00-01-setup.md', '---\ntitle: 装好 ComfyUI，出第一张图\nsummary: 学完你能出第一张图。\n---\n\n这一课不追求出好图。\n'];
  const clean = run({ lessons: [cleanLesson] });
  assert.equal(clean.status, 0, clean.stderr);
  assert.equal(clean.report.byCollection.lessons.files, 1, '报告按集合给出文件数；没有文件的集合记 0');
  assert.equal(clean.report.byCollection.tags.files, 0);
  assert.deepEqual(clean.report.files, [], '没有违规就不列文件');

  // 每个集合一处违规，各用一条该集合查的规则：课程 H1、排错 H2、资源 H4、节点 H2、标签 H6
  const violating = {
    lessons: ['draft.md', '---\ntitle: 装好 ComfyUI，出第一张图\n---\n\n## 目标\n\n知道 Anima 是什么。\n'],
    troubleshooting: ['blurry.md', '---\nsymptom: 画面发糊\nfirst: steps 加 5\n---\n\n' + '字'.repeat(1000) + '\n\n**甲** **乙** **丙** **丁** **戊**\n'],
    resources: ['glossary.md', '---\ntitle: 术语表\nsummary: ' + '字'.repeat(71) + '\n---\n\n正文。\n'],
    nodes: ['LoadVAE.md', '---\nname_zh: 加载VAE\n---\n\n读取 `ComfyUI/models/vae/`。**VAE** 必须和模型配套。\n'],
    tags: ['wet.md', '---\ntag: wet\n---\n\n潮湿。反义标签是"dry"。\n'],
  };
  assert.deepEqual(Object.keys(violating).sort(), Object.keys(RULE_SETS).sort(), '夹具覆盖全部集合');
  for (const [collection, entry] of Object.entries(violating)) {
    // 违规文件和一张干净的课放在一起：只有违规的那个被拦、被列进报告
    const files = { lessons: [cleanLesson] };
    files[collection] = [...(files[collection] ?? []), entry];
    const r = run(files);
    assert.equal(r.status, 1, `${collection} 里有一处违规就退出码 1：${r.stderr}`);
    assert.deepEqual(r.report.files.map((f) => basename(f.file)), [entry[0]], '报告只列有违规的文件，干净的不列');
    assert.match(r.stdout, /退出码 1/, '终端汇总说明为什么失败');
  }
});
