#!/usr/bin/env node
/**
 * 05-01（L7 拆开采样器）各步的工作流状态（前端格式），给 screenshots.mjs 的 l7a-* 步骤图摆画面用；41 冷跑对照时也能拿。
 *
 * 起点是学习者 03-03 课尾存下的 T2T：figures-out/coldrun/l3bxx/baseline/T2T-built-r3b.json（sha256 d35d4b59…，19000 字节，
 * 这里内嵌一份去掉 extra.ds 视图的副本 L7A_BASE；视图在 L7A_VIEW）：顶层 3 个节点 / 3 条线——46 Anima T2T 实例（210×334，10 个输入口、
 * 只有 IMAGE 一个输出口；种子 42、text 模板 A 全文、text_1 负向模板、value 开关关——这一课一个控件都不动）/ 47 分辨率选择器 / 48 保存图像（前缀 Anima/T2T）；
 * 子图定义 Anima T2T（10b50400…）17 内层节点 / 31 内层线。
 *
 *   l7aStage(step)   课文第 step 步做完之后 L7 的样子（默认 117）。第 1–4 步就是 T2T 原样（打开、收面板、另存为都不改图）。
 *
 * 节点 id / 连线 id 接 39 走查口径（baseline/L7-39-probe.json，aabd4b81…）：新节点 49–70（50 / 53 跳过），顶层连线到 97；
 *   46 Anima T2T 实例 / 47 分辨率选择器 / 48 保存图像①（T2T 原来那个）/ 49 K采样器 / 51 空Latent图像 / 52 VAE解码① / 54 K采样器选择 /
 *   55 基本调度器 / 56 随机噪波 / 57 基本引导器 / 58 自定义采样器（高级）/ 59 VAE解码② / 60 保存图像② / 61 图像对比 /
 *   62 K采样器（高级）① / 63 CFG 覆盖 / 64 K采样器（高级）②（复制 ① 来的）/ 65 分离Sigma / 66 基本引导器② / 67 自定义采样器（高级）① /
 *   68 禁用噪波 / 69 CFG引导器 / 70 自定义采样器（高级）②。
 * 顶层连线 id 也是 39 走查那套（拖出来的线按终态对照表发号；被顶掉的线用走查里被顶掉那次的号：38→53、60→92、74→78、77→79），
 *   定义里的五个新口用走查生成的 uuid 与内层线 39–43（内层线 31 → 36）。
 *
 * 露口段（第 6–10 步拖、第 13–16 步改名）：每个口同时加三处——定义的 outputs（name / label / uuid / pos）、内层到 -20 的线（39–43）、
 *   实例的 outputs（name / type / label，links 由 syncOuter 按顶层连线回填）。六行 name / label 终态：
 *   IMAGE/（无）、MODEL/turbo、MODEL_1/base、CONDITIONING/positive、CONDITIONING_1/negative、VAE/（无）；方块 334 → 434 px（第 17 步回外面）。
 *
 * 摆位（图坐标，照课文方位；39 走查的摆位是随手的，不复刻）：
 *   - 实例 / 分辨率选择器 / 保存图像① 用存下时的位置（46 (1346,759)、47 (996,930)、48 (1616,759)）。
 *   - 拆开链一排在实例右下：49 K采样器 (1346,1280)（正下方）、51 空Latent图像 (1020,1310)（左边）、52 VAE解码① (1680,1310)（右边）；
 *     零件一列在 51 左下：54 K采样器选择 (640,1390)、55 基本调度器 (640,1500)、56 随机噪波 (640,1660)、57 基本引导器 (640,1790)、
 *     58 自定义采样器（高级） (640,1880)。
 *   - 保存图像② / VAE解码② 在 52 的下面：59 (1680,1390)、60 (1880,1390)；图像对比 在 保存图像① 右边：61 (1960,720)。
 *   - 两段在拆开链下面：62 K采样器（高级）① (1346,1600)（正下方，展开后 334 高）、63 CFG 覆盖 (1020,1620)（左边）、
 *     64 K采样器（高级）② (1346,2000)（贴出后挪到 ① 的下面）。
 *   - 分离Sigma 段再往下：65 分离Sigma (640,2040)、66 基本引导器② (640,2170)、67 自定义采样器（高级）① (900,2170)、
 *     68 禁用噪波 (900,2330)、69 CFG引导器 (1150,2330)、70 自定义采样器（高级）② (1500,2330)。
 *   - 保存图像 出图后 DOM 长高约 320 图坐标（预览画在模型 size 下面），59 / 60 一排放 52 的正下方留够了；
 *     没有任何节点摆在 y ≥ 2560 的一排，整幅（VP_L7A 2300×1400）放得下。
 */
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

/** 学习者 03-03 第 33 步存下的 T2T（去掉 extra.ds 视图；与 T2T-built-r3b.json 只差 extra.ds 和实例 previewExposures 的 $ 前缀——内嵌副本是单 $，基线是 $，不影响渲染；其余一字不动） */
const L7A_BASE_RAW = {"id":"9d461ffa-fabd-44b4-ad96-502068def931","revision":0,"last_node_id":48,"last_link_id":38,"nodes":[{"id":46,"type":"10b50400-c84a-4170-a6a3-3559168ebfe2","pos":[1346.0875946357414,759.5936942746893],"size":[210,334],"flags":{},"order":1,"mode":0,"inputs":[{"localized_name":"宽度","name":"width","type":"INT","widget":{"name":"width"},"link":36},{"localized_name":"高度","name":"height","type":"INT","widget":{"name":"height"},"link":37},{"name":"text","type":"STRING","widget":{"name":"text"},"link":null},{"name":"text_1","type":"STRING","widget":{"name":"text_1"},"link":null},{"name":"seed","type":"INT","widget":{"name":"seed"},"link":null},{"name":"unet_name","type":"COMBO","widget":{"name":"unet_name"},"link":null},{"name":"clip_name","type":"COMBO","widget":{"name":"clip_name"},"link":null},{"name":"vae_name","type":"COMBO","widget":{"name":"vae_name"},"link":null},{"name":"lora_name","type":"COMBO","widget":{"name":"lora_name"},"link":null},{"name":"value","type":"BOOLEAN","widget":{"name":"value"},"link":null}],"outputs":[{"localized_name":"图像","name":"IMAGE","type":"IMAGE","links":[38]}],"properties":{"previewExposures":[{"name":"$canvas-image-preview","sourceNodeId":"31","sourcePreviewName":"$canvas-image-preview"}]},"widgets_values":[1024,1024,"masterpiece, best quality, score_7, newest, highres, safe, 1girl, solo, long black hair, amber eyes, white sailor dress, hair ribbon, standing, looking at viewer, gentle smile, upper body, outdoors, cherry blossoms, wind, sunlight, depth of field","worst quality, low quality, score_1, score_2, score_3, blurry, jpeg artifacts, sepia",42,"anima-base-v1.0.safetensors","qwen_3_06b_base.safetensors","qwen_image_vae.safetensors","anima-turbo-lora-v0.2.safetensors",false],"widgets_values_named":{"width":1024,"height":1024,"text":"masterpiece, best quality, score_7, newest, highres, safe, 1girl, solo, long black hair, amber eyes, white sailor dress, hair ribbon, standing, looking at viewer, gentle smile, upper body, outdoors, cherry blossoms, wind, sunlight, depth of field","text_1":"worst quality, low quality, score_1, score_2, score_3, blurry, jpeg artifacts, sepia","seed":42,"unet_name":"anima-base-v1.0.safetensors","clip_name":"qwen_3_06b_base.safetensors","vae_name":"qwen_image_vae.safetensors","lora_name":"anima-turbo-lora-v0.2.safetensors","value":false}},{"id":47,"type":"ResolutionSelector","pos":[996.3680304983536,930.4362094626064],"size":[270,150],"flags":{},"order":0,"mode":0,"showAdvanced":true,"inputs":[{"localized_name":"宽高比","name":"aspect_ratio","type":"COMBO","widget":{"name":"aspect_ratio"},"link":null},{"localized_name":"百万像素","name":"megapixels","type":"FLOAT","widget":{"name":"megapixels"},"link":null},{"localized_name":"倍数","name":"multiple","type":"INT","widget":{"name":"multiple"},"link":null},{"localized_name":"预览","name":"preview","shape":7,"type":"RESOLUTION_PREVIEW","widget":{"name":"preview"},"link":null}],"outputs":[{"localized_name":"宽度","name":"width","type":"INT","links":[36]},{"localized_name":"高度","name":"height","type":"INT","links":[37]}],"properties":{"Node name for S&R":"ResolutionSelector"},"widgets_values":["1:1 (Square)",1,16],"widgets_values_named":{"aspect_ratio":"1:1 (Square)","megapixels":1,"multiple":16}},{"id":48,"type":"SaveImage","pos":[1616.2822998945096,759.5936942746894],"size":[270,58],"flags":{},"order":2,"mode":0,"inputs":[{"localized_name":"图片","name":"images","type":"IMAGE","link":38},{"localized_name":"文件名前缀","name":"filename_prefix","type":"STRING","widget":{"name":"filename_prefix"},"link":null}],"outputs":[{"localized_name":"images","name":"images","type":"IMAGE","links":null}],"properties":{},"widgets_values":["Anima/T2T"],"widgets_values_named":{"filename_prefix":"Anima/T2T"}}],"links":[[36,47,0,46,0,"INT"],[37,47,1,46,1,"INT"],[38,46,0,48,0,"IMAGE"]],"groups":[],"definitions":{"subgraphs":[{"id":"10b50400-c84a-4170-a6a3-3559168ebfe2","version":1,"state":{"lastGroupId":0,"lastNodeId":48,"lastLinkId":38,"lastRerouteId":0},"revision":0,"config":{},"name":"Anima T2T","inputNode":{"id":-10,"bounding":[-188,411.0312126666667,128,88]},"outputNode":{"id":-20,"bounding":[2194.5723666666668,421.0312126666667,128,68]},"inputs":[{"id":"a2df4528-0fca-446c-abc6-5f88a8100e3d","name":"width","type":"INT","linkIds":[10],"localized_name":"宽度","pos":[51,24]},{"id":"3019782d-63ea-4436-b0ca-88ebeaa288a2","name":"height","type":"INT","linkIds":[11],"localized_name":"高度","pos":[51,44]},{"id":"60e31796-9e28-4b99-8ea3-116d658a4bb9","name":"text","type":"STRING","linkIds":[28],"pos":[0,0]},{"id":"c54fdd7e-da3a-4966-a353-cfe292d8f621","name":"text_1","type":"STRING","linkIds":[29],"pos":[0,0]},{"id":"eb751047-edaf-4818-ad56-1a1ebc1a36f9","name":"seed","type":"INT","linkIds":[30],"pos":[0,0]},{"id":"2d718314-a659-4db2-b9b4-91bedc491ff9","name":"unet_name","type":"COMBO","linkIds":[31],"pos":[0,0]},{"id":"06889454-70a8-490e-8dfd-0f4e471cd2d2","name":"clip_name","type":"COMBO","linkIds":[32],"pos":[0,0]},{"id":"ab02516d-4158-4c2d-b329-d35b5fc72715","name":"vae_name","type":"COMBO","linkIds":[33],"pos":[0,0]},{"id":"6ca310c4-292d-41e9-8d7c-9e625db912e0","name":"lora_name","type":"COMBO","linkIds":[34],"pos":[0,0]},{"id":"b780ed5d-9a56-4d74-ae21-433a279bfded","name":"value","type":"BOOLEAN","linkIds":[35],"pos":[0,0]}],"outputs":[{"id":"0a283c9c-8db0-4d33-9d24-40a38f5f100a","name":"IMAGE","type":"IMAGE","linkIds":[9],"localized_name":"图像","pos":[24,24]}],"widgets":[],"nodes":[{"id":10,"type":"UNETLoader","pos":[0,10],"size":[340,90],"flags":{},"order":4,"mode":0,"inputs":[{"localized_name":"UNet名称","name":"unet_name","type":"COMBO","widget":{"name":"unet_name"},"link":31},{"localized_name":"数据类型","name":"weight_dtype","type":"COMBO","widget":{"name":"weight_dtype"},"link":null}],"outputs":[{"localized_name":"模型","name":"MODEL","type":"MODEL","slot_index":0,"links":[12,13]}],"properties":{"Node name for S&R":"UNETLoader"},"widgets_values":["anima-base-v1.0.safetensors","default"],"widgets_values_named":{"unet_name":"anima-base-v1.0.safetensors","weight_dtype":"default"}},{"id":11,"type":"CLIPLoader","pos":[0,170],"size":[340,130],"flags":{},"order":5,"mode":0,"inputs":[{"localized_name":"CLIP名称","name":"clip_name","type":"COMBO","widget":{"name":"clip_name"},"link":32},{"localized_name":"类型","name":"type","type":"COMBO","widget":{"name":"type"},"link":null},{"localized_name":"设备","name":"device","shape":7,"type":"COMBO","widget":{"name":"device"},"link":null}],"outputs":[{"localized_name":"CLIP","name":"CLIP","type":"CLIP","slot_index":0,"links":[1,2]}],"properties":{"Node name for S&R":"CLIPLoader"},"widgets_values":["qwen_3_06b_base.safetensors","stable_diffusion","default"],"widgets_values_named":{"clip_name":"qwen_3_06b_base.safetensors","type":"stable_diffusion","device":"default"}},{"id":12,"type":"VAELoader","pos":[0,380],"size":[300,60],"flags":{},"order":6,"mode":0,"inputs":[{"localized_name":"vae名称","name":"vae_name","type":"COMBO","widget":{"name":"vae_name"},"link":33}],"outputs":[{"localized_name":"VAE","name":"VAE","type":"VAE","slot_index":0,"links":[8]}],"properties":{"Node name for S&R":"VAELoader"},"widgets_values":["qwen_image_vae.safetensors"],"widgets_values_named":{"vae_name":"qwen_image_vae.safetensors"}},{"id":20,"type":"CLIPTextEncode","pos":[400,10],"size":[400,200],"flags":{},"order":7,"mode":0,"inputs":[{"localized_name":"clip","name":"clip","type":"CLIP","link":1},{"localized_name":"文本","name":"text","type":"STRING","widget":{"name":"text"},"link":28}],"outputs":[{"localized_name":"条件","name":"CONDITIONING","type":"CONDITIONING","slot_index":0,"links":[4]}],"title":"Positive","properties":{"Node name for S&R":"CLIPTextEncode"},"widgets_values":["masterpiece, best quality, score_7, newest, highres, safe, 1girl, solo, long black hair, amber eyes, white sailor dress, hair ribbon, standing, looking at viewer, gentle smile, upper body, outdoors, cherry blossoms, wind, sunlight, depth of field"],"widgets_values_named":{"text":"masterpiece, best quality, score_7, newest, highres, safe, 1girl, solo, long black hair, amber eyes, white sailor dress, hair ribbon, standing, looking at viewer, gentle smile, upper body, outdoors, cherry blossoms, wind, sunlight, depth of field"}},{"id":21,"type":"CLIPTextEncode","pos":[400,250],"size":[400,200],"flags":{},"order":8,"mode":0,"inputs":[{"localized_name":"clip","name":"clip","type":"CLIP","link":2},{"localized_name":"文本","name":"text","type":"STRING","widget":{"name":"text"},"link":29}],"outputs":[{"localized_name":"条件","name":"CONDITIONING","type":"CONDITIONING","slot_index":0,"links":[5]}],"title":"Negative","properties":{"Node name for S&R":"CLIPTextEncode"},"widgets_values":["worst quality, low quality, score_1, score_2, score_3, blurry, jpeg artifacts, sepia"],"widgets_values_named":{"text":"worst quality, low quality, score_1, score_2, score_3, blurry, jpeg artifacts, sepia"}},{"id":30,"type":"EmptyLatentImage","pos":[0,510],"size":[320,110],"flags":{},"order":9,"mode":0,"inputs":[{"localized_name":"宽度","name":"width","type":"INT","widget":{"name":"width"},"link":10},{"localized_name":"高度","name":"height","type":"INT","widget":{"name":"height"},"link":11},{"localized_name":"批量大小","name":"batch_size","type":"INT","widget":{"name":"batch_size"},"link":null}],"outputs":[{"localized_name":"Latent","name":"LATENT","type":"LATENT","slot_index":0,"links":[6]}],"properties":{"Node name for S&R":"EmptyLatentImage"},"widgets_values":[1024,1024,1],"widgets_values_named":{"width":1024,"height":1024,"batch_size":1}},{"id":31,"type":"KSampler","pos":[1529.5723666666668,60],"size":[320,270],"flags":{},"order":10,"mode":0,"inputs":[{"localized_name":"模型","name":"model","type":"MODEL","link":15},{"localized_name":"正面条件","name":"positive","type":"CONDITIONING","link":4},{"localized_name":"负面条件","name":"negative","type":"CONDITIONING","link":5},{"localized_name":"Latent图像","name":"latent_image","type":"LATENT","link":6},{"localized_name":"种子","name":"seed","type":"INT","widget":{"name":"seed"},"link":30},{"localized_name":"步数","name":"steps","type":"INT","widget":{"name":"steps"},"link":18},{"localized_name":"cfg","name":"cfg","type":"FLOAT","widget":{"name":"cfg"},"link":21},{"localized_name":"采样器名称","name":"sampler_name","type":"COMBO","widget":{"name":"sampler_name"},"link":null},{"localized_name":"调度器","name":"scheduler","type":"COMBO","widget":{"name":"scheduler"},"link":null},{"localized_name":"降噪","name":"denoise","type":"FLOAT","widget":{"name":"denoise"},"link":null}],"outputs":[{"localized_name":"Latent","name":"LATENT","type":"LATENT","slot_index":0,"links":[7]}],"properties":{"Node name for S&R":"KSampler"},"widgets_values":[42,"fixed",30,4,"euler","simple",1],"widgets_values_named":{"seed":42,"control_after_generate":"fixed","steps":30,"cfg":4,"sampler_name":"euler","scheduler":"simple","denoise":1}},{"id":32,"type":"VAEDecode","pos":[1909.5723666666668,110],"size":[220,50],"flags":{},"order":11,"mode":0,"inputs":[{"localized_name":"Latent","name":"samples","type":"LATENT","link":7},{"localized_name":"vae","name":"vae","type":"VAE","link":8}],"outputs":[{"localized_name":"图像","name":"IMAGE","type":"IMAGE","slot_index":0,"links":[9]}],"properties":{"Node name for S&R":"VAEDecode"}},{"id":35,"type":"LoraLoaderModelOnly","pos":[843.0054075555553,10.626901333333421],"size":[270,82],"flags":{},"order":12,"mode":0,"inputs":[{"localized_name":"模型","name":"model","type":"MODEL","link":13},{"localized_name":"LoRA名称","name":"lora_name","type":"COMBO","widget":{"name":"lora_name"},"link":34},{"localized_name":"模型强度","name":"strength_model","type":"FLOAT","widget":{"name":"strength_model"},"link":null}],"outputs":[{"localized_name":"模型","name":"MODEL","type":"MODEL","links":[14]}],"properties":{"Node name for S&R":"LoraLoaderModelOnly"},"widgets_values":["anima-turbo-lora-v0.2.safetensors",1],"widgets_values_named":{"lora_name":"anima-turbo-lora-v0.2.safetensors","strength_model":1}},{"id":36,"type":"ComfySwitchNode","pos":[1148.3044198888886,12.792142555555643],"size":[270,78],"flags":{},"order":13,"mode":0,"inputs":[{"localized_name":"为假时","name":"on_false","shape":7,"type":"MODEL","link":12},{"localized_name":"为真时","name":"on_true","shape":7,"type":"MODEL","link":14},{"localized_name":"切换","name":"switch","type":"BOOLEAN","widget":{"name":"switch"},"link":22}],"outputs":[{"localized_name":"输出","name":"output","type":"MODEL","links":[15]}],"properties":{"Node name for S&R":"ComfySwitchNode"},"widgets_values":[false],"widgets_values_named":{"switch":false}},{"id":37,"type":"PrimitiveInt","pos":[843.0054075555552,196.83764644444454],"size":[270,82],"flags":{},"order":0,"mode":0,"inputs":[{"localized_name":"数值","name":"value","type":"INT","widget":{"name":"value"},"link":null}],"outputs":[{"localized_name":"整数","name":"INT","type":"INT","links":[16]}],"properties":{"Node name for S&R":"PrimitiveInt"},"widgets_values":[30,"fixed"],"widgets_values_named":{"value":30,"control_after_generate":"fixed"}},{"id":38,"type":"PrimitiveInt","pos":[843.0054075555552,374.3874266666668],"size":[270,82],"flags":{},"order":1,"mode":0,"inputs":[{"localized_name":"数值","name":"value","type":"INT","widget":{"name":"value"},"link":null}],"outputs":[{"localized_name":"整数","name":"INT","type":"INT","links":[17]}],"properties":{"Node name for S&R":"PrimitiveInt"},"widgets_values":[8,"fixed"],"widgets_values_named":{"value":8,"control_after_generate":"fixed"}},{"id":39,"type":"PrimitiveFloat","pos":[843.0054075555552,551.9372068888889],"size":[270,58],"flags":{},"order":2,"mode":0,"inputs":[{"localized_name":"值","name":"value","type":"FLOAT","widget":{"name":"value"},"link":null}],"outputs":[{"localized_name":"浮点","name":"FLOAT","type":"FLOAT","links":[19]}],"properties":{"Node name for S&R":"PrimitiveFloat"},"widgets_values":[4],"widgets_values_named":{"value":4}},{"id":40,"type":"PrimitiveFloat","pos":[843.0054075555552,709.999816111111],"size":[270,58],"flags":{},"order":3,"mode":0,"inputs":[{"localized_name":"值","name":"value","type":"FLOAT","widget":{"name":"value"},"link":null}],"outputs":[{"localized_name":"浮点","name":"FLOAT","type":"FLOAT","links":[20]}],"properties":{"Node name for S&R":"PrimitiveFloat"},"widgets_values":[1],"widgets_values_named":{"value":1}},{"id":41,"type":"ComfySwitchNode","pos":[1148.3044198888886,305.0997075555557],"size":[270,78],"flags":{},"order":14,"mode":0,"inputs":[{"localized_name":"为假时","name":"on_false","shape":7,"type":"INT","link":16},{"localized_name":"为真时","name":"on_true","shape":7,"type":"INT","link":17},{"localized_name":"切换","name":"switch","type":"BOOLEAN","widget":{"name":"switch"},"link":23}],"outputs":[{"localized_name":"输出","name":"output","type":"INT","links":[18]}],"properties":{"Node name for S&R":"ComfySwitchNode"},"widgets_values":[false],"widgets_values_named":{"switch":false}},{"id":42,"type":"ComfySwitchNode","pos":[1148.3044198888886,640.712097],"size":[270,78],"flags":{},"order":15,"mode":0,"inputs":[{"localized_name":"为假时","name":"on_false","shape":7,"type":"FLOAT","link":19},{"localized_name":"为真时","name":"on_true","shape":7,"type":"FLOAT","link":20},{"localized_name":"切换","name":"switch","type":"BOOLEAN","widget":{"name":"switch"},"link":24}],"outputs":[{"localized_name":"输出","name":"output","type":"FLOAT","links":[21]}],"properties":{"Node name for S&R":"ComfySwitchNode"},"widgets_values":[false],"widgets_values_named":{"switch":false}},{"id":43,"type":"PrimitiveBoolean","pos":[843.0054075555552,868.0624253333334],"size":[270,58],"flags":{},"order":16,"mode":0,"inputs":[{"localized_name":"值","name":"value","type":"BOOLEAN","widget":{"name":"value"},"link":35}],"outputs":[{"localized_name":"布尔","name":"BOOLEAN","type":"BOOLEAN","links":[22,23,24]}],"properties":{"Node name for S&R":"PrimitiveBoolean"},"widgets_values":[false],"widgets_values_named":{"value":false}}],"groups":[],"links":[{"id":1,"origin_id":11,"origin_slot":0,"target_id":20,"target_slot":0,"type":"CLIP"},{"id":2,"origin_id":11,"origin_slot":0,"target_id":21,"target_slot":0,"type":"CLIP"},{"id":15,"origin_id":36,"origin_slot":0,"target_id":31,"target_slot":0,"type":"MODEL"},{"id":4,"origin_id":20,"origin_slot":0,"target_id":31,"target_slot":1,"type":"CONDITIONING"},{"id":5,"origin_id":21,"origin_slot":0,"target_id":31,"target_slot":2,"type":"CONDITIONING"},{"id":6,"origin_id":30,"origin_slot":0,"target_id":31,"target_slot":3,"type":"LATENT"},{"id":18,"origin_id":41,"origin_slot":0,"target_id":31,"target_slot":5,"type":"INT"},{"id":21,"origin_id":42,"origin_slot":0,"target_id":31,"target_slot":6,"type":"FLOAT"},{"id":7,"origin_id":31,"origin_slot":0,"target_id":32,"target_slot":0,"type":"LATENT"},{"id":8,"origin_id":12,"origin_slot":0,"target_id":32,"target_slot":1,"type":"VAE"},{"id":13,"origin_id":10,"origin_slot":0,"target_id":35,"target_slot":0,"type":"MODEL"},{"id":12,"origin_id":10,"origin_slot":0,"target_id":36,"target_slot":0,"type":"MODEL"},{"id":14,"origin_id":35,"origin_slot":0,"target_id":36,"target_slot":1,"type":"MODEL"},{"id":22,"origin_id":43,"origin_slot":0,"target_id":36,"target_slot":2,"type":"BOOLEAN"},{"id":16,"origin_id":37,"origin_slot":0,"target_id":41,"target_slot":0,"type":"INT"},{"id":17,"origin_id":38,"origin_slot":0,"target_id":41,"target_slot":1,"type":"INT"},{"id":23,"origin_id":43,"origin_slot":0,"target_id":41,"target_slot":2,"type":"BOOLEAN"},{"id":19,"origin_id":39,"origin_slot":0,"target_id":42,"target_slot":0,"type":"FLOAT"},{"id":20,"origin_id":40,"origin_slot":0,"target_id":42,"target_slot":1,"type":"FLOAT"},{"id":24,"origin_id":43,"origin_slot":0,"target_id":42,"target_slot":2,"type":"BOOLEAN"},{"id":10,"origin_id":-10,"origin_slot":0,"target_id":30,"target_slot":0,"type":"INT"},{"id":11,"origin_id":-10,"origin_slot":1,"target_id":30,"target_slot":1,"type":"INT"},{"id":9,"origin_id":32,"origin_slot":0,"target_id":-20,"target_slot":0,"type":"IMAGE"},{"id":28,"origin_id":-10,"origin_slot":2,"target_id":20,"target_slot":1,"type":"STRING"},{"id":29,"origin_id":-10,"origin_slot":3,"target_id":21,"target_slot":1,"type":"STRING"},{"id":30,"origin_id":-10,"origin_slot":4,"target_id":31,"target_slot":4,"type":"INT"},{"id":31,"origin_id":-10,"origin_slot":5,"target_id":10,"target_slot":0,"type":"COMBO"},{"id":32,"origin_id":-10,"origin_slot":6,"target_id":11,"target_slot":0,"type":"COMBO"},{"id":33,"origin_id":-10,"origin_slot":7,"target_id":12,"target_slot":0,"type":"COMBO"},{"id":34,"origin_id":-10,"origin_slot":8,"target_id":35,"target_slot":1,"type":"COMBO"},{"id":35,"origin_id":-10,"origin_slot":9,"target_id":43,"target_slot":0,"type":"BOOLEAN"}],"extra":{}}]},"config":{},"version":0.4};
const L7A_BASE = L7A_BASE_RAW;

/** 打开 T2T 时的视图（T2T-built-r3b.json 的 extra.ds；整幅画布用，82%） */
export const L7A_VIEW = { scale: 0.8194681508054829, anchor: [[0, 0], [-396.1288, -182.2877]] };

/** 课文里出现的常量 */
export const PREFIX_KSAMPLER = 'Anima/L7_ksampler', PREFIX_GUIDER = 'Anima/L7_guider', PREFIX_TWO = 'Anima/L7_two', PREFIX_BASE = 'Anima/L7_base', PREFIX_SPLIT = 'Anima/L7_split';
/** 这一课要碰的节点（外层） */
export const SG_ID = 46, RS_ID = 47, SAVE1_ID = 48, KS_ID = 49, EMPTY_ID = 51, DEC1_ID = 52, SEL_ID = 54, SCHED_ID = 55, NOISE_ID = 56, GUIDER1_ID = 57, SCA0_ID = 58, DEC2_ID = 59, SAVE2_ID = 60, CMP_ID = 61, KSA1_ID = 62, CFO_ID = 63, KSA2_ID = 64, SPLIT_ID = 65, GUIDER2_ID = 66, SCA1_ID = 67, DISNOISE_ID = 68, CFGG_ID = 69, SCA2_ID = 70;
/** 五个新口：拖上去的步、改名的步、定义里的输出、内层线 id、来源内层节点 */
export const PORTS = [
  { step: 6, labelStep: 13, from: 35, type: 'MODEL', name: 'MODEL', label: 'turbo', linkId: 39, outUuid: '90bd0c85-a3f0-4322-a0e6-e4af2816ae75' },
  { step: 7, labelStep: 14, from: 10, type: 'MODEL', name: 'MODEL_1', label: 'base', linkId: 40, outUuid: '79f893c9-2271-4549-927d-46e3e8c64143' },
  { step: 8, labelStep: 15, from: 20, type: 'CONDITIONING', name: 'CONDITIONING', label: 'positive', linkId: 41, outUuid: 'e0b33fda-1804-415b-85f2-07fd4d2a67c3' },
  { step: 9, labelStep: 16, from: 21, type: 'CONDITIONING', name: 'CONDITIONING_1', label: 'negative', linkId: 42, outUuid: '8e436bb8-be83-4759-b533-ee65c13f2ad3' },
  { step: 10, labelStep: null, from: 12, type: 'VAE', name: 'VAE', label: null, linkId: 43, outUuid: '77a498f5-02ae-45c5-9c14-315b26b6ce3f' },
];
/** 实例右边的六个口（真名；显示名见 PORTS） */
export const OUTER_OUTPUTS = ['IMAGE', 'MODEL', 'MODEL_1', 'CONDITIONING', 'CONDITIONING_1', 'VAE'];
/** 摆位（图坐标） */
export const L7A_POS = {
  ks: [1346, 1280], empty: [1020, 1310], dec1: [1680, 1310], sel: [640, 1390], sched: [640, 1500], noise: [640, 1660], guider1: [640, 1790], sca0: [640, 1880],
  dec2: [1680, 1390], save2: [1880, 1390], cmp: [1960, 720], ksa1: [1346, 1600], cfo: [1020, 1620], ksa2: [1346, 2000],
  split: [640, 2040], guider2: [640, 2170], sca1: [900, 2170], disnoise: [900, 2330], cfgg: [1150, 2330], sca2: [1500, 2330],
};

/** 这一课新加的节点体（2026-12-10 从 39 走查终态 figures-out/coldrun/l7xx/baseline/L7-39-probe.json 序列化抄来的；pos 摆位在 add() 里给，
 *  widgets 是走查改过的终值，l7aStage 按 step 改回各步该有的值；62 / 64 的 showAdvanced 终态 true，刚放下 / 刚贴出时按课文改） */
const BODIES = {"49":{"id":49,"type":"KSampler","pos":[888.4950839865091,506.48198542288935],"size":[270,262],"flags":{},"order":13,"mode":0,"inputs":[{"localized_name":"模型","name":"model","type":"MODEL","link":47},{"localized_name":"正面条件","name":"positive","type":"CONDITIONING","link":48},{"localized_name":"负面条件","name":"negative","type":"CONDITIONING","link":49},{"localized_name":"Latent图像","name":"latent_image","type":"LATENT","link":50},{"localized_name":"种子","name":"seed","type":"INT","widget":{"name":"seed"},"link":null},{"localized_name":"步数","name":"steps","type":"INT","widget":{"name":"steps"},"link":null},{"localized_name":"cfg","name":"cfg","type":"FLOAT","widget":{"name":"cfg"},"link":null},{"localized_name":"采样器名称","name":"sampler_name","type":"COMBO","widget":{"name":"sampler_name"},"link":null},{"localized_name":"调度器","name":"scheduler","type":"COMBO","widget":{"name":"scheduler"},"link":null},{"localized_name":"降噪","name":"denoise","type":"FLOAT","widget":{"name":"denoise"},"link":null}],"outputs":[{"localized_name":"Latent","name":"LATENT","type":"LATENT","links":[51]}],"properties":{"Node name for S&R":"KSampler"},"widgets_values":[42,"fixed",30,4,"euler","simple",1],"widgets_values_named":{"seed":42,"control_after_generate":"fixed","steps":30,"cfg":4,"sampler_name":"euler","scheduler":"simple","denoise":1}},"51":{"id":51,"type":"EmptyLatentImage","pos":[539.4882315311927,546.7520068600412],"size":[270,106],"flags":{},"order":1,"mode":0,"inputs":[{"localized_name":"宽度","name":"width","type":"INT","widget":{"name":"width"},"link":null},{"localized_name":"高度","name":"height","type":"INT","widget":{"name":"height"},"link":null},{"localized_name":"批量大小","name":"batch_size","type":"INT","widget":{"name":"batch_size"},"link":null}],"outputs":[{"localized_name":"Latent","name":"LATENT","type":"LATENT","links":[50,59,71,86]}],"properties":{"Node name for S&R":"EmptyLatentImage"},"widgets_values":[1024,1024,1],"widgets_values_named":{"width":1024,"height":1024,"batch_size":1}},"52":{"id":52,"type":"VAEDecode","pos":[1339.1110468392362,535.7692737408178],"size":[140,46],"flags":{},"order":17,"mode":0,"inputs":[{"localized_name":"Latent","name":"samples","type":"LATENT","link":51},{"localized_name":"vae","name":"vae","type":"VAE","link":52}],"outputs":[{"localized_name":"图像","name":"IMAGE","type":"IMAGE","links":[53]}],"properties":{"Node name for S&R":"VAEDecode"}},"54":{"id":54,"type":"KSamplerSelect","pos":[-41.02243204054997,246.9111896684475],"size":[270,58],"flags":{},"order":2,"mode":0,"inputs":[{"localized_name":"采样器名称","name":"sampler_name","type":"COMBO","widget":{"name":"sampler_name"},"link":null}],"outputs":[{"localized_name":"采样器","name":"SAMPLER","type":"SAMPLER","links":[57,84,89]}],"properties":{"Node name for S&R":"KSamplerSelect"},"widgets_values":["euler"],"widgets_values_named":{"sampler_name":"euler"}},"55":{"id":55,"type":"BasicScheduler","pos":[434.4322877274231,339.2637721643122],"size":[270,106],"flags":{},"order":11,"mode":0,"inputs":[{"localized_name":"模型","name":"model","type":"MODEL","link":54},{"localized_name":"调度器","name":"scheduler","type":"COMBO","widget":{"name":"scheduler"},"link":null},{"localized_name":"步数","name":"steps","type":"INT","widget":{"name":"steps"},"link":null},{"localized_name":"降噪","name":"denoise","type":"FLOAT","widget":{"name":"denoise"},"link":null}],"outputs":[{"localized_name":"Sigmas","name":"SIGMAS","type":"SIGMAS","links":[58,81]}],"properties":{"Node name for S&R":"BasicScheduler"},"widgets_values":["simple",30,1],"widgets_values_named":{"scheduler":"simple","steps":30,"denoise":1}},"56":{"id":56,"type":"RandomNoise","pos":[722.362941003059,1093.789740491748],"size":[270,82],"flags":{},"order":3,"mode":0,"inputs":[{"localized_name":"噪波随机种","name":"noise_seed","type":"INT","widget":{"name":"noise_seed"},"link":null}],"outputs":[{"localized_name":"噪波","name":"NOISE","type":"NOISE","links":[55,82]}],"properties":{"Node name for S&R":"RandomNoise"},"widgets_values":[42,"fixed"],"widgets_values_named":{"noise_seed":42,"control_after_generate":"fixed"}},"57":{"id":57,"type":"BasicGuider","pos":[593.9326046999397,1257.6887277409573],"size":[140,46],"flags":{},"order":12,"mode":0,"inputs":[{"localized_name":"模型","name":"model","type":"MODEL","link":63},{"localized_name":"条件","name":"conditioning","type":"CONDITIONING","link":64}],"outputs":[{"localized_name":"引导器","name":"GUIDER","type":"GUIDER","links":[56]}],"properties":{"Node name for S&R":"BasicGuider"}},"58":{"id":58,"type":"SamplerCustomAdvanced","pos":[179.73909483022265,727.6010122232523],"size":[179.9,106],"flags":{},"order":16,"mode":0,"inputs":[{"localized_name":"噪波","name":"noise","type":"NOISE","link":55},{"localized_name":"引导器","name":"guider","type":"GUIDER","link":56},{"localized_name":"采样器","name":"sampler","type":"SAMPLER","link":57},{"localized_name":"西格玛","name":"sigmas","type":"SIGMAS","link":58},{"localized_name":"Latent图像","name":"latent_image","type":"LATENT","link":59}],"outputs":[{"localized_name":"Latent","name":"output","type":"LATENT","links":null},{"localized_name":"降噪Latent","name":"denoised_output","type":"LATENT","links":null}],"properties":{"Node name for S&R":"SamplerCustomAdvanced"}},"59":{"id":59,"type":"VAEDecode","pos":[958.6447655157449,1421.5877149901662],"size":[140,46],"flags":{},"order":20,"mode":0,"inputs":[{"localized_name":"Latent","name":"samples","type":"LATENT","link":92},{"localized_name":"vae","name":"vae","type":"VAE","link":61}],"outputs":[{"localized_name":"图像","name":"IMAGE","type":"IMAGE","links":[62]}],"properties":{"Node name for S&R":"VAEDecode"}},"60":{"id":60,"type":"SaveImage","pos":[740.0817504354059,1585.486702239375],"size":[270,58],"flags":{},"order":21,"mode":0,"inputs":[{"localized_name":"图片","name":"images","type":"IMAGE","link":62},{"localized_name":"文件名前缀","name":"filename_prefix","type":"STRING","widget":{"name":"filename_prefix"},"link":null}],"outputs":[{"localized_name":"images","name":"images","type":"IMAGE","links":[66]}],"properties":{},"widgets_values":["Anima/L7_split"],"widgets_values_named":{"filename_prefix":"Anima/L7_split"}},"61":{"id":61,"type":"ImageCompare","pos":[1908.458543672015,120.67272646727349],"size":[400,350],"flags":{},"order":22,"mode":0,"inputs":[{"localized_name":"image_a","name":"image_a","shape":7,"type":"IMAGE","link":65},{"localized_name":"image_b","name":"image_b","shape":7,"type":"IMAGE","link":66},{"localized_name":"compare_view","name":"compare_view","type":"IMAGECOMPARE","widget":{"name":"compare_view"},"link":null}],"outputs":[],"properties":{"Node name for S&R":"ImageCompare"},"widgets_values":[],"widgets_values_named":{}},"62":{"id":62,"type":"KSamplerAdvanced","pos":[1053.8228027841608,1731.5782860090899],"size":[270,334],"flags":{},"order":14,"mode":0,"showAdvanced":true,"inputs":[{"localized_name":"模型","name":"model","type":"MODEL","link":68},{"localized_name":"正面条件","name":"positive","type":"CONDITIONING","link":69},{"localized_name":"负面条件","name":"negative","type":"CONDITIONING","link":70},{"localized_name":"Latent图像","name":"latent_image","type":"LATENT","link":71},{"localized_name":"添加噪波","name":"add_noise","type":"COMBO","widget":{"name":"add_noise"},"link":null},{"localized_name":"随机种","name":"noise_seed","type":"INT","widget":{"name":"noise_seed"},"link":null},{"localized_name":"步数","name":"steps","type":"INT","widget":{"name":"steps"},"link":null},{"localized_name":"cfg","name":"cfg","type":"FLOAT","widget":{"name":"cfg"},"link":null},{"localized_name":"采样器名称","name":"sampler_name","type":"COMBO","widget":{"name":"sampler_name"},"link":null},{"localized_name":"调度器","name":"scheduler","type":"COMBO","widget":{"name":"scheduler"},"link":null},{"localized_name":"开始步数","name":"start_at_step","type":"INT","widget":{"name":"start_at_step"},"link":null},{"localized_name":"结束步数","name":"end_at_step","type":"INT","widget":{"name":"end_at_step"},"link":null},{"localized_name":"返回剩余噪波","name":"return_with_leftover_noise","type":"COMBO","widget":{"name":"return_with_leftover_noise"},"link":null}],"outputs":[{"localized_name":"Latent","name":"LATENT","type":"LATENT","links":[79]}],"properties":{"Node name for S&R":"KSamplerAdvanced"},"widgets_values":["enable",42,"fixed",30,1,"euler","simple",0,15,"enable"],"widgets_values_named":{"add_noise":"enable","noise_seed":42,"control_after_generate":"fixed","steps":30,"cfg":1,"sampler_name":"euler","scheduler":"simple","start_at_step":0,"end_at_step":15,"return_with_leftover_noise":"enable"}},"63":{"id":63,"type":"CFGOverride","pos":[819.7720958573859,1929.8960605806315],"size":[270,106],"flags":{},"order":10,"mode":0,"inputs":[{"localized_name":"模型","name":"model","type":"MODEL","link":73},{"localized_name":"cfg","name":"cfg","type":"FLOAT","widget":{"name":"cfg"},"link":null},{"localized_name":"起始百分比","name":"start_percent","type":"FLOAT","widget":{"name":"start_percent"},"link":null},{"localized_name":"结束百分比","name":"end_percent","type":"FLOAT","widget":{"name":"end_percent"},"link":null}],"outputs":[{"localized_name":"模型","name":"MODEL","type":"MODEL","links":[68]}],"properties":{"Node name for S&R":"CFGOverride"},"widgets_values":[1,0,0.5],"widgets_values_named":{"cfg":1,"start_percent":0,"end_percent":0.5}},"64":{"id":64,"type":"KSamplerAdvanced","pos":[1899.908156653293,1680.683731575132],"size":[270,334],"flags":{},"order":18,"mode":0,"showAdvanced":true,"inputs":[{"localized_name":"模型","name":"model","type":"MODEL","link":78},{"localized_name":"正面条件","name":"positive","type":"CONDITIONING","link":75},{"localized_name":"负面条件","name":"negative","type":"CONDITIONING","link":76},{"localized_name":"Latent图像","name":"latent_image","type":"LATENT","link":79},{"localized_name":"添加噪波","name":"add_noise","type":"COMBO","widget":{"name":"add_noise"},"link":null},{"localized_name":"随机种","name":"noise_seed","type":"INT","widget":{"name":"noise_seed"},"link":null},{"localized_name":"步数","name":"steps","type":"INT","widget":{"name":"steps"},"link":null},{"localized_name":"cfg","name":"cfg","type":"FLOAT","widget":{"name":"cfg"},"link":null},{"localized_name":"采样器名称","name":"sampler_name","type":"COMBO","widget":{"name":"sampler_name"},"link":null},{"localized_name":"调度器","name":"scheduler","type":"COMBO","widget":{"name":"scheduler"},"link":null},{"localized_name":"开始步数","name":"start_at_step","type":"INT","widget":{"name":"start_at_step"},"link":null},{"localized_name":"结束步数","name":"end_at_step","type":"INT","widget":{"name":"end_at_step"},"link":null},{"localized_name":"返回剩余噪波","name":"return_with_leftover_noise","type":"COMBO","widget":{"name":"return_with_leftover_noise"},"link":null}],"outputs":[{"localized_name":"Latent","name":"LATENT","type":"LATENT","links":[]}],"properties":{"Node name for S&R":"KSamplerAdvanced"},"widgets_values":["disable",42,"fixed",30,4,"euler","simple",15,30,"disable"],"widgets_values_named":{"add_noise":"disable","noise_seed":42,"control_after_generate":"fixed","steps":30,"cfg":4,"sampler_name":"euler","scheduler":"simple","start_at_step":15,"end_at_step":30,"return_with_leftover_noise":"disable"}},"65":{"id":65,"type":"SplitSigmas","pos":[1662.6530107789413,2254.2760472081823],"size":[270,78],"flags":{},"order":15,"mode":0,"inputs":[{"localized_name":"Sigmas","name":"sigmas","type":"SIGMAS","link":81},{"localized_name":"步数","name":"step","type":"INT","widget":{"name":"step"},"link":null}],"outputs":[{"localized_name":"高Sigmas","name":"high_sigmas","type":"SIGMAS","links":[85]},{"localized_name":"低Sigmas","name":"low_sigmas","type":"SIGMAS","links":[90]}],"properties":{"Node name for S&R":"SplitSigmas"},"widgets_values":[15],"widgets_values_named":{"step":15}},"66":{"id":66,"type":"BasicGuider","pos":[2079.600954718571,2542.0172716453126],"size":[140,46],"flags":{},"order":4,"mode":0,"inputs":[{"localized_name":"模型","name":"model","type":"MODEL","link":88},{"localized_name":"条件","name":"conditioning","type":"CONDITIONING","link":87}],"outputs":[{"localized_name":"引导器","name":"GUIDER","type":"GUIDER","links":[83]}],"properties":{"Node name for S&R":"BasicGuider"}},"67":{"id":67,"type":"SamplerCustomAdvanced","pos":[1926.4814624170892,2805.978229600034],"size":[179.9,106],"flags":{},"order":5,"mode":0,"inputs":[{"localized_name":"噪波","name":"noise","type":"NOISE","link":82},{"localized_name":"引导器","name":"guider","type":"GUIDER","link":83},{"localized_name":"采样器","name":"sampler","type":"SAMPLER","link":84},{"localized_name":"西格玛","name":"sigmas","type":"SIGMAS","link":85},{"localized_name":"Latent图像","name":"latent_image","type":"LATENT","link":86}],"outputs":[{"localized_name":"Latent","name":"output","type":"LATENT","links":[91]},{"localized_name":"降噪Latent","name":"denoised_output","type":"LATENT","links":null}],"properties":{"Node name for S&R":"SamplerCustomAdvanced"}},"68":{"id":68,"type":"DisableNoise","pos":[2072.4668747738488,3069.9391875547567],"size":[140,26],"flags":{},"order":6,"mode":0,"inputs":[],"outputs":[{"localized_name":"噪波","name":"NOISE","type":"NOISE","links":[93]}],"properties":{"Node name for S&R":"DisableNoise"}},"69":{"id":69,"type":"CFGGuider","pos":[1805.3346096733853,3333.900145509478],"size":[270,98],"flags":{},"order":7,"mode":0,"inputs":[{"localized_name":"模型","name":"model","type":"MODEL","link":95},{"localized_name":"正面条件","name":"positive","type":"CONDITIONING","link":96},{"localized_name":"负面条件","name":"negative","type":"CONDITIONING","link":97},{"localized_name":"CFG","name":"cfg","type":"FLOAT","widget":{"name":"cfg"},"link":null}],"outputs":[{"localized_name":"引导器","name":"GUIDER","type":"GUIDER","links":[94]}],"properties":{"Node name for S&R":"CFGGuider"},"widgets_values":[4],"widgets_values_named":{"cfg":4}},"70":{"id":70,"type":"SamplerCustomAdvanced","pos":[930.0882968042188,1678.7935983339285],"size":[179.9,106],"flags":{},"order":8,"mode":0,"inputs":[{"localized_name":"噪波","name":"noise","type":"NOISE","link":93},{"localized_name":"引导器","name":"guider","type":"GUIDER","link":94},{"localized_name":"采样器","name":"sampler","type":"SAMPLER","link":89},{"localized_name":"西格玛","name":"sigmas","type":"SIGMAS","link":90},{"localized_name":"Latent图像","name":"latent_image","type":"LATENT","link":91}],"outputs":[{"localized_name":"Latent","name":"output","type":"LATENT","links":[92]},{"localized_name":"降噪Latent","name":"denoised_output","type":"LATENT","links":null}],"properties":{"Node name for S&R":"SamplerCustomAdvanced"}}};

const clone = (o) => structuredClone(o);

/** 1.61.16 载入时把带控件的输入按 /object_info 的顺序重排（03-03 存的这份是 1.59 的顺序，控件在链接口后面），
 *  内层定义里按旧下标接的线就接错了槽（Positive 的 clip 接到 text、实例的种子接到 sampler_name——票 40 run 1 被 /prompt 400 拒掉的原因）。
 *  载入前把内层各节点的 inputs 排成新顺序、内层线的 target_slot 一起重映射（控件之间的相对顺序不变，widgets_values 不用动；外层新节点体本来就是 1.61.16 序列化的，不用排） */
const LIVE_INPUT_ORDER = {
  20: ['text', 'clip'], 21: ['text', 'clip'],
  31: ['model', 'seed', 'steps', 'cfg', 'sampler_name', 'scheduler', 'positive', 'negative', 'latent_image', 'denoise'],
  36: ['switch', 'on_false', 'on_true'], 41: ['switch', 'on_false', 'on_true'], 42: ['switch', 'on_false', 'on_true'],
};
function toLiveOrder(wf) {
  const sg = wf.definitions.subgraphs[0];
  const map = {}; // 节点 id：旧下标 → 新下标
  for (const [id, order] of Object.entries(LIVE_INPUT_ORDER)) {
    const n = sg.nodes.find((x) => x.id === Number(id));
    if (!n) throw new Error(`l7a-stage：内层节点 ${id} 不在基线里`);
    const oldIdx = {};
    n.inputs.forEach((i, k) => (oldIdx[i.name] = k));
    if (order.length !== n.inputs.length || order.some((nm) => !(nm in oldIdx))) throw new Error(`l7a-stage：节点 ${id} 的输入与 1.61.16 顺序表对不上：${n.inputs.map((i) => i.name).join(',')}`);
    const m = {};
    order.forEach((nm, k) => (m[oldIdx[nm]] = k));
    map[Number(id)] = m;
    n.inputs = order.map((nm) => n.inputs[oldIdx[nm]]);
  }
  for (const l of sg.links) {
    const m = map[l.target_id];
    if (m) l.target_slot = m[l.target_slot];
  }
  return wf;
}

/** 控件值按名字改（widgets_values 和 widgets_values_named 一起）。种子类控件后面跟着一格 control_after_generate（没有输入口、占一位），
 *  在它之后的控件下标都要多挪一格（39 / 37 的坑） */
function setW(n, name, v) {
  const k = n.inputs.findIndex((i) => i.widget?.name === name);
  if (k < 0) throw new Error(`l7a-stage：节点 ${n.id}（${n.type}）没有控件 ${name}`);
  let idx = n.inputs.slice(0, k + 1).filter((i) => i.widget).length - 1;
  const seedK = n.inputs.findIndex((i) => i.widget?.name === 'seed' || i.widget?.name === 'noise_seed');
  if (seedK >= 0 && k > seedK) idx += 1; // 种子的 control_after_generate 占一格
  n.widgets_values[idx] = v;
  if (n.widgets_values_named) n.widgets_values_named[name] = v;
}
/** 种子行的控制下拉（control_after_generate 占一格、没有输入口，跟在种子后面） */
function setSeedCtl(n, name, v) {
  const k = n.inputs.findIndex((i) => i.widget?.name === name);
  if (k < 0) throw new Error(`l7a-stage：节点 ${n.id} 没有 ${name} 控件`);
  const idx = n.inputs.slice(0, k + 1).filter((i) => i.widget).length - 1;
  n.widgets_values[idx + 1] = v;
  if (n.widgets_values_named) n.widgets_values_named.control_after_generate = v;
}
/** K采样器（高级）的九个控件一键设（widgets_values = [add_noise, seed, control, steps, cfg, sampler, scheduler, start, end, return]） */
function setKSA(n, { addNoise, seed, ctl, steps, cfg, start, end, ret }) {
  const v = n.widgets_values;
  if (addNoise != null) { v[0] = addNoise; if (n.widgets_values_named) n.widgets_values_named.add_noise = addNoise; }
  if (seed != null) { v[1] = seed; if (n.widgets_values_named) n.widgets_values_named.noise_seed = seed; }
  if (ctl != null) { v[2] = ctl; if (n.widgets_values_named) n.widgets_values_named.control_after_generate = ctl; }
  if (steps != null) { v[3] = steps; if (n.widgets_values_named) n.widgets_values_named.steps = steps; }
  if (cfg != null) { v[4] = cfg; if (n.widgets_values_named) n.widgets_values_named.cfg = cfg; }
  if (start != null) { v[7] = start; if (n.widgets_values_named) n.widgets_values_named.start_at_step = start; }
  if (end != null) { v[8] = end; if (n.widgets_values_named) n.widgets_values_named.end_at_step = end; }
  if (ret != null) { v[9] = ret; if (n.widgets_values_named) n.widgets_values_named.return_with_leftover_noise = ret; }
}
/** 让外层各节点的 inputs[].link / outputs[].links 和 links 数组对齐（没接着线的输出前端序列化成 links: null） */
function syncOuter(wf) {
  for (const n of wf.nodes) {
    for (const i of n.inputs || []) i.link = null;
    for (const o of n.outputs || []) o.links = Array.isArray(o.links) ? [] : null;
  }
  for (const [id, o, os, t, ts] of wf.links) {
    const a = wf.nodes.find((n) => n.id === o), b = wf.nodes.find((n) => n.id === t);
    if (!a || !b) throw new Error(`l7a-stage：连线 ${id} 的两头不在图里（${o} → ${t}）`);
    const links = a.outputs[os].links;
    if (Array.isArray(links)) links.push(id); else a.outputs[os].links = [id];
    b.inputs[ts].link = id;
  }
}
/** 子图定义里的内层连线对齐（inputs[].link / outputs[].links / 输入口与输出口的 linkIds） */
function syncInner(sg) {
  for (const n of sg.nodes) {
    for (const i of n.inputs || []) i.link = null;
    for (const o of n.outputs || []) if (o.links) o.links = [];
  }
  for (const i of sg.inputs) i.linkIds = [];
  for (const o of sg.outputs) o.linkIds = [];
  for (const l of sg.links) {
    if (l.origin_id === -10) { sg.inputs[l.origin_slot].linkIds.push(l.id); continue; }
    const a = sg.nodes.find((n) => n.id === l.origin_id), b = l.target_id === -20 ? null : sg.nodes.find((n) => n.id === l.target_id);
    if (!a || (l.target_id !== -20 && !b)) throw new Error(`l7a-stage：内层连线 ${l.id} 的两头不在子图里（${l.origin_id} → ${l.target_id}）`);
    (a.outputs[l.origin_slot].links ||= []).push(l.id);
    if (l.target_id === -20) sg.outputs[l.target_slot].linkIds.push(l.id);
    else b.inputs[l.target_slot].link = l.id;
  }
}

/** 课文第 step 步做完之后 L7 的样子 */
export function l7aStage(step = 117) {
  const wf = toLiveOrder(clone(L7A_BASE));
  const sg = wf.definitions.subgraphs[0];
  const s = step;
  const node = (id) => wf.nodes.find((n) => n.id === id);
  const add = (id, pos) => {
    if (node(id)) throw new Error(`l7a-stage：节点 ${id} 已经在图里`);
    const n = clone(BODIES[id]);
    n.id = id;
    n.pos = [...pos];
    wf.nodes.push(n);
    wf.last_node_id = Math.max(wf.last_node_id, id);
    return n;
  };
  const drop = (id) => { wf.links = wf.links.filter((l) => l[0] !== id); };
  const wire = (id, o, os, t, ts) => {
    const a = node(o), b = node(t);
    const type = a.outputs[os].type;
    if (b.inputs[ts].type !== type && b.inputs[ts].type !== 'COMFY_MATCHTYPE_V3') throw new Error(`l7a-stage：连线 ${id}（${o}.${os} → ${t}.${ts}）类型不符：${type} vs ${b.inputs[ts].type}`);
    wf.links.push([id, o, os, t, ts, type]);
    wf.last_link_id = Math.max(wf.last_link_id, id);
  };

  // ---- 露口段（第 6–10 步拖上去、第 13–16 步改显示名；定义的 outputs + 内层线 + 实例的 outputs 一起改）----
  for (const [i, p] of PORTS.entries()) {
    if (s >= p.step) {
      sg.outputs.splice(1 + i, 0, { id: p.outUuid, name: p.name, type: p.type, linkIds: [p.linkId], pos: [2218.5723666666668, 465.0312126666667 + 20 * i] });
      sg.links.push({ id: p.linkId, origin_id: p.from, origin_slot: 0, target_id: -20, target_slot: 1 + i, type: p.type });
      node(SG_ID).outputs.splice(1 + i, 0, { name: p.name, type: p.type, links: [] });
      sg.state.lastLinkId = Math.max(sg.state.lastLinkId, p.linkId);
    }
  }
  // 改显示名（第 13–16 步）：定义与实例的 label 一起改
  for (const [i, p] of PORTS.entries()) {
    if (p.label && s >= p.step && s >= (p.labelStep ?? Infinity)) {
      const o = sg.outputs[1 + i];
      if (o && o.name === p.name) o.label = p.label;
      const io = node(SG_ID).outputs[1 + i];
      if (io && io.name === p.name) io.label = p.label;
    }
  }
  if (s >= 17) node(SG_ID).size = [210, 434];

  // ---- 拆开采样器（第 18–57 步）----
  if (s >= 19) {
    const ks = add(KS_ID, L7A_POS.ks);
    // 刚放下是默认（种子 0 随机值 / 20 步 / cfg 8），第 23 / 24 步才改
    if (s < 23) { setW(ks, 'seed', 0); setSeedCtl(ks, 'seed', 'randomize'); } else { setW(ks, 'seed', 42); setSeedCtl(ks, 'seed', 'fixed'); }
    if (s < 24) { setW(ks, 'steps', 20); setW(ks, 'cfg', 8); } else { setW(ks, 'steps', 30); setW(ks, 'cfg', 1); }
  }
  if (s >= 20) wire(47, SG_ID, 2, KS_ID, 0);
  if (s >= 21) wire(48, SG_ID, 3, KS_ID, 1);
  if (s >= 22) wire(49, SG_ID, 4, KS_ID, 2);
  if (s >= 25) add(EMPTY_ID, L7A_POS.empty);
  if (s >= 26) wire(50, EMPTY_ID, 0, KS_ID, 3);
  if (s >= 27) add(DEC1_ID, L7A_POS.dec1);
  if (s >= 28) wire(51, KS_ID, 0, DEC1_ID, 0);
  if (s >= 29) wire(52, SG_ID, 5, DEC1_ID, 1);
  if (s >= 30) { drop(38); wire(53, DEC1_ID, 0, SAVE1_ID, 0); }
  if (s >= 31) setW(node(SAVE1_ID), 'filename_prefix', PREFIX_KSAMPLER);
  if (s >= 32) add(SEL_ID, L7A_POS.sel);
  if (s >= 33) {
    const sc = add(SCHED_ID, L7A_POS.sched);
    if (s < 35) setW(sc, 'steps', 20); // 刚放下步数默认 20
  }
  if (s >= 34) wire(54, SG_ID, 2, SCHED_ID, 0);
  if (s >= 36) {
    const nz = add(NOISE_ID, L7A_POS.noise);
    if (s < 37) { setW(nz, 'noise_seed', 0); setSeedCtl(nz, 'noise_seed', 'randomize'); } else { setW(nz, 'noise_seed', 42); setSeedCtl(nz, 'noise_seed', 'fixed'); }
  }
  if (s >= 38) add(GUIDER1_ID, L7A_POS.guider1);
  if (s >= 39) wire(63, SG_ID, 2, GUIDER1_ID, 0);
  if (s >= 40) wire(64, SG_ID, 3, GUIDER1_ID, 1);
  if (s >= 41) add(SCA0_ID, L7A_POS.sca0);
  if (s >= 42) wire(55, NOISE_ID, 0, SCA0_ID, 0);
  if (s >= 43) wire(56, GUIDER1_ID, 0, SCA0_ID, 1);
  if (s >= 44) wire(57, SEL_ID, 0, SCA0_ID, 2);
  if (s >= 45) wire(58, SCHED_ID, 0, SCA0_ID, 3);
  if (s >= 46) wire(59, EMPTY_ID, 0, SCA0_ID, 4);
  if (s >= 47) add(DEC2_ID, L7A_POS.dec2);
  if (s >= 48) wire(60, SCA0_ID, 0, DEC2_ID, 0);
  if (s >= 49) wire(61, SG_ID, 5, DEC2_ID, 1);
  if (s >= 50) add(SAVE2_ID, L7A_POS.save2);
  if (s >= 51) wire(62, DEC2_ID, 0, SAVE2_ID, 0);
  if (s >= 52) setW(node(SAVE2_ID), 'filename_prefix', PREFIX_GUIDER);
  if (s >= 55) add(CMP_ID, L7A_POS.cmp);
  if (s >= 56) wire(65, SAVE1_ID, 0, CMP_ID, 0);
  if (s >= 57) wire(66, SAVE2_ID, 0, CMP_ID, 1);

  // ---- 两段采样（第 60–86 步）----
  if (s >= 60) {
    const k = add(KSA1_ID, L7A_POS.ksa1);
    setKSA(k, { seed: 0, ctl: 'randomize', steps: 20, cfg: 8, start: 0, end: 10000, ret: 'disable' });
    k.showAdvanced = false;
    k.size = [270, 58];
  }
  if (s >= 61) { node(KSA1_ID).showAdvanced = true; node(KSA1_ID).size = [270, 334]; }
  if (s >= 62) {
    const c = add(CFO_ID, L7A_POS.cfo);
    if (s < 65) setW(c, 'end_percent', 1); // 刚放下结束百分比默认 1
  }
  if (s >= 63) wire(73, SG_ID, 1, CFO_ID, 0);
  if (s >= 64) wire(68, CFO_ID, 0, KSA1_ID, 0);
  if (s >= 65) setW(node(CFO_ID), 'end_percent', 0.5);
  if (s >= 66) setKSA(node(KSA1_ID), { seed: 42, ctl: 'fixed', steps: 30, cfg: 1 });
  if (s >= 67) wire(69, SG_ID, 3, KSA1_ID, 1);
  if (s >= 68) wire(70, SG_ID, 4, KSA1_ID, 2);
  if (s >= 69) wire(71, EMPTY_ID, 0, KSA1_ID, 3);
  if (s >= 70) setKSA(node(KSA1_ID), { end: 15 });
  if (s >= 71) setKSA(node(KSA1_ID), { ret: 'enable' });
  if (s >= 72) {
    // 复制贴出（第 72 步）：贴出的是 ① 当时的样子——四条线跟着、保持展开、种子控制回「随机值」且数值清回 0（1.61.16 实测）
    const k = add(KSA2_ID, L7A_POS.ksa2);
    setKSA(k, { addNoise: 'enable', seed: 0, ctl: 'randomize', steps: 30, cfg: 1, start: 0, end: 15, ret: 'enable' });
    k.showAdvanced = true;
  }
  if (s >= 72) { wire(74, CFO_ID, 0, KSA2_ID, 0); wire(75, SG_ID, 3, KSA2_ID, 1); wire(76, SG_ID, 4, KSA2_ID, 2); wire(77, EMPTY_ID, 0, KSA2_ID, 3); }
  if (s >= 73) { drop(74); wire(78, SG_ID, 2, KSA2_ID, 0); }
  if (s >= 74) setKSA(node(KSA2_ID), { addNoise: 'disable', seed: 42, ctl: 'fixed' });
  if (s >= 76) { drop(77); wire(79, KSA1_ID, 0, KSA2_ID, 3); }
  if (s >= 77) setKSA(node(KSA2_ID), { cfg: 4, start: 15, end: 30 });
  if (s >= 78) setKSA(node(KSA2_ID), { ret: 'disable' });
  if (s >= 79) { drop(60); wire(92, KSA2_ID, 0, DEC2_ID, 0); }
  if (s >= 80) setW(node(SAVE2_ID), 'filename_prefix', PREFIX_TWO);
  if (s >= 82) { setW(node(KS_ID), 'cfg', 4); setW(node(SAVE1_ID), 'filename_prefix', PREFIX_BASE); }
  // 切点练习（第 85 / 86 步；第 86 步末照课文改回 15 / 15，终态对齐走查）
  if (s >= 85) { setKSA(node(KSA1_ID), { end: 9 }); setKSA(node(KSA2_ID), { start: 9 }); }
  if (s >= 86) { setKSA(node(KSA1_ID), { end: 21 }); setKSA(node(KSA2_ID), { start: 21 }); }
  if (s >= 87) { setKSA(node(KSA1_ID), { end: 15 }); setKSA(node(KSA2_ID), { start: 15 }); }

  // ---- 用分离Sigma 再写一遍（第 87–113 步）----
  if (s >= 87) {
    const sp = add(SPLIT_ID, L7A_POS.split);
    if (s < 89) setW(sp, 'step', 0); // 刚放下步数默认 0
  }
  if (s >= 88) wire(81, SCHED_ID, 0, SPLIT_ID, 0);
  if (s >= 89) setW(node(SPLIT_ID), 'step', 15);
  if (s >= 90) add(GUIDER2_ID, L7A_POS.guider2);
  if (s >= 91) wire(88, SG_ID, 1, GUIDER2_ID, 0);
  if (s >= 92) wire(87, SG_ID, 3, GUIDER2_ID, 1);
  if (s >= 93) add(SCA1_ID, L7A_POS.sca1);
  if (s >= 94) wire(82, NOISE_ID, 0, SCA1_ID, 0);
  if (s >= 95) wire(83, GUIDER2_ID, 0, SCA1_ID, 1);
  if (s >= 96) wire(84, SEL_ID, 0, SCA1_ID, 2);
  if (s >= 97) wire(85, SPLIT_ID, 0, SCA1_ID, 3);
  if (s >= 98) wire(86, EMPTY_ID, 0, SCA1_ID, 4);
  if (s >= 99) add(DISNOISE_ID, L7A_POS.disnoise);
  if (s >= 100) {
    const g = add(CFGG_ID, L7A_POS.cfgg);
    if (s < 104) setW(g, 'cfg', 8); // 刚放下 CFG 默认 8
  }
  if (s >= 101) wire(95, SG_ID, 2, CFGG_ID, 0);
  if (s >= 102) wire(96, SG_ID, 3, CFGG_ID, 1);
  if (s >= 103) wire(97, SG_ID, 4, CFGG_ID, 2);
  if (s >= 104) setW(node(CFGG_ID), 'cfg', 4);
  if (s >= 105) add(SCA2_ID, L7A_POS.sca2);
  if (s >= 106) wire(93, DISNOISE_ID, 0, SCA2_ID, 0);
  if (s >= 107) wire(94, CFGG_ID, 0, SCA2_ID, 1);
  if (s >= 108) wire(89, SEL_ID, 0, SCA2_ID, 2);
  if (s >= 109) wire(90, SPLIT_ID, 1, SCA2_ID, 3);
  if (s >= 110) wire(91, SCA1_ID, 0, SCA2_ID, 4);
  if (s >= 111) { drop(60); drop(92); wire(92, SCA2_ID, 0, DEC2_ID, 0); }
  if (s >= 112) setW(node(SAVE2_ID), 'filename_prefix', PREFIX_SPLIT);

  // 计数器跟着用过的最大号走（add / wire 里已 max）；存储到终态恰好是 39 走查的 70 / 97
  syncOuter(wf);
  syncInner(sg);
  return wf;
}

/** 供 screenshots.mjs 生成对照文件用（l7aStage 的包装；41 冷跑也能直接用） */
export function l7aFinal() { return l7aStage(117); }

// 自检：node scripts/figures/l7a-stage.mjs 直接跑时，把 l7aStage(117) 和 39 走查终态归一比一遍
if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const probe = JSON.parse(readFileSync(join(dirname(fileURLToPath(import.meta.url)), '..', '..', 'figures-out', 'coldrun', 'l7xx', 'baseline', 'L7-39-probe.json'), 'utf8'));
  const mine = l7aStage(117);
  const norm = (w) => ({
    nodes: w.nodes.map((n) => ({ id: n.id, type: String(n.type).slice(0, 8) === '10b50400' ? 'SG' : n.type, size: n.size.map(Math.round), ...(n.showAdvanced ? { showAdvanced: true } : {}), widgets: n.widgets_values, ...(n.inputs?.some((i) => i.link != null) || n.outputs?.some((o) => Array.isArray(o.links) && o.links.length) ? {} : {}) })).sort((a, b) => a.id - b.id),
    links: w.links.map((l) => `${l[1]}.${l[2]}>${l[3]}.${l[4]}`).sort(),
    outs: w.definitions.subgraphs[0].outputs.map((o) => o.name + '/' + (o.label ?? '')),
    innerLinks: w.definitions.subgraphs[0].links.length,
    lastIds: [w.last_node_id, w.last_link_id],
  });
  const a = norm(probe), b = norm(mine);
  const diffs = [];
  for (const n of b.nodes) { const p = a.nodes.find((x) => x.id === n.id); if (!p) { diffs.push(`多出节点 ${n.id}`); continue; } if (p.type !== n.type) diffs.push(`节点 ${n.id} 类型 ${n.type} vs ${p.type}`); if (JSON.stringify(p.widgets) !== JSON.stringify(n.widgets)) diffs.push(`节点 ${n.id} 控件 ${JSON.stringify(n.widgets)} vs 走查 ${JSON.stringify(p.widgets)}`); if (JSON.stringify(p.size) !== JSON.stringify(n.size)) diffs.push(`节点 ${n.id} size ${JSON.stringify(n.size)} vs ${JSON.stringify(p.size)}（摆位不同，size 只在探测时看）`); }
  for (const n of a.nodes) if (!b.nodes.find((x) => x.id === n.id)) diffs.push(`少了节点 ${n.id}`);
  if (a.links.join() !== b.links.join()) diffs.push(`连线不同：我的 ${b.links.length} 条 vs 走查 ${a.links.length} 条\n  我有它无：${b.links.filter((l) => !a.links.includes(l)).join(' ; ')}\n  它有我无：${a.links.filter((l) => !b.links.includes(l)).join(' ; ')}`);
  if (a.outs.join() !== b.outs.join()) diffs.push(`六口不同：${b.outs.join()} vs ${a.outs.join()}`);
  if (a.innerLinks !== b.innerLinks) diffs.push(`内层线 ${b.innerLinks} vs ${a.innerLinks}`);
  if (a.lastIds.join() !== b.lastIds.join()) diffs.push(`计数器 ${b.lastIds} vs ${a.lastIds}`);
  if (diffs.length) { console.error('l7aStage(117) 与 L7-39-probe.json 有出入：\n  ' + diffs.join('\n  ')); process.exit(1); }
  console.log(`l7aStage(117) ≡ L7-39-probe.json（${b.nodes.length} 节点 / ${b.links.length} 线 / 六口 ${b.outs.join(' ')} / 计数器 ${b.lastIds}）——size 与 pos 是摆位，不比`);
}
