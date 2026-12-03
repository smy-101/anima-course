#!/usr/bin/env node
/**
 * 03-03（收子图、发布蓝图）各步的工作流状态（前端格式），给 screenshots.mjs 的 t2t-* 步骤图摆画面用；票 23 冷跑要对照时也能拿。
 *
 * 起点是学习者照 01-02 存下的 L1（l2-stage.mjs 的 L1_LEARNER，19 个节点）。第 10 步起画布上是一个子图节点：
 * 子图定义抄自票 21 起草时照草稿走真实路径收成、提升完 10 样之后 Ctrl+S 存下的那份（figures-out/coldrun/l3bxx/baseline/L1_subgraph-p21.json，
 * sha256 103e273f…，不入库，这里内嵌一份去掉便签的精简副本 P21）：外层 33 保存图像 / 34 分辨率选择器 / 44 子图节点，三条线 25 / 26 / 27；
 * 定义里 17 个节点、31 条线，输入 10 个（width、height、text、text_1、seed、unet_name、clip_name、vae_name、lora_name、value）。
 *
 *   t2tStage(step)        课文第 step 步做完之后 L1_subgraph 的样子（第 10–31 步；默认 31：发布完、Ctrl+S 之前）
 *   t2tWorkflow(step)     课文第 step 步做完之后新工作流 T2T 的样子（第 32–50 步；默认 50：开关关回去、Ctrl+S 之前）
 *
 * 「刚收成」的样子由 P21 去掉后五个提升得到（去掉再按前端的办法推回去，和 P21 逐字相同，只差输入的 uuid）：
 * 定义 inputs 的第 5–9 项、从输入节点（-10）来的内层线 31–35、内层节点对应控件的 link、外层节点 inputs / widgets_values 的后五项；
 * 提升一个 = 定义 inputs 末尾加一项、内层线加一条（origin -10、origin_slot = 这一项的序号）、内层节点那个控件的 link 指向它、
 * 外层节点 inputs / widgets_values 各加一项、节点高 24。子图节点高：214（5 样）→ 334（10 样）。
 * 提升顺序照课文第 15 / 16 / 17 / 19 / 20 步：unet_name、clip_name、vae_name、lora_name、value。
 *
 * 位置（拍步骤图时定的，课文里的方位词照它写；和 L1 同一个坐标系）：
 *   - 子图节点 44 在 [997, 457]（收成时前端把它放在选区的位置），分辨率选择器 34 还在 L1 的 [-324, 535]，保存图像 33 在 [2190, 60]
 *   - 便签 45 在子图右边、保存图像 左边、连线下方的空白处 [1300, 580]（课文第 22 / 23 步：「Anima T2T 右边、保存图像 左边的空白处」「放到 Anima T2T 和 保存图像 之间」）；
 *     刚放下 140 × 60，粘完全文高 671（编辑框开着）/ 641（渲染后），拖右下角加宽到 525（表格三列不折行，comfyui 技能 §6 第 37 条）
 *   - 新工作流 T2T：副本在画布中间 [600, 150]，分辨率选择器 在它左边 [250, 320]，保存图像 在它右边 [1000, 150]；节点 id 46 / 47 / 48 照加进来的顺序（节点 id 的计数器跨工作流接着数：L1_subgraph 里子图是 44、便签 45，新工作流里第一个就是 46，2026-12-03 真实路径核的），连线 1 / 2 / 3
 *
 * 第 28 步把「我现在的默认组合」下面那一行改成实验记录本最后一条今日基线（03-02 第 94 步）：那组值和便签的起点值是同一组（便签就是照它写的），
 * 所以机器上改完文字不变；学习者自己定的值不同才会看出变化。
 */

import { L1_LEARNER } from "./l2-stage.mjs";

export const SUBGRAPH_NAME = "Anima T2T";
export const PREFIX_T2T = "Anima/T2T";
/** 课文第 25 步的便签全文（和代码块一字不差，含结尾换行） */
export const NOTE_TEXT = "# 当前参数基线（起点值，按你自己定的改）\n\n| | Full 成品 | Turbo 试稿 |\n|---|---|---|\n| steps | 30 | 8 |\n| cfg | 4 | 1 |\n| 采样器 / 调度器 | euler / simple | 同左 |\n| 分辨率 | 1024 × 1024 | 同左 |\n| 模型 | anima-base-v1.0 | anima-base-v1.0 + Turbo LoRA 1.0 |\n\n开关关着是左栏，开着是右栏。要 Aesthetic 出成品，把 UNet名称 换成 anima-aesthetic-v1.1。\n\n## 我现在的默认组合\n\naesthetic-v1.1 + greg 0.8 + maya 1.0，euler / simple，cfg 4，steps 30，denoise 1\n\n## 四条纪律\n\n1. 固定种子：选「固定值」，42\n2. 一次只改一个变量，改完拼图对比\n3. 先 Turbo 试稿，再出成品\n4. 固定分辨率，对比时画幅不动\n\n## 文件放哪\n\n模型目录下：`diffusion_models\\` 放 anima-base、anima-aesthetic，`text_encoders\\` 放 qwen，`vae\\` 放 qwen_image_vae，`loras\\` 放各个 LoRA\n";
/** 第 28 步改成的那一行（03-02 第 94 步的今日基线；和 NOTE_TEXT 里的同一行相同，见文件头） */
export const NOTE_BASELINE_LINE = "aesthetic-v1.1 + greg 0.8 + maya 1.0，euler / simple，cfg 4，steps 30，denoise 1";
export const NOTE_DEFAULT_LINE = NOTE_BASELINE_LINE;
export const NOTE_TEXT_BASELINE = NOTE_TEXT.replace(NOTE_DEFAULT_LINE, NOTE_BASELINE_LINE);
export const NOTE_POS = [1300, 580], NOTE_W_NARROW = 140, NOTE_W_WIDE = 525, NOTE_H_ADDED = 60, NOTE_H_PASTED = 671, NOTE_H_RENDERED = 641;
/** 提升的五样（课文第 15 / 16 / 17 / 19 / 20 步）：控件名、内层节点 id、内层 inputs 序号、类型、提升到子图节点上的值、定义里那条内层线的 id */
export const PROMOTIONS = [
  { step: 15, name: "unet_name", inner: 10, slot: 0, type: "COMBO", value: "anima-base-v1.0.safetensors", linkId: 31 },
  { step: 16, name: "clip_name", inner: 11, slot: 0, type: "COMBO", value: "qwen_3_06b_base.safetensors", linkId: 32 },
  { step: 17, name: "vae_name", inner: 12, slot: 0, type: "COMBO", value: "qwen_image_vae.safetensors", linkId: 33 },
  { step: 19, name: "lora_name", inner: 35, slot: 1, type: "COMBO", value: "anima-turbo-lora-v0.2.safetensors", linkId: 34 },
  { step: 20, name: "value", inner: 43, slot: 0, type: "BOOLEAN", value: false, linkId: 35 },
];
/** 子图节点、外层另外两个节点、便签的 id */
export const SG_ID = 44, RS_ID = 34, SAVE_ID = 33, NOTE_ID = 45;
/** 新工作流 T2T 里三个节点的 id */
export const T2T_SG = 46, T2T_RS = 47, T2T_SAVE = 48;

/** 票 21 起草时走真实路径存下的 L1_subgraph（去掉便签、去掉视图；子图已改名 Anima T2T、提升完 10 样） */
const P21 = {"id":"P21","revision":0,"last_node_id":44,"last_link_id":35,"nodes":[{"id":33,"type":"SaveImage","pos":[2189.5723666666668,60],"size":[320,380],"flags":{},"order":2,"mode":0,"inputs":[{"localized_name":"图片","name":"images","type":"IMAGE","link":27},{"localized_name":"文件名前缀","name":"filename_prefix","type":"STRING","widget":{"name":"filename_prefix"},"link":null}],"outputs":[{"localized_name":"images","name":"images","type":"IMAGE","slot_index":0,"links":[]}],"properties":{"Node name for S&R":"SaveImage"},"widgets_values":["Anima/L1"],"widgets_values_named":{"filename_prefix":"Anima/L1"}},{"id":34,"type":"ResolutionSelector","pos":[-324.05961122222243,534.6152771111111],"size":[270,150],"flags":{},"order":0,"mode":0,"showAdvanced":true,"inputs":[{"localized_name":"宽高比","name":"aspect_ratio","type":"COMBO","widget":{"name":"aspect_ratio"},"link":null},{"localized_name":"百万像素","name":"megapixels","type":"FLOAT","widget":{"name":"megapixels"},"link":null},{"localized_name":"倍数","name":"multiple","type":"INT","widget":{"name":"multiple"},"link":null},{"localized_name":"预览","name":"preview","shape":7,"type":"RESOLUTION_PREVIEW","widget":{"name":"preview"},"link":null}],"outputs":[{"localized_name":"宽度","name":"width","type":"INT","links":[25]},{"localized_name":"高度","name":"height","type":"INT","links":[26]}],"properties":{"Node name for S&R":"ResolutionSelector"},"widgets_values":["1:1 (Square)",1,16],"widgets_values_named":{"aspect_ratio":"1:1 (Square)","megapixels":1,"multiple":16}},{"id":44,"type":"d0ebc7e6-d132-4d24-854a-700f6b7d534a","pos":[997.2861833333334,457.0312126666667],"size":[210,334],"flags":{},"order":1,"mode":0,"inputs":[{"localized_name":"宽度","name":"width","type":"INT","widget":{"name":"width"},"link":25},{"localized_name":"高度","name":"height","type":"INT","widget":{"name":"height"},"link":26},{"name":"text","type":"STRING","widget":{"name":"text"},"link":null},{"name":"text_1","type":"STRING","widget":{"name":"text_1"},"link":null},{"name":"seed","type":"INT","widget":{"name":"seed"},"link":null},{"name":"unet_name","type":"COMBO","widget":{"name":"unet_name"},"link":null},{"name":"clip_name","type":"COMBO","widget":{"name":"clip_name"},"link":null},{"name":"vae_name","type":"COMBO","widget":{"name":"vae_name"},"link":null},{"name":"lora_name","type":"COMBO","widget":{"name":"lora_name"},"link":null},{"name":"value","type":"BOOLEAN","widget":{"name":"value"},"link":null}],"outputs":[{"localized_name":"图像","name":"IMAGE","type":"IMAGE","links":[27]}],"title":"Anima T2T","properties":{"previewExposures":[{"name":"$$canvas-image-preview","sourceNodeId":"31","sourcePreviewName":"$$canvas-image-preview"}]},"widgets_values":[1024,1024,"masterpiece, best quality, score_7, newest, highres, safe, 1girl, solo, long black hair, amber eyes, white sailor dress, hair ribbon, standing, looking at viewer, gentle smile, upper body, outdoors, cherry blossoms, wind, sunlight, depth of field","worst quality, low quality, score_1, score_2, score_3, blurry, jpeg artifacts, sepia",42,"anima-base-v1.0.safetensors","qwen_3_06b_base.safetensors","qwen_image_vae.safetensors","anima-turbo-lora-v0.2.safetensors",false],"widgets_values_named":{"width":1024,"height":1024,"text":"masterpiece, best quality, score_7, newest, highres, safe, 1girl, solo, long black hair, amber eyes, white sailor dress, hair ribbon, standing, looking at viewer, gentle smile, upper body, outdoors, cherry blossoms, wind, sunlight, depth of field","text_1":"worst quality, low quality, score_1, score_2, score_3, blurry, jpeg artifacts, sepia","seed":42,"unet_name":"anima-base-v1.0.safetensors","clip_name":"qwen_3_06b_base.safetensors","vae_name":"qwen_image_vae.safetensors","lora_name":"anima-turbo-lora-v0.2.safetensors","value":false}}],"links":[[25,34,0,44,0,"INT"],[26,34,1,44,1,"INT"],[27,44,0,33,0,"IMAGE"]],"groups":[],"definitions":{"subgraphs":[{"id":"d0ebc7e6-d132-4d24-854a-700f6b7d534a","version":1,"state":{"lastGroupId":0,"lastNodeId":44,"lastLinkId":35,"lastRerouteId":0},"revision":0,"config":{},"name":"Anima T2T","inputNode":{"id":-10,"bounding":[-188,411.0312126666667,128,88]},"outputNode":{"id":-20,"bounding":[2194.5723666666668,421.0312126666667,128,68]},"inputs":[{"id":"21c034d4-00ea-4e9e-978a-948fdd0ddaca","name":"width","type":"INT","linkIds":[10],"localized_name":"宽度","pos":[51,24]},{"id":"6cf031a8-08c3-4a5d-b518-048c09fc9335","name":"height","type":"INT","linkIds":[11],"localized_name":"高度","pos":[51,44]},{"id":"d2b641c0-f9f0-429f-9633-d0c9233bbe7f","name":"text","type":"STRING","linkIds":[28],"pos":[0,0]},{"id":"bf54b7ff-4d35-4a7d-bc2f-a8b4c6945388","name":"text_1","type":"STRING","linkIds":[29],"pos":[0,0]},{"id":"7f3ac41c-c9f0-4733-82a3-403085f4bce2","name":"seed","type":"INT","linkIds":[30],"pos":[0,0]},{"id":"4bf58e0f-2830-4027-8cac-4fc362838b55","name":"unet_name","type":"COMBO","linkIds":[31],"pos":[0,0]},{"id":"efbf41c4-5f2d-4b8a-96da-9f63ecef63a8","name":"clip_name","type":"COMBO","linkIds":[32],"pos":[0,0]},{"id":"adfb39a2-f365-45bf-86a1-1e3ab944579f","name":"vae_name","type":"COMBO","linkIds":[33],"pos":[0,0]},{"id":"6c1c0df2-370a-4636-9ab8-6a1ceb18c697","name":"lora_name","type":"COMBO","linkIds":[34],"pos":[0,0]},{"id":"863f46d6-2c68-4d35-a54e-797aa0a404d6","name":"value","type":"BOOLEAN","linkIds":[35],"pos":[0,0]}],"outputs":[{"id":"884246d6-0eb4-4637-b978-633afe0edf58","name":"IMAGE","type":"IMAGE","linkIds":[9],"localized_name":"图像","pos":[24,24]}],"widgets":[],"nodes":[{"id":10,"type":"UNETLoader","pos":[0,10],"size":[340,90],"flags":{},"order":0,"mode":0,"inputs":[{"localized_name":"UNet名称","name":"unet_name","type":"COMBO","widget":{"name":"unet_name"},"link":31},{"localized_name":"数据类型","name":"weight_dtype","type":"COMBO","widget":{"name":"weight_dtype"},"link":null}],"outputs":[{"localized_name":"模型","name":"MODEL","type":"MODEL","slot_index":0,"links":[12,13]}],"properties":{"Node name for S&R":"UNETLoader"},"widgets_values":["anima-base-v1.0.safetensors","default"],"widgets_values_named":{"unet_name":"anima-base-v1.0.safetensors","weight_dtype":"default"}},{"id":11,"type":"CLIPLoader","pos":[0,170],"size":[340,130],"flags":{},"order":1,"mode":0,"inputs":[{"localized_name":"CLIP名称","name":"clip_name","type":"COMBO","widget":{"name":"clip_name"},"link":32},{"localized_name":"类型","name":"type","type":"COMBO","widget":{"name":"type"},"link":null},{"localized_name":"设备","name":"device","shape":7,"type":"COMBO","widget":{"name":"device"},"link":null}],"outputs":[{"localized_name":"CLIP","name":"CLIP","type":"CLIP","slot_index":0,"links":[1,2]}],"properties":{"Node name for S&R":"CLIPLoader"},"widgets_values":["qwen_3_06b_base.safetensors","stable_diffusion","default"],"widgets_values_named":{"clip_name":"qwen_3_06b_base.safetensors","type":"stable_diffusion","device":"default"}},{"id":12,"type":"VAELoader","pos":[0,380],"size":[300,60],"flags":{},"order":2,"mode":0,"inputs":[{"localized_name":"vae名称","name":"vae_name","type":"COMBO","widget":{"name":"vae_name"},"link":33}],"outputs":[{"localized_name":"VAE","name":"VAE","type":"VAE","slot_index":0,"links":[8]}],"properties":{"Node name for S&R":"VAELoader"},"widgets_values":["qwen_image_vae.safetensors"],"widgets_values_named":{"vae_name":"qwen_image_vae.safetensors"}},{"id":20,"type":"CLIPTextEncode","pos":[400,10],"size":[400,200],"flags":{},"order":9,"mode":0,"inputs":[{"localized_name":"clip","name":"clip","type":"CLIP","link":1},{"localized_name":"文本","name":"text","type":"STRING","widget":{"name":"text"},"link":28}],"outputs":[{"localized_name":"条件","name":"CONDITIONING","type":"CONDITIONING","slot_index":0,"links":[4]}],"title":"Positive","properties":{"Node name for S&R":"CLIPTextEncode"},"widgets_values":["masterpiece, best quality, score_7, newest, highres, safe, 1girl, solo, long black hair, amber eyes, white sailor dress, hair ribbon, standing, looking at viewer, gentle smile, upper body, outdoors, cherry blossoms, wind, sunlight, depth of field"],"widgets_values_named":{"text":"masterpiece, best quality, score_7, newest, highres, safe, 1girl, solo, long black hair, amber eyes, white sailor dress, hair ribbon, standing, looking at viewer, gentle smile, upper body, outdoors, cherry blossoms, wind, sunlight, depth of field"}},{"id":21,"type":"CLIPTextEncode","pos":[400,250],"size":[400,200],"flags":{},"order":10,"mode":0,"inputs":[{"localized_name":"clip","name":"clip","type":"CLIP","link":2},{"localized_name":"文本","name":"text","type":"STRING","widget":{"name":"text"},"link":29}],"outputs":[{"localized_name":"条件","name":"CONDITIONING","type":"CONDITIONING","slot_index":0,"links":[5]}],"title":"Negative","properties":{"Node name for S&R":"CLIPTextEncode"},"widgets_values":["worst quality, low quality, score_1, score_2, score_3, blurry, jpeg artifacts, sepia"],"widgets_values_named":{"text":"worst quality, low quality, score_1, score_2, score_3, blurry, jpeg artifacts, sepia"}},{"id":30,"type":"EmptyLatentImage","pos":[0,510],"size":[320,110],"flags":{},"order":14,"mode":0,"inputs":[{"localized_name":"宽度","name":"width","type":"INT","widget":{"name":"width"},"link":10},{"localized_name":"高度","name":"height","type":"INT","widget":{"name":"height"},"link":11},{"localized_name":"批量大小","name":"batch_size","type":"INT","widget":{"name":"batch_size"},"link":null}],"outputs":[{"localized_name":"Latent","name":"LATENT","type":"LATENT","slot_index":0,"links":[6]}],"properties":{"Node name for S&R":"EmptyLatentImage"},"widgets_values":[1024,1024,1],"widgets_values_named":{"width":1024,"height":1024,"batch_size":1}},{"id":31,"type":"KSampler","pos":[1529.5723666666668,60],"size":[320,270],"flags":{},"order":15,"mode":0,"inputs":[{"localized_name":"模型","name":"model","type":"MODEL","link":15},{"localized_name":"正面条件","name":"positive","type":"CONDITIONING","link":4},{"localized_name":"负面条件","name":"negative","type":"CONDITIONING","link":5},{"localized_name":"Latent图像","name":"latent_image","type":"LATENT","link":6},{"localized_name":"种子","name":"seed","type":"INT","widget":{"name":"seed"},"link":30},{"localized_name":"步数","name":"steps","type":"INT","widget":{"name":"steps"},"link":18},{"localized_name":"cfg","name":"cfg","type":"FLOAT","widget":{"name":"cfg"},"link":21},{"localized_name":"采样器名称","name":"sampler_name","type":"COMBO","widget":{"name":"sampler_name"},"link":null},{"localized_name":"调度器","name":"scheduler","type":"COMBO","widget":{"name":"scheduler"},"link":null},{"localized_name":"降噪","name":"denoise","type":"FLOAT","widget":{"name":"denoise"},"link":null}],"outputs":[{"localized_name":"Latent","name":"LATENT","type":"LATENT","slot_index":0,"links":[7]}],"properties":{"Node name for S&R":"KSampler"},"widgets_values":[42,"fixed",30,4,"euler","simple",1],"widgets_values_named":{"seed":42,"control_after_generate":"fixed","steps":30,"cfg":4,"sampler_name":"euler","scheduler":"simple","denoise":1}},{"id":32,"type":"VAEDecode","pos":[1909.5723666666668,110],"size":[220,50],"flags":{},"order":16,"mode":0,"inputs":[{"localized_name":"Latent","name":"samples","type":"LATENT","link":7},{"localized_name":"vae","name":"vae","type":"VAE","link":8}],"outputs":[{"localized_name":"图像","name":"IMAGE","type":"IMAGE","slot_index":0,"links":[9]}],"properties":{"Node name for S&R":"VAEDecode"}},{"id":35,"type":"LoraLoaderModelOnly","pos":[843.0054075555553,10.626901333333421],"size":[270,82],"flags":{},"order":8,"mode":0,"inputs":[{"localized_name":"模型","name":"model","type":"MODEL","link":13},{"localized_name":"LoRA名称","name":"lora_name","type":"COMBO","widget":{"name":"lora_name"},"link":34},{"localized_name":"模型强度","name":"strength_model","type":"FLOAT","widget":{"name":"strength_model"},"link":null}],"outputs":[{"localized_name":"模型","name":"MODEL","type":"MODEL","links":[14]}],"properties":{"Node name for S&R":"LoraLoaderModelOnly"},"widgets_values":["anima-turbo-lora-v0.2.safetensors",1],"widgets_values_named":{"lora_name":"anima-turbo-lora-v0.2.safetensors","strength_model":1}},{"id":36,"type":"ComfySwitchNode","pos":[1148.3044198888886,12.792142555555643],"size":[270,78],"flags":{},"order":13,"mode":0,"inputs":[{"localized_name":"为假时","name":"on_false","shape":7,"type":"MODEL","link":12},{"localized_name":"为真时","name":"on_true","shape":7,"type":"MODEL","link":14},{"localized_name":"切换","name":"switch","type":"BOOLEAN","widget":{"name":"switch"},"link":22}],"outputs":[{"localized_name":"输出","name":"output","type":"MODEL","links":[15]}],"properties":{"Node name for S&R":"ComfySwitchNode"},"widgets_values":[false],"widgets_values_named":{"switch":false}},{"id":37,"type":"PrimitiveInt","pos":[843.0054075555552,196.83764644444454],"size":[270,82],"flags":{},"order":3,"mode":0,"inputs":[{"localized_name":"数值","name":"value","type":"INT","widget":{"name":"value"},"link":null}],"outputs":[{"localized_name":"整数","name":"INT","type":"INT","links":[16]}],"properties":{"Node name for S&R":"PrimitiveInt"},"widgets_values":[30,"fixed"],"widgets_values_named":{"value":30,"control_after_generate":"fixed"}},{"id":38,"type":"PrimitiveInt","pos":[843.0054075555552,374.3874266666668],"size":[270,82],"flags":{},"order":4,"mode":0,"inputs":[{"localized_name":"数值","name":"value","type":"INT","widget":{"name":"value"},"link":null}],"outputs":[{"localized_name":"整数","name":"INT","type":"INT","links":[17]}],"properties":{"Node name for S&R":"PrimitiveInt"},"widgets_values":[8,"fixed"],"widgets_values_named":{"value":8,"control_after_generate":"fixed"}},{"id":39,"type":"PrimitiveFloat","pos":[843.0054075555552,551.9372068888889],"size":[270,58],"flags":{},"order":5,"mode":0,"inputs":[{"localized_name":"值","name":"value","type":"FLOAT","widget":{"name":"value"},"link":null}],"outputs":[{"localized_name":"浮点","name":"FLOAT","type":"FLOAT","links":[19]}],"properties":{"Node name for S&R":"PrimitiveFloat"},"widgets_values":[4],"widgets_values_named":{"value":4}},{"id":40,"type":"PrimitiveFloat","pos":[843.0054075555552,709.999816111111],"size":[270,58],"flags":{},"order":6,"mode":0,"inputs":[{"localized_name":"值","name":"value","type":"FLOAT","widget":{"name":"value"},"link":null}],"outputs":[{"localized_name":"浮点","name":"FLOAT","type":"FLOAT","links":[20]}],"properties":{"Node name for S&R":"PrimitiveFloat"},"widgets_values":[1],"widgets_values_named":{"value":1}},{"id":41,"type":"ComfySwitchNode","pos":[1148.3044198888886,305.0997075555557],"size":[270,78],"flags":{},"order":11,"mode":0,"inputs":[{"localized_name":"为假时","name":"on_false","shape":7,"type":"INT","link":16},{"localized_name":"为真时","name":"on_true","shape":7,"type":"INT","link":17},{"localized_name":"切换","name":"switch","type":"BOOLEAN","widget":{"name":"switch"},"link":23}],"outputs":[{"localized_name":"输出","name":"output","type":"INT","links":[18]}],"properties":{"Node name for S&R":"ComfySwitchNode"},"widgets_values":[false],"widgets_values_named":{"switch":false}},{"id":42,"type":"ComfySwitchNode","pos":[1148.3044198888886,640.712097],"size":[270,78],"flags":{},"order":12,"mode":0,"inputs":[{"localized_name":"为假时","name":"on_false","shape":7,"type":"FLOAT","link":19},{"localized_name":"为真时","name":"on_true","shape":7,"type":"FLOAT","link":20},{"localized_name":"切换","name":"switch","type":"BOOLEAN","widget":{"name":"switch"},"link":24}],"outputs":[{"localized_name":"输出","name":"output","type":"FLOAT","links":[21]}],"properties":{"Node name for S&R":"ComfySwitchNode"},"widgets_values":[false],"widgets_values_named":{"switch":false}},{"id":43,"type":"PrimitiveBoolean","pos":[843.0054075555552,868.0624253333334],"size":[270,58],"flags":{},"order":7,"mode":0,"inputs":[{"localized_name":"值","name":"value","type":"BOOLEAN","widget":{"name":"value"},"link":35}],"outputs":[{"localized_name":"布尔","name":"BOOLEAN","type":"BOOLEAN","links":[22,23,24]}],"properties":{"Node name for S&R":"PrimitiveBoolean"},"widgets_values":[false],"widgets_values_named":{"value":false}}],"groups":[],"links":[{"id":1,"origin_id":11,"origin_slot":0,"target_id":20,"target_slot":0,"type":"CLIP"},{"id":2,"origin_id":11,"origin_slot":0,"target_id":21,"target_slot":0,"type":"CLIP"},{"id":15,"origin_id":36,"origin_slot":0,"target_id":31,"target_slot":0,"type":"MODEL"},{"id":4,"origin_id":20,"origin_slot":0,"target_id":31,"target_slot":1,"type":"CONDITIONING"},{"id":5,"origin_id":21,"origin_slot":0,"target_id":31,"target_slot":2,"type":"CONDITIONING"},{"id":6,"origin_id":30,"origin_slot":0,"target_id":31,"target_slot":3,"type":"LATENT"},{"id":18,"origin_id":41,"origin_slot":0,"target_id":31,"target_slot":5,"type":"INT"},{"id":21,"origin_id":42,"origin_slot":0,"target_id":31,"target_slot":6,"type":"FLOAT"},{"id":7,"origin_id":31,"origin_slot":0,"target_id":32,"target_slot":0,"type":"LATENT"},{"id":8,"origin_id":12,"origin_slot":0,"target_id":32,"target_slot":1,"type":"VAE"},{"id":13,"origin_id":10,"origin_slot":0,"target_id":35,"target_slot":0,"type":"MODEL"},{"id":12,"origin_id":10,"origin_slot":0,"target_id":36,"target_slot":0,"type":"MODEL"},{"id":14,"origin_id":35,"origin_slot":0,"target_id":36,"target_slot":1,"type":"MODEL"},{"id":22,"origin_id":43,"origin_slot":0,"target_id":36,"target_slot":2,"type":"BOOLEAN"},{"id":16,"origin_id":37,"origin_slot":0,"target_id":41,"target_slot":0,"type":"INT"},{"id":17,"origin_id":38,"origin_slot":0,"target_id":41,"target_slot":1,"type":"INT"},{"id":23,"origin_id":43,"origin_slot":0,"target_id":41,"target_slot":2,"type":"BOOLEAN"},{"id":19,"origin_id":39,"origin_slot":0,"target_id":42,"target_slot":0,"type":"FLOAT"},{"id":20,"origin_id":40,"origin_slot":0,"target_id":42,"target_slot":1,"type":"FLOAT"},{"id":24,"origin_id":43,"origin_slot":0,"target_id":42,"target_slot":2,"type":"BOOLEAN"},{"id":10,"origin_id":-10,"origin_slot":0,"target_id":30,"target_slot":0,"type":"INT"},{"id":11,"origin_id":-10,"origin_slot":1,"target_id":30,"target_slot":1,"type":"INT"},{"id":9,"origin_id":32,"origin_slot":0,"target_id":-20,"target_slot":0,"type":"IMAGE"},{"id":28,"origin_id":-10,"origin_slot":2,"target_id":20,"target_slot":1,"type":"STRING"},{"id":29,"origin_id":-10,"origin_slot":3,"target_id":21,"target_slot":1,"type":"STRING"},{"id":30,"origin_id":-10,"origin_slot":4,"target_id":31,"target_slot":4,"type":"INT"},{"id":31,"origin_id":-10,"origin_slot":5,"target_id":10,"target_slot":0,"type":"COMBO"},{"id":32,"origin_id":-10,"origin_slot":6,"target_id":11,"target_slot":0,"type":"COMBO"},{"id":33,"origin_id":-10,"origin_slot":7,"target_id":12,"target_slot":0,"type":"COMBO"},{"id":34,"origin_id":-10,"origin_slot":8,"target_id":35,"target_slot":1,"type":"COMBO"},{"id":35,"origin_id":-10,"origin_slot":9,"target_id":43,"target_slot":0,"type":"BOOLEAN"}],"extra":{}}]},"config":{},"version":0.4};

/** 课文第 10 步做完：刚收成、标题 New Subgraph、只露 width / height / text / text_1 / seed */
function converted() {
  const wf = structuredClone(P21);
  const sg = wf.definitions.subgraphs[0];
  const outer = wf.nodes.find((n) => n.id === SG_ID);
  sg.inputs = sg.inputs.slice(0, 5);
  sg.links = sg.links.filter((l) => !(l.origin_id === -10 && l.origin_slot >= 5));
  const innerLinks = new Set(sg.links.map((l) => l.id));
  for (const n of sg.nodes) for (const i of n.inputs || []) if (i.link != null && !innerLinks.has(i.link)) i.link = null;
  sg.state.lastLinkId = 30;
  outer.inputs = outer.inputs.slice(0, 5);
  outer.widgets_values = outer.widgets_values.slice(0, 5);
  outer.title = "New Subgraph";
  sg.name = "New Subgraph";
  outer.size = [210, 214];
  wf.last_link_id = 30;
  return wf;
}
/** 提升一个控件（和前端点眼睛做的事一样，见文件头） */
function promote(wf, p) {
  const sg = wf.definitions.subgraphs[0];
  const outer = wf.nodes.find((n) => n.id === SG_ID);
  const idx = sg.inputs.length;
  sg.inputs.push({ id: "00000000-0000-0000-0000-" + String(p.linkId).padStart(12, "0"), name: p.name, type: p.type, linkIds: [p.linkId], pos: [0, 0] });
  sg.links.push({ id: p.linkId, origin_id: -10, origin_slot: idx, target_id: p.inner, target_slot: p.slot, type: p.type });
  const inner = sg.nodes.find((n) => n.id === p.inner);
  if (inner.inputs[p.slot].link != null) throw new Error("t2t-stage：内层控件已经提升了 " + p.name);
  inner.inputs[p.slot].link = p.linkId;
  outer.inputs.push({ name: p.name, type: p.type, widget: { name: p.name }, link: null });
  outer.widgets_values.push(p.value);
  outer.size[1] += 24;
  sg.state.lastLinkId = p.linkId;
  wf.last_link_id = p.linkId;
}
/** 学习者照 01-02 存的 L1 的视图（和 l2-stage / 03-01 的 learnerL1 一样） */
export const L1_VIEW = { scale: 0.4618423064076361, offset: [650.2559915555557, 588.3187111111109] };

/** 课文第 step 步做完之后 L1_subgraph 的样子（第 10–31 步；step < 10 是 L1 本身，带存下时的视图） */
export function t2tStage(step = 31) {
  if (step < 10) return { ...structuredClone(L1_LEARNER), extra: { ds: structuredClone(L1_VIEW) } };
  const wf = converted();
  const sg = wf.definitions.subgraphs[0];
  const outer = wf.nodes.find((n) => n.id === SG_ID);
  if (step >= 12) { outer.title = SUBGRAPH_NAME; sg.name = SUBGRAPH_NAME; }
  for (const p of PROMOTIONS) if (step >= p.step) promote(wf, p);
  if (step >= 23) {
    wf.nodes.push({ id: NOTE_ID, type: "MarkdownNote", pos: [...NOTE_POS], size: [NOTE_W_NARROW, NOTE_H_ADDED], flags: {}, order: 1, mode: 0, inputs: [], outputs: [], properties: {}, widgets_values: [""], color: "#432", bgcolor: "#653" });
    wf.last_node_id = NOTE_ID;
  }
  const note = wf.nodes.find((n) => n.id === NOTE_ID);
  if (note && step >= 25) { note.widgets_values = [step >= 28 ? NOTE_TEXT_BASELINE : NOTE_TEXT]; note.size = [NOTE_W_NARROW, NOTE_H_PASTED]; }
  if (note && step >= 26) note.size[1] = NOTE_H_RENDERED;
  if (note && step >= 27) note.size[0] = NOTE_W_WIDE;
  return wf;
}

/** 课文第 step 步做完之后新工作流 T2T 的样子（第 32–50 步）。第 34 步起有副本（定义是蓝图的一份，id 另起），36 起分辨率选择器，39 起保存图像，
 *  41 / 42 / 43 三条线，44 前缀，47 开关开、50 关 */
export function t2tWorkflow(step = 50) {
  const src = t2tStage(31);
  const sgDef = structuredClone(src.definitions.subgraphs[0]);
  const newId = "1a2b3c4d-0000-4000-8000-0000000000t2";
  sgDef.id = newId;
  sgDef.name = SUBGRAPH_NAME;
  const base = src.nodes.find((n) => n.id === SG_ID);
  const rs = structuredClone(src.nodes.find((n) => n.id === RS_ID));
  const save = structuredClone(src.nodes.find((n) => n.id === SAVE_ID));
  const wf = { id: "t2t-workflow", revision: 0, last_node_id: 0, last_link_id: 0, nodes: [], links: [], groups: [], definitions: { subgraphs: [sgDef] }, config: {}, extra: {}, version: 0.4 };
  const link = (id, o, os, t, ts, type) => wf.links.push([id, o, os, t, ts, type]);
  if (step >= 35) {
    wf.nodes.push({ ...structuredClone(base), id: T2T_SG, type: newId, pos: [600, 150], order: 0 });
    rs.id = T2T_RS; rs.pos = [250, 320]; rs.order = 1;
    // 刚加上的 分辨率选择器：「倍数」藏在「显示高级输入」里（showAdvanced 假）、默认 8（01-02 票 10 记过）；第 38 步点开并改成 16
    rs.showAdvanced = false; rs.widgets_values = [rs.widgets_values[0], rs.widgets_values[1], 8];
    save.id = T2T_SAVE; save.pos = [1000, 150]; save.order = 2; save.widgets_values = ["ComfyUI"]; save.size = [270, 58]; // 刚加上的 保存图像 是 270 × 58，出过图才撑大（2026-12-03 真实路径核的）
    wf.last_node_id = T2T_SG;
  }
  if (step >= 37) { wf.nodes.push(rs); wf.last_node_id = T2T_RS; }
  if (step >= 38) { rs.showAdvanced = true; rs.widgets_values[2] = 16; }
  if (step >= 40) { wf.nodes.push(save); wf.last_node_id = T2T_SAVE; }
  const sgNode = wf.nodes.find((n) => n.id === T2T_SG);
  if (step >= 41) { link(1, T2T_RS, 0, T2T_SG, 0, "INT"); sgNode.inputs[0].link = 1; rs.outputs[0].links = [1]; wf.last_link_id = 1; }
  if (step >= 42) { link(2, T2T_RS, 1, T2T_SG, 1, "INT"); sgNode.inputs[1].link = 2; rs.outputs[1].links = [2]; wf.last_link_id = 2; }
  if (step >= 43) { link(3, T2T_SG, 0, T2T_SAVE, 0, "IMAGE"); sgNode.outputs[0].links = [3]; save.inputs[0].link = 3; wf.last_link_id = 3; }
  if (step >= 44) save.widgets_values = [PREFIX_T2T];
  if (step >= 47 && step < 50) sgNode.widgets_values[9] = true;
  return wf;
}
