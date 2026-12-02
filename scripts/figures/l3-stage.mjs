#!/usr/bin/env node
/**
 * 03-01（L3 图生图）各步的工作流状态（前端格式），给 screenshots.mjs 的 l3-* 步骤图摆画面用；票 17 冷跑要对照时也能拿。
 *
 * 起点和学习者那份 L1 同 l2-stage.mjs 的 L1_LEARNER（票 11 第 5 轮存下的 L1-built-r5.json 的精简副本）：19 个节点、布尔值关、1:1、30 / 4、LoRA 1.0。
 * 节点 id：L1 的 10–43 照学习者那份；03-01 在 L3 上新加的从 44 起，连线 id 从 25 起。
 *
 *   l3Stage(step)        课文第 step 步做完之后 L3 的样子（默认 79：写完今日基线，也就是学习者 Ctrl+S 存下的 L3）
 *
 * 新加的节点，照加进来的顺序：
 *   44 加载图像        45 缩放图像（像素）    46 VAE编码
 *   47–51 五个 浮点数（0.2 / 0.3 / 0.5 / 0.7 / 1.0；细扫改成 0.3 / 0.4 / 0.5 / 0.6 / 0.7。浮点数 的步长是 0.1，界面只认一位小数：输 0.35 回车会变成 0.4，
 *        2026-12-02 实测，所以 15 写的 0.35 / 0.45 按界面改成 0.3 / 0.6、0.7）
 *   52 创建列表        53 图像表格            54 第二个 UNet加载器（Aesthetic）
 *   55 第二个 K采样器  56 Positive E          57 Negative E
 *
 * 位置是拍步骤图时定的（票面：以不挡线为准），课文里的方位词照这里写：
 *   - 图生图那一串在 空Latent图像 下面一行：加载图像 正下方（x 0），缩放图像（像素） 在它右边（x 300），VAE编码 再右边（x 600，右缘 825，不到 布尔值 那列的 843）
 *   - 五个 浮点数 在 布尔值 正下方一列（x 同 布尔值，从 y 975 起每 98 一个），创建列表 在它们右边（三个切换 那一列的下面，x 1230）
 *   - 第 29 步先把 保存图像 往右拖开（SAVE_SHIFT），图像表格 放进 VAE解码 和 保存图像 之间
 *   - 第二个 UNet加载器 在管模型的 切换（36）正下方（x 同 切换，y 130；切换 节点在 Nodes 2.0 里实高约 100，它的 模型 输出在右边，连回「为假时」的线往回绕一圈）
 *   - 第二个 K采样器 在 K采样器（31）正下方（y 390）；Positive E 在下面 K采样器 的下方（y 720），Negative E 在 Positive E 正下方（y 980）
 */

import { L1_LEARNER } from './l2-stage.mjs';

/** 第 29 步把 保存图像 往右拖开的距离（同 02-01：VAE解码 右缘到 保存图像 左缘空出 1160，放得下 图像表格 270 宽） */
export const SAVE_SHIFT = 1100;
const row = (y, pitch, k) => +(y + pitch * k).toFixed(2);
/** L3 新加的节点。pos 是图坐标（和 L1 那份同一个坐标系）；widgets 是 widgets_values */
export const L3_NEW = [
  { key: 'load', id: 44, type: 'LoadImage', pos: [0, 660], widgets: ['L0_00001_.png', 'image'] },
  { key: 'scale', id: 45, type: 'ImageScaleToTotalPixels', pos: [300, 660], widgets: ['nearest-exact', 1, 1] },
  { key: 'enc', id: 46, type: 'VAEEncode', pos: [600, 660] },
  { key: 'f02', id: 47, type: 'PrimitiveFloat', pos: [843.01, 975], widgets: [0.2] },
  { key: 'f03', id: 48, type: 'PrimitiveFloat', pos: [843.01, row(975, 98, 1)], widgets: [0.3] },
  { key: 'f05', id: 49, type: 'PrimitiveFloat', pos: [843.01, row(975, 98, 2)], widgets: [0.5] },
  { key: 'f07', id: 50, type: 'PrimitiveFloat', pos: [843.01, row(975, 98, 3)], widgets: [0.7] },
  { key: 'f10', id: 51, type: 'PrimitiveFloat', pos: [843.01, row(975, 98, 4)], widgets: [1] },
  { key: 'list', id: 52, type: 'CreateList', pos: [1230.3, 1130] }, // 离 浮点数 那列留 117，放得下左侧的编号
  { key: 'grid', id: 53, type: 'ImageGrid', pos: [2659, 110], widgets: [3, 512, 512, 4] },
  { key: 'unet2', id: 54, type: 'UNETLoader', pos: [1148.3, 130], widgets: ['anima-aesthetic-v1.1.safetensors', 'default'] },
  { key: 'ks2', id: 55, type: 'KSampler', pos: [1529.57, 390], widgets: [0, 'randomize', 20, 8, 'euler', 'simple', 1] },
  { key: 'posE', id: 56, type: 'CLIPTextEncode', pos: [1529.57, 720], title: 'Positive E', widgets: [''] },
  { key: 'negE', id: 57, type: 'CLIPTextEncode', pos: [1529.57, 980], title: 'Negative E', widgets: [''] },
];
export const L3_ID = Object.fromEntries(L3_NEW.map((s) => [s.key, s.id]));
export const FLOATS_L3 = [47, 48, 49, 50, 51];

/** 课文里的几句提示词（和 03-01 的代码块一字不差，写成一行） */
export const TPL_A = 'masterpiece, best quality, score_7, newest, highres, safe, 1girl, solo, long black hair, amber eyes, white sailor dress, hair ribbon, standing, looking at viewer, gentle smile, upper body, outdoors, cherry blossoms, wind, sunlight, depth of field';
export const NEG_OFFICIAL = 'worst quality, low quality, score_1, score_2, score_3, blurry, jpeg artifacts, sepia';
export const TPL_E = 'masterpiece, best quality, safe, detailed background, 1girl, solo, long black hair, amber eyes, white sailor dress, hair ribbon, standing, looking at viewer, gentle smile, upper body, outdoors, cherry blossoms, wind, sunlight, depth of field, scenery';
export const NEG_E = 'worst quality, low quality, blurry, jpeg artifacts, chromatic aberration';

// ---- 节点在前端格式里的样子（2026-12-02 从运行中的前端 1.59.15 序列化抄来的；控件行的中文名照界面原文）----
const wi = (name, type, label, widget) => ({ localized_name: label, name, type, widget: { name: widget }, link: null });
const slot = (name, type, label, extra = {}) => ({ localized_name: label, name, type, ...extra });
const autogrow = (prefix, label, type, n) => Array.from({ length: n }, (_, k) => ({ localized_name: label + k, name: `${prefix}${k}`, ...(k > 1 ? { shape: 7 } : {}), type, link: null }));
const l1NodeDef = (type) => L1_LEARNER.nodes.find((x) => x.type === type);

/** 新节点的 inputs / outputs / widgets_values（连线字段都先空着，syncLinks 再按 links 数组填）。n：{ type, widgets, inputs?: 口数, advanced?, title? } */
function nodeBody(n) {
  switch (n.type) {
    case 'LoadImage': return { size: [270, 102], inputs: [], outputs: [slot('IMAGE', 'IMAGE', '图像', { slot_index: 0, links: [] }), slot('MASK', 'MASK', '遮罩', { links: [] })], widgets_values: n.widgets };
    case 'ImageScaleToTotalPixels': return { size: [270, 106], showAdvanced: !!n.advanced, inputs: [slot('image', 'IMAGE', '图像'), wi('upscale_method', 'COMBO', '缩放算法', 'upscale_method'), wi('megapixels', 'FLOAT', '像素数量', 'megapixels'), wi('resolution_steps', 'INT', '分辨率步数', 'resolution_steps')], outputs: [slot('IMAGE', 'IMAGE', '图像', { links: [] })], widgets_values: n.widgets };
    case 'VAEEncode': return { size: [140, 46], inputs: [slot('pixels', 'IMAGE', '像素'), slot('vae', 'VAE', 'vae')], outputs: [slot('LATENT', 'LATENT', 'Latent', { links: [] })] };
    case 'PrimitiveFloat': return { size: [270, 58], inputs: [wi('value', 'FLOAT', '值', 'value')], outputs: [slot('FLOAT', 'FLOAT', '浮点', { links: [] })], widgets_values: n.widgets };
    case 'CreateList': return { size: [140, 46], inputs: autogrow('inputs.input', 'input', '*', n.inputs ?? 2), outputs: [slot('list', '*', '列表', { shape: 6, links: [] })] };
    case 'ImageGrid': return {
      size: [270, 130], showAdvanced: !!n.advanced,
      inputs: [slot('images', 'IMAGE', '图像'), wi('columns', 'INT', '列数', 'columns'), wi('cell_width', 'INT', '单元格宽度', 'cell_width'), wi('cell_height', 'INT', '单元格高度', 'cell_height'), wi('padding', 'INT', '间距', 'padding')],
      outputs: [slot('images', 'IMAGE', '图像', { links: [] })], widgets_values: n.widgets,
    };
    case 'UNETLoader': { const src = l1NodeDef('UNETLoader'); return { size: [...src.size], inputs: src.inputs.map((i) => ({ ...i, link: null })), outputs: src.outputs.map((o) => ({ ...o, links: [] })), widgets_values: n.widgets }; }
    case 'KSampler': { const src = l1NodeDef('KSampler'); return { size: [...src.size], inputs: src.inputs.map((i) => ({ ...i, link: null })), outputs: src.outputs.map((o) => ({ ...o, links: [] })), widgets_values: n.widgets }; }
    case 'CLIPTextEncode': { const src = l1NodeDef('CLIPTextEncode'); return { size: [...src.size], title: n.title, inputs: src.inputs.map((i) => ({ ...i, link: null })), outputs: src.outputs.map((o) => ({ ...o, links: [] })), widgets_values: n.widgets }; }
    default: throw new Error(`l3-stage：不认识的节点类型 ${n.type}`);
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
    if (!a || !b) throw new Error(`l3-stage：连线 ${id} 的两头不在图里（${o} → ${t}）`);
    (a.outputs[os].links ||= []).push(id);
    b.inputs[ts].link = id;
  }
}
const setWidget = (n, k, v) => { n.widgets_values = [...n.widgets_values]; n.widgets_values[k] = v; };
/** 创建列表 接到第 connected 个口之后有几个口：刚加上 2 个；接满才多一个，最多 10 个（comfyui 技能 §6 第 27 条） */
const listSlots = (connected) => Math.min(10, Math.max(2, connected + 1));
/** 第二个 K采样器 刚加上时的默认值（1.59.15：种子 0「随机值」、步数 20、cfg 8、euler、调度器 simple） */
const KS2_ADDED = [0, 'randomize', 20, 8, 'euler', 'simple', 1];
/** 第 66 步填好的值 */
const KS2_FINAL = [42, 'fixed', 30, 4, 'euler', 'simple', 0.4];
/** 细扫的五个值（第 37–40 步，第三个本来就是 0.5）：依次改第 1、2、4、5 个 */
const FINE = [[0, 0.3], [1, 0.4], [3, 0.6], [4, 0.7]];

/** 课文第 step 步做完之后 L3 的样子 */
export function l3Stage(step = 79) {
  const wf = structuredClone(L1_LEARNER);
  const s = step;
  const add = (spec, extra) => { const n = newNode(spec, extra); wf.nodes.push(n); return n; };
  const link = (id, o, os, t, ts, type) => { if (wf.links.some((l) => l[0] === id)) throw new Error(`l3-stage：连线 id ${id} 重复`); wf.links.push([id, o, os, t, ts, type]); };
  const drop = (id) => { wf.links = wf.links.filter((l) => l[0] !== id); };
  const node = (id) => wf.nodes.find((n) => n.id === id);
  const by = (key) => L3_NEW.find((n) => n.key === key);
  // ---- 从 L1 到 L3（第 2 步）：另存、前缀 ----
  if (s >= 2) setWidget(node(33), 0, 'Anima/L3');
  // ---- 接上图生图（第 5–15 步）----
  if (s >= 5) add(by('load'));
  if (s >= 8) add(by('scale'), { advanced: s >= 9, widgets: s >= 10 ? ['lanczos', 1, 16] : ['nearest-exact', 1, 1] });
  if (s >= 11) add(by('enc'));
  if (s >= 12) link(25, 44, 0, 45, 0, 'IMAGE');
  if (s >= 13) link(26, 45, 0, 46, 0, 'IMAGE');
  if (s >= 14) link(27, 12, 0, 46, 1, 'VAE');
  if (s >= 15 && s < 44) { drop(6); link(28, 46, 0, 31, 3, 'LATENT'); } // 第 15 步顶掉 空Latent图像 那条；第 44 步 空Latent图像 又顶回来（就是 L1 的第 6 条）
  // ---- denoise 五档（第 17–32 步）----
  const floats = FLOATS_L3.map((id) => L3_NEW.find((n) => n.id === id));
  for (const f of floats.slice(0, s >= 17 ? Math.min(5, s - 16) : 0)) add(f);
  for (const [k, v] of FINE.slice(0, Math.max(0, s - 36))) setWidget(node(floats[k].id), 0, v);
  if (s >= 22) add(by('list'), { inputs: listSlots(s >= 23 ? Math.min(5, s - 22) : 0) });
  floats.slice(0, s >= 23 ? Math.min(5, s - 22) : 0).forEach((f, k) => link(29 + k, f.id, 0, 52, k, 'FLOAT'));
  if (s >= 28 && s < 47) link(34, 52, 0, 31, 9, '*'); // 第 47 步拔掉，之后 降噪 是字面值 1
  if (s >= 29) {
    node(33).pos[0] = +(node(33).pos[0] + SAVE_SHIFT).toFixed(2);
    add(by('grid'), { advanced: s >= 30, widgets: s >= 30 ? [3, 512, 512, 4] : [4, 256, 256, 4] });
    if (s >= 31) link(35, 32, 0, 53, 0, 'IMAGE');
    if (s >= 32 && s < 45) { drop(9); link(36, 53, 0, 33, 0, 'IMAGE'); } // 第 32 步顶掉 VAE解码 直连；第 45 步 VAE解码 又顶回来（就是 L1 的第 9 条）
  }
  // ---- 细扫（第 36 步种子 11，第 46 步改回 42）----
  if (s >= 36 && s < 46) setWidget(node(31), 0, 11);
  // ---- 种子迁移（第 44–59 步）：第 44 / 45 步顶回来的是 L1 原来的两条线（6、9），上面已经按步号留回去了 ----
  if (s >= 48) add(by('unet2'));
  if (s >= 49) { drop(12); link(39, 54, 0, 36, 0, 'MODEL'); } // 顶掉 Base 直连「为假时」的那条
  if (s >= 50 && s < 54) setWidget(node(43), 0, true);
  if (s >= 55) setWidget(node(20), 0, TPL_E);
  if (s >= 56) setWidget(node(21), 0, NEG_E);
  // ---- 潜空间精修（第 60–75 步）----
  if (s >= 60) setWidget(node(43), 0, true);
  if (s >= 61) setWidget(node(20), 0, TPL_A);
  if (s >= 62) setWidget(node(21), 0, NEG_OFFICIAL);
  if (s >= 63) add(by('ks2'), { widgets: s >= 66 ? KS2_FINAL : KS2_ADDED });
  if (s >= 64) link(40, 31, 0, 55, 3, 'LATENT');
  if (s >= 65) link(41, 54, 0, 55, 0, 'MODEL');
  if (s >= 67) add(by('posE'), { widgets: [s >= 68 ? TPL_E : ''] });
  if (s >= 69) add(by('negE'), { widgets: [s >= 70 ? NEG_E : ''] });
  if (s >= 71) link(42, 11, 0, 56, 0, 'CLIP');
  if (s >= 72) link(43, 11, 0, 57, 0, 'CLIP');
  if (s >= 73) link(44, 56, 0, 55, 1, 'CONDITIONING');
  if (s >= 74) link(45, 57, 0, 55, 2, 'CONDITIONING');
  if (s >= 75) { drop(7); link(46, 55, 0, 32, 0, 'LATENT'); } // 顶掉上面 K采样器 那条
  // ---- 细扫的五个值在第 40 步之后一直留着（课文没让改回去）----
  syncLinks(wf);
  wf.nodes.forEach((n, i) => { n.order = i; });
  wf.last_node_id = Math.max(...wf.nodes.map((n) => n.id));
  wf.last_link_id = wf.links.length ? Math.max(...wf.links.map((l) => l[0])) : 0;
  return wf;
}
