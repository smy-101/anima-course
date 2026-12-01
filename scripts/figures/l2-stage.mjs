#!/usr/bin/env node
/**
 * 02-01（L2 列表法扫描）各步的工作流状态（前端格式），给 screenshots.mjs 的 l2-* 步骤图摆画面用；票 14 冷跑要对照时也能拿。
 *
 * 起点是学习者照 01-02 存下的 L1：票 11 第 5 轮机器冷跑第 39 步 Ctrl+S 存下的那份（figures-out/coldrun/l111/baseline/L1-built-r5.json，
 * sha256 c85cf158…，不入库，这里内嵌一份精简副本 L1_LEARNER）：19 个节点、布尔值关、1:1、30 / 4、LoRA 1.0——02-01 要的 Full 模式起点。
 * 节点 id：L1 的 10–43 照学习者那份（分辨率选择器 34、LoRA 35、三个切换 36 / 41 / 42、整数 37 / 38、浮点数 39 / 40、布尔值 43）；
 * 02-01 在 L2 上新加的从 44 起，连线 id 从 25 起。练习里另存的 L2_label 从 L1 起再加，新节点也从 44 起。
 *
 *   l2Stage(step)        课文第 step 步做完之后 L2 的样子（默认 94：正文扫完调度器、写今日基线之前，也就是学习者 Ctrl+S 存下的 L2）
 *   l2LabelStage(step)   练习里 L2_label 在第 step 步做完之后的样子（默认 114；step 95 起，第 99 步之前就是 L1 加前缀）
 * 2026-12-01 拍步骤图时课文多了两步（第 84 步 标签列表连回「文字」、第 93 步 采样器列表连回「文字」：第 67 步把「文字」换成采样器列表之后，标签列表那六句不再进 绘制文字覆盖，
 * 练习里 steps 那张的字要对，得先把标签列表接回去；扫调度器时再换回采样器列表），第 84 步把 采样器名称 上的列表拔掉挪到了扫 steps 之前，这里和课文用同一套编号
 *
 * 位置是拍步骤图时定的（票面：以不挡线为准），课文里的方位词照这里改：
 *   - 六个 浮点数 在 布尔值 正下方一列（x 同 布尔值），cfg 的 创建列表 在它们右边（三个切换 那一列的下面）
 *   - 第 20 步先把 保存图像 往右拖开（SAVE_SHIFT），图像表格 放进 VAE解码 和 保存图像 之间；绘制文字覆盖 后来插在 VAE解码 和 图像表格 之间
 *   - 六个标签 字符串 在 VAE解码 下面一列，标签的 创建列表 在它们右边；六个采样器 字符串 在 空Latent图像 下面一列（x = 0），创建列表 在右边
 *   - 五个 整数 在 K采样器 下面一列，创建列表 在它们右下方（标签 字符串 那列的下面）
 */

/** 学习者照 01-02 存的 L1（精简：去掉 order、widgets_values_named；inputs / outputs 里的 link 字段会被 syncLinks 重算） */
export const L1_LEARNER = {
  version: 0.4,
  nodes: [
    {"id":10,"type":"UNETLoader","pos":[0,10],"size":[340,90],"inputs":[{"localized_name":"UNet名称","name":"unet_name","type":"COMBO","widget":{"name":"unet_name"},"link":null},{"localized_name":"数据类型","name":"weight_dtype","type":"COMBO","widget":{"name":"weight_dtype"},"link":null}],"outputs":[{"localized_name":"模型","name":"MODEL","type":"MODEL","slot_index":0,"links":[12,13]}],"widgets_values":["anima-base-v1.0.safetensors","default"]},
    {"id":11,"type":"CLIPLoader","pos":[0,170],"size":[340,130],"inputs":[{"localized_name":"CLIP名称","name":"clip_name","type":"COMBO","widget":{"name":"clip_name"},"link":null},{"localized_name":"类型","name":"type","type":"COMBO","widget":{"name":"type"},"link":null},{"localized_name":"设备","name":"device","type":"COMBO","shape":7,"widget":{"name":"device"},"link":null}],"outputs":[{"localized_name":"CLIP","name":"CLIP","type":"CLIP","slot_index":0,"links":[1,2]}],"widgets_values":["qwen_3_06b_base.safetensors","stable_diffusion","default"]},
    {"id":12,"type":"VAELoader","pos":[0,380],"size":[300,60],"inputs":[{"localized_name":"vae名称","name":"vae_name","type":"COMBO","widget":{"name":"vae_name"},"link":null}],"outputs":[{"localized_name":"VAE","name":"VAE","type":"VAE","slot_index":0,"links":[8]}],"widgets_values":["qwen_image_vae.safetensors"]},
    {"id":20,"type":"CLIPTextEncode","pos":[400,10],"size":[400,200],"title":"Positive","inputs":[{"localized_name":"clip","name":"clip","type":"CLIP","link":1},{"localized_name":"文本","name":"text","type":"STRING","widget":{"name":"text"},"link":null}],"outputs":[{"localized_name":"条件","name":"CONDITIONING","type":"CONDITIONING","slot_index":0,"links":[4]}],"widgets_values":["masterpiece, best quality, score_7, newest, highres, safe, 1girl, solo, long black hair, amber eyes, white sailor dress, hair ribbon, standing, looking at viewer, gentle smile, upper body, outdoors, cherry blossoms, wind, sunlight, depth of field"]},
    {"id":21,"type":"CLIPTextEncode","pos":[400,250],"size":[400,200],"title":"Negative","inputs":[{"localized_name":"clip","name":"clip","type":"CLIP","link":2},{"localized_name":"文本","name":"text","type":"STRING","widget":{"name":"text"},"link":null}],"outputs":[{"localized_name":"条件","name":"CONDITIONING","type":"CONDITIONING","slot_index":0,"links":[5]}],"widgets_values":["worst quality, low quality, score_1, score_2, score_3, blurry, jpeg artifacts, sepia"]},
    {"id":30,"type":"EmptyLatentImage","pos":[0,510],"size":[320,110],"inputs":[{"localized_name":"宽度","name":"width","type":"INT","widget":{"name":"width"},"link":10},{"localized_name":"高度","name":"height","type":"INT","widget":{"name":"height"},"link":11},{"localized_name":"批量大小","name":"batch_size","type":"INT","widget":{"name":"batch_size"},"link":null}],"outputs":[{"localized_name":"Latent","name":"LATENT","type":"LATENT","slot_index":0,"links":[6]}],"widgets_values":[1024,1024,1]},
    {"id":31,"type":"KSampler","pos":[1529.57,60],"size":[320,270],"inputs":[{"localized_name":"模型","name":"model","type":"MODEL","link":15},{"localized_name":"正面条件","name":"positive","type":"CONDITIONING","link":4},{"localized_name":"负面条件","name":"negative","type":"CONDITIONING","link":5},{"localized_name":"Latent图像","name":"latent_image","type":"LATENT","link":6},{"localized_name":"种子","name":"seed","type":"INT","widget":{"name":"seed"},"link":null},{"localized_name":"步数","name":"steps","type":"INT","widget":{"name":"steps"},"link":18},{"localized_name":"cfg","name":"cfg","type":"FLOAT","widget":{"name":"cfg"},"link":21},{"localized_name":"采样器名称","name":"sampler_name","type":"COMBO","widget":{"name":"sampler_name"},"link":null},{"localized_name":"调度器","name":"scheduler","type":"COMBO","widget":{"name":"scheduler"},"link":null},{"localized_name":"降噪","name":"denoise","type":"FLOAT","widget":{"name":"denoise"},"link":null}],"outputs":[{"localized_name":"Latent","name":"LATENT","type":"LATENT","slot_index":0,"links":[7]}],"widgets_values":[42,"fixed",30,4,"euler","simple",1]},
    {"id":32,"type":"VAEDecode","pos":[1909.57,110],"size":[220,50],"inputs":[{"localized_name":"Latent","name":"samples","type":"LATENT","link":7},{"localized_name":"vae","name":"vae","type":"VAE","link":8}],"outputs":[{"localized_name":"图像","name":"IMAGE","type":"IMAGE","slot_index":0,"links":[9]}]},
    {"id":33,"type":"SaveImage","pos":[2189.57,60],"size":[320,380],"inputs":[{"localized_name":"图片","name":"images","type":"IMAGE","link":9},{"localized_name":"文件名前缀","name":"filename_prefix","type":"STRING","widget":{"name":"filename_prefix"},"link":null}],"outputs":[{"localized_name":"images","name":"images","type":"IMAGE","slot_index":0,"links":[]}],"widgets_values":["Anima/L1"]},
    {"id":34,"type":"ResolutionSelector","pos":[-324.06,534.62],"size":[270,150],"showAdvanced":true,"inputs":[{"localized_name":"宽高比","name":"aspect_ratio","type":"COMBO","widget":{"name":"aspect_ratio"},"link":null},{"localized_name":"百万像素","name":"megapixels","type":"FLOAT","widget":{"name":"megapixels"},"link":null},{"localized_name":"倍数","name":"multiple","type":"INT","widget":{"name":"multiple"},"link":null},{"localized_name":"预览","name":"preview","type":"RESOLUTION_PREVIEW","shape":7,"widget":{"name":"preview"},"link":null}],"outputs":[{"localized_name":"宽度","name":"width","type":"INT","links":[10]},{"localized_name":"高度","name":"height","type":"INT","links":[11]}],"widgets_values":["1:1 (Square)",1,16]},
    {"id":35,"type":"LoraLoaderModelOnly","pos":[843.01,10.63],"size":[270,82],"inputs":[{"localized_name":"模型","name":"model","type":"MODEL","link":13},{"localized_name":"LoRA名称","name":"lora_name","type":"COMBO","widget":{"name":"lora_name"},"link":null},{"localized_name":"模型强度","name":"strength_model","type":"FLOAT","widget":{"name":"strength_model"},"link":null}],"outputs":[{"localized_name":"模型","name":"MODEL","type":"MODEL","links":[14]}],"widgets_values":["anima-turbo-lora-v0.2.safetensors",1]},
    {"id":36,"type":"ComfySwitchNode","pos":[1148.3,12.79],"size":[270,78],"inputs":[{"localized_name":"为假时","name":"on_false","type":"MODEL","shape":7,"link":12},{"localized_name":"为真时","name":"on_true","type":"MODEL","shape":7,"link":14},{"localized_name":"切换","name":"switch","type":"BOOLEAN","widget":{"name":"switch"},"link":22}],"outputs":[{"localized_name":"输出","name":"output","type":"MODEL","links":[15]}],"widgets_values":[false]},
    {"id":37,"type":"PrimitiveInt","pos":[843.01,196.84],"size":[270,82],"inputs":[{"localized_name":"数值","name":"value","type":"INT","widget":{"name":"value"},"link":null}],"outputs":[{"localized_name":"整数","name":"INT","type":"INT","links":[16]}],"widgets_values":[30,"fixed"]},
    {"id":38,"type":"PrimitiveInt","pos":[843.01,374.39],"size":[270,82],"inputs":[{"localized_name":"数值","name":"value","type":"INT","widget":{"name":"value"},"link":null}],"outputs":[{"localized_name":"整数","name":"INT","type":"INT","links":[17]}],"widgets_values":[8,"fixed"]},
    {"id":39,"type":"PrimitiveFloat","pos":[843.01,551.94],"size":[270,58],"inputs":[{"localized_name":"值","name":"value","type":"FLOAT","widget":{"name":"value"},"link":null}],"outputs":[{"localized_name":"浮点","name":"FLOAT","type":"FLOAT","links":[19]}],"widgets_values":[4]},
    {"id":40,"type":"PrimitiveFloat","pos":[843.01,710],"size":[270,58],"inputs":[{"localized_name":"值","name":"value","type":"FLOAT","widget":{"name":"value"},"link":null}],"outputs":[{"localized_name":"浮点","name":"FLOAT","type":"FLOAT","links":[20]}],"widgets_values":[1]},
    {"id":41,"type":"ComfySwitchNode","pos":[1148.3,305.1],"size":[270,78],"inputs":[{"localized_name":"为假时","name":"on_false","type":"INT","shape":7,"link":16},{"localized_name":"为真时","name":"on_true","type":"INT","shape":7,"link":17},{"localized_name":"切换","name":"switch","type":"BOOLEAN","widget":{"name":"switch"},"link":23}],"outputs":[{"localized_name":"输出","name":"output","type":"INT","links":[18]}],"widgets_values":[false]},
    {"id":42,"type":"ComfySwitchNode","pos":[1148.3,640.71],"size":[270,78],"inputs":[{"localized_name":"为假时","name":"on_false","type":"FLOAT","shape":7,"link":19},{"localized_name":"为真时","name":"on_true","type":"FLOAT","shape":7,"link":20},{"localized_name":"切换","name":"switch","type":"BOOLEAN","widget":{"name":"switch"},"link":24}],"outputs":[{"localized_name":"输出","name":"output","type":"FLOAT","links":[21]}],"widgets_values":[false]},
    {"id":43,"type":"PrimitiveBoolean","pos":[843.01,868.06],"size":[270,58],"inputs":[{"localized_name":"值","name":"value","type":"BOOLEAN","widget":{"name":"value"},"link":null}],"outputs":[{"localized_name":"布尔","name":"BOOLEAN","type":"BOOLEAN","links":[22,23,24]}],"widgets_values":[false]},
  ],
  links: [
    [1,11,0,20,0,"CLIP"],
    [2,11,0,21,0,"CLIP"],
    [4,20,0,31,1,"CONDITIONING"],
    [5,21,0,31,2,"CONDITIONING"],
    [6,30,0,31,3,"LATENT"],
    [7,31,0,32,0,"LATENT"],
    [8,12,0,32,1,"VAE"],
    [9,32,0,33,0,"IMAGE"],
    [10,34,0,30,0,"INT"],
    [11,34,1,30,1,"INT"],
    [12,10,0,36,0,"MODEL"],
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
  ],
};

/** 第 20 步 / 第 95 步把 保存图像 往右拖开的距离：VAE解码 右缘到 保存图像 左缘空出 1160，放得下 绘制文字覆盖（400 宽）和 图像表格（270 宽） */
export const SAVE_SHIFT = 1100;
/** L1 里几列的图坐标（学习者那份）：布尔值 那列、三个切换 那列、K采样器、VAE解码 */
const COL_BOOL = 843.0, COL_SW = 1148.3, COL_KS = 1529.57, COL_DEC = 1909.57;
/** 02-01 新节点放的几列 */
const COL_OV = 2189; // 绘制文字覆盖
const COL_GRID = 2659; // 图像表格（L2 里）
const row = (y, pitch, k) => +(y + pitch * k).toFixed(2);

/** L2 上新加的节点，照加进来的顺序。pos 是图坐标（和 L1 那份同一个坐标系）；widgets 是 widgets_values */
export const L2_NEW = [
  { key: 'f3', id: 44, type: 'PrimitiveFloat', pos: [COL_BOOL, 975], widgets: [3] },
  { key: 'f35', id: 45, type: 'PrimitiveFloat', pos: [COL_BOOL, row(975, 98, 1)], widgets: [3.5] },
  { key: 'f4', id: 46, type: 'PrimitiveFloat', pos: [COL_BOOL, row(975, 98, 2)], widgets: [4] },
  { key: 'f45', id: 47, type: 'PrimitiveFloat', pos: [COL_BOOL, row(975, 98, 3)], widgets: [4.5] },
  { key: 'f5', id: 48, type: 'PrimitiveFloat', pos: [COL_BOOL, row(975, 98, 4)], widgets: [5] },
  { key: 'f6', id: 49, type: 'PrimitiveFloat', pos: [COL_BOOL, row(975, 98, 5)], widgets: [6] },
  { key: 'clCfg', id: 50, type: 'CreateList', pos: [COL_SW + 82, 1130] }, // 离 浮点数 那列留 117，放得下左侧的编号
  { key: 'grid', id: 51, type: 'ImageGrid', pos: [COL_GRID, 110], widgets: [3, 512, 512, 4] },
  { key: 'ov', id: 52, type: 'TextOverlay', pos: [COL_OV, 110], widgets: ['', 5, '#ffffff', 'top', 'left', true] },
  { key: 's3', id: 53, type: 'PrimitiveString', pos: [COL_DEC, 480], widgets: ['cfg 3'] },
  { key: 's35', id: 54, type: 'PrimitiveString', pos: [COL_DEC, row(480, 108, 1)], widgets: ['cfg 3.5'] },
  { key: 's4', id: 55, type: 'PrimitiveString', pos: [COL_DEC, row(480, 108, 2)], widgets: ['cfg 4'] },
  { key: 's45', id: 56, type: 'PrimitiveString', pos: [COL_DEC, row(480, 108, 3)], widgets: ['cfg 4.5'] },
  { key: 's5', id: 57, type: 'PrimitiveString', pos: [COL_DEC, row(480, 108, 4)], widgets: ['cfg 5'] },
  { key: 's6', id: 58, type: 'PrimitiveString', pos: [COL_DEC, row(480, 108, 5)], widgets: ['cfg 6'] },
  { key: 'clLabel', id: 59, type: 'CreateList', pos: [COL_DEC + 350, 560] },
  { key: 'p1', id: 60, type: 'PrimitiveString', pos: [0, 650], widgets: ['euler'] },
  { key: 'p2', id: 61, type: 'PrimitiveString', pos: [0, row(650, 108, 1)], widgets: ['er_sde'] },
  { key: 'p3', id: 62, type: 'PrimitiveString', pos: [0, row(650, 108, 2)], widgets: ['euler_ancestral'] },
  { key: 'p4', id: 63, type: 'PrimitiveString', pos: [0, row(650, 108, 3)], widgets: ['dpmpp_2m_sde_gpu'] },
  { key: 'p5', id: 64, type: 'PrimitiveString', pos: [0, row(650, 108, 4)], widgets: ['res_multistep'] },
  { key: 'p6', id: 65, type: 'PrimitiveString', pos: [0, row(650, 108, 5)], widgets: ['uni_pc'] },
  { key: 'clSmp', id: 66, type: 'CreateList', pos: [340, 740] },
  { key: 'i10', id: 67, type: 'PrimitiveInt', pos: [COL_KS, 480], widgets: [10, 'fixed'] },
  { key: 'i20', id: 68, type: 'PrimitiveInt', pos: [COL_KS, row(480, 120, 1)], widgets: [20, 'fixed'] },
  { key: 'i30', id: 69, type: 'PrimitiveInt', pos: [COL_KS, row(480, 120, 2)], widgets: [30, 'fixed'] },
  { key: 'i40', id: 70, type: 'PrimitiveInt', pos: [COL_KS, row(480, 120, 3)], widgets: [40, 'fixed'] },
  { key: 'i50', id: 71, type: 'PrimitiveInt', pos: [COL_KS, row(480, 120, 4)], widgets: [50, 'fixed'] },
  { key: 'clSteps', id: 72, type: 'CreateList', pos: [COL_DEC - 10, 1120] },
];
/** 练习里 L2_label 上新加的：绘制文字覆盖 第一支，再粘两支（K采样器 → VAE解码 → 绘制文字覆盖），批量图像、图像表格 */
export const LABEL_NEW = [
  { key: 'ov1', id: 44, type: 'TextOverlay', pos: [COL_OV, 110], widgets: ['cfg 3', 5, '#ffffff', 'top', 'left', true] },
  { key: 'ks2', id: 45, type: 'KSampler', pos: [COL_KS, 390], widgets: [42, 'fixed', 30, 4, 'euler', 'simple', 1] },
  { key: 'dec2', id: 46, type: 'VAEDecode', pos: [COL_DEC, 440] },
  { key: 'ov2', id: 47, type: 'TextOverlay', pos: [COL_OV, 440], widgets: ['cfg 3.5', 5, '#ffffff', 'top', 'left', true] },
  { key: 'ks3', id: 48, type: 'KSampler', pos: [COL_KS, 720], widgets: [42, 'fixed', 30, 4, 'euler', 'simple', 1] },
  { key: 'dec3', id: 49, type: 'VAEDecode', pos: [COL_DEC, 770] },
  { key: 'ov3', id: 50, type: 'TextOverlay', pos: [COL_OV, 770], widgets: ['cfg 4', 5, '#ffffff', 'top', 'left', true] },
  { key: 'batch', id: 51, type: 'BatchImagesNode', pos: [COL_GRID, 440] },
  { key: 'grid', id: 52, type: 'ImageGrid', pos: [COL_GRID + 300, 440], widgets: [3, 512, 512, 4] },
];
const ID = (specs) => Object.fromEntries(specs.map((s) => [s.key, s.id]));
export const L2_ID = ID(L2_NEW);
export const LABEL_ID = ID(LABEL_NEW);

// ---- 节点在前端格式里的样子（2026-12-01 从运行中的前端 1.59.6 序列化抄来的，见 comfyui 技能 §6 第 26 条）----
/** 控件行变成的输入口（没连线时显示控件）：带 widget 字段 */
const wi = (name, type, label, widget) => ({ localized_name: label, name, type, widget: { name: widget } });
const slot = (name, type, label, extra = {}) => ({ localized_name: label, name, type, ...extra });
/** 自动多出口的节点（创建列表 / 批量图像）：第 2 个起带 shape: 7 */
const autogrow = (prefix, label, type, n) => Array.from({ length: n }, (_, k) => ({ localized_name: label + k, name: `${prefix}${k}`, ...(k > 1 ? { shape: 7 } : {}), type, link: null }));
const l1NodeDef = (type) => L1_LEARNER.nodes.find((x) => x.type === type);

/** 新节点的 inputs / outputs（连线字段都先空着，syncLinks 再按 links 数组填）。n：{ type, widgets, inputs?: 口数, advanced? } */
function nodeBody(n) {
  switch (n.type) {
    case 'PrimitiveFloat': return { size: [270, 58], inputs: [wi('value', 'FLOAT', '值', 'value')], outputs: [slot('FLOAT', 'FLOAT', '浮点', { links: [] })], widgets_values: n.widgets };
    case 'PrimitiveString': return { size: [270, 58], inputs: [wi('value', 'STRING', '值', 'value')], outputs: [slot('STRING', 'STRING', '字符串', { links: [] })], widgets_values: n.widgets };
    case 'PrimitiveInt': return { size: [270, 82], inputs: [wi('value', 'INT', '数值', 'value')], outputs: [slot('INT', 'INT', '整数', { links: [] })], widgets_values: n.widgets };
    case 'CreateList': return { size: [140, 46], inputs: autogrow('inputs.input', 'input', '*', n.inputs ?? 2), outputs: [slot('list', '*', '列表', { shape: 6, links: [] })] };
    case 'BatchImagesNode': return { size: [140, 46], inputs: autogrow('images.image', 'image', 'IMAGE', n.inputs ?? 2), outputs: [slot('IMAGE', 'IMAGE', '图像', { links: [] })] };
    case 'ImageGrid': return {
      size: [270, 130], showAdvanced: !!n.advanced,
      inputs: [slot('images', 'IMAGE', '图像'), wi('columns', 'INT', '列数', 'columns'), wi('cell_width', 'INT', '单元格宽度', 'cell_width'), wi('cell_height', 'INT', '单元格高度', 'cell_height'), wi('padding', 'INT', '间距', 'padding')],
      outputs: [slot('images', 'IMAGE', '图像', { links: [] })], widgets_values: n.widgets,
    };
    case 'TextOverlay': return {
      size: [400, 208],
      inputs: [slot('images', 'IMAGE', '图像'), wi('text', 'STRING', '文字', 'text'), wi('font_size', 'FLOAT', '字体大小', 'font_size'), wi('color', 'COLOR', '颜色', 'color'), wi('position', 'COMBO', '位置', 'position'), wi('align', 'COMBO', '对齐', 'align'), wi('outline', 'BOOLEAN', '描边', 'outline')],
      outputs: [slot('images', 'IMAGE', '图像', { links: [] })], widgets_values: n.widgets,
    };
    case 'KSampler': case 'VAEDecode': {
      const src = l1NodeDef(n.type);
      return { size: [...src.size], inputs: src.inputs.map((i) => ({ ...i, link: null })), outputs: src.outputs.map((o) => ({ ...o, links: [] })), widgets_values: n.widgets };
    }
    default: throw new Error(`l2-stage：不认识的节点类型 ${n.type}`);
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
    if (!a || !b) throw new Error(`l2-stage：连线 ${id} 的两头不在图里（${o} → ${t}）`);
    (a.outputs[os].links ||= []).push(id);
    b.inputs[ts].link = id;
  }
}
const setWidget = (n, k, v) => { n.widgets_values = [...n.widgets_values]; n.widgets_values[k] = v; };
/** 创建列表 / 批量图像 接到第 connected 个口之后有几个口：刚加上 2 个；接满才多一个，最多 10 个（2026-12-01 实测，程序化连接和真实拖动一样；
 *  拔掉一个口不会收回去） */
export const listSlots = (connected) => Math.min(10, Math.max(2, connected + 1));

/** 课文第 step 步做完之后 L2 的样子。saveShift：保存图像 往右拖开的距离（默认第 20 步起挪 SAVE_SHIFT） */
export function l2Stage(step = 96, { saveShift = null } = {}) {
  const wf = structuredClone(L1_LEARNER);
  const s = step;
  const add = (spec, extra) => { const n = newNode(spec, extra); wf.nodes.push(n); return n; };
  const link = (id, o, os, t, ts, type) => { if (wf.links.some((l) => l[0] === id)) throw new Error(`l2-stage：连线 id ${id} 重复`); wf.links.push([id, o, os, t, ts, type]); };
  const drop = (id) => { wf.links = wf.links.filter((l) => l[0] !== id); };
  const node = (id) => wf.nodes.find((n) => n.id === id);
  // ---- 从 L1 到 L2（第 2–4 步）：另存、前缀 ----
  if (s >= 2) setWidget(node(33), 0, 'Anima/L2');
  const shift = saveShift == null ? (s >= 20 ? SAVE_SHIFT : 0) : saveShift;
  if (shift) node(33).pos[0] = +(node(33).pos[0] + shift).toFixed(2);
  // ---- cfg 一维扫描（第 5–24 步）----
  const floats = L2_NEW.slice(0, 6);
  for (const f of floats.slice(0, s >= 5 ? Math.min(6, s - 4) : 0)) add(f);
  if (s >= 11) add(L2_NEW[6], { inputs: listSlots(s >= 12 ? Math.min(6, s - 11) : 0) });
  floats.slice(0, s >= 12 ? Math.min(6, s - 11) : 0).forEach((f, k) => link(25 + k, f.id, 0, L2_ID.clCfg, k, 'FLOAT'));
  if (s >= 18) drop(21);
  if (s >= 19 && s < 52) link(31, L2_ID.clCfg, 0, 31, 6, '*'); // 第 52 步拔掉，之后 cfg 固定 4（L1 带来的值）
  if (s >= 20) {
    add(L2_NEW[7], { advanced: s >= 21, widgets: [s >= 22 ? (s >= 29 && s < 68 ? 4 : 3) : 4, s >= 22 ? 512 : 256, s >= 22 ? 512 : 256, 4] });
    if (s >= 23) link(32, 32, 0, L2_ID.grid, 0, 'IMAGE');
    if (s >= 24) { drop(9); link(33, L2_ID.grid, 0, 33, 0, 'IMAGE'); }
  }
  // ---- cfg × 种子（第 28–29 步）----
  if (s >= 28 && s < 68) setWidget(node(30), 2, 4);
  // ---- 给网格标上参数值（第 33–51 步）----
  const strs = L2_NEW.slice(9, 15); // 六个标签 字符串
  if (s >= 33) add(L2_NEW[8]);
  if (s >= 34) link(34, 32, 0, L2_ID.ov, 0, 'IMAGE');
  if (s >= 35) { drop(32); link(35, L2_ID.ov, 0, L2_ID.grid, 0, 'IMAGE'); }
  for (const st of strs.slice(0, s >= 36 ? Math.min(6, s - 35) : 0)) add(st);
  if (s >= 42) add(L2_NEW[15], { inputs: listSlots(s >= 43 ? Math.min(6, s - 42) : 0) });
  strs.slice(0, s >= 43 ? Math.min(6, s - 42) : 0).forEach((st, k) => link(36 + k, st.id, 0, L2_ID.clLabel, k, 'STRING'));
  // 「文字」接谁：第 49–66 步标签列表，第 67–83 步采样器列表（第 67 步顶掉标签列表那条），第 84–92 步又是标签列表（第 84 步接回来），第 93 步起采样器列表
  if ((s >= 49 && s < 67) || (s >= 85 && s < 93)) link(42, L2_ID.clLabel, 0, L2_ID.ov, 1, '*');
  // ---- 扫采样器（第 53–70 步）----
  const smps = L2_NEW.slice(16, 22); // 六个采样器 字符串
  for (const p of smps.slice(0, s >= 53 ? Math.min(6, s - 52) : 0)) add(p);
  if (s >= 59) add(L2_NEW[22], { inputs: listSlots(s >= 60 ? Math.min(6, s - 59) : 0) });
  smps.slice(0, s >= 60 ? Math.min(6, s - 59) : 0).forEach((p, k) => link(43 + k, p.id, 0, L2_ID.clSmp, k, 'STRING'));
  // 采样器列表接到 采样器名称 上是第 66–83 步；第 84 步拔掉（扫 steps 前先拔，不然它和 steps 列表按项配对、一次跑出六张），之后 sampler_name 一直是字面值 euler
  if (s >= 66 && s < 84) link(49, L2_ID.clSmp, 0, 31, 7, '*');
  if ((s >= 67 && s < 85) || s >= 93) link(50, L2_ID.clSmp, 0, L2_ID.ov, 1, '*');
  // ---- 练习：steps（第 72–88 步）、调度器（第 89–95 步）----
  const ints = L2_NEW.slice(23, 28); // 五个 整数
  for (const i of ints.slice(0, s >= 72 ? Math.min(5, s - 71) : 0)) add(i);
  if (s >= 77) add(L2_NEW[28], { inputs: listSlots(s >= 78 ? Math.min(5, s - 77) : 0) });
  ints.slice(0, s >= 78 ? Math.min(5, s - 77) : 0).forEach((i, k) => link(51 + k, i.id, 0, L2_ID.clSteps, k, 'INT'));
  if (s >= 83 && s < 90) { drop(18); link(56, L2_ID.clSteps, 0, 31, 5, '*'); } // 第 90 步拔掉，之后 steps 固定 30（L1 带来的值）
  if (s >= 86) ['steps 10', 'steps 20', 'steps 30', 'steps 40', 'steps 50'].forEach((v, k) => setWidget(node(strs[k].id), 0, v));
  if (s >= 87) drop(41);
  if (s >= 91) ['simple', 'sgm_uniform', 'karras', 'beta', 'ddim_uniform', 'normal'].forEach((v, k) => setWidget(node(smps[k].id), 0, v));
  if (s >= 92) link(57, L2_ID.clSmp, 0, 31, 8, '*');
  return finish(wf);
}

/** 练习里 L2_label 在第 step 步做完之后的样子（第 97 步起）。第 99 步先把 保存图像 往右拖开（课文里一句带过），再在 VAE解码 右边加 绘制文字覆盖 */
export function l2LabelStage(step = 116) {
  const wf = structuredClone(L1_LEARNER);
  const s = step;
  const add = (spec, extra) => { const n = newNode(spec, extra); wf.nodes.push(n); return n; };
  const link = (id, o, os, t, ts, type) => { if (wf.links.some((l) => l[0] === id)) throw new Error(`l2-stage：连线 id ${id} 重复`); wf.links.push([id, o, os, t, ts, type]); };
  const drop = (id) => { wf.links = wf.links.filter((l) => l[0] !== id); };
  const node = (id) => wf.nodes.find((n) => n.id === id);
  if (s >= 98) setWidget(node(33), 0, 'Anima/L2_label');
  if (s >= 99) { node(33).pos[0] = +(node(33).pos[0] + SAVE_SHIFT).toFixed(2); add(LABEL_NEW[0]); }
  if (s >= 100) link(25, 32, 0, LABEL_ID.ov1, 0, 'IMAGE');
  if (s >= 101) { drop(9); link(26, LABEL_ID.ov1, 0, 33, 0, 'IMAGE'); }
  // 第 103 / 104 步：Ctrl+Shift+V 粘出第二、第三支，保留连到外部输出的线（模型、正面、负面、Latent、步数、cfg；VAE解码 的 vae 也是），
  // 选区内部的线（K采样器 → VAE解码 → 绘制文字覆盖）也一起粘出来；连到选区外面的（绘制文字覆盖 → 保存图像）不带
  const branch = (ksId, decId, ovId, base) => {
    for (const [o, os, ts, type] of [[36, 0, 0, 'MODEL'], [20, 0, 1, 'CONDITIONING'], [21, 0, 2, 'CONDITIONING'], [30, 0, 3, 'LATENT'], [41, 0, 5, 'INT'], [42, 0, 6, 'FLOAT']]) link(base++, o, os, ksId, ts, type);
    link(base++, ksId, 0, decId, 0, 'LATENT');
    link(base++, 12, 0, decId, 1, 'VAE');
    link(base++, decId, 0, ovId, 0, 'IMAGE');
  };
  if (s >= 103) { for (const spec of LABEL_NEW.slice(1, 4)) add(spec); branch(LABEL_ID.ks2, LABEL_ID.dec2, LABEL_ID.ov2, 27); }
  if (s >= 104) { for (const spec of LABEL_NEW.slice(4, 7)) add(spec); branch(LABEL_ID.ks3, LABEL_ID.dec3, LABEL_ID.ov3, 36); }
  if (s >= 105) { drop(32); setWidget(node(LABEL_ID.ks2), 3, 3.5); }
  if (s >= 106) { drop(41); setWidget(node(LABEL_ID.ks3), 3, 4); }
  if (s >= 107) { drop(21); setWidget(node(31), 3, 3); }
  // 第 108–111 步：批量图像 把三支并成一批（接满才多一个口）
  if (s >= 108) add(LABEL_NEW[7], { inputs: Math.min(50, Math.max(2, s >= 109 ? Math.min(3, s - 108) + 1 : 0)) });
  if (s >= 109) link(45, LABEL_ID.ov1, 0, LABEL_ID.batch, 0, 'IMAGE');
  if (s >= 110) link(46, LABEL_ID.ov2, 0, LABEL_ID.batch, 1, 'IMAGE');
  if (s >= 111) link(47, LABEL_ID.ov3, 0, LABEL_ID.batch, 2, 'IMAGE');
  if (s >= 112) add(LABEL_NEW[8], { advanced: true });
  if (s >= 113) link(48, LABEL_ID.batch, 0, LABEL_ID.grid, 0, 'IMAGE');
  if (s >= 114) { drop(26); link(49, LABEL_ID.grid, 0, 33, 0, 'IMAGE'); }
  return finish(wf);
}

function finish(wf) {
  syncLinks(wf);
  wf.nodes.forEach((n, i) => { n.order = i; });
  wf.last_node_id = Math.max(...wf.nodes.map((n) => n.id));
  wf.last_link_id = wf.links.length ? Math.max(...wf.links.map((l) => l[0])) : 0;
  return wf;
}
