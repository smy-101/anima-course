import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, basename } from 'node:path';
import { fileURLToPath } from 'node:url';
import { checkTracker, commitCandidates, lastSegment, statusLabel, ticketRefsInCell } from '../scripts/check-tracker.mjs';

/**
 * 在临时目录里搭一个 tracker：features = { <feature>: { spec?: string, issues: { 'NN-slug': 内容 } } }
 * 返回 { dir, findings }；git 不碰（commitExists / shallow 由 opts 给）
 */
function tracker(features, opts = {}) {
  const dir = mkdtempSync(join(tmpdir(), 'tracker-'));
  for (const [feature, { spec, issues = {} }] of Object.entries(features)) {
    mkdirSync(join(dir, feature, 'issues'), { recursive: true });
    for (const [name, body] of Object.entries(issues)) writeFileSync(join(dir, feature, 'issues', `${name}.md`), body);
    if (spec) writeFileSync(join(dir, feature, 'spec.md'), spec);
  }
  return { dir, findings: checkTracker(dir, { commitExists: () => true, shallow: false, ...opts }) };
}
const ticket = (status, body = '') => `# 票\n\n${body}\n\n${status ? `**Status:** ${status}\n` : ''}`;
const table = (rows) => ['| 顺序 | 课 | 票 |', '|---|---|---|', ...rows].join('\n');
const messages = (findings, rule) => findings.filter((f) => f.rule === rule && f.severity === 'error').map((f) => f.message);
const fileOf = (f) => basename(f.file);

test('statusLabel：取 Status 行开头的英文标签，中文括注之后的不算', () => {
  assert.equal(statusLabel('done（提交 738ac49）'), 'done');
  assert.equal(statusLabel('ready-for-human（票 01–11 全部 done）'), 'ready-for-human');
  assert.equal(statusLabel('finished（…）'), 'finished');
  assert.equal(statusLabel('（空）'), '');
});

test('lastSegment：只按顶层「；」切段，括号、引号里的不算', () => {
  assert.equal(lastSegment('12–14（12、13 已结，14 待做）'), '12–14（12、13 已结，14 待做）');
  assert.equal(lastSegment('21 已结；22 实现完毕；23 结票（r1；r2；r3）'), '23 结票（r1；r2；r3）');
  assert.equal(lastSegment('a；b（c；d）；e「f；g」'), 'e「f；g」');
});

test('ticketRefsInCell：两位数的区间在 maxTicket 之内才算，「第 12–87 步」「123–456」「票 N」各自的处理', () => {
  assert.deepEqual([...ticketRefsInCell('12–14（12、13 已结，14 待做）', 32)], [12, 13, 14]);
  assert.deepEqual([...ticketRefsInCell('30–32 全结；另见票 05', 32)], [30, 31, 32, 5]);
  assert.deepEqual([...ticketRefsInCell('第 12–87 步', 100)], []);
  assert.deepEqual([...ticketRefsInCell('15–40 已结', 32)], []);
  assert.deepEqual([...ticketRefsInCell('123–456', 99)], []);
  assert.deepEqual([...ticketRefsInCell('不开票', 32)], []);
});

test('commitCandidates：提交号要查；sha256 摘要、蓝图 id、纯数字的种子不查', () => {
  assert.deepEqual(commitCandidates('提交 738ac49、1294e54；修订 0d4dd87'), ['738ac49', '1294e54', '0d4dd87']);
  assert.deepEqual(commitCandidates('（sha256 `c128bb74…`，不入库）'), []);
  assert.deepEqual(commitCandidates('蓝图（id `28eb0ec0-…`）'), []);
  assert.deepEqual(commitCandidates('种子是随机值 755918130909406'), []);
  assert.deepEqual(commitCandidates('数字 1830374'), []);
});

test('T1：票和 spec 都要有 Status 行，标签是五个角色之一或 done / pending', () => {
  const { findings } = tracker({
    a: {
      spec: '# spec\n\nStatus: ready-for-human（票 01–02 全部 done）\n',
      issues: {
        '01-ok': ticket('done（提交 738ac49）', '见票 02。'),
        '02-no-status': '# 没有状态\n\n正文\n',
        '03-bad-label': ticket('finished（写错了）'),
        '04-pending': ticket('pending（等 03）'),
      },
    },
  });
  const t1 = messages(findings, 'T1');
  assert.deepEqual(t1, ['没有 Status 行（写 `**Status:** <标签>（…）`，标签见 docs/agents/triage-labels.md）', 'Status 标签「finished」不在五个角色 / done / pending 之列']);
  assert.deepEqual(findings.filter((f) => f.rule === 'T1').map((f) => fileOf(f)), ['02-no-status.md', '03-bad-label.md']);
  // 没写 Status 的票仍然算存在（引用它不报「不存在」）
  assert.deepEqual(messages(findings, 'T2'), []);
});

test('T2：票号从 01 起连续、不重号；Blocked by 和「票 N」都要指向存在的票', () => {
  const { findings } = tracker({
    a: {
      issues: {
        '01-one': ticket('done', '**Blocked by:** None (can start immediately)\n\n见票 03。'),
        '03-three': ticket('ready-for-agent', '**Blocked by:** 02, 07（顺序表已定）\n\n给票 09 和票 3 用'),
      },
    },
  });
  const t2 = messages(findings, 'T2');
  assert.ok(t2.includes('票号应从 01 起连续：第 2 张是 03'), t2.join('\n'));
  assert.ok(t2.includes('Blocked by 指向不存在的票 02'), t2.join('\n'));
  assert.ok(t2.includes('Blocked by 指向不存在的票 07'), t2.join('\n'));
  assert.ok(t2.includes('票 09 不存在'), t2.join('\n'));
  assert.ok(!t2.includes('票 03 不存在') && !t2.some((m) => m.includes('票 03') && !m.includes('票号')), t2.join('\n'));
});

test('T2：重号的票报出来', () => {
  const { findings } = tracker({ a: { issues: { '01-a': ticket('done'), '01-b': ticket('done') } } });
  assert.match(messages(findings, 'T2').join('\n'), /票号 01 重号（另一个是 .*01-a\.md）/);
});

test('T3：都 done 的行，末段不能再写没结的话；中间段落里的历史状态不管', () => {
  const { findings } = tracker({
    a: {
      issues: {
        '01-x': ticket('done'),
        '02-x': ticket('done'),
        '03-x': ticket('done'),
        '05-rollout': ticket('ready-for-human', table([
          '| 1 | `03-01` 课 | 01–03（01、02 已结，03 待做） |',
          '| 2 | `03-02` 课 | 01–03 已起草；02 转 ready-for-agent，03 等 02；03 已于今日结票（r1；r2），01–03 全结、`03-02` 完成（待统一冷跑） |',
          '| 3 | `03-03` 课 | 阶段 2 批（待 03-02 全结后起草） |',
          '| 4 | `03-04` 课 | 不开票 |',
        ])),
      },
    },
  });
  assert.deepEqual(messages(findings, 'T3'), ['顺序表「03-01 课」行：票 01–03 都 done 了，末段还写着「待做」']);
});

test('T3：没全 done 的行不能写这一行的「全结」；别的课的全结、步骤区间都不算', () => {
  const { findings } = tracker({
    a: {
      issues: {
        '01-x': ticket('done'),
        '02-x': ticket('done'),
        '03-x': ticket('ready-for-agent'),
        '05-rollout': ticket('ready-for-human', table([
          '| 1 | `03-01` 课 | 01–03 全结 |',
          '| 2 | `03-02` 课 | 阶段 3 批 `03-01` 全结；01–03 起草，见 Comments |',
          '| 3 | `03-03` 课 | 第 12–87 步核过；`03-03` 全结（待统一冷跑） |',
          '| 4 | `03-04` 课 | 01–03 已起草；`03-04` 全结 |',
        ])),
      },
    },
  });
  assert.deepEqual(messages(findings, 'T3'), [
    '顺序表「03-01 课」行：票 03 还没 done，却写了「01–03 全结」',
    '顺序表「03-04 课」行：票 03 还没 done，却写了「`03-04` 全结」',
  ]);
});

test('T4：Status 行和顺序表里的提交号找不到就报；浅克隆只提醒；sha256 摘要不查', () => {
  const features = {
    a: {
      spec: '# spec\n\nStatus: ready-for-human（修订 deadbeef）\n',
      issues: {
        '01-x': ticket('done（提交 738ac49；sha256 `c128bb74…`）'),
        '02-x': ticket('ready-for-human', table(['| 1 | `x-01` 课 | 提交 cafebabe |'])),
      },
    },
  };
  const known = new Set(['738ac49']);
  const full = tracker(features, { commitExists: (s) => known.has(s), shallow: false }).findings;
  assert.deepEqual(
    full.filter((f) => f.rule === 'T4').map((f) => `${f.severity} ${fileOf(f)} ${f.message}`),
    ['error spec.md 提交号 deadbeef 在 git 里找不到', 'error 02-x.md 提交号 cafebabe 在 git 里找不到'],
  );
  const shallow = tracker(features, { commitExists: (s) => known.has(s), shallow: true }).findings;
  assert.ok(shallow.length === 2 && shallow.every((f) => f.severity === 'warning'), JSON.stringify(shallow));
});

test('真的 .scratch 零 error（四条规则对现状都成立；CI 的浅克隆里 T4 退成 warning）', () => {
  const findings = checkTracker(fileURLToPath(new URL('../.scratch', import.meta.url)));
  const errors = findings.filter((f) => f.severity === 'error');
  assert.deepEqual(errors.map((f) => `${f.file}:${f.line} ${f.message}`), []);
});
