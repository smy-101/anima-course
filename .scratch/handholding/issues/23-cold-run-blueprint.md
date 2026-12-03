# 23: 冷跑——03-03 并修订到零（机器冷跑结票，作者冷跑并入统一冷跑）

**What to build:** 机器从打开 Comfy Desktop 起、只看着站点把 `03-03` 的步骤做一遍（起点是学习者 01-02 存下的 L1；不重做前几课），凡是停下来找东西、翻别页、猜按钮、做的和「你会看到」不一样的地方都记下来；代理按记录修订文字、图，再冷跑，直到一次完整冷跑零记录，并且照做出来的两张结果图与课文里的参照一致。按 2026-12-01 定的口径（05 Comments「2026-12-01 · 11 结票」），本票以机器冷跑结票，Status 标「待统一冷跑」；作者不逐课冷跑，只有作者 Desktop 上才看得到的事写进「留给统一冷跑的」，由终票带过去。这一课的冷跑顺带定 21 / 22 留下的事。

先读：`GLOSSARY.md`（冷跑）、`.scratch/handholding/spec.md`、票 04、08、11、14、17、20 的记录与结票记录（记录格式；机器冷跑的办法在 `figures-out/coldrun/`，不入库：`driver.mjs`、`l111/driver11.mjs`、`l2xx/driver14.mjs`、`l3xx/driver17.mjs`、`l3lxx/driver20.mjs`、`resolve14.mjs`、`compare14.mjs`、`l3xx/tools/compare-grids.mjs`、`l111/scripts/` 与 `l3xx/scripts/`——`prepare11.sh`、`restore11.sh`、`prepare17.sh`、`restore17.sh`、`round14.sh`）、`l3bxx/`（起草 21 时核事实用的：`driver23.mjs`——`driver20.mjs` 的副本、端口 9450 / 9451、临时目录 `anima-course-coldrun23`；`cr23.mjs`；`cdp23.mjs`——带修饰键的拖动 / Shift 点选的旁路 CDP；`scripts/probe-prepare.sh` / `probe-restore.sh`；`baseline/L1_subgraph-p21.json`）、`docs/adr/0002-操作课改手把手.md`、票 21 / 22 的「留给 23 核的」、05 Comments「2026-12-01 · 11 结票」（口径与串成链）、comfyui 技能 §6 第 36 条（这一课的界面事实和坑）。

要做：

- 前提：机器冷跑的状态照 11 / 14 / 17 / 20——全新配置目录，服务端设置写成「做过 00-01 到 03-02 的学习者」的样子（`Comfy.TutorialCompleted` 真、Nodes 2.0 开、右侧面板开、其余默认，照 20 的 `settings-learner.json`）；**`workflows/` 里放的起点是 11 存下的 `figures-out/coldrun/l111/baseline/L1-built-r5.json`**（sha256 `c85cf158…`，开跑前核；02-01 / 03-01 冷跑的同一份），放进服务端当 `L1.json`——学习者 01-02 课尾存下的那版，03-03 第 1 步打开它、第 4 步另存为 `L1_subgraph`（问题 1 定了再核：选 L3_lora 就换 20 留下的 `L3_lora-built-r2d.json`）。**作者的 `Anima T2T.json` 挪开**：这台机器 `subgraphs\` 里有作者自己的蓝图（20815 字节，sha256 `68c229a0…`），学习者的 Desktop 上发布之前没有它，`prepare23.sh` 把它挪到 `baseline/Anima-T2T-b23.json`，学习者发布出来的 `Anima T2T.json` 收场时记下结构再删、作者的放回并核 sha256——不挪的话发布那一步会弹「覆盖现有子工作流？」，和学习者看到的不一样。`output/Anima/` 里先没有 `T2T_*`（有就先记下、挪开）。不动模型文件；`comfy.settings.json` 开跑前存基线、跑完整份写回并核 sha256（照 20 的脚本，`find` 不用 `ls`）。跑完删 `L1.json`、`L1_subgraph.json`、`T2T.json` 和产物（`output/Anima/T2T_*`）。
- 驱动：`driver20.mjs` 的 `click` 没有 `shift` 位、`drag` 没有修饰键，这一课要加（Shift 点标题栏取消选中；`Ctrl+A` 走 `key a --ctrl`）；右面板上的滚动（「编辑子图组件」两栏比面板长）、Markdown 编辑框的粘全文（`Input.insertText`）、发布 / 保存对话框、顶栏「+」、节点库面板的展开都要能做；`resolve23.mjs` 从 history 顺着连线解：子图节点的内层 id 是 `<子图节点 id>:<内层 id>`，K采样器 的 模型 ← 切换 ← UNet加载器（成品）/ LoRA加载器（试稿）、steps / cfg ← 切换 30 / 4 和 8 / 1、种子 42、latent ← 空Latent图像 ← 分辨率选择器；`compare23.mjs` 把学习者存下的 `L1_subgraph.json` / `T2T.json` 和 22 的 `L1_subgraph-22.json` / `T2T-22.json` 归一后比（另存后节点 id 是字符串；子图定义按 name + inputs + 内层节点类型计数 + 控件值比）。
- 记录格式：`步骤号 | 卡在哪 | 当时以为该怎么做 | 建议改成什么`，追加在本票 Comments 里，一次冷跑一个日期小节；第 1 轮照 11 / 14 / 17 / 20 的办法交互式走、记完再改，后面脚本重放到一次到底。
- 修订：文字、图引用由代理改；要重拍的图按票 22 的办法；每轮改完重跑四项收尾。
- 通过标准：一次完整冷跑零记录（每步「你会看到」都核，照 11 的办法记核对项数），且照做出来的两张结果图与参照解 PNG 比通道字节相同（成品 `Anima/T2T_00001_.png` 对 22 出的 `t2t-result`——也就是 `output/Anima/L0_00001_.png`；Turbo 试稿 `T2T_00002_.png` 对 22 出的 `t2t-turbo`；问题 3 定了练习不做就只核一张）。另核五件：`L1.json` 没被改（sha256 与开跑前一致）；学习者存下的 `L1_subgraph.json` 结构——外层 4 个节点、3 条线，`definitions.subgraphs[0]` 名字 `Anima T2T`、10 个输入（width / height / text / text_1 / seed / unet_name / clip_name / vae_name / lora_name / value）、17 个内层节点、K采样器 42 / fixed / 30 / 4 / euler / simple / 1、布尔值 false、便签全文在——和 22 的 `L1_subgraph-22.json` 归一后 0 处不同；`subgraphs/Anima T2T.json` 存在、定义和 `L1_subgraph.json` 里的一样（发布就是把子图定义存了一份）；`T2T.json` 三个节点、三条线、蓝图节点的定义 id 和发布的那份不一样（副本独立）、控件值是发布时的值；两次运行的 history（成品：布尔值 假 → 30 / 4、Base；试稿：真 → 8 / 1、Base + Turbo LoRA 1.0）。
- 这一段最可能卡的地方：打开 L1 只看得到左边几个节点（01-02 记过）；全选后 分辨率选择器 在左面板后面、保存图像 在右面板后面（课文第 1 段收了面板、「适应视图」之后还要拖一下画布——「适应视图」不扣面板，19 个只露 13 个）；Shift 点点到了标题栏左边的收起箭头；收成子图后标题是英文、没改名就去发布；「编辑子图组件」面板比面板长、要滚；便签双击弹的是改名框（起草时碰到过一次，没复现）；新加的三个节点没放下就双击下一个（起草时双击落在跟着鼠标的节点上，打开的是它的改名框，打进去的字成了标题——课文「从蓝图起一张新工作流」那一段要有「不对的话」）；运行时画布上看不到进度条（K采样器 在子图里面）。核了记下来。
- 这台机器复现不了的事：作者的 Desktop 上 `subgraphs\` 里本来有没有同名蓝图（有的话发布那一步会弹覆盖）；Shift 点选的手感、面板上滚动好不好滚、便签改名框在真屏幕上好不好认；节点库面板的树和学习者机器上一样不一样。写进「留给统一冷跑的」。
- 结票口径（2026-12-01 定）：机器冷跑达到通过标准就结票，Status 写「done（…；待统一冷跑）」；结票前把只有作者 Desktop 上才看得到的事写进下面「留给统一冷跑的」小节。机器冷跑不算「够不够手把手」的最终判定，那个在统一冷跑。
- 收场前把这一课存下的 `L1_subgraph`（发布之后 `Ctrl+S` 那版）和 `T2T`（三条线接完、前缀填完、开关 关 那版）存到 `figures-out/coldrun/l3bxx/baseline/L1_subgraph-built-rN.json` / `T2T-built-rN.json`（不入库，记 sha256），和 22 的比过、不一样的地方记下来，给 03-04 用（它要不要从 `T2T` 起，起草时定；05 顺序表第 10 行）。

**Blocked by:** 22

**Status:** ready-for-agent（22 已于 2026-12-03 实现完毕，提交 1830374；21 的三个问题作者定了、都按草稿——起点 `L1-built-r5.json`、两张产物都跑、`T2T.json` 存、控件不改名；22 拍图时核出、跟着变了的事实记在 Comments 第一条）

- [ ] 冷跑记录在 Comments 里，按步骤号列出，一次冷跑一个日期小节
- [ ] 每条记录都已修订，或写明为什么不改
- [ ] 最后一次完整冷跑零记录；两张结果图与参照逐字节相同；另核的五件有结论
- [ ] 21 / 22 留下的几件事有了结论，记在 Comments
- [ ] 跑完后：`comfy.settings.json` 与开跑前一致、`L1.json` 没变且 `L1.json` / `L1_subgraph.json` / `T2T.json` 已删、作者的 `Anima T2T.json` 放回（sha256 `68c229a0…`）、自己发布的那份已删、队列空、产物已删；自己起的 Chrome 已关、临时目录已删
- [ ] 四项收尾检查全过
- [ ] 「留给统一冷跑的」小节写了；Status 标「待统一冷跑」
- [ ] 收场前存下的 `L1_subgraph` / `T2T` 在 `figures-out/coldrun/l3bxx/baseline/`（不入库，记 sha256），和 22 的比过

## Comments

**2026-12-03 · 22 实现完毕（1830374）时跟着变了的事实（代理写）。**

- **运行中的样子**：点「运行」后「运行」按钮不转，旁边多出红色 ×（取消），「0 个活动任务」变「1 个活动任务」；Anima T2T 方块带蓝框、顶上一条细进度条（K采样器 在子图里面，进度事件的节点是 `46:31`）。课文第 45–46 / 48–49 步按这个改了（★请作者看），冷跑按现在的课文核。
- **课文改了的另外三处**（★）：第 4 步「只露出左边一条」、第 21 步「右侧面板里的两栏收起，换成工作流总览」、第 1 步 caption；第 46 / 49 步标题改成「等红 × 消失」。
- **节点 id**：学习者照课文做，副本 46、分辨率选择器 47、保存图像 48（计数器跨工作流接着数：子图 44、便签 45），连线 1 / 2 / 3；`baseline/T2T-22.json`（f58d7a45…）照这个。冷跑存下的 `T2T.json` 和它比。
- **便签**在 [1300, 580]（子图右边、保存图像 左边、连线下方）；`baseline/L1_subgraph-22.json`（c5a69425…）和起草时的 `L1_subgraph-p21.json` 只差便签位置和 21 改的便签文字。
- **蓝图文件**：发布出来 17356 字节（1 个节点、10 个输入、17 个内层节点），副本在 `baseline/Anima-T2T-22.json`；作者的 `Anima T2T.json`（20815 字节，68c229a0…）挪开、收尾放回。
- **两张产物**和 `figures-out/t2t-result/` / `t2t-turbo/` 逐字节相同（成品 = `output/Anima/L0_00001_.png`，Turbo = 01-02 的 `t10-refs/turbo.png`）。
- **坑**（comfyui 技能 §6 第 38 条）：搜索框输完字、回车前不能动鼠标（第 36 / 39 步，驱动里回车前鼠标停在外面）；右面板被藏时 innerText 没换行；live 节点读控件值用 `widgets[i].value`；第 18 步面板滚到底后第 20 步的「再滚一下」是空操作。

**2026-12-03 · 22 实现完毕，本票转 ready-for-agent。** 开工顺序照票面：核连通与基线 → 挪开作者的 `Anima T2T.json`、放 `L1-built-r5.json` 进 `workflows/L1.json` → 第 1 轮交互式走完 50 步记卡点 → 改课文 → 第 2 轮脚本一次到底核到零记录 → 收场（放回蓝图、删 L1.json / L1_subgraph.json / T2T.json / 产物、核 workflows / subgraphs / input / output / 队列），存下的 `L1_subgraph.json` / `T2T.json` 和 22 的两份 baseline 比。

（冷跑记录与结票记录写在这里；「留给统一冷跑的」在结票前写。）

**2026-12-03 起草。** 等 21 的三个问题定了再开工：问题 1 决定起点文件（草稿是 `L1-built-r5.json`；选 L3_lora 就从 20 留下的那份起、先删 30 多个节点）、问题 2 决定子图里有没有第二个 UNet加载器（备选多 4 步、history 里成品的 模型 解到 Aesthetic）、问题 3 决定 `T2T_00002_` 跑不跑（两张还是一张产物）、`T2T.json` 存不存、控件改不改名（改了名 history 里还是 `value`，只核 label）。起点文件、学习者的 `L1_subgraph` / `T2T` 终态、产物文件名（`Anima/T2T` → `output/Anima/T2T_00001_` 起两张）以 21 定稿、22 拍完的课文为准；21 结票和 22 实现完毕时代理各在后面记一条「票面里跟着变了的事实」。起草时核事实的脚本在 `figures-out/coldrun/l3bxx/`（不入库；`cdp23.mjs` 做 Shift 点选，`baseline/L1_subgraph-p21.json` 是照草稿走一遍存下的那份）。
