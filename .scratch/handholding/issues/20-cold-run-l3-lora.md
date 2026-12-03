# 20: 冷跑——03-02 并修订到零（机器冷跑结票，作者冷跑并入统一冷跑）

**What to build:** 机器从打开 Comfy Desktop 起、只看着站点把 `03-02` 的步骤做一遍（起点是 17 存下的 L3；不重做前几课；两个 LoRA 文件由脚本放到 `models/loras/`，学习者那一步没有界面），凡是停下来找东西、翻别页、猜按钮、做的和「你会看到」不一样的地方都记下来；代理按记录修订文字、图，再冷跑，直到一次完整冷跑零记录，并且照做出来的七张结果图与课文里的参照一致。按 2026-12-01 定的口径（05 Comments「2026-12-01 · 11 结票」），本票以机器冷跑结票，Status 标「待统一冷跑」；作者不逐课冷跑，只有作者 Desktop 上才看得到的事写进「留给统一冷跑的」，由终票带过去。这一课的冷跑顺带定 18 / 19 留下的事。

先读：`GLOSSARY.md`（冷跑）、`.scratch/handholding/spec.md`、票 04、08、11、14、17 的记录与结票记录（记录格式；机器冷跑的办法在 `figures-out/coldrun/`，不入库：`driver.mjs`、`l111/driver11.mjs`、`l2xx/driver14.mjs`、`l3xx/driver17.mjs`、`resolve14.mjs`、`compare14.mjs`、`l3xx/tools/compare-grids.mjs`、`l111/scripts/` 与 `l3xx/scripts/`——`prepare11.sh`、`restore11.sh`、`prepare17.sh`、`restore17.sh`、`round14.sh`）、`docs/adr/0002-操作课改手把手.md`、票 18 / 19 的「留给 20 核的」、05 Comments「2026-12-01 · 11 结票」（口径与串成链）、`figures-out/coldrun/l3probe/probe18.py`（API 侧的参照图和不挂 / 单挂的比法）。

要做：

- 前提：机器冷跑的状态照 11 / 14 / 17——全新配置目录，服务端设置写成「做过 00-01 到 03-01 的学习者」的样子（`Comfy.TutorialCompleted` 真、Nodes 2.0 开、右侧面板开、其余默认，照 17 的 `settings-learner.json`）；**`workflows/` 里放的起点是 17 存下的 `figures-out/coldrun/l3xx/baseline/L3-built-r2.json`**（sha256 `8c5cc679…`，开跑前核），放进服务端当 `L3.json`——学习者 03-01 课尾 `Ctrl+S` 存下的那版，03-02 第 1 步打开它、第 2 步另存为 `L3_lora`。**LoRA 文件**：学习者是把两个文件放进 `models\loras\` 再按 `R`，这一步没有界面，脚本照做——`prepare20.sh` 核 `models/loras/` 里有 `anima-greg-rutkowski-style.safetensors`（本来就在）和角色 LoRA（问题 1 定的：HF 的用 `download_models.py` 拉，Civitai 的由作者放好），记下大小和 sha256；`output/Anima/` 里先没有 `L3_lora_*`（有就先记下、挪开）。不动模型文件；`comfy.settings.json` 开跑前存基线、跑完整份写回并核 sha256（照 17 的脚本，注意 08 记的 `set -e` 下 `ls` 那个坑，用 `find`）。跑完删 `L3.json`、`L3_lora.json` 和产物（`output/Anima/L3_lora_*`）。
- 记录格式：`步骤号 | 卡在哪 | 当时以为该怎么做 | 建议改成什么`，追加在本票 Comments 里，一次冷跑一个日期小节；第 1 轮照 11 / 14 / 17 的办法交互式走、记完再改，后面脚本重放到一次到底。
- 修订：文字、图引用由代理改；要重拍的图按票 19 的办法；每轮改完重跑四项收尾。
- 通过标准：一次完整冷跑零记录（每步「你会看到」都核，照 11 的办法记核对项数），且照做出来的七张结果图与参照解 PNG 比通道字节相同（都不挂、只挂风格、只挂角色、都挂四张单图、强度网格、Turbo 网格对 19 出的参照；四宫格 `l3-lora-grid` 对 19 出的那张——问题 2 选 (b) 时四宫格不跑、只核六张）。另核五件：从 L3 另存 `L3_lora` 之后 `L3.json` 没被改（sha256 与开跑前一致）；`Ctrl+B` 四次 history 里 K采样器 拿到的模型顺着连线解出来各是什么（都不挂 = Aesthetic 原样透传，只挂风格 = Aesthetic + greg 0.8，只挂角色 = Aesthetic + 角色 1.0，都挂 = 两个都挂；`resolve14.mjs` 那样顺着连线解，忽略的节点 `mode` 4 要当成直通）；强度网格那次 保存图像 只收到 1 张网格、三个强度的顺序 = 列表顺序；Turbo 那次 K采样器 的 steps 8、cfg 1、模型是 Base + Turbo LoRA 1.0 + greg；练习那次两个 LoRA加载器 各跑四遍、强度顺序 = 列表顺序，K采样器 四次拿到的模型和 `Ctrl+B` 四张对应。
- 这一段最可能卡的地方：开头改回一张图的三步（布尔值 关、VAE解码 的 Latent 换回 上面 K采样器、Positive / Negative 换句）学习者会不会漏——漏了的样子（8 步 Turbo 图、30 步精修图、负向不同的成品）课文有没有「不对的话」；`Ctrl+B` 那一段会不会忘了自己忽略了哪个；扫强度前 Positive 换回不带角色触发词那句、角色 忽略掉，漏了三格和页尾对不上；练习里两个列表的顺序和四个标签的顺序一致不一致。核了记下来。
- 这台机器复现不了的事：「把 LoRA 文件放进 `models\loras\`」是脚本做的，不是真在文件管理器里操作，学习者从 HF / Civitai 下载、找到 `loras` 文件夹、复制后下拉不刷新这类事只有统一冷跑看得到，写进「留给统一冷跑的」；`Ctrl+B` 在真键盘上的手感、节点暗不暗看得不看得清，也只有作者看得到。
- 结票口径（2026-12-01 定）：机器冷跑达到通过标准就结票，Status 写「done（…；待统一冷跑）」；结票前把只有作者 Desktop 上才看得到的事（窗口宽度相关的记录、浮层在不在、下载那一步、忽略的节点在真屏幕上好不好认）写进下面「留给统一冷跑的」小节。机器冷跑不算「够不够手把手」的最终判定，那个在统一冷跑。
- 收场前把这一课存下的 `L3_lora`（练习之后、写今日基线之前 `Ctrl+S` 那版，18 定稿的基线）存到 `figures-out/coldrun/l3lxx/baseline/L3_lora-built-rN.json`（不入库，记 sha256），和 19 的 `L3_lora-19.json` 比过、不一样的地方记下来，给 03-03 用（它从 L1 收子图，05 顺序表第 9 行；要不要从这张起、到时定）。

**Blocked by:** 19

**Status:** ready-for-agent（2026-12-03 起草；18 的三个问题作者同日定了、都按草稿——七张都跑、角色 LoRA 由 `prepare20.sh` 用 `download_models.py` 拉；18 已于同日结票，19 已于同日实现完毕、待本票冷跑。**19 改了步号**：课文多了一步「第 86 步 把 Positive 换回带两个触发词的那句」，原第 86–93 步顺延成第 87–94 步，票面里的「第 91 步」是现在的第 92 步；起点仍是 `L3-built-r2.json`，对照用 `figures-out/coldrun/l3lxx/baseline/L3_lora-19.json`（sha256 `70747d82…`），见 19 Comments）

- [ ] 冷跑记录在 Comments 里，按步骤号列出，一次冷跑一个日期小节
- [ ] 每条记录都已修订，或写明为什么不改
- [ ] 最后一次完整冷跑零记录；七张结果图与参照逐字节相同；另核的五件有结论
- [ ] 18 / 19 留下的几件事有了结论，记在 Comments
- [ ] 跑完后：`comfy.settings.json` 与开跑前一致、`L3.json` 没变且 `L3.json` / `L3_lora.json` 已删、`subgraphs/` 一致、队列空、产物已删、`models/loras/` 和开跑前一致（问题 1 定的那个文件在）；自己起的 Chrome 已关、临时目录已删
- [ ] 四项收尾检查全过
- [ ] 「留给统一冷跑的」小节写了；Status 标「待统一冷跑」
- [ ] 收场前存下的 `L3_lora` 在 `figures-out/coldrun/l3lxx/baseline/`（不入库，记 sha256），和 `L3_lora-19.json` 比过

## Comments

（冷跑记录与结票记录写在这里；「留给统一冷跑的」在结票前写。）

**2026-12-03 起草。** 等 18 的三个问题定了再开工：问题 1 决定角色 LoRA 的文件怎么到本机（`prepare20.sh` 里拉、还是核作者放好的），问题 2 决定四宫格跑不跑（七张还是六张），问题 3 决定 Turbo 那一遍跑不跑。起点文件、学习者的 L3 终态、产物文件名（`Anima/L3_lora` → `output/Anima/L3_lora_00001_` 起七张）以 18 定稿、19 拍完的课文为准；18 结票和 19 实现完毕时代理各在后面记一条「票面里跟着变了的事实」。
