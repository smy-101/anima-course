# Issue tracker: Local Markdown

Issues and specs for this repo live as markdown files in `.scratch/`.

## Conventions

- One feature per directory: `.scratch/<feature-slug>/`
- The spec is `.scratch/<feature-slug>/spec.md`
- Implementation issues are one file per ticket at `.scratch/<feature-slug>/issues/<NN>-<slug>.md`, numbered from `01`, never a single combined tickets file
- Triage state is recorded as a `Status:` line near the top of each issue file (see `triage-labels.md` for the role strings)
- Comments and conversation history append to the bottom of the file under a `## Comments` heading

## When a skill says "publish to the issue tracker"

Create a new file under `.scratch/<feature-slug>/` (creating the directory if needed).

## When a skill says "fetch the relevant ticket"

Read the file at the referenced path. The user will normally pass the path or the issue number directly.

## Wayfinding operations

Used by `/wayfinder`. The **map** is a file with one **child** file per ticket.

- **Map**: `.scratch/<effort>/map.md` (the Notes / Decisions-so-far / Fog body).
- **Child ticket**: `.scratch/<effort>/issues/NN-<slug>.md`, numbered from `01`, with the question in the body. A `Type:` line records the ticket type (`research`/`prototype`/`grilling`/`task`); a `Status:` line records `claimed`/`resolved`.
- **Blocking**: a `Blocked by: NN, NN` line near the top. A ticket is unblocked when every file it lists is `resolved`.
- **Frontier**: scan `.scratch/<effort>/issues/` for files that are open, unblocked, and unclaimed; first by number wins.
- **Claim**: set `Status: claimed` and save before any work.
- **Resolve**: append the answer under an `## Answer` heading, set `Status: resolved`, then append a context pointer (gist + link) to the map's Decisions-so-far in `map.md`.

## Checking the tracker

`npm run check:tracker`（`scripts/check-tracker.mjs`；`npm test` 里也有一条「真 `.scratch/` 零 error」）对每个 `.scratch/<feature>/` 查四条，有 error 退出码 1：

- **T1** 每张票和 `spec.md` 都有 `Status:` 行，开头是五个角色之一或 `done` / `pending`。
- **T2** 票号从 `01` 起连续、不重号；`Blocked by:` 和正文里的「票 N」都指向存在的票。
- **T3** 表头有「票」列的表（铺开顺序表）：一行的票都 `done` 之后，末段（最后一个顶层「；」之后）不能再写「等前置 / 待通读 / 待做 / ready-for-*」这类没结的话，中间段落里的历史状态不管；没全 `done` 的行不能写紧挨着这一行课号或票号区间的「全结」。
- **T4** Status 行和顺序表「票」列里的提交号在 `git` 里找得到（`sha256` 摘要、蓝图 id 不查；浅克隆里只提醒）。
