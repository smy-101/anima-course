#!/usr/bin/env node
/**
 * 05-04（L8 搭一条成品流水线）各步的工作流状态（前端格式），给 screenshots.mjs 的 l8p-* 与 l8-pipeline-canvas / l8-pipeline-final 步骤图摆画面用；
 * 课尾存 `l8pInpaintFinal()` / `l8pInpaintBlueprint()` / `l8pPipeFinal()` 给对照 L6_inpaint_sub-49.json / Anima-Inpaint-49.json / Pipeline-v1-49.json 用。
 *
 * 两套状态机：
 *   1) l8pInpaintStage(step)  第 1–42 步（起点是学习者 04-02 课尾存下的 L6：figures-out/coldrun/l6xx/baseline/L6-built-r3.json，
 *      sha256 8dd87b64…，顶层 11 节点 / 15 线，内层 19 节点 / 36 线；1.59.15 存盘，进 loadGraphData 须经 toLiveOrderL6 重排
 *      内层子图 20/21/31/36/41/42/49 及 #46 / sg.inputs 无控件口前置）。
 *      终态（L6_inpaint_sub）：顶层 3 节点 / 3 线（LoadImage #51、Anima Inpaint #46、SaveImage #48 前缀 Anima/L6_inpaint_check），
 *      内层 20 节点 / 38 线 / 11 输入 / 1 输出（删 #30 EmptyLatentImage / #32 VAEDecode 与 width/height/latent_image 三口，
 *      加 #103 GrowMask(8)、#104 VAEEncodeForInpaint(6)、#105 VAEDecodeTiled(512/64)）；并导出发布蓝图 l8pInpaintBlueprint()。
 *   2) l8pPipeStage(step)     第 43–141 步（从空白画布搭 Pipeline v1，起点蓝图 Anima-T2T-learner-r3b.json sha256 c281cb6b…，
 *      所有顶层节点体均在 ComfyUI 0.48.2 / 前端 1.61.16 真放下后 serialize 取得；摆位按 1.61.16 真实 DOM 矩形（含 30 px 标题带）算，
 *      严格贴合课文方位词且全画布 0 重叠）。
 *      终态（Pipeline v1）：顶层 19 节点 / 31 线（t2t #46 露 6 口、ResolutionSelector #47、UltralyticsDetectorProvider #49、
 *      FaceDetailer #50(0.35)、UpscaleModelLoader #51、ImageUpscaleWithModel #52、ResizeImageMaskNode #53(2.25/lanczos)、
 *      VAEEncode #54、KSampler② #55(0.4)、LatentUpscale #56(2048²/bislerp)、LoraLoaderModelOnly #57(highres 1.0)、
 *      KSampler③ #58(25/0.3)、VAEDecodeTiled #59、Anima Inpaint #106(mode:4 绕过)、ImageSharpen #107(alpha 0.4)、
 *      SaveImage① #48(Anima/v1_s%t2t.seed%/final)、ImageCropV2 #108(0/448/2048/1152)、SaveImage② #109(Anima/v1_s%t2t.seed%/crop169)、
 *      MarkdownNote #110 课文第 134 步基线便签 [680, 302]）。
 */
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const L6_BASE_RAW = {"id":"e54bfd71-1ab5-4feb-894d-fcb28c069ed8","revision":0,"last_node_id":102,"last_link_id":141,"nodes":[{"id":46,"type":"10b50400-c84a-4170-a6a3-3559168ebfe2","pos":[1346.0875946357414,759.5936942746893],"size":[210,398],"flags":{},"order":8,"mode":0,"inputs":[{"localized_name":"宽度","name":"width","type":"INT","widget":{"name":"width"},"link":null},{"localized_name":"高度","name":"height","type":"INT","widget":{"name":"height"},"link":null},{"name":"text","type":"STRING","widget":{"name":"text"},"link":null},{"name":"text_1","type":"STRING","widget":{"name":"text_1"},"link":null},{"name":"seed","type":"INT","widget":{"name":"seed"},"link":null},{"name":"unet_name","type":"COMBO","widget":{"name":"unet_name"},"link":null},{"name":"clip_name","type":"COMBO","widget":{"name":"clip_name"},"link":null},{"name":"vae_name","type":"COMBO","widget":{"name":"vae_name"},"link":null},{"name":"lora_name","type":"COMBO","widget":{"name":"lora_name"},"link":null},{"name":"value","type":"BOOLEAN","widget":{"name":"value"},"link":null},{"name":"image","type":"IMAGE","link":135},{"name":"strength","type":"FLOAT","widget":{"name":"strength"},"link":null},{"name":"mask","shape":7,"type":"MASK","link":136},{"name":"latent_image","type":"LATENT","link":141}],"outputs":[{"localized_name":"图像","name":"IMAGE","type":"IMAGE","links":[38,52]}],"properties":{"previewExposures":[{"name":"$$canvas-image-preview","sourceNodeId":"31","sourcePreviewName":"$$canvas-image-preview"}]},"widgets_values":[1024,1024,"masterpiece, best quality, score_7, newest, highres, safe, 1girl, solo, long black hair, amber eyes, white sailor dress, hair ribbon, standing, looking at viewer, gentle smile, upper body, outdoors, cherry blossoms, wind, sunlight, depth of field, a red paper umbrella\n","worst quality, low quality, score_1, score_2, score_3, blurry, jpeg artifacts, sepia",42,"anima-base-v1.0.safetensors","qwen_3_06b_base.safetensors","qwen_image_vae.safetensors","anima-turbo-lora-v0.2.safetensors",true,0.65],"widgets_values_named":{"width":1024,"height":1024,"text":"masterpiece, best quality, score_7, newest, highres, safe, 1girl, solo, long black hair, amber eyes, white sailor dress, hair ribbon, standing, looking at viewer, gentle smile, upper body, outdoors, cherry blossoms, wind, sunlight, depth of field, a red paper umbrella\n","text_1":"worst quality, low quality, score_1, score_2, score_3, blurry, jpeg artifacts, sepia","seed":42,"unet_name":"anima-base-v1.0.safetensors","clip_name":"qwen_3_06b_base.safetensors","vae_name":"qwen_image_vae.safetensors","lora_name":"anima-turbo-lora-v0.2.safetensors","value":true,"strength":0.65}},{"id":48,"type":"SaveImage","pos":[1616.2822998945096,759.5936942746894],"size":[270,58],"flags":{},"order":9,"mode":0,"inputs":[{"localized_name":"图片","name":"images","type":"IMAGE","link":38},{"localized_name":"文件名前缀","name":"filename_prefix","type":"STRING","widget":{"name":"filename_prefix"},"link":null}],"outputs":[{"localized_name":"images","name":"images","type":"IMAGE","links":null}],"properties":{},"widgets_values":["Anima/L6_umbrella"],"widgets_values_named":{"filename_prefix":"Anima/L6_umbrella"}},{"id":51,"type":"LoadImage","pos":[699.1586761621259,380.2608310091017],"size":[270,102],"flags":{},"order":0,"mode":0,"inputs":[{"localized_name":"图像","name":"image","type":"COMBO","widget":{"name":"image"},"link":null},{"localized_name":"选择文件上传","name":"upload","type":"IMAGEUPLOAD","widget":{"name":"upload"},"link":null}],"outputs":[{"localized_name":"图像","name":"IMAGE","type":"IMAGE","links":[124,129,134,138]},{"localized_name":"遮罩","name":"MASK","type":"MASK","links":[127]}],"properties":{"Node name for S&R":"LoadImage","image":"clipspace-painted-masked-1796647435905.png [input]"},"widgets_values":["clipspace-painted-masked-1796647435905.png [input]","image"],"widgets_values_named":{"image":"clipspace-painted-masked-1796647435905.png [input]","upload":"image"}},{"id":56,"type":"ImageCompare","pos":[1900.891128155128,909.1082298665467],"size":[400,350],"flags":{},"order":10,"mode":0,"inputs":[{"localized_name":"image_a","name":"image_a","shape":7,"type":"IMAGE","link":124},{"localized_name":"image_b","name":"image_b","shape":7,"type":"IMAGE","link":52},{"localized_name":"compare_view","name":"compare_view","type":"IMAGECOMPARE","widget":{"name":"compare_view"},"link":null}],"outputs":[],"properties":{"Node name for S&R":"ImageCompare"},"widgets_values":[],"widgets_values_named":{}},{"id":96,"type":"GrowMask","pos":[699.1586761621259,780.4696733877088],"size":[270,82],"flags":{},"order":4,"mode":0,"inputs":[{"localized_name":"遮罩","name":"mask","type":"MASK","link":127},{"localized_name":"扩展","name":"expand","type":"INT","widget":{"name":"expand"},"link":null},{"localized_name":"倒角","name":"tapered_corners","type":"BOOLEAN","widget":{"name":"tapered_corners"},"link":null}],"outputs":[{"localized_name":"遮罩","name":"MASK","type":"MASK","links":[131]}],"properties":{"Node name for S&R":"GrowMask"},"widgets_values":[8,true],"widgets_values_named":{"expand":8,"tapered_corners":true}},{"id":97,"type":"MaskPreview","pos":[999.9960297066622,810.8426658896567],"size":[140,26],"flags":{},"order":5,"mode":0,"inputs":[{"localized_name":"遮罩","name":"mask","type":"MASK","link":137}],"outputs":[{"localized_name":"mask","name":"mask","type":"MASK","links":null}],"properties":{"Node name for S&R":"MaskPreview"}},{"id":98,"type":"VAEEncodeForInpaint","pos":[699.1586761621259,939.4812223684946],"size":[270,98],"flags":{},"order":7,"mode":0,"inputs":[{"localized_name":"像素","name":"pixels","type":"IMAGE","link":129},{"localized_name":"vae","name":"vae","type":"VAE","link":130},{"localized_name":"遮罩","name":"mask","type":"MASK","link":131},{"localized_name":"扩展遮罩","name":"grow_mask_by","type":"INT","widget":{"name":"grow_mask_by"},"link":null}],"outputs":[{"localized_name":"Latent","name":"LATENT","type":"LATENT","links":null}],"properties":{"Node name for S&R":"VAEEncodeForInpaint"},"widgets_values":[6],"widgets_values_named":{"grow_mask_by":6}},{"id":99,"type":"VAELoader","pos":[699.1586761621259,1109.2126510558503],"size":[270,58],"flags":{},"order":1,"mode":0,"inputs":[{"localized_name":"vae名称","name":"vae_name","type":"COMBO","widget":{"name":"vae_name"},"link":null}],"outputs":[{"localized_name":"VAE","name":"VAE","type":"VAE","links":[130]}],"properties":{"Node name for S&R":"VAELoader"},"widgets_values":["qwen_image_vae.safetensors"],"widgets_values_named":{"vae_name":"qwen_image_vae.safetensors"}},{"id":100,"type":"Painter","pos":[200.01660069471092,380.2608310091018],"size":[450,550],"flags":{},"order":2,"mode":0,"inputs":[{"localized_name":"图像","name":"image","shape":7,"type":"IMAGE","link":134},{"localized_name":"mask","name":"mask","type":"STRING","widget":{"name":"mask"},"link":null},{"localized_name":"宽度","name":"width","type":"INT","widget":{"name":"width"},"link":null},{"localized_name":"高度","name":"height","type":"INT","widget":{"name":"height"},"link":null},{"localized_name":"背景颜色","name":"bg_color","type":"COLOR","widget":{"name":"bg_color"},"link":null}],"outputs":[{"localized_name":"图像","name":"IMAGE","type":"IMAGE","links":[135]},{"localized_name":"遮罩","name":"MASK","type":"MASK","links":[136,137]}],"properties":{"Node name for S&R":"Painter","painterTool":"brush","painterBrushSize":106,"painterBrushColor":"#ffffff","painterBrushOpacity":1,"painterBrushHardness":1},"widgets_values":["painter-100-1796647883297.png [input]",1024,1024,"#000000"],"widgets_values_named":{"mask":"painter-100-1796647883297.png [input]","width":1024,"height":1024,"bg_color":"#000000"}},{"id":101,"type":"EmptyLatentImage","pos":[999.3153079460814,1000.2272073723905],"size":[270,106],"flags":{},"order":6,"mode":0,"inputs":[{"localized_name":"宽度","name":"width","type":"INT","widget":{"name":"width"},"link":139},{"localized_name":"高度","name":"height","type":"INT","widget":{"name":"height"},"link":140},{"localized_name":"批量大小","name":"batch_size","type":"INT","widget":{"name":"batch_size"},"link":null}],"outputs":[{"localized_name":"Latent","name":"LATENT","type":"LATENT","links":[141]}],"properties":{"Node name for S&R":"EmptyLatentImage"},"widgets_values":[1024,1024,1],"widgets_values_named":{"width":1024,"height":1024,"batch_size":1}},{"id":102,"type":"GetImageSize","pos":[999.9960297066622,1139.5856435577984],"size":[140,66],"flags":{},"order":3,"mode":0,"inputs":[{"localized_name":"图像","name":"image","type":"IMAGE","link":138}],"outputs":[{"localized_name":"宽度","name":"width","type":"INT","links":[139]},{"localized_name":"高度","name":"height","type":"INT","links":[140]},{"localized_name":"批处理大小","name":"batch_size","type":"INT","links":null}],"properties":{"Node name for S&R":"GetImageSize"}}],"links":[[38,46,0,48,0,"IMAGE"],[52,46,0,56,1,"IMAGE"],[124,51,0,56,0,"IMAGE"],[127,51,1,96,0,"MASK"],[129,51,0,98,0,"IMAGE"],[130,99,0,98,1,"VAE"],[131,96,0,98,2,"MASK"],[134,51,0,100,0,"IMAGE"],[135,100,0,46,10,"IMAGE"],[136,100,1,46,12,"MASK"],[137,100,1,97,0,"MASK"],[138,51,0,102,0,"IMAGE"],[139,102,0,101,0,"INT"],[140,102,1,101,1,"INT"],[141,101,0,46,13,"LATENT"]],"groups":[],"definitions":{"subgraphs":[{"id":"10b50400-c84a-4170-a6a3-3559168ebfe2","version":1,"state":{"lastGroupId":4,"lastNodeId":102,"lastLinkId":141,"lastRerouteId":0},"revision":0,"config":{},"name":"Anima T2T","inputNode":{"id":-10,"bounding":[-188,411.0312126666667,128,328.00000000000006]},"outputNode":{"id":-20,"bounding":[2194.5723666666668,421.0312126666667,128,68]},"inputs":[{"id":"a2df4528-0fca-446c-abc6-5f88a8100e3d","name":"width","type":"INT","linkIds":[10],"localized_name":"宽度","pos":[-84,435.0312126666667]},{"id":"3019782d-63ea-4436-b0ca-88ebeaa288a2","name":"height","type":"INT","linkIds":[11],"localized_name":"高度","pos":[-84,455.0312126666667]},{"id":"60e31796-9e28-4b99-8ea3-116d658a4bb9","name":"text","type":"STRING","linkIds":[28],"pos":[-84,475.0312126666667]},{"id":"c54fdd7e-da3a-4966-a353-cfe292d8f621","name":"text_1","type":"STRING","linkIds":[29],"pos":[-84,495.0312126666667]},{"id":"eb751047-edaf-4818-ad56-1a1ebc1a36f9","name":"seed","type":"INT","linkIds":[30],"pos":[-84,515.0312126666668]},{"id":"2d718314-a659-4db2-b9b4-91bedc491ff9","name":"unet_name","type":"COMBO","linkIds":[31],"pos":[-84,535.0312126666668]},{"id":"06889454-70a8-490e-8dfd-0f4e471cd2d2","name":"clip_name","type":"COMBO","linkIds":[32],"pos":[-84,555.0312126666668]},{"id":"ab02516d-4158-4c2d-b329-d35b5fc72715","name":"vae_name","type":"COMBO","linkIds":[33],"pos":[-84,575.0312126666668]},{"id":"6ca310c4-292d-41e9-8d7c-9e625db912e0","name":"lora_name","type":"COMBO","linkIds":[34],"pos":[-84,595.0312126666668]},{"id":"b780ed5d-9a56-4d74-ae21-433a279bfded","name":"value","type":"BOOLEAN","linkIds":[35],"pos":[-84,615.0312126666668]},{"id":"3289a928-6f57-4195-be31-98cb123c4c28","name":"image","type":"IMAGE","linkIds":[42],"pos":[-84,635.0312126666668]},{"id":"f705bd20-2e1e-45cb-a9ee-142283652c4d","name":"strength","type":"FLOAT","linkIds":[43],"pos":[-84,655.0312126666668]},{"id":"3df5576f-7d40-4f2f-8225-31dd5e46bb58","name":"mask","type":"MASK","linkIds":[125],"pos":[-84,675.0312126666668]},{"id":"f64f79d3-d964-479f-8b6a-35449fcd6b69","name":"latent_image","type":"LATENT","linkIds":[126],"pos":[-84,695.0312126666668]}],"outputs":[{"id":"0a283c9c-8db0-4d33-9d24-40a38f5f100a","name":"IMAGE","type":"IMAGE","linkIds":[9],"localized_name":"图像","pos":[2218.5723666666668,445.0312126666667]}],"widgets":[],"nodes":[{"id":10,"type":"UNETLoader","pos":[0,10],"size":[340,90],"flags":{},"order":5,"mode":0,"inputs":[{"localized_name":"UNet名称","name":"unet_name","type":"COMBO","widget":{"name":"unet_name"},"link":31},{"localized_name":"数据类型","name":"weight_dtype","type":"COMBO","widget":{"name":"weight_dtype"},"link":null}],"outputs":[{"localized_name":"模型","name":"MODEL","type":"MODEL","slot_index":0,"links":[12,13]}],"properties":{"Node name for S&R":"UNETLoader"},"widgets_values":["anima-base-v1.0.safetensors","default"],"widgets_values_named":{"unet_name":"anima-base-v1.0.safetensors","weight_dtype":"default"}},{"id":11,"type":"CLIPLoader","pos":[0,170],"size":[340,130],"flags":{},"order":6,"mode":0,"inputs":[{"localized_name":"CLIP名称","name":"clip_name","type":"COMBO","widget":{"name":"clip_name"},"link":32},{"localized_name":"类型","name":"type","type":"COMBO","widget":{"name":"type"},"link":null},{"localized_name":"设备","name":"device","shape":7,"type":"COMBO","widget":{"name":"device"},"link":null}],"outputs":[{"localized_name":"CLIP","name":"CLIP","type":"CLIP","slot_index":0,"links":[1,2]}],"properties":{"Node name for S&R":"CLIPLoader"},"widgets_values":["qwen_3_06b_base.safetensors","stable_diffusion","default"],"widgets_values_named":{"clip_name":"qwen_3_06b_base.safetensors","type":"stable_diffusion","device":"default"}},{"id":12,"type":"VAELoader","pos":[0,380],"size":[300,60],"flags":{},"order":7,"mode":0,"inputs":[{"localized_name":"vae名称","name":"vae_name","type":"COMBO","widget":{"name":"vae_name"},"link":33}],"outputs":[{"localized_name":"VAE","name":"VAE","type":"VAE","slot_index":0,"links":[8]}],"properties":{"Node name for S&R":"VAELoader"},"widgets_values":["qwen_image_vae.safetensors"],"widgets_values_named":{"vae_name":"qwen_image_vae.safetensors"}},{"id":20,"type":"CLIPTextEncode","pos":[400,10],"size":[400,200],"flags":{},"order":8,"mode":0,"inputs":[{"localized_name":"clip","name":"clip","type":"CLIP","link":1},{"localized_name":"文本","name":"text","type":"STRING","widget":{"name":"text"},"link":28}],"outputs":[{"localized_name":"条件","name":"CONDITIONING","type":"CONDITIONING","slot_index":0,"links":[4]}],"title":"Positive","properties":{"Node name for S&R":"CLIPTextEncode"},"widgets_values":["masterpiece, best quality, score_7, newest, highres, safe, 1girl, solo, long black hair, amber eyes, white sailor dress, hair ribbon, standing, looking at viewer, gentle smile, upper body, outdoors, cherry blossoms, wind, sunlight, depth of field"],"widgets_values_named":{"text":"masterpiece, best quality, score_7, newest, highres, safe, 1girl, solo, long black hair, amber eyes, white sailor dress, hair ribbon, standing, looking at viewer, gentle smile, upper body, outdoors, cherry blossoms, wind, sunlight, depth of field"}},{"id":21,"type":"CLIPTextEncode","pos":[400,250],"size":[400,200],"flags":{},"order":9,"mode":0,"inputs":[{"localized_name":"clip","name":"clip","type":"CLIP","link":2},{"localized_name":"文本","name":"text","type":"STRING","widget":{"name":"text"},"link":29}],"outputs":[{"localized_name":"条件","name":"CONDITIONING","type":"CONDITIONING","slot_index":0,"links":[5]}],"title":"Negative","properties":{"Node name for S&R":"CLIPTextEncode"},"widgets_values":["worst quality, low quality, score_1, score_2, score_3, blurry, jpeg artifacts, sepia"],"widgets_values_named":{"text":"worst quality, low quality, score_1, score_2, score_3, blurry, jpeg artifacts, sepia"}},{"id":30,"type":"EmptyLatentImage","pos":[0,510],"size":[320,110],"flags":{},"order":10,"mode":0,"inputs":[{"localized_name":"宽度","name":"width","type":"INT","widget":{"name":"width"},"link":10},{"localized_name":"高度","name":"height","type":"INT","widget":{"name":"height"},"link":11},{"localized_name":"批量大小","name":"batch_size","type":"INT","widget":{"name":"batch_size"},"link":null}],"outputs":[{"localized_name":"Latent","name":"LATENT","type":"LATENT","slot_index":0,"links":[]}],"properties":{"Node name for S&R":"EmptyLatentImage"},"widgets_values":[1024,1024,1],"widgets_values_named":{"width":1024,"height":1024,"batch_size":1}},{"id":31,"type":"KSampler","pos":[1529.5723666666668,466.62743936111116],"size":[320,270],"flags":{},"order":11,"mode":0,"inputs":[{"localized_name":"模型","name":"model","type":"MODEL","link":41},{"localized_name":"正面条件","name":"positive","type":"CONDITIONING","link":4},{"localized_name":"负面条件","name":"negative","type":"CONDITIONING","link":5},{"localized_name":"Latent图像","name":"latent_image","type":"LATENT","link":126},{"localized_name":"种子","name":"seed","type":"INT","widget":{"name":"seed"},"link":30},{"localized_name":"步数","name":"steps","type":"INT","widget":{"name":"steps"},"link":18},{"localized_name":"cfg","name":"cfg","type":"FLOAT","widget":{"name":"cfg"},"link":21},{"localized_name":"采样器名称","name":"sampler_name","type":"COMBO","widget":{"name":"sampler_name"},"link":null},{"localized_name":"调度器","name":"scheduler","type":"COMBO","widget":{"name":"scheduler"},"link":null},{"localized_name":"降噪","name":"denoise","type":"FLOAT","widget":{"name":"denoise"},"link":null}],"outputs":[{"localized_name":"Latent","name":"LATENT","type":"LATENT","slot_index":0,"links":[7]}],"properties":{"Node name for S&R":"KSampler"},"widgets_values":[42,"fixed",30,4,"euler","simple",1],"widgets_values_named":{"seed":42,"control_after_generate":"fixed","steps":30,"cfg":4,"sampler_name":"euler","scheduler":"simple","denoise":1}},{"id":32,"type":"VAEDecode","pos":[1909.5723666666668,110],"size":[220,50],"flags":{},"order":12,"mode":0,"inputs":[{"localized_name":"Latent","name":"samples","type":"LATENT","link":7},{"localized_name":"vae","name":"vae","type":"VAE","link":8}],"outputs":[{"localized_name":"图像","name":"IMAGE","type":"IMAGE","slot_index":0,"links":[9]}],"properties":{"Node name for S&R":"VAEDecode"}},{"id":35,"type":"LoraLoaderModelOnly","pos":[843.0054075555553,10.626901333333421],"size":[270,82],"flags":{},"order":13,"mode":0,"inputs":[{"localized_name":"模型","name":"model","type":"MODEL","link":13},{"localized_name":"LoRA名称","name":"lora_name","type":"COMBO","widget":{"name":"lora_name"},"link":34},{"localized_name":"模型强度","name":"strength_model","type":"FLOAT","widget":{"name":"strength_model"},"link":null}],"outputs":[{"localized_name":"模型","name":"MODEL","type":"MODEL","links":[14]}],"properties":{"Node name for S&R":"LoraLoaderModelOnly"},"widgets_values":["anima-turbo-lora-v0.2.safetensors",1],"widgets_values_named":{"lora_name":"anima-turbo-lora-v0.2.safetensors","strength_model":1}},{"id":36,"type":"ComfySwitchNode","pos":[1148.3044198888886,12.792142555555643],"size":[270,78],"flags":{},"order":14,"mode":0,"inputs":[{"localized_name":"为假时","name":"on_false","shape":7,"type":"MODEL","link":12},{"localized_name":"为真时","name":"on_true","shape":7,"type":"MODEL","link":14},{"localized_name":"切换","name":"switch","type":"BOOLEAN","widget":{"name":"switch"},"link":22}],"outputs":[{"localized_name":"输出","name":"output","type":"MODEL","links":[40]}],"properties":{"Node name for S&R":"ComfySwitchNode"},"widgets_values":[false],"widgets_values_named":{"switch":false}},{"id":37,"type":"PrimitiveInt","pos":[843.0054075555552,196.83764644444454],"size":[270,82],"flags":{},"order":0,"mode":0,"inputs":[{"localized_name":"数值","name":"value","type":"INT","widget":{"name":"value"},"link":null}],"outputs":[{"localized_name":"整数","name":"INT","type":"INT","links":[16]}],"properties":{"Node name for S&R":"PrimitiveInt"},"widgets_values":[30,"fixed"],"widgets_values_named":{"value":30,"control_after_generate":"fixed"}},{"id":38,"type":"PrimitiveInt","pos":[843.0054075555552,374.3874266666668],"size":[270,82],"flags":{},"order":1,"mode":0,"inputs":[{"localized_name":"数值","name":"value","type":"INT","widget":{"name":"value"},"link":null}],"outputs":[{"localized_name":"整数","name":"INT","type":"INT","links":[17]}],"properties":{"Node name for S&R":"PrimitiveInt"},"widgets_values":[8,"fixed"],"widgets_values_named":{"value":8,"control_after_generate":"fixed"}},{"id":39,"type":"PrimitiveFloat","pos":[843.0054075555552,551.9372068888889],"size":[270,58],"flags":{},"order":2,"mode":0,"inputs":[{"localized_name":"值","name":"value","type":"FLOAT","widget":{"name":"value"},"link":null}],"outputs":[{"localized_name":"浮点","name":"FLOAT","type":"FLOAT","links":[19]}],"properties":{"Node name for S&R":"PrimitiveFloat"},"widgets_values":[4],"widgets_values_named":{"value":4}},{"id":40,"type":"PrimitiveFloat","pos":[843.0054075555552,709.999816111111],"size":[270,58],"flags":{},"order":3,"mode":0,"inputs":[{"localized_name":"值","name":"value","type":"FLOAT","widget":{"name":"value"},"link":null}],"outputs":[{"localized_name":"浮点","name":"FLOAT","type":"FLOAT","links":[20]}],"properties":{"Node name for S&R":"PrimitiveFloat"},"widgets_values":[1],"widgets_values_named":{"value":1}},{"id":41,"type":"ComfySwitchNode","pos":[1148.3044198888886,305.0997075555557],"size":[270,78],"flags":{},"order":15,"mode":0,"inputs":[{"localized_name":"为假时","name":"on_false","shape":7,"type":"INT","link":16},{"localized_name":"为真时","name":"on_true","shape":7,"type":"INT","link":17},{"localized_name":"切换","name":"switch","type":"BOOLEAN","widget":{"name":"switch"},"link":23}],"outputs":[{"localized_name":"输出","name":"output","type":"INT","links":[18]}],"properties":{"Node name for S&R":"ComfySwitchNode"},"widgets_values":[false],"widgets_values_named":{"switch":false}},{"id":42,"type":"ComfySwitchNode","pos":[1148.3044198888886,640.712097],"size":[270,78],"flags":{},"order":16,"mode":0,"inputs":[{"localized_name":"为假时","name":"on_false","shape":7,"type":"FLOAT","link":19},{"localized_name":"为真时","name":"on_true","shape":7,"type":"FLOAT","link":20},{"localized_name":"切换","name":"switch","type":"BOOLEAN","widget":{"name":"switch"},"link":24}],"outputs":[{"localized_name":"输出","name":"output","type":"FLOAT","links":[21]}],"properties":{"Node name for S&R":"ComfySwitchNode"},"widgets_values":[false],"widgets_values_named":{"switch":false}},{"id":43,"type":"PrimitiveBoolean","pos":[843.0054075555552,868.0624253333334],"size":[270,58],"flags":{},"order":17,"mode":0,"inputs":[{"localized_name":"值","name":"value","type":"BOOLEAN","widget":{"name":"value"},"link":35}],"outputs":[{"localized_name":"布尔","name":"BOOLEAN","type":"BOOLEAN","links":[22,23,24]}],"properties":{"Node name for S&R":"PrimitiveBoolean"},"widgets_values":[false],"widgets_values_named":{"value":false}},{"id":49,"type":"AnimaLLLiteApply","pos":[1529.8751356944445,59.986393916666685],"size":[270,166],"flags":{},"order":18,"mode":0,"inputs":[{"localized_name":"模型","name":"model","type":"MODEL","link":40},{"localized_name":"模型补丁","name":"model_patch","type":"MODEL_PATCH","link":39},{"localized_name":"图像","name":"image","type":"IMAGE","link":42},{"localized_name":"掩码","name":"mask","shape":7,"type":"MASK","link":125},{"localized_name":"强度","name":"strength","type":"FLOAT","widget":{"name":"strength"},"link":43},{"localized_name":"起始百分比","name":"start_percent","type":"FLOAT","widget":{"name":"start_percent"},"link":null},{"localized_name":"结束百分比","name":"end_percent","type":"FLOAT","widget":{"name":"end_percent"},"link":null}],"outputs":[{"localized_name":"模型","name":"MODEL","type":"MODEL","links":[41]}],"properties":{"Node name for S&R":"AnimaLLLiteApply"},"widgets_values":[1,0,1],"widgets_values_named":{"strength":1,"start_percent":0,"end_percent":1}},{"id":50,"type":"ModelPatchLoader","pos":[1148.3260406111112,188.96073591666675],"size":[270,58],"flags":{},"order":4,"mode":0,"inputs":[{"localized_name":"名称","name":"name","type":"COMBO","widget":{"name":"name"},"link":null}],"outputs":[{"localized_name":"模型补丁","name":"MODEL_PATCH","type":"MODEL_PATCH","links":[39]}],"properties":{"Node name for S&R":"ModelPatchLoader"},"widgets_values":["anima-lllite-inpainting-v2.safetensors"],"widgets_values_named":{"name":"anima-lllite-inpainting-v2.safetensors"}}],"groups":[],"links":[{"id":1,"origin_id":11,"origin_slot":0,"target_id":20,"target_slot":0,"type":"CLIP"},{"id":2,"origin_id":11,"origin_slot":0,"target_id":21,"target_slot":0,"type":"CLIP"},{"id":4,"origin_id":20,"origin_slot":0,"target_id":31,"target_slot":1,"type":"CONDITIONING"},{"id":5,"origin_id":21,"origin_slot":0,"target_id":31,"target_slot":2,"type":"CONDITIONING"},{"id":18,"origin_id":41,"origin_slot":0,"target_id":31,"target_slot":5,"type":"INT"},{"id":21,"origin_id":42,"origin_slot":0,"target_id":31,"target_slot":6,"type":"FLOAT"},{"id":7,"origin_id":31,"origin_slot":0,"target_id":32,"target_slot":0,"type":"LATENT"},{"id":8,"origin_id":12,"origin_slot":0,"target_id":32,"target_slot":1,"type":"VAE"},{"id":13,"origin_id":10,"origin_slot":0,"target_id":35,"target_slot":0,"type":"MODEL"},{"id":12,"origin_id":10,"origin_slot":0,"target_id":36,"target_slot":0,"type":"MODEL"},{"id":14,"origin_id":35,"origin_slot":0,"target_id":36,"target_slot":1,"type":"MODEL"},{"id":22,"origin_id":43,"origin_slot":0,"target_id":36,"target_slot":2,"type":"BOOLEAN"},{"id":16,"origin_id":37,"origin_slot":0,"target_id":41,"target_slot":0,"type":"INT"},{"id":17,"origin_id":38,"origin_slot":0,"target_id":41,"target_slot":1,"type":"INT"},{"id":23,"origin_id":43,"origin_slot":0,"target_id":41,"target_slot":2,"type":"BOOLEAN"},{"id":19,"origin_id":39,"origin_slot":0,"target_id":42,"target_slot":0,"type":"FLOAT"},{"id":20,"origin_id":40,"origin_slot":0,"target_id":42,"target_slot":1,"type":"FLOAT"},{"id":24,"origin_id":43,"origin_slot":0,"target_id":42,"target_slot":2,"type":"BOOLEAN"},{"id":10,"origin_id":-10,"origin_slot":0,"target_id":30,"target_slot":0,"type":"INT"},{"id":11,"origin_id":-10,"origin_slot":1,"target_id":30,"target_slot":1,"type":"INT"},{"id":9,"origin_id":32,"origin_slot":0,"target_id":-20,"target_slot":0,"type":"IMAGE"},{"id":28,"origin_id":-10,"origin_slot":2,"target_id":20,"target_slot":1,"type":"STRING"},{"id":29,"origin_id":-10,"origin_slot":3,"target_id":21,"target_slot":1,"type":"STRING"},{"id":30,"origin_id":-10,"origin_slot":4,"target_id":31,"target_slot":4,"type":"INT"},{"id":31,"origin_id":-10,"origin_slot":5,"target_id":10,"target_slot":0,"type":"COMBO"},{"id":32,"origin_id":-10,"origin_slot":6,"target_id":11,"target_slot":0,"type":"COMBO"},{"id":33,"origin_id":-10,"origin_slot":7,"target_id":12,"target_slot":0,"type":"COMBO"},{"id":34,"origin_id":-10,"origin_slot":8,"target_id":35,"target_slot":1,"type":"COMBO"},{"id":35,"origin_id":-10,"origin_slot":9,"target_id":43,"target_slot":0,"type":"BOOLEAN"},{"id":39,"origin_id":50,"origin_slot":0,"target_id":49,"target_slot":1,"type":"MODEL_PATCH"},{"id":40,"origin_id":36,"origin_slot":0,"target_id":49,"target_slot":0,"type":"MODEL"},{"id":41,"origin_id":49,"origin_slot":0,"target_id":31,"target_slot":0,"type":"MODEL"},{"id":42,"origin_id":-10,"origin_slot":10,"target_id":49,"target_slot":2,"type":"IMAGE"},{"id":43,"origin_id":-10,"origin_slot":11,"target_id":49,"target_slot":4,"type":"FLOAT"},{"id":125,"origin_id":-10,"origin_slot":12,"target_id":49,"target_slot":3,"type":"MASK"},{"id":126,"origin_id":-10,"origin_slot":13,"target_id":31,"target_slot":3,"type":"LATENT"}],"extra":{}}]},"config":{},"extra":{},"version":0.4};
const T2T_BP_RAW = {"revision":0,"last_node_id":"44","last_link_id":0,"nodes":[{"id":44,"type":"700bc94a-60d5-4078-b1c1-0a8196238922","pos":[997.2861833333334,457.0312126666667],"size":[210,334],"flags":{},"order":2,"mode":0,"inputs":[{"localized_name":"宽度","name":"width","type":"INT","widget":{"name":"width"},"link":25},{"localized_name":"高度","name":"height","type":"INT","widget":{"name":"height"},"link":26},{"name":"text","type":"STRING","widget":{"name":"text"},"link":null},{"name":"text_1","type":"STRING","widget":{"name":"text_1"},"link":null},{"name":"seed","type":"INT","widget":{"name":"seed"},"link":null},{"name":"unet_name","type":"COMBO","widget":{"name":"unet_name"},"link":null},{"name":"clip_name","type":"COMBO","widget":{"name":"clip_name"},"link":null},{"name":"vae_name","type":"COMBO","widget":{"name":"vae_name"},"link":null},{"name":"lora_name","type":"COMBO","widget":{"name":"lora_name"},"link":null},{"name":"value","type":"BOOLEAN","widget":{"name":"value"},"link":null}],"outputs":[{"localized_name":"图像","name":"IMAGE","type":"IMAGE","links":[27]}],"title":"Anima T2T","properties":{"previewExposures":[{"name":"$$canvas-image-preview","sourceNodeId":"31","sourcePreviewName":"$$canvas-image-preview"}]},"widgets_values":[1024,1024,"masterpiece, best quality, score_7, newest, highres, safe, 1girl, solo, long black hair, amber eyes, white sailor dress, hair ribbon, standing, looking at viewer, gentle smile, upper body, outdoors, cherry blossoms, wind, sunlight, depth of field","worst quality, low quality, score_1, score_2, score_3, blurry, jpeg artifacts, sepia",42,"anima-base-v1.0.safetensors","qwen_3_06b_base.safetensors","qwen_image_vae.safetensors","anima-turbo-lora-v0.2.safetensors",false],"widgets_values_named":{"width":1024,"height":1024,"text":"masterpiece, best quality, score_7, newest, highres, safe, 1girl, solo, long black hair, amber eyes, white sailor dress, hair ribbon, standing, looking at viewer, gentle smile, upper body, outdoors, cherry blossoms, wind, sunlight, depth of field","text_1":"worst quality, low quality, score_1, score_2, score_3, blurry, jpeg artifacts, sepia","seed":42,"unet_name":"anima-base-v1.0.safetensors","clip_name":"qwen_3_06b_base.safetensors","vae_name":"qwen_image_vae.safetensors","lora_name":"anima-turbo-lora-v0.2.safetensors","value":false}}],"links":[],"version":0.4,"definitions":{"subgraphs":[{"id":"700bc94a-60d5-4078-b1c1-0a8196238922","version":1,"state":{"lastGroupId":0,"lastNodeId":45,"lastLinkId":35,"lastRerouteId":0},"revision":0,"config":{},"name":"Anima T2T","inputNode":{"id":-10,"bounding":[-188,411.0312126666667,128,88]},"outputNode":{"id":-20,"bounding":[2194.5723666666668,421.0312126666667,128,68]},"inputs":[{"id":"a2df4528-0fca-446c-abc6-5f88a8100e3d","name":"width","type":"INT","linkIds":[10],"localized_name":"宽度","pos":[51,24]},{"id":"3019782d-63ea-4436-b0ca-88ebeaa288a2","name":"height","type":"INT","linkIds":[11],"localized_name":"高度","pos":[51,44]},{"id":"60e31796-9e28-4b99-8ea3-116d658a4bb9","name":"text","type":"STRING","linkIds":[28],"pos":[0,0]},{"id":"c54fdd7e-da3a-4966-a353-cfe292d8f621","name":"text_1","type":"STRING","linkIds":[29],"pos":[0,0]},{"id":"eb751047-edaf-4818-ad56-1a1ebc1a36f9","name":"seed","type":"INT","linkIds":[30],"pos":[0,0]},{"id":"2d718314-a659-4db2-b9b4-91bedc491ff9","name":"unet_name","type":"COMBO","linkIds":[31],"pos":[0,0]},{"id":"06889454-70a8-490e-8dfd-0f4e471cd2d2","name":"clip_name","type":"COMBO","linkIds":[32],"pos":[0,0]},{"id":"ab02516d-4158-4c2d-b329-d35b5fc72715","name":"vae_name","type":"COMBO","linkIds":[33],"pos":[0,0]},{"id":"6ca310c4-292d-41e9-8d7c-9e625db912e0","name":"lora_name","type":"COMBO","linkIds":[34],"pos":[0,0]},{"id":"b780ed5d-9a56-4d74-ae21-433a279bfded","name":"value","type":"BOOLEAN","linkIds":[35],"pos":[0,0]}],"outputs":[{"id":"0a283c9c-8db0-4d33-9d24-40a38f5f100a","name":"IMAGE","type":"IMAGE","linkIds":[9],"localized_name":"图像","pos":[24,24]}],"widgets":[],"nodes":[{"id":10,"type":"UNETLoader","pos":[0,10],"size":[340,90],"flags":{},"order":0,"mode":0,"inputs":[{"localized_name":"UNet名称","name":"unet_name","type":"COMBO","widget":{"name":"unet_name"},"link":31},{"localized_name":"数据类型","name":"weight_dtype","type":"COMBO","widget":{"name":"weight_dtype"},"link":null}],"outputs":[{"localized_name":"模型","name":"MODEL","type":"MODEL","slot_index":0,"links":[12,13]}],"properties":{"Node name for S&R":"UNETLoader"},"widgets_values":["anima-base-v1.0.safetensors","default"],"widgets_values_named":{"unet_name":"anima-base-v1.0.safetensors","weight_dtype":"default"}},{"id":11,"type":"CLIPLoader","pos":[0,170],"size":[340,130],"flags":{},"order":1,"mode":0,"inputs":[{"localized_name":"CLIP名称","name":"clip_name","type":"COMBO","widget":{"name":"clip_name"},"link":32},{"localized_name":"类型","name":"type","type":"COMBO","widget":{"name":"type"},"link":null},{"localized_name":"设备","name":"device","shape":7,"type":"COMBO","widget":{"name":"device"},"link":null}],"outputs":[{"localized_name":"CLIP","name":"CLIP","type":"CLIP","slot_index":0,"links":[1,2]}],"properties":{"Node name for S&R":"CLIPLoader"},"widgets_values":["qwen_3_06b_base.safetensors","stable_diffusion","default"],"widgets_values_named":{"clip_name":"qwen_3_06b_base.safetensors","type":"stable_diffusion","device":"default"}},{"id":12,"type":"VAELoader","pos":[0,380],"size":[300,60],"flags":{},"order":2,"mode":0,"inputs":[{"localized_name":"vae名称","name":"vae_name","type":"COMBO","widget":{"name":"vae_name"},"link":33}],"outputs":[{"localized_name":"VAE","name":"VAE","type":"VAE","slot_index":0,"links":[8]}],"properties":{"Node name for S&R":"VAELoader"},"widgets_values":["qwen_image_vae.safetensors"],"widgets_values_named":{"vae_name":"qwen_image_vae.safetensors"}},{"id":20,"type":"CLIPTextEncode","pos":[400,10],"size":[400,200],"flags":{},"order":9,"mode":0,"inputs":[{"localized_name":"clip","name":"clip","type":"CLIP","link":1},{"localized_name":"文本","name":"text","type":"STRING","widget":{"name":"text"},"link":28}],"outputs":[{"localized_name":"条件","name":"CONDITIONING","type":"CONDITIONING","slot_index":0,"links":[4]}],"title":"Positive","properties":{"Node name for S&R":"CLIPTextEncode"},"widgets_values":["masterpiece, best quality, score_7, newest, highres, safe, 1girl, solo, long black hair, amber eyes, white sailor dress, hair ribbon, standing, looking at viewer, gentle smile, upper body, outdoors, cherry blossoms, wind, sunlight, depth of field"],"widgets_values_named":{"text":"masterpiece, best quality, score_7, newest, highres, safe, 1girl, solo, long black hair, amber eyes, white sailor dress, hair ribbon, standing, looking at viewer, gentle smile, upper body, outdoors, cherry blossoms, wind, sunlight, depth of field"}},{"id":21,"type":"CLIPTextEncode","pos":[400,250],"size":[400,200],"flags":{},"order":10,"mode":0,"inputs":[{"localized_name":"clip","name":"clip","type":"CLIP","link":2},{"localized_name":"文本","name":"text","type":"STRING","widget":{"name":"text"},"link":29}],"outputs":[{"localized_name":"条件","name":"CONDITIONING","type":"CONDITIONING","slot_index":0,"links":[5]}],"title":"Negative","properties":{"Node name for S&R":"CLIPTextEncode"},"widgets_values":["worst quality, low quality, score_1, score_2, score_3, blurry, jpeg artifacts, sepia"],"widgets_values_named":{"text":"worst quality, low quality, score_1, score_2, score_3, blurry, jpeg artifacts, sepia"}},{"id":30,"type":"EmptyLatentImage","pos":[0,510],"size":[320,110],"flags":{},"order":14,"mode":0,"inputs":[{"localized_name":"宽度","name":"width","type":"INT","widget":{"name":"width"},"link":10},{"localized_name":"高度","name":"height","type":"INT","widget":{"name":"height"},"link":11},{"localized_name":"批量大小","name":"batch_size","type":"INT","widget":{"name":"batch_size"},"link":null}],"outputs":[{"localized_name":"Latent","name":"LATENT","type":"LATENT","slot_index":0,"links":[6]}],"properties":{"Node name for S&R":"EmptyLatentImage"},"widgets_values":[1024,1024,1],"widgets_values_named":{"width":1024,"height":1024,"batch_size":1}},{"id":31,"type":"KSampler","pos":[1529.5723666666668,60],"size":[320,270],"flags":{},"order":15,"mode":0,"inputs":[{"localized_name":"模型","name":"model","type":"MODEL","link":15},{"localized_name":"正面条件","name":"positive","type":"CONDITIONING","link":4},{"localized_name":"负面条件","name":"negative","type":"CONDITIONING","link":5},{"localized_name":"Latent图像","name":"latent_image","type":"LATENT","link":6},{"localized_name":"种子","name":"seed","type":"INT","widget":{"name":"seed"},"link":30},{"localized_name":"步数","name":"steps","type":"INT","widget":{"name":"steps"},"link":18},{"localized_name":"cfg","name":"cfg","type":"FLOAT","widget":{"name":"cfg"},"link":21},{"localized_name":"采样器名称","name":"sampler_name","type":"COMBO","widget":{"name":"sampler_name"},"link":null},{"localized_name":"调度器","name":"scheduler","type":"COMBO","widget":{"name":"scheduler"},"link":null},{"localized_name":"降噪","name":"denoise","type":"FLOAT","widget":{"name":"denoise"},"link":null}],"outputs":[{"localized_name":"Latent","name":"LATENT","type":"LATENT","slot_index":0,"links":[7]}],"properties":{"Node name for S&R":"KSampler"},"widgets_values":[42,"fixed",30,4,"euler","simple",1],"widgets_values_named":{"seed":42,"control_after_generate":"fixed","steps":30,"cfg":4,"sampler_name":"euler","scheduler":"simple","denoise":1}},{"id":32,"type":"VAEDecode","pos":[1909.5723666666668,110],"size":[220,50],"flags":{},"order":16,"mode":0,"inputs":[{"localized_name":"Latent","name":"samples","type":"LATENT","link":7},{"localized_name":"vae","name":"vae","type":"VAE","link":8}],"outputs":[{"localized_name":"图像","name":"IMAGE","type":"IMAGE","slot_index":0,"links":[9]}],"properties":{"Node name for S&R":"VAEDecode"}},{"id":35,"type":"LoraLoaderModelOnly","pos":[843.0054075555553,10.626901333333421],"size":[270,82],"flags":{},"order":8,"mode":0,"inputs":[{"localized_name":"模型","name":"model","type":"MODEL","link":13},{"localized_name":"LoRA名称","name":"lora_name","type":"COMBO","widget":{"name":"lora_name"},"link":34},{"localized_name":"模型强度","name":"strength_model","type":"FLOAT","widget":{"name":"strength_model"},"link":null}],"outputs":[{"localized_name":"模型","name":"MODEL","type":"MODEL","links":[14]}],"properties":{"Node name for S&R":"LoraLoaderModelOnly"},"widgets_values":["anima-turbo-lora-v0.2.safetensors",1],"widgets_values_named":{"lora_name":"anima-turbo-lora-v0.2.safetensors","strength_model":1}},{"id":36,"type":"ComfySwitchNode","pos":[1148.3044198888886,12.792142555555643],"size":[270,78],"flags":{},"order":13,"mode":0,"inputs":[{"localized_name":"为假时","name":"on_false","shape":7,"type":"MODEL","link":12},{"localized_name":"为真时","name":"on_true","shape":7,"type":"MODEL","link":14},{"localized_name":"切换","name":"switch","type":"BOOLEAN","widget":{"name":"switch"},"link":22}],"outputs":[{"localized_name":"输出","name":"output","type":"MODEL","links":[15]}],"properties":{"Node name for S&R":"ComfySwitchNode"},"widgets_values":[false],"widgets_values_named":{"switch":false}},{"id":37,"type":"PrimitiveInt","pos":[843.0054075555552,196.83764644444454],"size":[270,82],"flags":{},"order":3,"mode":0,"inputs":[{"localized_name":"数值","name":"value","type":"INT","widget":{"name":"value"},"link":null}],"outputs":[{"localized_name":"整数","name":"INT","type":"INT","links":[16]}],"properties":{"Node name for S&R":"PrimitiveInt"},"widgets_values":[30,"fixed"],"widgets_values_named":{"value":30,"control_after_generate":"fixed"}},{"id":38,"type":"PrimitiveInt","pos":[843.0054075555552,374.3874266666668],"size":[270,82],"flags":{},"order":4,"mode":0,"inputs":[{"localized_name":"数值","name":"value","type":"INT","widget":{"name":"value"},"link":null}],"outputs":[{"localized_name":"整数","name":"INT","type":"INT","links":[17]}],"properties":{"Node name for S&R":"PrimitiveInt"},"widgets_values":[8,"fixed"],"widgets_values_named":{"value":8,"control_after_generate":"fixed"}},{"id":39,"type":"PrimitiveFloat","pos":[843.0054075555552,551.9372068888889],"size":[270,58],"flags":{},"order":5,"mode":0,"inputs":[{"localized_name":"值","name":"value","type":"FLOAT","widget":{"name":"value"},"link":null}],"outputs":[{"localized_name":"浮点","name":"FLOAT","type":"FLOAT","links":[19]}],"properties":{"Node name for S&R":"PrimitiveFloat"},"widgets_values":[4],"widgets_values_named":{"value":4}},{"id":40,"type":"PrimitiveFloat","pos":[843.0054075555552,709.999816111111],"size":[270,58],"flags":{},"order":6,"mode":0,"inputs":[{"localized_name":"值","name":"value","type":"FLOAT","widget":{"name":"value"},"link":null}],"outputs":[{"localized_name":"浮点","name":"FLOAT","type":"FLOAT","links":[20]}],"properties":{"Node name for S&R":"PrimitiveFloat"},"widgets_values":[1],"widgets_values_named":{"value":1}},{"id":41,"type":"ComfySwitchNode","pos":[1148.3044198888886,305.0997075555557],"size":[270,78],"flags":{},"order":11,"mode":0,"inputs":[{"localized_name":"为假时","name":"on_false","shape":7,"type":"INT","link":16},{"localized_name":"为真时","name":"on_true","shape":7,"type":"INT","link":17},{"localized_name":"切换","name":"switch","type":"BOOLEAN","widget":{"name":"switch"},"link":23}],"outputs":[{"localized_name":"输出","name":"output","type":"INT","links":[18]}],"properties":{"Node name for S&R":"ComfySwitchNode"},"widgets_values":[false],"widgets_values_named":{"switch":false}},{"id":42,"type":"ComfySwitchNode","pos":[1148.3044198888886,640.712097],"size":[270,78],"flags":{},"order":12,"mode":0,"inputs":[{"localized_name":"为假时","name":"on_false","shape":7,"type":"FLOAT","link":19},{"localized_name":"为真时","name":"on_true","shape":7,"type":"FLOAT","link":20},{"localized_name":"切换","name":"switch","type":"BOOLEAN","widget":{"name":"switch"},"link":24}],"outputs":[{"localized_name":"输出","name":"output","type":"FLOAT","links":[21]}],"properties":{"Node name for S&R":"ComfySwitchNode"},"widgets_values":[false],"widgets_values_named":{"switch":false}},{"id":43,"type":"PrimitiveBoolean","pos":[843.0054075555552,868.0624253333334],"size":[270,58],"flags":{},"order":7,"mode":0,"inputs":[{"localized_name":"值","name":"value","type":"BOOLEAN","widget":{"name":"value"},"link":35}],"outputs":[{"localized_name":"布尔","name":"BOOLEAN","type":"BOOLEAN","links":[22,23,24]}],"properties":{"Node name for S&R":"PrimitiveBoolean"},"widgets_values":[false],"widgets_values_named":{"value":false}}],"groups":[],"links":[{"id":1,"origin_id":11,"origin_slot":0,"target_id":20,"target_slot":0,"type":"CLIP"},{"id":2,"origin_id":11,"origin_slot":0,"target_id":21,"target_slot":0,"type":"CLIP"},{"id":15,"origin_id":36,"origin_slot":0,"target_id":31,"target_slot":0,"type":"MODEL"},{"id":4,"origin_id":20,"origin_slot":0,"target_id":31,"target_slot":1,"type":"CONDITIONING"},{"id":5,"origin_id":21,"origin_slot":0,"target_id":31,"target_slot":2,"type":"CONDITIONING"},{"id":6,"origin_id":30,"origin_slot":0,"target_id":31,"target_slot":3,"type":"LATENT"},{"id":18,"origin_id":41,"origin_slot":0,"target_id":31,"target_slot":5,"type":"INT"},{"id":21,"origin_id":42,"origin_slot":0,"target_id":31,"target_slot":6,"type":"FLOAT"},{"id":7,"origin_id":31,"origin_slot":0,"target_id":32,"target_slot":0,"type":"LATENT"},{"id":8,"origin_id":12,"origin_slot":0,"target_id":32,"target_slot":1,"type":"VAE"},{"id":13,"origin_id":10,"origin_slot":0,"target_id":35,"target_slot":0,"type":"MODEL"},{"id":12,"origin_id":10,"origin_slot":0,"target_id":36,"target_slot":0,"type":"MODEL"},{"id":14,"origin_id":35,"origin_slot":0,"target_id":36,"target_slot":1,"type":"MODEL"},{"id":22,"origin_id":43,"origin_slot":0,"target_id":36,"target_slot":2,"type":"BOOLEAN"},{"id":16,"origin_id":37,"origin_slot":0,"target_id":41,"target_slot":0,"type":"INT"},{"id":17,"origin_id":38,"origin_slot":0,"target_id":41,"target_slot":1,"type":"INT"},{"id":23,"origin_id":43,"origin_slot":0,"target_id":41,"target_slot":2,"type":"BOOLEAN"},{"id":19,"origin_id":39,"origin_slot":0,"target_id":42,"target_slot":0,"type":"FLOAT"},{"id":20,"origin_id":40,"origin_slot":0,"target_id":42,"target_slot":1,"type":"FLOAT"},{"id":24,"origin_id":43,"origin_slot":0,"target_id":42,"target_slot":2,"type":"BOOLEAN"},{"id":10,"origin_id":-10,"origin_slot":0,"target_id":30,"target_slot":0,"type":"INT"},{"id":11,"origin_id":-10,"origin_slot":1,"target_id":30,"target_slot":1,"type":"INT"},{"id":9,"origin_id":32,"origin_slot":0,"target_id":-20,"target_slot":0,"type":"IMAGE"},{"id":28,"origin_id":-10,"origin_slot":2,"target_id":20,"target_slot":1,"type":"STRING"},{"id":29,"origin_id":-10,"origin_slot":3,"target_id":21,"target_slot":1,"type":"STRING"},{"id":30,"origin_id":-10,"origin_slot":4,"target_id":31,"target_slot":4,"type":"INT"},{"id":31,"origin_id":-10,"origin_slot":5,"target_id":10,"target_slot":0,"type":"COMBO"},{"id":32,"origin_id":-10,"origin_slot":6,"target_id":11,"target_slot":0,"type":"COMBO"},{"id":33,"origin_id":-10,"origin_slot":7,"target_id":12,"target_slot":0,"type":"COMBO"},{"id":34,"origin_id":-10,"origin_slot":8,"target_id":35,"target_slot":1,"type":"COMBO"},{"id":35,"origin_id":-10,"origin_slot":9,"target_id":43,"target_slot":0,"type":"BOOLEAN"}],"extra":{}}]},"extra":{}};
const BODIES = {"GrowMask":{"type":"GrowMask","size":[270,82],"flags":{},"mode":0,"properties":{"Node name for S&R":"GrowMask"},"inputs":[{"localized_name":"遮罩","name":"mask","type":"MASK","link":null},{"localized_name":"扩展","name":"expand","type":"INT","widget":{"name":"expand"},"link":null},{"localized_name":"倒角","name":"tapered_corners","type":"BOOLEAN","widget":{"name":"tapered_corners"},"link":null}],"outputs":[{"localized_name":"遮罩","name":"MASK","type":"MASK","links":null}],"widgets_values":[0,true],"widgets_values_named":{"expand":0,"tapered_corners":true}},"VAEEncodeForInpaint":{"type":"VAEEncodeForInpaint","size":[270,98],"flags":{},"mode":0,"properties":{"Node name for S&R":"VAEEncodeForInpaint"},"inputs":[{"localized_name":"像素","name":"pixels","type":"IMAGE","link":null},{"localized_name":"vae","name":"vae","type":"VAE","link":null},{"localized_name":"遮罩","name":"mask","type":"MASK","link":null},{"localized_name":"扩展遮罩","name":"grow_mask_by","type":"INT","widget":{"name":"grow_mask_by"},"link":null}],"outputs":[{"localized_name":"Latent","name":"LATENT","type":"LATENT","links":null}],"widgets_values":[6],"widgets_values_named":{"grow_mask_by":6}},"ResolutionSelector":{"type":"ResolutionSelector","size":[270,150],"flags":{},"mode":0,"properties":{"Node name for S&R":"ResolutionSelector"},"inputs":[{"localized_name":"宽高比","name":"aspect_ratio","type":"COMBO","widget":{"name":"aspect_ratio"},"link":null},{"localized_name":"百万像素","name":"megapixels","type":"FLOAT","widget":{"name":"megapixels"},"link":null},{"localized_name":"倍数","name":"multiple","type":"INT","widget":{"name":"multiple"},"link":null},{"localized_name":"预览","name":"preview","shape":7,"type":"RESOLUTION_PREVIEW","widget":{"name":"preview"},"link":null}],"outputs":[{"localized_name":"宽度","name":"width","type":"INT","links":null},{"localized_name":"高度","name":"height","type":"INT","links":null}],"widgets_values":["1:1 (Square)",1,8],"widgets_values_named":{"aspect_ratio":"1:1 (Square)","megapixels":1,"multiple":8}},"UltralyticsDetectorProvider":{"type":"UltralyticsDetectorProvider","size":[279.0767578125,78],"flags":{},"mode":0,"properties":{"Node name for S&R":"UltralyticsDetectorProvider"},"inputs":[{"localized_name":"model_name","name":"model_name","type":"COMBO","widget":{"name":"model_name"},"link":null}],"outputs":[{"localized_name":"BBOX_DETECTOR","name":"BBOX_DETECTOR","type":"BBOX_DETECTOR","links":null},{"localized_name":"SEGM_DETECTOR","name":"SEGM_DETECTOR","type":"SEGM_DETECTOR","links":null}],"widgets_values":["bbox/face_yolov8m.pt"],"widgets_values_named":{"model_name":"bbox/face_yolov8m.pt"}},"FaceDetailer":{"type":"FaceDetailer","size":[400,960],"flags":{},"mode":0,"properties":{"Node name for S&R":"FaceDetailer"},"inputs":[{"localized_name":"图像","name":"image","type":"IMAGE","link":null},{"localized_name":"模型","name":"model","type":"MODEL","link":null},{"localized_name":"clip","name":"clip","type":"CLIP","link":null},{"localized_name":"vae","name":"vae","type":"VAE","link":null},{"localized_name":"引导尺寸","name":"guide_size","type":"FLOAT","widget":{"name":"guide_size"},"link":null},{"localized_name":"引导尺寸目标","name":"guide_size_for","type":"BOOLEAN","widget":{"name":"guide_size_for"},"link":null},{"localized_name":"最大尺寸","name":"max_size","type":"FLOAT","widget":{"name":"max_size"},"link":null},{"localized_name":"种子","name":"seed","type":"INT","widget":{"name":"seed"},"link":null},{"localized_name":"步数","name":"steps","type":"INT","widget":{"name":"steps"},"link":null},{"localized_name":"CFG","name":"cfg","type":"FLOAT","widget":{"name":"cfg"},"link":null},{"localized_name":"采样器名称","name":"sampler_name","type":"COMBO","widget":{"name":"sampler_name"},"link":null},{"localized_name":"调度器","name":"scheduler","type":"COMBO","widget":{"name":"scheduler"},"link":null},{"localized_name":"正面条件","name":"positive","type":"CONDITIONING","link":null},{"localized_name":"负面条件","name":"negative","type":"CONDITIONING","link":null},{"localized_name":"降噪","name":"denoise","type":"FLOAT","widget":{"name":"denoise"},"link":null},{"localized_name":"羽化","name":"feather","type":"INT","widget":{"name":"feather"},"link":null},{"localized_name":"使用噪声遮罩","name":"noise_mask","type":"BOOLEAN","widget":{"name":"noise_mask"},"link":null},{"localized_name":"强制修复","name":"force_inpaint","type":"BOOLEAN","widget":{"name":"force_inpaint"},"link":null},{"localized_name":"bbox 检测阈值","name":"bbox_threshold","type":"FLOAT","widget":{"name":"bbox_threshold"},"link":null},{"localized_name":"bbox 扩张","name":"bbox_dilation","type":"INT","widget":{"name":"bbox_dilation"},"link":null},{"localized_name":"bbox 裁剪系数","name":"bbox_crop_factor","type":"FLOAT","widget":{"name":"bbox_crop_factor"},"link":null},{"localized_name":"SAM 检测提示","name":"sam_detection_hint","type":"COMBO","widget":{"name":"sam_detection_hint"},"link":null},{"localized_name":"SAM 遮罩扩张","name":"sam_dilation","type":"INT","widget":{"name":"sam_dilation"},"link":null},{"localized_name":"SAM 检测阈值","name":"sam_threshold","type":"FLOAT","widget":{"name":"sam_threshold"},"link":null},{"localized_name":"SAM 区域扩张","name":"sam_bbox_expansion","type":"INT","widget":{"name":"sam_bbox_expansion"},"link":null},{"localized_name":"SAM 遮罩提示阈值","name":"sam_mask_hint_threshold","type":"FLOAT","widget":{"name":"sam_mask_hint_threshold"},"link":null},{"localized_name":"在SAM遮罩提示中使用排除提示","name":"sam_mask_hint_use_negative","type":"COMBO","widget":{"name":"sam_mask_hint_use_negative"},"link":null},{"localized_name":"最小检测尺寸","name":"drop_size","type":"INT","widget":{"name":"drop_size"},"link":null},{"localized_name":"bbox 检测器","name":"bbox_detector","type":"BBOX_DETECTOR","link":null},{"localized_name":"通配符提示","name":"wildcard","type":"STRING","widget":{"name":"wildcard"},"link":null},{"localized_name":"循环次数","name":"cycle","type":"INT","widget":{"name":"cycle"},"link":null},{"localized_name":"SAM 模型","name":"sam_model_opt","shape":7,"type":"SAM_MODEL","link":null},{"localized_name":"segm 检测器","name":"segm_detector_opt","shape":7,"type":"SEGM_DETECTOR","link":null},{"localized_name":"Detailer hook","name":"detailer_hook","shape":7,"type":"DETAILER_HOOK","link":null},{"localized_name":"修复模型模式","name":"inpaint_model","shape":7,"type":"BOOLEAN","widget":{"name":"inpaint_model"},"link":null},{"localized_name":"噪声遮罩羽化","name":"noise_mask_feather","shape":7,"type":"INT","widget":{"name":"noise_mask_feather"},"link":null},{"localized_name":"调度器函数","name":"scheduler_func_opt","shape":7,"type":"SCHEDULER_FUNC","link":null},{"localized_name":"使用平铺编码","name":"tiled_encode","shape":7,"type":"BOOLEAN","widget":{"name":"tiled_encode"},"link":null},{"localized_name":"使用平铺解码","name":"tiled_decode","shape":7,"type":"BOOLEAN","widget":{"name":"tiled_decode"},"link":null}],"outputs":[{"localized_name":"增强图像","name":"image","type":"IMAGE","links":null},{"localized_name":"裁剪增强图像","name":"cropped_refined","shape":6,"type":"IMAGE","links":null},{"localized_name":"裁剪透明增强图像","name":"cropped_enhanced_alpha","shape":6,"type":"IMAGE","links":null},{"localized_name":"遮罩","name":"mask","type":"MASK","links":null},{"localized_name":"Detailer管道","name":"detailer_pipe","type":"DETAILER_PIPE","links":null},{"localized_name":"ControlNet 图像","name":"cnet_images","shape":6,"type":"IMAGE","links":null}],"widgets_values":[512,true,1024,0,"randomize",20,8,"euler","simple",0.5,5,true,true,0.5,10,3,"center-1",0,0.93,0,0.7,"False",10,"",1,false,20,false,false],"widgets_values_named":{"guide_size":512,"guide_size_for":true,"max_size":1024,"seed":0,"control_after_generate":"randomize","steps":20,"cfg":8,"sampler_name":"euler","scheduler":"simple","denoise":0.5,"feather":5,"noise_mask":true,"force_inpaint":true,"bbox_threshold":0.5,"bbox_dilation":10,"bbox_crop_factor":3,"sam_detection_hint":"center-1","sam_dilation":0,"sam_threshold":0.93,"sam_bbox_expansion":0,"sam_mask_hint_threshold":0.7,"sam_mask_hint_use_negative":"False","drop_size":10,"wildcard":"","cycle":1,"inpaint_model":false,"noise_mask_feather":20,"tiled_encode":false,"tiled_decode":false}},"UpscaleModelLoader":{"type":"UpscaleModelLoader","size":[270,58],"flags":{},"mode":0,"properties":{"Node name for S&R":"UpscaleModelLoader"},"inputs":[{"localized_name":"模型名称","name":"model_name","type":"COMBO","widget":{"name":"model_name"},"link":null}],"outputs":[{"localized_name":"放大模型","name":"UPSCALE_MODEL","type":"UPSCALE_MODEL","links":null}],"widgets_values":["4x_IllustrationJaNai_V1_ESRGAN_135k.pth"],"widgets_values_named":{"model_name":"4x_IllustrationJaNai_V1_ESRGAN_135k.pth"}},"ImageUpscaleWithModel":{"type":"ImageUpscaleWithModel","size":[151.9,46],"flags":{},"mode":0,"properties":{"Node name for S&R":"ImageUpscaleWithModel"},"inputs":[{"localized_name":"放大模型","name":"upscale_model","type":"UPSCALE_MODEL","link":null},{"localized_name":"图像","name":"image","type":"IMAGE","link":null}],"outputs":[{"localized_name":"图像","name":"IMAGE","type":"IMAGE","links":null}]},"ResizeImageMaskNode":{"type":"ResizeImageMaskNode","size":[270,154],"flags":{},"mode":0,"properties":{"Node name for S&R":"ResizeImageMaskNode"},"inputs":[{"localized_name":"输入","name":"input","type":"IMAGE,MASK","link":null},{"localized_name":"宽度","name":"resize_type.width","type":"INT","widget":{"name":"resize_type.width"},"link":null},{"localized_name":"高度","name":"resize_type.height","type":"INT","widget":{"name":"resize_type.height"},"link":null},{"localized_name":"裁剪","name":"resize_type.crop","type":"COMBO","widget":{"name":"resize_type.crop"},"link":null},{"localized_name":"调整类型","name":"resize_type","type":"COMFY_DYNAMICCOMBO_V3","widget":{"name":"resize_type"},"link":null},{"localized_name":"缩放方法","name":"scale_method","type":"COMBO","widget":{"name":"scale_method"},"link":null}],"outputs":[{"localized_name":"已调整大小","name":"resized","type":"*","links":null}],"widgets_values":["scale dimensions",512,512,"center","area"],"widgets_values_named":{"resize_type":"scale dimensions","resize_type.width":512,"resize_type.height":512,"resize_type.crop":"center","scale_method":"area"}},"ResizeImageMaskNode_total":{"type":"ResizeImageMaskNode","size":[270,106],"flags":{},"mode":0,"properties":{"Node name for S&R":"ResizeImageMaskNode"},"inputs":[{"localized_name":"输入","name":"input","type":"IMAGE,MASK","link":null},{"localized_name":"调整类型","name":"resize_type","type":"COMFY_DYNAMICCOMBO_V3","widget":{"name":"resize_type"},"link":null},{"localized_name":"megapixels","name":"resize_type.megapixels","type":"FLOAT","widget":{"name":"resize_type.megapixels"},"link":null},{"localized_name":"缩放方法","name":"scale_method","type":"COMBO","widget":{"name":"scale_method"},"link":null}],"outputs":[{"localized_name":"已调整大小","name":"resized","type":"IMAGE","links":null}],"widgets_values":["scale total pixels",1,"area"],"widgets_values_named":{"resize_type":"scale total pixels","resize_type.megapixels":1,"scale_method":"area"}},"VAEEncode":{"type":"VAEEncode","size":[140,46],"flags":{},"mode":0,"properties":{"Node name for S&R":"VAEEncode"},"inputs":[{"localized_name":"像素","name":"pixels","type":"IMAGE","link":null},{"localized_name":"vae","name":"vae","type":"VAE","link":null}],"outputs":[{"localized_name":"Latent","name":"LATENT","type":"LATENT","links":null}]},"KSampler":{"type":"KSampler","size":[270,262],"flags":{},"mode":0,"properties":{"Node name for S&R":"KSampler"},"inputs":[{"localized_name":"模型","name":"model","type":"MODEL","link":null},{"localized_name":"种子","name":"seed","type":"INT","widget":{"name":"seed"},"link":null},{"localized_name":"步数","name":"steps","type":"INT","widget":{"name":"steps"},"link":null},{"localized_name":"cfg","name":"cfg","type":"FLOAT","widget":{"name":"cfg"},"link":null},{"localized_name":"采样器名称","name":"sampler_name","type":"COMBO","widget":{"name":"sampler_name"},"link":null},{"localized_name":"调度器","name":"scheduler","type":"COMBO","widget":{"name":"scheduler"},"link":null},{"localized_name":"正面条件","name":"positive","type":"CONDITIONING","link":null},{"localized_name":"负面条件","name":"negative","type":"CONDITIONING","link":null},{"localized_name":"Latent图像","name":"latent_image","type":"LATENT","link":null},{"localized_name":"降噪","name":"denoise","type":"FLOAT","widget":{"name":"denoise"},"link":null}],"outputs":[{"localized_name":"Latent","name":"LATENT","type":"LATENT","links":null}],"widgets_values":[0,"randomize",20,8,"euler","simple",1],"widgets_values_named":{"seed":0,"control_after_generate":"randomize","steps":20,"cfg":8,"sampler_name":"euler","scheduler":"simple","denoise":1}},"LatentUpscale":{"type":"LatentUpscale","size":[270,130],"flags":{},"mode":0,"properties":{"Node name for S&R":"LatentUpscale"},"inputs":[{"localized_name":"Latent","name":"samples","type":"LATENT","link":null},{"localized_name":"缩放算法","name":"upscale_method","type":"COMBO","widget":{"name":"upscale_method"},"link":null},{"localized_name":"宽度","name":"width","type":"INT","widget":{"name":"width"},"link":null},{"localized_name":"高度","name":"height","type":"INT","widget":{"name":"height"},"link":null},{"localized_name":"裁剪","name":"crop","type":"COMBO","widget":{"name":"crop"},"link":null}],"outputs":[{"localized_name":"Latent","name":"LATENT","type":"LATENT","links":null}],"widgets_values":["nearest-exact",512,512,"disabled"],"widgets_values_named":{"upscale_method":"nearest-exact","width":512,"height":512,"crop":"disabled"}},"LoraLoaderModelOnly":{"type":"LoraLoaderModelOnly","size":[270,82],"flags":{},"mode":0,"properties":{"Node name for S&R":"LoraLoaderModelOnly"},"inputs":[{"localized_name":"模型","name":"model","type":"MODEL","link":null},{"localized_name":"LoRA名称","name":"lora_name","type":"COMBO","widget":{"name":"lora_name"},"link":null},{"localized_name":"模型强度","name":"strength_model","type":"FLOAT","widget":{"name":"strength_model"},"link":null}],"outputs":[{"localized_name":"模型","name":"MODEL","type":"MODEL","links":null}],"widgets_values":["Maya-A1_v1.safetensors",1],"widgets_values_named":{"lora_name":"Maya-A1_v1.safetensors","strength_model":1}},"VAEDecodeTiled":{"type":"VAEDecodeTiled","size":[270,150],"flags":{},"mode":0,"properties":{"Node name for S&R":"VAEDecodeTiled"},"inputs":[{"localized_name":"Latent","name":"samples","type":"LATENT","link":null},{"localized_name":"vae","name":"vae","type":"VAE","link":null},{"localized_name":"分块尺寸","name":"tile_size","type":"INT","widget":{"name":"tile_size"},"link":null},{"localized_name":"重叠","name":"overlap","type":"INT","widget":{"name":"overlap"},"link":null},{"localized_name":"时间尺寸","name":"temporal_size","type":"INT","widget":{"name":"temporal_size"},"link":null},{"localized_name":"时间重叠","name":"temporal_overlap","type":"INT","widget":{"name":"temporal_overlap"},"link":null}],"outputs":[{"localized_name":"图像","name":"IMAGE","type":"IMAGE","links":null}],"widgets_values":[512,64,64,8],"widgets_values_named":{"tile_size":512,"overlap":64,"temporal_size":64,"temporal_overlap":8}},"ImageSharpen":{"type":"ImageSharpen","size":[270,106],"flags":{},"mode":0,"properties":{"Node name for S&R":"ImageSharpen"},"inputs":[{"localized_name":"图像","name":"image","type":"IMAGE,MASK","link":null},{"localized_name":"锐化半径","name":"sharpen_radius","type":"INT","widget":{"name":"sharpen_radius"},"link":null},{"localized_name":"Sigma","name":"sigma","type":"FLOAT","widget":{"name":"sigma"},"link":null},{"localized_name":"alpha","name":"alpha","type":"FLOAT","widget":{"name":"alpha"},"link":null}],"outputs":[{"localized_name":"已锐化","name":"sharpened","type":"*","links":null}],"widgets_values":[1,1,1],"widgets_values_named":{"sharpen_radius":1,"sigma":1,"alpha":1}},"ImageCropV2":{"type":"ImageCropV2","size":[300,450],"flags":{},"mode":0,"properties":{"Node name for S&R":"ImageCropV2"},"inputs":[{"localized_name":"图像","name":"image","type":"IMAGE","link":null},{"localized_name":"裁剪区域","name":"crop_region","type":"BOUNDING_BOX","widget":{"name":"crop_region"},"link":null}],"outputs":[{"localized_name":"图像","name":"IMAGE","type":"IMAGE","links":null}],"widgets_values":[{"x":0,"y":0,"width":512,"height":512},0,0,512,512],"widgets_values_named":{"crop_region":{"x":0,"y":0,"width":512,"height":512},"x":0,"y":0,"width":512,"height":512}},"SaveImage":{"type":"SaveImage","size":[270,58],"flags":{},"mode":0,"properties":{},"inputs":[{"localized_name":"图片","name":"images","type":"IMAGE","link":null},{"localized_name":"文件名前缀","name":"filename_prefix","type":"STRING","widget":{"name":"filename_prefix"},"link":null}],"outputs":[{"localized_name":"images","name":"images","type":"IMAGE","links":null}],"widgets_values":["ComfyUI"],"widgets_values_named":{"filename_prefix":"ComfyUI"}},"MarkdownNote":{"type":"MarkdownNote","size":[140,60],"flags":{},"mode":0,"properties":{},"inputs":[],"outputs":[],"widgets_values":[""],"widgets_values_named":{"text":""},"color":"#432","bgcolor":"#653"}};

export const L8P_L6_VIEW = {"scale":0.5597077732432776,"offset":[80.60439213183281,194.31950020357593]};

export const PROMPT_INP = 'smile, open mouth, blush, amber eyes';
export const TPL_A_L8P = 'masterpiece, best quality, score_7, newest, highres, safe, 1girl, solo, long black hair, amber eyes, white sailor dress, hair ribbon, standing, looking at viewer, gentle smile, upper body, outdoors, cherry blossoms, wind, sunlight, depth of field';
export const NEG_L8P = 'worst quality, low quality, score_1, score_2, score_3, blurry, jpeg artifacts, sepia';
export const PREFIX_CHECK = 'Anima/L6_inpaint_check';
export const PREFIX_DRAFT = 'Anima/v1_draft';
export const PREFIX_FINAL = 'Anima/v1_s%t2t.seed%/final';
export const PREFIX_CROP = 'Anima/v1_s%t2t.seed%/crop169';

export const NOTE_TEXT_L8P = [
  '# Pipeline v1 各段基线（起点值，按你自己的改）',
  '',
  '| 段 | 起点参数 |',
  '|---|---|',
  '| 试稿 / 成品 | Turbo 8 步 / cfg 1 试稿找构图；关 Turbo，Base 30 步 / cfg 4 出成品 |',
  '| 修脸 | FaceDetailer 降噪 0.35，face_yolov8m.pt，共用 t2t 的整图提示词 |',
  '| 第一段 1536² | 4x_IllustrationJaNai → 2.25 MP（lanczos）→ 30 步 / 降噪 0.4 |',
  '| 第二段 2048² | 缩放Latent bislerp → highres LoRA 1.0 → 25 步 / 降噪 0.3 → 分块解码 |',
  '| 重绘槽位 | Anima Inpaint 平时 Ctrl+B 绕过；有局部要改再接 mask |',
  '| 后处理 | 锐化 alpha 0.4；旁路裁 16:9（X 0 / Y 448 / 2048 × 1152） |',
  '',
  '换 Aesthetic 出成品：改 t2t 的 unet_name，后面每段自动跟着换。',
].join('\n');

// L6_inpaint_sub 节点 ID
export const INP = {
  sg: 46, save: 48, load: 51,
  delTop: [100, 96, 97, 98, 99, 101, 102, 56], // Painter, GrowMask, MaskPreview, VAEEncodeForInpaint, VAELoader, EmptyLatentImage, GetImageSize, ImageCompare
  // 子图内部
  inVae: 12, inEmpty: 30, inKs: 31, inDec: 32, inApply: 49,
  inGrow: 103, inEnc: 104, inDecTiled: 105,
};
export const INP_INNER_POS = {
  grow: [120, 580],
  enc: [480, 580],
  decTiled: [1890, 150],
};

// Pipeline v1 顶层节点 ID（与 walk48 保持一致，便于对照）
export const P = {
  t2t: 46, rs: 47, save1: 48, det: 49, fd: 50,
  upLoad: 51, upModel: 52, resize: 53, enc: 54, ks2: 55,
  latUp: 56, hiLora: 57, ks3: 58, decTiled: 59,
  inpaint: 106, sharpen: 107, crop: 108, save2: 109, note: 110,
};
export const P_POS = {
  46: [315, 390],
  47: [-85, 350],
  save1Draft: [600, 390],
  save1Moved: [4160, 120],
  49: [560, 100],
  50: [940, 100],
  51: [1420, 100],
  52: [1420, 260],
  53: [1420, 420],
  54: [1420, 680],
  55: [1820, 330],
  56: [2220, 190],
  57: [2220, 480],
  58: [2620, 270],
  59: [3020, 270],
  106: [3400, 270],
  107: [3740, 270],
  108: [3740, 560],
  109: [4160, 560],
  110: [-85, -280],
};

const T2T_SG_UUID = '682a94c5-5680-4696-bf49-bbe35395a55b';
const INP_SG_UUID = 'e6fb867b-bfae-48b0-b74e-7f83fcd55aba';

const clone = (o) => structuredClone(o);

const KS_ORDER = ['model', 'seed', 'steps', 'cfg', 'sampler_name', 'scheduler', 'positive', 'negative', 'latent_image', 'denoise'];
const INNER_ORDER_BASE = {
  20: ['text', 'clip'],
  21: ['text', 'clip'],
  31: KS_ORDER,
  36: ['switch', 'on_false', 'on_true'],
  41: ['switch', 'on_false', 'on_true'],
  42: ['switch', 'on_false', 'on_true'],
};
const INNER_ORDER_L6 = {
  ...INNER_ORDER_BASE,
  49: ['model', 'model_patch', 'image', 'strength', 'start_percent', 'end_percent', 'mask'],
};
const SG46_LIVE_ORDER = ['image', 'mask', 'latent_image', 'width', 'height', 'text', 'text_1', 'seed', 'unet_name', 'clip_name', 'vae_name', 'lora_name', 'value', 'strength'];

function reorderInputs(n, order) {
  const oldIdx = {};
  n.inputs.forEach((i, k) => (oldIdx[i.name] = k));
  if (order.length !== n.inputs.length || order.some((nm) => !(nm in oldIdx))) {
    throw new Error(`l8p-stage：节点 ${n.id}（${n.type}）输入与 1.61.16 顺序表不符：${n.inputs.map((i) => i.name).join(',')}`);
  }
  const m = {};
  order.forEach((nm, k) => (m[oldIdx[nm]] = k));
  n.inputs = order.map((nm) => n.inputs[oldIdx[nm]]);
  return m;
}

function reorderSubgraphNodes(sg, orderMap) {
  const sgMap = {};
  for (const [id, ord] of Object.entries(orderMap)) {
    const n = sg.nodes.find((x) => x.id === Number(id));
    if (n) sgMap[Number(id)] = reorderInputs(n, ord);
  }
  for (const l of sg.links) {
    const m = sgMap[l.target_id];
    if (m && l.target_slot in m) l.target_slot = m[l.target_slot];
  }
}

/** L6-built-r3.json 是 1.59.15 存的：重排内层 20/21/31/36/41/42/49，并按 1.61.16 规则把 #46 与 sg.inputs 的无控件口（image / mask / latent_image）前置 */
export function toLiveOrderL6(wf) {
  const sg = wf.definitions.subgraphs[0];
  reorderSubgraphNodes(sg, INNER_ORDER_L6);
  const n46 = wf.nodes.find((n) => n.id === INP.sg);
  if (n46 && n46.inputs.length === SG46_LIVE_ORDER.length) {
    const oldIdx = {};
    n46.inputs.forEach((i, k) => (oldIdx[i.name] = k));
    const slotMap = {};
    SG46_LIVE_ORDER.forEach((nm, k) => (slotMap[oldIdx[nm]] = k));
    n46.inputs = SG46_LIVE_ORDER.map((nm) => n46.inputs[oldIdx[nm]]);
    for (const l of wf.links) {
      if (l[3] === INP.sg && l[4] in slotMap) l[4] = slotMap[l[4]];
    }
    const sgOldIdx = {};
    sg.inputs.forEach((i, k) => (sgOldIdx[i.name] = k));
    const sgSlotMap = {};
    SG46_LIVE_ORDER.forEach((nm, k) => (sgSlotMap[sgOldIdx[nm]] = k));
    sg.inputs = SG46_LIVE_ORDER.map((nm, k) => {
      const inp = sg.inputs[sgOldIdx[nm]];
      inp.pos = [-84, 435.0312126666667 + k * 20];
      return inp;
    });
    for (const l of sg.links) {
      if (l.origin_id === -10 && l.origin_slot in sgSlotMap) l.origin_slot = sgSlotMap[l.origin_slot];
    }
    if (sg.inputNode?.bounding) sg.inputNode.bounding[3] = 48 + sg.inputs.length * 20;
  }
  return wf;
}

/** 学习者蓝图 Anima-T2T-learner-r3b.json 是 1.59 存的：重排内层 20/21/31/36/41/42 */
export function toLiveOrderT2tBp(wf) {
  reorderSubgraphNodes(wf.definitions.subgraphs[0], INNER_ORDER_BASE);
  return wf;
}

function setW(n, name, v) {
  const k = n.inputs.findIndex((i) => i.widget?.name === name);
  if (k < 0) throw new Error(`l8p-stage：节点 ${n.id}（${n.type}）没有控件 ${name}`);
  let idx = n.inputs.slice(0, k + 1).filter((i) => i.widget).length - 1;
  const hasCtrlAfter = !!(n.widgets_values_named && 'control_after_generate' in n.widgets_values_named);
  const seedK = hasCtrlAfter ? n.inputs.findIndex((i) => i.widget?.name === 'seed' || i.widget?.name === 'noise_seed' || (n.type === 'PrimitiveInt' && i.widget?.name === 'value')) : -1;
  if (seedK >= 0 && k > seedK) idx += 1;
  n.widgets_values[idx] = v;
  if (n.widgets_values_named) n.widgets_values_named[name] = v;
}

function setControlAfterGenerate(n, mode) {
  const seedK = n.inputs.findIndex((i) => i.widget?.name === 'seed' || i.widget?.name === 'noise_seed');
  if (seedK < 0) throw new Error(`l8p-stage：节点 ${n.id} 没有 seed 控件`);
  const seedWIdx = n.inputs.slice(0, seedK + 1).filter((i) => i.widget).length - 1;
  n.widgets_values[seedWIdx + 1] = mode;
  if (n.widgets_values_named) n.widgets_values_named.control_after_generate = mode;
}

function syncOuter(wf) {
  for (const n of wf.nodes) {
    for (const i of n.inputs || []) i.link = null;
    for (const o of n.outputs || []) o.links = Array.isArray(o.links) ? [] : null;
  }
  for (const [id, o, os, t, ts] of wf.links) {
    const a = wf.nodes.find((n) => n.id === o), b = wf.nodes.find((n) => n.id === t);
    if (!a || !b) throw new Error(`l8p-stage：外层连线 ${id} 两头不在图里（${o} → ${t}）`);
    const links = a.outputs[os].links;
    if (Array.isArray(links)) links.push(id); else a.outputs[os].links = [id];
    b.inputs[ts].link = id;
  }
}

function syncSubgraph(sg) {
  for (const n of sg.nodes) {
    for (const i of n.inputs || []) i.link = null;
    for (const o of n.outputs || []) o.links = [];
  }
  for (const inp of sg.inputs) inp.linkIds = [];
  for (const out of sg.outputs) out.linkIds = [];
  for (const l of sg.links) {
    if (l.origin_id === -10) {
      sg.inputs[l.origin_slot].linkIds.push(l.id);
    } else {
      const a = sg.nodes.find((n) => n.id === l.origin_id);
      if (!a) throw new Error(`l8p-stage：子图连线 ${l.id} 源节点 ${l.origin_id} 不在`);
      a.outputs[l.origin_slot].links.push(l.id);
    }
    if (l.target_id === -20) {
      sg.outputs[l.target_slot].linkIds.push(l.id);
    } else {
      const b = sg.nodes.find((n) => n.id === l.target_id);
      if (!b) throw new Error(`l8p-stage：子图连线 ${l.id} 目标节点 ${l.target_id} 不在`);
      b.inputs[l.target_slot].link = l.id;
    }
  }
}

/** 课文第 1–42 步：L6_inpaint_sub 工作流状态 */
export function l8pInpaintStage(step = 42, { clipspaceImage = null } = {}) {
  const wf = toLiveOrderL6(clone(L6_BASE_RAW));
  const s = step;
  const sg = wf.definitions.subgraphs[0];
  const outer = (id) => wf.nodes.find((n) => n.id === id);

  const removeSgInput = (slotName) => {
    const idx = sg.inputs.findIndex((i) => i.name === slotName);
    if (idx < 0) throw new Error(`l8p-stage：子图没有输入口 ${slotName}`);
    sg.inputs.splice(idx, 1);
    sg.links = sg.links.filter((l) => !(l.origin_id === -10 && l.origin_slot === idx));
    for (const l of sg.links) if (l.origin_id === -10 && l.origin_slot > idx) l.origin_slot -= 1;
    sg.inputs.forEach((inp, k) => { inp.pos = [-84, 435.0312126666667 + k * 20]; });
    if (sg.inputNode?.bounding) sg.inputNode.bounding[3] = 48 + sg.inputs.length * 20;

    const n46 = outer(INP.sg);
    const oIdx = n46.inputs.findIndex((i) => i.name === slotName);
    if (oIdx >= 0) {
      const hadWidget = !!n46.inputs[oIdx].widget;
      const wIdx = hadWidget ? n46.inputs.slice(0, oIdx).filter((i) => i.widget).length : -1;
      n46.inputs.splice(oIdx, 1);
      if (hadWidget && wIdx >= 0) n46.widgets_values.splice(wIdx, 1);
      if (n46.widgets_values_named) delete n46.widgets_values_named[slotName];
      wf.links = wf.links.filter((l) => !(l[3] === INP.sg && l[4] === oIdx));
      for (const l of wf.links) if (l[3] === INP.sg && l[4] > oIdx) l[4] -= 1;
    }
  };

  const addInner = (id, key, pos) => {
    const n = clone(BODIES[key]);
    n.id = id;
    n.pos = [...pos];
    n.order = sg.nodes.length;
    sg.nodes.push(n);
    wf.last_node_id = Math.max(wf.last_node_id, id);
    sg.state.lastNodeId = Math.max(sg.state.lastNodeId, id);
    return n;
  };
  const delInner = (id) => {
    sg.links = sg.links.filter((l) => l.origin_id !== id && l.target_id !== id);
    const i = sg.nodes.findIndex((n) => n.id === id);
    if (i >= 0) sg.nodes.splice(i, 1);
  };
  const wireInner = (id, o, os, t, ts, type) => {
    // 顶掉目标输入已有线
    if (t !== -20) sg.links = sg.links.filter((l) => !(l.target_id === t && l.target_slot === ts));
    sg.links.push({ id, origin_id: o, origin_slot: os, target_id: t, target_slot: ts, type });
    wf.last_link_id = Math.max(wf.last_link_id, id);
    sg.state.lastLinkId = Math.max(sg.state.lastLinkId, id);
  };

  // 第 4 步：删掉顶层八个多余节点，ComfyUI 自动把 LoadImage.图像 接回 #46.image
  if (s >= 4) {
    const delSet = new Set(INP.delTop);
    wf.nodes = wf.nodes.filter((n) => !delSet.has(n.id));
    wf.links = wf.links.filter((l) => !delSet.has(l[1]) && !delSet.has(l[3]));
    wf.links.push([142, INP.load, 0, INP.sg, 0, 'IMAGE']);
    wf.last_link_id = Math.max(wf.last_link_id, 142);
  }
  // 第 7 步：进子图删掉 EmptyLatentImage (#30)
  if (s >= 7) delInner(INP.inEmpty);
  // 第 8–10 步：删掉输入括号三个旧口 latent_image / width / height
  if (s >= 8) removeSgInput('latent_image');
  if (s >= 9) removeSgInput('width');
  if (s >= 10) removeSgInput('height');
  // 第 12–13 步：加 GrowMask (#103)，第 13 步扩展改 8
  if (s >= 12) {
    const gm = addInner(INP.inGrow, 'GrowMask', INP_INNER_POS.grow);
    if (s >= 13) setW(gm, 'expand', 8);
  }
  // 第 14 步：加 VAEEncodeForInpaint (#104)
  if (s >= 14) addInner(INP.inEnc, 'VAEEncodeForInpaint', INP_INNER_POS.enc);
  // 第 15–20 步：内层六条连线
  if (s >= 15) wireInner(143, -10, 1, INP.inGrow, 0, 'MASK');
  if (s >= 16) wireInner(144, INP.inGrow, 0, INP.inApply, 6, 'MASK'); // 顶掉原 125
  if (s >= 17) wireInner(145, INP.inGrow, 0, INP.inEnc, 2, 'MASK');
  if (s >= 18) wireInner(146, -10, 0, INP.inEnc, 0, 'IMAGE');
  if (s >= 19) wireInner(147, INP.inVae, 0, INP.inEnc, 1, 'VAE');
  if (s >= 20) wireInner(148, INP.inEnc, 0, INP.inKs, 8, 'LATENT');
  // 第 21–25 步：删 VAEDecode (#32)，换 VAEDecodeTiled (#105) 并连三条线
  if (s >= 21) delInner(INP.inDec);
  if (s >= 22) addInner(INP.inDecTiled, 'VAEDecodeTiled', INP_INNER_POS.decTiled);
  if (s >= 23) wireInner(149, INP.inKs, 0, INP.inDecTiled, 0, 'LATENT');
  if (s >= 24) wireInner(150, INP.inVae, 0, INP.inDecTiled, 1, 'VAE');
  if (s >= 25) wireInner(151, INP.inDecTiled, 0, -20, 0, 'IMAGE');

  // 第 27–31 步：回顶层改名 Anima Inpaint、设路线 B 起点值（text / seed 7 / value false / strength 1）
  const n46 = outer(INP.sg);
  if (s >= 27) { n46.title = 'Anima Inpaint'; sg.name = 'Anima Inpaint'; }
  if (s >= 28) setW(n46, 'text', PROMPT_INP);
  if (s >= 29) setW(n46, 'seed', 7);
  if (s >= 30) setW(n46, 'value', false);
  if (s >= 31) setW(n46, 'strength', 1);

  // 第 34 / 37 / 38 / 39 步：LoadImage 选 L0_00001_.png → 涂脸遮罩 → 接 mask → 前缀 Anima/L6_inpaint_check
  if (s >= 34) {
    const ld = outer(INP.load);
    const imgName = (s >= 37 && clipspaceImage) ? clipspaceImage : 'L0_00001_.png';
    ld.widgets_values[0] = imgName;
    if (ld.widgets_values_named) ld.widgets_values_named.image = imgName;
  }
  if (s >= 38) {
    wf.links.push([153, INP.load, 1, INP.sg, 1, 'MASK']);
    wf.last_link_id = Math.max(wf.last_link_id, 153);
  }
  if (s >= 39) setW(outer(INP.save), 'filename_prefix', PREFIX_CHECK);

  syncSubgraph(sg);
  syncOuter(wf);
  return wf;
}

/** 第 33 步发布的 Anima Inpaint 蓝图 JSON（与 subgraphs/Anima Inpaint.json 同格式） */
export function l8pInpaintBlueprint() {
  const wf = l8pInpaintStage(33);
  const n46 = clone(wf.nodes.find((n) => n.id === INP.sg));
  const sg = clone(wf.definitions.subgraphs[0]);
  n46.inputs.forEach((i) => { i.link = null; });
  n46.outputs.forEach((o) => { o.links = null; });
  return {
    id: '00000000-0000-4000-8000-000000000089',
    revision: 0,
    last_node_id: n46.id,
    last_link_id: 0,
    nodes: [n46],
    links: [],
    groups: [],
    definitions: { subgraphs: [sg] },
    config: {},
    extra: {},
    version: 0.4,
  };
}

/** 构造用于 Pipeline v1 的 Anima Inpaint 子图定义（内层 ID 偏移到 60+ 避开 t2t，UUID 独立） */
function makeInpaintSgForPipe() {
  const bp = l8pInpaintBlueprint();
  const n = clone(bp.nodes[0]);
  const sg = clone(bp.definitions.subgraphs[0]);
  sg.id = INP_SG_UUID;
  n.type = INP_SG_UUID;
  n.title = undefined; // 蓝图拖出时标题取 subgraph.name（Anima Inpaint），node.title 可为空
  delete n.title;
  return { node: n, sg };
}

/** 构造用于 Pipeline v1 的 t2t 子图定义（来自学习者蓝图 Anima-T2T-learner-r3b.json） */
function makeT2tSgForPipe(step) {
  const bp = toLiveOrderT2tBp(clone(T2T_BP_RAW));
  const n = clone(bp.nodes[0]);
  const sg = clone(bp.definitions.subgraphs[0]);
  sg.id = T2T_SG_UUID;
  n.id = P.t2t;
  n.type = T2T_SG_UUID;
  n.pos = [...P_POS[P.t2t]];
  n.order = 0;
  n.inputs.forEach((i) => { i.link = null; });
  n.outputs.forEach((o) => { o.links = null; });

  if (step >= 47) { n.title = 't2t'; sg.name = 't2t'; }
  // 第 54–56 步 Turbo 开，第 57 步关回
  const turboOn = step >= 54 && step < 57;
  setW(n, 'value', turboOn);

  // 第 60–68 步：进 t2t 露 5 个输出口（model / CLIP / positive / negative / VAE）并改显示名
  const addOut = (outDef, linkId, originId, slotIdx) => {
    sg.outputs.push(outDef);
    sg.links.push({ id: linkId, origin_id: originId, origin_slot: 0, target_id: -20, target_slot: slotIdx, type: outDef.type });
    n.outputs.push({
      ...(outDef.label ? { label: outDef.label } : {}),
      name: outDef.name,
      type: outDef.type,
      links: null,
    });
    sg.state.lastLinkId = Math.max(sg.state.lastLinkId, linkId);
  };
  if (step >= 60) {
    addOut({ id: '49ef06d2-9681-46c0-8089-8d56d291ee8e', name: 'output', type: 'MODEL', linkIds: [39], ...(step >= 66 ? { label: 'model' } : {}), pos: [2194.5723666666668, 471.0312126666667] }, 39, 36, 1);
  }
  if (step >= 61) {
    addOut({ id: 'e16217bb-eaaf-4529-a979-3fd4dbc30245', name: 'CLIP', type: 'CLIP', linkIds: [40], pos: [2194.5723666666668, 491.0312126666667] }, 40, 11, 2);
  }
  if (step >= 62) {
    addOut({ id: 'f765aaba-601d-422e-8272-e42bfd280d1a', name: 'CONDITIONING', type: 'CONDITIONING', linkIds: [41], ...(step >= 67 ? { label: 'positive' } : {}), pos: [2194.5723666666668, 511.03121266666665] }, 41, 20, 3);
  }
  if (step >= 63) {
    addOut({ id: '2583bec0-ffb0-4553-86b6-7ebddaf84276', name: 'CONDITIONING_1', type: 'CONDITIONING', linkIds: [42], ...(step >= 68 ? { label: 'negative' } : {}), pos: [2194.5723666666668, 531.0312126666666] }, 42, 21, 4);
  }
  if (step >= 64) {
    addOut({ id: '691dcc1a-cfbd-4ed0-b106-43d3c33857be', name: 'VAE', type: 'VAE', linkIds: [43], pos: [2194.5723666666668, 551.0312126666666] }, 43, 12, 5);
  }
  if (sg.outputNode?.bounding) sg.outputNode.bounding[3] = 48 + sg.outputs.length * 20;
  if (step >= 64) n.size = [210, 434];
  syncSubgraph(sg);
  return { node: n, sg };
}

/** 课文第 43–141 步：Pipeline v1 工作流状态 */
export function l8pPipeStage(step = 141) {
  const wf = {
    id: '00000000-0000-4000-8000-000000000084',
    revision: 0,
    last_node_id: 45,
    last_link_id: 35,
    nodes: [],
    links: [],
    groups: [],
    definitions: { subgraphs: [] },
    config: {},
    extra: {},
    version: 0.4,
  };
  const s = step;
  const node = (id) => wf.nodes.find((n) => n.id === id);
  const add = (id, key, pos) => {
    const n = clone(BODIES[key]);
    n.id = id;
    n.pos = [...(pos || P_POS[id])];
    n.order = wf.nodes.length;
    wf.nodes.push(n);
    wf.last_node_id = Math.max(wf.last_node_id, id);
    return n;
  };
  const wire = (id, o, os, t, ts, forcedType = null) => {
    // 顶掉目标输入已有线
    wf.links = wf.links.filter((l) => !(l[3] === t && l[4] === ts));
    const a = node(o), b = node(t);
    const rawOut = a.outputs[os].type;
    const type = forcedType || (String(rawOut).includes(',') ? b.inputs[ts].type : rawOut);
    const outTypes = String(rawOut).split(',');
    const inTypes = String(b.inputs[ts].type).split(',');
    if (!inTypes.includes(type) && !inTypes.includes('*') && !outTypes.includes('*') && !outTypes.some((x) => inTypes.includes(x))) {
      throw new Error(`l8p-stage(pipe)：连线 ${id}（${o}.${os} → ${t}.${ts}）类型不符：${type} vs ${b.inputs[ts].type}`);
    }
    wf.links.push([id, o, os, t, ts, type]);
    wf.last_link_id = Math.max(wf.last_link_id, id);
  };

  // 第 46 步：放 Anima T2T 蓝图（第 47 步改名 t2t，第 54–56 开 Turbo，第 60–68 露 5 口并改显示名）
  if (s >= 46) {
    const { node: t2tN, sg } = makeT2tSgForPipe(s);
    wf.nodes.push(t2tN);
    wf.definitions.subgraphs.push(sg);
    wf.last_node_id = Math.max(wf.last_node_id, P.t2t);
  }
  // 第 48–50 步：ResolutionSelector
  if (s >= 48) {
    const rs = add(P.rs, 'ResolutionSelector');
    if (s >= 49) { rs.showAdvanced = true; setW(rs, 'multiple', 16); }
  }
  if (s >= 50) {
    wire(36, P.rs, 0, P.t2t, 0);
    wire(37, P.rs, 1, P.t2t, 1);
  }
  // 第 51–53 步：第一个 SaveImage（试稿位置；第 121 步挪到 锐化图像/蒙版 右上方，第 122 步改前缀）
  if (s >= 51) {
    const sv = add(P.save1, 'SaveImage', s >= 121 ? P_POS.save1Moved : P_POS.save1Draft);
    if (s >= 53 && s < 122) setW(sv, 'filename_prefix', PREFIX_DRAFT);
    if (s >= 122) setW(sv, 'filename_prefix', PREFIX_FINAL);
  }
  if (s >= 52 && s < 121) wire(38, P.t2t, 0, P.save1, 0);

  // 第 70–79 步：修脸段（UltralyticsDetectorProvider + FaceDetailer）
  if (s >= 70) add(P.det, 'UltralyticsDetectorProvider');
  if (s >= 71) {
    const fd = add(P.fd, 'FaceDetailer');
    if (s >= 79) {
      setControlAfterGenerate(fd, 'fixed');
      setW(fd, 'seed', 42);
      setW(fd, 'steps', 30);
      setW(fd, 'cfg', 4);
      setW(fd, 'denoise', 0.35);
    }
  }
  if (s >= 72) wire(44, P.t2t, 0, P.fd, 0);
  if (s >= 73) wire(45, P.t2t, 1, P.fd, 1);
  if (s >= 74) wire(46, P.t2t, 2, P.fd, 2);
  if (s >= 75) wire(47, P.t2t, 5, P.fd, 3);
  if (s >= 76) wire(48, P.t2t, 3, P.fd, 12);
  if (s >= 77) wire(49, P.t2t, 4, P.fd, 13);
  if (s >= 78) wire(50, P.det, 0, P.fd, 28);

  // 第 80–98 步：第一段 1536² 路线 C 放大
  if (s >= 80) add(P.upLoad, 'UpscaleModelLoader');
  if (s >= 81) add(P.upModel, 'ImageUpscaleWithModel');
  if (s >= 82) wire(51, P.upLoad, 0, P.upModel, 0);
  if (s >= 83) wire(52, P.fd, 0, P.upModel, 1);
  if (s >= 84) {
    const rz = add(P.resize, s >= 85 ? 'ResizeImageMaskNode_total' : 'ResizeImageMaskNode');
    if (s >= 86) { rz.widgets_values[1] = 2.25; if (rz.widgets_values_named) rz.widgets_values_named['resize_type.megapixels'] = 2.25; }
    if (s >= 87) { rz.widgets_values[2] = 'lanczos'; if (rz.widgets_values_named) rz.widgets_values_named.scale_method = 'lanczos'; }
  }
  if (s >= 88) wire(53, P.upModel, 0, P.resize, 0);
  if (s >= 89) add(P.enc, 'VAEEncode');
  if (s >= 90) wire(54, P.resize, 0, P.enc, 0);
  if (s >= 91) wire(55, P.t2t, 5, P.enc, 1);
  if (s >= 92) {
    const ks2 = add(P.ks2, 'KSampler');
    if (s >= 93) setControlAfterGenerate(ks2, 'fixed');
    if (s >= 98) { setW(ks2, 'seed', 42); setW(ks2, 'steps', 30); setW(ks2, 'cfg', 4); setW(ks2, 'denoise', 0.4); }
  }
  if (s >= 94) wire(56, P.t2t, 1, P.ks2, 0);
  if (s >= 95) wire(57, P.t2t, 3, P.ks2, 6);
  if (s >= 96) wire(58, P.t2t, 4, P.ks2, 7);
  if (s >= 97) wire(59, P.enc, 0, P.ks2, 8);

  // 第 99–114 步：第二段 2048² 精修
  if (s >= 99) {
    const lu = add(P.latUp, 'LatentUpscale');
    if (s >= 101) { setW(lu, 'upscale_method', 'bislerp'); setW(lu, 'width', 2048); setW(lu, 'height', 2048); }
  }
  if (s >= 100) wire(60, P.ks2, 0, P.latUp, 0);
  if (s >= 102) {
    const lr = add(P.hiLora, 'LoraLoaderModelOnly');
    if (s >= 104) setW(lr, 'lora_name', 'anima-highres-aesthetic-boost.safetensors');
  }
  if (s >= 103) wire(61, P.t2t, 1, P.hiLora, 0);
  if (s >= 105) {
    const ks3 = add(P.ks3, 'KSampler');
    if (s >= 106) setControlAfterGenerate(ks3, 'fixed');
    if (s >= 111) { setW(ks3, 'seed', 42); setW(ks3, 'steps', 25); setW(ks3, 'cfg', 4); setW(ks3, 'denoise', 0.3); }
  }
  if (s >= 107) wire(62, P.hiLora, 0, P.ks3, 0);
  if (s >= 108) wire(63, P.t2t, 3, P.ks3, 6);
  if (s >= 109) wire(64, P.t2t, 4, P.ks3, 7);
  if (s >= 110) wire(65, P.latUp, 0, P.ks3, 8);
  if (s >= 112) add(P.decTiled, 'VAEDecodeTiled');
  if (s >= 113) wire(66, P.ks3, 0, P.decTiled, 0);
  if (s >= 114) wire(67, P.t2t, 5, P.decTiled, 1);

  // 第 115–117 步：串入 Anima Inpaint 蓝图并 Ctrl+B 绕过
  if (s >= 115) {
    const { node: inpN, sg: inpSg } = makeInpaintSgForPipe();
    inpN.id = P.inpaint;
    inpN.pos = [...P_POS[P.inpaint]];
    inpN.order = wf.nodes.length;
    if (s >= 117) inpN.mode = 4;
    wf.nodes.push(inpN);
    wf.definitions.subgraphs.push(inpSg);
    wf.last_node_id = Math.max(wf.last_node_id, P.inpaint);
  }
  if (s >= 116) wire(163, P.decTiled, 0, P.inpaint, 0);

  // 第 118–128 步：锐化图像/蒙版 + 主线保存 + 旁路 16:9 裁切与保存
  if (s >= 118) {
    const shp = add(P.sharpen, 'ImageSharpen');
    if (s >= 120) { shp.showAdvanced = true; setW(shp, 'alpha', 0.4); }
  }
  if (s >= 119) wire(164, P.inpaint, 0, P.sharpen, 0);
  if (s >= 121) wire(165, P.sharpen, 0, P.save1, 0);
  if (s >= 123) {
    const cr = add(P.crop, 'ImageCropV2');
    if (s >= 125) {
      cr.widgets_values = [{ x: 0, y: 448, width: 2048, height: 1152 }, 0, 448, 2048, 1152];
      if (cr.widgets_values_named) cr.widgets_values_named.crop_region = { x: 0, y: 448, width: 2048, height: 1152 };
    }
  }
  if (s >= 124) wire(166, P.sharpen, 0, P.crop, 0);
  if (s >= 126) {
    const sv2 = add(P.save2, 'SaveImage');
    if (s >= 128) setW(sv2, 'filename_prefix', PREFIX_CROP);
  }
  if (s >= 127) wire(167, P.crop, 0, P.save2, 0);

  // 第 132–136 步：MarkdownNote 基线便签
  if (s >= 132) {
    const nt = add(P.note, 'MarkdownNote');
    if (s >= 134) {
      nt.widgets_values = [NOTE_TEXT_L8P];
      if (nt.widgets_values_named) nt.widgets_values_named.text = NOTE_TEXT_L8P;
    }
    if (s >= 136) nt.size = [680, 302];
  }

  syncOuter(wf);
  return wf;
}

export function l8pInpaintFinal(clipspaceImage = null) { return l8pInpaintStage(42, { clipspaceImage }); }
export function l8pPipeFinal() { return l8pPipeStage(141); }

// 自检：node scripts/figures/l8p-stage.mjs 把三份终态与 walk48 终态归一比对
if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const baseDir = join(dirname(fileURLToPath(import.meta.url)), '..', '..', 'figures-out', 'coldrun', 'l8px', 'walk48', 'baseline');
  const normSg = (sg) => {
    const byId = new Map(sg.nodes.map((n) => [String(n.id), n]));
    const tag = (n) => `${n.type}|${n.title || ''}|${n.mode ?? 0}|${JSON.stringify(n.widgets_values)}`;
    const nodes = sg.nodes.map((n) => ({
      type: n.type, title: n.title || '', mode: n.mode ?? 0,
      wv: n.widgets_values,
      inputs: (n.inputs || []).map((i) => i.name + (i.link != null ? '<' : '')),
    })).sort((a, b) => JSON.stringify(a).localeCompare(JSON.stringify(b)));
    const links = sg.links.map((l) => {
      const a = l.origin_id === -10 ? `IN.${sg.inputs[l.origin_slot]?.name}` : `${tag(byId.get(String(l.origin_id)))}.${byId.get(String(l.origin_id))?.outputs?.[l.origin_slot]?.name}`;
      const b = l.target_id === -20 ? `OUT.${sg.outputs[l.target_slot]?.name}/${sg.outputs[l.target_slot]?.label || ''}` : `${tag(byId.get(String(l.target_id)))}.${byId.get(String(l.target_id))?.inputs?.[l.target_slot]?.name}`;
      return `${a}>${b}`;
    }).sort();
    return {
      name: sg.name,
      counts: [sg.nodes.length, sg.links.length],
      ins: sg.inputs.map((i) => i.name),
      outs: sg.outputs.map((o) => o.name + '/' + (o.label || '')),
      nodes,
      links,
    };
  };
  const sgKind = (w, n) => {
    const sg = (w.definitions?.subgraphs || []).find((s) => s.id === n.type);
    return sg ? `SG(${sg.name})` : n.type;
  };
  const norm = (w, { ignoreLoadImg = false, ignoreNoteText = false } = {}) => {
    const byId = new Map(w.nodes.map((n) => [String(n.id), n]));
    const cleanWv = (n) => {
      if (ignoreLoadImg && n.type === 'LoadImage') return ['<img_ignored>', ...(n.widgets_values || []).slice(1)];
      if (ignoreNoteText && n.type === 'MarkdownNote') return ['<note_ignored>'];
      return n.widgets_values;
    };
    const tag = (n) => `${sgKind(w, n)}|${n.title || ''}|${n.mode ?? 0}|${JSON.stringify(cleanWv(n))}`;
    const nodes = w.nodes.map((n) => ({
      type: sgKind(w, n),
      title: n.title || '',
      mode: n.mode ?? 0,
      showAdvanced: !!n.showAdvanced,
      wv: cleanWv(n),
      inputs: (n.inputs || []).map((i) => i.name + (i.link != null ? '<' : '')),
      outs: (n.outputs || []).map((o) => o.name + (o.label ? '/' + o.label : '')),
    })).sort((a, b) => JSON.stringify(a).localeCompare(JSON.stringify(b)));
    const links = w.links.map((l) => {
      const a = byId.get(String(l[1])), b = byId.get(String(l[3]));
      return `${tag(a)}.${a?.outputs?.[l[2]]?.name}>${tag(b)}.${b?.inputs?.[l[4]]?.name}`;
    }).sort();
    const sgs = (w.definitions?.subgraphs || []).map(normSg).sort((a, b) => a.name.localeCompare(b.name));
    return { counts: [w.nodes.length, w.links.length], nodes, links, sgs };
  };

  let bad = 0;
  for (const [label, ours, refFile, opts] of [
    ['L6_inpaint_sub', l8pInpaintFinal(), 'L6_inpaint_sub-walk48.json', { ignoreLoadImg: true }],
    ['Anima Inpaint', l8pInpaintBlueprint(), 'Anima-Inpaint-walk48.json', {}],
    ['Pipeline v1', l8pPipeFinal(), 'Pipeline-v1-walk48.json', { ignoreNoteText: true }],
  ]) {
    const ref = JSON.parse(readFileSync(join(baseDir, refFile), 'utf8'));
    const a = norm(ref, opts), b = norm(ours, opts);
    if (JSON.stringify(a) !== JSON.stringify(b)) {
      console.error(`FAIL ${label}: 归一比对不一致`);
      for (const k of ['counts', 'nodes', 'links', 'sgs']) {
        if (JSON.stringify(a[k]) !== JSON.stringify(b[k])) {
          console.error(`  diff ${k}:`);
          console.error('    ref :', JSON.stringify(a[k]).slice(0, 600));
          console.error('    ours:', JSON.stringify(b[k]).slice(0, 600));
        }
      }
      bad++;
    } else {
      console.log(`OK   ${label} ≡ ${refFile}（${b.counts[0]} 节点 / ${b.counts[1]} 线，${b.sgs.length} 子图归一 0 处不同）`);
    }
  }
  // 额外核便签文本等于课文第 134 步
  const noteText = l8pPipeFinal().nodes.find((n) => n.id === P.note)?.widgets_values?.[0];
  if (noteText !== NOTE_TEXT_L8P) { console.error('FAIL MarkdownNote text mismatch'); bad++; }
  else console.log(`OK   MarkdownNote 文本 = 课文第 134 步定稿（${noteText.length} 字符）`);
  process.exit(bad ? 1 : 0);
}
