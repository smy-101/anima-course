#!/usr/bin/env node
/**
 * 03-04（L4 放大三路线）各步的工作流状态（前端格式），给 screenshots.mjs 的 l4-* 步骤图摆画面用；票 26 冷跑要对照时也能拿。
 *
 * 起点是学习者照 03-03 第 50 步 Ctrl+S 存下的 T2T：票 23 冷跑第 3 轮存下的 figures-out/coldrun/l3bxx/baseline/T2T-built-r3b.json
 * （sha256 d35d4b59…，不入库，这里内嵌一份去掉视图的副本 T2T_BASE）：外层 46 Anima T2T 副本（210 × 334）/ 47 分辨率选择器（1:1 / 1 / 16）/ 48 保存图像（前缀 Anima/T2T），
 * 三条线 36 / 37 / 38；子图定义 Anima T2T 10 个输入、17 个内层节点、31 条内层线、1 个输出（IMAGE）。副本上的开关 关。
 *
 *   l4Stage(step)        课文第 step 步做完之后 L4 的样子（默认 97：写完今日基线，也就是学习者 Ctrl+S 存下的 L4）。第 1–3 步是 T2T 本身 / 刚另存的 L4。
 *
 * 第 7–11 步给蓝图副本加的五个输出口（顺序 = 拖上去的顺序；定义 outputs 末尾加一项、内层多一条到输出节点（-20）的线、内层源节点的输出多接一条、
 * 外层副本的 outputs 多一项、高 20；连线 id 的计数器跨工作流接着数：T2T 的 last_link_id 是 38，这五条内层线用 39–43，外层新加的线从 44 起）：
 *   7  K采样器（31）的 Latent   → LATENT          第 14 步改显示名 latent
 *   8  切换（36）的 输出         → output          第 15 步改显示名 model
 *   9  Positive（20）的 条件     → CONDITIONING    第 16 步改显示名 positive
 *   10 Negative（21）的 条件     → CONDITIONING_1  第 17 步改显示名 negative
 *   11 加载VAE（12）的 VAE       → VAE
 * 改显示名只动 label，name 不变（和右面板 ⋮ › 重命名一样）。加完六个输出括号高 68 → 168，外层副本高 334 → 434。
 *
 * 新加的节点，照加进来的顺序（节点 id 从 49 起）：
 *   路线 A  49 加载放大模型   50 使用模型放大图像   51 缩放图像（像素）   52 保存图像（Anima/L4_A）
 *   路线 B  53 缩放Latent（比例）   54 K采样器   55 VAE解码   56 保存图像（Anima/L4_B；扫描时改成 Anima/L4_denoise）
 *   路线 C  57 VAE编码   58 K采样器   59 VAE解码   60 保存图像（Anima/L4_C）
 *   扫描    61 / 62 / 63 浮点数（0.3 / 0.4 / 0.5）   64 创建列表   65 图像表格   66 保存图像（Anima/L4_denoise_grid；第 95 / 96 步连 65 一起删掉）
 *
 * 位置是拍步骤图时定的（和 T2T 同一个坐标系；课文里的方位词照这里写）。T2T 存下时 分辨率选择器 在 [996, 930]、Anima T2T 在 [1346, 760]、保存图像 在 [1616, 760]：
 *   - 路线 A 在 Anima T2T **上方**一排（y 600）：加载放大模型 正上方（x 1346）→ 使用模型放大图像（x 1676）→ 缩放图像（像素）（x 1961）→ 保存图像（x 2291）。
 *     82% 时 Anima T2T 高 434、下面到控制条只剩一百多像素，放不下一排，课文第 19 步先滚轮缩小画布（票 24 Comments）
 *   - 路线 C 在 缩放图像（像素） 下面一排（y 1000，落在 A 和 B 之间）：VAE编码（x 1961，缩放图像（像素） 正下方）→ K采样器（x 2246）→ VAE解码（x 2626）→ 保存图像（x 2911）
 *   - 路线 B 在 Anima T2T 右边、保存图像 下面一排（y 1420）：缩放Latent（比例）（x 1616，保存图像 正下方）→ K采样器（x 1946）→ VAE解码（x 2326）→ 保存图像（x 2611）
 *   - 三个 浮点数 在路线 B 的 K采样器 正下方一列（x 1946，y 1742 / 1822 / 1902），创建列表 在中间那个右边（x 2276，y 1820）
 *   - 图像表格 在 VAE解码（B）下面（x 2326，y 1540），它的 保存图像 在右边（x 2656）
 *   - Nodes 2.0 里节点的实际宽度：K采样器 320、VAE编码 / VAE解码 / 使用模型放大图像 / 创建列表 225（模型里的 size 更窄，画出来有最小宽度）、Anima T2T 副本 225、其余 270；
 *     同一排相邻两个节点之间留 60，连线两端圆点离得够远（拖线时两端不到 20 px 会被当成点击）
 *   - 行距留够：保存图像 出图后带着预览长高约 320 图坐标（52 → 920、48 → 1140、60 → 1380、56 → 1800），三排路线之间、浮点数那列都不被盖住；
 *     图像表格 的 保存图像（66）在 56 长高之后会被它的预览压到，拍都是没出图时摆的，课文常见问题里有这一条
 *   - 连线两端都留 ≥ 60 图坐标（拖线时两端不到 20 px 会被当成点击）；节点都在右下角小地图 / 底部控制条的外面
 */

/** 票 23 存下的 T2T（去掉 extra.ds 视图；其余一字不动） */
const T2T_BASE = {"id":"9d461ffa-fabd-44b4-ad96-502068def931","revision":0,"last_node_id":48,"last_link_id":38,"nodes":[{"id":46,"type":"10b50400-c84a-4170-a6a3-3559168ebfe2","pos":[1346.0875946357414,759.5936942746893],"size":[210,334],"flags":{},"order":1,"mode":0,"inputs":[{"localized_name":"宽度","name":"width","type":"INT","widget":{"name":"width"},"link":36},{"localized_name":"高度","name":"height","type":"INT","widget":{"name":"height"},"link":37},{"name":"text","type":"STRING","widget":{"name":"text"},"link":null},{"name":"text_1","type":"STRING","widget":{"name":"text_1"},"link":null},{"name":"seed","type":"INT","widget":{"name":"seed"},"link":null},{"name":"unet_name","type":"COMBO","widget":{"name":"unet_name"},"link":null},{"name":"clip_name","type":"COMBO","widget":{"name":"clip_name"},"link":null},{"name":"vae_name","type":"COMBO","widget":{"name":"vae_name"},"link":null},{"name":"lora_name","type":"COMBO","widget":{"name":"lora_name"},"link":null},{"name":"value","type":"BOOLEAN","widget":{"name":"value"},"link":null}],"outputs":[{"localized_name":"图像","name":"IMAGE","type":"IMAGE","links":[38]}],"properties":{"previewExposures":[{"name":"$$canvas-image-preview","sourceNodeId":"31","sourcePreviewName":"$$canvas-image-preview"}]},"widgets_values":[1024,1024,"masterpiece, best quality, score_7, newest, highres, safe, 1girl, solo, long black hair, amber eyes, white sailor dress, hair ribbon, standing, looking at viewer, gentle smile, upper body, outdoors, cherry blossoms, wind, sunlight, depth of field","worst quality, low quality, score_1, score_2, score_3, blurry, jpeg artifacts, sepia",42,"anima-base-v1.0.safetensors","qwen_3_06b_base.safetensors","qwen_image_vae.safetensors","anima-turbo-lora-v0.2.safetensors",false],"widgets_values_named":{"width":1024,"height":1024,"text":"masterpiece, best quality, score_7, newest, highres, safe, 1girl, solo, long black hair, amber eyes, white sailor dress, hair ribbon, standing, looking at viewer, gentle smile, upper body, outdoors, cherry blossoms, wind, sunlight, depth of field","text_1":"worst quality, low quality, score_1, score_2, score_3, blurry, jpeg artifacts, sepia","seed":42,"unet_name":"anima-base-v1.0.safetensors","clip_name":"qwen_3_06b_base.safetensors","vae_name":"qwen_image_vae.safetensors","lora_name":"anima-turbo-lora-v0.2.safetensors","value":false}},{"id":47,"type":"ResolutionSelector","pos":[996.3680304983536,930.4362094626064],"size":[270,150],"flags":{},"order":0,"mode":0,"showAdvanced":true,"inputs":[{"localized_name":"宽高比","name":"aspect_ratio","type":"COMBO","widget":{"name":"aspect_ratio"},"link":null},{"localized_name":"百万像素","name":"megapixels","type":"FLOAT","widget":{"name":"megapixels"},"link":null},{"localized_name":"倍数","name":"multiple","type":"INT","widget":{"name":"multiple"},"link":null},{"localized_name":"预览","name":"preview","shape":7,"type":"RESOLUTION_PREVIEW","widget":{"name":"preview"},"link":null}],"outputs":[{"localized_name":"宽度","name":"width","type":"INT","links":[36]},{"localized_name":"高度","name":"height","type":"INT","links":[37]}],"properties":{"Node name for S&R":"ResolutionSelector"},"widgets_values":["1:1 (Square)",1,16],"widgets_values_named":{"aspect_ratio":"1:1 (Square)","megapixels":1,"multiple":16}},{"id":48,"type":"SaveImage","pos":[1616.2822998945096,759.5936942746894],"size":[270,58],"flags":{},"order":2,"mode":0,"inputs":[{"localized_name":"图片","name":"images","type":"IMAGE","link":38},{"localized_name":"文件名前缀","name":"filename_prefix","type":"STRING","widget":{"name":"filename_prefix"},"link":null}],"outputs":[{"localized_name":"images","name":"images","type":"IMAGE","links":null}],"properties":{},"widgets_values":["Anima/T2T"],"widgets_values_named":{"filename_prefix":"Anima/T2T"}}],"links":[[36,47,0,46,0,"INT"],[37,47,1,46,1,"INT"],[38,46,0,48,0,"IMAGE"]],"groups":[],"definitions":{"subgraphs":[{"id":"10b50400-c84a-4170-a6a3-3559168ebfe2","version":1,"state":{"lastGroupId":0,"lastNodeId":48,"lastLinkId":38,"lastRerouteId":0},"revision":0,"config":{},"name":"Anima T2T","inputNode":{"id":-10,"bounding":[-188,411.0312126666667,128,88]},"outputNode":{"id":-20,"bounding":[2194.5723666666668,421.0312126666667,128,68]},"inputs":[{"id":"a2df4528-0fca-446c-abc6-5f88a8100e3d","name":"width","type":"INT","linkIds":[10],"localized_name":"宽度","pos":[51,24]},{"id":"3019782d-63ea-4436-b0ca-88ebeaa288a2","name":"height","type":"INT","linkIds":[11],"localized_name":"高度","pos":[51,44]},{"id":"60e31796-9e28-4b99-8ea3-116d658a4bb9","name":"text","type":"STRING","linkIds":[28],"pos":[0,0]},{"id":"c54fdd7e-da3a-4966-a353-cfe292d8f621","name":"text_1","type":"STRING","linkIds":[29],"pos":[0,0]},{"id":"eb751047-edaf-4818-ad56-1a1ebc1a36f9","name":"seed","type":"INT","linkIds":[30],"pos":[0,0]},{"id":"2d718314-a659-4db2-b9b4-91bedc491ff9","name":"unet_name","type":"COMBO","linkIds":[31],"pos":[0,0]},{"id":"06889454-70a8-490e-8dfd-0f4e471cd2d2","name":"clip_name","type":"COMBO","linkIds":[32],"pos":[0,0]},{"id":"ab02516d-4158-4c2d-b329-d35b5fc72715","name":"vae_name","type":"COMBO","linkIds":[33],"pos":[0,0]},{"id":"6ca310c4-292d-41e9-8d7c-9e625db912e0","name":"lora_name","type":"COMBO","linkIds":[34],"pos":[0,0]},{"id":"b780ed5d-9a56-4d74-ae21-433a279bfded","name":"value","type":"BOOLEAN","linkIds":[35],"pos":[0,0]}],"outputs":[{"id":"0a283c9c-8db0-4d33-9d24-40a38f5f100a","name":"IMAGE","type":"IMAGE","linkIds":[9],"localized_name":"图像","pos":[24,24]}],"widgets":[],"nodes":[{"id":10,"type":"UNETLoader","pos":[0,10],"size":[340,90],"flags":{},"order":4,"mode":0,"inputs":[{"localized_name":"UNet名称","name":"unet_name","type":"COMBO","widget":{"name":"unet_name"},"link":31},{"localized_name":"数据类型","name":"weight_dtype","type":"COMBO","widget":{"name":"weight_dtype"},"link":null}],"outputs":[{"localized_name":"模型","name":"MODEL","type":"MODEL","slot_index":0,"links":[12,13]}],"properties":{"Node name for S&R":"UNETLoader"},"widgets_values":["anima-base-v1.0.safetensors","default"],"widgets_values_named":{"unet_name":"anima-base-v1.0.safetensors","weight_dtype":"default"}},{"id":11,"type":"CLIPLoader","pos":[0,170],"size":[340,130],"flags":{},"order":5,"mode":0,"inputs":[{"localized_name":"CLIP名称","name":"clip_name","type":"COMBO","widget":{"name":"clip_name"},"link":32},{"localized_name":"类型","name":"type","type":"COMBO","widget":{"name":"type"},"link":null},{"localized_name":"设备","name":"device","shape":7,"type":"COMBO","widget":{"name":"device"},"link":null}],"outputs":[{"localized_name":"CLIP","name":"CLIP","type":"CLIP","slot_index":0,"links":[1,2]}],"properties":{"Node name for S&R":"CLIPLoader"},"widgets_values":["qwen_3_06b_base.safetensors","stable_diffusion","default"],"widgets_values_named":{"clip_name":"qwen_3_06b_base.safetensors","type":"stable_diffusion","device":"default"}},{"id":12,"type":"VAELoader","pos":[0,380],"size":[300,60],"flags":{},"order":6,"mode":0,"inputs":[{"localized_name":"vae名称","name":"vae_name","type":"COMBO","widget":{"name":"vae_name"},"link":33}],"outputs":[{"localized_name":"VAE","name":"VAE","type":"VAE","slot_index":0,"links":[8]}],"properties":{"Node name for S&R":"VAELoader"},"widgets_values":["qwen_image_vae.safetensors"],"widgets_values_named":{"vae_name":"qwen_image_vae.safetensors"}},{"id":20,"type":"CLIPTextEncode","pos":[400,10],"size":[400,200],"flags":{},"order":7,"mode":0,"inputs":[{"localized_name":"clip","name":"clip","type":"CLIP","link":1},{"localized_name":"文本","name":"text","type":"STRING","widget":{"name":"text"},"link":28}],"outputs":[{"localized_name":"条件","name":"CONDITIONING","type":"CONDITIONING","slot_index":0,"links":[4]}],"title":"Positive","properties":{"Node name for S&R":"CLIPTextEncode"},"widgets_values":["masterpiece, best quality, score_7, newest, highres, safe, 1girl, solo, long black hair, amber eyes, white sailor dress, hair ribbon, standing, looking at viewer, gentle smile, upper body, outdoors, cherry blossoms, wind, sunlight, depth of field"],"widgets_values_named":{"text":"masterpiece, best quality, score_7, newest, highres, safe, 1girl, solo, long black hair, amber eyes, white sailor dress, hair ribbon, standing, looking at viewer, gentle smile, upper body, outdoors, cherry blossoms, wind, sunlight, depth of field"}},{"id":21,"type":"CLIPTextEncode","pos":[400,250],"size":[400,200],"flags":{},"order":8,"mode":0,"inputs":[{"localized_name":"clip","name":"clip","type":"CLIP","link":2},{"localized_name":"文本","name":"text","type":"STRING","widget":{"name":"text"},"link":29}],"outputs":[{"localized_name":"条件","name":"CONDITIONING","type":"CONDITIONING","slot_index":0,"links":[5]}],"title":"Negative","properties":{"Node name for S&R":"CLIPTextEncode"},"widgets_values":["worst quality, low quality, score_1, score_2, score_3, blurry, jpeg artifacts, sepia"],"widgets_values_named":{"text":"worst quality, low quality, score_1, score_2, score_3, blurry, jpeg artifacts, sepia"}},{"id":30,"type":"EmptyLatentImage","pos":[0,510],"size":[320,110],"flags":{},"order":9,"mode":0,"inputs":[{"localized_name":"宽度","name":"width","type":"INT","widget":{"name":"width"},"link":10},{"localized_name":"高度","name":"height","type":"INT","widget":{"name":"height"},"link":11},{"localized_name":"批量大小","name":"batch_size","type":"INT","widget":{"name":"batch_size"},"link":null}],"outputs":[{"localized_name":"Latent","name":"LATENT","type":"LATENT","slot_index":0,"links":[6]}],"properties":{"Node name for S&R":"EmptyLatentImage"},"widgets_values":[1024,1024,1],"widgets_values_named":{"width":1024,"height":1024,"batch_size":1}},{"id":31,"type":"KSampler","pos":[1529.5723666666668,60],"size":[320,270],"flags":{},"order":10,"mode":0,"inputs":[{"localized_name":"模型","name":"model","type":"MODEL","link":15},{"localized_name":"正面条件","name":"positive","type":"CONDITIONING","link":4},{"localized_name":"负面条件","name":"negative","type":"CONDITIONING","link":5},{"localized_name":"Latent图像","name":"latent_image","type":"LATENT","link":6},{"localized_name":"种子","name":"seed","type":"INT","widget":{"name":"seed"},"link":30},{"localized_name":"步数","name":"steps","type":"INT","widget":{"name":"steps"},"link":18},{"localized_name":"cfg","name":"cfg","type":"FLOAT","widget":{"name":"cfg"},"link":21},{"localized_name":"采样器名称","name":"sampler_name","type":"COMBO","widget":{"name":"sampler_name"},"link":null},{"localized_name":"调度器","name":"scheduler","type":"COMBO","widget":{"name":"scheduler"},"link":null},{"localized_name":"降噪","name":"denoise","type":"FLOAT","widget":{"name":"denoise"},"link":null}],"outputs":[{"localized_name":"Latent","name":"LATENT","type":"LATENT","slot_index":0,"links":[7]}],"properties":{"Node name for S&R":"KSampler"},"widgets_values":[42,"fixed",30,4,"euler","simple",1],"widgets_values_named":{"seed":42,"control_after_generate":"fixed","steps":30,"cfg":4,"sampler_name":"euler","scheduler":"simple","denoise":1}},{"id":32,"type":"VAEDecode","pos":[1909.5723666666668,110],"size":[220,50],"flags":{},"order":11,"mode":0,"inputs":[{"localized_name":"Latent","name":"samples","type":"LATENT","link":7},{"localized_name":"vae","name":"vae","type":"VAE","link":8}],"outputs":[{"localized_name":"图像","name":"IMAGE","type":"IMAGE","slot_index":0,"links":[9]}],"properties":{"Node name for S&R":"VAEDecode"}},{"id":35,"type":"LoraLoaderModelOnly","pos":[843.0054075555553,10.626901333333421],"size":[270,82],"flags":{},"order":12,"mode":0,"inputs":[{"localized_name":"模型","name":"model","type":"MODEL","link":13},{"localized_name":"LoRA名称","name":"lora_name","type":"COMBO","widget":{"name":"lora_name"},"link":34},{"localized_name":"模型强度","name":"strength_model","type":"FLOAT","widget":{"name":"strength_model"},"link":null}],"outputs":[{"localized_name":"模型","name":"MODEL","type":"MODEL","links":[14]}],"properties":{"Node name for S&R":"LoraLoaderModelOnly"},"widgets_values":["anima-turbo-lora-v0.2.safetensors",1],"widgets_values_named":{"lora_name":"anima-turbo-lora-v0.2.safetensors","strength_model":1}},{"id":36,"type":"ComfySwitchNode","pos":[1148.3044198888886,12.792142555555643],"size":[270,78],"flags":{},"order":13,"mode":0,"inputs":[{"localized_name":"为假时","name":"on_false","shape":7,"type":"MODEL","link":12},{"localized_name":"为真时","name":"on_true","shape":7,"type":"MODEL","link":14},{"localized_name":"切换","name":"switch","type":"BOOLEAN","widget":{"name":"switch"},"link":22}],"outputs":[{"localized_name":"输出","name":"output","type":"MODEL","links":[15]}],"properties":{"Node name for S&R":"ComfySwitchNode"},"widgets_values":[false],"widgets_values_named":{"switch":false}},{"id":37,"type":"PrimitiveInt","pos":[843.0054075555552,196.83764644444454],"size":[270,82],"flags":{},"order":0,"mode":0,"inputs":[{"localized_name":"数值","name":"value","type":"INT","widget":{"name":"value"},"link":null}],"outputs":[{"localized_name":"整数","name":"INT","type":"INT","links":[16]}],"properties":{"Node name for S&R":"PrimitiveInt"},"widgets_values":[30,"fixed"],"widgets_values_named":{"value":30,"control_after_generate":"fixed"}},{"id":38,"type":"PrimitiveInt","pos":[843.0054075555552,374.3874266666668],"size":[270,82],"flags":{},"order":1,"mode":0,"inputs":[{"localized_name":"数值","name":"value","type":"INT","widget":{"name":"value"},"link":null}],"outputs":[{"localized_name":"整数","name":"INT","type":"INT","links":[17]}],"properties":{"Node name for S&R":"PrimitiveInt"},"widgets_values":[8,"fixed"],"widgets_values_named":{"value":8,"control_after_generate":"fixed"}},{"id":39,"type":"PrimitiveFloat","pos":[843.0054075555552,551.9372068888889],"size":[270,58],"flags":{},"order":2,"mode":0,"inputs":[{"localized_name":"值","name":"value","type":"FLOAT","widget":{"name":"value"},"link":null}],"outputs":[{"localized_name":"浮点","name":"FLOAT","type":"FLOAT","links":[19]}],"properties":{"Node name for S&R":"PrimitiveFloat"},"widgets_values":[4],"widgets_values_named":{"value":4}},{"id":40,"type":"PrimitiveFloat","pos":[843.0054075555552,709.999816111111],"size":[270,58],"flags":{},"order":3,"mode":0,"inputs":[{"localized_name":"值","name":"value","type":"FLOAT","widget":{"name":"value"},"link":null}],"outputs":[{"localized_name":"浮点","name":"FLOAT","type":"FLOAT","links":[20]}],"properties":{"Node name for S&R":"PrimitiveFloat"},"widgets_values":[1],"widgets_values_named":{"value":1}},{"id":41,"type":"ComfySwitchNode","pos":[1148.3044198888886,305.0997075555557],"size":[270,78],"flags":{},"order":14,"mode":0,"inputs":[{"localized_name":"为假时","name":"on_false","shape":7,"type":"INT","link":16},{"localized_name":"为真时","name":"on_true","shape":7,"type":"INT","link":17},{"localized_name":"切换","name":"switch","type":"BOOLEAN","widget":{"name":"switch"},"link":23}],"outputs":[{"localized_name":"输出","name":"output","type":"INT","links":[18]}],"properties":{"Node name for S&R":"ComfySwitchNode"},"widgets_values":[false],"widgets_values_named":{"switch":false}},{"id":42,"type":"ComfySwitchNode","pos":[1148.3044198888886,640.712097],"size":[270,78],"flags":{},"order":15,"mode":0,"inputs":[{"localized_name":"为假时","name":"on_false","shape":7,"type":"FLOAT","link":19},{"localized_name":"为真时","name":"on_true","shape":7,"type":"FLOAT","link":20},{"localized_name":"切换","name":"switch","type":"BOOLEAN","widget":{"name":"switch"},"link":24}],"outputs":[{"localized_name":"输出","name":"output","type":"FLOAT","links":[21]}],"properties":{"Node name for S&R":"ComfySwitchNode"},"widgets_values":[false],"widgets_values_named":{"switch":false}},{"id":43,"type":"PrimitiveBoolean","pos":[843.0054075555552,868.0624253333334],"size":[270,58],"flags":{},"order":16,"mode":0,"inputs":[{"localized_name":"值","name":"value","type":"BOOLEAN","widget":{"name":"value"},"link":35}],"outputs":[{"localized_name":"布尔","name":"BOOLEAN","type":"BOOLEAN","links":[22,23,24]}],"properties":{"Node name for S&R":"PrimitiveBoolean"},"widgets_values":[false],"widgets_values_named":{"value":false}}],"groups":[],"links":[{"id":1,"origin_id":11,"origin_slot":0,"target_id":20,"target_slot":0,"type":"CLIP"},{"id":2,"origin_id":11,"origin_slot":0,"target_id":21,"target_slot":0,"type":"CLIP"},{"id":15,"origin_id":36,"origin_slot":0,"target_id":31,"target_slot":0,"type":"MODEL"},{"id":4,"origin_id":20,"origin_slot":0,"target_id":31,"target_slot":1,"type":"CONDITIONING"},{"id":5,"origin_id":21,"origin_slot":0,"target_id":31,"target_slot":2,"type":"CONDITIONING"},{"id":6,"origin_id":30,"origin_slot":0,"target_id":31,"target_slot":3,"type":"LATENT"},{"id":18,"origin_id":41,"origin_slot":0,"target_id":31,"target_slot":5,"type":"INT"},{"id":21,"origin_id":42,"origin_slot":0,"target_id":31,"target_slot":6,"type":"FLOAT"},{"id":7,"origin_id":31,"origin_slot":0,"target_id":32,"target_slot":0,"type":"LATENT"},{"id":8,"origin_id":12,"origin_slot":0,"target_id":32,"target_slot":1,"type":"VAE"},{"id":13,"origin_id":10,"origin_slot":0,"target_id":35,"target_slot":0,"type":"MODEL"},{"id":12,"origin_id":10,"origin_slot":0,"target_id":36,"target_slot":0,"type":"MODEL"},{"id":14,"origin_id":35,"origin_slot":0,"target_id":36,"target_slot":1,"type":"MODEL"},{"id":22,"origin_id":43,"origin_slot":0,"target_id":36,"target_slot":2,"type":"BOOLEAN"},{"id":16,"origin_id":37,"origin_slot":0,"target_id":41,"target_slot":0,"type":"INT"},{"id":17,"origin_id":38,"origin_slot":0,"target_id":41,"target_slot":1,"type":"INT"},{"id":23,"origin_id":43,"origin_slot":0,"target_id":41,"target_slot":2,"type":"BOOLEAN"},{"id":19,"origin_id":39,"origin_slot":0,"target_id":42,"target_slot":0,"type":"FLOAT"},{"id":20,"origin_id":40,"origin_slot":0,"target_id":42,"target_slot":1,"type":"FLOAT"},{"id":24,"origin_id":43,"origin_slot":0,"target_id":42,"target_slot":2,"type":"BOOLEAN"},{"id":10,"origin_id":-10,"origin_slot":0,"target_id":30,"target_slot":0,"type":"INT"},{"id":11,"origin_id":-10,"origin_slot":1,"target_id":30,"target_slot":1,"type":"INT"},{"id":9,"origin_id":32,"origin_slot":0,"target_id":-20,"target_slot":0,"type":"IMAGE"},{"id":28,"origin_id":-10,"origin_slot":2,"target_id":20,"target_slot":1,"type":"STRING"},{"id":29,"origin_id":-10,"origin_slot":3,"target_id":21,"target_slot":1,"type":"STRING"},{"id":30,"origin_id":-10,"origin_slot":4,"target_id":31,"target_slot":4,"type":"INT"},{"id":31,"origin_id":-10,"origin_slot":5,"target_id":10,"target_slot":0,"type":"COMBO"},{"id":32,"origin_id":-10,"origin_slot":6,"target_id":11,"target_slot":0,"type":"COMBO"},{"id":33,"origin_id":-10,"origin_slot":7,"target_id":12,"target_slot":0,"type":"COMBO"},{"id":34,"origin_id":-10,"origin_slot":8,"target_id":35,"target_slot":1,"type":"COMBO"},{"id":35,"origin_id":-10,"origin_slot":9,"target_id":43,"target_slot":0,"type":"BOOLEAN"}],"extra":{}}]},"config":{},"version":0.4};

/** 课文里出现的常量 */
export const SUBGRAPH_NAME = "Anima T2T";
export const PREFIX_T2T = "Anima/T2T";
export const PREFIX_A = "Anima/L4_A", PREFIX_B = "Anima/L4_B", PREFIX_C = "Anima/L4_C", PREFIX_DENOISE = "Anima/L4_denoise", PREFIX_GRID = "Anima/L4_denoise_grid";
export const UPSCALER = "4x_IllustrationJaNai_V1_ESRGAN_135k.pth";
/** T2T 的三个节点 */
export const SG_ID = 46, RS_ID = 47, SAVE_ID = 48;
/** 子图里要露出来的来源节点（定义里的 id） */
export const IN_KS = 31, IN_SWITCH = 36, IN_POS = 20, IN_NEG = 21, IN_VAE = 12, IN_DEC = 32;
/** 五个输出口：step 拖上去、labelStep 改显示名、来源内层节点、类型 / 真名 / 显示名、内层连线 id */
export const OUTPUTS = [
  { step: 7, labelStep: 14, from: IN_KS, type: "LATENT", name: "LATENT", label: "latent", linkId: 39 },
  { step: 8, labelStep: 15, from: IN_SWITCH, type: "MODEL", name: "output", label: "model", linkId: 40 },
  { step: 9, labelStep: 16, from: IN_POS, type: "CONDITIONING", name: "CONDITIONING", label: "positive", linkId: 41 },
  { step: 10, labelStep: 17, from: IN_NEG, type: "CONDITIONING", name: "CONDITIONING_1", label: "negative", linkId: 42 },
  { step: 11, labelStep: null, from: IN_VAE, type: "VAE", name: "VAE", label: null, linkId: 43 },
];
/** 外层副本 Anima T2T 右边六个口的名字（真名；显示名见 OUTPUTS） */
export const OUTER_OUTPUTS = ["IMAGE", "LATENT", "output", "CONDITIONING", "CONDITIONING_1", "VAE"];

/** 新加的节点。pos 是图坐标（和 T2T 同一个坐标系）；widgets 是 widgets_values */
export const L4_NEW = [
  { key: "upmodel", id: 49, type: "UpscaleModelLoader", pos: [1346, 600], widgets: [UPSCALER] },
  { key: "upimg", id: 50, type: "ImageUpscaleWithModel", pos: [1676, 606] },
  { key: "scale", id: 51, type: "ImageScaleToTotalPixels", pos: [1961, 600], widgets: ["nearest-exact", 1, 1] },
  { key: "saveA", id: 52, type: "SaveImage", pos: [2291, 600], widgets: ["ComfyUI"] },
  { key: "latup", id: 53, type: "LatentUpscaleBy", pos: [1616, 1420], widgets: ["nearest-exact", 1.5] },
  { key: "ksB", id: 54, type: "KSampler", pos: [1946, 1420], widgets: [0, "randomize", 20, 8, "euler", "simple", 1] },
  { key: "decB", id: 55, type: "VAEDecode", pos: [2326, 1426] },
  { key: "saveB", id: 56, type: "SaveImage", pos: [2611, 1420], widgets: ["ComfyUI"] },
  { key: "enc", id: 57, type: "VAEEncode", pos: [1961, 1000] },
  { key: "ksC", id: 58, type: "KSampler", pos: [2246, 1000], widgets: [0, "randomize", 20, 8, "euler", "simple", 1] },
  { key: "decC", id: 59, type: "VAEDecode", pos: [2626, 1006] },
  { key: "saveC", id: 60, type: "SaveImage", pos: [2911, 1000], widgets: ["ComfyUI"] },
  { key: "f03", id: 61, type: "PrimitiveFloat", pos: [1946, 1742], widgets: [0.3] },
  { key: "f04", id: 62, type: "PrimitiveFloat", pos: [1946, 1822], widgets: [0.4] },
  { key: "f05", id: 63, type: "PrimitiveFloat", pos: [1946, 1902], widgets: [0.5] },
  { key: "list", id: 64, type: "CreateList", pos: [2276, 1820] },
  { key: "grid", id: 65, type: "ImageGrid", pos: [2326, 1540], widgets: [4, 256, 256, 4] },
  { key: "saveGrid", id: 66, type: "SaveImage", pos: [2656, 1540], widgets: ["ComfyUI"] },
];
export const L4_ID = Object.fromEntries(L4_NEW.map((s) => [s.key, s.id]));
export const FLOATS_L4 = [61, 62, 63];
/** 路线 A / B / C 各自的节点（按课文加进来的顺序） */
export const ROUTE_A = [49, 50, 51, 52], ROUTE_B = [53, 54, 55, 56], ROUTE_C = [57, 58, 59, 60];

// ---- 节点在前端格式里的样子（2026-12-02 / 12-04 从运行中的前端 1.59.15 序列化抄来的；控件行的中文名照界面原文）----
const wi = (name, type, label, widget) => ({ localized_name: label, name, type, widget: { name: widget }, link: null });
const slot = (name, type, label, extra = {}) => ({ localized_name: label, name, type, ...extra });
const autogrow = (prefix, label, type, n) => Array.from({ length: n }, (_, k) => ({ localized_name: label + k, name: `${prefix}${k}`, ...(k > 1 ? { shape: 7 } : {}), type, link: null }));
const saveBody = () => ({ size: [270, 58], inputs: [slot("images", "IMAGE", "图片"), wi("filename_prefix", "STRING", "文件名前缀", "filename_prefix")], outputs: [slot("images", "IMAGE", "images", { slot_index: 0, links: [] })] });

/** 新节点的 inputs / outputs / widgets_values（连线字段都先空着，syncLinks 再按 links 数组填）。n：{ type, widgets, inputs?: 口数, advanced? } */
function nodeBody(n) {
  switch (n.type) {
    case "UpscaleModelLoader": return { size: [270, 58], inputs: [wi("model_name", "COMBO", "模型名称", "model_name")], outputs: [slot("UPSCALE_MODEL", "UPSCALE_MODEL", "放大模型", { slot_index: 0, links: [] })], widgets_values: n.widgets };
    case "ImageUpscaleWithModel": return { size: [151.9, 46], inputs: [slot("upscale_model", "UPSCALE_MODEL", "放大模型"), slot("image", "IMAGE", "图像")], outputs: [slot("IMAGE", "IMAGE", "图像", { slot_index: 0, links: [] })] };
    case "ImageScaleToTotalPixels": return { size: [270, 106], showAdvanced: !!n.advanced, inputs: [slot("image", "IMAGE", "图像"), wi("upscale_method", "COMBO", "缩放算法", "upscale_method"), wi("megapixels", "FLOAT", "像素数量", "megapixels"), wi("resolution_steps", "INT", "分辨率步数", "resolution_steps")], outputs: [slot("IMAGE", "IMAGE", "图像", { links: [] })], widgets_values: n.widgets };
    case "LatentUpscaleBy": return { size: [270, 82], inputs: [slot("samples", "LATENT", "Latent"), wi("upscale_method", "COMBO", "缩放算法", "upscale_method"), wi("scale_by", "FLOAT", "缩放比例", "scale_by")], outputs: [slot("LATENT", "LATENT", "Latent", { slot_index: 0, links: [] })], widgets_values: n.widgets };
    case "VAEEncode": return { size: [140, 46], inputs: [slot("pixels", "IMAGE", "像素"), slot("vae", "VAE", "vae")], outputs: [slot("LATENT", "LATENT", "Latent", { slot_index: 0, links: [] })] };
    case "VAEDecode": return { size: [140, 46], inputs: [slot("samples", "LATENT", "Latent"), slot("vae", "VAE", "vae")], outputs: [slot("IMAGE", "IMAGE", "图像", { slot_index: 0, links: [] })] };
    case "SaveImage": return { ...saveBody(), widgets_values: n.widgets };
    // 新加的 K采样器 模型里的 size 是 270 × 262（Nodes 2.0 画出来 320 宽，按控件的最小宽度）
    case "KSampler": {
      const src = T2T_BASE.definitions.subgraphs[0].nodes.find((x) => x.id === IN_KS);
      return { size: [270, 262], inputs: src.inputs.map((i) => ({ ...i, link: null })), outputs: src.outputs.map((o) => ({ ...o, links: [] })), widgets_values: n.widgets };
    }
    case "PrimitiveFloat": return { size: [270, 58], inputs: [wi("value", "FLOAT", "值", "value")], outputs: [slot("FLOAT", "FLOAT", "浮点", { links: [] })], widgets_values: n.widgets };
    case "CreateList": return { size: [140, 46 + 20 * (n.inputs ?? 2)], inputs: autogrow("inputs.input", "input", "*", n.inputs ?? 2), outputs: [slot("list", "*", "列表", { shape: 6, links: [] })] };
    case "ImageGrid": return {
      size: [270, 130], showAdvanced: !!n.advanced,
      inputs: [slot("images", "IMAGE", "图像"), wi("columns", "INT", "列数", "columns"), wi("cell_width", "INT", "单元格宽度", "cell_width"), wi("cell_height", "INT", "单元格高度", "cell_height"), wi("padding", "INT", "间距", "padding")],
      outputs: [slot("images", "IMAGE", "图像", { links: [] })], widgets_values: n.widgets,
    };
    default: throw new Error(`l4-stage：不认识的节点类型 ${n.type}`);
  }
}
const newNode = (n, extra = {}) => ({ id: n.id, type: n.type, pos: [...n.pos], flags: {}, mode: 0, ...nodeBody({ ...n, ...extra }), properties: { "Node name for S&R": n.type } });
/** 让各节点的 inputs[].link / outputs[].links 和 links 数组对齐（只管外层；子图定义里的内层线在 addOutput 里同步）。没接着线的输出前端序列化成 links: null（和 T2T 那份一样） */
function syncLinks(wf) {
  for (const n of wf.nodes) {
    for (const i of n.inputs || []) i.link = null;
    for (const o of n.outputs || []) o.links = null;
  }
  for (const [id, o, os, t, ts] of wf.links) {
    const a = wf.nodes.find((n) => n.id === o), b = wf.nodes.find((n) => n.id === t);
    if (!a || !b) throw new Error(`l4-stage：连线 ${id} 的两头不在图里（${o} → ${t}）`);
    (a.outputs[os].links ||= []).push(id);
    b.inputs[ts].link = id;
  }
}
const setWidget = (n, k, v) => { n.widgets_values = [...n.widgets_values]; n.widgets_values[k] = v; };
/** 创建列表 接到第 connected 个口之后有几个口：刚加上 2 个；接满才多一个，最多 10 个（comfyui 技能 §6 第 27 条） */
const listSlots = (connected) => Math.min(10, Math.max(2, connected + 1));
/** 刚加的 K采样器 的默认值（1.59.15：种子 0「随机值」、步数 20、cfg 8、euler、调度器 simple、降噪 1）和第 49 / 66 步填好的值 */
const KS_ADDED = [0, "randomize", 20, 8, "euler", "simple", 1];
const KS_FINAL = [42, "fixed", 30, 4, "euler", "simple", 0.4];
const uuid = (linkId) => "00000000-0000-0000-0000-" + String(linkId).padStart(12, "0");

/** 给蓝图副本多露一个口（和第 7–11 步把内层圆点拖到括号灰点上前端做的一样） */
function addOutput(wf, o) {
  const sg = wf.definitions.subgraphs[0];
  const outer = wf.nodes.find((n) => n.id === SG_ID);
  const idx = sg.outputs.length;
  // 槽位在括号里的位置：第 i 行 y = 445.03 + 20 i（前端重算的，IMAGE 那行在 T2T 文件里存的还是 [24, 24]）
  sg.outputs.push({ id: uuid(o.linkId), name: o.name, ...(o.label ? { label: o.label } : {}), type: o.type, linkIds: [o.linkId], pos: [2218.5723666666668, +(445.0312126666667 + 20 * idx).toFixed(13)] });
  sg.links.push({ id: o.linkId, origin_id: o.from, origin_slot: 0, target_id: -20, target_slot: idx, type: o.type });
  const src = sg.nodes.find((n) => n.id === o.from);
  (src.outputs[0].links ||= []).push(o.linkId);
  sg.outputNode.bounding[3] += 20;
  outer.outputs.push({ ...(o.label ? { label: o.label } : {}), name: o.name, type: o.type, links: null });
  outer.size[1] += 20;
  sg.state.lastLinkId = o.linkId;
  wf.last_link_id = Math.max(wf.last_link_id, o.linkId); // 连线 id 的计数器内外层共用
}

/** 课文第 step 步做完之后 L4 的样子 */
export function l4Stage(step = 97) {
  const wf = structuredClone(T2T_BASE);
  const s = step;
  const sg = wf.definitions.subgraphs[0];
  const outer = wf.nodes.find((n) => n.id === SG_ID);
  // 计数器只增不减：删掉的节点 / 拔掉的线不把 last_node_id / last_link_id 退回去
  let lastNode = wf.last_node_id, lastLink = wf.last_link_id;
  const add = (key, extra) => { const n = newNode(L4_NEW.find((x) => x.key === key), extra); wf.nodes.push(n); lastNode = Math.max(lastNode, n.id); return n; };
  const link = (id, o, os, t, ts, type) => { if (wf.links.some((l) => l[0] === id)) throw new Error(`l4-stage：连线 id ${id} 重复`); wf.links.push([id, o, os, t, ts, type]); lastLink = Math.max(lastLink, id); };
  const drop = (id) => { wf.links = wf.links.filter((l) => l[0] !== id); };
  const node = (id) => wf.nodes.find((n) => n.id === id);
  const by = (key) => L4_ID[key];

  // ---- 第 2 步：另存为 L4（内容同 T2T）----
  // ---- 第 7–17 步：子图里露五个口、改四个显示名 ----
  for (const o of OUTPUTS) if (s >= o.step) addOutput(wf, { ...o, label: o.labelStep && s >= o.labelStep ? o.label : null });
  syncLinks(wf);

  // ---- 路线 A（第 21–36 步）----
  if (s >= 21) add("upmodel");
  if (s >= 23) add("upimg");
  if (s >= 24) link(44, by("upmodel"), 0, by("upimg"), 0, "UPSCALE_MODEL");
  if (s >= 25) link(45, SG_ID, 0, by("upimg"), 1, "IMAGE");
  if (s >= 27) add("scale", { advanced: s >= 31, widgets: ["nearest-exact", 1, 1] });
  if (s >= 28) link(46, by("upimg"), 0, by("scale"), 0, "IMAGE");
  if (s >= 29) setWidget(node(by("scale")), 0, "lanczos");
  if (s >= 30) setWidget(node(by("scale")), 1, 2.25);
  if (s >= 32) setWidget(node(by("scale")), 2, 16);
  if (s >= 34) add("saveA");
  if (s >= 35) link(47, by("scale"), 0, by("saveA"), 0, "IMAGE");
  if (s >= 36) setWidget(node(by("saveA")), 0, PREFIX_A);

  // ---- 路线 B（第 40–56 步）----
  if (s >= 40) add("latup");
  if (s >= 41) link(48, SG_ID, 1, by("latup"), 0, "LATENT");
  if (s >= 42) setWidget(node(by("latup")), 0, "bislerp");
  if (s >= 44) add("ksB");
  if (s >= 45) link(49, by("latup"), 0, by("ksB"), 3, "LATENT");
  if (s >= 46) link(50, SG_ID, 2, by("ksB"), 0, "MODEL");
  if (s >= 47) link(51, SG_ID, 3, by("ksB"), 1, "CONDITIONING");
  if (s >= 48) link(52, SG_ID, 4, by("ksB"), 2, "CONDITIONING");
  if (s >= 49) node(by("ksB")).widgets_values = [...KS_FINAL];
  if (s >= 51) add("decB");
  if (s >= 52) link(53, by("ksB"), 0, by("decB"), 0, "LATENT");
  if (s >= 53) link(54, SG_ID, 5, by("decB"), 1, "VAE");
  if (s >= 54) add("saveB");
  if (s >= 55) link(55, by("decB"), 0, by("saveB"), 0, "IMAGE");
  if (s >= 56) setWidget(node(by("saveB")), 0, PREFIX_B);

  // ---- 路线 C（第 60–68 步）----
  if (s >= 60) add("enc");
  if (s >= 61) link(56, by("scale"), 0, by("enc"), 0, "IMAGE");
  if (s >= 62) link(57, SG_ID, 5, by("enc"), 1, "VAE");
  if (s >= 63) add("ksC");
  if (s >= 64) link(58, by("enc"), 0, by("ksC"), 3, "LATENT");
  if (s >= 65) { link(59, SG_ID, 2, by("ksC"), 0, "MODEL"); link(60, SG_ID, 3, by("ksC"), 1, "CONDITIONING"); link(61, SG_ID, 4, by("ksC"), 2, "CONDITIONING"); }
  if (s >= 66) node(by("ksC")).widgets_values = [...KS_FINAL];
  if (s >= 67) { add("decC"); link(62, by("ksC"), 0, by("decC"), 0, "LATENT"); link(63, SG_ID, 5, by("decC"), 1, "VAE"); }
  if (s >= 68) { add("saveC"); link(64, by("decC"), 0, by("saveC"), 0, "IMAGE"); setWidget(node(by("saveC")), 0, PREFIX_C); }

  // ---- 扫二次采样的降噪（第 73–88 步）----
  const floats = FLOATS_L4.map((id) => L4_NEW.find((n) => n.id === id));
  for (const f of floats.slice(0, s >= 73 ? Math.min(3, s - 72) : 0)) add(f.key);
  if (s >= 76) add("list", { inputs: listSlots(s >= 77 ? Math.min(3, s - 76) : 0) });
  floats.slice(0, s >= 77 ? Math.min(3, s - 76) : 0).forEach((f, k) => link(65 + k, f.id, 0, by("list"), k, "FLOAT"));
  if (s >= 80 && s < 92) link(68, by("list"), 0, by("ksB"), 9, "*"); // 第 92 步拔掉
  if (s >= 81 && s < 94) setWidget(node(by("saveB")), 0, PREFIX_DENOISE); // 第 94 步改回 Anima/L4_B
  if (s >= 82) add("grid", { advanced: s >= 83, widgets: s >= 84 ? [3, 512, 512, 4] : [4, 256, 256, 4] });
  if (s >= 85 && s < 95) link(69, by("decB"), 0, by("grid"), 0, "IMAGE"); // 第 95 步随 图像表格 一起删
  if (s >= 86 && s < 96) add("saveGrid");
  if (s >= 87 && s < 96) link(70, by("grid"), 0, by("saveGrid"), 0, "IMAGE");
  if (s >= 88 && s < 96) setWidget(node(by("saveGrid")), 0, PREFIX_GRID);
  // 第 95 / 96 步删掉的两个节点、第 95 步一起没了的两条线在计数器里留过痕（学习者的 L4.json 里 last_node_id 66、last_link_id 70）
  if (s >= 86) lastNode = Math.max(lastNode, by("saveGrid"));
  if (s >= 87) lastLink = Math.max(lastLink, 70);
  syncLinks(wf);
  // 第 95 步删 图像表格，它的两条线（来 / 去）一起没了，那个 保存图像 的 图片 圆点空着；第 96 步再删它
  if (s >= 95) { wf.nodes = wf.nodes.filter((n) => n.id !== by("grid")); drop(69); drop(70); }
  if (s >= 96) wf.nodes = wf.nodes.filter((n) => n.id !== by("saveGrid"));
  syncLinks(wf);
  wf.last_node_id = lastNode; wf.last_link_id = Math.max(lastLink, wf.last_link_id);
  return wf;
}
