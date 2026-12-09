# 40: 截图——05-01 的步骤图

**What to build:** 按 39 登记的待补图清单，给 `05-01` 拍全部步骤图：扩 `scripts/figures/screenshots.mjs`（辅助函数从票 37 / 34 / 31 / 28 / 25 / 22 / 19 / 16 / 13 / 10 / 03 的实现里取；各步的工作流状态另写 `scripts/figures/l7a-stage.mjs`，照 37 的 `l6o-stage.mjs` 内嵌 23 存下的那份 T2T），用 CDP 原生输入触发打开 T2T、标签页右键「另存为」`L7`、点「进入子图」、把 LoRA加载器（仅模型） / UNet加载器 / Positive / Negative / 加载VAE 的输出圆点各自拖到括号最下面的灰点上（25 拍 03-04 露口时的办法；灰点每加一个口下移一行）、双击槽名字改显示名（Slot name 框）五次、点面包屑回外面、K采样器 的搜放与参数（cfg 1、30 步、种子 42）、七个零件的搜放与参数框（K采样器选择 / 基本调度器 30 步 / 随机噪波 42「固定值」/ 基本引导器 / 自定义采样器（高级） 的五条线 / 空Latent图像 1024 / VAE解码 ×2 / 第二个 保存图像）、图像对比 接线、K采样器（高级） 的「显示高级输入」与四个折叠控件的下拉真点选（`lpick`：添加噪波 / 带剩余噪声输出 的 enable / disable）、CFG 覆盖 的三个数、`Ctrl+C` / `Ctrl+Shift+V` 复制放下、② 的四处改动、三条顶掉、改前缀、K采样器 cfg 改回 4、分离Sigma 段的搜放与接线（分离Sigma step 15、第二个 基本引导器、自定义采样器（高级）×2、禁用噪波、CFG引导器 四条线）这些动作，近景裁剪加编号标注；三张有 src 的参照图（`l7-basic-guider` / `l7-two-stage` / `l7-vs-oneshot`）作者定了照参照图写课文，**都只比不换**。拍完 `npm run check:site` 的待补图清单里没有 05-01（全站 5 + 39 登记的 → 5）。

先读：票 39 全文含 Comments（尤其「起草时核过的事」「作者定了三件」——课文以 39 定稿为准；五个前缀、两段与分离Sigma 两段的接法都在「固定值一组」）、37 Comments「2026-12-08 · 实现完毕」（`l6o-stage.mjs` 的机制、蓝图实例的摆位与断言、结果图怎么拼怎么替换、MAP 怎么换 `dir`；驱动坑九条）、25 Comments「2026-12-04 · 实现完毕」与 26 Comments（**进子图露口的 CDP 做法**：从内层节点的输出圆点拖到括号最下面的灰点、双击槽名字弹 Slot name 框、面包屑回外面；「适应视图」不扣侧栏面板、面板拖宽把手那一像素的坑）、31 Comments（「显示高级输入」那类折叠控件怎么点开）、票 36 Comments「起草时核过的事」的口径、`figures-out/coldrun/l7xx/draft39/server-facts.md`（蓝图内层 17 个节点的接法、默认值、参照能否复现）与 `draft39/probe39/` 产物（g1 / g3 两组是这一课真出图的对照）、comfyui 技能 §6 第 40 / 60 / 61 / 62 条、`scripts/figures/prepare-site.mjs` 的 MAP 行 456 / 484–485。

前提：**起点是学习者 03-03 存下的 T2T**：`figures-out/coldrun/l3bxx/baseline/T2T-built-r3b.json`（sha256 `d35d4b59…`，开拍前核；顶层 3 个节点 / 3 条线，Anima T2T 实例 10 个输入口 / 只有 IMAGE 一个输出口，种子 42、`positive_prompt` 模板 A 全文、`turbo_mode` 关着；分辨率选择器；保存图像 前缀 `Anima/T2T`），由脚本放进服务端 `workflows/`（照 37 的 `installL6o` 写 `installT2T`；放进 `workflows/T2T.json`，另存名 `L7`），拍完删。这一课从空 Latent 起步、不往 `input\` 里放东西，实例的控件一个都不动（只进子图露口）。这一课不发布蓝图，作者的 `subgraphs/Anima T2T.json`（68c229a0…）不用挪，开拍前 / 收尾核 sha256。

决定（照 39 定稿）：

- **stage（A）**：`l7a-stage.mjs` 内嵌 `T2T-built-r3b.json`（去视图，sha256 核 `d35d4b59…`），`l7aStage(step)` 给每一步的工作流；露口段要改内嵌定义的输出（五个新口加进 `definitions` 里那份定义的 outputs 和实例的 outputs——照 25 给 L4 副本加口的写法），节点 id 接着 48 往下数（K采样器、空Latent图像、七个零件、第二个 基本引导器、VAE解码 ×2、保存图像②、图像对比、K采样器（高级）×2、CFG 覆盖、分离Sigma、禁用噪波、CFG引导器、自定义采样器（高级）×2……以 39 定稿为准）；loadGraphData 不重置 id 计数器（37 的坑），每步把 last_node_id / last_link_id 预拨到 nextId−1。摆位照课文方位：两条链一排放在 Anima T2T 右下、两段放在它们下面、分离Sigma 段再往下、图像对比 放 保存图像 右边；**别把节点摆到图坐标 y ≥ 1900 的一排**；保存图像 出图后长高约 320 图坐标，上面留够。
- **走真实路径的几张（B，学习者第一次做或第二次做的动作）**：打开 T2T、右键「另存为」输 `L7`（复用 31 / 37 的拍法；拍完 `L7.json` 删）；点「进入子图」；五次把内层节点的输出圆点拖到括号最下面的灰点上（**核**每拖一次 `outputs` 多一项、灰点下移；松手落在空白处会弹搜索框）；五次双击槽名字改显示名（Slot name 框、文字全选、输入、回车；核显示名变了、`name` 没变）；点面包屑回外面（核实例右侧多五个圆点、方块长高）；K采样器 与七个零件搜放（双击空白 → 输类名 → 回车 → 放下，核 `app.graph._nodes` 最后一个的 `type`）；K采样器 cfg 1 / 30 步、基本调度器 步数 30、种子 42 +「固定值」两处（种子行右侧按钮弹层：照 61 条在 ≥ 90% 缩放下真点「固定值」）；空Latent图像 宽高 1024；K采样器（高级） 的「显示高级输入」点开与四个下拉的真点选（`lpick`）；CFG 覆盖 的 end_percent 0.5；`Ctrl+C` / `Ctrl+Shift+V` 复制放下（核贴出来的不带线、四个开关露着）；顶掉三条（CFG 覆盖 → ① 的 模型、`base` → ② 的 模型、① 的 Latent → ② 的 Latent图像，核连线数不变、来源换了）；VAE解码② 的 Latent 改接 ②、再改接 分离Sigma 段的 ②；K采样器 cfg 改回 4；三个前缀 + `L7_split`；分离Sigma step 15；图像对比 接线；运行中两张。
- **不走真实路径的（C，摆位）**：打开 T2T 时的整幅；子图里括号和五个源节点的位置（进子图后先拍一张「现在子图里是这样」）；六行口名字的近景；每段一张整幅（`l7a-canvas-ports` / `l7a-canvas-parts` / `l7a-canvas-two` / `l7a-canvas-split`，id 照 39 登记）；① 的十一个控件近景、② 的四个改动近景、CFG引导器 四个控件近景；`l7a-guider-pair`（两张并排）、`l7a-two-vs-base`（两段和单段并排）、`l7a-split-equals-two`（两张并排）用真出的图拼（照 34 拼 `l6-crop-hand` 三联的办法）；记录本两张。
- **真出图（D，Run 栏「运行」，出图前 `POST /free` 清缓存；每张一条命令带 timeout，真出图那几张 `timeout 600`）**：拆开那次（两条链各 30 步，`Anima/L7_ksampler_00001_` 与 `L7_guider_00001_` 同一次出，合计约 30 s）——两张互相解像素 0 差，且各对页尾参照的两半 `figures-out/l7-guider/ksampler_00009_.png` / `basicguider_00009_.png` 解像素 0 差（照 37 的 `pixeldiff` 口径）；两段（`L7_two_00001_`，约 22 s）对 `figures-out/l7b/l7b-two-stage_00001_.png` 解像素 0 差；切点 9 / 21（`_00002_` / `_00003_`，约 25 / 20 s）对 `draft39/probe39/g3/cut-9` / `cut-21` 解像素 0 差；单段 Base（K采样器 cfg 4，`L7_base_00001_`，约 28 s）对 `output/Anima/L0_00001_.png` 解像素 0 差；分离Sigma（`L7_split_00001_`，约 22 s）对 `L7_two_00001_` 解像素 0 差。结果图不替换（作者定了照参照图写，三张只比不换，照 `l4-two-stage` 的先例）；耗时写进 Comments 当 39 读图那几句的核对数（起草探针 15 / 15 / 22 / 25 / 20 / 28 / 22 s）。
- **方案 §7.1 与 README（E）**：待补图数跟上（全站 5 + 39 登记的数 → 5；05-01 清零）；§7.1 里 05-01 那行有「等插件」「8 张等…」之类的过期话顺手改成现状（没有就别动）；README 的迁移状态加 05-01 一行、界面截图数跟上。
- **课文按界面改 ★（F）**：拍完对照 39 的 caption 核一遍界面文字（实例控件的英文行名 `positive_prompt` / `turbo_mode`、新口在括号里的显示名、K采样器（高级）「显示高级输入」按钮和四个控件的中文名、CFG 覆盖 / 分离Sigma / CFG引导器 / 禁用噪波 / 随机噪波 / 基本调度器 的控件名、图像对比 的口名），有出入以界面为准改课文（控件名照界面原文是文风的约定），并把出入记在本票 Comments；节点卡跟着改（真加的十张的界面名与默认值、`BasicGuider.md` 的「少算一半」、`KSamplerAdvanced.md` 的「显示高级输入」、`CFGOverride.md` 的口径）。

固定值与对照：起点 `T2T-built-r3b.json` sha256 `d35d4b59…`；真出图的固定值照 39「固定值一组」；对照产物 `figures-out/coldrun/l7xx/draft39/probe39/`（g1 / g3）、`figures-out/l7-guider/`、`figures-out/l7b/`、`output/Anima/L0_00001_.png`（作者的 `output/Anima/L4_hires_*` 等一律不动）。服务端收尾：比对 `comfy.settings.json` 整份写回 `1cb2b3ba…` 并核；`workflows/` 起点文件删前核 sha256、`L7.json` 已删；`subgraphs/` 蓝图 `68c229a0…` 没动；`output/Anima/L7_*` 产物按文件名删；`input\` 没多东西；队列空；自己起的无头 Chrome 已关、临时目录已删。收尾前把 39 定稿、40 拍完的那份前端 JSON 存到 `figures-out/coldrun/l7xx/baseline/`（不入库，记 sha256），给 41 当对照：`L7-40.json`（五段全接完、前缀终态那版，`app.graph.serialize()`）。四项检查全过再提交。

**Blocked by:** 39

**Status:** pending（等 39 开工；39 定稿后照它改本票再转 ready-for-agent）
- [ ] 39 登记的待补图全拍，`npm run check:site` 的待补图清单里没有 05-01
- [ ] 走真实路径的几张是动作之后的（另存 `L7`、进子图、五次拖到灰点、五次改显示名、面包屑回外面、K采样器 与零件搜放与参数、「显示高级输入」与四个下拉、CFG 覆盖、复制放下、三条顶掉、两个 VAE解码 改接、K采样器 cfg 改 4、分离Sigma 段接线、前缀）
- [ ] 真出图的结果记在 Comments；对照的来历、产物文件名记在 Comments（两张对参照两半 0 差、两段对页尾参照 0 差、切点 9 / 21 对探针 0 差、单段 Base 对 L0 0 差、分离Sigma 对两段 0 差）
- [ ] 服务端收尾和基线一致（起点文件删前 sha256 没变、`L7.json` 已删、作者蓝图 68c229a0… 没动、产物已删、作者的别的产物没动）
- [ ] 四项检查全过；课文按界面事实改的地方记在 Comments（★请作者看）
- [ ] 节点卡、方案 §7.1、README 跟着改

## Comments

**2026-12-09 起草（代理写，跟着 39 / 41 一起）。** 起草时核过、给这一票用的事实在 39 Comments「起草时核过的事」：蓝图实例只有 IMAGE 一个输出口、五个口要在 T2T 这份副本上再露一次（03-04 的五个口只在 L4 / L4_2048 里）；拆开与 K采样器 cfg 1 两张 Base 图逐像素相同、各约 15 s，就是页尾 `l7-basic-guider` 的左右两半（探针 g1 对 `figures-out/l7-guider/` 的两张参照各 0 差）；两段对页尾参照 `l7b-two-stage_00001_` 逐像素相同 22.1 s、切点 9 / 21 两张可复现（探针 g3）、分离Sigma 写法与两段逐像素相同（g3f）、单段 Base = `L0_00001_`。

**2026-12-09 · 跟着作者的决定变了的事实（39 Comments「作者定了三件」）。** 三张参照图都只比不换（基本引导器那段照参照图写 Base cfg 1 / 30 步，K采样器 版是另加的一个 K采样器、不碰实例的 `turbo_mode`；起草时写的「`l7-basic-guider` 真出替换」和「分链提交取耗时」作废）；多出第五段（分离Sigma）的拍图与一次真出图（`L7_split_00001_` 对 `L7_two_00001_` 0 差）、CFG 覆盖 的三个数、第二个 VAE解码 的两次改接、K采样器 cfg 改回 4；全站待补图 5 张 + 39 登记的数（39 估约 120 步、约 125 张图）。
