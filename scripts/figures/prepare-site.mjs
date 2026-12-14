#!/usr/bin/env node
/**
 * 把 figures-out/ 里 ComfyUI 直出的 PNG 转成站内用的 WebP，并把 src 写进课程 frontmatter。
 *
 *   node scripts/figures/prepare-site.mjs            # 转换 + 写 frontmatter
 *   node scripts/figures/prepare-site.mjs --convert  # 只转换
 *   node scripts/figures/prepare-site.mjs --check    # 只列出缺哪些源文件
 *   node scripts/figures/prepare-site.mjs --dump-map  # 以 JSON 打印 MAP（embed_all.py 用）
 *
 * 原图（内嵌工作流的 PNG）不进仓库，按 docs/学习网站方案.md §7 放 GitHub Releases。
 * 图的生成见 scripts/figures/figures.py；对照关系见下面的 MAP。
 */
import { readdirSync, readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const OUT = join(ROOT, 'figures-out');
const DEST = join(ROOT, 'src', 'assets', 'figures');
const LESSONS = join(ROOT, 'src', 'content', 'lessons');

/** 图 id → { dir, pattern, lesson, edge? } 。pattern 匹配 figures-out/<dir>/ 下的文件名（取第一个）；edge 是站内副本的长边上限，默认 MAX_EDGE。 */
const MAP = {
  'setup-first': { lesson: '00-01-setup', dir: 'setup-first', pattern: /^setup-first_.*\.png$/ },

  // ---- 界面截图（scripts/figures/screenshots.mjs）。文字密集、压缩率极高，按原始 2 倍分辨率存，点开大图才读得出节点上的字
  'setup-ui': { lesson: '00-01-setup', dir: 'screens', pattern: /^setup-ui\.png$/, edge: 3200 },
  'setup-template': { lesson: '00-01-setup', dir: 'screens', pattern: /^setup-template\.png$/, edge: 3200 },
  'setup-missing': { lesson: '00-01-setup', dir: 'screens', pattern: /^setup-missing\.png$/, edge: 3200 },
  'l0-pipeline': { lesson: '01-01-l0-minimal', dir: 'screens', pattern: /^l0-pipeline\.png$/, edge: 3200 },
  'l1-wiring': { lesson: '01-02-l1-controllable', dir: 'screens', pattern: /^l1-wiring\.png$/, edge: 3200 },
  'review-subgraph': { lesson: '03-03-review-blueprint', dir: 'screens', pattern: /^review-subgraph\.png$/, edge: 3200 },
  'review-library': { lesson: '03-03-review-blueprint', dir: 'screens', pattern: /^review-library\.png$/, edge: 3200 },
  'l8-filenames': { lesson: '05-03-l8-compare-loop', dir: 'screens', pattern: /^l8-filenames\.png$/, edge: 3200 },
  // 01-01 的步骤图（screenshots.mjs 里的 l0-*：ComfyUI 界面近景 / 整幅画布、两张拼页、两张站点页面）：按 2 倍分辨率存
  ...Object.fromEntries([
    'l0-new-tab', 'l0-save-dialog', 'l0-tab-renamed', 'l0-search-empty', 'l0-search-unetloader', 'l0-node-follows-cursor',
    'l0-unet-placed', 'l0-unet-dropdown', 'l0-cliploader-values', 'l0-vaeloader-value', 'l0-canvas-loaders', 'l0-link-search',
    'l0-textencode-connected', 'l0-title-edit', 'l0-renamed-positive', 'l0-negative-added', 'l0-link-clip-negative', 'l0-canvas-encoded',
    'l0-emptylatent-values', 'l0-ksampler-added', 'l0-link-model', 'l0-link-positive', 'l0-link-negative', 'l0-link-latent',
    'l0-seed-42', 'l0-seed-fixed', 'l0-seed-fixed-done', 'l0-ksampler-values', 'l0-canvas-sampler', 'l0-vaedecode-added',
    'l0-link-ksampler-decode', 'l0-link-vae-decode', 'l0-saveimage-added', 'l0-link-decode-save', 'l0-filename-prefix', 'l0-positive-filled',
    'l0-prompt-breakdown', 'l0-negative-filled', 'l0-canvas-prompts', 'l0-running', 'l0-output-folder', 'l0-png-restored',
    'l0-seed-11', 'l0-seed-88', 'l0-seed-23', 'l0-prompt-b', 'l0-lab-log', 'l0-lab-log-rows', 'l0-canvas-final', 'l0-new-tab-l0',
  ].map((id) => [id, { lesson: '01-01-l0-minimal', dir: 'screens', pattern: new RegExp(`^${id}\\.png$`), edge: 3200 }])),

  // 00-01 的步骤图（screenshots.mjs 里的 setup-*：设置页、模板浏览、模板加载前后的画布、子图近景、运行中、拖 PNG 回画布；
  // 模型卡文件列表、模型目录树、输出目录列表三张是截图拼页 / 画的示意图）：按 2 倍分辨率存
  ...Object.fromEntries([
    'setup-settings-open', 'setup-settings-search', 'setup-settings-nodes2', 'setup-refreshed', 'setup-template-browser', 'setup-template-search',
    'setup-download-files', 'setup-model-dirs', 'setup-models-found', 'setup-prompt-example', 'setup-seed-menu', 'setup-seed-fixed',
    'setup-resolution', 'setup-running', 'setup-output-folder', 'setup-png-restored',
  ].map((id) => [id, { lesson: '00-01-setup', dir: 'screens', pattern: new RegExp(`^${id}\\.png$`), edge: 3200 }])),


  // 01-02 的步骤图（screenshots.mjs 里的 l1-*：官方模板与子图内部、侧栏「工作流」、标签页右键「另存为」、L1 各步的近景与整幅画布、
  // Turbo / Full / 2:3 / 强度 0.8 / 0.7 五张真出图、实验记录本两张）：按 2 倍分辨率存
  ...Object.fromEntries([
    'l1-template-loaded', 'l1-subgraph-inside', 'l1-subgraph-l0-nodes', 'l1-back-outer',
    'l1-close-dialog', 'l1-tab-closed', 'l1-open-l0', 'l1-save-as-menu',
    'l1-save-dialog-l0', 'l1-tab-l1', 'l1-filename-prefix', 'l1-select-sampler',
    'l1-canvas-room', 'l1-resolution-added', 'l1-resolution-multiple', 'l1-width-dragging',
    'l1-width-input', 'l1-height-input', 'l1-canvas-resolution', 'l1-lora-added',
    'l1-switch-added', 'l1-link-model-false', 'l1-link-model-lora', 'l1-link-lora-true',
    'l1-link-switch-model', 'l1-canvas-model-switch', 'l1-int-30', 'l1-int-8',
    'l1-float-4', 'l1-float-1', 'l1-switch-int-added', 'l1-switch-float-added',
    'l1-link-30-false', 'l1-link-8-true', 'l1-link-switch-steps', 'l1-link-4-false',
    'l1-link-1-true', 'l1-link-switch-cfg', 'l1-canvas-steps-cfg', 'l1-bool-added',
    'l1-link-bool-1', 'l1-link-bool-2', 'l1-link-bool-3', 'l1-canvas-all',
    'l1-turbo-on', 'l1-prompts-check', 'l1-running-turbo', 'l1-turbo-result',
    'l1-turbo-off', 'l1-running-full', 'l1-full-result', 'l1-subgraph-again',
    'l1-subgraph-settings', 'l1-turbo-on-practice', 'l1-ratio-2-3-result', 'l1-lora-08',
    'l1-lora-07', 'l1-lab-log', 'l1-lab-log-rows',
  ].map((id) => [id, { lesson: '01-02-l1-controllable', dir: 'screens', pattern: new RegExp(`^${id}\\.png$`), edge: 3200 }])),

  // 02-01 的步骤图（screenshots.mjs 里的 l2-*：侧栏「工作流」、标签页右键「另存为」、L2 各步的近景与整幅画布、真实拖动的拔线 / 接线 / 拖成输入口、
  // Ctrl 点选与粘分支、七张真出图的进度条、实验记录本五张）：按 2 倍分辨率存
  ...Object.fromEntries([
    'l2-open-l1',
    'l2-tab-l2',
    'l2-bool-off',
    'l2-filename-prefix',
    'l2-float-3',
    'l2-float-35',
    'l2-float-4',
    'l2-float-45',
    'l2-float-5',
    'l2-float-6',
    'l2-list-added',
    'l2-link-3-list',
    'l2-link-35-list',
    'l2-link-4-list',
    'l2-link-45-list',
    'l2-link-5-list',
    'l2-link-6-list',
    'l2-canvas-list',
    'l2-unplug-cfg',
    'l2-link-list-cfg',
    'l2-grid-added',
    'l2-grid-advanced',
    'l2-grid-params',
    'l2-link-decode-grid',
    'l2-link-grid-save',
    'l2-canvas-1d',
    'l2-running-1d',
    'l2-lab-log-cfg',
    'l2-batch-4',
    'l2-grid-cols-4',
    'l2-running-2d',
    'l2-lab-log-2d',
    'l2-overlay-added',
    'l2-link-decode-overlay',
    'l2-link-overlay-grid',
    'l2-str-3',
    'l2-str-35',
    'l2-str-4',
    'l2-str-45',
    'l2-str-5',
    'l2-str-6',
    'l2-list-label-added',
    'l2-link-label-3',
    'l2-link-label-35',
    'l2-link-label-4',
    'l2-link-label-45',
    'l2-link-label-5',
    'l2-link-label-6',
    'l2-link-list-text',
    'l2-canvas-label',
    'l2-running-label',
    'l2-unplug-cfg-list', 'l2-sampler-1',
    'l2-sampler-2',
    'l2-sampler-3',
    'l2-sampler-4',
    'l2-sampler-5',
    'l2-sampler-6',
    'l2-list-sampler-added',
    'l2-link-sampler-1',
    'l2-link-sampler-2',
    'l2-link-sampler-3',
    'l2-link-sampler-4',
    'l2-link-sampler-5',
    'l2-link-sampler-6',
    'l2-link-list-sampler',
    'l2-link-list-text-2',
    'l2-batch-1-cols-3',
    'l2-canvas-samplers',
    'l2-running-samplers',
    'l2-lab-log-samplers',
    'l2-int-10',
    'l2-int-20',
    'l2-int-30',
    'l2-int-40',
    'l2-int-50',
    'l2-list-steps-added',
    'l2-link-steps-1',
    'l2-link-steps-2',
    'l2-link-steps-3',
    'l2-link-steps-4',
    'l2-link-steps-5',
    'l2-link-list-steps', 'l2-link-label-text-back',
    'l2-labels-steps',
    'l2-unplug-label-6',
    'l2-canvas-steps',
    'l2-running-steps',
    'l2-unplug-sampler',
    'l2-str-schedulers',
    'l2-link-list-scheduler', 'l2-unplug-steps-list', 'l2-link-sampler-text-back',
    'l2-running-schedulers',
    'l2-lab-log-practice',
    'l2-tab-label',
    'l2-filename-label',
    'l2-label-overlay',
    'l2-label-link-decode',
    'l2-label-link-save',
    'l2-label-select',
    'l2-label-paste',
    'l2-label-cfg-2',
    'l2-label-paste-2',
    'l2-label-cfg-3',
    'l2-label-cfg-1',
    'l2-label-batch-added',
    'l2-label-link-batch-1',
    'l2-label-link-batch-2',
    'l2-label-link-batch-3',
    'l2-label-grid',
    'l2-label-link-grid',
    'l2-label-link-grid-save',
    'l2-canvas-branch',
    'l2-label-running',
    'l2-baseline',
  ].map((id) => [id, { lesson: '02-01-l2-sweeps', dir: 'screens', pattern: new RegExp(`^${id}\\.png$`), edge: 3200 }])),

  // 03-01 的步骤图（screenshots.mjs 里的 l3-*：侧栏「工作流」、标签页右键「另存为」、加载图像 的选图面板、图生图那一串、denoise 五档与细扫、种子迁移、潜空间精修的近景与整幅画布、
  // 真实拖动的拖成输入口 / 拔线 / 六处顶掉、输入目录文件列表（生成的）、五张真出图的进度条、实验记录本六张）：按 2 倍分辨率存
  ...Object.fromEntries([
    'l3-open-l1',
    'l3-tab-l3',
    'l3-bool-off',
    'l3-filename-prefix',
    'l3-input-folder',
    'l3-load-image-added',
    'l3-image-picker',
    'l3-load-image-picked',
    'l3-scale-added',
    'l3-scale-advanced',
    'l3-scale-params',
    'l3-vae-encode-added',
    'l3-link-image-scale',
    'l3-link-scale-encode',
    'l3-link-vae-encode',
    'l3-link-encode-ksampler',
    'l3-canvas-img2img',
    'l3-float-02',
    'l3-float-03',
    'l3-float-05',
    'l3-float-07',
    'l3-float-10',
    'l3-list-added',
    'l3-link-02-list',
    'l3-link-03-list',
    'l3-link-05-list',
    'l3-link-07-list',
    'l3-link-10-list',
    'l3-link-list-denoise',
    'l3-grid-added',
    'l3-grid-params',
    'l3-link-decode-grid',
    'l3-link-grid-save',
    'l3-canvas-sweep',
    'l3-running-sweep',
    'l3-lab-log-sweep',
    'l3-seed-11',
    'l3-fine-30',
    'l3-fine-40',
    'l3-fine-60',
    'l3-fine-70',
    'l3-running-fine',
    'l3-lab-log-fine',
    'l3-back-t2t-latent',
    'l3-back-t2t-save',
    'l3-seed-42',
    'l3-unplug-list',
    'l3-unet-aesthetic',
    'l3-link-aesthetic-switch',
    'l3-bool-on',
    'l3-settings-check',
    'l3-running-turbo',
    'l3-lab-log-turbo',
    'l3-bool-off-aesthetic',
    'l3-positive-e',
    'l3-negative-e',
    'l3-running-aesthetic',
    'l3-lab-log-aesthetic',
    'l3-canvas-seed-migrate',
    'l3-bool-on-refine',
    'l3-positive-a',
    'l3-negative-a',
    'l3-ksampler2-added',
    'l3-link-ks1-ks2',
    'l3-link-aesthetic-ks2',
    'l3-ksampler2-params',
    'l3-clip-positive-e',
    'l3-positive-e-text',
    'l3-clip-negative-e',
    'l3-negative-e-text',
    'l3-link-clip-positive-e',
    'l3-link-clip-negative-e',
    'l3-link-positive-e-ks2',
    'l3-link-negative-e-ks2',
    'l3-link-ks2-decode',
    'l3-canvas-refine',
    'l3-running-refine',
    'l3-lab-log-refine',
    'l3-baseline',
  ].map((id) => [id, { lesson: '03-01-l3-img2img', dir: 'screens', pattern: new RegExp(`^${id}\\.png$`), edge: 3200 }])),


  // 03-02 的步骤图（screenshots.mjs 里的 l3l-*：侧栏「工作流」、标签页右键「另存为」、两个 LoRA加载器 与 Ctrl+B 四张的近景、扫强度与练习各步的近景与整幅画布、
  // 真实拖动的顶掉 / 拖成输入口 / 拔线 / 接线、按住 Ctrl 点选与 Bypassed 的样子、七张真出图的进度条、loras 文件夹列表（生成的）、实验记录本五张）：按 2 倍分辨率存
  ...Object.fromEntries([
    'l3l-open-l3', 'l3l-tab-l3lora', 'l3l-bool-off', 'l3l-link-ks1-decode', 'l3l-filename-prefix', 'l3l-positive-both',
    'l3l-negative-e', 'l3l-settings-check', 'l3l-loras-folder', 'l3l-lora-style-added', 'l3l-lora-style-08', 'l3l-lora-char-added',
    'l3l-link-switch-lora1', 'l3l-link-lora1-lora2', 'l3l-link-lora2-ksampler', 'l3l-canvas-chain', 'l3l-select-two', 'l3l-bypassed-both',
    'l3l-running-none', 'l3l-result-none', 'l3l-bypassed-char', 'l3l-running-style', 'l3l-result-style', 'l3l-bypassed-both-2',
    'l3l-bypassed-style', 'l3l-running-char', 'l3l-result-char', 'l3l-restored-both', 'l3l-running-both', 'l3l-result-both',
    'l3l-lab-log-four', 'l3l-positive-style', 'l3l-float-06', 'l3l-float-08', 'l3l-float-10', 'l3l-list-strength',
    'l3l-link-06-list', 'l3l-link-08-list', 'l3l-link-10-list', 'l3l-link-list-strength', 'l3l-bypassed-char-2', 'l3l-link-grid-save',
    'l3l-canvas-sweep', 'l3l-running-sweep', 'l3l-strength-grid', 'l3l-lab-log-strength', 'l3l-bool-on', 'l3l-running-turbo-grid',
    'l3l-turbo-grid', 'l3l-lab-log-turbo', 'l3l-bool-off-2', 'l3l-unplug-strength', 'l3l-strength-final', 'l3l-restored-final',
    'l3l-g-float-1', 'l3l-g-float-2', 'l3l-g-float-3', 'l3l-g-float-4', 'l3l-g-list', 'l3l-g-link-1',
    'l3l-g-link-2', 'l3l-g-link-3', 'l3l-g-link-4', 'l3l-g-link-strength', 'l3l-c-float-1', 'l3l-c-float-2',
    'l3l-c-float-3', 'l3l-c-float-4', 'l3l-c-list', 'l3l-c-link-1', 'l3l-c-link-2', 'l3l-c-link-3',
    'l3l-c-link-4', 'l3l-c-link-strength', 'l3l-overlay-added', 'l3l-link-decode-overlay', 'l3l-link-overlay-grid', 'l3l-label-1',
    'l3l-label-2', 'l3l-label-3', 'l3l-label-4', 'l3l-label-list', 'l3l-label-link-1', 'l3l-label-link-2',
    'l3l-label-link-3', 'l3l-label-link-4', 'l3l-link-list-text', 'l3l-grid-cols-2', 'l3l-positive-back', 'l3l-canvas-grid',
    'l3l-running-grid', 'l3l-lab-log-grid', 'l3l-g-unplug', 'l3l-c-unplug', 'l3l-strength-restored', 'l3l-back-decode-save',
    'l3l-baseline'
  ].map((id) => [id, { lesson: '03-02-l3-lora', dir: 'screens', pattern: new RegExp(`^${id}\\.png$`), edge: 3200 }])),

  // 03-03 的步骤图（screenshots.mjs 里的 t2t-*：侧栏「工作流」、右键「另存为」、收面板 / 适应视图 / 拖画布的整幅、Ctrl+A / Shift 点选 / 收成子图 / 改名 / 「编辑子图组件」面板与五次提升、
  // Markdown Note 五张、发布对话框 / toast、「+」/ Ctrl+S、搜蓝图 / 加副本 / 分辨率选择器 / 保存图像、三条线、前缀、整幅、运行中两张、开关两张）：按 2 倍分辨率存
  ...Object.fromEntries([
    't2t-open-l1', 't2t-tab-l1subgraph', 't2t-sidebar-closed', 't2t-fit-view', 't2t-canvas-shifted', 't2t-select-all', 't2t-shift-resolution', 't2t-shift-save',
    't2t-converted', 't2t-canvas-converted', 't2t-rename-input', 't2t-renamed', 't2t-subgraph-toolbox', 't2t-promote-panel', 't2t-promote-unet', 't2t-promote-clip',
    't2t-promote-vae', 't2t-panel-scrolled', 't2t-promote-lora', 't2t-promote-value', 't2t-canvas-promoted', 't2t-search-note', 't2t-note-added', 't2t-note-editing',
    't2t-note-pasted', 't2t-note-rendered', 't2t-note-widened', 't2t-canvas-note', 't2t-note-baseline', 't2t-subgraph-selected', 't2t-publish-dialog', 't2t-publish-toast',
    't2t-new-tab', 't2t-tab-t2t', 't2t-search-blueprint', 't2t-instance-placed', 't2t-search-resolution', 't2t-resolution-placed', 't2t-resolution-multiple', 't2t-search-save',
    't2t-save-placed', 't2t-link-width', 't2t-link-height', 't2t-link-image', 't2t-filename-prefix', 't2t-canvas-new', 't2t-running', 't2t-switch-on', 't2t-running-turbo', 't2t-switch-off'
  ].map((id) => [id, { lesson: '03-03-review-blueprint', dir: 'screens', pattern: new RegExp(`^${id}\\.png$`), edge: 3200 }])),

  // 03-04 的步骤图（screenshots.mjs 里的 l4-*：侧栏「工作流」、右键「另存为」、进子图后的三张整幅、括号近景与五次拖灰点、滚轮放大、四次改名、副本六个口、整幅七张、
  // 搜索框 / 放置 / 连线 / 下拉 / 数字框 / 高级输入 / 前缀 / 参数的近景、运行中四张（队列浮层那张留着浮层）、三个 保存图像 并排、输出目录文件列表（生成的）、实验记录本三张、拔线 / 删节点）：
  // 按 2 倍分辨率存
  ...Object.fromEntries([
    'l4-open-t2t', 'l4-tab-l4', 'l4-switch-off', 'l4-subgraph-inside', 'l4-sidebar-closed-inside', 'l4-canvas-shifted-inside', 'l4-output-bracket', 'l4-link-latent-output', 'l4-link-model-output',
    'l4-link-positive-output', 'l4-link-negative-output', 'l4-link-vae-output', 'l4-bracket-zoomed', 'l4-rename-input', 'l4-rename-latent', 'l4-rename-model', 'l4-rename-positive', 'l4-rename-negative',
    'l4-node-outputs', 'l4-canvas-outputs', 'l4-zoomed-out', 'l4-search-upscale-loader', 'l4-upscale-loader-placed', 'l4-search-upscale-image', 'l4-upscale-image-placed', 'l4-link-upscale-model',
    'l4-link-image-upscale', 'l4-search-scale-pixels', 'l4-scale-placed', 'l4-link-upscale-scale', 'l4-scale-method', 'l4-scale-megapixels', 'l4-scale-advanced', 'l4-scale-steps', 'l4-search-save-a',
    'l4-save-a-placed', 'l4-link-scale-save', 'l4-prefix-a', 'l4-canvas-route-a', 'l4-running-a', 'l4-search-latent-upscale', 'l4-latent-upscale-placed', 'l4-link-latent-upscale', 'l4-latent-upscale-method',
    'l4-search-ksampler-b', 'l4-ksampler-b-placed', 'l4-link-upscale-ksampler-b', 'l4-link-model-b', 'l4-link-positive-b', 'l4-link-negative-b', 'l4-ksampler-b-params', 'l4-search-decode-b', 'l4-decode-b-placed',
    'l4-link-ksampler-decode-b', 'l4-link-vae-decode-b', 'l4-save-b-placed', 'l4-link-decode-save-b', 'l4-prefix-b', 'l4-canvas-route-b', 'l4-running-b', 'l4-search-encode', 'l4-encode-placed', 'l4-link-scale-encode',
    'l4-link-vae-encode', 'l4-ksampler-c-placed', 'l4-link-encode-ksampler-c', 'l4-links-ksampler-c', 'l4-ksampler-c-params', 'l4-decode-c-placed', 'l4-save-c-placed', 'l4-canvas-route-c', 'l4-running-c',
    'l4-three-results', 'l4-output-folder', 'l4-lab-log-routes', 'l4-float-03', 'l4-float-04', 'l4-float-05', 'l4-list-added', 'l4-link-03-list', 'l4-link-04-list', 'l4-link-05-list', 'l4-link-list-denoise',
    'l4-prefix-denoise', 'l4-grid-added', 'l4-grid-advanced', 'l4-grid-params', 'l4-link-decode-grid', 'l4-save-grid-placed', 'l4-link-grid-save', 'l4-prefix-grid', 'l4-canvas-sweep', 'l4-running-sweep',
    'l4-lab-log-denoise', 'l4-unplug-denoise', 'l4-denoise-restored', 'l4-prefix-b-again', 'l4-delete-grid', 'l4-delete-save-grid', 'l4-baseline'
  ].map((id) => [id, { lesson: '03-04-l4-upscale', dir: 'screens', pattern: new RegExp(`^${id}\\.png$`), edge: 3200 }])),

  // 03-04 的扫描拼图：从前端走 Run 栏「运行」真出的（列表 0.3 / 0.4 / 0.5 接路线 B 的 K采样器 降噪，图像表格 3 列 512，1544 × 512），PNG 里嵌着学习者那份 L4；原图进 Releases 的 zip。
  // 路线 A / B / C 三张页尾参照不走这里：A / C 是 figures.py 的 fig_l4b（像素数量 2.25）出的（下面 B 类表），B 是 l4-hires 的 d040（上面 A 类表）
  'l4-denoise-grid': { lesson: '03-04-l4-upscale', dir: 'l4-denoise-grid', pattern: /^l4-denoise-grid_.*\.png$/ },
  // 03-05 的步骤图（screenshots.mjs 里的 l4-*（03-05 这一批，id 不与 03-04 重复）：侧栏「工作流」、右键「另存为」、收面板 / 拖画布的整幅、第二段 / 锐化裁切 / 分块放大三张整幅、
  // 搜索框 / 放置 / 连线（含顶掉）/ 下拉 / 数字框 / 高级输入 / 前缀 / 参数 / Ctrl+B / 图像裁剪 面板 / Ultimate SD Upscale 参数的近景、运行中六张、保存图像 跑完的预览、实验记录本两张）：
  // 按 2 倍分辨率存。结果图 l4-lora-2048 / l4-sharpen / l4-crop-result / l4-tiled 在下面按 <id> 登记
  ...Object.fromEntries([
    'l4-canvas-opened', 'l4-tab-l4-2048', 'l4-ksampler-b-checked', 'l4-canvas-panel-closed', 'l4-search-latent-size', 'l4-latent-size-placed', 'l4-link-ksampler-latent-size', 'l4-latent-size-method',
    'l4-latent-size-width', 'l4-latent-size-height', 'l4-search-lora', 'l4-lora-placed', 'l4-lora-name', 'l4-link-model-lora', 'l4-search-ksampler-3', 'l4-ksampler-3-placed',
    'l4-link-latent-size-ksampler', 'l4-link-lora-ksampler', 'l4-link-positive-3', 'l4-link-negative-3', 'l4-ksampler-3-params', 'l4-search-decode-tiled', 'l4-decode-tiled-placed',
    'l4-decode-tiled-advanced', 'l4-link-ksampler-decode-tiled', 'l4-link-vae-decode-tiled', 'l4-search-save-2048', 'l4-save-2048-placed', 'l4-link-decode-tiled-save', 'l4-prefix-2048',
    'l4-canvas-two-stage', 'l4-running-first', 'l4-lora-bypassed', 'l4-prefix-nolora', 'l4-running-nolora', 'l4-lora-restored', 'l4-prefix-2048-again', 'l4-running-lora-back', 'l4-2048-again', 'l4-search-sharpen',
    'l4-sharpen-placed', 'l4-link-decode-sharpen', 'l4-link-sharpen-save', 'l4-sharpen-advanced', 'l4-sharpen-alpha', 'l4-prefix-sharpen', 'l4-running-sharpen', 'l4-search-crop', 'l4-crop-placed',
    'l4-link-sharpen-crop', 'l4-crop-params', 'l4-search-save-crop', 'l4-save-crop-placed', 'l4-link-crop-save', 'l4-prefix-crop', 'l4-canvas-post', 'l4-running-crop', 'l4-canvas-dragged-down',
    'l4-search-usdu', 'l4-usdu-placed', 'l4-link-image-usdu', 'l4-link-model-usdu', 'l4-link-positive-usdu', 'l4-link-negative-usdu', 'l4-link-vae-usdu', 'l4-link-upscale-model-usdu',
    'l4-usdu-params', 'l4-search-save-tiled', 'l4-save-tiled-placed', 'l4-link-usdu-save', 'l4-prefix-tiled', 'l4-canvas-tiled', 'l4-running-tiled', 'l4-lab-log-2048', 'l4-baseline-2048',
  ].map((id) => [id, { lesson: '03-05-l4-large', dir: 'screens', pattern: new RegExp(`^${id}\\.png$`), edge: 3200 }])),

  // 04-01 的步骤图（screenshots.mjs 里的 l5-*：侧栏「工作流」/ 另存为 / 收面板 / 滚轮缩小的整幅、进子图 / 拖 K采样器 / 搜索框 / 放置 / 连线（含顶掉）/ 露输入口 / 编辑子图组件 / 面包屑 /
  //  蓝图页签 / 下拉 / 数字框 / 创建列表 / 拔线的近景、三张整幅、运行中四张、图像对比 的滑块、实验记录本四张）：按 2 倍分辨率存。结果图 l5-depth-control / l5-depth-result / l5-strength 在下面按 <id> 登记
  ...Object.fromEntries([
    'l5-canvas-opened', 'l5-panel-closed', 'l5-tab-l5', 'l5-zoomed-out', 'l5-subgraph-inside', 'l5-ksampler-dragged', 'l5-search-apply', 'l5-apply-placed', 'l5-search-patch', 'l5-patch-placed', 'l5-link-patch-apply', 'l5-link-switch-apply', 'l5-link-apply-ksampler', 'l5-apply-params', 'l5-expose-image', 'l5-subgraph-patched', 'l5-back-outside', 'l5-promote-panel', 'l5-promote-panel-scrolled', 'l5-strength-promoted', 'l5-instance-ports', 'l5-search-loadimage', 'l5-loadimage-placed', 'l5-search-canny', 'l5-canny-placed', 'l5-link-loadimage-canny', 'l5-canny-thresholds', 'l5-search-invert', 'l5-invert-placed', 'l5-link-canny-invert', 'l5-search-preview', 'l5-preview-placed', 'l5-link-invert-preview', 'l5-search-getsize', 'l5-getsize-placed', 'l5-link-invert-getsize', 'l5-link-width', 'l5-link-height', 'l5-link-invert-image', 'l5-prompt-unchanged', 'l5-prefix-canny', 'l5-canvas-canny', 'l5-running-canny', 'l5-search-compare', 'l5-compare-placed', 'l5-link-invert-compare', 'l5-link-t2t-compare', 'l5-running-compare', 'l5-compare-canny', 'l5-search-blueprint-tab', 'l5-search-da3', 'l5-blueprint-added', 'l5-link-loadimage-da3', 'l5-search-preview-2', 'l5-preview-2-placed', 'l5-link-da3-preview', 'l5-link-da3-image', 'l5-inside-again', 'l5-patch-depth', 'l5-back-outside-depth', 'l5-link-da3-compare', 'l5-prefix-depth', 'l5-canvas-depth', 'l5-running-depth', 'l5-link-invert-image-back', 'l5-inside-third', 'l5-patch-back', 'l5-back-outside-scan', 'l5-lab-log-strength', 'l5-float-08', 'l5-float-10', 'l5-float-12', 'l5-list-added', 'l5-link-08-list', 'l5-link-10-list', 'l5-link-12-list', 'l5-link-list-strength', 'l5-prefix-strength', 'l5-canvas-scan', 'l5-running-scan', 'l5-lab-log-conclusion', 'l5-unplug-list', 'l5-prefix-back', 'l5-lab-log-rows', 'l5-baseline'
  ].map((id) => [id, { lesson: '04-01-l5-lllite', dir: 'screens', pattern: new RegExp(`^${id}\\.png$`), edge: 3200 }])),
  // 04-03 的步骤图（screenshots.mjs 里的 l6o-* / l6-crop-*，2026-12-08 票 37：侧栏「工作流」点 L6 / 另存为 L6o / 收面板的整幅、按住 Ctrl 框选三次 + Delete 三次（线被接回来）、蓝图页签拖放 Anima T2T 实例、
  //  宽高种子 / 提示词四次 / 前缀六次的真输入、外补画板 / 图像裁剪 / 调整图像/掩码大小 ×2 / VAE编码 / 裁剪遮罩 / 合成图像（遮罩）的搜索框 / 放置 / 连线（含顶掉）、图像裁剪 的四个数、
  //  调整类型与裁剪的下拉真点选、进子图改降噪 / 面包屑回外面、遮罩编辑器四张（打开 / 厚度 100 / CDP 画笔涂手 / 保存后 加载图像 换成 clipspace 文件）、三张整幅、运行中四张、预览遮罩、
  //  UltralyticsDetectorProvider / FaceDetailer / UNet加载器 / 加载CLIP / CLIP文本编码 ×3 / 预览图像 / BBOX 检测器 (SEGS) / Detailer (SEGS) 的搜索框 / 放置 / 控件近景 / 接线三张、Turbo 对照的输出目录页、实验记录本两张）：按 2 倍分辨率存。
  //  结果图 l6-outpaint-before / l6-outpaint-after / l6-crop-hand / l6-detailer / l6o-face-035 / l6o-face-045 / l6o-handfix-result 在下面按 <id> 登记
  ...Object.fromEntries([
    'l6-crop-back-outside', 'l6-crop-box-380330', 'l6-crop-composite-xy', 'l6-crop-composite-wires', 'l6-crop-encode2-latent', 'l6-crop-encode2-wires', 'l6-crop-hands-prompt', 'l6-crop-hands-result', 'l6-crop-hands-seed', 'l6-crop-hand-negative', 'l6-crop-hand-prompt', 'l6-crop-link-composite-mask', 'l6-crop-link-crop', 'l6-crop-link-cropmask', 'l6-crop-link-resize', 'l6-crop-link-resize2', 'l6-crop-load-hands', 'l6-crop-maskeditor-open', 'l6-crop-maskeditor-painted', 'l6-crop-maskeditor-saved', 'l6-crop-maskeditor-thickness', 'l6-crop-cropmask-placed', 'l6-crop-placed', 'l6-crop-prefix-hand', 'l6-crop-prefix-hands', 'l6-crop-resize-total', 'l6-crop-resize-to-t2t', 'l6-crop-resize2-dims', 'l6-crop-running-crop', 'l6-crop-running-hands', 'l6-crop-save-to-blueprint', 'l6-crop-save-to-composite', 'l6-crop-search-composite', 'l6-crop-search-crop', 'l6-crop-denoise-085', 'l6-crop-search-cropmask', 'l6-crop-search-resize', 'l6-crop-search-resize2', 'l6-crop-search-vaeencode', 'l6-crop-subgraph-inside', 'l6-crop-switch-back', 'l6-crop-switch-turbo2', 'l6-crop-turbo-compare', 'l6o-baseline', 'l6o-bboxsegs-placed', 'l6o-blueprint-576', 'l6o-blueprint-drop', 'l6o-blueprint-prompt', 'l6o-blueprint-seed', 'l6o-box-painter', 'l6o-canvas-cleaned', 'l6o-canvas-crop', 'l6o-canvas-opened', 'l6o-canvas-outpaint', 'l6o-canvas-wide', 'l6o-clipl-placed', 'l6o-deforeach-controls', 'l6o-deforeach-placed', 'l6o-detector-placed', 'l6o-detector2-placed', 'l6o-encode-latent', 'l6o-encode-mask', 'l6o-encode-pixels', 'l6o-face-045', 'l6o-face-neg', 'l6o-face-pos', 'l6o-facedetailer-placed', 'l6o-fd-controls', 'l6o-fd-to-save', 'l6o-fd-wires', 'l6o-fd-wires-cond', 'l6o-growmask-deleted', 'l6o-hand-pos', 'l6o-handfix-to-save', 'l6o-handfix-wires', 'l6o-lab-log', 'l6o-link-pad-image', 'l6o-load-wide', 'l6o-outpaint-prompt', 'l6o-panel-closed', 'l6o-pad-224', 'l6o-pad-image-t2t', 'l6o-pad-mask', 'l6o-pad-mask-preview', 'l6o-pad-mask-t2t', 'l6o-pad-placed', 'l6o-painter-deleted', 'l6o-prefix-face', 'l6o-prefix-handfix', 'l6o-prefix-outpaint', 'l6o-prefix-wide', 'l6o-preview-wired', 'l6o-running-face', 'l6o-running-handfix', 'l6o-running-outpaint', 'l6o-running-wide', 'l6o-save-to-t2t', 'l6o-search-bboxsegs', 'l6o-search-deforeach', 'l6o-search-facedetailer', 'l6o-search-pad', 'l6o-search-preview', 'l6o-search-detector', 'l6o-strength-100', 'l6o-switch-off', 'l6o-tab-l6o', 'l6o-unet-placed', 'l6o-wide-result', 'l6o-wide-to-save'
  ].map((id) => [id, { lesson: '04-03-l6-outpaint', dir: 'screens', pattern: new RegExp(`^${id}\\.png$`), edge: 3200 }])),
  // 05-01 的步骤图（screenshots.mjs 里的 l7a-*，2026-12-10 票 40：露口十八张（打开 / 收面板 / 另存 / 进子图 / 拖画布 / 五次拖灰点 / 放大 / Slot name 框 / 改名 ×4 / 面包屑）、
  //  拆开与七个零件的搜索框 / 真实搜放 / 接线（含 保存图像① 顶掉实例 IMAGE）、前缀、运行中两张、两个 保存图像 带预览的结果图、图像对比 接线与滑块、
  //  K采样器（高级） 的「显示高级输入」与四个折叠控件、CFG 覆盖、复制贴出（带线 / 保持展开 / 种子保持原值）、三条顶掉、两个 VAE解码 改接、切点 9 / 21、
  //  分离Sigma 段的搜索框 / 真实搜放 / 接线、运行中、整幅四张、记录本两张、Ctrl+S。三张有 src 的参照（l7-basic-guider / l7-two-stage / l7-vs-oneshot）只比不换、不登记）：按 2 倍分辨率存
  ...Object.fromEntries([
    'l7a-canvas-opened', 'l7a-panel-closed', 'l7a-tab-l7', 'l7a-subgraph-inside',
    'l7a-bracket-shifted', 'l7a-drop-lora', 'l7a-drop-unet', 'l7a-drop-positive',
    'l7a-drop-negative', 'l7a-drop-vae', 'l7a-bracket-zoomed', 'l7a-rename-dialog',
    'l7a-rename-turbo', 'l7a-rename-base', 'l7a-rename-positive', 'l7a-rename-negative',
    'l7a-node-outputs', 'l7a-canvas-ports', 'l7a-search-ksampler', 'l7a-ksampler-placed',
    'l7a-ksampler-wires', 'l7a-ksampler-controls', 'l7a-search-latent', 'l7a-latent-wire',
    'l7a-search-vaedecode', 'l7a-decode1-wires', 'l7a-save1-rewired', 'l7a-prefix-ksampler',
    'l7a-search-select', 'l7a-select-placed', 'l7a-search-scheduler', 'l7a-scheduler-wire',
    'l7a-scheduler-steps', 'l7a-search-noise', 'l7a-noise-fixed', 'l7a-search-guider',
    'l7a-guider-wires', 'l7a-search-sca', 'l7a-sca-wires', 'l7a-search-decode2',
    'l7a-decode2-wires', 'l7a-search-save2', 'l7a-save2-wire', 'l7a-prefix-guider',
    'l7a-canvas-parts', 'l7a-running-1', 'l7a-ksampler-result', 'l7a-search-compare',
    'l7a-compare-placed', 'l7a-compare-wires', 'l7a-running-2', 'l7a-compare-hover',
    'l7a-search-ksadv', 'l7a-ksadv-placed', 'l7a-ksadv-advanced', 'l7a-search-cfo',
    'l7a-cfo-wires', 'l7a-cfo-values', 'l7a-ksadv-controls', 'l7a-ksadv-conds',
    'l7a-ksadv-latent', 'l7a-ksadv-steps', 'l7a-ksadv-return', 'l7a-canvas-two',
    'l7a-paste', 'l7a-paste2-placed', 'l7a-paste2-model', 'l7a-paste2-noise',
    'l7a-paste2-latent', 'l7a-paste2-values', 'l7a-two-to-decode', 'l7a-prefix-two',
    'l7a-running-3', 'l7a-two-result', 'l7a-base-controls', 'l7a-running-4',
    'l7a-base-result', 'l7a-compare-two', 'l7a-cut-9', 'l7a-cut-9-result',
    'l7a-cut-21', 'l7a-cut-21-result', 'l7a-search-split', 'l7a-split-placed',
    'l7a-split-wire', 'l7a-split-step', 'l7a-search-guider2', 'l7a-guider2-wires',
    'l7a-search-sca2', 'l7a-sca1-wires', 'l7a-search-disable', 'l7a-disable-placed',
    'l7a-search-cfgguider', 'l7a-cfgguider-placed', 'l7a-cfgguider-wires', 'l7a-cfgguider-cfg',
    'l7a-search-sca3', 'l7a-sca2-wires', 'l7a-split-to-decode', 'l7a-prefix-split',
    'l7a-running-split', 'l7a-split-result', 'l7a-canvas-split', 'l7a-lab-log',
    'l7a-baseline', 'l7a-saved',
  ].map((id) => [id, { lesson: '05-01-l7-custom-sampler', dir: 'screens', pattern: new RegExp(`^${id}\\.png$`), edge: 3200 }])),
  // 05-02 的步骤图（screenshots.mjs 里的 l7g-*，2026-12-11 票 43：74 条目 + 9 张 extra + 4 张 saveResult = 87；真实路径的（另存 / Ctrl+B / 搜放 / 拖线 / 数字框变输入口 / 多选删 / 展开大框 / 五次运行中 / Ctrl+S）与摆位近景；
  //  四张有 src 的参照（l7-shift-3/5/7 / l7-apg）只比不换、不登记；结果图 l7g-shift-1536 / l7g-apg-pair / l7g-cfg6-pair / l7g-nag-triplet 在下面按 <id> 登记）：按 2 倍分辨率存
  ...Object.fromEntries([
    'l7g-canvas-opened', 'l7g-panel-closed', 'l7g-pan-down', 'l7g-tab-l7b',
    'l7g-bypass-save2', 'l7g-bypass-compare', 'l7g-canvas-cleared', 'l7g-search-shift',
    'l7g-shift-placed', 'l7g-base-to-shift', 'l7g-shift-to-ksampler', 'l7g-float3',
    'l7g-float5', 'l7g-float7', 'l7g-list-placed', 'l7g-list-3',
    'l7g-list-5', 'l7g-list-7', 'l7g-shift-as-input', 'l7g-save2-moved',
    'l7g-grid-placed', 'l7g-grid-advanced', 'l7g-grid-values', 'l7g-decode1-to-grid',
    'l7g-grid-to-save2', 'l7g-canvas-shift', 'l7g-prefix-shift-s', 'l7g-prefix-shift',
    'l7g-running-shift', 'l7g-shift-result', 'l7g-shift-outdir', 'l7g-latent-1536',
    'l7g-prefix-shift1536-s', 'l7g-prefix-shift1536', 'l7g-running-shift1536', 'l7g-shift1536-result',
    'l7g-latent-1024', 'l7g-save2-bypassed', 'l7g-shift-deleted', 'l7g-floats-deleted',
    'l7g-cfg12', 'l7g-apg-placed', 'l7g-base-to-apg', 'l7g-apg-to-ksampler',
    'l7g-apg-advanced', 'l7g-prefix-apg', 'l7g-running-apg', 'l7g-apg-on',
    'l7g-apg-bypassed', 'l7g-apg-off', 'l7g-apg-deleted', 'l7g-cfg6',
    'l7g-cfo-placed', 'l7g-base-to-cfo', 'l7g-cfo-to-ksampler', 'l7g-cfo-end',
    'l7g-prefix-cfg6', 'l7g-running-cfg6', 'l7g-cfg6-on', 'l7g-cfo-bypassed',
    'l7g-cfg6-off', 'l7g-cfo-deleted', 'l7g-cfg4', 'l7g-text-expand',
    'l7g-text-edited', 'l7g-text1-expand', 'l7g-text1-edited', 'l7g-text-closed',
    'l7g-prefix-nag', 'l7g-running-nag', 'l7g-nag-no-blossom', 'l7g-nag-placed',
    'l7g-base-to-nag', 'l7g-nag-to-ksampler', 'l7g-nag-scale5', 'l7g-nag-scale10',
    'l7g-nag-scale10-result', 'l7g-nag-deleted', 'l7g-lab-log', 'l7g-lab-log-filled',
    'l7g-lab-log-1536', 'l7g-baseline', 'l7g-saved',
  ].map((id) => [id, { lesson: '05-02-l7-shift-guidance', dir: 'screens', pattern: new RegExp(`^${id}\\.png$`), edge: 3200 }])),
  // 05-03 的步骤图（screenshots.mjs 里的 l8a-*，2026-12-12 票 46：126 条目 + 4 张 extra = 130 张 screens，另 1 张 saveResult('l8-loop-46') 替换 l8-loop；
  //  真实路径的新建 L8_grid / PrimitiveNode 变形与 er_sde / Ctrl+C + Ctrl+Shift+V 带线粘贴 / 拔线 / ImageStitch / ImageGrid 高级输入 / 另存 L8_loop 与三次 Ctrl+B / StartLoop For / StringFormat a→b / EndLoop accumulate / 双击改标题 ks、up / 文件名变量真跑 / T2T 批次数量与运行 (更改时) / 实验记录本两次生成扫描 / 两次 Ctrl+S；
  //  l8-grid 只比不换，l8-filenames 保留原图，l8-loop 在下面换指 l8-loop-46）：按 2 倍分辨率存
  ...Object.fromEntries([
    'l8a-new-tab', 'l8a-save-grid', 'l8a-unet1', 'l8a-unet2',
    'l8a-clip', 'l8a-vae', 'l8a-latent', 'l8a-lora',
    'l8a-base-to-lora', 'l8a-pos-added', 'l8a-clip-to-pos', 'l8a-neg-added',
    'l8a-clip-to-neg', 'l8a-seed42', 'l8a-steps30', 'l8a-cfg4',
    'l8a-primitive-placed', 'l8a-ks1-placed', 'l8a-ks1-model', 'l8a-ks1-pos',
    'l8a-ks1-neg', 'l8a-ks1-latent', 'l8a-ks1-seed', 'l8a-ks1-steps',
    'l8a-ks1-cfg', 'l8a-primitive-combo', 'l8a-primitive-ersde', 'l8a-dec1-placed',
    'l8a-dec1-latent', 'l8a-dec1-vae', 'l8a-ov1-placed', 'l8a-ov1-wired',
    'l8a-branch1-selected', 'l8a-branch2-pasted', 'l8a-branch2-model', 'l8a-branch2-text',
    'l8a-branch3-pasted', 'l8a-branch3-model', 'l8a-branch3-unplug-steps', 'l8a-branch3-unplug-cfg',
    'l8a-branch3-params', 'l8a-branch3-text', 'l8a-stitch1-placed', 'l8a-stitch1-in1',
    'l8a-stitch1-in2', 'l8a-stitch2-placed', 'l8a-stitch2-in1', 'l8a-stitch2-in2',
    'l8a-grid-placed', 'l8a-grid-advanced', 'l8a-grid-values', 'l8a-grid-wired',
    'l8a-save-placed', 'l8a-save-wired', 'l8a-canvas-grid', 'l8a-running-grid',
    'l8a-grid-result', 'l8a-grid-outdir', 'l8a-grid-saved', 'l8a-l4-opened',
    'l8a-panel-closed', 'l8a-pan-down', 'l8a-tab-l8loop', 'l8a-bypass-t2t',
    'l8a-bypass-a', 'l8a-bypass-c', 'l8a-canvas-loop-cleared', 'l8a-decode-deleted',
    'l8a-scale-125', 'l8a-denoise-035', 'l8a-startloop-placed', 'l8a-startloop-for',
    'l8a-startloop-start1', 'l8a-latent-to-startloop', 'l8a-startloop-to-up', 'l8a-decodetiled-placed',
    'l8a-decodetiled-latent', 'l8a-decodetiled-vae', 'l8a-format-placed', 'l8a-format-a',
    'l8a-format-fstring', 'l8a-overlay-placed', 'l8a-overlay-img', 'l8a-overlay-text',
    'l8a-endloop-placed', 'l8a-endloop-output', 'l8a-endloop-next', 'l8a-endloop-accumulate',
    'l8a-endloop-to-saver', 'l8a-save-r-prefix', 'l8a-loop-grid-placed', 'l8a-loop-grid-values',
    'l8a-loop-grid-wired', 'l8a-loop-savegrid-placed', 'l8a-loop-savegrid-wired', 'l8a-canvas-loop',
    'l8a-running-loop', 'l8a-loop-result', 'l8a-loop-outdir', 'l8a-maxiter-2',
    'l8a-rename-ks', 'l8a-rename-up', 'l8a-prefix-vars', 'l8a-running-vars1',
    'l8a-vars1-done', 'l8a-vars-denoise-04', 'l8a-vars-scale-15', 'l8a-vars2-done',
    'l8a-vars-outdir', 'l8a-maxiter-4', 'l8a-ks-restore', 'l8a-up-restore',
    'l8a-prefix-restore', 'l8a-canvas-vars', 'l8a-t2t-opened', 'l8a-turbo-on',
    'l8a-seed-random', 'l8a-batch-count', 'l8a-batch-run', 'l8a-batch-result',
    'l8a-batch-count-1', 'l8a-seed-fixed', 'l8a-queue-mode-menu', 'l8a-onchange-arm',
    'l8a-onchange-seed11', 'l8a-queue-mode-back', 'l8a-t2t-closed', 'l8a-lab-log',
    'l8a-lab-log-loop', 'l8a-baseline',
  ].map((id) => [id, { lesson: '05-03-l8-compare-loop', dir: 'screens', pattern: new RegExp(`^${id}\\.png$`), edge: 3200 }])),
  // 05-04 的步骤图与原有 l8-pipeline-canvas（screenshots.mjs + l8p-shots.mjs + l8p-stage.mjs，2026-12-12 票 49：143 条目 + 3 张 extra = 146 张 screens，另 1 张 saveResult('l8-pipeline-final') 在下面登记；
  //  真实路径的 L6 另存 L6_inpaint_sub / Ctrl 多选删 8 节点 / 进子图删空Latent 与右键 Remove Slot 删三口 / 加扩展遮罩、VAE编码局部重绘、VAE解码分块并连线 / 改名 Anima Inpaint 并发布蓝图 / 选 L0 与遮罩编辑器涂脸验证 /
  //  新建 Pipeline v1 拖 Anima T2T 改短名 t2t / Turbo 试稿 / 进 t2t 露 5 输出口并改显示名 / 接修脸、路线 C 1536²(2.25 MP)、第二段 2048²(highres LoRA)、拖 Anima Inpaint Ctrl+B 绕过、锐化图像/蒙版 0.4、双保存带 %t2t.seed% 与 16:9 裁切 /
  //  Markdown Note 便签、部分执行蓝色播放三角跑完、常见误区两张（右列遮罩样式）与实验记录本 38 行 9 基线）：按 2 倍分辨率存
  ...Object.fromEntries([
    'l8p-open-l6', 'l8p-l6-panel-closed', 'l8p-l6-saved-as', 'l8p-l6-cleaned',
    'l8p-enter-subgraph', 'l8p-subgraph-shifted', 'l8p-delete-empty-latent', 'l8p-remove-latent-slot',
    'l8p-remove-width-slot', 'l8p-remove-height-slot', 'l8p-search-growmask', 'l8p-growmask-placed',
    'l8p-growmask-expand', 'l8p-vaeencode-inpaint-placed', 'l8p-link-mask-grow', 'l8p-link-grow-lllite',
    'l8p-link-grow-encode', 'l8p-link-image-encode', 'l8p-link-vae-encode', 'l8p-link-encode-ksampler',
    'l8p-delete-vaedecode', 'l8p-vaedecode-tiled-placed', 'l8p-link-ksampler-tiled', 'l8p-link-vae-tiled',
    'l8p-link-tiled-output', 'l8p-back-to-top', 'l8p-rename-inpaint', 'l8p-inpaint-text',
    'l8p-inpaint-seed', 'l8p-inpaint-turbo-off', 'l8p-inpaint-strength', 'l8p-publish-dialog',
    'l8p-publish-toast', 'l8p-loadimage-l0', 'l8p-mask-editor-open', 'l8p-mask-painted',
    'l8p-mask-saved', 'l8p-link-mask-inpaint', 'l8p-prefix-check', 'l8p-inpaint-saved',
    'l8p-inpaint-running', 'l8p-inpaint-check-result', 'l8p-canvas-inpaint', 'l8p-new-tab',
    'l8p-tab-pipeline', 'l8p-search-t2t', 'l8p-t2t-placed', 'l8p-rename-t2t',
    'l8p-resolution-placed', 'l8p-resolution-multiple', 'l8p-link-resolution', 'l8p-save-draft-placed',
    'l8p-link-t2t-save', 'l8p-prefix-draft', 'l8p-turbo-on', 'l8p-draft-running',
    'l8p-draft-result', 'l8p-turbo-off', 'l8p-enter-t2t', 'l8p-t2t-shifted',
    'l8p-link-model-output', 'l8p-link-clip-output', 'l8p-link-positive-output', 'l8p-link-negative-output',
    'l8p-link-vae-output', 'l8p-bracket-zoomed', 'l8p-rename-model', 'l8p-rename-positive',
    'l8p-rename-negative', 'l8p-t2t-exposed', 'l8p-detector-placed', 'l8p-facedetailer-placed',
    'l8p-link-t2t-face', 'l8p-link-model-face', 'l8p-link-clip-face', 'l8p-link-vae-face',
    'l8p-link-positive-face', 'l8p-link-negative-face', 'l8p-link-detector-face', 'l8p-facedetailer-params',
    'l8p-upscale-loader-placed', 'l8p-upscale-model-placed', 'l8p-link-upscale-model', 'l8p-link-face-upscale',
    'l8p-resize-placed', 'l8p-resize-type', 'l8p-resize-megapixels', 'l8p-resize-method',
    'l8p-link-upscale-resize', 'l8p-vaeencode-placed', 'l8p-link-resize-encode', 'l8p-link-vae-encode2',
    'l8p-ks2-placed', 'l8p-ks2-seed-fixed', 'l8p-link-model-ks2', 'l8p-link-positive-ks2',
    'l8p-link-negative-ks2', 'l8p-link-encode-ks2', 'l8p-ks2-params', 'l8p-latentupscale-placed',
    'l8p-link-ks2-latent', 'l8p-latentupscale-params', 'l8p-hires-lora-placed', 'l8p-link-model-lora',
    'l8p-hires-lora-name', 'l8p-ks3-placed', 'l8p-ks3-seed-fixed', 'l8p-link-lora-ks3',
    'l8p-link-positive-ks3', 'l8p-link-negative-ks3', 'l8p-link-latent-ks3', 'l8p-ks3-params',
    'l8p-decode-tiled-placed', 'l8p-link-ks3-decode', 'l8p-link-vae-decode', 'l8p-inpaint-placed',
    'l8p-link-decode-inpaint', 'l8p-inpaint-bypassed', 'l8p-sharpen-placed', 'l8p-link-inpaint-sharpen',
    'l8p-sharpen-alpha', 'l8p-link-sharpen-save', 'l8p-prefix-final', 'l8p-crop-placed',
    'l8p-link-sharpen-crop', 'l8p-crop-params', 'l8p-save-crop-placed', 'l8p-link-crop-save',
    'l8p-prefix-crop', 'l8p-pipeline-saved', 'l8-pipeline-canvas', 'l8p-running',
    'l8p-note-added', 'l8p-note-editing', 'l8p-note-pasted', 'l8p-note-rendered',
    'l8p-note-widened', 'l8p-saved-with-note', 'l8p-save-selected', 'l8p-partial-hover',
    'l8p-partial-running', 'l8p-deselected', 'l8p-misconceptions', 'l8p-self-test',
    'l8p-lab-log', 'l8p-baseline',
  ].map((id) => [id, { lesson: '05-04-l8-pipeline', dir: 'screens', pattern: new RegExp(`^${id}\\.png$`), edge: 3200 }])),

  // 04-02 的步骤图（screenshots.mjs 里的 l6-*：侧栏「工作流」点 L5 / 另存为 L6 / 收面板的整幅、按住 Ctrl 框选两次 + Delete 三次（线被接回来）、进子图 / 下拉选 inpainting-v2 / 露 mask 和 latent_image 口（Ctrl + Alt 点断开）/ 面包屑回外面的整幅、
  //  遮罩编辑器四张（右键菜单滚到最下「用遮罩编辑器打开」/ 厚度 100 / CDP 画笔涂脸 / 保存后 加载图像 换成 clipspace 文件）、路线 B 和路线 A 各步的搜索框 / 放置 / 连线（含顶掉）/ 拖成输入口 / 数字框 / 提示词 / 前缀的近景、三张整幅、运行中两张、
  //  预览遮罩 两张、图像对比 两张滑块、实验记录本两张）：按 2 倍分辨率存。结果图 l6-a-before / l6-a-after / l6-b-before / l6-b-after 在下面按 <id> 登记
  ...Object.fromEntries([
    'l6-baseline', 'l6-box-select', 'l6-box-select-bottom', 'l6-canvas-cleaned', 'l6-canvas-opened', 'l6-canvas-ports', 'l6-canvas-route-a', 'l6-canvas-route-b', 'l6-compare-a', 'l6-compare-b', 'l6-emptylatent-placed', 'l6-expose-latent', 'l6-expose-mask', 'l6-getsize-placed', 'l6-grow-6', 'l6-growmask-8', 'l6-growmask-placed', 'l6-height-input', 'l6-image-already', 'l6-lab-log', 'l6-latent-unplugged', 'l6-link-getsize', 'l6-link-growmask', 'l6-link-latent-a', 'l6-link-latent-b', 'l6-link-mask-t2t', 'l6-link-mask-vae', 'l6-link-maskpreview', 'l6-link-painter-image', 'l6-link-pixels', 'l6-link-vae', 'l6-mask-preview', 'l6-mask-umbrella', 'l6-maskeditor-brush', 'l6-maskeditor-open', 'l6-maskeditor-painted', 'l6-maskeditor-saved', 'l6-maskpreview-placed', 'l6-painter-added', 'l6-painter-cursor', 'l6-painter-image-t2t', 'l6-painter-mask-preview', 'l6-painter-mask-t2t', 'l6-painter-painted', 'l6-painter-stored', 'l6-panel-closed', 'l6-patch-inpainting', 'l6-pile-deleted', 'l6-prefix-face', 'l6-prefix-umbrella', 'l6-prompt-a', 'l6-prompt-b', 'l6-row-deleted', 'l6-running-a', 'l6-running-b', 'l6-search-emptylatent', 'l6-search-getsize', 'l6-search-growmask', 'l6-search-maskpreview', 'l6-search-painter', 'l6-search-vaeencode', 'l6-search-vaeloader', 'l6-strength-065', 'l6-subgraph-inside', 'l6-switch-turbo', 'l6-tab-l6', 'l6-vaeencode-placed', 'l6-vaeloader-placed', 'l6-width-input'
  ].map((id) => [id, { lesson: '04-02-l6-inpaint', dir: 'screens', pattern: new RegExp(`^${id}\\.png$`), edge: 3200 }])),

  // 03-05 的四张结果图：从前端走 Run 栏「运行」真出的（第二段 2048² 只比不换、页尾沿用 figures.py 那张）。l4-lora-2048 是不挂 / 挂 highres LoRA 两张各缩到 512 并排（嵌不挂那次的工作流）；
  // l4-sharpen 是 2048² 上脸部裁剪 (693, 400, 747, 747) 未锐化 / alpha 0.4 并排（嵌锐化那次的工作流）；l4-crop-result 2048 × 1152、l4-tiled 2048 × 2048 是单张。原图进 Releases 的 zip
  'l4-lora-2048': { lesson: '03-05-l4-large', dir: 'l4-lora-2048', pattern: /^l4-lora-2048_.*\.png$/ },
  'l4-crop-result': { lesson: '03-05-l4-large', dir: 'l4-crop-result', pattern: /^l4-crop-result_.*\.png$/ },
  'l4-tiled': { lesson: '03-05-l4-large', dir: 'l4-tiled', pattern: /^l4-tiled_.*\.png$/ },

  // 03-02 的七张结果图：从前端走 Run 栏「运行」真出的（Ctrl+B 四张用 mode 4 摆忽略状态；强度网格、Turbo 网格、四宫格），PNG 里嵌着学习者那份工作流；原图进 Releases 的 zip
  'l3l-result-none': { lesson: '03-02-l3-lora', dir: 'l3l-result-none', pattern: /^l3l-result-none_.*\.png$/ },
  'l3l-result-style': { lesson: '03-02-l3-lora', dir: 'l3l-result-style', pattern: /^l3l-result-style_.*\.png$/ },
  'l3l-result-char': { lesson: '03-02-l3-lora', dir: 'l3l-result-char', pattern: /^l3l-result-char_.*\.png$/ },
  'l3l-result-both': { lesson: '03-02-l3-lora', dir: 'l3l-result-both', pattern: /^l3l-result-both_.*\.png$/ },
  'l3l-strength-grid': { lesson: '03-02-l3-lora', dir: 'l3l-strength-grid', pattern: /^l3l-strength-grid_.*\.png$/ },
  'l3l-turbo-grid': { lesson: '03-02-l3-lora', dir: 'l3l-turbo-grid', pattern: /^l3l-turbo-grid_.*\.png$/ },
  'l3-lora-grid': { lesson: '03-02-l3-lora', dir: 'l3-lora-grid', pattern: /^l3-lora-grid_.*\.png$/ },

  // 03-03 的两张结果图：从前端走 Run 栏「运行」真出的（成品开关关、Turbo 试稿开关开），PNG 里嵌着学习者那份 T2T；原图进 Releases 的 zip
  't2t-result': { lesson: '03-03-review-blueprint', dir: 't2t-result', pattern: /^t2t-result_.*\.png$/ },
  't2t-turbo': { lesson: '03-03-review-blueprint', dir: 't2t-turbo', pattern: /^t2t-turbo_.*\.png$/ },

  // 03-01 的五张结果图：从前端走 Run 栏「运行」真出的（列表法五档、细扫、种子迁移两张、潜空间精修），PNG 里嵌着学习者那份工作流；原图进 Releases 的 zip
  'l3-denoise-grid': { lesson: '03-01-l3-img2img', dir: 'l3-denoise-grid', pattern: /^l3-denoise-grid_.*\.png$/ },
  'l3-denoise-fine-grid': { lesson: '03-01-l3-img2img', dir: 'l3-denoise-fine-grid', pattern: /^l3-denoise-fine-grid_.*\.png$/ },
  'l3-turbo-result': { lesson: '03-01-l3-img2img', dir: 'l3-turbo-result', pattern: /^l3-turbo-result_.*\.png$/ },
  'l3-aesthetic-result': { lesson: '03-01-l3-img2img', dir: 'l3-aesthetic-result', pattern: /^l3-aesthetic-result_.*\.png$/ },
  'l3-latent-refine-result': { lesson: '03-01-l3-img2img', dir: 'l3-latent-refine-result', pattern: /^l3-latent-refine-result_.*\.png$/ },

  // 02-01 的七张结果图：从前端走 Run 栏「运行」真出的（列表法 / 分支法），PNG 里嵌着学习者那份工作流；原图进 Releases 的 zip
  'l2-cfg-grid': { lesson: '02-01-l2-sweeps', dir: 'l2-cfg-grid', pattern: /^l2-cfg-grid_.*\.png$/ },
  'l2-cfg-seeds-grid': { lesson: '02-01-l2-sweeps', dir: 'l2-cfg-seeds-grid', pattern: /^l2-cfg-seeds-grid_.*\.png$/ },
  'l2-cfg-seeds-list': { lesson: '02-01-l2-sweeps', dir: 'l2-cfg-seeds-list', pattern: /^l2-cfg-seeds-list_.*\.png$/ },
  'l2-samplers-list': { lesson: '02-01-l2-sweeps', dir: 'l2-samplers-list', pattern: /^l2-samplers-list_.*\.png$/ },
  'l2-steps-result': { lesson: '02-01-l2-sweeps', dir: 'l2-steps-result', pattern: /^l2-steps-result_.*\.png$/ },
  'l2-schedulers-list': { lesson: '02-01-l2-sweeps', dir: 'l2-schedulers-list', pattern: /^l2-schedulers-list_.*\.png$/ },
  'l2-label-result': { lesson: '02-01-l2-sweeps', dir: 'l2-label-result', pattern: /^l2-label-result_.*\.png$/ },

  'l0-seed-a': { lesson: '01-01-l0-minimal', dir: 'l0-seed-a', pattern: /^l0-seed-a_.*\.png$/ },
  'l0-seed-b': { lesson: '01-01-l0-minimal', dir: 'l0-seed-b', pattern: /^l0-seed-b_.*\.png$/ },
  'l0-seed-c': { lesson: '01-01-l0-minimal', dir: 'l0-seed-c', pattern: /^l0-seed-c_.*\.png$/ },
  'l0-prompt-tags': { lesson: '01-01-l0-minimal', dir: 'l0-prompt-tags', pattern: /^l0-prompt-tags_.*\.png$/ },
  'l0-prompt-prose': { lesson: '01-01-l0-minimal', dir: 'l0-prompt-prose', pattern: /^l0-prompt-prose_.*\.png$/ },

  'pb-styles': { lesson: '01-03-prompt-basics', dir: 'pb-styles', pattern: /^pb-styles_.*\.png$/ },
  'pb-artists': { lesson: '01-03-prompt-basics', dir: 'pb-artists', pattern: /^pb-artists_.*\.png$/ },
  'pb-trap': { lesson: '01-03-prompt-basics', dir: 'pb-trap', pattern: /^pb-trap_.*\.png$/ },

  'l2-cfg-seeds': { lesson: '02-01-l2-sweeps', dir: 'l2-cfg-seeds', pattern: /^l2-cfg-seeds_.*\.png$/ },
  'l2-cfg-sweep': { lesson: '02-01-l2-sweeps', dir: 'l2-cfg-sweep', pattern: /^l2-cfg-sweep_.*\.png$/ },
  'l2-steps-sweep': { lesson: '02-01-l2-sweeps', dir: 'l2-steps-sweep', pattern: /^l2-steps-sweep_.*\.png$/ },
  'l2-samplers': { lesson: '02-01-l2-sweeps', dir: 'l2-samplers', pattern: /^l2-samplers_.*\.png$/ },
  'l2-labeled': { lesson: '02-01-l2-sweeps', dir: 'l2-labeled', pattern: /^l2-labeled_.*\.png$/ },

  'pm-order': { lesson: '02-02-prompt-multi', dir: 'pm-order', pattern: /^pm-order_.*\.png$/ },
  'pm-background': { lesson: '02-02-prompt-multi', dir: 'pm-background', pattern: /^pm-background_.*\.png$/ },
  'pm-sheet': { lesson: '02-02-prompt-multi', dir: 'pm-sheet', pattern: /^pm-sheet_.*\.png$/ },

  'l3-denoise-020': { lesson: '03-01-l3-img2img', dir: 'l3-denoise', pattern: /^d020_.*\.png$/ },
  'l3-denoise-035': { lesson: '03-01-l3-img2img', dir: 'l3-denoise', pattern: /^d035_.*\.png$/ },
  'l3-denoise-050': { lesson: '03-01-l3-img2img', dir: 'l3-denoise', pattern: /^d050_.*\.png$/ },
  'l3-denoise-070': { lesson: '03-01-l3-img2img', dir: 'l3-denoise', pattern: /^d070_.*\.png$/ },
  'l3-denoise-100': { lesson: '03-01-l3-img2img', dir: 'l3-denoise', pattern: /^d100_.*\.png$/ },

  'l4-route-b': { lesson: '03-04-l4-upscale', dir: 'l4-hires', pattern: /^d040_.*\.png$/ },
  'l4-denoise-030': { lesson: '03-04-l4-upscale', dir: 'l4-hires', pattern: /^d030_.*\.png$/ },
  'l4-denoise-040': { lesson: '03-04-l4-upscale', dir: 'l4-hires', pattern: /^d040_.*\.png$/ },
  'l4-denoise-050': { lesson: '03-04-l4-upscale', dir: 'l4-hires', pattern: /^d050_.*\.png$/ },
  // 03-05 的 l4-sharpen 换成 28 用学习者那张 2048² 重出的（上面 03-05 结果图那一段），figures.py 的 fig_l4_sharpen 那版（figures-out/l4-sharpen/）不再进站
  'l4-sharpen': { lesson: '03-05-l4-large', dir: 'l4-sharpen-2048', pattern: /^l4-sharpen-2048_.*\.png$/ },
  'l4-two-stage': { lesson: '03-05-l4-large', dir: 'l4b', pattern: /^l4b-two-stage_.*\.png$/ },

  // 04-02 的四张结果图：2026-12-07 起换成学习者手涂遮罩、前端走 Run 栏「运行」真出的（票 34；11-27 椭圆遮罩出的 l6-inpaint-before / l6b-b-after 两版不再进站）：
  //  l6-b-after = Anima/L6_face_00002_（遮罩编辑器涂脸，路线 B；_00001_ 是第一次跑断言失败留下的，没进站）；l6-b-before = 原图 | 扩展遮罩 的输出经临时 MaskToImage + 保存图像 存的遮罩（Anima/L6_masktmp）左右拼；
  //  l6-a-after = Anima/L6_umbrella_00001_（Painter 涂左上角，路线 A Turbo）；l6-a-before = 原图 | Painter 的 IMAGE 经临时 保存图像 存的（Anima/L6_paintertmp）左右拼
  'l6-a-before': { lesson: '04-02-l6-inpaint', dir: 'l6-a-before', pattern: /^l6-a-before_.*\.png$/ },
  'l6-a-after': { lesson: '04-02-l6-inpaint', dir: 'l6-a-after', pattern: /^l6-a-after_.*\.png$/ },
  'l6-b-before': { lesson: '04-02-l6-inpaint', dir: 'l6-b-before', pattern: /^l6-b-before_.*\.png$/ },
  'l6-b-after': { lesson: '04-02-l6-inpaint', dir: 'l6-b-after', pattern: /^l6-b-after_.*\.png$/ },
  // 04-03 的四张结果图：2026-12-08 票 37 换成学习者路径真出的（照 l5-strength 重出的办法：id 保留、dir / pattern 换新目录；figures.py 11-27/11-28 那组的原图留在原处不再进站）。
  //  l6-outpaint-before = 横图 | 外补画板 的 MASK 经临时 MaskToImage + 保存图像 存的黑白图（Anima/L6o_tmp_pad）左右拼；l6-outpaint-after = Anima/L6o_outpaint_00001_；
  //  l6-crop-hand = 裁出的小块 | 放大重绘（实例 IMAGE 经临时 保存图像 存的 Anima/L6o_tmp_block）| 贴回 三联；l6-detailer = 修脸前后局部放大（前后各裁 (390,150,300,300)）
  'l6-outpaint-before': { lesson: '04-03-l6-outpaint', dir: 'l6-outpaint-before', pattern: /^l6-outpaint-before_.*\.png$/ },
  'l6-outpaint-after': { lesson: '04-03-l6-outpaint', dir: 'l6-outpaint-after', pattern: /^l6-outpaint-after_.*\.png$/ },
  // 旧的那张 l6-crop-hand_00004_.png 还在 l6-crop-hand/ 里：编号钉在 pattern 里（findSource 遇到没钉编号又匹配到多个文件会报错）
  'l6-crop-hand': { lesson: '04-03-l6-outpaint', dir: 'l6-crop-hand', pattern: /^l6-crop-hand_00001_.*\.png$/ },
  'l6-detailer': { lesson: '04-03-l6-outpaint', dir: 'l6-detailer', pattern: /^l6-detailer_.*\.png$/ },
  // 04-03 的两张对照（修脸 0.35 / 修手前后，都是真出图的产物裁脸 / 裁手左右拼）
  'l6o-face-035': { lesson: '04-03-l6-outpaint', dir: 'l6o-face-035', pattern: /^l6o-face-035_.*\.png$/ },
  'l6o-handfix-result': { lesson: '04-03-l6-outpaint', dir: 'l6o-handfix-result', pattern: /^l6o-handfix-result_.*\.png$/ },

  'l7-basic-guider': { lesson: '05-01-l7-custom-sampler', dir: 'l7-basic-guider', pattern: /^l7-basic-guider_.*\.png$/ },
  'l7-shift-3': { lesson: '05-02-l7-shift-guidance', dir: 'l7-shift-3', pattern: /^s3_.*\.png$/ },
  'l7-shift-5': { lesson: '05-02-l7-shift-guidance', dir: 'l7-shift-5', pattern: /^s5_.*\.png$/ },
  'l7-shift-7': { lesson: '05-02-l7-shift-guidance', dir: 'l7-shift-7', pattern: /^s7_.*\.png$/ },
  'l7-apg': { lesson: '05-02-l7-shift-guidance', dir: 'l7-apg', pattern: /^l7-apg_.*\.png$/ },
  // 05-02 学习者真出图拼的结果图（票 43，2026-12-11）：shift 1536² 交付物、APG / CFG 覆盖 挂与不挂并排（左不挂右挂）、NAG 三张并排（三格逐像素相同）；l7-nag 已从课文删掉、MAP 行也删（webp 从 git 找得回）
  'l7g-shift-1536': { lesson: '05-02-l7-shift-guidance', dir: 'l7g-shift-1536', pattern: /^l7g-shift-1536_.*\.png$/ },
  'l7g-apg-pair': { lesson: '05-02-l7-shift-guidance', dir: 'l7g-apg-pair', pattern: /^l7g-apg-pair_.*\.png$/ },
  'l7g-cfg6-pair': { lesson: '05-02-l7-shift-guidance', dir: 'l7g-cfg6-pair', pattern: /^l7g-cfg6-pair_.*\.png$/ },
  'l7g-nag-triplet': { lesson: '05-02-l7-shift-guidance', dir: 'l7g-nag-triplet', pattern: /^l7g-nag-triplet_.*\.png$/ },

  // 05-03 的 l8-loop：2026-12-12 票 46 换成学习者 3 轮循环真出的 L8_loop_00001_.png（1544 × 512，Round 1/2/3 = 1280²/1600²/2000²）；11-28 旧版 figures-out/l8-loop/grid_00001_.png 上印错 2048，留在原处不再进站
  'l8-loop': { lesson: '05-03-l8-compare-loop', dir: 'l8-loop-46', pattern: /^l8-loop-46_00001_\.png$/ },
  // 05-04 的 l8-pipeline-final：2026-12-12 票 49 用学习者成品流程 v1 真出的 Anima/v1_s42/final_00001_.png（2048 × 2048，对 walk48/products/v1_s42_final_00001_.png 0 差，内嵌 prompt / workflow）补上原有待补图
  'l8-pipeline-final': { lesson: '05-04-l8-pipeline', dir: 'l8-pipeline-final', pattern: /^l8-pipeline-final_00001_\.png$/ },
  // ---- B 类：需要额外模型（figures.py 的 l1 / l3b / l4b / l5 / l6b / l7b / l8b 组）
  'l1-turbo-vs-full': { lesson: '01-02-l1-controllable', dir: 'l1-turbo-vs-full', pattern: /^l1-turbo-vs-full_.*\.png$/ },
  'l1-lora-strength': { lesson: '01-02-l1-controllable', dir: 'l1-lora-strength', pattern: /^l1-lora-strength_.*\.png$/ },
  'l1-ratio-2-3': { lesson: '01-02-l1-controllable', dir: 'l1-ratio-2-3', pattern: /^l1-ratio-2-3_.*\.png$/ },
  'l3-turbo-draft': { lesson: '03-01-l3-img2img', dir: 'l3b-two-stage', pattern: /^l3b-turbo-draft_.*\.png$/ },
  'l3-aesthetic-final': { lesson: '03-01-l3-img2img', dir: 'l3b-two-stage', pattern: /^l3b-aesthetic-final_.*\.png$/ },
  'l3-latent-refine': { lesson: '03-01-l3-img2img', dir: 'l3b-two-stage', pattern: /^l3b-latent-refine_.*\.png$/ },
  'l3-lora-strength': { lesson: '03-02-l3-lora', dir: 'l3b-lora-strength', pattern: /^l3b-lora-strength_.*\.png$/ },
  'l4-route-a': { lesson: '03-04-l4-upscale', dir: 'l4b', pattern: /^l4b-route-a_.*\.png$/ },
  'l4-route-c': { lesson: '03-04-l4-upscale', dir: 'l4b', pattern: /^l4b-route-c_.*\.png$/ },
  'l4-highres-lora': { lesson: '03-05-l4-large', dir: 'l4b-highres-lora', pattern: /^l4b-highres-lora_.*\.png$/ },
  // 04-01 的 l5-canny-control / l5-canny-result：2026-12-06 票 31 重出的那组（_00003_；控制图和 _00002_ 逐像素相同，拼接图右半 = strength 1.0 那张，11-28 那版右半接的是 0.8 那支，两轴评审核出来重出）。
  // 编号钉在 pattern 里：findSource 现在遇到没钉编号又匹配到多个文件的 pattern 会报错（重出过图就把编号钉进来，或删掉旧的）
  'l5-canny-control': { lesson: '04-01-l5-lllite', dir: 'l5b', pattern: /^l5b-canny-control_00003_.*\.png$/ },
  'l5-canny-result': { lesson: '04-01-l5-lllite', dir: 'l5b', pattern: /^l5b-canny-compare_00003_.*\.png$/ },
  // 04-01 的 l5-strength：2026-12-06 起换成学习者照课文扫描出的三张各缩 512 拼的（票 31，figures-out/l5-strength-scan/，嵌扫描那次的 prompt / workflow），figures.py 的 fig_l5 不再出这张
  'l5-strength': { lesson: '04-01-l5-lllite', dir: 'l5-strength-scan', pattern: /^l5-strength-scan_.*\.png$/ },
  // 04-01 的两张深度对照：前端走 Run 栏「运行」真出的（票 31；深度图是蓝图的 IMAGE 经临时 保存图像 存的，成图是 Anima/L5_depth_00001_；都和起草时 API 直出的 probe30 两张逐字节相同）
  'l5-depth-control': { lesson: '04-01-l5-lllite', dir: 'l5-depth-control', pattern: /^l5-depth-control_.*\.png$/ },
  'l5-depth-result': { lesson: '04-01-l5-lllite', dir: 'l5-depth-result', pattern: /^l5-depth-result_.*\.png$/ },
  'l7-two-stage': { lesson: '05-01-l7-custom-sampler', dir: 'l7b', pattern: /^l7b-two-stage_.*\.png$/ },
  'l7-vs-oneshot': { lesson: '05-01-l7-custom-sampler', dir: 'l7b', pattern: /^l7b-vs-oneshot_.*\.png$/ },
  'l8-grid': { lesson: '05-03-l8-compare-loop', dir: 'l8b-grid', pattern: /^l8b-grid_.*\.png$/ },
};

/** 站内副本的最大长边与质量；原图另存 Releases。个别图（界面截图）在 MAP 里单独给 edge */
const MAX_EDGE = 1600;
const QUALITY = 82;

function findSource(id) {
  const { dir, pattern } = MAP[id];
  const d = join(OUT, dir);
  if (!existsSync(d)) return null;
  const hits = readdirSync(d).filter((n) => pattern.test(n)).sort();
  // 重出过图时同一前缀会有 _00002_ / _00003_ 好几张，排序第一个永远是旧的：没钉编号就报错，逼着重出的人钉编号（或删旧的）
  const pinned = /_\d{5}_/.test(pattern.source);
  if (hits.length > 1 && !pinned) {
    throw new Error(`MAP['${id}'] 的 pattern 没钉编号，却匹配到多个文件：${hits.join(', ')}——把编号钉进 pattern（如 l5-canny-result），或删掉旧的`);
  }
  const f = hits[0];
  return f ? join(d, f) : null;
}

async function convert(id, src) {
  mkdirSync(DEST, { recursive: true });
  const dst = join(DEST, `${id}.webp`);
  const edge = MAP[id].edge || MAX_EDGE;
  await sharp(src).rotate().resize({ width: edge, height: edge, fit: 'inside', withoutEnlargement: true })
    .webp({ quality: QUALITY, effort: 6 }).toFile(dst);
  const meta = await sharp(dst).metadata();
  return { dst, width: meta.width, height: meta.height };
}

function lessonFile(name) {
  const f = readdirSync(LESSONS).find((n) => n.startsWith(name) && n.endsWith('.md'));
  if (!f) throw new Error(`lesson not found: ${name}`);
  return join(LESSONS, f);
}

/** 在 frontmatter 的 `  - id: <id>` 后面（caption 之前）插入 src 行；已有 src 则按新值覆盖 */
function writeSrc(id, relSrc) {
  const file = lessonFile(MAP[id].lesson);
  const text = readFileSync(file, 'utf8');
  const lines = text.split('\n');
  const at = lines.findIndex((l) => l === `    id: ${id}` || l === `  - id: ${id}`);
  if (at < 0) throw new Error(`${id}: no "id: ${id}" line in ${file}`);
  const indent = lines[at].startsWith('  - id') ? '    ' : '    ';
  const next = lines[at + 1] ?? '';
  const srcLine = `${indent}src: ${relSrc}`;
  if (/^\s+src:/.test(next)) lines[at + 1] = srcLine;
  else lines.splice(at + 1, 0, srcLine);
  writeFileSync(file, lines.join('\n'));
}

const args = process.argv.slice(2);
if (args.includes('--dump-map')) {
  // 给 embed_all.py 用：图 id → 源 PNG 路径
  const out = {};
  for (const id of Object.keys(MAP)) {
    const src = findSource(id);
    if (src) out[id] = src;
  }
  console.log(JSON.stringify(out, null, 1));
  process.exit(0);
}
const only = new Set(args.filter((a) => !a.startsWith('--')));
const ids = Object.keys(MAP).filter((id) => only.size === 0 || only.has(id));

let missing = [];
const rows = [];
for (const id of ids) {
  const src = findSource(id);
  if (!src) { missing.push(id); continue; }
  let info = null;
  if (!args.includes('--check')) info = await convert(id, src);
  if (!args.includes('--convert') && !args.includes('--check')) writeSrc(id, `../../assets/figures/${id}.webp`);
  rows.push({ id, src: src.replace(OUT + '/', ''), ...info });
}
for (const r of rows) console.log(`${r.id.padEnd(18)} ${String(r.src).padEnd(40)} ${r.dst ? `→ ${r.width}×${r.height}` : ''}`);
if (missing.length) {
  console.log(`\n缺源文件（${missing.length}）：${missing.join(', ')}`);
  process.exitCode = 1;
}
