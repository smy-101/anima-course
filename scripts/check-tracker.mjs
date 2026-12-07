#!/usr/bin/env node
/**
 * tracker 检查：对 .scratch/ 下的本地 markdown 票据跑四条规则（票据约定见 docs/agents/issue-tracker.md，标签见 docs/agents/triage-labels.md）
 *   T1  每张票和 spec 都有 Status 行，开头是五个角色之一或 done / pending
 *   T2  票号从 01 起连续、不重号；Blocked by 和正文里的「票 N」都指向存在的票
 *   T3  顺序表（表头有「票」列的表）每行按票号查 Status：都 done 的行，末段不能再写「等前置 / 待通读 / 待做 / ready-for-*」这类没结的话；
 *       没全 done 的行不能写这一行的「全结」——只认紧挨着这一行课号或票号区间的那个「全结」，别的课的全结不管
 *   T4  Status 行和顺序表「票」列里的提交号（7 位以上十六进制、带 a–f、后面不接 …）在 git 里找得到；sha256 摘要不查；浅克隆（CI）只提醒不报错
 * 有 error 退出码 1。tests/tracker.test.mjs 另有一条「真 .scratch 零 error」，所以 npm test 也管这个。
 * 用法：node scripts/check-tracker.mjs [tracker 目录=.scratch] [--json]
 */
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { basename, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';

/** Status 行允许的开头：五个分诊角色（docs/agents/triage-labels.md）加这个仓库事实上的两个生命周期状态 */
export const LABELS = ['needs-triage', 'needs-info', 'ready-for-agent', 'ready-for-human', 'wontfix', 'done', 'pending'];

/** 没结的话：顺序表一行的票都 done 之后，末段里不能再出现 */
const STALE = [/等前置/, /等 \d+/, /待通读/, /待做/, /待起草/, /待冷跑/, /待作者/, /待开/, /ready-for-(?:human|agent)/, /pending/];

const STATUS_RE = /^\**Status\b\**:\**\s*(.*)$/;
const BLOCKED_RE = /^\**Blocked by\b\**:\**\s*(.*)$/i;
/** Blocked by 后面开头的票号列表：「05（…）」「02, 03」「04, 05, 06」；None 之类不取 */
const BLOCKED_LIST_RE = /^((?:\d{1,2}(?:\s*[,，、]\s*)?)+)/;
/** 票号区间：两边各两位数、前面不是「第 」或数字（步骤区间「第 12–87」不算） */
const RANGE_SRC = '(?<![\\d第 ])(\\d{2})–(\\d{2})(?!\\d)';
const RANGE_RE = new RegExp(RANGE_SRC, 'g');
const RANGE_ONCE = new RegExp(RANGE_SRC);
const TICKET_REF_RE = /票\s?(\d+)/g;
const SHA_RE = /[0-9a-f]{7,40}/g;

export function statusLabel(statusRest) {
  const m = /^([A-Za-z-]+)/.exec(statusRest.trim());
  return m ? m[1] : '';
}

/** 顺序表一格按顶层「；」切段，取最后一段；括号、引号里的「；」不算 */
export function lastSegment(text) {
  const opens = '（(「“';
  const closes = '）)」”';
  let depth = 0;
  let start = 0;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (opens.includes(ch)) depth++;
    else if (closes.includes(ch)) depth = Math.max(0, depth - 1);
    else if (ch === '；' && depth === 0) start = i + 1;
  }
  return text.slice(start).trim();
}

/** 顺序表「票」列一格里的票号：两位数区间（上限 maxTicket 之内的才算）和「票 N」 */
export function ticketRefsInCell(cell, maxTicket) {
  const refs = new Set();
  for (const m of cell.matchAll(RANGE_RE)) {
    const a = Number(m[1]);
    const b = Number(m[2]);
    if (a >= 1 && a <= b && b <= maxTicket) for (let n = a; n <= b; n++) refs.add(n);
  }
  for (const m of cell.matchAll(TICKET_REF_RE)) refs.add(Number(m[1]));
  return refs;
}

/** 文本里像是提交号的 token：7–40 位十六进制、至少一个 a–f、后面不接 … - _ 或字母数字（蓝图 id、sha256 摘要前缀都不算） */
export function commitCandidates(text) {
  const out = [];
  for (const m of text.matchAll(SHA_RE)) {
    const token = m[0];
    const after = text[m.index + token.length] ?? '';
    const before = text.slice(Math.max(0, m.index - 10), m.index).replace(/[`\s]/g, '');
    if (!/[a-f]/.test(token) || /[…\-_\w]/.test(after) || /sha256$/.test(before)) continue;
    out.push(token);
  }
  return out;
}

/** 表格行拆成格子；不是表格行返回 null（转义的 \| 不拆） */
function tableCells(line) {
  if (!/^\|.*\|\s*$/.test(line)) return null;
  return line.trim().slice(1, -1).split(/(?<!\\)\|/).map((c) => c.trim());
}

const isSeparator = (cells) => cells.every((c) => /^:?-+:?$/.test(c));
const pad2 = (n) => String(n).padStart(2, '0');

export function makeCommitExists(repoRoot) {
  const cache = new Map();
  return (sha) => {
    if (!cache.has(sha)) {
      let ok = false;
      try {
        execFileSync('git', ['-C', repoRoot, 'cat-file', '-e', `${sha}^{commit}`], { stdio: 'ignore' });
        ok = true;
      } catch {
        ok = false;
      }
      cache.set(sha, ok);
    }
    return cache.get(sha);
  };
}

export function isShallowRepo(repoRoot) {
  try {
    return execFileSync('git', ['-C', repoRoot, 'rev-parse', '--is-shallow-repository'], { encoding: 'utf8' }).trim() === 'true';
  } catch {
    return true;
  }
}

/**
 * @param {string} trackerDir `.scratch/`
 * @param {{ repoRoot?: string, commitExists?: (sha: string) => boolean, shallow?: boolean }} [opts]
 * @returns {{ severity: 'error'|'warning', rule: 'T1'|'T2'|'T3'|'T4', file: string, line: number|null, message: string }[]}
 */
export function checkTracker(trackerDir = '.scratch', opts = {}) {
  const repoRoot = opts.repoRoot ?? '.';
  const commitExists = opts.commitExists ?? makeCommitExists(repoRoot);
  const shallow = opts.shallow ?? isShallowRepo(repoRoot);
  const findings = [];
  const report = (severity, rule, file, line, message) => findings.push({ severity, rule, file: relative(process.cwd(), file), line, message });
  const err = (rule, file, line, message) => report('error', rule, file, line, message);

  if (!existsSync(trackerDir)) {
    err('T2', trackerDir, null, `tracker 目录不存在：${trackerDir}`);
    return findings;
  }

  /** Status 行和顺序表「票」列里的提交号 */
  const checkShas = (text, file, line) => {
    for (const sha of commitCandidates(text)) {
      if (commitExists(sha)) continue;
      const message = `提交号 ${sha} 在 git 里找不到`;
      if (shallow) report('warning', 'T4', file, line, `${message}（浅克隆，核不了）`);
      else err('T4', file, line, message);
    }
  };

  for (const entry of readdirSync(trackerDir, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
    if (!entry.isDirectory()) continue;
    const featureDir = join(trackerDir, entry.name);
    const issuesDir = join(featureDir, 'issues');
    const issueFiles = existsSync(issuesDir) ? readdirSync(issuesDir).filter((n) => /\.md$/.test(n)).sort().map((n) => join(issuesDir, n)) : [];
    const specFile = join(featureDir, 'spec.md');
    const mdFiles = [...issueFiles, ...(existsSync(specFile) ? [specFile] : [])];
    if (!mdFiles.length) continue;

    /** 票号 → { file, label }；没写 Status 的票 label 记 null */
    const byNumber = new Map();

    const texts = new Map(mdFiles.map((f) => [f, readFileSync(f, 'utf8').split('\n')]));

    // 第一遍：登记每张票的 Status（T1）、票号重号（T2）、Status 行里的提交号（T4）；引用要等全部票登记完再查
    for (const file of mdFiles) {
      const lines = texts.get(file);
      const number = /^(\d+)-/.exec(basename(file));
      if (number) {
        const n = Number(number[1]);
        if (byNumber.has(n)) err('T2', file, null, `票号 ${pad2(n)} 重号（另一个是 ${relative(process.cwd(), byNumber.get(n).file)}）`);
        byNumber.set(n, { file, label: null });
      }
      const statusIndex = lines.findIndex((l) => STATUS_RE.test(l));
      if (statusIndex === -1) {
        if (number) err('T1', file, null, '没有 Status 行（写 `**Status:** <标签>（…）`，标签见 docs/agents/triage-labels.md）');
        continue;
      }
      const rest = STATUS_RE.exec(lines[statusIndex])[1];
      const label = statusLabel(rest);
      if (!LABELS.includes(label)) err('T1', file, statusIndex + 1, `Status 标签「${label || '（空）'}」不在五个角色 / done / pending 之列`);
      if (number) byNumber.get(Number(number[1])).label = LABELS.includes(label) ? label : null;
      checkShas(rest, file, statusIndex + 1);
    }

    const maxTicket = Math.max(0, ...byNumber.keys());

    // 票号从 01 起连续（T2）
    const numbers = [...byNumber.keys()].sort((a, b) => a - b);
    const gap = numbers.findIndex((n, i) => n !== i + 1);
    if (gap !== -1) err('T2', issuesDir, null, `票号应从 01 起连续：第 ${gap + 1} 张是 ${pad2(numbers[gap])}`);

    // 第二遍：引用（T2）、顺序表（T3、T4）
    for (const file of mdFiles) {
      const lines = texts.get(file);
      for (const [i, line] of lines.entries()) {
        const blocked = BLOCKED_RE.exec(line);
        if (blocked) {
          const list = BLOCKED_LIST_RE.exec(blocked[1]);
          if (list) {
            for (const ref of list[1].match(/\d+/g)) {
              if (!byNumber.has(Number(ref))) err('T2', file, i + 1, `Blocked by 指向不存在的票 ${pad2(Number(ref))}`);
            }
          }
        }
        for (const m of line.matchAll(TICKET_REF_RE)) {
          if (!byNumber.has(Number(m[1]))) err('T2', file, i + 1, `票 ${pad2(Number(m[1]))} 不存在`);
        }
      }

      // T3 + T4：表头有「票」列的表（顺序表）
      let ticketCol = -1;
      for (const [i, line] of lines.entries()) {
        const cells = tableCells(line);
        if (!cells) {
          ticketCol = -1;
          continue;
        }
        if (cells.includes('票') && !isSeparator(cells)) {
          ticketCol = cells.indexOf('票');
          continue;
        }
        if (isSeparator(cells) || ticketCol === -1 || cells.length <= ticketCol) continue;
        const cell = cells[ticketCol];
        checkShas(cell, file, i + 1);
        const refs = [...ticketRefsInCell(cell, maxTicket)].sort((a, b) => a - b);
        if (!refs.length) continue;
        const rowName = `顺序表「${(cells[1] ?? '').replace(/`/g, '')}」行`;
        const labels = refs.map((n) => byNumber.get(n)?.label ?? null);
        if (labels.every((l) => l === 'done')) {
          const last = lastSegment(cell);
          const stale = STALE.find((re) => re.test(last));
          if (stale) err('T3', file, i + 1, `${rowName}：票 ${refs[0] === refs.at(-1) ? pad2(refs[0]) : `${pad2(refs[0])}–${pad2(refs.at(-1))}`} 都 done 了，末段还写着「${stale.exec(last)[0]}」`);
        } else {
          const open = refs.filter((n) => byNumber.get(n)?.label !== 'done').map(pad2);
          const lessonId = /(\d{2}-\d{2})/.exec(cells[1] ?? '')?.[1];
          const ranges = [...cell.matchAll(RANGE_RE)].map((m) => m[0]).filter((r) => {
            const b = Number(RANGE_ONCE.exec(r)[2]);
            return b <= maxTicket;
          });
          for (const m of cell.matchAll(/全结/g)) {
            const before = cell.slice(Math.max(0, m.index - 24), m.index);
            if ((lessonId && before.includes(lessonId)) || ranges.some((r) => before.includes(r))) {
              err('T3', file, i + 1, `${rowName}：票 ${open.join('、')} 还没 done，却写了「${lastSegment(before.trimEnd())} 全结」`);
            }
          }
        }
      }
    }
  }

  return findings;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  const dir = args.find((a) => !a.startsWith('--')) ?? '.scratch';
  const findings = checkTracker(dir);
  if (args.includes('--json')) {
    console.log(JSON.stringify(findings, null, 2));
  } else {
    for (const f of findings) console.log(`${f.file}${f.line ? `:${f.line}` : ''}  ${f.rule} ${f.severity}  ${f.message}`);
  }
  const errors = findings.filter((f) => f.severity === 'error').length;
  const warnings = findings.length - errors;
  console.log(`tracker：${errors} error，${warnings} warning`);
  process.exit(errors ? 1 : 0);
}
