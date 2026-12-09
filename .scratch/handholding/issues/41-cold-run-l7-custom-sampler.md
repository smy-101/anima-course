# 41: 冷跑——05-01 并修订到零（机器冷跑结票，作者冷跑并入统一冷跑）

**What to build:** 机器从打开 Comfy Desktop 起、只看着站点把 `05-01` 的步骤做一遍（起点是学习者 03-03 存下的 T2T；不重做前几课），凡是停下来找东西、翻别页、猜按钮、做的和「你会看到」不一样的地方都记下来；代理按记录修订文字、图，再冷跑，直到一次完整冷跑零记录，并且照做出来的产物和课文里的参照是同一个结果。这一课从空 Latent 起步、全链定死，**产物逐字节口径的判据都能存成脚本**（照 `umbrella35.mjs` 因判据没存盘被评审抓过的教训，开跑时定准数）。按 2026-12-01 定的口径（05 Comments「2026-12-01 · 11 结票」），本票以机器冷跑结票，Status 标「待统一冷跑」；作者不逐课冷跑，只有作者 Desktop 上才看得到的事写进「留给统一冷跑的」，由终票带过去。

先读：`GLOSSARY.md`（冷跑）、`.scratch/handholding/spec.md`、票 38 全文含 Comments（机器冷跑的办法、记录格式、「留给统一冷跑的」五条、r2–r22 卡在驱动侧的教训：步骤函数重建后 grep 确认关键交互没丢、选择器引号嵌套用 `__cold.nodeEl()` 包装、视口外的节点要先 `bring_into_view`、结论行要当场写否则记录本一直挂提醒、选图面板的 input 列表是页面加载时缓存的）、票 40 Comments「实现完毕」（`l7a-stage.mjs` / 驱动坑、对照 `L7-40.json`）、`figures-out/coldrun/l7xx/draft39/server-facts.md`（蓝图内层接法、参照能否复现、默认值）与 `draft39/probe39/` 产物（g2 / g3）、`figures-out/coldrun/l6oxx/` 的 `driver38.mjs` / `cr38.mjs` / `steps38.sh` / `regionDiff38.mjs` / `resolve38.mjs` / `compare38.mjs`（照抄改 41 版）、`figures-out/coldrun/l4xx/` 的 `driver24.mjs`（进子图露口的 CDP 做法：从内层节点的输出圆点拖到括号最下面的灰点）、comfyui 技能 §6 第 40 / 56 / 57 / 60 / 61 条、票 39 的「留给 41 核的」、05 Comments「2026-12-01 · 11 结票」（口径与串成链）。

要做：

- **前提（A）**：机器冷跑的状态照 11 / 14 / … / 38——全新配置目录，服务端设置写成「做过 00-01 到 04-03 的学习者」的样子（照 38 的 `settings-learner.json`）；**`workflows/` 里放的起点是 23 存下的 `figures-out/coldrun/l3bxx/baseline/T2T-built-r3b.json`**（sha256 `d35d4b59…`，开跑前核；顶层 3 个节点 / 3 条线：Anima T2T 实例 10 个输入口、只有 IMAGE 一个输出口，种子 42、`positive_prompt` 模板 A 全文、`turbo_mode` 关着；分辨率选择器；保存图像 前缀 `Anima/T2T`），放进服务端当 T2T，05-01 第 1 步打开它、第 3 步另存 `L7`。这一课从空 Latent 起步，不需要输入图、没有文件管理器那一步；实例的控件一个都不动（只进子图露口）。这一课不发布蓝图、不改节点库：作者的 `subgraphs/Anima T2T.json`（68c229a0…）不用挪，开跑前 / 收尾核 sha256；露口改的是 L7 这份副本的内嵌定义，T2T.json 收场删前核 sha256 没变。`comfy.settings.json` 开跑前 / 收场核。
- **驱动（B）**：`driver41.mjs` 照 `driver38.mjs` 抄（CDP 9494 / 命令口 9495 换端口、临时目录换 `anima-course-coldrun41`）；这一课要用的动作——打开 T2T（工作流面板）、另存（标签页右键菜单）、点「进入子图」、**把内层节点的输出圆点拖到括号最下面的灰点上**（25 的 `driver24.mjs` 做过；输出节点是画在 canvas 上的、`activeSubgraph.outputNode.emptySlot._pos` 是图坐标，每加一个口下移一行，方位换算照技能 §6 第 14 条）、双击槽名字（Slot name 框、文字全选、输入、回车）、点面包屑回外面、实例 `turbo_mode` 不碰、K采样器 的 cfg 1 → 4、七个零件搜放（双击空白 → 输类名 → 回车 → 放下，每加一个核 `app.graph._nodes` 最后一个的 `type`）、数字框（`typeWidget`）、种子「固定值」（弹层选项是文字叶子 SPAN，≥ 90% 缩放下真点）、下拉真点选（`lpick`：K采样器（高级） 的 添加噪波 / 带剩余噪声输出 enable / disable、图像对比 的口）、`Ctrl+C` / `Ctrl+Shift+V`、顶掉三条（核连线数不变、来源换了）、改前缀、图像对比 悬停；分离Sigma 段：分离Sigma 的 step 15、第二个 基本引导器、禁用噪波、CFG引导器（四条线 + cfg 4）、两个 自定义采样器（高级） 各五条线、VAE解码② 的两次改接。坑照 35–38：修饰键要 rawKeyDown 真按下；右键菜单要在菜单上滚轮向下滚；记录本的下拉不要用 CDP 点、取值禁逗号；数字框点不进焦点时 `Ctrl+A` 落在画布上变成全选——填框前缩放 ≥ 60%、`elementFromPoint` 核那一点是控件本身；拖节点要抓标题栏正中；刚加的节点选着时它上方的工具栏会盖住下面节点的输入圆点；拖线的落点别落在小地图上（x > 1010 且 y > 720）；视口外的 Vue 节点不渲染控件 DOM，先 `bring_into_view`；`loadGraphData` 不重置 id 计数器；「显示高级输入」点开前四个控件不在 DOM 里；真出图嵌 PNG 的 workflow 带 NaN，api 用 history 的 `entry.prompt[2]`。`resolve41.mjs` 从 history 解参数（照 `resolve38.mjs`）：K采样器 cfg（拆开那次 1、单段 Base 那次 4）、基本调度器 steps 30、随机噪波 seed 42、CFG 覆盖 cfg 1 / 0 / 0.5、K采样器（高级）① / ② 的 add_noise / start_at_step / end_at_step / return_with_leftover_noise / steps / cfg、分离Sigma step 15、CFG引导器 cfg 4。
- **第 1 轮交互式（C）**（照 26 / 29 / 32 / 35 / 38：像学习者一样只看课文，每步「你会看到」都核，记录按步骤号），后面几轮脚本重放到一次到底；**每条记录的步骤号都要有修订后的断言**（38 两轴评审 Spec P1 的教训）。记录格式照 38 Comments。
- **修订（D）**：文字、图引用由代理改；要重拍的图按票 40 的办法；每轮改完重跑四项收尾。
- **通过标准（E）**：一次完整冷跑零记录（每步「你会看到」都核，记核对项数），且照做出来的产物和参照逐像素是同一个结果——① `Anima/L7_ksampler_00001_.png` 对 `Anima/L7_guider_00001_.png` 解像素 0 差（K采样器 与拆开的那支是同一张图），且两张各对页尾 `l7-basic-guider` 的左右两半 `figures-out/l7-guider/ksampler_00009_.png` / `basicguider_00009_.png` 解像素 0 差；② `Anima/L7_two_00001_.png` 对页尾参照原图 `figures-out/l7b/l7b-two-stage_00001_.png` 解像素 0 差；③ `Anima/L7_two_00002_` / `_00003_`（切点 9 / 21）对起草探针 `figures-out/coldrun/l7xx/draft39/probe39/g3/cut-9` / `cut-21` 解像素 0 差；④ `Anima/L7_base_00001_.png` 对 `output/Anima/L0_00001_.png` 解像素 0 差；⑤ `Anima/L7_split_00001_.png` 对 `Anima/L7_two_00001_.png` 解像素 0 差（判据都存盘成脚本，照 `pixeldiff36.mjs` / `regionDiff38.mjs` 的做法，开跑时定准数；文件字节不同只是 PNG 元数据，比解像素）。耗时只记不判（机器上的墙钟含驱动开销；起草探针 15 / 15 / 22 / 25 / 20 / 28 / 22 s 记作参照）。另核五件：起点文件没被改（sha256 与开跑前一致）；存下的 `L7.json` 结构和 40 的 `L7-40.json` 归一后 0 处不同（五个新口的 `name` / `label`、顺序都要比；`Ctrl+S` 存的 JSON 里 text 末尾带 `\n`，归一时 trim）；`T2T.json` 没动；history 里解出的参数和课文的固定值一致（上面 resolve41 那串）；记录本的行数与结论照课文（结论当场写）。
- **这一段最可能卡的地方（F，39 定稿为准）**：打开 T2T 后实例在面板后面；子图里括号或 加载VAE 被面板 / 图标栏挡住（03-04 的坑）；拖到灰点松手落在空白处弹出搜索框（`Esc` 只按一下）；两条都叫「模型」分不清（按添加顺序 / 显示名）；回到外面找不到新口（还在子图里）；K采样器 的 cfg 填成了 4（和拆开那张不一样）；K采样器（高级） 的四个开关没露出来（「显示高级输入」）；CFG 覆盖 接在 `base` 后面；贴出来的 ② 还带着 ① 的线或开关收着；第二段的添加噪波 忘了 disable / 第一段的带剩余噪声输出 没 enable（纯噪声）；开始 / 结束步数填成 15 / 15；保存图像 还接着第一段；分离Sigma 的 step 填成 30、两个 自定义采样器（高级） 的 sigmas 接反、② 的 Latent图像 接成 空Latent图像；图像对比 要再「运行」一次；以为拆开会更快。核了记下来。
- **这台机器复现不了的事**：耗时在作者界面上显示在哪、长什么样（节点角标还是日志）；「显示高级输入」按钮和种子弹层在真屏幕上的手感；两段在作者机器上的耗时。写进「留给统一冷跑的」。
- **结票口径（照 35 / 38）**：机器冷跑达到通过标准就结票，Status 写「done（…；待统一冷跑）」；结票前把只有作者 Desktop 上才看得到的事写进下面「留给统一冷跑的」小节。机器冷跑不算「够不够手把手」的最终判定，那个在统一冷跑。
- **收场前**把这一课存下的 `L7`（`Ctrl+S` 那版）存到 `figures-out/coldrun/l7xx/baseline/L7-built-rN.json`（不入库，记 sha256），和 40 的对照比过、不一样的地方记下来，留给 05-02 起草时定要不要从它起（五个口在它上面，补丁串在 `base` 口到采样器之间）。

**Blocked by:** 40

**Status:** pending（等 40；39 已于 2026-12-09 按作者定的三件转 ready-for-agent）
- [ ] 冷跑记录在 Comments 里，按步骤号列出，一次冷跑一个日期小节
- [ ] 每条记录都已修订，或写明为什么不改
- [ ] 最后一次完整冷跑零记录；五条逐像素判据（两张 Base 图互相并对参照两半、两段对参照、切点 9 / 21 对探针、单段 Base 对 L0、分离Sigma 对两段）都有结论，判据存了盘
- [ ] 39 / 40 留下的几件事有了结论，记在 Comments
- [ ] 跑完后：`comfy.settings.json` 与开跑前一致、起点文件没变且已删、`L7.json` 已删、作者蓝图 sha256 68c229a0… 没动、队列空、产物已删（作者的别的产物没动）；自己起的 Chrome 已关、临时目录已删
- [ ] 四项收尾检查全过
- [ ] 「留给统一冷跑的」小节写了；Status 标「待统一冷跑」
- [ ] 收场前存下的 `L7` 在 `figures-out/coldrun/l7xx/baseline/`（不入库，记 sha256），和 40 的对照比过

## Comments

**2026-12-09 起草（代理写，跟着 39 / 40 一起；39 的三个问题定了才有这一票的定稿）。** 起草时核过、给这一票用的判据口径在 39 Comments「起草时核过的事」：拆开与 K采样器 cfg 1 两张 Base 图逐像素相同、各约 15 s，就是页尾 `l7-basic-guider` 的左右两半（探针 g1 对 `figures-out/l7-guider/` 的两张参照各 0 差）；两段对页尾参照 `l7b-two-stage_00001_` 逐像素相同（g3a）、切点 9 / 21 两张在 `draft39/probe39/g3/cut-9` / `cut-21`；分离Sigma 的写法与两段逐像素相同（g3f）；单段 Base = `L0_00001_`（0.47.4 上 36 开工核过 0 / 3,145,728）。耗时参照：15 / 15 s、两段 22.1 s、切点 9 25.1 s / 21 20.0 s、单段 Base 约 28 s、分离Sigma 22.2 s。这一课没有文件管理器步骤、不往 `input\` 放东西，「这台机器复现不了的事」比 35–38 少。

**2026-12-09 · 跟着作者的决定变了的事实（39 Comments「作者定了三件」）。** 基本引导器那段照参照图写 Base cfg 1 / 30 步——判据 ① 多了「两张各对参照两半 0 差」，`turbo_mode` 这课不碰；两段第一段挂 CFG 覆盖（resolve41 多解 cfg / start_percent / end_percent）；多出第五段（分离Sigma），判据 ⑤ `L7_split` 对 `L7_two` 0 差、resolve41 多解 step 15 与 CFG引导器 cfg 4；全课估约 120 步，核对项数会比 38 的 260 多。
