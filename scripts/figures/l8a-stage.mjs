#!/usr/bin/env node
/**
 * 05-03（L8 让工作流替你做对比和重复）各步的工作流状态（前端格式），给 screenshots.mjs 的 l8a-* 步骤图摆画面用；
 * 课尾存 `l8aGridFinal()` / `l8aLoopFinal()` 给对照 L8_grid-46.json / L8_loop-46.json 用。
 *
 * 三段状态机：
 *   1) l8aGridStage(step)  第 1–58 步（从空白画布搭 L8_grid，终态 25 节点 / 40 线，last 25 / 42）。
 *      所有节点体均在 ComfyUI 0.48.2 / 前端 1.61.16 真放下后 serialize 取得（bodies-a0.json）；
 *      节点摆位按 1.61.16 真实 DOM 矩形（含 30px 标题带）算，全画布 0 重叠（assertions 见 assertNoOverlapL8a）。
 *   2) l8aLoopStage(step)  第 59–111 步（起点是学习者 03-04 课尾存下的 L4：figures-out/coldrun/l4xx/baseline/L4-built-r7.json，
 *      sha256 8e9ec5f4…，19 节点 / 27 线，last 66 / 71；1.59.15 存盘，进 loadGraphData 须经 toLiveOrderL4 同时重排
 *      内层子图 20/21/31/36/41/42 与顶层 54/58/64 的输入顺序与 target_slot）。终态 25 节点 / 35 线，last 73 / 83：
 *      #48/#52/#60 mode=4、#55 已删、#54 标题 ks（denoise 0.35）、#53 标题 up（scale_by 1.25）、#67 StartLoop(For,1,4,1)、
 *      #68 VAEDecodeTiled、#69 StringFormat("Round {a}")、#70 TextOverlay(5.5)、#71 EndLoop(accumulate=true)、
 *      #56 前缀 Anima/L8_loop_r、#72 ImageGrid(3,512,512,4)、#73 SaveImage(Anima/L8_loop)。
 *      新节点按 1.61.16 真实 DOM 实量摆位（StringFormat 宽 400 / TextOverlay 宽 400 / SaveImage 出图后长高约 300），
 *      与新节点及已有节点均 0 重叠（遗留的 L4 #61–#63 PrimitiveFloat 保持原位不动）。
 *   3) l8aT2tStage(step)   第 112–124 步（起点是 03-03 课尾存下的 T2T：figures-out/coldrun/l3bxx/baseline/T2T-built-r3b.json，
 *      sha256 d35d4b59…，3 节点 / 3 线，经 toLiveOrderT2t 重排内层子图输入顺序）。
 */
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const L4_BASE_RAW = {"id":"b0fd629a-97fd-4fa1-9285-3499b8ca1c6e","revision":0,"last_node_id":66,"last_link_id":71,"nodes":[{"id":46,"type":"10b50400-c84a-4170-a6a3-3559168ebfe2","pos":[1346.0875946357414,759.5936942746893],"size":[210,434],"flags":{},"order":5,"mode":0,"inputs":[{"localized_name":"宽度","name":"width","type":"INT","widget":{"name":"width"},"link":36},{"localized_name":"高度","name":"height","type":"INT","widget":{"name":"height"},"link":37},{"name":"text","type":"STRING","widget":{"name":"text"},"link":null},{"name":"text_1","type":"STRING","widget":{"name":"text_1"},"link":null},{"name":"seed","type":"INT","widget":{"name":"seed"},"link":null},{"name":"unet_name","type":"COMBO","widget":{"name":"unet_name"},"link":null},{"name":"clip_name","type":"COMBO","widget":{"name":"clip_name"},"link":null},{"name":"vae_name","type":"COMBO","widget":{"name":"vae_name"},"link":null},{"name":"lora_name","type":"COMBO","widget":{"name":"lora_name"},"link":null},{"name":"value","type":"BOOLEAN","widget":{"name":"value"},"link":null}],"outputs":[{"localized_name":"图像","name":"IMAGE","type":"IMAGE","links":[38,45]},{"label":"latent","name":"LATENT","type":"LATENT","links":[48]},{"label":"model","name":"output","type":"MODEL","links":[50,59]},{"label":"positive","name":"CONDITIONING","type":"CONDITIONING","links":[51,60]},{"label":"negative","name":"CONDITIONING_1","type":"CONDITIONING","links":[52,61]},{"name":"VAE","type":"VAE","links":[54,57,63]}],"properties":{"previewExposures":[{"name":"$$canvas-image-preview","sourceNodeId":"31","sourcePreviewName":"$$canvas-image-preview"}]},"widgets_values":[1024,1024,"masterpiece, best quality, score_7, newest, highres, safe, 1girl, solo, long black hair, amber eyes, white sailor dress, hair ribbon, standing, looking at viewer, gentle smile, upper body, outdoors, cherry blossoms, wind, sunlight, depth of field","worst quality, low quality, score_1, score_2, score_3, blurry, jpeg artifacts, sepia",42,"anima-base-v1.0.safetensors","qwen_3_06b_base.safetensors","qwen_image_vae.safetensors","anima-turbo-lora-v0.2.safetensors",false],"widgets_values_named":{"width":1024,"height":1024,"text":"masterpiece, best quality, score_7, newest, highres, safe, 1girl, solo, long black hair, amber eyes, white sailor dress, hair ribbon, standing, looking at viewer, gentle smile, upper body, outdoors, cherry blossoms, wind, sunlight, depth of field","text_1":"worst quality, low quality, score_1, score_2, score_3, blurry, jpeg artifacts, sepia","seed":42,"unet_name":"anima-base-v1.0.safetensors","clip_name":"qwen_3_06b_base.safetensors","vae_name":"qwen_image_vae.safetensors","lora_name":"anima-turbo-lora-v0.2.safetensors","value":false}},{"id":47,"type":"ResolutionSelector","pos":[996.3680304983536,930.4362094626064],"size":[270,150],"flags":{},"order":0,"mode":0,"showAdvanced":true,"inputs":[{"localized_name":"宽高比","name":"aspect_ratio","type":"COMBO","widget":{"name":"aspect_ratio"},"link":null},{"localized_name":"百万像素","name":"megapixels","type":"FLOAT","widget":{"name":"megapixels"},"link":null},{"localized_name":"倍数","name":"multiple","type":"INT","widget":{"name":"multiple"},"link":null},{"localized_name":"预览","name":"preview","shape":7,"type":"RESOLUTION_PREVIEW","widget":{"name":"preview"},"link":null}],"outputs":[{"localized_name":"宽度","name":"width","type":"INT","links":[36]},{"localized_name":"高度","name":"height","type":"INT","links":[37]}],"properties":{"Node name for S&R":"ResolutionSelector"},"widgets_values":["1:1 (Square)",1,16],"widgets_values_named":{"aspect_ratio":"1:1 (Square)","megapixels":1,"multiple":16}},{"id":48,"type":"SaveImage","pos":[1616.2822998945096,759.5936942746894],"size":[270,58],"flags":{},"order":7,"mode":0,"inputs":[{"localized_name":"图片","name":"images","type":"IMAGE","link":38},{"localized_name":"文件名前缀","name":"filename_prefix","type":"STRING","widget":{"name":"filename_prefix"},"link":null}],"outputs":[{"localized_name":"images","name":"images","type":"IMAGE","links":null}],"properties":{},"widgets_values":["Anima/T2T"],"widgets_values_named":{"filename_prefix":"Anima/T2T"}},{"id":49,"type":"UpscaleModelLoader","pos":[1345.728771020845,599.7949273899911],"size":[270,58],"flags":{},"order":1,"mode":0,"inputs":[{"localized_name":"模型名称","name":"model_name","type":"COMBO","widget":{"name":"model_name"},"link":null}],"outputs":[{"localized_name":"放大模型","name":"UPSCALE_MODEL","type":"UPSCALE_MODEL","links":[44]}],"properties":{"Node name for S&R":"UpscaleModelLoader"},"widgets_values":["4x_IllustrationJaNai_V1_ESRGAN_135k.pth"],"widgets_values_named":{"model_name":"4x_IllustrationJaNai_V1_ESRGAN_135k.pth"}},{"id":50,"type":"ImageUpscaleWithModel","pos":[1676.4671823168294,599.7949273899911],"size":[151.9,46],"flags":{},"order":8,"mode":0,"inputs":[{"localized_name":"放大模型","name":"upscale_model","type":"UPSCALE_MODEL","link":44},{"localized_name":"图像","name":"image","type":"IMAGE","link":45}],"outputs":[{"localized_name":"图像","name":"IMAGE","type":"IMAGE","links":[46]}],"properties":{"Node name for S&R":"ImageUpscaleWithModel"}},{"id":51,"type":"ImageScaleToTotalPixels","pos":[1961.457398794897,599.7949273899911],"size":[270,106],"flags":{},"order":10,"mode":0,"showAdvanced":true,"inputs":[{"localized_name":"图像","name":"image","type":"IMAGE","link":46},{"localized_name":"缩放算法","name":"upscale_method","type":"COMBO","widget":{"name":"upscale_method"},"link":null},{"localized_name":"像素数量","name":"megapixels","type":"FLOAT","widget":{"name":"megapixels"},"link":null},{"localized_name":"分辨率步数","name":"resolution_steps","type":"INT","widget":{"name":"resolution_steps"},"link":null}],"outputs":[{"localized_name":"图像","name":"IMAGE","type":"IMAGE","links":[47,56]}],"properties":{"Node name for S&R":"ImageScaleToTotalPixels"},"widgets_values":["lanczos",2.25,16],"widgets_values_named":{"upscale_method":"lanczos","megapixels":2.25,"resolution_steps":16}},{"id":52,"type":"SaveImage","pos":[2290.643346698847,600.1345379041111],"size":[270,58],"flags":{},"order":12,"mode":0,"inputs":[{"localized_name":"图片","name":"images","type":"IMAGE","link":47},{"localized_name":"文件名前缀","name":"filename_prefix","type":"STRING","widget":{"name":"filename_prefix"},"link":null}],"outputs":[{"localized_name":"images","name":"images","type":"IMAGE","links":null}],"properties":{},"widgets_values":["Anima/L4_A"],"widgets_values_named":{"filename_prefix":"Anima/L4_A"}},{"id":53,"type":"LatentUpscaleBy","pos":[1616.5903045433192,1419.88049061711],"size":[270,82],"flags":{},"order":9,"mode":0,"inputs":[{"localized_name":"Latent","name":"samples","type":"LATENT","link":48},{"localized_name":"缩放算法","name":"upscale_method","type":"COMBO","widget":{"name":"upscale_method"},"link":null},{"localized_name":"缩放比例","name":"scale_by","type":"FLOAT","widget":{"name":"scale_by"},"link":null}],"outputs":[{"localized_name":"Latent","name":"LATENT","type":"LATENT","links":[49]}],"properties":{"Node name for S&R":"LatentUpscaleBy"},"widgets_values":["bislerp",1.5],"widgets_values_named":{"upscale_method":"bislerp","scale_by":1.5}},{"id":54,"type":"KSampler","pos":[1946.30781673024,1419.8804906171101],"size":[270,262],"flags":{},"order":11,"mode":0,"inputs":[{"localized_name":"模型","name":"model","type":"MODEL","link":50},{"localized_name":"正面条件","name":"positive","type":"CONDITIONING","link":51},{"localized_name":"负面条件","name":"negative","type":"CONDITIONING","link":52},{"localized_name":"Latent图像","name":"latent_image","type":"LATENT","link":49},{"localized_name":"种子","name":"seed","type":"INT","widget":{"name":"seed"},"link":null},{"localized_name":"步数","name":"steps","type":"INT","widget":{"name":"steps"},"link":null},{"localized_name":"cfg","name":"cfg","type":"FLOAT","widget":{"name":"cfg"},"link":null},{"localized_name":"采样器名称","name":"sampler_name","type":"COMBO","widget":{"name":"sampler_name"},"link":null},{"localized_name":"调度器","name":"scheduler","type":"COMBO","widget":{"name":"scheduler"},"link":null},{"localized_name":"降噪","name":"denoise","type":"FLOAT","widget":{"name":"denoise"},"link":null}],"outputs":[{"localized_name":"Latent","name":"LATENT","type":"LATENT","links":[53]}],"properties":{"Node name for S&R":"KSampler"},"widgets_values":[42,"fixed",30,4,"euler","simple",0.4],"widgets_values_named":{"seed":42,"control_after_generate":"fixed","steps":30,"cfg":4,"sampler_name":"euler","scheduler":"simple","denoise":0.4}},{"id":55,"type":"VAEDecode","pos":[2107.137044410183,2158.9025006912507],"size":[140,46],"flags":{},"order":14,"mode":0,"inputs":[{"localized_name":"Latent","name":"samples","type":"LATENT","link":53},{"localized_name":"vae","name":"vae","type":"VAE","link":54}],"outputs":[{"localized_name":"图像","name":"IMAGE","type":"IMAGE","links":[55]}],"properties":{"Node name for S&R":"VAEDecode"}},{"id":56,"type":"SaveImage","pos":[3011.742915244293,1451.4847311724404],"size":[270,58],"flags":{},"order":16,"mode":0,"inputs":[{"localized_name":"图片","name":"images","type":"IMAGE","link":55},{"localized_name":"文件名前缀","name":"filename_prefix","type":"STRING","widget":{"name":"filename_prefix"},"link":null}],"outputs":[{"localized_name":"images","name":"images","type":"IMAGE","links":null}],"properties":{},"widgets_values":["Anima/L4_B"],"widgets_values_named":{"filename_prefix":"Anima/L4_B"}},{"id":57,"type":"VAEEncode","pos":[1960.9008912422507,1000.1940377678302],"size":[140,46],"flags":{},"order":13,"mode":0,"inputs":[{"localized_name":"像素","name":"pixels","type":"IMAGE","link":56},{"localized_name":"vae","name":"vae","type":"VAE","link":57}],"outputs":[{"localized_name":"Latent","name":"LATENT","type":"LATENT","links":[58]}],"properties":{"Node name for S&R":"VAEEncode"}},{"id":58,"type":"KSampler","pos":[2246.7333180027185,1000.1940377678302],"size":[270,262],"flags":{},"order":15,"mode":0,"inputs":[{"localized_name":"模型","name":"model","type":"MODEL","link":59},{"localized_name":"正面条件","name":"positive","type":"CONDITIONING","link":60},{"localized_name":"负面条件","name":"negative","type":"CONDITIONING","link":61},{"localized_name":"Latent图像","name":"latent_image","type":"LATENT","link":58},{"localized_name":"种子","name":"seed","type":"INT","widget":{"name":"seed"},"link":null},{"localized_name":"步数","name":"steps","type":"INT","widget":{"name":"steps"},"link":null},{"localized_name":"cfg","name":"cfg","type":"FLOAT","widget":{"name":"cfg"},"link":null},{"localized_name":"采样器名称","name":"sampler_name","type":"COMBO","widget":{"name":"sampler_name"},"link":null},{"localized_name":"调度器","name":"scheduler","type":"COMBO","widget":{"name":"scheduler"},"link":null},{"localized_name":"降噪","name":"denoise","type":"FLOAT","widget":{"name":"denoise"},"link":null}],"outputs":[{"localized_name":"Latent","name":"LATENT","type":"LATENT","links":[62]}],"properties":{"Node name for S&R":"KSampler"},"widgets_values":[42,"fixed",30,4,"euler","simple",0.4],"widgets_values_named":{"seed":42,"control_after_generate":"fixed","steps":30,"cfg":4,"sampler_name":"euler","scheduler":"simple","denoise":0.4}},{"id":59,"type":"VAEDecode","pos":[2625.2085882099877,1000.1940377678302],"size":[140,46],"flags":{},"order":17,"mode":0,"inputs":[{"localized_name":"Latent","name":"samples","type":"LATENT","link":62},{"localized_name":"vae","name":"vae","type":"VAE","link":63}],"outputs":[{"localized_name":"图像","name":"IMAGE","type":"IMAGE","links":[64]}],"properties":{"Node name for S&R":"VAEDecode"}},{"id":60,"type":"SaveImage","pos":[2910.1801761455326,999.4956213627052],"size":[270,58],"flags":{},"order":18,"mode":0,"inputs":[{"localized_name":"图片","name":"images","type":"IMAGE","link":64},{"localized_name":"文件名前缀","name":"filename_prefix","type":"STRING","widget":{"name":"filename_prefix"},"link":null}],"outputs":[{"localized_name":"images","name":"images","type":"IMAGE","links":null}],"properties":{},"widgets_values":["Anima/L4_C"],"widgets_values_named":{"filename_prefix":"Anima/L4_C"}},{"id":61,"type":"PrimitiveFloat","pos":[1945.391002554247,1742.009713462462],"size":[270,58],"flags":{},"order":2,"mode":0,"inputs":[{"localized_name":"值","name":"value","type":"FLOAT","widget":{"name":"value"},"link":null}],"outputs":[{"localized_name":"浮点","name":"FLOAT","type":"FLOAT","links":[65]}],"properties":{"Node name for S&R":"PrimitiveFloat"},"widgets_values":[0.3],"widgets_values_named":{"value":0.3}},{"id":62,"type":"PrimitiveFloat","pos":[1945.391002554247,1821.5966991627533],"size":[270,58],"flags":{},"order":3,"mode":0,"inputs":[{"localized_name":"值","name":"value","type":"FLOAT","widget":{"name":"value"},"link":null}],"outputs":[{"localized_name":"浮点","name":"FLOAT","type":"FLOAT","links":[66]}],"properties":{"Node name for S&R":"PrimitiveFloat"},"widgets_values":[0.4],"widgets_values_named":{"value":0.4}},{"id":63,"type":"PrimitiveFloat","pos":[1945.391002554247,1902.8079090610095],"size":[270,58],"flags":{},"order":4,"mode":0,"inputs":[{"localized_name":"值","name":"value","type":"FLOAT","widget":{"name":"value"},"link":null}],"outputs":[{"localized_name":"浮点","name":"FLOAT","type":"FLOAT","links":[67]}],"properties":{"Node name for S&R":"PrimitiveFloat"},"widgets_values":[0.5],"widgets_values_named":{"value":0.5}},{"id":64,"type":"CreateList","pos":[2276.763771020529,1819.9724749647885],"size":[140,86],"flags":{},"order":6,"mode":0,"inputs":[{"localized_name":"input0","name":"inputs.input0","type":"*","link":65},{"localized_name":"input1","name":"inputs.input1","shape":7,"type":"*","link":66},{"localized_name":"input2","name":"inputs.input2","shape":7,"type":"*","link":67},{"localized_name":"input3","name":"inputs.input3","shape":7,"type":"*","link":null}],"outputs":[{"localized_name":"列表","name":"list","shape":6,"type":"*","links":null}],"properties":{"Node name for S&R":"CreateList"}}],"links":[[36,47,0,46,0,"INT"],[37,47,1,46,1,"INT"],[38,46,0,48,0,"IMAGE"],[44,49,0,50,0,"UPSCALE_MODEL"],[45,46,0,50,1,"IMAGE"],[46,50,0,51,0,"IMAGE"],[47,51,0,52,0,"IMAGE"],[48,46,1,53,0,"LATENT"],[49,53,0,54,3,"LATENT"],[50,46,2,54,0,"MODEL"],[51,46,3,54,1,"CONDITIONING"],[52,46,4,54,2,"CONDITIONING"],[53,54,0,55,0,"LATENT"],[54,46,5,55,1,"VAE"],[55,55,0,56,0,"IMAGE"],[56,51,0,57,0,"IMAGE"],[57,46,5,57,1,"VAE"],[58,57,0,58,3,"LATENT"],[59,46,2,58,0,"MODEL"],[60,46,3,58,1,"CONDITIONING"],[61,46,4,58,2,"CONDITIONING"],[62,58,0,59,0,"LATENT"],[63,46,5,59,1,"VAE"],[64,59,0,60,0,"IMAGE"],[65,61,0,64,0,"FLOAT"],[66,62,0,64,1,"FLOAT"],[67,63,0,64,2,"FLOAT"]],"groups":[],"definitions":{"subgraphs":[{"id":"10b50400-c84a-4170-a6a3-3559168ebfe2","version":1,"state":{"lastGroupId":0,"lastNodeId":66,"lastLinkId":71,"lastRerouteId":0},"revision":0,"config":{},"name":"Anima T2T","inputNode":{"id":-10,"bounding":[-188,411.0312126666667,128,248.00000000000006]},"outputNode":{"id":-20,"bounding":[2194.5723666666668,421.0312126666667,128,168.00000000000006]},"inputs":[{"id":"a2df4528-0fca-446c-abc6-5f88a8100e3d","name":"width","type":"INT","linkIds":[10],"localized_name":"宽度","pos":[-84,435.0312126666667]},{"id":"3019782d-63ea-4436-b0ca-88ebeaa288a2","name":"height","type":"INT","linkIds":[11],"localized_name":"高度","pos":[-84,455.0312126666667]},{"id":"60e31796-9e28-4b99-8ea3-116d658a4bb9","name":"text","type":"STRING","linkIds":[28],"pos":[-84,475.0312126666667]},{"id":"c54fdd7e-da3a-4966-a353-cfe292d8f621","name":"text_1","type":"STRING","linkIds":[29],"pos":[-84,495.0312126666667]},{"id":"eb751047-edaf-4818-ad56-1a1ebc1a36f9","name":"seed","type":"INT","linkIds":[30],"pos":[-84,515.0312126666668]},{"id":"2d718314-a659-4db2-b9b4-91bedc491ff9","name":"unet_name","type":"COMBO","linkIds":[31],"pos":[-84,535.0312126666668]},{"id":"06889454-70a8-490e-8dfd-0f4e471cd2d2","name":"clip_name","type":"COMBO","linkIds":[32],"pos":[-84,555.0312126666668]},{"id":"ab02516d-4158-4c2d-b329-d35b5fc72715","name":"vae_name","type":"COMBO","linkIds":[33],"pos":[-84,575.0312126666668]},{"id":"6ca310c4-292d-41e9-8d7c-9e625db912e0","name":"lora_name","type":"COMBO","linkIds":[34],"pos":[-84,595.0312126666668]},{"id":"b780ed5d-9a56-4d74-ae21-433a279bfded","name":"value","type":"BOOLEAN","linkIds":[35],"pos":[-84,615.0312126666668]}],"outputs":[{"id":"0a283c9c-8db0-4d33-9d24-40a38f5f100a","name":"IMAGE","type":"IMAGE","linkIds":[9],"localized_name":"图像","pos":[2218.5723666666668,445.0312126666667]},{"id":"9cc1f89f-8b5f-4f18-8c24-7d43812592d1","name":"LATENT","type":"LATENT","linkIds":[39],"label":"latent","pos":[2218.5723666666668,465.0312126666667]},{"id":"e6c3f131-be18-4a7e-af5b-d09f731f8887","name":"output","type":"MODEL","linkIds":[40],"label":"model","pos":[2218.5723666666668,485.0312126666667]},{"id":"90c16ebd-33ac-4271-b9ea-e7dbbfeaaa59","name":"CONDITIONING","type":"CONDITIONING","linkIds":[41],"label":"positive","pos":[2218.5723666666668,505.0312126666667]},{"id":"4ac358f1-b379-439d-8341-ed74f09f9404","name":"CONDITIONING_1","type":"CONDITIONING","linkIds":[42],"label":"negative","pos":[2218.5723666666668,525.0312126666668]},{"id":"f777087e-2b9e-4905-b8f0-b7775645fa65","name":"VAE","type":"VAE","linkIds":[43],"pos":[2218.5723666666668,545.0312126666668]}],"widgets":[],"nodes":[{"id":10,"type":"UNETLoader","pos":[0,10],"size":[340,90],"flags":{},"order":4,"mode":0,"inputs":[{"localized_name":"UNet名称","name":"unet_name","type":"COMBO","widget":{"name":"unet_name"},"link":31},{"localized_name":"数据类型","name":"weight_dtype","type":"COMBO","widget":{"name":"weight_dtype"},"link":null}],"outputs":[{"localized_name":"模型","name":"MODEL","type":"MODEL","slot_index":0,"links":[12,13]}],"properties":{"Node name for S&R":"UNETLoader"},"widgets_values":["anima-base-v1.0.safetensors","default"],"widgets_values_named":{"unet_name":"anima-base-v1.0.safetensors","weight_dtype":"default"}},{"id":11,"type":"CLIPLoader","pos":[0,170],"size":[340,130],"flags":{},"order":5,"mode":0,"inputs":[{"localized_name":"CLIP名称","name":"clip_name","type":"COMBO","widget":{"name":"clip_name"},"link":32},{"localized_name":"类型","name":"type","type":"COMBO","widget":{"name":"type"},"link":null},{"localized_name":"设备","name":"device","shape":7,"type":"COMBO","widget":{"name":"device"},"link":null}],"outputs":[{"localized_name":"CLIP","name":"CLIP","type":"CLIP","slot_index":0,"links":[1,2]}],"properties":{"Node name for S&R":"CLIPLoader"},"widgets_values":["qwen_3_06b_base.safetensors","stable_diffusion","default"],"widgets_values_named":{"clip_name":"qwen_3_06b_base.safetensors","type":"stable_diffusion","device":"default"}},{"id":12,"type":"VAELoader","pos":[0,380],"size":[300,60],"flags":{},"order":6,"mode":0,"inputs":[{"localized_name":"vae名称","name":"vae_name","type":"COMBO","widget":{"name":"vae_name"},"link":33}],"outputs":[{"localized_name":"VAE","name":"VAE","type":"VAE","slot_index":0,"links":[8,43]}],"properties":{"Node name for S&R":"VAELoader"},"widgets_values":["qwen_image_vae.safetensors"],"widgets_values_named":{"vae_name":"qwen_image_vae.safetensors"}},{"id":20,"type":"CLIPTextEncode","pos":[400,10],"size":[400,200],"flags":{},"order":7,"mode":0,"inputs":[{"localized_name":"clip","name":"clip","type":"CLIP","link":1},{"localized_name":"文本","name":"text","type":"STRING","widget":{"name":"text"},"link":28}],"outputs":[{"localized_name":"条件","name":"CONDITIONING","type":"CONDITIONING","slot_index":0,"links":[4,41]}],"title":"Positive","properties":{"Node name for S&R":"CLIPTextEncode"},"widgets_values":["masterpiece, best quality, score_7, newest, highres, safe, 1girl, solo, long black hair, amber eyes, white sailor dress, hair ribbon, standing, looking at viewer, gentle smile, upper body, outdoors, cherry blossoms, wind, sunlight, depth of field"],"widgets_values_named":{"text":"masterpiece, best quality, score_7, newest, highres, safe, 1girl, solo, long black hair, amber eyes, white sailor dress, hair ribbon, standing, looking at viewer, gentle smile, upper body, outdoors, cherry blossoms, wind, sunlight, depth of field"}},{"id":21,"type":"CLIPTextEncode","pos":[400,250],"size":[400,200],"flags":{},"order":8,"mode":0,"inputs":[{"localized_name":"clip","name":"clip","type":"CLIP","link":2},{"localized_name":"文本","name":"text","type":"STRING","widget":{"name":"text"},"link":29}],"outputs":[{"localized_name":"条件","name":"CONDITIONING","type":"CONDITIONING","slot_index":0,"links":[5,42]}],"title":"Negative","properties":{"Node name for S&R":"CLIPTextEncode"},"widgets_values":["worst quality, low quality, score_1, score_2, score_3, blurry, jpeg artifacts, sepia"],"widgets_values_named":{"text":"worst quality, low quality, score_1, score_2, score_3, blurry, jpeg artifacts, sepia"}},{"id":30,"type":"EmptyLatentImage","pos":[0,510],"size":[320,110],"flags":{},"order":9,"mode":0,"inputs":[{"localized_name":"宽度","name":"width","type":"INT","widget":{"name":"width"},"link":10},{"localized_name":"高度","name":"height","type":"INT","widget":{"name":"height"},"link":11},{"localized_name":"批量大小","name":"batch_size","type":"INT","widget":{"name":"batch_size"},"link":null}],"outputs":[{"localized_name":"Latent","name":"LATENT","type":"LATENT","slot_index":0,"links":[6]}],"properties":{"Node name for S&R":"EmptyLatentImage"},"widgets_values":[1024,1024,1],"widgets_values_named":{"width":1024,"height":1024,"batch_size":1}},{"id":31,"type":"KSampler","pos":[1529.5723666666668,60],"size":[320,270],"flags":{},"order":10,"mode":0,"inputs":[{"localized_name":"模型","name":"model","type":"MODEL","link":15},{"localized_name":"正面条件","name":"positive","type":"CONDITIONING","link":4},{"localized_name":"负面条件","name":"negative","type":"CONDITIONING","link":5},{"localized_name":"Latent图像","name":"latent_image","type":"LATENT","link":6},{"localized_name":"种子","name":"seed","type":"INT","widget":{"name":"seed"},"link":30},{"localized_name":"步数","name":"steps","type":"INT","widget":{"name":"steps"},"link":18},{"localized_name":"cfg","name":"cfg","type":"FLOAT","widget":{"name":"cfg"},"link":21},{"localized_name":"采样器名称","name":"sampler_name","type":"COMBO","widget":{"name":"sampler_name"},"link":null},{"localized_name":"调度器","name":"scheduler","type":"COMBO","widget":{"name":"scheduler"},"link":null},{"localized_name":"降噪","name":"denoise","type":"FLOAT","widget":{"name":"denoise"},"link":null}],"outputs":[{"localized_name":"Latent","name":"LATENT","type":"LATENT","slot_index":0,"links":[7,39]}],"properties":{"Node name for S&R":"KSampler"},"widgets_values":[42,"fixed",30,4,"euler","simple",1],"widgets_values_named":{"seed":42,"control_after_generate":"fixed","steps":30,"cfg":4,"sampler_name":"euler","scheduler":"simple","denoise":1}},{"id":32,"type":"VAEDecode","pos":[1909.5723666666668,110],"size":[220,50],"flags":{},"order":11,"mode":0,"inputs":[{"localized_name":"Latent","name":"samples","type":"LATENT","link":7},{"localized_name":"vae","name":"vae","type":"VAE","link":8}],"outputs":[{"localized_name":"图像","name":"IMAGE","type":"IMAGE","slot_index":0,"links":[9]}],"properties":{"Node name for S&R":"VAEDecode"}},{"id":35,"type":"LoraLoaderModelOnly","pos":[843.0054075555553,10.626901333333421],"size":[270,82],"flags":{},"order":12,"mode":0,"inputs":[{"localized_name":"模型","name":"model","type":"MODEL","link":13},{"localized_name":"LoRA名称","name":"lora_name","type":"COMBO","widget":{"name":"lora_name"},"link":34},{"localized_name":"模型强度","name":"strength_model","type":"FLOAT","widget":{"name":"strength_model"},"link":null}],"outputs":[{"localized_name":"模型","name":"MODEL","type":"MODEL","links":[14]}],"properties":{"Node name for S&R":"LoraLoaderModelOnly"},"widgets_values":["anima-turbo-lora-v0.2.safetensors",1],"widgets_values_named":{"lora_name":"anima-turbo-lora-v0.2.safetensors","strength_model":1}},{"id":36,"type":"ComfySwitchNode","pos":[1148.3044198888886,12.792142555555643],"size":[270,78],"flags":{},"order":13,"mode":0,"inputs":[{"localized_name":"为假时","name":"on_false","shape":7,"type":"MODEL","link":12},{"localized_name":"为真时","name":"on_true","shape":7,"type":"MODEL","link":14},{"localized_name":"切换","name":"switch","type":"BOOLEAN","widget":{"name":"switch"},"link":22}],"outputs":[{"localized_name":"输出","name":"output","type":"MODEL","links":[15,40]}],"properties":{"Node name for S&R":"ComfySwitchNode"},"widgets_values":[false],"widgets_values_named":{"switch":false}},{"id":37,"type":"PrimitiveInt","pos":[843.0054075555552,196.83764644444454],"size":[270,82],"flags":{},"order":0,"mode":0,"inputs":[{"localized_name":"数值","name":"value","type":"INT","widget":{"name":"value"},"link":null}],"outputs":[{"localized_name":"整数","name":"INT","type":"INT","links":[16]}],"properties":{"Node name for S&R":"PrimitiveInt"},"widgets_values":[30,"fixed"],"widgets_values_named":{"value":30,"control_after_generate":"fixed"}},{"id":38,"type":"PrimitiveInt","pos":[843.0054075555552,374.3874266666668],"size":[270,82],"flags":{},"order":1,"mode":0,"inputs":[{"localized_name":"数值","name":"value","type":"INT","widget":{"name":"value"},"link":null}],"outputs":[{"localized_name":"整数","name":"INT","type":"INT","links":[17]}],"properties":{"Node name for S&R":"PrimitiveInt"},"widgets_values":[8,"fixed"],"widgets_values_named":{"value":8,"control_after_generate":"fixed"}},{"id":39,"type":"PrimitiveFloat","pos":[843.0054075555552,551.9372068888889],"size":[270,58],"flags":{},"order":2,"mode":0,"inputs":[{"localized_name":"值","name":"value","type":"FLOAT","widget":{"name":"value"},"link":null}],"outputs":[{"localized_name":"浮点","name":"FLOAT","type":"FLOAT","links":[19]}],"properties":{"Node name for S&R":"PrimitiveFloat"},"widgets_values":[4],"widgets_values_named":{"value":4}},{"id":40,"type":"PrimitiveFloat","pos":[843.0054075555552,709.999816111111],"size":[270,58],"flags":{},"order":3,"mode":0,"inputs":[{"localized_name":"值","name":"value","type":"FLOAT","widget":{"name":"value"},"link":null}],"outputs":[{"localized_name":"浮点","name":"FLOAT","type":"FLOAT","links":[20]}],"properties":{"Node name for S&R":"PrimitiveFloat"},"widgets_values":[1],"widgets_values_named":{"value":1}},{"id":41,"type":"ComfySwitchNode","pos":[1148.3044198888886,305.0997075555557],"size":[270,78],"flags":{},"order":14,"mode":0,"inputs":[{"localized_name":"为假时","name":"on_false","shape":7,"type":"INT","link":16},{"localized_name":"为真时","name":"on_true","shape":7,"type":"INT","link":17},{"localized_name":"切换","name":"switch","type":"BOOLEAN","widget":{"name":"switch"},"link":23}],"outputs":[{"localized_name":"输出","name":"output","type":"INT","links":[18]}],"properties":{"Node name for S&R":"ComfySwitchNode"},"widgets_values":[false],"widgets_values_named":{"switch":false}},{"id":42,"type":"ComfySwitchNode","pos":[1148.3044198888886,640.712097],"size":[270,78],"flags":{},"order":15,"mode":0,"inputs":[{"localized_name":"为假时","name":"on_false","shape":7,"type":"FLOAT","link":19},{"localized_name":"为真时","name":"on_true","shape":7,"type":"FLOAT","link":20},{"localized_name":"切换","name":"switch","type":"BOOLEAN","widget":{"name":"switch"},"link":24}],"outputs":[{"localized_name":"输出","name":"output","type":"FLOAT","links":[21]}],"properties":{"Node name for S&R":"ComfySwitchNode"},"widgets_values":[false],"widgets_values_named":{"switch":false}},{"id":43,"type":"PrimitiveBoolean","pos":[843.0054075555552,868.0624253333334],"size":[270,58],"flags":{},"order":16,"mode":0,"inputs":[{"localized_name":"值","name":"value","type":"BOOLEAN","widget":{"name":"value"},"link":35}],"outputs":[{"localized_name":"布尔","name":"BOOLEAN","type":"BOOLEAN","links":[22,23,24]}],"properties":{"Node name for S&R":"PrimitiveBoolean"},"widgets_values":[false],"widgets_values_named":{"value":false}}],"groups":[],"links":[{"id":1,"origin_id":11,"origin_slot":0,"target_id":20,"target_slot":0,"type":"CLIP"},{"id":2,"origin_id":11,"origin_slot":0,"target_id":21,"target_slot":0,"type":"CLIP"},{"id":15,"origin_id":36,"origin_slot":0,"target_id":31,"target_slot":0,"type":"MODEL"},{"id":4,"origin_id":20,"origin_slot":0,"target_id":31,"target_slot":1,"type":"CONDITIONING"},{"id":5,"origin_id":21,"origin_slot":0,"target_id":31,"target_slot":2,"type":"CONDITIONING"},{"id":6,"origin_id":30,"origin_slot":0,"target_id":31,"target_slot":3,"type":"LATENT"},{"id":18,"origin_id":41,"origin_slot":0,"target_id":31,"target_slot":5,"type":"INT"},{"id":21,"origin_id":42,"origin_slot":0,"target_id":31,"target_slot":6,"type":"FLOAT"},{"id":7,"origin_id":31,"origin_slot":0,"target_id":32,"target_slot":0,"type":"LATENT"},{"id":8,"origin_id":12,"origin_slot":0,"target_id":32,"target_slot":1,"type":"VAE"},{"id":13,"origin_id":10,"origin_slot":0,"target_id":35,"target_slot":0,"type":"MODEL"},{"id":12,"origin_id":10,"origin_slot":0,"target_id":36,"target_slot":0,"type":"MODEL"},{"id":14,"origin_id":35,"origin_slot":0,"target_id":36,"target_slot":1,"type":"MODEL"},{"id":22,"origin_id":43,"origin_slot":0,"target_id":36,"target_slot":2,"type":"BOOLEAN"},{"id":16,"origin_id":37,"origin_slot":0,"target_id":41,"target_slot":0,"type":"INT"},{"id":17,"origin_id":38,"origin_slot":0,"target_id":41,"target_slot":1,"type":"INT"},{"id":23,"origin_id":43,"origin_slot":0,"target_id":41,"target_slot":2,"type":"BOOLEAN"},{"id":19,"origin_id":39,"origin_slot":0,"target_id":42,"target_slot":0,"type":"FLOAT"},{"id":20,"origin_id":40,"origin_slot":0,"target_id":42,"target_slot":1,"type":"FLOAT"},{"id":24,"origin_id":43,"origin_slot":0,"target_id":42,"target_slot":2,"type":"BOOLEAN"},{"id":10,"origin_id":-10,"origin_slot":0,"target_id":30,"target_slot":0,"type":"INT"},{"id":11,"origin_id":-10,"origin_slot":1,"target_id":30,"target_slot":1,"type":"INT"},{"id":9,"origin_id":32,"origin_slot":0,"target_id":-20,"target_slot":0,"type":"IMAGE"},{"id":28,"origin_id":-10,"origin_slot":2,"target_id":20,"target_slot":1,"type":"STRING"},{"id":29,"origin_id":-10,"origin_slot":3,"target_id":21,"target_slot":1,"type":"STRING"},{"id":30,"origin_id":-10,"origin_slot":4,"target_id":31,"target_slot":4,"type":"INT"},{"id":31,"origin_id":-10,"origin_slot":5,"target_id":10,"target_slot":0,"type":"COMBO"},{"id":32,"origin_id":-10,"origin_slot":6,"target_id":11,"target_slot":0,"type":"COMBO"},{"id":33,"origin_id":-10,"origin_slot":7,"target_id":12,"target_slot":0,"type":"COMBO"},{"id":34,"origin_id":-10,"origin_slot":8,"target_id":35,"target_slot":1,"type":"COMBO"},{"id":35,"origin_id":-10,"origin_slot":9,"target_id":43,"target_slot":0,"type":"BOOLEAN"},{"id":39,"origin_id":31,"origin_slot":0,"target_id":-20,"target_slot":1,"type":"LATENT"},{"id":40,"origin_id":36,"origin_slot":0,"target_id":-20,"target_slot":2,"type":"MODEL"},{"id":41,"origin_id":20,"origin_slot":0,"target_id":-20,"target_slot":3,"type":"CONDITIONING"},{"id":42,"origin_id":21,"origin_slot":0,"target_id":-20,"target_slot":4,"type":"CONDITIONING"},{"id":43,"origin_id":12,"origin_slot":0,"target_id":-20,"target_slot":5,"type":"VAE"}],"extra":{}}]},"config":{},"extra":{},"version":0.4};
const T2T_BASE_RAW = {"id":"9d461ffa-fabd-44b4-ad96-502068def931","revision":0,"last_node_id":48,"last_link_id":38,"nodes":[{"id":46,"type":"10b50400-c84a-4170-a6a3-3559168ebfe2","pos":[1346.0875946357414,759.5936942746893],"size":[210,334],"flags":{},"order":1,"mode":0,"inputs":[{"localized_name":"宽度","name":"width","type":"INT","widget":{"name":"width"},"link":36},{"localized_name":"高度","name":"height","type":"INT","widget":{"name":"height"},"link":37},{"name":"text","type":"STRING","widget":{"name":"text"},"link":null},{"name":"text_1","type":"STRING","widget":{"name":"text_1"},"link":null},{"name":"seed","type":"INT","widget":{"name":"seed"},"link":null},{"name":"unet_name","type":"COMBO","widget":{"name":"unet_name"},"link":null},{"name":"clip_name","type":"COMBO","widget":{"name":"clip_name"},"link":null},{"name":"vae_name","type":"COMBO","widget":{"name":"vae_name"},"link":null},{"name":"lora_name","type":"COMBO","widget":{"name":"lora_name"},"link":null},{"name":"value","type":"BOOLEAN","widget":{"name":"value"},"link":null}],"outputs":[{"localized_name":"图像","name":"IMAGE","type":"IMAGE","links":[38]}],"properties":{"previewExposures":[{"name":"$$canvas-image-preview","sourceNodeId":"31","sourcePreviewName":"$$canvas-image-preview"}]},"widgets_values":[1024,1024,"masterpiece, best quality, score_7, newest, highres, safe, 1girl, solo, long black hair, amber eyes, white sailor dress, hair ribbon, standing, looking at viewer, gentle smile, upper body, outdoors, cherry blossoms, wind, sunlight, depth of field","worst quality, low quality, score_1, score_2, score_3, blurry, jpeg artifacts, sepia",42,"anima-base-v1.0.safetensors","qwen_3_06b_base.safetensors","qwen_image_vae.safetensors","anima-turbo-lora-v0.2.safetensors",false],"widgets_values_named":{"width":1024,"height":1024,"text":"masterpiece, best quality, score_7, newest, highres, safe, 1girl, solo, long black hair, amber eyes, white sailor dress, hair ribbon, standing, looking at viewer, gentle smile, upper body, outdoors, cherry blossoms, wind, sunlight, depth of field","text_1":"worst quality, low quality, score_1, score_2, score_3, blurry, jpeg artifacts, sepia","seed":42,"unet_name":"anima-base-v1.0.safetensors","clip_name":"qwen_3_06b_base.safetensors","vae_name":"qwen_image_vae.safetensors","lora_name":"anima-turbo-lora-v0.2.safetensors","value":false}},{"id":47,"type":"ResolutionSelector","pos":[996.3680304983536,930.4362094626064],"size":[270,150],"flags":{},"order":0,"mode":0,"showAdvanced":true,"inputs":[{"localized_name":"宽高比","name":"aspect_ratio","type":"COMBO","widget":{"name":"aspect_ratio"},"link":null},{"localized_name":"百万像素","name":"megapixels","type":"FLOAT","widget":{"name":"megapixels"},"link":null},{"localized_name":"倍数","name":"multiple","type":"INT","widget":{"name":"multiple"},"link":null},{"localized_name":"预览","name":"preview","shape":7,"type":"RESOLUTION_PREVIEW","widget":{"name":"preview"},"link":null}],"outputs":[{"localized_name":"宽度","name":"width","type":"INT","links":[36]},{"localized_name":"高度","name":"height","type":"INT","links":[37]}],"properties":{"Node name for S&R":"ResolutionSelector"},"widgets_values":["1:1 (Square)",1,16],"widgets_values_named":{"aspect_ratio":"1:1 (Square)","megapixels":1,"multiple":16}},{"id":48,"type":"SaveImage","pos":[1616.2822998945096,759.5936942746894],"size":[270,58],"flags":{},"order":2,"mode":0,"inputs":[{"localized_name":"图片","name":"images","type":"IMAGE","link":38},{"localized_name":"文件名前缀","name":"filename_prefix","type":"STRING","widget":{"name":"filename_prefix"},"link":null}],"outputs":[{"localized_name":"images","name":"images","type":"IMAGE","links":null}],"properties":{},"widgets_values":["Anima/T2T"],"widgets_values_named":{"filename_prefix":"Anima/T2T"}}],"links":[[36,47,0,46,0,"INT"],[37,47,1,46,1,"INT"],[38,46,0,48,0,"IMAGE"]],"groups":[],"definitions":{"subgraphs":[{"id":"10b50400-c84a-4170-a6a3-3559168ebfe2","version":1,"state":{"lastGroupId":0,"lastNodeId":48,"lastLinkId":38,"lastRerouteId":0},"revision":0,"config":{},"name":"Anima T2T","inputNode":{"id":-10,"bounding":[-188,411.0312126666667,128,88]},"outputNode":{"id":-20,"bounding":[2194.5723666666668,421.0312126666667,128,68]},"inputs":[{"id":"a2df4528-0fca-446c-abc6-5f88a8100e3d","name":"width","type":"INT","linkIds":[10],"localized_name":"宽度","pos":[51,24]},{"id":"3019782d-63ea-4436-b0ca-88ebeaa288a2","name":"height","type":"INT","linkIds":[11],"localized_name":"高度","pos":[51,44]},{"id":"60e31796-9e28-4b99-8ea3-116d658a4bb9","name":"text","type":"STRING","linkIds":[28],"pos":[0,0]},{"id":"c54fdd7e-da3a-4966-a353-cfe292d8f621","name":"text_1","type":"STRING","linkIds":[29],"pos":[0,0]},{"id":"eb751047-edaf-4818-ad56-1a1ebc1a36f9","name":"seed","type":"INT","linkIds":[30],"pos":[0,0]},{"id":"2d718314-a659-4db2-b9b4-91bedc491ff9","name":"unet_name","type":"COMBO","linkIds":[31],"pos":[0,0]},{"id":"06889454-70a8-490e-8dfd-0f4e471cd2d2","name":"clip_name","type":"COMBO","linkIds":[32],"pos":[0,0]},{"id":"ab02516d-4158-4c2d-b329-d35b5fc72715","name":"vae_name","type":"COMBO","linkIds":[33],"pos":[0,0]},{"id":"6ca310c4-292d-41e9-8d7c-9e625db912e0","name":"lora_name","type":"COMBO","linkIds":[34],"pos":[0,0]},{"id":"b780ed5d-9a56-4d74-ae21-433a279bfded","name":"value","type":"BOOLEAN","linkIds":[35],"pos":[0,0]}],"outputs":[{"id":"0a283c9c-8db0-4d33-9d24-40a38f5f100a","name":"IMAGE","type":"IMAGE","linkIds":[9],"localized_name":"图像","pos":[24,24]}],"widgets":[],"nodes":[{"id":10,"type":"UNETLoader","pos":[0,10],"size":[340,90],"flags":{},"order":4,"mode":0,"inputs":[{"localized_name":"UNet名称","name":"unet_name","type":"COMBO","widget":{"name":"unet_name"},"link":31},{"localized_name":"数据类型","name":"weight_dtype","type":"COMBO","widget":{"name":"weight_dtype"},"link":null}],"outputs":[{"localized_name":"模型","name":"MODEL","type":"MODEL","slot_index":0,"links":[12,13]}],"properties":{"Node name for S&R":"UNETLoader"},"widgets_values":["anima-base-v1.0.safetensors","default"],"widgets_values_named":{"unet_name":"anima-base-v1.0.safetensors","weight_dtype":"default"}},{"id":11,"type":"CLIPLoader","pos":[0,170],"size":[340,130],"flags":{},"order":5,"mode":0,"inputs":[{"localized_name":"CLIP名称","name":"clip_name","type":"COMBO","widget":{"name":"clip_name"},"link":32},{"localized_name":"类型","name":"type","type":"COMBO","widget":{"name":"type"},"link":null},{"localized_name":"设备","name":"device","shape":7,"type":"COMBO","widget":{"name":"device"},"link":null}],"outputs":[{"localized_name":"CLIP","name":"CLIP","type":"CLIP","slot_index":0,"links":[1,2]}],"properties":{"Node name for S&R":"CLIPLoader"},"widgets_values":["qwen_3_06b_base.safetensors","stable_diffusion","default"],"widgets_values_named":{"clip_name":"qwen_3_06b_base.safetensors","type":"stable_diffusion","device":"default"}},{"id":12,"type":"VAELoader","pos":[0,380],"size":[300,60],"flags":{},"order":6,"mode":0,"inputs":[{"localized_name":"vae名称","name":"vae_name","type":"COMBO","widget":{"name":"vae_name"},"link":33}],"outputs":[{"localized_name":"VAE","name":"VAE","type":"VAE","slot_index":0,"links":[8]}],"properties":{"Node name for S&R":"VAELoader"},"widgets_values":["qwen_image_vae.safetensors"],"widgets_values_named":{"vae_name":"qwen_image_vae.safetensors"}},{"id":20,"type":"CLIPTextEncode","pos":[400,10],"size":[400,200],"flags":{},"order":7,"mode":0,"inputs":[{"localized_name":"clip","name":"clip","type":"CLIP","link":1},{"localized_name":"文本","name":"text","type":"STRING","widget":{"name":"text"},"link":28}],"outputs":[{"localized_name":"条件","name":"CONDITIONING","type":"CONDITIONING","slot_index":0,"links":[4]}],"title":"Positive","properties":{"Node name for S&R":"CLIPTextEncode"},"widgets_values":["masterpiece, best quality, score_7, newest, highres, safe, 1girl, solo, long black hair, amber eyes, white sailor dress, hair ribbon, standing, looking at viewer, gentle smile, upper body, outdoors, cherry blossoms, wind, sunlight, depth of field"],"widgets_values_named":{"text":"masterpiece, best quality, score_7, newest, highres, safe, 1girl, solo, long black hair, amber eyes, white sailor dress, hair ribbon, standing, looking at viewer, gentle smile, upper body, outdoors, cherry blossoms, wind, sunlight, depth of field"}},{"id":21,"type":"CLIPTextEncode","pos":[400,250],"size":[400,200],"flags":{},"order":8,"mode":0,"inputs":[{"localized_name":"clip","name":"clip","type":"CLIP","link":2},{"localized_name":"文本","name":"text","type":"STRING","widget":{"name":"text"},"link":29}],"outputs":[{"localized_name":"条件","name":"CONDITIONING","type":"CONDITIONING","slot_index":0,"links":[5]}],"title":"Negative","properties":{"Node name for S&R":"CLIPTextEncode"},"widgets_values":["worst quality, low quality, score_1, score_2, score_3, blurry, jpeg artifacts, sepia"],"widgets_values_named":{"text":"worst quality, low quality, score_1, score_2, score_3, blurry, jpeg artifacts, sepia"}},{"id":30,"type":"EmptyLatentImage","pos":[0,510],"size":[320,110],"flags":{},"order":9,"mode":0,"inputs":[{"localized_name":"宽度","name":"width","type":"INT","widget":{"name":"width"},"link":10},{"localized_name":"高度","name":"height","type":"INT","widget":{"name":"height"},"link":11},{"localized_name":"批量大小","name":"batch_size","type":"INT","widget":{"name":"batch_size"},"link":null}],"outputs":[{"localized_name":"Latent","name":"LATENT","type":"LATENT","slot_index":0,"links":[6]}],"properties":{"Node name for S&R":"EmptyLatentImage"},"widgets_values":[1024,1024,1],"widgets_values_named":{"width":1024,"height":1024,"batch_size":1}},{"id":31,"type":"KSampler","pos":[1529.5723666666668,60],"size":[320,270],"flags":{},"order":10,"mode":0,"inputs":[{"localized_name":"模型","name":"model","type":"MODEL","link":15},{"localized_name":"正面条件","name":"positive","type":"CONDITIONING","link":4},{"localized_name":"负面条件","name":"negative","type":"CONDITIONING","link":5},{"localized_name":"Latent图像","name":"latent_image","type":"LATENT","link":6},{"localized_name":"种子","name":"seed","type":"INT","widget":{"name":"seed"},"link":30},{"localized_name":"步数","name":"steps","type":"INT","widget":{"name":"steps"},"link":18},{"localized_name":"cfg","name":"cfg","type":"FLOAT","widget":{"name":"cfg"},"link":21},{"localized_name":"采样器名称","name":"sampler_name","type":"COMBO","widget":{"name":"sampler_name"},"link":null},{"localized_name":"调度器","name":"scheduler","type":"COMBO","widget":{"name":"scheduler"},"link":null},{"localized_name":"降噪","name":"denoise","type":"FLOAT","widget":{"name":"denoise"},"link":null}],"outputs":[{"localized_name":"Latent","name":"LATENT","type":"LATENT","slot_index":0,"links":[7]}],"properties":{"Node name for S&R":"KSampler"},"widgets_values":[42,"fixed",30,4,"euler","simple",1],"widgets_values_named":{"seed":42,"control_after_generate":"fixed","steps":30,"cfg":4,"sampler_name":"euler","scheduler":"simple","denoise":1}},{"id":32,"type":"VAEDecode","pos":[1909.5723666666668,110],"size":[220,50],"flags":{},"order":11,"mode":0,"inputs":[{"localized_name":"Latent","name":"samples","type":"LATENT","link":7},{"localized_name":"vae","name":"vae","type":"VAE","link":8}],"outputs":[{"localized_name":"图像","name":"IMAGE","type":"IMAGE","slot_index":0,"links":[9]}],"properties":{"Node name for S&R":"VAEDecode"}},{"id":35,"type":"LoraLoaderModelOnly","pos":[843.0054075555553,10.626901333333421],"size":[270,82],"flags":{},"order":12,"mode":0,"inputs":[{"localized_name":"模型","name":"model","type":"MODEL","link":13},{"localized_name":"LoRA名称","name":"lora_name","type":"COMBO","widget":{"name":"lora_name"},"link":34},{"localized_name":"模型强度","name":"strength_model","type":"FLOAT","widget":{"name":"strength_model"},"link":null}],"outputs":[{"localized_name":"模型","name":"MODEL","type":"MODEL","links":[14]}],"properties":{"Node name for S&R":"LoraLoaderModelOnly"},"widgets_values":["anima-turbo-lora-v0.2.safetensors",1],"widgets_values_named":{"lora_name":"anima-turbo-lora-v0.2.safetensors","strength_model":1}},{"id":36,"type":"ComfySwitchNode","pos":[1148.3044198888886,12.792142555555643],"size":[270,78],"flags":{},"order":13,"mode":0,"inputs":[{"localized_name":"为假时","name":"on_false","shape":7,"type":"MODEL","link":12},{"localized_name":"为真时","name":"on_true","shape":7,"type":"MODEL","link":14},{"localized_name":"切换","name":"switch","type":"BOOLEAN","widget":{"name":"switch"},"link":22}],"outputs":[{"localized_name":"输出","name":"output","type":"MODEL","links":[15]}],"properties":{"Node name for S&R":"ComfySwitchNode"},"widgets_values":[false],"widgets_values_named":{"switch":false}},{"id":37,"type":"PrimitiveInt","pos":[843.0054075555552,196.83764644444454],"size":[270,82],"flags":{},"order":0,"mode":0,"inputs":[{"localized_name":"数值","name":"value","type":"INT","widget":{"name":"value"},"link":null}],"outputs":[{"localized_name":"整数","name":"INT","type":"INT","links":[16]}],"properties":{"Node name for S&R":"PrimitiveInt"},"widgets_values":[30,"fixed"],"widgets_values_named":{"value":30,"control_after_generate":"fixed"}},{"id":38,"type":"PrimitiveInt","pos":[843.0054075555552,374.3874266666668],"size":[270,82],"flags":{},"order":1,"mode":0,"inputs":[{"localized_name":"数值","name":"value","type":"INT","widget":{"name":"value"},"link":null}],"outputs":[{"localized_name":"整数","name":"INT","type":"INT","links":[17]}],"properties":{"Node name for S&R":"PrimitiveInt"},"widgets_values":[8,"fixed"],"widgets_values_named":{"value":8,"control_after_generate":"fixed"}},{"id":39,"type":"PrimitiveFloat","pos":[843.0054075555552,551.9372068888889],"size":[270,58],"flags":{},"order":2,"mode":0,"inputs":[{"localized_name":"值","name":"value","type":"FLOAT","widget":{"name":"value"},"link":null}],"outputs":[{"localized_name":"浮点","name":"FLOAT","type":"FLOAT","links":[19]}],"properties":{"Node name for S&R":"PrimitiveFloat"},"widgets_values":[4],"widgets_values_named":{"value":4}},{"id":40,"type":"PrimitiveFloat","pos":[843.0054075555552,709.999816111111],"size":[270,58],"flags":{},"order":3,"mode":0,"inputs":[{"localized_name":"值","name":"value","type":"FLOAT","widget":{"name":"value"},"link":null}],"outputs":[{"localized_name":"浮点","name":"FLOAT","type":"FLOAT","links":[20]}],"properties":{"Node name for S&R":"PrimitiveFloat"},"widgets_values":[1],"widgets_values_named":{"value":1}},{"id":41,"type":"ComfySwitchNode","pos":[1148.3044198888886,305.0997075555557],"size":[270,78],"flags":{},"order":14,"mode":0,"inputs":[{"localized_name":"为假时","name":"on_false","shape":7,"type":"INT","link":16},{"localized_name":"为真时","name":"on_true","shape":7,"type":"INT","link":17},{"localized_name":"切换","name":"switch","type":"BOOLEAN","widget":{"name":"switch"},"link":23}],"outputs":[{"localized_name":"输出","name":"output","type":"INT","links":[18]}],"properties":{"Node name for S&R":"ComfySwitchNode"},"widgets_values":[false],"widgets_values_named":{"switch":false}},{"id":42,"type":"ComfySwitchNode","pos":[1148.3044198888886,640.712097],"size":[270,78],"flags":{},"order":15,"mode":0,"inputs":[{"localized_name":"为假时","name":"on_false","shape":7,"type":"FLOAT","link":19},{"localized_name":"为真时","name":"on_true","shape":7,"type":"FLOAT","link":20},{"localized_name":"切换","name":"switch","type":"BOOLEAN","widget":{"name":"switch"},"link":24}],"outputs":[{"localized_name":"输出","name":"output","type":"FLOAT","links":[21]}],"properties":{"Node name for S&R":"ComfySwitchNode"},"widgets_values":[false],"widgets_values_named":{"switch":false}},{"id":43,"type":"PrimitiveBoolean","pos":[843.0054075555552,868.0624253333334],"size":[270,58],"flags":{},"order":16,"mode":0,"inputs":[{"localized_name":"值","name":"value","type":"BOOLEAN","widget":{"name":"value"},"link":35}],"outputs":[{"localized_name":"布尔","name":"BOOLEAN","type":"BOOLEAN","links":[22,23,24]}],"properties":{"Node name for S&R":"PrimitiveBoolean"},"widgets_values":[false],"widgets_values_named":{"value":false}}],"groups":[],"links":[{"id":1,"origin_id":11,"origin_slot":0,"target_id":20,"target_slot":0,"type":"CLIP"},{"id":2,"origin_id":11,"origin_slot":0,"target_id":21,"target_slot":0,"type":"CLIP"},{"id":15,"origin_id":36,"origin_slot":0,"target_id":31,"target_slot":0,"type":"MODEL"},{"id":4,"origin_id":20,"origin_slot":0,"target_id":31,"target_slot":1,"type":"CONDITIONING"},{"id":5,"origin_id":21,"origin_slot":0,"target_id":31,"target_slot":2,"type":"CONDITIONING"},{"id":6,"origin_id":30,"origin_slot":0,"target_id":31,"target_slot":3,"type":"LATENT"},{"id":18,"origin_id":41,"origin_slot":0,"target_id":31,"target_slot":5,"type":"INT"},{"id":21,"origin_id":42,"origin_slot":0,"target_id":31,"target_slot":6,"type":"FLOAT"},{"id":7,"origin_id":31,"origin_slot":0,"target_id":32,"target_slot":0,"type":"LATENT"},{"id":8,"origin_id":12,"origin_slot":0,"target_id":32,"target_slot":1,"type":"VAE"},{"id":13,"origin_id":10,"origin_slot":0,"target_id":35,"target_slot":0,"type":"MODEL"},{"id":12,"origin_id":10,"origin_slot":0,"target_id":36,"target_slot":0,"type":"MODEL"},{"id":14,"origin_id":35,"origin_slot":0,"target_id":36,"target_slot":1,"type":"MODEL"},{"id":22,"origin_id":43,"origin_slot":0,"target_id":36,"target_slot":2,"type":"BOOLEAN"},{"id":16,"origin_id":37,"origin_slot":0,"target_id":41,"target_slot":0,"type":"INT"},{"id":17,"origin_id":38,"origin_slot":0,"target_id":41,"target_slot":1,"type":"INT"},{"id":23,"origin_id":43,"origin_slot":0,"target_id":41,"target_slot":2,"type":"BOOLEAN"},{"id":19,"origin_id":39,"origin_slot":0,"target_id":42,"target_slot":0,"type":"FLOAT"},{"id":20,"origin_id":40,"origin_slot":0,"target_id":42,"target_slot":1,"type":"FLOAT"},{"id":24,"origin_id":43,"origin_slot":0,"target_id":42,"target_slot":2,"type":"BOOLEAN"},{"id":10,"origin_id":-10,"origin_slot":0,"target_id":30,"target_slot":0,"type":"INT"},{"id":11,"origin_id":-10,"origin_slot":1,"target_id":30,"target_slot":1,"type":"INT"},{"id":9,"origin_id":32,"origin_slot":0,"target_id":-20,"target_slot":0,"type":"IMAGE"},{"id":28,"origin_id":-10,"origin_slot":2,"target_id":20,"target_slot":1,"type":"STRING"},{"id":29,"origin_id":-10,"origin_slot":3,"target_id":21,"target_slot":1,"type":"STRING"},{"id":30,"origin_id":-10,"origin_slot":4,"target_id":31,"target_slot":4,"type":"INT"},{"id":31,"origin_id":-10,"origin_slot":5,"target_id":10,"target_slot":0,"type":"COMBO"},{"id":32,"origin_id":-10,"origin_slot":6,"target_id":11,"target_slot":0,"type":"COMBO"},{"id":33,"origin_id":-10,"origin_slot":7,"target_id":12,"target_slot":0,"type":"COMBO"},{"id":34,"origin_id":-10,"origin_slot":8,"target_id":35,"target_slot":1,"type":"COMBO"},{"id":35,"origin_id":-10,"origin_slot":9,"target_id":43,"target_slot":0,"type":"BOOLEAN"}],"extra":{}}]},"config":{},"extra":{},"version":0.4};

export const L8A_L4_VIEW = {"scale":0.6156785505676053,"offset":[-1104.2322595772066,-681.1366573790258]};
export const L8A_T2T_VIEW = {"scale":0.8194681508054829,"offset":[-483.3867764641825,-222.4225045519738]};

export const TPL_A_L8 = 'masterpiece, best quality, score_7, newest, highres, safe, 1girl, solo, long black hair, amber eyes, white sailor dress, hair ribbon, standing, looking at viewer, gentle smile, upper body, outdoors, cherry blossoms, wind, sunlight, depth of field';
export const NEG_L8 = 'worst quality, low quality, score_1, score_2, score_3, blurry, jpeg artifacts, sepia';
export const PREFIX_GRID = 'Anima/L8_grid';
export const PREFIX_LOOP_R = 'Anima/L8_loop_r';
export const PREFIX_LOOP = 'Anima/L8_loop';
export const PREFIX_VARS = 'Anima/L8_hires_%date:yyyy-MM-dd%_d%ks.denoise%_s%up.scale_by%/img';

// L8_grid 节点 ID（1–25）
export const G = {
  unet1: 1, unet2: 2, clip: 3, vae: 4, empty: 5,
  lora: 6, pos: 7, neg: 8, seed42: 9, steps30: 10, cfg4: 11, prim: 12,
  ks1: 13, dec1: 14, ov1: 15,
  ks2: 16, dec2: 17, ov2: 18,
  ks3: 19, dec3: 20, ov3: 21,
  st1: 22, st2: 23, grid: 24, save: 25,
};
export const G_POS = {
  1: [60, 60], 2: [60, 260], 3: [60, 460], 4: [60, 720], 5: [60, 920],
  6: [500, 60], 7: [500, 260], 8: [500, 520], 9: [500, 780], 10: [500, 930], 11: [500, 1080], 12: [500, 1220],
  13: [1020, 60], 14: [1420, 120], 15: [1720, 60],
  16: [1020, 480], 17: [1420, 540], 18: [1720, 480],
  19: [1020, 900], 20: [1420, 960], 21: [1720, 900],
  22: [2200, 220], 23: [2560, 560], 24: [2940, 480], 25: [3320, 480],
};

// L8_loop 节点 ID（沿用 L4 46–64；新节点 67–73）
export const L = {
  sg: 46, rs: 47, saveT2t: 48, saveA: 52, up: 53, ks: 54, decOld: 55, saveR: 56, saveC: 60,
  startLoop: 67, decTiled: 68, strFmt: 69, ov: 70, endLoop: 71, grid: 72, saveGrid: 73,
};
export const L_POS = {
  startLoop: [1220, 1420],
  decTiled: [2320, 1340],
  strFmt: [2320, 1550],
  ov: [2760, 1160],
  endLoop: [3300, 1320],
  saveRMoved: [3760, 1320],
  grid: [3760, 1780],
  saveGrid: [4180, 1780],
};

const BODIES = {"UNETLoader":{"type":"UNETLoader","size":[270,82],"flags":{},"mode":0,"properties":{"Node name for S&R":"UNETLoader"},"inputs":[{"localized_name":"UNet名称","name":"unet_name","type":"COMBO","widget":{"name":"unet_name"},"link":null},{"localized_name":"数据类型","name":"weight_dtype","type":"COMBO","widget":{"name":"weight_dtype"},"link":null}],"outputs":[{"localized_name":"模型","name":"MODEL","type":"MODEL","links":null}],"widgets_values":["anima-aesthetic-v1.1.safetensors","default"],"widgets_values_named":{"unet_name":"anima-aesthetic-v1.1.safetensors","weight_dtype":"default"}},"CLIPLoader":{"type":"CLIPLoader","size":[270,106],"flags":{},"mode":0,"properties":{"Node name for S&R":"CLIPLoader"},"inputs":[{"localized_name":"CLIP名称","name":"clip_name","type":"COMBO","widget":{"name":"clip_name"},"link":null},{"localized_name":"类型","name":"type","type":"COMBO","widget":{"name":"type"},"link":null},{"localized_name":"设备","name":"device","shape":7,"type":"COMBO","widget":{"name":"device"},"link":null}],"outputs":[{"localized_name":"CLIP","name":"CLIP","type":"CLIP","links":null}],"widgets_values":["qwen_3_06b_base.safetensors","stable_diffusion","default"],"widgets_values_named":{"clip_name":"qwen_3_06b_base.safetensors","type":"stable_diffusion","device":"default"}},"VAELoader":{"type":"VAELoader","size":[270,58],"flags":{},"mode":0,"properties":{"Node name for S&R":"VAELoader"},"inputs":[{"localized_name":"vae名称","name":"vae_name","type":"COMBO","widget":{"name":"vae_name"},"link":null}],"outputs":[{"localized_name":"VAE","name":"VAE","type":"VAE","links":null}],"widgets_values":["qwen_image_vae.safetensors"],"widgets_values_named":{"vae_name":"qwen_image_vae.safetensors"}},"LoraLoaderModelOnly":{"type":"LoraLoaderModelOnly","size":[270,82],"flags":{},"mode":0,"properties":{"Node name for S&R":"LoraLoaderModelOnly"},"inputs":[{"localized_name":"模型","name":"model","type":"MODEL","link":null},{"localized_name":"LoRA名称","name":"lora_name","type":"COMBO","widget":{"name":"lora_name"},"link":null},{"localized_name":"模型强度","name":"strength_model","type":"FLOAT","widget":{"name":"strength_model"},"link":null}],"outputs":[{"localized_name":"模型","name":"MODEL","type":"MODEL","links":null}],"widgets_values":["Maya-A1_v1.safetensors",1],"widgets_values_named":{"lora_name":"Maya-A1_v1.safetensors","strength_model":1}},"CLIPTextEncode":{"type":"CLIPTextEncode","size":[400,200],"flags":{},"mode":0,"properties":{"Node name for S&R":"CLIPTextEncode"},"inputs":[{"localized_name":"文本","name":"text","type":"STRING","widget":{"name":"text"},"link":null},{"localized_name":"clip","name":"clip","type":"CLIP","link":null}],"outputs":[{"localized_name":"条件","name":"CONDITIONING","type":"CONDITIONING","links":null}],"widgets_values":[""],"widgets_values_named":{"text":""}},"EmptyLatentImage":{"type":"EmptyLatentImage","size":[270,106],"flags":{},"mode":0,"properties":{"Node name for S&R":"EmptyLatentImage"},"inputs":[{"localized_name":"宽度","name":"width","type":"INT","widget":{"name":"width"},"link":null},{"localized_name":"高度","name":"height","type":"INT","widget":{"name":"height"},"link":null},{"localized_name":"批量大小","name":"batch_size","type":"INT","widget":{"name":"batch_size"},"link":null}],"outputs":[{"localized_name":"Latent","name":"LATENT","type":"LATENT","links":null}],"widgets_values":[1024,1024,1],"widgets_values_named":{"width":1024,"height":1024,"batch_size":1}},"PrimitiveInt":{"type":"PrimitiveInt","size":[270,82],"flags":{},"mode":0,"properties":{"Node name for S&R":"PrimitiveInt"},"inputs":[{"localized_name":"数值","name":"value","type":"INT","widget":{"name":"value"},"link":null}],"outputs":[{"localized_name":"整数","name":"INT","type":"INT","links":null}],"widgets_values":[0,"fixed"],"widgets_values_named":{"value":0,"control_after_generate":"fixed"}},"PrimitiveFloat":{"type":"PrimitiveFloat","size":[270,58],"flags":{},"mode":0,"properties":{"Node name for S&R":"PrimitiveFloat"},"inputs":[{"localized_name":"值","name":"value","type":"FLOAT","widget":{"name":"value"},"link":null}],"outputs":[{"localized_name":"浮点","name":"FLOAT","type":"FLOAT","links":null}],"widgets_values":[0],"widgets_values_named":{"value":0}},"PrimitiveNode":{"type":"PrimitiveNode","size":[173.857421875,60],"flags":{},"mode":0,"properties":{"Run widget replace on values":false},"inputs":[],"outputs":[{"name":"connect to widget input","type":"*","links":null}]},"PrimitiveNode_wired":{"type":"PrimitiveNode","size":[210,106],"flags":{},"mode":0,"properties":{"Run widget replace on values":false},"inputs":[],"outputs":[{"name":"COMBO","type":"COMBO","widget":{"name":"sampler_name"},"links":null}],"widgets_values":["euler","fixed",""],"widgets_values_named":{"sampler_name":"euler","control_after_generate":"fixed","control_filter_list":""}},"KSampler":{"type":"KSampler","size":[270,262],"flags":{},"mode":0,"properties":{"Node name for S&R":"KSampler"},"inputs":[{"localized_name":"模型","name":"model","type":"MODEL","link":null},{"localized_name":"种子","name":"seed","type":"INT","widget":{"name":"seed"},"link":null},{"localized_name":"步数","name":"steps","type":"INT","widget":{"name":"steps"},"link":null},{"localized_name":"cfg","name":"cfg","type":"FLOAT","widget":{"name":"cfg"},"link":null},{"localized_name":"采样器名称","name":"sampler_name","type":"COMBO","widget":{"name":"sampler_name"},"link":null},{"localized_name":"调度器","name":"scheduler","type":"COMBO","widget":{"name":"scheduler"},"link":null},{"localized_name":"正面条件","name":"positive","type":"CONDITIONING","link":null},{"localized_name":"负面条件","name":"negative","type":"CONDITIONING","link":null},{"localized_name":"Latent图像","name":"latent_image","type":"LATENT","link":null},{"localized_name":"降噪","name":"denoise","type":"FLOAT","widget":{"name":"denoise"},"link":null}],"outputs":[{"localized_name":"Latent","name":"LATENT","type":"LATENT","links":null}],"widgets_values":[0,"randomize",20,8,"euler","simple",1],"widgets_values_named":{"seed":0,"control_after_generate":"randomize","steps":20,"cfg":8,"sampler_name":"euler","scheduler":"simple","denoise":1}},"VAEDecode":{"type":"VAEDecode","size":[140,46],"flags":{},"mode":0,"properties":{"Node name for S&R":"VAEDecode"},"inputs":[{"localized_name":"Latent","name":"samples","type":"LATENT","link":null},{"localized_name":"vae","name":"vae","type":"VAE","link":null}],"outputs":[{"localized_name":"图像","name":"IMAGE","type":"IMAGE","links":null}]},"VAEDecodeTiled":{"type":"VAEDecodeTiled","size":[270,150],"flags":{},"mode":0,"properties":{"Node name for S&R":"VAEDecodeTiled"},"inputs":[{"localized_name":"Latent","name":"samples","type":"LATENT","link":null},{"localized_name":"vae","name":"vae","type":"VAE","link":null},{"localized_name":"分块尺寸","name":"tile_size","type":"INT","widget":{"name":"tile_size"},"link":null},{"localized_name":"重叠","name":"overlap","type":"INT","widget":{"name":"overlap"},"link":null},{"localized_name":"时间尺寸","name":"temporal_size","type":"INT","widget":{"name":"temporal_size"},"link":null},{"localized_name":"时间重叠","name":"temporal_overlap","type":"INT","widget":{"name":"temporal_overlap"},"link":null}],"outputs":[{"localized_name":"图像","name":"IMAGE","type":"IMAGE","links":null}],"widgets_values":[512,64,64,8],"widgets_values_named":{"tile_size":512,"overlap":64,"temporal_size":64,"temporal_overlap":8}},"TextOverlay":{"type":"TextOverlay","size":[400,208],"flags":{},"mode":0,"properties":{"Node name for S&R":"TextOverlay"},"inputs":[{"localized_name":"图像","name":"images","type":"IMAGE","link":null},{"localized_name":"文字","name":"text","type":"STRING","widget":{"name":"text"},"link":null},{"localized_name":"字体大小","name":"font_size","type":"FLOAT","widget":{"name":"font_size"},"link":null},{"localized_name":"颜色","name":"color","type":"COLOR","widget":{"name":"color"},"link":null},{"localized_name":"位置","name":"position","type":"COMBO","widget":{"name":"position"},"link":null},{"localized_name":"对齐","name":"align","type":"COMBO","widget":{"name":"align"},"link":null},{"localized_name":"描边","name":"outline","type":"BOOLEAN","widget":{"name":"outline"},"link":null}],"outputs":[{"localized_name":"图像","name":"images","type":"IMAGE","links":null}],"widgets_values":["",5,"#ffffff","top","left",true],"widgets_values_named":{"text":"","font_size":5,"color":"#ffffff","position":"top","align":"left","outline":true}},"ImageStitch":{"type":"ImageStitch","size":[270,150],"flags":{},"mode":0,"properties":{"Node name for S&R":"ImageStitch"},"inputs":[{"localized_name":"图像1","name":"image1","type":"IMAGE","link":null},{"localized_name":"方向","name":"direction","type":"COMBO","widget":{"name":"direction"},"link":null},{"localized_name":"匹配图像尺寸","name":"match_image_size","type":"BOOLEAN","widget":{"name":"match_image_size"},"link":null},{"localized_name":"间距宽度","name":"spacing_width","type":"INT","widget":{"name":"spacing_width"},"link":null},{"localized_name":"间距颜色","name":"spacing_color","type":"COMBO","widget":{"name":"spacing_color"},"link":null},{"localized_name":"图像2","name":"image2","shape":7,"type":"IMAGE","link":null}],"outputs":[{"localized_name":"图像","name":"IMAGE","type":"IMAGE","links":null}],"widgets_values":["right",true,0,"white"],"widgets_values_named":{"direction":"right","match_image_size":true,"spacing_width":0,"spacing_color":"white"}},"ImageGrid":{"type":"ImageGrid","size":[270,130],"flags":{},"mode":0,"properties":{"Node name for S&R":"ImageGrid"},"inputs":[{"localized_name":"图像","name":"images","type":"IMAGE","link":null},{"localized_name":"列数","name":"columns","type":"INT","widget":{"name":"columns"},"link":null},{"localized_name":"单元格宽度","name":"cell_width","type":"INT","widget":{"name":"cell_width"},"link":null},{"localized_name":"单元格高度","name":"cell_height","type":"INT","widget":{"name":"cell_height"},"link":null},{"localized_name":"间距","name":"padding","type":"INT","widget":{"name":"padding"},"link":null}],"outputs":[{"localized_name":"图像","name":"images","type":"IMAGE","links":null}],"widgets_values":[4,256,256,4],"widgets_values_named":{"columns":4,"cell_width":256,"cell_height":256,"padding":4}},"SaveImage":{"type":"SaveImage","size":[270,58],"flags":{},"mode":0,"properties":{},"inputs":[{"localized_name":"图片","name":"images","type":"IMAGE","link":null},{"localized_name":"文件名前缀","name":"filename_prefix","type":"STRING","widget":{"name":"filename_prefix"},"link":null}],"outputs":[{"localized_name":"images","name":"images","type":"IMAGE","links":null}],"widgets_values":["ComfyUI"],"widgets_values_named":{"filename_prefix":"ComfyUI"}},"StartLoop":{"type":"StartLoop","size":[349.177734375,186],"flags":{},"mode":0,"properties":{"Node name for S&R":"StartLoop"},"inputs":[{"localized_name":"num_iterations","name":"mode.num_iterations","type":"INT","widget":{"name":"mode.num_iterations"},"link":null},{"localized_name":"mode","name":"mode","type":"COMFY_DYNAMICCOMBO_V3","widget":{"name":"mode"},"link":null},{"localized_name":"cache_iterations","name":"cache_iterations","type":"BOOLEAN","widget":{"name":"cache_iterations"},"link":null},{"localized_name":"parent_iteration","name":"parent_iteration","shape":7,"type":"INT","link":null},{"localized_name":"initial_iteration_value","name":"initial_iteration_value","shape":7,"type":"*","link":null}],"outputs":[{"localized_name":"iteration_index","name":"iteration_index","type":"INT","links":null},{"localized_name":"is_first","name":"is_first","type":"BOOLEAN","links":null},{"localized_name":"is_last","name":"is_last","type":"BOOLEAN","links":null},{"localized_name":"list_item","name":"list_item","type":"*","links":null},{"localized_name":"current_iteration_value","name":"current_iteration_value","type":"*","links":null}],"widgets_values":["simple",4,false],"widgets_values_named":{"mode":"simple","mode.num_iterations":4,"cache_iterations":false}},"StartLoop_For":{"type":"StartLoop","size":[349.177734375,234],"flags":{},"mode":0,"properties":{"Node name for S&R":"StartLoop"},"inputs":[{"localized_name":"mode","name":"mode","type":"COMFY_DYNAMICCOMBO_V3","widget":{"name":"mode"},"link":null},{"localized_name":"start_iteration_index","name":"mode.start_iteration_index","type":"INT","widget":{"name":"mode.start_iteration_index"},"link":null},{"localized_name":"max_iteration","name":"mode.max_iteration","type":"INT","widget":{"name":"mode.max_iteration"},"link":null},{"localized_name":"step","name":"mode.step","type":"INT","widget":{"name":"mode.step"},"link":null},{"localized_name":"cache_iterations","name":"cache_iterations","type":"BOOLEAN","widget":{"name":"cache_iterations"},"link":null},{"localized_name":"parent_iteration","name":"parent_iteration","shape":7,"type":"INT","link":null},{"localized_name":"initial_iteration_value","name":"initial_iteration_value","shape":7,"type":"*","link":null}],"outputs":[{"localized_name":"iteration_index","name":"iteration_index","type":"INT","links":null},{"localized_name":"is_first","name":"is_first","type":"BOOLEAN","links":null},{"localized_name":"is_last","name":"is_last","type":"BOOLEAN","links":null},{"localized_name":"list_item","name":"list_item","type":"*","links":null},{"localized_name":"current_iteration_value","name":"current_iteration_value","type":"*","links":null}],"widgets_values":["For",0,4,1,false],"widgets_values_named":{"mode":"For","mode.start_iteration_index":0,"mode.max_iteration":4,"mode.step":1,"cache_iterations":false}},"EndLoop":{"type":"EndLoop","size":[270,118],"flags":{},"mode":0,"properties":{"Node name for S&R":"EndLoop"},"inputs":[{"localized_name":"accumulate","name":"accumulate","type":"BOOLEAN","widget":{"name":"accumulate"},"link":null},{"localized_name":"output_value","name":"output_value","shape":7,"type":"*","link":null},{"localized_name":"next_iteration_value","name":"next_iteration_value","shape":7,"type":"*","link":null},{"name":"terminations","type":"COMFY_AUTOGROW_V3","link":null},{"localized_name":"termination0","name":"terminations.termination0","shape":7,"type":"*","link":null}],"outputs":[{"localized_name":"outputs","name":"outputs","shape":6,"type":"*","links":null}],"widgets_values":[false],"widgets_values_named":{"accumulate":false}},"StringFormat":{"type":"StringFormat","size":[400,200],"flags":{},"mode":0,"properties":{"Node name for S&R":"StringFormat"},"inputs":[{"name":"values","type":"COMFY_AUTOGROW_V3","link":null},{"localized_name":"a","name":"values.a","shape":7,"type":"*","link":null},{"localized_name":"f_string","name":"f_string","type":"STRING","widget":{"name":"f_string"},"link":null}],"outputs":[{"localized_name":"字符串","name":"STRING","type":"STRING","links":null}],"widgets_values":["{a}"],"widgets_values_named":{"f_string":"{a}"}}};

const clone = (o) => structuredClone(o);

const KS_ORDER = ['model', 'seed', 'steps', 'cfg', 'sampler_name', 'scheduler', 'positive', 'negative', 'latent_image', 'denoise'];
const INNER_ORDER = {
  20: ['text', 'clip'], 21: ['text', 'clip'],
  31: KS_ORDER,
  36: ['switch', 'on_false', 'on_true'], 41: ['switch', 'on_false', 'on_true'], 42: ['switch', 'on_false', 'on_true'],
};

function reorderInputs(n, order) {
  const oldIdx = {};
  n.inputs.forEach((i, k) => (oldIdx[i.name] = k));
  if (order.length !== n.inputs.length || order.some((nm) => !(nm in oldIdx))) {
    throw new Error(`l8a-stage：节点 ${n.id}（${n.type}）输入与 1.61.16 顺序表不符：${n.inputs.map((i) => i.name).join(',')}`);
  }
  const m = {};
  order.forEach((nm, k) => (m[oldIdx[nm]] = k));
  n.inputs = order.map((nm) => n.inputs[oldIdx[nm]]);
  return m;
}

/** L4-built-r7.json 是 1.59.15 存的：重排顶层 54/58（KSampler）、64（CreateList 补占位口）和内层子图 20/21/31/36/41/42 */
export function toLiveOrderL4(wf) {
  const topMap = {};
  for (const id of [54, 58]) {
    const n = wf.nodes.find((x) => x.id === id);
    if (n) topMap[id] = reorderInputs(n, KS_ORDER);
  }
  const cl = wf.nodes.find((x) => x.id === 64);
  if (cl && cl.inputs[0]?.name !== 'inputs') {
    cl.inputs.unshift({ name: 'inputs', type: 'COMFY_AUTOGROW_V3', link: null });
    topMap[64] = { 0: 1, 1: 2, 2: 3, 3: 4 };
  }
  for (const l of wf.links) {
    const m = topMap[l[3]];
    if (m && l[4] in m) l[4] = m[l[4]];
  }
  const sg = wf.definitions.subgraphs[0];
  const sgMap = {};
  for (const [id, ord] of Object.entries(INNER_ORDER)) {
    const n = sg.nodes.find((x) => x.id === Number(id));
    if (n) sgMap[Number(id)] = reorderInputs(n, ord);
  }
  for (const l of sg.links) {
    const m = sgMap[l.target_id];
    if (m && l.target_slot in m) l.target_slot = m[l.target_slot];
  }
  return wf;
}

/** T2T-built-r3b.json 是 1.59 存的：重排内层子图 20/21/31/36/41/42 */
export function toLiveOrderT2t(wf) {
  const sg = wf.definitions.subgraphs[0];
  const sgMap = {};
  for (const [id, ord] of Object.entries(INNER_ORDER)) {
    const n = sg.nodes.find((x) => x.id === Number(id));
    if (n) sgMap[Number(id)] = reorderInputs(n, ord);
  }
  for (const l of sg.links) {
    const m = sgMap[l.target_id];
    if (m && l.target_slot in m) l.target_slot = m[l.target_slot];
  }
  return wf;
}

function setW(n, name, v) {
  const k = n.inputs.findIndex((i) => i.widget?.name === name);
  if (k < 0) throw new Error(`l8a-stage：节点 ${n.id}（${n.type}）没有控件 ${name}`);
  let idx = n.inputs.slice(0, k + 1).filter((i) => i.widget).length - 1;
  const seedK = n.inputs.findIndex((i) => i.widget?.name === 'seed' || i.widget?.name === 'noise_seed' || (n.type === 'PrimitiveInt' && i.widget?.name === 'value'));
  if (seedK >= 0 && k > seedK) idx += 1;
  n.widgets_values[idx] = v;
  if (n.widgets_values_named) n.widgets_values_named[name] = v;
}

function syncOuter(wf) {
  for (const n of wf.nodes) {
    for (const i of n.inputs || []) i.link = null;
    for (const o of n.outputs || []) o.links = Array.isArray(o.links) ? [] : null;
  }
  for (const [id, o, os, t, ts] of wf.links) {
    const a = wf.nodes.find((n) => n.id === o), b = wf.nodes.find((n) => n.id === t);
    if (!a || !b) throw new Error(`l8a-stage：连线 ${id} 两头不在图里（${o} → ${t}）`);
    const links = a.outputs[os].links;
    if (Array.isArray(links)) links.push(id); else a.outputs[os].links = [id];
    b.inputs[ts].link = id;
  }
}

/** 课文第 1–58 步：L8_grid 工作流状态 */
export function l8aGridStage(step = 58) {
  const wf = { id: '00000000-0000-4000-8000-00000000l8gr'.replace('l8gr', '0081'), revision: 0, last_node_id: 0, last_link_id: 0, nodes: [], links: [], groups: [], config: {}, extra: {}, version: 0.4 };
  const s = step;
  const node = (id) => wf.nodes.find((n) => n.id === id);
  const add = (id, key, pos) => {
    const n = clone(BODIES[key]);
    n.id = id;
    n.pos = [...(pos || G_POS[id])];
    n.order = wf.nodes.length;
    wf.nodes.push(n);
    wf.last_node_id = Math.max(wf.last_node_id, id);
    return n;
  };
  const wire = (id, o, os, t, ts, forcedType = null) => {
    const a = node(o), b = node(t);
    const type = forcedType || a.outputs[os].type;
    if (b.inputs[ts].type !== type && b.inputs[ts].type !== '*' && type !== '*') {
      throw new Error(`l8a-stage(grid)：连线 ${id}（${o}.${os} → ${t}.${ts}）类型不符：${type} vs ${b.inputs[ts].type}`);
    }
    wf.links.push([id, o, os, t, ts, type]);
    wf.last_link_id = Math.max(wf.last_link_id, id);
  };

  if (s >= 3) { const n = add(G.unet1, 'UNETLoader'); setW(n, 'unet_name', 'anima-base-v1.0.safetensors'); }
  if (s >= 4) { const n = add(G.unet2, 'UNETLoader'); setW(n, 'unet_name', 'anima-aesthetic-v1.1.safetensors'); }
  if (s >= 5) { const n = add(G.clip, 'CLIPLoader'); setW(n, 'clip_name', 'qwen_3_06b_base.safetensors'); setW(n, 'type', 'stable_diffusion'); }
  if (s >= 6) { const n = add(G.vae, 'VAELoader'); setW(n, 'vae_name', 'qwen_image_vae.safetensors'); }
  if (s >= 7) { const n = add(G.empty, 'EmptyLatentImage'); setW(n, 'width', 832); setW(n, 'height', 1248); setW(n, 'batch_size', 4); }
  if (s >= 8) { const n = add(G.lora, 'LoraLoaderModelOnly'); setW(n, 'lora_name', 'anima-turbo-lora-v0.2.safetensors'); setW(n, 'strength_model', 1); }
  if (s >= 9) wire(1, G.unet1, 0, G.lora, 0);
  if (s >= 10) { const n = add(G.pos, 'CLIPTextEncode'); n.title = 'Positive'; setW(n, 'text', TPL_A_L8); }
  if (s >= 11) wire(2, G.clip, 0, G.pos, 1);
  if (s >= 12) { const n = add(G.neg, 'CLIPTextEncode'); n.title = 'Negative'; setW(n, 'text', NEG_L8); }
  if (s >= 13) wire(3, G.clip, 0, G.neg, 1);
  if (s >= 14) { const n = add(G.seed42, 'PrimitiveInt'); setW(n, 'value', 42); }
  if (s >= 15) { const n = add(G.steps30, 'PrimitiveInt'); setW(n, 'value', 30); }
  if (s >= 16) { const n = add(G.cfg4, 'PrimitiveFloat'); setW(n, 'value', 4); }
  if (s >= 17) {
    const key = s >= 26 ? 'PrimitiveNode_wired' : 'PrimitiveNode';
    const n = add(G.prim, key);
    if (s >= 27) { n.widgets_values[0] = 'er_sde'; n.widgets_values_named.sampler_name = 'er_sde'; }
  }
  if (s >= 18) {
    const n = add(G.ks1, 'KSampler');
    if (s >= 27) setW(n, 'sampler_name', 'er_sde');
  }
  if (s >= 19) wire(4, G.unet1, 0, G.ks1, 0);
  if (s >= 20) wire(5, G.pos, 0, G.ks1, 6);
  if (s >= 21) wire(6, G.neg, 0, G.ks1, 7);
  if (s >= 22) wire(7, G.empty, 0, G.ks1, 8);
  if (s >= 23) wire(8, G.seed42, 0, G.ks1, 1);
  if (s >= 24) wire(9, G.steps30, 0, G.ks1, 2);
  if (s >= 25) wire(10, G.cfg4, 0, G.ks1, 3);
  if (s >= 26) wire(11, G.prim, 0, G.ks1, 4, 'COMBO');
  if (s >= 28) add(G.dec1, 'VAEDecode');
  if (s >= 29) wire(12, G.ks1, 0, G.dec1, 0);
  if (s >= 30) wire(13, G.vae, 0, G.dec1, 1);
  if (s >= 31) { const n = add(G.ov1, 'TextOverlay'); setW(n, 'text', 'Base'); setW(n, 'font_size', 5.5); }
  if (s >= 32) wire(14, G.dec1, 0, G.ov1, 0);

  // 第 34 步：Ctrl+C / Ctrl+Shift+V 贴出第二支（Aesthetic）
  if (s >= 34) {
    const ks2 = add(G.ks2, 'KSampler'); setW(ks2, 'sampler_name', 'er_sde');
    add(G.dec2, 'VAEDecode');
    const ov2 = add(G.ov2, 'TextOverlay'); setW(ov2, 'text', s >= 36 ? 'Aesthetic' : 'Base'); setW(ov2, 'font_size', 5.5);
    wire(15, s >= 35 ? G.unet2 : G.unet1, 0, G.ks2, 0);
    wire(16, G.pos, 0, G.ks2, 6);
    wire(17, G.neg, 0, G.ks2, 7);
    wire(18, G.empty, 0, G.ks2, 8);
    wire(19, G.seed42, 0, G.ks2, 1);
    wire(20, G.steps30, 0, G.ks2, 2);
    wire(21, G.cfg4, 0, G.ks2, 3);
    wire(22, G.prim, 0, G.ks2, 4, 'COMBO');
    wire(23, G.ks2, 0, G.dec2, 0);
    wire(24, G.vae, 0, G.dec2, 1);
    wire(25, G.dec2, 0, G.ov2, 0);
  }
  // 第 37 步：Ctrl+Shift+V 贴出第三支（Turbo LoRA）
  if (s >= 37) {
    const ks3 = add(G.ks3, 'KSampler'); setW(ks3, 'sampler_name', 'er_sde');
    if (s >= 41) { setW(ks3, 'steps', 8); setW(ks3, 'cfg', 1); }
    add(G.dec3, 'VAEDecode');
    const ov3 = add(G.ov3, 'TextOverlay'); setW(ov3, 'text', s >= 42 ? 'Turbo LoRA' : 'Base'); setW(ov3, 'font_size', 5.5);
    wire(26, s >= 38 ? G.lora : G.unet1, 0, G.ks3, 0);
    wire(27, G.pos, 0, G.ks3, 6);
    wire(28, G.neg, 0, G.ks3, 7);
    wire(29, G.empty, 0, G.ks3, 8);
    wire(30, G.seed42, 0, G.ks3, 1);
    if (s < 39) wire(31, G.steps30, 0, G.ks3, 2);
    if (s < 40) wire(32, G.cfg4, 0, G.ks3, 3);
    wire(33, G.prim, 0, G.ks3, 4, 'COMBO');
    wire(34, G.ks3, 0, G.dec3, 0);
    wire(35, G.vae, 0, G.dec3, 1);
    wire(36, G.dec3, 0, G.ov3, 0);
  }
  // 第 43–54 步：ImageStitch ×2 → ImageGrid → SaveImage
  if (s >= 43) add(G.st1, 'ImageStitch');
  if (s >= 44) wire(37, G.ov1, 0, G.st1, 0);
  if (s >= 45) wire(38, G.ov2, 0, G.st1, 5);
  if (s >= 46) add(G.st2, 'ImageStitch');
  if (s >= 47) wire(39, G.st1, 0, G.st2, 0);
  if (s >= 48) wire(40, G.ov3, 0, G.st2, 5);
  if (s >= 49) {
    const g = add(G.grid, 'ImageGrid');
    setW(g, 'columns', 1);
    if (s >= 50) g.showAdvanced = true;
    if (s >= 51) { setW(g, 'cell_width', 2048); setW(g, 'cell_height', 1024); }
  }
  if (s >= 52) wire(41, G.st2, 0, G.grid, 0);
  if (s >= 53) { const sv = add(G.save, 'SaveImage'); setW(sv, 'filename_prefix', PREFIX_GRID); }
  if (s >= 54) wire(42, G.grid, 0, G.save, 0);

  syncOuter(wf);
  return wf;
}

/** 课文第 59–111 步：L8_loop 工作流状态 */
export function l8aLoopStage(step = 111) {
  const wf = toLiveOrderL4(clone(L4_BASE_RAW));
  const s = step;
  const node = (id) => wf.nodes.find((n) => n.id === id);
  const add = (id, key, pos) => {
    const n = clone(BODIES[key]);
    n.id = id;
    n.pos = [...pos];
    n.order = wf.nodes.length;
    wf.nodes.push(n);
    wf.last_node_id = Math.max(wf.last_node_id, id);
    return n;
  };
  const del = (id) => {
    const i = wf.nodes.findIndex((n) => n.id === id);
    if (i < 0) throw new Error(`l8a-stage(loop)：删不到节点 ${id}`);
    wf.links = wf.links.filter((l) => l[1] !== id && l[3] !== id);
    wf.nodes.splice(i, 1);
  };
  const drop = (id) => { wf.links = wf.links.filter((l) => l[0] !== id); };
  const wire = (id, o, os, t, ts, forcedType = null) => {
    const a = node(o), b = node(t);
    const type = forcedType || a.outputs[os].type;
    if (b.inputs[ts].type !== type && b.inputs[ts].type !== '*' && type !== '*') {
      throw new Error(`l8a-stage(loop)：连线 ${id}（${o}.${os} → ${t}.${ts}）类型不符：${type} vs ${b.inputs[ts].type}`);
    }
    wf.links.push([id, o, os, t, ts, type]);
    wf.last_link_id = Math.max(wf.last_link_id, id);
  };

  if (s >= 63) node(L.saveT2t).mode = 4;
  if (s >= 64) node(L.saveA).mode = 4;
  if (s >= 65) node(L.saveC).mode = 4;
  if (s >= 66) del(L.decOld);
  if (s >= 67) setW(node(L.up), 'scale_by', 1.25);
  if (s >= 68) setW(node(L.ks), 'denoise', 0.35);
  if (s >= 69) {
    const sl = add(L.startLoop, s >= 70 ? 'StartLoop_For' : 'StartLoop', L_POS.startLoop);
    if (s >= 71) {
      sl.widgets_values[1] = 1;
      sl.widgets_values_named['mode.start_iteration_index'] = 1;
    }
    if (s >= 72) sl.outputs[4].type = 'LATENT';
  }
  if (s >= 72) wire(72, L.sg, 1, L.startLoop, 6, 'LATENT');
  if (s >= 73) { drop(48); wire(73, L.startLoop, 4, L.up, 0, 'LATENT'); }
  if (s >= 74) add(L.decTiled, 'VAEDecodeTiled', L_POS.decTiled);
  if (s >= 75) wire(74, L.ks, 0, L.decTiled, 0);
  if (s >= 76) wire(75, L.sg, 5, L.decTiled, 1);
  if (s >= 77) {
    const sf = add(L.strFmt, 'StringFormat', L_POS.strFmt);
    if (s >= 78) sf.inputs.splice(2, 0, { localized_name: 'b', name: 'values.b', shape: 7, type: '*', link: null });
    if (s >= 79) { sf.widgets_values[0] = 'Round {a}'; sf.widgets_values_named.f_string = 'Round {a}'; }
  }
  if (s >= 78) wire(76, L.startLoop, 0, L.strFmt, 1, 'INT');
  if (s >= 80) { const ov = add(L.ov, 'TextOverlay', L_POS.ov); setW(ov, 'font_size', 5.5); }
  if (s >= 81) wire(77, L.decTiled, 0, L.ov, 0);
  if (s >= 82) wire(78, L.strFmt, 0, L.ov, 1, 'STRING');
  if (s >= 83) {
    node(L.saveR).pos = [...L_POS.saveRMoved];
    const el = add(L.endLoop, 'EndLoop', L_POS.endLoop);
    if (s >= 84) el.outputs[0].type = 'IMAGE';
    if (s >= 86) { el.widgets_values[0] = true; el.widgets_values_named.accumulate = true; }
  }
  if (s >= 84) wire(79, L.ov, 0, L.endLoop, 1, 'IMAGE');
  if (s >= 85) wire(80, L.ks, 0, L.endLoop, 2, 'LATENT');
  if (s >= 87) wire(81, L.endLoop, 0, L.saveR, 0, 'IMAGE');
  if (s >= 88) setW(node(L.saveR), 'filename_prefix', PREFIX_LOOP_R);
  if (s >= 89) {
    const g = add(L.grid, 'ImageGrid', L_POS.grid);
    setW(g, 'columns', 3);
    if (s >= 90) { g.showAdvanced = true; setW(g, 'cell_width', 512); setW(g, 'cell_height', 512); }
  }
  if (s >= 91) wire(82, L.endLoop, 0, L.grid, 0, 'IMAGE');
  if (s >= 92) { const sv = add(L.saveGrid, 'SaveImage', L_POS.saveGrid); setW(sv, 'filename_prefix', PREFIX_LOOP); }
  if (s >= 93) wire(83, L.grid, 0, L.saveGrid, 0, 'IMAGE');

  // 第 97–111 步：文件名变量演练与复原
  if (s >= 97 && s < 107) {
    const sl = node(L.startLoop);
    sl.widgets_values[2] = 2;
    sl.widgets_values_named['mode.max_iteration'] = 2;
  }
  if (s >= 98) node(L.ks).title = 'ks';
  if (s >= 99) node(L.up).title = 'up';
  if (s >= 100 && s < 110) setW(node(L.saveR), 'filename_prefix', PREFIX_VARS);
  if (s >= 103 && s < 108) setW(node(L.ks), 'denoise', 0.4);
  if (s >= 104 && s < 109) setW(node(L.up), 'scale_by', 1.5);

  syncOuter(wf);
  return wf;
}

/** 课文第 112–124 步：T2T 队列演示状态 */
export function l8aT2tStage(step = 112) {
  const wf = toLiveOrderT2t(clone(T2T_BASE_RAW));
  const sg = wf.nodes.find((n) => n.id === 46);
  const innerKs = wf.definitions.subgraphs[0].nodes.find((n) => n.id === 31);
  const innerBool = wf.definitions.subgraphs[0].nodes.find((n) => n.id === 43);
  if (step >= 113) {
    sg.widgets_values[9] = true;
    if (sg.widgets_values_named) sg.widgets_values_named.value = true;
    innerBool.widgets_values[0] = true;
    if (innerBool.widgets_values_named) innerBool.widgets_values_named.value = true;
  }
  if (step >= 114 && step < 119) {
    innerKs.widgets_values[1] = 'randomize';
    if (innerKs.widgets_values_named) innerKs.widgets_values_named.control_after_generate = 'randomize';
  }
  if (step === 122) {
    sg.widgets_values[4] = 11;
    if (sg.widgets_values_named) sg.widgets_values_named.seed = 11;
    innerKs.widgets_values[0] = 11;
    if (innerKs.widgets_values_named) innerKs.widgets_values_named.seed = 11;
  }
  if (step >= 123) {
    sg.widgets_values[4] = 23;
    if (sg.widgets_values_named) sg.widgets_values_named.seed = 23;
    innerKs.widgets_values[0] = 23;
    if (innerKs.widgets_values_named) innerKs.widgets_values_named.seed = 23;
  }
  syncOuter(wf);
  return wf;
}

export function l8aGridFinal() { return l8aGridStage(58); }
export function l8aLoopFinal() { return l8aLoopStage(111); }

// 自检：node scripts/figures/l8a-stage.mjs 把两份终态与 walk45 终态归一比对
if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const baseDir = join(dirname(fileURLToPath(import.meta.url)), '..', '..', 'figures-out', 'coldrun', 'l8xx', 'walk45', 'baseline');
  const norm = (w) => {
    const byId = new Map(w.nodes.map((n) => [String(n.id), n]));
    const tag = (n) => {
      const tp = String(n.type).startsWith('10b50400') ? 'SG' : n.type;
      const wv = n.type === 'KSampler' ? n.widgets_values.slice(2) : n.widgets_values;
      return `${tp}|${n.title || ''}|${n.mode ?? 0}|${JSON.stringify(wv)}`;
    };
    const nodes = w.nodes.map((n) => ({
      type: String(n.type).startsWith('10b50400') ? 'SG' : n.type,
      title: n.title || '',
      mode: n.mode ?? 0,
      showAdvanced: !!n.showAdvanced,
      widgets: n.type === 'KSampler' ? { steps: n.widgets_values[2], cfg: n.widgets_values[3], sampler: n.widgets_values[4], scheduler: n.widgets_values[5], denoise: n.widgets_values[6] } : n.widgets_values,
      inputs: (n.inputs || []).map((i) => i.name + (i.link != null ? '<' : '')),
      outs: (n.outputs || []).map((o) => o.name + (o.label ? '/' + o.label : '')),
    })).sort((a, b) => JSON.stringify(a).localeCompare(JSON.stringify(b)));
    const links = w.links.map((l) => {
      const a = byId.get(String(l[1])), b = byId.get(String(l[3]));
      const outNm = a?.outputs?.[l[2]]?.name ?? String(l[2]);
      const inNm = b?.inputs?.[l[4]]?.name ?? String(l[4]);
      return `${tag(a)}.${outNm}>${tag(b)}.${inNm}`;
    }).sort();
    return { counts: [w.nodes.length, w.links.length], nodes, links };
  };
  let bad = 0;
  for (const [label, refFile, mine] of [
    ['L8_grid', 'L8_grid-walk45.json', l8aGridStage(58)],
    ['L8_loop', 'L8_loop-walk45.json', l8aLoopStage(111)],
  ]) {
    const ref = JSON.parse(readFileSync(join(baseDir, refFile), 'utf8'));
    const a = norm(ref), b = norm(mine);
    const diffs = [];
    if (a.counts.join() !== b.counts.join()) diffs.push(`counts ${b.counts} vs ${a.counts}`);
    if (JSON.stringify(a.nodes) !== JSON.stringify(b.nodes)) {
      for (let i = 0; i < Math.max(a.nodes.length, b.nodes.length); i++) {
        if (JSON.stringify(a.nodes[i]) !== JSON.stringify(b.nodes[i])) {
          diffs.push(`node[${i}]: mine=${JSON.stringify(b.nodes[i])} vs ref=${JSON.stringify(a.nodes[i])}`);
        }
      }
    }
    if (JSON.stringify(a.links) !== JSON.stringify(b.links)) {
      const onlyM = b.links.filter((x) => !a.links.includes(x));
      const onlyR = a.links.filter((x) => !b.links.includes(x));
      diffs.push(`links diff: mineOnly=${JSON.stringify(onlyM)} refOnly=${JSON.stringify(onlyR)}`);
    }
    if (diffs.length) { console.error(`FAIL ${label}:\n  ` + diffs.join('\n  ')); bad++; }
    else console.log(`OK   ${label} ≡ ${refFile}（${b.counts[0]} 节点 / ${b.counts[1]} 线，last ${mine.last_node_id}/${mine.last_link_id}，归一后 0 处不同）`);
  }
  if (bad) process.exit(1);
}
