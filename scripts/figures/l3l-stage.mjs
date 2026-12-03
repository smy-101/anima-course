#!/usr/bin/env node
/**
 * 03-02（L3 LoRA）各步的工作流状态（前端格式），给 screenshots.mjs 的 l3l-* 步骤图摆画面用；票 20 冷跑要对照时也能拿。
 *
 * 起点是学习者照 03-01 存下的 L3：票 17 第 2 轮机器冷跑第 79 步 Ctrl+S 存下的那份（figures-out/coldrun/l3xx/baseline/L3-built-r2.json，
 * sha256 8c5cc679…，不入库，这里内嵌一份精简副本 L3_LEARNER）：33 个节点、布尔值 开、两段采样接着、Positive 模板 A、Negative 官方负向、前缀 Anima/L3。
 * 节点 id：L3 的 10–57 照学习者那份；03-02 在 L3_lora 上新加的从 58 起，连线 id 从 47 起（和前端给新节点 / 新连线分配的 id 一致：按加进来的顺序）。
 *
 *   l3lStage(step)       课文第 step 步做完之后 L3_lora 的样子（默认 94：写完今日基线，也就是学习者第 93 步 Ctrl+S 存下的 L3_lora）
 * 2026-12-03 拍步骤图时在第 85 步之后多了一步「第 86 步 把 Positive 换回带两个触发词的那句」（真出图核出来：Positive 还是第 30 步扫强度那句时，四宫格的角色格出不来 Maya 的脸、
 * 都不挂那格也不是第 18 步那张），原来的第 86–93 步顺延成第 87–94 步
 *
 * 新加的节点，照加进来的顺序：
 *   58 风格 LoRA加载器（greg，第 10 步起 0.8）   59 角色 LoRA加载器（Maya，1.0）
 *   60–62 三个 浮点数（0.6 / 0.8 / 1.0）        63 创建列表（扫强度）
 *   64–67 四个 浮点数（0 / 0.8 / 0 / 0.8，风格那列）   68 创建列表
 *   69–72 四个 浮点数（0 / 0 / 1.0 / 1.0，角色那列）   73 创建列表
 *   74 绘制文字覆盖                            75–78 四个 字符串（none / style 0.8 / char 1.0 / style 0.8 + char 1.0）   79 创建列表（标签）
 *
 * 位置是拍步骤图时定的（票面：以不挡线为准），课文里的方位词照这里写（2026-12-03 定）：
 *   - 两个 LoRA加载器 在 VAE解码 右下方上下排（x 2200，y 240 / 400）。不放正右方（y 110）是因为第 72 步的 绘制文字覆盖 要放在它们右边、
 *     图像表格 左边，VAE解码 → 绘制文字覆盖 那条线才不会被 LoRA加载器 挡住（连线画在节点下面）
 *   - 扫强度的三个 浮点数 在下面那个 LoRA加载器 正下方一列（x 2200，y 600 起每 110 一个），创建列表 在它们右边（x 2540，对着中间那个）
 *   - 练习里风格那列 四个 浮点数 接在扫强度那列下面（y 930 起），创建列表 在右边（x 2540）
 *   - 第 72 步把 图像表格 和 保存图像 往右拖开 220（GRID_SHIFT：VAE解码 右边到 图像表格 之间只有 620，放不下 400 宽的 绘制文字覆盖），
 *     绘制文字覆盖 放在两个 LoRA加载器 右边、图像表格 左边（x 2530，y 110，和 VAE解码 同一排）
 *   - 角色那列 四个 浮点数 在 图像表格 原来位置（x 2773）的正下方（y 420 起每 110 一个；第 72 步 图像表格 拖开后它在这一列的右上方），
 *     创建列表 在右边（x 3113）；四个 字符串 在角色那列 浮点数 下面（y 900 起每 100 一个），标签的 创建列表 在右边（x 3113）
 *   - 整幅画布：x 从 -324 到 4231、y 从 10 到 1662；screenshots.mjs 用 3100×1250 的视口、scale 0.65
 *
 * 忽略（Ctrl+B）写成节点的 mode: 4；模型强度 接着列表时 strength_model 那一栏的 link 有值、数字框不显示，拔掉之后 link 为空、数字框回来。
 */

/** 课文里的几句提示词（和 03-02 的代码块一字不差，写成一行） */
export const TPL_B = 'An anime illustration of a young woman with long black hair and amber eyes, standing under a cherry tree in full bloom. She wears a white sailor dress with a red ribbon, and petals drift around her in the wind. Warm afternoon sunlight falls on her face, and the background is soft and out of focus.';
/** 角色 LoRA 的触发词（HF 上 Maya-A1_v1 的 activation text），后面接句号加空格再接模板 B */
export const MAYA_TRIGGER = 'maya schoppenboer, black hair, dark green eyes, hair over one eye, bags under eyes, messy hair, black eyeliner';
/** 第 6 步：Ctrl+B 四张和四宫格用的 Positive */
export const PROMPT_BOTH = `@greg rutkowski. ${MAYA_TRIGGER}. ${TPL_B}`;
/** 第 30 步：扫强度用的 Positive */
export const PROMPT_STYLE = `@greg rutkowski. ${TPL_B}`;
export const NEG_E = 'worst quality, low quality, blurry, jpeg artifacts, chromatic aberration';
export const STYLE_LORA = 'anima-greg-rutkowski-style.safetensors';
export const CHAR_LORA = 'Maya-A1_v1.safetensors';
export const PREFIX_L3L = 'Anima/L3_lora';

/** 学习者照 03-01 存的 L3（精简：去掉 order、widgets_values_named；inputs / outputs 里的 link 字段会被 syncLinks 重算） */
export const L3_LEARNER = {
  version: 0.4,
  nodes: [
{"id":10,"type":"UNETLoader","pos":[0,10],"size":[340,90],"mode":0,"inputs":[{"localized_name":"UNet名称","name":"unet_name","type":"COMBO","widget":{"name":"unet_name"}},{"localized_name":"数据类型","name":"weight_dtype","type":"COMBO","widget":{"name":"weight_dtype"}}],"outputs":[{"localized_name":"模型","name":"MODEL","type":"MODEL","slot_index":0}],"widgets_values":["anima-base-v1.0.safetensors","default"]},
    {"id":11,"type":"CLIPLoader","pos":[0,170],"size":[340,130],"mode":0,"inputs":[{"localized_name":"CLIP名称","name":"clip_name","type":"COMBO","widget":{"name":"clip_name"}},{"localized_name":"类型","name":"type","type":"COMBO","widget":{"name":"type"}},{"localized_name":"设备","name":"device","shape":7,"type":"COMBO","widget":{"name":"device"}}],"outputs":[{"localized_name":"CLIP","name":"CLIP","type":"CLIP","slot_index":0}],"widgets_values":["qwen_3_06b_base.safetensors","stable_diffusion","default"]},
    {"id":12,"type":"VAELoader","pos":[0,380],"size":[300,60],"mode":0,"inputs":[{"localized_name":"vae名称","name":"vae_name","type":"COMBO","widget":{"name":"vae_name"}}],"outputs":[{"localized_name":"VAE","name":"VAE","type":"VAE","slot_index":0}],"widgets_values":["qwen_image_vae.safetensors"]},
    {"id":20,"type":"CLIPTextEncode","pos":[400,10],"size":[400,200],"mode":0,"inputs":[{"localized_name":"clip","name":"clip","type":"CLIP"},{"localized_name":"文本","name":"text","type":"STRING","widget":{"name":"text"}}],"outputs":[{"localized_name":"条件","name":"CONDITIONING","type":"CONDITIONING","slot_index":0}],"title":"Positive","widgets_values":["masterpiece, best quality, score_7, newest, highres, safe, 1girl, solo, long black hair, amber eyes, white sailor dress, hair ribbon, standing, looking at viewer, gentle smile, upper body, outdoors, cherry blossoms, wind, sunlight, depth of field"]},
    {"id":21,"type":"CLIPTextEncode","pos":[400,250],"size":[400,200],"mode":0,"inputs":[{"localized_name":"clip","name":"clip","type":"CLIP"},{"localized_name":"文本","name":"text","type":"STRING","widget":{"name":"text"}}],"outputs":[{"localized_name":"条件","name":"CONDITIONING","type":"CONDITIONING","slot_index":0}],"title":"Negative","widgets_values":["worst quality, low quality, score_1, score_2, score_3, blurry, jpeg artifacts, sepia"]},
    {"id":30,"type":"EmptyLatentImage","pos":[0,510],"size":[320,110],"mode":0,"inputs":[{"localized_name":"宽度","name":"width","type":"INT","widget":{"name":"width"}},{"localized_name":"高度","name":"height","type":"INT","widget":{"name":"height"}},{"localized_name":"批量大小","name":"batch_size","type":"INT","widget":{"name":"batch_size"}}],"outputs":[{"localized_name":"Latent","name":"LATENT","type":"LATENT","slot_index":0}],"widgets_values":[1024,1024,1]},
    {"id":31,"type":"KSampler","pos":[1529.5723666666668,60],"size":[320,270],"mode":0,"inputs":[{"localized_name":"模型","name":"model","type":"MODEL"},{"localized_name":"正面条件","name":"positive","type":"CONDITIONING"},{"localized_name":"负面条件","name":"negative","type":"CONDITIONING"},{"localized_name":"Latent图像","name":"latent_image","type":"LATENT"},{"localized_name":"种子","name":"seed","type":"INT","widget":{"name":"seed"}},{"localized_name":"步数","name":"steps","type":"INT","widget":{"name":"steps"}},{"localized_name":"cfg","name":"cfg","type":"FLOAT","widget":{"name":"cfg"}},{"localized_name":"采样器名称","name":"sampler_name","type":"COMBO","widget":{"name":"sampler_name"}},{"localized_name":"调度器","name":"scheduler","type":"COMBO","widget":{"name":"scheduler"}},{"localized_name":"降噪","name":"denoise","type":"FLOAT","widget":{"name":"denoise"}}],"outputs":[{"localized_name":"Latent","name":"LATENT","type":"LATENT","slot_index":0}],"widgets_values":[42,"fixed",30,4,"euler","simple",1]},
    {"id":32,"type":"VAEDecode","pos":[1909.5723666666668,110],"size":[220,50],"mode":0,"inputs":[{"localized_name":"Latent","name":"samples","type":"LATENT"},{"localized_name":"vae","name":"vae","type":"VAE"}],"outputs":[{"localized_name":"图像","name":"IMAGE","type":"IMAGE","slot_index":0}]},
    {"id":33,"type":"SaveImage","pos":[3691.3836784000027,60],"size":[320,380],"mode":0,"inputs":[{"localized_name":"图片","name":"images","type":"IMAGE"},{"localized_name":"文件名前缀","name":"filename_prefix","type":"STRING","widget":{"name":"filename_prefix"}}],"outputs":[{"localized_name":"images","name":"images","type":"IMAGE","slot_index":0}],"widgets_values":["Anima/L3"]},
    {"id":34,"type":"ResolutionSelector","pos":[-324.05961122222243,534.6152771111111],"size":[270,150],"mode":0,"showAdvanced":true,"inputs":[{"localized_name":"宽高比","name":"aspect_ratio","type":"COMBO","widget":{"name":"aspect_ratio"}},{"localized_name":"百万像素","name":"megapixels","type":"FLOAT","widget":{"name":"megapixels"}},{"localized_name":"倍数","name":"multiple","type":"INT","widget":{"name":"multiple"}},{"localized_name":"预览","name":"preview","shape":7,"type":"RESOLUTION_PREVIEW","widget":{"name":"preview"}}],"outputs":[{"localized_name":"宽度","name":"width","type":"INT"},{"localized_name":"高度","name":"height","type":"INT"}],"widgets_values":["1:1 (Square)",1,16]},
    {"id":35,"type":"LoraLoaderModelOnly","pos":[843.0054075555553,10.626901333333421],"size":[270,82],"mode":0,"inputs":[{"localized_name":"模型","name":"model","type":"MODEL"},{"localized_name":"LoRA名称","name":"lora_name","type":"COMBO","widget":{"name":"lora_name"}},{"localized_name":"模型强度","name":"strength_model","type":"FLOAT","widget":{"name":"strength_model"}}],"outputs":[{"localized_name":"模型","name":"MODEL","type":"MODEL"}],"widgets_values":["anima-turbo-lora-v0.2.safetensors",1]},
    {"id":36,"type":"ComfySwitchNode","pos":[1148.3044198888886,12.792142555555643],"size":[270,78],"mode":0,"inputs":[{"localized_name":"为假时","name":"on_false","shape":7,"type":"MODEL"},{"localized_name":"为真时","name":"on_true","shape":7,"type":"MODEL"},{"localized_name":"切换","name":"switch","type":"BOOLEAN","widget":{"name":"switch"}}],"outputs":[{"localized_name":"输出","name":"output","type":"MODEL"}],"widgets_values":[false]},
    {"id":37,"type":"PrimitiveInt","pos":[843.0054075555552,196.83764644444454],"size":[270,82],"mode":0,"inputs":[{"localized_name":"数值","name":"value","type":"INT","widget":{"name":"value"}}],"outputs":[{"localized_name":"整数","name":"INT","type":"INT"}],"widgets_values":[30,"fixed"]},
    {"id":38,"type":"PrimitiveInt","pos":[843.0054075555552,374.3874266666668],"size":[270,82],"mode":0,"inputs":[{"localized_name":"数值","name":"value","type":"INT","widget":{"name":"value"}}],"outputs":[{"localized_name":"整数","name":"INT","type":"INT"}],"widgets_values":[8,"fixed"]},
    {"id":39,"type":"PrimitiveFloat","pos":[843.0054075555552,551.9372068888889],"size":[270,58],"mode":0,"inputs":[{"localized_name":"值","name":"value","type":"FLOAT","widget":{"name":"value"}}],"outputs":[{"localized_name":"浮点","name":"FLOAT","type":"FLOAT"}],"widgets_values":[4]},
    {"id":40,"type":"PrimitiveFloat","pos":[843.0054075555552,709.999816111111],"size":[270,58],"mode":0,"inputs":[{"localized_name":"值","name":"value","type":"FLOAT","widget":{"name":"value"}}],"outputs":[{"localized_name":"浮点","name":"FLOAT","type":"FLOAT"}],"widgets_values":[1]},
    {"id":41,"type":"ComfySwitchNode","pos":[1148.3044198888886,305.0997075555557],"size":[270,78],"mode":0,"inputs":[{"localized_name":"为假时","name":"on_false","shape":7,"type":"INT"},{"localized_name":"为真时","name":"on_true","shape":7,"type":"INT"},{"localized_name":"切换","name":"switch","type":"BOOLEAN","widget":{"name":"switch"}}],"outputs":[{"localized_name":"输出","name":"output","type":"INT"}],"widgets_values":[false]},
    {"id":42,"type":"ComfySwitchNode","pos":[1148.3044198888886,640.712097],"size":[270,78],"mode":0,"inputs":[{"localized_name":"为假时","name":"on_false","shape":7,"type":"FLOAT"},{"localized_name":"为真时","name":"on_true","shape":7,"type":"FLOAT"},{"localized_name":"切换","name":"switch","type":"BOOLEAN","widget":{"name":"switch"}}],"outputs":[{"localized_name":"输出","name":"output","type":"FLOAT"}],"widgets_values":[false]},
    {"id":43,"type":"PrimitiveBoolean","pos":[843.0054075555552,868.0624253333334],"size":[270,58],"mode":0,"inputs":[{"localized_name":"值","name":"value","type":"BOOLEAN","widget":{"name":"value"}}],"outputs":[{"localized_name":"布尔","name":"BOOLEAN","type":"BOOLEAN"}],"widgets_values":[true]},
    {"id":44,"type":"LoadImage","pos":[-1.4386691111113237,705.6693336666666],"size":[270,102],"mode":0,"inputs":[{"localized_name":"图像","name":"image","type":"COMBO","widget":{"name":"image"}},{"localized_name":"选择文件上传","name":"upload","type":"IMAGEUPLOAD","widget":{"name":"upload"}}],"outputs":[{"localized_name":"图像","name":"IMAGE","type":"IMAGE"},{"localized_name":"遮罩","name":"MASK","type":"MASK"}],"widgets_values":["L0_00001_.png","image"]},
    {"id":45,"type":"ImageScaleToTotalPixels","pos":[308.1908256666664,738.1479520000001],"size":[270,106],"mode":0,"showAdvanced":true,"inputs":[{"localized_name":"图像","name":"image","type":"IMAGE"},{"localized_name":"缩放算法","name":"upscale_method","type":"COMBO","widget":{"name":"upscale_method"}},{"localized_name":"像素数量","name":"megapixels","type":"FLOAT","widget":{"name":"megapixels"}},{"localized_name":"分辨率步数","name":"resolution_steps","type":"INT","widget":{"name":"resolution_steps"}}],"outputs":[{"localized_name":"图像","name":"IMAGE","type":"IMAGE"}],"widgets_values":["lanczos",1,16]},
    {"id":46,"type":"VAEEncode","pos":[617.8630837777775,770.6265703333335],"size":[140,46],"mode":0,"inputs":[{"localized_name":"像素","name":"pixels","type":"IMAGE"},{"localized_name":"vae","name":"vae","type":"VAE"}],"outputs":[{"localized_name":"Latent","name":"LATENT","type":"LATENT"}]},
    {"id":47,"type":"PrimitiveFloat","pos":[843.0054075555552,1015.2988284444444],"size":[270,58],"mode":0,"inputs":[{"localized_name":"值","name":"value","type":"FLOAT","widget":{"name":"value"}}],"outputs":[{"localized_name":"浮点","name":"FLOAT","type":"FLOAT"}],"widgets_values":[0.3]},
    {"id":48,"type":"PrimitiveFloat","pos":[843.0054075555552,1162.5352315555556],"size":[270,58],"mode":0,"inputs":[{"localized_name":"值","name":"value","type":"FLOAT","widget":{"name":"value"}}],"outputs":[{"localized_name":"浮点","name":"FLOAT","type":"FLOAT"}],"widgets_values":[0.4]},
    {"id":49,"type":"PrimitiveFloat","pos":[843.0054075555552,1309.7716346666666],"size":[270,58],"mode":0,"inputs":[{"localized_name":"值","name":"value","type":"FLOAT","widget":{"name":"value"}}],"outputs":[{"localized_name":"浮点","name":"FLOAT","type":"FLOAT"}],"widgets_values":[0.5]},
    {"id":50,"type":"PrimitiveFloat","pos":[843.0054075555552,1457.0080377777776],"size":[270,58],"mode":0,"inputs":[{"localized_name":"值","name":"value","type":"FLOAT","widget":{"name":"value"}}],"outputs":[{"localized_name":"浮点","name":"FLOAT","type":"FLOAT"}],"widgets_values":[0.6]},
    {"id":51,"type":"PrimitiveFloat","pos":[843.0054075555552,1604.2444408888887],"size":[270,58],"mode":0,"inputs":[{"localized_name":"值","name":"value","type":"FLOAT","widget":{"name":"value"}}],"outputs":[{"localized_name":"浮点","name":"FLOAT","type":"FLOAT"}],"widgets_values":[0.7]},
    {"id":52,"type":"CreateList","pos":[1152.6776656666664,1342.2502529999997],"size":[140,126],"mode":0,"inputs":[{"localized_name":"input0","name":"inputs.input0","type":"*"},{"localized_name":"input1","name":"inputs.input1","shape":7,"type":"*"},{"localized_name":"input2","name":"inputs.input2","shape":7,"type":"*"},{"localized_name":"input3","name":"inputs.input3","shape":7,"type":"*"},{"localized_name":"input4","name":"inputs.input4","shape":7,"type":"*"},{"localized_name":"input5","name":"inputs.input5","shape":7,"type":"*"}],"outputs":[{"localized_name":"列表","name":"list","shape":6,"type":"*"}]},
    {"id":53,"type":"ImageGrid","pos":[2773.534481288888,142.7066158888889],"size":[270,130],"mode":0,"showAdvanced":true,"inputs":[{"localized_name":"图像","name":"images","type":"IMAGE"},{"localized_name":"列数","name":"columns","type":"INT","widget":{"name":"columns"}},{"localized_name":"单元格宽度","name":"cell_width","type":"INT","widget":{"name":"cell_width"}},{"localized_name":"单元格高度","name":"cell_height","type":"INT","widget":{"name":"cell_height"}},{"localized_name":"间距","name":"padding","type":"INT","widget":{"name":"padding"}}],"outputs":[{"localized_name":"图像","name":"images","type":"IMAGE"}],"widgets_values":[3,512,512,4]},
    {"id":54,"type":"UNETLoader","pos":[1147.4383233999993,201.16812888888887],"size":[270,82],"mode":0,"inputs":[{"localized_name":"UNet名称","name":"unet_name","type":"COMBO","widget":{"name":"unet_name"}},{"localized_name":"数据类型","name":"weight_dtype","type":"COMBO","widget":{"name":"weight_dtype"}}],"outputs":[{"localized_name":"模型","name":"MODEL","type":"MODEL"}],"widgets_values":["anima-aesthetic-v1.1.safetensors","default"]},
    {"id":55,"type":"KSampler","pos":[1528.5207785111106,415.52700988888887],"size":[270,262],"mode":0,"inputs":[{"localized_name":"模型","name":"model","type":"MODEL"},{"localized_name":"正面条件","name":"positive","type":"CONDITIONING"},{"localized_name":"负面条件","name":"negative","type":"CONDITIONING"},{"localized_name":"Latent图像","name":"latent_image","type":"LATENT"},{"localized_name":"种子","name":"seed","type":"INT","widget":{"name":"seed"}},{"localized_name":"步数","name":"steps","type":"INT","widget":{"name":"steps"}},{"localized_name":"cfg","name":"cfg","type":"FLOAT","widget":{"name":"cfg"}},{"localized_name":"采样器名称","name":"sampler_name","type":"COMBO","widget":{"name":"sampler_name"}},{"localized_name":"调度器","name":"scheduler","type":"COMBO","widget":{"name":"scheduler"}},{"localized_name":"降噪","name":"denoise","type":"FLOAT","widget":{"name":"denoise"}}],"outputs":[{"localized_name":"Latent","name":"LATENT","type":"LATENT"}],"widgets_values":[42,"fixed",30,4,"euler","simple",0.4]},
    {"id":56,"type":"CLIPTextEncode","pos":[1528.4780151777773,764.1308466666666],"size":[400,200],"mode":0,"inputs":[{"localized_name":"clip","name":"clip","type":"CLIP"},{"localized_name":"文本","name":"text","type":"STRING","widget":{"name":"text"}}],"outputs":[{"localized_name":"条件","name":"CONDITIONING","type":"CONDITIONING"}],"title":"Positive E","widgets_values":["masterpiece, best quality, safe, detailed background, 1girl, solo, long black hair, amber eyes, white sailor dress, hair ribbon, standing, looking at viewer, gentle smile, upper body, outdoors, cherry blossoms, wind, sunlight, depth of field, scenery"]},
    {"id":57,"type":"CLIPTextEncode","pos":[1526.3127739555548,1049.942688],"size":[400,200],"mode":0,"inputs":[{"localized_name":"clip","name":"clip","type":"CLIP"},{"localized_name":"文本","name":"text","type":"STRING","widget":{"name":"text"}}],"outputs":[{"localized_name":"条件","name":"CONDITIONING","type":"CONDITIONING"}],"title":"Negative E","widgets_values":["worst quality, low quality, blurry, jpeg artifacts, chromatic aberration"]}
  ],
  links: [
[1,11,0,20,0,"CLIP"],
    [2,11,0,21,0,"CLIP"],
    [4,20,0,31,1,"CONDITIONING"],
    [5,21,0,31,2,"CONDITIONING"],
    [8,12,0,32,1,"VAE"],
    [10,34,0,30,0,"INT"],
    [11,34,1,30,1,"INT"],
    [13,10,0,35,0,"MODEL"],
    [14,35,0,36,1,"MODEL"],
    [15,36,0,31,0,"MODEL"],
    [16,37,0,41,0,"INT"],
    [17,38,0,41,1,"INT"],
    [18,41,0,31,5,"INT"],
    [19,39,0,42,0,"FLOAT"],
    [20,40,0,42,1,"FLOAT"],
    [21,42,0,31,6,"FLOAT"],
    [22,43,0,36,2,"BOOLEAN"],
    [23,43,0,41,2,"BOOLEAN"],
    [24,43,0,42,2,"BOOLEAN"],
    [25,44,0,45,0,"IMAGE"],
    [26,45,0,46,0,"IMAGE"],
    [27,12,0,46,1,"VAE"],
    [29,47,0,52,0,"FLOAT"],
    [30,48,0,52,1,"FLOAT"],
    [31,49,0,52,2,"FLOAT"],
    [32,50,0,52,3,"FLOAT"],
    [33,51,0,52,4,"FLOAT"],
    [35,32,0,53,0,"IMAGE"],
    [37,30,0,31,3,"LATENT"],
    [38,32,0,33,0,"IMAGE"],
    [39,54,0,36,0,"MODEL"],
    [40,31,0,55,3,"LATENT"],
    [41,54,0,55,0,"MODEL"],
    [42,11,0,56,0,"CLIP"],
    [43,11,0,57,0,"CLIP"],
    [44,56,0,55,1,"CONDITIONING"],
    [45,57,0,55,2,"CONDITIONING"],
    [46,55,0,32,0,"LATENT"]
  ],
};

const row = (y, pitch, k) => +(y + pitch * k).toFixed(2);
/** 03-02 新加的节点。pos 是图坐标（和 L3 那份同一个坐标系）；widgets 是 widgets_values */
export const L3L_NEW = [
  { key: 'loraS', id: 58, type: 'LoraLoaderModelOnly', pos: [2200, 240], widgets: [STYLE_LORA, 1] },
  { key: 'loraC', id: 59, type: 'LoraLoaderModelOnly', pos: [2200, 400], widgets: [CHAR_LORA, 1] },
  { key: 'f06', id: 60, type: 'PrimitiveFloat', pos: [2200, 600], widgets: [0.6] },
  { key: 'f08', id: 61, type: 'PrimitiveFloat', pos: [2200, row(600, 110, 1)], widgets: [0.8] },
  { key: 'f10', id: 62, type: 'PrimitiveFloat', pos: [2200, row(600, 110, 2)], widgets: [1] },
  { key: 'listS', id: 63, type: 'CreateList', pos: [2540, 680] }, // 对着中间那个 浮点数
  { key: 'g0', id: 64, type: 'PrimitiveFloat', pos: [2200, 930], widgets: [0] },
  { key: 'g08', id: 65, type: 'PrimitiveFloat', pos: [2200, row(930, 110, 1)], widgets: [0.8] },
  { key: 'g0b', id: 66, type: 'PrimitiveFloat', pos: [2200, row(930, 110, 2)], widgets: [0] },
  { key: 'g08b', id: 67, type: 'PrimitiveFloat', pos: [2200, row(930, 110, 3)], widgets: [0.8] },
  { key: 'listG', id: 68, type: 'CreateList', pos: [2540, 1050] }, // 对着中间两个 浮点数 之间
  { key: 'c0', id: 69, type: 'PrimitiveFloat', pos: [2773, 420], widgets: [0] },
  { key: 'c0b', id: 70, type: 'PrimitiveFloat', pos: [2773, row(420, 110, 1)], widgets: [0] },
  { key: 'c10', id: 71, type: 'PrimitiveFloat', pos: [2773, row(420, 110, 2)], widgets: [1] },
  { key: 'c10b', id: 72, type: 'PrimitiveFloat', pos: [2773, row(420, 110, 3)], widgets: [1] },
  { key: 'listC', id: 73, type: 'CreateList', pos: [3113, 535] }, // 对着中间两个 浮点数 之间
  { key: 'ov', id: 74, type: 'TextOverlay', pos: [2530, 110], widgets: ['', 5, '#ffffff', 'top', 'left', true] },
  { key: 's1', id: 75, type: 'PrimitiveString', pos: [2773, 900], widgets: ['none'] },
  { key: 's2', id: 76, type: 'PrimitiveString', pos: [2773, row(900, 100, 1)], widgets: ['style 0.8'] },
  { key: 's3', id: 77, type: 'PrimitiveString', pos: [2773, row(900, 100, 2)], widgets: ['char 1.0'] },
  { key: 's4', id: 78, type: 'PrimitiveString', pos: [2773, row(900, 100, 3)], widgets: ['style 0.8 + char 1.0'] },
  { key: 'listL', id: 79, type: 'CreateList', pos: [3113, 1000] }, // 对着中间两个 字符串 之间
];
export const L3L_ID = Object.fromEntries(L3L_NEW.map((s) => [s.key, s.id]));
/** 扫强度的三个 浮点数、练习里风格那列四个、角色那列四个、四个 字符串 */
export const FLOATS_SWEEP = [60, 61, 62], FLOATS_G = [64, 65, 66, 67], FLOATS_C = [69, 70, 71, 72], STRINGS_L3L = [75, 76, 77, 78];
/** 第 72 步把 图像表格 和 保存图像 往右拖开的距离 */
export const GRID_SHIFT = 220;
/** LoRA加载器 上 strength_model 那一栏在 inputs 里的序号（模型 0、LoRA名称 1、模型强度 2） */
export const STRENGTH_SLOT = 2;

// ---- 节点在前端格式里的样子（抄自运行中的前端序列化：LoRA加载器 同 L1_LEARNER 的 35，其余同 l2-stage.mjs）----
const wi = (name, type, label, widget) => ({ localized_name: label, name, type, widget: { name: widget }, link: null });
const slot = (name, type, label, extra = {}) => ({ localized_name: label, name, type, ...extra });
const autogrow = (prefix, label, type, n) => Array.from({ length: n }, (_, k) => ({ localized_name: label + k, name: `${prefix}${k}`, ...(k > 1 ? { shape: 7 } : {}), type, link: null }));
const loraDef = L3_LEARNER.nodes.find((x) => x.id === 35);

/** 新节点的 inputs / outputs / widgets_values（连线字段都先空着，syncLinks 再按 links 数组填）。n：{ type, widgets, inputs?: 口数 } */
function nodeBody(n) {
  switch (n.type) {
    case 'LoraLoaderModelOnly': return { size: [...loraDef.size], inputs: loraDef.inputs.map((i) => ({ ...i })), outputs: loraDef.outputs.map((o) => ({ ...o })), widgets_values: n.widgets };
    case 'PrimitiveFloat': return { size: [270, 58], inputs: [wi('value', 'FLOAT', '值', 'value')], outputs: [slot('FLOAT', 'FLOAT', '浮点', { links: [] })], widgets_values: n.widgets };
    case 'PrimitiveString': return { size: [270, 58], inputs: [wi('value', 'STRING', '值', 'value')], outputs: [slot('STRING', 'STRING', '字符串', { links: [] })], widgets_values: n.widgets };
    case 'CreateList': return { size: [140, 46], inputs: autogrow('inputs.input', 'input', '*', n.inputs ?? 2), outputs: [slot('list', '*', '列表', { shape: 6, links: [] })] };
    case 'TextOverlay': return {
      size: [400, 208],
      inputs: [slot('images', 'IMAGE', '图像'), wi('text', 'STRING', '文字', 'text'), wi('font_size', 'FLOAT', '字体大小', 'font_size'), wi('color', 'COLOR', '颜色', 'color'), wi('position', 'COMBO', '位置', 'position'), wi('align', 'COMBO', '对齐', 'align'), wi('outline', 'BOOLEAN', '描边', 'outline')],
      outputs: [slot('images', 'IMAGE', '图像', { links: [] })], widgets_values: n.widgets,
    };
    default: throw new Error(`l3l-stage：不认识的节点类型 ${n.type}`);
  }
}
const newNode = (n, extra = {}) => ({ id: n.id, type: n.type, pos: [...n.pos], flags: {}, mode: 0, ...nodeBody({ ...n, ...extra }), properties: { 'Node name for S&R': n.type } });
/** 让各节点的 inputs[].link / outputs[].links 和 links 数组对齐 */
function syncLinks(wf) {
  for (const n of wf.nodes) {
    for (const i of n.inputs || []) i.link = null;
    for (const o of n.outputs || []) if (o.links) o.links = [];
  }
  for (const [id, o, os, t, ts] of wf.links) {
    const a = wf.nodes.find((n) => n.id === o), b = wf.nodes.find((n) => n.id === t);
    if (!a || !b) throw new Error(`l3l-stage：连线 ${id} 的两头不在图里（${o} → ${t}）`);
    (a.outputs[os].links ||= []).push(id);
    b.inputs[ts].link = id;
  }
}
const setWidget = (n, k, v) => { n.widgets_values = [...n.widgets_values]; n.widgets_values[k] = v; };
/** 创建列表 接到第 connected 个口之后有几个口：刚加上 2 个；接满才多一个，最多 10 个（comfyui 技能 §6 第 27 条） */
const listSlots = (connected) => Math.min(10, Math.max(2, connected + 1));
/** 连线 id（按课文里连出来的顺序；第 49 / 89 / 90 步拔掉的不复用） */
export const L3L_LINKS = {
  ks1Decode: 47, switchLora1: 48, lora1Lora2: 49, lora2Ks: 50,
  f06List: 51, f08List: 52, f10List: 53, listStrength: 54, gridSave: 55,
  g1List: 56, g2List: 57, g3List: 58, g4List: 59, gListStrength: 60,
  c1List: 61, c2List: 62, c3List: 63, c4List: 64, cListStrength: 65,
  decodeOverlay: 66, overlayGrid: 67,
  l1List: 68, l2List: 69, l3List: 70, l4List: 71, listText: 72,
  decodeSave: 73,
};

/** 课文第 step 步做完之后 L3_lora 的样子 */
export function l3lStage(step = 94) {
  const wf = structuredClone(L3_LEARNER);
  const s = step;
  const add = (spec, extra) => { const n = newNode(spec, extra); wf.nodes.push(n); return n; };
  const link = (id, o, os, t, ts, type) => { if (wf.links.some((l) => l[0] === id)) throw new Error(`l3l-stage：连线 id ${id} 重复`); wf.links.push([id, o, os, t, ts, type]); };
  const drop = (id) => { if (!wf.links.some((l) => l[0] === id)) throw new Error(`l3l-stage：连线 ${id} 不在图里，拔不掉`); wf.links = wf.links.filter((l) => l[0] !== id); };
  const node = (id) => wf.nodes.find((n) => n.id === id);
  const by = (key) => L3L_NEW.find((n) => n.key === key);
  // ---- 回到一张图的管线（第 2–8 步）----
  if (s >= 2) setWidget(node(33), 0, PREFIX_L3L);
  if (s >= 3) setWidget(node(43), 0, false);
  if (s >= 4) { drop(46); link(L3L_LINKS.ks1Decode, 31, 0, 32, 0, 'LATENT'); } // 上面 K采样器 → VAE解码，顶掉 下面 K采样器 那条
  if (s >= 6) setWidget(node(20), 0, PROMPT_BOTH);
  if (s >= 7) setWidget(node(21), 0, NEG_E);
  // ---- 串上两个 LoRA（第 9–14 步）----
  if (s >= 9) add(by('loraS'));
  if (s >= 10) setWidget(node(58), 1, 0.8);
  if (s >= 11) add(by('loraC'));
  if (s >= 12) link(L3L_LINKS.switchLora1, 36, 0, 58, 0, 'MODEL');
  if (s >= 13) link(L3L_LINKS.lora1Lora2, 58, 0, 59, 0, 'MODEL');
  if (s >= 14) { drop(15); link(L3L_LINKS.lora2Ks, 59, 0, 31, 0, 'MODEL'); } // 顶掉 切换 直连 K采样器 那条
  // ---- Ctrl+B 四张（第 15–28 步）：mode 4 是忽略。第 16 步两个都忽略；19 上面恢复；22 上面又忽略；23 下面恢复；26 上面恢复 ----
  if (s >= 16 && s < 19) node(58).mode = 4;
  if (s >= 16 && s < 23) node(59).mode = 4;
  if (s >= 22 && s < 26) node(58).mode = 4;
  // ---- 扫强度（第 30–43 步）----
  if (s >= 30) setWidget(node(20), 0, PROMPT_STYLE);
  for (const k of FLOATS_SWEEP.slice(0, s >= 31 ? Math.min(3, s - 30) : 0)) add(L3L_NEW.find((n) => n.id === k));
  const sweep = FLOATS_SWEEP.slice(0, s >= 35 ? Math.min(3, s - 34) : 0);
  if (s >= 34) add(by('listS'), { inputs: listSlots(sweep.length) });
  sweep.forEach((f, k) => link(L3L_LINKS.f06List + k, f, 0, 63, k, 'FLOAT'));
  if (s >= 38 && s < 49) link(L3L_LINKS.listStrength, 63, 0, 58, STRENGTH_SLOT, 'FLOAT'); // 第 49 步拔掉，之后 模型强度 是字面值 0.8
  if (s >= 39 && s < 51) node(59).mode = 4; // 第 39 步忽略角色 LoRA，第 51 步恢复
  if (s >= 40) drop(38); // 第 40 步 图像表格 顶掉 VAE解码 直连 保存图像 的那条
  if (s >= 40 && s < 92) link(L3L_LINKS.gridSave, 53, 0, 33, 0, 'IMAGE'); // 第 92 步 VAE解码 又顶回来（新连线 73）
  // ---- 换 Turbo 试稿再扫一遍（第 44–48 步）----
  if (s >= 44 && s < 48) setWidget(node(43), 0, true);
  // ---- 练习：一次出四宫格（第 52–91 步）----
  for (const k of FLOATS_G.slice(0, s >= 52 ? Math.min(4, s - 51) : 0)) add(L3L_NEW.find((n) => n.id === k));
  const g = FLOATS_G.slice(0, s >= 57 ? Math.min(4, s - 56) : 0);
  if (s >= 56) add(by('listG'), { inputs: listSlots(g.length) });
  g.forEach((f, k) => link(L3L_LINKS.g1List + k, f, 0, 68, k, 'FLOAT'));
  if (s >= 61 && s < 90) link(L3L_LINKS.gListStrength, 68, 0, 58, STRENGTH_SLOT, 'FLOAT'); // 第 90 步拔掉
  for (const k of FLOATS_C.slice(0, s >= 62 ? Math.min(4, s - 61) : 0)) add(L3L_NEW.find((n) => n.id === k));
  const c = FLOATS_C.slice(0, s >= 67 ? Math.min(4, s - 66) : 0);
  if (s >= 66) add(by('listC'), { inputs: listSlots(c.length) });
  c.forEach((f, k) => link(L3L_LINKS.c1List + k, f, 0, 73, k, 'FLOAT'));
  if (s >= 71 && s < 91) link(L3L_LINKS.cListStrength, 73, 0, 59, STRENGTH_SLOT, 'FLOAT'); // 第 91 步拔掉
  if (s >= 72) {
    node(53).pos[0] = +(node(53).pos[0] + GRID_SHIFT).toFixed(2);
    node(33).pos[0] = +(node(33).pos[0] + GRID_SHIFT).toFixed(2);
    add(by('ov'));
  }
  if (s >= 73) link(L3L_LINKS.decodeOverlay, 32, 0, 74, 0, 'IMAGE');
  if (s >= 74) { drop(35); link(L3L_LINKS.overlayGrid, 74, 0, 53, 0, 'IMAGE'); } // 第 74 步 绘制文字覆盖 顶掉 VAE解码 直连 图像表格；这条一直留着（第 92 步之后 图像表格 只是不再通到 保存图像）
  for (const k of STRINGS_L3L.slice(0, s >= 75 ? Math.min(4, s - 74) : 0)) add(L3L_NEW.find((n) => n.id === k));
  const l = STRINGS_L3L.slice(0, s >= 80 ? Math.min(4, s - 79) : 0);
  if (s >= 79) add(by('listL'), { inputs: listSlots(l.length) });
  l.forEach((f, k) => link(L3L_LINKS.l1List + k, f, 0, 79, k, 'STRING'));
  if (s >= 84) link(L3L_LINKS.listText, 79, 0, 74, 1, 'STRING'); // 「文字」变成输入口
  if (s >= 85) setWidget(node(53), 0, 2);
  if (s >= 86) setWidget(node(20), 0, PROMPT_BOTH); // 第 86 步 Positive 换回带两个触发词的那句，四宫格才和 Ctrl+B 那四张一样
  if (s >= 92) link(L3L_LINKS.decodeSave, 32, 0, 33, 0, 'IMAGE'); // 第 92 步 VAE解码 连回 保存图像（图像表格 那条上面已经不留了）
  syncLinks(wf);
  wf.nodes.forEach((n, i) => { n.order = i; });
  wf.last_node_id = Math.max(...wf.nodes.map((n) => n.id));
  wf.last_link_id = wf.links.length ? Math.max(...wf.links.map((l) => l[0])) : 0;
  return wf;
}
