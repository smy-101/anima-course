/**
 * 05-04（L8 搭一条成品流水线，票 49）全部 147 张图（145 张 l8p-* + 原有 l8-pipeline-canvas / l8-pipeline-final）的拍图条目与辅助函数。
 * 由 scripts/figures/screenshots.mjs 通过 createL8pModule(ctx) 接入（143 个 FIGURES 条目 + 3 张 extra + 1 张 saveResult('l8-pipeline-final') = 147）。
 */
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync, copyFileSync } from 'node:fs';
import { join } from 'node:path';
import {
  l8pInpaintStage, l8pInpaintBlueprint, l8pPipeStage, l8pInpaintFinal, l8pPipeFinal,
  PROMPT_INP, PREFIX_CHECK, PREFIX_DRAFT, PREFIX_FINAL, PREFIX_CROP,
  NOTE_TEXT_L8P, INP, INP_INNER_POS, P, P_POS,
} from './l8p-stage.mjs';

export function createL8pModule(ctx) {
  const {
    ROOT, OUTPUT_DIR, USER_DIR, INPUT_DIR, SITE, VP, VP_TALL, CANVAS_MIN, C, TABC, MASKD, MASK_THICK,
    sleep, stage, rects, shot, cropAround, l4lCrop, insideClip, union, l6Rects, l6Around, searchClip,
    pin, pinBeside, rowPin, dotPin, label, N, W, S, spanScaleG, centerOnG, setView, blurWidget,
    settle, settleBlank, hideOverlays, clickBlank, openWorkflowPanel, clickWorkflowRow, closeSidebarPanel,
    openTabMenu, clickBreadcrumbRoot, openSearchAt, searchRows, dragLinkG, typeWidget, selectComboL4,
    openImagePicker, pickImage, clickRun, waitHistory, outputFiles, assertQueueEmpty,
    resetCountersA, liveInKey, clickmodSelectL8a, renameNodeL8a, bypassToggleL8a, clickAdvancedRealL8a,
    dragNodeToL8a, pixelDiffL7a, saveResult, pngTexts, pngSize, sha256Sync, listWorkflows, stitchPair,
    closeWorkflowTabs, pageSource, labL8a, labScan, scrollToToolbar, typeInto, captureLab, l7aDialog,
    clickPlusT2T, setThicknessL6, paintFaceL6, closeSeedMenu, historyIds,
  } = ctx;

  const VP_L8P = [2600, 1000];
  const G = 'window.__shot.activeGraph()';
  const MASK_BTN = (t) => `[...(${MASKD}).querySelectorAll('button')].find((b) => b.innerText.trim() === ${JSON.stringify(t)})`;

  const L8P_L6_SRC = join(ROOT, 'figures-out', 'coldrun', 'l6xx', 'baseline', 'L6-built-r3.json');
  const L8P_L6_SHA = '8dd87b6401bd065327d6d540decd141246beb85e8d22a8ca8bf4df9eca050b97';
  const L8P_SHOOT_DIR = join(ROOT, 'figures-out', 'coldrun', 'l8px', 'shoot49');
  const L8P_BASE_DIR = join(ROOT, 'figures-out', 'coldrun', 'l8px', 'baseline');
  const L8P_WALK48_PROD = join(ROOT, 'figures-out', 'coldrun', 'l8px', 'walk48', 'products');
  const L8P_SIDECAR = join(L8P_SHOOT_DIR, 'sidecar-49.json');
  const L8P_INP_BP_SERVER = join(USER_DIR, 'subgraphs', 'Anima Inpaint.json');
  const L8P_INP_BP_OURS = join(L8P_BASE_DIR, 'Anima-Inpaint-49-real.json');

  const products = [], deferred = [], deferredDirs = [];
  let wfBaseline = null;
  let installedFiles = [];
  let installedBp = false;

  const readSidecarL8p = () => (existsSync(L8P_SIDECAR) ? JSON.parse(readFileSync(L8P_SIDECAR, 'utf8')) : {});
  const writeSidecarL8p = (patch) => {
    mkdirSync(L8P_SHOOT_DIR, { recursive: true });
    const next = { ...readSidecarL8p(), ...patch };
    writeFileSync(L8P_SIDECAR, JSON.stringify(next, null, 2));
    return next;
  };
  const currentClipspace = () => readSidecarL8p().clipspace || null;

  /** 安装起点 L6.json、或已保存的 L6_inpaint_sub / Pipeline v1、或本课发布的 Anima Inpaint 蓝图；收尾由 removeL8p 删净 */
  async function installL8p({ l6 = false, savedInpaint = false, savedPipe = false, inpaintBp = false, expectNewFiles = [] } = {}) {
    const before = await listWorkflows();
    wfBaseline = before;
    installedFiles = [...expectNewFiles];
    mkdirSync(join(USER_DIR, 'workflows'), { recursive: true });
    if (l6) {
      if (before.includes('L6.json')) throw new Error('workflows/ 里已有 L6.json，不覆盖');
      const got = sha256Sync(L8P_L6_SRC);
      if (got !== L8P_L6_SHA) throw new Error(`起点 L6-built-r3.json 的 sha256 是 ${got}，不是 8dd87b64…`);
      copyFileSync(L8P_L6_SRC, join(USER_DIR, 'workflows', 'L6.json'));
      installedFiles.push('L6.json', 'L6_inpaint_sub.json');
    }
    if (savedInpaint) {
      if (before.includes('L6_inpaint_sub.json')) throw new Error('workflows/ 里已有 L6_inpaint_sub.json，不覆盖');
      writeFileSync(join(USER_DIR, 'workflows', 'L6_inpaint_sub.json'), JSON.stringify(l8pInpaintStage(38, { clipspaceImage: currentClipspace() }), null, 2));
      installedFiles.push('L6_inpaint_sub.json');
    }
    if (savedPipe) {
      if (before.includes('Pipeline v1.json')) throw new Error('workflows/ 里已有 Pipeline v1.json，不覆盖');
      writeFileSync(join(USER_DIR, 'workflows', 'Pipeline v1.json'), JSON.stringify(l8pPipeStage(savedPipe === true ? 128 : savedPipe), null, 2));
      installedFiles.push('Pipeline v1.json');
    }
    if (inpaintBp) {
      if (existsSync(L8P_INP_BP_SERVER)) throw new Error('subgraphs/ 里已有 Anima Inpaint.json，不覆盖');
      mkdirSync(join(USER_DIR, 'subgraphs'), { recursive: true });
      if (existsSync(L8P_INP_BP_OURS)) copyFileSync(L8P_INP_BP_OURS, L8P_INP_BP_SERVER);
      else writeFileSync(L8P_INP_BP_SERVER, JSON.stringify(l8pInpaintBlueprint(), null, 2));
      installedBp = true;
    }
  }
  async function removeL8p({ removeInpaintBp = false } = {}) {
    for (const f of [...new Set(installedFiles)]) {
      const p = join(USER_DIR, 'workflows', f);
      if (f === 'L6.json' && existsSync(p)) {
        const g = sha256Sync(p);
        if (g !== L8P_L6_SHA) throw new Error(`L6.json 删前 sha256 变了：${g}`);
      }
      rmSync(p, { force: true });
    }
    installedFiles = [];
    if (installedBp || removeInpaintBp) {
      rmSync(L8P_INP_BP_SERVER, { force: true });
      installedBp = false;
    }
    const after = await listWorkflows();
    if (wfBaseline && JSON.stringify(after) !== JSON.stringify(wfBaseline)) {
      console.log(`\n  ⚠ workflows/ 列表没回到开跑前：${JSON.stringify(after)}`);
    }
    wfBaseline = null;
  }

  /** 断言当前活动图（顶层或子图内）任意两节点的 DOM 矩形（含 30 px 标题带）0 重叠 */
  async function assertNoOverlapL8p(page, { graph = 'app.graph', ignorePairs = [] } = {}) {
    const r = JSON.parse(await page.evaluate(`JSON.stringify((() => {
      const g = ${graph};
      const ds = { s: app.canvas.ds.scale, ox: app.canvas.ds.offset[0], oy: app.canvas.ds.offset[1] };
      const rects = g._nodes.map((n) => {
        const d = window.__shot.nodeRect(String(n.id));
        return d ? { id: String(n.id), type: n.type, l: (d.x / ds.s) - ds.ox, t: (d.y / ds.s) - ds.oy, r: ((d.x + d.w) / ds.s) - ds.ox, b: ((d.y + d.h) / ds.s) - ds.oy } : null;
      }).filter(Boolean);
      const ign = new Set(${JSON.stringify(ignorePairs.map((p) => [...p].sort().join('|')))});
      const key = (a, b) => [a, b].sort().join('|');
      const overlaps = [];
      for (let i = 0; i < rects.length; i++) for (let j = i + 1; j < rects.length; j++) {
        const a = rects[i], b = rects[j];
        if (ign.has(key(a.id, b.id))) continue;
        const ox = Math.min(a.r, b.r) - Math.max(a.l, b.l), oy = Math.min(a.b, b.b) - Math.max(a.t, b.t);
        if (ox > 0 && oy > 0) overlaps.push({ a: a.id + ':' + a.type, b: b.id + ':' + b.type, ox: +ox.toFixed(1), oy: +oy.toFixed(1) });
      }
      return { overlaps, n: rects.length };
    })())`));
    if (r.overlaps.length) throw new Error(`05-04 节点摆位相叠（按界面实量）：${JSON.stringify(r.overlaps)}`);
    return r.n;
  }

  /** 读当前活动子图的完整量测（Canvas 画的 inputNode / outputNode 槽屏幕坐标 + 节点矩形 + 右侧面板） */
  async function l8pInside(page) {
    return JSON.parse(await page.evaluate(`JSON.stringify((() => {
      const P = window.__shot;
      const ws = app.extensionManager.workflow;
      const sg = ws.activeSubgraph;
      if (!sg) return null;
      const inn = sg.inputNode, on = sg.outputNode;
      const ds = app.canvas.ds;
      const cr = app.canvas.canvas.getBoundingClientRect();
      const toS = (pt) => ({ x: cr.left + (pt[0] + ds.offset[0]) * ds.scale, y: cr.top + (pt[1] + ds.offset[1]) * ds.scale });
      const posOf = (s) => s._pos || s.pos;
      return {
        isSub: ws.isSubgraphActive,
        name: sg.name,
        scale: ds.scale,
        offset: [...ds.offset],
        inSlots: inn ? inn.slots.map((s, idx) => ({
          idx, name: s.name, label: s.label ?? null, localized: s.localized_name ?? null,
          linkIds: [...(s.linkIds || [])], screen: toS(posOf(s)),
          brCenter: s.boundingRect ? toS([s.boundingRect[0] + s.boundingRect[2] / 2, s.boundingRect[1] + s.boundingRect[3] / 2]) : toS(posOf(s)),
        })) : [],
        inEmpty: inn?.emptySlot ? { screen: toS(posOf(inn.emptySlot)) } : null,
        outSlots: on ? on.slots.map((s, idx) => ({ idx, name: s.name, label: s.label ?? null, localized: s.localized_name ?? null, linkIds: [...(s.linkIds || [])], screen: toS(posOf(s)) })) : [],
        outEmpty: on?.emptySlot ? { screen: toS(posOf(on.emptySlot)) } : null,
        inputs: sg.inputs.map((i) => ({ name: i.name, label: i.label ?? null })),
        outputs: sg.outputs.map((o) => ({ name: o.name, label: o.label ?? null, linkIds: [...(o.linkIds || [])] })),
        innerNodes: sg._nodes.length,
        innerLinks: sg.links.size,
        right: P.t2tPanelRect(),
        crumbs: !!document.querySelector('[data-testid=subgraph-breadcrumb-item-root]')?.getBoundingClientRect().width,
        crumbText: (document.querySelector('[data-testid=subgraph-breadcrumb]')?.innerText || '').replace(/\\s+/g, ' '),
        sel: P.selectedIds(),
        ov: P.overlays().map((o) => o.text.slice(0, 30)),
      };
    })())`));
  }
  const inBracketRectL8p = (s) => ({
    x: s.inSlots[0].screen.x - 220 * s.scale - 16,
    y: s.inSlots[0].screen.y - 18,
    w: 220 * s.scale + 36,
    h: (s.inEmpty ? s.inEmpty.screen.y : s.inSlots.at(-1).screen.y) - s.inSlots[0].screen.y + 38,
  });
  const outBracketRectL8p = (s) => ({
    x: s.outSlots[0].screen.x - 14,
    y: s.outSlots[0].screen.y - 16,
    w: 14 + 12 + 115 * s.scale,
    h: (s.outEmpty ? s.outEmpty.screen.y : s.outSlots.at(-1).screen.y) - s.outSlots[0].screen.y + 32,
  });

  const l8pInpaintTab = 'L6_inpaint_sub';
  const l8pPipeTab = 'Pipeline v1';

  /** 摆好顶层画面（kind: 'inp' | 'pipe'） */
  async function l8pView(page, kind, step, ids = null, { scale = null, vw = VP, shift = [0, 0], view = null, panel = false, clipspaceImage = undefined, checkOverlap = true } = {}) {
    const wf = kind === 'inp' ? l8pInpaintStage(step, { clipspaceImage: clipspaceImage === undefined ? currentClipspace() : clipspaceImage }) : l8pPipeStage(step);
    const tab = kind === 'inp' ? l8pInpaintTab : l8pPipeTab;
    await stage(page, wf, tab, { panel });
    await resetCountersA(page, wf);
    if (ids) {
      const s = scale ?? Math.min(1, await spanScaleG(page, ids, vw));
      await centerOnG(page, ids, { scale: s, vw, shift });
    } else if (view) await setView(page, view);
    await blurWidget(page);
    if (!ids) await settleBlank(page, vw[0] - 150, vw[1] - 80, vw);
    if (checkOverlap) await assertNoOverlapL8p(page);
    return page.evaluate(`app.canvas.ds.scale`);
  }

  /** 摆好某步并进入子图（nodeId: 46） */
  async function l8pInnerView(page, kind, step, ids = null, { scale = null, vw = VP, shift = [0, 0], panel = false } = {}) {
    const wf = kind === 'inp' ? l8pInpaintStage(step) : l8pPipeStage(step);
    const tab = kind === 'inp' ? l8pInpaintTab : l8pPipeTab;
    await stage(page, wf, tab, { panel });
    await resetCountersA(page, wf);
    await page.evaluate(`(() => { const n = app.graph._nodes.find((x) => String(x.id) === '46'); app.canvas.openSubgraph(n.subgraph); return true; })()`);
    await sleep(1000);
    await hideOverlays(page);
    if (ids) {
      const s = scale ?? Math.min(1, await spanScaleG(page, ids, vw, G));
      await centerOnG(page, ids, { scale: s, vw, shift, g: G });
    }
    await blurWidget(page);
    await assertNoOverlapL8p(page, { graph: G });
    return l8pInside(page);
  }

  /** 第 1–4 步真实走一遍：打开 L6 → 收面板 → 另存 L6_inpaint_sub → Ctrl 多选删 8 个节点 */
  async function l8pSteps1to4(page, stop = 4) {
    await hideOverlays(page);
    await page.call('rightPanel', false);
    await openWorkflowPanel(page);
    await clickWorkflowRow(page, 'L6', 11);
    await hideOverlays(page);
    await page.parkMouse(1500, 900);
    const open = await rects(page, `({ row: P.workflowRow('L6'), panel: P.domRect('[data-testid=workflows-sidebar]'), tabs: P.tabs(), active: app.extensionManager.workflow.activeWorkflow?.path, nodes: app.graph._nodes.length, scale: app.canvas.ds.scale })`);
    if (!/L6\.json$/.test(open.active || '') || open.nodes !== 11 || !open.row) throw new Error('打开 L6 后状态不对：' + JSON.stringify(open));
    console.log(`\n  打开 L6：${open.nodes} 节点，${(open.scale * 100).toFixed(0)}%`);
    if (stop === 1) return { open };
    await closeSidebarPanel(page);
    await hideOverlays(page);
    await page.parkMouse(1500, 950);
    if (stop === 2) return { open };
    const menu = await openTabMenu(page, 'L6');
    await page.click(menu.item.x + menu.item.w / 2, menu.item.y + menu.item.h / 2);
    const dlg = await page.call('waitOverlay', '^\\[role=dialog\\].*保存工作流', 5000);
    if (!dlg) throw new Error('点「另存为」后没有保存对话框');
    await page.parkMouse(800, 900); await sleep(400);
    await page.insertText('L6_inpaint_sub'); await sleep(300);
    const dr = await rects(page, `(() => { const P = window.__shot; const d = document.querySelector('[role=dialog]'); const i = d?.querySelector('input'); return { dlg: P.rect(d), input: P.rect(i), ok: P.rect(P.byText(/^确认$/, d)), val: i?.value }; })()`);
    const dlgPng = await shot(page, cropAround(dr.dlg, { pad: 120, minW: 700, minH: 420 }, VP), 'l8p-l6-saved-as-dlg', [pin(dr.input.right - 24, dr.input.y + dr.input.h / 2, '①'), pin(dr.ok.right - 24, dr.ok.y + dr.ok.h / 2, '②')]);
    await page.key('Enter'); await sleep(1200);
    await hideOverlays(page); await page.parkMouse(1500, 900);
    const saved = await rects(page, `({ tabs: P.tabs(), t6: P.tabRect('L6'), tNew: P.tabRect('L6_inpaint_sub'), active: app.extensionManager.workflow.activeWorkflow?.path, nodes: app.graph._nodes.length, ov: P.overlays().map((o) => o.text.slice(0, 40)) })`);
    if (!/L6_inpaint_sub\.json$/.test(saved.active || '') || saved.nodes !== 11 || !saved.tNew || !saved.t6) throw new Error('另存 L6_inpaint_sub 后不对：' + JSON.stringify(saved));
    if (stop === 3) return { open, saved, dlgPng };
    await page.call('deselect');
    // 先点 画板 (#100)，再 Ctrl 点其余 7 个
    const t100 = await rects(page, `P.titleRect('100')`);
    await page.click(t100.x + t100.w / 2, t100.y + t100.h / 2); await sleep(300);
    await clickmodSelectL8a(page, [96, 97, 98, 99, 101, 102, 56]);
    const sel = await rects(page, `P.selectedIds()`);
    if (sel.length !== 8) throw new Error(`Ctrl 多选应为 8 个，实得 ${sel.length}：${JSON.stringify(sel)}`);
    await page.key('Delete'); await sleep(900);
    const after = await rects(page, `(() => { const g = app.graph; const sg = g._nodes.find((x) => String(x.id) === '46'); const imgIn = sg.inputs.find((i) => i.name === 'image'); return { count: g._nodes.length, ids: g._nodes.map((n) => String(n.id)).sort((a, b) => Number(a) - Number(b)), imgFrom: imgIn?.link != null ? String(g.links.get(imgIn.link)?.origin_id) : null, maskLink: sg.inputs.find((i) => i.name === 'mask')?.link ?? null, latLink: sg.inputs.find((i) => i.name === 'latent_image')?.link ?? null }; })()`);
    if (after.count !== 3 || after.ids.join() !== '46,48,51' || after.imgFrom !== '51' || after.maskLink != null || after.latLink != null) throw new Error(`删完 8 个节点后不对：${JSON.stringify(after)}`);
    console.log(`\n  删 8 个节点 → 剩 ${after.ids.join(',')}，#46.image 自动接回 #51`);
    return { open, saved, after };
  }

  /** 点节点底部「进入子图」（真实点击） */
  async function enterSubgraphRealL8p(page, nodeId = 46) {
    const b = await rects(page, `(() => { const b = [...document.querySelectorAll('[data-node-id="${nodeId}"] button')].find((b) => /进入子图/.test(b.innerText || '')); return b ? P.center(b) : null; })()`);
    if (!b) throw new Error(`子图节点 ${nodeId} 底部没有「进入子图」`);
    await page.click(b.x, b.y);
    const t0 = Date.now();
    while (!(await page.evaluate(`app.extensionManager.workflow.isSubgraphActive`))) {
      if (Date.now() - t0 > 10000) throw new Error('点「进入子图」10 秒后还在外层');
      await sleep(200);
    }
    await sleep(1400);
    await hideOverlays(page);
    await page.parkMouse(1500, 950); await sleep(300);
    const s = await l8pInside(page);
    console.log(`\n  进入子图 ${s.name}：${(s.scale * 100).toFixed(0)}%，${s.innerNodes} 节点，面包屑「${s.crumbText}」`);
    return s;
  }

  /** 在输入括号的指定行上真右键 → 点英文 LiteGraph 菜单 `Remove Slot`（红字），核少一行 */
  async function removeInputSlotL8p(page, slotName, { showMenuShot = null } = {}) {
    const before = await l8pInside(page);
    const row = before.inSlots.find((s) => s.name === slotName);
    if (!row) throw new Error(`输入括号里没有 ${slotName}：${JSON.stringify(before.inSlots.map((x) => x.name))}`);
    // 用 LiteGraph slot 自身的 boundingRect 中心（真实 hit-test 区域）右键
    let menu = null;
    for (const pt of [row.brCenter, { x: row.screen.x - 16, y: row.screen.y }, row.screen]) {
      await page.rightClick(pt.x, pt.y);
      await sleep(600);
      menu = await rects(page, `(() => { const P = window.__shot; const els = [...document.querySelectorAll('.litemenu-entry, [role=menuitem]')].filter((e) => e.getBoundingClientRect().height > 0); const rem = els.find((e) => /^Remove Slot$/.test((e.innerText || '').trim())); return rem ? { rem: P.rect(rem), items: els.map((e) => (e.innerText || '').trim()), box: P.rect(rem.closest('.litecontextmenu, [role=menu]') || rem.parentElement) } : null; })()`);
      if (menu) break;
      await page.key('Escape'); await sleep(300);
    }
    if (!menu) throw new Error(`在输入括号 ${slotName} 右键后没出现 Remove Slot 菜单`);
    console.log(`\n  右键 ${slotName} 菜单：${menu.items.join(' / ')}`);
    let menuPng = null;
    if (showMenuShot) {
      menuPng = await shot(page, insideClip(before, union(inBracketRectL8p(before), menu.box), { pad: 50, minW: 800, minH: 460 }), showMenuShot, [
        { kind: 'box', x: menu.rem.x - 3, y: menu.rem.y - 3, w: menu.rem.w + 6, h: menu.rem.h + 6, color: C.amber },
        pinBeside(menu.rem, '①', C.amber, 'right'),
      ]);
    }
    await page.click(menu.rem.x + menu.rem.w / 2, menu.rem.y + menu.rem.h / 2);
    await sleep(800);
    await page.parkMouse(1500, 950); await page.call('nextFrame');
    const after = await l8pInside(page);
    if (after.inSlots.length !== before.inSlots.length - 1 || after.inSlots.some((x) => x.name === slotName)) {
      throw new Error(`Remove Slot ${slotName} 后括号不对：${JSON.stringify(after.inSlots.map((x) => x.name))}`);
    }
    console.log(`\n  Remove Slot ${slotName}：剩 ${after.inSlots.length} 行（${after.inSlots.map((x) => x.name).join(', ')}）`);
    return { before, after, menuPng };
  }

  /** 在当前活动图（顶层或子图内）双击搜类名并放下到 dropPos（支持普通节点和蓝图节点） */
  async function addNodeL8p(page, { graph = 'app.graph', typeName, searchQuery = typeName, expectType = typeName, dropPos, around = [], vw = VP, maxScale = 1, newSize = [270, 120], isBlueprint = false, captureSearchId = null } = {}) {
    await hideOverlays(page);
    const { want, scale } = await l6Around(page, dropPos, around, vw, maxScale, graph, newSize);
    await page.call('place', scale, [(want[0] + want[2]) / 2, (want[1] + want[3]) / 2], [56 + (vw[0] - 56) / 2, 44 + (vw[1] - 44) / 2]);
    const { at } = await openSearchAt(page, dropPos, vw);
    const beforeIds = await page.evaluate(`${graph}._nodes.map((n) => String(n.id))`);
    await page.insertText(searchQuery); await sleep(900);
    let searchPng = null;
    if (captureSearchId) {
      const sr = await searchRows(page);
      console.log(`\n  搜「${searchQuery}」：${sr.rows.map((q) => q.t.slice(0, 60)).join(' | ')}`);
      await page.parkMouse(120, 990); await page.call('nextFrame');
      searchPng = await shot(page, searchClip(sr.d), captureSearchId, [{ kind: 'box', x: sr.rows[0].r.x - 3, y: sr.rows[0].r.y - 3, w: sr.rows[0].r.w + 6, h: sr.rows[0].r.h + 6, color: C.amber }]);
      await page.call('annotate', []);
      await page.evaluate(`document.querySelector('[role=dialog] input')?.focus(); true`);
      await page.mouse('mouseMoved', at.x, at.y); await sleep(200);
    }
    await page.key('Enter'); await sleep(900);
    const added = JSON.parse(await page.evaluate(`JSON.stringify((() => { const g = ${graph}; const prev = new Set(${JSON.stringify(beforeIds)}); const n = g._nodes.find((x) => !prev.has(String(x.id))); return n ? { id: String(n.id), type: n.type, title: n.title || '', pos: [...n.pos], scale: app.canvas.ds.scale, sgName: n.subgraph?.name || null } : null; })())`));
    if (!added) throw new Error(`回车后没加上 ${searchQuery}`);
    if (!isBlueprint && expectType && added.type !== expectType) throw new Error(`回车后加上的是 ${added.type}，不是 ${expectType}`);
    if (isBlueprint && added.sgName !== searchQuery) throw new Error(`回车后加上的蓝图不是 ${searchQuery}：${JSON.stringify(added)}`);
    const dx = (dropPos[0] - added.pos[0]) * added.scale, dy = (dropPos[1] - added.pos[1]) * added.scale;
    const target = { x: at.x + dx, y: at.y + dy };
    if (target.x < 60 || target.y < 50 || target.x > vw[0] - 20 || target.y > vw[1] - 70) {
      // 若落点贴边，直接点击当前鼠标位然后用 dragNodeToL8a 或就地落位再移
      await page.click(at.x, at.y); await sleep(500);
      await page.evaluate(`(() => { const n = ${graph}._nodes.find((x) => String(x.id) === '${added.id}'); n.pos = [${dropPos[0]}, ${dropPos[1]}]; app.canvas.setDirty(true, true); return true; })()`);
      await sleep(300);
    } else {
      await page.mouse('mouseMoved', at.x + dx / 2, at.y + dy / 2); await sleep(180);
      await page.mouse('mouseMoved', target.x, target.y); await sleep(260);
      await page.mouse('mouseMoved', target.x + 1, target.y + 1); await sleep(200);
      await page.click(target.x, target.y); await sleep(500);
    }
    const left = await settleBlank(page, Math.min(vw[0] - 120, Math.max(80, at.x + 160)), Math.min(vw[1] - 70, at.y + 240), vw);
    if (left.length) throw new Error(`放下 ${searchQuery} 后还有弹层：${JSON.stringify(left)}`);
    await assertNoOverlapL8p(page, { graph });
    console.log(`\n  搜放 ${searchQuery} → #${added.id}（${added.type}${added.sgName ? '/' + added.sgName : ''}）`);
    return { id: Number(added.id), added, searchPng };
  }

  /** 子图内部拖线：支持输入括号（fromBracket: slotName）、输出括号（toBracket: slotName）或普通节点间拖线 */
  async function dragInnerLinkL8p(page, id, step, { fromBracket = null, fromNode = null, fromSlot = 0, toBracket = null, toNode = null, toSlotName = null, toSlot = null, extraIds = [], vw = VP, pad = 90 } = {}) {
    const focusIds = [...extraIds];
    if (fromNode != null) focusIds.push(fromNode);
    if (toNode != null) focusIds.push(toNode);
    if (fromBracket) focusIds.push('-10');
    if (toBracket) focusIds.push('-20');
    await l8pInnerView(page, 'inp', step - 1, focusIds, { vw, shift: [0, 20] });
    const s0 = await l8pInside(page);
    let fromPt, outKey = null;
    if (fromBracket) {
      const sl = s0.inSlots.find((x) => x.name === fromBracket);
      if (!sl) throw new Error(`子图输入括号没有 ${fromBracket}`);
      fromPt = { x: sl.screen.x, y: sl.screen.y, w: 10, h: 10 };
    } else {
      outKey = `${fromNode}-out-${fromSlot}`;
      const r = await rects(page, S(outKey));
      if (!r) throw new Error(`子图里找不到 ${outKey}`);
      fromPt = r;
    }
    let toPt, inKey = null;
    if (toBracket) {
      const sl = s0.outSlots.find((x) => x.name === toBracket);
      if (!sl) throw new Error(`子图输出括号没有 ${toBracket}`);
      toPt = { x: sl.screen.x, y: sl.screen.y, w: 10, h: 10 };
    } else {
      const idx = toSlot != null ? toSlot : await page.evaluate(`(() => { const n = ${G}._nodes.find((x) => String(x.id) === '${toNode}'); return n.inputs.findIndex((i) => i.name === '${toSlotName}'); })()`);
      if (idx < 0) throw new Error(`子图节点 ${toNode} 没有输入口 ${toSlotName}`);
      inKey = `${toNode}-in-${idx}`;
      const r = await rects(page, S(inKey));
      if (!r) throw new Error(`子图里找不到 ${inKey}`);
      toPt = r;
    }
    const beforeLinks = s0.innerLinks;
    await page.drag(
      { x: fromPt.x + (fromBracket ? 0 : fromPt.w / 2), y: fromPt.y + (fromBracket ? 0 : fromPt.h / 2) },
      { x: toPt.x + (toBracket ? 0 : toPt.w / 2), y: toPt.y + (toBracket ? 0 : toPt.h / 2) },
      { steps: 24, hold: 600 },
    );
    await sleep(800);
    await page.parkMouse(vw[0] - 120, vw[1] - 60); await blurWidget(page); await page.call('nextFrame');
    const s1 = await l8pInside(page);
    if (s1.ov.length) { await page.key('Escape'); throw new Error(`子图拖线落空弹层：${JSON.stringify(s1.ov)}`); }
    // 核目标口已连上
    if (toBracket) {
      const sl = s1.outSlots.find((x) => x.name === toBracket);
      if (!sl?.linkIds.length) throw new Error(`子图连线到输出括号 ${toBracket} 失败`);
    } else {
      const linked = await page.evaluate(`(() => { const n = ${G}._nodes.find((x) => String(x.id) === '${toNode}'); const idx = ${toSlot != null ? toSlot : `n.inputs.findIndex((i) => i.name === '${toSlotName}')`}; const l = ${G}.links.get(n.inputs[idx].link); return l ? { o: String(l.origin_id), os: l.origin_slot } : null; })()`);
      const wantO = fromBracket ? '-10' : String(fromNode);
      if (!linked || linked.o !== wantO) throw new Error(`子图连线未接到 ${wantO}：${JSON.stringify({ linked, beforeLinks, afterLinks: s1.innerLinks })}`);
    }
    const color = (outKey && await page.call('slotColor', outKey)) || (fromBracket === 'mask' ? C.green : C.blue);
    const nodeRects = [];
    for (const nid of [fromNode, toNode, ...extraIds].filter((x) => x != null && x !== '-10' && x !== '-20')) {
      const nr = await rects(page, N(nid));
      if (nr) nodeRects.push(nr);
    }
    if (fromBracket) nodeRects.push(inBracketRectL8p(s1));
    if (toBracket) nodeRects.push(outBracketRectL8p(s1));
    const p1 = fromBracket ? pin(fromPt.x - 16, fromPt.y, '①', color) : dotPin(fromPt, '①', color);
    const p2 = toBracket ? pin(toPt.x + 26, toPt.y, '②', color) : dotPin(toPt, '②', color, 'left');
    console.log(`\n  子图连线：${fromBracket || fromNode} → ${toBracket || `${toNode}.${toSlotName ?? toSlot}`}（内层线 ${beforeLinks} → ${s1.innerLinks}）`);
    return shot(page, insideClip(s1, union(...nodeRects), { pad, minW: 900, minH: 500, vw }), id, [p1, p2]);
  }

  /** 顶层拖线近景（kind: 'inp' | 'pipe'） */
  async function dragOuterLinkL8p(page, id, kind, step, outKey, inNode, inNameOrIdx, { extraIds = [], outLinks = null, vw = VP, pad = 90, shift = [0, 30], scale = null, clipspaceImage = undefined, preAction = null } = {}) {
    const o = outKey.split('-')[0];
    const wf = kind === 'inp' ? l8pInpaintStage(step - 1, { clipspaceImage: clipspaceImage === undefined ? currentClipspace() : clipspaceImage }) : l8pPipeStage(step - 1);
    await stage(page, wf, kind === 'inp' ? l8pInpaintTab : l8pPipeTab);
    await resetCountersA(page, wf);
    if (preAction) await preAction();
    const inKey = typeof inNameOrIdx === 'number' ? `${inNode}-in-${inNameOrIdx}` : await liveInKey(page, inNode, inNameOrIdx);
    const sc = scale ?? Math.min(1, await spanScaleG(page, [o, inNode, ...extraIds], vw));
    await centerOnG(page, [o, inNode, ...extraIds], { scale: sc, vw, shift });
    await blurWidget(page);
    await dragLinkG(page, outKey, inKey, { outLinks, g: 'app.graph' });
    await page.parkMouse(Math.round(vw[0] / 2), vw[1] - 60);
    await blurWidget(page); await page.call('nextFrame');
    await assertNoOverlapL8p(page);
    const r = await rects(page, `{ a: ${N(o)}, b: ${N(inNode)}, out: ${S(outKey)}, inn: ${S(inKey)}${extraIds.map((i) => `, x${i}: ${N(i)}`).join('')} }`);
    const color = await page.call('slotColor', outKey) || C.blue;
    const ps = r.inn.x - (r.out.x + r.out.w) < 160
      ? [pin(r.out.x + r.out.w + 20, r.out.y - 18, '①', color), pin(r.inn.x - 20, r.inn.y + r.inn.h + 18, '②', color)]
      : [dotPin(r.out, '①', color), dotPin(r.inn, '②', color, 'left')];
    return shot(page, l4lCrop(union(...l6Rects(r)), { pad, minW: 900, minH: 500 }, vw), id, ps);
  }

  /** 顶层节点搜放近景 */
  async function placeNodeShotL8p(page, id, kind, step, typeName, nodeId, { searchQuery = typeName, dropPos = P_POS[nodeId], around = [], vw = VP, newSize = [270, 120], isBlueprint = false, captureSearchId = null, pinsFn = null } = {}) {
    await l8pView(page, kind, step - 1, null, { vw });
    const a = await addNodeL8p(page, { graph: 'app.graph', typeName, searchQuery, expectType: isBlueprint ? null : typeName, dropPos, around, vw, newSize, isBlueprint, captureSearchId });
    await centerOnG(page, [a.id, ...around], { scale: Math.min(0.95, await spanScaleG(page, [a.id, ...around], vw)), vw, shift: [0, 20] });
    await blurWidget(page); await page.parkMouse(vw[0] - 120, vw[1] - 60); await page.call('nextFrame');
    const r = await rects(page, `{ n: ${N(a.id)}${around.map((i) => `, x${i}: ${N(i)}`).join('')} }`);
    const pins = pinsFn ? await pinsFn(a.id, r) : [{ kind: 'box', x: r.n.x - 3, y: r.n.y - 3, w: r.n.w + 6, h: r.n.h + 6, color: C.green }];
    const placedPng = await shot(page, l4lCrop(union(...l6Rects(r)), { pad: 80, minW: 900, minH: 520 }, vw), id, pins);
    return a.searchPng ? stitchPair(a.searchPng, placedPng) : placedPng;
  }

  /** 顶层文本框 / 数字框真输入近景 */
  async function typeWidgetShotL8p(page, id, kind, step, nodeId, widgetName, text, { extraIds = [], vw = VP, pad = 100, expect = null, minW = 900, minH = 500, pinColor = C.green } = {}) {
    await l8pView(page, kind, step - 1, [nodeId, ...extraIds], { vw });
    await typeWidget(page, nodeId, widgetName, text, { expect });
    const left = await settleBlank(page, vw[0] - 150, vw[1] - 80, vw);
    if (left.length) throw new Error(`填完「${widgetName}」后还有弹层：${JSON.stringify(left)}`);
    const expr = `({ n: ${N(nodeId)}, w: ${W(nodeId, widgetName)}${extraIds.map((i) => `, x${i}: ${N(i)}`).join('')} })`;
    const r = await rects(page, expr);
    console.log(`\n  「${widgetName}」填成 ${JSON.stringify(await page.evaluate(`window.__shot.widget(${nodeId}, ${JSON.stringify(widgetName)})`))}`);
    return shot(page, l4lCrop(union(...l6Rects(r)), { pad, minW, minH }, vw), id, [...rowPin(r.w, '①', pinColor)]);
  }

  /** 顶层种子行选「固定值」（兼容 1.61.16 弹层选项是 <span> 或 <label>） */
  async function setSeedFixedL8p(page, nodeId) {
    const b = await rects(page, `{ btn: P.domRect('[data-node-id="${nodeId}"] [data-widget-name="seed"] button[data-testid=value-control]'), n: ${N(nodeId)} }`);
    if (!b.btn) throw new Error(`节点 ${nodeId} 的 seed 行没有控制按钮`);
    await page.click(b.btn.x + b.btn.w / 2, b.btn.y + b.btn.h / 2);
    const pop = await page.call('waitOverlay', '固定值.*递增值|递增值.*固定值', 5000);
    if (!pop) throw new Error(`点节点 ${nodeId} 种子控制按钮后没弹层`);
    await sleep(300);
    const hit = await rects(page, `(() => { const w = document.querySelector('[data-reka-popper-content-wrapper]'); const el = [...(w?.querySelectorAll('label, span, button, div') || [])].filter((e) => e.getBoundingClientRect().height > 0 && /^固定值$/.test((e.innerText || '').trim())).sort((a, b) => a.getBoundingClientRect().width - b.getBoundingClientRect().width)[0]; return el ? P.rect(el) : null; })()`);
    if (!hit) throw new Error(`节点 ${nodeId} 种子弹层里找不到「固定值」`);
    await page.click(hit.x + hit.w / 2, hit.y + hit.h / 2); await sleep(500);
    await closeSeedMenu(page);
    const mode = await page.evaluate(`app.graph._nodes.find((x) => String(x.id) === '${nodeId}').widgets.find((w) => w.name === 'control_after_generate')?.value`);
    if (mode !== 'fixed') throw new Error(`节点 ${nodeId} 种子控制选完不是 fixed：${mode}`);
    const aria = await page.evaluate(`document.querySelector('[data-node-id="${nodeId}"] [data-widget-name="seed"] button[data-testid=value-control]')?.getAttribute('aria-label') || ''`);
    console.log(`\n  节点 ${nodeId} 种子控制 → ${mode}（aria: ${aria}）`);
    return { mode, aria };
  }

  /** 遮罩编辑器（0.48.2 / 1.61.16：保存落到 input/clipspace/clipspace-painted-masked-*.png） */
  async function openMaskEditorL8p(page) {
    const r = await rects(page, `({ n: ${N(INP.load)}, img: P.domRect('[data-node-id="${INP.load}"] [data-testid=main-image]') })`);
    const at = r.img?.w ? { x: r.img.x + r.img.w / 2, y: r.img.y + r.img.h / 2 } : { x: r.n.x + r.n.w / 2, y: r.n.y + 80 };
    await page.rightClick(at.x, at.y);
    const menu = await page.call('waitOverlay', 'menu', 5000);
    if (!menu) throw new Error('在 加载图像 右键没出菜单');
    await sleep(400);
    const item = await rects(page, `(() => { const el = [...document.querySelectorAll('[role=menu] [role=menuitem]')].find((e) => e.getBoundingClientRect().height > 0 && e.innerText.trim() === '用遮罩编辑器打开'); return el ? P.rect(el) : null; })()`);
    if (!item) throw new Error('右键菜单没有「用遮罩编辑器打开」');
    await page.click(item.x + item.w / 2, item.y + item.h / 2);
    const dlg = await page.call('waitOverlay', '遮罩编辑器', 20000);
    if (!dlg) throw new Error('遮罩编辑器 20 秒没打开');
    await sleep(1200);
    await page.mouse('mouseMoved', 800, 60); await sleep(300);
    const m = await rects(page, `(() => { const P = window.__shot; const D = ${MASKD}; const canvases = [...D.querySelectorAll('canvas')].map((c) => ({ r: P.rect(c), w: c.width, h: c.height })); return { dlg: P.rect(D), thick: P.rect(${MASK_THICK}), thickValue: (${MASK_THICK})?.value ?? null, save: P.rect(${MASK_BTN('保存')}), cancel: P.rect(${MASK_BTN('取消')}), canvas: canvases }; })()`);
    if (!m.thick || !m.save || !m.canvas.length) throw new Error('遮罩编辑器量测不对：' + JSON.stringify(m));
    return m;
  }
  async function closeMaskEditorL8p(page) {
    await page.key('Escape'); await sleep(600);
    if (await page.evaluate(`!!(${MASKD})`)) {
      const c = await rects(page, `P.rect(${MASK_BTN('取消')})`);
      if (c) { await page.click(c.x + c.w / 2, c.y + c.h / 2); await sleep(800); }
    }
    await page.parkMouse(1500, 950); await page.call('nextFrame');
  }
  async function saveMaskL8p(page) {
    const csDir = join(INPUT_DIR, 'clipspace');
    const before = existsSync(csDir) ? readdirSync(csDir).filter((f) => /^clipspace-/.test(f)) : [];
    const b = await rects(page, `P.rect(${MASK_BTN('保存')})`);
    if (!b) throw new Error('遮罩编辑器没有「保存」');
    await page.click(b.x + b.w / 2, b.y + b.h / 2); await sleep(2500);
    await page.parkMouse(1500, 950); await page.call('nextFrame');
    const st = await rects(page, `({ value: P.widget(${INP.load}, 'image'), shown: (P.nodeEl(${INP.load})?.querySelector('[data-widget-name="image"]')?.innerText || '').replace(/\\s+/g, ' ').trim() })`);
    const after = existsSync(csDir) ? readdirSync(csDir).filter((f) => /^clipspace-/.test(f)) : [];
    const fresh = after.filter((f) => !before.includes(f));
    const m = /^(clipspace\/)?clipspace-painted-masked-(\d+)\.png/.exec(st.value || '');
    if (!m) throw new Error(`遮罩保存后 LoadImage 值不对：${JSON.stringify({ st, fresh })}`);
    writeSidecarL8p({ clipspace: st.value, clipspaceFiles: fresh });
    console.log(`\n  遮罩已存：${st.value}（新增 ${fresh.length} 个文件）`);
    return { value: st.value, shown: st.shown, fresh };
  }

  /** 用 sharp 算遮罩内/外像素均值与 >16 占比（ComfyUI painted-masked PNG 中遮罩区 alpha < 128） */
  async function maskDiffL8p(origPath, outPath, maskPngPath) {
    const { default: sharp } = await import('sharp');
    const [a, b, m] = await Promise.all([
      sharp(origPath).ensureAlpha().raw().toBuffer({ resolveWithObject: true }),
      sharp(outPath).ensureAlpha().raw().toBuffer({ resolveWithObject: true }),
      sharp(maskPngPath).ensureAlpha().raw().toBuffer({ resolveWithObject: true }),
    ]);
    let inSum = 0, inN = 0, in16 = 0, outSum = 0, outN = 0, out16 = 0;
    const total = a.info.width * a.info.height;
    for (let p = 0; p < total; p++) {
      const k = p * 4;
      const d = (Math.abs(a.data[k] - b.data[k]) + Math.abs(a.data[k + 1] - b.data[k + 1]) + Math.abs(a.data[k + 2] - b.data[k + 2])) / 3;
      const inMask = m.data[k + 3] < 128;
      if (inMask) { inSum += d; inN++; if (d > 16) in16++; }
      else { outSum += d; outN++; if (d > 16) out16++; }
    }
    return { inMean: inSum / Math.max(1, inN), inPct16: (100 * in16) / Math.max(1, inN), outMean: outSum / Math.max(1, outN), outPct16: (100 * out16) / Math.max(1, outN), inN, outN };
  }

  /** 登记一趟 05-04 真出图产物（自动收集进 deferred，跑完统一删） */
  function collectL8pOutputs(outs, secs, { allow } = {}) {
    console.log(`\n  出图：${outs.map((f) => `${f.subfolder}/${f.filename}`).join(', ')}（${secs} s）`);
    for (const f of outs) {
      if (/^ComfyUI_temp_|^comfy\.compare\./.test(f.filename)) continue;
      const sub = f.subfolder.replace(/\\/g, '/');
      const rel = `${sub}/${f.filename}`.replace(/^Anima\//, '');
      if (!/^Anima/.test(sub) || (allow && !allow.test(rel))) throw new Error(`产物不在预期范围（${allow}）：${sub}/${f.filename}`);
      const local = join(OUTPUT_DIR, sub, f.filename);
      if (!existsSync(local)) continue;
      deferred.push(local);
      if (/^Anima\/v1_s/.test(sub)) deferredDirs.push(join(OUTPUT_DIR, sub));
      products.push(`${sub}/${f.filename}`);
    }
  }

  /** 真出图辅助（画幅带顶栏 Run 栏与进度面板、不画节点绿框——沿用 43 / 46 新口径） */
  async function l8pRunShot(page, id, kind, step, { minProgress = 0.08, ids = null, free = true, vw = VP, waitNode = null, allow = null, after = null, trigger = null } = {}) {
    await assertQueueEmpty({ free });
    const shotIds = ids || [];
    const wf = kind === 'inp' ? l8pInpaintStage(step, { clipspaceImage: currentClipspace() }) : l8pPipeStage(step);
    await stage(page, wf, kind === 'inp' ? l8pInpaintTab : l8pPipeTab);
    await resetCountersA(page, wf);
    const sc = await spanScaleG(page, shotIds, vw);
    await centerOnG(page, shotIds, { scale: Math.min(0.9, sc), vw, shift: [0, 20] });
    await page.call('nextFrame');
    await blurWidget(page);
    await settle(page, vw[0] - 150, vw[1] - 80);
    await assertNoOverlapL8p(page);
    await page.evaluate(`(() => { window.__shotProgress = 0; window.__shotProgressNode = null; window.__shotProgressDisplay = null; window.__shotExecDone = false; app.api.addEventListener('progress', ({ detail }) => { window.__shotProgress = (detail.value || 0) / (detail.max || 1); window.__shotProgressNode = detail.node == null ? null : String(detail.node); window.__shotProgressDisplay = detail.display_node == null ? null : String(detail.display_node); }); app.api.addEventListener('execution_success', () => { window.__shotExecDone = true; }); return true; })()`);
    const run = trigger ? await trigger(page) : await clickRun(page);
    const t0 = Date.now();
    let st = { p: 0, n: null, dn: null, done: false };
    const matchWait = (s) => {
      if (waitNode == null) return true;
      const w = String(waitNode);
      return s.n === w || s.dn === w || (s.n != null && (s.n.endsWith(':' + w) || s.n.endsWith('.' + w) || s.n.endsWith('_' + w)));
    };
    while (Date.now() - t0 < 900000) {
      st = JSON.parse(await page.evaluate(`JSON.stringify({ p: window.__shotProgress, n: window.__shotProgressNode, dn: window.__shotProgressDisplay, done: window.__shotExecDone })`));
      if (st.p >= minProgress && matchWait(st)) break;
      if (st.done) break;
      await sleep(120);
    }
    const counterText = await page.evaluate(`document.querySelector('button[data-testid=queue-overlay-toggle]')?.innerText.replace(/\\s+/g, ' ') || ''`);
    await page.evaluate(`(() => { document.querySelectorAll('.p-toast').forEach((e) => e.remove()); const mm = document.querySelector('.litegraph-minimap'); if (mm) mm.style.display = 'none'; return true; })()`);
    await page.call('deselect'); await page.call('nextFrame');
    const ui = await rects(page, `(() => { const P = window.__shot; const cancel = document.querySelector('button[aria-label="取消当前任务"]'); const panel = [...document.querySelectorAll('div')].find((d) => /全部\\s*[：:]\\s*\\d+%/.test(d.innerText || '') && d.getBoundingClientRect().height > 0 && d.getBoundingClientRect().height < 200 && d.innerText.length < 200); return { cancel: P.rect(cancel), counter: P.domRect('button[data-testid=queue-overlay-toggle]'), panel: panel ? P.rect(panel) : null, panelText: panel ? panel.innerText.replace(/\\s+/g, ' ').slice(0, 80) : null, nodes: [${shotIds.join(', ')}].map((i) => P.nodeRect(i)), cancelOpacity: cancel ? getComputedStyle(cancel).opacity : null, cancelDisabled: cancel?.disabled }; })()`);
    console.log(`\n  运行中：进度 ${st.p.toFixed(2)}（节点 ${st.n}），Run 栏「${counterText}」，× opacity ${ui.cancelOpacity}${ui.panel ? `，进度面板「${ui.panelText}」` : ''}`);
    if (!st.done && !(ui.cancelOpacity === '1' && ui.cancelDisabled === false && /1 个活动任务|1 运行中/.test(counterText))) {
      throw new Error('运行中界面状态不对：' + JSON.stringify({ counterText, ui }));
    }
    const nodes = ui.nodes.filter(Boolean);
    const clip = { x: CANVAS_MIN.x, y: 0, width: vw[0] - CANVAS_MIN.x, height: Math.min(vw[1], Math.max(540, Math.ceil(Math.max(...nodes.map((n) => n.y + n.h)) + 50))) };
    const png = await shot(page, clip, id, [...(ui.counter ? [{ kind: 'box', x: ui.counter.x - 4, y: ui.counter.y - 4, w: ui.counter.w + 8, h: ui.counter.h + 8, color: C.amber }] : [])]);
    const entry = await waitHistory(run.before, 15 * 60 * 1000);
    const outs = outputFiles(entry);
    const secs = ((Date.now() - t0) / 1000).toFixed(1);
    collectL8pOutputs(outs, secs, { allow });
    const check = (re) => {
      const hit = outs.map((f) => ({ f, local: join(OUTPUT_DIR, f.subfolder.replace(/\\/g, '/'), f.filename) })).filter((q) => re.test(`${q.f.subfolder}/${q.f.filename}`.replace(/\\/g, '/')) && existsSync(q.local)).map((q) => ({ ...q, file: q.f.filename }));
      if (!hit.length) throw new Error(`产物里没有匹配 ${re} 的文件：${JSON.stringify(outs.map((f) => `${f.subfolder}/${f.filename}`))}`);
      return hit[0];
    };
    const more = after ? await after({ outs, check, secs, entry }) : {};
    return { png, extra: more?.extra || {}, file: outs.map((f) => `${f.subfolder}/${f.filename}`).join(', '), compare: true, stats: more?.stats || {}, check, secs, entry };
  }

  /** 选中节点并读其浮动工具栏 */
  async function selectWithToolbarL8p(page, nodeId) {
    const t = await rects(page, `P.titleRect('${nodeId}')`);
    if (!t) throw new Error(`节点 ${nodeId} 没有标题栏`);
    await page.click(t.x + t.w / 2, t.y + t.h / 2);
    await sleep(900);
    const s = await rects(page, `(() => { const P = window.__shot; const tb = [...document.querySelectorAll('[data-testid=selection-toolbox], .selection-toolbox, div')].find((d) => { const r = d.getBoundingClientRect(); if (r.width < 150 || r.width > 600 || r.height < 24 || r.height > 64) return false; const bs = [...d.querySelectorAll('button')]; return bs.length >= 6 && bs.some((b) => /发布子图|执行到选定的输出节点|删除/.test(b.getAttribute('aria-label') || b.title || '')); }); return { node: ${N(nodeId)}, tb: tb ? { rect: P.rect(tb), buttons: [...tb.querySelectorAll('button')].map((b) => ({ aria: b.getAttribute('aria-label') || b.title || '', r: P.rect(b) })) } : null, sel: P.selectedIds() }; })()`);
    if (!s.tb) throw new Error(`选中节点 ${nodeId} 后没找到浮动工具栏：${JSON.stringify(s.sel)}`);
    return s;
  }

  /** 打开常见误区页面（站点页面） */
  const MISCONCEPTIONS_URL = `${SITE}/anima-course/resources/misconceptions/`;
  async function openMisconceptionsL8p(page) {
    await closeWorkflowTabs(page);
    const loaded = page.waitForEvent('Page.loadEventFired', 30000).catch(() => null);
    await page.navigate(MISCONCEPTIONS_URL);
    await loaded;
    await sleep(800);
    await page.evaluate(`(() => { document.querySelector('astro-dev-toolbar')?.remove(); const P = ${pageSource()}; window.__shot = P; return true; })()`);
    const rows = await page.evaluate(`document.querySelectorAll('table tbody tr').length`);
    if (rows !== 32) throw new Error(`常见误区表应有 32 行，实得 ${rows}`);
    return rows;
  }

  /** 实验记录本（第 144–145 步：先 labL8a(page, 127) 补到 37 行 + 8 条基线，再加第 38 行成品流水线和第 9 条结业基线） */
  async function labL8p(page, upto) {
    await labL8a(page, 127);
    const st0 = await page.evaluate(`({ rows: document.querySelectorAll('.lab-table tbody tr').length, baselines: document.querySelectorAll('[aria-labelledby="lab-baseline-h"] tbody tr').length })`);
    if (st0.rows !== 37 || st0.baselines !== 8) throw new Error(`补完 05-03 记录本应是 37 行 + 8 基线：${JSON.stringify(st0)}`);
    await scrollToToolbar(page);
    await labScan(page, 'other', '成品流程 v1 2048² 完整出图');
    const tr38 = `.lab-table tbody tr:nth-child(38)`;
    await typeInto(page, `${tr38} input[aria-label="目的"]`, '成品流水线');
    await typeInto(page, `${tr38} input[aria-label="分辨率"]`, '1024 → 2048');
    await typeInto(page, `${tr38} input[aria-label="采样器 / 调度器"]`, 'euler / simple');
    await typeInto(page, `${tr38} input[aria-label="denoise"]`, '0.3');
    await typeInto(page, `${tr38} input[aria-label="文件名或目录"]`, 'Anima/v1_s42/final');
    await typeInto(page, `${tr38} input[aria-label="结论（好 / 坏 / 为什么）"]`, '2048² 通透无接缝，放大前修脸眼色稳定');
    if (upto >= 145) {
      await scrollToToolbar(page);
      const b = await rects(page, `{ btn: P.center(P.byText(/^\\+ 今日基线$/, document.querySelector('.lint-toolbar'), 'button')) }`);
      if (!b.btn) throw new Error('工具条上没找到「+ 今日基线」');
      await page.click(b.btn.x, b.btn.y);
      await sleep(600);
      const btr = '[aria-labelledby="lab-baseline-h"] tbody tr:nth-child(9)';
      const preDenoise = await page.evaluate(`document.querySelector('${btr} input[aria-label="denoise"]')?.value`);
      console.log(`\n  第 9 条今日基线预填 denoise = ${JSON.stringify(preDenoise)}（按课文改回 1）`);
      for (const [lbl, v] of [
        ['模型 / LoRA', 'base-v1.0'],
        ['采样器 / 调度器', 'euler / simple'],
        ['cfg', '4'],
        ['steps', '30'],
        ['denoise', '1'],
        ['复盘', '成品流程 v1（t2t Base 30/4 → FaceDetailer 0.35 → 路线 C 2.25 MP d0.4 → 2048² highres 1.0 d0.3 → 锐化 0.4）；自测错题已标'],
      ]) await typeInto(page, `${btr} input[aria-label="${lbl}"]`, v);
    }
    await page.evaluate(`document.activeElement?.blur?.(); true`);
    const st = await page.evaluate(`({ rows: document.querySelectorAll('.lab-table tbody tr').length, baselines: document.querySelectorAll('[aria-labelledby="lab-baseline-h"] tbody tr').length, findings: [...document.querySelectorAll('.lint-finding')].map((e) => e.className + ' ' + e.innerText.slice(0, 60)), text: document.querySelector('.lint-summary')?.innerText.replace(/\\s+/g, ' ') })`);
    console.log(`\n  检查结果：${st.text}${st.findings.length ? '；' + st.findings.join(' | ') : ''}`);
    if (st.rows !== 38 || st.baselines !== (upto >= 145 ? 9 : 8)) throw new Error(`记录本行数不对：${JSON.stringify(st)}`);
    if (upto >= 145 && (!/38 行实验、9 条基线，记录合格/.test(st.text) || st.findings.some((f) => /error|warn/.test(f)))) {
      throw new Error(`第 145 步检查结果不符：${JSON.stringify(st)}`);
    }
    return st;
  }

  /** t2t 子图内露 5 口（第 60–64 步，真实拖到输出括号灰点） */
  const T2T_EXPOSE = [
    { id: 'l8p-link-model-output', step: 60, from: 36, name: 'output', linkId: 39 },
    { id: 'l8p-link-clip-output', step: 61, from: 11, name: 'CLIP', linkId: 40 },
    { id: 'l8p-link-positive-output', step: 62, from: 20, name: 'CONDITIONING', linkId: 41 },
    { id: 'l8p-link-negative-output', step: 63, from: 21, name: 'CONDITIONING_1', linkId: 42 },
    { id: 'l8p-link-vae-output', step: 64, from: 12, name: 'VAE', linkId: 43 },
  ];
  async function dragToT2tEmptyL8p(page, k) {
    const o = T2T_EXPOSE[k];
    const s0 = await l8pInside(page);
    const dot = await rects(page, S(`${o.from}-out-0`));
    if (!dot || !s0.outEmpty) throw new Error(`t2t 子图里找不到 #${o.from} 输出圆点或输出括号灰点`);
    await page.drag({ x: dot.x + dot.w / 2, y: dot.y + dot.h / 2 }, { x: s0.outEmpty.screen.x, y: s0.outEmpty.screen.y }, { steps: 24, hold: 700 });
    await sleep(900);
    const s1 = await l8pInside(page);
    if (s1.outputs.length !== s0.outputs.length + 1 || s1.outputs.at(-1).name !== o.name || s1.ov.length) {
      if (s1.ov.length) await page.key('Escape');
      throw new Error(`拖 #${o.from} 到灰点后 outputs 不对：${JSON.stringify(s1.outputs)}`);
    }
    await page.parkMouse(1500, 950); await page.call('nextFrame');
    return { s1, dot };
  }
  async function renameT2tOutSlotL8p(page, idx, newLabel) {
    const s0 = await l8pInside(page);
    const sl = s0.outSlots[idx];
    await page.doubleClick(sl.screen.x + 24, sl.screen.y); await sleep(800);
    const d = await l7aDialog(page);
    if (!d || !/^Slot name/.test(d.text)) { if (d) await page.key('Escape'); throw new Error(`双击输出口 ${sl.name} 没弹出 Slot name：${JSON.stringify(d)}`); }
    await page.key('a', { ctrl: true }); await sleep(100);
    await page.insertText(newLabel); await sleep(200);
    await page.key('Enter'); await sleep(700);
    const s1 = await l8pInside(page);
    if (s1.outSlots[idx].label !== newLabel) throw new Error(`改输出口名后 label 是 ${s1.outSlots[idx].label}，不是 ${newLabel}`);
    await page.parkMouse(1500, 950); await page.call('nextFrame');
    return s1;
  }

  // ==================== 全部 143 条 FIGURES（+ 3 extra + 1 saveResult = 147） ====================
  const figures = {
    // ---- 第一段：把重绘收成蓝图（第 1–42 步，43 张图）----
    'l8p-open-l6': { fresh: true, viewport: VP, before: () => installL8p({ l6: true }), after: () => removeL8p(), async run(page) {
      const { open } = await l8pSteps1to4(page, 1);
      return shot(page, { x: 0, y: 0, width: VP[0], height: VP[1] }, 'l8p-open-l6', [{ kind: 'box', x: open.row.x + 2, y: open.row.y + 2, w: open.row.w - 4, h: open.row.h - 4, color: C.amber }]);
    } },
    'l8p-l6-panel-closed': { fresh: true, viewport: VP, before: () => installL8p({ l6: true }), after: () => removeL8p(), async run(page) {
      await l8pSteps1to4(page, 2);
      return shot(page, { x: 0, y: 0, width: VP[0], height: VP[1] }, 'l8p-l6-panel-closed');
    } },
    'l8p-l6-saved-as': { fresh: true, viewport: VP, before: () => installL8p({ l6: true }), after: () => removeL8p(), async run(page) {
      const { saved, dlgPng } = await l8pSteps1to4(page, 3);
      const tabPng = await shot(page, { x: 0, y: 0, width: 920, height: 180 }, 'l8p-l6-saved-as-tab', [
        { kind: 'box', x: saved.tNew.x - 4, y: saved.tNew.y - 4, w: saved.tNew.w + 8, h: saved.tNew.h + 8, color: C.green },
      ]);
      return stitchPair(dlgPng, tabPng);
    } },
    'l8p-l6-cleaned': { fresh: true, viewport: VP, before: () => installL8p({ l6: true }), after: () => removeL8p(), async run(page) {
      await l8pSteps1to4(page, 4);
      await page.call('deselect'); await page.parkMouse(1500, 950); await page.call('nextFrame');
      const r = await rects(page, `({ ld: ${N(INP.load)}, sg: ${N(INP.sg)}, sv: ${N(INP.save)} })`);
      return shot(page, l4lCrop(union(r.ld, r.sg, r.sv), { pad: 80, minW: 1100, minH: 640 }, VP), 'l8p-l6-cleaned', [
        { kind: 'box', x: r.ld.x - 3, y: r.ld.y - 3, w: r.ld.w + 6, h: r.ld.h + 6, color: C.green },
        { kind: 'box', x: r.sg.x - 3, y: r.sg.y - 3, w: r.sg.w + 6, h: r.sg.h + 6, color: C.green },
        { kind: 'box', x: r.sv.x - 3, y: r.sv.y - 3, w: r.sv.w + 6, h: r.sv.h + 6, color: C.green },
      ]);
    } },
    'l8p-enter-subgraph': { fresh: true, viewport: VP, async run(page) {
      await l8pView(page, 'inp', 4, [INP.load, INP.sg, INP.save]);
      await enterSubgraphRealL8p(page, INP.sg);
      const crumb = await rects(page, `P.domRect('[data-testid=subgraph-breadcrumb]')`);
      return shot(page, { x: 0, y: 0, width: VP[0], height: VP[1] }, 'l8p-enter-subgraph', crumb ? [{ kind: 'box', x: crumb.x - 4, y: crumb.y - 4, w: crumb.w + 8, h: crumb.h + 8, color: C.amber }] : []);
    } },
    'l8p-subgraph-shifted': { fresh: true, viewport: VP, async run(page) {
      await l8pView(page, 'inp', 4, [INP.load, INP.sg, INP.save]);
      await enterSubgraphRealL8p(page, INP.sg);
      const from = { x: 650, y: 880 }, dx = 220;
      await page.drag(from, { x: from.x + dx, y: from.y }, { steps: 14 }); await sleep(700);
      await page.parkMouse(1500, 950); await page.call('nextFrame');
      const s = await l8pInside(page);
      if (s.inSlots[0].screen.x < 70) throw new Error(`往右拖画布后输入括号还在图标栏后：x=${s.inSlots[0].screen.x}`);
      const br = inBracketRectL8p(s);
      return shot(page, { x: 0, y: 0, width: VP[0], height: VP[1] }, 'l8p-subgraph-shifted', [
        { kind: 'box', x: br.x - 4, y: br.y - 4, w: br.w + 8, h: br.h + 8, color: C.green },
        { kind: 'arrow', x1: from.x, y1: from.y, x2: from.x + dx, y2: from.y, color: C.amber },
      ]);
    } },
    'l8p-delete-empty-latent': { fresh: true, viewport: VP, async run(page) {
      await l8pInnerView(page, 'inp', 6, ['-10', 12, 30], { scale: 0.72, shift: [80, 0] });
      const t = await rects(page, `P.titleRect('30')`);
      await page.click(t.x + t.w / 2, t.y + t.h / 2); await sleep(300);
      await page.key('Delete'); await sleep(800);
      const s = await l8pInside(page);
      if (s.innerNodes !== 18) throw new Error(`删空Latent后内层节点数不对：${s.innerNodes}`);
      await page.parkMouse(1500, 950); await page.call('nextFrame');
      const vae = await rects(page, N(12));
      return shot(page, insideClip(s, union(inBracketRectL8p(s), vae), { pad: 70, minW: 900, minH: 520 }), 'l8p-delete-empty-latent', []);
    } },
    'l8p-remove-latent-slot': { fresh: true, viewport: VP, async run(page) {
      await l8pInnerView(page, 'inp', 7, ['-10', 12], { scale: 0.78, shift: [140, 0] });
      const { after, menuPng } = await removeInputSlotL8p(page, 'latent_image', { showMenuShot: 'l8p-remove-latent-slot-menu' });
      const afterPng = await shot(page, insideClip(after, inBracketRectL8p(after), { pad: 70, minW: 600, minH: 460 }), 'l8p-remove-latent-slot-after', [
        { kind: 'box', x: inBracketRectL8p(after).x - 4, y: inBracketRectL8p(after).y - 4, w: inBracketRectL8p(after).w + 8, h: inBracketRectL8p(after).h + 8, color: C.green },
      ]);
      return stitchPair(menuPng, afterPng);
    } },
    'l8p-remove-width-slot': { fresh: true, viewport: VP, async run(page) {
      await l8pInnerView(page, 'inp', 7, ['-10', 12], { scale: 0.78, shift: [140, 0] });
      await removeInputSlotL8p(page, 'latent_image');
      const { after, menuPng } = await removeInputSlotL8p(page, 'width', { showMenuShot: 'l8p-remove-width-slot-menu' });
      const afterPng = await shot(page, insideClip(after, inBracketRectL8p(after), { pad: 70, minW: 600, minH: 460 }), 'l8p-remove-width-slot-after', [
        { kind: 'box', x: inBracketRectL8p(after).x - 4, y: inBracketRectL8p(after).y - 4, w: inBracketRectL8p(after).w + 8, h: inBracketRectL8p(after).h + 8, color: C.green },
      ]);
      return stitchPair(menuPng, afterPng);
    } },
    'l8p-remove-height-slot': { fresh: true, viewport: VP, async run(page) {
      await l8pInnerView(page, 'inp', 7, ['-10', 12], { scale: 0.78, shift: [140, 0] });
      await removeInputSlotL8p(page, 'latent_image');
      await removeInputSlotL8p(page, 'width');
      const { after } = await removeInputSlotL8p(page, 'height');
      if (after.inSlots.map((x) => x.name).join() !== 'image,mask,text,text_1,seed,unet_name,clip_name,vae_name,lora_name,value,strength') {
        throw new Error(`删完三口后输入括号顺序不对：${JSON.stringify(after.inSlots.map((x) => x.name))}`);
      }
      const br = inBracketRectL8p(after);
      return shot(page, insideClip(after, br, { pad: 90, minW: 800, minH: 520 }), 'l8p-remove-height-slot', [
        { kind: 'box', x: br.x - 4, y: br.y - 4, w: br.w + 8, h: br.h + 8, color: C.green },
      ]);
    } },
    'l8p-search-growmask': { fresh: true, viewport: VP, async run(page) {
      await l8pInnerView(page, 'inp', 10, ['-10', 12], { scale: 0.75, shift: [60, -40] });
      await openSearchAt(page, INP_INNER_POS.grow, VP);
      await page.insertText('GrowMask'); await sleep(900);
      const r = await searchRows(page);
      if (!r.rows.length || !/^扩展遮罩/.test(r.rows[0].t)) throw new Error(`搜 GrowMask 第一条不对：${JSON.stringify(r.rows.map((q) => q.t))}`);
      await page.parkMouse(120, 990); await page.call('nextFrame');
      const png = await shot(page, searchClip(r.d), 'l8p-search-growmask', [{ kind: 'box', x: r.rows[0].r.x - 3, y: r.rows[0].r.y - 3, w: r.rows[0].r.w + 6, h: r.rows[0].r.h + 6, color: C.amber }]);
      await page.key('Escape'); await sleep(400);
      return png;
    } },
    'l8p-growmask-placed': { fresh: true, viewport: VP, async run(page) {
      await l8pInnerView(page, 'inp', 10, ['-10', 12]);
      const a = await addNodeL8p(page, { graph: G, typeName: 'GrowMask', dropPos: INP_INNER_POS.grow, around: [12, '-10'] });
      await centerOnG(page, [a.id, 12], { scale: 0.9, vw: VP, shift: [0, 20], g: G });
      const s = await l8pInside(page);
      const r = await rects(page, `({ n: ${N(a.id)}, vae: ${N(12)}, inn: ${S(`${a.id}-in-0`)}, out: ${S(`${a.id}-out-0`)}, exp: ${W(a.id, 'expand')} })`);
      return shot(page, insideClip(s, union(r.n, r.vae), { pad: 80, minW: 900, minH: 540 }), 'l8p-growmask-placed', [dotPin(r.inn, '①', C.green, 'left'), ...rowPin(r.exp, '②', C.green), dotPin(r.out, '③', C.green)]);
    } },
    'l8p-growmask-expand': { fresh: true, viewport: VP, async run(page) {
      await l8pInnerView(page, 'inp', 12, [INP.inGrow, 12], { scale: 0.95 });
      await typeWidget(page, INP.inGrow, 'expand', '8', { expect: 8 });
      await settleBlank(page, VP[0] - 150, VP[1] - 80);
      const s = await l8pInside(page);
      const r = await rects(page, `({ n: ${N(INP.inGrow)}, w: ${W(INP.inGrow, 'expand')} })`);
      return shot(page, insideClip(s, r.n, { pad: 100, minW: 860, minH: 480 }), 'l8p-growmask-expand', [...rowPin(r.w, '①', C.green)]);
    } },
    'l8p-vaeencode-inpaint-placed': { fresh: true, viewport: VP, async run(page) {
      await l8pInnerView(page, 'inp', 13, [INP.inGrow, 12]);
      const a = await addNodeL8p(page, { graph: G, typeName: 'VAEEncodeForInpaint', dropPos: INP_INNER_POS.enc, around: [INP.inGrow] });
      await centerOnG(page, [a.id, INP.inGrow], { scale: 0.9, vw: VP, shift: [0, 20], g: G });
      const s = await l8pInside(page);
      const r = await rects(page, `({ n: ${N(a.id)}, gm: ${N(INP.inGrow)}, row: ${W(a.id, 'grow_mask_by')}, out: ${S(`${a.id}-out-0`)} })`);
      return shot(page, insideClip(s, union(r.n, r.gm), { pad: 80, minW: 960, minH: 520 }), 'l8p-vaeencode-inpaint-placed', [...rowPin(r.row, '①', C.green), dotPin(r.out, '②', C.pink)]);
    } },
    'l8p-link-mask-grow': { fresh: true, viewport: VP, async run(page) {
      return dragInnerLinkL8p(page, 'l8p-link-mask-grow', 15, { fromBracket: 'mask', toNode: INP.inGrow, toSlotName: 'mask', extraIds: [12] });
    } },
    'l8p-link-grow-lllite': { fresh: true, viewport: VP, async run(page) {
      return dragInnerLinkL8p(page, 'l8p-link-grow-lllite', 16, { fromNode: INP.inGrow, fromSlot: 0, toNode: INP.inApply, toSlotName: 'mask', extraIds: [INP.inEnc] });
    } },
    'l8p-link-grow-encode': { fresh: true, viewport: VP, async run(page) {
      return dragInnerLinkL8p(page, 'l8p-link-grow-encode', 17, { fromNode: INP.inGrow, fromSlot: 0, toNode: INP.inEnc, toSlotName: 'mask' });
    } },
    'l8p-link-image-encode': { fresh: true, viewport: VP, async run(page) {
      return dragInnerLinkL8p(page, 'l8p-link-image-encode', 18, { fromBracket: 'image', toNode: INP.inEnc, toSlotName: 'pixels', extraIds: [INP.inGrow] });
    } },
    'l8p-link-vae-encode': { fresh: true, viewport: VP, async run(page) {
      return dragInnerLinkL8p(page, 'l8p-link-vae-encode', 19, { fromNode: INP.inVae, fromSlot: 0, toNode: INP.inEnc, toSlotName: 'vae', extraIds: [INP.inGrow] });
    } },
    'l8p-link-encode-ksampler': { fresh: true, viewport: VP, async run(page) {
      return dragInnerLinkL8p(page, 'l8p-link-encode-ksampler', 20, { fromNode: INP.inEnc, fromSlot: 0, toNode: INP.inKs, toSlotName: 'latent_image' });
    } },
    'l8p-delete-vaedecode': { fresh: true, viewport: VP, async run(page) {
      await l8pInnerView(page, 'inp', 20, [INP.inKs, INP.inDec, '-20'], { scale: 0.78 });
      const t = await rects(page, `P.titleRect('${INP.inDec}')`);
      await page.click(t.x + t.w / 2, t.y + t.h / 2); await sleep(300);
      await page.key('Delete'); await sleep(800);
      const s = await l8pInside(page);
      if (s.innerNodes !== 19) throw new Error(`删 VAE解码 后内层节点数不对：${s.innerNodes}`);
      await page.parkMouse(1500, 950); await page.call('nextFrame');
      const ks = await rects(page, N(INP.inKs));
      return shot(page, insideClip(s, union(ks, outBracketRectL8p(s)), { pad: 70, minW: 900, minH: 520 }), 'l8p-delete-vaedecode', []);
    } },
    'l8p-vaedecode-tiled-placed': { fresh: true, viewport: VP, async run(page) {
      await l8pInnerView(page, 'inp', 21, [INP.inKs, '-20']);
      const a = await addNodeL8p(page, { graph: G, typeName: 'VAEDecodeTiled', dropPos: INP_INNER_POS.decTiled, around: [INP.inKs], newSize: [270, 180] });
      await centerOnG(page, [a.id, INP.inKs, '-20'], { scale: 0.85, vw: VP, shift: [0, 20], g: G });
      const s = await l8pInside(page);
      const r = await rects(page, `({ n: ${N(a.id)}, ks: ${N(INP.inKs)}, i0: ${S(`${a.id}-in-0`)}, i1: ${S(`${a.id}-in-1`)}, o0: ${S(`${a.id}-out-0`)} })`);
      return shot(page, insideClip(s, union(r.n, r.ks, outBracketRectL8p(s)), { pad: 70, minW: 940, minH: 520 }), 'l8p-vaedecode-tiled-placed', [dotPin(r.i0, '①', C.pink, 'left'), dotPin(r.i1, '②', C.pink, 'left'), dotPin(r.o0, '③', C.blue)]);
    } },
    'l8p-link-ksampler-tiled': { fresh: true, viewport: VP, async run(page) {
      return dragInnerLinkL8p(page, 'l8p-link-ksampler-tiled', 23, { fromNode: INP.inKs, fromSlot: 0, toNode: INP.inDecTiled, toSlotName: 'samples' });
    } },
    'l8p-link-vae-tiled': { fresh: true, viewport: VP, async run(page) {
      return dragInnerLinkL8p(page, 'l8p-link-vae-tiled', 24, { fromNode: INP.inVae, fromSlot: 0, toNode: INP.inDecTiled, toSlotName: 'vae', extraIds: [INP.inKs] });
    } },
    'l8p-link-tiled-output': { fresh: true, viewport: VP, async run(page) {
      return dragInnerLinkL8p(page, 'l8p-link-tiled-output', 25, { fromNode: INP.inDecTiled, fromSlot: 0, toBracket: 'IMAGE', extraIds: [INP.inKs] });
    } },
    'l8p-back-to-top': { fresh: true, viewport: VP, async run(page) {
      await l8pInnerView(page, 'inp', 25, [INP.inDecTiled, '-20']);
      await clickBreadcrumbRoot(page);
      await hideOverlays(page);
      await centerOnG(page, [INP.sg, INP.load, INP.save], { scale: 0.8, vw: VP });
      await page.parkMouse(1500, 950); await page.call('nextFrame');
      const r = await rects(page, `(() => { const n = app.graph._nodes.find((x) => String(x.id) === '46'); return { sg: ${N(INP.sg)}, i0: ${S('46-in-0')}, i1: ${S('46-in-1')}, names: n.inputs.map((i) => i.name) }; })()`);
      if (r.names.length !== 11 || r.names[0] !== 'image' || r.names[1] !== 'mask') throw new Error(`回到外面后 #46 inputs 不对：${JSON.stringify(r.names)}`);
      return shot(page, l4lCrop(r.sg, { pad: 90, minW: 900, minH: 600 }, VP), 'l8p-back-to-top', [dotPin(r.i0, '①', C.blue, 'left'), dotPin(r.i1, '②', C.green, 'left')]);
    } },
    'l8p-rename-inpaint': { fresh: true, viewport: VP, async run(page) {
      await l8pView(page, 'inp', 26, [INP.sg]);
      await renameNodeL8a(page, INP.sg, 'Anima Inpaint');
      const sgName = await page.evaluate(`app.graph._nodes.find((x) => String(x.id) === '46').subgraph.name`);
      if (sgName !== 'Anima Inpaint') throw new Error(`改名后 subgraph.name 是 ${sgName}`);
      await page.call('deselect'); await page.parkMouse(1500, 950); await page.call('nextFrame');
      const r = await rects(page, `{ n: ${N(INP.sg)}, t: P.titleRect('46') }`);
      return shot(page, l4lCrop(r.n, { pad: 90, minW: 900, minH: 560 }, VP), 'l8p-rename-inpaint', [{ kind: 'box', x: r.t.x - 4, y: r.t.y - 4, w: r.t.w + 8, h: r.t.h + 8, color: C.green }]);
    } },
    'l8p-inpaint-text': { fresh: true, viewport: VP, async run(page) {
      await l8pView(page, 'inp', 27, [INP.sg]);
      const ta = await rects(page, `P.domRect('[data-node-id="${INP.sg}"] [data-widget-name="text"] textarea')`);
      if (!ta?.w) throw new Error('Anima Inpaint 没有 text 文本框');
      await page.click(ta.x + ta.w / 2, ta.y + ta.h / 2); await sleep(180);
      await page.key('a', { ctrl: true }); await sleep(100);
      await page.insertText(PROMPT_INP); await sleep(300);
      await settleBlank(page, 1500, 950);
      const val = await page.evaluate(`String(window.__shot.widget(${INP.sg}, 'text') ?? '')`);
      if (val !== PROMPT_INP) throw new Error(`粘完 text 是 ${JSON.stringify(val)}`);
      const r = await rects(page, `({ n: ${N(INP.sg)}, w: ${W(INP.sg, 'text')} })`);
      return shot(page, l4lCrop(r.n, { pad: 90, minW: 900, minH: 560 }, VP), 'l8p-inpaint-text', [...rowPin(r.w, '①', C.green)]);
    } },
    'l8p-inpaint-seed': { fresh: true, viewport: VP, async run(page) {
      return typeWidgetShotL8p(page, 'l8p-inpaint-seed', 'inp', 29, INP.sg, 'seed', '7', { expect: 7 });
    } },
    'l8p-inpaint-turbo-off': { fresh: true, viewport: VP, async run(page) {
      await l8pView(page, 'inp', 29, [INP.sg]);
      const sel = `[data-node-id="${INP.sg}"] [data-widget-name="value"] button[role=switch]`;
      const b = await rects(page, `{ sw: P.domRect(${JSON.stringify(sel)}), n: ${N(INP.sg)} }`);
      await page.click(b.sw.x + b.sw.w / 2, b.sw.y + b.sw.h / 2); await sleep(600);
      const val = await page.evaluate(`window.__shot.widget(${INP.sg}, 'value')`);
      if (val !== false) throw new Error(`关 Turbo 后 value=${val}`);
      await settleBlank(page, 1500, 950);
      const r = await rects(page, `{ sw: P.domRect(${JSON.stringify(sel)}), n: ${N(INP.sg)} }`);
      return shot(page, l4lCrop(r.n, { pad: 90, minW: 900, minH: 560 }, VP), 'l8p-inpaint-turbo-off', [{ kind: 'box', x: r.sw.x - 3, y: r.sw.y - 3, w: r.sw.w + 6, h: r.sw.h + 6, color: C.blue }, pinBeside(r.sw, '①', C.blue, 'right')]);
    } },
    'l8p-inpaint-strength': { fresh: true, viewport: VP, async run(page) {
      return typeWidgetShotL8p(page, 'l8p-inpaint-strength', 'inp', 31, INP.sg, 'strength', '1', { expect: 1 });
    } },
    'l8p-publish-dialog': { fresh: true, viewport: VP, async run(page) {
      await l8pView(page, 'inp', 31, [INP.sg]);
      const s = await selectWithToolbarL8p(page, INP.sg);
      const pub = s.tb.buttons.find((b) => /发布子图/.test(b.aria));
      if (!pub) throw new Error('工具栏没有「发布子图」：' + JSON.stringify(s.tb.buttons.map((b) => b.aria)));
      await page.click(pub.r.x + pub.r.w / 2, pub.r.y + pub.r.h / 2); await sleep(900);
      const d = await rects(page, `(() => { const P = window.__shot; const d = [...document.querySelectorAll('[role=dialog]')].find((d) => /保存子工作流到节点库/.test(d.innerText) && d.getBoundingClientRect().width > 0); if (!d) return null; const i = d.querySelector('input'); const ok = [...d.querySelectorAll('button')].find((b) => b.innerText.trim() === '确认'); return { rect: P.rect(d), input: P.rect(i), val: i?.value, ok: P.rect(ok) }; })()`);
      if (!d || d.val !== 'Anima Inpaint') throw new Error('发布对话框未预填 Anima Inpaint：' + JSON.stringify(d));
      await page.parkMouse(300, 940); await page.call('nextFrame');
      return shot(page, cropAround(d.rect, { pad: 140, minW: 900, minH: 560 }, VP), 'l8p-publish-dialog', [
        { kind: 'box', x: d.input.x - 3, y: d.input.y - 3, w: d.input.w + 6, h: d.input.h + 6, color: C.amber },
        pinBeside(d.ok, '①', C.blue, 'right'),
      ]);
    } },
    'l8p-publish-toast': { fresh: true, viewport: VP, after: () => removeL8p({ removeInpaintBp: true }), async run(page) {
      await l8pView(page, 'inp', 31, [INP.sg]);
      const s = await selectWithToolbarL8p(page, INP.sg);
      const pub = s.tb.buttons.find((b) => /发布子图/.test(b.aria));
      await page.click(pub.r.x + pub.r.w / 2, pub.r.y + pub.r.h / 2); await sleep(900);
      const ok = await rects(page, `(() => { const d = [...document.querySelectorAll('[role=dialog]')].find((d) => /保存子工作流到节点库/.test(d.innerText) && d.getBoundingClientRect().width > 0); const b = [...(d?.querySelectorAll('button') || [])].find((b) => b.innerText.trim() === '确认'); return b ? P.rect(b) : null; })()`);
      await page.click(ok.x + ok.w / 2, ok.y + ok.h / 2); await sleep(1100);
      const r = await rects(page, `({ toast: (() => { const P = window.__shot; const t = [...document.querySelectorAll('.z-toast, [class*=toast], [role=status]')].filter((e) => /已保存到节点库/.test(e.innerText || '') && e.getBoundingClientRect().width > 0).sort((a, b) => a.getBoundingClientRect().width - b.getBoundingClientRect().width)[0]; return t ? { r: P.rect(t), text: t.innerText.replace(/\\s+/g, ' ') } : null; })() })`);
      if (!r.toast) throw new Error('点确认后没看到「已保存到节点库」toast');
      await page.parkMouse(1500, 980); await page.call('nextFrame');
      const png = await shot(page, { x: 300, y: 44, width: VP[0] - 300, height: 260 }, 'l8p-publish-toast', [{ kind: 'box', x: r.toast.r.x - 3, y: r.toast.r.y - 3, w: r.toast.r.w + 6, h: r.toast.r.h + 6, color: C.green }]);
      await sleep(500);
      if (!existsSync(L8P_INP_BP_SERVER)) throw new Error('发布后服务端 subgraphs/Anima Inpaint.json 不存在');
      mkdirSync(L8P_BASE_DIR, { recursive: true });
      copyFileSync(L8P_INP_BP_SERVER, L8P_INP_BP_OURS);
      writeFileSync(join(L8P_BASE_DIR, 'Anima-Inpaint-49.json'), JSON.stringify(l8pInpaintBlueprint(), null, 2));
      console.log(`\n  已存发布蓝图 ${L8P_INP_BP_OURS}（${statSync(L8P_INP_BP_SERVER).size} 字节）`);
      return png;
    } },
    'l8p-loadimage-l0': { fresh: true, viewport: VP_TALL, async run(page) {
      await l8pView(page, 'inp', 33, [INP.load], { vw: VP_TALL, shift: [0, -160], clipspaceImage: null });
      await openImagePicker(page, INP.load);
      await pickImage(page, 'L0_00001', 'L0_00001_.png');
      const r = await rects(page, `({ n: ${N(INP.load)}, row: P.domRect('[data-node-id="${INP.load}"] [data-widget-name="image"]'), val: P.widget(${INP.load}, 'image') })`);
      if (r.val !== 'L0_00001_.png') throw new Error(`选图后值为 ${r.val}`);
      await page.parkMouse(r.n.x - 100, r.n.y + 60); await page.call('nextFrame');
      return shot(page, cropAround(r.n, { pad: 90, minW: 900, minH: 600 }, VP_TALL), 'l8p-loadimage-l0', [pinBeside(r.row, '①', C.green, 'left')]);
    } },
    'l8p-mask-editor-open': { fresh: true, viewport: VP, async run(page) {
      await l8pView(page, 'inp', 34, [INP.load], { clipspaceImage: null });
      await openMaskEditorL8p(page);
      const png = await shot(page, { x: 0, y: 0, width: VP[0], height: VP[1] }, 'l8p-mask-editor-open');
      await closeMaskEditorL8p(page);
      return png;
    } },
    'l8p-mask-painted': { fresh: true, viewport: VP, async run(page) {
      await l8pView(page, 'inp', 34, [INP.load], { clipspaceImage: null });
      const m = await openMaskEditorL8p(page);
      await setThicknessL6(page, 100);
      await paintFaceL6(page, m);
      await page.call('nextFrame');
      const png = await shot(page, { x: 0, y: 0, width: VP[0], height: VP[1] }, 'l8p-mask-painted');
      await closeMaskEditorL8p(page);
      return png;
    } },
    'l8p-mask-saved': { fresh: true, viewport: VP, async run(page) {
      await l8pView(page, 'inp', 34, [INP.load], { clipspaceImage: null });
      const m = await openMaskEditorL8p(page);
      await setThicknessL6(page, 100);
      await paintFaceL6(page, m);
      await saveMaskL8p(page);
      await sleep(1200);
      await centerOnG(page, [INP.load], { scale: 0.9, vw: VP, shift: [60, 0] });
      await page.parkMouse(1500, 980); await page.call('nextFrame');
      const r = await rects(page, `({ n: ${N(INP.load)}, image: ${W(INP.load, 'image')}, mask: ${S(`${INP.load}-out-1`)} })`);
      return shot(page, l4lCrop(r.n, { pad: 60, minW: 900, minH: 520 }, VP), 'l8p-mask-saved', [
        { kind: 'box', x: r.image.row.x - 4, y: r.image.row.y - 4, w: r.image.row.w + 8, h: r.image.row.h + 8, color: C.green },
        pinBeside(r.image.row, '①', C.green, 'left'),
        dotPin(r.mask, '②', C.green),
      ]);
    } },
    'l8p-link-mask-inpaint': { fresh: true, viewport: VP, async run(page) {
      return dragOuterLinkL8p(page, 'l8p-link-mask-inpaint', 'inp', 38, `${INP.load}-out-1`, INP.sg, 'mask');
    } },
    'l8p-prefix-check': { fresh: true, viewport: VP, async run(page) {
      return typeWidgetShotL8p(page, 'l8p-prefix-check', 'inp', 39, INP.save, 'filename_prefix', PREFIX_CHECK, { extraIds: [INP.sg], expect: PREFIX_CHECK });
    } },
    'l8p-inpaint-saved': { fresh: true, viewport: VP, before: () => installL8p({ savedInpaint: true }), after: () => removeL8p(), async run(page) {
      await hideOverlays(page);
      await openWorkflowPanel(page);
      await clickWorkflowRow(page, 'L6_inpaint_sub', 3);
      await closeSidebarPanel(page);
      await centerOnG(page, [INP.save, INP.sg], { scale: 0.85, vw: VP });
      // 填最终前缀标脏后 Ctrl+S 真存盘，顺手存 L6_inpaint_sub-49-real.json 与 L6_inpaint_sub-49.json
      await typeWidget(page, INP.save, 'filename_prefix', PREFIX_CHECK, { expect: PREFIX_CHECK });
      await settleBlank(page, 1500, 950);
      await page.key('s', { ctrl: true }); await sleep(1500);
      const r = await rects(page, `({ t: P.tabRect('L6_inpaint_sub'), dirty: !!document.querySelector('[data-testid=workflow-tab] .pi-circle-fill, [data-testid=workflow-tab] [class*=dirty]') })`);
      mkdirSync(L8P_BASE_DIR, { recursive: true });
      copyFileSync(join(USER_DIR, 'workflows', 'L6_inpaint_sub.json'), join(L8P_BASE_DIR, 'L6_inpaint_sub-49-real.json'));
      writeFileSync(join(L8P_BASE_DIR, 'L6_inpaint_sub-49.json'), JSON.stringify(l8pInpaintFinal(currentClipspace()), null, 2));
      console.log(`\n  L6_inpaint_sub Ctrl+S 存盘已备份到 baseline/L6_inpaint_sub-49*.json`);
      return shot(page, { x: 0, y: 0, width: 800, height: 180 }, 'l8p-inpaint-saved', [{ kind: 'box', x: r.t.x - 4, y: r.t.y - 4, w: r.t.w + 8, h: r.t.h + 8, color: C.green }]);
    } },
    /** 第 41–42 步 + 整幅：真出图 ①（Anima Inpaint 1024² 验证，约 31 s） */
    'l8p-inpaint-running': { fresh: true, viewport: VP, async run(page) {
      const cs = currentClipspace();
      if (!cs) throw new Error('请先拍 l8p-mask-saved 生成真实遮罩文件');
      const out = await l8pRunShot(page, 'l8p-inpaint-running', 'inp', 42, {
        ids: [INP.load, INP.sg, INP.save], minProgress: 0.15, waitNode: '31', allow: /^L6_inpaint_check_/,
      });
      const hit = out.check(/^Anima\/L6_inpaint_check_/);
      const maskPath = join(INPUT_DIR, cs);
      const origPath = join(OUTPUT_DIR, 'Anima', 'L0_00001_.png');
      const stat = await maskDiffL8p(origPath, hit.local, maskPath);
      console.log(`\n  Anima Inpaint 验证（${out.secs} s）：inMean=${stat.inMean.toFixed(2)} (>16 ${stat.inPct16.toFixed(1)}%), outMean=${stat.outMean.toFixed(3)} (>16 ${stat.outPct16.toFixed(2)}%)`);
      if (stat.inMean < 20 || stat.outMean >= 2.5) throw new Error(`Anima Inpaint 遮罩统计超标：${JSON.stringify(stat)}`);
      // 顺手截第 42 步结果近景 + 整幅画布
      await centerOnG(page, [INP.save], { scale: 0.9, vw: VP }); await page.call('nextFrame');
      const rSave = await rects(page, `({ n: ${N(INP.save)}, p: ${W(INP.save, 'filename_prefix')} })`);
      const resPng = await shot(page, l4lCrop(rSave.n, { pad: 80, minW: 860, minH: 600 }, VP), 'l8p-inpaint-check-result', [{ kind: 'box', x: rSave.n.x - 3, y: rSave.n.y - 3, w: rSave.n.w + 6, h: rSave.n.h + 6, color: C.green }]);
      await centerOnG(page, [INP.load, INP.sg, INP.save], { scale: 0.72, vw: VP }); await page.call('nextFrame');
      const rAll = await rects(page, `({ a: ${N(INP.load)}, b: ${N(INP.sg)}, c: ${N(INP.save)} })`);
      const canvasPng = await shot(page, l4lCrop(union(rAll.a, rAll.b, rAll.c), { pad: 70, minW: 1200, minH: 700 }, VP), 'l8p-canvas-inpaint');
      return { ...out, extra: { 'l8p-inpaint-check-result': resPng, 'l8p-canvas-inpaint': canvasPng }, stats: { ...stat, secs: out.secs } };
    } },

    // ---- 第二段：搭成品流程 v1（第 43–131 步，90 张图）----
    'l8p-new-tab': { fresh: true, viewport: VP, async run(page) {
      const plus = await clickPlusT2T(page);
      const after = await page.call('tabs');
      if (after.length < 2) throw new Error('点「+」后没多出标签页：' + JSON.stringify(after));
      return shot(page, TABC, 'l8p-new-tab', [pin(plus.x, plus.y, '①', C.blue), label(plus.x - 140, 58, '点这里：新建空白工作流', C.blue, '多出一张空白标签页')]);
    } },
    'l8p-tab-pipeline': { fresh: true, viewport: VP, before: () => installL8p({ expectNewFiles: ['Pipeline v1.json'] }), after: () => removeL8p(), async run(page) {
      await clickPlusT2T(page);
      await page.key('s', { ctrl: true }); await sleep(900);
      const dlg = await page.call('waitOverlay', '^\\[role=dialog\\].*保存工作流', 5000);
      if (!dlg) throw new Error('Ctrl+S 后没有保存对话框');
      await page.insertText('Pipeline v1'); await sleep(300);
      const r = await rects(page, `(() => { const P = window.__shot; const d = document.querySelector('[role=dialog]'); const i = d?.querySelector('input'); return { dlg: P.rect(d), input: P.rect(i), ok: P.rect(P.byText(/^确认$/, d)) }; })()`);
      const dlgPng = await shot(page, cropAround(r.dlg, { pad: 120, minW: 700, minH: 420 }, VP), 'l8p-tab-pipeline-dlg', [pin(r.input.right - 24, r.input.y + r.input.h / 2, '①'), pin(r.ok.right - 24, r.ok.y + r.ok.h / 2, '②')]);
      await page.key('Enter'); await sleep(1200);
      const t = await rects(page, `({ tab: P.tabRect('Pipeline v1') })`);
      if (!t.tab) throw new Error('保存后标签页没变成 Pipeline v1');
      const tabPng = await shot(page, { x: 0, y: 0, width: 800, height: 180 }, 'l8p-tab-pipeline-tab', [{ kind: 'box', x: t.tab.x - 4, y: t.tab.y - 4, w: t.tab.w + 8, h: t.tab.h + 8, color: C.green }]);
      return stitchPair(dlgPng, tabPng);
    } },
    'l8p-search-t2t': { fresh: true, viewport: VP, async run(page) {
      await stage(page, l8pPipeStage(45), l8pPipeTab);
      await openSearchAt(page, P_POS[P.t2t], VP);
      await page.insertText('Anima T2T'); await sleep(900);
      const r = await searchRows(page);
      if (!r.rows.length || !/Anima T2T/.test(r.rows[0].t)) throw new Error(`搜 Anima T2T 第一条不对：${JSON.stringify(r.rows.map((q) => q.t))}`);
      console.log(`\n  搜 Anima T2T：${r.rows[0].t}`);
      await page.parkMouse(120, 990); await page.call('nextFrame');
      const png = await shot(page, searchClip(r.d), 'l8p-search-t2t', [{ kind: 'box', x: r.rows[0].r.x - 3, y: r.rows[0].r.y - 3, w: r.rows[0].r.w + 6, h: r.rows[0].r.h + 6, color: C.amber }]);
      await page.key('Escape'); await sleep(400);
      return png;
    } },
    'l8p-t2t-placed': { fresh: true, viewport: VP, async run(page) {
      return placeNodeShotL8p(page, 'l8p-t2t-placed', 'pipe', 46, 'Anima T2T', P.t2t, { searchQuery: 'Anima T2T', isBlueprint: true, newSize: [210, 400] });
    } },
    'l8p-rename-t2t': { fresh: true, viewport: VP, async run(page) {
      await l8pView(page, 'pipe', 46, [P.t2t]);
      await renameNodeL8a(page, P.t2t, 't2t');
      await page.call('deselect'); await page.parkMouse(1500, 950); await page.call('nextFrame');
      const r = await rects(page, `{ n: ${N(P.t2t)}, t: P.titleRect('${P.t2t}') }`);
      return shot(page, l4lCrop(r.n, { pad: 90, minW: 900, minH: 560 }, VP), 'l8p-rename-t2t', [{ kind: 'box', x: r.t.x - 4, y: r.t.y - 4, w: r.t.w + 8, h: r.t.h + 8, color: C.green }]);
    } },
    'l8p-resolution-placed': { fresh: true, viewport: VP, async run(page) {
      return placeNodeShotL8p(page, 'l8p-resolution-placed', 'pipe', 48, 'ResolutionSelector', P.rs, { around: [P.t2t], newSize: [270, 200] });
    } },
    'l8p-resolution-multiple': { fresh: true, viewport: VP, async run(page) {
      await l8pView(page, 'pipe', 48, [P.rs]);
      await clickAdvancedRealL8a(page, P.rs, ['multiple']);
      await typeWidget(page, P.rs, 'multiple', '16', { expect: 16 });
      await settleBlank(page, 1500, 950);
      const r = await rects(page, `({ n: ${N(P.rs)}, m: ${W(P.rs, 'multiple')} })`);
      return shot(page, l4lCrop(r.n, { pad: 90, minW: 900, minH: 520 }, VP), 'l8p-resolution-multiple', [...rowPin(r.m, '①', C.green)]);
    } },
    'l8p-link-resolution': { fresh: true, viewport: VP, async run(page) {
      await l8pView(page, 'pipe', 49, [P.rs, P.t2t]);
      // 真拖 width 和 height 两条线到 t2t 控件行变输入圆点
      for (const [slot, wName] of [[0, 'width'], [1, 'height']]) {
        const pts = await rects(page, `(() => { const el = P.nodeEl(${P.t2t})?.querySelector('[data-widget-name="${wName}"]'); return { out: ${S(`${P.rs}-out-${slot}`)}, ctrl: P.rect(el?.querySelector('input') || el) }; })()`);
        await page.drag({ x: pts.out.x + 4, y: pts.out.y + 4 }, { x: pts.ctrl.x + pts.ctrl.w / 2, y: pts.ctrl.y + pts.ctrl.h / 2 }, { steps: 22, hold: 600 });
        await sleep(700);
      }
      await settleBlank(page, 1500, 950);
      const r = await rects(page, `({ a: ${N(P.rs)}, b: ${N(P.t2t)}, o0: ${S(`${P.rs}-out-0`)}, o1: ${S(`${P.rs}-out-1`)}, i0: ${S(`${P.t2t}-in-0`)}, i1: ${S(`${P.t2t}-in-1`)} })`);
      if (!r.i0 || !r.i1) throw new Error('width/height 没变成输入圆点');
      return shot(page, l4lCrop(union(r.a, r.b), { pad: 80, minW: 960, minH: 560 }, VP), 'l8p-link-resolution', [dotPin(r.o0, '①', C.blue), dotPin(r.i0, '②', C.blue, 'left')]);
    } },
    'l8p-save-draft-placed': { fresh: true, viewport: VP, async run(page) {
      return placeNodeShotL8p(page, 'l8p-save-draft-placed', 'pipe', 51, 'SaveImage', P.save1, { dropPos: P_POS.save1Draft, around: [P.t2t] });
    } },
    'l8p-link-t2t-save': { fresh: true, viewport: VP, async run(page) {
      return dragOuterLinkL8p(page, 'l8p-link-t2t-save', 'pipe', 52, `${P.t2t}-out-0`, P.save1, 'images');
    } },
    'l8p-prefix-draft': { fresh: true, viewport: VP, async run(page) {
      return typeWidgetShotL8p(page, 'l8p-prefix-draft', 'pipe', 53, P.save1, 'filename_prefix', PREFIX_DRAFT, { extraIds: [P.t2t], expect: PREFIX_DRAFT });
    } },
    'l8p-turbo-on': { fresh: true, viewport: VP, async run(page) {
      await l8pView(page, 'pipe', 53, [P.t2t]);
      const sel = `[data-node-id="${P.t2t}"] [data-widget-name="value"] button[role=switch]`;
      const b = await rects(page, `{ sw: P.domRect(${JSON.stringify(sel)}) }`);
      await page.click(b.sw.x + b.sw.w / 2, b.sw.y + b.sw.h / 2); await sleep(600);
      if ((await page.evaluate(`window.__shot.widget(${P.t2t}, 'value')`)) !== true) throw new Error('开 Turbo 失败');
      await settleBlank(page, 1500, 950);
      const r = await rects(page, `{ sw: P.domRect(${JSON.stringify(sel)}), n: ${N(P.t2t)} }`);
      return shot(page, l4lCrop(r.n, { pad: 90, minW: 900, minH: 560 }, VP), 'l8p-turbo-on', [{ kind: 'box', x: r.sw.x - 3, y: r.sw.y - 3, w: r.sw.w + 6, h: r.sw.h + 6, color: C.green }, pinBeside(r.sw, '①', C.green, 'right')]);
    } },
    /** 第 55–56 步：真出图 ②（Turbo 6 秒试稿） */
    'l8p-draft-running': { fresh: true, viewport: VP, async run(page) {
      const out = await l8pRunShot(page, 'l8p-draft-running', 'pipe', 54, {
        ids: [P.rs, P.t2t, P.save1], minProgress: 0.12, waitNode: '31', allow: /^v1_draft_/,
      });
      const hit = out.check(/^Anima\/v1_draft_/);
      const sz = pngSize(readFileSync(hit.local));
      if (sz.width !== 1024 || sz.height !== 1024) throw new Error(`Turbo 试稿尺寸不对：${JSON.stringify(sz)}`);
      // 核 history 里是 8 步 cfg 1（Turbo）
      const pr = out.entry?.prompt?.[2] || {};
      const ksEntry = Object.entries(pr).find(([, v]) => v.class_type === 'KSampler');
      console.log(`\n  Turbo 试稿（${out.secs} s）：${sz.width}×${sz.height}，KSampler=${ksEntry?.[0]}`);
      await centerOnG(page, [P.save1], { scale: 0.9, vw: VP }); await page.call('nextFrame');
      const rSave = await rects(page, `({ n: ${N(P.save1)} })`);
      const resPng = await shot(page, l4lCrop(rSave.n, { pad: 80, minW: 860, minH: 600 }, VP), 'l8p-draft-result', [{ kind: 'box', x: rSave.n.x - 3, y: rSave.n.y - 3, w: rSave.n.w + 6, h: rSave.n.h + 6, color: C.green }]);
      return { ...out, extra: { 'l8p-draft-result': resPng } };
    } },
    'l8p-turbo-off': { fresh: true, viewport: VP, async run(page) {
      await l8pView(page, 'pipe', 54, [P.t2t]);
      const sel = `[data-node-id="${P.t2t}"] [data-widget-name="value"] button[role=switch]`;
      const b = await rects(page, `{ sw: P.domRect(${JSON.stringify(sel)}) }`);
      await page.click(b.sw.x + b.sw.w / 2, b.sw.y + b.sw.h / 2); await sleep(600);
      if ((await page.evaluate(`window.__shot.widget(${P.t2t}, 'value')`)) !== false) throw new Error('关 Turbo 失败');
      await settleBlank(page, 1500, 950);
      const r = await rects(page, `{ sw: P.domRect(${JSON.stringify(sel)}), n: ${N(P.t2t)} }`);
      return shot(page, l4lCrop(r.n, { pad: 90, minW: 900, minH: 560 }, VP), 'l8p-turbo-off', [{ kind: 'box', x: r.sw.x - 3, y: r.sw.y - 3, w: r.sw.w + 6, h: r.sw.h + 6, color: C.blue }, pinBeside(r.sw, '①', C.blue, 'right')]);
    } },

    // ---- 第 58–69 步：进 t2t 露 5 个输出口并改显示名（真实路径）----
    'l8p-enter-t2t': { fresh: true, viewport: VP, async run(page) {
      await l8pView(page, 'pipe', 57, [P.rs, P.t2t, P.save1], { panel: true });
      await enterSubgraphRealL8p(page, P.t2t);
      const crumb = await rects(page, `P.domRect('[data-testid=subgraph-breadcrumb]')`);
      return shot(page, { x: 0, y: 0, width: VP[0], height: VP[1] }, 'l8p-enter-t2t', crumb ? [{ kind: 'box', x: crumb.x - 4, y: crumb.y - 4, w: crumb.w + 8, h: crumb.h + 8, color: C.amber }] : []);
    } },
    'l8p-t2t-shifted': { fresh: true, viewport: VP, async run(page) {
      await l8pView(page, 'pipe', 57, [P.rs, P.t2t, P.save1], { panel: true });
      await enterSubgraphRealL8p(page, P.t2t);
      const from = { x: 1100, y: 880 }, dx = 180;
      await page.drag(from, { x: from.x - dx, y: from.y }, { steps: 14 }); await sleep(700);
      await page.parkMouse(1500, 950); await page.call('nextFrame');
      const s = await l8pInside(page);
      const br = outBracketRectL8p(s);
      return shot(page, { x: 0, y: 0, width: VP[0], height: VP[1] }, 'l8p-t2t-shifted', [
        { kind: 'box', x: br.x - 4, y: br.y - 4, w: br.w + 8, h: br.h + 8, color: C.green },
        { kind: 'arrow', x1: from.x, y1: from.y, x2: from.x - dx, y2: from.y, color: C.amber },
      ]);
    } },
    ...Object.fromEntries(T2T_EXPOSE.map((o, k) => [o.id, {
      fresh: true, viewport: VP,
      async run(page) {
        await l8pInnerView(page, 'pipe', o.step - 1, [o.from, '-20'], { scale: 0.48, shift: [-60, 0], panel: true });
        const { s1, dot } = await dragToT2tEmptyL8p(page, k);
        const nr = await rects(page, N(o.from));
        const color = await page.call('slotColor', `${o.from}-out-0`) || C.blue;
        return shot(page, insideClip(s1, union(outBracketRectL8p(s1), { x: nr.x + nr.w - 200, y: nr.y, w: 200, h: nr.h }), { pad: 60, minW: 900, minH: 460 }), o.id, [
          dotPin(dot, '①', color),
          pinBeside({ x: s1.outSlots.at(-1).screen.x, y: s1.outSlots.at(-1).screen.y - 6, w: 10 + 105 * s1.scale, h: 12 }, '②', color, 'right'),
        ]);
      },
    }])),
    'l8p-bracket-zoomed': { fresh: true, viewport: VP, async run(page) {
      const s0 = await l8pInnerView(page, 'pipe', 64, ['-20'], { scale: 0.48, shift: [-80, 0], panel: true });
      const over = { x: s0.outSlots[0].screen.x - 10, y: (s0.outSlots[0].screen.y + s0.outSlots.at(-1).screen.y) / 2 };
      await page.mouse('mouseMoved', over.x, over.y);
      for (let i = 0; i < 6; i++) { await page.send('Input.dispatchMouseEvent', { type: 'mouseWheel', x: Math.round(over.x), y: Math.round(over.y), deltaX: 0, deltaY: -120 }); await sleep(150); }
      await sleep(700);
      await page.parkMouse(1500, 950); await page.call('nextFrame');
      const s = await l8pInside(page);
      return shot(page, insideClip(s, outBracketRectL8p(s), { pad: 80, minW: 860, minH: 480 }), 'l8p-bracket-zoomed');
    } },
    'l8p-rename-model': { fresh: true, viewport: VP, async run(page) {
      await l8pInnerView(page, 'pipe', 65, ['-20'], { scale: 0.85, shift: [-120, 0] });
      const s = await renameT2tOutSlotL8p(page, 1, 'model');
      return shot(page, insideClip(s, outBracketRectL8p(s), { pad: 80, minW: 860, minH: 480 }), 'l8p-rename-model', [pinBeside({ x: s.outSlots[1].screen.x, y: s.outSlots[1].screen.y - 6, w: 80, h: 14 }, '①', C.green, 'right')]);
    } },
    'l8p-rename-positive': { fresh: true, viewport: VP, async run(page) {
      await l8pInnerView(page, 'pipe', 66, ['-20'], { scale: 0.85, shift: [-120, 0] });
      const s = await renameT2tOutSlotL8p(page, 3, 'positive');
      return shot(page, insideClip(s, outBracketRectL8p(s), { pad: 80, minW: 860, minH: 480 }), 'l8p-rename-positive', [pinBeside({ x: s.outSlots[3].screen.x, y: s.outSlots[3].screen.y - 6, w: 80, h: 14 }, '①', C.green, 'right')]);
    } },
    'l8p-rename-negative': { fresh: true, viewport: VP, async run(page) {
      await l8pInnerView(page, 'pipe', 67, ['-20'], { scale: 0.85, shift: [-120, 0] });
      const s = await renameT2tOutSlotL8p(page, 4, 'negative');
      return shot(page, insideClip(s, outBracketRectL8p(s), { pad: 80, minW: 860, minH: 480 }), 'l8p-rename-negative', [pinBeside({ x: s.outSlots[4].screen.x, y: s.outSlots[4].screen.y - 6, w: 80, h: 14 }, '①', C.green, 'right')]);
    } },
    'l8p-t2t-exposed': { fresh: true, viewport: VP, async run(page) {
      await l8pInnerView(page, 'pipe', 68, ['-20'], { scale: 0.85 });
      await clickBreadcrumbRoot(page);
      await hideOverlays(page);
      await centerOnG(page, [P.t2t], { scale: 0.9, vw: VP });
      await page.parkMouse(1500, 950); await page.call('nextFrame');
      const r = await rects(page, `(() => { const n = app.graph._nodes.find((x) => String(x.id) === '${P.t2t}'); return { n: ${N(P.t2t)}, outs: n.outputs.map((o, i) => P.slotRect('${P.t2t}', '${P.t2t}-out-' + i)), names: n.outputs.map((o) => o.label || o.name) }; })()`);
      if (r.names.length !== 6) throw new Error(`回外面后 t2t 输出口数不是 6：${JSON.stringify(r.names)}`);
      const dots = union(...r.outs.filter(Boolean));
      return shot(page, l4lCrop(r.n, { pad: 90, minW: 900, minH: 600 }, VP), 'l8p-t2t-exposed', [{ kind: 'box', x: dots.x - 6, y: dots.y - 6, w: dots.w + 12, h: dots.h + 12, color: C.green }]);
    } },

    // ---- 第 70–79 步：修脸段（UltralyticsDetectorProvider + FaceDetailer）----
    'l8p-detector-placed': { fresh: true, viewport: VP, async run(page) {
      return placeNodeShotL8p(page, 'l8p-detector-placed', 'pipe', 70, 'UltralyticsDetectorProvider', P.det, { around: [P.t2t], newSize: [280, 115] });
    } },
    'l8p-facedetailer-placed': { fresh: true, viewport: VP_TALL, async run(page) {
      return placeNodeShotL8p(page, 'l8p-facedetailer-placed', 'pipe', 71, 'FaceDetailer', P.fd, { around: [P.det], vw: VP_TALL, newSize: [400, 1134] });
    } },
    'l8p-link-t2t-face': { fresh: true, viewport: VP_TALL, async run(page) { return dragOuterLinkL8p(page, 'l8p-link-t2t-face', 'pipe', 72, `${P.t2t}-out-0`, P.fd, 'image', { vw: VP_TALL }); } },
    'l8p-link-model-face': { fresh: true, viewport: VP_TALL, async run(page) { return dragOuterLinkL8p(page, 'l8p-link-model-face', 'pipe', 73, `${P.t2t}-out-1`, P.fd, 'model', { vw: VP_TALL }); } },
    'l8p-link-clip-face': { fresh: true, viewport: VP_TALL, async run(page) { return dragOuterLinkL8p(page, 'l8p-link-clip-face', 'pipe', 74, `${P.t2t}-out-2`, P.fd, 'clip', { vw: VP_TALL }); } },
    'l8p-link-vae-face': { fresh: true, viewport: VP_TALL, async run(page) { return dragOuterLinkL8p(page, 'l8p-link-vae-face', 'pipe', 75, `${P.t2t}-out-5`, P.fd, 'vae', { vw: VP_TALL }); } },
    'l8p-link-positive-face': { fresh: true, viewport: VP_TALL, async run(page) { return dragOuterLinkL8p(page, 'l8p-link-positive-face', 'pipe', 76, `${P.t2t}-out-3`, P.fd, 'positive', { vw: VP_TALL }); } },
    'l8p-link-negative-face': { fresh: true, viewport: VP_TALL, async run(page) { return dragOuterLinkL8p(page, 'l8p-link-negative-face', 'pipe', 77, `${P.t2t}-out-4`, P.fd, 'negative', { vw: VP_TALL }); } },
    'l8p-link-detector-face': { fresh: true, viewport: VP_TALL, async run(page) { return dragOuterLinkL8p(page, 'l8p-link-detector-face', 'pipe', 78, `${P.det}-out-0`, P.fd, 'bbox_detector', { vw: VP_TALL }); } },
    'l8p-facedetailer-params': { fresh: true, viewport: VP_TALL, async run(page) {
      await l8pView(page, 'pipe', 78, [P.fd], { vw: VP_TALL, scale: 0.88 });
      await setSeedFixedL8p(page, P.fd);
      for (const [w, v, exp] of [['seed', '42', 42], ['steps', '30', 30], ['cfg', '4', 4], ['denoise', '0.35', 0.35]]) {
        await typeWidget(page, P.fd, w, v, { expect: exp });
      }
      await settleBlank(page, 1500, 1180, VP_TALL);
      const r = await rects(page, `({ n: ${N(P.fd)}, seed: ${W(P.fd, 'seed')}, steps: ${W(P.fd, 'steps')}, cfg: ${W(P.fd, 'cfg')}, den: ${W(P.fd, 'denoise')} })`);
      return shot(page, l4lCrop(union(r.seed.row, r.den.row, { x: r.n.x, y: r.n.y, w: r.n.w, h: Math.min(r.n.h, 580) }), { pad: 80, minW: 900, minH: 600 }, VP_TALL), 'l8p-facedetailer-params', [
        ...rowPin(r.seed, '①', C.green), ...rowPin(r.steps, '②', C.green), ...rowPin(r.cfg, '③', C.green), ...rowPin(r.den, '④', C.green),
      ]);
    } },

    // ---- 第 80–98 步：第一段 1536² 路线 C 放大 ----
    'l8p-upscale-loader-placed': { fresh: true, viewport: VP, async run(page) { return placeNodeShotL8p(page, 'l8p-upscale-loader-placed', 'pipe', 80, 'UpscaleModelLoader', P.upLoad, { around: [P.fd], newSize: [270, 96] }); } },
    'l8p-upscale-model-placed': { fresh: true, viewport: VP, async run(page) { return placeNodeShotL8p(page, 'l8p-upscale-model-placed', 'pipe', 81, 'ImageUpscaleWithModel', P.upModel, { around: [P.upLoad], newSize: [160, 88] }); } },
    'l8p-link-upscale-model': { fresh: true, viewport: VP, async run(page) { return dragOuterLinkL8p(page, 'l8p-link-upscale-model', 'pipe', 82, `${P.upLoad}-out-0`, P.upModel, 'upscale_model'); } },
    'l8p-link-face-upscale': { fresh: true, viewport: VP_TALL, async run(page) { return dragOuterLinkL8p(page, 'l8p-link-face-upscale', 'pipe', 83, `${P.fd}-out-0`, P.upModel, 'image', { vw: VP_TALL }); } },
    'l8p-resize-placed': { fresh: true, viewport: VP, async run(page) { return placeNodeShotL8p(page, 'l8p-resize-placed', 'pipe', 84, 'ResizeImageMaskNode', P.resize, { around: [P.upModel], newSize: [270, 204] }); } },
    'l8p-resize-type': { fresh: true, viewport: VP, async run(page) {
      await l8pView(page, 'pipe', 84, [P.resize]);
      await selectComboL4(page, P.resize, 'resize_type', 'scale total pixels');
      await sleep(500);
      await settleBlank(page, 1500, 950);
      const r = await rects(page, `({ n: ${N(P.resize)}, rt: ${W(P.resize, 'resize_type')}, mp: ${W(P.resize, 'resize_type.megapixels')} })`);
      if (!r.mp?.row) throw new Error('切 scale total pixels 后没出现 megapixels 行');
      return shot(page, l4lCrop(r.n, { pad: 90, minW: 900, minH: 500 }, VP), 'l8p-resize-type', [...rowPin(r.rt, '①', C.green), ...rowPin(r.mp, '②', C.amber)]);
    } },
    'l8p-resize-megapixels': { fresh: true, viewport: VP, async run(page) {
      return typeWidgetShotL8p(page, 'l8p-resize-megapixels', 'pipe', 86, P.resize, 'resize_type.megapixels', '2.25', { expect: 2.25 });
    } },
    'l8p-resize-method': { fresh: true, viewport: VP, async run(page) {
      await l8pView(page, 'pipe', 86, [P.resize]);
      await selectComboL4(page, P.resize, 'scale_method', 'lanczos');
      await settleBlank(page, 1500, 950);
      const r = await rects(page, `({ n: ${N(P.resize)}, sm: ${W(P.resize, 'scale_method')} })`);
      return shot(page, l4lCrop(r.n, { pad: 90, minW: 900, minH: 500 }, VP), 'l8p-resize-method', [...rowPin(r.sm, '①', C.green)]);
    } },
    'l8p-link-upscale-resize': { fresh: true, viewport: VP, async run(page) { return dragOuterLinkL8p(page, 'l8p-link-upscale-resize', 'pipe', 88, `${P.upModel}-out-0`, P.resize, 'input'); } },
    'l8p-vaeencode-placed': { fresh: true, viewport: VP, async run(page) { return placeNodeShotL8p(page, 'l8p-vaeencode-placed', 'pipe', 89, 'VAEEncode', P.enc, { around: [P.resize], newSize: [150, 88] }); } },
    'l8p-link-resize-encode': { fresh: true, viewport: VP, async run(page) { return dragOuterLinkL8p(page, 'l8p-link-resize-encode', 'pipe', 90, `${P.resize}-out-0`, P.enc, 'pixels'); } },
    'l8p-link-vae-encode2': { fresh: true, viewport: VP, async run(page) { return dragOuterLinkL8p(page, 'l8p-link-vae-encode2', 'pipe', 91, `${P.t2t}-out-5`, P.enc, 'vae', { outLinks: 2 }); } },
    'l8p-ks2-placed': { fresh: true, viewport: VP, async run(page) { return placeNodeShotL8p(page, 'l8p-ks2-placed', 'pipe', 92, 'KSampler', P.ks2, { around: [P.enc, P.resize], newSize: [270, 292] }); } },
    'l8p-ks2-seed-fixed': { fresh: true, viewport: VP, async run(page) {
      await l8pView(page, 'pipe', 92, [P.ks2]);
      await setSeedFixedL8p(page, P.ks2);
      const r = await rects(page, `({ n: ${N(P.ks2)}, seed: ${W(P.ks2, 'seed')}, btn: P.domRect('[data-node-id="${P.ks2}"] [data-widget-name="seed"] button[data-testid=value-control]') })`);
      return shot(page, l4lCrop(r.n, { pad: 90, minW: 900, minH: 520 }, VP), 'l8p-ks2-seed-fixed', [{ kind: 'box', x: r.btn.x - 4, y: r.btn.y - 4, w: r.btn.w + 8, h: r.btn.h + 8, color: C.green }, pinBeside(r.seed.row, '①', C.green, 'left')]);
    } },
    'l8p-link-model-ks2': { fresh: true, viewport: VP, async run(page) { return dragOuterLinkL8p(page, 'l8p-link-model-ks2', 'pipe', 94, `${P.t2t}-out-1`, P.ks2, 'model', { outLinks: 2 }); } },
    'l8p-link-positive-ks2': { fresh: true, viewport: VP, async run(page) { return dragOuterLinkL8p(page, 'l8p-link-positive-ks2', 'pipe', 95, `${P.t2t}-out-3`, P.ks2, 'positive', { outLinks: 2 }); } },
    'l8p-link-negative-ks2': { fresh: true, viewport: VP, async run(page) { return dragOuterLinkL8p(page, 'l8p-link-negative-ks2', 'pipe', 96, `${P.t2t}-out-4`, P.ks2, 'negative', { outLinks: 2 }); } },
    'l8p-link-encode-ks2': { fresh: true, viewport: VP, async run(page) { return dragOuterLinkL8p(page, 'l8p-link-encode-ks2', 'pipe', 97, `${P.enc}-out-0`, P.ks2, 'latent_image'); } },
    'l8p-ks2-params': { fresh: true, viewport: VP, async run(page) {
      await l8pView(page, 'pipe', 97, [P.ks2]);
      for (const [w, v, exp] of [['seed', '42', 42], ['steps', '30', 30], ['cfg', '4', 4], ['denoise', '0.4', 0.4]]) await typeWidget(page, P.ks2, w, v, { expect: exp });
      await settleBlank(page, 1500, 950);
      const r = await rects(page, `({ n: ${N(P.ks2)}, seed: ${W(P.ks2, 'seed')}, steps: ${W(P.ks2, 'steps')}, cfg: ${W(P.ks2, 'cfg')}, den: ${W(P.ks2, 'denoise')} })`);
      return shot(page, l4lCrop(r.n, { pad: 90, minW: 900, minH: 540 }, VP), 'l8p-ks2-params', [...rowPin(r.seed, '①', C.green), ...rowPin(r.steps, '②', C.green), ...rowPin(r.cfg, '③', C.green), ...rowPin(r.den, '④', C.green)]);
    } },

    // ---- 第 99–114 步：第二段 2048² 精修 ----
    'l8p-latentupscale-placed': { fresh: true, viewport: VP, async run(page) { return placeNodeShotL8p(page, 'l8p-latentupscale-placed', 'pipe', 99, 'LatentUpscale', P.latUp, { around: [P.ks2], newSize: [270, 176] }); } },
    'l8p-link-ks2-latent': { fresh: true, viewport: VP, async run(page) { return dragOuterLinkL8p(page, 'l8p-link-ks2-latent', 'pipe', 100, `${P.ks2}-out-0`, P.latUp, 'samples'); } },
    'l8p-latentupscale-params': { fresh: true, viewport: VP, async run(page) {
      await l8pView(page, 'pipe', 100, [P.latUp]);
      await selectComboL4(page, P.latUp, 'upscale_method', 'bislerp');
      await typeWidget(page, P.latUp, 'width', '2048', { expect: 2048 });
      await typeWidget(page, P.latUp, 'height', '2048', { expect: 2048 });
      await settleBlank(page, 1500, 950);
      const r = await rects(page, `({ n: ${N(P.latUp)}, m: ${W(P.latUp, 'upscale_method')}, w: ${W(P.latUp, 'width')}, h: ${W(P.latUp, 'height')} })`);
      return shot(page, l4lCrop(r.n, { pad: 90, minW: 900, minH: 520 }, VP), 'l8p-latentupscale-params', [...rowPin(r.m, '①', C.green), ...rowPin(r.w, '②', C.green), ...rowPin(r.h, '③', C.green)]);
    } },
    'l8p-hires-lora-placed': { fresh: true, viewport: VP, async run(page) { return placeNodeShotL8p(page, 'l8p-hires-lora-placed', 'pipe', 102, 'LoraLoaderModelOnly', P.hiLora, { around: [P.latUp], newSize: [270, 120] }); } },
    'l8p-link-model-lora': { fresh: true, viewport: VP, async run(page) { return dragOuterLinkL8p(page, 'l8p-link-model-lora', 'pipe', 103, `${P.t2t}-out-1`, P.hiLora, 'model', { outLinks: 3 }); } },
    'l8p-hires-lora-name': { fresh: true, viewport: VP, async run(page) {
      await l8pView(page, 'pipe', 103, [P.hiLora]);
      await selectComboL4(page, P.hiLora, 'lora_name', 'anima-highres-aesthetic-boost.safetensors');
      await settleBlank(page, 1500, 950);
      const r = await rects(page, `({ n: ${N(P.hiLora)}, lr: ${W(P.hiLora, 'lora_name')} })`);
      return shot(page, l4lCrop(r.n, { pad: 90, minW: 900, minH: 500 }, VP), 'l8p-hires-lora-name', [...rowPin(r.lr, '①', C.green)]);
    } },
    'l8p-ks3-placed': { fresh: true, viewport: VP, async run(page) { return placeNodeShotL8p(page, 'l8p-ks3-placed', 'pipe', 105, 'KSampler', P.ks3, { around: [P.hiLora, P.latUp], newSize: [270, 292] }); } },
    'l8p-ks3-seed-fixed': { fresh: true, viewport: VP, async run(page) {
      await l8pView(page, 'pipe', 105, [P.ks3]);
      await setSeedFixedL8p(page, P.ks3);
      const r = await rects(page, `({ n: ${N(P.ks3)}, seed: ${W(P.ks3, 'seed')}, btn: P.domRect('[data-node-id="${P.ks3}"] [data-widget-name="seed"] button[data-testid=value-control]') })`);
      return shot(page, l4lCrop(r.n, { pad: 90, minW: 900, minH: 520 }, VP), 'l8p-ks3-seed-fixed', [{ kind: 'box', x: r.btn.x - 4, y: r.btn.y - 4, w: r.btn.w + 8, h: r.btn.h + 8, color: C.green }, pinBeside(r.seed.row, '①', C.green, 'left')]);
    } },
    'l8p-link-lora-ks3': { fresh: true, viewport: VP, async run(page) { return dragOuterLinkL8p(page, 'l8p-link-lora-ks3', 'pipe', 107, `${P.hiLora}-out-0`, P.ks3, 'model'); } },
    'l8p-link-positive-ks3': { fresh: true, viewport: VP, async run(page) { return dragOuterLinkL8p(page, 'l8p-link-positive-ks3', 'pipe', 108, `${P.t2t}-out-3`, P.ks3, 'positive', { outLinks: 3 }); } },
    'l8p-link-negative-ks3': { fresh: true, viewport: VP, async run(page) { return dragOuterLinkL8p(page, 'l8p-link-negative-ks3', 'pipe', 109, `${P.t2t}-out-4`, P.ks3, 'negative', { outLinks: 3 }); } },
    'l8p-link-latent-ks3': { fresh: true, viewport: VP, async run(page) { return dragOuterLinkL8p(page, 'l8p-link-latent-ks3', 'pipe', 110, `${P.latUp}-out-0`, P.ks3, 'latent_image'); } },
    'l8p-ks3-params': { fresh: true, viewport: VP, async run(page) {
      await l8pView(page, 'pipe', 110, [P.ks3]);
      for (const [w, v, exp] of [['seed', '42', 42], ['steps', '25', 25], ['cfg', '4', 4], ['denoise', '0.3', 0.3]]) await typeWidget(page, P.ks3, w, v, { expect: exp });
      await settleBlank(page, 1500, 950);
      const r = await rects(page, `({ n: ${N(P.ks3)}, seed: ${W(P.ks3, 'seed')}, steps: ${W(P.ks3, 'steps')}, cfg: ${W(P.ks3, 'cfg')}, den: ${W(P.ks3, 'denoise')} })`);
      return shot(page, l4lCrop(r.n, { pad: 90, minW: 900, minH: 540 }, VP), 'l8p-ks3-params', [...rowPin(r.seed, '①', C.green), ...rowPin(r.steps, '②', C.green), ...rowPin(r.cfg, '③', C.green), ...rowPin(r.den, '④', C.green)]);
    } },
    'l8p-decode-tiled-placed': { fresh: true, viewport: VP, async run(page) { return placeNodeShotL8p(page, 'l8p-decode-tiled-placed', 'pipe', 112, 'VAEDecodeTiled', P.decTiled, { around: [P.ks3], newSize: [270, 180] }); } },
    'l8p-link-ks3-decode': { fresh: true, viewport: VP, async run(page) { return dragOuterLinkL8p(page, 'l8p-link-ks3-decode', 'pipe', 113, `${P.ks3}-out-0`, P.decTiled, 'samples'); } },
    'l8p-link-vae-decode': { fresh: true, viewport: VP, async run(page) { return dragOuterLinkL8p(page, 'l8p-link-vae-decode', 'pipe', 114, `${P.t2t}-out-5`, P.decTiled, 'vae', { outLinks: 3 }); } },

    // ---- 第 115–117 步：可选重绘槽位 Anima Inpaint + Ctrl+B 绕过 ----
    'l8p-inpaint-placed': { fresh: true, viewport: VP, before: () => installL8p({ inpaintBp: true }), after: () => removeL8p({ removeInpaintBp: true }), async run(page) {
      await l8pView(page, 'pipe', 114, [P.decTiled]);
      await openSearchAt(page, P_POS[P.inpaint], VP);
      await page.insertText('Anima Inpaint'); await sleep(900);
      const sr = await searchRows(page);
      if (!sr.rows.length || !/Anima Inpaint/.test(sr.rows[0].t)) throw new Error(`搜 Anima Inpaint 第一条不对：${JSON.stringify(sr.rows.map((q) => q.t))}`);
      console.log(`\n  搜 Anima Inpaint：${sr.rows[0].t}`);
      await page.parkMouse(120, 990); await page.call('nextFrame');
      const searchPng = await shot(page, searchClip(sr.d), 'l8p-inpaint-search', [{ kind: 'box', x: sr.rows[0].r.x - 3, y: sr.rows[0].r.y - 3, w: sr.rows[0].r.w + 6, h: sr.rows[0].r.h + 6, color: C.amber }]);
      await page.call('annotate', []);
      await page.key('Escape'); await sleep(500);
      // 再走干净的搜放（不打断搜索框焦点）
      const a = await addNodeL8p(page, { graph: 'app.graph', typeName: 'Anima Inpaint', searchQuery: 'Anima Inpaint', expectType: null, dropPos: P_POS[P.inpaint], around: [P.decTiled], vw: VP, newSize: [210, 440], isBlueprint: true });
      await centerOnG(page, [a.id, P.decTiled], { scale: 0.85, vw: VP, shift: [0, 20] });
      await blurWidget(page); await page.parkMouse(1500, 950); await page.call('nextFrame');
      const r = await rects(page, `{ n: ${N(a.id)}, d: ${N(P.decTiled)} }`);
      const placedPng = await shot(page, l4lCrop(union(r.n, r.d), { pad: 80, minW: 860, minH: 520 }, VP), 'l8p-inpaint-placed-node', [{ kind: 'box', x: r.n.x - 3, y: r.n.y - 3, w: r.n.w + 6, h: r.n.h + 6, color: C.green }]);
      return stitchPair(searchPng, placedPng);
    } },
    'l8p-link-decode-inpaint': { fresh: true, viewport: VP, async run(page) { return dragOuterLinkL8p(page, 'l8p-link-decode-inpaint', 'pipe', 116, `${P.decTiled}-out-0`, P.inpaint, 'image'); } },
    'l8p-inpaint-bypassed': { fresh: true, viewport: VP, async run(page) {
      await l8pView(page, 'pipe', 116, [P.decTiled, P.inpaint]);
      await bypassToggleL8a(page, P.inpaint, 4);
      await page.call('deselect'); await page.parkMouse(1500, 950); await page.call('nextFrame');
      const r = await rects(page, `{ a: ${N(P.decTiled)}, b: ${N(P.inpaint)} }`);
      return shot(page, l4lCrop(union(r.a, r.b), { pad: 80, minW: 940, minH: 560 }, VP), 'l8p-inpaint-bypassed');
    } },

    // ---- 第 118–129 步：后处理、双保存、Ctrl+S 与整幅 l8-pipeline-canvas ----
    'l8p-sharpen-placed': { fresh: true, viewport: VP, async run(page) { return placeNodeShotL8p(page, 'l8p-sharpen-placed', 'pipe', 118, 'ImageSharpen', P.sharpen, { around: [P.inpaint], newSize: [270, 140] }); } },
    'l8p-link-inpaint-sharpen': { fresh: true, viewport: VP, async run(page) { return dragOuterLinkL8p(page, 'l8p-link-inpaint-sharpen', 'pipe', 119, `${P.inpaint}-out-0`, P.sharpen, 'image'); } },
    'l8p-sharpen-alpha': { fresh: true, viewport: VP, async run(page) {
      await l8pView(page, 'pipe', 119, [P.sharpen]);
      await clickAdvancedRealL8a(page, P.sharpen, ['sharpen_radius', 'sigma', 'alpha']);
      await typeWidget(page, P.sharpen, 'alpha', '0.4', { expect: 0.4 });
      await settleBlank(page, 1500, 950);
      const r = await rects(page, `({ n: ${N(P.sharpen)}, a: ${W(P.sharpen, 'alpha')} })`);
      return shot(page, l4lCrop(r.n, { pad: 90, minW: 900, minH: 520 }, VP), 'l8p-sharpen-alpha', [...rowPin(r.a, '①', C.green)]);
    } },
    'l8p-link-sharpen-save': { fresh: true, viewport: VP, async run(page) {
      return dragOuterLinkL8p(page, 'l8p-link-sharpen-save', 'pipe', 121, `${P.sharpen}-out-0`, P.save1, 'images', {
        extraIds: [P.inpaint],
        preAction: async () => { await dragNodeToL8a(page, P.save1, P_POS.save1Moved[0], P_POS.save1Moved[1]); },
      });
    } },
    'l8p-prefix-final': { fresh: true, viewport: VP, async run(page) { return typeWidgetShotL8p(page, 'l8p-prefix-final', 'pipe', 122, P.save1, 'filename_prefix', PREFIX_FINAL, { extraIds: [P.sharpen], expect: PREFIX_FINAL }); } },
    'l8p-crop-placed': { fresh: true, viewport: VP, async run(page) { return placeNodeShotL8p(page, 'l8p-crop-placed', 'pipe', 123, 'ImageCropV2', P.crop, { around: [P.sharpen], newSize: [300, 480] }); } },
    'l8p-link-sharpen-crop': { fresh: true, viewport: VP, async run(page) { return dragOuterLinkL8p(page, 'l8p-link-sharpen-crop', 'pipe', 124, `${P.sharpen}-out-0`, P.crop, 'image', { outLinks: 2 }); } },
    'l8p-crop-params': { fresh: true, viewport: VP, async run(page) {
      await l8pView(page, 'pipe', 124, [P.crop]);
      const fields = await rects(page, `(() => { const els = [...P.nodeEl(${P.crop}).querySelectorAll('[data-widget-name="crop_region"] input, [data-widget-name="crop_region"] button[role=combobox]')]; return els.map((e) => ({ tag: e.tagName, r: P.center(e) })); })()`);
      if (fields.length < 5) throw new Error(`ImageCropV2 输入框不足 5 个：${fields.length}`);
      for (const [k, v] of [[1, '0'], [2, '448'], [3, '2048'], [4, '1152']]) {
        await page.click(fields[k].r.x, fields[k].r.y); await sleep(140);
        await page.key('a', { ctrl: true }); await sleep(80);
        await page.insertText(v); await sleep(140);
        await page.key('Enter'); await sleep(350);
      }
      await settleBlank(page, 1500, 950);
      const reg = JSON.parse(await page.evaluate(`JSON.stringify((() => { const n = app.graph.serialize().nodes.find((x) => String(x.id) === '${P.crop}'); return { region: n?.widgets_values?.[0], inputs: [...window.__shot.nodeEl(${P.crop}).querySelectorAll('[data-widget-name="crop_region"] input')].map((i) => i.value) }; })())`));
      if (!reg?.region || reg.region.x !== 0 || reg.region.y !== 448 || reg.region.width !== 2048 || reg.region.height !== 1152) throw new Error(`ImageCropV2 填完不对：${JSON.stringify(reg)}`);
      const r = await rects(page, `({ n: ${N(P.crop)}, fs: [...P.nodeEl(${P.crop}).querySelectorAll('[data-widget-name="crop_region"] input, [data-widget-name="crop_region"] button[role=combobox]')].map((e) => P.rect(e)) })`);
      return shot(page, l4lCrop(r.n, { pad: 90, minW: 900, minH: 640 }, VP), 'l8p-crop-params', [1, 2, 3, 4].map((k) => ({ kind: 'box', x: r.fs[k].x - 2, y: r.fs[k].y - 2, w: r.fs[k].w + 4, h: r.fs[k].h + 4, color: C.green })));
    } },
    'l8p-save-crop-placed': { fresh: true, viewport: VP, async run(page) { return placeNodeShotL8p(page, 'l8p-save-crop-placed', 'pipe', 126, 'SaveImage', P.save2, { around: [P.crop] }); } },
    'l8p-link-crop-save': { fresh: true, viewport: VP, async run(page) { return dragOuterLinkL8p(page, 'l8p-link-crop-save', 'pipe', 127, `${P.crop}-out-0`, P.save2, 'images'); } },
    'l8p-prefix-crop': { fresh: true, viewport: VP, async run(page) { return typeWidgetShotL8p(page, 'l8p-prefix-crop', 'pipe', 128, P.save2, 'filename_prefix', PREFIX_CROP, { extraIds: [P.crop], expect: PREFIX_CROP }); } },
    'l8p-pipeline-saved': { fresh: true, viewport: VP, before: () => installL8p({ savedPipe: 127 }), after: () => removeL8p(), async run(page) {
      await hideOverlays(page);
      await openWorkflowPanel(page);
      await clickWorkflowRow(page, 'Pipeline v1', 18);
      await closeSidebarPanel(page);
      await centerOnG(page, [P.save2], { scale: 0.9, vw: VP });
      await typeWidget(page, P.save2, 'filename_prefix', PREFIX_CROP, { expect: PREFIX_CROP });
      await settleBlank(page, 1500, 950);
      await page.key('s', { ctrl: true }); await sleep(1500);
      const t = await rects(page, `({ t: P.tabRect('Pipeline v1') })`);
      return shot(page, { x: 0, y: 0, width: 800, height: 180 }, 'l8p-pipeline-saved', [{ kind: 'box', x: t.t.x - 4, y: t.t.y - 4, w: t.t.w + 8, h: t.t.h + 8, color: C.green }]);
    } },
    /** 第 129 步整幅：原有的待补图 l8-pipeline-canvas（成品流程 v1 全图，18 节点） */
    'l8-pipeline-canvas': { fresh: true, viewport: VP_L8P, async run(page) {
      const wf = l8pPipeStage(129);
      await stage(page, wf, l8pPipeTab);
      await resetCountersA(page, wf);
      const bb = JSON.parse(await page.evaluate(`JSON.stringify((() => { const P = window.__shot; const b = P.bbox(false, false); b.y0 -= 30; for (const n of app.graph._nodes) b.x1 = Math.max(b.x1, n.pos[0] + Math.max(n.size[0], 225)); return b; })())`));
      const anchor = [96, 90];
      const s = Math.min(0.65, (VP_L8P[0] - anchor[0] - 50) / (bb.x1 - bb.x0), (VP_L8P[1] - anchor[1] - 50) / (bb.y1 - bb.y0));
      await page.call('place', s, [bb.x0, bb.y0], anchor); await page.call('nextFrame');
      await blurWidget(page);
      await assertNoOverlapL8p(page);
      const all = await page.evaluate(`(() => { const P = window.__shot; const b = P.bbox(false, false); b.y0 -= 30; for (const n of app.graph._nodes) b.x1 = Math.max(b.x1, n.pos[0] + Math.max(n.size[0], 225)); return P.rectOf(b); })()`);
      const clip = { x: CANVAS_MIN.x, y: CANVAS_MIN.y, width: Math.min(VP_L8P[0], Math.ceil(all.x + all.w + 60)) - CANVAS_MIN.x, height: Math.min(VP_L8P[1], Math.max(Math.ceil(all.y + all.h + 60), CANVAS_MIN.y + 700)) - CANVAS_MIN.y };
      console.log(`\n  l8-pipeline-canvas：缩放 ${(s * 100).toFixed(0)}%，裁剪 ${clip.width}×${clip.height}`);
      return shot(page, clip, 'l8-pipeline-canvas');
    } },

    /** 第 130–131 步：真出图 ③（Pipeline v1 完整 2048²，约 266 s；对 walk48/products/ 两张 0 差，并登记 l8-pipeline-final） */
    'l8p-running': { fresh: true, viewport: VP, async run(page) {
      const out = await l8pRunShot(page, 'l8p-running', 'pipe', 129, {
        ids: [P.ks2, P.ks3, P.inpaint, P.sharpen, P.save1], minProgress: 0.08, waitNode: P.ks2, allow: /^v1_s42\/(final|crop169)_/,
      });
      const fin = out.check(/^Anima\/v1_s42\/final_/);
      const crp = out.check(/^Anima\/v1_s42\/crop169_/);
      // 严格 0 差对照 walk48/products/
      const dFin = pixelDiffL7a(join(L8P_WALK48_PROD, 'v1_s42_final_00001_.png'), fin.local, 'v1_s42_final');
      const dCrp = pixelDiffL7a(join(L8P_WALK48_PROD, 'v1_s42_crop169_00001_.png'), crp.local, 'v1_s42_crop169');
      // history 核参数与绕过
      const pr = out.entry?.prompt?.[2] || {};
      const bad = [];
      if (Object.keys(pr).some((k) => k === '106' || k.startsWith('106:'))) bad.push('Anima Inpaint (#106) 未被绕过');
      if (pr['50']?.inputs?.noise_mask_feather !== 20 || pr['50']?.inputs?.denoise !== 0.35) bad.push(`FaceDetailer=${JSON.stringify(pr['50']?.inputs)}`);
      if (pr['53']?.inputs?.['resize_type.megapixels'] !== 2.25) bad.push(`Resize=${JSON.stringify(pr['53']?.inputs)}`);
      if (pr['55']?.inputs?.denoise !== 0.4 || pr['58']?.inputs?.denoise !== 0.3) bad.push('KSampler②/③ denoise 不符');
      if (pr['107']?.inputs?.alpha !== 0.4) bad.push(`ImageSharpen=${JSON.stringify(pr['107']?.inputs)}`);
      if (pr['48']?.inputs?.filename_prefix !== 'Anima/v1_s42/final' || pr['109']?.inputs?.filename_prefix !== 'Anima/v1_s42/crop169') bad.push('文件名变量未正确展开为 v1_s42');
      if (bad.length) throw new Error('Pipeline v1 history 核对失败：' + bad.join('；'));
      // 补上原有待补图 l8-pipeline-final（保留内嵌 prompt / workflow）
      const finBuf = readFileSync(fin.local);
      saveResult('l8-pipeline-final', finBuf, pngTexts(finBuf));
      console.log(`\n  Pipeline v1 2048²（${out.secs} s）：final 0 差、crop169 0 差、33 节点无 #106、已登记 l8-pipeline-final`);
      return { ...out, stats: { secs: out.secs, finalDiff: dFin, cropDiff: dCrp, promptNodes: Object.keys(pr).length } };
    } },

    // ---- 第三段：加便签与单段调试（第 132–141 步，10 张图）----
    'l8p-note-added': { fresh: true, viewport: VP, async run(page) {
      return placeNodeShotL8p(page, 'l8p-note-added', 'pipe', 132, 'MarkdownNote', P.note, { around: [P.rs], newSize: [210, 100] });
    } },
    'l8p-note-editing': { fresh: true, viewport: VP, async run(page) {
      await l8pView(page, 'pipe', 132, [P.note], { scale: 1 });
      const b = await rects(page, `({ note: ${N(P.note)}, title: P.titleRect('${P.note}') })`);
      await page.doubleClick(b.note.x + b.note.w / 2, (b.title.y + b.title.h + b.note.y + b.note.h) / 2); await sleep(800);
      const r = await rects(page, `({ note: ${N(P.note)}, ta: P.domRect('[data-node-id="${P.note}"] textarea') })`);
      if (!r.ta?.w) throw new Error('双击便签正文没出现 textarea');
      return shot(page, l4lCrop(r.note, { pad: 90, minW: 860, minH: 480 }, VP), 'l8p-note-editing', [{ kind: 'box', x: r.ta.x - 3, y: r.ta.y - 3, w: r.ta.w + 6, h: r.ta.h + 6, color: C.amber }]);
    } },
    'l8p-note-pasted': { fresh: true, viewport: VP, async run(page) {
      await l8pView(page, 'pipe', 132, [P.note], { scale: 0.9, shift: [-120, -100] });
      const b = await rects(page, `({ note: ${N(P.note)}, title: P.titleRect('${P.note}') })`);
      await page.doubleClick(b.note.x + b.note.w / 2, (b.title.y + b.title.h + b.note.y + b.note.h) / 2); await sleep(800);
      await page.insertText(NOTE_TEXT_L8P); await sleep(600);
      await page.evaluate(`(() => { const t = document.querySelector('[data-node-id="${P.note}"] textarea'); if (t) { t.scrollTop = 0; t.setSelectionRange(0, 0); } return true; })()`); await sleep(200);
      const r = await rects(page, `({ note: ${N(P.note)}, ta: P.domRect('[data-node-id="${P.note}"] textarea') })`);
      if (!r.ta?.w) throw new Error('粘完便签正文没看到 textarea');
      return shot(page, l4lCrop(union(r.note, r.ta), { pad: 80, minW: 900, minH: 560 }, VP), 'l8p-note-pasted', [{ kind: 'box', x: r.ta.x - 3, y: r.ta.y - 3, w: r.ta.w + 6, h: r.ta.h + 6, color: C.amber }]);
    } },
    'l8p-note-rendered': { fresh: true, viewport: VP, async run(page) {
      await l8pView(page, 'pipe', 132, [P.note], { scale: 0.9, shift: [-120, -100] });
      const b = await rects(page, `({ note: ${N(P.note)}, title: P.titleRect('${P.note}') })`);
      await page.doubleClick(b.note.x + b.note.w / 2, (b.title.y + b.title.h + b.note.y + b.note.h) / 2); await sleep(800);
      await page.insertText(NOTE_TEXT_L8P); await sleep(500);
      await clickBlank(page, 180, 180); await sleep(600);
      const r = await rects(page, `({ note: ${N(P.note)}, hasTable: !!document.querySelector('[data-node-id="${P.note}"] table') })`);
      if (!r.hasTable) throw new Error('点空白后便签没渲染出表格');
      return shot(page, l4lCrop(r.note, { pad: 80, minW: 900, minH: 560 }, VP), 'l8p-note-rendered');
    } },
    'l8p-note-widened': { fresh: true, viewport: VP, async run(page) {
      await l8pView(page, 'pipe', 135, [P.note], { scale: 0.9, shift: [-180, 0] });
      const b = await rects(page, `({ note: ${N(P.note)}, size: app.graph._nodes.find((x) => String(x.id) === '${P.note}').size, sc: app.canvas.ds.scale, hasTable: !!document.querySelector('[data-node-id="${P.note}"] table') })`);
      if (!b.hasTable) throw new Error('便签渲染态里没有表格（检查 widgets_values_named.text）');
      const from = { x: b.note.x + b.note.w - 6, y: b.note.y + b.note.h - 6 };
      await page.drag(from, { x: from.x + Math.round((680 - b.size[0]) * b.sc), y: from.y + Math.round((302 - b.size[1]) * b.sc) }, { steps: 16, hold: 400 });
      await sleep(700);
      const r = await rects(page, `({ note: ${N(P.note)}, size: app.graph._nodes.find((x) => String(x.id) === '${P.note}').size })`);
      if (r.size[0] < 600) throw new Error(`拉宽后便签宽只有 ${r.size[0]}`);
      await page.mouse('mouseMoved', r.note.x + r.note.w - 7, r.note.y + r.note.h - 7); await sleep(300);
      return shot(page, l4lCrop(r.note, { pad: 80, minW: 960, minH: 520 }, VP), 'l8p-note-widened', [{ kind: 'box', x: r.note.x + r.note.w - 22, y: r.note.y + r.note.h - 22, w: 26, h: 26, color: C.amber }]);
    } },
    'l8p-saved-with-note': { fresh: true, viewport: VP, before: () => installL8p({ savedPipe: 136 }), after: () => removeL8p(), async run(page) {
      await hideOverlays(page);
      await openWorkflowPanel(page);
      await clickWorkflowRow(page, 'Pipeline v1', 19);
      await closeSidebarPanel(page);
      // 轻改便签尺寸标脏再改回原尺寸，真 Ctrl+S 存盘并备份 Pipeline-v1-49*.json 给 50 冷跑
      await page.evaluate(`(() => { const n = app.graph._nodes.find((x) => String(x.id) === '${P.note}'); n.pos[0] += 1; n.pos[0] -= 1; app.graph.setDirtyCanvas(true, true); app.extensionManager.workflow.activeWorkflow.changeTracker?.checkState(); return true; })()`);
      await sleep(400);
      await page.key('s', { ctrl: true }); await sleep(1500);
      const t = await rects(page, `({ t: P.tabRect('Pipeline v1') })`);
      mkdirSync(L8P_BASE_DIR, { recursive: true });
      copyFileSync(join(USER_DIR, 'workflows', 'Pipeline v1.json'), join(L8P_BASE_DIR, 'Pipeline-v1-49-real.json'));
      writeFileSync(join(L8P_BASE_DIR, 'Pipeline-v1-49.json'), JSON.stringify(l8pPipeFinal(), null, 2));
      console.log(`\n  Pipeline v1 Ctrl+S 存盘已备份到 baseline/Pipeline-v1-49*.json`);
      return shot(page, { x: 0, y: 0, width: 800, height: 180 }, 'l8p-saved-with-note', [{ kind: 'box', x: t.t.x - 4, y: t.t.y - 4, w: t.t.w + 8, h: t.t.h + 8, color: C.green }]);
    } },
    'l8p-save-selected': { fresh: true, viewport: VP, async run(page) {
      await l8pView(page, 'pipe', 137, [P.sharpen, P.save1]);
      const s = await selectWithToolbarL8p(page, P.save1);
      const play = s.tb.buttons.find((b) => /执行到选定的输出节点/.test(b.aria));
      if (!play) throw new Error('工具栏里没有蓝色播放三角：' + JSON.stringify(s.tb.buttons.map((b) => b.aria)));
      await page.parkMouse(1500, 950); await page.call('nextFrame');
      return shot(page, l4lCrop(union(s.node, s.tb.rect), { pad: 80, minW: 900, minH: 520 }, VP), 'l8p-save-selected', [
        { kind: 'box', x: s.tb.rect.x - 4, y: s.tb.rect.y - 4, w: s.tb.rect.w + 8, h: s.tb.rect.h + 8, color: C.amber },
        pin(play.r.x + play.r.w / 2, play.r.y - 16, '①', C.blue),
      ]);
    } },
    'l8p-partial-hover': { fresh: true, viewport: VP, async run(page) {
      await l8pView(page, 'pipe', 137, [P.sharpen, P.save1]);
      const s = await selectWithToolbarL8p(page, P.save1);
      const play = s.tb.buttons.find((b) => /执行到选定的输出节点/.test(b.aria));
      if (!play) throw new Error('工具栏里没有蓝色播放三角');
      await page.mouse('mouseMoved', play.r.x + play.r.w / 2, play.r.y + play.r.h / 2);
      await sleep(900);
      const tip = await rects(page, `(() => { const el = [...document.querySelectorAll('[role=tooltip], .p-tooltip, div')].find((e) => /执行到选定的输出节点/.test(e.innerText || '') && e.getBoundingClientRect().height > 0 && e.getBoundingClientRect().height < 80 && e.innerText.length < 60); return el ? { r: P.rect(el), text: el.innerText.trim() } : null; })()`);
      if (!tip) throw new Error('悬停蓝色播放三角后没看到 tooltip');
      console.log(`\n  悬停提示：「${tip.text}」`);
      return shot(page, l4lCrop(union(s.node, s.tb.rect, tip.r), { pad: 80, minW: 900, minH: 520 }, VP), 'l8p-partial-hover', [
        { kind: 'box', x: tip.r.x - 4, y: tip.r.y - 4, w: tip.r.w + 8, h: tip.r.h + 8, color: C.amber },
      ]);
    } },
    /** 第 140 步：点蓝色播放三角真正跑完！核 partial_execution_targets=["48"]、final_00002_.png 落盘、#108/#109 不执行 */
    'l8p-partial-running': { fresh: true, viewport: VP, async run(page) {
      // 如果 Anima/v1_s42/final_00001_.png 不在磁盘上（单独跑时），先拷 l8-pipeline-final_00001_.png 占 _00001_，这样部分执行落盘正是 final_00002_.png
      const s42Dir = join(OUTPUT_DIR, 'Anima', 'v1_s42');
      const fin1 = join(s42Dir, 'final_00001_.png');
      const refFin = join(L8P_WALK48_PROD, 'v1_s42_final_00001_.png');
      if (!existsSync(fin1)) {
        mkdirSync(s42Dir, { recursive: true });
        copyFileSync(refFin, fin1);
        deferred.push(fin1);
        deferredDirs.push(s42Dir);
      }
      const out = await l8pRunShot(page, 'l8p-partial-running', 'pipe', 137, {
        ids: [P.ks3, P.inpaint, P.sharpen, P.save1, P.crop, P.save2], minProgress: 0.08, waitNode: P.ks2, free: true, allow: /^v1_s42\/final_00002_\.png$/,
        trigger: async (pg) => {
          const s = await selectWithToolbarL8p(pg, P.save1);
          const play = s.tb.buttons.find((b) => /执行到选定的输出节点/.test(b.aria));
          const before = await historyIds();
          await pg.click(play.r.x + play.r.w / 2, play.r.y + play.r.h / 2);
          return { before, via: 'partial-button' };
        },
      });
      const fin2 = out.check(/^Anima\/v1_s42\/final_00002_\.png$/);
      const outKeys = Object.keys(out.entry?.outputs || {});
      const targets = out.entry?.prompt?.[4] || out.entry?.prompt?.[3]?.partial_execution_targets || null;
      if (!outKeys.includes('48') || outKeys.includes('109') || existsSync(join(s42Dir, 'crop169_00002_.png'))) {
        throw new Error(`部分执行不应跑 #108/#109：outputs=${JSON.stringify(outKeys)}`);
      }
      const dFin2 = pixelDiffL7a(refFin, fin2.local, 'v1_s42_final_00002');
      console.log(`\n  部分执行跑完（${out.secs} s）：targets=${JSON.stringify(targets)}，outputs=${JSON.stringify(outKeys)}，final_00002_.png 0 差，旁路 #108/#109 未执行`);
      return { ...out, stats: { secs: out.secs, outKeys, targets, diff: dFin2 } };
    } },
    'l8p-deselected': { fresh: true, viewport: VP, async run(page) {
      await l8pView(page, 'pipe', 137, [P.sharpen, P.save1]);
      await selectWithToolbarL8p(page, P.save1);
      await clickBlank(page, 1200, 900); await sleep(500);
      const sel = await rects(page, `P.selectedIds()`);
      if (sel.length) throw new Error(`点空白后还有选中：${JSON.stringify(sel)}`);
      const r = await rects(page, `{ a: ${N(P.sharpen)}, b: ${N(P.save1)} }`);
      return shot(page, l4lCrop(union(r.a, r.b), { pad: 80, minW: 900, minH: 520 }, VP), 'l8p-deselected');
    } },

    // ---- 第四段：常见误区自测与记下来（第 142–145 步，4 张图）----
    'l8p-misconceptions': { site: true, viewport: [1400, 1000], dpr: 1, async run(page) {
      await openMisconceptionsL8p(page);
      await page.evaluate(`window.scrollTo(0, 0); true`); await sleep(400);
      const r = await rects(page, `({ main: P.domRect('main, article, .page, table') })`);
      return page.capture({ x: Math.max(0, r.main.x - 24), y: 0, width: Math.min(1400, r.main.w + 48), height: 960 }, 'l8p-misconceptions');
    } },
    'l8p-self-test': { site: true, viewport: [1400, 1000], dpr: 1, async run(page) {
      await openMisconceptionsL8p(page);
      // 照 00-01 styleNodes2SwitchOff 先例：用页面样式盖住右列（第 2 列），并放一张说明卡
      await page.evaluate(`(() => {
        const table = document.querySelector('table');
        if (!table) return false;
        const st = document.createElement('style');
        st.id = '__shot_cover_col2';
        st.textContent = \`
          table { position: relative; }
          table tbody td:nth-child(2) { color: transparent !important; user-select: none; background: repeating-linear-gradient(-45deg, #27272a, #27272a 10px, #323236 10px, #323236 20px) !important; border-color: #3f3f46 !important; }
          table tbody td:nth-child(2) * { visibility: hidden !important; }
          table tbody tr:first-child td:nth-child(2) { position: relative; }
          table tbody tr:first-child td:nth-child(2)::after {
            content: '（盖住右列，对着左列自答后再挪开核对）';
            position: absolute; inset: 0; display: flex; align-items: center; justify-content: center;
            color: #e4e4e7; font-size: 15px; font-weight: 600; letter-spacing: 0.02em;
          }
        \`;
        document.head.appendChild(st);
        window.scrollTo(0, 0);
        return true;
      })()`);
      await sleep(400);
      const r = await rects(page, `({ main: P.domRect('main, article, .page, table') })`);
      return page.capture({ x: Math.max(0, r.main.x - 24), y: 0, width: Math.min(1400, r.main.w + 48), height: 960 }, 'l8p-self-test');
    } },
    'l8p-lab-log': { site: true, viewport: [1600, 1200], dpr: 1, async run(page) {
      await labL8p(page, 144);
      return captureLab(page, 'l8p-lab-log');
    } },
    'l8p-baseline': { site: true, viewport: [1600, 1200], dpr: 1, async run(page) {
      await labL8p(page, 145);
      return captureLab(page, 'l8p-baseline');
    } },
  };

  return { figures, products, deferred, deferredDirs };
}
