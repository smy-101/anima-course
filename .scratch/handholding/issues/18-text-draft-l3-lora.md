# 18: 文字稿——03-02 手把手全文（先做后讲）

**What to build:** 把 `src/content/lessons/03-02-l3-lora.md` 整篇重排成先做后讲：动手的部分（从 03-01 存下的 L3 另存为 `L3_lora` 并改回一张图的管线、把两个 LoRA 文件放进 `models\loras\`、在 切换 之后串两个 LoRA加载器（仅模型）、用 `Ctrl+B` 出「都不挂 / 只挂风格 / 只挂角色 / 都挂」四张、用列表扫风格 LoRA 的强度 0.6 / 0.8 / 1.0 并在 Turbo 试稿上再扫一遍、练习用两个列表按位置配对一次出四宫格、写今日基线）写成手把手步骤，步骤图先登记为待补图；「先单独挂再叠加」「LoRA 为什么串在模型线上、为什么不用 加载LoRA」「两个 LoRA 打架怎么办」「训练底模不同可能稀释」这些读到做过之后。起点是学习者 03-01 第 78 步之后 `Ctrl+S` 存下的 L3（03-01 课尾那句「存下来的 L3 留着，下一课在它上面串 LoRA」；17 存的那份 sha256 `8c5cc679…`：布尔值 开、两段采样接着、Positive 模板 A、Negative 官方负向、前缀 `Anima/L3`）。第一次做的操作有三种：按住 `Ctrl` 点选多个节点、`Ctrl+B` 忽略 / 取消忽略、两个控件同时接着列表（02-01 做过一个）。新节点 两个 LoRA加载器（仅模型）、绘制文字覆盖、字符串（后两个 02-01 用过），加上 浮点数、创建列表、图像表格。这一课不是提示词练习课，`promptTrack: false` 不动。作者通读只看顺序、口吻、有没有跳步。图由票 19 拍，冷跑是票 20。

先读：`GLOSSARY.md`、`docs/adr/0002-操作课改手把手.md`（含修订）、`.scratch/handholding/spec.md`（「先做后讲」「粒度」「步骤的写法」「名词表」「固定值」）、`docs/文风.md`（含「手把手课文」）、`03-01-l3-img2img.md`（第 1–4 步从 L1 到 L3 的写法，这一课照抄结构；第 44–45 步两处顶掉、第 47 步拔线、第 50 / 54 步 布尔值、第 53 / 59 步记录本「+ 新实验」、第 35 步「生成扫描」、第 1133 行课尾的 `Ctrl+S`；总结与页尾速查的排法）、`02-01-l2-sweeps.md`（第 18–19 步拖成输入口、第 20–24 步 图像表格 插进 VAE解码 和 保存图像 之间、标签那一段 字符串 → 创建列表 → 绘制文字覆盖 的接法）、`01-02-l1-controllable.md`（第 18–19 步 LoRA加载器 与 切换 的接法；三个 切换 都接 布尔值：开是 Turbo LoRA + 8 / 1，关是 Base + 30 / 4——03-01 之后「关」那一路换成了 Aesthetic）、`00-01-setup.md`（第 11 步放文件进目录、模型文件清单）、现有 2 张图（`src/assets/figures/l3-lora-strength.webp`；`l3-lora-grid` 没有 src）、`scripts/figures/figures.py` 的 `fig_l3b` 后半（LoRA 强度那段：Aesthetic、`STYLE_LORA` 0.6 / 0.8 / 1.0、`@greg rutkowski. ` + 模板 B、负向 E、种子 42、1024²、30 / 4）、`src/content/resources/model-files.md`、`resources/prompt-templates.md` 的模板 B、节点卡 `LoraLoaderModelOnly`、`LoadLoraModel`、`LoraLoader`、`TextOverlay`、票 17 Comments 末尾（学习者的 L3 存成什么样、上面还留着什么）。

要做：

- 段序（问题 2 / 3 作者已定，都按草稿）：导语 → 回到一张图的管线 → 放 LoRA 文件 → 串上两个 LoRA → `Ctrl+B` 四张 → 扫强度（含 Turbo 试稿那一遍，问题 3）→ 练习：一次出四宫格（问题 2）→ 写今日基线 → 总结 → 页尾速查。二级标题用名词短语、≤ 20 字、不与固定区块重名；步骤用四级标题「第 N 步 …」全课连续编号；每步四行（动作、「你会看到：」、「不对的话」按需、图引用）。估约 90 步、约 85 张图（问题 2 选备选 (b) 就少练习那 30 步）。
- 起点与改回一张图的管线（约 9 步）：侧栏「工作流」点 L3 → 标签页右键「另存为」输 `L3_lora`（照 03-01 第 2 步）→ 点 布尔值 关（关就是 Aesthetic、30 / 4；「不对的话」：本来就是关着的就不用点）→ 把 上面 K采样器 的 Latent 连回 VAE解码 的 Latent，顶掉 下面 K采样器 那条（下面 K采样器、Positive E、Negative E 留着不用，一句说明）→ 前缀改成 `Anima/L3_lora` → Positive 粘一句带两个触发词的话（`@greg rutkowski. ` + 角色 LoRA 的触发词 + 模板 B 全文，定稿见固定值）→ Negative 粘负向 E → 看一眼 种子 42、宽高比 1:1、空Latent图像 接着 K采样器 的 Latent图像、降噪 1.00（一次核完，照 03-01 第 16 步）→ `Ctrl+S`。
- 放 LoRA 文件（1 步 + 1 张生成的文件列表图）：把 `anima-greg-rutkowski-style.safetensors`（和准备课下 Turbo LoRA 的是同一个 Hugging Face 仓库）和角色 LoRA 文件放进 `models\loras\`，回画布按 `R`。不做成界面步骤，配一张照 `l3-input-folder` 的办法生成的 `models\loras\` 文件列表图（列四个文件，新放的两个标出来）。介绍 LoRA。
- 串上两个 LoRA（约 7 步）：加 LoRA加载器（仅模型）、LoRA名称 选 greg（介绍这个节点：模型 进、模型 出、LoRA名称、模型强度）→ 模型强度 改成 0.8 → 再加一个，LoRA名称 选角色 LoRA，模型强度 保持 1.00（第二次起一个节点一步）→ 从 切换 的 模型 再拖一条到第一个的 模型（一个输出接两条线，01-02 第 19 步那样；「不对的话」：把 切换 到 K采样器 那条拖没了，按 `Ctrl+Z` 撤销，从圆点重新拖一条）→ 第一个的 模型 连到第二个的 模型（介绍 串联）→ 第二个的 模型 连到 K采样器 的 模型，顶掉 切换 直连那条（「不对的话」：没顶掉，LoRA 等于没挂，出的图和不挂一样）→ 整幅 `l3l-canvas-chain`。紧跟两段说明：为什么串在 切换 之后（Turbo 试稿和 Aesthetic 成品都带着）；为什么用 LoRA加载器（仅模型）不用 加载LoRA（Anima 的 LoRA 只训练了模型那部分，加载LoRA 的 clip 是必填、接了也是白接；加载 LoRA（模型）一个节点挂一串，速查里有）。摆位先按「管模型的 切换 右上方、K采样器 上方的空白处」写，19 定了改方位词（切换 和 K采样器 之间只空 380，放不下两个）。
- `Ctrl+B` 四张（约 15 步）：按住 `Ctrl` 点两个 LoRA加载器（介绍 多选）→ 按 `Ctrl+B`（介绍 忽略：节点不执行，进来的数据原样出去，模型 线等于直通；`Ctrl+M` 是禁用，不透传、下游报错，别用它做对比）→ 点「运行」→ 等 → 都不挂（读图：角色触发词没有 LoRA 时不起作用，这张就是改了提示词的 Aesthetic 成品）→ 点 风格 那个按 `Ctrl+B`（恢复）→ 运行 → 只挂风格（读图：镜头拉远、背景变多、笔触偏油画，脸没变）→ 按住 `Ctrl` 点两个按 `Ctrl+B`（两个一起翻转：风格 忽略、角色 恢复）→ 运行 → 只挂角色（读图：脸换成角色的，背景还是原来的）→ 点 风格 按 `Ctrl+B`（恢复）→ 运行 → 都挂（读图：两个各做各的，叠加在一起；看有没有打架的迹象）→ 记录本「生成扫描」四行（变量 模型 / LoRA（强度），取值四句）。读图段：**先单独挂，再叠加**（原「调参顺序」第一句挪到这里，挂在刚看过的四张上）。
- 扫强度（约 16 步，照 03-01 五档的拆法）：Positive 换回 `@greg rutkowski. ` + 模板 B（去掉角色触发词，才对得上页尾那张）→ 三个 浮点数 0.6 / 0.8 / 1.0 各一步 → 加 创建列表 → 三条线各一步 → 把 创建列表 拖到 风格 LoRA 的 模型强度 上变输入口（介绍 强度阶梯、粗扫 / 细扫；浮点数 只认一位小数，细扫要 0.05 这种步长就直接改 模型强度 的数字框）→ 点 角色 LoRA 按 `Ctrl+B`（只看风格）→ 把 图像表格 连到 保存图像（顶掉 VAE解码 直连那条；图像表格 03-01 留在画布上、接着 VAE解码 的输出，列数 3、单元格 512 也是 03-01 填好的，「你会看到」里核一遍）→ 整幅 `l3l-canvas-sweep` → 运行 → 等 → 三格网格 `l3l-strength-grid`（对页尾 `l3-lora-strength`，顺序 = 列表顺序）→ 读图：三格各什么样、自己定一个强度 → 「生成扫描」三行。Turbo 试稿那一遍（问题 3 作者已定：做，约 5 步）：点 布尔值 开 → 运行 → 等 → 三格 `l3l-turbo-grid`（读图：8 步也带得住风格，试稿时就能看风格，不用提强度）→ 「生成扫描」三行 → 点 布尔值 关。收尾：把 模型强度 上的 创建列表 拔掉（数字框回来）→ 模型强度 填成自己定的值（课文给起点值 0.8）→ 点 角色 LoRA 按 `Ctrl+B` 恢复 → `Ctrl+S`。
- 练习：一次出四宫格（问题 2 作者已定，约 30 步）：开头两三句介绍 按位置配对（02-01 标签那套：两个列表一样长时第一项对第一项），强度 0 等于不挂（起草时核过逐字节相同）；风格 的四个强度 0 / 0.8 / 0 / 0.8、角色 的 0 / 0 / 1.0 / 1.0 各一步 → 创建列表 两个、八条线各一步 → 两个列表分别拖到两个 模型强度 上 → 加 绘制文字覆盖（放 VAE解码 和 图像表格 之间）→ VAE解码 连到它的 图像、它连到 图像表格（顶掉 VAE解码 那条）→ 四个 字符串（`都不挂` `只挂风格` `只挂角色` `都挂`）各一步 → 创建列表 → 四条线 → 拖到 绘制文字覆盖 的 文字 上 → 图像表格 列数改成 2 → 整幅 `l3l-canvas-grid` → 运行 → 等 → 四宫格 `l3-lora-grid`（读图：四格的顺序 = 列表顺序，和 `Ctrl+B` 那四张逐张一样；两张都是 0 的格子就是第 1 张）。
- 开工前先核的事实（从运行中的 ComfyUI 取，像 15 那样；核完记在 Comments）：
  1. `Ctrl+B` 在 Nodes 2.0 下的样子：忽略的节点变暗还是带「忽略」标记，取消忽略后恢复；忽略的 LoRA加载器 模型 原样透传（history 里 K采样器 拿到的模型和不挂一样，产物逐字节相同）；`Ctrl+M` 禁用的样子和报错只记下，不做成步骤。
  2. 按住 `Ctrl` 点选两个节点的手势（10 拍 01-02 时用过 `modifiers`，学习者这边有没有「点一下选中、再按住 Ctrl 点另一个」之外更顺的办法）；点空白处取消选中。
  3. 把 创建列表 拖到 模型强度 上变输入口：数字框没了、多出输入圆点；两个 LoRA加载器 各接一个列表时 19 走前端真出图核四张（起草时走 API 核过，见 Comments）；拔掉之后数字框回来显示原来的值。
  4. 角色 LoRA（问题 1 定了）的触发词写进 Positive 之后，不挂它时那句话对图的影响（「都不挂」那张和 03-01 第 58 步 Aesthetic 成品的差别只在提示词）；同时带两个触发词的一句话定稿，全文写进步骤里能复制。
  5. Turbo 试稿带风格 LoRA（布尔值 开 → Base + Turbo LoRA，8 / 1）0.6 / 0.8 / 1.0 的三格（起草时走 API 核过 0.8 / 1.0 风格带得住、镜头拉远，见 Comments；开工时走前端再核）。
  6. 产物文件名：前缀 `Anima/L3_lora` → `output/Anima/L3_lora_00001_.png` 起，七次运行 `L3_lora_00001_` 到 `L3_lora_00007_`（都不挂、只挂风格、只挂角色、都挂、强度网格、Turbo 网格、四宫格）；实验记录本「生成扫描」的变量 模型 / LoRA（强度）在不在下拉里（`src/lib/lab-log.ts` 有这一列）。
- 名字在第一次用到的那一步介绍（步骤图后面两三句）：LoRA（挂在模型线上的小补丁，风格、角色、概念各一个，几十到一百多 MB，文件放在 `models\loras\`；放文件那一步说）；LoRA加载器（仅模型）（模型 进、模型 出，LoRA名称 选文件，模型强度 是补丁打多重、1.00 是全打；加节点那一步说）；触发词（有的 LoRA 要在提示词里写一个词才起作用，角色 LoRA 都有，作者的页面上写着；Positive 那一步说）；串联（一条模型线上补丁一个接一个打，最后一个的输出接 K采样器；第二条线那一步说）；忽略（`Ctrl+B`：节点不跑、数据原样透传，是做 A/B 最快的办法；按 `Ctrl+B` 那一步说）；风格 LoRA / 角色 LoRA（一个改画风、一个改人；读图那几张说）；按位置配对（两个列表一样长时第一项对第一项，02-01 给网格标标签就是这么对的；练习开头说）；粗扫 / 细扫（先 0.6 / 0.8 / 1.0 大步找范围，再在范围里 0.05 一步找点；拖成输入口那一步说）。原「LoRA 串联」「参数与取值」两段里的原理句（Anima 是拆分模型、只用 LoRA加载器（仅模型）；两个 LoRA 打架怎么办；训练于 Base 的 LoRA 用在 Aesthetic 上可能稀释）分别挪到串接线那一步的说明、读图段和总结的读图几句。课尾「总结」汇成名词表，三列「名字 | 它是什么，起什么作用 | 在哪」，只收这一课碰到的名字。
- 固定值一组。**起点**：03-01 第 78 步之后存下的 L3（17 的 `figures-out/coldrun/l3xx/baseline/L3-built-r2.json`，sha256 `8c5cc679…`），另存为 `L3_lora`；从 L3 带过来只核对不改：宽高比 1:1、1024²、euler / simple、种子 42「固定值」、空Latent图像 接着 K采样器；布尔值 关（Aesthetic、30 / 4）。**风格 LoRA A** = `anima-greg-rutkowski-style.safetensors`，四宫格和都挂那张用 0.8，扫描 0.6 / 0.8 / 1.0（对页尾 `l3-lora-strength`：Aesthetic、`@greg rutkowski. ` + 模板 B、负向 E、30 / 4、种子 42、1024²，`figures.py` 的 `fig_l3b` 后半）；**角色 LoRA B** = `Maya-A1_v1.safetensors`（作者定的；HF `barusun1/anima-base-1-loras` 的 `characters/` 里那个，文件名进 `download_models.py` 的清单，开工时下到 `models/loras/`），强度 1.0，触发词 `maya schoppenboer, black hair, dark green eyes, hair over one eye, bags under eyes, messy hair, black eyeliner` 写进 Positive；**Negative** = 负向 E 全文 `worst quality, low quality, blurry, jpeg artifacts, chromatic aberration`（03-01 给过）；**Positive 两句**：四宫格和 `Ctrl+B` 那四张用「`@greg rutkowski. ` + 角色 LoRA 的触发词 + 模板 B 全文」（18 开工时试出定稿，全文写进步骤），扫强度用「`@greg rutkowski. ` + 模板 B 全文」（模板 B 全文 01-01 给过，这里再给一遍能复制：`An anime illustration of a young woman with long black hair and amber eyes, standing under a cherry tree in full bloom. She wears a white sailor dress with a red ribbon, and petals drift around her in the wind. Warm afternoon sunlight falls on her face, and the background is soft and out of focus.`）；**保存图像 前缀** `Anima/L3_lora`；**图像表格** 四宫格 列数 2、单元格 512，强度网格 列数 3、单元格 512；**练习的八个强度** 风格 0 / 0.8 / 0 / 0.8、角色 0 / 0 / 1.0 / 1.0，四个标签 `都不挂` `只挂风格` `只挂角色` `都挂`；**今日基线** 模型 / LoRA `aesthetic-v1.1 + greg-rutkowski 0.8 + <角色 LoRA> 1.0`（强度按学习者定的写）、euler / simple、cfg 4、steps 30、denoise 1，复盘 一栏写 `Ctrl+B` 四张哪张好、为什么。旧课文「从 Civitai 或 HF 下两个标注兼容 Anima 的 LoRA」「风格 0.8、角色 1.0」改成上面这一组；实验 ID 在记录本那一行里写（02-01 的口径）。
- 对照怎么办（照 03-01 的处理）：`l3-lora-strength` 有 src、是 `figures.py` 走 API 出的（带标签），留页尾作对照；正文里「你会看到」那张是学习者自己出的三格 `l3l-strength-grid`（没标签、顺序 = 列表顺序），19 用前端真出图出参照，和页尾三格逐格缩到 512 比（办法同 16 比两张网格）。`l3-lora-grid` 没有 src，是全站剩下的待补图之一：直接在正文练习那一步引用它（被引用的图不进页尾画廊），caption 改成学习者的说法（两行两列、顺序 = 列表顺序、左上 都不挂），19 用前端真出图把它拍了、`src` 写回；不另登记 id。`l3l-turbo-grid` 没有参照，19 出的就是参照。
- 段与段之间的路径（这一课最可能卡的地方，20 核）：从 L3 改回一张图那三步（布尔值 关、VAE解码 的 Latent 换回 上面 K采样器、Positive / Negative 换句）漏了的样子——布尔值 开着出的是 8 步 Turbo 图、Latent 没换回出的是 30 步精修图（下面 K采样器 的 denoise 0.4）、Negative 没换成官方负向时出的图和页尾不同——各写「不对的话」；`Ctrl+B` 四张那一段学习者可能忘记自己忽略了哪个（「不对的话」：看节点是不是暗着）；扫强度前 Positive 换回不带角色触发词那句、角色 Ctrl+B 掉，漏了的话三格和页尾对不上；练习里两个列表的顺序（风格的四个、角色的四个各按 0 / 0.8 / 0 / 0.8、0 / 0 / 1.0 / 1.0 写）和四个标签的顺序一致，不然格子配错；练习做完两个 模型强度 上的列表要拔掉、数字框填回基线那组值，再写今日基线。
- 保留并挪位：「新增节点」表改成总结里「这一课加的节点」两列（节点 | 值）；「LoRA 串联」字符画删掉，内容拆进步骤；「官方 LoRA」那张四行表挪到页尾速查（验收「知道四个官方 LoRA 各自的用法与推荐强度」对着它），正文总结里一句指过去；「参数与取值」表挪到页尾速查，「调参顺序」那段拆开：第一句「先单独挂，再叠加」挪到 `Ctrl+B` 四张之后的读图段，其余（T3 先粗后细、0.05 细扫）挪到速查并把细扫的做法改成「直接改 模型强度 的数字框」（浮点数 只认一位小数，0.05 步长用 浮点数 做不出来）；「常见问题」加「回到」列，原有四条各加「回到」，加五条：「节点和课文里的图画得不一样」（准备课第 2 步锚点，照 02-01 的写法）、「LoRA名称 的下拉里没有那个文件」（没放进 `models\loras\`、放好没按 `R`）、「挂了 LoRA 出的图没变」（K采样器 的 模型 还接着 切换、没顶掉；角色 LoRA 没写触发词；节点忽略着没恢复）、「按了 `Ctrl+B` 出的图和上一张一样」（两个都忽略着 / 都恢复着，看节点暗不暗）、「四宫格配错了」（两个列表的顺序和标签的顺序不一致）。
- frontmatter：`nodes` 改成这一课真加的：`LoraLoaderModelOnly`（两个）、`PrimitiveFloat`、`CreateList`、`ImageGrid`、`TextOverlay`、`PrimitiveString`；不列 `LoraLoader`、`LoadLoraModel`（只在说明和速查里提到）、`ComfySwitchNode`（L1 的）；`acceptance` 顺序跟新排法重写：「在 切换 之后串了两个 LoRA加载器（仅模型），工作流能跑；能说出为什么用 LoRA加载器（仅模型）不用 加载LoRA」「用 Ctrl+B 出了四张对照并记进实验记录本」「一次运行出了四宫格」（问题 2 选 (b) 时这条删）「对风格 LoRA 做了 0.6 / 0.8 / 1.0 的强度扫描并记入实验记录本，定下一组强度」「知道四个官方 LoRA 各自的用法与推荐强度」；`deliverable` 按问题 2 定（(a) 不动；(b) 改成「四张对照」）；`sources` 加 `barusun1/anima-base-1-loras` 的页面（问题 1 作者已定：Maya）、`verified` 改成核事实那天；导语 ≤ 70 字；`promptTrack: false`、`days`、`tags` 不动。
- 现有图：`l3-lora-strength` 留页尾（caption 加注「API 直出，带标签」）；`l3-lora-grid` 进正文；新图全部登记为待补图，id 用 `l3l-<描述>`（不带步号），整幅三张 `l3l-canvas-chain` / `l3l-canvas-sweep` / `l3l-canvas-grid`，结果七张 `l3l-result-none` / `l3l-result-style` / `l3l-result-char` / `l3l-result-both` / `l3l-strength-grid` / `l3l-turbo-grid` / `l3-lora-grid`（已有 id），caption 写清近景里有什么、标出了什么；`Ctrl+B` 那几张要能看出节点暗着。
- 加粗不给控件名，每段最多一句；H2、H3、H4、H6、S7 照旧。控件名照界面中文原文写（语言包：`LoraLoaderModelOnly` 是「LoRA加载器（仅模型）」，控件 LoRA名称 / 模型 / 模型强度；`LoraLoader` 是「加载LoRA」；`LoadLoraModel` 是「加载 LoRA（模型）」；`Ctrl+B` 的命令叫「忽略/取消忽略选中节点」），英文类名只用于搜索、写成行内代码。

**Blocked by:** 05（顺序表已定；17 已结，`03-01` 全结）

**Status:** done（提交 e3fea4a；2026-12-03 作者通读通过，没有要改的。93 步、97 张待补图。「与票面的出入」里标★请作者看的四处——Ctrl+B 两次单点、四个英文标签、记录本取值一行一个、第 91 步 VAE解码 连回 保存图像——都按课文现状不改；`TextOverlay.md` 节点卡的旧名要不要另开一张票，作者通读时没有定，仍留给作者定。19 转 ready-for-agent、20 等 19，见 Comments「2026-12-03 结票」）

- [x] 结构先做后讲，步骤全课连续编号，每步有动作 / 你会看到 / 图引用（H7 全绿）
- [x] lint 全绿；加粗 ≤ 4 处 / 千字
- [x] 要填的每个值都在正文里：两个 LoRA 文件名、0.8、1.0、0.6 / 0.8 / 1.0、八个强度、四个标签、两句 Positive 全文、负向 E、种子 42、`Anima/L3_lora`、列数 2 / 3、单元格 512
- [x] 开工前核的事实都有结论，记在 Comments
- [x] 新图全部登记为待补图（`npm run check:site` 列出），id 用 `l3l-<描述>`；`l3-lora-grid` 进正文、`l3-lora-strength` 留页尾
- [x] 验收清单顺序跟新排法；`nodes` 与课文一致
- [x] 常见问题每条有「回到」列；加了五条
- [x] 作者通读的反馈写在下面的 Comments 里（2026-12-03 通过，没有要改的，见结票记录）

## Comments

**2026-12-03 起草（代理写，待作者定三个问题）。**

为什么有三个问题：

1. **角色 LoRA 用哪个。** 旧课文说「从 Civitai 或 HF 下两个标注兼容 Anima 的 LoRA，一个风格、一个角色」，没指定文件，固定值就对不上（用户故事 3）。风格那个定官方的 `anima-greg-rutkowski-style`（和 Turbo LoRA 同一个 Hugging Face 仓库，准备课下过；页尾 `l3-lora-strength` 就是它出的；本机 `models/loras/` 里已经有，起草时核过）。官方仓库没有角色 LoRA，角色那个要作者选。
2. **四宫格怎么做。** 旧课文是分支法（四条链各接 绘制文字叠加 进 图像表格，`l3-lora-grid` 那张），验收却写「用 Ctrl+B 做出四张对照，拼成一张图」——`Ctrl+B` 四次出的是四个文件，拼不到一起。02-01 的口径是列表法主线、分支法进练习；这一课多一条路：起草时核出两个列表按位置配对能一次出四格（见下面「起草时核过的事」第 3 条）。
3. **旧课文第 5 步「换成 Aesthetic 整模型重复扫描」怎么对应。** 旧课文默认在 Base 上扫、再换 Aesthetic 看要不要提强度；L1 的结构里 布尔值 开是 Base + Turbo LoRA 8 / 1、关是 Aesthetic 30 / 4，主线已经落在 Aesthetic 上，能换的只有 Turbo 试稿那一遍。

起草时核过的事（2026-12-03，从运行中的 ComfyUI 0.47.1 / 前端 1.59.15 取；服务端走 `/object_info` 与直接 HTTP 提交，探测产物已删）：

- **`/object_info`**：`LoraLoaderModelOnly`（界面「LoRA加载器（仅模型）」）的 LoRA名称 下拉是 `anima-greg-rutkowski-style` / `anima-highres-aesthetic-boost` / `anima-turbo-lora-v0.2` 三个，模型强度 的 step 是 0.01；`LoraLoader`（「加载LoRA」）clip 必填；`LoadLoraModel`（「加载 LoRA（模型）」，LoRA 堆栈）在这版里是 `COMFY_DYNAMICGROUP_V3`，每行选文件、强度、开关——节点卡写的一致，行内开关关掉或强度 0 都跳过；`PrimitiveFloat` 的 step 0.1（16 记过：浮点数 只认一位小数，0.05 步长的细扫做不出来）；`TextOverlay`（绘制文字覆盖）的 字体大小 默认 5.0；`ImageGrid` 列数 默认 4、单元格 256、间距 4（高级输入）。
- **列表接 模型强度**：三个 浮点数 0.6 / 0.8 / 1.0 → 创建列表 → LoRA加载器 的 模型强度，K采样器 按项跑三遍、保存图像 出三张（83 s），三张和单独跑 0.6 / 0.8 / 1.0 各一张（28 s 一张）解 IDAT 逐字节相同。和 02-01 / 03-01 接 降噪 是同一套机制，MODEL 列表也走得通。
- **强度 0 等于不挂**：LoRA加载器 模型强度 0.0 出的那张和不挂 LoRA 逐字节相同。所以四宫格可以用两个列表按位置配对一次出：风格 的强度列表 0 / 0.8 / 0 / 0.8、角色 的 0 / 0 / 1.0 / 1.0（角色暂用 `anima-highres-aesthetic-boost` 顶替），四张分别和不挂 / 只挂风格 0.8 / 只挂角色 1.0 / 都挂 的单张逐字节相同（110 s）。这是问题 2 草稿的根据。
- **读图**（风格 LoRA 0.6 / 0.8 / 1.0，Aesthetic 30 / 4，`@greg rutkowski. ` + 模板 B）：镜头拉远、背景的树和天占得越多、笔触越像油画风的幻想插画，0.6 还像原来那张、1.0 已经是另一张画；脸型没变。三格和页尾 `l3-lora-strength` 一致。`anima-highres-aesthetic-boost` 在 1024² 上几乎看不出差别（官方说明也是「美学提升较弱、看提示词」），所以它当不了「角色 B」。
- **Turbo 试稿带风格 LoRA**（Base + Turbo LoRA 1.0，8 / 1）：0.8 / 1.0 风格都带得住，镜头拉远、背景变多，和 Aesthetic 上 0.8 / 1.0 的样子相近（5 s 一张）。问题 3 建议做的根据。
- **语言包**（前端 `nodeDefs-*.js`）：`LoraLoaderModelOnly`「LoRA加载器（仅模型）」（LoRA名称 / 模型 / 模型强度），`LoraLoader`「加载LoRA」，`LoadLoraModel`「加载 LoRA（模型）」；`Ctrl+B` 的命令标签是「忽略/取消忽略选中节点」。
- **学习者的 L3**（`L3-built-r2.json`）：33 个节点、38 条线；布尔值 开；模型 切换 的「为真时」是 Turbo LoRA 加载器、「为假时」是 Aesthetic UNet加载器，步数 / cfg 两个 切换 跟着 布尔值（8 / 1 对 30 / 4）；上面 K采样器 → 下面 K采样器 → VAE解码 → 保存图像（前缀 `Anima/L3`）；图像表格 接着 VAE解码 的输出、没通到 保存图像（列数 3、单元格 512 已填）；五个 浮点数 → 创建列表 没连出去；加载图像 → 缩放图像（像素）→ VAE编码 那串留着、K采样器 的 Latent图像 接的是 空Latent图像。切换（x 1148）和 K采样器（x 1529）之间只空 380，放不下两个 LoRA加载器，摆位留给 19。
- **实验记录本**有 模型 / LoRA（强度）变量列（`src/lib/lab-log.ts`），「生成扫描」能扫它。
- **角色 LoRA 候选**（给问题 1 用，都核过 HF 上的文件和元数据）：`barusun1/anima-base-1-loras` 的 `characters/`（Coco / Belle / Erma / Jewel / Maya / Mymy / Pomni 等，各带 `.json` 里写了 activation text、92 MB、许可是 circlestone-labs 非商用，和 Anima 一样；`Maya-A1_v1` 的 activation text 是 `maya schoppenboer, black hair, dark green eyes, hair over one eye, bags under eyes, messy hair, black eyeliner`，`Erma-A1_v1` 是 `erma, very long black hair, black sclera, white eyes, hair over one eye`，都是 1girl 的角色）；`BackGwa/Character-LoRA-Anima`（触发词 `backgwa`，1boy，和课文的 1girl 提示词打架，不建议）；`AdwolfCzar/sophie_v1`（原创角色，但 HF 上是 gated、要手动批准，脚本拉不了）。这些多是动画 / 游戏里的 IP 角色，要不要用、用哪个，是作者的定夺；Civitai 上 Base Model 标 Anima 的 LoRA 有四万多个，作者自己挑也行，只是下载要登录、19 / 20 得靠作者把文件放进 `models\loras\`。

大纲（估约 90 步，按粒度规则拆的，写的时候以界面为准增减；问题 2 选 (b) 去掉第 7 段、问题 3 选不做去掉第 6 段末尾那 5 步）：

1. **回到一张图的管线**（9 步）：打开 L3 → 另存为 `L3_lora` → 布尔值 关 → 上面 K采样器 的 Latent 连回 VAE解码 的 Latent（顶掉 下面 K采样器 那条）→ 前缀 `Anima/L3_lora` → Positive 粘带两个触发词的那句（介绍 触发词）→ Negative 粘负向 E → 看一眼 种子 42、1:1、空Latent图像 接着、降噪 1.00 → `Ctrl+S`。
2. **放 LoRA 文件**（1 步 + 1 张生成的列表图）：两个文件放进 `models\loras\`，按 `R`（介绍 LoRA）。
3. **串上两个 LoRA**（7 步）：加 LoRA加载器（仅模型）选 greg（介绍）→ 模型强度 0.8 → 再加一个选角色 LoRA → 切换 的 模型 再拖一条到 第一个（一个输出接两条线）→ 第一个 → 第二个（介绍 串联）→ 第二个 → K采样器 的 模型（顶掉 切换 直连那条；「不对的话」没顶掉）→ 整幅 `l3l-canvas-chain`；两段说明（串在 切换 之后；为什么不用 加载LoRA）。
4. **`Ctrl+B` 四张**（15 步）：Ctrl 点选两个（介绍 多选）→ `Ctrl+B`（介绍 忽略；`Ctrl+M` 别用）→ 运行 → 等 → 都不挂 → 点 风格 `Ctrl+B` → 运行 → 等 → 只挂风格 → Ctrl 点两个 `Ctrl+B` → 运行 → 等 → 只挂角色 → 点 风格 `Ctrl+B` → 运行 → 等 → 都挂 → 「生成扫描」四行；读图段「先单独挂，再叠加」。
5. **扫强度**（16 步）：Positive 换回 `@greg rutkowski. ` + 模板 B → 三个 浮点数 → 创建列表 → 三条线 → 拖到 风格 的 模型强度 上（介绍 粗扫 / 细扫）→ 角色 `Ctrl+B` → 图像表格 连到 保存图像（顶掉直连）→ 整幅 `l3l-canvas-sweep` → 运行 → 等 → 三格 `l3l-strength-grid` → 读图 → 「生成扫描」三行。
6. **Turbo 试稿再扫一遍**（问题 3，5 步）：布尔值 开 → 运行 → 等 → 三格 `l3l-turbo-grid`（读图）→ 「生成扫描」三行 → 布尔值 关；收尾 5 步：拔掉两个列表、模型强度 填自己定的值（起点 0.8）、角色 `Ctrl+B` 恢复、`Ctrl+S`。
7. **练习：一次出四宫格**（问题 2 草稿，约 30 步）：介绍 按位置配对、强度 0 等于不挂 → 八个 浮点数 → 两个 创建列表、八条线 → 拖到两个 模型强度 上 → 加 绘制文字覆盖、两条线（VAE解码 → 它 → 图像表格，顶掉）→ 四个 字符串 → 创建列表 → 四条线 → 拖到 文字 上 → 列数 2 → 整幅 `l3l-canvas-grid` → 运行 → 等 → `l3-lora-grid`（读图）。
8. **写今日基线**（1 步）：「+ 今日基线」从最后一行预填，改成基线那组值，复盘 写 `Ctrl+B` 四张哪张好。
9. **总结**：一段话说做了什么（串 LoRA、`Ctrl+B` 对照、扫强度、四宫格）；名词表；「这一课加的节点」表；读图几句（先单独挂再叠加、打架怎么办、训练底模不同可能稀释、角色 LoRA 把整张图带偏）；一句指向速查里的官方 LoRA 表。
10. **页尾速查**：参数与取值表；官方 LoRA 表；调参顺序（T3 先粗后细、细扫直接改 模型强度）；常见问题 + 「回到」列。

原「请作者定的三件事」：

1. **角色 LoRA 用哪个。** 草稿：用 HF 上能脚本下载的——`barusun1/anima-base-1-loras` 的 `characters/Maya-A1_v1`（activation text `maya schoppenboer, black hair, dark green eyes, hair over one eye, bags under eyes, messy hair, black eyeliner`，92 MB，非商用许可同 Anima），文件名进 `download_models.py` 的清单，课文给 HF 链接，学习者不用 Civitai 账号，19 / 20 自己拉；风格 LoRA 定官方的 `anima-greg-rutkowski-style`。备选：(b) 作者在 Civitai 上自己挑一个 Base Model 标 Anima 的角色 LoRA（四万多个，IP 角色或原创都行），下载后放进 `models\loras\`、文件名和触发词告诉代理，课文给 Civitai 链接；(c) 不用角色 LoRA，B 换成官方的 `anima-highres-aesthetic-boost`——不用另下文件，但它在 1024² 上几乎看不出差别，「只挂 B 看它做了什么」教不出来，不建议。接受草稿，还是 (b)？
2. **四宫格怎么做。** 草稿 (a)：都做——`Ctrl+B` 四次运行是主线（学忽略，每张都是一张成品，记录本四行），练习里用两个列表按位置配对一次出四宫格（强度 0 = 不挂，核过逐字节相同；约 30 步，`l3-lora-grid` 就是它），deliverable 不动。备选 (b)：只做 `Ctrl+B` 四次，四宫格由 19 用配对法出、当页尾对照，deliverable 和验收改成「四张对照」，课少 30 步；(c) 分支法（旧课文的做法，四条链各接一个 绘制文字覆盖，约 40 步，02-01 已把分支法归到练习，不建议）。接受草稿？
3. **Turbo 试稿那一遍做不做。** 草稿：做——扫完 Aesthetic 的三格，列表还接着，布尔值 开 再运行一次出三格 `l3l-turbo-grid`（读图：8 步也带得住风格、不用提强度；试稿时就能看风格），记录本三行，约 5 步、一张待补图。备选：不做，总结里一句话带过。接受草稿？

**2026-12-03 作者定了三件（都按草稿）：**

1. **角色 LoRA 用 `Maya-A1_v1`**（HF `barusun1/anima-base-1-loras` 的 `characters/`，1girl 的角色，activation text `maya schoppenboer, black hair, dark green eyes, hair over one eye, bags under eyes, messy hair, black eyeliner`，92 MB，非商用许可同 Anima）。文件名进 `download_models.py` 的清单，18 开工时下到本机 `models/loras/` 核事实；课文给 HF 链接，学习者不用 Civitai 账号，19 / 20 自己拉。风格 LoRA 仍是官方的 `anima-greg-rutkowski-style`。
2. **四宫格都做**：`Ctrl+B` 四次运行是主线（学忽略，每张一张成品，记录本四行）；练习里两个列表按位置配对一次出四宫格（强度 0 = 不挂，起草时核过逐字节相同；约 30 步，`l3-lora-grid` 就是它，进正文）。`deliverable` 与验收「一次运行出了四宫格」不动。
3. **Turbo 试稿那一遍做**：扫完 Aesthetic 的三格、列表还接着，布尔值 开 再运行一次出三格 `l3l-turbo-grid`（读图：8 步也带得住风格、试稿时就能看风格，不用提强度），记录本三行，约 5 步、一张待补图。

18 转 ready-for-agent，19、20 等各自的前置票。

**顺手记下（旧课文和票面对不上的地方，不通读时不必定）：**

- 新工作流名和前缀用 `L3_lora` / `Anima/L3_lora`（照 02-01 练习的 `L2_label`），03-01 的 L3 不动。
- 两段采样时 下面 K采样器 的 模型 直接来自 Aesthetic UNet加载器，不经过 切换，也就不经过这一课串的 LoRA；这一课不用两段，03-03 收子图时再统一接法。
- 「调参顺序」里的「0.05 步长细扫」用 浮点数 做不出来（只认一位小数），改成直接改 模型强度 的数字框（step 0.01）。
- `l3-lora-grid` 是全站剩下的待补图之一（`check:site` 清单里），这一课把它拍了。
- 节点卡 `LoadLoraModel.md` 说「strength = 0 都会跳过」是对堆栈节点的行内开关说的；单个 LoRA加载器 强度 0 是打了 0 倍的补丁，结果逐字节相同，课文说「强度 0 等于不挂」可以用。

留给 19（截图）核的界面事实：

- `Ctrl+B` 之后 LoRA加载器 的样子（变暗 / 标记），取消忽略后恢复；两个都忽略、只忽略一个各一张。`Ctrl+M` 禁用的样子只记。
- 按住 `Ctrl` 点选两个节点的拍法（10 的 `modifiers`）；选中两个的样子。
- 两个 LoRA加载器 的摆位（切换 和 K采样器 之间放不下；K采样器 上方或 VAE解码 右边的空白），课文里的方位词照它改。
- 把 创建列表 拖到 模型强度 上：数字框没了、多出输入圆点；两个各接一个列表；拔掉之后数字框回来显示 0.8 / 1.0。
- 第 4 步 VAE解码 的 Latent 换回 上面 K采样器 的拍法（顶掉 下面 K采样器 那条，照 03-01 `replaceLinkShot`）。
- 七张真出图的参照：`l3l-result-none` / `-style` / `-char` / `-both`（四张单图，`Ctrl+B` 走前端做不了截图脚本之外的忽略状态，19 用 `mode: 4` 摆状态后真出图）、`l3l-strength-grid`（三格 1544 × 512）、`l3l-turbo-grid`、`l3-lora-grid`（两行两列 1032 × 1032 左右，带标签）；四张单图和 `l3-lora-grid` 四格逐格缩到 512 比。
- `models\loras\` 文件列表图（照 `l3-input-folder` 的办法生成，列四个文件、新放的两个标出来）。
- 实验记录本：`Ctrl+B` 四行（生成扫描）、强度三行、Turbo 三行、基线一张，逐张累积（照 `labL3`）。

留给 20（冷跑）核的：

- 从 L3 另存 `L3_lora` 之后 `L3.json` 没被改；七张产物与 19 的参照逐字节相同。
- 改回一张图的三步漏了的样子（布尔值 开、Latent 没换回、Negative 没换）各出什么，核「不对的话」。
- `Ctrl+B` 四次 history 里 K采样器 拿到的模型：都不挂 = Aesthetic 原样；只挂风格 = Aesthetic + greg 0.8；只挂角色 = Aesthetic + 角色 1.0；都挂 = 两个都挂（顺着连线解，像 17 那样）。
- 练习那次 history 里两个 LoRA加载器 各跑四遍、强度顺序 = 列表顺序，K采样器 四次的模型和 `Ctrl+B` 四张对应。
- 整课跑完存下的 `L3_lora`（练习之后、写今日基线之前 `Ctrl+S` 那版）存到 `figures-out/coldrun/l3lxx/baseline/`，给 03-03。

**2026-12-03 · 开工前核的事实（代理，从运行中的 ComfyUI 0.47.1 / 前端 1.59.15 取；服务端走直接 HTTP，界面走无头 Chrome 在页面里加节点、`convertWidgetToInput`、`graphToPrompt`；细节在 comfyui 技能 §6 第 33 条）。**

1. **`Ctrl+B` 的样子和规则**：忽略的节点暗了一半（opacity 0.5），标题栏右边多出一个英文角标 Bypassed（写死在前端里，语言包没翻；`Ctrl+M` 的角标是 Muted）。忽略的 LoRA加载器 模型 原样透传：`graphToPrompt` 里没有它，K采样器 的 模型 直接是 切换 的输出。规则实测：选中的节点里只要有一个没忽略，`Ctrl+B` 就把选中的**全部忽略**；全都忽略着才全部恢复；混合状态不论第一个选的是谁都是全部忽略。票面「按住 Ctrl 点两个按 Ctrl+B，两个一起翻转」那一步不成立，课文改成两个节点一个一个点（第 22、23 步）。没选中节点时什么也不发生。`Ctrl+M` 禁用的样子只记，不做成步骤。
2. **按住 Ctrl 点选**：选中的节点白边 + 外围虚线框，右侧面板写「选中了 2 个节点」。这版的选中状态在 `app.canvas.selected_nodes` / `selectedItems`，没有 `selectedNodes`。
3. **列表接 模型强度**：数字框没了、多出输入圆点，prompt 里 `strength_model` 指向列表；拔掉之后数字框回来显示原来的值（0.80），prompt 里回到 0.8。两个 LoRA加载器 各接一个列表、绘制文字覆盖 的 文字 接列表都出得了图。真拖（CDP）和两个列表的截图留给 19。
4. **Positive 定稿与「都不挂」那张**：定稿是 `@greg rutkowski. maya schoppenboer, black hair, dark green eyes, hair over one eye, bags under eyes, messy hair, black eyeliner. ` + 模板 B 全文（触发词和模板之间用句号加空格）。不挂 LoRA 时人名那部分不起作用，但触发词后半段的描写（hair over one eye、messy hair、black eyeliner）是普通标签，模型照着画了，所以「都不挂」那张头发已经盖住一只眼；脸还是 Aesthetic 自己的画法。读图按这个写（第 18 步）。另核出：只挂角色 1.0 时整张图的画法也换成了平涂粗线的动画风（LoRA 训练集的画法），都挂 = Maya 的脸 + 风格的光和背景、没有打架；触发词的 dark green eyes 对模板 B 的 amber eyes 出的是棕色眼（进了常见问题）。
5. **Turbo 试稿带风格 LoRA**：布尔值 开（Base + Turbo LoRA 1.0、8 / 1）时 greg 0.6 / 0.8 / 1.0 三格镜头同样越拉越远、背景越多，三格 13 s；画面更亮更平、头发带紫灰（Turbo 味）。读图按这个写。
6. **产物文件名与记录本**：前缀 `Anima/L3_lora` → `output/Anima/L3_lora_00001_.png` 起七张（四张单图、强度网格、Turbo 网格、四宫格）；实验记录本的 模型 / LoRA（强度） 是变量列，「生成扫描」能扫它。另核出：**取值按换行或逗号拆**，这一列的值里不能有逗号，课文让一行一个、值里不写逗号（`aesthetic-v1.1 + greg 0.8 + maya 1.0` 这种写法）。
7. **顺带核出的三件**：绘制文字覆盖 的字体没有汉字，标签写中文出来是方框，四个标签改成 `none` / `style 0.8` / `char 1.0` / `style 0.8 + char 1.0`（★改了票面的四个标签）；四宫格是 1028 × 1028（列数 2 × 512 + 间距 4），不是 1032；Maya-A1_v1.safetensors 91,875,328 字节（HF 显示 87.6 MB），已进 `download_models.py` 清单、下到本机 `models/loras/`，LoRA名称 下拉里它排第一（大写在前），新加的 LoRA加载器 带着上次用过的控件值，课文不写「默认是哪个」。
8. **摆位**：学习者的 L3 里 切换（x 1148–1418）和 K采样器（x 1530–1850）之间只空 111 像素，Nodes 2.0 的 LoRA加载器 画出来 270 × 120，放不下两个；VAE解码 右边到 图像表格 之间（x 2150–2770）整片空白，课文把两个 LoRA加载器 写在「VAE解码 右边」上下排，扫强度和练习的 浮点数、创建列表 写在它们下面和 图像表格 下面（★方位词和票面不同，19 按界面定稿后改）。
9. **配对 = 单张（Maya 版）**：两个列表按位置配对出的四张和不挂 / 只风格 0.8 / 只角色 1.0 / 都挂 的单张解 IDAT 逐字节相同；强度 0 等于不挂、列表 = 单跑三张也都相同（起草时用 highres 顶替核过，这次换成 Maya 重核）。

**2026-12-03 · 文字稿（代理写，提交 e3fea4a，待作者通读）。**

93 步（估 90）、97 张待补图（估 85）、页尾只留 `l3-lora-strength` 一张现有图（caption 加注「API 直出，带标签」）；`l3-lora-grid` 进正文第 87 步，caption 改成学习者的说法。加粗 2 处 / 11398 字（0.18 / 千字）；导语 62 字。段序照作者定的：回到一张图的管线（8 步）→ 放 LoRA 文件（一段 + 生成的列表图）→ 串上两个 LoRA（6 步 + 整幅）→ Ctrl+B 四张（15 步）→ 扫强度（14 步）→ 换 Turbo 试稿再扫一遍（5 步 + 收尾 3 步）→ 一次出四宫格（40 步，含收尾 3 步）→ 写今日基线（1 步）→ 总结 → 页尾速查（参数与取值、官方 LoRA、调参顺序、常见问题 25 条带「回到」列）。四项检查全过（build 0、check:site 0 待补图清单里 03-02 97 张、astro check 0 errors 0 warnings、npm test 60 pass）。

与票面的出入（★请作者看）：

1. ★ **`Ctrl+B` 那四张的按法**：票面「按住 Ctrl 点两个按 Ctrl+B（两个一起翻转）」改成第 22 步点 风格 忽略、第 23 步点 角色 恢复，两次单点；多选只在第一次「两个都忽略」时用（第 15、16 步）。忽略的样子写成「暗了一半、标题右边多出一个 Bypassed 角标」（角标是英文）。
2. ★ **四个标签**：`都不挂` `只挂风格` `只挂角色` `都挂` 改成 `none` / `style 0.8` / `char 1.0` / `style 0.8 + char 1.0`（绘制文字覆盖 不认汉字）。`l3-lora-grid` 的 caption 和 deliverable 的说法不变（deliverable 里仍写中文四种）。
3. ★ **实验记录本的取值**：模型 / LoRA（强度） 一列的值一行一个、不写逗号（记录本按逗号拆），四张那四行是 `aesthetic-v1.1` / `aesthetic-v1.1 + greg 0.8` / `aesthetic-v1.1 + maya 1.0` / `aesthetic-v1.1 + greg 0.8 + maya 1.0`，Turbo 那三行是 `base-v1.0 + turbo-lora 1.0 + greg 0.x`，四宫格那四行同第 29 步。
4. **摆位**：LoRA加载器 写在「VAE解码 右边」上下排，不是「切换 右上方、K采样器 上方」（中间只有 111 像素）。练习里的 浮点数、创建列表、绘制文字覆盖、字符串 的方位词是草稿，19 拍完按界面改。
5. **步数与图**：93 步比估的 90 多 3 步，97 张比估的 85 多 12 张（练习里每条线一步、四次 Ctrl+B 单点各一张近景、第 91 步 VAE解码 连回 保存图像）。多出来的一步是第 91 步「把 VAE解码 连回 保存图像」：票面只说练习做完拔掉两个列表，课文多做了这一步，让存下的 L3_lora 下次运行出的是单张而不是 图像表格 的宽图（03-01 第 45 步的做法）；要不要留着请作者看。
6. **frontmatter**：`acceptance` 按新排法重写，比票面多一条「换 Turbo 试稿把同一组强度再扫了一遍，看到 8 步也带得住风格 LoRA」；`deliverable` 票面说不动，课末尾加了「保存前缀 Anima/L3_lora」；`sources` 加了 `barusun1/anima-base-1-loras`（badge 社区）。`nodes` 照票面：LoraLoaderModelOnly、PrimitiveFloat、CreateList、ImageGrid、TextOverlay、PrimitiveString。
7. **读图按真出图改了票面的两处说法**：票面「都不挂那张就是改了提示词的 Aesthetic 成品」改成「人名不起作用、描写标签照常生效，所以头发已经盖住一只眼」；票面「只挂角色：脸换成角色的，背景还是原来的」补上「整张图的画法也换成平涂粗线的动画风」。另有眼色冲突一条进了常见问题和读图几句。
8. **顺带改的**：`resources/model-files.md` 加了 Maya 一行和来源（badge 社区）；`download_models.py` 加了 Maya（和 e3fea4a 同一提交）。节点卡没动（`TextOverlay.md` 的 name_zh 仍是旧名 绘制文本叠加，和 12 留给作者的那条是同一件）。
9. **第 8 步「不对的话」**：L3 里五个 浮点数 → 创建列表 没有连出去（17 记过），所以 降噪 本来就是数字框，那一步的「不对的话」写的是种子固定值，不是票面预设的「拔掉 降噪 上的列表」。

评审：没有起子代理做两轴评审（和 13 / 14 / 17 一样），自己按 Standards / Spec 过了一遍 e3fea4a 的 diff。Standards（AGENTS.md 的收尾步骤与约定、`docs/文风.md` 的手把手课文一节、`GLOSSARY.md`）：硬规则由 `check:site` 强制、全过；软规则——「不对的话」一句现象一句改法（第 16 步那组两条各是现象 + 改法，和 03-01 第 1 步同式）、控件名照界面原文（Bypassed 角标、模型强度、LoRA名称、选中了 2 个节点）、每课自足（提到 01-01 和图生图那一课只说来源，不写「见上一课」）、H2 都是名词短语且 ≤ 20 字。Spec（本票面）：「要做」的每一段在课文里有着落，偏差列在上面「与票面的出入」里，没有票面之外的行为（第 91 步是唯一新增的步骤，★已列）。

留给 19（截图）的：

- 票面「留给 19」的那些之外，新加的：Ctrl+B 后的近景要能看出 Bypassed 角标（英文）和暗了一半；第 15 步多选的两个节点白边 + 右侧面板「选中了 2 个节点」；`l3l-unplug-strength` / `l3l-g-unplug` 两幅拼（拖动中弹搜索框 / Esc 后数字框回来 0.80）；`l3l-lab-log-turbo` 是「由此扫描」出的三行、steps 8 / cfg 1；四宫格 `l3-lora-grid` 的四个标签是英文（`none` 等），1028 × 1028。
- 摆位按第 8 条事实：LoRA加载器 在 VAE解码 右边上下排，扫强度的 浮点数 在它们下面、创建列表 在 浮点数 右边；练习里风格那列 浮点数 接在扫强度那列下面、角色那列在 图像表格 下面、绘制文字覆盖 在 LoRA加载器 右边 图像表格 左边、字符串 在角色那列下面。放不下就改方位词，记在本票 Comments。
- 第 91 步 VAE解码 连回 保存图像 的拍法照 03-01 的 `l3-back-t2t-save`。
- 新加的 LoRA加载器 的 LoRA名称 默认值别拍进「刚加上」那张的 caption（带着上次用过的值）。

**2026-12-03 结票：作者通读通过，没有要改的。**

- **判定**：作者通读了 e3fea4a 的文字稿（只看顺序、口吻、有没有跳步），回复「通过」；段序、93 步的拆法、口吻都不动。留给 19 核的界面事实与留给 20 冷跑核的事照上面两份清单走，不在本票定。
- **「与票面的出入」里标★请作者看的四处**，都按课文现状不改：
  - 第 1 条（`Ctrl+B` 那四张：多选只在第 15、16 步「两个都忽略」时用一次，之后第 19 / 22 / 23 / 26 步都是单点；忽略的样子是暗了一半、标题右边多出一个 Bypassed 角标）不改。
  - 第 2 条（四个标签 `none` / `style 0.8` / `char 1.0` / `style 0.8 + char 1.0`，绘制文字覆盖 不认汉字）不改；`l3-lora-grid` 的 caption 和 deliverable 仍写中文四种。
  - 第 3 条（记录本 模型 / LoRA（强度） 一列的值一行一个、不写逗号）不改。
  - 第 5 条里夹带的（第 91 步「VAE解码 连回 保存图像」，票面没有、课文多做的，让存下的 L3_lora 下次运行出单张而不是 图像表格 的宽图）留着。
- 没有标★的第 4 / 6 / 7 / 8 / 9 条（摆位 VAE解码 右边、frontmatter 的 acceptance / deliverable / sources、读图两处说法、model-files 加 Maya、第 8 步「不对的话」写种子固定值）照课文现状，19 按它拍。
- 第 8 条里顺带记的节点卡那件（`TextOverlay.md` 的 name_zh 仍是旧名 绘制文本叠加，和 12 留给作者的四张是同一件）作者通读时没有定要不要另开一张票，仍留给作者定；本票和 19、20 都不改节点卡。
- **结票没有动课文和图**，只改了 tracker 文档（本文件、19、05、spec 的状态行，另在 19 Comments 记了「跟着 18 变了的事实」）；四项检查沿用 e3fea4a 时的结果（全过），没有重跑，只在现成的 `dist` 上跑了一遍 `check-site.mjs`：03-02 的 97 张待补图在清单里，退出码 0。
