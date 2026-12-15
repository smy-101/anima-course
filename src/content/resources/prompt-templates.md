---
title: 提示词模板与负向
kind: 模板
order: 1
sources:
  - badge: 官方
    url: https://huggingface.co/circlestone-labs/Anima
    note: 官方推荐前缀、负面与完整标签示例
  - badge: 官方
    url: https://github.com/Comfy-Org/workflow_templates/blob/main/templates/image_anima_base_v1.json
    note: 模板默认负向
  - badge: 社区
    url: https://civitai.com/articles/33857
    note: Volnovik 推荐负向（非模型作者）
verified: 2026-11-24
---

## 官方推荐前缀与负面

模型卡推荐的正向前缀和负面：

```
正向前缀：masterpiece, best quality, score_7, safe,
负面：    worst quality, low quality, score_1, score_2, score_3, artist name, blurry, jpeg artifacts, chromatic aberration
```

负面里的 `artist name` 是 Danbooru 的元标签，意思是“画面上出现了画师署名”。**它和正向使用 `@画师` 不冲突，不要删。**

## 官方完整标签示例

模型卡给的完整标签示例：

```
year 2025, newest, normal quality, score_5, highres, safe, 1girl, oomuro sakurako, yuru yuri, @nnn yryr, smile, brown hair, hat, solo, fur-trimmed gloves, open mouth, long hair, gift box, fang, skirt, red gloves, blunt bangs, gloves, one eye closed, shirt, brown eyes, santa costume, red hat, skin fang, twitter username, white background, holding bag, fur trim, simple background, brown skirt, bag, gift bag, looking at viewer, santa hat, ;d, red shirt, box, gift, fur-trimmed headwear, holding, red capelet, holding box, capelet
```

## 第一周可直接复制的模板

先复制模板 A 跑一张，固定种子，再依次换 B、C，对比差异。这就是阶段 1 的提示词练习。

### 模板 A 单人标签版

适用 Base / Turbo。

```
masterpiece, best quality, score_7, newest, highres, safe,
1girl, solo, long black hair, amber eyes, white sailor dress, hair ribbon, standing, looking at viewer, gentle smile, upper body, outdoors, cherry blossoms, wind, sunlight, depth of field
```

### 模板 B 自然语言版

```
An anime illustration of a young woman with long black hair and amber eyes, standing under a cherry tree in full bloom.
She wears a white sailor dress with a red ribbon, and petals drift around her in the wind.
Warm afternoon sunlight falls on her face, and the background is soft and out of focus.
```

### 模板 C 混合版

标签写外貌，句子写场景。

```
masterpiece, best quality, safe, 1girl, solo, long black hair, amber eyes, white sailor dress, red hair ribbon, gentle smile.
She stands beneath a cherry tree in full bloom, with one hand reaching out to catch a falling petal.
The late-afternoon sun lights her from the left, and the park behind her is softly blurred.
```

### 模板 D 带画师

```
masterpiece, best quality, safe, 1girl, solo, long black hair, amber eyes, white sailor dress, @画师名, soft lighting, detailed background, scenery
```

### 负面

Base / Aesthetic 在 CFG 4–5 时用：

```
worst quality, low quality, score_1, score_2, score_3, blurry, jpeg artifacts, chromatic aberration
```

## 成品模板 E

Turbo 试稿选定 seed 后，换 Aesthetic 出成品时提示词要跟着改。只有几处不同，但每一处都有原因（见 [L3](/lessons/03-01-l3-img2img/)）。Aesthetic 定稿从 CFG 4、30 步起步：

```
正向前缀：masterpiece, best quality, safe, detailed background,
          1girl, solo, …（四段式照常：人数 → 角色 → 作品 → @画师 → 通用标签 → 自然语言）
负向：    worst quality, low quality, blurry, jpeg artifacts, chromatic aberration
```

| 与 Turbo 试稿的差别 | 怎么改 | 为什么 |
|---|---|---|
| `score_*` | 正负向都不要 | Aesthetic 训练时去掉了全部质量标签，score 会把画面推成“AI 味” |
| `masterpiece, best quality` | 可留；想固定某画师风格就去掉 | 有质量标签时画师画风会“漂移”（社区）；质量标签还会让扁平风过于锐利 |
| 背景 | 写具体，加 `detailed background` / `scenery` | 成品阶段背景一片白是最常见的翻车点 |
| 负向 | 去掉 `score_*` 项 | 负向不要堆，Anima 对负向敏感 |

## 重绘与扩图的提示词

**局部重绘只写遮罩里要出现的东西，扩图写整张画面。** 具体对照如下：

| 场景 | 写什么 | 不要写 |
|---|---|---|
| 局部重绘（换表情 / 加物件 / 修手） | 只写遮罩里要出现的东西：`smile, open mouth, looking at viewer` / `a red paper umbrella` / `detailed hands, own hands together` | 整张图的描述、人数、背景；“看不见的东西” |
| 扩图 | 整张画面（含新区域），四段式照常 | 只写新区域的内容 |

官方 Inpainting 模板的示例正向只有 `girl with red eyes`。见 [L6 重绘](/lessons/04-02-l6-inpaint/)与[扩图](/lessons/04-03-l6-outpaint/)。

## 各来源推荐负向

| 来源 | 负向 | 适用 |
|---|---|---|
| 官方模型卡 | `worst quality, low quality, score_1, score_2, score_3, artist name, blurry, jpeg artifacts, chromatic aberration` | Base（CFG 4–5） |
| ComfyUI 官方模板 | `worst quality, low quality, score_1, score_2, score_3, blurry, jpeg artifacts, sepia` | Base + Turbo LoRA（开 Turbo 后 CFG 1，负向无效） |
| Volnovik（社区） | `worst quality, low quality, score_1, score_2, score_3, artist name, jpeg artifacts, censored, signature, twins, chromatic aberration` | Base；Aesthetic 版去掉 score 项 |
| Mage 平台预置 | `worst quality, low quality, 低 score 标签, early, old, blurry, jpeg artifacts, artist name, text bubble, speech bubble, + 手部/解剖错误` | mage.space |

官方两套负向里都没有 `censored`。做 NSFW 时要自己加，见成人附录。

## 负向逐词含义

先列 SFW 常用的负向词：

| 负向词 | 含义 | 为什么放负向 |
|---|---|---|
| `worst quality` / `low quality` | 人工评分最低两档 | 压低质量 |
| `score_1` `score_2` `score_3` | Pony 美学评分最低档 | 压低美学分；Aesthetic 版不用 |
| `artist name` | 画面上出现画师署名 | 避免签名 / 水印。与正向 `@画师` 不冲突 |
| `signature` / `watermark` / `logo` / `text` | 签名 / 水印 / 商标 / 文字 | 同上 |
| `blurry` | 模糊 | 避免糊图 |
| `jpeg artifacts` | JPEG 压缩伪影 | 避免压缩感 |
| `chromatic aberration` | 色差（红蓝边） | 避免镜头色差 |
| `sepia` | 棕褐色调 | 避免整体泛黄 |
| `twins` | 双胞胎 | 避免“一个人画成两个” |
| `3d` | 3D 渲染风 | 避免跑成 3D |
| `sketch` / `oekaki` | 草图 / 涂鸦板风 | 避免线稿化 |
| `flat color` | 无阴影平涂 | 避免过于扁平（追扁平风时不要放） |
| `monochrome` / `greyscale` | 黑白 / 灰度 | 避免灰度图（追黑白风时不要放） |
| `shaded face` / `blacklighting` | 脸部阴影 / 逆光黑影 | 避免脸发黑 |
| `english text` / `engrish text` 等语言文字标签 | 画面文字语言 | 放负向后拟声词会默认变成日文 |
| `text bubble` / `speech bubble` | 文字框 / 对话框 | 画漫画时不要放 |
| `early` / `old` | 早期年代画风 | 强制现代画风；追复古时不要放 |
| `bad anatomy` / `bad hands` / `missing fingers` / `extra digits` / `fewer digits` / `artistic error` | 解剖错误 / 手崩 / 缺指 / 多指 / 少指 | 手崩时加 |
| `impossible clothes` / `impossible underwear` | 物理上不可能的衣物 | 避免穿模 |
| `pov hand` | 第一人称手 | 避免多出一只手 |
| `motion lines` | 动作线 | 避免乱加效果线 |
| `white background` | 白底 | 避免白底 |
| `nsfw` / `explicit` / `sensitive` | 其它安全等级 | SFW 用户防越级 |
| `simple background` | 纯色背景 | 治白底 |
| `painterly` | 厚涂 | 想要动画风时避免厚涂 |
| `anime coloring` / `anime screenshot` | 赛璐璐 / 动画截图风 | 想要插画风 / 2.5D 时避免动画化 |
| `@画师` 或作品名 | 不想要的画风 | 用负向对抗画风：指定低画力画师或不喜欢的工作室风格 |
| `backlighting` | 逆光 | 避免脸部过暗 |

## 负向使用原则

1. **第一轮不要填负向，先看裸提示词出什么问题，再针对性加。**
2. 先检查标准负向会不会破坏你的场景，比如追黑白风却负向里有 `monochrome`。
3. 不要堆 SDXL 时代那套一两百词的负向。Anima 对负向敏感，过大的负向会抹掉细节或引入意外偏移。
4. Turbo / CFG 1 下负向无效。要用负向就用 NegPip（`(worst quality:-1)` 语法，社区节点包 ComfyUI-ppm）。NAG（`NAGuidance`）在 Anima 上不起作用，别挂，见[L7 · 调 shift，叠引导补丁](/lessons/05-02-l7-shift-guidance/)。
5. 负向里也可以写自然语言。

正负向都写好后，用[提示词检查器](/tools/prompt-lint/)过一遍。拼写、空格、`@`、陷阱词、等级冲突、Aesthetic 上的 `score_*`、Turbo 下的负向，它都查得到。“看不见的东西”和句数还是要你自己看。
