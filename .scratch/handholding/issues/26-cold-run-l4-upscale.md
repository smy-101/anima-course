# 26: 冷跑——03-04 并修订到零（机器冷跑结票，作者冷跑并入统一冷跑）

**What to build:** 机器从打开 Comfy Desktop 起、只看着站点把 `03-04` 的步骤做一遍（起点是学习者 03-03 课尾存下的 T2T；不重做前几课），凡是停下来找东西、翻别页、猜按钮、做的和「你会看到」不一样的地方都记下来；代理按记录修订文字、图，再冷跑，直到一次完整冷跑零记录，并且照做出来的三张路线图、扫描三张和拼图与课文里的参照一致。按 2026-12-01 定的口径（05 Comments「2026-12-01 · 11 结票」），本票以机器冷跑结票，Status 标「待统一冷跑」；作者不逐课冷跑，只有作者 Desktop 上才看得到的事写进「留给统一冷跑的」，由终票带过去。这一课的冷跑顺带定 24 / 25 留下的事。

先读：`GLOSSARY.md`（冷跑）、`.scratch/handholding/spec.md`、票 04、08、11、14、17、20、23 的记录与结票记录（记录格式；机器冷跑的办法在 `figures-out/coldrun/`，不入库：`driver.mjs`、`l111/driver11.mjs`、`l2xx/driver14.mjs`、`l3xx/driver17.mjs`、`l3lxx/driver20.mjs`、`l3bxx/driver23.mjs`、`resolve14.mjs`、`compare14.mjs`、`l3xx/tools/compare-grids.mjs`、`l111/scripts/` 与 `l3xx/scripts/`——`prepare11.sh`、`restore11.sh`、`prepare17.sh`、`restore17.sh`、`round14.sh`、`l3bxx/scripts/prepare23.sh` / `restore23.sh`）、`l4xx/`（起草 24 时核事实用的：`driver24.mjs`——`driver23.mjs` 的副本、端口 9460 / 9461、临时目录 `anima-course-coldrun24`；`cr24.mjs`；`tools/run-routes.mjs`——按 保存图像 剪出上游子图分别提交计时；`tools/cmp.mjs`；`scripts/probe-prepare.sh` / `probe-restore.sh`——放 `L1.json` / `T2T.json`、删探测产物的基线脚本；`probe/L4-probe-endstate.json`）、`docs/adr/0002-操作课改手把手.md`、票 24 / 25 的「留给 26 核的」、05 Comments「2026-12-01 · 11 结票」（口径与串成链）、comfyui 技能 §6 第 40 条（这一课的界面事实和坑：输出括号是 canvas 上画的、灰点和名字的坐标换算、面板拖宽把手、隐形拖角、双击标题栏改名）。

要做：

- 前提：机器冷跑的状态照 11 / 14 / 17 / 20 / 23——全新配置目录，服务端设置写成「做过 00-01 到 03-03 的学习者」的样子（`Comfy.TutorialCompleted` 真、Nodes 2.0 开、右侧面板开、其余默认，照 20 / 23 的 `settings-learner.json`）；**`workflows/` 里放的起点是 23 存下的 `figures-out/coldrun/l3bxx/baseline/T2T-built-r3b.json`**（sha256 `d35d4b59…`，开跑前核；副本 46、分辨率选择器 47、保存图像 48、开关 关），放进服务端当 `T2T.json`——学习者 03-03 第 50 步 `Ctrl+S` 存下的那版，03-04 第 1 步打开它、第 2 步另存为 `L4`（问题 1 定了从 T2T 起，就用这份）。这一课不发布蓝图，作者的 `subgraphs/Anima T2T.json`（68c229a0…）不用挪，开跑前 / 收尾核 sha256。不动模型文件（放大模型 `4x_IllustrationJaNai_V1_ESRGAN_135k.pth` 本机已有）；`comfy.settings.json` 开跑前存基线、跑完整份写回并核 sha256（照 23 的脚本，`find` 不用 `ls`）。跑完删 `T2T.json`（核 sha256 没变）、`L4.json` 和产物（`output/Anima/L4_*`、这几次运行多出来的 `T2T_*`，按文件名删；**作者自己的 `output/Anima/L4_hires_*` 三个文件夹不动**）。`output/Anima/` 开跑前的清单存进基线。
- 驱动：`driver24.mjs` 是 `driver23.mjs` 的副本，还缺三样——**往 canvas 上画的括号的灰点拖**（起点是 DOM 里的输出圆点 `[data-testid=slot-dot][data-slot-key="31-out-0"]`，终点从 `activeSubgraph.outputNode.emptySlot._pos` 按 `ds.scale / offset` 换算，拖完核 `activeSubgraph.outputs` 多一项、`links` 多一条到 −20）、**双击括号右边的名字**（canvas 上画的，坐标从 `outputNode.slots[i]._pos` 往右一个字宽换算；核「Slot name」输入框出现、`value` 是原名）、**点面包屑根回外面**（`subgraph-breadcrumb-item-root`）；面板拖宽把手在 加载VAE 圆点旁边（x 372 / 373），拖它之前先点 `sidebar-close-button` 收面板并核 `.comfy-vue-side-bar-container` 宽度 316；节点四角的隐形拖角（`div.h-5.w-5.opacity-0`）——加节点前先在空白处单击、`elementFromPoint` 要是主画布；每加一个节点核最后一个的 `type`，跑之前核 分辨率选择器 的 `aspect_ratio`。右面板开着时输出括号在它后面，第 2 段的两次拖画布要真拖。`resolve26.mjs` 从 history 顺着连线解：路线 B / C 的 K采样器 模型 ← `46:36`（切换）、正面 ← `46:20`、负面 ← `46:21`、Latent ← 缩放Latent（比例）/ VAE编码，种子 42、30 / 4 / 0.4；扫描那次 降噪 ← 列表 [0.3, 0.4, 0.5]；缩放图像（像素） 2.25（或 2.36）/ 16 / lanczos；`compare26.mjs` 把学习者存下的 `L4.json` 和 25 的 `L4-25.json` 归一后比（子图定义按 name + label + 输入 + 输出 + 内层节点比）。
- 记录格式：`步骤号 | 卡在哪 | 当时以为该怎么做 | 建议改成什么`，追加在本票 Comments 里，一次冷跑一个日期小节；第 1 轮照 11 / 14 / 17 / 20 / 23 的办法交互式走、记完再改，后面脚本重放到一次到底。三次运行（A / B / C）加扫描一次（三张一批约四分钟）每轮都要真跑，核对项里写清等多久。
- 修订：文字、图引用由代理改；要重拍的图按票 25 的办法；每轮改完重跑四项收尾。
- 通过标准：一次完整冷跑零记录（每步「你会看到」都核，照 23 的办法记核对项数），且照做出来的产物与参照解像素逐字节相同：路线 A `Anima/L4_A_00001_` 对 25 的 `l4-route-a`（像素数量 按 24 定稿，1536² 或 1568²）、路线 B `L4_B_00001_` 对 `l4-route-b`、路线 C `L4_C_00001_` 对 `l4-route-c`、扫描三张 `L4_denoise_00001_` 到 `_00003_` 对 `l4-denoise-030` / `-040` / `-050`（页尾三张；起草时核过一批三张和单张逐字节相同）、拼图对 `l4-denoise-grid`（问题 3 定了拼）。另核五件：`T2T.json` 没被改（sha256 与开跑前一致）；存下的 `L4.json` 结构——Anima T2T 副本的子图定义 6 个输出（IMAGE / LATENT / output / CONDITIONING / CONDITIONING_1 / VAE，label latent / model / positive / negative）、新节点 11 个、三个 保存图像 前缀 `Anima/L4_A` / `L4_B` / `L4_C`、扫描收尾后 路线 B 的 K采样器 降噪 0.4、前缀 `Anima/L4_B`、图像表格 不接在链上——和 25 的 `L4-25.json` 归一后 0 处不同；四次运行 history 里 K采样器② / ③ 的输入照上面「驱动」那条解出来；实验记录本三行 + 三行 + 今日基线（机器上照「不对的话」补，23 记过）；产物文件名（每次运行多一张 `Anima/T2T_0000N_`，正常）。
- 这一段最可能卡的地方：进子图后输出括号在右侧面板后面、加载VAE 在「工作流」面板后面（两次拖画布；面板拖宽把手）；拖到灰点没对准、线拖到空白处弹搜索框；改名双击到了括号上；在子图里面往下做；两个 K采样器 接混（扫描接到路线 C 那个）；缩放Latent（比例）和 缩放图像（像素）的 缩放算法 默认 nearest-exact；K采样器② 默认 随机值 / 20 / 8 / 1；三个 保存图像 前缀混；三张一批等四分钟以为卡住；拔了列表 降噪 空着。核了记下来。
- 这台机器复现不了的事：作者 Desktop 上 `output\Anima\` 里有没有同名的 `L4_*`（有的话保存图像 的编号不从 `_00001_` 起）；「等 × 变回灰色」四分钟在真屏幕上好不好等；放大模型下拉在作者机器上是不是也只有一项。写进「留给统一冷跑的」。
- 结票口径（2026-12-01 定）：机器冷跑达到通过标准就结票，Status 写「done（…；待统一冷跑）」；结票前把只有作者 Desktop 上才看得到的事写进下面「留给统一冷跑的」小节。机器冷跑不算「够不够手把手」的最终判定，那个在统一冷跑。
- 收场前把这一课存下的 `L4`（写完今日基线、`Ctrl+S` 那版）存到 `figures-out/coldrun/l4xx/baseline/L4-built-rN.json`（不入库，记 sha256），和 25 的比过、不一样的地方记下来，给 03-05 用（它从 L4 起，05 顺序表第 11 行）。

**Blocked by:** 25

**Status:** ready-for-agent（2026-12-04；25 已于同日实现完毕，起点 / 参照 / 对照文件见 25 Comments「2026-12-04 · 实现完毕」）

- [ ] 冷跑记录在 Comments 里，按步骤号列出，一次冷跑一个日期小节
- [ ] 每条记录都已修订，或写明为什么不改
- [ ] 最后一次完整冷跑零记录；三张路线图 + 扫描三张 + 拼图与参照逐字节相同；另核的五件有结论
- [ ] 24 / 25 留下的几件事有了结论，记在 Comments
- [ ] 跑完后：`comfy.settings.json` 与开跑前一致、`T2T.json` 没变且 `T2T.json` / `L4.json` 已删、作者蓝图 sha256 `68c229a0…` 没动、队列空、产物已删（作者的 `L4_hires_*` 没动）；自己起的 Chrome 已关、临时目录已删
- [ ] 四项收尾检查全过
- [ ] 「留给统一冷跑的」小节写了；Status 标「待统一冷跑」
- [ ] 收场前存下的 `L4` 在 `figures-out/coldrun/l4xx/baseline/`（不入库，记 sha256），和 25 的比过

## Comments

**2026-12-04 起草。** 等 24 的三个问题定了、25 实现完毕再开工：问题 1 决定起点文件（草稿是 23 的 `T2T-built-r3b.json`；选 L1 就不进子图、少 13 步，驱动不用加灰点拖 / 改名 / 面包屑三样）、问题 2 决定 A / C 的参照是 1536² 还是 1568²、问题 3 决定产物是四张还是五张（拼图）、扫描是一次三张还是三次单跑。起点文件、学习者的 `L4` 终态、产物文件名以 24 定稿、25 拍完的课文为准；24 结票和 25 实现完毕时代理各在后面记一条「票面里跟着变了的事实」。起草 24 时核事实的脚本在 `figures-out/coldrun/l4xx/`（不入库；`driver24.mjs` / `cr24.mjs` 端口 9460 / 9461，`tools/run-routes.mjs` 按 保存图像 剪上游子图分别提交计时，`probe/L4-probe-endstate.json` 是探测摆完的样子）。

**2026-12-04 · 25 实现完毕时跟着定了的事实（代理写）。** 起点仍是 23 的 `T2T-built-r3b.json`（d35d4b59…）；25 拍完的对照是 `figures-out/coldrun/l4xx/baseline/L4-25.json`（`app.graph.serialize()`，sha256 2faebfda…，30882 字节，19 个节点 / 27 条线，`last_node_id` 66 / `last_link_id` 70：三条路线接完、扫描收尾完、降噪 0.4、前缀 `Anima/L4_B`，子图定义 6 个输出、label latent / model / positive / negative），归一后只差前端重算的布局值、槽位 uuid 和视图。参照：`Anima/L4_A_00001_` 对 `figures-out/l4-front/l4-route-a/L4_A_00001_.png`（= `figures.py` 2.25 重出的 `l4b-route-a_00001_.png`，1536²）、`L4_B_00001_` 对 `l4-front/l4-route-b/`（= `l4-hires/d040_00002_.png`）、`L4_C_00001_` 对 `l4-front/l4-route-c/`、`L4_denoise_00001–3_` 对 `l4-front/l4-denoise/`（= `d030 / d040 / d050_00002_.png`）、拼图对 `figures-out/l4-denoise-grid/l4-denoise-grid_00001_.png`（1544 × 512）；`l4-front/` 不入库，每张带那次运行嵌的 `.api.json` / `.workflow.json`。产物前缀 `Anima/L4_A` / `L4_B` / `L4_C` / `L4_denoise` / `L4_denoise_grid`，`Anima/T2T_` 只在底图重出时写（25 的四次按 A → B → C → 扫描一条命令拍，A 清了缓存、后三次走缓存，耗时 47 / 89 / 93 / 235–247 s）。驱动要加的三样（往 canvas 上画的括号灰点拖、双击括号右边的名字、面包屑回去）和坑在 comfyui 技能 §6 第 40–42 条：灰点容差 ±5 px、改名小框是 `div.graphdialog`、第 6 步能拖的窗口 211–312 px（25 用 300）、缓存命中的输出节点列在 history 里但不写新文件、视口外的节点没有预览。
