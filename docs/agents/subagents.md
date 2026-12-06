# 派子代理做票

适用：把 `.scratch/` 里的一张票（文字稿 / 截图 / 冷跑）整张交给子代理做。一张票是几个小时的活，默认的 30 分钟会在半路把它杀掉。

## 起草任务书

子代理是冷启动，只认任务书和票面。每张票的任务书写全下面七段（照上一张票的任务书改，别从零写）：

1. **先读**：票全文含 Comments、前几张票留给本票的事实、仓库 `AGENTS.md`、`docs/文风.md`、comfyui 技能。完成标准：子代理不用回头问「票在哪、事实在哪」。
2. **环境事实**：服务端版本与基线 sha（settings / 蓝图 / workflows / input / output 清单）、起点文件与 sha256、参照产物路径、可以抄的脚本。
3. **要做**：按票面「要做」的顺序分 A–F 写重点和顺序，不复述票面。
4. **权限与边界**：能改哪些路径；作者的 `L4_hires_*` / 蓝图 / 别的课不动；课文的固定值和步骤结构要改就停下问；不装东西；不 push；已定的事不再问。
5. **完成标准**：票的复选框 + 四项检查 + 提交到 `main` + tracker（票 / 05 / spec）跟上。
6. **汇报**：提交 sha、数字、比对结果、★请作者看、留给下一票的事、服务端收场核对。
7. **何时停**：方案做不通、检查修不掉、healthcheck FAIL——用 `contact_supervisor` 报现象和备选，不自己改方案。

## 上限

`.pi/agents/worker.md` 给了这个仓库的默认上限（6 小时）。调用处按票型给 `options.timeoutMs`，每次都带 `options.checkpointBeforeDeadlineMs: 600000`：

| 票型 | `timeoutMs` | 依据 |
|---|---|---|
| 文字稿（走真界面核事实 + 写课文） | 4 h（14400000） | 票 30：30 分钟被切断在第 34 步，续跑后约 3 h 做完 |
| 截图（85 张 + 真出图） | 6 h（21600000） | 票 31：约 3.5 h |
| 冷跑（交互式一轮 + 脚本重放到一次到底） | 8 h（28800000） | 票 32：四轮约 3 h；26 / 29 更长 |

到期前 10 分钟子代理会收到「checkpoint and stop」：做完手上那步就停、写进度、汇报，父会话再 `resume`。完成标准：被续上的子代理不重做已过的步骤。

## 落盘约定（写进任务书）

- 每做完一段就更新 `figures-out/coldrun/<课>/PROGRESS-<票号>.md`：做到哪、下一步、改了哪些文件、服务端现状（settings 哪份、workflows / input / 产物）、Chrome 与 dev server 的 pid / 端口 / 临时目录。
- 事实随做随追加进同目录的 `facts.md`；拍图 / 冷跑每批的日志落盘（`run-*.log`、`shoot*/`）。
- 子代理的 bash 开超过 4 分钟（拍图一批、冷跑一轮、dev server）会触发父会话的注意信号，看日志还在不在往前走就够了，别 steer 打断它。

## 续跑前核现场

子代理被切断（超时、供应商 429、失败）后，先核再 `resume`：

1. 仓库：`git status --short`、HEAD；未提交的改动属于哪张票。
2. 服务端：`comfy.settings.json` 的 sha 对不对基线（学习者设置是另一个 sha）；`curl --noproxy '*' 'http://127.0.0.1:8188/api/userdata?dir=workflows'`；`input/` 顶层；`output/Anima/` 里有没有本课前缀的产物；`/queue`。
3. 进程：带 `anima-course-coldrun*` 临时目录的 chrome.exe、`ss -ltnp | grep -E ':4322|:949'`、`%TEMP%\anima-course-coldrun*`、`astro dev`。
4. 它的 `PROGRESS-<票号>.md` 和最后一个日志的末尾。

`resume` 的 message 写：切断原因、父会话核过的现场（逐项）、从哪一步接着做、新上限、checkpoint 时怎么收尾。完成标准：子代理不用再核一遍现场就能接着做。

## 评审与修订

实现提交后，父会话起两个 `reviewer` 并行（`workflow: "parallel"`）：Standards（规范）和 Spec（票面），固定点是实现前的最后一个提交。

- 评审前把 diff 落成文件：`git diff <固定点>...HEAD > /tmp/review-<票号>/all.patch`（脚本和内容拆成两个文件更好读）。`.pi/agents/reviewer.md` 给了评审员只读 bash，`git diff` / `sha256sum` / `npm test` 它自己也能跑；落文件是为了大 diff 读得稳。
- 任务书给：固定点、提交列表、diff 文件路径、规范来源（文风 / ADR / spec 四节 / 先例票）、票面与允许偏离的边界、要交的格式（每条：位置 / 依据 / 硬违规或判断 / 建议；300–400 字）。
- 处置由父会话写：逐条采纳或不采纳及理由；`resume` 做实现的那个子代理做一次「两轴评审后的修订」，处置记进票的 Comments（照 26–32 最后一条的写法）。
- 每次评审都抓到的几样，任务书里点名让评审员核：Status 标签有没有换（`done` / `ready-for-agent` 开头）、05 顺序表「票」列有没有跟上、Comments / 05 / spec 三处的数字是否一致、按记录修订的句子有没有进核对断言、拼接类结果图的各半对不对单张。
