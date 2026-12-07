# 2026-12-06 会话的 retro（30 / 31 / 32 三张票、三个 worker、六轮评审）

Status: ready-for-human（第一批、第二批已做；第三批两件等作者定要不要做、什么时候做——都要动冷跑工具或图片管线，不挡 04-02）

> 来源：2026-12-06 会话（pi 会话日志 `2026-12-06T04-01-16-405Z_…`）的 retro，十个候选按严重程度排，分三批；这里只记批次与去向。改的都是代理的环境，不是课文。

## 第一批（提交 6186c6e，2026-12-07）

- `scripts/figures/prepare-site.mjs` 的 `findSource`：没钉编号的 pattern 匹配到多个文件就报错（原来静默取排序第一个，重出的 `_00003_` 会输给旧的 `_00002_`）。
- `.pi/agents/{worker,reviewer}.md`（从内置 eject）：worker 默认上限 6 小时，reviewer 加只读 bash。
- `docs/agents/subagents.md` + AGENTS.md 一行指针：任务书七段、按票型给上限与 checkpoint、落盘约定、续跑前核现场、两轴评审与修订。
- 文风「手把手课文」步骤标题的口径：动词开头，或「在…」地点开头再接动词。
- 05 顺序表第 13 / 14 行「能否照做」列的过期事实。

## 第二批（2026-12-07）

- `scripts/check-tracker.mjs` + `tests/tracker.test.mjs`，挂成 `npm run check:tracker` 并随 `npm test` 跑（规则见 `docs/agents/issue-tracker.md`「Checking the tracker」）：T1 Status 标签、T2 票号连续与引用存在、T3 顺序表按票号查过期的话、T4 提交号在 git 里。第一次跑就抓到顺序表第 5 行「14 待做」（14 早已结票），已改。
- husky：`.husky/pre-commit` 跑 check:tracker + npm test（约 2 秒），`.husky/pre-push` 跑 build + check:site（约 6 秒）；astro check 约 4 分钟，CI 推送后本来就跑，不重复。

## 第三批（待作者定）

- [ ] 冷跑工具「记录步骤号 ↔ 断言」核对：32 的 r2 / r3「零失败」没覆盖修订后的四句「你会看到」（Spec P1），26 / 29 很可能同病。改法：`pass/fail` 都带步骤号登记，`end*.sh` 收场时核「每条记录的步骤号都有修订后的断言」，没有就失败；冷跑票模板加一个复选框；写进 comfyui 技能 §8。半天。
- [ ] `figures.py` 禁字面节点号：`label(g, 140, …)` 按字面节点号接错、`l5-canny-result` 右半三周是 0.8 那张没人发现。改法：`tests/` 加一条扫 `figures.py`，`g.out(<数字>)` / `label(g, <数字>` 一律失败，必须接变量（半小时）；`prepare-site.mjs` 对拼接类图做「各半对单张」的 sharp 核对（半天）。
